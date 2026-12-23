export type ScreenState = 'title' | 'playing' | 'tier_complete' | 'victory' | 'gameover';

export type TriangleKind = '45-45-90' | '30-60-90';

export type SideRole = 'legA' | 'legB' | 'hyp'; // For 30-60-90: legA = short (opp 30°), legB = long (opp 60°), hyp = opp 90°

export type Radicand = 1 | 2 | 3;

export interface RadicalExpr {
  num: number; // positive integer numerator coefficient
  rad: Radicand; // 1 (no radical), 2 (√2), 3 (√3)
  den: number; // positive integer denominator (>= 1)
}

export type GlassSkinId = 'cyan' | 'sapphire' | 'solar' | 'aurora';

export interface GlassSkinDef {
  id: GlassSkinId;
  name: string;
  shortName: string;
  unlockRequirement: string;
  requiredPristineTiers: number;
  fillTop: string;
  fillBottom: string;
  stroke: string;
  glow: string;
  accent: string;
  dotColor: string;
}

export interface TriangleProblem {
  id: string;
  tierIndex: number; // 0..3
  kind: TriangleKind;
  givenSide: SideRole;
  targetSide: SideRole;
  givenExpr: RadicalExpr;
  answerExpr: RadicalExpr;
  promptText: string;
  /** Visual rotation / flip for variety in the blueprint inspection schematic */
  flipX: boolean;
}

export type PanelStatus = 'locked' | 'active' | 'exact' | 'drifted';

export interface DomePanelSlot {
  index: number;
  tierIndex: number; // 0: Base Ring, 1: Mid Truss, 2: Upper Crown, 3: Apex Lantern
  /** Normalized coordinates inside the dome unit space: x in [-1, 1], y in [0, 1] (0 = base, 1 = apex) */
  v0: { x: number; y: number };
  v1: { x: number; y: number };
  v2: { x: number; y: number };
  status: PanelStatus;
  problem: TriangleProblem;
  skinId: GlassSkinId;
  /** Animation & physics state */
  installAnim: number; // 0..1 pop-in
  shimmerPhase: number;
  driftAmount: number; // 0 for exact, >0 for drifted
  wobbleAmp: number;
  wobblePhase: number;
  crackSeed: number;
  submittedLabel: string;
  exactLabel: string;
}

export interface TierDef {
  index: number;
  name: string;
  shortName: string;
  panelCount: number;
  subtitle: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  pristineTiersTotal: number;
  unlockedSkins: GlassSkinId[];
  selectedSkin: GlassSkinId;
  domesCompleted: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  streak: number;
  stress: number;
  tierIndex: number;
  activePanelIndex: number;
  panelsCompleted: number;
  totalPanels: number;
  exactCuts: number;
  driftedCuts: number;
  selectedSkin: GlassSkinId;
  unlockedSkins: GlassSkinId[];
  player: {
    x: number;
    y: number;
    targetAnswer: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  submitExactForTest?(): void;
  submitApproxForTest?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
