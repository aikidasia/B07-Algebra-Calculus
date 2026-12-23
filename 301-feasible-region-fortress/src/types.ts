export type InequalityOp = '<=' | '<' | '>=' | '>';
export type LineStyle = 'solid' | 'dashed';
export type ConstraintColor = 'cyan' | 'amber' | 'teal' | 'orange';
export type ToolMode = 'straightedge' | 'prism' | 'caliper';

export type GameScreen = 'title' | 'playing' | 'level_clear' | 'gameover' | 'victory';
export type PlayPhase = 'plot_line' | 'shade_halfplane' | 'prism_scan' | 'optimize_vertex' | 'heatwave_alert';

export interface Point {
  x: number;
  y: number;
}

export interface Constraint {
  id: string;
  label: string;
  formula: string;
  /** Standard form: a*x + b*y {op} c */
  a: number;
  b: number;
  c: number;
  op: InequalityOp;
  strict: boolean;
  color: ConstraintColor;
  hint: string;
  isHeatwave?: boolean;
}

export interface LevelConfig {
  id: number;
  code: string;
  name: string;
  briefing: string;
  gridMax: number;
  /** Objective function: Impact(x, y) = objX * x + objY * y */
  objX: number;
  objY: number;
  objLabel: string;
  constraints: Constraint[];
  /** Optional mid-game heatwave constraint triggered after initial constraints are shaded */
  heatwaveConstraint?: Constraint;
  heatwaveMessage?: string;
  surplusBonus: number;
}

export interface VertexInfo {
  x: number;
  y: number;
  impact: number;
  isOpen: boolean;
  tested: boolean;
  isOptimal: boolean;
}

export interface PlottedConstraintState {
  constraint: Constraint;
  linePlotted: boolean;
  shaded: boolean;
  p1?: Point;
  p2?: Point;
  pulseTimer: number;
}

export interface ShatterShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  angle: number;
  vAngle: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface TestPointFx {
  x: number;
  y: number;
  text: string;
  valid: boolean;
  timer: number;
  maxTimer: number;
}

export interface BreachFx {
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
  label: string;
}

export interface PrismWaveFx {
  cx: number;
  cy: number;
  timer: number;
  maxTimer: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  unlockedLevel: number;
  totalCrates: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    subscreen: GameScreen;
    phase: PlayPhase;
    level: number;
    score: number;
    lives: number;
    crates: number;
    activeConstraintIndex: number;
    lineStyle: LineStyle;
    tool: ToolMode;
    prismScanned: boolean;
    heatwaveActive: boolean;
    selectedVertex: Point | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(index: number): void;
  autoSolveStep?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
