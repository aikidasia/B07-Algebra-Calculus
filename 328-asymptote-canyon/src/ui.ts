import EventEmitter from 'eventemitter3';
import { GameStateSnapshot, RationalSector, ScanQuestion } from './types';

export interface UIEvents {
  start: () => void;
  skipScan: () => void;
  answerScan: (optionIndex: number) => void;
  nextSector: () => void;
  restartRun: () => void;
  toggleMute: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatFractionHtml(num: string, den: string): string {
  if (den === 'Combine') {
    return `<span class="math-fn">f(x) = ${escapeHtml(num)}</span>`;
  }
  return `
    <span class="math-fn">
      <span>f(x) =</span>
      <span class="math-frac">
        <span class="math-num">${escapeHtml(num)}</span>
        <span class="math-den">${escapeHtml(den)}</span>
      </span>
    </span>
  `;
}

export class UIController extends EventEmitter<UIEvents> {
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private titleBest = document.getElementById('title-best') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private hudTop = document.getElementById('hud-top') as HTMLDivElement;
  private hudSector = document.getElementById('hud-sector') as HTMLDivElement;
  private hudFnDisplay = document.getElementById('hud-fn-display') as HTMLDivElement;
  private hudShields = document.getElementById('hud-shields') as HTMLDivElement;
  private hudScore = document.getElementById('hud-score') as HTMLDivElement;
  private hudSpeed = document.getElementById('hud-speed') as HTMLDivElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private progressWrap = document.getElementById('sector-progress-wrap') as HTMLDivElement;
  private progressFill = document.getElementById('sector-progress-fill') as HTMLDivElement;

  private navScanner = document.getElementById('nav-scanner') as HTMLDivElement;
  private scannerTitle = document.getElementById('scanner-title') as HTMLSpanElement;
  private scannerEq = document.getElementById('scanner-eq') as HTMLDivElement;
  private scannerPrompt = document.getElementById('scanner-prompt') as HTMLParagraphElement;
  private scannerOptions = document.getElementById('scanner-options') as HTMLDivElement;
  private scannerFeedback = document.getElementById('scanner-feedback') as HTMLDivElement;
  private btnSkipScan = document.getElementById('btn-skip-scan') as HTMLButtonElement;

  private bottomHint = document.getElementById('bottom-hint') as HTMLDivElement;

  private resultOverlay = document.getElementById('result-overlay') as HTMLDivElement;
  private resultTitle = document.getElementById('result-title') as HTMLHeadingElement;
  private resultSub = document.getElementById('result-sub') as HTMLParagraphElement;
  private resScore = document.getElementById('res-score') as HTMLSpanElement;
  private resBest = document.getElementById('res-best') as HTMLSpanElement;
  private resNearMiss = document.getElementById('res-nearmiss') as HTMLSpanElement;
  private resHoles = document.getElementById('res-holes') as HTMLSpanElement;
  private btnResultPrimary = document.getElementById('btn-result-primary') as HTMLButtonElement;
  private btnResultRestart = document.getElementById('btn-result-restart') as HTMLButtonElement;

  private resultMode: 'sector_clear' | 'gameover' | 'victory' = 'sector_clear';
  private isTouch = false;

  constructor() {
    super();
    this.isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.updateHintCopy();
    this.bindEvents();
  }

  private updateHintCopy(): void {
    this.bottomHint.textContent = this.isTouch
      ? 'Drag Vertically to Steer • Follow Cyan Curve • Warp Through Holes'
      : 'W / S or ↑ / ↓ (or Drag) to Steer • Near-Miss Red Walls for Boost • Warp Through Holes';
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.emit('start'));
    this.btnSkipScan.addEventListener('click', () => this.emit('skipScan'));
    this.btnMute.addEventListener('click', () => this.emit('toggleMute'));

    this.btnResultPrimary.addEventListener('click', () => {
      if (this.resultMode === 'sector_clear') {
        this.emit('nextSector');
      } else {
        this.emit('restartRun');
      }
    });

    this.btnResultRestart.addEventListener('click', () => {
      this.emit('restartRun');
    });

