import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  GameStateSnapshot,
  LevelConfig,
  ParabolaParams,
  ScreenMode,
} from '../types';
import {
  WORLD_X_MAX,
  WORLD_X_MIN,
  WORLD_Y_MAX,
  WORLD_Y_MIN,
  clampParams,
  cleanNum,
  evalParabola,
  evalParabolaSlope,
  formatNum,
  getXIntercepts,
  roundTo,
} from '../math';
import { LEVELS } from '../levels';
import { GameAudio } from '../audio';

export interface SceneEvents {
  paramsChanged: (params: ParabolaParams, source: 'drag' | 'ui' | 'level') => void;
  stateChanged: (snapshot: GameStateSnapshot) => void;
  toast: (message: string, tone: 'info' | 'warn' | 'good') => void;
  levelCleared: (payload: {
    level: LevelConfig;
    stars: number;
    attempts: number;
    scoreGain: number;
    params: ParabolaParams;
    landX: number;
  }) => void;
}

interface ActiveCrate {
  x: number;
  y: number;
  speedX: number;
  elapsed: number;
  trailTimer: number;
}

interface ParticleDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  gravity: number;
  isConfetti?: boolean;
  rot?: number;
  vrot?: number;
}

export class CanyonScene extends Phaser.Scene {
  public bus = new EventEmitter<SceneEvents>();
  public audio!: GameAudio;

  private screenMode: ScreenMode = 'title';
  private levelIndex = 0;
  private params: ParabolaParams = { ...LEVELS[0].initial };
  private attempts = 1;
  private score = 0;
  private totalStars = 0;
  private simTime = 0;
  private campX = LEVELS[0].dropZone.xCenter;

  // Layout bounds for the math plane in screen pixels
  private plotLeft = 40;
  private plotRight = 1200;
  private plotTop = 70;
  private plotBottom = 560;
  private unitX = 70;
  private unitY = 48;

  // Display objects
  private bgSky!: Phaser.GameObjects.Image;
  private bgPine!: Phaser.GameObjects.TileSprite;
  private terrainGfx!: Phaser.GameObjects.Graphics;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private gridLabels: Phaser.GameObjects.Text[] = [];
  private archSprites: Phaser.GameObjects.Image[] = [];
  private spireSprites: Phaser.GameObjects.Image[] = [];
  private campSprite!: Phaser.GameObjects.Image;
  private campLabel!: Phaser.GameObjects.Text;
  private catapultLiftGfx!: Phaser.GameObjects.Graphics;
  private catapultSprite!: Phaser.GameObjects.Image;
  private engineerSprite!: Phaser.GameObjects.Image;
  private parabolaGfx!: Phaser.GameObjects.Graphics;
  private handleGfx!: Phaser.GameObjects.Graphics;
  private vertexLabel!: Phaser.GameObjects.Text;
  private stretchLabel!: Phaser.GameObjects.Text;
  private interceptLabel!: Phaser.GameObjects.Text;
  private crateSprite!: Phaser.GameObjects.Image;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private deliveredCrates: Phaser.GameObjects.Image[] = [];

  // Interactive dragging state
  private draggingHandle: 'vertex' | 'stretch' | null = null;
  private lastDialSoundVal = '';

  // Active flight & particle effects
  private activeCrate: ActiveCrate | null = null;
  private particles: ParticleDot[] = [];
  private emberTimer = 0;
  private catapultRecoil = 0;
  private celebrateTimer = 0;
  private pendingVictoryTimer = -1;
  private pendingVictoryPayload: {
    level: LevelConfig;
    stars: number;
    attempts: number;
    scoreGain: number;
    params: ParabolaParams;
    landX: number;
  } | null = null;

  constructor() {
    super({ key: 'CanyonScene' });
  }

  public attachAudio(audio: GameAudio): void {
    this.audio = audio;
  }

  public preload(): void {
    this.load.image('alpine_sky', 'assets/backgrounds/alpine_sky.png');
    this.load.image('pine_ridge', 'assets/backgrounds/pine_ridge.png');
    this.load.image('catapult', 'assets/sprites/catapult.png');
    this.load.image('engineer', 'assets/sprites/engineer.png');
    this.load.image('crate', 'assets/sprites/crate.png');
    this.load.image('rock_spire', 'assets/sprites/rock_spire.png');
    this.load.image('camp', 'assets/sprites/camp.png');
  }

  public create(): void {
    // Reset per-run flags on scene creation / restart
    this.draggingHandle = null;
    this.activeCrate = null;
    this.particles = [];
    this.celebrateTimer = 0;
    this.pendingVictoryTimer = -1;
    this.pendingVictoryPayload = null;
    this.gridLabels = [];
    this.spireSprites = [];
    this.archSprites = [];
    this.deliveredCrates = [];

    // 1. Background layers
    this.bgSky = this.add.image(0, 0, 'alpine_sky').setOrigin(0.5, 0.5).setDepth(0);
    this.bgPine = this.add.tileSprite(0, 0, 2048, 1024, 'pine_ridge').setOrigin(0, 1).setDepth(1);
    this.bgPine.setAlpha(0.82);

    // 2. Terrain & Coordinate grid
    this.terrainGfx = this.add.graphics().setDepth(2);
    this.gridGfx = this.add.graphics().setDepth(3);

    // 3. Camp & Obstacles
    this.campSprite = this.add.image(0, 0, 'camp').setOrigin(0.5, 0.96).setDepth(6);
    this.campLabel = this.add.text(0, 0, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      color: '#fff6d1',
      backgroundColor: 'rgba(18, 30, 40, 0.85)',
      padding: { left: 6, right: 6, top: 2, bottom: 2 },
    }).setOrigin(0.5, 1).setDepth(14);

