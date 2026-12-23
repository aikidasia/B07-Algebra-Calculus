export interface Complex {
  re: number;
  im: number;
}

export type OpKind =
  | 'add'
  | 'sub'
  | 'mul'
  | 'div_real'
  | 'conjugate'
  | 'rationalize'
  | 'trap_i2_plus1';

export type ButtonTheme = 'gold' | 'violet' | 'cyan' | 'amber';

export interface OperationDef {
  id: string;
  label: string;
  sublabel: string;
  kind: OpKind;
  operand?: Complex;
  realDivisor?: number;
  theme: ButtonTheme;
  /** Optional formula explanation shown if this triggers an overload or phase inversion */
  overloadMessage?: string;
  /** For rationalize step: if false, triggers reactance fault / overload */
  isConjugateStep?: boolean;
}

export interface FilterGate {
  id: string;
  pos: Complex;
  kind: 'pass' | 'hazard';
  label: string;
  radius?: number;
}

export interface LevelDef {
  id: number;
  title: string;
  topic: string;
  goalText: string;
  hint: string;
  gridRange: number;
  start: Complex;
  target: Complex;
  par: number;
  /** Optional starting denominator for Complex Division / Rationalization levels */
  initialDenominator?: Complex;
  /** Show the 4-cycle ring (1, i, -1, -i) prominently */
  showICycle?: boolean;
  gates: FilterGate[];
  operations: OperationDef[];
}

export type FeedbackTone = 'info' | 'hint' | 'overload' | 'invert' | 'success';

export interface VectorAnim {
  kind: 'translate' | 'rotate' | 'conjugate' | 'bounce' | 'overload';
  from: Complex;
  to: Complex;
  /** For bounce: intermediate peak point where it hit the wrong gate */
  hitPoint?: Complex;
  progress: number;
  duration: number;
  delta?: Complex;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface ElectricArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  clearedLevels: number[];
  bestScore: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  level: number;
  totalLevels: number;
  current: Complex;
  target: Complex;
  steps: number;
  par: number;
  overloads: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  start(): void;
  selectLevel(index: number): void;
  applyOp(index: number): void;
  resetLevel(): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
