import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class OrbitalAudio {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'orbital_curve_align_muted',
    });
  }

  async init(): Promise<void> {
    const res = await this.audio.load({
      bgm: 'assets/audio/orbital_bgm.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getBus(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    this.audio.unlock();
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  playCardApply(isInsideX: boolean): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Crisp mechanical relay click + harmonic chirp
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isInsideX ? 'triangle' : 'sine';
    const baseFreq = isInsideX ? 520 : 410;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.085);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playCardRemove(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(250, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playMorphHum(closer: boolean): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(closer ? 190 : 165, now);
    osc.frequency.exponentialRampToValueAtTime(closer ? 280 : 128, now + 0.18);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(closer ? 900 : 520, now);
    filter.Q.value = 3.5;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playLockReady(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const notes = [587.33, 880, 1174.66]; // D5, A5, D6 crystalline lock chord
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t0);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.36);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.38);
    });
  }

  playTransmit(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Ascending telemetry beam + warm fifth chord
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(320, now);
    sweep.frequency.exponentialRampToValueAtTime(1280, now + 0.42);
    sweepGain.gain.setValueAtTime(0.001, now);
    sweepGain.gain.linearRampToValueAtTime(0.14, now + 0.06);
    sweepGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.46);
    sweep.connect(sweepGain);
    sweepGain.connect(out);
    sweep.start(now);
    sweep.stop(now + 0.48);

    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + 0.14 + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.55);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.58);
    });
  }

  playError(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    [0, 0.11].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t0 = now + offset;
      osc.frequency.setValueAtTime(155, t0);
      osc.frequency.linearRampToValueAtTime(125, t0 + 0.08);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.1);
    });
  }

  playFinaleFanfare(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const arpeggio = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    arpeggio.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      const t0 = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.9);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.95);
    });
  }
}