    // 4. Catapult & Engineer
    this.catapultLiftGfx = this.add.graphics().setDepth(6);
    this.engineerSprite = this.add.image(0, 0, 'engineer').setOrigin(0.5, 1).setDepth(7);
    this.catapultSprite = this.add.image(0, 0, 'catapult').setOrigin(0.5, 0.96).setDepth(8);

    // 5. Dashed Parabola & Handles
    this.parabolaGfx = this.add.graphics().setDepth(9);
    this.handleGfx = this.add.graphics().setDepth(12);

    this.vertexLabel = this.add.text(0, 0, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      color: '#fff7d4',
      backgroundColor: 'rgba(30, 22, 15, 0.9)',
      padding: { left: 6, right: 6, top: 3, bottom: 3 },
    }).setOrigin(0.5, 1).setDepth(15);

    this.stretchLabel = this.add.text(0, 0, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#d2fff8',
      backgroundColor: 'rgba(15, 34, 38, 0.9)',
      padding: { left: 6, right: 6, top: 2, bottom: 2 },
    }).setOrigin(0, 0.5).setDepth(15);

    this.interceptLabel = this.add.text(0, 0, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#ffe58f',
      backgroundColor: 'rgba(20, 30, 40, 0.88)',
      padding: { left: 5, right: 5, top: 2, bottom: 2 },
    }).setOrigin(0.5, 0).setDepth(14);

    // 6. Active Supply Crate & Particle FX
    this.crateSprite = this.add.image(0, 0, 'crate').setOrigin(0.5, 0.5).setDepth(11).setVisible(false);
    this.fxGfx = this.add.graphics().setDepth(16);

    // Input handlers for dragging handles on the coordinate grid
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.input.on('pointerupoutside', this.onPointerUp, this);

    // Responsive resize handling
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
      this.input.off('pointerdown', this.onPointerDown, this);
      this.input.off('pointermove', this.onPointerMove, this);
      this.input.off('pointerup', this.onPointerUp, this);
      this.input.off('pointerupoutside', this.onPointerUp, this);
    });

    this.loadLevel(this.levelIndex, false);
    this.layoutAll(this.scale.width, this.scale.height);
    this.emitState();
  }

  public setScreenMode(mode: ScreenMode): void {
    this.screenMode = mode;
    this.emitState();
  }

  public setInitialProgress(levelIndex: number, totalStars: number, score: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
    this.totalStars = totalStars;
    this.score = score;
    if (this.scene?.isActive?.()) {
      this.loadLevel(this.levelIndex, false);
    }
  }

  public updateTotalStars(totalStars: number): void {
    this.totalStars = totalStars;
    this.emitState();
  }

  public getCurrentLevel(): LevelConfig {
    return LEVELS[this.levelIndex];
  }

  public loadLevel(index: number, showToast = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = this.getCurrentLevel();
    this.params = { ...level.initial };
    this.attempts = 1;
    this.activeCrate = null;
    this.celebrateTimer = 0;
    this.pendingVictoryTimer = -1;
    this.pendingVictoryPayload = null;
    this.simTime = 0;
    this.campX = level.dropZone.xCenter;

    if (this.crateSprite) {
      this.crateSprite.setVisible(false);
    }
    for (const c of this.deliveredCrates) c.destroy();
    this.deliveredCrates = [];

    this.rebuildObstacles();
    this.layoutAll(this.scale.width, this.scale.height);

    this.bus.emit('paramsChanged', { ...this.params }, 'level');
    this.emitState();

    if (showToast && this.screenMode === 'playing') {
      this.bus.emit('toast', level.hint, 'info');
    }
  }

  public resetLevelParams(): void {
    if (this.activeCrate) return;
    const level = this.getCurrentLevel();
    this.params = { ...level.initial };
    this.audio?.playUi();
    this.bus.emit('paramsChanged', { ...this.params }, 'ui');
    this.redrawDynamic();
    this.emitState();
  }

  public setParams(partial: Partial<ParabolaParams>, source: 'drag' | 'ui' = 'ui'): void {
    if (this.activeCrate) return;
    const next = clampParams({
      a: partial.a !== undefined ? partial.a : this.params.a,
      h: partial.h !== undefined ? partial.h : this.params.h,
      k: partial.k !== undefined ? partial.k : this.params.k,
    });
    const changed = next.a !== this.params.a || next.h !== this.params.h || next.k !== this.params.k;
    this.params = next;
    if (changed) {
      const key = `${next.a},${next.h},${next.k}`;
      if (key !== this.lastDialSoundVal) {
        this.lastDialSoundVal = key;
        this.audio?.playDial();
      }
      this.bus.emit('paramsChanged', { ...this.params }, source);
      this.redrawDynamic();
      this.emitState();
    }
  }

  public launch(): void {
    if (this.screenMode !== 'playing' || this.activeCrate || this.pendingVictoryTimer >= 0) return;

    const { a, h, k } = this.params;
    const launchPos = this.getCatapultMathPos();

    // Launch crate along exact y = a(x - h)^2 + k
    this.activeCrate = {
      x: launchPos.x,
      y: Math.max(0.05, launchPos.y),
      speedX: 7.4, // math units per second horizontally
      elapsed: 0,
      trailTimer: 0,
    };
    this.catapultRecoil = 1.0;

    if (this.crateSprite) {
      this.crateSprite.setVisible(true);
      const sp = this.mathToScreen(this.activeCrate.x, this.activeCrate.y);
      this.crateSprite.setPosition(sp.x, sp.y);
    }

    this.audio?.playLaunch();

    if (a >= 0) {
      this.bus.emit('toast', 'Arc is inverted (a ≥ 0)! Set a < 0 to curve downward to the camp.', 'warn');
    } else if (k <= 0.1) {
      this.bus.emit('toast', 'Vertex k is too low! Raise k above the rock spires.', 'warn');
    }

    this.emitState();
  }

  public getSnapshot(): GameStateSnapshot {
    const level = this.getCurrentLevel();
    const intercepts = getXIntercepts(this.params.a, this.params.h, this.params.k);
    const catapultPos = this.getCatapultMathPos();
    return {
      screen: this.screenMode,
      levelIndex: this.levelIndex,
      levelId: level.id,
      levelName: level.name,
      score: this.score,
      lives: 3,
      attempts: this.attempts,
      totalStars: this.totalStars,
      parabola: { ...this.params },
      xIntercepts: intercepts,
      launching: Boolean(this.activeCrate),
      campX: cleanNum(this.campX, 2),
      player: {
        x: cleanNum(this.activeCrate ? this.activeCrate.x : catapultPos.x, 2),
        y: cleanNum(this.activeCrate ? this.activeCrate.y : catapultPos.y, 2),
      },
    };
  }

  private emitState(): void {
    this.bus.emit('stateChanged', this.getSnapshot());
  }

  public stepSimulation(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.05);
    this.simTime += clampedDt;

    // 1. Update drifting camp in Level 6
    const level = this.getCurrentLevel();
    if (level.dropZone.driftAmp && level.dropZone.driftSpeed) {
      this.campX =
        level.dropZone.xCenter +
        Math.sin(this.simTime * level.dropZone.driftSpeed) * level.dropZone.driftAmp;
      this.positionCamp();
    }

    // 2. Ambient campfire embers
    this.emberTimer += clampedDt;
    const emberInterval = this.celebrateTimer > 0 ? 0.03 : 0.14;
    if (this.emberTimer >= emberInterval) {
      this.emberTimer = 0;
      const fireScreen = this.mathToScreen(this.campX + 0.35, 0.25);
      this.particles.push({
        x: fireScreen.x + (Math.random() - 0.5) * 14,
        y: fireScreen.y,
        vx: (Math.random() - 0.5) * 26,
        vy: -(38 + Math.random() * (this.celebrateTimer > 0 ? 95 : 42)),
        life: 0,
        maxLife: 0.65 + Math.random() * 0.55,
        size: this.celebrateTimer > 0 ? 3.5 + Math.random() * 2.5 : 2 + Math.random() * 2,
        color: Math.random() > 0.4 ? 0xffb338 : 0xff5e2b,
        gravity: -12,
      });
    }

    // 3. Catapult recoil decay
    if (this.catapultRecoil > 0) {
      this.catapultRecoil = Math.max(0, this.catapultRecoil - clampedDt * 3.8);
      this.positionCatapult();
    }

    // 4. Celebration timer & delayed victory modal
    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - clampedDt);
    }
    if (this.pendingVictoryTimer >= 0) {
      this.pendingVictoryTimer -= clampedDt;
      if (this.pendingVictoryTimer < 0 && this.pendingVictoryPayload) {
        const payload = this.pendingVictoryPayload;
        this.pendingVictoryPayload = null;
        this.screenMode = 'victory';
        this.bus.emit('levelCleared', payload);
        this.emitState();
      }
    }

    // 5. Active crate flight along exact parabola y = a(x - h)^2 + k
    if (this.activeCrate) {
      this.updateActiveCrate(clampedDt);
    }

    // 6. Update particles
    this.updateParticles(clampedDt);

    // Keep dynamic camp drop zone indicator synced if drifting
    if (level.dropZone.driftAmp) {
      this.redrawDynamic();
    }
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private updateActiveCrate(dt: number): void {
    const crate = this.activeCrate;
    if (!crate) return;

    const { a, h, k } = this.params;
    const prevX = crate.x;
    const nextX = prevX + crate.speedX * dt;

    // Sub-step collision along the exact quadratic curve so thin spires are never tunneled
    const subSteps = 6;
    for (let s = 1; s <= subSteps; s++) {
      const sx = prevX + ((nextX - prevX) * s) / subSteps;
      const sy = evalParabola(a, h, k, sx);

      // Check rock spires & arches
      if (this.checkObstacleHit(sx, sy)) {
        const hitScreen = this.mathToScreen(sx, sy);
        this.spawnDustBurst(hitScreen.x, hitScreen.y, 24);
        this.cameras.main.shake(180, 0.006);
        this.audio?.playCrash();
        this.activeCrate = null;
        this.crateSprite.setVisible(false);
        this.attempts += 1;
        this.bus.emit(
          'toast',
          `Crate struck rock at (${cleanNum(sx, 1)}, ${cleanNum(sy, 1)})! Adjust h, k, or a and retry.`,
          'warn'
        );
        this.emitState();
        return;
      }

      // Check ground landing (y <= 0) after leaving catapult
      if (crate.elapsed > 0.08 && sy <= 0) {
        this.handleGroundLanding(sx);
        return;
      }

      // Check out-of-bounds (sky or far right)
      if (sx > WORLD_X_MAX + 0.8 || sy > WORLD_Y_MAX + 2.2) {
        this.activeCrate = null;
        this.crateSprite.setVisible(false);
        this.attempts += 1;
        this.bus.emit(
          'toast',
          a >= 0
            ? 'Crate sailed into the sky! Make a negative (a < 0) to arc downward.'
            : 'Crate overshot the valley! Tighten stretch a or shift h left.',
          'warn'
        );
        this.emitState();
        return;
      }
    }

    crate.x = nextX;
    crate.y = evalParabola(a, h, k, nextX);
    crate.elapsed += dt;

    const pos = this.mathToScreen(crate.x, crate.y);
    this.crateSprite.setPosition(pos.x, pos.y);
    const slope = evalParabolaSlope(a, h, crate.x);
    // Slight natural tumble blended with curve tangent
    const tangentAngle = Math.atan2(-slope * this.unitY, this.unitX);
    this.crateSprite.setRotation(tangentAngle * 0.45 + crate.elapsed * 2.2);

    // Golden trajectory sparks behind crate
    crate.trailTimer += dt;
    if (crate.trailTimer >= 0.025) {
      crate.trailTimer = 0;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 20,
        life: 0,
        maxLife: 0.35,
        size: 3,
        color: 0xffe484,
        gravity: 25,
      });
    }
  }

  private checkObstacleHit(x: number, y: number): boolean {
    const level = this.getCurrentLevel();
    const crateRadiusX = 0.24;
    const crateRadiusY = 0.24;

    for (const spire of level.spires) {
      // Tapered granite spire profile: wider at base, narrower near peak
      if (y < spire.height + crateRadiusY && y > -0.2) {
        const heightRatio = Math.max(0, Math.min(1, y / spire.height));
        const halfW = (spire.width * 0.5) * (1 - 0.42 * heightRatio) + crateRadiusX;
        if (Math.abs(x - spire.x) <= halfW) {
          return true;
        }
      }
    }

    if (level.arches) {
      for (const arch of level.arches) {
        if (
          Math.abs(x - arch.x) <= arch.width * 0.5 + crateRadiusX &&
          y >= arch.bottomY - crateRadiusY &&
          y <= arch.topY + crateRadiusY
        ) {
          return true;
        }
      }
    }

    return false;
  }

  private handleGroundLanding(landX: number): void {
    const level = this.getCurrentLevel();
    const dist = Math.abs(landX - this.campX);
    const screenLand = this.mathToScreen(landX, 0);

    this.activeCrate = null;
    this.crateSprite.setVisible(false);

    if (dist <= level.dropZone.halfWidth) {
      // SUCCESS — Camp Celebration!
      const stars = this.attempts === 1 ? 3 : this.attempts === 2 ? 2 : 1;
      const scoreGain = stars * 100;
      this.score += scoreGain;
      this.celebrateTimer = 2.4;

      // Place a settled supply crate right at the landing spot
      const crateSize = Math.max(24, this.unitX * 0.48);
      const settled = this.add
        .image(screenLand.x, screenLand.y - crateSize * 0.42, 'crate')
        .setDisplaySize(crateSize, crateSize)
        .setDepth(10);
      this.deliveredCrates.push(settled);

      this.spawnCelebrationConfetti(screenLand.x, screenLand.y - 24);
      this.audio?.playCelebrate();

      const msg =
        dist <= 0.35
          ? `BULLSEYE at x = ${cleanNum(landX, 2)}! Camp celebrates!`
          : `Supply Delivered at x = ${cleanNum(landX, 2)}!`;
      this.bus.emit('toast', msg, 'good');

      this.pendingVictoryTimer = 1.05;
      this.pendingVictoryPayload = {
        level,
        stars,
        attempts: this.attempts,
        scoreGain,
        params: { ...this.params },
        landX: cleanNum(landX, 2),
      };
      this.emitState();
    } else {
      // Missed the drop zone
      this.spawnDustBurst(screenLand.x, screenLand.y, 16);
      this.audio?.playCrash();
      this.attempts += 1;
      const dir = landX < this.campX ? 'short' : 'past';
      this.bus.emit(
        'toast',
        `Landed ${dir} at x = ${cleanNum(landX, 2)} (Camp is at x = ${cleanNum(this.campX, 1)}). Tune your x-intercept!`,
        'warn'
      );
      this.emitState();
    }
  }

  private spawnDustBurst(x: number, y: number, count: number): void {
    const colors = [0xd6c8b0, 0x9aa9b2, 0xc7924e, 0xe8d9be];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        size: 3 + Math.random() * 4.5,
        color: colors[i % colors.length],
        gravity: 260,
      });
    }
  }

  private spawnCelebrationConfetti(x: number, y: number): void {
    const colors = [0xffcf40, 0x38c9b4, 0xf06543, 0xffffff, 0x6cd4ff, 0xff85c0];
    for (let i = 0; i < 46; i++) {
      const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 120 + Math.random() * 240;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 32,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.9,
        size: 5 + Math.random() * 4,
        color: colors[i % colors.length],
        gravity: 220,
        isConfetti: true,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
      });
    }
  }

  private updateParticles(dt: number): void {
    this.fxGfx.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);

      this.fxGfx.fillStyle(p.color, alpha);
      if (p.isConfetti) {
        p.rot = (p.rot ?? 0) + (p.vrot ?? 0) * dt;
        const w = p.size;
        const h = p.size * (0.45 + 0.4 * Math.abs(Math.cos(p.rot)));
        this.fxGfx.fillRect(p.x - w / 2, p.y - h / 2, w, h);
      } else {
        this.fxGfx.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
    }
  }

  // ---- Coordinate Conversion ----

  private mathToScreen(mx: number, my: number): { x: number; y: number } {
    return {
      x: this.plotLeft + (mx - WORLD_X_MIN) * this.unitX,
      y: this.plotBottom - my * this.unitY,
    };
  }

  private screenToMath(sx: number, sy: number): { x: number; y: number } {
    return {
      x: WORLD_X_MIN + (sx - this.plotLeft) / this.unitX,
      y: (this.plotBottom - sy) / this.unitY,
    };
  }

  private getStretchHandleMathPos(): { x: number; y: number; dx: number } {
    const { a, h, k } = this.params;
    const dx = h + 2 <= 15.2 ? 2 : -2;
    const sx = h + dx;
    const sy = evalParabola(a, h, k, sx);
    return { x: sx, y: sy, dx };
  }

  /**
   * Computes where the catapult sits on the left launch rail (or brass scissor lift)
   * so the launched crate starts directly on the parabola y = a(x - h)^2 + k.
   */
  private getCatapultMathPos(): { x: number; y: number; elevated: boolean } {
    const { a, h, k } = this.params;
    if (a < 0 && k > 0) {
      const intercepts = getXIntercepts(a, h, k);
      if (intercepts) {
        const xLeft = intercepts[0];
        if (xLeft >= 0.45 && xLeft <= Math.min(5.2, h - 0.5)) {
          return { x: xLeft, y: 0, elevated: false };
        }
      }
    }
    const yAtStart = evalParabola(a, h, k, 0.7);
    const clampedY = Math.max(0, Math.min(8.8, yAtStart));
    return { x: 0.7, y: clampedY, elevated: clampedY > 0.15 };
  }

  // ---- Pointer Dragging for Vertex & Stretch Handles ----

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.screenMode !== 'playing' || this.activeCrate || this.pendingVictoryTimer >= 0) return;

    const vScreen = this.mathToScreen(this.params.h, this.params.k);
    const sMath = this.getStretchHandleMathPos();
    const sScreen = this.mathToScreen(sMath.x, Math.max(WORLD_Y_MIN + 0.4, Math.min(WORLD_Y_MAX - 0.2, sMath.y)));

    const distV = Phaser.Math.Distance.Between(pointer.x, pointer.y, vScreen.x, vScreen.y);
    const distS = Phaser.Math.Distance.Between(pointer.x, pointer.y, sScreen.x, sScreen.y);

    const hitRadius = 38; // Generous >= 76px touch diameter
    if (distV <= hitRadius && distV <= distS) {
      this.draggingHandle = 'vertex';
      this.audio?.unlockAndStartBgm();
      this.redrawDynamic();
    } else if (distS <= hitRadius) {
      this.draggingHandle = 'stretch';
      this.audio?.unlockAndStartBgm();
      this.redrawDynamic();
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingHandle || !pointer.isDown) return;

    const m = this.screenToMath(pointer.x, pointer.y);
    if (this.draggingHandle === 'vertex') {
      const newH = roundTo(m.x, 0.25);
      const newK = roundTo(m.y, 0.25);
      this.setParams({ h: newH, k: newK }, 'drag');
    } else if (this.draggingHandle === 'stretch') {
      // y = a * (dx)^2 + k  =>  a = (y - k) / 4
      const rawA = (m.y - this.params.k) / 4;
      const newA = roundTo(rawA, 0.05);
      this.setParams({ a: newA }, 'drag');
    }
  }

  private onPointerUp(): void {
    if (this.draggingHandle) {
      this.draggingHandle = null;
      this.redrawDynamic();
    }
  }

  // ---- Layout & Rendering ----

  private onResize(gameSize: Phaser.Structs.Size): void {
    this.layoutAll(gameSize.width, gameSize.height);
  }

  private rebuildObstacles(): void {
    for (const s of this.spireSprites) s.destroy();
    for (const a of this.archSprites) a.destroy();
    this.spireSprites = [];
    this.archSprites = [];

    const level = this.getCurrentLevel();
    for (const _spire of level.spires) {
      const spr = this.add.image(0, 0, 'rock_spire').setOrigin(0.5, 0.99).setDepth(5);
      this.spireSprites.push(spr);
    }
    if (level.arches) {
      for (const _arch of level.arches) {
        const spr = this.add.image(0, 0, 'rock_spire').setOrigin(0.5, 0.99).setFlipY(true).setDepth(5);
        this.archSprites.push(spr);
      }
    }
  }

  private layoutAll(width: number, height: number): void {
    if (!this.bgSky) return;

    // 1. Background sky cover-fit
    const skyScale = Math.max(width / 2048, height / 1024);
    this.bgSky.setPosition(width * 0.5, height * 0.5).setScale(skyScale);

    // 2. Compute safe plot margins for top HUD and bottom control deck
    const isShort = height < 460;
    const isNarrow = width < 900;
    const topMargin = isShort ? 50 : 66;
    const bottomMargin = isShort ? 78 : isNarrow ? 128 : 96;
    const sideMargin = isNarrow ? 24 : 44;

    this.plotLeft = sideMargin;
    this.plotRight = Math.max(this.plotLeft + 240, width - sideMargin);
    this.plotTop = topMargin;
    const availH = Math.max(180, height - topMargin - bottomMargin);
    const groundFrac = 0.88; // y = 0 sits near bottom of play area
    this.plotBottom = topMargin + availH * groundFrac;

    this.unitX = (this.plotRight - this.plotLeft) / (WORLD_X_MAX - WORLD_X_MIN);
    this.unitY = (this.plotBottom - this.plotTop) / (WORLD_Y_MAX - 0);

    // 3. Pine ridge treeline anchored softly along the valley floor horizon
    const pineH = Math.min(height * 0.34, 230);
    const pineScale = pineH / 1024;
    this.bgPine
      .setPosition(0, this.plotBottom + 24)
      .setSize(width / pineScale, 1024)
      .setScale(pineScale);

    // 4. Valley floor terrain & launch rail
    this.drawTerrain(width, height);

    // 5. Coordinate grid & axis labels
    this.drawGrid();

    // 6. Position rock spires & arches accurately using rock_spire.png opaque body bounds (195x380)
    const level = this.getCurrentLevel();
    level.spires.forEach((spire, i) => {
      const spr = this.spireSprites[i];
      if (!spr) return;
      const base = this.mathToScreen(spire.x, 0);
      const scaleX = (spire.width * this.unitX) / 195;
      const scaleY = (spire.height * this.unitY) / 380;
      spr.setPosition(base.x, base.y + 4).setScale(scaleX, scaleY);
    });

    if (level.arches) {
      level.arches.forEach((arch, i) => {
        const spr = this.archSprites[i];
        if (!spr) return;
        const topScreen = this.mathToScreen(arch.x, arch.topY);
        const hUnits = arch.topY - arch.bottomY;
        const scaleX = (arch.width * this.unitX) / 195;
        const scaleY = (hUnits * this.unitY) / 380;
        spr.setPosition(topScreen.x, topScreen.y - 4).setScale(scaleX, scaleY);
      });
    }

    // 7. Position camp, catapult, crate size
    this.positionCamp();
    this.positionCatapult();

    const crateSize = Math.max(24, Math.min(44, this.unitX * 0.54));
    this.crateSprite.setDisplaySize(crateSize, crateSize);

    // 8. Draw live parabola & handles
    this.redrawDynamic();
  }

  private drawTerrain(width: number, height: number): void {
    this.terrainGfx.clear();
    const y0 = this.plotBottom;

    // Deep slate valley bedrock beneath y = 0
    this.terrainGfx.fillStyle(0x1b2d38, 1);
    this.terrainGfx.fillRect(0, y0, width, height - y0);

    // Rich alpine soil & sunlit grass ridge along y = 0
    this.terrainGfx.fillStyle(0x2c4b43, 1);
    this.terrainGfx.fillRect(0, y0, width, 16);
    this.terrainGfx.fillStyle(0x4f7d57, 1);
    this.terrainGfx.fillRect(0, y0 - 2, width, 6);

    // Wooden & brass launch track rail on the left (x = 0 to 5.4)
    const railStart = this.mathToScreen(0.2, 0);
    const railEnd = this.mathToScreen(5.4, 0);
    this.terrainGfx.fillStyle(0x523723, 1);
    this.terrainGfx.fillRect(railStart.x, y0 - 4, railEnd.x - railStart.x, 8);
    this.terrainGfx.fillStyle(0xd8a645, 0.9);
    this.terrainGfx.fillRect(railStart.x, y0 - 4, railEnd.x - railStart.x, 2.5);
  }

  private drawGrid(): void {
    this.gridGfx.clear();
    for (const lbl of this.gridLabels) lbl.destroy();
    this.gridLabels = [];

    // Subtle translucent grid lines
    for (let x = 0; x <= WORLD_X_MAX; x++) {
      const pTop = this.mathToScreen(x, 10);
      const pBot = this.mathToScreen(x, 0);
      const isMajor = x % 2 === 0;
      this.gridGfx.lineStyle(isMajor ? 1.2 : 0.8, 0xffffff, isMajor ? 0.22 : 0.1);
      this.gridGfx.lineBetween(pTop.x, pTop.y, pBot.x, pBot.y);

      if (isMajor) {
        const t = this.add
          .text(pBot.x, pBot.y + 7, String(x), {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '12px',
            color: '#d8e9f2',
            stroke: '#101d26',
            strokeThickness: 3,
          })
          .setOrigin(0.5, 0)
          .setDepth(4);
        this.gridLabels.push(t);
      }
    }

    for (let y = 0; y <= 10; y++) {
      const pL = this.mathToScreen(0, y);
      const pR = this.mathToScreen(WORLD_X_MAX, y);
      const isAxis = y === 0;
      const isMajor = y % 2 === 0;
      this.gridGfx.lineStyle(
        isAxis ? 2.2 : isMajor ? 1.2 : 0.8,
        isAxis ? 0xf6d57a : 0xffffff,
        isAxis ? 0.72 : isMajor ? 0.22 : 0.1
      );
      this.gridGfx.lineBetween(pL.x, pL.y, pR.x, pR.y);

      if (y > 0 && isMajor) {
        const t = this.add
          .text(pL.x - 8, pL.y, String(y), {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '12px',
            color: '#d8e9f2',
            stroke: '#101d26',
            strokeThickness: 3,
          })
          .setOrigin(1, 0.5)
          .setDepth(4);
        this.gridLabels.push(t);
      }
    }

    // Y-axis line (x = 0)
    const yAxisTop = this.mathToScreen(0, 10.2);
    const yAxisBot = this.mathToScreen(0, 0);
    this.gridGfx.lineStyle(2.2, 0xf6d57a, 0.72);
    this.gridGfx.lineBetween(yAxisTop.x, yAxisTop.y, yAxisBot.x, yAxisBot.y);
  }

  private positionCamp(): void {
    if (!this.campSprite) return;
    const level = this.getCurrentLevel();
    const pos = this.mathToScreen(this.campX, 0);
    const targetW = Math.max(76, level.dropZone.halfWidth * 2 * this.unitX * 0.92);
    // camp.png opaque body width is 338 out of 512
    const scale = Math.min(0.45, targetW / 338);
    this.campSprite.setPosition(pos.x, pos.y + 4).setScale(scale);

    const badgeText = level.dropZone.exactLabel
      ? `TARGET ${level.dropZone.exactLabel}`
      : level.dropZone.driftAmp
        ? `DRIFTING CAMP x=${cleanNum(this.campX, 1)}`
        : `CAMP x=${cleanNum(this.campX, 1)}`;
    this.campLabel
      .setText(badgeText)
      .setPosition(pos.x, pos.y - 224 * scale - 6);
  }

  private positionCatapult(): void {
    if (!this.catapultSprite) return;
    const posMath = this.getCatapultMathPos();
    const pos = this.mathToScreen(posMath.x, posMath.y);
    const ground = this.mathToScreen(posMath.x, 0);
    const scale = Math.max(0.16, Math.min(0.32, (this.unitX * 1.45) / 280));

    // Brass scissor-lift tower if elevated above y = 0
    this.catapultLiftGfx.clear();
    if (posMath.elevated) {
      const topY = pos.y + 2;
      const botY = ground.y;
      const colW = 24;
      this.catapultLiftGfx.lineStyle(3, 0xd19b37, 0.95);
      this.catapultLiftGfx.strokeRect(pos.x - colW / 2, topY, colW, botY - topY);
      const rungs = Math.max(2, Math.floor((botY - topY) / 22));
      for (let i = 0; i < rungs; i++) {
        const yA = topY + ((botY - topY) * i) / rungs;
        const yB = topY + ((botY - topY) * (i + 1)) / rungs;
        this.catapultLiftGfx.lineBetween(pos.x - colW / 2, yA, pos.x + colW / 2, yB);
        this.catapultLiftGfx.lineBetween(pos.x + colW / 2, yA, pos.x - colW / 2, yB);
      }
      this.catapultLiftGfx.fillStyle(0x4f3521, 1);
      this.catapultLiftGfx.fillRect(pos.x - 36, topY - 4, 72, 8);
    }

    const recoilShift = this.catapultRecoil * 6;
    const recoilTilt = -this.catapultRecoil * 0.14;
    this.catapultSprite
      .setPosition(pos.x - recoilShift, pos.y + 4)
      .setScale(scale)
      .setRotation(recoilTilt);

    // Engineer stands beside the catapult on the valley floor
    const engScale = Math.max(0.15, Math.min(0.28, (this.unitY * 1.45) / 233));
    const engX = Math.max(this.plotLeft + 18, pos.x - 140 * scale - 18);
    this.engineerSprite.setPosition(engX, ground.y + 2).setScale(engScale);
  }

  private redrawDynamic(): void {
    if (!this.parabolaGfx || !this.handleGfx) return;
    this.parabolaGfx.clear();
    this.handleGfx.clear();

    const { a, h, k } = this.params;
    const level = this.getCurrentLevel();
    const isDownward = a < 0;

    // 1. Update catapult position along launch rail
    this.positionCatapult();

    // 2. Draw glowing drop-zone landing pad strip on y = 0
    const dzLeft = this.mathToScreen(this.campX - level.dropZone.halfWidth, 0);
    const dzRight = this.mathToScreen(this.campX + level.dropZone.halfWidth, 0);
    this.parabolaGfx.fillStyle(0x38c9b4, 0.28);
    this.parabolaGfx.fillRoundedRect(dzLeft.x, this.plotBottom - 8, dzRight.x - dzLeft.x, 12, 4);
    this.parabolaGfx.lineStyle(2.5, 0x62f5df, 0.95);
    this.parabolaGfx.strokeRoundedRect(dzLeft.x, this.plotBottom - 8, dzRight.x - dzLeft.x, 12, 4);

    // Exact center target tick
    const dzMid = this.mathToScreen(this.campX, 0);
    this.parabolaGfx.lineStyle(2, 0xffcf40, 1);
    this.parabolaGfx.lineBetween(dzMid.x, this.plotBottom - 14, dzMid.x, this.plotBottom + 6);

    // 3. Draw crisp dashed parabola y = a(x - h)^2 + k
    const curveColor = isDownward ? 0xffe066 : 0xff7854;
    const stepX = 0.08;
    let dashDist = 0;
    let prevScreen: { x: number; y: number } | null = null;

    for (let x = WORLD_X_MIN; x <= WORLD_X_MAX; x += stepX) {
      const y = evalParabola(a, h, k, x);
      const inBounds = y >= WORLD_Y_MIN && y <= WORLD_Y_MAX + 0.5;
      if (!inBounds) {
        prevScreen = null;
        continue;
      }
      const cur = this.mathToScreen(x, y);
      if (prevScreen) {
        const segLen = Phaser.Math.Distance.Between(prevScreen.x, prevScreen.y, cur.x, cur.y);
        const drawOn = Math.floor(dashDist / 12) % 2 === 0;
        if (drawOn) {
          // Dark contrast halo for crisp legibility over sky & mountains
          this.parabolaGfx.lineStyle(5.5, 0x101c24, 0.55);
          this.parabolaGfx.lineBetween(prevScreen.x, prevScreen.y, cur.x, cur.y);
          this.parabolaGfx.lineStyle(3, curveColor, 0.96);
          this.parabolaGfx.lineBetween(prevScreen.x, prevScreen.y, cur.x, cur.y);
        }
        dashDist += segLen;
      }
      prevScreen = cur;
    }

    // 4. Highlight x-intercepts on y = 0
    const intercepts = getXIntercepts(a, h, k);
    if (intercepts && isDownward) {
      const [x1, x2] = intercepts;
      const drawDiamond = (mx: number, fill: number) => {
        if (mx < WORLD_X_MIN || mx > WORLD_X_MAX) return;
        const p = this.mathToScreen(mx, 0);
        this.handleGfx.fillStyle(fill, 1);
        this.handleGfx.lineStyle(2, 0x13202a, 1);
        this.handleGfx.beginPath();
        this.handleGfx.moveTo(p.x, p.y - 8);
        this.handleGfx.lineTo(p.x + 8, p.y);
        this.handleGfx.lineTo(p.x, p.y + 8);
        this.handleGfx.lineTo(p.x - 8, p.y);
        this.handleGfx.closePath();
        this.handleGfx.fillPath();
        this.handleGfx.strokePath();
      };
      drawDiamond(x1, 0xf6d57a);
      const inCamp = Math.abs(x2 - this.campX) <= level.dropZone.halfWidth;
      drawDiamond(x2, inCamp ? 0x38f2c8 : 0xffcf40);

      if (x2 >= WORLD_X_MIN && x2 <= WORLD_X_MAX) {
        const p2 = this.mathToScreen(x2, 0);
        this.interceptLabel
          .setVisible(true)
          .setText(`x₂=${formatNum(x2)}`)
          .setColor(inCamp ? '#78ffe4' : '#ffe58f')
          .setPosition(
            Math.max(this.plotLeft + 36, Math.min(this.plotRight - 36, p2.x)),
            p2.y + 22
          );
      } else {
        this.interceptLabel.setVisible(false);
      }
    } else {
      this.interceptLabel.setVisible(false);
    }

    // 5. Vertex Handle (h, k) & Stretch Handle (a)
    const vScreen = this.mathToScreen(h, k);
    const sMath = this.getStretchHandleMathPos();
    const clampedSY = Math.max(WORLD_Y_MIN + 0.4, Math.min(WORLD_Y_MAX - 0.2, sMath.y));
    const sScreen = this.mathToScreen(sMath.x, clampedSY);

    // Dashed guide bracket connecting Vertex (h, k) to Stretch Handle (a)
    this.handleGfx.lineStyle(1.8, 0x38c9b4, 0.65);
    this.handleGfx.lineBetween(vScreen.x, vScreen.y, sScreen.x, vScreen.y);
    this.handleGfx.lineBetween(sScreen.x, vScreen.y, sScreen.x, sScreen.y);

    // Axis of symmetry subtle vertical guide
    this.handleGfx.lineStyle(1.2, 0xf6d57a, 0.35);
    this.handleGfx.lineBetween(vScreen.x, vScreen.y, vScreen.x, this.plotBottom);

    // Vertex brass knob
    const vRad = this.draggingHandle === 'vertex' ? 15 : 12.5;
    this.handleGfx.fillStyle(0x16222c, 0.9);
    this.handleGfx.fillCircle(vScreen.x, vScreen.y, vRad + 3);
    this.handleGfx.fillStyle(0xf6d57a, 1);
    this.handleGfx.fillCircle(vScreen.x, vScreen.y, vRad);
    this.handleGfx.lineStyle(2.5, 0x6e4710, 1);
    this.handleGfx.strokeCircle(vScreen.x, vScreen.y, vRad);
    this.handleGfx.fillStyle(0x2d1e0d, 1);
    this.handleGfx.fillCircle(vScreen.x, vScreen.y, 4);

    this.vertexLabel
      .setText(`V(${formatNum(h)}, ${formatNum(k)})`)
      .setPosition(
        Math.max(this.plotLeft + 54, Math.min(this.plotRight - 54, vScreen.x)),
        Math.max(this.plotTop + 26, vScreen.y - 18)
      );

    // Stretch (a) teal brass knob
    const sRad = this.draggingHandle === 'stretch' ? 13.5 : 11;
    const sColor = isDownward ? 0x38c9b4 : 0xff7854;
    this.handleGfx.fillStyle(0x12222b, 0.9);
    this.handleGfx.fillCircle(sScreen.x, sScreen.y, sRad + 3);
    this.handleGfx.fillStyle(sColor, 1);
    this.handleGfx.fillCircle(sScreen.x, sScreen.y, sRad);
    this.handleGfx.lineStyle(2.5, 0x0e3b38, 1);
    this.handleGfx.strokeCircle(sScreen.x, sScreen.y, sRad);
    this.handleGfx.fillStyle(0xffffff, 0.95);
    this.handleGfx.fillCircle(sScreen.x, sScreen.y, 3.5);

    const labelOnRight = sScreen.x < this.plotRight - 96;
    this.stretchLabel
      .setOrigin(labelOnRight ? 0 : 1, 0.5)
      .setText(`a=${formatNum(a)}`)
      .setPosition(sScreen.x + (labelOnRight ? 18 : -18), sScreen.y);
  }
}
