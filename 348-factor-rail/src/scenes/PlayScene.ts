import Phaser from 'phaser';
import { CONTRACTS } from '../game/contracts';
import {
  computeHint,
  evaluateChain,
  formatCompoundUnit,
  formatFinalValue,
  formatTermText,
  getEffectiveDen,
  getEffectiveNum,
} from '../game/mathEngine';
import { FactorAudio } from '../game/sfx';
import { bindProgressAutoSave, DEFAULT_PROGRESS, loadProgress, saveProgress } from '../game/storage';
import type {
  ActiveTile,
  ChainEvaluation,
  ContractDef,
  GameStateSnapshot,
  HintRecommendation,
  SaveProgress,
} from '../types';

interface TileVisual {
  tile: ActiveTile;
  container: Phaser.GameObjects.Container;
  plate: Phaser.GameObjects.Image;
  highlightGfx: Phaser.GameObjects.Graphics;
  numText: Phaser.GameObjects.Text;
  denText: Phaser.GameObjects.Text;
  barGfx: Phaser.GameObjects.Graphics;
  tagPip: Phaser.GameObjects.Rectangle;
  flipBtn: Phaser.GameObjects.Container;
  removeBtn: Phaser.GameObjects.Container;
  mismatchPill: Phaser.GameObjects.Container;
  mismatchText: Phaser.GameObjects.Text;
  isFlipping: boolean;
  isDragging: boolean;
  homeX: number;
  homeY: number;
}

interface SlotVisual {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
  gfx: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
}

const TAG_COLORS: Record<ActiveTile['tag'], number> = {
  dist: 0x38bdf8,
  time: 0xf59e0b,
  mass: 0xa78bfa,
  curr: 0x34d399,
  vol: 0x22d3ee,
  area: 0xf472b6,
};

// Exact tight opaque body dimensions of our generated sprites
const METAL_PLATE_BODY = { w: 270, h: 225 };
const LOCKED_PLATE_BODY = { w: 247, h: 345 };

export class PlayScene extends Phaser.Scene {
  private audio!: FactorAudio;
  private progress: SaveProgress = structuredClone(DEFAULT_PROGRESS);
  private unsubAutoSave: (() => void) | null = null;

  private screen: GameStateSnapshot['screen'] = 'title';
  private contractIndex = 0;
  private contract: ContractDef = CONTRACTS[0];
  private tiles: ActiveTile[] = [];
  private evaluation!: ChainEvaluation;

  private moves = 0;
  private hintsRemaining = 3;
  private activeHint: HintRecommendation | null = null;
  private selectedTileId: string | null = null;
  private prevCancelCount = 0;
  private prevMismatchCount = 0;
  private contractCompletedThisRun = false;
  private pulseTime = 0;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private tileW = 148;
  private tileH = 124;
  private railY = 278;
  private trayY = 530;

  // Background & Layers
  private bgImage!: Phaser.GameObjects.Image;
  private gridOverlay!: Phaser.GameObjects.Graphics;
  private railTrackGfx!: Phaser.GameObjects.Graphics;
  private railPulseGfx!: Phaser.GameObjects.Graphics;
  private slashGfx!: Phaser.GameObjects.Graphics;

  // Rail Anchor & Output Terminal
  private startContainer!: Phaser.GameObjects.Container;
  private startPlate!: Phaser.GameObjects.Image;
  private startNumText!: Phaser.GameObjects.Text;
  private startDenText!: Phaser.GameObjects.Text;
  private startBarGfx!: Phaser.GameObjects.Graphics;
  private startBadgeText!: Phaser.GameObjects.Text;

  private targetContainer!: Phaser.GameObjects.Container;
  private targetBgGfx!: Phaser.GameObjects.Graphics;
  private targetHeaderText!: Phaser.GameObjects.Text;
  private targetUnitText!: Phaser.GameObjects.Text;
  private liveOutputLabel!: Phaser.GameObjects.Text;
  private liveOutputValue!: Phaser.GameObjects.Text;

  private operatorTexts: Phaser.GameObjects.Text[] = [];
  private slots: SlotVisual[] = [];
  private tileVisuals: Map<string, TileVisual> = new Map();

  // HUD & Banners
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private contractCodeText!: Phaser.GameObjects.Text;
  private contractTitleText!: Phaser.GameObjects.Text;
  private contractBriefText!: Phaser.GameObjects.Text;
  private progressPillText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private perkBadgeText!: Phaser.GameObjects.Text;
  private hintBannerContainer!: Phaser.GameObjects.Container;
  private hintBannerBg!: Phaser.GameObjects.Graphics;
  private hintBannerText!: Phaser.GameObjects.Text;

  // Action Buttons
  private actionBarContainer!: Phaser.GameObjects.Container;
  private hintBtnLabel!: Phaser.GameObjects.Text;
  private muteBtnLabel!: Phaser.GameObjects.Text;
  private contractsBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private hintBtn!: Phaser.GameObjects.Container;
  private clearBtn!: Phaser.GameObjects.Container;

  // Tray Frame
  private trayGfx!: Phaser.GameObjects.Graphics;
  private trayLabel!: Phaser.GameObjects.Text;

  // Seal Stamp & Completion Overlay
  private sealSprite!: Phaser.GameObjects.Image;
  private completePanel!: Phaser.GameObjects.Container;
  private completeBg!: Phaser.GameObjects.Graphics;
  private completeTitle!: Phaser.GameObjects.Text;
  private completeResult!: Phaser.GameObjects.Text;
  private completeStats!: Phaser.GameObjects.Text;
  private nextContractBtn!: Phaser.GameObjects.Container;
  private nextBtnLabel!: Phaser.GameObjects.Text;

  // Contract Selector Modal
  private drawerContainer!: Phaser.GameObjects.Container;
  private drawerOpen = false;

  // Title Overlay
  private titleContainer!: Phaser.GameObjects.Container;
  private titleBg!: Phaser.GameObjects.Graphics;
  private titleStartBtn!: Phaser.GameObjects.Container;

  // Spark particle texture
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  // Bound handlers for clean shutdown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private onKeyDownBound?: (ev: KeyboardEvent) => void;

  constructor() {
    super({ key: 'PlayScene' });
  }

  public preload(): void {
    this.load.image('blueprint_bg', 'assets/backgrounds/blueprint_bg.png');
    this.load.image('rail_tile_metal', 'assets/sprites/rail_tile_metal.png');
    this.load.image('rail_tile_locked', 'assets/sprites/rail_tile_locked.png');
    this.load.image('verified_seal', 'assets/sprites/verified_seal.png');
  }

  public create(): void {
    this.audio = new FactorAudio();
    this.screen = 'title';
    this.drawerOpen = false;
    this.contractCompletedThisRun = false;
    this.tileVisuals.clear();
    this.slots = [];
    this.operatorTexts = [];

    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 720;

    // Create crisp spark texture once
    if (!this.textures.exists('spark_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(6, 6, 6);
      g.generateTexture('spark_dot', 12, 12);
      g.destroy();
    }

    this.buildBackground();
    this.buildRailInfrastructure();
    this.buildHudAndActions();
    this.buildCompletionOverlay();
    this.buildContractDrawer();
    this.buildTitleOverlay();

    this.sparkEmitter = this.add.particles(0, 0, 'spark_dot', {
      speed: { min: 60, max: 210 },
      scale: { start: 0.75, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 420,
      blendMode: 'ADD',
      emitting: false,
    });
    this.sparkEmitter.setDepth(85);

    // Load initial contract (and asynchronously hydrate saved progress)
    this.loadContract(0, false);
    this.layoutAll();

    void loadProgress(CONTRACTS.length).then((saved) => {
      this.progress = saved;
      if (this.screen === 'title' && saved.currentContractIdx !== this.contractIndex) {
        this.loadContract(saved.currentContractIdx, false);
        this.layoutAll();
      } else {
        this.updateHudTexts();
      }
      this.unsubAutoSave = bindProgressAutoSave(() => this.progress);
    });

    // Resize handling
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.viewW = Math.max(320, gameSize.width);
      this.viewH = Math.max(320, gameSize.height);
      this.layoutAll();
    };
    this.scale.on('resize', this.onResizeBound);

    // Keyboard controls
    this.onKeyDownBound = (ev: KeyboardEvent) => this.handleKeyDown(ev);
    window.addEventListener('keydown', this.onKeyDownBound);

    // Global drag handlers
    this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject) => {
      if (this.screen !== 'playing' || this.contractCompletedThisRun || this.drawerOpen) return;
      const tileId = go.getData('tileId') as string | undefined;
      if (!tileId) return;
      const tv = this.tileVisuals.get(tileId);
      if (!tv || tv.isFlipping) return;
      tv.isDragging = true;
      this.selectedTileId = tileId;
      tv.container.setDepth(70);
      this.tweens.add({ targets: tv.container, scale: 1.06, duration: 90, ease: 'Quad.easeOut' });
    });

