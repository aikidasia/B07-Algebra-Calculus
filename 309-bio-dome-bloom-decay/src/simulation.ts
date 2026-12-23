import EventEmitter from 'eventemitter3';
import {
  DayForecast,
  DayPhase,
  GameScreen,
  HistoryPoint,
  SectorForecast,
  SectorState,
  SectorType,
  SimSnapshot,
  ToolMode,
} from './types';

export const GRID_COLS = 5;
export const GRID_ROWS = 4;
export const TOTAL_SECTORS = GRID_COLS * GRID_ROWS;

export const MAX_DAYS = 6;
export const O2_START = 21.0;
export const O2_SAFE_MIN = 18.0;
export const O2_SAFE_MAX = 24.0;
export const O2_LETHAL_MIN = 10.0;
export const O2_LETHAL_MAX = 32.0;

export const ALGAE_INIT_MASS = 10.0;
export const ALGAE_MAX_MASS = 85.0;
export const ALGAE_O2_PER_DELTA = 0.50;

export const ISOTOPE_INIT_MASS = 14.0;
export const ISOTOPE_MIN_MASS = 0.8;
export const ISOTOPE_O2_PER_DELTA = 0.45;

export const BASELINE_O2_DRAIN = 1.2;
export const DAY_DURATION_SEC = 6.0;

export const MIN_RATE = 0.05;
export const MAX_RATE = 0.50;

