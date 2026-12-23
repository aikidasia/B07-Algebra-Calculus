import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { STAGES } from '../stages';
import { SoundController } from '../audio';
import { GamePhase, GameScreen, RuleType, RunSummary, StageConfig, TelemetrySnapshot } from '../types';

interface PulseRipple {
  originT: number;
  radiusT: number;
  maxRadiusT: number;
  color: number;
  alpha: number;
}

interface RuntimeSpike {
  t: number;
  severity: number;
  state: 'pending' | 'warning' | 'smoothed' | 'hit';
  distortion: number;
  sprite?: Phaser.GameObjects.Image;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface TrackBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
  xMin: number;
  xMax: number;
}

const TANGENT_LOCK_TOLERANCE = 0.055;
const SHIELD_DURATION_SEC = 1.15;
const SHIELD_COOLDOWN_SEC = 1.35;

export class TrackScene extends Phaser.Scene {
  private bus!: EventEmitter;
  private sfx!: SoundController;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private gfx!: Phaser.GameObjects.Graphics;
  private maglevSprite!: Phaser.GameObjects.Image;
  private labelP!: Phaser.GameObjects.Text;
  private labelQ!: Phaser.GameObjects.Text;
  private labelDt!: Phaser.GameObjects.Text;
  private labelDx!: Phaser.GameObjects.Text;
  private labelSlope!: Phaser.GameObjects.Text;
  private labelAxisT!: Phaser.GameObjects.Text;
  private labelAxisX!: Phaser.GameObjects.Text;

  private screen: GameScreen = 'title';
  private phase: GamePhase = 'title';
  private stageIndex = 0;
  private score = 0;
  private stability = 100;

  private dt = 1.6;
  private tangentLocked = false;
  private tangentLockDelay = 0;
  private launchDelay = 0;

  private trainT = 0;
  private demoT = 0;
  private shieldTimer = 0;
  private shieldCooldown = 0;
  private hitFlashTimer = 0;
  private shakeTimer = 0;
  private elapsedSec = 0;

  private draggingQ = false;
  private lastTickDt = 1.6;
  private spikesAbsorbed = 0;

  private spikes: RuntimeSpike[] = [];
  private ripples: PulseRipple[] = [];
  private sparks: TrailSpark[] = [];
  private bounds: TrackBounds = {
    left: 70,
    right: 1210,
    top: 120,
    bottom: 580,
    width: 1140,
    height: 460,
    xMin: 0,
    xMax: 30,
  };

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private prevGamepadA = false;

  constructor() {
    super({ key: 'TrackScene' });
  }

  public bindServices(bus: EventEmitter, sfx: SoundController): void {
    this.bus = bus;
    this.sfx = sfx;
  }

  public preload(): void {
    this.load.image('maglev_bg', 'assets/backgrounds/maglev_bg.png');
    this.load.image('maglev_train', 'assets/sprites/maglev_train.png');
    this.load.image('storm_pylon', 'assets/sprites/storm_pylon.png');
  }

  public create(): void {
    // Reset per-run flags cleanly on scene create/restart
    const initialStage = this.getCurrentStage();
    this.dt = initialStage.initialDt;
    this.lastTickDt = initialStage.initialDt;
    this.tangentLocked = false;
    this.tangentLockDelay = 0;
    this.launchDelay = 0;
    this.shieldTimer = 0;
    this.shieldCooldown = 0;
    this.hitFlashTimer = 0;
    this.shakeTimer = 0;
    this.draggingQ = false;
    this.ripples = [];
    this.sparks = [];
    this.spikes = [];
    this.elapsedSec = 0;
    this.demoT = 0;

    const w = this.scale.width;
    const h = this.scale.height;

    // Parallax seamless horizontal background
    this.bgTile = this.add.tileSprite(0, 0, w, h, 'maglev_bg').setOrigin(0, 0).setDepth(0);
    this.fitBackground(w, h);

    // Subtle dark atmosphere veil so glowing curve tracks pop with crisp contrast
    this.gfx = this.add.graphics().setDepth(5);

    // Maglev train sprite (512x128, facing right)
    this.maglevSprite = this.add
      .image(0, 0, 'maglev_train')
      .setOrigin(0.5, 0.72)
      .setDepth(14)
      .setVisible(true);

    const fontStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e0f2fe',
      backgroundColor: 'rgba(6, 13, 28, 0.78)',
      padding: { x: 6, y: 3 },
    };

