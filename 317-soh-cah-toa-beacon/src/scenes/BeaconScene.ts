import Phaser from 'phaser';
import type {
  GameScreen,
  GameStateSnapshot,
  SideKey,
  SideLabel,
  TrigProblem,
  TrigRatio,
} from '../types';
import { evaluateWrongRatio, generateTrigProblem } from '../trigProblems';
import type { BeaconAudio } from '../audio';

interface Star {
  xFrac: number;
  yFrac: number;
  radius: number;
  phase: number;
  speed: number;
}

interface FlareParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: number;
}

interface SideBadgeUI {
  sideKey: SideKey;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  valueText: Phaser.GameObjects.Text;
  slotBg: Phaser.GameObjects.Graphics;
  slotText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  baseX: number;
  baseY: number;
  lockedLabel: SideLabel | null;
  shakeTimer: number;
  flashErrorTimer: number;
}

export interface SceneCallbacks {
  onReady: () => void;
  onHudUpdate: (score: number, streak: number, rescues: number, timeRemaining: number) => void;
  onConsoleSync: (
    problem: TrigProblem,
    step: 1 | 2 | 3,
    lockedLabels: Set<SideLabel>,
    activeLabel: SideLabel,
    selectedRatio: TrigRatio | null,
  ) => void;
  onHint: (text: string | null, isSuccess?: boolean) => void;
  onGameOver: (score: number, rescues: number, bestStreak: number) => void;
}

export class BeaconScene extends Phaser.Scene {
  private audio!: BeaconAudio;
  private cb!: SceneCallbacks;

  // Screen & run state
  private screen: GameScreen = 'title';
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private rescues = 0;
  private timeRemaining = 90;
  private problemErrors = 0;

  // Current problem state
  private currentProblem: TrigProblem | null = null;
  private step: 1 | 2 | 3 = 1;
  private lockedLabels = new Set<SideLabel>();
  private activeLabel: SideLabel = 'O';
  private selectedRatio: TrigRatio | null = null;

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private starsGfx!: Phaser.GameObjects.Graphics;
  private beamGfx!: Phaser.GameObjects.Graphics;
  private oceanBackGfx!: Phaser.GameObjects.Graphics;
  private lighthouseSprite!: Phaser.GameObjects.Image;
  private shipSprite!: Phaser.GameObjects.Image;
  private shipGlowGfx!: Phaser.GameObjects.Graphics;
  private oceanFrontGfx!: Phaser.GameObjects.Graphics;
  private triangleGfx!: Phaser.GameObjects.Graphics;
  private angleLabelText!: Phaser.GameObjects.Text;
  private flareGfx!: Phaser.GameObjects.Graphics;
  private popupText!: Phaser.GameObjects.Text;

  private sideBadges: Record<SideKey, SideBadgeUI> = {} as Record<SideKey, SideBadgeUI>;
  private stars: Star[] = [];
  private particles: FlareParticle[] = [];

  // Layout coordinates
  private waterY = 500;
  private balconyX = 160;
  private balconyY = 180;
  private shipX = 820;
  private shipDeckY = 470;
  private beamAngleRad = 0.25;

  // Animation timers
  private elapsed = 0;
  private shipRescuedGlow = 0;
  private nextProblemTimer = 0;
  private popupTimer = 0;

  // Active flare flight state
  private flareActive = false;
  private flareT = 0;
  private flareDuration = 0.95;
  private flareStartX = 0;
  private flareStartY = 0;
  private flareEndX = 0;
  private flareEndY = 0;
  private flarePeakOffset = 110;
  private flareIsHit = false;
  private flareMissHint = '';

  private paused = false;

  constructor() {
    super({ key: 'BeaconScene' });
  }

  configure(audio: BeaconAudio, callbacks: SceneCallbacks): void {
    this.audio = audio;
    this.cb = callbacks;
  }

  preload(): void {
    this.load.image('dusk_sky', 'assets/backgrounds/dusk_sky.png');
    this.load.image('lighthouse_cliff', 'assets/sprites/lighthouse_cliff.png');
    this.load.image('ship_trawler', 'assets/sprites/ship_trawler.png');
    this.load.image('ship_sailboat', 'assets/sprites/ship_sailboat.png');
    this.load.image('ship_tugboat', 'assets/sprites/ship_tugboat.png');
  }

