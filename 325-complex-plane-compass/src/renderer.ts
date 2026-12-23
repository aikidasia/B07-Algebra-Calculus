import { abs, arg, formatComplex } from './complex';
import { Complex, ElectricArc, LevelDef, SparkParticle, VectorAnim } from './types';

export interface RenderContextState {
  time: number;
  level: LevelDef;
  displayVector: Complex;
  target: Complex;
  anim: VectorAnim | null;
  hoverPreview: Complex | null;
  passedGates: Set<string>;
  sparks: SparkParticle[];
  arcs: ElectricArc[];
  shakeTimer: number;
  overloadFlash: number;
  invertFlash: number;
  successFlash: number;
  isTitle: boolean;
}

export class OscilloscopeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public width = 1280;
  public height = 720;
  public cx = 640;
  public cy = 360;
  public unitPx = 60;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context');
    this.ctx = ctx;
    this.resize(5);
  }

  public resize(gridRange: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.width = w;
    this.height = h;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reserve safe vertical area for top HUD and bottom console
    const topSafe = h < 450 ? 64 : 96;
    const bottomSafe = h < 450 ? 86 : 138;
    const availH = Math.max(160, h - topSafe - bottomSafe);
    const availW = Math.max(240, w - 48);

    this.cx = w * 0.5;
    this.cy = topSafe + availH * 0.5;
    const span = gridRange * 2 + 1.2;
    this.unitPx = Math.max(22, Math.min(availW / span, availH / span));
  }

  public toScreen(z: Complex): { x: number; y: number } {
    return {
      x: this.cx + z.re * this.unitPx,
      y: this.cy - z.im * this.unitPx,
    };
  }

  public render(state: RenderContextState): void {
    const ctx = this.ctx;
    const { width: w, height: h, cx, cy, unitPx } = this;
    const range = state.level.gridRange;

    ctx.save();

    // Screen shake during overload or snap
    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 16;
      const sx = (Math.random() - 0.5) * mag;
      const sy = (Math.random() - 0.5) * mag;
      ctx.translate(sx, sy);
    }

    // 1. Deep CRT Phosphor Backdrop
    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.72);
    bgGrad.addColorStop(0, '#0c1829');
    bgGrad.addColorStop(0.55, '#070e1a');
    bgGrad.addColorStop(1, '#03060c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle CRT Scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }

    // 3. Polar Phase Rings & Rotating AC Compass Needle
    this.drawPolarCompass(ctx, cx, cy, unitPx, range, state.time, state.level.showICycle ?? false);

    // 4. Cartesian Grid
    this.drawGrid(ctx, cx, cy, unitPx, range);

    // 5. Glowing Gold Real Axis & Violet Imaginary Axis
    this.drawAxes(ctx, cx, cy, unitPx, range);

    // 6. Filter Gates (if not title)
    if (!state.isTitle) {
      for (const gate of state.level.gates) {
        const opened = state.passedGates.has(gate.id);
        this.drawFilterGate(ctx, gate.pos, gate.kind, gate.label, opened, state.time);
      }

      // 7. Target Beacon
      this.drawTargetNode(ctx, state.target, state.time, state.successFlash > 0);
    }

    // 8. Hover Ghost Preview
    if (state.hoverPreview && !state.isTitle) {
      this.drawGhostVector(ctx, state.hoverPreview);
    }

    // 9. Animation Trails (Translation delta, Rotation arc, Conjugate mirror)
    if (state.anim) {
      this.drawAnimOverlay(ctx, state.anim, state.time);
    }

    // 10. Active Phasor Vector
    const vec = state.isTitle
      ? {
          re: Math.cos(state.time * 0.9) * 2.8,
          im: Math.sin(state.time * 0.9) * 2.8,
        }
      : state.displayVector;
    this.drawPhasorVector(ctx, vec, state.time, state.overloadFlash > 0, state.invertFlash > 0, !state.isTitle);

    // 11. Electric Arcs & Spark Particles
    this.drawArcsAndSparks(ctx, state.arcs, state.sparks);

    // 12. Live Mini AC Oscilloscope Sine-Wave (when room permits)
    if (!state.isTitle && w >= 720 && h >= 460) {
      this.drawMiniSineScope(ctx, w - 196, cy - 150, 176, 86, vec, state.target, state.time);
    }

    // 13. Overload / Inversion / Success edge vignette flashes
    if (state.overloadFlash > 0) {
      this.drawEdgeFlash(ctx, w, h, `rgba(255, 52, 72, ${state.overloadFlash * 0.42})`);
    } else if (state.invertFlash > 0) {
      this.drawEdgeFlash(ctx, w, h, `rgba(255, 160, 42, ${state.invertFlash * 0.36})`);
    } else if (state.successFlash > 0) {
      this.drawEdgeFlash(ctx, w, h, `rgba(52, 245, 161, ${state.successFlash * 0.28})`);
    }

    ctx.restore();
  }

  private drawPolarCompass(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    unitPx: number,
    range: number,
    time: number,
    showICycle: boolean,
  ): void {
    ctx.save();

    // Concentric polar rings
    for (let r = 1; r <= range; r++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * unitPx, 0, Math.PI * 2);
      ctx.strokeStyle = r === 1 ? 'rgba(56, 232, 255, 0.16)' : 'rgba(84, 130, 185, 0.1)';
      ctx.lineWidth = r === 1 ? 1.4 : 1;
      ctx.setLineDash(r === 1 ? [4, 4] : [2, 6]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Outer compass dial ring
    const outerR = (range + 0.35) * unitPx;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Degree tick marks every 15 deg
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (-deg * Math.PI) / 180;
      const major = deg % 90 === 0;
      const mid = deg % 45 === 0;
      const r0 = outerR - (major ? 10 : mid ? 7 : 4);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * r0, cy + Math.sin(rad) * r0);
      ctx.lineTo(cx + Math.cos(rad) * outerR, cy + Math.sin(rad) * outerR);
      ctx.strokeStyle = major ? 'rgba(245, 197, 66, 0.55)' : 'rgba(120, 168, 224, 0.28)';
      ctx.lineWidth = major ? 2 : 1;
      ctx.stroke();
    }

    // Rotating subtle AC phase sweep needle
    const sweepAngle = -(time * 1.15) % (Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * outerR, cy + Math.sin(sweepAngle) * outerR);
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Small rotating compass needle tip on outer ring
    const nx = cx + Math.cos(sweepAngle) * outerR;
    const ny = cy + Math.sin(sweepAngle) * outerR;
    ctx.beginPath();
    ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 232, 255, 0.7)';
    ctx.fill();

    // 4-cycle indicator for Powers of i levels
    if (showICycle) {
      const cycleR = 2 * unitPx;
      ctx.beginPath();
      ctx.arc(cx, cy, cycleR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(182, 109, 255, 0.32)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      const markers = [
        { deg: 0, text: 'i⁴ = 1 (0°)', col: '#f5c542' },
        { deg: 90, text: 'i¹ = i (90°)', col: '#b66dff' },
        { deg: 180, text: 'i² = -1 (180°)', col: '#ff707d' },
        { deg: 270, text: 'i³ = -i (270°)', col: '#b66dff' },
      ];
      ctx.font = '700 12px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const m of markers) {
        const rad = (-m.deg * Math.PI) / 180;
        const px = cx + Math.cos(rad) * (cycleR + 26);
        const py = cy + Math.sin(rad) * (cycleR + 20);
        ctx.fillStyle = m.col;
        ctx.fillText(m.text, px, py);
      }
    }

    ctx.restore();
  }

  private drawGrid(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    unitPx: number,
    range: number,
  ): void {
    ctx.save();
    const extent = (range + 0.5) * unitPx;

    for (let i = -range; i <= range; i++) {
      if (i === 0) continue;
      const x = cx + i * unitPx;
      const y = cy - i * unitPx;

      // Vertical grid line
      ctx.beginPath();
      ctx.moveTo(x, cy - extent);
      ctx.lineTo(x, cy + extent);
      ctx.strokeStyle = 'rgba(84, 134, 194, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Horizontal grid line
      ctx.beginPath();
      ctx.moveTo(cx - extent, y);
      ctx.lineTo(cx + extent, y);
      ctx.strokeStyle = 'rgba(84, 134, 194, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawAxes(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    unitPx: number,
    range: number,
  ): void {
    ctx.save();
    const extent = (range + 0.45) * unitPx;

    // Gold Real (Re) Axis
    ctx.shadowColor = 'rgba(245, 197, 66, 0.7)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - extent, cy);
    ctx.lineTo(cx + extent, cy);
    ctx.stroke();

    // Violet Imaginary (Im) Axis
    ctx.shadowColor = 'rgba(182, 109, 255, 0.75)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#b66dff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + extent);
    ctx.lineTo(cx, cy - extent);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Axis end labels
    ctx.font = '700 13px ChakraPetch, sans-serif';
    ctx.fillStyle = '#f5c542';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Re', cx + extent + 8, cy);

    ctx.fillStyle = '#b66dff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Im (i)', cx, cy - extent - 6);

    // Tick marks & integer labels
    ctx.font = '700 11px SpaceMono, monospace';
    for (let i = -range; i <= range; i++) {
      if (i === 0) continue;
      // Real ticks
      const x = cx + i * unitPx;
      ctx.strokeStyle = 'rgba(245, 197, 66, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, cy - 4);
      ctx.lineTo(x, cy + 4);
      ctx.stroke();

      ctx.fillStyle = 'rgba(245, 197, 66, 0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(i), x, cy + 7);

      // Imaginary ticks
      const y = cy - i * unitPx;
      ctx.strokeStyle = 'rgba(182, 109, 255, 0.8)';
      ctx.beginPath();
      ctx.moveTo(cx - 4, y);
      ctx.lineTo(cx + 4, y);
      ctx.stroke();

      ctx.fillStyle = 'rgba(182, 109, 255, 0.88)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const label = i === 1 ? 'i' : i === -1 ? '-i' : `${i}i`;
      ctx.fillText(label, cx - 8, y);
    }

    // Origin dot
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#e8f2ff';
    ctx.fill();

    ctx.restore();
  }

  private drawFilterGate(
    ctx: CanvasRenderingContext2D,
    pos: Complex,
    kind: 'pass' | 'hazard',
    label: string,
    opened: boolean,
    time: number,
  ): void {
    const p = this.toScreen(pos);
    const r = Math.max(16, this.unitPx * 0.36);
    const pulse = 1 + Math.sin(time * 4.2) * 0.08;

    ctx.save();
    ctx.translate(p.x, p.y);

    if (kind === 'pass') {
      const col = opened ? '#34f5a1' : '#38e8ff';
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = opened ? 'rgba(52, 245, 161, 0.22)' : 'rgba(56, 232, 255, 0.12)';
      ctx.fill();

      // Rotating inner brackets
      ctx.rotate(time * 1.4);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.65, 0, Math.PI * 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.65, Math.PI, Math.PI * 1.65);
      ctx.stroke();
      ctx.rotate(-time * 1.4);

      ctx.shadowBlur = 0;
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.fillText(opened ? 'OPEN' : label, 0, -r - 7);
    } else {
      // Hazard / Detuned filter gate (red/amber warning diamond)
      const col = '#ff5765';
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = col;
      ctx.fillStyle = 'rgba(255, 77, 90, 0.16)';
      ctx.lineWidth = 2.2;

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + time * 0.4;
        const gx = Math.cos(a) * r * pulse;
        const gy = Math.sin(a) * r * pulse;
        if (i === 0) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // X symbol inside
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, 6);
      ctx.moveTo(6, -6);
      ctx.lineTo(-6, 6);
      ctx.strokeStyle = '#ff9f2e';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.fillStyle = '#ff8a93';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, -r - 7);
    }

    ctx.restore();
  }

  private drawTargetNode(
    ctx: CanvasRenderingContext2D,
    target: Complex,
    time: number,
    locked: boolean,
  ): void {
    const p = this.toScreen(target);
    const pulse = 1 + Math.sin(time * 5) * 0.12;
    const baseR = 14;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Outer pulsing target ring
    ctx.shadowColor = '#34f5a1';
    ctx.shadowBlur = locked ? 24 : 14;
    ctx.strokeStyle = '#34f5a1';
    ctx.lineWidth = locked ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating diamond reticle
    ctx.save();
    ctx.rotate(time * 1.1);
    const d = 9;
    ctx.beginPath();
    ctx.moveTo(0, -d);
    ctx.lineTo(d, 0);
    ctx.lineTo(0, d);
    ctx.lineTo(-d, 0);
    ctx.closePath();
    ctx.fillStyle = locked ? 'rgba(52, 245, 161, 0.7)' : 'rgba(52, 245, 161, 0.25)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Coordinate label pill
    ctx.shadowBlur = 0;
    const tag = `z* = ${formatComplex(target)}`;
    ctx.font = '700 12px SpaceMono, monospace';
    const tw = ctx.measureText(tag).width + 12;
    const ty = p.y < this.cy ? -28 : 22;

    ctx.fillStyle = 'rgba(6, 22, 18, 0.88)';
    ctx.strokeStyle = 'rgba(52, 245, 161, 0.65)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, -tw / 2, ty - 9, tw, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7dffca';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, 0, ty);

    ctx.restore();
  }

  private drawGhostVector(ctx: CanvasRenderingContext2D, target: Complex): void {
    const p = this.toScreen(target);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.stroke();
    ctx.restore();
  }

  private drawAnimOverlay(ctx: CanvasRenderingContext2D, anim: VectorAnim, _time: number): void {
    ctx.save();
    const pFrom = this.toScreen(anim.from);
    const pTo = this.toScreen(anim.to);

    if (anim.kind === 'translate') {
      // Tip-to-tail translation guide
      ctx.strokeStyle = 'rgba(245, 197, 66, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(pFrom.x, pFrom.y);
      ctx.lineTo(pTo.x, pTo.y);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (anim.kind === 'rotate') {
      // Sweeping polar arc from start angle to end angle
      const rFrom = abs(anim.from) * this.unitPx;
      const rTo = abs(anim.to) * this.unitPx;
      const rAvg = (rFrom + rTo) * 0.5;
      const a0 = -arg(anim.from);
      let a1 = -arg(anim.to);
      // Draw short glowing spiral path
      ctx.strokeStyle = 'rgba(182, 109, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const steps = 24;
      let da = a1 - a0;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * anim.progress;
        const a = a0 + da * t;
        const r = rFrom + (rTo - rFrom) * t;
        const x = this.cx + Math.cos(a) * r;
        const y = this.cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      void rAvg;
    } else if (anim.kind === 'conjugate') {
      // Glowing gold mirror highlight along the Real axis
      ctx.strokeStyle = 'rgba(245, 197, 66, 0.85)';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#f5c542';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(pFrom.x, pFrom.y);
      ctx.lineTo(pTo.x, pTo.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawPhasorVector(
    ctx: CanvasRenderingContext2D,
    z: Complex,
    _time: number,
    isOverload: boolean,
    isInvert: boolean,
    showReadoutTag: boolean,
  ): void {
    const p = this.toScreen(z);
    const dx = p.x - this.cx;
    const dy = p.y - this.cy;
    const len = Math.hypot(dx, dy);

    ctx.save();

    // 1. Component projection dashed lines (Gold Re, Violet Im)
    if (len > 4) {
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;

      // Vertical drop to Real axis (shows Im height)
      ctx.strokeStyle = 'rgba(182, 109, 255, 0.55)';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, this.cy);
      ctx.stroke();

      // Horizontal drop to Imaginary axis (shows Re width)
      ctx.strokeStyle = 'rgba(245, 197, 66, 0.55)';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(this.cx, p.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Phase angle arc theta from +Re axis
      const angle = arg(z);
      const arcR = Math.min(34, len * 0.45);
      if (arcR > 10) {
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, arcR, 0, -angle, angle > 0);
        ctx.strokeStyle = 'rgba(56, 232, 255, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // 2. Vector shaft with phosphor glow
    const mainColor = isOverload ? '#ff4d5a' : isInvert ? '#ff9f2e' : '#38e8ff';
    const grad = ctx.createLinearGradient(this.cx, this.cy, p.x, p.y);
    grad.addColorStop(0, isOverload ? '#ff9f2e' : '#f5c542');
    grad.addColorStop(0.55, mainColor);
    grad.addColorStop(1, '#ffffff');

    ctx.shadowColor = mainColor;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    // 3. Crisp Arrowhead
    if (len > 8) {
      const ang = Math.atan2(dy, dx);
      const headLen = 13;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - headLen * Math.cos(ang - 0.36), p.y - headLen * Math.sin(ang - 0.36));
      ctx.lineTo(p.x - headLen * Math.cos(ang + 0.36), p.y - headLen * Math.sin(ang + 0.36));
      ctx.closePath();
      ctx.fill();
    }

    // Tip glow node
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = mainColor;
    ctx.fill();

    // 4. Floating coordinate label near tip
    if (showReadoutTag) {
      ctx.shadowBlur = 0;
      const label = formatComplex(z);
      ctx.font = '700 12px SpaceMono, monospace';
      const tw = ctx.measureText(label).width + 12;
      const offsetX = dx >= 0 ? 16 : -16 - tw;
      const offsetY = dy <= 0 ? -18 : 10;

      ctx.fillStyle = 'rgba(7, 15, 28, 0.9)';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, p.x + offsetX, p.y + offsetY - 9, tw, 18, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e8f7ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, p.x + offsetX + tw / 2, p.y + offsetY);
    }

    ctx.restore();
  }

  private drawMiniSineScope(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    current: Complex,
    target: Complex,
    time: number,
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(7, 14, 26, 0.84)';
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.3)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Center zero line
    const midY = y + h * 0.54;
    ctx.strokeStyle = 'rgba(142, 164, 196, 0.2)';
    ctx.beginPath();
    ctx.moveTo(x + 8, midY);
    ctx.lineTo(x + w - 8, midY);
    ctx.stroke();

    ctx.font = '700 10px SpaceMono, monospace';
    ctx.fillStyle = '#8ea4c4';
    ctx.textAlign = 'left';
    ctx.fillText('AC PHASE WAVEFORM', x + 9, y + 13);

    const maxR = Math.max(abs(current), abs(target), 2);
    const ampScale = (h * 0.32) / maxR;

    // Target dashed emerald wave
    const tr = abs(target) * ampScale;
    const tPhi = arg(target);
    ctx.strokeStyle = 'rgba(52, 245, 161, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let px = 0; px <= w - 16; px += 2) {
      const phase = (px / (w - 16)) * Math.PI * 2 * 1.5 - time * 3.5 + tPhi;
      const wy = midY - Math.cos(phase) * tr;
      if (px === 0) ctx.moveTo(x + 8 + px, wy);
      else ctx.lineTo(x + 8 + px, wy);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Current cyan wave
    const cr = abs(current) * ampScale;
    const cPhi = arg(current);
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= w - 16; px += 2) {
      const phase = (px / (w - 16)) * Math.PI * 2 * 1.5 - time * 3.5 + cPhi;
      const wy = midY - Math.cos(phase) * cr;
      if (px === 0) ctx.moveTo(x + 8 + px, wy);
      else ctx.lineTo(x + 8 + px, wy);
    }
    ctx.stroke();

    ctx.restore();
  }

  private drawArcsAndSparks(
    ctx: CanvasRenderingContext2D,
    arcs: ElectricArc[],
    sparks: SparkParticle[],
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const arc of arcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.strokeStyle = arc.color;
      ctx.globalAlpha = alpha;
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.4;

      ctx.beginPath();
      const segs = 9;
      ctx.moveTo(arc.x1, arc.y1);
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        const bx = arc.x1 + (arc.x2 - arc.x1) * t + (Math.random() - 0.5) * 16;
        const by = arc.y1 + (arc.y2 - arc.y1) * t + (Math.random() - 0.5) * 16;
        ctx.lineTo(bx, by);
      }
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    for (const s of sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawEdgeFlash(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    color: string,
  ): void {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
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
