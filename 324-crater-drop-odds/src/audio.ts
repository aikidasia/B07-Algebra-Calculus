import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'crater_drop_odds_muted',
      defaultSfxMinGapMs: 28,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/mars_ambient_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      launch: 'assets/audio/sfx_launch.wav',
      hit: 'assets/audio/sfx_drop_hit.wav',
      miss: 'assets/audio/sfx_drop_miss.wav',
      success: 'assets/audio/sfx_success.wav',
      fail: 'assets/audio/sfx_fail.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    });
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.04, minGapMs: 35 });
  }

  playLaunch(): void {
    this.mgr.playSfx('launch', { volume: 0.75, minGapMs: 120 });
  }

  playDropHit(): void {
    this.mgr.playSfx('hit', {
      volume: 0.24,
      rate: 0.96,
      jitter: 0.12,
      minGapMs: 52,
    });
  }

  playDropMiss(): void {
    this.mgr.playSfx('miss', {
      volume: 0.16,
      rate: 0.95,
      jitter: 0.1,
      minGapMs: 65,
    });
  }

  playSuccess(): void {
    this.mgr.playSfx('success', { volume: 0.85, minGapMs: 200 });
  }

  playFail(): void {
    this.mgr.playSfx('fail', { volume: 0.7, minGapMs: 200 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const gameAudio = new GameAudio();
