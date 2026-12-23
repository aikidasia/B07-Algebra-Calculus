import Phaser from 'phaser';
import {
  ConicParams,
  GameScreen,
  GameStateSnapshot,
  LevelDef,
  Vec2,
} from '../types';
import {
  GRID_HALF_H,
  GRID_HALF_W,
  buildProbeTrajectory,
  clamp,
  getAsymptoteHandle,
  getDirectrixHandle,
  getDirectrixValue,
  getFocalDistance,
  getFoci,
  getVertexHandle,
  getVertices,
  isEquationMatched,
  roundClean,
  sampleConicBranches,
  snapHalf,
} from '../math/conics';
import { LEVELS } from '../levels';
import { PlanetariumAudio } from '../audio';

type DragTarget = 'none' | 'center' | 'focus1' | 'focus2' | 'vertex' | 'asymptote' | 'directrix';

interface MoonNode {
  x: number;
  y: number;
  label: string;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  text: Phaser.GameObjects.Text;
  hit: boolean;
}

interface AsteroidNode {
  x: number;
  y: number;
  radius: number;
  sprite: Phaser.GameObjects.Image;
  hit: boolean;
  rotSpeed: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface FloatingScore {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
}

export interface SceneCallbacks {
  onReady: () => void;
  onStateChange: (snapshot: GameStateSnapshot) => void;
  onLevelComplete: (level: LevelDef, orbitBonus: number, eqBonus: number, totalScore: number, isFinal: boolean) => void;
  onStatusMessage: (msg: string) => void;
}

export class PlanetariumScene extends Phaser.Scene {
  private audio!: PlanetariumAudio;
  private callbacks!: SceneCallbacks;

  // Viewport & math-plane transform
  private viewW = 1280;
  private viewH = 720;
  private originX = 640;
  private originY = 360;
  private unitPx = 54;

  // Game progression state
  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private score = 0;
  private highScore = 0;
  private clearedLevels: number[] = [];

  // Active conic state
  private params!: ConicParams;
  private equationMatched = false;
  private wasMatched = false;
  private elapsed = 0;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private curveGfx!: Phaser.GameObjects.Graphics;
  private proofGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private astrolabeSprite!: Phaser.GameObjects.Image;
  private astrolabeTargetAngle = 0;

  private focusPin1!: Phaser.GameObjects.Image;
  private focusPin2!: Phaser.GameObjects.Image;
  private focusLabel1!: Phaser.GameObjects.Text;
  private focusLabel2!: Phaser.GameObjects.Text;
  private vertexLabel!: Phaser.GameObjects.Text;
  private auxLabel!: Phaser.GameObjects.Text;
  private axisTickLabels: Phaser.GameObjects.Text[] = [];

  private moons: MoonNode[] = [];
  private asteroids: AsteroidNode[] = [];
  private probeSprite!: Phaser.GameObjects.Image;

  // Dragging
  private dragTarget: DragTarget = 'none';
  private lastSnapKey = '';

  // Probe flight state
  private probeActive = false;
  private probePath: Vec2[] = [];
  private probeIdx = 0;
  private probeTrail: Vec2[] = [];
  private asteroidsHitThisRun = 0;

  // Constellation flash celebration
  private constellationTimer = 0;
  private constellationDuration = 1.15;
  private pendingComplete = false;
  private pendingOrbitBonus = 0;
  private pendingEqBonus = 0;

  // Particles & floating score popups
  private sparks: SparkParticle[] = [];
  private floatingScores: FloatingScore[] = [];

  // Gamepad polling cooldown
  private gamepadCooldown = 0;

  constructor() {
    super({ key: 'PlanetariumScene' });
  }

  configure(audio: PlanetariumAudio, callbacks: SceneCallbacks, initialSave?: {
    levelIndex: number;
    score: number;
    highScore: number;
    clearedLevels: number[];
  }): void {
    this.audio = audio;
    this.callbacks = callbacks;
    if (initialSave) {
      this.levelIndex = clamp(initialSave.levelIndex, 0, LEVELS.length - 1);
      this.score = initialSave.score;
      this.highScore = initialSave.highScore;
      this.clearedLevels = [...initialSave.clearedLevels];
    }
  }

  init(): void {
    this.screen = 'title';
    this.dragTarget = 'none';
    this.probeActive = false;
    this.constellationTimer = 0;
    this.pendingComplete = false;
    this.sparks = [];
    this.floatingScores = [];
    this.moons = [];
    this.asteroids = [];
    this.axisTickLabels = [];
    this.elapsed = 0;
  }

  preload(): void {
    this.load.image('bg_dome', 'assets/backgrounds/planetarium_dome.png');
    this.load.image('astrolabe_ring', 'assets/sprites/astrolabe_ring.png');
    this.load.image('focus_pin', 'assets/sprites/focus_pin.png');
    this.load.image('target_moon', 'assets/sprites/target_moon.png');
    this.load.image('probe', 'assets/sprites/probe.png');
    this.load.image('asteroid', 'assets/sprites/asteroid.png');
  }

  create(): void {
    this.bgImage = this.add.image(0, 0, 'bg_dome').setOrigin(0.5, 0.5).setDepth(0);

    this.gridGfx = this.add.graphics().setDepth(2);
    this.curveGfx = this.add.graphics().setDepth(5);
    this.proofGfx = this.add.graphics().setDepth(6);

    this.astrolabeSprite = this.add
      .image(0, 0, 'astrolabe_ring')
      .setOrigin(0.5, 0.5)
      .setAlpha(0.92)
      .setDepth(4);

    this.focusPin1 = this.add.image(0, 0, 'focus_pin').setOrigin(0.5, 0.5).setDepth(10);
    this.focusPin2 = this.add.image(0, 0, 'focus_pin').setOrigin(0.5, 0.5).setDepth(10);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#f4d284',
      stroke: '#090d18',
      strokeThickness: 3,
    };

