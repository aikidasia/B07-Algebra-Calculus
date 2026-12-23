import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundSystem {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastHoverAt = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'trig_dominoes_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    try {
      const res = await this.audio.load({ bgm: 'assets/audio/bgm_signal.mp3' });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtxAndBus(): { ctx: AudioContext; bus: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus || ctx.state !== 'running') return null;
    return { ctx, bus };
  }

  playHover(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 55) return;
    this.lastHoverAt = nowMs;
    const g = this.getCtxAndBus();
    if (!g) return;
    const { ctx, bus } = g;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(1240, t + 0.035);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.04);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + 0.045);
  }

  playSelect(): void {
    const g = this.getCtxAndBus();
    if (!g) return;
    const { ctx, bus } = g;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.07);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  playSnapMorph(): void {
    const g = this.getCtxAndBus();
    if (!g) return;
    const { ctx, bus } = g;
    const t = ctx.currentTime;

    // 1. Crisp digital click/snap
    const snap = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(440, t);
    snap.frequency.exponentialRampToValueAtTime(880, t + 0.09);
    snapGain.gain.setValueAtTime(0.22, t);
    snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    snap.connect(snapGain);
    snapGain.connect(bus);
    snap.start(t);
    snap.stop(t + 0.15);

    // 2. Sub-bass shockwave pulse
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(150, t);
    sub.frequency.exponentialRampToValueAtTime(48, t + 0.28);
    subGain.gain.setValueAtTime(0.32, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    sub.connect(subGain);
    subGain.connect(bus);
    sub.start(t);
    sub.stop(t + 0.34);

    // 3. Harmonic shimmer fifth
    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(660, t + 0.04);
    shimmer.frequency.exponentialRampToValueAtTime(1320, t + 0.22);
    shimmerGain.gain.setValueAtTime(0.12, t + 0.04);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(bus);
    shimmer.start(t + 0.04);
    shimmer.stop(t + 0.28);
  }

  playReject(): void {
    const g = this.getCtxAndBus();
    if (!g) return;
    const { ctx, bus } = g;
    const t = ctx.currentTime;

    // Dissonant two-tone sawtooth interference buzz
    const freqs = [195, 182];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + idx * 0.02);
      osc.frequency.linearRampToValueAtTime(f * 0.72, t + 0.26);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  playUndo(): void {
    const g = this.getCtxAndBus();
    if (!g) return;
    const { ctx, bus } = g;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.12);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playHint(): void {
    const g = this.getCtxAndBus();
    if (!g) return;
    const { ctx, bus } = g;
    const t = ctx.currentTime;

    [880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.07);
      gain.gain.setValueAtTime(0.11, t + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.18);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t + i * 0.07);
      osc.stop(t + i * 0.07 + 0.2);
    });
  }

  playLevelClear(): void {
    const g = this.getCtxAndBus();
    if (!g) return;
    const { ctx, bus } = g;
    const t = ctx.currentTime;

    // Lush ascending telemetry arpeggio chord (C5, E5, G5, B5, C6)
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, i) => {
      const start = t + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }
}
