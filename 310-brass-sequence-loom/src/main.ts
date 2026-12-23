import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type {
  ChimeUnlock,
  GameScreen,
  InspectLens,
  LoomStateSnapshot,
  SaveData,
  SequenceKind,
  SequencePuzzle,
} from './types';
import {
  evaluateTerm,
  formatNum,
  formatSubscript,
  getInitialGuess,
  getPuzzleForStage,
} from './sequences';
import { LoomAudio } from './audio';
import { LoomScene } from './LoomScene';
import { LoomHud } from './hud';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  solvedCount: 0,
  unlockedChimeIds: [],
};

class BrassSequenceLoomApp {
  private phaserGame!: Phaser.Game;
  private scene!: LoomScene;
  private hud!: LoomHud;
  private audio = new LoomAudio();

  private screen: GameScreen = 'title';
  private stage = 1;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private jams = 0;
  private solvedCount = 0;
  private highScore = 0;

  private puzzle: SequencePuzzle = getPuzzleForStage(1);
  private selectedKind: SequenceKind = 'arithmetic';
  private selectedA1 = 120;
  private selectedStep = 10;
  private inspectLens: InspectLens = 'diff';
  private solved = false;
  private sceneReady = false;
  private melodyTimers: number[] = [];

  private chimes: ChimeUnlock[] = [
    {
      id: 'crystal',
      name: 'Amber Crystal Chime',
      unlockStreak: 5,
      unlocked: false,
      enabled: true,
    },
    {
      id: 'celestial',
      name: 'Celestial Astrolabe Chime',
      unlockStreak: 10,
      unlocked: false,
      enabled: true,
    },
  ];

