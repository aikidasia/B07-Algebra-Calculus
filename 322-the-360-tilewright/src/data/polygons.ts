import type { CommissionDef, TileDefinition, TileTypeId } from '../types';

export const TILE_EDGE_LENGTH = 78;

export const TILE_DEFS: Record<TileTypeId, TileDefinition> = {
  triangle: {
    id: 'triangle',
    name: 'Equilateral Triangle',
    shortName: 'Triangle',
    sides: 3,
    isRegular: true,
    interiorAngles: [60],
    exteriorAngle: 120,
    interiorSum: 180,
    texture: 'turquoise',
    accentColor: '#3fd2d6',
    unlockedByDefault: true,
    insight:
      'A triangle is the irreducible building block of all polygons: 1 triangle = 180° interior sum, so each corner is 60° (six meet cleanly at 360°).',
    forgePrestige: 40,
  },
  square: {
    id: 'square',
    name: 'Marble Square',
    shortName: 'Square',
    sides: 4,
    isRegular: true,
    interiorAngles: [90],
    exteriorAngle: 90,
    interiorSum: 360,
    texture: 'ivory',
    accentColor: '#f7f3e8',
    unlockedByDefault: true,
    insight:
      'One diagonal splits a square into 2 triangles: (4 − 2) × 180° = 360°. Divided by 4 equal corners, each interior angle is 90°.',
    forgePrestige: 50,
  },
  hexagon: {
    id: 'hexagon',
    name: 'Regular Hexagon',
    shortName: 'Hexagon',
    sides: 6,
    isRegular: true,
    interiorAngles: [120],
    exteriorAngle: 60,
    interiorSum: 720,
    texture: 'cobalt',
    accentColor: '#5ea0ff',
    unlockedByDefault: false,
    insight:
      'Three diagonals divide a hexagon into 4 triangles: (6 − 2) × 180° = 720°. Each interior angle is 120°, so 3 hexagons seal a 360° hub!',
    forgePrestige: 80,
  },
  octagon: {
    id: 'octagon',
    name: 'Regular Octagon',
    shortName: 'Octagon',
    sides: 8,
    isRegular: true,
    interiorAngles: [135],
    exteriorAngle: 45,
    interiorSum: 1080,
    texture: 'ivory',
    accentColor: '#e8dcc0',
    unlockedByDefault: false,
    insight:
      'Five diagonals form 6 triangles: (8 − 2) × 180° = 1080°, giving 135° per corner. Two octagons (270°) + one square (90°) = 360°!',
    forgePrestige: 100,
  },
  pentagon: {
    id: 'pentagon',
    name: 'Regular Pentagon',
    shortName: 'Pentagon',
    sides: 5,
    isRegular: true,
    interiorAngles: [108],
    exteriorAngle: 72,
    interiorSum: 540,
    texture: 'cobalt',
    accentColor: '#7b8cff',
    unlockedByDefault: false,
    insight:
      'Two diagonals form 3 triangles: (5 − 2) × 180° = 540°, so each corner is 108°. Three pentagons make 324° — leaving a 36° gap!',
    forgePrestige: 90,
  },
  rhombus36: {
    id: 'rhombus36',
    name: 'Palace Rhombus',
    shortName: 'Rhombus',
    sides: 4,
    isRegular: false,
    interiorAngles: [36, 144],
    exteriorAngle: 90,
    interiorSum: 360,
    texture: 'turquoise',
    accentColor: '#4be8dc',
    unlockedByDefault: false,
    insight:
      'An irregular 4-gon still sums to (4 − 2) × 180° = 360°, with opposite pairs of 36° and 144°. Its 36° tip seals the famous three-pentagon gap! Press Rotate to flip 36° / 144°.',
    forgePrestige: 100,
  },
  dodecagon: {
    id: 'dodecagon',
    name: 'Regular Dodecagon',
    shortName: 'Dodecagon',
    sides: 12,
    isRegular: true,
    interiorAngles: [150],
    exteriorAngle: 30,
    interiorSum: 1800,
    texture: 'ivory',
    accentColor: '#f5d061',
    unlockedByDefault: false,
    insight:
      'Nine diagonals form 10 triangles: (12 − 2) × 180° = 1800°, giving 150° corners. Pairs famously with Triangles (150+150+60) or Hexagons & Squares (150+120+90)!',
    forgePrestige: 130,
  },
};

export const TILE_ORDER: TileTypeId[] = [
  'triangle',
  'square',
  'hexagon',
  'octagon',
  'pentagon',
  'rhombus36',
  'dodecagon',
];

