import type { AngleUnit, ArchitecturalOrder, BidChip, OrderType } from './types';

export const PENALTY_PER_OVER_BUDGET_DEG = 15;
export const BASE_ORDER_POINTS = 250;
export const PERFECT_BONUS_POINTS = 50;
export const MIN_RADIUS = 20;
export const MAX_RADIUS = 60;
export const MIN_ANGLE_DEG = 15;
export const MAX_ANGLE_DEG = 210;

export const ORDERS: ArchitecturalOrder[] = [
  {
    id: 1,
    code: 'ORD-101',
    title: 'North Concourse Railing',
    client: 'Metro Bowl Authority',
    bayStartDeg: -90,
    targetRadius: 40,
    targetAngleDeg: 90,
    givenUnit: 'deg',
    orderType: 'arc',
    budgetLimitDeg: 95,
    initialRadius: 30,
    initialAngleDeg: 60,
    description: 'Draft curved outer-wall railing along the north rim.',
  },
  {
    id: 2,
    code: 'ORD-102',
    title: 'East Sun-Shade Canopy',
    client: 'Solstice Arena Group',
    bayStartDeg: 0,
    targetRadius: 30,
    targetAngleDeg: 60,
    givenUnit: 'deg',
    orderType: 'sector',
    budgetLimitDeg: 65,
    initialRadius: 42,
    initialAngleDeg: 90,
    description: 'Draft wedge-shaped roof shading over the east deck.',
  },
  {
    id: 3,
    code: 'ORD-103',
    title: 'West Pavilion Railing',
    client: 'Civic Dome Partners',
    bayStartDeg: 60,
    targetRadius: 36,
    targetAngleDeg: 60, // pi/3 rad
    givenUnit: 'rad',
    orderType: 'arc',
    budgetLimitDeg: 65,
    initialRadius: 28,
    initialAngleDeg: 45,
    description: 'Convert radian spec to draft curved perimeter railing.',
  },
  {
    id: 4,
    code: 'ORD-104',
    title: 'South VIP Roof Wedge',
    client: 'Apex Skybox Trust',
    bayStartDeg: 120,
    targetRadius: 40,
    targetAngleDeg: 45, // pi/4 rad
    givenUnit: 'rad',
    orderType: 'sector',
    budgetLimitDeg: 50,
    initialRadius: 50,
    initialAngleDeg: 75,
    description: 'Size the translucent roof canopy panel for VIP seating.',
  },
  {
    id: 5,
    code: 'ORD-105',
    title: 'Press Box Canopy & Rail',
    client: 'Meridian Broadcast Co.',
    bayStartDeg: 165,
    targetRadius: 30,
    targetAngleDeg: 120,
    givenUnit: 'deg',
    orderType: 'both',
    budgetLimitDeg: 125,
    initialRadius: 40,
    initialAngleDeg: 90,
    description: 'Deliver both outer railing (s) and roof shading (A).',
  },
  {
    id: 6,
    code: 'ORD-106',
    title: 'Grandstand Arcade Span',
    client: 'Harbor Athletic Board',
    bayStartDeg: 285,
    targetRadius: 48,
    targetAngleDeg: 120, // 2pi/3 rad
    givenUnit: 'rad',
    orderType: 'both',
    budgetLimitDeg: 125,
    initialRadius: 36,
    initialAngleDeg: 90,
    description: 'High-span radian order requiring exact arc & sector specs.',
  },
  {
    id: 7,
    code: 'ORD-107',
    title: 'Broadcast Tower Wing',
    client: 'Skyline Sports Guild',
    bayStartDeg: -45,
    targetRadius: 44,
    targetAngleDeg: 135, // 3pi/4 rad
    givenUnit: 'rad',
    orderType: 'both',
    budgetLimitDeg: 140,
    initialRadius: 34,
    initialAngleDeg: 90,
    description: 'Wide 3π/4 rad wing — watch the angular budget cap.',
  },
  {
    id: 8,
    code: 'ORD-108',
    title: 'Championship Crown Arch',
    client: 'Grand Coliseum Board',
    bayStartDeg: 90,
    targetRadius: 50,
    targetAngleDeg: 150,
    givenUnit: 'deg',
    orderType: 'both',
    budgetLimitDeg: 155,
    initialRadius: 38,
    initialAngleDeg: 105,
    description: 'Final signature arch completing the illuminated ring.',
  },
];

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function calcArcLength(radius: number, angleDeg: number): number {
  return radius * degToRad(angleDeg);
}

