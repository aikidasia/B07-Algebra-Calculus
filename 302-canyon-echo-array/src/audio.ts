import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SonarAudio {
  private manager: AudioManager;
  private loadingStarted = false;
  private tracksReady = false;
  private bgmStarted = false;

  // Resonant tuning-fork hum nodes (attached to manager.context -> manager.sfxGain)
  private humOsc1: OscillatorNode | null = null;
  private humOsc2: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private humSilenceTimer: number | null = null;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'canyon_echo_array_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async initAndUnlock(): Promise<void> {
    await this.manager.unlock();
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      await this.manager.load({
        bgm: 'assets/audio/canyon_radar_bgm.mp3',
        pulse_fire: 'assets/audio/pulse_fire.wav',
        ping_match: 'assets/audio/ping_match.wav',
        no_solution_lock: 'assets/audio/no_solution_lock.wav',
        miss_reposition: 'assets/audio/miss_reposition.wav',
        level_up: 'assets/audio/level_up.wav',
        ui_tick: 'assets/audio/ui_tick.wav',
      });
      this.tracksReady = true;
    }
    if (this.tracksReady && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
    this.ensureTuningForkNodes();
  }

  private ensureTuningForkNodes(): void {
    const ctx = this.manager.context;
    const sfxGain = this.manager.sfxGain;
    if (!ctx || !sfxGain || this.humOsc1) return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.connect(sfxGain);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(220, ctx.currentTime);
    osc1.connect(gain);

    // Subtle harmonic overtone (perfect fifth / octave shimmer)
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.24, ctx.currentTime);
    osc2Gain.connect(gain);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(440, ctx.currentTime);
    osc2.connect(osc2Gain);

    osc1.start();
    osc2.start();

    this.humOsc1 = osc1;
    this.humOsc2 = osc2;
    this.humGain = gain;
  }

  /**
   * Resonant tuning-fork hum that rises in pitch as player values get closer to target.
   * proximity: 0 (far) -> 1 (exact lock).
   */
  triggerTuningFork(proximity: number, isImpossible = false): void {
    if (this.manager.isMuted()) return;
    const ctx = this.manager.context;
    if (!ctx) return;
    if (!this.humOsc1) this.ensureTuningForkNodes();
    if (!this.humOsc1 || !this.humOsc2 || !this.humGain) return;

    const now = ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, proximity));
    // Smooth musical curve from A3 (220Hz) up to E5 (659.25Hz) on exact lock
    const baseFreq = isImpossible
      ? 165 // low dissonant sub-hum for negative-distance territory
      : 220 + Math.pow(clamped, 1.35) * 439.25;
    const harmonic = isImpossible ? baseFreq * 1.414 : baseFreq * (clamped > 0.96 ? 1.5 : 2.0);
    const targetVol = isImpossible ? 0.06 : 0.055 + clamped * 0.095;

    this.humOsc1.frequency.setTargetAtTime(baseFreq, now, 0.035);
    this.humOsc2.frequency.setTargetAtTime(harmonic, now, 0.035);
    this.humGain.gain.cancelScheduledValues(now);
    this.humGain.gain.setTargetAtTime(targetVol, now, 0.025);

    if (this.humSilenceTimer !== null) {
      window.clearTimeout(this.humSilenceTimer);
    }
    this.humSilenceTimer = window.setTimeout(() => {
      const c = this.manager.context;
      if (c && this.humGain) {
        this.humGain.gain.setTargetAtTime(0.0001, c.currentTime, 0.14);
      }
      this.humSilenceTimer = null;
    }, 420);
  }

  playTick(): void {
    if (!this.tracksReady) return;
    this.manager.playSfx('ui_tick', { volume: 0.45, jitter: 0.04, minGapMs: 45 });
  }

  playFire(): void {
    if (!this.tracksReady) return;
    this.manager.playSfx('pulse_fire', { volume: 0.8 });
  }

  playMatch(streak: number): void {
    if (!this.tracksReady) return;
    const rate = Math.min(1.28, 1 + Math.max(0, streak - 1) * 0.045);
    this.manager.playSfx('ping_match', { volume: 0.85, rate });
  }

  playNoSolution(): void {
    if (!this.tracksReady) return;
    this.manager.playSfx('no_solution_lock', { volume: 0.82 });
  }

  playMiss(): void {
    if (!this.tracksReady) return;
    this.manager.playSfx('miss_reposition', { volume: 0.72 });
  }

  playLevelUp(): void {
    if (!this.tracksReady) return;
    this.manager.playSfx('level_up', { volume: 0.85 });
  }

  toggleMute(): boolean {
    const next = this.manager.toggleMute();
    if (next && this.humGain && this.manager.context) {
      this.humGain.gain.setTargetAtTime(0.0001, this.manager.context.currentTime, 0.02);
    }
    return next;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    if (this.humSilenceTimer !== null) {
      window.clearTimeout(this.humSilenceTimer);
      this.humSilenceTimer = null;
    }
    try {
      this.humOsc1?.stop();
      this.humOsc2?.stop();
    } catch {
      // ignore if already stopped
    }
    this.manager.dispose();
  }
}
