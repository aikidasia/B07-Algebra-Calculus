import { LEVELS } from '../levels';
import { formatFactor, getDegree } from '../math/polynomial';
import { sound } from '../audio';
import type { BlueprintScene } from '../scenes/BlueprintScene';
import type { GameStateSnapshot } from '../types';

export class HudController {
  private scene: BlueprintScene;

  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private hudLayer: HTMLElement;
  private hudLevelTag: HTMLElement;
  private hudLevelName: HTMLElement;
  private hudGoalPill: HTMLElement;
  private hudScore: HTMLElement;
  private feedbackBanner: HTMLElement;

  private btnSign: HTMLButtonElement;
  private signSymbol: HTMLElement;
  private degreeVal: HTMLElement;
  private equationStrip: HTMLElement;
  private btnLaunch: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnReset: HTMLButtonElement;
  private btnLevels: HTMLButtonElement;

  private approvedDock: HTMLElement;
  private approvedTitle: HTMLElement;
  private approvedEq: HTMLElement;
  private btnNextLevel: HTMLButtonElement;

  private levelsModal: HTMLElement;
  private levelGrid: HTMLElement;
  private btnCloseLevels: HTMLButtonElement;

  private lastEquationSignature = '';

  constructor(scene: BlueprintScene) {
    this.scene = scene;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.hudLayer = document.getElementById('hud-layer')!;
    this.hudLevelTag = document.getElementById('hud-level-tag')!;
    this.hudLevelName = document.getElementById('hud-level-name')!;
    this.hudGoalPill = document.getElementById('hud-goal-pill')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.feedbackBanner = document.getElementById('feedback-banner')!;

    this.btnSign = document.getElementById('btn-sign') as HTMLButtonElement;
    this.signSymbol = document.getElementById('sign-symbol')!;
    this.degreeVal = document.getElementById('degree-val')!;
    this.equationStrip = document.getElementById('equation-strip')!;
    this.btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
    this.btnLevels = document.getElementById('btn-levels') as HTMLButtonElement;

    this.approvedDock = document.getElementById('approved-dock')!;
    this.approvedTitle = document.getElementById('approved-title')!;
    this.approvedEq = document.getElementById('approved-eq')!;
    this.btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

    this.levelsModal = document.getElementById('levels-modal')!;
    this.levelGrid = document.getElementById('level-grid')!;
    this.btnCloseLevels = document.getElementById('btn-close-levels') as HTMLButtonElement;

    this.bindEvents();
    this.syncMuteButton();
  }

