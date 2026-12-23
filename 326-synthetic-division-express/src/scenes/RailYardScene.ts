import Phaser from 'phaser';
import {
  buildGapOptions,
  degreeLabel,
  evaluateSyntheticDivision,
  formatFactor,
  formatPolynomial,
  getNonZeroTerms,
  LEVELS,
} from '../levels';
import { SoundEngine } from '../sound';
import { GameUI } from '../ui';
import type {
  CascadeStep,
  GamePublicState,
  GapChallenge,
  LevelConfig,
  PlayPhase,
  ScreenState,
} from '../types';

interface LayoutMetrics {
  w: number;
  h: number;
  topSafe: number;
  bottomSafe: number;
  railTopY: number;
  rowMidY: number;
  rowBotY: number;
  locoRailY: number;
  switchX: number;
  gateX: number;
  colX: number[];
  colSpacing: number;
  carWidth: number;
  carHeight: number;
  compact: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface PlacedSlot {
  value: number;
  termIndex: number | null; // null if 0-car
}

export class RailYardScene extends Phaser.Scene {
  private sfx!: SoundEngine;
  private ui!: GameUI;

  // Game progression state
  private screenState: ScreenState = 'title';
  private phase: PlayPhase = 'loading';
  private levelIndex = 0;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private lives = 3;
  private totalGapsPatched = 0;

  // Per-level state
  private selectedC = 1;
  private placedSlots: (PlacedSlot | null)[] = [];
  private turboActive = false;
  private turboBonusEarned = 0;
  private gapBonusEarned = 0;
  private remainderValue: number | null = null;

  // Cascade simulation state
  private cascadeSteps: CascadeStep[] = [];
  private currentStepIdx = -1;
  private stepProgress = 0; // 0..1 within current step
  private completedMid: (number | null)[] = [];
  private completedBot: (number | null)[] = [];
  private patchedCols = new Set<string>();
  private activeGap: GapChallenge | null = null;
  private gateOpenTimer = 0;
  private isPaused = false;
  private simTime = 0;
  private bgScrollX = 0;
  private locoX = 0;
  private locoTargetX = 0;
  private shakeTimer = 0;
  private errorSlotIdx = -1;
  private errorFlashTimer = 0;

  // Gamepad edge detection
  private prevPadButtons: boolean[] = [];

  // Visual layers
  private bgTile!: Phaser.GameObjects.TileSprite;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private arrowGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private dynamicContainer!: Phaser.GameObjects.Container;
  private locoSprite!: Phaser.GameObjects.Image;
  private gateSprite!: Phaser.GameObjects.Sprite;
  private carSprites: (Phaser.GameObjects.Image | null)[] = [];
  private carTexts: (Phaser.GameObjects.Text | null)[] = [];
  private slotHitZones: Phaser.GameObjects.Zone[] = [];
  private degreeTexts: Phaser.GameObjects.Text[] = [];
  private midTexts: Phaser.GameObjects.Text[] = [];
  private botTexts: Phaser.GameObjects.Text[] = [];
  private switchValText!: Phaser.GameObjects.Text;
  private switchFactorText!: Phaser.GameObjects.Text;
  private remainderLabelText!: Phaser.GameObjects.Text;
  private sparks: SparkParticle[] = [];

  private layout!: LayoutMetrics;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keydownHandler?: (e: KeyboardEvent) => void;

  constructor() {
    super({ key: 'RailYardScene' });
  }

  public preload(): void {
    this.load.image('railyard_bg', 'assets/backgrounds/railyard_bg.png');
    this.load.image('locomotive', 'assets/sprites/locomotive.png');
    this.load.image('railcar_coeff', 'assets/sprites/railcar_coeff.png');
    this.load.image('railcar_zero', 'assets/sprites/railcar_zero.png');
    this.load.spritesheet('factor_gate', 'assets/sprites/factor_gate_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Reset singleton state on restart
    this.screenState = 'title';
    this.phase = 'loading';
    this.levelIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.lives = 3;
    this.totalGapsPatched = 0;
    this.turboActive = false;
    this.activeGap = null;
    this.sparks = [];
    this.isPaused = false;

    this.sfx = new SoundEngine();
    this.ui = new GameUI({
      onStartGame: () => this.startGame(),
      onPlaceTerm: (termIdx, coeff) => this.handlePlaceTerm(termIdx, coeff),
      onPlaceZero: () => this.handlePlaceZero(),
      onUndoSlot: () => this.handleUndoSlot(),
      onLockLineup: () => this.handleLockLineup(),
      onSelectRoot: (c) => this.handleSelectRoot(c),
      onLaunchCascade: () => this.handleLaunchCascade(),
      onToggleTurbo: () => this.handleToggleTurbo(),
      onPrecisionSwitch: () => this.handlePrecisionSwitch(),
      onSelectGapOption: (val) => this.handleSelectGapOption(val),
      onNextLevel: () => this.handleNextLevel(),
      onRestartAll: () => this.restartFullRun(),
      onResetLevel: () => this.loadLevel(this.levelIndex),
      onToggleMute: () => this.sfx.toggleMute(),
    });
    this.ui.setMuteLabel(this.sfx.isMuted());

    // Background tile sprite
    const w = this.scale.width;
    const h = this.scale.height;
    this.bgTile = this.add.tileSprite(0, 0, w, h, 'railyard_bg').setOrigin(0, 0).setDepth(0);

    // Schematic graphics layers
    this.trackGfx = this.add.graphics().setDepth(2);
    this.dynamicContainer = this.add.container(0, 0).setDepth(5);
    this.arrowGfx = this.add.graphics().setDepth(8);
    this.fxGfx = this.add.graphics().setDepth(12);

    // Gate sprite (2 states: 0=locked, 1=open)
    this.gateSprite = this.add.sprite(0, 0, 'factor_gate', 0).setOrigin(0.5, 0.98).setDepth(6);

    // Locomotive sprite
    this.locoSprite = this.add.image(0, 0, 'locomotive').setOrigin(0.5, 0.96).setDepth(9);

    // Root switch text objects
    this.switchValText = this.add
      .text(0, 0, 'c', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '30px',
        color: '#ffb02e',
        stroke: '#060c14',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.switchFactorText = this.add
      .text(0, 0, '(x - c)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#93b0cc',
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.remainderLabelText = this.add
      .text(0, 0, 'R', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#93b0cc',
      })
      .setOrigin(0.5)
      .setDepth(7);

    // Load initial level data (visible live behind title screen!)
    this.loadLevel(0, false);
    this.ui.setScreen('title');

    // Initial layout & resize listener
    this.layoutScene(w, h);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Keyboard shortcuts
    this.keydownHandler = (e: KeyboardEvent) => this.handleKeyDown(e);
    window.addEventListener('keydown', this.keydownHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.keydownHandler) window.removeEventListener('keydown', this.keydownHandler);
    });

    this.registerWindowHandle();
  }

