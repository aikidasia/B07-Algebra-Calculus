import type { OverInflatedBurst, RippleEffect, ShieldDome, Threat } from './types';

export interface RadarLayout {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  radiusPx: number;
  unitPx: number; // pixels per 1 coordinate unit (-10..10 spans 20 units)
}

export interface RenderState {
  time: number;
  sweepAngle: number;
  threats: Threat[];
  selectedThreatId: number | null;
  domes: ShieldDome[];
  bursts: OverInflatedBurst[];
  ripples: RippleEffect[];
  playerH: number;
  playerK: number;
  playerR: number;
  isDragging: boolean;
  overloadFlash: number;
  shakeIntensity: number;
  standbyCities: Array<{ h: number; k: number; name: string }>;
}

export class RadarRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private layout: RadarLayout = {
    width: 600,
    height: 600,
    centerX: 300,
    centerY: 300,
    radiusPx: 260,
    unitPx: 26,
  };

  private citySprite: HTMLImageElement;
  private stormSprite: HTMLImageElement;
  private cityReady = false;
  private stormReady = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;

    this.citySprite = new Image();
    this.citySprite.onload = () => {
      this.cityReady = true;
    };
    this.citySprite.src = 'assets/sprites/city_beacon.png';

    this.stormSprite = new Image();
    this.stormSprite.onload = () => {
      this.stormReady = true;
    };
    this.stormSprite.src = 'assets/sprites/storm_cell.png';
  }

  public resize(): RadarLayout {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(200, Math.floor(rect.width));
    const height = Math.max(200, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(width * this.dpr);
    this.canvas.height = Math.floor(height * this.dpr);

    const minDim = Math.min(width, height);
    const margin = Math.max(22, Math.min(38, minDim * 0.065));
    const radiusPx = Math.max(80, minDim * 0.5 - margin);

    this.layout = {
      width,
      height,
      centerX: width * 0.5,
      centerY: height * 0.5,
      radiusPx,
      unitPx: radiusPx / 10,
    };
    return this.layout;
  }

  public getLayout(): RadarLayout {
    return this.layout;
  }

  public gridToScreen(x: number, y: number): { sx: number; sy: number } {
    return {
      sx: this.layout.centerX + x * this.layout.unitPx,
      sy: this.layout.centerY - y * this.layout.unitPx,
    };
  }

  public screenToGrid(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.layout.centerX) / this.layout.unitPx,
      y: (this.layout.centerY - sy) / this.layout.unitPx,
    };
  }

  public render(state: RenderState): void {
    const ctx = this.ctx;
    const { width, height, centerX, centerY, radiusPx, unitPx } = this.layout;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle camera shake on overload or over-inflation
    if (state.shakeIntensity > 0.01) {
      const mag = state.shakeIntensity * 7;
      const ox = (Math.sin(state.time * 57) * 0.6 + Math.cos(state.time * 91) * 0.4) * mag;
      const oy = (Math.cos(state.time * 63) * 0.6 + Math.sin(state.time * 83) * 0.4) * mag;
      ctx.translate(ox, oy);
    }

    ctx.clearRect(-20, -20, width + 40, height + 40);

    // 1. Deep obsidian radar disc backdrop
    const discGrad = ctx.createRadialGradient(centerX, centerY, radiusPx * 0.05, centerX, centerY, radiusPx * 1.06);
    discGrad.addColorStop(0, '#092230');
    discGrad.addColorStop(0.55, '#061520');
    discGrad.addColorStop(0.92, '#040c15');
    discGrad.addColorStop(1, '#02070d');

    ctx.beginPath();
    ctx.arc(centerX, centerY, radiusPx + 10, 0, Math.PI * 2);
    ctx.fillStyle = discGrad;
    ctx.fill();

    // Outer metallic bezel
    ctx.beginPath();
    ctx.arc(centerX, centerY, radiusPx + 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16, 232, 152, 0.34)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Degree tick marks around outer bezel
    ctx.save();
    ctx.strokeStyle = 'rgba(16, 232, 152, 0.28)';
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const inner = deg % 45 === 0 ? radiusPx + 2 : radiusPx + 5;
      const outer = radiusPx + 10;
      ctx.lineWidth = deg % 90 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(rad) * inner, centerY + Math.sin(rad) * inner);
      ctx.lineTo(centerX + Math.cos(rad) * outer, centerY + Math.sin(rad) * outer);
      ctx.stroke();
    }
    ctx.restore();

    // Clip interior of radar scope for grid, sweep, domes, storms
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radiusPx + 1, 0, Math.PI * 2);
    ctx.clip();

    // 2. Coordinate Grid (-10 to +10)
    this.drawCoordinateGrid(ctx, centerX, centerY, radiusPx, unitPx);

    // 3. Concentric Emerald Radar Rings (r = 2, 4, 6, 8, 10)
    this.drawConcentricRings(ctx, centerX, centerY, unitPx);

    // 4. Rotating Radar Sweep Phosphor Cone
    this.drawSweepBeam(ctx, centerX, centerY, radiusPx, state.sweepAngle);

    // 5. Standby / Background Cities
    for (const city of state.standbyCities) {
      const occupied =
        state.threats.some((t) => t.equation.h === city.h && t.equation.k === city.k) ||
        state.domes.some((d) => d.h === city.h && d.k === city.k);
      if (!occupied) {
        this.drawStandbyCity(ctx, city.h, city.k, city.name);
      }
    }

    // 6. Deployed Shield Domes
    for (const dome of state.domes) {
      this.drawShieldDome(ctx, dome, state.time);
    }

    // 7. Ripple Effects
    for (const ripple of state.ripples) {
      this.drawRipple(ctx, ripple);
    }

    // 8. Active Threatened Cities & Expanding Storm Fronts
    for (const threat of state.threats) {
      const isSelected = threat.id === state.selectedThreatId;
      this.drawThreat(ctx, threat, isSelected, state.time);
    }

    // 9. Over-Inflated Energy-Draining Bursts (e.g. forgetting sqrt(r^2))
    for (const burst of state.bursts) {
      this.drawOverInflatedBurst(ctx, burst, state.time);
    }

    // 10. Player Interactive Shield Preview Circle
    this.drawPlayerPreview(ctx, state.playerH, state.playerK, state.playerR, state.isDragging, state.time);

    // 11. Subtle CRT / Radar Scanlines & Overload Glitch Overlay
    if (state.overloadFlash > 0.01) {
      this.drawOverloadGlitch(ctx, width, height, state.overloadFlash, state.time);
    }

    ctx.restore(); // End clip

    // Outer crisp rim highlight
    ctx.beginPath();
    ctx.arc(centerX, centerY, radiusPx + 1, 0, Math.PI * 2);
    ctx.strokeStyle = state.overloadFlash > 0.1
      ? `rgba(255, 59, 92, ${0.45 + state.overloadFlash * 0.5})`
      : 'rgba(16, 232, 152, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Axis end labels (X, Y) just outside the circle rim for instant legibility
    ctx.font = `700 ${Math.max(11, Math.min(14, unitPx * 0.52))}px "Space Mono", monospace`;
    ctx.fillStyle = '#38e8ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+X', centerX + radiusPx + 18, centerY);
    ctx.fillText('−X', centerX - radiusPx - 18, centerY);
    ctx.fillText('+Y', centerX, centerY - radiusPx - 16);
    ctx.fillText('−Y', centerX, centerY + radiusPx + 16);

    ctx.restore();
  }

  private drawCoordinateGrid(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radiusPx: number,
    unitPx: number
  ): void {
    // Minor & major grid lines
    for (let i = -10; i <= 10; i++) {
      if (i === 0) continue;
      const isMajor = i % 5 === 0;
      ctx.strokeStyle = isMajor ? 'rgba(16, 232, 152, 0.22)' : 'rgba(16, 232, 152, 0.085)';
      ctx.lineWidth = isMajor ? 1.1 : 0.75;

      const xPos = cx + i * unitPx;
      ctx.beginPath();
      ctx.moveTo(xPos, cy - radiusPx);
      ctx.lineTo(xPos, cy + radiusPx);
      ctx.stroke();

      const yPos = cy - i * unitPx;
      ctx.beginPath();
      ctx.moveTo(cx - radiusPx, yPos);
      ctx.lineTo(cx + radiusPx, yPos);
      ctx.stroke();
    }

    // Main X and Y Axes
    ctx.strokeStyle = 'rgba(16, 232, 152, 0.58)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - radiusPx, cy);
    ctx.lineTo(cx + radiusPx, cy);
    ctx.moveTo(cx, cy - radiusPx);
    ctx.lineTo(cx, cy + radiusPx);
    ctx.stroke();

    // Coordinate tick marks & numeric labels
    const labelFontPx = Math.max(9, Math.min(11, Math.floor(unitPx * 0.42)));
    ctx.font = `700 ${labelFontPx}px "Space Mono", monospace`;
    ctx.fillStyle = 'rgba(160, 240, 212, 0.78)';

    for (let i = -8; i <= 8; i += 2) {
      if (i === 0) continue;
      const xPos = cx + i * unitPx;
      const yPos = cy - i * unitPx;

      // X ticks
      ctx.strokeStyle = 'rgba(16, 232, 152, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(xPos, cy - 3.5);
      ctx.lineTo(xPos, cy + 3.5);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(i), xPos, cy + 5);

      // Y ticks
      ctx.beginPath();
      ctx.moveTo(cx - 3.5, yPos);
      ctx.lineTo(cx + 3.5, yPos);
      ctx.stroke();

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i), cx - 6, yPos);
    }

    // Origin label
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(56, 232, 255, 0.85)';
    ctx.fillText('0', cx - 5, cy + 4);
  }

  private drawConcentricRings(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    unitPx: number
  ): void {
    for (let r = 2; r <= 10; r += 2) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * unitPx, 0, Math.PI * 2);
      ctx.strokeStyle = r === 10 ? 'rgba(16, 232, 152, 0.34)' : 'rgba(16, 232, 152, 0.16)';
      ctx.lineWidth = r % 4 === 0 ? 1.15 : 0.85;
      ctx.setLineDash(r % 4 === 0 ? [] : [4, 4]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  private drawSweepBeam(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radiusPx: number,
    sweepAngle: number
  ): void {
    // Draw trailing wedge in 16 smooth slices for universal browser support
    const trailSpan = 0.68; // radians (~39 deg)
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const a0 = sweepAngle - trailSpan * (1 - t0);
      const a1 = sweepAngle - trailSpan * (1 - t1);
      const alpha = t1 * t1 * 0.18;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radiusPx, a0, a1);
      ctx.closePath();
      ctx.fillStyle = `rgba(16, 232, 152, ${alpha.toFixed(4)})`;
      ctx.fill();
    }

    // Leading bright sweep needle
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * radiusPx, cy + Math.sin(sweepAngle) * radiusPx);
    ctx.strokeStyle = 'rgba(84, 255, 198, 0.9)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#10e898';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  private drawStandbyCity(ctx: CanvasRenderingContext2D, h: number, k: number, name: string): void {
    const { sx, sy } = this.gridToScreen(h, k);
    const size = Math.max(16, this.layout.unitPx * 0.78);
    ctx.save();
    ctx.globalAlpha = 0.34;
    if (this.cityReady) {
      ctx.drawImage(this.citySprite, sx - size * 0.5, sy - size * 0.5, size, size);
    } else {
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#10e898';
      ctx.fill();
    }
    ctx.font = `700 9px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#7ac5b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(name, sx, sy + size * 0.52);
    ctx.restore();
  }

  private drawShieldDome(ctx: CanvasRenderingContext2D, dome: ShieldDome, time: number): void {
    const { sx, sy } = this.gridToScreen(dome.h, dome.k);
    const animScale = Math.min(1, dome.deployAnim);
    const eased = 1 - Math.pow(1 - animScale, 3);
    const rPx = dome.r * this.layout.unitPx * eased;
    const fade = dome.age > 9 ? Math.max(0.28, 1 - (dome.age - 9) * 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = fade;

    // Translucent cyan/emerald dome fill
    const domeGrad = ctx.createRadialGradient(sx, sy, rPx * 0.1, sx, sy, Math.max(1, rPx));
    domeGrad.addColorStop(0, 'rgba(56, 232, 255, 0.08)');
    domeGrad.addColorStop(0.75, 'rgba(16, 232, 152, 0.16)');
    domeGrad.addColorStop(1, 'rgba(56, 232, 255, 0.34)');

    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.fillStyle = domeGrad;
    ctx.fill();

    // Glowing shield rim
    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = '#10e898';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Animated inner telemetry ring
    const pulseR = rPx * (0.86 + 0.04 * Math.sin(time * 3 + dome.id));
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(2, pulseR), 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16, 232, 152, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Protected city beacon icon at center
    const iconSize = Math.max(22, this.layout.unitPx * 0.95);
    if (this.cityReady) {
      ctx.drawImage(this.citySprite, sx - iconSize * 0.5, sy - iconSize * 0.5, iconSize, iconSize);
    }

    // Label
    ctx.font = `700 10px "Space Mono", monospace`;
    ctx.fillStyle = '#c4fff0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`${dome.cityName} (${dome.h},${dome.k}) r=${dome.r}`, sx, sy + iconSize * 0.54);

    ctx.restore();
  }

  private drawThreat(ctx: CanvasRenderingContext2D, threat: Threat, isSelected: boolean, time: number): void {
    const { h, k, r } = threat.equation;
    const { sx, sy } = this.gridToScreen(h, k);
    const unitPx = this.layout.unitPx;

    // Illumination from radar sweep makes hidden/dim storm cells blaze brightly
    const vis = 0.42 + 0.58 * threat.illumination;
    const urgent = threat.progress > 0.7;

    ctx.save();

    // 1. Expanding Storm Front Circle (grows larger over time toward breach)
    const stormRadiusPx = Math.max(unitPx * 0.55, (0.28 + threat.progress * 0.92) * r * unitPx);
    const frontGrad = ctx.createRadialGradient(sx, sy, stormRadiusPx * 0.25, sx, sy, stormRadiusPx);
    frontGrad.addColorStop(0, `rgba(255, 59, 92, ${(0.04 * vis).toFixed(3)})`);
    frontGrad.addColorStop(0.75, `rgba(255, 92, 56, ${(0.14 * vis).toFixed(3)})`);
    frontGrad.addColorStop(1, `rgba(255, 59, 92, ${(0.36 * vis).toFixed(3)})`);

    ctx.beginPath();
    ctx.arc(sx, sy, stormRadiusPx, 0, Math.PI * 2);
    ctx.fillStyle = frontGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sx, sy, stormRadiusPx, 0, Math.PI * 2);
    ctx.strokeStyle = urgent
      ? `rgba(255, 59, 92, ${(0.65 + 0.35 * Math.sin(time * 12)).toFixed(3)})`
      : `rgba(255, 140, 48, ${(0.45 + 0.45 * threat.illumination).toFixed(3)})`;
    ctx.lineWidth = isSelected ? 2.4 : 1.7;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -time * 24;
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Swirling Storm Cell Icons orbiting the expanding storm front
    const stormIconSize = Math.max(22, unitPx * 1.05);
    const cellCount = 2;
    for (let i = 0; i < cellCount; i++) {
      const orbitAngle = time * 0.85 + threat.id * 1.7 + i * Math.PI;
      const cx = sx + Math.cos(orbitAngle) * stormRadiusPx;
      const cy = sy + Math.sin(orbitAngle) * stormRadiusPx;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-time * 2.2);
      ctx.globalAlpha = 0.45 + 0.55 * threat.illumination;
      if (this.stormReady) {
        ctx.drawImage(this.stormSprite, -stormIconSize * 0.5, -stormIconSize * 0.5, stormIconSize, stormIconSize);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#ff3b5c';
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Target City Hub at (h, k) — flickers dark if blackoutTimer > 0
    const citySize = Math.max(24, unitPx * 1.02);
    const blackoutFlicker = threat.blackoutTimer > 0 && Math.sin(time * 36) > 0;

    ctx.save();
    ctx.globalAlpha = blackoutFlicker ? 0.18 : 0.92;
    if (this.cityReady) {
      ctx.drawImage(this.citySprite, sx - citySize * 0.5, sy - citySize * 0.5, citySize, citySize);
    }
    ctx.restore();

    // Target reticle brackets for selected threat
    if (isSelected) {
      const b = citySize * 0.68 + Math.sin(time * 5) * 2;
      const arm = 7;
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 2;
      const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
      for (const [dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(sx + dx * b, sy + dy * (b - arm));
        ctx.lineTo(sx + dx * b, sy + dy * b);
        ctx.lineTo(sx + dx * (b - arm), sy + dy * b);
        ctx.stroke();
      }
    }

    // City Name Tag & Progress Readout
    const pct = Math.min(100, Math.round(threat.progress * 100));
    ctx.font = `700 11px "Chakra Petch", sans-serif`;
    const tag = `${threat.cityName} · ${pct}%`;
    const tw = ctx.measureText(tag).width + 12;
    const tagY = sy + citySize * 0.62;

    ctx.fillStyle = isSelected ? 'rgba(6, 26, 38, 0.9)' : 'rgba(20, 8, 14, 0.85)';
    ctx.strokeStyle = urgent ? '#ff3b5c' : isSelected ? '#38e8ff' : '#ffb020';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(sx - tw * 0.5, tagY, tw, 18, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = urgent ? '#ffd0d9' : '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, sx, tagY + 9);

    ctx.restore();
  }

  private drawOverInflatedBurst(ctx: CanvasRenderingContext2D, burst: OverInflatedBurst, time: number): void {
    const { sx, sy } = this.gridToScreen(burst.h, burst.k);
    const t = Math.min(1, burst.age / burst.duration);
    const expand = Math.min(1, burst.age * 5.2);
    const alpha = (1 - t) * (0.72 + 0.28 * Math.sin(time * 28));
    const rPx = burst.r * this.layout.unitPx * expand;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.fillStyle = burst.isRootMistake ? 'rgba(255, 59, 92, 0.24)' : 'rgba(255, 176, 32, 0.18)';
    ctx.fill();

    ctx.strokeStyle = burst.isRootMistake ? '#ff3b5c' : '#ffb020';
    ctx.lineWidth = burst.isRootMistake ? 4 : 2.5;
    ctx.setLineDash([10, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Warning badge offset clearly away from the player coordinate pill
    const labelX = Math.max(this.layout.centerX - this.layout.radiusPx * 0.58, Math.min(this.layout.centerX + this.layout.radiusPx * 0.58, sx));
    const rawLabelY = sy - 50 < this.layout.centerY - this.layout.radiusPx + 20 ? sy + 44 : sy - 50;
    const labelY = Math.max(this.layout.centerY - this.layout.radiusPx * 0.72, Math.min(this.layout.centerY + this.layout.radiusPx * 0.72, rawLabelY));

    ctx.font = `700 13px "Space Mono", monospace`;
    const textW = ctx.measureText(burst.label).width + 18;
    ctx.fillStyle = 'rgba(42, 6, 15, 0.94)';
    ctx.strokeStyle = burst.isRootMistake ? '#ff3b5c' : '#ffb020';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(labelX - textW * 0.5, labelY - 13, textW, 26, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe6ea';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(burst.label, labelX, labelY);

    ctx.restore();
  }

  private drawRipple(ctx: CanvasRenderingContext2D, ripple: RippleEffect): void {
    const { sx, sy } = this.gridToScreen(ripple.h, ripple.k);
    const t = Math.min(1, ripple.age / ripple.duration);
    const rPx = ripple.maxR * this.layout.unitPx * (0.3 + 0.85 * t);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t) * 0.7;
    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.strokeStyle = ripple.color;
    ctx.lineWidth = 2.5 * (1 - t) + 0.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawPlayerPreview(
    ctx: CanvasRenderingContext2D,
    h: number,
    k: number,
    r: number,
    isDragging: boolean,
    time: number
  ): void {
    const { sx, sy } = this.gridToScreen(h, k);
    const rPx = Math.max(1, r) * this.layout.unitPx;

    ctx.save();

    // Preview circle fill & dashed perimeter
    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.fillStyle = isDragging ? 'rgba(56, 232, 255, 0.14)' : 'rgba(16, 232, 152, 0.07)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.strokeStyle = isDragging ? '#38e8ff' : 'rgba(56, 232, 255, 0.78)';
    ctx.lineWidth = isDragging ? 2.6 : 1.9;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -time * 18;
    ctx.stroke();
    ctx.setLineDash([]);

    // Radius measurement vector line from center to right edge
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + rPx, sy);
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Center crosshair dot
    ctx.beginPath();
    ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38e8ff';
    ctx.fill();
    ctx.strokeStyle = '#03131d';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Compact live coordinate & radius pill on the canvas
    const pillText = `(${h}, ${k})  r=${r}`;
    ctx.font = `700 11px "Space Mono", monospace`;
    const pw = ctx.measureText(pillText).width + 14;
    const px = Math.max(
      this.layout.centerX - this.layout.radiusPx + pw * 0.5 + 6,
      Math.min(this.layout.centerX + this.layout.radiusPx - pw * 0.5 - 6, sx)
    );
    const py = sy - 22 < this.layout.centerY - this.layout.radiusPx + 14 ? sy + 22 : sy - 22;

    ctx.fillStyle = 'rgba(4, 16, 26, 0.92)';
    ctx.strokeStyle = isDragging ? '#38e8ff' : 'rgba(56, 232, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px - pw * 0.5, py - 10, pw, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b6f6ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, px, py);

    ctx.restore();
  }

  private drawOverloadGlitch(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number,
    time: number
  ): void {
    ctx.save();
    ctx.fillStyle = `rgba(255, 38, 76, ${(intensity * 0.16).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);

    // Horizontal glitch scan bars
    const bars = 6;
    for (let i = 0; i < bars; i++) {
      const y = ((Math.sin(time * 23 + i * 7.1) * 0.5 + 0.5) * height) | 0;
      const h = 2 + (i % 3) * 2;
      ctx.fillStyle = `rgba(255, 70, 100, ${(intensity * 0.25).toFixed(3)})`;
      ctx.fillRect(0, y, width, h);
    }
    ctx.restore();
  }
}
