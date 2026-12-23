import Phaser from 'phaser';
import type { ChimeUnlock, InspectLens, SequencePuzzle } from './types';
import { formatNum, formatSubscript } from './sequences';

export interface LoomSceneCallbacks {
  onBarClicked: (index: number) => void;
  onChimeClicked: (chimeId: 'crystal' | 'celestial') => void;
  onSceneReady: () => void;
}

interface BarVisual {
  index: number;
  x: number;
  baseY: number;
  height: number;
  targetHeight: number;
  pulse: number;
  hitZone: Phaser.GameObjects.Zone;
  labelIndex: Phaser.GameObjects.Text;
  labelValue: Phaser.GameObjects.Text;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface RingWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

export class LoomScene extends Phaser.Scene {
  private callbacks: LoomSceneCallbacks;
  private bgImage!: Phaser.GameObjects.Image;
  private vignetteGfx!: Phaser.GameObjects.Graphics;
  private chassisGfx!: Phaser.GameObjects.Graphics;
  private barsGfx!: Phaser.GameObjects.Graphics;
  private arcsGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private cylinder!: Phaser.GameObjects.Image;
  private gearLeftBig!: Phaser.GameObjects.Image;
  private gearLeftSmall!: Phaser.GameObjects.Image;
  private gearRightBig!: Phaser.GameObjects.Image;
  private gearRightSmall!: Phaser.GameObjects.Image;

  private chimeCrystal!: Phaser.GameObjects.Image;
  private chimeCelestial!: Phaser.GameObjects.Image;
  private chimeCrystalLabel!: Phaser.GameObjects.Text;
  private chimeCelestialLabel!: Phaser.GameObjects.Text;

  private bars: BarVisual[] = [];
  private arcTexts: Phaser.GameObjects.Text[] = [];
  private targetHeaderText!: Phaser.GameObjects.Text;
  private targetValueText!: Phaser.GameObjects.Text;
  private leapBadgeText!: Phaser.GameObjects.Text;
  private cylinderTitleText!: Phaser.GameObjects.Text;

  private currentPuzzle: SequencePuzzle | null = null;
  private inspectLens: InspectLens = 'diff';
  private solved = false;
  private chimesState: ChimeUnlock[] = [];
  private hoveredBar = -1;

  // Animation state
  private elapsedSec = 0;
  private gearSpeed = 0.45;
  private targetGearSpeed = 0.45;
  private jamTimer = 0;
  private celebrateTimer = 0;
  private melodyPlayTimer = 0;
  private sparks: SparkParticle[] = [];
  private rings: RingWave[] = [];
  private dustMotes: Array<{ x: number; y: number; r: number; vx: number; vy: number; phase: number }> = [];

  // Layout anchors
  private centerX = 640;
  private cylY = 340;
  private cylWidth = 440;
  private uiScale = 1;
  private targetChamberX = 900;
  private targetChamberY = 260;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor(callbacks: LoomSceneCallbacks) {
    super({ key: 'LoomScene' });
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('gear_large', 'assets/sprites/brass_gear_large.png');
    this.load.image('gear_small', 'assets/sprites/brass_gear_small.png');
    this.load.image('cylinder', 'assets/sprites/music_cylinder.png');
    this.load.image('chime_crystal', 'assets/sprites/chime_crystal.png');
    this.load.image('chime_celestial', 'assets/sprites/chime_celestial.png');
  }

