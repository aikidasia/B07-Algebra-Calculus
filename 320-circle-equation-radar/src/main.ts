import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { radarAudio } from './audio';
import { evaluateDeployment, generateEquation, scrambleEquationHtml } from './equations';
import { RadarRenderer } from './radarRenderer';
import type {
  CircleEquation,
  GameHandle,
  GameStateSnapshot,
  OverInflatedBurst,
  RippleEffect,
  ScreenState,
  ShieldDome,
  Threat,
} from './types';
import { CITY_NAMES, WAVES } from './waves';

const BEST_SCORE_KEY = 'circle_radar_best_score';

const STANDBY_CITIES = [
  { h: -6, k: 5, name: 'VANGUARD' },
  { h: 7, k: 4, name: 'EASTGATE' },
  { h: -5, k: -6, name: 'SOUTHPORT' },
  { h: 6, k: -5, name: 'CALDERA' },
];

class CircleRadarGame {
  private canvas: HTMLCanvasElement;
  private renderer: RadarRenderer;

  // DOM Elements
  private hudWave = document.getElementById('hud-wave') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private hudStreak = document.getElementById('hud-streak') as HTMLElement;
  private hudIntegrity = document.getElementById('hud-integrity') as HTMLElement;
  private hudEnergy = document.getElementById('hud-energy') as HTMLElement;
  private integrityFill = document.getElementById('integrity-fill') as HTMLElement;
  private energyFill = document.getElementById('energy-fill') as HTMLElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnCloseHelp = document.getElementById('btn-close-help') as HTMLButtonElement;

  private waveToast = document.getElementById('wave-toast') as HTMLElement;
  private overloadBanner = document.getElementById('overload-banner') as HTMLElement;

  private formBadge = document.getElementById('form-badge') as HTMLElement;
  private threatListEl = document.getElementById('threat-list') as HTMLElement;
  private equationCard = document.getElementById('equation-card') as HTMLElement;
  private targetCityName = document.getElementById('target-city-name') as HTMLElement;
  private targetUrgency = document.getElementById('target-urgency') as HTMLElement;
  private equationDisplay = document.getElementById('equation-display') as HTMLElement;
  private decoderBox = document.getElementById('decoder-box') as HTMLElement;
  private decoderToggle = document.getElementById('decoder-toggle') as HTMLButtonElement;
  private decoderStepsEl = document.getElementById('decoder-steps') as HTMLElement;
  private previewSummary = document.getElementById('preview-summary') as HTMLElement;

  private inputH = document.getElementById('input-h') as HTMLInputElement;
  private inputK = document.getElementById('input-k') as HTMLInputElement;
  private inputR = document.getElementById('input-r') as HTMLInputElement;
  private deployBtn = document.getElementById('deploy-btn') as HTMLButtonElement;
  private feedbackBox = document.getElementById('feedback-box') as HTMLElement;
  private controlTip = document.getElementById('control-tip') as HTMLElement;

  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private helpOverlay = document.getElementById('help-overlay') as HTMLElement;
  private summaryOverlay = document.getElementById('summary-overlay') as HTMLElement;
  private summaryTitle = document.getElementById('summary-title') as HTMLElement;
  private summarySubtitle = document.getElementById('summary-subtitle') as HTMLElement;
  private sumScore = document.getElementById('sum-score') as HTMLElement;
  private sumBest = document.getElementById('sum-best') as HTMLElement;
  private sumSolved = document.getElementById('sum-solved') as HTMLElement;
  private sumAccuracy = document.getElementById('sum-accuracy') as HTMLElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  // Game State
  private screen: ScreenState = 'title';
  private paused = false;
  private time = 0;
  private sweepAngle = -Math.PI * 0.5;
  private lastRafMs = 0;

  private score = 0;
  private bestScore = 0;
  private integrity = 100;
  private energy = 100;
  private streak = 0;
  private solvedCount = 0;
  private totalAttempts = 0;

  private waveIndex = 0;
  private waveSpawned = 0;
  private waveSolved = 0;
  private spawnCooldown = 0;
  private nextThreatId = 1;
  private nextDomeId = 1;
  private cityPoolIdx = 0;

  private threats: Threat[] = [];
  private selectedThreatId: number | null = null;
  private domes: ShieldDome[] = [];
  private bursts: OverInflatedBurst[] = [];
  private ripples: RippleEffect[] = [];

