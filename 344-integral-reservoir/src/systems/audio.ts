import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'tick'
  | 'switch'
  | 'water_fill'
  | 'water_drain'
  | 'probe_lock'
  | 'ftc_unlock'
  | 'alarm'
  | 'complete';

export class SoundController {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'integral_reservoir_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_hydro.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      switch: 'assets/audio/sfx_switch.wav',
      water_fill: 'assets/audio/sfx_water_fill.wav',
      water_drain: 'assets/audio/sfx_water_drain.wav',
      probe_lock: 'assets/audio/sfx_probe_lock.wav',
      ftc_unlock: 'assets/audio/sfx_ftc_unlock.wav',
      alarm: 'assets/audio/sfx_alarm.wav',
      complete: 'assets/audio/sfx_complete.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, rate = 1.0, volume = 0.6): void {
    this.manager.playSfx(key, { rate, volume, jitter: 0.03 });
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
