import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'inject'
  | 'match'
  | 'trap'
  | 'mismatch'
  | 'boost'
  | 'unlock'
  | 'surge'
  | 'perk';

class VaultAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'backsolve_vault_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_vault.mp3',
      click: 'assets/audio/sfx_click.wav',
      inject: 'assets/audio/sfx_inject.wav',
      match: 'assets/audio/sfx_match.wav',
      trap: 'assets/audio/sfx_trap.wav',
      mismatch: 'assets/audio/sfx_mismatch.wav',
      boost: 'assets/audio/sfx_boost.wav',
      unlock: 'assets/audio/sfx_unlock.wav',
      surge: 'assets/audio/sfx_surge.wav',
      perk: 'assets/audio/sfx_perk.wav',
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
    const next = this.manager.toggleMute();
    if (!next && this.bgmStarted) {
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 250 });
    }
    return next;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const vaultAudio = new VaultAudio();
