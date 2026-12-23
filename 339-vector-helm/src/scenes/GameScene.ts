import Phaser from 'phaser';
import { LEVELS } from '../levels';
import {
  GameScreen,
  LevelConfig,
  PlayPhase,
  TelemetrySnapshot,
  Vec2,
} from '../types';
import {
  add,
  angleBetweenDeg,
  clamp,
  dot,
  fmtVec,
  mag,
  normalize,
  scale,
  snapHalf,
  sub,
} from '../math';
import { sound } from '../audio';

interface CurrentRibbon {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  length: number;
  isWind: boolean;
}

interface WakeRipple {
  x: number;
  y: number;
  angleRad: number;
  age: number;
  maxAge: number;
  isDrag: boolean;
}

interface BuoyRuntime {
  id: string;
  x: number;
  y: number;
  radius: number;
  hit: boolean;
  sprite: Phaser.GameObjects.Image;
}

interface DebrisRuntime {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  radius: number;
  drift: Vec2;
  sprite: Phaser.GameObjects.Image;
}

interface WhirlpoolRuntime {
  x: number;
  y: number;
  radius: number;
  strength: number;
  clockwise: boolean;
  sprite: Phaser.GameObjects.Image;
}

export interface SceneCallbacks {
  onTelemetry: (snap: TelemetrySnapshot) => void;
  onToast: (msg: string, ms?: number) => void;
  onMissionResult: (opts: {
    kicker: string;
    title: string;
    desc: string;
    missionScore: number;
    totalScore: number;
    hasNext: boolean;
  }) => void;
  onReady: () => void;
}

const WORLD_HALF_X = 10;
const WORLD_HALF_Y = 6;
const MAX_VEC_COMP = 7.5;

export class GameScene extends Phaser.Scene {
  private callbacks?: SceneCallbacks;

  public screen: GameScreen = 'title';
  public phase: PlayPhase = 'planning';
  public levelIndex = 0;
  public score = 0;
  public lives = 3;

  private level: LevelConfig = LEVELS[0];

  // World-to-screen transform
  private originX = 640;
  private originY = 360;
  private pxPerUnit = 52;

  // Simulation state
  private boatPos: Vec2 = { x: -6, y: -3 };
  private boatVel: Vec2 = { x: 0, y: 0 };
  private boatAngleRad = 0; // screen angle (radians, 0 = right)
  private heading: Vec2 = { x: 4, y: 2 };
  private thruster: Vec2 = { x: 4, y: 0 };
  private hullPct = 100;
  private inDebris = false;
  private inWhirlpool = false;
  private debrisHitCooldown = 0;
  private whirlpoolSfxCooldown = 0;
  private sailElapsed = 0;
  private wakeSpawnAcc = 0;
  private dockAnimT = 0;
  private dockAnimStart: Vec2 = { x: 0, y: 0 };
  private dockAnimTarget: Vec2 = { x: 0, y: 0 };
  private dockPendingPerfect = false;
  private dockPendingScore = 0;

  // Dragging state
  private isDragging = false;
  private lastSnapKey = '';
  private gamepadCooldown = 0;

  // Display objects
  private oceanTile!: Phaser.GameObjects.TileSprite;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private flowGfx!: Phaser.GameObjects.Graphics;
  private wakeGfx!: Phaser.GameObjects.Graphics;
  private vectorGfx!: Phaser.GameObjects.Graphics;
  private boatSprite!: Phaser.GameObjects.Image;
  private dockSprite: Phaser.GameObjects.Image | null = null;

  private gridLabels: Phaser.GameObjects.Text[] = [];
  private vecLabelH!: Phaser.GameObjects.Text;
  private vecLabelC!: Phaser.GameObjects.Text;
  private vecLabelW!: Phaser.GameObjects.Text;
  private vecLabelR!: Phaser.GameObjects.Text;
  private vecLabelD!: Phaser.GameObjects.Text;
  private dragBadge!: Phaser.GameObjects.Text;

  private buoys: BuoyRuntime[] = [];
  private debrisList: DebrisRuntime[] = [];
  private whirlpools: WhirlpoolRuntime[] = [];
  private ribbons: CurrentRibbon[] = [];
  private wakes: WakeRipple[] = [];

