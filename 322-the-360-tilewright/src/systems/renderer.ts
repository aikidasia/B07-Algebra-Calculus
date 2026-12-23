import { computeCentroid, computeTileVertices, TILE_DEFS } from '../data/polygons';
import type {
  MarbleTextureId,
  Particle,
  PlacedTile,
  Shockwave,
  TileTypeId,
  VertexHub,
} from '../types';

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
  targetX: number;
  targetY: number;
  targetZoom: number;
}

export interface HoverPreview {
  hubId: string;
  type: TileTypeId;
  cornerIndex: number;
  startAngleDeg: number;
  angleDeg: number;
  isGolden: boolean;
  projectedSum: number;
}

interface TextureSet {
  floor: HTMLImageElement | null;
  marble: Record<MarbleTextureId, HTMLImageElement | null>;
  patterns: {
    floor: CanvasPattern | null;
    marble: Record<MarbleTextureId, CanvasPattern | null>;
  };
}

export class MosaicRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private width = 1280;
  private height = 720;

  private textures: TextureSet = {
    floor: null,
    marble: { ivory: null, cobalt: null, turquoise: null, gold: null },
    patterns: {
      floor: null,
      marble: { ivory: null, cobalt: null, turquoise: null, gold: null },
    },
  };

  private dustMotes: Array<{ x: number; y: number; r: number; speed: number; phase: number }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;

    for (let i = 0; i < 42; i++) {
      this.dustMotes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 2.1,
        speed: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.resize();
    this.loadTextures();
  }

  private loadImage(src: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  private async loadTextures(): Promise<void> {
    const [floor, ivory, cobalt, turquoise, gold] = await Promise.all([
      this.loadImage('assets/textures/palace_floor.png'),
      this.loadImage('assets/textures/marble_ivory.png'),
      this.loadImage('assets/textures/marble_cobalt.png'),
      this.loadImage('assets/textures/marble_turquoise.png'),
      this.loadImage('assets/textures/marble_gold.png'),
    ]);

    this.textures.floor = floor;
    this.textures.marble = { ivory, cobalt, turquoise, gold };

    if (floor) this.textures.patterns.floor = this.ctx.createPattern(floor, 'repeat');
    if (ivory) this.textures.patterns.marble.ivory = this.ctx.createPattern(ivory, 'repeat');
    if (cobalt) this.textures.patterns.marble.cobalt = this.ctx.createPattern(cobalt, 'repeat');
    if (turquoise) this.textures.patterns.marble.turquoise = this.ctx.createPattern(turquoise, 'repeat');
    if (gold) this.textures.patterns.marble.gold = this.ctx.createPattern(gold, 'repeat');
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  getSize(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }

  screenToWorld(sx: number, sy: number, cam: CameraState): { x: number; y: number } {
    const cx = this.width * 0.5;
    const cy = this.height * 0.42;
    return {
      x: (sx - cx) / cam.zoom + cam.x,
      y: (sy - cy) / cam.zoom + cam.y,
    };
  }

  worldToScreen(wx: number, wy: number, cam: CameraState): { x: number; y: number } {
    const cx = this.width * 0.5;
    const cy = this.height * 0.42;
    return {
      x: (wx - cam.x) * cam.zoom + cx,
      y: (wy - cam.y) * cam.zoom + cy,
    };
  }

  render(
    time: number,
    cam: CameraState,
    hubs: VertexHub[],
    activeHubId: string | null,
    hoverPreview: HoverPreview | null,
    particles: Particle[],
    shockwaves: Shockwave[],
    isTitleBackdrop: boolean
  ): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Deep Cobalt Palace Floor Backdrop
    ctx.fillStyle = '#0b1a36';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.42;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    this.drawFloorPattern(ctx, cam, w, h);
    this.drawArchitecturalGuides(ctx, hubs, time);

    if (isTitleBackdrop) {
      this.drawTitleShowcaseMosaic(ctx, time);
    } else {
      // Draw placed tiles for each hub
      for (const hub of hubs) {
        this.drawHubFloorMedallion(ctx, hub, hub.id === activeHubId, time);
      }

      for (const hub of hubs) {
        for (const tile of hub.tiles) {
          this.drawPlacedTile(ctx, hub, tile, time);
        }
      }

      // Draw hover ghost preview
      if (hoverPreview) {
        const hub = hubs.find((item) => item.id === hoverPreview.hubId);
        if (hub) {
          this.drawHoverPreview(ctx, hub, hoverPreview, time);
        }
      }

      // Draw 360° angular rings, cracks, overlaps, and hub center crests
      for (const hub of hubs) {
        this.drawHubValidationOverlay(ctx, hub, hub.id === activeHubId, time);
      }
    }

    // Shockwaves & Particles in world space
    this.drawShockwaves(ctx, shockwaves);
    this.drawParticles(ctx, particles);

    ctx.restore();

    // Soft vignette & floating golden dust motes in screen space
    this.drawScreenAtmosphere(ctx, w, h, time);

    ctx.restore();
  }

  private drawFloorPattern(
    ctx: CanvasRenderingContext2D,
    cam: CameraState,
    w: number,
    h: number
  ): void {
    const halfW = (w / cam.zoom) * 0.7 + 400;
    const halfH = (h / cam.zoom) * 0.7 + 400;
    const left = cam.x - halfW;
    const top = cam.y - halfH;

    if (this.textures.patterns.floor) {
      ctx.save();
      ctx.scale(0.5, 0.5);
      ctx.fillStyle = this.textures.patterns.floor;
      ctx.globalAlpha = 0.52;
      ctx.fillRect(left * 2, top * 2, halfW * 4, halfH * 4);
      ctx.restore();
    }

    // Subtle radial palace spotlight over courtyard center
    const grad = ctx.createRadialGradient(0, 0, 40, 0, 0, 680);
    grad.addColorStop(0, 'rgba(38, 82, 158, 0.24)');
    grad.addColorStop(0.55, 'rgba(15, 35, 71, 0.08)');
    grad.addColorStop(1, 'rgba(5, 12, 26, 0.52)');
    ctx.fillStyle = grad;
    ctx.fillRect(left, top, halfW * 2, halfH * 2);
  }

  private drawArchitecturalGuides(
    ctx: CanvasRenderingContext2D,
    hubs: VertexHub[],
    time: number
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
    ctx.lineWidth = 1.2;

    // Connecting golden architectural lines between hubs
    if (hubs.length > 1) {
      ctx.beginPath();
      for (let i = 0; i < hubs.length; i++) {
        for (let j = i + 1; j < hubs.length; j++) {
          ctx.moveTo(hubs[i].x, hubs[i].y);
          ctx.lineTo(hubs[j].x, hubs[j].y);
        }
      }
      ctx.setLineDash([6, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Outer courtyard ornamental ring
    const pulse = 0.12 + 0.04 * Math.sin(time * 1.1);
    ctx.strokeStyle = `rgba(212, 175, 55, ${pulse.toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 380, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 392, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  private drawHubFloorMedallion(
    ctx: CanvasRenderingContext2D,
    hub: VertexHub,
    isActive: boolean,
    time: number
  ): void {
    ctx.save();
    ctx.translate(hub.x, hub.y);

    // Subtle recessed floor compass beneath the hub
    const r = 112;
    ctx.strokeStyle = isActive
      ? 'rgba(245, 208, 97, 0.32)'
      : 'rgba(212, 175, 55, 0.18)';
    ctx.lineWidth = isActive ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // 12 compass tick marks (every 30°)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const inner = i % 3 === 0 ? r - 10 : r - 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }

    // Soft glow when active
    if (isActive && hub.status !== 'locked') {
      const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 68);
      const a = 0.16 + 0.06 * Math.sin(time * 3);
      g.addColorStop(0, `rgba(245, 208, 97, ${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(245, 208, 97, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawPlacedTile(
    ctx: CanvasRenderingContext2D,
    hub: VertexHub,
    tile: PlacedTile,
    time: number,
    showLabel: boolean = true
  ): void {
    const def = TILE_DEFS[tile.type];
    const pts = computeTileVertices(hub.x, hub.y, tile.type, tile.startAngleDeg, tile.cornerIndex);

    // Subtle pop-in scale around hub vertex
    const age = Math.max(0, time - tile.placedAt);
    const settle = age < 0.22 ? 0.88 + 0.12 * (1 - Math.pow(1 - age / 0.22, 3)) : 1;

    ctx.save();
    if (settle < 1) {
      ctx.translate(hub.x, hub.y);
      ctx.scale(settle, settle);
      ctx.translate(-hub.x, -hub.y);
    }

    // Polygon path
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();

    // Drop shadow for raised marble inlay feel
    ctx.save();
    ctx.shadowColor = 'rgba(4, 10, 24, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    // Texture fill
    const texKey: MarbleTextureId = tile.isGolden ? 'gold' : def.texture;
    const pattern = this.textures.patterns.marble[texKey];
    if (pattern) {
      ctx.save();
      ctx.clip();
      ctx.scale(0.32, 0.32);
      ctx.fillStyle = pattern;
      ctx.fillRect(-4000, -4000, 8000, 8000);
      ctx.restore();
    } else {
      ctx.fillStyle = tile.isGolden ? '#e5bf4b' : def.accentColor;
      ctx.fill();
    }
    ctx.restore();

    // Subtle color wash for readability and cohesion
    ctx.save();
    ctx.clip();
    if (tile.isGolden) {
      const shimmer = 0.14 + 0.08 * Math.sin(time * 2.8 + tile.startAngleDeg * 0.05);
      ctx.fillStyle = `rgba(245, 208, 97, ${shimmer.toFixed(3)})`;
      ctx.fill();
    } else if (def.texture === 'cobalt') {
      ctx.fillStyle = 'rgba(18, 44, 96, 0.22)';
      ctx.fill();
    } else if (def.texture === 'turquoise') {
      ctx.fillStyle = 'rgba(20, 118, 134, 0.18)';
      ctx.fill();
    }

    // Inner filigree inset border
    const centroid = computeCentroid(pts);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const ix = centroid.x + (pts[i].x - centroid.x) * 0.82;
      const iy = centroid.y + (pts[i].y - centroid.y) * 0.82;
      if (i === 0) ctx.moveTo(ix, iy);
      else ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.strokeStyle = tile.isGolden
      ? 'rgba(255, 244, 190, 0.72)'
      : 'rgba(212, 175, 55, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Interior angle arc wedge at the hub vertex
    const startRad = (tile.startAngleDeg * Math.PI) / 180;
    const endRad = ((tile.startAngleDeg + tile.angleDeg) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(hub.x, hub.y);
    ctx.arc(hub.x, hub.y, 32, startRad, endRad);
    ctx.closePath();
    ctx.fillStyle = tile.isGolden
      ? 'rgba(245, 208, 97, 0.34)'
      : 'rgba(212, 175, 55, 0.24)';
    ctx.fill();
    ctx.strokeStyle = tile.isGolden ? '#fff2b2' : '#f5d061';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, 32, startRad, endRad);
    ctx.stroke();
    ctx.restore();

    // Burnished gold mortar outer border
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
    ctx.strokeStyle = tile.isGolden ? '#ffe994' : '#d4af37';
    ctx.lineWidth = tile.isGolden ? 2.6 : 2.0;
    ctx.stroke();

    // Crisp degree label inside tile near centroid
    if (showLabel) {
      const midRad = ((tile.startAngleDeg + tile.angleDeg * 0.5) * Math.PI) / 180;
      const labelDist = tile.angleDeg <= 45 ? 54 : 44;
      const lx = hub.x + Math.cos(midRad) * labelDist;
      const ly = hub.y + Math.sin(midRad) * labelDist;

      ctx.save();
      ctx.font = '700 13px Spectral, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const text = tile.isGolden ? `${tile.angleDeg}° ✦` : `${tile.angleDeg}°`;
      const metrics = ctx.measureText(text);
      const padW = metrics.width + 10;
      ctx.fillStyle = 'rgba(11, 24, 48, 0.78)';
      this.roundRect(ctx, lx - padW / 2, ly - 10, padW, 20, 6);
      ctx.fill();
      ctx.fillStyle = tile.isGolden ? '#ffe58f' : '#f7f3e8';
      ctx.fillText(text, lx, ly + 0.5);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawHoverPreview(
    ctx: CanvasRenderingContext2D,
    hub: VertexHub,
    preview: HoverPreview,
    time: number
  ): void {
    const pts = computeTileVertices(
      hub.x,
      hub.y,
      preview.type,
      preview.startAngleDeg,
      preview.cornerIndex
    );

    const willLock = Math.abs(preview.projectedSum - 360) < 0.01;
    const willOverlap = preview.projectedSum > 360.01;
    const pulse = 0.45 + 0.2 * Math.sin(time * 5);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();

    if (willLock) {
      ctx.fillStyle = `rgba(245, 208, 97, ${(0.28 + pulse * 0.15).toFixed(3)})`;
      ctx.strokeStyle = '#ffe58f';
    } else if (willOverlap) {
      ctx.fillStyle = `rgba(255, 92, 108, ${(0.22 + pulse * 0.12).toFixed(3)})`;
      ctx.strokeStyle = '#ff6b7a';
    } else {
      ctx.fillStyle = preview.isGolden
        ? 'rgba(245, 208, 97, 0.24)'
        : 'rgba(63, 210, 214, 0.22)';
      ctx.strokeStyle = preview.isGolden ? '#f5d061' : '#5ce1e6';
    }

    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Preview label
    const c = computeCentroid(pts);
    ctx.font = '700 13px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const msg = willLock
      ? `+${preview.angleDeg}° → 360° ✓`
      : willOverlap
        ? `+${preview.angleDeg}° → ${preview.projectedSum}°!`
        : `+${preview.angleDeg}° (${360 - preview.projectedSum}° left)`;
    const tw = ctx.measureText(msg).width + 14;
    ctx.fillStyle = 'rgba(10, 22, 46, 0.9)';
    this.roundRect(ctx, c.x - tw / 2, c.y - 11, tw, 22, 6);
    ctx.fill();
    ctx.strokeStyle = willLock ? '#f5d061' : willOverlap ? '#ff5c6c' : '#3fd2d6';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = willLock ? '#ffe58f' : willOverlap ? '#ff8e99' : '#f7f3e8';
    ctx.fillText(msg, c.x, c.y + 0.5);

    ctx.restore();
  }

  private drawHubValidationOverlay(
    ctx: CanvasRenderingContext2D,
    hub: VertexHub,
    isActive: boolean,
    time: number
  ): void {
    ctx.save();

    // Subtle tremble on overlap warning
    const warnAge = time - hub.warnAt;
    let shakeX = 0;
    if (hub.status === 'overlap' && warnAge >= 0 && warnAge < 0.35) {
      shakeX = Math.sin(warnAge * 55) * 4 * (1 - warnAge / 0.35);
    }

    ctx.translate(hub.x + shakeX, hub.y);

    // If gap (<360 and >0), draw glowing amber/cyan crack wedge
    if (hub.status === 'gap' && hub.tiles.length > 0) {
      const last = hub.tiles[hub.tiles.length - 1];
      const gapStartDeg = last.startAngleDeg + last.angleDeg;
      const gapDeg = 360 - hub.sumDeg;
      const a0 = (gapStartDeg * Math.PI) / 180;
      const a1 = ((gapStartDeg + gapDeg) * Math.PI) / 180;
      const mid = (a0 + a1) * 0.5;
      const pulse = 0.55 + 0.35 * Math.sin(time * 4.2);

      const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 86);
      grad.addColorStop(0, `rgba(255, 190, 85, ${(0.55 * pulse).toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(63, 210, 214, ${(0.28 * pulse).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(63, 210, 214, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 86, a0, a1);
      ctx.closePath();
      ctx.fill();

      // Glowing crack ray down the center of the gap
      ctx.strokeStyle = `rgba(255, 208, 110, ${(0.75 * pulse).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(mid) * 16, Math.sin(mid) * 16);
      ctx.lineTo(Math.cos(mid) * 76, Math.sin(mid) * 76);
      ctx.stroke();

      // Gap arc border
      ctx.strokeStyle = '#ffbe55';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 44, a0, a1);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // If overlap (>360), draw glowing crimson warning arc
    if (hub.status === 'overlap') {
      const overDeg = hub.sumDeg - 360;
      const base = (hub.baseAngleDeg * Math.PI) / 180;
      const end = ((hub.baseAngleDeg + Math.min(360, overDeg)) * Math.PI) / 180;
      const pulse = 0.6 + 0.35 * Math.sin(time * 7);

      ctx.fillStyle = `rgba(255, 72, 92, ${(0.42 * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 74, base, end);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ff5c6c';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 46, base, end);
      ctx.stroke();
    }

    // Hub center golden medallion
    const hubRadius = hub.status === 'locked' ? 18 : 15;
    if (hub.status === 'locked') {
      // Radiant golden aura
      const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 42);
      glow.addColorStop(0, 'rgba(255, 232, 138, 0.85)');
      glow.addColorStop(0.5, 'rgba(212, 175, 55, 0.32)');
      glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
    ctx.fillStyle =
      hub.status === 'locked'
        ? '#f5d061'
        : hub.status === 'overlap'
          ? '#8c1d2c'
          : '#10244a';
    ctx.fill();
    ctx.lineWidth = isActive || hub.status === 'locked' ? 2.6 : 1.8;
    ctx.strokeStyle =
      hub.status === 'overlap'
        ? '#ff5c6c'
        : hub.status === 'locked'
          ? '#fff6cc'
          : '#f5d061';
    ctx.stroke();

    // Inner star or checkmark icon
    ctx.fillStyle = hub.status === 'locked' ? '#0b1830' : '#f5d061';
    ctx.font = '700 13px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hub.status === 'locked' ? '✓' : '✦', 0, 0.5);

    // Status pill cleanly positioned below the hub
    const pillY = 128;
    let statusText = `${hub.label} · 0° / 360°`;
    let borderColor = 'rgba(212, 175, 55, 0.65)';
    let textColor = '#f7f3e8';

    if (hub.status === 'locked') {
      const hasGold = hub.tiles.some((t) => t.isGolden);
      statusText = hasGold ? `360° SEALED · 2× GOLD` : `360° SEALED ✓`;
      borderColor = '#ffe58f';
      textColor = '#ffe58f';
    } else if (hub.status === 'gap') {
      const rem = Math.round((360 - hub.sumDeg) * 10) / 10;
      statusText = `${Math.round(hub.sumDeg)}° / 360° · ${rem}° gap`;
      borderColor = '#ffbe55';
      textColor = '#ffd27d';
    } else if (hub.status === 'overlap') {
      const over = Math.round((hub.sumDeg - 360) * 10) / 10;
      statusText = `${Math.round(hub.sumDeg)}° / 360° · ${over}° overlap!`;
      borderColor = '#ff5c6c';
      textColor = '#ff949f';
    }

    ctx.font = '700 13px Spectral, Georgia, serif';
    const pillW = Math.max(128, ctx.measureText(statusText).width + 20);
    ctx.fillStyle = 'rgba(10, 22, 46, 0.9)';
    this.roundRect(ctx, -pillW / 2, pillY - 13, pillW, 26, 8);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.fillText(statusText, 0, pillY + 0.5);

    // Optional subtle hint line below pill when empty or incomplete
    if (hub.hint && hub.status !== 'locked') {
      ctx.font = '400 12px Spectral, Georgia, serif';
      ctx.fillStyle = 'rgba(214, 206, 184, 0.85)';
      ctx.fillText(hub.hint, 0, pillY + 23);
    }

    ctx.restore();
  }

  private drawTitleShowcaseMosaic(ctx: CanvasRenderingContext2D, time: number): void {
    // Live slowly rotating Archimedean 4.6.12 + 3.6.3.6 palace mosaic behind the title card
    ctx.save();
    ctx.rotate(time * 0.045);

    const showcaseHub: VertexHub = {
      id: 'showcase',
      label: '',
      x: 0,
      y: 0,
      baseAngleDeg: 0,
      tiles: [],
      sumDeg: 360,
      status: 'locked',
      scored: true,
      lockedAt: 0,
      warnAt: -10,
    };

    const ringSpecs: Array<{ type: TileTypeId; angle: number; isGold: boolean }> = [
      { type: 'hexagon', angle: 120, isGold: false },
      { type: 'square', angle: 90, isGold: true },
      { type: 'triangle', angle: 60, isGold: false },
      { type: 'square', angle: 90, isGold: false },
    ];

    let curAngle = 0;
    for (let i = 0; i < ringSpecs.length; i++) {
      const s = ringSpecs[i];
      const tile: PlacedTile = {
        id: `show_${i}`,
        type: s.type,
        cornerIndex: 0,
        startAngleDeg: curAngle,
        angleDeg: s.angle,
        isGolden: s.isGold,
        placedAt: -10,
      };
      this.drawPlacedTile(ctx, showcaseHub, tile, time, false);
      curAngle += s.angle;
    }

    // Surrounding satellite rosettes
    const satellites = [
      { x: -240, y: -120 },
      { x: 240, y: -120 },
      { x: -240, y: 140 },
      { x: 240, y: 140 },
    ];
    for (let sIdx = 0; sIdx < satellites.length; sIdx++) {
      const sat = satellites[sIdx];
      const satHub: VertexHub = { ...showcaseHub, x: sat.x, y: sat.y };
      for (let k = 0; k < 6; k++) {
        this.drawPlacedTile(
          ctx,
          satHub,
          {
            id: `sat_${sIdx}_${k}`,
            type: 'triangle',
            cornerIndex: 0,
            startAngleDeg: k * 60 + sIdx * 15,
            angleDeg: 60,
            isGolden: k % 2 === 0,
            placedAt: -10,
          },
          time,
          false
        );
      }
    }

    ctx.restore();
  }

  private drawShockwaves(ctx: CanvasRenderingContext2D, shockwaves: Shockwave[]): void {
    for (const sw of shockwaves) {
      const t = 1 - sw.life / sw.maxLife;
      const r = sw.radius + (sw.maxRadius - sw.radius) * (1 - Math.pow(1 - t, 3));
      const alpha = Math.max(0, (1 - t) * 0.85);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3.5 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    for (const p of particles) {
      const alpha = Math.max(0, (p.life / p.maxLife) * p.alpha);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawScreenAtmosphere(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    // Floating ambient gold dust motes
    ctx.save();
    for (const m of this.dustMotes) {
      const x = ((m.x + time * m.speed * 0.3) % 1) * w;
      const y = ((m.y - time * m.speed + 10) % 1) * h;
      const alpha = 0.14 + 0.14 * Math.sin(time * 1.6 + m.phase);
      ctx.fillStyle = `rgba(245, 208, 97, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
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
