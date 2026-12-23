export type RuleType = 'power' | 'product' | 'quotient' | 'chain';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type GamePhase =
  | 'title'
  | 'secant'
  | 'rule_select'
  | 'formula_select'
  | 'launch'
  | 'running'
  | 'stage_clear'
  | 'stage_fail'
  | 'victory';

export interface FormulaOption {
  id: string;
  label: string;
  correct: boolean;
  hint: string;
}

export interface StormSpikeConfig {
  /** Time coordinate along the track where the voltage spike hits */
  t: number;
  /** Intensity of slope distortion */
  severity: number;
}

export interface StageConfig {
  id: number;
  name: string;
  ruleType: RuleType;
  ruleName: string;
  equationDisplay: string;
  derivativeDisplay: string;
  accelDisplay: string;
  tMin: number;
  tMax: number;
  tAnchor: number;
  initialDt: number;
  /** Position curve x(t) */
  xFn: (t: number) => number;
  /** Exact velocity v(t) = x'(t) */
  vFn: (t: number) => number;
  /** Exact acceleration a(t) = v'(t) */
  aFn: (t: number) => number;
  formulaOptions: FormulaOption[];
  spikes: StormSpikeConfig[];
  runDurationSec: number;
}

export interface RunSummary {
  passed: boolean;
  isFinalStage: boolean;
  stageIndex: number;
  stageName: string;
  exactVelocity: number;
  spikesAbsorbed: number;
  spikesTotal: number;
  stability: number;
  score: number;
  ruleName: string;
  derivativeDisplay: string;
}

export interface TelemetrySnapshot {
  screen: GameScreen;
  phase: GamePhase;
  stageIndex: number;
  stageCount: number;
  stageName: string;
  equationDisplay: string;
  derivativeDisplay: string;
  dt: number;
  avgSlope: number;
  instSlope: number;
  accel: number;
  trainT: number;
  trainProgress: number;
  stability: number;
  shieldActive: boolean;
  shieldCharge: number;
  score: number;
  lives: number;
  spikesAbsorbed: number;
  spikesTotal: number;
  tangentLocked: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    phase: GamePhase;
    stageIndex: number;
    score: number;
    lives: number;
    stability: number;
    dt: number;
    avgSlope: number;
    instSlope: number;
    tangentLocked: boolean;
    shieldActive: boolean;
    player: { t: number; x: number; v: number; a: number };
  };
  sim(seconds: number): void;
  startGame(): void;
  setDt(dt: number): void;
  selectRule(rule: RuleType): void;
  selectFormula(id: string): void;
  triggerShield(): void;
  nextStage(): void;
  restartStage(): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
