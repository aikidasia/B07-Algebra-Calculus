import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { VAULTS } from './vaults';
import { vaultAudio } from './audio';
import type {
  CandidateEvalResult,
  ChoiceId,
  GameRuntimeState,
  PerkId,
  SaveData,
  TestLogEntry,
  VaultSpec,
} from './types';

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestVaults: 0,
  totalVaultsCracked: 0,
  muted: false,
};

const EPS = 1e-6;

export function formatNum(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return 'UNDEF';
  if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
  return Number(n.toFixed(3)).toString();
}

export class VaultEngine {
  state: GameRuntimeState;
  saveData: SaveData = { ...DEFAULT_SAVE };

  // Per-vault transient state
  inputX = 3;
  inputY = 2;
  lastTargetValue: number | null = null;
  lastBacksolveRhs: number | null = null;
  lastInputLabel = '';
  candidateResults: Record<ChoiceId, CandidateEvalResult>;
  eliminatedSet = new Set<ChoiceId>();
  testLog: TestLogEntry[] = [];
  feedbackBanner: { text: string; tone: 'neutral' | 'warn' | 'good' | 'error' } | null = null;
  lastUnlockSummary: {
    vaultCode: string;
    vaultTitle: string;
    pointsEarned: number;
    timeBonus: number;
    wasClean: boolean;
  } | null = null;

  // Animation / VFX telemetry
  pulseFlash = 0;
  unlockBurst = 0;
  mismatchShake = 0;
  paused = false;

