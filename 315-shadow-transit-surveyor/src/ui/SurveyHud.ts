import type { SimilarityTheorem, StageConfig, SurveyStep } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onReplay: () => void;
  onSelectTheorem: (theorem: SimilarityTheorem) => void;
  onHoverTheorem: (theorem: SimilarityTheorem | null) => void;
  onSubmitProportion: (slots: [string, string, string]) => void;
  onSubmitAnswer: (value: number) => void;
  onNextStage: () => void;
  onRecalibrate: () => void;
  onToggleMute: () => boolean;
  onUiClick: () => void;
}

export class SurveyHud {
  private callbacks: HudCallbacks;
  private stage: StageConfig | null = null;
  private step: SurveyStep = 'verify';

  // Step 2 state
  private slots: (string | null)[] = [null, null, null];
  private activeSlot = 0;

  // Step 3 state
  private inputStr = '';

  // Cached elements
  private topBar = document.getElementById('top-bar')!;
  private siteBadge = document.getElementById('hud-site-badge')!;
  private siteName = document.getElementById('hud-site-name')!;
  private hudScore = document.getElementById('hud-score')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRecalibrate = document.getElementById('btn-recalibrate') as HTMLButtonElement;

  private notebookCard = document.getElementById('notebook-card')!;
  private chip1 = document.getElementById('chip-1')!;
  private chip2 = document.getElementById('chip-2')!;
  private chip3 = document.getElementById('chip-3')!;
  private panelTitle = document.getElementById('panel-title')!;
  private panelDesc = document.getElementById('panel-desc')!;

  private step1Body = document.getElementById('step-1-body')!;
  private step2Body = document.getElementById('step-2-body')!;
  private step3Body = document.getElementById('step-3-body')!;
  private stepCompleteBody = document.getElementById('step-complete-body')!;

  private unknownLabel = document.getElementById('unknown-label')!;
  private slotButtons = [
    document.getElementById('slot-0') as HTMLButtonElement,
    document.getElementById('slot-1') as HTMLButtonElement,
    document.getElementById('slot-2') as HTMLButtonElement,
  ];
  private tileBank = document.getElementById('tile-bank')!;
  private btnClearSlots = document.getElementById('btn-clear-slots') as HTMLButtonElement;
  private btnCheckRatio = document.getElementById('btn-check-ratio') as HTMLButtonElement;

  private lockedEq = document.getElementById('locked-eq')!;
  private answerValue = document.getElementById('answer-value')!;
  private answerUnit = document.getElementById('answer-unit')!;
  private btnSubmitAnswer = document.getElementById('btn-submit-answer') as HTMLButtonElement;
  private btnNextStage = document.getElementById('btn-next-stage') as HTMLButtonElement;
  private feedbackBox = document.getElementById('feedback-box')!;

