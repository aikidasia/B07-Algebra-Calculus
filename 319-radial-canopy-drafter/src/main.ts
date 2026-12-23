import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import {
  BASE_ORDER_POINTS,
  calcArcLength,
  calcSectorArea,
  calculateRank,
  degToRad,
  formatAngle,
  formatOrderScope,
  generateBidChips,
  isCloseEnough,
  MAX_ANGLE_DEG,
  MAX_RADIUS,
  MIN_ANGLE_DEG,
  MIN_RADIUS,
  ORDERS,
  PENALTY_PER_OVER_BUDGET_DEG,
  PERFECT_BONUS_POINTS,
  round1,
} from './orders';
import { StadiumRenderer, type DragHandleKind } from './renderer';
import type { ArchitecturalOrder, GameHandle, GameState, SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestRank: 'C',
  ordersCompletedBest: 0,
};

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required DOM element #${id}`);
  return el as T;
}

class RadialCanopyGame {
  public state: GameState;
  private renderer: StadiumRenderer;
  private sound: SoundController;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  private paused = false;
  private rafId = 0;
  private lastTs = 0;
  private draggingHandle: DragHandleKind = 'none';
  private hoveredHandle: DragHandleKind = 'none';

  // DOM references
  private canvas: HTMLCanvasElement;
  private titleOverlay: HTMLElement;
  private endOverlay: HTMLElement;
  private consolePanel: HTMLElement;
  private hudScore: HTMLElement;
  private hudIntegrity: HTMLElement;
  private hudOrder: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private titleBestEl: HTMLElement;

  // Order ticket DOM
  private ticketCode: HTMLElement;
  private ticketTitle: HTMLElement;
  private ticketClient: HTMLElement;
  private ticketRadius: HTMLElement;
  private ticketAngle: HTMLElement;
  private ticketScope: HTMLElement;
  private ticketBudget: HTMLElement;

  // Calibrator DOM
  private radiusSlider: HTMLInputElement;
  private radiusValue: HTMLElement;
  private angleSlider: HTMLInputElement;
  private angleValue: HTMLElement;
  private unitToggleBtn: HTMLButtonElement;
  private conversionPill: HTMLElement;
  private budgetBarFill: HTMLElement;
  private budgetStatusText: HTMLElement;

  // Spec inputs DOM
  private arcFieldGroup: HTMLElement;
  private arcInputEl: HTMLInputElement;
  private arcChipsEl: HTMLElement;
  private sectorFieldGroup: HTMLElement;
  private sectorInputEl: HTMLInputElement;
  private sectorChipsEl: HTMLElement;
  private formulaDrawer: HTMLElement;
  private formulaToggleBtn: HTMLButtonElement;

  // Feedback & Submit DOM
  private feedbackBox: HTMLElement;
  private feedbackTitle: HTMLElement;
  private feedbackDetail: HTMLElement;
  private submitBtn: HTMLButtonElement;

  // End screen DOM
  private endBadge: HTMLElement;
  private endTitle: HTMLElement;
  private endSubtitle: HTMLElement;
  private endRank: HTMLElement;
  private endScore: HTMLElement;
  private endBest: HTMLElement;
  private endOrders: HTMLElement;
  private endPerfect: HTMLElement;
  private endPenalties: HTMLElement;
  private endLights: HTMLElement;

