import { GLASS_SKINS } from '../config';
import { formatRadicalText } from '../math/triangles';
import { DomePanelSlot, GlassSkinId, ScreenState, TriangleProblem } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'diamond' | 'shard' | 'ring';
  rot: number;
  vrot: number;
}

interface AmbientMote {
  x: number; // 0..1
  y: number; // 0..1
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

export interface RenderContextState {
  screen: ScreenState;
  slots: DomePanelSlot[];
  activeIndex: number;
  stress: number; // 0..100
  selectedSkin: GlassSkinId;
  time: number;
  shakeTime: number;
  shakeMag: number;
  lastCutFlash: number; // 0..1
  lastCutExact: boolean;
}

export class DomeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private particles: Particle[] = [];
  private motes: AmbientMote[] = [];

  // Cached dome viewport transform for particle bursts
  private domeOriginX = 420;
  private domeOriginY = 560;
  private domeRadiusX = 280;
  private domeRadiusY = 340;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/backgrounds/blueprint_dome_bg.png';

    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        speed: 0.008 + Math.random() * 0.015,
        size: 1.2 + Math.random() * 2.2,
        alpha: 0.12 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  private domeToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.domeOriginX + nx * this.domeRadiusX,
      y: this.domeOriginY - ny * this.domeRadiusY,
    };
  }

  getActivePanelScreenPos(slot: DomePanelSlot | undefined): { x: number; y: number } {
    if (!slot) return { x: this.domeOriginX, y: this.domeOriginY - this.domeRadiusY * 0.5 };
    const cx = (slot.v0.x + slot.v1.x + slot.v2.x) / 3;
    const cy = (slot.v0.y + slot.v1.y + slot.v2.y) / 3;
    return this.domeToScreen(cx, cy);
  }

  spawnExactBurst(slot: DomePanelSlot): void {
    const pos = this.getActivePanelScreenPos(slot);
    const skin = GLASS_SKINS[slot.skinId];

    // Expanding crystalline refraction ring
    this.particles.push({
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      size: 16,
      alpha: 0.95,
      life: 0,
      maxLife: 0.58,
      color: skin.accent,
      shape: 'ring',
      rot: 0,
      vrot: 0,
    });

    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const spd = 55 + Math.random() * 145;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 3 + Math.random() * 5,
        alpha: 1,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        color: i % 3 === 0 ? skin.accent : skin.stroke,
        shape: 'diamond',
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 5,
      });
    }
  }

  spawnDriftBurst(slot: DomePanelSlot): void {
    const pos = this.getActivePanelScreenPos(slot);
    for (let i = 0; i < 18; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 120;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + 35,
        size: 4 + Math.random() * 6,
        alpha: 0.95,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.4,
        color: i % 2 === 0 ? '#f87171' : '#fb923c',
        shape: 'shard',
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
      });
    }
  }

  spawnApexCelebration(skinId: GlassSkinId): void {
    const top = this.domeToScreen(0, 1.0);
    const skin = GLASS_SKINS[skinId];
    for (let i = 0; i < 55; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 230;
      this.particles.push({
        x: top.x,
        y: top.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 4 + Math.random() * 7,
        alpha: 1,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.9,
        color: i % 2 === 0 ? skin.accent : skin.stroke,
        shape: 'diamond',
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 6,
      });
    }
  }

  updateEffects(dt: number): void {
    for (const m of this.motes) {
      m.y -= m.speed * dt;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.shape === 'ring') {
        p.size += 180 * dt;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.shape === 'shard' ? 240 : 45) * dt;
        p.vx *= 0.985;
        p.rot += p.vrot * dt;
      }
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  private computeLayout(screen: ScreenState): {
    loupeBox: { x: number; y: number; w: number; h: number } | null;
  } {
    const w = this.width;
    const h = this.height;
    const isPortrait = h > w * 1.05;

    if (screen === 'title') {
      // Center the dome majestically behind the title overlay
      const rx = Math.min(w * 0.38, h * 0.55, 360);
      this.domeRadiusX = rx;
      this.domeRadiusY = rx * 1.06;
      this.domeOriginX = w * 0.5;
      this.domeOriginY = Math.min(h * 0.88, h * 0.5 + this.domeRadiusY * 0.52);
      return { loupeBox: null };
    }

    if (isPortrait) {
      // Portrait phone: top HUD (~74px), dome + loupe in upper half, cutter dock in bottom ~44%
      const topSafe = 82;
      const availH = Math.max(200, h * 0.48 - topSafe);
      const loupeW = Math.min(w * 0.42, 185);
      const loupeH = Math.min(availH * 0.88, 170);
      const domeW = w - loupeW - 32;
      const rx = Math.min(domeW * 0.48, availH * 0.72, 165);
      this.domeRadiusX = Math.max(85, rx);
      this.domeRadiusY = this.domeRadiusX * 1.02;
      this.domeOriginX = 16 + domeW * 0.5;
      this.domeOriginY = topSafe + availH * 0.94;
      return {
        loupeBox: {
          x: w - loupeW - 14,
          y: topSafe + Math.max(6, (availH - loupeH) * 0.45),
          w: loupeW,
          h: loupeH,
        },
      };
    }

    // Desktop & landscape phone: top HUD (~68px), cutter dock on right (~300px on desktop, ~255px on narrow/phone)
    const isCompactLandscape = h < 480 || w < 900;
    const dockW = isCompactLandscape ? Math.min(270, w * 0.34) : Math.min(328, w * 0.28);
    const topSafe = isCompactLandscape ? 58 : 74;
    const stageW = Math.max(300, w - dockW - 24);
    const stageH = Math.max(220, h - topSafe - 18);

    // Split stage cleanly: Blueprint Loupe on left, Geodesic Dome in center-right of stage
    const loupeW = isCompactLandscape
      ? Math.min(stageW * 0.4, 210)
      : Math.min(stageW * 0.36, 290);
    const loupeH = isCompactLandscape
      ? Math.min(stageH * 0.82, 220)
      : Math.min(stageH * 0.66, 320);

    const domeAreaX = loupeW + 28;
    const domeAreaW = Math.max(200, stageW - domeAreaX);

    const rx = Math.min(domeAreaW * 0.46, stageH * 0.62, 310);
    this.domeRadiusX = Math.max(105, rx);
    this.domeRadiusY = Math.min(stageH * 0.84, this.domeRadiusX * 1.08);
    this.domeOriginX = domeAreaX + domeAreaW * 0.5;
    this.domeOriginY = topSafe + stageH * 0.92;

    return {
      loupeBox: {
        x: 18,
        y: topSafe + Math.max(8, (stageH - loupeH) * 0.48),
        w: loupeW,
        h: loupeH,
      },
    };
  }

  render(state: RenderContextState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Screen micro-shake on structural drift
    if (state.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * state.shakeMag;
      const sy = (Math.random() - 0.5) * state.shakeMag;
      ctx.translate(sx, sy);
    }

    this.drawBackground(ctx, state.time);
    const { loupeBox } = this.computeLayout(state.screen);

    this.drawDomeBackdropGuides(ctx, state);
    this.drawDomePanels(ctx, state);
    this.drawApexBeacon(ctx, state);

    if (loupeBox && state.screen !== 'title') {
      const activeSlot = state.slots[state.activeIndex];
      if (activeSlot) {
        this.drawBlueprintLoupe(ctx, loupeBox, activeSlot.problem, state.time, state.selectedSkin);
      }
    }

    this.drawParticles(ctx);

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D, time: number): void {
    const w = this.width;
    const h = this.height;

    if (this.bgReady && this.bgImage.naturalWidth > 0) {
      const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewAspect = w / h;
      let dw = w;
      let dh = h;
      let dx = 0;
      let dy = 0;
      if (viewAspect > imgAspect) {
        dh = w / imgAspect;
        dy = (h - dh) * 0.5;
      } else {
        dw = h * imgAspect;
        dx = (w - dw) * 0.5;
      }
      ctx.drawImage(this.bgImage, dx, dy, dw, dh);
      // Subtle architectural navy veil so glowing lines always pop
      ctx.fillStyle = 'rgba(6, 14, 28, 0.36)';
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.85, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      grad.addColorStop(0, '#0f294a');
      grad.addColorStop(0.55, '#09172c');
      grad.addColorStop(1, '#040b16');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle floating architectural blueprint motes
    for (const m of this.motes) {
      const mx = m.x * w + Math.sin(time * 0.7 + m.phase) * 10;
      const my = m.y * h;
      ctx.fillStyle = `rgba(125, 211, 252, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawDomeBackdropGuides(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const ox = this.domeOriginX;
    const oy = this.domeOriginY;
    const rx = this.domeRadiusX;
    const ry = this.domeRadiusY;

    ctx.save();

    // Subtle luminous floor / foundation plinth under the geodesic dome
    const plinthGrad = ctx.createLinearGradient(ox - rx * 1.12, oy, ox + rx * 1.12, oy);
    plinthGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    plinthGrad.addColorStop(0.2, 'rgba(56, 189, 248, 0.45)');
    plinthGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.7)');
    plinthGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.45)');
    plinthGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.strokeStyle = plinthGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox - rx * 1.12, oy + 2);
    ctx.lineTo(ox + rx * 1.12, oy + 2);
    ctx.stroke();

    // Outer faint architectural drafting arc around dome
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.ellipse(ox, oy, rx * 1.07, ry * 1.05, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Vertical zenith axis line
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox, oy - ry * 1.1);
    ctx.stroke();

    // Subtle stress pulse halo behind dome if stress > 30
    if (state.stress > 25) {
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
      const alpha = ((state.stress - 25) / 75) * 0.22 * (0.65 + 0.35 * pulse);
      const glow = ctx.createRadialGradient(ox, oy - ry * 0.45, 20, ox, oy - ry * 0.45, rx * 1.1);
      glow.addColorStop(0, `rgba(248, 113, 113, ${alpha})`);
      glow.addColorStop(1, 'rgba(248, 113, 113, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ox, oy - ry * 0.45, rx * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawDomePanels(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const stressFactor = state.stress / 100;

    // First draw locked slots, then installed, then active on top so highlight is never occluded
    const ordered = [...state.slots].sort((a, b) => {
      const rank = (s: DomePanelSlot) =>
        s.status === 'locked' ? 0 : s.status === 'active' ? 2 : 1;
      return rank(a) - rank(b);
    });

    for (const slot of ordered) {
      const p0 = this.domeToScreen(slot.v0.x, slot.v0.y);
      const p1 = this.domeToScreen(slot.v1.x, slot.v1.y);
      const p2 = this.domeToScreen(slot.v2.x, slot.v2.y);

      const cx = (p0.x + p1.x + p2.x) / 3;
      const cy = (p0.y + p1.y + p2.y) / 3;

      // Apply structural wobble if panel is drifted or experiencing sympathetic stress
      const totalWobble =
        slot.status === 'drifted'
          ? slot.wobbleAmp + stressFactor * 4.5
          : slot.status === 'exact'
          ? slot.wobbleAmp * 0.5 + stressFactor * 1.3
          : 0;

      const wx = totalWobble > 0.05 ? Math.sin(state.time * 6.5 + slot.wobblePhase) * totalWobble : 0;
      const wy = totalWobble > 0.05 ? Math.cos(state.time * 5.2 + slot.wobblePhase) * totalWobble * 0.7 : 0;

      // Shrink slightly for drifted panel to show visible architectural gap!
      const shrink =
        slot.status === 'drifted'
          ? Math.max(0.84, 0.94 - slot.driftAmount * 0.14)
          : slot.status === 'exact'
          ? 0.985
          : 0.98;

      const scaleAnim =
        slot.status === 'exact' || slot.status === 'drifted'
          ? 0.85 + 0.15 * Math.min(1, slot.installAnim)
          : 1;
      const s = shrink * scaleAnim;

      const v0 = { x: cx + (p0.x - cx) * s + wx, y: cy + (p0.y - cy) * s + wy };
      const v1 = { x: cx + (p1.x - cx) * s + wx, y: cy + (p1.y - cy) * s + wy };
      const v2 = { x: cx + (p2.x - cx) * s + wx, y: cy + (p2.y - cy) * s + wy };

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(v0.x, v0.y);
      ctx.lineTo(v1.x, v1.y);
      ctx.lineTo(v2.x, v2.y);
      ctx.closePath();

      if (slot.status === 'locked') {
        ctx.fillStyle = 'rgba(12, 28, 52, 0.34)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (slot.status === 'active') {
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.2);
        ctx.fillStyle = `rgba(251, 191, 36, ${0.12 + pulse * 0.14})`;
        ctx.fill();
        ctx.shadowColor = 'rgba(251, 191, 36, 0.75)';
        ctx.shadowBlur = 14 + pulse * 8;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Pulsing "?" target stamp inside active dome slot
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 15px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', cx, cy + 1);
      } else if (slot.status === 'exact') {
        const skin = GLASS_SKINS[slot.skinId];
        const minY = Math.min(v0.y, v1.y, v2.y);
        const maxY = Math.max(v0.y, v1.y, v2.y);
        const grad = ctx.createLinearGradient(cx, minY, cx, maxY);
        grad.addColorStop(0, skin.fillTop);
        grad.addColorStop(1, skin.fillBottom);
        ctx.fillStyle = grad;
        ctx.fill();

        // Specular crystalline sheen sweep
        const sheen = 0.5 + 0.5 * Math.sin(state.time * 1.4 + slot.shimmerPhase);
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.12 + sheen * 0.14})`;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(cx - 45 + sheen * 30, minY - 10);
        ctx.lineTo(cx + 15 + sheen * 30, maxY + 10);
        ctx.stroke();
        ctx.restore();

        // Crisp glowing glass truss border (re-trace triangle path after sheen)
        ctx.beginPath();
        ctx.moveTo(v0.x, v0.y);
        ctx.lineTo(v1.x, v1.y);
        ctx.lineTo(v2.x, v2.y);
        ctx.closePath();
        ctx.shadowColor = skin.glow;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = skin.stroke;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Subtle etched exact radical stamp
        if (this.domeRadiusX > 140) {
          ctx.fillStyle = 'rgba(240, 249, 255, 0.78)';
          ctx.font = '700 11px "Space Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(slot.exactLabel, cx, cy + 1);
        }
      } else if (slot.status === 'drifted') {
        // Warped / cracked panel with visible stress glow
        const grad = ctx.createLinearGradient(v0.x, v0.y, v2.x, v2.y);
        grad.addColorStop(0, 'rgba(248, 113, 113, 0.34)');
        grad.addColorStop(1, 'rgba(180, 83, 9, 0.28)');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Hairline fracture cracks inside the glass panel
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = 'rgba(254, 202, 202, 0.85)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (v0.x - cx) * 0.72, cy + (v0.y - cy) * 0.55);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (v1.x - cx) * 0.68, cy + (v1.y - cy) * 0.74);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (v2.x - cx) * 0.8, cy + (v2.y - cy) * 0.62);
        ctx.stroke();
        ctx.restore();
      }

      // Draw truss joint rivets at vertices
      ctx.fillStyle =
        slot.status === 'active'
          ? '#fbbf24'
          : slot.status === 'exact'
          ? '#e0f2fe'
          : 'rgba(125, 211, 252, 0.35)';
      for (const pt of [p0, p1, p2]) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, slot.status === 'active' ? 3 : 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawApexBeacon(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const apex = this.domeToScreen(0, 1.0);
    const completedRatio =
      state.slots.filter((s) => s.status === 'exact' || s.status === 'drifted').length /
      Math.max(1, state.slots.length);
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 3.0);
    const skin = GLASS_SKINS[state.selectedSkin];

    ctx.save();
    const r = 14 + completedRatio * 24 + pulse * 6;
    const glow = ctx.createRadialGradient(apex.x, apex.y, 2, apex.x, apex.y, r);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.35, skin.accent);
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(apex.x, apex.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Diamond apex keystone marker
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(apex.x, apex.y - 6);
    ctx.lineTo(apex.x + 5, apex.y);
    ctx.lineTo(apex.x, apex.y + 6);
    ctx.lineTo(apex.x - 5, apex.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draws an ultra-crisp, enlarged architectural schematic of the active right triangle
   * showing its exact angles, right-angle square, given side length, and target "?" side.
   */
  private drawBlueprintLoupe(
    ctx: CanvasRenderingContext2D,
    box: { x: number; y: number; w: number; h: number },
    problem: TriangleProblem,
    time: number,
    skinId: GlassSkinId
  ): void {
    const skin = GLASS_SKINS[skinId];
    ctx.save();

    // Translucent dark architectural drafting plate
    ctx.fillStyle = 'rgba(7, 17, 34, 0.84)';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, box.x, box.y, box.w, box.h, 12);
    ctx.fill();
    ctx.stroke();

    // Subtle internal drafting grid
    ctx.save();
    this.roundRect(ctx, box.x, box.y, box.w, box.h, 12);
    ctx.clip();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    const step = 18;
    for (let gx = box.x + step; gx < box.x + box.w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, box.y);
      ctx.lineTo(gx, box.y + box.h);
      ctx.stroke();
    }
    for (let gy = box.y + step; gy < box.y + box.h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(box.x, gy);
      ctx.lineTo(box.x + box.w, gy);
      ctx.stroke();
    }
    ctx.restore();

    // Header label
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`SCHEMATIC • ${problem.kind}`, box.x + 12, box.y + 10);

    // Triangle geometry inside loupe (with generous padding for side callouts)
    const padX = Math.max(36, box.w * 0.19);
    const padTop = 44;
    const padBot = 36;
    const availW = Math.max(60, box.w - padX * 2);
    const availH = Math.max(60, box.h - padTop - padBot);

    // Proportions: 45-45-90 is 1:1; 30-60-90 has short leg (legA) vertical & long leg (legB) horizontal (1 : √3)
    let triW: number;
    let triH: number;
    if (problem.kind === '45-45-90') {
      const side = Math.min(availW, availH);
      triW = side;
      triH = side;
    } else {
      // Horizontal = long leg (√3), Vertical = short leg (1)
      const scale = Math.min(availW / 1.732, availH / 1.0);
      triW = scale * 1.732;
      triH = scale * 1.0;
    }

    const leftX = box.x + (box.w - triW) * 0.5;
    const rightX = leftX + triW;
    const botY = box.y + padTop + (availH + triH) * 0.5;
    const topY = botY - triH;

    // Right angle at bottom-left (or bottom-right if flipX)
    const pRight = problem.flipX ? { x: rightX, y: botY } : { x: leftX, y: botY };
    const pTop = problem.flipX ? { x: rightX, y: topY } : { x: leftX, y: topY };
    const pOuter = problem.flipX ? { x: leftX, y: botY } : { x: rightX, y: botY };

    // Glass triangle fill
    const grad = ctx.createLinearGradient(pTop.x, pTop.y, pOuter.x, pOuter.y);
    grad.addColorStop(0, skin.fillTop);
    grad.addColorStop(1, skin.fillBottom);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(pRight.x, pRight.y);
    ctx.lineTo(pTop.x, pTop.y);
    ctx.lineTo(pOuter.x, pOuter.y);
    ctx.closePath();
    ctx.fill();

    // Right-angle square marker
    const sq = Math.min(14, triH * 0.2);
    const dirX = problem.flipX ? -1 : 1;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pRight.x + dirX * sq, pRight.y);
    ctx.lineTo(pRight.x + dirX * sq, pRight.y - sq);
    ctx.lineTo(pRight.x, pRight.y - sq);
    ctx.stroke();

    // Draw each of the 3 sides, highlighting given (cyan) and target (pulsing gold)
    // Mapping:
    // legA = vertical side (pRight -> pTop)  [opp 30° at pOuter!]
    // legB = horizontal side (pRight -> pOuter) [opp 60° at pTop!]
    // hyp  = diagonal (pTop -> pOuter)
    const sides: Array<{
      role: 'legA' | 'legB' | 'hyp';
      a: { x: number; y: number };
      b: { x: number; y: number };
      labelOffset: { x: number; y: number };
    }> = [
      {
        role: 'legA',
        a: pRight,
        b: pTop,
        labelOffset: { x: problem.flipX ? 24 : -24, y: 0 },
      },
      {
        role: 'legB',
        a: pRight,
        b: pOuter,
        labelOffset: { x: 0, y: 20 },
      },
      {
        role: 'hyp',
        a: pTop,
        b: pOuter,
        labelOffset: { x: problem.flipX ? -22 : 22, y: -16 },
      },
    ];

    const pulse = 0.5 + 0.5 * Math.sin(time * 5);

    for (const side of sides) {
      const isGiven = side.role === problem.givenSide;
      const isTarget = side.role === problem.targetSide;

      ctx.strokeStyle = isTarget
        ? '#fbbf24'
        : isGiven
        ? '#38bdf8'
        : 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = isTarget ? 3.2 : isGiven ? 2.6 : 1.5;
      if (isTarget) {
        ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
        ctx.shadowBlur = 8 + pulse * 6;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.moveTo(side.a.x, side.a.y);
      ctx.lineTo(side.b.x, side.b.y);
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (isGiven || isTarget) {
        const mx = (side.a.x + side.b.x) * 0.5 + side.labelOffset.x;
        const my = (side.a.y + side.b.y) * 0.5 + side.labelOffset.y;
        const text = isGiven ? formatRadicalText(problem.givenExpr) : '?';
        this.drawSideBadge(ctx, mx, my, text, isTarget);
      }
    }

    // Angle labels inside the triangle vertices
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(253, 230, 138, 0.92)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const topAngleText = problem.kind === '45-45-90' ? '45°' : '60°';
    const outerAngleText = problem.kind === '45-45-90' ? '45°' : '30°';

    // Nudge angle text cleanly inside the triangle away from the hypotenuse
    const topInsetX = problem.kind === '45-45-90' ? 14 : 18;
    const topInsetY = problem.kind === '45-45-90' ? 30 : 26;
    const outerInsetX = problem.kind === '45-45-90' ? 34 : 44;
    ctx.fillText(topAngleText, pTop.x + dirX * topInsetX, pTop.y + topInsetY);
    ctx.fillText(outerAngleText, pOuter.x - dirX * outerInsetX, pOuter.y - 11);

    ctx.restore();
  }

  private drawSideBadge(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    isTarget: boolean
  ): void {
    ctx.save();
    ctx.font = isTarget ? '700 15px "Space Mono", monospace' : '700 13px "Space Mono", monospace';
    const metrics = ctx.measureText(text);
    const bw = Math.max(28, metrics.width + 14);
    const bh = 24;

    ctx.fillStyle = isTarget ? 'rgba(120, 53, 15, 0.92)' : 'rgba(12, 34, 64, 0.92)';
    ctx.strokeStyle = isTarget ? '#fbbf24' : '#38bdf8';
    ctx.lineWidth = 1.6;
    this.roundRect(ctx, x - bw / 2, y - bh / 2, bw, bh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isTarget ? '#fef08a' : '#e0f2fe';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5 * p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (p.shape === 'diamond') {
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.65, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.65, 0);
        } else {
          ctx.moveTo(-p.size, -p.size * 0.4);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(-p.size * 0.3, p.size * 0.7);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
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
