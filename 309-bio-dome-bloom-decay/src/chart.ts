import {
  MAX_DAYS,
  O2_LETHAL_MAX,
  O2_LETHAL_MIN,
  O2_SAFE_MAX,
  O2_SAFE_MIN,
} from './simulation';
import { SimSnapshot } from './types';

export class TelemetryChart {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for telemetry chart');
    }
    this.ctx = ctx;
  }

  public render(snap: SimSnapshot): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(180, Math.round(rect.width || 300));
    const cssH = Math.max(72, Math.round(rect.height || 120));

    if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#07111a';
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = 28;
    const padR = 10;
    const padT = 10;
    const padB = 18;
    const plotW = Math.max(10, cssW - padL - padR);
    const plotH = Math.max(10, cssH - padT - padB);

    const xOf = (t: number) => padL + (t / MAX_DAYS) * plotW;
    const yOfO2 = (o2: number) => {
      const clamped = Math.max(O2_LETHAL_MIN, Math.min(O2_LETHAL_MAX, o2));
      const norm = (clamped - O2_LETHAL_MIN) / (O2_LETHAL_MAX - O2_LETHAL_MIN);
      return padT + plotH * (1 - norm);
    };

    // Determine dynamic max mass for biomass/isotope secondary scale
    let maxMass = 60;
    for (const pt of snap.history) {
      if (pt.algaeMass > maxMass) maxMass = pt.algaeMass;
      if (pt.isotopeMass > maxMass) maxMass = pt.isotopeMass;
    }
    maxMass = Math.max(maxMass, snap.forecast.endAlgaeMass, snap.forecast.endIsotopeMass) * 1.15;
    const yOfMass = (m: number) => {
      const norm = Math.max(0, Math.min(1, m / maxMass));
      return padT + plotH * (1 - norm);
    };

    // Safe O2 Zone shaded band (18% - 24%)
    const ySafeTop = yOfO2(O2_SAFE_MAX);
    const ySafeBot = yOfO2(O2_SAFE_MIN);
    ctx.fillStyle = 'rgba(52, 224, 135, 0.14)';
    ctx.fillRect(padL, ySafeTop, plotW, ySafeBot - ySafeTop);

    ctx.strokeStyle = 'rgba(52, 224, 135, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(padL, ySafeTop);
    ctx.lineTo(padL + plotW, ySafeTop);
    ctx.moveTo(padL, ySafeBot);
    ctx.lineTo(padL + plotW, ySafeBot);
    ctx.stroke();
    ctx.setLineDash([]);

    // Vertical day gridlines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.font = '9px "Space Mono", monospace';
    ctx.fillStyle = '#7f99aa';
    ctx.textAlign = 'center';
    for (let d = 0; d <= MAX_DAYS; d++) {
      const x = xOf(d);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      if (d > 0) {
        ctx.fillText(`D${d}`, x, cssH - 4);
      }
    }

    // Y-axis O2 reference labels
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6de8a8';
    ctx.fillText('24%', padL - 4, ySafeTop + 3);
    ctx.fillText('18%', padL - 4, ySafeBot + 3);

    const hist = snap.history;
    if (hist.length > 0) {
      // Algae Biomass curve (emerald)
      this.drawSeries(ctx, hist, xOf, (pt) => yOfMass(pt.algaeMass), '#34e087', 1.75);
      // Isotope Mass curve (cyan)
      this.drawSeries(ctx, hist, xOf, (pt) => yOfMass(pt.isotopeMass), '#38d6f5', 1.75);
      // Habitat O2 curve (crisp white, or danger tint if out of bounds)
      const o2Stroke = snap.isOutOfLimits ? '#ff6b6b' : '#ffffff';
      this.drawSeries(ctx, hist, xOf, (pt) => yOfO2(pt.oxygen), o2Stroke, 2.2);

      const last = hist[hist.length - 1];

      // Pre-dawn Calibration: dashed projected next-day exponential curves
      if (snap.phase === 'calibration' && snap.screen === 'playing') {
        const tNow = snap.day - 1;
        const tNext = snap.day;
        const x0 = xOf(tNow);
        const x1 = xOf(tNext);

        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.6;

        // Projected Algae
        ctx.strokeStyle = 'rgba(52, 224, 135, 0.65)';
        ctx.beginPath();
        ctx.moveTo(x0, yOfMass(last.algaeMass));
        ctx.lineTo(x1, yOfMass(snap.forecast.endAlgaeMass));
        ctx.stroke();

        // Projected Isotope
        ctx.strokeStyle = 'rgba(56, 214, 245, 0.65)';
        ctx.beginPath();
        ctx.moveTo(x0, yOfMass(last.isotopeMass));
        ctx.lineTo(x1, yOfMass(snap.forecast.endIsotopeMass));
        ctx.stroke();

        // Projected O2
        const fColor =
          snap.forecast.status === 'safe'
            ? '#ffffff'
            : snap.forecast.status === 'warn'
              ? '#f7b731'
              : '#ff5b5b';
        ctx.strokeStyle = fColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, yOfO2(snap.oxygen));
        ctx.lineTo(x1, yOfO2(snap.forecast.endO2));
        ctx.stroke();
        ctx.restore();

        // Endpoint dot for projected O2
        ctx.fillStyle = fColor;
        ctx.beginPath();
        ctx.arc(x1, yOfO2(snap.forecast.endO2), 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Current O2 beacon dot
      const cx = xOf(last.time);
      const cy = yOfO2(last.oxygen);
      ctx.fillStyle = o2Stroke;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawSeries(
    ctx: CanvasRenderingContext2D,
    pts: SimSnapshot['history'],
    xOf: (t: number) => number,
    yOf: (pt: SimSnapshot['history'][number]) => number,
    color: string,
    lineWidth: number,
  ): void {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = xOf(pts[i].time);
      const y = yOf(pts[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
