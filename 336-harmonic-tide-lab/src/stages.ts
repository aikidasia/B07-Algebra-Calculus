import type { ParamKey, ParamLockStatus, ParamSpec, StageConfig, WaveParams } from './types';

export const TWO_PI = Math.PI * 2;
export const X_MIN = 0;
export const X_MAX = Math.PI * 4;
export const Y_MIN = -4.5;
export const Y_MAX = 4.5;

export const PARAM_SPECS: Record<ParamKey, ParamSpec> = {
  A: {
    key: 'A',
    label: 'AMPLITUDE',
    shortLabel: 'AMP A',
    min: 0.5,
    max: 3.5,
    step: 0.1,
    fineStep: 0.05,
    unit: 'm',
    keysUp: ['KeyQ'],
    keysDown: ['KeyA'],
    keyHint: 'Q/A',
  },
  B: {
    key: 'B',
    label: 'FREQUENCY',
    shortLabel: 'FREQ B',
    min: 0.5,
    max: 3.0,
    step: 0.05,
    fineStep: 0.05,
    unit: 'rad',
    keysUp: ['KeyW'],
    keysDown: ['KeyS'],
    keyHint: 'W/S',
  },
  C: {
    key: 'C',
    label: 'PHASE SHIFT',
    shortLabel: 'PHASE C',
    min: -3.14,
    max: 3.14,
    step: 0.1,
    fineStep: 0.05,
    unit: 'rad',
    keysUp: ['KeyE'],
    keysDown: ['KeyD'],
    keyHint: 'E/D',
  },
  D: {
    key: 'D',
    label: 'MIDLINE',
    shortLabel: 'MID D',
    min: -2.0,
    max: 2.0,
    step: 0.1,
    fineStep: 0.05,
    unit: 'm',
    keysUp: ['KeyR'],
    keysDown: ['KeyF'],
    keyHint: 'R/F',
  },
};

export const PARAM_ORDER: ParamKey[] = ['A', 'B', 'C', 'D'];

export const STAGES: StageConfig[] = [
  {
    id: 1,
    name: 'Calm Bay Tide',
    subtitle: 'Match amplitude & period to stabilize the bay turbine',
    category: 'TIDE',
    target: { A: 2.0, B: 1.0, C: 0.0, D: 0.0 },
    initial: { A: 1.0, B: 0.75, C: 0.0, D: 0.0 },
    energyRewardMW: 12,
    hasStormSurge: false,
  },
  {
    id: 2,
    name: 'Harbor Swell',
    subtitle: 'Dial in rising tide midline and incoming phase shift',
    category: 'TIDE',
    target: { A: 1.8, B: 1.5, C: 0.6, D: 0.8 },
    initial: { A: 1.2, B: 1.0, C: 0.0, D: 0.0 },
    energyRewardMW: 16,
    hasStormSurge: false,
  },
  {
    id: 3,
    name: 'Harmonic Chord',
    subtitle: 'Lock onto a high-frequency acoustic ocean harmonic',
    category: 'HARMONIC',
    target: { A: 1.4, B: 2.25, C: -0.8, D: -0.6 },
    initial: { A: 2.2, B: 1.5, C: 0.2, D: 0.4 },
    energyRewardMW: 18,
    hasStormSurge: false,
  },
  {
    id: 4,
    name: 'Rogue Storm Surge',
    subtitle: 'Warning: sudden high-amplitude swells distort the target wave',
    category: 'STORM',
    target: { A: 2.1, B: 1.25, C: 1.0, D: 0.3 },
    initial: { A: 1.3, B: 1.75, C: -0.4, D: -0.5 },
    energyRewardMW: 20,
    hasStormSurge: true,
    surgeIntervalSec: 12,
    surgeTimeLimitSec: 26,
    surgeDelta: { A: 0.9, D: 0.6 },
  },
  {
    id: 5,
    name: 'Deep Trench Resonance',
    subtitle: 'Low-tide abyssal frequency under active storm pressure',
    category: 'STORM',
    target: { A: 2.5, B: 2.0, C: -1.4, D: -0.9 },
    initial: { A: 1.5, B: 1.2, C: 0.5, D: 0.3 },
    energyRewardMW: 22,
    hasStormSurge: true,
    surgeIntervalSec: 11,
    surgeTimeLimitSec: 24,
    surgeDelta: { A: 0.8, D: 0.7, C: 0.4 },
  },
  {
    id: 6,
    name: 'Supermoon Surge Lock',
    subtitle: 'Peak coastal harmonic resonance — full grid capacity',
    category: 'STORM',
    target: { A: 2.8, B: 2.5, C: 0.8, D: 0.5 },
    initial: { A: 1.4, B: 1.5, C: -1.0, D: -0.8 },
    energyRewardMW: 24,
    hasStormSurge: true,
    surgeIntervalSec: 10,
    surgeTimeLimitSec: 24,
    surgeDelta: { A: 0.6, D: -0.7, B: -0.25 },
  },
];

