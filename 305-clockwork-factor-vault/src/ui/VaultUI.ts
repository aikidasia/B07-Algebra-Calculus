import {
  analyzeVault,
  CURATED_LEVELS,
  formatPolynomial,
  getLevel,
} from '../math/quadratics';
import type { FactorAnalysis, GameStateSnapshot, QuadraticLevel, ScreenState } from '../types';
import { vaultBus } from '../events';

const MAX_GCF = 9;
const MAX_FACTOR_MAG = 24;
const JAM_DURATION_SEC = 3.0;

export interface VaultControllerCallbacks {
  onAudioUnlock: () => void;
  onToggleMute: () => boolean;
  isMuted: () => boolean;
  onSaveProgress: (score: number, vaultsCracked: number, streak: number) => void;
}

export class VaultUI {
  private readonly root: HTMLElement;
  private readonly callbacks: VaultControllerCallbacks;

  // Game state
  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private gcf = 1;
  private f1Sign: 1 | -1 = 1;
  private f1Mag = 1;
  private f2Sign: 1 | -1 = 1;
  private f2Mag = 1;
  private jamTimer = 0;
  private unlockTimer = 0;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private vaultsCracked = 0;
  private attempts = 0;
  private jams = 0;
  private hintVisible = false;
  private feedbackMsg = '';
  private feedbackKind: 'neutral' | 'error' | 'success' = 'neutral';
  private activeControl: 'gcf' | 't1' | 't2' = 't1';
  private isPaused = false;
  private endlessMode = false;

  // Cached DOM nodes
  private titleOverlay!: HTMLElement;
  private hudBar!: HTMLElement;
  private consoleEl!: HTMLElement;
  private unlockBanner!: HTMLElement;
  private victoryOverlay!: HTMLElement;

  private hudVaultText!: HTMLElement;
  private hudScoreText!: HTMLElement;
  private hudStreakText!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private hintBtn!: HTMLButtonElement;

  private plaqueTitle!: HTMLElement;
  private plaqueSubtitle!: HTMLElement;
  private plaquePoly!: HTMLElement;
  private plaqueReduced!: HTMLElement;
  private hintStrip!: HTMLElement;

  private gcfValueEl!: HTMLElement;
  private gcfStatusEl!: HTMLElement;
  private gcfCardEl!: HTMLElement;

  private prodGaugeVal!: HTMLElement;
  private prodGaugeTarget!: HTMLElement;
  private prodLed!: HTMLElement;
  private sumGaugeVal!: HTMLElement;
  private sumGaugeTarget!: HTMLElement;
  private sumLed!: HTMLElement;

  private t1CardEl!: HTMLElement;
  private t2CardEl!: HTMLElement;
  private t1SignBtn!: HTMLButtonElement;
  private t2SignBtn!: HTMLButtonElement;
  private t1NumEl!: HTMLElement;
  private t2NumEl!: HTMLElement;
  private t1PrevEl!: HTMLElement;
  private t1NextEl!: HTMLElement;
  private t2PrevEl!: HTMLElement;
  private t2NextEl!: HTMLElement;

  private factoredPreviewEl!: HTMLElement;

  private gridTop1!: HTMLElement;
  private gridTop2!: HTMLElement;
  private gridLeft1!: HTMLElement;
  private gridLeft2!: HTMLElement;
  private gridCellTL!: HTMLElement;
  private gridCellTR!: HTMLElement;
  private gridCellBL!: HTMLElement;
  private gridCellBR!: HTMLElement;
  private gridSumEl!: HTMLElement;

  private verifyBtn!: HTMLButtonElement;
  private verifyLabelEl!: HTMLElement;
  private jamBarFill!: HTMLElement;
  private feedbackEl!: HTMLElement;

  private unlockEquationEl!: HTMLElement;
  private unlockBonusEl!: HTMLElement;

  private victoryScoreEl!: HTMLElement;
  private victoryVaultsEl!: HTMLElement;
  private victoryAccuracyEl!: HTMLElement;
  private victoryStreakEl!: HTMLElement;

  private readonly onKeyDownBound: (e: KeyboardEvent) => void;

  constructor(root: HTMLElement, callbacks: VaultControllerCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.buildDOM();
    this.bindEvents();
    this.onKeyDownBound = (e) => this.handleKeyDown(e);
    window.addEventListener('keydown', this.onKeyDownBound);
    this.render();
  }

