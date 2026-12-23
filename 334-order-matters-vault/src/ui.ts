import { buildPascalRows, gcd } from './puzzles';
import type { SoundManager } from './sound';
import type { AuditCase, GameScreenState, OrderChoice } from './types';
import type { VaultScene } from './VaultScene';

export interface UIHooks {
  onStartAudit: () => void;
  onNewAudit: () => void;
  onCaseSolved: (points: number) => void;
  onAttemptFailed: (penaltySeconds: number) => void;
  onDrawerToggled: (open: boolean) => void;
}

const PASCAL_FULL = buildPascalRows(7);

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export class VaultUI {
  private sound: SoundManager;
  private scene: VaultScene;
  private hooks: UIHooks;

  // Root overlays
  private titleOverlay: HTMLElement;
  private hudBar: HTMLElement;
  private workspace: HTMLElement;
  private reportOverlay: HTMLElement;
  private drawerEl: HTMLElement;
  private drawerBackdrop: HTMLElement;

  // HUD elements
  private hudCaseEl: HTMLElement;
  private hudScoreEl: HTMLElement;
  private hudTimerEl: HTMLElement;
  private hudStatusEl: HTMLElement;
  private btnMute: HTMLButtonElement;
  private btnFormula: HTMLButtonElement;

  // Workspace left stage
  private stageCatEl: HTMLElement;
  private stageTitleEl: HTMLElement;
  private stagePromptEl: HTMLElement;
  private stageVisualEl: HTMLElement;
  private feedbackEl: HTMLElement;

  // Workspace right console
  private orderSectionEl: HTMLElement;
  private btnOrderNpr: HTMLButtonElement;
  private btnOrderNcr: HTMLButtonElement;
  private paramSectionEl: HTMLElement;
  private paramNValEl: HTMLElement;
  private paramRValEl: HTMLElement;
  private readoutSingleEl: HTMLElement;
  private readoutValueEl: HTMLElement;
  private readoutFractionEl: HTMLElement;
  private fracNumEl: HTMLElement;
  private fracDenEl: HTMLElement;
  private btnVerify: HTMLButtonElement;
  private keypadEl: HTMLElement;

  // Drawer interactive Pascal
  private drawerPascalEl: HTMLElement;
  private drawerPascalNoteEl: HTMLElement;

  // Report elements
  private reportGradeEl: HTMLElement;
  private reportScoreEl: HTMLElement;
  private reportAccEl: HTMLElement;
  private reportTimeEl: HTMLElement;
  private reportLockdownsEl: HTMLElement;
  private reportSummaryEl: HTMLElement;

  // Live case state
  private currentCase: AuditCase | null = null;
  private orderChoice: OrderChoice = null;
  private nValue = 6;
  private rValue = 3;
  private inputBuffer = '';
  private fracNum = '';
  private fracDen = '';
  private activeFracPart: 'num' | 'den' = 'num';
  private filterConditionB = true;
  private lockedOut = false;
  private solvedTransition = false;
  private scrambleIntervalAccum = 0;
  private drawerOpen = false;
  private isCoarsePointer = false;

  constructor(sound: SoundManager, scene: VaultScene, hooks: UIHooks) {
    this.sound = sound;
    this.scene = scene;
    this.hooks = hooks;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.titleOverlay = this.mustGet('title-overlay');
    this.hudBar = this.mustGet('hud-bar');
    this.workspace = this.mustGet('workspace');
    this.reportOverlay = this.mustGet('report-overlay');
    this.drawerEl = this.mustGet('formula-drawer');
    this.drawerBackdrop = this.mustGet('drawer-backdrop');

    this.hudCaseEl = this.mustGet('hud-case');
    this.hudScoreEl = this.mustGet('hud-score');
    this.hudTimerEl = this.mustGet('hud-timer');
    this.hudStatusEl = this.mustGet('hud-status');
    this.btnMute = this.mustGet('btn-mute') as HTMLButtonElement;
    this.btnFormula = this.mustGet('btn-formula') as HTMLButtonElement;

    this.stageCatEl = this.mustGet('stage-category');
    this.stageTitleEl = this.mustGet('stage-title');
    this.stagePromptEl = this.mustGet('stage-prompt');
    this.stageVisualEl = this.mustGet('stage-visual');
    this.feedbackEl = this.mustGet('stage-feedback');

    this.orderSectionEl = this.mustGet('order-section');
    this.btnOrderNpr = this.mustGet('btn-order-npr') as HTMLButtonElement;
    this.btnOrderNcr = this.mustGet('btn-order-ncr') as HTMLButtonElement;
    this.paramSectionEl = this.mustGet('param-section');
    this.paramNValEl = this.mustGet('param-n-val');
    this.paramRValEl = this.mustGet('param-r-val');
    this.readoutSingleEl = this.mustGet('readout-single');
    this.readoutValueEl = this.mustGet('readout-value');
    this.readoutFractionEl = this.mustGet('readout-fraction');
    this.fracNumEl = this.mustGet('frac-num');
    this.fracDenEl = this.mustGet('frac-den');
    this.btnVerify = this.mustGet('btn-verify') as HTMLButtonElement;
    this.keypadEl = this.mustGet('brass-keypad');

    this.drawerPascalEl = this.mustGet('drawer-pascal');
    this.drawerPascalNoteEl = this.mustGet('drawer-pascal-note');

    this.reportGradeEl = this.mustGet('report-grade');
    this.reportScoreEl = this.mustGet('report-score');
    this.reportAccEl = this.mustGet('report-accuracy');
    this.reportTimeEl = this.mustGet('report-time');
    this.reportLockdownsEl = this.mustGet('report-lockdowns');
    this.reportSummaryEl = this.mustGet('report-summary');

    this.bindEvents();
    this.renderDrawerPascal();
    this.updateMuteButton();

    const hintEl = document.getElementById('title-controls-hint');
    if (hintEl) {
      hintEl.textContent = this.isCoarsePointer
        ? 'Tap controls & brass keypad to audit each vault'
        : 'Click or type digits · P/C toggle order · F for Formula Drawer';
    }
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required UI element #${id}`);
    return el;
  }

  private bindEvents(): void {
    const startBtn = this.mustGet('btn-start-audit');
    startBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playSfx('tumbler');
      this.hooks.onStartAudit();
    });

    const newAuditBtn = this.mustGet('btn-new-audit');
    newAuditBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playSfx('tumbler');
      this.hooks.onNewAudit();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    this.btnFormula.addEventListener('click', () => {
      this.sound.playSfx('click');
      this.setDrawerOpen(!this.drawerOpen);
    });

    const closeDrawerBtn = this.mustGet('btn-close-drawer');
    closeDrawerBtn.addEventListener('click', () => {
      this.sound.playSfx('click');
      this.setDrawerOpen(false);
    });
    this.drawerBackdrop.addEventListener('click', () => {
      this.setDrawerOpen(false);
    });

    this.btnOrderNpr.addEventListener('click', () => this.selectOrder('npr'));
    this.btnOrderNcr.addEventListener('click', () => this.selectOrder('ncr'));

    this.mustGet('btn-n-dec').addEventListener('click', () => this.adjustParam('n', -1));
    this.mustGet('btn-n-inc').addEventListener('click', () => this.adjustParam('n', 1));
    this.mustGet('btn-r-dec').addEventListener('click', () => this.adjustParam('r', -1));
    this.mustGet('btn-r-inc').addEventListener('click', () => this.adjustParam('r', 1));

    this.fracNumEl.addEventListener('click', () => {
      if (this.lockedOut || this.solvedTransition) return;
      this.sound.playSfx('click', { rate: 1.1 });
      this.activeFracPart = 'num';
      this.updateReadoutDisplay();
    });

    this.fracDenEl.addEventListener('click', () => {
      if (this.lockedOut || this.solvedTransition) return;
      this.sound.playSfx('click', { rate: 0.95 });
      this.activeFracPart = 'den';
      this.updateReadoutDisplay();
    });

    this.keypadEl.addEventListener('click', (ev) => {
      const btn = (ev.target as HTMLElement).closest('button[data-key]') as HTMLButtonElement | null;
      if (!btn) return;
      const key = btn.dataset.key;
      if (key) this.handleKeypadInput(key);
    });

    this.btnVerify.addEventListener('click', () => this.submitCurrentAnswer());

    window.addEventListener('keydown', (ev) => this.handleKeyDown(ev));
  }

  private handleKeyDown(ev: KeyboardEvent): void {
    // Allow Enter/Space on title or gameover screen
    if (!this.titleOverlay.classList.contains('hidden')) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.sound.unlockAndStartBgm();
        this.sound.playSfx('tumbler');
        this.hooks.onStartAudit();
      }
      return;
    }

    if (!this.reportOverlay.classList.contains('hidden')) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.sound.unlockAndStartBgm();
        this.sound.playSfx('tumbler');
        this.hooks.onNewAudit();
      }
      return;
    }

    if (ev.key === 'f' || ev.key === 'F' || ev.key === '?') {
      ev.preventDefault();
      this.sound.playSfx('click');
      this.setDrawerOpen(!this.drawerOpen);
      return;
    }

    if (ev.key === 'Escape' && this.drawerOpen) {
      ev.preventDefault();
      this.setDrawerOpen(false);
      return;
    }

    if (ev.key === 'm' || ev.key === 'M') {
      this.sound.toggleMute();
      this.updateMuteButton();
      return;
    }

    if (this.lockedOut || this.solvedTransition || !this.currentCase) return;

    if (ev.key >= '0' && ev.key <= '9') {
      ev.preventDefault();
      this.handleKeypadInput(ev.key);
    } else if (ev.key === 'Backspace') {
      ev.preventDefault();
      this.handleKeypadInput('back');
    } else if (ev.key === 'Delete') {
      ev.preventDefault();
      this.handleKeypadInput('clear');
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      this.submitCurrentAnswer();
    } else if (
      (ev.key === 'p' || ev.key === 'P') &&
      (this.currentCase.type === 'npr' || this.currentCase.type === 'ncr')
    ) {
      ev.preventDefault();
      this.selectOrder('npr');
    } else if (
      (ev.key === 'c' || ev.key === 'C') &&
      (this.currentCase.type === 'npr' || this.currentCase.type === 'ncr')
    ) {
      ev.preventDefault();
      this.selectOrder('ncr');
    } else if ((ev.key === '/' || ev.key === 'Tab') && this.currentCase.type === 'conditional') {
      ev.preventDefault();
      this.activeFracPart = this.activeFracPart === 'num' ? 'den' : 'num';
      this.sound.playSfx('click');
      this.updateReadoutDisplay();
    }
  }

  setDrawerOpen(open: boolean): void {
    this.drawerOpen = open;
    this.drawerEl.classList.toggle('open', open);
    this.drawerBackdrop.classList.toggle('open', open);
    this.btnFormula.classList.toggle('active', open);
    this.hooks.onDrawerToggled(open);
    this.renderDrawerPascal();
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.btnMute.textContent = muted ? 'MUTED' : 'AUDIO';
    this.btnMute.classList.toggle('muted', muted);
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudBar.classList.add('hidden');
    this.workspace.classList.add('hidden');
    this.reportOverlay.classList.add('hidden');
    this.setDrawerOpen(false);
  }

  showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.workspace.classList.remove('hidden');
    this.reportOverlay.classList.add('hidden');
  }

  showReport(state: GameScreenState): void {
    this.titleOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.workspace.classList.add('hidden');
    this.reportOverlay.classList.remove('hidden');
    this.setDrawerOpen(false);

    const acc = state.accuracy;
    let grade = 'C';
    let summary = 'Audit complete. Review order-matters rules and conditional narrowing to avoid lockdowns.';
    if (acc >= 95 && state.lockdowns === 0) {
      grade = 'S';
      summary = 'Flawless security audit! Every vault lock, bracket node, and passcard space calibrated with zero lockdowns.';
    } else if (acc >= 80) {
      grade = 'A';
      summary = 'Strong audit clearance. Minimal security over-provisioning across permutations, combinations, and probability.';
    } else if (acc >= 60) {
      grade = 'B';
      summary = 'Solid museum certification. Double-check whether order changes the outcome before locking the tumblers.';
    }

    this.reportGradeEl.textContent = grade;
    this.reportScoreEl.textContent = String(state.score);
    this.reportAccEl.textContent = `${acc}%`;
    this.reportTimeEl.textContent =
      state.penaltySeconds > 0
        ? `${formatClock(state.elapsedSeconds + state.penaltySeconds)} (+${state.penaltySeconds}s pen.)`
        : formatClock(state.elapsedSeconds);
    this.reportLockdownsEl.textContent = String(state.lockdowns);
    this.reportSummaryEl.textContent = summary;
  }

  loadCase(auditCase: AuditCase): void {
    this.currentCase = auditCase;
    this.orderChoice = null;
    this.nValue = auditCase.n ?? 6;
    this.rValue = auditCase.r ?? 3;
    this.inputBuffer = '';
    this.fracNum = '';
    this.fracDen = '';
    this.activeFracPart = 'num';
    this.filterConditionB = true;
    this.lockedOut = false;
    this.solvedTransition = false;

    this.stageCatEl.textContent = auditCase.categoryLabel;
    this.stageTitleEl.textContent = auditCase.title;
    this.stagePromptEl.textContent = auditCase.prompt;
    this.setFeedback('neutral', this.getDefaultPromptHint(auditCase));

    const isOrderCase = auditCase.type === 'npr' || auditCase.type === 'ncr';
    const isConditional = auditCase.type === 'conditional';

    this.orderSectionEl.classList.toggle('hidden', !isOrderCase);
    this.paramSectionEl.classList.toggle('hidden', !isOrderCase);
    this.readoutSingleEl.classList.toggle('hidden', isConditional);
    this.readoutFractionEl.classList.toggle('hidden', !isConditional);

    this.btnOrderNpr.classList.remove('selected');
    this.btnOrderNcr.classList.remove('selected');
    this.paramNValEl.textContent = String(this.nValue);
    this.paramRValEl.textContent = String(this.rValue);

    this.updateReadoutDisplay();
    this.renderStageVisual();
    this.renderDrawerPascal();
    this.setControlsDisabled(false);
  }

  private getDefaultPromptHint(auditCase: AuditCase): string {
    if (auditCase.type === 'npr' || auditCase.type === 'ncr') {
      return 'Step 1: Choose whether order matters (nPr vs nCr). Step 2: Enter the exact count.';
    }
    if (auditCase.type === 'binomial') {
      return 'Use Pascal’s Triangle (sum the two highlighted entries above) or C(n, k) to find the coefficient.';
    }
    return 'Narrow the sample space to Condition B, then enter P(A | B) as a simplified fraction.';
  }

  getPlayerInputSnapshot(): {
    orderChoice: OrderChoice;
    nValue: number;
    rValue: number;
    inputBuffer: string;
  } {
    return {
      orderChoice: this.orderChoice,
      nValue: this.nValue,
      rValue: this.rValue,
      inputBuffer:
        this.currentCase?.type === 'conditional'
          ? `${this.fracNum}/${this.fracDen}`
          : this.inputBuffer,
    };
  }

  private selectOrder(choice: 'npr' | 'ncr'): void {
    if (this.lockedOut || this.solvedTransition) return;
    this.sound.playSfx('toggle');
    this.scene.triggerDialTurn(choice === 'npr' ? 1 : -1);
    this.orderChoice = choice;
    this.btnOrderNpr.classList.toggle('selected', choice === 'npr');
    this.btnOrderNcr.classList.toggle('selected', choice === 'ncr');
    this.renderStageVisual();
  }

  private adjustParam(which: 'n' | 'r', delta: number): void {
    if (this.lockedOut || this.solvedTransition) return;
    this.sound.playSfx('gear', { rate: delta > 0 ? 1.05 : 0.92 });
    this.scene.triggerDialTurn(delta);
    if (which === 'n') {
      this.nValue = Math.max(2, Math.min(9, this.nValue + delta));
      if (this.rValue > this.nValue) this.rValue = this.nValue;
    } else {
      this.rValue = Math.max(1, Math.min(this.nValue, this.rValue + delta));
    }
    this.paramNValEl.textContent = String(this.nValue);
    this.paramRValEl.textContent = String(this.rValue);
    this.renderStageVisual();
  }

  private handleKeypadInput(key: string): void {
    if (this.lockedOut || this.solvedTransition || !this.currentCase) return;

    this.sound.playSfx('click', { jitter: 0.06 });
    this.scene.triggerDialTurn(key === 'back' || key === 'clear' ? -0.5 : 0.5);

    if (this.currentCase.type === 'conditional') {
      if (key === 'clear') {
        this.fracNum = '';
        this.fracDen = '';
        this.activeFracPart = 'num';
      } else if (key === 'back') {
        if (this.activeFracPart === 'num') {
          this.fracNum = this.fracNum.slice(0, -1);
        } else if (this.fracDen.length > 0) {
          this.fracDen = this.fracDen.slice(0, -1);
        } else {
          this.activeFracPart = 'num';
        }
      } else if (key === '/') {
        this.activeFracPart = this.activeFracPart === 'num' ? 'den' : 'num';
      } else {
        if (this.activeFracPart === 'num' && this.fracNum.length < 2) {
          this.fracNum += key;
        } else if (this.activeFracPart === 'den' && this.fracDen.length < 2) {
          this.fracDen += key;
        }
      }
      this.updateReadoutDisplay();
      return;
    }

    if (key === 'clear') {
      this.inputBuffer = '';
    } else if (key === 'back') {
      this.inputBuffer = this.inputBuffer.slice(0, -1);
    } else if (key >= '0' && key <= '9' && this.inputBuffer.length < 5) {
      this.inputBuffer += key;
    }

    this.updateReadoutDisplay();
    if (this.currentCase.type === 'binomial') {
      this.renderStageVisual();
    }
  }

  private updateReadoutDisplay(): void {
    if (this.currentCase?.type === 'conditional') {
      this.fracNumEl.textContent = this.fracNum || '?';
      this.fracDenEl.textContent = this.fracDen || '?';
      this.fracNumEl.classList.toggle('active-slot', this.activeFracPart === 'num');
      this.fracDenEl.classList.toggle('active-slot', this.activeFracPart === 'den');
    } else {
      this.readoutValueEl.textContent = this.inputBuffer || '—';
    }
  }

  private setFeedback(kind: 'neutral' | 'success' | 'error' | 'warn', text: string): void {
    this.feedbackEl.className = `stage-feedback ${kind}`;
    this.feedbackEl.textContent = text;
  }

  private setControlsDisabled(disabled: boolean): void {
    this.btnVerify.disabled = disabled;
    this.btnOrderNpr.disabled = disabled;
    this.btnOrderNcr.disabled = disabled;
    const keys = this.keypadEl.querySelectorAll('button');
    keys.forEach((b) => {
      (b as HTMLButtonElement).disabled = disabled;
    });
  }

  submitCurrentAnswer(): void {
    if (this.lockedOut || this.solvedTransition || !this.currentCase) return;
    const c = this.currentCase;

    // 1. Order-Matters / nPr / nCr validation
    if (c.type === 'npr' || c.type === 'ncr') {
      if (!this.orderChoice) {
        this.sound.playSfx('click', { rate: 0.7 });
        this.setFeedback('warn', 'Select ORDER MATTERS (nPr) or ORDER DOESN’T MATTER (nCr) first.');
        return;
      }
      if (!this.inputBuffer) {
        this.sound.playSfx('click', { rate: 0.7 });
        this.setFeedback('warn', 'Enter the calculated passcode/committee count on the keypad.');
        return;
      }

      const entered = parseInt(this.inputBuffer, 10);
      if (this.orderChoice !== c.expectedOrder) {
        this.triggerLockdownUI(c.orderWrongHint || 'Wrong arrangement mode! Re-evaluate if order matters.');
        return;
      }
      if (entered !== c.expectedValue) {
        this.triggerLockdownUI(c.valueWrongHint);
        return;
      }

      this.triggerSolveUI(c.successNote);
      return;
    }

    // 2. Binomial / Pascal validation
    if (c.type === 'binomial') {
      if (!this.inputBuffer) {
        this.sound.playSfx('click', { rate: 0.7 });
        this.setFeedback('warn', 'Enter the missing Pascal / Binomial coefficient.');
        return;
      }
      const entered = parseInt(this.inputBuffer, 10);
      if (entered !== c.expectedValue) {
        this.triggerLockdownUI(c.valueWrongHint);
        return;
      }
      this.triggerSolveUI(c.successNote);
      return;
    }

    // 3. Conditional Probability validation
    if (c.type === 'conditional') {
      const num = parseInt(this.fracNum, 10);
      const den = parseInt(this.fracDen, 10);
      if (!this.fracNum || !this.fracDen || Number.isNaN(num) || Number.isNaN(den) || den === 0) {
        this.sound.playSfx('click', { rate: 0.7 });
        this.setFeedback('warn', 'Enter both numerator and non-zero denominator for P(A | B).');
        return;
      }

      const expNum = c.expectedNum ?? 1;
      const expDen = c.expectedDen ?? 1;

      if (num === expNum && den === expDen) {
        this.triggerSolveUI(c.successNote);
        return;
      }

      // Check if mathematically equivalent but unsimplified
      if (num * expDen === expNum * den && gcd(num, den) > 1) {
        this.sound.playSfx('click', { rate: 0.8 });
        this.setFeedback('warn', `${num}/${den} is equivalent—simplify to lowest terms (divide by ${gcd(num, den)})!`);
        return;
      }

      this.triggerLockdownUI(c.valueWrongHint);
    }
  }

  private triggerSolveUI(note: string): void {
    this.solvedTransition = true;
    this.setControlsDisabled(true);
    this.sound.playSfx('tumbler');
    this.scene.triggerTumblerSnap();
    this.setFeedback('success', `VERIFIED — ${note}`);
    navigator.vibrate?.(18);
    this.hooks.onCaseSolved(150);
  }

  private triggerLockdownUI(hint: string): void {
    this.lockedOut = true;
    this.setControlsDisabled(true);
    this.sound.playSfx('lockdown');
    this.scene.triggerLockdown(3.0);
    this.workspace.classList.add('lockdown-active');
    this.setFeedback('error', `LOCKDOWN (+10s): ${hint}`);
    navigator.vibrate?.([35, 30, 35]);
    this.hooks.onAttemptFailed(10);
  }

  updateHudAndLockdown(state: GameScreenState, dt: number): void {
    this.hudCaseEl.textContent = `CASE ${Math.min(state.caseIndex + 1, state.totalCases)}/${state.totalCases}`;
    this.hudScoreEl.textContent = `SCORE ${state.score} · ${state.accuracy}%`;
    this.hudTimerEl.textContent = formatClock(state.elapsedSeconds + state.penaltySeconds);

    if (state.lockdownRemaining > 0) {
      this.hudStatusEl.textContent = `LOCKDOWN ${state.lockdownRemaining.toFixed(1)}s`;
      this.hudStatusEl.className = 'hud-pill status-lockdown';

      // Scramble readout digits visually during lockdown
      this.scrambleIntervalAccum += dt;
      if (this.scrambleIntervalAccum >= 0.075) {
        this.scrambleIntervalAccum = 0;
        const rnd = Math.floor(100 + Math.random() * 899);
        if (this.currentCase?.type === 'conditional') {
          this.fracNumEl.textContent = String(Math.floor(1 + Math.random() * 9));
          this.fracDenEl.textContent = String(Math.floor(2 + Math.random() * 8));
        } else {
          this.readoutValueEl.textContent = String(rnd);
        }
      }
    } else {
      this.hudStatusEl.textContent = 'SECURE';
      this.hudStatusEl.className = 'hud-pill status-secure';

      if (this.lockedOut) {
        this.lockedOut = false;
        this.workspace.classList.remove('lockdown-active');
        if (!this.solvedTransition) {
          this.setControlsDisabled(false);
          this.updateReadoutDisplay();
        }
      }
    }
  }

  private renderStageVisual(): void {
    const c = this.currentCase;
    if (!c) return;
    this.stageVisualEl.innerHTML = '';

    if (c.type === 'npr' || c.type === 'ncr') {
      const wrap = document.createElement('div');
      wrap.className = 'vis-combinator';

      // Pool of n numbered brass tiles
      const poolHeader = document.createElement('div');
      poolHeader.className = 'vis-sublabel';
      poolHeader.textContent = `AVAILABLE POOL: n = ${this.nValue} ${c.itemLabel ?? 'Items'}`;
      wrap.appendChild(poolHeader);

      const tileRow = document.createElement('div');
      tileRow.className = 'brass-tile-row';
      for (let i = 1; i <= this.nValue; i++) {
        const tile = document.createElement('div');
        tile.className = 'brass-tile';
        tile.textContent = String(i);
        tileRow.appendChild(tile);
      }
      wrap.appendChild(tileRow);

      // Selection mechanism preview (ordered lock slots vs unordered velvet tray)
      const modeHeader = document.createElement('div');
      modeHeader.className = 'vis-sublabel';
      if (this.orderChoice === 'npr') {
        modeHeader.textContent = `ORDERED LOCK TUMBLERS (r = ${this.rValue}) · A–B ≠ B–A`;
      } else if (this.orderChoice === 'ncr') {
        modeHeader.textContent = `UNORDERED VELVET TRAY (r = ${this.rValue}) · {A, B} = {B, A}`;
      } else {
        modeHeader.textContent = `CHOOSE MODE ON RIGHT: DOES ORDER CHANGE THE OUTCOME?`;
      }
      wrap.appendChild(modeHeader);

      const slotBox = document.createElement('div');
      slotBox.className = `slot-container ${this.orderChoice ?? 'undecided'}`;
      for (let i = 0; i < this.rValue; i++) {
        const slot = document.createElement('div');
        slot.className = 'lock-slot';
        const label =
          this.orderChoice === 'npr'
            ? c.slotLabels?.[i] ?? `#${i + 1}`
            : this.orderChoice === 'ncr'
            ? 'PICK'
            : '?';
        slot.innerHTML = `<span class="slot-tag">${label}</span><span class="slot-val">${
          this.orderChoice === 'npr' ? `${this.nValue - i}` : '•'
        }</span>`;
        slotBox.appendChild(slot);
        if (this.orderChoice === 'npr' && i < this.rValue - 1) {
          const mul = document.createElement('span');
          mul.className = 'slot-mul';
          mul.textContent = '×';
          slotBox.appendChild(mul);
        }
      }
      wrap.appendChild(slotBox);
      this.stageVisualEl.appendChild(wrap);
      return;
    }

    if (c.type === 'binomial') {
      const targetRow = c.pascalRow ?? 5;
      const targetCol = c.pascalCol ?? 2;

      const wrap = document.createElement('div');
      wrap.className = 'vis-pascal-wrap';

      const exprBanner = document.createElement('div');
      exprBanner.className = 'binomial-banner';
      exprBanner.innerHTML = `<span>Expansion: <strong>${c.expression}</strong></span><span>Target Term: <strong>${c.targetTerm}</strong></span>`;
      wrap.appendChild(exprBanner);

      const tri = document.createElement('div');
      tri.className = 'pascal-triangle';

      // Show rows up to targetRow (compactly from row 1 if targetRow >= 6 so it never overflows)
      const startRow = targetRow >= 7 ? 2 : 0;
      for (let r = startRow; r <= targetRow; r++) {
        const rowEl = document.createElement('div');
        rowEl.className = `pascal-row${r === targetRow ? ' target-row' : ''}`;

        const rowTag = document.createElement('span');
        rowTag.className = 'pascal-row-idx';
        rowTag.textContent = `n=${r}`;
        rowEl.appendChild(rowTag);

        const cells = PASCAL_FULL[r];
        for (let k = 0; k < cells.length; k++) {
          const cell = document.createElement('div');
          const isTarget = r === targetRow && k === targetCol;
          const isParent =
            r === targetRow - 1 && (k === targetCol - 1 || k === targetCol);

          cell.className = 'pascal-cell';
          if (isTarget) {
            cell.classList.add('is-target');
            cell.textContent = this.inputBuffer || '?';
          } else {
            if (isParent) cell.classList.add('is-parent');
            cell.textContent = String(cells[k]);
          }
          rowEl.appendChild(cell);
        }
        tri.appendChild(rowEl);
      }

      wrap.appendChild(tri);
      this.stageVisualEl.appendChild(wrap);
      return;
    }

    if (c.type === 'conditional' && c.badgeGroups) {
      const wrap = document.createElement('div');
      wrap.className = 'vis-conditional-wrap';

      const topRow = document.createElement('div');
      topRow.className = 'cond-header-row';

      const formulaTag = document.createElement('div');
      formulaTag.className = 'cond-formula-tag';
      formulaTag.textContent = `Find P(${c.eventALabel} | ${c.eventBLabel})`;
      topRow.appendChild(formulaTag);

      const filterBtn = document.createElement('button');
      filterBtn.type = 'button';
      filterBtn.className = `cond-filter-btn${this.filterConditionB ? ' active' : ''}`;
      filterBtn.textContent = this.filterConditionB ? 'NARROWED TO B' : 'SHOWING ALL';
      filterBtn.addEventListener('click', () => {
        this.sound.playSfx('toggle');
        this.filterConditionB = !this.filterConditionB;
        this.renderStageVisual();
      });
      topRow.appendChild(filterBtn);
      wrap.appendChild(topRow);

      const treeGrid = document.createElement('div');
      treeGrid.className = 'cond-groups';

      for (const grp of c.badgeGroups) {
        const card = document.createElement('div');
        const dimmed = this.filterConditionB && !grp.matchesB;
        card.className = `cond-group-card color-${grp.color}${dimmed ? ' dimmed' : ''}${
          grp.matchesB ? ' focus-b' : ''
        }`;

        const hdr = document.createElement('div');
        hdr.className = 'cond-group-header';
        hdr.innerHTML = `<span>${grp.label}</span><strong>n = ${grp.total}</strong>`;
        card.appendChild(hdr);

        const badgesWrap = document.createElement('div');
        badgesWrap.className = 'badge-chips';
        for (let i = 0; i < grp.total; i++) {
          const isA = i < grp.matchesA;
          const chip = document.createElement('span');
          chip.className = `badge-chip ${isA ? 'is-a' : 'not-a'}`;
          chip.textContent = isA ? grp.labelA : grp.labelNotA;
          badgesWrap.appendChild(chip);
        }
        card.appendChild(badgesWrap);
        treeGrid.appendChild(card);
      }

      wrap.appendChild(treeGrid);
      this.stageVisualEl.appendChild(wrap);
    }
  }

  private renderDrawerPascal(): void {
    this.drawerPascalEl.innerHTML = '';
    const hideRow =
      this.currentCase?.type === 'binomial' ? this.currentCase.pascalRow : -1;
    const hideCol =
      this.currentCase?.type === 'binomial' ? this.currentCase.pascalCol : -1;

    for (let r = 0; r <= 7; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'drawer-pascal-row';
      for (let k = 0; k <= r; k++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'drawer-pascal-cell';
        const masked = r === hideRow && k === hideCol;
        btn.textContent = masked ? '?' : String(PASCAL_FULL[r][k]);
        if (masked) btn.classList.add('masked');
        btn.addEventListener('click', () => {
          this.sound.playSfx('click', { rate: 1.1 });
          if (masked) {
            this.drawerPascalNoteEl.textContent = `Row ${r}, k=${k} is the active audit target! Sum its two parents above.`;
          } else {
            this.drawerPascalNoteEl.textContent = `C(${r}, ${k}) = ${PASCAL_FULL[r][k]} (Row ${r}, entry ${k})`;
          }
        });
        rowEl.appendChild(btn);
      }
      this.drawerPascalEl.appendChild(rowEl);
    }
  }
}
