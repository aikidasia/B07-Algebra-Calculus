import type {
  ActiveTile,
  CancellationPair,
  ChainEvaluation,
  ContractDef,
  HintRecommendation,
  MismatchInfo,
  UnitTerm,
} from '../types';

const SUPERSCRIPTS: Record<number, string> = {
  2: '²',
  3: '³',
  4: '⁴',
  5: '⁵',
};

export function getEffectiveNum(tile: ActiveTile): UnitTerm {
  return tile.flipped ? tile.den : tile.num;
}

export function getEffectiveDen(tile: ActiveTile): UnitTerm {
  return tile.flipped ? tile.num : tile.den;
}

export function cloneUnits(units: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(units)) {
    if (v > 0) out[k] = v;
  }
  return out;
}

export function formatUnitMap(units: Record<string, number>): string {
  const entries = Object.entries(units).filter(([, p]) => p > 0);
  if (entries.length === 0) return '1';
  return entries
    .map(([u, p]) => (p === 1 ? u : `${u}${SUPERSCRIPTS[p] ?? `^${p}`}`))
    .join(' · ');
}

export function formatCompoundUnit(
  num: Record<string, number>,
  den: Record<string, number>
): string {
  const numEntries = Object.entries(num).filter(([, p]) => p > 0);
  const denEntries = Object.entries(den).filter(([, p]) => p > 0);

  const numStr =
    numEntries.length === 0
      ? '1'
      : numEntries
          .map(([u, p]) => (p === 1 ? u : `${u}${SUPERSCRIPTS[p] ?? `^${p}`}`))
          .join('·');

  if (denEntries.length === 0) return numStr;

  const denParts = denEntries.map(([u, p]) =>
    p === 1 ? u : `${u}${SUPERSCRIPTS[p] ?? `^${p}`}`
  );
  const denStr = denParts.length > 1 ? `(${denParts.join('·')})` : denParts[0];
  return `${numStr} / ${denStr}`;
}

export function formatTermText(term: UnitTerm): string {
  const valStr =
    term.displayValue !== undefined
      ? term.displayValue
      : formatCompactNumber(term.value);
  const unitStr = formatUnitMap(term.units);
  if (unitStr === '1') return valStr;
  return `${valStr} ${unitStr}`;
}

export function formatCompactNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 10000 && Number.isInteger(n)) {
    return n.toLocaleString('en-US');
  }
  const rounded = Math.round(n * 10000) / 10000;
  return String(rounded);
}

export function formatFinalValue(
  value: number,
  precision: number,
  prefix?: string
): string {
  const factor = Math.pow(10, precision);
  const rounded = Math.round(value * factor) / factor;
  const str =
    precision === 0
      ? Math.round(rounded).toLocaleString('en-US')
      : rounded.toFixed(precision).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m));
  return prefix ? `${prefix}${str}` : str;
}

