import type { LevelDef, Particle, GameScreen } from './types';

export interface DialLayout {
  width: number;
  height: number;
  cx: number;
  cy: number;
  radius: number;
  outerBezelR: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export function degToRad(deg: number): number {
  return ((deg - 90) * Math.PI) / 180;
}

export function pointOnCircle(cx: number, cy: number, r: number, deg: number): Point2D {
  const rad = degToRad(deg);
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function normDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function computeLayout(width: number, height: number, screen: GameScreen): DialLayout {
  if (screen === 'title') {
    const r = Math.min(width, height) * 0.34;
    return { width, height, cx: width * 0.5, cy: height * 0.5, radius: r, outerBezelR: r * 1.18 };
  }

  const isPortraitNarrow = width < height && width <= 760;
  if (isPortraitNarrow) {
    const topSafe = 60;
    const panelH = Math.min(height * 0.44, 340);
    const availH = Math.max(160, height - topSafe - panelH - 12);
    const availW = Math.max(160, width - 24);
    const r = Math.min(availW, availH) * 0.38;
    return {
      width,
      height,
      cx: width * 0.5,
      cy: topSafe + availH * 0.5,
      radius: r,
      outerBezelR: r * 1.18,
    };
  }

  const compactLandscape = height <= 460;
  const topSafe = compactLandscape ? 46 : 68;
  const panelW = compactLandscape ? Math.min(330, width * 0.43) : Math.min(355, width * 0.34);
  const availW = Math.max(180, width - panelW - 36);
  const availH = Math.max(180, height - topSafe - 20);
  const r = Math.min(availW, availH) * 0.39;

  return {
    width,
    height,
    cx: 18 + availW * 0.5,
    cy: topSafe + availH * 0.5,
    radius: r,
    outerBezelR: r * 1.18,
  };
}

/** Shared geometry helper for Level 5 (Intersecting Chords) */
function getIntersectingChordGeom(cx: number, cy: number, R: number) {
  // Exact Power of a Point: R = 7.5s, p = 4.5s -> R^2 - p^2 = 36s^2 = 4*9 = 6*6
  const s = R / 7.5;
  const pDist = 4.5 * s;
  // Place P in upper-left so Chord 2 runs gently across the upper half with room for d = 2..10
  const pAngle = (-104 * Math.PI) / 180;
  const px = cx + pDist * Math.cos(pAngle);
  const py = cy + pDist * Math.sin(pAngle);

  // Chord 2 (c=6, d=value) is perpendicular to OP so P is its exact midpoint at d=6
  const c2DirX = Math.sin(pAngle);
  const c2DirY = -Math.cos(pAngle);
  const cEnd = { x: px + c2DirX * 6 * s, y: py + c2DirY * 6 * s };

  // Chord 1 (a=4, b=9, half-len=6.5s)
  const theta = Math.asin(Math.sqrt(14) / 4.5);
  const poAngle = pAngle + Math.PI;
  const c1Angle = poAngle - theta;
  const c1DirX = Math.cos(c1Angle);
  const c1DirY = Math.sin(c1Angle);
  const bEnd = { x: px + c1DirX * 9 * s, y: py + c1DirY * 9 * s };
  const aEnd = { x: px - c1DirX * 4 * s, y: py - c1DirY * 4 * s };

  return { s, px, py, c2DirX, c2DirY, cEnd, aEnd, bEnd };
}

/** Shared geometry helper for Level 6 (Secant-Secant) */
function getSecantGeom(cx: number, cy: number, R: number) {
  const innerR = R * 0.62;
  const opDist = innerR * 1.9325;
  const px = cx - opDist;
  const py = cy;
  return { innerR, px, py, opDist };
}

export function computeHandlePosition(level: LevelDef, value: number, layout: DialLayout): Point2D {
  const { cx, cy, radius: R } = layout;

  switch (level.kind) {
    case 'central_angle': {
      const base = level.params.baseAngleDeg ?? 28;
      return pointOnCircle(cx, cy, R, base + value);
    }
    case 'inscribed_angle': {
      const aDeg = level.params.baseAngleDeg ?? 18;
      return pointOnCircle(cx, cy, R, aDeg + 2 * value);
    }
    case 'semicircle_angle': {
      const aDeg = level.params.baseAngleDeg ?? 270;
      const cDeg = level.params.vertexAngleDeg ?? 332;
      const A = pointOnCircle(cx, cy, R, aDeg);
      const C = pointOnCircle(cx, cy, R, cDeg);
      const angCA = Math.atan2(A.y - C.y, A.x - C.x);
      const beamAng = angCA - (value * Math.PI) / 180;
      const len = R * 1.38;
      return { x: C.x + Math.cos(beamAng) * len, y: C.y + Math.sin(beamAng) * len };
    }
    case 'tangent_radius': {
      const tDeg = level.params.baseAngleDeg ?? 52;
      const T = pointOnCircle(cx, cy, R, tDeg);
      const angTO = Math.atan2(cy - T.y, cx - T.x);
      const tanAng = angTO - (value * Math.PI) / 180;
      const armLen = R * 0.68;
      return { x: T.x + Math.cos(tanAng) * armLen, y: T.y + Math.sin(tanAng) * armLen };
    }
    case 'intersecting_chords': {
      const g = getIntersectingChordGeom(cx, cy, R);
      return {
        x: g.px - g.c2DirX * value * g.s,
        y: g.py - g.c2DirY * value * g.s,
      };
    }
    case 'secant_secant': {
      const g = getSecantGeom(cx, cy, R);
      const halfRad = ((value * 0.5) * Math.PI) / 180;
      const armLen = g.opDist + g.innerR * 0.85;
      return {
        x: g.px + Math.cos(-halfRad) * armLen,
        y: g.py + Math.sin(-halfRad) * armLen,
      };
    }
    case 'tangent_chord_finale': {
      const aDeg = level.params.baseAngleDeg ?? 325;
      const arcSpan = level.params.arcSpanDeg ?? 148;
      const A = pointOnCircle(cx, cy, R, aDeg);
      const B = pointOnCircle(cx, cy, R, aDeg + arcSpan);
      const angAB = Math.atan2(B.y - A.y, B.x - A.x);
      // Tangent on the clockwise/outer side of chord AB is counterclockwise by value from AB
      const tanAng = angAB - (value * Math.PI) / 180;
      const armLen = R * 0.72;
      return { x: A.x + Math.cos(tanAng) * armLen, y: A.y + Math.sin(tanAng) * armLen };
    }
  }
}

export function valueFromPointer(level: LevelDef, px: number, py: number, layout: DialLayout): number {
  const { cx, cy, radius: R } = layout;
  let raw = level.startVal;

  switch (level.kind) {
    case 'central_angle': {
      const base = level.params.baseAngleDeg ?? 28;
      const ptrDeg = normDeg((Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90);
      raw = normDeg(ptrDeg - base);
      if (raw > 260) raw = level.minVal;
      break;
    }
    case 'inscribed_angle': {
      const aDeg = level.params.baseAngleDeg ?? 18;
      const ptrDeg = normDeg((Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90);
      let arc = normDeg(ptrDeg - aDeg);
      if (arc > 280) arc = level.minVal * 2;
      raw = arc * 0.5;
      break;
    }
    case 'semicircle_angle': {
      const aDeg = level.params.baseAngleDeg ?? 270;
      const cDeg = level.params.vertexAngleDeg ?? 332;
      const A = pointOnCircle(cx, cy, R, aDeg);
      const C = pointOnCircle(cx, cy, R, cDeg);
      const angCA = Math.atan2(A.y - C.y, A.x - C.x);
      const angPtr = Math.atan2(py - C.y, px - C.x);
      let diff = ((angCA - angPtr) * 180) / Math.PI;
      diff = normDeg(diff);
      if (diff > 240) diff = level.minVal;
      raw = diff;
      break;
    }
    case 'tangent_radius': {
      const tDeg = level.params.baseAngleDeg ?? 52;
      const T = pointOnCircle(cx, cy, R, tDeg);
      const angTO = Math.atan2(cy - T.y, cx - T.x);
      const angPtr = Math.atan2(py - T.y, px - T.x);
      let diff = normDeg(((angTO - angPtr) * 180) / Math.PI);
      if (diff > 230) diff = level.minVal;
      raw = diff;
      break;
    }
    case 'intersecting_chords': {
      const g = getIntersectingChordGeom(cx, cy, R);
      const dx = px - g.px;
      const dy = py - g.py;
      const proj = -(dx * g.c2DirX + dy * g.c2DirY);
      raw = proj / g.s;
      break;
    }
    case 'secant_secant': {
      const g = getSecantGeom(cx, cy, R);
      const ang = Math.atan2(py - g.py, px - g.px);
      raw = Math.abs((ang * 180) / Math.PI) * 2;
      break;
    }
    case 'tangent_chord_finale': {
      const aDeg = level.params.baseAngleDeg ?? 325;
      const arcSpan = level.params.arcSpanDeg ?? 148;
      const A = pointOnCircle(cx, cy, R, aDeg);
      const B = pointOnCircle(cx, cy, R, aDeg + arcSpan);
      const angAB = Math.atan2(B.y - A.y, B.x - A.x);
      const angPtr = Math.atan2(py - A.y, px - A.x);
      let diff = normDeg(((angAB - angPtr) * 180) / Math.PI);
      if (diff > 240) diff = level.minVal;
      raw = diff;
      break;
    }
  }

  const stepped = Math.round(raw / level.step) * level.step;
  return Math.max(level.minVal, Math.min(level.maxVal, stepped));
}

export interface RenderContextState {
  screen: GameScreen;
  level: LevelDef;
  levelIndex: number;
  lockedRings: boolean[];
  displayValue: number;
  time: number;
  flareIntensity: number;
  errorFlash: number;
  isDragging: boolean;
  isCurrentLocked: boolean;
  particles: Particle[];
  ringAngles: number[];
}

export class AstrolabeRenderer {
  private bgImg: HTMLImageElement | null = null;
  private sunImg: HTMLImageElement | null = null;

  setAssets(bg: HTMLImageElement | null, sun: HTMLImageElement | null): void {
    this.bgImg = bg;
    this.sunImg = sun;
  }

  render(ctx: CanvasRenderingContext2D, layout: DialLayout, st: RenderContextState): void {
    const { width, height, cx, cy, radius: R, outerBezelR } = layout;

    ctx.clearRect(0, 0, width, height);

    // 1. Deep midnight-blue celestial backdrop
    this.drawBackdrop(ctx, width, height, st.time, st.lockedRings);

    // 2. Subtle radial astrolabe aura
    const aura = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, outerBezelR * 1.45);
    aura.addColorStop(0, `rgba(244, 210, 122, ${0.08 + st.flareIntensity * 0.24})`);
    aura.addColorStop(0.6, 'rgba(18, 36, 78, 0.22)');
    aura.addColorStop(1, 'rgba(5, 10, 24, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    // 3. Concentric engraved planetary brass rings
    this.drawAstrolabeFrame(ctx, cx, cy, R, outerBezelR, st);

    // 4. Central Renaissance sun medallion (subtle watermark so geometry lines stay crisp)
    if (this.sunImg && this.sunImg.complete && this.sunImg.naturalWidth > 0) {
      const medSize = R * 0.44;
      ctx.save();
      ctx.globalAlpha = st.screen === 'title' ? 0.55 : 0.2;
      ctx.translate(cx, cy);
      ctx.rotate(st.time * 0.05);
      ctx.drawImage(this.sunImg, -medSize * 0.5, -medSize * 0.5, medSize, medSize);
      ctx.restore();
    }

    // 5. Active theorem geometry & interactive handle (during gameplay)
    if (st.screen !== 'title') {
      this.drawTheoremGeometry(ctx, layout, st);
    }

    // 6. Golden beam flare & starlight particles
    if (st.flareIntensity > 0.01) {
      this.drawGoldenFlare(ctx, cx, cy, outerBezelR, st.flareIntensity, st.time);
    }
    this.drawParticles(ctx, st.particles);
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    lockedRings: boolean[],
  ): void {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#060c1d');
    grad.addColorStop(0.5, '#0b1633');
    grad.addColorStop(1, '#050a18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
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
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.drawImage(this.bgImg, dx, dy, drawW, drawH);
      ctx.restore();
    }

    // Subtle twinkling stars
    const lockedCount = lockedRings.filter(Boolean).length;
    ctx.save();
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197.3) % 1000) / 1000 * w;
      const sy = ((i * 311.7) % 1000) / 1000 * h;
      const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * (1.2 + (i % 5) * 0.35) + i * 2.1));
      const boost = i < lockedCount * 5 ? 1.35 : 0.75;
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 224, 150, ${twinkle * 0.75 * boost})` : `rgba(180, 215, 255, ${twinkle * 0.6})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 4 === 0 ? 1.9 : 1.1) * boost, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawAstrolabeFrame(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    R: number,
    outerBezelR: number,
    st: RenderContextState,
  ): void {
    ctx.save();

    // Deep recessed dial face
    const faceGrad = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, outerBezelR);
    faceGrad.addColorStop(0, 'rgba(13, 25, 56, 0.88)');
    faceGrad.addColorStop(0.84, 'rgba(8, 16, 38, 0.92)');
    faceGrad.addColorStop(1, 'rgba(20, 15, 10, 0.96)');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerBezelR, 0, Math.PI * 2);
    ctx.fill();

    // Outer engraved brass bezel ring
    const bezelGrad = ctx.createLinearGradient(cx - outerBezelR, cy - outerBezelR, cx + outerBezelR, cy + outerBezelR);
    bezelGrad.addColorStop(0, '#f3d485');
    bezelGrad.addColorStop(0.35, '#b88631');
    bezelGrad.addColorStop(0.65, '#7e5619');
    bezelGrad.addColorStop(1, '#e8c166');

    ctx.strokeStyle = bezelGrad;
    ctx.lineWidth = Math.max(4, (outerBezelR - R) * 0.24);
    ctx.beginPath();
    ctx.arc(cx, cy, outerBezelR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bezel lip
    ctx.strokeStyle = 'rgba(236, 195, 105, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Error flash ring tint
    if (st.errorFlash > 0.01) {
      ctx.strokeStyle = `rgba(242, 116, 107, ${st.errorFlash * 0.85})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 360-degree graduated tick marks & major degree numerals
    const tickInner = R + 2;
    const tickMinor = R + (outerBezelR - R) * 0.34;
    const tickMid = R + (outerBezelR - R) * 0.52;
    const tickMajor = R + (outerBezelR - R) * 0.68;

    for (let d = 0; d < 360; d += 5) {
      const rad = degToRad(d);
      const isMajor = d % 30 === 0;
      const isMid = d % 15 === 0;
      const rOut = isMajor ? tickMajor : isMid ? tickMid : tickMinor;
      ctx.strokeStyle = isMajor ? 'rgba(248, 220, 145, 0.92)' : 'rgba(207, 160, 72, 0.48)';
      ctx.lineWidth = isMajor ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * tickInner, cy + Math.sin(rad) * tickInner);
      ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
      ctx.stroke();
    }

    // Degree numerals every 30°
    const labelR = R + (outerBezelR - R) * 0.84;
    const fontSize = Math.max(9, Math.min(13, R * 0.068));
    ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(244, 214, 140, 0.86)';
    for (let d = 0; d < 360; d += 30) {
      const p = pointOnCircle(cx, cy, labelR, d);
      ctx.fillText(`${d}°`, p.x, p.y);
    }

    // 7 Concentric Planetary Rings inside the astrolabe
    for (let i = 0; i < 7; i++) {
      const frac = 0.32 + i * 0.095;
      const ringR = R * frac;
      const isLocked = st.lockedRings[i];
      const isActive = i === st.levelIndex && st.screen === 'playing';
      const angleOffset = st.ringAngles[i] ?? 0;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angleOffset);

      ctx.strokeStyle = isLocked
        ? 'rgba(247, 214, 126, 0.58)'
        : isActive
          ? 'rgba(123, 227, 245, 0.32)'
          : 'rgba(194, 152, 74, 0.16)';
      ctx.lineWidth = isLocked ? 1.8 : isActive ? 1.4 : 1;
      if (!isLocked) ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Small planetary pip orbiting on each concentric ring
      const pipX = ringR;
      const pipY = 0;
      ctx.fillStyle = isLocked ? '#ffe494' : isActive ? '#7be3f5' : 'rgba(194, 152, 74, 0.38)';
      ctx.beginPath();
      ctx.arc(pipX, pipY, isLocked ? 4.2 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      if (isLocked) {
        ctx.strokeStyle = 'rgba(255, 232, 160, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pipX, pipY, 7.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Faint crosshair meridians
    ctx.strokeStyle = 'rgba(207, 160, 72, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - R, cy);
    ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R);
    ctx.lineTo(cx, cy + R);
    ctx.stroke();

    ctx.restore();
  }

  private drawTheoremGeometry(
    ctx: CanvasRenderingContext2D,
    layout: DialLayout,
    st: RenderContextState,
  ): void {
    const { cx, cy, radius: R } = layout;
    const { level, displayValue, isCurrentLocked, time } = st;
    const goldColor = isCurrentLocked ? '#ffe99c' : '#f4d27a';
    const cyanColor = '#7be3f5';

    ctx.save();

    switch (level.kind) {
      case 'central_angle': {
        const base = level.params.baseAngleDeg ?? 28;
        const endDeg = base + displayValue;
        const A = pointOnCircle(cx, cy, R, base);
        const B = pointOnCircle(cx, cy, R, endDeg);

        // Glowing intercepted arc AB
        this.drawGlowArc(ctx, cx, cy, R, base, endDeg, isCurrentLocked ? '#ffe99c' : cyanColor, 5);

        // Shaded central sector
        ctx.fillStyle = isCurrentLocked ? 'rgba(244, 210, 122, 0.18)' : 'rgba(123, 227, 245, 0.12)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R * 0.34, degToRad(base), degToRad(endDeg));
        ctx.closePath();
        ctx.fill();

        // Radii OA & OB
        this.drawBeamLine(ctx, cx, cy, A.x, A.y, '#d8ad56', 2.6);
        this.drawBeamLine(ctx, cx, cy, B.x, B.y, goldColor, 3.2, isCurrentLocked);

        // Angle arc at O
        this.drawGlowArc(ctx, cx, cy, R * 0.34, base, endDeg, goldColor, 2.5);

        // Labels
        this.drawPointTag(ctx, cx, cy, 'O', -16, 14);
        this.drawPointTag(ctx, A.x, A.y, 'A', 14, -10);
        this.drawPointTag(ctx, B.x, B.y, 'B', 14, 14);

        const midAng = base + displayValue * 0.5;
        const angleLblPt = pointOnCircle(cx, cy, R * 0.42, midAng + 14);
        this.drawCallout(ctx, angleLblPt.x, angleLblPt.y, `∠AOB = ${Math.round(displayValue)}°`, goldColor);

        const arcLblPt = pointOnCircle(cx, cy, R * 0.84, midAng - 10);
        this.drawCallout(
          ctx,
          arcLblPt.x,
          arcLblPt.y,
          isCurrentLocked ? `arc AB = ${level.targetVal}°` : `Target arc = ${level.targetVal}°`,
          cyanColor,
        );
        break;
      }

      case 'inscribed_angle': {
        const cDeg = level.params.vertexAngleDeg ?? 242;
        const aDeg = level.params.baseAngleDeg ?? 18;
        const bDeg = aDeg + displayValue * 2;
        const C = pointOnCircle(cx, cy, R, cDeg);
        const A = pointOnCircle(cx, cy, R, aDeg);
        const B = pointOnCircle(cx, cy, R, bDeg);

        // Glowing intercepted arc AB
        this.drawGlowArc(ctx, cx, cy, R, aDeg, bDeg, isCurrentLocked ? '#ffe99c' : cyanColor, 5);

        // Chords CA & CB
        this.drawBeamLine(ctx, C.x, C.y, A.x, A.y, '#d8ad56', 2.6);
        this.drawBeamLine(ctx, C.x, C.y, B.x, B.y, goldColor, 3.2, isCurrentLocked);

        // Inscribed angle arc at C
        const angCA = Math.atan2(A.y - C.y, A.x - C.x);
        const angCB = Math.atan2(B.y - C.y, B.x - C.x);
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(C.x, C.y, R * 0.28, angCA, angCB);
        ctx.stroke();

        // Points & callouts
        this.drawPointTag(ctx, C.x, C.y, 'C', -16, 4);
        this.drawPointTag(ctx, A.x, A.y, 'A', 12, -12);
        this.drawPointTag(ctx, B.x, B.y, 'B', 14, 12);

        const midC = (angCA + angCB) * 0.5;
        this.drawCallout(
          ctx,
          C.x + Math.cos(midC) * R * 0.44,
          C.y + Math.sin(midC) * R * 0.44,
          `∠ACB = ${Math.round(displayValue)}°`,
          goldColor,
        );

        const midArcPt = pointOnCircle(cx, cy, R * 0.82, aDeg + displayValue);
        this.drawCallout(
          ctx,
          midArcPt.x,
          midArcPt.y,
          isCurrentLocked ? `arc AB = ${level.params.arcSpanDeg}°` : `Target arc = ${level.params.arcSpanDeg}°`,
          cyanColor,
        );
        break;
      }

      case 'semicircle_angle': {
        const aDeg = level.params.baseAngleDeg ?? 270;
        const cDeg = level.params.vertexAngleDeg ?? 332;
        const A = pointOnCircle(cx, cy, R, aDeg);
        const B = pointOnCircle(cx, cy, R, aDeg + 180);
        const C = pointOnCircle(cx, cy, R, cDeg);
        const handle = computeHandlePosition(level, displayValue, layout);

        // Lower 180° semicircle arc glow
        this.drawGlowArc(ctx, cx, cy, R, 90, 270, cyanColor, 4.5);

        // Fixed diameter AB through center O
        this.drawBeamLine(ctx, A.x, A.y, B.x, B.y, cyanColor, 2.8);
        // Fixed chord CA
        this.drawBeamLine(ctx, C.x, C.y, A.x, A.y, '#d8ad56', 2.6);
        // Movable beam from C
        this.drawBeamLine(ctx, C.x, C.y, handle.x, handle.y, goldColor, 3.2, isCurrentLocked);

        // Right-angle square when locked or at 90°
        const angCA = Math.atan2(A.y - C.y, A.x - C.x);
        const angBeam = Math.atan2(handle.y - C.y, handle.x - C.x);
        if (Math.abs(displayValue - 90) <= 1) {
          this.drawRightAngleSquare(ctx, C.x, C.y, angCA, angBeam, 16, '#ffe99c');
        } else {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(C.x, C.y, R * 0.24, angBeam, angCA);
          ctx.stroke();
        }

        this.drawPointTag(ctx, cx, cy, 'O', 0, 16);
        this.drawPointTag(ctx, A.x, A.y, 'A', -16, 4);
        this.drawPointTag(ctx, B.x, B.y, 'B', 16, 4);
        this.drawPointTag(ctx, C.x, C.y, 'C', -6, -16);

        this.drawCallout(ctx, cx, cy + R * 0.62, 'Semicircle = 180°', cyanColor);
        const midAng = (angCA + angBeam) * 0.5;
        this.drawCallout(
          ctx,
          C.x + Math.cos(midAng) * R * 0.42,
          C.y + Math.sin(midAng) * R * 0.42,
          `∠ACB = ${Math.round(displayValue)}°`,
          goldColor,
        );
        break;
      }

      case 'tangent_radius': {
        const tDeg = level.params.baseAngleDeg ?? 52;
        const T = pointOnCircle(cx, cy, R, tDeg);
        const handle = computeHandlePosition(level, displayValue, layout);
        // Opposite end of tangent bar through T
        const oppX = T.x - (handle.x - T.x) * 0.72;
        const oppY = T.y - (handle.y - T.y) * 0.72;

        // Radius OT
        this.drawBeamLine(ctx, cx, cy, T.x, T.y, cyanColor, 3.0);
        // Rotating tangent sighting bar
        this.drawBeamLine(ctx, oppX, oppY, handle.x, handle.y, goldColor, 3.4, isCurrentLocked);

        const angTO = Math.atan2(cy - T.y, cx - T.x);
        const angTP = Math.atan2(handle.y - T.y, handle.x - T.x);
        if (Math.abs(displayValue - 90) <= 1) {
          this.drawRightAngleSquare(ctx, T.x, T.y, angTO, angTP, 16, '#ffe99c');
        } else {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(T.x, T.y, R * 0.24, angTP, angTO);
          ctx.stroke();
        }

        this.drawPointTag(ctx, cx, cy, 'O', -14, 14);
        this.drawPointTag(ctx, T.x, T.y, 'T', 16, 4);
        this.drawPointTag(ctx, handle.x, handle.y, 'P', 0, -18);

        const midAng = (angTO + angTP) * 0.5;
        this.drawCallout(
          ctx,
          T.x + Math.cos(midAng) * R * 0.42,
          T.y + Math.sin(midAng) * R * 0.42,
          `∠OTP = ${Math.round(displayValue)}°`,
          goldColor,
        );
        break;
      }

      case 'intersecting_chords': {
        const g = getIntersectingChordGeom(cx, cy, R);
        const dEnd = computeHandlePosition(level, displayValue, layout);

        // Brass vernier track along Chord 2 from d=2 to d=10
        const trackStart = { x: g.px - g.c2DirX * 2 * g.s, y: g.py - g.c2DirY * 2 * g.s };
        const trackEnd = { x: g.px - g.c2DirX * 10 * g.s, y: g.py - g.c2DirY * 10 * g.s };
        ctx.save();
        ctx.strokeStyle = 'rgba(207, 160, 72, 0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(trackStart.x, trackStart.y);
        ctx.lineTo(trackEnd.x, trackEnd.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Fixed Chord 1 (a = 4, b = 9)
        this.drawBeamLine(ctx, g.aEnd.x, g.aEnd.y, g.px, g.py, cyanColor, 3.0);
        this.drawBeamLine(ctx, g.px, g.py, g.bEnd.x, g.bEnd.y, '#59b9e6', 3.0);

        // Chord 2: fixed c = 6, movable d
        this.drawBeamLine(ctx, g.px, g.py, g.cEnd.x, g.cEnd.y, '#d8ad56', 3.0);
        this.drawBeamLine(ctx, g.px, g.py, dEnd.x, dEnd.y, goldColor, 3.8, isCurrentLocked);

        // Pivot pin P
        ctx.fillStyle = '#fff0be';
        ctx.beginPath();
        ctx.arc(g.px, g.py, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Segment midpoints for crisp labels
        this.drawCallout(ctx, (g.aEnd.x + g.px) * 0.5 - 12, (g.aEnd.y + g.py) * 0.5 - 14, 'a = 4', cyanColor);
        this.drawCallout(ctx, (g.bEnd.x + g.px) * 0.5 + 14, (g.bEnd.y + g.py) * 0.5 - 12, 'b = 9', cyanColor);
        this.drawCallout(ctx, (g.cEnd.x + g.px) * 0.5 + 16, (g.cEnd.y + g.py) * 0.5 + 10, 'c = 6', '#f4d27a');
        this.drawCallout(
          ctx,
          (dEnd.x + g.px) * 0.5 - 16,
          (dEnd.y + g.py) * 0.5 - 14,
          `d = ${Math.round(displayValue)}`,
          goldColor,
        );
        break;
      }

      case 'secant_secant': {
        const g = getSecantGeom(cx, cy, R);
        const halfRad = ((displayValue * 0.5) * Math.PI) / 180;
        const armLen = g.opDist + g.innerR * 0.85;

        // Draw inner active theorem circle cleanly
        ctx.strokeStyle = 'rgba(244, 210, 122, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, g.innerR, 0, Math.PI * 2);
        ctx.stroke();

        // Highlighted near arc (40° centered at 270°) & far arc (116° centered at 90°)
        this.drawGlowArc(ctx, cx, cy, g.innerR, 250, 290, cyanColor, 5.5);
        this.drawGlowArc(ctx, cx, cy, g.innerR, 32, 148, '#f0a64b', 5.5);

        // Two symmetric secant beams from P
        const topEnd = {
          x: g.px + Math.cos(-halfRad) * armLen,
          y: g.py + Math.sin(-halfRad) * armLen,
        };
        const botEnd = {
          x: g.px + Math.cos(halfRad) * armLen,
          y: g.py + Math.sin(halfRad) * armLen,
        };
        this.drawBeamLine(ctx, g.px, g.py, topEnd.x, topEnd.y, goldColor, 3.0, isCurrentLocked);
        this.drawBeamLine(ctx, g.px, g.py, botEnd.x, botEnd.y, goldColor, 3.0, isCurrentLocked);

        // Angle arc at exterior point P
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(g.px, g.py, g.innerR * 0.42, -halfRad, halfRad);
        ctx.stroke();

        // Exterior pivot P
        ctx.fillStyle = '#fff0be';
        ctx.beginPath();
        ctx.arc(g.px, g.py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        this.drawPointTag(ctx, g.px, g.py, 'P', -16, 0);

        this.drawCallout(ctx, cx - g.innerR * 0.62, cy, '40°', cyanColor);
        this.drawCallout(ctx, cx + g.innerR * 0.66, cy, '116°', '#f0a64b');
        this.drawCallout(ctx, g.px + g.innerR * 0.56, g.py - g.innerR * 0.46, `∠P = ${Math.round(displayValue)}°`, goldColor);
        break;
      }

      case 'tangent_chord_finale': {
        const aDeg = level.params.baseAngleDeg ?? 325;
        const arcSpan = level.params.arcSpanDeg ?? 148;
        const bDeg = aDeg + arcSpan;
        const A = pointOnCircle(cx, cy, R, aDeg);
        const B = pointOnCircle(cx, cy, R, bDeg);
        const handle = computeHandlePosition(level, displayValue, layout);
        const oppX = A.x - (handle.x - A.x) * 0.55;
        const oppY = A.y - (handle.y - A.y) * 0.55;

        // Glowing arc AB
        this.drawGlowArc(ctx, cx, cy, R, aDeg, bDeg, isCurrentLocked ? '#ffe99c' : cyanColor, 5);

        // Radii OA & OB showing central angle 148°
        ctx.save();
        ctx.setLineDash([5, 5]);
        this.drawBeamLine(ctx, cx, cy, A.x, A.y, 'rgba(123, 227, 245, 0.72)', 2.0);
        this.drawBeamLine(ctx, cx, cy, B.x, B.y, 'rgba(123, 227, 245, 0.72)', 2.0);
        ctx.restore();

        // Central angle arc at O
        this.drawGlowArc(ctx, cx, cy, R * 0.28, aDeg, bDeg, cyanColor, 2.2);

        // Chord AB
        this.drawBeamLine(ctx, A.x, A.y, B.x, B.y, '#d8ad56', 2.8);

        // Movable tangent-chord sighting arm at A
        this.drawBeamLine(ctx, oppX, oppY, handle.x, handle.y, goldColor, 3.4, isCurrentLocked);

        const angAB = Math.atan2(B.y - A.y, B.x - A.x);
        const angAT = Math.atan2(handle.y - A.y, handle.x - A.x);
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(A.x, A.y, R * 0.25, angAT, angAB);
        ctx.stroke();

        this.drawPointTag(ctx, cx, cy, 'O', -16, 12);
        this.drawPointTag(ctx, A.x, A.y, 'A', -16, -12);
        this.drawPointTag(ctx, B.x, B.y, 'B', 16, 10);
        this.drawPointTag(ctx, handle.x, handle.y, 'T', 12, -12);

        const midCenter = pointOnCircle(cx, cy, R * 0.44, aDeg + arcSpan * 0.5);
        this.drawCallout(ctx, midCenter.x, midCenter.y, `∠AOB = ${arcSpan}°`, cyanColor);

        const midTan = (angAB + angAT) * 0.5;
        this.drawCallout(
          ctx,
          A.x + Math.cos(midTan) * R * 0.44,
          A.y + Math.sin(midTan) * R * 0.44,
          `∠TAB = ${Math.round(displayValue)}°`,
          goldColor,
        );
        break;
      }
    }

    // Draw interactive glowing brass handle
    if (!isCurrentLocked) {
      const handle = computeHandlePosition(level, displayValue, layout);
      const pulse = 1 + 0.14 * Math.sin(time * 4.2);

      // Outer pulse ring
      ctx.strokeStyle = st.isDragging ? 'rgba(255, 240, 180, 0.95)' : 'rgba(244, 210, 122, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(handle.x, handle.y, (st.isDragging ? 18 : 15) * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Solid brass knob
      const knobGrad = ctx.createRadialGradient(handle.x - 3, handle.y - 3, 1, handle.x, handle.y, 10);
      knobGrad.addColorStop(0, '#fff7d6');
      knobGrad.addColorStop(0.55, '#e8bc5c');
      knobGrad.addColorStop(1, '#8a5d1c');
      ctx.fillStyle = knobGrad;
      ctx.beginPath();
      ctx.arc(handle.x, handle.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff4cc';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawGlowArc(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    startDeg: number,
    endDeg: number,
    color: string,
    width: number,
  ): void {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, degToRad(startDeg), degToRad(endDeg));
    ctx.stroke();
    ctx.restore();
  }

  private drawBeamLine(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    width: number,
    glow = false,
  ): void {
    ctx.save();
    if (glow) {
      ctx.shadowColor = '#ffe699';
      ctx.shadowBlur = 18;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  private drawRightAngleSquare(
    ctx: CanvasRenderingContext2D,
    vx: number,
    vy: number,
    ang1: number,
    ang2: number,
    size: number,
    color: string,
  ): void {
    const p1x = vx + Math.cos(ang1) * size;
    const p1y = vy + Math.sin(ang1) * size;
    const p2x = vx + Math.cos(ang2) * size;
    const p2y = vy + Math.sin(ang2) * size;
    const cornerX = p1x + (p2x - vx);
    const cornerY = p1y + (p2y - vy);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(cornerX, cornerY);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();
    ctx.restore();
  }

  private drawPointTag(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    label: string,
    ox: number,
    oy: number,
  ): void {
    ctx.save();
    ctx.fillStyle = '#fff0be';
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 14px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#070d1e';
    ctx.fillText(label, x + ox + 1, y + oy + 1);
    ctx.fillStyle = '#f8e6ba';
    ctx.fillText(label, x + ox, y + oy);
    ctx.restore();
  }

  private drawCallout(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    color: string,
  ): void {
    ctx.save();
    ctx.font = '700 13px Spectral, Georgia, serif';
    const w = ctx.measureText(text).width + 16;
    const h = 24;
    ctx.fillStyle = 'rgba(7, 13, 30, 0.86)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  private drawGoldenFlare(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    intensity: number,
    time: number,
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const ang = (i * Math.PI) / (rays * 0.5) + time * 0.4;
      const len = outerR * (1.15 + intensity * 0.35);
      const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
      grad.addColorStop(0, `rgba(255, 236, 168, ${intensity * 0.55})`);
      grad.addColorStop(1, 'rgba(255, 210, 90, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 4 + intensity * 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    if (particles.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
