import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { CompassAudio } from './audio';
import { abs, add, arg, c, conj, eq, formatComplex, mul, scale, sub } from './complex';
import { LEVELS } from './levels';
import { OscilloscopeRenderer } from './renderer';
import {
  Complex,
  ElectricArc,
  FeedbackTone,
  GameHandle,
  GameStateSnapshot,
  LevelDef,
  OperationDef,
  SaveData,
  SparkParticle,
  VectorAnim,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  clearedLevels: [],
  bestScore: 0,
};

interface HistoryEntry {
  current: Complex;
  denominator: Complex | null;
  passedGates: string[];
}

export class ComplexCompassGame {
  private renderer: OscilloscopeRenderer;
  private audio: CompassAudio;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private time = 0;

  private levelIdx = 0;
  private current: Complex = c(1, 1);
  private displayVector: Complex = c(1, 1);
  private denominator: Complex | null = null;
  private passedGates = new Set<string>();
  private history: HistoryEntry[] = [];

  private steps = 0;
  private score = 0;
  private overloads = 0;
  private levelCleared = false;

  private anim: VectorAnim | null = null;
  private hoverPreview: Complex | null = null;
  private sparks: SparkParticle[] = [];
  private arcs: ElectricArc[] = [];
  private shakeTimer = 0;
  private overloadFlash = 0;
  private invertFlash = 0;
  private successFlash = 0;

  private save: SaveData = { ...DEFAULT_SAVE, clearedLevels: [] };
  private unsubAutoSave: (() => void) | null = null;

  // Cached DOM references
  private elHudTop = document.getElementById('hud-top')!;
  private elHudBottom = document.getElementById('hud-bottom')!;
  private elLevelPill = document.getElementById('hud-level-pill')!;
  private elLevelTitle = document.getElementById('hud-level-title')!;
  private elLevelGoal = document.getElementById('hud-level-goal')!;
  private elCurrent = document.getElementById('hud-current')!;
  private elTarget = document.getElementById('hud-target')!;
  private elRatioWrap = document.getElementById('hud-ratio-wrap')!;
  private elRatioDiv = document.getElementById('hud-ratio-divider')!;
  private elRatio = document.getElementById('hud-ratio')!;
  private elSteps = document.getElementById('hud-steps')!;
  private elScore = document.getElementById('hud-score')!;
  private elFeedback = document.getElementById('feedback-banner')!;
  private elOpButtons = document.getElementById('op-buttons')!;
  private elBtnMute = document.getElementById('btn-mute')!;
  private elBtnUndo = document.getElementById('btn-undo') as HTMLButtonElement;

  private elModalTitle = document.getElementById('modal-title')!;
  private elModalClear = document.getElementById('modal-clear')!;
  private elModalVictory = document.getElementById('modal-victory')!;
  private elModalLevels = document.getElementById('modal-levels')!;
  private elLevelGrid = document.getElementById('level-grid')!;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new OscilloscopeRenderer(canvas);
    this.audio = new CompassAudio();

