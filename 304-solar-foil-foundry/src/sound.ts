import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class FoundrySound {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'solar_foil_foundry_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async initBgm(): Promise<void> {
    if (this.bgmLoaded) return;
    try {
      const res = await this.audio.load({ bgm: 'assets/audio/foundry_bgm.mp3' });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      if (this.bgmLoaded) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      } else {
        void this.initBgm().then(() => {
          if (this.bgmLoaded && !this.audio.isMuted()) {
            this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
          }
        });
      }
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  /** Crisp mechanical snap + electric harmonic flash */
  playSnap(streakLevel = 1): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    // 1) Tactile click transient
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(1400, now);
    clickOsc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
    clickGain.gain.setValueAtTime(0.32, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    clickOsc.connect(clickGain).connect(out);
    clickOsc.start(now);
    clickOsc.stop(now + 0.055);

    // 2) Electric lock-in harmonic chime (pitch rises gently with streak)
    const baseFreq = 523.25 * Math.pow(1.06, Math.min(streakLevel - 1, 6));
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(baseFreq, now + 0.02);
    chimeOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.16);
    chimeGain.gain.setValueAtTime(0.001, now);
    chimeGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    chimeOsc.connect(chimeGain).connect(out);
    chimeOsc.start(now);
    chimeOsc.stop(now + 0.26);
  }

  /** Short-circuit spark buzz + downward electrical arc */
  playShortCircuit(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    // Harsh sawtooth buzz
    const buzz = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(195, now);
    buzz.frequency.linearRampToValueAtTime(92, now + 0.34);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.Q.setValueAtTime(2.5, now);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    buzz.connect(filter).connect(gain).connect(out);
    buzz.start(now);
    buzz.stop(now + 0.38);

    // Crackling spark noise burst
    const bufSize = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.72 ? 1 : 0.25);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'highpass';
    nFilter.frequency.setValueAtTime(1800, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(nFilter).connect(nGain).connect(out);
    noise.start(now);
  }

  /** Resonant dual-tone harmonic chime for diagonal like-term merge */
  playMerge(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  /** Crisp phase-cancellation sweep for Difference of Squares */
  playCancel(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const gain = ctx.createGain();
    oscA.type = 'sine';
    oscB.type = 'sine';
    oscA.frequency.setValueAtTime(760, now);
    oscA.frequency.exponentialRampToValueAtTime(420, now + 0.25);
    oscB.frequency.setValueAtTime(240, now);
    oscB.frequency.exponentialRampToValueAtTime(420, now + 0.25);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    oscA.connect(gain);
    oscB.connect(gain);
    gain.connect(out);
    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + 0.34);
    oscB.stop(now + 0.34);
  }

  /** Hollow double-pulse warning for omitting 2ab in a Perfect Square */
  playHoleWarning(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;
    [0, 0.16].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const t = now + offset;
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.13);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /** Triumphant solar array power-up arpeggio */
  playComplete(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 3 ? 'sine' : 'triangle';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  playUiClick(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.035);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  dispose(): void {
    this.audio.dispose();
  }
}
