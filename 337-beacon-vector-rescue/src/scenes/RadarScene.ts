import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type {
  DispatchEvaluation,
  FlightLevelId,
  GameScreen,
  Point2D,
  RescueMission,
  TrigLaw,
} from '../types';
import {
  DEG2RAD,
  FLIGHT_LEVELS,
  evaluateDispatch,
  generateMission,
} from '../math/triangulation';
import { RadarAudio } from '../audio/radarAudio';
import { HudController } from '../ui/hudController';

interface ActivePlane {
  sprite: Phaser.GameObjects.Image;
  start: Point2D;
  target: Point2D;
  progress: number;
  durationSec: number;
  trail: Point2D[];
  siteIndex: 0 | 1;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export class RadarScene extends Phaser.Scene {
  private audio!: RadarAudio;
  private hud!: HudController;

  // Game state
  private screen: GameScreen = 'title';
  private phase: 'solving' | 'flying' | 'resolved' = 'solving';
  private missionNumber = 1;
  private relaysEstablished = 0;
  private score = 0;
  private highScore = 0;
  private fuel = 100;
  private streak = 0;
  private flightLevel: FlightLevelId = 'mid';
  private runSeed = 2026;
  private mission: RescueMission = generateMission(1, 2026);
  private pendingEval: DispatchEvaluation | null = null;
  private nextMissionTimer = 0;

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private sweepGfx!: Phaser.GameObjects.Graphics;
  private vectorGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private stationAlphaSprite!: Phaser.GameObjects.Image;
  private stationBravoSprite!: Phaser.GameObjects.Image;
  private beaconPrimarySprite!: Phaser.GameObjects.Image;
  private beaconSecondarySprite!: Phaser.GameObjects.Image;
  private radarLabels: Phaser.GameObjects.Text[] = [];

  private activePlanes: ActivePlane[] = [];
  private windStreaks: WindStreak[] = [];

  // Radar projection & animation state
  private sweepAngle = 0;
  private pulseTime = 0;
  private pingCooldown = 0;
  private scopeCenter: Point2D = { x: 400, y: 360 };
  private scopeRadius = 240;
  private alphaScreen: Point2D = { x: 260, y: 420 };
  private bravoScreen: Point2D = { x: 540, y: 420 };
  private c1Screen: Point2D = { x: 420, y: 220 };
  private c2Screen: Point2D | null = null;
  private pxPerNm = 2.6;
  private revealTrueBeacon = false;
  private relayLocked = false;
  private relayFlashAlpha = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'RadarScene' });
  }

  preload(): void {
    this.load.image('radar_terrain', 'assets/backgrounds/radar_terrain.png');
    this.load.image('rescue_plane', 'assets/sprites/rescue_plane.png');
    this.load.image('radar_station', 'assets/sprites/radar_station.png');
    this.load.image('distress_beacon', 'assets/sprites/distress_beacon.png');
  }

  create(): void {
    // Reset per-run flags cleanly on scene create/restart
    this.screen = 'title';
    this.phase = 'solving';
    this.activePlanes = [];
    this.radarLabels = [];
    this.sweepAngle = -Math.PI * 0.4;
    this.pulseTime = 0;
    this.pingCooldown = 2.2;
    this.revealTrueBeacon = false;
    this.relayLocked = false;
    this.relayFlashAlpha = 0;
    this.pendingEval = null;
    this.nextMissionTimer = 0;

    if (!this.audio) {
      this.audio = new RadarAudio();
    }

    if (!this.hud) {
      this.hud = new HudController({
        onStartGame: () => this.startGame(),
        onRestartGame: () => this.restartGame(),
        onFlightLevelChange: (fl) => {
          this.flightLevel = fl;
          this.syncWindowState();
        },
        onToggleMute: () => this.audio.toggleMute(),
        onDispatch: (law, val, planes) => this.handleDispatch(law, val, planes),
        onUiClick: () => this.audio.playClick(),
      });
      this.hud.updateMuteLabel(this.audio.isMuted());
    }

    void loadState('high_score', 0).then((val) => {
      if (Number.isFinite(val) && val > this.highScore) {
        this.highScore = val;
        this.syncWindowState();
      }
    });

    // Background image
    this.bgImage = this.add.image(0, 0, 'radar_terrain').setOrigin(0.5, 0.5).setDepth(0);
    this.bgImage.setTint(0xa9e8d4);
    this.bgImage.setAlpha(0.72);

    // Layered graphics
    this.gridGfx = this.add.graphics().setDepth(1);
    this.sweepGfx = this.add.graphics().setDepth(2);
    this.vectorGfx = this.add.graphics().setDepth(3);
    this.fxGfx = this.add.graphics().setDepth(5);

    // Stations & Beacons (scaled smoothly with mipmaps)
    this.stationAlphaSprite = this.add.image(0, 0, 'radar_station').setDepth(4).setScale(0.18);
    this.stationBravoSprite = this.add.image(0, 0, 'radar_station').setDepth(4).setScale(0.18);

    this.beaconPrimarySprite = this.add.image(0, 0, 'distress_beacon').setDepth(4).setScale(0.14);
    this.beaconSecondarySprite = this.add.image(0, 0, 'distress_beacon').setDepth(4).setScale(0.14);

    // Initialize wind streaks
    this.initWindStreaks();

    // Load initial preview mission for live background
    this.mission = generateMission(1, this.runSeed);
    this.hud.setScreen('title');

    this.layoutScene(this.scale.width, this.scale.height);
    this.rebuildMissionLabels();

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
      this.rebuildMissionLabels();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.registerWindowHandle();
    this.syncWindowState();
  }

  private initWindStreaks(): void {
    this.windStreaks = [];
    for (let i = 0; i < 28; i++) {
      this.windStreaks.push({
        x: Math.random(),
        y: Math.random(),
        len: 16 + Math.random() * 24,
        speed: 0.55 + Math.random() * 0.75,
        alpha: 0.14 + Math.random() * 0.22,
      });
    }
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playLockIn();
    this.screen = 'playing';
    this.missionNumber = 1;
    this.relaysEstablished = 0;
    this.score = 0;
    this.fuel = 100;
    this.streak = 0;
    this.flightLevel = 'mid';
    this.hud.setFlightLevelUi('mid');
    this.hud.setScreen('playing');
    this.loadMission(1);
    // Re-layout now that HUD & solver panel are visible
    this.layoutScene(this.scale.width, this.scale.height);
    this.rebuildMissionLabels();
    this.syncWindowState();
  }

  public restartGame(): void {
    this.runSeed = (this.runSeed + 37) % 99991;
    this.startGame();
  }

  private loadMission(num: number): void {
    this.clearActivePlanes();
    this.missionNumber = num;
    this.mission = generateMission(num, this.runSeed);
    this.phase = 'solving';
    this.pendingEval = null;
    this.nextMissionTimer = 0;
    this.revealTrueBeacon = false;
    this.relayLocked = false;
    this.relayFlashAlpha = 0;

    this.hud.loadMission(this.mission);
    this.updateHudStats();
    this.projectMissionGeometry();
    this.rebuildMissionLabels();
    this.syncWindowState();
  }

  private updateHudStats(): void {
    const w = this.mission.wind;
    const windLabel = `${w.speedKt}kt ${String(w.headingDeg).padStart(3, '0')}°`;
    this.hud.updateStats(this.missionNumber, this.score, this.fuel, windLabel);
  }

  private clearActivePlanes(): void {
    for (const p of this.activePlanes) {
      p.sprite.destroy();
    }
    this.activePlanes = [];
  }

  public handleDispatch(law: TrigLaw | null, enteredValue: number, planes: 1 | 2): void {
    if (this.screen !== 'playing' || this.phase !== 'solving') return;
    this.audio.unlockAndStartBgm();

    if (!law) {
      this.audio.playFuelWarn();
      this.hud.showEvaluationToast({
        success: false,
        lawCorrect: false,
        valueCorrect: false,
        dispatchCountCorrect: true,
        fuelDelta: 0,
        scoreDelta: 0,
        headline: 'SELECT RADAR LAW FIRST',
        detail: 'Choose Law of Cosines (SAS/SSS) or Law of Sines (AAS/ASA/SSA) before dispatching.',
        enteredValue: 0,
        expectedValue: this.mission.expectedValue,
        dispatchPlanes: planes,
      });
      return;
    }

    if (!Number.isFinite(enteredValue)) {
      this.audio.playFuelWarn();
      this.hud.showEvaluationToast({
        success: false,
        lawCorrect: true,
        valueCorrect: false,
        dispatchCountCorrect: true,
        fuelDelta: 0,
        scoreDelta: 0,
        headline: 'ENTER COMPUTED VALUE',
        detail: `Enter your computed ${this.mission.targetSymbol} value (or open Trig Helper) before dispatching.`,
        enteredValue: 0,
        expectedValue: this.mission.expectedValue,
        dispatchPlanes: planes,
      });
      return;
    }

    const evalRes = evaluateDispatch(
      this.mission,
      law,
      enteredValue,
      planes,
      this.flightLevel,
      this.streak
    );

    this.pendingEval = evalRes;
    this.phase = 'flying';
    this.hud.setDispatchEnabled(false);
    this.audio.playDispatchWhoosh();

    this.spawnDispatchPlanes(evalRes);
    this.syncWindowState();
  }

  private spawnDispatchPlanes(evalRes: DispatchEvaluation): void {
    this.clearActivePlanes();
    const fl = FLIGHT_LEVELS[this.flightLevel];
    // Crosswind modifies arrival time slightly
    const windFactor = 1 + (this.mission.wind.speedKt / 140) * (1 / fl.windResistance) * 0.25;
    const baseDur = (1.35 / fl.speedMultiplier) * windFactor;

    const addPlane = (start: Point2D, target: Point2D, siteIndex: 0 | 1) => {
      const sprite = this.add
        .image(start.x, start.y, 'rescue_plane')
        .setDepth(6)
        .setScale(0.16);
      const angle = Math.atan2(target.y - start.y, target.x - start.x);
      sprite.setRotation(angle);
      this.activePlanes.push({
        sprite,
        start: { ...start },
        target: { ...target },
        progress: 0,
        durationSec: baseDur,
        trail: [{ ...start }],
        siteIndex,
      });
    };

    if (evalRes.success) {
      if (evalRes.dispatchPlanes === 2 && this.c2Screen) {
        addPlane(this.alphaScreen, this.c1Screen, 0);
        addPlane(this.bravoScreen, this.c2Screen, 1);
      } else {
        const dest =
          this.mission.trueSiteIndex === 1 && this.c2Screen ? this.c2Screen : this.c1Screen;
        addPlane(this.alphaScreen, dest, this.mission.trueSiteIndex);
      }
    } else {
      // Visual feedback on miss: if player missed 2nd SSA site, fly to the WRONG candidate site!
      if (this.mission.isAmbiguousSSA && evalRes.dispatchPlanes === 1 && this.c2Screen) {
        const wrongSiteIndex: 0 | 1 = this.mission.trueSiteIndex === 0 ? 1 : 0;
        const wrongPos = wrongSiteIndex === 0 ? this.c1Screen : this.c2Screen;
        addPlane(this.alphaScreen, wrongPos, wrongSiteIndex);
      } else {
        // Off-vector miss offset near primary target
        const missOffset = {
          x: this.c1Screen.x + 48,
          y: this.c1Screen.y - 26,
        };
        addPlane(this.alphaScreen, missOffset, 0);
        if (evalRes.dispatchPlanes === 2 && this.c2Screen) {
          addPlane(this.bravoScreen, { x: this.c2Screen.x - 36, y: this.c2Screen.y - 22 }, 1);
        }
      }
    }
  }

  private resolveFlight(): void {
    const evalRes = this.pendingEval;
    if (!evalRes) return;

    this.fuel = Math.max(0, Math.min(100, this.fuel + evalRes.fuelDelta));
    this.hud.showEvaluationToast(evalRes);

    if (evalRes.success) {
      this.phase = 'resolved';
      this.streak += 1;
      this.relaysEstablished += 1;
      this.score += evalRes.scoreDelta;
      this.revealTrueBeacon = true;
      this.relayLocked = true;
      this.relayFlashAlpha = 1.0;
      this.audio.playRelayChime();

      if (this.score > this.highScore) {
        this.highScore = this.score;
        void saveState('high_score', this.highScore);
      }

      this.updateHudStats();
      this.nextMissionTimer = 1.75;
    } else {
      this.streak = 0;
      this.revealTrueBeacon = true;
      this.audio.playFuelWarn();
      this.updateHudStats();

      if (this.fuel <= 0) {
        this.screen = 'gameover';
        this.phase = 'resolved';
        if (this.score > this.highScore) {
          this.highScore = this.score;
          void saveState('high_score', this.highScore);
        }
        this.hud.showGameOver(this.score, this.relaysEstablished, this.highScore, this.flightLevel);
      } else {
        // Allow immediate retry on same mission with updated knowledge
        this.phase = 'solving';
        this.hud.setDispatchEnabled(true);
      }
    }

    this.syncWindowState();
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover viewport with radar terrain background
    const scaleX = width / this.bgImage.width;
    const scaleY = height / this.bgImage.height;
    const coverScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(width / 2, height / 2).setScale(coverScale);

    // Reserve right panel width when playing
    const rightReserve =
      this.screen === 'playing'
        ? Math.max(274, this.hud?.getSolverPanelWidth() || 318) + 22
        : 0;
    const topReserve = this.screen === 'playing' ? 68 : 24;
    const bottomReserve = 24;
    const leftReserve = 20;

    const availW = Math.max(220, width - leftReserve - rightReserve);
    const availH = Math.max(180, height - topReserve - bottomReserve);

    this.scopeCenter = {
      x: leftReserve + availW / 2,
      y: topReserve + availH / 2,
    };
    this.scopeRadius = Math.max(95, Math.min(availW, availH) * 0.45);

    this.projectMissionGeometry();
  }

  private projectMissionGeometry(): void {
    const m = this.mission;
    const tiltRad = m.baselineTiltDeg * DEG2RAD;
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);

    const rot = (p: Point2D): Point2D => ({
      x: p.x * cosT - p.y * sinT,
      y: p.x * sinT + p.y * cosT,
    });

    const pA = rot({ x: 0, y: 0 });
    const pB = rot({ x: m.primary.sideC, y: 0 });
    const pC1 = rot(m.primary.beaconLocal);
    const pts: Point2D[] = [pA, pB, pC1];
    let pC2: Point2D | null = null;
    if (m.secondary) {
      pC2 = rot(m.secondary.beaconLocal);
      pts.push(pC2);
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const pt of pts) {
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }

    const spanX = Math.max(25, maxX - minX);
    const spanY = Math.max(25, maxY - minY);
    const fitDia = this.scopeRadius * 1.32;
    this.pxPerNm = Math.min(fitDia / spanX, fitDia / spanY);

    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;

    const toScreen = (p: Point2D): Point2D => ({
      x: this.scopeCenter.x + (p.x - midX) * this.pxPerNm,
      y: this.scopeCenter.y + (p.y - midY) * this.pxPerNm,
    });

    this.alphaScreen = toScreen(pA);
    this.bravoScreen = toScreen(pB);
    this.c1Screen = toScreen(pC1);
    this.c2Screen = pC2 ? toScreen(pC2) : null;

    const stationScale = Math.max(0.11, Math.min(0.19, this.scopeRadius / 1350));
    const beaconScale = Math.max(0.1, Math.min(0.15, this.scopeRadius / 1650));

    this.stationAlphaSprite.setPosition(this.alphaScreen.x, this.alphaScreen.y).setScale(stationScale);
    this.stationBravoSprite.setPosition(this.bravoScreen.x, this.bravoScreen.y).setScale(stationScale);

    this.beaconPrimarySprite.setPosition(this.c1Screen.x, this.c1Screen.y).setScale(beaconScale);
    if (this.c2Screen) {
      this.beaconSecondarySprite
        .setPosition(this.c2Screen.x, this.c2Screen.y)
        .setScale(beaconScale)
        .setVisible(true);
    } else {
      this.beaconSecondarySprite.setVisible(false);
    }
  }

  private rebuildMissionLabels(): void {
    for (const t of this.radarLabels) {
      t.destroy();
    }
    this.radarLabels = [];

    const m = this.mission;
    const addLbl = (
      x: number,
      y: number,
      text: string,
      color = '#e2fff5',
      size = 13,
      bg = 'rgba(4,18,14,0.82)'
    ) => {
      const txt = this.add
        .text(x, y, text, {
          fontFamily: '"Space Mono", monospace',
          fontSize: `${size}px`,
          fontStyle: 'bold',
          color,
          backgroundColor: bg,
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(7);
      this.radarLabels.push(txt);
    };

    const isKnown = (sym: string) => m.knowns.some((k) => k.symbol === sym);
    const midPt = (p1: Point2D, p2: Point2D, normalOffset = 0): Point2D => {
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      if (normalOffset === 0) return { x: mx, y: my };
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      return { x: mx - (dy / len) * normalOffset, y: my + (dx / len) * normalOffset };
    };

    // Station labels
    addLbl(this.alphaScreen.x, this.alphaScreen.y + 28, 'ALPHA (A)', '#34f5b2', 12);
    addLbl(this.bravoScreen.x, this.bravoScreen.y + 28, 'BRAVO (B)', '#34f5b2', 12);

    // Beacon site label(s)
    if (m.isAmbiguousSSA && this.c2Screen) {
      addLbl(this.c1Screen.x, this.c1Screen.y - 24, 'SITE C₁', '#38e8ff', 12);
      addLbl(this.c2Screen.x, this.c2Screen.y - 24, 'SITE C₂', '#ffb830', 12);
    } else {
      addLbl(this.c1Screen.x, this.c1Screen.y - 24, 'BEACON (C)', '#ffb830', 12);
    }

    // Side c label (Alpha <-> Bravo)
    const midC = midPt(this.alphaScreen, this.bravoScreen, 16);
    if (isKnown('c')) {
      addLbl(midC.x, midC.y, `c = ${m.primary.sideC} NM`, '#e2fff5', 11);
    } else if (m.targetSymbol === 'c') {
      addLbl(midC.x, midC.y, 'c = ?', '#38e8ff', 12);
    }

    // Side b label (Alpha -> C1)
    const midB = midPt(this.alphaScreen, this.c1Screen, -16);
    if (isKnown('b')) {
      addLbl(midB.x, midB.y, `b = ${m.primary.sideB} NM`, '#e2fff5', 11);
    } else if (m.targetSymbol === 'b') {
      addLbl(midB.x, midB.y, 'b = ?', '#38e8ff', 12);
    }

    // Side a label (Bravo -> C1)
    const midA = midPt(this.bravoScreen, this.c1Screen, 18);
    if (isKnown('a')) {
      addLbl(midA.x, midA.y, `a = ${m.primary.sideA} NM`, m.caseType === 'SSA' ? '#ffb830' : '#e2fff5', 11);
    } else if (m.targetSymbol === 'a') {
      addLbl(midA.x, midA.y, 'a = ?', '#38e8ff', 12);
    }

    // Angle labels near vertices
    if (isKnown('A') || m.targetSymbol === 'A') {
      const lbl = isKnown('A') ? `A=${m.primary.angleA}°` : 'A=?';
      addLbl(
        this.alphaScreen.x + 34,
        this.alphaScreen.y - 14,
        lbl,
        m.targetSymbol === 'A' ? '#38e8ff' : '#34f5b2',
        11
      );
    }
    if (isKnown('B') || m.targetSymbol === 'B') {
      const lbl = isKnown('B') ? `B=${m.primary.angleB}°` : 'B=?';
      addLbl(
        this.bravoScreen.x - 34,
        this.bravoScreen.y - 14,
        lbl,
        m.targetSymbol === 'B' ? '#38e8ff' : '#34f5b2',
        11
      );
    }
    if (m.targetSymbol === 'C₁' || m.targetSymbol === 'C') {
      addLbl(this.c1Screen.x + 30, this.c1Screen.y + 14, `${m.targetSymbol}=?`, '#38e8ff', 11);
    }
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(0.1, Math.max(0, dtSec));
    this.pulseTime += dt;
    this.sweepAngle = (this.sweepAngle + dt * 0.92) % (Math.PI * 2);

    if (this.screen === 'playing') {
      this.pingCooldown -= dt;
      if (this.pingCooldown <= 0) {
        this.pingCooldown = 6.8;
        this.audio.playRadarPing();
      }
    }

    if (this.relayFlashAlpha > 0) {
      this.relayFlashAlpha = Math.max(0, this.relayFlashAlpha - dt * 1.1);
    }

    // Update wind streaks
    const windSpeedNorm = (0.06 + this.mission.wind.speedKt * 0.0035) * dt;
    const wx = Math.cos(this.mission.wind.rad) * windSpeedNorm;
    const wy = Math.sin(this.mission.wind.rad) * windSpeedNorm;
    for (const s of this.windStreaks) {
      s.x = (s.x + wx * s.speed + 1) % 1;
      s.y = (s.y + wy * s.speed + 1) % 1;
    }

    // Update flying search planes
    if (this.phase === 'flying' && this.activePlanes.length > 0) {
      let allDone = true;
      const fl = FLIGHT_LEVELS[this.flightLevel];
      for (const p of this.activePlanes) {
        p.progress = Math.min(1, p.progress + dt / p.durationSec);
        if (p.progress < 1) allDone = false;

        // Smooth ease-in-out with subtle crosswind bow arc
        const t = p.progress;
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const bow = Math.sin(t * Math.PI) * (this.mission.wind.speedKt * 0.25) / fl.windResistance;
        const x = Phaser.Math.Linear(p.start.x, p.target.x, ease) + Math.cos(this.mission.wind.rad) * bow;
        const y = Phaser.Math.Linear(p.start.y, p.target.y, ease) + Math.sin(this.mission.wind.rad) * bow;

        const prevX = p.sprite.x;
        const prevY = p.sprite.y;
        p.sprite.setPosition(x, y);
        if (Math.hypot(x - prevX, y - prevY) > 0.2) {
          p.sprite.setRotation(Math.atan2(y - prevY, x - prevX));
        }

        const last = p.trail[p.trail.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) > 5) {
          p.trail.push({ x, y });
        }
      }

      if (allDone) {
        this.resolveFlight();
      }
    }

    // Auto-advance after successful relay celebration
    if (this.phase === 'resolved' && this.nextMissionTimer > 0 && this.screen === 'playing') {
      this.nextMissionTimer -= dt;
      if (this.nextMissionTimer <= 0) {
        this.loadMission(this.missionNumber + 1);
      }
    }

    this.drawRadarScope();
    this.drawMissionVectors();
    this.drawEffects();
  }

  override update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private drawRadarScope(): void {
    const g = this.gridGfx;
    g.clear();

    const cx = this.scopeCenter.x;
    const cy = this.scopeCenter.y;
    const r = this.scopeRadius;

    // Dark emerald scope fill disc
    g.fillStyle(0x031410, 0.56);
    g.fillCircle(cx, cy, r);

    // Subtle Cartesian grid clipped roughly inside scope
    g.lineStyle(1, 0x1e6b53, 0.22);
    const step = r / 4;
    for (let i = -3; i <= 3; i++) {
      const offset = i * step;
      const halfChord = Math.sqrt(Math.max(0, r * r - offset * offset));
      g.lineBetween(cx - halfChord, cy + offset, cx + halfChord, cy + offset);
      g.lineBetween(cx + offset, cy - halfChord, cx + offset, cy + halfChord);
    }

    // Concentric polar range rings
    for (let i = 1; i <= 4; i++) {
      const rr = (r * i) / 4;
      g.lineStyle(i === 4 ? 2 : 1, i === 4 ? 0x34f5b2 : 0x249c75, i === 4 ? 0.58 : 0.32);
      g.strokeCircle(cx, cy, rr);
    }

    // Compass tick marks around outer bezel
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = deg * DEG2RAD;
      const major = deg % 45 === 0;
      const inner = r - (major ? 10 : 5);
      g.lineStyle(major ? 2 : 1, 0x34f5b2, major ? 0.65 : 0.35);
      g.lineBetween(
        cx + Math.cos(rad) * inner,
        cy + Math.sin(rad) * inner,
        cx + Math.cos(rad) * r,
        cy + Math.sin(rad) * r
      );
    }

    // Sweeping phosphor scanline wedge
    const sw = this.sweepGfx;
    sw.clear();
    const wedgeSteps = 10;
    const wedgeArc = 0.42;
    for (let i = 0; i < wedgeSteps; i++) {
      const a0 = this.sweepAngle - (wedgeArc * (i + 1)) / wedgeSteps;
      const a1 = this.sweepAngle - (wedgeArc * i) / wedgeSteps;
      const alpha = (1 - i / wedgeSteps) * 0.14;
      sw.fillStyle(0x34f5b2, alpha);
      sw.beginPath();
      sw.moveTo(cx, cy);
      sw.arc(cx, cy, r - 1, a0, a1, false);
      sw.closePath();
      sw.fillPath();
    }
    sw.lineStyle(2, 0x6bffca, 0.72);
    sw.lineBetween(cx, cy, cx + Math.cos(this.sweepAngle) * r, cy + Math.sin(this.sweepAngle) * r);

    // Crosswind streaks inside scope
    sw.lineStyle(1.5, 0xffb830, 0.25);
    const cosW = Math.cos(this.mission.wind.rad);
    const sinW = Math.sin(this.mission.wind.rad);
    for (const s of this.windStreaks) {
      const sx = cx + (s.x - 0.5) * r * 1.85;
      const sy = cy + (s.y - 0.5) * r * 1.85;
      if (Math.hypot(sx - cx, sy - cy) > r - 14) continue;
      sw.lineStyle(1.5, 0xffb830, s.alpha);
      sw.lineBetween(sx, sy, sx + cosW * s.len, sy + sinW * s.len);
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    p1: Point2D,
    p2: Point2D,
    color: number,
    alpha: number,
    dash = 8,
    gap = 6,
    width = 2
  ): void {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const ux = dx / dist;
    const uy = dy / dist;
    g.lineStyle(width, color, alpha);
    for (let d = 0; d < dist; d += dash + gap) {
      const segEnd = Math.min(dist, d + dash);
      g.lineBetween(p1.x + ux * d, p1.y + uy * d, p1.x + ux * segEnd, p1.y + uy * segEnd);
    }
  }

  private drawAngleArc(
    g: Phaser.GameObjects.Graphics,
    vertex: Point2D,
    toP1: Point2D,
    toP2: Point2D,
    radius: number,
    color: number,
    alpha: number
  ): void {
    let a1 = Math.atan2(toP1.y - vertex.y, toP1.x - vertex.x);
    let a2 = Math.atan2(toP2.y - vertex.y, toP2.x - vertex.x);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    g.lineStyle(2, color, alpha);
    g.beginPath();
    g.arc(vertex.x, vertex.y, radius, a1, a1 + diff, diff < 0);
    g.strokePath();
  }

  private drawMissionVectors(): void {
    const g = this.vectorGfx;
    g.clear();

    const m = this.mission;
    const A = this.alphaScreen;
    const B = this.bravoScreen;
    const C1 = this.c1Screen;
    const C2 = this.c2Screen;
    const pulse = 0.65 + 0.35 * Math.sin(this.pulseTime * 4.2);

    // Subtle interior triangle tint
    g.fillStyle(0x34f5b2, 0.06);
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.lineTo(B.x, B.y);
    g.lineTo(C1.x, C1.y);
    g.closePath();
    g.fillPath();

    // SSA Range Circle & Twin-Triangle Ambiguity Overlay!
    if (m.caseType === 'SSA') {
      const radiusPx = m.primary.sideA * this.pxPerNm;
      // Glowing dashed range ring centered at Bravo
      const ringSteps = 72;
      g.lineStyle(2, 0xffb830, 0.42 + 0.16 * pulse);
      for (let i = 0; i < ringSteps; i += 2) {
        const t0 = (i / ringSteps) * Math.PI * 2;
        const t1 = ((i + 1) / ringSteps) * Math.PI * 2;
        g.beginPath();
        g.arc(B.x, B.y, radiusPx, t0, t1, false);
        g.strokePath();
      }

      // Extended bearing ray from Alpha through C1
      const rayAngle = Math.atan2(C1.y - A.y, C1.x - A.x);
      const rayLen = Math.hypot(C1.x - A.x, C1.y - A.y) + 42;
      this.drawDashedLine(
        g,
        A,
        { x: A.x + Math.cos(rayAngle) * rayLen, y: A.y + Math.sin(rayAngle) * rayLen },
        0x34f5b2,
        0.55,
        6,
        5,
        1.5
      );

      if (m.isAmbiguousSSA && C2) {
        // Fill second triangle overlay in subtle amber
        g.fillStyle(0xffb830, 0.09);
        g.beginPath();
        g.moveTo(A.x, A.y);
        g.lineTo(B.x, B.y);
        g.lineTo(C2.x, C2.y);
        g.closePath();
        g.fillPath();

        // Twin vector Bravo -> C2
        this.drawDashedLine(g, B, C2, 0xffb830, 0.9, 7, 5, 2.5);
        // Twin vector Bravo -> C1
        this.drawDashedLine(g, B, C1, 0x38e8ff, 0.9, 7, 5, 2.5);

        // Altitude h drop-line from Bravo perpendicular to Alpha's ray
        const proj =
          ((B.x - A.x) * Math.cos(rayAngle) + (B.y - A.y) * Math.sin(rayAngle));
        const foot = {
          x: A.x + Math.cos(rayAngle) * proj,
          y: A.y + Math.sin(rayAngle) * proj,
        };
        this.drawDashedLine(g, B, foot, 0x88bda9, 0.45, 4, 4, 1.5);
      }
    }

    // Baseline c (Alpha <-> Bravo)
    g.lineStyle(2.5, 0x34f5b2, 0.9);
    g.lineBetween(A.x, A.y, B.x, B.y);

    // Side b (Alpha -> C1)
    if (m.targetSymbol === 'b') {
      this.drawDashedLine(g, A, C1, 0x38e8ff, 0.65 + 0.35 * pulse, 9, 6, 2.8);
    } else {
      g.lineStyle(2.2, 0x34f5b2, 0.82);
      g.lineBetween(A.x, A.y, C1.x, C1.y);
    }

    // Side a (Bravo -> C1)
    if (m.targetSymbol === 'a') {
      this.drawDashedLine(g, B, C1, 0x38e8ff, 0.65 + 0.35 * pulse, 9, 6, 2.8);
    } else if (!m.isAmbiguousSSA) {
      g.lineStyle(2.2, m.caseType === 'SSA' ? 0xffb830 : 0x34f5b2, 0.85);
      g.lineBetween(B.x, B.y, C1.x, C1.y);
    }

    // Bearing Angle Arcs
    this.drawAngleArc(
      g,
      A,
      B,
      C1,
      28,
      m.targetSymbol === 'A' ? 0x38e8ff : 0x34f5b2,
      m.targetSymbol === 'A' ? 0.95 : 0.72
    );
    this.drawAngleArc(
      g,
      B,
      A,
      C1,
      26,
      m.targetSymbol === 'B' ? 0x38e8ff : 0x34f5b2,
      m.targetSymbol === 'B' ? 0.95 : 0.55
    );
    if (m.targetSymbol === 'C₁' || m.targetSymbol === 'C') {
      this.drawAngleArc(g, C1, A, B, 24, 0x38e8ff, 0.92);
    }

    // Pulsing target rings around candidate beacon sites
    const ringR = 16 + Math.sin(this.pulseTime * 5) * 4;
    g.lineStyle(2, m.isAmbiguousSSA ? 0x38e8ff : 0xffb830, 0.65);
    g.strokeCircle(C1.x, C1.y, ringR);
    if (m.isAmbiguousSSA && C2) {
      g.lineStyle(2, 0xffb830, 0.75);
      g.strokeCircle(C2.x, C2.y, 16 + Math.cos(this.pulseTime * 5) * 4);
    }

    // Highlight true beacon on reveal
    if (this.revealTrueBeacon) {
      const truePos = m.trueSiteIndex === 1 && C2 ? C2 : C1;
      g.lineStyle(3, this.relayLocked ? 0x34f5b2 : 0xff4d5a, 0.95);
      g.strokeCircle(truePos.x, truePos.y, 24 + Math.sin(this.pulseTime * 8) * 5);
    }
  }

  private drawEffects(): void {
    const g = this.fxGfx;
    g.clear();

    // Plane contrails
    for (const p of this.activePlanes) {
      if (p.trail.length < 2) continue;
      for (let i = 1; i < p.trail.length; i++) {
        const a = (i / p.trail.length) * 0.85;
        g.lineStyle(2.5, p.siteIndex === 1 ? 0xffb830 : 0x38e8ff, a);
        g.lineBetween(p.trail[i - 1].x, p.trail[i - 1].y, p.trail[i].x, p.trail[i].y);
      }
    }

    // Relay established expanding ring
    if (this.relayFlashAlpha > 0) {
      const truePos =
        this.mission.trueSiteIndex === 1 && this.c2Screen ? this.c2Screen : this.c1Screen;
      const expandR = 20 + (1 - this.relayFlashAlpha) * 95;
      g.lineStyle(3, 0x34f5b2, this.relayFlashAlpha);
      g.strokeCircle(truePos.x, truePos.y, expandR);
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        fuel: this.fuel,
        lives: Math.max(0, Math.ceil(this.fuel / 25)),
        missionNumber: this.missionNumber,
        relaysEstablished: this.relaysEstablished,
        streak: this.streak,
        flightLevel: this.flightLevel,
        phase: this.phase,
        currentMission: null,
        player: { x: this.alphaScreen.x, y: this.alphaScreen.y },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.scene.pause();
      },
      resume: () => {
        this.scene.resume();
      },
      submitSolution: (law: TrigLaw, value: number, planes: 1 | 2) => {
        this.handleDispatch(law, value, planes);
      },
      startGame: () => this.startGame(),
      restartGame: () => this.restartGame(),
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.score;
    window.game.state.highScore = this.highScore;
    window.game.state.fuel = this.fuel;
    window.game.state.lives = Math.max(0, Math.ceil(this.fuel / 25));
    window.game.state.missionNumber = this.missionNumber;
    window.game.state.relaysEstablished = this.relaysEstablished;
    window.game.state.streak = this.streak;
    window.game.state.flightLevel = this.flightLevel;
    window.game.state.phase = this.phase;
    window.game.state.currentMission = {
      caseType: this.mission.caseType,
      requiredLaw: this.mission.requiredLaw,
      isAmbiguousSSA: this.mission.isAmbiguousSSA,
      expectedValue: this.mission.expectedValue,
      requiredPlanes: this.mission.requiredPlanes,
    };
    window.game.state.player = {
      x: Math.round(this.activePlanes[0]?.sprite.x ?? this.alphaScreen.x),
      y: Math.round(this.activePlanes[0]?.sprite.y ?? this.alphaScreen.y),
    };
  }
}
