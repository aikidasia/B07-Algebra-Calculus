import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class TwilightAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastTickTime = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'twilight_radian_wheel_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async initAndLoad(): Promise<void> {
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/twilight_boardwalk_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  private getSfxDest(): { ctx: AudioContext; dest: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const dest = this.manager.sfxGain;
    if (!ctx || !dest || ctx.state !== 'running') return null;
    return { ctx, dest };
  }

  /** Subtle brass-ratchet tick when passing a unit-circle stop */
  public playWheelTick(): void {
    const out = this.getSfxDest();
    if (!out) return;
    const now = out.ctx.currentTime;
    if (now - this.lastTickTime < 0.055) return;
    this.lastTickTime = now;

    const osc = out.ctx.createOscillator();
    const gain = out.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.032);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc.connect(gain);
    gain.connect(out.dest);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Warm crystal chime when the cabin aligns with the target angle */
  public playAngleLock(): void {
    const out = this.getSfxDest();
    if (!out) return;
    const now = out.ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5 luminous fifth
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = out.ctx.createOscillator();
      const gain = out.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      osc.connect(gain);
      gain.connect(out.dest);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /** Crisp coordinate/quadrant chip snap */
  public playChipSnap(): void {
    const out = this.getSfxDest();
    if (!out) return;
    const now = out.ctx.currentTime;
    const osc = out.ctx.createOscillator();
    const gain = out.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(out.dest);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Sparkling docking fanfare scaled to 1, 2, or 3 star reward drops */
  public playDockFanfare(rewardCount: 1 | 2 | 3): void {
    const out = this.getSfxDest();
    if (!out) return;
    const now = out.ctx.currentTime;
    const chords: Record<1 | 2 | 3, number[]> = {
      1: [523.25, 659.25, 783.99],
      2: [523.25, 659.25, 783.99, 1046.5],
      3: [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51],
    };
    const notes = chords[rewardCount];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.06;
      const osc = out.ctx.createOscillator();
      const gain = out.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

      osc.connect(gain);
      gain.connect(out.dest);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /** Gentle descending twilight breeze whoosh on miss/reset */
  public playGentleReset(): void {
    const out = this.getSfxDest();
    if (!out) return;
    const now = out.ctx.currentTime;
    const osc = out.ctx.createOscillator();
    const gain = out.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.34);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(gain);
    gain.connect(out.dest);
    osc.start(now);
    osc.stop(now + 0.4);
  }
}
