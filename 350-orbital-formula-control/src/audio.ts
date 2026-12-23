import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class MissionAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      defaultSfxMinGapMs: 32,
      muteStorageKey: 'orbital_formula_muted',
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_mission_control.mp3',
      click: 'assets/audio/sfx_click.wav',
      tick: 'assets/audio/sfx_tick.wav',
      drawer: 'assets/audio/sfx_drawer.wav',
      lock: 'assets/audio/sfx_lock.wav',
      error: 'assets/audio/sfx_error.wav',
      victory: 'assets/audio/sfx_victory.wav',
      liftoff: 'assets/audio/sfx_liftoff.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  playClick(): void {
    this.manager.playSfx('click', { volume: 0.65, jitter: 0.04 });
  }

  playTick(): void {
    this.manager.playSfx('tick', { volume: 0.35, jitter: 0.05, minGapMs: 42 });
  }

  playDrawer(): void {
    this.manager.playSfx('drawer', { volume: 0.55 });
  }

  playLock(): void {
    this.manager.playSfx('lock', { volume: 0.8 });
  }

  playError(): void {
    this.manager.playSfx('error', { volume: 0.78 });
  }

  playVictory(): void {
    this.manager.playSfx('victory', { volume: 0.85 });
  }

  playLiftoff(): void {
    this.manager.playSfx('liftoff', { volume: 0.85 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
