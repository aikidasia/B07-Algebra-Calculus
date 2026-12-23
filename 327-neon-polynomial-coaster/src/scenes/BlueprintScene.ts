import Phaser from 'phaser';
import { LEVELS } from '../levels';
import {
  computeVisualScale,
  evaluateVisualSlope,
  evaluateVisualY,
  formatEquationPlain,
  getCombinedMultiplicityAt,
  getEndBehavior,
  GRAPH_X_MAX,
  GRAPH_X_MIN,
  ROOT_X_MAX,
  ROOT_X_MIN,
} from '../math/polynomial';
import { sound } from '../audio';
import type {
  CheckpointSpec,
  GameStateSnapshot,
  LevelSpec,
  RootTerm,
} from '../types';

export interface SceneCallbacks {
  onStateChanged: (snapshot: GameStateSnapshot) => void;
  onFeedback: (message: string, tone: 'info' | 'warn' | 'ok') => void;
  onLevelCleared: (levelIndex: number, equation: string, score: number) => void;
}

interface GraphMetrics {
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerY: number;
  width: number;
  height: number;
  halfY: number;
}

interface RootHandleUI {
  rootId: number;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Arc;
  core: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  multBadge: Phaser.GameObjects.Text;
}

interface CheckpointVisual {
  spec: CheckpointSpec;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  railLine?: Phaser.GameObjects.Graphics;
  cleared: boolean;
  currentX: number;
  currentY: number;
}

interface SafetyPadVisual {
  x: number;
  side: 'above' | 'below';
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  cleared: boolean;
}

interface CrossGateVisual {
  x: number;
  direction?: 'down' | 'up';
  gfx: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  cleared: boolean;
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

export class BlueprintScene extends Phaser.Scene {
  private callbacks: SceneCallbacks | null = null;

  // Game mode & progression
  private mode: 'title' | 'edit' | 'riding' | 'rewinding' | 'approved' = 'title';
  private levelIndex = 0;
  private score = 0;
  private clearedLevels = new Set<number>();
  private unlockedLevel = 0;

  // Editable polynomial state
  private leadSign: 1 | -1 = 1;
  private roots: RootTerm[] = [];
  private nextRootId = 1;

  // Ride simulation state
  private simTime = 0;
  private coasterX = -5.35;
  private coasterY = 0;
  private coasterAngle = 0;
  private rewindStartX = 0;
  private rewindStartY = 0;
  private rewindProgress = 0;
  private checkedLeftEnd = false;
  private rideScale = 10;

  // Dragging state for canvas root handles
  private draggingRootId: number | null = null;
  private dragStartClientX = 0;
  private dragMoved = false;

  // Layout metrics
  private metrics: GraphMetrics = {
    left: 72,
    right: 1208,
    top: 96,
    bottom: 620,
    centerY: 358,
    width: 1136,
    height: 524,
    halfY: 220,
  };

  // Display objects (recreated in create())
  private bgImage!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private axisLabels: Phaser.GameObjects.Text[] = [];

  private leftStationGfx!: Phaser.GameObjects.Graphics;
  private rightStationGfx!: Phaser.GameObjects.Graphics;
  private leftEndLabel!: Phaser.GameObjects.Text;
  private rightEndLabel!: Phaser.GameObjects.Text;
  private leftCrowd!: Phaser.GameObjects.Image;
  private rightCrowd!: Phaser.GameObjects.Image;
  private leftCrowdBaseY = 0;
  private rightCrowdBaseY = 0;
  private crowdCheerTimer = 0;

  private coasterSprite!: Phaser.GameObjects.Image;
  private approvedStamp!: Phaser.GameObjects.Image;

  private checkpointVisuals: CheckpointVisual[] = [];
  private safetyPadVisuals: SafetyPadVisual[] = [];
  private crossGateVisuals: CrossGateVisual[] = [];
  private rootHandles: RootHandleUI[] = [];

  private sparks: SparkParticle[] = [];
  private sparkAccum = 0;
  private isPaused = false;

  constructor() {
    super('BlueprintScene');
  }

  public setCallbacks(cb: SceneCallbacks): void {
    this.callbacks = cb;
  }

  public hydrateProgress(unlockedLevel: number, clearedLevels: number[], score: number, levelIndex: number): void {
    this.unlockedLevel = Math.max(0, Math.min(LEVELS.length - 1, unlockedLevel));
    this.clearedLevels = new Set(clearedLevels.filter((i) => i >= 0 && i < LEVELS.length));
    this.score = Math.max(0, score);
    this.levelIndex = Math.max(0, Math.min(this.unlockedLevel, levelIndex));
  }

  public getProgress(): { unlockedLevel: number; clearedLevels: number[]; score: number; currentLevelIndex: number } {
    return {
      unlockedLevel: this.unlockedLevel,
      clearedLevels: Array.from(this.clearedLevels).sort((a, b) => a - b),
      score: this.score,
      currentLevelIndex: this.levelIndex,
    };
  }

  public preload(): void {
    this.load.image('blueprint_park', 'assets/backgrounds/blueprint_park.png');
    this.load.image('coaster_car', 'assets/sprites/coaster_car.png');
    this.load.image('station_gate', 'assets/sprites/station_gate.png');
    this.load.image('safety_pad', 'assets/sprites/safety_pad.png');
    this.load.image('crowd_silhouettes', 'assets/sprites/crowd_silhouettes.png');
    this.load.image('approved_stamp', 'assets/sprites/approved_stamp.png');
  }

