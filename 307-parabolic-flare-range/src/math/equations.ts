import type { QuadraticProblem, RootClassification } from '../types';

let nextProblemId = 1;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Formats y = ax^2 + bx + c cleanly for Algebra 1 display.
 */
export function formatEquation(a: number, b: number, c: number): string {
  const parts: string[] = [];

  // ax^2 term
  if (a === 1) parts.push('x²');
  else if (a === -1) parts.push('-x²');
  else parts.push(`${a}x²`);

  // bx term
  if (b !== 0) {
    const sign = b > 0 ? ' + ' : ' − ';
    const absB = Math.abs(b);
    parts.push(`${sign}${absB === 1 ? '' : absB}x`);
  }

  // c term
  if (c !== 0) {
    const sign = c > 0 ? ' + ' : ' − ';
    parts.push(`${sign}${Math.abs(c)}`);
  }

  return `y = ${parts.join('')}`;
}

export function formatDiscriminantBreakdown(p: QuadraticProblem): string {
  const bStr = p.b < 0 ? `(${p.b})` : `${p.b}`;
  const bSq = p.b * p.b;
  const fourAC = 4 * p.a * p.c;
  const op = fourAC < 0 ? '+' : '−';
  const abs4ac = Math.abs(fourAC);
  let rootSummary = '0 real roots (No water impact)';
  if (p.classification === 'two') {
    rootSummary = `2 roots: x = ${p.roots[0]}, ${p.roots[1]}`;
  } else if (p.classification === 'one') {
    rootSummary = `1 double root: x = ${p.roots[0]}`;
  }
  return `Δ = ${bStr}² − 4(${p.a})(${p.c}) = ${bSq} ${op} ${abs4ac} = ${p.discriminant} → ${rootSummary}`;
}

/**
 * Generates an Algebra 1-friendly diagnostic tip when a player misses.
 */
export function buildDiagnosticTip(
  p: QuadraticProblem,
  playerClass: RootClassification | null,
  playerRoots: number[],
  timedOut: boolean
): string {
  if (timedOut && !playerClass) {
    return 'Fuse burned out! Classify Δ = b² − 4ac first, then lock in your buoy coordinates.';
  }

  if (playerClass !== p.classification) {
    if (p.a * p.c < 0) {
      return `Watch the sign of −4ac! Since a(${p.a})·c(${p.c}) is negative, −4ac adds +${Math.abs(4 * p.a * p.c)} to b².`;
    }
    if (p.discriminant === 0) {
      return `Here b² (${p.b * p.b}) equals 4ac (${4 * p.a * p.c}), so Δ = 0 — the flare skims the horizon once!`;
    }
    if (p.discriminant < 0) {
      return `Since 4ac (${4 * p.a * p.c}) > b² (${p.b * p.b}), Δ is negative — no real roots!`;
    }
    return `Check Δ = b² − 4ac carefully: (${p.b})² − 4(${p.a})(${p.c}) = ${p.discriminant}.`;
  }

  // Classification matched, so roots were off
  const negatedRoots = p.roots.map((r) => -r).sort((a, b) => a - b);
  const sortedPlayer = [...playerRoots].sort((a, b) => a - b);
  if (
    sortedPlayer.length === negatedRoots.length &&
    sortedPlayer.every((v, i) => v === negatedRoots[i])
  ) {
    return `Sign flip on −b! Remember the formula uses −b = ${-p.b}, not b = ${p.b}.`;
  }

  if (Math.abs(p.a) > 1) {
    return `Don't forget to divide by 2a = ${2 * p.a} in the Quadratic Formula!`;
  }

  return `Use x = (${-p.b} ± √${p.discriminant}) / (${2 * p.a}) to pinpoint the exact horizon markers.`;
}

/**
 * Generates a clean Algebra 1 quadratic problem scaled to the current wave.
 * All real roots are exact integers in [-9, 9] so horizon markers match precisely.
 */
export function generateProblem(wave: number, roundIndex: number): QuadraticProblem {
  // Ensure good mix of all 3 discriminant cases (especially in Wave 1)
  const cases: RootClassification[] = ['two', 'two', 'one', 'zero', 'two'];
  let targetClass: RootClassification;
  if (roundIndex === 0) {
    targetClass = 'two'; // First round is always a gratifying 2-root arc
  } else if (roundIndex === 1) {
    targetClass = pick(['one', 'zero']);
  } else {
    targetClass = pick(cases);
  }

  const maxRoot = wave === 1 ? 6 : 8;
  const allowedA = wave >= 3 ? [-2, -1, 1, 2] : [-1, 1];
  const a = pick(allowedA);

  let b = 0;
  let c = 0;
  let roots: number[] = [];

  if (targetClass === 'two') {
    let r1 = randInt(-maxRoot, maxRoot);
    let r2 = randInt(-maxRoot, maxRoot);
    let guard = 0;
    while (
      (r1 === r2 || Math.abs(r1 - r2) < 2 || Math.abs(r1 - r2) > 10) &&
      guard < 40
    ) {
      r1 = randInt(-maxRoot, maxRoot);
      r2 = randInt(-maxRoot, maxRoot);
      guard++;
    }
    if (r1 === r2) r2 = r1 > 0 ? r1 - 2 : r1 + 2;
    roots = [r1, r2].sort((u, v) => u - v);
    // y = a(x - r1)(x - r2) = ax^2 - a(r1 + r2)x + a*r1*r2
    b = -a * (roots[0] + roots[1]);
    c = a * roots[0] * roots[1];
  } else if (targetClass === 'one') {
    // Encourage non-zero vertex on Wave 2+
    let r = randInt(-maxRoot + 1, maxRoot - 1);
    if (wave >= 2 && r === 0) r = pick([-3, -2, 2, 3]);
    roots = [r];
    // y = a(x - r)^2 = ax^2 - 2arx + ar^2
    b = -2 * a * r;
    c = a * r * r;
  } else {
    // 0 real roots: y = a(x - h)^2 + k where sign(k) === sign(a)
    const h = randInt(-5, 5);
    const kMag = randInt(1, wave === 1 ? 4 : 6);
    const k = a > 0 ? kMag : -kMag;
    b = -2 * a * h;
    c = a * h * h + k;
    roots = [];
  }

  const discriminant = b * b - 4 * a * c;
  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX * vertexX + b * vertexX + c;
  const tidalDrift = wave === 1 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.4 + 0.15 * Math.min(wave, 5));

  return {
    id: nextProblemId++,
    a,
    b,
    c,
    discriminant,
    classification: targetClass,
    roots,
    vertexX,
    vertexY,
    equationText: formatEquation(a, b, c),
    wave,
    tidalDrift,
  };
}
