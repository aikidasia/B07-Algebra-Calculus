import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import type { ArchSlotPoint, BridgeLayout, SlotState } from '../types';

export interface DeductionLink {
  fromSlot: number;
  toSlot: number;
}

interface DebrisChunk {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  vAngle: number;
  color: number;
  alpha: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface CaravanState {
  active: boolean;
  mode: 'idle' | 'crossing' | 'falling' | 'arrived';
  t: number; // 0..1 across bridge
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  faultySlotIndex: number;
  crumbled: boolean;
  fallTimer: number;
  onSuccess?: () => void;
  onCrumble?: (faultySlot: number) => void;
  onResetComplete?: () => void;
}

export class BridgeScene extends Phaser.Scene {
  public readonly bus: EventEmitter;

  private bgImage!: Phaser.GameObjects.Image;
  private leftColumn!: Phaser.GameObjects.Image;
  private rightColumn!: Phaser.GameObjects.Image;
  private architect!: Phaser.GameObjects.Image;
  private caravanSprite!: Phaser.GameObjects.Image;

  private mistGraphics!: Phaser.GameObjects.Graphics;
  private bridgeGraphics!: Phaser.GameObjects.Graphics;
  private linkGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private slotCount = 3;
  private slotsState: SlotState[] = [];
  private links: DeductionLink[] = [];
  private crumbledSlotIndex = -1;
  private goldenGlowAll = false;

  private layout: BridgeLayout = {
    width: 1280,
    height: 720,
    leftCliffX: 220,
    rightCliffX: 1060,
    deckY: 360,
    slots: []
  };

  private simTime = 0;
  private wobbleTimer = 0;
  private wobbleIntensity = 0;
  private architectReactTimer = 0;
  private architectReactType: 'none' | 'cheer' | 'shock' = 'none';

  private debris: DebrisChunk[] = [];
  private particles: DustParticle[] = [];
  private mistPuffs: Array<{ x: number; y: number; r: number; speed: number; alpha: number }> = [];

  private caravan: CaravanState = {
    active: false,
    mode: 'idle',
    t: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    vAngle: 0,
    faultySlotIndex: -1,
    crumbled: false,
    fallTimer: 0
  };

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private readyEmitted = false;

  constructor(bus: EventEmitter) {
    super({ key: 'BridgeScene' });
    this.bus = bus;
  }

  public preload(): void {
    this.load.image('chasm_bg', 'assets/backgrounds/chasm_bg.png');
    this.load.image('architect', 'assets/sprites/architect.png');
    this.load.image('caravan', 'assets/sprites/caravan.png');
    this.load.image('column', 'assets/sprites/column.png');
  }

