import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SaveData } from './types';
import { LEVELS } from './levels';

const SAVE_KEY = 'courtyard_mason_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevelIndex: 0,
  completedLevels: [],
  score: 0,
};

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
  const idx = Number.isFinite(raw.currentLevelIndex)
    ? Math.max(0, Math.min(LEVELS.length - 1, Math.floor(raw.currentLevelIndex!)))
    : 0;
  const completed = Array.isArray(raw.completedLevels)
    ? Array.from(
        new Set(
          raw.completedLevels.filter(
            (n): n is number => Number.isInteger(n) && n >= 0 && n < LEVELS.length,
          ),
        ),
      )
    : [];
  const score = Number.isFinite(raw.score) && raw.score! >= 0 ? Math.floor(raw.score!) : 0;

  return {
    schemaVersion: 1,
    currentLevelIndex: idx,
    completedLevels: completed,
    score,
  };
}

export async function persistProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getData: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getData() }), { intervalMs: 12000 });
}
