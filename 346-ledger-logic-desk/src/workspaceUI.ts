import { SCENARIOS } from './scenarios';
import type { BriefToken, EquationPart, EquationSlotDef, ScenarioDef, ValidationResult } from './types';

export interface WorkspaceCallbacks {
  onHighlight: () => void;
  onPickup: () => void;
  onDrop: () => void;
  onRemove: () => void;
  onError: () => void;
  onCheckStep: (stepIndex: number) => void;
  onApprove: (scenarioId: string, cleanFirstTry: boolean) => void;
  onScenarioChange: (index: number) => void;
  onToggleRadio: () => void;
  onToggleMute: () => void;
  onRestartShift: () => void;
  onStateChanged: () => void;
}

interface DragState {
  tokenId: string;
  sourceSlotId: string | null;
  pointerId: number;
  startX: number;
  startY: number;
  dragging: boolean;
  ghostEl: HTMLDivElement | null;
  hoveredSlotId: string | null;
}

export class WorkspaceUI {
  private callbacks: WorkspaceCallbacks;

  private scenarioIndex = 0;
  private highlightedIds = new Set<string>();
  private selectedTokenId: string | null = null;
  private placements: Record<string, string | null> = {};
  private wrongSlotIds = new Set<string>();
  private emptySlotIds = new Set<string>();
  private flaggedSentenceIds = new Set<string>();
  private verifiedSentenceCount = 0;
  private verified = false;
  private attemptsOnCurrent = 0;
  private solvedIds = new Set<string>();
  private cleanApprovals = 0;
  private score = 0;
  private verifyTimers: number[] = [];

  private drag: DragState | null = null;
  private isCoarsePointer = false;

  // DOM refs
  private caseTabsEl: HTMLElement;
  private scoreValueEl: HTMLElement;
  private progressValueEl: HTMLElement;
  private radioBtnEl: HTMLButtonElement;
  private radioStatusEl: HTMLElement;
  private muteBtnEl: HTMLButtonElement;

  private briefDeptEl: HTMLElement;
  private briefTitleEl: HTMLElement;
  private briefBadgeEl: HTMLElement;
  private briefSentencesEl: HTMLElement;
  private tokenTrayEl: HTMLElement;
  private trayHintEl: HTMLElement;

  private eqCategoryEl: HTMLElement;
  private eqObjectiveEl: HTMLElement;
  private eqFrameEl: HTMLElement;
  private balanceBeamGroupEl: SVGGElement;
  private balanceLhsTextEl: HTMLElement;
  private balanceRhsTextEl: HTMLElement;
  private balanceStateTextEl: HTMLElement;
  private feedbackBannerEl: HTMLElement;
  private solutionCardEl: HTMLElement;
  private approvedStampEl: HTMLElement;

  private runBtnEl: HTMLButtonElement;
  private resetBtnEl: HTMLButtonElement;
  private nextBtnEl: HTMLButtonElement;

  private summaryModalEl: HTMLElement;
  private summaryScoreEl: HTMLElement;
  private summaryCleanEl: HTMLElement;
  private summaryListEl: HTMLElement;
  private replayBtnEl: HTMLButtonElement;

