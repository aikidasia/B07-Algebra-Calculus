import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { BlueprintScene } from './scenes/BlueprintScene';
import { HudController } from './ui/HudController';
import type { SaveData } from './types';

const SAVE_KEY = 'neon_poly_coaster_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 0,
  clearedLevels: [],
  score: 0,
  currentLevelIndex: 0,
};

async function boot(): Promise<void> {
  // Ensure offline OFL fonts are ready before drawing Canvas/WebGL text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness fallback
    }
  }

  // Hydrate persistent save data safely
  const rawSave = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  const hydrated: SaveData = {
    schemaVersion: 1,
    unlockedLevel: Number.isFinite(rawSave?.unlockedLevel) ? (rawSave.unlockedLevel as number) : 0,
    clearedLevels: Array.isArray(rawSave?.clearedLevels) ? rawSave.clearedLevels : [],
    score: Number.isFinite(rawSave?.score) ? (rawSave.score as number) : 0,
    currentLevelIndex: Number.isFinite(rawSave?.currentLevelIndex)
      ? (rawSave.currentLevelIndex as number)
      : 0,
  };

  const scene = new BlueprintScene();
  scene.hydrateProgress(
    hydrated.unlockedLevel,
    hydrated.clearedLevels,
    hydrated.score,
    hydrated.currentLevelIndex,
  );

  const hud = new HudController(scene);

  scene.setCallbacks({
    onStateChanged: (snapshot) => {
      hud.syncFromState(snapshot);
    },
    onFeedback: (msg, tone) => hud.showFeedback(msg, tone),
    onLevelCleared: () => {
      const progress = scene.getProgress();
      void saveState(SAVE_KEY, {
        schemaVersion: 1,
        ...progress,
      });
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#07122a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Register seamless tab-close & periodic auto-save
  registerAutoSave(
    () => ({
      [SAVE_KEY]: {
        schemaVersion: 1,
        ...scene.getProgress(),
      },
    }),
    { intervalMs: 12000 },
  );

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return scene.getSnapshot();
    },
    sim: (seconds: number) => {
      scene.sim(seconds);
    },
    pause: () => scene.pauseSim(),
    resume: () => scene.resumeSim(),
    startGame: () => scene.startGame(),
    launchCoaster: () => scene.launchOrRewind(),
    selectLevel: (index: number) => scene.loadLevel(index),
    setTrack: (leadSign, roots) => scene.setTrackDirect(leadSign, roots),
  };
}

void boot();
