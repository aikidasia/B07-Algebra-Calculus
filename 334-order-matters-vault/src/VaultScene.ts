import Phaser from 'phaser';

interface GearNode {
  sprite: Phaser.GameObjects.Image;
  baseSpeed: number;
  anchorX: number;
  anchorY: number;
  scaleFactor: number;
}

export class VaultScene extends Phaser.Scene {
  private deskBg?: Phaser.GameObjects.Image;
  private lockDial?: Phaser.GameObjects.Image;
  private waxSeal?: Phaser.GameObjects.Image;
  private gears: GearNode[] = [];
  private crimsonOverlay?: Phaser.GameObjects.Rectangle;
  private glowRing?: Phaser.GameObjects.Arc;
  private pulseTime = 0;
  private lockTargetAngle = 0;
  private gearImpulse = 0;
  private lockdownTimer = 0;
  private readyCallback?: () => void;

  constructor() {
    super({ key: 'VaultScene' });
  }

  setReadyCallback(cb: () => void): void {
    this.readyCallback = cb;
  }

  preload(): void {
    if (!this.textures.exists('audit_desk')) {
      this.load.image('audit_desk', 'assets/backgrounds/audit_desk.png');
    }
    if (!this.textures.exists('brass_lock')) {
      this.load.image('brass_lock', 'assets/sprites/brass_lock.png');
    }
    if (!this.textures.exists('brass_gear')) {
      this.load.image('brass_gear', 'assets/sprites/brass_gear.png');
    }
    if (!this.textures.exists('wax_seal')) {
      this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
    }
  }

  create(): void {
    this.pulseTime = 0;
    this.lockTargetAngle = 0;
    this.gearImpulse = 0;
    this.lockdownTimer = 0;
    this.gears = [];

    // 1. Background velvet desk
    this.deskBg = this.add.image(0, 0, 'audit_desk').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Decorative interlocking brass gears in corners/flanks
    const gearSpecs: Array<{ ax: number; ay: number; scale: number; speed: number; alpha: number }> = [
      { ax: 0.06, ay: 0.18, scale: 0.78, speed: 0.18, alpha: 0.48 },
      { ax: 0.14, ay: 0.11, scale: 0.44, speed: -0.32, alpha: 0.36 },
      { ax: 0.94, ay: 0.84, scale: 0.86, speed: -0.16, alpha: 0.48 },
      { ax: 0.85, ay: 0.91, scale: 0.48, speed: 0.28, alpha: 0.36 },
      { ax: 0.08, ay: 0.88, scale: 0.52, speed: 0.22, alpha: 0.30 },
      { ax: 0.92, ay: 0.16, scale: 0.52, speed: -0.22, alpha: 0.30 },
    ];

    for (const spec of gearSpecs) {
      const sprite = this.add
        .image(0, 0, 'brass_gear')
        .setOrigin(0.5, 0.5)
        .setAlpha(spec.alpha)
        .setDepth(2);
      this.gears.push({
        sprite,
        baseSpeed: spec.speed,
        anchorX: spec.ax,
        anchorY: spec.ay,
        scaleFactor: spec.scale,
      });
    }

    // 3. Subtle brass ambient lock dial in the background center-left
    this.glowRing = this.add.circle(0, 0, 170, 0xd4a64a, 0.05).setDepth(3);
    this.glowRing.setStrokeStyle(2, 0xd4a64a, 0.28);

    this.lockDial = this.add
      .image(0, 0, 'brass_lock')
      .setOrigin(0.5, 0.5)
      .setAlpha(0.44)
      .setDepth(4);

    // 4. Wax seal accent (bottom-left watermark when playing, subtle)
    this.waxSeal = this.add
      .image(0, 0, 'wax_seal')
      .setOrigin(0.5, 0.5)
      .setAlpha(0.18)
      .setDepth(3);

    // 5. Crimson lockdown flash overlay
    this.crimsonOverlay = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0xe63946, 0)
      .setOrigin(0, 0)
      .setDepth(50);

    this.layout(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.readyCallback?.();
  }

