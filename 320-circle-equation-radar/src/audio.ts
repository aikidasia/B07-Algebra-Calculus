import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'ping'
  | 'lock'
  | 'deploy'
  | 'error'
  | 'inflate'
  | 'overload'
  | 'click'
  | 'wave';

class RadarAudio {
  private manager: AudioManager;
  private loaded = false;
  private unlocked = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'circle_radar_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_radar.mp3',
      ping: 'assets/audio/sfx_ping.wav',
      lock: 'assets/audio/sfx_lock.wav',
      deploy: 'assets/audio/sfx_deploy.wav',
      error: 'assets/audio/sfx_error.wav',
      inflate: 'assets/audio/sfx_inflate.wav',
      overload: 'assets/audio/sfx_overload.wav',
      click: 'assets/audio/sfx_click.wav',
      wave: 'assets/audio/sfx_wave.wav',
    });
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      void this.manager.unlock();
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.unlocked) return;
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const radarAudio = new RadarAudio();