export function calcSectorArea(radius: number, angleDeg: number): number {
  return 0.5 * radius * radius * degToRad(angleDeg);
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

const SYMBOLIC_RADIANS: Record<number, string> = {
  15: 'π/12',
  30: 'π/6',
  45: 'π/4',
  60: 'π/3',
  75: '5π/12',
  90: 'π/2',
  105: '7π/12',
  120: '2π/3',
  135: '3π/4',
  150: '5π/6',
  165: '11π/12',
  180: 'π',
  195: '13π/12',
  210: '7π/6',
};

export function formatRadianSymbolic(angleDeg: number): string {
  const rounded = Math.round(angleDeg);
  const exact = SYMBOLIC_RADIANS[rounded];
  const numeric = degToRad(angleDeg).toFixed(2);
  if (exact) {
    return `${exact} rad (${numeric})`;
  }
  return `${numeric} rad`;
}

export function formatRadianShort(angleDeg: number): string {
  const rounded = Math.round(angleDeg);
  const exact = SYMBOLIC_RADIANS[rounded];
  if (exact) {
    return `${exact} rad`;
  }
  return `${degToRad(angleDeg).toFixed(2)} rad`;
}

export function formatAngle(angleDeg: number, unit: AngleUnit, compact = false): string {
  if (unit === 'deg') {
    return `${Math.round(angleDeg)}°`;
  }
  return compact ? formatRadianShort(angleDeg) : formatRadianSymbolic(angleDeg);
}

export function formatOrderScope(orderType: OrderType): string {
  if (orderType === 'arc') return 'Outer-Wall Railing (Arc Length s)';
  if (orderType === 'sector') return 'Roof Shading (Sector Area A)';
  return 'Railing (s) + Roof Shading (A)';
}

/**
 * Generate 4 deterministic quick-select blueprint bid chips for a given spec
 * (exact answer, arc/sector confusion trap, forgetting deg->rad conversion or 1/2 factor, and radius-offset error).
 */
export function generateBidChips(
  radius: number,
  angleDeg: number,
  kind: 'arc' | 'sector',
  seed: number,
): BidChip[] {
  const exactArc = round1(calcArcLength(radius, angleDeg));
  const exactSector = round1(calcSectorArea(radius, angleDeg));

  let exactVal: number;
  let confusedVal: number;
  let alt1Val: number;
  let alt2Val: number;

  if (kind === 'arc') {
    exactVal = exactArc;
    // Confused arc length with sector area!
    confusedVal = exactSector;
    // Common mistake: 2*r*theta (using diameter) or missing pi
    alt1Val = round1(exactArc * 2);
    // Common mistake: half arc length
    alt2Val = round1(Math.max(5, exactArc * 0.5));
  } else {
    exactVal = exactSector;
    // Confused sector area with arc length!
    confusedVal = exactArc;
    // Common mistake: forgot the 1/2 factor -> r^2 * theta
    alt1Val = round1(exactSector * 2);
    // Common mistake: r * theta * 10 or 0.75x
    alt2Val = round1(exactSector * 0.65);
  }

  // Deduplicate values cleanly
  const seen = new Set<number>([exactVal]);
  const ensureUnique = (val: number, fallbackDelta: number): number => {
    let v = round1(val);
    while (seen.has(v) || v <= 0) {
      v = round1(v + fallbackDelta);
    }
    seen.add(v);
    return v;
  };

  const cConfused = ensureUnique(confusedVal, 12.5);
  const cAlt1 = ensureUnique(alt1Val, 15.2);
  const cAlt2 = ensureUnique(alt2Val, 8.4);

  const unitSuffix = kind === 'arc' ? ' m' : ' m²';
  const chips: BidChip[] = [
    { label: `${exactVal.toFixed(1)}${unitSuffix}`, value: exactVal, kind: 'exact' },
    { label: `${cConfused.toFixed(1)}${unitSuffix}`, value: cConfused, kind: 'confused' },
    { label: `${cAlt1.toFixed(1)}${unitSuffix}`, value: cAlt1, kind: 'deg_as_rad' },
    { label: `${cAlt2.toFixed(1)}${unitSuffix}`, value: cAlt2, kind: 'off_radius' },
  ];

  // Deterministic shuffle based on seed + radius + angleDeg so exact isn't always first
  let s = (seed * 2654435761 + radius * 31 + angleDeg * 17) >>> 0;
  for (let i = chips.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = chips[i];
    chips[i] = chips[j];
    chips[j] = tmp;
  }

  return chips;
}

export function isCloseEnough(entered: number, target: number, relTol = 0.03, absTol = 0.8): boolean {
  if (!Number.isFinite(entered)) return false;
  const diff = Math.abs(entered - target);
  return diff <= Math.max(absTol, Math.abs(target) * relTol);
}

export function calculateRank(score: number, maxPossible: number): string {
  const ratio = score / Math.max(1, maxPossible);
  if (ratio >= 0.92) return 'S';
  if (ratio >= 0.78) return 'A';
  if (ratio >= 0.6) return 'B';
  return 'C';
}
