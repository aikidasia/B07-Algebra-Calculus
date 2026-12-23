import type {
  CaseType,
  DispatchEvaluation,
  FlightLevelConfig,
  FlightLevelId,
  RescueMission,
  TriangleSolution,
  TrigLaw,
  WindVector,
} from '../types';

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

export const FLIGHT_LEVELS: Record<FlightLevelId, FlightLevelConfig> = {
  low: {
    id: 'low',
    label: 'LOW',
    altitudeLabel: 'FL100',
    fuelMultiplier: 0.85,
    speedMultiplier: 0.82,
    windResistance: 0.75,
  },
  mid: {
    id: 'mid',
    label: 'MID',
    altitudeLabel: 'FL240',
    fuelMultiplier: 1.0,
    speedMultiplier: 1.0,
    windResistance: 1.0,
  },
  high: {
    id: 'high',
    label: 'HIGH',
    altitudeLabel: 'FL380',
    fuelMultiplier: 1.35,
    speedMultiplier: 1.32,
    windResistance: 1.25,
  },
};

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function buildSolutionFromSidesAndA(
  sideA: number,
  sideB: number,
  sideC: number,
  angleADeg: number
): TriangleSolution {
  const radA = angleADeg * DEG2RAD;
  const bx = sideB * Math.cos(radA);
  const by = -sideB * Math.sin(radA); // Negative Y = North / Up on screen
  const cosB = Math.max(-1, Math.min(1, (sideA * sideA + sideC * sideC - sideB * sideB) / (2 * sideA * sideC)));
  const angleB = Math.acos(cosB) * RAD2DEG;
  const angleC = 180 - angleADeg - angleB;
  return {
    beaconLocal: { x: bx, y: by },
    sideA: round1(sideA),
    sideB: round1(sideB),
    sideC: round1(sideC),
    angleA: round1(angleADeg),
    angleB: round1(angleB),
    angleC: round1(angleC),
  };
}

function makeWind(missionId: number, rng: () => number): WindVector {
  const baseSpeed = missionId <= 2 ? 10 : Math.min(42, 12 + missionId * 3);
  const speedKt = Math.round(baseSpeed + rng() * 10);
  const headingDeg = Math.round((rng() * 360) / 15) * 15 % 360;
  return {
    speedKt,
    headingDeg,
    rad: (headingDeg - 90) * DEG2RAD,
  };
}

const SECTOR_NAMES = [
  'COASTAL DELTA',
  'EMERALD SHOALS',
  'NORTHERN STRAIT',
  'STORM CORRIDOR',
  'OUTER ATOLL',
  'IRON RIDGE',
  'PELAGIC BASIN',
  'SABLE PASSAGE',
  'CRESTLINE BAY',
  'ECHO ARCHIPELAGO',
];

