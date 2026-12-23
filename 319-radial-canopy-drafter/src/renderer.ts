import {
  degToRad,
  formatAngle,
  MAX_ANGLE_DEG,
  MAX_RADIUS,
  MIN_ANGLE_DEG,
  MIN_RADIUS,
} from './orders';
import type {
  ArchitecturalOrder,
  CheckmarkParticle,
  DraftStreak,
  GameState,
  RoofGapEffect,
  StadiumLight,
} from './types';

export type DragHandleKind = 'none' | 'radius' | 'angle';

const NUM_STADIUM_LIGHTS = 16;

export class StadiumRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 800;
  private height = 600;
  private dpr = 1;
  private cx = 400;
  private cy = 300;
  private maxStadiumPx = 220;
  private time = 0;

  private lights: StadiumLight[] = [];
  private particles: CheckmarkParticle[] = [];
  private draftStreaks: DraftStreak[] = [];
  private onLightIgnited?: () => void;

  public roofGap: RoofGapEffect = {
    active: false,
    timer: 0,
    maxTimer: 3.4,
    confusedArcSector: false,
    gapSeverity: 0.7,
    message: '',
  };

  constructor(canvas: HTMLCanvasElement, onLightIgnited?: () => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;
    this.onLightIgnited = onLightIgnited;
    this.initLights();
    this.initDraftStreaks();
  }

  private initLights(): void {
    this.lights = [];
    for (let i = 0; i < NUM_STADIUM_LIGHTS; i++) {
      this.lights.push({
        index: i,
        angleRad: (i / NUM_STADIUM_LIGHTS) * Math.PI * 2 - Math.PI / 2,
        lit: false,
        intensity: 0,
        igniteDelay: 0,
      });
    }
  }

  private initDraftStreaks(): void {
    this.draftStreaks = [];
    for (let i = 0; i < 18; i++) {
      this.draftStreaks.push({
        angleOffset: (i + 0.5) / 18,
        radialProgress: (i * 0.19) % 1,
        speed: 0.55 + (i % 5) * 0.12,
        length: 0.16 + (i % 3) * 0.05,
        alpha: 0.65 + (i % 4) * 0.08,
      });
    }
  }

  public resetLights(): void {
    for (const l of this.lights) {
      l.lit = false;
      l.intensity = 0;
      l.igniteDelay = 0;
    }
    this.particles = [];
    this.roofGap.active = false;
    this.roofGap.timer = 0;
  }

  public resize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect ? rect.width : window.innerWidth));
    const h = Math.max(220, Math.floor(rect ? rect.height : window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;

    // Center stadium slightly below top HUD strip on compact screens
    const topSafe = h < 450 ? 28 : 42;
    const bottomSafe = 24;
    const availH = h - topSafe - bottomSafe;
    const availW = w - 36;
    this.cx = w * 0.5;
    this.cy = topSafe + availH * 0.52;
    this.maxStadiumPx = Math.max(78, Math.min(availW, availH) * 0.43);
  }

  public radiusMetersToPx(meters: number): number {
    // Map 20..60m to 44%..98% of maxStadiumPx so ring scales visibly and clearly
    const t = (meters - MIN_RADIUS) / (MAX_RADIUS - MIN_RADIUS);
    return this.maxStadiumPx * (0.46 + t * 0.52);
  }

  public pxToRadiusMeters(px: number): number {
    const norm = (px / this.maxStadiumPx - 0.46) / 0.52;
    const raw = MIN_RADIUS + norm * (MAX_RADIUS - MIN_RADIUS);
    const snapped = Math.round(raw / 2) * 2;
    return Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, snapped));
  }

  public getHandlePositions(order: ArchitecturalOrder, radius: number, angleDeg: number): {
    radiusHandle: { x: number; y: number };
    angleHandle: { x: number; y: number };
  } {
    const startRad = degToRad(order.bayStartDeg);
    const sweepRad = degToRad(angleDeg);
    const midRad = startRad + sweepRad * 0.5;
    const endRad = startRad + sweepRad;
    const rPx = this.radiusMetersToPx(radius);

    return {
      radiusHandle: {
        x: this.cx + Math.cos(midRad) * rPx,
        y: this.cy + Math.sin(midRad) * rPx,
      },
      angleHandle: {
        x: this.cx + Math.cos(endRad) * rPx,
        y: this.cy + Math.sin(endRad) * rPx,
      },
    };
  }

  public hitTestHandle(
    clientX: number,
    clientY: number,
    order: ArchitecturalOrder,
    radius: number,
    angleDeg: number,
  ): DragHandleKind {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const { radiusHandle, angleHandle } = this.getHandlePositions(order, radius, angleDeg);
    const hitRadius = 26;

    const dAngle = Math.hypot(x - angleHandle.x, y - angleHandle.y);
    if (dAngle <= hitRadius) return 'angle';

    const dRadius = Math.hypot(x - radiusHandle.x, y - radiusHandle.y);
    if (dRadius <= hitRadius) return 'radius';

    return 'none';
  }

  public pointerToRadius(clientX: number, clientY: number): number {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dist = Math.hypot(x - this.cx, y - this.cy);
    return this.pxToRadiusMeters(dist);
  }

  public pointerToAngleDeg(clientX: number, clientY: number, bayStartDeg: number): number {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ptrDeg = (Math.atan2(y - this.cy, x - this.cx) * 180) / Math.PI;
    let delta = (ptrDeg - bayStartDeg) % 360;
    if (delta < 0) delta += 360;
    if (delta > 300) delta = MIN_ANGLE_DEG;
    const snapped = Math.round(delta / 5) * 5;
    return Math.max(MIN_ANGLE_DEG, Math.min(MAX_ANGLE_DEG, snapped));
  }

  public triggerCompletionCelebration(
    order: ArchitecturalOrder,
    radius: number,
    angleDeg: number,
    completedCount: number,
  ): void {
    this.roofGap.active = false;
    this.roofGap.timer = 0;

    // Spawn green blueprint checkmark construction confetti rising from the wedge
    const startRad = degToRad(order.bayStartDeg);
    const sweepRad = degToRad(angleDeg);
    const rPx = this.radiusMetersToPx(radius);
    const innerPx = this.maxStadiumPx * 0.34;

    for (let i = 0; i < 18; i++) {
      const a = startRad + Math.random() * sweepRad;
      const dist = innerPx + Math.random() * (rPx - innerPx);
      const px = this.cx + Math.cos(a) * dist;
      const py = this.cy + Math.sin(a) * dist;
      this.particles.push({
        x: px,
        y: py,
        vx: (Math.random() - 0.5) * 26,
        vy: -(48 + Math.random() * 56),
        size: i < 11 ? 14 + Math.random() * 6 : 4 + Math.random() * 4,
        alpha: 1,
        life: 0,
        maxLife: 1.45 + Math.random() * 0.75,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 10 + Math.random() * 14,
        kind: i < 11 ? 'check' : 'spark',
      });
    }

    // Sequentially ignite stadium floodlights around the ring!
    // Light up 2 new lights per completed order (16 lights total across 8 orders),
    // prioritizing towers closest to the completed wedge.
    const targetLitCount = Math.min(NUM_STADIUM_LIGHTS, completedCount * 2);
    const unlit = this.lights.filter((l) => !l.lit);
    const midRad = startRad + sweepRad * 0.5;
    unlit.sort((a, b) => {
      const da = Math.abs(Math.atan2(Math.sin(a.angleRad - midRad), Math.cos(a.angleRad - midRad)));
      const db = Math.abs(Math.atan2(Math.sin(b.angleRad - midRad), Math.cos(b.angleRad - midRad)));
      return da - db;
    });

    const toIgnite = Math.max(2, targetLitCount - (NUM_STADIUM_LIGHTS - unlit.length));
    for (let i = 0; i < Math.min(toIgnite, unlit.length); i++) {
      unlit[i].lit = true;
      unlit[i].igniteDelay = i * 0.16;
    }
  }

  public triggerRoofGap(confusedArcSector: boolean, message: string): void {
    this.roofGap = {
      active: true,
      timer: 4.2,
      maxTimer: 4.2,
      confusedArcSector,
      gapSeverity: confusedArcSector ? 1.0 : 0.65,
      message,
    };
  }

  public clearRoofGap(): void {
    this.roofGap.active = false;
    this.roofGap.timer = 0;
  }

  public update(dt: number): void {
    this.time += dt;

    // Update stadium floodlights
    for (const light of this.lights) {
      if (light.lit) {
        if (light.igniteDelay > 0) {
          light.igniteDelay -= dt;
          if (light.igniteDelay <= 0) {
            light.igniteDelay = 0;
            this.onLightIgnited?.();
          }
        } else if (light.intensity < 1) {
          light.intensity = Math.min(1, light.intensity + dt * 3.2);
        }
      }
    }

    // Update roof gap draft animation
    if (this.roofGap.active) {
      this.roofGap.timer = Math.max(0, this.roofGap.timer - dt);
      for (const s of this.draftStreaks) {
        s.radialProgress = (s.radialProgress + dt * s.speed) % 1;
      }
      if (this.roofGap.timer <= 0) {
        this.roofGap.active = false;
      }
    }

    // Update floating green blueprint checkmark confetti
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += (p.vx + Math.sin(this.time * 4 + p.swayPhase) * p.swayAmp) * dt;
      p.y += p.vy * dt;
      p.vy *= 0.985;
      const progress = p.life / p.maxLife;
      p.alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
    }
  }

  public render(state: GameState, activeOrder: ArchitecturalOrder | null, hoveredHandle: DragHandleKind): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBlueprintBackdrop(ctx);
    this.drawAerialStadiumBase(ctx);

    if (state.screen === 'title') {
      this.drawTitleAttractWedge(ctx);
    } else {
      // Draw permanently installed completed canopy wedges
      for (const w of state.completedWedges) {
        this.drawCompletedWedge(ctx, w.bayStartDeg, w.radius, w.angleDeg, w.orderType);
      }

      // Draw currently drafted wedge
      if (activeOrder && state.screen === 'playing') {
        this.drawActiveDraftWedge(ctx, state, activeOrder, hoveredHandle);
      }
    }

    // Draw stadium floodlight towers & warm light cones
    this.drawStadiumLights(ctx, state.screen === 'title');

    // Draw construction confetti (green blueprint checkmarks)
    this.drawParticles(ctx);

    // Draw subtle architectural scale bar & compass label
    this.drawBlueprintAnnotations(ctx, state);

    ctx.restore();
  }

  private drawBlueprintBackdrop(ctx: CanvasRenderingContext2D): void {
    const grad = ctx.createRadialGradient(
      this.cx,
      this.cy,
      this.maxStadiumPx * 0.15,
      this.cx,
      this.cy,
      Math.max(this.width, this.height) * 0.78,
    );
    grad.addColorStop(0, '#12253e');
    grad.addColorStop(0.6, '#0c1829');
    grad.addColorStop(1, '#07101c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle architectural blueprint grid (minor + major)
    const minorStep = 24;
    const majorStep = minorStep * 4;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = this.cx % minorStep; x < this.width; x += minorStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = this.cy % minorStep; y < this.height; y += minorStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = this.cx % majorStep; x < this.width; x += majorStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = this.cy % majorStep; y < this.height; y += majorStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Subtle center datum crosshairs
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(this.cx - this.maxStadiumPx * 1.18, this.cy);
    ctx.lineTo(this.cx + this.maxStadiumPx * 1.18, this.cy);
    ctx.moveTo(this.cx, this.cy - this.maxStadiumPx * 1.18);
    ctx.lineTo(this.cx, this.cy + this.maxStadiumPx * 1.18);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private drawAerialStadiumBase(ctx: CanvasRenderingContext2D): void {
    const outerR = this.maxStadiumPx * 1.03;
    const concourseR = this.maxStadiumPx * 0.96;
    const midTierR = this.maxStadiumPx * 0.68;
    const innerBowlR = this.maxStadiumPx * 0.42;
    const pitchR = this.maxStadiumPx * 0.31;

    // Outer stadium shadow / foundation ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, outerR + 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(3, 8, 18, 0.55)';
    ctx.fill();

    // Main circular stadium concrete deck
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = '#142336';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Concentric seating bowl rings
    const ringRadii = [0.96, 0.86, 0.77, 0.68, 0.58, 0.5, 0.42];
    ringRadii.forEach((factor, idx) => {
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, this.maxStadiumPx * factor, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 0 || idx === 3 || idx === 6
          ? 'rgba(125, 211, 252, 0.30)'
          : 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = idx === 0 ? 1.5 : 1;
      ctx.stroke();
    });

    // Radial structural ribs / seating aisles (24 bays)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(this.cx + Math.cos(a) * innerBowlR, this.cy + Math.sin(a) * innerBowlR);
      ctx.lineTo(this.cx + Math.cos(a) * concourseR, this.cy + Math.sin(a) * concourseR);
      ctx.stroke();
    }

    // Subtle radius guide ticks (20m, 30m, 40m, 50m, 60m)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.setLineDash([3, 4]);
    for (const rM of [20, 30, 40, 50, 60]) {
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, this.radiusMetersToPx(rM), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Inner bowl apron
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, innerBowlR, 0, Math.PI * 2);
    ctx.fillStyle = '#0e2030';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Aerial stadium turf field (clean architectural emerald)
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, pitchR, 0, Math.PI * 2);
    const turfGrad = ctx.createRadialGradient(this.cx, this.cy, 4, this.cx, this.cy, pitchR);
    turfGrad.addColorStop(0, '#134e4a');
    turfGrad.addColorStop(1, '#0d3636');
    ctx.fillStyle = turfGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Crisp pitch field markings inside the circle
    const fieldW = pitchR * 1.28;
    const fieldH = pitchR * 0.84;
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(this.cx - fieldW * 0.5, this.cy - fieldH * 0.5, fieldW, fieldH);
    // Halfway line & center circle
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy - fieldH * 0.5);
    ctx.lineTo(this.cx, this.cy + fieldH * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, pitchR * 0.22, 0, Math.PI * 2);
    ctx.stroke();

    // Outer compass degree ticks every 15 degrees
    const tickInner = outerR + 3;
    for (let deg = 0; deg < 360; deg += 15) {
      const a = degToRad(deg - 90);
      const isMajor = deg % 45 === 0;
      const tickOuter = outerR + (isMajor ? 11 : 6);
      ctx.strokeStyle = isMajor ? 'rgba(125, 211, 252, 0.5)' : 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = isMajor ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(this.cx + Math.cos(a) * tickInner, this.cy + Math.sin(a) * tickInner);
      ctx.lineTo(this.cx + Math.cos(a) * tickOuter, this.cy + Math.sin(a) * tickOuter);
      ctx.stroke();
    }

    // Center datum pin
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    // Subtle mid-tier structural highlight
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, midTierR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.08)';
    ctx.stroke();

    ctx.restore();
  }

  private drawTitleAttractWedge(ctx: CanvasRenderingContext2D): void {
    const sweepDeg = 75 + Math.sin(this.time * 0.8) * 25;
    const startDeg = -90 + this.time * 18;
    const startRad = degToRad(startDeg);
    const endRad = degToRad(startDeg + sweepDeg);
    const rPx = this.radiusMetersToPx(46 + Math.sin(this.time * 1.1) * 6);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy);
    ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
    ctx.closePath();

    const grad = ctx.createRadialGradient(this.cx, this.cy, 10, this.cx, this.cy, rPx);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
    grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.28)');
    grad.addColorStop(1, 'rgba(125, 211, 252, 0.45)');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
    ctx.stroke();

    // Secondary completed aesthetic wedge opposite
    this.drawCompletedWedge(ctx, startDeg + 155, 42, 65, 'both');
    ctx.restore();
  }

  private drawCompletedWedge(
    ctx: CanvasRenderingContext2D,
    bayStartDeg: number,
    radius: number,
    angleDeg: number,
    orderType: 'arc' | 'sector' | 'both',
  ): void {
    const startRad = degToRad(bayStartDeg);
    const endRad = degToRad(bayStartDeg + angleDeg);
    const rPx = this.radiusMetersToPx(radius);

    ctx.save();
    // Translucent emerald-teal finished architectural canopy
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy);
    ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
    ctx.closePath();
    ctx.fillStyle =
      orderType === 'arc' ? 'rgba(52, 211, 153, 0.12)' : 'rgba(52, 211, 153, 0.24)';
    ctx.fill();

    ctx.strokeStyle = 'rgba(110, 231, 183, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Finished outer railing arc
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = orderType === 'sector' ? 2 : 3.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawActiveDraftWedge(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    order: ArchitecturalOrder,
    hoveredHandle: DragHandleKind,
  ): void {
    const startRad = degToRad(order.bayStartDeg);
    const sweepRad = degToRad(state.angleDeg);
    const endRad = startRad + sweepRad;
    const budgetRad = startRad + degToRad(order.budgetLimitDeg);
    const rPx = this.radiusMetersToPx(state.radius);
    const overBudget = state.angleDeg > order.budgetLimitDeg;

    ctx.save();

    // 1. Subtle budget limit boundary ray on the stadium blueprint
    const budgetRayR = this.maxStadiumPx * 1.07;
    ctx.strokeStyle = overBudget ? 'rgba(248, 113, 113, 0.85)' : 'rgba(251, 191, 36, 0.42)';
    ctx.lineWidth = overBudget ? 2 : 1.3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy);
    ctx.lineTo(
      this.cx + Math.cos(budgetRad) * budgetRayR,
      this.cy + Math.sin(budgetRad) * budgetRayR,
    );
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Main glowing translucent canopy sector wedge
    const mainEndRad = overBudget ? budgetRad : endRad;

    if (this.roofGap.active) {
      this.drawFracturedRoofGapWedge(ctx, startRad, endRad, rPx);
    } else {
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.arc(this.cx, this.cy, rPx, startRad, mainEndRad);
      ctx.closePath();

      const wedgeGrad = ctx.createRadialGradient(this.cx, this.cy, 8, this.cx, this.cy, rPx);
      if (order.orderType === 'arc') {
        wedgeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.06)');
        wedgeGrad.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
      } else {
        wedgeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
        wedgeGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.34)');
        wedgeGrad.addColorStop(1, 'rgba(125, 211, 252, 0.48)');
      }
      ctx.fillStyle = wedgeGrad;
      ctx.fill();

      // Architectural truss ribs inside the canopy wedge
      const numRibs = Math.max(2, Math.round(state.angleDeg / 20));
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
      ctx.lineWidth = 1;
      for (let i = 1; i < numRibs; i++) {
        const ribA = startRad + (i / numRibs) * (mainEndRad - startRad);
        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.lineTo(this.cx + Math.cos(ribA) * rPx, this.cy + Math.sin(ribA) * rPx);
        ctx.stroke();
      }
    }

    // 3. Over-budget angular overrun zone (crimson warning sector!)
    if (overBudget && !this.roofGap.active) {
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.arc(this.cx, this.cy, rPx, budgetRad, endRad);
      ctx.closePath();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.36)';
      ctx.fill();

      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Over-budget arc rim
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, rPx, budgetRad, endRad);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    // 4. Radial boundary edges (r arms)
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy);
    ctx.lineTo(this.cx + Math.cos(startRad) * rPx, this.cy + Math.sin(startRad) * rPx);
    ctx.moveTo(this.cx, this.cy);
    ctx.lineTo(this.cx + Math.cos(endRad) * rPx, this.cy + Math.sin(endRad) * rPx);
    ctx.stroke();

    // 5. Curved outer-wall railing (Arc Length s) luminous rim
    if (!this.roofGap.active) {
      ctx.save();
      const highlightArc = order.orderType === 'arc' || order.orderType === 'both';
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, rPx, startRad, mainEndRad);
      ctx.strokeStyle = highlightArc ? '#fbbf24' : '#38bdf8';
      ctx.lineWidth = highlightArc ? 5.5 : 3;
      ctx.shadowColor = highlightArc ? 'rgba(251, 191, 36, 0.75)' : 'rgba(56, 189, 248, 0.65)';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();

      // Outer railing stanchion dots along arc
      if (highlightArc) {
        const posts = Math.max(3, Math.round(state.angleDeg / 12));
        ctx.fillStyle = '#fef3c7';
        for (let i = 0; i <= posts; i++) {
          const pa = startRad + (i / posts) * (mainEndRad - startRad);
          ctx.beginPath();
          ctx.arc(this.cx + Math.cos(pa) * rPx, this.cy + Math.sin(pa) * rPx, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 6. Central angle arc indicator near center
    const thetaArcR = Math.min(44, rPx * 0.34);
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, thetaArcR, startRad, endRad);
    ctx.strokeStyle = overBudget ? '#f87171' : '#fde68a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 7. Crisp architectural measurement callouts on canvas
    const midRad = startRad + sweepRad * 0.5;
    const labelAngleR = thetaArcR + 18;
    const ax = this.cx + Math.cos(midRad) * labelAngleR;
    const ay = this.cy + Math.sin(midRad) * labelAngleR;
    this.drawCalloutPill(
      ctx,
      ax,
      ay,
      `θ = ${formatAngle(state.angleDeg, state.unit, true)}`,
      overBudget ? '#ef4444' : '#fde68a',
    );

    // Radius callout offset slightly outside the start arm so it never overlaps θ
    const rLabelDist = rPx * 0.62;
    const perpRad = startRad - Math.PI * 0.5;
    const rx = this.cx + Math.cos(startRad) * rLabelDist + Math.cos(perpRad) * 24;
    const ry = this.cy + Math.sin(startRad) * rLabelDist + Math.sin(perpRad) * 24;
    this.drawCalloutPill(ctx, rx, ry, `r = ${state.radius}m`, '#7dd3fc');

    // Over-budget warning badge if exceeding client budget
    if (overBudget && !this.roofGap.active) {
      const overDeg = Math.round(state.angleDeg - order.budgetLimitDeg);
      const overMid = (budgetRad + endRad) * 0.5;
      const ox = this.cx + Math.cos(overMid) * (rPx + 26);
      const oy = this.cy + Math.sin(overMid) * (rPx + 26);
      this.drawCalloutPill(ctx, ox, oy, `+${overDeg}° OVER BUDGET`, '#fca5a5', '#7f1d1d');
    }

    // 8. Interactive drag handles (Radius r & Angle θ)
    const { radiusHandle, angleHandle } = this.getHandlePositions(order, state.radius, state.angleDeg);
    this.drawDragHandle(ctx, radiusHandle.x, radiusHandle.y, 'r', '#38bdf8', hoveredHandle === 'radius');
    this.drawDragHandle(ctx, angleHandle.x, angleHandle.y, 'θ', '#fbbf24', hoveredHandle === 'angle');

    ctx.restore();
  }

  private drawFracturedRoofGapWedge(
    ctx: CanvasRenderingContext2D,
    startRad: number,
    endRad: number,
    rPx: number,
  ): void {
    const panels = 4;
    const totalSweep = endRad - startRad;
    const gapFraction = 0.24 * this.roofGap.gapSeverity;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 10);

    // Draw separated, mis-sized canopy panels leaving visible dark roof gaps
    for (let i = 0; i < panels; i++) {
      const pStart = startRad + (i / panels) * totalSweep + (totalSweep / panels) * (gapFraction * 0.5);
      const pEnd = startRad + ((i + 1) / panels) * totalSweep - (totalSweep / panels) * (gapFraction * 0.5);
      // Slight radial stagger to emphasize mis-sized roof geometry
      const panelR = rPx * (i % 2 === 0 ? 0.94 : 1.04);

      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.arc(this.cx, this.cy, panelR, pStart, pEnd);
      ctx.closePath();
      ctx.fillStyle = 'rgba(248, 113, 113, 0.28)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(252, 165, 165, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Draw animated draft wind streamlines rushing through the roof gap between panels!
      if (i < panels - 1) {
        const gapAngle = startRad + ((i + 1) / panels) * totalSweep;
        // Dark gap seam highlight
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + pulse * 0.35})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(this.cx + Math.cos(gapAngle) * (this.maxStadiumPx * 0.36), this.cy + Math.sin(gapAngle) * (this.maxStadiumPx * 0.36));
        ctx.lineTo(this.cx + Math.cos(gapAngle) * (rPx * 1.05), this.cy + Math.sin(gapAngle) * (rPx * 1.05));
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Swirling wind draft streaks blowing inward through the gaps
    for (const s of this.draftStreaks) {
      const a = startRad + s.angleOffset * totalSweep;
      const rStart = rPx * (1.06 - s.radialProgress * 0.68);
      const rEnd = Math.max(this.maxStadiumPx * 0.22, rStart - rPx * s.length);
      const wobble = Math.sin(this.time * 9 + s.angleOffset * 18) * 0.04;

      ctx.strokeStyle = `rgba(224, 242, 254, ${s.alpha * (1 - s.radialProgress * 0.5)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.cx + Math.cos(a) * rStart, this.cy + Math.sin(a) * rStart);
      ctx.quadraticCurveTo(
        this.cx + Math.cos(a + wobble) * ((rStart + rEnd) * 0.5),
        this.cy + Math.sin(a + wobble) * ((rStart + rEnd) * 0.5),
        this.cx + Math.cos(a) * rEnd,
        this.cy + Math.sin(a) * rEnd,
      );
      ctx.stroke();
    }

    // High-contrast ROOF GAP callout
    const midRad = (startRad + endRad) * 0.5;
    const gx = this.cx + Math.cos(midRad) * (rPx * 0.72);
    const gy = this.cy + Math.sin(midRad) * (rPx * 0.72);
    this.drawCalloutPill(ctx, gx, gy, 'ROOF GAP — DRAFT LEAK', '#fef2f2', '#b91c1c');
  }

  private drawDragHandle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    glyph: string,
    color: string,
    active: boolean,
  ): void {
    ctx.save();
    const rad = active ? 13 : 10.5;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fillStyle = '#091322';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = active ? 3 : 2.2;
    ctx.shadowColor = color;
    ctx.shadowBlur = active ? 12 : 6;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.font = '700 11px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x, y + 0.5);
    ctx.restore();
  }

  private drawCalloutPill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    textColor: string,
    bgColor = 'rgba(9, 18, 32, 0.88)',
  ): void {
    ctx.save();
    ctx.font = '700 11px "SpaceMono", monospace';
    const metrics = ctx.measureText(text);
    const padX = 7;
    const boxW = metrics.width + padX * 2;
    const boxH = 20;

    // Keep pill inside canvas bounds
    const clampedX = Math.max(boxW * 0.5 + 8, Math.min(this.width - boxW * 0.5 - 8, x));
    const clampedY = Math.max(boxH * 0.5 + 48, Math.min(this.height - boxH * 0.5 - 24, y));

    ctx.fillStyle = bgColor;
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(clampedX - boxW * 0.5, clampedY - boxH * 0.5, boxW, boxH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, clampedX, clampedY + 0.5);
    ctx.restore();
  }

  private drawStadiumLights(ctx: CanvasRenderingContext2D, attractMode: boolean): void {
    const towerR = this.maxStadiumPx * 1.03;

    for (const light of this.lights) {
      const lx = this.cx + Math.cos(light.angleRad) * towerR;
      const ly = this.cy + Math.sin(light.angleRad) * towerR;
      const attractGlow = attractMode
        ? 0.28 + 0.22 * Math.sin(this.time * 2.2 + light.index * 0.6)
        : 0;
      const intensity = attractMode ? attractGlow : light.intensity;

      // Illuminated stadium floodlight cone pointing inward over the stadium bowl
      if (intensity > 0.02) {
        ctx.save();
        const inwardAngle = light.angleRad + Math.PI;
        const coneLen = this.maxStadiumPx * 0.72;
        const spread = 0.24;

        const coneGrad = ctx.createRadialGradient(lx, ly, 2, lx, ly, coneLen);
        coneGrad.addColorStop(0, `rgba(254, 249, 195, ${0.42 * intensity})`);
        coneGrad.addColorStop(0.5, `rgba(253, 224, 71, ${0.15 * intensity})`);
        coneGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');

        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.arc(lx, ly, coneLen, inwardAngle - spread, inwardAngle + spread);
        ctx.closePath();
        ctx.fillStyle = coneGrad;
        ctx.fill();

        // Warm bulb halo
        const halo = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18);
        halo.addColorStop(0, `rgba(255, 251, 235, ${0.95 * intensity})`);
        halo.addColorStop(0.45, `rgba(250, 204, 21, ${0.45 * intensity})`);
        halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.beginPath();
        ctx.arc(lx, ly, 18, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();
        ctx.restore();
      }

      // Physical stadium light pylon fixture
      ctx.beginPath();
      ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = intensity > 0.2 ? '#fef08a' : '#334155';
      ctx.fill();
      ctx.strokeStyle = intensity > 0.2 ? '#facc15' : '#64748b';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

      if (p.kind === 'check') {
        // Green blueprint checkmark badge floating up (construction confetti)
        const r = p.size * 0.72;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(6, 78, 59, 0.85)';
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Crisp vector checkmark inside blueprint circle
        ctx.beginPath();
        ctx.moveTo(p.x - r * 0.42, p.y + r * 0.02);
        ctx.lineTo(p.x - r * 0.1, p.y + r * 0.36);
        ctx.lineTo(p.x + r * 0.45, p.y - r * 0.34);
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      } else {
        // Architectural drafting diamond spark
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#a7f3d0';
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
      }

      ctx.restore();
    }
  }

  private drawBlueprintAnnotations(ctx: CanvasRenderingContext2D, state: GameState): void {
    const litCount = this.lights.filter((l) => l.lit).length;
    ctx.save();
    ctx.font = '400 11px "SpaceMono", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `AERIAL STADIUM PLAN  |  FLOODLIGHTS: ${litCount}/${NUM_STADIUM_LIGHTS}`,
      16,
      this.height - 12,
    );

    if (state.screen === 'playing' && this.width >= 520) {
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.fillText('DRAG r / θ HANDLES OR USE CONSOLE', this.width - 16, this.height - 12);
    }
    ctx.restore();
  }
}
