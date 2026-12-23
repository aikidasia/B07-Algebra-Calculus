import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

const SAVE_KEY = 'polar_rose_garden_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevelIndex: 0,
  totalScore: 0,
  levels: {},
};

export async function loadGardenSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  return {
    schemaVersion: 1,
    currentLevelIndex: Number.isFinite(raw.currentLevelIndex)
      ? Math.max(0, Math.min(7, Number(raw.currentLevelIndex)))
      : 0,
    totalScore: Number.isFinite(raw.totalScore) ? Math.max(0, Number(raw.totalScore)) : 0,
    levels: raw.levels && typeof raw.levels === 'object' ? { ...raw.levels } : {},
  };
}

export async function persistGardenSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindGardenAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