function createSeededRng(seed: number): () => number {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function generateMission(missionId: number, runSeed = 1337): RescueMission {
  const rng = createSeededRng(runSeed + missionId * 7919);
  const sectorName = `SECTOR ${String(missionId).padStart(2, '0')} · ${SECTOR_NAMES[(missionId - 1) % SECTOR_NAMES.length]}`;
  const wind = makeWind(missionId, rng);
  const baselineTiltDeg = missionId === 1 ? 0 : Math.round((rng() * 20 - 10));

  // Progressive difficulty curriculum:
  // 1: Guided SAS (Law of Cosines)
  // 2: ASA (Law of Sines)
  // 3: Ambiguous SSA (2-solution twin-triangle!)
  // 4: SSS (Law of Cosines for angle)
  // 5: AAS (Law of Sines)
  // 6: SSA-1 (Unambiguous 1-solution SSA where a >= c!)
  // 7+: Procedural mix including SSA-2 and SSA-1
  let mode: 'SAS' | 'SSS' | 'ASA' | 'AAS' | 'SSA2' | 'SSA1';
  if (missionId === 1) mode = 'SAS';
  else if (missionId === 2) mode = 'ASA';
  else if (missionId === 3) mode = 'SSA2';
  else if (missionId === 4) mode = 'SSS';
  else if (missionId === 5) mode = 'AAS';
  else if (missionId === 6) mode = 'SSA1';
  else {
    const pool: Array<'SAS' | 'SSS' | 'ASA' | 'AAS' | 'SSA2' | 'SSA1'> = [
      'SSA2', 'SAS', 'ASA', 'SSS', 'SSA2', 'AAS', 'SSA1',
    ];
    mode = pool[Math.floor(rng() * pool.length)];
  }

  if (mode === 'SAS') {
    const c = missionId === 1 ? 80 : Math.round(68 + rng() * 34);
    const b = missionId === 1 ? 60 : Math.round(52 + rng() * 34);
    const A = missionId === 1 ? 52 : Math.round(38 + rng() * 54);
    const aExact = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A * DEG2RAD));
    const aRounded = round1(aExact);
    const primary = buildSolutionFromSidesAndA(aExact, b, c, A);

    return {
      id: missionId,
      sectorName,
      caseType: 'SAS',
      requiredLaw: 'cosines',
      isAmbiguousSSA: false,
      requiredPlanes: 1,
      baselineTiltDeg,
      knowns: [
        { symbol: 'b', label: 'Alpha→Beacon', value: b, unit: 'NM' },
        { symbol: 'c', label: 'Alpha↔Bravo', value: c, unit: 'NM' },
        { symbol: 'A', label: 'Alpha Bearing', value: A, unit: '°' },
      ],
      targetSymbol: 'a',
      targetDescription: 'Find side a (Bravo→Beacon)',
      targetUnit: 'NM',
      expectedValue: aRounded,
      primary,
      trueSiteIndex: 0,
      formulaText: 'a = √(b² + c² − 2bc·cos A)',
      substitutedText: `a = √(${b}² + ${c}² − 2(${b})(${c})·cos ${A}°)`,
      stepHintText: `a² ≈ ${round1(aExact * aExact)} → a ≈ ${aRounded} NM`,
      wind,
      guideTitle: missionId === 1 ? 'MISSION 01 · SAS TRIANGULATION' : undefined,
      guideText:
        missionId === 1
          ? 'Two sides (b, c) and their included angle A are known (SAS). Select Law of Cosines, enter side a (use Trig Helper if needed), and click Dispatch!'
          : undefined,
    };
  }

  if (mode === 'SSS') {
    // Generate valid oblique triangle with comfortable visual proportions
    const c = Math.round(74 + rng() * 28);
    const b = Math.round(54 + rng() * 28);
    const targetA = Math.round(42 + rng() * 56);
    const a = Math.round(Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(targetA * DEG2RAD)));
    const cosA = (b * b + c * c - a * a) / (2 * b * c);
    const exactA = Math.acos(Math.max(-1, Math.min(1, cosA))) * RAD2DEG;
    const roundedA = round1(exactA);
    const primary = buildSolutionFromSidesAndA(a, b, c, exactA);

    return {
      id: missionId,
      sectorName,
      caseType: 'SSS',
      requiredLaw: 'cosines',
      isAmbiguousSSA: false,
      requiredPlanes: 1,
      baselineTiltDeg,
      knowns: [
        { symbol: 'a', label: 'Bravo→Beacon', value: a, unit: 'NM' },
        { symbol: 'b', label: 'Alpha→Beacon', value: b, unit: 'NM' },
        { symbol: 'c', label: 'Alpha↔Bravo', value: c, unit: 'NM' },
      ],
      targetSymbol: 'A',
      targetDescription: 'Find angle A (Alpha Bearing)',
      targetUnit: '°',
      expectedValue: roundedA,
      primary,
      trueSiteIndex: 0,
      formulaText: 'A = arccos((b² + c² − a²) / (2bc))',
      substitutedText: `cos A = (${b}² + ${c}² − ${a}²) / (2·${b}·${c})`,
      stepHintText: `cos A ≈ ${cosA.toFixed(3)} → A ≈ ${roundedA}°`,
      wind,
    };
  }

  if (mode === 'ASA') {
    const c = missionId === 2 ? 90 : Math.round(72 + rng() * 32);
    const A = missionId === 2 ? 48 : Math.round(36 + rng() * 32);
    const B = missionId === 2 ? 62 : Math.round(42 + rng() * 32);
    const C = 180 - A - B;
    const bExact = (c * Math.sin(B * DEG2RAD)) / Math.sin(C * DEG2RAD);
    const aExact = (c * Math.sin(A * DEG2RAD)) / Math.sin(C * DEG2RAD);
    const bRounded = round1(bExact);
    const primary = buildSolutionFromSidesAndA(aExact, bExact, c, A);

    return {
      id: missionId,
      sectorName,
      caseType: 'ASA',
      requiredLaw: 'sines',
      isAmbiguousSSA: false,
      requiredPlanes: 1,
      baselineTiltDeg,
      knowns: [
        { symbol: 'A', label: 'Alpha Bearing', value: A, unit: '°' },
        { symbol: 'c', label: 'Alpha↔Bravo', value: c, unit: 'NM' },
        { symbol: 'B', label: 'Bravo Bearing', value: B, unit: '°' },
      ],
      targetSymbol: 'b',
      targetDescription: 'Find side b (Alpha→Beacon)',
      targetUnit: 'NM',
      expectedValue: bRounded,
      primary,
      trueSiteIndex: 0,
      formulaText: 'C = 180° − A − B;  b = c·sin(B) / sin(C)',
      substitutedText: `C = ${C}°;  b = ${c}·sin(${B}°) / sin(${C}°)`,
      stepHintText: `b ≈ ${bRounded} NM`,
      wind,
      guideTitle: missionId === 2 ? 'MISSION 02 · ASA LAW OF SINES' : undefined,
      guideText:
        missionId === 2
          ? 'Two angles (A, B) and the included baseline c are known (ASA). First find C = 180° − A − B, then apply Law of Sines!'
          : undefined,
    };
  }

  if (mode === 'AAS') {
    const A = Math.round(36 + rng() * 32);
    const B = Math.round(42 + rng() * 34);
    const C = 180 - A - B;
    const a = Math.round(58 + rng() * 26);
    const bExact = (a * Math.sin(B * DEG2RAD)) / Math.sin(A * DEG2RAD);
    const cExact = (a * Math.sin(C * DEG2RAD)) / Math.sin(A * DEG2RAD);
    const bRounded = round1(bExact);
    const primary = buildSolutionFromSidesAndA(a, bExact, cExact, A);

    return {
      id: missionId,
      sectorName,
      caseType: 'AAS',
      requiredLaw: 'sines',
      isAmbiguousSSA: false,
      requiredPlanes: 1,
      baselineTiltDeg,
      knowns: [
        { symbol: 'A', label: 'Alpha Bearing', value: A, unit: '°' },
        { symbol: 'B', label: 'Bravo Bearing', value: B, unit: '°' },
        { symbol: 'a', label: 'Bravo→Beacon', value: a, unit: 'NM' },
      ],
      targetSymbol: 'b',
      targetDescription: 'Find side b (Alpha→Beacon)',
      targetUnit: 'NM',
      expectedValue: bRounded,
      primary,
      trueSiteIndex: 0,
      formulaText: 'b / sin(B) = a / sin(A)  ⇒  b = a·sin(B) / sin(A)',
      substitutedText: `b = ${a}·sin(${B}°) / sin(${A}°)`,
      stepHintText: `b ≈ ${bRounded} NM`,
      wind,
    };
  }

  if (mode === 'SSA2') {
    // Ambiguous 2-solution SSA: A < 90° and h = c*sin(A) < a < c
    const A = missionId === 3 ? 34 : Math.round(28 + rng() * 18); // 28..46 deg
    const c = missionId === 3 ? 96 : Math.round(84 + rng() * 24);
    const h = c * Math.sin(A * DEG2RAD);
    // Pick a cleanly between h + 10 and c - 10 so both triangles are visually distinct
    const minA = h + Math.max(8, (c - h) * 0.28);
    const maxA = c - Math.max(8, (c - h) * 0.25);
    const a = missionId === 3 ? 72 : Math.round(minA + rng() * Math.max(4, maxA - minA));

    const sinC = (c * Math.sin(A * DEG2RAD)) / a;
    const C1 = Math.asin(Math.max(-1, Math.min(1, sinC))) * RAD2DEG;
    const C2 = 180 - C1;
    const B1 = 180 - A - C1;
    const B2 = 180 - A - C2;
    const b1 = (a * Math.sin(B1 * DEG2RAD)) / Math.sin(A * DEG2RAD);
    const b2 = (a * Math.sin(B2 * DEG2RAD)) / Math.sin(A * DEG2RAD);

    const primary = buildSolutionFromSidesAndA(a, b1, c, A);
    const secondary = buildSolutionFromSidesAndA(a, b2, c, A);
    const c1Rounded = round1(C1);
    const c2Rounded = round1(C2);

    return {
      id: missionId,
      sectorName,
      caseType: 'SSA',
      requiredLaw: 'sines',
      isAmbiguousSSA: true,
      requiredPlanes: 2,
      baselineTiltDeg,
      knowns: [
        { symbol: 'A', label: 'Alpha Bearing', value: A, unit: '°' },
        { symbol: 'c', label: 'Alpha↔Bravo', value: c, unit: 'NM' },
        { symbol: 'a', label: 'Bravo Range', value: a, unit: 'NM' },
      ],
      targetSymbol: 'C₁',
      targetDescription: 'Find acute angle C₁ (at Beacon)',
      targetUnit: '°',
      expectedValue: c1Rounded,
      alternateExpectedValue: c2Rounded,
      primary,
      secondary,
      trueSiteIndex: rng() < 0.5 ? 0 : 1,
      ssaAltitudeH: round1(h),
      formulaText: 'sin(C) = c·sin(A) / a  |  Check h = c·sin(A) < a < c',
      substitutedText: `sin(C) = ${c}·sin(${A}°) / ${a} ≈ ${sinC.toFixed(3)} (h ≈ ${round1(h)} NM)`,
      stepHintText: `C₁ ≈ ${c1Rounded}° & C₂ ≈ ${c2Rounded}° → 2 VALID SITES!`,
      wind,
      guideTitle: missionId === 3 ? 'ALERT · AMBIGUOUS SSA CASE!' : undefined,
      guideText:
        missionId === 3
          ? `Bravo's ${a} NM range arc cuts Alpha's bearing ray TWICE (h=${round1(h)} < a=${a} < c=${c}). Solve C₁ with Law of Sines AND toggle DUAL DISPATCH to search both C₁ and C₂!`
          : undefined,
    };
  }

  // SSA1: Unambiguous 1-solution SSA where a >= c (so only 1 intersection on forward ray)
  const A = Math.round(32 + rng() * 24);
  const c = Math.round(68 + rng() * 18);
  const a = Math.round(c + 12 + rng() * 18);
  const h = c * Math.sin(A * DEG2RAD);
  const sinC = (c * Math.sin(A * DEG2RAD)) / a;
  const C1 = Math.asin(Math.max(-1, Math.min(1, sinC))) * RAD2DEG;
  const B1 = 180 - A - C1;
  const b1 = (a * Math.sin(B1 * DEG2RAD)) / Math.sin(A * DEG2RAD);
  const primary = buildSolutionFromSidesAndA(a, b1, c, A);
  const c1Rounded = round1(C1);

  return {
    id: missionId,
    sectorName,
    caseType: 'SSA',
    requiredLaw: 'sines',
    isAmbiguousSSA: false,
    requiredPlanes: 1,
    baselineTiltDeg,
    knowns: [
      { symbol: 'A', label: 'Alpha Bearing', value: A, unit: '°' },
      { symbol: 'c', label: 'Alpha↔Bravo', value: c, unit: 'NM' },
      { symbol: 'a', label: 'Bravo Range', value: a, unit: 'NM' },
    ],
    targetSymbol: 'C',
    targetDescription: 'Find angle C (at Beacon)',
    targetUnit: '°',
    expectedValue: c1Rounded,
    primary,
    trueSiteIndex: 0,
    ssaAltitudeH: round1(h),
    formulaText: 'sin(C) = c·sin(A) / a  |  Check if a ≥ c (1 site)',
    substitutedText: `sin(C) = ${c}·sin(${A}°) / ${a} ≈ ${sinC.toFixed(3)} (a ≥ c → 1 site)`,
    stepHintText: `C ≈ ${c1Rounded}° (a ≥ c ⇒ 1 Valid Site)`,
    wind,
    guideTitle: missionId === 6 ? 'MISSION 06 · CHECK SSA GEOMETRY' : undefined,
    guideText:
      missionId === 6
        ? `Not every SSA case has two triangles! Here a (${a}) ≥ c (${c}), so Bravo's range ring only hits Alpha's ray once. Keep Single Plane dispatch!`
        : undefined,
  };
}

