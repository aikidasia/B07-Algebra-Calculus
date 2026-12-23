import Phaser from 'phaser';
import { SCENARIOS } from './data/scenarios';
import { DamScene } from './scenes/DamScene';
import { SoundController } from './systems/audio';
import { formatSigned } from './systems/calculus';
import { GameHandle, GameStateSnapshot, RiemannMethod, ScreenMode } from './types';

class IntegralReservoirApp {
  private phaserGame!: Phaser.Game;
  private scene!: DamScene;
  private audio: SoundController;

  private screen: ScreenMode = 'title';
  private score = 0;
  private lives = 3;
  private paused = false;
  private completedScenarios = new Set<string>();
  private lastGamepadPoll = 0;
  private prevGamepadButtons: boolean[] = [];

  // DOM references
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private hudOverlay = document.getElementById('hud-overlay') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private helpModal = document.getElementById('help-modal') as HTMLDivElement;
  private victoryModal = document.getElementById('victory-modal') as HTMLDivElement;

  private elScenarioIdx = document.getElementById('scenario-index') as HTMLSpanElement;
  private elSpikePill = document.getElementById('spike-pill') as HTMLSpanElement;
  private elScenarioTitle = document.getElementById('scenario-title') as HTMLDivElement;
  private elStatSum = document.getElementById('stat-sum') as HTMLSpanElement;
  private elStatBounds = document.getElementById('stat-bounds') as HTMLSpanElement;
  private elStatError = document.getElementById('stat-error') as HTMLSpanElement;
  private elStatDt = document.getElementById('stat-dt') as HTMLSpanElement;
  private elStatScore = document.getElementById('stat-score') as HTMLSpanElement;

  private elGaugeError = document.getElementById('gauge-error') as HTMLDivElement;
  private elGaugeErrorText = document.getElementById('gauge-error-text') as HTMLSpanElement;
  private elGaugeBasin = document.getElementById('gauge-basin') as HTMLDivElement;
  private elGaugeBasinText = document.getElementById('gauge-basin-text') as HTMLSpanElement;
  private elGaugeSurge = document.getElementById('gauge-surge') as HTMLDivElement;
  private elGaugeSurgeText = document.getElementById('gauge-surge-text') as HTMLSpanElement;

  private elFtcToast = document.getElementById('ftc-toast') as HTMLDivElement;
  private elFtcEq = document.getElementById('ftc-eq') as HTMLDivElement;
  private elFtcDetail = document.getElementById('ftc-detail') as HTMLDivElement;

  private nSlider = document.getElementById('n-slider') as HTMLInputElement;
  private nValue = document.getElementById('n-value') as HTMLSpanElement;
  private btnNDown = document.getElementById('btn-n-down') as HTMLButtonElement;
  private btnNUp = document.getElementById('btn-n-up') as HTMLButtonElement;
  private btnProbe = document.getElementById('btn-probe') as HTMLButtonElement;
  private btnFtc = document.getElementById('btn-ftc') as HTMLButtonElement;
  private btnFtcLabel = document.getElementById('btn-ftc-label') as HTMLSpanElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnCloseHelp = document.getElementById('btn-close-help') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private victoryScore = document.getElementById('victory-score') as HTMLDivElement;
  private methodButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.method-btn'));

  constructor() {
    this.audio = new SoundController();
  }

  public async boot(): Promise<void> {
    // Wait for offline OFL fonts before creating canvas text
    try {
      await document.fonts.ready;
    } catch {
      // ignore font API fallback
    }

    // Preload audio assets in background (will unlock on first gesture)
    void this.audio.preload();

    this.scene = new DamScene();
    this.scene.setCallbacks({
      onReady: () => {
        this.btnStart.disabled = false;
        this.syncHud();
        this.syncWindowHandle();
      },
      onStateChange: () => {
        this.syncHud();
        this.syncWindowHandle();
      },
    });

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#07111e',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    };

    this.phaserGame = new Phaser.Game(config);

    // Handle WebGL context loss gracefully
    this.phaserGame.events.once('ready', () => {
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    });

    this.bindControls();
    this.registerWindowHandle();
    this.startGamepadLoop();
  }