  public create(): void {
    // Reset per-create display object pools cleanly
    this.axisLabels = [];
    this.checkpointVisuals = [];
    this.safetyPadVisuals = [];
    this.crossGateVisuals = [];
    this.rootHandles = [];
    this.sparks = [];
    this.draggingRootId = null;

    this.bgImage = this.add.image(0, 0, 'blueprint_park').setDepth(0);
    this.gridGfx = this.add.graphics().setDepth(2);
    this.leftStationGfx = this.add.graphics().setDepth(4);
    this.rightStationGfx = this.add.graphics().setDepth(4);
    this.trackGfx = this.add.graphics().setDepth(8);
    this.fxGfx = this.add.graphics().setDepth(18);

    this.leftCrowd = this.add.image(0, 0, 'crowd_silhouettes').setOrigin(0.5, 1).setDepth(6);
    this.rightCrowd = this.add.image(0, 0, 'crowd_silhouettes').setOrigin(0.5, 1).setDepth(6);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffd447',
      backgroundColor: 'rgba(7, 18, 42, 0.85)',
      padding: { x: 6, y: 3 },
    };
    this.leftEndLabel = this.add.text(0, 0, 'ENTRY HIGH', labelStyle).setOrigin(0, 0.5).setDepth(14);
    this.rightEndLabel = this.add.text(0, 0, 'EXIT LOW', labelStyle).setOrigin(1, 0.5).setDepth(14);

