import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'vertex_valley_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/alpine_bgm.mp3',
      dial: 'assets/audio/dial_click.wav',
      launch: 'assets/audio/launch_twang.wav',
      whoosh: 'assets/audio/crate_whoosh.wav',
      crash: 'assets/audio/rock_crash.wav',
      celebrate: 'assets/audio/camp_celebrate.wav',
      ui: 'assets/audio/ui_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  playDial(): void {
    this.manager.playSfx('dial', { volume: 0.55, jitter: 0.08, minGapMs: 35 });
  }

  playLaunch(): void {
    this.manager.playSfx('launch', { volume: 0.85, jitter: 0.04 });
    setTimeout(() => {
      this.manager.playSfx('whoosh', { volume: 0.55, jitter: 0.06 });
    }, 110);
  }

  playCrash(): void {
    this.manager.playSfx('crash', { volume: 0.85, jitter: 0.05 });
  }

  playCelebrate(): void {
    this.manager.playSfx('celebrate', { volume: 0.9 });
  }

  playUi(): void {
    this.manager.playSfx('ui', { volume: 0.6 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
