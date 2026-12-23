import Phaser from 'phaser';
import {
  GameScreen,
  GameStateSnapshot,
  PassengerOrder,
  QuadrantKey,
} from '../types';
import {
  UNIT_CIRCLE_STOPS,
  findNearestStop,
  generateShiftOrders,
  getQuadrantName,
  normalizeAngleRad,
  shortestAngleDiff,
} from '../unitCircle';
import { TwilightAudio } from '../audio';

export interface SceneHooks {
  onStateChange: (
    snapshot: GameStateSnapshot,
    order: PassengerOrder | null,
    nearestStopLabel: string
  ) => void;
  onFeedback: (text: string, tone: 'neutral' | 'success' | 'gentle') => void;
  onShiftComplete: (shift: number, score: number, stars: number, accuracyPct: number) => void;
  onPersistStats: (score: number, bestStreak: number, stars: number, shift: number) => void;
}

interface TwinkleStar {
  xFrac: number;
  yFrac: number;
  radius: number;
  phase: number;
  speed: number;
}

interface WaterShimmer {
  xFrac: number;
  yFrac: number;
  width: number;
  color: number;
  phase: number;
  speed: number;
}

interface FlyingReward {
  sprite: Phaser.GameObjects.Image;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
  t: number;
  duration: number;
}

const ANGLE_LOCK_TOLERANCE_RAD = Phaser.Math.DegToRad(8.5);
const MAGNETIC_SNAP_TOLERANCE_RAD = Phaser.Math.DegToRad(7.5);
const CABIN_COUNT = 8;

export class FerrisWheelScene extends Phaser.Scene {
  private audio!: TwilightAudio;
  private hooks!: SceneHooks;

  // Game state
  private screen: GameScreen = 'title';
  private shift = 1;
  private orders: PassengerOrder[] = [];
  private orderIndex = 0;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private stars = 0;
  private shiftAttempts = 0;
  private shiftSuccesses = 0;

  // Wheel physics & angle
  private wheelAngleRad = 0; // Active cabin angle in standard math radians (0 = +x right, CCW positive)
  private angularVel = 0;
  private isDraggingWheel = false;
  private dragLastPointerAngle = 0;
  private lastStopIndex = 0;
  private wasAngleLocked = false;

  // Gentle reset animation state
  private isResetting = false;
  private resetStartAngle = 0;
  private resetTargetAngle = 0;
  private resetElapsed = 0;
  private resetDuration = 1.05;

  // Operator selections
  private selectedCoord: string | null = null;
  private selectedQuadrant: QuadrantKey | null = null;
  private hintsEnabled = false;

  // Timing reward drop cycle (1 -> 2 -> 3)
  private rewardCycleTimer = 0;
  private rewardTier: 1 | 2 | 3 = 1;

  // Layout geometry (computed in layoutScene)
  private viewW = 1280;
  private viewH = 720;
  private wheelCX = 430;
  private wheelCY = 365;
  private wheelR = 215;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private ambientGfx!: Phaser.GameObjects.Graphics;
  private structureGfx!: Phaser.GameObjects.Graphics;
  private wheelGfx!: Phaser.GameObjects.Graphics;
  private guideGfx!: Phaser.GameObjects.Graphics;
  private operatorBooth!: Phaser.GameObjects.Image;
  private cabins: Phaser.GameObjects.Image[] = [];
  private cabinSwayAngles: number[] = [];

  private stopLabels: Phaser.GameObjects.Text[] = [];
  private axisLabels: Phaser.GameObjects.Text[] = [];
  private quadrantLabels: Phaser.GameObjects.Text[] = [];
  private cosBadge!: Phaser.GameObjects.Text;
  private sinBadge!: Phaser.GameObjects.Text;
  private activeTagBg!: Phaser.GameObjects.Graphics;
  private activeTagText!: Phaser.GameObjects.Text;
  private platformLabel!: Phaser.GameObjects.Text;

  private twinkleStars: TwinkleStar[] = [];
  private waterShimmers: WaterShimmer[] = [];
  private flyingRewards: FlyingReward[] = [];
  private floatingTexts: Array<{
    text: Phaser.GameObjects.Text;
    vy: number;
    life: number;
    maxLife: number;
  }> = [];

  // Input keys
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyQ!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyH!: Phaser.Input.Keyboard.Key;
  private keyM!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;

  private elapsedTotal = 0;
  private isPausedSim = false;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private lastGamepadButtons: boolean[] = [];

  constructor() {
    super({ key: 'FerrisWheelScene' });
  }

  public configure(audio: TwilightAudio, hooks: SceneHooks, initialBestStreak: number): void {
    this.audio = audio;
    this.hooks = hooks;
    this.bestStreak = initialBestStreak;
  }

  public preload(): void {
    this.load.image('bg_boardwalk', 'assets/backgrounds/twilight_boardwalk_bg.png');
    this.load.image('gondola_cabin', 'assets/sprites/gondola_cabin.png');
    this.load.image('reward_token', 'assets/sprites/reward_token.png');
    this.load.image('operator_booth', 'assets/sprites/operator_booth.png');
  }

