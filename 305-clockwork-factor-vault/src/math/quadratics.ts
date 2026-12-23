import type { AreaGridAnalysis, FactorAnalysis, QuadraticLevel } from '../types';

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0 ? 1 : x;
}

export function gcd3(a: number, b: number, c: number): number {
  return gcd(gcd(a, b), c);
}

export function formatSignedTerm(value: number, variable = '', isFirst = false): string {
  if (value === 0) {
    return isFirst ? '0' : '+ 0';
  }
  const absVal = Math.abs(value);
  const mag = variable ? (absVal === 1 ? variable : `${absVal}${variable}`) : `${absVal}`;
  if (isFirst) {
    return value < 0 ? `−${mag}` : mag;
  }
  return value < 0 ? `− ${mag}` : `+ ${mag}`;
}

export function formatCompactTerm(value: number, variable = ''): string {
  if (value === 0) return '0';
  const absVal = Math.abs(value);
  const mag = variable ? (absVal === 1 ? variable : `${absVal}${variable}`) : `${absVal}`;
  return value < 0 ? `−${mag}` : mag;
}

export function formatHeaderConst(value: number): string {
  if (value === 0) return '+ 0';
  return value < 0 ? `− ${Math.abs(value)}` : `+ ${value}`;
}

export function formatPolynomial(a: number, b: number, c: number): string {
  const parts: string[] = [];
  if (a !== 0) {
    parts.push(formatSignedTerm(a, 'x²', true));
  }
  if (b !== 0) {
    parts.push(formatSignedTerm(b, 'x', parts.length === 0));
  }
  if (c !== 0 || parts.length === 0) {
    parts.push(formatSignedTerm(c, '', parts.length === 0));
  }
  return parts.join(' ');
}

export function formatBinomial(coeffX: number, constant: number): string {
  const xPart = coeffX === 1 ? 'x' : coeffX === -1 ? '−x' : `${coeffX}x`;
  if (constant === 0) return `(${xPart})`;
  const cPart = constant < 0 ? `− ${Math.abs(constant)}` : `+ ${constant}`;
  return `(${xPart} ${cPart})`;
}

export const CURATED_LEVELS: QuadraticLevel[] = [
  {
    id: 1,
    title: 'Vault I · Brass Primer',
    subtitle: 'x² + bx + c  •  +/+ Signs',
    A: 1,
    B: 7,
    C: 12,
    hint: 'Find two positive integers that multiply to 12 and add to 7.',
  },
  {
    id: 2,
    title: 'Vault II · Twin Negatives',
    subtitle: 'x² + bx + c  •  −/− Signs',
    A: 1,
    B: -8,
    C: 15,
    hint: 'A positive product (+15) with a negative sum (−8) means both signs are negative.',
  },
  {
    id: 3,
    title: 'Vault III · Crossed Polarity',
    subtitle: 'x² + bx + c  •  +/− Signs',
    A: 1,
    B: 2,
    C: -15,
    hint: 'A negative product (−15) needs one + and one − factor; the larger factor is positive.',
  },
  {
    id: 4,
    title: 'Vault IV · Counterweight',
    subtitle: 'x² + bx + c  •  +/− Signs',
    A: 1,
    B: -3,
    C: -18,
    hint: 'Multiply to −18 and add to −3. Make the larger-magnitude factor negative.',
  },
  {
    id: 5,
    title: 'Vault V · Geared Leading Term',
    subtitle: 'ax² + bx + c  •  a > 1',
    A: 2,
    B: 7,
    C: 3,
    hint: 'Target product is a·c = 2·3 = 6 and target sum is b = 7.',
  },
  {
    id: 6,
    title: 'Vault VI · Split Tension',
    subtitle: 'ax² + bx + c  •  a > 1, +/−',
    A: 3,
    B: -7,
    C: -6,
    hint: 'Target product is a·c = 3·(−6) = −18 and target sum is b = −7.',
  },
  {
    id: 7,
    title: 'Vault VII · Common Factor Lock',
    subtitle: 'Pull Out GCF First  •  g(x² + bx + c)',
    A: 2,
    B: 10,
    C: 12,
    hint: 'All three terms share a GCF of 2! Pull the GCF lever to 2 first, then factor x² + 5x + 6.',
  },
  {
    id: 8,
    title: 'Vault VIII · Master Clockwork',
    subtitle: 'Pull Out GCF First  •  g(ax² + bx + c)',
    A: 6,
    B: 15,
    C: -9,
    hint: 'Pull out the GCF of 3 first to get 3(2x² + 5x − 3), then match product a·c = −6 and sum b = 5.',
  },
];

