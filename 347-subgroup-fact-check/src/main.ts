import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { NewsroomAudio } from './audio';
import { AUDIT_CASES, getTableTotals } from './cases';
import { AuditChartRenderer, EditorialBackdrop } from './chartCanvas';
import type {
  AuditCase,
  AuditStep,
  FilterAxis,
  GameHandle,
  RuntimeGameState,
  SavedRecords,
} from './types';

const STORAGE_KEY = 'subgroup_fact_check_records_v1';

const DEFAULT_RECORDS: SavedRecords = {
  bestScore: 0,
  bestAccuracy: 0,
  shiftsCompleted: 0,
};

function computeRank(accuracy: number): string {
  if (accuracy >= 92) return 'CHIEF DATA EDITOR';
  if (accuracy >= 78) return 'SENIOR FACT-CHECKER';
  if (accuracy >= 60) return 'COPY DESK ANALYST';
  return 'JUNIOR NEWSROOM INTERN';
}

class SubgroupFactCheckApp {
  private audio = new NewsroomAudio();
  private backdrop: EditorialBackdrop;
  private chart: AuditChartRenderer;
  private records: SavedRecords = { ...DEFAULT_RECORDS };
  private wrongIds = new Set<string>();
  private rafId = 0;
  private lastTimestamp = 0;

  readonly state: RuntimeGameState = {
    screen: 'title',
    score: 0,
    lives: 3,
    streak: 0,
    bestStreak: 0,
    caseIndex: 0,
    totalCases: AUDIT_CASES.length,
    step: 'filter',
    correctSteps: 0,
    totalAttempts: 0,
    mistakesOnCurrentStep: 0,
    casesAudited: 0,
    casesClean: 0,
    muted: false,
    paused: false,
    elapsedSeconds: 0,
    player: {
      x: 0,
      y: 0,
      rank: 'COPY DESK ANALYST',
    },
  };

  // DOM refs
  private titleScreen = document.getElementById('title-screen') as HTMLElement;
  private gameScreen = document.getElementById('game-screen') as HTMLElement;
  private summaryScreen = document.getElementById('summary-screen') as HTMLElement;
  private bestRecordEl = document.getElementById('best-record') as HTMLElement;

  private hudCase = document.getElementById('hud-case') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private hudStreak = document.getElementById('hud-streak') as HTMLElement;
  private hudAcc = document.getElementById('hud-acc') as HTMLElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private caseDesk = document.getElementById('case-desk') as HTMLElement;
  private caseSample = document.getElementById('case-sample') as HTMLElement;
  private headlineText = document.getElementById('headline-text') as HTMLElement;
  private verdictStamp = document.getElementById('verdict-stamp') as HTMLElement;
  private promptText = document.getElementById('prompt-text') as HTMLElement;

  private filterStatus = document.getElementById('filter-status') as HTMLElement;
  private freqTable = document.getElementById('freq-table') as HTMLTableElement;
  private feedbackBar = document.getElementById('feedback-bar') as HTMLElement;
  private auditActionArea = document.getElementById('audit-action-area') as HTMLElement;

  private stepPill1 = document.getElementById('step-pill-1') as HTMLElement;
  private stepPill2 = document.getElementById('step-pill-2') as HTMLElement;
  private stepPill3 = document.getElementById('step-pill-3') as HTMLElement;

  private sumRank = document.getElementById('summary-rank') as HTMLElement;
  private sumSub = document.getElementById('summary-sub') as HTMLElement;
  private sumCases = document.getElementById('sum-cases') as HTMLElement;
  private sumAcc = document.getElementById('sum-acc') as HTMLElement;
  private sumScore = document.getElementById('sum-score') as HTMLElement;
  private sumBest = document.getElementById('sum-best') as HTMLElement;

  constructor() {
    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    const chartCanvas = document.getElementById('chart-canvas') as HTMLCanvasElement;
    this.backdrop = new EditorialBackdrop(bgCanvas);
    this.chart = new AuditChartRenderer(chartCanvas);

    this.bindEvents();
    this.exposeWindowHandle();
    void this.initAsync();
    this.startLoop();
  }

