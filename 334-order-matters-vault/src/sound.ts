import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'click' | 'toggle' | 'gear' | 'tumbler' | 'lockdown' | 'victory';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'order-matters-vault-muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_vault.mp3',
      click: 'assets/audio/sfx_click.wav',
      toggle: 'assets/audio/sfx_toggle.wav',
      gear: 'assets/audio/sfx_gear.wav',
      tumbler: 'assets/audio/sfx_tumbler.wav',
      lockdown: 'assets/audio/sfx_lockdown.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { rate?: number; jitter?: number; volume?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
