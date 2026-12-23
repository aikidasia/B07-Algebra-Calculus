import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { BeaconAudio } from './audio';
import { BeaconScene } from './scenes/BeaconScene';
import { OverlayController } from './ui/OverlayController';
import type { PersistentRecords, SideKey, SideLabel, TrigRatio } from './types';

const DEFAULT_RECORDS: PersistentRecords = {
  bestScore: 0,
  bestStreak: 0,
  totalRescues: 0,
};

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face fonts so Phaser canvas text uses SpaceMono
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // ignore
  }

  const audio = new BeaconAudio();
  void audio.preload();

  let records: PersistentRecords = { ...DEFAULT_RECORDS };
  try {
    const loaded = await loadState<Partial<PersistentRecords>>('beacon_records', DEFAULT_RECORDS);
    records = {
      bestScore: Number.isFinite(loaded?.bestScore) ? Number(loaded.bestScore) : 0,
      bestStreak: Number.isFinite(loaded?.bestStreak) ? Number(loaded.bestStreak) : 0,
      totalRescues: Number.isFinite(loaded?.totalRescues) ? Number(loaded.totalRescues) : 0,
    };
  } catch {
    // fallback to defaults
  }

  const scene = new BeaconScene();

  const overlay = new OverlayController({
    onStart: () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      overlay.setScreen('playing');
      scene.startRun();
    },
    onRestart: () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      overlay.setScreen('playing');
      scene.startRun();
    },
    onSelectLabelChip: (label: SideLabel) => {
      audio.unlockAndStartBgm();
      scene.setActiveLabelChip(label);
    },
    onSelectRatio: (ratio: TrigRatio) => {
      audio.unlockAndStartBgm();
      scene.selectRatio(ratio);
    },
    onFireFlare: () => {
      audio.unlockAndStartBgm();
      scene.fireFlare();
    },
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      overlay.updateMuteButton(muted);
    },
    onDropLabelAtClientPos: (label: SideLabel, x: number, y: number) => {
      audio.unlockAndStartBgm();
      scene.handleDropLabelAtClientPos(label, x, y);
    },
  });

  overlay.updateMuteButton(audio.isMuted());

  scene.configure(audio, {
    onReady: () => {
      overlay.setReady();
    },
    onHudUpdate: (score, streak, rescues, timeRemaining) => {
      overlay.updateHud(score, streak, rescues, timeRemaining);
    },
    onConsoleSync: (problem, step, lockedLabels, activeLabel, selectedRatio) => {
      overlay.syncConsole(problem, step, lockedLabels, activeLabel, selectedRatio);
    },
    onHint: (text, isSuccess = false) => {
      overlay.showHint(text, isSuccess);
    },
    onGameOver: (score, rescues, bestStreak) => {
      records = {
        bestScore: Math.max(records.bestScore, score),
        bestStreak: Math.max(records.bestStreak, bestStreak),
        totalRescues: records.totalRescues + rescues,
      };
      void saveState('beacon_records', records).catch(() => {});
      overlay.showGameOver(score, rescues, bestStreak, records);
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1325',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle
  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame() {
      overlay.setScreen('playing');
      scene.startRun();
    },
    restartGame() {
      overlay.setScreen('playing');
      scene.startRun();
    },
    labelSide(side: SideKey, label: SideLabel) {
      return scene.attemptLabelSide(side, label);
    },
    selectRatio(ratio: TrigRatio) {
      scene.selectRatio(ratio);
    },
    fireFlare() {
      scene.fireFlare();
    },
    getProblem() {
      return scene.getProblem();
    },
  };
}

void boot();
