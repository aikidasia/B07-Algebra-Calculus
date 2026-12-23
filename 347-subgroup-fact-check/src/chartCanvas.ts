import type { AuditCase, AuditStep } from './types';

interface ChartAnimState {
  trueBar: number;
  trapBar: number;
  ciReveal: number;
  pulse: number;
}

/**
 * Subtle animated editorial dot-grid & rising micro-ticks background canvas
 * so the game viewport always has a live, calm newsroom-analytics canvas layer.
 */
export class EditorialBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for backdrop');
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width || window.innerWidth);
    this.height = Math.max(1, rect.height || window.innerHeight);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  tick(dt: number): void {
    this.time += dt;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle editorial paper grid dots
    const spacing = 32;
    ctx.fillStyle = 'rgba(19, 34, 56, 0.055)';
    for (let x = spacing * 0.5; x < this.width; x += spacing) {
      for (let y = spacing * 0.5; y < this.height; y += spacing) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    // Gentle animated analytics trendlines along the lower background edge
    ctx.save();
    ctx.strokeStyle = 'rgba(13, 122, 114, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const baseY = this.height * 0.86;
    const stepX = Math.max(24, this.width / 28);
    for (let x = 0; x <= this.width + stepX; x += stepX) {
      const wave =
        Math.sin(x * 0.008 + this.time * 0.45) * 14 +
        Math.cos(x * 0.017 - this.time * 0.3) * 7;
      const y = baseY + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 119, 6, 0.065)';
    ctx.beginPath();
    const baseY2 = this.height * 0.91;
    for (let x = 0; x <= this.width + stepX; x += stepX) {
      const wave =
        Math.cos(x * 0.01 - this.time * 0.35) * 10 +
        Math.sin(x * 0.02 + this.time * 0.25) * 5;
      const y = baseY2 + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Live Canvas 2D newsroom chart:
 * - Animated comparison bars (True Conditional % vs Grand-Total Trap %)
 * - Animated Margin-of-Error Confidence Interval band with 50%/55% threshold line
 */
export class AuditChartRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 320;
  private height = 160;
  private anim: ChartAnimState = {
    trueBar: 0,
    trapBar: 0,
    ciReveal: 0,
    pulse: 0,
  };
  private currentCase: AuditCase | null = null;
  private currentStep: AuditStep = 'filter';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for chart');
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(200, rect.width || 320);
    this.height = Math.max(112, rect.height || 150);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setCaseState(auditCase: AuditCase, step: AuditStep, resetBars = false): void {
    this.currentCase = auditCase;
    this.currentStep = step;
    if (resetBars) {
      this.anim.trueBar = 0;
      this.anim.trapBar = 0;
      this.anim.ciReveal = 0;
    }
  }

  tick(dt: number): void {
    this.anim.pulse += dt * 3;
    const c = this.currentCase;
    if (!c) return;

    const showBars = this.currentStep === 'moe' || this.currentStep === 'verdict';
    const showCi = this.currentStep === 'moe' || this.currentStep === 'verdict';
    const targetTrue = showBars ? c.truePercent : this.currentStep === 'percent' ? 12 : 4;
    const targetTrap = showBars ? c.trapGrandTotalPercent : this.currentStep === 'percent' ? 8 : 4;
    const targetCi = showCi ? 1 : 0;

    const speed = Math.min(1, dt * 7.5);
    this.anim.trueBar += (targetTrue - this.anim.trueBar) * speed;
    this.anim.trapBar += (targetTrap - this.anim.trapBar) * speed;
    this.anim.ciReveal += (targetCi - this.anim.ciReveal) * speed;

    this.render(c);
  }

  private render(c: AuditCase): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    const padX = 14;
    const innerW = w - padX * 2;
    const isCompact = h < 135;

    // Subtle chart paper background
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, w, h);

    // Vertical gridlines (0%, 25%, 50%, 75%, 100%)
    const barAreaTop = isCompact ? 18 : 22;
    const barAreaBottom = isCompact ? h * 0.56 : h * 0.55;
    for (let pct = 0; pct <= 100; pct += 25) {
      const gx = padX + (pct / 100) * innerW;
      ctx.strokeStyle = pct === 50 ? 'rgba(19, 34, 56, 0.22)' : 'rgba(19, 34, 56, 0.08)';
      ctx.lineWidth = pct === 50 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(gx, barAreaTop - 4);
      ctx.lineTo(gx, barAreaBottom);
      ctx.stroke();
    }

    // Header label
    ctx.font = `700 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
    ctx.fillStyle = '#475569';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    const showSolved = this.currentStep === 'moe' || this.currentStep === 'verdict';
    ctx.fillText(
      showSolved ? 'LIVE CHART: TRUE CONDITIONAL vs. GRAND-TOTAL TRAP' : 'LIVE CHART: LOCK SUBGROUP & SOLVE %',
      padX,
      5,
    );

    const barH = isCompact ? 16 : 20;
    const barGap = isCompact ? 8 : 10;
    const y1 = barAreaTop + 4;
    const y2 = y1 + barH + barGap;

    // Bar 1: True Conditional %
    this.drawBar(
      padX,
      y1,
      innerW,
      barH,
      this.anim.trueBar,
      showSolved ? '#0D7A72' : '#94A3B8',
      showSolved ? `Conditional: ${c.truePercent.toFixed(1)}%` : 'Conditional: --.-%',
      isCompact,
    );

    // Bar 2: Grand-Total Trap %
    this.drawBar(
      padX,
      y2,
      innerW,
      barH,
      this.anim.trapBar,
      showSolved ? '#DC2626' : '#CBD5E1',
      showSolved ? `Grand-Total Trap: ${c.trapGrandTotalPercent.toFixed(1)}%` : 'Grand-Total Trap: --.-%',
      isCompact,
    );

    // Bottom section: Margin-of-Error Confidence Interval number line
    const ciTop = barAreaBottom + (isCompact ? 10 : 14);
    const trackY = ciTop + (isCompact ? 18 : 22);

    ctx.font = `700 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
    ctx.fillStyle = '#132238';
    ctx.textAlign = 'left';
    ctx.fillText(
      showSolved
        ? `95% CI (±${c.moe.toFixed(1)}%): ${c.ciLow.toFixed(1)}% – ${c.ciHigh.toFixed(1)}%`
        : '95% CONFIDENCE INTERVAL: AWAITING STEP 2',
      padX,
      ciTop,
    );

    // Base number line track (0% to 100%)
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(padX, trackY);
    ctx.lineTo(padX + innerW, trackY);
    ctx.stroke();

    // Scale ticks 0, 25, 50, 75, 100
    ctx.font = `400 ${isCompact ? 9 : 10}px "Space Mono", monospace`;
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'center';
    for (const tick of [0, 25, 50, 75, 100]) {
      const tx = padX + (tick / 100) * innerW;
      ctx.fillText(`${tick}%`, tx, trackY + 7);
    }

    // Threshold marker (e.g., 50% or 55%)
    if (c.thresholdPercent !== null) {
      const threshX = padX + (c.thresholdPercent / 100) * innerW;
      ctx.save();
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(threshX, trackY - 12);
      ctx.lineTo(threshX, trackY + 8);
      ctx.stroke();
      ctx.restore();
    }

    // Confidence interval whisker & dot
    if (this.anim.ciReveal > 0.03) {
      const center = c.truePercent;
      const halfSpan = c.moe * this.anim.ciReveal;
      const xLow = padX + ((center - halfSpan) / 100) * innerW;
      const xHigh = padX + ((center + halfSpan) / 100) * innerW;
      const xMid = padX + (center / 100) * innerW;
      const crosses =
        c.thresholdPercent !== null &&
        c.ciLow <= c.thresholdPercent &&
        c.ciHigh >= c.thresholdPercent;

      // Shaded interval band
      ctx.fillStyle = crosses
        ? 'rgba(217, 119, 6, 0.25)'
        : 'rgba(13, 122, 114, 0.24)';
      ctx.fillRect(xLow, trackY - 7, Math.max(2, xHigh - xLow), 14);

      // Interval bar + end caps
      ctx.strokeStyle = crosses ? '#B45309' : '#0D7A72';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xLow, trackY);
      ctx.lineTo(xHigh, trackY);
      ctx.moveTo(xLow, trackY - 7);
      ctx.lineTo(xLow, trackY + 7);
      ctx.moveTo(xHigh, trackY - 7);
      ctx.lineTo(xHigh, trackY + 7);
      ctx.stroke();

      // Point estimate dot
      ctx.fillStyle = '#132238';
      ctx.beginPath();
      ctx.arc(xMid, trackY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBar(
    x: number,
    y: number,
    maxW: number,
    h: number,
    pct: number,
    color: string,
    label: string,
    compact: boolean,
  ): void {
    const ctx = this.ctx;
    // Track background
    ctx.fillStyle = '#EAE6DC';
    ctx.fillRect(x, y, maxW, h);

    // Filled bar
    const fillW = Math.max(0, Math.min(maxW, (pct / 100) * maxW));
    ctx.fillStyle = color;
    ctx.fillRect(x, y, fillW, h);

    // Label
    ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
    ctx.textBaseline = 'middle';
    const textW = ctx.measureText(label).width;
    if (fillW > textW + 14) {
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 7, y + h / 2);
    } else {
      ctx.fillStyle = '#132238';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + fillW + 6, y + h / 2);
    }
  }
}
