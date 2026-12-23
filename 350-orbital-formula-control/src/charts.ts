import type { MissionConfig } from './types';
import { computeCylinderVolume, computeLinearCost, computeQuadraticHeight } from './missions';

function prepCanvas(canvas: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; w: number; h: number } | null {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 4 || rect.height <= 4) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  return { ctx, w: rect.width, h: rect.height };
}

export function drawLinearChart(
  canvas: HTMLCanvasElement,
  mission: MissionConfig,
  currentX: number,
  verified: boolean
): void {
  const prep = prepCanvas(canvas);
  if (!prep) return;
  const { ctx, w, h } = prep;
  const cfg = mission.stage1;

  const padL = 34;
  const padR = 12;
  const padT = 12;
  const padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxY = computeLinearCost(cfg.ratePerKg, cfg.maxX, cfg.fixedFee);
  const mapX = (x: number) => padL + ((x - cfg.minX) / (cfg.maxX - cfg.minX)) * plotW;
  const mapY = (y: number) => padT + plotH - (y / maxY) * plotH;

  // Grid lines
  ctx.strokeStyle = 'rgba(94, 165, 224, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const gy = padT + (plotH * i) / 3;
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(w - padR, gy);
    ctx.stroke();
  }

  // Budget cap horizontal dashed line
  const capY = mapY(cfg.budgetCap);
  ctx.save();
  ctx.strokeStyle = '#f7b538';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(padL, capY);
  ctx.lineTo(w - padR, capY);
  ctx.stroke();
  ctx.restore();

  // Linear cost line y = mx + b
  ctx.strokeStyle = verified ? '#22e58a' : '#38d9f5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mapX(cfg.minX), mapY(computeLinearCost(cfg.ratePerKg, cfg.minX, cfg.fixedFee)));
  ctx.lineTo(mapX(cfg.maxX), mapY(maxY));
  ctx.stroke();

  // Current player point
  const curY = computeLinearCost(cfg.ratePerKg, currentX, cfg.fixedFee);
  const px = mapX(currentX);
  const py = mapY(curY);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, padT + plotH);
  ctx.lineTo(px, py);
  ctx.lineTo(padL, py);
  ctx.stroke();

  ctx.fillStyle = verified ? '#22e58a' : '#38d9f5';
  ctx.beginPath();
  ctx.arc(px, py, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Compact labels
  ctx.fillStyle = '#8ea7c7';
  ctx.font = '10px "Space Mono", monospace';
  ctx.fillText('BUDGET', padL + 4, Math.max(padT + 9, capY - 3));
  ctx.fillText(`${cfg.minX}kg`, padL, h - 4);
  ctx.textAlign = 'right';
  ctx.fillText(`${cfg.maxX}kg`, w - padR, h - 4);
  ctx.textAlign = 'left';
}

