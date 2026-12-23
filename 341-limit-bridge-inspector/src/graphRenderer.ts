import type { BridgeLevel } from './types';

export interface RenderParams {
  level: BridgeLevel;
  time: number;
  delta: number; // |x - c| for both drones
  zoomFactor: number; // 1 = default view, higher = zoomed in
  yCenter: number;
  surgeActive: boolean;
  alarmActive: boolean;
  algebraSolved: boolean;
  leftTrail: Array<{ x: number; y: number }>;
  rightTrail: Array<{ x: number; y: number }>;
  rightInsetPx: number; // space occupied by right inspection console on desktop
}

function niceStep(rawStep: number): number {
  if (!Number.isFinite(rawStep) || rawStep <= 0) return 1;
  const exp = Math.floor(Math.log10(rawStep));
  const pow = Math.pow(10, exp);
  const frac = rawStep / pow;
  if (frac <= 1.5) return 1 * pow;
  if (frac <= 3.5) return 2 * pow;
  if (frac <= 7.5) return 5 * pow;
  return 10 * pow;
}

export function formatCoord(val: number, step?: number): string {
  if (!Number.isFinite(val)) return '—';
  if (Math.abs(val) < 1e-11) return '0';
  const ref = step ?? Math.abs(val);
  if (Math.abs(val) >= 1e5 || (Math.abs(val) > 0 && Math.abs(val) < 1e-4 && ref < 1e-4)) {
    return val.toExponential(2);
  }
  const decimals = ref < 1 ? Math.min(6, Math.max(1, Math.ceil(-Math.log10(ref)) + 1)) : 1;
  const fixed = val.toFixed(decimals);
  return fixed.replace(/\.0+$/, '').replace(/(\.\d*?[1-9])0+$/, '$1');
}

