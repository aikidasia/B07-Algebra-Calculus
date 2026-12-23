import { ConicParams, GameScreen, LevelDef } from './types';
import { formatEquationHTML, formatInvariantText } from './math/conics';
import { LEVELS } from './levels';

export interface UICallbacks {
  onStart: () => void;
  onLaunch: () => void;
  onReset: () => void;
  onRotate: () => void;
  onSelectLevel: (index: number) => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onToggleMute: () => boolean;
}

export class PlanetariumUI {
  private uiLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private titleControlHint: HTMLElement;

  private hudLevelNum: HTMLElement;
  private hudConicType: HTMLElement;
  private hudLevelTitle: HTMLElement;
  private hudEqPlaque: HTMLElement;
  private hudEqTarget: HTMLElement;
  private hudEqLive: HTMLElement;
  private hudEqLiveLabel: HTMLElement;
  private hudScore: HTMLElement;
  private hudHint: HTMLElement;
  private hudInvariant: HTMLElement;
  private hudAstrolabe: HTMLElement;

  private btnHint: HTMLButtonElement;
  private btnLevels: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnRotate: HTMLButtonElement;
  private btnReset: HTMLButtonElement;
  private btnLaunch: HTMLButtonElement;

  private levelModal: HTMLElement;
  private levelGrid: HTMLElement;
  private btnCloseLevels: HTMLButtonElement;

  private completeOverlay: HTMLElement;
  private completeEyebrow: HTMLElement;
  private completeTitle: HTMLElement;
  private completeOrbitPts: HTMLElement;
  private completeEqPts: HTMLElement;
  private completeTotalPts: HTMLElement;
  private btnReplayLevel: HTMLButtonElement;
  private btnNextLevel: HTMLButtonElement;

  private callbacks: UICallbacks;
  private hintVisible = false;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    this.uiLayer = document.getElementById('ui-layer')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.titleControlHint = document.getElementById('title-control-hint')!;

    this.hudLevelNum = document.getElementById('hud-level-num')!;
    this.hudConicType = document.getElementById('hud-conic-type')!;
    this.hudLevelTitle = document.getElementById('hud-level-title')!;
    this.hudEqPlaque = document.getElementById('hud-eq-plaque')!;
    this.hudEqTarget = document.getElementById('hud-eq-target')!;
    this.hudEqLive = document.getElementById('hud-eq-live')!;
    this.hudEqLiveLabel = document.getElementById('hud-eq-live-label')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudHint = document.getElementById('hud-hint')!;
    this.hudInvariant = document.getElementById('hud-invariant')!;
    this.hudAstrolabe = document.getElementById('hud-astrolabe')!;

    this.btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
    this.btnLevels = document.getElementById('btn-levels') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnRotate = document.getElementById('btn-rotate') as HTMLButtonElement;
    this.btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
    this.btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;

    this.levelModal = document.getElementById('level-modal')!;
    this.levelGrid = document.getElementById('level-grid')!;
    this.btnCloseLevels = document.getElementById('btn-close-levels') as HTMLButtonElement;

    this.completeOverlay = document.getElementById('complete-overlay')!;
    this.completeEyebrow = document.getElementById('complete-eyebrow')!;
    this.completeTitle = document.getElementById('complete-title')!;
    this.completeOrbitPts = document.getElementById('complete-orbit-pts')!;
    this.completeEqPts = document.getElementById('complete-eq-pts')!;
    this.completeTotalPts = document.getElementById('complete-total-pts')!;
    this.btnReplayLevel = document.getElementById('btn-replay-level') as HTMLButtonElement;
    this.btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