    // Axis integer labels -5..+5
    for (let x = -5; x <= 5; x++) {
      const txt = this.add
        .text(0, 0, `${x}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: x === 0 ? '#ffd447' : '#7ec2e8',
        })
        .setOrigin(0.5, 0)
        .setDepth(5);
      this.axisLabels.push(txt);
    }

    // Coaster car sprite (bottom-center near wheels so it rides directly ON the neon rail!)
    this.coasterSprite = this.add
      .image(0, 0, 'coaster_car')
      .setOrigin(0.5, 0.84)
      .setDepth(15);

    // Approved stamp sprite (hidden until level cleared)
    this.approvedStamp = this.add
      .image(0, 0, 'approved_stamp')
      .setOrigin(0.5, 0.5)
      .setDepth(24)
      .setVisible(false);

    // Pointer listeners for dragging root handles smoothly along x-axis
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
      this.input.off('pointermove', this.onPointerMove, this);
      this.input.off('pointerup', this.onPointerUp, this);
    });

    // Initial layout & scenic title demo
    this.layoutViewport(this.scale.width, this.scale.height);
    this.setupTitleDemo();
    this.emitState();
  }

  // ---- Public Gameplay API ----

  public startGame(levelIdx?: number): void {
    sound.unlockAndStartBgm();
    sound.play('click');
    const target = levelIdx !== undefined ? levelIdx : this.levelIndex;
    this.loadLevel(target);
  }

  public loadLevel(index: number): void {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.levelIndex = clamped;
    const spec = LEVELS[clamped];

    this.mode = 'edit';
    this.leadSign = spec.initialSign;
    this.roots = spec.initialRoots.map((r) => ({
      id: this.nextRootId++,
      x: r.x,
      multiplicity: r.multiplicity,
    }));
    this.approvedStamp.setVisible(false);
    this.sparks = [];
    this.crowdCheerTimer = 0;

    this.rebuildLevelObjects(spec);
    this.rebuildRootHandles();
    this.resetCoasterToStation();
    this.redrawAll();
    this.callbacks?.onFeedback(spec.subtitle + ' — Drag roots or click buttons, then press LAUNCH!', 'info');
    this.emitState();
  }

  public resetCurrentLevel(): void {
    sound.play('click');
    this.loadLevel(this.levelIndex);
  }

  public toggleLeadSign(): void {
    if (this.mode === 'approved') return;
    sound.play('toggle');
    this.leadSign = this.leadSign > 0 ? -1 : 1;
    if (this.mode === 'edit') {
      this.resetCoasterToStation();
    }
    this.redrawAll();
    this.emitState();
  }

  public nudgeRoot(rootId: number, delta: number): void {
    if (this.mode === 'approved') return;
    const r = this.roots.find((item) => item.id === rootId);
    if (!r) return;
    const nextX = Math.max(ROOT_X_MIN, Math.min(ROOT_X_MAX, Math.round(r.x + delta)));
    if (nextX === r.x) return;
    r.x = nextX;
    sound.play('snap');
    this.syncRootHandlePositions();
    if (this.mode === 'edit') {
      this.resetCoasterToStation();
    }
    this.redrawAll();
    this.emitState();
  }

  public toggleRootMultiplicity(rootId: number): void {
    if (this.mode === 'approved') return;
    const r = this.roots.find((item) => item.id === rootId);
    if (!r) return;
    r.multiplicity = r.multiplicity === 1 ? 2 : 1;
    sound.play('toggle', { rate: r.multiplicity === 2 ? 1.15 : 0.92 });
    this.rebuildRootHandles();
    if (this.mode === 'edit') {
      this.resetCoasterToStation();
    }
    this.redrawAll();
    this.emitState();
  }

  public addRoot(): void {
    if (this.mode === 'approved') return;
    const spec = LEVELS[this.levelIndex];
    if (this.roots.length >= spec.maxRoots) return;
    // Pick an unoccupied integer root near 0
    const candidates = [0, 1, -1, 2, -2, 3, -3, 4, -4];
    const chosen = candidates.find((c) => !this.roots.some((r) => r.x === c)) ?? 0;
    this.roots.push({
      id: this.nextRootId++,
      x: chosen,
      multiplicity: 1,
    });
    sound.play('toggle');
    this.rebuildRootHandles();
    if (this.mode === 'edit') {
      this.resetCoasterToStation();
    }
    this.redrawAll();
    this.emitState();
  }

  public removeRoot(rootId: number): void {
    if (this.mode === 'approved' || this.roots.length <= 1) return;
    this.roots = this.roots.filter((r) => r.id !== rootId);
    sound.play('click');
    this.rebuildRootHandles();
    if (this.mode === 'edit') {
      this.resetCoasterToStation();
    }
    this.redrawAll();
    this.emitState();
  }

  public setTrackDirect(leadSign: 1 | -1, roots: Array<{ x: number; multiplicity: 1 | 2 }>): void {
    this.leadSign = leadSign;
    this.roots = roots.map((r) => ({
      id: this.nextRootId++,
      x: Math.max(ROOT_X_MIN, Math.min(ROOT_X_MAX, r.x)),
      multiplicity: r.multiplicity,
    }));
    this.rebuildRootHandles();
    if (this.mode === 'edit') {
      this.resetCoasterToStation();
    }
    this.redrawAll();
    this.emitState();
  }

  public launchOrRewind(): void {
    sound.unlockAndStartBgm();
    if (this.mode === 'title') {
      this.startGame();
      return;
    }
    if (this.mode === 'approved') {
      this.nextLevel();
      return;
    }
    if (this.mode === 'riding' || this.mode === 'rewinding') {
      this.triggerSafetyRewind('Manual safety rewind! Adjust your equation and relaunch.');
      return;
    }

    // Begin test ride
    this.mode = 'riding';
    this.coasterX = -5.45;
    this.checkedLeftEnd = false;
    this.rideScale = computeVisualScale(this.leadSign, this.roots);
    for (const cp of this.checkpointVisuals) {
      cp.cleared = false;
      cp.sprite.clearTint();
    }
    for (const sp of this.safetyPadVisuals) {
      sp.cleared = false;
    }
    for (const cg of this.crossGateVisuals) {
      cg.cleared = false;
    }
    sound.play('launch');
    this.callbacks?.onFeedback('Coaster launched! Watching end behavior, pads & gates...', 'info');
    this.emitState();
  }

  public nextLevel(): void {
    sound.play('click');
    const nextIdx = (this.levelIndex + 1) % LEVELS.length;
    this.loadLevel(nextIdx);
  }

  public pauseSim(): void {
    this.isPaused = true;
  }

  public resumeSim(): void {
    this.isPaused = false;
  }

  public getSnapshot(): GameStateSnapshot {
    const spec = LEVELS[this.levelIndex] ?? LEVELS[0];
    return {
      screen: this.mode === 'title' ? 'title' : 'playing',
      mode: this.mode,
      levelIndex: this.levelIndex,
      levelName: spec.name,
      score: this.score,
      lives: 3,
      leadSign: this.leadSign,
      roots: this.roots.map((r) => ({ x: r.x, multiplicity: r.multiplicity })),
      equation: formatEquationPlain(this.leadSign, this.roots),
      clearedCount: this.clearedLevels.size,
      player: {
        x: Math.round(this.coasterSprite?.x ?? 0),
        y: Math.round(this.coasterSprite?.y ?? 0),
        coasterX: Math.round(this.coasterX * 100) / 100,
      },
    };
  }

  // ---- Deterministic Update Loop ----

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSim(dt);
      remaining -= dt;
    }
  }

  private stepSim(dt: number): void {
    this.simTime += dt;

    // Animate moving checkpoints (Level 6 moving terrain)
    this.updateMovingCheckpoints();

    // Update crowd cheer jump animation
    if (this.crowdCheerTimer > 0) {
      this.crowdCheerTimer = Math.max(0, this.crowdCheerTimer - dt);
      const jump = Math.abs(Math.sin(this.simTime * 14)) * 12;
      this.leftCrowd.setY(this.leftCrowdBaseY - jump);
      this.rightCrowd.setY(this.rightCrowdBaseY - jump);
    } else {
      const idleBob = Math.sin(this.simTime * 3.2) * 2;
      this.leftCrowd.setY(this.leftCrowdBaseY - Math.max(0, idleBob));
      this.rightCrowd.setY(this.rightCrowdBaseY - Math.max(0, -idleBob));
    }

    if (this.mode === 'title') {
      this.stepTitleDemo(dt);
    } else if (this.mode === 'riding') {
      this.stepRide(dt);
    } else if (this.mode === 'rewinding') {
      this.stepRewind(dt);
    }

    this.stepSparks(dt);
    this.drawTrack();
    this.drawParticles();
  }

  private setupTitleDemo(): void {
    this.mode = 'title';
    this.leadSign = -1;
    this.roots = [
      { id: this.nextRootId++, x: -2, multiplicity: 2 },
      { id: this.nextRootId++, x: 3, multiplicity: 1 },
    ];
    this.rideScale = computeVisualScale(this.leadSign, this.roots);
    this.coasterX = -5.4;
    this.clearLevelObjects();
    this.clearRootHandles();
    this.leftEndLabel.setVisible(false);
    this.rightEndLabel.setVisible(false);
    this.redrawAll();
  }

  private stepTitleDemo(dt: number): void {
    this.coasterX += 2.35 * dt;
    if (this.coasterX > 5.5) {
      this.coasterX = -5.5;
    }
    this.positionCoasterOnCurve(this.coasterX, this.rideScale);
    this.emitRideSparks(dt);
  }

  private stepRide(dt: number): void {
    const spec = LEVELS[this.levelIndex];
    // Allow live root recalculation during ride (especially awesome on Level 6!)
    const targetScale = computeVisualScale(this.leadSign, this.roots);
    this.rideScale += (targetScale - this.rideScale) * Math.min(1, dt * 8);

    const prevX = this.coasterX;
    const slope = evaluateVisualSlope(this.coasterX, this.leadSign, this.roots, this.rideScale);
    // Fun coaster speed: faster downhill, energetic uphill
    const speed = Phaser.Math.Clamp(3.3 - slope * 0.75, 2.35, 4.4);
    this.coasterX += speed * dt;
    this.positionCoasterOnCurve(this.coasterX, this.rideScale);
    this.emitRideSparks(dt);

    // 1. Check Left Entry Gate end behavior
    if (!this.checkedLeftEnd && this.coasterX >= -5.05) {
      this.checkedLeftEnd = true;
      const eb = getEndBehavior(this.leadSign, this.roots);
      if (eb.left !== spec.leftEnd) {
        const expected = spec.leftEnd === 'high' ? 'HIGH' : 'LOW';
        this.triggerSafetyRewind(
          `Left entry must start ${expected}! Flip Lead Sign or toggle a root's Even/Odd degree.`,
        );
        return;
      }
    }

