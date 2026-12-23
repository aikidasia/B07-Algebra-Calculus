import { degreeLabel, formatFactor, formatPolynomial, getNonZeroTerms } from './levels';
import type { GapChallenge, LevelConfig, PlayPhase, ScreenState } from './types';

export interface UIHandlers {
  onStartGame: () => void;
  onPlaceTerm: (termIndex: number, coeff: number) => void;
  onPlaceZero: () => void;
  onUndoSlot: () => void;
  onLockLineup: () => void;
  onSelectRoot: (c: number) => void;
  onLaunchCascade: () => void;
  onToggleTurbo: () => void;
  onPrecisionSwitch: () => void;
  onSelectGapOption: (val: number) => void;
  onNextLevel: () => void;
  onRestartAll: () => void;
  onResetLevel: () => void;
  onToggleMute: () => boolean;
}

export class GameUI {
  private topHud = document.getElementById('top-hud')!;
  private statusBanner = document.getElementById('status-banner')!;
  private bottomDeck = document.getElementById('bottom-deck')!;
  private loaderPanel = document.getElementById('loader-panel')!;
  private switchPanel = document.getElementById('switch-panel')!;
  private gapPanel = document.getElementById('gap-panel')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private clearOverlay = document.getElementById('clear-overlay')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;

  private hudLevel = document.getElementById('hud-level')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private manifestTag = document.getElementById('manifest-tag')!;
  private manifestPoly = document.getElementById('manifest-poly')!;

  private carTray = document.getElementById('car-tray')!;
  private rootCandidates = document.getElementById('root-candidates')!;
  private factorBadge = document.getElementById('factor-badge')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnZeroCar = document.getElementById('btn-zero-car') as HTMLButtonElement;
  private btnUndoCar = document.getElementById('btn-undo-car') as HTMLButtonElement;
  private btnLockLineup = document.getElementById('btn-lock-lineup') as HTMLButtonElement;
  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
  private btnTurbo = document.getElementById('btn-turbo') as HTMLButtonElement;
  private btnPrecisionSwitch = document.getElementById('btn-precision-switch') as HTMLButtonElement;
  private btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private gapPrompt = document.getElementById('gap-prompt')!;
  private gapCountdown = document.getElementById('gap-countdown')!;
  private gapTimerFill = document.getElementById('gap-timer-fill')!;
  private gapOptions = document.getElementById('gap-options')!;

  private clearTitle = document.getElementById('clear-title')!;
  private clearFactorization = document.getElementById('clear-factorization')!;
  private clearQuotient = document.getElementById('clear-quotient')!;
  private clearScoreGain = document.getElementById('clear-score-gain')!;
  private clearStreak = document.getElementById('clear-streak')!;
  private clearTotal = document.getElementById('clear-total')!;

  private victoryScore = document.getElementById('victory-score')!;
  private victoryStats = document.getElementById('victory-stats')!;

  private handlers: UIHandlers;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;

