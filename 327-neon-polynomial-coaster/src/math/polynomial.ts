import type { EndHeight, RootTerm } from '../types';

export const GRAPH_X_MIN = -5.6;
export const GRAPH_X_MAX = 5.6;
export const ROOT_X_MIN = -4;
export const ROOT_X_MAX = 4;

/**
 * Exact polynomial value P(x) = leadSign * prod((x - r_i)^m_i)
 */
export function evaluateRaw(x: number, leadSign: 1 | -1, roots: ReadonlyArray<Pick<RootTerm, 'x' | 'multiplicity'>>): number {
  if (roots.length === 0) {
    return leadSign;
  }
  let val = leadSign as number;
  for (let i = 0; i < roots.length; i++) {
    const dx = x - roots[i].x;
    val *= roots[i].multiplicity === 2 ? dx * dx : dx;
  }
  return val;
}

/**
 * Total polynomial degree = sum of multiplicities.
 */
export function getDegree(roots: ReadonlyArray<Pick<RootTerm, 'multiplicity'>>): number {
  let deg = 0;
  for (let i = 0; i < roots.length; i++) {
    deg += roots[i].multiplicity;
  }
  return deg;
}

/**
 * End behavior determined strictly by leading coefficient sign & degree parity.
 * - Right end (x -> +inf): matches leadSign ('high' if +, 'low' if -)
 * - Left end (x -> -inf): matches rightEnd if degree is EVEN, opposite if degree is ODD.
 */
export function getEndBehavior(
  leadSign: 1 | -1,
  roots: ReadonlyArray<Pick<RootTerm, 'multiplicity'>>,
): { left: EndHeight; right: EndHeight; degree: number; isEvenDegree: boolean } {
  const degree = getDegree(roots);
  const isEvenDegree = degree % 2 === 0;
  const right: EndHeight = leadSign > 0 ? 'high' : 'low';
  const left: EndHeight = isEvenDegree ? right : (right === 'high' ? 'low' : 'high');
  return { left, right, degree, isEvenDegree };
}

/**
 * Compute a smooth visual normalization scale so that curves of degree 1..6
 * all look shapely and readable inside y in [-1, 1], while preserving:
 * - exact zero locations
 * - exact sign (above vs below y=0)
 * - exact odd-cross vs even-bounce local shape
 * - clear approach to HIGH (+0.78..+0.92) or LOW (-0.92..-0.78) at the edges
 */
export function computeVisualScale(
  leadSign: 1 | -1,
  roots: ReadonlyArray<Pick<RootTerm, 'x' | 'multiplicity'>>,
): number {
  const deg = Math.max(1, getDegree(roots));
  // Sample across the active interior [-3.2, 3.2] so interior hills/valleys stay tall and readable
  let peak = 0;
  for (let x = -3.2; x <= 3.2; x += 0.2) {
    const a = Math.abs(evaluateRaw(x, leadSign, roots));
    if (a > peak) peak = a;
  }
  const baseByDeg = Math.pow(1.85, deg);
  return Math.max(2.4, peak * 0.78 + baseByDeg * 0.18);
}

/**
 * Smoothly compressed visual height y_vis in (-0.94, +0.94).
 */
export function evaluateVisualY(
  x: number,
  leadSign: 1 | -1,
  roots: ReadonlyArray<Pick<RootTerm, 'x' | 'multiplicity'>>,
  scaleOverride?: number,
): number {
  const raw = evaluateRaw(x, leadSign, roots);
  const scale = scaleOverride ?? computeVisualScale(leadSign, roots);
  return 0.9 * Math.tanh(raw / scale);
}

/**
 * Numerical slope dy_vis / dx for orienting the rollercoaster car along the rail.
 */
export function evaluateVisualSlope(
  x: number,
  leadSign: 1 | -1,
  roots: ReadonlyArray<Pick<RootTerm, 'x' | 'multiplicity'>>,
  scaleOverride?: number,
): number {
  const h = 0.02;
  const y1 = evaluateVisualY(x - h, leadSign, roots, scaleOverride);
  const y2 = evaluateVisualY(x + h, leadSign, roots, scaleOverride);
  return (y2 - y1) / (2 * h);
}

/**
 * Aggregate total multiplicity of all roots at a given x (within tolerance).
 * This handles the mathematically accurate case where a player stacks two
 * single roots at the same x (making (x - r)(x - r) = (x - r)^2, an even bounce!).
 */
export function getCombinedMultiplicityAt(
  targetX: number,
  roots: ReadonlyArray<Pick<RootTerm, 'x' | 'multiplicity'>>,
  tolerance = 0.35,
): number {
  let total = 0;
  for (let i = 0; i < roots.length; i++) {
    if (Math.abs(roots[i].x - targetX) <= tolerance) {
      total += roots[i].multiplicity;
    }
  }
  return total;
}

/**
 * Format a single factor like "(x + 2)²" or "x²" or "(x - 3)".
 */
export function formatFactor(root: Pick<RootTerm, 'x' | 'multiplicity'>): string {
  const exp = root.multiplicity === 2 ? '²' : '';
  if (root.x === 0) {
    return root.multiplicity === 2 ? 'x²' : 'x';
  }
  const absX = Math.abs(root.x);
  const signStr = root.x > 0 ? '−' : '+';
  return `(x ${signStr} ${absX})${exp}`;
}

export function formatEquationPlain(
  leadSign: 1 | -1,
  roots: ReadonlyArray<Pick<RootTerm, 'x' | 'multiplicity'>>,
): string {
  const prefix = leadSign > 0 ? 'y = +' : 'y = −';
  if (roots.length === 0) {
    return `${prefix}1`;
  }
  const sorted = [...roots].sort((a, b) => a.x - b.x);
  return prefix + sorted.map(formatFactor).join('');
}