  // Player Shield Cursor
  private playerH = 0;
  private playerK = 0;
  private playerR = 3;

  // Pointer Drag State
  private isDragging = false;
  private dragStartPx = { x: 0, y: 0 };
  private dragMoved = false;
  private activePointerId: number | null = null;

  // Juice / Overload
  private overloadFlash = 0;
  private shakeIntensity = 0;
  private waveToastTimer = 0;
  private gamepadCooldown = 0;

  constructor() {
    this.canvas = document.getElementById('radar-canvas') as HTMLCanvasElement;
    this.renderer = new RadarRenderer(this.canvas);

    document.body.classList.add('screen-title');
    this.initPlatformAndAudio();
    this.bindEvents();
    this.updateDeviceTip();
    this.renderer.resize();
    this.registerWindowHandle();
    this.syncConsoleInputs();
    this.refreshHud();

    // Kick off animation loop once fonts are ready (or immediately with fallback)
    void document.fonts?.ready.then(() => {
      this.renderer.resize();
    });
    this.lastRafMs = performance.now();
    requestAnimationFrame(this.loop);
  }

  private initPlatformAndAudio(): void {
    void radarAudio.preload();
    void loadState<number>(BEST_SCORE_KEY, 0).then((val) => {
      if (typeof val === 'number' && Number.isFinite(val)) {
        this.bestScore = Math.max(this.bestScore, val);
      }
    });
    this.updateMuteButton();
  }

  private updateDeviceTip(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlTip.textContent = isCoarse
      ? 'Drag on radar grid to size dome, or tap − / + and Deploy'
      : 'Click & drag on radar grid, or enter (h, k, r) and press Enter';
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);

    // Title & Summary CTAs
    this.btnStart.addEventListener('click', () => {
      radarAudio.unlockAndStartBgm();
      radarAudio.play('click');
      this.startNewGame();
    });

    this.btnReplay.addEventListener('click', () => {
      radarAudio.unlockAndStartBgm();
      radarAudio.play('click');
      this.startNewGame();
    });

    // Help & Mute buttons
    this.btnHelp.addEventListener('click', () => {
      radarAudio.unlockAndStartBgm();
      radarAudio.play('click');
      this.helpOverlay.classList.remove('hidden');
      this.paused = true;
    });

    this.btnCloseHelp.addEventListener('click', () => {
      radarAudio.play('click');
      this.helpOverlay.classList.add('hidden');
      this.paused = false;
    });

    this.btnMute.addEventListener('click', () => {
      radarAudio.unlockAndStartBgm();
      radarAudio.toggleMute();
      this.updateMuteButton();
    });

