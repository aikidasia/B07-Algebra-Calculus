export type ScreenState = 'title' | 'playing' | 'transmitting' | 'finale';

export type TransformChannel =
  | 'hShift'
  | 'hFlip'
  | 'hScale'
  | 'vShift'
  | 'vFlip'
  | 'vScale';

export interface TransformState {
  hShift: number; // h in f(x - h): positive shifts RIGHT, negative shifts LEFT
  hFlip: 1 | -1;  // -1 for f(-x)
  hScale: number; // b in f(b*x): 2 compresses horizontally, 0.5 stretches horizontally
  vShift: number; // k in f(x) + k: positive shifts UP, negative shifts DOWN
  vFlip: 1 | -1;  // -1 for -f(x)
  vScale: number; // a in a*f(x): 2 stretches vertically, 0.5 compresses vertically
}

export interface TransformCard {
  id: string;
  label: string;       // Symbolic label e.g. "f(x - 3)" or "f(x) - 3"
  sublabel: string;    // Short category badge e.g. "INSIDE-X" or "OUTSIDE-Y"
  domain: 'inside' | 'outside';
  channel: TransformChannel;
  value: number;
}

export interface BaseFunctionDef {
  id: string;
  name: string;
  formulaText: string;
  eval: (x: number) => number;
}

export interface TierConfig {
  id: number;
  sectorCode: string;
  title: string;
  briefing: string;
  baseFn: BaseFunctionDef;
  target: TransformState;
  sampleX: number[];
  errorBudget: number;     // Maximum allowed total deviation to pass
  xRange: [number, number];
  yRange: [number, number];
  cards: TransformCard[];
}

export interface TableRowResult {
  x: number;
  baseY: number;
  ghostY: number;
  targetY: number;
  diff: number;
  matched: boolean;
}

export interface AlignmentMetrics {
  rows: TableRowResult[];
  matchedCount: number;
  totalRows: number;
  meanDeviation: number;
  totalDeviation: number;
  isAligned: boolean;
  diagnostic: string;
  diagnosticKind: 'neutral' | 'warn' | 'good' | 'locked';
}

export interface SaveData {
  schemaVersion: number;
  highestTierUnlocked: number;
  bestScore: number;
  completedTiers: number[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    tierIndex: number;
    tierCount: number;
    score: number;
    lives: number;
    deviation: number;
    errorBudget: number;
    isAligned: boolean;
    activeFormula: string;
    targetFormula: string;
    player: {
      transform: TransformState;
      activeCardIds: string[];
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  applyCardById(cardId: string): void;
  solveCurrentTier(): void;
  transmitTier(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
