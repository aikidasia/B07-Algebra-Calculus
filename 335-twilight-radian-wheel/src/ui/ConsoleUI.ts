import { GameStateSnapshot, PassengerOrder, QuadrantKey } from '../types';

export interface ConsoleCallbacks {
  onStartGame: () => void;
  onNextShift: () => void;
  onReplayShift: () => void;
  onStepStop: (deltaStops: number) => void;
  onNudgeDeg: (deltaDeg: number) => void;
  onSelectCoord: (coord: string) => void;
  onSelectQuadrant: (quad: QuadrantKey) => void;
  onAttemptDock: () => void;
  onToggleHint: () => void;
  onToggleMute: () => void;
}

export class ConsoleUI {
  private callbacks: ConsoleCallbacks;

  private titleOverlay: HTMLElement;
  private shiftOverlay: HTMLElement;
  private topHud: HTMLElement;
  private operatorConsole: HTMLElement;

  private hudShift: HTMLElement;
  private hudScore: HTMLElement;
  private hudStreak: HTMLElement;
  private hudStars: HTMLElement;
  private btnHint: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private orderModeBadge: HTMLElement;
  private targetAngleDisplay: HTMLElement;
  private currentAngleDisplay: HTMLElement;
  private angleLockStatus: HTMLElement;
  private coordStatusBadge: HTMLElement;
  private coordGrid: HTMLElement;
  private quadGrid: HTMLElement;
  private rewardTiers: HTMLElement;
  private dockBtn: HTMLButtonElement;
  private feedbackBox: HTMLElement;

  private titleBestScore: HTMLElement;
  private shiftKicker: HTMLElement;
  private shiftTitle: HTMLElement;
  private shiftSubtitle: HTMLElement;
  private sumScore: HTMLElement;
  private sumStars: HTMLElement;
  private sumAccuracy: HTMLElement;

  private currentOrderKey = '';
  private coordButtons: HTMLButtonElement[] = [];
  private quadButtons: HTMLButtonElement[] = [];

