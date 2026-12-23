import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import type { SaveData, SectorProgress } from './types';

const SAVE_KEY = 'crater_drop_odds_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedSector: 1,
  totalScore: 0,
  sectors: {},
};

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const unlocked =
    typeof raw.unlockedSector === 'number' && Number.isFinite(raw.unlockedSector)
      ? Math.max(1, Math.min(6, Math.floor(raw.unlockedSector)))
      : 1;
  const totalScore =
    typeof raw.totalScore === 'number' && Number.isFinite(raw.totalScore)
      ? Math.max(0, Math.floor(raw.totalScore))
      : 0;
  const sectors: Record<number, SectorProgress> = {};
  if (raw.sectors && typeof raw.sectors === 'object') {
    for (const [k, v] of Object.entries(raw.sectors)) {
      const id = Number(k);
      if (!Number.isInteger(id) || id < 1 || id > 6 || !v || typeof v !== 'object') {
        continue;
      }
      const p = v as Partial<SectorProgress>;
      sectors[id] = {
        cleared: Boolean(p.cleared),
        stars:
          typeof p.stars === 'number' && Number.isFinite(p.stars)
            ? Math.max(0, Math.min(3, Math.floor(p.stars)))
            : 0,
        bestErrorPct:
          typeof p.bestErrorPct === 'number' && Number.isFinite(p.bestErrorPct)
            ? p.bestErrorPct
            : null,
      };
    }
  }
  return {
    schemaVersion: 1,
    unlockedSector: unlocked,
    totalScore,
    sectors,
  };
}

export async function persistSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
  });
}
