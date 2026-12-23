import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'toggle'
  | 'snap'
  | 'launch'
  | 'bounce'
  | 'checkpoint'
  | 'rewind'
  | 'approved';

class SoundController {
  private mgr: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'neon_poly_coaster_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.loaded && !this.loadingPromise) {
      this.loadingPromise = this.mgr
        .load({
          bgm: 'assets/audio/bgm_blueprint.mp3',
          click: 'assets/audio/sfx_click.wav',
          toggle: 'assets/audio/sfx_toggle.wav',
          snap: 'assets/audio/sfx_snap.wav',
          launch: 'assets/audio/sfx_launch.wav',
          bounce: 'assets/audio/sfx_bounce.wav',
          checkpoint: 'assets/audio/sfx_checkpoint.wav',
          rewind: 'assets/audio/sfx_rewind.wav',
          approved: 'assets/audio/sfx_approved.wav',
        })
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.mgr.playBgm('bgm', { loop: true, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Audio load failure should never block gameplay
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 400 });
    }
  }

  public play(key: SfxKey, opts?: { rate?: number; volume?: number }): void {
    this.mgr.unlock();
    if (!this.loaded) {
      this.unlockAndStartBgm();
      return;
    }
    this.mgr.playSfx(key, {
      rate: opts?.rate ?? 1,
      volume: opts?.volume ?? 1,
      jitter: key === 'snap' || key === 'click' ? 0.05 : 0,
    });
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    const muted = this.mgr.toggleMute();
    if (!muted && this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 300 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const sound = new SoundController();