/** Deterministic procedural generator for Endless Master Vaults after Vault VIII */
export function generateProceduralLevel(vaultIndex: number): QuadraticLevel {
  let seed = (vaultIndex * 2654435761) >>> 0;
  const rand = (): number => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

  const useGcf = vaultIndex % 2 === 0;
  const g = useGcf ? pick([2, 3, 4]) : 1;
  const p = pick([1, 2, 3]);
  const r = p === 1 ? pick([1, 2]) : 1;
  const signs = pick([
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ]);
  const qMag = pick([1, 2, 3, 4, 5]);
  const sMag = pick([1, 2, 3, 4, 5, 6]);
  let q = signs[0] * qMag;
  let s = signs[1] * sMag;

  // Ensure (px + q) and (rx + s) don't introduce an accidental extra common factor
  if (gcd(p, q) > 1) q = signs[0] * 1;
  if (gcd(r, s) > 1) s = signs[1] * 1;

  const a = p * r;
  const b = p * s + r * q;
  const c = q * s;

  const A = g * a;
  const B = g * b;
  const C = g * c;

  return {
    id: vaultIndex + 1,
    title: `Vault ${vaultIndex + 1} · Endless Master`,
    subtitle: g > 1 ? `GCF + ${a > 1 ? 'ax² + bx + c' : 'x² + bx + c'}` : `${a > 1 ? 'ax² + bx + c' : 'x² + bx + c'}`,
    A,
    B,
    C,
    hint:
      g > 1
        ? `Pull out the leading GCF of ${g} first, then match a·c = ${a * c} and b = ${b}.`
        : `Find two factors whose product is a·c = ${a * c} and sum is b = ${b}.`,
  };
}

export function getLevel(levelIndex: number): QuadraticLevel {
  if (levelIndex < CURATED_LEVELS.length) {
    return CURATED_LEVELS[levelIndex];
  }
  return generateProceduralLevel(levelIndex);
}

export function analyzeVault(
  level: QuadraticLevel,
  gcf: number,
  f1: number,
  f2: number
): FactorAnalysis {
  const trueGcf = gcd3(level.A, level.B, level.C);
  const safeGcf = Math.max(1, Math.round(gcf));
  const gcfDividesAll =
    level.A % safeGcf === 0 && level.B % safeGcf === 0 && level.C % safeGcf === 0;
  const gcfComplete = safeGcf === trueGcf;

  const reducedA = gcfDividesAll ? level.A / safeGcf : level.A;
  const reducedB = gcfDividesAll ? level.B / safeGcf : level.B;
  const reducedC = gcfDividesAll ? level.C / safeGcf : level.C;

  const targetProduct = reducedA * reducedC;
  const targetSum = reducedB;
  const currentProduct = f1 * f2;
  const currentSum = f1 + f2;

  const productMatches = currentProduct === targetProduct;
  const sumMatches = currentSum === targetSum;
  const isCompleteSolution = gcfComplete && productMatches && sumMatches;

  // Build 2x2 Area-Grid (Box Method)
  // For reduced ax^2 + bx + c and dialed factors f1, f2:
  // Top-left is a*x^2, top-right is f1*x, bottom-left is f2*x, bottom-right is (f1*f2)/a
  const p = f1 === 0 ? reducedA : gcd(reducedA, Math.abs(f1));
  const r = reducedA / p;
  const qVal = f1 / p; // always integer since p = gcd(reducedA, |f1|)
  const sExact = f2 % r === 0;
  const sVal = f2 / r;

  const brExact = currentProduct % reducedA === 0;
  const brNum = currentProduct / reducedA;
  const brText = brExact ? formatCompactTerm(brNum) : `${currentProduct}/${reducedA}`;

  const topHeaders: [string, string] = [
    formatCompactTerm(r, 'x'),
    formatHeaderConst(qVal),
  ];
  const leftHeaders: [string, string] = [
    formatCompactTerm(p, 'x'),
    sExact ? formatHeaderConst(sVal) : `${f2 < 0 ? '−' : '+'} ${Math.abs(f2)}/${r}`,
  ];

  const tlOk = true;
  const brOk = brExact && brNum === reducedC;
  const linearOk = currentSum === reducedB;
  const trOk = productMatches && linearOk;
  const blOk = productMatches && linearOk;
  const gridMatchesReduced = brOk && linearOk;

  const sumText = brExact
    ? formatPolynomial(reducedA, currentSum, brNum)
    : `${formatSignedTerm(reducedA, 'x²', true)} ${formatSignedTerm(currentSum, 'x', false)} ${brNum < 0 ? '−' : '+'} ${Math.abs(currentProduct)}/${reducedA}`;

  const gcfPrefix = safeGcf > 1 && gcfDividesAll ? `${safeGcf}` : '';
  let factoredDisplay: string;
  if (sExact) {
    factoredDisplay = `${gcfPrefix}${formatBinomial(p, sVal)}${formatBinomial(r, qVal)}`;
  } else {
    factoredDisplay = `${gcfPrefix}(${formatCompactTerm(p, 'x')} ${leftHeaders[1]})(${formatCompactTerm(r, 'x')} ${topHeaders[1]})`;
  }

  const areaGrid: AreaGridAnalysis = {
    topHeaders,
    leftHeaders,
    tl: formatCompactTerm(reducedA, 'x²'),
    tr: formatCompactTerm(f1, 'x'),
    bl: formatCompactTerm(f2, 'x'),
    br: brText,
    tlOk,
    trOk,
    blOk,
    brOk,
    sumText,
    gridMatchesReduced,
    factoredDisplay,
  };

  return {
    trueGcf,
    gcfDividesAll,
    gcfComplete,
    reducedA,
    reducedB,
    reducedC,
    targetProduct,
    targetSum,
    currentProduct,
    currentSum,
    productMatches,
    sumMatches,
    isCompleteSolution,
    areaGrid,
  };
}
