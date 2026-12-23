import { Problem, ProblemType, Term, TermKind, TileOption } from './types';

export function getTermKind(term: Term): TermKind {
  if (term.coeff === 0) return 'zero';
  if (term.degree === 2) return 'x2';
  if (term.degree === 1) return 'x';
  return 'const';
}

export function termsEqual(a: Term, b: Term): boolean {
  if (a.coeff === 0 && b.coeff === 0) return true;
  return a.coeff === b.coeff && a.degree === b.degree;
}

export function multiplyTerms(a: Term, b: Term): Term {
  const coeff = a.coeff * b.coeff;
  const degree = Math.min(2, a.degree + b.degree) as 0 | 1 | 2;
  return { coeff, degree };
}

export function formatTerm(term: Term, showLeadingPlus = false): string {
  const { coeff, degree } = term;
  if (coeff === 0) return '0';
  const sign = coeff < 0 ? '-' : showLeadingPlus ? '+' : '';
  const abs = Math.abs(coeff);
  if (degree === 0) return `${sign}${abs}`;
  const varPart = degree === 2 ? 'x²' : 'x';
  if (abs === 1) return `${sign}${varPart}`;
  return `${sign}${abs}${varPart}`;
}

export function formatBinomial(t0: Term, t1: Term): string {
  const first = formatTerm(t0, false);
  const sign = t1.coeff < 0 ? ' - ' : ' + ';
  const second = formatTerm({ coeff: Math.abs(t1.coeff), degree: t1.degree }, false);
  return `(${first}${sign}${second})`;
}

export function formatFinalPolynomial(x2: Term, mid: Term, constant: Term): string {
  const parts: string[] = [];
  if (x2.coeff !== 0) {
    parts.push(formatTerm(x2, false));
  }
  if (mid.coeff !== 0) {
    const sign = mid.coeff < 0 ? ' - ' : ' + ';
    parts.push(`${sign}${formatTerm({ coeff: Math.abs(mid.coeff), degree: 1 }, false)}`);
  }
  if (constant.coeff !== 0) {
    const sign = constant.coeff < 0 ? ' - ' : ' + ';
    parts.push(`${sign}${Math.abs(constant.coeff)}`);
  }
  return parts.join('') || '0';
}

function makeProblem(
  id: string,
  tier: number,
  type: ProblemType,
  a1: number,
  b1: number,
  a2: number,
  b2: number,
): Problem {
  const topTerms: [Term, Term] = [
    { coeff: a1, degree: 1 },
    { coeff: b1, degree: 0 },
  ];
  const leftTerms: [Term, Term] = [
    { coeff: a2, degree: 1 },
    { coeff: b2, degree: 0 },
  ];
  const c00 = multiplyTerms(leftTerms[0], topTerms[0]);
  const c01 = multiplyTerms(leftTerms[0], topTerms[1]);
  const c10 = multiplyTerms(leftTerms[1], topTerms[0]);
  const c11 = multiplyTerms(leftTerms[1], topTerms[1]);
  const mergedMiddle: Term = { coeff: c01.coeff + c10.coeff, degree: 1 };

  const isPerfectSquare = a1 === a2 && b1 === b2;
  const expression = isPerfectSquare
    ? `${formatBinomial(topTerms[0], topTerms[1])}²`
    : `${formatBinomial(topTerms[0], topTerms[1])}${formatBinomial(leftTerms[0], leftTerms[1])}`;

  const badgeMap: Record<ProblemType, string> = {
    standard: 'STANDARD FOIL',
    leading_coeff: 'HIGH-OUTPUT FOIL',
    diff_squares: 'DIFFERENCE OF SQUARES',
    perfect_square: 'PERFECT SQUARE',
  };

  const hintMap: Record<ProblemType, string> = {
    standard: 'Multiply each row & column header into its solar cell.',
    leading_coeff: 'Multiply both coefficients and powers of x carefully.',
    diff_squares: 'Watch the opposite diagonal x-terms phase-cancel to 0!',
    perfect_square: 'Do not forget the 2ab middle cross-terms when squaring!',
  };

  return {
    id,
    tier,
    type,
    badge: badgeMap[type],
    topTerms,
    leftTerms,
    cells: [c00, c01, c10, c11],
    mergedMiddle,
    expression,
    hint: hintMap[type],
  };
}

