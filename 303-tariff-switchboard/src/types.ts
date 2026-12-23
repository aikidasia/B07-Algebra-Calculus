export type ScreenState = 'title' | 'playing' | 'shift_clear' | 'victory';

export interface TariffRule {
  id: string;
  type: 'constant' | 'linear';
  /** Slope m for linear f(x) = m*x + b (0 for constant) */
  m: number;
  /** Intercept b (or flat constant c) */
  b: number;
  /** Concise label displayed on module card, e.g. "f(x) = 2x + 5" */
  label: string;
  /** Short badge tag */
  tag: 'STEP' | 'LINEAR';
}

export interface DomainInterval {
  id: string;
  start: number;
  end: number;
  leftClosed: boolean;
  rightClosed: boolean;
  ruleId: string | null;
}

export interface TargetSpecRow {
  start: number;
  end: number;
  leftClosed: boolean;
  rightClosed: boolean;
  ruleId: string;
  description: string;
}

export interface LevelConfig {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  xMax: number;
  yMax: number;
  xTickStep: number;
  yTickStep: number;
  rules: TariffRule[];
  targetSpecs: TargetSpecRow[];
  testMeters: number[];
  initialIntervals: Array<{
    start: number;
    end: number;
    leftClosed: boolean;
    rightClosed: boolean;
    ruleId: string | null;
  }>;
}

export interface ShortCircuitConflict {
  x: number;
  intervalIds: [string, string];
  reason: string;
}

export interface GapWarning {
  x: number;
  reason: string;
}

export interface BoardValidation {
  conflicts: ShortCircuitConflict[];
  gaps: GapWarning[];
  unwiredCount: number;
  validIntervalCount: number;
  isClean: boolean;
}

export type MeterResultStatus = 'pending' | 'testing' | 'pass' | 'short_circuit' | 'gap' | 'unwired' | 'wrong_rate';

export interface MeterTestResult {
  x: number;
  expected: number;
  actual: number | null;
  status: MeterResultStatus;
  message: string;
  matchedIntervalId: string | null;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedShift: number;
  clearedShifts: number[];
  highScore: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    shiftIndex: number;
    shiftCount: number;
    isTesting: boolean;
    hasShortCircuit: boolean;
    intervals: DomainInterval[];
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(index?: number): void;
  runMeters(): void;
  solveCurrentShift(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
