import { LEVELS } from './levels';
import { formatEquation, formatNum, parseEquation } from './math';
import { CanyonScene } from './scenes/CanyonScene';
import { GameAudio } from './audio';
import { getTotalStars, saveProgress } from './storage';
import { GameStateSnapshot, ParabolaParams, SaveData } from './types';

export class UIController {
  private scene: CanyonScene;
  private audio: GameAudio;
  private saveData: SaveData;

  private topHud = document.getElementById('top-hud')!;
  private controlDeck = document.getElementById('control-deck')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private levelsModal = document.getElementById('levels-modal')!;
  private victoryModal = document.getElementById('victory-modal')!;
  private statusToast = document.getElementById('status-toast')!;

  private hudLevelTitle = document.getElementById('hud-level-title')!;
  private hudLevelGoal = document.getElementById('hud-level-goal')!;
  private hudAttempts = document.getElementById('hud-attempts')!;
  private hudTotalStars = document.getElementById('hud-total-stars')!;
  private eqArcTag = document.getElementById('eq-arc-tag')!;
  private equationInput = document.getElementById('equation-input') as HTMLInputElement;

  private valA = document.getElementById('val-a')!;
  private valH = document.getElementById('val-h')!;
  private valK = document.getElementById('val-k')!;
  private needleA = document.getElementById('needle-a')!;
  private needleH = document.getElementById('needle-h')!;
  private needleK = document.getElementById('needle-k')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnLevels = document.getElementById('btn-levels') as HTMLButtonElement;
  private btnCloseLevels = document.getElementById('btn-close-levels') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay-level') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next-level') as HTMLButtonElement;
  private levelGrid = document.getElementById('level-grid')!;

  private victoryTitle = document.getElementById('victory-title')!;
  private victoryStars = document.getElementById('victory-stars')!;
  private victoryEq = document.getElementById('victory-eq')!;
  private victorySummary = document.getElementById('victory-summary')!;
  private titleControlsHint = document.getElementById('title-controls-hint')!;

  private toastTimer: number | null = null;

  constructor(scene: CanyonScene, audio: GameAudio, saveData: SaveData) {
    this.scene = scene;
    this.audio = audio;
    this.saveData = saveData;

    this.adaptTouchCopy();
    this.bindDOM();
    this.bindSceneEvents();
    this.updateMuteIcon();
    this.renderLevelGrid();
  }

  private adaptTouchCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.titleControlsHint.textContent =
        'Drag the gold & teal handles • Tap dials or equation • Tap LAUNCH';
    }
  }

  private bindDOM(): void {
    // Start Expedition button (and tapping anywhere on title backdrop)
    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startGame();
    });
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.startGame();
      }
    });

    // Launch & Reset
    this.btnLaunch.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.launch();
    });

    this.btnReset.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.resetLevelParams();
    });

    // Mute toggle
    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    // Level Selector modal
    this.btnLevels.addEventListener('click', () => {
      this.audio.playUi();
      this.renderLevelGrid();
      this.levelsModal.classList.remove('hidden');
    });
    this.btnCloseLevels.addEventListener('click', () => {
      this.audio.playUi();
      this.levelsModal.classList.add('hidden');
    });
    this.levelsModal.addEventListener('click', (e) => {
      if (e.target === this.levelsModal) {
        this.levelsModal.classList.add('hidden');
      }
    });

    // Victory modal buttons
    this.btnReplay.addEventListener('click', () => {
      this.audio.playUi();
      this.victoryModal.classList.add('hidden');
      this.scene.setScreenMode('playing');
      this.scene.loadLevel(this.scene.getSnapshot().levelIndex, true);
    });

    this.btnNext.addEventListener('click', () => {
      this.audio.playUi();
      this.victoryModal.classList.add('hidden');
      const nextIdx = (this.scene.getSnapshot().levelIndex + 1) % LEVELS.length;
      this.scene.setScreenMode('playing');
      this.scene.loadLevel(nextIdx, true);
      this.saveData.currentLevelIndex = nextIdx;
      void saveProgress(this.saveData);
    });

    // Brass dial +/- steppers
    document.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const param = btn.dataset.param as keyof ParabolaParams;
        const delta = parseFloat(btn.dataset.delta || '0');
        const cur = this.scene.getSnapshot().parabola;
        this.scene.setParams({ [param]: cur[param] + delta }, 'ui');
      });
    });

    // Direct Equation Input
    const commitEquation = () => {
      const parsed = parseEquation(this.equationInput.value);
      if (parsed) {
        this.equationInput.classList.remove('invalid');
        this.scene.setParams(parsed, 'ui');
      } else {
        this.equationInput.classList.add('invalid');
        this.showToast('Use vertex form: y = a(x - h)² + k (e.g. y = -0.25(x - 6)^2 + 6)', 'warn');
      }
    };

    this.equationInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        commitEquation();
        this.equationInput.blur();
      }
    });
    this.equationInput.addEventListener('blur', () => {
      commitEquation();
    });

    // Keyboard shortcuts (Space to launch, R to reset, Arrow keys to nudge vertex)
    window.addEventListener('keydown', (e) => {
      if (document.activeElement === this.equationInput) return;

      const snap = this.scene.getSnapshot();
      if (snap.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (snap.screen !== 'playing') return;
      if (!this.levelsModal.classList.contains('hidden')) {
        if (e.code === 'Escape') this.levelsModal.classList.add('hidden');
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.scene.launch();
      } else if (e.code === 'KeyR') {
        this.scene.resetLevelParams();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        this.scene.setParams({ h: snap.parabola.h + 0.25 }, 'ui');
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this.scene.setParams({ h: snap.parabola.h - 0.25 }, 'ui');
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        this.scene.setParams({ k: snap.parabola.k + 0.25 }, 'ui');
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        this.scene.setParams({ k: snap.parabola.k - 0.25 }, 'ui');
      }
    });
  }

  private bindSceneEvents(): void {
    this.scene.bus.on('paramsChanged', (params) => {
      this.syncParamControls(params);
    });

    this.scene.bus.on('stateChanged', (snap) => {
      this.syncHud(snap);
    });

    this.scene.bus.on('toast', (msg, tone) => {
      this.showToast(msg, tone);
    });

    this.scene.bus.on('levelCleared', ({ level, stars, attempts, scoreGain, params, landX }) => {
      const prevStars = this.saveData.starsByLevel[level.id] || 0;
      if (stars > prevStars) {
        this.saveData.starsByLevel[level.id] = stars;
      }
      this.saveData.highScore = Math.max(this.saveData.highScore, this.scene.getSnapshot().score);
      const total = getTotalStars(this.saveData);
      this.scene.updateTotalStars(total);
      void saveProgress(this.saveData);

      this.victoryTitle.textContent =
        level.id === LEVELS.length ? 'All Valleys Supplied!' : `L${level.id} Complete!`;
      this.victoryStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      this.victoryEq.textContent = formatEquation(params.a, params.h, params.k);
      this.victorySummary.textContent = `Landed at x = ${landX} in ${attempts} ${attempts === 1 ? 'try' : 'tries'} (+${scoreGain} pts).`;
      this.btnNext.textContent = level.id === LEVELS.length ? 'Back to Valley 1' : 'Next Valley →';
      this.victoryModal.classList.remove('hidden');
      this.renderLevelGrid();
    });
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUi();
    this.titleOverlay.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.controlDeck.classList.remove('hidden');
    this.scene.setScreenMode('playing');
    const level = this.scene.getCurrentLevel();
    this.showToast(level.hint, 'info');
  }

  private syncParamControls(params: ParabolaParams): void {
    if (document.activeElement !== this.equationInput) {
      this.equationInput.value = formatEquation(params.a, params.h, params.k);
      this.equationInput.classList.remove('invalid');
    }

    this.valA.textContent = formatNum(params.a);
    this.valH.textContent = formatNum(params.h);
    this.valK.textContent = formatNum(params.k);

    // Rotate brass dial needles smoothly (-125deg to +125deg)
    const rotA = ((params.a - -2.0) / 3.5) * 250 - 125;
    const rotH = ((params.h - 1.0) / 13.5) * 250 - 125;
    const rotK = (params.k / 9.75) * 250 - 125;
    this.needleA.style.transform = `translate(-50%, -100%) rotate(${rotA}deg)`;
    this.needleH.style.transform = `translate(-50%, -100%) rotate(${rotH}deg)`;
    this.needleK.style.transform = `translate(-50%, -100%) rotate(${rotK}deg)`;

    if (params.a < 0) {
      this.eqArcTag.textContent = 'ARC DOWN (a < 0)';
      this.eqArcTag.classList.remove('inverted');
    } else if (params.a > 0) {
      this.eqArcTag.textContent = 'INVERTED UP (a > 0)';
      this.eqArcTag.classList.add('inverted');
    } else {
      this.eqArcTag.textContent = 'FLAT LINE (a = 0)';
      this.eqArcTag.classList.add('inverted');
    }
  }

  private syncHud(snap: GameStateSnapshot): void {
    const level = LEVELS[snap.levelIndex];
    this.hudLevelTitle.textContent = `L${level.id}: ${level.name}`;
    this.hudLevelGoal.textContent = level.subtitle;
    this.hudAttempts.textContent = `Try #${snap.attempts}`;
    this.hudTotalStars.textContent = `★ ${snap.totalStars}/${LEVELS.length * 3}`;
    this.btnLaunch.disabled = snap.launching;
    this.syncParamControls(snap.parabola);
  }

  private renderLevelGrid(): void {
    const activeIdx = this.scene.getSnapshot().levelIndex;
    this.levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const stars = this.saveData.starsByLevel[lvl.id] || 0;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `level-tile${idx === activeIdx ? ' active' : ''}`;
      tile.innerHTML = `
        <span class="level-tile-num">VALLEY ${lvl.id}</span>
        <span class="level-tile-name">${lvl.name}</span>
        <span class="level-tile-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
      `;
      tile.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUi();
        this.levelsModal.classList.add('hidden');
        this.victoryModal.classList.add('hidden');
        this.scene.setScreenMode('playing');
        this.scene.loadLevel(idx, true);
        this.saveData.currentLevelIndex = idx;
        void saveProgress(this.saveData);
      });
      this.levelGrid.appendChild(tile);
    });
  }

  private showToast(message: string, tone: 'info' | 'warn' | 'good'): void {
    this.statusToast.textContent = message;
    this.statusToast.classList.remove('hidden', 'warn', 'good');
    if (tone === 'warn') this.statusToast.classList.add('warn');
    if (tone === 'good') this.statusToast.classList.add('good');

    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.statusToast.classList.add('hidden');
    }, 4200);
  }

  private updateMuteIcon(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }
}
