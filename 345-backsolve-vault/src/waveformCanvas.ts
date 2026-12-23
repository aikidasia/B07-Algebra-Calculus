/**
 * Live 60 FPS Dual-Waveform Oscilloscope & Vault Grid Canvas Renderer.
 * Renders the deep slate technical grid, live amber vs. cyan dual waveforms,
 * lockdown surge voltage arcs, and celebratory vault-unlock shockwaves.
 */

export interface WaveformTelemetry {
  screen: string;
  targetNormalized: number;      // -1..1
  candidateNormalized: number;   // -1..1
  matchLocked: boolean;
  trapActive: boolean;
  surgeRatio: number;            // 0..1
  pulseFlash: number;            // 0..1 decays over time
  unlockBurst: number;           // 0..1 decays over time
  mismatchShake: number;         // 0..1 decays over time
}

export class WaveformBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  step(dt: number, telemetry: WaveformTelemetry): void {
    this.time += dt;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();

    // Subtle screen shake on wrong commit
    if (telemetry.mismatchShake > 0.01) {
      const mag = telemetry.mismatchShake * 6;
      const sx = Math.sin(this.time * 55) * mag;
      const sy = Math.cos(this.time * 47) * mag * 0.6;
      ctx.translate(sx, sy);
    }

    // Deep slate gradient backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#070C17');
    bgGrad.addColorStop(0.55, '#0B1222');
    bgGrad.addColorStop(1, '#090F1D');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle technical oscilloscope grid
    const gridStep = w < 640 ? 32 : 44;
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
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

    // Center horizon axis
    const centerY = telemetry.screen === 'title' ? h * 0.52 : h * 0.5;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(w, centerY);
    ctx.stroke();

