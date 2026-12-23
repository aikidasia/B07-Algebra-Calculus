import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SonarAudio } from './audio';
import {
  computeProximity,
  createSeededRng,
  defaultAimForPuzzle,
  evaluateGraphMatch,
  evaluateSplitMatch,
  formatBranchSplitHint,
  formatGraphEquation,
  formatNum,
  formatSplitEquation,
  generateWavePuzzle,
  repositionPuzzleOnMiss,
  SLOPE_STEPS,
  snapHalf,
  snapInt,
} from './puzzles';
import { type DragTarget, RadarRenderer } from './renderer';
import type {
  FeedbackBanner,
  FloatingCallout,
  GameScreen,
  GameStateSnapshot,
  PersistedRecords,
  PlayerAim,
  PlayModeFilter,
  PulsePacket,
  Puzzle,
  RadarRipple,
} from './types';

const PUZZLES_PER_WAVE = 3;
const MAX_LIVES = 3;
const RECORDS_KEY = 'canyon_echo_records';

const DEFAULT_RECORDS: PersistedRecords = {
  highScore: 0,
  bestWave: 1,
  bestStreak: 0,
};

class CanyonEchoGame {
  private renderer: RadarRenderer;
  private audio: SonarAudio;
  private rng: () => number;

  private screen: GameScreen = 'title';
  private modeFilter: PlayModeFilter = 'campaign';
  private score = 0;
  private lives = MAX_LIVES;
  private streak = 0;
  private bestRunStreak = 0;
  private wave = 1;
  private puzzlesSolvedInWave = 0;
  private records: PersistedRecords = { ...DEFAULT_RECORDS };

  private puzzle: Puzzle;
  private aim: PlayerAim;
  private ripples: RadarRipple[] = [];
  private pulses: PulsePacket[] = [];
  private callouts: FloatingCallout[] = [];
  private banner: FeedbackBanner | null = null;

  private activeDrag: DragTarget = null;
  private paused = false;
  private lastTime = 0;
  private rafId = 0;
  private titleDemoTime = 0;
  private pendingAdvanceTimer = 0;
  private gpCooldown = 0;
  private gpFirePrev = false;
  private gpNoSolPrev = false;
  private unsubscribeAutoSave: (() => void) | null = null;

  // DOM elements
  private canvas: HTMLCanvasElement;
  private titleOverlay: HTMLElement;
  private gameoverOverlay: HTMLElement;
  private toastEl: HTMLElement;
  private toastTitleEl: HTMLElement;
  private toastSubEl: HTMLElement;

  private hudWaveEl: HTMLElement;
  private hudScoreEl: HTMLElement;
  private hudBestEl: HTMLElement;
  private hudStreakEl: HTMLElement;
  private hudLivesEl: HTMLElement;
  private hudModeBadgeEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private eqTitleEl: HTMLElement;
  private eqMainEl: HTMLElement;
  private eqHintEl: HTMLElement;
  private freqFillEl: HTMLElement;
  private freqLabelEl: HTMLElement;

  private graphControlsEl: HTMLElement;
  private splitControlsEl: HTMLElement;

  private sliderH: HTMLInputElement;
  private sliderK: HTMLInputElement;
  private sliderA: HTMLInputElement;
  private valHEl: HTMLElement;
  private valKEl: HTMLElement;
  private valAEl: HTMLElement;

  private sliderX1: HTMLInputElement;
  private sliderX2: HTMLInputElement;
  private valX1El: HTMLElement;
  private valX2El: HTMLElement;

  private fireBtn: HTMLButtonElement;
  private noSolBtn: HTMLButtonElement;
  private controlHintEl: HTMLElement;

  private goScoreEl: HTMLElement;
  private goBestEl: HTMLElement;
  private goWaveEl: HTMLElement;
  private goStreakEl: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('radar-canvas') as HTMLCanvasElement;
    this.renderer = new RadarRenderer(this.canvas);
    this.audio = new SonarAudio();
    this.rng = createSeededRng((Date.now() ^ 0x5f3759df) >>> 0);

    // Query DOM
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.gameoverOverlay = document.getElementById('gameover-overlay')!;
    this.toastEl = document.getElementById('radar-toast')!;
    this.toastTitleEl = document.getElementById('toast-title')!;
    this.toastSubEl = document.getElementById('toast-sub')!;

