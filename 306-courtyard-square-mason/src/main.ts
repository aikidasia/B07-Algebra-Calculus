import Phaser from 'phaser';
import { CourtyardScene } from './scenes/CourtyardScene';
import { GameUI } from './ui';
import { audio } from './audio';
import { LEVELS } from './levels';
import { DEFAULT_SAVE, bindAutoSave, loadProgress, persistProgress } from './storage';
import { GameHandle, GameScreen, PuzzlePhase, SaveData } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly if font API unavailable
    }
  }

  const saveData: SaveData = await loadProgress().catch(() => ({
    ...DEFAULT_SAVE,
    completedLevels: [],
  }));

  let screen: GameScreen = 'title';
  let sceneReady = false;
  let phaserGame: Phaser.Game | null = null;

  // Kick off audio buffer preloading in the background
  void audio.preload();

  const ui = new GameUI({
    onStart: () => {
      if (!sceneReady) return;
      screen = 'playing';
      ui.showPlaying();
      courtyardScene.startPlaying(saveData.currentLevelIndex);
    },
    onSelectLevel: (idx) => {
      saveData.currentLevelIndex = idx;
      void persistProgress(saveData);
      screen = 'playing';
      ui.showPlaying();
      courtyardScene.startPlaying(idx);
    },
    onNextLevel: () => {
      const nextIdx = (courtyardScene.getLevelIndex() + 1) % LEVELS.length;
      saveData.currentLevelIndex = nextIdx;
      void persistProgress(saveData);
      courtyardScene.loadLevel(nextIdx, true);
    },
    onReset: () => {
      courtyardScene.resetLevel();
    },
  });

  ui.setCompletedLevels(saveData.completedLevels);

  const courtyardScene = new CourtyardScene({
    onReady: () => {
      sceneReady = true;
      ui.enableStart(saveData.completedLevels.length > 0);
      syncWindowGame();
    },
    onPhaseChange: (levelIdx: number, phase: PuzzlePhase) => {
      ui.updateHUD(levelIdx, phase);
      syncWindowGame();
    },
    onLevelComplete: (levelIdx: number, mistakes: number) => {
      if (!saveData.completedLevels.includes(levelIdx)) {
        saveData.completedLevels.push(levelIdx);
        const earned = Math.max(50, 150 - mistakes * 25);
        saveData.score += earned;
      }
      saveData.currentLevelIndex = levelIdx;
      ui.setCompletedLevels(saveData.completedLevels);
      void persistProgress(saveData);
      syncWindowGame();
    },
    onMistake: (message: string) => {
      ui.showFeedback(message, 'warn');
      syncWindowGame();
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#e9dcc4',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [courtyardScene],
  };

  phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  bindAutoSave(() => ({ ...saveData }));

  // Keyboard shortcuts for desktop players
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM') {
      audio.toggleMute();
      ui.syncMuteButton();
      return;
    }
    if (screen !== 'playing') {
      if ((e.code === 'Space' || e.code === 'Enter') && sceneReady) {
        audio.unlockAndStartBgm();
        screen = 'playing';
        ui.showPlaying();
        courtyardScene.startPlaying(saveData.currentLevelIndex);
      }
      return;
    }
    if (e.code === 'KeyR') {
      audio.playSfx('click');
      courtyardScene.resetLevel();
    } else if (e.code === 'KeyH') {
      audio.playSfx('click');
      ui.toggleHint();
    } else if (e.code === 'Space' || e.code === 'Enter') {
      if (courtyardScene.getPhase() === 'complete') {
        audio.playSfx('click');
        const nextIdx = (courtyardScene.getLevelIndex() + 1) % LEVELS.length;
        saveData.currentLevelIndex = nextIdx;
        void persistProgress(saveData);
        courtyardScene.loadLevel(nextIdx, true);
      } else {
        courtyardScene.performNextStep();
      }
    }
  });

  const handle: GameHandle = {
    state: {
      screen: 'title',
      score: saveData.score,
      lives: 3,
      levelIndex: saveData.currentLevelIndex,
      levelCount: LEVELS.length,
      phase: 'split',
      completedCount: saveData.completedLevels.length,
      mistakes: 0,
      player: { x: 0, y: 0 },
    },
    sim(seconds: number): void {
      if (!phaserGame) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      let now = performance.now();
      for (let i = 0; i < steps; i++) {
        now += 16.6667;
        phaserGame.step(now, 16.6667);
      }
      syncWindowGame();
    },
    pause(): void {
      phaserGame?.scene.pause('CourtyardScene');
    },
    resume(): void {
      phaserGame?.scene.resume('CourtyardScene');
    },
    startGame(): void {
      if (!sceneReady) return;
      screen = 'playing';
      ui.showPlaying();
      courtyardScene.startPlaying(saveData.currentLevelIndex);
      syncWindowGame();
    },
    selectLevel(index: number): void {
      if (!sceneReady) return;
      saveData.currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      screen = 'playing';
      ui.showPlaying();
      courtyardScene.startPlaying(saveData.currentLevelIndex);
      syncWindowGame();
    },
    resetLevel(): void {
      courtyardScene.resetLevel();
      syncWindowGame();
    },
    advanceStepForTest(): void {
      courtyardScene.performNextStep();
      syncWindowGame();
    },
  };

  function syncWindowGame(): void {
    handle.state.screen = screen;
    handle.state.score = saveData.score;
    handle.state.levelIndex = courtyardScene.getLevelIndex();
    handle.state.phase = courtyardScene.getPhase();
    handle.state.completedCount = saveData.completedLevels.length;
    handle.state.mistakes = courtyardScene.getMistakes();
    handle.state.player = courtyardScene.getFocalPoint();
  }

  window.game = handle;
}

void bootstrap();
