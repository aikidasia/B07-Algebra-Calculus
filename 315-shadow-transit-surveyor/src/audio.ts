import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'lock'
  | 'stamp'
  | 'crack'
  | 'quake'
  | 'boing'
  | 'recalibrate'
  | 'chime';

class SurveyAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'shadow_transit_surveyor_mute',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_expedition.mp3',
      click: 'assets/audio/sfx_click.wav',
      lock: 'assets/audio/sfx_lock.wav',
      stamp: 'assets/audio/sfx_stamp.wav',
      crack: 'assets/audio/sfx_crack.wav',
      quake: 'assets/audio/sfx_quake.wav',
      boing: 'assets/audio/sfx_boing.wav',
      recalibrate: 'assets/audio/sfx_recalibrate.wav',
      chime: 'assets/audio/sfx_chime.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.manager.unlock();
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const surveyAudio = new SurveyAudio();
