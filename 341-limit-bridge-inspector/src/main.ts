import { BRIDGE_LEVELS } from './levels';
import { GraphRenderer, formatCoord } from './graphRenderer';
import { GameAudio } from './audio';
import type { BridgeLevel, DiscontinuityType, GameStateSnapshot } from './types';

class LimitBridgeGame {
  private canvas: HTMLCanvasElement;
  private renderer: GraphRenderer;
  private audio: GameAudio;

  private screen: GameStateSnapshot['screen'] = 'title';
  private paused = false;
  private levelIndex = 0;
  private score = 0;
  private lives = 3;
  private streak = 0;
  private attemptsOnLevel = 0;

  // Simulation state
  private time = 0;
  private logDelta = 0.25; // delta = 10^logDelta (starts around 1.77, goes down to 10^-5)
  private targetLogDelta = 0.25;
  private zoomFactor = 1.0;
  private targetZoomFactor = 1.0;
  private autoZoom = true;
  private yCenter = 6;
  private lastPrecisionTier = 0;

  private surgeActive = false;
  private alarmActive = false;
  private algebraSolved = false;
  private leftTrail: Array<{ x: number; y: number }> = [];
  private rightTrail: Array<{ x: number; y: number }> = [];

  // Report selections
  private selectedLimit: string | null = null;
  private selectedType: DiscontinuityType | null = null;
  private selectedContinuous: boolean | null = null;

  // Input flags
  private keys = new Set<string>();
  private holdIn = false;
  private holdOut = false;
  private holdZoomIn = false;
  private holdZoomOut = false;
  private dragActive = false;
  private dragLastX = 0;
  private dragLastY = 0;

  // DOM references
  private hudLayer = document.getElementById('hud-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private completeOverlay = document.getElementById('level-complete-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private helpOverlay = document.getElementById('help-overlay')!;
  private inspectConsole = document.getElementById('inspect-console')!;

  private elSector = document.getElementById('hud-sector')!;
  private elTitle = document.getElementById('hud-title')!;
  private elFormula = document.getElementById('hud-formula')!;
  private elAtC = document.getElementById('hud-at-c')!;
  private elScore = document.getElementById('hud-score')!;
  private elReadoutLeft = document.getElementById('readout-left')!;
  private elReadoutRight = document.getElementById('readout-right')!;
  private elDelta = document.getElementById('hud-delta')!;
  private elZoom = document.getElementById('hud-zoom')!;
  private elHint = document.getElementById('hud-hint')!;

  private elAlarmBanner = document.getElementById('alarm-banner')!;
  private elAlarmText = document.getElementById('alarm-text')!;
  private btnSurge = document.getElementById('btn-surge') as HTMLButtonElement;

  private elAlgebraSection = document.getElementById('algebra-section')!;
  private elAlgebraBadge = document.getElementById('algebra-badge')!;
  private elAlgebraPrompt = document.getElementById('algebra-prompt')!;
  private elAlgebraOptions = document.getElementById('algebra-options')!;
  private elAlgebraFeedback = document.getElementById('algebra-feedback')!;

  private elLimitChoices = document.getElementById('limit-choices')!;
  private elTypeChoices = document.getElementById('type-choices')!;
  private elContChoices = document.getElementById('cont-choices')!;
  private elReportFeedback = document.getElementById('report-feedback')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private rafId = 0;
  private lastTs = 0;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new GraphRenderer(this.canvas);
    this.audio = new GameAudio();

    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.adaptTouchLegend();
    this.bindControls();
    this.loadLevel(0, false);
    this.registerWindowHandle();

    document.fonts?.ready?.then(() => {
      this.renderFrame();
    });

    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private get currentLevel(): BridgeLevel {
    return BRIDGE_LEVELS[this.levelIndex] ?? BRIDGE_LEVELS[0];
  }

  private get delta(): number {
    return Math.pow(10, this.logDelta);
  }

  private handleResize(): void {
    this.renderer.resize(window.innerWidth, window.innerHeight);
  }

  private adaptTouchLegend(): void {
    if (window.matchMedia('(pointer: coarse)').matches) {
      const legend = document.getElementById('title-controls-legend');
      if (legend) {
        legend.innerHTML = `
          <div class="legend-item">
            <strong>APPROACH DRONES</strong>
            Hold Approach In / Out or drag left-right on graph
          </div>
          <div class="legend-item">
            <strong>INFINITE ZOOM LENS</strong>
            Tap Zoom +/- or drag vertically to inspect ε-δ detail
          </div>
          <div class="legend-item">
            <strong>INSPECT REPORT</strong>
            Tap Inspect Report to solve 0/0 algebra &amp; classify
          </div>
          <div class="legend-item">
            <strong>RECIPROCAL SURGE</strong>
            Tap Reciprocal Surge to calm asymptote energy alarms
          </div>
        `;
      }
    }
  }

  private bindControls(): void {
    const startBtn = document.getElementById('btn-start-game')!;
    const startAction = () => {
      void this.audio.unlockAndStart();
      this.audio.playUiClick();
      this.startGame();
    };
    startBtn.addEventListener('click', startAction);

    document.getElementById('btn-next-level')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.completeOverlay.classList.add('hidden');
      if (this.levelIndex + 1 < BRIDGE_LEVELS.length) {
        this.loadLevel(this.levelIndex + 1, true);
        this.screen = 'playing';
      } else {
        this.showGameOver();
      }
    });

