export type TermKind = 'x2' | 'x' | 'const' | 'zero';

export interface Term {
  coeff: number;
  degree: 0 | 1 | 2;
}

export type ProblemType = 'standard' | 'leading_coeff' | 'diff_squares' | 'perfect_square';

export interface Problem {
  id: string;
  tier: number;
  type: ProblemType;
  badge: string;
  /** Top header terms: first binomial (col0, col1) */
  topTerms: [Term, Term];
  /** Left header terms: second binomial (row0, row1) */
  leftTerms: [Term, Term];
  /** Expected 2x2 cell answers: [row0col0, row0col1, row1col0, row1col1] */
  cells: [Term, Term, Term, Term];
  /** Merged diagonal x-term (row0col1 + row1col0) */
  mergedMiddle: Term;
  /** Display expression, e.g. "(2x - 3)(x + 5)" or "(3x + 4)²" */
  expression: string;
  /** Concise hint text for this problem type */
  hint: string;
}

export interface TileOption {
  id: string;
  term: Term;
  label: string;
  kind: TermKind;
  /** True if this tile represents the "0 (OMIT)" naive-squaring trap on Perfect Squares */
  isOmitTrap?: boolean;
  /** True if this tile represents "0 (CANCEL)" on Difference of Squares */
  isCancelOption?: boolean;
  /** True if already placed in the 2x2 grid */
  used?: boolean;
}

export type GameScreen = 'title' | 'playing' | 'gameover';
export type PlayPhase = 'grid' | 'merge' | 'celebrating';

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  totalBuilt: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: PlayPhase;
  round: number;
  totalRounds: number;
  endless: boolean;
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  multiplier: number;
  perfectBuilds: number;
  mistakesThisRound: number;
  trayLocked: boolean;
  trayLockRemaining: number;
  filledCells: number;
  currentExpression: string;
  problemType: ProblemType;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  debugPlaceCorrectNext?(): boolean;
  debugTriggerShortCircuit?(): boolean;
  debugCompleteMerge?(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
