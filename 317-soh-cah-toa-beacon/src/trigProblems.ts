import type { ProblemKind, SideInfo, SideKey, SideLabel, TrigProblem, TrigRatio } from './types';

const SHIPS: Array<{ texture: 'ship_trawler' | 'ship_sailboat' | 'ship_tugboat'; name: string }> = [
  { texture: 'ship_trawler', name: 'Fishing Trawler' },
  { texture: 'ship_sailboat', name: 'Coastal Sloop' },
  { texture: 'ship_tugboat', name: 'Harbor Tug' },
];

const CLEAN_ANGLES = [24, 28, 30, 32, 35, 38, 40, 42, 45, 48, 52, 55, 58, 62];

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function generateTrigProblem(rescueIndex: number, rng: () => number = Math.random): TrigProblem {
  // Progressive curriculum:
  // 0-1: Angle of Elevation (standard sin/cos/tan)
  // 2-3: Mix of Elevation & Depression
  // 4+: Full mix including Tower-Angle (where O is horizontal!) & Inverse Trig (find missing angle)
  let kind: ProblemKind = 'elevation';
  let isInverse = false;

  if (rescueIndex < 2) {
    kind = 'elevation';
    isInverse = false;
  } else if (rescueIndex < 4) {
    kind = rescueIndex % 2 === 0 ? 'depression' : 'elevation';
    isInverse = false;
  } else {
    const roll = rng();
    if (roll < 0.36) kind = 'elevation';
    else if (roll < 0.72) kind = 'depression';
    else kind = 'tower';

    // ~38% inverse trig once unlocked
    isInverse = rng() < 0.38;
  }

  const angleDeg = pick(CLEAN_ANGLES, rng);
  const rad = (angleDeg * Math.PI) / 180;

  // Choose realistic lighthouse + cliff vertical height in meters
  const verticalMeters = Math.round(36 + rng() * 44); // 36m - 80m
  let horizontalMeters: number;
  let hypMeters: number;

  // In 'elevation' and 'depression', angle is measured from horizontal, so tan(theta) = vertical / horizontal
  // In 'tower', angle is measured from the vertical lighthouse wall, so tan(theta) = horizontal / vertical
  if (kind === 'tower') {
    horizontalMeters = round1(verticalMeters * Math.tan(rad));
    hypMeters = round1(verticalMeters / Math.cos(rad));
  } else {
    horizontalMeters = round1(verticalMeters / Math.tan(rad));
    hypMeters = round1(verticalMeters / Math.sin(rad));
  }

  // Clamp visual distance factor cleanly for nice screen composition
  const ratioHorizToVert = horizontalMeters / verticalMeters;
  const visualDistanceFactor = Math.max(0.42, Math.min(0.86, 0.36 + ratioHorizToVert * 0.24));

  // Determine O, A, H labels based on reference angle location
  const labelMap: Record<SideKey, SideLabel> =
    kind === 'tower'
      ? { vertical: 'A', horizontal: 'O', hypotenuse: 'H' }
      : { vertical: 'O', horizontal: 'A', hypotenuse: 'H' };

  // Choose which two sides are involved in the trig ratio
  type RatioBase = 'sin' | 'cos' | 'tan';
  const baseChoices: RatioBase[] = ['sin', 'cos', 'tan'];
  const baseRatio: RatioBase = pick(baseChoices, rng);

  // Pair of labels connected by baseRatio:
  // sin -> O & H, cos -> A & H, tan -> O & A
  const pairLabels: [SideLabel, SideLabel] =
    baseRatio === 'sin' ? ['O', 'H'] : baseRatio === 'cos' ? ['A', 'H'] : ['O', 'A'];

  const labelToSideKey = (lbl: SideLabel): SideKey => {
    if (labelMap.vertical === lbl) return 'vertical';
    if (labelMap.horizontal === lbl) return 'horizontal';
    return 'hypotenuse';
  };

  const sideA = labelToSideKey(pairLabels[0]);
  const sideB = labelToSideKey(pairLabels[1]);

  let knownSides: SideKey[];
  let unknownSide: SideKey | null = null;
  let answerValue: number;
  let answerUnit: 'm' | '°';

  const lengths: Record<SideKey, number> = {
    vertical: verticalMeters,
    horizontal: horizontalMeters,
    hypotenuse: hypMeters,
  };

  if (isInverse) {
    // Both sides in the pair are known; the angle is unknown
    knownSides = [sideA, sideB];
    unknownSide = null;
    answerValue = angleDeg;
    answerUnit = '°';
  } else {
    // One of the pair is known, the other is unknown (?)
    const firstIsKnown = rng() < 0.5;
    const knownKey = firstIsKnown ? sideA : sideB;
    unknownSide = firstIsKnown ? sideB : sideA;
    knownSides = [knownKey];
    answerValue = lengths[unknownSide];
    answerUnit = 'm';
  }

  const makeSideInfo = (key: SideKey): SideInfo => {
    const known = knownSides.includes(key);
    const isUnknownTarget = unknownSide === key;
    const val = lengths[key];
    const displayText = known ? `${val} m` : isUnknownTarget ? '? m' : '—';
    return {
      key,
      correctLabel: labelMap[key],
      lengthMeters: val,
      known,
      isUnknownTarget,
      displayText,
    };
  };

  const sides: Record<SideKey, SideInfo> = {
    vertical: makeSideInfo('vertical'),
    horizontal: makeSideInfo('horizontal'),
    hypotenuse: makeSideInfo('hypotenuse'),
  };

  const correctRatio: TrigRatio = isInverse
    ? baseRatio === 'sin'
      ? 'arcsin'
      : baseRatio === 'cos'
        ? 'arccos'
        : 'arctan'
    : baseRatio;

  const ratioOptions: [TrigRatio, TrigRatio, TrigRatio] = isInverse
    ? ['arcsin', 'arccos', 'arctan']
    : ['sin', 'cos', 'tan'];

  const ship = SHIPS[rescueIndex % SHIPS.length];

  const badgeText = isInverse
    ? kind === 'depression'
      ? 'Inverse Trig · Depression'
      : kind === 'tower'
        ? 'Inverse Trig · Tower Angle'
        : 'Inverse Trig · Elevation'
    : kind === 'depression'
      ? 'Angle of Depression'
      : kind === 'tower'
        ? 'Tower Sighting Angle'
        : 'Angle of Elevation';

  const summaryText = isInverse
    ? `Find the missing angle θ using ${pairLabels[0]} and ${pairLabels[1]}.`
    : `Find ${sides[unknownSide!].correctLabel} (?) using ${sides[knownSides[0]].correctLabel} = ${sides[knownSides[0]].lengthMeters} m and θ = ${angleDeg}°.`;

  return {
    id: rescueIndex + 1,
    kind,
    isInverse,
    angleDeg,
    shipTexture: ship.texture,
    shipName: ship.name,
    sides,
    correctRatio,
    ratioOptions,
    visualDistanceFactor,
    badgeText,
    summaryText,
    answerValue,
    answerUnit,
  };
}

