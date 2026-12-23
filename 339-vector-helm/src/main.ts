import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { HudController } from './hud';
import { sound } from './audio';

/**
 * Phaser 4 TileSprite hardware-repeat patch to prevent 1-2px mipmap UV seams
 * when LINEAR_MIPMAP_LINEAR filtering is active on power-of-two textures.
 */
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

async function boot(): Promise<void> {
  // Wait for curated offline fonts before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  void sound.init();

  const gameScene = new GameScene();

  const hud = new HudController({
    onStart: () => {
      hud.showGameplay();
      gameScene.startGame();
    },
    onLaunch: () => {
      gameScene.launchOrFire();
    },
    onReset: () => {
      gameScene.resetLevel();
    },
    onStepAxis: (axis, delta) => {
      gameScene.stepVectorAxis(axis, delta);
    },
    onToggleMute: () => sound.toggleMute(),
    onNextMission: () => {
      hud.showGameplay();
      gameScene.nextMission();
    },
    onReplayMission: () => {
      hud.showGameplay();
      gameScene.replayMission();
    },
  });

  hud.setMuteLabel(sound.isMuted());

  gameScene.setCallbacks({
    onTelemetry: (snap) => hud.updateTelemetry(snap),
    onToast: (msg, ms) => hud.showToast(msg, ms),
    onMissionResult: (opts) => hud.showMissionResult(opts),
    onReady: () => {
      hud.setReady();
      hud.showTitle();
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#071726',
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
    scene: [gameScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      const snap = gameScene.getSnapshot();
      return {
        screen: gameScene.screen,
        phase: gameScene.phase,
        levelIndex: gameScene.levelIndex,
        score: gameScene.score,
        lives: gameScene.lives,
        player: gameScene.getDebugPlayer(),
        heading: snap.heading,
        resultant: snap.resultant,
        thruster: snap.thruster,
        dotProduct: snap.dotProduct,
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        gameScene.stepSimulation(step);
      }
    },
    pause() {
      phaserGame.scene.pause('GameScene');
    },
    resume() {
      phaserGame.scene.resume('GameScene');
    },
    setHeading(x: number, y: number) {
      gameScene.setHeading(x, y);
    },
    setThruster(x: number, y: number) {
      gameScene.setThruster(x, y);
    },
    launch() {
      gameScene.launchOrFire();
    },
    resetLevel() {
      gameScene.resetLevel();
    },
    loadLevel(index: number) {
      hud.showGameplay();
      gameScene.screen = 'playing';
      gameScene.loadLevel(index, false);
    },
  };
}

void boot();
