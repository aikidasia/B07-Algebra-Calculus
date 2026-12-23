import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  empiricalPercent,
  formatSigned,
  generateCalibrationChallenge,
  generateLivePart,
  generateZScoreChallenge,
} from './math';
import { LabRenderer } from './renderer';
import type { GameMode, LabState, PartSeverity, SigmaBand } from './types';

const HIGH_SCORE_KEY = 'sigma_band_lab_high_score';

const audio = createAudio({
  bgmVolume: 0.32,
  sfxVolume: 0.72,
  muteStorageKey: 'sigma_band_lab_muted',
  defaultSfxMinGapMs: 40,
});

let audioLoaded = false;
let audioUnlocked = false;

async function ensureAudioReady(): Promise<void> {
  if (!audioUnlocked) {
    audioUnlocked = true;
    audio.unlock();
  }
  if (!audioLoaded) {
    audioLoaded = true;
    await audio.load({
      bgm: 'assets/audio/bgm_lab.mp3',
      ping: 'assets/audio/ping.wav',
      success: 'assets/audio/success.wav',
      warning: 'assets/audio/warning.wav',
      error: 'assets/audio/error.wav',
      shutdown: 'assets/audio/shutdown.wav',
      tick: 'assets/audio/tick.wav',
      click: 'assets/audio/click.wav',
    });
  }
  if (!audio.isMuted()) {
    audio.playBgm('bgm', { loop: true, volume: 0.3, fadeMs: 600 });
  }
}

function playSfx(name: string, volume = 0.75): void {
  if (!audioUnlocked) return;
  audio.playSfx(name, { volume });
}

class SigmaBandLab {
  public state: LabState;
  private renderer: LabRenderer;
  private selectedTitleMode: GameMode = 'calibration';
  private feedbackTimer = 0;
  private nextChallengeTimer = 0;
  private lastFrameMs = 0;
  private rafId = 0;
  private lastGamepadBtns: boolean[] = [];

  // DOM refs
  private canvas: HTMLCanvasElement;
  private titleScreen: HTMLElement;
  private hudLayer: HTMLElement;
  private statusDot: HTMLElement;
  private machineStatusEl: HTMLElement;
  private hudScore: HTMLElement;
  private hudStreak: HTMLElement;
  private hudIntegrity: HTMLElement;
  private btnMute: HTMLButtonElement;
  private muteIcon: HTMLElement;

  private missionBadge: HTMLElement;
  private missionPrompt: HTMLElement;
  private missionFormula: HTMLElement;

  private feedbackBar: HTMLElement;
  private feedbackIcon: HTMLElement;
  private feedbackMsg: HTMLElement;

  private controlsCalibration: HTMLElement;
  private controlsZscore: HTMLElement;
  private controlsLiveline: HTMLElement;
  private controlsShutdown: HTMLElement;

  private sliderMu: HTMLInputElement;
  private sliderSigma: HTMLInputElement;
  private valMu: HTMLElement;
  private valSigma: HTMLElement;
  private btnSubmitCalibration: HTMLButtonElement;

  private zaName: HTMLElement;
  private zaMu: HTMLElement;
  private zaSigma: HTMLElement;
  private zaX: HTMLElement;
  private zbName: HTMLElement;
  private zbMu: HTMLElement;
  private zbSigma: HTMLElement;
  private zbX: HTMLElement;
  private cardMachineB: HTMLElement;
  private zscoreChoicesEl: HTMLElement;

  private liveSpec: HTMLElement;
  private liveX: HTMLElement;
  private liveZ: HTMLElement;
  private liveCount: HTMLElement;

  private shutdownMu: HTMLInputElement;
  private shutdownSigma: HTMLInputElement;
  private valShutdownMu: HTMLElement;
  private valShutdownSigma: HTMLElement;
  private shutdownTargetText: HTMLElement;

