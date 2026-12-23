import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'place' | 'split' | 'shatter' | 'complete' | 'click';

class CourtyardAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'courtyard_square_mason_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_mediterranean.mp3',
      place: 'assets/audio/stone_place.wav',
      split: 'assets/audio/stone_split.wav',
      shatter: 'assets/audio/stone_shatter.wav',
      complete: 'assets/audio/level_complete.wav',
      click: 'assets/audio/ui_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const audio = new CourtyardAudio();
