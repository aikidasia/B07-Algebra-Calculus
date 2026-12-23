import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/cyber_canyon_bgm.mp3',
  boost: 'assets/audio/sfx_boost.wav',
  portal: 'assets/audio/sfx_portal.wav',
  fracture: 'assets/audio/sfx_fracture.wav',
  scan_ok: 'assets/audio/sfx_scan_ok.wav',
  scan_err: 'assets/audio/sfx_scan_err.wav',
  clear: 'assets/audio/sfx_section_clear.wav',
  shard: 'assets/audio/sfx_shard.wav',
  click: 'assets/audio/sfx_ui_click.wav',
};

export class AudioController {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muted: initialMuted,
      muteStorageKey: 'asymptote_canyon_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async unlockAndStart(): Promise<void> {
    try {
      await this.manager.unlock();
      if (!this.loaded) {
        if (!this.loadingPromise) {
          this.loadingPromise = this.manager.load(TRACKS).then(() => {
            this.loaded = true;
          }).catch(() => {
            this.loaded = false;
          });
        }
        await this.loadingPromise;
      }
      if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.38, fadeMs: 600 });
      }
    } catch {
      // Ignore audio errors in headless environments
    }
  }

  public playSfx(
    key: 'boost' | 'portal' | 'fracture' | 'scan_ok' | 'scan_err' | 'clear' | 'shard' | 'click',
    opts?: { volume?: number; rate?: number; jitter?: number },
  ): void {
    if (!this.loaded) return;
    try {
      this.manager.playSfx(key, opts);
    } catch {
      // Safe no-op
    }
  }

  public toggleMute(): boolean {
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