    this.labelP = this.add.text(0, 0, 'P(t₀)', { ...fontStyle, color: '#67e8f9' }).setOrigin(0.5, 1).setDepth(20);
    this.labelQ = this.add.text(0, 0, 'Q(t₀+Δt)', { ...fontStyle, color: '#fbbf24' }).setOrigin(0.5, 1).setDepth(20);
    this.labelDt = this.add.text(0, 0, 'Δt', { ...fontStyle, color: '#fbbf24' }).setOrigin(0.5, 0).setDepth(18);
    this.labelDx = this.add.text(0, 0, 'Δx', { ...fontStyle, color: '#38bdf8' }).setOrigin(0, 0.5).setDepth(18);
    this.labelSlope = this.add
      .text(0, 0, '', { ...fontStyle, fontSize: '14px', color: '#34d399' })
      .setOrigin(0.5, 1)
      .setDepth(21);
    this.labelAxisT = this.add
      .text(0, 0, 'TIME  t (s)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(1, 0)
      .setDepth(12);
    this.labelAxisX = this.add
      .text(0, 0, 'POSITION  x(t)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0, 1)
      .setDepth(12);

    // Input setup
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.keySpace = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyA = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('pointerupoutside', this.handlePointerUp, this);

    this.scale.on('resize', this.onResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.onResize, this);
      this.clearSpikeSprites();
    });

