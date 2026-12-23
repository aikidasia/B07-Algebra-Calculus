import { Complex } from './types';

const EPS = 1e-4;

export function c(re: number, im = 0): Complex {
  return { re: cleanNum(re), im: cleanNum(im) };
}

export function cleanNum(n: number): number {
  const rounded = Math.round(n * 1000) / 1000;
  return Math.abs(rounded) < EPS ? 0 : rounded;
}

export function add(a: Complex, b: Complex): Complex {
  return c(a.re + b.re, a.im + b.im);
}

export function sub(a: Complex, b: Complex): Complex {
  return c(a.re - b.re, a.im - b.im);
}

export function mul(a: Complex, b: Complex): Complex {
  // (a + bi)(c + di) = (ac - bd) + (ad + bc)i
  return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
}

export function scale(a: Complex, factor: number): Complex {
  return c(a.re * factor, a.im * factor);
}

export function conj(a: Complex): Complex {
  return c(a.re, -a.im);
}

export function abs(a: Complex): number {
  return Math.hypot(a.re, a.im);
}

export function arg(a: Complex): number {
  return Math.atan2(a.im, a.re);
}

export function dist(a: Complex, b: Complex): number {
  return Math.hypot(a.re - b.re, a.im - b.im);
}

export function eq(a: Complex, b: Complex, tol = 0.05): boolean {
  return dist(a, b) <= tol;
}

function fmtScalar(v: number): string {
  const n = cleanNum(v);
  if (Number.isInteger(n)) return String(n);
  return String(Number(n.toFixed(2)));
}

export function formatComplex(z: Complex): string {
  const re = cleanNum(z.re);
  const im = cleanNum(z.im);

  if (re === 0 && im === 0) return '0';
  if (im === 0) return fmtScalar(re);

  const absIm = Math.abs(im);
  const imStr = absIm === 1 ? 'i' : `${fmtScalar(absIm)}i`;

  if (re === 0) {
    return im < 0 ? `-${imStr}` : imStr;
  }

  const sign = im < 0 ? ' - ' : ' + ';
  return `${fmtScalar(re)}${sign}${imStr}`;
}

export function formatPolar(z: Complex): string {
  const r = abs(z);
  let deg = Math.round((arg(z) * 180) / Math.PI);
  if (deg < 0) deg += 360;
  return `|z|=${r.toFixed(2)}  ∠${deg}°`;
}