  private buildDOM(): void {
    this.root.innerHTML = `
      <!-- Top HUD Bar (kept clear of top-left host menu safe zone) -->
      <header class="vault-hud hidden" id="vault-hud">
        <div class="hud-spacer"></div>
        <div class="hud-pill hud-vault">
          <span class="hud-label">VAULT</span>
          <span class="hud-val" id="hud-vault-val">1 / 8</span>
        </div>
        <div class="hud-pill">
          <span class="hud-label">SCORE</span>
          <span class="hud-val" id="hud-score-val">0</span>
        </div>
        <div class="hud-pill">
          <span class="hud-label">STREAK</span>
          <span class="hud-val" id="hud-streak-val">0</span>
        </div>
        <div class="hud-actions">
          <button type="button" class="brass-icon-btn" id="btn-hint" aria-label="Toggle Hint">HINT</button>
          <button type="button" class="brass-icon-btn" id="btn-mute" aria-label="Toggle Sound">SFX ON</button>
        </div>
      </header>

      <!-- Title Overlay (sits over live animated Phaser steampunk vault) -->
      <section class="title-overlay" id="title-overlay">
        <div class="title-plaque">
          <div class="rivet r-tl"></div><div class="rivet r-tr"></div>
          <div class="rivet r-bl"></div><div class="rivet r-br"></div>
          <div class="title-kicker">ALGEBRA I · QUADRATIC LOCKSMITHING</div>
          <h1 class="game-title">CLOCKWORK<br/>FACTOR VAULT</h1>
          <p class="title-desc">
            Pull out the leading GCF, spin the brass product-sum tumblers, and verify the 2×2 area grid to retract the vault bolts.
          </p>
          <div class="title-pills">
            <span class="mini-tag">x² + bx + c</span>
            <span class="mini-tag">ax² + bx + c</span>
            <span class="mini-tag">GCF Lock</span>
            <span class="mini-tag">Area-Grid Check</span>
          </div>
          <button type="button" class="primary-brass-btn" id="btn-start">UNLOCK FIRST VAULT</button>
        </div>
      </section>

      <!-- Main Vault Mechanism Console -->
      <main class="vault-console hidden" id="vault-console">
        <div class="rivet r-tl"></div><div class="rivet r-tr"></div>
        <div class="rivet r-bl"></div><div class="rivet r-br"></div>

        <!-- Top Polynomial Brass Plaque -->
        <div class="poly-plaque">
          <div class="poly-meta">
            <span class="poly-vault-name" id="plaque-title">Vault I · Brass Primer</span>
            <span class="poly-skill-tag" id="plaque-subtitle">x² + bx + c • +/+ Signs</span>
          </div>
          <div class="poly-equation-row">
            <div class="poly-equation" id="plaque-poly">x² + 7x + 12</div>
            <div class="poly-reduced hidden" id="plaque-reduced">= 2(x² + 5x + 6)</div>
          </div>
          <div class="hint-strip hidden" id="hint-strip"></div>
        </div>

        <!-- 3-Column Steampunk Lock Mechanism -->
        <div class="mechanism-grid">
          <!-- Left Column: GCF Dial + Linked Brass Gauges -->
          <div class="mech-col col-left">
            <div class="brass-panel gcf-panel" id="gcf-card">
              <div class="panel-header">
                <span class="panel-title">GCF RING</span>
                <span class="gcf-status" id="gcf-status">GCF = 1</span>
              </div>
              <div class="gcf-controls">
                <button type="button" class="step-btn" id="gcf-dec" aria-label="Decrease GCF">−</button>
                <div class="gcf-readout" id="gcf-val">1</div>
                <button type="button" class="step-btn" id="gcf-inc" aria-label="Increase GCF">+</button>
              </div>
            </div>

            <div class="brass-panel gauges-panel">
              <div class="gauge-row">
                <div class="gauge-info">
                  <span class="gauge-name">PRODUCT (a·c)</span>
                  <span class="gauge-target" id="prod-target">TARGET: 12</span>
                </div>
                <div class="gauge-meter">
                  <span class="gauge-num" id="prod-val">1</span>
                  <span class="led-dot" id="prod-led" aria-label="Product match indicator"></span>
                </div>
              </div>
              <div class="gauge-divider"></div>
              <div class="gauge-row">
                <div class="gauge-info">
                  <span class="gauge-name">SUM (b)</span>
                  <span class="gauge-target" id="sum-target">TARGET: 7</span>
                </div>
                <div class="gauge-meter">
                  <span class="gauge-num" id="sum-val">2</span>
                  <span class="led-dot" id="sum-led" aria-label="Sum match indicator"></span>
                </div>
              </div>
            </div>
          </div>

          <!-- Center Column: Linked Product-Sum Tumbler Wheels -->
          <div class="mech-col col-center">
            <div class="tumblers-row">
              <!-- Tumbler 1 -->
              <div class="tumbler-card" id="t1-card">
                <div class="tumbler-label">FACTOR 1</div>
                <button type="button" class="sign-toggle is-pos" id="t1-sign" aria-label="Toggle Factor 1 Sign">+</button>
                <div class="wheel-shell" id="t1-wheel" data-wheel="1">
                  <button type="button" class="wheel-arrow" id="t1-up" aria-label="Increase Factor 1">▲</button>
                  <div class="wheel-drum">
                    <div class="wheel-ghost" id="t1-prev">0</div>
                    <div class="wheel-active" id="t1-num">1</div>
                    <div class="wheel-ghost" id="t1-next">2</div>
                  </div>
                  <button type="button" class="wheel-arrow" id="t1-down" aria-label="Decrease Factor 1">▼</button>
                </div>
              </div>

              <div class="tumbler-link-icon" aria-hidden="true">× / +</div>

              <!-- Tumbler 2 -->
              <div class="tumbler-card" id="t2-card">
                <div class="tumbler-label">FACTOR 2</div>
                <button type="button" class="sign-toggle is-pos" id="t2-sign" aria-label="Toggle Factor 2 Sign">+</button>
                <div class="wheel-shell" id="t2-wheel" data-wheel="2">
                  <button type="button" class="wheel-arrow" id="t2-up" aria-label="Increase Factor 2">▲</button>
                  <div class="wheel-drum">
                    <div class="wheel-ghost" id="t2-prev">0</div>
                    <div class="wheel-active" id="t2-num">1</div>
                    <div class="wheel-ghost" id="t2-next">2</div>
                  </div>
                  <button type="button" class="wheel-arrow" id="t2-down" aria-label="Decrease Factor 2">▼</button>
                </div>
              </div>
            </div>

            <div class="factored-strip">
              <span class="factored-caption">BINOMIALS</span>
              <span class="factored-value" id="factored-preview">(x + 1)(x + 1)</span>
            </div>
          </div>

          <!-- Right Column: Automatic 2x2 Area-Grid & Verify Lever -->
          <div class="mech-col col-right">
            <div class="brass-panel grid-panel">
              <div class="panel-header">
                <span class="panel-title">2×2 AREA GRID</span>
                <span class="grid-sum-badge" id="grid-sum">x² + 2x + 1</span>
              </div>
              <div class="area-grid">
                <div class="ag-corner">×</div>
                <div class="ag-head" id="ag-top-1">x</div>
                <div class="ag-head" id="ag-top-2">+ 1</div>

                <div class="ag-head" id="ag-left-1">x</div>
                <div class="ag-cell" id="ag-tl">x²</div>
                <div class="ag-cell" id="ag-tr">x</div>

                <div class="ag-head" id="ag-left-2">+ 1</div>
                <div class="ag-cell" id="ag-bl">x</div>
                <div class="ag-cell" id="ag-br">1</div>
              </div>
            </div>

            <div class="verify-wrap">
              <button type="button" class="verify-btn" id="btn-verify">
                <span class="jam-bar-fill" id="jam-bar-fill"></span>
                <span class="verify-label" id="verify-label">VERIFY &amp; UNLOCK</span>
              </button>
              <div class="feedback-line" id="feedback-line">Dial factors matching Product (a·c) &amp; Sum (b)</div>
            </div>
          </div>
        </div>
      </main>

      <!-- Brief Unlock Celebration Banner (seen as doors slide open) -->
      <section class="unlock-banner hidden" id="unlock-banner">
        <div class="unlock-kicker">VAULT BOLTS RETRACTED</div>
        <div class="unlock-eq" id="unlock-eq">x² + 7x + 12 = (x + 3)(x + 4)</div>
        <div class="unlock-bonus" id="unlock-bonus">+250 PTS · CLEAN CRACK</div>
      </section>

      <!-- Victory / Grand Treasury Overlay -->
      <section class="title-overlay hidden" id="victory-overlay">
        <div class="title-plaque victory-plaque">
          <div class="rivet r-tl"></div><div class="rivet r-tr"></div>
          <div class="rivet r-bl"></div><div class="rivet r-br"></div>
          <div class="title-kicker">GRAND TREASURY OPENED</div>
          <h2 class="game-title victory-title">MASTER LOCKSMITH</h2>
          <p class="title-desc">
            You cracked every quadratic lock—from monic pairs to leading coefficients and GCF rings!
          </p>
          <div class="victory-stats">
            <div class="v-stat"><span class="v-label">SCORE</span><span class="v-num" id="v-score">0</span></div>
            <div class="v-stat"><span class="v-label">VAULTS</span><span class="v-num" id="v-vaults">8</span></div>
            <div class="v-stat"><span class="v-label">ACCURACY</span><span class="v-num" id="v-acc">100%</span></div>
            <div class="v-stat"><span class="v-label">BEST STREAK</span><span class="v-num" id="v-streak">8</span></div>
          </div>
          <div class="victory-buttons">
            <button type="button" class="primary-brass-btn" id="btn-endless">ENDLESS VAULTS</button>
            <button type="button" class="secondary-brass-btn" id="btn-replay">PLAY AGAIN</button>
          </div>
        </div>
      </section>
    `;

    // Cache refs
    const q = <T extends HTMLElement>(sel: string): T => {
      const el = this.root.querySelector<T>(sel);
      if (!el) throw new Error(`Missing DOM element: ${sel}`);
      return el;
    };

    this.titleOverlay = q('#title-overlay');
    this.hudBar = q('#vault-hud');
    this.consoleEl = q('#vault-console');
    this.unlockBanner = q('#unlock-banner');
    this.victoryOverlay = q('#victory-overlay');

    this.hudVaultText = q('#hud-vault-val');
    this.hudScoreText = q('#hud-score-val');
    this.hudStreakText = q('#hud-streak-val');
    this.muteBtn = q('#btn-mute');
    this.hintBtn = q('#btn-hint');

    this.plaqueTitle = q('#plaque-title');
    this.plaqueSubtitle = q('#plaque-subtitle');
    this.plaquePoly = q('#plaque-poly');
    this.plaqueReduced = q('#plaque-reduced');
    this.hintStrip = q('#hint-strip');

    this.gcfValueEl = q('#gcf-val');
    this.gcfStatusEl = q('#gcf-status');
    this.gcfCardEl = q('#gcf-card');

    this.prodGaugeVal = q('#prod-val');
    this.prodGaugeTarget = q('#prod-target');
    this.prodLed = q('#prod-led');
    this.sumGaugeVal = q('#sum-val');
    this.sumGaugeTarget = q('#sum-target');
    this.sumLed = q('#sum-led');

    this.t1CardEl = q('#t1-card');
    this.t2CardEl = q('#t2-card');
    this.t1SignBtn = q('#t1-sign');
    this.t2SignBtn = q('#t2-sign');
    this.t1NumEl = q('#t1-num');
    this.t2NumEl = q('#t2-num');
    this.t1PrevEl = q('#t1-prev');
    this.t1NextEl = q('#t1-next');
    this.t2PrevEl = q('#t2-prev');
    this.t2NextEl = q('#t2-next');

    this.factoredPreviewEl = q('#factored-preview');

    this.gridTop1 = q('#ag-top-1');
    this.gridTop2 = q('#ag-top-2');
    this.gridLeft1 = q('#ag-left-1');
    this.gridLeft2 = q('#ag-left-2');
    this.gridCellTL = q('#ag-tl');
    this.gridCellTR = q('#ag-tr');
    this.gridCellBL = q('#ag-bl');
    this.gridCellBR = q('#ag-br');
    this.gridSumEl = q('#grid-sum');

    this.verifyBtn = q('#btn-verify');
    this.verifyLabelEl = q('#verify-label');
    this.jamBarFill = q('#jam-bar-fill');
    this.feedbackEl = q('#feedback-line');

    this.unlockEquationEl = q('#unlock-eq');
    this.unlockBonusEl = q('#unlock-bonus');

    this.victoryScoreEl = q('#v-score');
    this.victoryVaultsEl = q('#v-vaults');
    this.victoryAccuracyEl = q('#v-acc');
    this.victoryStreakEl = q('#v-streak');
  }

