import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audio';
import { ConsoleRenderer, type VisualTelemetry } from './canvasRenderer';
import {
  buildShiftDeck,
  getStationDeck,
  pickSpikeOverride,
} from './challenges';
import type {
  BusRouting,
  ChallengeKind,
  ConverterChallenge,
  GameStateSnapshot,
  MixerChallenge,
  SaveData,
  ScreenState,
  SolverChallenge,
  SpikeOverride,
  StationMode,
  StudioChallenge,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  shiftsCompleted: 0,
  muted: false,
};

const MAX_LIVES = 4;

class DecibelLogConsoleApp {
  private audio: StudioAudio;
  private renderer: ConsoleRenderer;

  private screen: ScreenState = 'title';
  private mode: StationMode = 'shift';
  private shift = 1;
  private deck: StudioChallenge[] = buildShiftDeck(1);
  private stageIndex = 0;

  private score = 0;
  private highScore = 0;
  private bestStreak = 0;
  private shiftsCompleted = 0;
  private streak = 0;
  private lives = MAX_LIVES;
  private calibratedCount = 0;
  private mistakes = 0;

  private paused = false;
  private spikeActive = false;
  private spikeOverride: SpikeOverride = pickSpikeOverride(0);
  private spikeCounter = 0;
  private showHint = false;
  private feedbackMsg = '';
  private feedbackKind: 'neutral' | 'ok' | 'err' = 'neutral';

  // Interactive station input states
  private convInputStr = '';
  private convFaderIndex = 0;

  private mixerCoeffs: number[] = [0, 0, 0];
  private mixerRoutings: BusRouting[] = ['num', 'num', 'num'];

  private solverInputStr = '';
  private solverFaderIndex = 0;
  // Map candidate id -> 'valid' | 'discard' | 'unset'
  private solverCandidateChoices: Record<string, 'valid' | 'discard' | 'unset'> = {};
  private solverRevealedChecks: Record<string, boolean> = {};

  private telemetry: VisualTelemetry = {
    time: 0,
    spikeActive: false,
    spikeFlash: 0,
    successFlash: 0,
    faderEnergy: 0.45,
    targetEnergy: 0.5,
    channelLevels: [0.35, 0.45, 0.3],
    paused: false,
  };

  private lastRafTime = 0;
  private rafId = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  // Cached DOM references
  private hudShiftEl!: HTMLElement;
  private hudScoreEl!: HTMLElement;
  private hudStreakEl!: HTMLElement;
  private hudLivesEl!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private modeButtons!: NodeListOf<HTMLButtonElement>;

  private studioShell!: HTMLElement;
  private titleOverlay!: HTMLElement;
  private gameOverOverlay!: HTMLElement;
  private spikeBanner!: HTMLElement;
  private spikePromptEl!: HTMLElement;
  private spikeOptionsEl!: HTMLElement;

  private stationBadgeEl!: HTMLElement;
  private challengeTitleEl!: HTMLElement;
  private telemetryTextEl!: HTMLElement;
  private stageBodyEl!: HTMLElement;
  private feedbackEl!: HTMLElement;
  private hintBoxEl!: HTMLElement;

  constructor() {
    this.audio = new StudioAudio(false);
    const bgCanvas = document.getElementById('bgCanvas') as HTMLCanvasElement;
    const scopeCanvas = document.getElementById('scopeCanvas') as HTMLCanvasElement | null;
    this.renderer = new ConsoleRenderer(bgCanvas, scopeCanvas);

    this.bindDom();
    this.loadChallenge(this.deck[0]);
    this.hydrateSave();
    this.bindEvents();
    this.registerWindowHandle();
    this.syncHud();
    this.startLoop();
  }

  private bindDom(): void {
    this.studioShell = document.getElementById('studioShell')!;
    this.hudShiftEl = document.getElementById('hudShift')!;
    this.hudScoreEl = document.getElementById('hudScore')!;
    this.hudStreakEl = document.getElementById('hudStreak')!;
    this.hudLivesEl = document.getElementById('hudLives')!;
    this.muteBtn = document.getElementById('muteBtn') as HTMLButtonElement;
    this.modeButtons = document.querySelectorAll<HTMLButtonElement>('.mode-tab');

    this.titleOverlay = document.getElementById('titleOverlay')!;
    this.gameOverOverlay = document.getElementById('gameOverOverlay')!;
    this.spikeBanner = document.getElementById('spikeBanner')!;
    this.spikePromptEl = document.getElementById('spikePrompt')!;
    this.spikeOptionsEl = document.getElementById('spikeOptions')!;

    this.stationBadgeEl = document.getElementById('stationBadge')!;
    this.challengeTitleEl = document.getElementById('challengeTitle')!;
    this.telemetryTextEl = document.getElementById('telemetryText')!;
    this.stageBodyEl = document.getElementById('stageBody')!;
    this.feedbackEl = document.getElementById('feedbackBar')!;
    this.hintBoxEl = document.getElementById('hintBox')!;
  }

