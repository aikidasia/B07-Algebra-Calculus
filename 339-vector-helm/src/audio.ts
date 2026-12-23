import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'tick'
  | 'launch'
  | 'buoy'
  | 'debris'
  | 'whirlpool'
  | 'dock_perfect'
  | 'dock_good'
  | 'fail';

class SoundController {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.68,
      muteStorageKey: 'vector_helm_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/nautical_bgm.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      launch: 'assets/audio/sfx_launch.wav',
      buoy: 'assets/audio/sfx_buoy.wav',
      debris: 'assets/audio/sfx_debris.wav',
      whirlpool: 'assets/audio/sfx_whirlpool.wav',
      dock_perfect: 'assets/audio/sfx_dock_perfect.wav',
      dock_good: 'assets/audio/sfx_dock_good.wav',
      fail: 'assets/audio/sfx_fail.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(sfx: SfxName, rate = 1.0): void {
    this.mgr.playSfx(sfx, {
      rate,
      jitter: sfx === 'tick' ? 0.04 : 0.02,
      minGapMs: sfx === 'tick' ? 40 : 120,
    });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const sound = new SoundController();
