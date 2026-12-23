import { Constraint, LineStyle, Point, VertexInfo } from './types';

const EPS = 1e-6;

/** Check whether a point satisfies a single constraint. */
export function satisfiesConstraint(c: Constraint, x: number, y: number, allowBoundary = false): boolean {
  const val = c.a * x + c.b * y;
  switch (c.op) {
    case '<=':
      return val <= c.c + EPS;
    case '<':
      return allowBoundary ? val <= c.c + EPS : val < c.c - EPS;
    case '>=':
      return val >= c.c - EPS;
    case '>':
      return allowBoundary ? val >= c.c - EPS : val > c.c + EPS;
  }
}

/** Check whether a point lies on the boundary line a*x + b*y = c. */
export function isOnBoundary(c: Constraint, x: number, y: number): boolean {
  return Math.abs(c.a * x + c.b * y - c.c) < 1e-4;
}

/** Verify whether two plotted integer points + line style match the target constraint boundary. */
export function verifyPlottedLine(
  c: Constraint,
  p1: Point,
  p2: Point,
  style: LineStyle,
): { ok: boolean; reason?: 'same_point' | 'wrong_line' | 'wrong_style' } {
  if (p1.x === p2.x && p1.y === p2.y) {
    return { ok: false, reason: 'same_point' };
  }
  const on1 = Math.abs(c.a * p1.x + c.b * p1.y - c.c) < 1e-5;
  const on2 = Math.abs(c.a * p2.x + c.b * p2.y - c.c) < 1e-5;
  if (!on1 || !on2) {
    return { ok: false, reason: 'wrong_line' };
  }
  const expectedStyle: LineStyle = c.strict ? 'dashed' : 'solid';
  if (style !== expectedStyle) {
    return { ok: false, reason: 'wrong_style' };
  }
  return { ok: true };
}

/** Signed half-plane value: >= 0 means inside the valid half-plane. */
function halfPlaneSigned(c: Constraint, p: Point): number {
  const diff = c.a * p.x + c.b * p.y - c.c;
  if (c.op === '<=' || c.op === '<') {
    return -diff; // a*x + b*y <= c  =>  c - (a*x + b*y) >= 0
  }
  return diff; // a*x + b*y >= c  =>  (a*x + b*y) - c >= 0
}

/** Clip a convex polygon against a single linear constraint using Sutherland-Hodgman. */
export function clipPolygonByConstraint(poly: Point[], c: Constraint): Point[] {
  if (poly.length === 0) return [];
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const dCurr = halfPlaneSigned(c, curr);
    const dPrev = halfPlaneSigned(c, prev);
    const currIn = dCurr >= -EPS;
    const prevIn = dPrev >= -EPS;

    if (currIn !== prevIn) {
      const denom = dPrev - dCurr;
      const t = Math.abs(denom) > 1e-12 ? dPrev / denom : 0;
      out.push({
        x: prev.x + t * (curr.x - prev.x),
        y: prev.y + t * (curr.y - prev.y),
      });
    }
    if (currIn) {
      out.push(curr);
    }
  }
  return deduplicatePolygon(out);
}

function deduplicatePolygon(poly: Point[]): Point[] {
  const res: Point[] = [];
  for (const p of poly) {
    const last = res[res.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 1e-4) {
      res.push({
        x: Math.abs(p.x - Math.round(p.x)) < 1e-4 ? Math.round(p.x) : Number(p.x.toFixed(3)),
        y: Math.abs(p.y - Math.round(p.y)) < 1e-4 ? Math.round(p.y) : Number(p.y.toFixed(3)),
      });
    }
  }
  if (res.length > 1) {
    const first = res[0];
    const last = res[res.length - 1];
    if (Math.hypot(first.x - last.x, first.y - last.y) <= 1e-4) {
      res.pop();
    }
  }
  return res;
}

/** Compute the valid half-plane polygon for ONE constraint inside [0, gridMax]^2. */
export function computeHalfPlanePolygon(c: Constraint, gridMax: number): Point[] {
  const box: Point[] = [
    { x: 0, y: 0 },
    { x: gridMax, y: 0 },
    { x: gridMax, y: gridMax },
    { x: 0, y: gridMax },
  ];
  return clipPolygonByConstraint(box, c);
}

/** Compute the overlapping feasible region polygon for all active shaded constraints inside [0, gridMax]^2. */
export function computeFeasiblePolygon(constraints: Constraint[], gridMax: number): Point[] {
  let poly: Point[] = [
    { x: 0, y: 0 },
    { x: gridMax, y: 0 },
    { x: gridMax, y: gridMax },
    { x: 0, y: gridMax },
  ];
  for (const c of constraints) {
    poly = clipPolygonByConstraint(poly, c);
    if (poly.length === 0) break;
  }
  return poly;
}

