import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_mission_control.mp3',
  click: 'assets/audio/sfx_click.wav',
  toggle: 'assets/audio/sfx_model_toggle.wav',
  validate: 'assets/audio/sfx_validate.wav',
  rejectGood: 'assets/audio/sfx_reject_good.wav',
  mismatch: 'assets/audio/sfx_mismatch.wav',
  alienChirp: 'assets/audio/sfx_alien_chirp.wav',
  alienMunch: 'assets/audio/sfx_alien_munch.wav',
  missionComplete: 'assets/audio/sfx_mission_complete.wav',
};

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'tci_audio_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async unlockAndStartBgm(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded && !this.loadingPromise) {
      this.loadingPromise = this.manager
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
          }
        })
        .catch(() => {
          this.loaded = true;
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
    if (this.loadingPromise) {
      await this.loadingPromise;
    }
  }

  playClick(): void {
    if (!this.loaded) return;
    this.manager.playSfx('click', { volume: 0.55, jitter: 0.04 });
  }

  playToggle(): void {
    if (!this.loaded) return;
    this.manager.playSfx('toggle', { volume: 0.62, jitter: 0.05 });
  }

  playValidate(): void {
    if (!this.loaded) return;
    this.manager.playSfx('validate', { volume: 0.78 });
  }

  playRejectGood(): void {
    if (!this.loaded) return;
    this.manager.playSfx('rejectGood', { volume: 0.7 });
  }

  playMismatch(): void {
    if (!this.loaded) return;
    this.manager.playSfx('mismatch', { volume: 0.72 });
  }

  playAlienChirp(): void {
    if (!this.loaded) return;
    this.manager.playSfx('alienChirp', { volume: 0.78, jitter: 0.06 });
  }

  playAlienMunch(): void {
    if (!this.loaded) return;
    this.manager.playSfx('alienMunch', { volume: 0.8 });
  }

  playMissionComplete(): void {
    if (!this.loaded) return;
    this.manager.playSfx('missionComplete', { volume: 0.8 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
