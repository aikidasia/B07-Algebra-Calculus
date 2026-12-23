export type GamePhase =
  | 'title'
  | 'building'
  | 'testing'
  | 'crumbling'
  | 'level_complete'
  | 'victory';

export interface ProofStep {
  id: string;
  statement: string;
  correctReasonId: string;
  /** IDs of prerequisite steps that must appear in earlier slots before this statement can be placed */
  prereqs: string[];
  hintText: string;
}

export interface ReasonOption {
  id: string;
  label: string;
}

export interface LevelData {
  index: number;
  roman: string;
  title: string;
  topic: string;
  givenText: string;
  proveText: string;
  steps: ProofStep[];
  reasons: ReasonOption[];
  diagramSvg: string;
}

export interface SlotState {
  slotIndex: number;
  statementId: string | null;
  reasonId: string | null;
}

export interface ArchSlotPoint {
  slotIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  archY: number;
}

export interface BridgeLayout {
  width: number;
  height: number;
  leftCliffX: number;
  rightCliffX: number;
  deckY: number;
  slots: ArchSlotPoint[];
}

export interface SaveProgress {
  completedLevels: number[];
  score: number;
  currentLevel: number;
}

export interface GamePublicState {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  score: number;
  lives: number;
  levelIndex: number;
  levelTitle: string;
  completedLevels: number[];
  placedStatements: number;
  placedReasons: number;
  totalSlots: number;
  player: { x: number; y: number; status: string };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadLevel(index: number): void;
  autoSolve(): void;
  testBridge(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