  constructor() {
    this.canvas = getEl<HTMLCanvasElement>('stadium-canvas');
    this.titleOverlay = getEl('title-overlay');
    this.endOverlay = getEl('end-overlay');
    this.consolePanel = getEl('drafting-console');
    this.hudScore = getEl('hud-score');
    this.hudIntegrity = getEl('hud-integrity');
    this.hudOrder = getEl('hud-order');
    this.muteBtn = getEl<HTMLButtonElement>('mute-btn');
    this.titleBestEl = getEl('title-best');

    this.ticketCode = getEl('ticket-code');
    this.ticketTitle = getEl('ticket-title');
    this.ticketClient = getEl('ticket-client');
    this.ticketRadius = getEl('ticket-radius');
    this.ticketAngle = getEl('ticket-angle');
    this.ticketScope = getEl('ticket-scope');
    this.ticketBudget = getEl('ticket-budget');

    this.radiusSlider = getEl<HTMLInputElement>('radius-slider');
    this.radiusValue = getEl('radius-value');
    this.angleSlider = getEl<HTMLInputElement>('angle-slider');
    this.angleValue = getEl('angle-value');
    this.unitToggleBtn = getEl<HTMLButtonElement>('unit-toggle-btn');
    this.conversionPill = getEl('conversion-pill');
    this.budgetBarFill = getEl('budget-bar-fill');
    this.budgetStatusText = getEl('budget-status-text');

    this.arcFieldGroup = getEl('arc-field-group');
    this.arcInputEl = getEl<HTMLInputElement>('arc-input');
    this.arcChipsEl = getEl('arc-chips');
    this.sectorFieldGroup = getEl('sector-field-group');
    this.sectorInputEl = getEl<HTMLInputElement>('sector-input');
    this.sectorChipsEl = getEl('sector-chips');
    this.formulaDrawer = getEl('formula-drawer');
    this.formulaToggleBtn = getEl<HTMLButtonElement>('formula-toggle-btn');

    this.feedbackBox = getEl('feedback-box');
    this.feedbackTitle = getEl('feedback-title');
    this.feedbackDetail = getEl('feedback-detail');
    this.submitBtn = getEl<HTMLButtonElement>('submit-btn');

    this.endBadge = getEl('end-badge');
    this.endTitle = getEl('end-title');
    this.endSubtitle = getEl('end-subtitle');
    this.endRank = getEl('end-rank');
    this.endScore = getEl('end-score');
    this.endBest = getEl('end-best');
    this.endOrders = getEl('end-orders');
    this.endPerfect = getEl('end-perfect');
    this.endPenalties = getEl('end-penalties');

    this.sound = new SoundController();
    this.renderer = new StadiumRenderer(this.canvas, () => {
      this.sound.playLightOn();
    });

    this.state = this.createInitialState();

    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateSave();

    this.renderer.resize();
    this.syncUI();
    this.startLoop();
  }