    this.btnStart.addEventListener('click', () => this.handlers.onStartGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.handlers.onStartGame();
    });

    this.btnZeroCar.addEventListener('click', () => this.handlers.onPlaceZero());
    this.btnUndoCar.addEventListener('click', () => this.handlers.onUndoSlot());
    this.btnLockLineup.addEventListener('click', () => this.handlers.onLockLineup());
    this.btnLaunch.addEventListener('click', () => this.handlers.onLaunchCascade());
    this.btnTurbo.addEventListener('click', () => this.handlers.onToggleTurbo());
    this.btnPrecisionSwitch.addEventListener('click', () => this.handlers.onPrecisionSwitch());
    this.btnNextLevel.addEventListener('click', () => this.handlers.onNextLevel());
    this.btnPlayAgain.addEventListener('click', () => this.handlers.onRestartAll());
    this.btnReset.addEventListener('click', () => this.handlers.onResetLevel());
    this.btnMute.addEventListener('click', () => {
      const muted = this.handlers.onToggleMute();
      this.setMuteLabel(muted);
    });
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  public setScreen(screen: ScreenState): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.clearOverlay.classList.toggle('hidden', screen !== 'level_clear');
    this.victoryOverlay.classList.toggle('hidden', screen !== 'victory');

    const showHud = screen === 'playing' || screen === 'level_clear';
    this.topHud.classList.toggle('hidden', !showHud);
    this.statusBanner.classList.toggle('hidden', screen !== 'playing');
    this.bottomDeck.classList.toggle('hidden', screen !== 'playing');
    if (screen !== 'playing') {
      this.gapPanel.classList.add('hidden');
    }
  }

  public updateStats(levelIndex: number, levelCount: number, score: number, streak: number): void {
    this.hudLevel.textContent = `${levelIndex + 1}/${levelCount}`;
    this.hudScore.textContent = `${score}`;
    this.hudStreak.textContent = `x${streak}`;
  }

  public renderLevelHeader(level: LevelConfig): void {
    this.manifestTag.textContent = `LINE ${level.id}: ${level.name.toUpperCase()} — DEGREE ${level.degree}`;
    this.manifestPoly.textContent = `P(x) = ${formatPolynomial(level.coeffs)}`;
  }

  public renderLoaderTray(level: LevelConfig, usedTermIndices: Set<number>, allFilled: boolean): void {
    const terms = getNonZeroTerms(level);
    this.carTray.innerHTML = '';
    terms.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.className = 'car-chip';
      if (usedTermIndices.has(idx)) {
        btn.classList.add('used');
      }
      const valSpan = document.createElement('span');
      valSpan.textContent = t.coeff > 0 ? `+${t.coeff}` : `${t.coeff}`;
      const subSpan = document.createElement('span');
      subSpan.className = 'chip-sub';
      subSpan.textContent = degreeLabel(t.degree);
      btn.appendChild(valSpan);
      btn.appendChild(subSpan);
      btn.addEventListener('click', () => this.handlers.onPlaceTerm(idx, t.coeff));
      this.carTray.appendChild(btn);
    });
    this.btnLockLineup.disabled = !allFilled;
  }

  public renderRootCandidates(level: LevelConfig, selectedC: number): void {
    this.rootCandidates.innerHTML = '';
    level.candidates.forEach((cand) => {
      const btn = document.createElement('button');
      btn.className = 'root-pill' + (cand === selectedC ? ' active' : '');
      btn.textContent = cand > 0 ? `+${cand}` : `${cand}`;
      btn.addEventListener('click', () => this.handlers.onSelectRoot(cand));
      this.rootCandidates.appendChild(btn);
    });
    this.factorBadge.textContent = `Divisor ${formatFactor(selectedC)}`;
  }

  public setPhase(phase: PlayPhase, turboActive: boolean): void {
    const isLoading = phase === 'loading';
    this.loaderPanel.classList.toggle('hidden', !isLoading);
    this.switchPanel.classList.toggle('hidden', isLoading);

    const isRunning = phase === 'cascading' || phase === 'gap_pause';
    this.btnLaunch.classList.toggle('hidden', isRunning || phase === 'gate_open');
    this.btnLaunch.textContent = phase === 'remainder_fail' ? 'RETRY RUN' : 'LAUNCH';

    this.btnTurbo.classList.toggle('hidden', !isRunning);
    this.btnTurbo.classList.toggle('turbo-on', turboActive);
    this.btnTurbo.textContent = turboActive ? 'TURBO ACTIVE!' : 'TURBO x2';

    this.btnPrecisionSwitch.classList.toggle('hidden', !isRunning);
  }

  public setStatus(text: string, tone: 'info' | 'warn' | 'error' | 'success' = 'info'): void {
    this.statusBanner.textContent = text;
    this.statusBanner.classList.remove('warn', 'error', 'success');
    if (tone !== 'info') {
      this.statusBanner.classList.add(tone);
    }
  }

  public showGapChallenge(challenge: GapChallenge | null): void {
    if (!challenge) {
      this.gapPanel.classList.add('hidden');
      return;
    }
    this.gapPanel.classList.remove('hidden');
    this.gapPrompt.textContent = challenge.prompt;
    this.updateGapTimer(challenge.timeRemaining, challenge.maxTime);

    this.gapOptions.innerHTML = '';
    challenge.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'gap-opt-btn';
      btn.innerHTML = `<span class="gap-opt-key">[${idx + 1}]</span>${opt}`;
      btn.addEventListener('click', () => this.handlers.onSelectGapOption(opt));
      this.gapOptions.appendChild(btn);
    });
  }

  public updateGapTimer(remaining: number, maxTime: number): void {
    this.gapCountdown.textContent = `${Math.max(0, remaining).toFixed(1)}s`;
    const pct = Math.max(0, Math.min(100, (remaining / maxTime) * 100));
    this.gapTimerFill.style.width = `${pct}%`;
  }

  public showLevelClear(
    level: LevelConfig,
    c: number,
    quotient: number[],
    pointsEarned: number,
    streak: number,
    totalScore: number,
    isFinal: boolean
  ): void {
    this.clearTitle.textContent = `LINE ${level.id}: ${level.name.toUpperCase()} CLEARED!`;
    const qPoly = formatPolynomial(quotient);
    this.clearFactorization.textContent = `P(x) = ${formatFactor(c)}(${qPoly})`;
    this.clearQuotient.textContent = `Depressed Quotient: Q(x) = ${qPoly}`;
    this.clearScoreGain.textContent = `+${pointsEarned} PTS`;
    this.clearStreak.textContent = `STREAK x${streak}`;
    this.clearTotal.textContent = `TOTAL ${totalScore}`;
    this.btnNextLevel.textContent = isFinal ? 'VIEW FINAL REPORT' : 'NEXT MANIFEST';
    this.setScreen('level_clear');
  }

  public showVictory(totalScore: number, bestStreak: number, gapsPatched: number): void {
    this.victoryScore.textContent = `FINAL SCORE: ${totalScore}`;
    this.victoryStats.innerHTML = `<span>BEST STREAK: x${bestStreak}</span><span>GAPS PATCHED: ${gapsPatched}</span><span>LINES CLEARED: 7/7</span>`;
    this.setScreen('victory');
  }
}
