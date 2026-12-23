export interface VisualTelemetry {
  time: number;
  spikeActive: boolean;
  spikeFlash: number;
  successFlash: number;
  faderEnergy: number; // 0..1 driven by user fader movements
  targetEnergy: number; // 0..1 baseline signal level
  channelLevels: [number, number, number]; // 0..1 for 3 console channels
  paused: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class ConsoleRenderer {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private scopeCanvas: HTMLCanvasElement | null;
  private scopeCtx: CanvasRenderingContext2D | null;
  private chassisImg: HTMLImageElement;
  private chassisLoaded = false;

  private vuCurrent = [0.42, 0.38, 0.45, 0.4];
  private vuPeak = [0.55, 0.5, 0.58, 0.52];
  private particles: SparkParticle[] = [];

  private width = 1280;
  private height = 720;
  private scopeWidth = 320;
  private scopeHeight = 76;

  constructor(bgCanvas: HTMLCanvasElement, scopeCanvas: HTMLCanvasElement | null) {
    this.bgCanvas = bgCanvas;
    const ctx = bgCanvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context for bgCanvas');
    this.bgCtx = ctx;

    this.scopeCanvas = scopeCanvas;
    this.scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;

    this.chassisImg = new Image();
    this.chassisImg.onload = () => {
      this.chassisLoaded = true;
    };
    this.chassisImg.src = 'assets/backgrounds/console_chassis.png';

    this.resize();
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.bgCanvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.bgCanvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (this.scopeCanvas && this.scopeCtx) {
      const rect = this.scopeCanvas.getBoundingClientRect();
      this.scopeWidth = Math.max(160, Math.floor(rect.width || 320));
      this.scopeHeight = Math.max(48, Math.floor(rect.height || 72));
      this.scopeCanvas.width = Math.floor(this.scopeWidth * dpr);
      this.scopeCanvas.height = Math.floor(this.scopeHeight * dpr);
      this.scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  public spawnCalibrationBurst(success: boolean): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.45;
    const count = success ? 28 : 22;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 90 + Math.random() * 240;
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 160,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        color: success
          ? i % 2 === 0
            ? '#39ff9c'
            : '#ffbe45'
          : i % 2 === 0
            ? '#ff3b3b'
            : '#ff8a2a',
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  public step(dt: number, tel: VisualTelemetry): void {
    const t = tel.time;
    const spike = tel.spikeActive;
    const energy = tel.faderEnergy;

    // Update VU meter ballistics
    for (let i = 0; i < 4; i++) {
      const phase = t * (3.1 + i * 0.65) + i * 1.4;
      const groove = 0.5 + 0.5 * Math.sin(phase) * Math.cos(phase * 0.47);
      const chBoost = i < 3 ? tel.channelLevels[i] * 0.25 : energy * 0.25;
      let target = 0.28 + groove * 0.34 + energy * 0.18 + chBoost;
      if (tel.successFlash > 0) {
        target = Math.min(0.92, target + tel.successFlash * 0.35);
      }
      if (spike) {
        target = 0.86 + 0.14 * Math.abs(Math.sin(t * 14 + i));
      }
      target = Math.max(0.08, Math.min(1, target));

      const rate = target > this.vuCurrent[i] ? 16 : 6;
      this.vuCurrent[i] += (target - this.vuCurrent[i]) * Math.min(1, dt * rate);

      if (this.vuCurrent[i] > this.vuPeak[i]) {
        this.vuPeak[i] = this.vuCurrent[i];
      } else {
        this.vuPeak[i] = Math.max(this.vuCurrent[i], this.vuPeak[i] - dt * 0.26);
      }
    }

    // Update particles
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

  public render(tel: VisualTelemetry): void {
    this.renderBackground(tel);
    this.renderScope(tel);
  }

  private renderBackground(tel: VisualTelemetry): void {
    const ctx = this.bgCtx;
    const w = this.width;
    const h = this.height;

    // 1. Draw brushed anodized console chassis texture
    if (this.chassisLoaded && this.chassisImg.naturalWidth > 0) {
      const imgAspect = this.chassisImg.naturalWidth / this.chassisImg.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let dx = 0;
      let dy = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        dy = (h - drawH) * 0.5;
      } else {
        drawW = h * imgAspect;
        dx = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.chassisImg, dx, dy, drawW, drawH);
      // Subtle dark scrim so console displays pop crisply
      ctx.fillStyle = 'rgba(10, 14, 18, 0.34)';
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#14191f');
      grad.addColorStop(0.5, '#1b222a');
      grad.addColorStop(1, '#12161b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Draw flanking Left & Right Glowing Logarithmic VU Meter Rails (when viewport wide enough)
    if (w >= 900) {
      const railW = w >= 1180 ? 44 : 32;
      const topY = Math.max(72, h * 0.13);
      const botY = h - Math.max(24, h * 0.06);
      const railH = Math.max(160, botY - topY);
      this.drawVuBank(ctx, 18, topY, railW, railH, this.vuCurrent[0], this.vuPeak[0], this.vuCurrent[1], this.vuPeak[1], 'L / IN', tel.spikeActive);
      this.drawVuBank(ctx, w - 18 - railW, topY, railW, railH, this.vuCurrent[2], this.vuPeak[2], this.vuCurrent[3], this.vuPeak[3], 'R / dB', tel.spikeActive);
    }

    // 3. Draw calibration / spike particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Calibration success subtle green/gold bezel glow
    if (tel.successFlash > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(57, 255, 156, ${tel.successFlash * 0.7})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.restore();
    }

    // 5. FALSE SEISMIC SPIKE flashing red studio bezel
    if (tel.spikeActive) {
      const pulse = 0.55 + 0.45 * Math.sin(tel.time * 12);
      ctx.save();
      // Red vignette edges
      const rad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      rad.addColorStop(0, 'rgba(255, 25, 25, 0)');
      rad.addColorStop(1, `rgba(255, 25, 25, ${0.24 * pulse})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Thick flashing red bezel border
      ctx.strokeStyle = `rgba(255, 42, 42, ${0.55 + 0.45 * pulse})`;
      ctx.lineWidth = 12;
      ctx.shadowColor = '#ff2020';
      ctx.shadowBlur = 24;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.restore();
    }
  }

  private drawVuBank(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    lvlA: number,
    peakA: number,
    lvlB: number,
    peakB: number,
    label: string,
    spike: boolean,
  ): void {
    // Recessed aluminum VU housing
    ctx.save();
    ctx.fillStyle = 'rgba(8, 12, 16, 0.84)';
    ctx.strokeStyle = spike ? 'rgba(255, 65, 65, 0.75)' : 'rgba(130, 150, 168, 0.32)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();

    const segments = 20;
    const padX = 5;
    const topPad = 20;
    const botPad = 10;
    const innerH = h - topPad - botPad;
    const gap = 3;
    const segH = Math.max(3, (innerH - gap * (segments - 1)) / segments);
    const colGap = 4;
    const colW = (w - padX * 2 - colGap) / 2;

    const drawCol = (cx: number, level: number, peak: number) => {
      const litCount = Math.round(level * segments);
      const peakIdx = Math.min(segments - 1, Math.floor(peak * segments));
      for (let i = 0; i < segments; i++) {
        const sy = y + topPad + innerH - (i + 1) * segH - i * gap;
        const frac = i / (segments - 1);
        const isLit = i < litCount;
        const isPeak = i === peakIdx && peak > 0.1;

        let activeColor = '#2df598'; // phosphor green
        let dimColor = 'rgba(30, 78, 56, 0.28)';
        if (frac >= 0.82) {
          activeColor = '#ff3d47'; // red clip
          dimColor = 'rgba(92, 26, 30, 0.28)';
        } else if (frac >= 0.62) {
          activeColor = '#ffbe3d'; // warm amber
          dimColor = 'rgba(94, 68, 22, 0.28)';
        }

        ctx.fillStyle = isLit || isPeak ? activeColor : dimColor;
        if (isLit || isPeak) {
          ctx.shadowColor = activeColor;
          ctx.shadowBlur = 7;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fillRect(cx, sy, colW, segH);
      }
      ctx.shadowBlur = 0;
    };

    drawCol(x + padX, lvlA, peakA);
    drawCol(x + padX + colW + colGap, lvlB, peakB);

    // Label at top of VU rail
    ctx.fillStyle = spike ? '#ff6b6b' : '#9cb2c4';
    ctx.font = '700 9px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w * 0.5, y + 13);
    ctx.restore();
  }

  private renderScope(tel: VisualTelemetry): void {
    const ctx = this.scopeCtx;
    if (!ctx || !this.scopeCanvas) return;

    const w = this.scopeWidth;
    const h = this.scopeHeight;
    const t = tel.time;
    const spike = tel.spikeActive;

    ctx.clearRect(0, 0, w, h);

    // Dark phosphor CRT background
    ctx.fillStyle = spike ? '#1c080a' : '#081214';
    ctx.fillRect(0, 0, w, h);

    // Subtle logarithmic grid lines
    ctx.strokeStyle = spike ? 'rgba(255, 65, 65, 0.16)' : 'rgba(65, 215, 165, 0.13)';
    ctx.lineWidth = 1;
    const cols = 8;
    for (let i = 1; i < cols; i++) {
      const gx = (w / cols) * i;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();

    // Trace 1 (amber faint): Raw uncompressed seismic/acoustic carrier
    ctx.save();
    ctx.strokeStyle = spike ? 'rgba(255, 130, 50, 0.55)' : 'rgba(255, 190, 69, 0.38)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const nx = x / w;
      const env = Math.sin(nx * Math.PI);
      const rawAmp = spike ? h * 0.42 : h * (0.14 + tel.faderEnergy * 0.18);
      const y =
        h * 0.5 +
        Math.sin(nx * 24 - t * (spike ? 16 : 5.5)) *
          Math.cos(nx * 9 + t * 2.3) *
          rawAmp *
          env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Trace 2 (bright phosphor green, or jagged red during spike): Log-compressed signal
    const mainColor = spike ? '#ff3d47' : tel.successFlash > 0.05 ? '#7dffbe' : '#35f59c';
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const nx = x / w;
      const env = 0.2 + 0.8 * Math.sin(nx * Math.PI);
      let y: number;
      if (spike) {
        // Violent seismic P-wave / S-wave spike
        const burst = Math.sin(nx * 58 - t * 26) * Math.sin(nx * 19 + t * 14);
        const jagged = Math.sin(nx * 110 + t * 32) * 0.35;
        y = h * 0.5 + (burst + jagged) * (h * 0.36) * env;
      } else {
        const freq = 10 + tel.faderEnergy * 12;
        const amp = h * (0.18 + tel.faderEnergy * 0.16);
        y =
          h * 0.5 +
          (Math.sin(nx * freq - t * 4.2) * 0.72 + Math.sin(nx * freq * 2.1 + t * 2.8) * 0.28) *
            amp *
            env;
      }
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Corner telemetry caption
    ctx.fillStyle = spike ? '#ff6b6b' : 'rgba(130, 235, 195, 0.75)';
    ctx.font = '700 10px "SpaceMono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(spike ? 'ALERT: SEISMIC CLIP' : 'LOG-COMPRESSED BUS', 8, 14);
    ctx.textAlign = 'right';
    ctx.fillText(spike ? '+18 dB OVER' : `${Math.round(20 + tel.faderEnergy * 70)} dB`, w - 8, 14);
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
