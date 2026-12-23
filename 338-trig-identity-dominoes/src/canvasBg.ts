interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
  isError: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export class OscilloscopeCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private compression = 0.15; // 0 = bloated, 1 = fully compressed
  private targetCompression = 0.15;
  private errorFlash = 0;
  private clearFlash = 0;
  private shockwaves: Shockwave[] = [];
  private particles: Particle[] = [];
  private ambientDots: { x: number; y: number; speed: number; size: number; alpha: number }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    // Seed ambient telemetry motes
    for (let i = 0; i < 36; i++) {
      this.ambientDots.push({
        x: Math.random(),
        y: Math.random(),
        speed: 0.015 + Math.random() * 0.035,
        size: 1.2 + Math.random() * 1.8,
        alpha: 0.14 + Math.random() * 0.28,
      });
    }

    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setCompression(ratio: number): void {
    this.targetCompression = Math.max(0, Math.min(1, ratio));
  }

  spawnShockwave(x: number, y: number, color = '#22d3ee', isError = false): void {
    const baseMax = Math.max(this.width, this.height) * (isError ? 0.32 : 0.42);
    this.shockwaves.push({
      x,
      y,
      radius: 14,
      maxRadius: baseMax,
      alpha: 0.92,
      color,
      lineWidth: isError ? 3.5 : 3,
      isError,
    });
    if (!isError) {
      // Secondary trailing digital pulse ring
      this.shockwaves.push({
        x,
        y,
        radius: 4,
        maxRadius: baseMax * 0.72,
        alpha: 0.6,
        color: '#34d399',
        lineWidth: 1.8,
        isError: false,
      });
    } else {
      this.errorFlash = 1.0;
    }

    const count = isError ? 18 : 26;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const spd = (isError ? 130 : 180) + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        size: 2 + Math.random() * 2.5,
        color: isError ? (i % 2 === 0 ? '#f87171' : '#fbbf24') : i % 2 === 0 ? color : '#e2e8f0',
      });
    }
  }

  triggerGateClear(gateX: number, gateY: number): void {
    this.clearFlash = 1.0;
    this.spawnShockwave(gateX, gateY, '#34d399', false);
    this.spawnShockwave(gateX, gateY, '#22d3ee', false);
    for (let i = 0; i < 40; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.4;
      const spd = 160 + Math.random() * 340;
      this.particles.push({
        x: gateX,
        y: gateY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        size: 2.2 + Math.random() * 3,
        color: i % 3 === 0 ? '#34d399' : i % 3 === 1 ? '#22d3ee' : '#fbbf24',
      });
    }
  }

  update(dt: number): void {
    const clamped = Math.min(dt, 0.05);
    this.time += clamped;
    this.compression += (this.targetCompression - this.compression) * Math.min(1, clamped * 6);
    if (this.errorFlash > 0) this.errorFlash = Math.max(0, this.errorFlash - clamped * 2.4);
    if (this.clearFlash > 0) this.clearFlash = Math.max(0, this.clearFlash - clamped * 1.5);

    // Update ambient motes
    for (const d of this.ambientDots) {
      d.x += d.speed * clamped;
      if (d.x > 1.02) {
        d.x = -0.02;
        d.y = Math.random();
      }
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      const speed = s.isError ? 520 : 620;
      s.radius += speed * clamped;
      s.alpha = Math.max(0, 1 - s.radius / s.maxRadius);
      if (s.radius >= s.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Deep obsidian/slate radial background
    const bgGrad = ctx.createRadialGradient(w * 0.45, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.55, '#090e1a');
    bgGrad.addColorStop(1, '#04070f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle oscilloscope grid
    const gridStep = w < 640 ? 36 : 48;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (this.time * 8) % gridStep; x < w; x += gridStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += gridStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Crosshair accent lines
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.08)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.43);
    ctx.lineTo(w, h * 0.43);
    ctx.stroke();

    // 3. Ambient telemetry motes drifting left-to-right toward the bandwidth gate
    for (const d of this.ambientDots) {
      ctx.fillStyle = `rgba(34, 211, 238, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x * w, d.y * h, d.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Live animated carrier waveform (compresses as expression simplifies!)
    const waveY = h * 0.43;
    const bloat = 1 - this.compression;
    const amp = 14 + bloat * 34 + this.errorFlash * 28;
    const freq = 0.011 + bloat * 0.008;

    // Outer glow wave
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const base = Math.sin(x * freq - this.time * 3.1) * amp;
      const harmonic2 = Math.sin(x * freq * 2.7 + this.time * 5.2) * (amp * 0.36 * bloat);
      const jitter =
        this.errorFlash > 0.01
          ? Math.sin(x * 0.14 + this.time * 42) * 16 * this.errorFlash
          : 0;
      // Taper slightly as signal enters the right-hand bandwidth gate
      const rightGateTaper = x > w * 0.72 ? 1 - ((x - w * 0.72) / (w * 0.28)) * (0.45 * this.compression) : 1;
      const y = waveY + (base + harmonic2 + jitter) * rightGateTaper;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      this.errorFlash > 0.05
        ? `rgba(248, 113, 113, ${0.35 + this.errorFlash * 0.45})`
        : this.clearFlash > 0.05
          ? `rgba(52, 211, 153, ${0.45 + this.clearFlash * 0.4})`
          : `rgba(34, 211, 238, ${0.22 + this.compression * 0.22})`;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = this.errorFlash > 0.05 ? '#ef4444' : '#22d3ee';
    ctx.shadowBlur = 12;
    ctx.stroke();

    // Secondary harmonic ghost trace
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const y = waveY + Math.cos(x * freq * 1.4 - this.time * 2.1) * (amp * 0.45);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.13)';
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();

    // 5. Error / Clear subtle full-screen vignette flash
    if (this.errorFlash > 0.01) {
      ctx.fillStyle = `rgba(239, 68, 68, ${this.errorFlash * 0.14})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (this.clearFlash > 0.01) {
      ctx.fillStyle = `rgba(16, 185, 129, ${this.clearFlash * 0.12})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Digital pulse shockwave ripples
    for (const s of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.lineWidth;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dashed tech ring
      if (!s.isError && s.radius > 24) {
        ctx.setLineDash([8, 10]);
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = s.alpha * 0.55;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.84, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Particles
    for (const p of this.particles) {
      const a = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
