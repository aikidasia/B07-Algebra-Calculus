import EventEmitter from 'eventemitter3';
import Phaser from 'phaser';
import { gameAudio } from './audio';
import { MarsMapScene } from './scenes/MarsMapScene';
import { SECTORS } from './sectors';
import { bindAutoSave, hydrateSave, persistSave } from './storage';
import type { SaveData, SimCompletePayload } from './types';
import { HudController } from './ui/HudController';

/**
 * Enable continuous hardware-repeated UVs on full-frame REPEAT TileSprites
 * so WebGL1 LINEAR_MIPMAP_LINEAR never flashes 1-2px seams across tiles.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as {
    renderNodes?: { getNode?: (name: string) => Record<string, unknown> | undefined };
  })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame?: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          source?: { glTexture?: { wrapS?: number; wrapT?: number } };
          u0?: number;
          v0?: number;
          u1?: number;
          v1?: number;
        };
        uvMatrix?: { quad?: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix?.quad) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait for curated offline fonts before drawing canvas dimension callouts
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const bus = new EventEmitter();
  const save: SaveData = await hydrateSave();
  let currentSectorId = Math.min(save.unlockedSector, SECTORS.length);
  let screenState: 'title' | 'playing' | 'gameover' = 'title';
  let paused = false;

  // Preload audio buffers in background (playback starts on first user gesture)
  void gameAudio.init();

  const mapScene = new MarsMapScene();

  let sceneReady = false;
  let hud: HudController | undefined;
  bus.on('scene:ready', () => {
    sceneReady = true;
    hud?.setReady();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1a0d08',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [mapScene],
  });

  // Pass bus & initial sector to scene
  game.scene.start('MarsMapScene', { bus, sectorId: currentSectorId });

  hud = new HudController(bus, save, {
    onStartMission: () => {
      screenState = 'playing';
      mapScene.setMode('playing');
      const sec = SECTORS.find((s) => s.id === currentSectorId) ?? SECTORS[0];
      mapScene.loadSector(sec.id);
      hud?.setSector(sec);
      syncWindowState();
    },
    onSelectSector: (sectorId: number) => {
      if (sectorId > save.unlockedSector) return;
      currentSectorId = sectorId;
      const sec = SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];
      mapScene.setMode('playing');
      mapScene.loadSector(sec.id);
      hud?.setSector(sec);
      syncWindowState();
    },
    onPredictionChange: (pct: number) => {
      mapScene.setPrediction(pct);
      syncWindowState();
    },
    onLaunchDrops: () => {
      const pct = hud?.getPrediction() ?? 50;
      hud?.setSimulating(true);
      mapScene.startSimulation(pct);
      syncWindowState();
    },
    onRetrySector: () => {
      mapScene.setMode('playing');
      mapScene.clearSimulationVisuals();
      syncWindowState();
    },
    onNextSector: () => {
      const nextId = Math.min(SECTORS.length, currentSectorId + 1);
      currentSectorId = nextId;
      const sec = SECTORS.find((s) => s.id === nextId) ?? SECTORS[0];
      mapScene.setMode('playing');
      mapScene.loadSector(sec.id);
      hud?.setSector(sec);
      syncWindowState();
    },
  });

  const hudCtrl = hud;
  if (sceneReady) {
    hudCtrl.setReady();
  }

  bus.on('sim:complete', (res: SimCompletePayload) => {
    if (res.success) {
      const prev = save.sectors[res.sectorId];
      const bestErr =
        prev?.bestErrorPct != null
          ? Math.min(prev.bestErrorPct, res.errorPct)
          : res.errorPct;
      const bestStars = Math.max(prev?.stars ?? 0, res.stars);
      const firstClear = !prev?.cleared;

      save.sectors[res.sectorId] = {
        cleared: true,
        stars: bestStars,
        bestErrorPct: Math.round(bestErr * 100) / 100,
      };
      if (res.sectorId >= save.unlockedSector && res.sectorId < SECTORS.length) {
        save.unlockedSector = res.sectorId + 1;
      }
      if (firstClear) {
        save.totalScore += res.scoreAwarded;
      } else if (res.stars > (prev?.stars ?? 0)) {
        save.totalScore += (res.stars - (prev?.stars ?? 0)) * 250;
      }

      hudCtrl.updateSave(save);
      void persistSave(save);
    }
    syncWindowState();
  });

  bindAutoSave(() => save);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  function syncWindowState(): void {
    const sec = mapScene.getSector();
    const tel = mapScene.getTelemetry();
    if (!window.game) return;
    window.game.state.screen = screenState;
    window.game.state.mode = tel.mode;
    window.game.state.score = save.totalScore;
    window.game.state.sectorId = sec.id;
    window.game.state.unlockedSector = save.unlockedSector;
    window.game.state.predictedPct = hudCtrl.getPrediction();
    window.game.state.exactPct = Math.round(sec.exactPct * 10) / 10;
    window.game.state.landed = tel.landed;
    window.game.state.hits = tel.hits;
  }

  window.game = {
    state: {
      screen: screenState,
      mode: 'title',
      score: save.totalScore,
      lives: 3,
      sectorId: currentSectorId,
      unlockedSector: save.unlockedSector,
      predictedPct: 50,
      exactPct: Math.round(SECTORS[0].exactPct * 10) / 10,
      landed: 0,
      hits: 0,
      player: { x: 0, y: 0 },
    },
    sim(seconds: number): void {
      if (paused) return;
      const steps = Math.max(1, Math.ceil(seconds / 0.016));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        mapScene.stepSimulation(dt);
      }
      syncWindowState();
    },
    pause(): void {
      paused = true;
      game.scene.pause('MarsMapScene');
    },
    resume(): void {
      paused = false;
      game.scene.resume('MarsMapScene');
    },
    selectSector(id: number): void {
      const clamped = Math.max(1, Math.min(SECTORS.length, id));
      currentSectorId = clamped;
      const sec = SECTORS.find((s) => s.id === clamped) ?? SECTORS[0];
      mapScene.setMode('playing');
      mapScene.loadSector(sec.id);
      hudCtrl.setSector(sec);
      syncWindowState();
    },
    setPrediction(pct: number): void {
      hudCtrl.setPrediction(pct, true);
      syncWindowState();
    },
    launchDrops(): void {
      const pct = hudCtrl.getPrediction();
      hudCtrl.setSimulating(true);
      mapScene.startSimulation(pct);
      syncWindowState();
    },
  };
}

void boot();