export const COMMISSIONS: CommissionDef[] = [
  {
    id: 'courtyard_of_sixes',
    index: 0,
    roman: 'I',
    name: 'Courtyard of Sixes',
    goalText: 'Seal the central fountain hub to 360°',
    description:
      'Begin your craft! Snap Triangles (60°) and Squares (90°) — or open the Angle Forge to unlock the 120° Hexagon — until the hub sums to 360°.',
    recommendedPolygons: ['hexagon'],
    completionPrestige: 150,
    goldenReward: 2,
    hubs: [
      {
        id: 'hub_c1_center',
        label: 'Central Hub',
        x: 0,
        y: 0,
        baseAngleDeg: -90,
        hint: 'Try 6×60°, 4×90°, or 3×120°',
      },
    ],
  },
  {
    id: 'hall_of_stars',
    index: 1,
    roman: 'II',
    name: 'Hall of Stars',
    goalText: 'Seal both royal hubs using mixed polygons',
    description:
      'Combine Hexagons (120°), Squares (90°), and Triangles (60°) to craft classic semi-regular mosaics across two courtyard medallions.',
    recommendedPolygons: ['hexagon'],
    completionPrestige: 220,
    goldenReward: 2,
    hubs: [
      {
        id: 'hub_c2_left',
        label: 'West Star',
        x: -195,
        y: 0,
        baseAngleDeg: -90,
        hint: 'Starter 120° Hexagon placed',
        starterTiles: [{ type: 'hexagon' }],
      },
      {
        id: 'hub_c2_right',
        label: 'East Star',
        x: 195,
        y: 0,
        baseAngleDeg: -90,
        hint: 'Try 90° + 90° + 60° + 60° + 60°',
        starterTiles: [{ type: 'square' }],
      },
    ],
  },
  {
    id: 'octagonal_fountain',
    index: 2,
    roman: 'III',
    name: 'Octagonal Fountain',
    goalText: 'Forge the 135° Octagon & seal both fountain basins',
    description:
      'Two 135° Octagons leave a crisp 90° gap. Forge the Octagon in the Angle Forge and lock it with a Marble Square (4.8.8 tessellation)!',
    recommendedPolygons: ['octagon'],
    completionPrestige: 280,
    goldenReward: 2,
    hubs: [
      {
        id: 'hub_c3_left',
        label: 'North Basin',
        x: -205,
        y: 0,
        baseAngleDeg: -135,
        hint: '135° + 135° + 90° = 360°',
      },
      {
        id: 'hub_c3_right',
        label: 'South Basin',
        x: 205,
        y: 0,
        baseAngleDeg: -90,
        hint: 'Mix Octagons, Squares, or Triangles',
        starterTiles: [{ type: 'square' }],
      },
    ],
  },
  {
    id: 'pentagons_riddle',
    index: 3,
    roman: 'IV',
    name: "Pentagon's Riddle",
    goalText: 'Forge Pentagon (108°) & Palace Rhombus (36°/144°)',
    description:
      'Three Pentagons total 324° — leaving a glowing 36° crack! Forge the irregular Palace Rhombus to bridge the 36° gap and create an Islamic star mosaic.',
    recommendedPolygons: ['pentagon', 'rhombus36'],
    completionPrestige: 340,
    goldenReward: 3,
    hubs: [
      {
        id: 'hub_c4_left',
        label: 'Pentagon Seal',
        x: -205,
        y: 0,
        baseAngleDeg: -90,
        hint: '3×108° + 36° Rhombus = 360°',
        starterTiles: [{ type: 'pentagon' }, { type: 'pentagon' }],
      },
      {
        id: 'hub_c4_right',
        label: 'Star Rosette',
        x: 205,
        y: 0,
        baseAngleDeg: -90,
        hint: 'Rotate Rhombus for 144° or 36°!',
      },
    ],
  },
  {
    id: 'archimedean_hall',
    index: 4,
    roman: 'V',
    name: 'Archimedean Hall',
    goalText: 'Forge the 150° Dodecagon & seal all 3 hubs',
    description:
      'The crown jewel of Renaissance geometry: pair the 150° Dodecagon with Triangles (3.12.12) and with Hexagons + Squares (4.6.12).',
    recommendedPolygons: ['dodecagon'],
    completionPrestige: 420,
    goldenReward: 3,
    hubs: [
      {
        id: 'hub_c5_left',
        label: 'Dodecagon West',
        x: -260,
        y: 35,
        baseAngleDeg: -90,
        hint: '150° + 150° + 60° = 360°',
      },
      {
        id: 'hub_c5_center',
        label: 'Grand Axis',
        x: 0,
        y: -75,
        baseAngleDeg: -90,
        hint: '150° + 120° + 90° = 360°',
      },
      {
        id: 'hub_c5_right',
        label: 'Dodecagon East',
        x: 260,
        y: 35,
        baseAngleDeg: -90,
        hint: 'Any 360° combination!',
      },
    ],
  },
  {
    id: 'imperial_sanctuary',
    index: 5,
    roman: 'VI',
    name: 'Imperial Sanctuary',
    goalText: 'Seal 3 master hubs (each using 3+ tile types)',
    description:
      'Your magnum opus! Use at least three different polygon types around each hub, and weave in Golden Marble Tiles for double Prestige.',
    recommendedPolygons: ['hexagon', 'octagon', 'dodecagon', 'rhombus36'],
    completionPrestige: 550,
    goldenReward: 4,
    hubs: [
      {
        id: 'hub_c6_left',
        label: 'Cobalt Pavilion',
        x: -260,
        y: 45,
        baseAngleDeg: -90,
        minDistinctTypes: 3,
        hint: 'Use 3+ distinct shapes (e.g. 150+120+90)',
      },
      {
        id: 'hub_c6_top',
        label: 'Sun Dome',
        x: 0,
        y: -85,
        baseAngleDeg: -90,
        minDistinctTypes: 3,
        hint: 'Use 3+ distinct shapes (e.g. 120+90+90+60)',
      },
      {
        id: 'hub_c6_right',
        label: 'Ivory Pavilion',
        x: 260,
        y: 45,
        baseAngleDeg: -90,
        minDistinctTypes: 3,
        hint: 'Use 3+ distinct shapes',
      },
    ],
  },
];