  create(): void {
    this.elapsedSec = 0;
    this.gearSpeed = 0.45;
    this.targetGearSpeed = 0.45;
    this.jamTimer = 0;
    this.celebrateTimer = 0;
    this.melodyPlayTimer = 0;
    this.sparks = [];
    this.rings = [];
    this.bars = [];
    this.arcTexts = [];

    // 1. Workshop background
    this.bgImage = this.add.image(0, 0, 'workshop_bg').setOrigin(0.5);
    this.vignetteGfx = this.add.graphics();

    // 2. Ambient dust motes
    this.dustMotes = [];
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random() * this.scale.width,
        y: Math.random() * this.scale.height,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 3. Chassis & arch layer
    this.chassisGfx = this.add.graphics();

    // 4. Interlocking brass gears (behind cylinder ends)
    this.gearLeftBig = this.add.image(0, 0, 'gear_large').setOrigin(0.5);
    this.gearLeftSmall = this.add.image(0, 0, 'gear_small').setOrigin(0.5);
    this.gearRightBig = this.add.image(0, 0, 'gear_large').setOrigin(0.5);
    this.gearRightSmall = this.add.image(0, 0, 'gear_small').setOrigin(0.5);

    // 5. Pinned Brass Music Cylinder
    this.cylinder = this.add.image(0, 0, 'cylinder').setOrigin(0.5);

    // 6. Decorative unlocked chimes hanging from upper brass arch
    this.chimeCrystal = this.add
      .image(0, 0, 'chime_crystal')
      .setOrigin(0.5, 0.08)
      .setInteractive({ useHandCursor: true });
    this.chimeCrystal.on('pointerdown', () => this.callbacks.onChimeClicked('crystal'));

    this.chimeCelestial = this.add
      .image(0, 0, 'chime_celestial')
      .setOrigin(0.5, 0.08)
      .setInteractive({ useHandCursor: true });
    this.chimeCelestial.on('pointerdown', () => this.callbacks.onChimeClicked('celestial'));

    const chimeLabelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '11px',
      color: '#f5d896',
      backgroundColor: 'rgba(22, 12, 7, 0.82)',
      padding: { x: 5, y: 2 },
    };
    this.chimeCrystalLabel = this.add.text(0, 0, 'Crystal Chime', chimeLabelStyle).setOrigin(0.5);
    this.chimeCelestialLabel = this.add.text(0, 0, 'Astrolabe Chime', chimeLabelStyle).setOrigin(0.5);

    // 7. Bars & diagnostic arcs graphics
    this.barsGfx = this.add.graphics();
    this.arcsGfx = this.add.graphics();

    // 8. 4 Interactive Note-Step Bars (a1..a4)
    for (let i = 0; i < 4; i++) {
      const hitZone = this.add.zone(0, 0, 76, 150).setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', () => {
        this.pulseBar(i);
        this.callbacks.onBarClicked(i);
      });
      hitZone.on('pointerover', () => {
        this.hoveredBar = i;
      });
      hitZone.on('pointerout', () => {
        if (this.hoveredBar === i) this.hoveredBar = -1;
      });