export const CURATED_PROBLEMS: Problem[] = [
  // Tier 1: Standard Monic FOIL
  makeProblem('r1', 1, 'standard', 1, 3, 1, 4),          // (x + 3)(x + 4)
  makeProblem('r2', 1, 'standard', 1, 5, 1, -2),         // (x + 5)(x - 2)
  // Tier 2: Leading Coefficients > 1
  makeProblem('r3', 2, 'leading_coeff', 2, -3, 1, 5),    // (2x - 3)(x + 5)
  makeProblem('r4', 2, 'leading_coeff', 3, 2, 2, -1),    // (3x + 2)(2x - 1)
  // Tier 3: Difference of Squares
  makeProblem('r5', 3, 'diff_squares', 1, 6, 1, -6),     // (x + 6)(x - 6)
  makeProblem('r6', 3, 'diff_squares', 2, -5, 2, 5),     // (2x - 5)(2x + 5)
  // Tier 4: Perfect Squares
  makeProblem('r7', 4, 'perfect_square', 1, 4, 1, 4),    // (x + 4)²
  makeProblem('r8', 4, 'perfect_square', 3, 4, 3, 4),    // (3x + 4)²
  // Tier 5: Master Fabrication
  makeProblem('r9', 5, 'perfect_square', 2, -5, 2, -5),  // (2x - 5)²
  makeProblem('r10', 5, 'leading_coeff', 3, -4, 2, 5),   // (3x - 4)(2x + 5)
];

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function generateEndlessProblem(roundIndex: number): Problem {
  const s = (roundIndex + 1) * 7919;
  const mod = roundIndex % 4;
  const a1 = 1 + (s % 4);
  const b1Mag = 2 + ((s >> 3) % 6);
  const b1 = ((s >> 6) % 2 === 0 ? 1 : -1) * b1Mag;

  if (mod === 0) {
    return makeProblem(`e_${roundIndex}`, 5, 'perfect_square', a1, b1, a1, b1);
  }
  if (mod === 1) {
    return makeProblem(`e_${roundIndex}`, 5, 'diff_squares', a1, b1, a1, -b1);
  }
  const a2 = 1 + ((s >> 4) % 3);
  const b2Mag = 2 + ((s >> 7) % 6);
  const b2 = ((s >> 9) % 2 === 0 ? 1 : -1) * b2Mag;
  return makeProblem(`e_${roundIndex}`, 5, 'leading_coeff', a1, b1, a2, b2);
}

export function getProblemForRound(roundIndex: number): Problem {
  if (roundIndex < CURATED_PROBLEMS.length) {
    return CURATED_PROBLEMS[roundIndex];
  }
  return generateEndlessProblem(roundIndex);
}

/**
 * Generates 6 tray tiles for Phase A (2x2 grid population):
 * The 4 exact cell answers + 2 plausible distractors (sign flips, wrong degree, or sum instead of product).
 */
export function buildGridTrayOptions(problem: Problem, seedOffset = 1): TileOption[] {
  const options: TileOption[] = problem.cells.map((term, idx) => ({
    id: `ans_${idx}`,
    term: { ...term },
    label: formatTerm(term, false),
    kind: getTermKind(term),
    used: false,
  }));

  const [c00, c01, c10, c11] = problem.cells;
  const candidateDistractors: Term[] = [
    // Sign-flipped constant (very common Algebra 1 error!)
    { coeff: -c11.coeff, degree: 0 },
    // Added constants instead of multiplied
    { coeff: problem.topTerms[1].coeff + problem.leftTerms[1].coeff, degree: 0 },
    // Forgot x^2 exponent on leading term
    { coeff: c00.coeff, degree: 1 },
    // Sign-flipped diagonal x-term
    { coeff: -c01.coeff, degree: 1 },
    // Sign-flipped other diagonal x-term
    { coeff: -c10.coeff, degree: 1 },
    // Wrong coefficient on x^2 (added instead of multiplied)
    { coeff: problem.topTerms[0].coeff + problem.leftTerms[0].coeff, degree: 2 },
    // Fallback offset constant
    { coeff: c11.coeff + (c11.coeff > 0 ? 2 : -2), degree: 0 },
  ];

  const hasTerm = (t: Term) =>
    t.coeff === 0 || options.some((o) => termsEqual(o.term, t));

  let added = 0;
  for (const cand of candidateDistractors) {
    if (added >= 2) break;
    if (!hasTerm(cand)) {
      options.push({
        id: `dist_${added}`,
        term: { ...cand },
        label: formatTerm(cand, false),
        kind: getTermKind(cand),
        used: false,
      });
      added++;
    }
  }

  return seededShuffle(options, problem.tier * 131 + problem.cells[3].coeff * 17 + seedOffset * 41);
}