export function drawQuadraticChart(
  canvas: HTMLCanvasElement,
  mission: MissionConfig,
  currentV0: number,
  verified: boolean
): void {
  const prep = prepCanvas(canvas);
  if (!prep) return;
  const { ctx, w, h } = prep;
  const cfg = mission.stage2;

  const padL = 28;
  const padR = 12;
  const padT = 14;
  const padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxT = cfg.checkTime * 1.65;
  const maxH = cfg.targetHeight * 1.35;
  const mapX = (t: number) => padL + (t / maxT) * plotW;
  const mapY = (alt: number) => padT + plotH - Math.max(0, Math.min(1.1, alt / maxH)) * plotH;

  // Horizon axis
  ctx.strokeStyle = 'rgba(94, 165, 224, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  ctx.lineTo(w - padR, padT + plotH);
  ctx.stroke();

  // Target altitude gate at t = checkTime
  const gx = mapX(cfg.checkTime);
  const gy = mapY(cfg.targetHeight);
  ctx.strokeStyle = '#f7b538';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx - 8, gy);
  ctx.lineTo(gx + 8, gy);
  ctx.stroke();
  ctx.fillStyle = 'rgba(247, 181, 56, 0.25)';
  ctx.fillRect(gx - 6, gy - 6, 12, 12);

  // Parabolic curve h(t)
  ctx.strokeStyle = verified ? '#22e58a' : '#38d9f5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i <= 40; i++) {
    const t = (maxT * i) / 40;
    const alt = computeQuadraticHeight(t, currentV0, cfg.padHeight);
    if (alt < 0 && started) break;
    const px = mapX(t);
    const py = mapY(Math.max(0, alt));
    if (!started) {
      ctx.moveTo(px, py);
      started = true;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();

  // Marker at t = checkTime
  const curAlt = computeQuadraticHeight(cfg.checkTime, currentV0, cfg.padHeight);
  ctx.fillStyle = verified ? '#22e58a' : '#38d9f5';
  ctx.beginPath();
  ctx.arc(gx, mapY(Math.max(0, curAlt)), 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8ea7c7';
  ctx.font = '10px "Space Mono", monospace';
  ctx.fillText(`t=${cfg.checkTime}s`, gx - 14, h - 4);
  ctx.fillStyle = '#f7b538';
  ctx.fillText(`TARGET`, padL + 4, padT + 9);
}

export function drawCylinderChart(
  canvas: HTMLCanvasElement,
  mission: MissionConfig,
  r: number,
  hVal: number,
  verified: boolean
): void {
  const prep = prepCanvas(canvas);
  if (!prep) return;
  const { ctx, w, h } = prep;
  const cfg = mission.stage3;

  const vol = computeCylinderVolume(r, hVal);
  const ratio = Math.min(1.4, vol / cfg.targetVolume);

  // Draw stylized cutaway cylinder on left half
  const cx = w * 0.34;
  const maxCylW = Math.min(w * 0.36, 96);
  const maxCylH = h - 22;
  const cylW = maxCylW * (0.35 + 0.65 * ((r - cfg.minR) / (cfg.maxR - cfg.minR)));
  const cylH = Math.max(18, maxCylH * (0.28 + 0.72 * ((hVal - cfg.minH) / (cfg.maxH - cfg.minH))));
  const rx = cylW * 0.5;
  const ry = Math.max(4, rx * 0.24);
  const bottomY = h - 10;
  const topY = bottomY - cylH;

  // Fuel fill inside cylinder
  const fillColor = verified ? 'rgba(34, 229, 138, 0.42)' : 'rgba(56, 217, 245, 0.36)';
  const strokeColor = verified ? '#22e58a' : '#38d9f5';

  ctx.fillStyle = fillColor;
  ctx.fillRect(cx - rx, topY, cylW, cylH);
  ctx.beginPath();
  ctx.ellipse(cx, bottomY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - rx, topY);
  ctx.lineTo(cx - rx, bottomY);
  ctx.moveTo(cx + rx, topY);
  ctx.lineTo(cx + rx, bottomY);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, bottomY, rx, ry, 0, 0, Math.PI);
  ctx.stroke();

  ctx.fillStyle = verified ? 'rgba(34, 229, 138, 0.25)' : 'rgba(56, 217, 245, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right side: Volume meter vs Target (positioned clear of top-right formula pin)
  const barX = w * 0.66;
  const barW = 22;
  const barTop = 24;
  const barH = Math.max(24, h - 32);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fillRect(barX, barTop, barW, barH);

  const fillFrac = Math.min(1, ratio / 1.25);
  const fH = barH * fillFrac;
  ctx.fillStyle = verified ? '#22e58a' : '#38d9f5';
  ctx.fillRect(barX, barTop + barH - fH, barW, fH);

  // Target tick at 1.0 / 1.25 = 80% height
  const targetY = barTop + barH * (1 - 1 / 1.25);
  ctx.strokeStyle = '#f7b538';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(barX - 5, targetY);
  ctx.lineTo(barX + barW + 5, targetY);
  ctx.stroke();

  ctx.fillStyle = '#f7b538';
  ctx.font = '10px "Space Mono", monospace';
  ctx.fillText('REQ', barX + barW + 8, targetY + 3);
}

export function drawStatsChart(
  canvas: HTMLCanvasElement,
  mission: MissionConfig,
  playerVal: number,
  verified: boolean
): void {
  const prep = prepCanvas(canvas);
  if (!prep) return;
  const { ctx, w, h } = prep;
  const cfg = mission.stage4;
  const readings = cfg.readings;

  const padL = 16;
  const padR = 16;
  const padT = 16;
  const padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const minR = Math.min(...readings) - 12;
  const maxR = Math.max(...readings) + 12;
  const mapY = (v: number) => padT + plotH - Math.max(0, Math.min(1, (v - minR) / (maxR - minR))) * plotH;

  const slotW = plotW / readings.length;
  const barW = Math.min(28, slotW * 0.56);

  readings.forEach((val, idx) => {
    const bx = padL + idx * slotW + (slotW - barW) * 0.5;
    const by = mapY(val);
    const bh = padT + plotH - by;

    ctx.fillStyle = verified ? 'rgba(34, 229, 138, 0.35)' : 'rgba(56, 217, 245, 0.32)';
    ctx.fillRect(bx, by, barW, bh);
    ctx.strokeStyle = verified ? '#22e58a' : '#38d9f5';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, by, barW, bh);

    ctx.fillStyle = '#eaf3ff';
    ctx.font = '10px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(val), bx + barW * 0.5, by - 3);
    ctx.fillStyle = '#8ea7c7';
    ctx.fillText(`S${idx + 1}`, bx + barW * 0.5, h - 4);
  });

  // Reference line for Mean/Median, or spread bar for Range
  ctx.textAlign = 'left';
  if (cfg.metric !== 'range') {
    const ly = mapY(playerVal);
    ctx.strokeStyle = '#f7b538';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padL, ly);
    ctx.lineTo(w - padR, ly);
    ctx.stroke();
  } else {
    const minVal = Math.min(...readings);
    const yMin = mapY(minVal);
    const ySpan = mapY(minVal + playerVal);
    ctx.strokeStyle = '#f7b538';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(padL - 6, yMin);
    ctx.lineTo(padL - 6, ySpan);
    ctx.stroke();
  }
}
