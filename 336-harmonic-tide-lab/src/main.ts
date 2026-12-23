import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { RotaryKnob } from './knob';
import { OscilloscopeRenderer } from './oscilloscope';
import {
  clampParam,
  computePeriod,
  evaluateWaveMatch,
  formatEquation,
  PARAM_ORDER,
  PARAM_SPECS,
  STAGES,
  TOTAL_TARGET_MW,
} from './stages';
import { LabAudioEngine } from './synthAudio';
import type {
  GameScreen,
  GameStateSnapshot,
  ParamKey,
  StageConfig,
  StormState,
  WaveParams,
} from './types';

interface SavedProgress {
  bestScore: number;
  peakMW: number;
}

const SAVE_KEY = 'harmonic_tide_lab_progress_v1';
const LOCK_THRESHOLD = 0.955; // ~96% waveform match
const LOCK_HOLD_SECONDS = 1.0;

class HarmonicTideLab {
  private scope: OscilloscopeRenderer;
  private audio: LabAudioEngine;
  private knobs: Record<ParamKey, RotaryKnob>;

  // DOM references
  private titleOverlay: HTMLElement;
  private modalOverlay: HTMLElement;
  private modalTitle: HTMLElement;
  private modalSubtitle: HTMLElement;
  private modalStats: HTMLElement;
  private modalPrimaryBtn: HTMLButtonElement;
  private stageBadgeEl: HTMLElement;
  private stageSubtitleEl: HTMLElement;
  private energyTextEl: HTMLElement;
  private energyFillEl: HTMLElement;
  private scoreTextEl: HTMLElement;
  private livesEl: HTMLElement;
  private equationEl: HTMLElement;
  private periodBadgeEl: HTMLElement;
  private matchBadgeEl: HTMLElement;
  private matchFillEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private toneBtn: HTMLButtonElement;
  private bestRecordEl: HTMLElement;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private time = 0;
  private stageIndex = 0;
  private stageElapsed = 0;
  private score = 0;
  private lives = 3;
  private energyMW = 0;
  private bestScore = 0;
  private peakMW = 0;

  private player: WaveParams = { A: 1.0, B: 0.75, C: 0.0, D: 0.0 };
  private baseTarget: WaveParams = { A: 2.0, B: 1.0, C: 0.0, D: 0.0 };
  private target: WaveParams = { A: 2.0, B: 1.0, C: 0.0, D: 0.0 };

  private match = 0;
  private matchPercent = 0;
  private lockProgress = 0;
  private isLocked = false;

  private selectedParam: ParamKey = 'A';
  private activeParam: ParamKey | null = null;
  private activeParamTimer = 0;

  private storm: StormState = {
    enabled: false,
    cooldown: 12,
    phase: 'calm',
    warningTimer: 0,
    timeRemaining: 25,
    timeLimit: 25,
    intensity: 0,
    surgesStabilized: 0,
  };

  private rafId = 0;
  private lastTimestamp = 0;
  private gamepadCooldown = 0;