  private bindEvents(): void {
    const on = (sel: string, evt: string, fn: (e: Event) => void) => {
      this.root.querySelector(sel)?.addEventListener(evt, fn);
    };

    on('#btn-start', 'click', () => this.startGame());
    on('#btn-replay', 'click', () => this.startGame());
    on('#btn-endless', 'click', () => this.continueEndless());

    on('#btn-mute', 'click', () => {
      this.callbacks.onAudioUnlock();
      const muted = this.callbacks.onToggleMute();
      this.muteBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
      if (!muted) vaultBus.emit('audio:sfx', 'ui_click');
    });

    on('#btn-hint', 'click', () => {
      this.callbacks.onAudioUnlock();
      vaultBus.emit('audio:sfx', 'ui_click');
      this.hintVisible = !this.hintVisible;
      this.render();
    });

    // GCF buttons
    on('#gcf-dec', 'click', () => this.stepGcf(-1));
    on('#gcf-inc', 'click', () => this.stepGcf(1));

    // Tumbler 1 controls
    on('#t1-sign', 'click', () => this.toggleSign(1));
    on('#t1-up', 'click', () => this.stepTumbler(1, 1));
    on('#t1-down', 'click', () => this.stepTumbler(1, -1));

    // Tumbler 2 controls
    on('#t2-sign', 'click', () => this.toggleSign(2));
    on('#t2-up', 'click', () => this.stepTumbler(2, 1));
    on('#t2-down', 'click', () => this.stepTumbler(2, -1));

    // Mouse wheel & vertical pointer drag on tumbler drums
    this.bindWheelGestures('#t1-wheel', 1);
    this.bindWheelGestures('#t2-wheel', 2);

    // Focus selection on cards
    this.gcfCardEl.addEventListener('pointerdown', () => {
      this.activeControl = 'gcf';
      this.renderActiveHighlight();
    });
    this.t1CardEl.addEventListener('pointerdown', () => {
      this.activeControl = 't1';
      this.renderActiveHighlight();
    });
    this.t2CardEl.addEventListener('pointerdown', () => {
      this.activeControl = 't2';
      this.renderActiveHighlight();
    });

    // Verify / Unlock
    on('#btn-verify', 'click', () => this.verify());
  }

