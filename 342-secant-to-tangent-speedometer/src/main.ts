import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { TrackScene } from './scenes/TrackScene';
import { HudController } from './ui';
import { SoundController } from './audio';
import { RuleType, RunSummary, StageConfig, TelemetrySnapshot } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS: number; wrapT: number } };
        };
        uvMatrix?: { quad: number[] };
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
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue with fallback fonts
    }
  }

  const bus = new EventEmitter();
  const sound = new SoundController();
  void sound.preload();

  const hud = new HudController(bus);
  hud.setMuted(sound.isMuted());

  const trackScene = new TrackScene();
  trackScene.bindServices(bus, sound);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#060b17',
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
      postBoot: (g: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(g);
        g.canvas?.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      },
    },
    scene: [trackScene],
  });

  // Wire HUD -> Scene events
  bus.on('scene:ready', () => {
    hud.setSceneReady();
  });

  bus.on('ui:start', () => {
    sound.unlockAndStartBgm();
    sound.playClick();
    hud.hideSummary();
    trackScene.startNewCampaign();
  });

  bus.on('ui:new_campaign', () => {
    sound.unlockAndStartBgm();
    sound.playClick();
    hud.hideSummary();
    trackScene.startNewCampaign();
  });

  bus.on('ui:next_stage', () => {
    sound.unlockAndStartBgm();
    sound.playClick();
    hud.hideSummary();
    trackScene.nextStage();
  });

  bus.on('ui:restart_stage', () => {
    sound.unlockAndStartBgm();
    sound.playClick();
    hud.hideSummary();
    trackScene.restartStage();
  });

  bus.on('ui:toggle_mute', () => {
    const muted = sound.toggleMute();
    hud.setMuted(muted);
  });

  bus.on('ui:set_dt', (val: number) => {
    sound.unlockAndStartBgm();
    trackScene.setDt(val);
  });

  bus.on('ui:select_rule', (rule: RuleType) => {
    sound.unlockAndStartBgm();
    trackScene.selectRule(rule);
  });

  bus.on('ui:select_formula', (id: string) => {
    sound.unlockAndStartBgm();
    trackScene.selectFormula(id);
  });

  bus.on('ui:shield', () => {
    sound.unlockAndStartBgm();
    trackScene.triggerShield();
  });

  // Wire Scene -> HUD events
  bus.on('telemetry', (snap: TelemetrySnapshot, stage: StageConfig) => {
    hud.updateTelemetry(snap, stage);
  });

  bus.on('banner', (payload: { text: string; variant?: 'info' | 'success' | 'danger' }) => {
    hud.showBanner(payload.text, payload.variant ?? 'info');
  });

  bus.on('rule:feedback', (payload: { rule: RuleType; ok: boolean }) => {
    hud.flashRuleFeedback(payload.rule, payload.ok);
  });

  bus.on('formula:feedback', (payload: { id: string; ok: boolean }) => {
    hud.flashFormulaFeedback(payload.id, payload.ok);
  });

  bus.on('run:summary', (summary: RunSummary) => {
    hud.showSummary(summary);
  });

  // Register deterministic window.game handle
  window.game = {
    get state() {
      const snap = trackScene.getTelemetry();
      const stage = trackScene.getCurrentStage();
      return {
        screen: snap.screen,
        phase: snap.phase,
        stageIndex: snap.stageIndex,
        score: snap.score,
        lives: snap.lives,
        stability: snap.stability,
        dt: snap.dt,
        avgSlope: snap.avgSlope,
        instSlope: snap.instSlope,
        tangentLocked: snap.tangentLocked,
        shieldActive: snap.shieldActive,
        player: {
          t: snap.trainT,
          x: stage.xFn(snap.trainT),
          v: snap.instSlope,
          a: snap.accel,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        trackScene.stepSimulation(dt);
      }
    },
    startGame() {
      hud.hideSummary();
      trackScene.startNewCampaign();
    },
    setDt(dt: number) {
      trackScene.setDt(dt);
    },
    selectRule(rule: RuleType) {
      trackScene.selectRule(rule);
    },
    selectFormula(id: string) {
      trackScene.selectFormula(id);
    },
    triggerShield() {
      trackScene.triggerShield();
    },
    nextStage() {
      hud.hideSummary();
      trackScene.nextStage();
    },
    restartStage() {
      hud.hideSummary();
      trackScene.restartStage();
    },
    pause() {
      game.scene.pause('TrackScene');
    },
    resume() {
      game.scene.resume('TrackScene');
    },
  };
}

void boot();
