import Phaser from 'phaser';
import { SCENARIOS } from '../data/scenarios';
import { cumulativeIntegralAt, evaluateRiemann, formatSigned } from '../systems/calculus';
import { RiemannEvaluation, RiemannMethod, Scenario } from '../types';

interface Bubble {
  rx: number; // 0..1 relative X in tank
  ry: number; // 0..1 relative Y in water
  speed: number;
  radius: number;
}

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
}

export interface DamSceneCallbacks {
  onReady: () => void;
  onStateChange: () => void;
}

export class DamScene extends Phaser.Scene {
  private callbacks?: DamSceneCallbacks;

  // Scenario & calculus state
  public scenarioIndex = 0;
  public method: RiemannMethod = 'left';
  public n = 6;
  public probeActive = false;
  public ftcUnlocked = false;
  public evaluation: RiemannEvaluation;

  // Animation & simulation timers
  private simTime = 0;
  private ftcSweep = 0; // 0 -> 1 animation when FTC unlocked
  private probeScanPhase = 0;
  private displayedWaterLevel = 380;
  private targetWaterLevel = 380;
  private turbineAngle = 0;
  private scrubT: number | null = null;
  private isPointerDownInGraph = false;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private bgDim!: Phaser.GameObjects.Graphics;
  private graphGfx!: Phaser.GameObjects.Graphics;
  private basinGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private turbineSprite!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;

  // Canvas text labels (crisp engineering readouts anchored inside graph/basin)
  private formulaText!: Phaser.GameObjects.Text;
  private tolHintText!: Phaser.GameObjects.Text;
  private axisYTopText!: Phaser.GameObjects.Text;
  private axisYZeroText!: Phaser.GameObjects.Text;
  private axisYBotText!: Phaser.GameObjects.Text;
  private axisXStartText!: Phaser.GameObjects.Text;
  private axisXMidText!: Phaser.GameObjects.Text;
  private axisXEndText!: Phaser.GameObjects.Text;
  private basinTitleText!: Phaser.GameObjects.Text;
  private basinLevelText!: Phaser.GameObjects.Text;
  private basinWarnText!: Phaser.GameObjects.Text;
  private scrubReadoutText!: Phaser.GameObjects.Text;

  // Layout rects (computed responsively)
  private graphRect = new Phaser.Geom.Rectangle(80, 74, 800, 290);
  private basinRect = new Phaser.Geom.Rectangle(80, 390, 800, 180);

  // Particles
  private bubbles: Bubble[] = [];
  private droplets: Droplet[] = [];

