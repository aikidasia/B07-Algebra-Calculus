export interface Vec2 {
  x: number;
  y: number;
}

export interface BuoyDef {
  id: string;
  x: number;
  y: number;
  radius: number;
}

export interface DebrisDef {
  x: number;
  y: number;
  radius: number;
  drift?: Vec2;
}

export interface WhirlpoolDef {
  x: number;
  y: number;
  radius: number;
  strength: number; // tangential swirl speed
  clockwise: boolean;
}

export interface DockDef {
  zoneX: number;
  zoneY: number;
  zoneRadius: number;
  /** Direction vector D along the pier wall */
  wallVec: Vec2;
  /** Unit-ish side indicating which perpendicular points INTO the pier */
  pierNormal: Vec2;
  /** Initial thruster vector T shown when entering docking phase */
  initialThruster: Vec2;
}

export interface LevelConfig {
  id: number;
  title: string;
  objective: string;
  hint: string;
  startPos: Vec2;
  initialHeading: Vec2;
  current: Vec2;
  wind: Vec2;
  buoys: BuoyDef[];
  debris: DebrisDef[];
  whirlpools: WhirlpoolDef[];
  dock?: DockDef;
}

export type GameScreen = 'title' | 'playing' | 'levelclear' | 'gameover';
export type PlayPhase = 'planning' | 'sailing' | 'docking' | 'dock_anim' | 'failed';

export interface TelemetrySnapshot {
  levelIndex: number;
  levelCount: number;
  levelTitle: string;
  objective: string;
  phase: PlayPhase;
  score: number;
  hullPct: number;
  heading: Vec2;
  current: Vec2;
  wind: Vec2;
  resultant: Vec2;
  dockWall: Vec2 | null;
  thruster: Vec2 | null;
  dotProduct: number;
  dockAngleDeg: number;
  isExactPerpendicular: boolean;
  isDragging: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    phase: PlayPhase;
    levelIndex: number;
    score: number;
    lives: number;
    player: { x: number; y: number; vx: number; vy: number; hullPct: number };
    heading: Vec2;
    resultant: Vec2;
    thruster: Vec2 | null;
    dotProduct: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setHeading(x: number, y: number): void;
  setThruster(x: number, y: number): void;
  launch(): void;
  resetLevel(): void;
  loadLevel(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
