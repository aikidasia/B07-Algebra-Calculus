import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { STAGES } from '../data/stages';
import type { GameScreen, SimilarityTheorem, StageConfig, SurveyStep } from '../types';

export interface SceneEvents {
  ready: () => void;
  lensClick: () => void;
}

interface LabelEntry {
  bg: Phaser.GameObjects.Graphics;
  text: Phaser.GameObjects.Text;
}

export class SurveyScene extends Phaser.Scene {
  public readonly bus = new EventEmitter<SceneEvents>();

  private screenMode: GameScreen = 'title';
  private stage: StageConfig = STAGES[0];
  private step: SurveyStep = 'verify';
  private crackLevel = 0;
  private quakeActive = false;
  private monumentScaleFactor = 1;
  private dashOffset = 0;
  private elapsed = 0;
  private highlightTheorem: SimilarityTheorem | null = null;
  private stampVisible = false;

  // Display objects recreated on create()
  private bgImage!: Phaser.GameObjects.Image;
  private surveyorSprite!: Phaser.GameObjects.Image;
  private landmarkSprite!: Phaser.GameObjects.Image;
  private mirrorSprite!: Phaser.GameObjects.Image;
  private geoGfx!: Phaser.GameObjects.Graphics;
  private lensGfx!: Phaser.GameObjects.Graphics;
  private dustGfx!: Phaser.GameObjects.Graphics;
  private stampContainer!: Phaser.GameObjects.Container;
  private stampRect!: Phaser.GameObjects.Graphics;
  private stampLabel!: Phaser.GameObjects.Text;
  private labelPool: LabelEntry[] = [];
  private dustMotes: { x: number; y: number; vx: number; vy: number; r: number; a: number }[] = [];
  private confetti: { x: number; y: number; vx: number; vy: number; r: number; color: number; life: number }[] = [];

  private baseLandmarkScale = 0.5;
  private currentLandmarkMultiplier = 1;
  private landmarkTween: Phaser.Tweens.Tween | null = null;

  constructor() {
    super({ key: 'SurveyScene' });
  }

  preload(): void {
    this.load.image('bg_pagoda', 'assets/backgrounds/bg_pagoda.png');
    this.load.image('bg_canyon', 'assets/backgrounds/bg_canyon.png');
    this.load.image('bg_lighthouse', 'assets/backgrounds/bg_lighthouse.png');
    this.load.image('pagoda', 'assets/sprites/pagoda.png');
    this.load.image('canyon_arch', 'assets/sprites/canyon_arch.png');
    this.load.image('lighthouse', 'assets/sprites/lighthouse.png');
    this.load.image('surveyor', 'assets/sprites/surveyor.png');
    this.load.image('ground_mirror', 'assets/sprites/ground_mirror.png');
  }

  create(): void {
    this.crackLevel = 0;
    this.quakeActive = false;
    this.monumentScaleFactor = 1;
    this.currentLandmarkMultiplier = 1;
    this.stampVisible = false;
    this.confetti = [];
    this.labelPool = [];

    const { width, height } = this.scale;

    this.bgImage = this.add.image(width / 2, height / 2, this.stage.bgKey).setDepth(0);

    this.geoGfx = this.add.graphics().setDepth(12);

    this.landmarkSprite = this.add
      .image(width * 0.55, height * 0.78, this.stage.landmarkKey)
      .setOrigin(0.5, 1)
      .setDepth(8);

    this.mirrorSprite = this.add
      .image(width * 0.35, height * 0.79, 'ground_mirror')
      .setOrigin(0.5, 0.9)
      .setDepth(9)
      .setVisible(false);

    this.surveyorSprite = this.add
      .image(width * 0.14, height * 0.8, 'surveyor')
      .setOrigin(0.5, 1)
      .setDepth(10);

    this.dustGfx = this.add.graphics().setDepth(15);
    this.lensGfx = this.add.graphics().setDepth(25);

    // Verified cartographic stamp
    this.stampContainer = this.add.container(width * 0.35, height * 0.25).setDepth(28).setVisible(false);
    this.stampRect = this.add.graphics();
    this.stampLabel = this.add
      .text(0, 0, '18 m VERIFIED', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#9f2c1c',
      })
      .setOrigin(0.5);
    this.stampContainer.add([this.stampRect, this.stampLabel]);
    this.stampContainer.setAngle(-7);