/** Compute two endpoints where the boundary line a*x + b*y = c intersects the [0, gridMax]^2 box. */
export function getLineEndpointsInBox(c: Constraint, gridMax: number): [Point, Point] | null {
  const pts: Point[] = [];
  const add = (x: number, y: number) => {
    if (x >= -1e-4 && x <= gridMax + 1e-4 && y >= -1e-4 && y <= gridMax + 1e-4) {
      const clamped = {
        x: Math.max(0, Math.min(gridMax, x)),
        y: Math.max(0, Math.min(gridMax, y)),
      };
      if (!pts.some((p) => Math.hypot(p.x - clamped.x, p.y - clamped.y) < 1e-3)) {
        pts.push(clamped);
      }
    }
  };

  if (Math.abs(c.b) > EPS) {
    add(0, c.c / c.b);
    add(gridMax, (c.c - c.a * gridMax) / c.b);
  }
  if (Math.abs(c.a) > EPS) {
    add(c.c / c.a, 0);
    add((c.c - c.b * gridMax) / c.a, gridMax);
  }
  if (pts.length < 2) return null;
  return [pts[0], pts[1]];
}

/** Build VertexInfo list for the feasible polygon, marking open (strict-boundary) and optimal vertices. */
export function buildFeasibleVertices(
  poly: Point[],
  constraints: Constraint[],
  objX: number,
  objY: number,
): VertexInfo[] {
  const list: VertexInfo[] = poly.map((p) => {
    const isOpen = constraints.some((c) => c.strict && isOnBoundary(c, p.x, p.y));
    const impact = Number((objX * p.x + objY * p.y).toFixed(2));
    return {
      x: p.x,
      y: p.y,
      impact,
      isOpen,
      tested: false,
      isOptimal: false,
    };
  });

  let bestImpact = -Infinity;
  for (const v of list) {
    if (!v.isOpen && v.impact > bestImpact) {
      bestImpact = v.impact;
    }
  }
  for (const v of list) {
    if (!v.isOpen && Math.abs(v.impact - bestImpact) < 1e-4) {
      v.isOptimal = true;
    }
  }
  return list;
}

/** Check which constraint (if any) a point violates. */
export function findViolatedConstraint(constraints: Constraint[], x: number, y: number): Constraint | null {
  for (const c of constraints) {
    if (!satisfiesConstraint(c, x, y, false)) {
      return c;
    }
  }
  return null;
}

/** Compute perpendicular distance (slack tolerance) from point (x, y) to constraint boundary. */
export function perpendicularSlack(c: Constraint, x: number, y: number): number {
  const norm = Math.hypot(c.a, c.b);
  if (norm < EPS) return 0;
  return halfPlaneSigned(c, { x, y }) / norm;
}

/** Format slope m = -a/b cleanly for the Thermal Caliper & Straightedge readout. */
export function formatSlope(dx: number, dy: number): string {
  if (Math.abs(dx) < EPS) return 'undef (vertical)';
  if (Math.abs(dy) < EPS) return '0 (horizontal)';
  const m = dy / dx;
  if (Math.abs(m - Math.round(m)) < 1e-4) return String(Math.round(m));
  // Try clean fraction
  const g = gcd(Math.abs(Math.round(dy)), Math.abs(Math.round(dx)));
  if (g > 0 && Math.abs(dy - Math.round(dy)) < 1e-4 && Math.abs(dx - Math.round(dx)) < 1e-4) {
    const num = Math.round(dy) / g;
    const den = Math.round(dx) / g;
    if (den < 0) return `${-num}/${-den}`;
    return `${num}/${den}`;
  }
  return m.toFixed(2);
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Format a human-readable test point evaluation string, e.g. "Test (0,0): 0 + 0 ≤ 8 ✓" */
export function formatTestPointCheck(c: Constraint, tx: number, ty: number): { text: string; valid: boolean } {
  const lhs = Number((c.a * tx + c.b * ty).toFixed(2));
  const valid = satisfiesConstraint(c, tx, ty, false);
  const sym = c.op === '<=' ? '≤' : c.op === '>=' ? '≥' : c.op;
  return {
    text: `(${tx},${ty}): ${lhs} ${sym} ${c.c} ${valid ? '✓ TRUE' : '✗ FALSE'}`,
    valid,
  };
}

/** Find two clean integer points on the boundary line inside [0, gridMax]^2 (used for hints/auto-solve). */
export function findIntegerPointsOnConstraint(c: Constraint, gridMax: number): [Point, Point] {
  const pts: Point[] = [];
  for (let x = 0; x <= gridMax; x++) {
    for (let y = 0; y <= gridMax; y++) {
      if (Math.abs(c.a * x + c.b * y - c.c) < 1e-5) {
        pts.push({ x, y });
      }
    }
  }
  if (pts.length >= 2) {
    return [pts[0], pts[pts.length - 1]];
  }
  const ep = getLineEndpointsInBox(c, gridMax);
  return ep ?? [{ x: 0, y: 0 }, { x: 1, y: 1 }];
}
