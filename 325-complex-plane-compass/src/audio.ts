import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class CompassAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'cpc_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async init(): Promise<void> {
    try {
      const res = await this.mgr.load({
        bgm: 'assets/audio/bgm_oscilloscope.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    const next = this.mgr.toggleMute();
    if (!next && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return next;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return { ctx, out };
  }

  public playClick(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playShift(isRotation: boolean): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = isRotation ? 'sine' : 'triangle';
    const f0 = isRotation ? 320 : 240;
    const f1 = isRotation ? 640 : 420;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playGatePass(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const notes = [523.25, 659.25, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playPhaseInvert(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const osc2 = a.ctx.createOscillator();
    const gain = a.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);

    osc2.type = 'square';
    osc2.frequency.setValueAtTime(260, now);
    osc2.frequency.exponentialRampToValueAtTime(195, now + 0.28);

    const filter = a.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.28);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(a.out);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.34);
    osc2.stop(now + 0.34);
  }

  public playOverload(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;

    // 60Hz harsh electrical overload buzz
    const buzz = a.ctx.createOscillator();
    const buzz2 = a.ctx.createOscillator();
    const buzzGain = a.ctx.createGain();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(60, now);
    buzz2.type = 'square';
    buzz2.frequency.setValueAtTime(123, now);

    const filter = a.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(2.5, now);

    buzzGain.gain.setValueAtTime(0.32, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    buzz.connect(filter);
    buzz2.connect(filter);
    filter.connect(buzzGain).connect(a.out);
    buzz.start(now);
    buzz2.start(now);
    buzz.stop(now + 0.5);
    buzz2.stop(now + 0.5);

    // High-voltage crackle burst
    const bufLen = Math.floor(a.ctx.sampleRate * 0.16);
    const buf = a.ctx.createBuffer(1, bufLen, a.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.35));
    }
    const noise = a.ctx.createBufferSource();
    noise.buffer = buf;
    const hp = a.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1800, now);
    const nGain = a.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    noise.connect(hp).connect(nGain).connect(a.out);
    noise.start(now);
  }

  public playSnapLock(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;

    // 1. Crisp electrical spark snap
    const bufLen = Math.floor(a.ctx.sampleRate * 0.08);
    const buf = a.ctx.createBuffer(1, bufLen, a.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.18));
    }
    const snap = a.ctx.createBufferSource();
    snap.buffer = buf;
    const snapFilter = a.ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(3200, now);
    const snapGain = a.ctx.createGain();
    snapGain.gain.setValueAtTime(0.35, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    snap.connect(snapFilter).connect(snapGain).connect(a.out);
    snap.start(now);

    // 2. Satisfying resonant 120Hz voltage hum
    const hum = a.ctx.createOscillator();
    const humGain = a.ctx.createGain();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(120, now);
    humGain.gain.setValueAtTime(0.001, now);
    humGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    hum.connect(humGain).connect(a.out);
    hum.start(now);
    hum.stop(now + 0.68);

    // 3. Level clear harmonic chord chime
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((freq, idx) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'triangle';
      const t = now + 0.05 + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }
}