  constructor() {
    this.canvas = this.getEl<HTMLCanvasElement>('lab-canvas');
    this.renderer = new LabRenderer(this.canvas);

    this.titleScreen = this.getEl('title-screen');
    this.hudLayer = this.getEl('hud-layer');
    this.statusDot = this.getEl('status-dot');
    this.machineStatusEl = this.getEl('machine-status');
    this.hudScore = this.getEl('hud-score');
    this.hudStreak = this.getEl('hud-streak');
    this.hudIntegrity = this.getEl('hud-integrity');
    this.btnMute = this.getEl<HTMLButtonElement>('btn-mute');
    this.muteIcon = this.getEl('mute-icon');

    this.missionBadge = this.getEl('mission-badge');
    this.missionPrompt = this.getEl('mission-prompt');
    this.missionFormula = this.getEl('mission-formula');

    this.feedbackBar = this.getEl('feedback-bar');
    this.feedbackIcon = this.getEl('feedback-icon');
    this.feedbackMsg = this.getEl('feedback-msg');

    this.controlsCalibration = this.getEl('controls-calibration');
    this.controlsZscore = this.getEl('controls-zscore');
    this.controlsLiveline = this.getEl('controls-liveline');
    this.controlsShutdown = this.getEl('controls-shutdown');

    this.sliderMu = this.getEl<HTMLInputElement>('slider-mu');
    this.sliderSigma = this.getEl<HTMLInputElement>('slider-sigma');
    this.valMu = this.getEl('val-mu');
    this.valSigma = this.getEl('val-sigma');
    this.btnSubmitCalibration = this.getEl<HTMLButtonElement>('btn-submit-calibration');

    this.zaName = this.getEl('za-name');
    this.zaMu = this.getEl('za-mu');
    this.zaSigma = this.getEl('za-sigma');
    this.zaX = this.getEl('za-x');
    this.zbName = this.getEl('zb-name');
    this.zbMu = this.getEl('zb-mu');
    this.zbSigma = this.getEl('zb-sigma');
    this.zbX = this.getEl('zb-x');
    this.cardMachineB = this.getEl('card-machine-b');
    this.zscoreChoicesEl = this.getEl('zscore-choices');

    this.liveSpec = this.getEl('live-spec');
    this.liveX = this.getEl('live-x');
    this.liveZ = this.getEl('live-z');
    this.liveCount = this.getEl('live-count');

    this.shutdownMu = this.getEl<HTMLInputElement>('shutdown-mu');
    this.shutdownSigma = this.getEl<HTMLInputElement>('shutdown-sigma');
    this.valShutdownMu = this.getEl('val-shutdown-mu');
    this.valShutdownSigma = this.getEl('val-shutdown-sigma');
    this.shutdownTargetText = this.getEl('shutdown-target-text');

    this.state = {
      screen: 'title',
      mode: 'calibration',
      status: 'ONLINE',
      score: 0,
      highScore: 0,
      streak: 0,
      lives: 3,
      maxLives: 3,
      mu: 50.0,
      sigma: 2.0,
      activeBand: 1,
      calibration: null,
      zscore: null,
      livePart: null,
      liveBatchCount: 0,
      liveHistory: [],
      shutdownTargetMu: 50.0,
      shutdownTargetSigma: 1.5,
      flash: { color: 'emerald', intensity: 0 },
      time: 0,
      paused: false,
      player: {
        mu: 50.0,
        sigma: 2.0,
        activeBand: 1,
        status: 'ONLINE',
      },
    };

    this.bindEvents();
    this.hydrateStorage();
    this.syncMuteUI();
    this.exposeHandle();

    // Wait for OFL fonts then kick off render loop
    document.fonts?.ready.catch(() => undefined);
    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private getEl<T extends HTMLElement = HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el as T;
  }

