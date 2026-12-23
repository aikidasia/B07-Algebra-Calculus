import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class RadarAudio {
  private audio: AudioManager;
  private bgmStarted = false;
  private bgmLoaded = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'bvr_muted',
      defaultSfxMinGapMs: 40,
    });
    void this.preload();
  }

  private async preload(): Promise<void> {
    try {
      const res = await this.audio.load({ bgm: 'assets/audio/radar_bgm.mp3' });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    } else if (!this.bgmStarted) {
      // Retry shortly if BGM finishes loading just after first gesture
      window.setTimeout(() => {
        if (!this.bgmStarted && this.bgmLoaded) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
        }
      }, 600);
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  private withCtx(fn: (ctx: AudioContext, dest: GainNode, now: number) => void): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    fn(ctx, dest, ctx.currentTime);
  }

  playClick(): void {
    this.withCtx((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain).connect(dest);
      osc.start(now);
      osc.stop(now + 0.055);
    });
  }

  playRadarPing(): void {
    this.withCtx((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1320, now);
      osc.frequency.exponentialRampToValueAtTime(1280, now + 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);
      osc.connect(gain).connect(dest);
      osc.start(now);
      osc.stop(now + 0.34);
    });
  }

  playLockIn(): void {
    this.withCtx((ctx, dest, now) => {
      [660, 880].forEach((freq, idx) => {
        const t = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(gain).connect(dest);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    });
  }

  playDispatchWhoosh(): void {
    this.withCtx((ctx, dest, now) => {
      // Filtered noise whoosh + turbine rise
      const bufferSize = Math.floor(ctx.sampleRate * 0.42);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1650, now + 0.22);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.42);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      noise.connect(filter).connect(gain).connect(dest);
      noise.start(now);
      noise.stop(now + 0.43);

      // Turbine pitch accent
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.35);
      og.gain.setValueAtTime(0.05, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(og).connect(dest);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }

  playRelayChime(): void {
    this.withCtx((ctx, dest, now) => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain).connect(dest);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    });
  }

  playFuelWarn(): void {
    this.withCtx((ctx, dest, now) => {
      [0, 0.16].forEach((offset) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(310, t);
        osc.frequency.setValueAtTime(240, t + 0.06);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        osc.connect(gain).connect(dest);
        osc.start(t);
        osc.stop(t + 0.14);
      });
    });
  }
}
