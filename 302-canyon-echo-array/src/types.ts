export type GameScreen = 'title' | 'playing' | 'gameover';
export type PuzzleMode = 'graph' | 'split';
export type PlayModeFilter = 'campaign' | 'graph' | 'split';

export interface Vec2 {
  x: number;
  y: number;
}

export interface GraphPuzzle {
  mode: 'graph';
  id: number;
  wave: number;
  // Target y = a|x - h| + k
  targetA: number;
  targetH: number;
  targetK: number;
  // Symmetric horizontal distance from h to twin sensors
  sensorDx: number;
  // Computed sensor positions
  sensorLeft: Vec2;
  sensorRight: Vec2;
  // Previous sensor positions for smooth reposition animation
  prevSensorLeft?: Vec2;
  prevSensorRight?: Vec2;
  repositionT: number; // 0 -> 1
  label: string;
}

export interface SplitPuzzle {
  mode: 'split';
  id: number;
  wave: number;
  // Target |ax + b| = c
  a: number;
  b: number;
  c: number;
  hasSolution: boolean;
  // Sorted true roots when hasSolution is true (x1 <= x2)
  root1: number | null;
  root2: number | null;
  vertexX: number; // -b / a
  prevRoot1?: number | null;
  prevRoot2?: number | null;
  repositionT: number; // 0 -> 1
  label: string;
}

export type Puzzle = GraphPuzzle | SplitPuzzle;

export interface PlayerAim {
  // Graph mode controls
  a: number;
  h: number;
  k: number;
  // Split mode controls
  x1: number;
  x2: number;
}

export interface RadarRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

export interface PulsePacket {
  t: number; // 0..1 along branch
  speed: number;
  hit: boolean;
  isNoSolutionCheck?: boolean;
  startLeft: Vec2;
  endLeft: Vec2;
  startRight: Vec2;
  endRight: Vec2;
}

export interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface FeedbackBanner {
  text: string;
  subtext: string;
  kind: 'success' | 'miss' | 'info' | 'levelup';
  timer: number;
}

export interface PersistedRecords {
  highScore: number;
  bestWave: number;
  bestStreak: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  streak: number;
  wave: number;
  puzzlesSolvedInWave: number;
  puzzlesPerWave: number;
  modeFilter: PlayModeFilter;
  puzzleMode: PuzzleMode;
  proximity: number;
  player: {
    a: number;
    h: number;
    k: number;
    x1: number;
    x2: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(mode?: PlayModeFilter): void;
  firePulse(): void;
  flagNoSolution(): void;
  setAim(partial: Partial<PlayerAim>): void;
  getCurrentPuzzle(): Puzzle;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
