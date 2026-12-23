import type {
  AlignmentMetrics,
  BaseFunctionDef,
  TableRowResult,
  TierConfig,
  TransformCard,
  TransformState,
} from './types';

export const IDENTITY_TRANSFORM: TransformState = {
  hShift: 0,
  hFlip: 1,
  hScale: 1,
  vShift: 0,
  vFlip: 1,
  vScale: 1,
};

export function cloneTransform(t: TransformState): TransformState {
  return { ...t };
}

export function evalTransformed(
  baseFn: BaseFunctionDef,
  x: number,
  t: TransformState,
): number {
  const inside = t.hFlip * t.hScale * (x - t.hShift);
  const raw = baseFn.eval(inside);
  return t.vFlip * t.vScale * raw + t.vShift;
}

export function formatNum(n: number): string {
  if (Math.abs(n) < 1e-9) return '0';
  const rounded = Math.round(n * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(2).replace(/\.?0+$/, '');
}

export function formatFormula(t: TransformState): string {
  // Build inside argument: b * (x - h)
  const b = t.hFlip * t.hScale;
  let innerX = 'x';
  if (t.hShift > 0) {
    innerX = `x - ${formatNum(t.hShift)}`;
  } else if (t.hShift < 0) {
    innerX = `x + ${formatNum(Math.abs(t.hShift))}`;
  }

  let insideArg = innerX;
  if (b === -1) {
    insideArg = t.hShift !== 0 ? `-(${innerX})` : '-x';
  } else if (b !== 1) {
    const bStr = formatNum(b);
    insideArg = t.hShift !== 0 ? `${bStr}(${innerX})` : `${bStr}x`;
  }

  // Build outside multiplier: a
  const a = t.vFlip * t.vScale;
  let prefix = '';
  if (a === -1) {
    prefix = '-';
  } else if (a !== 1) {
    prefix = `${formatNum(a)}·`;
  }

  // Build outside shift: + k
  let suffix = '';
  if (t.vShift > 0) {
    suffix = ` + ${formatNum(t.vShift)}`;
  } else if (t.vShift < 0) {
    suffix = ` - ${formatNum(Math.abs(t.vShift))}`;
  }

  return `y = ${prefix}f(${insideArg})${suffix}`;
}

export function applyCardToTransform(
  current: TransformState,
  card: TransformCard,
): { next: TransformState; activated: boolean } {
  const next = cloneTransform(current);
  let activated = true;

  switch (card.channel) {
    case 'hShift':
      if (next.hShift === card.value) {
        next.hShift = 0;
        activated = false;
      } else {
        next.hShift = card.value;
      }
      break;
    case 'hFlip':
      if (next.hFlip === card.value) {
        next.hFlip = 1;
        activated = false;
      } else {
        next.hFlip = card.value as 1 | -1;
      }
      break;
    case 'hScale':
      if (next.hScale === card.value) {
        next.hScale = 1;
        activated = false;
      } else {
        next.hScale = card.value;
      }
      break;
    case 'vShift':
      if (next.vShift === card.value) {
        next.vShift = 0;
        activated = false;
      } else {
        next.vShift = card.value;
      }
      break;
    case 'vFlip':
      if (next.vFlip === card.value) {
        next.vFlip = 1;
        activated = false;
      } else {
        next.vFlip = card.value as 1 | -1;
      }
      break;
    case 'vScale':
      if (next.vScale === card.value) {
        next.vScale = 1;
        activated = false;
      } else {
        next.vScale = card.value;
      }
      break;
  }

  return { next, activated };
}

export function isCardActive(current: TransformState, card: TransformCard): boolean {
  switch (card.channel) {
    case 'hShift':
      return current.hShift === card.value;
    case 'hFlip':
      return current.hFlip === card.value;
    case 'hScale':
      return current.hScale === card.value;
    case 'vShift':
      return current.vShift === card.value;
    case 'vFlip':
      return current.vFlip === card.value;
    case 'vScale':
      return current.vScale === card.value;
  }
}

export function evaluateAlignment(
  tier: TierConfig,
  current: TransformState,
): AlignmentMetrics {
  const rows: TableRowResult[] = [];
  let matchedCount = 0;

  for (const x of tier.sampleX) {
    const baseY = tier.baseFn.eval(x);
    const ghostY = evalTransformed(tier.baseFn, x, current);
    const targetY = evalTransformed(tier.baseFn, x, tier.target);
    const diff = Math.abs(ghostY - targetY);
    const matched = diff < 0.05;
    if (matched) matchedCount++;
    rows.push({ x, baseY, ghostY, targetY, diff, matched });
  }

  // Also sample 41 dense points across the visible xRange so curves must truly match
  const [xMin, xMax] = tier.xRange;
  const denseCount = 41;
  let denseSum = 0;
  for (let i = 0; i < denseCount; i++) {
    const x = xMin + ((xMax - xMin) * i) / (denseCount - 1);
    const ghostY = evalTransformed(tier.baseFn, x, current);
    const targetY = evalTransformed(tier.baseFn, x, tier.target);
    denseSum += Math.abs(ghostY - targetY);
  }
  const meanDeviation = denseSum / denseCount;
  const tableDeviation = rows.reduce((acc, r) => acc + r.diff, 0);
  const totalDeviation = Math.round(((tableDeviation + meanDeviation * 2) / 1.5) * 100) / 100;
  const isAligned = totalDeviation <= tier.errorBudget && matchedCount === rows.length;

  // Generate helpful educational telemetry diagnostic
  let diagnostic = 'Select Inside-X and Outside-Y cards to align the magenta curve onto cyan.';
  let diagnosticKind: AlignmentMetrics['diagnosticKind'] = 'neutral';

  if (isAligned) {
    diagnostic = 'SIGNAL LOCKED — 0.00 deviation across all telemetry rows. Ready to transmit.';
    diagnosticKind = 'locked';
  } else if (
    tier.target.hShift !== 0 &&
    current.hShift !== 0 &&
    Math.sign(current.hShift) === -Math.sign(tier.target.hShift)
  ) {
    const dir = current.hShift > 0 ? 'RIGHT' : 'LEFT';
    const wantDir = tier.target.hShift > 0 ? 'RIGHT' : 'LEFT';
    const signHint = tier.target.hShift > 0 ? 'f(x - h)' : 'f(x + h)';
    diagnostic = `SIGN REVERSAL: Your inside-x shift moved the curve ${dir}. Use ${signHint} to shift ${wantDir}!`;
    diagnosticKind = 'warn';
  } else if (
    tier.target.vShift !== 0 &&
    current.vShift !== 0 &&
    Math.sign(current.vShift) === -Math.sign(tier.target.vShift)
  ) {
    const dir = current.vShift > 0 ? 'UP' : 'DOWN';
    const wantDir = tier.target.vShift > 0 ? 'UP' : 'DOWN';
    diagnostic = `VERTICAL SIGN: Outside-y shift moved the curve ${dir} instead of ${wantDir}.`;
    diagnosticKind = 'warn';
  } else if (
    tier.target.hFlip === -1 &&
    current.vFlip === -1 &&
    tier.target.vFlip === 1
  ) {
    diagnostic = 'AXIS MISMATCH: -f(x) flips vertically (across x-axis). Try f(-x) to reflect horizontally!';
    diagnosticKind = 'warn';
  } else if (
    tier.target.vFlip === -1 &&
    current.hFlip === -1 &&
    tier.target.hFlip === 1
  ) {
    diagnostic = 'AXIS MISMATCH: f(-x) flips horizontally (across y-axis). Try -f(x) to reflect vertically!';
    diagnosticKind = 'warn';
  } else if (
    tier.target.hScale !== 1 &&
    current.hScale !== 1 &&
    current.hScale !== tier.target.hScale
  ) {
    diagnostic =
      current.hScale > 1
        ? 'INSIDE-X SCALE: f(2x) compresses horizontally. Try f(0.5x) to stretch horizontally!'
        : 'INSIDE-X SCALE: f(0.5x) stretches horizontally. Try f(2x) to compress horizontally!';
    diagnosticKind = 'warn';
  } else if (matchedCount >= Math.ceil(rows.length * 0.6)) {
    diagnostic = `CONVERGING: ${matchedCount}/${rows.length} table rows locked. Fine-tune remaining axis.`;
    diagnosticKind = 'good';
  } else if (
    current.hShift !== 0 ||
    current.vShift !== 0 ||
    current.hFlip !== 1 ||
    current.vFlip !== 1 ||
    current.hScale !== 1 ||
    current.vScale !== 1
  ) {
    diagnostic = `DEVIATION ${totalDeviation.toFixed(2)} — Compare Ghost y against Target g(x) in the table.`;
    diagnosticKind = 'neutral';
  }

  return {
    rows,
    matchedCount,
    totalRows: rows.length,
    meanDeviation,
    totalDeviation,
    isAligned,
    diagnostic,
    diagnosticKind,
  };
}

// Base functions chosen for crisp readability and unmistakable asymmetry where needed
const FN_ABS_V: BaseFunctionDef = {
  id: 'abs_v',
  name: 'V-Signal',
  formulaText: 'f(x) = |x| - 1',
  eval: (x) => Math.abs(x) - 1,
};

const FN_ASYM_QUAD: BaseFunctionDef = {
  id: 'asym_quad',
  name: 'Asymmetric Arc',
  formulaText: 'f(x) = 0.5x² + x',
  eval: (x) => 0.5 * x * x + x,
};

const FN_ORBITAL_SINE: BaseFunctionDef = {
  id: 'orbital_sine',
  name: 'Orbital Wave',
  formulaText: 'f(x) = 2·sin(πx / 4)',
  eval: (x) => 2 * Math.sin((Math.PI * x) / 4),
};

const FN_PARABOLA: BaseFunctionDef = {
  id: 'parabola',
  name: 'Dish Curve',
  formulaText: 'f(x) = 0.5x²',
  eval: (x) => 0.5 * x * x,
};

const FN_ABS_PURE: BaseFunctionDef = {
  id: 'abs_pure',
  name: 'Beacon Ridge',
  formulaText: 'f(x) = |x|',
  eval: (x) => Math.abs(x),
};

export const TIERS: TierConfig[] = [
  {
    id: 1,
    sectorCode: 'SEC-01 · DRIFT OFFSET',
    title: 'Horizontal vs. Vertical Shifts',
    briefing:
      'Align the beacon vertex onto the cyan target. Watch why f(x - 3) shifts RIGHT while f(x) - 3 shifts DOWN.',
    baseFn: FN_ABS_V,
    target: {
      ...IDENTITY_TRANSFORM,
      hShift: 3,
      vShift: -2,
    },
    sampleX: [-1, 0, 1, 3, 5],
    errorBudget: 0.15,
    xRange: [-6, 8],
    yRange: [-5, 6],
    cards: [
      { id: 't1_hx_m3', label: 'f(x - 3)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: 3 },
      { id: 't1_hx_p3', label: 'f(x + 3)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: -3 },
      { id: 't1_hx_m2', label: 'f(x - 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: 2 },
      { id: 't1_hx_p2', label: 'f(x + 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: -2 },
      { id: 't1_vy_m2', label: 'f(x) - 2', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: -2 },
      { id: 't1_vy_p2', label: 'f(x) + 2', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: 2 },
      { id: 't1_vy_m3', label: 'f(x) - 3', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: -3 },
      { id: 't1_vy_p3', label: 'f(x) + 3', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: 3 },
    ],
  },
  {
    id: 2,
    sectorCode: 'SEC-02 · MIRROR POLARITY',
    title: 'Horizontal vs. Vertical Reflections',
    briefing:
      'The asymmetric orbit flipped across the y-axis and rose. Distinguish inside f(-x) from outside -f(x).',
    baseFn: FN_ASYM_QUAD,
    target: {
      ...IDENTITY_TRANSFORM,
      hFlip: -1,
      vShift: 2,
    },
    sampleX: [-2, -1, 0, 1, 2],
    errorBudget: 0.15,
    xRange: [-5, 5],
    yRange: [-4, 7],
    cards: [
      { id: 't2_hflip', label: 'f(-x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hFlip', value: -1 },
      { id: 't2_hx_m2', label: 'f(x - 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: 2 },
      { id: 't2_hx_p2', label: 'f(x + 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: -2 },
      { id: 't2_vflip', label: '-f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vFlip', value: -1 },
      { id: 't2_vy_p2', label: 'f(x) + 2', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: 2 },
      { id: 't2_vy_m2', label: 'f(x) - 2', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: -2 },
    ],
  },
  {
    id: 3,
    sectorCode: 'SEC-03 · HARMONIC GAIN',
    title: 'Stretches & Compressions',
    briefing:
      'Match the carrier wave frequency and amplitude. Notice how f(2x) compresses horizontally while 2f(x) stretches vertically.',
    baseFn: FN_ORBITAL_SINE,
    target: {
      ...IDENTITY_TRANSFORM,
      hScale: 2,
      vScale: 2,
    },
    sampleX: [-2, -1, 0, 1, 2],
    errorBudget: 0.15,
    xRange: [-5, 5],
    yRange: [-5, 5],
    cards: [
      { id: 't3_hs_2', label: 'f(2x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hScale', value: 2 },
      { id: 't3_hs_half', label: 'f(0.5x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hScale', value: 0.5 },
      { id: 't3_hflip', label: 'f(-x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hFlip', value: -1 },
      { id: 't3_vs_2', label: '2f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vScale', value: 2 },
      { id: 't3_vs_half', label: '0.5f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vScale', value: 0.5 },
      { id: 't3_vflip', label: '-f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vFlip', value: -1 },
    ],
  },
  {
    id: 4,
    sectorCode: 'SEC-04 · INVERTED DISH',
    title: 'Combined Shift & Reflection',
    briefing:
      'Invert the parabolic dish and relocate its apex to (-2, 3). Verify every table row locks to green.',
    baseFn: FN_PARABOLA,
    target: {
      ...IDENTITY_TRANSFORM,
      hShift: -2,
      vFlip: -1,
      vShift: 3,
    },
    sampleX: [-4, -3, -2, -1, 0],
    errorBudget: 0.15,
    xRange: [-6, 5],
    yRange: [-5, 6],
    cards: [
      { id: 't4_hx_p2', label: 'f(x + 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: -2 },
      { id: 't4_hx_m2', label: 'f(x - 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: 2 },
      { id: 't4_hflip', label: 'f(-x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hFlip', value: -1 },
      { id: 't4_hx_p3', label: 'f(x + 3)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: -3 },
      { id: 't4_vflip', label: '-f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vFlip', value: -1 },
      { id: 't4_vy_p3', label: 'f(x) + 3', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: 3 },
      { id: 't4_vy_m3', label: 'f(x) - 3', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: -3 },
      { id: 't4_vs_2', label: '2f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vScale', value: 2 },
    ],
  },
  {
    id: 5,
    sectorCode: 'SEC-05 · WIDE APERTURE',
    title: 'Damped Shift Calibration',
    briefing:
      'Flatten the beacon ridge vertically, shift it left by 3, and lower the baseline by 2 units.',
    baseFn: FN_ABS_PURE,
    target: {
      ...IDENTITY_TRANSFORM,
      hShift: -3,
      vScale: 0.5,
      vShift: -2,
    },
    sampleX: [-5, -3, -1, 1, 3],
    errorBudget: 0.15,
    xRange: [-7, 5],
    yRange: [-4, 5],
    cards: [
      { id: 't5_hx_p3', label: 'f(x + 3)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: -3 },
      { id: 't5_hx_m3', label: 'f(x - 3)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: 3 },
      { id: 't5_hs_2', label: 'f(2x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hScale', value: 2 },
      { id: 't5_hs_half', label: 'f(0.5x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hScale', value: 0.5 },
      { id: 't5_vs_half', label: '0.5f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vScale', value: 0.5 },
      { id: 't5_vs_2', label: '2f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vScale', value: 2 },
      { id: 't5_vy_m2', label: 'f(x) - 2', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: -2 },
      { id: 't5_vy_p2', label: 'f(x) + 2', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: 2 },
    ],
  },
  {
    id: 6,
    sectorCode: 'SEC-06 · FINAL LOCK-ON',
    title: 'Full Orbital Calibration',
    briefing:
      'Final optical lock before Mission Control downlink! Combine reflection, stretch, and dual-axis shift.',
    baseFn: FN_ASYM_QUAD,
    target: {
      ...IDENTITY_TRANSFORM,
      hShift: 2,
      vFlip: -1,
      vScale: 2,
      vShift: 3,
    },
    sampleX: [0, 1, 2, 3, 4],
    errorBudget: 0.15,
    xRange: [-4, 6],
    yRange: [-6, 6],
    cards: [
      { id: 't6_hx_m2', label: 'f(x - 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: 2 },
      { id: 't6_hx_p2', label: 'f(x + 2)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hShift', value: -2 },
      { id: 't6_hflip', label: 'f(-x)', sublabel: 'INSIDE-X', domain: 'inside', channel: 'hFlip', value: -1 },
      { id: 't6_vflip', label: '-f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vFlip', value: -1 },
      { id: 't6_vs_2', label: '2f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vScale', value: 2 },
      { id: 't6_vs_half', label: '0.5f(x)', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vScale', value: 0.5 },
      { id: 't6_vy_p3', label: 'f(x) + 3', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: 3 },
      { id: 't6_vy_m3', label: 'f(x) - 3', sublabel: 'OUTSIDE-Y', domain: 'outside', channel: 'vShift', value: -3 },
    ],
  },
];
