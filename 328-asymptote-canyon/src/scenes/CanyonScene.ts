import Phaser from 'phaser';
import { RATIONAL_SECTORS } from '../sectors';
import {
  GameStateSnapshot,
  HolePortalDef,
  PlayPhase,
  RationalSector,
  VerticalAsymptoteDef,
} from '../types';
import { AudioController } from '../audio';
import { UIController } from '../ui';

interface DataShard {
  mathX: number;
  mathY: number;
  collected: boolean;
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

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface TrailPoint {
  x: number;
  y: number;
  alpha: number;
  boosted: boolean;
  warping: boolean;
}

const MAX_LIVES = 3;
const VIEW_MATH_WIDTH = 12.0;
const SKIFF_VIEW_FRAC = 0.24;

export class CanyonScene extends Phaser.Scene {
  private audio!: AudioController;
  private ui!: UIController;
  private onSaveMilestone?: (score: number, sectorIndex: number) => void;

  // Parallax layers
  private bgSky!: Phaser.GameObjects.TileSprite;
  private bgFar!: Phaser.GameObjects.TileSprite;
  private bgNear!: Phaser.GameObjects.TileSprite;

  // Graphics layers
  private gridGfx!: Phaser.GameObjects.Graphics;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private trailGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Sprites
  private skiff!: Phaser.GameObjects.Image;
  private portalSprites: Phaser.GameObjects.Image[] = [];
  private axisLabels: Phaser.GameObjects.Text[] = [];
  private featureLabels: Phaser.GameObjects.Text[] = [];
  private haLabel: Phaser.GameObjects.Text | null = null;
  private callouts: FloatingCallout[] = [];

  // Input
  private keyUp!: Phaser.Input.Keyboard.Key;
  private keyDown!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private pointerActive = false;
  private pointerTargetScreenY = 0;

  // Viewport
  private viewW = 1280;
  private viewH = 720;

  // Game state
  private phase: PlayPhase = 'title';
  private sectorIndex = 0;
  private scanQuestionIndex = 0;
  private scanLockTimer = 0;
  private singularitiesRevealed = false;
  private horizontalRevealed = false;

  private score = 0;
  private highScore = 0;
  private lives = MAX_LIVES;
  private nearMissCount = 0;
  private holeWarpCount = 0;
  private scanBonuses = 0;

  // Skiff physics in math coordinates
  private skiffX = -3;
  private skiffY = 0;
  private skiffVy = 0;
  private baseSpeed = 1.65; // math units per second
  private boostTimer = 0;
  private warpTimer = 0;
  private warpStartX = 0;
  private warpTargetX = 0;
  private warpStartY = 0;
  private warpTargetY = 0;
  private invulnTimer = 0;
  private railSyncTimer = 0;
  private rewindTimer = 0;
  private rewindFromX = 0;
  private rewindFromY = 0;

  // Per-sector runtime tracking
  private passedVAs = new Set<number>();
  private usedHoles = new Set<number>();
  private shards: DataShard[] = [];
  private sparks: SparkParticle[] = [];
  private trail: TrailPoint[] = [];
  private animClock = 0;
  private isPaused = false;

  constructor() {
    super({ key: 'CanyonScene' });
  }

  public initServices(
    audio: AudioController,
    ui: UIController,
    initialHighScore: number,
    onSaveMilestone: (score: number, sectorIndex: number) => void,
  ): void {
    this.audio = audio;
    this.ui = ui;
    this.highScore = initialHighScore;
    this.onSaveMilestone = onSaveMilestone;
  }

  public preload(): void {
    this.load.image('canyon_sky', 'assets/backgrounds/canyon_sky.png');
    this.load.image('canyon_far', 'assets/backgrounds/canyon_far.png');
    this.load.image('canyon_near', 'assets/backgrounds/canyon_near.png');
    this.load.image('hover_skiff', 'assets/sprites/hover_skiff.png');
    this.load.image('hole_portal', 'assets/sprites/hole_portal.png');
  }

