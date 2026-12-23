import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'ui_click'
  | 'buoy_place'
  | 'fuse_sizzle'
  | 'flare_launch'
  | 'firework_burst'
  | 'water_splash'
  | 'streak_chime'
  | 'wrong_buzz'
  | 'reload_click';

const AUDIO_TRACKS: Record<string, string> = {
  harbor_bgm: 'assets/audio/harbor_bgm.mp3',
  ui_click: 'assets/audio/ui_click.wav',
  buoy_place: 'assets/audio/buoy_place.wav',
  fuse_sizzle: 'assets/audio/fuse_sizzle.wav',
  flare_launch: 'assets/audio/flare_launch.wav',
  firework_burst: 'assets/audio/firework_burst.wav',
  water_splash: 'assets/audio/water_splash.wav',
  streak_chime: 'assets/audio/streak_chime.wav',
  wrong_buzz: 'assets/audio/wrong_buzz.wav',
  reload_click: 'assets/audio/reload_click.wav',
};

export class HarborAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'parabolic_flare_mute',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(AUDIO_TRACKS);
    } catch {
      // Non-fatal if audio decode fails in headless environments
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('harbor_bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.75,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
