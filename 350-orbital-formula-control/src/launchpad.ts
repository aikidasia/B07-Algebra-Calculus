import type { StageStatus } from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'vapor' | 'flame' | 'smoke' | 'spark';
}

interface Star {
  u: number;
  v: number;
  r: number;
  phase: number;
  speed: number;
}

export class LaunchpadRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width = 360;
  private height = 480;
  private dpr = 1;

  private bgImg: HTMLImageElement | null = null;
  private gantryImg: HTMLImageElement | null = null;
  private rocketImg: HTMLImageElement | null = null;
  private satImg: HTMLImageElement | null = null;

  private time = 0;
  private vaporAcc = 0;
  private particles: Particle[] = [];
  private readonly stars: Star[] = [];

  private stageStatus: [StageStatus, StageStatus, StageStatus, StageStatus] = [
    'active',
    'locked',
    'locked',
    'locked',
  ];
  private launchActive = false;
  private launchTime = 0; // seconds since liftoff sequence started
  private onLaunchComplete?: () => void;
  private launchCompleteFired = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for launchpad canvas');
    }
    this.ctx = ctx;

    // Deterministic twinkling starfield
    for (let i = 0; i < 42; i++) {
      const seed = (i * 9301 + 49297) % 233280;
      const u = (seed % 1000) / 1000;
      const v = ((seed * 7) % 520) / 1000;
      this.stars.push({
        u,
        v,
        r: 0.8 + (i % 3) * 0.55,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 1.2 + (i % 4) * 0.45,
      });
    }

    this.loadImages();
    this.resize();
  }

  private loadImages(): void {
    const load = (src: string, assign: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => assign(img);
      img.src = src;
    };
    load('assets/backgrounds/launchpad_bg.png', (img) => { this.bgImg = img; });
    load('assets/sprites/gantry_tower.png', (img) => { this.gantryImg = img; });
    load('assets/sprites/microsat_rocket.png', (img) => { this.rocketImg = img; });
    load('assets/sprites/orbital_satellite.png', (img) => { this.satImg = img; });
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.max(1, Math.round(rect.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * this.dpr));
  }

  setStageStatus(status: [StageStatus, StageStatus, StageStatus, StageStatus]): void {
    this.stageStatus = [...status] as [StageStatus, StageStatus, StageStatus, StageStatus];
  }

  startLaunch(onComplete: () => void): void {
    this.launchActive = true;
    this.launchTime = 0;
    this.launchCompleteFired = false;
    this.onLaunchComplete = onComplete;
  }

  resetForMission(): void {
    this.launchActive = false;
    this.launchTime = 0;
    this.launchCompleteFired = false;
    this.particles = [];
  }

  getLaunchProgress(): number {
    if (!this.launchActive) return 0;
    return Math.min(1, this.launchTime / 4.8);
  }

  step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    const padY = this.height * 0.84;
    const rocketX = this.width * 0.56;
    const rocketH = Math.min(this.height * 0.44, this.width * 0.68);

    // Cryo vapor wisps once Stage 3 (fuel tank) is verified, or lightly during idle
    const fuelLoaded = this.stageStatus[2] === 'verified';
    this.vaporAcc += clampedDt * (fuelLoaded ? 14 : 4);
    if (!this.launchActive || this.launchTime < 1.2) {
      while (this.vaporAcc >= 1) {
        this.vaporAcc -= 1;
        this.particles.push({
          x: rocketX + (Math.random() - 0.5) * 14,
          y: padY - rocketH * (0.35 + Math.random() * 0.25),
          vx: 14 + Math.random() * 20,
          vy: -6 - Math.random() * 10,
          size: fuelLoaded ? 5 + Math.random() * 7 : 3 + Math.random() * 4,
          alpha: fuelLoaded ? 0.36 : 0.16,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.7,
          kind: 'vapor',
        });
      }
    }

    if (this.launchActive) {
      this.launchTime += clampedDt;

      // Ignition & liftoff exhaust particles
      const liftT = Math.max(0, this.launchTime - 0.9);
      const liftY = padY - Math.pow(liftT, 2.35) * (this.height * 0.26);

      if (this.launchTime >= 0.4 && liftY > -rocketH) {
        const intensity = this.launchTime < 0.9 ? 14 : 28;
        for (let i = 0; i < intensity * clampedDt * 2.5; i++) {
          this.particles.push({
            x: rocketX + (Math.random() - 0.5) * 16,
            y: Math.min(padY, liftY + 2),
            vx: (Math.random() - 0.5) * (this.launchTime < 1.2 ? 90 : 34),
            vy: 85 + Math.random() * 110,
            size: 6 + Math.random() * 10,
            alpha: 0.95,
            life: 0,
            maxLife: 0.32 + Math.random() * 0.24,
            kind: 'flame',
          });
        }
        // Billowing pad smoke
        if (this.launchTime < 2.2) {
          for (let i = 0; i < 12 * clampedDt * 2; i++) {
            const side = Math.random() < 0.5 ? -1 : 1;
            this.particles.push({
              x: rocketX + side * (8 + Math.random() * 20),
              y: padY - 4 + Math.random() * 8,
              vx: side * (35 + Math.random() * 65),
              vy: -12 - Math.random() * 22,
              size: 10 + Math.random() * 16,
              alpha: 0.48,
              life: 0,
              maxLife: 1.0 + Math.random() * 0.8,
              kind: 'smoke',
            });
          }
        }
      }

      if (this.launchTime >= 4.4 && !this.launchCompleteFired) {
        this.launchCompleteFired = true;
        this.onLaunchComplete?.();
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      if (p.kind === 'smoke' || p.kind === 'vapor') {
        p.size += clampedDt * 12;
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle camera shake during ignition & liftoff
    if (this.launchActive && this.launchTime > 0.45 && this.launchTime < 2.7) {
      const mag = (1 - Math.abs(this.launchTime - 1.35) / 1.4) * 4.5;
      if (mag > 0) {
        ctx.translate(
          (Math.sin(this.time * 73) * mag),
          (Math.cos(this.time * 61) * mag)
        );
      }
    }

    // 1. Background image (cover fit)
    if (this.bgImg) {
      const imgAspect = this.bgImg.width / this.bgImg.height;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        oy = (h - drawH) * 0.72;
      } else {
        drawW = h * imgAspect;
        ox = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#070e1c');
      grad.addColorStop(0.75, '#11243f');
      grad.addColorStop(1, '#182b44');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Twinkling stars in upper sky
    for (const st of this.stars) {
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * st.speed + st.phase));
      ctx.fillStyle = `rgba(218, 240, 255, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.u * w, st.v * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const padY = h * 0.84;
    const rocketX = w * 0.56;
    const rocketH = Math.min(h * 0.44, w * 0.68);
    const rocketW = rocketH * 0.25;

    // 3. Stage 2 verified: Parabolic trajectory guidance arc in sky
    if (this.stageStatus[1] === 'verified') {
      ctx.save();
      ctx.strokeStyle = this.stageStatus[3] === 'verified'
        ? 'rgba(34, 229, 138, 0.55)'
        : 'rgba(56, 217, 245, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.time * 24;
      ctx.beginPath();
      ctx.moveTo(rocketX, padY - rocketH * 0.85);
      ctx.quadraticCurveTo(rocketX + w * 0.08, h * 0.14, w * 0.88, h * 0.12);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Gantry tower on the left of the rocket
    const gantryH = rocketH * 1.05;
    const gantryW = gantryH * 0.5;
    const gantryX = rocketX - rocketW * 0.55 - gantryW * 0.72;
    const gantryY = padY - gantryH + 4;
    if (this.gantryImg) {
      ctx.drawImage(this.gantryImg, gantryX, gantryY, gantryW, gantryH);
    }

    // Gantry top beacon glow
    const allGreen = this.stageStatus[3] === 'verified';
    const beaconPulse = 0.5 + 0.5 * Math.sin(this.time * (allGreen ? 8 : 3.2));
    ctx.fillStyle = allGreen
      ? `rgba(34, 229, 138, ${(0.35 + beaconPulse * 0.55).toFixed(2)})`
      : `rgba(247, 181, 56, ${(0.3 + beaconPulse * 0.5).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(gantryX + gantryW * 0.38, gantryY + 6, 7 + beaconPulse * 3, 0, Math.PI * 2);
    ctx.fill();

    // 5. Rocket position (standing on pad or accelerating into sky)
    let liftOffset = 0;
    let tilt = 0;
    if (this.launchActive && this.launchTime > 0.9) {
      const liftT = this.launchTime - 0.9;
      liftOffset = Math.pow(liftT, 2.35) * (h * 0.26);
      tilt = Math.min(0.16, liftT * 0.045);
    }

    // Ignition ambient glow on pad
    if (this.launchActive && this.launchTime >= 0.4 && liftOffset < h * 0.8) {
      const glowR = 55 + Math.sin(this.time * 40) * 10;
      const g = ctx.createRadialGradient(rocketX, padY, 4, rocketX, padY, glowR);
      g.addColorStop(0, 'rgba(255, 225, 130, 0.85)');
      g.addColorStop(0.45, 'rgba(255, 130, 45, 0.35)');
      g.addColorStop(1, 'rgba(255, 100, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rocketX, padY, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Particles behind/around rocket
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const a = p.alpha * (1 - t);
      if (p.kind === 'flame') {
        ctx.fillStyle = t < 0.35
          ? `rgba(255, 248, 205, ${a.toFixed(2)})`
          : t < 0.7
            ? `rgba(255, 155, 48, ${a.toFixed(2)})`
            : `rgba(220, 68, 36, ${a.toFixed(2)})`;
      } else if (p.kind === 'smoke') {
        ctx.fillStyle = `rgba(195, 212, 232, ${a.toFixed(2)})`;
      } else {
        ctx.fillStyle = `rgba(165, 232, 255, ${a.toFixed(2)})`;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Rocket Sprite
    const rCenterY = padY - liftOffset - rocketH * 0.5;
    if (rCenterY + rocketH > -40 && this.rocketImg) {
      ctx.save();
      ctx.translate(rocketX + liftOffset * 0.08, rCenterY);
      ctx.rotate(tilt);
      ctx.drawImage(this.rocketImg, -rocketW * 0.5, -rocketH * 0.5, rocketW, rocketH);

      // Stage 1 verified: subtle payload fairing telemetry ring
      if (this.stageStatus[0] === 'verified' && !this.launchActive) {
        const scan = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(this.time * 4));
        ctx.strokeStyle = `rgba(56, 217, 245, ${(scan * 0.75).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(-rocketW * 0.32, -rocketH * 0.34, rocketW * 0.64, rocketH * 0.12);
      }
      ctx.restore();
    }

    // 8. Orbital Satellite Deployment Banner in upper sky after rocket climbs away
    if (this.launchActive && this.launchTime > 2.4 && this.satImg) {
      const deployT = Math.min(1, (this.launchTime - 2.4) / 1.4);
      const ease = 1 - Math.pow(1 - deployT, 3);
      const satW = Math.min(w * 0.54, 190);
      const satH = satW * (this.satImg.height / this.satImg.width);
      const satX = w * 0.5;
      const satY = h * 0.28 + Math.sin(this.time * 2.4) * 5;

      // Pulsing emerald orbital telemetry rings
      ctx.save();
      ctx.strokeStyle = `rgba(34, 229, 138, ${(0.55 * ease).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      const ringR = 26 + ((this.time * 32) % 46);
      ctx.beginPath();
      ctx.arc(satX, satY, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = ease;
      ctx.drawImage(this.satImg, satX - satW * 0.5, satY - satH * 0.5, satW, satH);
      ctx.restore();
    }

    // 9. Ignition Countdown callout on launchpad canvas
    if (this.launchActive && this.launchTime < 1.8) {
      let label = 'IGNITION';
      if (this.launchTime < 0.35) label = 'T - 3';
      else if (this.launchTime < 0.65) label = 'T - 2';
      else if (this.launchTime < 0.92) label = 'T - 1';
      else label = 'LIFTOFF!';

      ctx.save();
      ctx.font = '700 22px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(7, 13, 24, 0.72)';
      ctx.fillRect(w * 0.5 - 78, h * 0.18 - 22, 156, 32);
      ctx.strokeStyle = '#22e58a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w * 0.5 - 78, h * 0.18 - 22, 156, 32);
      ctx.fillStyle = '#22e58a';
      ctx.fillText(label, w * 0.5, h * 0.18 + 2);
      ctx.restore();
    }

    ctx.restore();
  }
}
