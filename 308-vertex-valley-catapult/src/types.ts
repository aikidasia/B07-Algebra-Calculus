export interface ParabolaParams {
  a: number;
  h: number;
  k: number;
}

export interface SpireObstacle {
  x: number;        // Center x in math units
  width: number;    // Full base width in math units
  height: number;   // Top y in math units (base sits at y = 0)
}

export interface ArchObstacle {
  x: number;        // Center x in math units
  width: number;    // Width in math units
  bottomY: number;  // Bottom clearance y in math units
  topY: number;     // Top y in math units
}

export interface DropZoneConfig {
  xCenter: number;
  halfWidth: number;
  exactLabel?: string;
  driftAmp?: number;    // Oscillates +-driftAmp around xCenter if > 0
  driftSpeed?: number;  // Radians per second
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  initial: ParabolaParams;
  spires: SpireObstacle[];
  arches?: ArchObstacle[];
  dropZone: DropZoneConfig;
  hint: string;
}

export interface SaveData {
  schemaVersion: number;
  currentLevelIndex: number;
  starsByLevel: Record<number, number>;
  highScore: number;
}

export type ScreenMode = 'title' | 'playing' | 'victory';

export interface GameStateSnapshot {
  screen: ScreenMode;
  levelIndex: number;
  levelId: number;
  levelName: string;
  score: number;
  lives: number;
  attempts: number;
  totalStars: number;
  parabola: ParabolaParams;
  xIntercepts: [number, number] | null;
  launching: boolean;
  campX: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setParams(params: Partial<ParabolaParams>): void;
  launch(): void;
  selectLevel(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