    // 2. Check Safety Pads (must have EVEN multiplicity & stay on expected side)
    for (const pad of this.safetyPadVisuals) {
      if (!pad.cleared && prevX < pad.x + 0.08 && this.coasterX >= pad.x + 0.08) {
        const mult = getCombinedMultiplicityAt(pad.x, this.roots, 0.35);
        const yBefore = evaluateVisualY(pad.x - 0.5, this.leadSign, this.roots, this.rideScale);
        const yAfter = evaluateVisualY(pad.x + 0.5, this.leadSign, this.roots, this.rideScale);

        if (mult === 0) {
          this.triggerSafetyRewind(
            `Missed Safety Pad at x = ${pad.x}! Place an Even (²) root on x = ${pad.x}.`,
          );
          return;
        }
        if (mult % 2 === 1) {
          this.triggerSafetyRewind(
            `Odd root (¹) crashed through Safety Pad at x = ${pad.x}! Switch it to Even (²) to bounce.`,
          );
          return;
        }
        const correctSide = pad.side === 'above' ? (yBefore > 0 && yAfter > 0) : (yBefore < 0 && yAfter < 0);
        if (!correctSide) {
          this.triggerSafetyRewind(
            `Coaster hit Safety Pad at x = ${pad.x} from underneath! Flip Lead Sign or adjust roots.`,
          );
          return;
        }

        // Clean bounce!
        pad.cleared = true;
        sound.play('bounce');
        this.spawnBurst(this.graphToScreenX(pad.x), this.graphToScreenY(0), 0xff47b6, 16);
        this.tweens.add({
          targets: pad.sprite,
          scaleY: pad.sprite.scaleY * 0.65,
          duration: 90,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      }
    }

    // 3. Check Cross Gates (must have ODD multiplicity!)
    for (const gate of this.crossGateVisuals) {
      if (!gate.cleared && prevX < gate.x + 0.08 && this.coasterX >= gate.x + 0.08) {
        const mult = getCombinedMultiplicityAt(gate.x, this.roots, 0.35);
        if (mult === 0) {
          this.triggerSafetyRewind(
            `Track missed ground Cross Gate at x = ${gate.x}! Place an Odd (¹) root at x = ${gate.x}.`,
          );
          return;
        }
        if (mult % 2 === 0) {
          this.triggerSafetyRewind(
            `Even root (²) bounced instead of crossing at x = ${gate.x}! Switch it to Odd (¹).`,
          );
          return;
        }
        if (gate.direction) {
          const yBefore = evaluateVisualY(gate.x - 0.45, this.leadSign, this.roots, this.rideScale);
          const yAfter = evaluateVisualY(gate.x + 0.45, this.leadSign, this.roots, this.rideScale);
          const goingDown = yBefore > 0 && yAfter < 0;
          const goingUp = yBefore < 0 && yAfter > 0;
          if ((gate.direction === 'down' && !goingDown) || (gate.direction === 'up' && !goingUp)) {
            this.triggerSafetyRewind(
              `Crossed the wrong direction at x = ${gate.x}! Flip your Lead Sign (+ / −).`,
            );
            return;
          }
        }
        gate.cleared = true;
        sound.play('checkpoint', { rate: 0.92 });
        this.spawnBurst(this.graphToScreenX(gate.x), this.graphToScreenY(0), 0x38e8ff, 14);
      }
    }

    // 4. Check Station Checkpoints
    for (const cp of this.checkpointVisuals) {
      if (!cp.cleared && prevX < cp.currentX && this.coasterX >= cp.currentX) {
        const yAtCp = evaluateVisualY(cp.currentX, this.leadSign, this.roots, this.rideScale);
        if (Math.abs(yAtCp - cp.currentY) <= 0.30) {
          cp.cleared = true;
          cp.sprite.setTint(0x38f29e);
          sound.play('checkpoint');
          this.spawnBurst(
            this.graphToScreenX(cp.currentX),
            this.graphToScreenY(cp.currentY),
            0xffd447,
            18,
          );
        } else {
          this.triggerSafetyRewind(
            `Missed Station Gate at x = ${cp.spec.x}! Adjust your curve or launch timing.`,
          );
          return;
        }
      }
    }

    // 5. Check Right Exit Gate
    if (this.coasterX >= 5.15) {
      const eb = getEndBehavior(this.leadSign, this.roots);
      if (eb.right !== spec.rightEnd) {
        const expected = spec.rightEnd === 'high' ? 'HIGH' : 'LOW';
        this.triggerSafetyRewind(
          `Right exit must finish ${expected}! Check your Leading Sign (+ / −).`,
        );
        return;
      }

      // Check if any checkpoint/pad/gate was somehow skipped
      const missedCp = this.checkpointVisuals.find((c) => !c.cleared);
      if (missedCp) {
        this.triggerSafetyRewind(`Missed a Station Gate! Thread every ring on the blueprint.`);
        return;
      }

      // SUCCESS — LEVEL APPROVED!
      this.triggerLevelApproved();
    }
  }

  private triggerSafetyRewind(reason: string): void {
    this.mode = 'rewinding';
    this.rewindStartX = this.coasterSprite.x;
    this.rewindStartY = this.coasterSprite.y;
    this.rewindProgress = 0;

    // Cheerful puff of smoke & confetti!
    this.spawnBurst(this.coasterSprite.x, this.coasterSprite.y, 0xffffff, 14);
    this.spawnBurst(this.coasterSprite.x, this.coasterSprite.y, 0xff47b6, 10);
    this.spawnBurst(this.coasterSprite.x, this.coasterSprite.y, 0x38e8ff, 10);
    sound.play('rewind');
    this.cameras.main.shake(140, 0.004);
    this.callbacks?.onFeedback(reason, 'warn');
    this.emitState();
  }

  private stepRewind(dt: number): void {
    this.rewindProgress = Math.min(1, this.rewindProgress + dt * 2.8);
    const t = 1 - Math.pow(1 - this.rewindProgress, 3);
    const targetScale = computeVisualScale(this.leadSign, this.roots);
    const startGraphY = evaluateVisualY(-5.35, this.leadSign, this.roots, targetScale);
    const endX = this.graphToScreenX(-5.35);
    const endY = this.graphToScreenY(startGraphY);

    this.coasterSprite.setPosition(
      Phaser.Math.Linear(this.rewindStartX, endX, t),
      Phaser.Math.Linear(this.rewindStartY, endY, t) - Math.sin(t * Math.PI) * 32,
    );
    this.coasterSprite.setRotation(-Math.sin(t * Math.PI) * 0.45);

    if (this.rewindProgress >= 1) {
      this.mode = 'edit';
      this.resetCoasterToStation();
      this.emitState();
    }
  }

  private triggerLevelApproved(): void {
    this.mode = 'approved';
    this.crowdCheerTimer = 3.5;

    const firstClear = !this.clearedLevels.has(this.levelIndex);
    this.clearedLevels.add(this.levelIndex);
    if (this.levelIndex + 1 > this.unlockedLevel && this.levelIndex + 1 < LEVELS.length) {
      this.unlockedLevel = this.levelIndex + 1;
    }
    this.score += firstClear ? 250 : 50;

    // Celebratory confetti bursts
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.44;
    this.spawnBurst(cx - 120, cy, 0xffd447, 22);
    this.spawnBurst(cx + 120, cy, 0x38e8ff, 22);
    this.spawnBurst(cx, cy - 40, 0xff47b6, 22);

    // Crisp APPROVED ink stamp slam!
    const stampWidth = Math.min(this.scale.width * 0.44, 380);
    const targetScale = stampWidth / 512;
    this.approvedStamp
      .setPosition(cx, cy)
      .setVisible(true)
      .setAlpha(0)
      .setScale(targetScale * 2.2)
      .setRotation(-0.08);

    this.tweens.add({
      targets: this.approvedStamp,
      alpha: 1,
      scale: targetScale,
      duration: 210,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.cameras.main.shake(160, 0.006);
      },
    });

    sound.play('approved');
    const eq = formatEquationPlain(this.leadSign, this.roots);
    this.callbacks?.onFeedback(`APPROVED! ${eq} passed every safety check!`, 'ok');
    this.callbacks?.onLevelCleared(this.levelIndex, eq, this.score);
    this.emitState();
  }

