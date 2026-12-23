export type ScreenState = 'title' | 'playing' | 'gameover';

export type AuditStep = 'filter' | 'percent' | 'moe' | 'verdict';

export type FilterAxis = 'row' | 'col';

export interface PercentOption {
  id: string;
  label: string;
  value: number;
  correct: boolean;
  feedback: string;
  isGrandTotalTrap?: boolean;
}

export interface MoeOption {
  id: string;
  label: string;
  shortLabel: string;
  correct: boolean;
  feedback: string;
}

export interface AuditCase {
  id: string;
  desk: string;
  title: string;
  sampleNote: string;
  draftHeadline: string;
  rewrittenHeadline: string;
  verdict: 'CORRECTED' | 'VERIFIED';
  verdictSummary: string;
  conditionalPrompt: string;
  givenPhrase: string;
  targetOutcomePhrase: string;
  rowHeaderTitle: string;
  colHeaderTitle: string;
  rowLabels: [string, string];
  colLabels: [string, string];
  /** counts[row][col] */
  counts: [[number, number], [number, number]];
  /** Step 1: which row or column is the true denominator subgroup */
  filterAxis: FilterAxis;
  filterIndex: 0 | 1;
  /** The target cell (numerator) inside that subgroup */
  targetRow: 0 | 1;
  targetCol: 0 | 1;
  /** Step 2: conditional percentage */
  truePercent: number;
  trapGrandTotalPercent: number;
  percentOptions: PercentOption[];
  /** Step 3: margin of error & confidence interval */
  moe: number;
  ciLow: number;
  ciHigh: number;
  thresholdPercent: number | null;
  moeQuestion: string;
  moeOptions: MoeOption[];
}

export interface SavedRecords {
  bestScore: number;
  bestAccuracy: number;
  shiftsCompleted: number;
}

export interface RuntimeGameState {
  screen: ScreenState;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  caseIndex: number;
  totalCases: number;
  step: AuditStep;
  correctSteps: number;
  totalAttempts: number;
  mistakesOnCurrentStep: number;
  casesAudited: number;
  casesClean: number;
  muted: boolean;
  paused: boolean;
  elapsedSeconds: number;
  player: {
    x: number;
    y: number;
    rank: string;
  };
}

export interface GameHandle {
  state: RuntimeGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  selectFilter(axis: FilterAxis | 'grand', index: number): void;
  selectPercent(optionId: string): void;
  selectMoe(optionId: string): void;
  nextCase(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
