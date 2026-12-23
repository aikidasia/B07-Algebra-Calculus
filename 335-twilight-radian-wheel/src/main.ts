import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { TwilightAudio } from './audio';
import { FerrisWheelScene } from './scenes/FerrisWheelScene';
import { ConsoleUI } from './ui/ConsoleUI';
import { PlayerSaveData, QuadrantKey } from './types';

const DEFAULT_SAVE: PlayerSaveData = {
  highScore: 0,
  bestStreak: 0,
  totalStars: 0,
  highestShift: 1,
};

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => setTimeout(resolve, 1200)),
  ]);
}

async function bootstrap(): Promise<void> {
  await waitForFonts();

  const savedRaw = await loadState<Partial<PlayerSaveData>>('twilight_radian_save_v1', DEFAULT_SAVE);
  const saveData: PlayerSaveData = {
    highScore: Number.isFinite(savedRaw?.highScore) ? Number(savedRaw.highScore) : 0,
    bestStreak: Number.isFinite(savedRaw?.bestStreak) ? Number(savedRaw.bestStreak) : 0,
    totalStars: Number.isFinite(savedRaw?.totalStars) ? Number(savedRaw.totalStars) : 0,
    highestShift: Number.isFinite(savedRaw?.highestShift) ? Number(savedRaw.highestShift) : 1,
  };

  const audio = new TwilightAudio();
  void audio.initAndLoad();

  const scene = new FerrisWheelScene();

  const ui = new ConsoleUI({
    onStartGame: () => {
      audio.unlockAndStartBgm();
      scene.startShift(1);
    },
    onNextShift: () => {
      const next = scene.getStateSnapshot().shift + 1;
      scene.startShift(next);
    },
    onReplayShift: () => {
      const curr = scene.getStateSnapshot().shift;
      scene.startShift(curr);
    },
    onStepStop: (deltaStops: number) => {
      scene.stepToStop(deltaStops);
    },
    onNudgeDeg: (deltaDeg: number) => {
      scene.nudgeDegrees(deltaDeg);
    },
    onSelectCoord: (coord: string) => {
      scene.selectCoord(coord);
    },
    onSelectQuadrant: (quad: QuadrantKey) => {
      scene.selectQuadrant(quad);
    },
    onAttemptDock: () => {
      scene.attemptDock();
    },
    onToggleHint: () => {
      scene.toggleHint();
    },
    onToggleMute: () => {
      const muted = audio.toggleMute();
      ui.setMutedLabel(muted);
    },
  });

  ui.setHighScoreBanner(saveData.highScore, saveData.bestStreak);
  ui.setMutedLabel(audio.isMuted());

  scene.configure(
    audio,
    {
      onStateChange: (snapshot, order, nearestStopLabel) => {
        ui.sync(snapshot, order, nearestStopLabel);
        if (window.game) {
          window.game.state = snapshot;
        }
      },
      onFeedback: (text, tone) => {
        ui.setFeedback(text, tone);
      },
      onShiftComplete: (shift, score, stars, accuracyPct) => {
        ui.showShiftSummary(shift, score, stars, accuracyPct);
      },
      onPersistStats: (score, bestStreak, stars, shift) => {
        saveData.highScore = Math.max(saveData.highScore, score);
        saveData.bestStreak = Math.max(saveData.bestStreak, bestStreak);
        saveData.totalStars = Math.max(saveData.totalStars, stars);
        saveData.highestShift = Math.max(saveData.highestShift, shift);
        ui.setHighScoreBanner(saveData.highScore, saveData.bestStreak);
        void saveState('twilight_radian_save_v1', saveData);
      },
    },
    saveData.bestStreak
  );

  registerAutoSave(
    () => ({ twilight_radian_save_v1: saveData }),
    { intervalMs: 15000 }
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b0d21',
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
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for automated playtests & debugging
  window.game = {
    state: scene.getStateSnapshot(),
    sim: (seconds: number) => {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
      if (window.game) {
        window.game.state = scene.getStateSnapshot();
      }
    },
    pause: () => scene.setPaused(true),
    resume: () => scene.setPaused(false),
    startShift: (shift = 1) => scene.startShift(shift),
    setAngleRad: (rad: number) => scene.setAngleRadDirect(rad),
    selectCoord: (coord: string) => scene.selectCoord(coord),
    selectQuadrant: (quad: QuadrantKey) => scene.selectQuadrant(quad),
    attemptDock: () => scene.attemptDock(),
  };
}

void bootstrap();
