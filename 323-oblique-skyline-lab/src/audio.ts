import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastSlideMs = 0;
  private lastWindPulseMs = 0;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'oblique_skyline_lab_muted',
    });
  }

  async preload(): Promise<void> {
    const res = await this.mgr.load({
      bgm: 'assets/audio/bgm_studio.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  /** Crisp acrylic slab slide micro-click */
  playSlabSlide(shearRatio: number): void {
    const now = performance.now();
    if (now - this.lastSlideMs < 55) return;
    this.lastSlideMs = now;

    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 340 + Math.abs(shearRatio) * 280;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t + 0.045);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  /** Wind lock-in harmonic chord */
  playWindAligned(): void {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;

    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.055);
      gain.gain.setValueAtTime(0.001, t + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.12, t + i * 0.055 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.055 + 0.45);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.48);
    });
  }

  /** Liquid pour rising glass shimmer */
  playLiquidPour(): void {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;

    const t = ctx.currentTime;
    // Soft filtered noise rush
    const bufferSize = Math.floor(ctx.sampleRate * 1.4);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(380, t);
    filter.frequency.exponentialRampToValueAtTime(1450, t + 1.35);
    filter.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.18);
    gain.gain.linearRampToValueAtTime(0.12, t + 1.15);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(t);
    noise.stop(t + 1.42);

    // Rising glass tone
    const osc = ctx.createOscillator();
    const ogain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 1.35);
    ogain.gain.setValueAtTime(0.001, t);
    ogain.gain.linearRampToValueAtTime(0.08, t + 0.15);
    ogain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    osc.connect(ogain);
    ogain.connect(dest);
    osc.start(t);
    osc.stop(t + 1.42);
  }

  /** Subtle structural stress hum when wind stress is high */
  playStressPulse(stress: number): void {
    const now = performance.now();
    if (now - this.lastWindPulseMs < 420 || stress < 0.55) return;
    this.lastWindPulseMs = now;

    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92 + stress * 36, t);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.055 * stress, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  /** Structural overload warning buzzer when Slant Height l is mistakenly chosen */
  playOverloadAlarm(): void {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;

    const t = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const start = t + i * 0.19;
      osc.frequency.setValueAtTime(210, start);
      osc.frequency.linearRampToValueAtTime(145, start + 0.15);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.17);
    }
  }

  /** Success chime when audit passes or UI button clicks */
  playSuccessChime(): void {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;

    const t = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const s = t + idx * 0.07;
      osc.frequency.setValueAtTime(f, s);
      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.15, s + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, s + 0.52);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(s);
      osc.stop(s + 0.55);
    });
  }

  playClick(): void {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.035);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.05);
  }
}
