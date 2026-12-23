import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_FILES: Record<string, string> = {
  bgm: 'assets/audio/planetarium_bgm.mp3',
  click: 'assets/audio/astrolabe_click.wav',
  pickup: 'assets/audio/pin_pickup.wav',
  place: 'assets/audio/pin_place.wav',
  lock: 'assets/audio/curve_lock.wav',
  launch: 'assets/audio/probe_launch.wav',
  moon: 'assets/audio/moon_intercept.wav',
  asteroid: 'assets/audio/asteroid_hit.wav',
  constellation: 'assets/audio/constellation_flash.wav',
  miss: 'assets/audio/probe_miss.wav',
};

export class PlanetariumAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'conic_planetarium_mute',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(SFX_FILES);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  play(key: keyof typeof SFX_FILES, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (key === 'bgm') return;
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