export class GraphRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private leftDroneImg: HTMLImageElement;
  private rightDroneImg: HTMLImageElement;
  private dronesReady = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.leftDroneImg = new Image();
    this.rightDroneImg = new Image();
    let loadedCount = 0;
    const onLoad = () => {
      loadedCount++;
      if (loadedCount >= 2) this.dronesReady = true;
    };
    this.leftDroneImg.onload = onLoad;
    this.rightDroneImg.onload = onLoad;
    this.leftDroneImg.src = 'assets/sprites/drone_left.png';
    this.rightDroneImg.src = 'assets/sprites/drone_right.png';
  }

  resize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  render(p: RenderParams): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    const plotW = Math.max(260, W - p.rightInsetPx);
    const centerX = plotW * 0.5;
    const centerY = H * 0.52;

    // Subtle camera shake when asymptote alarm is active and unclamped
    let shakeX = 0;
    let shakeY = 0;
    if (p.alarmActive && !p.surgeActive) {
      shakeX = Math.sin(p.time * 47) * 2.5;
      shakeY = Math.cos(p.time * 53) * 2.0;
    }

    // 1. Deep Blueprint Slate-Navy Background
    const bgGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      Math.min(plotW, H) * 0.08,
      centerX,
      centerY,
      Math.max(W, H) * 0.85
    );
    bgGrad.addColorStop(0, '#0f2038');
    bgGrad.addColorStop(0.55, '#091426');
    bgGrad.addColorStop(1, '#050b16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Coordinate mapping: keep x=c anchored at centerX
    const xSpan = p.level.defaultView.xSpan / p.zoomFactor;
    // For asymptote levels, ySpan expands gently less than xSpan so the blow-up is dramatic and visible
    const yZoom = p.level.hasAsymptote
      ? Math.pow(p.zoomFactor, 0.35)
      : p.level.hasOscillation
        ? Math.min(p.zoomFactor, 1.45)
        : p.zoomFactor;
    const ySpan = p.level.defaultView.ySpan / yZoom;

    const pxPerX = (plotW * 0.86) / xSpan;
    const pxPerY = (H * 0.72) / ySpan;

    const toSX = (x: number) => centerX + (x - p.level.c) * pxPerX;
    const toSY = (y: number) => centerY - (y - p.yCenter) * pxPerY;
    const fromSX = (sx: number) => p.level.c + (sx - centerX) / pxPerX;

    const xMin = fromSX(-20);
    const xMax = fromSX(W + 20);
    const yMin = p.yCenter - (H - centerY + 40) / pxPerY;
    const yMax = p.yCenter + (centerY + 40) / pxPerY;

    // 2. Hierarchical Dynamic Engineering Grid
    this.drawGrid(ctx, W, H, xMin, xMax, yMin, yMax, toSX, toSY, pxPerX, pxPerY);

    // 3. Delta Neighborhood Band around x = c
    const sxLeftDelta = toSX(p.level.c - p.delta);
    const sxRightDelta = toSX(p.level.c + p.delta);
    const bandW = Math.max(2, sxRightDelta - sxLeftDelta);
    const bandGrad = ctx.createLinearGradient(sxLeftDelta, 0, sxRightDelta, 0);
    bandGrad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    bandGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.13)');
    bandGrad.addColorStop(1, 'rgba(245, 158, 11, 0.08)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(sxLeftDelta, 0, bandW, H);

    // Subtle vertical edges of delta corridor
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sxLeftDelta, 0);
    ctx.lineTo(sxLeftDelta, H);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
    ctx.beginPath();
    ctx.moveTo(sxRightDelta, 0);
    ctx.lineTo(sxRightDelta, H);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Special Level Atmosphere: Oscillating Gusts or Asymptote Beam
    if (p.level.hasOscillation) {
      this.drawOscillatingGusts(ctx, centerX, centerY, plotW, H, p.time, p.zoomFactor);
    }
    if (p.level.hasAsymptote) {
      this.drawAsymptoteField(ctx, centerX, H, p.time, p.alarmActive, p.surgeActive);
    }

    // 5. Target Line x = c
    ctx.save();
    ctx.strokeStyle = p.level.hasAsymptote
      ? p.surgeActive
        ? 'rgba(56, 189, 248, 0.85)'
        : 'rgba(244, 63, 94, 0.88)'
      : 'rgba(129, 140, 248, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(centerX, 64);
    ctx.lineTo(centerX, H - 40);
    ctx.stroke();
    ctx.setLineDash([]);

    // x = c pill label near top of target line
    const cLabel = `x = ${p.level.c}`;
    ctx.font = '700 12px "Space Mono", monospace';
    const cMetrics = ctx.measureText(cLabel);
    const pillW = cMetrics.width + 16;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = p.level.hasAsymptote && !p.surgeActive ? '#f43f5e' : '#818cf8';
    ctx.lineWidth = 1.2;
    this.roundRect(ctx, centerX - pillW / 2, 72, pillW, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cLabel, centerX, 83);
    ctx.restore();

    // 6. Predicted Limit Guide Line when Algebra 0/0 Tool is Solved
    if (p.algebraSolved && p.level.correctLimit !== 'DNE') {
      const L = Number(p.level.correctLimit);
      const syL = toSY(L);
      if (syL > 20 && syL < H - 20) {
        ctx.save();
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(0, syL);
        ctx.lineTo(plotW, syL);
        ctx.stroke();
        ctx.setLineDash([]);

        const lbl = `PREDICTED L = ${L}`;
        ctx.font = '700 11px "Space Mono", monospace';
        const lw = ctx.measureText(lbl).width + 14;
        ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
        ctx.strokeStyle = '#34d399';
        this.roundRect(ctx, 18, syL - 11, lw, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a7f3d0';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, 25, syL);
        ctx.restore();
      }
    }

    // 7. Bridge Function Curve y = f(x) + Structural Truss Underside
    this.drawFunctionBridge(ctx, p, plotW, H, fromSX, toSY);

    // 8. Discontinuity Markers (Open Holes & Solid Point at x = c)
    this.drawDiscontinuityMarkers(ctx, p.level, toSX, toSY, p.time);

    // 9. Glowing Left (Cyan) and Right (Amber) Approach Trails
    this.drawApproachTrail(ctx, p.leftTrail, toSX, toSY, '#22d3ee', 'rgba(34, 211, 238, 0.35)');
    this.drawApproachTrail(ctx, p.rightTrail, toSX, toSY, '#f59e0b', 'rgba(245, 158, 11, 0.35)');

    // 10. Twin Inspector Drones & Laser Scanlines
    const xL = p.level.c - p.delta;
    const xR = p.level.c + p.delta;
    const yL = p.level.evaluate(xL);
    const yR = p.level.evaluate(xR);

    this.drawDroneAndScanner(ctx, xL, yL, true, p, toSX, toSY, centerX, plotW, H);
    this.drawDroneAndScanner(ctx, xR, yR, false, p, toSX, toSY, centerX, plotW, H);

    // 11. Smooth Infinite-Zoom Epsilon-Delta Reticle Lens around (c, focusY)
    this.drawZoomLensReticle(ctx, centerX, centerY, p, yL, yR, toSY);

    ctx.restore();

    // 12. Asymptote Alarm Screen Edge Vignette
    if (p.alarmActive && !p.surgeActive) {
      const pulse = 0.22 + 0.16 * Math.sin(p.time * 10);
      const vGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        Math.min(plotW, H) * 0.25,
        centerX,
        centerY,
        Math.max(W, H) * 0.7
      );
      vGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
      vGrad.addColorStop(1, `rgba(244, 63, 94, ${pulse.toFixed(3)})`);
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, W, H);
    }
  }

  private drawGrid(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    xMin: number,
    xMax: number,
    yMin: number,
    yMax: number,
    toSX: (x: number) => number,
    toSY: (y: number) => number,
    pxPerX: number,
    pxPerY: number
  ): void {
    const xStep = niceStep(95 / pxPerX);
    const yStep = niceStep(85 / pxPerY);
    const xSub = xStep / 5;
    const ySub = yStep / 5;

    // Minor grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const xSubStart = Math.floor(xMin / xSub) * xSub;
    for (let x = xSubStart, n = 0; x <= xMax && n < 240; x += xSub, n++) {
      const sx = toSX(x);
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, H);
    }
    const ySubStart = Math.floor(yMin / ySub) * ySub;
    for (let y = ySubStart, n = 0; y <= yMax && n < 240; y += ySub, n++) {
      const sy = toSY(y);
      ctx.moveTo(0, sy);
      ctx.lineTo(W, sy);
    }
    ctx.stroke();

    // Major grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const xStart = Math.floor(xMin / xStep) * xStep;
    for (let x = xStart, n = 0; x <= xMax && n < 80; x += xStep, n++) {
      const sx = toSX(x);
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, H);
    }
    const yStart = Math.floor(yMin / yStep) * yStep;
    for (let y = yStart, n = 0; y <= yMax && n < 80; y += yStep, n++) {
      const sy = toSY(y);
      ctx.moveTo(0, sy);
      ctx.lineTo(W, sy);
    }
    ctx.stroke();

    // Main Axes (x = 0 and y = 0) if in view
    const sx0 = toSX(0);
    const sy0 = toSY(0);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.36)';
    ctx.lineWidth = 1.5;
    if (sx0 >= 0 && sx0 <= W) {
      ctx.beginPath();
      ctx.moveTo(sx0, 0);
      ctx.lineTo(sx0, H);
      ctx.stroke();
    }
    if (sy0 >= 0 && sy0 <= H) {
      ctx.beginPath();
      ctx.moveTo(0, sy0);
      ctx.lineTo(W, sy0);
      ctx.stroke();
    }

    // Crisp Axis Tick Labels
    ctx.font = '400 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';

    const xLabelY = Math.min(H - 14, Math.max(76, sy0 + 16));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = xStart, n = 0; x <= xMax && n < 60; x += xStep, n++) {
      const sx = toSX(x);
      if (sx < 38 || sx > W - 38) continue;
      ctx.fillText(formatCoord(x, xStep), sx, xLabelY);
    }

    const yLabelX = Math.max(12, Math.min(W - 60, sx0 > 46 && sx0 < W * 0.45 ? sx0 - 8 : 12));
    ctx.textAlign = yLabelX === 12 ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    for (let y = yStart, n = 0; y <= yMax && n < 60; y += yStep, n++) {
      const sy = toSY(y);
      if (sy < 72 || sy > H - 48) continue;
      ctx.fillText(formatCoord(y, yStep), yLabelX, sy);
    }
  }

  private drawOscillatingGusts(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    plotW: number,
    H: number,
    time: number,
    zoomFactor: number
  ): void {
    ctx.save();
    const intensity = Math.min(1, 0.35 + Math.log10(Math.max(1, zoomFactor)) * 0.16);
    for (let i = 0; i < 4; i++) {
      const phase = (time * 1.4 + i * 0.25) % 1;
      const radius = 26 + phase * Math.min(plotW, H) * 0.36;
      const alpha = (1 - phase) * 0.22 * intensity;
      ctx.strokeStyle = `rgba(192, 132, 252, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAsymptoteField(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    H: number,
    time: number,
    alarmActive: boolean,
    surgeActive: boolean
  ): void {
    ctx.save();
    const halfW = surgeActive ? 22 : alarmActive ? 34 : 18;
    const grad = ctx.createLinearGradient(centerX - halfW, 0, centerX + halfW, 0);
    if (surgeActive) {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.22)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else {
      const a = alarmActive ? 0.26 + 0.12 * Math.sin(time * 12) : 0.14;
      grad.addColorStop(0, 'rgba(244, 63, 94, 0)');
      grad.addColorStop(0.5, `rgba(244, 63, 94, ${a.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(centerX - halfW, 0, halfW * 2, H);

    // Rising/falling energy chevrons along the asymptote
    ctx.strokeStyle = surgeActive
      ? 'rgba(125, 211, 252, 0.55)'
      : 'rgba(251, 113, 133, 0.6)';
    ctx.lineWidth = 1.4;
    const spacing = 42;
    const offset = (time * (surgeActive ? 30 : 90)) % spacing;
    for (let y = 70 + offset; y < H - 40; y += spacing) {
      // Left side going down (-inf)
      ctx.beginPath();
      ctx.moveTo(centerX - 14, y - 5);
      ctx.lineTo(centerX - 9, y + 2);
      ctx.lineTo(centerX - 4, y - 5);
      ctx.stroke();
      // Right side going up (+inf)
      const uy = H - y + 40;
      ctx.beginPath();
      ctx.moveTo(centerX + 4, uy + 5);
      ctx.lineTo(centerX + 9, uy - 2);
      ctx.lineTo(centerX + 14, uy + 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawFunctionBridge(
    ctx: CanvasRenderingContext2D,
    p: RenderParams,
    plotW: number,
    H: number,
    fromSX: (sx: number) => number,
    toSY: (y: number) => number
  ): void {
    const level = p.level;
    const samples = level.hasOscillation ? Math.min(1800, Math.round(plotW * 2.2)) : Math.round(plotW * 1.15);
    const stepPx = (plotW + 40) / samples;

    // Collect continuous polyline segments
    const segments: Array<Array<{ sx: number; sy: number }>> = [];
    let current: Array<{ sx: number; sy: number }> = [];
    let prevY: number | null = null;
    let prevX: number | null = null;

    for (let i = 0; i <= samples; i++) {
      const sx = -20 + i * stepPx;
      const x = fromSX(sx);

      // Break cleanly across x = c for jump / asymptote / oscillation
      if (prevX !== null && prevX < level.c && x >= level.c && (level.correctType === 'jump' || level.hasAsymptote || level.hasOscillation)) {
        if (current.length > 1) segments.push(current);
        current = [];
        prevY = null;
      }

      const y = level.evaluate(x);
      const sy = toSY(y);

      const valid = Number.isFinite(y) && sy > -H * 1.5 && sy < H * 2.5;
      if (!valid) {
        if (current.length > 1) segments.push(current);
        current = [];
        prevY = null;
        prevX = x;
        continue;
      }

      // Break on sudden vertical jump (asymptote or jump discontinuity)
      if (prevY !== null && Math.abs(sy - prevY) > H * 0.75) {
        if (current.length > 1) segments.push(current);
        current = [];
      }

      current.push({ sx, sy });
      prevY = sy;
      prevX = x;
    }
    if (current.length > 1) segments.push(current);

    // Draw subtle bridge truss support deck underneath non-oscillating curves
    if (!level.hasOscillation) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 1;
      for (const seg of segments) {
        // Lower girder chord 14px beneath curve
        ctx.beginPath();
        for (let i = 0; i < seg.length; i += 2) {
          const pt = seg[i];
          if (i === 0) ctx.moveTo(pt.sx, pt.sy + 14);
          else ctx.lineTo(pt.sx, pt.sy + 14);
        }
        ctx.stroke();

        // Diagonal truss struts
        ctx.beginPath();
        for (let i = 0; i + 14 < seg.length; i += 14) {
          const a = seg[i];
          const b = seg[i + 7];
          const cPt = seg[i + 14];
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy + 14);
          ctx.lineTo(cPt.sx, cPt.sy);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Outer luminous blueprint glow of the bridge deck
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = level.hasOscillation
      ? 'rgba(192, 132, 252, 0.35)'
      : 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 7;
    for (const seg of segments) {
      ctx.beginPath();
      for (let i = 0; i < seg.length; i++) {
        if (i === 0) ctx.moveTo(seg[i].sx, seg[i].sy);
        else ctx.lineTo(seg[i].sx, seg[i].sy);
      }
      ctx.stroke();
    }

    // Core crisp bridge deck stroke
    ctx.strokeStyle = level.hasOscillation ? '#d8b4fe' : '#7dd3fc';
    ctx.lineWidth = 2.6;
    for (const seg of segments) {
      ctx.beginPath();
      for (let i = 0; i < seg.length; i++) {
        if (i === 0) ctx.moveTo(seg[i].sx, seg[i].sy);
        else ctx.lineTo(seg[i].sx, seg[i].sy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDiscontinuityMarkers(
    ctx: CanvasRenderingContext2D,
    level: BridgeLevel,
    toSX: (x: number) => number,
    toSY: (y: number) => number,
    time: number
  ): void {
    const sx = toSX(level.c);
    const pulse = 1 + 0.14 * Math.sin(time * 4);

    // Removable hole or left jump endpoint: hollow glowing ring
    if (typeof level.leftLimit === 'number') {
      const isHole = level.definedAtC === null || level.definedAtC !== level.leftLimit;
      if (isHole) {
        const sy = toSY(level.leftLimit);
        ctx.save();
        ctx.beginPath();
        ctx.arc(sx, sy, 8.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#091426';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();
        ctx.restore();
      }
    }

    // Right jump endpoint if open
    if (typeof level.rightLimit === 'number' && level.rightLimit !== level.leftLimit) {
      const isRightOpen = level.definedAtC === null || level.definedAtC !== level.rightLimit;
      if (isRightOpen) {
        const sy = toSY(level.rightLimit);
        ctx.save();
        ctx.beginPath();
        ctx.arc(sx, sy, 8.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#091426';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#f59e0b';
        ctx.stroke();
        ctx.restore();
      }
    }

    // Defined solid point f(c)
    if (level.definedAtC !== null) {
      const sy = toSY(level.definedAtC);
      ctx.save();
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#34d399';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ecfdf5';
      ctx.stroke();

      // Label f(c) clearly
      ctx.shadowBlur = 0;
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = '#a7f3d0';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`f(${level.c}) = ${level.definedAtC}`, sx + 14, sy);
      ctx.restore();
    }
  }

  private drawApproachTrail(
    ctx: CanvasRenderingContext2D,
    trail: Array<{ x: number; y: number }>,
    toSX: (x: number) => number,
    toSY: (y: number) => number,
    coreColor: string,
    glowColor: string
  ): void {
    if (trail.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      if (!Number.isFinite(a.y) || !Number.isFinite(b.y)) continue;
      const sx1 = toSX(a.x);
      const sy1 = toSY(a.y);
      const sx2 = toSX(b.x);
      const sy2 = toSY(b.y);
      if (Math.abs(sy2 - sy1) > 400) continue;

      const t = i / trail.length;
      ctx.strokeStyle = glowColor;
      ctx.globalAlpha = t * 0.7;
      ctx.lineWidth = 7 * t + 2;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      ctx.strokeStyle = coreColor;
      ctx.globalAlpha = t * 0.95;
      ctx.lineWidth = 2.6 * t + 0.8;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDroneAndScanner(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    isLeft: boolean,
    p: RenderParams,
    toSX: (x: number) => number,
    toSY: (y: number) => number,
    centerX: number,
    plotW: number,
    H: number
  ): void {
    if (!Number.isFinite(y)) return;
    const sx = toSX(x);
    const rawSY = toSY(y);
    const clampedSY = Math.max(74, Math.min(H - 64, rawSY));
    const isOffscreenY = rawSY < 74 || rawSY > H - 64;

    const accent = isLeft ? '#22d3ee' : '#f59e0b';
    const glow = isLeft ? 'rgba(34, 211, 238, 0.45)' : 'rgba(245, 158, 11, 0.45)';

    // Horizontal laser scanline projecting from drone toward x = c
    ctx.save();
    ctx.strokeStyle = glow;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sx, clampedSY);
    ctx.lineTo(centerX, clampedSY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Intersection marker on x = c target line
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(centerX, clampedSY, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Exact curve contact dot
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, clampedSY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accent;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Drone sprite hovering slightly above the contact point
    const hoverBob = Math.sin(p.time * 4.5 + (isLeft ? 0 : 1.7)) * 2.5;
    const droneOffsetX = isLeft ? -26 : 26;
    const droneX = Math.max(36, Math.min(plotW - 36, sx + droneOffsetX));
    const droneY = clampedSY - 24 + hoverBob;

    // Scanner beam cone from drone eye to curve point
    ctx.fillStyle = isLeft ? 'rgba(34, 211, 238, 0.18)' : 'rgba(245, 158, 11, 0.18)';
    ctx.beginPath();
    ctx.moveTo(droneX + (isLeft ? 14 : -14), droneY + 2);
    ctx.lineTo(sx - 6, clampedSY);
    ctx.lineTo(sx + 6, clampedSY);
    ctx.closePath();
    ctx.fill();

    // Draw raster drone sprite
    const img = isLeft ? this.leftDroneImg : this.rightDroneImg;
    if (this.dronesReady) {
      const drawW = 54;
      const drawH = 27;
      ctx.save();
      ctx.translate(droneX, droneY);
      if (p.surgeActive && p.level.hasAsymptote) {
        // Reciprocal surge stabilization halo
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } else {
      ctx.fillStyle = accent;
      ctx.fillRect(droneX - 16, droneY - 8, 32, 16);
    }

    // Floating compact readout tag near drone
    const tagText = isOffscreenY
      ? `${isLeft ? 'L' : 'R'}: ${y > 0 ? '+∞' : '−∞'} (${formatCoord(y, 1)})`
      : `${isLeft ? 'c⁻' : 'c⁺'} y=${formatCoord(y, 0.001)}`;
    ctx.font = '700 11px "Space Mono", monospace';
    const tw = ctx.measureText(tagText).width + 12;
    const tagX = isLeft ? Math.max(10, droneX - tw + 12) : Math.min(plotW - tw - 10, droneX - 12);
    const tagY = Math.max(66, droneY - 30);

    ctx.fillStyle = 'rgba(9, 20, 38, 0.88)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    this.roundRect(ctx, tagX, tagY, tw, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isLeft ? '#a5f3fc' : '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, tagX + 6, tagY + 10);

    ctx.restore();
  }

  private drawZoomLensReticle(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    p: RenderParams,
    yL: number,
    yR: number,
    toSY: (y: number) => number
  ): void {
    const converged =
      Number.isFinite(yL) &&
      Number.isFinite(yR) &&
      Math.abs(yL - yR) < 0.15 &&
      !p.level.hasOscillation;
    const focusY = converged ? toSY((yL + yR) * 0.5) : centerY;
    const clampedFocusY = Math.max(120, Math.min(this.height - 120, focusY));
    const radius = Math.min(110, 62 + Math.log10(Math.max(1, p.zoomFactor)) * 11);

    ctx.save();
    ctx.strokeStyle = converged
      ? 'rgba(52, 211, 153, 0.48)'
      : p.alarmActive && !p.surgeActive
        ? 'rgba(244, 63, 94, 0.52)'
        : 'rgba(56, 189, 248, 0.34)';
    ctx.lineWidth = 1.5;

    // Segmented optical lens arcs
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) + 0.25 + p.time * 0.18;
      const a1 = a0 + 0.85;
      ctx.beginPath();
      ctx.arc(centerX, clampedFocusY, radius, a0, a1);
      ctx.stroke();
    }

    // Subtle crosshair ticks on outer ring
    for (let i = 0; i < 4; i++) {
      const ang = i * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(ang) * (radius - 6), clampedFocusY + Math.sin(ang) * (radius - 6));
      ctx.lineTo(centerX + Math.cos(ang) * (radius + 6), clampedFocusY + Math.sin(ang) * (radius + 6));
      ctx.stroke();
    }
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
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
