export type TileTypeId =
  | 'triangle'
  | 'square'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'dodecagon'
  | 'rhombus36';

export type MarbleTextureId = 'ivory' | 'cobalt' | 'turquoise' | 'gold';

export interface TileDefinition {
  id: TileTypeId;
  name: string;
  shortName: string;
  sides: number;
  isRegular: boolean;
  /** Primary interior angle in degrees. For irregular rhombi, corner 0 is acute, corner 1 is obtuse. */
  interiorAngles: number[];
  /** Exterior angle for regular n-gons: 360 / n */
  exteriorAngle: number;
  /** Interior angle sum: (n - 2) * 180 */
  interiorSum: number;
  /** Default marble texture key */
  texture: MarbleTextureId;
  /** Accent tint for overlays/icons */
  accentColor: string;
  /** Whether unlocked at game start */
  unlockedByDefault: boolean;
  /** Educational geometric insight shown in Angle Forge */
  insight: string;
  /** Prestige bonus awarded when forged via triangulation */
  forgePrestige: number;
}

export interface PlacedTile {
  id: string;
  type: TileTypeId;
  /** Corner index for irregular tiles (0 = acute 36°, 1 = obtuse 144° for rhombus36; always 0 for regular) */
  cornerIndex: number;
  /** Start angle in degrees around the hub (0° = +X right, counter-clockwise in math / clockwise on screen) */
  startAngleDeg: number;
  /** Interior angle contributed at the hub in degrees */
  angleDeg: number;
  /** True if placed as a prestigious Golden Marble Tile (2x vertex Prestige) */
  isGolden: boolean;
  /** Animation timestamp (seconds) for crisp settle pop */
  placedAt: number;
}

export type HubStatus = 'empty' | 'gap' | 'locked' | 'overlap';

export interface VertexHub {
  id: string;
  label: string;
  /** World coordinates relative to board center */
  x: number;
  y: number;
  /** Optional base angle offset (degrees) */
  baseAngleDeg: number;
  /** Optional hint text displayed gently near hub */
  hint?: string;
  /** Optional minimum distinct polygon types required (for mastery commissions) */
  minDistinctTypes?: number;
  /** Placed tiles around this vertex */
  tiles: PlacedTile[];
  /** Current total interior angle sum */
  sumDeg: number;
  /** Validation status */
  status: HubStatus;
  /** Whether Prestige was already awarded for locking this hub in the current commission */
  scored: boolean;
  /** Animation timestamp when locked at 360° */
  lockedAt: number;
  /** Animation timestamp for shake/pulse on warning */
  warnAt: number;
}

export interface CommissionDef {
  id: string;
  index: number;
  roman: string;
  name: string;
  goalText: string;
  description: string;
  /** Polygons recommended/highlighted to forge for this commission */
  recommendedPolygons: TileTypeId[];
  /** Base Prestige reward for completing the commission */
  completionPrestige: number;
  /** Golden Marble tiles awarded upon completion */
  goldenReward: number;
  /** Vertex hubs on this palace floor */
  hubs: Array<{
    id: string;
    label: string;
    x: number;
    y: number;
    baseAngleDeg?: number;
    hint?: string;
    minDistinctTypes?: number;
    /** Optional pre-placed royal starter tiles */
    starterTiles?: Array<{ type: TileTypeId; cornerIndex?: number; isGolden?: boolean }>;
  }>;
}

export interface SaveData {
  schemaVersion: number;
  prestige: number;
  unlockedPolygons: TileTypeId[];
  forgedPolygons: TileTypeId[];
  completedCommissions: string[];
  currentCommissionIndex: number;
  goldenMarbleUnlocked: boolean;
  goldenMarbleCharges: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  prestige: number;
  lives: number;
  commissionIndex: number;
  commissionName: string;
  lockedHubs: number;
  totalHubs: number;
  selectedTile: TileTypeId;
  goldMode: boolean;
  goldenCharges: number;
  forgeOpen: boolean;
  unlockedCount: number;
  player: {
    x: number;
    y: number;
    rank: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openForge(tileId?: TileTypeId): void;
  selectCommission(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
