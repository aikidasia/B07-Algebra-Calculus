import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class ObservatoryAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'celestial_chord_dial_muted',
      defaultSfxMinGapMs: 32,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load({
        bgm: 'assets/audio/observatory_bgm.mp3',
        tick: 'assets/audio/gear_tick.wav',
        snap: 'assets/audio/snap_back.wav',
        lock: 'assets/audio/ring_lock.wav',
        victory: 'assets/audio/victory_fanfare.wav',
        click: 'assets/audio/ui_click.wav',
      });
    } catch {
      // Non-fatal if audio decode fails in headless environments
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playGearTick(pitchNorm = 0.5): void {
    const rate = 0.9 + Math.max(0, Math.min(1, pitchNorm)) * 0.24;
    this.mgr.playSfx('tick', { volume: 0.42, rate, jitter: 0.03, minGapMs: 35 });
  }

  playSnapBack(): void {
    this.mgr.playSfx('snap', { volume: 0.78, rate: 1.0, minGapMs: 120 });
  }

  playRingLock(): void {
    this.mgr.playSfx('lock', { volume: 0.85, rate: 1.0, minGapMs: 120 });
  }

  playVictory(): void {
    this.mgr.playSfx('victory', { volume: 0.88, rate: 1.0, minGapMs: 200 });
  }

  playUiClick(): void {
    this.mgr.playSfx('click', { volume: 0.52, rate: 1.0, minGapMs: 40 });
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    const muted = this.mgr.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
