import Phaser from 'phaser';
import type EventEmitter from 'eventemitter3';
import { gameAudio } from '../audio';
import { isPointSafe, sampleUniformInShape, SECTORS } from '../sectors';
import type {
  DimensionCallout,
  GeoShape,
  ScreenMode,
  SectorDef,
  SimCompletePayload,
  SimLiveUpdate,
  Vec2,
} from '../types';

const TOTAL_DROPS = 500;
const SPAWN_DURATION = 2.45; // seconds over which 500 drops release
const FLIGHT_DURATION = 0.58; // seconds each parachute drifts before touchdown

interface ScheduledDrop {
  targetKm: Vec2;
  targetPx: Vec2;
  isHit: boolean;
  spawnTime: number;
  swayPhase: number;
  swayAmp: number;
  spawned: boolean;
  landed: boolean;
}

interface ActiveParachute {
  sprite: Phaser.GameObjects.Image;
  drop: ScheduledDrop;
  startX: number;
  startY: number;
  elapsed: number;
}

interface TouchdownRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

interface SuccessRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
  delay: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: number;
  rot: number;
}

interface DemoChute {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

export class MarsMapScene extends Phaser.Scene {
  private bus!: EventEmitter;
  private sector: SectorDef = SECTORS[0];
  private mode: ScreenMode = 'title';
  private predictedPct = 50;

  // Map transform (km -> screen px)
  private mapCenterX = 480;
  private mapCenterY = 360;
  private pxPerKm = 22;
  private mapRect = { x: 20, y: 70, w: 800, h: 600 };

  // Display layers
  private terrainTile!: Phaser.GameObjects.TileSprite;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private zoneGraphics!: Phaser.GameObjects.Graphics;
  private dotsGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private calloutGroup!: Phaser.GameObjects.Container;
  private windBadge!: Phaser.GameObjects.Container;
  private roverSprite!: Phaser.GameObjects.Image;

  // Parachute pool & simulation state
  private chutePool: Phaser.GameObjects.Image[] = [];
  private activeChutes: ActiveParachute[] = [];
  private scheduledDrops: ScheduledDrop[] = [];
  private simTime = 0;
  private landedCount = 0;
  private hitCount = 0;
  private lastHudEmitLanded = -1;

