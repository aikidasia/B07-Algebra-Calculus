import { Radicand, RadicalExpr, SideRole, TriangleKind, TriangleProblem } from '../types';

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function simplifyRadical(expr: RadicalExpr): RadicalExpr {
  const num = Math.max(0, Math.round(expr.num));
  const den = Math.max(1, Math.round(expr.den));
  if (num === 0) {
    return { num: 0, rad: 1, den: 1 };
  }
  const g = gcd(num, den);
  return {
    num: num / g,
    rad: expr.rad,
    den: den / g,
  };
}

export function evalRadical(expr: RadicalExpr): number {
  return (expr.num * Math.sqrt(expr.rad)) / expr.den;
}

export function areRadicalsExactEqual(a: RadicalExpr, b: RadicalExpr): boolean {
  const sa = simplifyRadical(a);
  const sb = simplifyRadical(b);
  return sa.num === sb.num && sa.rad === sb.rad && sa.den === sb.den;
}

export function formatRadicalText(expr: RadicalExpr): string {
  const s = simplifyRadical(expr);
  if (s.num === 0) return '0';
  let top = '';
  if (s.rad === 1) {
    top = String(s.num);
  } else {
    top = s.num === 1 ? `√${s.rad}` : `${s.num}√${s.rad}`;
  }
  if (s.den === 1) return top;
  return `${top} / ${s.den}`;
}

export function formatRawDraftText(
  numStr: string,
  rad: Radicand,
  useDen: boolean,
  denStr: string
): string {
  const hasNum = numStr.length > 0;
  let top = '';
  if (rad === 1) {
    top = hasNum ? numStr : '';
  } else {
    top = hasNum ? `${numStr}√${rad}` : `√${rad}`;
  }
  if (!top) return '';
  if (!useDen) return top;
  return `${top} / ${denStr || '?'}`;
}

/** Multiply a RadicalExpr by √m (where m is 2 or 3) */
function mulSqrt(expr: RadicalExpr, m: 2 | 3): RadicalExpr {
  if (expr.rad === m) {
    return simplifyRadical({ num: expr.num * m, rad: 1, den: expr.den });
  }
  if (expr.rad === 1) {
    return simplifyRadical({ num: expr.num, rad: m, den: expr.den });
  }
  // Shouldn't happen in 45-45-90 or 30-60-90 problems
  return simplifyRadical(expr);
}

/** Divide a RadicalExpr by √m (rationalizing denominator automatically!) */
function divSqrt(expr: RadicalExpr, m: 2 | 3): RadicalExpr {
  if (expr.rad === m) {
    return simplifyRadical({ num: expr.num, rad: 1, den: expr.den });
  }
  if (expr.rad === 1) {
    // num / (den * √m) = (num * √m) / (den * m)
    return simplifyRadical({ num: expr.num, rad: m, den: expr.den * m });
  }
  return simplifyRadical(expr);
}

function mulInt(expr: RadicalExpr, k: number): RadicalExpr {
  return simplifyRadical({ num: expr.num * k, rad: expr.rad, den: expr.den });
}

function divInt(expr: RadicalExpr, k: number): RadicalExpr {
  return simplifyRadical({ num: expr.num, rad: expr.rad, den: expr.den * k });
}

export function solveSpecialRightTriangle(
  kind: TriangleKind,
  givenSide: SideRole,
  targetSide: SideRole,
  given: RadicalExpr
): RadicalExpr {
  const g = simplifyRadical(given);
  if (givenSide === targetSide) return g;

  if (kind === '45-45-90') {
    if (givenSide !== 'hyp' && targetSide !== 'hyp') {
      return g; // leg to other leg is 1:1
    }
    if (givenSide !== 'hyp' && targetSide === 'hyp') {
      return mulSqrt(g, 2); // leg -> hyp = leg * √2
    }
    // hyp -> leg = hyp / √2
    return divSqrt(g, 2);
  }

  // 30-60-90: legA = short (1), legB = long (√3), hyp = 2
  // First compute short leg (legA)
  let shortLeg: RadicalExpr;
  if (givenSide === 'legA') {
    shortLeg = g;
  } else if (givenSide === 'hyp') {
    shortLeg = divInt(g, 2);
  } else {
    // givenSide === 'legB' -> short = long / √3
    shortLeg = divSqrt(g, 3);
  }

  if (targetSide === 'legA') return shortLeg;
  if (targetSide === 'legB') return mulSqrt(shortLeg, 3);
  return mulInt(shortLeg, 2);
}

function sideDisplayName(kind: TriangleKind, side: SideRole): string {
  if (side === 'hyp') return 'hypotenuse';
  if (kind === '45-45-90') return 'leg';
  return side === 'legA' ? 'short leg (opp 30°)' : 'long leg (opp 60°)';
}

interface ProblemTemplate {
  kind: TriangleKind;
  givenSide: SideRole;
  targetSide: SideRole;
  given: RadicalExpr;
}

