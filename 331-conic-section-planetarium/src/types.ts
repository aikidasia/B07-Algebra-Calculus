export type ConicType = 'ellipse' | 'hyperbola' | 'parabola';

export type AxisOrientation = 'horizontal' | 'vertical';

export interface Vec2 {
  x: number;
  y: number;
}

export interface ConicParams {
  type: ConicType;
  orientation: AxisOrientation;
  /** Center (h, k) for ellipse/hyperbola, or Vertex (h, k) for parabola */
  h: number;
  k: number;
  /** Semi-major axis (ellipse) or semi-transverse axis (hyperbola). Unused for parabola. */
  a: number;
  /** Semi-minor axis (ellipse) or semi-conjugate axis (hyperbola). Unused for parabola. */
  b: number;
  /** Focal distance p for parabola (signed: + opens right/up, - opens left/down). Unused for ellipse/hyperbola. */
  p: number;
}

export interface MoonTarget {
  x: number;
  y: number;
  label?: string;
}

export interface AsteroidProp {
  x: number;
  y: number;
  radius: number;
}

export interface LevelDef {
  id: number;
  name: string;
  conicType: ConicType;
  subtitle: string;
  hint: string;
  target: ConicParams;
  initial: ConicParams;
  moons: MoonTarget[];
  asteroids: AsteroidProp[];
  /** Which branch of a hyperbola (+1 right/up or -1 left/down) the probe launches on */
  hyperbolaBranch?: 1 | -1;
}

export interface SaveData {
  schemaVersion: number;
  currentLevelIndex: number;
  clearedLevels: number[];
  score: number;
  highScore: number;
}

export type GameScreen = 'title' | 'playing' | 'levelcomplete' | 'victory';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  levelIndex: number;
  levelId: number;
  levelName: string;
  conicType: ConicType;
  equationMatched: boolean;
  probeActive: boolean;
  moonsHit: number;
  moonsTotal: number;
  asteroidsHit: number;
  params: ConicParams;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadLevel(index: number): void;
  snapToSolution(): void;
  launchProbe(): void;
  rotateAstrolabe(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