  public create(): void {
    // Reset per-run references cleanly (Phaser singleton scene safeguard)
    this.cabins = [];
    this.cabinSwayAngles = [];
    this.stopLabels = [];
    this.axisLabels = [];
    this.quadrantLabels = [];
    this.flyingRewards = [];
    this.floatingTexts = [];
    this.isDraggingWheel = false;
    this.dragLastPointerAngle = 0;
    this.isResetting = false;
    this.angularVel = 0;
    this.rewardTier = 1;
    this.rewardCycleTimer = 0;

    // 1. Background image
    this.bgImage = this.add.image(0, 0, 'bg_boardwalk').setOrigin(0.5, 0.5).setDepth(0);

    // Ambient twilight stars & shimmering water lights
    this.initAmbientParticles();
    this.ambientGfx = this.add.graphics().setDepth(1);

    // 2. Wheel pier structure & operator booth
    this.structureGfx = this.add.graphics().setDepth(2);
    this.operatorBooth = this.add.image(0, 0, 'operator_booth').setOrigin(0.5, 1).setDepth(3);

    // 3. Unit circle wheel & spokes
    this.wheelGfx = this.add.graphics().setDepth(4);

    // 4. Quadrant watermark labels
    const quadDefs: Array<{ text: string; color: string }> = [
      { text: 'Q I\nAll +', color: '#5effb8' },
      { text: 'Q II\nSin +', color: '#ff85d0' },
      { text: 'Q III\nTan +', color: '#ffd166' },
      { text: 'Q IV\nCos +', color: '#5eeaff' },
    ];
    for (const qd of quadDefs) {
      const txt = this.add
        .text(0, 0, qd.text, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: qd.color,
          align: 'center',
          stroke: '#090d22',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setAlpha(0.55)
        .setDepth(5);
      this.quadrantLabels.push(txt);
    }

    // 5. Axis endpoint labels
    const axisTexts = ['(1, 0)', '(0, 1)', '(-1, 0)', '(0, -1)'];
    for (const at of axisTexts) {
      const txt = this.add
        .text(0, 0, at, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#b8c8f5',
          backgroundColor: 'rgba(11, 15, 38, 0.72)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(6);
      this.axisLabels.push(txt);
    }

    // 6. 16 Radian stop labels around the outer rim
    for (const stop of UNIT_CIRCLE_STOPS) {
      const txt = this.add
        .text(0, 0, stop.radLabel, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#d8e6ff',
          stroke: '#070a1d',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(6);
      this.stopLabels.push(txt);
    }

    // 7. Live sin/cos projection graphics & badges
    this.guideGfx = this.add.graphics().setDepth(7);

    this.cosBadge = this.add
      .text(0, 0, 'cos θ = 1.00', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#5eeaff',
        backgroundColor: 'rgba(8, 16, 40, 0.88)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.sinBadge = this.add
      .text(0, 0, 'sin θ = 0.00', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ff7ad0',
        backgroundColor: 'rgba(28, 10, 36, 0.88)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.platformLabel = this.add
      .text(0, 0, 'y = sin θ', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffd166',
        backgroundColor: 'rgba(14, 18, 44, 0.85)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(10);

    // 8. 8 Gondola cabins (index 0 is the Active Operator Cabin!)
    for (let i = 0; i < CABIN_COUNT; i++) {
      const cabin = this.add.image(0, 0, 'gondola_cabin').setOrigin(0.5, 0.16).setDepth(i === 0 ? 9 : 8);
      if (i > 0) {
        cabin.setAlpha(0.62);
      }
      this.cabins.push(cabin);
      this.cabinSwayAngles.push(0);
    }

    // 9. Active Cabin Radical Coordinate Popup Tag
    this.activeTagBg = this.add.graphics().setDepth(11);
    this.activeTagText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0a0f2c',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(12);

    // 10. Input listeners
    this.setupInputs();

    // 11. Layout & resize handler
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

    // Prepare Shift 1 orders in background so title screen has live spinning wheel
    this.orders = generateShiftOrders(1);
    this.emitState();
  }

  private initAmbientParticles(): void {
    this.twinkleStars = [];
    for (let i = 0; i < 42; i++) {
      this.twinkleStars.push({
        xFrac: (i * 0.173 + 0.05) % 0.96,
        yFrac: 0.03 + ((i * 0.291) % 0.42),
        radius: 1 + (i % 3) * 0.65,
        phase: i * 1.17,
        speed: 1.2 + (i % 4) * 0.45,
      });
    }
    this.waterShimmers = [];
    const shimmerColors = [0x5eeaff, 0xff66c4, 0xffd166];
    for (let i = 0; i < 24; i++) {
      this.waterShimmers.push({
        xFrac: 0.05 + ((i * 0.237) % 0.88),
        yFrac: 0.72 + ((i * 0.131) % 0.24),
        width: 18 + (i % 5) * 14,
        color: shimmerColors[i % shimmerColors.length],
        phase: i * 0.83,
        speed: 1.4 + (i % 3) * 0.55,
      });
    }
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyQ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.keyH = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
      this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

      this.keyQ.on('down', () => {
        if (this.screen === 'playing') this.stepToStop(-1);
      });
      this.keyE.on('down', () => {
        if (this.screen === 'playing') this.stepToStop(1);
      });
      this.keyH.on('down', () => {
        if (this.screen === 'playing') this.toggleHint();
      });
      this.keyM.on('down', () => {
        this.audio.toggleMute();
      });
      const onActionKey = () => {
        if (this.screen === 'title') {
          this.startShift(1);
        } else if (this.screen === 'playing') {
          this.attemptDock();
        } else if (this.screen === 'shift_complete') {
          this.startShift(this.shift + 1);
        }
      };
      this.keySpace.on('down', onActionKey);
      this.keyEnter.on('down', onActionKey);
    }

    // Pointer drag directly on the Ferris wheel
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.isResetting) return;

      const dx = pointer.x - this.wheelCX;
      const dy = -(pointer.y - this.wheelCY); // Standard math Y-up
      const dist = Math.hypot(dx, dy);
      if (dist <= this.wheelR * 1.42 && dist >= 16) {
        this.isDraggingWheel = true;
        this.dragLastPointerAngle = Math.atan2(dy, dx);
        this.angularVel = 0;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingWheel || this.screen !== 'playing' || this.isResetting) return;
      const dx = pointer.x - this.wheelCX;
      const dy = -(pointer.y - this.wheelCY);
      if (Math.hypot(dx, dy) < 12) return;
      const curr = Math.atan2(dy, dx);
      const delta = shortestAngleDiff(curr, this.dragLastPointerAngle);
      this.dragLastPointerAngle = curr;
      this.applyAngleDelta(delta);
    });

    this.input.on('pointerup', () => {
      if (this.isDraggingWheel) {
        this.isDraggingWheel = false;
        this.snapIfNearStop();
      }
    });
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    // Cover-scale background image cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2);
      const scaleX = this.viewW / this.bgImage.width;
      const scaleY = this.viewH / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Reserve space for the right-hand Operator Console & Top HUD
    const isCompact = this.viewW <= 920 || this.viewH <= 520;
    const consoleReserve = Math.min(isCompact ? 314 : 368, this.viewW * 0.46);
    const topReserve = isCompact ? 54 : 66;
    const availW = Math.max(220, this.viewW - consoleReserve - 20);
    const availH = Math.max(200, this.viewH - topReserve - 24);

    this.wheelR = Math.max(88, Math.min(availW * 0.365, availH * 0.385, 238));
    this.wheelCX = 16 + availW * 0.5;
    this.wheelCY = topReserve + availH * 0.51;

    // Position operator booth at the lower-left boardwalk base of the wheel
    if (this.operatorBooth) {
      const boothScale = Phaser.Math.Clamp(this.wheelR / 470, 0.24, 0.5);
      this.operatorBooth.setScale(boothScale);
      const deckY = Math.min(this.viewH - 8, this.wheelCY + this.wheelR * 1.24);
      this.operatorBooth.setPosition(
        Math.max(54, this.wheelCX - this.wheelR * 0.88),
        deckY
      );
    }

    // Scale cabins proportionally to wheel radius
    const activeCabinScale = Phaser.Math.Clamp(this.wheelR / 780, 0.14, 0.27);
    const passiveCabinScale = activeCabinScale * 0.78;
    this.cabins.forEach((c, i) => {
      c.setScale(i === 0 ? activeCabinScale : passiveCabinScale);
    });

    // Position quadrant watermarks inside the 4 quadrants
    const qOffset = this.wheelR * 0.44;
    const qPositions = [
      { x: this.wheelCX + qOffset, y: this.wheelCY - qOffset },
      { x: this.wheelCX - qOffset, y: this.wheelCY - qOffset },
      { x: this.wheelCX - qOffset, y: this.wheelCY + qOffset },
      { x: this.wheelCX + qOffset, y: this.wheelCY + qOffset },
    ];
    const qFontSize = this.wheelR < 140 ? '11px' : '14px';
    this.quadrantLabels.forEach((lbl, idx) => {
      lbl.setFontSize(qFontSize);
      lbl.setPosition(qPositions[idx].x, qPositions[idx].y);
    });

    // Position 16 radian stop labels around outer rim
    const labelRadius = this.wheelR + (this.wheelR < 145 ? 20 : 28);
    const stopFontSize = this.wheelR < 145 ? '10px' : '12px';
    UNIT_CIRCLE_STOPS.forEach((stop, idx) => {
      const lbl = this.stopLabels[idx];
      if (!lbl) return;
      lbl.setFontSize(stopFontSize);
      lbl.setPosition(
        this.wheelCX + Math.cos(stop.rad) * labelRadius,
        this.wheelCY - Math.sin(stop.rad) * labelRadius
      );
    });

    // Position axis labels slightly inside the outer rim along the 4 axes
    const axisR = this.wheelR * 0.76;
    const axisOffsets = [
      { x: this.wheelCX + axisR, y: this.wheelCY + 14 },
      { x: this.wheelCX + 26, y: this.wheelCY - axisR },
      { x: this.wheelCX - axisR, y: this.wheelCY + 14 },
      { x: this.wheelCX + 28, y: this.wheelCY + axisR },
    ];
    this.axisLabels.forEach((lbl, idx) => {
      lbl.setVisible(this.wheelR >= 135);
      lbl.setPosition(axisOffsets[idx].x, axisOffsets[idx].y);
    });

    this.drawStructure();
  }

  private drawStructure(): void {
    const g = this.structureGfx;
    g.clear();

    const deckY = Math.min(this.viewH - 6, this.wheelCY + this.wheelR * 1.24);
    const legSpread = this.wheelR * 0.72;

    // Boardwalk pier deck silhouette at bottom of wheel
    g.fillStyle(0x111530, 0.92);
    g.fillRect(0, deckY - 6, this.viewW, this.viewH - deckY + 10);
    g.lineStyle(2, 0xffd166, 0.55);
    g.lineBetween(0, deckY - 6, this.viewW, deckY - 6);

    // Support A-frame legs from wheel hub to pier deck
    g.lineStyle(7, 0x161c3d, 0.95);
    g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX - legSpread, deckY);
    g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX + legSpread, deckY);

    g.lineStyle(2, 0x5eeaff, 0.42);
    g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX - legSpread, deckY);
    g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX + legSpread, deckY);

    // Cross-brace
    const midY = this.wheelCY + (deckY - this.wheelCY) * 0.62;
    const midSpan = legSpread * 0.62;
    g.lineStyle(3, 0x26315e, 0.9);
    g.lineBetween(this.wheelCX - midSpan, midY, this.wheelCX + midSpan, midY);

    // Vertical Boarding Elevator Rail on the right of the wheel (for exact sin θ height visual)
    const railX = this.wheelCX + this.wheelR + (this.wheelR < 145 ? 42 : 56);
    if (railX < this.viewW - 320) {
      g.lineStyle(3, 0x2a3568, 0.85);
      g.lineBetween(railX, this.wheelCY - this.wheelR, railX, this.wheelCY + this.wheelR);
      g.lineStyle(1.5, 0xff66c4, 0.4);
      g.lineBetween(railX - 4, this.wheelCY - this.wheelR, railX + 4, this.wheelCY - this.wheelR);
      g.lineBetween(railX - 4, this.wheelCY, railX + 4, this.wheelCY);
      g.lineBetween(railX - 4, this.wheelCY + this.wheelR, railX + 4, this.wheelCY + this.wheelR);
    }
  }

  public startShift(shiftNumber: number): void {
    this.audio.unlockAndStartBgm();
    this.shift = Math.max(1, shiftNumber);
    this.orders = generateShiftOrders(this.shift);
    this.orderIndex = 0;
    this.shiftAttempts = 0;
    this.shiftSuccesses = 0;
    this.screen = 'playing';
    this.selectedCoord = null;
    this.selectedQuadrant = null;
    this.isResetting = false;
    this.wasAngleLocked = false;
    this.wheelAngleRad = 0;
    this.angularVel = 0;
    this.rewardCycleTimer = 0;
    this.rewardTier = 1;

    this.hooks.onFeedback(
      `Shift ${this.shift} started! Spin the wheel to θ = ${this.getCurrentOrder()?.promptLabel ?? ''}, snap coordinates, and dock.`,
      'neutral'
    );
    this.emitState();
  }

  public getCurrentOrder(): PassengerOrder | null {
    if (this.orderIndex < 0 || this.orderIndex >= this.orders.length) return null;
    return this.orders[this.orderIndex];
  }

  public stepToStop(deltaStops: number): void {
    if (this.screen !== 'playing' || this.isResetting) return;
    this.audio.unlockAndStartBgm();
    const { index } = findNearestStop(this.wheelAngleRad);
    const nextIdx = (index + deltaStops + UNIT_CIRCLE_STOPS.length) % UNIT_CIRCLE_STOPS.length;
    const targetRad = UNIT_CIRCLE_STOPS[nextIdx].rad;
    const diff = shortestAngleDiff(targetRad, normalizeAngleRad(this.wheelAngleRad));
    this.applyAngleDelta(diff);
    this.audio.playWheelTick();
  }

  public nudgeDegrees(deltaDeg: number): void {
    if (this.screen !== 'playing' || this.isResetting) return;
    this.audio.unlockAndStartBgm();
    this.applyAngleDelta(Phaser.Math.DegToRad(deltaDeg));
    this.snapIfNearStop();
  }

  public setAngleRadDirect(rad: number): void {
    this.wheelAngleRad = rad;
    this.checkAngleLockChange();
    this.emitState();
  }

  public selectCoord(coord: string): void {
    if (this.screen !== 'playing' || this.isResetting) return;
    this.audio.unlockAndStartBgm();
    this.selectedCoord = coord;
    this.audio.playChipSnap();
    this.emitState();
  }

  public selectQuadrant(quad: QuadrantKey): void {
    if (this.screen !== 'playing' || this.isResetting) return;
    this.audio.unlockAndStartBgm();
    this.selectedQuadrant = quad;
    this.audio.playChipSnap();
    this.emitState();
  }

  public toggleHint(): void {
    this.audio.unlockAndStartBgm();
    this.hintsEnabled = !this.hintsEnabled;
    this.audio.playChipSnap();
    this.emitState();
  }

  private applyAngleDelta(deltaRad: number): void {
    this.wheelAngleRad += deltaRad;

    // Give cabins subtle pendulum sway
    for (let i = 0; i < this.cabinSwayAngles.length; i++) {
      this.cabinSwayAngles[i] = Phaser.Math.Clamp(
        this.cabinSwayAngles[i] - deltaRad * 0.45,
        -0.32,
        0.32
      );
    }

    const nearest = findNearestStop(this.wheelAngleRad);
    if (nearest.index !== this.lastStopIndex) {
      this.lastStopIndex = nearest.index;
      this.audio.playWheelTick();
    }
    this.checkAngleLockChange();
    this.emitState();
  }

  private snapIfNearStop(): void {
    const nearest = findNearestStop(this.wheelAngleRad);
    if (Math.abs(nearest.diff) <= MAGNETIC_SNAP_TOLERANCE_RAD) {
      this.wheelAngleRad -= nearest.diff;
      this.checkAngleLockChange();
      this.emitState();
    }
  }

  private isAngleLocked(): boolean {
    const order = this.getCurrentOrder();
    if (!order) return false;
    const diff = Math.abs(shortestAngleDiff(normalizeAngleRad(this.wheelAngleRad), order.stop.rad));
    return diff <= ANGLE_LOCK_TOLERANCE_RAD;
  }

  private checkAngleLockChange(): void {
    const locked = this.isAngleLocked();
    if (locked && !this.wasAngleLocked && this.screen === 'playing') {
      this.audio.playAngleLock();
    }
    this.wasAngleLocked = locked;
  }

  public attemptDock(): boolean {
    if (this.screen !== 'playing' || this.isResetting) return false;
    const order = this.getCurrentOrder();
    if (!order) return false;
    this.audio.unlockAndStartBgm();

    this.shiftAttempts++;

    const angleOk = this.isAngleLocked();
    const coordOk = this.selectedCoord === order.stop.coordLabel;
    const quadOk = this.selectedQuadrant === order.stop.quadrant;

    if (angleOk && coordOk && quadOk) {
      // Snap cleanly to exact stop for crisp visual alignment
      const diff = shortestAngleDiff(order.stop.rad, normalizeAngleRad(this.wheelAngleRad));
      this.wheelAngleRad += diff;

      this.shiftSuccesses++;
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;

      const dropCount = this.rewardTier;
      const basePoints = 100;
      const streakBonus = Math.min(this.streak * 20, 120);
      const timingBonus = dropCount * 50;
      const gained = basePoints + streakBonus + timingBonus;

      this.score += gained;
      this.stars += dropCount;

      this.audio.playDockFanfare(dropCount);
      this.spawnRewardDrops(dropCount, gained);
      this.hooks.onFeedback(
        `Docked at ${order.promptLabel} = ${order.stop.coordLabel}! +${gained} pts & ${'★'.repeat(dropCount)} (${dropCount} reward drop${dropCount > 1 ? 's' : ''})!`,
        'success'
      );
      this.hooks.onPersistStats(this.score, this.bestStreak, this.stars, this.shift);

      // Advance to next passenger order or finish shift
      this.orderIndex++;
      this.selectedCoord = null;
      this.selectedQuadrant = null;
      this.wasAngleLocked = false;

      if (this.orderIndex >= this.orders.length) {
        this.screen = 'shift_complete';
        const accuracyPct = Math.round((this.shiftSuccesses / Math.max(1, this.shiftAttempts)) * 100);
        this.hooks.onShiftComplete(this.shift, this.score, this.stars, accuracyPct);
      }
      this.emitState();
      return true;
    }

    // Gentle reset: cycle cabin around for another pass without harsh failure!
    this.streak = 0;
    this.audio.playGentleReset();

    let hintMsg = '';
    if (!angleOk) {
      hintMsg = `Angle off target! ${order.explanation} Cycling cabin around for another pass...`;
    } else if (!quadOk) {
      hintMsg = `Check quadrant signs: ${order.stop.astcHint}. Cycling cabin around...`;
    } else if (!coordOk) {
      hintMsg = `Verify (cos θ, sin θ): x is cosine, y is sine (${order.stop.astcHint}). Cycling cabin around...`;
    }

    this.hooks.onFeedback(hintMsg, 'gentle');
    this.triggerGentleResetCycle();
    this.emitState();
    return false;
  }

  private triggerGentleResetCycle(): void {
    this.isResetting = true;
    this.resetElapsed = 0;
    this.resetDuration = 1.05;
    this.resetStartAngle = this.wheelAngleRad;
    // Gently rotate a full comforting loop (+2π) minus a slight offset so the player re-approaches cleanly
    this.resetTargetAngle = this.wheelAngleRad + Math.PI * 2;
  }

  private spawnRewardDrops(count: 1 | 2 | 3, pointsGained: number): void {
    const cabinX = this.wheelCX + Math.cos(this.wheelAngleRad) * this.wheelR;
    const cabinY = this.wheelCY - Math.sin(this.wheelAngleRad) * this.wheelR;

    for (let i = 0; i < count; i++) {
      const sprite = this.add
        .image(cabinX, cabinY, 'reward_token')
        .setScale(0.18)
        .setDepth(15);

      const spreadX = (i - (count - 1) / 2) * 58;
      this.flyingRewards.push({
        sprite,
        startX: cabinX,
        startY: cabinY,
        ctrlX: cabinX + spreadX,
        ctrlY: cabinY - 110 - i * 18,
        endX: Math.min(260, this.viewW * 0.24),
        endY: 32,
        t: -i * 0.1,
        duration: 0.85,
      });
    }

    const pop = this.add
      .text(cabinX, Math.max(48, cabinY - 62), `+${pointsGained}  ${'★'.repeat(count)}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffd166',
        stroke: '#120a2e',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(16);

    this.floatingTexts.push({
      text: pop,
      vy: -48,
      life: 0,
      maxLife: 1.25,
    });
  }

  public stepSimulation(dtSeconds: number): void {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
    this.elapsedTotal += dt;

    if (this.screen === 'title' || this.screen === 'shift_complete') {
      // Gentle scenic idle rotation on title / shift summary
      this.wheelAngleRad += dt * 0.28;
    } else if (this.screen === 'playing') {
      // Reward drop cycle (1 -> 2 -> 3) every 1.45 seconds
      this.rewardCycleTimer += dt;
      const cycleIndex = Math.floor(this.rewardCycleTimer / 1.45) % 3;
      const nextTier = (cycleIndex + 1) as 1 | 2 | 3;
      if (nextTier !== this.rewardTier) {
        this.rewardTier = nextTier;
        this.emitState();
      }

      if (this.isResetting) {
        this.resetElapsed += dt;
        const p = Math.min(1, this.resetElapsed / this.resetDuration);
        // Smooth cubic ease in-out
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        this.wheelAngleRad = Phaser.Math.Linear(this.resetStartAngle, this.resetTargetAngle, eased);
        if (p >= 1) {
          this.isResetting = false;
          this.wheelAngleRad = normalizeAngleRad(this.wheelAngleRad);
          this.checkAngleLockChange();
          this.emitState();
        }
      } else {
        // Keyboard smooth rotation
        let spinInput = 0;
        if (this.cursors?.left?.isDown || this.keyA?.isDown) spinInput += 1; // CCW (+θ)
        if (this.cursors?.right?.isDown || this.keyD?.isDown) spinInput -= 1; // CW (-θ)

        // Hardware gamepad polling
        spinInput += this.pollGamepadSpin();

        if (spinInput !== 0) {
          this.angularVel = spinInput * 1.65;
          this.applyAngleDelta(this.angularVel * dt);
        } else if (Math.abs(this.angularVel) > 0.01 && !this.isDraggingWheel) {
          this.angularVel *= Math.pow(0.08, dt);
          this.applyAngleDelta(this.angularVel * dt);
          if (Math.abs(this.angularVel) <= 0.06) {
            this.angularVel = 0;
            this.snapIfNearStop();
          }
        }
      }
    }

    // Damp cabin pendulum sway smoothly
    for (let i = 0; i < this.cabinSwayAngles.length; i++) {
      this.cabinSwayAngles[i] *= Math.pow(0.04, dt);
    }

    // Animate flying reward stars
    for (let i = this.flyingRewards.length - 1; i >= 0; i--) {
      const r = this.flyingRewards[i];
      r.t += dt / r.duration;
      if (r.t < 0) continue;
      if (r.t >= 1) {
        r.sprite.destroy();
        this.flyingRewards.splice(i, 1);
        continue;
      }
      const u = 1 - r.t;
      const x = u * u * r.startX + 2 * u * r.t * r.ctrlX + r.t * r.t * r.endX;
      const y = u * u * r.startY + 2 * u * r.t * r.ctrlY + r.t * r.t * r.endY;
      r.sprite.setPosition(x, y);
      r.sprite.setRotation(r.t * Math.PI * 3);
      r.sprite.setScale(0.18 * (1 - r.t * 0.45));
    }

    // Animate floating score texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.max(0, 1 - ft.life / ft.maxLife));
      if (ft.life >= ft.maxLife) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }

    this.renderFrame();
  }

  private pollGamepadSpin(): number {
    const pads = navigator.getGamepads?.();
    if (!pads) return 0;
    for (const pad of pads) {
      if (!pad) continue;
      let axis = 0;
      if (Math.abs(pad.axes[0] ?? 0) > 0.22) {
        axis = -(pad.axes[0] ?? 0);
      }
      if (pad.buttons[14]?.pressed) axis += 1;
      if (pad.buttons[15]?.pressed) axis -= 1;

      const aPressed = Boolean(pad.buttons[0]?.pressed);
      if (aPressed && !this.lastGamepadButtons[0]) {
        if (this.screen === 'title') this.startShift(1);
        else if (this.screen === 'playing') this.attemptDock();
        else if (this.screen === 'shift_complete') this.startShift(this.shift + 1);
      }
      this.lastGamepadButtons[0] = aPressed;
      if (axis !== 0) return Phaser.Math.Clamp(axis, -1, 1);
    }
    return 0;
  }

  public update(_time: number, delta: number): void {
    if (this.isPausedSim) return;
    this.stepSimulation(delta / 1000);
  }

  private renderFrame(): void {
    this.renderAmbient();
    this.renderWheel();
    this.renderGuidesAndCabins();
  }

  private renderAmbient(): void {
    const g = this.ambientGfx;
    g.clear();

    // Twinkling twilight stars
    for (const st of this.twinkleStars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsedTotal * st.speed + st.phase));
      g.fillStyle(0xfff4d6, alpha);
      g.fillCircle(st.xFrac * this.viewW, st.yFrac * this.viewH, st.radius);
    }

    // Shimmering neon water reflections
    for (const sh of this.waterShimmers) {
      const wave = Math.sin(this.elapsedTotal * sh.speed + sh.phase);
      const alpha = 0.08 + 0.14 * (0.5 + 0.5 * wave);
      const x = sh.xFrac * this.viewW + wave * 6;
      const y = sh.yFrac * this.viewH;
      g.fillStyle(sh.color, alpha);
      g.fillRoundedRect(x - sh.width / 2, y, sh.width, 3, 2);
    }
  }

  private renderWheel(): void {
    const g = this.wheelGfx;
    g.clear();

    const cx = this.wheelCX;
    const cy = this.wheelCY;
    const r = this.wheelR;

    // Subtle dark backdrop disc for crisp math contrast over twilight clouds
    g.fillStyle(0x0b0f2a, 0.58);
    g.fillCircle(cx, cy, r);

    // Subtle unit-circle axes (x = cos θ, y = sin θ)
    g.lineStyle(1.5, 0x8ea8ff, 0.34);
    g.lineBetween(cx - r * 1.07, cy, cx + r * 1.07, cy);
    g.lineBetween(cx, cy - r * 1.07, cx, cy + r * 1.07);

    // Subtle inner concentric rings (r = 0.5, r = 0.866)
    g.lineStyle(1, 0x5eeaff, 0.14);
    g.strokeCircle(cx, cy, r * 0.5);
    g.strokeCircle(cx, cy, r * 0.866);

    // Rotating 16 wheel spokes
    for (let i = 0; i < 16; i++) {
      const a = this.wheelAngleRad + (i * Math.PI * 2) / 16;
      const isPrimary = i === 0;
      g.lineStyle(isPrimary ? 3 : 1.3, isPrimary ? 0xffd166 : 0x6280c8, isPrimary ? 0.9 : 0.32);
      g.lineBetween(cx, cy, cx + Math.cos(a) * r, cy - Math.sin(a) * r);
    }

    // Outer luminous neon wheel rim (layered glow)
    g.lineStyle(10, 0x5eeaff, 0.14);
    g.strokeCircle(cx, cy, r);
    g.lineStyle(4, 0x5eeaff, 0.85);
    g.strokeCircle(cx, cy, r);
    g.lineStyle(1.8, 0xffd166, 0.72);
    g.strokeCircle(cx, cy, r * 0.94);

    // 16 fixed unit-circle radian stop nodes around the rim
    const order = this.getCurrentOrder();
    const activeNearest = findNearestStop(this.wheelAngleRad).stop;

    UNIT_CIRCLE_STOPS.forEach((stop, idx) => {
      const sx = cx + Math.cos(stop.rad) * r;
      const sy = cy - Math.sin(stop.rad) * r;
      const isTarget = this.screen === 'playing' && order?.stop.id === stop.id;
      const isNearest = activeNearest.id === stop.id;

      if (isTarget && (this.hintsEnabled || this.isAngleLocked())) {
        const pulse = 1 + 0.25 * Math.sin(this.elapsedTotal * 6);
        g.lineStyle(3, 0xffd166, 0.9);
        g.strokeCircle(sx, sy, 11 * pulse);
      }

      g.fillStyle(isNearest ? 0xffd166 : 0x5eeaff, isNearest ? 1 : 0.85);
      g.fillCircle(sx, sy, isNearest ? 5 : 3.2);

      const lbl = this.stopLabels[idx];
      if (lbl) {
        if (isTarget && this.hintsEnabled) {
          lbl.setColor('#ffd166');
        } else if (isNearest) {
          lbl.setColor('#5eeaff');
        } else {
          lbl.setColor('#c9d8ff');
        }
      }
    });

    // Center glowing hub
    g.fillStyle(0x161d46, 1);
    g.fillCircle(cx, cy, 13);
    g.lineStyle(2.5, 0xffd166, 0.95);
    g.strokeCircle(cx, cy, 13);
    g.fillStyle(0x5eeaff, 0.95);
    g.fillCircle(cx, cy, 4.5);

    // Highlight active quadrant watermark
    const norm = normalizeAngleRad(this.wheelAngleRad);
    let activeQ = -1;
    if (norm > 0.05 && norm < Math.PI / 2 - 0.05) activeQ = 0;
    else if (norm > Math.PI / 2 + 0.05 && norm < Math.PI - 0.05) activeQ = 1;
    else if (norm > Math.PI + 0.05 && norm < (3 * Math.PI) / 2 - 0.05) activeQ = 2;
    else if (norm > (3 * Math.PI) / 2 + 0.05 && norm < Math.PI * 2 - 0.05) activeQ = 3;

    this.quadrantLabels.forEach((lbl, idx) => {
      const bright = idx === activeQ || this.hintsEnabled;
      lbl.setAlpha(bright ? 0.95 : 0.34);
    });
  }

  private renderGuidesAndCabins(): void {
    const g = this.guideGfx;
    g.clear();

    const cx = this.wheelCX;
    const cy = this.wheelCY;
    const r = this.wheelR;

    const cosV = Math.cos(this.wheelAngleRad);
    const sinV = Math.sin(this.wheelAngleRad);
    const px = cx + cosV * r;
    const py = cy - sinV * r;

    // 1. Filled right-triangle connecting (0,0), (cos θ, 0), (cos θ, sin θ)
    g.fillStyle(0x5eeaff, 0.12);
    g.fillTriangle(cx, cy, px, cy, px, py);

    // 2. Golden angle sweep arc from 0 to current angle
    const arcR = Math.min(36, r * 0.24);
    const normRad = normalizeAngleRad(this.wheelAngleRad);
    g.lineStyle(3, 0xffd166, 0.9);
    g.beginPath();
    g.arc(cx, cy, arcR, 0, -normRad, true);
    g.strokePath();

    // 3. Live Cosine horizontal guide (cyan)
    g.lineStyle(3.5, 0x5eeaff, 0.95);
    g.lineBetween(cx, cy, px, cy);
    g.fillStyle(0x5eeaff, 1);
    g.fillCircle(px, cy, 4.5);

    // 4. Live Sine vertical guide (magenta)
    g.lineStyle(3.5, 0xff66c4, 0.95);
    g.lineBetween(px, cy, px, py);
    g.fillStyle(0xff66c4, 1);
    g.fillCircle(px, py, 4.5);

    // 5. Hint ghost terminal ray if Hints are ON
    const order = this.getCurrentOrder();
    if (this.screen === 'playing' && this.hintsEnabled && order) {
      const tx = cx + Math.cos(order.stop.rad) * r;
      const ty = cy - Math.sin(order.stop.rad) * r;
      g.lineStyle(2.5, 0xffd166, 0.55);
      g.lineBetween(cx, cy, tx, ty);
    }

    // 6. Boarding Elevator Platform tracking exact sin(θ) height on right support rail
    const railX = cx + r + (r < 145 ? 42 : 56);
    const showRail = railX < this.viewW - 320;
    if (showRail) {
      // Horizontal alignment beam from cabin to boarding platform
      g.lineStyle(1.5, 0xffd166, 0.35);
      g.lineBetween(px, py, railX, py);

      // Platform deck
      const locked = this.isAngleLocked() && this.screen === 'playing';
      g.fillStyle(locked ? 0x5effb8 : 0xffd166, 0.95);
      g.fillRoundedRect(railX - 18, py - 4, 36, 8, 4);

      this.platformLabel.setVisible(true);
      this.platformLabel.setPosition(railX, py - 18);
      this.platformLabel.setText(`y = ${sinV.toFixed(2)}`);
    } else {
      this.platformLabel.setVisible(false);
    }

    // 7. Live Cosine & Sine numeric/exact badges
    const nearest = findNearestStop(this.wheelAngleRad);
    const nearExact = Math.abs(nearest.diff) < Phaser.Math.DegToRad(3.5);
    const cosStr = nearExact ? nearest.stop.cosLabel : cosV.toFixed(2);
    const sinStr = nearExact ? nearest.stop.sinLabel : sinV.toFixed(2);

    this.cosBadge.setText(`cos = ${cosStr}`);
    this.cosBadge.setPosition(
      cx + (cosV * r) / 2,
      cy + (sinV >= 0 ? 18 : -18)
    );

    this.sinBadge.setText(`sin = ${sinStr}`);
    this.sinBadge.setPosition(
      px + (cosV >= 0 ? 44 : -44),
      cy - (sinV * r) / 2
    );

    // 8. Update 8 Gondola Cabins around the wheel
    for (let i = 0; i < this.cabins.length; i++) {
      const a = this.wheelAngleRad + (i * Math.PI * 2) / this.cabins.length;
      const gx = cx + Math.cos(a) * r;
      const gy = cy - Math.sin(a) * r;
      const cabin = this.cabins[i];
      cabin.setPosition(gx, gy);
      cabin.setRotation(this.cabinSwayAngles[i]);
    }

    // 9. Active Cabin Halo Ring & Snapped Radical Coordinate Popup Tag
    const locked = this.isAngleLocked() && this.screen === 'playing';
    const haloColor = locked ? 0x5effb8 : 0xffd166;
    const haloPulse = 1 + 0.08 * Math.sin(this.elapsedTotal * 5);
    g.lineStyle(3.2, haloColor, 0.95);
    g.strokeCircle(px, py + 12, (r < 145 ? 20 : 28) * haloPulse);

    // Floating radical coordinate tag above the active cabin
    this.activeTagBg.clear();
    if (this.screen === 'playing') {
      const tagLabel = this.selectedCoord
        ? this.selectedCoord
        : locked
          ? 'Locked! Pick (x, y)'
          : `θ ≈ ${nearest.stop.radLabel}`;

      const tagX = Phaser.Math.Clamp(px, 78, this.viewW - 360);
      const tagY = Math.max(66, py - (r < 145 ? 28 : 36));
      this.activeTagText.setVisible(true);
      this.activeTagText.setText(tagLabel);
      this.activeTagText.setPosition(tagX, tagY);
      this.activeTagText.setColor(this.selectedCoord ? '#5eeaff' : locked ? '#5effb8' : '#ffd166');

      const bw = this.activeTagText.width + 16;
      const bh = this.activeTagText.height + 8;
      this.activeTagBg.fillStyle(0x0b102c, 0.9);
      this.activeTagBg.fillRoundedRect(tagX - bw / 2, tagY - bh / 2, bw, bh, 8);
      this.activeTagBg.lineStyle(1.5, this.selectedCoord ? 0x5eeaff : haloColor, 0.85);
      this.activeTagBg.strokeRoundedRect(tagX - bw / 2, tagY - bh / 2, bw, bh, 8);
    } else {
      this.activeTagText.setVisible(false);
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    const order = this.getCurrentOrder();
    const norm = normalizeAngleRad(this.wheelAngleRad);
    return {
      screen: this.screen,
      score: this.score,
      lives: 3, // Gentle reset design — no harsh life loss
      streak: this.streak,
      bestStreak: this.bestStreak,
      stars: this.stars,
      shift: this.shift,
      orderIndex: this.orderIndex,
      ordersPerShift: this.orders.length || 6,
      targetAngleLabel: order?.promptLabel ?? '',
      targetCoord: order?.stop.coordLabel ?? '',
      targetQuadrant: order?.stop.quadrant ?? 'QI',
      currentAngleRad: norm,
      currentAngleDeg: Phaser.Math.RadToDeg(norm),
      angleLocked: this.isAngleLocked(),
      selectedCoord: this.selectedCoord,
      selectedQuadrant: this.selectedQuadrant,
      rewardTier: this.rewardTier,
      hintsEnabled: this.hintsEnabled,
      isResetting: this.isResetting,
      player: {
        x: Math.cos(this.wheelAngleRad),
        y: Math.sin(this.wheelAngleRad),
        angleRad: norm,
      },
    };
  }

  private emitState(): void {
    if (!this.hooks) return;
    const snap = this.getStateSnapshot();
    const nearest = findNearestStop(this.wheelAngleRad).stop;
    this.hooks.onStateChange(snap, this.getCurrentOrder(), nearest.radLabel);
  }

  public setPaused(paused: boolean): void {
    this.isPausedSim = paused;
  }

  public getQuadrantFeedback(q: QuadrantKey): string {
    return getQuadrantName(q);
  }
}