  constructor() {
    const canvas = document.getElementById('scope-canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error('Missing #scope-canvas');

    this.scope = new OscilloscopeRenderer(canvas);
    this.audio = new LabAudioEngine();

    // Grab HUD elements
    this.titleOverlay = this.mustEl('title-overlay');
    this.modalOverlay = this.mustEl('modal-overlay');
    this.modalTitle = this.mustEl('modal-title');
    this.modalSubtitle = this.mustEl('modal-subtitle');
    this.modalStats = this.mustEl('modal-stats');
    this.modalPrimaryBtn = this.mustEl('modal-primary-btn') as HTMLButtonElement;
    this.stageBadgeEl = this.mustEl('stage-badge');
    this.stageSubtitleEl = this.mustEl('stage-subtitle');
    this.energyTextEl = this.mustEl('energy-text');
    this.energyFillEl = this.mustEl('energy-fill');
    this.scoreTextEl = this.mustEl('score-text');
    this.livesEl = this.mustEl('lives-indicator');
    this.equationEl = this.mustEl('equation-display');
    this.periodBadgeEl = this.mustEl('period-badge');
    this.matchBadgeEl = this.mustEl('match-badge');
    this.matchFillEl = this.mustEl('match-fill');
    this.muteBtn = this.mustEl('btn-mute') as HTMLButtonElement;
    this.toneBtn = this.mustEl('btn-tone') as HTMLButtonElement;
    this.bestRecordEl = this.mustEl('best-record');

    // Create 4 tactile rotary knobs
    const knobDeck = this.mustEl('knob-deck');
    knobDeck.innerHTML = '';
    const knobMap = {} as Record<ParamKey, RotaryKnob>;
    for (const key of PARAM_ORDER) {
      knobMap[key] = new RotaryKnob(knobDeck, key, this.player[key], {
        onChange: (k, val, fromUser) => this.handleKnobChange(k, val, fromUser),
        onFocus: (k) => this.selectKnob(k),
      });
    }
    this.knobs = knobMap;
    this.selectKnob('A');

    this.bindUI();
    this.bindKeyboard();
    this.bindResize();
    this.registerWindowHandle();

    // Preload audio & saved records
    void this.audio.preload();
    void this.hydrateSavedProgress();

    this.loadStage(0, true);
    this.updateHUD();
    this.syncAudioButtons();
    this.startLoop();
  }

  private mustEl(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element #${id}`);
    return el;
  }

  private async hydrateSavedProgress(): Promise<void> {
    const saved = await loadState<SavedProgress>(SAVE_KEY, { bestScore: 0, peakMW: 0 });
    this.bestScore = Math.max(0, saved.bestScore || 0);
    this.peakMW = Math.max(0, saved.peakMW || 0);
    if (this.bestScore > 0) {
      this.bestRecordEl.textContent = `BEST SHIFT: ${this.bestScore.toLocaleString()} PTS · PEAK ${this.peakMW} MW`;
      this.bestRecordEl.classList.remove('is-hidden');
    }
  }

  private persistProgress(): void {
    const nextBest = Math.max(this.bestScore, this.score);
    const nextPeak = Math.max(this.peakMW, this.energyMW);
    if (nextBest > this.bestScore || nextPeak > this.peakMW) {
      this.bestScore = nextBest;
      this.peakMW = nextPeak;
      void saveState<SavedProgress>(SAVE_KEY, {
        bestScore: this.bestScore,
        peakMW: this.peakMW,
      });
    }
  }

  private bindUI(): void {
    const startBtn = this.mustEl('btn-start');
    startBtn.addEventListener('click', () => {
      this.startGame();
    });

    // Also allow tapping anywhere on the title overlay card's CTA or pressing Enter/Space
    this.modalPrimaryBtn.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playButtonClick();
      if (this.screen === 'stage_clear') {
        this.advanceStage();
      } else if (this.screen === 'victory' || this.screen === 'gameover') {
        this.startGame();
      }
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.toggleMute();
      this.syncAudioButtons();
    });