    this.computeBounds(w, h);
    this.updateMaglevScale(w, h);
    this.emitTelemetry();
    this.bus.emit('scene:ready');
  }

  private fitBackground(w: number, h: number): void {
    if (!this.bgTile) return;
    this.bgTile.setSize(w, h);
    const tex = this.textures.get('maglev_bg');
    const srcH = tex?.getSourceImage()?.height || 1024;
    const scaleY = h / srcH;
    this.bgTile.setTileScale(scaleY, scaleY);
  }

  private updateMaglevScale(w: number, h: number): void {
    if (!this.maglevSprite) return;
    const compact = h < 480 || w < 700;
    const targetW = compact ? 104 : 146;
    const scale = targetW / 512;
    this.maglevSprite.setScale(scale);
  }

  private onResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;
    const h = gameSize.height;
    this.fitBackground(w, h);
    this.updateMaglevScale(w, h);
    this.computeBounds(w, h);
  }

  public getCurrentStage(): StageConfig {
    return STAGES[Math.max(0, Math.min(STAGES.length - 1, this.stageIndex))];
  }

  private computeBounds(w: number, h: number): void {
    const stage = this.getCurrentStage();
    const compact = h < 480;
    const topPad = compact ? 86 : 126;
    const bottomPad = compact ? 92 : 148;
    const sidePad = w < 640 ? 34 : 68;

    let xMin = Infinity;
    let xMax = -Infinity;
    const samples = 80;
    for (let i = 0; i <= samples; i++) {
      const t = stage.tMin + (stage.tMax - stage.tMin) * (i / samples);
      const val = stage.xFn(t);
      if (val < xMin) xMin = val;
      if (val > xMax) xMax = val;
    }
    const span = Math.max(1, xMax - xMin);
    xMin -= span * 0.14;
    xMax += span * 0.18;

    this.bounds = {
      left: sidePad,
      right: Math.max(sidePad + 200, w - sidePad),
      top: topPad,
      bottom: Math.max(topPad + 120, h - bottomPad),
      width: Math.max(200, w - sidePad * 2),
      height: Math.max(120, h - topPad - bottomPad),
      xMin,
      xMax,
    };
  }

  private tToScreenX(t: number): number {
    const stage = this.getCurrentStage();
    const u = (t - stage.tMin) / (stage.tMax - stage.tMin);
    return this.bounds.left + u * this.bounds.width;
  }

  private screenXToT(px: number): number {
    const stage = this.getCurrentStage();
    const u = (px - this.bounds.left) / this.bounds.width;
    return stage.tMin + u * (stage.tMax - stage.tMin);
  }

  private xToScreenY(xVal: number): number {
    const u = (xVal - this.bounds.xMin) / (this.bounds.xMax - this.bounds.xMin);
    return this.bounds.bottom - u * this.bounds.height;
  }

  private curvePoint(t: number, withDistortion = true): { x: number; y: number } {
    const stage = this.getCurrentStage();
    let xVal = stage.xFn(t);
    if (withDistortion && this.spikes.length > 0) {
      const span = this.bounds.xMax - this.bounds.xMin;
      for (const sp of this.spikes) {
        if (sp.distortion > 0.005) {
          const dist = t - sp.t;
          const env = Math.exp(-(dist * dist) / 0.12);
          if (env > 0.01) {
            xVal += Math.sin(dist * 24 + this.elapsedSec * 22) * env * sp.distortion * sp.severity * span * 0.06;
          }
        }
      }
    }
    return { x: this.tToScreenX(t), y: this.xToScreenY(xVal) };
  }

  private screenSlopeAngle(t: number): number {
    const eps = 0.002;
    const p1 = this.curvePoint(t - eps, false);
    const p2 = this.curvePoint(t + eps, false);
    return Math.atan2(p2.y - p1.y, p2.x - p1.x);
  }

  // --- Public Game Actions (called by UI & window.game) ---

  public startNewCampaign(): void {
    this.score = 0;
    this.loadStage(0);
  }

  public loadStage(index: number): void {
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, index));
    const stage = this.getCurrentStage();

    this.screen = 'playing';
    this.phase = 'secant';
    this.dt = stage.initialDt;
    this.lastTickDt = stage.initialDt;
    this.tangentLocked = false;
    this.tangentLockDelay = 0;
    this.launchDelay = 0;
    this.trainT = stage.tMin;
    this.stability = 100;
    this.shieldTimer = 0;
    this.shieldCooldown = 0;
    this.hitFlashTimer = 0;
    this.shakeTimer = 0;
    this.spikesAbsorbed = 0;
    this.draggingQ = false;
    this.ripples = [];
    this.sparks = [];

    this.clearSpikeSprites();
    this.spikes = stage.spikes.map((s) => ({
      t: s.t,
      severity: s.severity,
      state: 'pending',
      distortion: 0,
    }));

    this.computeBounds(this.scale.width, this.scale.height);
    this.maglevSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.bus.emit('stage:loaded', stage);
    this.emitTelemetry();
  }

  public setDt(nextDt: number): void {
    if (this.phase !== 'secant' || this.tangentLocked) return;
    const stage = this.getCurrentStage();
    const minDt = -(stage.tAnchor - stage.tMin - 0.12);
    const maxDt = stage.tMax - stage.tAnchor - 0.12;
    this.dt = Math.max(minDt, Math.min(maxDt, nextDt));

    if (Math.abs(this.dt - this.lastTickDt) >= 0.08) {
      this.lastTickDt = this.dt;
      const closeness = 1 - Math.min(1, Math.abs(this.dt) / Math.max(0.5, Math.abs(stage.initialDt)));
      this.sfx.playSliderTick(closeness);
    }

    if (Math.abs(this.dt) <= TANGENT_LOCK_TOLERANCE) {
      this.lockTangent();
    }
    this.emitTelemetry();
  }

  private lockTangent(): void {
    if (this.tangentLocked) return;
    const stage = this.getCurrentStage();
    this.dt = 0;
    this.tangentLocked = true;
    this.draggingQ = false;
    this.score += 250;
    this.tangentLockDelay = 0.85;

    this.sfx.playTangentLock();
    this.spawnPulseRipple(stage.tAnchor, 0x34d399, stage.tMax - stage.tMin);
    this.spawnPulseRipple(stage.tAnchor, 0x22d3ee, (stage.tMax - stage.tMin) * 0.75);
    this.bus.emit('banner', {
      text: `TANGENT LOCKED!  v(${stage.tAnchor.toFixed(1)}) = ${stage.vFn(stage.tAnchor).toFixed(2)} m/s  (+250)`,
      variant: 'success',
    });
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(18);
      } catch {
        // ignore
      }
    }
  }

  public selectRule(rule: RuleType): void {
    if (this.phase !== 'rule_select') return;
    const stage = this.getCurrentStage();
    this.sfx.playClick();
    if (rule === stage.ruleType) {
      this.score += 150;
      this.sfx.playCorrect();
      this.bus.emit('rule:feedback', { rule, ok: true });
      this.bus.emit('banner', {
        text: `${stage.ruleName.toUpperCase()} MODULE ENGAGED (+150)`,
        variant: 'success',
      });
      this.phase = 'formula_select';
      this.emitTelemetry();
    } else {
      this.sfx.playWrong();
      this.bus.emit('rule:feedback', { rule, ok: false });
      this.bus.emit('banner', {
        text: `Mismatch! Inspect the structure of ${stage.equationDisplay}`,
        variant: 'danger',
      });
    }
  }

  public selectFormula(id: string): void {
    if (this.phase !== 'formula_select') return;
    const stage = this.getCurrentStage();
    const opt = stage.formulaOptions.find((o) => o.id === id);
    if (!opt) return;
    this.sfx.playClick();

    if (opt.correct) {
      this.score += 250;
      this.sfx.playCorrect();
      this.bus.emit('formula:feedback', { id, ok: true });
      this.spawnPulseRipple(stage.tMin, 0x22d3ee, stage.tMax - stage.tMin);
      this.bus.emit('banner', {
        text: `VELOCITY CONTROLLER LOCKED (+250) — LAUNCHING MAGLEV!`,
        variant: 'success',
      });
      this.beginLaunch();
    } else {
      this.sfx.playWrong();
      this.bus.emit('formula:feedback', { id, ok: false });
      this.bus.emit('banner', { text: opt.hint, variant: 'danger' });
    }
  }

  private beginLaunch(): void {
    const stage = this.getCurrentStage();
    this.phase = 'launch';
    this.trainT = stage.tMin;
    this.launchDelay = 0.65;
    this.sfx.playLaunch();
    this.spawnSpikeSprites();
    this.emitTelemetry();
  }

  public triggerShield(): void {
    if (this.phase !== 'running' && this.phase !== 'launch') return;
    if (this.shieldTimer > 0 || this.shieldCooldown > 0) return;

    this.shieldTimer = SHIELD_DURATION_SEC;
    this.shieldCooldown = SHIELD_DURATION_SEC + SHIELD_COOLDOWN_SEC;
    this.sfx.playShieldDeploy();
    this.spawnPulseRipple(this.trainT, 0x67e8f9, 1.3);
    this.emitTelemetry();
  }

  public nextStage(): void {
    if (this.stageIndex + 1 < STAGES.length) {
      this.loadStage(this.stageIndex + 1);
    } else {
      this.startNewCampaign();
    }
  }

  public restartStage(): void {
    this.loadStage(this.stageIndex);
  }

  private clearSpikeSprites(): void {
    for (const sp of this.spikes) {
      if (sp.sprite) {
        sp.sprite.destroy();
        sp.sprite = undefined;
      }
    }
  }

  private spawnSpikeSprites(): void {
    this.clearSpikeSprites();
    const compact = this.scale.height < 480;
    const scale = compact ? 0.22 : 0.28;
    for (const sp of this.spikes) {
      const pt = this.curvePoint(sp.t, false);
      const drone = this.add
        .image(pt.x, Math.max(this.bounds.top + 22, pt.y - 64), 'storm_pylon')
        .setScale(scale)
        .setDepth(13)
        .setAlpha(0.92);
      sp.sprite = drone;
    }
  }

  private spawnPulseRipple(originT: number, color: number, maxRadiusT: number): void {
    this.ripples.push({
      originT,
      radiusT: 0.02,
      maxRadiusT,
      color,
      alpha: 1,
    });
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.3,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  // --- Pointer Interaction ---

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    this.sfx.unlockAndStartBgm();

    if (this.phase === 'secant' && !this.tangentLocked) {
      const stage = this.getCurrentStage();
      const qPt = this.curvePoint(stage.tAnchor + this.dt, false);
      const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, qPt.x, qPt.y);
      // Generous hit area on node Q or anywhere inside the track graph area
      const inTrack =
        pointer.x >= this.bounds.left - 24 &&
        pointer.x <= this.bounds.right + 24 &&
        pointer.y >= this.bounds.top - 24 &&
        pointer.y <= this.bounds.bottom + 24;
      if (dist <= 64 || inTrack) {
        this.draggingQ = true;
        const targetT = this.screenXToT(pointer.x);
        this.setDt(targetT - stage.tAnchor);
      }
    } else if (this.phase === 'running' || this.phase === 'launch') {
      // Tap anywhere on the canvas to deploy Derivative Shield
      this.triggerShield();
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingQ || this.phase !== 'secant' || this.tangentLocked) return;
    const stage = this.getCurrentStage();
    const targetT = this.screenXToT(pointer.x);
    this.setDt(targetT - stage.tAnchor);
  }

  private handlePointerUp(): void {
    this.draggingQ = false;
  }

  // --- Simulation Step (called by Phaser update() and deterministic window.game.sim()) ---

  public override update(_time: number, deltaMs: number): void {
    const dtSec = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    this.stepSimulation(dtSec);
  }

  public stepSimulation(dtSec: number): void {
    this.elapsedSec += dtSec;
    const stage = this.getCurrentStage();

    // Keyboard & hardware gamepad polling
    this.handleContinuousInput(dtSec);

    // Background subtle parallax
    if (this.bgTile) {
      const scrollSpd = this.phase === 'running' ? 75 : this.screen === 'title' ? 28 : 10;
      this.bgTile.tilePositionX += scrollSpd * dtSec;
    }

    if (this.screen === 'title') {
      this.demoT += dtSec * 0.65;
      if (this.demoT > stage.tMax) this.demoT = stage.tMin;
    }

    if (this.phase === 'secant' && this.tangentLocked) {
      this.tangentLockDelay -= dtSec;
      if (this.tangentLockDelay <= 0) {
        this.phase = 'rule_select';
        this.emitTelemetry();
      }
    } else if (this.phase === 'launch') {
      this.launchDelay -= dtSec;
      if (this.launchDelay <= 0) {
        this.phase = 'running';
        this.emitTelemetry();
      }
    } else if (this.phase === 'running') {
      const rate = (stage.tMax - stage.tMin) / stage.runDurationSec;
      this.trainT += rate * dtSec;

      if (this.shieldTimer > 0) {
        this.shieldTimer = Math.max(0, this.shieldTimer - dtSec);
      }
      if (this.shieldCooldown > 0) {
        this.shieldCooldown = Math.max(0, this.shieldCooldown - dtSec);
      }
      if (this.hitFlashTimer > 0) {
        this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dtSec);
        if (this.hitFlashTimer <= 0) {
          this.maglevSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dtSec);
      }

      // Emit thruster trail sparks
      const trainPt = this.curvePoint(Math.min(this.trainT, stage.tMax), true);
      if (Math.random() < 0.75) {
        this.sparks.push({
          x: trainPt.x - 24 + (Math.random() - 0.5) * 8,
          y: trainPt.y + 4 + (Math.random() - 0.5) * 6,
          vx: -60 - Math.random() * 70,
          vy: (Math.random() - 0.5) * 28,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.16,
          color: this.shieldTimer > 0 ? 0x34d399 : 0x22d3ee,
          size: 2.2 + Math.random() * 2,
        });
      }

      // Evaluate magnetic storm spikes
      for (const sp of this.spikes) {
        const distT = sp.t - this.trainT;
        if (sp.state === 'pending' && distT <= 1.15) {
          sp.state = 'warning';
        }
        if (sp.state === 'warning') {
          sp.distortion = Math.min(1, sp.distortion + dtSec * 2.4);
          if (Math.abs(distT) <= 0.16) {
            if (this.shieldTimer > 0) {
              sp.state = 'smoothed';
              this.spikesAbsorbed += 1;
              this.score += 200;
              this.sfx.playShieldAbsorb();
              this.spawnPulseRipple(sp.t, 0x34d399, 2.2);
              const spPt = this.curvePoint(sp.t, false);
              this.spawnSparks(spPt.x, spPt.y, 0x34d399, 16);
              this.bus.emit('banner', {
                text: 'DERIVATIVE SHIELD SMOOTHED SPIKE! (+200)',
                variant: 'success',
              });
            } else if (distT <= 0.04) {
              sp.state = 'hit';
              this.stability = Math.max(0, this.stability - 25);
              this.hitFlashTimer = 0.22;
              this.shakeTimer = 0.25;
              this.maglevSprite.setTint(0xff3366).setTintMode(Phaser.TintModes.FILL);
              this.sfx.playStormZap();
              const spPt = this.curvePoint(sp.t, false);
              this.spawnSparks(spPt.x, spPt.y, 0xf43f5e, 18);
              this.bus.emit('banner', {
                text: 'VOLTAGE SPIKE HIT! STABILITY −25%',
                variant: 'danger',
              });
              if (this.stability <= 0) {
                this.finishRun(false);
                break;
              }
            }
          }
        } else if (sp.state === 'smoothed' || sp.state === 'hit') {
          sp.distortion = Math.max(0, sp.distortion - dtSec * 3.5);
        }
      }

      if (this.phase === 'running' && this.trainT >= stage.tMax) {
        this.trainT = stage.tMax;
        this.finishRun(true);
      }

      this.emitTelemetry();
    }

    // Update pulse ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radiusT += dtSec * 4.2;
      r.alpha = Math.max(0, 1 - r.radiusT / r.maxRadiusT);
      if (r.radiusT >= r.maxRadiusT) {
        this.ripples.splice(i, 1);
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dtSec;
      s.x += s.vx * dtSec;
      s.y += s.vy * dtSec;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }

    this.renderTrackVisuals();
  }

  private handleContinuousInput(dtSec: number): void {
    if (this.phase === 'secant' && !this.tangentLocked) {
      let dir = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) dir -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) dir += 1;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad && Math.abs(pad.axes[0] || 0) > 0.2) {
        dir += Math.sign(pad.axes[0]);
      }

      if (dir !== 0) {
        this.setDt(this.dt + dir * dtSec * 1.15);
      }
    } else if (this.phase === 'running' || this.phase === 'launch') {
      if (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) {
        this.triggerShield();
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      const aPressed = Boolean(pad?.buttons?.[0]?.pressed);
      if (aPressed && !this.prevGamepadA) {
        this.triggerShield();
      }
      this.prevGamepadA = aPressed;
    }
  }

  private finishRun(passed: boolean): void {
    const stage = this.getCurrentStage();
    if (passed) {
      this.score += Math.round(this.stability * 3);
      this.sfx.playStageClear();
      const isFinal = this.stageIndex >= STAGES.length - 1;
      this.phase = isFinal ? 'victory' : 'stage_clear';
      this.screen = isFinal ? 'gameover' : 'playing';
      const summary: RunSummary = {
        passed: true,
        isFinalStage: isFinal,
        stageIndex: this.stageIndex,
        stageName: stage.name,
        exactVelocity: stage.vFn(stage.tAnchor),
        spikesAbsorbed: this.spikesAbsorbed,
        spikesTotal: this.spikes.length,
        stability: this.stability,
        score: this.score,
        ruleName: stage.ruleName,
        derivativeDisplay: stage.derivativeDisplay,
      };
      this.bus.emit('run:summary', summary);
    } else {
      this.phase = 'stage_fail';
      this.screen = 'gameover';
      const summary: RunSummary = {
        passed: false,
        isFinalStage: false,
        stageIndex: this.stageIndex,
        stageName: stage.name,
        exactVelocity: stage.vFn(stage.tAnchor),
        spikesAbsorbed: this.spikesAbsorbed,
        spikesTotal: this.spikes.length,
        stability: 0,
        score: this.score,
        ruleName: stage.ruleName,
        derivativeDisplay: stage.derivativeDisplay,
      };
      this.bus.emit('run:summary', summary);
    }
    this.emitTelemetry();
  }

  // --- Rendering ---

  private renderTrackVisuals(): void {
    const g = this.gfx;
    g.clear();

    const stage = this.getCurrentStage();
    const b = this.bounds;
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;

    // Subtle dark gradient backdrop plate over the track area for high readability
    g.fillStyle(0x050b18, 0.52);
    g.fillRoundedRect(b.left - 18, b.top - 14, b.width + 36, b.height + 28, 12);
    g.lineStyle(1, 0x22d3ee, 0.18);
    g.strokeRoundedRect(b.left - 18, b.top - 14, b.width + 36, b.height + 28, 12);

    // Coordinate grid
    g.lineStyle(1, 0x38bdf8, 0.1);
    const cols = 10;
    for (let i = 0; i <= cols; i++) {
      const gx = b.left + (b.width * i) / cols;
      g.lineBetween(gx, b.top, gx, b.bottom);
    }
    const rows = 5;
    for (let j = 0; j <= rows; j++) {
      const gy = b.top + (b.height * j) / rows;
      g.lineBetween(b.left, gy, b.right, gy);
    }

    // Main axes
    g.lineStyle(1.5, 0x67e8f9, 0.35);
    g.lineBetween(b.left, b.bottom, b.right, b.bottom);
    g.lineBetween(b.left, b.top, b.left, b.bottom);

    this.labelAxisT.setPosition(b.right, b.bottom + 5).setVisible(this.screen !== 'title');
    this.labelAxisX.setPosition(b.left + 6, b.top - 2).setVisible(this.screen !== 'title');

    // Draw glowing curve track x(t)
    const steps = 110;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = stage.tMin + ((stage.tMax - stage.tMin) * i) / steps;
      const p = this.curvePoint(t, true);
      pts.push({ x: p.x + shakeX, y: p.y + shakeY });
    }

    // Outer neon bloom
    g.lineStyle(12, 0x06b6d4, 0.16);
    this.strokePolyline(g, pts);
    // Mid luminous rail
    g.lineStyle(5, 0x22d3ee, 0.65);
    this.strokePolyline(g, pts);
    // Crisp bright core
    g.lineStyle(2, 0xe0f2fe, 0.95);
    this.strokePolyline(g, pts);

    // Subtle track sleepers/nodes along curve
    g.fillStyle(0x67e8f9, 0.45);
    for (let i = 0; i <= steps; i += 10) {
      g.fillCircle(pts[i].x, pts[i].y, 2.5);
    }

    // Draw clean pulse ripples propagating along the curve
    for (const r of this.ripples) {
      for (const side of [-1, 1]) {
        const rt = r.originT + side * r.radiusT;
        if (rt >= stage.tMin && rt <= stage.tMax) {
          const rp = this.curvePoint(rt, false);
          g.lineStyle(3, r.color, r.alpha * 0.9);
          g.strokeCircle(rp.x + shakeX, rp.y + shakeY, 10 + (1 - r.alpha) * 18);
          g.fillStyle(r.color, r.alpha * 0.85);
          g.fillCircle(rp.x + shakeX, rp.y + shakeY, 5);
        }
      }
      // Also highlight the swept arc segment subtly
      const segA = Math.max(stage.tMin, r.originT - r.radiusT);
      const segB = Math.min(stage.tMax, r.originT + r.radiusT);
      const ripplePts: { x: number; y: number }[] = [];
      for (let k = 0; k <= 24; k++) {
        const tt = segA + ((segB - segA) * k) / 24;
        const pp = this.curvePoint(tt, false);
        ripplePts.push({ x: pp.x + shakeX, y: pp.y + shakeY });
      }
      g.lineStyle(6, r.color, r.alpha * 0.45);
      this.strokePolyline(g, ripplePts);
    }

    // Phase-specific overlays
    const showSecantUI =
      this.screen !== 'title' &&
      (this.phase === 'secant' || this.phase === 'rule_select' || this.phase === 'formula_select');

    if (showSecantUI) {
      this.renderSecantAndTangent(g, stage, shakeX, shakeY);
    } else {
      this.labelP.setVisible(false);
      this.labelQ.setVisible(false);
      this.labelDt.setVisible(false);
      this.labelDx.setVisible(false);
      this.labelSlope.setVisible(false);
    }

    // Storm pylon drones & voltage arcs
    if (this.phase === 'launch' || this.phase === 'running') {
      this.renderStormSpikes(g, shakeX, shakeY);
    }

    // Maglev train placement & live tangent laser beam
    const activeT =
      this.screen === 'title'
        ? this.demoT
        : this.phase === 'running' || this.phase === 'launch' || this.phase === 'stage_clear' || this.phase === 'victory'
          ? Math.min(stage.tMax, this.trainT)
          : stage.tMin + 0.25;

    const trainPt = this.curvePoint(activeT, true);
    const angle = this.screenSlopeAngle(activeT);
    this.maglevSprite.setPosition(trainPt.x + shakeX, trainPt.y + shakeY);
    this.maglevSprite.setRotation(angle);
    this.maglevSprite.setVisible(true);

    // Live dynamic tangent beam extending from the maglev train during test run or title demo
    if (this.screen === 'title' || this.phase === 'running' || this.phase === 'launch') {
      const beamLen = this.scale.width < 700 ? 115 : 175;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const bx1 = trainPt.x + shakeX - cos * beamLen * 0.65;
      const by1 = trainPt.y + shakeY - sin * beamLen * 0.65;
      const bx2 = trainPt.x + shakeX + cos * beamLen;
      const by2 = trainPt.y + shakeY + sin * beamLen;

      const beamColor = this.shieldTimer > 0 ? 0x34d399 : 0x38bdf8;
      g.lineStyle(5, beamColor, 0.22);
      g.lineBetween(bx1, by1, bx2, by2);
      g.lineStyle(2, beamColor, 0.85);
      g.lineBetween(bx1, by1, bx2, by2);
    }

    // Derivative Shield dome around maglev train
    if (this.shieldTimer > 0) {
      const pulse = 0.85 + 0.15 * Math.sin(this.elapsedSec * 24);
      const r = (this.scale.height < 480 ? 52 : 68) * pulse;
      const cx = trainPt.x + shakeX;
      const cy = trainPt.y + shakeY - 6;

      g.fillStyle(0x22d3ee, 0.16);
      g.fillCircle(cx, cy, r);
      g.lineStyle(3, 0x34d399, 0.9);
      g.strokeCircle(cx, cy, r);
      g.lineStyle(1.5, 0xa7f3d0, 0.7);
      this.strokeHexagon(g, cx, cy, r * 0.84, this.elapsedSec * 1.4);
    }

    // Render thruster & impact sparks
    for (const s of this.sparks) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      g.fillStyle(s.color, alpha);
      g.fillCircle(s.x, s.y, s.size * alpha);
    }
  }

  private renderSecantAndTangent(
    g: Phaser.GameObjects.Graphics,
    stage: StageConfig,
    shakeX: number,
    shakeY: number,
  ): void {
    const t0 = stage.tAnchor;
    const t1 = t0 + this.dt;
    const pPt = this.curvePoint(t0, false);
    const qPt = this.curvePoint(t1, false);
    const px = pPt.x + shakeX;
    const py = pPt.y + shakeY;
    const qx = qPt.x + shakeX;
    const qy = qPt.y + shakeY;

    const locked = this.tangentLocked;
    const lineColor = locked ? 0x34d399 : 0xfbbf24;

    // Extended secant or tangent beam
    let dirX = qx - px;
    let dirY = qy - py;
    if (locked || Math.hypot(dirX, dirY) < 2) {
      const ang = this.screenSlopeAngle(t0);
      dirX = Math.cos(ang);
      dirY = Math.sin(ang);
    } else {
      const len = Math.hypot(dirX, dirY);
      dirX /= len;
      dirY /= len;
    }

    const ext = Math.max(this.bounds.width * 0.42, 240);
    g.lineStyle(8, lineColor, 0.18);
    g.lineBetween(px - dirX * ext, py - dirY * ext, px + dirX * ext, py + dirY * ext);
    g.lineStyle(2.5, lineColor, 0.95);
    g.lineBetween(px - dirX * ext, py - dirY * ext, px + dirX * ext, py + dirY * ext);

    // Δt / Δx right triangle when Δt is visible
    if (!locked && Math.abs(qx - px) > 16) {
      g.fillStyle(0xfbbf24, 0.1);
      g.fillTriangle(px, py, qx, py, qx, qy);

      g.lineStyle(1.5, 0xfbbf24, 0.75);
      g.lineBetween(px, py, qx, py);
      g.lineStyle(1.5, 0x38bdf8, 0.75);
      g.lineBetween(qx, py, qx, qy);

      this.labelDt
        .setText(`Δt = ${this.dt.toFixed(2)}`)
        .setPosition((px + qx) * 0.5, py + 6)
        .setVisible(true);

      const dxVal = stage.xFn(t1) - stage.xFn(t0);
      this.labelDx
        .setText(`Δx = ${dxVal.toFixed(2)}`)
        .setPosition(qx + (qx >= px ? 8 : -78), (py + qy) * 0.5)
        .setVisible(true);
    } else {
      this.labelDt.setVisible(false);
      this.labelDx.setVisible(false);
    }

    // Anchor node P(t0)
    const pulseP = 1 + 0.14 * Math.sin(this.elapsedSec * 5);
    g.lineStyle(2.5, 0x22d3ee, 0.95);
    g.strokeCircle(px, py, 14 * pulseP);
    g.fillStyle(0x67e8f9, 1);
    g.fillCircle(px, py, 6);

    this.labelP
      .setText(`P(t₀=${t0.toFixed(1)})`)
      .setPosition(px, py - 20)
      .setVisible(true);

    // Movable node Q(t0 + Δt)
    if (!locked) {
      const pulseQ = 1 + 0.16 * Math.sin(this.elapsedSec * 7);
      g.fillStyle(0xfbbf24, 0.22);
      g.fillCircle(qx, qy, 24 * pulseQ);
      g.lineStyle(3, 0xfbbf24, 1);
      g.strokeCircle(qx, qy, 15);
      g.fillStyle(0xfef3c7, 1);
      g.fillCircle(qx, qy, 6.5);

      this.labelQ
        .setText(`Q (DRAG → P)`)
        .setPosition(qx, qy - 24)
        .setVisible(true);
      this.labelSlope.setVisible(false);
    } else {
      this.labelQ.setVisible(false);
      this.labelSlope
        .setText(`TANGENT LOCKED  v(${t0.toFixed(1)}) = ${stage.vFn(t0).toFixed(2)}`)
        .setPosition(px, py - 46)
        .setVisible(true);
    }
  }

  private renderStormSpikes(g: Phaser.GameObjects.Graphics, shakeX: number, shakeY: number): void {
    for (const sp of this.spikes) {
      const pt = this.curvePoint(sp.t, false);
      const droneY = Math.max(this.bounds.top + 22, pt.y - 62);
      const hover = Math.sin(this.elapsedSec * 5 + sp.t * 3) * 5;

      if (sp.sprite) {
        sp.sprite.setPosition(pt.x + shakeX, droneY + hover + shakeY);
        if (sp.state === 'smoothed') {
          sp.sprite.setAlpha(0.28).setTint(0x34d399);
        } else if (sp.state === 'hit') {
          sp.sprite.setAlpha(0.45).setTint(0xf43f5e);
        } else if (sp.state === 'warning') {
          sp.sprite.setAlpha(1).clearTint();
        } else {
          sp.sprite.setAlpha(0.75).clearTint();
        }
      }

      if (sp.state === 'warning') {
        // Electric magenta/amber warning telegraph beam + lightning bolt
        const flash = 0.55 + 0.45 * Math.sin(this.elapsedSec * 30);
        g.lineStyle(12, 0xf43f5e, 0.18 * flash);
        g.lineBetween(pt.x + shakeX, droneY + hover + 16, pt.x + shakeX, pt.y + shakeY);

        g.lineStyle(2.5, 0xfb7185, 0.95);
        let ly = droneY + hover + 16;
        let lx = pt.x + shakeX;
        const segments = 5;
        for (let k = 1; k <= segments; k++) {
          const ny = Phaser.Math.Linear(droneY + hover + 16, pt.y + shakeY, k / segments);
          const nx = pt.x + shakeX + (k < segments ? (Math.random() - 0.5) * 18 : 0);
          g.lineBetween(lx, ly, nx, ny);
          lx = nx;
          ly = ny;
        }

        // Danger target ring on rail
        g.lineStyle(2.5, 0xf43f5e, 0.9 * flash);
        g.strokeCircle(pt.x + shakeX, pt.y + shakeY, 16 + flash * 8);
      }
    }
  }

  private strokePolyline(g: Phaser.GameObjects.Graphics, pts: { x: number; y: number }[]): void {
    if (pts.length < 2) return;
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
  }

  private strokeHexagon(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    radius: number,
    rot: number,
  ): void {
    g.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      const hx = cx + Math.cos(a) * radius;
      const hy = cy + Math.sin(a) * radius;
      if (i === 0) g.moveTo(hx, hy);
      else g.lineTo(hx, hy);
    }
    g.strokePath();
  }

  public getTelemetry(): TelemetrySnapshot {
    const stage = this.getCurrentStage();
    const t0 = stage.tAnchor;
    const avgSlope =
      Math.abs(this.dt) > 0.0005
        ? (stage.xFn(t0 + this.dt) - stage.xFn(t0)) / this.dt
        : stage.vFn(t0);
    const evalT = this.phase === 'running' || this.phase === 'launch' ? this.trainT : t0;
    const instSlope = stage.vFn(evalT);
    const accel = stage.aFn(evalT);
    const shieldCharge =
      this.shieldTimer > 0
        ? this.shieldTimer / SHIELD_DURATION_SEC
        : this.shieldCooldown > 0
          ? 1 - this.shieldCooldown / SHIELD_COOLDOWN_SEC
          : 1;

    return {
      screen: this.screen,
      phase: this.phase,
      stageIndex: this.stageIndex,
      stageCount: STAGES.length,
      stageName: stage.name,
      equationDisplay: stage.equationDisplay,
      derivativeDisplay: stage.derivativeDisplay,
      dt: this.dt,
      avgSlope,
      instSlope,
      accel,
      trainT: this.trainT,
      trainProgress: (this.trainT - stage.tMin) / (stage.tMax - stage.tMin),
      stability: this.stability,
      shieldActive: this.shieldTimer > 0,
      shieldCharge: Math.max(0, Math.min(1, shieldCharge)),
      score: this.score,
      lives: Math.ceil(this.stability / 25),
      spikesAbsorbed: this.spikesAbsorbed,
      spikesTotal: this.spikes.length,
      tangentLocked: this.tangentLocked,
    };
  }

  private emitTelemetry(): void {
    if (!this.bus) return;
    this.bus.emit('telemetry', this.getTelemetry(), this.getCurrentStage());
  }
}
