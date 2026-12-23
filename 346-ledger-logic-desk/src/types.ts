export type GameScreen = 'title' | 'playing' | 'summary';

export type ScenarioCategory = 'rate' | 'work' | 'mixture' | 'budget';

export interface BriefToken {
  id: string;
  /** Text displayed inline in the brief paragraph */
  inlineText: string;
  /** Compact chip label when extracted/placed */
  chipLabel: string;
  /** Unit badge shown on the chip (e.g. "$", "$/cup", "tank/hr", "%") */
  unit: string;
  /** Numeric value (or null for symbolic unknown like x, t, m) */
  numericValue: number | null;
  /** Symbolic variable name if unknown */
  symbol?: string;
  /** Semantic category for unit-mismatch diagnostics */
  role: 'fixed' | 'unit_rate' | 'sale_rate' | 'work_rate' | 'time' | 'job' | 'volume' | 'concentration' | 'cap' | 'unknown';
  /** ID of the sentence this token belongs to */
  sentenceId: string;
}

export interface BriefSegment {
  text?: string;
  tokenId?: string;
}

export interface BriefSentence {
  id: string;
  segments: BriefSegment[];
  /** Proof text displayed next to the green checkmark after solving */
  verificationProof: string;
}

export interface EquationSlotDef {
  id: string;
  label: string;
  unitHint: string;
  /** One or more acceptable token IDs (supports commutative pairs) */
  acceptedTokenIds: string[];
  /** Optional group name so two slots in the same commutative group cannot use the same token twice */
  commutativeGroup?: string;
  /** Specific hint if wrong token is placed here */
  mismatchHints: Record<string, string>;
  defaultMismatchHint: string;
}

export type EquationPart =
  | { kind: 'slot'; slotId: string }
  | { kind: 'op'; text: string }
  | { kind: 'var'; text: string }
  | { kind: 'eq' };

export interface ScenarioDef {
  id: string;
  numberLabel: string;
  shortName: string;
  department: string;
  title: string;
  category: ScenarioCategory;
  categoryLabel: string;
  objective: string;
  sentences: BriefSentence[];
  tokens: BriefToken[];
  slots: EquationSlotDef[];
  /** Visual equation layout split into Left-Hand Side and Right-Hand Side */
  lhsParts: EquationPart[];
  rhsParts: EquationPart[];
  /** Solved result summary shown when verified */
  solution: {
    variableLabel: string;
    solvedValueText: string;
    equationExpanded: string;
    lhsNumericLabel: string;
    rhsNumericLabel: string;
    decisionNote: string;
  };
  /** Compute live balance tilt (-1 left heavy, 0 balanced, +1 right heavy) from current placements */
  evaluateBalance: (placements: Record<string, string | null>, tokensById: Record<string, BriefToken>) => {
    lhsLabel: string;
    rhsLabel: string;
    tilt: number;
  };
}

export interface ValidationResult {
  ok: boolean;
  emptySlotIds: string[];
  wrongSlotIds: string[];
  flaggedSentenceIds: string[];
  hint: string;
}

export interface PersistedProgress {
  solvedIds: string[];
  bestScore: number;
  radioMuted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  scenarioIndex: number;
  scenarioId: string;
  solvedCount: number;
  totalScenarios: number;
  radioPlaying: boolean;
  muted: boolean;
  highlightedCount: number;
  placedCount: number;
  verified: boolean;
  player: {
    role: string;
    casesApproved: number;
    cleanApprovals: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectScenario(index: number): void;
  toggleRadio(): void;
  autoSolveCurrentForTest?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
