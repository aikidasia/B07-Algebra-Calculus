import type { PolarEquation } from '../types';

export const MAX_GRID_RADIUS = 4.2;

/**
 * Evaluates signed polar radius r(theta) for the given polar equation.
 */
export function evaluatePolarR(eq: PolarEquation, thetaRad: number): number {
  if (eq.family === 'rose') {
    const trigVal = eq.trig === 'cos'
      ? Math.cos(eq.n * thetaRad)
      : Math.sin(eq.n * thetaRad);
    return eq.a * trigVal;
  }
  const trigVal = eq.trig === 'cos'
    ? Math.cos(thetaRad)
    : Math.sin(thetaRad);
  return eq.a + eq.b * trigVal;
}

/**
 * Converts polar (r, theta) to mathematical Cartesian (x, y) where +x is right, +y is up.
 */
export function polarToCartesian(r: number, thetaRad: number): { x: number; y: number } {
  return {
    x: r * Math.cos(thetaRad),
    y: r * Math.sin(thetaRad),
  };
}

/**
 * Converts mathematical Cartesian (x, y) to screen pixel coordinates around (cx, cy).
 */
export function cartesianToScreen(
  x: number,
  y: number,
  cx: number,
  cy: number,
  unitPx: number
): { sx: number; sy: number } {
  return {
    sx: cx + x * unitPx,
    sy: cy - y * unitPx,
  };
}

/**
 * Formats the polar equation cleanly for the HUD console.
 */
export function formatEquation(eq: PolarEquation): string {
  const aStr = eq.a.toFixed(1);
  if (eq.family === 'rose') {
    const nPart = eq.n === 1 ? 'θ' : `${eq.n}θ`;
    return `r = ${aStr} · ${eq.trig}(${nPart})`;
  }
  const bStr = eq.b.toFixed(1);
  return `r = ${aStr} + ${bStr} · ${eq.trig}(θ)`;
}

/**
 * Returns a concise mathematical insight explaining the active polar curve's geometry.
 */
export function getPolarInsight(eq: PolarEquation): string {
  if (eq.family === 'rose') {
    if (eq.n === 1) {
      return `n = 1 → single circle of diameter ${eq.a.toFixed(1)}`;
    }
    if (eq.n % 2 === 1) {
      return `Odd n = ${eq.n} → ${eq.n} petals (retraces on π..2π)`;
    }
    return `Even n = ${eq.n} → 2n = ${eq.n * 2} symmetrical petals`;
  }
  const diff = Math.abs(eq.a - eq.b);
  if (diff < 0.08) {
    return 'a = b → Cardioid (heart-shaped cusp at origin)';
  }
  if (eq.a < eq.b) {
    return 'a < b → Inner-Loop Limacon (negative r traces inner loop)';
  }
  if (eq.a < 2 * eq.b) {
    return 'b < a < 2b → Dimpled Limacon';
  }
  return 'a ≥ 2b → Convex Limacon';
}

/**
 * Generates evenly spaced flowerbed node positions in math Cartesian (x, y) along the target curve.
 */
export function sampleFlowerNodes(eq: PolarEquation): Array<{ x: number; y: number; r: number; theta: number }> {
  const nodes: Array<{ x: number; y: number; r: number; theta: number }> = [];
  const maxTheta = eq.family === 'rose' && eq.n % 2 === 1 ? Math.PI : Math.PI * 2;
  const rawSteps = eq.family === 'rose' ? Math.max(240, eq.n * 90) : 280;
  const minDist = eq.family === 'rose' && eq.n >= 4 ? 0.56 : 0.62;

  for (let i = 0; i < rawSteps; i++) {
    const theta = (i / rawSteps) * maxTheta;
    const r = evaluatePolarR(eq, theta);
    const absR = Math.abs(r);
    // Skip hub center where the robotic sprinkler sits
    if (absR < 0.72) continue;
    const pt = polarToCartesian(r, theta);
    let tooClose = false;
    for (const existing of nodes) {
      const dx = existing.x - pt.x;
      const dy = existing.y - pt.y;
      if (dx * dx + dy * dy < minDist * minDist) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) {
      nodes.push({ x: pt.x, y: pt.y, r, theta });
    }
  }
  return nodes;
}

/**
 * Computes minimum distance from Cartesian point (px, py) to the target polar curve.
 */
export function distanceToCurve(eq: PolarEquation, px: number, py: number): number {
  const samples = 240;
  let bestSq = Infinity;
  for (let i = 0; i < samples; i++) {
    const theta = (i / samples) * Math.PI * 2;
    const r = evaluatePolarR(eq, theta);
    const pt = polarToCartesian(r, theta);
    const dx = pt.x - px;
    const dy = pt.y - py;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestSq) bestSq = dSq;
  }
  return Math.sqrt(bestSq);
}

/**
 * Generates forbidden stone walkway paver positions in the corridors between petals.
 */
export function generateStoneWalkways(eq: PolarEquation): Array<{ x: number; y: number; angleRad: number }> {
  const stones: Array<{ x: number; y: number; angleRad: number }> = [];
  const minClearanceFromCurve = eq.family === 'rose' && eq.n >= 4 ? 0.64 : 0.78;
  const minStoneSpacing = 0.68;

  // Candidate rings and angular spokes
  const radii = [1.45, 2.2, 2.95, 3.65];
  const spokeCount = eq.family === 'rose' ? Math.max(12, eq.n * 4) : 16;

  for (let s = 0; s < spokeCount; s++) {
    const angle = (s / spokeCount) * Math.PI * 2;
    for (const r of radii) {
      const x = r * Math.cos(angle);
      const y = r * Math.sin(angle);
      if (distanceToCurve(eq, x, y) < minClearanceFromCurve) continue;

      let overlaps = false;
      for (const st of stones) {
        const dx = st.x - x;
        const dy = st.y - y;
        if (dx * dx + dy * dy < minStoneSpacing * minStoneSpacing) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) {
        stones.push({ x, y, angleRad: angle });
      }
    }
  }

  return stones;
}
