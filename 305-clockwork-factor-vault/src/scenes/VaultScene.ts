import Phaser from 'phaser';
import { vaultBus } from '../events';

interface GearRig {
  sprite: Phaser.GameObjects.Image;
  side: 'left' | 'right';
  relX: number;
  relY: number;
  baseScale: number;
  dir: 1 | -1;
  ratio: number;
  baseAngle: number;
}

interface BoltRig {
  sprite: Phaser.GameObjects.Image;
  side: 'left' | 'right';
  relY: number;
  baseScale: number;
}

export class VaultScene extends Phaser.Scene {
  private treasuryBg!: Phaser.GameObjects.Image;
  private chamberBg!: Phaser.GameObjects.Image;
  private leftDoor!: Phaser.GameObjects.Image;
  private rightDoor!: Phaser.GameObjects.Image;
  private gears: GearRig[] = [];
  private bolts: BoltRig[] = [];
  private steamEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private dustEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  private doorOpenProgress = 0; // 0 = closed, 1 = open
  private boltRetractProgress = 0; // 0 = locked, 1 = retracted
  private gearVelocity = 0.22; // rad/s base idle
  private gearKickVel = 0;
  private jamTimeLeft = 0;
  private elapsed = 0;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private onGearKickBound?: (dir: 1 | -1, strength?: number) => void;
  private onGearJamBound?: (durationSec: number) => void;
  private onGearClearJamBound?: () => void;
  private onVaultUnlockBound?: () => void;
  private onVaultCloseBound?: () => void;
  private onVaultVictoryBound?: () => void;

  constructor() {
    super('VaultScene');
  }

  public preload(): void {
    this.load.image('vault_chamber', 'assets/backgrounds/vault_chamber.png');
    this.load.image('treasury_glow', 'assets/backgrounds/treasury_glow.png');
    this.load.image('gear_large', 'assets/sprites/gear_large.png');
    this.load.image('gear_medium', 'assets/sprites/gear_medium.png');
    this.load.image('vault_bolt', 'assets/sprites/vault_bolt.png');
    this.load.image('vault_door_panel', 'assets/sprites/vault_door_panel.png');
  }