  // Visual effects
  private ripples: TouchdownRipple[] = [];
  private successRings: SuccessRing[] = [];
  private sparkles: SparkleParticle[] = [];
  private demoChutes: DemoChute[] = [];
  private pulseTime = 0;

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'MarsMapScene' });
  }

  init(data: { bus?: EventEmitter; sectorId?: number }): void {
    if (data?.bus) {
      this.bus = data.bus;
    }
    const found = SECTORS.find((s) => s.id === (data?.sectorId ?? 1));
    this.sector = found ?? SECTORS[0];
    this.mode = 'title';
    this.predictedPct = this.sector.defaultGuessPct;
    this.activeChutes = [];
    this.scheduledDrops = [];
    this.ripples = [];
    this.successRings = [];
    this.sparkles = [];
    this.demoChutes = [];
    this.chutePool = [];
    this.simTime = 0;
    this.landedCount = 0;
    this.hitCount = 0;
    this.lastHudEmitLanded = -1;
    this.pulseTime = 0;
  }

  preload(): void {
    if (!this.textures.exists('mars_terrain')) {
      this.load.image('mars_terrain', 'assets/backgrounds/mars_terrain.png');
    }
    if (!this.textures.exists('parachute_probe')) {
      this.load.image('parachute_probe', 'assets/sprites/parachute_probe.png');
    }
    if (!this.textures.exists('lander_rover')) {
      this.load.image('lander_rover', 'assets/sprites/lander_rover.png');
    }
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.terrainTile = this.add
      .tileSprite(0, 0, w, h, 'mars_terrain')
      .setOrigin(0, 0)
      .setDepth(0);
    // Subtle dark-rust tint so bright green/amber telemetry pops crisply
    this.terrainTile.setTint(0xd8a894);

    this.gridGraphics = this.add.graphics().setDepth(2);
    this.zoneGraphics = this.add.graphics().setDepth(4);
    this.dotsGraphics = this.add.graphics().setDepth(6);
    this.fxGraphics = this.add.graphics().setDepth(9);
    this.calloutGroup = this.add.container(0, 0).setDepth(10);
    this.windBadge = this.add.container(0, 0).setDepth(11);

    // Pre-allocate parachute sprite pool (reused across all 500 drops)
    this.chutePool = [];
    for (let i = 0; i < 110; i++) {
      const img = this.add
        .image(-200, -200, 'parachute_probe')
        .setDepth(8)
        .setVisible(false);
      this.chutePool.push(img);
    }

    // Hero rover sprite (appears on sector clear)
    this.roverSprite = this.add
      .image(-200, -200, 'lander_rover')
      .setDepth(12)
      .setVisible(false);

    // Ambient title-screen drifting parachutes
    this.initDemoChutes();
    this.buildWindBadge();

    this.computeLayout();
    this.redrawSector();

    this.resizeHandler = () => {
      if (!this.scene || !this.scene.isActive()) return;
      this.computeLayout();
      this.redrawSector();
      this.reprojectLandedDots();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.bus?.emit('scene:ready');
  }

  private initDemoChutes(): void {
    this.demoChutes = [];
    for (let i = 0; i < 8; i++) {
      const sprite = this.add
        .image(
          Math.random() * this.scale.width,
          Math.random() * this.scale.height,
          'parachute_probe',
        )
        .setDepth(7)
        .setScale(0.11 + Math.random() * 0.04)
        .setAlpha(0.72);
      this.demoChutes.push({
        sprite,
        x: sprite.x,
        y: sprite.y,
        vx: 16 + Math.random() * 14,
        vy: 22 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private buildWindBadge(): void {
    this.windBadge.removeAll(true);
    const bg = this.add.graphics();
    bg.fillStyle(0x0c121b, 0.84);
    bg.lineStyle(1, 0xff9e44, 0.45);
    bg.fillRoundedRect(0, 0, 148, 28, 6);
    bg.strokeRoundedRect(0, 0, 148, 28, 6);

    const txt = this.add
      .text(10, 6, 'WIND SE 12 m/s ↘', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#ffd2a6',
      })
      .setResolution(2);

    this.windBadge.add([bg, txt]);
  }

  private computeLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    if (this.terrainTile) {
      this.terrainTile.setSize(w, h);
    }

    const isPortrait = w < 680;
    const topPad = w < 680 ? 58 : 66;
    const sideDockW = isPortrait ? 0 : w >= 980 ? 336 : 292;
    const bottomDockH = isPortrait ? 236 : 16;

    const leftPad = 18;
    const rightPad = sideDockW + 18;

    const availW = Math.max(220, w - leftPad - rightPad);
    const availH = Math.max(180, h - topPad - bottomDockH);

    this.mapRect = { x: leftPad, y: topPad, w: availW, h: availH };
    this.mapCenterX = leftPad + availW * 0.5;
    this.mapCenterY = topPad + availH * 0.5;

    const padFactor = 0.86;
    const scaleX = (availW * padFactor) / (this.sector.extentHalfW * 2);
    const scaleY = (availH * padFactor) / (this.sector.extentHalfH * 2);
    this.pxPerKm = Math.max(6, Math.min(scaleX, scaleY));

    if (this.windBadge) {
      this.windBadge.setPosition(
        this.mapRect.x + 8,
        this.mapRect.y + this.mapRect.h - 34,
      );
      this.windBadge.setVisible(this.mode !== 'title');
    }
  }

  private kmToPx(p: Vec2): Vec2 {
    return {
      x: this.mapCenterX + p.x * this.pxPerKm,
      y: this.mapCenterY + p.y * this.pxPerKm,
    };
  }

  public setMode(nextMode: ScreenMode): void {
    this.mode = nextMode;
    const showDemo = nextMode === 'title';
    for (const d of this.demoChutes) {
      d.sprite.setVisible(showDemo);
    }
    if (this.windBadge) {
      this.windBadge.setVisible(!showDemo);
    }
    if (nextMode === 'playing') {
      this.clearSimulationVisuals();
    }
  }

  public loadSector(sectorId: number): void {
    const found = SECTORS.find((s) => s.id === sectorId);
    if (!found) return;
    this.sector = found;
    this.predictedPct = found.defaultGuessPct;
    this.clearSimulationVisuals();
    this.computeLayout();
    this.redrawSector();
  }

  public setPrediction(pct: number): void {
    this.predictedPct = Math.max(0, Math.min(100, pct));
  }

  public getSector(): SectorDef {
    return this.sector;
  }

  public getTelemetry(): { landed: number; hits: number; mode: ScreenMode } {
    return {
      landed: this.landedCount,
      hits: this.hitCount,
      mode: this.mode,
    };
  }

  public clearSimulationVisuals(): void {
    this.scheduledDrops = [];
    for (const c of this.activeChutes) {
      c.sprite.setVisible(false);
    }
    this.activeChutes = [];
    this.ripples = [];
    this.successRings = [];
    this.sparkles = [];
    this.simTime = 0;
    this.landedCount = 0;
    this.hitCount = 0;
    this.lastHudEmitLanded = -1;
    if (this.dotsGraphics) this.dotsGraphics.clear();
    if (this.fxGraphics) this.fxGraphics.clear();
    if (this.roverSprite) this.roverSprite.setVisible(false);
  }

  public startSimulation(predictedPct: number): void {
    this.predictedPct = Math.max(0, Math.min(100, predictedPct));
    this.clearSimulationVisuals();
    this.mode = 'simulating';
    for (const d of this.demoChutes) d.sprite.setVisible(false);
    if (this.windBadge) this.windBadge.setVisible(true);

    // Pre-sample 500 uniformly distributed drop coordinates inside the bounding shape
    this.scheduledDrops = [];
    for (let i = 0; i < TOTAL_DROPS; i++) {
      const targetKm = sampleUniformInShape(this.sector.bounding, Math.random);
      const targetPx = this.kmToPx(targetKm);
      const isHit = isPointSafe(targetKm, this.sector);
      // Slight jittered wave release over SPAWN_DURATION
      const spawnTime =
        (i / TOTAL_DROPS) * SPAWN_DURATION + (Math.random() - 0.5) * 0.04;
      this.scheduledDrops.push({
        targetKm,
        targetPx,
        isHit,
        spawnTime: Math.max(0, spawnTime),
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 3 + Math.random() * 5,
        spawned: false,
        landed: false,
      });
    }

    gameAudio.playLaunch();
    this.bus?.emit('sim:live', {
      landed: 0,
      total: TOTAL_DROPS,
      hits: 0,
      empiricalPct: 0,
    } satisfies SimLiveUpdate);
  }

  /** Step simulation deterministically (also used by window.game.sim) */
  public stepSimulation(dt: number): void {
    this.pulseTime += dt;

    if (this.mode === 'title') {
      const w = this.scale.width;
      const h = this.scale.height;
      for (const d of this.demoChutes) {
        d.phase += dt * 1.8;
        d.x += (d.vx + Math.sin(d.phase) * 8) * dt;
        d.y += d.vy * dt;
        if (d.x > w + 40) d.x = -40;
        if (d.y > h + 40) {
          d.y = -40;
          d.x = Math.random() * w;
        }
        d.sprite.setPosition(d.x, d.y);
        d.sprite.setRotation(Math.sin(d.phase) * 0.14);
      }
      return;
    }

    // Update active simulation drops
    if (this.mode === 'simulating') {
      this.simTime += dt;

      // Spawn scheduled drops whose spawnTime has elapsed
      for (let i = 0; i < this.scheduledDrops.length; i++) {
        const drop = this.scheduledDrops[i];
        if (!drop.spawned && this.simTime >= drop.spawnTime) {
          drop.spawned = true;
          const sprite = this.acquireChute();
          if (sprite) {
            const startX = drop.targetPx.x - 28 - Math.random() * 16;
            const startY = drop.targetPx.y - 36 - Math.random() * 18;
            sprite
              .setPosition(startX, startY)
              .setScale(0.115)
              .setAlpha(0.95)
              .setVisible(true);
            this.activeChutes.push({
              sprite,
              drop,
              startX,
              startY,
              elapsed: 0,
            });
          } else {
            // Pool momentarily full (e.g. huge dt in sim()): land immediately
            this.onDropLanded(drop);
          }
        }
      }

      // Advance drifting parachutes
      for (let i = this.activeChutes.length - 1; i >= 0; i--) {
        const c = this.activeChutes[i];
        c.elapsed += dt;
        const t = Math.min(1, c.elapsed / FLIGHT_DURATION);
        // Smooth ease-out descent
        const ease = 1 - Math.pow(1 - t, 2);
        const sway =
          Math.sin(c.drop.swayPhase + t * Math.PI * 2.5) *
          c.drop.swayAmp *
          (1 - t);
        const x = Phaser.Math.Linear(c.startX, c.drop.targetPx.x, ease) + sway;
        const y = Phaser.Math.Linear(c.startY, c.drop.targetPx.y, ease);
        const scale = Phaser.Math.Linear(0.115, 0.055, ease);

        c.sprite.setPosition(x, y);
        c.sprite.setScale(scale);
        c.sprite.setRotation(Math.sin(c.drop.swayPhase + t * 6) * 0.18);
        c.sprite.setAlpha(t > 0.85 ? 1 - (t - 0.85) * 3 : 0.96);

        if (t >= 1) {
          c.sprite.setVisible(false);
          this.activeChutes.splice(i, 1);
          this.onDropLanded(c.drop);
        }
      }

      // Emit live HUD update
      if (this.landedCount !== this.lastHudEmitLanded) {
        this.lastHudEmitLanded = this.landedCount;
        const empiricalPct =
          this.landedCount > 0 ? (this.hitCount / this.landedCount) * 100 : 0;
        this.bus?.emit('sim:live', {
          landed: this.landedCount,
          total: TOTAL_DROPS,
          hits: this.hitCount,
          empiricalPct,
        } satisfies SimLiveUpdate);
      }

      // Check completion
      if (this.landedCount >= TOTAL_DROPS) {
        this.finishSimulation();
      }
    }

    // Update FX (ripples, success confirmation rings, sparkles)
    this.updateEffects(dt);
  }

  private acquireChute(): Phaser.GameObjects.Image | null {
    for (let i = 0; i < this.chutePool.length; i++) {
      if (!this.chutePool[i].visible) {
        return this.chutePool[i];
      }
    }
    return null;
  }

  private onDropLanded(drop: ScheduledDrop): void {
    if (drop.landed) return;
    drop.landed = true;
    this.landedCount++;
    if (drop.isHit) {
      this.hitCount++;
      gameAudio.playDropHit();
    } else {
      gameAudio.playDropMiss();
    }

    // Paint persistent landing dot
    const r = Math.max(2.1, Math.min(3.4, this.pxPerKm * 0.11));
    if (drop.isHit) {
      this.dotsGraphics.fillStyle(0x10b981, 0.92);
      this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r);
      this.dotsGraphics.fillStyle(0xd1fae5, 0.95);
      this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.42);
    } else {
      this.dotsGraphics.fillStyle(0xf97316, 0.62);
      this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.82);
    }

    // Add brief touchdown ripple (cap active ripples for performance)
    if (this.ripples.length < 36) {
      this.ripples.push({
        x: drop.targetPx.x,
        y: drop.targetPx.y,
        radius: 2,
        maxRadius: drop.isHit ? 14 : 9,
        alpha: drop.isHit ? 0.85 : 0.5,
        color: drop.isHit ? 0x34d399 : 0xfb923c,
      });
    }
  }

  private finishSimulation(): void {
    this.mode = 'result';
    const empiricalPct = (this.hitCount / TOTAL_DROPS) * 100;
    const exactPct = this.sector.exactPct;
    const errorPct = Math.abs(this.predictedPct - exactPct);
    const success = errorPct <= this.sector.tolerancePct;

    let stars = 0;
    let scoreAwarded = 0;
    if (success) {
      if (errorPct <= 0.6) stars = 3;
      else if (errorPct <= 1.6) stars = 2;
      else stars = 1;
      scoreAwarded = Math.round(500 + stars * 250 + Math.max(0, 200 - errorPct * 50));
      gameAudio.playSuccess();
      this.triggerSuccessFlare();
    } else {
      gameAudio.playFail();
    }

    const payload: SimCompletePayload = {
      sectorId: this.sector.id,
      predictedPct: this.predictedPct,
      exactPct,
      empiricalPct,
      hits: this.hitCount,
      total: TOTAL_DROPS,
      errorPct,
      tolerancePct: this.sector.tolerancePct,
      success,
      stars,
      scoreAwarded,
      unlockedNext: success && this.sector.id < SECTORS.length,
    };

    this.bus?.emit('sim:complete', payload);
  }

  private triggerSuccessFlare(): void {
    // 1. Expanding green confirmation rings washing over each safe target zone
    for (const target of this.sector.targets) {
      let centerKm: Vec2;
      let baseR: number;
      if (target.kind === 'circle') {
        centerKm = { x: target.cx, y: target.cy };
        baseR = target.radius * this.pxPerKm;
      } else if (target.kind === 'rect') {
        centerKm = { x: target.cx, y: target.cy };
        baseR = Math.hypot(target.width, target.height) * 0.45 * this.pxPerKm;
      } else {
        centerKm = {
          x: (target.a.x + target.b.x + target.c.x) / 3,
          y: (target.a.y + target.b.y + target.c.y) / 3,
        };
        baseR = Math.max(target.base, target.height) * 0.48 * this.pxPerKm;
      }
      const cPx = this.kmToPx(centerKm);

      for (let wave = 0; wave < 4; wave++) {
        this.successRings.push({
          x: cPx.x,
          y: cPx.y,
          radius: baseR * 0.15,
          maxRadius: baseR * (1.45 + wave * 0.25),
          alpha: 0.95,
          lineWidth: 4.5 - wave * 0.6,
          delay: wave * 0.16,
        });
      }

      // 2. Sparkles washing across the target zone
      for (let i = 0; i < 42; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * baseR * 0.95;
        const speed = 28 + Math.random() * 88;
        this.sparkles.push({
          x: cPx.x + Math.cos(angle) * dist * 0.5,
          y: cPx.y + Math.sin(angle) * dist * 0.5,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 4.5,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.85,
          color: i % 3 === 0 ? 0xfef08a : i % 2 === 0 ? 0x6ee7b7 : 0x34d399,
          rot: Math.random() * Math.PI,
        });
      }
    }

    // 3. Deploy hero lander rover onto safe target spot
    const roverPos = this.kmToPx(this.sector.roverLandingKm);
    const roverScale = Math.max(0.14, Math.min(0.24, (this.pxPerKm * 2.3) / 256));
    this.roverSprite
      .setPosition(roverPos.x, roverPos.y)
      .setScale(roverScale * 2.1)
      .setAlpha(0)
      .setVisible(true);

    this.tweens.add({
      targets: this.roverSprite,
      scale: roverScale,
      alpha: 1,
      duration: 520,
      ease: 'Back.easeOut',
    });
  }

  private updateEffects(dt: number): void {
    this.fxGraphics.clear();

    // Touchdown ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.radius += dt * 42;
      rp.alpha -= dt * 2.6;
      if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }
      this.fxGraphics.lineStyle(1.5, rp.color, rp.alpha);
      this.fxGraphics.strokeCircle(rp.x, rp.y, rp.radius);
    }

    // Celebratory green confirmation rings
    for (let i = this.successRings.length - 1; i >= 0; i--) {
      const ring = this.successRings[i];
      if (ring.delay > 0) {
        ring.delay -= dt;
        continue;
      }
      ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 3.8) + dt * 48;
      ring.alpha -= dt * 0.85;
      if (ring.alpha <= 0.02 || ring.radius >= ring.maxRadius) {
        this.successRings.splice(i, 1);
        continue;
      }
      // Soft green glow wash + crisp confirmation ring
      this.fxGraphics.lineStyle(ring.lineWidth + 4, 0x10b981, ring.alpha * 0.28);
      this.fxGraphics.strokeCircle(ring.x, ring.y, ring.radius);
      this.fxGraphics.lineStyle(ring.lineWidth, 0x6ee7b7, ring.alpha);
      this.fxGraphics.strokeCircle(ring.x, ring.y, ring.radius);
    }

    // Celebratory 4-point sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      sp.rot += dt * 3.5;

      const t = sp.life / sp.maxLife;
      const alpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
      const s = sp.size * (1 - t * 0.35);

      this.fxGraphics.fillStyle(sp.color, alpha);
      // Draw crisp 4-point diamond star
      this.fxGraphics.beginPath();
      for (let p = 0; p < 8; p++) {
        const ang = sp.rot + (p * Math.PI) / 4;
        const rad = p % 2 === 0 ? s * 1.6 : s * 0.42;
        const px = sp.x + Math.cos(ang) * rad;
        const py = sp.y + Math.sin(ang) * rad;
        if (p === 0) this.fxGraphics.moveTo(px, py);
        else this.fxGraphics.lineTo(px, py);
      }
      this.fxGraphics.closePath();
      this.fxGraphics.fillPath();
    }
  }

  private reprojectLandedDots(): void {
    if (!this.dotsGraphics || this.scheduledDrops.length === 0) return;
    this.dotsGraphics.clear();
    const r = Math.max(2.1, Math.min(3.4, this.pxPerKm * 0.11));
    for (const drop of this.scheduledDrops) {
      drop.targetPx = this.kmToPx(drop.targetKm);
      if (!drop.landed) continue;
      if (drop.isHit) {
        this.dotsGraphics.fillStyle(0x10b981, 0.92);
        this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r);
        this.dotsGraphics.fillStyle(0xd1fae5, 0.95);
        this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.42);
      } else {
        this.dotsGraphics.fillStyle(0xf97316, 0.62);
        this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.82);
      }
    }
    if (this.roverSprite && this.roverSprite.visible) {
      const pos = this.kmToPx(this.sector.roverLandingKm);
      this.roverSprite.setPosition(pos.x, pos.y);
    }
  }

  private redrawSector(): void {
    this.drawSurveyGrid();
    this.drawZones();
    this.drawCallouts();
  }

  private drawSurveyGrid(): void {
    const g = this.gridGraphics;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    // Subtle dark editorial vignette around outer edges
    g.fillStyle(0x0b0706, 0.26);
    g.fillRect(0, 0, w, h);

    // Subtle orbital coordinate grid spaced every 5 km
    const stepPx = Math.max(24, this.pxPerKm * 5);
    g.lineStyle(1, 0xffcfb0, 0.11);

    for (let x = this.mapCenterX % stepPx; x < w; x += stepPx) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.strokePath();
    }
    for (let y = this.mapCenterY % stepPx; y < h; y += stepPx) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.strokePath();
    }

    // Subtle crosshair ticks at map center
    g.lineStyle(1, 0xffd2a6, 0.25);
    g.beginPath();
    g.moveTo(this.mapCenterX - 10, this.mapCenterY);
    g.lineTo(this.mapCenterX + 10, this.mapCenterY);
    g.moveTo(this.mapCenterX, this.mapCenterY - 10);
    g.lineTo(this.mapCenterX, this.mapCenterY + 10);
    g.strokePath();
  }

  private drawZones(): void {
    const g = this.zoneGraphics;
    g.clear();

    // 1. Total Bounding Region (rocky hazard corridor)
    this.fillGeoShape(g, this.sector.bounding, 0x3b130a, 0.44);
    this.strokeGeoShape(g, this.sector.bounding, 0xff9e44, 2.8, 0.95);
    // Subtle outer glow
    this.strokeGeoShape(g, this.sector.bounding, 0xff9e44, 7.5, 0.18);

    // 2. Safe Target Zone(s)
    for (const target of this.sector.targets) {
      this.fillGeoShape(g, target, 0x059669, 0.34);
      this.strokeGeoShape(g, target, 0x34d399, 2.8, 0.98);
      this.strokeGeoShape(g, target, 0x6ee7b7, 7.5, 0.2);

      // Subtle concentric inner contour ring for circles
      if (target.kind === 'circle') {
        const c = this.kmToPx({ x: target.cx, y: target.cy });
        const r = target.radius * this.pxPerKm;
        g.lineStyle(1, 0xa7f3d0, 0.35);
        g.strokeCircle(c.x, c.y, r * 0.72);
        g.strokeCircle(c.x, c.y, r * 0.42);
      }
    }

    // 3. Optional Rocky Hazard Cutout(s) (Sector 6)
    for (const hazard of this.sector.hazards) {
      this.fillGeoShape(g, hazard, 0x7f1d1d, 0.68);
      this.strokeGeoShape(g, hazard, 0xf87171, 2.6, 0.95);
      // Inner warning X / ring
      if (hazard.kind === 'circle') {
        const c = this.kmToPx({ x: hazard.cx, y: hazard.cy });
        const r = hazard.radius * this.pxPerKm;
        g.lineStyle(1.4, 0xfca5a5, 0.45);
        g.strokeCircle(c.x, c.y, r * 0.62);
      }
    }
  }

  private fillGeoShape(
    g: Phaser.GameObjects.Graphics,
    s: GeoShape,
    color: number,
    alpha: number,
  ): void {
    g.fillStyle(color, alpha);
    if (s.kind === 'rect') {
      const tl = this.kmToPx({
        x: s.cx - s.width * 0.5,
        y: s.cy - s.height * 0.5,
      });
      g.fillRect(tl.x, tl.y, s.width * this.pxPerKm, s.height * this.pxPerKm);
    } else if (s.kind === 'circle') {
      const c = this.kmToPx({ x: s.cx, y: s.cy });
      g.fillCircle(c.x, c.y, s.radius * this.pxPerKm);
    } else {
      const a = this.kmToPx(s.a);
      const b = this.kmToPx(s.b);
      const c = this.kmToPx(s.c);
      g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
    }
  }

  private strokeGeoShape(
    g: Phaser.GameObjects.Graphics,
    s: GeoShape,
    color: number,
    lineWidth: number,
    alpha: number,
  ): void {
    g.lineStyle(lineWidth, color, alpha);
    if (s.kind === 'rect') {
      const tl = this.kmToPx({
        x: s.cx - s.width * 0.5,
        y: s.cy - s.height * 0.5,
      });
      g.strokeRect(tl.x, tl.y, s.width * this.pxPerKm, s.height * this.pxPerKm);
    } else if (s.kind === 'circle') {
      const c = this.kmToPx({ x: s.cx, y: s.cy });
      g.strokeCircle(c.x, c.y, s.radius * this.pxPerKm);
    } else {
      const a = this.kmToPx(s.a);
      const b = this.kmToPx(s.b);
      const c = this.kmToPx(s.c);
      g.strokeTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
    }
  }

  private drawCallouts(): void {
    this.calloutGroup.removeAll(true);
    const lineGfx = this.add.graphics();
    this.calloutGroup.add(lineGfx);

    const isCompact = this.scale.width < 720;
    const fontSize = isCompact ? '11px' : '12px';

    for (const c of this.sector.callouts) {
      this.renderSingleCallout(lineGfx, c, fontSize);
    }

    // Subtle zone title tags (e.g., SAFE CRATER / ROCK SPIRE)
    for (const t of this.sector.targets) {
      if (!t.label) continue;
      let posKm: Vec2;
      if (t.kind === 'circle') posKm = { x: t.cx, y: t.cy + t.radius * 0.52 };
      else if (t.kind === 'rect') posKm = { x: t.cx, y: t.cy + t.height * 0.36 };
      else {
        posKm = {
          x: (t.a.x + t.b.x + t.c.x) / 3,
          y: (t.a.y + t.b.y + t.c.y) / 3 + 1.8,
        };
      }
      const p = this.kmToPx(posKm);
      const tag = this.add
        .text(p.x, p.y, t.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? '10px' : '11px',
          fontStyle: 'bold',
          color: '#a7f3d0',
          stroke: '#06281e',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setResolution(2);
      this.calloutGroup.add(tag);
    }

    for (const h of this.sector.hazards) {
      if (!h.label || h.kind !== 'circle') continue;
      const p = this.kmToPx({ x: h.cx, y: h.cy - 1.5 });
      const tag = this.add
        .text(p.x, p.y, h.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? '9px' : '10px',
          fontStyle: 'bold',
          color: '#fecaca',
          stroke: '#450a0a',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setResolution(2);
      this.calloutGroup.add(tag);
    }
  }

  private renderSingleCallout(
    g: Phaser.GameObjects.Graphics,
    c: DimensionCallout,
    fontSize: string,
  ): void {
    const p1 = this.kmToPx(c.from);
    const p2 = this.kmToPx(c.to);

    const palette =
      c.color === 'target'
        ? { stroke: 0x6ee7b7, text: '#a7f3d0', border: 0x34d399 }
        : c.color === 'hazard'
          ? { stroke: 0xfca5a5, text: '#fecaca', border: 0xf87171 }
          : { stroke: 0xffb870, text: '#ffdfbf', border: 0xff9e44 };

    g.lineStyle(1.8, palette.stroke, 0.92);

    if (c.dashed) {
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const steps = Math.max(4, Math.floor(dist / 8));
      for (let i = 0; i < steps; i += 2) {
        const t0 = i / steps;
        const t1 = Math.min(1, (i + 1) / steps);
        g.beginPath();
        g.moveTo(Phaser.Math.Linear(p1.x, p2.x, t0), Phaser.Math.Linear(p1.y, p2.y, t0));
        g.lineTo(Phaser.Math.Linear(p1.x, p2.x, t1), Phaser.Math.Linear(p1.y, p2.y, t1));
        g.strokePath();
      }
    } else {
      g.beginPath();
      g.moveTo(p1.x, p1.y);
      g.lineTo(p2.x, p2.y);
      g.strokePath();
    }

    // End ticks perpendicular to dimension line
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * 5;
    const ny = (dx / len) * 5;
    g.beginPath();
    g.moveTo(p1.x - nx, p1.y - ny);
    g.lineTo(p1.x + nx, p1.y + ny);
    g.moveTo(p2.x - nx, p2.y - ny);
    g.lineTo(p2.x + nx, p2.y + ny);
    g.strokePath();

    // Label pill
    const midX = (p1.x + p2.x) * 0.5 + (c.labelOffset?.x ?? 0) * this.pxPerKm;
    const midY = (p1.y + p2.y) * 0.5 + (c.labelOffset?.y ?? 0) * this.pxPerKm;

    const txt = this.add
      .text(midX, midY, c.text, {
        fontFamily: '"Space Mono", monospace',
        fontSize,
        fontStyle: 'bold',
        color: palette.text,
      })
      .setOrigin(0.5)
      .setResolution(2);

    const padX = 7;
    const padY = 3;
    const bw = txt.width + padX * 2;
    const bh = txt.height + padY * 2;

    const pill = this.add.graphics();
    pill.fillStyle(0x0b111a, 0.9);
    pill.lineStyle(1.2, palette.border, 0.85);
    pill.fillRoundedRect(midX - bw * 0.5, midY - bh * 0.5, bw, bh, 5);
    pill.strokeRoundedRect(midX - bw * 0.5, midY - bh * 0.5, bw, bh, 5);

    this.calloutGroup.add([pill, txt]);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }
}
