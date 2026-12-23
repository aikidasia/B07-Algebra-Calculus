import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { BridgeScene } from './scenes/BridgeScene';
import { OverlayController } from './ui/OverlayController';
import { GameAudio } from './audio';
import type { GamePublicState, SaveProgress } from './types';

const SAVE_KEY = 'arch_of_reason_progress_v1';

async function bootstrap(): Promise<void> {
  // Ensure offline Spectral fonts are ready before layout/rendering
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly if fonts API unavailable
  }

  const bus = new EventEmitter();
  const audio = new GameAudio();
  void audio.preload();

  const bridgeScene = new BridgeScene(bus);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#233342',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [bridgeScene]
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
  });

  const overlay = new OverlayController(bus, audio, {
    onSyncBridge: (slotCount, slots, links, goldenAll) => {
      bridgeScene.setProofState(slotCount, slots, links, goldenAll);
    },
    onSnapFx: (slotIndex, hasLinks) => {
      bridgeScene.triggerSnapFx(slotIndex, hasLinks);
    },
    onWobble: (slotIndex) => {
      bridgeScene.triggerWobble(slotIndex);
    },
    onStartCaravanTest: (faultySlotIndex, handlers) => {
      bridgeScene.runCaravanTest(faultySlotIndex, handlers);
    },
    onProgressChanged: (completedLevels, score, currentLevel) => {
      void saveState<SaveProgress>(SAVE_KEY, {
        completedLevels,
        score,
        currentLevel
      });
    }
  });

  // Hydrate saved progress
  const saved = await loadState<SaveProgress>(SAVE_KEY, {
    completedLevels: [],
    score: 0,
    currentLevel: 0
  });
  if (saved && Array.isArray(saved.completedLevels)) {
    overlay.hydrateProgress(saved.completedLevels, saved.score ?? 0, saved.currentLevel ?? 0);
  }

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (overlay.phase === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        overlay.startGame();
      }
      return;
    }

    if (e.key === 'h' || e.key === 'H') {
      overlay.showHint();
    } else if (e.key === 'r' || e.key === 'R') {
      overlay.resetCurrentLevel();
    } else if (e.key === 'm' || e.key === 'M') {
      audio.toggleMute();
      const muteBtn = document.getElementById('btn-mute');
      if (muteBtn) muteBtn.textContent = audio.isMuted() ? 'Sound: Off' : 'Sound: On';
    } else if (e.key === 'Enter') {
      if (overlay.phase === 'building') {
        overlay.triggerTestBridge();
      }
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const getPublicState = (): GamePublicState => {
    const screen =
      overlay.phase === 'title'
        ? 'title'
        : overlay.phase === 'victory'
          ? 'gameover'
          : 'playing';
    const caravanPos = bridgeScene.getCaravanWorldPosition();
    return {
      screen,
      phase: overlay.phase,
      score: overlay.score,
      lives: 3,
      levelIndex: overlay.levelIndex,
      levelTitle: overlay.getCurrentLevel().title,
      completedLevels: Array.from(overlay.completedLevels),
      placedStatements: overlay.slots.filter((s) => Boolean(s.statementId)).length,
      placedReasons: overlay.slots.filter((s) => Boolean(s.reasonId)).length,
      totalSlots: overlay.slots.length,
      player: {
        x: caravanPos.x,
        y: caravanPos.y,
        status: caravanPos.mode
      }
    };
  };

  window.game = {
    get state(): GamePublicState {
      return getPublicState();
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        bridgeScene.stepSim(dt);
      }
    },
    pause(): void {
      phaserGame.scene.pause('BridgeScene');
    },
    resume(): void {
      phaserGame.scene.resume('BridgeScene');
    },
    startGame(): void {
      overlay.startGame();
    },
    loadLevel(index: number): void {
      overlay.loadLevel(index);
    },
    autoSolve(): void {
      overlay.autoSolve();
    },
    testBridge(): void {
      overlay.triggerTestBridge();
    }
  };
}

void bootstrap();
