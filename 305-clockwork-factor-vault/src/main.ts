import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { VaultAudio } from './audio';
import { VaultScene } from './scenes/VaultScene';
import type { VaultSaveData } from './types';
import { VaultUI } from './ui/VaultUI';

const SAVE_KEY = 'clockwork_factor_vault_save_v1';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const audio = new VaultAudio();
  void audio.preload();

  let saveData = await loadState<VaultSaveData>(SAVE_KEY, {
    bestScore: 0,
    vaultsCrackedTotal: 0,
    bestStreak: 0,
  });

  const stageEl = document.getElementById('phaser-stage');
  const uiRoot = document.getElementById('ui-root');
  if (!stageEl || !uiRoot) {
    throw new Error('Missing #phaser-stage or #ui-root container');
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: stageEl,
    backgroundColor: '#17100b',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [VaultScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const ui = new VaultUI(uiRoot, {
    onAudioUnlock: () => audio.unlockAndStartBgm(),
    onToggleMute: () => audio.toggleMute(),
    isMuted: () => audio.isMuted(),
    onSaveProgress: (score, vaultsCracked, streak) => {
      saveData = {
        bestScore: Math.max(saveData.bestScore, score),
        vaultsCrackedTotal: Math.max(saveData.vaultsCrackedTotal, vaultsCracked),
        bestStreak: Math.max(saveData.bestStreak, streak),
      };
      void saveState(SAVE_KEY, saveData);
    },
  });

  registerAutoSave(() => saveData, { key: SAVE_KEY, intervalMs: 30000 });

  // Fixed-timestep UI timer loop synced with rAF
  let lastTime = performance.now();
  const tick = (now: number) => {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    ui.step(dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Expose typed window.game handle for deterministic testing & inspection
  window.game = {
    get state() {
      return ui.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        ui.step(dt);
      }
    },
    pause() {
      ui.setPaused(true);
      phaserGame.scene.pause('VaultScene');
    },
    resume() {
      ui.setPaused(false);
      phaserGame.scene.resume('VaultScene');
    },
    startGame() {
      ui.startGame();
    },
    setDial(gcf: number, f1: number, f2: number) {
      ui.setDial(gcf, f1, f2);
    },
    verify() {
      return ui.verify();
    },
    nextVault() {
      ui.nextVault();
    },
  };
}

void bootstrap();
