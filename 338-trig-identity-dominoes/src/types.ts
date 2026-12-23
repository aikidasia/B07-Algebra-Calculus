export type TrigFn = 'sin' | 'cos' | 'tan' | 'sec' | 'csc' | 'cot';
export type TrigArg = 'x' | '2x' | '-x';

export type ExprNode =
  | { id: string; type: 'const'; value: number }
  | { id: string; type: 'func'; fn: TrigFn; arg: TrigArg; power: number }
  | { id: string; type: 'neg'; child: ExprNode }
  | { id: string; type: 'add'; terms: ExprNode[] }
  | { id: string; type: 'sub'; left: ExprNode; right: ExprNode }
  | { id: string; type: 'mul'; factors: ExprNode[] }
  | { id: string; type: 'div'; num: ExprNode; den: ExprNode };

export type DominoCategory =
  | 'pythagorean'
  | 'reciprocal'
  | 'quotient'
  | 'evenodd'
  | 'doubleangle'
  | 'algebra';

export type DominoRuleId =
  | 'pyth_sin2_cos2'
  | 'pyth_1_minus_cos2'
  | 'pyth_1_minus_sin2'
  | 'pyth_sec2_minus_1'
  | 'pyth_1_plus_tan2'
  | 'recip_sec'
  | 'recip_csc'
  | 'recip_cot'
  | 'quot_tan'
  | 'quot_cot'
  | 'quot_sin_over_cos'
  | 'eo_sin_neg'
  | 'eo_cos_neg'
  | 'eo_tan_neg'
  | 'dbl_sin2x'
  | 'dbl_cos2x_sin'
  | 'dbl_cos2x_cos'
  | 'alg_cancel'
  | 'alg_combine'
  // Realistic Precalc trap dominoes caught by live numeric spot-checking:
  | 'trap_sin_plus_cos'
  | 'trap_cos_neg'
  | 'trap_sin2x_linear'
  | 'trap_sec2_minus_1_cot';

export interface DominoDef {
  id: DominoRuleId;
  category: DominoCategory;
  categoryLabel: string;
  lhsHtml: string;
  rhsHtml: string;
  isTrap?: boolean;
}

export interface LevelDef {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  initialExpr: () => ExprNode;
  targetExpr: () => ExprNode;
  dominoes: DominoRuleId[];
  parSteps: number;
  hints: string[];
}

export interface SpotCheckSample {
  angle: number;
  beforeVal: number;
  afterVal: number;
  passed: boolean;
}

export interface SpotCheckResult {
  valid: boolean;
  reason: string;
  samples: SpotCheckSample[];
}

export type GameScreen = 'title' | 'playing' | 'levelclear' | 'victory';

export interface GameStateSnapshot {
  screen: GameScreen;
  levelIndex: number;
  levelCount: number;
  score: number;
  steps: number;
  mistakes: number;
  compressionPct: number;
  muted: boolean;
  lhsText: string;
  targetText: string;
  selectedDominoId: DominoRuleId | null;
  selectedNodeId: string | null;
  lives: number;
  player: { level: number; score: number; streak: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  applyDomino(dominoId: DominoRuleId, targetNodeId?: string): boolean;
  loadLevel(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
