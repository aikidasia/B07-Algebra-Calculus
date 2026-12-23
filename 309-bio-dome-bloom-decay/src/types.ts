export type SectorType = 'empty' | 'algae' | 'isotope';

export type DayPhase = 'calibration' | 'simulating';

export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type ToolMode = 'inspect' | 'algae' | 'isotope' | 'clear';

export interface SectorState {
  index: number;
  col: number;
  row: number;
  label: string;
  type: SectorType;
  /** Current biomass (algae) or isotope mass (mg) */
  mass: number;
  /** Valve rate r in [0.05, 0.50] */
  rate: number;
  /** Locked for the current day by a power surge */
  locked: boolean;
  /** Visual wilt flag when O2 is outside safe bounds */
  wilted: boolean;
}

export interface HistoryPoint {
  /** Continuous timeline value: 0.0 = start of Day 1, 1.0 = end of Day 1, etc. */
  time: number;
  oxygen: number;
  algaeMass: number;
  isotopeMass: number;
}

export interface SectorForecast {
  index: number;
  startMass: number;
  endMass: number;
  deltaMass: number;
  o2Delta: number;
  yieldDelta: number;
}

export interface DayForecast {
  startO2: number;
  endO2: number;
  netO2Delta: number;
  endAlgaeMass: number;
  endIsotopeMass: number;
  projectedYield: number;
  status: 'safe' | 'warn' | 'danger';
  sectors: SectorForecast[];
}

export interface SimSnapshot {
  screen: GameScreen;
  day: number;
  maxDays: number;
  phase: DayPhase;
  dayProgress: number;
  speedMultiplier: number;
  oxygen: number;
  integrity: number;
  medicinalYield: number;
  score: number;
  selectedSector: number;
  toolMode: ToolMode;
  alertText: string;
  alertLevel: 'none' | 'surge' | 'danger';
  isOutOfLimits: boolean;
  failReason: string;
  sectors: SectorState[];
  history: HistoryPoint[];
  forecast: DayForecast;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    victory: boolean;
    score: number;
    lives: number;
    day: number;
    phase: DayPhase;
    oxygen: number;
    integrity: number;
    medicinalYield: number;
    selectedSector: number;
    lockedCount: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  startDay(): void;
  selectSector(index: number): void;
  placeSector(index: number, type: SectorType): void;
  setValveRate(index: number, rate: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