  private listeners = new Set<() => void>();
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    this.state = this.createInitialState();
    this.candidateResults = this.createEmptyResults();
  }

  private createInitialState(): GameRuntimeState {
    return {
      screen: 'title',
      score: 0,
      lives: 3,
      vaultIndex: 0,
      totalVaults: VAULTS.length,
      timeRemaining: 165,
      maxTime: 165,
      charges: 5,
      maxCharges: 5,
      reserveCharges: 0,
      surgeVoltage: 0,
      capacitorEnergy: 0,
      precisionBoostActive: false,
      hasTie: false,
      trapsTriggered: 0,
      trapsDodged: 0,
      smartTestsCount: 0,
      streak: 0,
      perks: {
        stabilizer: 0,
        capacitor: 0,
        battery: 0,
      },
      player: { x: 0, y: 0 },
    };
  }

  private createEmptyResults(): Record<ChoiceId, CandidateEvalResult> {
    return {
      A: { id: 'A', value: null, delta: null, status: 'untested' },
      B: { id: 'B', value: null, delta: null, status: 'untested' },
      C: { id: 'C', value: null, delta: null, status: 'untested' },
      D: { id: 'D', value: null, delta: null, status: 'untested' },
    };
  }

  async hydrate(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>('backsolve_vault_records', DEFAULT_SAVE);
    this.saveData = {
      highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
      bestVaults: Number.isFinite(raw?.bestVaults) ? Number(raw.bestVaults) : 0,
      totalVaultsCracked: Number.isFinite(raw?.totalVaultsCracked)
        ? Number(raw.totalVaultsCracked)
        : 0,
      muted: Boolean(raw?.muted),
    };
    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        backsolve_vault_records: {
          ...this.saveData,
          highScore: Math.max(this.saveData.highScore, this.state.score),
          bestVaults: Math.max(this.saveData.bestVaults, this.state.vaultIndex),
        },
      }),
      { intervalMs: 12000 },
    );
    this.emit();
  }

  dispose(): void {
    this.unsubscribeAutoSave?.();
    this.unsubscribeAutoSave = null;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  get currentVault(): VaultSpec {
    return VAULTS[Math.min(this.state.vaultIndex, VAULTS.length - 1)];
  }

  startHeist(): void {
    vaultAudio.unlockAndStartBgm();
    vaultAudio.play('unlock', { volume: 0.35, rate: 1.15 });
    this.state = this.createInitialState();
    this.state.screen = 'playing';
    this.setupVault(0);
    this.emit();
  }

  private setupVault(index: number): void {
    this.state.vaultIndex = index;
    const vault = this.currentVault;
    this.eliminatedSet.clear();
    this.candidateResults = this.createEmptyResults();
    this.testLog = [];
    this.lastTargetValue = null;
    this.lastBacksolveRhs = null;
    this.lastInputLabel = '';
    this.state.precisionBoostActive = false;
    this.state.hasTie = false;
    this.state.surgeVoltage = 0;

    // Refresh working charges to maxCharges each vault (reserve stays banked!)
    this.state.charges = this.state.maxCharges;

    if (vault.variables.length > 0) {
      this.inputX = vault.variables[0].defaultValue;
      this.inputY = vault.variables[1]?.defaultValue ?? 3;
    }

    this.feedbackBanner = {
      text:
        vault.mode === 'plugin'
          ? 'Pick smart test values (avoid 0, 1, or ÷0 traps) and inject signal.'
          : 'Backsolve strategy: test middle choice B or C first to split the field.',
      tone: 'neutral',
    };
  }

  setInputVar(name: 'x' | 'y', value: number): void {
    if (!Number.isFinite(value)) return;
    const clamped = Math.max(-50, Math.min(50, Math.round(value * 10) / 10));
    if (name === 'x') this.inputX = clamped;
    else this.inputY = clamped;
    this.state.player = { x: this.inputX, y: this.inputY };
    vaultAudio.play('click', { rate: 1.05 });
    this.emit();
  }

  /** Consume 1 working charge (or draw from Backup Battery reserve) */
  private consumeCharge(): boolean {
    if (this.state.charges > 0) {
      this.state.charges -= 1;
      return true;
    }
    if (this.state.reserveCharges > 0) {
      this.state.reserveCharges -= 1;
      return true;
    }
    this.feedbackBanner = {
      text: 'NO TEST CHARGES LEFT! Commit your best candidate to unlock the vault.',
      tone: 'error',
    };
    vaultAudio.play('mismatch', { rate: 0.9 });
    this.emit();
    return false;
  }

  /** Plug-In Mode: inject (x, y) into target and all 4 candidate forms */
  injectTest(x = this.inputX, y = this.inputY): void {
    if (this.state.screen !== 'playing') return;
    const vault = this.currentVault;
    if (vault.mode !== 'plugin' || !vault.evalTarget) return;

    this.inputX = x;
    this.inputY = y;
    this.state.player = { x, y };

    if (!this.consumeCharge()) return;

    const vars = { x, y };
    const hasY = vault.variables.length > 1;
    this.lastInputLabel = hasY ? `x = ${formatNum(x)}, y = ${formatNum(y)}` : `x = ${formatNum(x)}`;
    const targetVal = vault.evalTarget(vars);
    this.lastTargetValue = targetVal;
    this.pulseFlash = 1.0;

    // Check if player hit a known trap or x === y on multi-variable vault
    const isZeroOrOne = x === 0 || x === 1 || (hasY && (y === 0 || y === 1));
    const isExplicitTrap =
      vault.trapValues.includes(x) || (hasY && vault.trapValues.includes(y));
    const isEqualMultiVar = hasY && x === y;

    if (targetVal === null) {
      // Division by zero / undefined trap!
      this.state.trapsTriggered += 1;
      this.state.streak = 0;
      for (const c of vault.candidates) {
        const val = c.evalFn ? c.evalFn(vars) : null;
        this.candidateResults[c.id] = {
          id: c.id,
          value: val,
          delta: null,
          status: 'undefined',
        };
      }
      this.testLog.unshift({
        inputLabel: this.lastInputLabel,
        targetOutput: null,
        matches: [],
        wasTrap: true,
        wasUndefined: true,
      });
      this.feedbackBanner = {
        text: `TRAP VALUE (${this.lastInputLabel}): Denominator hit 0 (UNDEFINED)! Try a clean number like x = ${vault.recommendedTest.x}.`,
        tone: 'error',
      };
      vaultAudio.play('trap');
      this.emit();
      return;
    }

    const matchingIds: ChoiceId[] = [];
    const evalMap: Record<ChoiceId, number | null> = { A: null, B: null, C: null, D: null };

    for (const c of vault.candidates) {
      const val = c.evalFn ? c.evalFn(vars) : null;
      evalMap[c.id] = val;
      if (val !== null && Math.abs(val - targetVal) <= EPS) {
        matchingIds.push(c.id);
      } else {
        this.eliminatedSet.add(c.id);
      }
    }

    const activeMatches = matchingIds.filter((id) => !this.eliminatedSet.has(id));
    const isTie = activeMatches.length > 1;
    const isFalseTieTrap = isTie && (isZeroOrOne || isExplicitTrap || isEqualMultiVar);
    this.state.hasTie = isTie;

    for (const c of vault.candidates) {
      const val = evalMap[c.id];
      const delta = val === null ? null : val - targetVal;
      let status: CandidateEvalResult['status'];
      if (val === null) {
        status = 'undefined';
      } else if (this.eliminatedSet.has(c.id)) {
        status = 'eliminated';
      } else if (isTie && matchingIds.includes(c.id)) {
        status = 'false_tie';
      } else if (matchingIds.includes(c.id)) {
        status = 'match';
      } else {
        status = 'eliminated';
      }
      this.candidateResults[c.id] = {
        id: c.id,
        value: val,
        delta,
        status,
      };
    }

    this.testLog.unshift({
      inputLabel: this.lastInputLabel,
      targetOutput: targetVal,
      matches: activeMatches,
      wasTrap: isFalseTieTrap || isTie,
      wasUndefined: false,
    });
    if (this.testLog.length > 4) this.testLog.pop();

    if (isTie) {
      this.state.trapsTriggered += isFalseTieTrap ? 1 : 0;
      this.state.streak = 0;
      this.feedbackBanner = {
        text: isFalseTieTrap
          ? `FALSE TIE TRAP (${this.lastInputLabel})! ${activeMatches.join(' & ')} both output ${formatNum(targetVal)}. Use PRECISION BOOST or pick a distinct smart number!`
          : `TIE DETECTED (${activeMatches.join(' & ')} = ${formatNum(targetVal)}). Activate PRECISION BOOST to spotlight the conflicting term!`,
        tone: 'warn',
      };
      vaultAudio.play('trap');
    } else if (activeMatches.length === 1) {
      this.state.smartTestsCount += 1;
      if (!isZeroOrOne && !isExplicitTrap) {
        this.state.trapsDodged += 1;
      }
      this.feedbackBanner = {
        text: `UNIQUE SIGNAL LOCK! Only ${activeMatches[0]} matches target (${formatNum(targetVal)}). Click UNLOCK ${activeMatches[0]}!`,
        tone: 'good',
      };
      vaultAudio.play('match');
    } else {
      vaultAudio.play('inject');
    }

    this.emit();
  }

  /** Backsolve Mode: test a specific answer choice A/B/C/D into LHS = RHS */
  testBacksolveChoice(id: ChoiceId): void {
    if (this.state.screen !== 'playing') return;
    const vault = this.currentVault;
    if (vault.mode !== 'backsolve' || !vault.evalLhs || !vault.evalRhs) return;

    const cand = vault.candidates.find((c) => c.id === id);
    if (!cand || cand.numericValue === undefined) return;

    if (!this.consumeCharge()) return;

    const x = cand.numericValue;
    this.inputX = x;
    this.state.player = { x, y: 0 };
    this.lastInputLabel = `Choice ${id} (x = ${x})`;
    this.pulseFlash = 1.0;

    const lhs = vault.evalLhs(x);
    const rhs = vault.evalRhs(x);
    this.lastTargetValue = lhs;
    this.lastBacksolveRhs = rhs;

    if (lhs === null || rhs === null) {
      this.eliminatedSet.add(id);
      this.candidateResults[id] = {
        id,
        value: lhs,
        rhsValue: rhs,
        delta: null,
        status: 'undefined',
      };
      this.feedbackBanner = {
        text: `Choice ${id} (x = ${x}) is UNDEFINED (÷0 or negative radical)! Eliminated.`,
        tone: 'error',
      };
      vaultAudio.play('trap');
      this.emit();
      return;
    }

    const diff = lhs - rhs;
    const isExact = Math.abs(diff) <= EPS;
    const isMiddleFirst = this.testLog.length === 0 && (id === 'B' || id === 'C');

    if (isExact) {
      this.state.smartTestsCount += 1;
      if (isMiddleFirst) this.state.score += 75;
      this.candidateResults[id] = {
        id,
        value: lhs,
        rhsValue: rhs,
        delta: 0,
        status: 'match',
        directionHint: 'exact',
      };
      // Eliminate others visually since exact root found
      for (const other of vault.candidates) {
        if (other.id !== id) {
          this.eliminatedSet.add(other.id);
          if (this.candidateResults[other.id].status === 'untested') {
            this.candidateResults[other.id].status = 'eliminated';
          }
        }
      }
      this.feedbackBanner = {
        text: `EXACT BALANCE! Choice ${id} (x = ${x}) gives ${formatNum(lhs)} = ${formatNum(rhs)}.${isMiddleFirst ? ' +75 MIDDLE-CHOICE BONUS!' : ''} Click UNLOCK ${id}!`,
        tone: 'good',
      };
      vaultAudio.play('match');
    } else {
      this.eliminatedSet.add(id);
      const directionHint = diff < 0 ? 'too_low' : 'too_high';
      this.candidateResults[id] = {
        id,
        value: lhs,
        rhsValue: rhs,
        delta: diff,
        status: 'eliminated',
        directionHint,
      };
      const isExtraneousTrap = vault.trapValues.includes(x);
      if (isExtraneousTrap) {
        this.state.trapsDodged += 1;
      }
      this.feedbackBanner = {
        text: `Choice ${id} (x = ${x}): LHS ${formatNum(lhs)} ≠ RHS ${formatNum(rhs)} (${diff < 0 ? 'LHS < RHS' : 'LHS > RHS'}).${isExtraneousTrap ? ' Caught extraneous algebra trap!' : isMiddleFirst ? ' Smart middle test—narrow down!' : ''}`,
        tone: isExtraneousTrap ? 'warn' : 'neutral',
      };
      vaultAudio.play('inject');
    }

    this.testLog.unshift({
      inputLabel: `${id}: x=${x}`,
      targetOutput: lhs,
      matches: isExact ? [id] : [],
      wasTrap: false,
      wasUndefined: false,
    });
    if (this.testLog.length > 4) this.testLog.pop();

    this.emit();
  }

  /** Precision Boost: highlights the conflicting variable term and recommends a smart number */
  activatePrecisionBoost(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.precisionBoostActive) return;

    const vault = this.currentVault;
    this.state.precisionBoostActive = true;
    // Pre-fill recommended smart number for convenience
    this.inputX = vault.recommendedTest.x;
    if (vault.recommendedTest.y !== undefined) {
      this.inputY = vault.recommendedTest.y;
    }
    this.feedbackBanner = {
      text: `PRECISION BOOST: ${vault.precisionHint}`,
      tone: 'warn',
    };
    vaultAudio.play('boost');
    this.emit();
  }

  /** Surge Capacitor Power-Check: uses harvested voltage energy to eliminate 2 wrong candidates for free */
  activatePowerCheck(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.perks.capacitor <= 0 || this.state.capacitorEnergy < 100) return;

    const vault = this.currentVault;
    const wrongRemaining = vault.candidates
      .map((c) => c.id)
      .filter((id) => id !== vault.correctId && !this.eliminatedSet.has(id));

    const toEliminate = wrongRemaining.slice(0, 2);
    for (const id of toEliminate) {
      this.eliminatedSet.add(id);
      this.candidateResults[id] = {
        ...this.candidateResults[id],
        status: 'eliminated',
      };
    }

    this.state.capacitorEnergy = 0;
    this.pulseFlash = 1.0;
    this.feedbackBanner = {
      text: `SURGE POWER-CHECK! Eliminated ${toEliminate.join(' & ')} using harvested voltage!`,
      tone: 'good',
    };
    vaultAudio.play('boost', { rate: 1.25 });
    this.emit();
  }

  /** Commit a candidate to unlock the vault */
  commitChoice(id: ChoiceId): void {
    if (this.state.screen !== 'playing') return;
    const vault = this.currentVault;

    if (id === vault.correctId) {
      this.state.streak += 1;
      const basePoints = 250 + vault.difficulty * 100;
      const streakBonus = this.state.streak * 50;
      const chargeBonus = this.state.charges * 25;
      const earned = basePoints + streakBonus + chargeBonus;

      this.state.score += earned;
      this.state.timeRemaining = Math.min(
        this.state.maxTime,
        this.state.timeRemaining + vault.timeBonus,
      );
      this.unlockBurst = 1.0;

      this.lastUnlockSummary = {
        vaultCode: vault.code,
        vaultTitle: vault.title,
        pointsEarned: earned,
        timeBonus: vault.timeBonus,
        wasClean: this.testLog.length > 0 && !this.testLog.some((t) => t.wasTrap),
      };

      this.saveData.totalVaultsCracked += 1;
      this.saveData.highScore = Math.max(this.saveData.highScore, this.state.score);
      this.saveData.bestVaults = Math.max(this.saveData.bestVaults, this.state.vaultIndex + 1);
      void saveState('backsolve_vault_records', this.saveData);

      vaultAudio.play('unlock');

      if (this.state.vaultIndex + 1 >= VAULTS.length) {
        // Final victory!
        this.state.vaultIndex = VAULTS.length;
        this.state.score += Math.round(this.state.timeRemaining * 5);
        this.saveData.highScore = Math.max(this.saveData.highScore, this.state.score);
        void saveState('backsolve_vault_records', this.saveData);
        this.state.screen = 'victory';
      } else {
        this.state.screen = 'perk';
      }
      this.emit();
    } else {
      // Wrong commit penalty: voltage spike + time penalty + life hit
      this.state.streak = 0;
      this.state.lives = Math.max(0, this.state.lives - 1);
      this.state.timeRemaining = Math.max(0, this.state.timeRemaining - 12);
      this.eliminatedSet.add(id);
      this.candidateResults[id] = {
        ...this.candidateResults[id],
        status: 'eliminated',
      };
      this.mismatchShake = 1.0;
      vaultAudio.play('mismatch');

      if (this.state.lives <= 0 || this.state.timeRemaining <= 0) {
        this.triggerGameOver();
      } else {
        this.feedbackBanner = {
          text: `LOCKOUT FAULT! Choice ${id} failed verification (−12s, −1 shield). Verify with a smart test value first!`,
          tone: 'error',
        };
        this.emit();
      }
    }
  }

  /** Between-round perk selection */
  selectPerk(perk: PerkId): void {
    if (this.state.screen !== 'perk') return;

    this.state.perks[perk] += 1;
    if (perk === 'battery') {
      this.state.reserveCharges += 1;
      this.state.maxCharges = Math.min(7, this.state.maxCharges + 1);
    } else if (perk === 'capacitor') {
      this.state.capacitorEnergy = Math.min(100, this.state.capacitorEnergy + 50);
    }

    vaultAudio.play('perk');
    this.state.screen = 'playing';
    this.setupVault(this.state.vaultIndex + 1);
    this.emit();
  }

  private triggerGameOver(): void {
    this.state.screen = 'gameover';
    this.saveData.highScore = Math.max(this.saveData.highScore, this.state.score);
    this.saveData.bestVaults = Math.max(this.saveData.bestVaults, this.state.vaultIndex);
    void saveState('backsolve_vault_records', this.saveData);
    this.emit();
  }

  /** Deterministic simulation step (called by rAF and window.game.sim) */
  step(dt: number): void {
    if (this.paused) return;

    // Decay VFX pulses smoothly even outside playing
    if (this.pulseFlash > 0) this.pulseFlash = Math.max(0, this.pulseFlash - dt * 2.2);
    if (this.unlockBurst > 0) this.unlockBurst = Math.max(0, this.unlockBurst - dt * 1.4);
    if (this.mismatchShake > 0) this.mismatchShake = Math.max(0, this.mismatchShake - dt * 3.2);

    if (this.state.screen !== 'playing') return;

    // Section pace timer
    this.state.timeRemaining = Math.max(0, this.state.timeRemaining - dt);
    if (this.state.timeRemaining <= 0) {
      this.triggerGameOver();
      return;
    }

    // Lockdown Surge voltage buildup: slowly drains a working test charge when full
    const stabilizerMult = Math.pow(0.72, this.state.perks.stabilizer);
    const difficultyRate = 4.6 + this.currentVault.difficulty * 1.4; // % per second
    const deltaVoltage = difficultyRate * stabilizerMult * dt;
    this.state.surgeVoltage += deltaVoltage;

    // Surge Capacitor harvests drained energy!
    if (this.state.perks.capacitor > 0 && this.state.capacitorEnergy < 100) {
      const harvestRate = (1.15 + this.state.perks.capacitor * 0.45) * deltaVoltage;
      this.state.capacitorEnergy = Math.min(100, this.state.capacitorEnergy + harvestRate);
    }

    if (this.state.surgeVoltage >= 100) {
      this.state.surgeVoltage -= 100;
      if (this.state.charges > 1) {
        this.state.charges -= 1;
        this.feedbackBanner = {
          text: 'LOCKDOWN SURGE! Rising voltage drained 1 working test charge.',
          tone: 'warn',
        };
        vaultAudio.play('surge');
      } else if (this.state.reserveCharges > 0) {
        this.state.reserveCharges -= 1;
        this.feedbackBanner = {
          text: 'BACKUP BATTERY ABSORBED SURGE! Reserve cell protected your working charge.',
          tone: 'neutral',
        };
        vaultAudio.play('surge', { rate: 1.25 });
      }
      this.emit();
    }
  }
}
