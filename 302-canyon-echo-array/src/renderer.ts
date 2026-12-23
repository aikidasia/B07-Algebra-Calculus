import type {
  FloatingCallout,
  GraphPuzzle,
  PlayerAim,
  PulsePacket,
  Puzzle,
  RadarRipple,
  SplitPuzzle,
  Vec2,
} from './types';
import { formatNum } from './puzzles';

export interface GridMetrics {
  width: number;
  height: number;
  originX: number;
  originY: number;
  cellPx: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export type DragTarget =
  | { kind: 'vertex' }
  | { kind: 'branch'; side: 'left' | 'right' }
  | { kind: 'split'; which: 'x1' | 'x2' }
  | null;

export class RadarRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public metrics: GridMetrics = {
    width: 800,
    height: 600,
    originX: 400,
    originY: 300,
    cellPx: 40,
    minX: -8,
    maxX: 8,
    minY: -6,
    maxY: 6,
  };

  private sweepAngle = 0;
  private pulseClock = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(220, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Ensure at least x in [-8, 8] (16 units) and y in [-6, 6] (12 units) fit comfortably
    const padX = Math.max(26, w * 0.055);
    const padY = Math.max(24, h * 0.065);
    const cellX = (w - padX * 2) / 16;
    const cellY = (h - padY * 2) / 12;
    const cellPx = Math.max(16, Math.min(cellX, cellY));

    const originX = w * 0.5;
    const originY = h * 0.5;

    const minX = -Math.ceil(originX / cellPx);
    const maxX = Math.ceil((w - originX) / cellPx);
    const minY = -Math.ceil((h - originY) / cellPx);
    const maxY = Math.ceil(originY / cellPx);

    this.metrics = { width: w, height: h, originX, originY, cellPx, minX, maxX, minY, maxY };
  }

  worldToScreen(wx: number, wy: number): Vec2 {
    return {
      x: this.metrics.originX + wx * this.metrics.cellPx,
      y: this.metrics.originY - wy * this.metrics.cellPx,
    };
  }