    this.bindUI();
    this.bindKeyboard();
    window.addEventListener('resize', () => this.renderer.resize(this.level.gridRange));
  }

  public get level(): LevelDef {
    return LEVELS[this.levelIdx];
  }

  public async init(): Promise<void> {
    await this.audio.init();
    this.updateMuteLabel();

    const loaded = await loadState<SaveData>('cpc_save_v1', DEFAULT_SAVE);
    if (loaded && typeof loaded === 'object') {
      this.save = {
        schemaVersion: 1,
        unlockedLevel: Number.isFinite(loaded.unlockedLevel)
          ? Math.max(1, Math.min(LEVELS.length, loaded.unlockedLevel))
          : 1,
        clearedLevels: Array.isArray(loaded.clearedLevels) ? [...loaded.clearedLevels] : [],
        bestScore: Number.isFinite(loaded.bestScore) ? Math.max(0, loaded.bestScore) : 0,
      };
    }

    this.unsubAutoSave = registerAutoSave(() => ({ cpc_save_v1: this.save }), {
      intervalMs: 12000,
    });

    this.loadLevel(0, false);
    this.renderer.resize(this.level.gridRange);
  }

  public getHandle(): GameHandle {
    const self = this;
    return {
      get state(): GameStateSnapshot {
        return self.buildSnapshot();
      },
      sim: (seconds: number) => {
        const dt = 1 / 60;
        const count = Math.max(1, Math.round(seconds / dt));
        for (let i = 0; i < count; i++) {
          this.update(dt);
        }
        this.render();
      },
      start: () => this.startGame(),
      selectLevel: (index: number) => this.loadLevel(index, true),
      applyOp: (index: number) => this.triggerOperation(index),
      resetLevel: () => this.resetCurrentLevel(),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
    };
  }

  private buildSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, 3 - this.overloads),
      level: this.levelIdx + 1,
      totalLevels: LEVELS.length,
      current: { ...this.current },
      target: { ...this.level.target },
      steps: this.steps,
      par: this.level.par,
      overloads: this.overloads,
      player: { x: this.current.re, y: this.current.im },
    };
  }

  private bindUI(): void {
    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startGame();
    });

    document.getElementById('btn-reset')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.resetCurrentLevel();
    });

    this.elBtnUndo.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.undoStep();
    });

    document.getElementById('btn-hint')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.setFeedback(this.level.hint, 'hint');
    });

    this.elBtnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    document.getElementById('btn-levels')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openLevelSelect();
    });

    document.getElementById('btn-close-levels')!.addEventListener('click', () => {
      this.audio.playClick();
      this.elModalLevels.classList.add('hidden');
    });

    document.getElementById('btn-next-level')!.addEventListener('click', () => {
      this.audio.playClick();
      this.elModalClear.classList.add('hidden');
      if (this.levelIdx + 1 < LEVELS.length) {
        this.loadLevel(this.levelIdx + 1, true);
      } else {
        this.showVictory();
      }
    });

    document.getElementById('btn-replay-level')!.addEventListener('click', () => {
      this.audio.playClick();
      this.elModalClear.classList.add('hidden');
      this.resetCurrentLevel();
    });

    document.getElementById('btn-play-again')!.addEventListener('click', () => {
      this.audio.playClick();
      this.elModalVictory.classList.add('hidden');
      this.score = 0;
      this.overloads = 0;
      this.screen = 'playing';
      this.loadLevel(0, true);
    });

    document.getElementById('btn-victory-levels')!.addEventListener('click', () => {
      this.audio.playClick();
      this.elModalVictory.classList.add('hidden');
      this.openLevelSelect();
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (this.screen === 'title') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startGame();
        }
        return;
      }

      if (!this.elModalClear.classList.contains('hidden')) {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          document.getElementById('btn-next-level')!.click();
        }
        return;
      }

      if (!this.elModalLevels.classList.contains('hidden')) {
        if (key === 'escape') {
          this.elModalLevels.classList.add('hidden');
        }
        return;
      }

      if (key >= '1' && key <= '9') {
        const idx = parseInt(key, 10) - 1;
        if (idx < this.level.operations.length) {
          this.audio.unlockAndStartBgm();
          this.triggerOperation(idx);
        }
      } else if (key === 'r') {
        this.audio.playClick();
        this.resetCurrentLevel();
      } else if (key === 'z') {
        this.audio.playClick();
        this.undoStep();
      } else if (key === 'h') {
        this.audio.playClick();
        this.setFeedback(this.level.hint, 'hint');
      } else if (key === 'm') {
        this.audio.toggleMute();
        this.updateMuteLabel();
      }
    });
  }

  public startGame(): void {
    this.screen = 'playing';
    this.elModalTitle.classList.add('hidden');
    this.elModalVictory.classList.add('hidden');
    this.elHudTop.classList.remove('hidden');
    this.elHudBottom.classList.remove('hidden');
    this.loadLevel(this.levelIdx, true);
  }

  public loadLevel(index: number, showPlayingUi = true): void {
    this.levelIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lv = this.level;
    this.current = { ...lv.start };
    this.displayVector = { ...lv.start };
    this.denominator = lv.initialDenominator ? { ...lv.initialDenominator } : null;
    this.passedGates.clear();
    this.history = [];
    this.steps = 0;
    this.levelCleared = false;
    this.anim = null;
    this.hoverPreview = null;

    if (showPlayingUi) {
      this.screen = 'playing';
      this.elModalTitle.classList.add('hidden');
      this.elModalClear.classList.add('hidden');
      this.elModalVictory.classList.add('hidden');
      this.elModalLevels.classList.add('hidden');
      this.elHudTop.classList.remove('hidden');
      this.elHudBottom.classList.remove('hidden');
    }

    this.renderer.resize(lv.gridRange);
    this.rebuildOperationButtons();
    this.syncHud();
    this.setFeedback(`Stage ${lv.id}: ${lv.topic} — Select an operation below.`, 'info');
  }

  public resetCurrentLevel(): void {
    this.loadLevel(this.levelIdx, true);
  }

  private undoStep(): void {
    if (this.levelCleared || this.history.length === 0) return;
    const prev = this.history.pop()!;
    this.current = { ...prev.current };
    this.displayVector = { ...prev.current };
    this.denominator = prev.denominator ? { ...prev.denominator } : null;
    this.passedGates = new Set(prev.passedGates);
    this.steps = Math.max(0, this.steps - 1);
    this.anim = null;
    this.syncHud();
    this.setFeedback('Reverted last phase step.', 'info');
  }

  private rebuildOperationButtons(): void {
    this.elOpButtons.innerHTML = '';
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;

    this.level.operations.forEach((op, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `op-btn theme-${op.theme}`;
      btn.innerHTML = `
        <span class="op-key">${idx + 1}</span>
        <span class="op-main">${op.label}</span>
        <span class="op-sub">${op.sublabel}</span>
      `;

      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.triggerOperation(idx);
      });

      if (!isCoarse) {
        btn.addEventListener('mouseenter', () => {
          this.hoverPreview = this.computePreview(op);
        });
        btn.addEventListener('mouseleave', () => {
          this.hoverPreview = null;
        });
      }

      this.elOpButtons.appendChild(btn);
    });
  }

  private computePreview(op: OperationDef): Complex | null {
    if (op.kind === 'trap_i2_plus1' || op.kind === 'rationalize') return null;
    if (op.kind === 'add' && op.operand) return add(this.current, op.operand);
    if (op.kind === 'sub' && op.operand) return sub(this.current, op.operand);
    if (op.kind === 'mul' && op.operand) return mul(this.current, op.operand);
    if (op.kind === 'conjugate') return conj(this.current);
    if (op.kind === 'div_real' && op.realDivisor) return scale(this.current, 1 / op.realDivisor);
    return null;
  }

  public triggerOperation(idx: number): void {
    if (this.screen !== 'playing' || this.levelCleared) return;
    const op = this.level.operations[idx];
    if (!op) return;

    // Snap any ongoing animation to its end before applying next
    if (this.anim) {
      this.displayVector = { ...this.current };
      this.anim = null;
    }

    const from = { ...this.current };

    // 1. Explicit i² = +1 trap -> Circuit Overload!
    if (op.kind === 'trap_i2_plus1') {
      this.triggerOverload(
        op.overloadMessage || 'CIRCUIT OVERLOAD! Remember: i² = -1 (180° phase flip), not +1!',
      );
      return;
    }

    // 2. Impedance Rationalization step (Level 8)
    if (op.kind === 'rationalize' && op.operand) {
      if (!this.denominator || this.denominator.im === 0) {
        this.setFeedback('Denominator is already purely Real! Now divide by the Real denominator.', 'hint');
        this.audio.playClick();
        return;
      }

      if (!op.isConjugateStep) {
        this.triggerOverload(
          op.overloadMessage ||
            'REACTANCE FAULT! Multiply by the complex conjugate (a - bi) to eliminate i from the denominator!',
        );
        return;
      }

      this.pushHistory();
      const nextNum = mul(this.current, op.operand);
      const nextDen = mul(this.denominator, op.operand);
      this.current = nextNum;
      this.denominator = nextDen;
      this.steps++;
      this.anim = { kind: 'rotate', from, to: { ...nextNum }, progress: 0, duration: 0.45 };
      this.audio.playGatePass();
      this.spawnSparks(this.renderer.toScreen(nextNum), '#f5c542', 16);
      this.setFeedback(
        `Rationalized! Numerator → ${formatComplex(nextNum)}, Denominator → ${formatComplex(nextDen)} (purely Real!). Now divide by ${formatComplex(nextDen)}.`,
        'success',
      );
      this.syncHud();
      return;
    }

    // 3. Real division on Rationalization level
    if (op.kind === 'div_real' && op.realDivisor) {
      if (this.denominator && this.denominator.im !== 0) {
        this.triggerOverload(
          'Cannot divide directly by a complex denominator! First multiply by the conjugate (1 - i)/(1 - i).',
        );
        return;
      }
      this.pushHistory();
      const next = scale(this.current, 1 / op.realDivisor);
      if (this.denominator) {
        this.denominator = scale(this.denominator, 1 / op.realDivisor);
      }
      this.current = next;
      this.steps++;
      this.anim = { kind: 'translate', from, to: { ...next }, progress: 0, duration: 0.38 };
      this.audio.playShift(false);
      this.resolvePostMove(from, next);
      return;
    }

    // 4. Standard Add / Sub / Mul / Conjugate
    let next: Complex = from;
    let animKind: VectorAnim['kind'] = 'translate';
    let isRotation = false;

    if (op.kind === 'add' && op.operand) {
      next = add(from, op.operand);
      animKind = 'translate';
    } else if (op.kind === 'sub' && op.operand) {
      next = sub(from, op.operand);
      animKind = 'translate';
    } else if (op.kind === 'mul' && op.operand) {
      next = mul(from, op.operand);
      animKind = 'rotate';
      isRotation = true;
    } else if (op.kind === 'conjugate') {
      next = conj(from);
      animKind = 'conjugate';
    }

    // Prevent runaway out-of-bounds vectors
    const maxBound = this.level.gridRange + 1.5;
    if (Math.abs(next.re) > maxBound || Math.abs(next.im) > maxBound) {
      this.triggerOverload(
        `SIGNAL CLIPPED! ${formatComplex(next)} exceeds oscilloscope grid range (±${this.level.gridRange}).`,
      );
      return;
    }

    this.pushHistory();
    this.steps++;

    // Check Hazard Filter Gate collision -> Phase Inversion bounce (flips imaginary sign!)
    const hitHazard = this.level.gates.find((g) => g.kind === 'hazard' && eq(next, g.pos, g.radius ?? 0.45));
    if (hitHazard) {
      const inverted = conj(next);
      this.current = inverted;
      this.anim = {
        kind: 'bounce',
        from,
        hitPoint: { ...next },
        to: { ...inverted },
        progress: 0,
        duration: 0.55,
      };
      this.invertFlash = 1;
      this.shakeTimer = 0.28;
      this.audio.playPhaseInvert();
      const hp = this.renderer.toScreen(next);
      const ip = this.renderer.toScreen(inverted);
      this.spawnSparks(hp, '#ff9f2e', 22);
      this.arcs.push({ x1: hp.x, y1: hp.y, x2: ip.x, y2: ip.y, color: '#ff9f2e', life: 0.35, maxLife: 0.35 });
      this.setFeedback(
        `PHASE INVERSION! Hit wrong filter gate at ${formatComplex(next)} — bounced with flipped imaginary sign to ${formatComplex(inverted)}!`,
        'invert',
      );
      this.syncHud();
      return;
    }

    this.current = next;
    this.anim = { kind: animKind, from, to: { ...next }, progress: 0, duration: isRotation ? 0.44 : 0.36 };
    this.audio.playShift(isRotation);
    this.resolvePostMove(from, next);
  }

  private resolvePostMove(_from: Complex, next: Complex): void {
    // Check Pass Filter Gates
    for (const gate of this.level.gates) {
      if (gate.kind === 'pass' && eq(next, gate.pos, gate.radius ?? 0.45)) {
        if (!this.passedGates.has(gate.id)) {
          this.passedGates.add(gate.id);
          this.audio.playGatePass();
          this.spawnSparks(this.renderer.toScreen(gate.pos), '#34f5a1', 20);
          this.setFeedback(
            `PASS GATE OPENED at ${formatComplex(gate.pos)}! Now align with target ${formatComplex(this.level.target)}.`,
            'success',
          );
        }
      }
    }

    // Check Target Alignment
    const allPassGatesOpen = this.level.gates
      .filter((g) => g.kind === 'pass')
      .every((g) => this.passedGates.has(g.id));
    const denomCleared = !this.denominator || (eq(this.denominator, c(1, 0)) && this.denominator.im === 0);

    if (eq(next, this.level.target) && allPassGatesOpen && denomCleared) {
      this.onLevelClear();
    } else if (eq(next, this.level.target) && !allPassGatesOpen) {
      this.setFeedback(
        'Reached target coordinates, but the PASS GATE is still closed! Route through the Pass Gate first.',
        'hint',
      );
    } else if (!this.elFeedback.classList.contains('success')) {
      this.setFeedback(`Phasor tuned to ${formatComplex(next)}. Target: ${formatComplex(this.level.target)}.`, 'info');
    }

    this.syncHud();
  }

  private triggerOverload(message: string): void {
    this.overloads++;
    this.overloadFlash = 1;
    this.shakeTimer = 0.38;
    this.audio.playOverload();
    const p = this.renderer.toScreen(this.current);
    this.spawnSparks(p, '#ff4d5a', 28);
    this.arcs.push({
      x1: this.renderer.cx,
      y1: this.renderer.cy,
      x2: p.x,
      y2: p.y,
      color: '#ff4d5a',
      life: 0.4,
      maxLife: 0.4,
    });
    this.setFeedback(message, 'overload');
    this.syncHud();
  }

  private onLevelClear(): void {
    this.levelCleared = true;
    this.successFlash = 1;
    this.shakeTimer = 0.16;
    this.audio.playSnapLock();

    const tp = this.renderer.toScreen(this.level.target);
    this.spawnSparks(tp, '#34f5a1', 36);
    this.spawnSparks(tp, '#f5c542', 18);
    this.arcs.push({
      x1: this.renderer.cx,
      y1: this.renderer.cy,
      x2: tp.x,
      y2: tp.y,
      color: '#34f5a1',
      life: 0.55,
      maxLife: 0.55,
    });

    const parBonus = this.steps <= this.level.par ? 250 : Math.max(100, 250 - (this.steps - this.level.par) * 40);
    this.score += parBonus;

    // Update persistent save
    if (!this.save.clearedLevels.includes(this.level.id)) {
      this.save.clearedLevels.push(this.level.id);
    }
    this.save.unlockedLevel = Math.max(this.save.unlockedLevel, Math.min(LEVELS.length, this.levelIdx + 2));
    this.save.bestScore = Math.max(this.save.bestScore, this.score);
    saveState('cpc_save_v1', this.save).catch(() => {});

    this.setFeedback(
      `ELECTRICAL SNAP LOCK! Aligned with ${formatComplex(this.level.target)} in ${this.steps} step${this.steps === 1 ? '' : 's'}!`,
      'success',
    );
    this.syncHud();

    // Populate Clear Modal after brief visual snap beat
    document.getElementById('clear-title')!.textContent = `STAGE ${this.level.id} ALIGNED`;
    document.getElementById('clear-summary')!.textContent = `${this.level.topic} mastered — signal locked at ${formatComplex(this.level.target)}.`;
    document.getElementById('clear-steps')!.textContent = String(this.steps);
    document.getElementById('clear-par')!.textContent = String(this.level.par);
    document.getElementById('clear-bonus')!.textContent = `+${parBonus}`;
    const nextBtn = document.getElementById('btn-next-level')!;
    nextBtn.textContent = this.levelIdx + 1 < LEVELS.length ? 'NEXT CIRCUIT' : 'FINISH GRID';

    window.setTimeout(() => {
      if (this.levelCleared && this.screen === 'playing') {
        this.elModalClear.classList.remove('hidden');
      }
    }, 680);
  }

  private showVictory(): void {
    this.screen = 'gameover';
    document.getElementById('victory-score')!.textContent = String(this.score);
    document.getElementById('victory-best')!.textContent = String(this.save.bestScore);
    document.getElementById('victory-overloads')!.textContent = String(this.overloads);
    this.elModalVictory.classList.remove('hidden');
  }

  private openLevelSelect(): void {
    this.elLevelGrid.innerHTML = '';
    LEVELS.forEach((lv, idx) => {
      const unlocked = idx + 1 <= this.save.unlockedLevel || this.save.clearedLevels.includes(lv.id);
      const cleared = this.save.clearedLevels.includes(lv.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-card-btn${cleared ? ' cleared' : ''}${idx === this.levelIdx ? ' current' : ''}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span class="level-card-num">STAGE ${lv.id}${cleared ? ' ✓' : ''}</span>
        <span class="level-card-name">${lv.title}</span>
        <span class="level-card-topic">${lv.topic}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.loadLevel(idx, true);
      });
      this.elLevelGrid.appendChild(btn);
    });
    this.elModalLevels.classList.remove('hidden');
  }

  private pushHistory(): void {
    this.history.push({
      current: { ...this.current },
      denominator: this.denominator ? { ...this.denominator } : null,
      passedGates: Array.from(this.passedGates),
    });
  }

  private spawnSparks(origin: { x: number; y: number }, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 210;
      const life = 0.28 + Math.random() * 0.34;
      this.sparks.push({
        x: origin.x,
        y: origin.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life,
        maxLife: life,
        color,
        size: 1.6 + Math.random() * 2.2,
      });
    }
  }

  private setFeedback(text: string, tone: FeedbackTone): void {
    this.elFeedback.textContent = text;
    this.elFeedback.className = tone;
  }

  private updateMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.elBtnMute.textContent = muted ? 'MUTED' : 'SFX ON';
    this.elBtnMute.classList.toggle('active', muted);
  }

  private syncHud(): void {
    const lv = this.level;
    this.elLevelPill.textContent = `LVL ${lv.id} / ${LEVELS.length}`;
    this.elLevelTitle.textContent = lv.title;
    this.elLevelGoal.textContent = lv.goalText;
    this.elCurrent.textContent = formatComplex(this.current);
    this.elTarget.textContent = formatComplex(lv.target);
    this.elSteps.textContent = `${this.steps}/${lv.par}`;
    this.elScore.textContent = String(this.score);
    this.elBtnUndo.disabled = this.history.length === 0 || this.levelCleared;

    if (this.denominator && !eq(this.denominator, c(1, 0))) {
      this.elRatioWrap.classList.remove('hidden');
      this.elRatioDiv.classList.remove('hidden');
      this.elRatio.textContent = `(${formatComplex(this.current)}) / (${formatComplex(this.denominator)})`;
    } else {
      this.elRatioWrap.classList.add('hidden');
      this.elRatioDiv.classList.add('hidden');
    }
  }

  public update(dt: number): void {
    if (this.paused) return;
    const clamped = Math.min(dt, 0.05);
    this.time += clamped;

    // Decay screen effects
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - clamped);
    if (this.overloadFlash > 0) this.overloadFlash = Math.max(0, this.overloadFlash - clamped * 2.1);
    if (this.invertFlash > 0) this.invertFlash = Math.max(0, this.invertFlash - clamped * 2.0);
    if (this.successFlash > 0) this.successFlash = Math.max(0, this.successFlash - clamped * 1.4);

    // Update phasor vector animation
    if (this.anim) {
      this.anim.progress = Math.min(1, this.anim.progress + clamped / this.anim.duration);
      const t = this.easeOutCubic(this.anim.progress);

      if (this.anim.kind === 'rotate') {
        // Smooth polar interpolation (angle + magnitude)
        const r0 = abs(this.anim.from);
        const r1 = abs(this.anim.to);
        const a0 = arg(this.anim.from);
        const a1 = arg(this.anim.to);
        let da = a1 - a0;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const r = r0 + (r1 - r0) * t;
        const a = a0 + da * t;
        this.displayVector = { re: Math.cos(a) * r, im: Math.sin(a) * r };
      } else if (this.anim.kind === 'bounce' && this.anim.hitPoint) {
        if (this.anim.progress < 0.45) {
          const u = this.easeOutCubic(this.anim.progress / 0.45);
          this.displayVector = {
            re: this.anim.from.re + (this.anim.hitPoint.re - this.anim.from.re) * u,
            im: this.anim.from.im + (this.anim.hitPoint.im - this.anim.from.im) * u,
          };
        } else {
          const u = this.easeOutCubic((this.anim.progress - 0.45) / 0.55);
          this.displayVector = {
            re: this.anim.hitPoint.re + (this.anim.to.re - this.anim.hitPoint.re) * u,
            im: this.anim.hitPoint.im + (this.anim.to.im - this.anim.hitPoint.im) * u,
          };
        }
      } else {
        // Linear / conjugate interpolation
        this.displayVector = {
          re: this.anim.from.re + (this.anim.to.re - this.anim.from.re) * t,
          im: this.anim.from.im + (this.anim.to.im - this.anim.from.im) * t,
        };
      }

      if (this.anim.progress >= 1) {
        this.displayVector = { ...this.current };
        this.anim = null;
      }
    } else {
      this.displayVector = { ...this.current };
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * clamped;
      s.y += s.vy * clamped;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= clamped;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    // Update arcs
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= clamped;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
  }

  public render(): void {
    this.renderer.render({
      time: this.time,
      level: this.level,
      displayVector: this.displayVector,
      target: this.level.target,
      anim: this.anim,
      hoverPreview: this.hoverPreview,
      passedGates: this.passedGates,
      sparks: this.sparks,
      arcs: this.arcs,
      shakeTimer: this.shakeTimer,
      overloadFlash: this.overloadFlash,
      invertFlash: this.invertFlash,
      successFlash: this.successFlash,
      isTitle: this.screen === 'title',
    });
  }

  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  public dispose(): void {
    this.unsubAutoSave?.();
  }
}
