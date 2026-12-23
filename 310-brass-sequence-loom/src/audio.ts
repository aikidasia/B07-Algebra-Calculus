import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LoomAudio {
  private manager: AudioManager;
  private bgmStarted = false;
  private bgmLoaded = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'brass_sequence_loom_muted',
    });
  }

  async initAndLoad(): Promise<void> {
    const res = await this.manager.load({
      bgm: 'assets/audio/bgm_atelier.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  unlock(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 600 });
    }
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 400 });
    }
    return muted;
  }

  private getCtxAndBus(): { ctx: AudioContext; dest: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const dest = this.manager.sfxGain;
    if (!ctx || !dest) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return { ctx, dest };
  }

  /** Crisp mechanical brass gear click for buttons, dials, and tiles */
  playGearClick(pitchMult = 1): void {
    const bus = this.getCtxAndBus();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(140 * pitchMult, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Map an arbitrary sequence term to a musical audible frequency (196 Hz to 980 Hz) */
  private mapTermToAudibleHz(term: number, minTerm: number, maxTerm: number): number {
    // If already in a comfortable musical range, keep close to true Hz
    if (minTerm >= 140 && maxTerm <= 980) {
      return Math.max(140, Math.min(980, term));
    }
    const span = Math.max(1e-6, maxTerm - minTerm);
    const norm = (term - minTerm) / span; // 0..1 preserving relative spacing!
    return 240 + norm * 520;
  }

  /** Pluck a single warm music-box / celesta note, optionally layered with unlocked chimes */
  playMusicBoxNote(
    term: number,
    minTerm: number,
    maxTerm: number,
    delaySec = 0,
    chimes: { crystal: boolean; celestial: boolean } = { crystal: false, celestial: false }
  ): void {
    const bus = this.getCtxAndBus();
    if (!bus) return;
    const { ctx, dest } = bus;
    const start = ctx.currentTime + delaySec;
    const freq = this.mapTermToAudibleHz(term, minTerm, maxTerm);

    // Primary brass tine (sine + soft 2nd harmonic)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, start);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.22, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.26, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.72);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(dest);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + 0.75);
    osc2.stop(start + 0.75);

    // Optional decorative Amber Crystal Chime shimmer (octave + fifth crystal ping)
    if (chimes.crystal) {
      const cOsc = ctx.createOscillator();
      const cGain = ctx.createGain();
      cOsc.type = 'sine';
      cOsc.frequency.setValueAtTime(freq * 3, start + 0.015);
      cGain.gain.setValueAtTime(0.0001, start + 0.015);
      cGain.gain.linearRampToValueAtTime(0.09, start + 0.03);
      cGain.gain.exponentialRampToValueAtTime(0.001, start + 0.85);
      cOsc.connect(cGain);
      cGain.connect(dest);
      cOsc.start(start + 0.015);
      cOsc.stop(start + 0.9);
    }

    // Optional decorative Celestial Astrolabe Chime shimmer (warm detuned chorus bell)
    if (chimes.celestial) {
      const sOsc = ctx.createOscillator();
      const sGain = ctx.createGain();
      sOsc.type = 'sine';
      sOsc.frequency.setValueAtTime(freq * 1.503, start + 0.03);
      sGain.gain.setValueAtTime(0.0001, start + 0.03);
      sGain.gain.linearRampToValueAtTime(0.11, start + 0.07);
      sGain.gain.exponentialRampToValueAtTime(0.001, start + 1.15);
      sOsc.connect(sGain);
      sGain.connect(dest);
      sOsc.start(start + 0.03);
      sOsc.stop(start + 1.2);
    }
  }

  /** Play a standalone ring when player clicks an unlocked decorative chime */
  playDecorativeChimeRing(type: 'crystal' | 'celestial'): void {
    const bus = this.getCtxAndBus();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    const freqs = type === 'crystal' ? [1046.5, 1318.5, 1567.98] : [523.25, 783.99, 1174.66, 1567.98];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.065;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 1.25);
    });
  }

  /** Triumphant golden chime synthesis arpeggio on correct explicit formula */
  playSynthesisSuccess(chimes: { crystal: boolean; celestial: boolean }): void {
    const bus = this.getCtxAndBus();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    // Warm D-major9 Victorian music-box flourish
    const chord = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    if (chimes.crystal) chord.push(1174.66);
    if (chimes.celestial) chord.push(1479.98);

    chord.forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const ovGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t);
      ovGain.gain.setValueAtTime(0.18, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.15);

      osc.connect(gain);
      overtone.connect(ovGain);
      ovGain.connect(gain);
      gain.connect(dest);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 1.2);
      overtone.stop(t + 1.2);
    });
  }

  /** Dissonant buzzing brass gear jam chord on incorrect formula */
  playGearJam(): void {
    const bus = this.getCtxAndBus();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;

    // Dissonant minor-second / tritone metallic buzz
    const dissonantFreqs = [110, 117.5, 155.56, 224];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.55);
    filter.connect(dest);

    dissonantFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.86, now + 0.52);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  }
}