  constructor(callbacks: WorkspaceCallbacks) {
    this.callbacks = callbacks;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.caseTabsEl = this.mustGet('case-tabs');
    this.scoreValueEl = this.mustGet('score-value');
    this.progressValueEl = this.mustGet('progress-value');
    this.radioBtnEl = this.mustGet('radio-toggle-btn') as HTMLButtonElement;
    this.radioStatusEl = this.mustGet('radio-status-text');
    this.muteBtnEl = this.mustGet('mute-btn') as HTMLButtonElement;

    this.briefDeptEl = this.mustGet('brief-dept');
    this.briefTitleEl = this.mustGet('brief-title');
    this.briefBadgeEl = this.mustGet('brief-badge');
    this.briefSentencesEl = this.mustGet('brief-sentences');
    this.tokenTrayEl = this.mustGet('token-tray');
    this.trayHintEl = this.mustGet('tray-hint');

    this.eqCategoryEl = this.mustGet('eq-category');
    this.eqObjectiveEl = this.mustGet('eq-objective');
    this.eqFrameEl = this.mustGet('eq-frame');
    this.balanceBeamGroupEl = document.getElementById('balance-beam-group') as unknown as SVGGElement;
    this.balanceLhsTextEl = this.mustGet('balance-lhs-label');
    this.balanceRhsTextEl = this.mustGet('balance-rhs-label');
    this.balanceStateTextEl = this.mustGet('balance-status-label');
    this.feedbackBannerEl = this.mustGet('feedback-banner');
    this.solutionCardEl = this.mustGet('solution-card');
    this.approvedStampEl = this.mustGet('approved-stamp');

    this.runBtnEl = this.mustGet('run-sim-btn') as HTMLButtonElement;
    this.resetBtnEl = this.mustGet('reset-slots-btn') as HTMLButtonElement;
    this.nextBtnEl = this.mustGet('next-case-btn') as HTMLButtonElement;

    this.summaryModalEl = this.mustGet('summary-modal');
    this.summaryScoreEl = this.mustGet('summary-score');
    this.summaryCleanEl = this.mustGet('summary-clean');
    this.summaryListEl = this.mustGet('summary-cases-list');
    this.replayBtnEl = this.mustGet('replay-shift-btn') as HTMLButtonElement;

    this.bindStaticEvents();
    this.loadScenario(0);
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private bindStaticEvents(): void {
    this.radioBtnEl.addEventListener('click', () => this.callbacks.onToggleRadio());
    this.muteBtnEl.addEventListener('click', () => this.callbacks.onToggleMute());

    this.runBtnEl.addEventListener('click', () => this.runSimulation());
    this.resetBtnEl.addEventListener('click', () => this.resetCurrentSlots());
    this.nextBtnEl.addEventListener('click', () => this.advanceScenario());
    this.replayBtnEl.addEventListener('click', () => {
      this.summaryModalEl.classList.add('hidden');
      this.resetAllProgress();
      this.callbacks.onRestartShift();
    });

    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  hydrateProgress(solvedIds: string[], bestScore: number): void {
    this.solvedIds = new Set(solvedIds.filter((id) => SCENARIOS.some((s) => s.id === id)));
    this.score = Math.max(this.score, bestScore);
    this.renderHeader();
  }

  getScenario(): ScenarioDef {
    return SCENARIOS[this.scenarioIndex];
  }

  getScenarioIndex(): number {
    return this.scenarioIndex;
  }

  getScore(): number {
    return this.score;
  }

  getSolvedIds(): string[] {
    return Array.from(this.solvedIds);
  }

  getCleanApprovals(): number {
    return this.cleanApprovals;
  }

  getHighlightedCount(): number {
    return this.highlightedIds.size;
  }

  getPlacedCount(): number {
    return Object.values(this.placements).filter(Boolean).length;
  }

  isVerified(): boolean {
    return this.verified;
  }

  setRadioVisual(playing: boolean, muted: boolean): void {
    this.radioBtnEl.classList.toggle('is-playing', playing);
    this.radioBtnEl.setAttribute('aria-pressed', String(playing));
    this.radioStatusEl.textContent = playing ? 'LO-FI ON' : 'RADIO OFF';
    this.muteBtnEl.textContent = muted ? 'Muted' : 'SFX On';
    this.muteBtnEl.classList.toggle('is-muted', muted);
  }

  resetAllProgress(): void {
    this.solvedIds.clear();
    this.score = 0;
    this.cleanApprovals = 0;
    this.loadScenario(0);
  }

  loadScenario(index: number): void {
    this.clearVerifyTimers();
    this.scenarioIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
    const sc = this.getScenario();

    this.highlightedIds.clear();
    this.selectedTokenId = null;
    this.placements = {};
    for (const slot of sc.slots) {
      this.placements[slot.id] = null;
    }
    this.wrongSlotIds.clear();
    this.emptySlotIds.clear();
    this.flaggedSentenceIds.clear();
    this.verifiedSentenceCount = 0;
    this.verified = false;
    this.attemptsOnCurrent = 0;

    this.summaryModalEl.classList.add('hidden');
    this.approvedStampEl.classList.remove('is-stamped');
    this.solutionCardEl.classList.add('hidden');
    this.nextBtnEl.classList.add('hidden');
    this.runBtnEl.classList.remove('hidden');
    this.resetBtnEl.disabled = false;

    this.setFeedback(
      'neutral',
      this.isCoarsePointer
        ? 'Tap highlighted quantities in the brief, then drag or tap slots to assemble the equation.'
        : 'Click quantities in the brief to highlight them, then drag (or click) into the equation frame.'
    );

    this.renderAll();
    this.callbacks.onScenarioChange(this.scenarioIndex);
    this.callbacks.onStateChanged();
  }

  private clearVerifyTimers(): void {
    for (const id of this.verifyTimers) {
      window.clearTimeout(id);
    }
    this.verifyTimers = [];
  }

  private resetCurrentSlots(): void {
    if (this.verified) return;
    const sc = this.getScenario();
    for (const slot of sc.slots) {
      this.placements[slot.id] = null;
    }
    this.wrongSlotIds.clear();
    this.emptySlotIds.clear();
    this.flaggedSentenceIds.clear();
    this.selectedTokenId = null;
    this.callbacks.onRemove();
    this.setFeedback('neutral', 'Slots cleared. Drag or select tokens to rebuild the equation.');
    this.renderAll();
    this.callbacks.onStateChanged();
  }

  private getTokensMap(sc: ScenarioDef): Record<string, BriefToken> {
    const map: Record<string, BriefToken> = {};
    for (const t of sc.tokens) {
      map[t.id] = t;
    }
    return map;
  }

  private findSlotHoldingToken(tokenId: string): string | null {
    for (const [slotId, tid] of Object.entries(this.placements)) {
      if (tid === tokenId) return slotId;
    }
    return null;
  }

  private highlightToken(tokenId: string): void {
    if (this.verified) return;
    const wasHighlighted = this.highlightedIds.has(tokenId);
    this.highlightedIds.add(tokenId);
    if (!this.findSlotHoldingToken(tokenId)) {
      this.selectedTokenId = this.selectedTokenId === tokenId && wasHighlighted ? null : tokenId;
    }
    this.callbacks.onHighlight();
    this.renderBrief();
    this.renderTray();
    this.renderEquationFrame();
    this.callbacks.onStateChanged();
  }

  private placeTokenInSlot(tokenId: string, targetSlotId: string, fromSlotId: string | null = null): void {
    if (this.verified) return;
    this.highlightedIds.add(tokenId);

    const existingInTarget = this.placements[targetSlotId];
    const currentHolder = fromSlotId ?? this.findSlotHoldingToken(tokenId);

    if (currentHolder && currentHolder !== targetSlotId) {
      // Swap if target had a token
      this.placements[currentHolder] = existingInTarget ?? null;
    }
    this.placements[targetSlotId] = tokenId;

    this.selectedTokenId = null;
    this.wrongSlotIds.delete(targetSlotId);
    this.emptySlotIds.delete(targetSlotId);
    this.flaggedSentenceIds.clear();

    this.callbacks.onDrop();
    this.renderAll();
    this.callbacks.onStateChanged();
  }

  private removeTokenFromSlot(slotId: string): void {
    if (this.verified) return;
    const tokenId = this.placements[slotId];
    if (!tokenId) return;
    this.placements[slotId] = null;
    this.wrongSlotIds.delete(slotId);
    this.flaggedSentenceIds.clear();
    this.callbacks.onRemove();
    this.renderAll();
    this.callbacks.onStateChanged();
  }

  /** Validate current placements against the scenario's equation structure */
  validateCurrent(): ValidationResult {
    const sc = this.getScenario();
    const tokensById = this.getTokensMap(sc);
    const emptySlotIds: string[] = [];
    const wrongSlotIds: string[] = [];
    const flaggedSentenceIds = new Set<string>();
    const hints: string[] = [];

    for (const slot of sc.slots) {
      if (!this.placements[slot.id]) {
        emptySlotIds.push(slot.id);
      }
    }

    if (emptySlotIds.length > 0) {
      return {
        ok: false,
        emptySlotIds,
        wrongSlotIds: [],
        flaggedSentenceIds: [],
        hint: `Fill all ${sc.slots.length} equation slots before running the simulation.`,
      };
    }

    const usedInCommutativeGroup: Record<string, Set<string>> = {};

    for (const slot of sc.slots) {
      const placedId = this.placements[slot.id]!;
      let valid = slot.acceptedTokenIds.includes(placedId);

      if (valid && slot.commutativeGroup) {
        usedInCommutativeGroup[slot.commutativeGroup] ??= new Set();
        if (usedInCommutativeGroup[slot.commutativeGroup].has(placedId)) {
          valid = false;
        } else {
          usedInCommutativeGroup[slot.commutativeGroup].add(placedId);
        }
      }

      if (!valid) {
        wrongSlotIds.push(slot.id);
        const placedToken = tokensById[placedId];
        if (placedToken) {
          flaggedSentenceIds.add(placedToken.sentenceId);
        }
        // Also flag sentence of the expected token
        const expectedToken = tokensById[slot.acceptedTokenIds[0]];
        if (expectedToken) {
          flaggedSentenceIds.add(expectedToken.sentenceId);
        }
        const specificHint = slot.mismatchHints[placedId] ?? slot.defaultMismatchHint;
        if (!hints.includes(specificHint)) {
          hints.push(specificHint);
        }
      }
    }

    if (wrongSlotIds.length > 0) {
      return {
        ok: false,
        emptySlotIds: [],
        wrongSlotIds,
        flaggedSentenceIds: Array.from(flaggedSentenceIds),
        hint: hints[0] ?? 'Check the highlighted units and try again.',
      };
    }

    return {
      ok: true,
      emptySlotIds: [],
      wrongSlotIds: [],
      flaggedSentenceIds: [],
      hint: 'All quantities and units verified! Equation balanced.',
    };
  }

  runSimulation(): void {
    if (this.verified) return;
    this.attemptsOnCurrent += 1;
    const result = this.validateCurrent();

    this.emptySlotIds = new Set(result.emptySlotIds);
    this.wrongSlotIds = new Set(result.wrongSlotIds);
    this.flaggedSentenceIds = new Set(result.flaggedSentenceIds);

    if (!result.ok) {
      this.callbacks.onError();
      this.setFeedback('error', result.hint);
      this.renderBrief();
      this.renderEquationFrame();
      this.renderBalanceScale();
      this.eqFrameEl.classList.remove('shake');
      void this.eqFrameEl.offsetWidth;
      this.eqFrameEl.classList.add('shake');
      this.callbacks.onStateChanged();
      return;
    }

    // Success!
    this.verified = true;
    const sc = this.getScenario();
    const isNewSolve = !this.solvedIds.has(sc.id);
    const cleanFirstTry = this.attemptsOnCurrent === 1;

    if (isNewSolve) {
      this.solvedIds.add(sc.id);
      const earned = cleanFirstTry ? 250 : 175;
      this.score += earned;
      if (cleanFirstTry) {
        this.cleanApprovals += 1;
      }
    }

    this.runBtnEl.classList.add('hidden');
    this.resetBtnEl.disabled = true;
    this.setFeedback('success', `Balanced! ${sc.solution.solvedValueText} — verifying every sentence in brief...`);
    this.renderHeader();
    this.renderEquationFrame();
    this.renderBalanceScale();

    // Sequential sentence verification checkmarks
    this.verifiedSentenceCount = 0;
    sc.sentences.forEach((_, idx) => {
      const tid = window.setTimeout(() => {
        this.verifiedSentenceCount = idx + 1;
        this.callbacks.onCheckStep(idx);
        this.renderBrief();
      }, 180 + idx * 240);
      this.verifyTimers.push(tid);
    });

    // Stamp APPROVED + show solution card + Next button
    const stampDelay = 260 + sc.sentences.length * 240;
    const stampTid = window.setTimeout(() => {
      this.approvedStampEl.classList.add('is-stamped');
      this.setFeedback(
        'success',
        `Verified! All ${sc.sentences.length} sentences confirmed — ledger stamped APPROVED.`
      );
      this.renderSolutionCard(sc);
      this.solutionCardEl.classList.remove('hidden');

      const allSolved = this.solvedIds.size >= SCENARIOS.length;
      const isLast = this.scenarioIndex >= SCENARIOS.length - 1;
      this.nextBtnEl.textContent = allSolved && isLast ? 'View Shift Summary →' : isLast ? 'Review Next Unsolved →' : 'Next Brief →';
      this.nextBtnEl.classList.remove('hidden');

      this.callbacks.onApprove(sc.id, cleanFirstTry);
      this.callbacks.onStateChanged();
    }, stampDelay);
    this.verifyTimers.push(stampTid);
  }

  /** Instant deterministic solve helper exposed for automated playtesting */
  autoSolveCurrentForTest(): void {
    const sc = this.getScenario();
    const used = new Set<string>();
    for (const slot of sc.slots) {
      const tokenId = slot.acceptedTokenIds.find((id) => !used.has(id)) ?? slot.acceptedTokenIds[0];
      used.add(tokenId);
      this.highlightedIds.add(tokenId);
      this.placements[slot.id] = tokenId;
    }
    this.renderAll();
    this.runSimulation();
  }

  private advanceScenario(): void {
    if (this.solvedIds.size >= SCENARIOS.length) {
      this.openSummaryModal();
      return;
    }
    const nextUnsolved = SCENARIOS.findIndex((s, i) => i > this.scenarioIndex && !this.solvedIds.has(s.id));
    if (nextUnsolved !== -1) {
      this.loadScenario(nextUnsolved);
      return;
    }
    const firstUnsolved = SCENARIOS.findIndex((s) => !this.solvedIds.has(s.id));
    if (firstUnsolved !== -1) {
      this.loadScenario(firstUnsolved);
    } else {
      this.openSummaryModal();
    }
  }

  private openSummaryModal(): void {
    this.summaryScoreEl.textContent = String(this.score);
    this.summaryCleanEl.textContent = `${this.cleanApprovals} / ${SCENARIOS.length}`;
    this.summaryListEl.innerHTML = '';
    for (const sc of SCENARIOS) {
      const row = document.createElement('div');
      row.className = 'summary-case-row';
      row.innerHTML = `
        <span class="summary-check">✓</span>
        <div class="summary-case-info">
          <strong>${sc.title}</strong>
          <span>${sc.solution.equationExpanded} → <em>${sc.solution.solvedValueText}</em></span>
        </div>
      `;
      this.summaryListEl.appendChild(row);
    }
    this.summaryModalEl.classList.remove('hidden');
    this.callbacks.onStateChanged();
  }

  isSummaryOpen(): boolean {
    return !this.summaryModalEl.classList.contains('hidden');
  }

  private setFeedback(kind: 'neutral' | 'error' | 'success', text: string): void {
    this.feedbackBannerEl.className = `feedback-banner is-${kind}`;
    this.feedbackBannerEl.textContent = text;
  }

  private renderAll(): void {
    this.renderHeader();
    this.renderBrief();
    this.renderTray();
    this.renderEquationFrame();
    this.renderBalanceScale();
  }

  private renderHeader(): void {
    this.scoreValueEl.textContent = String(this.score);
    this.progressValueEl.textContent = `${this.solvedIds.size}/${SCENARIOS.length}`;

    this.caseTabsEl.innerHTML = '';
    SCENARIOS.forEach((sc, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'case-tab';
      if (idx === this.scenarioIndex) btn.classList.add('is-active');
      if (this.solvedIds.has(sc.id)) btn.classList.add('is-solved');
      btn.innerHTML = `${this.solvedIds.has(sc.id) ? '<span class="tab-check">✓</span>' : ''}${sc.shortName}`;
      btn.addEventListener('click', () => {
        if (idx !== this.scenarioIndex) {
          this.callbacks.onHighlight();
          this.loadScenario(idx);
        }
      });
      this.caseTabsEl.appendChild(btn);
    });
  }

  private renderBrief(): void {
    const sc = this.getScenario();
    const tokensById = this.getTokensMap(sc);
    this.briefDeptEl.textContent = `${sc.numberLabel} · ${sc.department}`;
    this.briefTitleEl.textContent = sc.title;
    this.briefBadgeEl.textContent = this.solvedIds.has(sc.id) ? 'APPROVED' : 'PENDING REVIEW';
    this.briefBadgeEl.classList.toggle('is-approved', this.solvedIds.has(sc.id));

    this.briefSentencesEl.innerHTML = '';
    sc.sentences.forEach((sentence, idx) => {
      const row = document.createElement('div');
      row.className = 'brief-sentence';
      if (this.flaggedSentenceIds.has(sentence.id)) {
        row.classList.add('is-flagged');
      }
      const isSentenceVerified = this.verified && idx < this.verifiedSentenceCount;
      if (isSentenceVerified) {
        row.classList.add('is-verified');
      }

      const p = document.createElement('p');
      p.className = 'sentence-copy';
      for (const seg of sentence.segments) {
        if (seg.text) {
          p.appendChild(document.createTextNode(seg.text));
        } else if (seg.tokenId) {
          const token = tokensById[seg.tokenId];
          if (token) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'inline-token';
            chip.dataset.tokenId = token.id;
            chip.textContent = token.inlineText;

            const isHighlighted = this.highlightedIds.has(token.id);
            const isPlaced = Boolean(this.findSlotHoldingToken(token.id));
            if (isHighlighted) chip.classList.add('is-highlighted');
            if (isPlaced) chip.classList.add('is-placed');
            if (this.selectedTokenId === token.id) chip.classList.add('is-selected');

            chip.addEventListener('pointerdown', (e) => this.startTokenDrag(e, token.id, null, true));
            p.appendChild(chip);
          }
        }
      }
      row.appendChild(p);

      if (isSentenceVerified) {
        const proof = document.createElement('div');
        proof.className = 'sentence-proof';
        proof.innerHTML = `<span class="proof-check">✓</span> ${sentence.verificationProof}`;
        row.appendChild(proof);
      }

      this.briefSentencesEl.appendChild(row);
    });
  }

  private renderTray(): void {
    const sc = this.getScenario();
    const highlightedTokens = sc.tokens.filter((t) => this.highlightedIds.has(t.id));

    if (highlightedTokens.length === 0) {
      this.trayHintEl.textContent = `Highlight quantities in the brief above (0/${sc.tokens.length} extracted)`;
    } else {
      const remaining = highlightedTokens.filter((t) => !this.findSlotHoldingToken(t.id)).length;
      this.trayHintEl.textContent =
        remaining > 0
          ? `Extracted tokens (${highlightedTokens.length}/${sc.tokens.length}) — drag or tap a slot:`
          : `All highlighted tokens placed (${highlightedTokens.length}/${sc.tokens.length})`;
    }

    this.tokenTrayEl.innerHTML = '';
    for (const token of sc.tokens) {
      const isHighlighted = this.highlightedIds.has(token.id);
      const isPlaced = Boolean(this.findSlotHoldingToken(token.id));
      if (!isHighlighted) continue;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'tray-token';
      card.dataset.tokenId = token.id;
      if (isPlaced) card.classList.add('is-used');
      if (this.selectedTokenId === token.id) card.classList.add('is-selected');
      card.innerHTML = `
        <span class="token-val">${token.chipLabel}</span>
        <span class="token-unit">${token.unit}</span>
      `;
      card.addEventListener('pointerdown', (e) => {
        if (isPlaced || this.verified) return;
        this.startTokenDrag(e, token.id, null, false);
      });
      this.tokenTrayEl.appendChild(card);
    }
  }

  private renderEquationFrame(): void {
    const sc = this.getScenario();
    const tokensById = this.getTokensMap(sc);
    const slotsById: Record<string, EquationSlotDef> = {};
    for (const s of sc.slots) slotsById[s.id] = s;

    this.eqCategoryEl.textContent = sc.categoryLabel;
    this.eqObjectiveEl.textContent = sc.objective;

    this.eqFrameEl.innerHTML = '';

    const lhsWrap = document.createElement('div');
    lhsWrap.className = 'eq-side eq-lhs';
    this.appendEquationParts(lhsWrap, sc.lhsParts, slotsById, tokensById);

    const eqBadge = document.createElement('div');
    eqBadge.className = 'eq-equals';
    eqBadge.textContent = '=';

    const rhsWrap = document.createElement('div');
    rhsWrap.className = 'eq-side eq-rhs';
    this.appendEquationParts(rhsWrap, sc.rhsParts, slotsById, tokensById);

    this.eqFrameEl.appendChild(lhsWrap);
    this.eqFrameEl.appendChild(eqBadge);
    this.eqFrameEl.appendChild(rhsWrap);
  }

  private appendEquationParts(
    container: HTMLElement,
    parts: EquationPart[],
    slotsById: Record<string, EquationSlotDef>,
    tokensById: Record<string, BriefToken>
  ): void {
    for (const part of parts) {
      if (part.kind === 'op') {
        const op = document.createElement('span');
        op.className = 'eq-op';
        op.textContent = part.text;
        container.appendChild(op);
      } else if (part.kind === 'var') {
        const v = document.createElement('span');
        v.className = 'eq-fixed-var';
        v.textContent = part.text;
        container.appendChild(v);
      } else if (part.kind === 'slot') {
        const slot = slotsById[part.slotId];
        if (!slot) continue;
        const placedId = this.placements[slot.id];
        const placedToken = placedId ? tokensById[placedId] : null;

        const slotEl = document.createElement('div');
        slotEl.className = 'eq-slot';
        slotEl.dataset.slotId = slot.id;
        if (placedToken) slotEl.classList.add('is-filled');
        if (this.wrongSlotIds.has(slot.id)) slotEl.classList.add('is-error');
        if (this.emptySlotIds.has(slot.id)) slotEl.classList.add('is-empty-error');
        if (this.verified) slotEl.classList.add('is-verified');
        if (this.selectedTokenId && !placedToken && !this.verified) {
          slotEl.classList.add('is-target-ready');
        }

        const header = document.createElement('span');
        header.className = 'slot-label';
        header.textContent = slot.label;
        slotEl.appendChild(header);

        if (placedToken) {
          const placedChip = document.createElement('div');
          placedChip.className = 'slot-placed-chip';
          placedChip.innerHTML = `
            <span class="token-val">${placedToken.chipLabel}</span>
            <span class="token-unit">${placedToken.unit}</span>
          `;
          if (!this.verified) {
            placedChip.addEventListener('pointerdown', (e) => {
              e.stopPropagation();
              this.startTokenDrag(e, placedToken.id, slot.id, false);
            });
          }
          slotEl.appendChild(placedChip);
        } else {
          const unitEl = document.createElement('span');
          unitEl.className = 'slot-placeholder';
          unitEl.textContent = slot.unitHint;
          slotEl.appendChild(unitEl);
        }

        slotEl.addEventListener('click', () => {
          if (this.verified) return;
          if (this.selectedTokenId) {
            this.placeTokenInSlot(this.selectedTokenId, slot.id);
          } else if (placedToken) {
            this.removeTokenFromSlot(slot.id);
          }
        });

        container.appendChild(slotEl);
      }
    }
  }

  private renderBalanceScale(): void {
    const sc = this.getScenario();
    const tokensById = this.getTokensMap(sc);
    const evalRes = sc.evaluateBalance(this.placements, tokensById);

    const deg = this.verified ? 0 : Math.round(evalRes.tilt * 11);
    if (this.balanceBeamGroupEl) {
      this.balanceBeamGroupEl.setAttribute('transform', `rotate(${deg} 150 28)`);
    }

    if (this.verified) {
      this.balanceLhsTextEl.textContent = sc.solution.lhsNumericLabel;
      this.balanceRhsTextEl.textContent = sc.solution.rhsNumericLabel;
      this.balanceStateTextEl.textContent = 'BALANCED · VERIFIED';
      this.balanceStateTextEl.className = 'balance-status is-balanced';
    } else if (this.wrongSlotIds.size > 0) {
      this.balanceLhsTextEl.textContent = evalRes.lhsLabel;
      this.balanceRhsTextEl.textContent = evalRes.rhsLabel;
      this.balanceStateTextEl.textContent = 'UNBALANCED · CHECK UNITS';
      this.balanceStateTextEl.className = 'balance-status is-error';
    } else {
      this.balanceLhsTextEl.textContent = evalRes.lhsLabel;
      this.balanceRhsTextEl.textContent = evalRes.rhsLabel;
      this.balanceStateTextEl.textContent = 'MODELING LEDGER';
      this.balanceStateTextEl.className = 'balance-status';
    }
  }

  private renderSolutionCard(sc: ScenarioDef): void {
    this.solutionCardEl.innerHTML = `
      <div class="sol-top">
        <span class="sol-label">${sc.solution.variableLabel}</span>
        <strong class="sol-value">${sc.solution.solvedValueText}</strong>
      </div>
      <div class="sol-eq">${sc.solution.equationExpanded}</div>
      <div class="sol-note">${sc.solution.decisionNote}</div>
    `;
  }

  // --- Pointer Drag & Drop ---
  private startTokenDrag(
    e: PointerEvent,
    tokenId: string,
    sourceSlotId: string | null,
    fromBriefInline: boolean
  ): void {
    if (this.verified || e.button !== 0) return;
    e.preventDefault();

    this.drag = {
      tokenId,
      sourceSlotId,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dragging: false,
      ghostEl: null,
      hoveredSlotId: null,
    };

    // Remember whether this came from brief inline so a simple click highlights/selects
    (this.drag as DragState & { fromBriefInline?: boolean }).fromBriefInline = fromBriefInline;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;

    const dx = e.clientX - this.drag.startX;
    const dy = e.clientY - this.drag.startY;
    const dist = Math.hypot(dx, dy);

    if (!this.drag.dragging && dist > 6) {
      this.drag.dragging = true;
      this.highlightedIds.add(this.drag.tokenId);
      this.callbacks.onPickup();
      this.spawnDragGhost(this.drag.tokenId, e.clientX, e.clientY);
      this.renderBrief();
      this.renderTray();
    }

    if (this.drag.dragging && this.drag.ghostEl) {
      this.drag.ghostEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) rotate(-2deg)`;
      const hovered = this.findSlotUnderPoint(e.clientX, e.clientY);
      if (hovered !== this.drag.hoveredSlotId) {
        this.drag.hoveredSlotId = hovered;
        document.querySelectorAll('.eq-slot.is-drag-hover').forEach((el) => el.classList.remove('is-drag-hover'));
        if (hovered) {
          document.querySelector(`.eq-slot[data-slot-id="${hovered}"]`)?.classList.add('is-drag-hover');
        }
      }
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const drag = this.drag as DragState & { fromBriefInline?: boolean };
    this.drag = null;

    document.querySelectorAll('.eq-slot.is-drag-hover').forEach((el) => el.classList.remove('is-drag-hover'));
    if (drag.ghostEl) {
      drag.ghostEl.remove();
    }

    if (!drag.dragging) {
      // Treat as crisp click/tap
      if (drag.sourceSlotId) {
        this.removeTokenFromSlot(drag.sourceSlotId);
      } else if (drag.fromBriefInline) {
        this.highlightToken(drag.tokenId);
      } else {
        // Tray token click toggles selection
        this.selectedTokenId = this.selectedTokenId === drag.tokenId ? null : drag.tokenId;
        this.callbacks.onHighlight();
        this.renderTray();
        this.renderEquationFrame();
      }
      return;
    }

    const dropSlotId = this.findSlotUnderPoint(e.clientX, e.clientY);
    if (dropSlotId) {
      this.placeTokenInSlot(drag.tokenId, dropSlotId, drag.sourceSlotId);
    } else if (drag.sourceSlotId) {
      this.removeTokenFromSlot(drag.sourceSlotId);
    }
  };

  private spawnDragGhost(tokenId: string, x: number, y: number): void {
    const sc = this.getScenario();
    const token = sc.tokens.find((t) => t.id === tokenId);
    if (!token || !this.drag) return;

    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.innerHTML = `
      <span class="token-val">${token.chipLabel}</span>
      <span class="token-unit">${token.unit}</span>
    `;
    ghost.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(-2deg)`;
    document.body.appendChild(ghost);
    this.drag.ghostEl = ghost;
  }

  private findSlotUnderPoint(x: number, y: number): string | null {
    const slots = document.querySelectorAll<HTMLElement>('.eq-slot');
    for (const el of slots) {
      const rect = el.getBoundingClientRect();
      // Generous 10px padding for effortless drop feel
      if (x >= rect.left - 10 && x <= rect.right + 10 && y >= rect.top - 10 && y <= rect.bottom + 10) {
        return el.dataset.slotId ?? null;
      }
    }
    return null;
  }

  dispose(): void {
    this.clearVerifyTimers();
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }
}
