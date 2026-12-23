import { AngleMark, ParallelMark, Particle, RibPairCase, SideMark, Vec2 } from './types';

export interface RenderContextState {
  time: number;
  currentCase: RibPairCase;
  hiddenTagged: boolean;
  phase: 'inspect' | 'anim_pass' | 'anim_trap' | 'anim_error';
  phaseTime: number;
  enterProgress: number; // 0 -> 1 glide-in
  shakeIntensity: number;
  isTitleDemo: boolean;
  hoverTag: boolean;
  particles: Particle[];
}

export class ScannerRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement | null = null;
  private titaniumImg: HTMLImageElement | null = null;
  private titaniumPattern: CanvasPattern | null = null;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Computed scanner viewport box in CSS pixels
  private bayX = 0;
  private bayY = 0;
  private bayW = 1280;
  private bayH = 720;
  private scaleUnit = 400;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
  }

  async loadAssets(): Promise<void> {
    const loadImg = (src: string): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    const [bg, ti] = await Promise.all([
      loadImg('assets/backgrounds/scanner_bay.png'),
      loadImg('assets/textures/brushed_titanium.png'),
    ]);
    this.bgImg = bg;
    this.titaniumImg = ti;
    if (ti) {
      this.titaniumPattern = this.ctx.createPattern(ti, 'repeat');
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));

    // Reserve safe top/bottom zones for HUD bar and theorem deck
    const compactH = this.height < 470;
    const topSafe = compactH ? 62 : 96;
    const botSafe = compactH ? 68 : 96;
    const sideSafe = Math.max(24, this.width * 0.05);

    this.bayX = sideSafe;
    this.bayY = topSafe;
    this.bayW = Math.max(240, this.width - sideSafe * 2);
    this.bayH = Math.max(160, this.height - topSafe - botSafe);

    // Normalized coords span roughly [-0.9..0.9] horizontally and [-0.45..0.45] vertically
    this.scaleUnit = Math.min(this.bayW / 1.85, this.bayH / 0.98);
  }

  worldToScreen(p: Vec2, offsetPx: Vec2 = { x: 0, y: 0 }): Vec2 {
    const cx = this.bayX + this.bayW * 0.5 + offsetPx.x;
    const cy = this.bayY + this.bayH * 0.5 + offsetPx.y;
    return {
      x: cx + p.x * this.scaleUnit,
      y: cy + p.y * this.scaleUnit,
    };
  }

  screenToWorld(sx: number, sy: number): Vec2 {
    const cx = this.bayX + this.bayW * 0.5;
    const cy = this.bayY + this.bayH * 0.5;
    return {
      x: (sx - cx) / this.scaleUnit,
      y: (sy - cy) / this.scaleUnit,
    };
  }

  render(state: RenderContextState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle screen shake on error
    if (state.shakeIntensity > 0.01) {
      const sx = (Math.sin(state.time * 58) * 6) * state.shakeIntensity;
      const sy = (Math.cos(state.time * 47) * 4) * state.shakeIntensity;
      ctx.translate(sx, sy);
    }

    this.drawBackdrop(ctx, state.time);
    this.drawHolographicGrid(ctx, state.time);

    // Compute glide-in / rack slide-out offsets
    const easeOut = 1 - Math.pow(1 - Math.min(1, state.enterProgress), 3);
    let globalOffset: Vec2 = { x: (1 - easeOut) * -this.width * 0.35, y: 0 };
    let alpha = Math.min(1, state.enterProgress * 1.4);

    if (state.phase === 'anim_pass') {
      // Brief glow hold (0..0.38s), then brisk slide right onto approved rack
      const slideT = Math.max(0, (state.phaseTime - 0.32) / 0.55);
      const slideEase = slideT * slideT;
      globalOffset = { x: slideEase * this.width * 0.72, y: 0 };
      alpha = Math.max(0, 1 - slideEase * 0.85);
    }

    ctx.save();
    ctx.globalAlpha = alpha;

    const c = state.currentCase;
    const showLiveTrap = state.isTitleDemo || state.phase === 'anim_trap';

    if (showLiveTrap && c.ssaDemo) {
      this.drawLiveSSA(ctx, c, state.isTitleDemo ? state.time : state.phaseTime, globalOffset, state.isTitleDemo);
    } else if (showLiveTrap && c.aaaDemo) {
      this.drawLiveAAA(ctx, c, state.phaseTime, globalOffset);
    } else {
      this.drawStandardPair(ctx, c, state, globalOffset);
    }

    ctx.restore();

    // Error flash border
    if (state.phase === 'anim_error' && state.phaseTime < 0.6) {
      const flashA = (1 - state.phaseTime / 0.6) * 0.38;
      ctx.strokeStyle = `rgba(255, 93, 115, ${flashA})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
    }

    // Pass stamp
    if (state.phase === 'anim_pass' && state.phaseTime < 0.75) {
      this.drawVerdictStamp(ctx, 'CERTIFIED CONGRUENT', '#34f5c5', state.phaseTime);
    }

    // Particles
    for (const pt of state.particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * a + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.fillStyle = '#09101a';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      // Draw cover-fit so the scanner bay frame fills the viewport cleanly
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewAspect = this.width / this.height;
      let dw = this.width;
      let dh = this.height;
      let dx = 0;
      let dy = 0;
      if (viewAspect > imgAspect) {
        dh = this.width / imgAspect;
        dy = (this.height - dh) * 0.5;
      } else {
        dw = this.height * imgAspect;
        dx = (this.width - dw) * 0.5;
      }
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);

      // Subtle dark vignette over center for maximum contrast of titanium triangles & glowing marks
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        this.scaleUnit * 0.2,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72,
      );
      grad.addColorStop(0, 'rgba(8, 17, 29, 0.25)');
      grad.addColorStop(1, 'rgba(4, 9, 16, 0.58)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Subtle animated laser scanline sweeping horizontally across the bay
    const sweepX = this.bayX + ((time * 110) % (this.bayW + 180)) - 90;
    const sweepGrad = ctx.createLinearGradient(sweepX - 60, 0, sweepX + 12, 0);
    sweepGrad.addColorStop(0, 'rgba(56, 232, 255, 0)');
    sweepGrad.addColorStop(0.85, 'rgba(56, 232, 255, 0.06)');
    sweepGrad.addColorStop(1, 'rgba(56, 232, 255, 0)');
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(this.bayX, this.bayY, this.bayW, this.bayH);
  }

  private drawHolographicGrid(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.08)';
    ctx.lineWidth = 1;
    const step = Math.max(32, Math.round(this.scaleUnit * 0.14));
    const cx = this.bayX + this.bayW * 0.5;
    const cy = this.bayY + this.bayH * 0.5;

    for (let x = cx % step; x < this.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, this.bayY);
      ctx.lineTo(x, this.bayY + this.bayH);
      ctx.stroke();
    }
    for (let y = cy % step; y < this.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(this.bayX, y);
      ctx.lineTo(this.bayX + this.bayW, y);
      ctx.stroke();
    }

    // Subtle center calibration reticle
    const pulse = 0.12 + 0.05 * Math.sin(time * 2.2);
    ctx.strokeStyle = `rgba(56, 232, 255, ${pulse})`;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy);
    ctx.lineTo(cx + 14, cy);
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx, cy + 14);
    ctx.stroke();
    ctx.restore();
  }

  private drawStandardPair(
    ctx: CanvasRenderingContext2D,
    c: RibPairCase,
    state: RenderContextState,
    offset: Vec2,
  ): void {
    const triAScreen = c.triA.map((p) => this.worldToScreen(p, offset)) as [Vec2, Vec2, Vec2];
    const triBScreen = c.triB.map((p) => this.worldToScreen(p, offset)) as [Vec2, Vec2, Vec2];

    this.drawTitaniumTriangle(ctx, triAScreen, 'RIB-A', state.phase === 'anim_pass');
    this.drawTitaniumTriangle(ctx, triBScreen, 'RIB-B', state.phase === 'anim_pass');

    // Parallel chevrons
    for (const pm of c.parallelMarks) {
      const tri = pm.triIndex === 0 ? triAScreen : triBScreen;
      this.drawParallelMark(ctx, tri, pm);
    }

    // Side tick marks
    for (const sm of c.sideMarks) {
      if (sm.isHidden && !state.hiddenTagged) continue;
      const tri = sm.triIndex === 0 ? triAScreen : triBScreen;
      this.drawSideTickMark(ctx, tri, sm, sm.isHidden ? '#34f5c5' : '#38e8ff');
    }

    // Angle arc marks
    for (const am of c.angleMarks) {
      if (am.isHidden && !state.hiddenTagged) continue;
      const tri = am.triIndex === 0 ? triAScreen : triBScreen;
      this.drawAngleMark(ctx, tri, am, am.isHidden ? '#34f5c5' : '#ffb84d');
    }

    // Interactive hidden feature prompt or locked tag pill
    if (c.hiddenFeature.type !== 'none') {
      this.drawHiddenFeatureOverlay(ctx, c, state.hiddenTagged, state.hoverTag, state.time, offset);
    }
  }

  private drawLiveSSA(
    ctx: CanvasRenderingContext2D,
    c: RibPairCase,
    animTime: number,
    offset: Vec2,
    isTitleDemo: boolean,
  ): void {
    const ssa = c.ssaDemo!;
    const triAScreen = c.triA.map((p) => this.worldToScreen(p, offset)) as [Vec2, Vec2, Vec2];
    this.drawTitaniumTriangle(ctx, triAScreen, 'RIB-A', false);

    // Draw marks on Tri A
    for (const sm of c.sideMarks) {
      if (sm.triIndex === 0) this.drawSideTickMark(ctx, triAScreen, sm, '#38e8ff');
    }
    for (const am of c.angleMarks) {
      if (am.triIndex === 0) this.drawAngleMark(ctx, triAScreen, am, '#ffb84d');
    }

    // Compute live swinging point B(t) along the compass arc centered at pivotC
    const A = this.worldToScreen(ssa.vertexA, offset);
    const C = this.worldToScreen(ssa.pivotC, offset);
    const B1 = this.worldToScreen(ssa.pointB1, offset);
    const B2 = this.worldToScreen(ssa.pointB2, offset);
    const rPx = ssa.swingRadius * this.scaleUnit;

    const ang1 = Math.atan2(B1.y - C.y, B1.x - C.x);
    const ang2 = Math.atan2(B2.y - C.y, B2.x - C.x);

    // Smooth pause at each endpoint so players clearly see both distinct triangles!
    const cycle = (Math.sin(animTime * 2.1 - Math.PI / 2) + 1) * 0.5;
    // Slight smoothstep dwell near 0 and 1
    const dwell = cycle * cycle * (3 - 2 * cycle);
    const curAng = ang2 + (ang1 - ang2) * dwell;
    const Bcur: Vec2 = {
      x: C.x + Math.cos(curAng) * rPx,
      y: C.y + Math.sin(curAng) * rPx,
    };

    // 1. Extended base ray from A through B2 and B1
    const rayDir = { x: Math.cos(ssa.angleA), y: Math.sin(ssa.angleA) };
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 184, 77, 0.55)';
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(A.x + rayDir.x * this.scaleUnit * 0.78, A.y + rayDir.y * this.scaleUnit * 0.78);
    ctx.stroke();

    // 2. Compass swing arc centered at pivot C
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(C.x, C.y, rPx, Math.min(ang1, ang2) - 0.18, Math.max(ang1, ang2) + 0.18);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Ghost outlines of BOTH valid SSA triangles (acute & obtuse)
    const drawGhost = (ptB: Vec2, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(ptB.x, ptB.y);
      ctx.lineTo(C.x, C.y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Intersection target dot on base ray
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ptB.x, ptB.y, 5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawGhost(B1, 'rgba(56, 232, 255, 0.75)');
    drawGhost(B2, 'rgba(255, 93, 115, 0.85)');
    ctx.restore();

    // 4. Live swinging titanium triangle [A, Bcur, C]
    const liveTri: [Vec2, Vec2, Vec2] = [A, Bcur, C];
    this.drawTitaniumTriangle(ctx, liveTri, 'SWINGING', false, true);

    // Highlight the swinging hinge side C -> Bcur in bright amber/coral
    ctx.save();
    ctx.strokeStyle = '#ff5d73';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#ff5d73';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(C.x, C.y);
    ctx.lineTo(Bcur.x, Bcur.y);
    ctx.stroke();

    // Pivot hinge joint ring at C
    ctx.fillStyle = '#09101a';
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(C.x, C.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Keep the SSA marks visible on the live swinging triangle
    this.drawSideTickMark(ctx, liveTri, { triIndex: 1, edgeIndex: 2, ticks: ssa.tickAC }, '#38e8ff');
    this.drawSideTickMark(ctx, liveTri, { triIndex: 1, edgeIndex: 1, ticks: ssa.tickCB }, '#ff5d73');
    this.drawAngleMark(ctx, liveTri, { triIndex: 1, vertexIndex: 0, arcs: ssa.arcA }, '#ffb84d');

    if (!isTitleDemo) {
      this.drawProofCallout(
        ctx,
        'SSA HINGE PROOF: SAME 2 SIDES & NON-INCLUDED ANGLE → 2 DIFFERENT TRIANGLES',
        '#ffb84d',
      );
    }
  }

  private drawLiveAAA(
    ctx: CanvasRenderingContext2D,
    c: RibPairCase,
    animTime: number,
    offset: Vec2,
  ): void {
    const aaa = c.aaaDemo!;
    const triAScreen = c.triA.map((p) => this.worldToScreen(p, offset)) as [Vec2, Vec2, Vec2];
    this.drawTitaniumTriangle(ctx, triAScreen, 'RIB-A', false);
    for (const am of c.angleMarks) {
      if (am.triIndex === 0) this.drawAngleMark(ctx, triAScreen, am, '#ffb84d');
    }

    // Smoothly scale Tri B between minScale and maxScale around centerB
    const wave = (Math.sin(animTime * 2.4) + 1) * 0.5;
    const curScale = aaa.minScale + (aaa.maxScale - aaa.minScale) * wave;

    const scaleVert = (p: Vec2, s: number): Vec2 => ({
      x: aaa.centerB.x + (p.x - aaa.centerB.x) * s,
      y: aaa.centerB.y + (p.y - aaa.centerB.y) * s,
    });

    // Ghost outlines at min and max scale
    const ghostMin = c.triB.map((p) => this.worldToScreen(scaleVert(p, aaa.minScale), offset));
    const ghostMax = c.triB.map((p) => this.worldToScreen(scaleVert(p, aaa.maxScale), offset));

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.8;
    for (const g of [ghostMin, ghostMax]) {
      ctx.strokeStyle = 'rgba(255, 184, 77, 0.5)';
      ctx.beginPath();
      ctx.moveTo(g[0].x, g[0].y);
      ctx.lineTo(g[1].x, g[1].y);
      ctx.lineTo(g[2].x, g[2].y);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    const liveTriB = c.triB.map((p) =>
      this.worldToScreen(scaleVert(p, curScale), offset),
    ) as [Vec2, Vec2, Vec2];

    this.drawTitaniumTriangle(ctx, liveTriB, `SCALE ${Math.round(curScale * 100)}%`, false, true);

    for (const am of c.angleMarks) {
      if (am.triIndex === 1) this.drawAngleMark(ctx, liveTriB, am, '#ffb84d');
    }

    this.drawProofCallout(
      ctx,
      'AAA SIMILARITY PROOF: ALL 3 ANGLES MATCH, BUT SIZE CAN SCALE FREELY',
      '#ffb84d',
    );
  }

  private drawTitaniumTriangle(
    ctx: CanvasRenderingContext2D,
    tri: [Vec2, Vec2, Vec2],
    label: string,
    isCertified: boolean,
    isWarn = false,
  ): void {
    const [p0, p1, p2] = tri;
    const cx = (p0.x + p1.x + p2.x) / 3;
    const cy = (p0.y + p1.y + p2.y) / 3;

    ctx.save();
    // Drop shadow onto scanner glass
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;

    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.closePath();

    // Base metallic fill using brushed titanium texture
    if (this.titaniumPattern) {
      ctx.fillStyle = this.titaniumPattern;
      ctx.fill();
    } else {
      ctx.fillStyle = '#8b99a8';
      ctx.fill();
    }

    // Clip inside triangle for directional brushed sheen & aerospace cutout rib detail
    ctx.save();
    ctx.clip();
    ctx.shadowColor = 'transparent';

    const sheen = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
    sheen.addColorStop(0, 'rgba(215, 232, 248, 0.28)');
    sheen.addColorStop(0.5, 'rgba(42, 60, 78, 0.34)');
    sheen.addColorStop(1, 'rgba(180, 210, 235, 0.22)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle dark recessed weight-reduction wing-rib inner cutout
    const shrink = 0.42;
    const i0 = { x: cx + (p0.x - cx) * shrink, y: cy + (p0.y - cy) * shrink };
    const i1 = { x: cx + (p1.x - cx) * shrink, y: cy + (p1.y - cy) * shrink };
    const i2 = { x: cx + (p2.x - cx) * shrink, y: cy + (p2.y - cy) * shrink };
    ctx.beginPath();
    ctx.moveTo(i0.x, i0.y);
    ctx.lineTo(i1.x, i1.y);
    ctx.lineTo(i2.x, i2.y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(10, 20, 32, 0.46)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 238, 255, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Corner machined rivets near each vertex
    for (const v of tri) {
      const rx = v.x + (cx - v.x) * 0.16;
      const ry = v.y + (cy - v.y) * 0.16;
      ctx.fillStyle = 'rgba(15, 25, 38, 0.65)';
      ctx.beginPath();
      ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(225, 240, 255, 0.5)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    ctx.restore();

    // Crisp outer machined bevel border
    ctx.shadowColor = isCertified
      ? 'rgba(52, 245, 197, 0.7)'
      : isWarn
        ? 'rgba(255, 184, 77, 0.55)'
        : 'rgba(56, 232, 255, 0.45)';
    ctx.shadowBlur = isCertified ? 18 : 10;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = isCertified ? '#34f5c5' : isWarn ? '#ffb84d' : '#c4ddf0';
    ctx.lineWidth = isCertified ? 3.2 : 2.4;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.closePath();
    ctx.stroke();

    // Engraved part stencil label at centroid
    ctx.shadowBlur = 0;
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(218, 240, 255, 0.85)';
    ctx.fillText(label, cx, cy);

    ctx.restore();
  }

  private drawSideTickMark(
    ctx: CanvasRenderingContext2D,
    tri: [Vec2, Vec2, Vec2],
    sm: SideMark,
    color: string,
  ): void {
    const a = tri[sm.edgeIndex];
    const b = tri[(sm.edgeIndex + 1) % 3];
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    const nx = -ty;
    const ny = tx;

    const tickLen = 11;
    const spacing = 7;
    const startOffset = -((sm.ticks - 1) * spacing) * 0.5;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;

    for (let i = 0; i < sm.ticks; i++) {
      const off = startOffset + i * spacing;
      const px = mx + tx * off;
      const py = my + ty * off;
      ctx.beginPath();
      ctx.moveTo(px - nx * tickLen, py - ny * tickLen);
      ctx.lineTo(px + nx * tickLen, py + ny * tickLen);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAngleMark(
    ctx: CanvasRenderingContext2D,
    tri: [Vec2, Vec2, Vec2],
    am: AngleMark,
    color: string,
  ): void {
    const v = tri[am.vertexIndex];
    const pPrev = tri[(am.vertexIndex + 2) % 3];
    const pNext = tri[(am.vertexIndex + 1) % 3];

    const u1x = pPrev.x - v.x;
    const u1y = pPrev.y - v.y;
    const l1 = Math.hypot(u1x, u1y) || 1;
    const u2x = pNext.x - v.x;
    const u2y = pNext.y - v.y;
    const l2 = Math.hypot(u2x, u2y) || 1;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = color;
    ctx.shadowBlur = 9;

    if (am.isRightAngle) {
      const s = 17;
      const e1x = (u1x / l1) * s;
      const e1y = (u1y / l1) * s;
      const e2x = (u2x / l2) * s;
      const e2y = (u2y / l2) * s;
      ctx.beginPath();
      ctx.moveTo(v.x + e1x, v.y + e1y);
      ctx.lineTo(v.x + e1x + e2x, v.y + e1y + e2y);
      ctx.lineTo(v.x + e2x, v.y + e2y);
      ctx.stroke();
      ctx.restore();
      return;
    }

    let a1 = Math.atan2(u1y, u1x);
    let a2 = Math.atan2(u2y, u2x);
    // Shortest interior sweep
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const anticlockwise = diff < 0;

    const baseR = 24;
    const stepR = 7;
    for (let i = 0; i < am.arcs; i++) {
      ctx.beginPath();
      ctx.arc(v.x, v.y, baseR + i * stepR, a1, a2, anticlockwise);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawParallelMark(
    ctx: CanvasRenderingContext2D,
    tri: [Vec2, Vec2, Vec2],
    pm: ParallelMark,
  ): void {
    const a = tri[pm.edgeIndex];
    const b = tri[(pm.edgeIndex + 1) % 3];
    // Always point chevron consistently in +x direction so parallel lines match visually
    const leftToRight = b.x >= a.x;
    const pStart = leftToRight ? a : b;
    const pEnd = leftToRight ? b : a;
    const mx = (pStart.x + pEnd.x) * 0.5;
    const my = (pStart.y + pEnd.y) * 0.5;
    const dx = pEnd.x - pStart.x;
    const dy = pEnd.y - pStart.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    const nx = -ty;
    const ny = tx;

    ctx.save();
    ctx.strokeStyle = '#ffb84d';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#ffb84d';
    ctx.shadowBlur = 10;

    const sz = 9;
    ctx.beginPath();
    ctx.moveTo(mx - tx * sz + nx * sz * 0.85, my - ty * sz + ny * sz * 0.85);
    ctx.lineTo(mx + tx * sz * 0.4, my + ty * sz * 0.4);
    ctx.lineTo(mx - tx * sz - nx * sz * 0.85, my - ty * sz - ny * sz * 0.85);
    ctx.stroke();
    ctx.restore();
  }

  private drawHiddenFeatureOverlay(
    ctx: CanvasRenderingContext2D,
    c: RibPairCase,
    tagged: boolean,
    hovered: boolean,
    time: number,
    offset: Vec2,
  ): void {
    const hf = c.hiddenFeature;
    const pt = this.worldToScreen(hf.hitPoint, offset);

    if (!tagged) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 4.2);
      ctx.save();
      if (hf.segment) {
        const s0 = this.worldToScreen(hf.segment[0], offset);
        const s1 = this.worldToScreen(hf.segment[1], offset);
        ctx.strokeStyle = hovered
          ? 'rgba(52, 245, 197, 0.95)'
          : `rgba(52, 245, 197, ${0.35 + pulse * 0.4})`;
        ctx.lineWidth = hovered ? 5 : 3.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(s0.x, s0.y);
        ctx.lineTo(s1.x, s1.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const drawTargetRing = (p: Vec2) => {
        const r = (hovered ? 26 : 22) + pulse * 4;
        ctx.strokeStyle = hovered ? '#34f5c5' : `rgba(52, 245, 197, ${0.5 + pulse * 0.45})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(10, 26, 36, 0.82)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#34f5c5';
        ctx.font = '700 13px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', p.x, p.y + 0.5);
      };

      drawTargetRing(pt);
      if (hf.secondaryHitPoint) {
        drawTargetRing(this.worldToScreen(hf.secondaryHitPoint, offset));
      }

      // Concise "TAP TO TAG" micro pill
      const pillY = pt.y + (hf.secondaryHitPoint ? 0 : -38);
      this.drawPill(ctx, pt.x, pillY, 'TAP TO TAG', '#34f5c5');
      ctx.restore();
    } else {
      // Tagged confirmation badge
      const pillY = pt.y - 36;
      this.drawPill(ctx, pt.x, pillY, `✓ ${hf.label}`, '#34f5c5');
    }
  }

  private drawPill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    accent: string,
  ): void {
    ctx.save();
    ctx.font = '700 11px "Space Mono", monospace';
    const w = ctx.measureText(text).width + 18;
    const h = 22;
    ctx.fillStyle = 'rgba(8, 18, 30, 0.9)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  private drawProofCallout(ctx: CanvasRenderingContext2D, text: string, color: string): void {
    ctx.save();
    const y = this.bayY + this.bayH - 18;
    ctx.font = '700 12px "Space Mono", monospace';
    const w = Math.min(this.width - 32, ctx.measureText(text).width + 26);
    const h = 28;
    const x = this.width * 0.5;
    ctx.fillStyle = 'rgba(11, 20, 32, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5, w - 16);
    ctx.restore();
  }

  private drawVerdictStamp(
    ctx: CanvasRenderingContext2D,
    text: string,
    color: string,
    t: number,
  ): void {
    const scale = 1.3 - 0.3 * Math.min(1, t / 0.14);
    const alpha = Math.max(0, 1 - Math.max(0, t - 0.45) / 0.3);
    ctx.save();
    ctx.translate(this.width * 0.5, this.bayY + this.bayH * 0.5);
    ctx.rotate(-0.08);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    ctx.font = '700 28px "Chakra Petch", sans-serif';
    const w = ctx.measureText(text).width + 36;
    const h = 48;
    ctx.fillStyle = 'rgba(8, 22, 30, 0.88)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }
}
