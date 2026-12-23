import { createAudio } from '@pillowfort/web-kit/audio';

const audioManager = createAudio({
  bgmVolume: 0.28,
  sfxVolume: 0.65,
  muteStorageKey: 'inverse_optics_lab_muted',
});

let bgmTimer: number | null = null;
let bgmStep = 0;

// Calm glass-prism ambient lab progression (C Lydian / A minor 9th glassy chords)
const PAD_CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0],  // Am7
  [293.66, 369.99, 440.0, 523.25], // D7sus/9 feel
  [246.94, 293.66, 392.0, 493.88], // G/B
];

const ARP_NOTES: number[] = [
  523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 493.88,
];

export class LabAudio {
  private unlocked = false;

  public unlock(): void {
    if (this.unlocked) return;
    audioManager.unlock();
    this.unlocked = true;
    this.startBgm();
  }

  public isMuted(): boolean {
    return audioManager.isMuted();
  }

  public toggleMute(): boolean {
    this.unlock();
    audioManager.toggleMute();
    return audioManager.isMuted();
  }

  public startBgm(): void {
    if (bgmTimer !== null) return;
    const tick = () => {
      const ctx = audioManager.context;
      const dest = audioManager.bgmGain;
      if (!ctx || !dest || ctx.state !== 'running') return;

      const now = ctx.currentTime;

      // Every 4th beat, swell a warm glass synth pad chord
      if (bgmStep % 4 === 0) {
        const chord = PAD_CHORDS[(bgmStep / 4) % PAD_CHORDS.length];
        for (const freq of chord) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.055, now + 0.9);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 3.4);

          osc.connect(gain);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + 3.5);
        }
      }

      // Subtle crystalline arpeggio ping
      const arpFreq = ARP_NOTES[bgmStep % ARP_NOTES.length];
      const arpOsc = ctx.createOscillator();
      const arpGain = ctx.createGain();
      arpOsc.type = 'triangle';
      arpOsc.frequency.setValueAtTime(arpFreq, now);

      arpGain.gain.setValueAtTime(0.0001, now);
      arpGain.gain.linearRampToValueAtTime(0.028, now + 0.03);
      arpGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.75);

      arpOsc.connect(arpGain);
      arpGain.connect(dest);
      arpOsc.start(now);
      arpOsc.stop(now + 0.8);

      bgmStep++;
    };

    tick();
    bgmTimer = window.setInterval(tick, 850);
  }

  public stopBgm(): void {
    if (bgmTimer !== null) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  /** Subtle crisp glass UI click */
  public playClick(pitch = 1): void {
    this.unlock();
    const ctx = audioManager.context;
    const dest = audioManager.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(1320 * pitch, now + 0.045);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  /** Sleek optical laser scan hum */
  public playLaser(): void {
    this.unlock();
    const ctx = audioManager.context;
    const dest = audioManager.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /** Crisp glass chime on successful f(f^-1(x)) = x lock-in */
  public playChime(): void {
    this.unlock();
    const ctx = audioManager.context;
    const dest = audioManager.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const notes = [587.33, 880.0, 1174.66, 1760.0]; // D5, A5, D6, A6 crystal chord
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16 / (1 + idx * 0.2), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 1.15);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 1.2);
    });
  }

  /** Glass splinter / fracture crack on HLT or composition failure */
  public playShatter(): void {
    this.unlock();
    const ctx = audioManager.context;
    const dest = audioManager.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;

    // 1. Short high-passed noise crack
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1900, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.26, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(dest);
    noise.start(now);

    // 2. Dissonant high glass shard tinkles
    const shards = [2450, 3120, 1890, 3780];
    shards.forEach((freq, idx) => {
      const t = now + idx * 0.028;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.14);

      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  /** Victory prismatic fanfare */
  public playVictory(): void {
    this.unlock();
    const ctx = audioManager.context;
    const dest = audioManager.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((freq, idx) => {
      const t = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.6);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 1.65);
    });
  }
}

export const labAudio = new LabAudio();