  private async hydrateSave(): Promise<void> {
    try {
      const saved = await loadState<SaveData>('decibel_console_save', DEFAULT_SAVE);
      if (saved && typeof saved === 'object') {
        this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
        this.bestStreak = Number.isFinite(saved.bestStreak) ? saved.bestStreak : 0;
        this.shiftsCompleted = Number.isFinite(saved.shiftsCompleted) ? saved.shiftsCompleted : 0;
        if (typeof saved.muted === 'boolean') {
          this.audio.setMuted(saved.muted);
          this.updateMuteLabel();
        }
      }
    } catch {
      // ignore storage errors
    }

    const titleBest = document.getElementById('titleBestScore');
    if (titleBest) {
      titleBest.textContent = this.highScore > 0 ? `BEST: ${this.highScore}` : 'STUDIO READY';
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        decibel_console_save: this.buildSaveData(),
      }),
      { intervalMs: 12000 },
    );
  }

  private buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.score),
      bestStreak: Math.max(this.bestStreak, this.streak),
      shiftsCompleted: this.shiftsCompleted,
      muted: this.audio.isMuted(),
    };
  }

  private persistSave(): void {
    this.highScore = Math.max(this.highScore, this.score);
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    void saveState('decibel_console_save', this.buildSaveData());
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    const startBtn = document.getElementById('startShiftBtn') as HTMLButtonElement;
    startBtn?.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playSwitchToggle(true);
      this.startShift('shift');
    });

    document.querySelectorAll<HTMLButtonElement>('.title-station-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playSwitchToggle(true);
        const m = (btn.dataset.mode as StationMode) || 'shift';
        this.startShift(m);
      });
    });

    const restartBtn = document.getElementById('restartShiftBtn') as HTMLButtonElement;
    restartBtn?.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playSwitchToggle(true);
      this.startShift(this.mode);
    });

    const nextShiftBtn = document.getElementById('nextShiftBtn') as HTMLButtonElement;
    nextShiftBtn?.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playSwitchToggle(true);
      this.shift += 1;
      this.startShift(this.mode, true);
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.updateMuteLabel();
      if (!muted) {
        void this.audio.unlockAndStartBgm();
      }
      this.persistSave();
    });

    this.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playSwitchToggle(true);
        const m = (btn.dataset.mode as StationMode) || 'shift';
        this.selectMode(m);
      });
    });

    const hintBtn = document.getElementById('hintBtn') as HTMLButtonElement;
    hintBtn?.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playKeyPress();
      this.showHint = !this.showHint;
      this.renderHintBox();
    });

    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
  }

  private updateMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.muteBtn.classList.toggle('is-muted', muted);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        void this.audio.unlockAndStartBgm();
        this.startShift('shift');
      }
      return;
    }

    if (this.screen === 'gameover') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.startShift(this.mode);
      }
      return;
    }

    // Active gameplay keyboard controls
    if (this.spikeActive) {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        this.attemptSpikeOverride(Number(e.key));
      }
      return;
    }

    const ch = this.currentChallenge();
    if (ch.kind === 'converter' || (ch.kind === 'solver' && ch.subType === 'direct')) {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.submitCurrentChallenge();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        this.backspaceInput();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.nudgePrimaryFader(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.nudgePrimaryFader(-1);
      } else if (/^[0-9\-eE]$/.test(e.key)) {
        e.preventDefault();
        this.appendInputChar(e.key.toLowerCase());
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      this.submitCurrentChallenge();
    }
  }

  public startShift(mode: StationMode = 'shift', keepProgress = false): void {
    this.mode = mode;
    this.screen = 'playing';
    this.spikeActive = false;
    this.audio.stopSpikeSiren();
    this.spikeBanner.classList.add('hidden');
    this.stageBodyEl.classList.remove('hidden');
    this.titleOverlay.classList.add('hidden');
    this.gameOverOverlay.classList.add('hidden');
    this.studioShell.classList.remove('hidden');

    if (!keepProgress) {
      this.shift = 1;
      this.score = 0;
      this.streak = 0;
      this.lives = MAX_LIVES;
      this.calibratedCount = 0;
      this.mistakes = 0;
    } else {
      this.lives = Math.min(MAX_LIVES, this.lives + 1);
    }

    this.deck = mode === 'shift' ? buildShiftDeck(this.shift) : getStationDeck(mode);
    this.stageIndex = 0;
    this.loadChallenge(this.deck[0]);
    this.syncHud();
    this.renderer.resize();
  }

  public selectMode(mode: StationMode): void {
    this.mode = mode;
    this.spikeActive = false;
    this.audio.stopSpikeSiren();
    this.spikeBanner.classList.add('hidden');
    this.stageBodyEl.classList.remove('hidden');
    if (this.screen !== 'playing') {
      this.startShift(mode);
      return;
    }
    this.deck = mode === 'shift' ? buildShiftDeck(this.shift) : getStationDeck(mode);
    this.stageIndex = 0;
    this.loadChallenge(this.deck[0]);
    this.syncHud();
  }

  private currentChallenge(): StudioChallenge {
    return this.deck[this.stageIndex % this.deck.length];
  }

  private loadChallenge(ch: StudioChallenge): void {
    this.showHint = false;
    this.feedbackMsg = '';
    this.feedbackKind = 'neutral';

    if (ch.kind === 'converter') {
      this.convFaderIndex = 0;
      this.convInputStr = String(ch.faderStops[0]);
      this.telemetry.faderEnergy = 0.25;
    } else if (ch.kind === 'mixer') {
      this.mixerCoeffs = ch.channels.map((c) => c.initialCoeff);
      this.mixerRoutings = ch.channels.map((c) => c.initialRouting);
      this.updateMixerTelemetry();
    } else if (ch.kind === 'solver') {
      if (ch.subType === 'direct' && ch.faderStops) {
        this.solverFaderIndex = 0;
        this.solverInputStr = String(ch.faderStops[0]);
        this.telemetry.faderEnergy = 0.3;
      } else if (ch.candidates) {
        this.solverCandidateChoices = {};
        this.solverRevealedChecks = {};
        for (const c of ch.candidates) {
          this.solverCandidateChoices[c.id] = 'unset';
          this.solverRevealedChecks[c.id] = false;
        }
        this.telemetry.faderEnergy = 0.45;
      }
    }

    this.renderChallenge();
    this.renderHintBox();
    this.renderFeedback();
    this.syncHud();
  }

  private syncHud(): void {
    const ch = this.currentChallenge();
    const shiftLabel =
      this.mode === 'shift'
        ? `SHIFT ${this.shift} • ${this.stageIndex + 1}/${this.deck.length}`
        : `${ch.kind.toUpperCase()} • ${this.stageIndex + 1}/${this.deck.length}`;
    this.hudShiftEl.textContent = shiftLabel;
    this.hudScoreEl.textContent = String(this.score);
    this.hudStreakEl.textContent = `${this.streak}x`;
    this.hudLivesEl.innerHTML = Array.from({ length: MAX_LIVES }, (_, i) =>
      `<span class="life-led ${i < this.lives ? 'on' : 'off'}"></span>`,
    ).join('');

    this.modeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === this.mode);
    });
  }

  private renderHintBox(): void {
    const ch = this.currentChallenge();
    if (this.showHint) {
      this.hintBoxEl.textContent = `STUDIO TIP: ${ch.hint}`;
      this.hintBoxEl.classList.remove('hidden');
    } else {
      this.hintBoxEl.classList.add('hidden');
    }
  }

  private renderFeedback(): void {
    this.feedbackEl.textContent = this.feedbackMsg || 'ADJUST CONSOLE FADERS & PRESS CALIBRATE';
    this.feedbackEl.className = `feedback-bar ${this.feedbackKind}`;
  }

  private renderChallenge(): void {
    const ch = this.currentChallenge();
    const badgeMap: Record<ChallengeKind, string> = {
      converter: 'STATION 01 // SCALE-COMPRESSION CONVERTER',
      mixer: 'STATION 02 // CHANNEL LAW MIXER',
      solver: 'STATION 03 // SEISMIC & GROWTH SOLVER',
    };
    this.stationBadgeEl.textContent = badgeMap[ch.kind];
    this.challengeTitleEl.textContent = ch.title;

    if (ch.kind === 'converter') {
      this.telemetryTextEl.textContent = ch.telemetryLabel;
      this.renderConverterUi(ch);
    } else if (ch.kind === 'mixer') {
      this.telemetryTextEl.textContent = `${ch.lawTag} — ${ch.instruction}`;
      this.renderMixerUi(ch);
    } else {
      this.telemetryTextEl.textContent = ch.telemetryLabel;
      this.renderSolverUi(ch);
    }
  }

  private renderConverterUi(ch: ConverterChallenge): void {
    const val = this.convInputStr || '?';
    const bExp = ch.missingField === 'b' ? `<span class="slot-missing">${val}</span>` : ch.baseLabel;
    const yExp = ch.missingField === 'y' ? `<span class="slot-missing">${val}</span>` : ch.expLabel;
    const xExp = ch.missingField === 'x' ? `<span class="slot-missing">${val}</span>` : ch.argLabel;

    const expForm = `${bExp}<sup>${yExp}</sup> = ${xExp}`;
    const logForm =
      ch.baseLabel === 'e' && ch.missingField !== 'b'
        ? `ln(${xExp}) = ${yExp}`
        : `log<sub>${bExp}</sub>(${xExp}) = ${yExp}`;

    const leftExpr = ch.promptMode === 'exp-to-log' ? expForm : logForm;
    const rightExpr = ch.promptMode === 'exp-to-log' ? logForm : expForm;
    const dirLabel = ch.promptMode === 'exp-to-log' ? 'EXP -> LOG COMPRESSION' : 'LOG -> EXP EXPANSION';

    const stopsHtml = ch.faderStops
      .map(
        (s, idx) =>
          `<button type="button" class="fader-stop-btn ${idx === this.convFaderIndex ? 'active' : ''}" data-stop-idx="${idx}">${s}</button>`,
      )
      .join('');

    const pct = ch.faderStops.length > 1 ? (this.convFaderIndex / (ch.faderStops.length - 1)) * 100 : 50;

    this.stageBodyEl.innerHTML = `
      <div class="converter-layout">
        <div class="oled-bridge">
          <div class="bridge-tag">${dirLabel} &nbsp;|&nbsp; ${ch.scaleReadout}</div>
          <div class="bridge-equations">
            <div class="eq-pill">${leftExpr}</div>
            <div class="eq-arrow">&hArr;</div>
            <div class="eq-pill active-target">${rightExpr}</div>
          </div>
        </div>

        <div class="converter-controls">
          <div class="h-fader-panel">
            <div class="fader-header">
              <span>LOG SCALE FADER (${ch.missingField.toUpperCase()})</span>
              <span class="fader-readout" id="convReadout">${val}</span>
            </div>
            <div class="h-fader-track" id="convFaderTrack" role="slider" aria-label="Logarithm scale fader">
              <div class="h-fader-groove"></div>
              <div class="h-fader-fill" style="width:${pct}%"></div>
              <div class="h-fader-thumb" id="convFaderThumb" style="left:${pct}%">
                <div class="thumb-line"></div>
              </div>
            </div>
            <div class="fader-stops">${stopsHtml}</div>
          </div>

          <div class="keypad-panel">
            <div class="keypad-grid">
              ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0', 'e']
                .map((k) => `<button type="button" class="key-btn" data-key="${k}">${k}</button>`)
                .join('')}
            </div>
            <div class="keypad-actions">
              <button type="button" class="action-btn secondary" id="clearKeyBtn">CLR</button>
              <button type="button" class="action-btn primary" id="calibrateBtn">CALIBRATE</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire horizontal brushed-aluminum fader drag + stop buttons
    const track = document.getElementById('convFaderTrack')!;
    const setFromClientX = (clientX: number) => {
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const idx = Math.round(ratio * (ch.faderStops.length - 1));
      if (idx !== this.convFaderIndex) {
        this.convFaderIndex = idx;
        this.convInputStr = String(ch.faderStops[idx]);
        this.telemetry.faderEnergy = 0.2 + ratio * 0.72;
        this.audio.playFaderClick(ratio);
        this.renderConverterUi(ch);
      }
    };

    track.addEventListener('pointerdown', (e) => {
      void this.audio.unlockAndStartBgm();
      track.setPointerCapture(e.pointerId);
      setFromClientX(e.clientX);
    });
    track.addEventListener('pointermove', (e) => {
      if (e.buttons > 0 || e.pressure > 0) {
        setFromClientX(e.clientX);
      }
    });

    this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.fader-stop-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        const idx = Number(btn.dataset.stopIdx);
        this.convFaderIndex = idx;
        this.convInputStr = String(ch.faderStops[idx]);
        const ratio = ch.faderStops.length > 1 ? idx / (ch.faderStops.length - 1) : 0.5;
        this.telemetry.faderEnergy = 0.2 + ratio * 0.72;
        this.audio.playFaderClick(ratio);
        this.renderConverterUi(ch);
      });
    });

    this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.key-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        const k = btn.dataset.key || '';
        this.appendInputChar(k);
      });
    });

    document.getElementById('clearKeyBtn')?.addEventListener('click', () => {
      this.audio.playKeyPress();
      this.convInputStr = '';
      this.renderConverterUi(ch);
    });

    document.getElementById('calibrateBtn')?.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.submitCurrentChallenge();
    });
  }

  private renderMixerUi(ch: MixerChallenge): void {
    const minC = ch.mode === 'expand' ? -4 : 0;
    const maxC = 4;
    const previewHtml = this.buildMixerPreviewHtml(ch);

    const stripsHtml = ch.channels
      .map((chan, i) => {
        const coeff = this.mixerCoeffs[i];
        const routing = this.mixerRoutings[i];
        const norm = (coeff - minC) / (maxC - minC);
        const bottomPct = norm * 100;
        const ledLevel = Math.min(100, (Math.abs(coeff) / 4) * 100);
        const signedDisplay =
          ch.mode === 'expand' ? (coeff > 0 ? `+${coeff}` : `${coeff}`) : `^${coeff}`;

        const routingHtml =
          ch.mode === 'condense'
            ? `
              <div class="routing-switch">
                <button type="button" class="route-btn ${routing === 'num' ? 'active-num' : ''}" data-ch="${i}" data-route="num">NUM &times;</button>
                <button type="button" class="route-btn ${routing === 'den' ? 'active-den' : ''}" data-ch="${i}" data-route="den">DEN &divide;</button>
              </div>
            `
            : `<div class="strip-sign-badge ${coeff > 0 ? 'pos' : coeff < 0 ? 'neg' : 'zero'}">${
                coeff > 0 ? '+ ADD' : coeff < 0 ? '- SUB' : 'MUTED'
              }</div>`;

        return `
          <div class="channel-strip">
            <div class="strip-header">
              <span class="strip-name">${chan.label}</span>
              <span class="strip-val">${signedDisplay}</span>
            </div>
            <div class="strip-body">
              <div class="strip-led-bar">
                <div class="strip-led-fill ${coeff < 0 || routing === 'den' ? 'amber' : 'green'}" style="height:${ledLevel}%"></div>
              </div>
              <div class="v-fader-track" data-vtrack="${i}">
                <div class="v-fader-groove"></div>
                <div class="v-fader-thumb" style="bottom: calc(${bottomPct}% - 12px)">
                  <div class="v-thumb-line"></div>
                </div>
              </div>
              <div class="strip-nudges">
                <button type="button" class="nudge-btn" data-nudge-ch="${i}" data-delta="1">+</button>
                <button type="button" class="nudge-btn" data-nudge-ch="${i}" data-delta="-1">&minus;</button>
              </div>
            </div>
            ${routingHtml}
          </div>
        `;
      })
      .join('');

    this.stageBodyEl.innerHTML = `
      <div class="mixer-layout">
        <div class="mixer-bus-row">
          <div class="bus-oled">
            <div class="bus-label">TARGET MASTER BUS (${ch.mode.toUpperCase()})</div>
            <div class="bus-expr">${ch.targetHtml}</div>
          </div>
          <div class="bus-oled live">
            <div class="bus-label">YOUR CONSOLE OUTPUT</div>
            <div class="bus-expr">${previewHtml}</div>
          </div>
        </div>

        <div class="mixer-desk-row">
          <div class="channel-strips">${stripsHtml}</div>
          <div class="mixer-master-col">
            <div class="law-card">
              <div class="law-title">${ch.lawTag}</div>
              <div class="law-formula">log(AB) = log A + log B</div>
              <div class="law-formula">log(A/B) = log A &minus; log B</div>
              <div class="law-formula">log(A<sup>k</sup>) = k&middot;log A</div>
            </div>
            <button type="button" class="action-btn primary master-cal-btn" id="calibrateBtn">CALIBRATE MIX</button>
          </div>
        </div>
      </div>
    `;

    // Wire vertical faders
    this.stageBodyEl.querySelectorAll<HTMLElement>('.v-fader-track').forEach((track) => {
      const idx = Number(track.dataset.vtrack);
      const updateFromY = (clientY: number) => {
        const rect = track.getBoundingClientRect();
        const ratio = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
        const val = Math.round(minC + ratio * (maxC - minC));
        if (val !== this.mixerCoeffs[idx]) {
          this.mixerCoeffs[idx] = val;
          this.updateMixerTelemetry();
          this.audio.playFaderClick(ratio);
          this.renderMixerUi(ch);
        }
      };

      track.addEventListener('pointerdown', (e) => {
        void this.audio.unlockAndStartBgm();
        track.setPointerCapture(e.pointerId);
        updateFromY(e.clientY);
      });
      track.addEventListener('pointermove', (e) => {
        if (e.buttons > 0 || e.pressure > 0) {
          updateFromY(e.clientY);
        }
      });
    });

    // Wire nudge buttons
    this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.nudge-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        const idx = Number(btn.dataset.nudgeCh);
        const delta = Number(btn.dataset.delta);
        const next = Math.max(minC, Math.min(maxC, this.mixerCoeffs[idx] + delta));
        if (next !== this.mixerCoeffs[idx]) {
          this.mixerCoeffs[idx] = next;
          this.updateMixerTelemetry();
          this.audio.playFaderClick((next - minC) / (maxC - minC));
          this.renderMixerUi(ch);
        }
      });
    });

    // Wire NUM / DEN switches
    this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.route-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        const idx = Number(btn.dataset.ch);
        const route = btn.dataset.route as BusRouting;
        if (this.mixerRoutings[idx] !== route) {
          this.mixerRoutings[idx] = route;
          this.audio.playSwitchToggle(route === 'num');
          this.renderMixerUi(ch);
        }
      });
    });

    document.getElementById('calibrateBtn')?.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.submitCurrentChallenge();
    });
  }

  private buildMixerPreviewHtml(ch: MixerChallenge): string {
    const logFn = ch.baseDisplay === 'e' ? 'ln' : `log<sub>${ch.baseDisplay}</sub>`;
    if (ch.mode === 'expand') {
      const terms: string[] = [];
      ch.channels.forEach((c, i) => {
        const k = this.mixerCoeffs[i];
        if (k === 0) return;
        const absK = Math.abs(k);
        const coeffStr = absK === 1 ? '' : `${absK}&middot;`;
        const body = `${coeffStr}${logFn}(${c.symbol})`;
        if (terms.length === 0) {
          terms.push(k < 0 ? `&minus;${body}` : body);
        } else {
          terms.push(k < 0 ? ` &minus; ${body}` : ` + ${body}`);
        }
      });
      return terms.length > 0 ? terms.join('') : '0 (SLIDE CHANNELS)';
    }

    // Condense mode
    const numParts: string[] = [];
    const denParts: string[] = [];
    ch.channels.forEach((c, i) => {
      const k = this.mixerCoeffs[i];
      if (k <= 0) return;
      const factor = k === 1 ? c.symbol : `${c.symbol}<sup>${k}</sup>`;
      if (this.mixerRoutings[i] === 'num') numParts.push(factor);
      else denParts.push(factor);
    });

    if (numParts.length === 0 && denParts.length === 0) {
      return `${logFn}(1)`;
    }
    const numStr = numParts.length > 0 ? numParts.join('&middot;') : '1';
    if (denParts.length === 0) {
      return `${logFn}(${numStr})`;
    }
    const denStr = denParts.join('&middot;');
    return `${logFn}(<span class="frac"><span class="frac-num">${numStr}</span><span class="frac-den">${denStr}</span></span>)`;
  }

  private renderSolverUi(ch: SolverChallenge): void {
    if (ch.subType === 'extraneous' && ch.candidates) {
      const cardsHtml = ch.candidates
        .map((c) => {
          const choice = this.solverCandidateChoices[c.id] || 'unset';
          const checked = this.solverRevealedChecks[c.id];
          return `
            <div class="candidate-card ${choice === 'valid' ? 'is-valid' : choice === 'discard' ? 'is-discard' : ''}">
              <div class="cand-top">
                <span class="cand-val">${c.display}</span>
                <button type="button" class="domain-probe-btn" data-probe="${c.id}">
                  ${checked ? 'PROBED' : 'TEST DOMAIN'}
                </button>
              </div>
              <div class="cand-domain ${checked ? 'revealed' : ''}">
                ${checked ? c.domainCheck : 'Check if all log args > 0'}
              </div>
              <div class="cand-switches">
                <button type="button" class="cand-btn valid-btn ${choice === 'valid' ? 'active' : ''}" data-cand="${c.id}" data-choice="valid">
                  LOCK VALID
                </button>
                <button type="button" class="cand-btn discard-btn ${choice === 'discard' ? 'active' : ''}" data-cand="${c.id}" data-choice="discard">
                  DISCARD EXTRANEOUS
                </button>
              </div>
            </div>
          `;
        })
        .join('');

      this.stageBodyEl.innerHTML = `
        <div class="solver-layout">
          <div class="oled-bridge">
            <div class="bridge-tag">DOMAIN SAFETY CHECK // DISCARD ANY ARGUMENT &le; 0</div>
            <div class="solver-eq-main">${ch.equationHtml}</div>
          </div>
          <div class="candidates-row">${cardsHtml}</div>
          <div class="solver-footer-row">
            <span class="solver-note">${ch.instruction}</span>
            <button type="button" class="action-btn primary" id="calibrateBtn">CALIBRATE FILTER</button>
          </div>
        </div>
      `;

      this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.domain-probe-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          void this.audio.unlockAndStartBgm();
          const cid = btn.dataset.probe!;
          this.solverRevealedChecks[cid] = true;
          this.audio.playKeyPress();
          this.renderSolverUi(ch);
        });
      });

      this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.cand-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          void this.audio.unlockAndStartBgm();
          const cid = btn.dataset.cand!;
          const choice = btn.dataset.choice as 'valid' | 'discard';
          this.solverCandidateChoices[cid] = choice;
          if (choice === 'discard') {
            this.audio.playDiscardSnap();
          } else {
            this.audio.playSwitchToggle(true);
          }
          this.renderSolverUi(ch);
        });
      });

      document.getElementById('calibrateBtn')?.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        this.submitCurrentChallenge();
      });
      return;
    }

    // Direct equation solver
    const stops = ch.faderStops || [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const val = this.solverInputStr || '?';
    const pct = stops.length > 1 ? (this.solverFaderIndex / (stops.length - 1)) * 100 : 50;
    const stopsHtml = stops
      .map(
        (s, idx) =>
          `<button type="button" class="fader-stop-btn ${idx === this.solverFaderIndex ? 'active' : ''}" data-stop-idx="${idx}">${s}</button>`,
      )
      .join('');

    this.stageBodyEl.innerHTML = `
      <div class="converter-layout">
        <div class="oled-bridge">
          <div class="bridge-tag">SOLVE FOR x // ${ch.instruction}</div>
          <div class="solver-eq-main">${ch.equationHtml} &nbsp;&nbsp;&rArr;&nbsp;&nbsp; x = <span class="slot-missing">${val}</span></div>
        </div>

        <div class="converter-controls">
          <div class="h-fader-panel">
            <div class="fader-header">
              <span>SOLUTION FADER (x)</span>
              <span class="fader-readout">${val}</span>
            </div>
            <div class="h-fader-track" id="solverFaderTrack">
              <div class="h-fader-groove"></div>
              <div class="h-fader-fill" style="width:${pct}%"></div>
              <div class="h-fader-thumb" style="left:${pct}%">
                <div class="thumb-line"></div>
              </div>
            </div>
            <div class="fader-stops">${stopsHtml}</div>
          </div>

          <div class="keypad-panel">
            <div class="keypad-grid">
              ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0', '.']
                .map((k) => `<button type="button" class="key-btn" data-key="${k}">${k}</button>`)
                .join('')}
            </div>
            <div class="keypad-actions">
              <button type="button" class="action-btn secondary" id="clearKeyBtn">CLR</button>
              <button type="button" class="action-btn primary" id="calibrateBtn">CALIBRATE</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const track = document.getElementById('solverFaderTrack')!;
    const setFromClientX = (clientX: number) => {
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const idx = Math.round(ratio * (stops.length - 1));
      if (idx !== this.solverFaderIndex) {
        this.solverFaderIndex = idx;
        this.solverInputStr = String(stops[idx]);
        this.telemetry.faderEnergy = 0.25 + ratio * 0.7;
        this.audio.playFaderClick(ratio);
        this.renderSolverUi(ch);
      }
    };

    track.addEventListener('pointerdown', (e) => {
      void this.audio.unlockAndStartBgm();
      track.setPointerCapture(e.pointerId);
      setFromClientX(e.clientX);
    });
    track.addEventListener('pointermove', (e) => {
      if (e.buttons > 0 || e.pressure > 0) setFromClientX(e.clientX);
    });

    this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.fader-stop-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        const idx = Number(btn.dataset.stopIdx);
        this.solverFaderIndex = idx;
        this.solverInputStr = String(stops[idx]);
        const ratio = stops.length > 1 ? idx / (stops.length - 1) : 0.5;
        this.telemetry.faderEnergy = 0.25 + ratio * 0.7;
        this.audio.playFaderClick(ratio);
        this.renderSolverUi(ch);
      });
    });

    this.stageBodyEl.querySelectorAll<HTMLButtonElement>('.key-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void this.audio.unlockAndStartBgm();
        this.appendInputChar(btn.dataset.key || '');
      });
    });

    document.getElementById('clearKeyBtn')?.addEventListener('click', () => {
      this.audio.playKeyPress();
      this.solverInputStr = '';
      this.renderSolverUi(ch);
    });

    document.getElementById('calibrateBtn')?.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.submitCurrentChallenge();
    });
  }

  private appendInputChar(char: string): void {
    const ch = this.currentChallenge();
    this.audio.playKeyPress();
    if (ch.kind === 'converter') {
      if (char === 'e') {
        this.convInputStr = 'e';
      } else if (char === '-') {
        this.convInputStr = this.convInputStr.startsWith('-')
          ? this.convInputStr.slice(1)
          : `-${this.convInputStr.replace(/^e$/, '')}`;
      } else {
        const cleaned = this.convInputStr === 'e' ? '' : this.convInputStr;
        if (cleaned.length < 7) {
          this.convInputStr = cleaned + char;
        }
      }
      this.renderConverterUi(ch);
    } else if (ch.kind === 'solver' && ch.subType === 'direct') {
      if (char === '-') {
        this.solverInputStr = this.solverInputStr.startsWith('-')
          ? this.solverInputStr.slice(1)
          : `-${this.solverInputStr}`;
      } else if (this.solverInputStr.length < 6) {
        this.solverInputStr += char;
      }
      this.renderSolverUi(ch);
    }
  }

  private backspaceInput(): void {
    const ch = this.currentChallenge();
    this.audio.playKeyPress();
    if (ch.kind === 'converter') {
      this.convInputStr = this.convInputStr.slice(0, -1);
      this.renderConverterUi(ch);
    } else if (ch.kind === 'solver' && ch.subType === 'direct') {
      this.solverInputStr = this.solverInputStr.slice(0, -1);
      this.renderSolverUi(ch);
    }
  }

  private nudgePrimaryFader(delta: number): void {
    const ch = this.currentChallenge();
    if (ch.kind === 'converter') {
      const next = Math.max(0, Math.min(ch.faderStops.length - 1, this.convFaderIndex + delta));
      if (next !== this.convFaderIndex) {
        this.convFaderIndex = next;
        this.convInputStr = String(ch.faderStops[next]);
        this.audio.playFaderClick(next / Math.max(1, ch.faderStops.length - 1));
        this.renderConverterUi(ch);
      }
    } else if (ch.kind === 'solver' && ch.subType === 'direct' && ch.faderStops) {
      const next = Math.max(0, Math.min(ch.faderStops.length - 1, this.solverFaderIndex + delta));
      if (next !== this.solverFaderIndex) {
        this.solverFaderIndex = next;
        this.solverInputStr = String(ch.faderStops[next]);
        this.audio.playFaderClick(next / Math.max(1, ch.faderStops.length - 1));
        this.renderSolverUi(ch);
      }
    }
  }

  private updateMixerTelemetry(): void {
    const levels: [number, number, number] = [
      Math.min(1, Math.abs(this.mixerCoeffs[0] || 0) / 4 + 0.15),
      Math.min(1, Math.abs(this.mixerCoeffs[1] || 0) / 4 + 0.15),
      Math.min(1, Math.abs(this.mixerCoeffs[2] || 0) / 4 + 0.15),
    ];
    this.telemetry.channelLevels = levels;
    this.telemetry.faderEnergy = (levels[0] + levels[1] + levels[2]) / 3;
  }

  public submitCurrentChallenge(): void {
    if (this.screen !== 'playing' || this.spikeActive) return;

    const ch = this.currentChallenge();
    let isCorrect = false;

    if (ch.kind === 'converter') {
      const raw = this.convInputStr.trim().toLowerCase();
      if (ch.answer === 'e') {
        isCorrect = raw === 'e';
      } else {
        const parsed = Number(raw);
        isCorrect = raw.length > 0 && Number.isFinite(parsed) && Math.abs(parsed - ch.answer) < 1e-6;
      }
    } else if (ch.kind === 'mixer') {
      isCorrect = ch.channels.every((spec, idx) => {
        const coeffOk = this.mixerCoeffs[idx] === spec.targetCoeff;
        if (ch.mode === 'expand') return coeffOk;
        // In condense mode, if targetCoeff is 0, routing doesn't matter
        return coeffOk && (spec.targetCoeff === 0 || this.mixerRoutings[idx] === spec.targetRouting);
      });
    } else if (ch.kind === 'solver') {
      if (ch.subType === 'extraneous' && ch.candidates) {
        isCorrect = ch.candidates.every((c) => {
          const choice = this.solverCandidateChoices[c.id];
          return c.isExtraneous ? choice === 'discard' : choice === 'valid';
        });
      } else if (ch.subType === 'direct' && ch.answer !== undefined) {
        const raw = this.solverInputStr.trim();
        const parsed = Number(raw);
        isCorrect = raw.length > 0 && Number.isFinite(parsed) && Math.abs(parsed - ch.answer) < 1e-6;
      }
    }

    if (isCorrect) {
      this.handleSuccess();
    } else {
      this.triggerFalseSeismicSpike();
    }
  }

  private handleSuccess(): void {
    this.streak += 1;
    this.calibratedCount += 1;
    const points = 100 + Math.min(this.streak - 1, 8) * 25;
    this.score += points;
    this.telemetry.successFlash = 1.0;

    this.audio.playCalibrateSuccess(this.streak);
    this.renderer.spawnCalibrationBurst(true);
    this.feedbackMsg = `CALIBRATED! +${points} PTS (STREAK ${this.streak}x)`;
    this.feedbackKind = 'ok';
    this.renderFeedback();
    this.persistSave();

    // Advance stage cleanly
    if (this.stageIndex + 1 >= this.deck.length) {
      if (this.mode === 'shift') {
        this.shiftsCompleted += 1;
        this.persistSave();
        this.openSummaryModal(true);
      } else {
        // Loop station deck with fresh cycle
        this.stageIndex = 0;
        this.loadChallenge(this.deck[0]);
        this.feedbackMsg = `STATION CYCLE COMPLETE! +${points} PTS — CONTINUING`;
        this.feedbackKind = 'ok';
        this.renderFeedback();
      }
    } else {
      this.stageIndex += 1;
      this.loadChallenge(this.deck[this.stageIndex]);
      this.feedbackMsg = `SIGNAL LOCKED! +${points} PTS — NEXT CALIBRATION READY`;
      this.feedbackKind = 'ok';
      this.renderFeedback();
    }
    this.syncHud();
  }

  public triggerFalseSeismicSpike(): void {
    this.mistakes += 1;
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);
    this.showHint = true;
    this.renderHintBox();
    this.syncHud();

    if (this.lives <= 0) {
      this.audio.stopSpikeSiren();
      this.audio.playDiscardSnap();
      this.renderer.spawnCalibrationBurst(false);
      this.openSummaryModal(false);
      return;
    }

    this.spikeActive = true;
    this.telemetry.spikeActive = true;
    this.spikeOverride = pickSpikeOverride(this.spikeCounter++);
    this.audio.startSpikeSiren();
    this.renderer.spawnCalibrationBurst(false);

    this.feedbackMsg = 'FALSE SEISMIC SPIKE! INPUT MISSING EXPONENT TO RESET CONSOLE';
    this.feedbackKind = 'err';
    this.renderFeedback();

    this.spikePromptEl.innerHTML = this.spikeOverride.promptHtml;
    const opts = [0, 1, 2, 3, 4, 5];
    this.spikeOptionsEl.innerHTML = opts
      .map(
        (n) =>
          `<button type="button" class="spike-opt-btn" data-exp="${n}">${n}</button>`,
      )
      .join('');
    this.spikeOptionsEl.querySelectorAll<HTMLButtonElement>('.spike-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.attemptSpikeOverride(Number(btn.dataset.exp));
      });
    });

    this.stageBodyEl.classList.add('hidden');
    this.spikeBanner.classList.remove('hidden');
  }

  private attemptSpikeOverride(val: number): void {
    if (!this.spikeActive) return;
    if (val === this.spikeOverride.answer) {
      this.spikeActive = false;
      this.telemetry.spikeActive = false;
      this.telemetry.successFlash = 0.65;
      this.spikeBanner.classList.add('hidden');
      this.stageBodyEl.classList.remove('hidden');
      this.audio.playSpikeCleared();
      this.feedbackMsg = 'INTERLOCK RESET! CHECK STUDIO TIP & RE-CALIBRATE';
      this.feedbackKind = 'ok';
      this.renderFeedback();
    } else {
      this.audio.playDiscardSnap();
      this.spikeBanner.classList.remove('shake');
      void this.spikeBanner.offsetWidth;
      this.spikeBanner.classList.add('shake');
    }
  }

  private openSummaryModal(victory: boolean): void {
    this.screen = 'gameover';
    this.spikeActive = false;
    this.telemetry.spikeActive = false;
    this.audio.stopSpikeSiren();
    this.spikeBanner.classList.add('hidden');
    this.stageBodyEl.classList.remove('hidden');
    this.studioShell.classList.add('hidden');

    const titleEl = document.getElementById('summaryTitle')!;
    const subEl = document.getElementById('summarySubtitle')!;
    const statsEl = document.getElementById('summaryStats')!;
    const nextBtn = document.getElementById('nextShiftBtn') as HTMLButtonElement;

    titleEl.textContent = victory ? `SHIFT ${this.shift} CALIBRATED` : 'CONSOLE OVERLOAD';
    subEl.textContent = victory
      ? 'All acoustic & seismic logarithmic buses are phase-locked.'
      : 'Repeated seismic spikes tripped the studio breaker.';
    statsEl.innerHTML = `
      <div class="stat-pill"><span>SCORE</span><strong>${this.score}</strong></div>
      <div class="stat-pill"><span>BEST</span><strong>${Math.max(this.highScore, this.score)}</strong></div>
      <div class="stat-pill"><span>CALIBRATED</span><strong>${this.calibratedCount}</strong></div>
    `;
    nextBtn.classList.toggle('hidden', !victory);
    this.gameOverOverlay.classList.remove('hidden');
    this.persistSave();
  }

  private startLoop(): void {
    this.lastRafTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastRafTime) / 1000));
      this.lastRafTime = now;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderer.render(this.telemetry);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stepSimulation(dt: number): void {
    this.telemetry.time += dt;
    this.telemetry.spikeActive = this.spikeActive;
    this.telemetry.successFlash = Math.max(0, this.telemetry.successFlash - dt * 1.8);
    this.renderer.step(dt, this.telemetry);
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.stepSimulation(dt);
    }
    this.renderer.render(this.telemetry);
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      mode: this.mode,
      activeStation: this.currentChallenge().kind,
      shift: this.shift,
      stageIndex: this.stageIndex,
      stageTotal: this.deck.length,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      streak: this.streak,
      lives: this.lives,
      maxLives: MAX_LIVES,
      spikeActive: this.spikeActive,
      challengeId: this.currentChallenge().id,
      player: {
        calibratedCount: this.calibratedCount,
        mistakes: this.mistakes,
      },
    };
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state() {
        return app.getStateSnapshot();
      },
      sim(seconds: number) {
        app.sim(seconds);
      },
      pause() {
        app.paused = true;
      },
      resume() {
        app.paused = false;
      },
      startShift(mode?: StationMode) {
        app.startShift(mode || 'shift');
      },
      selectMode(mode: StationMode) {
        app.selectMode(mode);
      },
      triggerTestSpike() {
        app.triggerFalseSeismicSpike();
      },
    };
  }

  public dispose(): void {
    window.cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.audio.dispose();
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed immediately if font promise rejects
    }
  }
  new DecibelLogConsoleApp();
}

void boot();
