import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { PlanetariumAudio } from './audio';
import { PlanetariumUI } from './ui';
import { PlanetariumScene } from './scenes/PlanetariumScene';
import { LEVELS } from './levels';
import { SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevelIndex: 0,
  clearedLevels: [],
  score: 0,
  highScore: 0,
};

async function bootstrap(): Promise<void> {
  // Wait for offline OFL fonts so Canvas/DOM typography renders crisply
  try {
    await document.fonts.ready;
  } catch {
    // proceed with fallback if fonts API unavailable
  }

  const audio = new PlanetariumAudio();
  void audio.preload();

  const rawSave = await loadState<Partial<SaveData>>('conic_planetarium_save', DEFAULT_SAVE);
  const hydrated: SaveData = {
    schemaVersion: 1,
    currentLevelIndex: Number.isFinite(rawSave?.currentLevelIndex)
      ? Math.max(0, Math.min(LEVELS.length - 1, rawSave.currentLevelIndex!))
      : 0,
    clearedLevels: Array.isArray(rawSave?.clearedLevels)
      ? rawSave.clearedLevels.filter((id): id is number => Number.isFinite(id))
      : [],
    score: Number.isFinite(rawSave?.score) ? rawSave.score! : 0,
    highScore: Number.isFinite(rawSave?.highScore) ? rawSave.highScore! : 0,
  };

  const scene = new PlanetariumScene();

  const ui = new PlanetariumUI({
    onStart: () => scene.startGame(),
    onLaunch: () => scene.launchProbe(),
    onReset: () => scene.resetLevelPins(),
    onRotate: () => scene.rotateAstrolabe(),
    onSelectLevel: (idx) => scene.loadLevel(idx, false),
    onNextLevel: () => scene.nextLevel(),
    onReplayLevel: () => scene.resetLevelPins(),
    onToggleMute: () => audio.toggleMute(),
  });
  ui.setMuteLabel(audio.isMuted());

  let lastLevelIdx = -1;

  scene.configure(
    audio,
    {
      onReady: () => {
        ui.setSceneReady();
      },
      onStateChange: (snapshot) => {
        ui.setScreen(snapshot.screen);
        if (snapshot.levelIndex !== lastLevelIdx) {
          lastLevelIdx = snapshot.levelIndex;
          ui.updateLevelHeader(
            LEVELS[snapshot.levelIndex],
            snapshot.levelIndex,
            scene.getSaveSnapshot().clearedLevels
          );
        }
        ui.updateLiveConic(snapshot.params, snapshot.equationMatched, snapshot.probeActive);
        ui.updateScore(snapshot.score);

        if (window.game) {
          window.game.state = snapshot;
        }
      },
      onLevelComplete: (level, orbitBonus, eqBonus, totalScore, isFinal) => {
        const snap = scene.getSaveSnapshot();
        void saveState('conic_planetarium_save', snap);
        void saveState('high_score', snap.highScore);
        ui.updateLevelHeader(level, scene.getStateSnapshot().levelIndex, snap.clearedLevels);
        ui.showLevelComplete(level, orbitBonus, eqBonus, totalScore, isFinal);
      },
      onStatusMessage: (msg) => {
        ui.showTempStatus(msg);
      },
    },
    {
      levelIndex: hydrated.currentLevelIndex,
      score: hydrated.score,
      highScore: hydrated.highScore,
      clearedLevels: hydrated.clearedLevels,
    }
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b101d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    game.canvas?.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  });

  // Periodic + tab-close auto-save
  registerAutoSave(
    () => {
      const snap = scene.getSaveSnapshot();
      return {
        conic_planetarium_save: snap,
        high_score: snap.highScore,
      };
    },
    { intervalMs: 10000 }
  );

  // Typed window.game debug/playtest handle
  window.game = {
    state: scene.getStateSnapshot(),
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(step);
      }
      this.state = scene.getStateSnapshot();
    },
    pause() {
      game.scene.pause('PlanetariumScene');
    },
    resume() {
      game.scene.resume('PlanetariumScene');
    },
    startGame() {
      scene.startGame();
      this.state = scene.getStateSnapshot();
    },
    loadLevel(idx: number) {
      scene.loadLevel(idx, false);
      this.state = scene.getStateSnapshot();
    },
    snapToSolution() {
      scene.snapToSolution();
      this.state = scene.getStateSnapshot();
    },
    launchProbe() {
      scene.launchProbe();
      this.state = scene.getStateSnapshot();
    },
    rotateAstrolabe() {
      scene.rotateAstrolabe();
      this.state = scene.getStateSnapshot();
    },
  };
}

void bootstrap();
