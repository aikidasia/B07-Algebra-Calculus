import {
  BreachFx,
  Constraint,
  ConstraintColor,
  LineStyle,
  PlayPhase,
  PlottedConstraintState,
  Point,
  PrismWaveFx,
  ShatterShard,
  TestPointFx,
  ToolMode,
  VertexInfo,
} from './types';
import {
  computeFeasiblePolygon,
  computeHalfPlanePolygon,
  formatSlope,
  getLineEndpointsInBox,
  perpendicularSlack,
} from './math';

export interface GridViewport {
  originX: number;
  originY: number;
  size: number;
  cellPx: number;
  gridMax: number;
}

export interface RenderState {
  isTitle: boolean;
  time: number;
  gridMax: number;
  phase: PlayPhase;
  tool: ToolMode;
  lineStyle: LineStyle;
  constraints: PlottedConstraintState[];
  activeConstraintIndex: number;
  firstPoint: Point | null;
  hoverGrid: Point | null;
  hoverExact: Point | null;
  feasiblePoly: Point[];
  vertices: VertexInfo[];
  selectedVertex: Point | null;
  prismScanned: boolean;
  heatwaveActive: boolean;
  heatwaveFlash: number;
  shards: ShatterShard[];
  testPointFx: TestPointFx[];
  breachFx: BreachFx[];
  prismWaves: PrismWaveFx[];
  objX: number;
  objY: number;
  shakeTimer: number;
}

const COLOR_MAP: Record<
  ConstraintColor,
  { stroke: string; fill: string; glow: string; hatch: string }
> = {
  cyan: {
    stroke: '#22d3ee',
    fill: 'rgba(34, 211, 238, 0.14)',
    glow: 'rgba(34, 211, 238, 0.55)',
    hatch: 'rgba(34, 211, 238, 0.16)',
  },
  amber: {
    stroke: '#f59e0b',
    fill: 'rgba(245, 158, 11, 0.14)',
    glow: 'rgba(245, 158, 11, 0.55)',
    hatch: 'rgba(245, 158, 11, 0.16)',
  },
  teal: {
    stroke: '#2dd4bf',
    fill: 'rgba(45, 212, 191, 0.13)',
    glow: 'rgba(45, 212, 191, 0.5)',
    hatch: 'rgba(45, 212, 191, 0.15)',
  },
  orange: {
    stroke: '#fb923c',
    fill: 'rgba(251, 146, 60, 0.15)',
    glow: 'rgba(251, 146, 60, 0.6)',
    hatch: 'rgba(251, 146, 60, 0.18)',
  },
};

