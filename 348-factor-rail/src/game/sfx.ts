import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class FactorAudio {
  public readonly manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'factor_rail_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.manager.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      try {
        await this.manager.load({ bgm: 'assets/audio/bgm_blueprint.mp3' });
      } catch {
        // Ignore if audio decode fails in headless environments
      }
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      try {
        this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
      } catch {
        // Ignore
      }
    }
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  /** Crisp magnetic rail snap */
  public playSnap(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    // Metallic click transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.055);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.07);

    // Subtle resonant latch ping
    const ping = ctx.createOscillator();
    const pGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(1180, now + 0.01);
    pGain.gain.setValueAtTime(0.14, now + 0.01);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    ping.connect(pGain).connect(out);
    ping.start(now + 0.01);
    ping.stop(now + 0.095);
  }

  /** Mechanical tile flip latch */
  public playFlip(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.065);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.085);

    // Crisp mechanical tick at end of flip
    const tick = ctx.createOscillator();
    const tGain = ctx.createGain();
    tick.type = 'square';
    tick.frequency.setValueAtTime(920, now + 0.05);
    tGain.gain.setValueAtTime(0.06, now + 0.05);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    tick.connect(tGain).connect(out);
    tick.start(now + 0.05);
    tick.stop(now + 0.08);
  }

  /** Satisfying diagonal unit-cancellation laser-slash chime */
  public playCancel(comboIndex = 0): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const scale = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    const baseFreq = scale[Math.min(comboIndex, scale.length - 1)];

    // High crystalline chime
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.14);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.29);

    // Crisp harmonic shimmer
    const sh = ctx.createOscillator();
    const shGain = ctx.createGain();
    sh.type = 'triangle';
    sh.frequency.setValueAtTime(baseFreq * 2, now + 0.02);
    shGain.gain.setValueAtTime(0.11, now + 0.02);
    shGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    sh.connect(shGain).connect(out);
    sh.start(now + 0.02);
    sh.stop(now + 0.23);
  }

  /** Bright red mismatch buzz + metallic clank */
  public playMismatch(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(145, now);
    osc1.frequency.linearRampToValueAtTime(118, now + 0.18);
    osc2.frequency.setValueAtTime(158, now);
    osc2.frequency.linearRampToValueAtTime(124, now + 0.18);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(out);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.23);
    osc2.stop(now + 0.23);
  }

  /** Heavy hydraulic green VERIFIED seal stamp + triumphant chord */
  public playStamp(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    // Pneumatic punch thud
    const thud = ctx.createOscillator();
    const tGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(160, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    tGain.gain.setValueAtTime(0.45, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thud.connect(tGain).connect(out);
    thud.start(now);
    thud.stop(now + 0.19);

    // Bright verification major-9th arpeggio chord
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const start = now + 0.05 + idx * 0.045;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.16, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(g).connect(out);
      osc.start(start);
      osc.stop(start + 0.56);
    });
  }

  /** Soft blueprint sonar hint ping */
  public playHint(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  /** Subtle UI micro-switch click */
  public playClick(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.04);
  }
}
