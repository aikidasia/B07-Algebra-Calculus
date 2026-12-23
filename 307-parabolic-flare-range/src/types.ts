export type GameScreen = 'title' | 'playing' | 'gameover';

export type RootClassification = 'two' | 'one' | 'zero';

export type RoundPhase = 'aiming' | 'launching' | 'resolved';

export interface QuadraticProblem {
  id: number;
  a: number;
  b: number;
  c: number;
  discriminant: number;
  classification: RootClassification;
  roots: number[]; // sorted ascending; length 0, 1, or 2
  vertexX: number;
  vertexY: number;
  equationText: string;
  wave: number;
  tidalDrift: number; // visual harbor current speed/direction
}

export interface RoundResult {
  hit: boolean;
  classificationCorrect: boolean;
  rootsCorrect: boolean;
  deltaBonus: boolean;
  pointsEarned: number;
  timedOut: boolean;
  problem: QuadraticProblem;
  playerClass: RootClassification | null;
  playerRoots: number[];
  diagnosticTip: string;
}

export interface SaveData {
  highScore: number;
  bestStreak: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: RoundPhase;
  score: number;
  highScore: number;
  streak: number;
  bestStreak: number;
  lives: number;
  maxLives: number;
  wave: number;
  roundsAttempted: number;
  roundsHit: number;
  fuseRemaining: number;
  fuseDuration: number;
  player: {
    selectedClass: RootClassification | null;
    placedRoots: number[];
    deltaInput: string;
    cursorX: number;
  };
  currentProblem: {
    a: number;
    b: number;
    c: number;
    discriminant: number;
    classification: RootClassification;
    roots: number[];
    equationText: string;
  } | null;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectClassification(cls: RootClassification): void;
  placeRoot(x: number): void;
  launch(): void;
  quickReload(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
