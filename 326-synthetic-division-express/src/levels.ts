import { LevelConfig, ManifestTerm } from './types';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Yard Check',
    degree: 3,
    coeffs: [1, -4, 5, -2],
    candidates: [-2, -1, 1, 2, 3],
    defaultC: -1,
    gaps: [],
    tip: 'Load all 4 coefficients in order, then set c for (x - c) so Remainder = 0.',
  },
  {
    id: 2,
    name: 'Missing Link',
    degree: 3,
    coeffs: [2, 0, -5, 6],
    candidates: [-3, -2, -1, 1, 2, 3],
    defaultC: 1,
    gaps: [],
    tip: 'Notice x² is missing! Insert a 0-car in the x² slot, and remember (x + 2) uses c = -2.',
  },
  {
    id: 3,
    name: 'Ghost Track',
    degree: 3,
    coeffs: [1, 2, 0, 9],
    candidates: [-3, -1, 1, 3],
    defaultC: 3,
    gaps: [{ col: 2, phase: 'add' }],
    tip: 'Insert a 0-car for the missing x term, and watch for the Junction Gap on column 3!',
  },
  {
    id: 4,
    name: 'Express Junction',
    degree: 3,
    coeffs: [3, 0, -7, -10],
    candidates: [-2, -1, 1, 2, 5],
    defaultC: -1,
    gaps: [{ col: 2, phase: 'multiply' }],
    tip: 'Missing x² term! Patch the multiply Junction Gap quickly and use Turbo for bonus points.',
  },
  {
    id: 5,
    name: 'Quartic Freight',
    degree: 4,
    coeffs: [1, -3, 0, 5, -2],
    candidates: [-2, -1, 1, 2],
    defaultC: -2,
    gaps: [{ col: 3, phase: 'add' }],
    tip: 'Degree-4 quartic manifest! Insert a 0-car for x² and flip the switch if numbers diverge.',
  },
  {
    id: 6,
    name: 'Double Zero-Cars',
    degree: 4,
    coeffs: [1, 0, -1, 0, -12],
    candidates: [-3, -2, -1, 1, 2, 3],
    defaultC: 1,
    gaps: [
      { col: 2, phase: 'add' },
      { col: 3, phase: 'multiply' },
    ],
    tip: 'TWO missing terms (x³ and x)! Insert two 0-cars and patch both Junction Gaps.',
  },
  {
    id: 7,
    name: 'Grand Central Quartic',
    degree: 4,
    coeffs: [2, -1, 0, -2, -5],
    candidates: [-5, -1, 1, 5],
    defaultC: 1,
    gaps: [
      { col: 2, phase: 'multiply' },
      { col: 3, phase: 'add' },
    ],
    tip: 'Final quartic express! Watch the missing x² term and test negative candidates.',
  },
];

const SUPERSCRIPTS: Record<number, string> = {
  2: '²',
  3: '³',
  4: '⁴',
  5: '⁵',
};

export function degreeLabel(deg: number): string {
  if (deg === 0) return '1';
  if (deg === 1) return 'x';
  return `x${SUPERSCRIPTS[deg] ?? '^' + deg}`;
}

export function formatFactor(c: number): string {
  if (c === 0) return 'x';
  if (c > 0) return `(x - ${c})`;
  return `(x + ${Math.abs(c)})`;
}

export function formatPolynomial(coeffs: number[]): string {
  const deg = coeffs.length - 1;
  const parts: string[] = [];
  for (let i = 0; i < coeffs.length; i++) {
    const a = coeffs[i];
    const p = deg - i;
    if (a === 0) continue;
    const absA = Math.abs(a);
    const sign = a < 0 ? '-' : '+';
    let termBody = '';
    if (p === 0) {
      termBody = `${absA}`;
    } else if (p === 1) {
      termBody = absA === 1 ? 'x' : `${absA}x`;
    } else {
      const sup = SUPERSCRIPTS[p] ?? `^${p}`;
      termBody = absA === 1 ? `x${sup}` : `${absA}x${sup}`;
    }
    if (parts.length === 0) {
      parts.push(a < 0 ? `-${termBody}` : termBody);
    } else {
      parts.push(`${sign} ${termBody}`);
    }
  }
  return parts.length > 0 ? parts.join(' ') : '0';
}

export function getNonZeroTerms(level: LevelConfig): ManifestTerm[] {
  const terms: ManifestTerm[] = [];
  for (let i = 0; i < level.coeffs.length; i++) {
    const coeff = level.coeffs[i];
    if (coeff !== 0) {
      terms.push({ coeff, degree: level.degree - i });
    }
  }
  return terms;
}

export function evaluateSyntheticDivision(
  coeffs: number[],
  c: number
): { middle: (number | null)[]; bottom: number[]; remainder: number; quotient: number[] } {
  const n = coeffs.length;
  const middle: (number | null)[] = new Array(n).fill(null);
  const bottom: number[] = new Array(n).fill(0);
  bottom[0] = coeffs[0];
  for (let col = 1; col < n; col++) {
    const prod = bottom[col - 1] * c;
    middle[col] = prod;
    bottom[col] = coeffs[col] + prod;
  }
  return {
    middle,
    bottom,
    remainder: bottom[n - 1],
    quotient: bottom.slice(0, n - 1),
  };
}

export function buildGapOptions(correct: number): number[] {
  const set = new Set<number>([correct]);
  const offsets = [1, -1, 2, -2, 3, -3, 4, -4, -correct * 2 || 5];
  let idx = 0;
  while (set.size < 4 && idx < offsets.length) {
    const candidate = correct + offsets[idx];
    if (!set.has(candidate)) {
      set.add(candidate);
    }
    idx++;
  }
  // Deterministic-feeling shuffle that varies with correct value
  const arr = Array.from(set);
  arr.sort((a, b) => a - b);
  return arr;
}
