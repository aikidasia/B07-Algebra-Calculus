import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'snap'
  | 'chime'
  | 'wobble'
  | 'roll'
  | 'crumble'
  | 'clatter'
  | 'fanfare'
  | 'click';

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'arch_of_reason_muted',
      defaultSfxMinGapMs: 40
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/bgm_classical.mp3',
        snap: 'assets/audio/snap.wav',
        chime: 'assets/audio/chime.wav',
        wobble: 'assets/audio/wobble.wav',
        roll: 'assets/audio/roll.wav',
        crumble: 'assets/audio/crumble.wav',
        clatter: 'assets/audio/clatter.wav',
        fanfare: 'assets/audio/fanfare.wav',
        click: 'assets/audio/click.wav'
      });
    } catch {
      // Ignore load issues in restricted environments
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
