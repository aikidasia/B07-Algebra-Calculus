import type { LevelConfig } from './types.js';

export interface GraphRenderState {
  level: LevelConfig;
  paramVal: number;
  showObjective: boolean;
  showDerivative: boolean;
  atOptimum: boolean;
  locked: boolean;
}

export class CalculusGraph2D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 400;
  private height = 178;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context for graph');
    this.ctx = ctx;
    this.resize();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(220, Math.floor(rect.width));
    const h = Math.max(100, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public render(state: GraphRenderState): void {
    const { ctx, width: W, height: H } = this;
    const { level, paramVal, showObjective, showDerivative, atOptimum } = state;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fbfdff';
    ctx.fillRect(0, 0, W, H);

    const padL = 42;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Sample objective and derivative across domain for clean auto-scaling
    const samples = 120;
    const xMin = level.minVal;
    const xMax = level.maxVal;

    let fMin = Infinity;
    let fMax = -Infinity;
    let dfAbsMax = 1;

    const xs: number[] = [];
    const fs: number[] = [];
    const dfs: number[] = [];

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = xMin + t * (xMax - xMin);
      const y = level.objective(x);
      const dy = level.derivative(x);
      xs.push(x);
      fs.push(y);
      dfs.push(dy);
      if (y < fMin) fMin = y;
      if (y > fMax) fMax = y;
      const clampedDy = Math.min(Math.abs(dy), 450);
      if (clampedDy > dfAbsMax) dfAbsMax = clampedDy;
    }

    // Pad objective vertical range cleanly
    const fRange = Math.max(1, fMax - fMin);
    const yObjMin = Math.max(0, fMin - fRange * 0.14);
    const yObjMax = fMax + fRange * 0.16;

    const toPxX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const toPxObjY = (y: number) => padT + (1 - (y - yObjMin) / (yObjMax - yObjMin)) * plotH;
    // Derivative axis centered at 55% height so zero-crossing is super clear
    const dfZeroY = padT + plotH * 0.56;
    const dfScale = (plotH * 0.38) / Math.max(20, dfAbsMax);
    const toPxDerivY = (dy: number) => {
      const clamped = Math.max(-dfAbsMax * 1.1, Math.min(dfAbsMax * 1.1, dy));
      return dfZeroY - clamped * dfScale;
    };

    // Blueprint grid lines
    ctx.strokeStyle = '#e7eef6';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const gx = padL + (i / 5) * plotW;
      ctx.beginPath();
      ctx.moveTo(gx, padT);
      ctx.lineTo(gx, padT + plotH);
      ctx.stroke();
    }
    for (let j = 0; j <= 4; j++) {
      const gy = padT + (j / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(padL + plotW, gy);
      ctx.stroke();
    }

    // Axes frame
    ctx.strokeStyle = '#9bb0c6';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // f'(x) = 0 horizontal reference axis (when derivative is shown)
    if (showDerivative) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(217, 107, 20, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL, dfZeroY);
      ctx.lineTo(padL + plotW, dfZeroY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#c45d0e';
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${level.derivSymbol} = 0`, padL + 4, dfZeroY - 4);
    }

    // Objective curve f(x)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const px = toPxX(xs[i]);
      const py = toPxObjY(fs[i]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = showObjective ? '#1b62d8' : 'rgba(27, 98, 216, 0.28)';
    ctx.lineWidth = showObjective ? 2.6 : 1.6;
    ctx.stroke();

    // Subtle area fill under f(x)
    if (showObjective) {
      ctx.lineTo(toPxX(xMax), padT + plotH);
      ctx.lineTo(toPxX(xMin), padT + plotH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, 'rgba(27, 98, 216, 0.14)');
      grad.addColorStop(1, 'rgba(27, 98, 216, 0.01)');
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.restore();

    // Derivative curve f'(x)
    if (showDerivative) {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const px = toPxX(xs[i]);
        const py = toPxDerivY(dfs[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#d96b14';
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.restore();
    }

    // Vertical guide line at current paramVal
    const curX = toPxX(paramVal);
    const curF = level.objective(paramVal);
    const curDF = level.derivative(paramVal);
    const curY = toPxObjY(curF);
    const curDY = toPxDerivY(curDF);

    ctx.save();
    ctx.strokeStyle = atOptimum ? 'rgba(10, 147, 102, 0.55)' : 'rgba(20, 32, 46, 0.22)';
    ctx.lineWidth = atOptimum ? 1.8 : 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(curX, padT);
    ctx.lineTo(curX, padT + plotH);
    ctx.stroke();
    ctx.restore();

    // Live Tangent Line segment on f(x)
    if (showObjective) {
      const dxSpan = (xMax - xMin) * 0.14;
      const x1 = Math.max(xMin, paramVal - dxSpan);
      const x2 = Math.min(xMax, paramVal + dxSpan);
      const y1 = curF + curDF * (x1 - paramVal);
      const y2 = curF + curDF * (x2 - paramVal);

      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, plotW, plotH);
      ctx.clip();
      ctx.strokeStyle = atOptimum ? '#0a9366' : '#0f766e';
      ctx.lineWidth = atOptimum ? 2.8 : 2.1;
      ctx.beginPath();
      ctx.moveTo(toPxX(x1), toPxObjY(y1));
      ctx.lineTo(toPxX(x2), toPxObjY(y2));
      ctx.stroke();
      ctx.restore();
    }

    // Current point on f'(x)
    if (showDerivative) {
      ctx.fillStyle = atOptimum ? '#0a9366' : '#d96b14';
      ctx.beginPath();
      ctx.arc(curX, curDY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Current point on f(x)
    ctx.fillStyle = atOptimum ? '#0a9366' : '#1b62d8';
    ctx.beginPath();
    ctx.arc(curX, curY, atOptimum ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Optimum badge callout when at zero slope
    if (atOptimum && showDerivative) {
      const tag = 'ZERO SLOPE!';
      ctx.font = '700 10px SpaceMono, monospace';
      const tw = ctx.measureText(tag).width + 12;
      const bx = Math.max(padL + 4, Math.min(padL + plotW - tw - 4, curX - tw / 2));
      const by = Math.max(padT + 2, curY - 26);
      ctx.fillStyle = '#0a9366';
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(tag, bx + tw / 2, by + 12.5);
    }

    // Axis ticks & labels
    ctx.fillStyle = '#506175';
    ctx.font = '400 10px SpaceMono, monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i <= 5; i++) {
      const val = xMin + (i / 5) * (xMax - xMin);
      const gx = padL + (i / 5) * plotW;
      ctx.fillText(val.toFixed(1), gx, padT + plotH + 14);
    }

    ctx.textAlign = 'right';
    ctx.fillText(yObjMax.toFixed(0), padL - 5, padT + 8);
    ctx.fillText(((yObjMax + yObjMin) / 2).toFixed(0), padL - 5, padT + plotH / 2 + 4);
    ctx.fillText(yObjMin.toFixed(0), padL - 5, padT + plotH);

    // X-axis unit label placed cleanly above right axis end
    ctx.textAlign = 'right';
    ctx.fillStyle = '#14202e';
    ctx.font = '700 10px SpaceMono, monospace';
    ctx.fillText(`${level.paramSymbol} (${level.paramUnit})`, padL + plotW - 2, padT + plotH - 5);
  }
}
