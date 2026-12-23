import { GridPoint, LevelConfig } from './types';

export const GRID_MIN_X = -8;
export const GRID_MAX_X = 8;
export const GRID_MIN_Y = -5;
export const GRID_MAX_Y = 5;

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Metro Link',
    cityAName: 'Northport',
    cityBName: 'Eastgate',
    towerA: { x: -4, y: -2 },
    towerB: { x: 4, y: 2 },
    type: 'midpoint',
    ratioM: 1,
    ratioN: 1,
    target: { x: 0, y: 0 },
    badgeText: 'MIDPOINT 1:1',
    formulaTitle: 'Midpoint Formula',
    formulaExpr: 'M = ( (x1 + x2)/2 , (y1 + y2)/2 )',
    formulaHint: 'Average the x-coordinates and average the y-coordinates of Tower A and Tower B.',
  },
  {
    id: 2,
    name: 'Ridge Relay',
    cityAName: 'Summit',
    cityBName: 'Harbor',
    towerA: { x: -5, y: 3 },
    towerB: { x: 3, y: -1 },
    type: 'midpoint',
    ratioM: 1,
    ratioN: 1,
    target: { x: -1, y: 1 },
    badgeText: 'MIDPOINT 1:1',
    formulaTitle: 'Midpoint Formula',
    formulaExpr: 'M = ( (x1 + x2)/2 , (y1 + y2)/2 )',
    formulaHint: 'Find half the run (dx/2) and half the rise (dy/2) from Tower A to Tower B.',
  },
  {
    id: 3,
    name: 'Tri-Split Trunk',
    cityAName: 'Solstice',
    cityBName: 'Veridian',
    towerA: { x: -6, y: -3 },
    towerB: { x: 3, y: 3 },
    type: 'partition',
    ratioM: 1,
    ratioN: 2,
    target: { x: -3, y: -1 },
    badgeText: 'PARTITION 1:2',
    formulaTitle: 'Directed Segment Partition (m:n)',
    formulaExpr: 'P = ( x1 + (m/(m+n))·dx , y1 + (m/(m+n))·dy )',
    formulaHint: 'For 1:2 from A to B, travel 1/3 of dx and 1/3 of dy starting from Tower A.',
  },
  {
    id: 4,
    name: 'Asymmetric Backbone',
    cityAName: 'Aegis',
    cityBName: 'Kestrel',
    towerA: { x: -5, y: 4 },
    towerB: { x: 5, y: -1 },
    type: 'partition',
    ratioM: 2,
    ratioN: 3,
    target: { x: -1, y: 2 },
    badgeText: 'PARTITION 2:3',
    formulaTitle: 'Directed Segment Partition (2:3)',
    formulaExpr: 'dx = x2 - x1 ,  dy = y2 - y1\nP = ( x1 + (2/5)·dx , y1 + (2/5)·dy )',
    formulaHint: 'Step 2/5 of the way along dx and dy starting from Tower A toward Tower B.',
  },
  {
    id: 5,
    name: 'High-Gain Corridor',
    cityAName: 'Cobalt',
    cityBName: 'Helios',
    towerA: { x: -4, y: -2 },
    towerB: { x: 4, y: 2 },
    type: 'bisector',
    ratioM: 1,
    ratioN: 1,
    target: { x: 0, y: 0 },
    badgeText: 'PERP BISECTOR',
    formulaTitle: 'Perpendicular Bisector',
    formulaExpr: '1) Midpoint M = ((x1+x2)/2, (y1+y2)/2)\n2) Perp Slope m⊥ = -dx / dy',
    formulaHint: 'First place the midpoint M, then click any second grid point using the negative-reciprocal slope from M.',
  },
  {
    id: 6,
    name: 'Weighted Backbone',
    cityAName: 'Obsidian',
    cityBName: 'Nova',
    towerA: { x: -4, y: -3 },
    towerB: { x: 6, y: 2 },
    type: 'partition',
    ratioM: 3,
    ratioN: 2,
    target: { x: 2, y: 0 },
    badgeText: 'PARTITION 3:2',
    formulaTitle: 'Directed Segment Partition (3:2)',
    formulaExpr: 'P = ( x1 + (3/5)·dx , y1 + (3/5)·dy )',
    formulaHint: 'Ratio 3:2 means 3 parts from A and 2 parts to B: advance 3/5 of dx and 3/5 of dy from A.',
  },
  {
    id: 7,
    name: 'Equidistant Spine',
    cityAName: 'Boreal',
    cityBName: 'Vesper',
    towerA: { x: -4, y: 3 },
    towerB: { x: 2, y: -1 },
    type: 'bisector',
    ratioM: 1,
    ratioN: 1,
    target: { x: -1, y: 1 },
    badgeText: 'PERP BISECTOR',
    formulaTitle: 'Perpendicular Bisector',
    formulaExpr: 'Slope AB = dy/dx = -4/6 = -2/3\nPerp Slope m⊥ = +3/2 from M',
    formulaHint: 'Plot midpoint M first, then step right 2 and up 3 (or left 2, down 3) from M to anchor the corridor.',
  },
  {
    id: 8,
    name: 'Precision Cascade',
    cityAName: 'Zenith',
    cityBName: 'Apex',
    towerA: { x: -7, y: -3 },
    towerB: { x: 7, y: 4 },
    type: 'partition',
    ratioM: 3,
    ratioN: 4,
    target: { x: -1, y: 0 },
    badgeText: 'PARTITION 3:4',
    formulaTitle: 'Directed Segment Partition (3:4)',
    formulaExpr: 'P = ( x1 + (3/7)·dx , y1 + (3/7)·dy )',
    formulaHint: 'Compute dx = 14 and dy = 7, then move 3/7 of those distances from Tower A.',
  },
];

export function isPointOnPerpendicularBisector(
  level: LevelConfig,
  point: GridPoint
): boolean {
  const mx = level.target.x;
  const my = level.target.y;
  if (point.x === mx && point.y === my) return false;
  const dx = level.towerB.x - level.towerA.x;
  const dy = level.towerB.y - level.towerA.y;
  return (point.x - mx) * dx + (point.y - my) * dy === 0;
}

export function formatSlope(dx: number, dy: number): string {
  if (dx === 0 && dy === 0) return '—';
  if (dx === 0) return 'undefined (vertical)';
  if (dy === 0) return '0';
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(Math.abs(dx), Math.abs(dy));
  let nx = dx / g;
  let ny = dy / g;
  if (nx < 0) {
    nx = -nx;
    ny = -ny;
  }
  return nx === 1 ? `${ny}` : `${ny}/${nx}`;
}
