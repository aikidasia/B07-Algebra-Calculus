import type { GeoShape, SectorDef, Vec2 } from './types';

const PI = Math.PI;

export function shapeArea(s: GeoShape): number {
  switch (s.kind) {
    case 'rect':
      return s.width * s.height;
    case 'circle':
      return PI * s.radius * s.radius;
    case 'triangle':
      return 0.5 * s.base * s.height;
  }
}

export function pointInShape(p: Vec2, s: GeoShape): boolean {
  switch (s.kind) {
    case 'rect':
      return (
        Math.abs(p.x - s.cx) <= s.width * 0.5 &&
        Math.abs(p.y - s.cy) <= s.height * 0.5
      );
    case 'circle': {
      const dx = p.x - s.cx;
      const dy = p.y - s.cy;
      return dx * dx + dy * dy <= s.radius * s.radius;
    }
    case 'triangle': {
      // Barycentric sign test
      const d1 = sign(p, s.a, s.b);
      const d2 = sign(p, s.b, s.c);
      const d3 = sign(p, s.c, s.a);
      const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
      const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
      return !(hasNeg && hasPos);
    }
  }
}

function sign(p1: Vec2, p2: Vec2, p3: Vec2): number {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}

/** Exact uniform random point inside any bounding GeoShape */
export function sampleUniformInShape(s: GeoShape, rng: () => number): Vec2 {
  switch (s.kind) {
    case 'rect':
      return {
        x: s.cx + (rng() - 0.5) * s.width,
        y: s.cy + (rng() - 0.5) * s.height,
      };
    case 'circle': {
      const r = s.radius * Math.sqrt(rng());
      const theta = rng() * PI * 2;
      return {
        x: s.cx + Math.cos(theta) * r,
        y: s.cy + Math.sin(theta) * r,
      };
    }
    case 'triangle': {
      let u = rng();
      let v = rng();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      const w = 1 - u - v;
      return {
        x: w * s.a.x + u * s.b.x + v * s.c.x,
        y: w * s.a.y + u * s.b.y + v * s.c.y,
      };
    }
  }
}

export function isPointSafe(p: Vec2, sector: SectorDef): boolean {
  let inTarget = false;
  for (const t of sector.targets) {
    if (pointInShape(p, t)) {
      inTarget = true;
      break;
    }
  }
  if (!inTarget) return false;
  for (const h of sector.hazards) {
    if (pointInShape(p, h)) return false;
  }
  return true;
}

function makeSector(
  cfg: Omit<SectorDef, 'targetAreaKm2' | 'totalAreaKm2' | 'exactPct'>,
): SectorDef {
  const totalAreaKm2 = shapeArea(cfg.bounding);
  const targetGross = cfg.targets.reduce((acc, s) => acc + shapeArea(s), 0);
  const hazardLoss = cfg.hazards.reduce((acc, s) => acc + shapeArea(s), 0);
  const targetAreaKm2 = Math.max(0, targetGross - hazardLoss);
  const exactPct = (targetAreaKm2 / totalAreaKm2) * 100;
  return {
    ...cfg,
    targetAreaKm2,
    totalAreaKm2,
    exactPct,
  };
}