/**
 * Generates 4 merge options for Phase B (diagonal like-term merging):
 * - Correct merged x-term (or "0 (CANCEL)" for Difference of Squares)
 * - 3 plausible distractors (including "0 (OMIT)" naive-squaring trap for Perfect Squares!)
 */
export function buildMergeTrayOptions(problem: Problem, seedOffset = 7): TileOption[] {
  const c01 = problem.cells[1];
  const c10 = problem.cells[2];
  const correct = problem.mergedMiddle;

  const options: TileOption[] = [];

  if (correct.coeff === 0) {
    // Difference of squares: correct answer is 0 (CANCEL)
    options.push({
      id: 'merge_correct',
      term: { coeff: 0, degree: 1 },
      label: '0 (CANCEL)',
      kind: 'zero',
      isCancelOption: true,
    });
  } else {
    options.push({
      id: 'merge_correct',
      term: { ...correct },
      label: formatTerm(correct, true),
      kind: 'x',
    });
  }

  // Always include the classic naive-squaring trap "0 (OMIT)" on Perfect Squares!
  if (problem.type === 'perfect_square') {
    options.push({
      id: 'merge_omit_trap',
      term: { coeff: 0, degree: 1 },
      label: '0 (OMIT)',
      kind: 'zero',
      isOmitTrap: true,
    });
  }

  const distractors: Term[] = [];
  if (problem.type === 'diff_squares') {
    const mag = Math.abs(c01.coeff);
    distractors.push(
      { coeff: 2 * mag, degree: 1 },
      { coeff: -2 * mag, degree: 1 },
      { coeff: mag, degree: 1 },
    );
  } else if (problem.type === 'perfect_square') {
    // Single ab instead of 2ab, sign-flipped 2ab, multiplied ab
    distractors.push(
      { coeff: c01.coeff, degree: 1 },
      { coeff: -correct.coeff, degree: 1 },
      { coeff: correct.coeff + (correct.coeff > 0 ? 4 : -4), degree: 1 },
    );
  } else {
    // Standard / leading coeff: subtracted instead of added, sign-flipped, or zero
    const diff = c01.coeff - c10.coeff;
    distractors.push(
      { coeff: -correct.coeff, degree: 1 },
      { coeff: diff !== 0 ? diff : correct.coeff + 2, degree: 1 },
      { coeff: Math.abs(c01.coeff) + Math.abs(c10.coeff), degree: 1 },
      { coeff: -(Math.abs(c01.coeff) + Math.abs(c10.coeff)), degree: 1 },
      { coeff: correct.coeff + 3, degree: 1 },
    );
  }

  const usedCoeffs = new Set<number>(options.map((o) => o.term.coeff));
  let dIdx = 0;
  for (const d of distractors) {
    if (options.length >= 4) break;
    if (d.coeff === 0 || usedCoeffs.has(d.coeff)) continue;
    usedCoeffs.add(d.coeff);
    options.push({
      id: `merge_dist_${dIdx++}`,
      term: { ...d },
      label: formatTerm(d, true),
      kind: 'x',
    });
  }

  // Ensure exactly 4 options even in rare edge cases
  let fallback = 2;
  while (options.length < 4) {
    if (!usedCoeffs.has(fallback)) {
      usedCoeffs.add(fallback);
      options.push({
        id: `merge_fb_${fallback}`,
        term: { coeff: fallback, degree: 1 },
        label: formatTerm({ coeff: fallback, degree: 1 }, true),
        kind: 'x',
      });
    }
    fallback++;
  }

  return seededShuffle(options, problem.tier * 97 + Math.abs(c01.coeff) * 23 + seedOffset * 13);
}