    this.focusLabel1 = this.add.text(0, 0, 'F₁', labelStyle).setOrigin(0.5, 0).setDepth(12);
    this.focusLabel2 = this.add.text(0, 0, 'F₂', labelStyle).setOrigin(0.5, 0).setDepth(12);
    this.vertexLabel = this.add
      .text(0, 0, 'V', { ...labelStyle, color: '#6fe3f5' })
      .setOrigin(0.5, 0)
      .setDepth(12);
    this.auxLabel = this.add
      .text(0, 0, 'D', { ...labelStyle, color: '#f4d284' })
      .setOrigin(0.5, 0)
      .setDepth(12);

    this.probeSprite = this.add
      .image(0, 0, 'probe')
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(14);

    this.fxGfx = this.add.graphics().setDepth(15);

    // Pre-create numeric axis labels for x in [-8..8] step 2 and y in [-4..4] step 2
    const tickStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '11px',
      color: '#7c90b0',
    };
    for (let x = -8; x <= 8; x += 2) {
      if (x === 0) continue;
      const t = this.add.text(0, 0, String(x), tickStyle).setOrigin(0.5, 0).setDepth(3);
      t.setData('axis', 'x');
      t.setData('val', x);
      this.axisTickLabels.push(t);
    }
    for (let y = -4; y <= 4; y += 2) {
      if (y === 0) continue;
      const t = this.add.text(0, 0, String(y), tickStyle).setOrigin(1, 0.5).setDepth(3);
      t.setData('axis', 'y');
      t.setData('val', y);
      this.axisTickLabels.push(t);
    }

