import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class StudioAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private sirenTimer: number | null = null;
  private sirenActive = false;

  constructor(initialMuted = false) {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muted: initialMuted,
      muteStorageKey: 'decibel_log_console_muted',
      defaultSfxMinGapMs: 25,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.mgr.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      try {
        await this.mgr.load({ studio_bgm: 'assets/audio/studio_bgm.mp3' });
      } catch {
        // Fallback silently if audio decode fails in headless environments
      }
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('studio_bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    const muted = this.mgr.toggleMute();
    if (muted) {
      this.stopSpikeSiren();
    }
    return muted;
  }

  public setMuted(muted: boolean): void {
    this.mgr.setMuted(muted);
    if (muted) {
      this.stopSpikeSiren();
    }
  }

  public playFaderClick(normalizedPos = 0.5): void {
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 260 + normalizedPos * 340;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.028);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playSwitchToggle(active: boolean): void {
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(active ? 520 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 760 : 210, now + 0.045);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playKeyPress(): void {
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.04);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playDiscardSnap(): void {
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playCalibrateSuccess(streak = 1): void {
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const semitoneBoost = Math.min(streak - 1, 7) * 0.5;
    const mult = Math.pow(2, semitoneBoost / 12);
    const notes = [440 * mult, 554.37 * mult, 659.25 * mult, 880 * mult];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      const start = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  public startSpikeSiren(): void {
    if (this.sirenActive) return;
    this.sirenActive = true;
    const pulse = () => {
      if (!this.sirenActive) return;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (ctx && out && !this.mgr.isMuted()) {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(780, now + 0.22);
        osc.frequency.linearRampToValueAtTime(480, now + 0.45);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.5);
      }
    };
    pulse();
    this.sirenTimer = window.setInterval(pulse, 720);
  }

  public stopSpikeSiren(): void {
    this.sirenActive = false;
    if (this.sirenTimer !== null) {
      window.clearInterval(this.sirenTimer);
      this.sirenTimer = null;
    }
  }

  public playSpikeCleared(): void {
    this.stopSpikeSiren();
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || this.mgr.isMuted()) return;

    const now = ctx.currentTime;
    const freqs = [587.33, 440, 659.25];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public dispose(): void {
    this.stopSpikeSiren();
    this.mgr.dispose();
  }
}
