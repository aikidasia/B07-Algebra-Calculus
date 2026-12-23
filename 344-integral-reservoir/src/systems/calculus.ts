import { RiemannEvaluation, RiemannMethod, RiemannSlice, Scenario } from '../types';

/**
 * Finds interior inflection points where r''(t) changes sign on (a, b).
 */
export function findInflectionPoints(scenario: Scenario): number[] {
  const { a, b, secondDerivative } = scenario;
  const steps = 400;
  const dt = (b - a) / steps;
  const roots: number[] = [];

  let prevT = a + 1e-4;
  let prevVal = secondDerivative(prevT);

  for (let i = 1; i < steps; i++) {
    const currT = a + i * dt;
    const currVal = secondDerivative(currT);
    if (prevVal === 0) {
      roots.push(prevT);
    } else if ((prevVal < 0 && currVal > 0) || (prevVal > 0 && currVal < 0)) {
      // Bisection refinement for crisp inflection lock
      let lo = prevT;
      let hi = currT;
      let loVal = prevVal;
      for (let iter = 0; iter < 14; iter++) {
        const mid = 0.5 * (lo + hi);
        const midVal = secondDerivative(mid);
        if ((loVal < 0 && midVal < 0) || (loVal > 0 && midVal > 0)) {
          lo = mid;
          loVal = midVal;
        } else {
          hi = mid;
        }
      }
      const root = 0.5 * (lo + hi);
      if (root > a + 0.08 && root < b - 0.08) {
        if (roots.length === 0 || root - roots[roots.length - 1] > 0.12) {
          roots.push(root);
        }
      }
    }
    prevT = currT;
    prevVal = currVal;
  }

  return roots;
}

/**
 * Builds partition knots on [a, b].
 * When adaptive probe is active, aligns partition knots to inflection points
 * and allocates extra density in high-curvature segments.
 */
function buildPartitionKnots(scenario: Scenario, n: number, probeActive: boolean, inflections: number[]): number[] {
  const { a, b } = scenario;
  const count = Math.max(2, Math.min(64, Math.round(n)));

  if (!probeActive || inflections.length === 0) {
    const knots: number[] = [];
    const dt = (b - a) / count;
    for (let i = 0; i <= count; i++) {
      knots.push(a + i * dt);
    }
    return knots;
  }

  // Adaptive Probe: guarantee every inflection point is a partition knot,
  // and distribute remaining slices proportionally to segment arc/curvature weight.
  const anchors = [a, ...inflections, b];
  const segCount = anchors.length - 1;

  // If count is smaller than segCount, pick evenly spaced knots plus closest inflections
  if (count <= segCount) {
    const knots: number[] = [a];
    for (let i = 1; i < count; i++) {
      const idx = Math.round((i / count) * (anchors.length - 1));
      knots.push(anchors[idx]);
    }
    knots.push(b);
    return knots;
  }

  // Compute curvature weight per segment
  const weights: number[] = [];
  let totalWeight = 0;
  for (let s = 0; s < segCount; s++) {
    const x0 = anchors[s];
    const x1 = anchors[s + 1];
    const len = x1 - x0;
    const mid = 0.5 * (x0 + x1);
    const curv = Math.abs(scenario.secondDerivative(mid));
    const w = len * (1 + 0.04 * curv);
    weights.push(w);
    totalWeight += w;
  }

  // Allocate at least 1 sub-slice per segment, distribute remainder by weight
  const alloc = new Array<number>(segCount).fill(1);
  let remaining = count - segCount;
  const fracs = weights.map((w, idx) => {
    const exact = (w / totalWeight) * remaining;
    const whole = Math.floor(exact);
    alloc[idx] += whole;
    return { idx, frac: exact - whole };
  });
  let used = alloc.reduce((acc, v) => acc + v, 0);
  fracs.sort((p, q) => q.frac - p.frac);
  let k = 0;
  while (used < count && k < fracs.length) {
    alloc[fracs[k].idx] += 1;
    used += 1;
    k += 1;
  }

  const knots: number[] = [a];
  for (let s = 0; s < segCount; s++) {
    const x0 = anchors[s];
    const x1 = anchors[s + 1];
    const sub = alloc[s];
    for (let j = 1; j <= sub; j++) {
      knots.push(x0 + ((x1 - x0) * j) / sub);
    }
  }
  return knots;
}

export function evaluateRiemann(
  scenario: Scenario,
  method: RiemannMethod,
  n: number,
  probeActive: boolean
): RiemannEvaluation {
  const inflections = findInflectionPoints(scenario);
  const knots = buildPartitionKnots(scenario, n, probeActive, inflections);

  const slices: RiemannSlice[] = [];
  let sum = 0;
  let lowerBound = 0;
  let upperBound = 0;
  let maxAbsRate = 0;

  for (let i = 0; i < knots.length - 1; i++) {
    const x0 = knots[i];
    const x1 = knots[i + 1];
    const dt = x1 - x0;
    const yLeft = scenario.rate(x0);
    const yRight = scenario.rate(x1);
    const midT = 0.5 * (x0 + x1);
    const yMid = scenario.rate(midT);

    // Sample subinterval finely for Darboux upper/lower bounds
    let segMin = Math.min(yLeft, yRight, yMid);
    let segMax = Math.max(yLeft, yRight, yMid);
    const samples = 8;
    for (let s = 1; s < samples; s++) {
      const st = x0 + (dt * s) / samples;
      const sy = scenario.rate(st);
      if (sy < segMin) segMin = sy;
      if (sy > segMax) segMax = sy;
    }
    lowerBound += segMin * dt;
    upperBound += segMax * dt;
    maxAbsRate = Math.max(maxAbsRate, Math.abs(segMin), Math.abs(segMax));

    let sampleT = x0;
    let sampleY = yLeft;
    let area = 0;

    if (method === 'left') {
      sampleT = x0;
      sampleY = yLeft;
      area = yLeft * dt;
    } else if (method === 'right') {
      sampleT = x1;
      sampleY = yRight;
      area = yRight * dt;
    } else if (method === 'midpoint') {
      sampleT = midT;
      sampleY = yMid;
      area = yMid * dt;
    } else {
      sampleT = midT;
      sampleY = 0.5 * (yLeft + yRight);
      area = 0.5 * (yLeft + yRight) * dt;
    }

    sum += area;
    slices.push({
      x0,
      x1,
      dt,
      yLeft,
      yRight,
      sampleT,
      sampleY,
      area,
      isPositive: area >= 0,
    });
  }

  const exactIntegral = scenario.antiderivative(scenario.b) - scenario.antiderivative(scenario.a);
  const absError = Math.abs(sum - exactIntegral);
  const withinTolerance = absError <= scenario.tolerance;
  const avgDt = (scenario.b - scenario.a) / Math.max(1, slices.length);

  return {
    slices,
    sum,
    lowerBound,
    upperBound,
    exactIntegral,
    absError,
    withinTolerance,
    avgDt,
    inflectionPoints: inflections,
    maxAbsRate,
  };
}

export function cumulativeIntegralAt(scenario: Scenario, t: number): number {
  const clamped = Math.max(scenario.a, Math.min(scenario.b, t));
  return scenario.antiderivative(clamped) - scenario.antiderivative(scenario.a);
}

export function formatSigned(val: number, decimals = 1): string {
  const sign = val >= 0 ? '+' : '−';
  return `${sign}${Math.abs(val).toFixed(decimals)}`;
}
