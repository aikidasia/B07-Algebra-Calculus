import {
  evalRule,
  formatDomain,
  getRuleById,
} from './levels';
import type {
  BoardValidation,
  DomainInterval,
  LevelConfig,
  MeterTestResult,
  Rect,
  SparkParticle,
  TariffRule,
} from './types';

export interface EndpointHit {
  intervalId: string;
  side: 'left' | 'right';
  cx: number;
  cy: number;
  r: number;
}

export interface BoundaryHandleHit {
  leftIntervalId: string;
  rightIntervalId: string;
  xVal: number;
  rect: Rect;
}

export interface IntervalPanelHit {
  intervalId: string;
  rect: Rect;
}

export interface RuleCardHit {
  rule: TariffRule;
  rect: Rect;
}

export interface ShiftPillHit {
  shiftIndex: number;
  rect: Rect;
}

export interface BoardLayout {
  w: number;
  h: number;
  compact: boolean;
  headerRect: Rect;
  shiftPills: ShiftPillHit[];
  resetBtn: Rect;
  helpBtn: Rect;
  muteBtn: Rect;
  leftCol: Rect;
  rightCol: Rect;
  scopeRect: Rect;
  plotRect: Rect;
  switchboardRect: Rect;
  splitBtn: Rect;
  mergeBtn: Rect;
  intervalPanels: IntervalPanelHit[];
  endpointRings: EndpointHit[];
  boundaryHandles: BoundaryHandleHit[];
  bankRect: Rect;
  ruleCards: RuleCardHit[];
  clipboardRect: Rect;
  meterPanelRect: Rect;
  dialCenter: { x: number; y: number; r: number };
  runBtn: Rect;
  xToPx: (xVal: number) => number;
  yToPx: (yVal: number) => number;
  pxToX: (px: number) => number;
}

export interface RenderState {
  level: LevelConfig;
  shiftIndex: number;
  unlockedShift: number;
  clearedShifts: number[];
  score: number;
  intervals: DomainInterval[];
  selectedIntervalId: string | null;
  validation: BoardValidation;
  meterResults: MeterTestResult[];
  activeMeterIdx: number;
  probeX: number;
  probeProgress: number;
  isTesting: boolean;
  needleValue: number;
  statusBanner: { text: string; tone: 'info' | 'ok' | 'warn' | 'error' };
  draggingBoundary: { leftId: string; rightId: string; currentX: number } | null;
  draggingRule: { rule: TariffRule; x: number; y: number; hoverIntervalId: string | null } | null;
  sparks: SparkParticle[];
  time: number;
  isMuted: boolean;
  bgImage: HTMLImageElement | null;
}