    document.getElementById('btn-play-again')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.gameoverOverlay.classList.add('hidden');
      this.score = 0;
      this.streak = 0;
      this.lives = 3;
      this.elScore.textContent = '0';
      this.loadLevel(0, true);
      this.screen = 'playing';
    });

    document.getElementById('btn-help')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.helpOverlay.classList.remove('hidden');
      this.paused = true;
    });

    document.getElementById('btn-close-help')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.helpOverlay.classList.add('hidden');
      this.paused = false;
    });

    this.btnMute.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    // Mobile inspection console drawer
    document.getElementById('btn-open-console')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.inspectConsole.classList.add('mobile-open');
    });
    document.getElementById('btn-close-console')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.inspectConsole.classList.remove('mobile-open');
    });

    // Holdable approach & zoom buttons
    const bindHold = (id: string, setter: (v: boolean) => void, onDown?: () => void) => {
      const el = document.getElementById(id)!;
      const down = (e: Event) => {
        e.preventDefault();
        void this.audio.unlockAndStart();
        setter(true);
        el.classList.add('active');
        onDown?.();
      };
      const up = () => {
        setter(false);
        el.classList.remove('active');
      };
      el.addEventListener('pointerdown', down);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };

    bindHold('btn-approach-in', (v) => (this.holdIn = v), () => {
      this.autoZoom = true;
    });
    bindHold('btn-approach-out', (v) => (this.holdOut = v));
    bindHold('btn-zoom-in', (v) => (this.holdZoomIn = v), () => {
      this.autoZoom = false;
      this.audio.playZoomClick(true);
    });
    bindHold('btn-zoom-out', (v) => (this.holdZoomOut = v), () => {
      this.autoZoom = false;
      this.audio.playZoomClick(false);
    });

    document.getElementById('btn-reset-view')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.resetDroneView();
    });

    this.btnSurge.addEventListener('click', () => {
      this.activateReciprocalSurge();
    });

    // Discontinuity type & continuity pill choices
    this.elTypeChoices.querySelectorAll<HTMLButtonElement>('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playUiClick();
        this.selectedType = (btn.dataset.type as DiscontinuityType) || null;
        this.elTypeChoices.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.elReportFeedback.classList.add('hidden');
      });
    });

    this.elContChoices.querySelectorAll<HTMLButtonElement>('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playUiClick();
        this.selectedContinuous = btn.dataset.cont === 'yes';
        this.elContChoices.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.elReportFeedback.classList.add('hidden');
      });
    });

    document.getElementById('btn-submit-report')!.addEventListener('click', () => {
      this.submitReport();
    });

    // Keyboard input
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (this.screen === 'title' && (code === 'Enter' || code === 'Space')) {
        e.preventDefault();
        startAction();
        return;
      }
      if (this.screen === 'level_complete' && (code === 'Enter' || code === 'Space')) {
        e.preventDefault();
        document.getElementById('btn-next-level')!.click();
        return;
      }
      if (code === 'Space' && this.screen === 'playing') {
        if (this.currentLevel.hasAsymptote) {
          e.preventDefault();
          this.activateReciprocalSurge();
        }
        return;
      }
      if (code === 'KeyR' && this.screen === 'playing') {
        this.resetDroneView();
        return;
      }
      if (
        code === 'ArrowRight' ||
        code === 'ArrowLeft' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'KeyA' ||
        code === 'KeyD' ||
        code === 'KeyW' ||
        code === 'KeyS' ||
        code === 'Equal' ||
        code === 'Minus'
      ) {
        this.keys.add(code);
        if (code === 'KeyW' || code === 'ArrowUp' || code === 'Equal') {
          this.autoZoom = false;
        }
        if (code === 'KeyS' || code === 'ArrowDown' || code === 'Minus') {
          this.autoZoom = false;
        }
        if (code === 'KeyD' || code === 'ArrowRight') {
          this.autoZoom = true;
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Mouse wheel smooth infinite zoom on canvas
    this.canvas.addEventListener(
      'wheel',
      (e) => {
        if (this.screen !== 'playing') return;
        e.preventDefault();
        void this.audio.unlockAndStart();
        this.autoZoom = false;
        const factor = e.deltaY < 0 ? 1.28 : 0.78;
        this.targetZoomFactor = Math.max(0.45, Math.min(250000, this.targetZoomFactor * factor));
        this.audio.playZoomClick(e.deltaY < 0);
      },
      { passive: false }
    );

    // Direct canvas drag: horizontal drag scrubs drone approach, vertical drag adjusts zoom
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing') return;
      void this.audio.unlockAndStart();
      this.dragActive = true;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragActive || this.screen !== 'playing') return;
      const dx = e.clientX - this.dragLastX;
      const dy = e.clientY - this.dragLastY;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;

      if (Math.abs(dx) > 0.5) {
        this.targetLogDelta = Math.max(-5.0, Math.min(0.42, this.targetLogDelta - dx * 0.008));
        this.autoZoom = true;
      }
      if (Math.abs(dy) > 1.2) {
        this.autoZoom = false;
        const zMul = Math.exp(-dy * 0.012);
        this.targetZoomFactor = Math.max(0.45, Math.min(250000, this.targetZoomFactor * zMul));
      }
    });

    const endDrag = () => {
      this.dragActive = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  private startGame(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.lives = 3;
    this.elScore.textContent = '0';
    this.loadLevel(0, true);
  }

  private loadLevel(index: number, resetView: boolean): void {
    this.levelIndex = Math.max(0, Math.min(BRIDGE_LEVELS.length - 1, index));
    const lvl = this.currentLevel;

    this.attemptsOnLevel = 0;
    this.surgeActive = false;
    this.alarmActive = false;
    this.algebraSolved = false;
    this.selectedLimit = null;
    this.selectedType = null;
    this.selectedContinuous = null;
    this.lastPrecisionTier = 0;

    if (resetView || this.screen === 'title') {
      this.resetDroneView();
    }

    // Update HUD labels
    this.elSector.textContent = `${lvl.sectorCode}/${String(BRIDGE_LEVELS.length).padStart(2, '0')}`;
    this.elTitle.textContent = lvl.title;
    this.elFormula.textContent = lvl.formulaDisplay;
    this.elAtC.textContent = lvl.atCNote;
    this.elHint.textContent = `TIP: ${lvl.hint}`;

    // Reset Alarm banner
    this.elAlarmBanner.classList.add('hidden');
    this.elAlarmBanner.classList.remove('stabilized');

    // Reset report feedback & pill selections
    this.elReportFeedback.classList.add('hidden');
    this.elTypeChoices.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('selected'));
    this.elContChoices.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('selected'));

    // Build dynamic limit candidate buttons
    this.elLimitChoices.innerHTML = '';
    for (const opt of lvl.limitOptions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn';
      btn.textContent = opt === 'DNE' ? 'DNE' : `L = ${opt}`;
      btn.addEventListener('click', () => {
        this.audio.playUiClick();
        this.selectedLimit = opt;
        this.elLimitChoices.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.elReportFeedback.classList.add('hidden');
      });
      this.elLimitChoices.appendChild(btn);
    }

    // Build optional 0/0 Algebra Lab
    if (lvl.algebraTool) {
      this.elAlgebraSection.classList.remove('hidden');
      this.elAlgebraBadge.textContent = lvl.algebraTool.indeterminateLabel;
      this.elAlgebraPrompt.textContent = lvl.algebraTool.prompt;
      this.elAlgebraFeedback.classList.add('hidden');
      this.elAlgebraFeedback.classList.remove('err');
      this.elAlgebraOptions.innerHTML = '';

      for (const opt of lvl.algebraTool.options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'algebra-opt-btn';
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          if (this.algebraSolved) return;
          if (opt.isCorrect) {
            this.algebraSolved = true;
            this.audio.playAlgebraSolve();
            btn.classList.add('correct');
            this.elAlgebraBadge.textContent = 'RESOLVED';
            this.elAlgebraFeedback.textContent = opt.feedback;
            this.elAlgebraFeedback.classList.remove('hidden', 'err');
          } else {
            this.audio.playError();
            btn.classList.add('wrong');
            this.elAlgebraFeedback.textContent = opt.feedback;
            this.elAlgebraFeedback.classList.remove('hidden');
            this.elAlgebraFeedback.classList.add('err');
          }
        });
        this.elAlgebraOptions.appendChild(btn);
      }
    } else {
      this.elAlgebraSection.classList.add('hidden');
    }

    this.inspectConsole.classList.remove('mobile-open');
    this.updateTelemetryDOM();
  }

  private resetDroneView(): void {
    const lvl = this.currentLevel;
    this.logDelta = lvl.hasOscillation ? -0.2 : 0.18;
    this.targetLogDelta = this.logDelta;
    this.zoomFactor = 1.0;
    this.targetZoomFactor = 1.0;
    this.autoZoom = true;
    this.yCenter = lvl.defaultView.yCenter;
    this.leftTrail = [];
    this.rightTrail = [];
    this.pushTrailSamples();
  }

  private activateReciprocalSurge(): void {
    if (!this.currentLevel.hasAsymptote || this.surgeActive) return;
    this.surgeActive = true;
    this.audio.playSurgeClamp();
    this.elAlarmBanner.classList.remove('hidden');
    this.elAlarmBanner.classList.add('stabilized');
    this.elAlarmText.textContent = 'RECIPROCAL CLAMP LOCKED: 1/f(x) → 0';
    this.btnSurge.classList.add('hidden');
  }

  private submitReport(): void {
    const lvl = this.currentLevel;
    if (this.selectedLimit === null || this.selectedType === null || this.selectedContinuous === null) {
      this.audio.playError();
      this.elReportFeedback.textContent = 'Select an answer for all 3 inspection fields before submitting.';
      this.elReportFeedback.classList.remove('hidden', 'ok');
      return;
    }

    const errors: string[] = [];
    if (this.selectedLimit !== lvl.correctLimit) {
      errors.push(
        lvl.correctLimit === 'DNE'
          ? 'Check the Two-Sided Limit: left and right drones do not converge to a single finite height.'
          : 'Check the Two-Sided Limit: zoom in closer or use the 0/0 Algebra Lab to find the exact height L.'
      );
    }
    if (this.selectedType !== lvl.correctType) {
      errors.push('Check the Bridge Classification: observe whether there is a hole, jump, vertical cliff, or rapid wave.');
    }
    if (this.selectedContinuous !== lvl.correctContinuous) {
      errors.push(
        lvl.definedAtC === null
          ? 'Continuity requires f(c) to exist! Here f(c) is missing.'
          : 'Continuity requires lim f(x) = f(c). Compare the limit height to the defined bolt f(c).'
      );
    }

    if (errors.length > 0) {
      this.attemptsOnLevel++;
      this.streak = 0;
      this.audio.playError();
      this.elReportFeedback.textContent = errors[0];
      this.elReportFeedback.classList.remove('hidden', 'ok');
      return;
    }

    // Success!
    this.audio.playSuccess();
    this.streak++;
    const basePts = 200;
    const algebraBonus = lvl.algebraTool && this.algebraSolved ? 50 : 0;
    const surgeBonus = lvl.hasAsymptote && this.surgeActive ? 50 : 0;
    const accuracyBonus = this.attemptsOnLevel === 0 ? 50 : 0;
    const earned = basePts + algebraBonus + surgeBonus + accuracyBonus;
    this.score += earned;
    this.elScore.textContent = String(this.score);

    this.inspectConsole.classList.remove('mobile-open');

    if (this.levelIndex + 1 >= BRIDGE_LEVELS.length) {
      this.showGameOver();
    } else {
      this.screen = 'level_complete';
      document.getElementById('complete-eyebrow')!.textContent = `${lvl.sectorCode} CERTIFIED`;
      document.getElementById('complete-title')!.textContent = lvl.title.toUpperCase();
      document.getElementById('complete-summary')!.textContent = lvl.successSummary;
      document.getElementById('complete-points')!.textContent = `+${earned} PTS`;
      document.getElementById('complete-total')!.textContent = `TOTAL: ${this.score}`;
      document.getElementById('btn-next-level')!.textContent = `NEXT: SECTOR 0${this.levelIndex + 2}`;
      this.completeOverlay.classList.remove('hidden');
    }
  }

  private showGameOver(): void {
    this.screen = 'gameover';
    document.getElementById('final-score-chip')!.textContent = `FINAL SCORE: ${this.score}`;
    const rank = this.score >= 1500 ? 'S-CLASS' : this.score >= 1200 ? 'A-CLASS' : 'B-CLASS';
    document.getElementById('final-rank-chip')!.textContent = `RANK: ${rank}`;
    this.gameoverOverlay.classList.remove('hidden');
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      if (Math.abs(axX) > 0.22) {
        this.targetLogDelta = Math.max(-5.0, Math.min(0.42, this.targetLogDelta - axX * 1.15 * dt));
        this.autoZoom = true;
      }
      if (Math.abs(axY) > 0.22) {
        this.autoZoom = false;
        this.targetZoomFactor = Math.max(0.45, Math.min(250000, this.targetZoomFactor * Math.exp(-axY * 1.6 * dt)));
      }
      if (pad.buttons[0]?.pressed && this.currentLevel.hasAsymptote && !this.surgeActive) {
        this.activateReciprocalSurge();
      }
      break;
    }
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this.time += clampedDt;

    const lvl = this.currentLevel;

    // Gentle idle showcase animation on the title screen
    if (this.screen === 'title') {
      this.logDelta = -0.35 + 0.55 * Math.sin(this.time * 0.65);
      this.targetLogDelta = this.logDelta;
      this.zoomFactor = Math.max(1, 0.7 / this.delta);
      this.targetZoomFactor = this.zoomFactor;
      this.pushTrailSamples();
      return;
    }

    if (this.screen !== 'playing') return;

    this.pollGamepad(clampedDt);

    // Keyboard & button approach control
    const movingIn = this.holdIn || this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const movingOut = this.holdOut || this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const approachRate = 1.15; // decades per second

    if (movingIn) {
      this.targetLogDelta = Math.max(-5.0, this.targetLogDelta - approachRate * clampedDt);
    }
    if (movingOut) {
      this.targetLogDelta = Math.min(0.42, this.targetLogDelta + approachRate * clampedDt);
    }

    // Manual zoom control
    const zIn = this.holdZoomIn || this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.keys.has('Equal');
    const zOut = this.holdZoomOut || this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.keys.has('Minus');
    if (zIn) {
      this.targetZoomFactor = Math.min(250000, this.targetZoomFactor * Math.exp(1.8 * clampedDt));
    }
    if (zOut) {
      this.targetZoomFactor = Math.max(0.45, this.targetZoomFactor * Math.exp(-1.8 * clampedDt));
    }

    // Smooth interpolation of logDelta
    const prevLogDelta = this.logDelta;
    this.logDelta += (this.targetLogDelta - this.logDelta) * Math.min(1, clampedDt * 9);

    // Trigger subtle sonar ping when crossing a new decimal precision tier (0.1, 0.01, 0.001, ...)
    const tier = Math.max(0, Math.floor(-this.logDelta + 0.05));
    if (tier > this.lastPrecisionTier) {
      this.lastPrecisionTier = tier;
      this.audio.playDronePulse(tier);
    } else if (tier < this.lastPrecisionTier) {
      this.lastPrecisionTier = tier;
    }

    // Auto-follow zoom keeps the two drones framed cleanly inside the infinite-zoom lens
    if (this.autoZoom) {
      const desiredXSpan = Math.max(lvl.defaultView.xSpan / 180000, this.delta * 6.4);
      const desiredZoom = Math.max(1.0, Math.min(180000, lvl.defaultView.xSpan / desiredXSpan));
      this.targetZoomFactor = desiredZoom;
    }
    // Smooth logarithmic zoom interpolation
    const logZ = Math.log(this.zoomFactor);
    const targetLogZ = Math.log(Math.max(0.45, this.targetZoomFactor));
    this.zoomFactor = Math.exp(logZ + (targetLogZ - logZ) * Math.min(1, clampedDt * 7.5));

    // Smoothly track yCenter toward midpoint of drones for finite limits
    const xL = lvl.c - this.delta;
    const xR = lvl.c + this.delta;
    const yL = lvl.evaluate(xL);
    const yR = lvl.evaluate(xR);
    if (!lvl.hasAsymptote && !lvl.hasOscillation && Number.isFinite(yL) && Number.isFinite(yR)) {
      const targetY = (yL + yR) * 0.5;
      this.yCenter += (targetY - this.yCenter) * Math.min(1, clampedDt * 4.5);
    }

    // Asymptote energy alarm trigger
    if (lvl.hasAsymptote) {
      const mag = Math.max(Math.abs(yL), Math.abs(yR));
      if (mag > 4.5 && !this.surgeActive) {
        if (!this.alarmActive) {
          this.alarmActive = true;
          this.elAlarmBanner.classList.remove('hidden', 'stabilized');
          this.elAlarmText.textContent = 'ASYMPTOTE ENERGY SURGE! |f(x)| → ∞';
          this.btnSurge.classList.remove('hidden');
        }
        this.audio.playAlarm();
      } else if (this.surgeActive) {
        this.alarmActive = false;
      }
    }

    if (Math.abs(this.logDelta - prevLogDelta) > 0.0005 || this.leftTrail.length === 0) {
      this.pushTrailSamples();
    }

    this.updateTelemetryDOM();
  }

  private pushTrailSamples(): void {
    const lvl = this.currentLevel;
    const xL = lvl.c - this.delta;
    const xR = lvl.c + this.delta;
    const yL = lvl.evaluate(xL);
    const yR = lvl.evaluate(xR);

    if (Number.isFinite(yL)) {
      this.leftTrail.push({ x: xL, y: yL });
      if (this.leftTrail.length > 48) this.leftTrail.shift();
    }
    if (Number.isFinite(yR)) {
      this.rightTrail.push({ x: xR, y: yR });
      if (this.rightTrail.length > 48) this.rightTrail.shift();
    }
  }

  private updateTelemetryDOM(): void {
    const lvl = this.currentLevel;
    const d = this.delta;
    const xL = lvl.c - d;
    const xR = lvl.c + d;
    const yL = lvl.evaluate(xL);
    const yR = lvl.evaluate(xR);

    const xDecimals = Math.min(6, Math.max(3, Math.ceil(-this.logDelta) + 2));
    const fmtX = (v: number) => v.toFixed(xDecimals);
    const fmtY = (v: number) => {
      if (!Number.isFinite(v)) return 'UNDEF';
      if (Math.abs(v) > 9999) return `${v > 0 ? '+' : '−'}${Math.abs(v).toExponential(1)}`;
      return v.toFixed(4);
    };

    const extraL = lvl.hasAsymptote && this.surgeActive ? `<br>1/f(x) = ${(1 / yL).toFixed(4)}` : '';
    const extraR = lvl.hasAsymptote && this.surgeActive ? `<br>1/f(x) = ${(1 / yR).toFixed(4)}` : '';

    this.elReadoutLeft.innerHTML = `x = ${fmtX(xL)}<br>f(x) = ${fmtY(yL)}${extraL}`;
    this.elReadoutRight.innerHTML = `x = ${fmtX(xR)}<br>f(x) = ${fmtY(yR)}${extraR}`;

    this.elDelta.textContent = d < 0.001 ? d.toExponential(1) : formatCoord(d, d * 0.1);
    this.elZoom.textContent =
      this.zoomFactor >= 1000
        ? `${(this.zoomFactor / 1000).toFixed(1)}k×`
        : `${this.zoomFactor.toFixed(1)}×`;
  }

  private renderFrame(): void {
    const rightInsetPx = this.screen === 'playing' && window.innerWidth > 860 ? 336 : 0;
    this.renderer.render({
      level: this.currentLevel,
      time: this.time,
      delta: this.delta,
      zoomFactor: this.zoomFactor,
      yCenter: this.yCenter,
      surgeActive: this.surgeActive,
      alarmActive: this.alarmActive,
      algebraSolved: this.algebraSolved,
      leftTrail: this.leftTrail,
      rightTrail: this.rightTrail,
      rightInsetPx,
    });
  }

  private loop(ts: number): void {
    const dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    this.stepSimulation(dt);
    this.renderFrame();
    this.rafId = requestAnimationFrame((next) => this.loop(next));
  }

  private getSnapshot(): GameStateSnapshot {
    const lvl = this.currentLevel;
    const d = this.delta;
    const xL = lvl.c - d;
    const xR = lvl.c + d;
    const yL = lvl.evaluate(xL);
    const yR = lvl.evaluate(xR);

    return {
      screen: this.screen,
      levelIndex: this.levelIndex,
      totalLevels: BRIDGE_LEVELS.length,
      score: this.score,
      lives: this.lives,
      streak: this.streak,
      logDelta: this.logDelta,
      delta: d,
      zoomLevel: this.zoomFactor,
      surgeActive: this.surgeActive,
      alarmActive: this.alarmActive,
      algebraSolved: this.algebraSolved,
      leftDrone: { x: xL, y: yL, valid: Number.isFinite(yL) },
      rightDrone: { x: xR, y: yR, valid: Number.isFinite(yR) },
      player: {
        x: xL,
        y: Number.isFinite(yL) ? yL : 0,
        delta: d,
        zoom: this.zoomFactor,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.renderFrame();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      selectLevel(index: number) {
        self.titleOverlay.classList.add('hidden');
        self.completeOverlay.classList.add('hidden');
        self.gameoverOverlay.classList.add('hidden');
        self.hudLayer.classList.remove('hidden');
        self.screen = 'playing';
        self.loadLevel(index, true);
        self.renderFrame();
      },
      setApproach(logDelta: number) {
        self.targetLogDelta = Math.max(-5.0, Math.min(0.42, logDelta));
        self.logDelta = self.targetLogDelta;
        self.stepSimulation(0.016);
        self.renderFrame();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new LimitBridgeGame();
});
