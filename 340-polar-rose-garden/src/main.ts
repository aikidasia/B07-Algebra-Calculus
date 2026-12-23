import Phaser from 'phaser';
import { GARDEN_LEVELS } from './levels';
import { GardenAudio } from './audio';
import { GardenScene, type SceneTelemetry } from './scenes/GardenScene';
import { HudController } from './ui/HudController';
import { bindGardenAutoSave, DEFAULT_SAVE, loadGardenSave, persistGardenSave } from './storage';
import type { GameHandle, PolarEquation, SaveData } from './types';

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

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const audio = new GardenAudio();
  void audio.preload();

  let saveData: SaveData = structuredClone(DEFAULT_SAVE);
  try {
    saveData = await loadGardenSave();
  } catch {
    saveData = structuredClone(DEFAULT_SAVE);
  }

  const gardenScene = new GardenScene();
  let screen: 'title' | 'playing' | 'gameover' = 'title';
  let hud!: HudController;

  const updateWindowGameState = (t?: SceneTelemetry): void => {
    const tel = t ?? gardenScene.getTelemetry();
    const lvl = gardenScene.getLevel();
    handle.state = {
      screen,
      score: saveData.totalScore,
      lives: 3,
      levelIndex: tel.levelIndex,
      levelName: lvl.name,
      bloomPercent: tel.bloomPercent,
      efficiencyPercent: tel.efficiencyPercent,
      spraying: tel.spraying,
      calibrated: tel.calibrated,
      starsEarned: tel.starsEarned,
      equation: gardenScene.getEquation(),
      player: {
        thetaRad: tel.thetaRad,
        armRadius: tel.armRadius,
      },
    };
  };

  const startGame = (): void => {
    screen = 'playing';
    gardenScene.setScreenMode('playing');
    hud.showPlaying();
    hud.syncLevel(gardenScene.getLevel(), gardenScene.getEquation(), saveData);
    updateWindowGameState();
  };

  const selectLevel = (index: number): void => {
    const safeIdx = ((index % GARDEN_LEVELS.length) + GARDEN_LEVELS.length) % GARDEN_LEVELS.length;
    saveData.currentLevelIndex = safeIdx;
    gardenScene.loadLevel(safeIdx, true);
    if (screen !== 'playing') {
      screen = 'playing';
      gardenScene.setScreenMode('playing');
      hud.showPlaying();
    }
    hud.syncLevel(gardenScene.getLevel(), gardenScene.getEquation(), saveData);
    updateWindowGameState();
    void persistGardenSave(saveData);
  };

  hud = new HudController(
    {
      onStartGame: startGame,
      onEquationChange: (partial: Partial<PolarEquation>) => {
        gardenScene.setEquation(partial);
        hud.syncEquation(gardenScene.getEquation());
        updateWindowGameState();
      },
      onIrrigate: () => {
        gardenScene.startIrrigation();
        updateWindowGameState();
      },
      onReset: () => {
        gardenScene.resetCurrentGarden();
        updateWindowGameState();
      },
      onCalibrateCorrect: () => {
        gardenScene.markCalibrated();
        updateWindowGameState();
      },
      onSelectLevel: selectLevel,
      onNextLevel: () => {
        const nextIdx = (gardenScene.getLevelIndex() + 1) % GARDEN_LEVELS.length;
        selectLevel(nextIdx);
      },
      onReplayLevel: () => {
        gardenScene.resetCurrentGarden();
        updateWindowGameState();
      },
      onToggleMute: () => audio.toggleMute(),
    },
    audio
  );

  hud.updateMuteButton(audio.isMuted());
  hud.showTitle();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1c18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (g) => enableTileSpriteHardwareRepeat(g),
    },
  });

  game.scene.add('GardenScene', gardenScene, true, {
    audio,
    callbacks: {
      onTelemetry: (t: SceneTelemetry) => {
        hud.syncTelemetry(t);
        updateWindowGameState(t);
      },
      onLevelComplete: (t: SceneTelemetry) => {
        const lvl = gardenScene.getLevel();
        const prev = saveData.levels[lvl.id];
        const gainedScore = Math.round(t.efficiencyPercent * 10 + t.starsEarned * 250);
        if (!prev || t.starsEarned > prev.stars || t.efficiencyPercent > prev.bestEfficiency) {
          saveData.levels[lvl.id] = {
            stars: Math.max(prev?.stars ?? 0, t.starsEarned),
            bestEfficiency: Math.max(prev?.bestEfficiency ?? 0, t.efficiencyPercent),
            bestTimeSec: prev ? Math.min(prev.bestTimeSec, t.elapsedSec) : t.elapsedSec,
          };
        }
        saveData.totalScore += gainedScore;
        void persistGardenSave(saveData);
        hud.showLevelComplete(t, lvl, saveData);
        updateWindowGameState(t);
      },
    },
  });

  // Keyboard shortcuts for desktop players
  window.addEventListener('keydown', (e) => {
    if (screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      audio.unlockAndStartBgm();
      startGame();
      return;
    }
    if (screen !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      audio.unlockAndStartBgm();
      gardenScene.startIrrigation();
    } else if (e.code === 'KeyR') {
      gardenScene.resetCurrentGarden();
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      const eq = gardenScene.getEquation();
      gardenScene.setEquation({ a: +(eq.a + 0.2).toFixed(1) });
      hud.syncEquation(gardenScene.getEquation());
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      const eq = gardenScene.getEquation();
      gardenScene.setEquation({ a: +(eq.a - 0.2).toFixed(1) });
      hud.syncEquation(gardenScene.getEquation());
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      const eq = gardenScene.getEquation();
      if (eq.family === 'rose') {
        gardenScene.setEquation({ n: eq.n + 1 });
      } else {
        gardenScene.setEquation({ b: +(eq.b + 0.2).toFixed(1) });
      }
      hud.syncEquation(gardenScene.getEquation());
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      const eq = gardenScene.getEquation();
      if (eq.family === 'rose') {
        gardenScene.setEquation({ n: eq.n - 1 });
      } else {
        gardenScene.setEquation({ b: +(eq.b - 0.2).toFixed(1) });
      }
      hud.syncEquation(gardenScene.getEquation());
    }
  });

  // WebGL context lost safeguard
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  bindGardenAutoSave(() => saveData);

  const handle: GameHandle = {
    state: {
      screen: 'title',
      score: saveData.totalScore,
      lives: 3,
      levelIndex: 0,
      levelName: GARDEN_LEVELS[0].name,
      bloomPercent: 0,
      efficiencyPercent: 100,
      spraying: false,
      calibrated: false,
      starsEarned: 0,
      equation: structuredClone(GARDEN_LEVELS[0].initialEquation),
      player: { thetaRad: 0, armRadius: 1.6 },
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        gardenScene.stepSimulation(step);
      }
      updateWindowGameState();
    },
    pause() {
      gardenScene.setPaused(true);
    },
    resume() {
      gardenScene.setPaused(false);
    },
    startGame,
    selectLevel,
    setParams(partial: Partial<PolarEquation>) {
      gardenScene.setEquation(partial);
      hud.syncEquation(gardenScene.getEquation());
      updateWindowGameState();
    },
    startIrrigation() {
      gardenScene.startIrrigation();
      updateWindowGameState();
    },
    resetGarden() {
      gardenScene.resetCurrentGarden();
      updateWindowGameState();
    },
  };

  window.game = handle;
}

void bootstrap();