    this.hudWaveEl = document.getElementById('hud-wave')!;
    this.hudScoreEl = document.getElementById('hud-score')!;
    this.hudBestEl = document.getElementById('hud-best')!;
    this.hudStreakEl = document.getElementById('hud-streak')!;
    this.hudLivesEl = document.getElementById('hud-lives')!;
    this.hudModeBadgeEl = document.getElementById('hud-mode-badge')!;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

    this.eqTitleEl = document.getElementById('eq-title')!;
    this.eqMainEl = document.getElementById('eq-main')!;
    this.eqHintEl = document.getElementById('eq-hint')!;
    this.freqFillEl = document.getElementById('freq-fill')!;
    this.freqLabelEl = document.getElementById('freq-label')!;

    this.graphControlsEl = document.getElementById('graph-controls')!;
    this.splitControlsEl = document.getElementById('split-controls')!;

    this.sliderH = document.getElementById('slider-h') as HTMLInputElement;
    this.sliderK = document.getElementById('slider-k') as HTMLInputElement;
    this.sliderA = document.getElementById('slider-a') as HTMLInputElement;
    this.valHEl = document.getElementById('val-h')!;
    this.valKEl = document.getElementById('val-k')!;
    this.valAEl = document.getElementById('val-a')!;

    this.sliderX1 = document.getElementById('slider-x1') as HTMLInputElement;
    this.sliderX2 = document.getElementById('slider-x2') as HTMLInputElement;
    this.valX1El = document.getElementById('val-x1')!;
    this.valX2El = document.getElementById('val-x2')!;

    this.fireBtn = document.getElementById('btn-fire') as HTMLButtonElement;
    this.noSolBtn = document.getElementById('btn-nosol') as HTMLButtonElement;
    this.controlHintEl = document.getElementById('control-hint')!;

    this.goScoreEl = document.getElementById('go-score')!;
    this.goBestEl = document.getElementById('go-best')!;
    this.goWaveEl = document.getElementById('go-wave')!;
    this.goStreakEl = document.getElementById('go-streak')!;

    this.puzzle = generateWavePuzzle(1, 0, 'campaign', this.rng);
    this.aim = defaultAimForPuzzle(this.puzzle);

    this.bindEvents();
    this.updateDeviceHint();
    this.syncUI();
    this.hydrateRecords();
    this.registerWindowHandle();

