import type { BridgeLevel } from './types';

export const BRIDGE_LEVELS: BridgeLevel[] = [
  {
    id: 1,
    sectorCode: 'SECTOR 01',
    title: 'Pier Gap Span',
    subtitle: 'Factoring a 0/0 Removable Hole',
    formulaDisplay: 'f(x) = (x² − 9) / (x − 3)',
    atCNote: 'At x = 3: 0/0 (point missing)',
    c: 3,
    evaluate: (x: number) => {
      if (Math.abs(x - 3) < 1e-12) return NaN;
      return (x * x - 9) / (x - 3);
    },
    definedAtC: null,
    leftLimit: 6,
    rightLimit: 6,
    correctLimit: '6',
    limitOptions: ['3', '6', '9', 'DNE'],
    correctType: 'removable',
    correctContinuous: false,
    algebraTool: {
      prompt: 'Direct substitution gives 0/0. Factor to cancel the (x − 3) hole:',
      indeterminateLabel: '0/0 FORM',
      options: [
        {
          id: 'diff-squares',
          label: '(x − 3)(x + 3) / (x − 3)  →  x + 3',
          simplified: 'x + 3  ⇒  3 + 3 = 6',
          isCorrect: true,
          feedback: 'Exact! Canceling (x − 3) reveals the deck converges to height L = 6.',
        },
        {
          id: 'wrong-minus',
          label: '(x − 3)² / (x − 3)  →  x − 3',
          simplified: 'x − 3  ⇒  0',
          isCorrect: false,
          feedback: 'Check the factorization: x² − 9 is a difference of squares, not (x − 3)².',
        },
        {
          id: 'wrong-const',
          label: 'x² / x − 9 / 3  →  x − 3',
          simplified: 'x − 3',
          isCorrect: false,
          feedback: 'Cannot split a denominator across subtraction. Factor the numerator first.',
        },
      ],
      solvedNote: 'Simplified: f(x) = x + 3 (x ≠ 3) → L = 6',
    },
    defaultView: {
      yCenter: 6,
      xSpan: 6,
      ySpan: 6,
    },
    hint: 'Drive both drones toward x = 3 and use the 0/0 Algebra Lab. Both approach y = 6, even though f(3) is missing.',
    successSummary: 'Both drones converged to y = 6! Because f(3) is undefined, the limit exists (L = 6) but there is a removable hole.',
  },
  {
    id: 2,
    sectorCode: 'SECTOR 02',
    title: 'Displaced Deck Bolt',
    subtitle: 'Removable Hole with Mismatched f(c) ≠ L',
    formulaDisplay: 'f(x) = (x² − 1)/(x − 1) for x ≠ 1,  f(1) = 5',
    atCNote: 'At x = 1: anchor bolt sits at f(1) = 5',
    c: 1,
    evaluate: (x: number) => {
      if (Math.abs(x - 1) < 1e-12) return 5;
      return (x * x - 1) / (x - 1);
    },
    definedAtC: 5,
    leftLimit: 2,
    rightLimit: 2,
    correctLimit: '2',
    limitOptions: ['1', '2', '5', 'DNE'],
    correctType: 'removable',
    correctContinuous: false,
    algebraTool: {
      prompt: 'Ignore the isolated bolt at f(1) = 5. Simplify the curve near x = 1:',
      indeterminateLabel: '0/0 FORM',
      options: [
        {
          id: 'factor-x1',
          label: '(x − 1)(x + 1) / (x − 1)  →  x + 1',
          simplified: 'x + 1  ⇒  1 + 1 = 2',
          isCorrect: true,
          feedback: 'Correct! The approach limit is L = 2, even though the single point f(1) = 5 is displaced.',
        },
        {
          id: 'use-fc',
          label: 'Use defined value  →  f(1) = 5',
          simplified: '5',
          isCorrect: false,
          feedback: 'A limit depends only on values arbitrarily close to c, not the isolated point at x = c.',
        },
        {
          id: 'wrong-sq',
          label: '(x² − 1) / x  →  x − 1/x',
          simplified: '0',
          isCorrect: false,
          feedback: 'Factor the numerator (x² − 1) as (x − 1)(x + 1) so (x − 1) cancels cleanly.',
        },
      ],
      solvedNote: 'Limit L = 2, but f(1) = 5 ≠ L (not continuous)',
    },
    defaultView: {
      yCenter: 3,
      xSpan: 5,
      ySpan: 6,
    },
    hint: 'Watch where the twin drones meet as x → 1, not where the detached solid bolt sits at y = 5!',
    successSummary: 'Great eye! The two-sided limit is L = 2, yet f(1) = 5 ≠ 2, so the bridge is NOT continuous.',
  },
  {
    id: 3,
    sectorCode: 'SECTOR 03',
    title: 'Faultline Span',
    subtitle: 'Piecewise Jump Discontinuity',
    formulaDisplay: 'f(x) = 0.5x + 2 (x < 2)  |  −0.5x + 6 (x ≥ 2)',
    atCNote: 'At x = 2: f(2) = 5 (right span closed)',
    c: 2,
    evaluate: (x: number) => {
      return x < 2 ? 0.5 * x + 2 : -0.5 * x + 6;
    },
    definedAtC: 5,
    leftLimit: 3,
    rightLimit: 5,
    correctLimit: 'DNE',
    limitOptions: ['3', '4', '5', 'DNE'],
    correctType: 'jump',
    correctContinuous: false,
    defaultView: {
      yCenter: 4,
      xSpan: 6,
      ySpan: 6,
    },
    hint: 'Compare the cyan left readout (x → 2⁻) against the amber right readout (x → 2⁺). Do they agree?',
    successSummary: 'Confirmed! Left limit is 3 and right limit is 5 (3 ≠ 5), creating a jump discontinuity where the two-sided limit DNE.',
  },
  {
    id: 4,
    sectorCode: 'SECTOR 04',
    title: 'Radical Truss',
    subtitle: 'Rationalizing a 0/0 Square-Root Form',
    formulaDisplay: 'f(x) = (√(x + 1) − 1) / x',
    atCNote: 'At x = 0: 0/0 (point missing)',
    c: 0,
    evaluate: (x: number) => {
      if (x < -1) return NaN;
      if (Math.abs(x) < 1e-12) return NaN;
      // Use numerically stable rationalized form for tiny |x| to prevent catastrophic cancellation
      if (Math.abs(x) < 1e-4) {
        return 1 / (Math.sqrt(x + 1) + 1);
      }
      return (Math.sqrt(x + 1) - 1) / x;
    },
    definedAtC: null,
    leftLimit: 0.5,
    rightLimit: 0.5,
    correctLimit: '0.5',
    limitOptions: ['0', '0.5', '1', 'DNE'],
    correctType: 'removable',
    correctContinuous: false,
    algebraTool: {
      prompt: 'Rationalize the numerator by multiplying top and bottom by its conjugate:',
      indeterminateLabel: '0/0 FORM',
      options: [
        {
          id: 'conjugate',
          label: 'Multiply by (√(x+1)+1)/(√(x+1)+1)  →  1 / (√(x+1) + 1)',
          simplified: '1 / (√1 + 1) = 0.5',
          isCorrect: true,
          feedback: 'Clean rationalization! ((x+1) − 1) / (x(√(x+1)+1)) simplifies to 1/(√(x+1)+1) → 0.5.',
        },
        {
          id: 'square-both',
          label: 'Square numerator only  →  (x + 1 − 1) / x = 1',
          simplified: '1',
          isCorrect: false,
          feedback: 'Squaring only the numerator changes the function value. Multiply by the conjugate over itself.',
        },
        {
          id: 'drop-root',
          label: 'Drop √ sign  →  (x + 1 − 1) / x = 1',
          simplified: '1',
          isCorrect: false,
          feedback: 'The square root cannot be dropped. Use the conjugate (√(x + 1) + 1).',
        },
      ],
      solvedNote: 'Rationalized: 1 / (√(x+1) + 1) → L = 0.5',
    },
    defaultView: {
      yCenter: 0.5,
      xSpan: 1.8,
      ySpan: 1.8,
    },
    hint: 'Zoom in tight around x = 0 and rationalize the 0/0 radical form to pinpoint the exact limit height.',
    successSummary: 'Precision lock! Both drones converge smoothly to L = 0.5, confirming a removable hole at (0, 0.5).',
  },
  {
    id: 5,
    sectorCode: 'SECTOR 05',
    title: 'Abyssal Chasm',
    subtitle: 'Vertical Asymptote & Reciprocal Surge',
    formulaDisplay: 'f(x) = 1 / (x − 2)',
    atCNote: 'At x = 2: 1/0 (unbounded cliff)',
    c: 2,
    evaluate: (x: number) => {
      const d = x - 2;
      if (Math.abs(d) < 1e-10) return NaN;
      return 1 / d;
    },
    definedAtC: null,
    leftLimit: '-inf',
    rightLimit: 'inf',
    correctLimit: 'DNE',
    limitOptions: ['0', '2', '∞', 'DNE'],
    correctType: 'infinite',
    correctContinuous: false,
    hasAsymptote: true,
    defaultView: {
      yCenter: 0,
      xSpan: 6,
      ySpan: 14,
    },
    hint: 'Watch f(x) shoot toward −∞ and +∞! Engage the RECIPROCAL SURGE (Space) to calm the energy alarm and verify 1/f(x) → 0.',
    successSummary: 'Asymptote contained! Left side plunges to −∞ while right side rockets to +∞ — an infinite discontinuity (limit DNE).',
  },
  {
    id: 6,
    sectorCode: 'SECTOR 06',
    title: 'Harmonic Gale',
    subtitle: 'High-Frequency Oscillating Discontinuity',
    formulaDisplay: 'f(x) = sin(1 / x)',
    atCNote: 'At x = 0: undefined (infinite oscillation)',
    c: 0,
    evaluate: (x: number) => {
      if (Math.abs(x) < 1e-12) return NaN;
      return Math.sin(1 / x);
    },
    definedAtC: null,
    leftLimit: 'osc',
    rightLimit: 'osc',
    correctLimit: 'DNE',
    limitOptions: ['-1', '0', '1', 'DNE'],
    correctType: 'oscillating',
    correctContinuous: false,
    hasOscillation: true,
    defaultView: {
      yCenter: 0,
      xSpan: 2.2,
      ySpan: 3.2,
    },
    hint: 'Zoom deeper and deeper into x = 0. Notice the wave never flattens — it keeps flipping rapidly between −1 and +1!',
    successSummary: 'Master Inspector! No matter how small δ gets, sin(1/x) keeps oscillating between −1 and +1, so the limit DNE.',
  },
];