      const labelIndex = this.add
        .text(0, 0, `a${formatSubscript(i + 1)}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          color: '#f6d38b',
          stroke: '#160c06',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      const labelValue = this.add
        .text(0, 0, '---', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '14px',
          color: '#fff6e2',
          backgroundColor: 'rgba(22, 12, 7, 0.88)',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5);

      this.bars.push({
        index: i,
        x: 0,
        baseY: 0,
        height: 40,
        targetHeight: 60,
        pulse: 0,
        hitZone,
        labelIndex,
        labelValue,
      });
    }

    // 9. 3 Diagnostic arc badge texts (between adjacent bars)
    for (let i = 0; i < 3; i++) {
      const txt = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          color: '#ffdf9a',
          backgroundColor: 'rgba(18, 10, 6, 0.92)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);
      this.arcTexts.push(txt);
    }

    // 10. Target synthesis chamber texts
    this.targetHeaderText = this.add
      .text(0, 0, 'TARGET a₅₀', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        color: '#ffd98a',
        stroke: '#140a05',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.targetValueText = this.add
      .text(0, 0, '? Hz', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        color: '#ffe8b6',
        backgroundColor: 'rgba(18, 10, 6, 0.9)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);

    this.leapBadgeText = this.add
      .text(0, 0, 'Explicit Leap →', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#f2c879',
        backgroundColor: 'rgba(20, 11, 6, 0.85)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5);

    this.cylinderTitleText = this.add
      .text(0, 0, 'Click any glowing bar to pluck its note', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#e6cfa3',
        backgroundColor: 'rgba(18, 10, 6, 0.78)',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5);

    // 11. Foreground FX layer
    this.fxGfx = this.add.graphics();

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.callbacks.onSceneReady();
  }

  public setPuzzle(puzzle: SequencePuzzle, solved: boolean): void {
    this.currentPuzzle = puzzle;
    this.solved = solved;
    this.updateBarTargets();
    this.updateArcTexts();
    this.updateTargetChamberText();
  }

  public setInspectLens(lens: InspectLens): void {
    this.inspectLens = lens;
    this.updateArcTexts();
  }

  public setChimes(chimes: ChimeUnlock[]): void {
    this.chimesState = chimes;
    this.refreshChimeSprites();
  }

  public pulseBar(index: number): void {
    if (index >= 0 && index < this.bars.length) {
      this.bars[index].pulse = 1;
      const b = this.bars[index];
      this.spawnRing(b.x, b.baseY - b.height * 0.6, 48 * this.uiScale, 0xffc65c);
      this.spawnSparks(b.x, b.baseY - b.height, 8, 0xffd275);
    }
  }

  public playMelodyAnimation(): void {
    this.melodyPlayTimer = 1.6;
    this.targetGearSpeed = 1.4;
  }

  public triggerSynthesisSuccess(): void {
    this.solved = true;
    this.celebrateTimer = 2.4;
    this.targetGearSpeed = 2.6;
    this.updateTargetChamberText();

    // Golden rings & celebratory sparks from cylinder and target chamber
    this.spawnRing(this.targetChamberX, this.targetChamberY, 130 * this.uiScale, 0x6ef09c);
    this.spawnRing(this.centerX, this.cylY - 40 * this.uiScale, 160 * this.uiScale, 0xffcf6b);
    this.spawnSparks(this.targetChamberX, this.targetChamberY, 28, 0xffe082);
    this.spawnSparks(this.centerX, this.cylY - 20 * this.uiScale, 20, 0x7ef5a8);
    this.bars.forEach((b) => {
      b.pulse = 1;
    });
  }

  public triggerGearJam(): void {
    this.jamTimer = 0.85;
    this.gearSpeed = 0;
    this.targetGearSpeed = 0.45;
    this.cameras.main.shake(260, 0.008);
    // Sparks from both gear pairs
    this.spawnSparks(this.gearLeftSmall.x, this.gearLeftSmall.y, 18, 0xff6238);
    this.spawnSparks(this.gearRightSmall.x, this.gearRightSmall.y, 18, 0xff9342);
    this.spawnRing(this.gearLeftSmall.x, this.gearLeftSmall.y, 70 * this.uiScale, 0xff5238);
  }

  public triggerChimeRingEffect(chimeId: 'crystal' | 'celestial'): void {
    const sprite = chimeId === 'crystal' ? this.chimeCrystal : this.chimeCelestial;
    this.spawnRing(sprite.x, sprite.y + 45 * this.uiScale, 85 * this.uiScale, 0xffe48a);
    this.spawnSparks(sprite.x, sprite.y + 45 * this.uiScale, 14, 0xfff0b3);
  }

  private layoutScene(w: number, h: number): void {
    // Cover-scale workshop background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Warm dark vignette to make brass & glowing tubes pop
    this.vignetteGfx.clear();
    this.vignetteGfx.fillStyle(0x110905, 0.42);
    this.vignetteGfx.fillRect(0, 0, w, h);

    // Reserve top bar (~54px) and bottom formula console (~210px desktop, ~158px short landscape)
    const compact = h < 480;
    const topMargin = compact ? 44 : 60;
    const bottomReserve = compact ? 156 : w < 860 ? 255 : 210;
    const usableH = Math.max(140, h - topMargin - bottomReserve);
    const usableCenterY = topMargin + usableH * 0.54;

    this.uiScale = Phaser.Math.Clamp(Math.min(w / 1180, usableH / 340), 0.55, 1.15);
    this.centerX = w * 0.455;
    this.cylY = usableCenterY + 56 * this.uiScale;
    this.cylWidth = 440 * this.uiScale;

    // Cylinder sprite (512x128 native)
    this.cylinder.setPosition(this.centerX, this.cylY).setScale(0.92 * this.uiScale);

    // Meshing gears flanking the cylinder
    const leftGearX = this.centerX - 245 * this.uiScale;
    const rightGearX = this.centerX + 245 * this.uiScale;
    this.gearLeftBig
      .setPosition(leftGearX - 42 * this.uiScale, this.cylY + 12 * this.uiScale)
      .setScale(0.56 * this.uiScale);
    this.gearLeftSmall
      .setPosition(leftGearX + 36 * this.uiScale, this.cylY - 22 * this.uiScale)
      .setScale(0.32 * this.uiScale);

    this.gearRightBig
      .setPosition(rightGearX + 42 * this.uiScale, this.cylY + 12 * this.uiScale)
      .setScale(0.56 * this.uiScale);
    this.gearRightSmall
      .setPosition(rightGearX - 36 * this.uiScale, this.cylY - 22 * this.uiScale)
      .setScale(0.32 * this.uiScale);

    // Decorative Chime Hanging Positions (flanking outer left & right studio arches, clear of Target Chamber)
    const archTopY = topMargin + 8 * this.uiScale;
    const leftChimeX = Math.max(66 * this.uiScale, w * 0.095);
    const rightChimeX = Math.min(w - 66 * this.uiScale, w * 0.905);
    this.chimeCrystal
      .setPosition(leftChimeX, archTopY)
      .setScale(0.54 * this.uiScale);
    this.chimeCrystalLabel.setPosition(
      this.chimeCrystal.x,
      this.chimeCrystal.y + 142 * this.uiScale
    );

    this.chimeCelestial
      .setPosition(rightChimeX, archTopY)
      .setScale(0.44 * this.uiScale);
    this.chimeCelestialLabel.setPosition(
      this.chimeCelestial.x,
      this.chimeCelestial.y + 124 * this.uiScale
    );

    // Position 4 Note-Step Bars evenly across cylinder
    const barSpan = 310 * this.uiScale;
    const startX = this.centerX - barSpan / 2;
    const stepX = barSpan / 3;
    const barBaseY = this.cylY - 38 * this.uiScale;

    this.bars.forEach((bar, i) => {
      bar.x = startX + i * stepX;
      bar.baseY = barBaseY;
      bar.hitZone.setPosition(bar.x, barBaseY - 64 * this.uiScale);
      bar.hitZone.setSize(74 * this.uiScale, 145 * this.uiScale);
      bar.labelIndex.setPosition(bar.x, barBaseY + 16 * this.uiScale);
      bar.labelIndex.setFontSize(`${Math.max(12, Math.round(15 * this.uiScale))}px`);
      bar.labelValue.setFontSize(`${Math.max(11, Math.round(13 * this.uiScale))}px`);
    });

    // Target Term Synthesis Chamber on right side
    this.targetChamberX = Math.min(rightChimeX - 140 * this.uiScale, this.centerX + 335 * this.uiScale);
    this.targetChamberY = barBaseY - 58 * this.uiScale;
    this.targetHeaderText
      .setPosition(this.targetChamberX, this.targetChamberY - 46 * this.uiScale)
      .setFontSize(`${Math.max(12, Math.round(14 * this.uiScale))}px`);
    this.targetValueText
      .setPosition(this.targetChamberX, this.targetChamberY + 8 * this.uiScale)
      .setFontSize(`${Math.max(14, Math.round(18 * this.uiScale))}px`);

    const lastBarX = this.bars[3]?.x ?? this.centerX + 150 * this.uiScale;
    const leapMidX = (lastBarX + 26 * this.uiScale + (this.targetChamberX - 72 * this.uiScale)) * 0.5;
    this.leapBadgeText
      .setPosition(leapMidX, this.targetChamberY - 64 * this.uiScale)
      .setFontSize(`${Math.max(10, Math.round(11 * this.uiScale))}px`);

    this.cylinderTitleText
      .setPosition(this.centerX, this.cylY + 56 * this.uiScale)
      .setFontSize(`${Math.max(10, Math.round(12 * this.uiScale))}px`);

    this.updateBarTargets();
    this.updateArcTexts();
    this.refreshChimeSprites();
  }

  private updateBarTargets(): void {
    if (!this.currentPuzzle || this.bars.length === 0) return;
    const terms = this.currentPuzzle.terms;
    const minVal = Math.min(...terms);
    const maxVal = Math.max(...terms);
    const span = Math.max(1e-6, maxVal - minVal);
    const minH = 38 * this.uiScale;
    const maxH = 122 * this.uiScale;

    terms.forEach((t, i) => {
      const norm = (t - minVal) / span;
      this.bars[i].targetHeight = minH + norm * (maxH - minH);
      this.bars[i].labelValue.setText(`${formatNum(t)}`);
    });
  }

  private updateArcTexts(): void {
    if (!this.currentPuzzle || this.arcTexts.length < 3) return;
    const terms = this.currentPuzzle.terms;

    if (this.inspectLens === 'off') {
      this.arcTexts.forEach((t) => t.setVisible(false));
      return;
    }

    const diffs = [terms[1] - terms[0], terms[2] - terms[1], terms[3] - terms[2]];
    const ratios = [
      terms[0] !== 0 ? terms[1] / terms[0] : 0,
      terms[1] !== 0 ? terms[2] / terms[1] : 0,
      terms[2] !== 0 ? terms[3] / terms[2] : 0,
    ];

    const diffsConst =
      Math.abs(diffs[0] - diffs[1]) < 1e-4 && Math.abs(diffs[1] - diffs[2]) < 1e-4;
    const ratiosConst =
      Math.abs(ratios[0] - ratios[1]) < 1e-4 && Math.abs(ratios[1] - ratios[2]) < 1e-4;

    for (let i = 0; i < 3; i++) {
      const txt = this.arcTexts[i];
      txt.setVisible(true);
      const b1 = this.bars[i];
      const b2 = this.bars[i + 1];
      const midX = (b1.x + b2.x) * 0.5;
      const topY = b1.baseY - Math.max(b1.targetHeight, b2.targetHeight) - 42 * this.uiScale;
      txt.setPosition(midX, topY);
      txt.setFontSize(`${Math.max(11, Math.round(12 * this.uiScale))}px`);

      if (this.inspectLens === 'diff') {
        const d = diffs[i];
        const sign = d >= 0 ? '+' : '';
        txt.setText(`${sign}${formatNum(d)}`);
        txt.setColor(diffsConst ? '#7effad' : '#e0a97a');
      } else {
        const r = ratios[i];
        txt.setText(`×${formatNum(r)}`);
        txt.setColor(ratiosConst ? '#76f7eb' : '#e0a97a');
      }
    }
  }

  private updateTargetChamberText(): void {
    if (!this.currentPuzzle) return;
    const sub = formatSubscript(this.currentPuzzle.targetN);
    this.targetHeaderText.setText(`TARGET a${sub}`);
    if (this.solved) {
      this.targetValueText.setText(`${formatNum(this.currentPuzzle.targetValue)} Hz`);
      this.targetValueText.setColor('#7effad');
    } else {
      this.targetValueText.setText(`? Hz`);
      this.targetValueText.setColor('#ffe8b6');
    }
  }

  private refreshChimeSprites(): void {
    const crystal = this.chimesState.find((c) => c.id === 'crystal');
    const celestial = this.chimesState.find((c) => c.id === 'celestial');

    if (crystal?.unlocked) {
      this.chimeCrystal.setVisible(true).setAlpha(crystal.enabled ? 1 : 0.45);
      this.chimeCrystal.clearTint();
      this.chimeCrystalLabel
        .setVisible(true)
        .setText(crystal.enabled ? 'Crystal: ON' : 'Crystal: OFF');
    } else {
      this.chimeCrystal.setVisible(true).setAlpha(0.18).setTint(0x4a3520);
      this.chimeCrystalLabel.setVisible(true).setText('5-Streak Chime');
    }

    if (celestial?.unlocked) {
      this.chimeCelestial.setVisible(true).setAlpha(celestial.enabled ? 1 : 0.45);
      this.chimeCelestial.clearTint();
      this.chimeCelestialLabel
        .setVisible(true)
        .setText(celestial.enabled ? 'Astrolabe: ON' : 'Astrolabe: OFF');
    } else {
      this.chimeCelestial.setVisible(true).setAlpha(0.18).setTint(0x4a3520);
      this.chimeCelestialLabel.setVisible(true).setText('10-Streak Chime');
    }
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  private spawnRing(x: number, y: number, maxRadius: number, color: number): void {
    this.rings.push({
      x,
      y,
      radius: 10,
      maxRadius,
      alpha: 0.9,
      color,
    });
  }

  public stepSim(dt: number): void {
    this.elapsedSec += dt;

    // Decay celebration & melody timers
    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
      if (this.celebrateTimer === 0) this.targetGearSpeed = 0.45;
    } else if (this.melodyPlayTimer > 0) {
      this.melodyPlayTimer = Math.max(0, this.melodyPlayTimer - dt);
      if (this.melodyPlayTimer === 0) this.targetGearSpeed = 0.45;
    }

    // Gear rotation & jam shake
    if (this.jamTimer > 0) {
      this.jamTimer = Math.max(0, this.jamTimer - dt);
      const jitter = Math.sin(this.elapsedSec * 75) * 0.08;
      this.gearLeftBig.rotation += jitter;
      this.gearLeftSmall.rotation -= jitter * 1.4;
      this.gearRightBig.rotation -= jitter;
      this.gearRightSmall.rotation += jitter * 1.4;

      const flashRed = Math.floor(this.jamTimer * 18) % 2 === 0;
      if (flashRed) {
        this.gearLeftSmall.setTint(0xff5a3c);
        this.gearRightSmall.setTint(0xff5a3c);
      } else {
        this.gearLeftSmall.clearTint();
        this.gearRightSmall.clearTint();
      }
      if (this.jamTimer === 0) {
        this.gearLeftSmall.clearTint();
        this.gearRightSmall.clearTint();
      }
    } else {
      this.gearSpeed = Phaser.Math.Linear(this.gearSpeed, this.targetGearSpeed, Math.min(1, dt * 4));
      this.gearLeftBig.rotation += this.gearSpeed * dt;
      this.gearLeftSmall.rotation -= this.gearSpeed * 1.65 * dt;
      this.gearRightBig.rotation -= this.gearSpeed * dt;
      this.gearRightSmall.rotation += this.gearSpeed * 1.65 * dt;
    }

    // Gentle pendulum sway on hanging chimes
    this.chimeCrystal.rotation = Math.sin(this.elapsedSec * 1.4) * 0.04;
    this.chimeCelestial.rotation = Math.sin(this.elapsedSec * 1.1 + 1.2) * 0.045;

    // Smoothly interpolate bar heights & decay pulses
    for (const bar of this.bars) {
      bar.height = Phaser.Math.Linear(bar.height, bar.targetHeight, Math.min(1, dt * 8));
      if (bar.pulse > 0) {
        bar.pulse = Math.max(0, bar.pulse - dt * 2.2);
      }
      bar.labelValue.setPosition(bar.x, bar.baseY - bar.height - 16 * this.uiScale);
    }

    // Update dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const d of this.dustMotes) {
      d.x += (d.vx + Math.sin(this.elapsedSec + d.phase) * 6) * dt;
      d.y += d.vy * dt;
      if (d.y < -10) {
        d.y = h + 10;
        d.x = Math.random() * w;
      }
      if (d.x < -10) d.x = w + 10;
      if (d.x > w + 10) d.x = -10;
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      if (p.life >= p.maxLife) {
        this.sparks.splice(i, 1);
      }
    }

    // Update expanding chime rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius = Phaser.Math.Linear(r.radius, r.maxRadius, Math.min(1, dt * 5));
      r.alpha -= dt * 1.3;
      if (r.alpha <= 0.02) {
        this.rings.splice(i, 1);
      }
    }

    this.redrawGraphics();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSim(dt);
  }

  private redrawGraphics(): void {
    const s = this.uiScale;

    // 1. Chassis & Mahogany Cradle
    this.chassisGfx.clear();
    const cradleW = 540 * s;
    const cradleH = 38 * s;
    this.chassisGfx.fillStyle(0x28160c, 0.94);
    this.chassisGfx.fillRoundedRect(
      this.centerX - cradleW / 2,
      this.cylY + 28 * s,
      cradleW,
      cradleH,
      10 * s
    );
    this.chassisGfx.lineStyle(2.5 * s, 0xd39b43, 0.9);
    this.chassisGfx.strokeRoundedRect(
      this.centerX - cradleW / 2,
      this.cylY + 28 * s,
      cradleW,
      cradleH,
      10 * s
    );

    // Target Term Synthesis Chamber (Ornate Brass Vacuum Tube Box)
    const boxW = 136 * s;
    const boxH = 128 * s;
    const chamberColor = this.solved ? 0x163824 : 0x22130b;
    const chamberBorder = this.solved ? 0x6ef09c : 0xd39b43;
    this.chassisGfx.fillStyle(chamberColor, 0.92);
    this.chassisGfx.fillRoundedRect(
      this.targetChamberX - boxW / 2,
      this.targetChamberY - boxH / 2,
      boxW,
      boxH,
      14 * s
    );
    this.chassisGfx.lineStyle(2.5 * s, chamberBorder, 0.95);
    this.chassisGfx.strokeRoundedRect(
      this.targetChamberX - boxW / 2,
      this.targetChamberY - boxH / 2,
      boxW,
      boxH,
      14 * s
    );

    // Subtle glowing filament inside target chamber
    const glowPulse = 0.25 + 0.12 * Math.sin(this.elapsedSec * 3);
    this.chassisGfx.fillStyle(this.solved ? 0x6ef09c : 0xffb84d, glowPulse);
    this.chassisGfx.fillCircle(this.targetChamberX, this.targetChamberY + 4 * s, 38 * s);

    // Dashed Explicit Leap Connector from a4 to Target Chamber
    if (this.bars.length === 4) {
      const b4 = this.bars[3];
      const startX = b4.x + 24 * s;
      const startY = b4.baseY - b4.height * 0.65;
      const endX = this.targetChamberX - boxW / 2 - 4 * s;
      const endY = this.targetChamberY;
      this.chassisGfx.lineStyle(2 * s, this.solved ? 0x6ef09c : 0xf2c879, 0.75);
      const segs = 10;
      for (let k = 0; k < segs; k += 2) {
        const t0 = k / segs;
        const t1 = Math.min(1, (k + 1) / segs);
        const x0 = Phaser.Math.Linear(startX, endX, t0);
        const y0 = Phaser.Math.Linear(startY, endY, t0) - Math.sin(t0 * Math.PI) * 26 * s;
        const x1 = Phaser.Math.Linear(startX, endX, t1);
        const y1 = Phaser.Math.Linear(startY, endY, t1) - Math.sin(t1 * Math.PI) * 26 * s;
        this.chassisGfx.beginPath();
        this.chassisGfx.moveTo(x0, y0);
        this.chassisGfx.lineTo(x1, y1);
        this.chassisGfx.strokePath();
      }
    }

    // 2. Glowing Note-Step Bars (a1..a4)
    this.barsGfx.clear();
    const barW = 34 * s;
    for (const bar of this.bars) {
      const isHovered = this.hoveredBar === bar.index;
      const glowExtra = bar.pulse * 0.55 + (isHovered ? 0.25 : 0);

      // Outer glass tube casing
      this.barsGfx.fillStyle(0x160c07, 0.85);
      this.barsGfx.fillRoundedRect(
        bar.x - barW / 2 - 3 * s,
        bar.baseY - bar.height - 4 * s,
        barW + 6 * s,
        bar.height + 6 * s,
        8 * s
      );

      // Inner glowing amber/gold filament bar
      const fillColor = this.solved ? 0x76f0a5 : bar.pulse > 0.2 ? 0xffe48f : 0xffb347;
      this.barsGfx.fillStyle(fillColor, Math.min(1, 0.78 + glowExtra));
      this.barsGfx.fillRoundedRect(
        bar.x - barW / 2,
        bar.baseY - bar.height,
        barW,
        bar.height,
        6 * s
      );

      // Specular highlight strip on left edge of tube
      this.barsGfx.fillStyle(0xfff7dc, 0.42);
      this.barsGfx.fillRoundedRect(
        bar.x - barW / 2 + 4 * s,
        bar.baseY - bar.height + 4 * s,
        5 * s,
        Math.max(8, bar.height - 8 * s),
        3 * s
      );

      // Brass rim outline & base cap
      this.barsGfx.lineStyle(2 * s, isHovered ? 0xffe8a3 : 0xd39b43, 0.95);
      this.barsGfx.strokeRoundedRect(
        bar.x - barW / 2 - 3 * s,
        bar.baseY - bar.height - 4 * s,
        barW + 6 * s,
        bar.height + 6 * s,
        8 * s
      );
      this.barsGfx.fillStyle(0xc88d32, 1);
      this.barsGfx.fillRoundedRect(
        bar.x - barW / 2 - 6 * s,
        bar.baseY - 4 * s,
        barW + 12 * s,
        8 * s,
        3 * s
      );
    }

    // 3. Diagnostic Arcs: Difference Step Bars (+d) vs. Spiral Ratio Rings (×r)
    this.arcsGfx.clear();
    if (this.currentPuzzle && this.inspectLens !== 'off' && this.bars.length === 4) {
      const terms = this.currentPuzzle.terms;
      const diffs = [terms[1] - terms[0], terms[2] - terms[1], terms[3] - terms[2]];
      const ratios = [
        terms[0] !== 0 ? terms[1] / terms[0] : 0,
        terms[1] !== 0 ? terms[2] / terms[1] : 0,
        terms[2] !== 0 ? terms[3] / terms[2] : 0,
      ];
      const diffsConst =
        Math.abs(diffs[0] - diffs[1]) < 1e-4 && Math.abs(diffs[1] - diffs[2]) < 1e-4;
      const ratiosConst =
        Math.abs(ratios[0] - ratios[1]) < 1e-4 && Math.abs(ratios[1] - ratios[2]) < 1e-4;

      for (let i = 0; i < 3; i++) {
        const b1 = this.bars[i];
        const b2 = this.bars[i + 1];
        const midX = (b1.x + b2.x) * 0.5;
        const arcTopY = b1.baseY - Math.max(b1.targetHeight, b2.targetHeight) - 36 * s;

        if (this.inspectLens === 'diff') {
          // Glowing step bridge arc for constant differences (+d)
          const color = diffsConst ? 0x6ef09c : 0xd48e54;
          this.arcsGfx.lineStyle(2.2 * s, color, diffsConst ? 0.92 : 0.65);
          this.arcsGfx.beginPath();
          this.arcsGfx.moveTo(b1.x, b1.baseY - b1.height - 6 * s);
          this.arcsGfx.lineTo(b1.x, arcTopY + 12 * s);
          this.arcsGfx.lineTo(b2.x, arcTopY + 12 * s);
          this.arcsGfx.lineTo(b2.x, b2.baseY - b2.height - 6 * s);
          this.arcsGfx.strokePath();
        } else {
          // Spiral ratio rings for geometric ratios (×r)
          const color = ratiosConst ? 0x58e3d5 : 0xd48e54;
          const ringY = arcTopY + 14 * s;
          this.arcsGfx.lineStyle(2 * s, color, ratiosConst ? 0.92 : 0.6);
          const rot = this.elapsedSec * (ratiosConst ? 1.8 : 0.5) + i;
          // Draw spiral-like concentric broken arcs
          for (let ring = 0; ring < 2; ring++) {
            const rad = (13 + ring * 8) * s;
            this.arcsGfx.beginPath();
            this.arcsGfx.arc(midX, ringY, rad, rot + ring * 1.4, rot + ring * 1.4 + Math.PI * 1.35);
            this.arcsGfx.strokePath();
          }
        }
      }
    }

    // 4. Foreground FX: Dust Motes, Rings, and Sparks
    this.fxGfx.clear();
    for (const d of this.dustMotes) {
      const a = 0.16 + 0.12 * Math.sin(this.elapsedSec * 1.5 + d.phase);
      this.fxGfx.fillStyle(0xffdfa0, a);
      this.fxGfx.fillCircle(d.x, d.y, d.r);
    }

    for (const r of this.rings) {
      this.fxGfx.lineStyle(3 * s, r.color, Math.max(0, r.alpha));
      this.fxGfx.strokeCircle(r.x, r.y, r.radius);
    }

    for (const p of this.sparks) {
      const a = 1 - p.life / p.maxLife;
      this.fxGfx.fillStyle(p.color, a);
      this.fxGfx.fillCircle(p.x, p.y, p.size * a);
    }
  }
}
