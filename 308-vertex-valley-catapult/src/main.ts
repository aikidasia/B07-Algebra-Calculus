import Phaser from 'phaser';
import { CanyonScene } from './scenes/CanyonScene';
import { GameAudio } from './audio';
import { UIController } from './ui';
import { getTotalStars, loadProgress, saveProgress } from './storage';
import { registerAutoSave } from '@pillowfort/web-kit/platform';
import { ParabolaParams } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (n: string) => any } })
    ?.renderNodes;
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
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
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
  // Wait for bundled OFL fonts before rendering canvas text
  try {
    await document.fonts.ready;
  } catch {
    // Continue even if font readiness check is unavailable
  }

  const audio = new GameAudio();
  void audio.init();

  const saveData = await loadProgress();
  const scene = new CanyonScene();
  scene.attachAudio(audio);
  scene.setInitialProgress(saveData.currentLevelIndex, getTotalStars(saveData), saveData.highScore);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#172733',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const ui = new UIController(scene, audio, saveData);

  // Periodic & tab-close auto-save
  registerAutoSave(
    () => {
      const snap = scene.getSnapshot();
      saveData.currentLevelIndex = snap.levelIndex;
      saveData.highScore = Math.max(saveData.highScore, snap.score);
      return { vertex_valley_save_v1: saveData };
    },
    { intervalMs: 15000 }
  );

  // Deterministic window.game handle for automated playtesting & inspection
  window.game = {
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
      game.scene.pause('CanyonScene');
    },
    resume() {
      game.scene.resume('CanyonScene');
    },
    startGame() {
      ui.startGame();
    },
    setParams(params: Partial<ParabolaParams>) {
      scene.setParams(params, 'ui');
    },
    launch() {
      scene.launch();
    },
    selectLevel(index: number) {
      scene.loadLevel(index, false);
      saveData.currentLevelIndex = index;
      void saveProgress(saveData);
    },
  };
}

void bootstrap();
