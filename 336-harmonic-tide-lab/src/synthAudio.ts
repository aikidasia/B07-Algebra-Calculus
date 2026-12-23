import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { WaveParams } from './types';

const BGM_KEY = 'coastal_bgm';
const BGM_URL = 'assets/audio/coastal_synth_bgm.mp3';

export class LabAudioEngine {
  private audio: AudioManager;
  private initialized = false;
  private bgmLoaded = false;
  private toneEnabled = true;

  // Continuous analog synth voice nodes (live wave + interference beat voice)
  private toneBus: GainNode | null = null;
  private playerOsc: OscillatorNode | null = null;
  private playerGain: GainNode | null = null;
  private beatOsc: OscillatorNode | null = null;
  private beatGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private lastClickTime = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'harmonic_tide_lab_mute_v1',
      defaultSfxMinGapMs: 25,
    });
  }

  async preload(): Promise<void> {
    try {
      const res = await this.audio.load({ [BGM_KEY]: BGM_URL });
      this.bgmLoaded = res.loaded.includes(BGM_KEY);
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStart(): void {
    this.audio.unlock();
    if (!this.initialized && this.audio.context && this.audio.sfxGain) {
      this.setupSynthVoice();
      this.initialized = true;
    }
    if (this.bgmLoaded) {
      this.audio.playBgm(BGM_KEY, { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  private setupSynthVoice(): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain) return;

    this.toneBus = ctx.createGain();
    this.toneBus.gain.value = 0;

    this.filterNode = ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.value = 720;
    this.filterNode.Q.value = 1.6;

    this.playerOsc = ctx.createOscillator();
    this.playerOsc.type = 'sine';
    this.playerOsc.frequency.value = 220;

    this.playerGain = ctx.createGain();
    this.playerGain.gain.value = 0.08;

    this.beatOsc = ctx.createOscillator();
    this.beatOsc.type = 'triangle';
    this.beatOsc.frequency.value = 228;

    this.beatGain = ctx.createGain();
    this.beatGain.gain.value = 0.03;

    this.playerOsc.connect(this.playerGain);
    this.beatOsc.connect(this.beatGain);
    this.playerGain.connect(this.filterNode);
    this.beatGain.connect(this.filterNode);
    this.filterNode.connect(this.toneBus);
    this.toneBus.connect(sfxGain);

    this.playerOsc.start();
    this.beatOsc.start();
  }

  updateLiveTone(
    playing: boolean,
    player: WaveParams,
    target: WaveParams,
    match: number,
    stormIntensity: number
  ): void {
    const ctx = this.audio.context;
    if (!ctx || !this.toneBus || !this.playerOsc || !this.beatOsc || !this.playerGain || !this.beatGain || !this.filterNode) {
      return;
    }
    const now = ctx.currentTime;
    const active = playing && this.toneEnabled && !this.audio.isMuted();

    if (!active) {
      this.toneBus.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    // Map B (0.5..3.0) to a pleasant musical range ~140Hz..360Hz
    const playerFreq = 110 + player.B * 88 + player.D * 8;
    const targetFreq = 110 + target.B * 88 + target.D * 8;
    const mismatch = Math.max(0, 1 - match);

    // When mismatched, beatOsc creates acoustic interference beating; when locked, it locks to an octave/fifth harmonic
    const beatFreq =
      match > 0.94
        ? targetFreq * 1.5 // warm fifth resonance on phase lock
        : playerFreq + (targetFreq - playerFreq) * 0.45 + mismatch * 19;

    const ampGain = 0.035 + (player.A / 3.5) * 0.055;
    const beatLevel = match > 0.94 ? 0.032 : 0.012 + mismatch * 0.035;
    const cutoff = 420 + match * 900 + stormIntensity * 450;

    this.playerOsc.frequency.setTargetAtTime(playerFreq, now, 0.05);
    this.beatOsc.frequency.setTargetAtTime(beatFreq, now, 0.05);
    this.playerGain.gain.setTargetAtTime(ampGain, now, 0.06);
    this.beatGain.gain.setTargetAtTime(beatLevel, now, 0.06);
    this.filterNode.frequency.setTargetAtTime(cutoff, now, 0.08);
    this.toneBus.gain.setTargetAtTime(0.65, now, 0.1);
  }

  playDialClick(pitchBias = 0): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    if (now - this.lastClickTime < 0.028) return;
    this.lastClickTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 920 + pitchBias * 260;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.022);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playPhaseLockChime(): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    const notes = [329.63, 440, 554.37, 659.25]; // E4, A4, C#5, E5
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.72);

      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  }

  playStormAlert(): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    // Two analog sonar pulses + low swell
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.28;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.exponentialRampToValueAtTime(125, t + 0.22);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.25);
    }
  }

  playBreakerTrip(): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.45);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playButtonClick(): void {
    this.playDialClick(0.6);
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isToneEnabled(): boolean {
    return this.toneEnabled;
  }

  toggleTone(): boolean {
    this.toneEnabled = !this.toneEnabled;
    return this.toneEnabled;
  }

  dispose(): void {
    try {
      this.playerOsc?.stop();
      this.beatOsc?.stop();
    } catch {
      // ignore if not started
    }
    this.audio.dispose();
  }
}
