import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  CURATED_PROBLEMS,
  buildGridTrayOptions,
  buildMergeTrayOptions,
  formatFinalPolynomial,
  formatTerm,
  getProblemForRound,
  termsEqual,
} from '../problems';
import { FoundrySound } from '../sound';
import {
  GameScreen,
  GameStateSnapshot,
  PlayPhase,
  Problem,
  SaveData,
  Term,
  TermKind,
  TileOption,
} from '../types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  totalBuilt: 0,
};

const TRAY_LOCK_DURATION = 1.5;
const TOTAL_SHIFT_ROUNDS = CURATED_PROBLEMS.length;

const COLORS = {
  navyDeep: 0x07101e,
  panelBg: 0x0d1b2f,
  panelBorder: 0x264b73,
  cyan: 0x22d3ee,
  cyanHex: '#22D3EE',
  amber: 0xfbbf24,
  amberHex: '#FBBF24',
  emerald: 0x34d399,
  emeraldHex: '#34D399',
  violet: 0xa78bfa,
  violetHex: '#A78BFA',
  red: 0xf43f5e,
  redHex: '#F43F5E',
  white: 0xf1f5f9,
  whiteHex: '#F1F5F9',
  mutedHex: '#94A3B8',
};

interface LayoutMetrics {
  w: number;
  h: number;
  isPortrait: boolean;
  isCompact: boolean;
  safeTop: number;
  safePad: number;
  hudH: number;
  bannerY: number;
  bannerH: number;
  outputY: number;
  outputH: number;
  cellSize: number;
  cellGap: number;
  headerThickness: number;
  gridOriginX: number; // Top-left of the 2x2 cells (excluding headers)
  gridOriginY: number;
  trayX: number;
  trayY: number;
  trayW: number;
  trayH: number;
  trayCols: number;
  trayRows: number;
}

interface CellVisual {
  index: number;
  row: number;
  col: number;
  container: Phaser.GameObjects.Container;
  bgSprite: Phaser.GameObjects.Image;
  highlightGfx: Phaser.GameObjects.Graphics;
  textPill: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  x: number;
  y: number;
}

interface TrayTileVisual {
  option: TileOption;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  borderGfx: Phaser.GameObjects.Graphics;
  textPill: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  width: number;
  height: number;
  isDragging: boolean;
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

interface AmbientNode {
  xFrac: number;
  yFrac: number;
  phase: number;
  speed: number;
  radius: number;
}

export class FoundryScene extends Phaser.Scene {
  private sfx!: FoundrySound;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  // Core game state
  private screen: GameScreen = 'title';
  private phase: PlayPhase = 'grid';
  private roundIndex = 0;
  private endlessMode = false;
  private score = 0;
  private streak = 0;
  private bestStreakRun = 0;
  private perfectBuilds = 0;
  private mistakesThisRound = 0;
  private trayLockRemaining = 0;
  private holeWarningTimer = 0;
  private cancelEffectTimer = 0;
  private roundAdvanceTimer = 0;
  private simTime = 0;
  private isPaused = false;

  // Current round data
  private problem: Problem = CURATED_PROBLEMS[0];
  private filledCells: (Term | null)[] = [null, null, null, null];
  private trayOptions: TileOption[] = [];
  private selectedTileId: string | null = null;
  private targetCellIndex: number | null = null;
  private hoveredCellIndex: number | null = null;

  // Layout
  private L!: LayoutMetrics;

  // Background & VFX layers
  private bgImage!: Phaser.GameObjects.Image;
  private ambientGfx!: Phaser.GameObjects.Graphics;
  private vfxGfx!: Phaser.GameObjects.Graphics;
  private sparks: SparkParticle[] = [];
  private ambientNodes: AmbientNode[] = [];

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private roundText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private streakBg!: Phaser.GameObjects.Graphics;
  private streakText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Target Expression Banner
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private badgeText!: Phaser.GameObjects.Text;
  private exprText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;

  // 2x2 Area Grid
  private gridContainer!: Phaser.GameObjects.Container;
  private gridFrameGfx!: Phaser.GameObjects.Graphics;
  private diagonalBeamGfx!: Phaser.GameObjects.Graphics;
  private holeOverlayGfx!: Phaser.GameObjects.Graphics;
  private holeWarningText!: Phaser.GameObjects.Text;
  private timesBadgeText!: Phaser.GameObjects.Text;
  private colHeaderBgs: Phaser.GameObjects.Graphics[] = [];
  private colHeaderTexts: Phaser.GameObjects.Text[] = [];
  private rowHeaderBgs: Phaser.GameObjects.Graphics[] = [];
  private rowHeaderTexts: Phaser.GameObjects.Text[] = [];
  private cellVisuals: CellVisual[] = [];

  // Tile Tray
  private trayContainer!: Phaser.GameObjects.Container;
  private trayPanelGfx!: Phaser.GameObjects.Graphics;
  private trayTitleText!: Phaser.GameObjects.Text;
  private trayCompleteText!: Phaser.GameObjects.Text;
  private trayTiles: TrayTileVisual[] = [];
  private trayLockContainer!: Phaser.GameObjects.Container;
  private trayLockGfx!: Phaser.GameObjects.Graphics;
  private trayLockText!: Phaser.GameObjects.Text;

  // Bottom Final Output Bar
  private outputContainer!: Phaser.GameObjects.Container;
  private outputBg!: Phaser.GameObjects.Graphics;
  private outputTitleText!: Phaser.GameObjects.Text;
  private outputExprText!: Phaser.GameObjects.Text;
  private nextBtnContainer!: Phaser.GameObjects.Container;
  private nextBtnBg!: Phaser.GameObjects.Graphics;
  private nextBtnText!: Phaser.GameObjects.Text;

  // Floating feedback callout
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Overlays (Title & Summary)
  private titleOverlay!: Phaser.GameObjects.Container;
  private summaryOverlay!: Phaser.GameObjects.Container;

  // Drag state
  private activeDragTile: TrayTileVisual | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // Bound listeners for cleanup
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private onKeyDownBound?: (ev: KeyboardEvent) => void;

  constructor() {
    super({ key: 'FoundryScene' });
  }

  preload(): void {
    this.load.image('blueprint_bg', 'assets/backgrounds/blueprint_bg.png');
    this.load.image('cell_x2', 'assets/sprites/cell_x2.png');
    this.load.image('cell_x', 'assets/sprites/cell_x.png');
    this.load.image('cell_const', 'assets/sprites/cell_const.png');
    this.load.image('cell_empty', 'assets/sprites/cell_empty.png');
    this.load.image('cell_zero', 'assets/sprites/cell_zero.png');
  }

  create(): void {
    // Reset per-run flags on scene create/restart
    this.screen = 'title';
    this.phase = 'grid';
    this.roundIndex = 0;
    this.endlessMode = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreakRun = 0;
    this.perfectBuilds = 0;
    this.mistakesThisRound = 0;
    this.trayLockRemaining = 0;
    this.holeWarningTimer = 0;
    this.cancelEffectTimer = 0;
    this.roundAdvanceTimer = 0;
    this.simTime = 0;
    this.isPaused = false;
    this.sparks = [];
    this.selectedTileId = null;
    this.targetCellIndex = null;
    this.hoveredCellIndex = null;
    this.activeDragTile = null;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragMoved = false;

    this.sfx = new FoundrySound();
    void this.sfx.initBgm();

    // Hydrate saved lifetime records asynchronously
    void loadState<SaveData>('solar_foil_foundry_save', DEFAULT_SAVE).then((loaded) => {
      this.saveData = {
        schemaVersion: 1,
        highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore : 0,
        bestStreak: Number.isFinite(loaded?.bestStreak) ? loaded.bestStreak : 0,
        totalBuilt: Number.isFinite(loaded?.totalBuilt) ? loaded.totalBuilt : 0,
      };
      this.refreshHud();
    });

    // Generate subtle ambient circuit nodes
    this.ambientNodes = Array.from({ length: 18 }, (_, i) => ({
      xFrac: 0.08 + ((i * 37) % 85) / 100,
      yFrac: 0.12 + ((i * 53) % 78) / 100,
      phase: i * 0.7,
      speed: 1.2 + (i % 4) * 0.4,
      radius: 2 + (i % 3),
    }));

    this.L = this.computeLayout(this.scale.width, this.scale.height);

    this.buildBackground();
    this.buildHud();
    this.buildBanner();
    this.buildGrid();
    this.buildTray();
    this.buildOutputBar();
    this.buildVfxLayer();
    this.buildTitleOverlay();
    this.buildSummaryOverlay();

    // Load preview problem behind title screen so the world looks alive!
    this.loadRound(0);
    this.setScreen('title');
    this.applyLayout();

    // Pointer move / up for smooth dragging
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.handleGlobalPointerMove(pointer);
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.handleGlobalPointerUp(pointer);
    });

    // Keyboard shortcuts
    this.onKeyDownBound = (ev: KeyboardEvent) => this.handleKeyDown(ev);
    window.addEventListener('keydown', this.onKeyDownBound);

