import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_architect.mp3',
  click: 'assets/audio/click.wav',
  toggle: 'assets/audio/toggle.wav',
  tick: 'assets/audio/tick.wav',
  light_on: 'assets/audio/light_on.wav',
  success: 'assets/audio/success.wav',
  gap_draft: 'assets/audio/gap_draft.wav',
  penalty: 'assets/audio/penalty.wav',
  victory: 'assets/audio/victory.wav',
};

export class SoundController {
  private manager: AudioManager;
  private loading = false;
  private ready = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'radial_canopy_drafter_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async unlockAndStartBgm(): Promise<void> {
    try {
      await this.manager.unlock();
      if (!this.ready && !this.loading) {
        this.loading = true;
        await this.manager.load(TRACKS);
        this.ready = true;
        this.loading = false;
      }
      if (this.ready && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      this.loading = false;
    }
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  private safePlay(key: keyof typeof TRACKS, opts?: { volume?: number; jitter?: number; minGapMs?: number }): void {
    if (!this.ready) return;
    this.manager.playSfx(key, opts);
  }

  playClick(): void {
    this.safePlay('click', { volume: 0.55, jitter: 0.04 });
  }

  playToggle(): void {
    this.safePlay('toggle', { volume: 0.65 });
  }

  playTick(): void {
    this.safePlay('tick', { volume: 0.32, jitter: 0.06, minGapMs: 45 });
  }

  playLightOn(): void {
    this.safePlay('light_on', { volume: 0.5, jitter: 0.05, minGapMs: 65 });
  }

  playSuccess(): void {
    this.safePlay('success', { volume: 0.78 });
  }

  playGapDraft(): void {
    this.safePlay('gap_draft', { volume: 0.8 });
  }

  playPenalty(): void {
    this.safePlay('penalty', { volume: 0.72 });
  }

  playVictory(): void {
    this.safePlay('victory', { volume: 0.85 });
  }
}
