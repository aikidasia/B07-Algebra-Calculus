import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'tag'
  | 'bell_pass'
  | 'reject_trap'
  | 'error'
  | 'hinge_whoosh'
  | 'shift_complete';

export class MetrologyAudio {
  private readonly manager = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: 'titanium_rib_verifier_mute',
    defaultSfxMinGapMs: 40,
  });

  private loaded = false;
  private bgmStarted = false;

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_metrology.mp3',
      click: 'assets/audio/sfx_click.wav',
      tag: 'assets/audio/sfx_tag.wav',
      bell_pass: 'assets/audio/sfx_bell_pass.wav',
      reject_trap: 'assets/audio/sfx_reject_trap.wav',
      error: 'assets/audio/sfx_error.wav',
      hinge_whoosh: 'assets/audio/sfx_hinge_whoosh.wav',
      shift_complete: 'assets/audio/sfx_shift_complete.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted && !this.manager.isMuted()) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 1.0,
      rate: opts?.rate ?? 1.0,
    });
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const next = this.manager.toggleMute();
    if (!next && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return next;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
