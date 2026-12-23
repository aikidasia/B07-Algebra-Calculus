import Phaser from 'phaser';
import { BioDomeAudio } from './audio';
import { BioDomeScene } from './BioDomeScene';
import { HudController } from './hud';
import { BioDomeSimulation } from './simulation';
import { SectorType } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback fonts if font loading fails
    }
  }

  const sim = new BioDomeSimulation();
  const audio = new BioDomeAudio();
  void audio.preload();

  const scene = new BioDomeScene();
  scene.bindSimulation(sim);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b141c',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (evt) => {
    evt.preventDefault();
    sim.paused = true;
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    sim.paused = false;
  });

  const refreshLayout = () => {
    if (game.isBooted && scene.sys?.isActive()) {
      scene.layoutViewport(scene.scale.width, scene.scale.height);
    }
  };

  new HudController(sim, audio, refreshLayout);

  // Expose deterministic debug/state handle for automated playtests
  window.game = {
    get state() {
      const snap = sim.getSnapshot();
      const lockedCount = snap.sectors.filter((s) => s.locked).length;
      const normalizedScreen: 'title' | 'playing' | 'gameover' =
        snap.screen === 'victory' || snap.screen === 'gameover'
          ? 'gameover'
          : snap.screen;
      return {
        screen: normalizedScreen,
        victory: snap.screen === 'victory',
        score: snap.score,
        lives: Math.ceil(snap.integrity / 34),
        day: snap.day,
        phase: snap.phase,
        oxygen: Number(snap.oxygen.toFixed(2)),
        integrity: Math.round(snap.integrity),
        medicinalYield: Number(snap.medicinalYield.toFixed(2)),
        selectedSector: snap.selectedSector,
        lockedCount,
        player: { x: snap.selectedSector % 5, y: Math.floor(snap.selectedSector / 5) },
      };
    },
    sim(seconds: number) {
      const stepSize = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        sim.step(dt);
        remaining -= dt;
      }
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startMission() {
      sim.startNewMission();
      refreshLayout();
    },
    startDay() {
      sim.startDay();
    },
    selectSector(index: number) {
      sim.selectSector(index);
    },
    placeSector(index: number, type: SectorType) {
      sim.placeSector(index, type);
    },
    setValveRate(index: number, rate: number) {
      sim.setValveRate(index, rate);
    },
  };
}

void bootstrap();