    // Ambient vault lock ring behind title or unlock burst
    const ringRadius = Math.min(w, h) * (telemetry.screen === 'title' ? 0.34 : 0.38);
    ctx.save();
    ctx.translate(w * 0.5, centerY);
    ctx.rotate(this.time * 0.14);
    ctx.strokeStyle = telemetry.matchLocked
      ? 'rgba(16, 185, 129, 0.22)'
      : 'rgba(6, 182, 212, 0.11)';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-this.time * 0.28);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius * 0.84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Dual-Waveform Oscilloscope Curves (Amber Target vs Cyan Candidate)
    const isTitle = telemetry.screen === 'title';
    const baseAmp = isTitle ? Math.min(h * 0.14, 78) : Math.min(h * 0.09, 52);
    const freqA = isTitle ? 0.011 : 0.012 + Math.abs(telemetry.targetNormalized) * 0.008;
    const freqB = isTitle
      ? 0.011 + Math.sin(this.time * 0.4) * 0.002
      : telemetry.matchLocked
        ? freqA
        : 0.015 + Math.abs(telemetry.candidateNormalized) * 0.009;
    const phaseShift = isTitle
      ? Math.sin(this.time * 0.65) * 1.1
      : telemetry.matchLocked
        ? 0
        : 1.35 + (telemetry.candidateNormalized - telemetry.targetNormalized) * 1.4;

    const waveAlpha = isTitle ? 0.62 : 0.26 + telemetry.pulseFlash * 0.38;

    // Target Waveform (Amber #F59E0B)
    this.drawWave(
      ctx,
      w,
      centerY,
      baseAmp * (0.75 + Math.abs(telemetry.targetNormalized) * 0.35),
      freqA,
      this.time * 2.1,
      `rgba(245, 158, 11, ${waveAlpha.toFixed(3)})`,
      isTitle ? 2.8 : 2.1,
    );

    // Candidate Waveform (Cyan #06B6D4 or Emerald when phase-locked)
    const candColor = telemetry.trapActive
      ? `rgba(244, 63, 94, ${(waveAlpha + 0.1).toFixed(3)})`
      : telemetry.matchLocked
        ? `rgba(16, 185, 129, ${(waveAlpha + 0.15).toFixed(3)})`
        : `rgba(6, 182, 212, ${waveAlpha.toFixed(3)})`;

    this.drawWave(
      ctx,
      w,
      centerY,
      baseAmp * (0.75 + Math.abs(telemetry.candidateNormalized) * 0.35),
      freqB,
      this.time * 2.1 + phaseShift,
      candColor,
      isTitle ? 2.6 : 2.0,
    );

    // Lockdown Surge edge voltage glow when surgeRatio > 0.6
    if (telemetry.surgeRatio > 0.55 && telemetry.screen === 'playing') {
      const intensity = ((telemetry.surgeRatio - 0.55) / 0.45) * (0.12 + 0.08 * Math.sin(this.time * 12));
      const edgeGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      edgeGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
      edgeGrad.addColorStop(1, `rgba(244, 63, 94, ${intensity.toFixed(3)})`);
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // Unlock shockwave burst
    if (telemetry.unlockBurst > 0.01) {
      const progress = 1 - telemetry.unlockBurst;
      const r = progress * Math.max(w, h) * 0.65;
      ctx.strokeStyle = `rgba(16, 185, 129, ${(telemetry.unlockBurst * 0.7).toFixed(3)})`;
      ctx.lineWidth = 4 * telemetry.unlockBurst + 1;
      ctx.beginPath();
      ctx.arc(w * 0.5, centerY, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawWave(
    ctx: CanvasRenderingContext2D,
    w: number,
    centerY: number,
    amp: number,
    freq: number,
    phase: number,
    strokeStyle: string,
    lineWidth: number,
  ): void {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    const step = w > 900 ? 8 : 6;
    for (let x = 0; x <= w; x += step) {
      const norm = x / w;
      const envelope = Math.sin(norm * Math.PI);
      const y =
        centerY +
        (Math.sin(x * freq + phase) * 0.68 + Math.sin(x * freq * 2.1 - phase * 0.7) * 0.32) *
          amp *
          envelope;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws a crisp inline dual-waveform mini-gauge inside a candidate card or target readout.
 */
export function drawMiniGauge(
  canvas: HTMLCanvasElement,
  targetVal: number | null,
  candVal: number | null,
  status: string,
  timePhase: number,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Midline
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  if (targetVal === null && candVal === null) {
    // Idle scanning line
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const y = h / 2 + Math.sin(x * 0.08 + timePhase * 2) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    return;
  }

  const maxAbs = Math.max(1, Math.abs(targetVal ?? 0), Math.abs(candVal ?? 0));
  const minAmp = h * 0.14;
  const tAmp = targetVal === null ? minAmp : Math.max(minAmp, Math.min(1, Math.abs(targetVal) / maxAbs) * (h * 0.36));
  const cAmp = candVal === null ? minAmp : Math.max(minAmp, Math.min(1, Math.abs(candVal) / maxAbs) * (h * 0.36));
  const tSign = targetVal !== null && targetVal < 0 ? -1 : 1;
  const cSign = candVal !== null && candVal < 0 ? -1 : 1;

  // Target amber wave
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 3) {
    const env = Math.sin((x / w) * Math.PI);
    const y = h / 2 - tSign * Math.sin(x * 0.09 + timePhase * 2.5) * tAmp * env;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Candidate cyan/emerald/rose wave
  const cColor =
    status === 'match'
      ? '#10B981'
      : status === 'false_tie'
        ? '#F43F5E'
        : status === 'eliminated' || status === 'undefined'
          ? 'rgba(244, 63, 94, 0.65)'
          : '#06B6D4';

  const phaseOffset = status === 'match' || status === 'false_tie' ? 0 : 1.5;
  ctx.strokeStyle = cColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 3) {
    const env = Math.sin((x / w) * Math.PI);
    const y = h / 2 - cSign * Math.sin(x * 0.09 + timePhase * 2.5 + phaseOffset) * cAmp * env;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}
