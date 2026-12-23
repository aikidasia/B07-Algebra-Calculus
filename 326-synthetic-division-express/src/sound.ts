import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'sde_muted_v1',
      defaultSfxMinGapMs: 35,
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      this.audio
        .load({ bgm: 'assets/audio/bgm_railyard.mp3' })
        .then(({ loaded }) => {
          if (loaded.includes('bgm') && !this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 450 });
          }
        })
        .catch(() => {
          // Graceful fallback if audio decode fails in headless environments
        });
    } else if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 300 });
    }
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    this.audio.unlock();
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state === 'suspended') return null;
    return { ctx, out };
  }

  /** Crisp railcar metallic clack when placing or locking a coefficient car */
  public playClack(isZero = false): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isZero ? 'triangle' : 'square';
    const baseFreq = isZero ? 310 : 210;
    osc.frequency.setValueAtTime(baseFreq * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.08);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.095);

    // Metallic click overtone
    const ping = ctx.createOscillator();
    const pGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(isZero ? 880 : 620, now);
    ping.frequency.exponentialRampToValueAtTime(isZero ? 1120 : 420, now + 0.05);
    pGain.gain.setValueAtTime(0.14, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    ping.connect(pGain);
    pGain.connect(out);
    ping.start(now);
    ping.stop(now + 0.065);
  }

  /** Mechanical rail-switch toggle click */
  public playSwitch(pitchOffset = 0): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const f = 440 * Math.pow(2, pitchOffset / 12);
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.055);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Leading coefficient drop chime */
  public playDrop(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Diagonal multiply-by-c ascending synth chime */
  public playMultiply(colIndex: number): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const scale = [392, 440, 493.88, 587.33, 659.25];
    const base = scale[colIndex % scale.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.11);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Vertical column addition chime */
  public playAdd(colIndex: number): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const scale = [523.25, 587.33, 659.25, 783.99, 880];
    const base = scale[colIndex % scale.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Turbo booster whoosh */
  public playTurbo(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.24);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(360, now);
    filter.frequency.exponentialRampToValueAtTime(1850, now + 0.2);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
  }

  /** Junction gap alert beep */
  public playGapAlert(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(680, t);
      osc.frequency.setValueAtTime(860, t + 0.045);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.095);
    }
  }

  /** Junction gap patched successfully */
  public playGapPatch(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  /** Factor Gate unlock celebratory arpeggio fanfare */
  public playGateUnlock(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === chord.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  /** Derailment / non-zero remainder / wrong car buzz */
  public playError(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.24);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.27);
  }
}