  public create(): void {
    this.simTime = 0;
    this.wobbleTimer = 0;
    this.wobbleIntensity = 0;
    this.crumbledSlotIndex = -1;
    this.goldenGlowAll = false;
    this.debris = [];
    this.particles = [];

    this.bgImage = this.add.image(0, 0, 'chasm_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle canyon mist
    this.mistPuffs = [];
    for (let i = 0; i < 14; i++) {
      this.mistPuffs.push({
        x: Math.random(),
        y: 0.55 + Math.random() * 0.35,
        r: 45 + Math.random() * 95,
        speed: 0.008 + Math.random() * 0.014,
        alpha: 0.07 + Math.random() * 0.08
      });
    }
    this.mistGraphics = this.add.graphics().setDepth(1);

    // Classical columns framing the bridge approaches
    this.leftColumn = this.add.image(0, 0, 'column').setOrigin(0.5, 1).setDepth(2);
    this.rightColumn = this.add.image(0, 0, 'column').setOrigin(0.5, 1).setDepth(2);

    // Stone arch bridge masonry
    this.bridgeGraphics = this.add.graphics().setDepth(3);

    // Golden deduction links
    this.linkGraphics = this.add.graphics().setDepth(4);

    // Master-builder architect on left abutment
    this.architect = this.add.image(0, 0, 'architect').setOrigin(0.5, 1).setDepth(5);

    // Classical caravan cart
    this.caravanSprite = this.add.image(0, 0, 'caravan').setOrigin(0.5, 0.92).setDepth(6);

    // Particles & crumbling marble chunks
    this.fxGraphics = this.add.graphics().setDepth(7);

    this.recomputeLayout(this.scale.width, this.scale.height);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.recomputeLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    if (!this.readyEmitted) {
      this.readyEmitted = true;
      this.bus.emit('scene:ready');
    }
  }

  public setProofState(
    slotCount: number,
    slots: SlotState[],
    links: DeductionLink[],
    goldenGlowAll = false
  ): void {
    const countChanged = this.slotCount !== slotCount;
    this.slotCount = slotCount;
    this.slotsState = slots.map((s) => ({ ...s }));
    this.links = links.map((l) => ({ ...l }));
    this.goldenGlowAll = goldenGlowAll;
    this.crumbledSlotIndex = -1;
    this.debris = [];

    if (countChanged || this.layout.slots.length !== slotCount) {
      this.recomputeLayout(this.scale.width, this.scale.height);
    }
    this.resetCaravanToStart();
  }

  public triggerSnapFx(slotIndex: number, hasLinks: boolean): void {
    const slot = this.layout.slots[slotIndex];
    if (!slot) return;

    this.architectReactType = 'cheer';
    this.architectReactTimer = 0.55;

    const count = hasLinks ? 16 : 10;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 95;
      this.particles.push({
        x: slot.x + (Math.random() - 0.5) * slot.width * 0.5,
        y: slot.archY + (Math.random() - 0.5) * 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        radius: 2.5 + Math.random() * 3.5,
        color: hasLinks ? 0xf7d263 : 0xf2e8cf,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35
      });
    }
  }

  public triggerWobble(slotIndex: number): void {
    this.wobbleTimer = 0.55;
    this.wobbleIntensity = 9;
    this.architectReactType = 'shock';
    this.architectReactTimer = 0.65;

    const slot = this.layout.slots[slotIndex];
    if (slot) {
      for (let i = 0; i < 14; i++) {
        this.particles.push({
          x: slot.x + (Math.random() - 0.5) * slot.width * 0.7,
          y: slot.archY + 12,
          vx: (Math.random() - 0.5) * 90,
          vy: 20 + Math.random() * 80,
          radius: 3 + Math.random() * 4,
          color: 0xd6cab2,
          alpha: 0.9,
          life: 0,
          maxLife: 0.6 + Math.random() * 0.3
        });
      }
    }
  }

  public runCaravanTest(
    faultySlotIndex: number,
    callbacks: {
      onSuccess: () => void;
      onCrumble: (faultySlot: number) => void;
      onResetComplete: () => void;
    }
  ): void {
    this.crumbledSlotIndex = -1;
    this.debris = [];
    this.goldenGlowAll = false;
    const startX = Math.max(58, this.layout.leftCliffX - 118);
    this.caravan = {
      active: true,
      mode: 'crossing',
      t: 0,
      x: startX,
      y: this.getArchDeckYAtX(startX),
      vx: 0,
      vy: 0,
      angle: 0,
      vAngle: 0,
      faultySlotIndex,
      crumbled: false,
      fallTimer: 0,
      onSuccess: callbacks.onSuccess,
      onCrumble: callbacks.onCrumble,
      onResetComplete: callbacks.onResetComplete
    };
  }

  public resetCaravanToStart(): void {
    this.caravan.active = false;
    this.caravan.mode = 'idle';
    this.caravan.t = 0;
    this.caravan.angle = 0;
    this.caravan.crumbled = false;
    this.crumbledSlotIndex = -1;
    const startX = Math.max(58, this.layout.leftCliffX - 118);
    this.caravan.x = startX;
    this.caravan.y = this.layout.deckY + 6;
    if (this.caravanSprite) {
      this.caravanSprite.setPosition(this.caravan.x, this.caravan.y);
      this.caravanSprite.setRotation(0);
      this.caravanSprite.setAlpha(1);
    }
  }

