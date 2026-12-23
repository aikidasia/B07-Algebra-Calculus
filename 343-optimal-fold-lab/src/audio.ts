import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class StudioAudio {
  private audio: AudioManager;
  private unlocked = false;
  private bgmLoaded = false;
  private lastScrubTime = 0;
  private wasAtOptimum = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'optimal_fold_lab_muted',
    });
  }

  public unlockAndStart(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.audio.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      this.audio
        .load({ bgm: 'assets/audio/studio_bgm.mp3' })
        .then((res) => {
          if (res.loaded.includes('bgm')) {
            this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Graceful silent fallback if audio decode fails in headless environments
        });
    }
  }

  public toggleMute(): boolean {
    this.unlockAndStart();
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (!this.unlocked || this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  /**
   * Pitch-shift audio feedback as player scrubs the dimension slider:
   * Tone frequency drops lower as material waste increases (560 Hz -> 145 Hz),
   * and rings a pure harmonic chime when hitting the exact optimum (f'(x) = 0).
   */
  public playWastePitchFeedback(wasteRatio: number, atOptimum: boolean): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const now = performance.now();
    if (atOptimum && !this.wasAtOptimum) {
      this.wasAtOptimum = true;
      this.playOptimumChime();
      this.lastScrubTime = now;
      return;
    }
    if (!atOptimum) {
      this.wasAtOptimum = false;
    }
    if (now - this.lastScrubTime < 55) return;
    this.lastScrubTime = now;

    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const clampedWaste = Math.max(0, Math.min(1, wasteRatio));
    // Higher waste -> lower frequency (560 Hz down to 145 Hz)
    const freq = 560 - clampedWaste * 415;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = clampedWaste > 0.55 ? 'sawtooth' : 'triangle';

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(clampedWaste > 0.55 ? 720 : 1800, t);

    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.095);
  }

  public playOptimumChime(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const notes = [587.33, 880.0]; // D5 + A5 crisp studio lock chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.045);
      gain.gain.setValueAtTime(0.001, t + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.16, t + idx * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.045 + 0.34);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + idx * 0.045);
      osc.stop(t + idx * 0.045 + 0.36);
    });
  }

  public playClick(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.04);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  public playFoldWhoosh(foldingUp: boolean): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.0, t);
    filter.frequency.setValueAtTime(foldingUp ? 420 : 900, t);
    filter.frequency.exponentialRampToValueAtTime(foldingUp ? 1100 : 340, t + 0.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(t);
  }

  public playCorrect(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.06);
      gain.gain.setValueAtTime(0.001, t + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.15, t + i * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.24);
    });
  }

  public playWrong(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, t);
    osc.frequency.linearRampToValueAtTime(145, t + 0.18);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, t);

    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.21);
  }

  public playCertifyFanfare(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.085;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }
}
