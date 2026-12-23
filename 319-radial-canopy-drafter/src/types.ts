export type AngleUnit = 'deg' | 'rad';

export type OrderType = 'arc' | 'sector' | 'both';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type EndOutcome = 'none' | 'victory' | 'failed';

export interface ArchitecturalOrder {
  id: number;
  code: string;
  title: string;
  client: string;
  bayStartDeg: number; // Where on the circular stadium ring this wedge sits
  targetRadius: number; // meters (20..60)
  targetAngleDeg: number; // degrees (15..240)
  givenUnit: AngleUnit; // Unit displayed on the client ticket
  orderType: OrderType;
  budgetLimitDeg: number; // Max angle in degrees before board penalty (-15 pts / deg)
  initialRadius: number;
  initialAngleDeg: number;
  description: string;
}

export interface BidChip {
  label: string;
  value: number;
  kind: 'exact' | 'confused' | 'deg_as_rad' | 'off_radius';
}

export interface CompletedWedge {
  orderId: number;
  bayStartDeg: number;
  radius: number;
  angleDeg: number;
  orderType: OrderType;
  lightsProgress: number; // 0..1 floodlight ignition animation
}

export interface RoofGapEffect {
  active: boolean;
  timer: number; // seconds remaining
  maxTimer: number;
  confusedArcSector: boolean;
  gapSeverity: number; // 0.3..1.0
  message: string;
}

export interface CheckmarkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  swayPhase: number;
  swayAmp: number;
  kind: 'check' | 'spark';
}

export interface DraftStreak {
  angleOffset: number; // normalized 0..1 across wedge
  radialProgress: number; // 0..1 moving inward
  speed: number;
  length: number;
  alpha: number;
}

export interface StadiumLight {
  index: number;
  angleRad: number;
  lit: boolean;
  intensity: number; // 0..1 animated
  igniteDelay: number;
}

export interface SubmissionFeedback {
  status: 'none' | 'success' | 'roof_gap' | 'geometry_mismatch' | 'budget_warning';
  title: string;
  detail: string;
  pointsDelta: number;
  budgetPenalty: number;
  overBudgetDeg: number;
  confusedArcSector: boolean;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestRank: string;
  ordersCompletedBest: number;
}

export interface GameState {
  screen: GameScreen;
  endOutcome: EndOutcome;
  score: number;
  highScore: number;
  lives: number; // Project Integrity (starts at 5)
  maxLives: number;
  orderIndex: number;
  totalOrders: number;
  unit: AngleUnit;
  radius: number;
  angleDeg: number;
  arcInput: string;
  sectorInput: string;
  totalBudgetPenalties: number;
  perfectOrders: number;
  roofGapsTriggered: number;
  completedWedges: CompletedWedge[];
  feedback: SubmissionFeedback;
  awaitingNextOrder: boolean;
  muted: boolean;
  showFormulaHelp: boolean;
  player: {
    x: number;
    y: number;
    radius: number;
    angleDeg: number;
    unit: AngleUnit;
  };
}

export interface GameHandle {
  state: GameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setDraft(radius: number, angleDeg: number): void;
  toggleUnit(): void;
  submitCurrentOrder(): void;
  advanceOrder(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