  public create(): void {
    this.gears = [];
    this.bolts = [];
    this.doorOpenProgress = 0;
    this.boltRetractProgress = 0;
    this.gearVelocity = 0.22;
    this.gearKickVel = 0;
    this.jamTimeLeft = 0;
    this.elapsed = 0;

    this.ensureProceduralParticleTextures();

    // 1. Radiant golden treasury behind the vault doors
    this.treasuryBg = this.add.image(0, 0, 'treasury_glow').setDepth(0);

    // 2. Left & right heavy sliding vault doors
    this.leftDoor = this.add.image(0, 0, 'vault_door_panel').setDepth(2).setOrigin(1, 0.5);
    this.rightDoor = this.add
      .image(0, 0, 'vault_door_panel')
      .setDepth(2)
      .setOrigin(0, 0.5)
      .setFlipX(true);

    // 3. Steampunk vault chamber frame (dark recessed center, copper pipes & lanterns)
    // Drawn behind doors? Actually chamber is the outer walls; let's render chamber at depth 1
    // and place the sliding doors over the recessed doorway opening (depth 2), with treasury at depth 1.5 clipped or revealed!
    // Even better: treasury at depth 1.2 (visible in center opening), chamber at depth 1 with subtle blend,
    // OR chamber at depth 0, treasury at depth 1 scaled inside the doorway frame, doors at depth 2!
    this.chamberBg = this.add.image(0, 0, 'vault_chamber').setDepth(0);
    this.treasuryBg.setDepth(1).setAlpha(0);
    this.leftDoor.setDepth(2);
    this.rightDoor.setDepth(2);

    // 4. Interlocking brass & copper gears framing the vault doors
    const gearSpecs: Array<{
      key: string;
      side: 'left' | 'right';
      relX: number;
      relY: number;
      baseScale: number;
      dir: 1 | -1;
      ratio: number;
      originY: number;
    }> = [
      { key: 'gear_large', side: 'left', relX: -0.36, relY: -0.24, baseScale: 0.48, dir: 1, ratio: 1.0, originY: 0.5 },
      { key: 'gear_medium', side: 'left', relX: -0.43, relY: 0.16, baseScale: 0.44, dir: -1, ratio: 1.35, originY: 316 / 512 },
      { key: 'gear_medium', side: 'left', relX: -0.27, relY: 0.34, baseScale: 0.30, dir: 1, ratio: 1.8, originY: 316 / 512 },
      { key: 'gear_large', side: 'right', relX: 0.36, relY: -0.24, baseScale: 0.48, dir: -1, ratio: 1.0, originY: 0.5 },
      { key: 'gear_medium', side: 'right', relX: 0.43, relY: 0.16, baseScale: 0.44, dir: 1, ratio: 1.35, originY: 316 / 512 },
      { key: 'gear_medium', side: 'right', relX: 0.27, relY: 0.34, baseScale: 0.30, dir: -1, ratio: 1.8, originY: 316 / 512 },
    ];

    for (const spec of gearSpecs) {
      const sprite = this.add
        .image(0, 0, spec.key)
        .setOrigin(0.5, spec.originY)
        .setDepth(3);
      this.gears.push({
        sprite,
        side: spec.side,
        relX: spec.relX,
        relY: spec.relY,
        baseScale: spec.baseScale,
        dir: spec.dir,
        ratio: spec.ratio,
        baseAngle: 0,
      });
    }

    // 5. Heavy brass locking bolts (2 left, 2 right)
    const boltSpecs: Array<{ side: 'left' | 'right'; relY: number }> = [
      { side: 'left', relY: -0.17 },
      { side: 'left', relY: 0.17 },
      { side: 'right', relY: -0.17 },
      { side: 'right', relY: 0.17 },
    ];
    for (const bs of boltSpecs) {
      const sprite = this.add
        .image(0, 0, 'vault_bolt')
        .setOrigin(0.5, 0.54)
        .setDepth(4);
      if (bs.side === 'right') {
        sprite.setFlipX(true);
      }
      this.bolts.push({
        sprite,
        side: bs.side,
        relY: bs.relY,
        baseScale: 0.42,
      });
    }

    // 6. Particle emitters (golden steam, red/amber jam sparks, ambient dust)
    this.steamEmitter = this.add
      .particles(0, 0, 'steam_puff', {
        emitting: false,
        lifespan: { min: 900, max: 1700 },
        speed: { min: 65, max: 210 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.45, end: 2.1 },
        alpha: { start: 0.72, end: 0 },
        tint: [0xffdf88, 0xf6c453, 0xfff2c2],
        gravityY: -55,
        blendMode: Phaser.BlendModes.ADD,
      })
      .setDepth(6);

    this.sparkEmitter = this.add
      .particles(0, 0, 'spark_dot', {
        emitting: false,
        lifespan: { min: 260, max: 620 },
        speed: { min: 130, max: 360 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0.1 },
        alpha: { start: 1, end: 0 },
        tint: [0xff4b2b, 0xff9f1c, 0xffe066],
        gravityY: 320,
        blendMode: Phaser.BlendModes.ADD,
      })
      .setDepth(7);

    this.dustEmitter = this.add
      .particles(0, 0, 'spark_dot', {
        x: { min: 0, max: this.scale.width },
        y: { min: 0, max: this.scale.height },
        lifespan: { min: 3500, max: 6000 },
        speedY: { min: -12, max: -4 },
        speedX: { min: -8, max: 8 },
        scale: { start: 0.25, end: 0.05 },
        alpha: { start: 0.35, end: 0 },
        tint: [0xffd27d, 0xffb347],
        frequency: 240,
        quantity: 1,
        blendMode: Phaser.BlendModes.ADD,
      })
      .setDepth(5);

    this.layout(this.scale.width, this.scale.height);

    // Bind resize & event bus
    this.onResizeBound = (size: Phaser.Structs.Size) => {
      this.layout(size.width, size.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.onGearKickBound = (dir, strength = 1) => {
      this.gearKickVel = dir * 2.4 * strength;
    };
    this.onGearJamBound = (durationSec) => {
      this.triggerGearJam(durationSec);
    };
    this.onGearClearJamBound = () => {
      this.jamTimeLeft = 0;
      for (const g of this.gears) {
        g.sprite.clearTint();
      }
    };
    this.onVaultUnlockBound = () => {
      this.triggerVaultUnlock();
    };
    this.onVaultCloseBound = () => {
      this.triggerVaultClose();
    };
    this.onVaultVictoryBound = () => {
      this.triggerVaultUnlock(true);
    };

    vaultBus.on('gear:kick', this.onGearKickBound);
    vaultBus.on('gear:jam', this.onGearJamBound);
    vaultBus.on('gear:clearJam', this.onGearClearJamBound);
    vaultBus.on('vault:unlock', this.onVaultUnlockBound);
    vaultBus.on('vault:close', this.onVaultCloseBound);
    vaultBus.on('vault:victory', this.onVaultVictoryBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.onGearKickBound) vaultBus.off('gear:kick', this.onGearKickBound);
      if (this.onGearJamBound) vaultBus.off('gear:jam', this.onGearJamBound);
      if (this.onGearClearJamBound) vaultBus.off('gear:clearJam', this.onGearClearJamBound);
      if (this.onVaultUnlockBound) vaultBus.off('vault:unlock', this.onVaultUnlockBound);
      if (this.onVaultCloseBound) vaultBus.off('vault:close', this.onVaultCloseBound);
      if (this.onVaultVictoryBound) vaultBus.off('vault:victory', this.onVaultVictoryBound);
    });
  }

