import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { labAudio } from './audio';
import { TIERS } from './levels';
import {
  formatNum,
  parseExpression,
  verifyInverseCandidate,
  type CompiledExpr,
} from './mathEngine';
import { DraftingRenderer } from './renderer';
import type {
  DomainMode,
  DomainRestriction,
  FractureBranch,
  GameSnapshot,
  InspectionPoint,
  ScreenState,
  TestAnimationState,
  TierConfig,
  VerificationResult,
} from './types';

interface SavedProgress {
  bestScore: number;
  highestTier: number;
}

class InverseOpticsGame {
  private canvas: HTMLCanvasElement;
  private renderer: DraftingRenderer;

  private screen: ScreenState = 'title';
  private paused = false;
  private tierIndex = 0;
  private score = 0;
  private bestScore = 0;
  private integrity = 100; // 0..100 (4 hits of 25%)
  private timeRemaining = TIERS[0].timeLimit;
  private streak = 0;
  private hintUsedThisTier = false;

  private expression = '';
  private candidateFn: CompiledExpr | null = null;
  private parseError: string | null = null;
  private domain: DomainRestriction = { mode: 'all', bound: 0 };

  private inspection: InspectionPoint | null = null;
  private fractures: FractureBranch[] = [];
  private shakeAmount = 0;
  private lockGlow = 0;
  private elapsedTime = 0;
  private lastRafTime = 0;

  private testAnim: TestAnimationState = {
    active: false,
    phase: 'hlt',
    progress: 0,
    hltY: 0,
    result: null,
  };

  // DOM elements
  private elTitleOverlay!: HTMLElement;
  private elEndOverlay!: HTMLElement;
  private elEndBadge!: HTMLElement;
  private elEndTitle!: HTMLElement;
  private elEndDesc!: HTMLElement;
  private elEndScore!: HTMLElement;
  private elEndBest!: HTMLElement;
  private elEndActionBtn!: HTMLButtonElement;

  private elHudTier!: HTMLElement;
  private elHudScore!: HTMLElement;
  private elHudTimer!: HTMLElement;
  private elHudIntegrityFill!: HTMLElement;
  private elHudIntegrityPct!: HTMLElement;
  private elMuteBtn!: HTMLButtonElement;

  private elTierName!: HTMLElement;
  private elTierSubtitle!: HTMLElement;
  private elFxDisplay!: HTMLElement;
  private elStormBadge!: HTMLElement;
  private elHintBtn!: HTMLButtonElement;
  private elHintBox!: HTMLElement;

  private elDomainCard!: HTMLElement;
  private elDomainReqBadge!: HTMLElement;
  private elDomainAllBtn!: HTMLButtonElement;
  private elDomainGteBtn!: HTMLButtonElement;
  private elDomainLteBtn!: HTMLButtonElement;
  private elDomainBoundWrap!: HTMLElement;
  private elDomainBoundVal!: HTMLElement;

  private elExprInput!: HTMLInputElement;
  private elSyntaxStatus!: HTMLElement;
  private elTestBtn!: HTMLButtonElement;
  private elSignalBox!: HTMLElement;
  private elSigIn!: HTMLElement;
  private elSigMid!: HTMLElement;
  private elSigOut!: HTMLElement;
  private elFeedbackBanner!: HTMLElement;
  private elInspectHint!: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('drafting-canvas') as HTMLCanvasElement;
    this.renderer = new DraftingRenderer(this.canvas);

    this.bindDomElements();
    this.bindEvents();
    this.handleResize();
    this.loadSaved();
    this.updateUiForTier();
    this.syncOverlayVisibility();
    this.exposeWindowHandle();

    // Wait for custom fonts before first frame text draw, then start loop
    document.fonts?.ready.finally(() => {
      this.handleResize();
    });

    this.lastRafTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private get currentTier(): TierConfig {
    return TIERS[this.tierIndex] ?? TIERS[0];
  }

