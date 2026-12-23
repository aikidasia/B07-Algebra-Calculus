import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class NewsroomAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.65,
      muteStorageKey: 'subgroup_fact_check_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    const res = await this.manager.load({
      bgm: 'assets/audio/newsroom_bgm.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted && !this.manager.isMuted()) {
      this.bgmStarted = true;
      if (this.bgmLoaded) {
        this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 400 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  private getSfxBus(): { ctx: AudioContext; out: GainNode } | null {
    if (this.manager.isMuted()) return null;
    this.manager.unlock();
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out) return null;
    return { ctx, out };
  }

  /** Crisp typewriter / table-cell click */
  playClick(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Satisfying subgroup filter lock-in */
  playFilterLock(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const notes = [440, 659.25]; // A4 -> E5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  /** Crisp step completion chime */
  playStepPass(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99]; // C5 E5 G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  /** Gentle editorial error buzz */
  playError(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    [195, 165].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, now);

      const t = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  /** Heavy newsroom rubber-stamp thud + verified shimmer */
  playStamp(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Low thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(46, now + 0.14);
    thudGain.gain.setValueAtTime(0.42, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thud.connect(thudGain);
    thudGain.connect(out);
    thud.start(now);
    thud.stop(now + 0.18);

    // Bright editorial confirmation chord right after stamp hits
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + 0.07 + i * 0.03;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /** End-of-shift celebratory cadence */
  playShiftComplete(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }
}