  private bindEvents(): void {
    const startAction = () => {
      this.titleOverlay.classList.add('hidden');
      this.hudLayer.classList.remove('hidden');
      this.scene.startGame();
    };
    this.startBtn.addEventListener('click', startAction);

    this.btnSign.addEventListener('click', () => this.scene.toggleLeadSign());
    this.btnLaunch.addEventListener('click', () => this.scene.launchOrRewind());
    this.btnReset.addEventListener('click', () => this.scene.resetCurrentLevel());
    this.btnMute.addEventListener('click', () => {
      sound.toggleMute();
      this.syncMuteButton();
    });

    this.btnLevels.addEventListener('click', () => {
      sound.play('click');
      this.openLevelsModal();
    });
    this.btnCloseLevels.addEventListener('click', () => {
      sound.play('click');
      this.levelsModal.classList.add('hidden');
    });

    this.btnNextLevel.addEventListener('click', () => {
      this.approvedDock.classList.add('hidden');
      this.scene.nextLevel();
    });

    // Keyboard shortcuts for crisp desktop play
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const snap = this.scene.getSnapshot();
      if (snap.mode === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          startAction();
        }
        return;
      }
      if (!this.levelsModal.classList.contains('hidden')) {
        if (e.code === 'Escape') {
          this.levelsModal.classList.add('hidden');
        }
        return;
      }

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (snap.mode === 'approved') {
          this.approvedDock.classList.add('hidden');
          this.scene.nextLevel();
        } else {
          this.scene.launchOrRewind();
        }
      } else if (e.code === 'KeyS') {
        this.scene.toggleLeadSign();
      } else if (e.code === 'KeyR') {
        this.scene.resetCurrentLevel();
      } else if (e.code === 'KeyM') {
        sound.toggleMute();
        this.syncMuteButton();
      }
    });
  }

  public syncFromState(state: GameStateSnapshot): void {
    if (state.mode === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.hudLayer.classList.add('hidden');
      this.approvedDock.classList.add('hidden');
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');

    const spec = LEVELS[state.levelIndex] ?? LEVELS[0];
    this.hudLevelTag.textContent = `LVL ${state.levelIndex + 1}/${LEVELS.length}`;
    this.hudLevelName.textContent = spec.name;
    this.hudGoalPill.innerHTML = spec.goalText;
    this.hudScore.textContent = String(state.score);

    // Lead Sign & Degree Parity
    const isNeg = state.leadSign < 0;
    this.signSymbol.textContent = isNeg ? '−' : '+';
    this.btnSign.classList.toggle('neg', isNeg);

    const deg = getDegree(state.roots);
    this.degreeVal.textContent = `${deg} · ${deg % 2 === 0 ? 'EVEN' : 'ODD'}`;

    // Launch button state
    if (state.mode === 'riding' || state.mode === 'rewinding') {
      this.btnLaunch.textContent = 'REWIND';
      this.btnLaunch.classList.add('riding');
    } else {
      this.btnLaunch.textContent = 'LAUNCH';
      this.btnLaunch.classList.remove('riding');
    }

    // Approved dock visibility
    if (state.mode === 'approved') {
      this.approvedDock.classList.remove('hidden');
      this.approvedTitle.textContent =
        state.levelIndex === LEVELS.length - 1 ? 'ALL BLUEPRINTS APPROVED!' : 'BLUEPRINT APPROVED!';
      this.approvedEq.textContent = state.equation;
      this.btnNextLevel.textContent =
        state.levelIndex === LEVELS.length - 1 ? 'REPLAY FROM LVL 1' : 'NEXT BLUEPRINT';
    } else {
      this.approvedDock.classList.add('hidden');
    }

    // Rebuild interactive equation strip only when roots/sign/level changed
    const sig = `${state.levelIndex}|${state.leadSign}|${JSON.stringify(state.roots)}`;
    if (sig !== this.lastEquationSignature) {
      this.lastEquationSignature = sig;
      this.renderEquationStrip(state, spec.maxRoots);
    }
  }

  public showFeedback(message: string, tone: 'info' | 'warn' | 'ok'): void {
    this.feedbackBanner.textContent = message;
    this.feedbackBanner.className = 'feedback-banner';
    if (!message) {
      this.feedbackBanner.classList.add('empty');
    } else if (tone === 'warn') {
      this.feedbackBanner.classList.add('warn');
    } else if (tone === 'ok') {
      this.feedbackBanner.classList.add('ok');
    }
  }

  private renderEquationStrip(state: GameStateSnapshot, maxRoots: number): void {
    this.equationStrip.innerHTML = '';

    const prefix = document.createElement('span');
    prefix.className = 'eq-prefix';
    prefix.textContent = `y = ${state.leadSign > 0 ? '+' : '−'}`;
    this.equationStrip.appendChild(prefix);

    // Fetch live root IDs via scene snapshot order (roots array index matches scene.roots order)
    const internalRoots = (this.scene as unknown as { roots: Array<{ id: number; x: number; multiplicity: 1 | 2 }> }).roots;

    internalRoots.forEach((root) => {
      const isEven = root.multiplicity === 2;
      const pill = document.createElement('div');
      pill.className = `factor-pill${isEven ? ' even' : ''}`;

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'nudge-btn';
      minusBtn.textContent = '‹';
      minusBtn.title = 'Move root left';
      minusBtn.addEventListener('click', () => this.scene.nudgeRoot(root.id, -1));

      const expr = document.createElement('span');
      expr.className = 'factor-expr';
      expr.textContent = formatFactor(root);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'nudge-btn';
      plusBtn.textContent = '›';
      plusBtn.title = 'Move root right';
      plusBtn.addEventListener('click', () => this.scene.nudgeRoot(root.id, 1));

      const multBtn = document.createElement('button');
      multBtn.type = 'button';
      multBtn.className = 'mult-btn';
      multBtn.textContent = isEven ? '² BOUNCE' : '¹ CROSS';
      multBtn.title = 'Toggle Odd Cross / Even Bounce';
      multBtn.addEventListener('click', () => this.scene.toggleRootMultiplicity(root.id));

      pill.append(minusBtn, expr, plusBtn, multBtn);

      if (internalRoots.length > 1) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'del-root-btn';
        delBtn.textContent = '×';
        delBtn.title = 'Remove root';
        delBtn.addEventListener('click', () => this.scene.removeRoot(root.id));
        pill.appendChild(delBtn);
      }

      this.equationStrip.appendChild(pill);
    });

    if (internalRoots.length < maxRoots) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'add-root-btn';
      addBtn.textContent = '+ ROOT';
      addBtn.addEventListener('click', () => this.scene.addRoot());
      this.equationStrip.appendChild(addBtn);
    }
  }

  private openLevelsModal(): void {
    const progress = this.scene.getProgress();
    const cleared = new Set(progress.clearedLevels);
    this.levelGrid.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'lvl-card';
      if (idx === progress.currentLevelIndex) card.classList.add('active');
      if (cleared.has(idx)) card.classList.add('cleared');

      const isUnlocked = idx <= progress.unlockedLevel || cleared.has(idx);
      card.disabled = !isUnlocked;

      card.innerHTML = `
        <span class="num">BLUEPRINT 0${lvl.id}</span>
        <span class="name">${lvl.name}</span>
        <span class="status">${cleared.has(idx) ? '✓ APPROVED' : isUnlocked ? lvl.subtitle : 'LOCKED'}</span>
      `;

      card.addEventListener('click', () => {
        sound.play('click');
        this.levelsModal.classList.add('hidden');
        this.scene.loadLevel(idx);
      });
      this.levelGrid.appendChild(card);
    });

    this.levelsModal.classList.remove('hidden');
  }

  private syncMuteButton(): void {
    this.btnMute.textContent = sound.isMuted() ? 'SFX OFF' : 'SFX ON';
  }
}
