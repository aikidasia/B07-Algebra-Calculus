export type TheoremId = 'SSS' | 'SAS' | 'ASA' | 'AAS' | 'HL' | 'SSA' | 'AAA';

export type HiddenFeatureType = 'none' | 'reflexive' | 'vertical' | 'alt_interior';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface SideMark {
  triIndex: 0 | 1;
  edgeIndex: 0 | 1 | 2; // 0: v0-v1, 1: v1-v2, 2: v2-v0
  ticks: 1 | 2 | 3;
  isHidden?: boolean;
}

export interface AngleMark {
  triIndex: 0 | 1;
  vertexIndex: 0 | 1 | 2;
  arcs: 1 | 2 | 3;
  isRightAngle?: boolean;
  isHidden?: boolean;
}

export interface ParallelMark {
  triIndex: 0 | 1;
  edgeIndex: 0 | 1 | 2;
  chevrons: 1 | 2;
}

export interface HiddenFeatureSpec {
  type: HiddenFeatureType;
  label: string;
  hintText: string;
  // Hit zones in normalized scanner space ([-1..1] x [-0.6..0.6])
  hitPoint: Vec2;
  hitRadius: number;
  // Optional segment for reflexive side highlight
  segment?: [Vec2, Vec2];
  // Optional secondary hit point (e.g. second angle in alt_interior)
  secondaryHitPoint?: Vec2;
}

export interface SSADemoGeometry {
  // Triangle B is the swinging triangle: A = fixed angle vertex, C = pivot vertex,
  // B1 = acute solution, B2 = obtuse solution on ray A -> B_far
  vertexA: Vec2;
  pivotC: Vec2;
  pointB1: Vec2;
  pointB2: Vec2;
  swingRadius: number;
  angleA: number; // angle of ray A->B in radians
  // Marks preserved during swing: side AC (1 tick), side CB (2 ticks), angle A (1 arc)
  tickAC: 1 | 2 | 3;
  tickCB: 1 | 2 | 3;
  arcA: 1 | 2 | 3;
}

export interface AAADemoGeometry {
  centerB: Vec2;
  baseScale: number;
  minScale: number;
  maxScale: number;
}

export interface RibPairCase {
  id: string;
  serial: string;
  theorem: TheoremId;
  isCongruent: boolean;
  triA: [Vec2, Vec2, Vec2];
  triB: [Vec2, Vec2, Vec2];
  sideMarks: SideMark[];
  angleMarks: AngleMark[];
  parallelMarks: ParallelMark[];
  hiddenFeature: HiddenFeatureSpec;
  explanation: string;
  ssaDemo?: SSADemoGeometry;
  aaaDemo?: AAADemoGeometry;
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

export interface SaveProfile {
  highScore: number;
  shiftsCompleted: number;
  bestAccuracy: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  timeRemaining: number;
  quota: number;
  verified: number;
  attempts: number;
  correctCount: number;
  trapsCaught: number;
  accuracy: number;
  shiftPassed: boolean;
  currentSerial: string;
  expectedTheorem: TheoremId | null;
  hiddenFeatureType: HiddenFeatureType;
  hiddenFeatureTagged: boolean;
  phase: 'inspect' | 'anim_pass' | 'anim_trap' | 'anim_error';
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  tagHiddenFeature(): boolean;
  submitTheorem(theorem: TheoremId): void;
  advanceCase(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
