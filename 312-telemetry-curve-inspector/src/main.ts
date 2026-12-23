import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { createMissions, createSlopeChallenge } from './missions';
import { fitAllModels } from './regression';
import { TelemetryRenderer } from './renderer';
import type {
  AlienState,
  GameHandle,
  MissionConfig,
  MissionStats,
  ModelType,
  RegressionResult,
  ScreenState,
} from './types';

interface PersistedData {
  highScore: number;
}

const SAVE_KEY = 'telemetry_curve_inspector_v1';
const MODEL_ORDER: ModelType[] = ['linear', 'quadratic', 'exponential'];

class TelemetryGame {
  private canvas: HTMLCanvasElement;
  private renderer: TelemetryRenderer;
  private audio = new GameAudio();

  private screen: ScreenState = 'title';
  private paused = false;
  private runVariant = 0;
  private missions: MissionConfig[] = createMissions(0);
  private missionIndex = 0;
  private regressions: Record<ModelType, RegressionResult>;
  private selectedModel: ModelType = 'linear';
  private prevResult: RegressionResult | null = null;
  private modelBlend = 1;
  private rejectedModels = new Set<ModelType>();
  private raidTriggeredForMission = new Set<number>();

  private score = 0;
  private highScore = 0;
  private lives = 3;
  private streak = 0;
  private stats: MissionStats = {
    validated: 0,
    mismatchesRejected: 0,
    aliensFed: 0,
    mistakes: 0,
  };

  private alien: AlienState = {
    active: false,
    mood: 'hungry',
    reason: '',
    challenge: null,
    enterProgress: 0,
    happyTimer: 0,
    hiccupTimer: 0,
    scramblePhase: 0,
  };

  private time = 0;
  private flashAlpha = 0;
  private flashColor = '#34f5a5';
  private toastTimer = 0;
  private transitionTimer = 0;
  private lastRafTime = 0;
  private rafId = 0;
  private gamepadCooldown = 0;

  // DOM refs
  private topBar = document.getElementById('top-bar') as HTMLElement;
  private controlDock = document.getElementById('control-dock') as HTMLElement;
  private monitorStage = document.getElementById('monitor-stage') as HTMLElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private gameoverOverlay = document.getElementById('gameover-overlay') as HTMLElement;
  private feedbackToast = document.getElementById('feedback-toast') as HTMLElement;

  private missionCodeEl = document.getElementById('mission-code') as HTMLElement;
  private missionProgressEl = document.getElementById('mission-progress') as HTMLElement;
  private missionTitleEl = document.getElementById('mission-title') as HTMLElement;
  private hudLivesEl = document.getElementById('hud-lives') as HTMLElement;
  private hudStreakEl = document.getElementById('hud-streak') as HTMLElement;
  private hudScoreEl = document.getElementById('hud-score') as HTMLElement;
  private muteLabelEl = document.getElementById('mute-label') as HTMLElement;

  private readoutEqEl = document.getElementById('readout-equation') as HTMLElement;
  private readoutR2El = document.getElementById('readout-r2') as HTMLElement;
  private readoutREl = document.getElementById('readout-r') as HTMLElement;
  private barR2El = document.getElementById('bar-r2') as HTMLElement;
  private barREl = document.getElementById('bar-r') as HTMLElement;