  screenToWorld(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.metrics.originX) / this.metrics.cellPx,
      y: (this.metrics.originY - sy) / this.metrics.cellPx,
    };
  }

  hitTestControl(sx: number, sy: number, puzzle: Puzzle, aim: PlayerAim): DragTarget {
    const hitR = 26;
    if (puzzle.mode === 'graph') {
      const v = this.worldToScreen(aim.h, aim.k);
      if (Math.hypot(sx - v.x, sy - v.y) <= hitR) {
        return { kind: 'vertex' };
      }
      // Branch handles at h ± 2
      const bxR = aim.h + 2;
      const byR = aim.a * 2 + aim.k;
      const sr = this.worldToScreen(bxR, byR);
      if (Math.hypot(sx - sr.x, sy - sr.y) <= hitR) {
        return { kind: 'branch', side: 'right' };
      }
      const bxL = aim.h - 2;
      const byL = aim.a * 2 + aim.k;
      const sl = this.worldToScreen(bxL, byL);
      if (Math.hypot(sx - sl.x, sy - sl.y) <= hitR) {
        return { kind: 'branch', side: 'left' };
      }
      return null;
    }

    // Split mode: two draggable reticles along y = c
    if (puzzle.hasSolution) {
      const p1 = this.worldToScreen(aim.x1, puzzle.c);
      const p2 = this.worldToScreen(aim.x2, puzzle.c);
      const d1 = Math.hypot(sx - p1.x, sy - p1.y);
      const d2 = Math.hypot(sx - p2.x, sy - p2.y);
      if (d1 <= hitR && d1 <= d2) return { kind: 'split', which: 'x1' };
      if (d2 <= hitR) return { kind: 'split', which: 'x2' };
    }
    return null;
  }

  step(dt: number): void {
    this.sweepAngle = (this.sweepAngle + dt * 0.42) % (Math.PI * 2);
    this.pulseClock += dt;
  }

  render(
    puzzle: Puzzle,
    aim: PlayerAim,
    ripples: RadarRipple[],
    pulses: PulsePacket[],
    callouts: FloatingCallout[],
    proximity: number,
    activeDrag: DragTarget,
    isTitleDemo: boolean
  ): void {
    const { ctx, metrics } = this;
    const { width, height, originX, originY, cellPx } = metrics;

    // 1. Dark-slate radar background gradient
    const bgGrad = ctx.createRadialGradient(
      originX,
      originY,
      cellPx * 0.5,
      originX,
      originY,
      Math.max(width, height) * 0.72
    );
    bgGrad.addColorStop(0, '#131d33');
    bgGrad.addColorStop(0.55, '#0f172a');
    bgGrad.addColorStop(1, '#070b14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle canyon wall silhouettes on left & right edges
    this.drawCanyonSilhouettes();

    // 3. Concentric radar range rings & subtle rotating sweep
    this.drawRadarBackdrop();

    // 4. Impossible Negative-Distance Zone (Split mode when c < 0)
    if (puzzle.mode === 'split' && !puzzle.hasSolution) {
      this.drawImpossibleZone();
    }

    // 5. Crisp coordinate grid & axes
    this.drawCoordinateGrid();

    // 6. Mode-specific puzzle targets & violet V-beam
    if (puzzle.mode === 'graph') {
      this.drawGraphMode(puzzle, aim, proximity, activeDrag, isTitleDemo);
    } else {
      this.drawSplitMode(puzzle, aim, proximity, activeDrag);
    }

    // 7. Active fired sonar pulse packets
    this.drawPulses(pulses);

    // 8. Expanding radar ping ripples
    this.drawRipples(ripples);

    // 9. Floating telemetry callouts
    this.drawCallouts(callouts);
  }

  private drawCanyonSilhouettes(): void {
    const { ctx, metrics } = this;
    const { width, height } = metrics;

    ctx.save();
    // Left canyon cliff wall
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width * 0.085, 0);
    ctx.lineTo(width * 0.06, height * 0.18);
    ctx.lineTo(width * 0.095, height * 0.36);
    ctx.lineTo(width * 0.055, height * 0.56);
    ctx.lineTo(width * 0.08, height * 0.78);
    ctx.lineTo(width * 0.045, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right canyon cliff wall
    ctx.beginPath();
    ctx.moveTo(width, 0);
    ctx.lineTo(width * 0.915, 0);
    ctx.lineTo(width * 0.94, height * 0.2);
    ctx.lineTo(width * 0.905, height * 0.42);
    ctx.lineTo(width * 0.945, height * 0.62);
    ctx.lineTo(width * 0.915, height * 0.82);
    ctx.lineTo(width * 0.955, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawRadarBackdrop(): void {
    const { ctx, metrics } = this;
    const { originX, originY, cellPx } = metrics;

    ctx.save();
    // Subtle concentric radar rings
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    for (const r of [2, 4, 6, 8]) {
      ctx.beginPath();
      ctx.arc(originX, originY, r * cellPx, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Soft rotating radar sweep wedge
    const sweepR = cellPx * 8.5;
    const grad = ctx.createRadialGradient(originX, originY, 0, originX, originY, sweepR);
    grad.addColorStop(0, 'rgba(168, 85, 247, 0.08)');
    grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.arc(originX, originY, sweepR, this.sweepAngle - 0.32, this.sweepAngle);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawImpossibleZone(): void {
    const { ctx, metrics } = this;
    const { width, height, originY } = metrics;

    ctx.save();
    const pulse = 0.09 + Math.sin(this.pulseClock * 3.5) * 0.03;
    ctx.fillStyle = `rgba(244, 63, 94, ${pulse.toFixed(3)})`;
    ctx.fillRect(0, originY, width, height - originY);

    // Subtle diagonal warning hatch
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -height; x < width + height; x += 26) {
      ctx.moveTo(x, originY);
      ctx.lineTo(x - (height - originY), height);
    }
    ctx.stroke();

    // Label in bottom-right of negative zone
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(251, 113, 133, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText('NEGATIVE-DISTANCE ZONE (y < 0)', width - 16, height - 14);
    ctx.restore();
  }

  private drawCoordinateGrid(): void {
    const { ctx, metrics } = this;
    const { width, height, originX, originY, cellPx, minX, maxX, minY, maxY } = metrics;

    ctx.save();
    // Minor grid lines (integer units)
    ctx.lineWidth = 1;
    for (let gx = minX; gx <= maxX; gx++) {
      if (gx === 0) continue;
      const sx = originX + gx * cellPx;
      ctx.strokeStyle = gx % 2 === 0 ? 'rgba(51, 65, 85, 0.62)' : 'rgba(30, 41, 59, 0.58)';
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
      ctx.stroke();
    }
    for (let gy = minY; gy <= maxY; gy++) {
      if (gy === 0) continue;
      const sy = originY - gy * cellPx;
      ctx.strokeStyle = gy % 2 === 0 ? 'rgba(51, 65, 85, 0.62)' : 'rgba(30, 41, 59, 0.58)';
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
      ctx.stroke();
    }

    // Main X & Y Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
    ctx.stroke();

    // Tick marks & numbers
    const showEvery = cellPx < 24 ? 2 : 1;
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let gx = -8; gx <= 8; gx++) {
      if (gx === 0 || gx % showEvery !== 0) continue;
      const sx = originX + gx * cellPx;
      if (sx < 14 || sx > width - 14) continue;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.beginPath();
      ctx.moveTo(sx, originY - 3);
      ctx.lineTo(sx, originY + 3);
      ctx.stroke();
      ctx.fillText(String(gx), sx, originY + 6);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let gy = -6; gy <= 6; gy++) {
      if (gy === 0 || gy % showEvery !== 0) continue;
      const sy = originY - gy * cellPx;
      if (sy < 14 || sy > height - 14) continue;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.beginPath();
      ctx.moveTo(originX - 3, sy);
      ctx.lineTo(originX + 3, sy);
      ctx.stroke();
      ctx.fillText(String(gy), originX - 7, sy);
    }

    // Axis badges
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('X', width - 10, originY - 6);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('Y', originX + 8, 8);
    ctx.restore();
  }

  private drawGraphMode(
    puzzle: GraphPuzzle,
    aim: PlayerAim,
    proximity: number,
    activeDrag: DragTarget,
    isTitleDemo: boolean
  ): void {
    const { ctx, metrics } = this;
    const t = Math.min(1, puzzle.repositionT);
    const ease = 1 - Math.pow(1 - t, 3);

    const sL = puzzle.prevSensorLeft
      ? {
          x: puzzle.prevSensorLeft.x + (puzzle.sensorLeft.x - puzzle.prevSensorLeft.x) * ease,
          y: puzzle.prevSensorLeft.y + (puzzle.sensorLeft.y - puzzle.prevSensorLeft.y) * ease,
        }
      : puzzle.sensorLeft;
    const sR = puzzle.prevSensorRight
      ? {
          x: puzzle.prevSensorRight.x + (puzzle.sensorRight.x - puzzle.prevSensorRight.x) * ease,
          y: puzzle.prevSensorRight.y + (puzzle.sensorRight.y - puzzle.prevSensorRight.y) * ease,
        }
      : puzzle.sensorRight;

    // 1. Target symmetry line x = targetH
    const ridgeScreen = this.worldToScreen(puzzle.targetH, puzzle.targetK);
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ridgeScreen.x, 0);
    ctx.lineTo(ridgeScreen.x, metrics.height);
    ctx.stroke();
    ctx.restore();

    // 2. Target Vertex Ridge Reflector diamond at (targetH, targetK)
    const vertexAligned =
      Math.abs(aim.h - puzzle.targetH) < 0.08 && Math.abs(aim.k - puzzle.targetK) < 0.08;
    this.drawRidgeAnchor(ridgeScreen.x, ridgeScreen.y, vertexAligned, puzzle.targetH, puzzle.targetK);

    // 3. Twin Target Sensors
    const yAtL = aim.a * Math.abs(puzzle.sensorLeft.x - aim.h) + aim.k;
    const yAtR = aim.a * Math.abs(puzzle.sensorRight.x - aim.h) + aim.k;
    const hitL = Math.abs(yAtL - puzzle.sensorLeft.y) < 0.08;
    const hitR = Math.abs(yAtR - puzzle.sensorRight.y) < 0.08;

    const pL = this.worldToScreen(sL.x, sL.y);
    const pR = this.worldToScreen(sR.x, sR.y);
    this.drawSensor(pL.x, pL.y, hitL, `(${formatNum(puzzle.sensorLeft.x)}, ${formatNum(puzzle.sensorLeft.y)})`);
    this.drawSensor(pR.x, pR.y, hitR, `(${formatNum(puzzle.sensorRight.x)}, ${formatNum(puzzle.sensorRight.y)})`);

    // 4. Player's glowing violet V-beam: y = a|x - h| + k
    this.drawVioletVBeam(aim.a, aim.h, aim.k, proximity, true);

    // 5. Interactive drag handles (skip during title demo)
    if (!isTitleDemo) {
      const vScreen = this.worldToScreen(aim.h, aim.k);
      this.drawDragHandle(
        vScreen.x,
        vScreen.y,
        activeDrag?.kind === 'vertex',
        vertexAligned ? '#38bdf8' : '#c084fc',
        'V'
      );

      const brR = this.worldToScreen(aim.h + 2, aim.a * 2 + aim.k);
      const brL = this.worldToScreen(aim.h - 2, aim.a * 2 + aim.k);
      this.drawSlopeHandle(brR.x, brR.y, activeDrag?.kind === 'branch' && activeDrag.side === 'right');
      this.drawSlopeHandle(brL.x, brL.y, activeDrag?.kind === 'branch' && activeDrag.side === 'left');
    }
  }

  private drawSplitMode(
    puzzle: SplitPuzzle,
    aim: PlayerAim,
    proximity: number,
    activeDrag: DragTarget
  ): void {
    const { ctx, metrics } = this;

    // 1. Reference V-curve: y = |ax + b| = a|x - vertexX|
    this.drawVioletVBeam(puzzle.a, puzzle.vertexX, 0, puzzle.hasSolution ? proximity : 0.25, false);

    // 2. Horizontal threshold line y = c
    const lineY = this.worldToScreen(0, puzzle.c).y;
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = puzzle.hasSolution ? 'rgba(34, 211, 238, 0.85)' : 'rgba(251, 113, 133, 0.92)';
    ctx.beginPath();
    ctx.moveTo(0, lineY);
    ctx.lineTo(metrics.width, lineY);
    ctx.stroke();
    ctx.restore();

    // Threshold label pill on left
    ctx.save();
    ctx.font = '700 12px "Space Mono", monospace';
    const tag = `y = ${formatNum(puzzle.c)}`;
    const tw = ctx.measureText(tag).width + 14;
    ctx.fillStyle = puzzle.hasSolution ? 'rgba(8, 51, 68, 0.88)' : 'rgba(76, 5, 25, 0.9)';
    ctx.strokeStyle = puzzle.hasSolution ? '#22d3ee' : '#fb7185';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(12, lineY - 12, tw, 24, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = puzzle.hasSolution ? '#67e8f9' : '#fda4af';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, 19, lineY);
    ctx.restore();

    // 3. Vertex emitter marker at (vertexX, 0)
    const vScreen = this.worldToScreen(puzzle.vertexX, 0);
    this.drawRidgeAnchor(vScreen.x, vScreen.y, true, puzzle.vertexX, 0);

    // 4. If solvable, draw target canyon wall sensors & player's two draggable branch reticles
    if (puzzle.hasSolution && puzzle.root1 !== null && puzzle.root2 !== null) {
      const t = Math.min(1, puzzle.repositionT);
      const ease = 1 - Math.pow(1 - t, 3);
      const r1 =
        puzzle.prevRoot1 != null ? puzzle.prevRoot1 + (puzzle.root1 - puzzle.prevRoot1) * ease : puzzle.root1;
      const r2 =
        puzzle.prevRoot2 != null ? puzzle.prevRoot2 + (puzzle.root2 - puzzle.prevRoot2) * ease : puzzle.root2;

      const s1 = this.worldToScreen(r1, puzzle.c);
      const s2 = this.worldToScreen(r2, puzzle.c);

      const hit1 = Math.abs(aim.x1 - puzzle.root1) < 0.08 || Math.abs(aim.x2 - puzzle.root1) < 0.08;
      const hit2 = Math.abs(aim.x1 - puzzle.root2) < 0.08 || Math.abs(aim.x2 - puzzle.root2) < 0.08;

      // Show twin sensors at the intersection points (without giving away the x-coordinate text!)
      this.drawSensor(s1.x, s1.y, hit1, 'SENSOR A');
      if (Math.abs(puzzle.root1 - puzzle.root2) > 0.01) {
        this.drawSensor(s2.x, s2.y, hit2, 'SENSOR B');
      }

      // Draw player's aimed sonar reflection rays from vertex to (aim.x1, c) and (aim.x2, c)
      const a1 = this.worldToScreen(aim.x1, puzzle.c);
      const a2 = this.worldToScreen(aim.x2, puzzle.c);
      this.drawAimRay(vScreen, a1, hit1);
      this.drawAimRay(vScreen, a2, hit2);

      // Draggable reticles
      this.drawDragHandle(
        a1.x,
        a1.y,
        activeDrag?.kind === 'split' && activeDrag.which === 'x1',
        '#c084fc',
        `x₁=${formatNum(aim.x1)}`
      );
      this.drawDragHandle(
        a2.x,
        a2.y,
        activeDrag?.kind === 'split' && activeDrag.which === 'x2',
        '#e879f9',
        `x₂=${formatNum(aim.x2)}`
      );
    }
  }

  private drawVioletVBeam(a: number, h: number, k: number, proximity: number, showStream: boolean): void {
    const { ctx, metrics } = this;
    const xMin = metrics.minX - 1;
    const xMax = metrics.maxX + 1;

    const pLeft = this.worldToScreen(xMin, a * Math.abs(xMin - h) + k);
    const pVert = this.worldToScreen(h, k);
    const pRight = this.worldToScreen(xMax, a * Math.abs(xMax - h) + k);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const glowBoost = 0.65 + proximity * 0.35;

    // Wide outer violet aura
    ctx.strokeStyle = `rgba(168, 85, 247, ${(0.22 * glowBoost).toFixed(3)})`;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pVert.x, pVert.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.stroke();

    // Mid neon violet beam
    ctx.strokeStyle = `rgba(192, 132, 252, ${(0.72 * glowBoost).toFixed(3)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pVert.x, pVert.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.stroke();

    // Bright white-violet core filament
    ctx.strokeStyle = '#f5f3ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pVert.x, pVert.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.stroke();

    // Streaming sonar pulse beads traveling outward from vertex along both branches
    if (showStream) {
      const numBeads = 4;
      for (let i = 0; i < numBeads; i++) {
        const frac = ((this.pulseClock * 0.65 + i / numBeads) % 1);
        const dist = frac * 9;
        for (const dir of [-1, 1]) {
          const wx = h + dir * dist;
          const wy = a * dist + k;
          const sp = this.worldToScreen(wx, wy);
          const alpha = (1 - frac) * 0.85;
          ctx.fillStyle = `rgba(233, 213, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  private drawAimRay(from: Vec2, to: Vec2, locked: boolean): void {
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = locked ? 'rgba(34, 211, 238, 0.85)' : 'rgba(216, 180, 254, 0.72)';
    ctx.lineWidth = locked ? 3.5 : 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  }

  private drawRidgeAnchor(x: number, y: number, aligned: boolean, wx: number, wy: number): void {
    const { ctx } = this;
    ctx.save();
    const pulse = 1 + Math.sin(this.pulseClock * 4) * 0.12;
    const size = 9 * pulse;

    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = aligned ? 'rgba(56, 189, 248, 0.35)' : 'rgba(168, 85, 247, 0.22)';
    ctx.strokeStyle = aligned ? '#38bdf8' : '#a855f7';
    ctx.lineWidth = 2;
    ctx.fillRect(-size, -size, size * 2, size * 2);
    ctx.strokeRect(-size, -size, size * 2, size * 2);
    ctx.restore();

    // Ridge label
    ctx.save();
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = aligned ? '#7dd3fc' : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`RIDGE (${formatNum(wx)},${formatNum(wy)})`, x, y + 15);
    ctx.restore();
  }

  private drawSensor(x: number, y: number, locked: boolean, label: string): void {
    const { ctx } = this;
    ctx.save();
    const r = 11;
    const pulse = Math.sin(this.pulseClock * 5) * 2;

    // Outer sonar ring
    ctx.strokeStyle = locked ? 'rgba(52, 211, 153, 0.85)' : 'rgba(34, 211, 238, 0.65)';
    ctx.lineWidth = locked ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r + 4 + pulse * 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // Core sensor node
    ctx.fillStyle = locked ? '#10b981' : '#0891b2';
    ctx.beginPath();
    ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ecfeff';
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Coordinate label badge
    ctx.font = '700 11px "Space Mono", monospace';
    const tw = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = locked ? 'rgba(52, 211, 153, 0.8)' : 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, y - 34, tw, 18, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = locked ? '#6ee7b7' : '#a5f3fc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y - 25);
    ctx.restore();
  }

  private drawDragHandle(x: number, y: number, active: boolean, color: string, tag: string): void {
    const { ctx } = this;
    ctx.save();
    const r = active ? 13 : 10;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = active ? 3 : 2.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fill();

    if (tag.length > 1) {
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(tag).width + 10;
      ctx.fillStyle = 'rgba(30, 27, 75, 0.9)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - tw / 2, y + 14, tw, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f3e8ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, x, y + 23);
    }
    ctx.restore();
  }

  private drawSlopeHandle(x: number, y: number, active: boolean): void {
    const { ctx } = this;
    ctx.save();
    const r = active ? 9 : 7;
    ctx.fillStyle = active ? '#e9d5ff' : '#a855f7';
    ctx.strokeStyle = '#faf5ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawPulses(pulses: PulsePacket[]): void {
    const { ctx } = this;
    ctx.save();
    for (const p of pulses) {
      const pairs = [
        [p.startLeft, p.endLeft],
        [p.startRight, p.endRight],
      ] as const;

      for (const [start, end] of pairs) {
        const s = this.worldToScreen(start.x, start.y);
        const e = this.worldToScreen(end.x, end.y);
        const px = s.x + (e.x - s.x) * p.t;
        const py = s.y + (e.y - s.y) * p.t;

        const color = p.hit ? '#67e8f9' : '#fbbf24';
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawRipples(ripples: RadarRipple[]): void {
    const { ctx } = this;
    ctx.save();
    for (const r of ripples) {
      const center = this.worldToScreen(r.x, r.y);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(center.x, center.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCallouts(callouts: FloatingCallout[]): void {
    const { ctx } = this;
    ctx.save();
    ctx.font = '700 15px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const c of callouts) {
      const sp = this.worldToScreen(c.x, c.y);
      const frac = 1 - c.life / c.maxLife;
      ctx.globalAlpha = Math.max(0, Math.min(1, c.life / (c.maxLife * 0.35)));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillText(c.text, sp.x + 1, sp.y - frac * 34 + 1);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, sp.x, sp.y - frac * 34);
    }
    ctx.restore();
  }
}
