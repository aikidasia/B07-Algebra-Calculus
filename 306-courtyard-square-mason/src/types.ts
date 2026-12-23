export type GameScreen = 'title' | 'playing' | 'gameover';

export type PuzzlePhase = 'split' | 'place_halves' | 'place_corner' | 'complete';

export interface CornerOption {
  /** Number of columns in the candidate turquoise stone block */
  cols: number;
  /** Number of rows in the candidate turquoise stone block */
  rows: number;
  /** Total unit tiles (cols * rows) */
  value: number;
  /** Whether this option is the exact (b/2)^2 square */
  isCorrect: boolean;
}

export interface LevelConfig {
  id: number;
  roman: string;
  name: string;
  /** Linear coefficient b in x^2 + bx + c = 0 (always even so b/2 is an integer) */
  b: number;
  /** Constant term c in x^2 + bx + c = 0 */
  c: number;
  /** Exact roots display string */
  rootsText: string;
  /** Candidate turquoise corner stone options (4 choices, including exact (b/2)^2) */
  cornerOptions: CornerOption[];
}

export interface SaveData {
  schemaVersion: number;
  currentLevelIndex: number;
  completedLevels: number[];
  score: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  levelIndex: number;
  levelCount: number;
  phase: PuzzlePhase;
  completedCount: number;
  mistakes: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectLevel(index: number): void;
  resetLevel(): void;
  advanceStepForTest?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