    this.input.on(
      'drag',
      (_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
        if (this.screen !== 'playing' || this.contractCompletedThisRun || this.drawerOpen) return;
        const tileId = go.getData('tileId') as string | undefined;
        if (!tileId) return;
        const tv = this.tileVisuals.get(tileId);
        if (!tv || !tv.isDragging) return;
        tv.container.setPosition(dragX, dragY);
        this.drawSlotHighlights(dragX, dragY);
      }
    );

    this.input.on('dragend', (_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject) => {
      const tileId = go.getData('tileId') as string | undefined;
      if (!tileId) return;
      const tv = this.tileVisuals.get(tileId);
      if (!tv) return;
      const wasDragging = tv.isDragging;
      tv.isDragging = false;
      this.tweens.add({ targets: tv.container, scale: 1, duration: 100, ease: 'Quad.easeOut' });
      this.drawSlotHighlights(-999, -999);
      if (!wasDragging || this.screen !== 'playing' || this.contractCompletedThisRun) {
        this.snapTileVisualToHome(tv);
        return;
      }
      this.handleTileDrop(tv);
    });

    // Expose deterministic window.game handle
    this.registerWindowHandle();

    // Cleanup on shutdown
    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.onKeyDownBound) window.removeEventListener('keydown', this.onKeyDownBound);
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.pulseTime += dt;
    this.drawRailPulse();
    this.updateWindowState();
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'blueprint_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.gridOverlay = this.add.graphics().setDepth(2);
    this.railTrackGfx = this.add.graphics().setDepth(5);
    this.railPulseGfx = this.add.graphics().setDepth(6);
    this.trayGfx = this.add.graphics().setDepth(5);
    this.trayLabel = this.add
      .text(0, 0, 'CONVERSION TOOLBOX  ·  TAP OR DRAG TO RAIL', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        color: '#7dd3fc',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);
    this.slashGfx = this.add.graphics().setDepth(45);
  }

  private buildRailInfrastructure(): void {
    // Locked Start Rate Tile
    this.startContainer = this.add.container(0, 0).setDepth(20);
    this.startPlate = this.add.image(0, 0, 'rail_tile_locked').setOrigin(0.5, 0.5);
    this.startBadgeText = this.add
      .text(0, -48, 'START RATE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '10px',
        color: '#fbbf24',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.startNumText = this.add
      .text(0, -18, '72 km', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '20px',
        color: '#fef3c7',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.startBarGfx = this.add.graphics();
    this.startDenText = this.add
      .text(0, 22, '1 hr', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '20px',
        color: '#fde68a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.startContainer.add([
      this.startPlate,
      this.startBadgeText,
      this.startNumText,
      this.startBarGfx,
      this.startDenText,
    ]);

    // Target Goal & Live Output Terminal
    this.targetContainer = this.add.container(0, 0).setDepth(20);
    this.targetBgGfx = this.add.graphics();
    this.targetHeaderText = this.add
      .text(0, -44, 'TARGET UNIT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        color: '#38bdf8',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.targetUnitText = this.add
      .text(0, -18, 'm / s', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '22px',
        color: '#f0f9ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.liveOutputLabel = this.add
      .text(0, 12, 'CURRENT OUTPUT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '10px',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0.5);
    this.liveOutputValue = this.add
      .text(0, 34, '72 km / hr', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        color: '#cbd5e1',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.targetContainer.add([
      this.targetBgGfx,
      this.targetHeaderText,
      this.targetUnitText,
      this.liveOutputLabel,
      this.liveOutputValue,
    ]);
  }

  private buildHudAndActions(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(60);
    this.hudBg = this.add.graphics();

    this.contractCodeText = this.add
      .text(0, 0, 'FRT-01', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#0a1628',
        backgroundColor: '#38bdf8',
        padding: { left: 8, right: 8, top: 3, bottom: 3 },
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    this.contractTitleText = this.add
      .text(0, 0, 'Runway Approach Speed', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        color: '#f8fafc',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    this.contractBriefText = this.add
      .text(0, 0, 'Convert cargo jet speed...', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#94a3b8',
      })
      .setOrigin(0, 0.5);

    this.progressPillText = this.add
      .text(0, 0, 'CONTRACT 1 / 10', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#7dd3fc',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        color: '#fbbf24',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);

    this.perkBadgeText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        color: '#34d399',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);

    this.contractsBtn = this.makePillButton('CONTRACTS', 110, 34, 0x1e3a5f, 0x38bdf8, () => {
      this.audio.playClick();
      this.toggleContractDrawer();
    });

    this.muteBtn = this.makePillButton('AUDIO ON', 96, 34, 0x1e293b, 0x64748b, () => {
      const muted = this.audio.toggleMute();
      this.muteBtnLabel.setText(muted ? 'MUTED' : 'AUDIO ON');
      if (!muted) this.audio.playClick();
    });
    this.muteBtnLabel = this.muteBtn.getData('label') as Phaser.GameObjects.Text;

    this.hudContainer.add([
      this.hudBg,
      this.contractCodeText,
      this.contractTitleText,
      this.contractBriefText,
      this.progressPillText,
      this.scoreText,
      this.perkBadgeText,
      this.contractsBtn,
      this.muteBtn,
    ]);

    // Action Bar (Hint + Clear Rail)
    this.actionBarContainer = this.add.container(0, 0).setDepth(55);
    this.hintBtn = this.makePillButton('HINT (3)', 124, 38, 0x13304c, 0x38bdf8, () => {
      this.activateHint();
    });
    this.hintBtnLabel = this.hintBtn.getData('label') as Phaser.GameObjects.Text;

    this.clearBtn = this.makePillButton('CLEAR RAIL', 124, 38, 0x261a24, 0xf87171, () => {
      this.clearRail();
    });

    this.actionBarContainer.add([this.hintBtn, this.clearBtn]);

    // Hint / Status Banner
    this.hintBannerContainer = this.add.container(0, 0).setDepth(58).setVisible(false);
    this.hintBannerBg = this.add.graphics();
    this.hintBannerText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#e0f2fe',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.hintBannerContainer.add([this.hintBannerBg, this.hintBannerText]);
  }

  private buildCompletionOverlay(): void {
    this.sealSprite = this.add
      .image(0, 0, 'verified_seal')
      .setOrigin(0.5, 0.5)
      .setDepth(82)
      .setVisible(false);

    this.completePanel = this.add.container(0, 0).setDepth(84).setVisible(false);
    this.completeBg = this.add.graphics();
    this.completeTitle = this.add
      .text(0, -52, 'SCHEMA VERIFIED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '26px',
        color: '#4ade80',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.completeResult = this.add
      .text(0, -14, '72 km/hr  =  20 m/s', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '20px',
        color: '#f8fafc',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.completeStats = this.add
      .text(0, 18, 'MOVES: 3 (PAR 3)  ·  +250 PTS', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#86efac',
      })
      .setOrigin(0.5, 0.5);

    this.nextContractBtn = this.makePillButton('NEXT CONTRACT →', 210, 44, 0x14532d, 0x4ade80, () => {
      this.audio.playClick();
      this.advanceToNextContract();
    });
    this.nextBtnLabel = this.nextContractBtn.getData('label') as Phaser.GameObjects.Text;
    this.nextContractBtn.setPosition(0, 62);

    this.completePanel.add([
      this.completeBg,
      this.completeTitle,
      this.completeResult,
      this.completeStats,
      this.nextContractBtn,
    ]);
  }

  private buildContractDrawer(): void {
    this.drawerContainer = this.add.container(0, 0).setDepth(95).setVisible(false);
  }

  private rebuildContractDrawer(): void {
    this.drawerContainer.removeAll(true);
    const panelW = Math.min(this.viewW - 40, 660);
    const panelH = Math.min(this.viewH - 60, 440);

    const backdrop = this.add
      .rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 0x040b16, 0.78)
      .setInteractive();
    backdrop.on('pointerdown', () => this.toggleContractDrawer(false));

    const panel = this.add.container(this.viewW / 2, this.viewH / 2);
    const bg = this.add.graphics();
    bg.fillStyle(0x0d1d35, 0.98);
    bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
    bg.lineStyle(2, 0x38bdf8, 0.9);
    bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);

    const title = this.add
      .text(-panelW / 2 + 22, -panelH / 2 + 24, 'FREIGHT CONVERSION CONTRACTS', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        color: '#f0f9ff',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    const closeBtn = this.makePillButton('CLOSE', 84, 30, 0x1e293b, 0x94a3b8, () => {
      this.audio.playClick();
      this.toggleContractDrawer(false);
    });
    closeBtn.setPosition(panelW / 2 - 58, -panelH / 2 + 24);

    panel.add([bg, title, closeBtn]);

    const cols = panelW > 520 ? 2 : 1;
    const rows = Math.ceil(CONTRACTS.length / cols);
    const cellW = (panelW - 44 - (cols - 1) * 12) / cols;
    const cellH = Math.min(62, (panelH - 80 - (rows - 1) * 8) / rows);

    CONTRACTS.forEach((c, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = -panelW / 2 + 22 + col * (cellW + 12) + cellW / 2;
      const cy = -panelH / 2 + 64 + row * (cellH + 8) + cellH / 2;

      const isDone = this.progress.completedIds.includes(c.id);
      const isCurrent = idx === this.contractIndex;

      const item = this.add.container(cx, cy);
      const ibg = this.add.graphics();
      ibg.fillStyle(isCurrent ? 0x16365c : isDone ? 0x0f2d27 : 0x11223a, 1);
      ibg.fillRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 8);
      ibg.lineStyle(1.5, isCurrent ? 0x38bdf8 : isDone ? 0x22c55e : 0x334155, 0.9);
      ibg.strokeRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 8);

      const codeTxt = this.add
        .text(-cellW / 2 + 12, -10, `${c.code}  ${c.title}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '14px',
          color: '#f8fafc',
          fontStyle: 'bold',
        })
        .setOrigin(0, 0.5);

      const rateStr = `${formatCompoundUnit(c.startRate.num.units, c.startRate.den.units)}  →  ${formatCompoundUnit(c.targetUnits.num, c.targetUnits.den)}`;
      const subTxt = this.add
        .text(-cellW / 2 + 12, 12, rateStr, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          color: isDone ? '#86efac' : '#7dd3fc',
        })
        .setOrigin(0, 0.5);

      const statusTxt = this.add
        .text(cellW / 2 - 12, 0, isDone ? '✓ DONE' : `${c.railSlots} STEP`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: isDone ? '#4ade80' : '#94a3b8',
          fontStyle: 'bold',
        })
        .setOrigin(1, 0.5);

      const hit = this.add
        .rectangle(0, 0, cellW, cellH, 0x000000, 0)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        this.audio.playClick();
        this.toggleContractDrawer(false);
        this.loadContract(idx, true);
      });

      item.add([ibg, codeTxt, subTxt, statusTxt, hit]);
      panel.add(item);
    });

    this.drawerContainer.add([backdrop, panel]);
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(100);
    this.titleBg = this.add.graphics();

    const badge = this.add
      .text(0, -135, 'INTERNATIONAL FREIGHT & AEROSPACE CONVERTER', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#38bdf8',
        letterSpacing: 2,
      })
      .setOrigin(0.5, 0.5)
      .setName('badge');

    const title = this.add
      .text(0, -86, 'FACTOR RAIL', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '54px',
        color: '#f8fafc',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5)
      .setName('title');

    const subtitle = this.add
      .text(0, -34, 'Chain conversion ratios on the rail. Flip tiles until unwanted units cancel diagonally.', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        color: '#bae6fd',
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setName('subtitle');

    const steps = this.add
      .text(
        0,
        24,
        '① SNAP TILES TO RAIL   ·   ② TAP TO FLIP   ·   ③ CANCEL UNITS DIAGONALLY',
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          color: '#fbbf24',
          align: 'center',
        }
      )
      .setOrigin(0.5, 0.5)
      .setName('steps');

    this.titleStartBtn = this.makePillButton('START SHIFT', 240, 54, 0x0c4a6e, 0x38bdf8, () => {
      this.startGame();
    });
    this.titleStartBtn.setPosition(0, 102);

    this.titleContainer.add([this.titleBg, badge, title, subtitle, steps, this.titleStartBtn]);
  }

  private startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    void this.audio.unlockAndStartBgm();
    this.audio.playSnap();
    this.tweens.add({
      targets: this.titleContainer,
      alpha: 0,
      duration: 220,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.titleContainer.setVisible(false);
        this.titleContainer.setAlpha(1);
      },
    });
    this.updateWindowState();
  }

  private makePillButton(
    text: string,
    w: number,
    h: number,
    fillColor: number,
    strokeColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(fillColor, hover ? 1 : 0.92);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(hover ? 2.5 : 1.5, strokeColor, hover ? 1 : 0.85);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    };
    draw(false);

    const lbl = this.add
      .text(0, 0, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: h >= 44 ? '18px' : '13px',
        color: '#f8fafc',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const hit = this.add
      .rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    hit.on('pointerover', () => draw(true));
    hit.on('pointerout', () => draw(false));
    hit.on('pointerdown', () => {
      this.tweens.add({ targets: c, scale: 0.95, duration: 55, yoyo: true });
      onClick();
    });

    c.add([g, lbl, hit]);
    c.setData('label', lbl);
    return c;
  }

  public loadContract(index: number, withAnim = true): void {
    const clamped = ((index % CONTRACTS.length) + CONTRACTS.length) % CONTRACTS.length;
    this.contractIndex = clamped;
    this.contract = CONTRACTS[clamped];
    this.progress.currentContractIdx = clamped;

    this.moves = 0;
    this.hintsRemaining = this.progress.perksUnlocked.extraHintCharge ? 4 : 3;
    this.activeHint = null;
    this.selectedTileId = null;
    this.prevCancelCount = 0;
    this.prevMismatchCount = 0;
    this.contractCompletedThisRun = false;

    this.sealSprite.setVisible(false);
    this.completePanel.setVisible(false);
    this.hintBannerContainer.setVisible(false);

    // Clear old slots & operator texts & tiles
    for (const s of this.slots) {
      s.gfx.destroy();
      s.label.destroy();
    }
    this.slots = [];

    for (const op of this.operatorTexts) op.destroy();
    this.operatorTexts = [];

    for (const tv of this.tileVisuals.values()) {
      tv.container.destroy();
    }
    this.tileVisuals.clear();

    // Build active tiles from contract
    this.tiles = this.contract.tiles.map((def) => ({
      id: def.id,
      num: def.num,
      den: def.den,
      flipped: Boolean(def.flipped),
      tag: def.tag ?? 'dist',
      distractor: Boolean(def.distractor),
      slotIndex: null,
    }));

    // Create slot visuals
    for (let i = 0; i < this.contract.railSlots; i++) {
      const gfx = this.add.graphics().setDepth(10);
      const label = this.add
        .text(0, 0, `SLOT ${i + 1}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: '#38bdf8',
        })
        .setOrigin(0.5, 0.5)
        .setAlpha(0.55)
        .setDepth(11);
      this.slots.push({ index: i, x: 0, y: 0, w: 140, h: 118, gfx, label });
    }

    // Create multiplication/equals operators (railSlots '×' + 1 '=')
    for (let i = 0; i < this.contract.railSlots + 1; i++) {
      const sym = i === this.contract.railSlots ? '=' : '×';
      const op = this.add
        .text(0, 0, sym, {
          fontFamily: '"Space Mono", monospace',
          fontSize: sym === '=' ? '28px' : '24px',
          color: sym === '=' ? '#38bdf8' : '#64748b',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(12);
      this.operatorTexts.push(op);
    }

    // Update Start Rate & Target Terminal texts
    this.startNumText.setText(formatTermText(this.contract.startRate.num));
    this.startDenText.setText(formatTermText(this.contract.startRate.den));
    this.targetUnitText.setText(
      formatCompoundUnit(this.contract.targetUnits.num, this.contract.targetUnits.den)
    );

    // Create TileVisual for each tile
    for (const tile of this.tiles) {
      this.createTileVisual(tile);
    }

    this.reEvaluateChain(false);
    this.layoutAll();

    if (withAnim) {
      for (const tv of this.tileVisuals.values()) {
        tv.container.setAlpha(0);
        tv.container.y += 18;
        this.tweens.add({
          targets: tv.container,
          alpha: 1,
          y: tv.homeY,
          duration: 240,
          ease: 'Back.easeOut',
        });
      }
    }

    this.updateHudTexts();
    this.updateWindowState();
  }

  private createTileVisual(tile: ActiveTile): void {
    const container = this.add.container(0, 0).setDepth(25);
    const plate = this.add.image(0, 0, 'rail_tile_metal').setOrigin(0.5, 0.5);
    const highlightGfx = this.add.graphics();
    const tagPip = this.add.rectangle(0, 0, 28, 4, TAG_COLORS[tile.tag], 0.95);

    const numText = this.add
      .text(0, -22, formatTermText(getEffectiveNum(tile)), {
        fontFamily: '"Space Mono", monospace',
        fontSize: '18px',
        color: '#f8fafc',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const barGfx = this.add.graphics();

    const denText = this.add
      .text(0, 20, formatTermText(getEffectiveDen(tile)), {
        fontFamily: '"Space Mono", monospace',
        fontSize: '18px',
        color: '#bae6fd',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    // Compact FLIP pill at bottom-right of tile
    const flipBtn = this.add.container(0, 0);
    const flipBg = this.add.graphics();
    flipBg.fillStyle(0x0f2744, 0.95);
    flipBg.fillRoundedRect(-26, -11, 52, 22, 5);
    flipBg.lineStyle(1, 0x38bdf8, 0.85);
    flipBg.strokeRoundedRect(-26, -11, 52, 22, 5);
    const flipLbl = this.add
      .text(0, 0, '⟳ FLIP', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '10px',
        color: '#7dd3fc',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    const flipHit = this.add
      .rectangle(0, 0, 56, 30, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    flipBtn.add([flipBg, flipLbl, flipHit]);

    // Compact REMOVE (×) button at top-right when on rail
    const removeBtn = this.add.container(0, 0).setVisible(false);
    const remBg = this.add.graphics();
    remBg.fillStyle(0x450a0a, 0.95);
    remBg.fillCircle(0, 0, 12);
    remBg.lineStyle(1.5, 0xf87171, 0.9);
    remBg.strokeCircle(0, 0, 12);
    const remLbl = this.add
      .text(0, -1, '×', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        color: '#fecaca',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    const remHit = this.add
      .circle(0, 0, 18, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    removeBtn.add([remBg, remLbl, remHit]);

    // Red Mismatch Pill shown below misoriented rail tiles
    const mismatchPill = this.add.container(0, 0).setVisible(false);
    const mmBg = this.add.graphics();
    mmBg.fillStyle(0x7f1d1d, 0.96);
    mmBg.fillRoundedRect(-76, -16, 152, 32, 6);
    mmBg.lineStyle(1.5, 0xf87171, 1);
    mmBg.strokeRoundedRect(-76, -16, 152, 32, 6);
    const mismatchText = this.add
      .text(0, 0, 'km²/hr · TAP FLIP', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#fee2e2',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    mismatchPill.add([mmBg, mismatchText]);

    container.add([
      plate,
      highlightGfx,
      tagPip,
      numText,
      barGfx,
      denText,
      flipBtn,
      removeBtn,
      mismatchPill,
    ]);

    const tv: TileVisual = {
      tile,
      container,
      plate,
      highlightGfx,
      numText,
      denText,
      barGfx,
      tagPip,
      flipBtn,
      removeBtn,
      mismatchPill,
      mismatchText,
      isFlipping: false,
      isDragging: false,
      homeX: 0,
      homeY: 0,
    };

    // Main tile interactive drag + tap
    container.setSize(this.tileW, this.tileH);
    container.setInteractive({ useHandCursor: true, draggable: true });
    container.setData('tileId', tile.id);
    this.input.setDraggable(container);

    let downX = 0;
    let downY = 0;
    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.contractCompletedThisRun || this.drawerOpen) return;
      downX = pointer.x;
      downY = pointer.y;
      this.selectedTileId = tile.id;
    });

    container.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.contractCompletedThisRun || this.drawerOpen) return;
      const dist = Phaser.Math.Distance.Between(downX, downY, pointer.x, pointer.y);
      if (dist < 10 && !tv.isFlipping) {
        if (tile.slotIndex === null) {
          // Tap in tray -> snap into first open rail slot!
          const openSlot = this.findFirstOpenSlot();
          if (openSlot !== -1) {
            this.placeTileInSlot(tv, openSlot);
          } else {
            this.shakeTile(tv);
            this.audio.playMismatch();
          }
        } else {
          // Tap on rail -> flip upside down!
          this.flipTile(tv);
        }
      }
    });

    // Dedicated FLIP button inside tile (works in both tray and rail!)
    flipHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      if (this.screen !== 'playing' || this.contractCompletedThisRun || this.drawerOpen) return;
      this.selectedTileId = tile.id;
      this.flipTile(tv);
    });

    // Dedicated REMOVE button on rail tile
    remHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      if (this.screen !== 'playing' || this.contractCompletedThisRun || this.drawerOpen) return;
      this.returnTileToTray(tv);
    });

    this.tileVisuals.set(tile.id, tv);
  }

  private findFirstOpenSlot(): number {
    const used = new Set(
      this.tiles.filter((t) => t.slotIndex !== null).map((t) => t.slotIndex as number)
    );
    for (let i = 0; i < this.contract.railSlots; i++) {
      if (!used.has(i)) return i;
    }
    return -1;
  }

  private handleTileDrop(tv: TileVisual): void {
    const cx = tv.container.x;
    const cy = tv.container.y;

    // Check if dropped near any rail slot
    let bestSlot = -1;
    let bestDist = Infinity;
    for (const s of this.slots) {
      const d = Phaser.Math.Distance.Between(cx, cy, s.x, s.y);
      if (d < Math.max(s.w, s.h) * 0.72 && d < bestDist) {
        bestDist = d;
        bestSlot = s.index;
      }
    }

    if (bestSlot !== -1) {
      this.placeTileInSlot(tv, bestSlot);
    } else if (tv.tile.slotIndex !== null && cy > this.railY + this.tileH * 0.65) {
      // Dragged down off the rail -> return to tray
      this.returnTileToTray(tv);
    } else {
      this.snapTileVisualToHome(tv);
    }
  }

  private placeTileInSlot(tv: TileVisual, targetSlot: number): void {
    const prevSlot = tv.tile.slotIndex;
    if (prevSlot === targetSlot) {
      this.snapTileVisualToHome(tv);
      return;
    }

    // If another tile occupies targetSlot, swap or return it to tray
    const occupant = this.tiles.find((t) => t.slotIndex === targetSlot && t.id !== tv.tile.id);
    if (occupant) {
      occupant.slotIndex = prevSlot;
    }

    tv.tile.slotIndex = targetSlot;
    this.moves++;
    this.activeHint = null;
    this.hintBannerContainer.setVisible(false);

    this.audio.playSnap();
    this.reEvaluateChain(true);
    this.positionTiles(true);
    this.updateHudTexts();
    this.updateWindowState();
  }

  private returnTileToTray(tv: TileVisual): void {
    if (tv.tile.slotIndex === null) return;
    tv.tile.slotIndex = null;
    this.moves++;
    this.activeHint = null;
    this.hintBannerContainer.setVisible(false);
    this.audio.playClick();
    this.reEvaluateChain(true);
    this.positionTiles(true);
    this.updateHudTexts();
    this.updateWindowState();
  }

  private flipTile(tv: TileVisual): void {
    if (tv.isFlipping) return;
    tv.isFlipping = true;
    this.audio.playFlip();

    this.tweens.add({
      targets: tv.container,
      scaleY: 0.05,
      duration: 95,
      ease: 'Quad.easeIn',
      onComplete: () => {
        tv.tile.flipped = !tv.tile.flipped;
        tv.numText.setText(formatTermText(getEffectiveNum(tv.tile)));
        tv.denText.setText(formatTermText(getEffectiveDen(tv.tile)));

        this.tweens.add({
          targets: tv.container,
          scaleY: 1,
          duration: 115,
          ease: 'Back.easeOut',
          onComplete: () => {
            tv.isFlipping = false;
            this.moves++;
            this.activeHint = null;
            this.hintBannerContainer.setVisible(false);
            this.reEvaluateChain(true);
            this.updateHudTexts();
            this.updateWindowState();
          },
        });
      },
    });
  }

  private clearRail(): void {
    if (this.contractCompletedThisRun) return;
    const anyPlaced = this.tiles.some((t) => t.slotIndex !== null);
    if (!anyPlaced) return;
    for (const t of this.tiles) {
      t.slotIndex = null;
    }
    this.activeHint = null;
    this.hintBannerContainer.setVisible(false);
    this.audio.playClick();
    this.reEvaluateChain(false);
    this.positionTiles(true);
    this.updateHudTexts();
    this.updateWindowState();
  }

  private activateHint(): void {
    if (this.contractCompletedThisRun || this.hintsRemaining <= 0) {
      this.audio.playMismatch();
      return;
    }
    const hint = computeHint(this.contract, this.tiles, this.evaluation);
    if (!hint) return;

    this.hintsRemaining--;
    this.progress.hintsUsedTotal++;
    this.activeHint = hint;
    this.audio.playHint();

    this.showHintBanner(hint.message, 0x0c4a6e, 0x38bdf8);

    // Pulse the recommended tile
    const tv = this.tileVisuals.get(hint.tileId);
    if (tv) {
      this.tweens.add({
        targets: tv.container,
        scale: 1.09,
        duration: 180,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeInOut',
      });
    }

    this.updateTileFeedbackStyles();
    this.updateHudTexts();
    this.updateWindowState();
  }

  private showHintBanner(msg: string, fillColor: number, strokeColor: number): void {
    this.hintBannerText.setText(msg);
    const padX = 20;
    const bw = Math.min(this.viewW - 40, this.hintBannerText.width + padX * 2);
    const bh = 32;
    this.hintBannerBg.clear();
    this.hintBannerBg.fillStyle(fillColor, 0.94);
    this.hintBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    this.hintBannerBg.lineStyle(1.5, strokeColor, 0.95);
    this.hintBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    this.hintBannerContainer.setVisible(true);
  }

  private shakeTile(tv: TileVisual): void {
    this.tweens.killTweensOf(tv.container);
    const baseX = tv.homeX;
    this.tweens.add({
      targets: tv.container,
      x: baseX + 10,
      duration: 45,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        tv.container.x = baseX;
      },
    });
  }

  private reEvaluateChain(playFeedback: boolean): void {
    this.evaluation = evaluateChain(this.contract, this.tiles);

    // Update Live Output Terminal
    const valStr = formatFinalValue(
      this.evaluation.numericValue,
      this.contract.precision,
      this.contract.resultPrefix
    );
    this.liveOutputValue.setText(`${valStr} ${this.evaluation.resultingUnitStr}`);

    if (this.evaluation.isComplete) {
      this.liveOutputValue.setColor('#4ade80');
    } else if (this.evaluation.mismatches.length > 0) {
      this.liveOutputValue.setColor('#f87171');
    } else {
      this.liveOutputValue.setColor('#e2e8f0');
    }

    this.updateTileFeedbackStyles();
    this.drawCancellationSlashes(playFeedback);

    if (playFeedback) {
      if (this.evaluation.mismatches.length > this.prevMismatchCount) {
        this.audio.playMismatch();
        for (const mm of this.evaluation.mismatches) {
          const placed = this.evaluation.placed.find((p) => p.slotIndex === mm.slotIndex);
          if (placed) {
            const tv = this.tileVisuals.get(placed.tile.id);
            if (tv) this.shakeTile(tv);
          }
        }
      } else if (this.evaluation.cancellations.length > this.prevCancelCount) {
        this.audio.playCancel(this.evaluation.cancellations.length - 1);
      }
    }

    this.prevCancelCount = this.evaluation.cancellations.length;
    this.prevMismatchCount = this.evaluation.mismatches.length;

    if (this.evaluation.isComplete && !this.contractCompletedThisRun) {
      this.handleContractVerified();
    }
  }

  private updateTileFeedbackStyles(): void {
    const mismatchBySlot = new Map(this.evaluation.mismatches.map((m) => [m.slotIndex, m]));

    // Dim cancelled start-rate units
    const startCancelled = this.evaluation.cancelledUnits[0];
    const startNumCancelled = Object.keys(startCancelled?.num ?? {}).length > 0;
    const startDenCancelled = Object.keys(startCancelled?.den ?? {}).length > 0;
    this.startNumText.setAlpha(startNumCancelled ? 0.45 : 1);
    this.startDenText.setAlpha(startDenCancelled ? 0.45 : 1);

    // Per-tile visuals
    const chainIndexByTileId = new Map<string, number>();
    this.evaluation.placed.forEach((p, idx) => chainIndexByTileId.set(p.tile.id, idx + 1));

    for (const tv of this.tileVisuals.values()) {
      const onRail = tv.tile.slotIndex !== null;
      tv.removeBtn.setVisible(onRail && !this.contractCompletedThisRun);

      const chainIdx = chainIndexByTileId.get(tv.tile.id);
      const cancelled = chainIdx !== undefined ? this.evaluation.cancelledUnits[chainIdx] : null;
      const numCancelled = cancelled ? Object.keys(cancelled.num).length > 0 : false;
      const denCancelled = cancelled ? Object.keys(cancelled.den).length > 0 : false;

      tv.numText.setAlpha(numCancelled ? 0.45 : 1);
      tv.denText.setAlpha(denCancelled ? 0.45 : 1);

      const mm = onRail ? mismatchBySlot.get(tv.tile.slotIndex as number) : undefined;
      tv.highlightGfx.clear();

      if (mm) {
        // Bright red error frame & mangled unit callout
        tv.highlightGfx.lineStyle(3, 0xef4444, 1);
        tv.highlightGfx.strokeRoundedRect(
          -this.tileW / 2 + 2,
          -this.tileH / 2 + 2,
          this.tileW - 4,
          this.tileH - 4,
          10
        );
        tv.highlightGfx.fillStyle(0xef4444, 0.16);
        tv.highlightGfx.fillRoundedRect(
          -this.tileW / 2 + 2,
          -this.tileH / 2 + 2,
          this.tileW - 4,
          this.tileH - 4,
          10
        );
        tv.mismatchText.setText(`${mm.mangledUnitStr}`);
        tv.mismatchPill.setVisible(true);
      } else {
        tv.mismatchPill.setVisible(false);
        if (this.activeHint && this.activeHint.tileId === tv.tile.id) {
          tv.highlightGfx.lineStyle(3, 0xfbbf24, 1);
          tv.highlightGfx.strokeRoundedRect(
            -this.tileW / 2 - 2,
            -this.tileH / 2 - 2,
            this.tileW + 4,
            this.tileH + 4,
            11
          );
        } else if (onRail && (numCancelled || denCancelled)) {
          tv.highlightGfx.lineStyle(2, 0x22c55e, 0.85);
          tv.highlightGfx.strokeRoundedRect(
            -this.tileW / 2 + 2,
            -this.tileH / 2 + 2,
            this.tileW - 4,
            this.tileH - 4,
            10
          );
        }
      }
    }
  }

  private getChainNodePos(chainIdx: number): { x: number; y: number } {
    if (chainIdx === 0) {
      return { x: this.startContainer.x, y: this.startContainer.y };
    }
    const placedEntry = this.evaluation.placed[chainIdx - 1];
    if (!placedEntry) return { x: this.startContainer.x, y: this.startContainer.y };
    const slot = this.slots[placedEntry.slotIndex];
    return slot ? { x: slot.x, y: slot.y } : { x: this.startContainer.x, y: this.startContainer.y };
  }

  private drawCancellationSlashes(spawnSparks: boolean): void {
    this.slashGfx.clear();

    const slashHalfW = Math.min(46, this.tileW * 0.32);
    const slashHalfH = 12;
    const unitOffsetY = 21;

    this.evaluation.cancellations.forEach((pair, idx) => {
      const fromPos = this.getChainNodePos(pair.fromChainIdx);
      const toPos = this.getChainNodePos(pair.toChainIdx);

      const fy = fromPos.y + (pair.fromSide === 'num' ? -unitOffsetY : unitOffsetY);
      const ty = toPos.y + (pair.toSide === 'num' ? -unitOffsetY : unitOffsetY);

      const color = idx % 2 === 0 ? 0x38bdf8 : 0x34d399;

      // Subtle glowing diagonal link beam connecting the two cancelled units
      this.slashGfx.lineStyle(2, color, 0.35);
      this.slashGfx.beginPath();
      this.slashGfx.moveTo(fromPos.x, fy);
      this.slashGfx.lineTo(toPos.x, ty);
      this.slashGfx.strokePath();

      // Crisp diagonal slash through FROM unit
      this.slashGfx.lineStyle(3.5, color, 0.98);
      this.slashGfx.beginPath();
      this.slashGfx.moveTo(fromPos.x - slashHalfW, fy + slashHalfH);
      this.slashGfx.lineTo(fromPos.x + slashHalfW, fy - slashHalfH);
      this.slashGfx.strokePath();

      // Crisp diagonal slash through TO unit
      this.slashGfx.beginPath();
      this.slashGfx.moveTo(toPos.x - slashHalfW, ty + slashHalfH);
      this.slashGfx.lineTo(toPos.x + slashHalfW, ty - slashHalfH);
      this.slashGfx.strokePath();

      // Luminous core highlight inside each slash
      this.slashGfx.lineStyle(1.2, 0xffffff, 0.9);
      this.slashGfx.beginPath();
      this.slashGfx.moveTo(fromPos.x - slashHalfW + 4, fy + slashHalfH - 1);
      this.slashGfx.lineTo(fromPos.x + slashHalfW - 4, fy - slashHalfH + 1);
      this.slashGfx.moveTo(toPos.x - slashHalfW + 4, ty + slashHalfH - 1);
      this.slashGfx.lineTo(toPos.x + slashHalfW - 4, ty - slashHalfH + 1);
      this.slashGfx.strokePath();

      if (spawnSparks && idx >= this.prevCancelCount) {
        this.sparkEmitter.setParticleTint(color);
        this.sparkEmitter.emitParticleAt((fromPos.x + toPos.x) / 2, (fy + ty) / 2, 14);
        this.sparkEmitter.emitParticleAt(toPos.x, ty, 8);
      }
    });
  }

  private handleContractVerified(): void {
    this.contractCompletedThisRun = true;
    this.audio.playStamp();
    if (navigator.vibrate) navigator.vibrate(20);

    // Calculate score
    const parBonus = this.moves <= this.contract.parMoves ? 150 : 60;
    const hintBonus = this.hintsRemaining * 40;
    const earned = 100 + parBonus + hintBonus;

    if (!this.progress.completedIds.includes(this.contract.id)) {
      this.progress.completedIds.push(this.contract.id);
    }
    const prevBest = this.progress.bestScores[this.contract.id] ?? 0;
    if (earned > prevBest) {
      this.progress.totalScore += earned - prevBest;
      this.progress.bestScores[this.contract.id] = earned;
    }

    // Unlock Blueprint Perks at milestones
    if (this.progress.completedIds.length >= 3) {
      this.progress.perksUnlocked.autoOrientPreview = true;
    }
    if (this.progress.completedIds.length >= 5) {
      this.progress.perksUnlocked.extraHintCharge = true;
    }
    void saveProgress(this.progress);

    // Stamp the glowing green VERIFIED seal cleanly on the corner of the Target terminal!
    const sealX = this.targetContainer.x + this.tileW * 0.42;
    const sealY = this.targetContainer.y - this.tileH * 0.46;
    this.sealSprite
      .setPosition(sealX, sealY)
      .setVisible(true)
      .setAlpha(0)
      .setScale(1.6)
      .setRotation(-0.22);

    this.tweens.add({
      targets: this.sealSprite,
      alpha: 0.96,
      scale: 0.27,
      rotation: -0.1,
      duration: 240,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.cameras.main.shake(110, 0.004);
        this.sparkEmitter.setParticleTint(0x4ade80);
        this.sparkEmitter.emitParticleAt(sealX, sealY, 22);
      },
    });

    this.trayLabel.setVisible(false);

    // Show Certification Card
    const startStr = `${formatTermText(this.contract.startRate.num)} / ${formatTermText(this.contract.startRate.den)}`;
    const finalVal = formatFinalValue(
      this.evaluation.numericValue,
      this.contract.precision,
      this.contract.resultPrefix
    );
    const targetUnitStr = formatCompoundUnit(
      this.contract.targetUnits.num,
      this.contract.targetUnits.den
    );

    const isLast = this.contractIndex === CONTRACTS.length - 1;
    this.completeTitle.setText(isLast ? 'ALL CONTRACTS VERIFIED!' : 'SCHEMA VERIFIED');
    this.completeResult.setText(`${startStr}  =  ${finalVal} ${targetUnitStr}`);
    this.completeStats.setText(
      `MOVES: ${this.moves} (PAR ${this.contract.parMoves})  ·  +${earned} PTS`
    );
    this.nextBtnLabel.setText(isLast ? 'REPLAY FROM FRT-01 →' : 'NEXT CONTRACT →');

    this.completePanel.setVisible(true).setAlpha(0).setScale(0.92);
    this.tweens.add({
      targets: this.completePanel,
      alpha: 1,
      scale: 1,
      duration: 240,
      delay: 160,
      ease: 'Back.easeOut',
    });

    this.updateHudTexts();
    this.updateWindowState();
  }

  private advanceToNextContract(): void {
    const nextIdx = (this.contractIndex + 1) % CONTRACTS.length;
    this.loadContract(nextIdx, true);
  }

  private toggleContractDrawer(forceState?: boolean): void {
    this.drawerOpen = forceState !== undefined ? forceState : !this.drawerOpen;
    if (this.drawerOpen) {
      this.rebuildContractDrawer();
      this.drawerContainer.setVisible(true);
    } else {
      this.drawerContainer.setVisible(false);
    }
  }

  private handleKeyDown(ev: KeyboardEvent): void {
    if (this.screen === 'title') {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        this.startGame();
      }
      return;
    }

    if (this.drawerOpen) {
      if (ev.code === 'Escape') this.toggleContractDrawer(false);
      return;
    }

    if (this.contractCompletedThisRun) {
      if (ev.code === 'Enter' || ev.code === 'Space') {
        ev.preventDefault();
        this.advanceToNextContract();
      }
      return;
    }

    if (ev.code === 'Space' || ev.code === 'KeyR' || ev.code === 'KeyF') {
      ev.preventDefault();
      // Flip selected tile, or rightmost placed rail tile
      let targetTv = this.selectedTileId ? this.tileVisuals.get(this.selectedTileId) : undefined;
      if (!targetTv && this.evaluation.placed.length > 0) {
        const last = this.evaluation.placed[this.evaluation.placed.length - 1];
        targetTv = this.tileVisuals.get(last.tile.id);
      }
      if (targetTv) this.flipTile(targetTv);
    } else if (ev.code === 'Backspace' || ev.code === 'Delete') {
      ev.preventDefault();
      if (this.evaluation.placed.length > 0) {
        const last = this.evaluation.placed[this.evaluation.placed.length - 1];
        const tv = this.tileVisuals.get(last.tile.id);
        if (tv) this.returnTileToTray(tv);
      }
    } else if (ev.code === 'KeyH') {
      this.activateHint();
    } else if (ev.code === 'KeyC') {
      this.clearRail();
    } else if (ev.code === 'KeyM') {
      const muted = this.audio.toggleMute();
      this.muteBtnLabel.setText(muted ? 'MUTED' : 'AUDIO ON');
    } else if (ev.key >= '1' && ev.key <= '6') {
      const idx = parseInt(ev.key, 10) - 1;
      const tile = this.tiles[idx];
      if (tile) {
        const tv = this.tileVisuals.get(tile.id);
        if (tv) {
          if (tile.slotIndex === null) {
            const open = this.findFirstOpenSlot();
            if (open !== -1) this.placeTileInSlot(tv, open);
          } else {
            this.flipTile(tv);
          }
        }
      }
    }
  }

  private drawSlotHighlights(dragX: number, dragY: number): void {
    for (const s of this.slots) {
      const occupied = this.tiles.some((t) => t.slotIndex === s.index);
      const isHover =
        dragX > -500 &&
        Phaser.Math.Distance.Between(dragX, dragY, s.x, s.y) < Math.max(s.w, s.h) * 0.72;
      s.gfx.clear();
      s.gfx.fillStyle(isHover ? 0x0ea5e9 : 0x0b1c36, isHover ? 0.25 : 0.65);
      s.gfx.fillRoundedRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 10);
      s.gfx.lineStyle(isHover ? 2.5 : 1.5, isHover ? 0x7dd3fc : 0x38bdf8, isHover ? 1 : 0.45);
      s.gfx.strokeRoundedRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 10);
      s.label.setVisible(!occupied);
    }
  }

  private drawRailPulse(): void {
    this.railPulseGfx.clear();
    if (!this.startContainer || !this.targetContainer) return;

    const leftX = this.startContainer.x + this.tileW * 0.4;
    const rightX = this.targetContainer.x - this.tileW * 0.55;
    if (rightX <= leftX) return;

    const span = rightX - leftX;
    const t = (this.pulseTime * 0.42) % 1;
    const px = leftX + span * t;

    const color = this.evaluation?.isComplete
      ? 0x4ade80
      : (this.evaluation?.mismatches.length ?? 0) > 0
      ? 0xf87171
      : 0x38bdf8;

    this.railPulseGfx.fillStyle(color, 0.75);
    this.railPulseGfx.fillCircle(px, this.railY, 4);
    this.railPulseGfx.fillStyle(color, 0.22);
    this.railPulseGfx.fillCircle(px, this.railY, 10);
  }

  private layoutAll(): void {
    const w = this.viewW;
    const h = this.viewH;
    const isCompact = w < 900 || h < 520;

    // 1) Background cover scaling
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Subtle technical vignette border
    this.gridOverlay.clear();
    this.gridOverlay.lineStyle(1, 0x38bdf8, 0.14);
    this.gridOverlay.strokeRect(12, 12, w - 24, h - 24);

    // 2) Top HUD Bar
    const hudH = isCompact ? 62 : 76;
    this.hudBg.clear();
    this.hudBg.fillStyle(0x071224, 0.88);
    this.hudBg.fillRect(0, 0, w, hudH);
    this.hudBg.lineStyle(1.5, 0x1e3a5f, 0.9);
    this.hudBg.lineBetween(0, hudH, w, hudH);

    const safeLeft = isCompact ? 56 : 22; // Keep clear of mobile host menu on narrow/phone viewports
    this.contractCodeText.setPosition(safeLeft, isCompact ? 20 : 25);
    this.contractTitleText
      .setFontSize(isCompact ? '16px' : '20px')
      .setPosition(safeLeft + this.contractCodeText.width + 12, isCompact ? 20 : 25);
    this.contractBriefText
      .setFontSize(isCompact ? '11px' : '13px')
      .setPosition(safeLeft, isCompact ? 44 : 53)
      .setWordWrapWidth(Math.max(240, w - 380));

    this.muteBtn.setPosition(w - 64, hudH / 2);
    this.contractsBtn.setPosition(w - 176, hudH / 2);
    this.progressPillText.setPosition(w - 246, isCompact ? 21 : 25);
    this.scoreText.setPosition(w - 246, isCompact ? 43 : 50);
    this.perkBadgeText.setPosition(w - 375, isCompact ? 43 : 50);

    // 3) Compute Rail Tile Sizing & Positions
    // Nodes on rail: 1 Start + railSlots + 1 Target
    const totalNodes = 2 + this.contract.railSlots;
    const availW = w - (isCompact ? 32 : 76);
    const gap = isCompact ? 22 : 34;
    const rawTileW = (availW - gap * (totalNodes - 1)) / totalNodes;
    this.tileW = Math.max(94, Math.min(162, Math.floor(rawTileW)));
    this.tileH = Math.max(82, Math.min(130, Math.floor(this.tileW * 0.8)));

    this.railY = Math.round(hudH + (h - hudH) * (isCompact ? 0.3 : 0.31));
    this.trayY = Math.round(h - Math.max(84, this.tileH * 0.68));

    const totalRailW = totalNodes * this.tileW + (totalNodes - 1) * gap;
    const startX = (w - totalRailW) / 2 + this.tileW / 2;

    // Draw horizontal metallic conversion rail track behind slots
    this.railTrackGfx.clear();
    const railLeft = startX - this.tileW * 0.56;
    const railRight = startX + (totalNodes - 1) * (this.tileW + gap) + this.tileW * 0.56;
    this.railTrackGfx.fillStyle(0x0c1e38, 0.9);
    this.railTrackGfx.fillRoundedRect(railLeft, this.railY - 14, railRight - railLeft, 28, 6);
    this.railTrackGfx.lineStyle(2, 0x38bdf8, 0.45);
    this.railTrackGfx.lineBetween(railLeft + 8, this.railY - 8, railRight - 8, this.railY - 8);
    this.railTrackGfx.lineBetween(railLeft + 8, this.railY + 8, railRight - 8, this.railY + 8);

    // Position Start Rate Anchor
    this.startContainer.setPosition(startX, this.railY);
    const startScaleX = this.tileW / LOCKED_PLATE_BODY.w;
    const startScaleY = (this.tileH + 14) / LOCKED_PLATE_BODY.h;
    this.startPlate.setScale(startScaleX, startScaleY);
    this.startBadgeText.setPosition(0, -this.tileH * 0.41);
    this.startNumText
      .setFontSize(isCompact ? '15px' : '19px')
      .setPosition(0, -this.tileH * 0.16);
    this.startDenText
      .setFontSize(isCompact ? '15px' : '19px')
      .setPosition(0, this.tileH * 0.19);
    this.startBarGfx.clear();
    this.startBarGfx.lineStyle(2.5, 0xfbbf24, 0.95);
    this.startBarGfx.lineBetween(-this.tileW * 0.34, 2, this.tileW * 0.34, 2);

    // Position Rail Slots & Operator Symbols
    for (let i = 0; i < this.slots.length; i++) {
      const sx = startX + (i + 1) * (this.tileW + gap);
      const s = this.slots[i];
      s.x = sx;
      s.y = this.railY;
      s.w = this.tileW;
      s.h = this.tileH;
      s.label.setPosition(sx, this.railY);

      if (this.operatorTexts[i]) {
        this.operatorTexts[i].setPosition(sx - (this.tileW + gap) / 2, this.railY);
      }
    }

    // Position Target Terminal & '=' operator
    const targetX = startX + (this.slots.length + 1) * (this.tileW + gap);
    const targetW = Math.max(this.tileW + 10, isCompact ? 124 : 168);
    const targetH = this.tileH + 16;
    this.targetContainer.setPosition(targetX, this.railY);

    if (this.operatorTexts[this.slots.length]) {
      this.operatorTexts[this.slots.length].setPosition(
        targetX - (this.tileW + gap) / 2,
        this.railY
      );
    }

    this.targetBgGfx.clear();
    this.targetBgGfx.fillStyle(0x0a1c34, 0.96);
    this.targetBgGfx.fillRoundedRect(-targetW / 2, -targetH / 2, targetW, targetH, 10);
    this.targetBgGfx.lineStyle(2, 0x38bdf8, 0.9);
    this.targetBgGfx.strokeRoundedRect(-targetW / 2, -targetH / 2, targetW, targetH, 10);
    this.targetBgGfx.lineStyle(1, 0x1e3a5f, 0.9);
    this.targetBgGfx.lineBetween(-targetW / 2 + 12, 2, targetW / 2 - 12, 2);

    this.targetHeaderText.setPosition(0, -targetH * 0.36);
    this.targetUnitText
      .setFontSize(isCompact ? '16px' : '21px')
      .setPosition(0, -targetH * 0.14);
    this.liveOutputLabel.setPosition(0, targetH * 0.12);
    this.liveOutputValue
      .setFontSize(isCompact ? '11px' : '13px')
      .setPosition(0, targetH * 0.32);

    this.drawSlotHighlights(-999, -999);

    // 4) Action Bar & Hint Banner
    const railBottom = this.railY + this.tileH / 2;
    const trayTop = this.trayY - this.tileH / 2 - (h < 450 ? 2 : 14);
    const actionY = Math.round((railBottom + trayTop) / 2);
    this.actionBarContainer.setPosition(w / 2, actionY);
    this.actionBarContainer.setScale(h < 450 ? 0.84 : 1);
    this.hintBtn.setPosition(-72, 0);
    this.clearBtn.setPosition(72, 0);

    this.hintBannerContainer.setPosition(w / 2, actionY - (isCompact ? 28 : 40));

    // 5) Toolbox Tray Backdrop
    const showTrayLbl = h >= 450 && !this.contractCompletedThisRun;
    const trayH = this.tileH + (showTrayLbl ? 50 : 20);
    const trayW = Math.min(w - 32, Math.max(460, this.tiles.length * (this.tileW + 22) + 48));
    this.trayGfx.clear();
    this.trayGfx.fillStyle(0x081529, 0.88);
    this.trayGfx.fillRoundedRect(
      w / 2 - trayW / 2,
      this.trayY - trayH / 2 + (showTrayLbl ? 6 : 12),
      trayW,
      trayH,
      12
    );
    this.trayGfx.lineStyle(1.5, 0x1e3a5f, 0.95);
    this.trayGfx.strokeRoundedRect(
      w / 2 - trayW / 2,
      this.trayY - trayH / 2 + (showTrayLbl ? 6 : 12),
      trayW,
      trayH,
      12
    );
    this.trayLabel.setVisible(showTrayLbl).setPosition(w / 2, this.trayY - trayH / 2 + 18);

    // 6) Resize & Position all Conversion Tiles
    this.positionTiles(false);
    this.updateTileFeedbackStyles();
    this.drawCancellationSlashes(false);

    // 7) Completion Overlay
    const cpW = Math.min(w - 36, 460);
    const cpH = 190;
    this.completePanel.setPosition(w / 2, this.trayY - 12);
    this.completeBg.clear();
    this.completeBg.fillStyle(0x071a18, 0.96);
    this.completeBg.fillRoundedRect(-cpW / 2, -cpH / 2, cpW, cpH, 14);
    this.completeBg.lineStyle(2.5, 0x22c55e, 1);
    this.completeBg.strokeRoundedRect(-cpW / 2, -cpH / 2, cpW, cpH, 14);

    // 8) Title Overlay
    this.titleContainer.setPosition(w / 2, h / 2);
    const cardW = Math.min(w - 32, 740);
    const cardH = Math.min(h - 32, 340);
    this.titleBg.clear();
    this.titleBg.fillStyle(0x050e1c, 0.82);
    this.titleBg.fillRect(-w / 2, -h / 2, w, h);
    this.titleBg.fillStyle(0x0a1930, 0.96);
    this.titleBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
    this.titleBg.lineStyle(2, 0x38bdf8, 0.9);
    this.titleBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);

    const stepsTxt = this.titleContainer.getByName('steps') as Phaser.GameObjects.Text | null;
    if (stepsTxt) stepsTxt.setWordWrapWidth(cardW - 48);
    const subTxt = this.titleContainer.getByName('subtitle') as Phaser.GameObjects.Text | null;
    if (subTxt) subTxt.setWordWrapWidth(cardW - 48);

    if (this.drawerOpen) {
      this.rebuildContractDrawer();
    }
  }

  private positionTiles(animate: boolean): void {
    const isCompact = this.viewW < 900 || this.viewH < 520;
    const trayTiles = this.tiles.filter((t) => t.slotIndex === null);
    const trayGap = isCompact ? 14 : 22;
    const totalTrayW =
      trayTiles.length * this.tileW + Math.max(0, trayTiles.length - 1) * trayGap;
    const trayStartX = (this.viewW - totalTrayW) / 2 + this.tileW / 2;

    const plateScaleX = this.tileW / METAL_PLATE_BODY.w;
    const plateScaleY = this.tileH / METAL_PLATE_BODY.h;

    for (const tile of this.tiles) {
      const tv = this.tileVisuals.get(tile.id);
      if (!tv) continue;

      // Resize tile internals
      tv.plate.setScale(plateScaleX, plateScaleY);
      tv.container.setSize(this.tileW, this.tileH);
      tv.tagPip.setPosition(0, -this.tileH / 2 + 8);
      tv.numText
        .setFontSize(isCompact ? '14px' : '17px')
        .setPosition(0, -this.tileH * 0.18);
      tv.denText
        .setFontSize(isCompact ? '14px' : '17px')
        .setPosition(0, this.tileH * 0.16);
      tv.barGfx.clear();
      tv.barGfx.lineStyle(2, 0x38bdf8, 0.9);
      tv.barGfx.lineBetween(-this.tileW * 0.34, -1, this.tileW * 0.34, -1);

      tv.flipBtn.setPosition(0, this.tileH / 2 - 14);
      tv.removeBtn.setPosition(this.tileW / 2 - 10, -this.tileH / 2 + 10);
      tv.mismatchPill.setPosition(0, this.tileH / 2 + 22);

      // Compute target home position
      if (tile.slotIndex !== null) {
        const slot = this.slots[tile.slotIndex];
        tv.homeX = slot ? slot.x : this.viewW / 2;
        tv.homeY = slot ? slot.y : this.railY;
        tv.container.setDepth(30);
      } else {
        const trayIdx = trayTiles.indexOf(tile);
        tv.homeX = trayStartX + trayIdx * (this.tileW + trayGap);
        tv.homeY = this.trayY + 14;
        tv.container.setDepth(25);
      }

      if (!tv.isDragging) {
        if (animate) {
          this.tweens.add({
            targets: tv.container,
            x: tv.homeX,
            y: tv.homeY,
            duration: 180,
            ease: 'Back.easeOut',
          });
        } else {
          tv.container.setPosition(tv.homeX, tv.homeY);
        }
      }
    }
  }

  private snapTileVisualToHome(tv: TileVisual): void {
    this.tweens.add({
      targets: tv.container,
      x: tv.homeX,
      y: tv.homeY,
      duration: 160,
      ease: 'Back.easeOut',
    });
  }

  private updateHudTexts(): void {
    this.contractCodeText.setText(this.contract.code);
    this.contractTitleText.setText(this.contract.title);
    this.contractBriefText.setText(this.contract.brief);
    this.progressPillText.setText(`CONTRACT ${this.contractIndex + 1} / ${CONTRACTS.length}`);
    this.scoreText.setText(`SCORE ${this.progress.totalScore}`);
    this.hintBtnLabel.setText(`HINT (${this.hintsRemaining})`);

    if (this.progress.perksUnlocked.extraHintCharge) {
      this.perkBadgeText.setText('PERK: +1 HINT CHARGE');
    } else if (this.progress.perksUnlocked.autoOrientPreview) {
      this.perkBadgeText.setText('PERK: SPECIALIST RANK');
    } else {
      this.perkBadgeText.setText('');
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      loadContract: (idx: number) => {
        if (this.screen === 'title') this.startGame();
        this.loadContract(idx, false);
      },
      solveCurrentForDebug: () => {
        if (this.screen === 'title') this.startGame();
        // Place all non-distractor tiles in order and orient them cleanly
        const needed = this.tiles.filter((t) => !t.distractor);
        for (const t of this.tiles) t.slotIndex = null;
        needed.forEach((tile, idx) => {
          tile.slotIndex = idx;
          // Try current orientation; if mismatch, flip
          const evalNow = evaluateChain(this.contract, this.tiles);
          if (evalNow.mismatches.some((m) => m.slotIndex === idx)) {
            tile.flipped = !tile.flipped;
          }
          const tv = this.tileVisuals.get(tile.id);
          if (tv) {
            tv.numText.setText(formatTermText(getEffectiveNum(tile)));
            tv.denText.setText(formatTermText(getEffectiveDen(tile)));
          }
        });
        this.reEvaluateChain(true);
        this.positionTiles(false);
        this.updateHudTexts();
        this.updateWindowState();
      },
    };
  }

  private buildStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.progress.totalScore,
      lives: this.hintsRemaining,
      contractIndex: this.contractIndex,
      contractCode: this.contract.code,
      completedCount: this.progress.completedIds.length,
      totalContracts: CONTRACTS.length,
      placedCount: this.evaluation?.placed.length ?? 0,
      cancellationCount: this.evaluation?.cancellations.length ?? 0,
      mismatchCount: this.evaluation?.mismatches.length ?? 0,
      isComplete: this.evaluation?.isComplete ?? false,
      moves: this.moves,
      hintsRemaining: this.hintsRemaining,
      player: { x: Math.round(this.viewW / 2), y: Math.round(this.railY) },
    };
  }

  private updateWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }
}
