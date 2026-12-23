import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SaveData } from './types';
import { LEVELS } from './levels';

const SAVE_KEY = 'vertex_valley_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevelIndex: 0,
  starsByLevel: {},
  highScore: 0,
};

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, starsByLevel: {} };
  }
  const idx = Number.isFinite(raw.currentLevelIndex)
    ? Math.max(0, Math.min(LEVELS.length - 1, Math.floor(raw.currentLevelIndex as number)))
    : 0;
  const starsByLevel: Record<number, number> = {};
  if (raw.starsByLevel && typeof raw.starsByLevel === 'object') {
    for (const [k, v] of Object.entries(raw.starsByLevel)) {
      const id = Number(k);
      const stars = Number(v);
      if (Number.isFinite(id) && Number.isFinite(stars)) {
        starsByLevel[id] = Math.max(0, Math.min(3, Math.floor(stars)));
      }
    }
  }
  const highScore = Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0;
  return {
    schemaVersion: 1,
    currentLevelIndex: idx,
    starsByLevel,
    highScore,
  };
}

export async function saveProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function getTotalStars(data: SaveData): number {
  return Object.values(data.starsByLevel).reduce((sum, s) => sum + s, 0);
}