    // Keyboard shortcuts for start & scan options
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (!this.titleOverlay.classList.contains('hidden')) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.emit('start');
        }
        return;
      }
      if (!this.navScanner.classList.contains('hidden')) {
        if (e.key >= '1' && e.key <= '4') {
          const idx = parseInt(e.key, 10) - 1;
          this.emit('answerScan', idx);
        } else if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.emit('skipScan');
        }
        return;
      }
      if (!this.resultOverlay.classList.contains('hidden')) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          if (this.resultMode === 'sector_clear') {
            this.emit('nextSector');
          } else {
            this.emit('restartRun');
          }
        }
      }
    });

    window.addEventListener('touchstart', () => {
      if (!this.isTouch) {
        this.isTouch = true;
        this.updateHintCopy();
      }
    }, { passive: true });
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  public syncState(state: GameStateSnapshot, sector: RationalSector): void {
    this.titleBest.textContent = `Best Score: ${state.highScore.toLocaleString()}`;

    const isTitle = state.phase === 'title';
    const isScan = state.phase === 'scan';
    const isFlying = state.phase === 'fly' || state.phase === 'rewinding';
    const isResult = state.phase === 'sector_clear' || state.phase === 'gameover' || state.phase === 'victory';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.progressWrap.classList.toggle('hidden', !isFlying);
    this.bottomHint.classList.toggle('hidden', !isFlying);
    this.navScanner.classList.toggle('hidden', !isScan);
    this.resultOverlay.classList.toggle('hidden', !isResult);

    if (!isTitle) {
      this.hudSector.textContent = `${state.sectorIndex + 1} / ${state.sectorCount}`;
      this.hudFnDisplay.innerHTML = formatFractionHtml(sector.numDisplay, sector.denDisplay);
      this.hudScore.textContent = state.score.toLocaleString();
      this.hudSpeed.textContent = `${state.player.speedMultiplier.toFixed(1)}x`;
      this.progressFill.style.width = `${Math.round(state.progress * 100)}%`;

      const pips = this.hudShields.querySelectorAll('.shield-pip');
      pips.forEach((pip, i) => {
        pip.classList.toggle('lost', i >= state.lives);
      });
    }

    if (isResult) {
      this.resultMode = state.phase as 'sector_clear' | 'gameover' | 'victory';
      this.resScore.textContent = state.score.toLocaleString();
      this.resBest.textContent = state.highScore.toLocaleString();
      this.resNearMiss.textContent = String(state.nearMissCount);
      this.resHoles.textContent = String(state.holeWarpCount);

      if (state.phase === 'sector_clear') {
        this.resultTitle.textContent = `SECTOR ${state.sectorIndex + 1} CLEARED`;
        this.resultTitle.classList.remove('danger');
        this.resultSub.textContent = `${sector.name} — ${sector.horizontalAsymptote.degreeRule}`;
        this.btnResultPrimary.textContent = 'NEXT SECTOR ▸';
        this.btnResultRestart.classList.add('hidden');
      } else if (state.phase === 'victory') {
        this.resultTitle.textContent = 'CANYON CONQUERED!';
        this.resultTitle.classList.remove('danger');
        this.resultSub.textContent = 'All 8 Rational Sectors Mastered! Asymptotes, Holes & Guide Rails locked.';
        this.btnResultPrimary.textContent = 'PLAY AGAIN';
        this.btnResultRestart.classList.add('hidden');
      } else {
        this.resultTitle.textContent = 'HULL FRACTURED';
        this.resultTitle.classList.add('danger');
        this.resultSub.textContent = `Asymptote collision in Sector ${state.sectorIndex + 1}: ${sector.name}. Re-calibrate and try again!`;
        this.btnResultPrimary.textContent = 'RETRY RUN';
        this.btnResultRestart.classList.add('hidden');
      }
    }
  }

  public renderScanQuestion(sector: RationalSector, question: ScanQuestion, qIndex: number, qTotal: number): void {
    this.scannerTitle.textContent = `NAV-SCAN // SECTOR ${sector.id}: ${sector.name.toUpperCase()} (${qIndex + 1}/${qTotal})`;
    const showFactored = sector.numFactored !== sector.numDisplay || sector.denFactored !== sector.denDisplay;
    const stdHtml = formatFractionHtml(sector.numDisplay, sector.denDisplay);
    const facHtml = showFactored
      ? `<span class="eq-arrow">⇒</span>${formatFractionHtml(sector.numFactored, sector.denFactored)}`
      : '';
    this.scannerEq.innerHTML = stdHtml + facHtml;
    this.scannerPrompt.textContent = question.prompt;
    this.scannerFeedback.textContent = '';

    this.scannerOptions.innerHTML = '';
    question.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scan-opt-btn';
      btn.textContent = `${idx + 1}. ${opt}`;
      btn.addEventListener('click', () => this.emit('answerScan', idx));
      this.scannerOptions.appendChild(btn);
    });
  }

  public showScanFeedback(optionIndex: number, isCorrect: boolean, message: string): void {
    const buttons = this.scannerOptions.querySelectorAll<HTMLButtonElement>('.scan-opt-btn');
    const target = buttons[optionIndex];
    if (target) {
      target.classList.remove('correct', 'wrong');
      target.classList.add(isCorrect ? 'correct' : 'wrong');
    }
    this.scannerFeedback.style.color = isCorrect ? '#34d399' : '#ffd15c';
    this.scannerFeedback.textContent = message;
  }
}
