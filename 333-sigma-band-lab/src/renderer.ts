import { gaussianPdf, formatSigned } from './math';
import type { LabState, SigmaBand } from './types';

export interface PlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
  xMin: number;
  xMax: number;
}

export class LabRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgReady = false;
  private bearingImg: HTMLImageElement;
  private bearingReady = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private lastPlot: PlotRect = { x: 100, y: 150, w: 1080, h: 360, xMin: 36, xMax: 64 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgReady = true;
    };
    this.bgImg.src = 'assets/bg_lab.png';

    this.bearingImg = new Image();
    this.bearingImg.onload = () => {
      this.bearingReady = true;
    };
    this.bearingImg.src = 'assets/part_bearing.png';

    this.resize();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /** Hit-test click/tap on the bell curve to select a sigma band (1, 2, or 3) */
  public hitTestSigmaBand(clientX: number, clientY: number, state: LabState): SigmaBand | null {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const p = this.lastPlot;
    if (px < p.x || px > p.x + p.w || py < p.y || py > p.y + p.h) {
      return null;
    }

    const xVal = p.xMin + ((px - p.x) / p.w) * (p.xMax - p.xMin);
    const zAbs = Math.abs((xVal - state.mu) / Math.max(0.1, state.sigma));
    if (zAbs <= 1.0) return 1;
    if (zAbs <= 2.0) return 2;
    if (zAbs <= 3.2) return 3;
    return null;
  }

  public render(state: LabState): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;

    ctx.clearRect(0, 0, W, H);

    // 1. Background lab image + atmospheric dark slate overlay
    this.drawBackground(ctx, W, H);

    // 2. Giant background monitors with slowly scrolling technical wireframe schematics
    this.drawWireframeSchematics(ctx, W, H, state.time, state.status === 'SHUTDOWN');

    // 3. Compute safe plot rectangle between top HUD/mission bar and bottom control deck
    const compact = H < 500;
    const topMargin = state.screen === 'title' ? Math.round(H * 0.14) : compact ? 98 : 138;
    const bottomMargin = state.screen === 'title' ? Math.round(H * 0.14) : compact ? 132 : 178;
    const sideMargin = Math.max(24, Math.min(92, Math.round(W * 0.065)));

    const plotW = Math.max(240, W - sideMargin * 2);
    const plotH = Math.max(130, H - topMargin - bottomMargin);
    const plotX = sideMargin;
    const plotY = topMargin;

    const isZMode = state.screen !== 'title' && state.mode === 'zscore';
    const xMin = isZMode ? -4.2 : 36;
    const xMax = isZMode ? 4.2 : 64;
    this.lastPlot = { x: plotX, y: plotY, w: plotW, h: plotH, xMin, xMax };

    // 4. Main analyzer glass frame
    this.drawAnalyzerFrame(ctx, plotX, plotY, plotW, plotH, state.status === 'SHUTDOWN');

    // 5. Render Gaussian curve & mode-specific overlays
    if (isZMode) {
      this.drawZScoreCurve(ctx, this.lastPlot, state);
    } else {
      this.drawPhysicalBellCurve(ctx, this.lastPlot, state);
    }

    // 6. Status flash sweep (green calibration flash / amber warning / crimson shutdown)
    if (state.flash.intensity > 0.01) {
      this.drawStatusFlash(ctx, W, H, state.flash.color, state.flash.intensity);
    }
  }

  private drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    if (this.bgReady) {
      const imgAspect = this.bgImg.width / this.bgImg.height;
      const viewAspect = W / H;
      let drawW = W;
      let drawH = H;
      let ox = 0;
      let oy = 0;
      if (viewAspect > imgAspect) {
        drawH = W / imgAspect;
        oy = (H - drawH) * 0.5;
      } else {
        drawW = H * imgAspect;
        ox = (W - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#07111f');
      grad.addColorStop(1, '#0d1b2d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle dark navy tint so foreground telemetry & sigma zones stay ultra-crisp
    ctx.fillStyle = 'rgba(6, 15, 28, 0.58)';
    ctx.fillRect(0, 0, W, H);
  }

  /** Slowly scrolling technical wireframe schematics on giant background monitors */
  private drawWireframeSchematics(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    time: number,
    isShutdown: boolean
  ): void {
    ctx.save();
    const strokeCol = isShutdown ? 'rgba(244, 63, 94, 0.16)' : 'rgba(34, 211, 238, 0.13)';
    const accentCol = isShutdown ? 'rgba(245, 158, 11, 0.18)' : 'rgba(20, 184, 166, 0.16)';
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1;

    // Subtle scrolling blueprint grid in background
    const scrollX = (time * 12) % 48;
    const scrollY = (time * 8) % 48;
    ctx.beginPath();
    for (let x = -48 + scrollX; x < W + 48; x += 48) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = -48 + scrollY; y < H + 48; y += 48) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // Left giant monitor wireframe: rotating precision bearing CAD blueprint
    const leftCx = W * 0.12;
    const leftCy = H * 0.44;
    const rOuter = Math.min(W, H) * 0.095;
    ctx.save();
    ctx.translate(leftCx, leftCy);
    ctx.rotate(time * 0.12);
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, rOuter * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bx = Math.cos(a) * rOuter * 0.81;
      const by = Math.sin(a) * rOuter * 0.81;
      ctx.beginPath();
      ctx.arc(bx, by, rOuter * 0.13, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Right giant monitor wireframe: scrolling caliper & harmonic trace
    const rightX = W * 0.82;
    const rightW = W * 0.15;
    const rightY = H * 0.32;
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const px = rightX + t * rightW;
      const py = rightY + Math.sin(t * 10 + time * 1.4) * 18 + Math.cos(t * 4 - time * 0.8) * 9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Vertical scrolling wireframe tick lines on right monitor
    const barY = (time * 18) % 90;
    for (let i = 0; i < 6; i++) {
      const y = H * 0.48 + ((i * 18 + barY) % 108);
      const len = 18 + ((i * 23) % 48);
      ctx.beginPath();
      ctx.moveTo(rightX, y);
      ctx.lineTo(rightX + len, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAnalyzerFrame(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    isShutdown: boolean
  ): void {
    ctx.save();
    ctx.fillStyle = isShutdown ? 'rgba(30, 8, 16, 0.78)' : 'rgba(7, 17, 30, 0.78)';
    ctx.strokeStyle = isShutdown ? 'rgba(244, 63, 94, 0.65)' : 'rgba(34, 211, 238, 0.36)';
    ctx.lineWidth = 1.5;

    this.roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();

    // Corner telemetry brackets
    const b = 14;
    ctx.strokeStyle = isShutdown ? '#f43f5e' : '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    // TL
    ctx.moveTo(x, y + b);
    ctx.lineTo(x, y);
    ctx.lineTo(x + b, y);
    // TR
    ctx.moveTo(x + w - b, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + b);
    // BL
    ctx.moveTo(x, y + h - b);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + b, y + h);
    // BR
    ctx.moveTo(x + w - b, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - b);
    ctx.stroke();
    ctx.restore();
  }

  private drawPhysicalBellCurve(ctx: CanvasRenderingContext2D, plot: PlotRect, state: LabState): void {
    const padL = 28;
    const padR = 28;
    const padT = state.mode === 'liveline' ? 54 : 36;
    const padB = 46;

    const gx = plot.x + padL;
    const gy = plot.y + padT;
    const gw = plot.w - padL - padR;
    const gh = plot.h - padT - padB;
    const baseY = gy + gh;

    const { mu, sigma } = state;
    const xMin = plot.xMin;
    const xMax = plot.xMax;
    const toPxX = (xVal: number) => gx + ((xVal - xMin) / (xMax - xMin)) * gw;

    // Normalize peak height smoothly relative to sigma so curve stays prominent & legible
    const peakRef = gaussianPdf(0, 0, Math.min(sigma, 1.0));
    const maxPdf = Math.max(peakRef, gaussianPdf(mu, mu, sigma)) * 1.08;
    const toPxY = (pdfVal: number) => baseY - (pdfVal / maxPdf) * (gh * 0.92);

    // Subtle horizontal gridlines
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const ly = baseY - (gh * i) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, ly);
      ctx.lineTo(gx + gw, ly);
      ctx.stroke();
    }

    // 1. Shaded Sigma Probability Bands (±3σ outer, ±2σ mid, ±1σ inner)
    const band = state.activeBand;
    const bandConfigs: Array<{ k: 1 | 2 | 3; fill: string; activeFill: string; stroke: string; label: string }> = [
      {
        k: 3,
        fill: 'rgba(245, 158, 11, 0.08)',
        activeFill: 'rgba(245, 158, 11, 0.28)',
        stroke: 'rgba(245, 158, 11, 0.55)',
        label: '99.7% (±3σ)',
      },
      {
        k: 2,
        fill: 'rgba(56, 189, 248, 0.11)',
        activeFill: 'rgba(56, 189, 248, 0.30)',
        stroke: 'rgba(56, 189, 248, 0.65)',
        label: '95% (±2σ)',
      },
      {
        k: 1,
        fill: 'rgba(20, 184, 166, 0.16)',
        activeFill: 'rgba(20, 184, 166, 0.38)',
        stroke: 'rgba(45, 212, 191, 0.8)',
        label: '68% (±1σ)',
      },
    ];

    for (const cfg of bandConfigs) {
      const isHighlighted = band === 0 || band === cfg.k;
      const fill = band === cfg.k ? cfg.activeFill : isHighlighted ? cfg.fill : 'rgba(148, 163, 184, 0.03)';
      this.fillCurveRange(ctx, mu - cfg.k * sigma, mu + cfg.k * sigma, mu, sigma, xMin, xMax, toPxX, toPxY, baseY, fill);
    }

    // 2. Empirical Rule Target Interval Bracket (when Calibration challenge specifies an interval)
    if (
      state.screen === 'playing' &&
      state.mode === 'calibration' &&
      state.calibration?.intervalLow !== undefined &&
      state.calibration?.intervalHigh !== undefined
    ) {
      const lowX = toPxX(state.calibration.intervalLow);
      const highX = toPxX(state.calibration.intervalHigh);
      const bracketY = gy + 10;

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(lowX, bracketY);
      ctx.lineTo(lowX, baseY);
      ctx.moveTo(highX, bracketY);
      ctx.lineTo(highX, baseY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Top span bar
      ctx.beginPath();
      ctx.moveTo(lowX, bracketY);
      ctx.lineTo(highX, bracketY);
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `TARGET SPAN: ${state.calibration.intervalLow.toFixed(1)} – ${state.calibration.intervalHigh.toFixed(1)} mm`,
        (lowX + highX) * 0.5,
        bracketY - 6
      );
    }

    // 3. Target Ghost Curve (Calibration curve_fit OR Machine Shutdown recalibration)
    const showTargetCurve =
      (state.screen === 'playing' && state.mode === 'calibration' && state.calibration?.kind === 'curve_fit') ||
      state.status === 'SHUTDOWN';

    if (showTargetCurve) {
      const tMu = state.status === 'SHUTDOWN' ? state.shutdownTargetMu : state.calibration!.targetMu;
      const tSigma = state.status === 'SHUTDOWN' ? state.shutdownTargetSigma : state.calibration!.targetSigma;
      const isAligned = Math.abs(mu - tMu) < 0.05 && Math.abs(sigma - tSigma) < 0.05;

      ctx.save();
      ctx.strokeStyle = isAligned ? '#34d399' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      this.strokeCurve(ctx, tMu, tSigma, xMin, xMax, toPxX, toPxY);
      ctx.restore();
    }

    // 4. Sigma vertical dividers (-3σ .. +3σ)
    for (let k = -3; k <= 3; k++) {
      const xVal = mu + k * sigma;
      if (xVal < xMin || xVal > xMax) continue;
      const px = toPxX(xVal);
      const py = toPxY(gaussianPdf(xVal, mu, sigma));

      ctx.strokeStyle =
        k === 0
          ? 'rgba(34, 211, 238, 0.85)'
          : Math.abs(k) === 1
          ? 'rgba(45, 212, 191, 0.45)'
          : Math.abs(k) === 2
          ? 'rgba(56, 189, 248, 0.42)'
          : 'rgba(245, 158, 11, 0.48)';
      ctx.lineWidth = k === 0 ? 2 : 1.2;
      ctx.setLineDash(k === 0 ? [] : [4, 4]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, baseY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Sigma label below X-axis
      ctx.fillStyle = k === 0 ? '#22d3ee' : Math.abs(k) === 3 ? '#fbbf24' : '#94a3b8';
      ctx.font = k === 0 ? '700 12px "Space Mono", monospace' : '400 11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      const sigTxt = k === 0 ? 'μ' : `${k > 0 ? '+' : ''}${k}σ`;
      ctx.fillText(sigTxt, px, baseY + 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '400 10px "Space Mono", monospace';
      ctx.fillText(xVal.toFixed(1), px, baseY + 30);
    }

    // 5. Main Glowing Gaussian Curve stroke
    ctx.save();
    ctx.strokeStyle = state.status === 'SHUTDOWN' ? '#fb7185' : '#22d3ee';
    ctx.lineWidth = 3;
    ctx.shadowColor = state.status === 'SHUTDOWN' ? '#f43f5e' : '#22d3ee';
    ctx.shadowBlur = 14;
    this.strokeCurve(ctx, mu, sigma, xMin, xMax, toPxX, toPxY);
    ctx.restore();

    // 6. Baseline X-Axis
    ctx.strokeStyle = 'rgba(226, 241, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx, baseY);
    ctx.lineTo(gx + gw, baseY);
    ctx.stroke();

    // 7. Crisp Empirical Rule Percentile Readout Badge inside curve
    if (state.screen !== 'title') {
      const pctText =
        band === 0
          ? '68%  |  95%  |  99.7%'
          : band === 1
          ? '68%  (±1σ)'
          : band === 2
          ? '95%  (±2σ)'
          : '99.7%  (±3σ)';
      const badgeW = band === 0 ? 186 : 132;
      const badgeX = Math.max(gx + badgeW * 0.5, Math.min(gx + gw - badgeW * 0.5, toPxX(mu)));
      const badgeY = gy + 26;
      ctx.fillStyle = 'rgba(6, 18, 32, 0.86)';
      ctx.strokeStyle = band === 3 ? '#f59e0b' : '#22d3ee';
      ctx.lineWidth = 1.25;
      this.roundRect(ctx, badgeX - badgeW * 0.5, badgeY - 13, badgeW, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f0f9ff';
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pctText, badgeX, badgeY + 3);
    }

    // 8. Live Production Line Overlay: Batch History + Incoming Bearing Scanner
    if (state.screen === 'playing' && state.mode === 'liveline') {
      this.drawLiveLineOverlay(ctx, plot, gx, gy, gw, baseY, toPxX, toPxY, state);
    }

    ctx.restore();
  }

  private drawLiveLineOverlay(
    ctx: CanvasRenderingContext2D,
    plot: PlotRect,
    gx: number,
    gy: number,
    gw: number,
    baseY: number,
    toPxX: (v: number) => number,
    toPxY: (pdf: number) => number,
    state: LabState
  ): void {
    // Historical dots along the curve
    for (const dot of state.liveHistory) {
      const px = toPxX(Math.max(plot.xMin, Math.min(plot.xMax, dot.x)));
      const py = toPxY(gaussianPdf(dot.x, state.mu, state.sigma));
      ctx.fillStyle =
        dot.severity === 'pass'
          ? `rgba(52, 211, 153, ${dot.alpha})`
          : dot.severity === 'warn'
          ? `rgba(245, 158, 11, ${dot.alpha})`
          : `rgba(244, 63, 94, ${dot.alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const part = state.livePart;
    if (!part) return;

    // Top laser conveyor strip inside analyzer
    const barY = plot.y + 12;
    const progress = Math.min(1, part.age / part.timeLimit);
    ctx.fillStyle = 'rgba(15, 32, 54, 0.9)';
    this.roundRect(ctx, gx, barY, gw, 26, 6);
    ctx.fill();

    // Countdown progress fill
    const remain = Math.max(0, 1 - progress);
    const barCol = remain > 0.4 ? '#22d3ee' : remain > 0.2 ? '#f59e0b' : '#f43f5e';
    ctx.fillStyle = barCol;
    ctx.globalAlpha = 0.25;
    this.roundRect(ctx, gx + 2, barY + 2, (gw - 4) * remain, 22, 4);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Bearing sprite gliding across scanner
    const clampedX = Math.max(plot.xMin + 0.5, Math.min(plot.xMax - 0.5, part.x));
    const targetPx = toPxX(clampedX);
    const entryEase = Math.min(1, part.age / 0.35);
    const bearingPx = gx + 20 + (targetPx - (gx + 20)) * (1 - Math.pow(1 - entryEase, 3));

    if (this.bearingReady) {
      ctx.drawImage(this.bearingImg, bearingPx - 16, barY - 3, 32, 32);
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(bearingPx, barY + 13, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vertical laser beam from bearing down to bell curve point
    const curvePy = toPxY(gaussianPdf(clampedX, state.mu, state.sigma));
    const pinColor = part.severity === 'pass' ? '#34d399' : part.severity === 'warn' ? '#f59e0b' : '#f43f5e';

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(bearingPx, barY + 28);
    ctx.lineTo(targetPx, curvePy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pulsing target marker on curve
    const pulse = 7 + Math.sin(state.time * 10) * 2;
    ctx.fillStyle = pinColor;
    ctx.shadowColor = pinColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(targetPx, curvePy, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Floating readout chip above marker
    const labelY = Math.max(gy + 16, curvePy - 20);
    ctx.fillStyle = 'rgba(4, 12, 22, 0.92)';
    ctx.strokeStyle = pinColor;
    ctx.lineWidth = 1.25;
    const chipX = Math.max(gx + 58, Math.min(gx + gw - 58, targetPx));
    this.roundRect(ctx, chipX - 58, labelY - 14, 116, 22, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`x=${part.x.toFixed(1)} (${formatSigned(part.z, 2)}σ)`, chipX, labelY + 1);
  }

  /** Standardized Normal Distribution N(0, 1) view for Z-Score Mode */
  private drawZScoreCurve(ctx: CanvasRenderingContext2D, plot: PlotRect, state: LabState): void {
    const padL = 28;
    const padR = 28;
    const padT = 36;
    const padB = 46;

    const gx = plot.x + padL;
    const gy = plot.y + padT;
    const gw = plot.w - padL - padR;
    const gh = plot.h - padT - padB;
    const baseY = gy + gh;

    const zMin = plot.xMin;
    const zMax = plot.xMax;
    const toPxX = (z: number) => gx + ((z - zMin) / (zMax - zMin)) * gw;
    const maxPdf = gaussianPdf(0, 0, 1) * 1.12;
    const toPxY = (pdfVal: number) => baseY - (pdfVal / maxPdf) * (gh * 0.9);

    ctx.save();
    // Shaded standard normal bands
    this.fillCurveRange(ctx, -3, 3, 0, 1, zMin, zMax, toPxX, toPxY, baseY, 'rgba(245, 158, 11, 0.08)');
    this.fillCurveRange(ctx, -2, 2, 0, 1, zMin, zMax, toPxX, toPxY, baseY, 'rgba(56, 189, 248, 0.13)');
    this.fillCurveRange(ctx, -1, 1, 0, 1, zMin, zMax, toPxX, toPxY, baseY, 'rgba(20, 184, 166, 0.20)');

    // Z-axis ticks (-3 .. +3)
    for (let z = -3; z <= 3; z++) {
      const px = toPxX(z);
      const py = toPxY(gaussianPdf(z, 0, 1));
      ctx.strokeStyle = z === 0 ? 'rgba(34, 211, 238, 0.8)' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = z === 0 ? 2 : 1;
      ctx.setLineDash(z === 0 ? [] : [4, 4]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, baseY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = z === 0 ? '#22d3ee' : '#cbd5e1';
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(z === 0 ? 'z = 0' : `${z > 0 ? '+' : ''}${z}σ`, px, baseY + 18);
    }

    // Standard Normal Curve stroke
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 12;
    this.strokeCurve(ctx, 0, 1, zMin, zMax, toPxX, toPxY);
    ctx.shadowBlur = 0;

    // X-Axis line
    ctx.strokeStyle = 'rgba(226, 241, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx, baseY);
    ctx.lineTo(gx + gw, baseY);
    ctx.stroke();

    // Header tag
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('STANDARD NORMAL DISTRIBUTION  N(0, 1)', gx + 4, gy - 10);

    // Plot Machine A & Machine B pins (revealed after answer, or subtle preview)
    const zc = state.zscore;
    if (zc) {
      if (zc.revealed) {
        this.drawZPin(ctx, toPxX, toPxY, baseY, zc.machineA.z, '#22d3ee', `A: z=${formatSigned(zc.machineA.z, 2)}`, 0);
        if (zc.kind !== 'compute_z') {
          this.drawZPin(ctx, toPxX, toPxY, baseY, zc.machineB.z, '#f59e0b', `B: z=${formatSigned(zc.machineB.z, 2)}`, 26);
        }
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
        ctx.font = '700 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Select an answer below to plot standardized z-scores on N(0, 1)', gx + gw * 0.5, gy + 24);
      }
    }

    ctx.restore();
  }

  private drawZPin(
    ctx: CanvasRenderingContext2D,
    toPxX: (z: number) => number,
    toPxY: (pdf: number) => number,
    baseY: number,
    z: number,
    color: string,
    label: string,
    yOffset: number
  ): void {
    const cz = Math.max(-3.9, Math.min(3.9, z));
    const px = toPxX(cz);
    const py = toPxY(gaussianPdf(cz, 0, 1));

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, baseY);
    ctx.lineTo(px, py);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();

    const chipY = Math.max(py - 28 - yOffset, 60);
    ctx.fillStyle = 'rgba(5, 14, 26, 0.94)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, px - 54, chipY - 12, 108, 22, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, px, chipY + 3);
  }

  private fillCurveRange(
    ctx: CanvasRenderingContext2D,
    a: number,
    b: number,
    mu: number,
    sigma: number,
    xMin: number,
    xMax: number,
    toPxX: (x: number) => number,
    toPxY: (pdf: number) => number,
    baseY: number,
    fillStyle: string
  ): void {
    const lo = Math.max(xMin, a);
    const hi = Math.min(xMax, b);
    if (lo >= hi) return;

    const steps = 64;
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(toPxX(lo), baseY);
    for (let i = 0; i <= steps; i++) {
      const xv = lo + ((hi - lo) * i) / steps;
      ctx.lineTo(toPxX(xv), toPxY(gaussianPdf(xv, mu, sigma)));
    }
    ctx.lineTo(toPxX(hi), baseY);
    ctx.closePath();
    ctx.fill();
  }

  private strokeCurve(
    ctx: CanvasRenderingContext2D,
    mu: number,
    sigma: number,
    xMin: number,
    xMax: number,
    toPxX: (x: number) => number,
    toPxY: (pdf: number) => number
  ): void {
    const steps = 140;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const xv = xMin + ((xMax - xMin) * i) / steps;
      const px = toPxX(xv);
      const py = toPxY(gaussianPdf(xv, mu, sigma));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  private drawStatusFlash(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    color: 'emerald' | 'amber' | 'crimson',
    intensity: number
  ): void {
    const rgb =
      color === 'emerald' ? '52, 211, 153' : color === 'amber' ? '245, 158, 11' : '244, 63, 94';
    ctx.save();
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.15, W * 0.5, H * 0.5, Math.max(W, H) * 0.65);
    grad.addColorStop(0, `rgba(${rgb}, 0)`);
    grad.addColorStop(1, `rgba(${rgb}, ${(intensity * 0.36).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
