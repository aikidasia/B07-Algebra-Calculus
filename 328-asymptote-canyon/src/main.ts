import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { AudioController } from './audio';
import { CanyonScene } from './scenes/CanyonScene';
import { UIController } from './ui';
import { SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  highestSector: 1,
  muted: false,
};

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text uses Audiowide/Chakra Petch
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Fallback immediately
  }

  const savedRaw = await loadState<Partial<SaveData>>('asymptote_canyon_save', DEFAULT_SAVE);
  const save: SaveData = {
    ...DEFAULT_SAVE,
    ...savedRaw,
    highScore: Number.isFinite(savedRaw?.highScore) ? Number(savedRaw.highScore) : 0,
    highestSector: Number.isFinite(savedRaw?.highestSector) ? Number(savedRaw.highestSector) : 1,
    muted: Boolean(savedRaw?.muted),
  };

  const audio = new AudioController(save.muted);
  const ui = new UIController();
  ui.setMuted(audio.isMuted());

  const canyonScene = new CanyonScene();
  canyonScene.initServices(audio, ui, save.highScore, (newHigh, sectorNum) => {
    save.highScore = Math.max(save.highScore, newHigh);
    save.highestSector = Math.max(save.highestSector, sectorNum);
    saveState('asymptote_canyon_save', save).catch(() => {});
  });

  ui.on('start', () => canyonScene.startNewRun());
  ui.on('skipScan', () => canyonScene.skipScan());
  ui.on('answerScan', (idx: number) => canyonScene.answerScanQuestion(idx));
  ui.on('nextSector', () => canyonScene.advanceToNextSector());
  ui.on('restartRun', () => canyonScene.startNewRun());
  ui.on('toggleMute', () => {
    const muted = audio.toggleMute();
    ui.setMuted(muted);
    save.muted = muted;
    saveState('asymptote_canyon_save', save).catch(() => {});
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060917',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [canyonScene],
    callbacks: {
      postBoot: (bootedGame: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
  });

  registerAutoSave(
    () => {
      const snap = canyonScene.getStateSnapshot();
      save.highScore = Math.max(save.highScore, snap.highScore);
      save.highestSector = Math.max(save.highestSector, snap.sectorIndex + 1);
      return { asymptote_canyon_save: save };
    },
    { intervalMs: 10000 },
  );

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return canyonScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        canyonScene.stepSimulation(dt);
      }
    },
    pause() {
      canyonScene.setPaused(true);
    },
    resume() {
      canyonScene.setPaused(false);
    },
    startGame() {
      canyonScene.startNewRun();
    },
    skipScan() {
      canyonScene.skipScan();
    },
    answerScan(optionIndex: number) {
      return canyonScene.answerScanQuestion(optionIndex);
    },
    nextSector() {
      canyonScene.advanceToNextSector();
    },
    restartRun() {
      canyonScene.startNewRun();
    },
  };

  void game;
}

bootstrap();
