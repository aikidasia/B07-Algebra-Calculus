export type PuzzleType = 'npr' | 'ncr' | 'binomial' | 'conditional';

export type OrderChoice = 'npr' | 'ncr' | null;

export interface BadgeGroup {
  label: string;
  color: 'gold' | 'silver' | 'emerald' | 'sapphire';
  matchesB: boolean;
  total: number;
  matchesA: number; // subset of total that also satisfies A
  labelA: string;
  labelNotA: string;
}

export interface AuditCase {
  id: string;
  type: PuzzleType;
  categoryLabel: string;
  title: string;
  prompt: string;
  // For npr / ncr
  n?: number;
  r?: number;
  itemLabel?: string;
  slotLabels?: string[];
  // For binomial / pascal
  pascalRow?: number;
  pascalCol?: number;
  expression?: string;
  targetTerm?: string;
  // For conditional P(A|B)
  eventALabel?: string;
  eventBLabel?: string;
  badgeGroups?: BadgeGroup[];
  // Expected answers
  expectedOrder?: 'npr' | 'ncr';
  expectedValue?: number;
  expectedNum?: number;
  expectedDen?: number;
  // Diagnostic hints on wrong answer
  orderWrongHint?: string;
  valueWrongHint: string;
  successNote: string;
}

export interface GameScreenState {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  caseIndex: number;
  totalCases: number;
  caseType: PuzzleType | null;
  accuracy: number;
  elapsedSeconds: number;
  penaltySeconds: number;
  lockdownRemaining: number;
  lockdowns: number;
  attempts: number;
  correctCount: number;
  drawerOpen: boolean;
  player: {
    x: number;
    y: number;
    orderChoice: OrderChoice;
    nValue: number;
    rValue: number;
    inputBuffer: string;
  };
}

export interface GameHandle {
  state: GameScreenState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startAudit(): void;
  getCurrentCase(): AuditCase | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