    this.bindInput();
    this.updateLayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.loadLevel(this.levelIndex, false);
    this.callbacks?.onReady();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.updateLayout(gameSize.width, gameSize.height);
  }

  private updateLayout(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);
    this.originX = this.viewW * 0.5;
    this.originY = this.viewH * 0.51;

    // Reserve top & bottom HUD margins so [-10..10] x [-6..6] fits cleanly on desktop & mobile
    const topMargin = this.viewH < 480 ? 54 : 84;
    const bottomMargin = this.viewH < 480 ? 52 : 74;
    const availW = this.viewW - 36;
    const availH = Math.max(180, this.viewH - topMargin - bottomMargin);

    this.unitPx = Math.min(availW / (GRID_HALF_W * 2), availH / (GRID_HALF_H * 2));

    // Scale backdrop to cover full viewport without black bars
    if (this.bgImage) {
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5);
      const scaleX = this.viewW / this.bgImage.width;
      const scaleY = this.viewH / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Update axis tick label positions
    for (const lbl of this.axisTickLabels) {
      const axis = lbl.getData('axis') as 'x' | 'y';
      const val = lbl.getData('val') as number;
      if (axis === 'x') {
        const pt = this.mathToScreen(val, 0);
        lbl.setPosition(pt.x, pt.y + 6);
      } else {
        const pt = this.mathToScreen(0, val);
        lbl.setPosition(pt.x - 8, pt.y);
      }
    }

    this.drawCoordinateDome();
    this.syncDynamicSprites();
  }

  private mathToScreen(mx: number, my: number): Vec2 {
    return {
      x: this.originX + mx * this.unitPx,
      y: this.originY - my * this.unitPx,
    };
  }

  private screenToMath(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.originX) / this.unitPx,
      y: (this.originY - sy) / this.unitPx,
    };
  }

  private drawCoordinateDome(): void {
    if (!this.gridGfx) return;
    const g = this.gridGfx;
    g.clear();

    // Subtle concentric planetarium dome rings
    g.lineStyle(1, 0x3b5078, 0.22);
    for (const r of [2, 4, 6, 8, 10]) {
      g.strokeCircle(this.originX, this.originY, r * this.unitPx);
    }

    // Fine Cartesian gridlines
    for (let x = -GRID_HALF_W; x <= GRID_HALF_W; x++) {
      const sx = this.originX + x * this.unitPx;
      const isMajor = x === 0;
      g.lineStyle(isMajor ? 1.6 : 1, isMajor ? 0xd4a653 : 0x516891, isMajor ? 0.42 : 0.14);
      g.lineBetween(sx, this.originY - GRID_HALF_H * this.unitPx, sx, this.originY + GRID_HALF_H * this.unitPx);
    }
    for (let y = -GRID_HALF_H; y <= GRID_HALF_H; y++) {
      const sy = this.originY - y * this.unitPx;
      const isMajor = y === 0;
      g.lineStyle(isMajor ? 1.6 : 1, isMajor ? 0xd4a653 : 0x516891, isMajor ? 0.42 : 0.14);
      g.lineBetween(this.originX - GRID_HALF_W * this.unitPx, sy, this.originX + GRID_HALF_W * this.unitPx, sy);
    }
  }

  private bindInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.probeActive || this.constellationTimer > 0) return;
      this.audio?.unlockAndStartBgm();
      this.tryStartDrag(pointer.x, pointer.y);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.dragTarget === 'none' || !pointer.isDown) return;
      this.updateDrag(pointer.x, pointer.y);
    });

    this.input.on('pointerup', () => {
      if (this.dragTarget !== 'none') {
        this.dragTarget = 'none';
        this.audio?.play('place', { volume: 0.65 });
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'playing') this.launchProbe();
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.screen === 'playing') this.resetLevelPins();
    });
    this.input.keyboard?.on('keydown-Q', () => {
      if (this.screen === 'playing') this.rotateAstrolabe();
    });
    this.input.keyboard?.on('keydown-TAB', (ev: KeyboardEvent) => {
      if (this.screen === 'playing') {
        ev.preventDefault();
        this.rotateAstrolabe();
      }
    });
  }

  private tryStartDrag(sx: number, sy: number): void {
    const hitRadius = Math.max(30, this.unitPx * 0.68);
    const distTo = (m: Vec2) => {
      const p = this.mathToScreen(m.x, m.y);
      return Math.hypot(sx - p.x, sy - p.y);
    };

    const foci = getFoci(this.params);
    const candidates: Array<{ target: DragTarget; dist: number }> = [];

    if (foci[0]) candidates.push({ target: 'focus1', dist: distTo(foci[0]) });
    if (foci[1]) candidates.push({ target: 'focus2', dist: distTo(foci[1]) });

    if (this.params.type === 'ellipse' || this.params.type === 'hyperbola') {
      candidates.push({ target: 'vertex', dist: distTo(getVertexHandle(this.params)) });
      candidates.push({ target: 'center', dist: distTo({ x: this.params.h, y: this.params.k }) });
      if (this.params.type === 'hyperbola') {
        candidates.push({ target: 'asymptote', dist: distTo(getAsymptoteHandle(this.params)) });
      }
    } else {
      // Parabola: directrix handle, vertex/center handle
      candidates.push({ target: 'directrix', dist: distTo(getDirectrixHandle(this.params)) });
      candidates.push({ target: 'center', dist: distTo({ x: this.params.h, y: this.params.k }) });
    }

    candidates.sort((a, b) => a.dist - b.dist);
    if (candidates.length > 0 && candidates[0].dist <= hitRadius) {
      this.dragTarget = candidates[0].target;
      this.lastSnapKey = '';
      this.audio?.play('pickup', { volume: 0.6 });
    }
  }

  private updateDrag(sx: number, sy: number): void {
    const m = this.screenToMath(sx, sy);
    const mx = clamp(snapHalf(m.x), -GRID_HALF_W + 0.5, GRID_HALF_W - 0.5);
    const my = clamp(snapHalf(m.y), -GRID_HALF_H + 0.5, GRID_HALF_H - 0.5);
    const p = this.params;

    if (this.dragTarget === 'center') {
      p.h = mx;
      p.k = my;
    } else if (p.type === 'ellipse') {
      if (this.dragTarget === 'focus1' || this.dragTarget === 'focus2') {
        const rawC =
          p.orientation === 'horizontal' ? Math.abs(mx - p.h) : Math.abs(my - p.k);
        const newC = clamp(snapHalf(rawC), 0.5, 7.5);
        if (newC >= p.a - 0.3) {
          p.a = clamp(snapHalf(newC + 0.5), 1.5, 8.5);
        }
        p.b = roundClean(Math.sqrt(Math.max(0.25, p.a * p.a - newC * newC)));
      } else if (this.dragTarget === 'vertex') {
        const c = getFocalDistance(p);
        const rawA =
          p.orientation === 'horizontal' ? Math.abs(mx - p.h) : Math.abs(my - p.k);
        const minA = Math.max(1.0, snapHalf(c + 0.5));
        p.a = clamp(snapHalf(rawA), minA, 8.5);
        p.b = roundClean(Math.sqrt(Math.max(0.25, p.a * p.a - c * c)));
      }
    } else if (p.type === 'hyperbola') {
      if (this.dragTarget === 'focus1' || this.dragTarget === 'focus2') {
        const rawC =
          p.orientation === 'horizontal' ? Math.abs(mx - p.h) : Math.abs(my - p.k);
        const minC = Math.max(1.5, snapHalf(p.a + 0.5));
        const newC = clamp(snapHalf(rawC), minC, 8.5);
        p.b = roundClean(Math.sqrt(Math.max(0.25, newC * newC - p.a * p.a)));
      } else if (this.dragTarget === 'vertex') {
        const c = getFocalDistance(p);
        const rawA =
          p.orientation === 'horizontal' ? Math.abs(mx - p.h) : Math.abs(my - p.k);
        const maxA = Math.max(1.0, snapHalf(c - 0.5));
        p.a = clamp(snapHalf(rawA), 1.0, maxA);
        p.b = roundClean(Math.sqrt(Math.max(0.25, c * c - p.a * p.a)));
      } else if (this.dragTarget === 'asymptote') {
        const rawB =
          p.orientation === 'horizontal' ? Math.abs(my - p.k) : Math.abs(mx - p.h);
        p.b = clamp(snapHalf(rawB), 1.0, 6.5);
      }
    } else if (p.type === 'parabola') {
      if (this.dragTarget === 'focus1') {
        // Keep directrix fixed while moving focus
        const dirVal = getDirectrixValue(p);
        if (p.orientation === 'horizontal') {
          let fx = mx;
          if (Math.abs(fx - dirVal) < 1.0) {
            fx = dirVal + (fx >= dirVal ? 1.0 : -1.0);
          }
          p.k = my;
          p.h = roundClean((fx + dirVal) * 0.5);
          p.p = roundClean((fx - dirVal) * 0.5);
        } else {
          let fy = my;
          if (Math.abs(fy - dirVal) < 1.0) {
            fy = dirVal + (fy >= dirVal ? 1.0 : -1.0);
          }
          p.h = mx;
          p.k = roundClean((fy + dirVal) * 0.5);
          p.p = roundClean((fy - dirVal) * 0.5);
        }
      } else if (this.dragTarget === 'directrix') {
        const focus = getFoci(p)[0];
        if (p.orientation === 'horizontal') {
          let dirX = mx;
          if (Math.abs(focus.x - dirX) < 1.0) {
            dirX = focus.x + (dirX >= focus.x ? 1.0 : -1.0);
          }
          p.h = roundClean((focus.x + dirX) * 0.5);
          p.p = roundClean((focus.x - dirX) * 0.5);
        } else {
          let dirY = my;
          if (Math.abs(focus.y - dirY) < 1.0) {
            dirY = focus.y + (dirY >= focus.y ? 1.0 : -1.0);
          }
          p.k = roundClean((focus.y + dirY) * 0.5);
          p.p = roundClean((focus.y - dirY) * 0.5);
        }
      }
    }

    const snapKey = `${p.h}|${p.k}|${p.a}|${p.b}|${p.p}`;
    if (snapKey !== this.lastSnapKey) {
      this.lastSnapKey = snapKey;
      this.audio?.play('click', { volume: 0.4, jitter: 0.06 });
      this.evaluateConicLock();
      this.emitState();
    }
  }

  public startGame(): void {
    this.audio?.unlockAndStartBgm();
    this.screen = 'playing';
    this.loadLevel(this.levelIndex, false);
    this.emitState();
  }

  public loadLevel(index: number, resetScore = false): void {
    this.levelIndex = clamp(index, 0, LEVELS.length - 1);
    if (resetScore) this.score = 0;

    const lvl = LEVELS[this.levelIndex];
    this.params = { ...lvl.initial };
    this.probeActive = false;
    this.probeSprite?.setVisible(false);
    this.probeTrail = [];
    this.constellationTimer = 0;
    this.pendingComplete = false;
    this.asteroidsHitThisRun = 0;
    this.wasMatched = false;
    this.astrolabeTargetAngle = this.params.orientation === 'horizontal' ? 0 : Math.PI * 0.5;

    this.rebuildLevelEntities(lvl);
    this.evaluateConicLock(true);
    this.syncDynamicSprites();
    this.emitState();
  }

  public resetLevelPins(): void {
    const lvl = LEVELS[this.levelIndex];
    this.params = { ...lvl.initial };
    this.probeActive = false;
    this.probeSprite.setVisible(false);
    this.probeTrail = [];
    this.astrolabeTargetAngle = this.params.orientation === 'horizontal' ? 0 : Math.PI * 0.5;
    for (const m of this.moons) m.hit = false;
    for (const a of this.asteroids) a.hit = false;
    this.audio?.play('click', { volume: 0.65 });
    this.evaluateConicLock(true);
    this.emitState();
  }

  public rotateAstrolabe(): void {
    if (this.probeActive || this.constellationTimer > 0) return;
    this.params.orientation =
      this.params.orientation === 'horizontal' ? 'vertical' : 'horizontal';
    this.astrolabeTargetAngle = this.params.orientation === 'horizontal' ? 0 : Math.PI * 0.5;
    this.audio?.play('click', { volume: 0.75, rate: 0.92 });
    this.evaluateConicLock();
    this.emitState();
  }

  public snapToSolution(): void {
    const lvl = LEVELS[this.levelIndex];
    this.params = { ...lvl.target };
    this.astrolabeTargetAngle = this.params.orientation === 'horizontal' ? 0 : Math.PI * 0.5;
    this.evaluateConicLock();
    this.emitState();
  }

  public launchProbe(): void {
    if (this.screen !== 'playing' || this.probeActive || this.constellationTimer > 0) return;
    this.audio?.unlockAndStartBgm();

    const lvl = LEVELS[this.levelIndex];
    this.probePath = buildProbeTrajectory(this.params, lvl.hyperbolaBranch ?? 1);
    if (this.probePath.length < 2) return;

    this.probeActive = true;
    this.probeIdx = 0;
    this.probeTrail = [];
    this.asteroidsHitThisRun = 0;
    for (const m of this.moons) m.hit = false;
    for (const a of this.asteroids) a.hit = false;

    const start = this.mathToScreen(this.probePath[0].x, this.probePath[0].y);
    this.probeSprite.setPosition(start.x, start.y).setVisible(true);
    this.audio?.play('launch', { volume: 0.75 });
    this.emitState();
  }

  public nextLevel(): void {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.screen = 'playing';
      this.loadLevel(this.levelIndex + 1, false);
    } else {
      this.screen = 'playing';
      this.loadLevel(0, false);
    }
  }

  public getSaveSnapshot() {
    return {
      schemaVersion: 1,
      currentLevelIndex: this.levelIndex,
      clearedLevels: [...this.clearedLevels],
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
    };
  }

  public getStateSnapshot(): GameStateSnapshot {
    const lvl = LEVELS[this.levelIndex];
    return {
      screen: this.screen,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      levelIndex: this.levelIndex,
      levelId: lvl.id,
      levelName: lvl.name,
      conicType: lvl.conicType,
      equationMatched: this.equationMatched,
      probeActive: this.probeActive,
      moonsHit: this.moons.filter((m) => m.hit).length,
      moonsTotal: this.moons.length,
      asteroidsHit: this.asteroidsHitThisRun,
      params: { ...this.params },
    };
  }

  private emitState(): void {
    this.callbacks?.onStateChange(this.getStateSnapshot());
  }

  private evaluateConicLock(silent = false): void {
    const lvl = LEVELS[this.levelIndex];
    this.equationMatched = isEquationMatched(this.params, lvl.target);
    if (this.equationMatched && !this.wasMatched && !silent) {
      this.audio?.play('lock', { volume: 0.8 });
    }
    this.wasMatched = this.equationMatched;
  }

  private rebuildLevelEntities(lvl: LevelDef): void {
    for (const m of this.moons) {
      m.sprite.destroy();
      m.halo.destroy();
      m.text.destroy();
    }
    for (const a of this.asteroids) {
      a.sprite.destroy();
    }
    this.moons = [];
    this.asteroids = [];

    for (const md of lvl.moons) {
      const halo = this.add
        .circle(0, 0, 22, 0x6fe3f5, 0.14)
        .setStrokeStyle(1.5, 0x6fe3f5, 0.75)
        .setDepth(7);
      const sprite = this.add.image(0, 0, 'target_moon').setOrigin(0.5, 0.5).setDepth(8);
      const text = this.add
        .text(0, 0, md.label ?? 'Moon', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#cdeeff',
          stroke: '#090d18',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(9);

      this.moons.push({
        x: md.x,
        y: md.y,
        label: md.label ?? 'Moon',
        sprite,
        halo,
        text,
        hit: false,
      });
    }

    for (const ad of lvl.asteroids) {
      const sprite = this.add
        .image(0, 0, 'asteroid')
        .setOrigin(0.5, 0.5)
        .setRotation(Math.random() * Math.PI * 2)
        .setDepth(7);
      this.asteroids.push({
        x: ad.x,
        y: ad.y,
        radius: ad.radius,
        sprite,
        hit: false,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.35),
      });
    }
  }

  private syncDynamicSprites(): void {
    if (!this.params) return;

    const pinSize = clamp(this.unitPx * 0.78, 28, 46);
    const moonSize = clamp(this.unitPx * 0.88, 30, 50);
    const astSize = clamp(this.unitPx * 0.72, 24, 42);
    const probeSize = clamp(this.unitPx * 0.82, 28, 46);
    const ringSize = clamp(this.unitPx * 3.1, 110, 210);

    // Center astrolabe on (h, k)
    const centerPt = this.mathToScreen(this.params.h, this.params.k);
    this.astrolabeSprite.setPosition(centerPt.x, centerPt.y);
    this.astrolabeSprite.setDisplaySize(ringSize, ringSize);

    // Foci pins
    const foci = getFoci(this.params);
    if (foci[0]) {
      const p1 = this.mathToScreen(foci[0].x, foci[0].y);
      this.focusPin1.setVisible(true).setPosition(p1.x, p1.y).setDisplaySize(pinSize, pinSize);
      this.focusLabel1
        .setVisible(this.screen === 'playing')
        .setPosition(p1.x, p1.y + pinSize * 0.52)
        .setText(foci.length === 1 ? `F (${foci[0].x}, ${foci[0].y})` : 'F₁');
    } else {
      this.focusPin1.setVisible(false);
      this.focusLabel1.setVisible(false);
    }

    if (foci[1]) {
      const p2 = this.mathToScreen(foci[1].x, foci[1].y);
      this.focusPin2.setVisible(true).setPosition(p2.x, p2.y).setDisplaySize(pinSize, pinSize);
      this.focusLabel2
        .setVisible(this.screen === 'playing')
        .setPosition(p2.x, p2.y + pinSize * 0.52)
        .setText('F₂');
    } else {
      this.focusPin2.setVisible(false);
      this.focusLabel2.setVisible(false);
    }

    // Vertex / Aux labels
    if (this.params.type === 'ellipse' || this.params.type === 'hyperbola') {
      const vh = getVertexHandle(this.params);
      const vp = this.mathToScreen(vh.x, vh.y);
      this.vertexLabel
        .setVisible(this.screen === 'playing')
        .setPosition(vp.x, vp.y + 14)
        .setText('V');

      if (this.params.type === 'hyperbola') {
        const ah = getAsymptoteHandle(this.params);
        const ap = this.mathToScreen(ah.x, ah.y);
        this.auxLabel
          .setVisible(this.screen === 'playing')
          .setPosition(ap.x, ap.y + 14)
          .setText('A');
      } else {
        this.auxLabel.setVisible(false);
      }
    } else {
      const dh = getDirectrixHandle(this.params);
      const dp = this.mathToScreen(dh.x, dh.y);
      this.vertexLabel.setVisible(false);
      this.auxLabel
        .setVisible(this.screen === 'playing')
        .setPosition(dp.x, dp.y + 14)
        .setText('Directrix');
    }

    // Moons
    for (const m of this.moons) {
      const p = this.mathToScreen(m.x, m.y);
      m.sprite.setPosition(p.x, p.y).setDisplaySize(moonSize, moonSize);
      m.halo.setPosition(p.x, p.y).setRadius(moonSize * 0.62);
      m.text
        .setVisible(this.screen === 'playing')
        .setPosition(p.x, p.y + moonSize * 0.56);
    }

    // Asteroids
    for (const a of this.asteroids) {
      const p = this.mathToScreen(a.x, a.y);
      a.sprite.setPosition(p.x, p.y).setDisplaySize(astSize, astSize);
    }

    this.probeSprite.setDisplaySize(probeSize, probeSize);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Gentle live motion on title screen (orbiting astrolabe + breathing curve)
    if (this.screen === 'title') {
      this.astrolabeSprite.rotation += dt * 0.25;
    } else {
      // Smooth brass astrolabe rotation toward target axis
      const diff = Phaser.Math.Angle.Wrap(this.astrolabeTargetAngle - this.astrolabeSprite.rotation);
      this.astrolabeSprite.rotation += diff * Math.min(1, dt * 8);
    }

    // Rotate minor asteroids gently
    for (const a of this.asteroids) {
      a.sprite.rotation += a.rotSpeed * dt;
    }

    // Pulse moons
    const pulse = 1 + Math.sin(this.elapsed * 3.2) * 0.08;
    for (const m of this.moons) {
      m.halo.setScale(m.hit ? 1.25 : pulse);
      m.halo.setStrokeStyle(m.hit ? 2.5 : 1.5, m.hit ? 0x6ee7b7 : 0x6fe3f5, m.hit ? 0.95 : 0.72);
    }

    // Hardware gamepad support
    this.pollGamepad(dt);

    // Advance probe along trajectory
    if (this.probeActive) {
      const stepsPerSec = 68;
      this.probeIdx += stepsPerSec * dt;
      const idx = Math.floor(this.probeIdx);

      if (idx >= this.probePath.length - 1) {
        this.finishProbeFlight();
      } else {
        const frac = this.probeIdx - idx;
        const p0 = this.probePath[idx];
        const p1 = this.probePath[idx + 1];
        const cur: Vec2 = {
          x: p0.x + (p1.x - p0.x) * frac,
          y: p0.y + (p1.y - p0.y) * frac,
        };
        const sp = this.mathToScreen(cur.x, cur.y);
        const angle = Math.atan2(-(p1.y - p0.y), p1.x - p0.x);
        this.probeSprite.setPosition(sp.x, sp.y).setRotation(angle);

        this.probeTrail.push(cur);
        if (this.probeTrail.length > 36) this.probeTrail.shift();

        this.checkProbeCollisions(cur);
      }
    }

    // Constellation flash celebration countdown
    if (this.constellationTimer > 0) {
      this.constellationTimer -= dt;
      if (this.constellationTimer <= 0 && this.pendingComplete) {
        this.pendingComplete = false;
        const lvl = LEVELS[this.levelIndex];
        const isFinal = this.levelIndex === LEVELS.length - 1;
        this.screen = isFinal ? 'victory' : 'levelcomplete';
        this.emitState();
        this.callbacks?.onLevelComplete(
          lvl,
          this.pendingOrbitBonus,
          this.pendingEqBonus,
          this.score,
          isFinal
        );
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    // Update floating score texts
    for (let i = this.floatingScores.length - 1; i >= 0; i--) {
      const fs = this.floatingScores[i];
      fs.text.y += fs.vy * dt;
      fs.life -= dt;
      fs.text.setAlpha(clamp(fs.life / 0.85, 0, 1));
      if (fs.life <= 0) {
        fs.text.destroy();
        this.floatingScores.splice(i, 1);
      }
    }

    this.syncDynamicSprites();
    this.renderConicAndGuides();
    this.renderFxAndConstellation();
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    if (this.gamepadCooldown <= 0) {
      // Button A (0) -> Launch probe
      if (pad.buttons[0]?.pressed) {
        this.launchProbe();
        this.gamepadCooldown = 0.35;
      } else if (pad.buttons[2]?.pressed) {
        // Button X (2) -> Rotate astrolabe
        this.rotateAstrolabe();
        this.gamepadCooldown = 0.3;
      } else if (pad.buttons[1]?.pressed) {
        // Button B (1) -> Reset pins
        this.resetLevelPins();
        this.gamepadCooldown = 0.3;
      }
    }
  }

  private checkProbeCollisions(pos: Vec2): void {
    // Check target moons
    for (const m of this.moons) {
      if (m.hit) continue;
      if (Math.hypot(pos.x - m.x, pos.y - m.y) <= 0.78) {
        m.hit = true;
        this.audio?.play('moon', { volume: 0.85 });
        const sp = this.mathToScreen(m.x, m.y);
        this.spawnSparks(sp.x, sp.y, 0x6ee7b7, 18);
        this.spawnFloatingText(sp.x, sp.y - 18, 'INTERCEPT!', '#6ee7b7');
        this.emitState();
      }
    }

    // Check minor asteroids (bonus points!)
    for (const a of this.asteroids) {
      if (a.hit) continue;
      if (Math.hypot(pos.x - a.x, pos.y - a.y) <= a.radius + 0.36) {
        a.hit = true;
        this.asteroidsHitThisRun++;
        this.score += 150;
        this.highScore = Math.max(this.highScore, this.score);
        this.audio?.play('asteroid', { volume: 0.8 });
        const sp = this.mathToScreen(a.x, a.y);
        this.spawnSparks(sp.x, sp.y, 0xf4d284, 14);
        this.spawnFloatingText(sp.x, sp.y - 16, '+150 ASTEROID', '#f4d284');
        this.emitState();
      }
    }
  }

  private finishProbeFlight(): void {
    this.probeActive = false;
    this.probeSprite.setVisible(false);

    const allMoonsHit = this.moons.every((m) => m.hit);
    if (allMoonsHit) {
      const lvl = LEVELS[this.levelIndex];
      const orbitBonus = 500;
      const eqBonus = this.equationMatched ? 250 : 0;
      this.score += orbitBonus + eqBonus;
      this.highScore = Math.max(this.highScore, this.score);
      if (!this.clearedLevels.includes(lvl.id)) {
        this.clearedLevels.push(lvl.id);
      }

      this.pendingOrbitBonus = orbitBonus;
      this.pendingEqBonus = eqBonus;
      this.constellationTimer = this.constellationDuration;
      this.pendingComplete = true;

      this.audio?.play('constellation', { volume: 0.9 });
      for (const m of this.moons) {
        const sp = this.mathToScreen(m.x, m.y);
        this.spawnSparks(sp.x, sp.y, 0xf4d284, 22);
      }
      this.emitState();
    } else {
      this.audio?.play('miss', { volume: 0.7 });
      const bonusMsg =
        this.asteroidsHitThisRun > 0
          ? ` (+${this.asteroidsHitThisRun * 150} asteroid bonus!)`
          : '';
      this.callbacks?.onStatusMessage(
        `Probe missed target moon${bonusMsg} — adjust foci or handles and relaunch.`
      );
      this.emitState();
    }
  }

  private spawnSparks(sx: number, sy: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 115;
      this.sparks.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  private spawnFloatingText(sx: number, sy: number, label: string, color: string): void {
    const text = this.add
      .text(sx, sy, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color,
        stroke: '#090d18',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(18);
    this.floatingScores.push({ text, vy: -34, life: 0.95 });
  }

  private renderConicAndGuides(): void {
    if (!this.curveGfx || !this.proofGfx || !this.params) return;
    const g = this.curveGfx;
    const pg = this.proofGfx;
    g.clear();
    pg.clear();

    const p = this.params;
    const branches = sampleConicBranches(p, 160);
    const coreColor = this.equationMatched ? 0x6ee7b7 : 0x6fe3f5;
    const glowColor = this.equationMatched ? 0x34d399 : 0x38bdf8;

    // 1. Asymptotes (hyperbola) or Directrix (parabola)
    if (p.type === 'hyperbola') {
      const slope = p.orientation === 'horizontal' ? p.b / p.a : p.a / p.b;
      const span = 14;
      this.drawDashedLine(
        g,
        this.mathToScreen(p.h - span, p.k - slope * span),
        this.mathToScreen(p.h + span, p.k + slope * span),
        0xd4a653,
        0.48,
        10,
        7
      );
      this.drawDashedLine(
        g,
        this.mathToScreen(p.h - span, p.k + slope * span),
        this.mathToScreen(p.h + span, p.k - slope * span),
        0xd4a653,
        0.48,
        10,
        7
      );
    } else if (p.type === 'parabola') {
      const dirVal = getDirectrixValue(p);
      if (p.orientation === 'horizontal') {
        this.drawDashedLine(
          g,
          this.mathToScreen(dirVal, -GRID_HALF_H - 1),
          this.mathToScreen(dirVal, GRID_HALF_H + 1),
          0xf4d284,
          0.78,
          12,
          7
        );
      } else {
        this.drawDashedLine(
          g,
          this.mathToScreen(-GRID_HALF_W - 1, dirVal),
          this.mathToScreen(GRID_HALF_W + 1, dirVal),
          0xf4d284,
          0.78,
          12,
          7
        );
      }
    }

    // 2. Luminous multi-pass conic curve
    for (const branch of branches) {
      if (branch.length < 2) continue;
      // Outer soft bloom
      g.lineStyle(8, glowColor, 0.18);
      this.strokePolyline(g, branch);
      // Mid shimmer
      g.lineStyle(4, glowColor, 0.42);
      this.strokePolyline(g, branch);
      // Crisp luminous core
      g.lineStyle(2.2, coreColor, 0.96);
      this.strokePolyline(g, branch);
    }

    // 3. Geometric distance-proof lines (d1, d2 or d_F, d_D) to an animated point on the curve
    const sampleBranch = branches[0];
    if (sampleBranch && sampleBranch.length > 4) {
      const sampleIdx = this.probeActive
        ? clamp(Math.floor(this.probeIdx), 0, this.probePath.length - 1)
        : Math.floor(((this.elapsed * 0.16) % 1) * (sampleBranch.length - 1));
      const pt = this.probeActive ? this.probePath[sampleIdx] : sampleBranch[sampleIdx];
      if (pt) {
        const sp = this.mathToScreen(pt.x, pt.y);
        const foci = getFoci(p);

        pg.lineStyle(1.4, 0xf4d284, 0.55);
        for (const f of foci) {
          const fp = this.mathToScreen(f.x, f.y);
          pg.lineBetween(fp.x, fp.y, sp.x, sp.y);
        }

        if (p.type === 'parabola') {
          const dirVal = getDirectrixValue(p);
          const proj =
            p.orientation === 'horizontal'
              ? this.mathToScreen(dirVal, pt.y)
              : this.mathToScreen(pt.x, dirVal);
          pg.lineStyle(1.4, 0x6fe3f5, 0.6);
          pg.lineBetween(sp.x, sp.y, proj.x, proj.y);
          pg.fillStyle(0x6fe3f5, 0.9);
          pg.fillCircle(proj.x, proj.y, 3.5);
        }

        // Glowing tracer bead on curve
        if (!this.probeActive) {
          pg.fillStyle(0xffffff, 0.9);
          pg.fillCircle(sp.x, sp.y, 4);
        }
      }
    }

    // 4. Draggable interactive handles (Center, Vertex, Asymptote / Directrix)
    if (this.screen === 'playing') {
      const cp = this.mathToScreen(p.h, p.k);
      // Center / Vertex handle
      pg.fillStyle(0x0f172a, 0.85);
      pg.lineStyle(2, 0xd4a653, 0.9);
      pg.fillCircle(cp.x, cp.y, 9);
      pg.strokeCircle(cp.x, cp.y, 9);
      pg.lineStyle(1.5, 0xf4d284, 0.9);
      pg.lineBetween(cp.x - 5, cp.y, cp.x + 5, cp.y);
      pg.lineBetween(cp.x, cp.y - 5, cp.x, cp.y + 5);

      if (p.type === 'ellipse' || p.type === 'hyperbola') {
        const vp = this.mathToScreen(getVertexHandle(p).x, getVertexHandle(p).y);
        pg.fillStyle(0x0f172a, 0.9);
        pg.lineStyle(2.2, 0x6fe3f5, 1);
        pg.fillCircle(vp.x, vp.y, 9.5);
        pg.strokeCircle(vp.x, vp.y, 9.5);
        pg.fillStyle(0x6fe3f5, 1);
        pg.fillCircle(vp.x, vp.y, 3.5);

        if (p.type === 'hyperbola') {
          const ap = this.mathToScreen(getAsymptoteHandle(p).x, getAsymptoteHandle(p).y);
          pg.fillStyle(0x0f172a, 0.9);
          pg.lineStyle(2, 0xf4d284, 1);
          pg.fillCircle(ap.x, ap.y, 8.5);
          pg.strokeCircle(ap.x, ap.y, 8.5);
        }
      } else {
        const dp = this.mathToScreen(getDirectrixHandle(p).x, getDirectrixHandle(p).y);
        pg.fillStyle(0x0f172a, 0.92);
        pg.lineStyle(2.2, 0xf4d284, 1);
        pg.fillRoundedRect(dp.x - 10, dp.y - 10, 20, 20, 4);
        pg.strokeRoundedRect(dp.x - 10, dp.y - 10, 20, 20, 4);
      }
    }
  }

  private renderFxAndConstellation(): void {
    const g = this.fxGfx;
    g.clear();

    // Probe luminous stardust trail
    if (this.probeActive && this.probeTrail.length > 1) {
      for (let i = 1; i < this.probeTrail.length; i++) {
        const t = i / this.probeTrail.length;
        const a = this.mathToScreen(this.probeTrail[i - 1].x, this.probeTrail[i - 1].y);
        const b = this.mathToScreen(this.probeTrail[i].x, this.probeTrail[i].y);
        g.lineStyle(4 * t, 0xf4d284, 0.72 * t);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
    }

    // Sparks
    for (const s of this.sparks) {
      const alpha = clamp(s.life / s.maxLife, 0, 1);
      g.fillStyle(s.color, alpha);
      g.fillCircle(s.x, s.y, s.size * alpha);
    }

    // Constellation Flash: star lines connecting foci, vertices, and moons!
    if (this.constellationTimer > 0) {
      const progress = 1 - this.constellationTimer / this.constellationDuration;
      const alpha = Math.sin(clamp(progress, 0, 1) * Math.PI);
      const nodes: Vec2[] = [
        ...getFoci(this.params),
        ...getVertices(this.params),
        ...this.moons.map((m) => ({ x: m.x, y: m.y })),
      ].map((pt) => this.mathToScreen(pt.x, pt.y));

      // Draw luminous constellation lines
      g.lineStyle(2.2, 0xfff0b3, alpha * 0.92);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const b = nodes[(i + 1) % nodes.length];
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
      // Cross star lines from foci to moons
      g.lineStyle(1.4, 0x6ee7b7, alpha * 0.72);
      const fociCount = getFoci(this.params).length;
      for (let f = 0; f < fociCount; f++) {
        for (let j = fociCount; j < nodes.length; j++) {
          g.lineBetween(nodes[f].x, nodes[f].y, nodes[j].x, nodes[j].y);
        }
      }

      // Sparkling star nodes
      for (const n of nodes) {
        g.fillStyle(0xffffff, alpha);
        g.fillCircle(n.x, n.y, 6 * alpha + 2);
        g.lineStyle(1.8, 0xf4d284, alpha);
        const r = 14 * alpha;
        g.lineBetween(n.x - r, n.y, n.x + r, n.y);
        g.lineBetween(n.x, n.y - r, n.x, n.y + r);
      }
    }
  }

  private strokePolyline(g: Phaser.GameObjects.Graphics, pts: Vec2[]): void {
    g.beginPath();
    const first = this.mathToScreen(pts[0].x, pts[0].y);
    g.moveTo(first.x, first.y);
    for (let i = 1; i < pts.length; i++) {
      const sp = this.mathToScreen(pts[i].x, pts[i].y);
      g.lineTo(sp.x, sp.y);
    }
    g.strokePath();
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    a: Vec2,
    b: Vec2,
    color: number,
    alpha: number,
    dashLen: number,
    gapLen: number
  ): void {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len;
    const uy = dy / len;
    g.lineStyle(1.6, color, alpha);
    let d = 0;
    while (d < len) {
      const dEnd = Math.min(len, d + dashLen);
      g.lineBetween(a.x + ux * d, a.y + uy * d, a.x + ux * dEnd, a.y + uy * dEnd);
      d += dashLen + gapLen;
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