export function computeLayout(
  w: number,
  h: number,
  level: LevelConfig,
  intervals: DomainInterval[],
  shiftCount: number
): BoardLayout {
  const compact = h < 500 || w < 860;
  const pad = compact ? 8 : 14;
  const headerH = compact ? 38 : 48;

  const headerRect: Rect = { x: pad, y: pad * 0.7, w: w - pad * 2, h: headerH };

  // Header right-side buttons (Mute, Help, Reset)
  const btnH = compact ? 28 : 34;
  const btnY = headerRect.y + (headerRect.h - btnH) / 2;
  const muteW = compact ? 58 : 74;
  const helpW = compact ? 32 : 38;
  const resetW = compact ? 58 : 74;
  const btnGap = 6;

  const muteBtn: Rect = { x: headerRect.x + headerRect.w - muteW, y: btnY, w: muteW, h: btnH };
  const helpBtn: Rect = { x: muteBtn.x - btnGap - helpW, y: btnY, w: helpW, h: btnH };
  const resetBtn: Rect = { x: helpBtn.x - btnGap - resetW, y: btnY, w: resetW, h: btnH };

  // Shift selector pills centered-ish in header
  const pillW = compact ? 26 : 32;
  const pillH = compact ? 24 : 28;
  const pillGap = 4;
  const pillsTotalW = shiftCount * pillW + (shiftCount - 1) * pillGap;
  const pillsStartX = Math.max(
    headerRect.x + (compact ? 175 : 250),
    Math.min(resetBtn.x - pillsTotalW - (compact ? 90 : 140), headerRect.x + headerRect.w * 0.44 - pillsTotalW / 2)
  );
  const shiftPills: ShiftPillHit[] = [];
  for (let i = 0; i < shiftCount; i++) {
    shiftPills.push({
      shiftIndex: i,
      rect: {
        x: pillsStartX + i * (pillW + pillGap),
        y: headerRect.y + (headerRect.h - pillH) / 2,
        w: pillW,
        h: pillH,
      },
    });
  }

  // Main two-column body
  const bodyY = headerRect.y + headerRect.h + (compact ? 6 : 10);
  const bodyH = Math.max(200, h - bodyY - pad);
  const colGap = compact ? 8 : 14;
  const rightW = Math.max(compact ? 225 : 285, Math.min(370, Math.round((w - pad * 2) * 0.30)));
  const leftW = Math.max(300, w - pad * 2 - rightW - colGap);

  const leftCol: Rect = { x: pad, y: bodyY, w: leftW, h: bodyH };
  const rightCol: Rect = { x: leftCol.x + leftCol.w + colGap, y: bodyY, w: rightW, h: bodyH };

  // Left column vertical split: Oscilloscope (48%), Switchboard (29%), Rule Bank (23%)
  const rowGap = compact ? 6 : 10;
  const bankH = Math.max(compact ? 62 : 84, Math.min(112, Math.round(bodyH * 0.20)));
  const switchH = Math.max(compact ? 92 : 126, Math.min(168, Math.round(bodyH * 0.30)));
  const scopeH = Math.max(110, bodyH - bankH - switchH - rowGap * 2);

  const scopeRect: Rect = { x: leftCol.x, y: leftCol.y, w: leftCol.w, h: scopeH };
  const switchboardRect: Rect = { x: leftCol.x, y: scopeRect.y + scopeRect.h + rowGap, w: leftCol.w, h: switchH };
  const bankRect: Rect = { x: leftCol.x, y: switchboardRect.y + switchboardRect.h + rowGap, w: leftCol.w, h: bankH };

  // Plot area inside oscilloscope (shared x-axis alignment with switchboard!)
  const plotPadL = compact ? 38 : 48;
  const plotPadR = compact ? 16 : 24;
  const plotPadT = compact ? 22 : 28;
  const plotPadB = compact ? 22 : 28;
  const plotRect: Rect = {
    x: scopeRect.x + plotPadL,
    y: scopeRect.y + plotPadT,
    w: Math.max(120, scopeRect.w - plotPadL - plotPadR),
    h: Math.max(60, scopeRect.h - plotPadT - plotPadB),
  };

  const xToPx = (xVal: number): number => plotRect.x + (xVal / level.xMax) * plotRect.w;
  const yToPx = (yVal: number): number => plotRect.y + plotRect.h - (yVal / level.yMax) * plotRect.h;
  const pxToX = (px: number): number => ((px - plotRect.x) / plotRect.w) * level.xMax;

  // Switchboard toolbar buttons (+ SPLIT / - MERGE)
  const sbBtnH = compact ? 22 : 26;
  const sbBtnW = compact ? 68 : 82;
  const sbTopY = switchboardRect.y + (compact ? 4 : 6);
  const mergeBtn: Rect = {
    x: switchboardRect.x + switchboardRect.w - sbBtnW - 8,
    y: sbTopY,
    w: sbBtnW,
    h: sbBtnH,
  };
  const splitBtn: Rect = {
    x: mergeBtn.x - 6 - sbBtnW,
    y: sbTopY,
    w: sbBtnW,
    h: sbBtnH,
  };

  // Interval panels aligned to plotRect.x .. plotRect.x + plotRect.w
  const panelTopY = sbTopY + sbBtnH + (compact ? 6 : 8);
  const panelH = Math.max(48, switchboardRect.y + switchboardRect.h - panelTopY - (compact ? 14 : 18));
  const sorted = [...intervals].sort((a, b) => a.start - b.start);

  const intervalPanels: IntervalPanelHit[] = [];
  const endpointRings: EndpointHit[] = [];
  const boundaryHandles: BoundaryHandleHit[] = [];
  const ringR = compact ? 11 : 14;

  for (const iv of sorted) {
    const x1 = xToPx(iv.start);
    const x2 = xToPx(iv.end);
    const inset = 3;
    const rect: Rect = {
      x: x1 + inset,
      y: panelTopY,
      w: Math.max(24, x2 - x1 - inset * 2),
      h: panelH,
    };
    intervalPanels.push({ intervalId: iv.id, rect });

    const ringY = rect.y + rect.h * 0.52;
    const ringInset = Math.min(ringR + 5, rect.w * 0.22);
    endpointRings.push({
      intervalId: iv.id,
      side: 'left',
      cx: rect.x + ringInset,
      cy: ringY,
      r: ringR,
    });
    endpointRings.push({
      intervalId: iv.id,
      side: 'right',
      cx: rect.x + rect.w - ringInset,
      cy: ringY,
      r: ringR,
    });
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const left = sorted[i];
    const right = sorted[i + 1];
    if (left.end === right.start) {
      const hx = xToPx(left.end);
      boundaryHandles.push({
        leftIntervalId: left.id,
        rightIntervalId: right.id,
        xVal: left.end,
        rect: {
          x: hx - 12,
          y: panelTopY - 6,
          w: 24,
          h: panelH + 16,
        },
      });
    }
  }

  // Rule module cards inside bankRect
  const ruleCards: RuleCardHit[] = [];
  const ruleCount = level.rules.length;
  const cardGap = compact ? 6 : 10;
  const bankInnerY = bankRect.y + (compact ? 18 : 24);
  const bankInnerH = Math.max(36, bankRect.y + bankRect.h - bankInnerY - (compact ? 6 : 8));
  const bankInnerW = bankRect.w - 16;
  const cardW = (bankInnerW - cardGap * (ruleCount - 1)) / Math.max(1, ruleCount);
  for (let i = 0; i < ruleCount; i++) {
    ruleCards.push({
      rule: level.rules[i],
      rect: {
        x: bankRect.x + 8 + i * (cardW + cardGap),
        y: bankInnerY,
        w: cardW,
        h: bankInnerH,
      },
    });
  }

  // Right column: Dispatch Clipboard (top ~44%), Analog Meter + Queue + Run Button (bottom ~56%)
  const clipH = Math.max(compact ? 120 : 175, Math.round(bodyH * 0.44));
  const clipboardRect: Rect = { x: rightCol.x, y: rightCol.y, w: rightCol.w, h: clipH };
  const meterPanelRect: Rect = {
    x: rightCol.x,
    y: clipboardRect.y + clipboardRect.h + rowGap,
    w: rightCol.w,
    h: Math.max(120, bodyH - clipH - rowGap),
  };

  const runBtnH = compact ? 38 : 48;
  const runBtn: Rect = {
    x: meterPanelRect.x + 12,
    y: meterPanelRect.y + meterPanelRect.h - runBtnH - 10,
    w: meterPanelRect.w - 24,
    h: runBtnH,
  };

  const dialR = Math.max(28, Math.min(compact ? 42 : 58, (meterPanelRect.h - runBtnH - 76) * 0.56));
  const dialCenter = {
    x: meterPanelRect.x + meterPanelRect.w * 0.5,
    y: meterPanelRect.y + (compact ? 26 : 34) + dialR * 0.88,
    r: dialR,
  };

  return {
    w,
    h,
    compact,
    headerRect,
    shiftPills,
    resetBtn,
    helpBtn,
    muteBtn,
    leftCol,
    rightCol,
    scopeRect,
    plotRect,
    switchboardRect,
    splitBtn,
    mergeBtn,
    intervalPanels,
    endpointRings,
    boundaryHandles,
    bankRect,
    ruleCards,
    clipboardRect,
    meterPanelRect,
    dialCenter,
    runBtn,
    xToPx,
    yToPx,
    pxToX,
  };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawScrew(ctx: CanvasRenderingContext2D, cx: number, cy: number, r = 4): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0.5, cx, cy, r);
  g.addColorStop(0, '#e8b974');
  g.addColorStop(1, '#7c5220');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#2d1d0c';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.65, cy - r * 0.2);
  ctx.lineTo(cx + r * 0.65, cy + r * 0.2);
  ctx.strokeStyle = 'rgba(30,18,6,0.75)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawPanelFrame(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  fill: string,
  stroke = '#47545c',
  radius = 8
): void {
  ctx.save();
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Subtle top bevel highlight
  ctx.beginPath();
  ctx.moveTo(rect.x + radius, rect.y + 1);
  ctx.lineTo(rect.x + rect.w - radius, rect.y + 1);
  ctx.strokeStyle = 'rgba(255, 236, 198, 0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  state: RenderState
): void {
  const { w, h, compact } = layout;

  // 1. Brushed slate/bakelite background
  ctx.fillStyle = '#15191c';
  ctx.fillRect(0, 0, w, h);

  if (state.bgImage && state.bgImage.complete && state.bgImage.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    const imgRatio = state.bgImage.naturalWidth / state.bgImage.naturalHeight;
    const viewRatio = w / h;
    let dw = w;
    let dh = h;
    let dx = 0;
    let dy = 0;
    if (viewRatio > imgRatio) {
      dh = w / imgRatio;
      dy = (h - dh) / 2;
    } else {
      dw = h * imgRatio;
      dx = (w - dw) / 2;
    }
    ctx.drawImage(state.bgImage, dx, dy, dw, dh);
    ctx.restore();
  }

  // Subtle vignette
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(20, 25, 28, 0.15)');
  vig.addColorStop(1, 'rgba(6, 9, 11, 0.68)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  drawHeader(ctx, layout, state);
  drawOscilloscope(ctx, layout, state);
  drawSwitchboard(ctx, layout, state);
  drawRuleBank(ctx, layout, state);
  drawClipboard(ctx, layout, state);
  drawMeterPanel(ctx, layout, state);
  drawSparks(ctx, state.sparks);

  // Dragged rule card ghost
  if (state.draggingRule) {
    const { rule, x, y } = state.draggingRule;
    const cw = compact ? 110 : 136;
    const ch = compact ? 42 : 52;
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.shadowColor = 'rgba(255, 180, 59, 0.55)';
    ctx.shadowBlur = 16;
    drawPanelFrame(ctx, { x: x - cw / 2, y: y - ch / 2, w: cw, h: ch }, '#282114', '#ffb43b', 6);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffe5ad';
    ctx.font = `700 ${compact ? 12 : 14}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rule.label, x, y);
    ctx.restore();
  }
}

function drawHeader(ctx: CanvasRenderingContext2D, layout: BoardLayout, state: RenderState): void {
  const { headerRect, compact, shiftPills, resetBtn, helpBtn, muteBtn } = layout;
  drawPanelFrame(ctx, headerRect, 'rgba(26, 32, 36, 0.94)', '#544634', 7);

  // Title emblem
  ctx.save();
  ctx.fillStyle = '#ffb43b';
  ctx.font = `700 ${compact ? 15 : 20}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TARIFF SWITCHBOARD', headerRect.x + 14, headerRect.y + headerRect.h * 0.5);

  // Shift pills
  for (const pill of shiftPills) {
    const isCurrent = pill.shiftIndex === state.shiftIndex;
    const isCleared = state.clearedShifts.includes(pill.shiftIndex);
    const isUnlocked = pill.shiftIndex <= state.unlockedShift;
    const bg = isCurrent
      ? '#ffb43b'
      : isCleared
        ? '#1d3b2b'
        : isUnlocked
          ? '#242d33'
          : '#171c20';
    const border = isCurrent ? '#ffe5ad' : isCleared ? '#4ade80' : isUnlocked ? '#5d6c75' : '#303940';

    drawPanelFrame(ctx, pill.rect, bg, border, 5);
    ctx.fillStyle = isCurrent ? '#15120d' : isCleared ? '#9bf0b8' : isUnlocked ? '#dfd7c2' : '#5e686e';
    ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${pill.shiftIndex + 1}`, pill.rect.x + pill.rect.w / 2, pill.rect.y + pill.rect.h / 2 + 0.5);
  }

  // Score readout to left of Reset button
  const scoreX = resetBtn.x - 14;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9db4a8';
  ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
  ctx.fillText('SCORE', scoreX, headerRect.y + headerRect.h * 0.3);
  ctx.fillStyle = '#ffb43b';
  ctx.font = `700 ${compact ? 13 : 16}px "Chakra Petch", sans-serif`;
  ctx.fillText(`${state.score}`, scoreX, headerRect.y + headerRect.h * 0.68);

  // Utility buttons
  drawSmallBtn(ctx, resetBtn, 'RESET', '#252e34', '#6d7b85', '#f2ead3', compact);
  drawSmallBtn(ctx, helpBtn, '?', '#252e34', '#c98a3e', '#ffb43b', compact);
  drawSmallBtn(
    ctx,
    muteBtn,
    state.isMuted ? 'MUTED' : 'AUDIO',
    state.isMuted ? '#331e20' : '#1d3028',
    state.isMuted ? '#c25454' : '#4ade80',
    state.isMuted ? '#ffb3b3' : '#b7f5cd',
    compact
  );
  ctx.restore();
}

function drawSmallBtn(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  label: string,
  bg: string,
  border: string,
  fg: string,
  compact: boolean
): void {
  drawPanelFrame(ctx, rect, bg, border, 5);
  ctx.fillStyle = fg;
  ctx.font = `700 ${compact ? 10 : 12}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
}

function drawOscilloscope(ctx: CanvasRenderingContext2D, layout: BoardLayout, state: RenderState): void {
  const { scopeRect, plotRect, compact, xToPx, yToPx } = layout;
  const { level, intervals, validation, time } = state;

  // Outer bezel
  drawPanelFrame(ctx, scopeRect, '#1a2024', '#5a666e', 9);
  drawScrew(ctx, scopeRect.x + 9, scopeRect.y + 9, 3.5);
  drawScrew(ctx, scopeRect.x + scopeRect.w - 9, scopeRect.y + 9, 3.5);
  drawScrew(ctx, scopeRect.x + 9, scopeRect.y + scopeRect.h - 9, 3.5);
  drawScrew(ctx, scopeRect.x + scopeRect.w - 9, scopeRect.y + scopeRect.h - 9, 3.5);

  // Bezel title stamp (cleanly above CRT glass)
  ctx.save();
  ctx.fillStyle = '#9ec4b0';
  ctx.font = `700 ${compact ? 10 : 11.5}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`TARIFF OSCILLOSCOPE • ${level.code}: ${level.title.toUpperCase()}`, scopeRect.x + 20, scopeRect.y + (compact ? 4 : 6));
  ctx.restore();

  // Recessed CRT screen
  const screenRect: Rect = {
    x: scopeRect.x + 14,
    y: scopeRect.y + (compact ? 19 : 24),
    w: scopeRect.w - 28,
    h: scopeRect.h - (compact ? 25 : 32),
  };
  ctx.save();
  roundRectPath(ctx, screenRect.x, screenRect.y, screenRect.w, screenRect.h, 6);
  const crtGrad = ctx.createRadialGradient(
    screenRect.x + screenRect.w * 0.5,
    screenRect.y + screenRect.h * 0.45,
    20,
    screenRect.x + screenRect.w * 0.5,
    screenRect.y + screenRect.h * 0.5,
    Math.max(screenRect.w, screenRect.h) * 0.72
  );
  crtGrad.addColorStop(0, '#0f1c17');
  crtGrad.addColorStop(1, '#070e0c');
  ctx.fillStyle = crtGrad;
  ctx.fill();
  ctx.strokeStyle = '#2d453b';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Clip inside CRT screen
  ctx.clip();

  // Subtle horizontal scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let sy = screenRect.y; sy < screenRect.y + screenRect.h; sy += 4) {
    ctx.fillRect(screenRect.x, sy, screenRect.w, 1.5);
  }

  // Grid lines
  ctx.strokeStyle = 'rgba(48, 94, 74, 0.42)';
  ctx.lineWidth = 1;
  for (let xv = 0; xv <= level.xMax; xv += level.xTickStep) {
    const px = xToPx(xv);
    ctx.beginPath();
    ctx.moveTo(px, plotRect.y);
    ctx.lineTo(px, plotRect.y + plotRect.h);
    ctx.stroke();
  }
  for (let yv = 0; yv <= level.yMax; yv += level.yTickStep) {
    const py = yToPx(yv);
    ctx.beginPath();
    ctx.moveTo(plotRect.x, py);
    ctx.lineTo(plotRect.x + plotRect.w, py);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = 'rgba(130, 186, 156, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(plotRect.x, plotRect.y);
  ctx.lineTo(plotRect.x, plotRect.y + plotRect.h);
  ctx.lineTo(plotRect.x + plotRect.w, plotRect.y + plotRect.h);
  ctx.stroke();

  // Axis tick labels
  ctx.fillStyle = '#9ec4b0';
  ctx.font = `400 ${compact ? 9 : 11}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let xv = 0; xv <= level.xMax; xv += level.xTickStep) {
    const px = xToPx(xv);
    ctx.fillText(`${xv}`, px, plotRect.y + plotRect.h + 4);
  }
  ctx.fillStyle = '#c8decf';
  ctx.textAlign = 'right';
  ctx.fillText('kWh', plotRect.x + plotRect.w, plotRect.y + plotRect.h + (compact ? 12 : 14));

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#9ec4b0';
  for (let yv = 0; yv <= level.yMax; yv += level.yTickStep) {
    const py = yToPx(yv);
    ctx.fillText(`$${yv}`, plotRect.x - 6, py);
  }

  // Dragging boundary vertical alignment guide
  if (state.draggingBoundary) {
    const gx = xToPx(state.draggingBoundary.currentX);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#ffcf6e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx, plotRect.y);
    ctx.lineTo(gx, plotRect.y + plotRect.h);
    ctx.stroke();
    ctx.restore();
  }

  // Unbilled Gap vertical markers
  for (const gap of validation.gaps) {
    const gx = xToPx(gap.x);
    const pulse = 0.45 + 0.35 * Math.sin(time * 6);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = `rgba(84, 198, 235, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, plotRect.y);
    ctx.lineTo(gx, plotRect.y + plotRect.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#54c6eb';
    ctx.font = `700 ${compact ? 9 : 10}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`GAP x=${gap.x}`, gx, plotRect.y + 8);
    ctx.restore();
  }

  // Draw glowing amber piecewise segments!
  for (const iv of intervals) {
    const rule = getRuleById(level, iv.ruleId);
    if (!rule) continue;

    const isSelected = iv.id === state.selectedIntervalId;
    const inConflict = validation.conflicts.some((c) => c.intervalIds.includes(iv.id));
    const color = inConflict ? '#ff5757' : isSelected ? '#ffd573' : '#ffb43b';

    const x1 = xToPx(iv.start);
    const y1 = yToPx(evalRule(rule, iv.start));
    const x2 = xToPx(iv.end);
    const y2 = yToPx(evalRule(rule, iv.end));

    // Soft shaded area beneath segment
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, plotRect.y + plotRect.h);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2, plotRect.y + plotRect.h);
    ctx.closePath();
    ctx.fillStyle = inConflict
      ? 'rgba(255, 77, 77, 0.14)'
      : isSelected
        ? 'rgba(255, 200, 87, 0.16)'
        : 'rgba(255, 180, 59, 0.09)';
    ctx.fill();

    // Glowing phosphor line
    ctx.shadowColor = color;
    ctx.shadowBlur = isSelected ? 14 : 9;
    ctx.strokeStyle = color;
    ctx.lineWidth = isSelected ? 3.5 : 2.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Endpoint rings (closed = filled circle, open = hollow ring)
    drawGraphEndpoint(ctx, x1, y1, iv.leftClosed, color, compact ? 4.5 : 5.5);
    drawGraphEndpoint(ctx, x2, y2, iv.rightClosed, color, compact ? 4.5 : 5.5);
    ctx.restore();
  }

  // Short-circuit warning arcs on oscilloscope
  for (const conflict of validation.conflicts) {
    const cx = xToPx(conflict.x);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 77, 77, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const segments = 7;
    for (let s = 0; s <= segments; s++) {
      const sy = plotRect.y + (plotRect.h * s) / segments;
      const jitter = s === 0 || s === segments ? 0 : Math.sin(time * 42 + s * 2.7) * 5;
      if (s === 0) ctx.moveTo(cx + jitter, sy);
      else ctx.lineTo(cx + jitter, sy);
    }
    ctx.stroke();

    // Warning tag
    ctx.fillStyle = '#ff4d4d';
    ctx.font = `700 ${compact ? 9 : 11}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`⚡ SHORT x=${conflict.x}`, cx, plotRect.y + 10);
    ctx.restore();
  }

  // Active customer meter test beam
  if (state.isTesting && state.activeMeterIdx >= 0 && state.activeMeterIdx < state.meterResults.length) {
    const mr = state.meterResults[state.activeMeterIdx];
    const px = xToPx(state.probeX);

    ctx.save();
    // Vertical beam
    const beamColor =
      mr.status === 'pass'
        ? '#4ade80'
        : mr.status === 'short_circuit' || mr.status === 'wrong_rate' || mr.status === 'gap' || mr.status === 'unwired'
          ? '#ff5757'
          : '#ffcf6e';

    const targetY = mr.actual !== null ? yToPx(mr.actual) : plotRect.y + plotRect.h * 0.4;
    const beamTopY = plotRect.y + plotRect.h - (plotRect.y + plotRect.h - targetY) * Math.min(1, state.probeProgress * 1.6);

    ctx.strokeStyle = beamColor;
    ctx.shadowColor = beamColor;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px, plotRect.y + plotRect.h);
    ctx.lineTo(px, beamTopY);
    ctx.stroke();

    if (mr.actual !== null && state.probeProgress > 0.55) {
      // Horizontal projection to y-axis
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, targetY);
      ctx.lineTo(plotRect.x, targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glowing dot at (x, f(x))
      ctx.beginPath();
      ctx.arc(px, targetY, 6, 0, Math.PI * 2);
      ctx.fillStyle = beamColor;
      ctx.fill();

      // Value pill
      const label = `f(${mr.x}) = $${mr.actual}`;
      ctx.shadowBlur = 0;
      ctx.font = `700 ${compact ? 10 : 12}px "Space Mono", monospace`;
      const tw = ctx.measureText(label).width + 12;
      const lx = Math.max(plotRect.x + 6, Math.min(plotRect.x + plotRect.w - tw - 6, px - tw / 2));
      const ly = Math.max(plotRect.y + 14, targetY - 26);
      roundRectPath(ctx, lx, ly, tw, 20, 4);
      ctx.fillStyle = 'rgba(11, 18, 16, 0.92)';
      ctx.fill();
      ctx.strokeStyle = beamColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = beamColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + tw / 2, ly + 10);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawGraphEndpoint(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  closed: boolean,
  color: string,
  r: number
): void {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (closed) {
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#09120f';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
}

function drawSwitchboard(ctx: CanvasRenderingContext2D, layout: BoardLayout, state: RenderState): void {
  const { switchboardRect, splitBtn, mergeBtn, intervalPanels, endpointRings, boundaryHandles, compact } = layout;
  const { level, intervals, selectedIntervalId, validation, draggingRule } = state;

  drawPanelFrame(ctx, switchboardRect, 'rgba(26, 32, 36, 0.94)', '#54616a', 9);

  // Header strip inside switchboard
  ctx.save();
  ctx.fillStyle = '#dfd7c2';
  ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    compact
      ? 'DOMAIN SWITCHBOARD • TAP RINGS (●/○) • DRAG HANDLES'
      : 'DOMAIN SWITCHBOARD  •  TAP RINGS (● CLOSED / ○ OPEN) • DRAG BRASS HANDLES',
    switchboardRect.x + 12,
    splitBtn.y + splitBtn.h / 2
  );

  // Split & Merge buttons
  const canSplit = intervals.length < 5;
  const canMerge = intervals.length > 1;
  drawSmallBtn(
    ctx,
    splitBtn,
    '+ SPLIT',
    canSplit ? '#2c2516' : '#1b2024',
    canSplit ? '#ffb43b' : '#3d464d',
    canSplit ? '#ffd985' : '#636e75',
    compact
  );
  drawSmallBtn(
    ctx,
    mergeBtn,
    '− MERGE',
    canMerge ? '#2c2020' : '#1b2024',
    canMerge ? '#c97b54' : '#3d464d',
    canMerge ? '#f5cbb5' : '#636e75',
    compact
  );

  // Draw each interval panel
  for (const hit of intervalPanels) {
    const iv = intervals.find((item) => item.id === hit.intervalId);
    if (!iv) continue;
    const rule = getRuleById(level, iv.ruleId);
    const isSelected = iv.id === selectedIntervalId;
    const isDragHover = draggingRule?.hoverIntervalId === iv.id;
    const inConflict = validation.conflicts.some((c) => c.intervalIds.includes(iv.id));

    const bg = inConflict
      ? '#30171a'
      : isDragHover
        ? '#332914'
        : isSelected
          ? '#28251a'
          : '#1c2327';
    const border = inConflict
      ? '#ff4d4d'
      : isDragHover
        ? '#ffe09e'
        : isSelected
          ? '#ffb43b'
          : rule
            ? '#7d6844'
            : '#424e56';

    drawPanelFrame(ctx, hit.rect, bg, border, 7);

    // Selected indicator bar on top
    if (isSelected) {
      ctx.fillStyle = '#ffb43b';
      ctx.fillRect(hit.rect.x + 8, hit.rect.y + 2, hit.rect.w - 16, 3);
    }

    const cx = hit.rect.x + hit.rect.w / 2;
    const domainText = formatDomain(iv);

    // Domain inequality label
    ctx.fillStyle = isSelected ? '#ffe7b3' : '#d5cdb8';
    ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(domainText, cx, hit.rect.y + hit.rect.h * 0.28);

    // Wired rule badge
    const ruleText = rule ? rule.label : 'TAP A RULE BELOW';
    const badgeW = Math.min(hit.rect.w - (compact ? 42 : 58), Math.max(66, ctx.measureText(ruleText).width + 16));
    const badgeH = compact ? 20 : 26;
    const badgeX = cx - badgeW / 2;
    const badgeY = hit.rect.y + hit.rect.h * 0.68 - badgeH / 2;

    roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 4);
    ctx.fillStyle = rule ? '#111c17' : 'rgba(15, 20, 23, 0.65)';
    ctx.fill();
    ctx.strokeStyle = rule ? '#ffb43b' : '#4a5760';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = rule ? '#ffcf6e' : '#809099';
    ctx.font = `700 ${compact ? 10 : 12}px "Space Mono", monospace`;
    ctx.fillText(rule ? rule.label : (hit.rect.w < 110 ? 'UNWIRED' : 'SELECT RULE'), cx, badgeY + badgeH / 2 + 0.5);
  }

  // Draw endpoint ring switches (● Closed / ○ Open)
  for (const ring of endpointRings) {
    const iv = intervals.find((item) => item.id === ring.intervalId);
    if (!iv) continue;
    const closed = ring.side === 'left' ? iv.leftClosed : iv.rightClosed;
    const xVal = ring.side === 'left' ? iv.start : iv.end;
    const isConflictAtEndpoint = validation.conflicts.some(
      (c) => c.x === xVal && c.intervalIds.includes(iv.id)
    );

    ctx.save();
    // Outer bakelite socket bezel
    ctx.beginPath();
    ctx.arc(ring.cx, ring.cy, ring.r + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#12171a';
    ctx.fill();
    ctx.strokeStyle = isConflictAtEndpoint ? '#ff4d4d' : '#6b7780';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner ring switch
    ctx.beginPath();
    ctx.arc(ring.cx, ring.cy, ring.r - 1.5, 0, Math.PI * 2);
    if (closed) {
      ctx.fillStyle = isConflictAtEndpoint ? '#ff4d4d' : '#ffb43b';
      ctx.shadowColor = isConflictAtEndpoint ? '#ff4d4d' : '#ffb43b';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#fff2cf';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#12181a';
      ctx.fill();
      ctx.strokeStyle = '#ffb43b';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    // Crisp symbol underneath
    ctx.fillStyle = closed ? '#ffd985' : '#9eb2bc';
    ctx.font = `700 ${compact ? 9 : 10}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(closed ? '≤' : '<', ring.cx, ring.cy + ring.r + 4);
    ctx.restore();
  }

  // Draw draggable brass boundary handles between adjacent intervals
  for (const handle of boundaryHandles) {
    const isDragging =
      state.draggingBoundary &&
      state.draggingBoundary.leftId === handle.leftIntervalId &&
      state.draggingBoundary.rightId === handle.rightIntervalId;
    const hx = handle.rect.x + handle.rect.w / 2;
    const hyTop = handle.rect.y + 4;
    const hyBot = handle.rect.y + handle.rect.h - 4;

    ctx.save();
    // Vertical brass rail
    ctx.strokeStyle = isDragging ? '#ffe5ad' : '#c98a3e';
    ctx.lineWidth = isDragging ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(hx, hyTop);
    ctx.lineTo(hx, hyBot);
    ctx.stroke();

    // Knurled brass grab knob at bottom of rail
    const knobW = compact ? 22 : 26;
    const knobH = compact ? 15 : 18;
    roundRectPath(ctx, hx - knobW / 2, hyBot - knobH + 2, knobW, knobH, 4);
    ctx.fillStyle = isDragging ? '#ffcf6e' : '#c98a3e';
    ctx.fill();
    ctx.strokeStyle = '#2e1d0b';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#17120c';
    ctx.font = `700 ${compact ? 9 : 10}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${handle.xVal}`, hx, hyBot - knobH / 2 + 2.5);
    ctx.restore();
  }

  ctx.restore();
}