  private modelButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.model-btn')
  );
  private btnReject = document.getElementById('btn-reject') as HTMLButtonElement;
  private btnValidate = document.getElementById('btn-validate') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private alienCard = document.getElementById('alien-card') as HTMLElement;
  private alienReasonEl = document.getElementById('alien-reason') as HTMLElement;
  private slopeP1El = document.getElementById('slope-p1') as HTMLElement;
  private slopeP2El = document.getElementById('slope-p2') as HTMLElement;
  private slopeHintEl = document.getElementById('slope-hint') as HTMLElement;
  private slopeChoicesEl = document.getElementById('slope-choices') as HTMLElement;
  private slopeForm = document.getElementById('slope-form') as HTMLFormElement;
  private slopeInput = document.getElementById('slope-input') as HTMLInputElement;

  private titleBestEl = document.getElementById('title-best-score') as HTMLElement;
  private debriefKickerEl = document.getElementById('debrief-kicker') as HTMLElement;
  private debriefHeadingEl = document.getElementById('debrief-heading') as HTMLElement;
  private debriefRankEl = document.getElementById('debrief-rank') as HTMLElement;
  private finalScoreEl = document.getElementById('final-score') as HTMLElement;
  private finalBestEl = document.getElementById('final-best') as HTMLElement;
  private finalValidatedEl = document.getElementById('final-validated') as HTMLElement;
  private finalAliensEl = document.getElementById('final-aliens') as HTMLElement;

  constructor() {
    this.canvas = document.getElementById('telemetry-canvas') as HTMLCanvasElement;
    this.renderer = new TelemetryRenderer(this.canvas);
    this.regressions = fitAllModels(
      this.missions[0].points,
      this.missions[0].trueModel
    );
    this.selectedModel = this.missions[0].initialModel;

    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateStorage();
    this.updateMuteLabel();
    this.syncUi();

    this.lastRafTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateStorage(): Promise<void> {
    try {
      const saved = await loadState<PersistedData>(SAVE_KEY, { highScore: 0 });
      if (saved && typeof saved.highScore === 'number') {
        this.highScore = Math.max(this.highScore, saved.highScore);
        this.syncTitleBest();
      }
    } catch {
      // ignore storage errors
    }
  }

  private persistHighScore(): void {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      saveState<PersistedData>(SAVE_KEY, { highScore: this.highScore }).catch(() => {});
    }
  }

  private syncTitleBest(): void {
    if (this.highScore > 0) {
      this.titleBestEl.textContent = `BEST TELEMETRY SCORE: ${this.highScore}`;
    } else {
      this.titleBestEl.textContent = '';
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
    });

    this.btnStart.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startNewRun();
    });

    this.btnReplay.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.runVariant++;
      this.startNewRun();
    });

    this.btnMute.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    for (const btn of this.modelButtons) {
      btn.addEventListener('click', () => {
        const model = btn.dataset.model as ModelType | undefined;
        if (model) this.selectModel(model);
      });
    }

    this.btnReject.addEventListener('click', () => this.rejectModel());
    this.btnValidate.addEventListener('click', () => this.validateModel());

    this.slopeForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const raw = this.slopeInput.value.trim();
      if (!raw) return;
      // Support fraction input like "6/3" or "-3/2" as well as decimals!
      let parsed = Number.NaN;
      if (raw.includes('/')) {
        const [a, b] = raw.split('/').map((s) => Number(s.trim()));
        if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) {
          parsed = a / b;
        }
      } else {
        parsed = Number(raw);
      }
      if (Number.isFinite(parsed)) {
        this.submitSlope(parsed);
      }
    });

    window.addEventListener('keydown', (ev) => {
      if (this.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        void this.audio.unlockAndStartBgm();
        this.startNewRun();
        return;
      }
      if (this.screen === 'gameover' && ev.key === 'Enter') {
        ev.preventDefault();
        this.runVariant++;
        this.startNewRun();
        return;
      }
      if (this.screen !== 'playing') return;

      if (ev.key === 'm' || ev.key === 'M') {
        if (document.activeElement !== this.slopeInput) {
          this.audio.toggleMute();
          this.updateMuteLabel();
        }
        return;
      }

      if (this.alien.active) {
        if (document.activeElement !== this.slopeInput && /^[0-9.\-/]$/.test(ev.key)) {
          this.slopeInput.focus();
        }
        return;
      }

      if (ev.key === '1') this.selectModel('linear');
      else if (ev.key === '2') this.selectModel('quadratic');
      else if (ev.key === '3') this.selectModel('exponential');
      else if (ev.key === 'r' || ev.key === 'R') this.rejectModel();
      else if (ev.key === 'v' || ev.key === 'V' || ev.key === 'Enter') this.validateModel();
    });
  }

  private updateMuteLabel(): void {
    this.muteLabelEl.textContent = this.audio.isMuted() ? 'MUTED' : 'SFX ON';
  }

  private startNewRun(): void {
    this.screen = 'playing';
    this.missions = createMissions(this.runVariant);
    this.missionIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.stats = {
      validated: 0,
      mismatchesRejected: 0,
      aliensFed: 0,
      mistakes: 0,
    };
    this.transitionTimer = 0;
    this.dismissAlien(true);
    this.loadMission(0);

    this.titleOverlay.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.topBar.classList.remove('hidden');
    this.controlDock.classList.remove('hidden');
    const ticker = document.getElementById('ticker-strip');
    if (ticker) ticker.classList.remove('hidden');

    this.showToast(this.currentMission().briefing, 'good', 4.5);
    this.syncUi();
  }

  private currentMission(): MissionConfig {
    return this.missions[Math.min(this.missionIndex, this.missions.length - 1)];
  }

  private loadMission(index: number): void {
    this.missionIndex = index;
    const m = this.currentMission();
    this.regressions = fitAllModels(m.points, m.trueModel);
    this.selectedModel = m.initialModel;
    this.prevResult = null;
    this.modelBlend = 1;
    this.rejectedModels.clear();
    this.syncUi();

    // Proactive gremlin raid on specific mismatch missions so every player meets Zorp!
    if (m.gremlinRaid && !this.raidTriggeredForMission.has(m.id)) {
      this.raidTriggeredForMission.add(m.id);
      this.triggerAlien('Zorp popped out of the mismatch alarm!');
    }
  }

  selectModel(model: ModelType): void {
    if (this.screen !== 'playing' || this.alien.active || this.transitionTimer > 0) return;
    if (this.selectedModel === model) return;

    this.prevResult = this.regressions[this.selectedModel];
    this.selectedModel = model;
    this.modelBlend = 0;
    this.audio.playToggle();
    this.syncUi();
  }

  rejectModel(): void {
    if (this.screen !== 'playing' || this.alien.active || this.transitionTimer > 0) return;

    const m = this.currentMission();
    const res = this.regressions[this.selectedModel];

    if (res.isPatterned) {
      if (this.rejectedModels.has(this.selectedModel)) {
        this.showToast('Already rejected! Try another candidate model.', 'warn', 2.0);
        this.audio.playClick();
        return;
      }
      this.rejectedModels.add(this.selectedModel);
      this.stats.mismatchesRejected++;
      this.streak++;
      const bonus = 150 + this.streak * 25;
      this.score += bonus;
      this.persistHighScore();
      this.audio.playRejectGood();
      this.triggerFlash('#ffb020');
      this.renderer.spawnBurst(0.75, 0.45, '#ffb020', 18);
      this.showToast(
        `MISMATCH REJECTED! +${bonus} — Switch to a better-fitting model.`,
        'warn',
        2.6
      );

      // Automatically cycle to next non-rejected model for smooth flow
      const next = MODEL_ORDER.find((k) => !this.rejectedModels.has(k));
      if (next && next !== this.selectedModel) {
        this.prevResult = res;
        this.selectedModel = next;
        this.modelBlend = 0;
      }
      this.syncUi();
    } else {
      // Wrongly rejected a valid model!
      this.handleMistake(`You rejected the true ${m.trueModel.toUpperCase()} model!`);
    }
  }

  validateModel(): void {
    if (this.screen !== 'playing' || this.alien.active || this.transitionTimer > 0) return;

    const m = this.currentMission();
    const res = this.regressions[this.selectedModel];

    if (!res.isPatterned) {
      this.stats.validated++;
      this.streak++;
      const bonus = 300 + this.streak * 50;
      this.score += bonus;
      this.persistHighScore();
      this.audio.playValidate();
      this.triggerFlash('#34f5a5');
      this.renderer.spawnBurst(0.5, 0.45, '#34f5a5', 28);
      this.showToast(
        `MODEL VALIDATED! ${m.trueModel.toUpperCase()} confirmed (+${bonus})`,
        'good',
        2.0
      );
      this.transitionTimer = 1.45;
      this.syncUi();
    } else {
      this.handleMistake(
        `${this.selectedModel.toUpperCase()} residuals form a ${res.patternLabel}!`
      );
    }
  }

  private handleMistake(reason: string): void {
    this.stats.mistakes++;
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);
    this.audio.playMismatch();
    this.triggerFlash('#ff5b69');
    this.renderer.spawnBurst(0.75, 0.48, '#ff5b69', 22);

    if (this.lives <= 0) {
      this.showToast('CONSOLE INTEGRITY CRITICAL! Mission aborted.', 'alert', 2.4);
      this.endRun(false);
      return;
    }

    this.triggerAlien(reason);
    this.syncUi();
  }

  private triggerAlien(reason: string): void {
    const m = this.currentMission();
    const seed = m.id * 1009 + this.stats.aliensFed * 37 + this.stats.mistakes * 13 + 7;
    const challenge = createSlopeChallenge(m.points, seed);

    this.alien = {
      active: true,
      mood: 'hungry',
      reason,
      challenge,
      enterProgress: 0,
      happyTimer: 0,
      hiccupTimer: 0,
      scramblePhase: 0,
    };

    this.audio.playAlienChirp();
    this.renderAlienCard();
    this.alienCard.classList.remove('hidden');
    this.slopeInput.value = '';
    this.syncUi();
  }

  private renderAlienCard(): void {
    const ch = this.alien.challenge;
    if (!ch) return;
    this.alienReasonEl.textContent = this.alien.reason;
    this.slopeP1El.textContent = `P1(${ch.p1.x}, ${ch.p1.y})`;
    this.slopeP2El.textContent = `P2(${ch.p2.x}, ${ch.p2.y})`;

    if (ch.hintShown) {
      this.slopeHintEl.textContent = `rise = ${ch.rise}, run = ${ch.run}`;
      this.slopeHintEl.classList.remove('hidden');
    } else {
      this.slopeHintEl.classList.add('hidden');
    }

    this.slopeChoicesEl.innerHTML = '';
    for (const val of ch.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slope-choice-btn';
      btn.textContent = String(val);
      btn.addEventListener('click', () => this.submitSlope(val));
      this.slopeChoicesEl.appendChild(btn);
    }
  }

  submitSlope(value: number): void {
    if (!this.alien.active || !this.alien.challenge || this.alien.happyTimer > 0) return;

    const ch = this.alien.challenge;
    ch.attempts++;

    if (Math.abs(value - ch.answer) < 0.015) {
      this.alien.mood = 'happy';
      this.alien.happyTimer = 0.95;
      this.stats.aliensFed++;
      const bonus = ch.attempts === 1 ? 200 : 120;
      this.score += bonus;
      this.persistHighScore();
      this.audio.playAlienMunch();
      this.triggerFlash('#34f5a5');
      this.renderer.spawnBurst(0.82, 0.55, '#34f5a5', 24);
      this.showToast(`ZORP FED! Slope m = ${ch.answer} (+${bonus})`, 'good', 2.2);
      this.slopeInput.value = '';
      this.syncUi();
    } else {
      this.alien.mood = 'hiccup';
      this.alien.hiccupTimer = 0.7;
      ch.hintShown = true;
      this.audio.playMismatch();
      this.renderAlienCard();
      this.showToast('Zorp hiccupped! Check rise / run = (y₂ − y₁) / (x₂ − x₁).', 'warn', 2.2);
    }
  }

  private dismissAlien(immediate = false): void {
    this.alien.active = false;
    this.alien.challenge = null;
    this.alien.happyTimer = 0;
    this.alien.hiccupTimer = 0;
    this.alienCard.classList.add('hidden');
    if (!immediate) {
      this.syncUi();
    }
  }

  private endRun(victory: boolean): void {
    this.screen = 'gameover';
    this.dismissAlien(true);
    this.persistHighScore();

    if (victory) {
      this.audio.playMissionComplete();
      this.debriefKickerEl.textContent = 'TELEMETRY LOG COMPLETE';
      this.debriefHeadingEl.textContent = 'ALL SENSORS CALIBRATED';
    } else {
      this.debriefKickerEl.textContent = 'CONSOLE LOCKOUT';
      this.debriefHeadingEl.textContent = 'DIAGNOSTIC SHIFT ENDED';
    }

    const rank =
      victory && this.stats.mistakes === 0
        ? 'CHIEF FLIGHT STATISTICIAN'
        : victory
          ? 'SENIOR TELEMETRY ANALYST'
          : 'JUNIOR RESIDUAL INSPECTOR';

    this.debriefRankEl.textContent = rank;
    this.finalScoreEl.textContent = String(this.score);
    this.finalBestEl.textContent = String(this.highScore);
    this.finalValidatedEl.textContent = `${this.stats.validated} / ${this.missions.length}`;
    this.finalAliensEl.textContent = String(this.stats.aliensFed);

    this.gameoverOverlay.classList.remove('hidden');
    this.syncTitleBest();
    this.syncUi();
  }

  private triggerFlash(color: string): void {
    this.flashColor = color;
    this.flashAlpha = 1;
  }

  private showToast(text: string, variant: 'good' | 'warn' | 'alert', duration = 2.4): void {
    this.feedbackToast.textContent = text;
    this.feedbackToast.className = `feedback-toast ${variant}`;
    this.toastTimer = duration;
  }

  private scrambleDigits(text: string): string {
    const glyphs = '0123456789?#$%';
    const phase = Math.floor(this.alien.scramblePhase * 12);
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (/[0-9]/.test(ch)) {
        out += glyphs[(i * 5 + phase) % glyphs.length];
      } else {
        out += ch;
      }
    }
    return out;
  }

  private syncUi(): void {
    const m = this.currentMission();
    const res = this.regressions[this.selectedModel];

    this.missionCodeEl.textContent = m.code;
    this.missionProgressEl.textContent = `MISSION ${this.missionIndex + 1} / ${this.missions.length}`;
    this.missionTitleEl.textContent = `${m.title} — ${m.subtitle}`;

    this.hudLivesEl.textContent = '●'.repeat(this.lives) + '○'.repeat(Math.max(0, 3 - this.lives));
    this.hudLivesEl.style.color = this.lives <= 1 ? '#ff5b69' : '#34f5a5';
    this.hudStreakEl.textContent = String(this.streak);
    this.hudScoreEl.textContent = String(this.score);

    // Model selector buttons
    for (const btn of this.modelButtons) {
      const model = btn.dataset.model as ModelType;
      btn.classList.toggle('active', model === this.selectedModel);
      const isRej = this.rejectedModels.has(model);
      btn.classList.toggle('rejected', isRej);
      const stamp = btn.querySelector('.reject-stamp');
      if (stamp) stamp.classList.toggle('hidden', !isRej);
      btn.disabled = this.alien.active || this.transitionTimer > 0;
    }

    this.btnReject.disabled = this.alien.active || this.transitionTimer > 0;
    this.btnValidate.disabled = this.alien.active || this.transitionTimer > 0;

    // Correlation & equation readouts (scrambled while Zorp is active!)
    const scrambled = this.alien.active && this.alien.happyTimer <= 0;
    const eqText = scrambled ? this.scrambleDigits(res.equation) : res.equation;
    const r2Text = scrambled ? this.scrambleDigits(res.r2.toFixed(3)) : res.r2.toFixed(3);
    const rSigned = (res.r >= 0 ? '+' : '') + res.r.toFixed(3);
    const rText = scrambled ? this.scrambleDigits(rSigned) : rSigned;

    this.readoutEqEl.textContent = eqText;
    this.readoutEqEl.classList.toggle('scrambled', scrambled);
    this.readoutR2El.textContent = r2Text;
    this.readoutR2El.classList.toggle('scrambled', scrambled);
    this.readoutREl.textContent = rText;
    this.readoutREl.classList.toggle('scrambled', scrambled);

    this.barR2El.style.width = `${Math.round(res.r2 * 100)}%`;
    this.barREl.style.width = `${Math.round(Math.abs(res.r) * 100)}%`;

    this.syncWindowHandle();
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    if (this.screen === 'title' && pad.buttons[0]?.pressed) {
      this.gamepadCooldown = 0.35;
      void this.audio.unlockAndStartBgm();
      this.startNewRun();
      return;
    }
    if (this.screen !== 'playing' || this.alien.active) return;

    if (pad.buttons[4]?.pressed || pad.axes[0] < -0.6) {
      this.gamepadCooldown = 0.25;
      const idx = (MODEL_ORDER.indexOf(this.selectedModel) + 2) % 3;
      this.selectModel(MODEL_ORDER[idx]);
    } else if (pad.buttons[5]?.pressed || pad.axes[0] > 0.6) {
      this.gamepadCooldown = 0.25;
      const idx = (MODEL_ORDER.indexOf(this.selectedModel) + 1) % 3;
      this.selectModel(MODEL_ORDER[idx]);
    } else if (pad.buttons[0]?.pressed) {
      this.gamepadCooldown = 0.35;
      this.validateModel();
    } else if (pad.buttons[1]?.pressed) {
      this.gamepadCooldown = 0.35;
      this.rejectModel();
    }
  }

  step(dt: number): void {
    if (this.paused) return;
    const clamped = Math.min(dt, 0.1);
    this.time += clamped;

    if (this.modelBlend < 1) {
      this.modelBlend = Math.min(1, this.modelBlend + clamped * 5.5);
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - clamped * 2.2);
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= clamped;
      if (this.toastTimer <= 0) {
        this.feedbackToast.textContent = this.currentMission().briefing;
        this.feedbackToast.className = 'feedback-toast';
      }
    }

    if (this.transitionTimer > 0) {
      this.transitionTimer -= clamped;
      if (this.transitionTimer <= 0) {
        if (this.missionIndex + 1 < this.missions.length) {
          this.loadMission(this.missionIndex + 1);
          this.showToast(this.currentMission().briefing, 'good', 3.0);
        } else {
          this.endRun(true);
        }
      }
    }

    if (this.alien.active) {
      this.alien.enterProgress = Math.min(1, this.alien.enterProgress + clamped * 3.2);
      this.alien.scramblePhase += clamped;

      if (this.alien.happyTimer > 0) {
        this.alien.happyTimer -= clamped;
        if (this.alien.happyTimer <= 0) {
          this.dismissAlien();
        }
      } else if (this.alien.hiccupTimer > 0) {
        this.alien.hiccupTimer -= clamped;
        if (this.alien.hiccupTimer <= 0) {
          this.alien.mood = 'hungry';
        }
      }

      // Refresh scrambled readout digits smoothly while alien is hungry
      if (this.alien.active && this.alien.happyTimer <= 0) {
        const res = this.regressions[this.selectedModel];
        this.readoutEqEl.textContent = this.scrambleDigits(res.equation);
        this.readoutR2El.textContent = this.scrambleDigits(res.r2.toFixed(3));
        const rSigned = (res.r >= 0 ? '+' : '') + res.r.toFixed(3);
        this.readoutREl.textContent = this.scrambleDigits(rSigned);
      }
    }

    // Subtle animated demo model cycling on the title screen
    if (this.screen === 'title') {
      const demoIdx = Math.floor(this.time / 3.2) % 3;
      const demoModel = MODEL_ORDER[demoIdx];
      if (demoModel !== this.selectedModel) {
        this.prevResult = this.regressions[this.selectedModel];
        this.selectedModel = demoModel;
        this.modelBlend = 0;
      }
    }

    this.pollGamepad(clamped);
    this.renderer.updateParticles(clamped);
    this.renderFrame();
    this.syncWindowHandle();
  }

  private renderFrame(): void {
    const rect = this.monitorStage.getBoundingClientRect();
    const stageRect =
      rect.width > 50 && rect.height > 50
        ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
        : { left: 16, top: 64, width: window.innerWidth - 32, height: window.innerHeight - 140 };

    this.renderer.render({
      mission: this.currentMission(),
      selectedModel: this.selectedModel,
      result: this.regressions[this.selectedModel],
      prevResult: this.prevResult,
      modelBlend: this.modelBlend,
      alien: this.alien,
      time: this.time,
      flashAlpha: this.flashAlpha,
      flashColor: this.flashColor,
      stageRect,
      isTitle: this.screen === 'title',
    });
  }

  private loop = (now: number): void => {
    const dt = (now - this.lastRafTime) / 1000;
    this.lastRafTime = now;
    this.step(Math.max(0, dt));
    this.rafId = requestAnimationFrame(this.loop);
  };

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        streak: this.streak,
        missionIndex: this.missionIndex,
        missionCount: this.missions.length,
        selectedModel: this.selectedModel,
        trueModel: this.currentMission().trueModel,
        alienActive: this.alien.active,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastRafTime = performance.now();
      },
      selectModel: (model: ModelType) => this.selectModel(model),
      validateModel: () => this.validateModel(),
      rejectModel: () => this.rejectModel(),
      submitSlope: (val: number) => this.submitSlope(val),
    };
    window.game = handle;
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.score;
    window.game.state.highScore = this.highScore;
    window.game.state.lives = this.lives;
    window.game.state.streak = this.streak;
    window.game.state.missionIndex = this.missionIndex;
    window.game.state.missionCount = this.missions.length;
    window.game.state.selectedModel = this.selectedModel;
    window.game.state.trueModel = this.currentMission().trueModel;
    window.game.state.alienActive = this.alien.active;
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue if fonts fail
    }
  }
  new TelemetryGame();
}

void boot();
