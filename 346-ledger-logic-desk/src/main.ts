import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { DeskCanvas } from './deskCanvas';
import { SCENARIOS } from './scenarios';
import { DeskAudio } from './sound';
import type { GameHandle, GameScreen, GameStateSnapshot, PersistedProgress } from './types';
import { WorkspaceUI } from './workspaceUI';

const SAVE_KEY = 'ledger-logic-desk-v1';

class LedgerLogicApp {
  private screen: GameScreen = 'title';
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;

  private deskCanvas: DeskCanvas;
  private audio: DeskAudio;
  private ui: WorkspaceUI;

  private titleOverlayEl: HTMLElement;
  private workspaceEl: HTMLElement;
  private startBtnEl: HTMLButtonElement;

  constructor() {
    const canvas = document.getElementById('desk-canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error('Missing #desk-canvas');

    this.titleOverlayEl = document.getElementById('title-overlay')!;
    this.workspaceEl = document.getElementById('workspace-shell')!;
    this.startBtnEl = document.getElementById('start-btn') as HTMLButtonElement;

    this.deskCanvas = new DeskCanvas(canvas);
    this.audio = new DeskAudio(false);

    this.ui = new WorkspaceUI({
      onHighlight: () => this.audio.playHighlight(),
      onPickup: () => this.audio.playPickup(),
      onDrop: () => this.audio.playDrop(),
      onRemove: () => this.audio.playRemove(),
      onError: () => {
        this.audio.playError();
        navigator.vibrate?.(25);
      },
      onCheckStep: (idx) => this.audio.playCheck(idx),
      onApprove: () => {
        this.audio.playApprove();
        this.deskCanvas.triggerApprovalBurst(0.68, 0.52);
        navigator.vibrate?.([15, 40, 20]);
        void this.persist();
      },
      onScenarioChange: () => {
        this.syncHandleState();
      },
      onToggleRadio: () => {
        void this.handleToggleRadio();
      },
      onToggleMute: () => {
        this.audio.toggleMute();
        this.syncAudioUI();
        this.syncHandleState();
      },
      onRestartShift: () => {
        this.screen = 'playing';
        void this.persist();
        this.syncHandleState();
      },
      onStateChanged: () => {
        if (!this.ui) return;
        if (this.ui.isSummaryOpen()) {
          this.screen = 'summary';
        } else if (this.screen === 'summary') {
          this.screen = 'playing';
        }
        this.syncHandleState();
      },
    });

    this.startBtnEl.addEventListener('click', () => this.startGame());
    this.titleOverlayEl.addEventListener('click', (e) => {
      if (e.target === this.titleOverlayEl) {
        this.startGame();
      }
    });

    window.addEventListener('resize', () => this.deskCanvas.resize());
    window.addEventListener('keydown', this.handleKeyDown);

    this.exposeWindowHandle();
    this.syncAudioUI();
    void this.hydrate();
    this.startLoop();
  }

  private async hydrate(): Promise<void> {
    try {
      const saved = await loadState<PersistedProgress>(SAVE_KEY, {
        solvedIds: [],
        bestScore: 0,
        radioMuted: false,
      });
      if (saved && Array.isArray(saved.solvedIds)) {
        this.ui.hydrateProgress(saved.solvedIds, saved.bestScore || 0);
      }
    } catch {
      // Ignore storage errors
    }
    this.syncHandleState();
  }

  private async persist(): Promise<void> {
    try {
      const payload: PersistedProgress = {
        solvedIds: this.ui.getSolvedIds(),
        bestScore: this.ui.getScore(),
        radioMuted: !this.audio.isRadioEnabled(),
      };
      await saveState(SAVE_KEY, payload);
    } catch {
      // Ignore storage errors
    }
  }

  startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.titleOverlayEl.classList.add('hidden');
    this.workspaceEl.classList.remove('hidden');
    void this.audio.initAndUnlock().then(() => {
      this.syncAudioUI();
      this.syncHandleState();
    });
    this.audio.playHighlight();
    this.syncHandleState();
  }

  private async handleToggleRadio(): Promise<void> {
    await this.audio.toggleRadio();
    this.syncAudioUI();
    void this.persist();
    this.syncHandleState();
  }

  private syncAudioUI(): void {
    this.ui.setRadioVisual(this.audio.isRadioPlaying(), this.audio.isMuted());
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startGame();
      return;
    }
    if (this.screen === 'playing') {
      if (e.key === 'Enter' && !this.ui.isVerified()) {
        this.ui.runSimulation();
      } else if (e.key === 'm' || e.key === 'M') {
        void this.handleToggleRadio();
      }
    }
  };

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      if (!this.paused) {
        this.deskCanvas.step(dt);
      }
      this.deskCanvas.render();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private buildSnapshot(): GameStateSnapshot {
    const sc = this.ui.getScenario();
    return {
      screen: this.screen,
      score: this.ui.getScore(),
      lives: 3,
      scenarioIndex: this.ui.getScenarioIndex(),
      scenarioId: sc.id,
      solvedCount: this.ui.getSolvedIds().length,
      totalScenarios: SCENARIOS.length,
      radioPlaying: this.audio.isRadioPlaying(),
      muted: this.audio.isMuted(),
      highlightedCount: this.ui.getHighlightedCount(),
      placedCount: this.ui.getPlacedCount(),
      verified: this.ui.isVerified(),
      player: {
        role: 'Operations Analyst',
        casesApproved: this.ui.getSolvedIds().length,
        cleanApprovals: this.ui.getCleanApprovals(),
      },
    };
  }

  private syncHandleState(): void {
    if (window.game) {
      window.game.state = this.buildSnapshot();
    }
  }

  private exposeWindowHandle(): void {
    const handle: GameHandle = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.deskCanvas.step(dt);
        }
        this.deskCanvas.render();
        this.syncHandleState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      selectScenario: (index: number) => this.ui.loadScenario(index),
      toggleRadio: () => {
        void this.handleToggleRadio();
      },
      autoSolveCurrentForTest: () => this.ui.autoSolveCurrentForTest(),
    };
    window.game = handle;
  }

  dispose(): void {
    window.cancelAnimationFrame(this.rafId);
    this.ui.dispose();
    this.audio.dispose();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready.finally(() => {
    new LedgerLogicApp();
  });
});
