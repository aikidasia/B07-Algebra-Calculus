import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { HarborScene } from './scenes/HarborScene';
import { TelemetryHUD } from './ui/TelemetryHUD';
import { HarborAudio } from './audio/sfx';
import type { GameHandle, RootClassification, SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestStreak: 0,
};

async function boot(): Promise<void> {
  // Wait for local offline fonts before initializing canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const audio = new HarborAudio();
  void audio.preload();

  const harborScene = new HarborScene();
  harborScene.bindAudio(audio);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0d122a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [harborScene],
  });

  // WebGL context loss resilience
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const hud = new TelemetryHUD(harborScene, audio);

  // Smooth 10Hz fuse bar sync + hardware gamepad polling
  let prevGamepadMove = 0;
  let prevButtons = [false, false, false, false, false];
  const pollLoop = () => {
    const snap = harborScene.getStateSnapshot();
    if (snap.screen === 'playing' && snap.phase === 'aiming') {
      hud.syncFuseVisual(snap.fuseRemaining, snap.fuseDuration);
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (pad) {
      const now = performance.now();
      const ax = pad.axes[0] ?? 0;
      const left = ax < -0.5 || pad.buttons[14]?.pressed;
      const right = ax > 0.5 || pad.buttons[15]?.pressed;
      if ((left || right) && now - prevGamepadMove > 180) {
        prevGamepadMove = now;
        harborScene.moveCursor(left ? -1 : 1);
      }

      const bA = Boolean(pad.buttons[0]?.pressed);
      const bB = Boolean(pad.buttons[1]?.pressed);
      const bX = Boolean(pad.buttons[2]?.pressed);
      const bY = Boolean(pad.buttons[3]?.pressed);
      const bStart = Boolean(pad.buttons[9]?.pressed || pad.buttons[5]?.pressed);

      if (bA && !prevButtons[0]) {
        if (snap.screen !== 'playing') harborScene.startGame();
        else harborScene.toggleRoot(snap.player.cursorX);
      }
      if (bX && !prevButtons[2]) harborScene.selectClassification('two');
      if (bY && !prevButtons[3]) harborScene.selectClassification('one');
      if (bB && !prevButtons[1]) harborScene.selectClassification('zero');
      if (bStart && !prevButtons[4]) {
        if (snap.screen !== 'playing') harborScene.startGame();
        else harborScene.launch(false);
      }
      prevButtons = [bA, bB, bX, bY, bStart];
    }

    requestAnimationFrame(pollLoop);
  };
  requestAnimationFrame(pollLoop);

  // Load & persist lifetime high score / best streak via Pillowfort storage
  const loaded = await loadState<SaveData>('parabolic_flare_records', DEFAULT_SAVE);
  const safeHigh = Number.isFinite(loaded?.highScore) ? loaded.highScore : 0;
  const safeStreak = Number.isFinite(loaded?.bestStreak) ? loaded.bestStreak : 0;
  harborScene.setInitialRecords(safeHigh, safeStreak);

  harborScene.bus.on('roundResolved', () => {
    const s = harborScene.getStateSnapshot();
    void saveState('parabolic_flare_records', {
      highScore: s.highScore,
      bestStreak: s.bestStreak,
    });
  });

  registerAutoSave(
    () => {
      const s = harborScene.getStateSnapshot();
      return {
        parabolic_flare_records: {
          highScore: s.highScore,
          bestStreak: s.bestStreak,
        },
      };
    },
    { intervalMs: 15000 }
  );

  // Expose deterministic window.game handle for pf-playtest / pf-inspect
  const handle: GameHandle = {
    get state() {
      return harborScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.016));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        harborScene.stepSimulation(dt);
      }
    },
    pause() {
      harborScene.setPaused(true);
    },
    resume() {
      harborScene.setPaused(false);
    },
    startGame() {
      harborScene.startGame();
    },
    selectClassification(cls: RootClassification) {
      harborScene.selectClassification(cls);
    },
    placeRoot(x: number) {
      harborScene.toggleRoot(x);
    },
    launch() {
      harborScene.launch(false);
    },
    quickReload() {
      harborScene.quickReload();
    },
  };

  window.game = handle;
}

void boot();
