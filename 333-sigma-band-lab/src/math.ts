import type {
  CalibrationChallenge,
  LivePart,
  PartSeverity,
  ZScoreChallenge,
  ZScoreChoice,
} from './types';

export const SQRT_2PI = Math.sqrt(2 * Math.PI);

/** Standard or general Gaussian probability density function */
export function gaussianPdf(x: number, mu: number, sigma: number): number {
  const s = Math.max(0.05, sigma);
  const z = (x - mu) / s;
  return Math.exp(-0.5 * z * z) / (s * SQRT_2PI);
}

/** Z-score standardization: z = (x - mu) / sigma */
export function computeZScore(x: number, mu: number, sigma: number): number {
  return (x - mu) / Math.max(0.05, sigma);
}

/** Empirical Rule percentage for +/- k sigma */
export function empiricalPercent(band: 1 | 2 | 3): string {
  if (band === 1) return '68%';
  if (band === 2) return '95%';
  return '99.7%';
}

/** Classify part by |z| threshold */
export function classifyZ(z: number): PartSeverity {
  const az = Math.abs(z);
  if (az <= 2.0) return 'pass';
  if (az <= 3.0) return 'warn';
  return 'crit';
}

export function formatSigned(val: number, digits = 2): string {
  const fixed = val.toFixed(digits);
  return val > 0 ? `+${fixed}` : fixed;
}

let challengeSeq = 1;