  private keys?: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
  };

  private resizeHandler?: () => void;

  constructor() {
    super('GameScene');
  }

  public setCallbacks(cb: SceneCallbacks): void {
    this.callbacks = cb;
  }

  preload(): void {
    this.load.image('ocean_tile', 'assets/backgrounds/ocean_tile.png');
    this.load.image('sailboat', 'assets/sprites/sailboat.png');
    this.load.image('buoy', 'assets/sprites/buoy.png');
    this.load.image('debris', 'assets/sprites/debris.png');
    this.load.image('whirlpool', 'assets/sprites/whirlpool.png');
    this.load.image('dock', 'assets/sprites/dock.png');
  }

  create(): void {
    // Reset per-run state on restart
    this.buoys = [];
    this.debrisList = [];
    this.whirlpools = [];
    this.ribbons = [];
    this.wakes = [];
    this.gridLabels = [];
    this.isDragging = false;

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Ocean TileSprite
    this.oceanTile = this.add.tileSprite(w * 0.5, h * 0.5, w, h, 'ocean_tile');
    this.oceanTile.setDepth(0);
    this.oceanTile.setAlpha(0.95);

    // 2. Layered graphics
    this.gridGfx = this.add.graphics().setDepth(2);
    this.flowGfx = this.add.graphics().setDepth(3);
    this.wakeGfx = this.add.graphics().setDepth(5);
    this.vectorGfx = this.add.graphics().setDepth(12);

    // 3. Sailboat sprite (above vector tails so hull stays crisp and unobstructed)
    this.boatSprite = this.add.image(0, 0, 'sailboat').setDepth(13);

    // 4. Floating vector text pills
    const pillStyle = (color: string): Phaser.Types.GameObjects.Text.TextStyle => ({
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color,
      backgroundColor: '#061524cc',
      padding: { x: 5, y: 2 },
    });

    this.vecLabelH = this.add.text(0, 0, '', pillStyle('#fbbf24')).setOrigin(0.5).setDepth(15);
    this.vecLabelC = this.add.text(0, 0, '', pillStyle('#22d3ee')).setOrigin(0.5).setDepth(15);
    this.vecLabelW = this.add.text(0, 0, '', pillStyle('#a78bfa')).setOrigin(0.5).setDepth(15);
    this.vecLabelR = this.add.text(0, 0, '', pillStyle('#34d399')).setOrigin(0.5).setDepth(15);
    this.vecLabelD = this.add.text(0, 0, '', pillStyle('#22d3ee')).setOrigin(0.5).setDepth(15);
    this.dragBadge = this.add
      .text(0, 0, 'HULL DRAG', pillStyle('#fb7185'))
      .setOrigin(0.5)
      .setDepth(16)
      .setVisible(false);

    // 5. Input bindings
    this.setupInputs();

    // 6. Responsive layout
    this.resizeHandler = () => this.layoutViewport();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.layoutViewport();
    this.loadLevel(0, false);

    this.callbacks?.onReady();
  }

  private setupInputs(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      if (this.phase !== 'planning' && this.phase !== 'docking') return;
      sound.unlockAndStartBgm();

      const tipWorld =
        this.phase === 'docking'
          ? add(this.boatPos, this.thruster)
          : add(this.boatPos, this.heading);
      const tipScreen = this.worldToScreen(tipWorld);
      const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, tipScreen.x, tipScreen.y);

      // Generous grab radius for touch & mouse, or clicking anywhere near the vector
      if (dist <= 58) {
        this.isDragging = true;
        this.updateVectorFromPointer(pointer);
      } else {
        // Also allow direct drag from anywhere on the water map to aim the vector smoothly
        const worldPt = this.screenToWorld({ x: pointer.x, y: pointer.y });
        if (Math.abs(worldPt.x) <= WORLD_HALF_X + 0.5 && Math.abs(worldPt.y) <= WORLD_HALF_Y + 0.5) {
          this.isDragging = true;
          this.updateVectorFromPointer(pointer);
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      this.updateVectorFromPointer(pointer);
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });

    if (this.input.keyboard) {
      this.keys = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      };
    }
  }

  private updateVectorFromPointer(pointer: Phaser.Input.Pointer): void {
    const worldPt = this.screenToWorld({ x: pointer.x, y: pointer.y });
    const raw = sub(worldPt, this.boatPos);
    const snapped: Vec2 = {
      x: clamp(snapHalf(raw.x), -MAX_VEC_COMP, MAX_VEC_COMP),
      y: clamp(snapHalf(raw.y), -MAX_VEC_COMP, MAX_VEC_COMP),
    };
    if (mag(snapped) < 0.5) return;

    const snapKey = `${snapped.x},${snapped.y}`;
    if (snapKey !== this.lastSnapKey) {
      this.lastSnapKey = snapKey;
      sound.play('tick');
    }

    if (this.phase === 'docking') {
      this.thruster = snapped;
    } else if (this.phase === 'planning') {
      this.heading = snapped;
      this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
    }
    this.emitTelemetry();
  }

  public layoutViewport(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.oceanTile.setPosition(w * 0.5, h * 0.5);
    this.oceanTile.setSize(w, h);

    // Reserve clean top & bottom safe margins for the HUD plates
    const topReserve = h < 500 ? 64 : 84;
    const bottomReserve = h < 500 ? 96 : 126;
    const sideReserve = 28;

    const availW = Math.max(240, w - sideReserve * 2);
    const availH = Math.max(180, h - topReserve - bottomReserve);

    this.pxPerUnit = Math.min(availW / (WORLD_HALF_X * 2), availH / (WORLD_HALF_Y * 2));
    this.originX = w * 0.5;
    this.originY = topReserve + availH * 0.5;

    this.rebuildGrid();
    this.syncEntityTransforms();
  }

  public worldToScreen(v: Vec2): Vec2 {
    return {
      x: this.originX + v.x * this.pxPerUnit,
      y: this.originY - v.y * this.pxPerUnit,
    };
  }

  public screenToWorld(p: Vec2): Vec2 {
    return {
      x: (p.x - this.originX) / this.pxPerUnit,
      y: (this.originY - p.y) / this.pxPerUnit,
    };
  }

  private rebuildGrid(): void {
    this.gridGfx.clear();
    for (const lbl of this.gridLabels) lbl.destroy();
    this.gridLabels = [];

    const left = this.worldToScreen({ x: -WORLD_HALF_X, y: 0 }).x;
    const right = this.worldToScreen({ x: WORLD_HALF_X, y: 0 }).x;
    const top = this.worldToScreen({ x: 0, y: WORLD_HALF_Y }).y;
    const bottom = this.worldToScreen({ x: 0, y: -WORLD_HALF_Y }).y;

    // Subtle dark hydro-map frame
    this.gridGfx.fillStyle(0x041220, 0.28);
    this.gridGfx.fillRect(left, top, right - left, bottom - top);

    // Minor grid lines
    this.gridGfx.lineStyle(1, 0x38bdf8, 0.14);
    for (let gx = -WORLD_HALF_X; gx <= WORLD_HALF_X; gx++) {
      const sx = this.worldToScreen({ x: gx, y: 0 }).x;
      this.gridGfx.lineBetween(sx, top, sx, bottom);
    }
    for (let gy = -WORLD_HALF_Y; gy <= WORLD_HALF_Y; gy++) {
      const sy = this.worldToScreen({ x: 0, y: gy }).y;
      this.gridGfx.lineBetween(left, sy, right, sy);
    }

    // Major axes (X=0, Y=0)
    this.gridGfx.lineStyle(1.8, 0x38bdf8, 0.42);
    this.gridGfx.lineBetween(left, this.originY, right, this.originY);
    this.gridGfx.lineBetween(this.originX, top, this.originX, bottom);

    // Outer hydro-map border
    this.gridGfx.lineStyle(2, 0x38bdf8, 0.35);
    this.gridGfx.strokeRect(left, top, right - left, bottom - top);

    const axisStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: this.pxPerUnit < 36 ? '10px' : '11px',
      color: '#7dd3fc',
    };

    for (let gx = -WORLD_HALF_X; gx <= WORLD_HALF_X; gx += 2) {
      if (gx === 0) continue;
      const p = this.worldToScreen({ x: gx, y: 0 });
      const t = this.add
        .text(p.x, this.originY + 6, `${gx}`, axisStyle)
        .setOrigin(0.5, 0)
        .setAlpha(0.65)
        .setDepth(3);
      this.gridLabels.push(t);
    }
    for (let gy = -WORLD_HALF_Y; gy <= WORLD_HALF_Y; gy += 2) {
      if (gy === 0) continue;
      const p = this.worldToScreen({ x: 0, y: gy });
      const t = this.add
        .text(this.originX + 6, p.y, `${gy}`, axisStyle)
        .setOrigin(0, 0.5)
        .setAlpha(0.65)
        .setDepth(3);
      this.gridLabels.push(t);
    }

    // Axis letter tags (+X, +Y)
    this.gridLabels.push(
      this.add
        .text(right - 8, this.originY - 14, '+X', axisStyle)
        .setOrigin(1, 0.5)
        .setAlpha(0.85)
        .setDepth(3),
      this.add
        .text(this.originX + 10, top + 8, '+Y', axisStyle)
        .setOrigin(0, 0.5)
        .setAlpha(0.85)
        .setDepth(3),
    );
  }

  public startGame(): void {
    sound.unlockAndStartBgm();
    this.screen = 'playing';
    this.score = 0;
    this.lives = 3;
    this.loadLevel(0, true);
  }

  public loadLevel(index: number, announce = true): void {
    this.levelIndex = clamp(index, 0, LEVELS.length - 1);
    this.level = LEVELS[this.levelIndex];
    this.phase = 'planning';
    this.boatPos = { ...this.level.startPos };
    this.boatVel = { x: 0, y: 0 };
    this.heading = { ...this.level.initialHeading };
    this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
    this.thruster = this.level.dock ? { ...this.level.dock.initialThruster } : { x: 3, y: 0 };
    this.hullPct = 100;
    this.inDebris = false;
    this.inWhirlpool = false;
    this.sailElapsed = 0;
    this.wakeSpawnAcc = 0;
    this.wakes = [];
    this.isDragging = false;
    this.dragBadge.setVisible(false);

    this.clearLevelSprites();

    // Spawn whirlpools
    for (const wp of this.level.whirlpools) {
      const sprite = this.add.image(0, 0, 'whirlpool').setDepth(4).setAlpha(0.86);
      this.whirlpools.push({ ...wp, sprite });
    }

    // Spawn debris
    for (const d of this.level.debris) {
      const sprite = this.add.image(0, 0, 'debris').setDepth(6);
      this.debrisList.push({
        baseX: d.x,
        baseY: d.y,
        x: d.x,
        y: d.y,
        radius: d.radius,
        drift: d.drift ? { ...d.drift } : { x: 0, y: 0 },
        sprite,
      });
    }

    // Spawn target buoys
    for (const b of this.level.buoys) {
      const sprite = this.add.image(0, 0, 'buoy').setDepth(7);
      this.buoys.push({ ...b, hit: false, sprite });
    }

    // Spawn docking pier if present
    if (this.level.dock) {
      this.dockSprite = this.add.image(0, 0, 'dock').setDepth(6);
    }

    // Seed animated water-current & wind ribbons
    this.seedRibbons();
    this.syncEntityTransforms();
    this.emitTelemetry();

    if (announce && this.screen === 'playing') {
      this.callbacks?.onToast(`Mission ${this.level.id}: ${this.level.title}`, 2400);
    }
  }

  private clearLevelSprites(): void {
    for (const b of this.buoys) b.sprite.destroy();
    for (const d of this.debrisList) d.sprite.destroy();
    for (const w of this.whirlpools) w.sprite.destroy();
    if (this.dockSprite) {
      this.dockSprite.destroy();
      this.dockSprite = null;
    }
    this.buoys = [];
    this.debrisList = [];
    this.whirlpools = [];
  }

  private seedRibbons(): void {
    this.ribbons = [];
    const hasCurrent = mag(this.level.current) > 0.05;
    const hasWind = mag(this.level.wind) > 0.05;

    if (hasCurrent) {
      for (let i = 0; i < 24; i++) {
        this.ribbons.push({
          x: Phaser.Math.FloatBetween(-WORLD_HALF_X, WORLD_HALF_X),
          y: Phaser.Math.FloatBetween(-WORLD_HALF_Y, WORLD_HALF_Y),
          life: Phaser.Math.FloatBetween(0, 2.2),
          maxLife: Phaser.Math.FloatBetween(1.8, 3.0),
          length: Phaser.Math.FloatBetween(1.2, 2.1),
          isWind: false,
        });
      }
    }
    if (hasWind) {
      for (let i = 0; i < 14; i++) {
        this.ribbons.push({
          x: Phaser.Math.FloatBetween(-WORLD_HALF_X, WORLD_HALF_X),
          y: Phaser.Math.FloatBetween(-WORLD_HALF_Y, WORLD_HALF_Y),
          life: Phaser.Math.FloatBetween(0, 1.8),
          maxLife: Phaser.Math.FloatBetween(1.4, 2.4),
          length: Phaser.Math.FloatBetween(1.4, 2.4),
          isWind: true,
        });
      }
    }
  }

  private syncEntityTransforms(): void {
    const unitPx = this.pxPerUnit;

    // Boat sprite (256x128, facing +X)
    const boatScreen = this.worldToScreen(this.boatPos);
    this.boatSprite.setPosition(boatScreen.x, boatScreen.y);
    const boatTargetW = unitPx * 1.85;
    this.boatSprite.setScale(boatTargetW / 256);
    this.boatSprite.setRotation(this.boatAngleRad);

    // Buoys (256x256)
    for (const b of this.buoys) {
      const p = this.worldToScreen({ x: b.x, y: b.y });
      b.sprite.setPosition(p.x, p.y);
      b.sprite.setScale((b.radius * 1.35 * unitPx) / 256);
    }

    // Debris (256x256)
    for (const d of this.debrisList) {
      const p = this.worldToScreen({ x: d.x, y: d.y });
      d.sprite.setPosition(p.x, p.y);
      d.sprite.setScale((d.radius * 1.65 * unitPx) / 256);
    }

    // Whirlpools (256x256)
    for (const wp of this.whirlpools) {
      const p = this.worldToScreen({ x: wp.x, y: wp.y });
      wp.sprite.setPosition(p.x, p.y);
      wp.sprite.setScale((wp.radius * 2.0 * unitPx) / 256);
    }

    // Docking pier (256x256, pier runs vertically in source texture)
    if (this.level.dock && this.dockSprite) {
      const dk = this.level.dock;
      const n = normalize(dk.pierNormal);
      const pierCenter = add({ x: dk.zoneX, y: dk.zoneY }, scale(n, 1.45));
      const p = this.worldToScreen(pierCenter);
      this.dockSprite.setPosition(p.x, p.y);
      this.dockSprite.setScale((unitPx * 3.1) / 256);
      // In screen coordinates, +Y is down, so wallVec (dx, dy) has screen vector (dx, -dy).
      // Source dock sprite's pier edge runs vertically (along screen Y), so rotate by atan2(dx, dy)
      const wallScreenAngle = Math.atan2(-dk.wallVec.y, dk.wallVec.x);
      this.dockSprite.setRotation(wallScreenAngle - Math.PI / 2);
    }
  }

  public stepVectorAxis(axis: 'x' | 'y', delta: number): void {
    if (this.screen !== 'playing') return;
    if (this.phase !== 'planning' && this.phase !== 'docking') return;
    sound.unlockAndStartBgm();

    const target = this.phase === 'docking' ? this.thruster : this.heading;
    const next: Vec2 = {
      x: axis === 'x' ? clamp(snapHalf(target.x + delta), -MAX_VEC_COMP, MAX_VEC_COMP) : target.x,
      y: axis === 'y' ? clamp(snapHalf(target.y + delta), -MAX_VEC_COMP, MAX_VEC_COMP) : target.y,
    };
    if (mag(next) < 0.25) return;

    if (this.phase === 'docking') {
      this.thruster = next;
    } else {
      this.heading = next;
      this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
    }
    sound.play('tick');
    this.emitTelemetry();
  }

  public setHeading(x: number, y: number): void {
    this.heading = {
      x: clamp(x, -MAX_VEC_COMP, MAX_VEC_COMP),
      y: clamp(y, -MAX_VEC_COMP, MAX_VEC_COMP),
    };
    this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
    this.emitTelemetry();
  }

  public setThruster(x: number, y: number): void {
    this.thruster = {
      x: clamp(x, -MAX_VEC_COMP, MAX_VEC_COMP),
      y: clamp(y, -MAX_VEC_COMP, MAX_VEC_COMP),
    };
    this.emitTelemetry();
  }

  public launchOrFire(): void {
    if (this.screen !== 'playing') return;
    sound.unlockAndStartBgm();

    if (this.phase === 'failed') {
      this.resetLevel();
      return;
    }

    if (this.phase === 'planning') {
      this.phase = 'sailing';
      this.sailElapsed = 0;
      this.wakeSpawnAcc = 0;
      this.wakes = [];
      sound.play('launch');
      this.emitTelemetry();
      return;
    }

    if (this.phase === 'docking' && this.level.dock) {
      this.executeDockingThrust();
    }
  }

  private executeDockingThrust(): void {
    const dk = this.level.dock;
    if (!dk) return;

    const dp = dot(this.thruster, dk.wallVec);
    const theta = angleBetweenDeg(this.thruster, dk.wallVec);
    const intoPier = dot(this.thruster, dk.pierNormal) > 0.2;
    const isPerfect = Math.abs(dp) <= 0.05 && intoPier;
    const isGood = Math.abs(theta - 90) <= 8.5 && intoPier;

    if (!intoPier) {
      sound.play('fail');
      this.callbacks?.onToast('Thruster points away from the pier! Aim INTO the dock.', 2200);
      return;
    }

    if (!isGood) {
      sound.play('fail');
      this.hullPct = Math.max(20, this.hullPct - 15);
      this.callbacks?.onToast(
        `Off-angle thrust! T · D = ${dp.toFixed(1)} (θ = ${theta.toFixed(1)}°). Need 90°!`,
        2400,
      );
      this.emitTelemetry();
      return;
    }

    // Smooth docking slide animation into the pier bumpers
    this.phase = 'dock_anim';
    this.dockAnimT = 0;
    this.dockAnimStart = { ...this.boatPos };
    const n = normalize(dk.pierNormal);
    this.dockAnimTarget = add(this.boatPos, scale(n, 0.72));
    this.dockPendingPerfect = isPerfect;
    this.dockPendingScore = isPerfect ? 500 : 250;

    if (isPerfect) {
      sound.play('dock_perfect');
      this.callbacks?.onToast('PRECISION DOCK! T · D = 0 (+500)', 2600);
    } else {
      sound.play('dock_good');
      this.callbacks?.onToast('SAFE DOCK! (+250)', 2200);
    }
    this.emitTelemetry();
  }

  public resetLevel(): void {
    if (this.screen !== 'playing') return;
    sound.unlockAndStartBgm();
    this.loadLevel(this.levelIndex, false);
    this.callbacks?.onToast('Course Reset — Adjust H and Launch', 1600);
  }

  public nextMission(): void {
    sound.unlockAndStartBgm();
    if (this.levelIndex + 1 < LEVELS.length) {
      this.screen = 'playing';
      this.loadLevel(this.levelIndex + 1, true);
    } else {
      this.startGame();
    }
  }

  public replayMission(): void {
    sound.unlockAndStartBgm();
    this.screen = 'playing';
    this.loadLevel(this.levelIndex, true);
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.handleKeyboard(dt);
    this.handleGamepad(dt);
    this.stepSimulation(dt);
    this.renderFrame(dt);
  }

  public stepSimulation(dt: number): void {
    // Scroll ocean texture gently along current
    if (this.oceanTile) {
      this.oceanTile.tilePositionX -= this.level.current.x * dt * 18;
      this.oceanTile.tilePositionY += this.level.current.y * dt * 18;
    }

    // Rotate whirlpool sprites
    for (const wp of this.whirlpools) {
      wp.sprite.rotation += (wp.clockwise ? 1 : -1) * dt * 1.85;
    }

    // Drift debris gently
    for (const d of this.debrisList) {
      if (mag(d.drift) > 0.001) {
        d.x += d.drift.x * dt;
        d.y += d.drift.y * dt;
        // Bounce gently within small drift box so level remains solvable
        if (Math.abs(d.x - d.baseX) > 1.2) d.drift.x *= -1;
        if (Math.abs(d.y - d.baseY) > 1.0) d.drift.y *= -1;
      }
      d.sprite.rotation += dt * 0.25;
    }

    // Animate current & wind ribbons
    for (const r of this.ribbons) {
      const v = r.isWind ? this.level.wind : this.level.current;
      r.x += v.x * dt * 0.85;
      r.y += v.y * dt * 0.85;
      r.life += dt;
      if (
        r.life >= r.maxLife ||
        Math.abs(r.x) > WORLD_HALF_X + 1.5 ||
        Math.abs(r.y) > WORLD_HALF_Y + 1.5
      ) {
        r.x = Phaser.Math.FloatBetween(-WORLD_HALF_X, WORLD_HALF_X);
        r.y = Phaser.Math.FloatBetween(-WORLD_HALF_Y, WORLD_HALF_Y);
        r.life = 0;
      }
    }

    // Age wake ripples
    for (let i = this.wakes.length - 1; i >= 0; i--) {
      this.wakes[i].age += dt;
      if (this.wakes[i].age >= this.wakes[i].maxAge) {
        this.wakes.splice(i, 1);
      }
    }

    if (this.debrisHitCooldown > 0) this.debrisHitCooldown -= dt;
    if (this.whirlpoolSfxCooldown > 0) this.whirlpoolSfxCooldown -= dt;

    // Dock slide animation
    if (this.phase === 'dock_anim') {
      this.dockAnimT = Math.min(1, this.dockAnimT + dt * 1.8);
      const ease = 1 - Math.pow(1 - this.dockAnimT, 3);
      this.boatPos = {
        x: Phaser.Math.Linear(this.dockAnimStart.x, this.dockAnimTarget.x, ease),
        y: Phaser.Math.Linear(this.dockAnimStart.y, this.dockAnimTarget.y, ease),
      };
      if (this.dockAnimT >= 1) {
        this.completeMission(this.dockPendingScore, this.dockPendingPerfect);
      }
      this.syncEntityTransforms();
      return;
    }

    // Sailing physics
    if (this.phase === 'sailing') {
      this.sailElapsed += dt;

      // Base resultant R = H + C + W
      let vel = add(add(this.heading, this.level.current), this.level.wind);

      // Whirlpool vortex pull (tangential swirl + gentle inward suction)
      let inVortex = false;
      for (const wp of this.whirlpools) {
        const toCenter = sub({ x: wp.x, y: wp.y }, this.boatPos);
        const dist = mag(toCenter);
        if (dist < wp.radius && dist > 0.08) {
          inVortex = true;
          const falloff = 1 - dist / wp.radius;
          const dirIn = scale(toCenter, 1 / dist);
          // Perpendicular tangent (clockwise in math coords: (y, -x))
          const tangent: Vec2 = wp.clockwise
            ? { x: dirIn.y, y: -dirIn.x }
            : { x: -dirIn.y, y: dirIn.x };
          const swirl = scale(tangent, wp.strength * falloff);
          const pull = scale(dirIn, wp.strength * 0.35 * falloff);
          vel = add(vel, add(swirl, pull));
        }
      }
      if (inVortex && !this.inWhirlpool && this.whirlpoolSfxCooldown <= 0) {
        sound.play('whirlpool');
        this.whirlpoolSfxCooldown = 1.2;
        this.callbacks?.onToast('Vortex Current! Swirl deflecting hull!', 1400);
      }
      this.inWhirlpool = inVortex;

      // Debris hull resistance slowdown
      let scrapingDebris = false;
      for (const d of this.debrisList) {
        const dist = mag(sub({ x: d.x, y: d.y }, this.boatPos));
        if (dist < d.radius + 0.35) {
          scrapingDebris = true;
        }
      }
      if (scrapingDebris) {
        vel = scale(vel, 0.42);
        this.hullPct = Math.max(15, this.hullPct - dt * 18);
        if (!this.inDebris && this.debrisHitCooldown <= 0) {
          sound.play('debris');
          this.debrisHitCooldown = 0.7;
          this.callbacks?.onToast('Debris Impact! Hull drag slowing vessel (-58%)', 1500);
        }
      }
      this.inDebris = scrapingDebris;

      this.boatVel = vel;
      this.boatPos = add(this.boatPos, scale(vel, dt));

      const speed = mag(vel);
      if (speed > 0.08) {
        this.boatAngleRad = Math.atan2(-vel.y, vel.x);
      }

      // Spawn stern wake ripples at fixed time intervals -> naturally bunch up during drag slowdowns!
      this.wakeSpawnAcc += dt;
      const wakeInterval = scrapingDebris ? 0.065 : 0.095;
      if (this.wakeSpawnAcc >= wakeInterval) {
        this.wakeSpawnAcc -= wakeInterval;
        const backDir = speed > 0.05 ? scale(normalize(vel), -0.58) : { x: -0.58, y: 0 };
        const stern = add(this.boatPos, backDir);
        this.wakes.push({
          x: stern.x,
          y: stern.y,
          angleRad: this.boatAngleRad,
          age: 0,
          maxAge: scrapingDebris ? 1.35 : 1.05,
          isDrag: scrapingDebris,
        });
      }

      // Check buoy hits
      for (const b of this.buoys) {
        if (!b.hit) {
          const dist = mag(sub({ x: b.x, y: b.y }, this.boatPos));
          if (dist <= b.radius + 0.32) {
            b.hit = true;
            b.sprite.setTint(0x34d399);
            sound.play('buoy');
            this.score += 150;
            this.callbacks?.onToast('Target Buoy Tagged! (+150)', 1400);
            this.emitTelemetry();
          }
        }
      }

      const allBuoysHit = this.buoys.every((b) => b.hit);

      // Check dock zone entry (if level has a dock)
      if (this.level.dock) {
        const dk = this.level.dock;
        const distToDock = mag(sub({ x: dk.zoneX, y: dk.zoneY }, this.boatPos));
        if (distToDock <= dk.zoneRadius) {
          if (!allBuoysHit) {
            this.failRun('Missed a required channel buoy before reaching the dock!');
            return;
          }
          // Transition to Perpendicular Docking Phase!
          this.phase = 'docking';
          this.boatPos = { x: dk.zoneX, y: dk.zoneY };
          this.boatVel = { x: 0, y: 0 };
          this.inDebris = false;
          this.dragBadge.setVisible(false);
          sound.play('buoy', 1.15);
          this.callbacks?.onToast('Docking Bay Reached! Align T · D = 0', 2600);
          this.emitTelemetry();
          this.syncEntityTransforms();
          return;
        }
      } else if (allBuoysHit) {
        // Non-docking level cleared!
        const cleanBonus = Math.round(this.hullPct * 2);
        sound.play('dock_good');
        this.completeMission(200 + cleanBonus, false);
        return;
      }

      // Check out-of-bounds / swept off course
      if (
        Math.abs(this.boatPos.x) > WORLD_HALF_X + 0.6 ||
        Math.abs(this.boatPos.y) > WORLD_HALF_Y + 0.6 ||
        this.sailElapsed > 12
      ) {
        this.failRun('Swept off course by the current! Adjust H and retry.');
        return;
      }
    }

    this.syncEntityTransforms();
  }

  private failRun(reason: string): void {
    this.phase = 'failed';
    this.inDebris = false;
    this.dragBadge.setVisible(false);
    sound.play('fail');
    this.callbacks?.onToast(reason, 2600);
    this.emitTelemetry();
  }

  private completeMission(bonus: number, isPrecisionDock: boolean): void {
    this.score += bonus;
    const hasNext = this.levelIndex + 1 < LEVELS.length;
    this.screen = hasNext ? 'levelclear' : 'gameover';
    this.dragBadge.setVisible(false);
    this.emitTelemetry();

    const title = isPrecisionDock
      ? 'Precision Dock! (T · D = 0)'
      : hasNext
        ? `Mission ${this.level.id} Complete`
        : 'Fleet Navigation Mastered!';

    const desc = isPrecisionDock
      ? `Exact orthogonal thruster alignment achieved (90.0°). Hull integrity ${Math.round(this.hullPct)}%.`
      : hasNext
        ? `Resultant trajectory R = ${fmtVec(this.getResultant())} nailed the objective with ${Math.round(this.hullPct)}% hull integrity.`
        : `You mastered 2D vector addition, current & wind compensation, vortex hazards, and dot-product docking across all ${LEVELS.length} missions!`;

    this.callbacks?.onMissionResult({
      kicker: hasNext ? `Mission ${this.level.id} Cleared` : 'All Missions Complete',
      title,
      desc,
      missionScore: bonus,
      totalScore: this.score,
      hasNext,
    });
  }

  private handleKeyboard(_dt: number): void {
    if (!this.keys || this.screen !== 'playing') return;
    const step = this.keys.shift.isDown ? 0.25 : 0.5;

    if (Phaser.Input.Keyboard.JustDown(this.keys.left) || Phaser.Input.Keyboard.JustDown(this.keys.a)) {
      this.stepVectorAxis('x', -step);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.right) || Phaser.Input.Keyboard.JustDown(this.keys.d)) {
      this.stepVectorAxis('x', step);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.up) || Phaser.Input.Keyboard.JustDown(this.keys.w)) {
      this.stepVectorAxis('y', step);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.down) || Phaser.Input.Keyboard.JustDown(this.keys.s)) {
      this.stepVectorAxis('y', -step);
    }
    if (
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.enter)
    ) {
      this.launchOrFire();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
      this.resetLevel();
    }
  }

  private handleGamepad(dt: number): void {
    if (this.screen !== 'playing') return;
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      if (Math.abs(axX) > 0.45) {
        this.stepVectorAxis('x', axX > 0 ? 0.5 : -0.5);
        this.gamepadCooldown = 0.16;
      } else if (Math.abs(axY) > 0.45) {
        this.stepVectorAxis('y', axY < 0 ? 0.5 : -0.5);
        this.gamepadCooldown = 0.16;
      }
      if (pad.buttons[0]?.pressed) {
        this.launchOrFire();
        this.gamepadCooldown = 0.35;
      } else if (pad.buttons[1]?.pressed) {
        this.resetLevel();
        this.gamepadCooldown = 0.35;
      }
    }
  }

  private renderFrame(_dt: number): void {
    // 1. Current & wind ribbons + dock zone / buoy rings
    this.flowGfx.clear();

    for (const r of this.ribbons) {
      const v = r.isWind ? this.level.wind : this.level.current;
      const m = mag(v);
      if (m < 0.05) continue;
      const dir = normalize(v);
      const t = r.life / r.maxLife;
      const alpha = Math.sin(Math.PI * t) * (r.isWind ? 0.34 : 0.42);
      const p0 = this.worldToScreen({ x: r.x, y: r.y });
      const p1 = this.worldToScreen({
        x: r.x + dir.x * r.length,
        y: r.y + dir.y * r.length,
      });

      this.flowGfx.lineStyle(r.isWind ? 1.5 : 2.6, r.isWind ? 0xa78bfa : 0x22d3ee, alpha);
      this.flowGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);

      // Small chevron tip on water-current ribbons
      const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const headLen = 6;
      this.flowGfx.lineBetween(
        p1.x,
        p1.y,
        p1.x - Math.cos(ang - 0.55) * headLen,
        p1.y - Math.sin(ang - 0.55) * headLen,
      );
      this.flowGfx.lineBetween(
        p1.x,
        p1.y,
        p1.x - Math.cos(ang + 0.55) * headLen,
        p1.y - Math.sin(ang + 0.55) * headLen,
      );
    }

    // Buoy target rings
    const pulse = 0.5 + 0.5 * Math.sin(this.time.now * 0.0045);
    for (const b of this.buoys) {
      const p = this.worldToScreen({ x: b.x, y: b.y });
      const rPx = b.radius * this.pxPerUnit;
      this.flowGfx.lineStyle(2, b.hit ? 0x34d399 : 0xfbbf24, b.hit ? 0.5 : 0.45 + pulse * 0.35);
      this.flowGfx.strokeCircle(p.x, p.y, rPx * (0.95 + pulse * 0.12));
    }

    // Debris drag-zone indicators
    for (const d of this.debrisList) {
      const p = this.worldToScreen({ x: d.x, y: d.y });
      const rPx = d.radius * this.pxPerUnit;
      this.flowGfx.lineStyle(1.5, 0xfb7185, 0.34);
      this.flowGfx.strokeCircle(p.x, p.y, rPx);
    }

    // Docking bay target zone
    if (this.level.dock) {
      const dk = this.level.dock;
      const p = this.worldToScreen({ x: dk.zoneX, y: dk.zoneY });
      const rPx = dk.zoneRadius * this.pxPerUnit;
      const inDock = this.phase === 'docking' || this.phase === 'dock_anim';
      this.flowGfx.fillStyle(0x22d3ee, inDock ? 0.14 : 0.08);
      this.flowGfx.fillCircle(p.x, p.y, rPx);
      this.flowGfx.lineStyle(2.2, 0x22d3ee, 0.55 + pulse * 0.3);
      this.flowGfx.strokeCircle(p.x, p.y, rPx);
    }

    // 2. Wake / trail ripples (bunched tightly behind stern during hull resistance slowdown!)
    this.wakeGfx.clear();
    for (const w of this.wakes) {
      const t = w.age / w.maxAge;
      const alpha = (1 - t) * (w.isDrag ? 0.88 : 0.62);
      const p = this.worldToScreen({ x: w.x, y: w.y });
      const spread = (w.isDrag ? 10 : 8) + t * (w.isDrag ? 18 : 26);
      const color = w.isDrag ? 0xfbbf24 : 0xbae6fd;

      this.wakeGfx.lineStyle(w.isDrag ? 2.6 : 1.8, color, alpha);
      // Draw crisp V-shaped stern wake arc perpendicular to boat motion
      const perp = w.angleRad + Math.PI / 2;
      const back = w.angleRad + Math.PI;
      const leftX = p.x + Math.cos(perp) * spread + Math.cos(back) * (spread * 0.45);
      const leftY = p.y + Math.sin(perp) * spread + Math.sin(back) * (spread * 0.45);
      const rightX = p.x - Math.cos(perp) * spread + Math.cos(back) * (spread * 0.45);
      const rightY = p.y - Math.sin(perp) * spread + Math.sin(back) * (spread * 0.45);

      this.wakeGfx.lineBetween(leftX, leftY, p.x, p.y);
      this.wakeGfx.lineBetween(p.x, p.y, rightX, rightY);
    }

    if (this.inDebris && this.phase === 'sailing') {
      const bp = this.worldToScreen(this.boatPos);
      this.dragBadge.setPosition(bp.x, bp.y - 34).setVisible(true);
    } else {
      this.dragBadge.setVisible(false);
    }

    // 3. Vector arrows & labels
    this.renderVectors();
  }

  private renderVectors(): void {
    this.vectorGfx.clear();
    this.vecLabelH.setVisible(false);
    this.vecLabelC.setVisible(false);
    this.vecLabelW.setVisible(false);
    this.vecLabelR.setVisible(false);
    this.vecLabelD.setVisible(false);

    if (this.phase === 'docking' && this.level.dock) {
      this.renderDockingVectors();
      return;
    }

    if (this.phase !== 'planning' && this.phase !== 'sailing' && this.phase !== 'failed') {
      return;
    }

    const start = this.boatPos;
    const hTip = add(start, this.heading);
    const cTip = add(hTip, this.level.current);
    const wTip = add(cTip, this.level.wind);
    const resultant = sub(wTip, start);

    const isPlanning = this.phase === 'planning' || this.phase === 'failed';
    const dim = isPlanning ? 1.0 : 0.45;

    // Projected dashed trajectory along Resultant R
    if (isPlanning && mag(resultant) > 0.1) {
      const dir = normalize(resultant);
      this.drawDashedLine(start, add(start, scale(dir, 16)), 0x34d399, 0.36);
    }

    // Heading H (Gold)
    this.drawArrow(start, hTip, 0xfbbf24, 3.6, dim);
    if (isPlanning) {
      this.placePill(this.vecLabelH, start, hTip, `H ${fmtVec(this.heading)}`, -16);
    }

    // Current C (Cyan, tip-to-tail from H)
    if (mag(this.level.current) > 0.05) {
      this.drawArrow(hTip, cTip, 0x22d3ee, 3.0, dim);
      if (isPlanning) {
        this.placePill(this.vecLabelC, hTip, cTip, `C ${fmtVec(this.level.current)}`, 16);
      }
    }

    // Crosswind W (Violet, tip-to-tail from C)
    if (mag(this.level.wind) > 0.05) {
      this.drawArrow(cTip, wTip, 0xa78bfa, 3.0, dim);
      if (isPlanning) {
        this.placePill(this.vecLabelW, cTip, wTip, `W ${fmtVec(this.level.wind)}`, -16);
      }
    }

    // Resultant R = H + C + W (Emerald)
    if (mag(resultant) > 0.05) {
      this.drawArrow(start, wTip, 0x34d399, 4.2, isPlanning ? 0.96 : 0.72);
      if (isPlanning) {
        this.placePill(this.vecLabelR, start, wTip, `R ${fmtVec(resultant)}`, 18);
      }
    }

    // Draggable handle on H tip
    if (isPlanning) {
      const handleScreen = this.worldToScreen(hTip);
      this.vectorGfx.fillStyle(0xfbbf24, 0.28);
      this.vectorGfx.fillCircle(handleScreen.x, handleScreen.y, this.isDragging ? 20 : 16);
      this.vectorGfx.lineStyle(2.5, 0xfef3c7, 0.95);
      this.vectorGfx.strokeCircle(handleScreen.x, handleScreen.y, 10);
    }
  }

  private renderDockingVectors(): void {
    const dk = this.level.dock;
    if (!dk) return;

    const boat = this.boatPos;
    const dp = dot(this.thruster, dk.wallVec);
    const intoPier = dot(this.thruster, dk.pierNormal) > 0.2;
    const isPerfect = Math.abs(dp) <= 0.05 && intoPier;

    // Dock Wall Vector D (Cyan) drawn centered along the pier face
    const n = normalize(dk.pierNormal);
    const wallMid = add(boat, scale(n, 1.0));
    const wallHalf = scale(dk.wallVec, 0.5);
    const dStart = sub(wallMid, wallHalf);
    const dEnd = add(wallMid, wallHalf);

    this.drawArrow(dStart, dEnd, 0x22d3ee, 4.0, 0.95);
    this.placePill(this.vecLabelD, dStart, dEnd, `D ${fmtVec(dk.wallVec)}`, -20);

    // Reference orthogonal guide ray into pier
    this.drawDashedLine(boat, add(boat, scale(n, 3.2)), 0x34d399, isPerfect ? 0.65 : 0.28);

    // Thruster Vector T (Gold, turns Emerald when T · D = 0!)
    const tTip = add(boat, this.thruster);
    const tColor = isPerfect ? 0x34d399 : 0xfbbf24;
    this.drawArrow(boat, tTip, tColor, 4.4, 1.0);
    this.placePill(this.vecLabelH, boat, tTip, `T ${fmtVec(this.thruster)}`, 18);

    // Right-angle square marker ∟ right where Thruster T meets Dock Wall D!
    if (isPerfect) {
      const uT = normalize(this.thruster);
      const uD = normalize(dk.wallVec);
      const s = 0.46;
      const c0 = this.worldToScreen(sub(wallMid, scale(uT, s)));
      const c1 = this.worldToScreen(add(sub(wallMid, scale(uT, s)), scale(uD, s)));
      const c2 = this.worldToScreen(add(wallMid, scale(uD, s)));
      this.vectorGfx.lineStyle(2.8, 0x34d399, 1.0);
      this.vectorGfx.lineBetween(c0.x, c0.y, c1.x, c1.y);
      this.vectorGfx.lineBetween(c1.x, c1.y, c2.x, c2.y);
    }

    // Draggable handle on T tip
    const handleScreen = this.worldToScreen(tTip);
    this.vectorGfx.fillStyle(tColor, 0.3);
    this.vectorGfx.fillCircle(handleScreen.x, handleScreen.y, this.isDragging ? 20 : 16);
    this.vectorGfx.lineStyle(2.5, 0xffffff, 0.95);
    this.vectorGfx.strokeCircle(handleScreen.x, handleScreen.y, 10);
  }

  private drawArrow(from: Vec2, to: Vec2, color: number, width: number, alpha: number): void {
    const p0 = this.worldToScreen(from);
    const p1 = this.worldToScreen(to);
    const len = Phaser.Math.Distance.Between(p0.x, p0.y, p1.x, p1.y);
    if (len < 3) return;

    const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    const headLen = Math.min(15, Math.max(9, len * 0.25));
    const shaftEndX = p1.x - Math.cos(ang) * (headLen * 0.7);
    const shaftEndY = p1.y - Math.sin(ang) * (headLen * 0.7);

    this.vectorGfx.lineStyle(width, color, alpha);
    this.vectorGfx.lineBetween(p0.x, p0.y, shaftEndX, shaftEndY);

    const wing1X = p1.x - Math.cos(ang - 0.45) * headLen;
    const wing1Y = p1.y - Math.sin(ang - 0.45) * headLen;
    const wing2X = p1.x - Math.cos(ang + 0.45) * headLen;
    const wing2Y = p1.y - Math.sin(ang + 0.45) * headLen;

    this.vectorGfx.fillStyle(color, alpha);
    this.vectorGfx.fillTriangle(p1.x, p1.y, wing1X, wing1Y, wing2X, wing2Y);
  }

  private drawDashedLine(from: Vec2, to: Vec2, color: number, alpha: number): void {
    const p0 = this.worldToScreen(from);
    const p1 = this.worldToScreen(to);
    const total = Phaser.Math.Distance.Between(p0.x, p0.y, p1.x, p1.y);
    if (total < 4) return;

    const dx = (p1.x - p0.x) / total;
    const dy = (p1.y - p0.y) / total;
    const dash = 10;
    const gap = 8;

    this.vectorGfx.lineStyle(2, color, alpha);
    for (let d = 0; d < total; d += dash + gap) {
      const end = Math.min(total, d + dash);
      this.vectorGfx.lineBetween(
        p0.x + dx * d,
        p0.y + dy * d,
        p0.x + dx * end,
        p0.y + dy * end,
      );
    }
  }

  private placePill(
    textObj: Phaser.GameObjects.Text,
    from: Vec2,
    to: Vec2,
    label: string,
    normalOffsetPx: number,
  ): void {
    const p0 = this.worldToScreen(from);
    const p1 = this.worldToScreen(to);
    const mx = (p0.x + p1.x) * 0.5;
    const my = (p0.y + p1.y) * 0.5;
    const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;

    textObj
      .setText(label)
      .setPosition(mx + Math.cos(ang) * normalOffsetPx, my + Math.sin(ang) * normalOffsetPx)
      .setVisible(true);
  }

  public getResultant(): Vec2 {
    return add(add(this.heading, this.level.current), this.level.wind);
  }

  public getDotProduct(): number {
    if (!this.level.dock) return 0;
    return dot(this.thruster, this.level.dock.wallVec);
  }

  public getSnapshot(): TelemetrySnapshot {
    const dk = this.level.dock ?? null;
    const dp = dk ? dot(this.thruster, dk.wallVec) : 0;
    const theta = dk ? angleBetweenDeg(this.thruster, dk.wallVec) : 0;
    const intoPier = dk ? dot(this.thruster, dk.pierNormal) > 0.2 : false;
    return {
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      levelTitle: this.level.title,
      objective: this.level.objective,
      phase: this.phase,
      score: this.score,
      hullPct: this.hullPct,
      heading: { ...this.heading },
      current: { ...this.level.current },
      wind: { ...this.level.wind },
      resultant: this.getResultant(),
      dockWall: dk ? { ...dk.wallVec } : null,
      thruster: dk ? { ...this.thruster } : null,
      dotProduct: dp,
      dockAngleDeg: theta,
      isExactPerpendicular: Boolean(dk && Math.abs(dp) <= 0.05 && intoPier),
      isDragging: this.isDragging,
    };
  }

  public getDebugPlayer(): { x: number; y: number; vx: number; vy: number; hullPct: number } {
    return {
      x: Number(this.boatPos.x.toFixed(2)),
      y: Number(this.boatPos.y.toFixed(2)),
      vx: Number(this.boatVel.x.toFixed(2)),
      vy: Number(this.boatVel.y.toFixed(2)),
      hullPct: Math.round(this.hullPct),
    };
  }

  private emitTelemetry(): void {
    this.callbacks?.onTelemetry(this.getSnapshot());
  }
}
