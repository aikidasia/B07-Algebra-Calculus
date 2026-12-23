import type { DataPoint, MissionConfig, SlopeChallenge } from './types';

/** Deterministic mulberry32 PRNG for reproducible, balanced telemetry datasets */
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

/** Generate zero-mean balanced random noise that looks genuinely random on the residual plot */
function generateBalancedNoise(count: number, amplitude: number, seed: number): number[] {
  const rng = mulberry32(seed);
  const raw: number[] = [];
  for (let i = 0; i < count; i++) {
    // Approximate Gaussian via sum of 3 uniforms
    const g = (rng() + rng() + rng() - 1.5) * 1.15;
    // Alternate slight polarity nudge so small-N residuals don't accidentally look curved
    const alt = i % 2 === 0 ? 0.25 : -0.25;
    raw.push((g * 0.78 + alt * (0.4 + rng() * 0.6)) * amplitude);
  }
  const mean = raw.reduce((s, v) => s + v, 0) / count;
  return raw.map((v) => v - mean);
}

function buildDataset(
  xValues: number[],
  fn: (x: number) => number,
  noiseAmp: number,
  seed: number
): DataPoint[] {
  const noise = generateBalancedNoise(xValues.length, noiseAmp, seed);
  return xValues.map((x, idx) => ({
    x,
    y: Number((fn(x) + noise[idx]).toFixed(2)),
  }));
}

export function createMissions(runVariant = 0): MissionConfig[] {
  const s = runVariant * 97;

  // Mission 1: Linear (low noise) — Thruster Velocity vs Burn Time
  const m1X = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const m1Points = buildDataset(m1X, (x) => 12 + 3.4 * x, 1.5, 101 + s);

  // Mission 2: Quadratic (upward) — Atmospheric Entry Heat vs Descent Time
  // Classic Algebra 1 lesson: Linear R^2 is ~0.93, but residual plot is a crisp U-shape!
  const m2X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const m2Points = buildDataset(m2X, (x) => 18 + 0.9 * x + 0.72 * x * x, 2.2, 202 + s);

  // Mission 3: Exponential (growth) — Ion Thruster Surge vs Reactor Charge
  // Linear leaves a sharp U-curve; Quadratic also shows slight S-curve residuals.
  const m3X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const m3Points = buildDataset(m3X, (x) => 4.5 * Math.exp(0.28 * x), 1.9, 303 + s);

  // Mission 4: Quadratic (downward arc) — Lunar Descent Trajectory
  const m4X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const m4Points = buildDataset(
    m4X,
    (x) => 24 + 13.5 * x - 0.85 * x * x,
    2.1,
    404 + s
  );

  // Mission 5: Exponential (decay) — Deep-Space Signal Attenuation
  const m5X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const m5Points = buildDataset(m5X, (x) => 115 * Math.exp(-0.24 * x) + 4, 1.8, 505 + s);

  // Mission 6: Linear (higher realistic sensor noise) — Relativistic Drift Sensor
  // Tests recognizing random residual scatter around zero without overfitting!
  const m6X = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
  const m6Points = buildDataset(m6X, (x) => 85 - 3.6 * x, 4.2, 606 + s);

  return [
    {
      id: 1,
      code: 'TLM-01',
      title: 'Orbital Drift Calibration',
      subtitle: 'Thruster Velocity vs. Burn Time',
      xLabel: 'Burn Time',
      yLabel: 'Velocity',
      xUnit: 's',
      yUnit: 'm/s',
      trueModel: 'linear',
      initialModel: 'linear',
      points: m1Points,
      briefing: 'Inspect the residuals around zero. Random scatter confirms the physics model.',
    },
    {
      id: 2,
      code: 'TLM-02',
      title: 'Atmospheric Entry Heat',
      subtitle: 'Heat-Shield Temp vs. Descent Time',
      xLabel: 'Descent Time',
      yLabel: 'Shield Temp',
      xUnit: 's',
      yUnit: '°C',
      trueModel: 'quadratic',
      initialModel: 'linear',
      points: m2Points,
      briefing: 'High R² can deceive! Check the residual plot for a telltale U-shaped curve.',
    },
    {
      id: 3,
      code: 'TLM-03',
      title: 'Ion Thruster Surge',
      subtitle: 'Thrust Output vs. Reactor Charge',
      xLabel: 'Charge Time',
      yLabel: 'Thrust',
      xUnit: 's',
      yUnit: 'kN',
      trueModel: 'exponential',
      initialModel: 'linear',
      points: m3Points,
      gremlinRaid: true,
      briefing: 'Compare Quadratic vs. Exponential residuals closely to isolate rapid growth.',
    },
    {
      id: 4,
      code: 'TLM-04',
      title: 'Lunar Descent Arc',
      subtitle: 'Craft Altitude vs. Approach Time',
      xLabel: 'Approach',
      yLabel: 'Altitude',
      xUnit: 'min',
      yUnit: 'km',
      trueModel: 'quadratic',
      initialModel: 'exponential',
      points: m4Points,
      briefing: 'Reject models that produce an inverted-U residual wave and lock the true arc.',
    },
    {
      id: 5,
      code: 'TLM-05',
      title: 'Deep-Space Signal Decay',
      subtitle: 'Carrier Strength vs. Orbital Distance',
      xLabel: 'Distance',
      yLabel: 'Signal',
      xUnit: 'AU',
      yUnit: 'mW',
      trueModel: 'exponential',
      initialModel: 'quadratic',
      points: m5Points,
      gremlinRaid: true,
      briefing: 'Signal drops rapidly then levels off. Watch for subtle residual curvature.',
    },
    {
      id: 6,
      code: 'TLM-06',
      title: 'Relativistic Drift Sensor',
      subtitle: 'Gyro Offset vs. Orbit Cycle (High Noise)',
      xLabel: 'Orbit Cycle',
      yLabel: 'Gyro Offset',
      xUnit: 'orb',
      yUnit: 'mm',
      trueModel: 'linear',
      initialModel: 'exponential',
      points: m6Points,
      briefing: 'Heavy sensor noise lowers R², yet true residuals still scatter randomly around 0.',
    },
  ];
}

