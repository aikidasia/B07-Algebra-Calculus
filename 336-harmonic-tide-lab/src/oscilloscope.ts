import { computePeriod, evalWave, TWO_PI, X_MAX, X_MIN, Y_MAX, Y_MIN } from './stages';
import type { ParamKey, StormState, WaveParams } from './types';

export interface ScopeRenderState {
  time: number;
  player: WaveParams;
  target: WaveParams;
  match: number;
  lockProgress: number;
  isLocked: boolean;
  activeParam: ParamKey | null;
  activeParamTimer: number;
  storm: StormState;
  stageLabel: string;
  stageCategory: 'TIDE' | 'HARMONIC' | 'STORM';
  isTitleDemo: boolean;
}

const X_LABELS = ['0', 'π/2', 'π', '3π/2', '2π', '5π/2', '3π', '7π/2', '4π'];

export class OscilloscopeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 360;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context for oscilloscope');
    }
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(140, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (w !== this.width || h !== this.height || dpr !== this.dpr) {
      this.width = w;
      this.height = h;
      this.dpr = dpr;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
  }

  render(s: ScopeRenderState): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle CRT micro-shake during active storm surge
    if (s.storm.intensity > 0.02) {
      const shake = s.storm.intensity * 2.5;
      const sx = Math.sin(s.time * 41) * shake;
      const sy = Math.cos(s.time * 37) * shake * 0.7;
      ctx.translate(sx, sy);
    }

    // Padding for axis labels inside the CRT
    const compact = h < 220 || w < 460;
    const padL = compact ? 30 : 40;
    const padR = compact ? 14 : 20;
    const padT = compact ? 14 : 20;
    const padB = compact ? 22 : 28;
    const plotW = Math.max(80, w - padL - padR);
    const plotH = Math.max(60, h - padT - padB);

    const toX = (x: number) => padL + ((x - X_MIN) / (X_MAX - X_MIN)) * plotW;
    const toY = (y: number) => padT + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * plotH;

    // 1. Deep CRT phosphor backdrop
    const bgGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      Math.min(w, h) * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    if (s.storm.phase === 'active') {
      bgGrad.addColorStop(0, '#0a1914');
      bgGrad.addColorStop(0.7, '#060f0c');
      bgGrad.addColorStop(1, '#020605');
    } else if (s.isLocked) {
      bgGrad.addColorStop(0, '#092418');
      bgGrad.addColorStop(0.65, '#04140d');
      bgGrad.addColorStop(1, '#020806');
    } else {
      bgGrad.addColorStop(0, '#061a12');
      bgGrad.addColorStop(0.7, '#03100b');
      bgGrad.addColorStop(1, '#010705');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Oscilloscope Graticule Grid & Ticks
    this.drawGraticule(ctx, padL, padT, plotW, plotH, toX, toY, compact);

    // 3. Active Parameter Visual Math Guides (Midline D, Amplitude A, Period T, Phase C)
    if (!s.isTitleDemo && s.activeParam && s.activeParamTimer > 0) {
      this.drawMathGuide(ctx, s.activeParam, s.player, Math.min(1, s.activeParamTimer), padL, padT, plotW, plotH, toX, toY);
    }

    // 4. Wave Interference & Destructive Mismatch Shimmer
    const mismatch = Math.max(0, 1 - s.match);
    if (!s.isTitleDemo && mismatch > 0.025) {
      this.drawInterferenceShimmer(ctx, s.player, s.target, mismatch, s.time, s.storm.intensity, toX, toY);
    }

    // 5. Target Reference Wave (Dashed Amber/Cyan Ghost Trace)
    this.drawTargetWave(ctx, s.target, s.time, s.storm, s.isLocked, toX, toY);

    // 6. Player Live Wave (Glowing Phosphor-Green Beam)
    this.drawPlayerWave(ctx, s.player, s.match, s.lockProgress, s.isLocked, s.time, toX, toY);

    // 7. Phase Lock Progress Ring / Resonance Pulse on CRT
    if (!s.isTitleDemo && (s.lockProgress > 0.04 || s.isLocked)) {
      this.drawLockIndicator(ctx, w, h, s.lockProgress, s.isLocked, s.time, compact);
    }

    // 8. Storm Surge CRT Overlay Banner (diegetic warning)
    if (!s.isTitleDemo && (s.storm.phase === 'warning' || s.storm.phase === 'active')) {
      this.drawStormBanner(ctx, w, padT, s.storm, s.time, compact);
    }

    // 9. Retro CRT Scanlines + Glass Reflection + Vignette
    this.drawCrtFinish(ctx, w, h);

    ctx.restore();
  }

  private drawGraticule(
    ctx: CanvasRenderingContext2D,
    padL: number,
    padT: number,
    plotW: number,
    plotH: number,
    toX: (x: number) => number,
    toY: (y: number) => number,
    compact: boolean
  ): void {
    // Minor grid lines
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(54, 198, 120, 0.10)';
    ctx.beginPath();
    // Vertical every pi/4
    for (let i = 0; i <= 16; i++) {
      const x = toX((i / 16) * X_MAX);
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
    }
    // Horizontal every 0.5
    for (let yVal = -4; yVal <= 4; yVal += 0.5) {
      const y = toY(yVal);
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
    }
    ctx.stroke();

    // Major grid lines
    ctx.strokeStyle = 'rgba(72, 232, 146, 0.20)';
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const x = toX((i / 8) * X_MAX);
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
    }
    for (let yVal = -4; yVal <= 4; yVal += 1) {
      const y = toY(yVal);
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
    }
    ctx.stroke();

    // Center X-axis (y = 0) with oscilloscope calibration ticks
    const yZero = toY(0);
    ctx.strokeStyle = 'rgba(95, 255, 165, 0.42)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(padL, yZero);
    ctx.lineTo(padL + plotW, yZero);
    for (let i = 0; i <= 32; i++) {
      const tx = toX((i / 32) * X_MAX);
      const tickH = i % 4 === 0 ? 5 : 2.5;
      ctx.moveTo(tx, yZero - tickH);
      ctx.lineTo(tx, yZero + tickH);
    }
    ctx.stroke();

    // Axis labels
    ctx.font = compact ? '10px "Space Mono", monospace' : '11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(130, 235, 175, 0.62)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= 8; i++) {
      if (compact && i % 2 === 1) continue;
      const x = toX((i / 8) * X_MAX);
      ctx.fillText(X_LABELS[i], x, padT + plotH + 5);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let yVal = -4; yVal <= 4; yVal += compact ? 2 : 1) {
      const y = toY(yVal);
      ctx.fillText(yVal > 0 ? `+${yVal}` : `${yVal}`, padL - 7, y);
    }
  }

  private drawMathGuide(
    ctx: CanvasRenderingContext2D,
    param: ParamKey,
    p: WaveParams,
    alpha: number,
    padL: number,
    _padT: number,
    plotW: number,
    _plotH: number,
    toX: (x: number) => number,
    toY: (y: number) => number
  ): void {
    ctx.save();
    ctx.globalAlpha = 0.72 * alpha;
    ctx.font = '11px "Space Mono", monospace';

    if (param === 'D') {
      const yD = toY(p.D);
      ctx.strokeStyle = '#6bffb8';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padL, yD);
      ctx.lineTo(padL + plotW, yD);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#a8ffd2';
      ctx.textAlign = 'right';
      ctx.fillText(`MIDLINE D = ${p.D.toFixed(2)}`, padL + plotW - 8, yD - 8);
    } else if (param === 'A') {
      const period = computePeriod(p.B);
      let peakX = p.C + period * 0.25;
      while (peakX < X_MIN + 0.4) peakX += period;
      while (peakX > X_MAX - 0.4) peakX -= period;
      const px = toX(peakX);
      const yMid = toY(p.D);
      const yPeak = toY(p.D + p.A);

      ctx.strokeStyle = '#7dffb3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, yMid);
      ctx.lineTo(px, yPeak);
      ctx.moveTo(px - 6, yPeak);
      ctx.lineTo(px + 6, yPeak);
      ctx.moveTo(px - 6, yMid);
      ctx.lineTo(px + 6, yMid);
      ctx.stroke();

      ctx.fillStyle = '#c2ffdc';
      ctx.textAlign = 'left';
      ctx.fillText(`A = ${p.A.toFixed(2)}`, px + 9, (yMid + yPeak) * 0.5);
    } else if (param === 'B') {
      const period = computePeriod(p.B);
      let startX = p.C;
      while (startX < X_MIN) startX += period;
      while (startX - period >= X_MIN) startX -= period;
      const endX = Math.min(X_MAX, startX + period);
      const x1 = toX(startX);
      const x2 = toX(endX);
      const yBar = toY(Math.min(3.8, p.D + p.A + 0.45));

      ctx.strokeStyle = '#6cf0ff';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(x1, yBar);
      ctx.lineTo(x2, yBar);
      ctx.moveTo(x1, yBar - 5);
      ctx.lineTo(x1, yBar + 5);
      ctx.moveTo(x2, yBar - 5);
      ctx.lineTo(x2, yBar + 5);
      ctx.stroke();

      ctx.fillStyle = '#a8f6ff';
      ctx.textAlign = 'center';
      ctx.fillText(`T = 2π/B = ${period.toFixed(2)}`, (x1 + x2) * 0.5, yBar - 9);
    } else if (param === 'C') {
      const period = computePeriod(p.B);
      let originX = p.C;
      while (originX < X_MIN) originX += period;
      while (originX > X_MAX) originX -= period;
      const px = toX(originX);
      const py = toY(p.D);
      ctx.strokeStyle = '#ffdf7d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, TWO_PI);
      ctx.stroke();
      ctx.fillStyle = '#ffdf7d';
      ctx.textAlign = 'left';
      ctx.fillText(`PHASE C = ${p.C.toFixed(2)}`, px + 11, py - 8);
    }

    ctx.restore();
  }

  private drawInterferenceShimmer(
    ctx: CanvasRenderingContext2D,
    player: WaveParams,
    target: WaveParams,
    mismatch: number,
    time: number,
    stormIntensity: number,
    toX: (x: number) => number,
    toY: (y: number) => number
  ): void {
    const steps = 160;
    const intensity = Math.min(1, mismatch * 1.2 + stormIntensity * 0.35);

    // Translucent destructive-interference envelope between target and player
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = X_MIN + (i / steps) * (X_MAX - X_MIN);
      const px = toX(x);
      const py = toY(evalWave(x, player));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const x = X_MIN + (i / steps) * (X_MAX - X_MIN);
      const px = toX(x);
      const py = toY(evalWave(x, target));
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    const fillAlpha = 0.04 + intensity * 0.14;
    ctx.fillStyle =
      stormIntensity > 0.25
        ? `rgba(255, 110, 82, ${fillAlpha.toFixed(3)})`
        : `rgba(255, 185, 70, ${fillAlpha.toFixed(3)})`;
    ctx.fill();

    // High-frequency shimmering interference / beat trace
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = X_MIN + (i / steps) * (X_MAX - X_MIN);
      const yp = evalWave(x, player);
      const yt = evalWave(x, target);
      const diff = yp - yt;
      const mid = (yp + yt) * 0.5;
      const shimmer =
        Math.sin(x * 16 + time * 19) * diff * 0.22 +
        Math.cos(x * 29 - time * 27) * diff * 0.12;
      const px = toX(x);
      const py = toY(mid + shimmer);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle =
      stormIntensity > 0.25
        ? `rgba(255, 108, 78, ${(0.18 + intensity * 0.32).toFixed(3)})`
        : `rgba(255, 200, 96, ${(0.14 + intensity * 0.28).toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();
  }

  private drawTargetWave(
    ctx: CanvasRenderingContext2D,
    target: WaveParams,
    time: number,
    storm: StormState,
    isLocked: boolean,
    toX: (x: number) => number,
    toY: (y: number) => number
  ): void {
    const steps = 200;
    const isStormActive = storm.phase === 'active';
    const isStormWarn = storm.phase === 'warning';

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = X_MIN + (i / steps) * (X_MAX - X_MIN);
      let y = evalWave(x, target);
      if (storm.intensity > 0.05) {
        y += Math.sin(x * 12 + time * 16) * 0.08 * storm.intensity;
      }
      const px = toX(x);
      const py = toY(y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    const baseColor = isStormActive
      ? '#ff6b52'
      : isStormWarn
        ? '#ffb347'
        : isLocked
          ? '#64ffda'
          : '#57d8ff';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -time * 22;

    // Outer target glow
    ctx.strokeStyle = baseColor;
    ctx.globalAlpha = isLocked ? 0.35 : 0.28;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Crisp target core
    ctx.globalAlpha = isLocked ? 0.7 : 0.88;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawPlayerWave(
    ctx: CanvasRenderingContext2D,
    player: WaveParams,
    match: number,
    lockProgress: number,
    isLocked: boolean,
    time: number,
    toX: (x: number) => number,
    toY: (y: number) => number
  ): void {
    const steps = 240;
    const resonance = isLocked ? 1 : Math.max(0, (match - 0.88) / 0.12);

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = X_MIN + (i / steps) * (X_MAX - X_MIN);
      const y = evalWave(x, player);
      const px = toX(x);
      const py = toY(y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pulse = 1 + Math.sin(time * 9) * 0.14 * (resonance + lockProgress * 0.5);

    // Pass 1: Wide phosphor bloom
    ctx.strokeStyle = isLocked ? 'rgba(92, 255, 200, 0.30)' : 'rgba(46, 255, 130, 0.22)';
    ctx.lineWidth = (11 + resonance * 6) * pulse;
    ctx.stroke();

    // Pass 2: Mid phosphor glow
    ctx.strokeStyle = isLocked ? 'rgba(110, 255, 205, 0.65)' : 'rgba(66, 255, 145, 0.55)';
    ctx.lineWidth = (4.6 + resonance * 1.8) * pulse;
    ctx.stroke();

    // Pass 3: Hot phosphor core beam
    ctx.strokeStyle = isLocked ? '#eafff7' : '#c6ffd9';
    ctx.lineWidth = 2.1 + resonance * 0.7;
    ctx.stroke();

    ctx.restore();
  }

  private drawLockIndicator(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    lockProgress: number,
    isLocked: boolean,
    time: number,
    compact: boolean
  ): void {
    ctx.save();
    const cx = w * 0.5;
    const cy = compact ? 30 : 38;
    const barW = Math.min(240, w * 0.48);
    const barH = compact ? 22 : 26;

    // Backing plate
    ctx.fillStyle = isLocked ? 'rgba(8, 48, 30, 0.88)' : 'rgba(5, 24, 16, 0.82)';
    ctx.strokeStyle = isLocked ? '#6dffb8' : 'rgba(80, 255, 160, 0.55)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, cx - barW / 2, cy - barH / 2, barW, barH, 6);
    ctx.fill();
    ctx.stroke();

    // Fill progress
    const fillW = Math.max(0, Math.min(1, isLocked ? 1 : lockProgress)) * (barW - 4);
    ctx.fillStyle = isLocked
      ? `rgba(82, 255, 178, ${(0.32 + Math.sin(time * 8) * 0.08).toFixed(3)})`
      : 'rgba(62, 245, 140, 0.26)';
    this.roundRect(ctx, cx - barW / 2 + 2, cy - barH / 2 + 2, fillW, barH - 4, 4);
    ctx.fill();

    ctx.font = compact ? '700 11px "Space Mono", monospace' : '700 12px "Space Mono", monospace';
    ctx.fillStyle = isLocked ? '#d4ffea' : '#8effbe';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = isLocked
      ? '● PHASE LOCKED // TURBINE SYNC'
      : `LOCKING PHASE... ${Math.round(lockProgress * 100)}%`;
    ctx.fillText(label, cx, cy + 0.5);
    ctx.restore();
  }

  private drawStormBanner(
    ctx: CanvasRenderingContext2D,
    w: number,
    padT: number,
    storm: StormState,
    time: number,
    compact: boolean
  ): void {
    ctx.save();
    const blink = 0.72 + Math.sin(time * 12) * 0.28;
    const isWarn = storm.phase === 'warning';
    const text = isWarn
      ? `▲ ROGUE STORM SURGE IN ${storm.warningTimer.toFixed(1)}s`
      : `▲ STORM SURGE ACTIVE — STABILIZE (${Math.ceil(storm.timeRemaining)}s)`;

    ctx.font = compact ? '700 11px "Space Mono", monospace' : '700 12px "Space Mono", monospace';
    const tw = ctx.measureText(text).width;
    const bw = Math.min(w - 24, tw + 24);
    const bh = compact ? 22 : 24;
    const x = w - bw - 12;
    const y = padT + 4;

    ctx.globalAlpha = blink;
    ctx.fillStyle = isWarn ? 'rgba(64, 34, 6, 0.88)' : 'rgba(72, 14, 14, 0.90)';
    ctx.strokeStyle = isWarn ? '#ffb74d' : '#ff6b52';
    ctx.lineWidth = 1.4;
    this.roundRect(ctx, x, y, bw, bh, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isWarn ? '#ffe0a3' : '#ffc2b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + bw / 2, y + bh / 2 + 0.5);
    ctx.restore();
  }

  private drawCrtFinish(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Subtle scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let y = 0; y < h; y += 3) {
      ctx.fillRect(0, y, w, 1);
    }

    // Top curved glass highlight
    const glare = ctx.createLinearGradient(0, 0, 0, h * 0.26);
    glare.addColorStop(0, 'rgba(180, 255, 220, 0.055)');
    glare.addColorStop(1, 'rgba(180, 255, 220, 0)');
    ctx.fillStyle = glare;
    ctx.fillRect(0, 0, w, h * 0.26);

    // Vignette
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.35,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.74
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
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
