import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GardenAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'polar_rose_garden_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_garden.mp3',
      click: 'assets/audio/sfx_ui_click.wav',
      bloom: 'assets/audio/sfx_bloom.wav',
      spray: 'assets/audio/sfx_spray.wav',
      stone: 'assets/audio/sfx_stone_splash.wav',
      wind: 'assets/audio/sfx_wind.wav',
      calibrate: 'assets/audio/sfx_calibrate.wav',
      win: 'assets/audio/sfx_win.wav',
      star: 'assets/audio/sfx_star.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 700 });
    }
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.45, rate: 1.0, jitter: 0.04, minGapMs: 40 });
  }

  playBloom(pitchScale = 1.0): void {
    this.audio.playSfx('bloom', {
      volume: 0.55,
      rate: Math.max(0.75, Math.min(1.5, pitchScale)),
      jitter: 0.03,
      minGapMs: 45,
    });
  }

  playSpray(): void {
    this.audio.playSfx('spray', { volume: 0.3, rate: 1.0, jitter: 0.08, minGapMs: 140 });
  }

  playStoneSplash(): void {
    this.audio.playSfx('stone', { volume: 0.55, rate: 0.96, jitter: 0.06, minGapMs: 110 });
  }

  playWind(): void {
    this.audio.playSfx('wind', { volume: 0.38, rate: 1.0, jitter: 0.05, minGapMs: 900 });
  }

  playCalibrate(): void {
    this.audio.playSfx('calibrate', { volume: 0.65, rate: 1.0, minGapMs: 120 });
  }

  playWin(): void {
    this.audio.playSfx('win', { volume: 0.72, rate: 1.0, minGapMs: 300 });
  }

  playStar(index: number): void {
    const rates = [0.95, 1.12, 1.32];
    this.audio.playSfx('star', { volume: 0.62, rate: rates[index] ?? 1.0, minGapMs: 80 });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
