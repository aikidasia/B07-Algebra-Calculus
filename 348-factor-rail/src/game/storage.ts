import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveProgress } from '../types';

const SAVE_KEY = 'factor_rail_progress_v1';

export const DEFAULT_PROGRESS: SaveProgress = {
  schemaVersion: 1,
  completedIds: [],
  currentContractIdx: 0,
  totalScore: 0,
  bestScores: {},
  hintsUsedTotal: 0,
  perksUnlocked: {
    autoOrientPreview: false,
    extraHintCharge: false,
  },
};

export async function loadProgress(totalContracts: number): Promise<SaveProgress> {
  const raw = await loadState<Partial<SaveProgress> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_PROGRESS);
  }
  const idx = Number.isFinite(raw.currentContractIdx)
    ? Math.max(0, Math.min(totalContracts - 1, Math.floor(raw.currentContractIdx!)))
    : 0;
  const completedIds = Array.isArray(raw.completedIds)
    ? raw.completedIds.filter((x): x is string => typeof x === 'string')
    : [];
  const totalScore = Number.isFinite(raw.totalScore) ? Math.max(0, Math.floor(raw.totalScore!)) : 0;
  const bestScores: Record<string, number> = {};
  if (raw.bestScores && typeof raw.bestScores === 'object') {
    for (const [k, v] of Object.entries(raw.bestScores)) {
      if (Number.isFinite(v)) bestScores[k] = Math.max(0, Math.floor(v));
    }
  }
  const hintsUsedTotal = Number.isFinite(raw.hintsUsedTotal)
    ? Math.max(0, Math.floor(raw.hintsUsedTotal!))
    : 0;

  return {
    schemaVersion: 1,
    completedIds,
    currentContractIdx: idx,
    totalScore,
    bestScores,
    hintsUsedTotal,
    perksUnlocked: {
      autoOrientPreview: completedIds.length >= 3 || Boolean(raw.perksUnlocked?.autoOrientPreview),
      extraHintCharge: completedIds.length >= 5 || Boolean(raw.perksUnlocked?.extraHintCharge),
    },
  };
}

export async function saveProgress(progress: SaveProgress): Promise<void> {
  await saveState(SAVE_KEY, progress);
}

export function bindProgressAutoSave(getSnapshot: () => SaveProgress): () => void {
  return registerAutoSave(
    () => ({ [SAVE_KEY]: getSnapshot() }),
    { intervalMs: 12000 }
  );
}