    // Console Stepper Buttons
    document.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        radarAudio.unlockAndStartBgm();
        radarAudio.play('click', { volume: 0.45 });
        const param = btn.dataset.param as 'h' | 'k' | 'r';
        const delta = Number(btn.dataset.delta || 0);
        this.adjustParam(param, delta);
      });
    });

    // Direct numeric inputs
    const onInputChange = () => {
      const h = this.clampInt(Number(this.inputH.value), -10, 10, this.playerH);
      const k = this.clampInt(Number(this.inputK.value), -10, 10, this.playerK);
      const r = this.clampInt(Number(this.inputR.value), 1, 50, this.playerR);
      this.playerH = h;
      this.playerK = k;
      this.playerR = r;
      this.updatePreviewSummary();
    };
    this.inputH.addEventListener('input', onInputChange);
    this.inputK.addEventListener('input', onInputChange);
    this.inputR.addEventListener('input', onInputChange);

    // Deploy button
    this.deployBtn.addEventListener('click', () => {
      radarAudio.unlockAndStartBgm();
      this.deployShield();
    });

    // Completing-the-Square interactive decoder button
    this.decoderToggle.addEventListener('click', () => {
      radarAudio.unlockAndStartBgm();
      radarAudio.play('click');
      const threat = this.getSelectedThreat();
      if (!threat || threat.equation.form !== 'general') return;
      if (threat.decoderStep < 3) {
        threat.decoderStep += 1;
        this.renderEquationCard();
      }
    });

    // Canvas Pointer Click & Drag
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private handleResize = (): void => {
    this.renderer.resize();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        radarAudio.unlockAndStartBgm();
        this.startNewGame();
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
    const isTypingInInput = activeTag === 'INPUT';

    if (e.key === 'Enter') {
      e.preventDefault();
      radarAudio.unlockAndStartBgm();
      this.deployShield();
      return;
    }

    if (isTypingInInput) return;

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      this.adjustParam('h', -1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      this.adjustParam('h', 1);
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      this.adjustParam('k', 1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      this.adjustParam('k', -1);
    } else if (e.key === '+' || e.key === '=' || e.key === ']') {
      e.preventDefault();
      this.adjustParam('r', 1);
    } else if (e.key === '-' || e.key === '_' || e.key === '[') {
      e.preventDefault();
      this.adjustParam('r', -1);
    } else if (e.key === 'Tab' && this.threats.length > 1) {
      e.preventDefault();
      const idx = this.threats.findIndex((t) => t.id === this.selectedThreatId);
      const next = this.threats[(idx + 1) % this.threats.length];
      if (next) this.selectThreat(next.id);
    } else if (e.key === ' ') {
      e.preventDefault();
      this.deployShield();
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || this.paused) return;
    radarAudio.unlockAndStartBgm();
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const grid = this.renderer.screenToGrid(sx, sy);

    const snappedH = this.clampInt(Math.round(grid.x), -10, 10, 0);
    const snappedK = this.clampInt(Math.round(grid.y), -10, 10, 0);

    this.isDragging = true;
    this.activePointerId = e.pointerId;
    this.dragStartPx = { x: sx, y: sy };
    this.dragMoved = false;

    this.playerH = snappedH;
    this.playerK = snappedK;
    this.syncConsoleInputs();
    radarAudio.play('click', { volume: 0.35 });
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.isDragging || e.pointerId !== this.activePointerId) return;
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const distPx = Math.hypot(sx - this.dragStartPx.x, sy - this.dragStartPx.y);

    if (distPx > 12) {
      this.dragMoved = true;
      const grid = this.renderer.screenToGrid(sx, sy);
      const rawR = Math.hypot(grid.x - this.playerH, grid.y - this.playerK);
      const snappedR = this.clampInt(Math.round(rawR), 1, 14, 1);
      if (snappedR !== this.playerR) {
        this.playerR = snappedR;
        this.syncConsoleInputs();
      }
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isDragging || e.pointerId !== this.activePointerId) return;
    const didDrag = this.dragMoved;
    this.isDragging = false;
    this.activePointerId = null;
    this.dragMoved = false;

    if (didDrag && this.screen === 'playing' && !this.paused) {
      this.deployShield();
    }
  };

  private clampInt(val: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(val)) return fallback;
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  private adjustParam(param: 'h' | 'k' | 'r', delta: number): void {
    if (param === 'h') {
      this.playerH = this.clampInt(this.playerH + delta, -10, 10, 0);
    } else if (param === 'k') {
      this.playerK = this.clampInt(this.playerK + delta, -10, 10, 0);
    } else {
      this.playerR = this.clampInt(this.playerR + delta, 1, 50, 1);
    }
    this.syncConsoleInputs();
  }

  private syncConsoleInputs(): void {
    this.inputH.value = String(this.playerH);
    this.inputK.value = String(this.playerK);
    this.inputR.value = String(this.playerR);
    this.updatePreviewSummary();
  }

  private updatePreviewSummary(): void {
    this.previewSummary.textContent = `(${this.playerH}, ${this.playerK}) · r=${this.playerR}`;
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = radarAudio.isMuted() ? 'MUTED' : 'SFX ON';
  }

  public startNewGame(): void {
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.integrity = 100;
    this.energy = 100;
    this.streak = 0;
    this.solvedCount = 0;
    this.totalAttempts = 0;
    this.waveIndex = 0;
    this.waveSpawned = 0;
    this.waveSolved = 0;
    this.spawnCooldown = 0.25;
    this.threats = [];
    this.selectedThreatId = null;
    this.domes = [];
    this.bursts = [];
    this.ripples = [];
    this.overloadFlash = 0;
    this.shakeIntensity = 0;
    this.playerH = 0;
    this.playerK = 0;
    this.playerR = 3;
    this.syncConsoleInputs();

    document.body.classList.remove('screen-title');
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.helpOverlay.classList.add('hidden');
    this.renderer.resize();

    this.setFeedback(
      'Decode the incoming circle equation to find center <strong>(h, k)</strong> and radius <strong>r = √r²</strong>.',
      'neutral'
    );
    this.announceWave(WAVES[0].waveNumber, `${WAVES[0].title} · ${WAVES[0].subtitle}`);
    this.spawnThreatForCurrentWave();
    this.refreshHud();
  }

  private announceWave(num: number, subtitle: string): void {
    this.waveToast.textContent = `WAVE ${num} · ${subtitle}`;
    this.waveToast.classList.add('visible');
    this.waveToastTimer = 3.2;
  }

  private spawnThreatForCurrentWave(): void {
    const wave = WAVES[this.waveIndex];
    if (!wave || this.waveSpawned >= wave.threatCount) return;

    const form = wave.forms[this.waveSpawned % wave.forms.length];
    const avoid = [
      ...this.threats.map((t) => ({ h: t.equation.h, k: t.equation.k })),
      ...this.domes.slice(-3).map((d) => ({ h: d.h, k: d.k })),
    ];

    const equation = generateEquation({
      form,
      allowNegativeCenter: wave.allowNegativeCenter,
      minRadius: wave.minRadius,
      maxRadius: wave.maxRadius,
      avoidCenters: avoid,
    });

    const cityName = CITY_NAMES[this.cityPoolIdx % CITY_NAMES.length];
    this.cityPoolIdx += 1;

    const threat: Threat = {
      id: this.nextThreatId++,
      cityName,
      equation,
      progress: 0.04,
      duration: wave.stormDuration,
      illumination: 0.9,
      attempts: 0,
      decoderStep: 0,
      blackoutTimer: 0,
      scrambleTimer: 0,
    };

    this.threats.push(threat);
    this.waveSpawned += 1;

    if (this.selectedThreatId === null) {
      this.selectedThreatId = threat.id;
    }

    this.ripples.push({
      h: equation.h,
      k: equation.k,
      maxR: equation.r * 1.15,
      age: 0,
      duration: 0.9,
      color: '#ffb020',
    });

    radarAudio.play('ping', { volume: 0.55 });
    this.renderThreatList();
    this.renderEquationCard();
  }

  public selectThreat(id: number): void {
    if (!this.threats.some((t) => t.id === id)) return;
    this.selectedThreatId = id;
    this.renderThreatList();
    this.renderEquationCard();
  }

  public getSelectedThreat(): Threat | null {
    if (this.selectedThreatId === null) return this.threats[0] ?? null;
    return this.threats.find((t) => t.id === this.selectedThreatId) ?? this.threats[0] ?? null;
  }

  public deployShield(overrideH?: number, overrideK?: number, overrideR?: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const threat = this.getSelectedThreat();
    if (!threat) return;

    if (typeof overrideH === 'number') this.playerH = this.clampInt(overrideH, -10, 10, 0);
    if (typeof overrideK === 'number') this.playerK = this.clampInt(overrideK, -10, 10, 0);
    if (typeof overrideR === 'number') this.playerR = this.clampInt(overrideR, 1, 50, 1);
    this.syncConsoleInputs();

    this.totalAttempts += 1;
    threat.attempts += 1;

    const evalResult = evaluateDeployment(threat.equation, this.playerH, this.playerK, this.playerR);

    if (evalResult.correct) {
      this.handleCorrectDeployment(threat, evalResult.message);
    } else {
      this.handleWrongDeployment(threat, evalResult);
    }

    this.refreshHud();
  }

  private handleCorrectDeployment(threat: Threat, message: string): void {
    const { h, k, r, form } = threat.equation;
    this.solvedCount += 1;
    this.waveSolved += 1;
    this.streak += 1;

    const basePts = form === 'general' ? 220 : 140;
    const speedBonus = Math.round((1 - threat.progress) * 80);
    const noHintBonus = form === 'general' && threat.decoderStep === 0 ? 60 : 0;
    const firstTryBonus = threat.attempts === 1 ? 40 : 0;
    const multiplier = Math.min(4, 1 + Math.floor((this.streak - 1) / 2) * 0.5);

    const gained = Math.round((basePts + speedBonus + noHintBonus + firstTryBonus) * multiplier);
    this.score += gained;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveState(BEST_SCORE_KEY, this.bestScore);
    }

    // Restore reactor energy on clean lock and clear any stale mistake bursts
    this.energy = Math.min(100, this.energy + (threat.attempts === 1 ? 16 : 9));
    this.bursts = [];

    this.domes.push({
      id: this.nextDomeId++,
      cityName: threat.cityName,
      h,
      k,
      r,
      deployAnim: 0,
      age: 0,
    });

    this.ripples.push({
      h,
      k,
      maxR: r * 1.45,
      age: 0,
      duration: 0.75,
      color: '#10e898',
    });

    // Remove solved threat
    this.threats = this.threats.filter((t) => t.id !== threat.id);
    this.selectedThreatId = this.threats[0]?.id ?? null;

    radarAudio.play('lock', { volume: 0.7 });
    radarAudio.play('deploy', { volume: 0.65 });

    this.setFeedback(`${message} <strong>+${gained} pts</strong>`, 'success');

    // Check wave completion
    const wave = WAVES[this.waveIndex];
    if (this.waveSolved >= wave.threatCount) {
      this.advanceWave();
    } else if (this.threats.length === 0 && this.waveSpawned < wave.threatCount) {
      this.spawnCooldown = 0.7;
    }

    this.renderThreatList();
    this.renderEquationCard();
  }

  private handleWrongDeployment(
    threat: Threat,
    evalResult: ReturnType<typeof evaluateDeployment>
  ): void {
    this.streak = 0;
    this.energy = Math.max(0, this.energy - evalResult.energyPenalty);

    const isRootMistake = evalResult.mistakeType === 'forgot_sqrt';
    this.bursts.push({
      h: this.playerH,
      k: this.playerK,
      r: isRootMistake ? Math.max(this.playerR, threat.equation.r2) : this.playerR,
      age: 0,
      duration: isRootMistake ? 1.75 : 1.1,
      isRootMistake,
      label: isRootMistake
        ? `OVER-INFLATED! r = ${this.playerR} (use √${threat.equation.r2} = ${threat.equation.r})`
        : evalResult.mistakeType === 'sign_flip'
          ? 'SIGN-FLIP ERROR!'
          : 'SHIELD MISALIGNED',
    });

    this.shakeIntensity = isRootMistake ? 1.0 : 0.48;
    radarAudio.play(isRootMistake ? 'inflate' : 'error', { volume: 0.78 });
    this.setFeedback(evalResult.message, isRootMistake ? 'danger' : 'warn');

    if (this.energy <= 0) {
      this.triggerGridOverload('REACTOR ENERGY DEPLETED — EMERGENCY RECHARGE');
      this.energy = 45;
    }
  }

  private triggerGridOverload(reason: string): void {
    this.integrity = Math.max(0, this.integrity - 20);
    this.overloadFlash = 1.0;
    this.shakeIntensity = 1.0;
    radarAudio.play('overload', { volume: 0.85 });

    // Scramble active transmissions briefly & flicker city power
    for (const t of this.threats) {
      t.scrambleTimer = 2.6;
      t.blackoutTimer = 2.6;
    }

    this.overloadBanner.textContent = `⚠ GRID OVERLOAD — ${reason}`;
    this.overloadBanner.classList.add('visible');

    if (this.integrity <= 0) {
      this.endGame(false);
    }
  }

  private advanceWave(): void {
    if (this.waveIndex + 1 >= WAVES.length) {
      this.endGame(true);
      return;
    }

    this.waveIndex += 1;
    this.waveSpawned = 0;
    this.waveSolved = 0;
    this.spawnCooldown = 1.15;
    this.integrity = Math.min(100, this.integrity + 12);
    this.energy = Math.min(100, this.energy + 25);

    const nextWave = WAVES[this.waveIndex];
    radarAudio.play('wave', { volume: 0.75 });
    this.announceWave(nextWave.waveNumber, `${nextWave.title} · ${nextWave.subtitle}`);
    this.setFeedback(
      `Wave ${nextWave.waveNumber} initialized: <strong>${nextWave.subtitle}</strong>.`,
      'success'
    );
  }

  private endGame(victory: boolean): void {
    this.screen = victory ? 'victory' : 'gameover';
    if (victory) {
      radarAudio.play('wave', { volume: 0.85 });
    } else {
      radarAudio.play('overload', { volume: 0.85 });
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveState(BEST_SCORE_KEY, this.bestScore);
    }

    const accuracy =
      this.totalAttempts > 0 ? Math.round((this.solvedCount / this.totalAttempts) * 100) : 100;

    this.summaryTitle.textContent = victory ? 'SECTOR SECURED' : 'GRID COLLAPSE';
    this.summaryTitle.style.color = victory ? '#10e898' : '#ff3b5c';
    this.summarySubtitle.textContent = victory
      ? 'All 5 Meteorological Storm Waves Neutralized'
      : `Station Integrity Lost on Wave ${this.waveIndex + 1}`;
    this.sumScore.textContent = String(this.score);
    this.sumBest.textContent = String(this.bestScore);
    this.sumSolved.textContent = String(this.solvedCount);
    this.sumAccuracy.textContent = `${accuracy}%`;

    this.summaryOverlay.classList.remove('hidden');
    this.refreshHud();
  }

  private setFeedback(html: string, tone: 'neutral' | 'success' | 'warn' | 'danger'): void {
    this.feedbackBox.innerHTML = html;
    this.feedbackBox.className = tone === 'neutral' ? '' : tone;
  }

  private renderThreatList(): void {
    if (this.threats.length === 0) {
      this.threatListEl.innerHTML = `<div style="font-size:12px;color:var(--text-muted);">Scanning radar perimeter...</div>`;
      return;
    }

    this.threatListEl.innerHTML = '';
    for (const t of this.threats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `threat-chip${t.id === this.selectedThreatId ? ' active' : ''}`;
      const pct = Math.min(100, Math.round(t.progress * 100));
      btn.innerHTML = `
        <div class="threat-chip-top">
          <span>${t.cityName}</span>
          <span style="font-family:var(--font-mono);color:${pct > 70 ? '#ff3b5c' : '#ffb020'}">${pct}%</span>
        </div>
        <div class="threat-chip-bar"><div class="threat-chip-fill" style="width:${pct}%"></div></div>
      `;
      btn.addEventListener('click', () => {
        radarAudio.unlockAndStartBgm();
        radarAudio.play('click', { volume: 0.4 });
        this.selectThreat(t.id);
      });
      this.threatListEl.appendChild(btn);
    }
  }

  private renderEquationCard(): void {
    const threat = this.getSelectedThreat();
    if (!threat) {
      this.targetCityName.textContent = 'SECTOR SCANNING';
      this.targetUrgency.textContent = '---';
      this.equationDisplay.innerHTML = 'Awaiting transmission...';
      this.decoderBox.classList.remove('available');
      this.equationCard.classList.remove('scrambled');
      return;
    }

    const eq = threat.equation;
    const isGeneral = eq.form === 'general';
    this.formBadge.textContent = isGeneral ? 'GENERAL FORM' : 'STANDARD FORM';
    this.formBadge.className = isGeneral ? 'form-badge general' : 'form-badge';

    this.targetCityName.textContent = `TARGET: ${threat.cityName}`;
    const secsLeft = Math.max(0, Math.ceil((1 - threat.progress) * threat.duration));
    this.targetUrgency.textContent = `ETA ${secsLeft}s`;
    this.targetUrgency.style.color = secsLeft <= 8 ? '#ff3b5c' : '#ffb020';

    const rawHtml = isGeneral ? eq.generalHtml : eq.standardHtml;
    if (threat.scrambleTimer > 0) {
      this.equationCard.classList.add('scrambled');
      this.equationDisplay.innerHTML = scrambleEquationHtml(rawHtml, Math.floor(this.time * 12));
    } else {
      this.equationCard.classList.remove('scrambled');
      this.equationDisplay.innerHTML = rawHtml;
    }

    if (isGeneral) {
      this.decoderBox.classList.add('available');
      const nextStep = Math.min(3, threat.decoderStep + 1);
      this.decoderToggle.textContent =
        threat.decoderStep >= 3
          ? 'SQUARE COMPLETED (STANDARD FORM READY)'
          : `DECODE: COMPLETE THE SQUARE (STEP ${nextStep}/3)`;
      this.decoderToggle.disabled = threat.decoderStep >= 3;

      let stepsHtml = '';
      if (threat.decoderStep >= 1) {
        stepsHtml += `<div class="decoder-step"><span>1. GROUP &amp; MOVE CONSTANT</span>${eq.steps.step1}</div>`;
      }
      if (threat.decoderStep >= 2) {
        stepsHtml += `<div class="decoder-step"><span>2. ADD (D/2)² AND (E/2)² TO BOTH SIDES</span>${eq.steps.step2}</div>`;
      }
      if (threat.decoderStep >= 3) {
        stepsHtml += `<div class="decoder-step"><span>3. FACTOR INTO STANDARD FORM</span>${eq.steps.step3}</div>`;
      }
      this.decoderStepsEl.innerHTML = stepsHtml;
    } else {
      this.decoderBox.classList.remove('available');
      this.decoderStepsEl.innerHTML = '';
    }
  }

  private refreshHud(): void {
    this.hudWave.textContent = `${this.waveIndex + 1}/${WAVES.length}`;
    this.hudScore.textContent = String(this.score);
    this.hudStreak.textContent = `×${Math.max(1, this.streak)}`;
    this.hudIntegrity.textContent = `${Math.round(this.integrity)}%`;
    this.hudEnergy.textContent = `${Math.round(this.energy)}%`;

    this.integrityFill.style.width = `${Math.max(0, Math.min(100, this.integrity))}%`;
    this.integrityFill.style.background =
      this.integrity <= 35
        ? 'linear-gradient(90deg, #ff3b5c, #ff7a45)'
        : 'linear-gradient(90deg, #0fd88c, #38e8ff)';

    this.energyFill.style.width = `${Math.max(0, Math.min(100, this.energy))}%`;
    this.energyFill.style.background =
      this.energy <= 25
        ? 'linear-gradient(90deg, #ff3b5c, #ffb020)'
        : 'linear-gradient(90deg, #00b8d4, #10e898)';
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    let acted = false;
    if (ax < -0.5 || pad.buttons[14]?.pressed) {
      this.adjustParam('h', -1);
      acted = true;
    } else if (ax > 0.5 || pad.buttons[15]?.pressed) {
      this.adjustParam('h', 1);
      acted = true;
    }
    if (ay < -0.5 || pad.buttons[12]?.pressed) {
      this.adjustParam('k', 1);
      acted = true;
    } else if (ay > 0.5 || pad.buttons[13]?.pressed) {
      this.adjustParam('k', -1);
      acted = true;
    }
    if (pad.buttons[4]?.pressed) {
      this.adjustParam('r', -1);
      acted = true;
    } else if (pad.buttons[5]?.pressed) {
      this.adjustParam('r', 1);
      acted = true;
    }
    if (pad.buttons[0]?.pressed) {
      this.deployShield();
      this.gamepadCooldown = 0.35;
      return;
    }
    if (acted) {
      this.gamepadCooldown = 0.16;
    }
  }

  public stepSim(dt: number): void {
    const safeDt = Math.min(0.1, Math.max(0, dt));
    this.time += safeDt;

    // Continuously rotate radar sweep line even on title screen for live animated backdrop
    const prevSweep = this.sweepAngle;
    this.sweepAngle = (this.sweepAngle + safeDt * 1.18) % (Math.PI * 2);

    // Decay visual effects
    if (this.overloadFlash > 0) {
      this.overloadFlash = Math.max(0, this.overloadFlash - safeDt * 0.45);
      if (this.overloadFlash <= 0.02) {
        this.overloadBanner.classList.remove('visible');
      }
    }
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - safeDt * 2.2);
    }
    if (this.waveToastTimer > 0) {
      this.waveToastTimer -= safeDt;
      if (this.waveToastTimer <= 0) {
        this.waveToast.classList.remove('visible');
      }
    }

    // Animate domes, bursts, ripples
    for (const dome of this.domes) {
      dome.deployAnim = Math.min(1, dome.deployAnim + safeDt * 3.4);
      dome.age += safeDt;
    }
    if (this.domes.length > 8) {
      this.domes.shift();
    }

    for (const b of this.bursts) b.age += safeDt;
    this.bursts = this.bursts.filter((b) => b.age < b.duration);

    for (const r of this.ripples) r.age += safeDt;
    this.ripples = this.ripples.filter((r) => r.age < r.duration);

    if (this.screen !== 'playing' || this.paused) return;

    this.pollGamepad(safeDt);

    // Passive energy recharge
    if (this.energy < 100) {
      this.energy = Math.min(100, this.energy + safeDt * 3.2);
    }

    // Spawn logic for active wave
    const wave = WAVES[this.waveIndex];
    if (wave && this.waveSpawned < wave.threatCount && this.threats.length < wave.maxSimultaneous) {
      this.spawnCooldown -= safeDt;
      if (this.spawnCooldown <= 0) {
        this.spawnThreatForCurrentWave();
        this.spawnCooldown = 3.2;
      }
    }

    // Update active storm threats & radar sweep illumination
    const breached: Threat[] = [];
    let needsCardRefresh = false;

    for (const threat of this.threats) {
      threat.progress += safeDt / threat.duration;
      threat.illumination = Math.max(0, threat.illumination - safeDt * 0.32);

      if (threat.blackoutTimer > 0) {
        threat.blackoutTimer = Math.max(0, threat.blackoutTimer - safeDt);
      }
      if (threat.scrambleTimer > 0) {
        threat.scrambleTimer = Math.max(0, threat.scrambleTimer - safeDt);
        needsCardRefresh = true;
      }

      // Check if rotating radar sweep line just passed over this city/storm angle
      const angleToCity = Math.atan2(-threat.equation.k, threat.equation.h);
      const normCity = (angleToCity + Math.PI * 2) % (Math.PI * 2);
      const crossed =
        prevSweep <= this.sweepAngle
          ? normCity >= prevSweep && normCity <= this.sweepAngle
          : normCity >= prevSweep || normCity <= this.sweepAngle;

      if (crossed) {
        threat.illumination = 1.0;
        radarAudio.play('ping', { volume: 0.25, rate: 1.05 });
      }

      if (threat.progress >= 1.0) {
        breached.push(threat);
      }
    }

    // Handle storm breaches
    for (const b of breached) {
      this.streak = 0;
      this.threats = this.threats.filter((t) => t.id !== b.id);
      if (this.selectedThreatId === b.id) {
        this.selectedThreatId = this.threats[0]?.id ?? null;
      }
      this.ripples.push({
        h: b.equation.h,
        k: b.equation.k,
        maxR: b.equation.r * 1.6,
        age: 0,
        duration: 1.0,
        color: '#ff3b5c',
      });

      this.setFeedback(
        `<strong>BREACH AT ${b.cityName}!</strong> Storm hit before shield deployed. Grid overloaded!`,
        'danger'
      );
      this.triggerGridOverload(`STORM BREACH AT ${b.cityName}`);

      // Re-queue a replacement threat so the player can still complete the wave if alive
      if (this.screen === 'playing') {
        this.waveSpawned = Math.max(0, this.waveSpawned - 1);
        this.spawnCooldown = 1.4;
      }
    }

    // Periodic UI updates (progress bars & ETA)
    if (breached.length > 0 || needsCardRefresh || Math.floor((this.time - safeDt) * 4) !== Math.floor(this.time * 4)) {
      this.renderThreatList();
      this.renderEquationCard();
      this.refreshHud();
    }
  }

  private renderFrame(): void {
    this.renderer.render({
      time: this.time,
      sweepAngle: this.sweepAngle,
      threats: this.threats,
      selectedThreatId: this.selectedThreatId,
      domes: this.domes,
      bursts: this.bursts,
      ripples: this.ripples,
      playerH: this.playerH,
      playerK: this.playerK,
      playerR: this.playerR,
      isDragging: this.isDragging,
      overloadFlash: this.overloadFlash,
      shakeIntensity: this.shakeIntensity,
      standbyCities: STANDBY_CITIES,
    });
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.1, Math.max(0, (nowMs - this.lastRafMs) / 1000));
    this.lastRafMs = nowMs;

    this.stepSim(dt);
    this.renderFrame();
    requestAnimationFrame(this.loop);
  };

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      lives: Math.ceil(this.integrity / 25),
      integrity: Math.round(this.integrity),
      energy: Math.round(this.energy),
      wave: this.waveIndex + 1,
      totalWaves: WAVES.length,
      streak: this.streak,
      solvedCount: this.solvedCount,
      totalAttempts: this.totalAttempts,
      activeThreats: this.threats.length,
      selectedThreatId: this.selectedThreatId,
      player: {
        h: this.playerH,
        k: this.playerK,
        r: this.playerR,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSim(stepDt);
        }
        self.renderFrame();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      deploy(h?: number, k?: number, r?: number): void {
        self.deployShield(h, k, r);
      },
      selectThreat(id: number): void {
        self.selectThreat(id);
      },
      getSelectedEquation(): CircleEquation | null {
        return self.getSelectedThreat()?.equation ?? null;
      },
    };
    window.game = handle;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new CircleRadarGame();
});