  // Resize handler ref for clean shutdown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'DamScene' });
    this.evaluation = evaluateRiemann(SCENARIOS[0], this.method, this.n, this.probeActive);
  }

  public setCallbacks(cb: DamSceneCallbacks): void {
    this.callbacks = cb;
  }

  public getScenario(): Scenario {
    return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
  }

  public getDisplayedWaterLevel(): number {
    return this.displayedWaterLevel;
  }

  public isWarningActive(): boolean {
    const s = this.getScenario();
    const outOfSafe = this.targetWaterLevel < s.safeMin || this.targetWaterLevel > s.safeMax;
    const highErr = !this.ftcUnlocked && !this.evaluation.withinTolerance;
    return outOfSafe || highErr || (s.hasFlowSpikes && !this.ftcUnlocked);
  }

  public preload(): void {
    if (!this.textures.exists('dam_backdrop')) {
      this.load.image('dam_backdrop', 'assets/backgrounds/dam_backdrop.png');
    }
    if (!this.textures.exists('turbine_wheel')) {
      this.load.image('turbine_wheel', 'assets/sprites/turbine_wheel.png');
    }
    if (!this.textures.exists('adaptive_probe')) {
      this.load.image('adaptive_probe', 'assets/sprites/adaptive_probe.png');
    }
  }

  public create(): void {
    this.scenarioIndex = 0;
    this.method = 'left';
    this.n = 6;
    this.probeActive = false;
    this.ftcUnlocked = false;
    this.simTime = 0;
    this.ftcSweep = 0;
    this.probeScanPhase = 0;
    this.scrubT = null;
    this.isPointerDownInGraph = false;

    // Seed ambient water bubbles
    this.bubbles = [];
    for (let i = 0; i < 22; i++) {
      this.bubbles.push({
        rx: 0.05 + Math.random() * 0.9,
        ry: Math.random(),
        speed: 0.14 + Math.random() * 0.24,
        radius: 1.8 + Math.random() * 2.8,
      });
    }
    this.droplets = [];

    // Backdrop image
    this.bgImage = this.add.image(0, 0, 'dam_backdrop').setOrigin(0.5, 0.5).setDepth(0);
    this.bgDim = this.add.graphics().setDepth(1);

    // Core procedural engineering layers
    this.graphGfx = this.add.graphics().setDepth(5);
    this.basinGfx = this.add.graphics().setDepth(6);
    this.fxGfx = this.add.graphics().setDepth(8);

    // Hydroelectric turbine wheel sprite inside outflow chamber
    this.turbineSprite = this.add.image(0, 0, 'turbine_wheel').setOrigin(0.5, 0.5).setDepth(7);

    // Adaptive probe sprite gliding over curve when active
    this.probeSprite = this.add
      .image(0, 0, 'adaptive_probe')
      .setOrigin(0.5, 0.5)
      .setDepth(10)
      .setVisible(false);

    // Crisp canvas text objects
    const monoStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#bae6fd',
      stroke: '#040c18',
      strokeThickness: 3,
    };
    const displayStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#e0f2fe',
      stroke: '#040c18',
      strokeThickness: 3,
    };

    this.formulaText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '13px', fontStyle: 'bold', color: '#7dd3fc' }).setDepth(11);
    this.tolHintText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '11px', color: '#cbd5e1' }).setOrigin(1, 0).setDepth(11);

    this.axisYTopText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '11px' }).setOrigin(1, 0.5).setDepth(11);
    this.axisYZeroText = this.add.text(0, 0, '0 L/h', { ...monoStyle, fontSize: '11px', color: '#ffffff' }).setOrigin(1, 0.5).setDepth(11);
    this.axisYBotText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '11px', color: '#fda4af' }).setOrigin(1, 0.5).setDepth(11);

    this.axisXStartText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '11px' }).setOrigin(0, 0).setDepth(11);
    this.axisXMidText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '11px' }).setOrigin(0.5, 0).setDepth(11);
    this.axisXEndText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '11px' }).setOrigin(1, 0).setDepth(11);

    this.basinTitleText = this.add.text(0, 0, 'RESERVOIR BASIN', displayStyle).setDepth(11);
    this.basinLevelText = this.add.text(0, 0, '', { ...monoStyle, fontSize: '13px', fontStyle: 'bold', color: '#38bdf8' }).setOrigin(1, 0).setDepth(11);
    this.basinWarnText = this.add.text(0, 0, '', { ...displayStyle, fontSize: '12px', color: '#fca5a5' }).setOrigin(0.5, 0).setDepth(11);

    this.scrubReadoutText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#ffffff',
        backgroundColor: 'rgba(6, 18, 34, 0.90)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(12)
      .setVisible(false);

    // Interactive pointer scrubbing on the inflow-rate graph
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.graphRect.contains(pointer.x, pointer.y)) {
        this.isPointerDownInGraph = true;
        this.updateScrubFromPointer(pointer.x);
      }
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.graphRect.contains(pointer.x, pointer.y)) {
        this.updateScrubFromPointer(pointer.x);
      } else if (!this.isPointerDownInGraph) {
        this.scrubT = null;
      }
    });
    this.input.on('pointerup', () => {
      this.isPointerDownInGraph = false;
    });

    this.recomputeScenario(true);
    this.updateLayout(this.scale.width, this.scale.height);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.callbacks?.onReady();
  }

  public loadScenario(index: number): void {
    this.scenarioIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
    this.ftcUnlocked = false;
    this.ftcSweep = 0;
    this.probeActive = false;
    this.n = 6;
    this.scrubT = null;
    this.recomputeScenario(true);
    this.callbacks?.onStateChange();
  }

  public setMethod(method: RiemannMethod): void {
    if (this.method === method) return;
    this.method = method;
    this.recomputeScenario(false);
    this.callbacks?.onStateChange();
  }

  public setPartitionCount(n: number): void {
    const clamped = Math.max(2, Math.min(64, Math.round(n)));
    if (this.n === clamped) return;
    this.n = clamped;
    this.recomputeScenario(false);
    this.callbacks?.onStateChange();
  }

  public setProbeActive(active: boolean): void {
    if (this.probeActive === active) return;
    this.probeActive = active;
    if (active) {
      this.probeScanPhase = 0;
    }
    this.recomputeScenario(false);
    this.callbacks?.onStateChange();
  }

  public triggerFtcUnlock(): void {
    if (this.ftcUnlocked) return;
    this.ftcUnlocked = true;
    this.ftcSweep = 0;
    this.recomputeScenario(false);
    this.callbacks?.onStateChange();
  }

  private recomputeScenario(snapWater: boolean): void {
    const scenario = this.getScenario();
    this.evaluation = evaluateRiemann(scenario, this.method, this.n, this.probeActive);
    const activeNet = this.ftcUnlocked ? this.evaluation.exactIntegral : this.evaluation.sum;
    this.targetWaterLevel = Phaser.Math.Clamp(scenario.baseLevel + activeNet, 20, scenario.capacity);
    if (snapWater) {
      this.displayedWaterLevel = this.targetWaterLevel;
    }
  }

  private updateScrubFromPointer(px: number): void {
    const scenario = this.getScenario();
    const padL = 56;
    const padR = 20;
    const plotLeft = this.graphRect.x + padL;
    const plotW = Math.max(10, this.graphRect.width - padL - padR);
    const ratio = Phaser.Math.Clamp((px - plotLeft) / plotW, 0, 1);
    this.scrubT = scenario.a + ratio * (scenario.b - scenario.a);
  }

  public updateLayout(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover background proportionally
    const texW = 2048;
    const texH = 1024;
    const scale = Math.max(width / texW, height / texH);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(scale);

    // Compute safe central playfield between top-bar and bottom-console
    const isShort = height < 460;
    const isCompact = width < 960;
    const topSafe = isShort ? 50 : isCompact ? 62 : 70;
    const bottomSafe = isShort ? 54 : isCompact ? 64 : 74;
    const sidePad = isCompact ? 16 : Math.max(24, Math.min(72, width * 0.055));

    const availW = Math.max(280, width - sidePad * 2);
    const availH = Math.max(200, height - topSafe - bottomSafe);
    const gap = isShort ? 8 : 12;

    const graphH = Math.round(availH * 0.60);
    const basinH = Math.max(82, availH - graphH - gap);

    this.graphRect.setTo(sidePad, topSafe, availW, graphH);
    this.basinRect.setTo(sidePad, topSafe + graphH + gap, availW, basinH);

    // Position turbine inside right chamber of basin
    const turbineSize = Phaser.Math.Clamp(basinH * 0.54, 42, 92);
    this.turbineSprite
      .setPosition(this.basinRect.right - turbineSize * 0.66 - 10, this.basinRect.centerY + 6)
      .setDisplaySize(turbineSize, turbineSize);

    // Position adaptive probe scale
    const probeSize = Phaser.Math.Clamp(graphH * 0.19, 32, 54);
    this.probeSprite.setDisplaySize(probeSize, probeSize);

    // Redraw subtle dark scrim behind viewport for high contrast
    this.bgDim.clear();
    this.bgDim.fillStyle(0x050d1a, 0.54);
    this.bgDim.fillRect(0, 0, width, height);
  }

  public override update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    this.simTime += dt;

    if (this.ftcUnlocked && this.ftcSweep < 1) {
      this.ftcSweep = Math.min(1, this.ftcSweep + dt * 1.35);
    }

    if (this.probeActive) {
      this.probeScanPhase += dt * 0.42;
    }

    const scenario = this.getScenario();
    let desiredLevel = this.targetWaterLevel;
    let instantRate = this.evaluation.sum / Math.max(1, scenario.b - scenario.a);

    if (this.scrubT !== null) {
      const cum = cumulativeIntegralAt(scenario, this.scrubT);
      desiredLevel = Phaser.Math.Clamp(scenario.baseLevel + cum, 20, scenario.capacity);
      instantRate = scenario.rate(this.scrubT);
    }

    // Smooth hydraulic water level response
    this.displayedWaterLevel += (desiredLevel - this.displayedWaterLevel) * Math.min(1, dt * 6.5);

    // Spin turbine wheel proportional to flow magnitude (direction reverses on negative drain!)
    const spinSpeed = (0.7 + Math.min(5.5, Math.abs(instantRate) * 0.16)) * (instantRate < 0 ? -1.4 : 1.0);
    this.turbineAngle += spinSpeed * dt;
    if (this.turbineSprite) {
      this.turbineSprite.setRotation(this.turbineAngle);
    }

    // Update bubbles
    for (const b of this.bubbles) {
      b.ry -= b.speed * dt;
      if (b.ry < 0.04) {
        b.ry = 0.96;
        b.rx = 0.04 + Math.random() * 0.92;
      }
    }

    // Spawn inflow / outflow water droplets
    const tankLeft = this.basinRect.x + 48;
    const tankRight = this.basinRect.right - this.turbineSprite.displayWidth - 26;
    const tankTop = this.basinRect.y + 26;
    const tankH = Math.max(40, this.basinRect.height - 34);
    const fillRatio = Phaser.Math.Clamp(this.displayedWaterLevel / scenario.capacity, 0.04, 0.98);
    const waterSurfaceY = tankTop + tankH * (1 - fillRatio);

    if (Math.random() < Math.min(0.85, dt * 28)) {
      if (instantRate >= 0) {
        // Pouring inflow droplets from left pipe
        this.droplets.push({
          x: tankLeft + 4 + Math.random() * 14,
          y: tankTop + 10 + Math.random() * 6,
          vx: 35 + Math.random() * 55,
          vy: 25 + Math.random() * 45,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          color: 0x7dd3fc,
        });
      } else {
        // Draining amber/cyan discharge droplets near right turbine
        this.droplets.push({
          x: tankRight - 4,
          y: Math.max(waterSurfaceY + 4, tankTop + tankH * 0.65) + (Math.random() - 0.5) * 14,
          vx: 45 + Math.random() * 65,
          vy: (Math.random() - 0.5) * 35,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.3,
          color: 0xfbbf24,
        });
      }
    }

    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.life += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 170 * dt;
      if (d.life >= d.maxLife || d.y > tankTop + tankH) {
        this.droplets.splice(i, 1);
      }
    }

    this.renderGraph();
    this.renderBasin(instantRate);
  }

  private renderGraph(): void {
    const g = this.graphGfx;
    const fx = this.fxGfx;
    g.clear();
    fx.clear();

    const scenario = this.getScenario();
    const r = this.graphRect;
    const warning = this.isWarningActive();

    // Console panel frame
    g.fillStyle(0x061324, 0.88);
    g.fillRoundedRect(r.x, r.y, r.width, r.height, 10);

    // Outer glow border (pulses red tint if high error / flow spike warning)
    const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 6.0);
    const borderColor = this.ftcUnlocked ? 0x34d399 : warning ? 0xef4444 : 0x38bdf8;
    const borderAlpha = this.ftcUnlocked ? 0.85 : warning ? 0.45 + 0.45 * pulse : 0.55;
    g.lineStyle(2, borderColor, borderAlpha);
    g.strokeRoundedRect(r.x, r.y, r.width, r.height, 10);

    // Flashing corner LED indicators on the graph console frame
    const ledColor = this.ftcUnlocked ? 0x34d399 : warning ? 0xff2a2a : 0x38bdf8;
    const ledAlpha = warning && !this.ftcUnlocked ? 0.35 + 0.65 * pulse : 0.85;
    const corners = [
      [r.x + 10, r.y + 10],
      [r.right - 10, r.y + 10],
      [r.x + 10, r.bottom - 10],
      [r.right - 10, r.bottom - 10],
    ];
    for (const [cx, cy] of corners) {
      g.fillStyle(ledColor, ledAlpha * 0.32);
      g.fillCircle(cx, cy, 7);
      g.fillStyle(ledColor, ledAlpha);
      g.fillCircle(cx, cy, 3.2);
    }

    // Plot area inside panel
    const padL = 56;
    const padR = 20;
    const padT = 30;
    const padB = 26;
    const plotX = r.x + padL;
    const plotY = r.y + padT;
    const plotW = Math.max(40, r.width - padL - padR);
    const plotH = Math.max(40, r.height - padT - padB);

    const mapX = (t: number) => plotX + ((t - scenario.a) / (scenario.b - scenario.a)) * plotW;
    const mapY = (y: number) => plotY + ((scenario.yMax - y) / (scenario.yMax - scenario.yMin)) * plotH;
    const zeroY = mapY(0);

    // Subtle engineering grid
    g.lineStyle(1, 0x1e3a5f, 0.45);
    const xTicks = 8;
    for (let i = 0; i <= xTicks; i++) {
      const gx = plotX + (plotW * i) / xTicks;
      g.lineBetween(gx, plotY, gx, plotY + plotH);
    }
    const yTicks = 4;
    for (let j = 0; j <= yTicks; j++) {
      const gy = plotY + (plotH * j) / yTicks;
      g.lineBetween(plotX, gy, plotX + plotW, gy);
    }

    // Draw Riemann Slices (fade slightly as FTC exact integral sweeps across)
    const sliceAlphaScale = this.ftcUnlocked ? Math.max(0.18, 1 - this.ftcSweep * 0.82) : 1.0;

    for (const slice of this.evaluation.slices) {
      const sx0 = mapX(slice.x0);
      const sx1 = mapX(slice.x1);
      const sw = Math.max(1, sx1 - sx0);

      const posColor = 0x0ea5e9; // Translucent cobalt/cyan blue for positive inflow
      const negColor = 0xf97316; // Translucent amber/coral for negative outflow
      const fillCol = slice.isPositive ? posColor : negColor;
      const strokeCol = slice.isPositive ? 0x7dd3fc : 0xfdba74;

      if (this.method === 'trapezoid') {
        const py0 = mapY(slice.yLeft);
        const py1 = mapY(slice.yRight);
        g.fillStyle(fillCol, 0.36 * sliceAlphaScale);
        g.beginPath();
        g.moveTo(sx0, zeroY);
        g.lineTo(sx0, py0);
        g.lineTo(sx1, py1);
        g.lineTo(sx1, zeroY);
        g.closePath();
        g.fillPath();

        g.lineStyle(1.3, strokeCol, 0.78 * sliceAlphaScale);
        g.beginPath();
        g.moveTo(sx0, zeroY);
        g.lineTo(sx0, py0);
        g.lineTo(sx1, py1);
        g.lineTo(sx1, zeroY);
        g.closePath();
        g.strokePath();
      } else {
        const sy = mapY(slice.sampleY);
        const rectTop = Math.min(zeroY, sy);
        const rectH = Math.abs(zeroY - sy);

        g.fillStyle(fillCol, 0.36 * sliceAlphaScale);
        g.fillRect(sx0, rectTop, sw, rectH);
        g.lineStyle(1.3, strokeCol, 0.78 * sliceAlphaScale);
        g.strokeRect(sx0, rectTop, sw, rectH);

        // Sample point dot (only when n <= 36 so it doesn't clutter high n)
        if (this.n <= 36 && !this.ftcUnlocked) {
          g.fillStyle(0xffffff, 0.92);
          g.fillCircle(mapX(slice.sampleT), sy, 2.6);
        }
      }
    }

    // Draw Smooth Exact Integral Shading when FTC is unlocked (Δt → 0 sweep!)
    if (this.ftcUnlocked && this.ftcSweep > 0.01) {
      const sweepEndT = scenario.a + (scenario.b - scenario.a) * this.ftcSweep;
      const segs = 140;
      const stepT = (sweepEndT - scenario.a) / segs;

      for (let i = 0; i < segs; i++) {
        const t0 = scenario.a + i * stepT;
        const t1 = t0 + stepT;
        const y0 = scenario.rate(t0);
        const y1 = scenario.rate(t1);
        const isPos = (y0 + y1) >= 0;
        g.fillStyle(isPos ? 0x34d399 : 0xfb7185, 0.34);
        g.beginPath();
        g.moveTo(mapX(t0), zeroY);
        g.lineTo(mapX(t0), mapY(y0));
        g.lineTo(mapX(t1), mapY(y1));
        g.lineTo(mapX(t1), zeroY);
        g.closePath();
        g.fillPath();
      }

      // Glowing sweep laser line during unlock animation
      if (this.ftcSweep < 0.99) {
        const lx = mapX(sweepEndT);
        fx.lineStyle(2.5, 0x34d399, 0.95);
        fx.lineBetween(lx, plotY, lx, plotY + plotH);
      }
    }

    // Horizontal r(t) = 0 axis (crisp bright axis)
    g.lineStyle(1.8, 0xe2e8f0, 0.85);
    g.lineBetween(plotX, zeroY, plotX + plotW, zeroY);

    // Smooth Inflow-Rate Curve r(t)
    const curveSamples = 180;
    // Outer glow stroke
    g.lineStyle(5, this.ftcUnlocked ? 0x34d399 : 0x38bdf8, 0.25);
    g.beginPath();
    for (let i = 0; i <= curveSamples; i++) {
      const t = scenario.a + ((scenario.b - scenario.a) * i) / curveSamples;
      const cx = mapX(t);
      const cy = mapY(scenario.rate(t));
      if (i === 0) g.moveTo(cx, cy);
      else g.lineTo(cx, cy);
    }
    g.strokePath();

    // Crisp core curve
    g.lineStyle(2.4, this.ftcUnlocked ? 0x6ee7b7 : 0xe0f2fe, 1.0);
    g.beginPath();
    for (let i = 0; i <= curveSamples; i++) {
      const t = scenario.a + ((scenario.b - scenario.a) * i) / curveSamples;
      const cx = mapX(t);
      const cy = mapY(scenario.rate(t));
      if (i === 0) g.moveTo(cx, cy);
      else g.lineTo(cx, cy);
    }
    g.strokePath();

    // Adaptive Probe visual: inflection-point locks & gliding probe drone
    if (this.probeActive) {
      const inflections = this.evaluation.inflectionPoints;
      for (const ip of inflections) {
        const ix = mapX(ip);
        const iy = mapY(scenario.rate(ip));
        // Vertical dashed inflection lock line
        fx.lineStyle(1.4, 0xfbbf24, 0.65);
        for (let dy = plotY; dy < plotY + plotH; dy += 8) {
          fx.lineBetween(ix, dy, ix, Math.min(plotY + plotH, dy + 4));
        }
        // Pulsing lock reticle on curve
        const ringR = 7 + 3 * Math.sin(this.simTime * 5.5 + ip);
        fx.lineStyle(2, 0xfbbf24, 0.95);
        fx.strokeCircle(ix, iy, ringR);
        fx.fillStyle(0xfef08a, 1);
        fx.fillCircle(ix, iy, 3);
      }

      // Glide adaptive probe sprite smoothly along the curve
      const scanRatio = 0.5 - 0.5 * Math.cos(this.probeScanPhase * Math.PI);
      const probeT = scenario.a + scanRatio * (scenario.b - scenario.a);
      const px = mapX(probeT);
      const py = Phaser.Math.Clamp(mapY(scenario.rate(probeT)) - 22, plotY + 12, plotY + plotH - 12);
      this.probeSprite.setVisible(true).setPosition(px, py);

      // Sonar beam from probe down to curve
      fx.lineStyle(2, 0x38bdf8, 0.55);
      fx.lineBetween(px, py + 10, px, mapY(scenario.rate(probeT)));
    } else {
      this.probeSprite.setVisible(false);
    }

    // Interactive Scrub Cursor
    if (this.scrubT !== null) {
      const sx = mapX(this.scrubT);
      const sy = mapY(scenario.rate(this.scrubT));
      const cum = cumulativeIntegralAt(scenario, this.scrubT);

      fx.lineStyle(1.5, 0x7dd3fc, 0.85);
      fx.lineBetween(sx, plotY, sx, plotY + plotH);
      fx.fillStyle(0x38bdf8, 1);
      fx.fillCircle(sx, sy, 4.5);

      this.scrubReadoutText
        .setVisible(true)
        .setText(`t=${this.scrubT.toFixed(2)}h | r=${formatSigned(scenario.rate(this.scrubT), 1)} L/h | ∫=${formatSigned(cum, 1)} L`)
        .setPosition(Phaser.Math.Clamp(sx, plotX + 120, plotX + plotW - 120), plotY + 22);
    } else {
      this.scrubReadoutText.setVisible(false);
    }

    // Update crisp canvas labels
    this.formulaText
      .setText(`${scenario.formulaLabel}   [a=${scenario.a}, b=${scenario.b}]`)
      .setPosition(r.x + 22, r.y + 8);

    const statusCopy = this.ftcUnlocked
      ? `FTC EXACT: ${formatSigned(this.evaluation.exactIntegral, 2)} L`
      : this.evaluation.withinTolerance
        ? `READY — PRESS LOCK FTC (E)`
        : `TARGET TOL: ±${scenario.tolerance.toFixed(1)} L`;

    this.tolHintText
      .setText(statusCopy)
      .setColor(this.ftcUnlocked || this.evaluation.withinTolerance ? '#34d399' : '#fbbf24')
      .setPosition(r.right - 22, r.y + 9);

    this.axisYTopText.setText(`+${scenario.yMax}`).setPosition(plotX - 8, plotY + 4);
    this.axisYZeroText.setPosition(plotX - 8, zeroY);
    this.axisYBotText.setText(`${scenario.yMin}`).setPosition(plotX - 8, plotY + plotH - 4);

    this.axisXStartText.setText(`t=${scenario.a}h`).setPosition(plotX, plotY + plotH + 5);
    this.axisXMidText.setText(`t=${((scenario.a + scenario.b) * 0.5).toFixed(1)}h`).setPosition(plotX + plotW * 0.5, plotY + plotH + 5);
    this.axisXEndText.setText(`t=${scenario.b}h`).setPosition(plotX + plotW, plotY + plotH + 5);
  }

  private renderBasin(instantRate: number): void {
    const b = this.basinGfx;
    b.clear();

    const scenario = this.getScenario();
    const r = this.basinRect;
    const outOfSafe = this.displayedWaterLevel < scenario.safeMin || this.displayedWaterLevel > scenario.safeMax;

    // Outer dam cross-section casing
    b.fillStyle(0x071526, 0.88);
    b.fillRoundedRect(r.x, r.y, r.width, r.height, 10);
    b.lineStyle(2, outOfSafe ? 0xef4444 : 0x38bdf8, outOfSafe ? 0.85 : 0.45);
    b.strokeRoundedRect(r.x, r.y, r.width, r.height, 10);

    // Interior concrete reservoir tank geometry
    const pipeZoneW = 46;
    const turbineZoneW = Math.max(66, this.turbineSprite.displayWidth + 24);
    const tankX = r.x + pipeZoneW;
    const tankY = r.y + 26;
    const tankW = Math.max(100, r.width - pipeZoneW - turbineZoneW);
    const tankH = Math.max(40, r.height - 34);

    // Concrete tank interior wall
    b.fillStyle(0x030c17, 0.92);
    b.fillRect(tankX, tankY, tankW, tankH);

    // Left Inflow Pipe
    const pipeY = tankY + 8;
    b.fillStyle(0x334155, 1);
    b.fillRect(r.x + 8, pipeY, pipeZoneW - 4, 14);
    b.lineStyle(1.5, 0x64748b, 0.9);
    b.strokeRect(r.x + 8, pipeY, pipeZoneW - 4, 14);

    // Animated water stream pouring from left inflow pipe when rate >= 0
    const fillRatio = Phaser.Math.Clamp(this.displayedWaterLevel / scenario.capacity, 0.04, 0.98);
    const surfaceY = tankY + tankH * (1 - fillRatio);

    if (instantRate >= -0.5) {
      const streamAlpha = Phaser.Math.Clamp(0.35 + Math.abs(instantRate) * 0.03, 0.35, 0.92);
      b.fillStyle(0x38bdf8, streamAlpha);
      b.beginPath();
      b.moveTo(tankX, pipeY + 3);
      b.lineTo(tankX + 16, pipeY + 3);
      b.lineTo(tankX + 30, surfaceY + 4);
      b.lineTo(tankX + 6, surfaceY + 4);
      b.closePath();
      b.fillPath();
    }

    // Animated Reservoir Water Body with dual-wave surface
    const waveSegs = 44;
    const waveAmp = 2.6 + Math.min(4.5, Math.abs(instantRate) * 0.12);

    // Back translucent wave
    b.fillStyle(0x0284c7, 0.55);
    b.beginPath();
    b.moveTo(tankX, tankY + tankH);
    for (let i = 0; i <= waveSegs; i++) {
      const ratio = i / waveSegs;
      const wx = tankX + ratio * tankW;
      const wy =
        surfaceY +
        Math.sin(ratio * Math.PI * 5 + this.simTime * 3.4) * waveAmp * 0.75 +
        Math.cos(ratio * Math.PI * 9 - this.simTime * 2.2) * (waveAmp * 0.35);
      b.lineTo(wx, Phaser.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
    }
    b.lineTo(tankX + tankW, tankY + tankH);
    b.closePath();
    b.fillPath();

    // Front bright translucent water layer
    const waterColor = outOfSafe ? 0x0ea5e9 : 0x0369a1;
    b.fillStyle(waterColor, 0.72);
    b.beginPath();
    b.moveTo(tankX, tankY + tankH);
    for (let i = 0; i <= waveSegs; i++) {
      const ratio = i / waveSegs;
      const wx = tankX + ratio * tankW;
      const wy =
        surfaceY +
        Math.sin(ratio * Math.PI * 4 - this.simTime * 4.1) * waveAmp +
        Math.sin(ratio * Math.PI * 11 + this.simTime * 2.8) * (waveAmp * 0.3);
      b.lineTo(wx, Phaser.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
    }
    b.lineTo(tankX + tankW, tankY + tankH);
    b.closePath();
    b.fillPath();

    // Glowing water crest line
    b.lineStyle(2, 0xbae6fd, 0.85);
    b.beginPath();
    for (let i = 0; i <= waveSegs; i++) {
      const ratio = i / waveSegs;
      const wx = tankX + ratio * tankW;
      const wy =
        surfaceY +
        Math.sin(ratio * Math.PI * 4 - this.simTime * 4.1) * waveAmp +
        Math.sin(ratio * Math.PI * 11 + this.simTime * 2.8) * (waveAmp * 0.3);
      if (i === 0) b.moveTo(wx, Phaser.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
      else b.lineTo(wx, Phaser.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
    }
    b.strokePath();

    // Rising bubbles inside water
    for (const bub of this.bubbles) {
      const bx = tankX + bub.rx * tankW;
      const by = surfaceY + 6 + bub.ry * Math.max(0, tankY + tankH - surfaceY - 10);
      if (by > surfaceY + 4 && by < tankY + tankH - 3) {
        b.lineStyle(1, 0xbae6fd, 0.5);
        b.strokeCircle(bx, by, bub.radius);
      }
    }

    // Splash & drainage droplets
    for (const d of this.droplets) {
      const alpha = Math.max(0, 1 - d.life / d.maxLife);
      b.fillStyle(d.color, alpha);
      b.fillCircle(d.x, d.y, 2.3);
    }

    // Safe Capacity Zone Gauge along right inner tank wall
    const safeTopY = tankY + tankH * (1 - scenario.safeMax / scenario.capacity);
    const safeBotY = tankY + tankH * (1 - scenario.safeMin / scenario.capacity);
    const gaugeX = tankX + tankW - 14;

    // Safe zone green bracket
    b.fillStyle(0x34d399, 0.25);
    b.fillRect(gaugeX, safeTopY, 8, Math.max(4, safeBotY - safeTopY));
    b.lineStyle(1.5, 0x34d399, 0.85);
    b.lineBetween(gaugeX - 4, safeTopY, gaugeX + 10, safeTopY);
    b.lineBetween(gaugeX - 4, safeBotY, gaugeX + 10, safeBotY);

    // Current level pointer on gauge
    b.fillStyle(outOfSafe ? 0xef4444 : 0x7dd3fc, 1);
    b.fillTriangle(gaugeX - 8, surfaceY, gaugeX - 1, surfaceY - 4, gaugeX - 1, surfaceY + 4);

    // Right Outflow Turbine Conduit
    const conduitY = tankY + tankH * 0.56;
    b.fillStyle(instantRate < 0 ? 0xf97316 : 0x1e293b, instantRate < 0 ? 0.55 : 0.9);
    b.fillRect(tankX + tankW, conduitY, 16, 16);
    b.lineStyle(1.5, 0x64748b, 0.9);
    b.strokeRect(tankX + tankW, conduitY, 16, 16);

    // Concrete tank rim border
    b.lineStyle(2, 0x475569, 0.95);
    b.strokeRect(tankX, tankY, tankW, tankH);

    // Basin labels
    const flowDir = instantRate >= 0 ? '▲ INFLOW' : '▼ DRAINING';
    this.basinTitleText
      .setText(`RESERVOIR BASIN  ·  ${flowDir}`)
      .setColor(instantRate >= 0 ? '#7dd3fc' : '#fdba74')
      .setPosition(r.x + 14, r.y + 6);

    this.basinLevelText
      .setText(`${this.displayedWaterLevel.toFixed(0)} / ${scenario.capacity} L`)
      .setColor(outOfSafe ? '#fca5a5' : '#34d399')
      .setPosition(r.right - 14, r.y + 6);

    if (this.displayedWaterLevel > scenario.safeMax) {
      this.basinWarnText.setText('⚠ OVERFLOW RISK').setVisible(true).setPosition(r.centerX, r.y + 6);
    } else if (this.displayedWaterLevel < scenario.safeMin) {
      this.basinWarnText.setText('⚠ LOW-LEVEL WARNING').setVisible(true).setPosition(r.centerX, r.y + 6);
    } else {
      this.basinWarnText.setVisible(false);
    }
  }
}
