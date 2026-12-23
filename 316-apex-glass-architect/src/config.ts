import { DomePanelSlot, GlassSkinDef, GlassSkinId, SaveData, TierDef } from './types';
import { formatRadicalText, generateProblemsForTier } from './math/triangles';

export const TIERS: TierDef[] = [
  {
    index: 0,
    name: '1 • BASE RING',
    shortName: 'Base Ring',
    panelCount: 6,
    subtitle: 'Integer-to-Radical Foundations',
  },
  {
    index: 1,
    name: '2 • MID TRUSS',
    shortName: 'Mid Truss',
    panelCount: 6,
    subtitle: 'Radical-to-Integer Scaling',
  },
  {
    index: 2,
    name: '3 • UPPER CROWN',
    shortName: 'Upper Crown',
    panelCount: 6,
    subtitle: 'Rationalizing Denominators',
  },
  {
    index: 3,
    name: '4 • APEX LANTERN',
    shortName: 'Apex Lantern',
    panelCount: 3,
    subtitle: 'Master Exact Fractions',
  },
];

export const GLASS_SKINS: Record<GlassSkinId, GlassSkinDef> = {
  cyan: {
    id: 'cyan',
    name: 'Blueprint Cyan',
    shortName: 'Cyan',
    unlockRequirement: 'Default Architectural Glass',
    requiredPristineTiers: 0,
    fillTop: 'rgba(56, 189, 248, 0.44)',
    fillBottom: 'rgba(14, 116, 144, 0.24)',
    stroke: '#7dd3fc',
    glow: 'rgba(56, 189, 248, 0.65)',
    accent: '#fbbf24',
    dotColor: '#38bdf8',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Sapphire Prism',
    shortName: 'Sapphire',
    unlockRequirement: 'Complete 1 Pristine Tier',
    requiredPristineTiers: 1,
    fillTop: 'rgba(99, 102, 241, 0.50)',
    fillBottom: 'rgba(30, 64, 175, 0.28)',
    stroke: '#a5b4fc',
    glow: 'rgba(129, 140, 248, 0.72)',
    accent: '#38bdf8',
    dotColor: '#818cf8',
  },
  solar: {
    id: 'solar',
    name: 'Solar Gold',
    shortName: 'Solar',
    unlockRequirement: 'Complete 2 Pristine Tiers',
    requiredPristineTiers: 2,
    fillTop: 'rgba(251, 191, 36, 0.48)',
    fillBottom: 'rgba(180, 83, 9, 0.25)',
    stroke: '#fde68a',
    glow: 'rgba(251, 191, 36, 0.72)',
    accent: '#fef08a',
    dotColor: '#fbbf24',
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora Quartz',
    shortName: 'Aurora',
    unlockRequirement: 'Complete 3 Pristine Tiers',
    requiredPristineTiers: 3,
    fillTop: 'rgba(45, 212, 191, 0.48)',
    fillBottom: 'rgba(168, 85, 247, 0.28)',
    stroke: '#99f6e4',
    glow: 'rgba(45, 212, 191, 0.75)',
    accent: '#e879f9',
    dotColor: '#2dd4bf',
  },
};

export const GLASS_SKIN_ORDER: GlassSkinId[] = ['cyan', 'sapphire', 'solar', 'aurora'];

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  pristineTiersTotal: 0,
  unlockedSkins: ['cyan'],
  selectedSkin: 'cyan',
  domesCompleted: 0,
};

interface Vec2 {
  x: number;
  y: number;
}

/**
 * Builds 21 interlocking triangular panels across 4 ascending geodesic dome tiers:
 * Row 0 (base) -> Row 1: 6 panels (Tier 0)
 * Row 1 -> Row 2: 6 panels (Tier 1)
 * Row 2 -> Row 3: 6 panels (Tier 2)
 * Row 3 -> Apex (0, 1): 3 panels (Tier 3)
 */