export const TOTAL_TARGET_MW = STAGES.reduce((acc, s) => acc + s.energyRewardMW, 0);

export function clampParam(key: ParamKey, val: number): number {
  const spec = PARAM_SPECS[key];
  const clamped = Math.max(spec.min, Math.min(spec.max, val));
  return Math.round(clamped * 100) / 100;
}

export function evalWave(x: number, p: WaveParams): number {
  return p.A * Math.sin(p.B * (x - p.C)) + p.D;
}

/**
 * Computes RMS error and normalized match quality (0..1) between player and target waves.
 * Sampling the waveform directly naturally respects periodic phase equivalence (C +/- k*T).
 */
export function evaluateWaveMatch(player: WaveParams, target: WaveParams): {
  rmsError: number;
  match: number;
  matchPercent: number;
  paramStatus: ParamLockStatus;
} {
  const samples = 128;
  let sumSq = 0;
  for (let i = 0; i <= samples; i++) {
    const x = X_MIN + (i / samples) * (X_MAX - X_MIN);
    const diff = evalWave(x, player) - evalWave(x, target);
    sumSq += diff * diff;
  }
  const rmsError = Math.sqrt(sumSq / (samples + 1));

  // Scale RMS error relative to target amplitude so gentle and tall waves feel equally fair
  const scale = Math.max(1.35, target.A * 0.95);
  const normalizedErr = rmsError / scale;
  // Smooth curve: 0 error -> 1.0, small error -> ~0.95+, large error -> approaches 0
  const match = Math.max(0, Math.min(1, Math.exp(-normalizedErr * 1.85)));
  const matchPercent = Math.round(match * 100);

  // Per-parameter status indicators for tactile LEDs
  const dA = Math.abs(player.A - target.A);
  const dB = Math.abs(player.B - target.B);
  const dD = Math.abs(player.D - target.D);

  // Periodic phase distance modulo target period T = 2*pi / target.B
  const periodT = TWO_PI / Math.max(0.1, target.B);
  let phaseDiff = Math.abs((player.C - target.C) % periodT);
  if (phaseDiff > periodT * 0.5) {
    phaseDiff = periodT - phaseDiff;
  }
  // Convert phase distance to radians of phase angle (B * deltaC)
  const phaseAngleErr = phaseDiff * target.B;

  const statusFor = (err: number, lockThresh: number, closeThresh: number): 'locked' | 'close' | 'off' => {
    if (err <= lockThresh) return 'locked';
    if (err <= closeThresh) return 'close';
    return 'off';
  };

  return {
    rmsError,
    match,
    matchPercent,
    paramStatus: {
      A: statusFor(dA, 0.14, 0.45),
      B: statusFor(dB, 0.08, 0.25),
      C: statusFor(phaseAngleErr, 0.22, 0.75),
      D: statusFor(dD, 0.14, 0.45),
    },
  };
}

export function formatSigned(val: number, decimals = 2): string {
  const fixed = Math.abs(val).toFixed(decimals);
  return val < -0.004 ? `- ${fixed}` : `+ ${fixed}`;
}

export function formatEquation(p: WaveParams): string {
  const aStr = p.A.toFixed(2);
  const bStr = p.B.toFixed(2);
  const cPart =
    Math.abs(p.C) < 0.005
      ? 'x'
      : p.C > 0
        ? `(x - ${p.C.toFixed(2)})`
        : `(x + ${Math.abs(p.C).toFixed(2)})`;
  const dPart =
    Math.abs(p.D) < 0.005 ? '' : ` ${formatSigned(p.D, 2)}`;
  return `y = ${aStr} sin(${bStr}${cPart})${dPart}`;
}

export function computePeriod(B: number): number {
  return TWO_PI / Math.max(0.1, B);
}
