import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'select'
  | 'extract'
  | 'simplify'
  | 'merge'
  | 'bounce'
  | 'surge'
  | 'pulse'
  | 'freeze'
  | 'shield'
  | 'gameover';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/refinery_bgm.mp3',
  select: 'assets/audio/sfx_select.wav',
  extract: 'assets/audio/sfx_extract.wav',
  simplify: 'assets/audio/sfx_simplify.wav',
  merge: 'assets/audio/sfx_merge.wav',
  bounce: 'assets/audio/sfx_bounce.wav',
  surge: 'assets/audio/sfx_surge.wav',
  pulse: 'assets/audio/sfx_pulse.wav',
  freeze: 'assets/audio/sfx_freeze.wav',
  shield: 'assets/audio/sfx_shield.wav',
  gameover: 'assets/audio/sfx_gameover.wav',
};

class RefineryAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'radical_root_refinery_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async initOnGesture(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      try {
        await this.mgr.load(TRACKS);
      } catch {
        // Ignore decode/load failures in headless environments
      }
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, opts?: { rate?: number; volume?: number }): void {
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 1.0,
      rate: opts?.rate ?? 1.0,
      jitter: 0.04,
    });
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const sound = new RefineryAudio();