/**
 * Create a fast, mental-math-friendly slope challenge anchored to the current plot's scale.
 * Always yields a clean integer or half-integer slope so feeding the alien is snappy and fun!
 */
export function createSlopeChallenge(points: DataPoint[], seed: number): SlopeChallenge {
  const rng = mulberry32(seed);
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.floor(Math.min(...xs));
  const maxX = Math.ceil(Math.max(...xs));
  const minY = Math.floor(Math.min(...ys));
  const maxY = Math.ceil(Math.max(...ys));

  const ySpan = Math.max(10, maxY - minY);
  const possibleRuns = [2, 3, 4, 5];
  const run = possibleRuns[Math.floor(rng() * possibleRuns.length)];

  // Choose clean slopes scaled to the plot's Y range so both points sit visibly inside the monitor
  const candidateSlopes =
    ySpan > 60
      ? [4, 5, 6, -4, -5, 3, -3, 2]
      : ySpan > 30
        ? [2, 3, 4, -2, -3, 1.5, -1.5, 2.5]
        : [1, 2, 3, -1, -2, 0.5, 1.5, -1.5];

  // Filter slopes whose rise fits comfortably inside the plot's y-range
  const validSlopes = candidateSlopes.filter((sl) => {
    const rise = sl * run;
    return Number.isInteger(rise) && Math.abs(rise) <= ySpan * 0.65 && Math.abs(rise) >= 2;
  });
  const answer =
    validSlopes.length > 0
      ? validSlopes[Math.floor(rng() * validSlopes.length)]
      : 2;
  const rise = answer * run;

  const maxStartX = Math.max(minX + 1, maxX - run - 1);
  const x1 = minX + 1 + Math.floor(rng() * Math.max(1, maxStartX - minX));
  const x2 = x1 + run;

  // Position y1 so both y1 and y2 stay well inside [minY, maxY]
  const lowY = Math.ceil(minY + ySpan * 0.18 + (rise < 0 ? Math.abs(rise) : 0));
  const highY = Math.floor(maxY - ySpan * 0.18 - (rise > 0 ? rise : 0));
  const y1 =
    highY > lowY
      ? lowY + Math.floor(rng() * (highY - lowY + 1))
      : Math.round((minY + maxY) / 2 - rise / 2);
  const y2 = y1 + rise;

  // Generate 3 smart, distinct distractors (e.g., wrong sign, inverted run/rise, off-by-1)
  const distractorPool: number[] = [
    -answer,
    Number((answer + 1).toFixed(2)),
    Number((answer - 1).toFixed(2)),
    Number((answer + 2).toFixed(2)),
    Number((answer - 2).toFixed(2)),
    Number((answer * 2).toFixed(2)),
  ];
  if (Math.abs(rise) > 0) {
    const inv = Number((run / rise).toFixed(2));
    if (Number.isInteger(inv * 2)) distractorPool.push(inv);
  }

  const choiceSet = new Set<number>([answer]);
  for (const d of distractorPool) {
    if (choiceSet.size >= 4) break;
    if (d !== answer && Number.isFinite(d) && Math.abs(d) <= 20) {
      choiceSet.add(d);
    }
  }
  let fallback = 1;
  while (choiceSet.size < 4) {
    if (!choiceSet.has(answer + fallback)) choiceSet.add(answer + fallback);
    fallback++;
  }

  // Deterministic shuffle
  const choices = Array.from(choiceSet);
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }

  return {
    p1: { x: x1, y: y1 },
    p2: { x: x2, y: y2 },
    rise,
    run,
    answer,
    choices,
    hintShown: false,
    attempts: 0,
  };
}