    // Device-aware control hint
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.titleControlHint.textContent = 'Drag gold foci & handles · Tap LAUNCH PROBE';
    }

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnLaunch.addEventListener('click', () => this.callbacks.onLaunch());
    this.btnReset.addEventListener('click', () => this.callbacks.onReset());
    this.btnRotate.addEventListener('click', () => this.callbacks.onRotate());

    this.btnHint.addEventListener('click', () => {
      this.hintVisible = !this.hintVisible;
      this.hudHint.classList.toggle('hud-hidden', !this.hintVisible);
    });

    this.btnLevels.addEventListener('click', () => {
      this.levelModal.classList.remove('hud-hidden');
    });

    this.btnCloseLevels.addEventListener('click', () => {
      this.levelModal.classList.add('hud-hidden');
    });

    this.levelModal.addEventListener('click', (ev) => {
      if (ev.target === this.levelModal) {
        this.levelModal.classList.add('hud-hidden');
      }
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnReplayLevel.addEventListener('click', () => {
      this.completeOverlay.classList.add('hud-hidden');
      this.callbacks.onReplayLevel();
    });

    this.btnNextLevel.addEventListener('click', () => {
      this.completeOverlay.classList.add('hud-hidden');
      this.callbacks.onNextLevel();
    });
  }

  setSceneReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'ENTER DOME';
  }

  setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX';
  }

  setScreen(screen: GameScreen): void {
    const isTitle = screen === 'title';
    this.titleOverlay.classList.toggle('hud-hidden', !isTitle);
    this.uiLayer.classList.toggle('hud-hidden', isTitle);
    if (screen === 'playing') {
      this.completeOverlay.classList.add('hud-hidden');
    }
  }

  updateLevelHeader(level: LevelDef, index: number, clearedLevels: number[]): void {
    const numStr = String(index + 1).padStart(2, '0');
    const totalStr = String(LEVELS.length).padStart(2, '0');
    this.hudLevelNum.textContent = `${numStr} / ${totalStr}`;
    this.hudConicType.textContent = level.conicType.toUpperCase();
    this.hudLevelTitle.textContent = level.name;
    this.hudEqTarget.innerHTML = formatEquationHTML(level.target);
    this.hudHint.textContent = `Clue: ${level.hint}`;
    this.hintVisible = false;
    this.hudHint.classList.add('hud-hidden');
    this.renderLevelGrid(index, clearedLevels);
  }

  updateLiveConic(params: ConicParams, matched: boolean, probeActive: boolean): void {
    this.hudEqLive.innerHTML = formatEquationHTML(params);
    this.hudInvariant.textContent = formatInvariantText(params);
    this.hudAstrolabe.textContent =
      params.orientation === 'horizontal' ? '0° Horizontal' : '90° Vertical';

    this.hudEqPlaque.classList.toggle('locked', matched);
    this.hudEqLiveLabel.textContent = matched ? 'Orbit Locked ✓' : 'Plotted Curve';
    this.hudEqLiveLabel.classList.toggle('locked', matched);
    this.hudEqLiveLabel.classList.toggle('live', !matched);

    this.btnLaunch.classList.toggle('locked', matched);
    this.btnLaunch.textContent = probeActive ? 'IN FLIGHT…' : matched ? 'LAUNCH (LOCKED)' : 'LAUNCH PROBE';
  }

  updateScore(score: number): void {
    this.hudScore.textContent = score.toLocaleString('en-US');
  }

  showTempStatus(msg: string): void {
    this.hudHint.textContent = msg;
    this.hudHint.classList.remove('hud-hidden');
    this.hintVisible = true;
  }

  showLevelComplete(
    level: LevelDef,
    orbitBonus: number,
    eqBonus: number,
    totalScore: number,
    isFinalLevel: boolean
  ): void {
    this.completeEyebrow.textContent = isFinalLevel ? 'All 9 Orbits Calibrated!' : 'Constellation Locked';
    this.completeTitle.textContent = isFinalLevel ? 'Master of the Dome' : `${level.name} Cleared`;
    this.completeOrbitPts.textContent = `+${orbitBonus}`;
    this.completeEqPts.textContent = eqBonus > 0 ? `+${eqBonus}` : '+0';
    this.completeTotalPts.textContent = totalScore.toLocaleString('en-US');
    this.btnNextLevel.textContent = isFinalLevel ? 'PLAY AGAIN' : 'NEXT ORBIT';
    this.completeOverlay.classList.remove('hud-hidden');
  }

  private renderLevelGrid(activeIndex: number, clearedLevels: number[]): void {
    this.levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.className = 'level-item';
      if (idx === activeIndex) btn.classList.add('active');
      const isCleared = clearedLevels.includes(lvl.id);
      if (isCleared) btn.classList.add('cleared');

      btn.innerHTML = `
        <div class="level-item-top">
          <span>${String(idx + 1).padStart(2, '0')} · ${lvl.conicType}</span>
          <span class="level-item-check">${isCleared ? '★ CLEARED' : ''}</span>
        </div>
        <div class="level-item-name">${lvl.name}</div>
      `;
      btn.addEventListener('click', () => {
        this.levelModal.classList.add('hud-hidden');
        this.callbacks.onSelectLevel(idx);
      });
      this.levelGrid.appendChild(btn);
    });
  }
}