  private titleModal = document.getElementById('title-modal')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private summaryModal = document.getElementById('summary-modal')!;
  private summaryRank = document.getElementById('summary-rank')!;
  private summarySubtitle = document.getElementById('summary-subtitle')!;
  private ledgerList = document.getElementById('ledger-list')!;
  private summaryScore = document.getElementById('summary-score')!;
  private summaryBest = document.getElementById('summary-best')!;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onStart();
    });

    this.btnReplay.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onReplay();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'Audio: Off' : 'Audio: On';
    });

    this.btnRecalibrate.addEventListener('click', () => {
      this.callbacks.onRecalibrate();
    });

    // Step 1 theorem buttons
    const theoremBtns = document.querySelectorAll<HTMLButtonElement>('.theorem-btn');
    theoremBtns.forEach((btn) => {
      const theorem = btn.dataset.theorem as SimilarityTheorem;
      btn.addEventListener('click', () => {
        this.callbacks.onUiClick();
        this.callbacks.onSelectTheorem(theorem);
      });
      btn.addEventListener('pointerenter', () => this.callbacks.onHoverTheorem(theorem));
      btn.addEventListener('pointerleave', () => this.callbacks.onHoverTheorem(null));
    });

    // Step 2 slots
    this.slotButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.callbacks.onUiClick();
        if (this.slots[idx] !== null) {
          this.slots[idx] = null;
          this.activeSlot = idx;
          this.renderProportionUI();
        } else {
          this.activeSlot = idx;
          this.renderProportionUI();
        }
      });
    });

    this.btnClearSlots.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.slots = [null, null, null];
      this.activeSlot = 0;
      this.renderProportionUI();
    });

    this.btnCheckRatio.addEventListener('click', () => {
      if (this.slots.some((s) => s === null)) {
        this.showFeedback('Fill all three ratio slots first by tapping the side tiles.', 'warn');
        return;
      }
      this.callbacks.onSubmitProportion([this.slots[0]!, this.slots[1]!, this.slots[2]!]);
    });

    // Step 3 keypad
    const keyBtns = document.querySelectorAll<HTMLButtonElement>('#keypad-grid .key-btn');
    keyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onUiClick();
        this.handleKey(btn.dataset.key || '');
      });
    });

    this.btnSubmitAnswer.addEventListener('click', () => {
      const num = Number(this.inputStr);
      if (!this.inputStr || !Number.isFinite(num)) {
        this.showFeedback('Enter a number using the brass keypad or your keyboard.', 'warn');
        return;
      }
      this.callbacks.onSubmitAnswer(num);
    });

    this.btnNextStage.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onNextStage();
    });

    // Keyboard shortcuts for desktop comfort
    window.addEventListener('keydown', (e) => {
      if (!this.titleModal.classList.contains('hidden') && !this.btnStart.disabled) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.callbacks.onStart();
        }
        return;
      }
      if (this.step === 'solve') {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          this.callbacks.onUiClick();
          this.handleKey(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          this.callbacks.onUiClick();
          this.handleKey('back');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.btnSubmitAnswer.click();
        }
      } else if (this.step === 'complete' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.callbacks.onNextStage();
      }
    });
  }

  public setReady(isMuted: boolean): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Begin Survey';
    this.btnMute.textContent = isMuted ? 'Audio: Off' : 'Audio: On';
  }

  public showTitle(): void {
    this.titleModal.classList.remove('hidden');
    this.summaryModal.classList.add('hidden');
    this.topBar.classList.add('hidden');
    this.notebookCard.classList.add('hidden');
  }

  public showPlaying(): void {
    this.titleModal.classList.add('hidden');
    this.summaryModal.classList.add('hidden');
    this.topBar.classList.remove('hidden');
    this.notebookCard.classList.remove('hidden');
  }

  public showSummary(
    stages: StageConfig[],
    score: number,
    bestScore: number,
    mistakes: number,
  ): void {
    this.titleModal.classList.add('hidden');
    this.topBar.classList.add('hidden');
    this.notebookCard.classList.add('hidden');
    this.summaryModal.classList.remove('hidden');

    const rank =
      mistakes === 0
        ? 'Royal Master Cartographer'
        : mistakes <= 2
        ? 'Senior Field Geometer'
        : 'Expedition Surveyor';
    this.summaryRank.textContent = rank;
    this.summarySubtitle.textContent =
      mistakes === 0
        ? 'Flawless optics! Every triangle similarity and proportion verified without a single lens crack.'
        : 'All three heritage landmarks verified and stamped in the Royal Survey Archive.';

    this.ledgerList.innerHTML = '';
    for (const st of stages) {
      const row = document.createElement('div');
      row.className = 'ledger-row';
      row.innerHTML = `
        <div>
          <strong>${st.name}</strong><br />
          <span style="font-size:13px; color:#5d4a36;">${st.methodBadge} · ${st.theorem} Similarity</span>
        </div>
        <span class="ledger-stamp">${st.answer} ${st.unit}</span>
      `;
      this.ledgerList.appendChild(row);
    }

    this.summaryScore.textContent = `Score: ${score}`;
    this.summaryBest.textContent = `Best: ${bestScore}`;
  }

  public updateScore(score: number): void {
    this.hudScore.textContent = `Score: ${score}`;
  }

  public setCrackVisible(cracked: boolean): void {
    this.btnRecalibrate.style.display = cracked ? 'inline-flex' : 'none';
  }

  public setStage(stage: StageConfig, totalStages: number): void {
    this.stage = stage;
    this.slots = [null, null, null];
    this.activeSlot = 0;
    this.inputStr = '';

    this.siteBadge.textContent = `Site ${stage.index + 1} / ${totalStages}`;
    this.siteName.textContent = stage.name;
    this.unknownLabel.textContent = stage.unknownName;
    this.answerUnit.textContent = stage.unit === 'm' ? 'meters' : stage.unit;
    this.btnNextStage.textContent =
      stage.index + 1 < totalStages ? 'Next Landmark →' : 'View Expedition Log →';

    this.buildTileBank(stage);
    this.setStep('verify');
    this.clearFeedback();
  }

  public setStep(step: SurveyStep, lockedEquationText?: string): void {
    this.step = step;
    if (!this.stage) return;

    // Step chips
    this.chip1.className = 'step-chip' + (step === 'verify' ? ' active' : ' done');
    this.chip2.className =
      'step-chip' + (step === 'proportion' ? ' active' : step === 'solve' || step === 'complete' ? ' done' : '');
    this.chip3.className =
      'step-chip' + (step === 'solve' ? ' active' : step === 'complete' ? ' done' : '');

    this.step1Body.style.display = step === 'verify' ? 'block' : 'none';
    this.step2Body.style.display = step === 'proportion' ? 'flex' : 'none';
    this.step3Body.style.display = step === 'solve' ? 'flex' : 'none';
    this.stepCompleteBody.style.display = step === 'complete' ? 'flex' : 'none';

    if (step === 'verify') {
      this.panelTitle.textContent = 'Step 1 · Verify Similarity';
      this.panelDesc.textContent = this.stage.theoremPrompt;
    } else if (step === 'proportion') {
      this.panelTitle.textContent = 'Step 2 · Match Corresponding Sides';
      this.panelDesc.textContent =
        'Place the three side tiles in strict corresponding order to form a valid proportion.';
      this.renderProportionUI();
    } else if (step === 'solve') {
      this.panelTitle.textContent = 'Step 3 · Solve the Proportion';
      this.panelDesc.textContent = `Compute ${this.stage.unknownName} using the verified ratio below.`;
      this.lockedEq.textContent = lockedEquationText || '';
      this.inputStr = '';
      this.answerValue.textContent = '—';
    } else if (step === 'complete') {
      this.panelTitle.textContent = `${this.stage.name} Verified!`;
      this.panelDesc.textContent = `Survey log stamped at ${this.stage.answer} ${this.stage.unit}. Ready to pack the brass transit for the next site.`;
    }
  }

  public showFeedback(message: string, kind: 'warn' | 'ok'): void {
    this.feedbackBox.textContent = message;
    this.feedbackBox.className = `feedback-box show ${kind}`;
  }

  public clearFeedback(): void {
    this.feedbackBox.className = 'feedback-box';
    this.feedbackBox.textContent = '';
  }

  private buildTileBank(stage: StageConfig): void {
    this.tileBank.innerHTML = '';
    for (const tile of stage.tiles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'side-tile';
      btn.dataset.tileId = tile.id;
      btn.textContent = tile.label;
      btn.addEventListener('click', () => {
        this.callbacks.onUiClick();
        this.placeTile(tile.id);
      });
      this.tileBank.appendChild(btn);
    }
  }

  private placeTile(tileId: string): void {
    // If already placed, remove it from its old slot
    const existingIdx = this.slots.indexOf(tileId);
    if (existingIdx !== -1) {
      this.slots[existingIdx] = null;
      this.activeSlot = existingIdx;
      this.renderProportionUI();
      return;
    }

    // Place into activeSlot (or first empty)
    let target = this.activeSlot;
    if (this.slots[target] !== null) {
      const firstEmpty = this.slots.indexOf(null);
      target = firstEmpty !== -1 ? firstEmpty : target;
    }
    this.slots[target] = tileId;

    const nextEmpty = this.slots.indexOf(null);
    this.activeSlot = nextEmpty !== -1 ? nextEmpty : target;
    this.renderProportionUI();
  }

  private renderProportionUI(): void {
    if (!this.stage) return;
    const tileMap = new Map(this.stage.tiles.map((t) => [t.id, t]));

    this.slotButtons.forEach((btn, idx) => {
      const tid = this.slots[idx];
      if (tid && tileMap.has(tid)) {
        btn.textContent = tileMap.get(tid)!.label;
        btn.classList.add('filled');
      } else {
        btn.textContent = 'Tap a side';
        btn.classList.remove('filled');
      }
      btn.classList.toggle('active-slot', idx === this.activeSlot);
    });

    const bankBtns = this.tileBank.querySelectorAll<HTMLButtonElement>('.side-tile');
    bankBtns.forEach((btn) => {
      const tid = btn.dataset.tileId || '';
      btn.classList.toggle('used', this.slots.includes(tid));
    });
  }

  private handleKey(key: string): void {
    if (key === 'back') {
      this.inputStr = this.inputStr.slice(0, -1);
    } else if (key === 'clear') {
      this.inputStr = '';
    } else if (/^[0-9]$/.test(key) && this.inputStr.length < 4) {
      this.inputStr += key;
    }
    this.answerValue.textContent = this.inputStr || '—';
  }
}