    // Seed golden sunlit dust motes
    this.dustMotes = [];
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 6 + Math.random() * 12,
        vy: -3 + Math.random() * 6,
        r: 1.4 + Math.random() * 2.2,
        a: 0.2 + Math.random() * 0.35,
      });
    }

    // Create reusable callout labels
    for (let i = 0; i < 12; i++) {
      const bg = this.add.graphics().setDepth(18).setVisible(false);
      const text = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#2b2118',
        })
        .setOrigin(0.5)
        .setDepth(19)
        .setVisible(false);
      this.labelPool.push({ bg, text });
    }

    // Clicking cracked lens recalibrates
    this.input.on('pointerdown', () => {
      if (this.crackLevel > 0 && this.screenMode === 'playing') {
        this.bus.emit('lensClick');
      }
    });

    const onResize = () => this.layoutScene();
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.layoutScene();
    this.bus.emit('ready');
  }

  public setMode(screen: GameScreen): void {
    this.screenMode = screen;
    this.layoutScene();
  }

  public loadStage(stage: StageConfig, step: SurveyStep): void {
    this.stage = stage;
    this.step = step;
    this.crackLevel = 0;
    this.quakeActive = false;
    this.stampVisible = false;
    this.confetti = [];
    this.monumentScaleFactor = 1;
    this.currentLandmarkMultiplier = 1;
    if (this.landmarkTween) {
      this.landmarkTween.stop();
      this.landmarkTween = null;
    }
    if (!this.bgImage) return;
    this.bgImage.setTexture(stage.bgKey);
    this.landmarkSprite.setTexture(stage.landmarkKey);
    this.mirrorSprite.setVisible(stage.usesMirror);
    this.stampContainer.setVisible(false);
    this.layoutScene();
  }

  public setStep(step: SurveyStep): void {
    this.step = step;
    if (step !== 'complete') {
      this.stampVisible = false;
      this.stampContainer?.setVisible(false);
    }
    this.drawGeometry();
  }

  public setCrackLevel(level: number): void {
    this.crackLevel = Math.max(0, Math.min(3, level));
    this.drawLensAndCracks();
  }

  public setQuake(active: boolean): void {
    this.quakeActive = active;
    if (!active && this.cameras?.main) {
      this.cameras.main.setScroll(0, 0);
    }
  }

  public setHighlightTheorem(theorem: SimilarityTheorem | null): void {
    this.highlightTheorem = theorem;
    this.drawGeometry();
  }

  public animateMonumentScale(targetMultiplier: number): void {
    this.monumentScaleFactor = targetMultiplier;
    if (!this.landmarkSprite) return;
    if (this.landmarkTween) {
      this.landmarkTween.stop();
    }
    const startVal = this.currentLandmarkMultiplier;
    const proxy = { val: startVal };
    this.landmarkTween = this.tweens.add({
      targets: proxy,
      val: targetMultiplier,
      duration: 620,
      ease: 'Back.easeOut',
      onUpdate: () => {
        this.currentLandmarkMultiplier = proxy.val;
        this.applyLandmarkTransform();
      },
    });
  }

  public showVerifiedStamp(text: string): void {
    this.stampVisible = true;
    if (!this.stampContainer) return;
    const { playW, height } = this.getPlayBounds();
    this.stampLabel.setText(text);
    const padX = 22;
    const padY = 12;
    const w = this.stampLabel.width + padX * 2;
    const h = this.stampLabel.height + padY * 2;
    this.stampRect.clear();
    this.stampRect.fillStyle(0xfaf1de, 0.94);
    this.stampRect.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.stampRect.lineStyle(4, 0x9f2c1c, 1);
    this.stampRect.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.stampRect.lineStyle(1.5, 0x9f2c1c, 0.7);
    this.stampRect.strokeRoundedRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 5);

    this.stampContainer.setPosition(playW * 0.5, Math.max(104, height * 0.23));
    this.stampContainer.setScale(1.8);
    this.stampContainer.setAlpha(0);
    this.stampContainer.setVisible(true);

    this.tweens.add({
      targets: this.stampContainer,
      scale: 1,
      alpha: 1,
      duration: 280,
      ease: 'Back.easeOut',
    });

    // Spawn celebratory golden/terracotta confetti
    const colors = [0xd9a441, 0xb84a2d, 0x3b6e4c, 0x1f5c8a, 0xfaf1de];
    const cx = playW * 0.55;
    const cy = height * 0.34;
    for (let i = 0; i < 36; i++) {
      const ang = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.35;
      const spd = 85 + Math.random() * 175;
      this.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 70,
        r: 3 + Math.random() * 3.5,
        color: colors[i % colors.length],
        life: 1.1 + Math.random() * 0.7,
      });
    }
  }

  public getPlayerPosition(): { x: number; y: number } {
    return {
      x: Math.round(this.surveyorSprite?.x ?? 0),
      y: Math.round(this.surveyorSprite?.y ?? 0),
    };
  }

  public getMonumentScale(): number {
    return Math.round(this.monumentScaleFactor * 100) / 100;
  }

  public stepSim(seconds: number): void {
    const dt = Math.max(0, Math.min(seconds, 0.25));
    this.updateFrame(dt);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.updateFrame(dt);
  }

  private updateFrame(dt: number): void {
    this.elapsed += dt;
    this.dashOffset = (this.dashOffset + dt * 28) % 24;

    // Gentle groundquake wobble when ratio is inverted/mismatched
    if (this.quakeActive && this.cameras?.main) {
      const sx = Math.sin(this.elapsed * 30) * 3.6 + Math.sin(this.elapsed * 19) * 1.4;
      const sy = Math.cos(this.elapsed * 24) * 2.4;
      this.cameras.main.setScroll(sx, sy);
    } else if (this.cameras?.main) {
      this.cameras.main.setScroll(0, 0);
    }

    // Subtle surveyor idle breathe
    if (this.surveyorSprite) {
      const baseScale = this.getSurveyorScale();
      this.surveyorSprite.setScale(baseScale, baseScale * (1 + Math.sin(this.elapsed * 2.3) * 0.009));
    }

    // Animate sunlit dust motes + confetti
    this.updateParticles(dt);

    // Redraw animated dashed sightlines during active gameplay
    if (this.screenMode === 'playing') {
      this.drawGeometry();
    }
  }

  private getPlayBounds(): { width: number; height: number; playW: number; groundY: number } {
    const width = this.scale.width;
    const height = this.scale.height;
    const panelReserve =
      this.screenMode === 'playing'
        ? height <= 500
          ? Math.min(334, width * 0.44)
          : Math.min(388, width * 0.42)
        : 0;
    const playW = Math.max(320, width - panelReserve);
    const groundY = height * (height <= 500 ? 0.85 : 0.8);
    return { width, height, playW, groundY };
  }

  private getSurveyorScale(): number {
    const { height } = this.getPlayBounds();
    return Phaser.Math.Clamp((height * 0.26) / 512, 0.19, 0.44);
  }

  private layoutScene(): void {
    if (!this.bgImage) return;
    const { width, height, playW, groundY } = this.getPlayBounds();

    // Aspect-cover background
    const bgScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
    this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);

    // Surveyor on left terrace
    const survScale = this.getSurveyorScale();
    const survX = playW * (this.stage.id === 'canyon' ? 0.14 : 0.16);
    const survY = groundY + (height <= 500 ? 6 : 12);
    this.surveyorSprite.setPosition(survX, survY).setScale(survScale);

    // Landmark on right side of play area
    const targetH = height * (height <= 500 ? 0.52 : 0.56);
    this.baseLandmarkScale = Phaser.Math.Clamp(targetH / 512, 0.34, 0.92);
    const landmarkX =
      this.stage.id === 'canyon'
        ? playW * 0.78
        : this.stage.id === 'lighthouse'
        ? playW * 0.79
        : playW * 0.75;
    const landmarkY = this.stage.id === 'canyon' ? groundY - height * 0.04 : groundY;
    this.landmarkSprite.setPosition(landmarkX, landmarkY);
    this.applyLandmarkTransform();

    // Ground mirror for Lighthouse stage
    const mirrorScale = Phaser.Math.Clamp((height * 0.11) / 256, 0.18, 0.36);
    this.mirrorSprite
      .setPosition(playW * 0.43, groundY + 4)
      .setScale(mirrorScale)
      .setVisible(this.stage.usesMirror);

    if (this.stampVisible) {
      this.stampContainer.setPosition(playW * 0.5, Math.max(104, height * 0.23));
    }

    this.drawGeometry();
    this.drawLensAndCracks();
  }

  private applyLandmarkTransform(): void {
    if (!this.landmarkSprite) return;
    const s = this.baseLandmarkScale * this.currentLandmarkMultiplier;
    // Slight squash/stretch flair when exaggerated
    const sx =
      this.currentLandmarkMultiplier > 1.35
        ? this.baseLandmarkScale * (1 + (this.currentLandmarkMultiplier - 1) * 0.28)
        : s;
    this.landmarkSprite.setScale(sx, s);
  }

  private hideLabels(): void {
    for (const entry of this.labelPool) {
      entry.bg.setVisible(false);
      entry.text.setVisible(false);
    }
  }

  private drawLabel(idx: number, x: number, y: number, textStr: string, accent = 0xb8842d, textColor = '#2b2118'): void {
    if (idx >= this.labelPool.length) return;
    const { bg, text } = this.labelPool[idx];
    text.setText(textStr).setColor(textColor).setPosition(x, y).setVisible(true);
    const w = text.width + 14;
    const h = text.height + 6;
    bg.clear();
    bg.fillStyle(0xfaf1de, 0.94);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    bg.lineStyle(1.8, accent, 0.95);
    bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    bg.setVisible(true);
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    width = 2.5,
    alpha = 0.95,
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const ux = dx / dist;
    const uy = dy / dist;
    const dash = 10;
    const gap = 8;
    const stride = dash + gap;
    g.lineStyle(width, color, alpha);
    for (let d = -(this.dashOffset % stride); d < dist; d += stride) {
      const s = Math.max(0, d);
      const e = Math.min(dist, d + dash);
      if (e > s) {
        g.beginPath();
        g.moveTo(x1 + ux * s, y1 + uy * s);
        g.lineTo(x1 + ux * e, y1 + uy * e);
        g.strokePath();
      }
    }
  }

  private drawRightAngle(g: Phaser.GameObjects.Graphics, x: number, y: number, size: number, dirX: number, dirY: number, color: number): void {
    g.lineStyle(2, color, 0.95);
    g.beginPath();
    g.moveTo(x + dirX * size, y);
    g.lineTo(x + dirX * size, y + dirY * size);
    g.lineTo(x, y + dirY * size);
    g.strokePath();
  }

  private drawGeometry(): void {
    if (!this.geoGfx) return;
    this.geoGfx.clear();
    this.hideLabels();

    if (this.screenMode !== 'playing') return;

    const { playW, height, groundY } = this.getPlayBounds();
    const g = this.geoGfx;
    const gold = 0xd49a2a;
    const indigo = 0x1f5c8a;
    const terracotta = 0xb84a2d;
    const ink = 0x2b2118;

    const showAnswer = this.step === 'complete';

    if (this.stage.id === 'pagoda') {
      // Reference shadow triangle (rod right next to surveyor)
      const rodX = playW * 0.28;
      const rodH = Math.min(82, height * 0.14);
      const rodShadW = Math.min(106, playW * 0.14);

      // Shadow fill
      g.fillStyle(gold, 0.18);
      g.fillTriangle(rodX, groundY, rodX, groundY - rodH, rodX + rodShadW, groundY);
      // Rod vertical pole
      g.lineStyle(4, 0x6b4423, 1);
      g.beginPath();
      g.moveTo(rodX, groundY);
      g.lineTo(rodX, groundY - rodH);
      g.strokePath();
      // Rod shadow
      g.lineStyle(3.5, gold, 1);
      g.beginPath();
      g.moveTo(rodX, groundY);
      g.lineTo(rodX + rodShadW, groundY);
      g.strokePath();
      // Dashed sunbeam
      this.drawDashedLine(g, rodX, groundY - rodH, rodX + rodShadW, groundY, gold, 2.5);
      this.drawRightAngle(g, rodX, groundY, 12, 1, -1, this.highlightTheorem === 'AA' ? terracotta : ink);

      // Sun angle arc on ref
      g.lineStyle(2.5, terracotta, 0.95);
      g.beginPath();
      g.arc(rodX + rodShadW, groundY, 24, Math.PI, Math.PI + Math.atan2(rodH, rodShadW), false);
      g.strokePath();

      // Pagoda shadow triangle
      const pagX = this.landmarkSprite.x;
      const pagTopY = groundY - Math.max(52, this.landmarkSprite.displayHeight * 0.92);
      const pagShadX = Math.max(rodX + rodShadW + 24, pagX - playW * 0.26);

      g.fillStyle(indigo, 0.16);
      g.fillTriangle(pagX, groundY, pagX, pagTopY, pagShadX, groundY);
      // Vertical height sightline
      g.lineStyle(3, indigo, 0.95);
      g.beginPath();
      g.moveTo(pagX, groundY);
      g.lineTo(pagX, pagTopY);
      g.strokePath();
      // Pagoda shadow along ground
      g.lineStyle(4, indigo, 1);
      g.beginPath();
      g.moveTo(pagX, groundY);
      g.lineTo(pagShadX, groundY);
      g.strokePath();
      // Dashed sunbeam
      this.drawDashedLine(g, pagX, pagTopY, pagShadX, groundY, indigo, 2.8);
      this.drawRightAngle(g, pagX, groundY, 14, -1, -1, this.highlightTheorem === 'AA' ? terracotta : indigo);

      // Sun angle arc on pagoda
      g.lineStyle(2.5, terracotta, 0.95);
      g.beginPath();
      g.arc(pagShadX, groundY, 28, -Math.atan2(groundY - pagTopY, pagX - pagShadX), 0, false);
      g.strokePath();

      // Labels
      this.drawLabel(0, rodX - 28, groundY - rodH * 0.55, '2 m', gold);
      this.drawLabel(1, rodX + rodShadW * 0.5, groundY + 22, '3 m', gold);
      this.drawLabel(2, rodX + rodShadW - 22, groundY - 26, '34°', terracotta, '#8e2d18');
      this.drawLabel(
        3,
        pagX + 46,
        (groundY + pagTopY) * 0.5,
        showAnswer ? 'h = 18 m' : 'h = ?',
        indigo,
        '#144266',
      );
      this.drawLabel(4, (pagX + pagShadX) * 0.5, groundY + 22, '27 m', indigo, '#144266');
      this.drawLabel(5, pagShadX + 36, groundY - 26, '34°', terracotta, '#8e2d18');
    } else if (this.stage.id === 'canyon') {
      // Transit station vertex between near-bank reference triangle and canyon triangle
      const vx = playW * 0.36;
      const vy = groundY - height * 0.14;

      // Near-bank reference triangle (left of vertex)
      const r1x = playW * 0.21;
      const r1y = groundY - height * 0.31;
      const r2x = playW * 0.22;
      const r2y = groundY - height * 0.02;

      g.fillStyle(gold, 0.2);
      g.fillTriangle(vx, vy, r1x, r1y, r2x, r2y);
      g.lineStyle(3, gold, 1);
      g.strokeTriangle(vx, vy, r1x, r1y, r2x, r2y);
      this.drawDashedLine(g, r1x, r1y, r2x, r2y, terracotta, 2.5);

      // Canyon triangle (right of vertex, spanning to mesa pillar)
      const c1x = this.landmarkSprite.x - 16;
      const c1y = Math.max(96, this.landmarkSprite.y - this.landmarkSprite.displayHeight * 0.82);
      const c2x = this.landmarkSprite.x - 16;
      const c2y = this.landmarkSprite.y - 10;

      g.fillStyle(indigo, 0.16);
      g.fillTriangle(vx, vy, c1x, c1y, c2x, c2y);
      this.drawDashedLine(g, vx, vy, c1x, c1y, indigo, 2.8);
      this.drawDashedLine(g, vx, vy, c2x, c2y, indigo, 2.8);
      g.lineStyle(3.5, indigo, 1);
      g.beginPath();
      g.moveTo(c1x, c1y);
      g.lineTo(c2x, c2y);
      g.strokePath();

      // Included 60° angle arcs at transit station
      g.lineStyle(2.8, terracotta, 1);
      g.beginPath();
      g.arc(vx, vy, 24, Math.PI * 0.72, Math.PI * 1.24, false);
      g.strokePath();
      g.beginPath();
      g.arc(vx, vy, 26, -0.46, 0.32, false);
      g.strokePath();

      // Labels
      this.drawLabel(0, (vx + r1x) * 0.5, (vy + r1y) * 0.5 - 14, '5 m', gold);
      this.drawLabel(1, (vx + r2x) * 0.5, (vy + r2y) * 0.5 + 16, '8 m', gold);
      this.drawLabel(2, r1x - 24, (r1y + r2y) * 0.5, '7 m', gold);
      this.drawLabel(3, vx, vy - 28, '60° = 60°', terracotta, '#8e2d18');
      this.drawLabel(4, (vx + c1x) * 0.5, (vy + c1y) * 0.5 - 16, '20 m', indigo, '#144266');
      this.drawLabel(5, (vx + c2x) * 0.5, (vy + c2y) * 0.5 + 18, '32 m', indigo, '#144266');
      this.drawLabel(
        6,
        c1x + 42,
        (c1y + c2y) * 0.5,
        showAnswer ? 'w = 28 m' : 'w = ?',
        indigo,
        '#144266',
      );
    } else {
      // Stage 3: Coastal Lighthouse (Ground Mirror + SSS Calibration)
      const mirX = this.mirrorSprite.x;
      const mirY = groundY;
      const rigX = playW * 0.25;
      const rigTopY = groundY - Math.min(110, height * 0.19);

      // Left reference sighting triangle (3m, 4m, 5m)
      g.fillStyle(gold, 0.2);
      g.fillTriangle(rigX, mirY, rigX, rigTopY, mirX, mirY);
      g.lineStyle(3, gold, 1);
      g.beginPath();
      g.moveTo(rigX, mirY);
      g.lineTo(rigX, rigTopY);
      g.moveTo(rigX, mirY);
      g.lineTo(mirX, mirY);
      g.strokePath();
      this.drawDashedLine(g, rigX, rigTopY, mirX, mirY, gold, 2.5);

      const lhX = this.landmarkSprite.x;
      const lhTopY = Math.max(84, groundY - this.landmarkSprite.displayHeight * 0.94);

      if (this.step === 'verify') {
        // Show the SSS calibration sub-triangle (6m, 8m, 10m) right off the mirror — NO angle degrees!
        const calX = mirX + (lhX - mirX) * 0.58;
        const calTopY = groundY - (groundY - rigTopY) * 1.68;
        g.fillStyle(indigo, 0.18);
        g.fillTriangle(mirX, mirY, calX, mirY, calX, calTopY);
        g.lineStyle(3, indigo, 1);
        g.beginPath();
        g.moveTo(mirX, mirY);
        g.lineTo(calX, mirY);
        g.lineTo(calX, calTopY);
        g.strokePath();
        this.drawDashedLine(g, mirX, mirY, calX, calTopY, indigo, 2.8);

        this.drawLabel(0, rigX - 24, (mirY + rigTopY) * 0.5, '4 m', gold);
        this.drawLabel(1, (rigX + mirX) * 0.5, mirY + 22, '3 m', gold);
        this.drawLabel(2, (rigX + mirX) * 0.5 + 8, (rigTopY + mirY) * 0.5 - 14, '5 m', gold);

        this.drawLabel(3, (mirX + calX) * 0.5, mirY + 22, '6 m', indigo, '#144266');
        this.drawLabel(4, calX + 28, (mirY + calTopY) * 0.5, '8 m', indigo, '#144266');
        this.drawLabel(5, (mirX + calX) * 0.5 - 10, (mirY + calTopY) * 0.5 - 16, '10 m', indigo, '#144266');
      } else {
        // Full mirror-reflection triangle to lighthouse lantern (18m base, h = ?)
        g.fillStyle(indigo, 0.16);
        g.fillTriangle(mirX, mirY, lhX, mirY, lhX, lhTopY);
        g.lineStyle(3.5, indigo, 1);
        g.beginPath();
        g.moveTo(mirX, mirY);
        g.lineTo(lhX, mirY);
        g.lineTo(lhX, lhTopY);
        g.strokePath();
        this.drawDashedLine(g, mirX, mirY, lhX, lhTopY, indigo, 2.8);

        this.drawLabel(0, rigX - 24, (mirY + rigTopY) * 0.5, '4 m', gold);
        this.drawLabel(1, (rigX + mirX) * 0.5, mirY + 22, '3 m', gold);
        this.drawLabel(2, (mirX + lhX) * 0.5, mirY + 22, '18 m', indigo, '#144266');
        this.drawLabel(
          3,
          lhX + 44,
          (mirY + lhTopY) * 0.5,
          showAnswer ? 'h = 24 m' : 'h = ?',
          indigo,
          '#144266',
        );
      }
    }
  }

  private drawLensAndCracks(): void {
    if (!this.lensGfx) return;
    const g = this.lensGfx;
    g.clear();

    const { width, height, playW } = this.getPlayBounds();

    // Subtle brass transit corner brackets around the diorama
    g.lineStyle(2.5, 0xb8842d, 0.45);
    const m = 10;
    const b = 22;
    // Top-left & bottom-left brass ticks
    g.beginPath();
    g.moveTo(m, m + b);
    g.lineTo(m, m);
    g.lineTo(m + b, m);
    g.moveTo(m, height - m - b);
    g.lineTo(m, height - m);
    g.lineTo(m + b, height - m);
    g.strokePath();

    if (this.crackLevel <= 0) return;

    // Spreading optical glass mirror cracks across the transit lens
    const ox = playW * 0.12;
    const oy = height * 0.22;
    const branches: [number, number][][] = [
      [
        [ox, oy],
        [ox + 54, oy + 32],
        [ox + 128, oy + 46],
        [ox + 195, oy + 92],
      ],
      [
        [ox + 54, oy + 32],
        [ox + 78, oy + 98],
        [ox + 112, oy + 165],
      ],
      [
        [ox + 128, oy + 46],
        [ox + 186, oy + 18],
        [ox + 265, oy + 38],
        [ox + 335, oy + 15],
      ],
      [
        [playW * 0.88, height * 0.18],
        [playW * 0.78, height * 0.3],
        [playW * 0.66, height * 0.35],
        [playW * 0.56, height * 0.48],
      ],
      [
        [playW * 0.78, height * 0.3],
        [playW * 0.82, height * 0.46],
        [playW * 0.72, height * 0.58],
      ],
    ];

    const count = this.crackLevel === 1 ? 2 : this.crackLevel === 2 ? 4 : branches.length;
    // Subtle frosty tint
    g.fillStyle(0xffffff, 0.04 * this.crackLevel);
    g.fillRect(0, 0, width, height);

    for (let i = 0; i < count; i++) {
      const pts = branches[i];
      // Dark shadow crack
      g.lineStyle(3.2, 0x2b2118, 0.55);
      g.beginPath();
      g.moveTo(pts[0][0] + 1, pts[0][1] + 1);
      for (let j = 1; j < pts.length; j++) g.lineTo(pts[j][0] + 1, pts[j][1] + 1);
      g.strokePath();

      // Crisp crystalline highlight
      g.lineStyle(1.8, 0xfffaf0, 0.92);
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let j = 1; j < pts.length; j++) g.lineTo(pts[j][0], pts[j][1]);
      g.strokePath();
    }
  }

  private updateParticles(dt: number): void {
    if (!this.dustGfx) return;
    const g = this.dustGfx;
    g.clear();
    const { width, height } = this.scale;

    // Warm sunlit motes
    for (const m of this.dustMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt + Math.sin(this.elapsed + m.x * 0.01) * 4 * dt;
      if (m.x > width + 10) m.x = -10;
      if (m.y < -10) m.y = height + 10;
      if (m.y > height + 10) m.y = -10;
      g.fillStyle(0xfff5d6, m.a);
      g.fillCircle(m.x, m.y, m.r);
    }

    // Celebratory confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 260 * dt;
      c.life -= dt;
      if (c.life <= 0) {
        this.confetti.splice(i, 1);
        continue;
      }
      g.fillStyle(c.color, Math.min(1, c.life));
      g.fillRect(c.x - c.r, c.y - c.r * 0.6, c.r * 2, c.r * 1.2);
    }
  }
}
