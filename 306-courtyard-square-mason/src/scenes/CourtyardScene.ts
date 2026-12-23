import Phaser from 'phaser';
import { CornerOption, LevelConfig, PuzzlePhase } from '../types';
import { LEVELS, formatNumber, formatSignedTerm, getLevelMath } from '../levels';
import { audio } from '../audio';

// Opaque body-to-canvas ratios from asset_add_asset metadata so stone tiles join flush edge-to-edge
const X2_OPAQUE_RATIO = 384 / 512;
const STRIP_W_RATIO = 179 / 256;
const STRIP_H_RATIO = 383 / 512;
const UNIT_OPAQUE_RATIO = 248 / 256;

interface LayoutMetrics {
  width: number;
  height: number;
  isPortrait: boolean;
  xSlabSize: number;
  unitSize: number;
  x2CenterX: number;
  x2CenterY: number;
  rightSlotX: number;
  rightSlotY: number;
  bottomSlotX: number;
  bottomSlotY: number;
  cornerCenterX: number;
  cornerCenterY: number;
  scaleX: number;
  scaleY: number;
  scaleWidth: number;
  quarryX: number;
  quarryY: number;
  quarryW: number;
  quarryH: number;
}

interface HalfStripPiece {
  id: 'A' | 'B';
  container: Phaser.GameObjects.Container;
  homeX: number;
  homeY: number;
  placedSlot: 'right' | 'bottom' | null;
  dragStartX: number;
  dragStartY: number;
  wasDragged: boolean;
}

interface QuarryOptionPiece {
  option: CornerOption;
  container: Phaser.GameObjects.Container;
  homeX: number;
  homeY: number;
  dragStartX: number;
  dragStartY: number;
  wasDragged: boolean;
  locked: boolean;
}

export interface SceneHooks {
  onReady: () => void;
  onPhaseChange: (levelIdx: number, phase: PuzzlePhase) => void;
  onLevelComplete: (levelIdx: number, mistakes: number) => void;
  onMistake: (message: string) => void;
}

export class CourtyardScene extends Phaser.Scene {
  private hooks: SceneHooks;
  private levelIndex = 0;
  private phase: PuzzlePhase = 'split';
  private mistakes = 0;
  private isPlaying = false;
  private isTransitioning = false;

  private bgImage!: Phaser.GameObjects.Image;
  private sunMotes: Array<{ sprite: Phaser.GameObjects.Arc; vx: number; vy: number; baseAlpha: number; phase: number }> = [];
  private boardLayer!: Phaser.GameObjects.Container;
  private scaleLayer!: Phaser.GameObjects.Container;
  private quarryLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;

  private layout!: LayoutMetrics;
  private unsplitBlock: Phaser.GameObjects.Container | null = null;
  private chiselBadge: Phaser.GameObjects.Container | null = null;
  private rightSlotGuide: Phaser.GameObjects.Container | null = null;
  private bottomSlotGuide: Phaser.GameObjects.Container | null = null;
  private cornerGuide: Phaser.GameObjects.Container | null = null;
  private halfPieces: HalfStripPiece[] = [];
  private quarryPieces: QuarryOptionPiece[] = [];
  private completedCorner: Phaser.GameObjects.Container | null = null;
  private completionGlow: Phaser.GameObjects.Graphics | null = null;
  private bracketGraphics: Phaser.GameObjects.Graphics | null = null;
  private bracketLabels: Phaser.GameObjects.Text[] = [];

  // Balance scale parts
  private scaleBeamContainer: Phaser.GameObjects.Container | null = null;
  private leftPanContainer: Phaser.GameObjects.Container | null = null;
  private rightPanContainer: Phaser.GameObjects.Container | null = null;
  private leftPanText: Phaser.GameObjects.Text | null = null;
  private rightPanText: Phaser.GameObjects.Text | null = null;
  private rightPanBonusContainer: Phaser.GameObjects.Container | null = null;
  private leftPanBonusContainer: Phaser.GameObjects.Container | null = null;
  private currentBeamAngle = 0;

  private resizeHandler: ((size: Phaser.Structs.Size) => void) | null = null;

  constructor(hooks: SceneHooks) {
    super({ key: 'CourtyardScene' });
    this.hooks = hooks;
  }

  preload(): void {
    this.load.image('courtyard_bg', 'assets/backgrounds/courtyard_bg.png');
    this.load.image('tile_x2', 'assets/sprites/tile_x2.png');
    this.load.image('tile_x_strip', 'assets/sprites/tile_x_strip.png');
    this.load.image('tile_x_strip_neg', 'assets/sprites/tile_x_strip_neg.png');
    this.load.image('tile_unit_turquoise', 'assets/sprites/tile_unit_turquoise.png');
    this.load.image('balance_pedestal', 'assets/sprites/balance_pedestal.png');
    this.load.image('mason_chisel', 'assets/sprites/mason_chisel.png');
  }