  private createInitialState(): GameState {
    const first = ORDERS[0];
    return {
      screen: 'title',
      endOutcome: 'none',
      score: 0,
      highScore: this.saveData.highScore,
      lives: 5,
      maxLives: 5,
      orderIndex: 0,
      totalOrders: ORDERS.length,
      unit: first.givenUnit,
      radius: first.initialRadius,
      angleDeg: first.initialAngleDeg,
      arcInput: '',
      sectorInput: '',
      totalBudgetPenalties: 0,
      perfectOrders: 0,
      roofGapsTriggered: 0,
      completedWedges: [],
      feedback: {
        status: 'none',
        title: '',
        detail: '',
        pointsDelta: 0,
        budgetPenalty: 0,
        overBudgetDeg: 0,
        confusedArcSector: false,
      },
      awaitingNextOrder: false,
      muted: this.sound.isMuted(),
      showFormulaHelp: false,
      player: {
        x: 0,
        y: 0,
        radius: first.initialRadius,
        angleDeg: first.initialAngleDeg,
        unit: first.givenUnit,
      },
    };
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<SaveData>('radial_canopy_save', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          schemaVersion: 1,
          highScore: Number.isFinite(raw.highScore) ? raw.highScore : 0,
          bestRank: typeof raw.bestRank === 'string' ? raw.bestRank : 'C',
          ordersCompletedBest: Number.isFinite(raw.ordersCompletedBest) ? raw.ordersCompletedBest : 0,
        };
        this.state.highScore = this.saveData.highScore;
        this.syncTitleBest();
      }
    } catch {
      // Fallback safely to default save
    }
  }

  private async persistHighScore(): Promise<void> {
    const maxPossible = ORDERS.length * (BASE_ORDER_POINTS + PERFECT_BONUS_POINTS);
    const rank = calculateRank(this.state.score, maxPossible);
    const completed = this.state.completedWedges.length;

    let changed = false;
    if (this.state.score > this.saveData.highScore) {
      this.saveData.highScore = this.state.score;
      this.saveData.bestRank = rank;
      changed = true;
    }
    if (completed > this.saveData.ordersCompletedBest) {
      this.saveData.ordersCompletedBest = completed;
      changed = true;
    }
    this.state.highScore = this.saveData.highScore;

    if (changed) {
      try {
        await saveState('radial_canopy_save', this.saveData);
      } catch {
        // Ignore storage write errors in restricted previews
      }
    }
  }

  private syncTitleBest(): void {
    if (this.saveData.highScore > 0) {
      this.titleBestEl.textContent = `BEST COMMISSION: ${this.saveData.highScore} PTS (RANK ${this.saveData.bestRank})`;
      this.titleBestEl.hidden = false;
    } else {
      this.titleBestEl.hidden = true;
    }
  }

  private getCurrentOrder(): ArchitecturalOrder | null {
    if (this.state.orderIndex < 0 || this.state.orderIndex >= ORDERS.length) return null;
    return ORDERS[this.state.orderIndex];
  }

  public startGame(): void {
    void this.sound.unlockAndStartBgm();
    this.sound.playClick();
    this.renderer.resetLights();
    this.state = this.createInitialState();
    this.state.screen = 'playing';
    this.state.highScore = this.saveData.highScore;
    this.loadOrder(0);
    this.syncUI();
    this.renderer.resize();
  }

  private loadOrder(index: number): void {
    const order = ORDERS[index];
    if (!order) return;
    this.state.orderIndex = index;
    this.state.unit = order.givenUnit;
    this.state.radius = order.initialRadius;
    this.state.angleDeg = order.initialAngleDeg;
    this.state.arcInput = '';
    this.state.sectorInput = '';
    this.state.awaitingNextOrder = false;
    this.state.feedback = {
      status: 'none',
      title: '',
      detail: '',
      pointsDelta: 0,
      budgetPenalty: 0,
      overBudgetDeg: 0,
      confusedArcSector: false,
    };
    this.syncPlayerMirror();
    this.renderer.clearRoofGap();
    this.arcInputEl.value = '';
    this.sectorInputEl.value = '';
    this.rebuildBidChips();
    this.syncUI();
  }

  private syncPlayerMirror(): void {
    this.state.player = {
      x: this.state.radius,
      y: this.state.angleDeg,
      radius: this.state.radius,
      angleDeg: this.state.angleDeg,
      unit: this.state.unit,
    };
  }

  public setDraft(radius: number, angleDeg: number): void {
    const nextR = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, Math.round(radius / 2) * 2));
    const nextA = Math.max(MIN_ANGLE_DEG, Math.min(MAX_ANGLE_DEG, Math.round(angleDeg / 5) * 5));
    const changed = nextR !== this.state.radius || nextA !== this.state.angleDeg;
    this.state.radius = nextR;
    this.state.angleDeg = nextA;
    this.syncPlayerMirror();

    if (changed) {
      this.sound.playTick();
      if (this.state.feedback.status !== 'none' && !this.state.awaitingNextOrder) {
        this.state.feedback.status = 'none';
        this.renderer.clearRoofGap();
      }
      this.rebuildBidChips();
      this.syncUI();
    }
  }

  public toggleUnit(): void {
    void this.sound.unlockAndStartBgm();
    this.sound.playToggle();
    this.state.unit = this.state.unit === 'deg' ? 'rad' : 'deg';
    this.syncPlayerMirror();
    this.syncUI();
  }

  private rebuildBidChips(): void {
    const order = this.getCurrentOrder();
    if (!order) return;

    const needsArc = order.orderType === 'arc' || order.orderType === 'both';
    const needsSector = order.orderType === 'sector' || order.orderType === 'both';

    if (needsArc) {
      const chips = generateBidChips(this.state.radius, this.state.angleDeg, 'arc', order.id * 11);
      this.arcChipsEl.innerHTML = '';
      for (const chip of chips) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bid-chip';
        btn.textContent = chip.label;
        btn.dataset.value = chip.value.toFixed(1);
        if (this.state.arcInput === chip.value.toFixed(1)) {
          btn.classList.add('selected');
        }
        btn.addEventListener('click', () => {
          void this.sound.unlockAndStartBgm();
          this.sound.playClick();
          this.state.arcInput = chip.value.toFixed(1);
          this.arcInputEl.value = this.state.arcInput;
          this.highlightSelectedChip(this.arcChipsEl, this.state.arcInput);
        });
        this.arcChipsEl.appendChild(btn);
      }
    }

    if (needsSector) {
      const chips = generateBidChips(this.state.radius, this.state.angleDeg, 'sector', order.id * 19 + 7);
      this.sectorChipsEl.innerHTML = '';
      for (const chip of chips) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bid-chip';
        btn.textContent = chip.label;
        btn.dataset.value = chip.value.toFixed(1);
        if (this.state.sectorInput === chip.value.toFixed(1)) {
          btn.classList.add('selected');
        }
        btn.addEventListener('click', () => {
          void this.sound.unlockAndStartBgm();
          this.sound.playClick();
          this.state.sectorInput = chip.value.toFixed(1);
          this.sectorInputEl.value = this.state.sectorInput;
          this.highlightSelectedChip(this.sectorChipsEl, this.state.sectorInput);
        });
        this.sectorChipsEl.appendChild(btn);
      }
    }
  }

  private highlightSelectedChip(container: HTMLElement, val: string): void {
    const buttons = container.querySelectorAll<HTMLButtonElement>('.bid-chip');
    buttons.forEach((b) => {
      b.classList.toggle('selected', b.dataset.value === val.trim());
    });
  }

  public submitCurrentOrder(): void {
    void this.sound.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return;
    if (this.state.awaitingNextOrder) {
      this.advanceOrder();
      return;
    }

    const order = this.getCurrentOrder();
    if (!order) return;

    const r = this.state.radius;
    const thetaDeg = this.state.angleDeg;
    const expectedArc = round1(calcArcLength(r, thetaDeg));
    const expectedSector = round1(calcSectorArea(r, thetaDeg));

    const needsArc = order.orderType === 'arc' || order.orderType === 'both';
    const needsSector = order.orderType === 'sector' || order.orderType === 'both';

    const enteredArc = parseFloat(this.arcInputEl.value.trim());
    const enteredSector = parseFloat(this.sectorInputEl.value.trim());
    this.state.arcInput = this.arcInputEl.value.trim();
    this.state.sectorInput = this.sectorInputEl.value.trim();

    // 1. Check for missing inputs
    if ((needsArc && !Number.isFinite(enteredArc)) || (needsSector && !Number.isFinite(enteredSector))) {
      this.sound.playPenalty();
      this.state.feedback = {
        status: 'geometry_mismatch',
        title: 'INCOMPLETE BLUEPRINT SPEC',
        detail: 'Enter or tap a blueprint bid for every ordered measurement before submitting.',
        pointsDelta: 0,
        budgetPenalty: 0,
        overBudgetDeg: 0,
        confusedArcSector: false,
      };
      this.syncUI();
      return;
    }

    // 2. Check if radius or central angle differs from client order
    const radiusMatch = Math.abs(r - order.targetRadius) <= 0.1;
    const angleMatch = Math.abs(thetaDeg - order.targetAngleDeg) <= 0.1;
    const overBudgetDeg = Math.max(0, Math.round(thetaDeg - order.budgetLimitDeg));
    const budgetPenalty = overBudgetDeg * PENALTY_PER_OVER_BUDGET_DEG;

    if (!radiusMatch || !angleMatch) {
      if (overBudgetDeg > 0) {
        this.sound.playPenalty();
        this.state.score = Math.max(0, this.state.score - budgetPenalty);
        this.state.totalBudgetPenalties += budgetPenalty;
        this.state.feedback = {
          status: 'budget_warning',
          title: `BOARD BUDGET PENALTY (-${budgetPenalty} PTS)`,
          detail: `Drafted ${thetaDeg}° exceeds the ${order.budgetLimitDeg}° limit by ${overBudgetDeg}° (-${PENALTY_PER_OVER_BUDGET_DEG} pts/°). Adjust r to ${order.targetRadius}m and θ to ${formatAngle(order.targetAngleDeg, order.givenUnit, true)}.`,
          pointsDelta: -budgetPenalty,
          budgetPenalty,
          overBudgetDeg,
          confusedArcSector: false,
        };
      } else {
        this.sound.playPenalty();
        const rHint = !radiusMatch ? `Set radius r = ${order.targetRadius}m` : '';
        const aHint = !angleMatch
          ? `Set angle θ = ${formatAngle(order.targetAngleDeg, order.givenUnit, true)} (${order.targetAngleDeg}°)`
          : '';
        this.state.feedback = {
          status: 'geometry_mismatch',
          title: 'GEOMETRY CALIBRATION OFF-SPEC',
          detail: [rHint, aHint].filter(Boolean).join(' • ') + ' before locking the canopy.',
          pointsDelta: 0,
          budgetPenalty: 0,
          overBudgetDeg: 0,
          confusedArcSector: false,
        };
      }
      this.syncUI();
      return;
    }

    // 3. Check Arc Length (s) and Sector Area (A) calculations!
    const arcOk = !needsArc || isCloseEnough(enteredArc, expectedArc);
    const sectorOk = !needsSector || isCloseEnough(enteredSector, expectedSector);

    // Detect specifically if the player confused Arc Length with Sector Area!
    const arcEnteredAsSector = needsArc && !arcOk && isCloseEnough(enteredArc, expectedSector, 0.08, 2.0);
    const sectorEnteredAsArc = needsSector && !sectorOk && isCloseEnough(enteredSector, expectedArc, 0.08, 2.0);
    const confusedArcSector = arcEnteredAsSector || sectorEnteredAsArc;

    if (!arcOk || !sectorOk) {
      this.state.lives = Math.max(0, this.state.lives - 1);
      this.state.roofGapsTriggered += 1;
      this.sound.playGapDraft();

      let title = 'ROOF GAP — CANOPY MIS-SIZED';
      let detail = '';
      if (confusedArcSector) {
        title = 'ROOF GAP: ARC LENGTH vs SECTOR AREA CONFUSED!';
        detail =
          'Canopy panels failed to seal and left cold drafts! Remember: Railing is linear Arc Length s = r·θ (m), while Roof Shading is Sector Area A = ½·r²·θ (m²).';
      } else if (!arcOk && !sectorOk) {
        detail = `Both s and A are off-spec, leaving open roof seams & drafts. Convert θ to radians (θ = ${degToRad(thetaDeg).toFixed(2)} rad) and recompute.`;
      } else if (!arcOk) {
        detail = `Outer railing Arc Length s is off-spec — railing fails to anchor the roof edge! Use s = r · θ_rad (${r} × ${degToRad(thetaDeg).toFixed(2)}).`;
      } else {
        detail = `Roof shading Sector Area A is off-spec — canopy panels leave roof gaps and drafts! Use A = ½ · r² · θ_rad.`;
      }

      this.renderer.triggerRoofGap(confusedArcSector, title);
      this.state.feedback = {
        status: 'roof_gap',
        title,
        detail,
        pointsDelta: 0,
        budgetPenalty: 0,
        overBudgetDeg: 0,
        confusedArcSector,
      };

      if (this.state.lives <= 0) {
        this.finishGame('failed');
      } else {
        this.syncUI();
      }
      return;
    }

    // 4. Success! Accurate canopy wedge drafted!
    const earned = BASE_ORDER_POINTS + PERFECT_BONUS_POINTS - budgetPenalty;
    this.state.score = Math.max(0, this.state.score + earned);
    if (budgetPenalty === 0) {
      this.state.perfectOrders += 1;
    }

    this.state.completedWedges.push({
      orderId: order.id,
      bayStartDeg: order.bayStartDeg,
      radius: r,
      angleDeg: thetaDeg,
      orderType: order.orderType,
      lightsProgress: 0,
    });

    this.renderer.triggerCompletionCelebration(
      order,
      r,
      thetaDeg,
      this.state.completedWedges.length,
    );
    this.sound.playSuccess();

    const specSummaryParts: string[] = [];
    if (needsArc) specSummaryParts.push(`s = ${expectedArc.toFixed(1)} m`);
    if (needsSector) specSummaryParts.push(`A = ${expectedSector.toFixed(1)} m²`);

    this.state.awaitingNextOrder = true;
    this.state.feedback = {
      status: 'success',
      title: `WEDGE SEALED! +${earned} PTS`,
      detail: `${specSummaryParts.join('  •  ')} verified. Stadium floodlights online!`,
      pointsDelta: earned,
      budgetPenalty,
      overBudgetDeg,
      confusedArcSector: false,
    };

    void this.persistHighScore();
    this.syncUI();
  }

  public advanceOrder(): void {
    void this.sound.unlockAndStartBgm();
    this.sound.playClick();
    const nextIndex = this.state.orderIndex + 1;
    if (nextIndex >= ORDERS.length) {
      this.finishGame('victory');
    } else {
      this.loadOrder(nextIndex);
    }
  }

  private finishGame(outcome: 'victory' | 'failed'): void {
    this.state.screen = 'gameover';
    this.state.endOutcome = outcome;
    this.state.awaitingNextOrder = false;
    void this.persistHighScore();

    if (outcome === 'victory') {
      this.sound.playVictory();
    } else {
      this.sound.playPenalty();
    }

    this.syncUI();
  }

  private syncUI(): void {
    const order = this.getCurrentOrder();
    const isPlaying = this.state.screen === 'playing';

    this.titleOverlay.hidden = this.state.screen !== 'title';
    this.endOverlay.hidden = this.state.screen !== 'gameover';
    this.consolePanel.hidden = !isPlaying;
    const canvasHud = document.querySelector<HTMLElement>('.canvas-hud');
    if (canvasHud) canvasHud.hidden = !isPlaying;

    // Top canvas HUD
    this.hudScore.textContent = `${this.state.score}`;
    this.hudIntegrity.textContent = `${this.state.lives}/${this.state.maxLives}`;
    this.hudIntegrity.parentElement?.classList.toggle('danger', this.state.lives <= 2);
    this.hudOrder.textContent = `${Math.min(this.state.orderIndex + 1, ORDERS.length)}/${ORDERS.length}`;
    this.muteBtn.textContent = this.state.muted ? 'SFX OFF' : 'SFX ON';
    this.muteBtn.setAttribute('aria-pressed', String(this.state.muted));

    this.syncTitleBest();

    if (order) {
      // Ticket
      this.ticketCode.textContent = order.code;
      this.ticketTitle.textContent = order.title;
      this.ticketClient.textContent = order.client;
      this.ticketRadius.textContent = `${order.targetRadius} m`;
      this.ticketAngle.textContent = formatAngle(order.targetAngleDeg, order.givenUnit, true);
      this.ticketScope.textContent = formatOrderScope(order.orderType);
      this.ticketBudget.textContent = `Max ${formatAngle(order.budgetLimitDeg, this.state.unit, true)}`;

      // Calibrator
      this.radiusSlider.value = String(this.state.radius);
      this.radiusValue.textContent = `${this.state.radius} m`;

      this.angleSlider.value = String(this.state.angleDeg);
      this.angleValue.textContent = formatAngle(this.state.angleDeg, this.state.unit, true);

      this.unitToggleBtn.innerHTML =
        this.state.unit === 'deg'
          ? '<span class="unit-active">DEG</span><span class="unit-sep">/</span><span class="unit-dim">RAD</span>'
          : '<span class="unit-dim">DEG</span><span class="unit-sep">/</span><span class="unit-active">RAD</span>';

      const radVal = degToRad(this.state.angleDeg);
      this.conversionPill.textContent =
        this.state.unit === 'deg'
          ? `${this.state.angleDeg}° × π/180 = ${radVal.toFixed(2)} rad`
          : `${radVal.toFixed(2)} rad × 180/π = ${this.state.angleDeg}°`;

      // Budget gauge
      const ratio = Math.min(1.4, this.state.angleDeg / order.budgetLimitDeg);
      const overDeg = Math.max(0, Math.round(this.state.angleDeg - order.budgetLimitDeg));
      this.budgetBarFill.style.width = `${Math.min(100, ratio * 100)}%`;
      this.budgetBarFill.classList.toggle('over', overDeg > 0);
      if (overDeg > 0) {
        this.budgetStatusText.textContent = `OVER BUDGET +${overDeg}° (-${overDeg * PENALTY_PER_OVER_BUDGET_DEG} pts)`;
        this.budgetStatusText.classList.add('over');
      } else {
        const margin = Math.round(order.budgetLimitDeg - this.state.angleDeg);
        this.budgetStatusText.textContent = `Within Budget (${margin}° margin)`;
        this.budgetStatusText.classList.remove('over');
      }

      // Spec input visibility
      const needsArc = order.orderType === 'arc' || order.orderType === 'both';
      const needsSector = order.orderType === 'sector' || order.orderType === 'both';
      this.arcFieldGroup.hidden = !needsArc;
      this.sectorFieldGroup.hidden = !needsSector;

      // Formula drawer
      this.formulaDrawer.hidden = !this.state.showFormulaHelp;
      this.formulaToggleBtn.textContent = this.state.showFormulaHelp ? 'Hide Formulas' : '? Formulas';

      // Feedback banner
      const fb = this.state.feedback;
      this.feedbackBox.hidden = fb.status === 'none';
      this.feedbackBox.className = `feedback-box status-${fb.status}`;
      this.feedbackTitle.textContent = fb.title;
      this.feedbackDetail.textContent = fb.detail;

      // Primary CTA button
      if (this.state.awaitingNextOrder) {
        const isLast = this.state.orderIndex >= ORDERS.length - 1;
        this.submitBtn.textContent = isLast ? 'VIEW STADIUM SUMMARY' : 'NEXT ARCHITECTURAL ORDER →';
        this.submitBtn.classList.add('ready-next');
      } else {
        this.submitBtn.textContent = 'SUBMIT BLUEPRINT';
        this.submitBtn.classList.remove('ready-next');
      }
    }

    // End summary screen
    if (this.state.screen === 'gameover') {
      const isWin = this.state.endOutcome === 'victory';
      const maxPossible = ORDERS.length * (BASE_ORDER_POINTS + PERFECT_BONUS_POINTS);
      const rank = isWin ? calculateRank(this.state.score, maxPossible) : 'D';

      this.endBadge.textContent = isWin ? 'COMMISSION COMPLETE' : 'STRUCTURAL REVISION LIMIT';
      this.endBadge.className = `end-badge ${isWin ? 'win' : 'fail'}`;
      this.endTitle.textContent = isWin ? 'STADIUM CANOPY ILLUMINATED' : 'BLUEPRINT CONTRACT HALTED';
      this.endSubtitle.textContent = isWin
        ? 'All circular canopy wedges passed structural inspection and floodlights are online.'
        : 'Too many roof gaps left drafts in the bowl. Recalibrate arc length vs sector area and try again.';
      this.endRank.textContent = rank;
      this.endScore.textContent = `${this.state.score}`;
      this.endBest.textContent = `${this.state.highScore}`;
      this.endOrders.textContent = `${this.state.completedWedges.length}/${ORDERS.length}`;
      this.endPerfect.textContent = `${this.state.perfectOrders}`;
      this.endPenalties.textContent =
        this.state.totalBudgetPenalties > 0 ? `-${this.state.totalBudgetPenalties} pts` : '0 pts';
      this.endLights.textContent = `${Math.min(16, this.state.completedWedges.length * 2)}/16`;
    }
  }

  private bindEvents(): void {
    // Start & Restart
    getEl('start-btn').addEventListener('click', () => this.startGame());
    getEl('restart-btn').addEventListener('click', () => this.startGame());

    // Mute
    this.muteBtn.addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.state.muted = this.sound.toggleMute();
      this.syncUI();
    });

    // Radius controls
    this.radiusSlider.addEventListener('input', () => {
      void this.sound.unlockAndStartBgm();
      this.setDraft(Number(this.radiusSlider.value), this.state.angleDeg);
    });
    getEl('radius-dec').addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.setDraft(this.state.radius - 2, this.state.angleDeg);
    });
    getEl('radius-inc').addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.setDraft(this.state.radius + 2, this.state.angleDeg);
    });

    // Angle controls
    this.angleSlider.addEventListener('input', () => {
      void this.sound.unlockAndStartBgm();
      this.setDraft(this.state.radius, Number(this.angleSlider.value));
    });
    getEl('angle-dec').addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.setDraft(this.state.radius, this.state.angleDeg - 5);
    });
    getEl('angle-inc').addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.setDraft(this.state.radius, this.state.angleDeg + 5);
    });

    // Quick DEG / RAD toggle button
    this.unitToggleBtn.addEventListener('click', () => this.toggleUnit());

    // Numeric inputs
    this.arcInputEl.addEventListener('input', () => {
      this.state.arcInput = this.arcInputEl.value;
      this.highlightSelectedChip(this.arcChipsEl, this.state.arcInput);
    });
    this.sectorInputEl.addEventListener('input', () => {
      this.state.sectorInput = this.sectorInputEl.value;
      this.highlightSelectedChip(this.sectorChipsEl, this.state.sectorInput);
    });

    // Formula drawer toggle
    this.formulaToggleBtn.addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.state.showFormulaHelp = !this.state.showFormulaHelp;
      this.syncUI();
    });

    // Submit / Next
    this.submitBtn.addEventListener('click', () => this.submitCurrentOrder());

    // Canvas direct manipulation (drag r or θ handle on stadium blueprint)
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state.screen !== 'playing' || this.state.awaitingNextOrder) return;
      const order = this.getCurrentOrder();
      if (!order) return;
      void this.sound.unlockAndStartBgm();
      const hit = this.renderer.hitTestHandle(
        e.clientX,
        e.clientY,
        order,
        this.state.radius,
        this.state.angleDeg,
      );
      if (hit !== 'none') {
        this.draggingHandle = hit;
        this.canvas.setPointerCapture(e.pointerId);
        this.sound.playClick();
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.state.screen !== 'playing') return;
      const order = this.getCurrentOrder();
      if (!order) return;

      if (this.draggingHandle === 'radius') {
        const nextR = this.renderer.pointerToRadius(e.clientX, e.clientY);
        this.setDraft(nextR, this.state.angleDeg);
      } else if (this.draggingHandle === 'angle') {
        const nextA = this.renderer.pointerToAngleDeg(e.clientX, e.clientY, order.bayStartDeg);
        this.setDraft(this.state.radius, nextA);
      } else {
        this.hoveredHandle = this.renderer.hitTestHandle(
          e.clientX,
          e.clientY,
          order,
          this.state.radius,
          this.state.angleDeg,
        );
        this.canvas.style.cursor = this.hoveredHandle !== 'none' ? 'grab' : 'default';
      }
    });

    const endDrag = (e: PointerEvent) => {
      if (this.draggingHandle !== 'none') {
        this.draggingHandle = 'none';
        if (this.canvas.hasPointerCapture(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (this.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (this.state.screen === 'gameover' && e.key === 'Enter') {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (this.state.screen === 'playing') {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.submitCurrentOrder();
          return;
        }
        if (isTyping) return;
        if (e.key === 'd' || e.key === 'D' || e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          this.toggleUnit();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.setDraft(this.state.radius + 2, this.state.angleDeg);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.setDraft(this.state.radius - 2, this.state.angleDeg);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.setDraft(this.state.radius, this.state.angleDeg + 5);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.setDraft(this.state.radius, this.state.angleDeg - 5);
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          this.state.muted = this.sound.toggleMute();
          this.syncUI();
        }
      }
    });

    // Resize listener
    window.addEventListener('resize', () => {
      this.renderer.resize();
    });
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.state;
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.renderer.render(this.state, this.getCurrentOrder(), this.hoveredHandle);
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      setDraft: (r: number, a: number) => this.setDraft(r, a),
      toggleUnit: () => this.toggleUnit(),
      submitCurrentOrder: () => this.submitCurrentOrder(),
      advanceOrder: () => this.advanceOrder(),
    };
    window.game = handle;
  }

  private step(dt: number): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this.renderer.update(clampedDt);
  }

  private startLoop(): void {
    const tick = (ts: number) => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;

      if (!this.paused) {
        this.step(dt);
      }
      this.renderer.render(this.state, this.getCurrentOrder(), this.hoveredHandle);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font promise rejects
    }
  }
  new RadialCanopyGame();
}

void boot();
