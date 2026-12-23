import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_maglev.mp3',
  slider_tick: 'assets/audio/sfx_slider_tick.wav',
  tangent_lock: 'assets/audio/sfx_tangent_lock.wav',
  module_click: 'assets/audio/sfx_module_click.wav',
  module_correct: 'assets/audio/sfx_module_correct.wav',
  module_wrong: 'assets/audio/sfx_module_wrong.wav',
  maglev_launch: 'assets/audio/sfx_maglev_launch.wav',
  shield_deploy: 'assets/audio/sfx_shield_deploy.wav',
  shield_absorb: 'assets/audio/sfx_shield_absorb.wav',
  storm_zap: 'assets/audio/sfx_storm_zap.wav',
  stage_clear: 'assets/audio/sfx_stage_clear.wav',
};

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'secant_tangent_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Non-fatal in headless environments without audio codecs
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSliderTick(closeness01: number): void {
    const rate = 0.8 + Math.max(0, Math.min(1, closeness01)) * 0.75;
    this.audio.playSfx('slider_tick', { volume: 0.35, rate, minGapMs: 65 });
  }

  public playTangentLock(): void {
    this.audio.playSfx('tangent_lock', { volume: 0.85 });
  }

  public playClick(): void {
    this.audio.playSfx('module_click', { volume: 0.55 });
  }

  public playCorrect(): void {
    this.audio.playSfx('module_correct', { volume: 0.8 });
  }

  public playWrong(): void {
    this.audio.playSfx('module_wrong', { volume: 0.7 });
  }

  public playLaunch(): void {
    this.audio.playSfx('maglev_launch', { volume: 0.8 });
  }

  public playShieldDeploy(): void {
    this.audio.playSfx('shield_deploy', { volume: 0.75 });
  }

  public playShieldAbsorb(): void {
    this.audio.playSfx('shield_absorb', { volume: 0.85 });
  }

  public playStormZap(): void {
    this.audio.playSfx('storm_zap', { volume: 0.8 });
  }

  public playStageClear(): void {
    this.audio.playSfx('stage_clear', { volume: 0.85 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