  private async initAsync(): Promise<void> {
    await Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      this.audio.preload(),
      this.hydrateRecords(),
    ]);
    this.state.muted = this.audio.isMuted();
    this.updateMuteButton();
    this.renderBestRecordLine();
    this.backdrop.resize();
    this.chart.resize();
  }

  private async hydrateRecords(): Promise<void> {
    const loaded = await loadState<SavedRecords>(STORAGE_KEY, DEFAULT_RECORDS);
    if (loaded && typeof loaded === 'object') {
      this.records = {
        bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
        bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
        shiftsCompleted: Number.isFinite(loaded.shiftsCompleted) ? loaded.shiftsCompleted : 0,
      };
    }
  }

  private renderBestRecordLine(): void {
    if (this.records.shiftsCompleted > 0) {
      this.bestRecordEl.textContent = `Best Score: ${this.records.bestScore} • Best Accuracy: ${this.records.bestAccuracy}% • ${AUDIT_CASES.length} Cases`;
    } else {
      this.bestRecordEl.textContent = `${AUDIT_CASES.length} Survey Cases • Newsroom Shift Ready`;
    }
  }

  private bindEvents(): void {
    const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    const btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

    btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startShift();
    });

    btnReplay.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startShift();
    });

    this.btnMute.addEventListener('click', () => {
      this.state.muted = this.audio.toggleMute();
      this.updateMuteButton();
    });

    window.addEventListener('resize', () => {
      this.backdrop.resize();
      this.chart.resize();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.state.muted = this.audio.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startShift();
        return;
      }
      if (this.state.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startShift();
        return;
      }
      if (this.state.screen !== 'playing') return;

      const c = this.getCurrentCase();
      if (this.state.step === 'verdict' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.nextCase();
        return;
      }
      if (this.state.step === 'percent') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < c.percentOptions.length) {
          this.selectPercent(c.percentOptions[idx].id);
        }
      } else if (this.state.step === 'moe') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < c.moeOptions.length) {
          this.selectMoe(c.moeOptions[idx].id);
        }
      }
    });
  }

  private exposeWindowHandle(): void {
    const handle: GameHandle = {
      state: this.state,
      sim: (seconds: number) => {
        const dt = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
        const stepSize = 1 / 60;
        let rem = dt;
        while (rem > 0) {
          const slice = Math.min(stepSize, rem);
          this.tick(slice);
          rem -= slice;
        }
      },
      pause: () => {
        this.state.paused = true;
      },
      resume: () => {
        this.state.paused = false;
      },
      startShift: () => this.startShift(),
      selectFilter: (axis, index) => this.selectFilter(axis, index),
      selectPercent: (optionId) => this.selectPercent(optionId),
      selectMoe: (optionId) => this.selectMoe(optionId),
      nextCase: () => this.nextCase(),
    };
    window.game = handle;
  }

  private startLoop(): void {
    const frame = (ts: number) => {
      if (!this.lastTimestamp) this.lastTimestamp = ts;
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1000));
      this.lastTimestamp = ts;
      if (!this.state.paused) {
        this.tick(dt);
      }
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  private tick(dt: number): void {
    this.state.elapsedSeconds += dt;
    this.backdrop.tick(dt);
    if (this.state.screen === 'playing') {
      this.chart.tick(dt);
    }
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = this.state.muted ? 'MUTED' : 'SFX ON';
  }

  private getCurrentCase(): AuditCase {
    return AUDIT_CASES[Math.min(this.state.caseIndex, AUDIT_CASES.length - 1)];
  }

  private getAccuracy(): number {
    if (this.state.totalAttempts === 0) return 100;
    return Math.round((this.state.correctSteps / this.state.totalAttempts) * 100);
  }

  private updateHud(): void {
    this.hudCase.textContent = `CASE ${this.state.caseIndex + 1} / ${AUDIT_CASES.length}`;
    this.hudScore.textContent = String(this.state.score);
    this.hudStreak.textContent = String(this.state.streak);
    const acc = this.getAccuracy();
    this.hudAcc.textContent = `${acc}%`;
    this.state.player.rank = computeRank(acc);
  }

  private setFeedback(message: string, tone: 'neutral' | 'error' | 'success'): void {
    this.feedbackBar.textContent = message;
    this.feedbackBar.classList.remove('is-error', 'is-success');
    if (tone === 'error') this.feedbackBar.classList.add('is-error');
    if (tone === 'success') this.feedbackBar.classList.add('is-success');
  }

  startShift(): void {
    this.state.screen = 'playing';
    this.state.score = 0;
    this.state.lives = 3;
    this.state.streak = 0;
    this.state.bestStreak = 0;
    this.state.caseIndex = 0;
    this.state.step = 'filter';
    this.state.correctSteps = 0;
    this.state.totalAttempts = 0;
    this.state.mistakesOnCurrentStep = 0;
    this.state.casesAudited = 0;
    this.state.casesClean = 0;
    this.wrongIds.clear();

    this.titleScreen.classList.add('hidden');
    this.summaryScreen.classList.add('hidden');
    this.gameScreen.classList.remove('hidden');

    this.loadCase(0);
    // Ensure canvas measures cleanly after becoming visible
    requestAnimationFrame(() => {
      this.chart.resize();
      this.backdrop.resize();
    });
  }

  private loadCase(index: number): void {
    this.state.caseIndex = index;
    this.state.step = 'filter';
    this.state.mistakesOnCurrentStep = 0;
    this.wrongIds.clear();

    const c = this.getCurrentCase();
    this.caseDesk.textContent = c.desk;
    this.caseSample.textContent = c.sampleNote;
    this.headlineText.textContent = c.draftHeadline;
    this.headlineText.classList.remove('corrected');
    this.verdictStamp.classList.add('hidden');
    this.verdictStamp.classList.remove('verified');
    this.promptText.textContent = c.conditionalPrompt;

    this.chart.setCaseState(c, 'filter', true);
    this.setFeedback(
      `Step 1: Click the exact row or column header for "${c.givenPhrase}" to isolate the true denominator.`,
      'neutral',
    );

    this.updateHud();
    this.renderStepPills();
    this.renderTable();
    this.renderActionPanel();
  }

  private renderStepPills(): void {
    const step = this.state.step;
    const setPill = (el: HTMLElement, status: 'idle' | 'active' | 'done') => {
      el.classList.remove('active', 'done');
      if (status !== 'idle') el.classList.add(status);
    };
    setPill(this.stepPill1, step === 'filter' ? 'active' : 'done');
    setPill(
      this.stepPill2,
      step === 'filter' ? 'idle' : step === 'percent' ? 'active' : 'done',
    );
    setPill(
      this.stepPill3,
      step === 'moe' ? 'active' : step === 'verdict' ? 'done' : 'idle',
    );
  }

  private renderTable(): void {
    const c = this.getCurrentCase();
    const { rowTotals, colTotals, grandTotal } = getTableTotals(c);
    const locked = this.state.step !== 'filter';

    this.filterStatus.textContent = locked
      ? `LOCKED: ${c.filterAxis === 'row' ? c.rowLabels[c.filterIndex] : c.colLabels[c.filterIndex]}`
      : 'CLICK ROW OR COL HEADER';
    this.filterStatus.classList.toggle('locked', locked);

    const isCellLit = (r: number, col: number): boolean => {
      if (!locked) return false;
      return c.filterAxis === 'row' ? r === c.filterIndex : col === c.filterIndex;
    };

    const isCellDim = (r: number, col: number): boolean => locked && !isCellLit(r, col);

    const isRowTotalLit = (r: number): boolean =>
      locked && c.filterAxis === 'row' && r === c.filterIndex;
    const isColTotalLit = (col: number): boolean =>
      locked && c.filterAxis === 'col' && col === c.filterIndex;

    const showNumerator = locked;

    this.freqTable.innerHTML = '';

    // THEAD
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');

    const corner = document.createElement('th');
    corner.className = 'corner-cell';
    corner.innerHTML = `<strong>${c.rowHeaderTitle}</strong><br>× ${c.colHeaderTitle}`;
    headRow.appendChild(corner);

    c.colLabels.forEach((colLabel, ci) => {
      const th = document.createElement('th');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.dataset.axis = 'col';
      btn.dataset.index = String(ci);

      if (!locked) {
        btn.classList.add('step1-pulse');
      } else if (c.filterAxis === 'col' && c.filterIndex === ci) {
        btn.classList.add('locked-header');
      } else if (c.filterAxis === 'col') {
        th.classList.add('cell-dimmed');
      }

      btn.innerHTML = `<span>${colLabel}</span><span class="filter-hint">${
        locked && c.filterAxis === 'col' && c.filterIndex === ci ? 'SUBGROUP ✓' : 'FILTER COL'
      }</span>`;
      btn.disabled = locked;
      btn.addEventListener('click', () => this.selectFilter('col', ci));
      th.appendChild(btn);
      headRow.appendChild(th);
    });

    const rowTotTh = document.createElement('th');
    rowTotTh.className = 'total-header-cell';
    if (locked && c.filterAxis === 'col') rowTotTh.classList.add('cell-dimmed');
    rowTotTh.textContent = 'Row Total';
    headRow.appendChild(rowTotTh);

    thead.appendChild(headRow);
    this.freqTable.appendChild(thead);

    // TBODY
    const tbody = document.createElement('tbody');

    c.rowLabels.forEach((rowLabel, ri) => {
      const tr = document.createElement('tr');

      // Row header button
      const rowTh = document.createElement('th');
      const rBtn = document.createElement('button');
      rBtn.type = 'button';
      rBtn.className = 'filter-btn';
      rBtn.dataset.axis = 'row';
      rBtn.dataset.index = String(ri);

      if (!locked) {
        rBtn.classList.add('step1-pulse');
      } else if (c.filterAxis === 'row' && c.filterIndex === ri) {
        rBtn.classList.add('locked-header');
      } else if (c.filterAxis === 'row') {
        rowTh.classList.add('cell-dimmed');
      }

      rBtn.innerHTML = `<span>${rowLabel}</span><span class="filter-hint">${
        locked && c.filterAxis === 'row' && c.filterIndex === ri ? 'SUBGROUP ✓' : 'FILTER ROW'
      }</span>`;
      rBtn.disabled = locked;
      rBtn.addEventListener('click', () => this.selectFilter('row', ri));
      rowTh.appendChild(rBtn);
      tr.appendChild(rowTh);

      // Data cells
      c.counts[ri].forEach((val, ci) => {
        const td = document.createElement('td');
        td.className = 'data-cell';
        const isNum = showNumerator && ri === c.targetRow && ci === c.targetCol;

        if (isNum) {
          td.classList.add('cell-numerator');
          td.innerHTML = `${val}<span class="cell-badge">NUMERATOR</span>`;
        } else if (isCellLit(ri, ci)) {
          td.classList.add('cell-lit');
          td.textContent = String(val);
        } else if (isCellDim(ri, ci)) {
          td.classList.add('cell-dimmed');
          td.textContent = String(val);
        } else {
          td.textContent = String(val);
        }
        tr.appendChild(td);
      });

      // Row total cell
      const rtTd = document.createElement('td');
      rtTd.className = 'total-cell';
      if (isRowTotalLit(ri)) {
        rtTd.classList.add('cell-denominator');
        rtTd.innerHTML = `${rowTotals[ri]}<span class="cell-badge">DENOMINATOR</span>`;
      } else if (locked) {
        rtTd.classList.add('cell-dimmed');
        rtTd.textContent = String(rowTotals[ri]);
      } else {
        rtTd.textContent = String(rowTotals[ri]);
      }
      tr.appendChild(rtTd);

      tbody.appendChild(tr);
    });

    // Bottom totals row
    const footTr = document.createElement('tr');
    const colTotLabel = document.createElement('th');
    colTotLabel.className = 'total-header-cell';
    if (locked && c.filterAxis === 'row') colTotLabel.classList.add('cell-dimmed');
    colTotLabel.textContent = 'Col Total';
    footTr.appendChild(colTotLabel);

    colTotals.forEach((ct, ci) => {
      const td = document.createElement('td');
      td.className = 'total-cell';
      if (isColTotalLit(ci)) {
        td.classList.add('cell-denominator');
        td.innerHTML = `${ct}<span class="cell-badge">DENOMINATOR</span>`;
      } else if (locked) {
        td.classList.add('cell-dimmed');
        td.textContent = String(ct);
      } else {
        td.textContent = String(ct);
      }
      footTr.appendChild(td);
    });

    // Grand Total cell (clickable trap check in Step 1!)
    const grandTd = document.createElement('td');
    const grandBtn = document.createElement('button');
    grandBtn.type = 'button';
    grandBtn.className = 'grand-total-btn';
    grandBtn.innerHTML = `${grandTotal}<span>GRAND TOTAL</span>`;
    grandBtn.disabled = locked;
    if (locked) grandTd.classList.add('cell-dimmed');
    grandBtn.addEventListener('click', () => this.selectFilter('grand', 0));
    grandTd.appendChild(grandBtn);
    footTr.appendChild(grandTd);

    tbody.appendChild(footTr);
    this.freqTable.appendChild(tbody);
  }

  private renderActionPanel(): void {
    const c = this.getCurrentCase();
    const { subgroupTotal, numerator } = getTableTotals(c);
    this.auditActionArea.innerHTML = '';

    if (this.state.step === 'filter') {
      const p = document.createElement('p');
      p.className = 'step-instruction';
      p.textContent = `Identify the conditional subgroup first: click the row or column header for "${c.givenPhrase}".`;
      const hint = document.createElement('div');
      hint.className = 'formula-box';
      hint.innerHTML = `Target Subgroup: <span class="formula-den">"${c.givenPhrase}"</span>`;
      this.auditActionArea.append(p, hint);
      return;
    }

    if (this.state.step === 'percent') {
      const p = document.createElement('p');
      p.className = 'step-instruction';
      p.textContent = `Compute the conditional percentage for "${c.targetOutcomePhrase}" inside the lit subgroup:`;

      const formula = document.createElement('div');
      formula.className = 'formula-box';
      formula.innerHTML = `<span class="formula-num">${numerator}</span> ÷ <span class="formula-den">${subgroupTotal}</span> = ?`;

      const grid = document.createElement('div');
      grid.className = 'percent-grid';
      c.percentOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.dataset.optionId = opt.id;
        btn.textContent = opt.label;
        if (this.wrongIds.has(opt.id)) {
          btn.classList.add('wrong-choice');
          btn.disabled = true;
        }
        btn.addEventListener('click', () => this.selectPercent(opt.id));
        grid.appendChild(btn);
      });

      this.auditActionArea.append(p, formula, grid);
      return;
    }

    if (this.state.step === 'moe') {
      const p = document.createElement('p');
      p.className = 'step-instruction';
      p.textContent = c.moeQuestion;

      const list = document.createElement('div');
      list.className = 'moe-list';
      c.moeOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'moe-btn';
        btn.dataset.optionId = opt.id;
        btn.textContent = opt.label;
        if (this.wrongIds.has(opt.id)) {
          btn.classList.add('wrong-choice');
          btn.disabled = true;
        }
        btn.addEventListener('click', () => this.selectMoe(opt.id));
        list.appendChild(btn);
      });

      this.auditActionArea.append(p, list);
      return;
    }

    // Verdict step
    const box = document.createElement('div');
    box.className = 'verdict-box';

    const summary = document.createElement('p');
    summary.className = 'verdict-summary-text';
    summary.textContent = c.verdictSummary;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-primary';
    nextBtn.id = 'btn-next-case';
    nextBtn.textContent =
      this.state.caseIndex + 1 < AUDIT_CASES.length ? 'Next Case →' : 'View Shift Report →';
    nextBtn.addEventListener('click', () => this.nextCase());

    box.append(summary, nextBtn);
    this.auditActionArea.appendChild(box);
  }

  selectFilter(axis: FilterAxis | 'grand', index: number): void {
    if (this.state.screen !== 'playing' || this.state.step !== 'filter') return;
    this.audio.unlockAndStartBgm();

    const c = this.getCurrentCase();
    const { grandTotal, subgroupTotal } = getTableTotals(c);
    this.state.totalAttempts++;

    if (axis === 'grand') {
      this.state.mistakesOnCurrentStep++;
      this.state.streak = 0;
      this.audio.playError();
      this.triggerTableShake();
      this.setFeedback(
        `That's the Grand Total (${grandTotal})! Look for the "given that" subgroup: "${c.givenPhrase}".`,
        'error',
      );
      this.updateHud();
      return;
    }

    if (axis === c.filterAxis && index === c.filterIndex) {
      this.state.correctSteps++;
      this.state.streak++;
      this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
      const pts = this.state.mistakesOnCurrentStep === 0 ? 100 : 60;
      this.state.score += pts + Math.min(50, this.state.streak * 10);
      this.state.step = 'percent';
      this.state.mistakesOnCurrentStep = 0;
      this.wrongIds.clear();

      this.audio.playFilterLock();
      navigator.vibrate?.(15);
      this.chart.setCaseState(c, 'percent', false);
      this.setFeedback(
        `Subgroup locked! Irrelevant counts dimmed — your true denominator is ${subgroupTotal}.`,
        'success',
      );
      this.updateHud();
      this.renderStepPills();
      this.renderTable();
      this.renderActionPanel();
    } else {
      this.state.mistakesOnCurrentStep++;
      this.state.streak = 0;
      this.audio.playError();
      this.triggerTableShake();
      const clickedLabel = axis === 'row' ? c.rowLabels[index] : c.colLabels[index];
      this.setFeedback(
        `"${clickedLabel}" isn't the condition! Re-read "Given that ${c.givenPhrase}..." and click that exact header.`,
        'error',
      );
      this.updateHud();
    }
  }

  selectPercent(optionId: string): void {
    if (this.state.screen !== 'playing' || this.state.step !== 'percent') return;
    this.audio.unlockAndStartBgm();

    const c = this.getCurrentCase();
    const opt = c.percentOptions.find((o) => o.id === optionId);
    if (!opt || this.wrongIds.has(opt.id)) return;

    this.state.totalAttempts++;

    if (opt.correct) {
      this.state.correctSteps++;
      this.state.streak++;
      this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
      const pts = this.state.mistakesOnCurrentStep === 0 ? 150 : 80;
      this.state.score += pts + Math.min(60, this.state.streak * 10);
      this.state.step = 'moe';
      this.state.mistakesOnCurrentStep = 0;
      this.wrongIds.clear();

      this.audio.playStepPass();
      navigator.vibrate?.(15);
      this.chart.setCaseState(c, 'moe', false);
      this.setFeedback(opt.feedback, 'success');
      this.updateHud();
      this.renderStepPills();
      this.renderActionPanel();
    } else {
      this.state.mistakesOnCurrentStep++;
      this.state.streak = 0;
      this.wrongIds.add(opt.id);
      this.audio.playError();
      this.setFeedback(opt.feedback, 'error');
      this.updateHud();
      this.renderActionPanel();
    }
  }

  selectMoe(optionId: string): void {
    if (this.state.screen !== 'playing' || this.state.step !== 'moe') return;
    this.audio.unlockAndStartBgm();

    const c = this.getCurrentCase();
    const opt = c.moeOptions.find((o) => o.id === optionId);
    if (!opt || this.wrongIds.has(opt.id)) return;

    this.state.totalAttempts++;

    if (opt.correct) {
      this.state.correctSteps++;
      this.state.streak++;
      this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
      const pts = this.state.mistakesOnCurrentStep === 0 ? 150 : 80;
      this.state.score += pts + Math.min(60, this.state.streak * 10);
      this.state.casesAudited++;
      this.state.step = 'verdict';
      this.state.mistakesOnCurrentStep = 0;
      this.wrongIds.clear();

      // Trigger headline rewrite & rubber stamp!
      this.headlineText.textContent = c.rewrittenHeadline;
      this.headlineText.classList.add('corrected');
      this.verdictStamp.textContent = c.verdict;
      this.verdictStamp.classList.remove('hidden', 'verified');
      if (c.verdict === 'VERIFIED') {
        this.verdictStamp.classList.add('verified');
      }

      this.audio.playStamp();
      navigator.vibrate?.([15, 30, 20]);
      this.chart.setCaseState(c, 'verdict', false);
      this.setFeedback(opt.feedback, 'success');
      this.updateHud();
      this.renderStepPills();
      this.renderActionPanel();
    } else {
      this.state.mistakesOnCurrentStep++;
      this.state.streak = 0;
      this.wrongIds.add(opt.id);
      this.audio.playError();
      this.setFeedback(opt.feedback, 'error');
      this.updateHud();
      this.renderActionPanel();
    }
  }

  nextCase(): void {
    if (this.state.screen !== 'playing') return;
    this.audio.playClick();
    if (this.state.caseIndex + 1 < AUDIT_CASES.length) {
      this.loadCase(this.state.caseIndex + 1);
    } else {
      void this.finishShift();
    }
  }

  private async finishShift(): Promise<void> {
    this.state.screen = 'gameover';
    const acc = this.getAccuracy();
    const rank = computeRank(acc);
    this.state.player.rank = rank;

    this.records = {
      bestScore: Math.max(this.records.bestScore, this.state.score),
      bestAccuracy: Math.max(this.records.bestAccuracy, acc),
      shiftsCompleted: this.records.shiftsCompleted + 1,
    };
    await saveState(STORAGE_KEY, this.records);

    this.gameScreen.classList.add('hidden');
    this.summaryScreen.classList.remove('hidden');

    this.sumRank.textContent = rank;
    this.sumSub.textContent =
      acc >= 85
        ? 'Outstanding data-literacy audit! Every grand-total trap and margin-of-error overclaim was caught.'
        : 'Shift complete! Review conditional denominators and margin-of-error bounds on your next run.';
    this.sumCases.textContent = `${this.state.casesAudited}/${AUDIT_CASES.length}`;
    this.sumAcc.textContent = `${acc}%`;
    this.sumScore.textContent = String(this.state.score);
    this.sumBest.textContent = String(this.records.bestScore);

    this.renderBestRecordLine();
    this.audio.playShiftComplete();
  }

  private triggerTableShake(): void {
    this.freqTable.classList.remove('shake');
    void this.freqTable.offsetWidth;
    this.freqTable.classList.add('shake');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new SubgroupFactCheckApp();
});
