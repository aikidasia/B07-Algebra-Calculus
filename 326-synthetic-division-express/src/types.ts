export type ScreenState = 'title' | 'playing' | 'level_clear' | 'victory';

export type PlayPhase =
  | 'loading'
  | 'ready_to_run'
  | 'cascading'
  | 'gap_pause'
  | 'remainder_fail'
  | 'gate_open';

export interface ManifestTerm {
  coeff: number;
  degree: number;
}

export interface JunctionGapSpec {
  col: number;
  phase: 'multiply' | 'add';
}

export interface LevelConfig {
  id: number;
  name: string;
  degree: number;
  /** Full descending coefficients including zeros for missing degrees */
  coeffs: number[];
  /** Candidate roots offered on the switch dial */
  candidates: number[];
  /** Initial root switch selection (never starts on a valid root so player actively engages) */
  defaultC: number;
  /** Junction gaps that interrupt the cascade for mental math patching */
  gaps: JunctionGapSpec[];
  /** Concise dispatcher tip shown on level start */
  tip: string;
}

export interface CascadeStep {
  col: number;
  type: 'drop' | 'multiply' | 'add';
  value: number;
  /** For multiply: prevBottom * c; for add: topCoeff + midVal */
  operandA: number;
  operandB: number;
  isGap: boolean;
}

export interface GapChallenge {
  stepIndex: number;
  col: number;
  phase: 'multiply' | 'add';
  prompt: string;
  correctValue: number;
  options: number[];
  timeRemaining: number;
  maxTime: number;
}

export interface GamePublicState {
  screen: ScreenState;
  phase: PlayPhase;
  levelIndex: number;
  levelCount: number;
  score: number;
  streak: number;
  bestStreak: number;
  lives: number;
  selectedC: number;
  loadedSlots: (number | null)[];
  turboActive: boolean;
  remainder: number | null;
  player: {
    x: number;
    y: number;
    activeCol: number;
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectRoot(c: number): void;
  autoLoadManifest(): void;
  launchCascade(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
