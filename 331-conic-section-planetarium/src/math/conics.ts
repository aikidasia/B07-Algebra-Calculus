import { ConicParams, Vec2 } from '../types';

export const GRID_HALF_W = 10;
export const GRID_HALF_H = 6;

export function snapHalf(v: number): number {
  return Math.round(v * 2) / 2;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function roundClean(v: number): number {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

export function fmtNum(v: number): string {
  const r = roundClean(v);
  if (Math.abs(r - Math.round(r)) < 0.01) return String(Math.round(r));
  return r.toFixed(1);
}

/** Computes focal distance c for ellipse/hyperbola, or |p| for parabola */
export function getFocalDistance(params: ConicParams): number {
  if (params.type === 'ellipse') {
    const a2 = params.a * params.a;
    const b2 = params.b * params.b;
    return Math.sqrt(Math.max(0, a2 - b2));
  }
  if (params.type === 'hyperbola') {
    return Math.sqrt(params.a * params.a + params.b * params.b);
  }
  return Math.abs(params.p);
}

/** Returns the 2 foci for ellipse/hyperbola, or [focus] for parabola */
export function getFoci(params: ConicParams): Vec2[] {
  const { h, k, orientation, type } = params;
  if (type === 'parabola') {
    return orientation === 'horizontal'
      ? [{ x: h + params.p, y: k }]
      : [{ x: h, y: k + params.p }];
  }
  const c = getFocalDistance(params);
  if (orientation === 'horizontal') {
    return [
      { x: h - c, y: k },
      { x: h + c, y: k },
    ];
  }
  return [
    { x: h, y: k - c },
    { x: h, y: k + c },
  ];
}

/** Returns the primary vertices */
export function getVertices(params: ConicParams): Vec2[] {
  const { h, k, a, orientation, type } = params;
  if (type === 'parabola') {
    return [{ x: h, y: k }];
  }
  if (orientation === 'horizontal') {
    return [
      { x: h - a, y: k },
      { x: h + a, y: k },
    ];
  }
  return [
    { x: h, y: k - a },
    { x: h, y: k + a },
  ];
}

/** Returns the draggable vertex control handle position (positive side) */
export function getVertexHandle(params: ConicParams): Vec2 {
  const { h, k, a, orientation } = params;
  if (orientation === 'horizontal') {
    return { x: h + a, y: k };
  }
  return { x: h, y: k + a };
}

/** Returns the draggable asymptote handle for hyperbola (at vertex + b perpendicular) */
export function getAsymptoteHandle(params: ConicParams): Vec2 {
  const { h, k, a, b, orientation } = params;
  if (orientation === 'horizontal') {
    return { x: h + a, y: k + b };
  }
  return { x: h + b, y: k + a };
}

/** Returns directrix coordinate value (x = val if horizontal, y = val if vertical) */
export function getDirectrixValue(params: ConicParams): number {
  return params.orientation === 'horizontal'
    ? params.h - params.p
    : params.k - params.p;
}

/** Returns the draggable directrix handle on the axis of symmetry */
export function getDirectrixHandle(params: ConicParams): Vec2 {
  if (params.orientation === 'horizontal') {
    return { x: params.h - params.p, y: params.k };
  }
  return { x: params.h, y: params.k - params.p };
}

/**
 * Samples polyline branches of the conic curve inside the dome view bounds.
 * Returns an array of polylines (1 for ellipse/parabola, 2 for hyperbola).
 */
export function sampleConicBranches(params: ConicParams, samples = 140): Vec2[][] {
  const { type, orientation, h, k, a, b, p } = params;

  if (type === 'ellipse') {
    const pts: Vec2[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * Math.PI * 2;
      if (orientation === 'horizontal') {
        pts.push({ x: h + a * Math.cos(t), y: k + b * Math.sin(t) });
      } else {
        pts.push({ x: h + b * Math.cos(t), y: k + a * Math.sin(t) });
      }
    }
    return [pts];
  }

  if (type === 'hyperbola') {
    const tMax = 2.15;
    const posBranch: Vec2[] = [];
    const negBranch: Vec2[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = -tMax + (i / samples) * (2 * tMax);
      const ch = Math.cosh(t);
      const sh = Math.sinh(t);
      if (orientation === 'horizontal') {
        posBranch.push({ x: h + a * ch, y: k + b * sh });
        negBranch.push({ x: h - a * ch, y: k + b * sh });
      } else {
        posBranch.push({ x: h + b * sh, y: k + a * ch });
        negBranch.push({ x: h + b * sh, y: k - a * ch });
      }
    }
    return [posBranch, negBranch];
  }

  // Parabola
  const pts: Vec2[] = [];
  const safeP = Math.abs(p) < 0.25 ? (p >= 0 ? 0.25 : -0.25) : p;
  const maxSpan = 10.5;
  for (let i = 0; i <= samples; i++) {
    const u = -maxSpan + (i / samples) * (2 * maxSpan);
    const v = (u * u) / (4 * safeP);
    if (orientation === 'horizontal') {
      const x = h + v;
      const y = k + u;
      if (x >= -GRID_HALF_W - 3 && x <= GRID_HALF_W + 3 && y >= -GRID_HALF_H - 3 && y <= GRID_HALF_H + 3) {
        pts.push({ x, y });
      }
    } else {
      const x = h + u;
      const y = k + v;
      if (x >= -GRID_HALF_W - 3 && x <= GRID_HALF_W + 3 && y >= -GRID_HALF_H - 3 && y <= GRID_HALF_H + 3) {
        pts.push({ x, y });
      }
    }
  }
  return [pts];
}

/**
 * Builds an arc-length-resampled path for the probe to fly smoothly along the active conic.
 */
export function buildProbeTrajectory(
  params: ConicParams,
  hyperbolaBranch: 1 | -1 = 1
): Vec2[] {
  const branches = sampleConicBranches(params, 220);
  let raw: Vec2[];

  if (params.type === 'hyperbola') {
    const chosen = hyperbolaBranch === 1 ? branches[0] : branches[1];
    // Clip to a generous dome margin so the probe enters from one edge, slingshots past vertex, exits other edge
    raw = chosen.filter(
      (pt) =>
        pt.x >= -GRID_HALF_W - 1.5 &&
        pt.x <= GRID_HALF_W + 1.5 &&
        pt.y >= -GRID_HALF_H - 1.5 &&
        pt.y <= GRID_HALF_H + 1.5
    );
    if (raw.length < 4) raw = chosen;
  } else {
    raw = branches[0];
  }

  if (raw.length < 2) return raw;

  // Resample by uniform arc length (~0.18 grid units per step)
  const out: Vec2[] = [raw[0]];
  const step = 0.16;
  let accum = 0;
  for (let i = 1; i < raw.length; i++) {
    const p0 = raw[i - 1];
    const p1 = raw[i];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 1e-6) continue;
    let d = step - accum;
    while (d <= segLen) {
      const ratio = d / segLen;
      out.push({ x: p0.x + dx * ratio, y: p0.y + dy * ratio });
      d += step;
    }
    accum = segLen - (d - step);
  }
  out.push(raw[raw.length - 1]);
  return out;
}

/** Checks whether the player's plotted conic matches the level target equation within tolerance */
export function isEquationMatched(current: ConicParams, target: ConicParams): boolean {
  if (current.type !== target.type) return false;
  if (current.orientation !== target.orientation) {
    // Special case: circle-like ellipse where a == b is orientation-invariant
    if (current.type === 'ellipse' && Math.abs(target.a - target.b) < 0.05) {
      // allow either orientation
    } else {
      return false;
    }
  }
  const tol = 0.28;
  if (Math.abs(current.h - target.h) > tol) return false;
  if (Math.abs(current.k - target.k) > tol) return false;

  if (current.type === 'parabola') {
    return Math.abs(current.p - target.p) <= tol;
  }
  return Math.abs(current.a - target.a) <= tol && Math.abs(current.b - target.b) <= tol;
}

/** Formats shifted squared term like x², (x − 2)², (y + 1)² */
function fmtShiftedSquare(varName: 'x' | 'y', shift: number): string {
  const s = roundClean(shift);
  if (Math.abs(s) < 0.05) return `${varName}²`;
  const sign = s > 0 ? '−' : '+';
  return `(${varName} ${sign} ${fmtNum(Math.abs(s))})²`;
}

function fmtShiftedLinear(varName: 'x' | 'y', shift: number): string {
  const s = roundClean(shift);
  if (Math.abs(s) < 0.05) return varName;
  const sign = s > 0 ? '−' : '+';
  return `(${varName} ${sign} ${fmtNum(Math.abs(s))})`;
}

/** Returns crisp HTML for the standard conic equation with stacked fractions */
export function formatEquationHTML(params: ConicParams): string {
  const { type, orientation, h, k, a, b, p } = params;
  const xSq = fmtShiftedSquare('x', h);
  const ySq = fmtShiftedSquare('y', k);

  if (type === 'ellipse') {
    const xDen = fmtNum(orientation === 'horizontal' ? a * a : b * b);
    const yDen = fmtNum(orientation === 'horizontal' ? b * b : a * a);
    return (
      `<span class="frac"><span class="num">${xSq}</span><span class="den">${xDen}</span></span>` +
      `<span>+</span>` +
      `<span class="frac"><span class="num">${ySq}</span><span class="den">${yDen}</span></span>` +
      `<span>= 1</span>`
    );
  }

  if (type === 'hyperbola') {
    const a2 = fmtNum(a * a);
    const b2 = fmtNum(b * b);
    if (orientation === 'horizontal') {
      return (
        `<span class="frac"><span class="num">${xSq}</span><span class="den">${a2}</span></span>` +
        `<span>−</span>` +
        `<span class="frac"><span class="num">${ySq}</span><span class="den">${b2}</span></span>` +
        `<span>= 1</span>`
      );
    }
    return (
      `<span class="frac"><span class="num">${ySq}</span><span class="den">${a2}</span></span>` +
      `<span>−</span>` +
      `<span class="frac"><span class="num">${xSq}</span><span class="den">${b2}</span></span>` +
      `<span>= 1</span>`
    );
  }

  // Parabola
  const fourP = roundClean(4 * p);
  const coef = fourP < 0 ? `−${fmtNum(Math.abs(fourP))}` : fmtNum(fourP);
  if (orientation === 'horizontal') {
    return `<span>${ySq} = ${coef}${fmtShiftedLinear('x', h)}</span>`;
  }
  return `<span>${xSq} = ${coef}${fmtShiftedLinear('y', k)}</span>`;
}

/** Returns the live geometric invariant text shown in the bottom telemetry bar */
export function formatInvariantText(params: ConicParams): string {
  if (params.type === 'ellipse') {
    const c = getFocalDistance(params);
    return `d₁ + d₂ = 2a = ${fmtNum(2 * params.a)} · c = ${fmtNum(c)}`;
  }
  if (params.type === 'hyperbola') {
    const c = getFocalDistance(params);
    return `|d₁ − d₂| = 2a = ${fmtNum(2 * params.a)} · c = ${fmtNum(c)}`;
  }
  const dirVar = params.orientation === 'horizontal' ? 'x' : 'y';
  const dirVal = getDirectrixValue(params);
  return `d(F) = d(D) · p = ${fmtNum(params.p)} · ${dirVar} = ${fmtNum(dirVal)}`;
}
