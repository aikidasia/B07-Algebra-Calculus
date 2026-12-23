import type { AuditChoice, SolidSpec, SolidType } from './types';

export const SOLID_ORDER: SolidType[] = ['prism', 'cylinder', 'cone'];

export const SOLID_SPECS: Record<SolidType, SolidSpec> = {
  prism: {
    id: 'prism',
    name: 'OBLIQUE SQUARE PRISM',
    baseArea: 16,
    perpHeight: 10,
    volumeFactor: 1,
    formulaLabel: 'V = B · h',
    concreteDensity: 2.5,
    windTargetDeg: 28,
    windToleranceDeg: 6,
  },
  cylinder: {
    id: 'cylinder',
    name: 'OBLIQUE CYLINDER',
    baseArea: 20,
    perpHeight: 12,
    volumeFactor: 1,
    formulaLabel: 'V = B · h = πr²h',
    concreteDensity: 2.5,
    windTargetDeg: -26,
    windToleranceDeg: 6,
  },
  cone: {
    id: 'cone',
    name: 'OBLIQUE CONE',
    baseArea: 24,
    perpHeight: 12,
    volumeFactor: 1 / 3,
    formulaLabel: 'V = ⅓ · B · h',
    concreteDensity: 2.5,
    windTargetDeg: 30,
    windToleranceDeg: 6,
  },
};

export function computeSlantHeight(perpHeight: number, shearDeg: number): number {
  const rad = (Math.abs(shearDeg) * Math.PI) / 180;
  const horizontalShift = perpHeight * Math.tan(rad);
  return Math.hypot(perpHeight, horizontalShift);
}

export function computeVolume(spec: SolidSpec): number {
  return spec.baseArea * spec.perpHeight * spec.volumeFactor;
}

export function buildAuditChoices(spec: SolidSpec, currentShearDeg: number): {
  slantUsed: number;
  trueVolume: number;
  trueWeight: number;
  choices: AuditChoice[];
} {
  // Ensure a noticeable slant angle for the educational comparison even if user sheared back to 0
  const effectiveDeg = Math.abs(currentShearDeg) >= 14 ? currentShearDeg : spec.windTargetDeg;
  const slantUsed = Number(computeSlantHeight(spec.perpHeight, effectiveDeg).toFixed(1));
  const trueVolume = computeVolume(spec);
  const trueWeight = Math.round(trueVolume * spec.concreteDensity);

  const slantVolume = spec.baseArea * slantUsed * spec.volumeFactor;
  const slantWeight = Math.round(slantVolume * spec.concreteDensity);

  let thirdChoice: AuditChoice;
  if (spec.id === 'cone') {
    const noThirdWeight = Math.round(spec.baseArea * spec.perpHeight * spec.concreteDensity);
    thirdChoice = {
      id: 'factor',
      label: `${noThirdWeight} t  (B · h × ${spec.concreteDensity} t/m³ — forgot ⅓)`,
      kind: 'factor_trap',
      weightTons: noThirdWeight,
      explanation: `Too heavy! A cone holds ⅓ of a cylinder with the same base and height (V = ⅓·B·h = ${trueVolume} m³).`,
    };
  } else {
    const halfWeight = Math.round(trueWeight * 0.5);
    thirdChoice = {
      id: 'factor',
      label: `${halfWeight} t  (½ · B · h × ${spec.concreteDensity} t/m³)`,
      kind: 'factor_trap',
      weightTons: halfWeight,
      explanation: `Underestimated! Prisms and cylinders use V = B · h (no ½ factor), giving ${trueVolume} m³ and ${trueWeight} t.`,
    };
  }

  const correctChoice: AuditChoice = {
    id: 'correct',
    label: `${trueWeight} t  (${spec.formulaLabel} using h = ${spec.perpHeight} m)`,
    kind: 'correct',
    weightTons: trueWeight,
    explanation: `Exact! By Cavalieri's Principle, true volume uses perpendicular height h = ${spec.perpHeight} m → ${trueVolume} m³ × ${spec.concreteDensity} t/m³ = ${trueWeight} t.`,
  };

  const slantChoice: AuditChoice = {
    id: 'slant',
    label: `${slantWeight} t  (using Slant Height l = ${slantUsed} m)`,
    kind: 'slant_trap',
    weightTons: slantWeight,
    explanation: `OVERLOAD! Using Slant Height l = ${slantUsed} m overestimated concrete by +${slantWeight - trueWeight} t. Always use Perpendicular Height h = ${spec.perpHeight} m!`,
  };

  // Deterministic varied order per solid so correct answer isn't always first
  const choices =
    spec.id === 'prism'
      ? [slantChoice, correctChoice, thirdChoice]
      : spec.id === 'cylinder'
        ? [thirdChoice, slantChoice, correctChoice]
        : [correctChoice, slantChoice, thirdChoice];

  return { slantUsed, trueVolume, trueWeight, choices };
}
