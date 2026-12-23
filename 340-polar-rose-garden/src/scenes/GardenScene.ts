import Phaser from 'phaser';
import type { GardenLevel, PolarEquation } from '../types';
import { GARDEN_LEVELS } from '../levels';
import {
  MAX_GRID_RADIUS,
  cartesianToScreen,
  evaluatePolarR,
  generateStoneWalkways,
  polarToCartesian,
  sampleFlowerNodes,
} from '../math/polar';
import type { GardenAudio } from '../audio';

interface FlowerNodeEntity {
  x: number;
  y: number;
  bloomed: boolean;
  bloomProgress: number;
  spriteKey: string;
  budSprite: Phaser.GameObjects.Image;
  bloomSprite: Phaser.GameObjects.Image;
  glowCircle: Phaser.GameObjects.Arc;
}

interface StoneEntity {
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
  warnTimer: number;
}

interface WaterDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  hitStone: boolean;
  color: number;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export interface SceneTelemetry {
  levelIndex: number;
  bloomedCount: number;
  totalFlowers: number;
  bloomPercent: number;
  efficiencyPercent: number;
  elapsedSec: number;
  spraying: boolean;
  calibrated: boolean;
  windAngleDeg: number;
  windStrength: number;
  windGusting: boolean;
  thetaRad: number;
  armRadius: number;
  starsEarned: number;
  completed: boolean;
}

export interface SceneCallbacks {
  onTelemetry: (t: SceneTelemetry) => void;
  onLevelComplete: (t: SceneTelemetry) => void;
}

export class GardenScene extends Phaser.Scene {
  private audio!: GardenAudio;
  private callbacks!: SceneCallbacks;

  private screenMode: 'title' | 'playing' | 'gameover' = 'title';
  private levelIndex = 0;
  private level: GardenLevel = GARDEN_LEVELS[0];
  private equation: PolarEquation = structuredClone(GARDEN_LEVELS[0].initialEquation);

  // Layout geometry (updated on create & resize)
  private cx = 480;
  private cy = 360;
  private unitPx = 68;
  private arenaRadiusPx = 285;

  // Display objects
  private bgTile!: Phaser.GameObjects.TileSprite;
  private staticArenaGfx!: Phaser.GameObjects.Graphics;
  private dynamicRadarGfx!: Phaser.GameObjects.Graphics;
  private previewGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private radarLabels: Phaser.GameObjects.Text[] = [];
  private beaconLabel: Phaser.GameObjects.Text | null = null;
  private sprinklerHub!: Phaser.GameObjects.Image;
  private sprinklerArm!: Phaser.GameObjects.Image;

  private flowers: FlowerNodeEntity[] = [];
  private stones: StoneEntity[] = [];
  private droplets: WaterDroplet[] = [];
  private windStreaks: WindStreak[] = [];

  // Simulation state
  private simTime = 0;
  private levelElapsedSec = 0;
  private spraying = false;
  private sprayTheta = 0;
  private sprayMaxTheta = Math.PI * 2;
  private armDisplayTheta = 0;
  private armDisplayRadius = 1.6;
  private dropletsEmitted = 0;
  private stoneHits = 0;
  private calibrated = false;
  private completed = false;
  private starsEarned = 0;
  private lastWindGusting = false;
  private previewTracePhase = 0;
  private paused = false;
  private telemetryTimer = 0;

  private onResizeBound = () => this.handleResize();

  constructor() {
    super('GardenScene');
  }

  init(data?: { audio?: GardenAudio; callbacks?: SceneCallbacks }): void {
    if (data?.audio) this.audio = data.audio;
    if (data?.callbacks) this.callbacks = data.callbacks;
    this.flowers = [];
    this.stones = [];
    this.droplets = [];
    this.windStreaks = [];
    this.radarLabels = [];
    this.beaconLabel = null;
    this.spraying = false;
    this.completed = false;
    this.paused = false;
  }

