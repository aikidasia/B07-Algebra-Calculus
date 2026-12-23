import { Vec2 } from './types';

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s };
}

export function mag(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function normalize(v: Vec2): Vec2 {
  const m = mag(v);
  if (m < 1e-6) return { x: 1, y: 0 };
  return { x: v.x / m, y: v.y / m };
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function angleDeg(v: Vec2): number {
  return (Math.atan2(v.y, v.x) * 180) / Math.PI;
}

export function angleBetweenDeg(a: Vec2, b: Vec2): number {
  const ma = mag(a);
  const mb = mag(b);
  if (ma < 1e-6 || mb < 1e-6) return 0;
  const cosTheta = clamp(dot(a, b) / (ma * mb), -1, 1);
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function snapHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

export function fmtNum(val: number): string {
  const clean = Math.abs(val) < 0.005 ? 0 : val;
  return clean.toFixed(1);
}

export function fmtVec(v: Vec2): string {
  return `<${fmtNum(v.x)}, ${fmtNum(v.y)}>`;
}
