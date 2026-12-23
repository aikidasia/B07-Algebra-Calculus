import type { SequenceKind, SequencePuzzle } from './types';

function roundClean(val: number): number {
  return Math.round(val * 10000) / 10000;
}

export function evaluateTerm(kind: SequenceKind, a1: number, step: number, n: number): number {
  if (kind === 'arithmetic') {
    return roundClean(a1 + (n - 1) * step);
  }
  return roundClean(a1 * Math.pow(step, n - 1));
}

export function formatNum(val: number): string {
  if (!Number.isFinite(val)) return '∞';
  const clean = roundClean(val);
  if (Math.abs(clean) >= 1_000_000) {
    return clean.toExponential(2);
  }
  if (Math.abs(clean - Math.round(clean)) < 1e-6) {
    return String(Math.round(clean));
  }
  // Clean fraction labels for common ratios
  if (Math.abs(clean - 0.5) < 1e-6) return '0.5';
  if (Math.abs(clean - 0.25) < 1e-6) return '0.25';
  if (Math.abs(clean - 1.5) < 1e-6) return '1.5';
  return Number(clean.toFixed(2)).toString();
}

export function formatSubscript(n: number): string {
  const digits = '₀₁₂₃₄₅₆₇₈₉';
  return String(n)
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 48;
      return code >= 0 && code <= 9 ? digits[code] : ch;
    })
    .join('');
}

export function formatFormulaString(
  kind: SequenceKind,
  a1: number,
  step: number,
  targetN: number
): string {
  const sub = formatSubscript(targetN);
  const a1Str = formatNum(a1);
  const stepStr = step < 0 ? `(${formatNum(step)})` : formatNum(step);
  if (kind === 'arithmetic') {
    return `a${sub} = ${a1Str} + (${targetN} − 1)·${stepStr}`;
  }
  return `a${sub} = ${a1Str} · ${stepStr}^(${targetN} − 1)`;
}

function uniqueSorted(values: number[], target: number, maxCount = 5): number[] {
  const set = new Set<number>();
  set.add(roundClean(target));
  for (const v of values) {
    if (Number.isFinite(v)) {
      set.add(roundClean(v));
    }
    if (set.size >= maxCount) break;
  }
  return Array.from(set).sort((a, b) => a - b);
}

function makePuzzle(
  id: number,
  title: string,
  kind: SequenceKind,
  a1: number,
  step: number,
  targetN: number
): SequencePuzzle {
  const terms: [number, number, number, number] = [
    evaluateTerm(kind, a1, step, 1),
    evaluateTerm(kind, a1, step, 2),
    evaluateTerm(kind, a1, step, 3),
    evaluateTerm(kind, a1, step, 4),
  ];
  const targetValue = evaluateTerm(kind, a1, step, targetN);

  const a1Distractors = [
    terms[1],
    kind === 'arithmetic' ? a1 - step : roundClean(a1 / (step || 1)),
    terms[2],
    a1 + (kind === 'arithmetic' ? Math.abs(step) * 2 : 10),
  ];

  const diff1 = roundClean(terms[1] - terms[0]);
  const ratio1 = terms[0] !== 0 ? roundClean(terms[1] / terms[0]) : 2;

  const stepDistractors =
    kind === 'arithmetic'
      ? [-step, step + 5, step - 5, ratio1, Math.round(step / 2) || 1]
      : [diff1, step === 0.5 ? 2 : 0.5, step + 1, step === 1.5 ? 2 : 1.5, 3];

  return {
    id,
    title,
    kind,
    a1,
    step,
    terms,
    targetN,
    targetValue,
    a1Choices: uniqueSorted(a1Distractors, a1, 5),
    stepChoices: uniqueSorted(stepDistractors, step, 5),
    stepIncrement: kind === 'geometric' ? 0.5 : 1,
    unit: 'Hz',
  };
}

const CURATED_PUZZLES: SequencePuzzle[] = [
  makePuzzle(1, 'Amber Waltz', 'arithmetic', 120, 25, 50),
  makePuzzle(2, 'Octave Doubler', 'geometric', 15, 2, 10),
  makePuzzle(3, 'Descending Chimes', 'arithmetic', 600, -12, 25),
  makePuzzle(4, 'Pendulum Decay', 'geometric', 640, 0.5, 8),
  makePuzzle(5, 'Grand Loom Finale', 'arithmetic', 88, 14, 50),
  makePuzzle(6, 'Triplet Spirals', 'geometric', 4, 3, 7),
  makePuzzle(7, 'Fifths Resonance', 'geometric', 64, 1.5, 7),
  makePuzzle(8, 'Copper Counterpoint', 'arithmetic', 920, -15, 50),
];

const PROCEDURAL_TITLES = [
  'Gaslamp Etude',
  'Mainspring Nocturne',
  'Brass Harmonium',
  'Escapement Suite',
  'Filigree Prelude',
  'Cogwheel Fugue',
  'Velvet Resonance',
  'Astral Carillon',
];

function seededRand(seed: number): () => number {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getPuzzleForStage(stageNumber: number): SequencePuzzle {
  if (stageNumber >= 1 && stageNumber <= CURATED_PUZZLES.length) {
    return CURATED_PUZZLES[stageNumber - 1];
  }

  const rand = seededRand(stageNumber * 7919 + 31);
  const title =
    PROCEDURAL_TITLES[(stageNumber - 1) % PROCEDURAL_TITLES.length] +
    ` No. ${stageNumber - CURATED_PUZZLES.length}`;
  const isArith = stageNumber % 2 === 1;

  if (isArith) {
    const negative = rand() < 0.4;
    const dChoices = [6, 8, 10, 12, 15, 18, 20, 24, 30];
    const absD = dChoices[Math.floor(rand() * dChoices.length)];
    const d = negative ? -absD : absD;
    const targetChoices = [20, 25, 40, 50];
    const targetN = targetChoices[Math.floor(rand() * targetChoices.length)];
    const minA1 = negative ? absD * targetN + 40 : 40;
    const a1 = minA1 + Math.floor(rand() * 12) * 10;
    return makePuzzle(stageNumber, title, 'arithmetic', a1, d, targetN);
  } else {
    const templates: Array<{ a1: number; r: number; targetN: number }> = [
      { a1: 8, r: 2, targetN: 10 },
      { a1: 12, r: 2, targetN: 9 },
      { a1: 5, r: 3, targetN: 7 },
      { a1: 3, r: 3, targetN: 8 },
      { a1: 512, r: 0.5, targetN: 8 },
      { a1: 960, r: 0.5, targetN: 7 },
      { a1: 32, r: 1.5, targetN: 6 },
      { a1: 128, r: 1.5, targetN: 6 },
    ];
    const pick = templates[Math.floor(rand() * templates.length)];
    return makePuzzle(stageNumber, title, 'geometric', pick.a1, pick.r, pick.targetN);
  }
}

export function getInitialGuess(puzzle: SequencePuzzle): {
  kind: SequenceKind;
  a1: number;
  step: number;
} {
  // Start with a neutral/editable guess so the player actively diagnoses and configures the formula
  return {
    kind: 'arithmetic',
    a1: puzzle.a1,
    step: puzzle.stepChoices[0] === puzzle.step ? puzzle.stepChoices[1] ?? 10 : puzzle.stepChoices[0],
  };
}