export function unitsEqual(
  a: Record<string, number>,
  b: Record<string, number>
): boolean {
  const aKeys = Object.keys(a).filter((k) => (a[k] ?? 0) > 0);
  const bKeys = Object.keys(b).filter((k) => (b[k] ?? 0) > 0);
  if (aKeys.length !== bKeys.length) return false;
  for (const k of aKeys) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

/**
 * Evaluates a conversion rail left-to-right:
 * - Chain index 0 is contract.startRate
 * - Chain indices 1..k are placed tiles sorted by rail slot index
 * - Cancels matching units diagonally (numerator vs denominator), preferring nearest left-to-right neighbor
 * - Detects misoriented tiles where a tile introduces a unit on the SAME side as an existing uncancelled unit
 *   (e.g. km in num next to km in num -> km² / ...) or fails to cancel anything when it could if flipped.
 */
export function evaluateChain(
  contract: ContractDef,
  allTiles: ActiveTile[]
): ChainEvaluation {
  const placed = allTiles
    .filter((t): t is ActiveTile & { slotIndex: number } => t.slotIndex !== null)
    .sort((a, b) => a.slotIndex - b.slotIndex)
    .map((tile) => ({ slotIndex: tile.slotIndex, tile }));

  // Build chain items: index 0 is startRate, 1..k are placed tiles
  const chainTerms: Array<{ num: UnitTerm; den: UnitTerm }> = [
    { num: contract.startRate.num, den: contract.startRate.den },
    ...placed.map((p) => ({
      num: getEffectiveNum(p.tile),
      den: getEffectiveDen(p.tile),
    })),
  ];

  // Track uncancelled unit counts per chain node
  const remNumPerNode = chainTerms.map((t) => cloneUnits(t.num.units));
  const remDenPerNode = chainTerms.map((t) => cloneUnits(t.den.units));
  const cancelledUnits = chainTerms.map(() => ({
    num: {} as Record<string, number>,
    den: {} as Record<string, number>,
  }));

  const cancellations: CancellationPair[] = [];
  const mismatches: MismatchInfo[] = [];

  // Calculate numeric value left-to-right
  let numericValue = contract.startRate.num.value / contract.startRate.den.value;

  for (let i = 1; i < chainTerms.length; i++) {
    const term = chainTerms[i];
    numericValue *= term.num.value / term.den.value;

    let cancelledWithPrevious = false;

    // 1) Try cancelling this tile's DENOMINATOR against earlier NUMERATORS (prefer closest previous tile)
    for (const unit of Object.keys(remDenPerNode[i])) {
      while ((remDenPerNode[i][unit] ?? 0) > 0) {
        let matchedPrev = -1;
        for (let prev = i - 1; prev >= 0; prev--) {
          if ((remNumPerNode[prev][unit] ?? 0) > 0) {
            matchedPrev = prev;
            break;
          }
        }
        if (matchedPrev === -1) break;

        remNumPerNode[matchedPrev][unit]--;
        remDenPerNode[i][unit]--;
        cancelledUnits[matchedPrev].num[unit] =
          (cancelledUnits[matchedPrev].num[unit] ?? 0) + 1;
        cancelledUnits[i].den[unit] = (cancelledUnits[i].den[unit] ?? 0) + 1;

        cancellations.push({
          fromChainIdx: matchedPrev,
          fromSide: 'num',
          toChainIdx: i,
          toSide: 'den',
          unit,
          adjacent: matchedPrev === i - 1,
        });
        cancelledWithPrevious = true;
      }
    }

    // 2) Try cancelling this tile's NUMERATOR against earlier DENOMINATORS (prefer closest previous tile)
    for (const unit of Object.keys(remNumPerNode[i])) {
      while ((remNumPerNode[i][unit] ?? 0) > 0) {
        let matchedPrev = -1;
        for (let prev = i - 1; prev >= 0; prev--) {
          if ((remDenPerNode[prev][unit] ?? 0) > 0) {
            matchedPrev = prev;
            break;
          }
        }
        if (matchedPrev === -1) break;

        remDenPerNode[matchedPrev][unit]--;
        remNumPerNode[i][unit]--;
        cancelledUnits[matchedPrev].den[unit] =
          (cancelledUnits[matchedPrev].den[unit] ?? 0) + 1;
        cancelledUnits[i].num[unit] = (cancelledUnits[i].num[unit] ?? 0) + 1;

        cancellations.push({
          fromChainIdx: matchedPrev,
          fromSide: 'den',
          toChainIdx: i,
          toSide: 'num',
          unit,
          adjacent: matchedPrev === i - 1,
        });
        cancelledWithPrevious = true;
      }
    }

    // 3) Detect misorientation on this tile!
    // Gather cumulative remaining units up to index i
    const cumNum: Record<string, number> = {};
    const cumDen: Record<string, number> = {};
    for (let k = 0; k <= i; k++) {
      for (const [u, p] of Object.entries(remNumPerNode[k])) {
        if (p > 0) cumNum[u] = (cumNum[u] ?? 0) + p;
      }
      for (const [u, p] of Object.entries(remDenPerNode[k])) {
        if (p > 0) cumDen[u] = (cumDen[u] ?? 0) + p;
      }
    }

    // Check if this tile stacked a unit on the SAME side as an earlier uncancelled unit
    // (producing e.g. km^2 or hr^2 when target doesn't want that higher power)
    let stackedUnit: string | null = null;
    for (const u of Object.keys(remNumPerNode[i])) {
      if ((remNumPerNode[i][u] ?? 0) > 0) {
        const targetPow = contract.targetUnits.num[u] ?? 0;
        const prevHas = (cumNum[u] ?? 0) > remNumPerNode[i][u];
        if (prevHas && (cumNum[u] ?? 0) > targetPow) {
          stackedUnit = u;
          break;
        }
      }
    }
    if (!stackedUnit) {
      for (const u of Object.keys(remDenPerNode[i])) {
        if ((remDenPerNode[i][u] ?? 0) > 0) {
          const targetPow = contract.targetUnits.den[u] ?? 0;
          const prevHas = (cumDen[u] ?? 0) > remDenPerNode[i][u];
          if (prevHas && (cumDen[u] ?? 0) > targetPow) {
            stackedUnit = u;
            break;
          }
        }
      }
    }

    if (stackedUnit) {
      mismatches.push({
        slotIndex: placed[i - 1].slotIndex,
        chainIdx: i,
        reason: 'same_side_stack',
        unit: stackedUnit,
        mangledUnitStr: formatCompoundUnit(cumNum, cumDen),
      });
    } else if (!cancelledWithPrevious) {
      // Check if flipping this tile WOULD have cancelled something with earlier nodes
      const prevNumTotal: Record<string, number> = {};
      const prevDenTotal: Record<string, number> = {};
      for (let k = 0; k < i; k++) {
        for (const [u, p] of Object.entries(remNumPerNode[k])) {
          if (p > 0) prevNumTotal[u] = (prevNumTotal[u] ?? 0) + p;
        }
        for (const [u, p] of Object.entries(remDenPerNode[k])) {
          if (p > 0) prevDenTotal[u] = (prevDenTotal[u] ?? 0) + p;
        }
      }
      let flipUnit: string | null = null;
      for (const u of Object.keys(term.num.units)) {
        if ((prevNumTotal[u] ?? 0) > 0) {
          flipUnit = u;
          break;
        }
      }
      if (!flipUnit) {
        for (const u of Object.keys(term.den.units)) {
          if ((prevDenTotal[u] ?? 0) > 0) {
            flipUnit = u;
            break;
          }
        }
      }
      if (flipUnit) {
        mismatches.push({
          slotIndex: placed[i - 1].slotIndex,
          chainIdx: i,
          reason: 'same_side_stack',
          unit: flipUnit,
          mangledUnitStr: formatCompoundUnit(cumNum, cumDen),
        });
      }
    }
  }

  // Final net remaining units
  const remainingNum: Record<string, number> = {};
  const remainingDen: Record<string, number> = {};
  for (let k = 0; k < chainTerms.length; k++) {
    for (const [u, p] of Object.entries(remNumPerNode[k])) {
      if (p > 0) remainingNum[u] = (remainingNum[u] ?? 0) + p;
    }
    for (const [u, p] of Object.entries(remDenPerNode[k])) {
      if (p > 0) remainingDen[u] = (remainingDen[u] ?? 0) + p;
    }
  }

  const resultingUnitStr = formatCompoundUnit(remainingNum, remainingDen);
  const isComplete =
    placed.length > 0 &&
    mismatches.length === 0 &&
    unitsEqual(remainingNum, contract.targetUnits.num) &&
    unitsEqual(remainingDen, contract.targetUnits.den);

  return {
    placed,
    cancellations,
    cancelledUnits,
    remainingNum,
    remainingDen,
    resultingUnitStr,
    numericValue,
    mismatches,
    isComplete,
  };
}

/**
 * Computes a smart next-step hint for the player.
 */
export function computeHint(
  contract: ContractDef,
  allTiles: ActiveTile[],
  evaluation: ChainEvaluation
): HintRecommendation | null {
  if (evaluation.isComplete) return null;

  // 1) If there is a misoriented tile on the rail, tell the player to flip it!
  if (evaluation.mismatches.length > 0) {
    const mm = evaluation.mismatches[0];
    const placedEntry = evaluation.placed.find((p) => p.slotIndex === mm.slotIndex);
    if (placedEntry) {
      if (placedEntry.tile.distractor) {
        return {
          type: 'remove_from_rail',
          tileId: placedEntry.tile.id,
          unitToCancel: mm.unit,
          message: `Remove extraneous tile in Slot ${mm.slotIndex + 1} (${mm.unit} not needed).`,
        };
      }
      return {
        type: 'flip_on_rail',
        tileId: placedEntry.tile.id,
        unitToCancel: mm.unit,
        message: `Flip tile in Slot ${mm.slotIndex + 1} so "${mm.unit}" cancels diagonally!`,
      };
    }
  }

  // 2) If any distractor tile is sitting on the rail, suggest removing it
  const placedDistractor = evaluation.placed.find((p) => p.tile.distractor);
  if (placedDistractor) {
    return {
      type: 'remove_from_rail',
      tileId: placedDistractor.tile.id,
      unitToCancel: Object.keys(placedDistractor.tile.num.units)[0] ?? '',
      message: `Tile in Slot ${placedDistractor.slotIndex + 1} is a distractor — return it to tray.`,
    };
  }

  // 3) Find an unwanted remaining unit (present in remainingNum/Den but exceeding target)
  const unwantedNumUnits = Object.keys(evaluation.remainingNum).filter(
    (u) => (evaluation.remainingNum[u] ?? 0) > (contract.targetUnits.num[u] ?? 0)
  );
  const unwantedDenUnits = Object.keys(evaluation.remainingDen).filter(
    (u) => (evaluation.remainingDen[u] ?? 0) > (contract.targetUnits.den[u] ?? 0)
  );

  // Find first empty rail slot
  const occupiedSlots = new Set(evaluation.placed.map((p) => p.slotIndex));
  let firstEmptySlot = 0;
  while (occupiedSlots.has(firstEmptySlot) && firstEmptySlot < contract.railSlots) {
    firstEmptySlot++;
  }

  const trayTiles = allTiles.filter((t) => t.slotIndex === null && !t.distractor);

  // Look for a tray tile that cancels an unwanted numerator unit (needs unit in denominator)
  for (const unit of unwantedNumUnits) {
    for (const tile of trayTiles) {
      const effNum = getEffectiveNum(tile);
      const effDen = getEffectiveDen(tile);
      if ((effDen.units[unit] ?? 0) > 0) {
        return {
          type: 'place_from_tray',
          tileId: tile.id,
          targetSlot: firstEmptySlot,
          needsFlip: false,
          unitToCancel: unit,
          message: `Snap a tile with "${unit}" in the denominator to cancel top "${unit}".`,
        };
      }
      if ((effNum.units[unit] ?? 0) > 0) {
        return {
          type: 'place_from_tray',
          tileId: tile.id,
          targetSlot: firstEmptySlot,
          needsFlip: true,
          unitToCancel: unit,
          message: `Flip & snap the "${unit}" tile so "${unit}" sits on the bottom to cancel!`,
        };
      }
    }
  }

  // Look for a tray tile that cancels an unwanted denominator unit (needs unit in numerator)
  for (const unit of unwantedDenUnits) {
    for (const tile of trayTiles) {
      const effNum = getEffectiveNum(tile);
      const effDen = getEffectiveDen(tile);
      if ((effNum.units[unit] ?? 0) > 0) {
        return {
          type: 'place_from_tray',
          tileId: tile.id,
          targetSlot: firstEmptySlot,
          needsFlip: false,
          unitToCancel: unit,
          message: `Snap a tile with "${unit}" in the numerator to cancel bottom "${unit}".`,
        };
      }
      if ((effDen.units[unit] ?? 0) > 0) {
        return {
          type: 'place_from_tray',
          tileId: tile.id,
          targetSlot: firstEmptySlot,
          needsFlip: true,
          unitToCancel: unit,
          message: `Flip & snap the "${unit}" tile so "${unit}" sits on top to cancel!`,
        };
      }
    }
  }

  return null;
}
