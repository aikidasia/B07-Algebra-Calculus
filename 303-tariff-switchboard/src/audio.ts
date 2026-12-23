import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SwitchboardAudio {
  private mgr: AudioManager;
  private humOsc1: OscillatorNode | null = null;
  private humOsc2: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private humFilter: BiquadFilterNode | null = null;
  private bgmLoaded = false;
  private started = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.65,
      muteStorageKey: 'tariff_switchboard_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  public async unlockAndStart(): Promise<void> {
    await this.mgr.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      await this.mgr.load({
        bgm: 'assets/audio/bgm_control_room.mp3',
      });
    }
    if (!this.started) {
      this.started = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.75, fadeMs: 600 });
      this.startElectricalHum();
    }
  }

  private startElectricalHum(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.bgmGain;
    if (!ctx || !bus || this.humOsc1) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.value = 0.055;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 60;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 120;

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.35;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc1.start();
    osc2.start();

    this.humOsc1 = osc1;
    this.humOsc2 = osc2;
    this.humGain = gain;
    this.humFilter = filter;
  }

  /**
   * Smoothly modulates the steady mid-century electrical hum based on
   * power flow smoothness (0..1) and whether there is a short-circuit.
   */
  public updateHum(powerRatio: number, isTesting: boolean, hasShortCircuit: boolean): void {
    const ctx = this.mgr.context;
    if (!ctx || !this.humOsc1 || !this.humOsc2 || !this.humGain || !this.humFilter) return;

    const now = ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, powerRatio));
    const baseFreq = hasShortCircuit
      ? 55
      : 60 + clamped * 28 + (isTesting ? 18 : 0);

    this.humOsc1.frequency.setTargetAtTime(baseFreq, now, 0.14);
    this.humOsc2.frequency.setTargetAtTime(baseFreq * 2, now, 0.14);
    this.humFilter.frequency.setTargetAtTime(
      hasShortCircuit ? 520 : 220 + clamped * 240 + (isTesting ? 140 : 0),
      now,
      0.14
    );
    this.humGain.gain.setTargetAtTime(
      hasShortCircuit ? 0.09 : 0.045 + clamped * 0.045 + (isTesting ? 0.035 : 0),
      now,
      0.14
    );
  }

  /** Crisp mechanical bakelite switch click */
  public playSwitchClick(high = false): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(high ? 920 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(high ? 240 : 170, now + 0.038);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** Heavy plug-in relay clunk when wiring a rule module */
  public playWirePlug(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.07);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Subtle tick when sliding a boundary handle across integer kWh marks */
  public playSlideTick(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.02);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  /** Harsh electric arc buzz for Billing Short-Circuit */
  public playShortCircuit(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.28);

    osc2.type = 'square';
    osc2.frequency.setValueAtTime(243, now);
    osc2.frequency.linearRampToValueAtTime(175, now + 0.28);

    filter.type = 'bandpass';
    filter.frequency.value = 680;
    filter.Q.value = 1.6;

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.31);
    osc2.stop(now + 0.31);
  }

  /** Hollow descending double-beep for Unbilled Gap or Rate Mismatch */
  public playFaultTone(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.isMuted()) return;

    const now = ctx.currentTime;
    [0, 0.13].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 340 : 255, now + offset);
      gain.gain.setValueAtTime(0.22, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  }

  /** Warm chime pitched to the verified dollar output f(x) */
  public playMeterPass(dollarValue: number, yMax: number): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.isMuted()) return;

    const now = ctx.currentTime;
    const ratio = Math.max(0, Math.min(1, dollarValue / Math.max(1, yMax)));
    const freq = 392 + ratio * 392; // G4 to G5

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  /** Triumphant mid-century warm chord when a Shift is cleared */
  public playShiftClear(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.isMuted()) return;

    const now = ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99]; // G major arpeggio
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.085;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }
}
