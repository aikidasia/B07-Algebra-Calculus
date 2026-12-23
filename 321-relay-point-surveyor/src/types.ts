export interface GridPoint {
  x: number;
  y: number;
}

export type MissionType = 'midpoint' | 'partition' | 'bisector';

export interface LevelConfig {
  id: number;
  name: string;
  cityAName: string;
  cityBName: string;
  towerA: GridPoint;
  towerB: GridPoint;
  type: MissionType;
  /** Ratio m:n from A to B (for midpoint m=1, n=1; for bisector m=1, n=1) */
  ratioM: number;
  ratioN: number;
  /** Exact target point for repeater (or midpoint for bisector step 1) */
  target: GridPoint;
  badgeText: string;
  formulaTitle: string;
  formulaExpr: string;
  formulaHint: string;
}

export interface SaveData {
  highestLevel: number;
  bestScore: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  levelIndex: number;
  levelCount: number;
  overloads: number;
  levelOverloads: number;
  overloadActive: boolean;
  bisectorStep: 1 | 2;
  levelComplete: boolean;
  player: GridPoint;
  target: GridPoint;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  placeAt(gx: number, gy: number): boolean;
  resetBreaker(): void;
  nextLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