    // Resize listener
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      if (!this.sys?.isActive()) return;
      this.L = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.onKeyDownBound) {
        window.removeEventListener('keydown', this.onKeyDownBound);
      }
      this.sfx?.dispose();
    });

    this.registerGameHandle();
  }

  private registerGameHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.getStateSnapshot();
      },
      sim(seconds: number): void {
        const step = 1 / 60;
        let rem = Math.max(0, seconds);
        while (rem > 0) {
          const dt = Math.min(step, rem);
          scene.stepSimulation(dt);
          rem -= dt;
        }
      },
      pause(): void {
        scene.isPaused = true;
      },
      resume(): void {
        scene.isPaused = false;
      },
      startGame(): void {
        scene.startNewShift();
      },
      debugPlaceCorrectNext(): boolean {
        return scene.debugPlaceCorrectNext();
      },
      debugTriggerShortCircuit(): boolean {
        return scene.debugTriggerShortCircuit();
      },
      debugCompleteMerge(): boolean {
        return scene.debugCompleteMerge();
      },
    };
  }

  private getStateSnapshot(): GameStateSnapshot {
    const filledCount = this.filledCells.filter((c) => c !== null).length;
    return {
      screen: this.screen,
      phase: this.phase,
      round: this.roundIndex + 1,
      totalRounds: this.endlessMode ? this.roundIndex + 1 : TOTAL_SHIFT_ROUNDS,
      endless: this.endlessMode,
      score: this.score,
      highScore: Math.max(this.saveData.highScore, this.score),
      lives: 3,
      streak: this.streak,
      multiplier: this.getMultiplier(),
      perfectBuilds: this.perfectBuilds,
      mistakesThisRound: this.mistakesThisRound,
      trayLocked: this.trayLockRemaining > 0,
      trayLockRemaining: Number(this.trayLockRemaining.toFixed(2)),
      filledCells: filledCount,
      currentExpression: this.problem.expression,
      problemType: this.problem.type,
      player: {
        x: Math.round(this.L.gridOriginX + this.L.cellSize),
        y: Math.round(this.L.gridOriginY + this.L.cellSize),
      },
    };
  }

  private getMultiplier(): number {
    return Math.min(5, 1 + this.streak);
  }

  private spriteKeyForKind(kind: TermKind): string {
    switch (kind) {
      case 'x2':
        return 'cell_x2';
      case 'x':
        return 'cell_x';
      case 'const':
        return 'cell_const';
      case 'zero':
        return 'cell_zero';
    }
  }

  private colorHexForKind(kind: TermKind): string {
    switch (kind) {
      case 'x2':
        return COLORS.cyanHex;
      case 'x':
        return COLORS.amberHex;
      case 'const':
        return COLORS.emeraldHex;
      case 'zero':
        return COLORS.violetHex;
    }
  }

  private colorNumForKind(kind: TermKind): number {
    switch (kind) {
      case 'x2':
        return COLORS.cyan;
      case 'x':
        return COLORS.amber;
      case 'const':
        return COLORS.emerald;
      case 'zero':
        return COLORS.violet;
    }
  }

  // =========================================================================
  // LAYOUT ENGINE (Responsive across 1280x720, 820x600, 844x390, 390x844)
  // =========================================================================
  private computeLayout(w: number, h: number): LayoutMetrics {
    const safeW = Math.max(320, w);
    const safeH = Math.max(320, h);
    const isPortrait = safeH > safeW * 1.05;
    const isCompact = safeH < 480 || safeW < 640;

    const safePad = isCompact ? 10 : 18;
    const safeTop = isCompact ? 8 : 14;
    const hudH = isCompact ? 38 : 48;
    const bannerH = isCompact ? 50 : 66;
    const outputH = isCompact ? 52 : 70;

    const bannerY = safeTop + hudH + (isCompact ? 6 : 10);
    const outputY = safeH - safePad - outputH;

    const workTop = bannerY + bannerH + (isCompact ? 8 : 14);
    const workBottom = outputY - (isCompact ? 8 : 14);
    const workH = Math.max(140, workBottom - workTop);
    const workW = safeW - safePad * 2;

    if (!isPortrait) {
      // Landscape: 2x2 area grid on left, tile tray on right
      const headerThickness = isCompact ? 38 : 54;
      const cellGap = isCompact ? 6 : 10;
      const leftZoneW = Math.min(workW * 0.48, workH + 40);
      const maxCellByH = Math.floor((workH - headerThickness - cellGap * 2 - 12) / 2);
      const maxCellByW = Math.floor((leftZoneW - headerThickness - cellGap * 2 - 12) / 2);
      const cellSize = Phaser.Math.Clamp(Math.min(maxCellByH, maxCellByW), 56, 152);

      const totalGridW = headerThickness + cellSize * 2 + cellGap;
      const totalGridH = headerThickness + cellSize * 2 + cellGap;

      const trayW = Phaser.Math.Clamp(workW - totalGridW - (isCompact ? 18 : 34), 210, 440);
      const trayH = Math.min(workH, Math.max(totalGridH, isCompact ? 170 : 280));

      const combinedW = totalGridW + (isCompact ? 18 : 34) + trayW;
      const startX = Math.floor((safeW - combinedW) / 2);

      const gridOriginX = startX + headerThickness;
      const gridOriginY = Math.floor(workTop + (workH - totalGridH) / 2 + headerThickness);

      const trayX = startX + totalGridW + (isCompact ? 18 : 34);
      const trayY = Math.floor(workTop + (workH - trayH) / 2);

      const wideTray = trayW > trayH * 1.45;
      return {
        w: safeW,
        h: safeH,
        isPortrait,
        isCompact,
        safeTop,
        safePad,
        hudH,
        bannerY,
        bannerH,
        outputY,
        outputH,
        cellSize,
        cellGap,
        headerThickness,
        gridOriginX,
        gridOriginY,
        trayX,
        trayY,
        trayW,
        trayH,
        trayCols: wideTray ? 3 : 2,
        trayRows: wideTray ? 2 : 3,
      };
    } else {
      // Portrait: 2x2 area grid on top, tile tray below
      const headerThickness = 42;
      const cellGap = 8;
      const gridBudgetH = workH * 0.56;
      const maxCellByH = Math.floor((gridBudgetH - headerThickness - cellGap * 2 - 10) / 2);
      const maxCellByW = Math.floor((workW - headerThickness - cellGap * 2 - 16) / 2);
      const cellSize = Phaser.Math.Clamp(Math.min(maxCellByH, maxCellByW), 62, 130);

      const totalGridW = headerThickness + cellSize * 2 + cellGap;
      const totalGridH = headerThickness + cellSize * 2 + cellGap;

      const gridOriginX = Math.floor((safeW - totalGridW) / 2 + headerThickness);
      const gridOriginY = Math.floor(workTop + headerThickness + 4);

      const trayY = gridOriginY + cellSize * 2 + cellGap + 14;
      const trayH = Math.max(118, workBottom - trayY);
      const trayW = Math.min(workW, 460);
      const trayX = Math.floor((safeW - trayW) / 2);

      return {
        w: safeW,
        h: safeH,
        isPortrait,
        isCompact,
        safeTop,
        safePad,
        hudH,
        bannerY,
        bannerH,
        outputY,
        outputH,
        cellSize,
        cellGap,
        headerThickness,
        gridOriginX,
        gridOriginY,
        trayX,
        trayY,
        trayW,
        trayH,
        trayCols: 3,
        trayRows: 2,
      };
    }
  }

  // =========================================================================
  // BUILD SCENE OBJECTS
  // =========================================================================
  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'blueprint_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.ambientGfx = this.add.graphics().setDepth(1);
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(20);
    this.hudBg = this.add.graphics();
    this.hudContainer.add(this.hudBg);

    this.roundText = this.add.text(0, 0, 'ARRAY 1/10', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: COLORS.cyanHex,
    }).setOrigin(0, 0.5);

    this.scoreText = this.add.text(0, 0, 'SCORE 0', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: COLORS.whiteHex,
    }).setOrigin(0.5, 0.5);

    this.streakBg = this.add.graphics();
    this.streakText = this.add.text(0, 0, 'STREAK 1×', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: COLORS.amberHex,
    }).setOrigin(0.5, 0.5);

    // Mute button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add.text(0, 0, 'AUDIO ON', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: COLORS.cyanHex,
    }).setOrigin(0.5, 0.5);
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtnContainer.setSize(96, 44);
    this.muteBtnContainer.setInteractive({ useHandCursor: true });
    this.muteBtnContainer.on('pointerdown', () => {
      this.sfx.toggleMute();
      this.sfx.playUiClick();
      this.refreshHud();
    });

    this.hudContainer.add([
      this.roundText,
      this.scoreText,
      this.streakBg,
      this.streakText,
      this.muteBtnContainer,
    ]);
  }

  private buildBanner(): void {
    this.bannerContainer = this.add.container(0, 0).setDepth(15);
    this.bannerBg = this.add.graphics();

    this.badgeText = this.add.text(0, 0, 'STANDARD FOIL', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: COLORS.cyanHex,
    }).setOrigin(0, 0.5);

    this.exprText = this.add.text(0, 0, '(x + 3)(x + 4)', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#FFFFFF',
      stroke: '#07101E',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5);

    this.hintText = this.add.text(0, 0, 'Snap each term tile into the 2×2 area box.', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '14px',
      color: '#CBD5E1',
    }).setOrigin(1, 0.5);

    this.bannerContainer.add([this.bannerBg, this.badgeText, this.exprText, this.hintText]);
  }

  private buildGrid(): void {
    this.gridContainer = this.add.container(0, 0).setDepth(10);
    this.gridFrameGfx = this.add.graphics();
    this.diagonalBeamGfx = this.add.graphics();
    this.gridContainer.add([this.gridFrameGfx, this.diagonalBeamGfx]);

    this.timesBadgeText = this.add.text(0, 0, '×', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: COLORS.cyanHex,
    }).setOrigin(0.5, 0.5);
    this.gridContainer.add(this.timesBadgeText);

    // 2 Column headers + 2 Row headers
    this.colHeaderBgs = [];
    this.colHeaderTexts = [];
    this.rowHeaderBgs = [];
    this.rowHeaderTexts = [];

    for (let i = 0; i < 2; i++) {
      const cBg = this.add.graphics();
      const cTxt = this.add.text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      }).setOrigin(0.5, 0.5);
      this.colHeaderBgs.push(cBg);
      this.colHeaderTexts.push(cTxt);
      this.gridContainer.add([cBg, cTxt]);

      const rBg = this.add.graphics();
      const rTxt = this.add.text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      }).setOrigin(0.5, 0.5);
      this.rowHeaderBgs.push(rBg);
      this.rowHeaderTexts.push(rTxt);
      this.gridContainer.add([rBg, rTxt]);
    }

    // 4 Cells (row-major: 0=(0,0), 1=(0,1), 2=(1,0), 3=(1,1))
    this.cellVisuals = [];
    for (let idx = 0; idx < 4; idx++) {
      const row = Math.floor(idx / 2);
      const col = idx % 2;
      const container = this.add.container(0, 0);
      const bgSprite = this.add.image(0, 0, 'cell_empty').setOrigin(0.5, 0.5);
      const highlightGfx = this.add.graphics();
      const textPill = this.add.graphics();
      const label = this.add.text(0, 0, '?', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#64748B',
        stroke: '#07101E',
        strokeThickness: 4,
      }).setOrigin(0.5, 0.5);

      const hitZone = this.add.zone(0, 0, 100, 100).setInteractive({ useHandCursor: true });
      hitZone.on('pointerover', () => {
        if (this.screen === 'playing' && this.phase === 'grid') {
          this.hoveredCellIndex = idx;
          this.redrawHeadersAndHighlights();
        }
      });
      hitZone.on('pointerout', () => {
        if (this.hoveredCellIndex === idx) {
          this.hoveredCellIndex = null;
          this.redrawHeadersAndHighlights();
        }
      });
      hitZone.on('pointerdown', () => {
        this.sfx.unlockAndStartBgm();
        this.handleCellTap(idx);
      });

      container.add([bgSprite, highlightGfx, textPill, label, hitZone]);
      this.gridContainer.add(container);

      this.cellVisuals.push({
        index: idx,
        row,
        col,
        container,
        bgSprite,
        highlightGfx,
        textPill,
        label,
        hitZone,
        x: 0,
        y: 0,
      });
    }

    // Ensure diagonal merge beam draws above the 2x2 cell sprites
    this.gridContainer.bringToTop(this.diagonalBeamGfx);

    // Gaping hole warning overlay (drawn above cells when triggered on Perfect Squares)
    this.holeOverlayGfx = this.add.graphics().setDepth(16);
    this.holeWarningText = this.add.text(0, 0, '', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#FFE4E6',
      backgroundColor: '#881337',
      padding: { x: 10, y: 6 },
      align: 'center',
    }).setOrigin(0.5, 0.5).setDepth(17).setVisible(false);
  }

  private buildTray(): void {
    this.trayContainer = this.add.container(0, 0).setDepth(14);
    this.trayPanelGfx = this.add.graphics();
    this.trayTitleText = this.add.text(0, 0, 'SOLAR TILE TRAY', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: COLORS.cyanHex,
    }).setOrigin(0.5, 0.5);

    this.trayCompleteText = this.add.text(0, 0, '', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: COLORS.emeraldHex,
      align: 'center',
      lineSpacing: 8,
    }).setOrigin(0.5, 0.5).setVisible(false);

    this.trayContainer.add([this.trayPanelGfx, this.trayTitleText, this.trayCompleteText]);

    // Short-circuit lock overlay
    this.trayLockContainer = this.add.container(0, 0).setDepth(28).setVisible(false);
    this.trayLockGfx = this.add.graphics();
    this.trayLockText = this.add.text(0, 0, 'SHORT CIRCUIT! 1.5s', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#FFE4E6',
      stroke: '#4C0519',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5);
    this.trayLockContainer.add([this.trayLockGfx, this.trayLockText]);
  }

  private buildOutputBar(): void {
    this.outputContainer = this.add.container(0, 0).setDepth(15);
    this.outputBg = this.add.graphics();

    this.outputTitleText = this.add.text(0, 0, 'EXPANDED SOLAR ARRAY', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: COLORS.mutedHex,
    }).setOrigin(0, 0.5);

    this.outputExprText = this.add.text(0, 0, '—', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#FFFFFF',
    }).setOrigin(0.5, 0.5);

    // Next Array button (shown during celebrating phase)
    this.nextBtnContainer = this.add.container(0, 0).setVisible(false);
    this.nextBtnBg = this.add.graphics();
    this.nextBtnText = this.add.text(0, 0, 'NEXT ARRAY →', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#07101E',
    }).setOrigin(0.5, 0.5);
    this.nextBtnContainer.add([this.nextBtnBg, this.nextBtnText]);
    this.nextBtnContainer.setSize(156, 44);
    this.nextBtnContainer.setInteractive({ useHandCursor: true });
    this.nextBtnContainer.on('pointerdown', () => {
      this.sfx.playUiClick();
      this.advanceToNextRound();
    });

    this.outputContainer.add([
      this.outputBg,
      this.outputTitleText,
      this.outputExprText,
      this.nextBtnContainer,
    ]);
  }

  private buildVfxLayer(): void {
    this.vfxGfx = this.add.graphics().setDepth(35);
    this.toastText = this.add.text(0, 0, '', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#FFFFFF',
      stroke: '#07101E',
      strokeThickness: 5,
    }).setOrigin(0.5, 0.5).setDepth(38).setVisible(false);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(50);

    const backdrop = this.add.graphics();
    backdrop.setName('titleBackdrop');

    const card = this.add.graphics();
    card.setName('titleCard');

    const kicker = this.add.text(0, -108, 'ALGEBRA 1 • MODULAR SOLAR FABRICATOR', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: COLORS.cyanHex,
    }).setOrigin(0.5, 0.5).setName('titleKicker');

    const title = this.add.text(0, -64, 'SOLAR FOIL FOUNDRY', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#FFFFFF',
      stroke: '#082F49',
      strokeThickness: 6,
    }).setOrigin(0.5, 0.5).setName('titleMain');

    const desc = this.add.text(
      0,
      -8,
      'Expand binomials into 2×2 solar area grids, merge diagonal x-terms,\nand master Difference of Squares & Perfect Squares.',
      {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#CBD5E1',
        align: 'center',
        lineSpacing: 4,
      },
    ).setOrigin(0.5, 0.5).setName('titleDesc');

    // Color-coded tile legend pills
    const legendContainer = this.add.container(0, 48).setName('titleLegend');
    const pills: { text: string; color: number; hex: string; x: number }[] = [
      { text: 'x²  CORE', color: COLORS.cyan, hex: COLORS.cyanHex, x: -138 },
      { text: 'x  CROSS-TERM', color: COLORS.amber, hex: COLORS.amberHex, x: 0 },
      { text: 'const  CAP', color: COLORS.emerald, hex: COLORS.emeraldHex, x: 138 },
    ];
    for (const p of pills) {
      const g = this.add.graphics();
      g.fillStyle(0x0b172a, 0.95);
      g.lineStyle(2, p.color, 0.9);
      g.fillRoundedRect(p.x - 62, -16, 124, 32, 8);
      g.strokeRoundedRect(p.x - 62, -16, 124, 32, 8);
      const t = this.add.text(p.x, 0, p.text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: p.hex,
      }).setOrigin(0.5, 0.5);
      legendContainer.add([g, t]);
    }

    // Start CTA button
    const btn = this.add.container(0, 114).setName('titleStartBtn');
    const btnBg = this.add.graphics();
    btnBg.fillStyle(COLORS.cyan, 1);
    btnBg.fillRoundedRect(-124, -26, 248, 52, 10);
    btnBg.lineStyle(2, 0xffffff, 0.7);
    btnBg.strokeRoundedRect(-124, -26, 248, 52, 10);

    const btnTxt = this.add.text(0, 0, 'START FABRICATION', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#07101E',
    }).setOrigin(0.5, 0.5);
    btn.add([btnBg, btnTxt]);
    btn.setSize(248, 52);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      this.sfx.playUiClick();
      this.startNewShift();
    });

    this.titleOverlay.add([backdrop, card, kicker, title, desc, legendContainer, btn]);
  }

  private buildSummaryOverlay(): void {
    this.summaryOverlay = this.add.container(0, 0).setDepth(55).setVisible(false);

    const backdrop = this.add.graphics().setName('sumBackdrop');
    const card = this.add.graphics().setName('sumCard');

    const kicker = this.add.text(0, -110, 'SHIFT COMPLETE • ARRAY ONLINE', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: COLORS.emeraldHex,
    }).setOrigin(0.5, 0.5).setName('sumKicker');

    const title = this.add.text(0, -68, 'SOLAR GRID POWERED', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#FFFFFF',
    }).setOrigin(0.5, 0.5).setName('sumTitle');

    const stats = this.add.text(0, 10, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '16px',
      color: '#E2E8F0',
      align: 'center',
      lineSpacing: 10,
    }).setOrigin(0.5, 0.5).setName('sumStats');

    // Endless Mode CTA
    const endlessBtn = this.add.container(-96, 112).setName('sumEndlessBtn');
    const eBg = this.add.graphics();
    eBg.fillStyle(COLORS.amber, 1);
    eBg.fillRoundedRect(-86, -24, 172, 48, 10);
    const eTxt = this.add.text(0, 0, 'ENDLESS SHIFT', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#07101E',
    }).setOrigin(0.5, 0.5);
    endlessBtn.add([eBg, eTxt]);
    endlessBtn.setSize(172, 48);
    endlessBtn.setInteractive({ useHandCursor: true });
    endlessBtn.on('pointerdown', () => {
      this.sfx.playUiClick();
      this.startEndlessShift();
    });

    // Replay Shift CTA
    const replayBtn = this.add.container(96, 112).setName('sumReplayBtn');
    const rBg = this.add.graphics();
    rBg.fillStyle(COLORS.cyan, 1);
    rBg.fillRoundedRect(-86, -24, 172, 48, 10);
    const rTxt = this.add.text(0, 0, 'NEW SHIFT', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#07101E',
    }).setOrigin(0.5, 0.5);
    replayBtn.add([rBg, rTxt]);
    replayBtn.setSize(172, 48);
    replayBtn.setInteractive({ useHandCursor: true });
    replayBtn.on('pointerdown', () => {
      this.sfx.playUiClick();
      this.startNewShift();
    });

    this.summaryOverlay.add([backdrop, card, kicker, title, stats, endlessBtn, replayBtn]);
  }

  // =========================================================================
  // LAYOUT APPLICATION
  // =========================================================================
  private applyLayout(): void {
    const L = this.L;

    // 1. Background cover-scale
    this.bgImage.setPosition(L.w / 2, L.h / 2);
    const scaleX = L.w / this.bgImage.width;
    const scaleY = L.h / this.bgImage.height;
    this.bgImage.setScale(Math.max(scaleX, scaleY));

    // 2. Top HUD
    this.hudContainer.setPosition(0, 0);
    this.hudBg.clear();
    this.hudBg.fillStyle(COLORS.panelBg, 0.88);
    this.hudBg.lineStyle(1.5, COLORS.panelBorder, 0.9);
    this.hudBg.fillRoundedRect(L.safePad, L.safeTop, L.w - L.safePad * 2, L.hudH, 10);
    this.hudBg.strokeRoundedRect(L.safePad, L.safeTop, L.w - L.safePad * 2, L.hudH, 10);

    const hudCy = L.safeTop + L.hudH / 2;
    const hudFontSize = L.isCompact ? '13px' : '15px';
    this.roundText.setFontSize(hudFontSize).setPosition(L.safePad + 14, hudCy);
    this.scoreText.setFontSize(hudFontSize).setPosition(L.w * 0.42, hudCy);

    const streakX = L.w * 0.68;
    this.streakText.setFontSize(hudFontSize).setPosition(streakX, hudCy);
    this.redrawStreakPill();

    const muteW = L.isCompact ? 82 : 96;
    const muteH = Math.max(32, L.hudH - 8);
    this.muteBtnContainer.setPosition(L.w - L.safePad - muteW / 2 - 6, hudCy);
    this.muteBtnContainer.setSize(Math.max(44, muteW), Math.max(44, muteH));
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x132642, 0.95);
    this.muteBtnBg.lineStyle(1.5, COLORS.cyan, 0.7);
    this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 8);
    this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 8);
    this.muteBtnText.setFontSize(L.isCompact ? '11px' : '13px');

    // 3. Target Expression Banner
    this.bannerContainer.setPosition(0, 0);
    this.bannerBg.clear();
    this.bannerBg.fillStyle(COLORS.panelBg, 0.86);
    this.bannerBg.lineStyle(1.5, this.getBadgeColor(), 0.75);
    this.bannerBg.fillRoundedRect(L.safePad, L.bannerY, L.w - L.safePad * 2, L.bannerH, 10);
    this.bannerBg.strokeRoundedRect(L.safePad, L.bannerY, L.w - L.safePad * 2, L.bannerH, 10);

    const banCy = L.bannerY + L.bannerH / 2;
    this.badgeText
      .setFontSize(L.isCompact ? '11px' : '13px')
      .setPosition(L.safePad + 14, L.isCompact ? banCy : banCy - 10);
    this.exprText
      .setFontSize(L.isCompact ? '22px' : '30px')
      .setPosition(L.isPortrait ? L.w * 0.56 : L.w * 0.44, banCy);

    if (L.isPortrait || L.w < 700) {
      this.hintText.setVisible(false);
    } else {
      this.hintText
        .setVisible(true)
        .setFontSize(L.isCompact ? '12px' : '14px')
        .setPosition(L.w - L.safePad - 14, banCy);
    }

    // 4. 2x2 Area Grid
    this.layoutGrid();

    // 5. Tile Tray
    this.layoutTray();

    // 6. Output Bar
    this.outputContainer.setPosition(0, 0);
    this.outputBg.clear();
    this.outputBg.fillStyle(COLORS.panelBg, 0.92);
    this.outputBg.lineStyle(
      2,
      this.phase === 'merge' ? COLORS.amber : this.phase === 'celebrating' ? COLORS.emerald : COLORS.panelBorder,
      0.9,
    );
    this.outputBg.fillRoundedRect(L.safePad, L.outputY, L.w - L.safePad * 2, L.outputH, 10);
    this.outputBg.strokeRoundedRect(L.safePad, L.outputY, L.w - L.safePad * 2, L.outputH, 10);

    const outCy = L.outputY + L.outputH / 2;
    this.outputTitleText
      .setFontSize(L.isCompact ? '10px' : '12px')
      .setPosition(L.safePad + 14, outCy)
      .setVisible(!L.isPortrait && L.w >= 680);

    const exprX = this.phase === 'celebrating' ? L.w * 0.44 : L.w * 0.52;
    this.outputExprText
      .setFontSize(L.isCompact ? '20px' : '26px')
      .setPosition(exprX, outCy);

    const nextW = L.isCompact ? 132 : 156;
    const nextH = Math.max(36, L.outputH - 14);
    this.nextBtnContainer.setPosition(L.w - L.safePad - nextW / 2 - 10, outCy);
    this.nextBtnContainer.setSize(Math.max(44, nextW), Math.max(44, nextH));
    this.nextBtnBg.clear();
    this.nextBtnBg.fillStyle(COLORS.emerald, 1);
    this.nextBtnBg.fillRoundedRect(-nextW / 2, -nextH / 2, nextW, nextH, 8);
    this.nextBtnText.setFontSize(L.isCompact ? '14px' : '16px');

    // 7. Toast position
    this.toastText.setPosition(L.w / 2, L.bannerY + L.bannerH + 18);

    // 8. Overlays
    this.layoutOverlays();
  }

  private layoutGrid(): void {
    const L = this.L;
    const cs = L.cellSize;
    const gap = L.cellGap;
    const ht = L.headerThickness;

    const frameX = L.gridOriginX - ht - 8;
    const frameY = L.gridOriginY - ht - 8;
    const frameW = ht + cs * 2 + gap + 16;
    const frameH = ht + cs * 2 + gap + 16;

    this.gridFrameGfx.clear();
    this.gridFrameGfx.fillStyle(COLORS.panelBg, 0.8);
    this.gridFrameGfx.lineStyle(2, COLORS.panelBorder, 0.9);
    this.gridFrameGfx.fillRoundedRect(frameX, frameY, frameW, frameH, 12);
    this.gridFrameGfx.strokeRoundedRect(frameX, frameY, frameW, frameH, 12);

    // Corner × badge
    this.timesBadgeText
      .setFontSize(L.isCompact ? '20px' : '26px')
      .setPosition(L.gridOriginX - ht / 2, L.gridOriginY - ht / 2);

    // Position cells
    for (let idx = 0; idx < 4; idx++) {
      const cv = this.cellVisuals[idx];
      const cx = L.gridOriginX + cv.col * (cs + gap) + cs / 2;
      const cy = L.gridOriginY + cv.row * (cs + gap) + cs / 2;
      cv.x = cx;
      cv.y = cy;
      cv.container.setPosition(cx, cy);
      cv.bgSprite.setDisplaySize(cs, cs);
      cv.hitZone.setSize(cs, cs);
      cv.label.setFontSize(L.isCompact ? '18px' : cs > 110 ? '26px' : '22px');
      this.redrawCellVisual(idx);
    }

    this.redrawHeadersAndHighlights();
    this.redrawDiagonalBeam();
  }

  private layoutTray(): void {
    const L = this.L;
    const headerH = L.isCompact ? 24 : 32;

    this.trayPanelGfx.clear();
    this.trayPanelGfx.fillStyle(COLORS.panelBg, 0.86);
    this.trayPanelGfx.lineStyle(
      2,
      this.phase === 'merge' ? COLORS.amber : COLORS.panelBorder,
      0.9,
    );
    this.trayPanelGfx.fillRoundedRect(L.trayX, L.trayY, L.trayW, L.trayH, 12);
    this.trayPanelGfx.strokeRoundedRect(L.trayX, L.trayY, L.trayW, L.trayH, 12);

    this.trayTitleText
      .setFontSize(L.isCompact ? '11px' : '13px')
      .setPosition(L.trayX + L.trayW / 2, L.trayY + headerH / 2 + 2);

    this.trayCompleteText
      .setFontSize(L.isCompact ? '15px' : '20px')
      .setPosition(L.trayX + L.trayW / 2, L.trayY + headerH + (L.trayH - headerH) / 2);

    // Position tray tiles
    const isMerge = this.phase === 'merge';
    const cols = isMerge ? 2 : L.trayCols;
    const rows = isMerge ? 2 : L.trayRows;
    const padX = L.isCompact ? 10 : 16;
    const padY = L.isCompact ? 8 : 12;
    const tileGap = L.isCompact ? 8 : 12;

    const availW = L.trayW - padX * 2 - tileGap * (cols - 1);
    const availH = L.trayH - headerH - padY * 2 - tileGap * (rows - 1);
    const tileW = Math.max(44, Math.floor(availW / cols));
    const tileH = Math.max(44, Math.floor(availH / rows));
    const spriteSide = Math.min(tileW, tileH) * 0.94;

    this.trayTiles.forEach((tv, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const tx = L.trayX + padX + c * (tileW + tileGap) + tileW / 2;
      const ty = L.trayY + headerH + padY + r * (tileH + tileGap) + tileH / 2;
      tv.homeX = tx;
      tv.homeY = ty;
      tv.width = tileW;
      tv.height = tileH;
      if (!tv.isDragging) {
        tv.container.setPosition(tx, ty);
      }
      tv.container.setSize(tileW, tileH);
      tv.sprite.setDisplaySize(spriteSide, spriteSide);

      const fontSize = isMerge
        ? (L.isCompact ? '15px' : '19px')
        : (L.isCompact ? '16px' : '22px');
      tv.label.setFontSize(fontSize);
      this.redrawTrayTile(tv);
    });

    // Lock overlay sizing
    this.trayLockContainer.setPosition(L.trayX + L.trayW / 2, L.trayY + L.trayH / 2);
    this.redrawTrayLock();
  }

  private layoutOverlays(): void {
    const L = this.L;
    const cx = L.w / 2;
    const cy = L.h / 2;

    // Title overlay
    this.titleOverlay.setPosition(cx, cy);
    const tBackdrop = this.titleOverlay.getByName('titleBackdrop') as Phaser.GameObjects.Graphics;
    tBackdrop.clear();
    tBackdrop.fillStyle(0x040b16, 0.72);
    tBackdrop.fillRect(-L.w / 2, -L.h / 2, L.w, L.h);

    const cardW = Math.min(540, L.w - 32);
    const cardH = Math.min(320, L.h - 32);
    const tCard = this.titleOverlay.getByName('titleCard') as Phaser.GameObjects.Graphics;
    tCard.clear();
    tCard.fillStyle(0x0b172a, 0.96);
    tCard.lineStyle(2.5, COLORS.cyan, 0.9);
    tCard.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
    tCard.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);

    const scaleFactor = Math.min(1, (L.w - 40) / 540, (L.h - 40) / 330);
    this.titleOverlay.setScale(1);
    const childrenToScale = ['titleKicker', 'titleMain', 'titleDesc', 'titleLegend', 'titleStartBtn'];
    for (const name of childrenToScale) {
      const obj = this.titleOverlay.getByName(name) as unknown as Phaser.GameObjects.Components.Transform | null;
      if (obj) {
        obj.setScale(scaleFactor);
      }
    }
    const kicker = this.titleOverlay.getByName('titleKicker') as Phaser.GameObjects.Text;
    const title = this.titleOverlay.getByName('titleMain') as Phaser.GameObjects.Text;
    const desc = this.titleOverlay.getByName('titleDesc') as Phaser.GameObjects.Text;
    const legend = this.titleOverlay.getByName('titleLegend') as Phaser.GameObjects.Container;
    const startBtn = this.titleOverlay.getByName('titleStartBtn') as Phaser.GameObjects.Container;
    kicker.setY(-cardH * 0.36);
    title.setY(-cardH * 0.2);
    desc.setY(-cardH * 0.01);
    legend.setY(cardH * 0.16);
    startBtn.setY(cardH * 0.36);

    // Summary overlay
    this.summaryOverlay.setPosition(cx, cy);
    const sBackdrop = this.summaryOverlay.getByName('sumBackdrop') as Phaser.GameObjects.Graphics;
    sBackdrop.clear();
    sBackdrop.fillStyle(0x040b16, 0.78);
    sBackdrop.fillRect(-L.w / 2, -L.h / 2, L.w, L.h);

    const sCardW = Math.min(480, L.w - 32);
    const sCardH = Math.min(310, L.h - 32);
    const sCard = this.summaryOverlay.getByName('sumCard') as Phaser.GameObjects.Graphics;
    sCard.clear();
    sCard.fillStyle(0x0b172a, 0.97);
    sCard.lineStyle(2.5, COLORS.emerald, 0.9);
    sCard.fillRoundedRect(-sCardW / 2, -sCardH / 2, sCardW, sCardH, 16);
    sCard.strokeRoundedRect(-sCardW / 2, -sCardH / 2, sCardW, sCardH, 16);

    const sumScale = Math.min(1, (L.w - 40) / 480, (L.h - 40) / 320);
    ['sumKicker', 'sumTitle', 'sumStats', 'sumEndlessBtn', 'sumReplayBtn'].forEach((name) => {
      const obj = this.summaryOverlay.getByName(name) as unknown as Phaser.GameObjects.Components.Transform | null;
      if (obj) obj.setScale(sumScale);
    });
    (this.summaryOverlay.getByName('sumKicker') as Phaser.GameObjects.Text).setY(-sCardH * 0.36);
    (this.summaryOverlay.getByName('sumTitle') as Phaser.GameObjects.Text).setY(-sCardH * 0.21);
    (this.summaryOverlay.getByName('sumStats') as Phaser.GameObjects.Text).setY(sCardH * 0.04);
    (this.summaryOverlay.getByName('sumEndlessBtn') as Phaser.GameObjects.Container).setPosition(-sCardW * 0.21, sCardH * 0.36);
    (this.summaryOverlay.getByName('sumReplayBtn') as Phaser.GameObjects.Container).setPosition(sCardW * 0.21, sCardH * 0.36);
  }

  // =========================================================================
  // GAME FLOW & ROUND MANAGEMENT
  // =========================================================================
  private setScreen(next: GameScreen): void {
    this.screen = next;
    this.titleOverlay.setVisible(next === 'title');
    this.summaryOverlay.setVisible(next === 'gameover');
    if (next === 'gameover') {
      const statsText = this.summaryOverlay.getByName('sumStats') as Phaser.GameObjects.Text;
      const high = Math.max(this.saveData.highScore, this.score);
      statsText.setText(
        `FINAL SCORE:  ${this.score}\n` +
        `HIGH SCORE:   ${high}\n` +
        `PERFECT BUILDS: ${this.perfectBuilds} / ${TOTAL_SHIFT_ROUNDS}\n` +
        `BEST STREAK:  ${this.bestStreakRun}×`,
      );
    }
  }

  public startNewShift(): void {
    this.endlessMode = false;
    this.roundIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreakRun = 1;
    this.perfectBuilds = 0;
    this.setScreen('playing');
    this.loadRound(0);
  }

  private startEndlessShift(): void {
    this.endlessMode = true;
    this.roundIndex = TOTAL_SHIFT_ROUNDS;
    this.setScreen('playing');
    this.loadRound(this.roundIndex);
  }

  private loadRound(idx: number): void {
    this.roundIndex = idx;
    this.problem = getProblemForRound(idx);
    this.phase = 'grid';
    this.filledCells = [null, null, null, null];
    this.mistakesThisRound = 0;
    this.trayLockRemaining = 0;
    this.holeWarningTimer = 0;
    this.cancelEffectTimer = 0;
    this.roundAdvanceTimer = 0;
    this.selectedTileId = null;
    this.targetCellIndex = 0; // Auto-target first empty cell for quick click-to-place
    this.hoveredCellIndex = null;
    this.activeDragTile = null;
    this.holeOverlayGfx.clear();
    this.holeWarningText.setVisible(false);
    this.trayCompleteText.setVisible(false);
    this.nextBtnContainer.setVisible(false);
    this.trayLockContainer.setVisible(false);

    this.trayOptions = buildGridTrayOptions(this.problem, idx + 1);
    this.rebuildTrayVisuals();
    this.refreshBannerAndOutput();
    this.refreshHud();
    this.applyLayout();
  }

  private getBadgeColor(): number {
    switch (this.problem.type) {
      case 'standard':
        return COLORS.cyan;
      case 'leading_coeff':
        return COLORS.amber;
      case 'diff_squares':
        return COLORS.violet;
      case 'perfect_square':
        return COLORS.emerald;
    }
  }

  private getBadgeColorHex(): string {
    switch (this.problem.type) {
      case 'standard':
        return COLORS.cyanHex;
      case 'leading_coeff':
        return COLORS.amberHex;
      case 'diff_squares':
        return COLORS.violetHex;
      case 'perfect_square':
        return COLORS.emeraldHex;
    }
  }

  private refreshHud(): void {
    const roundLabel = this.endlessMode
      ? `ENDLESS #${this.roundIndex + 1}`
      : `ARRAY ${Math.min(this.roundIndex + 1, TOTAL_SHIFT_ROUNDS)}/${TOTAL_SHIFT_ROUNDS}`;
    this.roundText.setText(roundLabel);
    this.scoreText.setText(`SCORE ${this.score}`);
    this.streakText.setText(`STREAK ${this.getMultiplier()}×`);
    this.muteBtnText.setText(this.sfx.isMuted() ? 'MUTED' : 'AUDIO ON');
    this.muteBtnText.setColor(this.sfx.isMuted() ? COLORS.mutedHex : COLORS.cyanHex);
    this.redrawStreakPill();
  }

  private redrawStreakPill(): void {
    const mult = this.getMultiplier();
    const color = mult >= 4 ? COLORS.emerald : mult >= 2 ? COLORS.amber : COLORS.panelBorder;
    const textHex = mult >= 4 ? COLORS.emeraldHex : mult >= 2 ? COLORS.amberHex : COLORS.whiteHex;
    this.streakText.setColor(textHex);
    this.streakBg.clear();
    const w = this.L.isCompact ? 94 : 112;
    const h = this.L.isCompact ? 26 : 30;
    const x = this.streakText.x - w / 2;
    const y = this.streakText.y - h / 2;
    this.streakBg.fillStyle(0x0b172a, 0.9);
    this.streakBg.lineStyle(1.5, color, 0.95);
    this.streakBg.fillRoundedRect(x, y, w, h, 8);
    this.streakBg.strokeRoundedRect(x, y, w, h, 8);
  }

  private refreshBannerAndOutput(): void {
    this.badgeText.setText(this.problem.badge).setColor(this.getBadgeColorHex());
    this.exprText.setText(this.problem.expression);

    if (this.phase === 'grid') {
      this.hintText.setText(this.problem.hint);
      this.trayTitleText.setText('SOLAR TILE TRAY — TAP OR DRAG').setColor(COLORS.cyanHex);
      const x2Str = this.filledCells[0] ? formatTerm(this.filledCells[0], false) : '[ x² ]';
      const midStr = '[ ?x ]';
      const constStr = this.filledCells[3]
        ? formatTerm(this.filledCells[3], true)
        : '+ [ c ]';
      this.outputExprText
        .setText(`${x2Str}  +  ${midStr}  ${constStr.startsWith('-') ? constStr : constStr}`)
        .setColor('#94A3B8');
      this.outputTitleText.setText('EXPANDED OUTPUT');
    } else if (this.phase === 'merge') {
      const c01 = formatTerm(this.problem.cells[1], false);
      const c10 = formatTerm(this.problem.cells[2], true);
      this.hintText.setText(`Combine diagonal x-terms: (${c01}) ${c10.startsWith('-') ? c10 : '+ ' + c10.slice(1)}`);
      this.trayTitleText.setText('MERGE DIAGONAL x-TERMS').setColor(COLORS.amberHex);
      const x2Str = formatTerm(this.problem.cells[0], false);
      const cStr = formatTerm(this.problem.cells[3], true);
      const cDisplay = cStr.startsWith('-') ? `- ${cStr.slice(1)}` : `+ ${cStr.slice(1)}`;
      this.outputExprText
        .setText(`${x2Str}   [  ?  ]   ${cDisplay}`)
        .setColor(COLORS.amberHex);
      this.outputTitleText.setText('SELECT MERGED MIDDLE');
    } else {
      const finalStr = formatFinalPolynomial(
        this.problem.cells[0],
        this.problem.mergedMiddle,
        this.problem.cells[3],
      );
      this.hintText.setText(
        this.problem.mergedMiddle.coeff === 0
          ? 'Difference of Squares: opposite cross-terms canceled to 0!'
          : 'Solar array locked and energized!',
      );
      this.trayTitleText.setText('ARRAY ENERGIZED!').setColor(COLORS.emeraldHex);
      this.outputExprText
        .setText(`${this.problem.expression}  =  ${finalStr}`)
        .setColor(COLORS.emeraldHex);
      this.outputTitleText.setText('COMPLETE');
    }
  }

  private redrawHeadersAndHighlights(): void {
    const L = this.L;
    const cs = L.cellSize;
    const gap = L.cellGap;
    const ht = L.headerThickness;

    const activeIdx = this.hoveredCellIndex ?? this.targetCellIndex;
    const activeRow = activeIdx !== null ? Math.floor(activeIdx / 2) : -1;
    const activeCol = activeIdx !== null ? activeIdx % 2 : -1;

    for (let c = 0; c < 2; c++) {
      const hx = L.gridOriginX + c * (cs + gap) + cs / 2;
      const hy = L.gridOriginY - ht / 2 - 2;
      const isLit = this.phase === 'grid' && activeCol === c;
      const term = this.problem.topTerms[c];
      const accent = term.degree === 1 ? COLORS.cyan : COLORS.emerald;

      this.colHeaderBgs[c].clear();
      this.colHeaderBgs[c].fillStyle(isLit ? 0x163457 : 0x0c1b30, 0.95);
      this.colHeaderBgs[c].lineStyle(isLit ? 2.5 : 1.5, isLit ? accent : COLORS.panelBorder, 0.95);
      this.colHeaderBgs[c].fillRoundedRect(hx - cs / 2 + 4, hy - ht / 2 + 4, cs - 8, ht - 8, 8);
      this.colHeaderBgs[c].strokeRoundedRect(hx - cs / 2 + 4, hy - ht / 2 + 4, cs - 8, ht - 8, 8);

      this.colHeaderTexts[c]
        .setText(formatTerm(term, c === 1))
        .setFontSize(L.isCompact ? '17px' : '22px')
        .setColor(isLit ? '#FFFFFF' : '#CBD5E1')
        .setPosition(hx, hy);
    }

    for (let r = 0; r < 2; r++) {
      const hx = L.gridOriginX - ht / 2 - 2;
      const hy = L.gridOriginY + r * (cs + gap) + cs / 2;
      const isLit = this.phase === 'grid' && activeRow === r;
      const term = this.problem.leftTerms[r];
      const accent = term.degree === 1 ? COLORS.cyan : COLORS.emerald;

      this.rowHeaderBgs[r].clear();
      this.rowHeaderBgs[r].fillStyle(isLit ? 0x163457 : 0x0c1b30, 0.95);
      this.rowHeaderBgs[r].lineStyle(isLit ? 2.5 : 1.5, isLit ? accent : COLORS.panelBorder, 0.95);
      this.rowHeaderBgs[r].fillRoundedRect(hx - ht / 2 + 4, hy - cs / 2 + 4, ht - 8, cs - 8, 8);
      this.rowHeaderBgs[r].strokeRoundedRect(hx - ht / 2 + 4, hy - cs / 2 + 4, ht - 8, cs - 8, 8);

      this.rowHeaderTexts[r]
        .setText(formatTerm(term, r === 1))
        .setFontSize(L.isCompact ? '17px' : '22px')
        .setColor(isLit ? '#FFFFFF' : '#CBD5E1')
        .setPosition(hx, hy);
    }

    // Update each cell's highlight border
    for (let i = 0; i < 4; i++) {
      this.redrawCellVisual(i);
    }
  }

  private redrawCellVisual(idx: number): void {
    const cv = this.cellVisuals[idx];
    const cs = this.L.cellSize;
    const filled = this.filledCells[idx];

    cv.highlightGfx.clear();
    cv.textPill.clear();

    if (filled) {
      const kind = filled.degree === 2 ? 'x2' : filled.degree === 1 ? 'x' : 'const';
      cv.bgSprite.setTexture(this.spriteKeyForKind(kind));
      cv.bgSprite.setDisplaySize(cs, cs);

      // Dark translucent backing pill so math text is 100% crisp over bright glowing cells
      const pillW = cs * 0.72;
      const pillH = cs * 0.38;
      cv.textPill.fillStyle(0x06101f, 0.76);
      cv.textPill.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 8);

      cv.label.setText(formatTerm(filled, false)).setColor('#FFFFFF');

      // Highlight diagonal x-terms during Merge phase
      if (this.phase === 'merge' && (idx === 1 || idx === 2)) {
        const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 6);
        cv.highlightGfx.lineStyle(3.5, COLORS.amber, pulse);
        cv.highlightGfx.strokeRoundedRect(-cs / 2 + 2, -cs / 2 + 2, cs - 4, cs - 4, 10);
      }
    } else {
      cv.bgSprite.setTexture('cell_empty');
      cv.bgSprite.setDisplaySize(cs, cs);
      const isHovered = this.hoveredCellIndex === idx;
      const isTargeted = this.targetCellIndex === idx;

      if (this.phase === 'grid' && (isHovered || isTargeted)) {
        const pulse = 0.6 + 0.4 * Math.sin(this.simTime * 5);
        cv.highlightGfx.lineStyle(isHovered ? 3.5 : 2.5, COLORS.cyan, isHovered ? 1 : pulse);
        cv.highlightGfx.strokeRoundedRect(-cs / 2 + 2, -cs / 2 + 2, cs - 4, cs - 4, 10);
        cv.label.setText('?').setColor(COLORS.cyanHex);
      } else {
        cv.label.setText('?').setColor('#475569');
      }
    }
  }

  private redrawDiagonalBeam(): void {
    this.diagonalBeamGfx.clear();
    if (this.phase !== 'merge' && this.cancelEffectTimer <= 0) return;
    const c1 = this.cellVisuals[1]; // top-right (row0, col1)
    const c2 = this.cellVisuals[2]; // bottom-left (row1, col0)

    const isCancel = this.cancelEffectTimer > 0;
    const color = isCancel ? COLORS.violet : COLORS.amber;
    const alpha = isCancel ? Math.min(1, this.cancelEffectTimer * 2) : 0.65 + 0.3 * Math.sin(this.simTime * 7);

    // Glowing conduit connecting the two diagonal x-terms
    this.diagonalBeamGfx.lineStyle(8, color, alpha * 0.28);
    this.diagonalBeamGfx.beginPath();
    this.diagonalBeamGfx.moveTo(c1.x, c1.y);
    this.diagonalBeamGfx.lineTo(c2.x, c2.y);
    this.diagonalBeamGfx.strokePath();

    this.diagonalBeamGfx.lineStyle(3, isCancel ? 0xffffff : color, alpha);
    this.diagonalBeamGfx.beginPath();
    this.diagonalBeamGfx.moveTo(c1.x, c1.y);
    this.diagonalBeamGfx.lineTo(c2.x, c2.y);
    this.diagonalBeamGfx.strokePath();

    // Central merge node pulse
    const mx = (c1.x + c2.x) / 2;
    const my = (c1.y + c2.y) / 2;
    this.diagonalBeamGfx.fillStyle(color, alpha * 0.9);
    this.diagonalBeamGfx.fillCircle(mx, my, isCancel ? 14 : 7);
    this.diagonalBeamGfx.lineStyle(2, 0xffffff, alpha);
    this.diagonalBeamGfx.strokeCircle(mx, my, isCancel ? 22 : 11);
  }

  // =========================================================================
  // TRAY VISUALS & DRAG/TAP INTERACTION
  // =========================================================================
  private rebuildTrayVisuals(): void {
    for (const tv of this.trayTiles) {
      tv.container.destroy();
    }
    this.trayTiles = [];

    for (const opt of this.trayOptions) {
      const container = this.add.container(0, 0).setDepth(22);
      const sprite = this.add.image(0, 0, this.spriteKeyForKind(opt.kind)).setOrigin(0.5, 0.5);
      const borderGfx = this.add.graphics();
      const textPill = this.add.graphics();
      const label = this.add.text(0, 0, opt.label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#07101E',
        strokeThickness: 4,
      }).setOrigin(0.5, 0.5);

      container.add([sprite, borderGfx, textPill, label]);
      container.setSize(100, 100);
      container.setInteractive({ useHandCursor: true });

      const tv: TrayTileVisual = {
        option: opt,
        container,
        sprite,
        borderGfx,
        textPill,
        label,
        homeX: 0,
        homeY: 0,
        width: 100,
        height: 100,
        isDragging: false,
      };

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.sfx.unlockAndStartBgm();
        this.handleTrayTilePointerDown(tv, pointer);
      });

      this.trayTiles.push(tv);
    }
  }

  private redrawTrayTile(tv: TrayTileVisual): void {
    tv.borderGfx.clear();
    tv.textPill.clear();

    if (tv.option.used) {
      tv.container.setAlpha(0.2);
      tv.container.disableInteractive();
      return;
    }

    tv.container.setAlpha(1);
    const pillW = Math.min(tv.width * 0.88, Math.max(54, tv.label.width + 18));
    const pillH = Math.min(tv.height * 0.52, 34);
    tv.textPill.fillStyle(0x06101f, 0.82);
    tv.textPill.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 7);

    const isSelected = this.selectedTileId === tv.option.id;
    if (isSelected) {
      const sideW = tv.sprite.displayWidth;
      const sideH = tv.sprite.displayHeight;
      tv.borderGfx.lineStyle(3.5, 0xffffff, 1);
      tv.borderGfx.strokeRoundedRect(-sideW / 2 - 2, -sideH / 2 - 2, sideW + 4, sideH + 4, 10);
    }
  }

  private handleTrayTilePointerDown(tv: TrayTileVisual, pointer: Phaser.Input.Pointer): void {
    if (this.screen !== 'playing' || this.trayLockRemaining > 0 || tv.option.used) return;
    if (this.phase === 'celebrating') return;

    if (this.phase === 'merge') {
      // Direct tap to pick merge answer
      this.evaluateMergeChoice(tv.option, tv.container.x, tv.container.y);
      return;
    }

    // Phase A (Grid): begin potential drag OR tap
    this.activeDragTile = tv;
    tv.isDragging = true;
    this.dragStartX = pointer.x;
    this.dragStartY = pointer.y;
    this.dragMoved = false;
    tv.container.setDepth(40);
    tv.container.setScale(1.08);
  }

  private handleGlobalPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.activeDragTile) return;
    const tv = this.activeDragTile;
    const dist = Phaser.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
    if (dist > 8) {
      this.dragMoved = true;
    }
    if (this.dragMoved) {
      tv.container.setPosition(pointer.x, pointer.y);
      const hitIdx = this.findCellUnderPoint(pointer.x, pointer.y);
      if (hitIdx !== this.hoveredCellIndex) {
        this.hoveredCellIndex = hitIdx;
        this.redrawHeadersAndHighlights();
      }
    }
  }

  private handleGlobalPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.activeDragTile) return;
    const tv = this.activeDragTile;
    this.activeDragTile = null;
    tv.isDragging = false;
    tv.container.setDepth(22);
    tv.container.setScale(1);

    if (this.dragMoved) {
      const dropIdx = this.findCellUnderPoint(pointer.x, pointer.y);
      this.hoveredCellIndex = null;
      if (dropIdx !== null && this.filledCells[dropIdx] === null) {
        this.tryPlaceTileInCell(tv, dropIdx);
      } else {
        this.snapTileHome(tv);
      }
      this.redrawHeadersAndHighlights();
      return;
    }

    // Was a clean tap (no drag):
    // If a cell is targeted and empty, place directly into it! Otherwise toggle selection.
    if (this.targetCellIndex !== null && this.filledCells[this.targetCellIndex] === null) {
      this.tryPlaceTileInCell(tv, this.targetCellIndex);
    } else {
      this.selectedTileId = this.selectedTileId === tv.option.id ? null : tv.option.id;
      this.sfx.playUiClick();
      this.trayTiles.forEach((t) => this.redrawTrayTile(t));
    }
  }

  private handleCellTap(cellIdx: number): void {
    if (this.screen !== 'playing' || this.phase !== 'grid' || this.trayLockRemaining > 0) return;
    if (this.filledCells[cellIdx] !== null) return;

    if (this.selectedTileId) {
      const tv = this.trayTiles.find((t) => t.option.id === this.selectedTileId && !t.option.used);
      if (tv) {
        this.tryPlaceTileInCell(tv, cellIdx);
        return;
      }
    }

    this.targetCellIndex = cellIdx;
    this.sfx.playUiClick();
    this.redrawHeadersAndHighlights();
  }

  private findCellUnderPoint(px: number, py: number): number | null {
    const half = this.L.cellSize * 0.56;
    for (const cv of this.cellVisuals) {
      if (Math.abs(px - cv.x) <= half && Math.abs(py - cv.y) <= half) {
        return cv.index;
      }
    }
    return null;
  }

  private snapTileHome(tv: TrayTileVisual): void {
    this.tweens.add({
      targets: tv.container,
      x: tv.homeX,
      y: tv.homeY,
      duration: 150,
      ease: 'Back.easeOut',
    });
  }

  // =========================================================================
  // GAMEPLAY EVALUATION (GRID PLACEMENT, MERGE, SPECIAL PRODUCTS)
  // =========================================================================
  private tryPlaceTileInCell(tv: TrayTileVisual, cellIdx: number): void {
    const expected = this.problem.cells[cellIdx];
    const cv = this.cellVisuals[cellIdx];

    if (termsEqual(tv.option.term, expected)) {
      // CORRECT PLACEMENT!
      this.filledCells[cellIdx] = { ...expected };
      tv.option.used = true;
      this.selectedTileId = null;
      this.redrawTrayTile(tv);
      tv.container.setPosition(tv.homeX, tv.homeY);

      const pts = 50 * this.getMultiplier();
      this.score += pts;
      this.sfx.playSnap(this.getMultiplier());

      // Pop + electrical flash VFX
      this.redrawCellVisual(cellIdx);
      cv.container.setScale(1.14);
      this.tweens.add({
        targets: cv.container,
        scaleX: 1,
        scaleY: 1,
        duration: 200,
        ease: 'Back.easeOut',
      });
      this.spawnSparks(cv.x, cv.y, this.colorNumForKind(tv.option.kind), 18);
      this.showToast(`+${pts}  LOCKED!`, this.colorHexForKind(tv.option.kind));

      // Advance targetCellIndex to next empty cell
      const nextEmpty = this.filledCells.findIndex((c) => c === null);
      this.targetCellIndex = nextEmpty === -1 ? null : nextEmpty;
      this.redrawHeadersAndHighlights();
      this.refreshHud();
      this.refreshBannerAndOutput();

      if (nextEmpty === -1) {
        this.enterMergePhase();
      }
    } else {
      // WRONG TILE -> SHORT CIRCUIT!
      this.snapTileHome(tv);
      this.selectedTileId = null;
      this.trayTiles.forEach((t) => this.redrawTrayTile(t));
      this.triggerShortCircuit(cv.x, cv.y, false);
    }
  }

  private enterMergePhase(): void {
    this.phase = 'merge';
    this.targetCellIndex = null;
    this.hoveredCellIndex = null;
    this.selectedTileId = null;
    this.trayOptions = buildMergeTrayOptions(this.problem, this.roundIndex + 3);
    this.rebuildTrayVisuals();
    this.refreshBannerAndOutput();
    this.applyLayout();
    this.showToast('2×2 GRID LOCKED — MERGE DIAGONAL x-TERMS!', COLORS.amberHex);
  }

  private evaluateMergeChoice(opt: TileOption, fxX: number, fxY: number): void {
    const correct = this.problem.mergedMiddle;
    const isCorrect = opt.term.coeff === correct.coeff;

    if (isCorrect) {
      const c1 = this.cellVisuals[1];
      const c2 = this.cellVisuals[2];
      const midX = (c1.x + c2.x) / 2;
      const midY = (c1.y + c2.y) / 2;

      if (correct.coeff === 0) {
        // Difference of Squares phase-cancellation!
        this.sfx.playCancel();
        this.cancelEffectTimer = 1.2;
        this.spawnSparks(midX, midY, COLORS.violet, 30);
        this.spawnSparks(midX, midY, 0xffffff, 14);
        this.showToast('PHASE CANCELED!  +ab - ab = 0', COLORS.violetHex);
      } else {
        this.sfx.playMerge();
        this.spawnSparks(midX, midY, COLORS.amber, 24);
        this.showToast(`MERGED ${formatTerm(correct, true)}!`, COLORS.amberHex);
      }

      this.completeRound();
    } else {
      // Check for Perfect Square naive-squaring omission trap!
      const isHoleTrap = Boolean(opt.isOmitTrap && this.problem.type === 'perfect_square');
      this.triggerShortCircuit(fxX, fxY, isHoleTrap);
    }
  }

  private triggerShortCircuit(x: number, y: number, isHoleTrap: boolean): void {
    this.mistakesThisRound++;
    this.streak = 0;
    this.trayLockRemaining = TRAY_LOCK_DURATION;

    if (isHoleTrap) {
      this.sfx.playHoleWarning();
      this.sfx.playShortCircuit();
      this.holeWarningTimer = 2.4;
      this.showToast('GAPING HOLE! (a ± b)² needs the 2ab cross-term!', COLORS.redHex);
      const c1 = this.cellVisuals[1];
      const c2 = this.cellVisuals[2];
      this.spawnSparks((c1.x + c2.x) / 2, (c1.y + c2.y) / 2, COLORS.red, 34);
    } else {
      this.sfx.playShortCircuit();
      this.showToast('SHORT CIRCUIT! TRAY LOCKED 1.5s', COLORS.redHex);
      this.spawnSparks(x, y, COLORS.red, 26);
      this.spawnSparks(x, y, COLORS.amber, 14);
    }

    this.cameras.main.shake(170, 0.006);
    this.trayLockContainer.setVisible(true);
    this.redrawTrayLock();
    this.refreshHud();
  }

  private completeRound(): void {
    this.phase = 'celebrating';
    this.holeWarningTimer = 0;
    this.holeOverlayGfx.clear();
    this.holeWarningText.setVisible(false);

    const wasPerfect = this.mistakesThisRound === 0;
    if (wasPerfect) {
      this.streak++;
      this.perfectBuilds++;
      this.bestStreakRun = Math.max(this.bestStreakRun, this.getMultiplier());
    }

    const roundBonus = (wasPerfect ? 200 : 100) * this.getMultiplier();
    this.score += roundBonus;

    // Persist lifetime high score & streak
    const newHigh = Math.max(this.saveData.highScore, this.score);
    const newBestStreak = Math.max(this.saveData.bestStreak, this.getMultiplier());
    this.saveData = {
      schemaVersion: 1,
      highScore: newHigh,
      bestStreak: newBestStreak,
      totalBuilt: this.saveData.totalBuilt + 1,
    };
    void saveState('solar_foil_foundry_save', this.saveData);

    this.sfx.playComplete();

    // Celebrate across all 4 cells
    for (const cv of this.cellVisuals) {
      this.spawnSparks(cv.x, cv.y, COLORS.emerald, 10);
      this.tweens.add({
        targets: cv.container,
        scaleX: 1.07,
        scaleY: 1.07,
        yoyo: true,
        duration: 180,
      });
    }

    // Hide merge tiles and show crisp energized status readout
    for (const tv of this.trayTiles) {
      tv.container.setVisible(false);
      tv.container.disableInteractive();
    }
    const statusLine = wasPerfect
      ? `PERFECT BUILD!\n+${roundBonus} PTS  (${this.getMultiplier()}× STREAK)`
      : `ARRAY ONLINE!\n+${roundBonus} PTS`;
    this.trayCompleteText.setText(statusLine).setVisible(true);

    this.nextBtnContainer.setVisible(true);
    this.roundAdvanceTimer = 2.6;
    this.refreshHud();
    this.refreshBannerAndOutput();
    this.applyLayout();
  }

  private advanceToNextRound(): void {
    if (this.screen !== 'playing' || this.phase !== 'celebrating') return;
    if (!this.endlessMode && this.roundIndex + 1 >= TOTAL_SHIFT_ROUNDS) {
      this.setScreen('gameover');
      return;
    }
    this.loadRound(this.roundIndex + 1);
  }

  // =========================================================================
  // KEYBOARD & DEBUG HELPERS
  // =========================================================================
  private handleKeyDown(ev: KeyboardEvent): void {
    if (ev.key === 'm' || ev.key === 'M') {
      this.sfx.toggleMute();
      this.refreshHud();
      return;
    }
    if (this.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      this.sfx.unlockAndStartBgm();
      this.startNewShift();
      return;
    }
    if (this.screen === 'playing' && this.phase === 'celebrating' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      this.advanceToNextRound();
      return;
    }
    if (this.screen === 'playing' && this.trayLockRemaining <= 0) {
      const num = parseInt(ev.key, 10);
      if (num >= 1 && num <= this.trayTiles.length) {
        const tv = this.trayTiles[num - 1];
        if (tv && !tv.option.used) {
          if (this.phase === 'merge') {
            this.evaluateMergeChoice(tv.option, tv.container.x, tv.container.y);
          } else if (this.phase === 'grid' && this.targetCellIndex !== null) {
            this.tryPlaceTileInCell(tv, this.targetCellIndex);
          }
        }
      }
    }
  }

  private debugPlaceCorrectNext(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'grid' || this.trayLockRemaining > 0) return false;
    const idx = this.filledCells.findIndex((c) => c === null);
    if (idx === -1) return false;
    const expected = this.problem.cells[idx];
    const tv = this.trayTiles.find((t) => !t.option.used && termsEqual(t.option.term, expected));
    if (!tv) return false;
    this.tryPlaceTileInCell(tv, idx);
    return true;
  }

  private debugTriggerShortCircuit(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'grid' || this.trayLockRemaining > 0) return false;
    const idx = this.filledCells.findIndex((c) => c === null);
    if (idx === -1) return false;
    const expected = this.problem.cells[idx];
    const tv = this.trayTiles.find((t) => !t.option.used && !termsEqual(t.option.term, expected));
    if (!tv) return false;
    this.tryPlaceTileInCell(tv, idx);
    return true;
  }

  private debugCompleteMerge(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'merge' || this.trayLockRemaining > 0) return false;
    const correct = this.problem.mergedMiddle;
    const tv = this.trayTiles.find((t) => t.option.term.coeff === correct.coeff);
    if (!tv) return false;
    this.evaluateMergeChoice(tv.option, tv.container.x, tv.container.y);
    return true;
  }

  // =========================================================================
  // VFX & SIMULATION LOOP
  // =========================================================================
  private showToast(message: string, colorHex: string): void {
    this.toastText.setText(message).setColor(colorHex).setVisible(true).setAlpha(1);
    this.toastTimer = 1.65;
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 190;
      const maxLife = 0.28 + Math.random() * 0.34;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        color,
        size: 2 + Math.random() * 3.5,
      });
    }
  }

  private redrawTrayLock(): void {
    const L = this.L;
    this.trayLockGfx.clear();
    if (this.trayLockRemaining <= 0) {
      this.trayLockContainer.setVisible(false);
      return;
    }

    const hw = L.trayW / 2;
    const hh = L.trayH / 2;
    this.trayLockGfx.fillStyle(0x2a0812, 0.86);
    this.trayLockGfx.lineStyle(2.5, COLORS.red, 0.95);
    this.trayLockGfx.fillRoundedRect(-hw, -hh, L.trayW, L.trayH, 12);
    this.trayLockGfx.strokeRoundedRect(-hw, -hh, L.trayW, L.trayH, 12);

    // Cooldown progress bar
    const ratio = Phaser.Math.Clamp(this.trayLockRemaining / TRAY_LOCK_DURATION, 0, 1);
    const barW = Math.min(220, L.trayW - 40);
    const barH = 10;
    this.trayLockGfx.fillStyle(0x4c0519, 1);
    this.trayLockGfx.fillRoundedRect(-barW / 2, 18, barW, barH, 5);
    this.trayLockGfx.fillStyle(COLORS.red, 1);
    this.trayLockGfx.fillRoundedRect(-barW / 2, 18, barW * ratio, barH, 5);

    this.trayLockText.setText(`SHORT CIRCUIT — ${this.trayLockRemaining.toFixed(1)}s`);
    this.trayLockText.setPosition(0, -10);
  }

  private redrawHoleWarning(): void {
    this.holeOverlayGfx.clear();
    if (this.holeWarningTimer <= 0) {
      this.holeWarningText.setVisible(false);
      return;
    }

    const c1 = this.cellVisuals[1];
    const c2 = this.cellVisuals[2];
    const cs = this.L.cellSize;
    const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 14);

    // Draw gaping void holes over both diagonal cross-term cells!
    for (const cv of [c1, c2]) {
      this.holeOverlayGfx.fillStyle(0x05030a, 0.86);
      this.holeOverlayGfx.lineStyle(3.5, COLORS.red, pulse);
      this.holeOverlayGfx.fillRoundedRect(cv.x - cs * 0.42, cv.y - cs * 0.42, cs * 0.84, cs * 0.84, 10);
      this.holeOverlayGfx.strokeRoundedRect(cv.x - cs * 0.42, cv.y - cs * 0.42, cs * 0.84, cs * 0.84, 10);

      // X hazard cross inside the missing void
      this.holeOverlayGfx.lineStyle(3, COLORS.red, pulse * 0.9);
      this.holeOverlayGfx.beginPath();
      this.holeOverlayGfx.moveTo(cv.x - cs * 0.22, cv.y - cs * 0.22);
      this.holeOverlayGfx.lineTo(cv.x + cs * 0.22, cv.y + cs * 0.22);
      this.holeOverlayGfx.moveTo(cv.x + cs * 0.22, cv.y - cs * 0.22);
      this.holeOverlayGfx.lineTo(cv.x - cs * 0.22, cv.y + cs * 0.22);
      this.holeOverlayGfx.strokePath();
    }

    const midX = (c1.x + c2.x) / 2;
    const midY = (c1.y + c2.y) / 2;
    this.holeWarningText
      .setText('GAPING HOLE!\nMissing 2ab cross-term!')
      .setPosition(midX, midY)
      .setVisible(true);
  }

  private drawAmbientBlueprint(): void {
    this.ambientGfx.clear();
    const { w, h } = this.L;
    for (const n of this.ambientNodes) {
      const alpha = 0.14 + 0.2 * Math.sin(this.simTime * n.speed + n.phase);
      const x = n.xFrac * w;
      const y = n.yFrac * h;
      this.ambientGfx.fillStyle(COLORS.cyan, alpha);
      this.ambientGfx.fillCircle(x, y, n.radius);
    }
  }

  private stepSimulation(dt: number): void {
    if (this.isPaused) return;
    this.simTime += dt;

    // Short-circuit tray lock countdown
    if (this.trayLockRemaining > 0) {
      this.trayLockRemaining = Math.max(0, this.trayLockRemaining - dt);
      this.redrawTrayLock();
    }

    // Hole warning timer
    if (this.holeWarningTimer > 0) {
      this.holeWarningTimer = Math.max(0, this.holeWarningTimer - dt);
      this.redrawHoleWarning();
    }

    // Cancel effect timer
    if (this.cancelEffectTimer > 0) {
      this.cancelEffectTimer = Math.max(0, this.cancelEffectTimer - dt);
    }

    // Toast fade
    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer <= 0.35) {
        this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.35));
      }
      if (this.toastTimer <= 0) {
        this.toastText.setVisible(false);
      }
    }

    // Auto-advance after celebration
    if (this.screen === 'playing' && this.phase === 'celebrating' && this.roundAdvanceTimer > 0) {
      this.roundAdvanceTimer -= dt;
      if (this.roundAdvanceTimer <= 0) {
        this.advanceToNextRound();
      }
    }

    // Sparks physics & rendering
    this.vfxGfx.clear();
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      const a = s.life / s.maxLife;
      this.vfxGfx.fillStyle(s.color, a);
      this.vfxGfx.fillCircle(s.x, s.y, s.size * a);
    }

    // Redraw pulsing highlights & beams
    this.drawAmbientBlueprint();
    if (this.screen === 'playing') {
      if (this.phase === 'grid' && this.targetCellIndex !== null) {
        this.redrawCellVisual(this.targetCellIndex);
      } else if (this.phase === 'merge') {
        this.redrawCellVisual(1);
        this.redrawCellVisual(2);
      }
      this.redrawDiagonalBeam();
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }
}
