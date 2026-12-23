import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import type {
  GameScreen,
  GameStateSnapshot,
  QuadraticProblem,
  RootClassification,
  RoundPhase,
  RoundResult,
} from '../types';
import { buildDiagnosticTip, generateProblem } from '../math/equations';
import type { HarborAudio } from '../audio/sfx';

export interface HarborEvents {
  stateChanged: (snapshot: GameStateSnapshot) => void;
  roundResolved: (result: RoundResult) => void;
  gameOver: (snapshot: GameStateSnapshot) => void;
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
  gravity: number;
}

interface BuoyVisual {
  xVal: number;
  sprite: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  baseY: number;
}

interface LayoutMetrics {
  width: number;
  height: number;
  horizonY: number;
  axisLeft: number;
  axisRight: number;
  pxPerX: number;
  plotTop: number;
  plotBottom: number;
  compact: boolean;
}

const MIN_X = -10;
const MAX_X = 10;
const MAX_LIVES = 3;

export class HarborScene extends Phaser.Scene {
  public readonly bus = new EventEmitter<HarborEvents>();
  private audio!: HarborAudio;

  // Game state
  private screen: GameScreen = 'title';
  private phase: RoundPhase = 'aiming';
  private score = 0;
  private highScore = 0;
  private streak = 0;
  private bestStreak = 0;
  private lives = MAX_LIVES;
  private wave = 1;
  private roundsAttempted = 0;
  private roundsHit = 0;
  private roundIndex = 0;

  private currentProblem: QuadraticProblem | null = null;
  private selectedClass: RootClassification | null = null;
  private placedRoots: number[] = [];
  private deltaInput = '';
  private cursorX = 0;
  private hoverX: number | null = null;

  private fuseDuration = 40;
  private fuseRemaining = 40;
  private fuseSizzleTimer = 0;
  private resolveAutoTimer = 0;
  private paused = false;

  // Launch animation state
  private launchProgress = 0;
  private launchDuration = 1.15;
  private launchPoints: { x: number; y: number; sx: number; sy: number }[] = [];
  private triggeredRootIndices = new Set<number>();
  private skyburstTriggered = false;
  private pendingTimedOut = false;

  // Scene objects
  private bgImage!: Phaser.GameObjects.Image;
  private pierImage!: Phaser.GameObjects.Image;
  private officerImage!: Phaser.GameObjects.Image;
  private officerBaseY = 0;

  private ambientGfx!: Phaser.GameObjects.Graphics;
  private axisGfx!: Phaser.GameObjects.Graphics;
  private previewGfx!: Phaser.GameObjects.Graphics;
  private flareGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;

  private axisLabels: Phaser.GameObjects.Text[] = [];
  private buoyVisuals: BuoyVisual[] = [];
  private trueRootMarkers: Phaser.GameObjects.Graphics[] = [];
  private floatingTexts: { text: Phaser.GameObjects.Text; vy: number; life: number }[] = [];