const MACHINE_NAMES = [
  'Lathe-04',
  'CNC Mill-09',
  'Grinder-12',
  'Laser Bore-02',
  'Spindle-07',
  'Bearing Press-15',
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Generate a Calibration challenge (alternating Curve Fit & Empirical Rule Band) */
export function generateCalibrationChallenge(forceKind?: 'curve_fit' | 'empirical_band'): CalibrationChallenge {
  const id = challengeSeq++;
  const kind = forceKind ?? (id % 2 === 1 ? 'curve_fit' : 'empirical_band');
  const machineName = pick(MACHINE_NAMES);

  // Clean half-integer mu in [44, 56], clean quarter/half sigma in [1.0, 3.0]
  const muChoices = [45, 46.5, 48, 49.5, 50, 51.5, 52.5, 54, 55];
  const sigmaChoices = [1.0, 1.25, 1.5, 2.0, 2.5, 3.0];
  const targetMu = pick(muChoices);
  const targetSigma = pick(sigmaChoices);

  if (kind === 'curve_fit') {
    const useEmpiricalClue = Math.random() < 0.45;
    if (useEmpiricalClue) {
      const band: 1 | 2 = Math.random() < 0.5 ? 1 : 2;
      const pct = band === 1 ? '68%' : '95%';
      const low = (targetMu - band * targetSigma).toFixed(2).replace(/\.00$/, '.0');
      const high = (targetMu + band * targetSigma).toFixed(2).replace(/\.00$/, '.0');
      return {
        id,
        kind,
        machineName,
        prompt: `${machineName}: Fit the curve so ${pct} of parts fall between ${low} mm and ${high} mm.`,
        formulaHint: `${pct} = \u03bc \u00b1 ${band}\u03c3`,
        targetMu,
        targetSigma,
        targetBand: band,
        intervalLow: targetMu - band * targetSigma,
        intervalHigh: targetMu + band * targetSigma,
      };
    }

    return {
      id,
      kind,
      machineName,
      prompt: `${machineName}: Align sliders to target \u03bc = ${targetMu.toFixed(1)} mm and \u03c3 = ${targetSigma.toFixed(2)} mm.`,
      formulaHint: `Match dashed spec curve`,
      targetMu,
      targetSigma,
    };
  }

  // Empirical Rule Band Identification
  const targetBand: 1 | 2 | 3 = pick([1, 2, 3] as const);
  const low = targetMu - targetBand * targetSigma;
  const high = targetMu + targetBand * targetSigma;
  return {
    id,
    kind: 'empirical_band',
    machineName,
    prompt: `${machineName} (\u03bc=${targetMu.toFixed(1)}, \u03c3=${targetSigma.toFixed(2)}): Select the sigma band covering ${low.toFixed(2)} mm to ${high.toFixed(2)} mm.`,
    formulaHint: `68% (\u00b11\u03c3) | 95% (\u00b12\u03c3) | 99.7% (\u00b13\u03c3)`,
    targetMu,
    targetSigma,
    targetBand,
    intervalLow: low,
    intervalHigh: high,
  };
}

/** Generate a Z-Score Standardization challenge comparing two different machines */
export function generateZScoreChallenge(): ZScoreChallenge {
  const id = challengeSeq++;
  const kindRoll = id % 3;
  const kind = kindRoll === 1 ? 'more_extreme' : kindRoll === 2 ? 'closer_to_spec' : 'compute_z';

  const muA = pick([40, 45, 50, 55, 60]);
  const sigmaA = pick([1.0, 1.5, 2.0, 2.5]);
  const zPool = [-2.5, -2.0, -1.5, -1.0, -0.5, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0];
  const zA = pick(zPool);
  const xA = Number((muA + zA * sigmaA).toFixed(2));

  const muB = pick([70, 80, 90, 100, 120]);
  const sigmaB = pick([2.0, 3.0, 4.0, 5.0]);
  // Ensure |zB| != |zA| for unambiguous comparisons
  const validZB = zPool.filter((z) => Math.abs(Math.abs(z) - Math.abs(zA)) >= 0.5);
  const zB = pick(validZB);
  const xB = Number((muB + zB * sigmaB).toFixed(2));

  const machineA = { name: 'Micro-Lathe A', mu: muA, sigma: sigmaA, x: xA, z: zA };
  const machineB = { name: 'CNC Mill B', mu: muB, sigma: sigmaB, x: xB, z: zB };

  if (kind === 'compute_z') {
    const target = machineA;
    const distractors = new Set<number>([target.z]);
    const candidates = [
      -target.z,
      Number((target.z + 0.5).toFixed(2)),
      Number((target.z - 0.5).toFixed(2)),
      Number((target.z + 1.0).toFixed(2)),
      Number((target.z - 1.0).toFixed(2)),
      Number(((target.x - target.mu)).toFixed(2)),
    ];
    for (const c of candidates) {
      if (distractors.size >= 4) break;
      if (Math.abs(c - target.z) >= 0.4 && Math.abs(c) <= 6) {
        distractors.add(c);
      }
    }
    const choices: ZScoreChoice[] = Array.from(distractors)
      .sort((a, b) => a - b)
      .map((val, idx) => ({
        id: `z-${idx}`,
        label: `z = ${formatSigned(val, 2)}`,
        isCorrect: Math.abs(val - target.z) < 0.01,
      }));

    return {
      id,
      kind,
      prompt: `Standardize Machine A's bearing (x = ${xA.toFixed(1)} mm): what is its z-score?`,
      formulaHint: `z = (${xA.toFixed(1)} \u2212 ${muA.toFixed(1)}) / ${sigmaA.toFixed(1)}`,
      machineA,
      machineB,
      choices,
      explanation: `z_A = (${xA.toFixed(1)} \u2212 ${muA.toFixed(1)}) / ${sigmaA.toFixed(1)} = ${formatSigned(zA, 2)}`,
      revealed: false,
    };
  }

  const aMoreExtreme = Math.abs(zA) > Math.abs(zB);
  const askExtreme = kind === 'more_extreme';
  const aIsCorrect = askExtreme ? aMoreExtreme : !aMoreExtreme;

  const choices: ZScoreChoice[] = [
    {
      id: 'pick-a',
      label: `Machine A (x = ${xA.toFixed(1)} mm)`,
      isCorrect: aIsCorrect,
    },
    {
      id: 'pick-b',
      label: `Machine B (x = ${xB.toFixed(1)} mm)`,
      isCorrect: !aIsCorrect,
    },
  ];

  const prompt = askExtreme
    ? 'Which bearing is MORE EXTREME (larger |z|) relative to its machine?'
    : 'Which bearing is CLOSER TO SPEC (smaller |z|) relative to its machine?';

  const explanation = `z_A = ${formatSigned(zA, 2)}, z_B = ${formatSigned(zB, 2)} \u2192 ${
    aIsCorrect ? 'Machine A' : 'Machine B'
  } (${askExtreme ? 'larger' : 'smaller'} |z|).`;

  return {
    id,
    kind,
    prompt,
    formulaHint: 'Compare |z| = |x \u2212 \u03bc| / \u03c3',
    machineA,
    machineB,
    choices,
    explanation,
    revealed: false,
  };
}

let partSeq = 1;

/** Generate an incoming part on the Live Production Line */
export function generateLivePart(mu: number, sigma: number, batchCount: number): LivePart {
  const id = partSeq++;
  // Weighted mix so player regularly practices Pass (|z|<=2), Warning (2<|z|<=3), and Critical (|z|>3)
  const roll = Math.random();
  let z: number;
  if (roll < 0.48) {
    // In-spec pass: |z| in [0.1, 1.85]
    z = (Math.random() * 1.75 + 0.1) * (Math.random() < 0.5 ? -1 : 1);
  } else if (roll < 0.78) {
    // Warning: |z| in [2.15, 2.88]
    z = (2.15 + Math.random() * 0.73) * (Math.random() < 0.5 ? -1 : 1);
  } else {
    // Critical: |z| in [3.12, 3.85]
    z = (3.12 + Math.random() * 0.73) * (Math.random() < 0.5 ? -1 : 1);
  }

  z = Number(z.toFixed(2));
  const x = Number((mu + z * sigma).toFixed(2));
  const severity = classifyZ(z);
  const timeLimit = Math.max(5.5, 9.5 - Math.min(batchCount, 12) * 0.25);

  return {
    id,
    x,
    z,
    severity,
    age: 0,
    timeLimit,
    classified: false,
  };
}
