import type { Mat2, Vec2 } from './types';

export const IDENTITY: Mat2 = { a: 1, b: 0, c: 0, d: 1 };

export const MATRIX_MIN = -2.5;
export const MATRIX_MAX = 2.5;
export const MATRIX_STEP = 0.25;
export const SINGULAR_EPS = 0.04;
export const MATCH_EPS = 0.09;

export function cloneMat(m: Mat2): Mat2 {
  return { a: m.a, b: m.b, c: m.c, d: m.d };
}

export function det(m: Mat2): number {
  return m.a * m.d - m.b * m.c;
}

export function isSingular(m: Mat2): boolean {
  return Math.abs(det(m)) < SINGULAR_EPS;
}

export function mulMat2(left: Mat2, right: Mat2): Mat2 {
  return {
    a: left.a * right.a + left.b * right.c,
    b: left.a * right.b + left.b * right.d,
    c: left.c * right.a + left.d * right.c,
    d: left.c * right.b + left.d * right.d,
  };
}

export function mulMat2Vec2(m: Mat2, v: Vec2): Vec2 {
  return {
    x: m.a * v.x + m.b * v.y,
    y: m.c * v.x + m.d * v.y,
  };
}

export function invertMat2(m: Mat2): Mat2 | null {
  const d = det(m);
  if (Math.abs(d) < SINGULAR_EPS) return null;
  const inv = 1 / d;
  return {
    a: m.d * inv,
    b: -m.b * inv,
    c: -m.c * inv,
    d: m.a * inv,
  };
}

export function lerpMat2(from: Mat2, to: Mat2, t: number): Mat2 {
  const k = Math.max(0, Math.min(1, t));
  return {
    a: from.a + (to.a - from.a) * k,
    b: from.b + (to.b - from.b) * k,
    c: from.c + (to.c - from.c) * k,
    d: from.d + (to.d - from.d) * k,
  };
}

export function clampEntry(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(MATRIX_MIN, Math.min(MATRIX_MAX, v));
}

export function clampMat2(m: Mat2): Mat2 {
  return {
    a: clampEntry(m.a),
    b: clampEntry(m.b),
    c: clampEntry(m.c),
    d: clampEntry(m.d),
  };
}

export function snapEntry(v: number, step = MATRIX_STEP): number {
  return Math.round(clampEntry(v) / step) * step;
}

export function roundClean(v: number): number {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

export function fmtNum(v: number): string {
  const r = roundClean(v);
  if (Math.abs(r - Math.round(r)) < 0.005) return String(Math.round(r));
  if (Math.abs(r * 10 - Math.round(r * 10)) < 0.05) return r.toFixed(1);
  return r.toFixed(2);
}

export function matMaxError(m1: Mat2, m2: Mat2): number {
  return Math.max(
    Math.abs(m1.a - m2.a),
    Math.abs(m1.b - m2.b),
    Math.abs(m1.c - m2.c),
    Math.abs(m1.d - m2.d),
  );
}

export function matSyncPercent(current: Mat2, target: Mat2): number {
  const dist = Math.hypot(
    current.a - target.a,
    current.b - target.b,
    current.c - target.c,
    current.d - target.d,
  );
  if (matMaxError(current, target) <= MATCH_EPS) return 100;
  const pct = Math.max(0, Math.min(99, Math.round((1 - dist / 3.2) * 100)));
  return pct;
}

export function matDistance(m1: Mat2, m2: Mat2): number {
  return Math.hypot(
    m1.a - m2.a,
    m1.b - m2.b,
    m1.c - m2.c,
    m1.d - m2.d,
  );
}

export interface PresetDef {
  id: string;
  label: string;
  short: string;
  matrix: Mat2;
}

export const PRESETS: PresetDef[] = [
  { id: 'identity', label: 'Identity', short: 'ID', matrix: { a: 1, b: 0, c: 0, d: 1 } },
  { id: 'scale', label: 'Scale 2×', short: '2×', matrix: { a: 2, b: 0, c: 0, d: 2 } },
  { id: 'shear', label: 'Shear X', short: 'SHEAR', matrix: { a: 1, b: 1, c: 0, d: 1 } },
  { id: 'rot90', label: 'Rot 90°', short: '90°', matrix: { a: 0, b: -1, c: 1, d: 0 } },
  { id: 'reflect', label: 'Reflect Y', short: 'FLIP', matrix: { a: -1, b: 0, c: 0, d: 1 } },
];

export interface DimCheck {
  leftRows: number;
  leftCols: number;
  rightRows: number;
  rightCols: number;
  compatible: boolean;
  resultLabel: string;
}

export function checkDimensions(
  leftRows: number,
  leftCols: number,
  rightRows: number,
  rightCols: number,
): DimCheck {
  const compatible = leftCols === rightRows;
  return {
    leftRows,
    leftCols,
    rightRows,
    rightCols,
    compatible,
    resultLabel: compatible ? `${leftRows}×${rightCols}` : 'INVALID',
  };
}
