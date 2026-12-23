import type {
  AlienState,
  DataPoint,
  MissionConfig,
  ModelType,
  RegressionResult,
} from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface PlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RenderContextData {
  mission: MissionConfig;
  selectedModel: ModelType;
  result: RegressionResult;
  prevResult: RegressionResult | null;
  modelBlend: number; // 0..1 smooth transition
  alien: AlienState;
  time: number;
  flashAlpha: number;
  flashColor: string;
  stageRect: { left: number; top: number; width: number; height: number };
  isTitle: boolean;
}

export class TelemetryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg = new Image();
  private bgLoaded = false;
  private alienImg = new Image();
  private alienLoaded = false;
  private particles: Particle[] = [];
  private dpr = 1;
  private width = 1280;
  private height = 720;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/mission_control_bg.png';

    this.alienImg.onload = () => {
      this.alienLoaded = true;
    };
    this.alienImg.src = 'assets/sprites/alien_gremlin_4x1.png';

    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  spawnBurst(nx: number, ny: number, color: string, count = 20): void {
    const cx = nx * this.width;
    const cy = ny * this.height;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 190;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }
  }

  render(data: RenderContextData): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;

    ctx.save();
    // 1. Deep navy fallback + mission-control backdrop image (cover fit)
    ctx.fillStyle = '#070d1c';
    ctx.fillRect(0, 0, W, H);

    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const iw = this.bgImg.naturalWidth;
      const ih = this.bgImg.naturalHeight;
      const scale = Math.max(W / iw, H / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) * 0.5;
      const dy = (H - dh) * 0.5;
      ctx.globalAlpha = 0.72;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle dark atmospheric vignette so monitors pop cleanly
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.15, W * 0.5, H * 0.5, W * 0.75);
    vig.addColorStop(0, 'rgba(8, 16, 36, 0.25)');
    vig.addColorStop(1, 'rgba(4, 8, 18, 0.74)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // 2. Compute dual monitor rectangles inside the unobstructed stageRect
    const st = data.stageRect;
    const padX = Math.max(10, Math.min(20, st.width * 0.018));
    const padY = Math.max(6, Math.min(14, st.height * 0.025));
    const availW = Math.max(200, st.width - padX * 2);
    const availH = Math.max(140, st.height - padY * 2);
    const stacked = st.height > st.width * 1.1;

    let scatterRect: PlotRect;
    let residualRect: PlotRect;

    if (stacked) {
      const gap = 10;
      const eachH = (availH - gap) / 2;
      scatterRect = { x: st.left + padX, y: st.top + padY, w: availW, h: eachH };
      residualRect = {
        x: st.left + padX,
        y: st.top + padY + eachH + gap,
        w: availW,
        h: eachH,
      };
    } else {
      const gap = Math.max(12, Math.min(20, availW * 0.018));
      const eachW = (availW - gap) / 2;
      scatterRect = { x: st.left + padX, y: st.top + padY, w: eachW, h: availH };
      residualRect = {
        x: st.left + padX + eachW + gap,
        y: st.top + padY,
        w: eachW,
        h: availH,
      };
    }

    // 3. Draw both monitors
    this.drawScatterMonitor(scatterRect, data);
    this.drawResidualMonitor(residualRect, data);

    // 4. Draw playful Alien Gremlin on the dashboard when active
    if (data.alien.active && !data.isTitle) {
      this.drawAlienCharacter(residualRect, data.alien, data.time);
    }

    // 5. Feedback flash (subtle edge pulse on validate / mismatch)
    if (data.flashAlpha > 0.005) {
      ctx.save();
      ctx.strokeStyle = data.flashColor;
      ctx.globalAlpha = data.flashAlpha * 0.65;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
      ctx.restore();
    }

    // 6. Particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawMonitorFrame(
    rect: PlotRect,
    title: string,
    badgeText: string,
    badgeColor: string,
    alertPulse: boolean,
    time: number
  ): { inner: PlotRect; headerH: number } {
    const ctx = this.ctx;
    const r = 12;
    const compact = rect.h < 220 || rect.w < 360;
    const headerH = compact ? 28 : 34;

    ctx.save();
    // Monitor background glass
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
    const bgGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    bgGrad.addColorStop(0, 'rgba(11, 20, 42, 0.94)');
    bgGrad.addColorStop(1, 'rgba(8, 15, 32, 0.96)');
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Border glow
    const pulse = alertPulse ? 0.55 + 0.45 * Math.sin(time * 6.5) : 0.7;
    ctx.strokeStyle = alertPulse
      ? `rgba(255, 166, 48, ${0.45 + 0.4 * pulse})`
      : 'rgba(56, 242, 255, 0.34)';
    ctx.lineWidth = alertPulse ? 2 : 1.5;
    ctx.stroke();

    // Header bar separator
    ctx.beginPath();
    ctx.moveTo(rect.x + 1, rect.y + headerH);
    ctx.lineTo(rect.x + rect.w - 1, rect.y + headerH);
    ctx.strokeStyle = 'rgba(56, 242, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Subtle scanline sweep inside monitor
    const sweepY = rect.y + headerH + ((time * 28) % Math.max(10, rect.h - headerH));
    const sweepGrad = ctx.createLinearGradient(0, sweepY - 12, 0, sweepY + 12);
    sweepGrad.addColorStop(0, 'rgba(56, 242, 255, 0)');
    sweepGrad.addColorStop(0.5, 'rgba(56, 242, 255, 0.045)');
    sweepGrad.addColorStop(1, 'rgba(56, 242, 255, 0)');
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(rect.x + 2, Math.max(rect.y + headerH, sweepY - 12), rect.w - 4, 24);

    // Title text
    ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#d7ecff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(title, rect.x + 12, rect.y + headerH * 0.5);

    // Status badge pill on right of header
    ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
    const bw = ctx.measureText(badgeText).width + 16;
    const bh = compact ? 18 : 22;
    const bx = rect.x + rect.w - bw - 10;
    const by = rect.y + (headerH - bh) * 0.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 5);
    ctx.fillStyle = `${badgeColor}22`;
    ctx.fill();
    ctx.strokeStyle = `${badgeColor}aa`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = badgeColor;
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, bx + bw * 0.5, by + bh * 0.5 + 0.5);

    ctx.restore();

    const padLeft = compact ? 38 : 48;
    const padRight = compact ? 14 : 20;
    const padTop = compact ? 12 : 16;
    const padBottom = compact ? 26 : 34;

    return {
      headerH,
      inner: {
        x: rect.x + padLeft,
        y: rect.y + headerH + padTop,
        w: Math.max(40, rect.w - padLeft - padRight),
        h: Math.max(40, rect.h - headerH - padTop - padBottom),
      },
    };
  }

  private drawScatterMonitor(rect: PlotRect, data: RenderContextData): void {
    const ctx = this.ctx;
    const { mission, result, prevResult, modelBlend, alien, time } = data;
    const points = mission.points;
    const compact = rect.h < 220 || rect.w < 360;

    const modelTag = data.selectedModel.toUpperCase() + ' FIT';
    const badgeColor = result.isPatterned ? '#ffb020' : '#34f5a5';
    const { inner } = this.drawMonitorFrame(
      rect,
      `MONITOR A // RAW TELEMETRY (${mission.yLabel})`,
      modelTag,
      badgeColor,
      false,
      time
    );

    // Bounds with clean padding
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    let minX = Math.min(...xs);
    let maxX = Math.max(...xs);
    let minY = Math.min(...ys);
    let maxY = Math.max(...ys);

    if (alien.active && alien.challenge) {
      minX = Math.min(minX, alien.challenge.p1.x, alien.challenge.p2.x);
      maxX = Math.max(maxX, alien.challenge.p1.x, alien.challenge.p2.x);
      minY = Math.min(minY, alien.challenge.p1.y, alien.challenge.p2.y);
      maxY = Math.max(maxY, alien.challenge.p1.y, alien.challenge.p2.y);
    }

    const xSpan = Math.max(1, maxX - minX);
    const ySpan = Math.max(5, maxY - minY);
    const x0 = minX - xSpan * 0.08;
    const x1 = maxX + xSpan * 0.08;
    const y0 = minY - ySpan * 0.14;
    const y1 = maxY + ySpan * 0.14;

    const toPxX = (x: number) => inner.x + ((x - x0) / (x1 - x0)) * inner.w;
    const toPxY = (y: number) => inner.y + inner.h - ((y - y0) / (y1 - y0)) * inner.h;

    ctx.save();
    // Gridlines + tick labels
    const xTicks = 5;
    const yTicks = 4;
    ctx.strokeStyle = 'rgba(116, 168, 224, 0.13)';
    ctx.lineWidth = 1;
    ctx.font = `400 ${compact ? 9 : 10}px "Space Mono", monospace`;
    ctx.fillStyle = '#7e9cc4';

    for (let i = 0; i <= yTicks; i++) {
      const frac = i / yTicks;
      const val = y0 + (y1 - y0) * frac;
      const py = toPxY(val);
      ctx.beginPath();
      ctx.moveTo(inner.x, py);
      ctx.lineTo(inner.x + inner.w, py);
      ctx.stroke();

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const cleanY = Math.abs(val) < 0.5 ? 0 : val;
      ctx.fillText(cleanY.toFixed(0), inner.x - 6, py);
    }

    for (let i = 0; i <= xTicks; i++) {
      const frac = i / xTicks;
      const val = x0 + (x1 - x0) * frac;
      const px = toPxX(val);
      ctx.beginPath();
      ctx.moveTo(px, inner.y);
      ctx.lineTo(px, inner.y + inner.h);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const cleanX = Math.abs(val) < 0.5 ? 0 : val;
      ctx.fillText(cleanX.toFixed(0), px, inner.y + inner.h + 5);
    }

    // Axes border
    ctx.strokeStyle = 'rgba(116, 168, 224, 0.36)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(inner.x, inner.y);
    ctx.lineTo(inner.x, inner.y + inner.h);
    ctx.lineTo(inner.x + inner.w, inner.y + inner.h);
    ctx.stroke();

    // Axis title captions
    ctx.font = `700 ${compact ? 9 : 10}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#8eb3df';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `${mission.xLabel.toUpperCase()} (${mission.xUnit})`,
      inner.x + inner.w * 0.5,
      rect.y + rect.h - 4
    );

    // Clip plot interior for smooth curve drawing
    ctx.save();
    ctx.beginPath();
    ctx.rect(inner.x - 2, inner.y - 2, inner.w + 4, inner.h + 4);
    ctx.clip();

    // Candidate regression curve (smoothly blended from previous model)
    const samples = 72;
    const curveColor = result.isPatterned ? '#ffb020' : '#38f2ff';
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = x0 + (x1 - x0) * t;
      let y = result.predict(x);
      if (prevResult && modelBlend < 1) {
        const yPrev = prevResult.predict(x);
        y = yPrev + (y - yPrev) * modelBlend;
      }
      const px = toPxX(x);
      const py = toPxY(y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = curveColor;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = curveColor;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Telemetry scatter points
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const px = toPxX(pt.x);
      const py = toPxY(pt.y);

      // Outer halo
      ctx.beginPath();
      ctx.arc(px, py, compact ? 5.2 : 6.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 242, 255, 0.18)';
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(px, py, compact ? 3.2 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#e8f9ff';
      ctx.strokeStyle = '#38f2ff';
      ctx.lineWidth = 1.4;
      ctx.fill();
      ctx.stroke();
    }

    // If Alien Scramble is active, highlight the 2 Slope Challenge points P1 & P2 + Rise/Run triangle!
    if (alien.active && alien.challenge) {
      const { p1, p2 } = alien.challenge;
      const x1p = toPxX(p1.x);
      const y1p = toPxY(p1.y);
      const x2p = toPxX(p2.x);
      const y2p = toPxY(p2.y);
      const pulse = 1 + 0.18 * Math.sin(time * 7);

      // Dashed rise/run legs
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1p, y1p);
      ctx.lineTo(x2p, y1p); // run
      ctx.lineTo(x2p, y2p); // rise
      ctx.stroke();

      // Secant line connecting P1 and P2
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ff5ef7';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#ff5ef7';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(x1p, y1p);
      ctx.lineTo(x2p, y2p);
      ctx.stroke();
      ctx.restore();

      // Draw P1 and P2 beacon rings
      const drawBeacon = (pt: DataPoint, px: number, py: number, tag: string, offsetUp: boolean) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, 9 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff5ef7';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Crisp coordinate pill
        const label = `${tag}(${pt.x}, ${pt.y})`;
        ctx.font = `700 ${compact ? 10 : 12}px "Space Mono", monospace`;
        const tw = ctx.measureText(label).width + 12;
        const th = compact ? 18 : 22;
        let lx = px - tw * 0.5;
        lx = Math.max(inner.x + 4, Math.min(inner.x + inner.w - tw - 4, lx));
        let ly = offsetUp ? py - th - 12 : py + 12;
        ly = Math.max(inner.y + 4, Math.min(inner.y + inner.h - th - 4, ly));

        ctx.beginPath();
        ctx.roundRect(lx, ly, tw, th, 5);
        ctx.fillStyle = 'rgba(16, 10, 38, 0.94)';
        ctx.fill();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#fff5cc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx + tw * 0.5, ly + th * 0.5 + 0.5);
        ctx.restore();
      };

      const p1Up = y1p <= y2p;
      drawBeacon(p1, x1p, y1p, 'P1', p1Up);
      drawBeacon(p2, x2p, y2p, 'P2', !p1Up);
    }

    ctx.restore(); // end clip
    ctx.restore();
  }

  private drawResidualMonitor(rect: PlotRect, data: RenderContextData): void {
    const ctx = this.ctx;
    const { mission, result, prevResult, modelBlend, time } = data;
    const points = mission.points;
    const compact = rect.h < 220 || rect.w < 430;

    const isMismatch = result.isPatterned;
    const badgeColor = isMismatch ? '#ff6b4a' : '#34f5a5';
    const badgeText = isMismatch ? `ALERT: ${result.patternLabel}` : 'RANDOM SCATTER';
    const monitorTitle = compact
      ? 'MONITOR B // RESIDUALS'
      : 'MONITOR B // LIVE RESIDUAL PLOT (y - ŷ)';

    const { inner } = this.drawMonitorFrame(
      rect,
      monitorTitle,
      badgeText,
      badgeColor,
      isMismatch,
      time
    );

    const xs = points.map((p) => p.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const xSpan = Math.max(1, maxX - minX);
    const x0 = minX - xSpan * 0.08;
    const x1 = maxX + xSpan * 0.08;

    // Interpolate residuals smoothly for nice stem animation on model switch
    const blendedResiduals = result.residuals.map((rVal, idx) => {
      if (prevResult && modelBlend < 1 && idx < prevResult.residuals.length) {
        return prevResult.residuals[idx] + (rVal - prevResult.residuals[idx]) * modelBlend;
      }
      return rVal;
    });

    const maxAbsE = Math.max(3.5, ...blendedResiduals.map((e) => Math.abs(e))) * 1.24;
    const toPxX = (x: number) => inner.x + ((x - x0) / (x1 - x0)) * inner.w;
    const toPxY = (e: number) =>
      inner.y + inner.h * 0.5 - (e / maxAbsE) * (inner.h * 0.46);

    ctx.save();
    // Horizontal gridlines symmetric around 0
    ctx.font = `400 ${compact ? 9 : 10}px "Space Mono", monospace`;
    ctx.fillStyle = '#7e9cc4';
    const levels = [-1, -0.5, 0, 0.5, 1];
    for (const lv of levels) {
      const val = lv * maxAbsE;
      const py = toPxY(val);
      ctx.beginPath();
      ctx.moveTo(inner.x, py);
      ctx.lineTo(inner.x + inner.w, py);
      if (lv === 0) {
        ctx.strokeStyle = 'rgba(215, 245, 255, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
      } else {
        ctx.strokeStyle = 'rgba(116, 168, 224, 0.13)';
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const label = lv === 0 ? '0' : (val > 0 ? '+' : '') + val.toFixed(0);
      ctx.fillStyle = lv === 0 ? '#e6f8ff' : '#7e9cc4';
      ctx.fillText(label, inner.x - 6, py);
    }

    // Vertical gridlines
    ctx.strokeStyle = 'rgba(116, 168, 224, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const val = x0 + ((x1 - x0) * i) / 5;
      const px = toPxX(val);
      ctx.beginPath();
      ctx.moveTo(px, inner.y);
      ctx.lineTo(px, inner.y + inner.h);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#7e9cc4';
      const cleanX = Math.abs(val) < 0.5 ? 0 : val;
      ctx.fillText(cleanX.toFixed(0), px, inner.y + inner.h + 5);
    }

    // Axes border
    ctx.strokeStyle = 'rgba(116, 168, 224, 0.36)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(inner.x, inner.y);
    ctx.lineTo(inner.x, inner.y + inner.h);
    ctx.lineTo(inner.x + inner.w, inner.y + inner.h);
    ctx.stroke();

    // Axis footer label
    ctx.font = `700 ${compact ? 9 : 10}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#8eb3df';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `ZERO-ERROR REFERENCE LINE (e = 0)`,
      inner.x + inner.w * 0.5,
      rect.y + rect.h - 4
    );

    // Clip interior
    ctx.save();
    ctx.beginPath();
    ctx.rect(inner.x - 2, inner.y - 2, inner.w + 4, inner.h + 4);
    ctx.clip();

    // Subtle shaded "ideal random band" when model fits cleanly
    if (!isMismatch) {
      const bandTop = toPxY(maxAbsE * 0.42);
      const bandBot = toPxY(-maxAbsE * 0.42);
      ctx.fillStyle = 'rgba(52, 245, 165, 0.055)';
      ctx.fillRect(inner.x, bandTop, inner.w, bandBot - bandTop);
    }

    // If patterned mismatch, draw a clear dashed amber U-shaped / inverted-U trend guide!
    if (isMismatch) {
      ctx.save();
      ctx.beginPath();
      const samples = 56;
      for (let i = 0; i <= samples; i++) {
        const x = x0 + ((x1 - x0) * i) / samples;
        const eTrend = result.residualTrend(x);
        const px = toPxX(x);
        const py = toPxY(eTrend);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(255, 176, 32, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.shadowColor = '#ffb020';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();
    }

    // Crisp vertical residual stems + glowing heads
    const zeroY = toPxY(0);
    const stemColor = isMismatch ? '#ff8b3d' : '#34f5a5';
    const dotColor = isMismatch ? '#ffd166' : '#80ffdb';

    for (let i = 0; i < points.length; i++) {
      const px = toPxX(points[i].x);
      const py = toPxY(blendedResiduals[i]);

      // Stem line
      ctx.beginPath();
      ctx.moveTo(px, zeroY);
      ctx.lineTo(px, py);
      ctx.strokeStyle = stemColor;
      ctx.lineWidth = compact ? 2.0 : 2.5;
      ctx.shadowColor = stemColor;
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Stem tip
      ctx.beginPath();
      ctx.arc(px, py, compact ? 3.5 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();
      ctx.strokeStyle = '#071126';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.restore(); // end clip
    ctx.restore();
  }

  private drawAlienCharacter(anchorRect: PlotRect, alien: AlienState, time: number): void {
    if (!this.alienLoaded || this.alienImg.naturalWidth === 0) return;

    const ctx = this.ctx;
    // Frame index: 0 = mischievous, 1 = hungry, 2 = happy munch, 3 = hiccup
    let frameIdx = 1;
    if (alien.mood === 'mischievous') frameIdx = 0;
    else if (alien.mood === 'hungry') frameIdx = 1;
    else if (alien.mood === 'happy') frameIdx = 2;
    else if (alien.mood === 'hiccup') frameIdx = 3;

    const fw = 256;
    const fh = 256;
    const size = Math.min(132, Math.max(82, anchorRect.h * 0.42));

    // Smooth pop-in spring from bottom-right of Monitor B
    const ease = 1 - Math.pow(1 - Math.min(1, alien.enterProgress), 3);
    const bob = Math.sin(time * 5.2) * 5;
    const wobble =
      alien.mood === 'hiccup'
        ? Math.sin(time * 28) * 0.12
        : alien.mood === 'happy'
          ? Math.sin(time * 12) * 0.07
          : Math.sin(time * 3.5) * 0.04;

    const cx = anchorRect.x + anchorRect.w - size * 0.52 - 8;
    const cy = anchorRect.y + size * 0.56 + 34 + (1 - ease) * 60 + bob;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wobble);

    // Subtle alien aura glow
    const aura = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 0.55);
    aura.addColorStop(
      0,
      alien.mood === 'happy' ? 'rgba(52, 245, 165, 0.35)' : 'rgba(180, 110, 255, 0.34)'
    );
    aura.addColorStop(1, 'rgba(180, 110, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.drawImage(
      this.alienImg,
      frameIdx * fw,
      0,
      fw,
      fh,
      -size * 0.5,
      -size * 0.5,
      size,
      size
    );
    ctx.restore();
  }
}
