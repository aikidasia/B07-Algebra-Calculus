import Phaser from 'phaser';
import { bus } from '../events';
import { sound } from '../audio';
import {
  analyzeRadical,
  applySquareFactor,
  formatRadical,
  generateCrystalSpec,
  getCoreColor,
  getCoreHex,
} from '../math';
import type { AbilityId, CrystalData, GameScreen, GameSnapshot } from '../types';

interface ChamberVisual {
  index: number;
  x: number;
  y: number;
  radius: number;
  socket: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
  crystalId: number | null;
}

interface CrystalEntity {
  data: CrystalData;
  container: Phaser.GameObjects.Container;
  halo: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  isDragging: boolean;
  homeX: number;
  homeY: number;
  pulsePhase: number;
}

const CHAMBER_COUNT = 8;
const MAX_ENERGY = 300; // 3 full charges of 100
const ENERGY_COST = 100;

export class RefineryScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private vignetteGraphics!: Phaser.GameObjects.Graphics;
  private tetherGraphics!: Phaser.GameObjects.Graphics;
  private selectionGraphics!: Phaser.GameObjects.Graphics;
  private chambers: ChamberVisual[] = [];
  private crystals: Map<number, CrystalEntity> = new Map();
  private ambientMotes: { x: number; y: number; vx: number; vy: number; r: number; a: number; color: number }[] = [];
  private moteGraphics!: Phaser.GameObjects.Graphics;

  private screen: GameScreen = 'title';
  private score = 0;
  private bestScore = 0;
  private wave = 1;
  private combo = 1;
  private comboTimer = 0;
  private stability = 100;
  private surgeProgress = 0;
  private surgeActive = false;
  private surgeRemainingDrops = 0;
  private surgeDropTimer = 0;
  private stabilizedCount = 0;
  private energy = 100; // Start with 1 ready charge
  private freezeRemaining = 0;
  private shieldRemaining = 0;
  private spawnTimer = 0;
  private nextCrystalId = 1;
  private selectedCrystalId: number | null = null;
  private activeDragCrystalId: number | null = null;
  private chamberDisplaySize = 110;
  private elapsed = 0;
  private onBestScoreChanged?: (best: number) => void;

  constructor() {
    super({ key: 'RefineryScene' });
  }

  public setInitialBestScore(best: number, cb: (newBest: number) => void): void {
    this.bestScore = Math.max(0, Math.floor(best));
    this.onBestScoreChanged = cb;
    if (this.scene && this.scene.isActive()) {
      this.emitSnapshot();
    }
  }

  public preload(): void {
    this.load.image('refinery_bg', 'assets/backgrounds/refinery_lab_bg.png');
    this.load.image('hex_chamber', 'assets/sprites/hex_chamber.png');
    this.load.image('crystal_raw', 'assets/sprites/crystal_raw.png');
    this.load.image('crystal_pure', 'assets/sprites/crystal_pure.png');
    this.load.image('crystal_gold', 'assets/sprites/crystal_gold.png');
  }

  public create(): void {
    // Reset state cleanly for singleton scene restarts
    this.chambers = [];
    this.crystals.clear();
    this.selectedCrystalId = null;
    this.activeDragCrystalId = null;
    this.elapsed = 0;

    // Create tiny crisp glow particle texture once
    if (!this.textures.exists('spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 8);
      g.generateTexture('spark', 16, 16);
      g.destroy();
    }

    // Background image
    this.bg = this.add.image(0, 0, 'refinery_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle dark overlay + ambient motes layer
    this.moteGraphics = this.add.graphics().setDepth(2);
    this.ambientMotes = Array.from({ length: 28 }, () => ({
      x: Math.random() * this.scale.width,
      y: Math.random() * this.scale.height,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 14,
      r: 1.5 + Math.random() * 2.5,
      a: 0.18 + Math.random() * 0.35,
      color: Math.random() < 0.6 ? 0x38f6ff : 0xc084fc,
    }));

    // Create 8 hexagonal chambers
    for (let i = 0; i < CHAMBER_COUNT; i++) {
      const socket = this.add.image(0, 0, 'hex_chamber').setDepth(4);
      const ring = this.add.graphics().setDepth(5);
      this.chambers.push({
        index: i,
        x: 0,
        y: 0,
        radius: 50,
        socket,
        ring,
        crystalId: null,
      });
    }

    // Selection reticle & drag tether graphics
    this.selectionGraphics = this.add.graphics().setDepth(9);
    this.tetherGraphics = this.add.graphics().setDepth(18);
    this.vignetteGraphics = this.add.graphics().setDepth(25);

    // Pointer drag handlers for crystals
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    // Layout initial viewport and subscribe to resize
    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    // Event bus bindings
    bus.on('start-shift', this.handleStartShift, this);
    bus.on('restart-shift', this.handleStartShift, this);
    bus.on('apply-factor', this.handleApplyFactorEvent, this);
    bus.on('trigger-ability', this.handleTriggerAbilityEvent, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.off('pointermove', this.handlePointerMove, this);
      this.input.off('pointerup', this.handlePointerUp, this);
      bus.off('start-shift', this.handleStartShift, this);
      bus.off('restart-shift', this.handleStartShift, this);
      bus.off('apply-factor', this.handleApplyFactorEvent, this);
      bus.off('trigger-ability', this.handleTriggerAbilityEvent, this);
    });

    // Populate decorative preview crystals on Title screen
    this.setupTitleDemo();
    this.emitSnapshot();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    if (!this.bg) return;

    // Cover-scale background
    const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
    this.bg.setPosition(width / 2, height / 2).setScale(bgScale);

    // Reserve safe top & bottom zones for HUD + Extractor Dock
    const isCompact = height <= 460 || width <= 900;
    const topSafe = isCompact ? 56 : 74;
    const bottomSafe = isCompact ? 96 : 114;
    const sideSafe = isCompact ? 28 : 48;

    const availW = Math.max(240, width - sideSafe * 2);
    const availH = Math.max(160, height - topSafe - bottomSafe);

    // 2 staggered rows of 4 chambers (honeycomb layout)
    const cols = 4;
    const maxCellW = availW / (cols + 0.45);
    const maxCellH = availH / 2.15;
    const cellSize = Math.max(66, Math.min(148, Math.min(maxCellW, maxCellH)));
    this.chamberDisplaySize = cellSize;

    const spacingX = cellSize * 1.18;
    const spacingY = cellSize * 1.02;
    const staggerX = spacingX * 0.24;

    const centerX = width / 2;
    const centerY = topSafe + availH / 2;

    for (let i = 0; i < this.chambers.length; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const rowOffset = row === 0 ? -staggerX : staggerX;
      const cx = centerX + (col - 1.5) * spacingX + rowOffset;
      const cy = centerY + (row === 0 ? -spacingY * 0.5 : spacingY * 0.5);

      const ch = this.chambers[i];
      ch.x = cx;
      ch.y = cy;
      ch.radius = cellSize * 0.48;
      ch.socket.setPosition(cx, cy).setDisplaySize(cellSize, cellSize);
    }

    // Reposition active crystals to match resized chambers
    for (const entity of this.crystals.values()) {
      const ch = this.chambers[entity.data.chamberIndex];
      if (!ch) continue;
      entity.homeX = ch.x;
      entity.homeY = ch.y;
      if (!entity.isDragging) {
        entity.container.setPosition(ch.x, ch.y);
      }
      this.updateCrystalVisualSize(entity);
    }
  }

  private updateCrystalVisualSize(entity: CrystalEntity): void {
    const spriteSize = this.chamberDisplaySize * 0.72;
    entity.sprite.setDisplaySize(spriteSize, spriteSize);
    const fontSize = Math.max(14, Math.min(24, Math.round(this.chamberDisplaySize * 0.21)));
    entity.badgeText.setFontSize(fontSize);
    this.redrawCrystalBadge(entity);
  }

  private redrawCrystalBadge(entity: CrystalEntity): void {
    const { coeff, radicand, simplified, core } = entity.data;
    const label = formatRadical(coeff, radicand);
    entity.badgeText.setText(label);

    const padX = Math.max(8, Math.round(this.chamberDisplaySize * 0.1));
    const padY = 4;
    const bw = Math.max(44, entity.badgeText.width + padX * 2);
    const bh = entity.badgeText.height + padY * 2;
    const offsetY = this.chamberDisplaySize * 0.22;

    entity.badgeText.setPosition(0, offsetY);
    entity.badgeBg.clear();
    entity.badgeBg.fillStyle(0x060b14, 0.92);
    entity.badgeBg.fillRoundedRect(-bw / 2, offsetY - bh / 2, bw, bh, 8);

    const borderColor = simplified ? getCoreColor(core) : 0xc084fc;
    entity.badgeBg.lineStyle(2, borderColor, 0.95);
    entity.badgeBg.strokeRoundedRect(-bw / 2, offsetY - bh / 2, bw, bh, 8);

    entity.badgeText.setColor(simplified ? getCoreHex(core) : '#f5d0fe');
  }

  private setupTitleDemo(): void {
    this.clearAllCrystals();
    this.screen = 'title';
    // Show 3 ambient demo crystals in the background on the title screen
    this.spawnCrystalInChamber(1, 1, 72);
    this.spawnCrystalInChamber(2, 6, 2);
    this.spawnCrystalInChamber(5, 1, 48);
  }

  private clearAllCrystals(): void {
    for (const entity of this.crystals.values()) {
      entity.container.destroy();
    }
    this.crystals.clear();
    for (const ch of this.chambers) {
      ch.crystalId = null;
    }
    this.selectedCrystalId = null;
    this.activeDragCrystalId = null;
  }

  public startNewShift(): void {
    this.clearAllCrystals();
    this.screen = 'playing';
    this.score = 0;
    this.wave = 1;
    this.combo = 1;
    this.comboTimer = 0;
    this.stability = 100;
    this.surgeProgress = 0;
    this.surgeActive = false;
    this.surgeRemainingDrops = 0;
    this.surgeDropTimer = 0;
    this.stabilizedCount = 0;
    this.energy = 100; // Start with 1 ready power-up charge
    this.freezeRemaining = 0;
    this.shieldRemaining = 0;
    this.spawnTimer = 3.8;

    // Seed an inviting opening board with a guaranteed √2 pair + one √3 crystal
    const c1 = this.spawnCrystalInChamber(1, 1, 72);
    this.spawnCrystalInChamber(2, 1, 18);
    this.spawnCrystalInChamber(5, 1, 27);
    if (c1) {
      this.selectedCrystalId = c1.data.id;
    }

    bus.emit('banner-message', {
      text: 'Shift Active — Factor perfect squares & merge matching cores!',
      tone: 'info',
      durationMs: 3200,
    });
    this.emitSnapshot();
  }

  private handleStartShift(): void {
    void sound.initOnGesture();
    sound.playSfx('select');
    this.startNewShift();
  }

  private spawnCrystalInChamber(
    chamberIndex: number,
    coeff: number,
    radicand: number,
  ): CrystalEntity | null {
    const ch = this.chambers[chamberIndex];
    if (!ch || ch.crystalId !== null) return null;

    const info = analyzeRadical(coeff, radicand);
    const id = this.nextCrystalId++;
    const data: CrystalData = {
      id,
      chamberIndex,
      coeff,
      radicand,
      core: info.core,
      largestSquare: info.largestSquare,
      simplified: info.isSimplified,
      unstableAge: 0,
    };

    const container = this.add.container(ch.x, ch.y).setDepth(12);
    const halo = this.add.graphics();
    const texKey = data.simplified ? 'crystal_pure' : 'crystal_raw';
    const sprite = this.add.image(0, -4, texKey);
    const badgeBg = this.add.graphics();
    const badgeText = this.add
      .text(0, 0, formatRadical(coeff, radicand), {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#f5d0fe',
      })
      .setOrigin(0.5, 0.5);

    container.add([halo, sprite, badgeBg, badgeText]);

    const hitRadius = Math.max(40, this.chamberDisplaySize * 0.48);
    container.setInteractive(
      new Phaser.Geom.Circle(0, 0, hitRadius),
      Phaser.Geom.Circle.Contains,
    );

    const entity: CrystalEntity = {
      data,
      container,
      halo,
      sprite,
      badgeBg,
      badgeText,
      isDragging: false,
      homeX: ch.x,
      homeY: ch.y,
      pulsePhase: Math.random() * Math.PI * 2,
    };

    this.updateCrystalVisualSize(entity);

    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      void sound.initOnGesture();
      this.onCrystalPointerDown(entity, pointer);
    });

    // Pop-in spawn tween
    container.setScale(0.2);
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: 'Back.easeOut',
    });

    ch.crystalId = id;
    this.crystals.set(id, entity);
    return entity;
  }

  private spawnRandomCrystal(): boolean {
    const emptyIndices = this.chambers
      .filter((c) => c.crystalId === null)
      .map((c) => c.index);

    if (emptyIndices.length === 0) {
      // Chamber overflow damages stability
      this.applyStabilityDelta(-8);
      this.cameras.main.shake(120, 0.005);
      return false;
    }

    const existingCores = Array.from(this.crystals.values()).map((e) => e.data.core);
    const spec = generateCrystalSpec(this.wave, existingCores);
    const idx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const spawned = this.spawnCrystalInChamber(idx, spec.coeff, spec.radicand);
    if (spawned && this.selectedCrystalId === null && !spawned.data.simplified) {
      this.selectedCrystalId = spawned.data.id;
    }
    this.emitSnapshot();
    return Boolean(spawned);
  }

  private onCrystalPointerDown(entity: CrystalEntity, _pointer: Phaser.Input.Pointer): void {
    const prevSelected =
      this.selectedCrystalId !== null ? this.crystals.get(this.selectedCrystalId) ?? null : null;

    // Tap-to-merge: if a different simplified crystal was already selected and user taps another simplified crystal
    if (
      prevSelected &&
      prevSelected.data.id !== entity.data.id &&
      prevSelected.data.simplified &&
      entity.data.simplified
    ) {
      this.attemptMerge(prevSelected, entity);
      return;
    }

    this.selectedCrystalId = entity.data.id;
    sound.playSfx('select');

    // Allow dragging simplified crystals directly onto other crystals
    if (entity.data.simplified) {
      entity.isDragging = true;
      this.activeDragCrystalId = entity.data.id;
      entity.container.setDepth(22);
      this.tweens.add({
        targets: entity.container,
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 100,
      });
    } else {
      // Subtle selection bounce for raw crystals
      this.tweens.add({
        targets: entity.container,
        scaleX: 1.08,
        scaleY: 1.08,
        yoyo: true,
        duration: 110,
      });
    }

    this.emitSnapshot();
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.activeDragCrystalId === null) return;
    const entity = this.crystals.get(this.activeDragCrystalId);
    if (!entity || !entity.isDragging) return;
    entity.container.setPosition(pointer.x, pointer.y);
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.activeDragCrystalId === null) return;
    const dragged = this.crystals.get(this.activeDragCrystalId);
    this.activeDragCrystalId = null;
    if (!dragged) return;

    dragged.isDragging = false;
    dragged.container.setDepth(12);
    this.tetherGraphics.clear();

    // Check if dropped onto another crystal
    const target = this.findCrystalAtPoint(pointer.x, pointer.y, dragged.data.id);
    if (target) {
      this.attemptMerge(dragged, target);
      return;
    }

    // Snap back home smoothly
    this.tweens.add({
      targets: dragged.container,
      x: dragged.homeX,
      y: dragged.homeY,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Cubic.easeOut',
    });
  }

  private findCrystalAtPoint(x: number, y: number, excludeId?: number): CrystalEntity | null {
    const hitDist = this.chamberDisplaySize * 0.56;
    let best: CrystalEntity | null = null;
    let bestD = Infinity;
    for (const entity of this.crystals.values()) {
      if (entity.data.id === excludeId) continue;
      const d = Phaser.Math.Distance.Between(x, y, entity.homeX, entity.homeY);
      if (d <= hitDist && d < bestD) {
        bestD = d;
        best = entity;
      }
    }
    return best;
  }

  private handleApplyFactorEvent(payload: { square: number; screenX?: number; screenY?: number }): void {
    if (this.screen !== 'playing') return;
    void sound.initOnGesture();

    let targetId: number | undefined;
    if (payload.screenX !== undefined && payload.screenY !== undefined) {
      const canvasRect = this.game.canvas.getBoundingClientRect();
      const localX = ((payload.screenX - canvasRect.left) / Math.max(1, canvasRect.width)) * this.scale.width;
      const localY = ((payload.screenY - canvasRect.top) / Math.max(1, canvasRect.height)) * this.scale.height;
      const hit = this.findCrystalAtPoint(localX, localY);
      if (!hit) return;
      targetId = hit.data.id;
      this.selectedCrystalId = targetId;
    }

    this.applyFactorToCrystal(payload.square, targetId);
  }

  public applyFactorToCrystal(square: number, crystalId?: number): boolean {
    if (this.screen !== 'playing') return false;

    let entity: CrystalEntity | undefined;
    if (crystalId !== undefined) {
      entity = this.crystals.get(crystalId);
    } else if (this.selectedCrystalId !== null) {
      entity = this.crystals.get(this.selectedCrystalId);
    }

    // If selected crystal is already simplified or missing, auto-target the first unsimplified crystal
    if (!entity || entity.data.simplified) {
      entity = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
      if (entity) {
        this.selectedCrystalId = entity.data.id;
      }
    }

    if (!entity) {
      this.spawnFloatingText(this.scale.width / 2, this.scale.height * 0.42, 'All crystals simplified — merge pairs!', '#38f6ff');
      return false;
    }

    const oldRad = entity.data.radicand;
    const res = applySquareFactor(entity.data.coeff, oldRad, square);

    if (!res.valid) {
      sound.playSfx('bounce');
      this.spawnSparkBurst(entity.homeX, entity.homeY, 0xff4d6d, 10);
      this.tweens.add({
        targets: entity.container,
        x: entity.homeX + 8,
        yoyo: true,
        repeat: 2,
        duration: 45,
        onComplete: () => entity.container.setPosition(entity.homeX, entity.homeY),
      });

      if (this.shieldRemaining > 0) {
        this.spawnFloatingText(entity.homeX, entity.homeY - 38, 'SHIELDED!', '#fbbf24');
      } else {
        this.applyStabilityDelta(-4);
        this.spawnFloatingText(entity.homeX, entity.homeY - 38, `${oldRad} not ÷ ${square}`, '#ff4d6d');
      }
      this.emitSnapshot();
      return false;
    }

    // Valid perfect-square extraction!
    const oldCoeff = entity.data.coeff;
    entity.data.coeff = res.newCoeff;
    entity.data.radicand = res.newRadicand;
    entity.data.simplified = res.isNowSimplified;
    const reInfo = analyzeRadical(res.newCoeff, res.newRadicand);
    entity.data.largestSquare = reInfo.largestSquare;
    entity.data.core = reInfo.core;

    // Animated root-slide visual: show √(sq · rem) -> root slides left!
    this.animateRootExtraction(
      entity.homeX,
      entity.homeY,
      square,
      res.newRadicand,
      res.extractedRoot,
      oldCoeff,
      res.newCoeff,
    );

    if (res.isNowSimplified) {
      sound.playSfx('simplify');
      entity.sprite.setTexture('crystal_pure');
      this.updateCrystalVisualSize(entity);
      this.spawnSparkBurst(entity.homeX, entity.homeY, getCoreColor(entity.data.core), 20);
      this.score += 50;
      this.updateBestScore();
      this.tweens.add({
        targets: entity.container,
        scaleX: 1.18,
        scaleY: 1.18,
        yoyo: true,
        duration: 160,
        ease: 'Back.easeOut',
      });

      // Auto-select next unsimplified crystal if any remain, else keep this one selected for merging
      const nextRaw = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
      this.selectedCrystalId = nextRaw ? nextRaw.data.id : entity.data.id;
    } else {
      sound.playSfx('extract');
      this.redrawCrystalBadge(entity);
      this.spawnSparkBurst(entity.homeX, entity.homeY, 0xc084fc, 12);
      this.score += 20;
      this.updateBestScore();
    }

    this.emitSnapshot();
    return true;
  }

  private animateRootExtraction(
    x: number,
    y: number,
    square: number,
    leftover: number,
    root: number,
    oldCoeff: number,
    newCoeff: number,
  ): void {
    // 1. Show split radicand callout above crystal
    const splitLabel = `√(${square}·${leftover}) → ${formatRadical(newCoeff, leftover)}`;
    this.spawnFloatingText(x, y - this.chamberDisplaySize * 0.48, splitLabel, '#38f6ff');

    // 2. Physical sliding root token from inside radical to left coefficient slot
    const slideTxt = this.add
      .text(x + 22, y + 6, oldCoeff > 1 ? `×${root}` : `${root}`, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#fbbf24',
        stroke: '#060b14',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(24);

    this.tweens.add({
      targets: slideTxt,
      x: x - 26,
      y: y - 16,
      scaleX: 1.25,
      scaleY: 1.25,
      alpha: 0,
      duration: 460,
      ease: 'Cubic.easeOut',
      onComplete: () => slideTxt.destroy(),
    });
  }

  private attemptMerge(a: CrystalEntity, b: CrystalEntity): void {
    // Snap a back visually first
    a.container.setScale(1);

    if (!a.data.simplified || !b.data.simplified) {
      sound.playSfx('bounce');
      this.bounceApart(a, b);
      this.spawnFloatingText(
        (a.homeX + b.homeX) / 2,
        (a.homeY + b.homeY) / 2 - 24,
        'Simplify both crystals first!',
        '#f5d0fe',
      );
      return;
    }

    if (a.data.core === b.data.core) {
      // LIKE TERMS -> HARMONIC MERGE!
      const mergedCoeff = a.data.coeff + b.data.coeff;
      const core = a.data.core;
      const equation = `${formatRadical(a.data.coeff, core)} + ${formatRadical(b.data.coeff, core)} = ${formatRadical(mergedCoeff, core)}`;

      sound.playSfx('merge', { rate: Math.min(1.25, 0.96 + this.combo * 0.05) });

      const midX = (a.homeX + b.homeX) / 2;
      const midY = (a.homeY + b.homeY) / 2;

      // Remove both crystals from chambers immediately so slots are free
      const chA = this.chambers[a.data.chamberIndex];
      const chB = this.chambers[b.data.chamberIndex];
      if (chA) chA.crystalId = null;
      if (chB) chB.crystalId = null;
      this.crystals.delete(a.data.id);
      this.crystals.delete(b.data.id);
      if (this.selectedCrystalId === a.data.id || this.selectedCrystalId === b.data.id) {
        const nextRaw = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
        this.selectedCrystalId = nextRaw ? nextRaw.data.id : null;
      }

      // Fly both into midpoint & transform into golden star crystal burst
      this.tweens.add({
        targets: [a.container, b.container],
        x: midX,
        y: midY,
        scaleX: 0.4,
        scaleY: 0.4,
        alpha: 0,
        duration: 190,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          a.container.destroy();
          b.container.destroy();
        },
      });

      // Radiant gold crystal harvest flash
      const gold = this.add
        .image(midX, midY, 'crystal_gold')
        .setDisplaySize(this.chamberDisplaySize * 0.85, this.chamberDisplaySize * 0.85)
        .setDepth(23)
        .setScale(0.3);
      this.tweens.add({
        targets: gold,
        scaleX: 1.15,
        scaleY: 1.15,
        alpha: 0,
        angle: 45,
        duration: 520,
        ease: 'Cubic.easeOut',
        onComplete: () => gold.destroy(),
      });

      this.spawnShockwave(midX, midY, 0xfbbf24, this.chamberDisplaySize * 1.4);
      this.spawnSparkBurst(midX, midY, 0xfbbf24, 28);
      this.spawnFloatingText(midX, midY - 22, equation, '#fbbf24', 22);

      // Scoring, combo, stability, energy
      const shieldMult = this.shieldRemaining > 0 ? 1.5 : 1.0;
      const pts = Math.round((150 + mergedCoeff * 15) * this.combo * shieldMult);
      this.score += pts;
      this.updateBestScore();
      this.stabilizedCount += 1;
      this.combo = Math.min(8, this.combo + 1);
      this.comboTimer = 8.0;
      this.applyStabilityDelta(6);
      this.energy = Math.min(MAX_ENERGY, this.energy + 35);

      this.spawnFloatingText(midX, midY + 12, `+${pts} PTS`, '#34f5a8', 16);

      // Keep momentum brisk: if board has < 2 crystals, spawn a fresh one soon
      if (this.crystals.size < 2 && this.freezeRemaining <= 0) {
        this.spawnTimer = Math.min(this.spawnTimer, 0.9);
      }

      this.emitSnapshot();
    } else {
      // UNLIKE TERMS -> BOUNCE APART!
      sound.playSfx('bounce');
      this.bounceApart(a, b);
      const midX = (a.homeX + b.homeX) / 2;
      const midY = (a.homeY + b.homeY) / 2;
      this.spawnSparkBurst(midX, midY, 0xff4d6d, 18);
      this.cameras.main.shake(150, 0.006);

      if (this.shieldRemaining > 0) {
        this.spawnFloatingText(midX, midY - 24, `√${a.data.core} ≠ √${b.data.core} (SHIELDED!)`, '#fbbf24');
      } else {
        this.combo = 1;
        this.comboTimer = 0;
        this.applyStabilityDelta(-10);
        this.spawnFloatingText(midX, midY - 24, `√${a.data.core} ≠ √${b.data.core} — Unlike!`, '#ff4d6d');
      }
      this.emitSnapshot();
    }
  }

  private bounceApart(a: CrystalEntity, b: CrystalEntity): void {
    const angle = Phaser.Math.Angle.Between(b.homeX, b.homeY, a.homeX, a.homeY);
    const kick = 22;
    this.tweens.add({
      targets: a.container,
      x: a.homeX + Math.cos(angle) * kick,
      y: a.homeY + Math.sin(angle) * kick,
      duration: 90,
      yoyo: true,
      ease: 'Cubic.easeOut',
      onComplete: () => a.container.setPosition(a.homeX, a.homeY),
    });
    this.tweens.add({
      targets: b.container,
      x: b.homeX - Math.cos(angle) * kick,
      y: b.homeY - Math.sin(angle) * kick,
      duration: 90,
      yoyo: true,
      ease: 'Cubic.easeOut',
      onComplete: () => b.container.setPosition(b.homeX, b.homeY),
    });
  }

  private handleTriggerAbilityEvent(ability: AbilityId): void {
    void sound.initOnGesture();
    this.triggerAbility(ability);
  }

  public triggerAbility(ability: AbilityId): boolean {
    if (this.screen !== 'playing') return false;
    if (this.energy < ENERGY_COST) return false;

    if (ability === 'pulse') {
      if (this.crystals.size === 0) return false;
      this.energy -= ENERGY_COST;
      sound.playSfx('pulse');
      this.spawnShockwave(this.scale.width / 2, this.scale.height / 2, 0x38f6ff, Math.max(this.scale.width, this.scale.height) * 0.6);

      // Clear up to 3 cluttered crystals (prioritizing unmatched cores / oldest crystals)
      const coreCounts = new Map<number, number>();
      for (const e of this.crystals.values()) {
        coreCounts.set(e.data.core, (coreCounts.get(e.data.core) ?? 0) + 1);
      }
      const sorted = Array.from(this.crystals.values()).sort((x, y) => {
        const cx = coreCounts.get(x.data.core) ?? 1;
        const cy = coreCounts.get(y.data.core) ?? 1;
        if (cx !== cy) return cx - cy; // Unmatched singletons first
        return y.data.unstableAge - x.data.unstableAge;
      });

      const toClear = sorted.slice(0, 3);
      for (const entity of toClear) {
        const ch = this.chambers[entity.data.chamberIndex];
        if (ch) ch.crystalId = null;
        this.crystals.delete(entity.data.id);
        this.spawnSparkBurst(entity.homeX, entity.homeY, 0x38f6ff, 16);
        this.spawnFloatingText(entity.homeX, entity.homeY - 12, '+75 PURGED', '#38f6ff', 15);
        entity.container.destroy();
        this.score += 75;
        this.stabilizedCount += 1;
      }
      this.applyStabilityDelta(8);
      this.updateBestScore();
      if (this.selectedCrystalId !== null && !this.crystals.has(this.selectedCrystalId)) {
        const nextRaw = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
        this.selectedCrystalId = nextRaw ? nextRaw.data.id : null;
      }
      bus.emit('banner-message', {
        text: `Resonance Pulse — Cleared ${toClear.length} unstable crystals!`,
        tone: 'info',
        durationMs: 2400,
      });
      this.emitSnapshot();
      return true;
    }

    if (ability === 'freeze') {
      this.energy -= ENERGY_COST;
      this.freezeRemaining = Math.max(this.freezeRemaining, 10);
      sound.playSfx('freeze');
      this.spawnShockwave(this.scale.width / 2, this.scale.height / 2, 0x7dd3fc, Math.max(this.scale.width, this.scale.height) * 0.5);
      bus.emit('banner-message', {
        text: 'Time Freeze Active — Cascades slowed for 10s!',
        tone: 'freeze',
        durationMs: 2600,
      });
      this.emitSnapshot();
      return true;
    }

    if (ability === 'shield') {
      this.energy -= ENERGY_COST;
      this.shieldRemaining = Math.max(this.shieldRemaining, 12);
      sound.playSfx('shield');
      this.spawnShockwave(this.scale.width / 2, this.scale.height / 2, 0xfbbf24, Math.max(this.scale.width, this.scale.height) * 0.5);
      bus.emit('banner-message', {
        text: 'Factor Shield Active — Bounce immunity & 1.5x merge score!',
        tone: 'shield',
        durationMs: 2600,
      });
      this.emitSnapshot();
      return true;
    }

    return false;
  }

  private applyStabilityDelta(delta: number): void {
    this.stability = Phaser.Math.Clamp(this.stability + delta, 0, 100);
    if (this.stability <= 0 && this.screen === 'playing') {
      this.triggerGameOver();
    }
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.surgeActive = false;
    this.activeDragCrystalId = null;
    this.tetherGraphics.clear();
    sound.playSfx('gameover');
    this.updateBestScore();
    this.emitSnapshot();
  }

  private updateBestScore(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.onBestScoreChanged?.(this.bestScore);
    }
  }

  private spawnSparkBurst(x: number, y: number, color: number, count: number): void {
    const emitter = this.add.particles(x, y, 'spark', {
      speed: { min: 55, max: 190 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 0.95, end: 0 },
      lifespan: { min: 260, max: 520 },
      tint: color,
      blendMode: 'ADD',
      emitting: false,
    });
    emitter.setDepth(21);
    emitter.explode(count);
    this.time.delayedCall(600, () => emitter.destroy());
  }

  private spawnShockwave(x: number, y: number, color: number, maxRadius: number): void {
    const ring = this.add.circle(x, y, 20, color, 0).setStrokeStyle(4, color, 0.95).setDepth(20);
    this.tweens.add({
      targets: ring,
      scaleX: maxRadius / 20,
      scaleY: maxRadius / 20,
      alpha: 0,
      duration: 480,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize = 18,
  ): void {
    const clampedX = Phaser.Math.Clamp(x, 120, Math.max(120, this.scale.width - 120));
    const clampedY = Phaser.Math.Clamp(y, 70, Math.max(70, this.scale.height - 110));
    const t = this.add
      .text(clampedX, clampedY, text, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color,
        stroke: '#050810',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(26);

    this.tweens.add({
      targets: t,
      y: clampedY - 36,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.1, delta / 1000);
    this.stepSimulation(dt);
    this.renderDynamicLayers(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    if (this.screen !== 'playing') return;

    // Power-up timers
    if (this.freezeRemaining > 0) {
      this.freezeRemaining = Math.max(0, this.freezeRemaining - dt);
    }
    if (this.shieldRemaining > 0) {
      this.shieldRemaining = Math.max(0, this.shieldRemaining - dt);
    }

    // Combo decay
    if (this.combo > 1) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
      }
    }

    // Crystal ages
    for (const entity of this.crystals.values()) {
      entity.data.unstableAge += dt;
    }

    // Intake & Surge pacing (slowed to 15% speed during Time Freeze)
    const timeScale = this.freezeRemaining > 0 ? 0.15 : 1.0;

    if (this.surgeActive) {
      this.surgeDropTimer -= dt * timeScale;
      if (this.surgeDropTimer <= 0 && this.surgeRemainingDrops > 0) {
        this.spawnRandomCrystal();
        this.surgeRemainingDrops -= 1;
        this.surgeDropTimer = 1.05;
        if (this.surgeRemainingDrops <= 0) {
          this.surgeActive = false;
          this.surgeProgress = 0;
        }
      }
    } else {
      // Fill surge meter
      const surgeRate = (2.6 + this.wave * 0.35) * timeScale;
      this.surgeProgress = Math.min(100, this.surgeProgress + surgeRate * dt);
      if (this.surgeProgress >= 100) {
        this.wave += 1;
        this.surgeActive = true;
        this.surgeRemainingDrops = Math.min(4, 2 + Math.floor(this.wave / 2));
        this.surgeDropTimer = 0.4;
        sound.playSfx('surge');
        bus.emit('banner-message', {
          text: `OVERLOAD SURGE — Wave ${this.wave} incoming!`,
          tone: 'surge',
          durationMs: 3200,
        });
      }

      // Normal paced crystal spawning
      this.spawnTimer -= dt * timeScale;
      if (this.spawnTimer <= 0) {
        this.spawnRandomCrystal();
        const baseInterval = Math.max(2.6, 5.8 - (this.wave - 1) * 0.45);
        this.spawnTimer = baseInterval;
      }
    }

    // Containment pressure when 6+ chambers are occupied
    const occupied = this.crystals.size;
    if (occupied >= 6) {
      const pressureRate = occupied === 8 ? 5.8 : occupied === 7 ? 3.2 : 1.5;
      this.applyStabilityDelta(-pressureRate * dt * (this.freezeRemaining > 0 ? 0.35 : 1.0));
    }

    this.emitSnapshot();
  }

  private renderDynamicLayers(dt: number): void {
    // 1. Ambient drifting refinery motes
    this.moteGraphics.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.ambientMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) {
        m.y = h + 10;
        m.x = Math.random() * w;
      }
      if (m.x < -10) m.x = w + 10;
      if (m.x > w + 10) m.x = -10;
      this.moteGraphics.fillStyle(m.color, m.a);
      this.moteGraphics.fillCircle(m.x, m.y, m.r);
    }

    // 2. Chamber status rings & subtle crystal float
    const highLoad = this.screen === 'playing' && this.crystals.size >= 6;
    for (const ch of this.chambers) {
      ch.ring.clear();
      if (highLoad && ch.crystalId !== null) {
        const warnAlpha = 0.3 + 0.35 * Math.abs(Math.sin(this.elapsed * 5.5));
        ch.ring.lineStyle(3, 0xff4d6d, warnAlpha);
        ch.ring.strokeCircle(ch.x, ch.y, ch.radius * 0.96);
      }
    }

    // 3. Crystal halos & gentle hover animation
    for (const entity of this.crystals.values()) {
      entity.halo.clear();
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.2 + entity.pulsePhase);
      if (entity.data.simplified) {
        const coreColor = getCoreColor(entity.data.core);
        entity.halo.lineStyle(3, coreColor, 0.45 + 0.4 * pulse);
        entity.halo.strokeCircle(0, -4, this.chamberDisplaySize * 0.36);
      } else {
        entity.halo.lineStyle(2, 0xc084fc, 0.25 + 0.3 * pulse);
        entity.halo.strokeCircle(0, -4, this.chamberDisplaySize * 0.35);
      }

      if (!entity.isDragging) {
        entity.sprite.y = -4 + Math.sin(this.elapsed * 2.4 + entity.pulsePhase) * 2.5;
      }
    }

    // 4. Active selection reticle
    this.selectionGraphics.clear();
    if (this.screen === 'playing' && this.selectedCrystalId !== null) {
      const sel = this.crystals.get(this.selectedCrystalId);
      if (sel) {
        const r = this.chamberDisplaySize * 0.45 + Math.sin(this.elapsed * 6) * 2.5;
        const color = sel.data.simplified ? getCoreColor(sel.data.core) : 0x38f6ff;
        this.selectionGraphics.lineStyle(3, color, 0.95);
        this.selectionGraphics.strokeCircle(sel.container.x, sel.container.y, r);
      }
    }

    // 5. Drag tether beam when dragging a simplified crystal
    this.tetherGraphics.clear();
    if (this.activeDragCrystalId !== null) {
      const dragged = this.crystals.get(this.activeDragCrystalId);
      if (dragged && dragged.isDragging) {
        const color = getCoreColor(dragged.data.core);
        this.tetherGraphics.lineStyle(3, color, 0.7);
        this.tetherGraphics.lineBetween(
          dragged.homeX,
          dragged.homeY,
          dragged.container.x,
          dragged.container.y,
        );
      }
    }

    // 6. Status perimeter vignette (Surge / Time Freeze / Factor Shield)
    this.vignetteGraphics.clear();
    if (this.screen === 'playing') {
      if (this.surgeActive) {
        const a = 0.25 + 0.25 * Math.abs(Math.sin(this.elapsed * 6));
        this.vignetteGraphics.lineStyle(8, 0xff4d6d, a);
        this.vignetteGraphics.strokeRect(4, 4, w - 8, h - 8);
      } else if (this.freezeRemaining > 0) {
        this.vignetteGraphics.lineStyle(6, 0x7dd3fc, 0.55);
        this.vignetteGraphics.strokeRect(3, 3, w - 6, h - 6);
      } else if (this.shieldRemaining > 0) {
        this.vignetteGraphics.lineStyle(6, 0xfbbf24, 0.55);
        this.vignetteGraphics.strokeRect(3, 3, w - 6, h - 6);
      }
    }
  }

  public getSnapshot(): GameSnapshot {
    const sel =
      this.selectedCrystalId !== null ? this.crystals.get(this.selectedCrystalId) ?? null : null;
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      wave: this.wave,
      combo: this.combo,
      stability: Math.round(this.stability),
      surgeProgress: Math.round(this.surgeProgress),
      surgeActive: this.surgeActive,
      stabilizedCount: this.stabilizedCount,
      energy: Math.round(this.energy),
      freezeRemaining: Math.round(this.freezeRemaining * 10) / 10,
      shieldRemaining: Math.round(this.shieldRemaining * 10) / 10,
      selectedCrystalId: sel ? sel.data.id : null,
      selectedLabel: sel ? formatRadical(sel.data.coeff, sel.data.radicand) : null,
      selectedSimplified: sel ? sel.data.simplified : false,
      activeCrystals: this.crystals.size,
      lives: Math.max(0, Math.ceil(this.stability / 25)),
      player: {
        stability: Math.round(this.stability),
        energy: Math.round(this.energy),
        wave: this.wave,
      },
    };
  }

  public getCrystalsList(): CrystalData[] {
    return Array.from(this.crystals.values()).map((e) => ({ ...e.data }));
  }

  private emitSnapshot(): void {
    bus.emit('state-changed', this.getSnapshot());
  }
}
