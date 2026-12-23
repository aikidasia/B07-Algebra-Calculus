export type QuadrantKey = 'QI' | 'QII' | 'QIII' | 'QIV' | 'AXIS';

export type OrderCategory = 'Radians' | 'Degrees' | 'Negative' | 'Coterminal';

export interface UnitCircleStop {
  id: string;
  deg: number; // 0..330
  rad: number; // 0..2pi
  radLabel: string;
  degLabel: string;
  cosLabel: string;
  sinLabel: string;
  coordLabel: string;
  cosVal: number;
  sinVal: number;
  quadrant: QuadrantKey;
  astcHint: string;
}

export interface PassengerOrder {
  stop: UnitCircleStop;
  promptLabel: string;
  category: OrderCategory;
  targetRadUnwrapped: number;
  explanation: string;
  choices: string[];
}

export type GameScreen = 'title' | 'playing' | 'shift_complete' | 'gameover';

export interface PlayerSaveData {
  highScore: number;
  bestStreak: number;
  totalStars: number;
  highestShift: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  stars: number;
  shift: number;
  orderIndex: number;
  ordersPerShift: number;
  targetAngleLabel: string;
  targetCoord: string;
  targetQuadrant: QuadrantKey;
  currentAngleRad: number;
  currentAngleDeg: number;
  angleLocked: boolean;
  selectedCoord: string | null;
  selectedQuadrant: QuadrantKey | null;
  rewardTier: 1 | 2 | 3;
  hintsEnabled: boolean;
  isResetting: boolean;
  player: {
    x: number;
    y: number;
    angleRad: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift?(shift?: number): void;
  setAngleRad?(rad: number): void;
  selectCoord?(coord: string): void;
  selectQuadrant?(quad: QuadrantKey): void;
  attemptDock?(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
