export const PERFECT_SQUARES = [4, 9, 16, 25, 36, 49, 64, 81] as const;

export const CORE_COLORS: Record<number, number> = {
  2: 0x38f6ff, // cyan
  3: 0x34f5a8, // emerald
  5: 0xfbbf24, // amber
  6: 0xf472b6, // rose-magenta
  7: 0x818cf8, // indigo-sky
  10: 0xa3e635, // lime
};

export function getCoreColor(core: number): number {
  return CORE_COLORS[core] ?? 0x7dd3fc;
}

export function getCoreHex(core: number): string {
  const num = getCoreColor(core);
  return `#${num.toString(16).padStart(6, '0')}`;
}

export interface RadicalInfo {
  coeff: number;
  core: number;
  largestSquare: number;
  isSimplified: boolean;
}

export function analyzeRadical(coeff: number, radicand: number): RadicalInfo {
  let largestSquare = 1;
  const maxRoot = Math.floor(Math.sqrt(radicand));
  for (let r = maxRoot; r >= 2; r--) {
    const sq = r * r;
    if (radicand % sq === 0) {
      largestSquare = sq;
      break;
    }
  }
  const core = radicand / largestSquare;
  const root = Math.round(Math.sqrt(largestSquare));
  return {
    coeff: coeff * root,
    core,
    largestSquare,
    isSimplified: largestSquare === 1,
  };
}

export interface FactorResult {
  valid: boolean;
  newCoeff: number;
  newRadicand: number;
  extractedRoot: number;
  isNowSimplified: boolean;
  wasMaxFactor: boolean;
}

export function applySquareFactor(
  coeff: number,
  radicand: number,
  square: number,
): FactorResult {
  if (square <= 1 || radicand % square !== 0) {
    return {
      valid: false,
      newCoeff: coeff,
      newRadicand: radicand,
      extractedRoot: 1,
      isNowSimplified: false,
      wasMaxFactor: false,
    };
  }
  const extractedRoot = Math.round(Math.sqrt(square));
  const newCoeff = coeff * extractedRoot;
  const newRadicand = radicand / square;
  const after = analyzeRadical(newCoeff, newRadicand);
  return {
    valid: true,
    newCoeff,
    newRadicand,
    extractedRoot,
    isNowSimplified: after.isSimplified,
    wasMaxFactor: after.isSimplified,
  };
}

export function formatRadical(coeff: number, radicand: number): string {
  if (radicand === 1) {
    return `${coeff}`;
  }
  return coeff > 1 ? `${coeff}√${radicand}` : `√${radicand}`;
}

export interface CrystalSpec {
  coeff: number;
  radicand: number;
}

// Curated educational pool grouped by radical core and difficulty tier
const RADICAND_BY_CORE: Record<number, { tier: number; radicand: number; coeff?: number }[]> = {
  2: [
    { tier: 1, radicand: 8 },
    { tier: 1, radicand: 18 },
    { tier: 1, radicand: 32 },
    { tier: 1, radicand: 50 },
    { tier: 1, radicand: 72 },
    { tier: 2, radicand: 98 },
    { tier: 2, radicand: 128 },
    { tier: 3, radicand: 162 },
    { tier: 3, radicand: 18, coeff: 2 },
  ],
  3: [
    { tier: 1, radicand: 12 },
    { tier: 1, radicand: 27 },
    { tier: 1, radicand: 48 },
    { tier: 1, radicand: 75 },
    { tier: 2, radicand: 108 },
    { tier: 2, radicand: 147 },
    { tier: 3, radicand: 192 },
    { tier: 3, radicand: 12, coeff: 2 },
  ],
  5: [
    { tier: 1, radicand: 20 },
    { tier: 1, radicand: 45 },
    { tier: 2, radicand: 80 },
    { tier: 2, radicand: 125 },
    { tier: 3, radicand: 180 },
    { tier: 3, radicand: 20, coeff: 3 },
  ],
  6: [
    { tier: 2, radicand: 24 },
    { tier: 2, radicand: 54 },
    { tier: 2, radicand: 96 },
    { tier: 3, radicand: 150 },
  ],
  7: [
    { tier: 2, radicand: 28 },
    { tier: 2, radicand: 63 },
    { tier: 3, radicand: 112 },
    { tier: 3, radicand: 175 },
  ],
};

export function generateCrystalSpec(wave: number, existingCores: number[]): CrystalSpec {
  const maxTier = wave <= 1 ? 1 : wave <= 3 ? 2 : 3;
  const availableCores = wave <= 1 ? [2, 3, 5] : wave <= 2 ? [2, 3, 5, 6] : [2, 3, 5, 6, 7];

  // Bias 68% toward matching an existing core on the board so mergeable pairs form naturally
  let chosenCore: number;
  const validExisting = existingCores.filter((c) => availableCores.includes(c));
  if (validExisting.length > 0 && Math.random() < 0.68) {
    chosenCore = validExisting[Math.floor(Math.random() * validExisting.length)];
  } else {
    chosenCore = availableCores[Math.floor(Math.random() * availableCores.length)];
  }

  const candidates = (RADICAND_BY_CORE[chosenCore] ?? RADICAND_BY_CORE[2]).filter(
    (item) => item.tier <= maxTier,
  );
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  return {
    coeff: pick.coeff ?? 1,
    radicand: pick.radicand,
  };
}