export const SECTORS: SectorDef[] = [
  // SECTOR 1: Rectangle (20 x 15 = 300) + Circular Crater (r = 6 -> 36π ≈ 113.10) => 37.7%
  makeSector({
    id: 1,
    code: 'SEC-01',
    name: 'Jezero Basin',
    subtitle: 'Circular crater floor inside a rectangular drop corridor.',
    difficulty: 'CADET',
    bounding: { kind: 'rect', cx: 0, cy: 0, width: 20, height: 15 },
    targets: [{ kind: 'circle', cx: 0, cy: 0, radius: 6, label: 'SAFE CRATER' }],
    hazards: [],
    extentHalfW: 12.5,
    extentHalfH: 10.2,
    tolerancePct: 3.5,
    defaultGuessPct: 50,
    roverLandingKm: { x: 0, y: 0 },
    callouts: [
      {
        from: { x: -10, y: -8.6 },
        to: { x: 10, y: -8.6 },
        text: 'l = 20 km',
        color: 'bound',
        labelOffset: { x: 0, y: -0.9 },
      },
      {
        from: { x: 11.1, y: -7.5 },
        to: { x: 11.1, y: 7.5 },
        text: 'w = 15 km',
        color: 'bound',
        labelOffset: { x: 1.5, y: 0 },
      },
      {
        from: { x: 0, y: 0 },
        to: { x: 6, y: 0 },
        text: 'r = 6 km',
        color: 'target',
        labelOffset: { x: 0, y: -1.1 },
      },
    ],
    breakdown: [
      {
        label: 'Safe Crater (Circle)',
        formula: 'π × 6² = 36π',
        valueKm2: PI * 36,
        kind: 'target',
      },
      {
        label: 'Drop Corridor (Rect)',
        formula: '20 × 15',
        valueKm2: 300,
        kind: 'bound',
      },
    ],
  }),

  // SECTOR 2: Rectangle (24 x 16 = 384) + Triangle Plateau (b = 18, h = 12 -> 108) => 28.1%
  makeSector({
    id: 2,
    code: 'SEC-02',
    name: 'Valles Mesa',
    subtitle: 'Triangular flat plateau surrounded by canyon rubble.',
    difficulty: 'CADET',
    bounding: { kind: 'rect', cx: 0, cy: 0, width: 24, height: 16 },
    targets: [
      {
        kind: 'triangle',
        a: { x: 0, y: -6 },
        b: { x: -9, y: 6 },
        c: { x: 9, y: 6 },
        base: 18,
        height: 12,
        label: 'SAFE PLATEAU',
      },
    ],
    hazards: [],
    extentHalfW: 14.8,
    extentHalfH: 10.6,
    tolerancePct: 3.0,
    defaultGuessPct: 50,
    roverLandingKm: { x: 0, y: 2 },
    callouts: [
      {
        from: { x: -12, y: -9.1 },
        to: { x: 12, y: -9.1 },
        text: 'l = 24 km',
        color: 'bound',
        labelOffset: { x: 0, y: -0.9 },
      },
      {
        from: { x: 13.2, y: -8 },
        to: { x: 13.2, y: 8 },
        text: 'w = 16 km',
        color: 'bound',
        labelOffset: { x: 1.6, y: 0 },
      },
      {
        from: { x: -9, y: 6.9 },
        to: { x: 9, y: 6.9 },
        text: 'b = 18 km',
        color: 'target',
        labelOffset: { x: 0, y: 1.0 },
      },
      {
        from: { x: 0, y: -6 },
        to: { x: 0, y: 6 },
        text: 'h = 12 km',
        color: 'target',
        labelOffset: { x: 2.3, y: -0.4 },
        dashed: true,
      },
    ],
    breakdown: [
      {
        label: 'Safe Plateau (Triangle)',
        formula: '½ × 18 × 12',
        valueKm2: 108,
        kind: 'target',
      },
      {
        label: 'Drop Zone (Rect)',
        formula: '24 × 16',
        valueKm2: 384,
        kind: 'bound',
      },
    ],
  }),

  // SECTOR 3: Outer Circle (R = 10 -> 100π) + Concentric Inner Circle (r = 6 -> 36π) => 36.0%
  makeSector({
    id: 3,
    code: 'SEC-03',
    name: 'Gale Concentric Ring',
    subtitle: 'Flat inner crater basin ringed by a steep rocky rim.',
    difficulty: 'ANALYST',
    bounding: { kind: 'circle', cx: 0, cy: 0, radius: 10 },
    targets: [{ kind: 'circle', cx: 0, cy: 0, radius: 6, label: 'CRATER FLOOR' }],
    hazards: [],
    extentHalfW: 12.6,
    extentHalfH: 12.0,
    tolerancePct: 3.0,
    defaultGuessPct: 50,
    roverLandingKm: { x: 0, y: 0 },
    callouts: [
      {
        from: { x: 0, y: 0 },
        to: { x: 0, y: -10 },
        text: 'R = 10 km',
        color: 'bound',
        labelOffset: { x: 2.6, y: -2.4 },
      },
      {
        from: { x: 0, y: 0 },
        to: { x: 6, y: 0 },
        text: 'r = 6 km',
        color: 'target',
        labelOffset: { x: 0.4, y: 1.2 },
      },
    ],
    breakdown: [
      {
        label: 'Inner Floor (Circle)',
        formula: 'π × 6² = 36π',
        valueKm2: PI * 36,
        kind: 'target',
      },
      {
        label: 'Outer Basin (Circle)',
        formula: 'π × 10² = 100π',
        valueKm2: PI * 100,
        kind: 'bound',
      },
    ],
  }),

  // SECTOR 4: Triangular Canyon (b = 26, h = 20 -> 260) + Circular Crater (r = 5 -> 25π ≈ 78.54) => 30.2%
  makeSector({
    id: 4,
    code: 'SEC-04',
    name: 'Ares Canyon',
    subtitle: 'Circular crater shelter nestled inside a triangular rift.',
    difficulty: 'ANALYST',
    bounding: {
      kind: 'triangle',
      a: { x: 0, y: -10 },
      b: { x: -13, y: 10 },
      c: { x: 13, y: 10 },
      base: 26,
      height: 20,
    },
    targets: [{ kind: 'circle', cx: 0, cy: 3.2, radius: 5, label: 'SAFE CRATER' }],
    hazards: [],
    extentHalfW: 15.8,
    extentHalfH: 12.8,
    tolerancePct: 3.0,
    defaultGuessPct: 50,
    roverLandingKm: { x: 0, y: 3.2 },
    callouts: [
      {
        from: { x: -13, y: 11.2 },
        to: { x: 13, y: 11.2 },
        text: 'b = 26 km',
        color: 'bound',
        labelOffset: { x: 0, y: 1.0 },
      },
      {
        from: { x: -14.2, y: -10 },
        to: { x: -14.2, y: 10 },
        text: 'h = 20 km',
        color: 'bound',
        labelOffset: { x: -1.8, y: 0 },
        dashed: true,
      },
      {
        from: { x: 0, y: 3.2 },
        to: { x: 5, y: 3.2 },
        text: 'r = 5 km',
        color: 'target',
        labelOffset: { x: 0.2, y: -1.1 },
      },
    ],
    breakdown: [
      {
        label: 'Safe Crater (Circle)',
        formula: 'π × 5² = 25π',
        valueKm2: PI * 25,
        kind: 'target',
      },
      {
        label: 'Canyon Rift (Triangle)',
        formula: '½ × 26 × 20',
        valueKm2: 260,
        kind: 'bound',
      },
    ],
  }),

  // SECTOR 5: Compound — Rectangle (28 x 18 = 504) + Twin Craters (r1 = 5, r2 = 4 -> 41π ≈ 128.81) => 25.6%
  makeSector({
    id: 5,
    code: 'SEC-05',
    name: 'Twin Craters Plains',
    subtitle: 'Two separate circular landing craters across a wide plain.',
    difficulty: 'SPECIALIST',
    bounding: { kind: 'rect', cx: 0, cy: 0, width: 28, height: 18 },
    targets: [
      { kind: 'circle', cx: -6.2, cy: 0, radius: 5, label: 'CRATER A' },
      { kind: 'circle', cx: 6.8, cy: 0.8, radius: 4, label: 'CRATER B' },
    ],
    hazards: [],
    extentHalfW: 16.8,
    extentHalfH: 11.8,
    tolerancePct: 3.0,
    defaultGuessPct: 50,
    roverLandingKm: { x: -6.2, y: 0 },
    callouts: [
      {
        from: { x: -14, y: -10.2 },
        to: { x: 14, y: -10.2 },
        text: 'l = 28 km',
        color: 'bound',
        labelOffset: { x: 0, y: -1.0 },
      },
      {
        from: { x: 15.2, y: -9 },
        to: { x: 15.2, y: 9 },
        text: 'w = 18 km',
        color: 'bound',
        labelOffset: { x: 1.7, y: 0 },
      },
      {
        from: { x: -6.2, y: 0 },
        to: { x: -1.2, y: 0 },
        text: 'r₁ = 5 km',
        color: 'target',
        labelOffset: { x: 0, y: -1.2 },
      },
      {
        from: { x: 6.8, y: 0.8 },
        to: { x: 10.8, y: 0.8 },
        text: 'r₂ = 4 km',
        color: 'target',
        labelOffset: { x: 0, y: -1.2 },
      },
    ],
    breakdown: [
      {
        label: 'Crater A (Circle)',
        formula: 'π × 5² = 25π',
        valueKm2: PI * 25,
        kind: 'target',
      },
      {
        label: 'Crater B (Circle)',
        formula: 'π × 4² = 16π',
        valueKm2: PI * 16,
        kind: 'target',
      },
      {
        label: 'Total Plain (Rect)',
        formula: '28 × 18',
        valueKm2: 504,
        kind: 'bound',
      },
    ],
  }),

  // SECTOR 6: Olympus Highlands — Rect (30 x 20 = 600) with Safe Pad (16x12 = 192)
  // + Safe Triangle (b=10, h=12 = 60) - Rocky Spire Circle (r=4 -> 16π ≈ 50.27) => 201.73 / 600 = 33.6%
  makeSector({
    id: 6,
    code: 'SEC-06',
    name: 'Olympus Highlands',
    subtitle: 'Combined pad + triangular strip minus a central rocky spire.',
    difficulty: 'COMMANDER',
    bounding: { kind: 'rect', cx: 0, cy: 0, width: 30, height: 20 },
    targets: [
      { kind: 'rect', cx: -5, cy: 0, width: 16, height: 12, label: 'MAIN PAD' },
      {
        kind: 'triangle',
        a: { x: 3, y: -6 },
        b: { x: 3, y: 6 },
        c: { x: 13, y: 0 },
        base: 12,
        height: 10,
        label: 'EAST STRIP',
      },
    ],
    hazards: [
      { kind: 'circle', cx: -5, cy: 0, radius: 4, label: 'ROCK SPIRE' },
    ],
    extentHalfW: 18.0,
    extentHalfH: 13.0,
    tolerancePct: 3.0,
    defaultGuessPct: 50,
    roverLandingKm: { x: 6.5, y: 0 },
    callouts: [
      {
        from: { x: -15, y: -11.3 },
        to: { x: 15, y: -11.3 },
        text: 'L = 30 km',
        color: 'bound',
        labelOffset: { x: 0, y: -1.1 },
      },
      {
        from: { x: 16.3, y: -10 },
        to: { x: 16.3, y: 10 },
        text: 'W = 20 km',
        color: 'bound',
        labelOffset: { x: 1.9, y: 0 },
      },
      {
        from: { x: -13, y: -7.1 },
        to: { x: 3, y: -7.1 },
        text: '16 km',
        color: 'target',
        labelOffset: { x: 0, y: -1.0 },
      },
      {
        from: { x: -13.9, y: -6 },
        to: { x: -13.9, y: 6 },
        text: '12 km',
        color: 'target',
        labelOffset: { x: -1.8, y: 0 },
      },
      {
        from: { x: 3, y: 0 },
        to: { x: 13, y: 0 },
        text: 'h = 10 km',
        color: 'target',
        labelOffset: { x: 0.4, y: -1.2 },
        dashed: true,
      },
      {
        from: { x: -5, y: 0 },
        to: { x: -1, y: 0 },
        text: 'r = 4 km',
        color: 'hazard',
        labelOffset: { x: 0, y: 1.3 },
      },
    ],
    breakdown: [
      {
        label: 'Main Pad (Rect)',
        formula: '16 × 12',
        valueKm2: 192,
        kind: 'target',
      },
      {
        label: 'East Strip (Triangle)',
        formula: '½ × 12 × 10',
        valueKm2: 60,
        kind: 'target',
      },
      {
        label: 'Minus Rock Spire (Circle)',
        formula: '− (π × 4² = 16π)',
        valueKm2: -(PI * 16),
        kind: 'hazard',
      },
      {
        label: 'Highlands Region (Rect)',
        formula: '30 × 20',
        valueKm2: 600,
        kind: 'bound',
      },
    ],
  }),
];