/** Curated, pedagogically scaffolded problem pools for each of the 4 dome tiers */
const TIER_POOLS: ProblemTemplate[][] = [
  // Tier 0: Base Ring (6 panels) — Integer-to-radical & clean integer ratios
  [
    { kind: '45-45-90', givenSide: 'legA', targetSide: 'hyp', given: { num: 4, rad: 1, den: 1 } },
    { kind: '30-60-90', givenSide: 'legA', targetSide: 'hyp', given: { num: 5, rad: 1, den: 1 } },
    { kind: '30-60-90', givenSide: 'legA', targetSide: 'legB', given: { num: 3, rad: 1, den: 1 } },
    { kind: '45-45-90', givenSide: 'legB', targetSide: 'hyp', given: { num: 7, rad: 1, den: 1 } },
    { kind: '30-60-90', givenSide: 'hyp', targetSide: 'legA', given: { num: 12, rad: 1, den: 1 } },
    { kind: '30-60-90', givenSide: 'hyp', targetSide: 'legB', given: { num: 10, rad: 1, den: 1 } },
    { kind: '45-45-90', givenSide: 'legA', targetSide: 'hyp', given: { num: 6, rad: 1, den: 1 } },
    { kind: '30-60-90', givenSide: 'legA', targetSide: 'legB', given: { num: 8, rad: 1, den: 1 } },
  ],
  // Tier 1: Mid Truss (6 panels) — Radical-to-integer & scaled radical legs
  [
    { kind: '45-45-90', givenSide: 'hyp', targetSide: 'legA', given: { num: 6, rad: 2, den: 1 } },
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'legA', given: { num: 5, rad: 3, den: 1 } },
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'hyp', given: { num: 4, rad: 3, den: 1 } },
    { kind: '45-45-90', givenSide: 'legA', targetSide: 'hyp', given: { num: 3, rad: 2, den: 1 } },
    { kind: '30-60-90', givenSide: 'legA', targetSide: 'legB', given: { num: 2, rad: 3, den: 1 } },
    { kind: '45-45-90', givenSide: 'hyp', targetSide: 'legB', given: { num: 9, rad: 2, den: 1 } },
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'hyp', given: { num: 7, rad: 3, den: 1 } },
    { kind: '45-45-90', givenSide: 'legB', targetSide: 'hyp', given: { num: 5, rad: 2, den: 1 } },
  ],
  // Tier 2: Upper Crown (5 panels) — Rationalizing denominators (clean integer results with radicals)
  [
    { kind: '45-45-90', givenSide: 'hyp', targetSide: 'legA', given: { num: 6, rad: 1, den: 1 } }, // 3√2
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'legA', given: { num: 6, rad: 1, den: 1 } }, // 2√3
    { kind: '45-45-90', givenSide: 'hyp', targetSide: 'legB', given: { num: 10, rad: 1, den: 1 } }, // 5√2
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'hyp', given: { num: 9, rad: 1, den: 1 } }, // 6√3
    { kind: '45-45-90', givenSide: 'hyp', targetSide: 'legA', given: { num: 8, rad: 1, den: 1 } }, // 4√2
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'legA', given: { num: 12, rad: 1, den: 1 } }, // 4√3
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'hyp', given: { num: 6, rad: 1, den: 1 } }, // 4√3
  ],
  // Tier 3: Apex Lantern (3 panels) — Master rationalizing with exact fractions
  [
    { kind: '45-45-90', givenSide: 'hyp', targetSide: 'legA', given: { num: 5, rad: 1, den: 1 } }, // 5√2 / 2
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'legA', given: { num: 4, rad: 1, den: 1 } }, // 4√3 / 3
    { kind: '30-60-90', givenSide: 'hyp', targetSide: 'legB', given: { num: 7, rad: 1, den: 1 } }, // 7√3 / 2
    { kind: '45-45-90', givenSide: 'hyp', targetSide: 'legB', given: { num: 7, rad: 1, den: 1 } }, // 7√2 / 2
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'hyp', given: { num: 5, rad: 1, den: 1 } }, // 10√3 / 3
    { kind: '30-60-90', givenSide: 'legB', targetSide: 'legA', given: { num: 8, rad: 1, den: 1 } }, // 8√3 / 3
  ],
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateProblemsForTier(
  tierIndex: number,
  count: number,
  seed: number
): TriangleProblem[] {
  const pool = [...TIER_POOLS[Math.min(tierIndex, TIER_POOLS.length - 1)]];
  const rand = mulberry32(seed + tierIndex * 997);

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const results: TriangleProblem[] = [];
  for (let i = 0; i < count; i++) {
    const tpl = pool[i % pool.length];
    const answerExpr = solveSpecialRightTriangle(
      tpl.kind,
      tpl.givenSide,
      tpl.targetSide,
      tpl.given
    );
    const targetName = sideDisplayName(tpl.kind, tpl.targetSide);
    results.push({
      id: `t${tierIndex}_p${i}_${seed}`,
      tierIndex,
      kind: tpl.kind,
      givenSide: tpl.givenSide,
      targetSide: tpl.targetSide,
      givenExpr: simplifyRadical(tpl.given),
      answerExpr,
      promptText: `Find exact ${targetName} (?)`,
      flipX: i % 2 === 1,
    });
  }
  return results;
}