  private ensureProceduralParticleTextures(): void {
    if (!this.textures.exists('steam_puff')) {
      const tex = this.textures.createCanvas('steam_puff', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 244, 210, 0.95)');
        grad.addColorStop(0.5, 'rgba(255, 214, 130, 0.45)');
        grad.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
      }
    }

    if (!this.textures.exists('spark_dot')) {
      const tex = this.textures.createCanvas('spark_dot', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 255, 240, 1)');
        grad.addColorStop(0.45, 'rgba(255, 190, 70, 0.85)');
        grad.addColorStop(1, 'rgba(255, 100, 20, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    if (!this.textures.exists('glow_orb')) {
      const tex = this.textures.createCanvas('glow_orb', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 210, 120, 0.85)');
        grad.addColorStop(0.5, 'rgba(255, 160, 60, 0.28)');
        grad.addColorStop(1, 'rgba(255, 120, 20, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }
  }

  private layout(width: number, height: number): void {
    const cx = width * 0.5;
    const cy = height * 0.5;

    // Cover-scale chamber background
    const bgScale = Math.max(width / 2048, height / 1024);
    this.chamberBg.setPosition(cx, cy).setScale(bgScale);
    this.treasuryBg.setPosition(cx, cy).setScale(bgScale);

    // Scale doors to frame the center vault opening
    const doorHeight = Math.min(height * 0.86, width * 0.52);
    const doorScale = doorHeight / 512;
    this.leftDoor.setScale(doorScale);
    this.rightDoor.setScale(doorScale);

    // Scale gears relative to viewport
    const gearUnit = Math.min(width / 1280, height / 720);
    for (const g of this.gears) {
      g.sprite.setScale(g.baseScale * Math.max(0.55, gearUnit));
    }
    for (const b of this.bolts) {
      b.sprite.setScale(b.baseScale * Math.max(0.5, gearUnit));
    }

    this.updateMechanismPositions();
  }

  private updateMechanismPositions(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const cx = width * 0.5;
    const cy = height * 0.5;

    const slideOffset = this.doorOpenProgress * Math.min(width * 0.36, 420);
    this.leftDoor.setPosition(cx - slideOffset, cy);
    this.rightDoor.setPosition(cx + slideOffset, cy);

    const doorHalfW = this.leftDoor.displayWidth * 0.72;
    const boltPull = this.boltRetractProgress * Math.min(width * 0.13, 130);

    for (const b of this.bolts) {
      const sign = b.side === 'left' ? -1 : 1;
      const baseX = cx + sign * (doorHalfW * 0.78 + slideOffset * 0.85);
      b.sprite.setPosition(baseX + sign * boltPull, cy + b.relY * height);
    }

    for (const g of this.gears) {
      const sign = g.side === 'left' ? -1 : 1;
      g.sprite.setPosition(
        cx + g.relX * width + sign * slideOffset * 0.55,
        cy + g.relY * height
      );
    }
  }

  private triggerGearJam(durationSec: number): void {
    this.jamTimeLeft = durationSec;
    this.cameras.main.shake(280, 0.0065);

    for (const g of this.gears) {
      g.sprite.setTint(0xff6b4a);
      this.sparkEmitter?.emitParticleAt(g.sprite.x, g.sprite.y, 12);
    }
    // Additional spark bursts near center vault seams
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.5;
    this.sparkEmitter?.emitParticleAt(cx - 120, cy, 14);
    this.sparkEmitter?.emitParticleAt(cx + 120, cy, 14);
  }

  private triggerVaultUnlock(keepOpen = false): void {
    this.jamTimeLeft = 0;
    for (const g of this.gears) {
      g.sprite.clearTint();
    }
    this.gearKickVel = 5.8;

    // 1. Retract bolts immediately
    this.tweens.killTweensOf(this);
    this.tweens.add({
      targets: this,
      boltRetractProgress: 1,
      duration: 260,
      ease: 'Back.easeIn',
      onUpdate: () => this.updateMechanismPositions(),
    });

    // 2. Burst warm golden steam & slide doors wide open
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.5;
    this.steamEmitter?.emitParticleAt(cx, cy, 24);
    this.time.delayedCall(140, () => {
      this.steamEmitter?.emitParticleAt(cx, cy, 38);
      this.steamEmitter?.emitParticleAt(cx - 160, cy - 70, 22);
      this.steamEmitter?.emitParticleAt(cx + 160, cy + 70, 22);

      this.tweens.add({
        targets: this,
        doorOpenProgress: 1,
        duration: 580,
        ease: 'Cubic.easeInOut',
        onUpdate: () => {
          this.updateMechanismPositions();
          this.treasuryBg.setAlpha(Math.min(1, this.doorOpenProgress * 1.25));
        },
      });
    });

    if (keepOpen) {
      this.time.delayedCall(550, () => {
        this.steamEmitter?.emitParticleAt(cx, cy - 40, 28);
      });
    }
  }

  private triggerVaultClose(): void {
    this.jamTimeLeft = 0;
    for (const g of this.gears) {
      g.sprite.clearTint();
    }
    this.tweens.killTweensOf(this);
    this.tweens.add({
      targets: this,
      doorOpenProgress: 0,
      boltRetractProgress: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        this.updateMechanismPositions();
        this.treasuryBg.setAlpha(Math.min(1, this.doorOpenProgress * 1.15));
      },
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    if (this.jamTimeLeft > 0) {
      this.jamTimeLeft = Math.max(0, this.jamTimeLeft - dt);
      // Shudder gears back and forth while jammed
      const shudder = Math.sin(this.elapsed * 52) * 0.045 * Math.min(1, this.jamTimeLeft);
      for (const g of this.gears) {
        g.sprite.rotation = g.baseAngle + shudder * g.dir;
      }
      if (this.jamTimeLeft === 0) {
        for (const g of this.gears) {
          g.sprite.clearTint();
        }
      }
      return;
    }

    // Decay gear kick velocity smoothly
    this.gearKickVel *= Math.exp(-3.4 * dt);
    const omega = this.gearVelocity + this.gearKickVel;

    for (const g of this.gears) {
      g.baseAngle += omega * g.dir * g.ratio * dt;
      g.sprite.rotation = g.baseAngle;
    }
  }
}