    // Wait for fonts then resize & start loop
    const startRender = () => {
      this.renderer.resize();
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startRender).catch(startRender);
    } else {
      startRender();
    }
  }

  private async hydrateRecords(): Promise<void> {
    try {
      const saved = await loadState<Partial<PersistedRecords>>(RECORDS_KEY, DEFAULT_RECORDS);
      if (saved && typeof saved === 'object') {
        this.records = {
          highScore: Number.isFinite(saved.highScore) ? Math.max(0, saved.highScore!) : 0,
          bestWave: Number.isFinite(saved.bestWave) ? Math.max(1, saved.bestWave!) : 1,
          bestStreak: Number.isFinite(saved.bestStreak) ? Math.max(0, saved.bestStreak!) : 0,
        };
        this.syncUI();
      }
    } catch {
      // Fallback safely
    }
    this.unsubscribeAutoSave = registerAutoSave(
      () => ({ [RECORDS_KEY]: this.buildRecordsSnapshot() }),
      { intervalMs: 12000 }
    );
  }

  private buildRecordsSnapshot(): PersistedRecords {
    return {
      highScore: Math.max(this.records.highScore, this.score),
      bestWave: Math.max(this.records.bestWave, this.wave),
      bestStreak: Math.max(this.records.bestStreak, this.bestRunStreak),
    };
  }

  private persistRecords(): void {
    this.records = this.buildRecordsSnapshot();
    saveState(RECORDS_KEY, this.records).catch(() => {});
  }

  private updateDeviceHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHintEl.textContent = isCoarse
      ? 'Drag vertex/handles on radar or use steppers'
      : 'Drag radar handles, use sliders, or Arrows/Q/E + Space';
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Mode selector pills on title screen
    const modeBtns = document.querySelectorAll<HTMLButtonElement>('[data-mode-filter]');
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.modeFilter as PlayModeFilter;
        this.modeFilter = mode;
        modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.modeFilter === mode));
        this.audio.initAndUnlock().then(() => this.audio.playTick());
      });
    });

    // Start CTA
    const startBtn = document.getElementById('btn-start') as HTMLButtonElement;
    startBtn.addEventListener('click', () => this.startGame(this.modeFilter));

    // Relaunch CTA on game over
    const retryBtn = document.getElementById('btn-retry') as HTMLButtonElement;
    retryBtn.addEventListener('click', () => this.startGame(this.modeFilter));

    const menuBtn = document.getElementById('btn-menu') as HTMLButtonElement;
    menuBtn.addEventListener('click', () => {
      this.screen = 'title';
      this.syncUI();
    });

    // Mute toggle
    this.muteBtn.addEventListener('click', () => {
      this.audio.initAndUnlock().then(() => {
        this.audio.toggleMute();
        this.syncMuteButton();
      });
    });

    // Action buttons
    this.fireBtn.addEventListener('click', () => {
      this.audio.initAndUnlock();
      this.firePulse();
    });
    this.noSolBtn.addEventListener('click', () => {
      this.audio.initAndUnlock();
      this.flagNoSolution();
    });

    // Graph sliders
    this.sliderH.addEventListener('input', () => {
      this.audio.initAndUnlock();
      this.setAim({ h: Number(this.sliderH.value) }, true);
    });
    this.sliderK.addEventListener('input', () => {
      this.audio.initAndUnlock();
      this.setAim({ k: Number(this.sliderK.value) }, true);
    });
    this.sliderA.addEventListener('input', () => {
      this.audio.initAndUnlock();
      const idx = Number(this.sliderA.value);
      const slope = SLOPE_STEPS[Math.max(0, Math.min(SLOPE_STEPS.length - 1, idx))];
      this.setAim({ a: slope }, true);
    });

    // Split sliders
    this.sliderX1.addEventListener('input', () => {
      this.audio.initAndUnlock();
      this.setAim({ x1: Number(this.sliderX1.value) }, true);
    });
    this.sliderX2.addEventListener('input', () => {
      this.audio.initAndUnlock();
      this.setAim({ x2: Number(this.sliderX2.value) }, true);
    });

    // Stepper buttons
    document.querySelectorAll<HTMLButtonElement>('[data-step-param]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.initAndUnlock();
        const param = btn.dataset.stepParam!;
        const delta = Number(btn.dataset.stepDelta);
        this.stepParam(param, delta);
      });
    });

    // Direct Canvas Pointer Drag (Mouse & Touch)
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing' || this.pendingAdvanceTimer > 0) return;
      this.audio.initAndUnlock();
      const pos = this.getCanvasLocalPos(e);
      const hit = this.renderer.hitTestControl(pos.x, pos.y, this.puzzle, this.aim);
      if (hit) {
        this.activeDrag = hit;
        this.canvas.setPointerCapture(e.pointerId);
        this.audio.playTick();
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.activeDrag || this.screen !== 'playing') return;
      const pos = this.getCanvasLocalPos(e);
      const world = this.renderer.screenToWorld(pos.x, pos.y);

      if (this.activeDrag.kind === 'vertex') {
        const nh = Math.max(-6, Math.min(6, snapInt(world.x)));
        const nk = Math.max(-5, Math.min(5, snapInt(world.y)));
        if (nh !== this.aim.h || nk !== this.aim.k) {
          this.setAim({ h: nh, k: nk }, true);
        }
      } else if (this.activeDrag.kind === 'branch') {
        const dx = Math.max(0.5, Math.abs(world.x - this.aim.h));
        const rawA = (world.y - this.aim.k) / dx;
        // Snap to nearest allowed SLOPE_STEPS
        let best = SLOPE_STEPS[0] as number;
        let bestDist = Infinity;
        for (const s of SLOPE_STEPS) {
          const d = Math.abs(s - rawA);
          if (d < bestDist) {
            bestDist = d;
            best = s;
          }
        }
        if (best !== this.aim.a) {
          this.setAim({ a: best }, true);
        }
      } else if (this.activeDrag.kind === 'split') {
        const nx = Math.max(-7, Math.min(7, snapHalf(world.x)));
        const snapped = Math.abs(nx - Math.round(nx)) < 0.01 ? Math.round(nx) : nx;
        if (this.activeDrag.which === 'x1' && snapped !== this.aim.x1) {
          this.setAim({ x1: snapped }, true);
        } else if (this.activeDrag.which === 'x2' && snapped !== this.aim.x2) {
          this.setAim({ x2: snapped }, true);
        }
      }
    });

    const endDrag = () => {
      this.activeDrag = null;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) return;
      if (this.screen === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startGame(this.modeFilter);
        }
        return;
      }
      if (this.screen === 'gameover') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startGame(this.modeFilter);
        }
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.code === 'KeyM') {
        this.audio.initAndUnlock().then(() => {
          this.audio.toggleMute();
          this.syncMuteButton();
        });
        return;
      }

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.audio.initAndUnlock();
        this.firePulse();
        return;
      }

      if (e.code === 'KeyN') {
        e.preventDefault();
        this.audio.initAndUnlock();
        this.flagNoSolution();
        return;
      }

      if (this.puzzle.mode === 'graph') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          this.stepParam('h', -1);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          this.stepParam('h', 1);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          this.stepParam('k', 1);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          this.stepParam('k', -1);
        } else if (e.code === 'KeyQ' || e.code === 'BracketLeft') {
          e.preventDefault();
          this.stepParam('a', -1);
        } else if (e.code === 'KeyE' || e.code === 'BracketRight') {
          e.preventDefault();
          this.stepParam('a', 1);
        }
      } else {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          this.stepParam('x1', -1);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          this.stepParam('x1', 1);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          this.stepParam('x2', -1);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          this.stepParam('x2', 1);
        }
      }
    });

    window.addEventListener('beforeunload', () => {
      this.unsubscribeAutoSave?.();
    });
  }

  private getCanvasLocalPos(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private stepParam(param: string, delta: number): void {
    if (this.screen !== 'playing' || this.pendingAdvanceTimer > 0) return;
    if (param === 'h') {
      this.setAim({ h: Math.max(-6, Math.min(6, this.aim.h + delta)) }, true);
    } else if (param === 'k') {
      this.setAim({ k: Math.max(-5, Math.min(5, this.aim.k + delta)) }, true);
    } else if (param === 'a') {
      const idx = SLOPE_STEPS.indexOf(this.aim.a as (typeof SLOPE_STEPS)[number]);
      const cur = idx === -1 ? 5 : idx;
      const nextIdx = Math.max(0, Math.min(SLOPE_STEPS.length - 1, cur + delta));
      this.setAim({ a: SLOPE_STEPS[nextIdx] }, true);
    } else if (param === 'x1') {
      this.setAim({ x1: Math.max(-7, Math.min(7, snapHalf(this.aim.x1 + delta))) }, true);
    } else if (param === 'x2') {
      this.setAim({ x2: Math.max(-7, Math.min(7, snapHalf(this.aim.x2 + delta))) }, true);
    }
  }

  public startGame(mode?: PlayModeFilter): void {
    if (mode) this.modeFilter = mode;
    this.audio.initAndUnlock();
    this.screen = 'playing';
    this.score = 0;
    this.lives = MAX_LIVES;
    this.streak = 0;
    this.bestRunStreak = 0;
    this.wave = 1;
    this.puzzlesSolvedInWave = 0;
    this.ripples = [];
    this.pulses = [];
    this.callouts = [];
    this.banner = null;
    this.pendingAdvanceTimer = 0;

    this.loadNextPuzzle();
    this.renderer.resize();
    this.syncUI();
  }

  private loadNextPuzzle(): void {
    this.puzzle = generateWavePuzzle(this.wave, this.puzzlesSolvedInWave, this.modeFilter, this.rng);
    this.aim = defaultAimForPuzzle(this.puzzle);
    this.syncUI();
  }

  public setAim(partial: Partial<PlayerAim>, playAudio = false): void {
    this.aim = { ...this.aim, ...partial };
    const prox = computeProximity(this.puzzle, this.aim);
    if (playAudio) {
      this.audio.playTick();
      const isImpossible = this.puzzle.mode === 'split' && !this.puzzle.hasSolution;
      this.audio.triggerTuningFork(prox, isImpossible);
    }
    this.syncUI();
  }

  public firePulse(): void {
    if (this.screen !== 'playing' || this.pendingAdvanceTimer > 0) return;
    this.audio.playFire();

    if (this.puzzle.mode === 'graph') {
      const result = evaluateGraphMatch(this.puzzle, this.aim);
      const start = { x: this.aim.h, y: this.aim.k };
      const endL = {
        x: this.puzzle.sensorLeft.x,
        y: this.aim.a * Math.abs(this.puzzle.sensorLeft.x - this.aim.h) + this.aim.k,
      };
      const endR = {
        x: this.puzzle.sensorRight.x,
        y: this.aim.a * Math.abs(this.puzzle.sensorRight.x - this.aim.h) + this.aim.k,
      };

      this.pulses.push({
        t: 0,
        speed: 3.4,
        hit: result.exact,
        startLeft: start,
        endLeft: endL,
        startRight: start,
        endRight: endR,
      });

      if (result.exact) {
        this.handleSuccess(
          this.puzzle.sensorLeft.x,
          this.puzzle.sensorLeft.y,
          this.puzzle.sensorRight.x,
          this.puzzle.sensorRight.y,
          'DUAL SENSOR LOCK!',
          formatGraphEquation(this.aim.a, this.aim.h, this.aim.k)
        );
      } else {
        const hint = !result.vertexHit
          ? `Align vertex (h, k) to Ridge (${this.puzzle.targetH}, ${this.puzzle.targetK})`
          : 'Adjust slope a to hit both canyon wall sensors';
        this.handleMiss('PULSE MISSED — SENSORS REPOSITIONED', hint);
      }
      return;
    }

    // Split Mode
    if (!this.puzzle.hasSolution) {
      // Fired on an impossible negative-distance equation!
      const v = { x: this.puzzle.vertexX, y: 0 };
      this.pulses.push({
        t: 0,
        speed: 3.2,
        hit: false,
        startLeft: v,
        endLeft: { x: this.puzzle.vertexX - 3, y: this.puzzle.a * 3 },
        startRight: v,
        endRight: { x: this.puzzle.vertexX + 3, y: this.puzzle.a * 3 },
      });
      this.handleMiss(
        'IMPOSSIBLE NEGATIVE DISTANCE!',
        `|expression| ≥ 0 can never equal ${this.puzzle.c}. Use NO SOLUTION!`
      );
      return;
    }

    const res = evaluateSplitMatch(this.puzzle, this.aim);
    const v = { x: this.puzzle.vertexX, y: 0 };
    this.pulses.push({
      t: 0,
      speed: 3.4,
      hit: res.exact,
      startLeft: v,
      endLeft: { x: this.aim.x1, y: this.puzzle.c },
      startRight: v,
      endRight: { x: this.aim.x2, y: this.puzzle.c },
    });

    if (res.exact) {
      this.handleSuccess(
        this.puzzle.root1!,
        this.puzzle.c,
        this.puzzle.root2!,
        this.puzzle.c,
        'BRANCH ROOTS LOCKED!',
        `x = ${formatNum(this.puzzle.root1!)} & x = ${formatNum(this.puzzle.root2!)}`
      );
    } else {
      const hint = `Split into two equations: ${formatBranchSplitHint(this.puzzle.a, this.puzzle.b, this.puzzle.c).pos}  and  ${formatBranchSplitHint(this.puzzle.a, this.puzzle.b, this.puzzle.c).neg}`;
      this.handleMiss('BRANCH MISS — SENSORS REPOSITIONED', hint);
    }
  }

  public flagNoSolution(): void {
    if (this.screen !== 'playing' || this.pendingAdvanceTimer > 0) return;

    if (this.puzzle.mode === 'split' && !this.puzzle.hasSolution) {
      this.audio.playNoSolution();
      this.handleSuccess(
        this.puzzle.vertexX,
        0,
        this.puzzle.vertexX,
        this.puzzle.c,
        'NO SOLUTION VERIFIED!',
        `|expression| ≥ 0 cannot reach y = ${this.puzzle.c}`,
        true
      );
      return;
    }

    // Wrongly flagged No Solution on a solvable puzzle
    const reason =
      this.puzzle.mode === 'graph'
        ? 'Graph transformations always have a valid V-beam reflection!'
        : `Since c = ${this.puzzle.c} ≥ 0, this equation has real branch solutions!`;
    this.handleMiss('FALSE NO-SOLUTION FLAG', reason);
  }

  private handleSuccess(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    title: string,
    sub: string,
    isNoSol = false
  ): void {
    this.streak += 1;
    this.bestRunStreak = Math.max(this.bestRunStreak, this.streak);
    const pts = 100 + Math.min(200, (this.streak - 1) * 25) + (this.wave - 1) * 20;
    this.score += pts;
    this.puzzlesSolvedInWave += 1;

    if (!isNoSol) {
      this.audio.playMatch(this.streak);
    }
    navigator.vibrate?.(18);

    // Spawn satisfying concentric radar ping ripples flashing outward across the grid
    for (let i = 0; i < 3; i++) {
      this.ripples.push({
        x: x1,
        y: y1,
        radius: 8 + i * 16,
        maxRadius: 280 + i * 70,
        alpha: 0.9 - i * 0.2,
        color: i % 2 === 0 ? '#22d3ee' : '#c084fc',
        lineWidth: 3 - i * 0.6,
      });
      if (Math.hypot(x2 - x1, y2 - y1) > 0.1) {
        this.ripples.push({
          x: x2,
          y: y2,
          radius: 8 + i * 16,
          maxRadius: 280 + i * 70,
          alpha: 0.9 - i * 0.2,
          color: i % 2 === 0 ? '#c084fc' : '#22d3ee',
          lineWidth: 3 - i * 0.6,
        });
      }
    }

    this.callouts.push({
      x: (x1 + x2) * 0.5,
      y: Math.max(y1, y2) + 0.6,
      text: `+${pts} LOCK`,
      color: '#67e8f9',
      life: 1.25,
      maxLife: 1.25,
    });

    let bannerKind: FeedbackBanner['kind'] = 'success';
    let bannerTitle = title;
    let bannerSub = sub;

    if (this.puzzlesSolvedInWave >= PUZZLES_PER_WAVE) {
      this.wave += 1;
      this.puzzlesSolvedInWave = 0;
      this.lives = Math.min(MAX_LIVES, this.lives + 1); // Restore 1 integrity on wave clear!
      this.audio.playLevelUp();
      bannerKind = 'levelup';
      bannerTitle = `SECTOR WAVE ${this.wave} UNLOCKED!`;
      bannerSub = `+${pts} pts · Integrity Restored`;
    }

    this.showBanner(bannerTitle, bannerSub, bannerKind, 1.8);
    this.persistRecords();
    this.pendingAdvanceTimer = 0.85;
    this.syncUI();
  }

  private handleMiss(title: string, sub: string): void {
    this.audio.playMiss();
    navigator.vibrate?.([20, 40, 20]);
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);

    // Amber warning ripple at vertex
    const vx = this.puzzle.mode === 'graph' ? this.aim.h : this.puzzle.vertexX;
    const vy = this.puzzle.mode === 'graph' ? this.aim.k : 0;
    this.ripples.push({
      x: vx,
      y: vy,
      radius: 10,
      maxRadius: 180,
      alpha: 0.85,
      color: '#fbbf24',
      lineWidth: 2.5,
    });

    if (this.lives <= 0) {
      this.showBanner('ARRAY INTEGRITY DEPLETED', 'Debriefing acoustic telemetry...', 'miss', 1.6);
      this.persistRecords();
      this.screen = 'gameover';
      this.syncUI();
      return;
    }

    // Reposition unhit sensors randomly across the canyon!
    this.puzzle = repositionPuzzleOnMiss(this.puzzle, this.rng);
    const updatedSub =
      this.puzzle.mode === 'graph'
        ? `New target Ridge (${this.puzzle.targetH}, ${this.puzzle.targetK}) — re-aim & fire`
        : sub;
    this.showBanner(title, updatedSub, 'miss', 2.4);
    this.syncUI();
  }

  private showBanner(
    text: string,
    subtext: string,
    kind: FeedbackBanner['kind'],
    duration: number
  ): void {
    this.banner = { text, subtext, kind, timer: duration };
    this.toastTitleEl.textContent = text;
    this.toastSubEl.textContent = subtext;
    this.toastEl.className = `radar-toast visible ${kind}`;
  }

  private syncMuteButton(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
    this.muteBtn.classList.toggle('muted', muted);
  }

  private syncUI(): void {
    // Overlays
    const appShell = document.querySelector('.app-shell');
    const wasTitleMode = appShell?.classList.contains('title-mode');
    const isTitleMode = this.screen === 'title';
    appShell?.classList.toggle('title-mode', isTitleMode);
    if (wasTitleMode !== isTitleMode) {
      this.renderer.resize();
    }
    this.titleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', this.screen !== 'gameover');

    // Top HUD
    this.hudWaveEl.textContent = `W${this.wave} · ${this.puzzlesSolvedInWave}/${PUZZLES_PER_WAVE}`;
    this.hudScoreEl.textContent = String(this.score);
    this.hudBestEl.textContent = String(Math.max(this.records.highScore, this.score));
    this.hudStreakEl.textContent = `×${this.streak}`;
    this.hudLivesEl.textContent = '◆'.repeat(this.lives) + '◇'.repeat(MAX_LIVES - this.lives);
    this.hudLivesEl.setAttribute('aria-label', `${this.lives} of ${MAX_LIVES} array integrity`);
    this.hudModeBadgeEl.textContent =
      this.puzzle.mode === 'graph' ? 'GRAPH TRANSFORM' : 'EQUATION SPLIT';
    this.hudModeBadgeEl.classList.toggle('split', this.puzzle.mode === 'split');
    this.syncMuteButton();

    // Game Over summary
    if (this.screen === 'gameover') {
      this.goScoreEl.textContent = String(this.score);
      this.goBestEl.textContent = String(Math.max(this.records.highScore, this.score));
      this.goWaveEl.textContent = `Wave ${this.wave}`;
      this.goStreakEl.textContent = `×${this.bestRunStreak}`;
    }

    // Equation Plate & Controls
    const prox = computeProximity(this.puzzle, this.aim);
    const freqHz =
      this.puzzle.mode === 'split' && !this.puzzle.hasSolution
        ? 165
        : Math.round(220 + Math.pow(prox, 1.35) * 440);
    this.freqFillEl.style.width = `${Math.round(prox * 100)}%`;
    this.freqFillEl.classList.toggle('locked', prox >= 0.96);
    this.freqLabelEl.textContent =
      this.puzzle.mode === 'split' && !this.puzzle.hasSolution
        ? '165 Hz · NEGATIVE ZONE'
        : `${freqHz} Hz · ${Math.round(prox * 100)}% LOCK`;

    if (this.puzzle.mode === 'graph') {
      this.graphControlsEl.classList.remove('hidden');
      this.splitControlsEl.classList.add('hidden');
      this.eqTitleEl.textContent = 'SONAR BEAM FUNCTION';
      this.eqMainEl.textContent = formatGraphEquation(this.aim.a, this.aim.h, this.aim.k);
      this.eqHintEl.textContent = `Aim Ridge (${this.puzzle.targetH}, ${this.puzzle.targetK}) & Twin Wall Sensors`;

      this.sliderH.value = String(this.aim.h);
      this.sliderK.value = String(this.aim.k);
      const aIdx = SLOPE_STEPS.indexOf(this.aim.a as (typeof SLOPE_STEPS)[number]);
      this.sliderA.value = String(aIdx === -1 ? 5 : aIdx);
      this.valHEl.textContent = formatNum(this.aim.h);
      this.valKEl.textContent = formatNum(this.aim.k);
      this.valAEl.textContent = formatNum(this.aim.a);
    } else {
      this.graphControlsEl.classList.add('hidden');
      this.splitControlsEl.classList.remove('hidden');
      this.eqTitleEl.textContent = 'SOLVE DUAL-BRANCH EQUATION';
      this.eqMainEl.textContent = formatSplitEquation(this.puzzle.a, this.puzzle.b, this.puzzle.c);
      const splitHint = formatBranchSplitHint(this.puzzle.a, this.puzzle.b, this.puzzle.c);
      this.eqHintEl.textContent = this.puzzle.hasSolution
        ? `Split: ${splitHint.neg}  |  ${splitHint.pos}`
        : `${splitHint.pos} — ${splitHint.neg}`;

      this.sliderX1.value = String(this.aim.x1);
      this.sliderX2.value = String(this.aim.x2);
      this.valX1El.textContent = formatNum(this.aim.x1);
      this.valX2El.textContent = formatNum(this.aim.x2);
    }

    this.noSolBtn.classList.toggle('highlight', this.puzzle.mode === 'split');
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    this.gpCooldown = Math.max(0, this.gpCooldown - dt);
    const axX = gp.axes[0] ?? 0;
    const axY = gp.axes[1] ?? 0;

    if (this.gpCooldown <= 0) {
      if (axX < -0.5 || gp.buttons[14]?.pressed) {
        this.stepParam(this.puzzle.mode === 'graph' ? 'h' : 'x1', -1);
        this.gpCooldown = 0.16;
      } else if (axX > 0.5 || gp.buttons[15]?.pressed) {
        this.stepParam(this.puzzle.mode === 'graph' ? 'h' : 'x1', 1);
        this.gpCooldown = 0.16;
      } else if (axY < -0.5 || gp.buttons[12]?.pressed) {
        this.stepParam(this.puzzle.mode === 'graph' ? 'k' : 'x2', 1);
        this.gpCooldown = 0.16;
      } else if (axY > 0.5 || gp.buttons[13]?.pressed) {
        this.stepParam(this.puzzle.mode === 'graph' ? 'k' : 'x2', -1);
        this.gpCooldown = 0.16;
      } else if (gp.buttons[4]?.pressed) {
        this.stepParam('a', -1);
        this.gpCooldown = 0.18;
      } else if (gp.buttons[5]?.pressed) {
        this.stepParam('a', 1);
        this.gpCooldown = 0.18;
      }
    }

    const fireDown = Boolean(gp.buttons[0]?.pressed);
    if (fireDown && !this.gpFirePrev) this.firePulse();
    this.gpFirePrev = fireDown;

    const noSolDown = Boolean(gp.buttons[1]?.pressed);
    if (noSolDown && !this.gpNoSolPrev) this.flagNoSolution();
    this.gpNoSolPrev = noSolDown;
  }

  public stepSim(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.renderer.step(clampedDt);

    if (this.screen === 'title') {
      this.titleDemoTime += clampedDt;
      // Gently animate demo V-beam on title backdrop
      if (this.puzzle.mode === 'graph') {
        this.aim.h = Math.sin(this.titleDemoTime * 0.7) * 2.5;
        this.aim.k = Math.cos(this.titleDemoTime * 0.5) * 1.4 - 0.5;
        this.aim.a = 1 + Math.sin(this.titleDemoTime * 0.9) * 0.45;
      }
    } else if (this.screen === 'playing') {
      this.pollGamepad(clampedDt);
    }

    // Reposition animation
    if (this.puzzle.repositionT < 1) {
      this.puzzle.repositionT = Math.min(1, this.puzzle.repositionT + clampedDt * 2.8);
    }

    // Pending advance to next puzzle after win ripple
    if (this.pendingAdvanceTimer > 0) {
      this.pendingAdvanceTimer -= clampedDt;
      if (this.pendingAdvanceTimer <= 0 && this.screen === 'playing') {
        this.pendingAdvanceTimer = 0;
        this.loadNextPuzzle();
      }
    }

    // Update pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      this.pulses[i].t += clampedDt * this.pulses[i].speed;
      if (this.pulses[i].t >= 1) {
        this.pulses.splice(i, 1);
      }
    }

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += clampedDt * 240;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }

    // Update callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      this.callouts[i].life -= clampedDt;
      if (this.callouts[i].life <= 0) {
        this.callouts.splice(i, 1);
      }
    }

    // Toast banner timer
    if (this.banner) {
      this.banner.timer -= clampedDt;
      if (this.banner.timer <= 0) {
        this.banner = null;
        this.toastEl.classList.remove('visible');
      }
    }

    const prox = computeProximity(this.puzzle, this.aim);
    this.renderer.render(
      this.puzzle,
      this.aim,
      this.ripples,
      this.pulses,
      this.callouts,
      prox,
      this.activeDrag,
      this.screen === 'title'
    );
  }

  private loop = (now: number): void => {
    const dt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    if (!this.paused) {
      this.stepSim(dt);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: Math.max(this.records.highScore, this.score),
      lives: this.lives,
      maxLives: MAX_LIVES,
      streak: this.streak,
      wave: this.wave,
      puzzlesSolvedInWave: this.puzzlesSolvedInWave,
      puzzlesPerWave: PUZZLES_PER_WAVE,
      modeFilter: this.modeFilter,
      puzzleMode: this.puzzle.mode,
      proximity: computeProximity(this.puzzle, this.aim),
      player: { ...this.aim },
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
          self.stepSim(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
        self.lastTime = performance.now();
      },
      start(mode?: PlayModeFilter) {
        self.startGame(mode);
      },
      firePulse() {
        self.firePulse();
      },
      flagNoSolution() {
        self.flagNoSolution();
      },
      setAim(partial: Partial<PlayerAim>) {
        self.setAim(partial, false);
      },
      getCurrentPuzzle() {
        return self.puzzle;
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new CanyonEchoGame();
});
