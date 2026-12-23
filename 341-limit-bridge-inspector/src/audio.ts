import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_blueprint.mp3',
  zoom: 'assets/audio/sfx_zoom_click.wav',
  pulse: 'assets/audio/sfx_drone_pulse.wav',
  algebra: 'assets/audio/sfx_algebra_solve.wav',
  surge: 'assets/audio/sfx_surge_clamp.wav',
  alarm: 'assets/audio/sfx_alarm.wav',
  success: 'assets/audio/sfx_success.wav',
  error: 'assets/audio/sfx_error.wav',
  click: 'assets/audio/sfx_ui_click.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loading = false;
  private tracksReady = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'limit_bridge_inspector_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async unlockAndStart(): Promise<void> {
    this.mgr.unlock();
    if (!this.loading) {
      this.loading = true;
      await this.mgr.load(TRACKS);
      this.tracksReady = true;
    }
    if (this.tracksReady && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playZoomClick(zoomUp: boolean): void {
    if (!this.tracksReady) return;
    this.mgr.playSfx('zoom', {
      volume: 0.38,
      rate: zoomUp ? 1.12 : 0.9,
      minGapMs: 65,
    });
  }

  playDronePulse(tier: number): void {
    if (!this.tracksReady) return;
    const rate = 0.85 + Math.min(tier, 5) * 0.1;
    this.mgr.playSfx('pulse', { volume: 0.36, rate, minGapMs: 140 });
  }

  playAlgebraSolve(): void {
    if (!this.tracksReady) return;
    this.mgr.playSfx('algebra', { volume: 0.62, minGapMs: 120 });
  }

  playSurgeClamp(): void {
    if (!this.tracksReady) return;
    this.mgr.playSfx('surge', { volume: 0.65, minGapMs: 200 });
  }

  playAlarm(): void {
    if (!this.tracksReady) return;
    this.mgr.playSfx('alarm', { volume: 0.42, minGapMs: 620 });
  }

  playSuccess(): void {
    if (!this.tracksReady) return;
    this.mgr.playSfx('success', { volume: 0.72, minGapMs: 200 });
  }

  playError(): void {
    if (!this.tracksReady) return;
    this.mgr.playSfx('error', { volume: 0.6, minGapMs: 180 });
  }

  playUiClick(): void {
    if (!this.tracksReady) return;
    this.mgr.playSfx('click', { volume: 0.42, minGapMs: 40 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