function drawRuleBank(ctx: CanvasRenderingContext2D, layout: BoardLayout, state: RenderState): void {
  const { bankRect, ruleCards, compact } = layout;
  const selectedIv = state.intervals.find((i) => i.id === state.selectedIntervalId);

  drawPanelFrame(ctx, bankRect, 'rgba(24, 30, 34, 0.94)', '#54616a', 9);

  ctx.save();
  ctx.fillStyle = '#c8c0ac';
  ctx.font = `700 ${compact ? 10 : 12}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    'TARIFF RULE MODULES  •  TAP OR DRAG ONTO AN INTERVAL PANEL',
    bankRect.x + 12,
    bankRect.y + (compact ? 4 : 6)
  );

  for (const card of ruleCards) {
    const isWiredToSelected = selectedIv?.ruleId === card.rule.id;
    const isStep = card.rule.type === 'constant';
    const bg = isWiredToSelected ? '#332813' : '#1b2226';
    const border = isWiredToSelected ? '#ffb43b' : isStep ? '#6c7a82' : '#85704a';

    drawPanelFrame(ctx, card.rect, bg, border, 6);

    // Top-left tag pill
    const tagBg = isStep ? '#1f363d' : '#3a2b14';
    const tagFg = isStep ? '#7dd3fc' : '#ffcf6e';
    const tagW = compact ? 36 : 46;
    const tagH = compact ? 13 : 16;
    roundRectPath(ctx, card.rect.x + 6, card.rect.y + 5, tagW, tagH, 3);
    ctx.fillStyle = tagBg;
    ctx.fill();
    ctx.fillStyle = tagFg;
    ctx.font = `700 ${compact ? 8 : 9.5}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.rule.tag, card.rect.x + 6 + tagW / 2, card.rect.y + 5 + tagH / 2 + 0.5);

    // Formula text
    ctx.fillStyle = isWiredToSelected ? '#fff0c7' : '#f2ead3';
    ctx.font = `700 ${compact ? 11.5 : 14}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      card.rule.label,
      card.rect.x + card.rect.w / 2,
      card.rect.y + card.rect.h * 0.66
    );
  }
  ctx.restore();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 2): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else if (lines.length < maxLines - 1) {
      lines.push(current);
      current = word;
    } else {
      // On final allowed line: append with ellipsis if it overflows
      let trimmed = current;
      while (trimmed.length > 3 && ctx.measureText(trimmed + '…').width > maxWidth) {
        trimmed = trimmed.slice(0, -1).trimEnd();
      }
      current = trimmed + '…';
      break;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawClipboard(ctx: CanvasRenderingContext2D, layout: BoardLayout, state: RenderState): void {
  const { clipboardRect, compact } = layout;
  const { level, validation } = state;

  // Dark clipboard backing
  drawPanelFrame(ctx, clipboardRect, '#2d241c', '#7c5d38', 9);

  // Brass clip at top center
  const clipW = compact ? 56 : 74;
  const clipH = compact ? 12 : 16;
  roundRectPath(ctx, clipboardRect.x + (clipboardRect.w - clipW) / 2, clipboardRect.y - 3, clipW, clipH, 4);
  ctx.fillStyle = '#c98a3e';
  ctx.fill();
  ctx.strokeStyle = '#3b260e';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Warm cream/ivory dispatch paper
  const paper: Rect = {
    x: clipboardRect.x + 8,
    y: clipboardRect.y + 10,
    w: clipboardRect.w - 16,
    h: clipboardRect.h - 18,
  };
  drawPanelFrame(ctx, paper, '#f3ebd6', '#b8a98a', 5);

  ctx.save();
  // Header on paper
  ctx.fillStyle = '#2b241d';
  ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(compact ? 'TARIFF ORDER' : 'DISPATCH TARIFF ORDER', paper.x + 10, paper.y + (compact ? 6 : 9));

  // Status indicator lamp on top right of paper
  const lampLabel =
    validation.conflicts.length > 0
      ? 'SHORT-CIRCUIT'
      : validation.gaps.length > 0
        ? 'GAP FAULT'
        : validation.unwiredCount > 0
          ? 'UNWIRED'
          : 'GRID READY';
  const lampColor =
    validation.conflicts.length > 0
      ? '#d92626'
      : validation.gaps.length > 0
        ? '#0284c7'
        : validation.unwiredCount > 0
          ? '#b45309'
          : '#15803d';

  ctx.fillStyle = lampColor;
  ctx.font = `700 ${compact ? 9 : 10.5}px "Space Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.fillText(`● ${lampLabel}`, paper.x + paper.w - 10, paper.y + (compact ? 7 : 10));

  // Divider line
  const divY = paper.y + (compact ? 22 : 28);
  ctx.strokeStyle = '#c7b899';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(paper.x + 10, divY);
  ctx.lineTo(paper.x + paper.w - 10, divY);
  ctx.stroke();

  // Target spec rows
  const specs = level.targetSpecs;
  const footerReserve = compact ? 26 : 36;
  const availH = paper.y + paper.h - divY - footerReserve;
  const rowH = Math.min(compact ? 22 : 30, availH / Math.max(1, specs.length));

  specs.forEach((spec, idx) => {
    const ry = divY + 5 + idx * rowH;
    const rule = getRuleById(level, spec.ruleId);
    const domainStr = formatDomain(spec);

    // Subtle alternating stripe
    if (idx % 2 === 1) {
      ctx.fillStyle = 'rgba(130, 112, 82, 0.1)';
      ctx.fillRect(paper.x + 8, ry - 2, paper.w - 16, rowH - 2);
    }

    ctx.fillStyle = '#1f2529';
    ctx.font = `700 ${compact ? 10.5 : 12.5}px "Space Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(domainStr, paper.x + 12, ry + rowH * 0.46);

    ctx.fillStyle = '#8c4a08';
    ctx.font = `700 ${compact ? 10.5 : 12.5}px "Space Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(rule ? rule.label : spec.description, paper.x + paper.w - 12, ry + rowH * 0.46);
  });

  // Wrapped subtitle hint at bottom of paper
  ctx.fillStyle = '#5c5346';
  ctx.font = `400 ${compact ? 9 : 10.5}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  const subLines = wrapLines(ctx, level.subtitle, paper.w - 20, 2);
  const lineStep = compact ? 11 : 13;
  subLines.forEach((line, i) => {
    const ly = paper.y + paper.h - 6 - (subLines.length - 1 - i) * lineStep;
    ctx.fillText(line, paper.x + 10, ly);
  });
  ctx.restore();
}

function drawMeterPanel(ctx: CanvasRenderingContext2D, layout: BoardLayout, state: RenderState): void {
  const { meterPanelRect, dialCenter, runBtn, compact } = layout;
  const { level, needleValue, meterResults, statusBanner, isTesting } = state;

  drawPanelFrame(ctx, meterPanelRect, 'rgba(24, 30, 34, 0.96)', '#54616a', 9);

  // Panel title
  ctx.save();
  ctx.fillStyle = '#dfd7c2';
  ctx.font = `700 ${compact ? 10.5 : 12.5}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ANALOG BILLING METER', meterPanelRect.x + 12, meterPanelRect.y + 8);

  // Analog semicircular dial
  const { x: cx, y: cy, r } = dialCenter;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0, false);
  ctx.closePath();
  const dialGrad = ctx.createRadialGradient(cx, cy - r * 0.3, 4, cx, cy, r);
  dialGrad.addColorStop(0, '#fff7df');
  dialGrad.addColorStop(1, '#dfd0ab');
  ctx.fillStyle = dialGrad;
  ctx.fill();
  ctx.strokeStyle = '#8b6a3b';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Dial ticks (inward margin of 0.08*PI so $0 and $yMax sit cleanly inside dial face)
  const steps = 5;
  const arcMargin = 0.09 * Math.PI;
  const arcSpan = Math.PI - arcMargin * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = Math.PI + arcMargin + t * arcSpan;
    const ix1 = cx + Math.cos(angle) * (r * 0.78);
    const iy1 = cy + Math.sin(angle) * (r * 0.78);
    const ix2 = cx + Math.cos(angle) * (r * 0.94);
    const iy2 = cy + Math.sin(angle) * (r * 0.94);
    ctx.strokeStyle = '#332b22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ix1, iy1);
    ctx.lineTo(ix2, iy2);
    ctx.stroke();

    const lx = cx + Math.cos(angle) * (r * 0.61);
    const ly = cy + Math.sin(angle) * (r * 0.61);
    ctx.fillStyle = '#3c3328';
    ctx.font = `700 ${compact ? 8 : 9.5}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`$${Math.round(t * level.yMax)}`, lx, ly);
  }

  // Needle
  const norm = Math.max(0, Math.min(1, needleValue / Math.max(1, level.yMax)));
  const nAngle = Math.PI + arcMargin + norm * arcSpan;
  ctx.strokeStyle = '#c92a2a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(nAngle) * (r * 0.85), cy + Math.sin(nAngle) * (r * 0.85));
  ctx.stroke();

  // Pivot cap
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#2a221a';
  ctx.fill();

  // Digital readout just below dial
  ctx.fillStyle = '#ffb43b';
  ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`OUTPUT: $${needleValue.toFixed(0)}`, cx, cy + 5);

  // Customer meter queue chips
  const queueY = cy + (compact ? 22 : 28);
  const chipCount = meterResults.length;
  const chipGap = 4;
  const availW = meterPanelRect.w - 24;
  const chipW = (availW - chipGap * (chipCount - 1)) / Math.max(1, chipCount);
  const chipH = compact ? 22 : 28;

  meterResults.forEach((mr, i) => {
    const rx = meterPanelRect.x + 12 + i * (chipW + chipGap);
    const bg =
      mr.status === 'pass'
        ? '#143322'
        : mr.status === 'testing'
          ? '#3d2c0e'
          : mr.status === 'pending'
            ? '#161c20'
            : '#3d1518';
    const border =
      mr.status === 'pass'
        ? '#4ade80'
        : mr.status === 'testing'
          ? '#ffb43b'
          : mr.status === 'pending'
            ? '#47545c'
            : '#ff4d4d';

    drawPanelFrame(ctx, { x: rx, y: queueY, w: chipW, h: chipH }, bg, border, 4);

    ctx.fillStyle =
      mr.status === 'pass'
        ? '#9cf5bc'
        : mr.status === 'testing'
          ? '#ffe5ad'
          : mr.status === 'pending'
            ? '#b8c4cc'
            : '#ffa8a8';
    ctx.font = `700 ${compact ? 9.5 : 11}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const mark = mr.status === 'pass' ? '✓' : mr.status === 'pending' || mr.status === 'testing' ? '' : '✗';
    ctx.fillText(`x=${mr.x}${mark}`, rx + chipW / 2, queueY + chipH / 2 + 0.5);
  });

  // Diagnostic status banner between queue and Run button (wrapped cleanly up to 2 lines)
  const bannerY = queueY + chipH + (compact ? 5 : 8);
  const bannerH = Math.max(18, runBtn.y - bannerY - 6);
  const toneColors = {
    info: { bg: '#151c20', border: '#3d4c54', fg: '#cfd9df' },
    ok: { bg: '#12291c', border: '#3ca364', fg: '#9ef2bd' },
    warn: { bg: '#2e2310', border: '#c98a3e', fg: '#ffdf9e' },
    error: { bg: '#331417', border: '#e04848', fg: '#ffb3b3' },
  }[statusBanner.tone];

  if (bannerH >= 18) {
    drawPanelFrame(
      ctx,
      { x: meterPanelRect.x + 12, y: bannerY, w: meterPanelRect.w - 24, h: bannerH },
      toneColors.bg,
      toneColors.border,
      4
    );
    ctx.fillStyle = toneColors.fg;
    ctx.font = `700 ${compact ? 9.5 : 11}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapLines(ctx, statusBanner.text, meterPanelRect.w - 40, bannerH >= 34 ? 2 : 1);
    const lineH = compact ? 12 : 15;
    const totalH = (lines.length - 1) * lineH;
    lines.forEach((line, idx) => {
      ctx.fillText(line, meterPanelRect.x + meterPanelRect.w / 2, bannerY + bannerH / 2 - totalH / 2 + idx * lineH);
    });
  }

  // Big tactile RUN METERS button
  const btnGrad = ctx.createLinearGradient(runBtn.x, runBtn.y, runBtn.x, runBtn.y + runBtn.h);
  if (isTesting) {
    btnGrad.addColorStop(0, '#c44536');
    btnGrad.addColorStop(1, '#8c281f');
  } else {
    btnGrad.addColorStop(0, '#ffbe4f');
    btnGrad.addColorStop(1, '#d67e16');
  }
  ctx.save();
  roundRectPath(ctx, runBtn.x, runBtn.y, runBtn.w, runBtn.h, 7);
  ctx.fillStyle = btnGrad;
  ctx.shadowColor = isTesting ? 'rgba(224, 72, 72, 0.35)' : 'rgba(255, 180, 59, 0.35)';
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = isTesting ? '#ffb3b3' : '#ffe6ad';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = isTesting ? '#fff5f5' : '#17120c';
  ctx.font = `700 ${compact ? 14 : 18}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isTesting ? 'STOP TEST' : '▶ RUN METERS', runBtn.x + runBtn.w / 2, runBtn.y + runBtn.h / 2 + 1);
  ctx.restore();
  ctx.restore();
}

function drawSparks(ctx: CanvasRenderingContext2D, sparks: SparkParticle[]): void {
  if (sparks.length === 0) return;
  ctx.save();
  for (const s of sparks) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
    ctx.stroke();
  }
  ctx.restore();
}