  // ---- Layout & Coordinate Conversion ----

  private onResize(gameSize: Phaser.Structs.Size): void {
    if (!this.bgImage || !this.scene.isActive()) return;
    this.layoutViewport(gameSize.width, gameSize.height);
    this.redrawAll();
  }

  private layoutViewport(width: number, height: number): void {
    const safeTop = height < 460 ? 54 : 84;
    const safeBottom = height < 460 ? 64 : 84;
    const sidePad = Math.max(36, Math.min(82, width * 0.06));

    this.metrics = {
      left: sidePad,
      right: width - sidePad,
      top: safeTop,
      bottom: height - safeBottom,
      centerY: safeTop + (height - safeTop - safeBottom) * 0.52,
      width: width - sidePad * 2,
      height: height - safeTop - safeBottom,
      halfY: (height - safeTop - safeBottom) * 0.44,
    };

    // Cover background proportionally
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Scale coaster car cleanly relative to viewport height
    const coasterTargetW = Phaser.Math.Clamp(width * 0.075, 58, 92);
    this.coasterSprite.setScale(coasterTargetW / 512);

    // Crowd silhouettes at bottom-left & bottom-right stations
    const crowdTargetW = Phaser.Math.Clamp(width * 0.14, 96, 170);
    const crowdScale = crowdTargetW / 512;
    this.leftCrowdBaseY = height - safeBottom + 10;
    this.rightCrowdBaseY = height - safeBottom + 10;
    this.leftCrowd
      .setPosition(sidePad + crowdTargetW * 0.45, this.leftCrowdBaseY)
      .setScale(crowdScale);
    this.rightCrowd
      .setPosition(width - sidePad - crowdTargetW * 0.45, this.rightCrowdBaseY)
      .setScale(crowdScale);

    // Update axis tick label positions
    for (let i = 0; i < this.axisLabels.length; i++) {
      const gx = -5 + i;
      this.axisLabels[i].setPosition(this.graphToScreenX(gx), this.metrics.centerY + 10);
    }

    // Reposition level objects & root handles
    this.repositionLevelObjects();
    this.syncRootHandlePositions();
    if (this.mode === 'edit') {
      this.resetCoasterToStation();
    } else if (this.mode === 'approved') {
      const stampWidth = Math.min(width * 0.44, 380);
      this.approvedStamp.setPosition(width * 0.5, height * 0.44).setScale(stampWidth / 512);
    }
  }

  private graphToScreenX(gx: number): number {
    const t = (gx - GRAPH_X_MIN) / (GRAPH_X_MAX - GRAPH_X_MIN);
    return this.metrics.left + t * this.metrics.width;
  }

  private screenToGraphX(sx: number): number {
    const t = (sx - this.metrics.left) / this.metrics.width;
    return GRAPH_X_MIN + t * (GRAPH_X_MAX - GRAPH_X_MIN);
  }

