import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { MetrologyAudio } from './audio';
import { buildShiftCases, createTitleDemoCase } from './cases';
import { ScannerRenderer } from './renderer';
import {
  GameScreen,
  GameStateSnapshot,
  Particle,
  RibPairCase,
  SaveProfile,
  TheoremId,
  Vec2,
} from './types';

const DEFAULT_PROFILE: SaveProfile = {
  highScore: 0,
  shiftsCompleted: 0,
  bestAccuracy: 0,
};

const SHIFT_DURATION_SEC = 150; // 2:30 per shift
const ERROR_PENALTY_SEC = 15;
const TRAP_ANIM_MIN_SEC = 2.6;
const PASS_ANIM_DURATION_SEC = 0.85;

class TitaniumRibVerifierGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: ScannerRenderer;
  private readonly audio = new MetrologyAudio();

  // DOM elements
  private readonly hudLayer: HTMLElement;
  private readonly titleOverlay: HTMLElement;
  private readonly summaryOverlay: HTMLElement;
  private readonly hudQuota: HTMLElement;
  private readonly hudTimer: HTMLElement;
  private readonly hudScore: HTMLElement;
  private readonly hudAccuracy: HTMLElement;
  private readonly hudSerial: HTMLElement;
  private readonly hudPrompt: HTMLElement;
  private readonly feedbackToast: HTMLElement;
  private readonly btnStart: HTMLButtonElement;
  private readonly btnReplay: HTMLButtonElement;
  private readonly btnMute: HTMLButtonElement;
  private readonly btnNextRib: HTMLButtonElement;
  private readonly theoremButtons: HTMLButtonElement[];
  private readonly titleBest: HTMLElement;
  private readonly summaryBadge: HTMLElement;
  private readonly summaryTitle: HTMLElement;
  private readonly summarySubtitle: HTMLElement;
  private readonly statScore: HTMLElement;
  private readonly statAccuracy: HTMLElement;
  private readonly statVerified: HTMLElement;
  private readonly statTraps: HTMLElement;
  private readonly summaryBest: HTMLElement;

  // Game state
  private screen: GameScreen = 'title';
  private shiftNumber = 1;
  private cases: RibPairCase[] = [];
  private caseIndex = 0;
  private titleDemoCase: RibPairCase = createTitleDemoCase();
  private hiddenTagged = false;
  private hoverTag = false;

  private phase: 'inspect' | 'anim_pass' | 'anim_trap' | 'anim_error' = 'inspect';
  private phaseTime = 0;
  private enterProgress = 1;
  private shakeIntensity = 0;
  private toastTimer = 0;

  private timeRemaining = SHIFT_DURATION_SEC;
  private score = 0;
  private streak = 0;
  private verified = 0;
  private attempts = 0;
  private correctCount = 0;
  private trapsCaught = 0;
  private shiftPassed = false;
  private trapWasCorrectlyCaught = false;
  private whooshPlayedForTrap = false;

  private profile: SaveProfile = { ...DEFAULT_PROFILE };
  private particles: Particle[] = [];

  private simTime = 0;
  private paused = false;
  private lastRafMs = 0;
  private rafId = 0;
  private gamepadCooldown = 0;

  constructor() {
    this.canvas = document.getElementById('scanner-canvas') as HTMLCanvasElement;
    this.renderer = new ScannerRenderer(this.canvas);

    this.hudLayer = document.getElementById('hud-layer')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.summaryOverlay = document.getElementById('summary-overlay')!;
    this.hudQuota = document.getElementById('hud-quota')!;
    this.hudTimer = document.getElementById('hud-timer')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudAccuracy = document.getElementById('hud-accuracy')!;
    this.hudSerial = document.getElementById('hud-serial')!;
    this.hudPrompt = document.getElementById('hud-prompt')!;
    this.feedbackToast = document.getElementById('feedback-toast')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnNextRib = document.getElementById('btn-next-rib') as HTMLButtonElement;
    this.theoremButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.theorem-btn[data-theorem]'),
    );
    this.titleBest = document.getElementById('title-best')!;
    this.summaryBadge = document.getElementById('summary-badge')!;
    this.summaryTitle = document.getElementById('summary-title')!;
    this.summarySubtitle = document.getElementById('summary-subtitle')!;
    this.statScore = document.getElementById('stat-score')!;
    this.statAccuracy = document.getElementById('stat-accuracy')!;
    this.statVerified = document.getElementById('stat-verified')!;
    this.statTraps = document.getElementById('stat-traps')!;
    this.summaryBest = document.getElementById('summary-best')!;

    this.bindEvents();
    this.registerWindowHandle();
  }

  async boot(): Promise<void> {
    this.renderer.resize();
    await Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      this.renderer.loadAssets(),
      this.audio.init(),
      this.loadProfile(),
    ]);
    this.updateMuteButton();
    this.updateTitleBest();

    this.lastRafMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastRafMs) / 1000));
      this.lastRafMs = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private async loadProfile(): Promise<void> {
    const loaded = await loadState<SaveProfile>('trv_profile', DEFAULT_PROFILE);
    this.profile = {
      highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
      shiftsCompleted: Number.isFinite(loaded.shiftsCompleted) ? loaded.shiftsCompleted : 0,
      bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
    };
  }

  private async persistProfile(): Promise<void> {
    await saveState('trv_profile', this.profile);
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.startShift(1);
    });

    this.btnReplay.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.startShift(this.shiftPassed ? this.shiftNumber + 1 : 1);
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.btnNextRib.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.advanceAfterTrap();
    });

    for (const btn of this.theoremButtons) {
      btn.addEventListener('click', () => {
        const theorem = btn.dataset.theorem as TheoremId;
        this.audio.unlockAndStartBgm();
        this.submitTheorem(theorem);
      });
    }

    // Canvas pointer interactions for Step 1: Tagging Shared/Hidden Features
    this.canvas.addEventListener('pointerdown', (ev) => {
      if (this.screen !== 'playing' || this.phase !== 'inspect') return;
      this.audio.unlockAndStartBgm();
      const rect = this.canvas.getBoundingClientRect();
      const sx = ev.clientX - rect.left;
      const sy = ev.clientY - rect.top;
      this.tryTagAtScreen(sx, sy);
    });

    this.canvas.addEventListener('pointermove', (ev) => {
      if (this.screen !== 'playing' || this.phase !== 'inspect') {
        this.hoverTag = false;
        this.canvas.style.cursor = 'default';
        return;
      }
      const rect = this.canvas.getBoundingClientRect();
      const hit = this.isPointOverHiddenFeature(ev.clientX - rect.left, ev.clientY - rect.top);
      this.hoverTag = hit;
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    // Keyboard shortcuts (1-7 for theorems, Space/Enter for Start/Next, T for Tag, M for Mute)
    window.addEventListener('keydown', (ev) => {
      if (ev.repeat) return;
      const k = ev.key.toLowerCase();
      if (k === 'm') {
        this.audio.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.screen === 'title' && (k === 'enter' || k === ' ')) {
        ev.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startShift(1);
        return;
      }
      if (this.screen === 'gameover' && (k === 'enter' || k === ' ')) {
        ev.preventDefault();
        this.startShift(this.shiftPassed ? this.shiftNumber + 1 : 1);
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.phase === 'anim_trap' && (k === 'enter' || k === ' ')) {
        ev.preventDefault();
        this.advanceAfterTrap();
        return;
      }

      if (this.phase === 'inspect') {
        if (k === 't' || k === ' ') {
          ev.preventDefault();
          this.tagHiddenFeature();
          return;
        }
        const map: Record<string, TheoremId> = {
          '1': 'SSS',
          '2': 'SAS',
          '3': 'ASA',
          '4': 'AAS',
          '5': 'HL',
          '6': 'SSA',
          '7': 'AAA',
        };
        if (map[k]) {
          this.submitTheorem(map[k]);
        }
      }
    });
  }

  private getCurrentCase(): RibPairCase {
    return this.cases[this.caseIndex] ?? this.titleDemoCase;
  }

  private startShift(shiftNum: number): void {
    this.shiftNumber = shiftNum;
    this.cases = buildShiftCases(shiftNum);
    this.caseIndex = 0;
    this.screen = 'playing';
    this.timeRemaining = SHIFT_DURATION_SEC;
    this.score = 0;
    this.streak = 0;
    this.verified = 0;
    this.attempts = 0;
    this.correctCount = 0;
    this.trapsCaught = 0;
    this.shiftPassed = false;
    this.particles = [];

    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');

    this.loadCurrentCase();
    this.updateHud();
  }

  private loadCurrentCase(): void {
    this.hiddenTagged = false;
    this.hoverTag = false;
    this.phase = 'inspect';
    this.phaseTime = 0;
    this.enterProgress = 0;
    this.trapWasCorrectlyCaught = false;
    this.whooshPlayedForTrap = false;

    this.btnNextRib.classList.add('hidden');
    for (const btn of this.theoremButtons) {
      btn.classList.remove('hidden', 'correct-flash', 'wrong-flash');
      btn.disabled = false;
    }
    this.updateHud();
  }

  private isPointOverHiddenFeature(sx: number, sy: number): boolean {
    const c = this.getCurrentCase();
    if (c.hiddenFeature.type === 'none' || this.hiddenTagged) return false;
    const w = this.renderer.screenToWorld(sx, sy);
    const r = Math.max(0.18, c.hiddenFeature.hitRadius);

    // Check primary point
    if (Math.hypot(w.x - c.hiddenFeature.hitPoint.x, w.y - c.hiddenFeature.hitPoint.y) <= r) {
      return true;
    }
    // Check secondary point (e.g. alt interior)
    if (c.hiddenFeature.secondaryHitPoint) {
      const sp = c.hiddenFeature.secondaryHitPoint;
      if (Math.hypot(w.x - sp.x, w.y - sp.y) <= r) return true;
    }
    // Check distance to reflexive segment
    if (c.hiddenFeature.segment) {
      const [a, b] = c.hiddenFeature.segment;
      const dist = pointToSegmentDist(w, a, b);
      if (dist <= 0.12) return true;
    }
    return false;
  }

  private tryTagAtScreen(sx: number, sy: number): void {
    if (this.isPointOverHiddenFeature(sx, sy)) {
      this.tagHiddenFeature();
    }
  }

  tagHiddenFeature(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'inspect') return false;
    const c = this.getCurrentCase();
    if (c.hiddenFeature.type === 'none' || this.hiddenTagged) return false;

    this.hiddenTagged = true;
    this.hoverTag = false;
    this.canvas.style.cursor = 'default';
    this.audio.playSfx('tag');
    navigator.vibrate?.(15);

    const pt = this.renderer.worldToScreen(c.hiddenFeature.hitPoint);
    this.spawnParticles(pt.x, pt.y, '#34f5c5', 16);
    this.showToast(`TAGGED: ${c.hiddenFeature.label} — NOW SELECT THEOREM`, 'pass', 2.2);
    this.updateHud();
    return true;
  }

  submitTheorem(chosen: TheoremId): void {
    if (this.screen !== 'playing' || this.phase !== 'inspect') return;
    const c = this.getCurrentCase();
    const btn = this.theoremButtons.find((b) => b.dataset.theorem === chosen);

    this.attempts += 1;

    // Step 1 Check: Did the player forget to tag a required hidden feature?
    if (c.hiddenFeature.type !== 'none' && !this.hiddenTagged) {
      this.handleMistake(
        `AUDIT PENALTY -${ERROR_PENALTY_SEC}s: Tag the ${c.hiddenFeature.label.toLowerCase()} on the scanner first!`,
        btn,
      );
      return;
    }

    // Correct answer!
    if (chosen === c.theorem) {
      this.correctCount += 1;
      this.streak += 1;
      const bonus = 150 + Math.min(100, (this.streak - 1) * 25);
      this.score += bonus;
      this.verified += 1;

      if (btn) btn.classList.add('correct-flash');

      if (c.isCongruent) {
        this.phase = 'anim_pass';
        this.phaseTime = 0;
        this.audio.playSfx('bell_pass');
        navigator.vibrate?.(20);
        this.spawnParticles(this.canvas.clientWidth * 0.5, this.canvas.clientHeight * 0.45, '#34f5c5', 24);
        this.showToast(`✓ +${bonus} PTS — ${c.explanation}`, 'pass', 2.4);
      } else {
        // Correctly caught SSA or AAA trap -> launch live geometric proof animation!
        this.trapsCaught += 1;
        this.trapWasCorrectlyCaught = true;
        this.phase = 'anim_trap';
        this.phaseTime = 0;
        this.audio.playSfx('reject_trap');
        navigator.vibrate?.([15, 30, 15]);
        this.showToast(`✓ TRAP CAUGHT (+${bonus} PTS) — ${c.explanation}`, 'trap', 5.0);
        this.enterTrapProofUI();
      }
      this.updateHud();
      return;
    }

    // Incorrect theorem chosen
    if (!c.isCongruent) {
      // Player mistakenly tried to pass an SSA or AAA trap -> trigger penalty AND show the live proof animation!
      this.streak = 0;
      this.timeRemaining = Math.max(0, this.timeRemaining - ERROR_PENALTY_SEC);
      this.shakeIntensity = 1;
      this.audio.playSfx('error');
      navigator.vibrate?.(40);
      if (btn) btn.classList.add('wrong-flash');

      this.trapWasCorrectlyCaught = false;
      this.phase = 'anim_trap';
      this.phaseTime = 0;
      this.showToast(
        `AUDIT PENALTY -${ERROR_PENALTY_SEC}s: ${c.theorem} TRAP! ${c.explanation}`,
        'error',
        5.5,
      );
      this.enterTrapProofUI();
      this.updateHud();
      return;
    }

    // Wrong theorem on a valid congruent rib
    this.handleMistake(
      `AUDIT PENALTY -${ERROR_PENALTY_SEC}s: ${chosen} does not match the marked sides & angles. Re-inspect!`,
      btn,
    );
  }

  private enterTrapProofUI(): void {
    for (const b of this.theoremButtons) {
      b.disabled = true;
      b.classList.add('hidden');
    }
    this.btnNextRib.classList.remove('hidden');
  }

  private handleMistake(message: string, btn?: HTMLButtonElement): void {
    this.streak = 0;
    this.timeRemaining = Math.max(0, this.timeRemaining - ERROR_PENALTY_SEC);
    this.shakeIntensity = 1;
    this.phase = 'anim_error';
    this.phaseTime = 0;
    this.audio.playSfx('error');
    navigator.vibrate?.(35);
    if (btn) btn.classList.add('wrong-flash');
    this.showToast(message, 'error', 2.8);
    this.updateHud();

    if (this.timeRemaining <= 0) {
      this.finishShift(false);
    }
  }

  advanceAfterTrap(): void {
    if (this.screen !== 'playing' || this.phase !== 'anim_trap') return;
    if (this.timeRemaining <= 0) {
      this.finishShift(false);
      return;
    }
    if (this.trapWasCorrectlyCaught) {
      this.advanceToNextCase();
    } else {
      // They missed the trap; advance to next rib or let them retry? Advancing keeps shift pace brisk after seeing the proof!
      this.advanceToNextCase();
    }
  }

  private advanceToNextCase(): void {
    if (this.caseIndex + 1 >= this.cases.length) {
      this.finishShift(true);
    } else {
      this.caseIndex += 1;
      this.loadCurrentCase();
    }
  }

  private finishShift(completed: boolean): void {
    this.screen = 'gameover';
    this.shiftPassed = completed;
    this.hudLayer.classList.add('hidden');
    this.summaryOverlay.classList.remove('hidden');

    if (completed) {
      const timeBonus = Math.round(this.timeRemaining) * 5;
      this.score += timeBonus;
      this.audio.playSfx('shift_complete');
      this.profile.shiftsCompleted += 1;
    } else {
      this.audio.playSfx('error');
    }

    const acc = this.getAccuracy();
    if (this.score > this.profile.highScore) this.profile.highScore = this.score;
    if (acc > this.profile.bestAccuracy) this.profile.bestAccuracy = acc;
    void this.persistProfile();

    this.summaryBadge.textContent = completed
      ? `SHIFT 0${this.shiftNumber} COMPLETE`
      : 'SUPERVISOR AUDIT FAILURE';
    this.summaryTitle.textContent = completed ? 'SHIFT CERTIFIED' : 'SHIFT EXPIRED';
    this.summarySubtitle.textContent = completed
      ? 'Wing-rib tolerance verified. Approved parts loaded onto the assembly rack.'
      : 'Shift clock ran out during metrology inspection. Recalibrate and run a fresh shift.';
    this.statScore.textContent = this.score.toLocaleString();
    this.statAccuracy.textContent = `${acc}%`;
    this.statVerified.textContent = `${this.verified} / ${this.cases.length}`;
    this.statTraps.textContent = String(this.trapsCaught);
    this.summaryBest.textContent = `HIGH SCORE: ${this.profile.highScore.toLocaleString()} · SHIFTS CLEARED: ${this.profile.shiftsCompleted}`;
    this.btnReplay.textContent = completed ? 'NEXT SHIFT' : 'RETRY SHIFT';
  }

  private step(dt: number): void {
    this.simTime += dt;
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.8);
    }
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.feedbackToast.classList.remove('visible');
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this.pollGamepad(dt);

    if (this.screen !== 'playing') return;

    if (this.enterProgress < 1) {
      this.enterProgress = Math.min(1, this.enterProgress + dt * 2.4);
    }

    // Tick shift clock during active inspection
    if (this.phase === 'inspect') {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      this.updateTimerDisplay();
      if (this.timeRemaining <= 0) {
        this.finishShift(false);
        return;
      }
    }

    this.phaseTime += dt;

    if (this.phase === 'anim_pass' && this.phaseTime >= PASS_ANIM_DURATION_SEC) {
      this.advanceToNextCase();
    } else if (this.phase === 'anim_error' && this.phaseTime >= 0.55) {
      this.phase = 'inspect';
      this.phaseTime = 0;
      for (const b of this.theoremButtons) b.classList.remove('wrong-flash');
    } else if (this.phase === 'anim_trap') {
      if (!this.whooshPlayedForTrap && this.phaseTime >= 0.25) {
        this.whooshPlayedForTrap = true;
        this.audio.playSfx('hinge_whoosh');
      }
      // Auto-advance option isn't forced immediately so player can admire the hinge/scale proof,
      // but if left running for 6.5s it advances cleanly.
      if (this.phaseTime >= TRAP_ANIM_MIN_SEC + 4.0) {
        this.advanceAfterTrap();
      }
    }
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    if (this.screen === 'title' && pad.buttons[0]?.pressed) {
      this.gamepadCooldown = 0.35;
      this.audio.unlockAndStartBgm();
      this.startShift(1);
    } else if (this.screen === 'gameover' && pad.buttons[0]?.pressed) {
      this.gamepadCooldown = 0.35;
      this.startShift(this.shiftPassed ? this.shiftNumber + 1 : 1);
    } else if (this.screen === 'playing') {
      if (this.phase === 'anim_trap' && pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.advanceAfterTrap();
      } else if (this.phase === 'inspect' && pad.buttons[3]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.tagHiddenFeature();
      }
    }
  }

  private render(): void {
    this.renderer.render({
      time: this.simTime,
      currentCase: this.screen === 'title' ? this.titleDemoCase : this.getCurrentCase(),
      hiddenTagged: this.hiddenTagged,
      phase: this.phase,
      phaseTime: this.phaseTime,
      enterProgress: this.screen === 'title' ? 1 : this.enterProgress,
      shakeIntensity: this.shakeIntensity,
      isTitleDemo: this.screen === 'title',
      hoverTag: this.hoverTag,
      particles: this.particles,
    });
  }

  private spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 80 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 2.5 + Math.random() * 2.5,
        color,
      });
    }
  }

  private showToast(msg: string, kind: 'pass' | 'trap' | 'error', durationSec: number): void {
    this.feedbackToast.textContent = msg;
    this.feedbackToast.className = `visible toast-${kind}`;
    this.toastTimer = durationSec;
  }

  private getAccuracy(): number {
    if (this.attempts === 0) return 100;
    return Math.round((this.correctCount / this.attempts) * 100);
  }

  private updateTimerDisplay(): void {
    const sec = Math.ceil(this.timeRemaining);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    this.hudTimer.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    this.hudTimer.classList.remove('warn', 'danger');
    if (sec <= 25) this.hudTimer.classList.add('danger');
    else if (sec <= 55) this.hudTimer.classList.add('warn');
  }

  private updateHud(): void {
    const c = this.getCurrentCase();
    this.hudQuota.textContent = `${this.verified} / ${this.cases.length}`;
    this.hudScore.textContent = this.score.toLocaleString();
    this.hudAccuracy.textContent = `${this.getAccuracy()}%`;
    this.hudSerial.textContent = c.serial;
    this.updateTimerDisplay();

    if (this.phase === 'anim_trap') {
      this.hudPrompt.textContent = 'LIVE GEOMETRIC COUNTEREXAMPLE — TAP NEXT RIB';
      this.hudPrompt.classList.remove('needs-tag');
    } else if (c.hiddenFeature.type !== 'none' && !this.hiddenTagged) {
      this.hudPrompt.textContent = c.hiddenFeature.hintText;
      this.hudPrompt.classList.add('needs-tag');
    } else {
      this.hudPrompt.textContent = 'SELECT CONGRUENCE THEOREM OR REJECT TRAP';
      this.hudPrompt.classList.remove('needs-tag');
    }
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  private updateTitleBest(): void {
    this.titleBest.textContent = `HIGH SCORE: ${this.profile.highScore.toLocaleString()} · SHIFTS CLEARED: ${this.profile.shiftsCompleted}`;
  }

  private getStateSnapshot(): GameStateSnapshot {
    const c = this.screen === 'playing' ? this.getCurrentCase() : null;
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, Math.ceil(this.timeRemaining / ERROR_PENALTY_SEC)),
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      quota: this.cases.length || 9,
      verified: this.verified,
      attempts: this.attempts,
      correctCount: this.correctCount,
      trapsCaught: this.trapsCaught,
      accuracy: this.getAccuracy(),
      shiftPassed: this.shiftPassed,
      currentSerial: c?.serial ?? '',
      expectedTheorem: c?.theorem ?? null,
      hiddenFeatureType: c?.hiddenFeature.type ?? 'none',
      hiddenFeatureTagged: this.hiddenTagged,
      phase: this.phase,
      player: { x: 0, y: 0 },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
        self.lastRafMs = performance.now();
      },
      tagHiddenFeature() {
        return self.tagHiddenFeature();
      },
      submitTheorem(theorem: TheoremId) {
        self.submitTheorem(theorem);
      },
      advanceCase() {
        self.advanceAfterTrap();
      },
    };
  }
}

function pointToSegmentDist(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

const game = new TitaniumRibVerifierGame();
void game.boot();
