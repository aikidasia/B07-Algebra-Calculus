import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_biodome.mp3',
  valve_click: 'assets/audio/valve_click.wav',
  place_algae: 'assets/audio/place_algae.wav',
  place_isotope: 'assets/audio/place_isotope.wav',
  clear_cell: 'assets/audio/clear_cell.wav',
  sunrise_chime: 'assets/audio/sunrise_chime.wav',
  day_complete: 'assets/audio/day_complete.wav',
  power_surge: 'assets/audio/power_surge.wav',
  klaxon_warn: 'assets/audio/klaxon_warn.wav',
  victory_fanfare: 'assets/audio/victory_fanfare.wav',
  fail_alarm: 'assets/audio/fail_alarm.wav',
};

export class BioDomeAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'biodome_bloom_decay_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Gracefully ignore audio load issues in headless environments
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public playValveClick(): void {
    this.audio.playSfx('valve_click', { volume: 0.65, jitter: 0.06 });
  }

  public playPlaceAlgae(): void {
    this.audio.playSfx('place_algae', { volume: 0.72, jitter: 0.05 });
  }

  public playPlaceIsotope(): void {
    this.audio.playSfx('place_isotope', { volume: 0.72, jitter: 0.05 });
  }

  public playClear(): void {
    this.audio.playSfx('clear_cell', { volume: 0.65 });
  }

  public playSunrise(): void {
    this.audio.playSfx('sunrise_chime', { volume: 0.78 });
  }

  public playDayComplete(): void {
    this.audio.playSfx('day_complete', { volume: 0.75 });
  }

  public playPowerSurge(): void {
    this.audio.playSfx('power_surge', { volume: 0.8 });
  }

  public playKlaxon(): void {
    this.audio.playSfx('klaxon_warn', { volume: 0.68, minGapMs: 900 });
  }

  public playVictory(): void {
    this.audio.playSfx('victory_fanfare', { volume: 0.82 });
  }

  public playFail(): void {
    this.audio.playSfx('fail_alarm', { volume: 0.8 });
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