  create(): void {
    // Reset per-run flags cleanly
    this.isTransitioning = false;
    this.sunMotes = [];
    this.halfPieces = [];
    this.quarryPieces = [];
    this.bracketLabels = [];

    this.bgImage = this.add.image(0, 0, 'courtyard_bg').setOrigin(0.5);
    this.createSunMotes();

    this.boardLayer = this.add.container(0, 0);
    this.scaleLayer = this.add.container(0, 0);
    this.quarryLayer = this.add.container(0, 0);
    this.fxLayer = this.add.container(0, 0);

    this.updateBackgroundFit(this.scale.width, this.scale.height);
    this.loadLevel(this.levelIndex, false);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.updateBackgroundFit(gameSize.width, gameSize.height);
      this.rebuildCurrentVisuals();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
    });

    this.hooks.onReady();
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    const w = this.scale.width;
    const h = this.scale.height;

    for (const m of this.sunMotes) {
      m.phase += dt * 1.4;
      m.sprite.x += m.vx * dt;
      m.sprite.y += m.vy * dt;
      m.sprite.setAlpha(m.baseAlpha * (0.55 + 0.45 * Math.sin(m.phase)));
      if (m.sprite.y < -20) m.sprite.y = h + 20;
      if (m.sprite.x > w + 20) m.sprite.x = -20;
      if (m.sprite.x < -20) m.sprite.x = w + 20;
    }

    if (this.chiselBadge && this.phase === 'split') {
      const bob = Math.sin(this.time.now * 0.0055) * 5;
      this.chiselBadge.y = (this.chiselBadge.getData('baseY') as number) + bob;
    }
  }

  public startPlaying(levelIdx?: number): void {
    this.isPlaying = true;
    if (typeof levelIdx === 'number') {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
    }
    this.loadLevel(this.levelIndex, true);
  }

  public getPhase(): PuzzlePhase {
    return this.phase;
  }

  public getLevelIndex(): number {
    return this.levelIndex;
  }

  public getMistakes(): number {
    return this.mistakes;
  }

  public getFocalPoint(): { x: number; y: number } {
    return this.layout
      ? { x: Math.round(this.layout.x2CenterX), y: Math.round(this.layout.x2CenterY) }
      : { x: 0, y: 0 };
  }

  public loadLevel(index: number, notify = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.phase = 'split';
    this.mistakes = 0;
    this.isTransitioning = false;
    this.rebuildCurrentVisuals();
    if (notify) {
      this.hooks.onPhaseChange(this.levelIndex, this.phase);
    }
  }

  public resetLevel(): void {
    this.loadLevel(this.levelIndex, true);
  }

  /** Deterministic helper for keyboard / automated test progression */
  public performNextStep(): void {
    if (!this.isPlaying || this.isTransitioning) return;
    if (this.phase === 'split') {
      this.triggerSplit();
    } else if (this.phase === 'place_halves') {
      const next = this.halfPieces.find((p) => p.placedSlot === null);
      if (next) {
        const slot = this.halfPieces.some((p) => p.placedSlot === 'right') ? 'bottom' : 'right';
        this.snapHalfToSlot(next, slot);
      }
    } else if (this.phase === 'place_corner') {
      const correct = this.quarryPieces.find((q) => q.option.isCorrect && !q.locked);
      if (correct) {
        this.attemptCornerDrop(correct);
      }
    }
  }

  private createSunMotes(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < 20; i++) {
      const radius = Phaser.Math.FloatBetween(1.8, 4.2);
      const mote = this.add.circle(
        Phaser.Math.Between(0, w),
        Phaser.Math.Between(0, h),
        radius,
        0xfff2c2,
        0.35,
      );
      mote.setDepth(2);
      this.sunMotes.push({
        sprite: mote,
        vx: Phaser.Math.FloatBetween(-6, 10),
        vy: Phaser.Math.FloatBetween(-14, -5),
        baseAlpha: Phaser.Math.FloatBetween(0.18, 0.45),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  private updateBackgroundFit(w: number, h: number): void {
    if (!this.bgImage) return;
    this.bgImage.setPosition(w / 2, h / 2);
    const scaleX = w / this.bgImage.width;
    const scaleY = h / this.bgImage.height;
    const scale = Math.max(scaleX, scaleY);
    this.bgImage.setScale(scale);
  }

  private computeLayout(level: LevelConfig): LayoutMetrics {
    const w = this.scale.width;
    const h = this.scale.height;
    const isPortrait = w < h * 1.02;
    const absHalfB = Math.abs(level.b) / 2;

    const topSafe = h < 460 ? 94 : 120;
    const bottomSafe = h < 460 ? 22 : 34;
    const availH = Math.max(200, h - topSafe - bottomSafe);

    if (!isPortrait) {
      // Landscape: Left 55% patio, Right 43% balance scale (top) + quarry (bottom)
      const leftAreaW = w * 0.56;
      const patioMaxSide = Math.min(leftAreaW - 88, availH - 72);
      // Total completed square side = xSlabSize + absHalfB * unitSize, where xSlabSize = 4.6 * unitSize
      const unitSize = Phaser.Math.Clamp(patioMaxSide / (4.6 + absHalfB), 18, 46);
      const xSlabSize = unitSize * 4.6;
      const totalSquare = xSlabSize + absHalfB * unitSize;

      const patioOriginX = Math.max(54, (leftAreaW - totalSquare) / 2 + 16);
      const patioOriginY = topSafe + Math.max(28, (availH - totalSquare) / 2 + 8);

      const x2CenterX = patioOriginX + xSlabSize / 2;
      const x2CenterY = patioOriginY + xSlabSize / 2;
      const halfThick = absHalfB * unitSize;

      const rightColX = w * 0.765;
      const rightColW = Math.min(w * 0.40, 440);
      const scaleY = topSafe + availH * 0.25;
      const quarryY = topSafe + availH * 0.72;
      const quarryH = Math.min(availH * 0.48, 260);

      return {
        width: w,
        height: h,
        isPortrait: false,
        xSlabSize,
        unitSize,
        x2CenterX,
        x2CenterY,
        rightSlotX: patioOriginX + xSlabSize + halfThick / 2,
        rightSlotY: x2CenterY,
        bottomSlotX: x2CenterX,
        bottomSlotY: patioOriginY + xSlabSize + halfThick / 2,
        cornerCenterX: patioOriginX + xSlabSize + halfThick / 2,
        cornerCenterY: patioOriginY + xSlabSize + halfThick / 2,
        scaleX: rightColX,
        scaleY,
        scaleWidth: Math.min(rightColW * 0.78, 280),
        quarryX: rightColX,
        quarryY,
        quarryW: rightColW,
        quarryH,
      };
    }

    // Portrait layout: Patio on upper half, Balance Scale + Quarry stacked below
    const patioMaxSide = Math.min(w - 64, availH * 0.48);
    const unitSize = Phaser.Math.Clamp(patioMaxSide / (4.6 + absHalfB), 14, 34);
    const xSlabSize = unitSize * 4.6;
    const totalSquare = xSlabSize + absHalfB * unitSize;

    const patioOriginX = (w - totalSquare) / 2;
    const patioOriginY = topSafe + 22;
    const x2CenterX = patioOriginX + xSlabSize / 2;
    const x2CenterY = patioOriginY + xSlabSize / 2;
    const halfThick = absHalfB * unitSize;

    const lowerStartY = patioOriginY + totalSquare + 26;
    const lowerH = Math.max(150, h - bottomSafe - lowerStartY);

    return {
      width: w,
      height: h,
      isPortrait: true,
      xSlabSize,
      unitSize,
      x2CenterX,
      x2CenterY,
      rightSlotX: patioOriginX + xSlabSize + halfThick / 2,
      rightSlotY: x2CenterY,
      bottomSlotX: x2CenterX,
      bottomSlotY: patioOriginY + xSlabSize + halfThick / 2,
      cornerCenterX: patioOriginX + xSlabSize + halfThick / 2,
      cornerCenterY: patioOriginY + xSlabSize + halfThick / 2,
      scaleX: w * 0.5,
      scaleY: lowerStartY + lowerH * 0.28,
      scaleWidth: Math.min(w * 0.68, 240),
      quarryX: w * 0.5,
      quarryY: lowerStartY + lowerH * 0.74,
      quarryW: Math.min(w - 28, 360),
      quarryH: Math.min(lowerH * 0.46, 170),
    };
  }

  private clearAllLayers(): void {
    this.tweens.killAll();
    this.boardLayer.removeAll(true);
    this.scaleLayer.removeAll(true);
    this.quarryLayer.removeAll(true);
    this.fxLayer.removeAll(true);

    this.unsplitBlock = null;
    this.chiselBadge = null;
    this.rightSlotGuide = null;
    this.bottomSlotGuide = null;
    this.cornerGuide = null;
    this.halfPieces = [];
    this.quarryPieces = [];
    this.completedCorner = null;
    this.completionGlow = null;
    this.bracketGraphics = null;
    this.bracketLabels = [];
    this.scaleBeamContainer = null;
    this.leftPanContainer = null;
    this.rightPanContainer = null;
    this.leftPanText = null;
    this.rightPanText = null;
    this.leftPanBonusContainer = null;
    this.rightPanBonusContainer = null;
  }

  private rebuildCurrentVisuals(): void {
    const placedA = this.halfPieces.find((p) => p.id === 'A')?.placedSlot ?? null;
    const placedB = this.halfPieces.find((p) => p.id === 'B')?.placedSlot ?? null;

    this.clearAllLayers();
    const level = LEVELS[this.levelIndex];
    this.layout = this.computeLayout(level);

    this.buildPatioFoundation(level);
    this.buildX2Slab();
    this.buildBalanceScale(level);

    if (this.phase === 'split') {
      this.buildUnsplitBxBlock(level);
      this.buildQuarryPanel(level, false);
    } else if (this.phase === 'place_halves') {
      this.buildSlotGuides(level);
      this.buildSplitHalves(level, placedA, placedB);
      this.buildQuarryPanel(level, false);
    } else if (this.phase === 'place_corner') {
      this.buildSlotGuides(level);
      this.buildSplitHalves(level, 'right', 'bottom');
      this.buildCornerTargetGuide(level);
      this.buildQuarryPanel(level, true);
    } else {
      this.buildSplitHalves(level, 'right', 'bottom');
      this.buildCompletedCorner(level, false);
      this.buildQuarryPanel(level, false);
      this.showCompletionGlow(level, false);
      this.updateScaleForCompletion(level, false);
    }
  }

  private buildPatioFoundation(level: LevelConfig): void {
    const L = this.layout;
    const absHalfB = Math.abs(level.b) / 2;
    const totalSide = L.xSlabSize + absHalfB * L.unitSize;
    const left = L.x2CenterX - L.xSlabSize / 2;
    const top = L.x2CenterY - L.xSlabSize / 2;

    // Warm recessed limestone mat framing the square patio area
    const pad = 22;
    const mat = this.add.graphics();
    mat.fillStyle(0x4b351e, 0.16);
    mat.fillRoundedRect(left - pad + 4, top - pad + 6, totalSide + pad * 2, totalSide + pad * 2, 16);
    mat.fillStyle(0xf4ead5, 0.82);
    mat.fillRoundedRect(left - pad, top - pad, totalSide + pad * 2, totalSide + pad * 2, 16);
    mat.lineStyle(2.5, 0xc4a272, 0.9);
    mat.strokeRoundedRect(left - pad, top - pad, totalSide + pad * 2, totalSide + pad * 2, 16);
    this.boardLayer.add(mat);

    // Subtle square blueprint outline
    const guide = this.add.graphics();
    guide.lineStyle(1.5, 0xb58e5a, 0.45);
    guide.strokeRect(left, top, totalSide, totalSide);
    this.boardLayer.add(guide);

    // Top and left 'x' dimension labels along the x^2 slab
    const xTopLabel = this.add
      .text(L.x2CenterX, top - 13, 'x', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#8f3818',
      })
      .setOrigin(0.5);
    const xLeftLabel = this.add
      .text(left - 13, L.x2CenterY, 'x', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#8f3818',
      })
      .setOrigin(0.5);
    this.boardLayer.add([xTopLabel, xLeftLabel]);
  }

  private buildX2Slab(): void {
    const L = this.layout;
    const container = this.add.container(L.x2CenterX, L.x2CenterY);

    // Soft drop shadow
    const shadow = this.add.rectangle(4, 5, L.xSlabSize, L.xSlabSize, 0x3b2210, 0.25);
    const sprite = this.add.image(0, 0, 'tile_x2');
    sprite.setDisplaySize(L.xSlabSize / X2_OPAQUE_RATIO, L.xSlabSize / X2_OPAQUE_RATIO);

    const label = this.add
      .text(0, 0, 'x²', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${Math.round(L.xSlabSize * 0.28)}px`,
        fontStyle: 'bold',
        color: '#fff6e8',
        stroke: '#6c240d',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    container.add([shadow, sprite, label]);
    this.boardLayer.add(container);
  }

  private createStripGroupContainer(
    count: number,
    isNegative: boolean,
    labelStr: string,
  ): Phaser.GameObjects.Container {
    const L = this.layout;
    const totalW = count * L.unitSize;
    const totalH = L.xSlabSize;
    const container = this.add.container(0, 0);

    const shadow = this.add.rectangle(3, 4, totalW, totalH, 0x382412, 0.22);
    container.add(shadow);

    const texKey = isNegative ? 'tile_x_strip_neg' : 'tile_x_strip';
    for (let i = 0; i < count; i++) {
      const sx = -totalW / 2 + L.unitSize * (i + 0.5);
      const strip = this.add.image(sx, 0, texKey);
      strip.setDisplaySize(L.unitSize / STRIP_W_RATIO, totalH / STRIP_H_RATIO);
      container.add(strip);
    }

    const strokeColor = isNegative ? '#223344' : '#6c440a';
    const label = this.add
      .text(0, 0, labelStr, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${Math.max(16, Math.round(L.unitSize * 0.72))}px`,
        fontStyle: 'bold',
        color: '#fffaf0',
        stroke: strokeColor,
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    label.setName('stripLabel');
    container.add(label);

    return container;
  }

  private buildUnsplitBxBlock(level: LevelConfig): void {
    const L = this.layout;
    const absB = Math.abs(level.b);
    const isNeg = level.b < 0;
    const totalW = absB * L.unitSize;
    const totalH = L.xSlabSize;

    // Position slightly to the right of x^2, clamped inside left workspace
    const idealX = L.x2CenterX + L.xSlabSize / 2 + totalW / 2 + 24;
    const maxAllowedX = L.isPortrait ? L.width - totalW / 2 - 18 : L.width * 0.54 - totalW / 2;
    const blockX = Math.min(idealX, maxAllowedX);
    const blockY = L.x2CenterY;

    const labelStr = `${isNeg ? '−' : ''}${absB}x`;
    const block = this.createStripGroupContainer(absB, isNeg, labelStr);
    block.setPosition(blockX, blockY);

    // Golden dashed chisel cut line right down the center
    const cutLine = this.add.graphics();
    cutLine.lineStyle(3, 0xfff0a6, 0.95);
    const dashLen = 8;
    const gapLen = 6;
    for (let y = -totalH / 2 - 6; y < totalH / 2 + 6; y += dashLen + gapLen) {
      cutLine.beginPath();
      cutLine.moveTo(0, y);
      cutLine.lineTo(0, Math.min(y + dashLen, totalH / 2 + 6));
      cutLine.strokePath();
    }
    block.add(cutLine);

    // Interactive hit area
    const hitW = Math.max(totalW + 24, 68);
    const hitH = Math.max(totalH + 24, 68);
    block.setSize(hitW, hitH);
    block.setInteractive({ useHandCursor: true });
    block.on('pointerdown', () => {
      if (!this.isPlaying || this.phase !== 'split' || this.isTransitioning) return;
      this.triggerSplit();
    });
    block.on('pointerover', () => {
      if (this.phase === 'split') this.tweens.add({ targets: block, scale: 1.03, duration: 120 });
    });
    block.on('pointerout', () => {
      if (this.phase === 'split') this.tweens.add({ targets: block, scale: 1.0, duration: 120 });
    });

    this.boardLayer.add(block);
    this.unsplitBlock = block;

    // Floating Chisel Badge above the cut line
    const badgeY = blockY - totalH / 2 - 28;
    const badge = this.add.container(blockX, badgeY);
    badge.setData('baseY', badgeY);

    const pill = this.add.graphics();
    pill.fillStyle(0x2f2014, 0.9);
    pill.fillRoundedRect(-52, -18, 104, 36, 18);
    pill.lineStyle(2, 0xf5cc5d, 0.95);
    pill.strokeRoundedRect(-52, -18, 104, 36, 18);

    const chiselIcon = this.add.image(-28, 0, 'mason_chisel').setDisplaySize(26, 26);
    const splitText = this.add
      .text(12, 0, 'SPLIT', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fde9a7',
      })
      .setOrigin(0.5);

    badge.add([pill, chiselIcon, splitText]);
    badge.setSize(112, 44);
    badge.setInteractive({ useHandCursor: true });
    badge.on('pointerdown', () => {
      if (!this.isPlaying || this.phase !== 'split' || this.isTransitioning) return;
      this.triggerSplit();
    });

    this.boardLayer.add(badge);
    this.chiselBadge = badge;
  }

  private triggerSplit(): void {
    if (this.phase !== 'split' || this.isTransitioning || !this.unsplitBlock) return;
    this.isTransitioning = true;
    audio.playSfx('split');
    this.cameras.main.shake(90, 0.0028);

    const bx = this.unsplitBlock.x;
    const by = this.unsplitBlock.y;
    this.spawnStoneDust(bx, by, 14, 0xedd39b);

    this.unsplitBlock.destroy();
    this.unsplitBlock = null;
    if (this.chiselBadge) {
      this.chiselBadge.destroy();
      this.chiselBadge = null;
    }

    const level = LEVELS[this.levelIndex];
    this.phase = 'place_halves';
    this.buildSlotGuides(level);
    this.buildSplitHalves(level, null, null, { startX: bx, startY: by });

    this.time.delayedCall(260, () => {
      this.isTransitioning = false;
      this.hooks.onPhaseChange(this.levelIndex, this.phase);
    });
  }

  private buildSlotGuides(level: LevelConfig): void {
    const L = this.layout;
    const absHalfB = Math.abs(level.b) / 2;
    const halfThick = absHalfB * L.unitSize;
    const signStr = level.b >= 0 ? `+${absHalfB}x` : `−${absHalfB}x`;

    const makeGuide = (x: number, y: number, w: number, h: number, slot: 'right' | 'bottom') => {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(0xf5cc5d, 0.16);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
      g.lineStyle(2.5, 0xd49b46, 0.85);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);

      const txt = this.add
        .text(0, 0, signStr, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#7a5216',
        })
        .setOrigin(0.5);

      c.add([g, txt]);
      c.setSize(Math.max(w, 48), Math.max(h, 48));
      c.setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => {
        if (!this.isPlaying || this.phase !== 'place_halves') return;
        const alreadyFilled = this.halfPieces.some((p) => p.placedSlot === slot);
        if (alreadyFilled) return;
        const freePiece = this.halfPieces.find((p) => p.placedSlot === null);
        if (freePiece) {
          this.snapHalfToSlot(freePiece, slot);
        }
      });

      this.boardLayer.add(c);
      return c;
    };

    this.rightSlotGuide = makeGuide(L.rightSlotX, L.rightSlotY, halfThick, L.xSlabSize, 'right');
    this.bottomSlotGuide = makeGuide(L.bottomSlotX, L.bottomSlotY, L.xSlabSize, halfThick, 'bottom');
  }

  private buildSplitHalves(
    level: LevelConfig,
    placedA: 'right' | 'bottom' | null,
    placedB: 'right' | 'bottom' | null,
    animateFrom?: { startX: number; startY: number },
  ): void {
    const L = this.layout;
    const absHalfB = Math.abs(level.b) / 2;
    const isNeg = level.b < 0;
    const halfThick = absHalfB * L.unitSize;
    const labelStr = `${isNeg ? '−' : ''}${absHalfB}x`;

    const stagingA = {
      x: Math.min(L.rightSlotX + halfThick * 0.55 + 24, L.isPortrait ? L.width - halfThick / 2 - 14 : L.width * 0.54 - halfThick / 2),
      y: L.x2CenterY - 12,
    };
    const stagingB = {
      x: L.bottomSlotX + 18,
      y: L.bottomSlotY + halfThick * 0.55 + 20,
    };

    const specs: Array<{
      id: 'A' | 'B';
      homeX: number;
      homeY: number;
      placedSlot: 'right' | 'bottom' | null;
      initialAngle: number;
    }> = [
      { id: 'A', homeX: stagingA.x, homeY: stagingA.y, placedSlot: placedA, initialAngle: 0 },
      { id: 'B', homeX: stagingB.x, homeY: stagingB.y, placedSlot: placedB, initialAngle: 90 },
    ];

    this.halfPieces = [];
    for (const s of specs) {
      const container = this.createStripGroupContainer(absHalfB, isNeg, labelStr);
      const hitW = Math.max(halfThick + 18, 54);
      const hitH = Math.max(L.xSlabSize + 10, 54);
      container.setSize(hitW, hitH);

      const piece: HalfStripPiece = {
        id: s.id,
        container,
        homeX: s.homeX,
        homeY: s.homeY,
        placedSlot: s.placedSlot,
        dragStartX: 0,
        dragStartY: 0,
        wasDragged: false,
      };

      if (s.placedSlot === 'right') {
        container.setPosition(L.rightSlotX, L.rightSlotY);
        container.setAngle(0);
      } else if (s.placedSlot === 'bottom') {
        container.setPosition(L.bottomSlotX, L.bottomSlotY);
        container.setAngle(90);
        const lbl = container.getByName('stripLabel') as Phaser.GameObjects.Text | null;
        if (lbl) lbl.setAngle(-90);
      } else {
        if (animateFrom) {
          container.setPosition(animateFrom.startX, animateFrom.startY);
          container.setAngle(0);
          this.tweens.add({
            targets: container,
            x: s.homeX,
            y: s.homeY,
            angle: s.initialAngle,
            duration: 280,
            ease: 'Back.easeOut',
            onUpdate: () => {
              const lbl = container.getByName('stripLabel') as Phaser.GameObjects.Text | null;
              if (lbl) lbl.setAngle(-container.angle);
            },
          });
        } else {
          container.setPosition(s.homeX, s.homeY);
          container.setAngle(s.initialAngle);
          const lbl = container.getByName('stripLabel') as Phaser.GameObjects.Text | null;
          if (lbl) lbl.setAngle(-s.initialAngle);
        }

        container.setInteractive({ draggable: true, useHandCursor: true });
        this.input.setDraggable(container);

        container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          if (!this.isPlaying || this.phase !== 'place_halves' || piece.placedSlot) return;
          piece.dragStartX = pointer.x;
          piece.dragStartY = pointer.y;
          piece.wasDragged = false;
          this.boardLayer.bringToTop(container);
        });

        container.on('drag', (pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
          if (!this.isPlaying || this.phase !== 'place_halves' || piece.placedSlot) return;
          if (Phaser.Math.Distance.Between(piece.dragStartX, piece.dragStartY, pointer.x, pointer.y) > 8) {
            piece.wasDragged = true;
          }
          container.setPosition(dragX, dragY);
          const distR = Phaser.Math.Distance.Between(dragX, dragY, L.rightSlotX, L.rightSlotY);
          const distB = Phaser.Math.Distance.Between(dragX, dragY, L.bottomSlotX, L.bottomSlotY);
          const targetAngle = distB < distR ? 90 : 0;
          container.setAngle(Phaser.Math.Linear(container.angle, targetAngle, 0.25));
          const lbl = container.getByName('stripLabel') as Phaser.GameObjects.Text | null;
          if (lbl) lbl.setAngle(-container.angle);
        });

        container.on('pointerup', () => {
          if (!this.isPlaying || this.phase !== 'place_halves' || piece.placedSlot) return;
          if (!piece.wasDragged) {
            const rightTaken = this.halfPieces.some((p) => p.placedSlot === 'right');
            const bottomTaken = this.halfPieces.some((p) => p.placedSlot === 'bottom');
            const preferred: 'right' | 'bottom' =
              s.id === 'A' ? (!rightTaken ? 'right' : 'bottom') : !bottomTaken ? 'bottom' : 'right';
            this.snapHalfToSlot(piece, preferred);
            return;
          }

          const distR = Phaser.Math.Distance.Between(container.x, container.y, L.rightSlotX, L.rightSlotY);
          const distB = Phaser.Math.Distance.Between(container.x, container.y, L.bottomSlotX, L.bottomSlotY);
          const snapRadius = Math.max(L.xSlabSize * 0.65, 85);
          const rightFree = !this.halfPieces.some((p) => p.placedSlot === 'right');
          const bottomFree = !this.halfPieces.some((p) => p.placedSlot === 'bottom');

          if (distR <= distB && distR < snapRadius && rightFree) {
            this.snapHalfToSlot(piece, 'right');
          } else if (distB < snapRadius && bottomFree) {
            this.snapHalfToSlot(piece, 'bottom');
          } else if (distR < snapRadius && rightFree) {
            this.snapHalfToSlot(piece, 'right');
          } else {
            this.tweens.add({
              targets: container,
              x: piece.homeX,
              y: piece.homeY,
              angle: s.initialAngle,
              duration: 200,
              ease: 'Cubic.easeOut',
              onUpdate: () => {
                const lbl = container.getByName('stripLabel') as Phaser.GameObjects.Text | null;
                if (lbl) lbl.setAngle(-container.angle);
              },
            });
          }
        });
      }

      this.boardLayer.add(container);
      this.halfPieces.push(piece);
    }

    // Add edge dimension labels for already placed halves
    if (placedA === 'right' || placedB === 'right') {
      this.addHalfEdgeLabel(level, 'right');
    }
    if (placedA === 'bottom' || placedB === 'bottom') {
      this.addHalfEdgeLabel(level, 'bottom');
    }
  }

  private addHalfEdgeLabel(level: LevelConfig, slot: 'right' | 'bottom'): void {
    const L = this.layout;
    const m = getLevelMath(level);
    const labelText = `${m.bSign}${m.absHalfB}`;
    const color = level.b >= 0 ? '#8f5d11' : '#355068';
    const top = L.x2CenterY - L.xSlabSize / 2;
    const left = L.x2CenterX - L.xSlabSize / 2;

    const lbl =
      slot === 'right'
        ? this.add.text(L.rightSlotX, top - 13, labelText, {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: '17px',
            fontStyle: 'bold',
            color,
          })
        : this.add.text(left - 15, L.bottomSlotY, labelText, {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: '17px',
            fontStyle: 'bold',
            color,
          });
    lbl.setOrigin(0.5);
    this.boardLayer.add(lbl);
  }

  private snapHalfToSlot(piece: HalfStripPiece, slot: 'right' | 'bottom'): void {
    const L = this.layout;
    piece.placedSlot = slot;
    piece.container.disableInteractive();

    const targetX = slot === 'right' ? L.rightSlotX : L.bottomSlotX;
    const targetY = slot === 'right' ? L.rightSlotY : L.bottomSlotY;
    const targetAngle = slot === 'right' ? 0 : 90;

    if (slot === 'right' && this.rightSlotGuide) {
      this.rightSlotGuide.setVisible(false);
    }
    if (slot === 'bottom' && this.bottomSlotGuide) {
      this.bottomSlotGuide.setVisible(false);
    }

    audio.playSfx('place');
    this.tweens.add({
      targets: piece.container,
      x: targetX,
      y: targetY,
      angle: targetAngle,
      duration: 220,
      ease: 'Back.easeOut',
      onUpdate: () => {
        const lbl = piece.container.getByName('stripLabel') as Phaser.GameObjects.Text | null;
        if (lbl) lbl.setAngle(-piece.container.angle);
      },
      onComplete: () => {
        const level = LEVELS[this.levelIndex];
        this.spawnStoneDust(targetX, targetY, 10, 0xead4a2);
        this.addHalfEdgeLabel(level, slot);

        const allPlaced = this.halfPieces.every((p) => p.placedSlot !== null);
        if (allPlaced && this.phase === 'place_halves') {
          this.phase = 'place_corner';
          this.buildCornerTargetGuide(level);
          this.buildQuarryPanel(level, true);
          this.hooks.onPhaseChange(this.levelIndex, this.phase);
        }
      },
    });
  }

  private buildCornerTargetGuide(level: LevelConfig): void {
    if (this.cornerGuide) {
      this.cornerGuide.destroy();
      this.cornerGuide = null;
    }
    const L = this.layout;
    const absHalfB = Math.abs(level.b) / 2;
    const side = absHalfB * L.unitSize;

    const c = this.add.container(L.cornerCenterX, L.cornerCenterY);
    const g = this.add.graphics();
    g.fillStyle(0x168f99, 0.14);
    g.fillRoundedRect(-side / 2, -side / 2, side, side, 6);
    g.lineStyle(3, 0x168f99, 0.9);
    g.strokeRoundedRect(-side / 2, -side / 2, side, side, 6);

    const qMark = this.add
      .text(0, 0, `${absHalfB}×${absHalfB}\n?`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${Math.max(14, Math.round(side * 0.26))}px`,
        fontStyle: 'bold',
        color: '#0e6b73',
        align: 'center',
      })
      .setOrigin(0.5);

    c.add([g, qMark]);
    this.boardLayer.add(c);
    this.cornerGuide = c;

    this.tweens.add({
      targets: c,
      alpha: 0.62,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private buildQuarryPanel(level: LevelConfig, interactive: boolean): void {
    this.quarryLayer.removeAll(true);
    this.quarryPieces = [];
    const L = this.layout;

    // Mediterranean stone quarry tray background
    const tray = this.add.graphics();
    tray.fillStyle(0x3e2a16, 0.22);
    tray.fillRoundedRect(L.quarryX - L.quarryW / 2 + 3, L.quarryY - L.quarryH / 2 + 5, L.quarryW, L.quarryH, 16);
    tray.fillStyle(0xf8f0df, 0.92);
    tray.fillRoundedRect(L.quarryX - L.quarryW / 2, L.quarryY - L.quarryH / 2, L.quarryW, L.quarryH, 16);
    tray.lineStyle(2.5, interactive ? 0x168f99 : 0xc9a675, 0.95);
    tray.strokeRoundedRect(L.quarryX - L.quarryW / 2, L.quarryY - L.quarryH / 2, L.quarryW, L.quarryH, 16);
    this.quarryLayer.add(tray);

    const titleText = interactive
      ? 'CORNER STONE QUARRY — Pick (b/2)²'
      : this.phase === 'complete'
        ? 'SQUARE COMPLETED'
        : 'CORNER STONE QUARRY (Place halves first)';

    const header = this.add
      .text(L.quarryX, L.quarryY - L.quarryH / 2 + 17, titleText, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: L.isPortrait ? '11px' : '12px',
        fontStyle: 'bold',
        color: interactive ? '#0e6b73' : '#7a5d3e',
      })
      .setOrigin(0.5);
    this.quarryLayer.add(header);

    const cols = 2;
    const rows = 2;
    const innerTop = L.quarryY - L.quarryH / 2 + 32;
    const innerH = L.quarryH - 40;
    const cellW = (L.quarryW - 24) / cols;
    const cellH = innerH / rows;

    level.cornerOptions.forEach((opt, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = L.quarryX - L.quarryW / 2 + 12 + cellW * (col + 0.5);
      const cy = innerTop + cellH * (row + 0.5);

      const card = this.add.container(cx, cy);
      const cardW = cellW - 10;
      const cardH = cellH - 8;

      const bg = this.add.graphics();
      bg.fillStyle(interactive ? 0xffffff : 0xefe5d2, interactive ? 0.85 : 0.6);
      bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      bg.lineStyle(1.8, interactive ? 0x73b7bd : 0xd3be9c, 0.9);
      bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      card.add(bg);

      // Mini turquoise tile cluster preview
      const maxGridW = cardW * 0.48;
      const maxGridH = cardH - 14;
      const tilePx = Math.min(maxGridW / opt.cols, maxGridH / opt.rows, 22);
      const gridW = tilePx * opt.cols;
      const gridH = tilePx * opt.rows;
      const gridOffsetX = -cardW * 0.2;

      for (let r = 0; r < opt.rows; r++) {
        for (let c = 0; c < opt.cols; c++) {
          const tx = gridOffsetX - gridW / 2 + tilePx * (c + 0.5);
          const ty = -gridH / 2 + tilePx * (r + 0.5);
          const tile = this.add.image(tx, ty, 'tile_unit_turquoise');
          tile.setDisplaySize(tilePx / UNIT_OPAQUE_RATIO, tilePx / UNIT_OPAQUE_RATIO);
          if (!interactive) tile.setAlpha(0.5);
          card.add(tile);
        }
      }

      // Value & dimensions readout
      const textX = cardW * 0.22;
      const valText = this.add
        .text(textX, -8, `+${opt.value}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: L.isPortrait ? '19px' : '22px',
          fontStyle: 'bold',
          color: interactive ? '#0e6b73' : '#7b6c5a',
        })
        .setOrigin(0.5);

      const dimText = this.add
        .text(textX, 13, `${opt.cols} × ${opt.rows}`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#664c35',
        })
        .setOrigin(0.5);

      card.add([valText, dimText]);
      card.setSize(Math.max(cardW, 48), Math.max(cardH, 48));

      const qp: QuarryOptionPiece = {
        option: opt,
        container: card,
        homeX: cx,
        homeY: cy,
        dragStartX: 0,
        dragStartY: 0,
        wasDragged: false,
        locked: false,
      };

      if (interactive) {
        card.setInteractive({ draggable: true, useHandCursor: true });
        this.input.setDraggable(card);

        card.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          if (!this.isPlaying || this.phase !== 'place_corner' || qp.locked) return;
          qp.dragStartX = pointer.x;
          qp.dragStartY = pointer.y;
          qp.wasDragged = false;
          this.quarryLayer.bringToTop(card);
        });

        card.on('drag', (pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
          if (!this.isPlaying || this.phase !== 'place_corner' || qp.locked) return;
          if (Phaser.Math.Distance.Between(qp.dragStartX, qp.dragStartY, pointer.x, pointer.y) > 8) {
            qp.wasDragged = true;
          }
          card.setPosition(dragX, dragY);
        });

        card.on('pointerup', () => {
          if (!this.isPlaying || this.phase !== 'place_corner' || qp.locked) return;
          if (!qp.wasDragged) {
            this.attemptCornerDrop(qp);
            return;
          }
          const dist = Phaser.Math.Distance.Between(card.x, card.y, L.cornerCenterX, L.cornerCenterY);
          if (dist < Math.max(L.xSlabSize * 0.75, 110)) {
            this.attemptCornerDrop(qp);
          } else {
            this.tweens.add({
              targets: card,
              x: qp.homeX,
              y: qp.homeY,
              duration: 180,
              ease: 'Cubic.easeOut',
            });
          }
        });
      }

      this.quarryLayer.add(card);
      this.quarryPieces.push(qp);
    });
  }

  private attemptCornerDrop(qp: QuarryOptionPiece): void {
    if (this.phase !== 'place_corner' || this.isTransitioning || qp.locked) return;
    const L = this.layout;
    const level = LEVELS[this.levelIndex];
    const m = getLevelMath(level);

    qp.locked = true;
    this.isTransitioning = true;

    this.tweens.add({
      targets: qp.container,
      x: L.cornerCenterX,
      y: L.cornerCenterY,
      scale: 0.9,
      duration: 210,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        if (qp.option.isCorrect) {
          qp.container.setVisible(false);
          this.completeSquareWithCorner(level);
        } else {
          this.shatterWrongCorner(qp, m.absHalfB, m.corner);
        }
      },
    });
  }

  private shatterWrongCorner(qp: QuarryOptionPiece, needSide: number, _needTotal: number): void {
    const L = this.layout;
    this.mistakes++;
    audio.playSfx('shatter');

    // Burst sparkling turquoise ceramic shards
    for (let i = 0; i < 14; i++) {
      const size = Phaser.Math.Between(6, 13);
      const shard = this.add.rectangle(
        L.cornerCenterX + Phaser.Math.Between(-16, 16),
        L.cornerCenterY + Phaser.Math.Between(-16, 16),
        size,
        size * Phaser.Math.FloatBetween(0.6, 1.3),
        i % 3 === 0 ? 0xf5cc5d : 0x20b2be,
      );
      shard.setAngle(Phaser.Math.Between(0, 360));
      this.fxLayer.add(shard);

      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(45, 125);
      this.tweens.add({
        targets: shard,
        x: shard.x + Math.cos(angle) * dist,
        y: shard.y + Math.sin(angle) * dist + 25,
        angle: shard.angle + Phaser.Math.Between(-240, 240),
        alpha: 0,
        scale: 0.3,
        duration: 560,
        ease: 'Cubic.easeOut',
        onComplete: () => shard.destroy(),
      });
    }

    const opt = qp.option;
    const reason =
      opt.cols !== opt.rows
        ? `${opt.value} (${opt.cols}×${opt.rows}) is a rectangle, not a ${needSide}×${needSide} square!`
        : opt.value < needSide * needSide
          ? `+${opt.value} (${opt.cols}×${opt.rows}) is too small for the ${needSide}×${needSide} corner!`
          : `+${opt.value} (${opt.cols}×${opt.rows}) is too large for the ${needSide}×${needSide} corner!`;

    this.hooks.onMistake(reason);

    // Return stone gently back to the quarry
    qp.container.setAlpha(0);
    qp.container.setPosition(qp.homeX, qp.homeY);
    qp.container.setScale(0.7);
    this.tweens.add({
      targets: qp.container,
      alpha: 1,
      scale: 1,
      duration: 320,
      delay: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        qp.locked = false;
        this.isTransitioning = false;
      },
    });
  }

  private completeSquareWithCorner(level: LevelConfig): void {
    const L = this.layout;
    audio.playSfx('place');

    if (this.cornerGuide) {
      this.cornerGuide.destroy();
      this.cornerGuide = null;
    }

    this.buildCompletedCorner(level, true);
    this.spawnStoneDust(L.cornerCenterX, L.cornerCenterY, 14, 0x57d4de);

    // Launch glowing matching +(b/2)^2 turquoise stone across to the right balance pan!
    const m = getLevelMath(level);
    const flyStone = this.add.container(L.cornerCenterX, L.cornerCenterY);
    const tile = this.add.image(0, 0, 'tile_unit_turquoise').setDisplaySize(34, 34);
    const lbl = this.add
      .text(0, 0, `+${m.corner}`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#094a50',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    flyStone.add([tile, lbl]);
    this.fxLayer.add(flyStone);

    const targetPanX = L.scaleX + L.scaleWidth * 0.44;
    const targetPanY = L.scaleY + 26;

    // Slight temporary left tilt to show adding to left side first, then level smoothly
    this.tiltScaleBeam(-8, 180);

    this.tweens.add({
      targets: flyStone,
      x: targetPanX,
      y: targetPanY,
      duration: 480,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        flyStone.destroy();
        this.phase = 'complete';
        this.isTransitioning = false;
        this.updateScaleForCompletion(level, true);
        this.buildQuarryPanel(level, false);
        this.showCompletionGlow(level, true);
        audio.playSfx('complete');
        this.hooks.onPhaseChange(this.levelIndex, this.phase);
        this.hooks.onLevelComplete(this.levelIndex, this.mistakes);
      },
    });
  }

  private buildCompletedCorner(level: LevelConfig, animate: boolean): void {
    const L = this.layout;
    const absHalfB = Math.abs(level.b) / 2;
    const side = absHalfB * L.unitSize;

    const c = this.add.container(L.cornerCenterX, L.cornerCenterY);
    const shadow = this.add.rectangle(3, 4, side, side, 0x16444a, 0.25);
    c.add(shadow);

    for (let r = 0; r < absHalfB; r++) {
      for (let col = 0; col < absHalfB; col++) {
        const tx = -side / 2 + L.unitSize * (col + 0.5);
        const ty = -side / 2 + L.unitSize * (r + 0.5);
        const tile = this.add.image(tx, ty, 'tile_unit_turquoise');
        tile.setDisplaySize(L.unitSize / UNIT_OPAQUE_RATIO, L.unitSize / UNIT_OPAQUE_RATIO);
        c.add(tile);
      }
    }

    const total = absHalfB * absHalfB;
    const lbl = this.add
      .text(0, 0, `+${total}`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${Math.max(16, Math.round(side * 0.34))}px`,
        fontStyle: 'bold',
        color: '#fffdf5',
        stroke: '#094c52',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    c.add(lbl);

    if (animate) {
      c.setScale(0.6);
      this.tweens.add({
        targets: c,
        scale: 1,
        duration: 240,
        ease: 'Back.easeOut',
      });
    }

    this.boardLayer.add(c);
    this.completedCorner = c;
  }

  private showCompletionGlow(level: LevelConfig, animate: boolean): void {
    const L = this.layout;
    const m = getLevelMath(level);
    const totalSide = L.xSlabSize + m.absHalfB * L.unitSize;
    const left = L.x2CenterX - L.xSlabSize / 2;
    const top = L.x2CenterY - L.xSlabSize / 2;

    if (this.completionGlow) this.completionGlow.destroy();
    const glow = this.add.graphics();
    glow.lineStyle(12, 0xf7d165, 0.32);
    glow.strokeRoundedRect(left - 6, top - 6, totalSide + 12, totalSide + 12, 10);
    glow.lineStyle(4, 0xffe896, 0.92);
    glow.strokeRoundedRect(left - 2, top - 2, totalSide + 4, totalSide + 4, 8);
    this.boardLayer.add(glow);
    this.completionGlow = glow;

    if (animate) {
      glow.setAlpha(0);
      this.tweens.add({
        targets: glow,
        alpha: 1,
        duration: 420,
        ease: 'Sine.easeOut',
      });
      // Sunlit golden sparkle burst around the completed patio
      for (let i = 0; i < 24; i++) {
        const sx = left + Phaser.Math.FloatBetween(0, totalSide);
        const sy = top + Phaser.Math.FloatBetween(0, totalSide);
        const star = this.add.circle(sx, sy, Phaser.Math.FloatBetween(2.5, 5.5), 0xffe680, 0.95);
        this.fxLayer.add(star);
        this.tweens.add({
          targets: star,
          y: sy - Phaser.Math.FloatBetween(26, 70),
          alpha: 0,
          scale: 0.2,
          duration: Phaser.Math.Between(650, 1150),
          delay: Phaser.Math.Between(0, 260),
          ease: 'Sine.easeOut',
          onComplete: () => star.destroy(),
        });
      }
    }

    // Draw side-length bracket cleanly along the top edge of the completed square
    if (this.bracketGraphics) this.bracketGraphics.destroy();
    for (const t of this.bracketLabels) t.destroy();
    this.bracketLabels = [];

    const br = this.add.graphics();
    br.lineStyle(2.5, 0x9c6a12, 0.9);
    const topBrY = top - 28;
    br.beginPath();
    br.moveTo(left, topBrY + 5);
    br.lineTo(left, topBrY);
    br.lineTo(left + totalSide, topBrY);
    br.lineTo(left + totalSide, topBrY + 5);
    br.strokePath();
    this.boardLayer.add(br);
    this.bracketGraphics = br;

    const sideText = this.add
      .text(left + totalSide / 2, topBrY - 13, `Side = x ${m.bSign} ${m.absHalfB}   ·   Area = ${m.vertexFormEq}`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: L.isPortrait ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#6e4307',
        backgroundColor: 'rgba(255, 249, 232, 0.92)',
        padding: { x: 8, y: 2 },
      })
      .setOrigin(0.5);
    this.boardLayer.add(sideText);
    this.bracketLabels.push(sideText);
  }

  private buildBalanceScale(level: LevelConfig): void {
    const L = this.layout;
    const m = getLevelMath(level);

    // Subtle stone card behind the balance scale for high legibility
    const panelW = L.quarryW;
    const panelH = L.isPortrait ? 134 : Math.min(200, (L.height - 160) * 0.42);
    const card = this.add.graphics();
    card.fillStyle(0x3e2a16, 0.18);
    card.fillRoundedRect(L.scaleX - panelW / 2 + 3, L.scaleY - panelH / 2 + 5, panelW, panelH, 16);
    card.fillStyle(0xf8f0df, 0.9);
    card.fillRoundedRect(L.scaleX - panelW / 2, L.scaleY - panelH / 2, panelW, panelH, 16);
    card.lineStyle(2, 0xc9a675, 0.9);
    card.strokeRoundedRect(L.scaleX - panelW / 2, L.scaleY - panelH / 2, panelW, panelH, 16);
    this.scaleLayer.add(card);

    const header = this.add
      .text(L.scaleX, L.scaleY - panelH / 2 + 16, 'EQUATION BALANCE SCALE', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#7a5d3e',
      })
      .setOrigin(0.5);
    this.scaleLayer.add(header);

    // Carved limestone pedestal anchored cleanly inside the card bottom
    const pedestalH = panelH * 0.64;
    const pedestalBottomY = L.scaleY + panelH / 2 - 10;
    const pedestal = this.add.image(L.scaleX, pedestalBottomY, 'balance_pedestal').setOrigin(0.5, 1);
    const pedScale = pedestalH / 320;
    pedestal.setScale(pedScale);
    this.scaleLayer.add(pedestal);

    // Fulcrum pivot position aligned near the brass finial
    const pivotY = pedestalBottomY - pedestalH * 0.72;
    const beamHalf = L.scaleWidth * 0.44;

    const beamContainer = this.add.container(L.scaleX, pivotY);
    const beamG = this.add.graphics();
    beamG.lineStyle(6, 0x9e7122, 1);
    beamG.beginPath();
    beamG.moveTo(-beamHalf, 0);
    beamG.lineTo(beamHalf, 0);
    beamG.strokePath();
    beamG.lineStyle(2, 0xf2cf78, 0.95);
    beamG.beginPath();
    beamG.moveTo(-beamHalf + 4, -1.5);
    beamG.lineTo(beamHalf - 4, -1.5);
    beamG.strokePath();
    beamG.fillStyle(0xc89530, 1);
    beamG.fillCircle(0, 0, 7);
    beamG.fillCircle(-beamHalf, 0, 5);
    beamG.fillCircle(beamHalf, 0, 5);
    beamContainer.add(beamG);

    const makePan = (sideX: number, initialLabel: string) => {
      const pan = this.add.container(sideX, 0);
      const chainDrop = panelH * 0.28;
      const panW = Math.min(beamHalf * 1.15, 118);

      const g = this.add.graphics();
      // Hanging brass chains
      g.lineStyle(1.8, 0xa87c2a, 0.9);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-panW * 0.42, chainDrop);
      g.moveTo(0, 0);
      g.lineTo(panW * 0.42, chainDrop);
      g.strokePath();

      // Brass weighing dish
      g.fillStyle(0xc4902d, 1);
      g.fillRoundedRect(-panW / 2, chainDrop, panW, 12, 6);
      g.lineStyle(1.5, 0x7a5410, 1);
      g.strokeRoundedRect(-panW / 2, chainDrop, panW, 12, 6);

      const label = this.add
        .text(0, chainDrop + 25, initialLabel, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: L.isPortrait ? '13px' : '15px',
          fontStyle: 'bold',
          color: '#3b2511',
        })
        .setOrigin(0.5);

      const bonus = this.add.container(0, chainDrop - 12);
      pan.add([g, bonus, label]);
      return { pan, label, bonus };
    };

    const leftInit = `x² ${formatSignedTerm(level.b, 'x')}`;
    const rightInit = `${formatNumber(m.rhsInitial)}`;

    const left = makePan(-beamHalf, leftInit);
    const right = makePan(beamHalf, rightInit);

    beamContainer.add([left.pan, right.pan]);
    this.scaleLayer.add(beamContainer);

    this.scaleBeamContainer = beamContainer;
    this.leftPanContainer = left.pan;
    this.rightPanContainer = right.pan;
    this.leftPanText = left.label;
    this.rightPanText = right.label;
    this.leftPanBonusContainer = left.bonus;
    this.rightPanBonusContainer = right.bonus;
    this.currentBeamAngle = 0;
  }

  private tiltScaleBeam(targetAngleDeg: number, duration: number): void {
    if (!this.scaleBeamContainer) return;
    this.tweens.add({
      targets: this,
      currentBeamAngle: targetAngleDeg,
      duration,
      ease: 'Sine.easeOut',
      onUpdate: () => {
        if (!this.scaleBeamContainer) return;
        this.scaleBeamContainer.setAngle(this.currentBeamAngle);
        this.leftPanContainer?.setAngle(-this.currentBeamAngle);
        this.rightPanContainer?.setAngle(-this.currentBeamAngle);
      },
    });
  }

  private updateScaleForCompletion(level: LevelConfig, animate: boolean): void {
    const m = getLevelMath(level);
    if (this.leftPanText) {
      this.leftPanText.setText(`(x ${m.bSign} ${m.absHalfB})²`);
      this.leftPanText.setColor('#0e6b73');
    }
    if (this.rightPanText) {
      this.rightPanText.setText(`${formatNumber(m.rhsInitial)} + ${m.corner} = ${formatNumber(m.rhsComplete)}`);
      this.rightPanText.setColor('#0e6b73');
    }

    const addTurquoiseBadge = (container: Phaser.GameObjects.Container | null) => {
      if (!container) return;
      container.removeAll(true);
      const tile = this.add.image(-14, 0, 'tile_unit_turquoise').setDisplaySize(22, 22);
      const txt = this.add
        .text(12, 0, `+${m.corner}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#0e6b73',
        })
        .setOrigin(0.5);
      container.add([tile, txt]);
      if (animate) {
        container.setScale(0.3);
        this.tweens.add({ targets: container, scale: 1, duration: 280, ease: 'Back.easeOut' });
      }
    };

    addTurquoiseBadge(this.leftPanBonusContainer);
    addTurquoiseBadge(this.rightPanBonusContainer);
    this.tiltScaleBeam(0, animate ? 380 : 1);
  }

  private spawnStoneDust(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.circle(
        x + Phaser.Math.Between(-18, 18),
        y + Phaser.Math.Between(-18, 18),
        Phaser.Math.FloatBetween(2.5, 6),
        color,
        0.75,
      );
      this.fxLayer.add(p);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(18, 56);
      this.tweens.add({
        targets: p,
        x: p.x + Math.cos(angle) * dist,
        y: p.y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.25,
        duration: Phaser.Math.Between(300, 520),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }
}