  create(): void {
    // Reset per-run flags cleanly
    this.screen = 'title';
    this.paused = false;
    this.particles = [];
    this.flareActive = false;
    this.nextProblemTimer = 0;

    // Generate subtle stars
    this.stars = [];
    for (let i = 0; i < 48; i++) {
      this.stars.push({
        xFrac: ((i * 73.13) % 97) / 100 + 0.015,
        yFrac: ((i * 29.71) % 42) / 100 + 0.03,
        radius: i % 5 === 0 ? 1.8 : 1.1,
        phase: i * 1.3,
        speed: 1.2 + (i % 4) * 0.45,
      });
    }

    // Background sky
    this.bgImage = this.add.image(0, 0, 'dusk_sky').setOrigin(0.5, 0.5).setDepth(0);
    this.starsGfx = this.add.graphics().setDepth(1);

    // Sweeping golden light beam (behind lighthouse lantern rim, over sky)
    this.beamGfx = this.add.graphics().setDepth(2).setBlendMode(Phaser.BlendModes.ADD);

    // Back ocean swell layer
    this.oceanBackGfx = this.add.graphics().setDepth(3);

    // Lighthouse on rocky headland cliff
    this.lighthouseSprite = this.add.image(0, 0, 'lighthouse_cliff').setOrigin(0.5, 0.99).setDepth(5);

    // Ship glow (distress pulse or golden rescue aura)
    this.shipGlowGfx = this.add.graphics().setDepth(6).setBlendMode(Phaser.BlendModes.ADD);

    // Distressed vessel sprite
    this.shipSprite = this.add.image(0, 0, 'ship_trawler').setOrigin(0.5, 0.94).setDepth(7);

    // Foreground animated ocean waves overlapping hull waterline
    this.oceanFrontGfx = this.add.graphics().setDepth(8);

    // Clean high-contrast right triangle overlay
    this.triangleGfx = this.add.graphics().setDepth(10);

    // Reference angle label (pulsing golden degree readout)
    this.angleLabelText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffe4a3',
        stroke: '#0b1325',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12)
      .setVisible(false);

    // Interactive side badges (vertical, horizontal, hypotenuse)
    this.createSideBadges();

    // Flare + particles layer
    this.flareGfx = this.add.graphics().setDepth(15);

    // Floating score/time bonus popup
    this.popupText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffe4a3',
        stroke: '#0b1325',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(18)
      .setVisible(false);

    this.layoutScene(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.cb?.onReady();
  }

  private createSideBadges(): void {
    const keys: SideKey[] = ['vertical', 'horizontal', 'hypotenuse'];
    keys.forEach((sideKey) => {
      const container = this.add.container(0, 0).setDepth(13).setVisible(false);
      const bg = this.add.graphics();
      const slotBg = this.add.graphics();

      const valueText = this.add
        .text(-16, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#f5f2e8',
        })
        .setOrigin(0.5, 0.5);

      const slotText = this.add
        .text(32, 0, '?', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#ffe4a3',
        })
        .setOrigin(0.5, 0.5);

      const hitZone = this.add
        .zone(0, 0, 118, 44)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => {
        if (this.screen === 'playing' && this.step === 1) {
          this.attemptLabelSide(sideKey, this.activeLabel);
        }
      });

      container.add([bg, slotBg, valueText, slotText, hitZone]);