export function buildEquationPreview(problem: TrigProblem, chosen: TrigRatio): string {
  const pair: [SideLabel, SideLabel] =
    chosen === 'sin' || chosen === 'arcsin'
      ? ['O', 'H']
      : chosen === 'cos' || chosen === 'arccos'
        ? ['A', 'H']
        : ['O', 'A'];

  const findByLabel = (lbl: SideLabel): SideInfo => {
    const all = Object.values(problem.sides);
    return all.find((s) => s.correctLabel === lbl)!;
  };

  const numSide = findByLabel(pair[0]);
  const denSide = findByLabel(pair[1]);
  const numStr = numSide.known ? `${numSide.lengthMeters}` : numSide.isUnknownTarget ? '?' : pair[0];
  const denStr = denSide.known ? `${denSide.lengthMeters}` : denSide.isUnknownTarget ? '?' : pair[1];

  if (problem.isInverse) {
    return `θ = ${chosen}(${numStr} / ${denStr})`;
  }
  return `${chosen}(${problem.angleDeg}°) = ${numStr} / ${denStr}`;
}

export interface MissOutcome {
  type: 'short' | 'overshoot';
  landingFactor: number; // < 1.0 means short of ship, > 1.0 means past ship
  hint: string;
}

export function evaluateWrongRatio(problem: TrigProblem, chosen: TrigRatio): MissOutcome {
  // Determine whether the flare drops short or overshoots based on ratio comparison
  const order: Record<TrigRatio, number> = {
    sin: 0,
    cos: 1,
    tan: 2,
    arcsin: 0,
    arccos: 1,
    arctan: 2,
  };
  const isShort = order[chosen] < order[problem.correctRatio] || (chosen === 'tan' && problem.correctRatio === 'sin');
  const type: 'short' | 'overshoot' = isShort ? 'short' : 'overshoot';
  const landingFactor = isShort ? 0.56 : 1.24;

  const mnemonic =
    problem.correctRatio === 'sin' || problem.correctRatio === 'arcsin'
      ? 'O & H → SOH (sin)'
      : problem.correctRatio === 'cos' || problem.correctRatio === 'arccos'
        ? 'A & H → CAH (cos)'
        : 'O & A → TOA (tan)';

  const prefix = isShort ? 'Flare fell short!' : 'Flare overshot the vessel!';
  const hint = problem.isInverse
    ? `${prefix} Known sides are ${mnemonic.split(' → ')[0]} — try the matching inverse ratio.`
    : `${prefix} Check which two sides are given & target (${mnemonic.split(' → ')[0]}).`;

  return { type, landingFactor, hint };
}