  public create(): void {
    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 720;

    // Reset runtime arrays cleanly on create/restart
    this.portalSprites = [];
    this.axisLabels = [];
    this.featureLabels = [];
    this.callouts = [];
    this.sparks = [];
    this.trail = [];
    this.isPaused = false;
    this.pointerActive = false;
    this.pointerTargetScreenY = 0;

    // 1. Parallax background layers
    this.bgSky = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'canyon_sky').setOrigin(0, 0).setDepth(0);
    this.bgFar = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'canyon_far').setOrigin(0, 0).setDepth(1);
    this.bgNear = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'canyon_near').setOrigin(0, 0).setDepth(2);

    // 2. Vector / neon graphics layers
    this.gridGfx = this.add.graphics().setDepth(3);
    this.worldGfx = this.add.graphics().setDepth(5);
    this.trailGfx = this.add.graphics().setDepth(6);
    this.fxGfx = this.add.graphics().setDepth(9);

    // 3. Hover-Skiff sprite (centered on core hull body box from 512x128 metadata)
    this.skiff = this.add.image(this.viewW * SKIFF_VIEW_FRAC, this.viewH * 0.5, 'hover_skiff');
    this.skiff.setOrigin(270 / 512, 77 / 128);
    this.skiff.setDepth(8);

    // 4. Keyboard & Pointer controls
    if (this.input.keyboard) {
      this.keyUp = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
      this.keyDown = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.pointerActive = true;
      this.pointerTargetScreenY = pointer.y;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.pointerActive || pointer.isDown) {
        this.pointerTargetScreenY = pointer.y;
      }
    });
    this.input.on('pointerup', () => {
      this.pointerActive = false;
    });

    // 5. Responsive resize listener (cleaned up on shutdown)
    this.layout(this.viewW, this.viewH);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // 6. Initialize title live background demo
    this.setupSector(0, true);
    this.phase = 'title';
    this.syncUI();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);

    if (this.bgSky && this.bgFar && this.bgNear) {
      const skyScale = this.viewH / 1024;
      this.bgSky.setSize(this.viewW, this.viewH);
      this.bgSky.setTileScale(skyScale, skyScale);

      const farScale = this.viewH / 1024;
      this.bgFar.setSize(this.viewW, this.viewH);
      this.bgFar.setTileScale(farScale, farScale);

      const nearScale = this.viewH / 1024;
      this.bgNear.setSize(this.viewW, this.viewH);
      this.bgNear.setTileScale(nearScale, nearScale);
    }

    if (this.skiff) {
      // Uniform scale relative to viewport height so skiff looks sleek on desktop and phones
      const targetBodyH = Phaser.Math.Clamp(this.viewH * 0.068, 28, 52);
      const uniformScale = targetBodyH / 89; // body height in hover_skiff.png is 89px
      this.skiff.setScale(uniformScale);
    }
  }

  public getCurrentSector(): RationalSector {
    return RATIONAL_SECTORS[this.sectorIndex] ?? RATIONAL_SECTORS[0];
  }

  public startNewRun(): void {
    this.audio.unlockAndStart();
    this.audio.playSfx('click');
    this.score = 0;
    this.lives = MAX_LIVES;
    this.nearMissCount = 0;
    this.holeWarpCount = 0;
    this.scanBonuses = 0;
    this.sectorIndex = 0;
    this.enterSectorScan(0);
  }

  public enterSectorScan(index: number): void {
    this.sectorIndex = Phaser.Math.Clamp(index, 0, RATIONAL_SECTORS.length - 1);
    this.setupSector(this.sectorIndex, false);
    this.phase = 'scan';
    this.scanQuestionIndex = 0;
    this.scanLockTimer = 0;
    this.singularitiesRevealed = false;
    this.horizontalRevealed = false;
    this.syncUI();
    const sector = this.getCurrentSector();
    const q = sector.scanQuestions[0];
    if (q) {
      this.ui.renderScanQuestion(sector, q, 0, sector.scanQuestions.length);
    } else {
      this.launchFlight();
    }
  }

  public answerScanQuestion(optionIndex: number): boolean {
    if (this.phase !== 'scan' || this.scanLockTimer > 0) return false;
    const sector = this.getCurrentSector();
    const q = sector.scanQuestions[this.scanQuestionIndex];
    if (!q) return false;

    if (optionIndex === q.correctIndex) {
      this.audio.playSfx('scan_ok');
      this.score += 150;
      this.scanBonuses += 1;
      this.updateHighScore();
      if (q.revealType === 'singularities') {
        this.singularitiesRevealed = true;
      } else {
        this.horizontalRevealed = true;
      }
      this.ui.showScanFeedback(optionIndex, true, 'CALIBRATION LOCKED! +150 PTS');
      this.spawnCallout(this.skiff.x + 20, this.skiff.y - 36, '+150 CALIBRATED!', '#34d399');
      this.scanLockTimer = 0.65;
      this.syncUI();
      return true;
    } else {
      this.audio.playSfx('scan_err');
      this.ui.showScanFeedback(optionIndex, false, `Hint: ${q.hint}`);
      return false;
    }
  }

  public skipScan(): void {
    if (this.phase !== 'scan') return;
    this.audio.playSfx('click');
    this.singularitiesRevealed = true;
    this.horizontalRevealed = true;
    this.launchFlight();
  }

  public launchFlight(): void {
    this.phase = 'fly';
    this.singularitiesRevealed = true;
    this.horizontalRevealed = true;
    this.scanLockTimer = 0;
    const sector = this.getCurrentSector();
    this.skiffX = sector.xMin;
    this.skiffY = this.safeCurveY(sector, this.skiffX);
    this.skiffVy = 0;
    this.boostTimer = 0;
    this.warpTimer = 0;
    this.invulnTimer = 0.8;
    this.passedVAs.clear();
    this.usedHoles.clear();
    this.trail = [];
    this.syncUI();
  }

  public advanceToNextSector(): void {
    this.audio.playSfx('click');
    if (this.sectorIndex + 1 < RATIONAL_SECTORS.length) {
      this.enterSectorScan(this.sectorIndex + 1);
    } else {
      this.phase = 'victory';
      this.syncUI();
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  private setupSector(index: number, forTitle: boolean): void {
    const sector = RATIONAL_SECTORS[index] ?? RATIONAL_SECTORS[0];
    this.skiffX = sector.xMin;
    this.skiffY = this.safeCurveY(sector, this.skiffX);
    this.skiffVy = 0;
    this.boostTimer = 0;
    this.warpTimer = 0;
    this.rewindTimer = 0;
    this.passedVAs.clear();
    this.usedHoles.clear();
    this.trail = [];
    this.sparks = [];
    this.singularitiesRevealed = forTitle;
    this.horizontalRevealed = forTitle;

    // Clear old portal sprites and labels
    this.portalSprites.forEach((p) => p.destroy());
    this.portalSprites = [];
    this.featureLabels.forEach((l) => l.destroy());
    this.featureLabels = [];
    this.axisLabels.forEach((l) => l.destroy());
    this.axisLabels = [];
    this.haLabel?.destroy();
    this.haLabel = null;

    if (sector.horizontalAsymptote.y !== null) {
      this.haLabel = this.add.text(0, 0, sector.horizontalAsymptote.label, {
        fontFamily: 'Chakra Petch',
        fontSize: '13px',
        color: '#d8b4fe',
        stroke: '#040818',
        strokeThickness: 4,
      }).setOrigin(1, 1).setDepth(10);
    }

    // Create hole-portal sprites for this sector
    for (const hole of sector.holes) {
      const sprite = this.add.image(0, 0, 'hole_portal').setDepth(7);
      this.portalSprites.push(sprite);
      const lbl = this.add.text(0, 0, hole.label, {
        fontFamily: 'Chakra Petch',
        fontSize: '13px',
        color: '#ffd15c',
        stroke: '#040818',
        strokeThickness: 4,
      }).setOrigin(0.5, 1).setDepth(10);
      this.featureLabels.push(lbl);
    }

    // Create VA labels
    for (const va of sector.verticalAsymptotes) {
      const lbl = this.add.text(0, 0, va.label, {
        fontFamily: 'Chakra Petch',
        fontSize: '13px',
        color: '#ff6b81',
        stroke: '#040818',
        strokeThickness: 4,
      }).setOrigin(0.5, 0).setDepth(10);
      this.featureLabels.push(lbl);
    }

    // Populate data shards along safe parts of the curve
    this.shards = [];
    const step = 1.15;
    for (let x = sector.xMin + 1.4; x < sector.xMax - 0.8; x += step) {
      const nearVA = sector.verticalAsymptotes.some((va) => Math.abs(x - va.x) < 0.95);
      const nearHole = sector.holes.some((h) => Math.abs(x - h.x) < 0.85);
      if (nearVA || nearHole) continue;
      const y = sector.evalFn(x);
      if (!Number.isFinite(y) || y < sector.yMin + 0.8 || y > sector.yMax - 0.8) continue;
      this.shards.push({ mathX: x, mathY: y, collected: false });
    }
  }

  private safeCurveY(sector: RationalSector, x: number): number {
    const raw = sector.evalFn(x);
    if (!Number.isFinite(raw)) return 0;
    return Phaser.Math.Clamp(raw, sector.yMin + 1.0, sector.yMax - 1.0);
  }

  // Coordinate conversions
  private getCorridorBounds(): { top: number; bottom: number } {
    const top = Math.max(72, this.viewH * 0.14);
    const bottom = this.viewH - Math.max(44, this.viewH * 0.11);
    return { top, bottom };
  }

  private mathXToScreenX(mathX: number): number {
    const skiffScreenX = this.viewW * SKIFF_VIEW_FRAC;
    const pxPerUnit = this.viewW / VIEW_MATH_WIDTH;
    return skiffScreenX + (mathX - this.skiffX) * pxPerUnit;
  }

  private mathYToScreenY(mathY: number): number {
    const sector = this.getCurrentSector();
    const { top, bottom } = this.getCorridorBounds();
    const t = (mathY - sector.yMin) / (sector.yMax - sector.yMin);
    return bottom - t * (bottom - top);
  }

  private screenYToMathY(screenY: number): number {
    const sector = this.getCurrentSector();
    const { top, bottom } = this.getCorridorBounds();
    const t = (bottom - screenY) / Math.max(1, bottom - top);
    return Phaser.Math.Clamp(sector.yMin + t * (sector.yMax - sector.yMin), sector.yMin + 0.4, sector.yMax - 0.4);
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.animClock += dt;
    const sector = this.getCurrentSector();

    // Update callouts and sparks regardless of phase
    this.updateParticlesAndCallouts(dt);

    if (this.phase === 'title') {
      // Live animated cyberpunk canyon demo behind title
      this.skiffX += 1.35 * dt;
      if (this.skiffX > sector.xMax - 1.2) {
        this.skiffX = sector.xMin;
        this.trail = [];
      }
      const targetY = this.safeCurveY(sector, this.skiffX + 0.35);
      // Avoid VA in title autopilot
      let desiredY = targetY;
      for (const va of sector.verticalAsymptotes) {
        if (Math.abs(this.skiffX - va.x) < 1.8) {
          desiredY = va.gapCenterY;
        }
      }
      const prevY = this.skiffY;
      this.skiffY = Phaser.Math.Linear(this.skiffY, desiredY, Math.min(1, dt * 4.5));
      this.skiffVy = (this.skiffY - prevY) / Math.max(0.001, dt);
      this.scrollParallax(1.35 * dt);
      this.recordTrail(false, false);
      this.renderWorld();
      return;
    }

    if (this.phase === 'scan') {
      // Gentle hover cruise at sector start while calibrating
      this.scrollParallax(0.55 * dt);
      const hoverTarget = this.safeCurveY(sector, sector.xMin) + Math.sin(this.animClock * 2.8) * 0.25;
      this.skiffY = Phaser.Math.Linear(this.skiffY, hoverTarget, Math.min(1, dt * 4));
      this.skiffVy = Math.cos(this.animClock * 2.8) * 0.5;
      this.recordTrail(false, false);

      if (this.scanLockTimer > 0) {
        this.scanLockTimer -= dt;
        if (this.scanLockTimer <= 0) {
          this.scanQuestionIndex += 1;
          if (this.scanQuestionIndex < sector.scanQuestions.length) {
            this.ui.renderScanQuestion(
              sector,
              sector.scanQuestions[this.scanQuestionIndex],
              this.scanQuestionIndex,
              sector.scanQuestions.length,
            );
          } else {
            this.launchFlight();
          }
        }
      }
      this.renderWorld();
      return;
    }

    if (this.phase === 'rewinding') {
      this.rewindTimer -= dt;
      const progress = 1 - Math.max(0, this.rewindTimer / 0.55);
      const eased = 1 - Math.pow(1 - progress, 3);
      this.skiffX = Phaser.Math.Linear(this.rewindFromX, sector.xMin, eased);
      const startY = this.safeCurveY(sector, sector.xMin);
      this.skiffY = Phaser.Math.Linear(this.rewindFromY, startY, eased);
      this.scrollParallax(-4.5 * dt);
      this.recordTrail(false, true);

      if (this.rewindTimer <= 0) {
        this.skiff.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        if (this.lives <= 0) {
          this.phase = 'gameover';
          this.updateHighScore();
          this.syncUI();
        } else {
          this.phase = 'fly';
          this.skiffX = sector.xMin;
          this.skiffY = startY;
          this.skiffVy = 0;
          this.invulnTimer = 1.1;
          this.passedVAs.clear();
          this.usedHoles.clear();
          this.syncUI();
        }
      }
      this.renderWorld();
      return;
    }

    if (this.phase !== 'fly') {
      this.scrollParallax(0.35 * dt);
      this.renderWorld();
      return;
    }

    // === ACTIVE CANYON FLIGHT ===
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.boostTimer > 0) this.boostTimer -= dt;

    // 1. Warp tunnel shortcut handling
    if (this.warpTimer > 0) {
      this.warpTimer -= dt;
      const t = 1 - Math.max(0, this.warpTimer / 0.55);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.skiffX = Phaser.Math.Linear(this.warpStartX, this.warpTargetX, eased);
      this.skiffY = Phaser.Math.Linear(this.warpStartY, this.warpTargetY, eased);
      this.skiffVy = 0;
      this.scrollParallax(5.2 * dt);
      this.recordTrail(false, true);
      if (Math.random() < 0.65) {
        this.spawnSpark(this.skiff.x - 16, this.skiff.y + (Math.random() - 0.5) * 28, -280, (Math.random() - 0.5) * 80, 0x38e8ff, 3.5);
      }
      this.renderWorld();
      this.syncUI();
      return;
    }

    // 2. Vertical steering input (Keyboard + Gamepad + Pointer/Touch)
    let moveInput = 0;
    if (this.keyUp?.isDown || this.keyW?.isDown) moveInput += 1;
    if (this.keyDown?.isDown || this.keyS?.isDown) moveInput -= 1;

    // Hardware gamepad polling
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        const axisY = pad.axes[1] ?? 0;
        if (Math.abs(axisY) > 0.18) {
          moveInput -= axisY;
        }
        if (pad.buttons[12]?.pressed) moveInput += 1;
        if (pad.buttons[13]?.pressed) moveInput -= 1;
      }
    }

    if (Math.abs(moveInput) > 0.05) {
      const targetVy = Phaser.Math.Clamp(moveInput, -1, 1) * 6.4;
      this.skiffVy = Phaser.Math.Linear(this.skiffVy, targetVy, Math.min(1, dt * 11));
    } else if (this.pointerActive) {
      const targetMathY = this.screenYToMathY(this.pointerTargetScreenY);
      const diff = targetMathY - this.skiffY;
      const targetVy = Phaser.Math.Clamp(diff * 7.5, -7.2, 7.2);
      this.skiffVy = Phaser.Math.Linear(this.skiffVy, targetVy, Math.min(1, dt * 14));
    } else {
      // Smooth damping
      this.skiffVy *= Math.pow(0.06, dt);
    }

    this.skiffY = Phaser.Math.Clamp(this.skiffY + this.skiffVy * dt, sector.yMin + 0.45, sector.yMax - 0.45);

    // 3. Forward progression
    const speedMult = this.getSpeedMultiplier();
    const dx = this.baseSpeed * speedMult * dt;
    const prevX = this.skiffX;
    this.skiffX += dx;
    this.scrollParallax(dx * 1.1);
    this.recordTrail(this.boostTimer > 0, false);

    // Golden boost trail particles
    if (this.boostTimer > 0 && Math.random() < 0.7) {
      this.spawnSpark(
        this.skiff.x - 18,
        this.skiff.y + (Math.random() - 0.5) * 18,
        -220 - Math.random() * 140,
        (Math.random() - 0.5) * 110,
        0xffd15c,
        3.2,
      );
    }

    // 4. Horizontal Asymptote Guide Rail sync bonus
    if (sector.horizontalAsymptote.y !== null) {
      const haY = sector.horizontalAsymptote.y;
      const distHA = Math.abs(this.skiffY - haY);
      const nearAnyVA = sector.verticalAsymptotes.some((va) => Math.abs(this.skiffX - va.x) < 1.3);
      if (distHA < 0.5 && !nearAnyVA) {
        this.railSyncTimer += dt;
        if (this.railSyncTimer >= 0.45) {
          this.railSyncTimer = 0;
          this.score += 25;
          this.updateHighScore();
          this.spawnSpark(this.skiff.x - 14, this.skiff.y, -160, (Math.random() - 0.5) * 40, 0xc084fc, 2.8);
        }
      }
    }

    // 5. Data Shards along the rational curve
    for (const shard of this.shards) {
      if (shard.collected) continue;
      const d = Math.hypot(this.skiffX - shard.mathX, this.skiffY - shard.mathY);
      if (d < 0.78) {
        shard.collected = true;
        this.score += 50;
        this.updateHighScore();
        this.audio.playSfx('shard', { jitter: 0.08 });
        const sx = this.mathXToScreenX(shard.mathX);
        const sy = this.mathYToScreenY(shard.mathY);
        for (let i = 0; i < 8; i++) {
          const ang = (Math.PI * 2 * i) / 8;
          this.spawnSpark(sx, sy, Math.cos(ang) * 130, Math.sin(ang) * 130, 0x38e8ff, 3);
        }
      }
    }

    // 6. Removable Hole-Portal shortcut check
    for (let i = 0; i < sector.holes.length; i++) {
      if (this.usedHoles.has(i)) continue;
      const hole = sector.holes[i];
      const dist = Math.hypot(this.skiffX - hole.x, this.skiffY - hole.y);
      if (dist < 0.95) {
        this.triggerHoleWarp(i, hole);
        break;
      }
    }

    // 7. Vertical Asymptote collision & Near-Miss Clearance Boost check
    for (let i = 0; i < sector.verticalAsymptotes.length; i++) {
      const va = sector.verticalAsymptotes[i];
      const crossed = (prevX <= va.x + 0.18 && this.skiffX >= va.x - 0.18);
      if (!crossed || this.passedVAs.has(i)) continue;

      const gapTop = va.gapCenterY + va.gapHalfHeight;
      const gapBottom = va.gapCenterY - va.gapHalfHeight;
      const insideGap = this.skiffY <= gapTop && this.skiffY >= gapBottom;

      if (!insideGap && this.invulnTimer <= 0) {
        this.triggerHullFracture(va);
        return;
      }

      // Passed safely through the bypass rift! Check near-miss clearance distance
      if (this.skiffX >= va.x + 0.15) {
        this.passedVAs.add(i);
        const distToEdge = Math.min(Math.abs(gapTop - this.skiffY), Math.abs(this.skiffY - gapBottom));
        if (distToEdge < 0.72) {
          this.triggerNearMissBoost(va);
        } else {
          this.score += 100;
          this.updateHighScore();
          this.spawnCallout(this.skiff.x + 12, this.skiff.y - 30, '+100 CLEAR!', '#38e8ff');
        }
      }
    }

    // 8. Sector completion check
    if (this.skiffX >= sector.xMax) {
      this.score += 300;
      this.updateHighScore();
      this.audio.playSfx('clear');
      this.onSaveMilestone?.(this.highScore, this.sectorIndex + 1);
      this.phase = this.sectorIndex + 1 >= RATIONAL_SECTORS.length ? 'victory' : 'sector_clear';
      this.syncUI();
      this.renderWorld();
      return;
    }

    this.renderWorld();
    this.syncUI();
  }

  private triggerHoleWarp(holeIdx: number, hole: HolePortalDef): void {
    const sector = this.getCurrentSector();
    this.usedHoles.add(holeIdx);
    this.holeWarpCount += 1;
    this.score += 300;
    this.updateHighScore();
    this.audio.playSfx('portal');
    navigator.vibrate?.(20);

    // Mark any VAs skipped by the shortcut tunnel as passed
    sector.verticalAsymptotes.forEach((va, idx) => {
      if (va.x > hole.x && va.x < hole.warpToX) {
        this.passedVAs.add(idx);
      }
    });

    this.warpStartX = this.skiffX;
    this.warpStartY = this.skiffY;
    this.warpTargetX = Math.min(hole.warpToX, sector.xMax - 0.6);
    this.warpTargetY = this.safeCurveY(sector, this.warpTargetX);
    this.warpTimer = 0.55;
    this.invulnTimer = 1.0;

    const sx = this.mathXToScreenX(hole.x);
    const sy = this.mathYToScreenY(hole.y);
    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20;
      const spd = 120 + Math.random() * 140;
      this.spawnSpark(sx, sy, Math.cos(ang) * spd, Math.sin(ang) * spd, i % 2 === 0 ? 0x38e8ff : 0xffd15c, 4);
    }
    this.spawnCallout(sx, sy - 34, '+300 HOLE SHORTCUT!', '#ffd15c');
  }

  private triggerNearMissBoost(va: VerticalAsymptoteDef): void {
    this.nearMissCount += 1;
    this.boostTimer = 2.2;
    this.score += 250;
    this.updateHighScore();
    this.audio.playSfx('boost');
    navigator.vibrate?.(15);

    const wallX = this.mathXToScreenX(va.x);
    const skiffY = this.mathYToScreenY(this.skiffY);
    // Scatter golden friction sparks safely away from the red barrier
    for (let i = 0; i < 24; i++) {
      const vx = 100 + Math.random() * 240;
      const vy = (Math.random() - 0.5) * 260;
      this.spawnSpark(wallX + 6, skiffY + (Math.random() - 0.5) * 20, vx, vy, 0xffd15c, 3.6);
    }
    this.spawnCallout(this.skiff.x + 16, this.skiff.y - 34, '+250 NEAR-MISS BOOST!', '#ffd15c');
  }

  private triggerHullFracture(va: VerticalAsymptoteDef): void {
    this.lives = Math.max(0, this.lives - 1);
    this.audio.playSfx('fracture');
    navigator.vibrate?.([30, 30, 40]);
    this.cameras.main.shake(260, 0.012);

    // Phaser 4 fill tint flash
    this.skiff.setTint(0xff3b5c).setTintMode(Phaser.TintModes.FILL);

    const sx = this.mathXToScreenX(va.x);
    const sy = this.mathYToScreenY(this.skiffY);
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 220;
      this.spawnSpark(sx, sy, Math.cos(ang) * spd, Math.sin(ang) * spd, i % 2 === 0 ? 0xff3b5c : 0x38e8ff, 4.2);
    }
    this.spawnCallout(sx, sy - 32, 'HULL FRACTURE — REWINDING!', '#ff6b81');

    this.phase = 'rewinding';
    this.rewindTimer = 0.55;
    this.rewindFromX = this.skiffX;
    this.rewindFromY = this.skiffY;
    this.boostTimer = 0;
    this.syncUI();
  }

  private scrollParallax(amount: number): void {
    const px = amount * 54;
    this.bgSky.tilePositionX += px * 0.14;
    this.bgFar.tilePositionX += px * 0.42;
    this.bgNear.tilePositionX += px * 0.92;
  }

  private recordTrail(boosted: boolean, warping: boolean): void {
    const sx = this.mathXToScreenX(this.skiffX) - 24;
    const sy = this.mathYToScreenY(this.skiffY);
    this.trail.push({ x: sx, y: sy, alpha: 1, boosted, warping });
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].x -= (warping ? 9 : boosted ? 6.5 : 4.2);
      this.trail[i].alpha -= 0.032;
      if (this.trail[i].alpha <= 0) {
        this.trail.splice(i, 1);
      }
    }
    if (this.trail.length > 48) {
      this.trail.shift();
    }
  }

  private spawnSpark(x: number, y: number, vx: number, vy: number, color: number, size: number): void {
    if (this.sparks.length > 140) return;
    this.sparks.push({ x, y, vx, vy, life: 0.45 + Math.random() * 0.25, maxLife: 0.7, color, size });
  }

  private spawnCallout(x: number, y: number, message: string, color: string): void {
    const text = this.add.text(x, y, message, {
      fontFamily: 'Audiowide',
      fontSize: '15px',
      color,
      stroke: '#040818',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(12);
    this.callouts.push({ text, vy: -42, life: 1.0, maxLife: 1.0 });
  }

  private updateParticlesAndCallouts(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= dt;
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.max(0, c.life / c.maxLife));
      if (c.life <= 0) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }
  }

  private renderWorld(): void {
    const sector = this.getCurrentSector();
    const { top, bottom } = this.getCorridorBounds();

    this.gridGfx.clear();
    this.worldGfx.clear();
    this.trailGfx.clear();
    this.fxGfx.clear();

    // 1. Subtle cyberpunk coordinate grid
    const visibleLeftX = Math.floor(this.skiffX - VIEW_MATH_WIDTH * SKIFF_VIEW_FRAC) - 1;
    const visibleRightX = Math.ceil(this.skiffX + VIEW_MATH_WIDTH * (1 - SKIFF_VIEW_FRAC)) + 1;

    this.gridGfx.lineStyle(1, 0x38e8ff, 0.08);
    for (let gx = visibleLeftX; gx <= visibleRightX; gx++) {
      const sx = this.mathXToScreenX(gx);
      if (sx < -10 || sx > this.viewW + 10) continue;
      if (gx === 0) {
        this.gridGfx.lineStyle(1.5, 0x38e8ff, 0.22);
      } else {
        this.gridGfx.lineStyle(1, 0x38e8ff, 0.07);
      }
      this.gridGfx.lineBetween(sx, top, sx, bottom);
    }

    for (let gy = Math.ceil(sector.yMin); gy <= Math.floor(sector.yMax); gy += 2) {
      const sy = this.mathYToScreenY(gy);
      if (gy === 0) {
        this.gridGfx.lineStyle(1.5, 0x38e8ff, 0.22);
      } else {
        this.gridGfx.lineStyle(1, 0x38e8ff, 0.07);
      }
      this.gridGfx.lineBetween(0, sy, this.viewW, sy);
    }

    // 2. Horizontal Asymptote Guide Rail (glowing dashed violet/teal rail)
    if (sector.horizontalAsymptote.y !== null) {
      const haScreenY = this.mathYToScreenY(sector.horizontalAsymptote.y);
      const railAlpha = this.horizontalRevealed ? 0.85 : 0.3;
      // Soft outer glow
      this.worldGfx.lineStyle(8, 0xc084fc, railAlpha * 0.18);
      this.worldGfx.lineBetween(0, haScreenY, this.viewW, haScreenY);
      // Dashed rail core
      this.worldGfx.lineStyle(2.5, 0xc084fc, railAlpha);
      const dashLen = 18;
      const gapLen = 12;
      const offset = (this.animClock * 45) % (dashLen + gapLen);
      for (let x = -offset; x < this.viewW; x += dashLen + gapLen) {
        this.worldGfx.lineBetween(x, haScreenY, x + dashLen, haScreenY);
      }
      if (this.haLabel) {
        this.haLabel.setVisible(this.phase !== 'title');
        this.haLabel.setAlpha(railAlpha);
        this.haLabel.setPosition(this.viewW - 18, haScreenY - 6);
      }
    }

    // 3. Glowing Cyan Rational Curve Trail y = f(x)
    const sampleCount = 160;
    const xStart = this.skiffX - VIEW_MATH_WIDTH * SKIFF_VIEW_FRAC;
    const xEnd = this.skiffX + VIEW_MATH_WIDTH * (1 - SKIFF_VIEW_FRAC);
    const dxSample = (xEnd - xStart) / sampleCount;

    const drawCurvePass = (width: number, color: number, alpha: number) => {
      this.worldGfx.lineStyle(width, color, alpha);
      let drawing = false;
      let prevScreenY = 0;

      const finishBranch = () => {
        if (drawing) {
          this.worldGfx.strokePath();
          drawing = false;
        }
      };

      for (let i = 0; i <= sampleCount; i++) {
        const mx = xStart + i * dxSample;
        if (mx < sector.xMin - 0.5 || mx > sector.xMax + 0.5) {
          finishBranch();
          continue;
        }
        // Break cleanly near vertical asymptotes & holes
        const nearVA = sector.verticalAsymptotes.some((va) => Math.abs(mx - va.x) < 0.18);
        const nearHole = sector.holes.some((h) => Math.abs(mx - h.x) < 0.22);
        if (nearVA || nearHole) {
          finishBranch();
          continue;
        }
        const my = sector.evalFn(mx);
        if (!Number.isFinite(my) || my < sector.yMin - 0.4 || my > sector.yMax + 0.4) {
          finishBranch();
          continue;
        }
        const sx = this.mathXToScreenX(mx);
        const sy = this.mathYToScreenY(my);
        if (drawing && Math.abs(sy - prevScreenY) < this.viewH * 0.45) {
          this.worldGfx.lineTo(sx, sy);
        } else {
          finishBranch();
          this.worldGfx.beginPath();
          this.worldGfx.moveTo(sx, sy);
          drawing = true;
        }
        prevScreenY = sy;
      }
      finishBranch();
    };

    drawCurvePass(9, 0x38e8ff, 0.18);
    drawCurvePass(3, 0x7df9ff, 0.92);

    // 4. Data Shards
    for (const shard of this.shards) {
      if (shard.collected) continue;
      const sx = this.mathXToScreenX(shard.mathX);
      if (sx < -20 || sx > this.viewW + 20) continue;
      const sy = this.mathYToScreenY(shard.mathY) + Math.sin(this.animClock * 4 + shard.mathX) * 4;
      const r = 7;
      this.worldGfx.fillStyle(0x38e8ff, 0.25);
      this.worldGfx.fillCircle(sx, sy, r * 1.7);
      this.worldGfx.fillStyle(0x7df9ff, 0.95);
      this.worldGfx.fillTriangle(sx, sy - r, sx + r * 0.75, sy, sx, sy + r);
      this.worldGfx.fillTriangle(sx, sy - r, sx - r * 0.75, sy, sx, sy + r);
    }

    // 5. Vertical Asymptote Force Fields (glowing dashed red walls + bypass rift + golden near-miss zone)
    const labelStartIdx = sector.holes.length;
    sector.verticalAsymptotes.forEach((va, idx) => {
      const sx = this.mathXToScreenX(va.x);
      const lbl = this.featureLabels[labelStartIdx + idx];
      if (sx < -60 || sx > this.viewW + 60) {
        lbl?.setVisible(false);
        return;
      }
      lbl?.setVisible(true).setPosition(sx, top + 6);

      const gapTopY = this.mathYToScreenY(va.gapCenterY + va.gapHalfHeight);
      const gapBotY = this.mathYToScreenY(va.gapCenterY - va.gapHalfHeight);
      const pulse = 0.75 + 0.25 * Math.sin(this.animClock * 7 + idx);
      const wallAlpha = this.singularitiesRevealed ? 0.95 : 0.45;

      const drawRedBeam = (y1: number, y2: number) => {
        if (y2 <= y1) return;
        // Crimson outer energy glow
        this.worldGfx.lineStyle(18, 0xff2a55, 0.16 * pulse * wallAlpha);
        this.worldGfx.lineBetween(sx, y1, sx, y2);
        // Dashed laser core
        this.worldGfx.lineStyle(4, 0xff3b5c, wallAlpha);
        const dash = 14;
        const gap = 9;
        const scrollOff = (this.animClock * 55) % (dash + gap);
        for (let y = y1 - scrollOff; y < y2; y += dash + gap) {
          const segStart = Math.max(y1, y);
          const segEnd = Math.min(y2, y + dash);
          if (segEnd > segStart) {
            this.worldGfx.lineBetween(sx, segStart, sx, segEnd);
          }
        }
        // Bright white-pink center filament
        this.worldGfx.lineStyle(1.5, 0xffd0dc, 0.8 * wallAlpha);
        this.worldGfx.lineBetween(sx, y1, sx, y2);
      };

      drawRedBeam(top, gapTopY);
      drawRedBeam(gapBotY, bottom);

      // Golden near-miss clearance halo at the rift emitter tips
      this.worldGfx.fillStyle(0xffd15c, 0.22 * pulse);
      this.worldGfx.fillCircle(sx, gapTopY, 16);
      this.worldGfx.fillCircle(sx, gapBotY, 16);
      this.worldGfx.fillStyle(0xff3b5c, 1);
      this.worldGfx.fillCircle(sx, gapTopY, 6);
      this.worldGfx.fillCircle(sx, gapBotY, 6);

      // Cyan safe-rift chevron guide inside the gap
      const midGapY = (gapTopY + gapBotY) * 0.5;
      this.worldGfx.lineStyle(2, 0x38e8ff, 0.65 * pulse);
      this.worldGfx.lineBetween(sx - 8, midGapY - 10, sx + 4, midGapY);
      this.worldGfx.lineBetween(sx + 4, midGapY, sx - 8, midGapY + 10);
    });

    // 6. Removable Hole-Portals (hollow glowing rings)
    sector.holes.forEach((hole, idx) => {
      const sx = this.mathXToScreenX(hole.x);
      const sy = this.mathYToScreenY(hole.y);
      const sprite = this.portalSprites[idx];
      const lbl = this.featureLabels[idx];
      if (!sprite) return;
      const onScreen = sx > -80 && sx < this.viewW + 80;
      sprite.setVisible(onScreen);
      lbl?.setVisible(onScreen);
      if (!onScreen) return;

      const targetDiameter = Phaser.Math.Clamp(this.viewH * 0.135, 52, 86);
      sprite.setPosition(sx, sy);
      sprite.setScale(targetDiameter / 256);
      sprite.setRotation(this.animClock * 1.4);
      sprite.setAlpha(this.usedHoles.has(idx) ? 0.35 : 0.96);

      lbl?.setPosition(sx, sy - targetDiameter * 0.58);

      // Outer holographic pulse ring
      const pulseR = targetDiameter * (0.56 + 0.08 * Math.sin(this.animClock * 5));
      this.worldGfx.lineStyle(2.5, 0x38e8ff, 0.55);
      this.worldGfx.strokeCircle(sx, sy, pulseR);
    });

    // 7. Sector Exit Gate at xMax
    const exitX = this.mathXToScreenX(sector.xMax);
    if (exitX > -40 && exitX < this.viewW + 40) {
      this.worldGfx.lineStyle(12, 0x34d399, 0.22);
      this.worldGfx.lineBetween(exitX, top, exitX, bottom);
      this.worldGfx.lineStyle(3, 0x34d399, 0.9);
      this.worldGfx.lineBetween(exitX, top, exitX, bottom);
    }

    // 8. Cyan / Gold Skiff Ribbon Trail
    if (this.trail.length > 1) {
      for (let i = 1; i < this.trail.length; i++) {
        const p0 = this.trail[i - 1];
        const p1 = this.trail[i];
        const color = p1.warping ? 0x7df9ff : p1.boosted ? 0xffd15c : 0x38e8ff;
        const width = (p1.warping ? 9 : p1.boosted ? 7 : 4.5) * p1.alpha;
        this.trailGfx.lineStyle(width, color, p1.alpha * 0.78);
        this.trailGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
      }
    }

    // 9. Update Hover-Skiff position & pitch
    const skiffScreenX = this.mathXToScreenX(this.skiffX) + (this.boostTimer > 0 ? 14 : 0);
    const skiffScreenY = this.mathYToScreenY(this.skiffY);
    this.skiff.setPosition(skiffScreenX, skiffScreenY);
    const pitch = Phaser.Math.Clamp(-this.skiffVy * 0.055, -0.32, 0.32);
    this.skiff.setRotation(pitch);
    if (this.invulnTimer > 0 && this.phase === 'fly') {
      this.skiff.setAlpha(0.65 + 0.35 * Math.sin(this.animClock * 24));
    } else {
      this.skiff.setAlpha(1);
    }

    // 10. Spark particles
    for (const s of this.sparks) {
      const a = Math.max(0, s.life / s.maxLife);
      this.fxGfx.fillStyle(s.color, a);
      this.fxGfx.fillCircle(s.x, s.y, s.size * a);
    }
  }

  private getSpeedMultiplier(): number {
    if (this.warpTimer > 0) return 2.4;
    if (this.boostTimer > 0) return 1.55;
    return 1.0 + this.sectorIndex * 0.05;
  }

  private updateHighScore(): void {
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    const sector = this.getCurrentSector();
    const progress = Phaser.Math.Clamp(
      (this.skiffX - sector.xMin) / Math.max(0.01, sector.xMax - sector.xMin),
      0,
      1,
    );
    const screen = this.phase === 'title'
      ? 'title'
      : this.phase === 'gameover' || this.phase === 'victory'
        ? 'gameover'
        : 'playing';

    return {
      screen,
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      sectorIndex: this.sectorIndex,
      sectorCount: RATIONAL_SECTORS.length,
      progress,
      nearMissCount: this.nearMissCount,
      holeWarpCount: this.holeWarpCount,
      scanBonuses: this.scanBonuses,
      player: {
        x: Math.round(this.skiffX * 100) / 100,
        y: Math.round(this.skiffY * 100) / 100,
        vy: Math.round(this.skiffVy * 100) / 100,
        speedMultiplier: Math.round(this.getSpeedMultiplier() * 100) / 100,
        inWarp: this.warpTimer > 0,
        boosting: this.boostTimer > 0,
      },
    };
  }

  private syncUI(): void {
    if (!this.ui) return;
    this.ui.syncState(this.getStateSnapshot(), this.getCurrentSector());
  }
}