const COL_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export interface SimEvents {
  change: (snapshot: SimSnapshot) => void;
  place: (index: number, type: SectorType) => void;
  valve: (index: number, rate: number) => void;
  sunrise: (day: number) => void;
  dayComplete: (day: number) => void;
  surge: (lockedIndices: number[]) => void;
  klaxon: (oxygen: number) => void;
  victory: (snapshot: SimSnapshot) => void;
  gameover: (snapshot: SimSnapshot) => void;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function roundRate(r: number): number {
  const stepped = Math.round(r * 20) / 20;
  return clamp(Number(stepped.toFixed(2)), MIN_RATE, MAX_RATE);
}

export class BioDomeSimulation extends EventEmitter<SimEvents> {
  public screen: GameScreen = 'title';
  public day = 1;
  public phase: DayPhase = 'calibration';
  public dayProgress = 0;
  public speedMultiplier = 1;
  public oxygen = O2_START;
  public integrity = 100;
  public medicinalYield = 0;
  public score = 0;
  public selectedSector = 6; // B2
  public toolMode: ToolMode = 'inspect';
  public alertText = '';
  public alertLevel: 'none' | 'surge' | 'danger' = 'none';
  public failReason = '';
  public paused = false;

  public sectors: SectorState[] = [];
  public history: HistoryPoint[] = [];

  private nextHistorySample = 0.1;
  private klaxonCooldown = 0;
  private rngState = 1337;

  constructor() {
    super();
    this.initGrid();
    this.seedStartingDome();
  }

  private rand(): number {
    // Deterministic LCG so replays & tests are predictable yet varied
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  private initGrid(): void {
    this.sectors = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const index = r * GRID_COLS + c;
        this.sectors.push({
          index,
          col: c,
          row: r,
          label: `${COL_LETTERS[c]}${r + 1}`,
          type: 'empty',
          mass: 0,
          rate: 0.2,
          locked: false,
          wilted: false,
        });
      }
    }
  }

  private seedStartingDome(): void {
    for (const s of this.sectors) {
      s.type = 'empty';
      s.mass = 0;
      s.rate = 0.2;
      s.locked = false;
      s.wilted = false;
    }
    // Pre-seed 2 Algae cultures and 2 Medicinal Isotopes so the bio-dome is alive immediately
    this.setSectorRaw(6, 'algae', ALGAE_INIT_MASS, 0.2);   // B2
    this.setSectorRaw(8, 'algae', ALGAE_INIT_MASS, 0.25);  // D2
    this.setSectorRaw(11, 'isotope', ISOTOPE_INIT_MASS, 0.2); // B3
    this.setSectorRaw(13, 'isotope', ISOTOPE_INIT_MASS, 0.2); // D3

    this.day = 1;
    this.phase = 'calibration';
    this.dayProgress = 0;
    this.speedMultiplier = 1;
    this.oxygen = O2_START;
    this.integrity = 100;
    this.medicinalYield = 0;
    this.score = 0;
    this.selectedSector = 6;
    this.toolMode = 'inspect';
    this.alertText = '';
    this.alertLevel = 'none';
    this.failReason = '';
    this.nextHistorySample = 0.1;
    this.klaxonCooldown = 0;

    this.history = [
      {
        time: 0,
        oxygen: this.oxygen,
        algaeMass: this.getTotalMass('algae'),
        isotopeMass: this.getTotalMass('isotope'),
      },
    ];
  }

  private setSectorRaw(index: number, type: SectorType, mass: number, rate: number): void {
    const s = this.sectors[index];
    if (!s) return;
    s.type = type;
    s.mass = mass;
    s.rate = roundRate(rate);
  }

  public startNewMission(): void {
    this.rngState = (Date.now() & 0xfffffff) ^ 0x5a3c1d;
    this.seedStartingDome();
    this.screen = 'playing';
    this.emit('change', this.getSnapshot());
  }

  public getTotalMass(type: 'algae' | 'isotope'): number {
    let sum = 0;
    for (const s of this.sectors) {
      if (s.type === type) sum += s.mass;
    }
    return sum;
  }

  public isOutOfSafeLimits(o2 = this.oxygen): boolean {
    return o2 < O2_SAFE_MIN || o2 > O2_SAFE_MAX;
  }

  public setToolMode(mode: ToolMode): void {
    this.toolMode = mode;
    this.emit('change', this.getSnapshot());
  }

  public selectSector(index: number): void {
    if (index < 0 || index >= TOTAL_SECTORS) return;
    this.selectedSector = index;
    this.emit('change', this.getSnapshot());
  }

  public interactSector(index: number): void {
    if (index < 0 || index >= TOTAL_SECTORS) return;
    this.selectedSector = index;

    if (this.screen !== 'playing' || this.phase !== 'calibration') {
      this.emit('change', this.getSnapshot());
      return;
    }

    const sector = this.sectors[index];
    if (this.toolMode === 'inspect') {
      this.emit('change', this.getSnapshot());
      return;
    }

    if (sector.locked) {
      this.alertText = `Sector ${sector.label} is SURGE LOCKED for Day ${this.day}!`;
      this.alertLevel = 'surge';
      this.emit('change', this.getSnapshot());
      return;
    }

    if (this.toolMode === 'algae') {
      this.placeSector(index, 'algae');
    } else if (this.toolMode === 'isotope') {
      this.placeSector(index, 'isotope');
    } else if (this.toolMode === 'clear') {
      this.placeSector(index, 'empty');
    }
  }

  public placeSector(index: number, type: SectorType): boolean {
    if (this.screen !== 'playing' || this.phase !== 'calibration') return false;
    const s = this.sectors[index];
    if (!s || s.locked) return false;

    if (type === 'empty') {
      if (s.type === 'empty') return false;
      s.type = 'empty';
      s.mass = 0;
      s.wilted = false;
    } else if (type === 'algae') {
      if (s.type === 'algae') return false;
      s.type = 'algae';
      s.mass = ALGAE_INIT_MASS;
      s.rate = 0.2;
      s.wilted = this.isOutOfSafeLimits();
    } else if (type === 'isotope') {
      if (s.type === 'isotope') return false;
      s.type = 'isotope';
      s.mass = ISOTOPE_INIT_MASS;
      s.rate = 0.2;
      s.wilted = false;
    }

    this.emit('change', this.getSnapshot());
    this.emit('place', index, type);
    return true;
  }

  public setValveRate(index: number, rate: number): boolean {
    if (this.screen !== 'playing' || this.phase !== 'calibration') return false;
    const s = this.sectors[index];
    if (!s || s.locked || s.type === 'empty') return false;

    const clamped = roundRate(rate);
    if (Math.abs(clamped - s.rate) < 0.001) return false;
    s.rate = clamped;
    this.emit('valve', index, clamped);
    this.emit('change', this.getSnapshot());
    return true;
  }

  public toggleSpeed(): void {
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
    this.emit('change', this.getSnapshot());
  }

  public startDay(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'calibration') return false;
    this.phase = 'simulating';
    this.dayProgress = 0;
    this.nextHistorySample = 0.1;
    this.klaxonCooldown = 0;
    if (this.alertLevel === 'surge') {
      this.alertText = '';
      this.alertLevel = 'none';
    }
    this.emit('sunrise', this.day);
    this.emit('change', this.getSnapshot());
    return true;
  }

  public computeForecast(): DayForecast {
    let netO2 = -BASELINE_O2_DRAIN;
    let endAlgae = 0;
    let endIsotope = 0;
    let projectedYield = 0;
    const sectorForecasts: SectorForecast[] = [];

    for (const s of this.sectors) {
      if (s.type === 'algae') {
        const endMass = Math.min(ALGAE_MAX_MASS, s.mass * (1 + s.rate));
        const delta = endMass - s.mass;
        const o2Delta = delta * ALGAE_O2_PER_DELTA;
        netO2 += o2Delta;
        endAlgae += endMass;
        sectorForecasts.push({
          index: s.index,
          startMass: s.mass,
          endMass,
          deltaMass: delta,
          o2Delta,
          yieldDelta: 0,
        });
      } else if (s.type === 'isotope') {
        const endMass = Math.max(ISOTOPE_MIN_MASS, s.mass * (1 - s.rate));
        const delta = endMass - s.mass; // negative
        const decayed = -delta;
        const o2Delta = -decayed * ISOTOPE_O2_PER_DELTA;
        netO2 += o2Delta;
        endIsotope += endMass;
        projectedYield += decayed;
        sectorForecasts.push({
          index: s.index,
          startMass: s.mass,
          endMass,
          deltaMass: delta,
          o2Delta,
          yieldDelta: decayed,
        });
      } else {
        sectorForecasts.push({
          index: s.index,
          startMass: 0,
          endMass: 0,
          deltaMass: 0,
          o2Delta: 0,
          yieldDelta: 0,
        });
      }
    }

    const endO2 = clamp(this.oxygen + netO2, 0, 40);
    let status: 'safe' | 'warn' | 'danger' = 'safe';
    if (endO2 < O2_LETHAL_MIN + 2 || endO2 > O2_LETHAL_MAX - 2) {
      status = 'danger';
    } else if (endO2 < O2_SAFE_MIN || endO2 > O2_SAFE_MAX) {
      status = 'warn';
    }

    return {
      startO2: this.oxygen,
      endO2,
      netO2Delta: netO2,
      endAlgaeMass: endAlgae,
      endIsotopeMass: endIsotope,
      projectedYield,
      status,
      sectors: sectorForecasts,
    };
  }

  public step(dtSeconds: number): void {
    if (this.paused || this.screen !== 'playing' || this.phase !== 'simulating') return;
    if (dtSeconds <= 0) return;

    const scaledDt = dtSeconds * this.speedMultiplier;
    const rawFrac = scaledDt / DAY_DURATION_SEC;
    const remaining = 1 - this.dayProgress;
    const stepFrac = Math.min(rawFrac, remaining);

    const outOfLimits = this.isOutOfSafeLimits();
    let o2Delta = -BASELINE_O2_DRAIN * stepFrac;

    for (const s of this.sectors) {
      if (s.type === 'algae') {
        s.wilted = outOfLimits;
        // Out-of-limits oxygen stresses algae and slows growth
        const effectiveRate = outOfLimits ? s.rate * 0.55 : s.rate;
        const factor = Math.pow(1 + effectiveRate, stepFrac);
        const nextMass = Math.min(ALGAE_MAX_MASS, s.mass * factor);
        const delta = nextMass - s.mass;
        s.mass = nextMass;
        o2Delta += delta * ALGAE_O2_PER_DELTA;
      } else if (s.type === 'isotope') {
        s.wilted = false;
        const factor = Math.pow(1 - s.rate, stepFrac);
        const nextMass = Math.max(ISOTOPE_MIN_MASS, s.mass * factor);
        const decayed = s.mass - nextMass;
        s.mass = nextMass;
        o2Delta -= decayed * ISOTOPE_O2_PER_DELTA;
        this.medicinalYield += decayed;
        this.score += decayed * 12;
      }
    }

    this.oxygen = clamp(this.oxygen + o2Delta, 0, 40);
    this.dayProgress += stepFrac;

    // Out-of-limits consequences: integrity drain, wilting, warning klaxon
    const nowOut = this.isOutOfSafeLimits();
    if (nowOut) {
      const overshoot =
        this.oxygen < O2_SAFE_MIN
          ? O2_SAFE_MIN - this.oxygen
          : this.oxygen - O2_SAFE_MAX;
      // Drain integrity proportionally to severity
      this.integrity = Math.max(0, this.integrity - (8 + overshoot * 5.5) * stepFrac);
      this.alertText =
        this.oxygen < O2_SAFE_MIN
          ? `O₂ HYPOXIA WARNING (${this.oxygen.toFixed(1)}%) — ALGAE WILTING!`
          : `O₂ HYPEROXIA OVERFLOW (${this.oxygen.toFixed(1)}%) — BIO-DOME STRESS!`;
      this.alertLevel = 'danger';

      this.klaxonCooldown -= dtSeconds;
      if (this.klaxonCooldown <= 0) {
        this.klaxonCooldown = 1.65;
        this.emit('klaxon', this.oxygen);
      }
    } else if (this.alertLevel === 'danger') {
      this.alertText = '';
      this.alertLevel = 'none';
    }

    // Record continuous telemetry point
    if (this.dayProgress >= this.nextHistorySample || this.dayProgress >= 1) {
      this.nextHistorySample = Math.min(1, this.nextHistorySample + 0.1);
      this.history.push({
        time: this.day - 1 + this.dayProgress,
        oxygen: this.oxygen,
        algaeMass: this.getTotalMass('algae'),
        isotopeMass: this.getTotalMass('isotope'),
      });
    }

    // Check lethal failure
    if (this.integrity <= 0 || this.oxygen <= O2_LETHAL_MIN || this.oxygen >= O2_LETHAL_MAX) {
      this.integrity = 0;
      this.screen = 'gameover';
      this.failReason =
        this.oxygen <= O2_LETHAL_MIN
          ? 'Critical hypoxia: Oxygen dropped to lethal levels.'
          : this.oxygen >= O2_LETHAL_MAX
            ? 'Critical hyperoxia: Unchecked algae bloom triggered a pressure overflow.'
            : 'Habitat Integrity collapsed from prolonged out-of-limits oxygen exposure.';
      const snap = this.getSnapshot();
      this.emit('gameover', snap);
      this.emit('change', snap);
      return;
    }

    // End of Day transition
    if (this.dayProgress >= 1 - 1e-6) {
      this.completeDay();
    } else {
      this.emit('change', this.getSnapshot());
    }
  }

  private completeDay(): void {
    this.dayProgress = 1;
    // Stability bonus if ended inside safe zone
    if (!this.isOutOfSafeLimits()) {
      this.score += 150;
      // Slight integrity recovery when stable
      this.integrity = Math.min(100, this.integrity + 5);
    }

    const finishedDay = this.day;
    this.emit('dayComplete', finishedDay);

    if (this.day >= MAX_DAYS) {
      this.score += Math.round(this.integrity * 5);
      this.screen = 'victory';
      const snap = this.getSnapshot();
      this.emit('victory', snap);
      this.emit('change', snap);
      return;
    }

    // Advance to next Pre-Dawn Calibration
    this.day += 1;
    this.phase = 'calibration';
    this.dayProgress = 0;

    // Clear previous day's locks
    for (const s of this.sectors) {
      s.locked = false;
      s.wilted = this.isOutOfSafeLimits();
    }

    // Trigger Power Surge on Day 2+ (1 sector on Days 2-3, 2 sectors on Days 4-6)
    const lockCount = this.day >= 4 ? 2 : 1;
    const lockedIndices = this.triggerPowerSurge(lockCount);
    if (lockedIndices.length > 0) {
      const labels = lockedIndices.map((idx) => this.sectors[idx].label).join(' & ');
      this.alertText = `POWER SURGE! Sector${lockedIndices.length > 1 ? 's' : ''} ${labels} valve${lockedIndices.length > 1 ? 's' : ''} locked for Day ${this.day}.`;
      this.alertLevel = 'surge';
      this.emit('surge', lockedIndices);
    }

    this.emit('change', this.getSnapshot());
  }

  private triggerPowerSurge(count: number): number[] {
    // Prefer locking occupied sectors so the player genuinely adapts around active valves
    const occupied = this.sectors.filter((s) => s.type !== 'empty').map((s) => s.index);
    const pool = occupied.length >= count ? [...occupied] : this.sectors.map((s) => s.index);
    const chosen: number[] = [];

    for (let i = 0; i < count && pool.length > 0; i++) {
      const pickIdx = Math.floor(this.rand() * pool.length);
      const sectorIdx = pool.splice(pickIdx, 1)[0];
      this.sectors[sectorIdx].locked = true;
      chosen.push(sectorIdx);
    }
    return chosen;
  }

  public getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      day: this.day,
      maxDays: MAX_DAYS,
      phase: this.phase,
      dayProgress: this.dayProgress,
      speedMultiplier: this.speedMultiplier,
      oxygen: this.oxygen,
      integrity: this.integrity,
      medicinalYield: this.medicinalYield,
      score: Math.round(this.score),
      selectedSector: this.selectedSector,
      toolMode: this.toolMode,
      alertText: this.alertText,
      alertLevel: this.alertLevel,
      isOutOfLimits: this.isOutOfSafeLimits(),
      failReason: this.failReason,
      sectors: this.sectors.map((s) => ({ ...s })),
      history: this.history,
      forecast: this.computeForecast(),
    };
  }
}