export class BlueprintRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 800;
  private height = 600;
  private dpr = 1;
  private bgImg: HTMLImageElement | null = null;
  private waterIcon: HTMLImageElement | null = null;
  private solarIcon: HTMLImageElement | null = null;
  public viewport: GridViewport = {
    originX: 80,
    originY: 520,
    size: 440,
    cellPx: 44,
    gridMax: 10,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.loadImages();
  }

  private loadImages(): void {
    const load = (src: string, assign: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => assign(img);
      img.src = src;
    };
    load('assets/bg_blueprint.png', (img) => (this.bgImg = img));
    load('assets/icon_water.png', (img) => (this.waterIcon = img));
    load('assets/icon_solar.png', (img) => (this.solarIcon = img));
  }

  public resize(cssW: number, cssH: number, gridMax: number): void {
    this.width = Math.max(240, cssW);
    this.height = Math.max(240, cssH);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.computeViewport(gridMax);
  }

  public computeViewport(gridMax: number): void {
    const compact = this.height < 460 || this.width < 460;
    const padLeft = compact ? 52 : 76;
    const padRight = compact ? 24 : 38;
    const padTop = compact ? 50 : 66;
    const padBottom = compact ? 46 : 64;
    const availW = Math.max(120, this.width - padLeft - padRight);
    const availH = Math.max(120, this.height - padTop - padBottom);
    const size = Math.floor(Math.min(availW, availH));
    const cellPx = size / gridMax;
    const originX = Math.floor(padLeft + (availW - size) / 2);
    const originY = Math.floor(padTop + (availH - size) / 2 + size);
    this.viewport = { originX, originY, size, cellPx, gridMax };
  }

  public gridToScreen(gx: number, gy: number): { sx: number; sy: number } {
    const { originX, originY, cellPx } = this.viewport;
    return {
      sx: originX + gx * cellPx,
      sy: originY - gy * cellPx,
    };
  }

  public screenToGridExact(sx: number, sy: number): Point {
    const { originX, originY, cellPx } = this.viewport;
    return {
      x: (sx - originX) / cellPx,
      y: (originY - sy) / cellPx,
    };
  }

  public screenToGridSnapped(sx: number, sy: number): Point | null {
    const exact = this.screenToGridExact(sx, sy);
    const { gridMax } = this.viewport;
    if (exact.x < -0.55 || exact.x > gridMax + 0.55 || exact.y < -0.55 || exact.y > gridMax + 0.55) {
      return null;
    }
    return {
      x: Math.max(0, Math.min(gridMax, Math.round(exact.x))),
      y: Math.max(0, Math.min(gridMax, Math.round(exact.y))),
    };
  }

  public render(state: RenderState): void {
    if (this.viewport.gridMax !== state.gridMax) {
      this.computeViewport(state.gridMax);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle screen shake on breach/shatter
    if (state.shakeTimer > 0) {
      const mag = Math.min(6, state.shakeTimer * 18);
      ctx.translate(
        Math.sin(state.time * 55) * mag,
        Math.cos(state.time * 47) * mag * 0.7,
      );
    }

    // 1. Deep navy blueprint background
    this.drawBackdrop(ctx, state);

    // 2. Coordinate grid & axes
    this.drawGrid(ctx, state);

    if (state.isTitle) {
      this.drawTitleDemo(ctx, state.time);
      ctx.restore();
      return;
    }

    // 3. Individual shaded half-planes (translucent amber & cyan)
    for (const item of state.constraints) {
      if (item.shaded) {
        this.drawHalfPlane(ctx, item.constraint, state.gridMax);
      }
    }

    // 4. Overlapping Feasible Region Fortress polygon
    const shadedCount = state.constraints.filter((c) => c.shaded).length;
    if (shadedCount >= 2 && state.feasiblePoly.length >= 3) {
      this.drawFeasibleRegion(ctx, state.feasiblePoly, state.time, state.prismScanned);
    }

    // 5. Locked boundary lines + cyan pulse waves
    for (const item of state.constraints) {
      if (item.linePlotted) {
        this.drawConstraintLine(ctx, item.constraint, state.gridMax, item.pulseTimer);
      }
    }

    // 6. Active Laser Straightedge preview
    if (state.phase === 'plot_line') {
      this.drawStraightedgePreview(ctx, state);
    }

    // 7. Test point hover indicator during shading
    if (state.phase === 'shade_halfplane' && state.hoverGrid) {
      this.drawShadeHoverReticle(ctx, state.hoverGrid, state.time);
    }

    // 8. Prism Lens waves & luminous corner vertices
    for (const wave of state.prismWaves) {
      this.drawPrismWave(ctx, wave);
    }
    if (state.prismScanned && state.vertices.length > 0) {
      this.drawVertices(ctx, state);
    }

    // 9. Thermal Caliper overlay
    if (state.tool === 'caliper' && state.hoverExact) {
      this.drawThermalCaliper(ctx, state);
    }

    // 10. Shatter shards, test point badges, breach shockwaves
    this.drawShatterShards(ctx, state.shards);
    this.drawTestPointFx(ctx, state.testPointFx);
    this.drawBreachFx(ctx, state.breachFx);

    // 11. Heatwave thermal rim glow
    if (state.heatwaveActive || state.heatwaveFlash > 0) {
      this.drawHeatwaveOverlay(ctx, state.time, state.heatwaveFlash);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.45,
      40,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78,
    );
    grad.addColorStop(0, '#0c2038');
    grad.addColorStop(1, '#050e1a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgImg) {
      ctx.save();
      ctx.globalAlpha = 0.26;
      const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
      const dw = this.bgImg.width * scale;
      const dh = this.bgImg.height * scale;
      ctx.drawImage(this.bgImg, (this.width - dw) / 2, (this.height - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Subtle moving horizontal blueprint scanline
    const scanY = ((state.time * 32) % (this.height + 120)) - 60;
    const scanGrad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
    scanGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    scanGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.045)');
    scanGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 30, this.width, 60);
  }

  private drawGrid(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const { originX, originY, size, cellPx, gridMax } = this.viewport;

    // Blueprint board plate
    ctx.save();
    ctx.fillStyle = 'rgba(7, 19, 34, 0.72)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(originX, originY - size, size, size);
    ctx.strokeRect(originX, originY - size, size, size);

    // Minor & major grid lines
    for (let i = 0; i <= gridMax; i++) {
      const x = originX + i * cellPx;
      const y = originY - i * cellPx;
      const isMajor = i % 2 === 0;

      ctx.beginPath();
      ctx.strokeStyle = isMajor ? 'rgba(56, 189, 248, 0.20)' : 'rgba(56, 189, 248, 0.09)';
      ctx.lineWidth = isMajor ? 1 : 0.75;
      ctx.moveTo(x, originY);
      ctx.lineTo(x, originY - size);
      ctx.moveTo(originX, y);
      ctx.lineTo(originX + size, y);
      ctx.stroke();
    }

    // Integer intersection micro-crosshairs
    ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
    for (let gx = 1; gx < gridMax; gx++) {
      for (let gy = 1; gy < gridMax; gy++) {
        const { sx, sy } = this.gridToScreen(gx, gy);
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
    }

    // Crisp Coordinate Axes (x >= 0, y >= 0)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(originX, originY - size - 8);
    ctx.lineTo(originX, originY);
    ctx.lineTo(originX + size + 8, originY);
    ctx.stroke();

    // Axis arrows
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(originX + size + 12, originY);
    ctx.lineTo(originX + size + 4, originY - 4.5);
    ctx.lineTo(originX + size + 4, originY + 4.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(originX, originY - size - 12);
    ctx.lineTo(originX - 4.5, originY - size - 4);
    ctx.lineTo(originX + 4.5, originY - size - 4);
    ctx.closePath();
    ctx.fill();

    // Numeric axis ticks
    const compact = size < 320;
    ctx.font = `${compact ? 10 : 12}px "Space Mono", monospace`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= gridMax; i++) {
      if (compact && i % 2 !== 0) continue;
      const x = originX + i * cellPx;
      ctx.fillText(String(i), x, originY + 6);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 1; i <= gridMax; i++) {
      if (compact && i % 2 !== 0) continue;
      const y = originY - i * cellPx;
      ctx.fillText(String(i), originX - 8, y);
    }

    // X-Axis Label (Emergency Water) with icon
    const xLabelY = originY + (compact ? 22 : 28);
    ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#22d3ee';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const xLabelText = 'X: EMERGENCY WATER (x ≥ 0)';
    ctx.fillText(xLabelText, originX + size * 0.5 + 10, xLabelY);
    if (this.waterIcon && !compact) {
      const tw = ctx.measureText(xLabelText).width;
      ctx.drawImage(this.waterIcon, originX + size * 0.5 - tw / 2 - 14, xLabelY - 11, 22, 22);
    }

    // Y-Axis Label (Solar Generators) rotated
    ctx.save();
    ctx.translate(originX - (compact ? 32 : 48), originY - size * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const yLabelText = 'Y: SOLAR GENERATORS (y ≥ 0)';
    ctx.fillText(yLabelText, 8, 0);
    if (this.solarIcon && !compact) {
      const tw = ctx.measureText(yLabelText).width;
      ctx.drawImage(this.solarIcon, -tw / 2 - 16, -11, 22, 22);
    }
    ctx.restore();

    // Hover coordinate pill on grid when playing
    if (!state.isTitle && state.hoverGrid) {
      const { sx, sy } = this.gridToScreen(state.hoverGrid.x, state.hoverGrid.y);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(sx, originY);
      ctx.lineTo(sx, sy);
      ctx.lineTo(originX, sy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  private drawTitleDemo(ctx: CanvasRenderingContext2D, time: number): void {
    // Live animated feasible region preview on the title blueprint
    const demoConstraints: Constraint[] = [
      { id: 'd1', label: '', formula: 'x + y ≤ 8', a: 1, b: 1, c: 8, op: '<=', strict: false, color: 'cyan', hint: '' },
      { id: 'd2', label: '', formula: '2x + y ≤ 12', a: 2, b: 1, c: 12, op: '<=', strict: false, color: 'amber', hint: '' },
      { id: 'd3', label: '', formula: 'y ≥ 1', a: 0, b: 1, c: 1, op: '>=', strict: false, color: 'teal', hint: '' },
    ];
    for (const c of demoConstraints) {
      this.drawHalfPlane(ctx, c, 10);
    }
    const poly = computeFeasiblePolygon(demoConstraints, 10);
    this.drawFeasibleRegion(ctx, poly, time, true);
    for (const c of demoConstraints) {
      this.drawConstraintLine(ctx, c, 10, 0);
    }

    // Luminous pulsing corner vertices
    for (const p of poly) {
      const { sx, sy } = this.gridToScreen(p.x, p.y);
      const pulse = 5 + Math.sin(time * 3 + p.x) * 2;
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawHalfPlane(ctx: CanvasRenderingContext2D, c: Constraint, gridMax: number): void {
    const poly = computeHalfPlanePolygon(c, gridMax);
    if (poly.length < 3) return;
    const palette = COLOR_MAP[c.color];

    ctx.save();
    ctx.beginPath();
    poly.forEach((p, idx) => {
      const { sx, sy } = this.gridToScreen(p.x, p.y);
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.fillStyle = palette.fill;
    ctx.fill();

    // Subtle diagonal blueprint hatching clipped to the half-plane
    ctx.clip();
    const { originX, originY, size } = this.viewport;
    ctx.strokeStyle = palette.hatch;
    ctx.lineWidth = 1;
    const step = 18;
    const dir = c.color === 'amber' || c.color === 'orange' ? -1 : 1;
    ctx.beginPath();
    for (let offset = -size; offset <= size * 2; offset += step) {
      if (dir === 1) {
        ctx.moveTo(originX + offset, originY);
        ctx.lineTo(originX + offset + size, originY - size);
      } else {
        ctx.moveTo(originX + offset, originY - size);
        ctx.lineTo(originX + offset + size, originY);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawFeasibleRegion(
    ctx: CanvasRenderingContext2D,
    poly: Point[],
    time: number,
    prismScanned: boolean,
  ): void {
    if (poly.length < 3) return;
    ctx.save();
    ctx.beginPath();
    poly.forEach((p, i) => {
      const { sx, sy } = this.gridToScreen(p.x, p.y);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();

    const pulseAlpha = 0.22 + 0.06 * Math.sin(time * 2.8);
    ctx.fillStyle = prismScanned
      ? `rgba(16, 185, 129, ${pulseAlpha + 0.06})`
      : `rgba(56, 189, 248, ${pulseAlpha})`;
    ctx.fill();

    ctx.lineWidth = prismScanned ? 3 : 2.2;
    ctx.strokeStyle = prismScanned ? '#34d399' : '#7dd3fc';
    ctx.shadowColor = prismScanned ? '#10b981' : '#38bdf8';
    ctx.shadowBlur = prismScanned ? 16 : 10;
    ctx.stroke();

    // Centroid label "FEASIBLE FORTRESS"
    let cx = 0;
    let cy = 0;
    for (const p of poly) {
      cx += p.x;
      cy += p.y;
    }
    cx /= poly.length;
    cy /= poly.length;
    const center = this.gridToScreen(cx, cy);
    ctx.shadowBlur = 0;
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = prismScanned ? 'rgba(167, 243, 208, 0.92)' : 'rgba(186, 230, 253, 0.85)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FEASIBLE ZONE', center.sx, center.sy);
    ctx.restore();
  }

  private drawConstraintLine(
    ctx: CanvasRenderingContext2D,
    c: Constraint,
    gridMax: number,
    pulseTimer: number,
  ): void {
    const ep = getLineEndpointsInBox(c, gridMax);
    if (!ep) return;
    const p1 = this.gridToScreen(ep[0].x, ep[0].y);
    const p2 = this.gridToScreen(ep[1].x, ep[1].y);
    const palette = COLOR_MAP[c.color];

    ctx.save();
    // Bright cyan pulse wave when newly validated
    if (pulseTimer > 0) {
      const t = Math.min(1, pulseTimer / 0.85);
      ctx.strokeStyle = `rgba(103, 232, 249, ${t * 0.85})`;
      ctx.lineWidth = 4 + (1 - t) * 18;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
    }

    // Core boundary line
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 2.8;
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 10;
    if (c.strict) {
      ctx.setLineDash([10, 7]);
    }
    ctx.beginPath();
    ctx.moveTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Formula tag positioned away from typical mid-line intersections
    const tPos = c.color === 'amber' || c.color === 'orange' ? 0.24 : 0.74;
    const mx = p1.sx + (p2.sx - p1.sx) * tPos;
    const my = p1.sy + (p2.sy - p1.sy) * tPos;
    ctx.shadowBlur = 0;
    ctx.font = '700 11px "Space Mono", monospace';
    const text = c.formula;
    const tw = ctx.measureText(text).width + 12;
    ctx.fillStyle = 'rgba(5, 14, 26, 0.88)';
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 1.2;
    this.roundRect(ctx, mx - tw / 2, my - 10, tw, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, mx, my);
    ctx.restore();
  }

  private drawStraightedgePreview(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const p1 = state.firstPoint;
    const hover = state.hoverGrid;

    // Draw anchor point 1
    if (p1) {
      const s1 = this.gridToScreen(p1.x, p1.y);
      ctx.save();
      ctx.fillStyle = '#22d3ee';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(s1.sx, s1.sy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw laser line preview to hover point
      if (hover && (hover.x !== p1.x || hover.y !== p1.y)) {
        const s2 = this.gridToScreen(hover.x, hover.y);
        // Extend line across the board for true straightedge feel
        const dx = hover.x - p1.x;
        const dy = hover.y - p1.y;
        const ext = this.extendLineToBox(p1, hover, state.gridMax);
        if (ext) {
          const e1 = this.gridToScreen(ext[0].x, ext[0].y);
          const e2 = this.gridToScreen(ext[1].x, ext[1].y);
          ctx.strokeStyle = state.lineStyle === 'dashed' ? '#fbbf24' : '#38bdf8';
          ctx.lineWidth = 2.6;
          if (state.lineStyle === 'dashed') ctx.setLineDash([10, 7]);
          ctx.beginPath();
          ctx.moveTo(e1.sx, e1.sy);
          ctx.lineTo(e2.sx, e2.sy);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Second snap ring
        ctx.fillStyle = state.lineStyle === 'dashed' ? '#fbbf24' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(s2.sx, s2.sy, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Live slope pill
        const slopeTxt = `m = ${formatSlope(dx, dy)}  (${hover.x},${hover.y})`;
        ctx.shadowBlur = 0;
        ctx.font = '700 11px "Space Mono", monospace';
        const tw = ctx.measureText(slopeTxt).width + 12;
        const bx = Math.min(this.width - tw - 8, Math.max(8, s2.sx + 12));
        const by = Math.max(8, s2.sy - 28);
        ctx.fillStyle = 'rgba(7, 19, 34, 0.92)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        this.roundRect(ctx, bx, by, tw, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(slopeTxt, bx + 6, by + 10);
      }
      ctx.restore();
    } else if (hover) {
      // Snap reticle for Point 1
      const s = this.gridToScreen(hover.x, hover.y);
      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(s.sx, s.sy, 8 + Math.sin(state.time * 6) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(s.sx, s.sy, 3, 0, Math.PI * 2);
      ctx.fill();

      const coord = `(${hover.x}, ${hover.y})`;
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(coord).width + 10;
      const bx = Math.min(this.width - tw - 8, Math.max(8, s.sx + 12));
      const by = Math.max(8, s.sy - 24);
      ctx.fillStyle = 'rgba(7, 19, 34, 0.9)';
      ctx.fillRect(bx, by, tw, 18);
      ctx.fillStyle = '#7dd3fc';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(coord, bx + 5, by + 9);
      ctx.restore();
    }
  }

  private drawShadeHoverReticle(ctx: CanvasRenderingContext2D, hover: Point, time: number): void {
    const s = this.gridToScreen(hover.x, hover.y);
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.sx, s.sy, 10 + Math.sin(time * 7) * 2, 0, Math.PI * 2);
    ctx.stroke();

    const lbl = `Test (${hover.x},${hover.y})`;
    ctx.font = '700 11px "Space Mono", monospace';
    const tw = ctx.measureText(lbl).width + 12;
    const bx = Math.min(this.width - tw - 8, Math.max(8, s.sx + 14));
    const by = Math.max(8, s.sy - 24);
    ctx.fillStyle = 'rgba(7, 19, 34, 0.92)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    this.roundRect(ctx, bx, by, tw, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, bx + 6, by + 10);
    ctx.restore();
  }

  private drawPrismWave(ctx: CanvasRenderingContext2D, wave: PrismWaveFx): void {
    const t = 1 - wave.timer / wave.maxTimer;
    const radius = t * this.viewport.size * 1.15;
    const alpha = Math.max(0, 1 - t);
    const c = this.gridToScreen(wave.cx, wave.cy);
    ctx.save();
    ctx.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.9})`;
    ctx.lineWidth = 3.5 * (1 - t * 0.6);
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(c.sx, c.sy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawVertices(ctx: CanvasRenderingContext2D, state: RenderState): void {
    for (const v of state.vertices) {
      const { sx, sy } = this.gridToScreen(v.x, v.y);
      const isSelected =
        state.selectedVertex !== null &&
        Math.hypot(state.selectedVertex.x - v.x, state.selectedVertex.y - v.y) < 0.05;

      ctx.save();
      const pulse = isSelected ? 10 + Math.sin(state.time * 8) * 2 : 7.5 + Math.sin(state.time * 4 + v.x) * 1.2;

      if (v.isOpen) {
        // Hollow ring for vertex on a strict/dashed boundary (not included!)
        ctx.strokeStyle = '#fbbf24';
        ctx.fillStyle = '#071321';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Luminous diamond vertex
        ctx.translate(sx, sy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = isSelected ? '#fde047' : v.tested ? '#34d399' : '#38bdf8';
        ctx.shadowColor = isSelected ? '#facc15' : '#22d3ee';
        ctx.shadowBlur = isSelected ? 20 : 12;
        const r = pulse * 0.85;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-r, -r, r * 2, r * 2);
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }

      // Vertex coordinate & impact tag
      ctx.shadowBlur = 0;
      ctx.font = '700 11px "Space Mono", monospace';
      const label = v.isOpen
        ? `(${v.x},${v.y}) OPEN`
        : v.tested
          ? `(${v.x},${v.y}) I=${v.impact}`
          : `(${v.x},${v.y})`;
      const tw = ctx.measureText(label).width + 10;
      const offsetY = sy < this.viewport.originY - this.viewport.size + 28 ? 16 : -26;
      const bx = Math.min(this.width - tw - 6, Math.max(6, sx - tw / 2));
      const by = sy + offsetY;

      ctx.fillStyle = isSelected ? 'rgba(250, 204, 21, 0.22)' : 'rgba(5, 14, 26, 0.9)';
      ctx.strokeStyle = v.isOpen ? '#fbbf24' : isSelected ? '#fde047' : v.tested ? '#34d399' : '#38bdf8';
      ctx.lineWidth = isSelected ? 1.8 : 1.1;
      this.roundRect(ctx, bx, by, tw, 19, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isSelected ? '#fef08a' : v.isOpen ? '#fde68a' : '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + tw / 2, by + 9.5);
      ctx.restore();
    }
  }

  private drawThermalCaliper(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const pt = state.hoverExact;
    if (!pt) return;
    if (pt.x < 0 || pt.x > state.gridMax || pt.y < 0 || pt.y > state.gridMax) return;
    const s = this.gridToScreen(pt.x, pt.y);

    ctx.save();
    // Caliper crosshairs
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(s.sx, s.sy, 14, 0, Math.PI * 2);
    ctx.moveTo(s.sx - 20, s.sy);
    ctx.lineTo(s.sx + 20, s.sy);
    ctx.moveTo(s.sx, s.sy - 20);
    ctx.lineTo(s.sx, s.sy + 20);
    ctx.stroke();

    // Find closest plotted constraint or active constraint
    const target =
      state.constraints[state.activeConstraintIndex]?.constraint ??
      state.constraints[0]?.constraint;
    if (target) {
      const slack = perpendicularSlack(target, pt.x, pt.y);
      const slope =
        Math.abs(target.b) < 1e-5
          ? '∞ (vertical)'
          : formatSlope(-target.b, target.a); // wait: a*x + b*y = c -> dy/dx = -a/b
      const realSlope =
        Math.abs(target.b) < 1e-5 ? 'undef' : formatSlope(target.b, -target.a);
      const lines = [
        `CALIPER (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
        `Slope m = ${realSlope}`,
        `Slack: ${slack >= 0 ? '+' : ''}${slack.toFixed(2)} u`,
      ];
      ctx.font = '700 11px "Space Mono", monospace';
      const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 14;
      const bx = Math.min(this.width - maxW - 10, Math.max(10, s.sx + 18));
      const by = Math.max(10, Math.min(this.height - 68, s.sy - 32));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, bx, by, maxW, 56, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      lines.forEach((l, i) => ctx.fillText(l, bx + 7, by + 6 + i * 16));
      void slope;
    }
    ctx.restore();
  }

  private drawShatterShards(ctx: CanvasRenderingContext2D, shards: ShatterShard[]): void {
    for (const sh of shards) {
      const alpha = Math.max(0, sh.life / sh.maxLife);
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.angle);
      ctx.strokeStyle = sh.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(-sh.len / 2, 0);
      ctx.lineTo(sh.len / 2, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawTestPointFx(ctx: CanvasRenderingContext2D, list: TestPointFx[]): void {
    for (const fx of list) {
      const alpha = Math.min(1, (fx.timer / fx.maxTimer) * 1.6);
      const { sx, sy } = this.gridToScreen(fx.x, fx.y);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fx.valid ? '#34d399' : '#fb7185';
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 12px "Space Mono", monospace';
      const tw = ctx.measureText(fx.text).width + 14;
      const bx = Math.min(this.width - tw - 8, Math.max(8, sx - tw / 2));
      const by = Math.max(12, sy - 34 - (1 - fx.timer / fx.maxTimer) * 14);
      ctx.fillStyle = 'rgba(5, 14, 26, 0.94)';
      ctx.strokeStyle = fx.valid ? '#34d399' : '#fb7185';
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, bx, by, tw, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fx.valid ? '#a7f3d0' : '#fecdd3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fx.text, bx + tw / 2, by + 12);
      ctx.restore();
    }
  }

  private drawBreachFx(ctx: CanvasRenderingContext2D, list: BreachFx[]): void {
    for (const fx of list) {
      const t = 1 - fx.timer / fx.maxTimer;
      const { sx, sy } = this.gridToScreen(fx.x, fx.y);
      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${1 - t})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 8 + t * 44, 0, Math.PI * 2);
      ctx.stroke();

      // X marker
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx - 7, sy - 7);
      ctx.lineTo(sx + 7, sy + 7);
      ctx.moveTo(sx + 7, sy - 7);
      ctx.lineTo(sx - 7, sy + 7);
      ctx.stroke();

      ctx.font = '700 11px "Chakra Petch", sans-serif';
      const txt = `BREACH: ${fx.label}`;
      const tw = ctx.measureText(txt).width + 14;
      const bx = Math.min(this.width - tw - 8, Math.max(8, sx - tw / 2));
      const by = Math.max(12, sy - 32);
      ctx.fillStyle = 'rgba(69, 10, 10, 0.92)';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, bx, by, tw, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fecdd3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, bx + tw / 2, by + 11);
      ctx.restore();
    }
  }

  private drawHeatwaveOverlay(ctx: CanvasRenderingContext2D, time: number, flash: number): void {
    const pulse = 0.12 + 0.06 * Math.sin(time * 5) + flash * 0.25;
    ctx.save();
    ctx.strokeStyle = `rgba(251, 146, 60, ${Math.min(0.85, pulse * 2.4)})`;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, this.width - 8, this.height - 8);
    ctx.restore();
  }

  private extendLineToBox(p1: Point, p2: Point, gridMax: number): [Point, Point] | null {
    const a = p1.y - p2.y;
    const b = p2.x - p1.x;
    const c = a * p1.x + b * p1.y;
    return getLineEndpointsInBox(
      { id: '', label: '', formula: '', a, b, c, op: '<=', strict: false, color: 'cyan', hint: '' },
      gridMax,
    );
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