  private sparks: SparkParticle[] = [];
  private ambientFireworkTimer = 1.2;
  private elapsed = 0;
  private layout!: LayoutMetrics;

  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'HarborScene' });
  }

  public bindAudio(audio: HarborAudio): void {
    this.audio = audio;
  }

  public setInitialRecords(highScore: number, bestStreak: number): void {
    this.highScore = highScore;
    this.bestStreak = bestStreak;
    this.emitState();
  }

  public preload(): void {
    this.load.image('harbor_sky', 'assets/backgrounds/harbor_sky.png');
    this.load.image('pier', 'assets/sprites/pier.png');
    this.load.image('officer', 'assets/sprites/officer.png');
    this.load.spritesheet('buoy_states', 'assets/sprites/buoy_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    // Reset per-run state cleanly on scene restart
    this.sparks = [];
    this.buoyVisuals = [];
    this.axisLabels = [];
    this.trueRootMarkers = [];
    this.floatingTexts = [];
    this.triggeredRootIndices.clear();
    this.cursorX = 0;
    this.hoverX = null;

    this.bgImage = this.add.image(0, 0, 'harbor_sky').setOrigin(0.5, 0.665).setDepth(0);
    this.ambientGfx = this.add.graphics().setDepth(2);
    this.pierImage = this.add.image(0, 0, 'pier').setOrigin(0.15, 0.72).setDepth(4);
    this.officerImage = this.add.image(0, 0, 'officer').setOrigin(0.5, 0.94).setDepth(5);

    this.axisGfx = this.add.graphics().setDepth(6);
    this.previewGfx = this.add.graphics().setDepth(7);
    this.flareGfx = this.add.graphics().setDepth(10);
    this.particleGfx = this.add.graphics().setDepth(12);

    // Create integer coordinate labels (-10..+10)
    for (let x = MIN_X; x <= MAX_X; x++) {
      const isMajor = x % 5 === 0;
      const lbl = this.add
        .text(0, 0, `${x}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: isMajor ? '13px' : '11px',
          fontStyle: isMajor ? 'bold' : 'normal',
          color: isMajor ? '#ffda85' : '#b7d4f5',
          stroke: '#090e24',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(8);
      this.axisLabels.push(lbl);
    }

    this.computeLayout(this.scale.width, this.scale.height);
    this.applyLayout();

    // Pointer input on water horizon for tapping/clicking coordinate markers
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.phase !== 'aiming') {
        this.hoverX = null;
        return;
      }
      this.hoverX = this.pointerToIntX(pointer.x, pointer.y);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.phase !== 'aiming') return;
      const xVal = this.pointerToIntX(pointer.x, pointer.y);
      if (xVal !== null) {
        this.cursorX = xVal;
        this.toggleRoot(xVal);
      }
    });

    this.onResizeBound = () => {
      this.computeLayout(this.scale.width, this.scale.height);
      this.applyLayout();
      this.rebuildBuoyPositions();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.emitState();
  }

  private computeLayout(width: number, height: number): void {
    const compact = height <= 460;
    // Keep horizon and axis labels cleanly above the bottom Telemetry Clipboard
    const clipboardReserve = compact ? 182 : 188;
    const topReserve = compact ? 50 : 74;
    const usableH = Math.max(120, height - topReserve - clipboardReserve);
    const horizonY = Math.round(topReserve + usableH * (compact ? 0.72 : 0.68));
    const axisLeft = Math.round(Math.max(width * 0.2, compact ? 125 : 180));
    const axisRight = Math.round(width - (compact ? 20 : 34));
    const pxPerX = Math.max(12, (axisRight - axisLeft) / (MAX_X - MIN_X));

    this.layout = {
      width,
      height,
      horizonY,
      axisLeft,
      axisRight,
      pxPerX,
      plotTop: topReserve + 8,
      plotBottom: height - clipboardReserve - 8,
      compact,
    };
  }

  private applyLayout(): void {
    const { width, height, horizonY, axisLeft, axisRight, compact } = this.layout;

    // Cover-scale twilight harbor sky aligned to horizonY, filling both sky and water edges
    const bgScale = Math.max(
      width / 2048,
      height / 1024,
      (horizonY / 0.665) / 1024,
      ((height - horizonY) / 0.335) / 1024
    );
    this.bgImage.setPosition(width * 0.5, horizonY).setScale(bgScale);

    // Position pier on left side at water level
    const pierScale = Math.min(compact ? 0.34 : 0.52, (axisLeft * 1.12) / 420);
    const pierX = Math.max(20, axisLeft * 0.12);
    const pierY = horizonY + (compact ? 14 : 22);
    this.pierImage.setPosition(pierX, pierY).setScale(pierScale);

    // Position pyrotechnics officer standing on the pier deck
    const officerScale = pierScale * 0.92;
    this.officerBaseY = pierY - 30 * pierScale;
    this.officerImage
      .setPosition(pierX + 100 * pierScale, this.officerBaseY)
      .setScale(officerScale);

    // Position integer coordinate labels
    for (let i = 0; i < this.axisLabels.length; i++) {
      const xVal = MIN_X + i;
      const sx = this.xToScreen(xVal);
      const isMajor = xVal % 5 === 0;
      const showLabel = !compact || isMajor || xVal % 2 === 0;
      this.axisLabels[i]
        .setPosition(sx, horizonY + (isMajor ? 14 : 11))
        .setVisible(showLabel);
    }

    // Keep axisRight referenced cleanly
    void axisRight;
  }

  private xToScreen(xVal: number): number {
    return this.layout.axisLeft + (xVal - MIN_X) * this.layout.pxPerX;
  }

  private yScaleForProblem(p: QuadraticProblem | null): number {
    const skySpace = Math.max(60, this.layout.horizonY - this.layout.plotTop);
    const waterSpace = Math.max(36, this.layout.plotBottom - this.layout.horizonY);
    if (!p) return skySpace / 14;
    const peak = Math.max(10, Math.abs(p.vertexY) * 1.25);
    const avail = p.vertexY >= 0 ? skySpace : waterSpace;
    return Math.min(skySpace / 10, Math.max(4, avail / peak));
  }

  private yToScreen(yVal: number, p: QuadraticProblem | null): number {
    return this.layout.horizonY - yVal * this.yScaleForProblem(p);
  }

  private pointerToIntX(px: number, py: number): number | null {
    const { horizonY, axisLeft, axisRight, pxPerX, plotTop, plotBottom } = this.layout;
    // Allow tapping anywhere in the harbor plot zone (generous vertical band around horizon)
    if (py < plotTop || py > plotBottom + 18) return null;
    if (px < axisLeft - pxPerX * 0.6 || px > axisRight + pxPerX * 0.6) return null;
    const raw = MIN_X + (px - axisLeft) / pxPerX;
    const clamped = Math.max(MIN_X, Math.min(MAX_X, Math.round(raw)));
    // Only require reasonable proximity if clicking very high in the sky
    if (Math.abs(py - horizonY) > Math.max(160, this.layout.height * 0.35)) return null;
    return clamped;
  }

  // ---------- PUBLIC GAME ACTIONS ----------

  public startGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('ui_click');
    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.lives = MAX_LIVES;
    this.wave = 1;
    this.roundsAttempted = 0;
    this.roundsHit = 0;
    this.roundIndex = 0;
    this.paused = false;
    this.loadNextProblem(false);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public selectClassification(cls: RootClassification): void {
    if (this.screen !== 'playing' || this.phase !== 'aiming') return;
    this.audio?.play('ui_click');
    this.selectedClass = cls;

    // Trim placed buoys if switching to a smaller root count
    const maxBuoys = cls === 'two' ? 2 : cls === 'one' ? 1 : 0;
    if (this.placedRoots.length > maxBuoys) {
      this.placedRoots = this.placedRoots.slice(0, maxBuoys);
      this.syncBuoySprites();
    }
    this.emitState();
  }

  public setDeltaInput(val: string): void {
    if (this.screen !== 'playing' || this.phase !== 'aiming') return;
    this.deltaInput = val;
    this.emitState();
  }

  public toggleRoot(xVal: number): void {
    if (this.screen !== 'playing' || this.phase !== 'aiming') return;
    const clamped = Math.max(MIN_X, Math.min(MAX_X, Math.round(xVal)));

    // If player taps a water marker before clicking a classification button, auto-select 'two'
    if (!this.selectedClass) {
      this.selectedClass = 'two';
    }
    if (this.selectedClass === 'zero') {
      // Switch to 1 root if they deliberately tap a water marker
      this.selectedClass = 'one';
    }

    const maxBuoys = this.selectedClass === 'two' ? 2 : 1;
    const existingIdx = this.placedRoots.indexOf(clamped);
    if (existingIdx >= 0) {
      this.placedRoots.splice(existingIdx, 1);
    } else {
      if (this.placedRoots.length >= maxBuoys) {
        this.placedRoots.shift();
      }
      this.placedRoots.push(clamped);
      this.placedRoots.sort((a, b) => a - b);
    }

    this.audio?.play('buoy_place', { rate: 0.95 + (clamped + 10) * 0.01 });
    this.syncBuoySprites();
    this.emitState();
  }

  public clearBuoys(): void {
    if (this.screen !== 'playing' || this.phase !== 'aiming') return;
    this.placedRoots = [];
    this.audio?.play('ui_click', { rate: 0.85 });
    this.syncBuoySprites();
    this.emitState();
  }

  public moveCursor(delta: number): void {
    if (this.screen !== 'playing' || this.phase !== 'aiming') return;
    this.cursorX = Math.max(MIN_X, Math.min(MAX_X, this.cursorX + delta));
    this.hoverX = this.cursorX;
    this.audio?.play('ui_click', { volume: 0.35, rate: 1.1 });
    this.emitState();
  }

  public canLaunch(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'aiming' || !this.selectedClass) return false;
    if (this.selectedClass === 'zero') return true;
    if (this.selectedClass === 'one') return this.placedRoots.length === 1;
    return this.placedRoots.length === 2;
  }

  public launch(timedOut = false): void {
    if (this.screen !== 'playing' || this.phase !== 'aiming' || !this.currentProblem) return;
    if (!timedOut && !this.canLaunch()) return;

    this.phase = 'launching';
    this.pendingTimedOut = timedOut;
    this.launchProgress = 0;
    this.triggeredRootIndices.clear();
    this.skyburstTriggered = false;
    this.hoverX = null;

    // Precompute actual trajectory points for y = ax^2 + bx + c
    const p = this.currentProblem;
    this.launchPoints = [];
    const steps = 90;
    const startX = MIN_X - 0.5;
    const endX = MAX_X + 0.5;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = startX + (endX - startX) * t;
      const y = p.a * x * x + p.b * x + p.c;
      this.launchPoints.push({
        x,
        y,
        sx: this.xToScreen(x),
        sy: this.yToScreen(y, p),
      });
    }

    this.audio?.play('flare_launch');
    // Officer recoil bounce
    this.tweens.add({
      targets: this.officerImage,
      y: this.officerBaseY - 10,
      duration: 120,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    this.emitState();
  }

  public quickReload(): void {
    if (this.screen !== 'playing') return;
    this.audio?.play('reload_click');
    // If reloading mid-aiming, reset streak gently; if after round resolved, advance cleanly
    const wasAiming = this.phase === 'aiming';
    if (wasAiming) {
      this.streak = 0;
    }
    this.loadNextProblem(true);
  }

  private loadNextProblem(isReload: boolean): void {
    if (!isReload && this.roundIndex > 0 && this.roundIndex % 5 === 0) {
      this.wave++;
    }
    this.currentProblem = generateProblem(this.wave, this.roundIndex);
    this.roundIndex++;

    this.phase = 'aiming';
    this.selectedClass = null;
    this.placedRoots = [];
    this.deltaInput = '';
    this.hoverX = null;
    this.launchPoints = [];
    this.resolveAutoTimer = 0;

    // Fuse duration tightens gently across waves
    this.fuseDuration = Math.max(24, 42 - (this.wave - 1) * 4);
    this.fuseRemaining = this.fuseDuration;

    this.clearTrueRootMarkers();
    this.syncBuoySprites();
    this.emitState();
  }

  private syncBuoySprites(): void {
    for (const bv of this.buoyVisuals) {
      bv.sprite.destroy();
      bv.label.destroy();
    }
    this.buoyVisuals = [];

    const buoyScale = this.layout.compact ? 0.12 : 0.16;
    for (const xVal of this.placedRoots) {
      const sx = this.xToScreen(xVal);
      const baseY = this.layout.horizonY + 4;
      const sprite = this.add
        .sprite(sx, baseY, 'buoy_states', 1)
        .setOrigin(0.5, 0.88)
        .setScale(buoyScale)
        .setDepth(9);
      const label = this.add
        .text(sx, baseY - 46 * (buoyScale / 0.16), `x=${xVal}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#4ae8ff',
          backgroundColor: 'rgba(9,14,36,0.82)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(11);
      this.buoyVisuals.push({ xVal, sprite, label, baseY });
    }
  }

  private rebuildBuoyPositions(): void {
    const buoyScale = this.layout.compact ? 0.12 : 0.16;
    for (const bv of this.buoyVisuals) {
      const sx = this.xToScreen(bv.xVal);
      bv.baseY = this.layout.horizonY + 4;
      bv.sprite.setPosition(sx, bv.baseY).setScale(buoyScale);
      bv.label.setPosition(sx, bv.baseY - 46 * (buoyScale / 0.16));
    }
  }

  private clearTrueRootMarkers(): void {
    for (const g of this.trueRootMarkers) g.destroy();
    this.trueRootMarkers = [];
  }

  // ---------- UPDATE & DETERMINISTIC SIM ----------

  public override update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Gentle officer breathing on the pier
    if (this.officerImage) {
      this.officerImage.setScale(
        this.officerImage.scaleX,
        this.officerImage.scaleX * (1 + Math.sin(this.elapsed * 2.4) * 0.012)
      );
    }

    // Bob placed buoys on the twilight water
    for (let i = 0; i < this.buoyVisuals.length; i++) {
      const bv = this.buoyVisuals[i];
      const bob = Math.sin(this.elapsed * 2.8 + i * 1.4) * 3.5;
      const sway = Math.sin(this.elapsed * 1.7 + i) * 0.05;
      bv.sprite.setY(bv.baseY + bob);
      bv.sprite.setRotation(sway);
    }

    // Ambient distant fireworks on Title screen
    if (this.screen === 'title') {
      this.ambientFireworkTimer -= dt;
      if (this.ambientFireworkTimer <= 0) {
        this.ambientFireworkTimer = 1.6 + Math.random() * 1.4;
        const fx = this.layout.width * (0.28 + Math.random() * 0.56);
        const fy = this.layout.horizonY * (0.22 + Math.random() * 0.45);
        this.spawnFireworkBurst(fx, fy, 26);
      }
    }

    // Gameplay timers
    if (this.screen === 'playing') {
      if (this.phase === 'aiming') {
        this.fuseRemaining = Math.max(0, this.fuseRemaining - dt);
        if (this.fuseRemaining <= 8 && this.fuseRemaining > 0) {
          this.fuseSizzleTimer -= dt;
          if (this.fuseSizzleTimer <= 0) {
            this.fuseSizzleTimer = 1.1;
            this.audio?.play('fuse_sizzle', { volume: 0.4 });
          }
        }
        if (this.fuseRemaining <= 0) {
          this.launch(true);
        }
      } else if (this.phase === 'launching') {
        this.updateLaunchAnimation(dt);
      } else if (this.phase === 'resolved') {
        this.resolveAutoTimer -= dt;
        if (this.resolveAutoTimer <= 0) {
          if (this.lives <= 0) {
            this.triggerGameOver();
          } else {
            this.loadNextProblem(false);
          }
        }
      }
    }

    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
    this.renderHarborVisuals();
  }

  private updateLaunchAnimation(dt: number): void {
    const p = this.currentProblem;
    if (!p) return;

    this.launchProgress = Math.min(1, this.launchProgress + dt / this.launchDuration);
    const idx = Math.min(
      this.launchPoints.length - 1,
      Math.floor(this.launchProgress * (this.launchPoints.length - 1))
    );
    const pt = this.launchPoints[idx];

    // Emit incandescent flare sparks along visible arc
    if (pt && pt.sy > -40 && pt.sy < this.layout.height + 40) {
      for (let i = 0; i < 2; i++) {
        this.sparks.push({
          x: pt.sx + (Math.random() - 0.5) * 4,
          y: pt.sy + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 45,
          vy: (Math.random() - 0.5) * 45 - 12,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color: Math.random() < 0.5 ? 0xffd166 : 0xff7b54,
          size: 2.5 + Math.random() * 2,
          gravity: 55,
        });
      }
    }

    // Check root crossing events as flare passes each true root
    for (let i = 0; i < p.roots.length; i++) {
      if (!this.triggeredRootIndices.has(i) && pt && pt.x >= p.roots[i]) {
        this.triggeredRootIndices.add(i);
        const rx = this.xToScreen(p.roots[i]);
        const ry = this.layout.horizonY;
        const matchedBuoy = this.buoyVisuals.find((b) => b.xVal === p.roots[i]);
        if (matchedBuoy && this.selectedClass === p.classification) {
          matchedBuoy.sprite.setFrame(2); // Golden lit celebratory buoy!
          this.spawnFireworkBurst(rx, ry - 48, 36);
          this.audio?.play('firework_burst');
        } else {
          this.spawnWaterSplash(rx, ry);
          this.audio?.play('water_splash');
        }
      }
    }

    // Check safe skyburst for 0 real roots
    if (
      p.classification === 'zero' &&
      !this.skyburstTriggered &&
      pt &&
      pt.x >= p.vertexX
    ) {
      this.skyburstTriggered = true;
      const vx = this.xToScreen(p.vertexX);
      const vy = Phaser.Math.Clamp(
        this.yToScreen(p.vertexY, p),
        this.layout.plotTop + 20,
        this.layout.plotBottom - 20
      );
      if (this.selectedClass === 'zero') {
        this.spawnFireworkBurst(vx, vy, 44);
        this.audio?.play('firework_burst');
      } else {
        this.audio?.play('wrong_buzz');
      }
    }

    if (this.launchProgress >= 1) {
      this.resolveRound();
    }
  }

  private resolveRound(): void {
    const p = this.currentProblem;
    if (!p) return;

    this.phase = 'resolved';
    this.roundsAttempted++;

    const classificationCorrect = this.selectedClass === p.classification;
    const sortedPlayer = [...this.placedRoots].sort((a, b) => a - b);
    const rootsCorrect =
      sortedPlayer.length === p.roots.length &&
      sortedPlayer.every((v, i) => v === p.roots[i]);

    const hit = classificationCorrect && rootsCorrect && !this.pendingTimedOut;

    const parsedDelta = Number(this.deltaInput.trim());
    const deltaBonus =
      this.deltaInput.trim() !== '' &&
      Number.isFinite(parsedDelta) &&
      parsedDelta === p.discriminant;

    let pointsEarned = 0;
    if (hit) {
      this.roundsHit++;
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;

      const timeBonus = Math.round((this.fuseRemaining / this.fuseDuration) * 80);
      const streakMult = 1 + Math.min(this.streak - 1, 5) * 0.25;
      pointsEarned = Math.round((150 + timeBonus + (deltaBonus ? 50 : 0)) * streakMult);
      this.score += pointsEarned;
      if (this.score > this.highScore) this.highScore = this.score;

      this.audio?.play('streak_chime');
      this.spawnFloatingText(
        this.layout.width * 0.56,
        this.layout.horizonY - 84,
        `+${pointsEarned}${this.streak > 1 ? ` · STREAK x${this.streak}` : ''}`,
        '#4ade80'
      );
      this.resolveAutoTimer = 2.3;
    } else {
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.audio?.play('wrong_buzz');
      this.cameras.main.shake(180, 0.004);
      this.highlightTrueRoots(p);
      this.resolveAutoTimer = 3.2;
    }

    const result: RoundResult = {
      hit,
      classificationCorrect,
      rootsCorrect,
      deltaBonus,
      pointsEarned,
      timedOut: this.pendingTimedOut,
      problem: p,
      playerClass: this.selectedClass,
      playerRoots: sortedPlayer,
      diagnosticTip: hit
        ? deltaBonus
          ? `Exact discriminant Δ = ${p.discriminant} (+50 Precision Bonus)!`
          : 'Bullseye trajectory locked!'
        : buildDiagnosticTip(p, this.selectedClass, sortedPlayer, this.pendingTimedOut),
    };

    this.bus.emit('roundResolved', result);
    this.emitState();
  }

  private highlightTrueRoots(p: QuadraticProblem): void {
    this.clearTrueRootMarkers();
    for (const r of p.roots) {
      const g = this.add.graphics().setDepth(11);
      const sx = this.xToScreen(r);
      const sy = this.layout.horizonY;
      g.lineStyle(3, 0xffba49, 0.95);
      g.strokeCircle(sx, sy, 12);
      g.fillStyle(0xffba49, 0.45);
      g.fillCircle(sx, sy, 6);
      this.trueRootMarkers.push(g);
    }
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.emitState();
    this.bus.emit('gameOver', this.getStateSnapshot());
  }

  // ---------- VFX HELPERS ----------

  private spawnFireworkBurst(x: number, y: number, count: number): void {
    const palette = [0x4ae8ff, 0xffba49, 0xff6b6b, 0x4ade80, 0xf9a8d4, 0xfff3b0];
    const mainColor = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 60 + Math.random() * 145;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
        color: i % 3 === 0 ? 0xffffff : mainColor,
        size: 2.5 + Math.random() * 2.5,
        gravity: 95,
      });
    }
  }

  private spawnWaterSplash(x: number, y: number): void {
    for (let i = 0; i < 20; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 55 + Math.random() * 110;
      this.sparks.push({
        x: x + (Math.random() - 0.5) * 10,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color: i % 2 === 0 ? 0x93c5fd : 0xe0f2fe,
        size: 2.5 + Math.random() * 2.5,
        gravity: 240,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color,
        stroke: '#090e24',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(15);
    this.floatingTexts.push({ text: txt, vy: -36, life: 1.6 });
  }

  private updateParticles(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy += s.gravity * dt;
      s.vx *= 0.985;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.min(1, ft.life * 1.2));
      if (ft.life <= 0) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  // ---------- RENDERING ----------

  private renderHarborVisuals(): void {
    const { width, horizonY, axisLeft, axisRight, pxPerX } = this.layout;

    // 1. Ambient water shimmer + tidal current ripples
    this.ambientGfx.clear();
    const drift = this.currentProblem?.tidalDrift ?? 0.3;
    for (let i = 0; i < 14; i++) {
      const rx =
        ((i * 173 + this.elapsed * (18 + drift * 22)) % (width + 120)) - 60;
      const ry = horizonY + 22 + (i % 5) * 18;
      const rw = 26 + (i % 3) * 18;
      const alpha = 0.08 + 0.06 * Math.sin(this.elapsed * 2 + i);
      this.ambientGfx.fillStyle(i % 2 === 0 ? 0xffba49 : 0x4ae8ff, alpha);
      this.ambientGfx.fillRoundedRect(rx, ry, rw, 2.5, 2);
    }

    // 2. Crisp Coordinate Horizon Axis (y = 0)
    this.axisGfx.clear();
    // Glowing horizon baseline
    this.axisGfx.lineStyle(4, 0x4ae8ff, 0.22);
    this.axisGfx.lineBetween(axisLeft - 14, horizonY, axisRight + 14, horizonY);
    this.axisGfx.lineStyle(2, 0x7dd3fc, 0.85);
    this.axisGfx.lineBetween(axisLeft - 12, horizonY, axisRight + 12, horizonY);

    // Subtle vertical y-axis guide at x = 0
    const zeroX = this.xToScreen(0);
    this.axisGfx.lineStyle(1, 0x7dd3fc, 0.22);
    this.axisGfx.lineBetween(zeroX, this.layout.plotTop, zeroX, this.layout.plotBottom);

    // Integer ticks (-10..+10)
    for (let x = MIN_X; x <= MAX_X; x++) {
      const sx = this.xToScreen(x);
      const isMajor = x % 5 === 0;
      const tickH = isMajor ? 9 : 5;
      const isPlaced = this.placedRoots.includes(x);
      const isHovered = this.hoverX === x && this.screen === 'playing' && this.phase === 'aiming';

      this.axisGfx.lineStyle(
        isMajor || isPlaced ? 2.5 : 1.5,
        isPlaced ? 0x4ae8ff : isMajor ? 0xffda85 : 0x93c5fd,
        isPlaced ? 1 : 0.85
      );
      this.axisGfx.lineBetween(sx, horizonY - tickH, sx, horizonY + tickH);

      if (isHovered && this.selectedClass !== 'zero') {
        this.axisGfx.lineStyle(2, 0x4ae8ff, 0.85);
        this.axisGfx.strokeCircle(sx, horizonY, Math.min(13, pxPerX * 0.45));
      }
    }

    // 3. Real-time Glowing Dotted Parabola Preview
    this.previewGfx.clear();
    if (this.screen === 'playing' && this.phase === 'aiming' && this.currentProblem) {
      this.renderDottedPreview(this.currentProblem);
    }

    // 4. Active Launched Flare Parabolic Arc
    this.flareGfx.clear();
    if (
      this.screen === 'playing' &&
      (this.phase === 'launching' || this.phase === 'resolved') &&
      this.launchPoints.length > 1
    ) {
      const maxIdx =
        this.phase === 'resolved'
          ? this.launchPoints.length - 1
          : Math.floor(this.launchProgress * (this.launchPoints.length - 1));

      // Glow outer stroke
      this.flareGfx.lineStyle(6, 0xff9f1c, 0.28);
      this.drawClampedPath(this.flareGfx, maxIdx);
      // Crisp bright core
      this.flareGfx.lineStyle(2.5, 0xfff3b0, 0.95);
      this.drawClampedPath(this.flareGfx, maxIdx);

      // Live flare head during flight
      if (this.phase === 'launching' && maxIdx < this.launchPoints.length) {
        const head = this.launchPoints[maxIdx];
        if (head.sy > -20 && head.sy < this.layout.height + 20) {
          this.flareGfx.fillStyle(0xffba49, 0.45);
          this.flareGfx.fillCircle(head.sx, head.sy, 12);
          this.flareGfx.fillStyle(0xffffff, 1);
          this.flareGfx.fillCircle(head.sx, head.sy, 5);
        }
      }
    }

    // 5. Spark & Splash Particles
    this.particleGfx.clear();
    for (const s of this.sparks) {
      const alpha = Math.max(0, Math.min(1, s.life / s.maxLife));
      this.particleGfx.fillStyle(s.color, alpha);
      this.particleGfx.fillCircle(s.x, s.y, s.size * (0.4 + 0.6 * alpha));
    }
  }

  private renderDottedPreview(p: QuadraticProblem): void {
    let previewFn: ((x: number) => number) | null = null;
    let color = 0x4ae8ff;

    if (this.selectedClass === 'two') {
      if (this.placedRoots.length === 2) {
        const [r1, r2] = this.placedRoots;
        previewFn = (x) => p.a * (x - r1) * (x - r2);
      } else if (
        this.placedRoots.length === 1 &&
        this.hoverX !== null &&
        this.hoverX !== this.placedRoots[0]
      ) {
        const r1 = this.placedRoots[0];
        const r2 = this.hoverX;
        previewFn = (x) => p.a * (x - r1) * (x - r2);
        color = 0x7dd3fc;
      }
    } else if (this.selectedClass === 'one') {
      const r = this.placedRoots.length === 1 ? this.placedRoots[0] : this.hoverX;
      if (r !== null) {
        previewFn = (x) => p.a * (x - r) * (x - r);
      }
    } else if (this.selectedClass === 'zero') {
      const offset = p.a > 0 ? 4 : -4;
      const h = p.vertexX;
      previewFn = (x) => p.a * (x - h) * (x - h) + offset;
      color = 0x4ade80;
    }

    if (!previewFn) return;

    const dotCount = 46;
    const phaseShift = (this.elapsed * 0.45) % (1 / dotCount);
    for (let i = 0; i < dotCount; i++) {
      const t = i / dotCount + phaseShift;
      const x = MIN_X + t * (MAX_X - MIN_X);
      const y = previewFn(x);
      const sx = this.xToScreen(x);
      const sy = this.yToScreen(y, p);
      if (sy < this.layout.plotTop - 10 || sy > this.layout.plotBottom + 10) continue;
      this.previewGfx.fillStyle(color, 0.25);
      this.previewGfx.fillCircle(sx, sy, 5.5);
      this.previewGfx.fillStyle(color, 0.92);
      this.previewGfx.fillCircle(sx, sy, 2.5);
    }
  }

  private drawClampedPath(gfx: Phaser.GameObjects.Graphics, maxIdx: number): void {
    let drawing = false;
    gfx.beginPath();
    for (let i = 0; i <= maxIdx; i++) {
      const pt = this.launchPoints[i];
      const inBounds = pt.sy >= this.layout.plotTop - 30 && pt.sy <= this.layout.plotBottom + 30;
      if (inBounds) {
        if (!drawing) {
          gfx.moveTo(pt.sx, pt.sy);
          drawing = true;
        } else {
          gfx.lineTo(pt.sx, pt.sy);
        }
      } else {
        drawing = false;
      }
    }
    gfx.strokePath();
  }

  // ---------- STATE SNAPSHOT ----------

  public getStateSnapshot(): GameStateSnapshot {
    const p = this.currentProblem;
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      streak: this.streak,
      bestStreak: this.bestStreak,
      lives: this.lives,
      maxLives: MAX_LIVES,
      wave: this.wave,
      roundsAttempted: this.roundsAttempted,
      roundsHit: this.roundsHit,
      fuseRemaining: Math.round(this.fuseRemaining * 10) / 10,
      fuseDuration: this.fuseDuration,
      player: {
        selectedClass: this.selectedClass,
        placedRoots: [...this.placedRoots],
        deltaInput: this.deltaInput,
        cursorX: this.cursorX,
      },
      currentProblem: p
        ? {
            a: p.a,
            b: p.b,
            c: p.c,
            discriminant: p.discriminant,
            classification: p.classification,
            roots: [...p.roots],
            equationText: p.equationText,
          }
        : null,
    };
  }

  private emitState(): void {
    this.bus.emit('stateChanged', this.getStateSnapshot());
  }
}