      this.sideBadges[sideKey] = {
        sideKey,
        container,
        bg,
        valueText,
        slotBg,
        slotText,
        hitZone,
        baseX: 0,
        baseY: 0,
        lockedLabel: null,
        shakeTimer: 0,
        flashErrorTimer: 0,
      };
    });
  }

  public startRun(): void {
    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.rescues = 0;
    this.timeRemaining = 90;
    this.particles = [];
    this.flareActive = false;
    this.nextProblemTimer = 0;
    this.popupTimer = 0;
    this.popupText.setVisible(false);

    this.loadNextProblem();
    this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);
  }

  private loadNextProblem(): void {
    this.currentProblem = generateTrigProblem(this.rescues);
    this.step = 1;
    this.lockedLabels.clear();
    this.activeLabel = 'O';
    this.selectedRatio = null;
    this.problemErrors = 0;
    this.shipRescuedGlow = 0;
    this.flareActive = false;

    this.shipSprite.setTexture(this.currentProblem.shipTexture);
    this.shipSprite.setVisible(true);

    (['vertical', 'horizontal', 'hypotenuse'] as SideKey[]).forEach((k) => {
      const b = this.sideBadges[k];
      b.lockedLabel = null;
      b.shakeTimer = 0;
      b.flashErrorTimer = 0;
      b.container.setVisible(true);
    });

    this.angleLabelText.setVisible(true);
    this.layoutScene(this.scale.width, this.scale.height);
    this.redrawSideBadges();

    this.cb?.onHint(null);
    this.cb?.onConsoleSync(
      this.currentProblem,
      this.step,
      this.lockedLabels,
      this.activeLabel,
      this.selectedRatio,
    );
  }

  public setActiveLabelChip(label: SideLabel): void {
    if (this.screen !== 'playing' || this.step !== 1 || !this.currentProblem) return;
    if (this.lockedLabels.has(label)) return;
    this.activeLabel = label;
    this.audio?.playClick();
    this.cb?.onConsoleSync(
      this.currentProblem,
      this.step,
      this.lockedLabels,
      this.activeLabel,
      this.selectedRatio,
    );
  }

  public handleDropLabelAtClientPos(label: SideLabel, clientX: number, clientY: number): void {
    if (this.screen !== 'playing' || this.step !== 1 || !this.currentProblem) return;
    const canvas = this.game.canvas;
    const rect = canvas.getBoundingClientRect();
    const wx = ((clientX - rect.left) / rect.width) * this.scale.width;
    const wy = ((clientY - rect.top) / rect.height) * this.scale.height;

    let bestSide: SideKey | null = null;
    let bestDist = 78;
    (['vertical', 'horizontal', 'hypotenuse'] as SideKey[]).forEach((k) => {
      const b = this.sideBadges[k];
      if (b.lockedLabel) return;
      const d = Phaser.Math.Distance.Between(wx, wy, b.baseX, b.baseY);
      if (d < bestDist) {
        bestDist = d;
        bestSide = k;
      }
    });

    if (bestSide) {
      this.attemptLabelSide(bestSide, label);
    }
  }

  public attemptLabelSide(sideKey: SideKey, label: SideLabel): boolean {
    if (this.screen !== 'playing' || this.step !== 1 || !this.currentProblem) return false;
    const badge = this.sideBadges[sideKey];
    if (badge.lockedLabel) return false;

    const sideInfo = this.currentProblem.sides[sideKey];
    if (sideInfo.correctLabel === label) {
      badge.lockedLabel = label;
      this.lockedLabels.add(label);
      this.audio?.playSnap();

      // Subtle pop animation
      this.tweens.add({
        targets: badge.container,
        scaleX: 1.14,
        scaleY: 1.14,
        duration: 90,
        yoyo: true,
        ease: 'Quad.easeOut',
      });

      // Advance activeLabel to next unlocked chip
      const remaining = (['O', 'A', 'H'] as SideLabel[]).find((l) => !this.lockedLabels.has(l));
      if (remaining) {
        this.activeLabel = remaining;
      } else {
        this.step = 2;
        this.cb?.onHint(null);
      }

      this.redrawSideBadges();
      this.cb?.onConsoleSync(
        this.currentProblem,
        this.step,
        this.lockedLabels,
        this.activeLabel,
        this.selectedRatio,
      );
      return true;
    } else {
      // Wrong label feedback
      this.problemErrors++;
      badge.shakeTimer = 0.34;
      badge.flashErrorTimer = 0.45;
      this.audio?.playWrong();

      const tip =
        label === 'H'
          ? 'Hypotenuse (H) is always the longest slanted side across from the 90° right angle.'
          : label === 'O'
            ? 'Opposite (O) is the side directly across from the pulsing golden angle.'
            : 'Adjacent (A) touches the pulsing golden angle and the 90° right angle.';
      this.cb?.onHint(tip, false);
      this.redrawSideBadges();
      return false;
    }
  }

  public selectRatio(ratio: TrigRatio): void {
    if (this.screen !== 'playing' || this.step !== 2 || !this.currentProblem) return;
    this.selectedRatio = ratio;
    this.audio?.playClick();
    this.cb?.onConsoleSync(
      this.currentProblem,
      this.step,
      this.lockedLabels,
      this.activeLabel,
      this.selectedRatio,
    );
  }

  public fireFlare(): void {
    if (this.screen !== 'playing' || this.step !== 2 || !this.currentProblem || !this.selectedRatio) {
      return;
    }

    const problem = this.currentProblem;
    const isCorrect = this.selectedRatio === problem.correctRatio;

    this.step = 3;
    this.flareActive = true;
    this.flareT = 0;
    this.flareStartX = this.balconyX;
    this.flareStartY = this.balconyY;
    this.flareIsHit = isCorrect;

    if (isCorrect) {
      this.flareEndX = this.shipX;
      this.flareEndY = this.shipDeckY - 12;
      this.flarePeakOffset = Math.max(70, Math.min(130, (this.shipX - this.balconyX) * 0.22));
      this.flareDuration = 0.85;
      this.flareMissHint = '';
    } else {
      const outcome = evaluateWrongRatio(problem, this.selectedRatio);
      const span = this.shipX - this.balconyX;
      const rawEnd = this.balconyX + span * outcome.landingFactor;
      this.flareEndX = Phaser.Math.Clamp(rawEnd, this.balconyX + 95, this.scale.width - 28);
      this.flareEndY = this.waterY + 4;
      this.flarePeakOffset = outcome.type === 'short' ? 58 : 148;
      this.flareDuration = outcome.type === 'short' ? 0.72 : 1.05;
      this.flareMissHint = outcome.hint;
    }

    this.audio?.playFlareLaunch();
    this.cb?.onHint(null);
    this.cb?.onConsoleSync(
      problem,
      this.step,
      this.lockedLabels,
      this.activeLabel,
      this.selectedRatio,
    );
  }

  private resolveFlareImpact(): void {
    this.flareActive = false;
    if (!this.currentProblem) return;

    if (this.flareIsHit) {
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      this.rescues++;

      const mult = Math.min(3, 1 + (this.streak - 1) * 0.5);
      const cleanBonus = this.problemErrors === 0 ? 50 : 0;
      const earned = Math.round(150 * mult + cleanBonus);
      const bonusTime = Math.round(7 + Math.min(this.streak, 5) * 1.5);

      this.score += earned;
      this.timeRemaining = Math.min(120, this.timeRemaining + bonusTime);
      this.shipRescuedGlow = 1.0;

      this.audio?.playRescueChime();
      this.spawnRescueBurst(this.shipX, this.shipDeckY - 16);

      const ansStr = `${this.currentProblem.answerValue}${this.currentProblem.answerUnit}`;
      this.cb?.onHint(
        `Vessel illuminated! Answer = ${ansStr} · +${earned} pts · +${bonusTime}s`,
        true,
      );
      this.showFloatingPopup(this.shipX, this.shipDeckY - 58, `+${earned}  +${bonusTime}s`, '#ffe4a3');
      this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);

      this.nextProblemTimer = 1.35;
    } else {
      // Missed flare — ocean splash, reset streak, let player retry Step 2
      this.streak = 0;
      this.timeRemaining = Math.max(1, this.timeRemaining - 4);
      this.audio?.playSplash();
      this.spawnWaterSplash(this.flareEndX, this.flareEndY);
      this.showFloatingPopup(this.flareEndX, this.flareEndY - 34, 'MISS  -4s', '#ff7a6b');

      this.step = 2;
      this.selectedRatio = null;
      this.cb?.onHint(this.flareMissHint, false);
      this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);
      this.cb?.onConsoleSync(
        this.currentProblem,
        this.step,
        this.lockedLabels,
        this.activeLabel,
        this.selectedRatio,
      );
    }
  }

  private showFloatingPopup(x: number, y: number, msg: string, color: string): void {
    this.popupText.setPosition(x, y);
    this.popupText.setText(msg);
    this.popupText.setColor(color);
    this.popupText.setAlpha(1);
    this.popupText.setVisible(true);
    this.popupTimer = 1.15;
  }

  private spawnRescueBurst(x: number, y: number): void {
    const colors = [0xffe4a3, 0xf6c86e, 0xffae42, 0x5eead4];
    for (let i = 0; i < 28; i++) {
      const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.25;
      const spd = 60 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.7 + Math.random() * 0.45,
        maxLife: 1.15,
        radius: 2.5 + Math.random() * 3.2,
        color: colors[i % colors.length],
      });
    }
  }

  private spawnWaterSplash(x: number, y: number): void {
    const colors = [0xe0f2fe, 0x7dd3fc, 0x94a3b8];
    for (let i = 0; i < 22; i++) {
      const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 75 + Math.random() * 130;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        radius: 2.2 + Math.random() * 3.0,
        color: colors[i % colors.length],
      });
    }
  }

  public layoutScene(w: number, h: number): void {
    if (!this.bgImage || w <= 0 || h <= 0) return;

    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    const isCompact = h < 460 || w < 640;
    const topSafe = isCompact ? 50 : 66;
    const bottomSafe = h - (isCompact ? 138 : 178);
    const playH = Math.max(150, bottomSafe - topSafe);

    // Waterline sits cleanly above the bottom tactical console (including expanded hint bar)
    this.waterY = bottomSafe - Math.max(24, playH * 0.08);

    // Lighthouse perched on left coast
    const desiredLhH = Math.min(playH * 0.92, Math.max(210, h * 0.56));
    const lhScale = desiredLhH / 512;
    const lhX = Math.max(76, w * 0.125);
    const lhY = this.waterY + desiredLhH * 0.05;
    this.lighthouseSprite.setPosition(lhX, lhY).setScale(lhScale);

    // Exact lantern room position from metadata (center x=0.50, y=0.145 from top of 512x512)
    this.balconyX = lhX + 4 * lhScale;
    this.balconyY = lhY - 512 * lhScale * (0.99 - 0.145);

    // Ship position & uniform scale
    const rightMargin = Math.max(70, w * 0.09);
    const seaSpan = Math.max(180, w - rightMargin - (this.balconyX + 40));
    const distFactor = this.currentProblem ? this.currentProblem.visualDistanceFactor : 0.66;
    this.shipX = this.balconyX + 40 + seaSpan * distFactor;

    const texKey = this.currentProblem ? this.currentProblem.shipTexture : 'ship_trawler';
    const baseShipScale = Math.min(0.42, Math.max(0.22, (w / 1280) * 0.36));
    // Sailboat texture is 512x512 (taller sail), trawler & tugboat are 512x256
    const shipScale = texKey === 'ship_sailboat' ? baseShipScale * 0.84 : baseShipScale;
    this.shipSprite.setScale(shipScale);
    this.shipDeckY = this.waterY - 12 * shipScale;

    if (this.screen === 'title') {
      this.shipSprite.setPosition(this.shipX, this.waterY + 4);
      this.shipSprite.setVisible(true);
    }

    this.positionTriangleAndBadges();
  }

  private getTriangleVertices(): {
    B: { x: number; y: number };
    S: { x: number; y: number };
    R: { x: number; y: number };
  } {
    const B = { x: this.balconyX, y: this.balconyY };
    const S = { x: this.shipX, y: this.shipDeckY };
    const kind = this.currentProblem?.kind ?? 'elevation';
    // Depression has 90° vertex above the ship at balcony height; elevation & tower have 90° at cliff base below lantern
    const R = kind === 'depression' ? { x: S.x, y: B.y } : { x: B.x, y: S.y };
    return { B, S, R };
  }

  private positionTriangleAndBadges(): void {
    if (!this.currentProblem || this.screen !== 'playing') return;

    const { B, S, R } = this.getTriangleVertices();
    const kind = this.currentProblem.kind;
    const isCompact = this.scale.height < 460 || this.scale.width < 640;
    const badgeScale = isCompact ? 0.84 : 1.0;

    // Vertical side midpoint
    const vertMid =
      kind === 'depression'
        ? { x: S.x + 62 * badgeScale, y: (B.y + S.y) * 0.5 }
        : { x: Math.max(66, B.x - 62 * badgeScale), y: (B.y + S.y) * 0.5 };

    // Horizontal side midpoint
    const horizMid =
      kind === 'depression'
        ? { x: (B.x + S.x) * 0.5, y: Math.max(76, B.y - 26 * badgeScale) }
        : { x: (B.x + S.x) * 0.5, y: S.y + 28 * badgeScale };

    // Hypotenuse midpoint (offset slightly away from right-angle vertex R)
    const hypMidX = (B.x + S.x) * 0.5;
    const hypMidY = (B.y + S.y) * 0.5;
    const dx = S.x - B.x;
    const dy = S.y - B.y;
    const len = Math.hypot(dx, dy) || 1;
    // Outward normal away from R
    let nx = -dy / len;
    let ny = dx / len;
    const toRx = R.x - hypMidX;
    const toRy = R.y - hypMidY;
    if (nx * toRx + ny * toRy > 0) {
      nx = -nx;
      ny = -ny;
    }
    const hypMid = {
      x: hypMidX + nx * 36 * badgeScale,
      y: hypMidY + ny * 36 * badgeScale,
    };

    const positions: Record<SideKey, { x: number; y: number }> = {
      vertical: vertMid,
      horizontal: horizMid,
      hypotenuse: hypMid,
    };

    (['vertical', 'horizontal', 'hypotenuse'] as SideKey[]).forEach((k) => {
      const b = this.sideBadges[k];
      const pos = positions[k];
      b.baseX = Phaser.Math.Clamp(pos.x, 66, this.scale.width - 66);
      b.baseY = Phaser.Math.Clamp(pos.y, 70, this.waterY + 26);
      b.container.setPosition(b.baseX, b.baseY).setScale(badgeScale);
    });
  }

  private redrawSideBadges(): void {
    if (!this.currentProblem) return;

    (['vertical', 'horizontal', 'hypotenuse'] as SideKey[]).forEach((k) => {
      const b = this.sideBadges[k];
      const info = this.currentProblem!.sides[k];
      const isError = b.flashErrorTimer > 0;
      const isLocked = b.lockedLabel !== null;

      b.bg.clear();
      b.bg.fillStyle(0x0b1528, 0.9);
      b.bg.fillRoundedRect(-58, -19, 116, 38, 10);
      b.bg.lineStyle(
        isError ? 2.5 : isLocked ? 2 : 1.5,
        isError ? 0xff7a6b : isLocked ? 0x5eead4 : info.isUnknownTarget ? 0xf6c86e : 0x7c92b3,
        0.95,
      );
      b.bg.strokeRoundedRect(-58, -19, 116, 38, 10);

      // Value text on left
      b.valueText.setText(info.displayText || '—');
      b.valueText.setColor(info.isUnknownTarget ? '#ffe4a3' : info.known ? '#f5f2e8' : '#7c92b3');

      // Label slot pill on right
      b.slotBg.clear();
      b.slotBg.fillStyle(isLocked ? 0x134e4a : isError ? 0x5c1d1d : 0x1e3154, 0.95);
      b.slotBg.fillRoundedRect(16, -13, 34, 26, 7);
      b.slotBg.lineStyle(1.5, isLocked ? 0x5eead4 : isError ? 0xff7a6b : 0xf6c86e, 0.9);
      b.slotBg.strokeRoundedRect(16, -13, 34, 26, 7);

      b.slotText.setText(b.lockedLabel ?? '?');
      b.slotText.setColor(isLocked ? '#5eead4' : isError ? '#ff7a6b' : '#ffe4a3');
    });
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    this.elapsed += dt;

    // Gentle ship bobbing
    const bob = Math.sin(this.elapsed * 2.1) * 4.5;
    const tilt = Math.cos(this.elapsed * 1.7) * 0.032;
    this.shipSprite.setPosition(this.shipX, this.waterY - 2 + bob);
    this.shipSprite.setRotation(tilt);

    // Sweeping light beam angle
    if (this.screen === 'playing') {
      const targetAng = Math.atan2(this.shipDeckY - this.balconyY, this.shipX - this.balconyX);
      this.beamAngleRad = Phaser.Math.Linear(this.beamAngleRad, targetAng, Math.min(1, dt * 6));
    } else {
      this.beamAngleRad = 0.22 + Math.sin(this.elapsed * 0.65) * 0.34;
    }

    // Gameplay countdown timer
    if (this.screen === 'playing' && this.nextProblemTimer <= 0 && !this.flareActive) {
      this.timeRemaining -= dt;
      if (this.timeRemaining <= 0) {
        this.timeRemaining = 0;
        this.triggerGameOver();
        return;
      }
      this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);
    }

    // Transition delay after a successful rescue
    if (this.nextProblemTimer > 0) {
      this.nextProblemTimer -= dt;
      if (this.nextProblemTimer <= 0 && this.screen === 'playing') {
        this.loadNextProblem();
      }
    }

    // Update badge shake/flash timers
    let needBadgeRedraw = false;
    (['vertical', 'horizontal', 'hypotenuse'] as SideKey[]).forEach((k) => {
      const b = this.sideBadges[k];
      if (b.shakeTimer > 0) {
        b.shakeTimer = Math.max(0, b.shakeTimer - dt);
        const offset = Math.sin(b.shakeTimer * 52) * 7 * (b.shakeTimer / 0.34);
        b.container.setX(b.baseX + offset);
        if (b.shakeTimer === 0) b.container.setX(b.baseX);
      }
      if (b.flashErrorTimer > 0) {
        b.flashErrorTimer = Math.max(0, b.flashErrorTimer - dt);
        if (b.flashErrorTimer === 0) needBadgeRedraw = true;
      }
    });
    if (needBadgeRedraw) this.redrawSideBadges();

    // Update active flare trajectory
    if (this.flareActive) {
      this.flareT += dt / this.flareDuration;
      const t = Math.min(1, this.flareT);
      const fx = Phaser.Math.Linear(this.flareStartX, this.flareEndX, t);
      const fy =
        Phaser.Math.Linear(this.flareStartY, this.flareEndY, t) -
        Math.sin(Math.PI * t) * this.flarePeakOffset;

      // Spawn golden trail sparks
      for (let i = 0; i < 2; i++) {
        this.particles.push({
          x: fx + (Math.random() - 0.5) * 4,
          y: fy + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 24,
          vy: 15 + Math.random() * 25,
          life: 0.32 + Math.random() * 0.2,
          maxLife: 0.52,
          radius: 2 + Math.random() * 2.2,
          color: i === 0 ? 0xffe4a3 : 0xff9f43,
        });
      }

      if (this.flareT >= 1) {
        this.resolveFlareImpact();
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 170 * dt;
    }

    // Update floating popup
    if (this.popupTimer > 0) {
      this.popupTimer -= dt;
      this.popupText.y -= 24 * dt;
      this.popupText.setAlpha(Math.min(1, this.popupTimer * 1.6));
      if (this.popupTimer <= 0) {
        this.popupText.setVisible(false);
      }
    }

    // Render dynamic layers
    this.drawStars();
    this.drawLightCone();
    this.drawOceanSwells();
    this.drawShipAura();
    this.drawTriangleOverlay();
    this.drawFlareAndParticles();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.flareActive = false;
    this.angleLabelText.setVisible(false);
    (['vertical', 'horizontal', 'hypotenuse'] as SideKey[]).forEach((k) => {
      this.sideBadges[k].container.setVisible(false);
    });
    this.cb?.onGameOver(this.score, this.rescues, this.bestStreak);
  }

  private drawStars(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.starsGfx.clear();
    for (const s of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase));
      this.starsGfx.fillStyle(0xfff3d6, alpha);
      this.starsGfx.fillCircle(s.xFrac * w, s.yFrac * h, s.radius);
    }
  }

  private drawLightCone(): void {
    this.beamGfx.clear();
    const beamLen = Math.hypot(this.scale.width, this.scale.height) * 0.95;
    const spread = 0.14;
    const a1 = this.beamAngleRad - spread;
    const a2 = this.beamAngleRad + spread;

    // Outer soft golden cone
    this.beamGfx.fillStyle(0xf6c86e, 0.12);
    this.beamGfx.beginPath();
    this.beamGfx.moveTo(this.balconyX, this.balconyY);
    this.beamGfx.lineTo(this.balconyX + Math.cos(a1) * beamLen, this.balconyY + Math.sin(a1) * beamLen);
    this.beamGfx.lineTo(this.balconyX + Math.cos(a2) * beamLen, this.balconyY + Math.sin(a2) * beamLen);
    this.beamGfx.closePath();
    this.beamGfx.fillPath();

    // Inner bright core cone
    const innerSpread = 0.06;
    this.beamGfx.fillStyle(0xffe9b0, 0.14);
    this.beamGfx.beginPath();
    this.beamGfx.moveTo(this.balconyX, this.balconyY);
    this.beamGfx.lineTo(
      this.balconyX + Math.cos(this.beamAngleRad - innerSpread) * beamLen * 0.72,
      this.balconyY + Math.sin(this.beamAngleRad - innerSpread) * beamLen * 0.72,
    );
    this.beamGfx.lineTo(
      this.balconyX + Math.cos(this.beamAngleRad + innerSpread) * beamLen * 0.72,
      this.balconyY + Math.sin(this.beamAngleRad + innerSpread) * beamLen * 0.72,
    );
    this.beamGfx.closePath();
    this.beamGfx.fillPath();

    // Lantern room warm halo
    const pulse = 1 + Math.sin(this.elapsed * 3.1) * 0.08;
    this.beamGfx.fillStyle(0xffd97d, 0.28);
    this.beamGfx.fillCircle(this.balconyX, this.balconyY, 24 * pulse);
    this.beamGfx.fillStyle(0xfff4d2, 0.48);
    this.beamGfx.fillCircle(this.balconyX, this.balconyY, 11 * pulse);
  }

  private drawOceanSwells(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Back ocean layer (behind ship)
    this.oceanBackGfx.clear();
    this.drawWaveBand(this.oceanBackGfx, w, h, this.waterY - 12, 6, 0.012, 0.9, 0x16314d, 0.82);

    // Front ocean layers (overlapping ship waterline)
    this.oceanFrontGfx.clear();
    this.drawWaveBand(this.oceanFrontGfx, w, h, this.waterY + 4, 7.5, 0.015, 1.35, 0x0f253d, 0.9);
    this.drawWaveBand(this.oceanFrontGfx, w, h, this.waterY + 26, 9, 0.018, 1.85, 0x0a1a2e, 0.96);
  }

  private drawWaveBand(
    gfx: Phaser.GameObjects.Graphics,
    w: number,
    h: number,
    baseY: number,
    amp: number,
    freq: number,
    speed: number,
    color: number,
    alpha: number,
  ): void {
    gfx.fillStyle(color, alpha);
    gfx.beginPath();
    gfx.moveTo(0, h);
    const step = 22;
    for (let x = 0; x <= w + step; x += step) {
      const y =
        baseY +
        Math.sin(x * freq + this.elapsed * speed) * amp +
        Math.cos(x * freq * 0.5 - this.elapsed * speed * 0.7) * (amp * 0.45);
      gfx.lineTo(x, y);
    }
    gfx.lineTo(w, h);
    gfx.closePath();
    gfx.fillPath();

    // Soft moonlit/dusk crest highlight
    gfx.lineStyle(1.5, 0x7cb0d8, 0.22);
    gfx.beginPath();
    for (let x = 0; x <= w + step; x += step) {
      const y =
        baseY +
        Math.sin(x * freq + this.elapsed * speed) * amp +
        Math.cos(x * freq * 0.5 - this.elapsed * speed * 0.7) * (amp * 0.45);
      if (x === 0) gfx.moveTo(x, y);
      else gfx.lineTo(x, y);
    }
    gfx.strokePath();
  }

  private drawShipAura(): void {
    this.shipGlowGfx.clear();
    if (!this.shipSprite.visible) return;

    const sx = this.shipSprite.x;
    const sy = this.shipSprite.y - 26;

    if (this.shipRescuedGlow > 0) {
      const pulse = 1 + Math.sin(this.elapsed * 8) * 0.08;
      this.shipGlowGfx.fillStyle(0xf6c86e, 0.34 * this.shipRescuedGlow);
      this.shipGlowGfx.fillCircle(sx, sy, 62 * pulse);
      this.shipGlowGfx.fillStyle(0xffe9b0, 0.45 * this.shipRescuedGlow);
      this.shipGlowGfx.fillCircle(sx, sy, 32 * pulse);
    } else if (this.screen === 'playing') {
      // Subtle distress pulse above ship mast
      const p = (this.elapsed * 1.4) % 1;
      const r = 10 + p * 30;
      const a = (1 - p) * 0.55;
      this.shipGlowGfx.lineStyle(2, 0xff7a6b, a);
      this.shipGlowGfx.strokeCircle(sx, sy - 16, r);
      this.shipGlowGfx.fillStyle(0xff7a6b, 0.65);
      this.shipGlowGfx.fillCircle(sx, sy - 16, 4);
    }
  }

  private drawTriangleOverlay(): void {
    this.triangleGfx.clear();
    if (this.screen !== 'playing' || !this.currentProblem) return;

    const { B, S, R } = this.getTriangleVertices();
    const kind = this.currentProblem.kind;

    // Dark shadow under-stroke for high contrast against twilight clouds
    this.triangleGfx.lineStyle(5, 0x071020, 0.6);
    this.triangleGfx.strokeTriangle(B.x, B.y, R.x, R.y, S.x, S.y);

    // Crisp luminous chalk-gold triangle legs
    this.triangleGfx.lineStyle(2.4, 0xf6e2b3, 0.92);
    this.triangleGfx.strokeTriangle(B.x, B.y, R.x, R.y, S.x, S.y);

    // Right-angle square marker at R
    const sq = 14;
    const sxDir = B.x === R.x ? (S.x > R.x ? 1 : -1) : B.x > R.x ? 1 : -1;
    const syDir = B.y === R.y ? (S.y > R.y ? 1 : -1) : B.y > R.y ? 1 : -1;
    this.triangleGfx.lineStyle(2, 0x5eead4, 0.92);
    this.triangleGfx.beginPath();
    this.triangleGfx.moveTo(R.x + sxDir * sq, R.y);
    this.triangleGfx.lineTo(R.x + sxDir * sq, R.y + syDir * sq);
    this.triangleGfx.lineTo(R.x, R.y + syDir * sq);
    this.triangleGfx.strokePath();

    // Pulsing Golden Reference Angle Sector & Arc
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
    let vertex = S;
    let ray1 = R;
    let ray2 = B;

    if (kind === 'elevation') {
      vertex = S;
      ray1 = R;
      ray2 = B;
    } else if (kind === 'depression') {
      vertex = B;
      ray1 = R;
      ray2 = S;
    } else {
      // tower angle at balcony between vertical tower (B->R) and hypotenuse (B->S)
      vertex = B;
      ray1 = R;
      ray2 = S;
    }

    const ang1 = Math.atan2(ray1.y - vertex.y, ray1.x - vertex.x);
    const ang2 = Math.atan2(ray2.y - vertex.y, ray2.x - vertex.x);
    let diff = Phaser.Math.Angle.Wrap(ang2 - ang1);
    const startA = diff >= 0 ? ang1 : ang2;
    const endA = diff >= 0 ? ang1 + diff : ang2 - diff;
    const midA = (startA + endA) * 0.5;
    const arcR = 44;

    // Soft pulsing golden wedge
    this.triangleGfx.fillStyle(0xf6c86e, 0.2 + pulse * 0.22);
    this.triangleGfx.beginPath();
    this.triangleGfx.moveTo(vertex.x, vertex.y);
    this.triangleGfx.arc(vertex.x, vertex.y, arcR, startA, endA, false);
    this.triangleGfx.closePath();
    this.triangleGfx.fillPath();

    // Bright golden arc border
    this.triangleGfx.lineStyle(3, 0xffe4a3, 0.72 + pulse * 0.28);
    this.triangleGfx.beginPath();
    this.triangleGfx.arc(vertex.x, vertex.y, arcR, startA, endA, false);
    this.triangleGfx.strokePath();

    // Vertex beacon dot
    this.triangleGfx.fillStyle(0xffe4a3, 0.95);
    this.triangleGfx.fillCircle(vertex.x, vertex.y, 4.5 + pulse * 1.5);

    // Angle readout placed cleanly along bisector
    const labelDist = arcR + 28;
    const lx = vertex.x + Math.cos(midA) * labelDist;
    const ly = vertex.y + Math.sin(midA) * labelDist;
    this.angleLabelText.setPosition(lx, ly);
    this.angleLabelText.setText(
      this.currentProblem.isInverse ? 'θ = ?' : `${this.currentProblem.angleDeg}°`,
    );
    this.angleLabelText.setScale(1 + pulse * 0.06);
  }

  private drawFlareAndParticles(): void {
    this.flareGfx.clear();

    // Particles
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      this.flareGfx.fillStyle(p.color, a);
      this.flareGfx.fillCircle(p.x, p.y, p.radius * (0.4 + 0.6 * a));
    }

    // Active flare head
    if (this.flareActive) {
      const t = Math.min(1, this.flareT);
      const fx = Phaser.Math.Linear(this.flareStartX, this.flareEndX, t);
      const fy =
        Phaser.Math.Linear(this.flareStartY, this.flareEndY, t) -
        Math.sin(Math.PI * t) * this.flarePeakOffset;

      this.flareGfx.fillStyle(0xf6c86e, 0.38);
      this.flareGfx.fillCircle(fx, fy, 16);
      this.flareGfx.fillStyle(0xfff7dc, 1);
      this.flareGfx.fillCircle(fx, fy, 6.5);
    }
  }

  public getProblem(): TrigProblem | null {
    return this.currentProblem;
  }

  public setPaused(val: boolean): void {
    this.paused = val;
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 1,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      streak: this.streak,
      bestStreak: this.bestStreak,
      rescues: this.rescues,
      step: this.step,
      labeledCount: this.lockedLabels.size,
      selectedLabel: this.activeLabel,
      selectedRatio: this.selectedRatio,
      problemId: this.currentProblem?.id ?? 0,
      problemKind: this.currentProblem?.kind ?? null,
      isInverse: this.currentProblem?.isInverse ?? false,
      correctRatio: this.currentProblem?.correctRatio ?? null,
      player: {
        x: Math.round(this.balconyX),
        y: Math.round(this.balconyY),
        beaconAngleDeg: Math.round((this.beamAngleRad * 180) / Math.PI),
      },
    };
  }
}