  private get currentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildPublicState(),
      sim: (seconds: number) => {
        const dt = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / dt));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.syncPublicState();
      },
      pause: () => {
        this.isPaused = true;
      },
      resume: () => {
        this.isPaused = false;
      },
      startGame: () => this.startGame(),
      selectRoot: (c: number) => this.handleSelectRoot(c),
      autoLoadManifest: () => this.autoLoadManifest(),
      launchCascade: () => this.handleLaunchCascade(),
    };
  }

  private buildPublicState(): GamePublicState {
    return {
      screen: this.screenState,
      phase: this.phase,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      score: this.score,
      streak: this.streak,
      bestStreak: this.bestStreak,
      lives: this.lives,
      selectedC: this.selectedC,
      loadedSlots: this.placedSlots.map((s) => (s ? s.value : null)),
      turboActive: this.turboActive,
      remainder: this.remainderValue,
      player: {
        x: Math.round(this.locoX),
        y: Math.round(this.layout?.locoRailY ?? 0),
        activeCol: this.currentStepIdx >= 0 ? (this.cascadeSteps[this.currentStepIdx]?.col ?? 0) : 0,
      },
    };
  }

  private syncPublicState(): void {
    if (window.game) {
      window.game.state = this.buildPublicState();
    }
  }

  public startGame(): void {
    this.sfx.unlockAndStartBgm();
    if (this.screenState !== 'title') return;
    this.sfx.playSwitch(4);
    this.screenState = 'playing';
    this.ui.setScreen('playing');
    this.loadLevel(0, true);
    this.syncPublicState();
  }

  private restartFullRun(): void {
    this.sfx.unlockAndStartBgm();
    this.sfx.playSwitch(5);
    this.score = 0;
    this.streak = 0;
    this.lives = 3;
    this.totalGapsPatched = 0;
    this.screenState = 'playing';
    this.ui.setScreen('playing');
    this.loadLevel(0, true);
    this.syncPublicState();
  }

  private loadLevel(index: number, announce = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.currentLevel;

    this.phase = 'loading';
    this.selectedC = lvl.defaultC;
    this.placedSlots = new Array(lvl.coeffs.length).fill(null);
    this.turboActive = false;
    this.turboBonusEarned = 0;
    this.gapBonusEarned = 0;
    this.remainderValue = null;
    this.cascadeSteps = [];
    this.currentStepIdx = -1;
    this.stepProgress = 0;
    this.completedMid = new Array(lvl.coeffs.length).fill(null);
    this.completedBot = new Array(lvl.coeffs.length).fill(null);
    this.patchedCols.clear();
    this.activeGap = null;
    this.gateOpenTimer = 0;
    this.errorSlotIdx = -1;
    this.errorFlashTimer = 0;

    this.gateSprite.setFrame(0);
    this.ui.renderLevelHeader(lvl);
    this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
    this.ui.renderRootCandidates(lvl, this.selectedC);
    this.ui.setPhase(this.phase, this.turboActive);
    this.ui.showGapChallenge(null);
    if (announce) {
      this.ui.setStatus(lvl.tip, 'info');
    }

    this.rebuildSlotObjects();
    this.refreshLoaderUI();
    if (this.layout) {
      this.layoutScene(this.scale.width, this.scale.height);
    }
    this.locoX = this.layout ? this.layout.switchX - 40 : 120;
    this.locoTargetX = this.locoX;
    this.syncPublicState();
  }

  private rebuildSlotObjects(): void {
    this.dynamicContainer.removeAll(true);
    this.carSprites = [];
    this.carTexts = [];
    this.slotHitZones = [];
    this.degreeTexts = [];
    this.midTexts = [];
    this.botTexts = [];

    const n = this.currentLevel.coeffs.length;
    for (let i = 0; i < n; i++) {
      const degTxt = this.add
        .text(0, 0, degreeLabel(this.currentLevel.degree - i), {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          color: '#7da6c7',
        })
        .setOrigin(0.5);
      this.dynamicContainer.add(degTxt);
      this.degreeTexts.push(degTxt);

      const midTxt = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '22px',
          color: '#ffb02e',
          stroke: '#060c14',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      this.dynamicContainer.add(midTxt);
      this.midTexts.push(midTxt);

      const botTxt = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '24px',
          color: '#22e898',
          stroke: '#060c14',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      this.dynamicContainer.add(botTxt);
      this.botTexts.push(botTxt);

      const zone = this.add.zone(0, 0, 96, 64).setInteractive({ useHandCursor: true });
      const slotIdx = i;
      zone.on('pointerdown', () => {
        if (this.screenState === 'playing' && this.phase === 'loading' && this.placedSlots[slotIdx]) {
          this.removeSlotAt(slotIdx);
        }
      });
      this.dynamicContainer.add(zone);
      this.slotHitZones.push(zone);

      this.carSprites.push(null);
      this.carTexts.push(null);
    }
  }

  private refreshLoaderUI(): void {
    const used = new Set<number>();
    this.placedSlots.forEach((s) => {
      if (s && s.termIndex !== null) used.add(s.termIndex);
    });
    const allFilled = this.placedSlots.every((s) => s !== null);
    this.ui.renderLoaderTray(this.currentLevel, used, allFilled);
  }

  private handlePlaceTerm(termIndex: number, coeff: number): void {
    if (this.screenState !== 'playing' || this.phase !== 'loading') return;
    this.sfx.unlockAndStartBgm();
    const emptyIdx = this.placedSlots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    this.placedSlots[emptyIdx] = { value: coeff, termIndex };
    this.errorSlotIdx = -1;
    this.sfx.playClack(false);
    this.spawnCarVisual(emptyIdx, coeff, false);
    this.refreshLoaderUI();
    this.syncPublicState();
  }

  private handlePlaceZero(): void {
    if (this.screenState !== 'playing' || this.phase !== 'loading') return;
    this.sfx.unlockAndStartBgm();
    const emptyIdx = this.placedSlots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    this.placedSlots[emptyIdx] = { value: 0, termIndex: null };
    this.errorSlotIdx = -1;
    this.sfx.playClack(true);
    this.spawnCarVisual(emptyIdx, 0, true);
    this.refreshLoaderUI();
    this.syncPublicState();
  }

  private handleUndoSlot(): void {
    if (this.screenState !== 'playing' || this.phase !== 'loading') return;
    for (let i = this.placedSlots.length - 1; i >= 0; i--) {
      if (this.placedSlots[i] !== null) {
        this.removeSlotAt(i);
        return;
      }
    }
  }

  private removeSlotAt(slotIdx: number): void {
    this.placedSlots[slotIdx] = null;
    this.errorSlotIdx = -1;
    this.carSprites[slotIdx]?.destroy();
    this.carSprites[slotIdx] = null;
    this.carTexts[slotIdx]?.destroy();
    this.carTexts[slotIdx] = null;
    this.sfx.playSwitch(-3);
    this.refreshLoaderUI();
    this.syncPublicState();
  }

  private autoLoadManifest(): void {
    if (this.phase !== 'loading') return;
    const lvl = this.currentLevel;
    const nonZero = getNonZeroTerms(lvl);
    let nzIdx = 0;
    for (let i = 0; i < lvl.coeffs.length; i++) {
      this.carSprites[i]?.destroy();
      this.carTexts[i]?.destroy();
      const val = lvl.coeffs[i];
      if (val === 0) {
        this.placedSlots[i] = { value: 0, termIndex: null };
        this.spawnCarVisual(i, 0, true);
      } else {
        this.placedSlots[i] = { value: val, termIndex: nzIdx };
        this.spawnCarVisual(i, val, false);
        nzIdx++;
      }
    }
    this.refreshLoaderUI();
    this.handleLockLineup();
  }

  private spawnCarVisual(slotIdx: number, value: number, isZero: boolean): void {
    this.carSprites[slotIdx]?.destroy();
    this.carTexts[slotIdx]?.destroy();

    const key = isZero ? 'railcar_zero' : 'railcar_coeff';
    const x = this.layout.colX[slotIdx];
    const y = this.layout.railTopY;

    const spr = this.add.image(x, y - 22, key);
    this.applyCarTransform(spr, isZero, x, y - 22);
    this.dynamicContainer.add(spr);

    const screenOffsetY = this.getCarScreenOffsetY(isZero);
    const txt = this.add
      .text(x, y - 22 + screenOffsetY, `${value}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: this.layout.compact ? '18px' : '22px',
        color: isZero ? '#ffdf9e' : '#38e2ff',
        stroke: '#040a12',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.dynamicContainer.add(txt);

    this.tweens.add({
      targets: spr,
      y: y,
      duration: 180,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: txt,
      y: y + screenOffsetY,
      duration: 180,
      ease: 'Back.easeOut',
    });

    this.carSprites[slotIdx] = spr;
    this.carTexts[slotIdx] = txt;
    this.emitSparks(x, y - 6, isZero ? 0xffb02e : 0x38e2ff, 8);
  }

  private applyCarTransform(spr: Phaser.GameObjects.Image, isZero: boolean, x: number, y: number): void {
    // Match body heights from asset metadata:
    // railcar_coeff: 512x128, body height 100, bottom at y=121 (originY = 121/128 = 0.945)
    // railcar_zero:  512x256, body height 131, bottom at y=249 (originY = 249/256 = 0.973)
    const targetH = this.layout.carHeight;
    const bodyH = isZero ? 131 : 100;
    const scale = targetH / bodyH;
    spr.setOrigin(0.5, isZero ? 0.973 : 0.945);
    spr.setScale(scale);
    spr.setPosition(x, y);
  }

  private getCarScreenOffsetY(isZero: boolean): number {
    // Center of screen relative to bottom anchor
    const targetH = this.layout.carHeight;
    if (isZero) {
      // screen center y=170.5, bottom=249 -> delta = -78.5px out of bodyH=131
      return -targetH * (78.5 / 131);
    }
    // railcar_coeff: screen center y=46.5, bottom=121 -> delta = -74.5px out of bodyH=100
    return -targetH * (74.5 / 100);
  }

  private handleLockLineup(): void {
    if (this.screenState !== 'playing' || this.phase !== 'loading') return;
    this.sfx.unlockAndStartBgm();

    const lvl = this.currentLevel;
    for (let i = 0; i < lvl.coeffs.length; i++) {
      const slot = this.placedSlots[i];
      if (!slot || slot.value !== lvl.coeffs[i]) {
        this.errorSlotIdx = i;
        this.errorFlashTimer = 1.4;
        this.shakeTimer = 0.25;
        this.sfx.playError();
        const deg = degreeLabel(lvl.degree - i);
        if (lvl.coeffs[i] === 0) {
          this.ui.setStatus(
            `Missing ${deg} term! Click that car to remove it and insert a 0-car in the ${deg} slot.`,
            'error'
          );
        } else {
          this.ui.setStatus(
            `Check the ${deg} slot — expected coefficient ${lvl.coeffs[i]} from P(x).`,
            'error'
          );
        }
        return;
      }
    }

    // Valid lineup!
    this.phase = 'ready_to_run';
    this.errorSlotIdx = -1;
    this.sfx.playGapPatch();
    this.ui.setPhase(this.phase, this.turboActive);
    this.ui.setStatus(
      `Lineup locked! Dial candidate root c for (x - c), then press LAUNCH (Space).`,
      'success'
    );
    this.locoTargetX = this.layout.switchX - 18;
    this.syncPublicState();
  }

  private handleSelectRoot(c: number): void {
    if (this.screenState !== 'playing') return;
    this.sfx.unlockAndStartBgm();
    if (this.phase === 'cascading' || this.phase === 'gap_pause') {
      // Precision Switch mid-run!
      this.abortCascadeForPrecisionSwitch(c);
      return;
    }
    if (this.phase !== 'ready_to_run' && this.phase !== 'remainder_fail') return;

    this.selectedC = c;
    this.sfx.playSwitch(c);
    this.ui.renderRootCandidates(this.currentLevel, this.selectedC);
    this.updateSwitchReadout();
    if (this.phase === 'remainder_fail') {
      this.clearCascadeReadouts();
      this.phase = 'ready_to_run';
      this.ui.setPhase(this.phase, this.turboActive);
      this.ui.setStatus(`Switched to c = ${c} for ${formatFactor(c)}. Press LAUNCH to test!`, 'info');
    }
    this.syncPublicState();
  }

  private handlePrecisionSwitch(): void {
    if (this.phase !== 'cascading' && this.phase !== 'gap_pause') return;
    const cands = this.currentLevel.candidates;
    const idx = cands.indexOf(this.selectedC);
    const nextC = cands[(idx + 1) % cands.length];
    this.abortCascadeForPrecisionSwitch(nextC);
  }

  private abortCascadeForPrecisionSwitch(newC: number): void {
    this.selectedC = newC;
    this.phase = 'ready_to_run';
    this.turboActive = false;
    this.activeGap = null;
    this.ui.showGapChallenge(null);
    this.clearCascadeReadouts();
    this.sfx.playSwitch(6);
    this.ui.renderRootCandidates(this.currentLevel, this.selectedC);
    this.ui.setPhase(this.phase, this.turboActive);
    this.updateSwitchReadout();
    this.locoTargetX = this.layout.switchX - 18;
    this.ui.setStatus(
      `Precision Switch! Rerouted to c = ${newC} for ${formatFactor(newC)} — streak preserved!`,
      'warn'
    );
    this.syncPublicState();
  }

  private clearCascadeReadouts(): void {
    this.cascadeSteps = [];
    this.currentStepIdx = -1;
    this.stepProgress = 0;
    this.remainderValue = null;
    this.completedMid.fill(null);
    this.completedBot.fill(null);
    this.patchedCols.clear();
    this.midTexts.forEach((t) => t.setText(''));
    this.botTexts.forEach((t) => t.setText('').setColor('#22e898'));
  }

  private handleLaunchCascade(): void {
    if (this.screenState !== 'playing') return;
    if (this.phase !== 'ready_to_run' && this.phase !== 'remainder_fail') return;
    this.sfx.unlockAndStartBgm();

    this.clearCascadeReadouts();
    const lvl = this.currentLevel;
    const { middle, bottom } = evaluateSyntheticDivision(lvl.coeffs, this.selectedC);

    const steps: CascadeStep[] = [];
    steps.push({
      col: 0,
      type: 'drop',
      value: bottom[0],
      operandA: lvl.coeffs[0],
      operandB: 0,
      isGap: false,
    });

    for (let col = 1; col < lvl.coeffs.length; col++) {
      const mulGap = lvl.gaps.some((g) => g.col === col && g.phase === 'multiply');
      steps.push({
        col,
        type: 'multiply',
        value: middle[col]!,
        operandA: bottom[col - 1],
        operandB: this.selectedC,
        isGap: mulGap,
      });

      const addGap = lvl.gaps.some((g) => g.col === col && g.phase === 'add');
      steps.push({
        col,
        type: 'add',
        value: bottom[col],
        operandA: lvl.coeffs[col],
        operandB: middle[col]!,
        isGap: addGap,
      });
    }

    this.cascadeSteps = steps;
    this.currentStepIdx = 0;
    this.stepProgress = 0;
    this.turboActive = false;
    this.turboBonusEarned = 0;
    this.gapBonusEarned = 0;
    this.phase = 'cascading';
    this.ui.setPhase(this.phase, this.turboActive);
    this.ui.setStatus(
      `Running cascade for c = ${this.selectedC} (${formatFactor(this.selectedC)})... Press TURBO (Space) for bonus!`,
      'info'
    );
    this.sfx.playDrop();
    this.syncPublicState();
  }

  private handleToggleTurbo(): void {
    if (this.phase !== 'cascading') return;
    this.turboActive = !this.turboActive;
    if (this.turboActive) {
      this.sfx.playTurbo();
      this.emitSparks(this.locoX - 45, this.layout.locoRailY - 18, 0xffb02e, 14);
    } else {
      this.sfx.playSwitch(-2);
    }
    this.ui.setPhase(this.phase, this.turboActive);
    this.syncPublicState();
  }

  private triggerGapChallenge(stepIdx: number, step: CascadeStep): void {
    this.phase = 'gap_pause';
    this.turboActive = false;
    this.sfx.playGapAlert();

    const prompt =
      step.type === 'multiply'
        ? `${step.operandA} × (${step.operandB}) = ?`
        : `${step.operandA} + (${step.operandB}) = ?`;

    this.activeGap = {
      stepIndex: stepIdx,
      col: step.col,
      phase: step.type === 'multiply' ? 'multiply' : 'add',
      prompt,
      correctValue: step.value,
      options: buildGapOptions(step.value),
      timeRemaining: 5.5,
      maxTime: 5.5,
    };

    this.ui.setPhase(this.phase, false);
    this.ui.showGapChallenge(this.activeGap);
    this.ui.setStatus('JUNCTION GAP! Select the correct mental-math patch before time runs out!', 'warn');
    this.syncPublicState();
  }

  private handleSelectGapOption(chosen: number): void {
    if (this.phase !== 'gap_pause' || !this.activeGap) return;
    const gap = this.activeGap;
    const step = this.cascadeSteps[gap.stepIndex];

    if (chosen === gap.correctValue) {
      this.sfx.playGapPatch();
      this.gapBonusEarned += 150;
      this.totalGapsPatched += 1;
      this.patchedCols.add(`${gap.col}:${gap.phase}`);
      this.emitSparks(this.layout.colX[gap.col], gap.phase === 'multiply' ? this.layout.rowMidY : this.layout.rowBotY, 0x22e898, 18);
      this.ui.setStatus(`Rail patched! +150 Junction Bonus!`, 'success');
    } else {
      this.sfx.playError();
      this.streak = 0;
      this.shakeTimer = 0.28;
      this.emitSparks(this.layout.colX[gap.col], this.layout.rowBotY, 0xff5470, 16);
      this.ui.setStatus(`Missed patch (${gap.prompt.replace('?', String(gap.correctValue))}) — emergency auto-patch engaged!`, 'error');
      this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
    }

    this.activeGap = null;
    this.ui.showGapChallenge(null);
    this.phase = 'cascading';
    this.ui.setPhase(this.phase, this.turboActive);
    this.commitStepValue(step);
    this.advanceCascadeStep();
    this.syncPublicState();
  }

  private commitStepValue(step: CascadeStep): void {
    const x = this.layout.colX[step.col];
    if (step.type === 'drop') {
      this.completedBot[step.col] = step.value;
      this.botTexts[step.col].setText(`${step.value}`).setColor('#38e2ff');
      this.emitSparks(x, this.layout.rowBotY, 0x38e2ff, 8);
    } else if (step.type === 'multiply') {
      this.completedMid[step.col] = step.value;
      this.midTexts[step.col].setText(`${step.value}`);
      this.sfx.playMultiply(step.col);
      this.emitSparks(x, this.layout.rowMidY, 0xffb02e, 10);
    } else {
      this.completedBot[step.col] = step.value;
      const isLast = step.col === this.currentLevel.coeffs.length - 1;
      const color = isLast ? (step.value === 0 ? '#22e898' : '#ff5470') : '#22e898';
      this.botTexts[step.col].setText(`${step.value}`).setColor(color);
      this.sfx.playAdd(step.col);
      this.emitSparks(x, this.layout.rowBotY, isLast && step.value !== 0 ? 0xff5470 : 0x22e898, 10);
    }

    if (this.turboActive) {
      this.turboBonusEarned += 25;
    }
  }

  private advanceCascadeStep(): void {
    this.currentStepIdx++;
    this.stepProgress = 0;

    if (this.currentStepIdx >= this.cascadeSteps.length) {
      this.finishCascade();
    }
  }

  private finishCascade(): void {
    const lvl = this.currentLevel;
    const { remainder, quotient } = evaluateSyntheticDivision(lvl.coeffs, this.selectedC);
    this.remainderValue = remainder;

    if (remainder === 0) {
      this.phase = 'gate_open';
      this.turboActive = false;
      this.gateSprite.setFrame(1);
      this.sfx.playGateUnlock();
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;

      const basePts = 300 + lvl.degree * 50;
      const streakBonus = (this.streak - 1) * 75;
      const earned = basePts + streakBonus + this.turboBonusEarned + this.gapBonusEarned;
      this.score += earned;
      this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
      this.ui.setPhase(this.phase, false);
      this.ui.setStatus(
        `Remainder = 0! Factor Gate UNLOCKED! Depressed Quotient: ${formatPolynomial(quotient)}`,
        'success'
      );
      this.locoTargetX = this.layout.w + 180;
      this.emitSparks(this.layout.gateX, this.layout.locoRailY - 45, 0x22e898, 36);
      this.gateOpenTimer = 1.25;
    } else {
      this.phase = 'remainder_fail';
      this.turboActive = false;
      this.streak = 0;
      this.shakeTimer = 0.35;
      this.sfx.playError();
      this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
      this.ui.setPhase(this.phase, false);
      this.ui.setStatus(
        `Remainder Theorem: P(${this.selectedC}) = ${remainder} ≠ 0, so ${formatFactor(this.selectedC)} is NOT a factor. Pick another c!`,
        'error'
      );
      this.emitSparks(this.layout.gateX - 18, this.layout.locoRailY - 30, 0xff5470, 24);
    }
    this.syncPublicState();
  }

  private handleNextLevel(): void {
    this.sfx.playSwitch(5);
    if (this.levelIndex + 1 >= LEVELS.length) {
      this.screenState = 'victory';
      this.ui.showVictory(this.score, this.bestStreak, this.totalGapsPatched);
    } else {
      this.screenState = 'playing';
      this.ui.setScreen('playing');
      this.loadLevel(this.levelIndex + 1, true);
    }
    this.syncPublicState();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.repeat) return;
    const key = e.key;

    if (key === 'm' || key === 'M') {
      const muted = this.sfx.toggleMute();
      this.ui.setMuteLabel(muted);
      return;
    }

    if (this.screenState === 'title') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (this.screenState === 'level_clear') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        this.handleNextLevel();
      }
      return;
    }

    if (this.screenState === 'victory') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        this.restartFullRun();
      }
      return;
    }

    if (this.phase === 'loading') {
      if (key === '0') {
        this.handlePlaceZero();
      } else if (key === 'Backspace') {
        e.preventDefault();
        this.handleUndoSlot();
      } else if (key === 'Enter') {
        e.preventDefault();
        this.handleLockLineup();
      }
      return;
    }

    if (this.phase === 'ready_to_run' || this.phase === 'remainder_fail') {
      const cands = this.currentLevel.candidates;
      const idx = cands.indexOf(this.selectedC);
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        const nextIdx = (idx - 1 + cands.length) % cands.length;
        this.handleSelectRoot(cands[nextIdx]);
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        const nextIdx = (idx + 1) % cands.length;
        this.handleSelectRoot(cands[nextIdx]);
      } else if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        this.handleLaunchCascade();
      }
      return;
    }

    if (this.phase === 'cascading') {
      if (key === ' ' || key === 't' || key === 'T') {
        e.preventDefault();
        this.handleToggleTurbo();
      } else if (key === 'r' || key === 'R' || key === 'ArrowLeft' || key === 'ArrowRight') {
        this.handlePrecisionSwitch();
      }
      return;
    }

    if (this.phase === 'gap_pause' && this.activeGap) {
      const idx = Number(key) - 1;
      if (idx >= 0 && idx < this.activeGap.options.length) {
        this.handleSelectGapOption(this.activeGap.options[idx]);
      }
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (i: number) => Boolean(pad.buttons[i]?.pressed) && !this.prevPadButtons[i];

    if (this.screenState === 'title' && pressed(0)) {
      this.startGame();
    } else if (this.screenState === 'level_clear' && pressed(0)) {
      this.handleNextLevel();
    } else if (this.screenState === 'playing') {
      if (this.phase === 'ready_to_run' || this.phase === 'remainder_fail') {
        const cands = this.currentLevel.candidates;
        const idx = cands.indexOf(this.selectedC);
        if (pressed(14)) this.handleSelectRoot(cands[(idx - 1 + cands.length) % cands.length]);
        if (pressed(15)) this.handleSelectRoot(cands[(idx + 1) % cands.length]);
        if (pressed(0)) this.handleLaunchCascade();
      } else if (this.phase === 'cascading') {
        if (pressed(0)) this.handleToggleTurbo();
        if (pressed(1)) this.handlePrecisionSwitch();
      }
    }

    this.prevPadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
  }

  private updateSwitchReadout(): void {
    this.switchValText.setText(`${this.selectedC}`);
    this.switchFactorText.setText(formatFactor(this.selectedC));
  }

  private emitSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 170;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.pollGamepad();
    if (!this.isPaused) {
      this.stepSimulation(dt);
    }
    this.renderSchematic();
    this.syncPublicState();
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Parallax rail-yard drift
    const scrollSpeed =
      this.phase === 'gate_open'
        ? 260
        : this.phase === 'cascading'
          ? this.turboActive
            ? 140
            : 58
          : 14;
    this.bgScrollX += scrollSpeed * dt;
    this.bgTile.tilePositionX = this.bgScrollX;

    // Camera shake decay
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const mag = this.shakeTimer * 18;
      this.cameras.main.setScroll(
        (Math.random() - 0.5) * mag,
        (Math.random() - 0.5) * mag
      );
    } else {
      this.cameras.main.setScroll(0, 0);
    }

    if (this.errorFlashTimer > 0) {
      this.errorFlashTimer = Math.max(0, this.errorFlashTimer - dt);
    }

    // Cascade stepping
    if (this.phase === 'cascading' && this.currentStepIdx >= 0 && this.currentStepIdx < this.cascadeSteps.length) {
      const step = this.cascadeSteps[this.currentStepIdx];
      const baseDur = step.type === 'drop' ? 0.65 : 0.85;
      const speedMul = this.turboActive ? 2.4 : 1.0;
      this.stepProgress += (dt * speedMul) / baseDur;

      this.locoTargetX = this.layout.colX[step.col];

      // Turbo exhaust particles
      if (this.turboActive && Math.random() < 0.55) {
        this.sparks.push({
          x: this.locoX - 48,
          y: this.layout.locoRailY - 22 + (Math.random() - 0.5) * 10,
          vx: -140 - Math.random() * 90,
          vy: (Math.random() - 0.5) * 35,
          life: 0.25,
          maxLife: 0.25,
          color: Math.random() < 0.5 ? 0xffb02e : 0x38e2ff,
          size: 3.5,
        });
      }

      // Pause right before arriving at a Junction Gap!
      if (step.isGap && this.stepProgress >= 0.52) {
        this.triggerGapChallenge(this.currentStepIdx, step);
      } else if (this.stepProgress >= 1) {
        this.commitStepValue(step);
        this.advanceCascadeStep();
      }
    } else if (this.phase === 'gap_pause' && this.activeGap) {
      this.activeGap.timeRemaining -= dt;
      this.ui.updateGapTimer(this.activeGap.timeRemaining, this.activeGap.maxTime);
      if (this.activeGap.timeRemaining <= 0) {
        // Timed out -> miss
        this.handleSelectGapOption(this.activeGap.correctValue + 9999);
      }
    } else if (this.phase === 'gate_open') {
      this.gateOpenTimer -= dt;
      if (this.gateOpenTimer <= 0) {
        const lvl = this.currentLevel;
        const { quotient } = evaluateSyntheticDivision(lvl.coeffs, this.selectedC);
        const earned =
          300 +
          lvl.degree * 50 +
          Math.max(0, this.streak - 1) * 75 +
          this.turboBonusEarned +
          this.gapBonusEarned;
        this.screenState = 'level_clear';
        this.ui.showLevelClear(
          lvl,
          this.selectedC,
          quotient,
          earned,
          this.streak,
          this.score,
          this.levelIndex + 1 >= LEVELS.length
        );
      }
    }

    // Smooth locomotive motion
    const locoEase = this.phase === 'gate_open' ? 3.5 : 6.5;
    this.locoX += (this.locoTargetX - this.locoX) * Math.min(1, dt * locoEase);
    const bob = Math.sin(this.simTime * (this.turboActive ? 26 : 10)) * 1.4;
    this.locoSprite.setPosition(this.locoX, this.layout.locoRailY + bob);

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
      }
    }
  }

  private layoutScene(w: number, h: number): void {
    const compact = h < 480 || w < 720;
    const topSafe = compact ? 90 : 138;
    const bottomSafe = compact ? 58 : 84;
    const playH = Math.max(180, h - topSafe - bottomSafe);

    // Background tile scale to cover height cleanly
    const bgScale = Math.max(h / 1024, w / 2048);
    this.bgTile.setSize(w, h);
    this.bgTile.setTileScale(bgScale, bgScale);

    const n = this.currentLevel.coeffs.length;
    const usableW = Math.min(w * 0.92, 1080);
    const leftEdge = (w - usableW) * 0.5;

    const switchX = leftEdge + usableW * 0.09;
    const colsLeft = leftEdge + usableW * 0.22;
    const colsRight = leftEdge + usableW * 0.69;
    const gateX = leftEdge + usableW * 0.88;
    const colSpacing = n > 1 ? (colsRight - colsLeft) / (n - 1) : 120;
    const colX: number[] = [];
    for (let i = 0; i < n; i++) {
      colX.push(colsLeft + i * colSpacing);
    }

    const railTopY = topSafe + playH * 0.34;
    const rowMidY = topSafe + playH * 0.54;
    const rowBotY = topSafe + playH * 0.74;
    const locoRailY = topSafe + playH * 0.94;

    const carHeight = Math.min(compact ? 38 : 54, playH * 0.21);
    const carWidth = Math.min(colSpacing * 0.84, carHeight * 2.45);

    this.layout = {
      w,
      h,
      topSafe,
      bottomSafe,
      railTopY,
      rowMidY,
      rowBotY,
      locoRailY,
      switchX,
      gateX,
      colX,
      colSpacing,
      carWidth,
      carHeight,
      compact,
    };

    // Position locomotive (bodyH=107, bottom=123 -> originY=0.96)
    const locoScale = (carHeight * 1.02) / 107;
    this.locoSprite.setScale(locoScale);
    if (this.locoX === 0) {
      this.locoX = switchX - 18;
      this.locoTargetX = this.locoX;
    }
    this.locoSprite.setPosition(this.locoX, locoRailY);

    // Position Factor Gate (bodyH=178, width=248, bottom=252 -> originY=0.98)
    const maxGateW = (usableW * 0.22);
    const gateScale = Math.min((playH * 0.42) / 178, maxGateW / 248);
    this.gateSprite.setScale(gateScale);
    this.gateSprite.setPosition(gateX, locoRailY + 2);

    // Position Root Switch text
    this.switchValText
      .setFontSize(compact ? '22px' : '30px')
      .setPosition(switchX, railTopY - carHeight * 0.48);
    this.switchFactorText
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(switchX, railTopY + 14);
    this.updateSwitchReadout();

    // Position Remainder label
    this.remainderLabelText
      .setFontSize(compact ? '10px' : '12px')
      .setPosition(colX[n - 1], rowBotY + (compact ? 22 : 28));

    // Position per-column elements
    for (let i = 0; i < n; i++) {
      const cx = colX[i];
      this.degreeTexts[i]
        ?.setFontSize(compact ? '11px' : '13px')
        .setColor('#9ec4e6')
        .setPosition(cx, railTopY - carHeight - (compact ? 14 : 20));
      this.midTexts[i]?.setFontSize(compact ? '18px' : '22px').setPosition(cx, rowMidY);
      this.botTexts[i]?.setFontSize(compact ? '20px' : '25px').setPosition(cx, rowBotY);
      this.slotHitZones[i]?.setPosition(cx, railTopY - carHeight * 0.45).setSize(carWidth, carHeight + 16);

      const spr = this.carSprites[i];
      const txt = this.carTexts[i];
      const placed = this.placedSlots[i];
      if (spr && placed) {
        const isZero = placed.termIndex === null;
        this.applyCarTransform(spr, isZero, cx, railTopY);
        if (txt) {
          txt
            .setFontSize(compact ? '17px' : '22px')
            .setPosition(cx, railTopY + this.getCarScreenOffsetY(isZero));
        }
      }
    }
  }

  private renderSchematic(): void {
    const L = this.layout;
    if (!L) return;

    this.trackGfx.clear();
    this.arrowGfx.clear();
    this.fxGfx.clear();

    const lvl = this.currentLevel;
    const n = lvl.coeffs.length;
    const firstColX = L.colX[0];
    const lastColX = L.colX[n - 1];

    // Dark schematic backdrop plate behind the division chute for ultra-crisp contrast
    const plateX = L.switchX - 58;
    const plateY = L.railTopY - L.carHeight - 28;
    const plateW = L.gateX - plateX + 64;
    const plateH = L.locoRailY - plateY + 18;
    this.trackGfx.fillStyle(0x06101e, 0.72);
    this.trackGfx.fillRoundedRect(plateX, plateY, plateW, plateH, 14);
    this.trackGfx.lineStyle(1.5, 0x38e2ff, 0.25);
    this.trackGfx.strokeRoundedRect(plateX, plateY, plateW, plateH, 14);

    // Top steel freight track rail
    const trackLeft = L.switchX + 38;
    const trackRight = lastColX + L.colSpacing * 0.48;
    this.trackGfx.lineStyle(4, 0x2c4866, 0.9);
    this.trackGfx.lineBetween(trackLeft, L.railTopY + 2, trackRight, L.railTopY + 2);
    this.trackGfx.lineStyle(1.5, 0x38e2ff, 0.55);
    this.trackGfx.lineBetween(trackLeft, L.railTopY, trackRight, L.railTopY);

    // Lower express locomotive rail
    this.trackGfx.lineStyle(5, 0x253e59, 0.95);
    this.trackGfx.lineBetween(plateX + 8, L.locoRailY + 2, L.w, L.locoRailY + 2);
    this.trackGfx.lineStyle(2, 0x22e898, this.phase === 'gate_open' ? 0.9 : 0.35);
    this.trackGfx.lineBetween(plateX + 8, L.locoRailY, L.w, L.locoRailY);

    // Synthetic Division L-bracket around Root Switch c
    const boxW = L.compact ? 58 : 74;
    const boxH = L.compact ? 42 : 52;
    const boxLeft = L.switchX - boxW * 0.5;
    const boxTop = L.railTopY - L.carHeight * 0.48 - boxH * 0.5;
    this.trackGfx.fillStyle(0x142235, 0.92);
    this.trackGfx.fillRoundedRect(boxLeft, boxTop, boxW, boxH, 8);
    this.trackGfx.lineStyle(2.5, 0xffb02e, 0.9);
    this.trackGfx.strokeRoundedRect(boxLeft, boxTop, boxW, boxH, 8);

    // Classic synthetic division vertical & horizontal divider bars
    const dividerX = (L.switchX + firstColX) * 0.5 - 8;
    const sumLineY = (L.rowMidY + L.rowBotY) * 0.5;
    this.trackGfx.lineStyle(3, 0x38e2ff, 0.78);
    this.trackGfx.lineBetween(dividerX, L.railTopY - L.carHeight * 0.85, dividerX, sumLineY);
    this.trackGfx.lineBetween(dividerX, sumLineY, trackRight, sumLineY);

    // Remainder box highlight around last bottom cell
    const remColor =
      this.remainderValue === null ? 0x38e2ff : this.remainderValue === 0 ? 0x22e898 : 0xff5470;
    const remBoxW = L.compact ? 52 : 66;
    const remBoxH = L.compact ? 34 : 42;
    this.trackGfx.fillStyle(remColor, this.remainderValue === null ? 0.08 : 0.22);
    this.trackGfx.fillRoundedRect(
      lastColX - remBoxW * 0.5,
      L.rowBotY - remBoxH * 0.5,
      remBoxW,
      remBoxH,
      8
    );
    this.trackGfx.lineStyle(2, remColor, 0.85);
    this.trackGfx.strokeRoundedRect(
      lastColX - remBoxW * 0.5,
      L.rowBotY - remBoxH * 0.5,
      remBoxW,
      remBoxH,
      8
    );

    // Empty slot outlines on top rail during loading
    for (let i = 0; i < n; i++) {
      const cx = L.colX[i];
      const isNext = this.phase === 'loading' && this.placedSlots.findIndex((s) => s === null) === i;
      const isErr = this.errorSlotIdx === i && this.errorFlashTimer > 0;
      if (!this.placedSlots[i] || isErr) {
        const slotW = L.carWidth * 0.92;
        const slotH = L.carHeight * 0.88;
        const col = isErr ? 0xff5470 : isNext ? 0x38e2ff : 0x4b6e91;
        const alpha = isErr ? 0.95 : isNext ? 0.65 + Math.sin(this.simTime * 6) * 0.25 : 0.35;
        this.trackGfx.lineStyle(2, col, alpha);
        this.trackGfx.strokeRoundedRect(cx - slotW * 0.5, L.railTopY - slotH - 2, slotW, slotH, 7);
      }
    }

    // Junction Gap markers on designated columns
    for (const gap of lvl.gaps) {
      const gx = L.colX[gap.col];
      const gy = gap.phase === 'multiply' ? L.rowMidY : L.rowBotY;
      const patched = this.patchedCols.has(`${gap.col}:${gap.phase}`);
      const color = patched ? 0x22e898 : 0xffb02e;
      const pulse = patched ? 0.5 : 0.55 + Math.sin(this.simTime * 8) * 0.35;
      this.trackGfx.lineStyle(2, color, pulse);
      this.trackGfx.strokeRoundedRect(gx - 28, gy - 18, 56, 36, 6);
    }

    // Draw completed & in-progress cascade arrows
    if (this.cascadeSteps.length > 0) {
      const maxIdx = Math.min(this.currentStepIdx, this.cascadeSteps.length - 1);
      for (let i = 0; i <= maxIdx; i++) {
        const step = this.cascadeSteps[i];
        const frac = i < this.currentStepIdx ? 1 : Math.min(1, this.stepProgress);
        const cx = L.colX[step.col];

        if (step.type === 'drop') {
          this.drawSchematicArrow(
            cx,
            L.railTopY + 8,
            cx,
            L.rowBotY - 22,
            frac,
            0x38e2ff,
            i === this.currentStepIdx
          );
        } else if (step.type === 'multiply') {
          const prevX = L.colX[step.col - 1];
          this.drawSchematicArrow(
            prevX + 20,
            L.rowBotY - 12,
            cx - 20,
            L.rowMidY + 10,
            frac,
            0xffb02e,
            i === this.currentStepIdx
          );
        } else {
          this.drawSchematicArrow(
            cx,
            L.rowMidY + 14,
            cx,
            L.rowBotY - 20,
            frac,
            0x22e898,
            i === this.currentStepIdx
          );
        }
      }
    }

    // Draw spark particles
    for (const p of this.sparks) {
      const a = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, a);
      this.fxGfx.fillCircle(p.x, p.y, p.size * a);
    }
  }

  private drawSchematicArrow(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    frac: number,
    color: number,
    active: boolean
  ): void {
    const tx = x1 + (x2 - x1) * frac;
    const ty = y1 + (y2 - y1) * frac;
    this.arrowGfx.lineStyle(active ? 3.5 : 2, color, active ? 0.95 : 0.45);
    this.arrowGfx.lineBetween(x1, y1, tx, ty);

    // Arrowhead
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = active ? 10 : 7;
    this.arrowGfx.fillStyle(color, active ? 1 : 0.5);
    this.arrowGfx.fillTriangle(
      tx,
      ty,
      tx - Math.cos(angle - 0.45) * headLen,
      ty - Math.sin(angle - 0.45) * headLen,
      tx - Math.cos(angle + 0.45) * headLen,
      ty - Math.sin(angle + 0.45) * headLen
    );

    if (active && frac < 1) {
      this.arrowGfx.fillStyle(0xffffff, 0.95);
      this.arrowGfx.fillCircle(tx, ty, 4.5);
    }
  }
}
