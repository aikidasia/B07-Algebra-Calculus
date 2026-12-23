import { ParabolaParams } from './types';

export const WORLD_X_MIN = 0;
export const WORLD_X_MAX = 16;
export const WORLD_Y_MIN = -1.2;
export const WORLD_Y_MAX = 10.6;

export const PARAM_LIMITS = {
  aMin: -2.0,
  aMax: 1.5,
  hMin: 1.0,
  hMax: 14.5,
  kMin: 0.0,
  kMax: 9.75,
};

export function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export function cleanNum(value: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function clampParams(params: ParabolaParams): ParabolaParams {
  return {
    a: cleanNum(Math.max(PARAM_LIMITS.aMin, Math.min(PARAM_LIMITS.aMax, params.a)), 2),
    h: cleanNum(Math.max(PARAM_LIMITS.hMin, Math.min(PARAM_LIMITS.hMax, params.h)), 2),
    k: cleanNum(Math.max(PARAM_LIMITS.kMin, Math.min(PARAM_LIMITS.kMax, params.k)), 2),
  };
}

export function evalParabola(a: number, h: number, k: number, x: number): number {
  const dx = x - h;
  return a * dx * dx + k;
}

export function evalParabolaSlope(a: number, h: number, x: number): number {
  return 2 * a * (x - h);
}

/**
 * Returns sorted real x-intercepts [xLeft, xRight] where a(x - h)^2 + k = 0,
 * or null if no real roots exist (or a === 0).
 */
export function getXIntercepts(a: number, h: number, k: number): [number, number] | null {
  if (Math.abs(a) < 1e-6) return null;
  const ratio = -k / a;
  if (ratio < 0) return null;
  const span = Math.sqrt(ratio);
  return [cleanNum(h - span, 2), cleanNum(h + span, 2)];
}

export function formatNum(n: number): string {
  const c = cleanNum(n, 2);
  if (Number.isInteger(c)) return String(c);
  return c.toFixed(2).replace(/0$/, '');
}

export function formatEquation(a: number, h: number, k: number): string {
  const ac = cleanNum(a, 2);
  const hc = cleanNum(h, 2);
  const kc = cleanNum(k, 2);

  let aStr = formatNum(ac);
  if (ac === 1) aStr = '';
  else if (ac === -1) aStr = '-';

  let hPart: string;
  if (hc === 0) {
    hPart = 'x²';
  } else if (hc > 0) {
    hPart = `(x - ${formatNum(hc)})²`;
  } else {
    hPart = `(x + ${formatNum(Math.abs(hc))})²`;
  }

  let kPart = '';
  if (kc > 0) {
    kPart = ` + ${formatNum(kc)}`;
  } else if (kc < 0) {
    kPart = ` - ${formatNum(Math.abs(kc))}`;
  }

  if (ac === 0) {
    return `y = ${formatNum(kc)}`;
  }

  return `y = ${aStr}${hPart}${kPart}`;
}

/**
 * Parses vertex-form quadratic equations such as:
 *   y = -0.25(x - 6)^2 + 6
 *   y = -(x - 5)² + 4.5
 *   0.5(x + 2)^2 - 1
 *   y = -0.3x^2 + 8
 *   y = 5
 */
export function parseEquation(raw: string): ParabolaParams | null {
  let s = raw.trim().toLowerCase();
  if (!s) return null;

  // Normalize unicode minus/superscripts and remove whitespace
  s = s
    .replace(/[−–—]/g, '-')
    .replace(/²/g, '^2')
    .replace(/\s+/g, '')
    .replace(/^y=/, '')
    .replace(/^f\(x\)=/, '');

  if (!s) return null;

  // Case 1: Constant horizontal line y = k
  if (/^[+-]?\d*\.?\d+$/.test(s)) {
    const k = parseFloat(s);
    if (!Number.isFinite(k)) return null;
    return clampParams({ a: 0, h: 6, k });
  }

  // Case 2: a(x - h)^2 + k (with optional a, optional * , optional +k)
  const parenMatch = s.match(
    /^([+-]?(?:\d+\.?\d*|\.\d+)?)?\*?(\(x([+-](?:\d+\.?\d*|\.\d+))?\))\^2([+-](?:\d+\.?\d*|\.\d+))?$/
  );
  if (parenMatch) {
    const [, aRaw, , hRaw, kRaw] = parenMatch;
    let a = 1;
    if (aRaw === '-' || aRaw === '-1') a = -1;
    else if (aRaw === '' || aRaw === '+' || aRaw === undefined) a = 1;
    else a = parseFloat(aRaw);

    // Inside (x - h): if string is "-6", then h = +6; if "+2", then h = -2
    const h = hRaw ? -parseFloat(hRaw) : 0;
    const k = kRaw ? parseFloat(kRaw) : 0;

    if (!Number.isFinite(a) || !Number.isFinite(h) || !Number.isFinite(k)) return null;
    return clampParams({ a, h, k });
  }

  // Case 3: ax^2 + k (h = 0)
  const simpleMatch = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)?)?\*?x\^2([+-](?:\d+\.?\d*|\.\d+))?$/);
  if (simpleMatch) {
    const [, aRaw, kRaw] = simpleMatch;
    let a = 1;
    if (aRaw === '-') a = -1;
    else if (aRaw === '' || aRaw === '+' || aRaw === undefined) a = 1;
    else a = parseFloat(aRaw);

    const k = kRaw ? parseFloat(kRaw) : 0;
    if (!Number.isFinite(a) || !Number.isFinite(k)) return null;
    return clampParams({ a, h: 0, k });
  }

  return null;
}
