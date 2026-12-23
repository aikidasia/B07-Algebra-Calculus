export type GameScreen = 'title' | 'playing' | 'gameover';

export type SideKey = 'vertical' | 'horizontal' | 'hypotenuse';
export type SideLabel = 'O' | 'A' | 'H';
export type TrigRatio = 'sin' | 'cos' | 'tan' | 'arcsin' | 'arccos' | 'arctan';
export type ProblemKind = 'elevation' | 'depression' | 'tower';

export interface SideInfo {
  key: SideKey;
  correctLabel: SideLabel;
  lengthMeters: number;
  known: boolean;
  isUnknownTarget: boolean;
  displayText: string;
}

export interface TrigProblem {
  id: number;
  kind: ProblemKind;
  isInverse: boolean;
  angleDeg: number;
  shipTexture: 'ship_trawler' | 'ship_sailboat' | 'ship_tugboat';
  shipName: string;
  sides: Record<SideKey, SideInfo>;
  correctRatio: TrigRatio;
  /** Ratio options shown in Step 2 */
  ratioOptions: [TrigRatio, TrigRatio, TrigRatio];
  /** Horizontal distance normalized in [0.42, 0.86] of sea span for visual variety */
  visualDistanceFactor: number;
  /** Short badge label */
  badgeText: string;
  /** Explanation of what is known and unknown */
  summaryText: string;
  /** Exact calculated answer value (meters or degrees) */
  answerValue: number;
  answerUnit: 'm' | '°';
}

export interface PersistentRecords {
  bestScore: number;
  bestStreak: number;
  totalRescues: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  timeRemaining: number;
  streak: number;
  bestStreak: number;
  rescues: number;
  step: 1 | 2 | 3; // 1 = labeling O/A/H, 2 = selecting ratio, 3 = flare in flight
  labeledCount: number;
  selectedLabel: SideLabel;
  selectedRatio: TrigRatio | null;
  problemId: number;
  problemKind: ProblemKind | null;
  isInverse: boolean;
  correctRatio: TrigRatio | null;
  player: {
    x: number;
    y: number;
    beaconAngleDeg: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  labelSide(side: SideKey, label: SideLabel): boolean;
  selectRatio(ratio: TrigRatio): void;
  fireFlare(): void;
  getProblem(): TrigProblem | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