  private layout(width: number, height: number): void {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const minDim = Math.min(width, height);

    if (this.deskBg) {
      this.deskBg.setPosition(cx, cy);
      const texW = this.deskBg.texture.getSourceImage().width || 2048;
      const texH = this.deskBg.texture.getSourceImage().height || 1024;
      const coverScale = Math.max(width / texW, height / texH);
      this.deskBg.setScale(coverScale);
    }

    const baseGearUnit = Math.max(0.45, Math.min(1.0, minDim / 720));
    for (const g of this.gears) {
      g.sprite.setPosition(width * g.anchorX, height * g.anchorY);
      g.sprite.setScale(g.scaleFactor * baseGearUnit);
    }

    if (this.lockDial && this.glowRing) {
      const dialX = width * 0.34;
      const dialY = height * 0.54;
      const dialScale = Math.max(0.42, Math.min(0.95, minDim / 640));
      this.lockDial.setPosition(dialX, dialY).setScale(dialScale);
      this.glowRing.setPosition(dialX, dialY).setScale(dialScale);
    }

    if (this.waxSeal) {
      const sealScale = Math.max(0.28, Math.min(0.55, minDim / 950));
      this.waxSeal.setPosition(width * 0.92, height * 0.28).setScale(sealScale);
    }

    if (this.crimsonOverlay) {
      this.crimsonOverlay.setSize(width, height);
    }
  }

  triggerDialTurn(direction = 1): void {
    this.lockTargetAngle += direction * 28;
    this.gearImpulse = Math.min(4.5, this.gearImpulse + 2.2);
  }

  triggerTumblerSnap(): void {
    this.lockTargetAngle += 90;
    this.gearImpulse = 5.5;
    if (this.glowRing) {
      this.glowRing.setStrokeStyle(3, 0x38d996, 0.85);
      this.tweens.add({
        targets: this.glowRing,
        scaleX: this.glowRing.scaleX * 1.28,
        scaleY: this.glowRing.scaleY * 1.28,
        alpha: 0.9,
        duration: 280,
        yoyo: true,
        ease: 'Cubic.Out',
        onComplete: () => {
          this.glowRing?.setStrokeStyle(2, 0xd4a64a, 0.28);
          this.glowRing?.setAlpha(1);
        },
      });
    }
  }

  triggerLockdown(durationSeconds = 3.0): void {
    this.lockdownTimer = durationSeconds;
    this.gearImpulse = -4.0;
    this.cameras.main.shake(320, 0.008);

    if (this.lockDial) {
      this.lockDial.setTint(0xe63946).setTintMode(Phaser.TintModes.MULTIPLY);
    }
    for (const g of this.gears) {
      g.sprite.setTint(0xe63946).setTintMode(Phaser.TintModes.MULTIPLY);
    }

    if (this.crimsonOverlay) {
      this.crimsonOverlay.setAlpha(0.32);
      this.tweens.killTweensOf(this.crimsonOverlay);
      this.tweens.add({
        targets: this.crimsonOverlay,
        alpha: 0.06,
        duration: 450,
        yoyo: true,
        repeat: 2,
        ease: 'Sine.InOut',
        onComplete: () => {
          this.crimsonOverlay?.setAlpha(0);
        },
      });
    }
  }

  stepVisuals(dt: number): void {
    this.pulseTime += dt;
    this.gearImpulse *= Math.exp(-dt * 3.2);

    if (this.lockdownTimer > 0) {
      this.lockdownTimer = Math.max(0, this.lockdownTimer - dt);
      if (this.lockDial) {
        this.lockDial.angle += (Math.sin(this.pulseTime * 42) * 140) * dt;
      }
      if (this.lockdownTimer === 0) {
        this.lockDial?.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        for (const g of this.gears) {
          g.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
        this.crimsonOverlay?.setAlpha(0);
      }
    } else if (this.lockDial) {
      const diff = this.lockTargetAngle - this.lockDial.angle;
      this.lockDial.angle += diff * Math.min(1, dt * 8);
    }

    const boost = 1 + Math.abs(this.gearImpulse) * 2.2;
    const dir = this.lockdownTimer > 0 ? Math.sin(this.pulseTime * 28) : 1;
    for (const g of this.gears) {
      g.sprite.angle += g.baseSpeed * 28 * boost * dir * dt;
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepVisuals(dt);
  }
}