  private graphToScreenY(gy: number): number {
    return this.metrics.centerY - gy * this.metrics.halfY;
  }

  // ---- Level Objects & Root Handles ----

  private clearLevelObjects(): void {
    for (const cp of this.checkpointVisuals) {
      cp.sprite.destroy();
      cp.glow.destroy();
      cp.railLine?.destroy();
    }
    this.checkpointVisuals = [];

    for (const sp of this.safetyPadVisuals) {
      sp.sprite.destroy();
      sp.label.destroy();
    }
    this.safetyPadVisuals = [];

    for (const cg of this.crossGateVisuals) {
      cg.gfx.destroy();
      cg.label.destroy();
    }
    this.crossGateVisuals = [];
  }

  private rebuildLevelObjects(spec: LevelSpec): void {
    this.clearLevelObjects();

    this.leftEndLabel.setVisible(true);
    this.rightEndLabel.setVisible(true);

    // Station Checkpoints
    for (const cp of spec.checkpoints) {
      const railLine = cp.moveAmpY ? this.add.graphics().setDepth(5) : undefined;
      const glow = this.add.circle(0, 0, 26, 0xffd447, 0.16).setDepth(6);
      const sprite = this.add.image(0, 0, 'station_gate').setDepth(7);
      this.checkpointVisuals.push({
        spec: cp,
        sprite,
        glow,
        railLine,
        cleared: false,
        currentX: cp.x,
        currentY: cp.y,
      });
    }

    // Safety Pads on ground y = 0
    for (const sp of spec.safetyPads) {
      const sprite = this.add.image(0, 0, 'safety_pad').setOrigin(0.5, 0.12).setDepth(7);
      const label = this.add
        .text(0, 0, 'BOUNCE (²)', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#ff94d8',
          backgroundColor: 'rgba(30, 8, 44, 0.85)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(13);
      this.safetyPadVisuals.push({
        x: sp.x,
        side: sp.side,
        sprite,
        label,
        cleared: false,
      });
    }

    // Cross Gates on ground y = 0
    for (const cg of spec.crossGates) {
      const gfx = this.add.graphics().setDepth(7);
      const dirArrow = cg.direction === 'down' ? '↘' : cg.direction === 'up' ? '↗' : '✕';
      const label = this.add
        .text(0, 0, `CROSS ${dirArrow} (¹)`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#6bf0ff',
          backgroundColor: 'rgba(7, 28, 56, 0.88)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(13);
      this.crossGateVisuals.push({
        x: cg.x,
        direction: cg.direction,
        gfx,
        label,
        cleared: false,
      });
    }

    this.repositionLevelObjects();
  }

  private repositionLevelObjects(): void {
    const gateSize = Phaser.Math.Clamp(this.metrics.height * 0.16, 48, 76);
    for (const cp of this.checkpointVisuals) {
      cp.sprite.setScale(gateSize / 256);
      cp.glow.setRadius(gateSize * 0.44);
    }

    const padW = Phaser.Math.Clamp(this.metrics.width * 0.088, 62, 96);
    for (const sp of this.safetyPadVisuals) {
      const sx = this.graphToScreenX(sp.x);
      const sy = this.graphToScreenY(0);
      sp.sprite.setPosition(sx, sy).setScale(padW / 512);
      sp.label.setPosition(sx, sy + (padW / 512) * 128 + 18);
    }

    for (const cg of this.crossGateVisuals) {
      const sx = this.graphToScreenX(cg.x);
      const sy = this.graphToScreenY(0);
      cg.gfx.clear();
      cg.gfx.lineStyle(3, 0x38e8ff, 0.9);
      cg.gfx.strokeCircle(sx, sy, 14);
      cg.gfx.lineStyle(2, 0x38e8ff, 0.5);
      cg.gfx.lineBetween(sx, sy - 24, sx, sy + 24);
      cg.label.setPosition(sx, sy - 46);
    }

    this.updateMovingCheckpoints();
  }

  private updateMovingCheckpoints(): void {
    for (const cp of this.checkpointVisuals) {
      const ampY = cp.spec.moveAmpY ?? 0;
      const ampX = cp.spec.moveAmpX ?? 0;
      const spd = cp.spec.moveSpeed ?? 1.5;
      const ph = cp.spec.movePhase ?? 0;
      cp.currentX = cp.spec.x + (ampX ? Math.sin(this.simTime * spd + ph) * ampX : 0);
      cp.currentY = cp.spec.y + (ampY ? Math.sin(this.simTime * spd + ph) * ampY : 0);

      const sx = this.graphToScreenX(cp.currentX);
      const sy = this.graphToScreenY(cp.currentY);
      cp.sprite.setPosition(sx, sy);
      cp.glow.setPosition(sx, sy);

      if (cp.railLine && ampY > 0) {
        cp.railLine.clear();
        const yTop = this.graphToScreenY(cp.spec.y + ampY);
        const yBot = this.graphToScreenY(cp.spec.y - ampY);
        cp.railLine.lineStyle(2, 0xffd447, 0.35);
        cp.railLine.lineBetween(sx, yTop, sx, yBot);
        cp.railLine.fillStyle(0xffd447, 0.65);
        cp.railLine.fillCircle(sx, yTop, 3);
        cp.railLine.fillCircle(sx, yBot, 3);
      }
    }
  }

  private clearRootHandles(): void {
    for (const h of this.rootHandles) {
      h.container.destroy();
    }
    this.rootHandles = [];
  }

  private rebuildRootHandles(): void {
    this.clearRootHandles();
    if (this.mode === 'title') return;

    for (const r of this.roots) {
      const isEven = r.multiplicity === 2;
      const accent = isEven ? 0xff47b6 : 0x38e8ff;
      const container = this.add.container(0, 0).setDepth(16);

      const ring = this.add.circle(0, 0, 17, accent, 0.2).setStrokeStyle(2.5, accent, 1);
      const core = this.add.circle(0, 0, 7, 0xffffff, 1);
      const label = this.add
        .text(0, -28, `x=${r.x}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: 'rgba(7, 18, 42, 0.9)',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5, 1);
      const multBadge = this.add
        .text(0, 22, isEven ? '² BOUNCE' : '¹ CROSS', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: isEven ? '#ff94d8' : '#7ef0ff',
          backgroundColor: 'rgba(7, 18, 42, 0.92)',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5, 0);

      container.add([ring, core, label, multBadge]);
      // Generous 48x48 interactive hit area for effortless touch dragging
      container.setInteractive(new Phaser.Geom.Circle(0, 0, 26), Phaser.Geom.Circle.Contains);
      if (container.input) {
        container.input.cursor = 'grab';
      }

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.mode === 'approved') return;
        this.draggingRootId = r.id;
        this.dragStartClientX = pointer.x;
        this.dragMoved = false;
        sound.unlockAndStartBgm();
      });

      this.rootHandles.push({
        rootId: r.id,
        container,
        ring,
        core,
        label,
        multBadge,
      });
    }

    this.syncRootHandlePositions();
  }

  private syncRootHandlePositions(): void {
    const sy = this.metrics.centerY;
    // Offset vertically slightly if two roots share the exact same x
    const seen = new Map<number, number>();
    for (const h of this.rootHandles) {
      const r = this.roots.find((item) => item.id === h.rootId);
      if (!r) continue;
      const count = seen.get(r.x) ?? 0;
      seen.set(r.x, count + 1);
      h.container.setPosition(this.graphToScreenX(r.x), sy - count * 22);
      h.label.setText(`x=${r.x}`);
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.draggingRootId === null || !pointer.isDown) return;
    if (Math.abs(pointer.x - this.dragStartClientX) > 6) {
      this.dragMoved = true;
    }
    const rawX = this.screenToGraphX(pointer.x);
    const snapped = Math.max(ROOT_X_MIN, Math.min(ROOT_X_MAX, Math.round(rawX)));
    const r = this.roots.find((item) => item.id === this.draggingRootId);
    if (r && r.x !== snapped) {
      r.x = snapped;
      sound.play('snap');
      this.syncRootHandlePositions();
      if (this.mode === 'edit') {
        this.resetCoasterToStation();
      }
      this.redrawAll();
      this.emitState();
    }
  }

  private onPointerUp(): void {
    if (this.draggingRootId === null) return;
    const id = this.draggingRootId;
    const moved = this.dragMoved;
    this.draggingRootId = null;
    if (!moved) {
      // Tap without dragging toggles multiplicity (Odd Cross <-> Even Bounce)
      this.toggleRootMultiplicity(id);
    }
  }

  // ---- Drawing Blueprint Grid, End Gates, Neon Track & Sparks ----

  private redrawAll(): void {
    this.drawBlueprintGrid();
    this.drawEndStations();
    this.drawTrack();
  }

  private drawBlueprintGrid(): void {
    const g = this.gridGfx;
    g.clear();
    const { left, right, top, bottom, centerY } = this.metrics;

    // Subtle dark blueprint drafting veil so neon rails pop with high contrast
    g.fillStyle(0x06112a, 0.42);
    g.fillRect(left - 16, top - 10, right - left + 32, bottom - top + 20);

    // Underground shaded zone below y = 0 (makes crossing underground unmistakable!)
    g.fillStyle(0x160a2e, 0.34);
    g.fillRect(left, centerY, right - left, bottom - centerY);

    // Subtle underground diagonal blueprint hatching
    g.lineStyle(1, 0xff47b6, 0.08);
    for (let x = left; x < right + (bottom - centerY); x += 28) {
      const x1 = Math.max(left, x - (bottom - centerY));
      const y1 = centerY + Math.max(0, left - (x - (bottom - centerY)));
      const x2 = Math.min(right, x);
      const y2 = centerY + (x2 - x1);
      if (x2 > x1 && y2 <= bottom + 2) {
        g.lineBetween(x1, y1, x2, Math.min(bottom, y2));
      }
    }

    // Vertical integer gridlines (-5 to +5)
    for (let gx = -5; gx <= 5; gx++) {
      const sx = this.graphToScreenX(gx);
      const isAxis = gx === 0;
      g.lineStyle(isAxis ? 1.5 : 1, isAxis ? 0x56c8ff : 0x3898d8, isAxis ? 0.36 : 0.16);
      g.lineBetween(sx, top, sx, bottom);
      // Crisp ground tick mark
      g.lineStyle(2, isAxis ? 0xffd447 : 0x56c8ff, 0.7);
      g.lineBetween(sx, centerY - 6, sx, centerY + 6);
    }

    // Horizontal reference lines
    for (const gy of [-0.6, -0.3, 0.3, 0.6]) {
      const sy = this.graphToScreenY(gy);
      g.lineStyle(1, 0x3898d8, 0.14);
      g.lineBetween(left, sy, right, sy);
    }

    // Prominent Ground Line (y = 0)
    g.lineStyle(6, 0x38e8ff, 0.16);
    g.lineBetween(left, centerY, right, centerY);
    g.lineStyle(2.5, 0x62eeff, 0.9);
    g.lineBetween(left, centerY, right, centerY);

    // Outer blueprint drafting frame
    g.lineStyle(1.5, 0x38e8ff, 0.35);
    g.strokeRect(left, top, right - left, bottom - top);
  }

  private drawEndStations(): void {
    this.leftStationGfx.clear();
    this.rightStationGfx.clear();

    if (this.mode === 'title') return;

    const spec = LEVELS[this.levelIndex];
    const eb = getEndBehavior(this.leadSign, this.roots);
    const leftMatch = eb.left === spec.leftEnd;
    const rightMatch = eb.right === spec.rightEnd;

    const drawGate = (
      gfx: Phaser.GameObjects.Graphics,
      label: Phaser.GameObjects.Text,
      isLeft: boolean,
      target: 'high' | 'low',
      matched: boolean,
    ) => {
      const gx = isLeft ? -5.35 : 5.35;
      const gy = target === 'high' ? 0.72 : -0.72;
      const sx = this.graphToScreenX(gx);
      const sy = this.graphToScreenY(gy);
      const color = matched ? 0x38f29e : 0xff5c6c;

      // Glowing target zone bracket
      gfx.fillStyle(color, 0.16);
      gfx.fillRoundedRect(sx - 18, sy - 34, 36, 68, 8);
      gfx.lineStyle(2.5, color, 0.95);
      gfx.strokeRoundedRect(sx - 18, sy - 34, 36, 68, 8);

      // Direction arrow text
      const arrow = isLeft ? (target === 'high' ? '↖' : '↙') : (target === 'high' ? '↗' : '↘');
      const role = isLeft ? 'ENTRY' : 'EXIT';
      const status = matched ? '✓' : '!';
      label
        .setText(`${arrow} ${role} ${target.toUpperCase()} ${status}`)
        .setColor(matched ? '#5fffa8' : '#ff8a96')
        .setPosition(isLeft ? this.metrics.left + 8 : this.metrics.right - 8, sy - 46);
    };

    drawGate(this.leftStationGfx, this.leftEndLabel, true, spec.leftEnd, leftMatch);
    drawGate(this.rightStationGfx, this.rightEndLabel, false, spec.rightEnd, rightMatch);
  }

  private drawTrack(): void {
    const g = this.trackGfx;
    g.clear();

    const scale = this.mode === 'riding' ? this.rideScale : computeVisualScale(this.leadSign, this.roots);
    const steps = 140;
    const pts: Array<{ x: number; y: number; gy: number }> = [];

    for (let i = 0; i <= steps; i++) {
      const gx = GRAPH_X_MIN + (i / steps) * (GRAPH_X_MAX - GRAPH_X_MIN);
      const gy = evaluateVisualY(gx, this.leadSign, this.roots, scale);
      pts.push({
        x: this.graphToScreenX(gx),
        y: this.graphToScreenY(gy),
        gy,
      });
    }

    // Structural blueprint support struts every 8 samples
    g.lineStyle(1.5, 0x38e8ff, 0.18);
    for (let i = 4; i < pts.length; i += 8) {
      const p = pts[i];
      if (Math.abs(p.y - this.metrics.centerY) > 12) {
        g.lineBetween(p.x, p.y, p.x, this.metrics.centerY);
      }
    }

    // Outer neon bloom glow
    const railColor = this.leadSign > 0 ? 0x38e8ff : 0xff47b6;
    g.lineStyle(11, railColor, 0.2);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.strokePath();

    // Mid neon rail
    g.lineStyle(5, railColor, 0.85);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.strokePath();

    // Crisp bright white-gold inner core
    g.lineStyle(2, 0xffffff, 0.95);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.strokePath();

    // Animated glowing energy pulse beads traveling along the track
    const pulseOffset = (this.simTime * 0.35) % 1;
    for (let k = 0; k < 4; k++) {
      const idx = Math.floor(((pulseOffset + k * 0.25) % 1) * (pts.length - 1));
      const p = pts[idx];
      g.fillStyle(0xffd447, 0.9);
      g.fillCircle(p.x, p.y, 3.5);
    }
  }

  private resetCoasterToStation(): void {
    this.coasterX = -5.35;
    this.rideScale = computeVisualScale(this.leadSign, this.roots);
    this.positionCoasterOnCurve(this.coasterX, this.rideScale);
  }

  private positionCoasterOnCurve(gx: number, scale: number): void {
    const gy = evaluateVisualY(gx, this.leadSign, this.roots, scale);
    const sx = this.graphToScreenX(gx);
    const sy = this.graphToScreenY(gy);

    // Compute screen-space tangent angle cleanly
    const eps = 0.04;
    const sx2 = this.graphToScreenX(gx + eps);
    const sy2 = this.graphToScreenY(evaluateVisualY(gx + eps, this.leadSign, this.roots, scale));
    this.coasterAngle = Math.atan2(sy2 - sy, sx2 - sx);
    this.coasterY = gy;

    this.coasterSprite.setPosition(sx, sy);
    this.coasterSprite.setRotation(this.coasterAngle);
  }

  // ---- Spark & Confetti Particles ----

  private emitRideSparks(dt: number): void {
    this.sparkAccum += dt;
    if (this.sparkAccum < 0.025) return;
    this.sparkAccum = 0;
    const colors = [0xffd447, 0x38e8ff, 0xff47b6];
    this.sparks.push({
      x: this.coasterSprite.x - Math.cos(this.coasterAngle) * 14,
      y: this.coasterSprite.y - Math.sin(this.coasterAngle) * 14,
      vx: -Math.cos(this.coasterAngle) * 60 + (Math.random() - 0.5) * 45,
      vy: -Math.sin(this.coasterAngle) * 60 + (Math.random() - 0.5) * 45,
      life: 0.36,
      maxLife: 0.36,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 2.5 + Math.random() * 2.5,
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 170;
      const maxLife = 0.45 + Math.random() * 0.35;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: maxLife,
        maxLife,
        color,
        size: 3 + Math.random() * 3.5,
      });
    }
  }

  private stepSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
    }
  }

  private drawParticles(): void {
    const g = this.fxGfx;
    g.clear();
    for (let i = 0; i < this.sparks.length; i++) {
      const p = this.sparks[i];
      const alpha = Math.max(0, p.life / p.maxLife);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
    }
  }

  private emitState(): void {
    this.callbacks?.onStateChanged(this.getSnapshot());
  }
}
