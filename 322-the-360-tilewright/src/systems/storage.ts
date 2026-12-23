import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { COMMISSIONS, TILE_ORDER } from '../data/polygons';
import type { SaveData, TileTypeId } from '../types';

const SAVE_KEY = 'tilewright_save_v1';
const HIGH_SCORE_KEY = 'high_score';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  prestige: 0,
  unlockedPolygons: ['triangle', 'square'],
  forgedPolygons: ['triangle'],
  completedCommissions: [],
  currentCommissionIndex: 0,
  goldenMarbleUnlocked: false,
  goldenMarbleCharges: 0,
};

function sanitizeTileArray(arr: unknown, fallback: TileTypeId[]): TileTypeId[] {
  if (!Array.isArray(arr)) return [...fallback];
  const valid = new Set<string>(TILE_ORDER);
  const out: TileTypeId[] = [];
  for (const item of arr) {
    if (typeof item === 'string' && valid.has(item) && !out.includes(item as TileTypeId)) {
      out.push(item as TileTypeId);
    }
  }
  return out.length > 0 ? out : [...fallback];
}

export async function loadGameSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const idx = Number.isFinite(raw.currentCommissionIndex)
    ? Math.max(0, Math.min(COMMISSIONS.length - 1, Math.floor(raw.currentCommissionIndex!)))
    : 0;
  return {
    schemaVersion: 1,
    prestige: Number.isFinite(raw.prestige) && raw.prestige! >= 0 ? Math.floor(raw.prestige!) : 0,
    unlockedPolygons: sanitizeTileArray(raw.unlockedPolygons, DEFAULT_SAVE.unlockedPolygons),
    forgedPolygons: sanitizeTileArray(raw.forgedPolygons, DEFAULT_SAVE.forgedPolygons),
    completedCommissions: Array.isArray(raw.completedCommissions)
      ? raw.completedCommissions.filter((x): x is string => typeof x === 'string')
      : [],
    currentCommissionIndex: idx,
    goldenMarbleUnlocked: Boolean(raw.goldenMarbleUnlocked),
    goldenMarbleCharges:
      Number.isFinite(raw.goldenMarbleCharges) && raw.goldenMarbleCharges! >= 0
        ? Math.floor(raw.goldenMarbleCharges!)
        : 0,
  };
}

export async function saveGameProgress(data: SaveData): Promise<void> {
  await Promise.all([
    saveState(SAVE_KEY, data),
    saveState(HIGH_SCORE_KEY, data.prestige),
  ]);
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => {
      const snap = getSnapshot();
      return {
        [SAVE_KEY]: snap,
        [HIGH_SCORE_KEY]: snap.prestige,
      };
    },
    { intervalMs: 12000 }
  );
}
