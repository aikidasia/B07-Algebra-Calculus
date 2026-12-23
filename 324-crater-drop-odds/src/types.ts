export interface Vec2 {
  x: number;
  y: number;
}

export interface RectShape {
  kind: 'rect';
  /** Center X in km relative to sector origin (0,0) */
  cx: number;
  /** Center Y in km relative to sector origin (0,0) */
  cy: number;
  width: number;
  height: number;
  label?: string;
}

export interface CircleShape {
  kind: 'circle';
  cx: number;
  cy: number;
  radius: number;
  label?: string;
}

export interface TriangleShape {
  kind: 'triangle';
  /** Three vertices in km relative to sector origin (0,0) */
  a: Vec2;
  b: Vec2;
  c: Vec2;
  /** Explicit base & height for display callouts */
  base: number;
  height: number;
  label?: string;
}

export type GeoShape = RectShape | CircleShape | TriangleShape;

export interface DimensionCallout {
  from: Vec2;
  to: Vec2;
  text: string;
  color: 'bound' | 'target' | 'hazard';
  /** Optional offset perpendicular to the line in km */
  labelOffset?: Vec2;
  /** Whether to draw dashed leader line */
  dashed?: boolean;
}

export interface AreaFormulaStep {
  label: string;
  formula: string;
  valueKm2: number;
  kind: 'bound' | 'target' | 'hazard';
}

export interface SectorDef {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  difficulty: 'CADET' | 'ANALYST' | 'SPECIALIST' | 'COMMANDER';
  /** Total bounding region where probes can land */
  bounding: GeoShape;
  /** Safe target shapes (union of non-overlapping target shapes) */
  targets: GeoShape[];
  /** Optional rocky hazard cutouts inside target shapes */
  hazards: GeoShape[];
  /** Bounding extents in km for camera framing */
  extentHalfW: number;
  extentHalfH: number;
  /** Acceptable +/- percentage point tolerance */
  tolerancePct: number;
  /** On-map dimension annotations */
  callouts: DimensionCallout[];
  /** Formula breakdown lines shown on result / review */
  breakdown: AreaFormulaStep[];
  /** Exact areas & probability (precomputed/verified) */
  targetAreaKm2: number;
  totalAreaKm2: number;
  exactPct: number;
  /** Suggested starting slider value so player has to compute */
  defaultGuessPct: number;
  /** Rover touchdown marker position in km (inside safe zone) */
  roverLandingKm: Vec2;
}

export interface SectorProgress {
  cleared: boolean;
  stars: number; // 0..3
  bestErrorPct: number | null;
}

export interface SaveData {
  schemaVersion: number;
  unlockedSector: number; // 1..6
  totalScore: number;
  sectors: Record<number, SectorProgress>;
}

export interface SimLiveUpdate {
  landed: number;
  total: number;
  hits: number;
  empiricalPct: number;
}

export interface SimCompletePayload {
  sectorId: number;
  predictedPct: number;
  exactPct: number;
  empiricalPct: number;
  hits: number;
  total: number;
  errorPct: number;
  tolerancePct: number;
  success: boolean;
  stars: number;
  scoreAwarded: number;
  unlockedNext: boolean;
}

export type ScreenMode = 'title' | 'playing' | 'simulating' | 'result';

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    mode: ScreenMode;
    score: number;
    lives: number;
    sectorId: number;
    unlockedSector: number;
    predictedPct: number;
    exactPct: number;
    landed: number;
    hits: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectSector(id: number): void;
  setPrediction(pct: number): void;
  launchDrops(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
