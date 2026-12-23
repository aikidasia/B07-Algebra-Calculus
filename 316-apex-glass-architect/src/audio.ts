import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/bgm_architect.mp3',
  tap: 'assets/audio/sfx_tap.wav',
  cut: 'assets/audio/sfx_cut.wav',
  exact: 'assets/audio/sfx_exact.wav',
  drift: 'assets/audio/sfx_drift.wav',
  tier: 'assets/audio/sfx_tier.wav',
  unlock: 'assets/audio/sfx_unlock.wav',
  collapse: 'assets/audio/sfx_collapse.wav',
};

export class AudioController {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'apex_glass_architect_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async unlockAndStartBgm(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playTap(): void {
    this.mgr.playSfx('tap', { volume: 0.45, jitter: 0.04 });
  }

  playCut(): void {
    this.mgr.playSfx('cut', { volume: 0.65, jitter: 0.03 });
  }

  playExact(streak: number): void {
    const rate = Math.min(1.22, 0.96 + streak * 0.03);
    this.mgr.playSfx('exact', { volume: 0.78, rate });
  }

  playDrift(): void {
    this.mgr.playSfx('drift', { volume: 0.8 });
  }

  playTier(): void {
    this.mgr.playSfx('tier', { volume: 0.85 });
  }

  playUnlock(): void {
    this.mgr.playSfx('unlock', { volume: 0.85 });
  }

  playCollapse(): void {
    this.mgr.playSfx('collapse', { volume: 0.88 });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
