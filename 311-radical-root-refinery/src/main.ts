import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { RefineryScene } from './scenes/RefineryScene';
import { UIController } from './ui';
import type { AbilityId, GameHandle } from './types';

const HIGH_SCORE_KEY = 'radical_root_refinery_high_score';

async function boot(): Promise<void> {
  // Wait for offline Chakra Petch @font-face to finish loading before drawing canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback if fonts API fails
    }
  }

  new UIController();

  const scene = new RefineryScene();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#070b12',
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

  // Expose deterministic handle for automated verification & debugging
  const handle: GameHandle = {
    get state() {
      return scene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.scene?.pause();
    },
    resume() {
      scene.scene?.resume();
    },
    startGame() {
      scene.startNewShift();
    },
    restartGame() {
      scene.startNewShift();
    },
    applyFactor(square: number, crystalId?: number) {
      return scene.applyFactorToCrystal(square, crystalId);
    },
    triggerAbility(ability: AbilityId) {
      return scene.triggerAbility(ability);
    },
    getCrystals() {
      return scene.getCrystalsList();
    },
  };

  window.game = handle;

  // Load lifetime best score from Pillowfort storage
  const savedBest = await loadState<number>(HIGH_SCORE_KEY, 0);
  const validBest = Number.isFinite(savedBest) ? Math.max(0, Math.floor(savedBest)) : 0;
  scene.setInitialBestScore(validBest, (newBest) => {
    void saveState(HIGH_SCORE_KEY, newBest);
  });
}

void boot();
