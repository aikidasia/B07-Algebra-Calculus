import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class BeaconAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'soh_cah_toa_beacon_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/maritime_dusk_bgm.mp3',
      click: 'assets/audio/click.wav',
      snap: 'assets/audio/snap.wav',
      wrong: 'assets/audio/wrong.wav',
      flare_launch: 'assets/audio/flare_launch.wav',
      rescue_chime: 'assets/audio/rescue_chime.wav',
      splash: 'assets/audio/splash.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.05 });
  }

  playSnap(): void {
    this.mgr.playSfx('snap', { volume: 0.72, jitter: 0.04 });
  }

  playWrong(): void {
    this.mgr.playSfx('wrong', { volume: 0.7 });
  }

  playFlareLaunch(): void {
    this.mgr.playSfx('flare_launch', { volume: 0.8 });
  }

  playRescueChime(): void {
    this.mgr.playSfx('rescue_chime', { volume: 0.85 });
  }

  playSplash(): void {
    this.mgr.playSfx('splash', { volume: 0.78 });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