  constructor(callbacks: ConsoleCallbacks) {
    this.callbacks = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.shiftOverlay = document.getElementById('shift-overlay')!;
    this.topHud = document.getElementById('top-hud')!;
    this.operatorConsole = document.getElementById('operator-console')!;

    this.hudShift = document.getElementById('hud-shift')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudStreak = document.getElementById('hud-streak')!;
    this.hudStars = document.getElementById('hud-stars')!;
    this.btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.orderModeBadge = document.getElementById('order-mode-badge')!;
    this.targetAngleDisplay = document.getElementById('target-angle-display')!;
    this.currentAngleDisplay = document.getElementById('current-angle-display')!;
    this.angleLockStatus = document.getElementById('angle-lock-status')!;
    this.coordStatusBadge = document.getElementById('coord-status-badge')!;
    this.coordGrid = document.getElementById('coord-grid')!;
    this.quadGrid = document.getElementById('quad-grid')!;
    this.rewardTiers = document.getElementById('reward-tiers')!;
    this.dockBtn = document.getElementById('dock-btn') as HTMLButtonElement;
    this.feedbackBox = document.getElementById('feedback-box')!;

    this.titleBestScore = document.getElementById('title-best-score')!;
    this.shiftKicker = document.getElementById('shift-kicker')!;
    this.shiftTitle = document.getElementById('shift-title')!;
    this.shiftSubtitle = document.getElementById('shift-subtitle')!;
    this.sumScore = document.getElementById('sum-score')!;
    this.sumStars = document.getElementById('sum-stars')!;
    this.sumAccuracy = document.getElementById('sum-accuracy')!;

    this.quadButtons = Array.from(this.quadGrid.querySelectorAll<HTMLButtonElement>('.quad-btn'));

    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.callbacks.onStartGame();
    });
    // Allow tapping anywhere on the title overlay backdrop to start easily on mobile
    this.titleOverlay.addEventListener('click', (ev) => {
      if (ev.target === this.titleOverlay) {
        this.callbacks.onStartGame();
      }
    });

    document.getElementById('btn-next-shift')?.addEventListener('click', () => {
      this.callbacks.onNextShift();
    });
    document.getElementById('btn-replay-shift')?.addEventListener('click', () => {
      this.callbacks.onReplayShift();
    });

    document.getElementById('btn-step-ccw')?.addEventListener('click', () => {
      this.callbacks.onStepStop(1);
    });
    document.getElementById('btn-step-cw')?.addEventListener('click', () => {
      this.callbacks.onStepStop(-1);
    });
    document.getElementById('btn-nudge-ccw')?.addEventListener('click', () => {
      this.callbacks.onNudgeDeg(15);
    });
    document.getElementById('btn-nudge-cw')?.addEventListener('click', () => {
      this.callbacks.onNudgeDeg(-15);
    });

    this.quadButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.quad as QuadrantKey;
        if (q) this.callbacks.onSelectQuadrant(q);
      });
    });

    this.dockBtn.addEventListener('click', () => {
      this.callbacks.onAttemptDock();
    });

    this.btnHint.addEventListener('click', () => {
      this.callbacks.onToggleHint();
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });
  }

  public setHighScoreBanner(highScore: number, bestStreak: number): void {
    if (highScore > 0) {
      this.titleBestScore.textContent = `Best Score: ${highScore}  •  Best Streak: ${bestStreak}`;
    } else {
      this.titleBestScore.textContent = '';
    }
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    this.btnMute.classList.toggle('active', !muted);
  }

  public setFeedback(text: string, tone: 'neutral' | 'success' | 'gentle' = 'neutral'): void {
    this.feedbackBox.textContent = text;
    this.feedbackBox.classList.remove('success', 'gentle');
    if (tone === 'success') this.feedbackBox.classList.add('success');
    if (tone === 'gentle') this.feedbackBox.classList.add('gentle');
  }

  public showShiftSummary(shift: number, score: number, stars: number, accuracyPct: number): void {
    this.shiftKicker.textContent = `Shift ${shift} Complete`;
    const titles = [
      'TWILIGHT WARMUP CLEARED',
      'FULL WHEEL MASTERED',
      'DEGREE DIAL ACE',
      'COTERMINAL NAVIGATOR',
      'BOARDWALK VIRTUOSO',
    ];
    this.shiftTitle.textContent = titles[Math.min(shift - 1, titles.length - 1)];
    this.shiftSubtitle.textContent =
      shift < 4
        ? `Ready for Shift ${shift + 1}? New angles and exact radical challenges await!`
        : `Endless Twilight Express unlocked — keep your streak glowing across the bay!`;
    this.sumScore.textContent = String(score);
    this.sumStars.textContent = `★ ${stars}`;
    this.sumAccuracy.textContent = `${accuracyPct}%`;
  }

  public sync(state: GameStateSnapshot, order: PassengerOrder | null, nearestStopLabel: string): void {
    const isPlaying = state.screen === 'playing';
    const isTitle = state.screen === 'title';
    const isSummary = state.screen === 'shift_complete';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.shiftOverlay.classList.toggle('hidden', !isSummary);
    this.topHud.classList.toggle('visible', !isTitle);
    this.operatorConsole.classList.toggle('visible', isPlaying);

    this.hudShift.textContent = `${state.shift} • ${Math.min(state.orderIndex + 1, state.ordersPerShift)}/${state.ordersPerShift}`;
    this.hudScore.textContent = String(state.score);
    this.hudStreak.textContent = String(state.streak);
    this.hudStars.textContent = `★ ${state.stars}`;

    this.btnHint.textContent = state.hintsEnabled ? 'Hint: ON' : 'Hint: OFF';
    this.btnHint.classList.toggle('active', state.hintsEnabled);

    if (!order) return;

    const orderKey = `${state.shift}-${state.orderIndex}-${order.promptLabel}`;
    if (orderKey !== this.currentOrderKey) {
      this.currentOrderKey = orderKey;
      this.rebuildCoordChips(order.choices);
    }

    // Target & category badge
    this.targetAngleDisplay.textContent = `θ = ${order.promptLabel}`;
    this.orderModeBadge.textContent = order.category;
    this.orderModeBadge.className = 'badge';
    if (order.category === 'Coterminal') this.orderModeBadge.classList.add('coterminal');
    if (order.category === 'Negative') this.orderModeBadge.classList.add('negative');

    // Live wheel angle
    const degRounded = Math.round(state.currentAngleDeg);
    const firstLine = this.currentAngleDisplay.firstElementChild as HTMLElement | null;
    if (firstLine) {
      firstLine.textContent = `Wheel: ${nearestStopLabel} (${degRounded}°)`;
    }

    if (state.isResetting) {
      this.angleLockStatus.textContent = 'Cycling cabin around...';
      this.angleLockStatus.style.color = '#ffd166';
    } else if (state.angleLocked) {
      this.angleLockStatus.textContent = 'ANGLE LOCKED ✓';
      this.angleLockStatus.style.color = '#5effb8';
    } else {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      this.angleLockStatus.textContent = coarse ? 'Drag wheel / tap ±15°' : 'Drag wheel / ◀ ▶';
      this.angleLockStatus.style.color = '#a9b4d9';
    }

    // Selected coordinate highlight
    this.coordStatusBadge.textContent = state.selectedCoord ? 'Tagged ✓' : 'Pick Tag';
    this.coordStatusBadge.className = state.selectedCoord ? 'badge locked' : 'badge';
    this.coordButtons.forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.coord === state.selectedCoord);
    });

    // Selected quadrant highlight
    this.quadButtons.forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.quad === state.selectedQuadrant);
    });

    // Reward cycle highlight (1, 2, 3)
    const tiers = this.rewardTiers.querySelectorAll<HTMLElement>('.reward-tier');
    tiers.forEach((el) => {
      const tier = Number(el.dataset.tier);
      el.classList.toggle('active', tier === state.rewardTier);
    });

    // Dock button readiness
    const ready = state.angleLocked && Boolean(state.selectedCoord) && Boolean(state.selectedQuadrant) && !state.isResetting;
    this.dockBtn.classList.toggle('ready', ready);
    this.dockBtn.textContent = ready
      ? `DOCK CABIN (${'★'.repeat(state.rewardTier)})`
      : 'DOCK CABIN';
  }

  private rebuildCoordChips(choices: string[]): void {
    this.coordGrid.innerHTML = '';
    this.coordButtons = [];
    choices.forEach((coord) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coord-chip';
      btn.dataset.coord = coord;
      btn.textContent = coord;
      btn.addEventListener('click', () => {
        this.callbacks.onSelectCoord(coord);
      });
      this.coordGrid.appendChild(btn);
      this.coordButtons.push(btn);
    });
  }
}