  private async hydrateStorage(): Promise<void> {
    const saved = await loadState<number>(HIGH_SCORE_KEY, 0);
    if (typeof saved === 'number' && Number.isFinite(saved)) {
      this.state.highScore = Math.max(this.state.highScore, saved);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Title screen mode cards
    document.querySelectorAll<HTMLButtonElement>('[data-start-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ensureAudioReady();
        playSfx('click', 0.6);
        const mode = btn.dataset.startMode as GameMode;
        this.selectedTitleMode = mode;
        document.querySelectorAll('[data-start-mode]').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    // Primary Start CTA
    this.getEl('btn-start-lab').addEventListener('click', () => {
      ensureAudioReady();
      playSfx('ping', 0.8);
      this.startMode(this.selectedTitleMode);
    });

    // Mode tabs in top bar
    document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        ensureAudioReady();
        playSfx('click', 0.65);
        const mode = tab.dataset.mode as GameMode;
        this.startMode(mode);
      });
    });

    // Mute button
    this.btnMute.addEventListener('click', () => {
      ensureAudioReady();
      audio.toggleMute();
      this.syncMuteUI();
      if (!audio.isMuted()) {
        audio.playBgm('bgm', { loop: true, volume: 0.3, fadeMs: 300 });
        playSfx('click', 0.5);
      }
    });

    // Calibration sliders
    this.sliderMu.addEventListener('input', () => {
      ensureAudioReady();
      this.setMu(parseFloat(this.sliderMu.value));
      playSfx('tick', 0.35);
    });
    this.sliderSigma.addEventListener('input', () => {
      ensureAudioReady();
      this.setSigma(parseFloat(this.sliderSigma.value));
      playSfx('tick', 0.35);
    });

    // Sigma band toggle buttons
    document.querySelectorAll<HTMLButtonElement>('.band-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ensureAudioReady();
        const band = Number(btn.dataset.band) as SigmaBand;
        this.setActiveBand(band);
        playSfx('ping', 0.55);
      });
    });

    // Direct canvas click to highlight sigma bands
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state.screen !== 'playing' || this.state.mode !== 'calibration') return;
      ensureAudioReady();
      const hit = this.renderer.hitTestSigmaBand(e.clientX, e.clientY, this.state);
      if (hit !== null) {
        this.setActiveBand(hit);
        playSfx('ping', 0.55);
      }
    });

    // Calibration submit button
    this.btnSubmitCalibration.addEventListener('click', () => {
      ensureAudioReady();
      this.submitCalibration();
    });

    // Live line buttons
    this.getEl('btn-live-pass').addEventListener('click', () => {
      ensureAudioReady();
      this.classifyLivePart('pass');
    });
    this.getEl('btn-live-warn').addEventListener('click', () => {
      ensureAudioReady();
      this.classifyLivePart('warn');
    });
    this.getEl('btn-live-crit').addEventListener('click', () => {
      ensureAudioReady();
      this.classifyLivePart('crit');
    });

    // Shutdown recalibration sliders + reboot
    this.shutdownMu.addEventListener('input', () => {
      ensureAudioReady();
      this.setMu(parseFloat(this.shutdownMu.value));
      playSfx('tick', 0.35);
    });
    this.shutdownSigma.addEventListener('input', () => {
      ensureAudioReady();
      this.setSigma(parseFloat(this.shutdownSigma.value));
      playSfx('tick', 0.35);
    });
    this.getEl('btn-reboot-line').addEventListener('click', () => {
      ensureAudioReady();
      this.attemptRebootLine();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        ensureAudioReady();
        audio.toggleMute();
        this.syncMuteUI();
        return;
      }

      if (this.state.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          ensureAudioReady();
          playSfx('ping', 0.8);
          this.startMode(this.selectedTitleMode);
        }
        return;
      }

      if (this.state.status === 'SHUTDOWN') {
        if (e.key === 'Enter') {
          this.attemptRebootLine();
        }
        return;
      }

      if (this.state.mode === 'calibration') {
        if (e.key === '1') this.setActiveBand(1);
        else if (e.key === '2') this.setActiveBand(2);
        else if (e.key === '3') this.setActiveBand(3);
        else if (e.key === '0') this.setActiveBand(0);
        else if (e.key === 'Enter') this.submitCalibration();
      } else if (this.state.mode === 'liveline') {
        if (e.key === '1') this.classifyLivePart('pass');
        else if (e.key === '2') this.classifyLivePart('warn');
        else if (e.key === '3') this.classifyLivePart('crit');
      }
    });
  }

  private syncMuteUI(): void {
    const muted = audio.isMuted();
    this.muteIcon.textContent = muted ? 'MUTED' : 'AUDIO ON';
    this.btnMute.classList.toggle('muted', muted);
  }

  private setMu(val: number): void {
    const clamped = Math.max(40, Math.min(60, Math.round(val * 2) / 2));
    this.state.mu = clamped;
    this.state.player.mu = clamped;
    this.sliderMu.value = String(clamped);
    this.shutdownMu.value = String(clamped);
    this.valMu.textContent = `${clamped.toFixed(1)} mm`;
    this.valShutdownMu.textContent = `${clamped.toFixed(1)} mm`;
  }

  private setSigma(val: number): void {
    const clamped = Math.max(0.5, Math.min(4.0, Math.round(val * 4) / 4));
    this.state.sigma = clamped;
    this.state.player.sigma = clamped;
    this.sliderSigma.value = String(clamped);
    this.shutdownSigma.value = String(clamped);
    this.valSigma.textContent = `${clamped.toFixed(2)} mm`;
    this.valShutdownSigma.textContent = `${clamped.toFixed(2)} mm`;
  }

  private setActiveBand(band: SigmaBand): void {
    this.state.activeBand = band;
    this.state.player.activeBand = band;
    document.querySelectorAll<HTMLButtonElement>('.band-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.band) === band);
    });
  }

  public startMode(mode: GameMode): void {
    this.state.screen = 'playing';
    this.state.mode = mode;
    this.state.status = 'ONLINE';
    this.state.player.status = 'ONLINE';
    this.state.lives = this.state.maxLives;
    this.nextChallengeTimer = 0;

    this.titleScreen.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');

    document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.mode === mode);
    });

    this.controlsCalibration.classList.toggle('hidden', mode !== 'calibration');
    this.controlsZscore.classList.toggle('hidden', mode !== 'zscore');
    this.controlsLiveline.classList.toggle('hidden', mode !== 'liveline');
    this.controlsShutdown.classList.add('hidden');

    if (mode === 'calibration') {
      this.loadNextCalibration('curve_fit');
    } else if (mode === 'zscore') {
      this.loadNextZScore();
    } else {
      this.startLiveLineRun();
    }

    this.updateHUD();
  }

  private loadNextCalibration(forceKind?: 'curve_fit' | 'empirical_band'): void {
    const ch = generateCalibrationChallenge(forceKind);
    this.state.calibration = ch;

    if (ch.kind === 'curve_fit') {
      // Offset starting sliders from target so player actively aligns them
      const startMu = ch.targetMu >= 50 ? ch.targetMu - 3.5 : ch.targetMu + 3.5;
      const startSigma = ch.targetSigma >= 2.0 ? 1.0 : 2.5;
      this.setMu(startMu);
      this.setSigma(startSigma);
      this.setActiveBand(ch.targetBand ?? 1);
      this.sliderMu.disabled = false;
      this.sliderSigma.disabled = false;
      this.btnSubmitCalibration.textContent = 'LOCK CALIBRATION';
      this.missionBadge.textContent = 'CURVE FIT';
    } else {
      // Lock sliders to the machine's calibrated distribution; player selects the empirical band
      this.setMu(ch.targetMu);
      this.setSigma(ch.targetSigma);
      this.setActiveBand(0);
      this.sliderMu.disabled = true;
      this.sliderSigma.disabled = true;
      this.btnSubmitCalibration.textContent = 'CONFIRM BAND';
      this.missionBadge.textContent = 'EMPIRICAL RULE';
    }

    this.missionPrompt.textContent = ch.prompt;
    this.missionFormula.textContent = ch.formulaHint;
  }

  private submitCalibration(): void {
    const ch = this.state.calibration;
    if (!ch) return;

    if (ch.kind === 'curve_fit') {
      const muOk = Math.abs(this.state.mu - ch.targetMu) <= 0.25;
      const sigOk = Math.abs(this.state.sigma - ch.targetSigma) <= 0.15;
      if (muOk && sigOk) {
        this.recordSuccess(
          150,
          `Calibrated! \u03bc = ${ch.targetMu.toFixed(1)} mm, \u03c3 = ${ch.targetSigma.toFixed(2)} mm aligned to spec.`
        );
        this.nextChallengeTimer = 1.6;
      } else {
        const diffMu = this.state.mu - ch.targetMu;
        const diffSig = this.state.sigma - ch.targetSigma;
        const hint = !muOk
          ? `Shift \u03bc ${diffMu > 0 ? 'left' : 'right'} toward ${ch.targetMu.toFixed(1)} mm.`
          : `Adjust \u03c3 ${diffSig > 0 ? 'narrower' : 'wider'} toward ${ch.targetSigma.toFixed(2)} mm.`;
        this.recordError(`Off target — ${hint}`);
      }
      return;
    }

    // Empirical Rule Band check
    if (this.state.activeBand === ch.targetBand && ch.targetBand) {
      const pct = empiricalPercent(ch.targetBand);
      this.recordSuccess(
        150,
        `Exact! ${ch.intervalLow?.toFixed(1)} to ${ch.intervalHigh?.toFixed(1)} mm is \u03bc \u00b1 ${ch.targetBand}\u03c3 = ${pct} of parts.`
      );
      this.nextChallengeTimer = 1.8;
    } else {
      const span = ((ch.intervalHigh ?? 0) - ch.targetMu) / ch.targetSigma;
      this.recordError(
        `Check distance from \u03bc: (${ch.intervalHigh?.toFixed(1)} \u2212 ${ch.targetMu.toFixed(1)}) / ${ch.targetSigma.toFixed(2)} = ${Math.round(span)}\u03c3.`
      );
    }
  }

  private loadNextZScore(): void {
    const ch = generateZScoreChallenge();
    this.state.zscore = ch;

    this.missionBadge.textContent = 'Z-SCORE';
    this.missionPrompt.textContent = ch.prompt;
    this.missionFormula.textContent = ch.formulaHint;

    this.zaName.textContent = ch.machineA.name;
    this.zaMu.textContent = ch.machineA.mu.toFixed(1);
    this.zaSigma.textContent = ch.machineA.sigma.toFixed(1);
    this.zaX.textContent = ch.machineA.x.toFixed(1);

    this.zbName.textContent = ch.machineB.name;
    this.zbMu.textContent = ch.machineB.mu.toFixed(1);
    this.zbSigma.textContent = ch.machineB.sigma.toFixed(1);
    this.zbX.textContent = ch.machineB.x.toFixed(1);

    this.cardMachineB.classList.toggle('hidden', ch.kind === 'compute_z');

    this.zscoreChoicesEl.innerHTML = '';
    for (const choice of ch.choices) {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        ensureAudioReady();
        this.submitZScoreChoice(choice.isCorrect);
      });
      this.zscoreChoicesEl.appendChild(btn);
    }
  }

  private submitZScoreChoice(isCorrect: boolean): void {
    const ch = this.state.zscore;
    if (!ch || ch.revealed) return;
    ch.revealed = true;

    if (isCorrect) {
      this.recordSuccess(175, `Correct! ${ch.explanation}`);
    } else {
      this.recordError(`Not quite — ${ch.explanation}`);
    }
    this.nextChallengeTimer = 2.2;
  }

  private startLiveLineRun(): void {
    this.state.status = 'ONLINE';
    this.state.player.status = 'ONLINE';
    this.state.lives = this.state.maxLives;
    this.state.liveBatchCount = 0;
    this.state.liveHistory = [];
    this.setMu(50.0);
    this.setSigma(1.5);
    this.setActiveBand(0);

    this.controlsLiveline.classList.remove('hidden');
    this.controlsShutdown.classList.add('hidden');

    this.missionBadge.textContent = 'LIVE LINE';
    this.missionPrompt.textContent =
      'Classify incoming bearings: PASS (\u22642\u03c3), FLAG warning (2\u20133\u03c3), or CRITICAL (>3\u03c3).';
    this.missionFormula.textContent = 'PASS \u22642\u03c3 | WARN 2-3\u03c3 | CRIT >3\u03c3';

    this.spawnNextLivePart();
  }

  private spawnNextLivePart(): void {
    const part = generateLivePart(this.state.mu, this.state.sigma, this.state.liveBatchCount);
    this.state.livePart = part;
    this.updateLiveTelemetry();
    playSfx('ping', 0.45);
  }

  private updateLiveTelemetry(): void {
    const p = this.state.livePart;
    this.liveSpec.textContent = `\u03bc=${this.state.mu.toFixed(1)} \u03c3=${this.state.sigma.toFixed(2)}`;
    this.liveCount.textContent = String(this.state.liveBatchCount);
    if (p) {
      this.liveX.textContent = `${p.x.toFixed(2)} mm`;
      this.liveZ.textContent = `z = ${formatSigned(p.z, 2)}`;
    }
  }

  private classifyLivePart(choice: PartSeverity): void {
    if (this.state.mode !== 'liveline' || this.state.status === 'SHUTDOWN') return;
    const part = this.state.livePart;
    if (!part || part.classified) return;

    part.classified = true;
    this.state.liveHistory.push({
      x: part.x,
      z: part.z,
      severity: part.severity,
      alpha: 0.9,
    });
    if (this.state.liveHistory.length > 26) {
      this.state.liveHistory.shift();
    }

    if (choice === part.severity) {
      part.classificationResult = 'correct';
      this.state.liveBatchCount += 1;
      const pts = part.severity === 'crit' ? 160 : part.severity === 'warn' ? 120 : 90;
      const label =
        part.severity === 'pass'
          ? 'In spec (|z| \u2264 2\u03c3)'
          : part.severity === 'warn'
          ? 'Flagged \u00b12\u03c3 warning'
          : 'Stopped \u00b13\u03c3 critical defect';
      this.recordSuccess(pts, `${label}: z = ${formatSigned(part.z, 2)}.`);
      this.nextChallengeTimer = 0.65;
    } else {
      part.classificationResult = 'wrong';
      const expected =
        part.severity === 'pass'
          ? 'PASS (|z| \u2264 2)'
          : part.severity === 'warn'
          ? 'FLAG \u00b12\u03c3 (2 < |z| \u2264 3)'
          : 'CRITICAL \u00b13\u03c3 (|z| > 3)';
      this.applySafetyStrike(`Missed! z = ${formatSigned(part.z, 2)} required ${expected}.`);
    }

    this.updateLiveTelemetry();
    this.updateHUD();
  }

  private applySafetyStrike(reason: string): void {
    this.state.lives = Math.max(0, this.state.lives - 1);
    this.state.streak = 0;

    if (this.state.lives <= 0) {
      this.triggerMachineShutdown();
    } else {
      this.state.status = this.state.lives === 1 ? 'WARNING' : 'ONLINE';
      this.state.player.status = this.state.status;
      this.triggerFlash(this.state.lives === 1 ? 'amber' : 'crimson', 0.85);
      playSfx(this.state.lives === 1 ? 'warning' : 'error', 0.8);
      this.showFeedback('error', reason);
      this.nextChallengeTimer = 1.2;
    }
    this.updateHUD();
  }

  private triggerMachineShutdown(): void {
    this.state.status = 'SHUTDOWN';
    this.state.player.status = 'SHUTDOWN';
    this.state.livePart = null;
    this.nextChallengeTimer = 0;

    this.state.shutdownTargetMu = 50.0;
    this.state.shutdownTargetSigma = 1.5;
    // Drift current machine parameters off-spec so player must recalibrate to reboot
    this.setMu(45.5);
    this.setSigma(2.75);

    this.controlsLiveline.classList.add('hidden');
    this.controlsShutdown.classList.remove('hidden');

    this.missionBadge.textContent = 'SHUTDOWN';
    this.missionPrompt.textContent =
      'SAFETY LIMIT EXCEEDED! Production line halted. Recalibrate \u03bc = 50.0 mm and \u03c3 = 1.50 mm to reboot.';
    this.missionFormula.textContent = 'TARGET: \u03bc=50.0  \u03c3=1.50';
    this.shutdownTargetText.textContent = 'Align sliders to \u03bc = 50.0 mm, \u03c3 = 1.50 mm, then press REBOOT LINE.';

    this.triggerFlash('crimson', 1.0);
    playSfx('shutdown', 0.9);
    this.showFeedback('error', 'Machine Shutdown triggered! Align sliders to the dashed target curve to reboot.');
    this.updateHUD();
  }

  private attemptRebootLine(): void {
    const muOk = Math.abs(this.state.mu - this.state.shutdownTargetMu) <= 0.25;
    const sigOk = Math.abs(this.state.sigma - this.state.shutdownTargetSigma) <= 0.15;
    if (muOk && sigOk) {
      playSfx('success', 0.9);
      this.triggerFlash('emerald', 1.0);
      this.showFeedback('success', 'Recalibration verified! Production line back ONLINE.');
      this.startLiveLineRun();
    } else {
      playSfx('error', 0.75);
      this.triggerFlash('amber', 0.7);
      this.showFeedback(
        'error',
        `Still off target — set \u03bc = ${this.state.shutdownTargetMu.toFixed(1)} mm and \u03c3 = ${this.state.shutdownTargetSigma.toFixed(2)} mm.`
      );
    }
  }

  private recordSuccess(points: number, message: string): void {
    this.state.streak += 1;
    const bonus = Math.min(100, (this.state.streak - 1) * 20);
    this.state.score += points + bonus;
    if (this.state.score > this.state.highScore) {
      this.state.highScore = this.state.score;
      saveState(HIGH_SCORE_KEY, this.state.highScore).catch(() => undefined);
    }
    this.triggerFlash('emerald', 0.9);
    playSfx('success', 0.85);
    this.showFeedback('success', message);
    this.updateHUD();
  }

  private recordError(message: string): void {
    this.state.streak = 0;
    this.triggerFlash('crimson', 0.75);
    playSfx('error', 0.8);
    this.showFeedback('error', message);
    this.updateHUD();
  }

  private triggerFlash(color: 'emerald' | 'amber' | 'crimson', intensity: number): void {
    this.state.flash.color = color;
    this.state.flash.intensity = intensity;
  }

  private showFeedback(kind: 'success' | 'error' | 'info', msg: string): void {
    this.feedbackBar.classList.remove('hidden', 'success', 'error', 'info');
    this.feedbackBar.classList.add(kind);
    this.feedbackIcon.textContent = kind === 'success' ? '✓' : kind === 'error' ? '!' : 'i';
    this.feedbackMsg.textContent = msg;
    this.feedbackTimer = 3.2;
  }

  private updateHUD(): void {
    this.hudScore.textContent = String(this.state.score);
    this.hudStreak.textContent = String(this.state.streak);

    const statusLower = this.state.status.toLowerCase();
    this.machineStatusEl.textContent = this.state.status;
    this.machineStatusEl.className = `status-pill ${statusLower}`;
    this.statusDot.className = `brand-dot ${statusLower}`;

    const pips = this.hudIntegrity.querySelectorAll('.pip');
    pips.forEach((pip, idx) => {
      pip.classList.toggle('active', idx < this.state.lives);
    });
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const gp = pads.find((p) => p && p.connected);
    if (!gp) return;

    const pressed = (idx: number) => Boolean(gp.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.lastGamepadBtns[idx];

    if (this.state.screen === 'title' && justPressed(0)) {
      ensureAudioReady();
      this.startMode(this.selectedTitleMode);
    } else if (this.state.screen === 'playing') {
      const axisX = gp.axes[0] ?? 0;
      const axisY = gp.axes[1] ?? 0;
      if (this.state.mode === 'calibration' || this.state.status === 'SHUTDOWN') {
        if (Math.abs(axisX) > 0.25) this.setMu(this.state.mu + axisX * 8 * dt);
        if (Math.abs(axisY) > 0.25) this.setSigma(this.state.sigma - axisY * 2.5 * dt);
        if (justPressed(0)) {
          if (this.state.status === 'SHUTDOWN') this.attemptRebootLine();
          else this.submitCalibration();
        }
      } else if (this.state.mode === 'liveline') {
        if (justPressed(0)) this.classifyLivePart('pass');
        if (justPressed(2)) this.classifyLivePart('warn');
        if (justPressed(1)) this.classifyLivePart('crit');
      }
    }

    this.lastGamepadBtns = gp.buttons.map((b) => b.pressed);
  }

  public step(dt: number): void {
    if (this.state.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.state.time += clampedDt;

    // Gentle living demo animation on title screen
    if (this.state.screen === 'title') {
      this.state.mu = 50 + Math.sin(this.state.time * 0.55) * 3.2;
      this.state.sigma = 2.0 + Math.cos(this.state.time * 0.42) * 0.55;
      this.state.activeBand = (Math.floor(this.state.time / 3.2) % 3 + 1) as SigmaBand;
    }

    // Decay flash effect
    if (this.state.flash.intensity > 0) {
      this.state.flash.intensity = Math.max(0, this.state.flash.intensity - clampedDt * 2.2);
    }

    // Feedback toast auto-hide
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= clampedDt;
      if (this.feedbackTimer <= 0) {
        this.feedbackBar.classList.add('hidden');
      }
    }

    // Auto-advance timer between challenges / live parts
    if (this.nextChallengeTimer > 0) {
      this.nextChallengeTimer -= clampedDt;
      if (this.nextChallengeTimer <= 0 && this.state.screen === 'playing' && this.state.status !== 'SHUTDOWN') {
        if (this.state.mode === 'calibration') {
          this.loadNextCalibration();
        } else if (this.state.mode === 'zscore') {
          this.loadNextZScore();
        } else if (this.state.mode === 'liveline') {
          this.spawnNextLivePart();
        }
      }
    }

    // Live Production Line part countdown
    if (
      this.state.screen === 'playing' &&
      this.state.mode === 'liveline' &&
      this.state.status !== 'SHUTDOWN' &&
      this.state.livePart &&
      !this.state.livePart.classified
    ) {
      this.state.livePart.age += clampedDt;
      if (this.state.livePart.age >= this.state.livePart.timeLimit) {
        this.state.livePart.classified = true;
        this.state.livePart.classificationResult = 'missed';
        this.applySafetyStrike(
          `Timeout! Bearing (z = ${formatSigned(this.state.livePart.z, 2)}) slipped past inspection.`
        );
      }
    }

    this.pollGamepad(clampedDt);
  }

  private loop = (nowMs: number): void => {
    const dt = (nowMs - this.lastFrameMs) / 1000;
    this.lastFrameMs = nowMs;
    this.step(dt);
    this.renderer.render(this.state);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private exposeHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.renderer.render(this.state);
      },
      pause: () => {
        this.state.paused = true;
      },
      resume: () => {
        this.state.paused = false;
      },
      startMode: (mode: GameMode) => {
        this.startMode(mode);
      },
    };
  }
}

new SigmaBandLab();
