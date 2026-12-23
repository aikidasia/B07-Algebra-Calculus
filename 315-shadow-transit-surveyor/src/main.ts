import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { STAGES } from './data/stages';
import { surveyAudio } from './audio';
import { SurveyScene } from './scenes/SurveyScene';
import { SurveyHud } from './ui/SurveyHud';
import type {
  GameScreen,
  GameStateSnapshot,
  SaveData,
  SimilarityTheorem,
  SurveyStep,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  completedRuns: 0,
};

async function bootstrap(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly if fonts API unavailable
  }

  const savedRaw = await loadState<Partial<SaveData>>('shadow_transit_save_v1', DEFAULT_SAVE);
  let saveData: SaveData = {
    schemaVersion: 1,
    bestScore: Number.isFinite(savedRaw?.bestScore) ? Number(savedRaw.bestScore) : 0,
    completedRuns: Number.isFinite(savedRaw?.completedRuns) ? Number(savedRaw.completedRuns) : 0,
  };

  let screen: GameScreen = 'title';
  let stageIndex = 0;
  let step: SurveyStep = 'verify';
  let score = 0;
  let stageMistakes = 0;
  let totalMistakes = 0;
  let crackLevel = 0;
  let quakeActive = false;

  const scene = new SurveyScene();

  const hud = new SurveyHud({
    onStart: () => startGame(),
    onReplay: () => startGame(),
    onSelectTheorem: (theorem) => handleSelectTheorem(theorem),
    onHoverTheorem: (theorem) => scene.setHighlightTheorem(theorem),
    onSubmitProportion: (slots) => handleSubmitProportion(slots),
    onSubmitAnswer: (val) => handleSubmitAnswer(val),
    onNextStage: () => handleNextStage(),
    onRecalibrate: () => handleRecalibrate(),
    onToggleMute: () => surveyAudio.toggleMute(),
    onUiClick: () => surveyAudio.play('click', { jitter: 0.06 }),
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b2118',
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

  // Preload audio in parallel
  void surveyAudio.preload();

  scene.bus.on('ready', () => {
    hud.setReady(surveyAudio.isMuted());
    hud.showTitle();
    scene.loadStage(STAGES[0], 'verify');
    scene.setMode('title');
  });

  scene.bus.on('lensClick', () => {
    handleRecalibrate();
  });

  function startGame(): void {
    surveyAudio.unlockAndStartBgm();
    screen = 'playing';
    stageIndex = 0;
    step = 'verify';
    score = 0;
    stageMistakes = 0;
    totalMistakes = 0;
    crackLevel = 0;
    quakeActive = false;

    hud.updateScore(score);
    hud.setCrackVisible(false);
    hud.showPlaying();
    loadCurrentStage();
  }

  function loadCurrentStage(): void {
    const stage = STAGES[stageIndex];
    step = 'verify';
    stageMistakes = 0;
    crackLevel = 0;
    quakeActive = false;

    scene.setMode('playing');
    scene.loadStage(stage, 'verify');
    hud.setCrackVisible(false);
    hud.setStage(stage, STAGES.length);
  }

  function handleRecalibrate(): void {
    if (crackLevel <= 0) return;
    crackLevel = 0;
    scene.setCrackLevel(0);
    hud.setCrackVisible(false);
    surveyAudio.play('recalibrate');
    hud.showFeedback('Brass optics recalibrated! Sightlines are crystal clear.', 'ok');
  }

  function addLensCrack(): void {
    crackLevel = Math.min(3, crackLevel + 1);
    scene.setCrackLevel(crackLevel);
    hud.setCrackVisible(true);
    surveyAudio.play('crack');
  }

  function handleSelectTheorem(theorem: SimilarityTheorem): void {
    if (screen !== 'playing' || step !== 'verify') return;
    const stage = STAGES[stageIndex];

    if (theorem === stage.theorem) {
      crackLevel = 0;
      scene.setCrackLevel(0);
      hud.setCrackVisible(false);
      surveyAudio.play('lock');
      step = 'proportion';
      scene.setStep('proportion');
      hud.setStep('proportion');
      hud.showFeedback(stage.theoremExplanation, 'ok');
    } else {
      stageMistakes++;
      totalMistakes++;
      addLensCrack();
      hud.showFeedback(stage.theoremHints[theorem], 'warn');
    }
  }

  function handleSubmitProportion(slots: [string, string, string]): void {
    if (screen !== 'playing' || step !== 'proportion') return;
    const stage = STAGES[stageIndex];

    const isValid = stage.validProportions.some(
      (vp) => vp[0] === slots[0] && vp[1] === slots[1] && vp[2] === slots[2],
    );

    if (isValid) {
      quakeActive = false;
      crackLevel = 0;
      scene.setQuake(false);
      scene.setCrackLevel(0);
      scene.animateMonumentScale(1.0);
      hud.setCrackVisible(false);
      surveyAudio.play('lock');

      const tileMap = new Map(stage.tiles.map((t) => [t.id, t]));
      const s0 = tileMap.get(slots[0])!.shortLabel;
      const s1 = tileMap.get(slots[1])!.shortLabel;
      const s2 = tileMap.get(slots[2])!.shortLabel;
      const eqStr = `${stage.unknownVar} / ${s0}  =  ${s1} / ${s2}`;

      step = 'solve';
      scene.setStep('solve');
      hud.setStep('solve', eqStr);
      hud.showFeedback('Proportion locked! Ground stabilized—now solve for the measurement.', 'ok');
      return;
    }

    // Wrong proportion -> check inverted-ratio gag!
    stageMistakes++;
    totalMistakes++;
    quakeActive = true;
    scene.setQuake(true);
    surveyAudio.play('quake');
    surveyAudio.play('boing');

    const gag = stage.invertedGags.find(
      (g) => g.triple[0] === slots[0] && g.triple[1] === slots[1] && g.triple[2] === slots[2],
    );

    if (gag) {
      scene.animateMonumentScale(gag.gag === 'tiny' ? 0.22 : 2.1);
      hud.showFeedback(gag.message, 'warn');
    } else {
      scene.animateMonumentScale(0.35);
      addLensCrack();
      hud.showFeedback(
        'Proportion off! Match corresponding sides in strict order (Target / Reference = Target / Reference).',
        'warn',
      );
    }
  }

  function handleSubmitAnswer(value: number): void {
    if (screen !== 'playing' || step !== 'solve') return;
    const stage = STAGES[stageIndex];

    if (Math.abs(value - stage.answer) < 0.01) {
      quakeActive = false;
      crackLevel = 0;
      scene.setQuake(false);
      scene.setCrackLevel(0);
      scene.animateMonumentScale(1.0);
      hud.setCrackVisible(false);

      const stagePoints = Math.max(150, 350 - stageMistakes * 50);
      score += stagePoints;
      hud.updateScore(score);

      step = 'complete';
      scene.setStep('complete');
      scene.showVerifiedStamp(stage.stampText);
      hud.setStep('complete');
      hud.showFeedback(`Spot on! +${stagePoints} pts logged in the Royal Survey Archive.`, 'ok');

      surveyAudio.play('stamp');
      setTimeout(() => surveyAudio.play('chime'), 140);
      return;
    }

    stageMistakes++;
    totalMistakes++;
    addLensCrack();

    if (value < stage.answer * 0.65) {
      quakeActive = true;
      scene.setQuake(true);
      scene.animateMonumentScale(0.32);
      surveyAudio.play('boing');
      hud.showFeedback(
        `${value} ${stage.unit} is far too small! ${stage.solveHint}`,
        'warn',
      );
    } else if (value > stage.answer * 1.45) {
      quakeActive = true;
      scene.setQuake(true);
      scene.animateMonumentScale(1.85);
      surveyAudio.play('boing');
      hud.showFeedback(
        `${value} ${stage.unit} is skyscraper-tall! ${stage.solveHint}`,
        'warn',
      );
    } else {
      hud.showFeedback(`Close, but not exact. ${stage.solveHint}`, 'warn');
    }
  }

  function handleNextStage(): void {
    if (screen !== 'playing' || step !== 'complete') return;

    if (stageIndex + 1 < STAGES.length) {
      stageIndex++;
      loadCurrentStage();
    } else {
      screen = 'gameover';
      scene.setMode('gameover');
      saveData = {
        schemaVersion: 1,
        bestScore: Math.max(saveData.bestScore, score),
        completedRuns: saveData.completedRuns + 1,
      };
      void saveState('shadow_transit_save_v1', saveData);
      hud.showSummary(STAGES, score, saveData.bestScore, totalMistakes);
    }
  }

  function getStateSnapshot(): GameStateSnapshot {
    const stage = STAGES[stageIndex] ?? STAGES[0];
    return {
      screen,
      score,
      lives: Math.max(0, 3 - crackLevel),
      stageIndex,
      stageId: stage.id,
      step,
      crackLevel,
      quakeActive,
      monumentScale: scene.getMonumentScale(),
      player: scene.getPlayerPosition(),
    };
  }

  window.game = {
    get state() {
      return getStateSnapshot();
    },
    sim(seconds: number) {
      scene.stepSim(seconds);
    },
    pause() {
      phaserGame.scene.pause('SurveyScene');
    },
    resume() {
      phaserGame.scene.resume('SurveyScene');
    },
    startGame,
    selectTheorem: handleSelectTheorem,
    submitProportion: handleSubmitProportion,
    submitAnswer: handleSubmitAnswer,
    nextStage: handleNextStage,
    recalibrate: handleRecalibrate,
  };
}

void bootstrap();
