import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SurveyorAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'relay_surveyor_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async initAndUnlock(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load({
        bgm: 'assets/audio/bgm_surveyor.mp3',
        tick: 'assets/audio/grid_tick.wav',
        place: 'assets/audio/tower_place.wav',
        link: 'assets/audio/fiber_link.wav',
        overload: 'assets/audio/overload_spark.wav',
        reset: 'assets/audio/reset_click.wav',
        complete: 'assets/audio/level_complete.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playTick(): void {
    this.mgr.playSfx('tick', { volume: 0.28, jitter: 0.04, minGapMs: 45 });
  }

  public playPlace(): void {
    this.mgr.playSfx('place', { volume: 0.65, jitter: 0.03 });
  }

  public playLink(): void {
    this.mgr.playSfx('link', { volume: 0.72 });
  }

  public playOverload(): void {
    this.mgr.playSfx('overload', { volume: 0.78 });
  }

  public playReset(): void {
    this.mgr.playSfx('reset', { volume: 0.72 });
  }

  public playComplete(): void {
    this.mgr.playSfx('complete', { volume: 0.75 });
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
