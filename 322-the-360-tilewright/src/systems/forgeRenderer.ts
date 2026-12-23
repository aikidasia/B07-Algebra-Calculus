import { TILE_DEFS } from '../data/polygons';
import type { TileTypeId } from '../types';

export interface ForgeVertex {
  index: number;
  x: number;
  y: number;
  isAnchor: boolean;
  isTarget: boolean;
  connected: boolean;
}

export class AngleForgeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private currentTile: TileTypeId = 'hexagon';
  private vertices: ForgeVertex[] = [];
  private connectedTargets = new Set<number>();
  private hoverVertexIdx: number | null = null;
  private completed = false;
  private pulseTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize Angle Forge 2D context');
    this.ctx = ctx;
    this.setPolygon('hexagon', false);
  }

  setPolygon(tileId: TileTypeId, alreadyForged: boolean): void {
    this.currentTile = tileId;
    this.connectedTargets.clear();
    this.hoverVertexIdx = null;
    this.completed = alreadyForged;

    const def = TILE_DEFS[tileId];
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const radius = Math.min(w, h) * 0.35;

    this.vertices = [];

    if (tileId === 'rhombus36') {
      // Irregular 36° / 144° rhombus centered neatly
      const halfAngle = (18 * Math.PI) / 180;
      const side = radius * 1.15;
      const dx = Math.cos(halfAngle) * side;
      const dy = Math.sin(halfAngle) * side;
      const rawPts = [
        { x: cx - dx, y: cy }, // 0: anchor (36° acute)
        { x: cx, y: cy - dy }, // 1: top (144° obtuse)
        { x: cx + dx, y: cy }, // 2: right (36° acute, target!)
        { x: cx, y: cy + dy }, // 3: bottom (144° obtuse)
      ];
      for (let i = 0; i < 4; i++) {
        const isTarget = i === 2;
        if (alreadyForged && isTarget) this.connectedTargets.add(i);
        this.vertices.push({
          index: i,
          x: rawPts[i].x,
          y: rawPts[i].y,
          isAnchor: i === 0,
          isTarget,
          connected: alreadyForged && isTarget,
        });
      }
      return;
    }

    const n = def.sides;
    // Place vertex 0 (anchor) at top-left/bottom-left for clear diagonal fan
    const startAngle = -Math.PI * 0.5 - Math.PI / n;
    for (let i = 0; i < n; i++) {
      const a = startAngle + (i * Math.PI * 2) / n;
      const isTarget = i >= 2 && i <= n - 2;
      if (alreadyForged && isTarget) {
        this.connectedTargets.add(i);
      }
      this.vertices.push({
        index: i,
        x: cx + Math.cos(a) * radius,
        y: cy + Math.sin(a) * radius,
        isAnchor: i === 0,
        isTarget,
        connected: alreadyForged && isTarget,
      });
    }

    if (n === 3) {
      this.completed = true;
    }
  }

  getTileId(): TileTypeId {
    return this.currentTile;
  }

  getRequiredDiagonals(): number {
    return Math.max(0, TILE_DEFS[this.currentTile].sides - 3);
  }

  getConnectedCount(): number {
    return this.connectedTargets.size;
  }

  getTrianglesFormed(): number {
    const req = this.getRequiredDiagonals();
    if (req === 0) return 1;
    // Each diagonal from vertex 0 splits the polygon into one more triangle (starts at 1)
    return 1 + this.connectedTargets.size;
  }

  isComplete(): boolean {
    return this.completed || this.connectedTargets.size >= this.getRequiredDiagonals();
  }

  resetDiagonals(): void {
    this.connectedTargets.clear();
    for (const v of this.vertices) v.connected = false;
    this.completed = TILE_DEFS[this.currentTile].sides === 3;
  }

  private toCanvasCoords(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  handlePointerMove(clientX: number, clientY: number): void {
    const pt = this.toCanvasCoords(clientX, clientY);
    this.hoverVertexIdx = null;
    for (const v of this.vertices) {
      if (!v.isTarget || v.connected) continue;
      if (Math.hypot(pt.x - v.x, pt.y - v.y) <= 26) {
        this.hoverVertexIdx = v.index;
        break;
      }
    }
  }

  /**
   * Attempts to draw a diagonal from the anchor vertex to a clicked target vertex.
   * Returns { added: boolean, justCompleted: boolean }.
   */
  handlePointerDown(clientX: number, clientY: number): { added: boolean; justCompleted: boolean } {
    const pt = this.toCanvasCoords(clientX, clientY);
    for (const v of this.vertices) {
      if (!v.isTarget || v.connected) continue;
      if (Math.hypot(pt.x - v.x, pt.y - v.y) <= 28) {
        v.connected = true;
        this.connectedTargets.add(v.index);
        const nowDone = this.connectedTargets.size >= this.getRequiredDiagonals();
        const justCompleted = nowDone && !this.completed;
        if (nowDone) this.completed = true;
        return { added: true, justCompleted };
      }
    }
    return { added: false, justCompleted: false };
  }

  render(dt: number): void {
    this.pulseTime += dt;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const def = TILE_DEFS[this.currentTile];

    ctx.clearRect(0, 0, w, h);

    // Subtle drafting compass rings
    const cx = w * 0.5;
    const cy = h * 0.52;
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (this.vertices.length < 3) return;
    const anchor = this.vertices[0];

    // Shade formed triangles when diagonals are connected (or for n=3)
    const sortedTargets = [1, ...Array.from(this.connectedTargets).sort((a, b) => a - b), this.vertices.length - 1];
    for (let i = 0; i < sortedTargets.length - 1; i++) {
      const vA = this.vertices[sortedTargets[i]];
      const vB = this.vertices[sortedTargets[i + 1]];
      const isCompleteTri = sortedTargets[i + 1] - sortedTargets[i] === 1;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(vA.x, vA.y);
      ctx.lineTo(vB.x, vB.y);
      ctx.closePath();
      ctx.fillStyle = isCompleteTri
        ? i % 2 === 0
          ? 'rgba(212, 175, 55, 0.22)'
          : 'rgba(63, 210, 214, 0.2)'
        : 'rgba(22, 50, 102, 0.38)';
      ctx.fill();

      if (isCompleteTri) {
        // Draw "180°" inside each completed triangle
        const tx = (anchor.x + vA.x + vB.x) / 3;
        const ty = (anchor.y + vA.y + vB.y) / 3;
        ctx.font = '700 13px Spectral, Georgia, serif';
        ctx.fillStyle = '#ffe58f';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('180°', tx, ty);
      }
      ctx.restore();
    }

    // Polygon outer border
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.vertices[0].x, this.vertices[0].y);
    for (let i = 1; i < this.vertices.length; i++) {
      ctx.lineTo(this.vertices[i].x, this.vertices[i].y);
    }
    ctx.closePath();
    ctx.strokeStyle = this.isComplete() ? '#ffe58f' : '#d4af37';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    // Exterior angle visual indicator at vertex 1 when complete (showing 360° / n)
    if (this.isComplete() && def.isRegular && this.vertices.length >= 3) {
      const v0 = this.vertices[0];
      const v1 = this.vertices[1];
      const v2 = this.vertices[2];
      const extDir = Math.atan2(v1.y - v0.y, v1.x - v0.x);
      const nextDir = Math.atan2(v2.y - v1.y, v2.x - v1.x);

      ctx.save();
      ctx.strokeStyle = 'rgba(63, 210, 214, 0.7)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(v1.x, v1.y);
      ctx.lineTo(v1.x + Math.cos(extDir) * 44, v1.y + Math.sin(extDir) * 44);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(v1.x, v1.y, 22, extDir, nextDir);
      ctx.strokeStyle = '#3fd2d6';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      const midExt = (extDir + nextDir) * 0.5;
      ctx.font = '700 11px Spectral, Georgia, serif';
      ctx.fillStyle = '#3fd2d6';
      ctx.textAlign = 'center';
      ctx.fillText(
        `ext ${def.exteriorAngle}°`,
        v1.x + Math.cos(midExt) * 42,
        v1.y + Math.sin(midExt) * 42
      );
      ctx.restore();
    }

    // Connected golden diagonals
    ctx.save();
    for (const targetIdx of this.connectedTargets) {
      const tv = this.vertices[targetIdx];
      ctx.strokeStyle = '#f5d061';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(tv.x, tv.y);
      ctx.stroke();
    }
    ctx.restore();

    // Hover preview diagonal
    if (this.hoverVertexIdx !== null) {
      const hv = this.vertices[this.hoverVertexIdx];
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 229, 143, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(hv.x, hv.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Vertices
    const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 4.5);
    for (const v of this.vertices) {
      ctx.save();
      if (v.isAnchor) {
        // Golden anchor vertex
        ctx.beginPath();
        ctx.arc(v.x, v.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#f5d061';
        ctx.fill();
        ctx.strokeStyle = '#fff6cc';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#0b1830';
        ctx.font = '700 11px Spectral, Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('A', v.x, v.y + 0.5);
      } else if (v.isTarget && !v.connected) {
        // Pulsing clickable target vertex
        const ringR = 13 + pulse * 4;
        ctx.beginPath();
        ctx.arc(v.x, v.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle =
          this.hoverVertexIdx === v.index
            ? '#ffe58f'
            : `rgba(63, 210, 214, ${(0.45 + pulse * 0.45).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(v.x, v.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = this.hoverVertexIdx === v.index ? '#f5d061' : '#3fd2d6';
        ctx.fill();
        ctx.strokeStyle = '#0b1830';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        // Regular / connected vertex
        ctx.beginPath();
        ctx.arc(v.x, v.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = v.connected ? '#f5d061' : '#d4af37';
        ctx.fill();
        ctx.strokeStyle = '#0b1830';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