  public getLayout(): BridgeLayout {
    return this.layout;
  }

  public getCaravanWorldPosition(): { x: number; y: number; mode: string } {
    return {
      x: Math.round(this.caravan.x),
      y: Math.round(this.caravan.y),
      mode: this.caravan.mode
    };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    this.simTime += dt;

    if (this.wobbleTimer > 0) {
      this.wobbleTimer = Math.max(0, this.wobbleTimer - dt);
    }
    if (this.architectReactTimer > 0) {
      this.architectReactTimer = Math.max(0, this.architectReactTimer - dt);
      if (this.architectReactTimer <= 0) {
        this.architectReactType = 'none';
      }
    }

    // Update ambient canyon mist
    for (const p of this.mistPuffs) {
      p.x += p.speed * dt;
      if (p.x > 1.15) p.x = -0.15;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }

    // Update crumbling stone debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 680 * dt;
      d.angle += d.vAngle * dt;
      if (d.y > this.layout.height + 120) {
        this.debris.splice(i, 1);
      }
    }

    // Update caravan crossing or falling
    this.updateCaravan(dt);

    // Update architect idle/reaction pose
    this.updateArchitectPose();

    // Render dynamic layers
    this.renderMist();
    this.renderBridge();
    this.renderDeductionLinks();
    this.renderFx();
  }

  private updateCaravan(dt: number): void {
    if (!this.caravanSprite) return;

    if (this.caravan.mode === 'idle') {
      const bob = Math.sin(this.simTime * 2.2) * 1.2;
      this.caravanSprite.setPosition(this.caravan.x, this.caravan.y + bob);
      this.caravanSprite.setRotation(0);
      return;
    }

    if (this.caravan.mode === 'crossing') {
      const span = this.layout.rightCliffX + 75 - (this.layout.leftCliffX - 68);
      const speedT = 0.42; // crosses full bridge in ~2.4 seconds
      this.caravan.t = Math.min(1, this.caravan.t + speedT * dt);

      const x = this.layout.leftCliffX - 68 + span * this.caravan.t;
      const y = this.getArchDeckYAtX(x) + Math.sin(this.simTime * 22) * 1.6;
      const yNext = this.getArchDeckYAtX(x + 8);
      const slopeAngle = Math.atan2(yNext - y, 8) * 0.7;

      this.caravan.x = x;
      this.caravan.y = y;
      this.caravan.angle = slopeAngle;

      this.caravanSprite.setPosition(x, y);
      this.caravanSprite.setRotation(slopeAngle);

      // Check if caravan reached faulty slot
      if (this.caravan.faultySlotIndex >= 0 && !this.caravan.crumbled) {
        const targetSlot = this.layout.slots[this.caravan.faultySlotIndex];
        if (targetSlot && x >= targetSlot.x - targetSlot.width * 0.15) {
          this.triggerCrumbleAt(this.caravan.faultySlotIndex);
          return;
        }
      }

      // Emit occasional golden trail sparks when proof is valid
      if (this.caravan.faultySlotIndex < 0 && Math.random() < dt * 20) {
        this.particles.push({
          x: x - 18,
          y: y - 4,
          vx: -25 - Math.random() * 25,
          vy: -25 - Math.random() * 35,
          radius: 2 + Math.random() * 2.5,
          color: 0xf7d574,
          alpha: 0.95,
          life: 0,
          maxLife: 0.45
        });
      }

      // Arrived safely at right cliff
      if (this.caravan.t >= 1) {
        this.caravan.mode = 'arrived';
        this.goldenGlowAll = true;
        this.architectReactType = 'cheer';
        this.architectReactTimer = 1.6;
        this.spawnVictorySparks();
        const cb = this.caravan.onSuccess;
        this.caravan.onSuccess = undefined;
        cb?.();
      }
    } else if (this.caravan.mode === 'falling') {
      this.caravan.fallTimer += dt;
      this.caravan.x += this.caravan.vx * dt;
      this.caravan.y += this.caravan.vy * dt;
      this.caravan.vy += 640 * dt;
      this.caravan.angle += this.caravan.vAngle * dt;

      this.caravanSprite.setPosition(this.caravan.x, this.caravan.y);
      this.caravanSprite.setRotation(this.caravan.angle);

      if (this.caravan.fallTimer >= 1.35) {
        const cb = this.caravan.onResetComplete;
        this.caravan.onResetComplete = undefined;
        this.resetCaravanToStart();
        cb?.();
      }
    }
  }

