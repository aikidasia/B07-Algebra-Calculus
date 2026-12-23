import type { GameScreen, PersistentRecords, SideLabel, TrigProblem, TrigRatio } from '../types';
import { buildEquationPreview } from '../trigProblems';

export interface OverlayCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onSelectLabelChip: (label: SideLabel) => void;
  onSelectRatio: (ratio: TrigRatio) => void;
  onFireFlare: () => void;
  onToggleMute: () => void;
  onDropLabelAtClientPos: (label: SideLabel, clientX: number, clientY: number) => void;
}

export class OverlayController {
  private hudBar: HTMLElement;
  private consoleEl: HTMLElement;
  private titleOverlay: HTMLElement;
  private gameoverOverlay: HTMLElement;

  private hudScore: HTMLElement;
  private hudStreak: HTMLElement;
  private hudRescues: HTMLElement;
  private hudTime: HTMLElement;
  private btnMute: HTMLButtonElement;

  private missionBadge: HTMLElement;
  private missionPrompt: HTMLElement;
  private equationPreview: HTMLElement;
  private consoleHint: HTMLElement;

  private chipBtns: Record<SideLabel, HTMLButtonElement>;
  private ratioBtns: HTMLButtonElement[];
  private btnFire: HTMLButtonElement;

  private btnStart: HTMLButtonElement;
  private btnRestart: HTMLButtonElement;
  private titleControlHint: HTMLElement;

  private goScore: HTMLElement;
  private goRescues: HTMLElement;
  private goStreak: HTMLElement;
  private goBestRecord: HTMLElement;

  private draggingLabel: SideLabel | null = null;
  private dragGhost: HTMLElement | null = null;

  constructor(private callbacks: OverlayCallbacks) {
    this.hudBar = document.getElementById('hud-bar')!;
    this.consoleEl = document.getElementById('tactical-console')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.gameoverOverlay = document.getElementById('gameover-overlay')!;

    this.hudScore = document.getElementById('hud-score')!;
    this.hudStreak = document.getElementById('hud-streak')!;
    this.hudRescues = document.getElementById('hud-rescues')!;
    this.hudTime = document.getElementById('hud-time')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.missionBadge = document.getElementById('mission-badge')!;
    this.missionPrompt = document.getElementById('mission-prompt')!;
    this.equationPreview = document.getElementById('equation-preview')!;
    this.consoleHint = document.getElementById('console-hint')!;

    this.chipBtns = {
      O: document.getElementById('chip-O') as HTMLButtonElement,
      A: document.getElementById('chip-A') as HTMLButtonElement,
      H: document.getElementById('chip-H') as HTMLButtonElement,
    };

    this.ratioBtns = [
      document.getElementById('ratio-sin') as HTMLButtonElement,
      document.getElementById('ratio-cos') as HTMLButtonElement,
      document.getElementById('ratio-tan') as HTMLButtonElement,
    ];
    this.btnFire = document.getElementById('btn-fire') as HTMLButtonElement;

    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
    this.titleControlHint = document.getElementById('title-control-hint')!;

    this.goScore = document.getElementById('go-score')!;
    this.goRescues = document.getElementById('go-rescues')!;
    this.goStreak = document.getElementById('go-streak')!;
    this.goBestRecord = document.getElementById('go-best-record')!;

    this.adaptTouchCopy();
    this.bindEvents();
  }

  private adaptTouchCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleControlHint.textContent =
        'Tap triangle sides (or drag O, A, H badges) to label — then tap sin, cos, tan and FIRE!';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnRestart.addEventListener('click', () => this.callbacks.onRestart());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.btnFire.addEventListener('click', () => this.callbacks.onFireFlare());

