export type ModelType = 'linear' | 'quadratic' | 'exponential';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface DataPoint {
  x: number;
  y: number;
}

export interface RegressionResult {
  model: ModelType;
  /** Predicted y for a given x */
  predict: (x: number) => number;
  /** Human-readable equation string */
  equation: string;
  /** Residuals e_i = y_i - y_hat_i */
  residuals: number[];
  /** Coefficient of determination R^2 in original y-space */
  r2: number;
  /** Linear correlation r (for linear) or signed fit index sqrt(R^2) */
  r: number;
  /** Root mean square error */
  rmse: number;
  /** Whether residual diagnostics indicate a systematic curved mismatch */
  isPatterned: boolean;
  /** Diagnostic label shown on residual monitor */
  patternLabel: string;
  /** Fitted quadratic curve over residuals e(x) to visualize U-shape when patterned */
  residualTrend: (x: number) => number;
  /** Curvature strength metric (0..1) */
  curvatureScore: number;
}

export interface MissionConfig {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  trueModel: ModelType;
  initialModel: ModelType;
  points: DataPoint[];
  /** Optional proactive gremlin raid when player first encounters a mismatch on this mission */
  gremlinRaid?: boolean;
  briefing: string;
}

export interface SlopeChallenge {
  p1: DataPoint;
  p2: DataPoint;
  rise: number;
  run: number;
  answer: number;
  choices: number[];
  hintShown: boolean;
  attempts: number;
}

export type AlienMood = 'mischievous' | 'hungry' | 'happy' | 'hiccup';

export interface AlienState {
  active: boolean;
  mood: AlienMood;
  reason: string;
  challenge: SlopeChallenge | null;
  enterProgress: number; // 0..1
  happyTimer: number; // >0 while celebrating munch before dismissing
  hiccupTimer: number; // >0 while showing wrong-answer hiccup
  scramblePhase: number;
}

export interface MissionStats {
  validated: number;
  mismatchesRejected: number;
  aliensFed: number;
  mistakes: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    highScore: number;
    lives: number;
    streak: number;
    missionIndex: number;
    missionCount: number;
    selectedModel: ModelType;
    trueModel: ModelType;
    alienActive: boolean;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectModel?(model: ModelType): void;
  validateModel?(): void;
  rejectModel?(): void;
  submitSlope?(value: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