  private bindControls(): void {
    // Start button & tap-anywhere on title overlay card
    this.btnStart.addEventListener('click', () => this.startGame());

    // Method selection
    for (const btn of this.methodButtons) {
      btn.addEventListener('click', () => {
        const m = btn.dataset.method as RiemannMethod;
        this.selectMethod(m);
      });
    }

    // Partition slider & step buttons
    this.nSlider.addEventListener('input', () => {
      this.setN(Number(this.nSlider.value));
    });
    this.btnNDown.addEventListener('click', () => this.setN(this.scene.n - 2));
    this.btnNUp.addEventListener('click', () => this.setN(this.scene.n + 2));

    // Adaptive Probe toggle
    this.btnProbe.addEventListener('click', () => this.toggleProbe());

    // Lock FTC / Next Scenario button
    this.btnFtc.addEventListener('click', () => {
      if (this.scene.ftcUnlocked) {
        this.nextScenario();
      } else {
        this.tryUnlockFtc();
      }
    });

    // Help & Mute & Replay
    this.btnHelp.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('switch');
      this.helpModal.classList.add('visible');
    });
    this.btnCloseHelp.addEventListener('click', () => {
      this.audio.play('switch');
      this.helpModal.classList.remove('visible');
    });
    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });
    this.btnReplay.addEventListener('click', () => this.restartShift());

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'p' || e.key.toLowerCase() === 'e')) {
        return;
      }

      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!this.btnStart.disabled) this.startGame();
        }
        return;
      }

      if (this.helpModal.classList.contains('visible')) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === '?') {
          this.helpModal.classList.remove('visible');
        }
        return;
      }

      if (this.screen === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          this.restartShift();
        }
        return;
      }

      const key = e.key.toLowerCase();
      if (key === '1') this.selectMethod('left');
      else if (key === '2') this.selectMethod('right');
      else if (key === '3') this.selectMethod('midpoint');
      else if (key === '4') this.selectMethod('trapezoid');
      else if (e.key === 'ArrowLeft' || key === 'a') this.setN(this.scene.n - 2);
      else if (e.key === 'ArrowRight' || key === 'd') this.setN(this.scene.n + 2);
      else if (key === 'p') this.toggleProbe();
      else if (key === 'e' || e.key === 'Enter') {
        if (this.scene.ftcUnlocked) this.nextScenario();
        else this.tryUnlockFtc();
      } else if (key === 'm') {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
      } else if (e.key === '?') {
        this.helpModal.classList.toggle('visible');
      }
    });
  }

  private startGamepadLoop(): void {
    const poll = (now: number) => {
      requestAnimationFrame(poll);
      if (now - this.lastGamepadPoll < 120) return;
      this.lastGamepadPoll = now;

      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const gp = pads[0];
      if (!gp) return;

      const pressed = (idx: number) => Boolean(gp.buttons[idx]?.pressed);
      const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

      if (this.screen === 'title') {
        if (justPressed(0) || justPressed(9)) {
          if (!this.btnStart.disabled) this.startGame();
        }
      } else if (this.screen === 'playing') {
        if (pressed(14) || (gp.axes[0] ?? 0) < -0.5) this.setN(this.scene.n - 1);
        if (pressed(15) || (gp.axes[0] ?? 0) > 0.5) this.setN(this.scene.n + 1);
        if (justPressed(4)) {
          const order: RiemannMethod[] = ['left', 'right', 'midpoint', 'trapezoid'];
          const idx = (order.indexOf(this.scene.method) + 3) % 4;
          this.selectMethod(order[idx]);
        }
        if (justPressed(5)) {
          const order: RiemannMethod[] = ['left', 'right', 'midpoint', 'trapezoid'];
          const idx = (order.indexOf(this.scene.method) + 1) % 4;
          this.selectMethod(order[idx]);
        }
        if (justPressed(2)) this.toggleProbe();
        if (justPressed(0)) {
          if (this.scene.ftcUnlocked) this.nextScenario();
          else this.tryUnlockFtc();
        }
      }

      this.prevGamepadButtons = gp.buttons.map((b) => b.pressed);
    };
    requestAnimationFrame(poll);
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.play('switch', 1.05);
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.hudOverlay.classList.remove('hidden');
    this.victoryModal.classList.remove('visible');
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';
    this.syncHud();
    this.syncWindowHandle();
  }

  public restartShift(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('switch');
    this.score = 0;
    this.lives = 3;
    this.completedScenarios.clear();
    this.victoryModal.classList.remove('visible');
    this.screen = 'playing';
    this.scene.loadScenario(0);
    this.syncHud();
    this.syncWindowHandle();
  }

  public selectMethod(method: RiemannMethod): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('switch', 1.0);
    this.scene.setMethod(method);
  }

  public setN(n: number): void {
    this.audio.unlockAndStartBgm();
    const prev = this.scene.n;
    const clamped = Math.max(2, Math.min(64, Math.round(n)));
    if (clamped === prev) return;
    const rate = 0.85 + (clamped / 64) * 0.45;
    this.audio.play('tick', rate, 0.45);
    this.scene.setPartitionCount(clamped);
    if (this.scene.evaluation.sum >= 0) {
      this.audio.play('water_fill', 1.0, 0.22);
    } else {
      this.audio.play('water_drain', 1.0, 0.22);
    }
  }

  public toggleProbe(): void {
    this.audio.unlockAndStartBgm();
    const next = !this.scene.probeActive;
    this.scene.setProbeActive(next);
    this.audio.play(next ? 'probe_lock' : 'switch', 1.0, 0.65);
  }

  public tryUnlockFtc(): void {
    this.audio.unlockAndStartBgm();
    const ev = this.scene.evaluation;
    if (!ev.withinTolerance) {
      this.audio.play('alarm', 1.0, 0.6);
      // Briefly shake the error gauge to signal tolerance not yet met
      this.elGaugeError.style.transform = 'scale(1.08)';
      setTimeout(() => {
        this.elGaugeError.style.transform = '';
      }, 180);
      return;
    }

    const scenario = this.scene.getScenario();
    this.scene.triggerFtcUnlock();
    this.audio.play('ftc_unlock', 1.0, 0.7);

    if (!this.completedScenarios.has(scenario.id)) {
      this.completedScenarios.add(scenario.id);
      const precisionBonus = Math.round(Math.max(0, (1 - ev.absError / scenario.tolerance) * 250));
      const efficiencyBonus = Math.round(Math.max(0, (64 - this.scene.n) * 4));
      const probeBonus = this.scene.probeActive && scenario.hasFlowSpikes ? 150 : 0;
      this.score += 300 + precisionBonus + efficiencyBonus + probeBonus;
    }

    this.syncHud();
    this.syncWindowHandle();
  }

  public nextScenario(): void {
    this.audio.unlockAndStartBgm();
    if (this.scene.scenarioIndex < SCENARIOS.length - 1) {
      this.audio.play('complete', 1.0, 0.65);
      this.scene.loadScenario(this.scene.scenarioIndex + 1);
    } else {
      this.audio.play('complete', 1.1, 0.75);
      this.screen = 'gameover';
      this.victoryScore.textContent = `FINAL SCORE: ${this.score}`;
      this.victoryModal.classList.add('visible');
      this.syncWindowHandle();
    }
  }

  private syncHud(): void {
    const scenario = this.scene.getScenario();
    const ev = this.scene.evaluation;

    // Header scenario info
    this.elScenarioIdx.textContent = `0${scenario.index} / 0${SCENARIOS.length}`;
    this.elScenarioTitle.textContent = scenario.title;
    this.elSpikePill.classList.toggle('active', scenario.hasFlowSpikes);

    // Telemetry stats
    this.elStatSum.textContent = `${formatSigned(ev.sum, 1)} L`;
    this.elStatBounds.textContent = `[${ev.lowerBound.toFixed(0)}, ${ev.upperBound.toFixed(0)}]`;
    this.elStatError.textContent = `±${ev.absError.toFixed(2)} / ${scenario.tolerance.toFixed(1)}`;
    this.elStatError.className = `stat-value ${ev.withinTolerance || this.scene.ftcUnlocked ? 'ok' : ev.absError > scenario.tolerance * 2 ? 'danger' : 'warn'}`;
    this.elStatDt.textContent = `${ev.avgDt.toFixed(2)} h`;
    this.elStatScore.textContent = `${this.score}`;

    // Flashing Gauges state
    const errHigh = !this.scene.ftcUnlocked && !ev.withinTolerance;
    this.elGaugeError.classList.toggle('alert', errHigh);
    this.elGaugeError.classList.toggle('nominal', !errHigh);
    this.elGaugeErrorText.textContent = this.scene.ftcUnlocked ? 'FTC LOCK' : errHigh ? 'ERR HIGH' : 'IN SPEC';

    const waterLvl = this.scene.getDisplayedWaterLevel();
    const basinWarn = waterLvl < scenario.safeMin || waterLvl > scenario.safeMax;
    this.elGaugeBasin.classList.toggle('alert', basinWarn);
    this.elGaugeBasin.classList.toggle('nominal', !basinWarn);
    this.elGaugeBasinText.textContent = basinWarn ? (waterLvl > scenario.safeMax ? 'OVERFLOW' : 'LOW LVL') : 'BASIN OK';

    const surgeWarn = scenario.hasFlowSpikes && !this.scene.ftcUnlocked && !this.scene.probeActive;
    this.elGaugeSurge.classList.toggle('alert', surgeWarn);
    this.elGaugeSurge.classList.toggle('nominal', !surgeWarn);
    this.elGaugeSurgeText.textContent = surgeWarn ? 'SURGE!' : this.scene.probeActive ? 'LOCKED' : 'CALM';

    // Method buttons active highlight
    for (const btn of this.methodButtons) {
      btn.classList.toggle('active', btn.dataset.method === this.scene.method);
    }

    // Partition slider & readout
    this.nSlider.value = String(this.scene.n);
    this.nValue.textContent = `n = ${this.scene.n}`;

    // Adaptive Probe button
    this.btnProbe.classList.toggle('probe-active', this.scene.probeActive);
    this.btnProbe.innerHTML = this.scene.probeActive
      ? `<span>◎ PROBE ON (${ev.inflectionPoints.length})</span>`
      : `<span>◎ PROBE</span>`;

    // FTC Unlock / Next Scenario button
    this.btnFtc.classList.remove('ready', 'next-mode');
    if (this.scene.ftcUnlocked) {
      this.btnFtc.classList.add('next-mode');
      this.btnFtcLabel.textContent =
        this.scene.scenarioIndex < SCENARIOS.length - 1 ? 'NEXT SCENARIO →' : 'FINISH SHIFT ✓';
      // Show FTC exact equation banner
      const fb = scenario.antiderivative(scenario.b);
      const fa = scenario.antiderivative(scenario.a);
      this.elFtcEq.textContent = `∫[${scenario.a},${scenario.b}] r(t) dt = F(${scenario.b}) − F(${scenario.a}) = ${fb.toFixed(2)} − (${fa.toFixed(2)}) = ${formatSigned(ev.exactIntegral, 2)} L`;
      this.elFtcDetail.textContent = `Antiderivative: ${scenario.antiderivativeLabel}`;
      this.elFtcToast.classList.add('visible');
    } else {
      this.elFtcToast.classList.remove('visible');
      if (ev.withinTolerance) {
        this.btnFtc.classList.add('ready');
        this.btnFtcLabel.textContent = 'UNLOCK FTC ✓';
      } else {
        this.btnFtcLabel.textContent = 'LOCK FTC';
      }
    }
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const scenario = this.scene.getScenario();
    const ev = this.scene.evaluation;
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      level: scenario.index,
      scenarioId: scenario.id,
      method: this.scene.method,
      n: this.scene.n,
      probeActive: this.scene.probeActive,
      ftcUnlocked: this.scene.ftcUnlocked,
      riemannSum: Number(ev.sum.toFixed(3)),
      exactIntegral: Number(ev.exactIntegral.toFixed(3)),
      absError: Number(ev.absError.toFixed(3)),
      tolerance: scenario.tolerance,
      waterLevel: Number(this.scene.getDisplayedWaterLevel().toFixed(1)),
      warningActive: this.scene.isWarningActive(),
      player: { x: this.scene.n, y: Math.round(this.scene.getDisplayedWaterLevel()) },
    };
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene.stepSim(dt);
        }
        this.syncHud();
        this.syncWindowHandle();
      },
      pause: () => {
        this.paused = true;
        this.phaserGame.scene.pause('DamScene');
      },
      resume: () => {
        this.paused = false;
        this.phaserGame.scene.resume('DamScene');
      },
      setMethod: (m: RiemannMethod) => this.selectMethod(m),
      setN: (n: number) => this.setN(n),
      toggleProbe: () => this.toggleProbe(),
      unlockFtc: () => this.tryUnlockFtc(),
      nextScenario: () => this.nextScenario(),
      startGame: () => this.startGame(),
    };
    window.game = handle;
  }

  private syncWindowHandle(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }
}

const app = new IntegralReservoirApp();
void app.boot();
