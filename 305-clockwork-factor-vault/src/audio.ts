import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { vaultBus } from './events';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_clockwork.mp3',
  tumbler_click: 'assets/audio/tumbler_click.wav',
  sign_toggle: 'assets/audio/sign_toggle.wav',
  gcf_lever: 'assets/audio/gcf_lever.wav',
  gear_jam: 'assets/audio/gear_jam.wav',
  bolt_retract: 'assets/audio/bolt_retract.wav',
  steam_unlock: 'assets/audio/steam_unlock.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class VaultAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private readonly onSfxBound: (
    key: string,
    opts?: { rate?: number; jitter?: number; volume?: number }
  ) => void;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'clockwork_factor_vault_muted',
      defaultSfxMinGapMs: 30,
    });

    this.onSfxBound = (key, opts) => {
      this.playSfx(key, opts);
    };
    vaultBus.on('audio:sfx', this.onSfxBound);
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(TRACKS);
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(
    key: string,
    opts?: { rate?: number; jitter?: number; volume?: number }
  ): void {
    this.manager.unlock();
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.85,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    vaultBus.off('audio:sfx', this.onSfxBound);
    this.manager.dispose();
  }
}
