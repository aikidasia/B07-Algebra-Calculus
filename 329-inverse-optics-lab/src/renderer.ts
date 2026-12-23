import { formatNum, isInDomain, type CompiledExpr } from './mathEngine';
import type {
  DomainRestriction,
  FractureBranch,
  InspectionPoint,
  ScreenState,
  StormParticle,
  TestAnimationState,
  TierConfig,
} from './types';

export interface RenderContextData {
  screen: ScreenState;
  tier: TierConfig;
  domain: DomainRestriction;
  candidateFn: CompiledExpr | null;
  inspection: InspectionPoint | null;
  testAnim: TestAnimationState;
  fractures: FractureBranch[];
  shakeAmount: number;
  lockGlow: number;
  time: number;
  integrity: number;
}

const STORM_GLYPHS = ['0x', 'Δ', 'λ', '∑', 'f⁻¹', '⊥', '10', '01', '◈', '≡'];

export class DraftingRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private particles: StormParticle[] = [];

  // Graph transform cache (updated on render)
  private originX = 0;
  private originY = 0;
  private scale = 40;
  private range = 8;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;
    this.initStormParticles();
  }

  private initStormParticles(): void {
    this.particles = [];
    for (let i = 0; i < 42; i++) {
      this.particles.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() * 0.04 + 0.015) * (Math.random() < 0.5 ? 1 : -1),
        vy: (Math.random() - 0.5) * 0.02,
        size: 10 + Math.random() * 14,
        alpha: 0.25 + Math.random() * 0.45,
        glyph: STORM_GLYPHS[i % STORM_GLYPHS.length],
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public resize(cssWidth: number, cssHeight: number): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, Math.floor(cssWidth));
    this.height = Math.max(1, Math.floor(cssHeight));
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  public updateParticles(dt: number, intensity: number): void {
    const speedMult = 0.6 + intensity * 1.4;
    for (const p of this.particles) {
      p.x += p.vx * dt * speedMult;
      p.y += p.vy * dt * speedMult;
      p.phase += dt * 2.2;
      if (p.x > 1.08) p.x = -0.08;
      if (p.x < -0.08) p.x = 1.08;
      if (p.y > 1.08) p.y = -0.08;
      if (p.y < -0.08) p.y = 1.08;
    }
  }

  public worldToScreen(wx: number, wy: number): { x: number; y: number } {
    return {
      x: this.originX + wx * this.scale,
      y: this.originY - wy * this.scale,
    };
  }

  public screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.originX) / this.scale,
      y: (this.originY - sy) / this.scale,
    };
  }

  /**
   * Snaps a canvas pointer position to the closest point on the active f(x) curve.
   */
  public pickPointOnFx(
    sx: number,
    sy: number,
    tier: TierConfig,
    domain: DomainRestriction
  ): InspectionPoint | null {
    const world = this.screenToWorld(sx, sy);
    if (Math.abs(world.x) > this.range || Math.abs(world.y) > this.range) {
      return null;
    }

    // Search nearby x values in [-range, range] for closest curve point in screen space
    let bestDistSq = Infinity;
    let bestPt: InspectionPoint | null = null;
    const minSearch = Math.max(-this.range, world.x - 2.0);
    const maxSearch = Math.min(this.range, world.x + 2.0);
    const samples = 80;

    for (let i = 0; i <= samples; i++) {
      const tx = minSearch + ((maxSearch - minSearch) * i) / samples;
      if (!isInDomain(tx, domain, tier)) continue;
      const ty = tier.evalFx(tx);
      if (!Number.isFinite(ty) || Math.abs(ty) > this.range) continue;
      const pt = this.worldToScreen(tx, ty);
      const dx = pt.x - sx;
      const dy = pt.y - sy;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestPt = { x: Math.round(tx * 4) / 4, y: tier.evalFx(Math.round(tx * 4) / 4) };
      }
    }

    // Also allow snapping to clean 0.5 increments if close
    if (bestPt && bestDistSq < 64 * 64 && Number.isFinite(bestPt.y) && isInDomain(bestPt.x, domain, tier)) {
      return bestPt;
    }
    return null;
  }

  public spawnFracture(originNormX = 0.5, originNormY = 0.5): FractureBranch[] {
    const branches: FractureBranch[] = [];
    const count = 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      const baseAngle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const segs = 4 + Math.floor(Math.random() * 4);
      const pts: Array<{ x: number; y: number }> = [{ x: originNormX, y: originNormY }];
      let cx = originNormX;
      let cy = originNormY;
      let angle = baseAngle;
      for (let s = 0; s < segs; s++) {
        const len = 0.045 + Math.random() * 0.085;
        angle += (Math.random() - 0.5) * 0.55;
        cx += Math.cos(angle) * len;
        cy += Math.sin(angle) * len;
        pts.push({ x: cx, y: cy });
      }
      branches.push({
        points: pts,
        alpha: 0.95,
        width: 1.2 + Math.random() * 1.4,
      });
    }
    return branches;
  }

  public render(data: RenderContextData): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Apply micro screen shake on mirror shatter
    if (data.shakeAmount > 0.01) {
      const sx = (Math.random() - 0.5) * 14 * data.shakeAmount;
      const sy = (Math.random() - 0.5) * 14 * data.shakeAmount;
      ctx.translate(sx, sy);
    }

    // 1. Deep slate-navy drafting table backdrop
    const bgGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78
    );
    bgGrad.addColorStop(0, '#0f1d33');
    bgGrad.addColorStop(0.65, '#091322');
    bgGrad.addColorStop(1, '#050a14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Compute square coordinate scale fitting nicely inside canvas with safe padding
    this.range = data.screen === 'title' ? 7 : data.tier.graphRange;
    const pad = Math.min(w, h) < 420 ? 22 : 36;
    const usable = Math.max(120, Math.min(w - pad * 2, h - pad * 2));
    this.scale = usable / (this.range * 2);
    this.originX = w * 0.5;
    this.originY = h * 0.5;

    // 2. Coordinate drafting grid & axes
    this.drawGrid(ctx, w, h, data.time);

    // 3. Domain restriction zone highlight (if active during play)
    if (data.screen !== 'title' && data.domain.mode !== 'all') {
      this.drawDomainZone(ctx, data.domain, h);
    }

    // 4. Gold 45-degree y = x Crystal Mirror axis
    this.drawMirrorAxis(ctx, data.time, data.lockGlow, data.integrity);

    if (data.screen === 'title') {
      // Live animated title showcase: f(x) = 0.45x^2 - 2.5 (x >= 0) & its cyan inverse
      this.drawTitleShowcase(ctx, data.time);
    } else {
      // 5. Amber f(x) curve (active + ghost excluded branch)
      this.drawFxCurve(ctx, data.tier, data.domain, data.lockGlow);

      // 6. Cyan f^-1(x) candidate curve
      if (data.candidateFn) {
        this.drawInverseCurve(ctx, data.candidateFn, data.lockGlow);
      }

      // 7. Interactive (x, y) -> (y, x) reflection inspection
      if (data.inspection && !data.testAnim.active) {
        this.drawInspection(ctx, data.inspection, data.time);
      }

      // 8. Test animation overlays (HLT laser or signal trace)
      if (data.testAnim.active) {
        this.drawTestAnimation(ctx, data.testAnim, data.time);
      }
    }

    // 9. Glass mirror splinter fractures
    if (data.fractures.length > 0 && data.screen !== 'title') {
      this.drawFractures(ctx, data.fractures, w, h);
    }

    // 10. Signal Storm drifting data particles (Tiers 3+)
    const stormLevel = data.screen === 'title' ? 0.25 : data.tier.stormIntensity;
    if (stormLevel > 0.01) {
      this.drawStormParticles(ctx, w, h, stormLevel, data.time);
    }

    // 11. Subtle drafting bezel corners
    this.drawDraftingCorners(ctx, w, h, data.lockGlow);

    ctx.restore();
  }

  private drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
    const r = this.range;

    // Subtle sub-grid (0.5 units)
    ctx.strokeStyle = 'rgba(100, 160, 220, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let u = -r; u <= r; u += 0.5) {
      const p = this.worldToScreen(u, u);
      ctx.moveTo(p.x, 0);
      ctx.lineTo(p.x, h);
      ctx.moveTo(0, p.y);
      ctx.lineTo(w, p.y);
    }
    ctx.stroke();

    // Integer grid lines
    ctx.strokeStyle = 'rgba(110, 175, 240, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -r; i <= r; i++) {
      if (i === 0) continue;
      const p = this.worldToScreen(i, i);
      ctx.moveTo(p.x, 0);
      ctx.lineTo(p.x, h);
      ctx.moveTo(0, p.y);
      ctx.lineTo(w, p.y);
    }
    ctx.stroke();

    // Primary X and Y axes
    ctx.strokeStyle = 'rgba(186, 220, 255, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, this.originY);
    ctx.lineTo(w, this.originY);
    ctx.moveTo(this.originX, 0);
    ctx.lineTo(this.originX, h);
    ctx.stroke();

    // Axis ticks & crisp SpaceMono numbers
    const step = this.scale < 28 ? 2 : 1;
    ctx.fillStyle = 'rgba(170, 206, 242, 0.65)';
    ctx.font = '11px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = -r; i <= r; i += step) {
      if (i === 0) continue;
      const px = this.worldToScreen(i, 0).x;
      if (px > 16 && px < w - 16) {
        ctx.fillText(String(i), px, this.originY + 6);
      }
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = -r; i <= r; i += step) {
      if (i === 0) continue;
      const py = this.worldToScreen(0, i).y;
      if (py > 16 && py < h - 16) {
        ctx.fillText(String(i), this.originX - 7, py);
      }
    }

    // Axis labels
    ctx.fillStyle = 'rgba(210, 232, 255, 0.78)';
    ctx.font = 'bold 12px "SpaceMono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('x', w - 12, this.originY - 6);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('y', this.originX + 8, 10);

    // Subtle origin pulse ring
    const pulse = 3.5 + Math.sin(time * 2.4) * 0.8;
    ctx.strokeStyle = 'rgba(246, 201, 106, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(this.originX, this.originY, pulse, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawDomainZone(
    ctx: CanvasRenderingContext2D,
    domain: DomainRestriction,
    h: number
  ): void {
    const boundScreenX = this.worldToScreen(domain.bound, 0).x;

    // Dim the excluded half-plane subtly
    ctx.save();
    ctx.fillStyle = 'rgba(4, 9, 18, 0.42)';
    if (domain.mode === 'gte') {
      ctx.fillRect(0, 0, Math.max(0, boundScreenX), h);
    } else if (domain.mode === 'lte') {
      ctx.fillRect(boundScreenX, 0, Math.max(0, this.width - boundScreenX), h);
    }

    // Glowing vertical domain gate line
    ctx.strokeStyle = 'rgba(245, 166, 35, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(boundScreenX, 0);
    ctx.lineTo(boundScreenX, h);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pill tag at top of domain gate
    const label = domain.mode === 'gte' ? `x ≥ ${domain.bound}` : `x ≤ ${domain.bound}`;
    ctx.font = 'bold 11px "SpaceMono", monospace';
    const tw = ctx.measureText(label).width + 14;
    const tx = Math.min(Math.max(boundScreenX - tw / 2, 10), this.width - tw - 10);
    ctx.fillStyle = 'rgba(245, 166, 35, 0.2)';
    ctx.strokeStyle = 'rgba(245, 166, 35, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tx, 12, tw, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd080';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, tx + tw / 2, 23);
    ctx.restore();
  }

  private drawMirrorAxis(
    ctx: CanvasRenderingContext2D,
    time: number,
    lockGlow: number,
    integrity: number
  ): void {
    const p1 = this.worldToScreen(-this.range * 1.4, -this.range * 1.4);
    const p2 = this.worldToScreen(this.range * 1.4, this.range * 1.4);

    ctx.save();
    // Outer prismatic gold aura
    ctx.strokeStyle =
      lockGlow > 0.05
        ? `rgba(120, 255, 220, ${0.28 + lockGlow * 0.45})`
        : `rgba(245, 200, 90, ${0.14 + (integrity / 100) * 0.12})`;
    ctx.lineWidth = 8 + lockGlow * 6;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Core crisp gold mirror crystal line
    ctx.strokeStyle = lockGlow > 0.2 ? '#fff4c2' : '#f4c553';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 6]);
    ctx.lineDashOffset = -time * 18;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Shimmering crystal pulse moving along y = x
    const pulseT = ((time * 0.22) % 1) * 2 - 1; // -1..1
    const pulsePt = this.worldToScreen(pulseT * this.range * 0.85, pulseT * this.range * 0.85);
    const grad = ctx.createRadialGradient(pulsePt.x, pulsePt.y, 1, pulsePt.x, pulsePt.y, 22);
    grad.addColorStop(0, 'rgba(255, 240, 175, 0.85)');
    grad.addColorStop(1, 'rgba(244, 197, 83, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pulsePt.x, pulsePt.y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Label "y = x" in upper right along mirror
    const labelPt = this.worldToScreen(this.range * 0.72, this.range * 0.72);
    ctx.save();
    ctx.translate(labelPt.x, labelPt.y);
    ctx.rotate(-Math.PI / 4);
    ctx.font = 'bold 12px "SpaceMono", monospace';
    ctx.fillStyle = 'rgba(248, 211, 114, 0.92)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('MIRROR  y = x', 0, -7);
    ctx.restore();

    ctx.restore();
  }

  private drawFxCurve(
    ctx: CanvasRenderingContext2D,
    tier: TierConfig,
    domain: DomainRestriction,
    lockGlow: number
  ): void {
    const r = this.range;
    const steps = 360;

    // 1. Excluded branch as faint dashed amber ghost (if domain restricted)
    if (domain.mode !== 'all') {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 45, 0.24)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      this.strokeFunctionPath(ctx, tier.evalFx, -r, r, steps, (x) => !isInDomain(x, domain, tier));
      ctx.restore();
    }

    // 2. Active amber f(x) glow + core
    ctx.save();
    ctx.shadowColor = lockGlow > 0.1 ? '#ffe08a' : '#ff9f2e';
    ctx.shadowBlur = 14 + lockGlow * 12;
    ctx.strokeStyle = '#ffaa33';
    ctx.lineWidth = 3.2;
    this.strokeFunctionPath(ctx, tier.evalFx, -r, r, steps, (x) => isInDomain(x, domain, tier));
    ctx.restore();

    // 3. Solid boundary dot if domain is restricted or has natural domain endpoint
    const endpointX =
      domain.mode !== 'all'
        ? domain.bound
        : tier.naturalDomainMin !== undefined
          ? tier.naturalDomainMin
          : null;

    if (endpointX !== null && Math.abs(endpointX) <= r) {
      const ey = tier.evalFx(endpointX);
      if (Number.isFinite(ey) && Math.abs(ey) <= r) {
        const pt = this.worldToScreen(endpointX, ey);
        ctx.save();
        ctx.fillStyle = '#ffbe55';
        ctx.strokeStyle = '#091322';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private drawInverseCurve(
    ctx: CanvasRenderingContext2D,
    fn: CompiledExpr,
    lockGlow: number
  ): void {
    const r = this.range;
    ctx.save();
    ctx.shadowColor = lockGlow > 0.1 ? '#80ffe8' : '#22d3ee';
    ctx.shadowBlur = 15 + lockGlow * 14;
    ctx.strokeStyle = lockGlow > 0.15 ? '#7df9ff' : '#26e0f5';
    ctx.lineWidth = 3.2;
    this.strokeFunctionPath(ctx, fn, -r, r, 400, () => true);
    ctx.restore();
  }

  private strokeFunctionPath(
    ctx: CanvasRenderingContext2D,
    fn: (x: number) => number,
    minX: number,
    maxX: number,
    steps: number,
    predicate: (x: number) => boolean
  ): void {
    const clampY = this.range * 1.35;
    let drawing = false;
    let prevY = 0;

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = minX + ((maxX - minX) * i) / steps;
      if (!predicate(x)) {
        drawing = false;
        continue;
      }
      const y = fn(x);
      if (!Number.isFinite(y) || Math.abs(y) > clampY) {
        drawing = false;
        continue;
      }
      const pt = this.worldToScreen(x, y);
      if (!drawing || Math.abs(y - prevY) > this.range * 0.85) {
        ctx.moveTo(pt.x, pt.y);
        drawing = true;
      } else {
        ctx.lineTo(pt.x, pt.y);
      }
      prevY = y;
    }
    ctx.stroke();
  }

  private drawInspection(
    ctx: CanvasRenderingContext2D,
    pt: InspectionPoint,
    time: number
  ): void {
    const pA = this.worldToScreen(pt.x, pt.y);
    const pB = this.worldToScreen(pt.y, pt.x);
    const mid = this.worldToScreen((pt.x + pt.y) / 2, (pt.x + pt.y) / 2);

    ctx.save();
    // Perpendicular reflection chord across y = x
    ctx.strokeStyle = 'rgba(248, 211, 114, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Midpoint diamond on y = x mirror
    ctx.fillStyle = '#f8d372';
    ctx.beginPath();
    ctx.arc(mid.x, mid.y, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Point on f(x) in amber
    const ring = 7 + Math.sin(time * 6) * 1.4;
    ctx.strokeStyle = 'rgba(255, 176, 59, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pA.x, pA.y, ring, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffbe55';
    ctx.beginPath();
    ctx.arc(pA.x, pA.y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Reflected point (y, x) in cyan
    ctx.strokeStyle = 'rgba(38, 224, 245, 0.75)';
    ctx.beginPath();
    ctx.arc(pB.x, pB.y, ring, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5eeeff';
    ctx.beginPath();
    ctx.arc(pB.x, pB.y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Coordinate pill tags
    this.drawCoordTag(ctx, pA.x, pA.y - 16, `(${formatNum(pt.x)}, ${formatNum(pt.y)})`, '#ffbe55', 'rgba(40, 24, 6, 0.88)');
    this.drawCoordTag(ctx, pB.x, pB.y + 18, `(${formatNum(pt.y)}, ${formatNum(pt.x)})`, '#5eeeff', 'rgba(6, 30, 42, 0.88)');
    ctx.restore();
  }

  private drawCoordTag(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    text: string,
    color: string,
    bg: string
  ): void {
    ctx.font = 'bold 11px "SpaceMono", monospace';
    const tw = ctx.measureText(text).width + 12;
    const th = 20;
    const x = Math.min(Math.max(cx - tw / 2, 8), this.width - tw - 8);
    const y = Math.min(Math.max(cy - th / 2, 8), this.height - th - 8);

    ctx.fillStyle = bg;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, tw, th, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + tw / 2, y + th / 2);
  }

  private drawTestAnimation(
    ctx: CanvasRenderingContext2D,
    anim: TestAnimationState,
    time: number
  ): void {
    ctx.save();

    if (anim.phase === 'hlt' || (anim.phase === 'shatter' && anim.result?.stage === 'hlt')) {
      const isFail = anim.phase === 'shatter' && anim.result?.stage === 'hlt';
      const scanY =
        isFail && anim.result?.hlt.failY !== undefined
          ? anim.result.hlt.failY
          : anim.hltY;
      const sy = this.worldToScreen(0, scanY).y;

      // Sweeping Horizontal Line Test beam
      ctx.strokeStyle = isFail ? '#ff4d6d' : '#5eeeff';
      ctx.shadowColor = isFail ? '#ff3355' : '#22d3ee';
      ctx.shadowBlur = 16;
      ctx.lineWidth = isFail ? 2.8 : 2.2;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(this.width, sy);
      ctx.stroke();

      // Label on laser
      ctx.shadowBlur = 0;
      ctx.font = 'bold 11px "SpaceMono", monospace';
      ctx.fillStyle = isFail ? '#ff8fa3' : '#9cf6ff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        isFail ? 'HLT COLLISION — 2 INTERSECTIONS' : 'HORIZONTAL LINE TEST SCAN',
        14,
        sy - 6
      );

      // Highlight the 2 failing intersection points on unrestricted parabola
      if (isFail && anim.result?.hlt.hitX1 !== undefined && anim.result?.hlt.hitX2 !== undefined) {
        const p1 = this.worldToScreen(anim.result.hlt.hitX1, scanY);
        const p2 = this.worldToScreen(anim.result.hlt.hitX2, scanY);
        const r = 10 + Math.sin(time * 18) * 3;
        for (const p of [p1, p2]) {
          ctx.strokeStyle = '#ff4d6d';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ff4d6d';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (anim.result?.sample) {
      // Trace signal sample reflection (midU, inputX) <-> (inputX, midU)
      const { inputX, midU, passed } = anim.result.sample;
      if (Number.isFinite(inputX) && Number.isFinite(midU)) {
        const pInv = this.worldToScreen(inputX, midU);
        const pFx = this.worldToScreen(midU, inputX);
        ctx.strokeStyle = passed ? '#4ade80' : '#ff4d6d';
        ctx.shadowColor = passed ? '#4ade80' : '#ff4d6d';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pInv.x, pInv.y);
        ctx.lineTo(pFx.x, pFx.y);
        ctx.stroke();

        // Moving energy pulse along reflection chord
        const t = Math.min(1, anim.progress * 1.4);
        const px = pInv.x + (pFx.x - pInv.x) * t;
        const py = pInv.y + (pFx.y - pInv.y) * t;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawFractures(
    ctx: CanvasRenderingContext2D,
    fractures: FractureBranch[],
    w: number,
    h: number
  ): void {
    ctx.save();
    for (const branch of fractures) {
      if (branch.points.length < 2) continue;
      // Outer red-gold glass crack sheen
      ctx.strokeStyle = `rgba(255, 110, 130, ${branch.alpha * 0.45})`;
      ctx.lineWidth = branch.width + 2.2;
      ctx.beginPath();
      ctx.moveTo(branch.points[0].x * w, branch.points[0].y * h);
      for (let i = 1; i < branch.points.length; i++) {
        ctx.lineTo(branch.points[i].x * w, branch.points[i].y * h);
      }
      ctx.stroke();

      // Razor white-crystal fracture core
      ctx.strokeStyle = `rgba(235, 246, 255, ${branch.alpha * 0.88})`;
      ctx.lineWidth = branch.width;
      ctx.beginPath();
      ctx.moveTo(branch.points[0].x * w, branch.points[0].y * h);
      for (let i = 1; i < branch.points.length; i++) {
        ctx.lineTo(branch.points[i].x * w, branch.points[i].y * h);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawStormParticles(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    intensity: number,
    time: number
  ): void {
    ctx.save();
    const activeCount = Math.floor(this.particles.length * Math.min(1, intensity));

    // Faint scanning interference band
    const bandY = ((time * 0.08 * (0.5 + intensity)) % 1.2 - 0.1) * h;
    const bandGrad = ctx.createLinearGradient(0, bandY - 28, 0, bandY + 28);
    bandGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    bandGrad.addColorStop(0.5, `rgba(34, 211, 238, ${0.06 * intensity})`);
    bandGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, bandY - 28, w, 56);

    ctx.font = '11px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < activeCount; i++) {
      const p = this.particles[i];
      const px = p.x * w;
      const py = p.y * h;
      const flicker = 0.55 + 0.45 * Math.sin(p.phase);
      const a = p.alpha * intensity * flicker;

      // Translucent interference shard
      ctx.fillStyle = `rgba(125, 211, 252, ${a * 0.24})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Data glyph
      ctx.fillStyle = `rgba(186, 230, 253, ${a * 0.8})`;
      ctx.fillText(p.glyph, px, py);
    }
    ctx.restore();
  }

  private drawTitleShowcase(ctx: CanvasRenderingContext2D, time: number): void {
    const f = (x: number) => 0.35 * x * x - 2.5;
    const g = (x: number) => (x >= -2.5 ? Math.sqrt((x + 2.5) / 0.35) : NaN);

    // Ghost left branch
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 45, 0.2)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    this.strokeFunctionPath(ctx, f, -this.range, 0, 120, () => true);
    ctx.restore();

    // Active amber curve
    ctx.save();
    ctx.shadowColor = '#ff9f2e';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#ffaa33';
    ctx.lineWidth = 3.2;
    this.strokeFunctionPath(ctx, f, 0, this.range, 160, () => true);
    ctx.restore();

    // Symmetric cyan inverse
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#26e0f5';
    ctx.lineWidth = 3.2;
    this.strokeFunctionPath(ctx, g, -2.5, this.range, 200, () => true);
    ctx.restore();

    // Animated orbiting reflection chord
    const x = 0.6 + ((Math.sin(time * 0.9) + 1) * 0.5) * 3.8;
    const y = f(x);
    this.drawInspection(ctx, { x, y }, time);
  }

  private drawDraftingCorners(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    lockGlow: number
  ): void {
    const len = 16;
    const pad = 10;
    ctx.save();
    ctx.strokeStyle =
      lockGlow > 0.1
        ? `rgba(120, 255, 220, ${0.5 + lockGlow * 0.5})`
        : 'rgba(244, 197, 83, 0.32)';
    ctx.lineWidth = 1.6;

    // 4 L-brackets
    ctx.beginPath();
    // TL
    ctx.moveTo(pad, pad + len);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + len, pad);
    // TR
    ctx.moveTo(w - pad - len, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + len);
    // BL
    ctx.moveTo(pad, h - pad - len);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(pad + len, h - pad);
    // BR
    ctx.moveTo(w - pad - len, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(w - pad, h - pad - len);
    ctx.stroke();
    ctx.restore();
  }
}