export function evaluateDispatch(
  mission: RescueMission,
  selectedLaw: TrigLaw | null,
  enteredValue: number,
  dispatchPlanes: 1 | 2,
  flightLevel: FlightLevelId,
  streak: number
): DispatchEvaluation {
  const fl = FLIGHT_LEVELS[flightLevel];
  const lawCorrect = selectedLaw === mission.requiredLaw;
  const tol = 0.55; // Generous ±0.5 tolerance for 1-decimal rounding
  const diffPrimary = Math.abs(enteredValue - mission.expectedValue);
  const diffAlt =
    mission.alternateExpectedValue !== undefined
      ? Math.abs(enteredValue - mission.alternateExpectedValue)
      : Infinity;
  const valueCorrect = Number.isFinite(enteredValue) && (diffPrimary <= tol || diffAlt <= tol);
  const dispatchCountCorrect = dispatchPlanes === mission.requiredPlanes;

  if (lawCorrect && valueCorrect && dispatchCountCorrect) {
    const baseScore = mission.isAmbiguousSSA ? 250 : 150;
    const streakBonus = Math.min(150, streak * 25);
    const flBonus = flightLevel === 'low' ? 20 : flightLevel === 'high' ? 35 : 0;
    const fuelRecovery = Math.round(12 / fl.fuelMultiplier);
    return {
      success: true,
      lawCorrect,
      valueCorrect,
      dispatchCountCorrect,
      fuelDelta: fuelRecovery,
      scoreDelta: baseScore + streakBonus + flBonus,
      headline: mission.isAmbiguousSSA
        ? 'DUAL RELAY LOCKED · AMBIGUITY CLEARED'
        : 'BEACON RELAY ESTABLISHED',
      detail: mission.isAmbiguousSSA
        ? `Both SSA sites (C₁=${mission.expectedValue}°, C₂=${mission.alternateExpectedValue}°) swept! +${baseScore + streakBonus + flBonus} pts, +${fuelRecovery}% fuel.`
        : `Exact fix confirmed (${mission.targetSymbol} = ${mission.expectedValue}${mission.targetUnit}). +${baseScore + streakBonus + flBonus} pts, +${fuelRecovery}% fuel.`,
      enteredValue,
      expectedValue: mission.expectedValue,
      dispatchPlanes,
    };
  }

  // Diagnostic failure messages & fuel penalty scaled by flight level
  let basePenalty = 20;
  const reasons: string[] = [];
  if (!lawCorrect) {
    basePenalty += 6;
    reasons.push(
      mission.requiredLaw === 'cosines'
        ? `${mission.caseType} requires Law of Cosines`
        : `${mission.caseType} requires Law of Sines`
    );
  }
  if (!valueCorrect) {
    basePenalty += 6;
    reasons.push(
      `fix off target (expected ${mission.expectedValue}${mission.targetUnit})`
    );
  }
  if (!dispatchCountCorrect) {
    basePenalty += 8;
    if (mission.requiredPlanes === 2) {
      reasons.push('missed 2nd SSA triangle site — enable Dual Dispatch');
    } else {
      reasons.push('unnecessary 2nd plane wasted fuel (only 1 valid site)');
    }
  }

  const fuelLoss = -Math.round(basePenalty * fl.fuelMultiplier);
  return {
    success: false,
    lawCorrect,
    valueCorrect,
    dispatchCountCorrect,
    fuelDelta: fuelLoss,
    scoreDelta: 0,
    headline: 'SEARCH VECTOR MISSED · FUEL DRAIN',
    detail: `${reasons.join('; ')}. (${fuelLoss}% fuel at ${fl.altitudeLabel})`,
    enteredValue,
    expectedValue: mission.expectedValue,
    dispatchPlanes,
  };
}
