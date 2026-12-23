import { LEVELS, formatEquationHTML, formatStandardEquationPlain, getLevelMath, getPhaseHint, getPhaseInstruction } from './levels';
import { PuzzlePhase } from './types';
import { audio } from './audio';

export interface UICallbacks {
  onStart: () => void;
  onSelectLevel: (index: number) => void;
  onNextLevel: () => void;
  onReset: () => void;
}

export class GameUI {
  private callbacks: UICallbacks;
  private isCoarse = false;
  private feedbackTimer: number | null = null;
  private currentLevelIdx = 0;
  private currentPhase: PuzzlePhase = 'split';
  private completedSet = new Set<number>();

  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private hudTopWrap: HTMLElement;
  private hudLevelNum: HTMLElement;
  private hudLevelName: HTMLElement;
  private eqStageLabel: HTMLElement;
  private equationText: HTMLElement;
  private stepBanner: HTMLElement;
  private hintCard: HTMLElement;
  private hintBody: HTMLElement;
  private victoryCard: HTMLElement;
  private victoryVertexText: HTMLElement;
  private victoryRootsText: HTMLElement;
  private btnNextLevel: HTMLButtonElement;
  private levelsModal: HTMLElement;
  private levelsGrid: HTMLElement;
  private btnMute: HTMLButtonElement;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.hudTopWrap = document.getElementById('hud-top-wrap')!;
    this.hudLevelNum = document.getElementById('hud-level-num')!;
    this.hudLevelName = document.getElementById('hud-level-name')!;
    this.eqStageLabel = document.getElementById('eq-stage-label')!;
    this.equationText = document.getElementById('equation-text')!;
    this.stepBanner = document.getElementById('step-banner')!;
    this.hintCard = document.getElementById('hint-card')!;
    this.hintBody = document.getElementById('hint-body')!;
    this.victoryCard = document.getElementById('victory-card')!;
    this.victoryVertexText = document.getElementById('victory-vertex-text')!;
    this.victoryRootsText = document.getElementById('victory-roots-text')!;
    this.btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
    this.levelsModal = document.getElementById('levels-modal')!;
    this.levelsGrid = document.getElementById('levels-grid')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.bindEvents();
    this.syncMuteButton();
  }

  private bindEvents(): void {
    const startHandler = () => {
      if (this.btnStart.disabled) return;
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      this.callbacks.onStart();
    };

    this.btnStart.addEventListener('click', startHandler);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        startHandler();
      }
    });

    document.getElementById('btn-levels')!.addEventListener('click', () => {
      audio.playSfx('click');
      this.openLevelsModal();
    });

    document.getElementById('btn-close-levels')!.addEventListener('click', () => {
      audio.playSfx('click');
      this.closeLevelsModal();
    });

    this.levelsModal.addEventListener('click', (e) => {
      if (e.target === this.levelsModal) {
        this.closeLevelsModal();
      }
    });

    document.getElementById('btn-hint')!.addEventListener('click', () => {
      audio.playSfx('click');
      this.toggleHint();
    });

    document.getElementById('btn-close-hint')!.addEventListener('click', () => {
      audio.playSfx('click');
      this.hideHint();
    });

    document.getElementById('btn-reset')!.addEventListener('click', () => {
      audio.playSfx('click');
      this.hideHint();
      this.callbacks.onReset();
    });

    this.btnMute.addEventListener('click', () => {
      audio.toggleMute();
      this.syncMuteButton();
    });

    this.btnNextLevel.addEventListener('click', () => {
      audio.playSfx('click');
      this.hideHint();
      this.callbacks.onNextLevel();
    });

    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.isCoarse = true;
      }
    }, { passive: true });
  }

  enableStart(hasProgress: boolean): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = hasProgress ? 'Continue Masonry' : 'Begin Masonry';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTopWrap.classList.add('hidden');
    this.victoryCard.classList.add('hidden');
    this.hideHint();
    this.closeLevelsModal();
  }

  showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTopWrap.classList.remove('hidden');
  }

  setCompletedLevels(completed: number[]): void {
    this.completedSet = new Set(completed);
  }

  updateHUD(levelIdx: number, phase: PuzzlePhase): void {
    this.currentLevelIdx = levelIdx;
    this.currentPhase = phase;
    const level = LEVELS[levelIdx];
    const eq = formatEquationHTML(level, phase);

    this.hudLevelNum.textContent = `${level.id} / ${LEVELS.length}`;
    this.hudLevelName.textContent = level.name;
    this.eqStageLabel.textContent = eq.stage;
    this.equationText.innerHTML = eq.html;

    this.clearFeedbackTimer();
    this.stepBanner.classList.remove('feedback-warn', 'feedback-success');
    if (phase === 'complete') {
      this.stepBanner.classList.add('feedback-success');
    }
    this.stepBanner.textContent = getPhaseInstruction(level, phase, this.isCoarse);

    if (!this.hintCard.classList.contains('hidden')) {
      this.hintBody.textContent = getPhaseHint(level, phase);
    }

    if (phase === 'complete') {
      const m = getLevelMath(level);
      this.victoryVertexText.textContent = m.vertexFormEq;
      this.victoryRootsText.innerHTML = `Vertex: <strong>${m.vertexCoords}</strong> &nbsp;·&nbsp; Roots: <strong>${level.rootsText}</strong>`;
      const isLast = levelIdx >= LEVELS.length - 1;
      this.btnNextLevel.textContent = isLast ? 'Replay Courtyard I ↺' : 'Next Courtyard →';
      this.victoryCard.classList.remove('hidden');
    } else {
      this.victoryCard.classList.add('hidden');
    }
  }

  showFeedback(message: string, kind: 'warn' | 'success' = 'warn'): void {
    this.clearFeedbackTimer();
    this.stepBanner.classList.remove('feedback-warn', 'feedback-success');
    this.stepBanner.classList.add(kind === 'warn' ? 'feedback-warn' : 'feedback-success');
    this.stepBanner.textContent = message;

    this.feedbackTimer = window.setTimeout(() => {
      const level = LEVELS[this.currentLevelIdx];
      this.stepBanner.classList.remove('feedback-warn', 'feedback-success');
      if (this.currentPhase === 'complete') {
        this.stepBanner.classList.add('feedback-success');
      }
      this.stepBanner.textContent = getPhaseInstruction(level, this.currentPhase, this.isCoarse);
    }, 2600);
  }

  toggleHint(): void {
    if (!this.hintCard.classList.contains('hidden')) {
      this.hideHint();
      return;
    }
    const level = LEVELS[this.currentLevelIdx];
    this.hintBody.textContent = getPhaseHint(level, this.currentPhase);
    this.hintCard.classList.remove('hidden');
  }

  hideHint(): void {
    this.hintCard.classList.add('hidden');
  }

  openLevelsModal(): void {
    this.levelsGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card';
      if (idx === this.currentLevelIdx) card.classList.add('active');
      if (this.completedSet.has(idx)) card.classList.add('completed');

      const status = this.completedSet.has(idx) ? '★' : `Level ${lvl.id}`;
      card.innerHTML = `
        <div class="level-card-top">
          <span>Courtyard ${lvl.roman}</span>
          <span>${status}</span>
        </div>
        <div class="level-card-name">${lvl.name}</div>
        <div class="level-card-eq">${formatStandardEquationPlain(lvl)}</div>
      `;
      card.addEventListener('click', () => {
        audio.playSfx('click');
        this.closeLevelsModal();
        this.hideHint();
        this.callbacks.onSelectLevel(idx);
      });
      this.levelsGrid.appendChild(card);
    });
    this.levelsModal.classList.remove('hidden');
  }

  closeLevelsModal(): void {
    this.levelsModal.classList.add('hidden');
  }

  syncMuteButton(): void {
    const muted = audio.isMuted();
    this.btnMute.textContent = muted ? '🔇' : '🔊';
    this.btnMute.title = muted ? 'Unmute Sound' : 'Mute Sound';
  }

  private clearFeedbackTimer(): void {
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
  }
}