export function getRankTitle(prestige: number): string {
  if (prestige >= 1800) return 'Grand Tilewright';
  if (prestige >= 1100) return 'Archimedean Master';
  if (prestige >= 600) return 'Royal Artisan';
  if (prestige >= 200) return 'Guild Mason';
  return 'Apprentice';
}

/**
 * Computes the exact 2D polygon vertices in world coordinates for a tile
 * anchored at a vertex hub (hx, hy) with its first edge along `startAngleDeg`.
 *
 * Every edge has length `edgeLen`, and the interior angle at the hub vertex is exact.
 */
export function computeTileVertices(
  hx: number,
  hy: number,
  type: TileTypeId,
  startAngleDeg: number,
  cornerIndex: number,
  edgeLen: number = TILE_EDGE_LENGTH
): Array<{ x: number; y: number }> {
  const def = TILE_DEFS[type];
  const startRad = (startAngleDeg * Math.PI) / 180;

  if (!def.isRegular && type === 'rhombus36') {
    const thetaDeg = cornerIndex % 2 === 0 ? 36 : 144;
    const thetaRad = (thetaDeg * Math.PI) / 180;
    const p0 = { x: hx, y: hy };
    const p1 = { x: hx + Math.cos(startRad) * edgeLen, y: hy + Math.sin(startRad) * edgeLen };
    const p3 = {
      x: hx + Math.cos(startRad + thetaRad) * edgeLen,
      y: hy + Math.sin(startRad + thetaRad) * edgeLen,
    };
    const p2 = { x: p1.x + (p3.x - hx), y: p1.y + (p3.y - hy) };
    return [p0, p1, p2, p3];
  }

  // Regular n-gon: walk n edges of length `edgeLen`, turning inward by exteriorAngle = 2π/n
  // Wait: at vertex 0 (hub), edge 0 goes along `startRad`, and the last edge enters from `startRad + interiorRad`.
  // Walking counter-clockwise in screen coordinates (+angle):
  // Edge 0: dir = startRad
  // At vertex 1, turn left by exterior angle `2π / n` in +angle direction:
  const n = def.sides;
  const extRad = (2 * Math.PI) / n;
  // Scale large n-gons slightly compactly ONLY? No! Keeping uniform edgeLen ensures edges between
  // squares, triangles, hexagons, octagons, and dodecagons align seamlessly!
  // For dodecagon (n=12), edgeLen * 0.72 keeps it nicely framed while still crisp at the hub.
  const len = n >= 12 ? edgeLen * 0.62 : n >= 8 ? edgeLen * 0.78 : edgeLen;

  const pts: Array<{ x: number; y: number }> = [{ x: hx, y: hy }];
  let cx = hx;
  let cy = hy;
  let dir = startRad;
  for (let i = 0; i < n - 1; i++) {
    cx += Math.cos(dir) * len;
    cy += Math.sin(dir) * len;
    pts.push({ x: cx, y: cy });
    dir += extRad;
  }
  return pts;
}

/**
 * Computes centroid of a polygon given its vertices.
 */
export function computeCentroid(pts: Array<{ x: number; y: number }>): { x: number; y: number } {
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p.x;
    y += p.y;
  }
  return { x: x / pts.length, y: y / pts.length };
}
