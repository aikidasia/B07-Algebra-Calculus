interface SteamPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  age: number;
  life: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  life: number;
  rotation: number;
  vRot: number;
}

export class DeskCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private bgImg: HTMLImageElement | null = null;
  private mugImg: HTMLImageElement | null = null;
  private stampImg: HTMLImageElement | null = null;

  private steamPuffs: SteamPuff[] = [];
  private steamSpawnAccum = 0;
  private dustMotes: DustMote[] = [];
  private sparks: SparkParticle[] = [];
  private stampPulse = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D context for desk canvas');
    }
    this.ctx = context;

    this.loadImage('assets/backgrounds/desk_surface.png').then((img) => {
      this.bgImg = img;
    });
    this.loadImage('assets/sprites/coffee_mug.png').then((img) => {
      this.mugImg = img;
    });
    this.loadImage('assets/sprites/rubber_stamp.png').then((img) => {
      this.stampImg = img;
    });

    this.resize();
    this.seedDustMotes();
  }

  private loadImage(src: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  private seedDustMotes(): void {
    this.dustMotes = [];
    for (let i = 0; i < 18; i++) {
      this.dustMotes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: 4 + Math.random() * 6,
        vy: 1.5 + Math.random() * 3.5,
        r: 1.1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  triggerApprovalBurst(normX = 0.68, normY = 0.56): void {
    this.stampPulse = 1;
    const cx = this.width * normX;
    const cy = this.height * normY;
    const palette = ['#2d7a4f', '#3ea36a', '#d8a648', '#f2e6cf', '#6bbf8e'];
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.25;
      const speed = 75 + Math.random() * 165;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3 + Math.random() * 4.5,
        color: palette[i % palette.length],
        age: 0,
        life: 0.75 + Math.random() * 0.45,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  private getMugPosition(): { x: number; y: number; size: number } {
    const compact = this.width < 920 || this.height < 520;
    const size = compact ? 74 : 112;
    return {
      x: compact ? 44 : 74,
      y: this.height - (compact ? 40 : 66),
      size,
    };
  }

  private getStampPosition(): { x: number; y: number; size: number } {
    const compact = this.width < 920 || this.height < 520;
    const size = compact ? 74 : 108;
    return {
      x: this.width - (compact ? 48 : 78),
      y: this.height - (compact ? 38 : 64),
      size,
    };
  }

  step(dt: number): void {
    const clamped = Math.min(dt, 0.05);
    this.time += clamped;

    if (this.stampPulse > 0) {
      this.stampPulse = Math.max(0, this.stampPulse - clamped * 2.4);
    }

    // Spawn warm coffee steam wisps
    this.steamSpawnAccum += clamped;
    if (this.steamSpawnAccum >= 0.34) {
      this.steamSpawnAccum = 0;
      const mug = this.getMugPosition();
      if (this.steamPuffs.length < 16) {
        this.steamPuffs.push({
          x: mug.x - 4 + (Math.random() - 0.5) * 18,
          y: mug.y - 6 + (Math.random() - 0.5) * 10,
          vx: 4 + Math.random() * 7,
          vy: -16 - Math.random() * 14,
          radius: 9 + Math.random() * 8,
          alpha: 0.22 + Math.random() * 0.1,
          age: 0,
          life: 2.3 + Math.random() * 1.1,
        });
      }
    }

    for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
      const p = this.steamPuffs[i];
      p.age += clamped;
      p.x += (p.vx + Math.sin(this.time * 1.8 + p.age * 2.5) * 6) * clamped;
      p.y += p.vy * clamped;
      p.radius += clamped * 7;
      if (p.age >= p.life) {
        this.steamPuffs.splice(i, 1);
      }
    }

    // Drift warm sunlit dust motes
    for (const m of this.dustMotes) {
      m.x += m.vx * clamped;
      m.y += (m.vy + Math.sin(this.time * 0.9 + m.phase) * 2) * clamped;
      if (m.x > this.width + 12) m.x = -12;
      if (m.y > this.height + 12) m.y = -12;
    }

    // Approval celebration sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.age += clamped;
      s.x += s.vx * clamped;
      s.y += s.vy * clamped;
      s.vy += 190 * clamped;
      s.vx *= 0.98;
      s.rotation += s.vRot * clamped;
      if (s.age >= s.life) {
        this.sparks.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Warm walnut fallback fill
    ctx.fillStyle = '#5c402c';
    ctx.fillRect(0, 0, w, h);

    // Draw full-bleed desk surface background (cover)
    if (this.bgImg && this.bgImg.naturalWidth > 0) {
      const iw = this.bgImg.naturalWidth;
      const ih = this.bgImg.naturalHeight;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * 0.5;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
    }

    // Subtle warm morning sunlight wash from upper-left
    const sunGrad = ctx.createRadialGradient(w * 0.08, h * 0.06, 20, w * 0.25, h * 0.22, w * 0.72);
    sunGrad.addColorStop(0, 'rgba(255, 238, 202, 0.16)');
    sunGrad.addColorStop(0.5, 'rgba(255, 224, 172, 0.04)');
    sunGrad.addColorStop(1, 'rgba(26, 17, 10, 0.14)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw warm ceramic coffee mug on bottom-left corner of the desk
    const mug = this.getMugPosition();
    if (this.mugImg && this.mugImg.naturalWidth > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(18, 10, 4, 0.38)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 6;
      ctx.shadowOffsetY = 8;
      ctx.drawImage(this.mugImg, mug.x - mug.size / 2, mug.y - mug.size / 2, mug.size, mug.size);
      ctx.restore();
    }

    // Draw rising coffee steam wisps
    for (const p of this.steamPuffs) {
      const t = p.age / p.life;
      const a = p.alpha * Math.sin(t * Math.PI);
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
      g.addColorStop(0, `rgba(255, 249, 238, ${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 249, 238, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw rubber stamp + emerald ink pad on bottom-right corner
    const stamp = this.getStampPosition();
    if (this.stampImg && this.stampImg.naturalWidth > 0) {
      ctx.save();
      const bounce = 1 + Math.sin(this.stampPulse * Math.PI) * 0.12;
      ctx.translate(stamp.x, stamp.y);
      ctx.scale(bounce, bounce);
      ctx.shadowColor = 'rgba(18, 10, 4, 0.35)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 7;
      ctx.drawImage(this.stampImg, -stamp.size / 2, -stamp.size / 2, stamp.size, stamp.size);
      ctx.restore();
    }

    // Sunlit dust motes
    for (const m of this.dustMotes) {
      const flicker = 0.25 + 0.2 * Math.sin(this.time * 1.4 + m.phase);
      ctx.fillStyle = `rgba(255, 243, 214, ${flicker.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Approval sparks
    for (const s of this.sparks) {
      const alpha = Math.max(0, 1 - s.age / s.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rotation);
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size * 0.65);
      ctx.restore();
    }
  }
}