  private bindWheelGestures(selector: string, which: 1 | 2): void {
    const el = this.root.querySelector<HTMLElement>(selector);
    if (!el) return;

    el.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        e.preventDefault();
        this.stepTumbler(which, e.deltaY < 0 ? 1 : -1);
      },
      { passive: false }
    );

    let dragging = false;
    let lastY = 0;
    const drum = el.querySelector<HTMLElement>('.wheel-drum');
    if (!drum) return;

    drum.addEventListener('pointerdown', (e: PointerEvent) => {
      dragging = true;
      lastY = e.clientY;
      drum.setPointerCapture(e.pointerId);
    });
    drum.addEventListener('pointermove', (e: PointerEvent) => {
      if (!dragging) return;
      const dy = lastY - e.clientY;
      if (Math.abs(dy) >= 18) {
        this.stepTumbler(which, dy > 0 ? 1 : -1);
        lastY = e.clientY;
      }
    });
    const endDrag = () => {
      dragging = false;
    };
    drum.addEventListener('pointerup', endDrag);
    drum.addEventListener('pointercancel', endDrag);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (this.screen === 'victory') {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.continueEndless();
      }
      return;
    }

    if (this.screen !== 'playing' || this.isPaused) return;

    if (e.key === 'm' || e.key === 'M') {
      const muted = this.callbacks.onToggleMute();
      this.muteBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.activeControl =
        this.activeControl === 't2' ? 't1' : this.activeControl === 't1' ? 'gcf' : 't2';
      this.renderActiveHighlight();
    } else if (e.key === 'ArrowRight' || e.key === 'Tab') {
      e.preventDefault();
      this.activeControl =
        this.activeControl === 'gcf' ? 't1' : this.activeControl === 't1' ? 't2' : 'gcf';
      this.renderActiveHighlight();
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      if (this.activeControl === 'gcf') this.stepGcf(1);
      else if (this.activeControl === 't1') this.stepTumbler(1, 1);
      else this.stepTumbler(2, 1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      if (this.activeControl === 'gcf') this.stepGcf(-1);
      else if (this.activeControl === 't1') this.stepTumbler(1, -1);
      else this.stepTumbler(2, -1);
    } else if (e.key === '+' || e.key === '=' || e.key === '-') {
      e.preventDefault();
      if (this.activeControl === 't1') this.toggleSign(1);
      else if (this.activeControl === 't2') this.toggleSign(2);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.verify();
    }
  }

  public startGame(): void {
    this.callbacks.onAudioUnlock();
    vaultBus.emit('audio:sfx', 'ui_click');
    this.screen = 'playing';
    this.levelIndex = 0;
    this.endlessMode = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.vaultsCracked = 0;
    this.attempts = 0;
    this.jams = 0;
    this.jamTimer = 0;
    this.unlockTimer = 0;
    this.resetDialsForCurrentLevel();
    vaultBus.emit('vault:close');
    this.render();
  }

  private continueEndless(): void {
    this.callbacks.onAudioUnlock();
    vaultBus.emit('audio:sfx', 'ui_click');
    this.endlessMode = true;
    this.screen = 'playing';
    this.levelIndex = Math.max(CURATED_LEVELS.length, this.levelIndex);
    this.jamTimer = 0;
    this.unlockTimer = 0;
    this.resetDialsForCurrentLevel();
    vaultBus.emit('vault:close');
    this.render();
  }

  private resetDialsForCurrentLevel(): void {
    this.gcf = 1;
    this.f1Sign = 1;
    this.f1Mag = 1;
    this.f2Sign = 1;
    this.f2Mag = 1;
    this.hintVisible = false;
    this.activeControl = 't1';
    this.feedbackMsg = 'Dial factors matching Product (a·c) & Sum (b)';
    this.feedbackKind = 'neutral';
  }

  public getCurrentLevel(): QuadraticLevel {
    return getLevel(this.levelIndex);
  }

  public getF1(): number {
    return this.f1Sign * this.f1Mag;
  }

  public getF2(): number {
    return this.f2Sign * this.f2Mag;
  }

  public getAnalysis(): FactorAnalysis {
    return analyzeVault(this.getCurrentLevel(), this.gcf, this.getF1(), this.getF2());
  }

  private isInputLocked(): boolean {
    return this.screen !== 'playing' || this.jamTimer > 0 || this.isPaused;
  }

  public stepGcf(delta: number): void {
    if (this.isInputLocked()) return;
    this.callbacks.onAudioUnlock();
    this.activeControl = 'gcf';
    const next = Math.max(1, Math.min(MAX_GCF, this.gcf + delta));
    if (next === this.gcf) return;
    this.gcf = next;
    vaultBus.emit('audio:sfx', 'gcf_lever', { rate: 0.94 + next * 0.025 });
    vaultBus.emit('gear:kick', delta > 0 ? 1 : -1, 1.15);
    navigator.vibrate?.(12);
    this.feedbackMsg = 'GCF ring adjusted — check the reduced quadratic';
    this.feedbackKind = 'neutral';
    this.render();
  }

  public stepTumbler(which: 1 | 2, delta: number): void {
    if (this.isInputLocked()) return;
    this.callbacks.onAudioUnlock();
    this.activeControl = which === 1 ? 't1' : 't2';
    if (which === 1) {
      const next = Math.max(0, Math.min(MAX_FACTOR_MAG, this.f1Mag + delta));
      if (next === this.f1Mag) return;
      this.f1Mag = next;
    } else {
      const next = Math.max(0, Math.min(MAX_FACTOR_MAG, this.f2Mag + delta));
      if (next === this.f2Mag) return;
      this.f2Mag = next;
    }
    vaultBus.emit('audio:sfx', 'tumbler_click', { rate: 0.95 + (which === 1 ? 0 : 0.08), jitter: 0.04 });
    vaultBus.emit('gear:kick', delta > 0 ? 1 : -1, 0.9);
    navigator.vibrate?.(10);
    this.render();
  }

  public toggleSign(which: 1 | 2): void {
    if (this.isInputLocked()) return;
    this.callbacks.onAudioUnlock();
    this.activeControl = which === 1 ? 't1' : 't2';
    if (which === 1) {
      this.f1Sign = this.f1Sign === 1 ? -1 : 1;
    } else {
      this.f2Sign = this.f2Sign === 1 ? -1 : 1;
    }
    vaultBus.emit('audio:sfx', 'sign_toggle', { rate: which === 1 ? 1.0 : 1.12 });
    vaultBus.emit('gear:kick', which === 1 ? 1 : -1, 0.65);
    navigator.vibrate?.(8);
    this.render();
  }

  /** Programmatic setter for deterministic tests / debugging */
  public setDial(gcf: number, f1: number, f2: number): void {
    this.gcf = Math.max(1, Math.min(MAX_GCF, Math.round(gcf)));
    this.f1Sign = f1 < 0 ? -1 : 1;
    this.f1Mag = Math.min(MAX_FACTOR_MAG, Math.abs(Math.round(f1)));
    this.f2Sign = f2 < 0 ? -1 : 1;
    this.f2Mag = Math.min(MAX_FACTOR_MAG, Math.abs(Math.round(f2)));
    this.render();
  }

  public verify(): boolean {
    if (this.isInputLocked()) return false;
    this.callbacks.onAudioUnlock();

    const level = this.getCurrentLevel();
    const analysis = this.getAnalysis();
    this.attempts += 1;

    if (analysis.isCompleteSolution) {
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.vaultsCracked += 1;
      const bonus = 200 + this.streak * 50 + (analysis.trueGcf > 1 ? 100 : 0) + (analysis.reducedA > 1 ? 75 : 0);
      this.score += bonus;
      this.callbacks.onSaveProgress(this.score, this.vaultsCracked, this.bestStreak);

      this.screen = 'unlocking';
      this.unlockTimer = 2.3;

      const origPoly = formatPolynomial(level.A, level.B, level.C);
      this.unlockEquationEl.textContent = `${origPoly} = ${analysis.areaGrid.factoredDisplay}`;
      this.unlockBonusEl.textContent = `+${bonus} PTS · STREAK ×${this.streak}`;

      vaultBus.emit('audio:sfx', 'bolt_retract', { volume: 0.9 });
      setTimeout(() => {
        vaultBus.emit('audio:sfx', 'steam_unlock', { volume: 0.9 });
      }, 210);
      vaultBus.emit('vault:unlock');
      navigator.vibrate?.([18, 40, 28]);

      this.render();
      return true;
    }

    // Incorrect -> Gear Jam (3 seconds)
    this.streak = 0;
    this.jams += 1;
    this.jamTimer = JAM_DURATION_SEC;

    if (!analysis.gcfDividesAll) {
      this.feedbackMsg = `GEAR JAM! ${this.gcf} does not divide all terms cleanly.`;
    } else if (!analysis.gcfComplete) {
      this.feedbackMsg = `GEAR JAM! Pull out the full leading GCF first!`;
    } else if (!analysis.productMatches && !analysis.sumMatches) {
      this.feedbackMsg = `GEAR JAM! Check both Product (${analysis.targetProduct}) and Sum (${analysis.targetSum}).`;
    } else if (!analysis.productMatches) {
      this.feedbackMsg = `GEAR JAM! Sum matches, but Product needs to be ${analysis.targetProduct}.`;
    } else {
      this.feedbackMsg = `GEAR JAM! Product matches, but Sum needs to be ${analysis.targetSum} — check your signs!`;
    }
    this.feedbackKind = 'error';

    vaultBus.emit('audio:sfx', 'gear_jam', { volume: 0.92 });
    vaultBus.emit('gear:jam', JAM_DURATION_SEC);
    navigator.vibrate?.([35, 30, 35]);

    this.render();
    return false;
  }

  public nextVault(): void {
    this.levelIndex += 1;
    if (!this.endlessMode && this.levelIndex >= CURATED_LEVELS.length) {
      this.screen = 'victory';
      vaultBus.emit('vault:victory');
      this.render();
      return;
    }
    this.screen = 'playing';
    this.resetDialsForCurrentLevel();
    vaultBus.emit('vault:close');
    this.render();
  }

  public step(dt: number): void {
    if (this.isPaused) return;
    const safeDt = Math.min(Math.max(dt, 0), 0.1);

    if (this.jamTimer > 0) {
      this.jamTimer = Math.max(0, this.jamTimer - safeDt);
      this.updateJamVisuals();
      if (this.jamTimer === 0) {
        vaultBus.emit('gear:clearJam');
        this.feedbackMsg = 'Gears cleared — spin tumblers and verify again.';
        this.feedbackKind = 'neutral';
        this.render();
      }
    }

    if (this.screen === 'unlocking' && this.unlockTimer > 0) {
      this.unlockTimer = Math.max(0, this.unlockTimer - safeDt);
      if (this.unlockTimer === 0) {
        this.nextVault();
      }
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public getStateSnapshot(): GameStateSnapshot {
    const analysis = this.getAnalysis();
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      totalCuratedLevels: CURATED_LEVELS.length,
      vaultNumber: this.levelIndex + 1,
      gcf: this.gcf,
      f1: this.getF1(),
      f2: this.getF2(),
      jamTimer: Number(this.jamTimer.toFixed(2)),
      streak: this.streak,
      vaultsCracked: this.vaultsCracked,
      attempts: this.attempts,
      jams: this.jams,
      isSolved: analysis.isCompleteSolution,
      player: {
        activeControl: this.activeControl,
        isJammed: this.jamTimer > 0,
      },
    };
  }

  private updateJamVisuals(): void {
    const jammed = this.jamTimer > 0;
    this.consoleEl.classList.toggle('is-jammed', jammed);
    this.verifyBtn.disabled = jammed;
    if (jammed) {
      const pct = Math.max(0, Math.min(100, (this.jamTimer / JAM_DURATION_SEC) * 100));
      this.jamBarFill.style.width = `${pct.toFixed(1)}%`;
      this.verifyLabelEl.textContent = `GEAR JAMMED · ${this.jamTimer.toFixed(1)}s`;
    } else {
      this.jamBarFill.style.width = '0%';
      this.verifyLabelEl.textContent = 'VERIFY & UNLOCK';
    }
  }

  private renderActiveHighlight(): void {
    this.gcfCardEl.classList.toggle('is-focused', this.activeControl === 'gcf');
    this.t1CardEl.classList.toggle('is-focused', this.activeControl === 't1');
    this.t2CardEl.classList.toggle('is-focused', this.activeControl === 't2');
  }

  private render(): void {
    // Visibility of screens
    this.titleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.hudBar.classList.toggle('hidden', this.screen === 'title');
    this.consoleEl.classList.toggle('hidden', this.screen !== 'playing');
    this.unlockBanner.classList.toggle('hidden', this.screen !== 'unlocking');
    this.victoryOverlay.classList.toggle('hidden', this.screen !== 'victory');

    // Sync mute text
    this.muteBtn.textContent = this.callbacks.isMuted() ? 'SFX OFF' : 'SFX ON';

    // HUD stats
    const totalStr = this.endlessMode ? '∞' : `${CURATED_LEVELS.length}`;
    this.hudVaultText.textContent = `${this.levelIndex + 1} / ${totalStr}`;
    this.hudScoreText.textContent = `${this.score}`;
    this.hudStreakText.textContent = `${this.streak}`;

    if (this.screen === 'victory') {
      const acc = this.attempts > 0 ? Math.round((this.vaultsCracked / this.attempts) * 100) : 100;
      this.victoryScoreEl.textContent = `${this.score}`;
      this.victoryVaultsEl.textContent = `${this.vaultsCracked}`;
      this.victoryAccuracyEl.textContent = `${acc}%`;
      this.victoryStreakEl.textContent = `${this.bestStreak}`;
      return;
    }

    const level = this.getCurrentLevel();
    const analysis = this.getAnalysis();

    // Polynomial plaque
    this.plaqueTitle.textContent = level.title;
    this.plaqueSubtitle.textContent = level.subtitle;
    this.plaquePoly.textContent = formatPolynomial(level.A, level.B, level.C);

    if (this.gcf > 1 && analysis.gcfDividesAll) {
      this.plaqueReduced.classList.remove('hidden');
      this.plaqueReduced.textContent = `= ${this.gcf}(${formatPolynomial(
        analysis.reducedA,
        analysis.reducedB,
        analysis.reducedC
      )})`;
    } else {
      this.plaqueReduced.classList.add('hidden');
    }

    this.hintStrip.classList.toggle('hidden', !this.hintVisible);
    this.hintStrip.textContent = level.hint;
    this.hintBtn.classList.toggle('is-active', this.hintVisible);

    // GCF Ring
    this.gcfValueEl.textContent = `${this.gcf}`;
    this.gcfStatusEl.classList.remove('status-ok', 'status-warn', 'status-err');
    if (!analysis.gcfDividesAll) {
      this.gcfStatusEl.textContent = 'NOT A FACTOR';
      this.gcfStatusEl.classList.add('status-err');
    } else if (analysis.gcfComplete && analysis.trueGcf > 1) {
      this.gcfStatusEl.textContent = 'GCF PULLED ✓';
      this.gcfStatusEl.classList.add('status-ok');
    } else if (analysis.trueGcf > 1) {
      this.gcfStatusEl.textContent = 'PULL GCF FIRST';
      this.gcfStatusEl.classList.add('status-warn');
    } else {
      this.gcfStatusEl.textContent = 'NO GCF (>1)';
      this.gcfStatusEl.classList.add('status-ok');
    }

    // Linked Product & Sum Gauges
    this.prodGaugeTarget.textContent = `TARGET: ${analysis.targetProduct}`;
    this.prodGaugeVal.textContent = `${analysis.currentProduct}`;
    this.prodLed.classList.toggle('is-lit', analysis.productMatches);
    this.prodGaugeVal.classList.toggle('is-match', analysis.productMatches);

    this.sumGaugeTarget.textContent = `TARGET: ${analysis.targetSum}`;
    this.sumGaugeVal.textContent = `${analysis.currentSum}`;
    this.sumLed.classList.toggle('is-lit', analysis.sumMatches);
    this.sumGaugeVal.classList.toggle('is-match', analysis.sumMatches);

    // Tumbler 1 & 2
    this.t1SignBtn.textContent = this.f1Sign > 0 ? '+' : '−';
    this.t1SignBtn.classList.toggle('is-pos', this.f1Sign > 0);
    this.t1SignBtn.classList.toggle('is-neg', this.f1Sign < 0);
    this.t1PrevEl.textContent = `${Math.max(0, this.f1Mag - 1)}`;
    this.t1NumEl.textContent = `${this.f1Mag}`;
    this.t1NextEl.textContent = `${Math.min(MAX_FACTOR_MAG, this.f1Mag + 1)}`;

    this.t2SignBtn.textContent = this.f2Sign > 0 ? '+' : '−';
    this.t2SignBtn.classList.toggle('is-pos', this.f2Sign > 0);
    this.t2SignBtn.classList.toggle('is-neg', this.f2Sign < 0);
    this.t2PrevEl.textContent = `${Math.max(0, this.f2Mag - 1)}`;
    this.t2NumEl.textContent = `${this.f2Mag}`;
    this.t2NextEl.textContent = `${Math.min(MAX_FACTOR_MAG, this.f2Mag + 1)}`;

    // Factored Binomial Preview
    this.factoredPreviewEl.textContent = analysis.areaGrid.factoredDisplay;
    this.factoredPreviewEl.classList.toggle('is-ready', analysis.isCompleteSolution);

    // 2x2 Area-Grid
    const ag = analysis.areaGrid;
    this.gridTop1.textContent = ag.topHeaders[0];
    this.gridTop2.textContent = ag.topHeaders[1];
    this.gridLeft1.textContent = ag.leftHeaders[0];
    this.gridLeft2.textContent = ag.leftHeaders[1];

    this.gridCellTL.textContent = ag.tl;
    this.gridCellTR.textContent = ag.tr;
    this.gridCellBL.textContent = ag.bl;
    this.gridCellBR.textContent = ag.br;

    this.gridCellTL.classList.toggle('cell-ok', ag.tlOk && ag.gridMatchesReduced);
    this.gridCellTR.classList.toggle('cell-ok', ag.trOk);
    this.gridCellBL.classList.toggle('cell-ok', ag.blOk);
    this.gridCellBR.classList.toggle('cell-ok', ag.brOk);
    this.gridCellBR.classList.toggle('cell-err', !ag.brOk);

    this.gridSumEl.textContent = ag.sumText;
    this.gridSumEl.classList.toggle('is-match', ag.gridMatchesReduced && analysis.gcfComplete);

    // Verify button readiness highlight
    this.verifyBtn.classList.toggle('is-ready', analysis.isCompleteSolution && this.jamTimer <= 0);
    this.updateJamVisuals();

    // Feedback line
    this.feedbackEl.textContent = this.feedbackMsg;
    this.feedbackEl.classList.remove('fb-error', 'fb-success');
    if (this.feedbackKind === 'error') this.feedbackEl.classList.add('fb-error');
    else if (this.feedbackKind === 'success') this.feedbackEl.classList.add('fb-success');

    this.renderActiveHighlight();
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownBound);
  }
}
