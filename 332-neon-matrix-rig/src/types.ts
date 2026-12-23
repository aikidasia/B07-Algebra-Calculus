export interface Mat2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export type GameScreen = 'title' | 'playing' | 'levelclear' | 'gameover';
export type GameMode = 'campaign' | 'sandbox';
export type PuzzleKind = 'match' | 'inverse';
export type RigType = 'cyberbot' | 'prismfox' | 'hexdrone' | 'starwalker';

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  kind: PuzzleKind;
  rig: RigType;
  /** Target effective matrix E to match (Identity for inverse levels). */
  target: Mat2;
  /** Distortion matrix D applied before player matrix U (Identity for match levels). */
  distortion: Mat2;
  /** Initial player matrix U. */
  initialUser: Mat2;
  /** Hint formula / tip. */
  hint: string;
  /** Hazards enabled for this level. */
  gridShocks?: boolean;
  shearStorm?: boolean;
  /** Shock interval in seconds (if gridShocks). */
  shockInterval?: number;
  /** Shear drift rate per second (if shearStorm). */
  shearRate?: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  highScore: number;
  completedLevels: number[];
}

export interface GameStateSnapshot {
  screen: GameScreen;
  mode: GameMode;
  levelIndex: number;
  levelTitle: string;
  puzzleKind: PuzzleKind;
  rig: RigType;
  score: number;
  highScore: number;
  lives: number;
  syncPercent: number;
  det: number;
  isSingular: boolean;
  userMatrix: Mat2;
  effectiveMatrix: Mat2;
  targetMatrix: Mat2;
  distortionMatrix: Mat2;
  player: { x: number; y: number };
  hazards: {
    gridShocks: boolean;
    shearStorm: boolean;
    shockCountdown: number;
    shockFlash: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setMatrix(m: Partial<Mat2>): void;
  startCampaign(levelIndex?: number): void;
  startSandbox(): void;
  nextLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