export function buildDomeSlots(seed: number, activeSkin: GlassSkinId): DomePanelSlot[] {
  const rows: Vec2[][] = [
    // Row 0: Base ring (y = 0)
    [
      { x: -1.0, y: 0.0 },
      { x: -0.34, y: 0.0 },
      { x: 0.34, y: 0.0 },
      { x: 1.0, y: 0.0 },
    ],
    // Row 1: Lower-mid arc
    [
      { x: -0.93, y: 0.31 },
      { x: -0.31, y: 0.34 },
      { x: 0.31, y: 0.34 },
      { x: 0.93, y: 0.31 },
    ],
    // Row 2: Upper-mid arc
    [
      { x: -0.76, y: 0.60 },
      { x: -0.25, y: 0.64 },
      { x: 0.25, y: 0.64 },
      { x: 0.76, y: 0.60 },
    ],
    // Row 3: Crown ring
    [
      { x: -0.47, y: 0.83 },
      { x: -0.15, y: 0.86 },
      { x: 0.15, y: 0.86 },
      { x: 0.47, y: 0.83 },
    ],
  ];

  const apex: Vec2 = { x: 0.0, y: 1.0 };

  const tierTriangles: Array<{ tierIndex: number; v0: Vec2; v1: Vec2; v2: Vec2 }> = [];

  // Tiers 0, 1, 2: each connects rows[t] to rows[t + 1] with 3 quads -> 6 symmetric triangles
  for (let t = 0; t < 3; t++) {
    const bot = rows[t];
    const top = rows[t + 1];
    // Left quad (col 0): diagonal bottom-left to top-right
    tierTriangles.push({ tierIndex: t, v0: bot[0], v1: bot[1], v2: top[1] });
    tierTriangles.push({ tierIndex: t, v0: bot[0], v1: top[1], v2: top[0] });
    // Center quad (col 1): alternating diagonal per tier for geodesic truss feel
    if (t % 2 === 0) {
      tierTriangles.push({ tierIndex: t, v0: bot[1], v1: bot[2], v2: top[2] });
      tierTriangles.push({ tierIndex: t, v0: bot[1], v1: top[2], v2: top[1] });
    } else {
      tierTriangles.push({ tierIndex: t, v0: bot[1], v1: bot[2], v2: top[1] });
      tierTriangles.push({ tierIndex: t, v0: bot[2], v1: top[2], v2: top[1] });
    }
    // Right quad (col 2): diagonal bottom-right to top-left (mirrors left quad)
    tierTriangles.push({ tierIndex: t, v0: bot[2], v1: bot[3], v2: top[2] });
    tierTriangles.push({ tierIndex: t, v0: bot[3], v1: top[3], v2: top[2] });
  }

  // Tier 3: Apex Lantern (3 triangles meeting at the single luminous apex!)
  const crown = rows[3];
  tierTriangles.push({ tierIndex: 3, v0: crown[0], v1: crown[1], v2: apex });
  tierTriangles.push({ tierIndex: 3, v0: crown[2], v1: crown[3], v2: apex });
  // Final panel is the center Apex Keystone!
  tierTriangles.push({ tierIndex: 3, v0: crown[1], v1: crown[2], v2: apex });

  const tierProblems = TIERS.map((tier) =>
    generateProblemsForTier(tier.index, tier.panelCount, seed)
  );
  const tierCursor = [0, 0, 0, 0];

  return tierTriangles.map((tri, idx) => {
    const pIdx = tierCursor[tri.tierIndex]++;
    const problem = tierProblems[tri.tierIndex][pIdx];
    return {
      index: idx,
      tierIndex: tri.tierIndex,
      v0: tri.v0,
      v1: tri.v1,
      v2: tri.v2,
      status: idx === 0 ? 'active' : 'locked',
      problem,
      skinId: activeSkin,
      installAnim: 0,
      shimmerPhase: idx * 0.45,
      driftAmount: 0,
      wobbleAmp: 0,
      wobblePhase: idx * 1.17,
      crackSeed: (idx + 1) * 37,
      submittedLabel: '',
      exactLabel: formatRadicalText(problem.answerExpr),
    };
  });
}