  private triggerCrumbleAt(slotIndex: number): void {
    this.caravan.crumbled = true;
    this.caravan.mode = 'falling';
    this.caravan.vx = 55;
    this.caravan.vy = -40;
    this.caravan.vAngle = 2.6;
    this.caravan.fallTimer = 0;

    this.crumbledSlotIndex = slotIndex;
    this.wobbleTimer = 0.7;
    this.wobbleIntensity = 12;
    this.architectReactType = 'shock';
    this.architectReactTimer = 1.2;

    const slot = this.layout.slots[slotIndex];
    if (slot) {
      const colors = [0xf2e8cf, 0xe2d3b3, 0xd4a138, 0xc7b48f];
      for (let i = 0; i < 16; i++) {
        this.debris.push({
          x: slot.x + (Math.random() - 0.5) * slot.width * 0.85,
          y: slot.archY + (Math.random() - 0.5) * 32,
          vx: (Math.random() - 0.5) * 180,
          vy: -70 - Math.random() * 140,
          w: 10 + Math.random() * 18,
          h: 8 + Math.random() * 14,
          angle: Math.random() * Math.PI,
          vAngle: (Math.random() - 0.5) * 7,
          color: colors[i % colors.length],
          alpha: 1
        });
      }
      for (let i = 0; i < 20; i++) {
        this.particles.push({
          x: slot.x + (Math.random() - 0.5) * slot.width,
          y: slot.archY,
          vx: (Math.random() - 0.5) * 140,
          vy: -40 - Math.random() * 90,
          radius: 4 + Math.random() * 7,
          color: 0xd9cdb6,
          alpha: 0.9,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.35
        });
      }
    }

    const cb = this.caravan.onCrumble;
    this.caravan.onCrumble = undefined;
    cb?.(slotIndex);
  }