  private bindDomElements(): void {
    const q = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
    this.elTitleOverlay = q('title-overlay');
    this.elEndOverlay = q('end-overlay');
    this.elEndBadge = q('end-badge');
    this.elEndTitle = q('end-title');
    this.elEndDesc = q('end-desc');
    this.elEndScore = q('end-score');
    this.elEndBest = q('end-best');
    this.elEndActionBtn = q('end-action-btn');

    this.elHudTier = q('hud-tier');
    this.elHudScore = q('hud-score');
    this.elHudTimer = q('hud-timer');
    this.elHudIntegrityFill = q('hud-integrity-fill');
    this.elHudIntegrityPct = q('hud-integrity-pct');
    this.elMuteBtn = q('mute-btn');

    this.elTierName = q('tier-name');
    this.elTierSubtitle = q('tier-subtitle');
    this.elFxDisplay = q('fx-display');
    this.elStormBadge = q('storm-badge');
    this.elHintBtn = q('hint-btn');
    this.elHintBox = q('hint-box');

    this.elDomainCard = q('domain-card');
    this.elDomainReqBadge = q('domain-req-badge');
    this.elDomainAllBtn = q('dom-all');
    this.elDomainGteBtn = q('dom-gte');
    this.elDomainLteBtn = q('dom-lte');
    this.elDomainBoundWrap = q('dom-bound-wrap');
    this.elDomainBoundVal = q('dom-bound-val');

    this.elExprInput = q('expr-input');
    this.elSyntaxStatus = q('syntax-status');
    this.elTestBtn = q('test-btn');
    this.elSignalBox = q('signal-box');
    this.elSigIn = q('sig-in');
    this.elSigMid = q('sig-mid');
    this.elSigOut = q('sig-out');
    this.elFeedbackBanner = q('feedback-banner');
    this.elInspectHint = q('inspect-hint');
  }

