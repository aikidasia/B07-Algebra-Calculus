export type RiemannMethod = 'left' | 'right' | 'midpoint' | 'trapezoid';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface Scenario {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  a: number;
  b: number;
  yMin: number;
  yMax: number;
  baseLevel: number;      // Starting reservoir liters (out of 1000)
  capacity: number;       // Max reservoir liters (1000)
  safeMin: number;        // Low-level warning threshold
  safeMax: number;        // Overflow warning threshold
  tolerance: number;      // Target |S_n - I_exact| in liters to unlock FTC
  hasFlowSpikes: boolean; // Oscillating sine-wave surge scenario
  formulaLabel: string;   // Display formula for r(t)
  antiderivativeLabel: string; // Display formula for F(t)
  rate: (t: number) => number;
  antiderivative: (t: number) => number;
  secondDerivative: (t: number) => number;
}

export interface RiemannSlice {
  x0: number;
  x1: number;
  dt: number;
  yLeft: number;
  yRight: number;
  sampleT: number;
  sampleY: number;
  area: number;
  isPositive: boolean;
}

export interface RiemannEvaluation {
  slices: RiemannSlice[];
  sum: number;
  lowerBound: number;
  upperBound: number;
  exactIntegral: number;
  absError: number;
  withinTolerance: boolean;
  avgDt: number;
  inflectionPoints: number[];
  maxAbsRate: number;
}

export interface SafeViewportRect {
  topInset: number;
  bottomInset: number;
  width: number;
  height: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  level: number;
  scenarioId: string;
  method: RiemannMethod;
  n: number;
  probeActive: boolean;
  ftcUnlocked: boolean;
  riemannSum: number;
  exactIntegral: number;
  absError: number;
  tolerance: number;
  waterLevel: number;
  warningActive: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setMethod(method: RiemannMethod): void;
  setN(n: number): void;
  toggleProbe(): void;
  unlockFtc(): void;
  nextScenario(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