  preload(): void {
    this.load.image('garden_meadow', 'assets/backgrounds/garden_meadow.png');
    this.load.image('sprinkler_hub', 'assets/sprites/sprinkler_hub.png');
    this.load.image('sprinkler_arm', 'assets/sprites/sprinkler_arm.png');
    this.load.image('flower_rose', 'assets/sprites/flower_rose.png');
    this.load.image('flower_sun', 'assets/sprites/flower_sun.png');
    this.load.image('flower_lotus', 'assets/sprites/flower_lotus.png');
    this.load.image('flower_bud', 'assets/sprites/flower_bud.png');
    this.load.image('stone_paver', 'assets/sprites/stone_paver.png');
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(w / 2, h / 2, w, h, 'garden_meadow').setDepth(0);
    this.bgTile.setTint(0xd4ebdc);

    this.staticArenaGfx = this.add.graphics().setDepth(2);
    this.dynamicRadarGfx = this.add.graphics().setDepth(4);
    this.previewGfx = this.add.graphics().setDepth(18);
    this.fxGfx = this.add.graphics().setDepth(26);

    // Sprinkler arm pivots at left collar (approx x = 24/256 = 0.094, y = 0.5)
    this.sprinklerArm = this.add
      .image(0, 0, 'sprinkler_arm')
      .setOrigin(0.094, 0.5)
      .setDepth(22);

    this.sprinklerHub = this.add
      .image(0, 0, 'sprinkler_hub')
      .setOrigin(0.5, 0.5)
      .setDepth(24);

    // Initialize wind streaks
    for (let i = 0; i < 18; i++) {
      this.windStreaks.push({
        x: (Math.random() - 0.5) * 8.4,
        y: (Math.random() - 0.5) * 8.4,
        len: 0.45 + Math.random() * 0.55,
        speed: 0.8 + Math.random() * 0.6,
        alpha: 0.22 + Math.random() * 0.35,
      });
    }

    this.computeLayout();
    this.loadLevel(this.levelIndex, false);

    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
    });
  }

  public setScreenMode(mode: 'title' | 'playing' | 'gameover'): void {
    this.screenMode = mode;
    if (mode === 'playing') {
      this.levelElapsedSec = 0;
      this.emitTelemetry();
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getEquation(): PolarEquation {
    return { ...this.equation };
  }

  public getLevel(): GardenLevel {
    return this.level;
  }

  public getLevelIndex(): number {
    return this.levelIndex;
  }

  public loadLevel(index: number, resetEquation = true): void {
    this.levelIndex = Math.max(0, Math.min(GARDEN_LEVELS.length - 1, index));
    this.level = GARDEN_LEVELS[this.levelIndex];
    if (resetEquation) {
      this.equation = structuredClone(this.level.initialEquation);
    } else {
      this.equation = structuredClone(this.level.initialEquation);
    }

    this.spraying = false;
    this.sprayTheta = 0;
    this.levelElapsedSec = 0;
    this.droplets = [];
    this.dropletsEmitted = 0;
    this.stoneHits = 0;
    this.calibrated = !this.level.calibration;
    this.completed = false;
    this.starsEarned = 0;

    this.rebuildGardenEntities();
    this.redrawStaticArena();
    this.redrawPreviewCurve();
    this.updateSprinklerTransform();
    this.emitTelemetry();
  }

  public resetCurrentGarden(): void {
    this.spraying = false;
    this.sprayTheta = 0;
    this.droplets = [];
    this.dropletsEmitted = 0;
    this.stoneHits = 0;
    this.completed = false;
    this.starsEarned = 0;
    for (const f of this.flowers) {
      f.bloomed = false;
      f.bloomProgress = 0;
      f.budSprite.setVisible(true).setAlpha(1);
      f.bloomSprite.setVisible(false).setScale(0.01);
      f.glowCircle.setAlpha(0.18);
    }
    for (const st of this.stones) {
      st.warnTimer = 0;
      st.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }
    this.emitTelemetry();
  }

  public setEquation(partial: Partial<PolarEquation>): void {
    this.equation = { ...this.equation, ...partial };
    this.equation.a = Math.round(Math.max(1.0, Math.min(4.0, this.equation.a)) * 10) / 10;
    this.equation.b = Math.round(Math.max(0.4, Math.min(3.0, this.equation.b)) * 10) / 10;
    this.equation.n = Math.round(Math.max(1, Math.min(6, this.equation.n)));
    this.redrawPreviewCurve();
    this.emitTelemetry();
  }

  public markCalibrated(): void {
    if (this.calibrated) return;
    this.calibrated = true;
    this.audio?.playCalibrate();
    this.redrawStaticArena();
    this.emitTelemetry();
  }

  public startIrrigation(): void {
    if (this.completed) {
      this.resetCurrentGarden();
    }
    if (this.spraying) {
      this.spraying = false;
      this.emitTelemetry();
      return;
    }
    this.spraying = true;
    this.sprayTheta = 0;
    // Always sweep full 2*PI so players visually witness odd-n retracing vs even-n 2n petals
    this.sprayMaxTheta = Math.PI * 2;
    this.audio?.playSpray();
    this.emitTelemetry();
  }

  public isSpraying(): boolean {
    return this.spraying;
  }

  public getTelemetry(): SceneTelemetry {
    const total = this.flowers.length || 1;
    let bloomedCount = 0;
    for (const f of this.flowers) {
      if (f.bloomed) bloomedCount++;
    }
    const bloomPercent = Math.round((bloomedCount / total) * 100);
    const efficiencyPercent = this.computeEfficiency();
    const wind = this.computeCurrentWind();

    return {
      levelIndex: this.levelIndex,
      bloomedCount,
      totalFlowers: total,
      bloomPercent,
      efficiencyPercent,
      elapsedSec: this.levelElapsedSec,
      spraying: this.spraying,
      calibrated: this.calibrated,
      windAngleDeg: wind.angleDeg,
      windStrength: wind.strength,
      windGusting: wind.gusting,
      thetaRad: this.armDisplayTheta,
      armRadius: this.armDisplayRadius,
      starsEarned: this.starsEarned,
      completed: this.completed,
    };
  }

  private computeEfficiency(): number {
    const base = 100 - this.stoneHits * 3.5;
    const calBonus = this.level.calibration && this.calibrated ? 6 : 0;
    return Math.round(Math.max(0, Math.min(100, base + calBonus)));
  }

  private computeCurrentWind(): { angleDeg: number; angleRad: number; strength: number; gusting: boolean } {
    const w = this.level.wind;
    if (w.baseStrength <= 0 && w.gustStrength <= 0) {
      return { angleDeg: 0, angleRad: 0, strength: 0, gusting: false };
    }
    const angleDeg = (w.baseAngleDeg + this.simTime * w.angleDriftDegPerSec) % 360;
    const angleRad = (angleDeg * Math.PI) / 180;
    const cyclePos = (this.simTime % w.gustCycleSec) / w.gustCycleSec;
    const gusting = cyclePos < w.gustDuty;
    let gustFactor = 0;
    if (gusting && w.gustDuty > 0) {
      gustFactor = Math.sin((cyclePos / w.gustDuty) * Math.PI);
    }
    const strength = w.baseStrength + (w.gustStrength - w.baseStrength) * gustFactor;
    return { angleDeg, angleRad, strength, gusting: gustFactor > 0.35 };
  }

  private computeLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    if (this.bgTile) {
      this.bgTile.setPosition(w / 2, h / 2).setSize(w, h);
    }

    const isPortraitNarrow = w <= 740 && h > w;
    const isShortLandscape = h <= 460 && w > h;

    if (isPortraitNarrow) {
      const topSafe = 68;
      const bottomConsole = h * 0.44;
      const availH = Math.max(180, h - topSafe - bottomConsole);
      const availW = w - 24;
      this.arenaRadiusPx = Math.min(availW, availH) * 0.45;
      this.cx = w * 0.5;
      this.cy = topSafe + availH * 0.5;
    } else {
      const rightConsole = isShortLandscape ? 408 : 344;
      const topSafe = isShortLandscape ? 46 : 66;
      const availW = Math.max(220, w - rightConsole - 16);
      const availH = Math.max(200, h - topSafe - 14);
      this.arenaRadiusPx = Math.min(availW, availH) * 0.45;
      this.cx = 12 + availW * 0.5;
      this.cy = topSafe + availH * 0.5;
    }

    this.unitPx = this.arenaRadiusPx / MAX_GRID_RADIUS;
  }

  private handleResize(): void {
    this.computeLayout();
    this.repositionEntities();
    this.redrawStaticArena();
    this.redrawPreviewCurve();
    this.updateSprinklerTransform();
  }

  private clearGardenEntities(): void {
    for (const f of this.flowers) {
      f.budSprite.destroy();
      f.bloomSprite.destroy();
      f.glowCircle.destroy();
    }
    this.flowers = [];

    for (const s of this.stones) {
      s.sprite.destroy();
    }
    this.stones = [];
  }

  private rebuildGardenEntities(): void {
    this.clearGardenEntities();

    // 1. Stone walkways (forbidden zones)
    const stonePts = generateStoneWalkways(this.level.targetEquation);
    const stoneScale = Math.max(0.11, (this.unitPx * 0.54) / 256);
    for (const pt of stonePts) {
      const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
      const sprite = this.add
        .image(sx, sy, 'stone_paver')
        .setScale(stoneScale)
        .setRotation(-pt.angleRad + Math.PI / 6)
        .setDepth(8);
      this.stones.push({ x: pt.x, y: pt.y, sprite, warnTimer: 0 });
    }

    // 2. Flowerbed nodes along target polar curve
    const flowerPts = sampleFlowerNodes(this.level.targetEquation);
    const budScale = Math.max(0.11, (this.unitPx * 0.52) / 256);
    const bloomScale = Math.max(0.14, (this.unitPx * 0.68) / 256);
    const keys = this.level.flowerSpriteKeys;

    flowerPts.forEach((pt, idx) => {
      const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
      const spriteKey = keys[idx % keys.length];
      const glowColor =
        spriteKey === 'flower_rose'
          ? 0xff5d9e
          : spriteKey === 'flower_sun'
            ? 0xff9f45
            : 0x9b8cff;

      const glowCircle = this.add
        .circle(sx, sy, this.unitPx * 0.34, glowColor, 0.2)
        .setDepth(7);

      const budSprite = this.add
        .image(sx, sy, 'flower_bud')
        .setScale(budScale)
        .setRotation((idx * 0.85) % (Math.PI * 2))
        .setDepth(12);

      const bloomSprite = this.add
        .image(sx, sy, spriteKey)
        .setScale(0.01)
        .setRotation((idx * 0.6) % (Math.PI * 2))
        .setVisible(false)
        .setDepth(15);

      this.flowers.push({
        x: pt.x,
        y: pt.y,
        bloomed: false,
        bloomProgress: 0,
        spriteKey,
        budSprite,
        bloomSprite,
        glowCircle,
      });

      // Keep target scale stored on bloomSprite data
      bloomSprite.setData('targetScale', bloomScale);
    });
  }

  private repositionEntities(): void {
    const stoneScale = Math.max(0.11, (this.unitPx * 0.54) / 256);
    for (const s of this.stones) {
      const { sx, sy } = cartesianToScreen(s.x, s.y, this.cx, this.cy, this.unitPx);
      s.sprite.setPosition(sx, sy).setScale(stoneScale);
    }

    const budScale = Math.max(0.11, (this.unitPx * 0.52) / 256);
    const bloomScale = Math.max(0.14, (this.unitPx * 0.68) / 256);
    for (const f of this.flowers) {
      const { sx, sy } = cartesianToScreen(f.x, f.y, this.cx, this.cy, this.unitPx);
      f.glowCircle.setPosition(sx, sy).setRadius(this.unitPx * 0.34);
      f.budSprite.setPosition(sx, sy).setScale(budScale);
      f.bloomSprite.setPosition(sx, sy);
      f.bloomSprite.setData('targetScale', bloomScale);
      if (f.bloomed) {
        f.bloomSprite.setScale(bloomScale * Math.max(0.1, f.bloomProgress));
      }
    }
  }

  private redrawStaticArena(): void {
    const g = this.staticArenaGfx;
    g.clear();

    for (const lbl of this.radarLabels) lbl.destroy();
    this.radarLabels = [];
    if (this.beaconLabel) {
      this.beaconLabel.destroy();
      this.beaconLabel = null;
    }

    // Outer circular garden basin shadow & rich dark emerald backdrop
    g.fillStyle(0x091c16, 0.72);
    g.fillCircle(this.cx, this.cy, this.arenaRadiusPx + 14);

    g.fillStyle(0x113227, 0.68);
    g.fillCircle(this.cx, this.cy, this.arenaRadiusPx);

    // Subtle brass rim ring
    g.lineStyle(4, 0xc8a45d, 0.78);
    g.strokeCircle(this.cx, this.cy, this.arenaRadiusPx + 4);
    g.lineStyle(1.5, 0x54f2d4, 0.45);
    g.strokeCircle(this.cx, this.cy, this.arenaRadiusPx);

    // Concentric polar radar rings r = 1, 2, 3, 4
    for (let r = 1; r <= 4; r++) {
      const radPx = r * this.unitPx;
      g.lineStyle(r === 4 ? 1.5 : 1.1, 0x54f2d4, r === 4 ? 0.35 : 0.24);
      g.strokeCircle(this.cx, this.cy, radPx);

      const rLbl = this.add
        .text(this.cx + radPx + 4, this.cy + 4, `r=${r}`, {
          fontFamily: 'Space Mono, monospace',
          fontSize: '11px',
          color: '#7decd7',
        })
        .setAlpha(0.72)
        .setDepth(5);
      this.radarLabels.push(rLbl);
    }

    // Radial spokes every 30 degrees (and cardinal axes brighter)
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const isCardinal = deg % 90 === 0;
      g.lineStyle(isCardinal ? 1.4 : 0.9, 0x54f2d4, isCardinal ? 0.36 : 0.16);
      const ex = this.cx + Math.cos(rad) * this.arenaRadiusPx;
      const ey = this.cy - Math.sin(rad) * this.arenaRadiusPx;
      g.beginPath();
      g.moveTo(this.cx, this.cy);
      g.lineTo(ex, ey);
      g.strokePath();
    }

    // Crisp cardinal angle labels
    const cardinalSpecs = [
      { deg: 0, text: '0°', ox: 12, oy: -8 },
      { deg: 90, text: '90° (π/2)', ox: 0, oy: -16 },
      { deg: 180, text: '180° (π)', ox: -12, oy: -8 },
      { deg: 270, text: '270°', ox: 0, oy: 12 },
    ];
    for (const c of cardinalSpecs) {
      const rad = (c.deg * Math.PI) / 180;
      const lx = this.cx + Math.cos(rad) * (this.arenaRadiusPx + 8) + c.ox;
      const ly = this.cy - Math.sin(rad) * (this.arenaRadiusPx + 8) + c.oy;
      const originX = c.deg === 0 ? 0 : c.deg === 180 ? 1 : 0.5;
      const t = this.add
        .text(lx, ly, c.text, {
          fontFamily: 'Space Mono, monospace',
          fontSize: '11px',
          color: '#b7f7e9',
          stroke: '#071511',
          strokeThickness: 3,
        })
        .setOrigin(originX, 0.5)
        .setDepth(6);
      this.radarLabels.push(t);
    }

    // Soft target flowerbed soil ribbon along target curve so players see the botanical bed layout
    g.lineStyle(Math.max(12, this.unitPx * 0.44), 0x1a4d35, 0.55);
    const steps = 220;
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const r = evaluatePolarR(this.level.targetEquation, theta);
      const pt = polarToCartesian(r, theta);
      const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
      if (i === 0) g.moveTo(sx, sy);
      else g.lineTo(sx, sy);
    }
    g.strokePath();

    // Calibration Beacon label if present
    if (this.level.calibration) {
      const cal = this.level.calibration;
      const { sx, sy } = cartesianToScreen(cal.x, cal.y, this.cx, this.cy, this.unitPx);
      const text = this.calibrated
        ? `✓ (${cal.targetR}, ${cal.targetThetaDeg}°)`
        : `◎ (${cal.x}, ${cal.y})`;
      this.beaconLabel = this.add
        .text(sx, sy - 22, text, {
          fontFamily: 'Space Mono, monospace',
          fontSize: '12px',
          color: this.calibrated ? '#54f2d4' : '#f7c96e',
          backgroundColor: 'rgba(8, 22, 18, 0.85)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(28);
    }
  }

  private redrawPreviewCurve(): void {
    const g = this.previewGfx;
    g.clear();

    const steps = 260;
    // Draw faint glowing dotted preview trace of the player's current equation
    g.lineStyle(2.5, 0x54f2d4, 0.72);
    for (let i = 0; i < steps; i += 2) {
      const t0 = (i / steps) * Math.PI * 2;
      const t1 = ((i + 1) / steps) * Math.PI * 2;
      const r0 = evaluatePolarR(this.equation, t0);
      const r1 = evaluatePolarR(this.equation, t1);
      const p0 = polarToCartesian(r0, t0);
      const p1 = polarToCartesian(r1, t1);
      const s0 = cartesianToScreen(p0.x, p0.y, this.cx, this.cy, this.unitPx);
      const s1 = cartesianToScreen(p1.x, p1.y, this.cx, this.cy, this.unitPx);
      g.beginPath();
      g.moveTo(s0.sx, s0.sy);
      g.lineTo(s1.sx, s1.sy);
      g.strokePath();
    }
  }

  private updateSprinklerTransform(): void {
    const hubScale = Math.max(0.18, (this.unitPx * 0.92) / 256);
    this.sprinklerHub.setPosition(this.cx, this.cy).setScale(hubScale);

    // Arm extends from center to current target radius (clamped nicely)
    const armLenPx = Math.max(this.unitPx * 0.65, Math.min(this.arenaRadiusPx, this.armDisplayRadius * this.unitPx));
    const armScaleX = armLenPx / (256 * 0.86);
    const armScaleY = Math.max(0.24, (this.unitPx * 0.44) / 64);

    // Phaser rotation is clockwise positive, math theta is counter-clockwise positive
    this.sprinklerArm
      .setPosition(this.cx, this.cy)
      .setScale(armScaleX, armScaleY)
      .setRotation(-this.armDisplayTheta);
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  /**
   * Deterministic simulation step (called by Phaser update and window.game.sim).
   */
  public stepSimulation(dt: number): void {
    this.simTime += dt;
    this.previewTracePhase = (this.previewTracePhase + dt * 0.95) % (Math.PI * 2);

    if (this.screenMode === 'playing' && !this.completed) {
      this.levelElapsedSec += dt;
    }

    const wind = this.computeCurrentWind();
    if (wind.gusting && !this.lastWindGusting && this.screenMode === 'playing') {
      this.audio?.playWind();
    }
    this.lastWindGusting = wind.gusting;

    // Title screen gentle auto-demo animation
    if (this.screenMode === 'title') {
      const demoTheta = (this.simTime * 0.85) % (Math.PI * 2);
      const demoEq = this.level.targetEquation;
      const r = evaluatePolarR(demoEq, demoTheta);
      this.armDisplayTheta = r >= 0 ? demoTheta : demoTheta + Math.PI;
      this.armDisplayRadius = Math.max(0.75, Math.abs(r));
      this.updateSprinklerTransform();
    } else if (this.spraying) {
      // Sweep sprinkler arm around polar curve
      const sweepSpeed = 1.65; // radians/sec (~3.8s full 2*pi sweep)
      const prevTheta = this.sprayTheta;
      this.sprayTheta += sweepSpeed * dt;

      // Sub-step droplet emission so fast curves never skip flower nodes
      const subSteps = 3;
      for (let s = 1; s <= subSteps; s++) {
        const th = prevTheta + ((this.sprayTheta - prevTheta) * s) / subSteps;
        const signedR = evaluatePolarR(this.equation, th);
        const absR = Math.abs(signedR);
        const effTheta = signedR >= 0 ? th : th + Math.PI;
        this.armDisplayTheta = effTheta;
        this.armDisplayRadius = Math.max(0.65, absR);

        if (absR >= 0.65) {
          const nozzlePt = polarToCartesian(signedR, th);
          // Spawn sparkling water droplet at nozzle tip, drifting slightly with wind
          const jitter = 0.06;
          this.droplets.push({
            x: nozzlePt.x + (Math.random() - 0.5) * jitter,
            y: nozzlePt.y + (Math.random() - 0.5) * jitter,
            vx: Math.cos(wind.angleRad) * wind.strength * 1.15 + (Math.random() - 0.5) * 0.12,
            vy: Math.sin(wind.angleRad) * wind.strength * 1.15 + (Math.random() - 0.5) * 0.12,
            life: 0,
            maxLife: 0.42,
            hitStone: false,
            color: Math.random() > 0.35 ? 0x54f2d4 : 0x9be8ff,
          });
          this.dropletsEmitted++;
        }
      }

      if (Math.random() < 0.25) {
        this.audio?.playSpray();
      }

      if (this.sprayTheta >= this.sprayMaxTheta) {
        this.spraying = false;
        this.sprayTheta = 0;
        this.checkCompletion();
        this.emitTelemetry();
      }
      this.updateSprinklerTransform();
    } else {
      // Gently aim arm toward preview tracer when idle
      const r = evaluatePolarR(this.equation, this.previewTracePhase);
      this.armDisplayTheta = r >= 0 ? this.previewTracePhase : this.previewTracePhase + Math.PI;
      this.armDisplayRadius = Math.max(0.75, Math.abs(r));
      this.updateSprinklerTransform();
    }

    // Update water droplets & check flower/stone collisions
    this.updateDroplets(dt, wind);

    // Animate blooming flowers
    for (const f of this.flowers) {
      if (f.bloomed && f.bloomProgress < 1) {
        f.bloomProgress = Math.min(1, f.bloomProgress + dt * 4.2);
        const targetScale = (f.bloomSprite.getData('targetScale') as number) || 0.2;
        // Slight spring overshoot
        const overshoot = f.bloomProgress < 0.8
          ? f.bloomProgress / 0.8 * 1.12
          : 1.12 - ((f.bloomProgress - 0.8) / 0.2) * 0.12;
        f.bloomSprite.setScale(targetScale * overshoot);
      }
    }

    // Update stone warning timers
    for (const st of this.stones) {
      if (st.warnTimer > 0) {
        st.warnTimer = Math.max(0, st.warnTimer - dt);
        if (st.warnTimer === 0) {
          st.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
    }

    // Render pulsing radar scan rings, wind streaks, preview tracer, calibration beacon & droplets
    this.drawDynamicVisuals(dt, wind);

    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.12) {
      this.telemetryTimer = 0;
      this.emitTelemetry();
    }
  }

  private updateDroplets(
    dt: number,
    wind: { angleRad: number; strength: number }
  ): void {
    const flowerHitRadiusSq = 0.44 * 0.44;
    const stoneHitRadiusSq = 0.34 * 0.34;
    let newlyBloomed = false;

    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.life += dt;
      d.vx += Math.cos(wind.angleRad) * wind.strength * dt * 1.4;
      d.vy += Math.sin(wind.angleRad) * wind.strength * dt * 1.4;
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      // Check flowerbed watering
      for (const f of this.flowers) {
        if (f.bloomed) continue;
        const dx = d.x - f.x;
        const dy = d.y - f.y;
        if (dx * dx + dy * dy <= flowerHitRadiusSq) {
          f.bloomed = true;
          f.bloomProgress = 0.05;
          f.budSprite.setVisible(false);
          f.bloomSprite.setVisible(true).setScale(0.02);
          f.glowCircle.setAlpha(0.45);
          newlyBloomed = true;
        }
      }

      // Check forbidden stone walkway hit
      if (!d.hitStone) {
        for (const st of this.stones) {
          const dx = d.x - st.x;
          const dy = d.y - st.y;
          if (dx * dx + dy * dy <= stoneHitRadiusSq) {
            d.hitStone = true;
            this.stoneHits++;
            st.warnTimer = 0.45;
            st.sprite.setTint(0xff7866).setTintMode(Phaser.TintModes.MULTIPLY);
            this.audio?.playStoneSplash();
            break;
          }
        }
      }

      if (d.life >= d.maxLife) {
        this.droplets.splice(i, 1);
      }
    }

    if (newlyBloomed) {
      const t = this.getTelemetry();
      this.audio?.playBloom(0.85 + (t.bloomPercent / 100) * 0.55);
      if (t.bloomPercent >= 100 && !this.completed) {
        this.checkCompletion();
      }
    }
  }

  private checkCompletion(): void {
    if (this.completed || this.screenMode !== 'playing') return;
    const t = this.getTelemetry();
    if (t.bloomPercent >= 85) {
      this.completed = true;
      this.spraying = false;
      let stars = 1;
      if (t.efficiencyPercent >= 78) stars = 2;
      if (t.efficiencyPercent >= 90 && this.levelElapsedSec <= this.level.parTimeSec) stars = 3;
      this.starsEarned = stars;
      this.audio?.playWin();
      const finalT = this.getTelemetry();
      this.callbacks?.onLevelComplete(finalT);
    }
  }

  private drawDynamicVisuals(
    dt: number,
    wind: { angleRad: number; strength: number; gusting: boolean }
  ): void {
    // 1. Pulsing neon radar scanning rings
    const rg = this.dynamicRadarGfx;
    rg.clear();

    for (let k = 0; k < 2; k++) {
      const phase = ((this.simTime * 0.38) + k * 0.5) % 1;
      const radiusPx = phase * this.arenaRadiusPx;
      const alpha = (1 - phase) * 0.38;
      rg.lineStyle(2.2, 0x54f2d4, alpha);
      rg.strokeCircle(this.cx, this.cy, radiusPx);
    }

    // 2. FX Layer: calibration beacon, live preview tracer dot, water droplets, wind streaks
    const fg = this.fxGfx;
    fg.clear();

    // Calibration Beacon pulse
    if (this.level.calibration) {
      const cal = this.level.calibration;
      const { sx, sy } = cartesianToScreen(cal.x, cal.y, this.cx, this.cy, this.unitPx);
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 5);
      const col = this.calibrated ? 0x54f2d4 : 0xf7c96e;
      fg.lineStyle(2, col, 0.35 + pulse * 0.55);
      fg.strokeCircle(sx, sy, 10 + pulse * 8);
      fg.fillStyle(col, 0.9);
      fg.fillCircle(sx, sy, 4.5);
    }

    // Live Preview Tracer Dot (shows how theta sweeps the curve)
    if (!this.spraying && this.screenMode === 'playing') {
      const r = evaluatePolarR(this.equation, this.previewTracePhase);
      const pt = polarToCartesian(r, this.previewTracePhase);
      const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
      fg.fillStyle(0xffffff, 0.92);
      fg.fillCircle(sx, sy, 4.5);
      fg.lineStyle(2, 0x54f2d4, 0.75);
      fg.strokeCircle(sx, sy, 8.5);
    }

    // Stone splash warning rings
    for (const st of this.stones) {
      if (st.warnTimer > 0) {
        const { sx, sy } = cartesianToScreen(st.x, st.y, this.cx, this.cy, this.unitPx);
        const p = 1 - st.warnTimer / 0.45;
        fg.lineStyle(2.5, 0xff6b6b, (1 - p) * 0.85);
        fg.strokeCircle(sx, sy, this.unitPx * (0.24 + p * 0.26));
      }
    }

    // Water droplets
    for (const d of this.droplets) {
      const { sx, sy } = cartesianToScreen(d.x, d.y, this.cx, this.cy, this.unitPx);
      const alpha = Math.max(0, 1 - d.life / d.maxLife);
      fg.fillStyle(d.hitStone ? 0xff7b7b : d.color, alpha * 0.92);
      fg.fillCircle(sx, sy, d.hitStone ? 4.2 : 3.4);
    }

    // Animated Wind Streaks
    if (wind.strength > 0.02) {
      const wx = Math.cos(wind.angleRad);
      const wy = Math.sin(wind.angleRad);
      const streakCol = wind.gusting ? 0xf7c96e : 0xaef7eb;
      for (const s of this.windStreaks) {
        const spd = (1.6 + wind.strength * 8.5) * s.speed;
        s.x += wx * spd * dt;
        s.y += wy * spd * dt;

        // Wrap inside circular arena bounds
        if (s.x * s.x + s.y * s.y > (MAX_GRID_RADIUS + 0.6) ** 2) {
          const perpX = -wy;
          const perpY = wx;
          const spread = (Math.random() - 0.5) * MAX_GRID_RADIUS * 1.75;
          s.x = -wx * MAX_GRID_RADIUS + perpX * spread;
          s.y = -wy * MAX_GRID_RADIUS + perpY * spread;
        }

        const p0 = cartesianToScreen(s.x, s.y, this.cx, this.cy, this.unitPx);
        const p1 = cartesianToScreen(
          s.x + wx * s.len * (wind.gusting ? 1.5 : 0.9),
          s.y + wy * s.len * (wind.gusting ? 1.5 : 0.9),
          this.cx,
          this.cy,
          this.unitPx
        );
        fg.lineStyle(wind.gusting ? 2 : 1.3, streakCol, s.alpha * (wind.gusting ? 1.15 : 0.65));
        fg.beginPath();
        fg.moveTo(p0.sx, p0.sy);
        fg.lineTo(p1.sx, p1.sy);
        fg.strokePath();
      }
    }
  }

  private emitTelemetry(): void {
    this.callbacks?.onTelemetry(this.getTelemetry());
  }
}