    (['O', 'A', 'H'] as SideLabel[]).forEach((lbl) => {
      const btn = this.chipBtns[lbl];
      btn.addEventListener('click', () => {
        if (!btn.disabled && !btn.classList.contains('locked')) {
          this.callbacks.onSelectLabelChip(lbl);
        }
      });

      // Pointer drag-and-drop onto canvas side slots
      btn.addEventListener('pointerdown', (e) => {
        if (btn.disabled || btn.classList.contains('locked')) return;
        this.callbacks.onSelectLabelChip(lbl);
        this.draggingLabel = lbl;
        this.startDragGhost(lbl, e.clientX, e.clientY);
      });
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.draggingLabel || !this.dragGhost) return;
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.draggingLabel) return;
      const lbl = this.draggingLabel;
      this.draggingLabel = null;
      this.clearDragGhost();
      this.callbacks.onDropLabelAtClientPos(lbl, e.clientX, e.clientY);
    });

    this.ratioBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const ratio = btn.dataset.ratio as TrigRatio | undefined;
        if (ratio && !btn.disabled) {
          this.callbacks.onSelectRatio(ratio);
        }
      });
    });

    // Keyboard shortcuts for desktop players
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'm') {
        this.callbacks.onToggleMute();
        return;
      }
      if (!this.titleOverlay.classList.contains('hidden')) {
        if ((key === 'enter' || key === ' ') && !this.btnStart.disabled) {
          e.preventDefault();
          this.callbacks.onStart();
        }
        return;
      }
      if (!this.gameoverOverlay.classList.contains('hidden')) {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.callbacks.onRestart();
        }
        return;
      }
      if (key === 'o') this.callbacks.onSelectLabelChip('O');
      else if (key === 'a') this.callbacks.onSelectLabelChip('A');
      else if (key === 'h') this.callbacks.onSelectLabelChip('H');
      else if (key === 's' || key === '1') this.triggerRatioIndex(0);
      else if (key === 'c' || key === '2') this.triggerRatioIndex(1);
      else if (key === 't' || key === '3') this.triggerRatioIndex(2);
      else if ((key === ' ' || key === 'enter') && !this.btnFire.disabled) {
        e.preventDefault();
        this.callbacks.onFireFlare();
      }
    });
  }

  private triggerRatioIndex(idx: number): void {
    const btn = this.ratioBtns[idx];
    if (btn && !btn.disabled && btn.dataset.ratio) {
      this.callbacks.onSelectRatio(btn.dataset.ratio as TrigRatio);
    }
  }

  private startDragGhost(label: SideLabel, x: number, y: number): void {
    this.clearDragGhost();
    const el = document.createElement('div');
    el.textContent = label;
    el.style.position = 'fixed';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.transform = 'translate(-50%, -50%)';
    el.style.width = '40px';
    el.style.height = '40px';
    el.style.borderRadius = '50%';
    el.style.background = 'rgba(246, 200, 110, 0.92)';
    el.style.color = '#141008';
    el.style.fontFamily = 'var(--font-mono)';
    el.style.fontWeight = '700';
    el.style.fontSize = '18px';
    el.style.display = 'flex';
    el.style.alignItems = 'center';
    el.style.justifyContent = 'center';
    el.style.pointerEvents = 'none';
    el.style.zIndex = '50';
    el.style.boxShadow = '0 4px 16px rgba(246, 200, 110, 0.55)';
    document.body.appendChild(el);
    this.dragGhost = el;
  }

  private clearDragGhost(): void {
    if (this.dragGhost) {
      this.dragGhost.remove();
      this.dragGhost = null;
    }
  }

  setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Rescue';
  }

  setScreen(screen: GameScreen): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', screen !== 'gameover');
    this.hudBar.classList.toggle('hidden', screen !== 'playing');
    this.consoleEl.classList.toggle('hidden', screen !== 'playing');
  }

  updateHud(score: number, streak: number, rescues: number, timeRemaining: number): void {
    this.hudScore.textContent = `${score}`;
    const mult = Math.min(3, 1 + streak * 0.5);
    this.hudStreak.textContent = streak > 0 ? `${streak} (${mult.toFixed(1)}x)` : '0';
    this.hudRescues.textContent = `${rescues}`;
    const secs = Math.max(0, Math.ceil(timeRemaining));
    this.hudTime.textContent = `${secs}s`;
    this.hudTime.classList.toggle('urgent', secs <= 15);
  }

  updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  syncConsole(
    problem: TrigProblem,
    step: 1 | 2 | 3,
    lockedLabels: Set<SideLabel>,
    activeLabel: SideLabel,
    selectedRatio: TrigRatio | null,
  ): void {
    this.missionBadge.textContent = problem.badgeText;

    if (step === 1) {
      this.missionPrompt.innerHTML =
        `Step 1: Tap or drag <strong>${activeLabel}</strong> onto its side relative to the pulsing golden angle.`;
      this.equationPreview.classList.add('hidden');
    } else if (step === 2) {
      this.missionPrompt.innerHTML = `Step 2: <strong>${problem.summaryText}</strong> Choose the ratio &amp; fire!`;
      if (selectedRatio) {
        this.equationPreview.textContent = buildEquationPreview(problem, selectedRatio);
        this.equationPreview.classList.remove('hidden');
      } else {
        this.equationPreview.classList.add('hidden');
      }
    } else {
      this.missionPrompt.innerHTML = `Flare away! Tracking trajectory toward the <strong>${problem.shipName}</strong>...`;
    }

    // Update O, A, H chips
    (['O', 'A', 'H'] as SideLabel[]).forEach((lbl) => {
      const btn = this.chipBtns[lbl];
      const isLocked = lockedLabels.has(lbl);
      btn.classList.toggle('locked', isLocked);
      btn.classList.toggle('active', !isLocked && step === 1 && activeLabel === lbl);
      btn.disabled = step !== 1 && !isLocked;
    });

    // Update ratio buttons (sin/cos/tan or arcsin/arccos/arctan)
    problem.ratioOptions.forEach((ratio, idx) => {
      const btn = this.ratioBtns[idx];
      btn.dataset.ratio = ratio;
      btn.textContent = ratio;
      btn.disabled = step !== 2;
      btn.classList.toggle('selected', selectedRatio === ratio);
    });

    this.btnFire.disabled = step !== 2 || !selectedRatio;
  }

  showHint(text: string | null, isSuccess = false): void {
    if (!text) {
      this.consoleHint.classList.add('hidden');
      this.consoleHint.textContent = '';
      return;
    }
    this.consoleHint.textContent = text;
    this.consoleHint.classList.toggle('success', isSuccess);
    this.consoleHint.classList.remove('hidden');
  }

  showGameOver(score: number, rescues: number, bestStreak: number, records: PersistentRecords): void {
    this.goScore.textContent = `${score}`;
    this.goRescues.textContent = `${rescues}`;
    this.goStreak.textContent = `${bestStreak}`;
    this.goBestRecord.textContent = `All-Time Best Score: ${records.bestScore} · Best Streak: ${records.bestStreak}`;
    this.setScreen('gameover');
  }

  getConsoleHeight(): number {
    if (this.consoleEl.classList.contains('hidden')) return 126;
    return Math.max(92, this.consoleEl.getBoundingClientRect().height + 16);
  }
}
