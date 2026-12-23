import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SwitchboardAudio } from './audio';
import {
  evalRule,
  evaluateTargetAt,
  getRuleById,
  LEVELS,
  pointInInterval,
  validateBoard,
} from './levels';
import { computeLayout, renderGame, type BoardLayout } from './renderer';
import type {
  BoardValidation,
  DomainInterval,
  LevelConfig,
  MeterTestResult,
  Rect,
  SaveData,
  ScreenState,
  SparkParticle,
  TariffRule,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedShift: 0,
  clearedShifts: [],
  highScore: 0,
};

function pointInRect(px: number, py: number, r: Rect): boolean {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

class TariffSwitchboardGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private audio = new SwitchboardAudio();
  private bgImage: HTMLImageElement;

  private screen: ScreenState = 'title';
  private shiftIndex = 0;
  private score = 0;
  private attemptsOnShift = 0;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  private intervals: DomainInterval[] = [];
  private nextIvUid = 1;
  private selectedIntervalId: string | null = null;
  private validation: BoardValidation = {
    conflicts: [],
    gaps: [],
    unwiredCount: 0,
    validIntervalCount: 0,
    isClean: false,
  };

  private meterResults: MeterTestResult[] = [];
  private isTesting = false;
  private activeMeterIdx = -1;
  private probeX = 0;
  private probeProgress = 0;
  private meterStepTimer = 0;
  private needleValue = 0;
  private targetNeedleValue = 0;
  private statusBanner: { text: string; tone: 'info' | 'ok' | 'warn' | 'error' } = {
    text: 'Wire each interval & tap RUN METERS.',
    tone: 'info',
  };

  private draggingBoundary: { leftId: string; rightId: string; currentX: number } | null = null;
  private draggingRule: { rule: TariffRule; x: number; y: number; hoverIntervalId: string | null; startX: number; startY: number; moved: boolean } | null = null;
  private sparks: SparkParticle[] = [];
  private sparkAccum = 0;

  private layout: BoardLayout;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private paused = false;
  private rafId = 0;
  private lastTs = 0;

  // DOM overlays
  private titleOverlay: HTMLElement;
  private modalOverlay: HTMLElement;
  private helpOverlay: HTMLElement;
  private modalEyebrow: HTMLElement;
  private modalTitle: HTMLElement;
  private modalBody: HTMLElement;
  private modalStats: HTMLElement;
  private modalPrimaryBtn: HTMLButtonElement;
  private modalSecondaryBtn: HTMLButtonElement;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error('Missing #game-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Missing 2D canvas context');
    this.canvas = canvas;
    this.ctx = ctx;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.helpOverlay = document.getElementById('help-overlay')!;
    this.modalEyebrow = document.getElementById('modal-eyebrow')!;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalBody = document.getElementById('modal-body')!;
    this.modalStats = document.getElementById('modal-stats')!;
    this.modalPrimaryBtn = document.getElementById('modal-primary-btn') as HTMLButtonElement;
    this.modalSecondaryBtn = document.getElementById('modal-secondary-btn') as HTMLButtonElement;

    this.bgImage = new Image();
    this.bgImage.src = 'assets/backgrounds/panel_bg.png';

    this.loadShift(0);
    this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);

    this.bindEvents();
    this.handleResize();
    this.exposeWindowHandle();
    this.hydrateSave();

    // Wait for fonts so canvas text uses Chakra Petch & Space Mono cleanly
    void document.fonts.ready.then(() => {
      this.render();
    });

    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private currentLevel(): LevelConfig {
    return LEVELS[this.shiftIndex] ?? LEVELS[0];
  }

  private async hydrateSave(): Promise<void> {
    const loaded = await loadState<SaveData>('tariff_switchboard_save', DEFAULT_SAVE);
    if (loaded && typeof loaded === 'object') {
      this.saveData = {
        schemaVersion: 1,
        unlockedShift: Number.isFinite(loaded.unlockedShift)
          ? Math.max(0, Math.min(LEVELS.length - 1, loaded.unlockedShift))
          : 0,
        clearedShifts: Array.isArray(loaded.clearedShifts) ? loaded.clearedShifts : [],
        highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
      };
    }
    registerAutoSave(() => ({ tariff_switchboard_save: this.saveData }), { intervalMs: 15000 });
  }

  private persistSave(): void {
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    void saveState('tariff_switchboard_save', this.saveData);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);

    // Start CTA (click anywhere on Start button or title backdrop)
    const startBtn = document.getElementById('start-btn');
    startBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.beginPlay();
    });
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.beginPlay();
    });

    this.modalPrimaryBtn.addEventListener('click', () => {
      this.audio.playSwitchClick(true);
      this.modalOverlay.classList.add('hidden');
      if (this.screen === 'victory') {
        this.score = 0;
        this.screen = 'playing';
        this.loadShift(0);
      } else {
        this.screen = 'playing';
        this.loadShift(Math.min(LEVELS.length - 1, this.shiftIndex + 1));
      }
      this.syncHandleState();
    });

    this.modalSecondaryBtn.addEventListener('click', () => {
      this.audio.playSwitchClick(false);
      this.modalOverlay.classList.add('hidden');
      this.screen = 'playing';
      this.loadShift(this.shiftIndex);
      this.syncHandleState();
    });

    document.getElementById('help-close-btn')?.addEventListener('click', () => {
      this.audio.playSwitchClick(false);
      this.helpOverlay.classList.add('hidden');
    });
  }

  private beginPlay(): void {
    void this.audio.unlockAndStart();
    this.audio.playSwitchClick(true);
    this.titleOverlay.classList.add('hidden');
    this.screen = 'playing';
    this.syncHandleState();
  }

  private handleResize = (): void => {
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
    this.render();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.beginPlay();
      }
      return;
    }
    if (this.screen !== 'playing') return;
    if (!this.helpOverlay.classList.contains('hidden')) {
      if (e.key === 'Escape') this.helpOverlay.classList.add('hidden');
      return;
    }

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (this.isTesting) this.stopMeters();
      else this.runMeters();
    } else if (e.key === 'r' || e.key === 'R') {
      this.loadShift(this.shiftIndex);
      this.audio.playSwitchClick(false);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const sorted = [...this.intervals].sort((a, b) => a.start - b.start);
      const idx = sorted.findIndex((iv) => iv.id === this.selectedIntervalId);
      if (idx >= 0) {
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + sorted.length) % sorted.length;
        this.selectedIntervalId = sorted[nextIdx].id;
        this.audio.playSwitchClick(false);
      }
    }
  };

  private loadShift(index: number): void {
    this.shiftIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = this.currentLevel();
    this.attemptsOnShift = 0;
    this.intervals = level.initialIntervals.map((iv) => ({
      id: `iv_${this.nextIvUid++}`,
      start: iv.start,
      end: iv.end,
      leftClosed: iv.leftClosed,
      rightClosed: iv.rightClosed,
      ruleId: iv.ruleId,
    }));
    this.selectedIntervalId = this.intervals[0]?.id ?? null;
    this.stopMeters();
    this.resetMeterResults();
    this.revalidate(false);
    this.layout = computeLayout(this.width, this.height, level, this.intervals, LEVELS.length);
    this.syncHandleState();
  }

  private resetMeterResults(): void {
    const level = this.currentLevel();
    this.meterResults = level.testMeters.map((x) => ({
      x,
      expected: evaluateTargetAt(level, x),
      actual: null,
      status: 'pending',
      message: '',
      matchedIntervalId: null,
    }));
    this.activeMeterIdx = -1;
    this.probeX = 0;
    this.probeProgress = 0;
    this.targetNeedleValue = 0;
  }

  private revalidate(playAlertSfx: boolean): void {
    const prevConflicts = this.validation.conflicts.length;
    this.validation = validateBoard(this.currentLevel(), this.intervals);

    if (this.validation.conflicts.length > 0) {
      this.statusBanner = { text: this.validation.conflicts[0].reason, tone: 'error' };
      if (playAlertSfx && this.validation.conflicts.length >= prevConflicts) {
        this.audio.playShortCircuit();
        this.spawnSparksAtX(this.validation.conflicts[0].x, 14);
      }
    } else if (this.validation.gaps.length > 0) {
      this.statusBanner = { text: this.validation.gaps[0].reason, tone: 'warn' };
    } else if (this.validation.unwiredCount > 0) {
      this.statusBanner = {
        text: `${this.validation.unwiredCount} panel${this.validation.unwiredCount > 1 ? 's' : ''} unwired. Select & tap a rule.`,
        tone: 'info',
      };
    } else {
      this.statusBanner = { text: 'Grid wired cleanly. Press RUN METERS!', tone: 'ok' };
    }
    this.syncHandleState();
  }

  private spawnSparksAtX(xVal: number, count: number): void {
    const px = this.layout.xToPx(xVal);
    const pyScope = this.layout.plotRect.y + this.layout.plotRect.h * 0.5;
    const pyRail = this.layout.switchboardRect.y + this.layout.switchboardRect.h * 0.6;
    const colors = ['#fff5cc', '#ffcf6e', '#ff5757'];
    for (let i = 0; i < count; i++) {
      const originY = i % 2 === 0 ? pyScope : pyRail;
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 190;
      this.sparks.push({
        x: px + (Math.random() - 0.5) * 8,
        y: originY + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.22 + Math.random() * 0.25,
        maxLife: 0.45,
        color: colors[i % colors.length],
      });
    }
  }

  private splitSelectedInterval(): void {
    if (this.intervals.length >= 5) return;
    const sorted = [...this.intervals].sort((a, b) => a.start - b.start);
    let target = sorted.find((iv) => iv.id === this.selectedIntervalId);
    if (!target || target.end - target.start < 2) {
      target = sorted.reduce((best, iv) => (iv.end - iv.start > best.end - best.start ? iv : best), sorted[0]);
    }
    if (!target || target.end - target.start < 2) return;

    const mid = Math.floor((target.start + target.end) / 2);
    const oldEnd = target.end;
    const oldRightClosed = target.rightClosed;
    target.end = mid;
    target.rightClosed = false; // Default clean split [start, mid) and [mid, end]

    const newIv: DomainInterval = {
      id: `iv_${this.nextIvUid++}`,
      start: mid,
      end: oldEnd,
      leftClosed: true,
      rightClosed: oldRightClosed,
      ruleId: null,
    };
    this.intervals.push(newIv);
    this.intervals.sort((a, b) => a.start - b.start);
    this.selectedIntervalId = newIv.id;
    this.stopMeters();
    this.resetMeterResults();
    this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
    this.revalidate(true);
    this.audio.playSwitchClick(true);
  }

  private mergeSelectedInterval(): void {
    if (this.intervals.length <= 1) return;
    this.intervals.sort((a, b) => a.start - b.start);
    let idx = this.intervals.findIndex((iv) => iv.id === this.selectedIntervalId);
    if (idx < 0) idx = this.intervals.length - 1;
    if (idx === this.intervals.length - 1) idx--;

    const left = this.intervals[idx];
    const right = this.intervals[idx + 1];
    left.end = right.end;
    left.rightClosed = right.rightClosed;
    this.intervals.splice(idx + 1, 1);
    this.selectedIntervalId = left.id;
    this.stopMeters();
    this.resetMeterResults();
    this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
    this.revalidate(true);
    this.audio.playSwitchClick(false);
  }

  private getCanvasPoint(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  private handlePointerDown = (e: PointerEvent): void => {
    void this.audio.unlockAndStart();
    if (this.screen !== 'playing') return;
    if (!this.helpOverlay.classList.contains('hidden')) return;

    const { x, y } = this.getCanvasPoint(e);
    const L = this.layout;

    // 1. Header buttons
    if (pointInRect(x, y, L.muteBtn)) {
      this.audio.toggleMute();
      this.render();
      return;
    }
    if (pointInRect(x, y, L.helpBtn)) {
      this.audio.playSwitchClick(true);
      this.helpOverlay.classList.remove('hidden');
      return;
    }
    if (pointInRect(x, y, L.resetBtn)) {
      this.audio.playSwitchClick(false);
      this.loadShift(this.shiftIndex);
      return;
    }
    for (const pill of L.shiftPills) {
      if (pointInRect(x, y, pill.rect)) {
        if (pill.shiftIndex <= this.saveData.unlockedShift) {
          this.audio.playSwitchClick(true);
          this.loadShift(pill.shiftIndex);
        }
        return;
      }
    }

    // 2. Run / Stop Meters button
    if (pointInRect(x, y, L.runBtn)) {
      if (this.isTesting) this.stopMeters();
      else this.runMeters();
      return;
    }

    // 3. Split / Merge buttons
    if (pointInRect(x, y, L.splitBtn)) {
      this.splitSelectedInterval();
      return;
    }
    if (pointInRect(x, y, L.mergeBtn)) {
      this.mergeSelectedInterval();
      return;
    }

    // 4. Draggable brass boundary handles (check before panels!)
    for (const handle of L.boundaryHandles) {
      if (pointInRect(x, y, handle.rect)) {
        this.stopMeters();
        this.draggingBoundary = {
          leftId: handle.leftIntervalId,
          rightId: handle.rightIntervalId,
          currentX: handle.xVal,
        };
        this.audio.playSwitchClick(false);
        return;
      }
    }

    // 5. Endpoint ring switches (generous 22px+ touch radius)
    for (const ring of L.endpointRings) {
      const dist = Math.hypot(x - ring.cx, y - ring.cy);
      if (dist <= Math.max(ring.r + 8, 22)) {
        const iv = this.intervals.find((i) => i.id === ring.intervalId);
        if (iv) {
          this.stopMeters();
          this.resetMeterResults();
          if (ring.side === 'left') iv.leftClosed = !iv.leftClosed;
          else iv.rightClosed = !iv.rightClosed;
          this.selectedIntervalId = iv.id;
          this.audio.playSwitchClick(ring.side === 'left' ? iv.leftClosed : iv.rightClosed);
          this.revalidate(true);
        }
        return;
      }
    }

    // 6. Interval panel selection
    for (const panel of L.intervalPanels) {
      if (pointInRect(x, y, panel.rect)) {
        this.selectedIntervalId = panel.intervalId;
        this.audio.playSwitchClick(false);
        return;
      }
    }

    // 7. Rule module cards (supports tap-to-assign AND drag-and-drop)
    for (const card of L.ruleCards) {
      if (pointInRect(x, y, card.rect)) {
        this.draggingRule = {
          rule: card.rule,
          x,
          y,
          hoverIntervalId: null,
          startX: x,
          startY: y,
          moved: false,
        };
        return;
      }
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const { x, y } = this.getCanvasPoint(e);

    if (this.draggingBoundary) {
      const left = this.intervals.find((i) => i.id === this.draggingBoundary!.leftId);
      const right = this.intervals.find((i) => i.id === this.draggingBoundary!.rightId);
      if (left && right) {
        const rawX = Math.round(this.layout.pxToX(x));
        const clampedX = Math.max(left.start + 1, Math.min(right.end - 1, rawX));
        if (clampedX !== left.end) {
          left.end = clampedX;
          right.start = clampedX;
          this.draggingBoundary.currentX = clampedX;
          this.resetMeterResults();
          this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
          this.revalidate(true);
          this.audio.playSlideTick();
        }
      }
      return;
    }

    if (this.draggingRule) {
      this.draggingRule.x = x;
      this.draggingRule.y = y;
      if (Math.hypot(x - this.draggingRule.startX, y - this.draggingRule.startY) > 10) {
        this.draggingRule.moved = true;
      }
      let hovered: string | null = null;
      for (const panel of this.layout.intervalPanels) {
        if (pointInRect(x, y, panel.rect)) {
          hovered = panel.intervalId;
          break;
        }
      }
      this.draggingRule.hoverIntervalId = hovered;
    }
  };

  private handlePointerUp = (): void => {
    if (this.draggingBoundary) {
      this.draggingBoundary = null;
      return;
    }

    if (this.draggingRule) {
      const dr = this.draggingRule;
      this.draggingRule = null;
      const targetId = dr.moved ? dr.hoverIntervalId : this.selectedIntervalId;
      if (targetId) {
        const iv = this.intervals.find((i) => i.id === targetId);
        if (iv) {
          this.stopMeters();
          this.resetMeterResults();
          iv.ruleId = dr.rule.id;
          this.selectedIntervalId = iv.id;
          this.audio.playWirePlug();
          this.revalidate(false);
        }
      }
    }
  };

  public runMeters(): void {
    if (this.screen !== 'playing') return;
    this.revalidate(false);
    this.attemptsOnShift++;

    // Immediate short-circuit trip!
    if (this.validation.conflicts.length > 0) {
      const c = this.validation.conflicts[0];
      this.statusBanner = { text: c.reason, tone: 'error' };
      this.audio.playShortCircuit();
      this.spawnSparksAtX(c.x, 22);
      return;
    }

    this.resetMeterResults();
    this.isTesting = true;
    this.activeMeterIdx = 0;
    this.probeX = 0;
    this.probeProgress = 0;
    this.meterStepTimer = 0;
    this.meterResults[0].status = 'testing';
    this.statusBanner = { text: `Routing customer usage x = ${this.meterResults[0].x} kWh…`, tone: 'info' };
    this.audio.playSwitchClick(true);
    this.syncHandleState();
  }

  private stopMeters(): void {
    this.isTesting = false;
    this.activeMeterIdx = -1;
    this.syncHandleState();
  }

  private evaluateActiveMeter(mr: MeterTestResult): void {
    const level = this.currentLevel();
    const matching = this.intervals.filter((iv) => pointInInterval(iv, mr.x));

    if (matching.length > 1) {
      mr.status = 'short_circuit';
      mr.actual = null;
      mr.message = `SHORT-CIRCUIT at x = ${mr.x}! Multiple closed panels claim x = ${mr.x}.`;
      this.statusBanner = { text: mr.message, tone: 'error' };
      this.audio.playShortCircuit();
      this.spawnSparksAtX(mr.x, 22);
      this.targetNeedleValue = level.yMax;
      return;
    }

    if (matching.length === 0) {
      mr.status = 'gap';
      mr.actual = null;
      mr.message = `UNBILLED GAP at x = ${mr.x}! Close an endpoint ring (●) at x = ${mr.x}.`;
      this.statusBanner = { text: mr.message, tone: 'warn' };
      this.audio.playFaultTone();
      this.targetNeedleValue = 0;
      return;
    }

    const iv = matching[0];
    mr.matchedIntervalId = iv.id;
    const rule = getRuleById(level, iv.ruleId);
    if (!rule) {
      mr.status = 'unwired';
      mr.actual = null;
      mr.message = `UNWIRED PANEL at x = ${mr.x}! Attach a rule module first.`;
      this.statusBanner = { text: mr.message, tone: 'warn' };
      this.audio.playFaultTone();
      this.targetNeedleValue = 0;
      return;
    }

    const actual = evalRule(rule, mr.x);
    mr.actual = actual;
    this.targetNeedleValue = actual;

    if (Math.abs(actual - mr.expected) < 1e-6) {
      mr.status = 'pass';
      mr.message = `x = ${mr.x} kWh → $${actual} verified!`;
      this.statusBanner = { text: mr.message, tone: 'ok' };
      this.audio.playMeterPass(actual, level.yMax);
    } else {
      mr.status = 'wrong_rate';
      mr.message = `RATE MISMATCH at x = ${mr.x}: Got $${actual}, Expected $${mr.expected}.`;
      this.statusBanner = { text: mr.message, tone: 'error' };
      this.audio.playFaultTone();
    }
  }

  private handleShiftCleared(): void {
    this.isTesting = false;
    const level = this.currentLevel();
    const bonus = this.attemptsOnShift <= 1 ? 150 : 75;
    const shiftPoints = 200 + bonus;
    this.score += shiftPoints;

    if (!this.saveData.clearedShifts.includes(this.shiftIndex)) {
      this.saveData.clearedShifts.push(this.shiftIndex);
    }
    this.saveData.unlockedShift = Math.max(
      this.saveData.unlockedShift,
      Math.min(LEVELS.length - 1, this.shiftIndex + 1)
    );
    this.persistSave();
    this.audio.playShiftClear();

    const isFinal = this.shiftIndex >= LEVELS.length - 1;
    this.screen = isFinal ? 'victory' : 'shift_clear';

    this.modalEyebrow.textContent = isFinal ? 'ALL SHIFTS CERTIFIED' : `${level.code} COMPLETE`;
    this.modalTitle.textContent = isFinal ? 'Master Tariff Architect' : 'Grid Balanced!';
    this.modalBody.textContent = isFinal
      ? 'Every piecewise and step-function tariff across the smart-grid routed with zero short-circuits or unbilled gaps!'
      : `All ${level.testMeters.length} customer usage meters verified cleanly across ${level.title}.`;

    this.modalStats.innerHTML = `
      <div class="stat-box"><div class="stat-label">SHIFT POINTS</div><div class="stat-value">+${shiftPoints}</div></div>
      <div class="stat-box"><div class="stat-label">TOTAL SCORE</div><div class="stat-value">${this.score}</div></div>
      <div class="stat-box"><div class="stat-label">METERS PASSED</div><div class="stat-value">${level.testMeters.length}/${level.testMeters.length}</div></div>
    `;

    this.modalPrimaryBtn.textContent = isFinal ? 'Play Again' : 'Next Shift';
    this.modalSecondaryBtn.textContent = 'Replay Shift';
    this.modalOverlay.classList.remove('hidden');
    this.syncHandleState();
  }

  public sim(dt: number): void {
    const step = Math.min(dt, 0.1);
    this.time += step;

    // Smooth analog needle damping
    this.needleValue += (this.targetNeedleValue - this.needleValue) * Math.min(1, step * 10);

    // Update spark particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.vy += 320 * step;
      s.life -= step;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    // Periodic ambient sparks while a short-circuit exists
    if (this.validation.conflicts.length > 0) {
      this.sparkAccum += step;
      if (this.sparkAccum >= 0.32) {
        this.sparkAccum = 0;
        const c = this.validation.conflicts[0];
        this.spawnSparksAtX(c.x, 4);
      }
    }

    // Update live electrical hum pitch
    const powerRatio = this.intervals.length > 0 ? this.validation.validIntervalCount / this.intervals.length : 0;
    this.audio.updateHum(powerRatio, this.isTesting, this.validation.conflicts.length > 0);

    // Advance live customer meter test sequence
    if (this.isTesting && this.activeMeterIdx >= 0 && this.activeMeterIdx < this.meterResults.length) {
      const mr = this.meterResults[this.activeMeterIdx];
      this.meterStepTimer += step;
      const travelDur = 0.28;
      const totalDur = 0.62;

      const prevX = this.activeMeterIdx > 0 ? this.meterResults[this.activeMeterIdx - 1].x : 0;
      const t = Math.min(1, this.meterStepTimer / travelDur);
      this.probeX = prevX + (mr.x - prevX) * t;
      this.probeProgress = Math.min(1, this.meterStepTimer / totalDur);

      if (this.meterStepTimer >= travelDur && mr.status === 'testing') {
        this.evaluateActiveMeter(mr);
      }

      if (this.meterStepTimer >= totalDur) {
        if (mr.status !== 'pass') {
          // Stop on first fault so player can see the exact issue and fix it
          this.isTesting = false;
          this.syncHandleState();
        } else if (this.activeMeterIdx + 1 < this.meterResults.length) {
          this.activeMeterIdx++;
          this.meterStepTimer = 0;
          this.probeProgress = 0;
          this.meterResults[this.activeMeterIdx].status = 'testing';
          this.statusBanner = {
            text: `Routing customer usage x = ${this.meterResults[this.activeMeterIdx].x} kWh…`,
            tone: 'info',
          };
        } else {
          this.handleShiftCleared();
        }
      }
    }
  }

  private render(): void {
    this.ctx.save();
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    renderGame(this.ctx, this.layout, {
      level: this.currentLevel(),
      shiftIndex: this.shiftIndex,
      unlockedShift: this.saveData.unlockedShift,
      clearedShifts: this.saveData.clearedShifts,
      score: this.score,
      intervals: this.intervals,
      selectedIntervalId: this.selectedIntervalId,
      validation: this.validation,
      meterResults: this.meterResults,
      activeMeterIdx: this.activeMeterIdx,
      probeX: this.probeX,
      probeProgress: this.probeProgress,
      isTesting: this.isTesting,
      needleValue: this.needleValue,
      statusBanner: this.statusBanner,
      draggingBoundary: this.draggingBoundary,
      draggingRule: this.draggingRule
        ? {
            rule: this.draggingRule.rule,
            x: this.draggingRule.x,
            y: this.draggingRule.y,
            hoverIntervalId: this.draggingRule.hoverIntervalId,
          }
        : null,
      sparks: this.sparks,
      time: this.time,
      isMuted: this.audio.isMuted(),
      bgImage: this.bgImage,
    });
    this.ctx.restore();
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    if (!this.paused) {
      this.sim(dt);
    }
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private solveCurrentShift(): void {
    const level = this.currentLevel();
    this.intervals = level.targetSpecs.map((spec) => ({
      id: `iv_${this.nextIvUid++}`,
      start: spec.start,
      end: spec.end,
      leftClosed: spec.leftClosed,
      rightClosed: spec.rightClosed,
      ruleId: spec.ruleId,
    }));
    this.selectedIntervalId = this.intervals[0]?.id ?? null;
    this.layout = computeLayout(this.width, this.height, level, this.intervals, LEVELS.length);
    this.revalidate(false);
    this.render();
  }

  private syncHandleState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.score;
    window.game.state.shiftIndex = this.shiftIndex;
    window.game.state.isTesting = this.isTesting;
    window.game.state.hasShortCircuit = this.validation.conflicts.length > 0;
    window.game.state.intervals = this.intervals;
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.score,
        lives: 3,
        shiftIndex: this.shiftIndex,
        shiftCount: LEVELS.length,
        isTesting: this.isTesting,
        hasShortCircuit: this.validation.conflicts.length > 0,
        intervals: this.intervals,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) this.sim(dt);
        this.render();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTs = performance.now();
      },
      startShift: (index = 0) => {
        this.titleOverlay.classList.add('hidden');
        this.modalOverlay.classList.add('hidden');
        this.screen = 'playing';
        this.loadShift(index);
      },
      runMeters: () => {
        this.runMeters();
      },
      solveCurrentShift: () => {
        this.solveCurrentShift();
      },
    };
  }
}

new TariffSwitchboardGame();