  private bindEvents(): void {
    // Start button (and clicking title backdrop starts immediately)
    const startBtn = document.getElementById('start-btn');
    startBtn?.addEventListener('click', () => this.startGame());
    this.elEndActionBtn.addEventListener('click', () => this.startGame());

    // Mute toggle
    this.elMuteBtn.addEventListener('click', () => {
      const muted = labAudio.toggleMute();
      this.elMuteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
      this.elMuteBtn.classList.toggle('muted', muted);
    });

    // Hint toggle
    this.elHintBtn.addEventListener('click', () => {
      labAudio.playClick(1.1);
      const isHidden = this.elHintBox.classList.contains('hidden');
      this.elHintBox.classList.toggle('hidden', !isHidden);
      if (isHidden) {
        this.hintUsedThisTier = true;
      }
    });

    // Domain mode buttons
    this.elDomainAllBtn.addEventListener('click', () => {
      labAudio.playClick(0.95);
      this.setDomain('all');
    });
    this.elDomainGteBtn.addEventListener('click', () => {
      labAudio.playClick(1.05);
      this.setDomain('gte', this.domain.mode === 'all' ? (this.currentTier.vertexX ?? 0) : this.domain.bound);
    });
    this.elDomainLteBtn.addEventListener('click', () => {
      labAudio.playClick(1.05);
      this.setDomain('lte', this.domain.mode === 'all' ? (this.currentTier.vertexX ?? 0) : this.domain.bound);
    });

    document.getElementById('dom-dec')?.addEventListener('click', () => {
      labAudio.playClick(0.9);
      this.setDomain(this.domain.mode === 'all' ? 'gte' : this.domain.mode, Math.max(-6, this.domain.bound - 1));
    });
    document.getElementById('dom-inc')?.addEventListener('click', () => {
      labAudio.playClick(1.1);
      this.setDomain(this.domain.mode === 'all' ? 'gte' : this.domain.mode, Math.min(6, this.domain.bound + 1));
    });

    // Expression text input
    this.elExprInput.addEventListener('input', () => {
      this.setExpression(this.elExprInput.value);
    });
    this.elExprInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.screen === 'playing') {
        e.preventDefault();
        this.triggerTest();
      }
    });

    // Optical Keypad buttons
    document.querySelectorAll<HTMLButtonElement>('[data-token]').forEach((btn) => {
      btn.addEventListener('click', () => {
        labAudio.playClick(1.0);
        const tok = btn.dataset.token ?? '';
        if (tok === 'BACK') {
          this.setExpression(this.expression.slice(0, -1));
        } else if (tok === 'CLR') {
          this.setExpression('');
        } else {
          this.setExpression(this.expression + tok);
        }
        this.elExprInput.focus();
      });
    });

    // Test Signal button
    this.elTestBtn.addEventListener('click', () => {
      this.triggerTest();
    });

    // Interactive coordinate inspection on drafting canvas
    const handlePointerInspect = (clientX: number, clientY: number) => {
      if (this.screen !== 'playing' || this.testAnim.active) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      this.inspection = this.renderer.pickPointOnFx(sx, sy, this.currentTier, this.domain);
    };

    this.canvas.addEventListener('pointermove', (e) => {
      handlePointerInspect(e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      labAudio.unlock();
      handlePointerInspect(e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.inspection = null;
    });

    // Global keyboard shortcut (Enter on title/end)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (this.screen === 'title' || this.screen === 'gameover' || this.screen === 'victory')) {
        this.startGame();
      }
    });

    // Responsive resize
    window.addEventListener('resize', () => this.handleResize());

    // Coarse pointer hint copy
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.elInspectHint.textContent = isCoarse
      ? 'TAP CURVE TO INSPECT (x, y) ↔ (y, x)'
      : 'HOVER CURVE TO INSPECT (x, y) ↔ (y, x)';
  }

  private async loadSaved(): Promise<void> {
    const saved = await loadState<SavedProgress>('inverse_optics_lab_v1', {
      bestScore: 0,
      highestTier: 1,
    });
    this.bestScore = saved.bestScore ?? 0;
  }

  private persistBest(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveState('inverse_optics_lab_v1', {
        bestScore: this.bestScore,
        highestTier: this.tierIndex + 1,
      });
    }
  }

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    this.renderer.resize(rect.width, rect.height);
  }

  public startGame(): void {
    labAudio.unlock();
    labAudio.playClick(1.2);

    this.screen = 'playing';
    this.paused = false;
    this.tierIndex = 0;
    this.score = 0;
    this.integrity = 100;
    this.streak = 0;
    this.fractures = [];
    this.shakeAmount = 0;
    this.lockGlow = 0;
    this.testAnim.active = false;

    this.loadTier(0);
    this.syncOverlayVisibility();
    this.handleResize();
  }

  private loadTier(idx: number): void {
    this.tierIndex = idx;
    const tier = this.currentTier;
    this.timeRemaining = tier.timeLimit;
    this.hintUsedThisTier = false;
    this.expression = '';
    this.candidateFn = null;
    this.parseError = null;
    this.domain = { mode: 'all', bound: tier.vertexX ?? 0 };
    this.inspection = null;
    this.testAnim.active = false;
    this.lockGlow = 0;
    this.elHintBox.classList.add('hidden');
    this.resetSignalBox();
    this.setFeedback('Construct f⁻¹(x) and press TEST SIGNAL.', 'neutral');
    this.updateUiForTier();
  }

  private updateUiForTier(): void {
    const tier = this.currentTier;
    this.elHudTier.textContent = `${tier.id} / ${TIERS.length}`;
    this.elTierName.textContent = `TIER ${tier.id} · ${tier.name}`;
    this.elTierSubtitle.textContent = tier.subtitle;
    this.elFxDisplay.textContent = `f(x) = ${tier.displayFx}`;
    this.elHintBox.textContent = tier.swapHint;
    this.elExprInput.value = this.expression;

    // Storm badge
    if (tier.stormIntensity >= 0.45) {
      this.elStormBadge.classList.remove('hidden');
      this.elStormBadge.textContent =
        tier.stormIntensity >= 0.8 ? 'SEVERE STORM' : 'SIGNAL STORM';
    } else {
      this.elStormBadge.classList.add('hidden');
    }

    // Highlight domain restriction card for quadratics
    this.elDomainCard.classList.toggle('attention', tier.requiresDomainRestriction);
    this.elDomainReqBadge.classList.toggle('hidden', !tier.requiresDomainRestriction);

    this.syncDomainButtons();
    this.syncSyntaxStatus();
    this.syncHudNumbers();
  }

  private syncDomainButtons(): void {
    this.elDomainAllBtn.classList.toggle('active', this.domain.mode === 'all');
    this.elDomainGteBtn.classList.toggle('active', this.domain.mode === 'gte');
    this.elDomainLteBtn.classList.toggle('active', this.domain.mode === 'lte');
    this.elDomainBoundWrap.classList.toggle('disabled', this.domain.mode === 'all');
    this.elDomainBoundVal.textContent = String(this.domain.bound);
  }

  private syncSyntaxStatus(): void {
    if (!this.expression.trim()) {
      this.elSyntaxStatus.textContent = 'AWAITING EXPRESSION';
      this.elSyntaxStatus.className = 'syntax-status neutral';
    } else if (this.parseError) {
      this.elSyntaxStatus.textContent = this.parseError;
      this.elSyntaxStatus.className = 'syntax-status error';
    } else {
      this.elSyntaxStatus.textContent = 'CURVE PLOTTED LIVE';
      this.elSyntaxStatus.className = 'syntax-status ok';
    }
  }

  private syncHudNumbers(): void {
    this.elHudScore.textContent = String(this.score);
    const secs = Math.max(0, Math.ceil(this.timeRemaining));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    this.elHudTimer.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
    this.elHudTimer.classList.toggle('low', secs <= 15 && this.screen === 'playing');

    this.elHudIntegrityFill.style.width = `${Math.max(0, this.integrity)}%`;
    this.elHudIntegrityPct.textContent = `${Math.max(0, Math.round(this.integrity))}%`;
    this.elHudIntegrityFill.classList.toggle('danger', this.integrity <= 25);
    this.elHudIntegrityFill.classList.toggle('warn', this.integrity === 50);
  }

  private syncOverlayVisibility(): void {
    const appShell = document.querySelector('.app-shell');
    appShell?.classList.toggle('on-title', this.screen === 'title');
    this.elTitleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.elEndOverlay.classList.toggle(
      'hidden',
      this.screen !== 'victory' && this.screen !== 'gameover'
    );
    this.handleResize();

    if (this.screen === 'victory') {
      this.elEndBadge.textContent = 'ALL 8 SIGNALS DECRYPTED';
      this.elEndBadge.className = 'overlay-badge success';
      this.elEndTitle.textContent = 'OPTICAL ARRAY ALIGNED';
      this.elEndDesc.textContent =
        'Every scrambled curve has been reflected cleanly across y = x with full one-to-one mirror integrity.';
      this.elEndScore.textContent = String(this.score);
      this.elEndBest.textContent = String(this.bestScore);
      this.elEndActionBtn.textContent = 'PLAY AGAIN';
    } else if (this.screen === 'gameover') {
      this.elEndBadge.textContent =
        this.integrity <= 0 ? 'CRYSTAL MIRROR SHATTERED' : 'SIGNAL WINDOW EXPIRED';
      this.elEndBadge.className = 'overlay-badge danger';
      this.elEndTitle.textContent = 'CALIBRATION LOST';
      this.elEndDesc.textContent =
        this.integrity <= 0
          ? 'Too many Horizontal Line Test or composition failures fractured the 45° prism mirror.'
          : 'The optical transmission window closed before the inverse signal locked in.';
      this.elEndScore.textContent = String(this.score);
      this.elEndBest.textContent = String(this.bestScore);
      this.elEndActionBtn.textContent = 'RETRY LAB';
    }
  }

  private resetSignalBox(): void {
    this.elSigIn.textContent = 'x';
    this.elSigMid.textContent = 'f⁻¹(x)';
    this.elSigOut.textContent = 'f(f⁻¹(x))';
    this.elSignalBox.classList.remove('pass', 'fail', 'scanning');
  }

  private setFeedback(msg: string, tone: 'neutral' | 'ok' | 'error'): void {
    this.elFeedbackBanner.textContent = msg;
    this.elFeedbackBanner.className = `feedback-banner ${tone}`;
  }

  public setExpression(expr: string): void {
    this.expression = expr;
    if (this.elExprInput.value !== expr) {
      this.elExprInput.value = expr;
    }
    if (!expr.trim()) {
      this.candidateFn = null;
      this.parseError = null;
    } else {
      const res = parseExpression(expr);
      this.candidateFn = res.fn;
      this.parseError = res.error;
    }
    this.syncSyntaxStatus();
  }

  public setDomain(mode: DomainMode, bound?: number): void {
    this.domain = {
      mode,
      bound: bound !== undefined ? bound : this.domain.bound,
    };
    this.syncDomainButtons();
  }

  public triggerTest(): VerificationResult | null {
    if (this.screen !== 'playing' || this.testAnim.active) return null;
    labAudio.unlock();

    const result = verifyInverseCandidate(
      this.currentTier,
      this.expression,
      this.domain
    );

    if (result.stage === 'parse') {
      labAudio.playClick(0.7);
      this.setFeedback(result.message, 'error');
      this.syncSyntaxStatus();
      return result;
    }

    // Begin animated optical verification sweep
    labAudio.playLaser();
    this.elSignalBox.classList.remove('pass', 'fail');
    this.elSignalBox.classList.add('scanning');
    this.setFeedback('Running Horizontal Line Test & f(f⁻¹(x)) signal pulse...', 'neutral');

    this.testAnim = {
      active: true,
      phase: 'hlt',
      progress: 0,
      hltY: -this.currentTier.graphRange,
      result,
    };

    return result;
  }

  private completeTestPhase(result: VerificationResult): void {
    if (result.ok) {
      labAudio.playChime();
      this.lockGlow = 1.0;
      this.streak++;

      const timeBonus = Math.round(this.timeRemaining * 4);
      const integrityBonus = Math.round(this.integrity * 2);
      const hintPenalty = this.hintUsedThisTier ? 80 : 0;
      const tierPoints = Math.max(150, 300 + timeBonus + integrityBonus + this.streak * 50 - hintPenalty);
      this.score += tierPoints;
      this.persistBest();

      if (result.sample) {
        this.elSigIn.textContent = formatNum(result.sample.inputX);
        this.elSigMid.textContent = formatNum(result.sample.midU);
        this.elSigOut.textContent = `${formatNum(result.sample.outputY)} = x`;
      }
      this.elSignalBox.classList.remove('scanning', 'fail');
      this.elSignalBox.classList.add('pass');
      this.setFeedback(`${result.message} (+${tierPoints} PTS)`, 'ok');

      this.testAnim.phase = 'success';
      this.testAnim.progress = 0;
    } else {
      labAudio.playShatter();
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(40);
      }

      this.streak = 0;
      this.integrity = Math.max(0, this.integrity - 25);
      this.timeRemaining = Math.max(0, this.timeRemaining - 8);
      this.shakeAmount = 1.0;

      // Spawn glowing spider fractures along the y = x mirror line
      const origin = 0.25 + Math.random() * 0.5;
      const newCracks = this.renderer.spawnFracture(origin, 1 - origin);
      this.fractures.push(...newCracks);

      if (result.sample) {
        this.elSigIn.textContent = formatNum(result.sample.inputX);
        this.elSigMid.textContent = formatNum(result.sample.midU);
        this.elSigOut.textContent = `${formatNum(result.sample.outputY)} ≠ x`;
      } else {
        this.elSigIn.textContent = 'HLT';
        this.elSigMid.textContent = '2 HITS';
        this.elSigOut.textContent = 'SHATTER';
      }

      this.elSignalBox.classList.remove('scanning', 'pass');
      this.elSignalBox.classList.add('fail');
      this.setFeedback(result.message, 'error');

      this.testAnim.phase = 'shatter';
      this.testAnim.progress = 0;
    }

    this.syncHudNumbers();
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);
    this.elapsedTime += clampedDt;

    // Decay screen shake & lock glow
    if (this.shakeAmount > 0) {
      this.shakeAmount = Math.max(0, this.shakeAmount - clampedDt * 2.8);
    }
    if (this.lockGlow > 0 && !this.testAnim.active) {
      this.lockGlow = Math.max(0, this.lockGlow - clampedDt * 1.4);
    }

    // Update storm particles
    const stormIntensity =
      this.screen === 'title' ? 0.25 : this.currentTier.stormIntensity;
    this.renderer.updateParticles(clampedDt, stormIntensity);

    if (this.screen === 'playing' && !this.paused) {
      // Countdown timer (paused during celebratory lock-in)
      if (!this.testAnim.active || this.testAnim.phase !== 'success') {
        this.timeRemaining -= clampedDt;
        if (this.timeRemaining <= 0) {
          this.timeRemaining = 0;
          this.triggerGameOver();
        }
      }

      // Advance optical test animation state machine
      if (this.testAnim.active && this.testAnim.result) {
        const res = this.testAnim.result;
        if (this.testAnim.phase === 'hlt') {
          this.testAnim.progress += clampedDt * 2.2;
          const r = this.currentTier.graphRange;
          this.testAnim.hltY = -r + Math.min(1, this.testAnim.progress) * (r * 2);
          if (this.testAnim.progress >= 1) {
            if (res.stage === 'hlt') {
              this.completeTestPhase(res);
            } else {
              this.testAnim.phase = 'signal';
              this.testAnim.progress = 0;
            }
          }
        } else if (this.testAnim.phase === 'signal') {
          this.testAnim.progress += clampedDt * 2.1;
          if (this.testAnim.progress >= 1) {
            this.completeTestPhase(res);
          }
        } else if (this.testAnim.phase === 'success') {
          this.testAnim.progress += clampedDt * 0.72;
          if (this.testAnim.progress >= 1) {
            this.testAnim.active = false;
            if (this.tierIndex + 1 >= TIERS.length) {
              this.triggerVictory();
            } else {
              // Restore a bit of mirror integrity between tiers for rewarding progression
              this.integrity = Math.min(100, this.integrity + 25);
              if (this.integrity === 100) {
                this.fractures = [];
              }
              this.loadTier(this.tierIndex + 1);
            }
          }
        } else if (this.testAnim.phase === 'shatter') {
          this.testAnim.progress += clampedDt * 1.15;
          if (this.testAnim.progress >= 1) {
            this.testAnim.active = false;
            if (this.integrity <= 0) {
              this.triggerGameOver();
            }
          }
        }
      }

      this.syncHudNumbers();
    }

    this.renderer.render({
      screen: this.screen,
      tier: this.currentTier,
      domain: this.domain,
      candidateFn: this.candidateFn,
      inspection: this.inspection,
      testAnim: this.testAnim,
      fractures: this.fractures,
      shakeAmount: this.shakeAmount,
      lockGlow: this.lockGlow,
      time: this.elapsedTime,
      integrity: this.integrity,
    });
  }

  private triggerVictory(): void {
    this.screen = 'victory';
    this.persistBest();
    labAudio.playVictory();
    this.syncOverlayVisibility();
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.persistBest();
    labAudio.playShatter();
    this.syncOverlayVisibility();
  }

  private loop(now: number): void {
    const dt = (now - this.lastRafTime) / 1000;
    this.lastRafTime = now;
    this.step(dt);
    requestAnimationFrame((t) => this.loop(t));
  }

  private getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.ceil(this.integrity / 25),
      integrity: this.integrity,
      tierIndex: this.tierIndex,
      tierId: this.currentTier.id,
      tierName: this.currentTier.name,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      streak: this.streak,
      expression: this.expression,
      domain: { ...this.domain },
      muted: labAudio.isMuted(),
      player: {
        x: this.inspection?.x ?? 0,
        y: this.inspection?.y ?? 0,
        tier: this.currentTier.id,
        integrity: this.integrity,
      },
    };
  }

  private exposeWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame();
      },
      setExpression(expr: string) {
        self.setExpression(expr);
      },
      setDomain(mode: DomainMode, bound?: number) {
        self.setDomain(mode, bound);
      },
      triggerTest() {
        return self.triggerTest();
      },
      solveCurrentTier() {
        const t = self.currentTier;
        self.setDomain(t.exampleDomain.mode, t.exampleDomain.bound);
        self.setExpression(t.exampleAnswer);
        self.triggerTest();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new InverseOpticsGame();
});
