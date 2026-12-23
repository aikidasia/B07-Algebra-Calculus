import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'snap'
  | 'triangulate'
  | 'lock360'
  | 'warn_crack'
  | 'warn_overlap'
  | 'gold_fanfare'
  | 'rotate'
  | 'click';

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'tilewright_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/palace_theme.mp3',
      snap: 'assets/audio/snap.wav',
      triangulate: 'assets/audio/triangulate.wav',
      lock360: 'assets/audio/lock360.wav',
      warn_crack: 'assets/audio/warn_crack.wav',
      warn_overlap: 'assets/audio/warn_overlap.wav',
      gold_fanfare: 'assets/audio/gold_fanfare.wav',
      rotate: 'assets/audio/rotate.wav',
      click: 'assets/audio/click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(sfx: SfxName, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(sfx, {
      volume: opts?.volume ?? 0.85,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.03,
    });
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