  private spawnVictorySparks(): void {
    for (const slot of this.layout.slots) {
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI * Math.random();
        const spd = 65 + Math.random() * 120;
        this.particles.push({
          x: slot.x + (Math.random() - 0.5) * slot.width * 0.6,
          y: slot.archY - 12,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          radius: 3 + Math.random() * 3.5,
          color: i % 2 === 0 ? 0xffe484 : 0xd4a138,
          alpha: 1,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.5
        });
      }
    }
  }

  private updateArchitectPose(): void {
    if (!this.architect) return;
    const baseX = Math.max(48, this.layout.leftCliffX - 34);
    const baseY = this.layout.deckY + 12;

    if (this.architectReactType === 'cheer') {
      const hop = Math.abs(Math.sin(this.simTime * 11)) * 12;
      this.architect.setPosition(baseX, baseY - hop);
      this.architect.setRotation(Math.sin(this.simTime * 14) * 0.05);
    } else if (this.architectReactType === 'shock') {
      const shake = Math.sin(this.simTime * 36) * 4;
      this.architect.setPosition(baseX + shake, baseY);
      this.architect.setRotation(-0.07);
    } else {
      const breathe = Math.sin(this.simTime * 2.4) * 1.5;
      this.architect.setPosition(baseX, baseY + breathe);
      this.architect.setRotation(0);
    }
  }

  private recomputeLayout(w: number, h: number): void {
    if (!this.bgImage || w <= 0 || h <= 0) return;

    // Cover-scale background
    const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Reserve top HUD (~56px) and bottom workspace tray (~148px on desktop, ~108px on short phone landscape)
    const isShort = h <= 460;
    const topMargin = isShort ? 44 : 62;
    const bottomTray = isShort ? 104 : 152;
    const playH = Math.max(160, h - topMargin - bottomTray);

    const deckY = topMargin + playH * 0.63;
    const leftCliffX = Math.max(125, w * 0.18);
    const rightCliffX = Math.min(w - 95, w * 0.85);
    const span = rightCliffX - leftCliffX;

    // Scale columns, architect, caravan cleanly relative to viewport
    const propScale = Phaser.Math.Clamp(h / 720, 0.45, 1.05);
    this.leftColumn
      .setPosition(leftCliffX - 18 * propScale, deckY + 10)
      .setScale(0.36 * propScale);
    this.rightColumn
      .setPosition(rightCliffX + 42 * propScale, deckY + 10)
      .setScale(0.38 * propScale);

    this.architect
      .setPosition(Math.max(48, leftCliffX - 34), deckY + 12)
      .setScale(0.31 * propScale);

    this.caravanSprite.setScale(0.30 * propScale);

    // Compute arch slot coordinates along a gentle parabolic arch
    const slots: ArchSlotPoint[] = [];
    const slotW = Phaser.Math.Clamp((span / this.slotCount) * 0.84, 118, 196);
    const slotH = isShort ? 68 : 88;
    const archRise = isShort ? 26 : 44;

    for (let i = 0; i < this.slotCount; i++) {
      const frac = (i + 0.5) / this.slotCount;
      const sx = leftCliffX + span * frac;
      // Parabolic arch peaking at frac = 0.5
      const archOffset = 4 * frac * (1 - frac) * archRise;
      const archY = deckY - archOffset;
      slots.push({
        slotIndex: i,
        x: sx,
        y: archY + (isShort ? 24 : 34),
        width: slotW,
        height: slotH,
        archY
      });
    }

    this.layout = {
      width: w,
      height: h,
      leftCliffX,
      rightCliffX,
      deckY,
      slots
    };

    if (this.caravan.mode === 'idle') {
      this.resetCaravanToStart();
    }

    this.bus.emit('bridge:layout', this.layout);
  }

  private getArchDeckYAtX(x: number): number {
    const { leftCliffX, rightCliffX, deckY, height } = this.layout;
    if (x <= leftCliffX || x >= rightCliffX) {
      return deckY + 4;
    }
    const frac = (x - leftCliffX) / (rightCliffX - leftCliffX);
    const archRise = height <= 460 ? 26 : 44;
    return deckY - 4 * frac * (1 - frac) * archRise;
  }

  private renderMist(): void {
    const g = this.mistGraphics;
    g.clear();
    const { width, height } = this.layout;
    for (const p of this.mistPuffs) {
      g.fillStyle(0xd8e4ee, p.alpha);
      g.fillEllipse(p.x * width, p.y * height, p.r * 2.8, p.r * 0.72);
    }
  }

  private renderBridge(): void {
    const g = this.bridgeGraphics;
    g.clear();

    const { leftCliffX, rightCliffX, deckY, height, slots } = this.layout;
    const wobbleX =
      this.wobbleTimer > 0
        ? Math.sin(this.simTime * 52) * this.wobbleIntensity * (this.wobbleTimer / 0.55)
        : 0;
    const wobbleY =
      this.wobbleTimer > 0
        ? Math.cos(this.simTime * 44) * (this.wobbleIntensity * 0.35) * (this.wobbleTimer / 0.55)
        : 0;

    // Stone abutment piers on left & right cliffs
    g.fillStyle(0xd8ccb4, 1);
    g.lineStyle(2.5, 0x8b7656, 1);
    // Left abutment ledge
    g.fillRect(0, deckY + 6, leftCliffX + 12, 26);
    g.strokeRect(0, deckY + 6, leftCliffX + 12, 26);
    g.fillStyle(0xc4b598, 1);
    g.fillRect(leftCliffX - 28, deckY + 32, 38, height - deckY);
    g.strokeRect(leftCliffX - 28, deckY + 32, 38, height - deckY);

    // Right abutment ledge
    g.fillStyle(0xd8ccb4, 1);
    g.fillRect(rightCliffX - 12, deckY + 6, this.layout.width - rightCliffX + 12, 26);
    g.strokeRect(rightCliffX - 12, deckY + 6, this.layout.width - rightCliffX + 12, 26);
    g.fillStyle(0xc4b598, 1);
    g.fillRect(rightCliffX - 10, deckY + 32, 38, height - deckY);
    g.strokeRect(rightCliffX - 10, deckY + 32, 38, height - deckY);

    // Monumental classical stone arch rib spanning the chasm
    const steps = 28;
    const span = rightCliffX - leftCliffX;
    const filledCount = this.slotsState.filter((s) => Boolean(s.statementId)).length;
    const archAlpha = filledCount > 0 ? 0.94 : 0.35;

    for (let i = 0; i < steps; i++) {
      const f0 = i / steps;
      const f1 = (i + 1) / steps;
      const midF = (f0 + f1) * 0.5;
      const slotIdx = Math.min(this.slotCount - 1, Math.floor(midF * this.slotCount));
      if (slotIdx === this.crumbledSlotIndex) continue;

      const x0 = leftCliffX + span * f0 + wobbleX;
      const x1 = leftCliffX + span * f1 + wobbleX;
      const y0Top = this.getArchDeckYAtX(leftCliffX + span * f0) + 4 + wobbleY;
      const y1Top = this.getArchDeckYAtX(leftCliffX + span * f1) + 4 + wobbleY;
      // Deeper arch ring at abutments, sleeker at crown
      const thick0 = 26 + Math.pow(Math.abs(f0 - 0.5) * 2, 1.8) * 38;
      const thick1 = 26 + Math.pow(Math.abs(f1 - 0.5) * 2, 1.8) * 38;

      const segFilled = Boolean(this.slotsState[slotIdx]?.statementId);
      const stoneFill = this.goldenGlowAll
        ? 0xf3d884
        : segFilled
          ? i % 2 === 0
            ? 0xe9dec7
            : 0xded0b5
          : 0xdfd4be;

      const quad = [
        new Phaser.Math.Vector2(x0, y0Top),
        new Phaser.Math.Vector2(x1, y1Top),
        new Phaser.Math.Vector2(x1, y1Top + thick1),
        new Phaser.Math.Vector2(x0, y0Top + thick0)
      ];
      g.fillStyle(stoneFill, segFilled ? archAlpha : 0.25);
      g.fillPoints(quad, true);
      g.lineStyle(1.5, this.goldenGlowAll ? 0xffea9c : 0x8d7857, segFilled ? 0.85 : 0.35);
      g.strokePoints(quad, true);
    }

    // Golden arch crown trim line
    g.lineStyle(3, this.goldenGlowAll ? 0xffdf7a : 0xd4a138, this.goldenGlowAll ? 0.98 : 0.6);
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const px = leftCliffX + span * frac + wobbleX;
      const py = this.getArchDeckYAtX(leftCliffX + span * frac) + 4 + wobbleY;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();

    // Draw each stone arch segment / voussoir
    for (let i = 0; i < slots.length; i++) {
      if (i === this.crumbledSlotIndex) continue;

      const slot = slots[i];
      const st = this.slotsState[i];
      const hasStmt = Boolean(st?.statementId);
      const hasReason = Boolean(st?.reasonId);

      const cx = slot.x + wobbleX;
      const topY = slot.archY + wobbleY;
      const halfW = slot.width * 0.52;
      const stoneH = 24;

      if (hasStmt) {
        // Solid carved travertine marble arch stone
        const fillCol = this.goldenGlowAll
          ? 0xf7df94
          : hasReason
            ? 0xf3ead4
            : 0xe6dac0;
        const borderCol = this.goldenGlowAll
          ? 0xffea9c
          : hasReason
            ? 0xd4a138
            : 0x9b8665;

        g.fillStyle(fillCol, 1);
        g.lineStyle(2.5, borderCol, 1);
        g.fillRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);
        g.strokeRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);

        // Decorative carved stone rib underneath
        g.fillStyle(0xd2c3a4, 0.92);
        g.fillRect(cx - halfW + 6, topY + stoneH - 4, halfW * 2 - 12, 8);

        // Golden keystone crown marker at center top
        if (hasReason) {
          g.fillStyle(0xe3b142, 1);
          g.fillTriangle(cx - 10, topY - 4, cx + 10, topY - 4, cx, topY + 6);
        }
      } else {
        // Translucent architectural blueprint placeholder
        g.fillStyle(0xfaf5e8, 0.14);
        g.lineStyle(2, 0xe8cb7d, 0.55);
        g.fillRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);
        g.strokeRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);
      }
    }
  }

  private renderDeductionLinks(): void {
    const g = this.linkGraphics;
    g.clear();
    if (this.links.length === 0) return;

    const wobbleX =
      this.wobbleTimer > 0
        ? Math.sin(this.simTime * 52) * this.wobbleIntensity * (this.wobbleTimer / 0.55)
        : 0;

    for (let idx = 0; idx < this.links.length; idx++) {
      const link = this.links[idx];
      if (link.fromSlot === this.crumbledSlotIndex || link.toSlot === this.crumbledSlotIndex) {
        continue;
      }
      const a = this.layout.slots[link.fromSlot];
      const b = this.layout.slots[link.toSlot];
      if (!a || !b) continue;

      const x0 = a.x + wobbleX;
      const y0 = a.archY - 10;
      const x2 = b.x + wobbleX;
      const y2 = b.archY - 10;
      const dist = Math.abs(x2 - x0);
      const ctrlX = (x0 + x2) * 0.5;
      const ctrlY = Math.min(y0, y2) - Math.min(68, 28 + dist * 0.14);

      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(x0, y0),
        new Phaser.Math.Vector2(ctrlX, ctrlY),
        new Phaser.Math.Vector2(x2, y2)
      );

      // Soft outer golden glow
      g.lineStyle(6, 0xf5cb62, this.goldenGlowAll ? 0.45 : 0.22);
      curve.draw(g, 20);

      // Crisp inner golden deduction link
      g.lineStyle(2.5, 0xffe48a, 0.95);
      curve.draw(g, 20);

      // Animated traveling golden light bead showing logical direction from prereq -> deduction
      const beadT = (this.simTime * 0.55 + idx * 0.27) % 1;
      const pt = curve.getPoint(beadT);
      g.fillStyle(0xfff6cf, 1);
      g.fillCircle(pt.x, pt.y, 4.2);
      g.fillStyle(0xf5cb62, 0.45);
      g.fillCircle(pt.x, pt.y, 8);
    }
  }

  private renderFx(): void {
    const g = this.fxGraphics;
    g.clear();

    // Render falling marble debris chunks
    for (const d of this.debris) {
      g.fillStyle(d.color, d.alpha);
      g.lineStyle(1.5, 0x6b5a42, d.alpha);
      const cos = Math.cos(d.angle);
      const sin = Math.sin(d.angle);
      const hw = d.w * 0.5;
      const hh = d.h * 0.5;
      const pts = [
        new Phaser.Math.Vector2(d.x + (-hw * cos - -hh * sin), d.y + (-hw * sin + -hh * cos)),
        new Phaser.Math.Vector2(d.x + (hw * cos - -hh * sin), d.y + (hw * sin + -hh * cos)),
        new Phaser.Math.Vector2(d.x + (hw * cos - hh * sin), d.y + (hw * sin + hh * cos)),
        new Phaser.Math.Vector2(d.x + (-hw * cos - hh * sin), d.y + (-hw * sin + hh * cos))
      ];
      g.fillPoints(pts, true);
      g.strokePoints(pts, true);
    }

    // Render dust & gold sparkle particles
    for (const p of this.particles) {
      g.fillStyle(p.color, p.alpha);
      g.fillCircle(p.x, p.y, p.radius);
    }
  }
}
