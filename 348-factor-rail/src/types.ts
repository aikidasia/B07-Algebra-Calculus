export interface UnitTerm {
  value: number;
  /** Map of unit symbol -> positive integer power (e.g. { km: 1 } or { ft: 2 }) */
  units: Record<string, number>;
  /** Optional display override for the number (e.g. "72", "3.60", "$4.50") */
  displayValue?: string;
}

export interface TileDef {
  id: string;
  /** Default (unflipped) numerator */
  num: UnitTerm;
  /** Default (unflipped) denominator */
  den: UnitTerm;
  /** Whether the tile is currently flipped upside down */
  flipped?: boolean;
  /** Optional category tag for visual color cue (e.g. 'dist', 'time', 'mass', 'curr', 'vol') */
  tag?: 'dist' | 'time' | 'mass' | 'curr' | 'vol' | 'area';
  /** Whether this is a distractor tile (not needed in minimal solution) */
  distractor?: boolean;
}

export interface ActiveTile {
  id: string;
  num: UnitTerm;
  den: UnitTerm;
  flipped: boolean;
  tag: 'dist' | 'time' | 'mass' | 'curr' | 'vol' | 'area';
  distractor: boolean;
  /** Where this tile currently sits: null means in tray, 0..N-1 means rail slot index */
  slotIndex: number | null;
}

export interface ContractDef {
  id: string;
  code: string;
  title: string;
  sector: string;
  brief: string;
  /** Locked starting rate on the left of the rail */
  startRate: {
    num: UnitTerm;
    den: UnitTerm;
  };
  /** Target units on the right badge */
  targetUnits: {
    num: Record<string, number>;
    den: Record<string, number>;
  };
  /** Number of rail slots between startRate and target badge */
  railSlots: number;
  /** Tiles available in the player's tray */
  tiles: TileDef[];
  /** Number of decimal places to format the final answer */
  precision: number;
  /** Optional currency prefix like '$' on final readout */
  resultPrefix?: string;
  /** Par moves for 3-star efficiency */
  parMoves: number;
}

export interface CancellationPair {
  /** Index in the full chain (0 = startRate, 1..K = placed tiles in order) */
  fromChainIdx: number;
  fromSide: 'num' | 'den';
  toChainIdx: number;
  toSide: 'num' | 'den';
  unit: string;
  /** Whether the pair is between adjacent chain tiles (for crisp diagonal slash) */
  adjacent: boolean;
}

export interface MismatchInfo {
  /** Rail slot index (0-based) of the offending tile */
  slotIndex: number;
  /** Chain index (1-based) */
  chainIdx: number;
  /** Reason for the error */
  reason: 'same_side_stack' | 'unconnected_unit' | 'wrong_target';
  /** The unit that stacked or failed to cancel */
  unit: string;
  /** Formatted mangled resulting unit string, e.g. "km² / (hr · m)" */
  mangledUnitStr: string;
}

export interface ChainEvaluation {
  /** Placed tiles in left-to-right order with their rail slot indices */
  placed: Array<{ slotIndex: number; tile: ActiveTile }>;
  /** All unit cancellation pairs discovered left-to-right */
  cancellations: CancellationPair[];
  /** Per chain index (0 = start, 1..k = placed), which units in num/den are cancelled */
  cancelledUnits: Array<{
    num: Record<string, number>;
    den: Record<string, number>;
  }>;
  /** Remaining net numerator units */
  remainingNum: Record<string, number>;
  /** Remaining net denominator units */
  remainingDen: Record<string, number>;
  /** Formatted string of current resulting units */
  resultingUnitStr: string;
  /** Current computed numeric value across the chain */
  numericValue: number;
  /** Any misoriented/mangled tiles detected */
  mismatches: MismatchInfo[];
  /** True when all unwanted units cancel and remaining units exactly match target */
  isComplete: boolean;
}

export interface HintRecommendation {
  type: 'flip_on_rail' | 'remove_from_rail' | 'place_from_tray';
  tileId: string;
  targetSlot?: number;
  needsFlip?: boolean;
  unitToCancel: string;
  message: string;
}

export interface SaveProgress {
  schemaVersion: number;
  completedIds: string[];
  currentContractIdx: number;
  totalScore: number;
  bestScores: Record<string, number>;
  hintsUsedTotal: number;
  perksUnlocked: {
    autoOrientPreview: boolean;
    extraHintCharge: boolean;
  };
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover' | 'victory';
  score: number;
  lives: number;
  contractIndex: number;
  contractCode: string;
  completedCount: number;
  totalContracts: number;
  placedCount: number;
  cancellationCount: number;
  mismatchCount: number;
  isComplete: boolean;
  moves: number;
  hintsRemaining: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  loadContract(index: number): void;
  solveCurrentForDebug(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
