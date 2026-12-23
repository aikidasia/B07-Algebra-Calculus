export type ScreenState = 'title' | 'playing' | 'unlocking' | 'victory';

export interface QuadraticLevel {
  id: number;
  title: string;
  subtitle: string;
  /** Original quadratic Ax^2 + Bx + C */
  A: number;
  B: number;
  C: number;
  /** Helpful locksmith hint if requested */
  hint: string;
}

export interface AreaGridAnalysis {
  /** Outer top row headers: [term1, term2] e.g. ["x", "+ 3"] */
  topHeaders: [string, string];
  /** Outer left col headers: [term1, term2] e.g. ["2x", "+ 1"] */
  leftHeaders: [string, string];
  /** 2x2 cell text values */
  tl: string;
  tr: string;
  bl: string;
  br: string;
  /** Cell verification flags */
  tlOk: boolean;
  trOk: boolean;
  blOk: boolean;
  brOk: boolean;
  /** Sum of the four cells as formatted polynomial */
  sumText: string;
  /** Whether the 2x2 grid equals the reduced target quadratic */
  gridMatchesReduced: boolean;
  /** Complete factored form display string */
  factoredDisplay: string;
}

export interface FactorAnalysis {
  trueGcf: number;
  gcfDividesAll: boolean;
  gcfComplete: boolean;
  reducedA: number;
  reducedB: number;
  reducedC: number;
  targetProduct: number;
  targetSum: number;
  currentProduct: number;
  currentSum: number;
  productMatches: boolean;
  sumMatches: boolean;
  isCompleteSolution: boolean;
  areaGrid: AreaGridAnalysis;
}

export interface VaultSaveData {
  bestScore: number;
  vaultsCrackedTotal: number;
  bestStreak: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  levelIndex: number;
  totalCuratedLevels: number;
  vaultNumber: number;
  gcf: number;
  f1: number;
  f2: number;
  jamTimer: number;
  streak: number;
  vaultsCracked: number;
  attempts: number;
  jams: number;
  isSolved: boolean;
  player: {
    activeControl: 'gcf' | 't1' | 't2';
    isJammed: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setDial(gcf: number, f1: number, f2: number): void;
  verify(): boolean;
  nextVault(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
