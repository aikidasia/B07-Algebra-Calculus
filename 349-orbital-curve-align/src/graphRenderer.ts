import { evalTransformed, formatNum } from './levels';
import type { AlignmentMetrics, ScreenState, TierConfig, TransformState } from './types';

export interface GraphRenderContext {
  screen: ScreenState;
  tier: TierConfig;
  displayTransform: TransformState;
  alignment: AlignmentMetrics;
  showBaseFn: boolean;
  hoveredX: number | null;
  time: number;
  transmitProgress: number; // 0 when idle, 0..1 during lock-on beam sweep
  finaleProgress: number;   // 0..1 during Mission Control image downlink
}

export class BlueprintRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 420;
  private dpr = 1;
  private satelliteImg: HTMLImageElement;
  private satelliteImgReady = false;

  // Cached plot bounds for pointer hit-testing
  private plotLeft = 48;
  private plotTop = 28;
  private plotWidth = 544;
  private plotHeight = 356;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D context for blueprint canvas');
    }
    this.ctx = ctx;

    this.satelliteImg = new Image();
    this.satelliteImg.onload = () => {
      this.satelliteImgReady = true;
    };
    this.satelliteImg.src = 'assets/images/satellite_capture.jpg';
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.round(rect.width);
    this.height = Math.round(rect.height);
    const targetW = Math.round(this.width * this.dpr);
    const targetH = Math.round(this.height * this.dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  screenToMathX(clientX: number, tier: TierConfig): number | null {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    if (px < this.plotLeft || px > this.plotLeft + this.plotWidth) return null;
    const [xMin, xMax] = tier.xRange;
    const t = (px - this.plotLeft) / this.plotWidth;
    return xMin + t * (xMax - xMin);
  }

  render(rc: GraphRenderContext): void {
    this.resize();
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (rc.screen === 'title') {
      this.renderTitleBackdrop(ctx, rc.time);
    } else if (rc.screen === 'finale') {
      this.renderFinaleScene(ctx, rc.time, rc.finaleProgress);
    } else {
      this.renderCoordinateGraph(ctx, rc);
    }

    ctx.restore();
  }

  private renderTitleBackdrop(ctx: CanvasRenderingContext2D, time: number): void {
    const w = this.width;
    const h = this.height;

    // Deep blueprint radial gradient
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, '#0F1C36');
    bg.addColorStop(0.65, '#091020');
    bg.addColorStop(1, '#050912');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle blueprint grid
    const step = 36;
    ctx.strokeStyle = 'rgba(44, 110, 185, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (w / 2) % step; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = (h / 2) % step; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Orbital radar rings
    const cx = w * 0.5;
    const cy = h * 0.52;
    const maxR = Math.min(w, h) * 0.44;
    ctx.strokeStyle = 'rgba(34, 230, 255, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR * i) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Animated cyan target sine wave & magenta morphing ghost wave
    const drawWave = (
      color: string,
      glow: string,
      phase: number,
      amp: number,
      freq: number,
      yOff: number,
      lineW: number,
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 16;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 4) {
        const nx = (px / w) * Math.PI * 4 * freq;
        const py = cy + yOff + Math.sin(nx + phase) * amp;
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    };

    const drift = Math.sin(time * 0.75) * 0.9;
    drawWave('#22E6FF', 'rgba(34, 230, 255, 0.85)', time * 0.5, h * 0.14, 1.0, 0, 2.5);
    drawWave(
      '#FF2EDB',
      'rgba(255, 46, 219, 0.85)',
      time * 0.5 + drift,
      h * 0.14 * (0.9 + 0.12 * Math.cos(time * 0.6)),
      1.0,
      Math.sin(time * 0.45) * 18,
      2.5,
    );

    // Subtle orbiting satellite node
    const satAngle = time * 0.35;
    const sx = cx + Math.cos(satAngle) * maxR;
    const sy = cy + Math.sin(satAngle) * maxR * 0.45;
    ctx.save();
    ctx.fillStyle = '#22E6FF';
    ctx.shadowColor = '#22E6FF';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(sx, sy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private renderCoordinateGraph(
    ctx: CanvasRenderingContext2D,
    rc: GraphRenderContext,
  ): void {
    const { tier, displayTransform, alignment, showBaseFn, hoveredX, time, transmitProgress } = rc;
    const w = this.width;
    const h = this.height;

    // Background fill
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#081020');
    bg.addColorStop(1, '#060B16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Compute margins
    const padL = Math.max(36, Math.min(46, w * 0.08));
    const padR = 20;
    const padT = 22;
    const padB = Math.max(30, Math.min(38, h * 0.09));
    this.plotLeft = padL;
    this.plotTop = padT;
    this.plotWidth = Math.max(40, w - padL - padR);
    this.plotHeight = Math.max(40, h - padT - padB);

    const [xMin, xMax] = tier.xRange;
    const [yMin, yMax] = tier.yRange;

    const toPxX = (x: number) =>
      this.plotLeft + ((x - xMin) / (xMax - xMin)) * this.plotWidth;
    const toPxY = (y: number) =>
      this.plotTop + ((yMax - y) / (yMax - yMin)) * this.plotHeight;

    // Plot interior backdrop
    ctx.fillStyle = 'rgba(10, 19, 36, 0.72)';
    ctx.fillRect(this.plotLeft, this.plotTop, this.plotWidth, this.plotHeight);

    // Clip grid & curves to plot area
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.plotLeft, this.plotTop, this.plotWidth, this.plotHeight);
    ctx.clip();

    // Minor 0.5 grid lines
    ctx.strokeStyle = 'rgba(42, 92, 160, 0.13)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.ceil(xMin * 2) / 2; x <= xMax; x += 0.5) {
      if (Math.abs(x - Math.round(x)) < 0.01) continue;
      const px = Math.round(toPxX(x)) + 0.5;
      ctx.moveTo(px, this.plotTop);
      ctx.lineTo(px, this.plotTop + this.plotHeight);
    }
    for (let y = Math.ceil(yMin * 2) / 2; y <= yMax; y += 0.5) {
      if (Math.abs(y - Math.round(y)) < 0.01) continue;
      const py = Math.round(toPxY(y)) + 0.5;
      ctx.moveTo(this.plotLeft, py);
      ctx.lineTo(this.plotLeft + this.plotWidth, py);
    }
    ctx.stroke();

    // Major 1.0 grid lines
    ctx.strokeStyle = 'rgba(56, 130, 212, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
      const px = Math.round(toPxX(x)) + 0.5;
      ctx.moveTo(px, this.plotTop);
      ctx.lineTo(px, this.plotTop + this.plotHeight);
    }
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
      const py = Math.round(toPxY(y)) + 0.5;
      ctx.moveTo(this.plotLeft, py);
      ctx.lineTo(this.plotLeft + this.plotWidth, py);
    }
    ctx.stroke();

    // Coordinate Axes (x = 0, y = 0)
    ctx.strokeStyle = 'rgba(130, 195, 255, 0.62)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (xMin <= 0 && xMax >= 0) {
      const ax = Math.round(toPxX(0)) + 0.5;
      ctx.moveTo(ax, this.plotTop);
      ctx.lineTo(ax, this.plotTop + this.plotHeight);
    }
    if (yMin <= 0 && yMax >= 0) {
      const ay = Math.round(toPxY(0)) + 0.5;
      ctx.moveTo(this.plotLeft, ay);
      ctx.lineTo(this.plotLeft + this.plotWidth, ay);
    }
    ctx.stroke();

    // Hovered X vertical telemetry guide
    if (hoveredX !== null) {
      const hx = toPxX(hoveredX);
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 230, 255, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(hx, this.plotTop);
      ctx.lineTo(hx, this.plotTop + this.plotHeight);
      ctx.stroke();
      ctx.restore();
    }

    // Helper to draw a function curve cleanly
    const drawCurve = (
      fn: (x: number) => number,
      strokeStyle: string,
      lineWidth: number,
      glowColor: string | null,
      glowBlur: number,
      dash: number[] = [],
    ) => {
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (dash.length) ctx.setLineDash(dash);
      if (glowColor) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = glowBlur;
      }
      ctx.beginPath();
      const samples = Math.max(200, Math.round(this.plotWidth / 2));
      let started = false;
      for (let i = 0; i <= samples; i++) {
        const x = xMin + ((xMax - xMin) * i) / samples;
        const y = fn(x);
        if (!Number.isFinite(y) || y < yMin - 20 || y > yMax + 20) {
          started = false;
          continue;
        }
        const px = toPxX(x);
        const py = toPxY(y);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    // 1. Optional subtle base function f(x)
    if (showBaseFn) {
      drawCurve(
        (x) => tier.baseFn.eval(x),
        'rgba(155, 186, 224, 0.42)',
        1.75,
        null,
        0,
        [6, 5],
      );
    }

    // 2. Vertical residual error bars between ghost curve and target curve at table sample x values
    for (const row of alignment.rows) {
      const px = toPxX(row.x);
      const gy = evalTransformed(tier.baseFn, row.x, displayTransform);
      const pyGhost = toPxY(gy);
      const pyTarget = toPxY(row.targetY);
      if (Math.abs(pyGhost - pyTarget) > 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 130, 92, 0.55)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px, pyGhost);
        ctx.lineTo(px, pyTarget);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Bright Cyan Target Curve g(x)
    drawCurve(
      (x) => evalTransformed(tier.baseFn, x, tier.target),
      '#22E6FF',
      3.0,
      'rgba(34, 230, 255, 0.85)',
      14,
    );

    // 4. Glowing Magenta Ghost Curve (morphs smoothly; locks to emerald-cyan when aligned!)
    const ghostColor = alignment.isAligned ? '#2EFF9B' : '#FF2EDB';
    const ghostGlow = alignment.isAligned
      ? 'rgba(46, 255, 155, 0.92)'
      : 'rgba(255, 46, 219, 0.92)';
    drawCurve(
      (x) => evalTransformed(tier.baseFn, x, displayTransform),
      ghostColor,
      alignment.isAligned ? 3.6 : 3.1,
      ghostGlow,
      alignment.isAligned ? 18 : 15,
    );

    // 5. Sample Points (Target diamonds + Ghost dots)
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);
    for (const row of alignment.rows) {
      const px = toPxX(row.x);
      const pyTarget = toPxY(row.targetY);
      const gy = evalTransformed(tier.baseFn, row.x, displayTransform);
      const pyGhost = toPxY(gy);
      const isHovered = hoveredX !== null && Math.abs(hoveredX - row.x) < 0.01;

      // Target hollow cyan diamond
      ctx.save();
      ctx.translate(px, pyTarget);
      ctx.rotate(Math.PI / 4);
      const dSize = isHovered ? 6.5 : 5;
      ctx.strokeStyle = row.matched ? '#2EFF9B' : '#22E6FF';
      ctx.lineWidth = isHovered ? 2.4 : 1.8;
      ctx.fillStyle = row.matched ? 'rgba(46, 255, 155, 0.3)' : 'rgba(7, 11, 20, 0.85)';
      ctx.fillRect(-dSize, -dSize, dSize * 2, dSize * 2);
      ctx.strokeRect(-dSize, -dSize, dSize * 2, dSize * 2);
      ctx.restore();

      // Ghost point
      ctx.save();
      ctx.fillStyle = row.matched ? '#2EFF9B' : '#FF2EDB';
      ctx.shadowColor = row.matched ? '#2EFF9B' : '#FF2EDB';
      ctx.shadowBlur = isHovered ? 14 : 9;
      ctx.beginPath();
      ctx.arc(px, pyGhost, isHovered ? 5.2 : 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Pulsing lock ring on matched points
      if (row.matched) {
        ctx.save();
        ctx.strokeStyle = `rgba(46, 255, 155, ${0.35 + pulse * 0.45})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px, pyTarget, 7.5 + pulse * 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 6. Lock-on laser sweep during transmission
    if (transmitProgress > 0) {
      const sweepX = this.plotLeft + transmitProgress * this.plotWidth;
      const grad = ctx.createLinearGradient(sweepX - 70, 0, sweepX + 12, 0);
      grad.addColorStop(0, 'rgba(46, 255, 155, 0)');
      grad.addColorStop(0.85, 'rgba(46, 255, 155, 0.35)');
      grad.addColorStop(1, 'rgba(34, 230, 255, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(sweepX - 70, this.plotTop, 82, this.plotHeight);

      ctx.strokeStyle = '#E8FFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sweepX, this.plotTop);
      ctx.lineTo(sweepX, this.plotTop + this.plotHeight);
      ctx.stroke();
    }

    ctx.restore(); // End plot clip

    // Plot border frame
    ctx.strokeStyle = alignment.isAligned
      ? 'rgba(46, 255, 155, 0.7)'
      : 'rgba(56, 130, 212, 0.48)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(this.plotLeft, this.plotTop, this.plotWidth, this.plotHeight);

    // Axis Tick Labels
    ctx.fillStyle = 'rgba(164, 202, 240, 0.82)';
    ctx.font = '11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
      const px = toPxX(x);
      if (px < this.plotLeft + 8 || px > this.plotLeft + this.plotWidth - 8) continue;
      ctx.fillText(String(x), px, this.plotTop + this.plotHeight + 6);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
      const py = toPxY(y);
      if (py < this.plotTop + 8 || py > this.plotTop + this.plotHeight - 8) continue;
      ctx.fillText(String(y), this.plotLeft - 7, py);
    }

    // Axis names anchored to the actual x=0 and y=0 axes
    ctx.fillStyle = 'rgba(34, 230, 255, 0.85)';
    ctx.font = 'bold 12px "Space Mono", monospace';
    if (yMin <= 0 && yMax >= 0) {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('x', this.plotLeft + this.plotWidth - 6, toPxY(0) - 4);
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('y', toPxX(0) + 7, this.plotTop + 5);
    }

    // Compact legend badge in top-right of plot
    const legendItems = [
      { color: '#22E6FF', label: 'TARGET g(x)' },
      { color: alignment.isAligned ? '#2EFF9B' : '#FF2EDB', label: alignment.isAligned ? 'LOCKED' : 'GHOST y' },
    ];
    if (showBaseFn) {
      legendItems.push({ color: 'rgba(155, 186, 224, 0.75)', label: `BASE ${tier.baseFn.formulaText}` });
    }
    ctx.font = '11px "Space Mono", monospace';
    let lx = this.plotLeft + this.plotWidth - 10;
    const ly = this.plotTop + 10;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = legendItems.length - 1; i >= 0; i--) {
      const item = legendItems[i];
      const tw = ctx.measureText(item.label).width;
      const pillW = tw + 22;
      const pillH = 20;
      const pillX = lx - pillW;
      ctx.fillStyle = 'rgba(7, 13, 26, 0.84)';
      ctx.strokeStyle = 'rgba(56, 130, 212, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(pillX, ly, pillW, pillH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(pillX + 9, ly + pillH / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#DCEBFF';
      ctx.fillText(item.label, lx - 6, ly + pillH / 2 + 0.5);
      lx = pillX - 6;
    }

    // Hover callout pill
    if (hoveredX !== null) {
      const row = alignment.rows.find((r) => Math.abs(r.x - hoveredX) < 0.01);
      if (row) {
        const text = `x=${formatNum(row.x)}  Ghost:${formatNum(row.ghostY)}  Target:${formatNum(row.targetY)}`;
        ctx.font = 'bold 11px "Space Mono", monospace';
        const tw = ctx.measureText(text).width + 16;
        const bx = Math.min(
          Math.max(this.plotLeft + 8, toPxX(row.x) - tw / 2),
          this.plotLeft + this.plotWidth - tw - 8,
        );
        const by = this.plotTop + this.plotHeight - 28;
        ctx.fillStyle = 'rgba(7, 14, 28, 0.92)';
        ctx.strokeStyle = row.matched ? '#2EFF9B' : '#22E6FF';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 22, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F0FAFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + tw / 2, by + 11.5);
      }
    }
  }

  private renderFinaleScene(
    ctx: CanvasRenderingContext2D,
    time: number,
    progress: number,
  ): void {
    const w = this.width;
    const h = this.height;

    // Deep orbital space backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040812');
    bg.addColorStop(0.5, '#091428');
    bg.addColorStop(1, '#060D1C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle blueprint grid
    ctx.strokeStyle = 'rgba(42, 110, 185, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Satellite icon at top-center
    const satX = w * 0.5;
    const satY = Math.max(32, h * 0.11);
    const frameW = Math.min(w * 0.78, (h * 0.62) * (16 / 9));
    const frameH = frameW * (9 / 16);
    const frameX = (w - frameW) / 2;
    const frameY = Math.min(h - frameH - 18, satY + 46);

    // Downlink telemetry beam cone from satellite to Mission Control frame
    const beamGrad = ctx.createLinearGradient(satX, satY + 12, satX, frameY + frameH * 0.5);
    beamGrad.addColorStop(0, 'rgba(34, 230, 255, 0.42)');
    beamGrad.addColorStop(0.55, 'rgba(46, 255, 155, 0.16)');
    beamGrad.addColorStop(1, 'rgba(34, 230, 255, 0.03)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(satX - 10, satY + 12);
    ctx.lineTo(satX + 10, satY + 12);
    ctx.lineTo(frameX + frameW, frameY);
    ctx.lineTo(frameX, frameY);
    ctx.closePath();
    ctx.fill();

    // Animated data packets descending the beam
    for (let i = 0; i < 12; i++) {
      const t = (time * 0.8 + i / 12) % 1;
      const py = satY + 14 + t * (frameY - satY - 14);
      const spread = (i % 2 === 0 ? 1 : -1) * ((i * 37) % 100) / 100;
      const halfW = 10 + t * (frameW * 0.45 - 10);
      const px = satX + spread * halfW;
      ctx.fillStyle = i % 3 === 0 ? '#FF2EDB' : '#22E6FF';
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }

    // Draw stylized Orbital Satellite
    ctx.save();
    ctx.translate(satX, satY);
    ctx.rotate(Math.sin(time * 1.1) * 0.04);
    // Solar panels
    ctx.fillStyle = '#0E3159';
    ctx.strokeStyle = '#22E6FF';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-62, -9, 44, 18);
    ctx.strokeRect(-62, -9, 44, 18);
    ctx.fillRect(18, -9, 44, 18);
    ctx.strokeRect(18, -9, 44, 18);
    // Panel grid lines
    ctx.strokeStyle = 'rgba(34, 230, 255, 0.4)';
    ctx.beginPath();
    for (let gx = -50; gx <= -28; gx += 11) {
      ctx.moveTo(gx, -9);
      ctx.lineTo(gx, 9);
    }
    for (let gx = 29; gx <= 51; gx += 11) {
      ctx.moveTo(gx, -9);
      ctx.lineTo(gx, 9);
    }
    ctx.stroke();
    // Satellite core bus
    ctx.fillStyle = '#182844';
    ctx.strokeStyle = '#E8FFFF';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-14, -12, 28, 24);
    ctx.strokeRect(-14, -12, 28, 24);
    // Optical lens dish
    ctx.fillStyle = '#2EFF9B';
    ctx.shadowColor = '#2EFF9B';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 12, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Mission Control Image Receiver Frame
    ctx.save();
    ctx.fillStyle = '#07101E';
    ctx.fillRect(frameX, frameY, frameW, frameH);

    // Progressive scan-reveal of the high-res satellite capture
    const revealH = Math.min(1, progress) * frameH;
    if (this.satelliteImgReady) {
      // Unrevealed region: dark faint preview
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.drawImage(this.satelliteImg, frameX, frameY, frameW, frameH);
      ctx.restore();

      // Decoded sharp region
      ctx.save();
      ctx.beginPath();
      ctx.rect(frameX, frameY, frameW, revealH);
      ctx.clip();
      ctx.drawImage(this.satelliteImg, frameX, frameY, frameW, frameH);
      ctx.restore();
    }

    // Active scanline laser bar while decoding
    if (progress < 0.995) {
      const scanY = frameY + revealH;
      ctx.strokeStyle = '#2EFF9B';
      ctx.shadowColor = '#2EFF9B';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(frameX, scanY);
      ctx.lineTo(frameX + frameW, scanY);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Subtle telemetry corner brackets on receiver frame
    ctx.strokeStyle = progress >= 0.995 ? '#2EFF9B' : '#22E6FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(frameX, frameY, frameW, frameH);

    // Status pill overlay inside top-left of receiver frame
    const pct = Math.round(Math.min(1, progress) * 100);
    const label =
      pct >= 100
        ? 'DOWNLINK COMPLETE · 100% CLARITY · SECTOR ARCHIPELAGO-44N'
        : `DECODING ORBITAL STREAM · ${pct}%`;
    ctx.font = 'bold 11px "Space Mono", monospace';
    const lw = ctx.measureText(label).width + 18;
    ctx.fillStyle = 'rgba(6, 12, 24, 0.85)';
    ctx.fillRect(frameX + 10, frameY + 10, lw, 22);
    ctx.strokeStyle = pct >= 100 ? '#2EFF9B' : '#22E6FF';
    ctx.lineWidth = 1;
    ctx.strokeRect(frameX + 10, frameY + 10, lw, 22);
    ctx.fillStyle = pct >= 100 ? '#2EFF9B' : '#22E6FF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, frameX + 19, frameY + 21.5);
    ctx.restore();
  }
}