  async boot(): Promise<void> {
    await document.fonts.ready.catch(() => {});

    this.hud = new LoomHud({
      onStart: () => this.startGame(),
      onModeChange: (kind) => this.setMode(kind),
      onA1Change: (val) => this.setA1(val),
      onStepChange: (val) => this.setStep(val),
      onPlayMelody: () => this.playFourNotePreview(),
      onLensChange: (lens) => this.toggleLens(lens),
      onSynthesize: () => this.submitFormula(),
      onNextPuzzle: () => this.nextPuzzle(),
      onToggleChimes: () => this.toggleAllChimes(),
      onToggleMute: () => this.toggleMute(),
    });
    this.hud.setStartReady(false);
    this.hud.showTitle();

    // Load saved progress & BGM in parallel
    const [saved] = await Promise.all([
      loadState<SaveData>('brass_sequence_loom_v1', DEFAULT_SAVE),
      this.audio.initAndLoad(),
    ]);
    this.hydrateSave(saved);

    // Initialize Phaser 4 scene
    this.scene = new LoomScene({
      onBarClicked: (idx) => this.playSingleBarNote(idx),
      onChimeClicked: (id) => this.handleChimeClick(id),
      onSceneReady: () => this.onSceneReady(),
    });

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#130b07',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        antialias: true,
      },
      scene: [this.scene],
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Keyboard shortcuts (Enter to synthesize / advance, Space to play preview)
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (this.solved) this.nextPuzzle();
        else this.submitFormula();
      } else if (e.key === ' ') {
        e.preventDefault();
        this.playFourNotePreview();
      }
    });

    // Register auto-save
    registerAutoSave(() => ({ brass_sequence_loom_v1: this.buildSaveData() }), {
      intervalMs: 12000,
    });

    this.registerWindowHandle();
  }

  private hydrateSave(raw: SaveData | null): void {
    if (!raw || typeof raw !== 'object') return;
    this.highScore = Number.isFinite(raw.highScore) ? raw.highScore : 0;
    this.bestStreak = Number.isFinite(raw.bestStreak) ? raw.bestStreak : 0;
    this.solvedCount = Number.isFinite(raw.solvedCount) ? raw.solvedCount : 0;
    const ids = Array.isArray(raw.unlockedChimeIds) ? raw.unlockedChimeIds : [];
    for (const chime of this.chimes) {
      if (ids.includes(chime.id)) {
        chime.unlocked = true;
        chime.enabled = true;
      }
    }
  }

  private buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.score),
      bestStreak: Math.max(this.bestStreak, this.streak),
      solvedCount: this.solvedCount,
      unlockedChimeIds: this.chimes.filter((c) => c.unlocked).map((c) => c.id),
    };
  }

  private persistSave(): void {
    saveState('brass_sequence_loom_v1', this.buildSaveData()).catch(() => {});
  }

  private onSceneReady(): void {
    this.sceneReady = true;
    this.hud.setStartReady(true);
    this.loadStage(1, false);
  }

  public startGame(): void {
    if (!this.sceneReady) return;
    this.audio.unlock();
    this.audio.playGearClick(1.2);
    this.screen = 'playing';
    this.hud.showGameplay();
    this.syncUI();
    this.playFourNotePreview();
  }

  private loadStage(stageNum: number, autoPlayPreview = true): void {
    this.clearMelodyTimers();
    this.stage = stageNum;
    this.puzzle = getPuzzleForStage(stageNum);
    const guess = getInitialGuess(this.puzzle);
    this.selectedKind = guess.kind;
    this.selectedA1 = guess.a1;
    this.selectedStep = guess.step;
    this.solved = false;

    this.scene.setPuzzle(this.puzzle, false);
    this.scene.setInspectLens(this.inspectLens);
    this.scene.setChimes(this.chimes);
    this.hud.setFeedback(
      `Inspect a₁–a₄ to find constant +d or ×r, then assemble the explicit rule for a${formatSubscript(this.puzzle.targetN)}.`,
      'neutral'
    );
    this.syncUI();

    if (autoPlayPreview && this.screen === 'playing') {
      this.playFourNotePreview();
    }
  }

  private syncUI(): void {
    this.hud.updateStats(
      this.stage,
      this.puzzle.title,
      this.score,
      this.streak,
      this.chimes,
      this.audio.isMuted()
    );
    this.hud.updateFormulaControls(
      this.puzzle,
      this.selectedKind,
      this.selectedA1,
      this.selectedStep,
      this.inspectLens,
      this.solved
    );
  }

  private getActiveChimeFlags(): { crystal: boolean; celestial: boolean } {
    const crystal = this.chimes.find((c) => c.id === 'crystal');
    const celestial = this.chimes.find((c) => c.id === 'celestial');
    return {
      crystal: Boolean(crystal?.unlocked && crystal.enabled),
      celestial: Boolean(celestial?.unlocked && celestial.enabled),
    };
  }

  private setMode(kind: SequenceKind): void {
    if (this.solved) return;
    this.audio.unlock();
    this.audio.playGearClick(kind === 'arithmetic' ? 1.0 : 1.25);
    this.selectedKind = kind;
    // Automatically switch diagnostic lens to help visual alignment
    this.inspectLens = kind === 'arithmetic' ? 'diff' : 'ratio';
    this.scene.setInspectLens(this.inspectLens);
    this.syncUI();
  }

  private setA1(val: number): void {
    if (this.solved) return;
    this.audio.unlock();
    this.audio.playGearClick(0.95);
    this.selectedA1 = Math.round(val * 100) / 100;
    this.syncUI();
  }

  private setStep(val: number): void {
    if (this.solved) return;
    this.audio.unlock();
    this.audio.playGearClick(1.1);
    this.selectedStep = Math.round(val * 100) / 100;
    this.syncUI();
  }

  private toggleLens(lens: InspectLens): void {
    this.audio.unlock();
    this.audio.playGearClick(1.3);
    this.inspectLens = this.inspectLens === lens ? 'off' : lens;
    this.scene.setInspectLens(this.inspectLens);
    this.syncUI();
  }

  private clearMelodyTimers(): void {
    for (const id of this.melodyTimers) {
      window.clearTimeout(id);
    }
    this.melodyTimers = [];
  }

  public playFourNotePreview(): void {
    this.audio.unlock();
    this.clearMelodyTimers();
    const terms = this.puzzle.terms;
    const minT = Math.min(...terms);
    const maxT = Math.max(...terms);
    const chimes = this.getActiveChimeFlags();
    this.scene.playMelodyAnimation();

    terms.forEach((term, idx) => {
      const id = window.setTimeout(() => {
        this.scene.pulseBar(idx);
        this.audio.playMusicBoxNote(term, minT, maxT, 0, chimes);
      }, idx * 320);
      this.melodyTimers.push(id);
    });
  }

  private playSingleBarNote(index: number): void {
    this.audio.unlock();
    const terms = this.puzzle.terms;
    const minT = Math.min(...terms);
    const maxT = Math.max(...terms);
    this.audio.playMusicBoxNote(terms[index], minT, maxT, 0, this.getActiveChimeFlags());
  }

  private handleChimeClick(chimeId: 'crystal' | 'celestial'): void {
    this.audio.unlock();
    const chime = this.chimes.find((c) => c.id === chimeId);
    if (!chime) return;
    if (!chime.unlocked) {
      this.audio.playGearClick(0.7);
      this.hud.setFeedback(
        `Complete ${chime.unlockStreak} sequences in a row without a gear jam to unlock the ${chime.name}!`,
        'neutral'
      );
      return;
    }
    chime.enabled = !chime.enabled;
    this.scene.setChimes(this.chimes);
    if (chime.enabled) {
      this.audio.playDecorativeChimeRing(chimeId);
      this.scene.triggerChimeRingEffect(chimeId);
    } else {
      this.audio.playGearClick(0.85);
    }
    this.syncUI();
  }

  private toggleAllChimes(): void {
    this.audio.unlock();
    const unlocked = this.chimes.filter((c) => c.unlocked);
    if (unlocked.length === 0) {
      this.audio.playGearClick(0.75);
      this.hud.setFeedback(
        'Finish 5 sequences without a jam to unlock your first rare decorative chime!',
        'neutral'
      );
      return;
    }
    const anyOn = unlocked.some((c) => c.enabled);
    unlocked.forEach((c) => {
      c.enabled = !anyOn;
    });
    this.scene.setChimes(this.chimes);
    if (!anyOn) {
      this.audio.playDecorativeChimeRing(unlocked[0].id);
      this.scene.triggerChimeRingEffect(unlocked[0].id);
    } else {
      this.audio.playGearClick(0.85);
    }
    this.syncUI();
  }

  private toggleMute(): void {
    this.audio.unlock();
    this.audio.toggleMute();
    this.syncUI();
  }

  public setFormula(kind: SequenceKind, a1: number, step: number): void {
    this.selectedKind = kind;
    this.selectedA1 = a1;
    this.selectedStep = step;
    this.syncUI();
  }

  public submitFormula(): void {
    if (this.screen !== 'playing' || this.solved) return;
    this.audio.unlock();

    const kindOk = this.selectedKind === this.puzzle.kind;
    const a1Ok = Math.abs(this.selectedA1 - this.puzzle.a1) < 1e-4;
    const stepOk = Math.abs(this.selectedStep - this.puzzle.step) < 1e-4;

    if (kindOk && a1Ok && stepOk) {
      this.solved = true;
      this.streak += 1;
      this.solvedCount += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const pts = 100 + Math.min(100, (this.streak - 1) * 20);
      this.score += pts;
      this.highScore = Math.max(this.highScore, this.score);

      // Check for rare decorative chime unlocks!
      let unlockedNow: ChimeUnlock | null = null;
      for (const chime of this.chimes) {
        if (!chime.unlocked && this.streak >= chime.unlockStreak) {
          chime.unlocked = true;
          chime.enabled = true;
          unlockedNow = chime;
        }
      }

      this.scene.setChimes(this.chimes);
      this.scene.triggerSynthesisSuccess();
      this.audio.playSynthesisSuccess(this.getActiveChimeFlags());

      const sub = formatSubscript(this.puzzle.targetN);
      if (unlockedNow) {
        this.audio.playDecorativeChimeRing(unlockedNow.id);
        this.scene.triggerChimeRingEffect(unlockedNow.id);
        this.hud.setFeedback(
          `RARE CHIME UNLOCKED: ${unlockedNow.name}! Synthesized a${sub} = ${formatNum(this.puzzle.targetValue)} Hz (+${pts} pts).`,
          'chime'
        );
      } else {
        this.hud.setFeedback(
          `Harmonic Synthesis! Exact rule jumped straight to a${sub} = ${formatNum(this.puzzle.targetValue)} Hz (+${pts} pts).`,
          'success'
        );
      }

      this.persistSave();
      this.syncUI();
    } else {
      // Brass Gear Jam!
      this.jams += 1;
      this.streak = 0;
      this.scene.triggerGearJam();
      this.audio.playGearJam();

      // Clear, encouraging mathematical diagnostic feedback
      const produced = [1, 2, 3, 4].map((n) =>
        formatNum(evaluateTerm(this.selectedKind, this.selectedA1, this.selectedStep, n))
      );
      let hint = '';
      if (!kindOk) {
        hint =
          this.puzzle.kind === 'arithmetic'
            ? 'Gear Jam! Check Inspect +d: the differences between consecutive terms are constant (Arithmetic).'
            : 'Gear Jam! Check Inspect ×r: the ratios between consecutive terms are constant (Geometric).';
      } else if (!a1Ok) {
        hint = `Gear Jam! Your rule starts at a₁ = ${formatNum(this.selectedA1)}, but the cylinder's first term is ${formatNum(this.puzzle.a1)}.`;
      } else {
        const paramName = this.puzzle.kind === 'arithmetic' ? 'd' : 'r';
        hint = `Gear Jam! Your rule plays [${produced.join(', ')}]. Adjust ${paramName} to match [${this.puzzle.terms.map(formatNum).join(', ')}].`;
      }

      this.hud.setFeedback(hint, 'jam');
      this.syncUI();
    }
  }

  public nextPuzzle(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    this.audio.playGearClick(1.2);
    this.loadStage(this.stage + 1, true);
  }

  private getStateSnapshot(): LoomStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      stage: this.stage,
      streak: this.streak,
      bestStreak: this.bestStreak,
      jams: this.jams,
      solved: this.solved,
      inspectLens: this.inspectLens,
      selectedKind: this.selectedKind,
      selectedA1: this.selectedA1,
      selectedStep: this.selectedStep,
      unlockedChimes: this.chimes.filter((c) => c.unlocked).map((c) => c.id),
      puzzle: {
        title: this.puzzle.title,
        kind: this.puzzle.kind,
        terms: [...this.puzzle.terms],
        targetN: this.puzzle.targetN,
        targetValue: this.puzzle.targetValue,
      },
      player: {
        x: Math.round(this.phaserGame?.scale?.width * 0.5 || 640),
        y: Math.round(this.phaserGame?.scale?.height * 0.5 || 360),
        composerLevel: this.stage,
      },
    };
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state(): LoomStateSnapshot {
        return app.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.scene?.stepSim(dt);
        }
      },
      pause(): void {
        app.phaserGame?.scene?.pause('LoomScene');
      },
      resume(): void {
        app.phaserGame?.scene?.resume('LoomScene');
      },
      startGame(): void {
        app.startGame();
      },
      submitFormula(): void {
        app.submitFormula();
      },
      nextPuzzle(): void {
        app.nextPuzzle();
      },
      setFormula(kind: SequenceKind, a1: number, step: number): void {
        app.setFormula(kind, a1, step);
      },
    };
  }
}

const app = new BrassSequenceLoomApp();
app.boot();