    this.toneBtn.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.toggleTone();
      this.audio.playButtonClick();
      this.syncAudioButtons();
    });

    // Update control copy for coarse touch pointers
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      const hintEl = document.getElementById('controls-hint');
      if (hintEl) {
        hintEl.textContent = 'Drag dials up/down or tap − / + to tune A, B, C, D';
      }
    }
  }

  private syncAudioButtons(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
    this.muteBtn.classList.toggle('is-muted', muted);

    const tone = this.audio.isToneEnabled();
    this.toneBtn.textContent = tone ? 'SYNTH: ON' : 'SYNTH: OFF';
    this.toneBtn.classList.toggle('is-muted', !tone);
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        this.audio.unlockAndStart();
        this.audio.toggleMute();
        this.syncAudioButtons();
        return;
      }
      if (e.code === 'KeyT') {
        this.audio.unlockAndStart();
        this.audio.toggleTone();
        this.syncAudioButtons();
        return;
      }

      if (this.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (
        (this.screen === 'stage_clear' || this.screen === 'victory' || this.screen === 'gameover') &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        this.modalPrimaryBtn.click();
        return;
      }

      if (this.screen !== 'playing') return;

      // Select active knob with 1-4
      if (e.code === 'Digit1') return this.selectKnob('A');
      if (e.code === 'Digit2') return this.selectKnob('B');
      if (e.code === 'Digit3') return this.selectKnob('C');
      if (e.code === 'Digit4') return this.selectKnob('D');

      // Direct Q/A, W/S, E/D, R/F bindings
      for (const key of PARAM_ORDER) {
        const spec = PARAM_SPECS[key];
        const step = e.shiftKey ? spec.fineStep : spec.step;
        if (spec.keysUp.includes(e.code)) {
          e.preventDefault();
          this.selectKnob(key);
          this.knobs[key].nudge(step);
          return;
        }
        if (spec.keysDown.includes(e.code)) {
          e.preventDefault();
          this.selectKnob(key);
          this.knobs[key].nudge(-step);
          return;
        }
      }

      // Arrow keys control currently selected knob
      if (e.code === 'ArrowUp' || e.code === 'ArrowRight') {
        e.preventDefault();
        const spec = PARAM_SPECS[this.selectedParam];
        this.knobs[this.selectedParam].nudge(e.shiftKey ? spec.fineStep : spec.step);
      } else if (e.code === 'ArrowDown' || e.code === 'ArrowLeft') {
        e.preventDefault();
        const spec = PARAM_SPECS[this.selectedParam];
        this.knobs[this.selectedParam].nudge(-(e.shiftKey ? spec.fineStep : spec.step));
      }
    });
  }

  private bindResize(): void {
    const onResize = () => this.scope.resize();
    window.addEventListener('resize', onResize);
  }

  private selectKnob(key: ParamKey): void {
    this.selectedParam = key;
    this.activeParam = key;
    this.activeParamTimer = 2.6;
    for (const k of PARAM_ORDER) {
      this.knobs[k].setSelected(k === key);
    }
  }

  private handleKnobChange(key: ParamKey, value: number, fromUser: boolean): void {
    if (fromUser) {
      this.audio.unlockAndStart();
    }
    this.player[key] = clampParam(key, value);
    this.activeParam = key;
    this.activeParamTimer = 2.8;

    if (fromUser) {
      const spec = PARAM_SPECS[key];
      const norm = (this.player[key] - spec.min) / (spec.max - spec.min);
      this.audio.playDialClick(norm - 0.5);
      if (navigator.vibrate) {
        navigator.vibrate(6);
      }
    }

    this.recomputeMatch();
    this.updateHUD();
  }

  startGame(): void {
    this.audio.unlockAndStart();
    this.audio.playButtonClick();
    this.score = 0;
    this.lives = 3;
    this.energyMW = 0;
    this.screen = 'playing';
    this.titleOverlay.classList.add('is-hidden');
    this.modalOverlay.classList.add('is-hidden');
    this.loadStage(0, false);
    this.updateHUD();
  }

  loadStage(index: number, silent = false): void {
    const clampedIndex = Math.max(0, Math.min(STAGES.length - 1, index));
    this.stageIndex = clampedIndex;
    const stage: StageConfig = STAGES[clampedIndex];

    this.stageElapsed = 0;
    this.lockProgress = 0;
    this.isLocked = false;
    this.player = { ...stage.initial };
    this.baseTarget = { ...stage.target };
    this.target = { ...stage.target };

    this.storm = {
      enabled: stage.hasStormSurge,
      cooldown: stage.surgeIntervalSec ?? 12,
      phase: 'calm',
      warningTimer: 0,
      timeRemaining: stage.surgeTimeLimitSec ?? 25,
      timeLimit: stage.surgeTimeLimitSec ?? 25,
      intensity: 0,
      surgesStabilized: 0,
    };

    for (const k of PARAM_ORDER) {
      this.knobs[k].setValue(this.player[k]);
    }

    this.recomputeMatch();
    if (!silent) {
      this.updateHUD();
    }
  }

  private advanceStage(): void {
    this.modalOverlay.classList.add('is-hidden');
    if (this.stageIndex + 1 < STAGES.length) {
      this.screen = 'playing';
      this.loadStage(this.stageIndex + 1);
    } else {
      this.showVictory();
    }
  }

  private recomputeMatch(): void {
    const res = evaluateWaveMatch(this.player, this.target);
    this.match = res.match;
    this.matchPercent = res.matchPercent;

    for (const k of PARAM_ORDER) {
      this.knobs[k].setLockStatus(res.paramStatus[k]);
    }
  }

  triggerStormNow(): void {
    if (this.screen !== 'playing') return;
    const stage = STAGES[this.stageIndex];
    this.storm.enabled = true;
    this.storm.phase = 'warning';
    this.storm.warningTimer = 2.2;
    this.storm.timeLimit = stage.surgeTimeLimitSec ?? 25;
    this.storm.timeRemaining = this.storm.timeLimit;
    this.audio.playStormAlert();
  }

  private applyStormDistortion(): void {
    const stage = STAGES[this.stageIndex];
    const delta = stage.surgeDelta ?? { A: 0.7, D: 0.5 };
    const sign = this.storm.surgesStabilized % 2 === 0 ? 1 : -1;

    this.target = {
      A: clampParam('A', this.baseTarget.A + (delta.A ?? 0.6) * (sign > 0 ? 1 : -0.6)),
      B: clampParam('B', this.baseTarget.B + (delta.B ?? 0) * sign),
      C: clampParam('C', this.baseTarget.C + (delta.C ?? 0.35) * sign),
      D: clampParam('D', this.baseTarget.D + (delta.D ?? 0.5) * sign),
    };
    this.lockProgress = Math.max(0, this.lockProgress - 0.5);
    this.recomputeMatch();
  }

  private completeStage(): void {
    const stage = STAGES[this.stageIndex];
    this.isLocked = true;
    this.energyMW = Math.min(TOTAL_TARGET_MW, this.energyMW + stage.energyRewardMW);

    // Calculate score: base + speed bonus + storm bonus
    const speedBonus = Math.max(0, Math.round((45 - this.stageElapsed) * 15));
    const stormBonus = stage.hasStormSurge ? 350 : 0;
    const stageScore = 500 + speedBonus + stormBonus;
    this.score += stageScore;
    this.persistProgress();

    this.audio.playPhaseLockChime();
    if (navigator.vibrate) {
      navigator.vibrate([20, 40, 35]);
    }

    const isLastStage = this.stageIndex + 1 >= STAGES.length;
    if (isLastStage) {
      this.showVictory();
    } else {
      this.screen = 'stage_clear';
      this.modalTitle.textContent = 'PHASE LOCKED';
      this.modalSubtitle.textContent = `${stage.name} stabilized — coastal turbines synced!`;
      this.modalStats.innerHTML = `
        <div class="stat-pill"><span>ENERGY GENERATED</span><strong>+${stage.energyRewardMW} MW</strong></div>
        <div class="stat-pill"><span>STAGE SCORE</span><strong>+${stageScore} PTS</strong></div>
        <div class="stat-pill"><span>GRID OUTPUT</span><strong>${this.energyMW} / ${TOTAL_TARGET_MW} MW</strong></div>
      `;
      this.modalPrimaryBtn.textContent = 'NEXT FREQUENCY →';
      this.modalOverlay.classList.remove('is-hidden');
    }
    this.updateHUD();
  }

  private showVictory(): void {
    this.screen = 'victory';
    this.modalTitle.textContent = 'COASTAL GRID ONLINE';
    this.modalSubtitle.textContent = 'All 6 tide & harmonic frequencies locked at full output.';
    this.modalStats.innerHTML = `
      <div class="stat-pill"><span>TOTAL ENERGY</span><strong>${this.energyMW} MW</strong></div>
      <div class="stat-pill"><span>FINAL SCORE</span><strong>${this.score.toLocaleString()} PTS</strong></div>
      <div class="stat-pill"><span>BEST SHIFT</span><strong>${this.bestScore.toLocaleString()} PTS</strong></div>
    `;
    this.modalPrimaryBtn.textContent = 'PLAY NEW SHIFT';
    this.modalOverlay.classList.remove('is-hidden');
    this.updateHUD();
  }

  private showGameOver(): void {
    this.screen = 'gameover';
    this.persistProgress();
    this.modalTitle.textContent = 'GRID BREAKERS TRIPPED';
    this.modalSubtitle.textContent = 'Rogue storm surges overloaded the coastal synthesizer.';
    this.modalStats.innerHTML = `
      <div class="stat-pill"><span>ENERGY PRODUCED</span><strong>${this.energyMW} MW</strong></div>
      <div class="stat-pill"><span>FINAL SCORE</span><strong>${this.score.toLocaleString()} PTS</strong></div>
      <div class="stat-pill"><span>REACHED</span><strong>STAGE ${this.stageIndex + 1}/${STAGES.length}</strong></div>
    `;
    this.modalPrimaryBtn.textContent = 'REBOOT STUDIO';
    this.modalOverlay.classList.remove('is-hidden');
    this.updateHUD();
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    if (this.gamepadCooldown > 0) return;

    const lb = pad.buttons[4]?.pressed;
    const rb = pad.buttons[5]?.pressed;
    if (lb || rb) {
      const idx = PARAM_ORDER.indexOf(this.selectedParam);
      const nextIdx = (idx + (rb ? 1 : -1) + PARAM_ORDER.length) % PARAM_ORDER.length;
      this.selectKnob(PARAM_ORDER[nextIdx]);
      this.gamepadCooldown = 0.22;
      return;
    }

    const axisY = -(pad.axes[1] || 0);
    const axisX = pad.axes[0] || 0;
    const up = pad.buttons[12]?.pressed || axisY > 0.45 || axisX > 0.55;
    const down = pad.buttons[13]?.pressed || axisY < -0.45 || axisX < -0.55;
    if (up || down) {
      const spec = PARAM_SPECS[this.selectedParam];
      this.knobs[this.selectedParam].nudge(up ? spec.step : -spec.step);
      this.gamepadCooldown = 0.11;
    }
  }

  step(dt: number): void {
    const safeDt = Math.max(0, Math.min(0.1, dt));
    this.time += safeDt;

    if (this.activeParamTimer > 0) {
      this.activeParamTimer = Math.max(0, this.activeParamTimer - safeDt);
    }

    if (this.screen === 'title') {
      // Gentle living wave demo on CRT behind the title card
      this.player = {
        A: 1.9 + Math.sin(this.time * 0.7) * 0.45,
        B: 1.35 + Math.cos(this.time * 0.45) * 0.25,
        C: Math.sin(this.time * 0.5) * 1.1,
        D: Math.sin(this.time * 0.6) * 0.35,
      };
      this.target = {
        A: 2.0,
        B: 1.35,
        C: Math.sin(this.time * 0.5 - 0.35) * 1.1,
        D: 0.0,
      };
      this.audio.updateLiveTone(false, this.player, this.target, 0.5, 0);
      return;
    }

    if (this.screen !== 'playing') {
      this.audio.updateLiveTone(false, this.player, this.target, this.match, 0);
      return;
    }

    this.stageElapsed += safeDt;
    this.pollGamepad(safeDt);

    // Storm surge hazard state machine
    if (this.storm.enabled && !this.isLocked) {
      if (this.storm.phase === 'calm') {
        this.storm.intensity = Math.max(0, this.storm.intensity - safeDt * 1.5);
        this.storm.cooldown -= safeDt;
        if (this.storm.cooldown <= 0) {
          this.storm.phase = 'warning';
          this.storm.warningTimer = 2.4;
          this.audio.playStormAlert();
        }
      } else if (this.storm.phase === 'warning') {
        this.storm.intensity = Math.min(0.45, this.storm.intensity + safeDt * 0.35);
        this.storm.warningTimer -= safeDt;
        if (this.storm.warningTimer <= 0) {
          this.storm.phase = 'active';
          this.storm.timeRemaining = this.storm.timeLimit;
          this.storm.intensity = 1.0;
          this.applyStormDistortion();
          this.audio.playStormAlert();
        }
      } else if (this.storm.phase === 'active') {
        this.storm.intensity = 0.55 + Math.sin(this.time * 7) * 0.2;
        this.storm.timeRemaining -= safeDt;
        if (this.storm.timeRemaining <= 0) {
          // Breaker trips!
          this.lives = Math.max(0, this.lives - 1);
          this.audio.playBreakerTrip();
          if (this.lives <= 0) {
            this.showGameOver();
            return;
          }
          // Calm down briefly before next surge
          this.storm.phase = 'calm';
          this.storm.cooldown = STAGES[this.stageIndex].surgeIntervalSec ?? 12;
          this.storm.intensity = 0;
          this.target = { ...this.baseTarget };
          this.recomputeMatch();
          this.updateHUD();
        }
      }
    } else {
      this.storm.intensity = Math.max(0, this.storm.intensity - safeDt * 2.0);
    }

    // Phase-lock stability accumulation
    if (!this.isLocked) {
      if (this.match >= LOCK_THRESHOLD) {
        this.lockProgress = Math.min(1, this.lockProgress + safeDt / LOCK_HOLD_SECONDS);
        if (this.lockProgress >= 1) {
          if (this.storm.phase === 'active') {
            this.storm.surgesStabilized += 1;
          }
          this.completeStage();
          return;
        }
      } else {
        this.lockProgress = Math.max(0, this.lockProgress - safeDt * 1.4);
      }
    }

    this.audio.updateLiveTone(true, this.player, this.target, this.match, this.storm.intensity);
  }

  private renderFrame(): void {
    const stage = STAGES[this.stageIndex];
    this.scope.render({
      time: this.time,
      player: this.player,
      target: this.target,
      match: this.match,
      lockProgress: this.lockProgress,
      isLocked: this.isLocked,
      activeParam: this.activeParam,
      activeParamTimer: this.activeParamTimer,
      storm: this.storm,
      stageLabel: stage.name,
      stageCategory: stage.category,
      isTitleDemo: this.screen === 'title',
    });
  }

  private updateHUD(): void {
    document.getElementById('lab-shell')?.classList.toggle('is-title-screen', this.screen === 'title');
    const stage = STAGES[this.stageIndex];
    this.stageBadgeEl.textContent = `STAGE ${stage.id}/${STAGES.length} · ${stage.name.toUpperCase()}`;
    this.stageSubtitleEl.textContent = stage.subtitle;

    this.energyTextEl.textContent = `${this.energyMW} / ${TOTAL_TARGET_MW} MW`;
    const mwPct = Math.min(100, (this.energyMW / TOTAL_TARGET_MW) * 100);
    this.energyFillEl.style.width = `${mwPct.toFixed(1)}%`;

    this.scoreTextEl.textContent = `${this.score.toLocaleString()}`;

    // Breaker LEDs (lives)
    let ledsHtml = '';
    for (let i = 0; i < 3; i++) {
      const alive = i < this.lives;
      ledsHtml += `<span class="breaker-led ${alive ? 'is-on' : 'is-tripped'}" title="Grid Breaker ${i + 1}"></span>`;
    }
    this.livesEl.innerHTML = ledsHtml;

    // Live equation & period readout
    const eqStr = formatEquation(this.player);
    this.equationEl.textContent = eqStr;
    const period = computePeriod(this.player.B);
    this.periodBadgeEl.textContent = `T = 2π/B = ${period.toFixed(2)}`;
    const mobileEq = document.getElementById('mobile-eq-pill');
    if (mobileEq) {
      mobileEq.textContent = `${eqStr} · ${this.matchPercent}%`;
    }

    // Match percentage
    this.matchBadgeEl.textContent = `${this.matchPercent}% MATCH`;
    this.matchBadgeEl.classList.toggle('is-locked', this.match >= LOCK_THRESHOLD);
    this.matchBadgeEl.classList.toggle('is-close', this.match >= 0.78 && this.match < LOCK_THRESHOLD);
    this.matchFillEl.style.width = `${this.matchPercent}%`;
  }

  private startLoop(): void {
    const tick = (ts: number) => {
      if (this.lastTimestamp === 0) this.lastTimestamp = ts;
      const dt = (ts - this.lastTimestamp) / 1000;
      this.lastTimestamp = ts;

      if (!this.paused) {
        this.step(dt);
      }
      this.renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getSnapshot(): GameStateSnapshot {
    const stage = STAGES[this.stageIndex];
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      stageIndex: this.stageIndex,
      stageName: stage.name,
      energyMW: this.energyMW,
      targetEnergyMW: TOTAL_TARGET_MW,
      matchPercent: this.matchPercent,
      lockProgress: Math.round(this.lockProgress * 100) / 100,
      isLocked: this.isLocked,
      stormPhase: this.storm.phase,
      player: { ...this.player },
      target: { ...this.target },
      muted: this.audio.isMuted(),
      toneEnabled: this.audio.isToneEnabled(),
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.renderFrame();
        self.updateHUD();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
        self.lastTimestamp = 0;
      },
      setParam(key: ParamKey, value: number): void {
        self.knobs[key].setValue(value);
        self.handleKnobChange(key, value, false);
      },
      startGame(): void {
        self.startGame();
      },
      loadStage(index: number): void {
        self.screen = 'playing';
        document.getElementById('lab-shell')?.classList.remove('is-title-screen');
        self.titleOverlay.classList.add('is-hidden');
        self.modalOverlay.classList.add('is-hidden');
        self.loadStage(index);
      },
      triggerStormNow(): void {
        self.triggerStormNow();
      },
    };
  }
}

function boot(): void {
  const startApp = () => {
    new HarmonicTideLab();
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startApp, startApp);
  } else {
    startApp();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
