export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type DomainMode = 'all' | 'gte' | 'lte';

export interface DomainRestriction {
  mode: DomainMode;
  bound: number;
}

export type TierCategory = 'linear' | 'cubic' | 'radical' | 'quadratic';

export interface TierConfig {
  id: number;
  name: string;
  subtitle: string;
  category: TierCategory;
  /** Display formula for f(x), e.g. "2x + 4" */
  displayFx: string;
  /** Natural domain of f(x) before player restriction, if any (e.g. sqrt(x + 2) has minX = -2) */
  naturalDomainMin?: number;
  /** Evaluates f(x); returns NaN if outside natural domain */
  evalFx: (x: number) => number;
  /** Whether the function fails HLT without a domain restriction */
  requiresDomainRestriction: boolean;
  /** Vertex x-coordinate for parabolas (used for hints and validation) */
  vertexX?: number;
  /** Suggested starting hint for the algebraic swap */
  swapHint: string;
  /** Canonical example answer for reference/auto-solve in debug */
  exampleAnswer: string;
  /** Default domain for exampleAnswer */
  exampleDomain: DomainRestriction;
  /** Signal storm intensity 0..1 */
  stormIntensity: number;
  /** Time budget in seconds for this tier */
  timeLimit: number;
  /** Graph coordinate range [-range, range] */
  graphRange: number;
}

export interface HLTResult {
  passed: boolean;
  failY?: number;
  hitX1?: number;
  hitX2?: number;
}

export interface SignalTestSample {
  inputX: number;
  midU: number;
  outputY: number;
  passed: boolean;
}

export interface VerificationResult {
  ok: boolean;
  stage: 'parse' | 'hlt' | 'composition' | 'pass';
  message: string;
  hlt: HLTResult;
  sample?: SignalTestSample;
}

export interface FractureBranch {
  points: Array<{ x: number; y: number }>;
  alpha: number;
  width: number;
}

export interface StormParticle {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  glyph: string;
  phase: number;
}

export interface InspectionPoint {
  x: number;
  y: number;
}

export interface TestAnimationState {
  active: boolean;
  phase: 'hlt' | 'signal' | 'success' | 'shatter';
  progress: number; // 0..1
  hltY: number;
  result: VerificationResult | null;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  lives: number; // 0..4 mirror integrity segments (25% each)
  integrity: number; // 0..100
  tierIndex: number;
  tierId: number;
  tierName: string;
  timeRemaining: number;
  streak: number;
  expression: string;
  domain: DomainRestriction;
  muted: boolean;
  player: {
    x: number;
    y: number;
    tier: number;
    integrity: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
  startGame: () => void;
  setExpression: (expr: string) => void;
  setDomain: (mode: DomainMode, bound?: number) => void;
  triggerTest: () => VerificationResult | null;
  solveCurrentTier: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
