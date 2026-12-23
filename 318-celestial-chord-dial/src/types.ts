export type TheoremKind =
  | 'central_angle'
  | 'inscribed_angle'
  | 'semicircle_angle'
  | 'tangent_radius'
  | 'intersecting_chords'
  | 'secant_secant'
  | 'tangent_chord_finale';

export interface LevelDef {
  id: number;
  ringRoman: string;
  planetName: string;
  title: string;
  kind: TheoremKind;
  promptHtml: string;
  hintText: string;
  readoutLabel: string;
  unit: '°' | '';
  minVal: number;
  maxVal: number;
  step: number;
  startVal: number;
  targetVal: number;
  tolerance: number;
  /** Geometry parameters specific to each theorem diagram */
  params: {
    baseAngleDeg?: number;
    vertexAngleDeg?: number;
    arcSpanDeg?: number;
    nearArcDeg?: number;
    farArcDeg?: number;
    segA?: number;
    segB?: number;
    segC?: number;
  };
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  unlockedRingIndex: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  levelIndex: number;
  ringCount: number;
  lockedCount: number;
  currentValue: number;
  targetValue: number;
  isRingLocked: boolean;
  player: {
    dialValue: number;
    ringIndex: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setValue(val: number): void;
  submit(): boolean;
  nextRing(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
