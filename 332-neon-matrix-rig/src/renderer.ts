import { det, fmtNum, isSingular, mulMat2Vec2 } from './math';
import { drawTransformedRig } from './rigs';
import type { Mat2, RigType, Vec2 } from './types';

export interface RenderState {
  effectiveMatrix: Mat2;
  targetMatrix: Mat2;
  showTarget: boolean;
  rig: RigType;
  time: number;
  rippleAge: number; // < 1.2 means active success ripple
  shockFlash: number; // 0..1
  shockCountdown: number; // > 0 if gridShocks active
  shockInterval: number;
  shearStorm: boolean;
  hoveredHandle: 'i' | 'j' | null;
  draggingHandle: 'i' | 'j' | null;
  isTitle: boolean;
}

export class StudioRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 800;
  private height = 600;
  private dpr = 1;
  private unitPx = 90;
  private originX = 400;
  private originY = 300;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
  }

  resize(cssWidth: number, cssHeight: number): void {
    this.width = Math.max(100, cssWidth);
    this.height = Math.max(100, cssHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.originX = this.width * 0.5;
    this.originY = this.height * 0.5;
    const minDim = Math.min(this.width, this.height);
    this.unitPx = Math.max(36, Math.min(115, minDim * 0.165));
  }

  worldToScreen = (v: Vec2): Vec2 => ({
    x: this.originX + v.x * this.unitPx,
    y: this.originY - v.y * this.unitPx,
  });

  screenToWorld = (x: number, y: number): Vec2 => ({
    x: (x - this.originX) / this.unitPx,
    y: (this.originY - y) / this.unitPx,
  });

  hitTestHandle(screenX: number, screenY: number, mat: Mat2): 'i' | 'j' | null {
    const iTip = this.worldToScreen({ x: mat.a, y: mat.c });
    const jTip = this.worldToScreen({ x: mat.b, y: mat.d });
    const hitR = 26;
    const di = Math.hypot(screenX - iTip.x, screenY - iTip.y);
    const dj = Math.hypot(screenX - jTip.x, screenY - jTip.y);
    if (di <= hitR && di <= dj) return 'i';
    if (dj <= hitR) return 'j';
    return null;
  }

  render(state: RenderState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx, state);
    this.drawReferenceGrid(ctx);
    this.drawWarpedGrid(ctx, state.effectiveMatrix, state.time, state.rippleAge);
    this.drawUnitSquare(ctx, state.effectiveMatrix, state.time);

    if (state.showTarget) {
      this.drawTargetGhostBasis(ctx, state.targetMatrix);
      drawTransformedRig(ctx, state.rig, state.targetMatrix, this.worldToScreen, state.time, true);
    }

    drawTransformedRig(ctx, state.rig, state.effectiveMatrix, this.worldToScreen, state.time, false);
    this.drawBasisVectors(ctx, state.effectiveMatrix, state.hoveredHandle, state.draggingHandle, state.isTitle);

    if (state.shearStorm) {
      this.drawShearStormParticles(ctx, state.time);
    }

    if (state.shockCountdown > 0 && state.shockInterval > 0) {
      this.drawShockTelegraph(ctx, state.shockCountdown, state.shockInterval, state.time);
    }

    if (state.rippleAge < 1.2) {
      this.drawSuccessRipple(ctx, state.rippleAge);
    }

    if (state.shockFlash > 0.01) {
      this.drawShockFlash(ctx, state.shockFlash);
    }

    if (isSingular(state.effectiveMatrix) && !state.isTitle) {
      this.drawSingularOverlay(ctx, state.effectiveMatrix, state.time);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const grad = ctx.createRadialGradient(
      this.originX,
      this.originY,
      20,
      this.originX,
      this.originY,
      Math.max(this.width, this.height) * 0.72,
    );
    grad.addColorStop(0, '#0d1526');
    grad.addColorStop(0.55, '#070b14');
    grad.addColorStop(1, '#04060c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle animated scanline glow on title or storm
    if (state.shearStorm) {
      ctx.fillStyle = 'rgba(255, 190, 46, 0.03)';
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  private drawReferenceGrid(ctx: CanvasRenderingContext2D): void {
    const range = 7;
    ctx.save();
    ctx.strokeStyle = 'rgba(120, 160, 220, 0.07)';
    ctx.lineWidth = 1;

    for (let k = -range; k <= range; k++) {
      const p1 = this.worldToScreen({ x: k, y: -range });
      const p2 = this.worldToScreen({ x: k, y: range });
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      const h1 = this.worldToScreen({ x: -range, y: k });
      const h2 = this.worldToScreen({ x: range, y: k });
      ctx.beginPath();
      ctx.moveTo(h1.x, h1.y);
      ctx.lineTo(h2.x, h2.y);
      ctx.stroke();
    }

    // Static faint X and Y reference axes
    ctx.strokeStyle = 'rgba(150, 195, 255, 0.16)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, this.originY);
    ctx.lineTo(this.width, this.originY);
    ctx.moveTo(this.originX, 0);
    ctx.lineTo(this.originX, this.height);
    ctx.stroke();

    // Subtle integer tick labels on static axes
    ctx.fillStyle = 'rgba(148, 178, 220, 0.35)';
    ctx.font = '600 10px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let k = -3; k <= 3; k++) {
      if (k === 0) continue;
      const sx = this.worldToScreen({ x: k, y: 0 });
      ctx.fillText(String(k), sx.x, this.originY + 6);
      const sy = this.worldToScreen({ x: 0, y: k });
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(k), this.originX - 7, sy.y);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
    }
    ctx.restore();
  }

  private drawWarpedGrid(ctx: CanvasRenderingContext2D, mat: Mat2, time: number, rippleAge: number): void {
    const range = 6;
    const singular = isSingular(mat);
    const vib = rippleAge < 0.9 ? Math.sin(rippleAge * 38) * (1 - rippleAge / 0.9) * 0.04 : 0;

    ctx.save();
    for (let k = -range; k <= range; k++) {
      const isAxis = k === 0;
      // Vertical family (x = k)
      const vStart = this.worldToScreen(mulMat2Vec2(mat, { x: k + vib, y: -range }));
      const vEnd = this.worldToScreen(mulMat2Vec2(mat, { x: k + vib, y: range }));
      ctx.beginPath();
      ctx.moveTo(vStart.x, vStart.y);
      ctx.lineTo(vEnd.x, vEnd.y);
      ctx.strokeStyle = isAxis
        ? singular
          ? 'rgba(255, 170, 40, 0.85)'
          : 'rgba(255, 43, 214, 0.55)'
        : singular
          ? 'rgba(255, 160, 40, 0.22)'
          : 'rgba(0, 242, 255, 0.18)';
      ctx.lineWidth = isAxis ? 2 : 1;
      ctx.stroke();

      // Horizontal family (y = k)
      const hStart = this.worldToScreen(mulMat2Vec2(mat, { x: -range, y: k - vib }));
      const hEnd = this.worldToScreen(mulMat2Vec2(mat, { x: range, y: k - vib }));
      ctx.beginPath();
      ctx.moveTo(hStart.x, hStart.y);
      ctx.lineTo(hEnd.x, hEnd.y);
      ctx.strokeStyle = isAxis
        ? singular
          ? 'rgba(255, 170, 40, 0.85)'
          : 'rgba(0, 242, 255, 0.55)'
        : singular
          ? 'rgba(255, 160, 40, 0.22)'
          : 'rgba(255, 43, 214, 0.16)';
      ctx.lineWidth = isAxis ? 2 : 1;
      ctx.stroke();
    }

    // Subtle origin pulse ring
    const o = this.worldToScreen({ x: 0, y: 0 });
    ctx.beginPath();
    ctx.arc(o.x, o.y, 4.5 + Math.sin(time * 3) * 0.8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00f2ff';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.restore();
  }

  private drawUnitSquare(ctx: CanvasRenderingContext2D, mat: Mat2, time: number): void {
    const d = det(mat);
    const singular = isSingular(mat);
    const p0 = this.worldToScreen({ x: 0, y: 0 });
    const p1 = this.worldToScreen(mulMat2Vec2(mat, { x: 1, y: 0 }));
    const p2 = this.worldToScreen(mulMat2Vec2(mat, { x: 1, y: 1 }));
    const p3 = this.worldToScreen(mulMat2Vec2(mat, { x: 0, y: 1 }));

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();

    if (singular) {
      ctx.strokeStyle = `rgba(255, 180, 40, ${0.7 + Math.sin(time * 10) * 0.3})`;
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#ffaa22';
      ctx.shadowBlur = 14;
      ctx.stroke();
    } else if (d > 0) {
      ctx.fillStyle = 'rgba(0, 242, 255, 0.13)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 242, 255, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      // Negative determinant: orientation flipped -> magenta tint + diagonal hatch hint
      ctx.fillStyle = 'rgba(255, 43, 214, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 43, 214, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Center area label inside unit square if area isn't tiny
    if (Math.abs(d) >= 0.2) {
      const cx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
      const cy = (p0.y + p1.y + p2.y + p3.y) * 0.25;
      ctx.font = '700 11px "SpaceMono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = d < 0 ? 'rgba(255, 150, 235, 0.92)' : 'rgba(140, 248, 255, 0.92)';
      ctx.fillText(`AREA ${fmtNum(Math.abs(d))}×`, cx, cy);
    }
    ctx.restore();
  }

  private drawTargetGhostBasis(ctx: CanvasRenderingContext2D, target: Mat2): void {
    const o = this.worldToScreen({ x: 0, y: 0 });
    const ti = this.worldToScreen({ x: target.a, y: target.c });
    const tj = this.worldToScreen({ x: target.b, y: target.d });

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(182, 255, 46, 0.5)';
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(ti.x, ti.y);
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(tj.x, tj.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small target rings at target basis tips
    for (const pt of [ti, tj]) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(182, 255, 46, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawBasisVectors(
    ctx: CanvasRenderingContext2D,
    mat: Mat2,
    hovered: 'i' | 'j' | null,
    dragging: 'i' | 'j' | null,
    isTitle: boolean,
  ): void {
    const o = this.worldToScreen({ x: 0, y: 0 });
    const iTip = this.worldToScreen({ x: mat.a, y: mat.c });
    const jTip = this.worldToScreen({ x: mat.b, y: mat.d });

    this.drawArrow(
      ctx,
      o,
      iTip,
      '#00f2ff',
      `î [${fmtNum(mat.a)}, ${fmtNum(mat.c)}]`,
      hovered === 'i' || dragging === 'i',
      isTitle,
    );
    this.drawArrow(
      ctx,
      o,
      jTip,
      '#ff2bd6',
      `ĵ [${fmtNum(mat.b)}, ${fmtNum(mat.d)}]`,
      hovered === 'j' || dragging === 'j',
      isTitle,
    );
  }

  private drawArrow(
    ctx: CanvasRenderingContext2D,
    from: Vec2,
    to: Vec2,
    color: string,
    label: string,
    active: boolean,
    isTitle: boolean,
  ): void {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = active ? 4 : 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = active ? 18 : 10;

    if (len > 2) {
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();

      const angle = Math.atan2(dy, dx);
      const headLen = active ? 13 : 11;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(to.x - headLen * Math.cos(angle - 0.42), to.y - headLen * Math.sin(angle - 0.42));
      ctx.lineTo(to.x - headLen * Math.cos(angle + 0.42), to.y - headLen * Math.sin(angle + 0.42));
      ctx.closePath();
      ctx.fill();
    }

    // Interactive grab ring on tip
    if (!isTitle) {
      ctx.beginPath();
      ctx.arc(to.x, to.y, active ? 12 : 8.5, 0, Math.PI * 2);
      ctx.strokeStyle = active ? '#ffffff' : color;
      ctx.lineWidth = active ? 2.2 : 1.4;
      ctx.stroke();
    }

    // Pill label near vector tip
    if (!isTitle) {
      const lx = to.x + (dx >= 0 ? 14 : -14);
      const ly = to.y + (dy >= 0 ? 16 : -16);
      ctx.shadowBlur = 0;
      ctx.font = '700 12px "ChakraPetch", sans-serif';
      const w = ctx.measureText(label).width + 14;
      const bx = dx >= 0 ? lx : lx - w;
      const by = ly - 10;

      ctx.fillStyle = 'rgba(7, 12, 24, 0.85)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, w, 20, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + 6, by + 10);
    }

    ctx.restore();
  }

  private drawShearStormParticles(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 190, 46, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 16; i++) {
      const y = ((i * 53 + time * 18) % this.height);
      const x = ((i * 137 + time * 140) % (this.width + 120)) - 60;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 36, y - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawShockTelegraph(
    ctx: CanvasRenderingContext2D,
    countdown: number,
    interval: number,
    time: number,
  ): void {
    const progress = 1 - Math.max(0, Math.min(1, countdown / interval));
    const urgent = countdown < 1.5;
    const r = Math.min(this.width, this.height) * 0.42;

    ctx.save();
    ctx.beginPath();
    ctx.arc(this.originX, this.originY, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = urgent
      ? `rgba(255, 90, 60, ${0.45 + Math.sin(time * 18) * 0.3})`
      : 'rgba(255, 190, 46, 0.22)';
    ctx.lineWidth = urgent ? 3 : 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawSuccessRipple(ctx: CanvasRenderingContext2D, age: number): void {
    const t = age / 1.2;
    const maxR = Math.hypot(this.width, this.height) * 0.55;
    const r = t * maxR;
    const alpha = Math.max(0, 1 - t);

    ctx.save();
    ctx.beginPath();
    ctx.arc(this.originX, this.originY, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(182, 255, 46, ${alpha * 0.9})`;
    ctx.lineWidth = 4 * (1 - t * 0.5);
    ctx.shadowColor = '#b6ff2e';
    ctx.shadowBlur = 18;
    ctx.stroke();

    if (age > 0.12) {
      const r2 = Math.max(0, (age - 0.12) / 1.08) * maxR;
      ctx.beginPath();
      ctx.arc(this.originX, this.originY, r2, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 242, 255, ${alpha * 0.65})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawShockFlash(ctx: CanvasRenderingContext2D, intensity: number): void {
    ctx.save();
    ctx.fillStyle = `rgba(255, 120, 40, ${intensity * 0.18})`;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  private drawSingularOverlay(ctx: CanvasRenderingContext2D, mat: Mat2, time: number): void {
    // Highlight the collapsed 1D span line if non-zero
    const spanX = Math.abs(mat.a) + Math.abs(mat.c) > 0.05 ? mat.a : mat.b;
    const spanY = Math.abs(mat.a) + Math.abs(mat.c) > 0.05 ? mat.c : mat.d;
    const len = Math.hypot(spanX, spanY);
    if (len > 0.05) {
      const ux = (spanX / len) * 6;
      const uy = (spanY / len) * 6;
      const a = this.worldToScreen({ x: -ux, y: -uy });
      const b = this.worldToScreen({ x: ux, y: uy });
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(255, 90, 50, ${0.5 + Math.sin(time * 12) * 0.3})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.stroke();
      ctx.restore();
    }
  }
}
