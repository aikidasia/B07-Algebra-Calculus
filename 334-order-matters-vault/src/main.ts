import Phaser from 'phaser';
import { buildAuditDeck } from './puzzles';
import { SoundManager } from './sound';
import type { AuditCase, GameHandle, GameScreenState } from './types';
import { VaultUI } from './ui';
import { VaultScene } from './VaultScene';

class OrderMattersVaultGame {
  private phaserGame: Phaser.Game;
  private scene: VaultScene;
  private sound: SoundManager;
  private ui: VaultUI;

  private deck: AuditCase[] = [];
  private runCount = 0;
  private paused = false;
  private advanceTimeout: number | null = null;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private lastGamepadButtons: boolean[] = [];

  private state: GameScreenState = {
    screen: 'title',
    score: 0,
    lives: 3,
    caseIndex: 0,
    totalCases: 8,
    caseType: null,
    accuracy: 100,
    elapsedSeconds: 0,
    penaltySeconds: 0,
    lockdownRemaining: 0,
    lockdowns: 0,
    attempts: 0,
    correctCount: 0,
    drawerOpen: false,
    player: {
      x: 0,
      y: 0,
      orderChoice: null,
      nValue: 6,
      rValue: 3,
      inputBuffer: '',
    },
  };

  constructor() {
    this.sound = new SoundManager();
    this.scene = new VaultScene();

    this.ui = new VaultUI(this.sound, this.scene, {
      onStartAudit: () => this.startAudit(),
      onNewAudit: () => this.startAudit(),
      onCaseSolved: (points) => this.handleCaseSolved(points),
      onAttemptFailed: (penaltySeconds) => this.handleAttemptFailed(penaltySeconds),
      onDrawerToggled: (open) => {
        this.state.drawerOpen = open;
      },
    });

    const mount = document.getElementById('phaser-root');
    if (!mount) throw new Error('Missing #phaser-root mount element');

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: mount,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0d121a',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%',
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    };

    this.phaserGame = new Phaser.Game(config);

    // Handle WebGL context loss gracefully
    this.phaserGame.events.once(Phaser.Core.Events.READY, () => {
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.style.touchAction = 'none';
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          this.paused = true;
        });
        canvas.addEventListener('webglcontextrestored', () => {
          this.paused = false;
        });
      }
    });

    void this.sound.init();
    this.ui.showTitle();
    this.registerDebugHandle();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.tick(ts));
  }

  private registerDebugHandle(): void {
    const handle: GameHandle = {
      state: this.state,
      sim: (seconds: number) => this.sim(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startAudit: () => this.startAudit(),
      getCurrentCase: () => this.deck[this.state.caseIndex] ?? null,
    };
    window.game = handle;
  }

  startAudit(): void {
    if (this.advanceTimeout !== null) {
      window.clearTimeout(this.advanceTimeout);
      this.advanceTimeout = null;
    }

    this.deck = buildAuditDeck(this.runCount);
    this.runCount += 1;

    this.state.screen = 'playing';
    this.state.score = 0;
    this.state.lives = 3;
    this.state.caseIndex = 0;
    this.state.totalCases = this.deck.length;
    this.state.accuracy = 100;
    this.state.elapsedSeconds = 0;
    this.state.penaltySeconds = 0;
    this.state.lockdownRemaining = 0;
    this.state.lockdowns = 0;
    this.state.attempts = 0;
    this.state.correctCount = 0;
    this.state.drawerOpen = false;

    this.ui.showPlaying();
    this.loadCurrentCase();
  }

  private loadCurrentCase(): void {
    const c = this.deck[this.state.caseIndex];
    if (!c) {
      this.finishAudit();
      return;
    }
    this.state.caseType = c.type;
    this.ui.loadCase(c);
    this.syncPlayerSnapshot();
    this.ui.updateHudAndLockdown(this.state, 0);
  }

  private handleCaseSolved(points: number): void {
    this.state.attempts += 1;
    this.state.correctCount += 1;
    this.state.score += points;
    this.state.accuracy = Math.round((this.state.correctCount / this.state.attempts) * 100);
    this.ui.updateHudAndLockdown(this.state, 0);

    if (this.advanceTimeout !== null) {
      window.clearTimeout(this.advanceTimeout);
    }
    this.advanceTimeout = window.setTimeout(() => {
      this.advanceTimeout = null;
      if (this.state.screen !== 'playing') return;
      this.state.caseIndex += 1;
      if (this.state.caseIndex >= this.deck.length) {
        this.finishAudit();
      } else {
        this.loadCurrentCase();
      }
    }, 1050);
  }

  private handleAttemptFailed(penaltySeconds: number): void {
    this.state.attempts += 1;
    this.state.lockdowns += 1;
    this.state.penaltySeconds += penaltySeconds;
    this.state.lockdownRemaining = 3.0;
    this.state.score = Math.max(0, this.state.score - 25);
    this.state.accuracy = Math.round((this.state.correctCount / this.state.attempts) * 100);
    this.ui.updateHudAndLockdown(this.state, 0);
  }

  private finishAudit(): void {
    this.state.screen = 'gameover';
    this.state.caseType = null;
    this.sound.playSfx('victory');
    this.ui.showReport(this.state);
  }

  private syncPlayerSnapshot(): void {
    const snap = this.ui.getPlayerInputSnapshot();
    this.state.player.orderChoice = snap.orderChoice;
    this.state.player.nValue = snap.nValue;
    this.state.player.rValue = snap.rValue;
    this.state.player.inputBuffer = snap.inputBuffer;
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const isDown = Boolean(pad.buttons[idx]?.pressed);
      const wasDown = Boolean(this.lastGamepadButtons[idx]);
      return isDown && !wasDown;
    };

    if (pressed(0)) {
      if (this.state.screen === 'title' || this.state.screen === 'gameover') {
        this.sound.unlockAndStartBgm();
        this.startAudit();
      } else {
        this.ui.submitCurrentAnswer();
      }
    }
    if (pressed(3) && this.state.screen === 'playing') {
      this.ui.setDrawerOpen(!this.state.drawerOpen);
    }

    this.lastGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  sim(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds / 0.05));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.step(dt);
    }
  }

  private step(dt: number): void {
    if (this.paused) return;
    this.scene.stepVisuals(dt);

    if (this.state.screen === 'playing') {
      this.state.elapsedSeconds += dt;
      if (this.state.lockdownRemaining > 0) {
        this.state.lockdownRemaining = Math.max(0, this.state.lockdownRemaining - dt);
      }
      this.syncPlayerSnapshot();
      this.ui.updateHudAndLockdown(this.state, dt);
    }
  }

  private tick(ts: number): void {
    const dt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1000));
    this.lastTimestamp = ts;
    this.pollGamepad();
    if (!this.paused && this.state.screen === 'playing') {
      this.state.elapsedSeconds += dt;
      if (this.state.lockdownRemaining > 0) {
        this.state.lockdownRemaining = Math.max(0, this.state.lockdownRemaining - dt);
      }
      this.syncPlayerSnapshot();
      this.ui.updateHudAndLockdown(this.state, dt);
    }
    this.rafId = requestAnimationFrame((nextTs) => this.tick(nextTs));
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback safely if fonts API fails
    }
  }
  new OrderMattersVaultGame();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
