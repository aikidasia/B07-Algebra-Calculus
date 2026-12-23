import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  DominoRuleId,
  ExprNode,
  GameHandle,
  GameScreen,
  GameStateSnapshot,
  SpotCheckResult,
} from './types';
import {
  attemptDominoSnap,
  cloneExpr,
  DOMINO_CATALOG,
  evalExpr,
  exprComplexity,
  exprToText,
  findMatchingNodeId,
  resetUidCounter,
  structEqual,
  TEST_ANGLES,
} from './math/trigEngine';
import { LEVELS } from './levels';
import { SoundSystem } from './audio';
import { OscilloscopeCanvas } from './canvasBg';
import { renderDominoTray, renderExprTree } from './renderer';

interface SavedProgress {
  bestScore: number;
  highestLevel: number;
}

class TrigDominoesGame {
  private bg: OscilloscopeCanvas;
  private sound: SoundSystem;
  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private currentExpr: ExprNode;
  private targetExpr: ExprNode;
  private initialComplexity = 1;
  private targetComplexity = 1;
  private undoStack: ExprNode[] = [];
  private selectedDominoId: DominoRuleId | null = null;
  private selectedNodeId: string | null = null;
  private morphedNodeId: string | null = null;
  private steps = 0;
  private mistakes = 0;
  private score = 0;
  private streak = 0;
  private hintIndex = 0;
  private paused = false;
  private rafId = 0;
  private lastTs = 0;
  private bestScore = 0;
  private highestLevel = 0;
  private levelClearTimeout: number | null = null;

  // DOM elements
  private titleOverlay: HTMLElement;
  private hudLayer: HTMLElement;
  private levelClearOverlay: HTMLElement;
  private victoryOverlay: HTMLElement;
  private lhsContainer: HTMLElement;
  private rhsContainer: HTMLElement;
  private lhsPanel: HTMLElement;
  private gatePanel: HTMLElement;
  private dominoTray: HTMLElement;
  private spotBar: HTMLElement;
  private spotStatus: HTMLElement;
  private spotProbes: HTMLElement;
  private hintBanner: HTMLElement;
  private levelBadge: HTMLElement;
  private levelNameEl: HTMLElement;
  private scoreEl: HTMLElement;
  private compFill: HTMLElement;
  private compPctEl: HTMLElement;
  private btnUndo: HTMLButtonElement;
  private btnReset: HTMLButtonElement;
  private btnHint: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private controlHintEl: HTMLElement;

  constructor() {
    const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.bg = new OscilloscopeCanvas(canvas);
    this.sound = new SoundSystem();

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudLayer = document.getElementById('game-hud')!;
    this.levelClearOverlay = document.getElementById('level-clear-overlay')!;
    this.victoryOverlay = document.getElementById('victory-overlay')!;
    this.lhsContainer = document.getElementById('lhs-expr')!;
    this.rhsContainer = document.getElementById('rhs-expr')!;
    this.lhsPanel = document.getElementById('lhs-panel')!;
    this.gatePanel = document.getElementById('gate-panel')!;
    this.dominoTray = document.getElementById('domino-tray')!;
    this.spotBar = document.getElementById('spot-bar')!;
    this.spotStatus = document.getElementById('spot-status')!;
    this.spotProbes = document.getElementById('spot-probes')!;
    this.hintBanner = document.getElementById('hint-banner')!;
    this.levelBadge = document.getElementById('level-badge')!;
    this.levelNameEl = document.getElementById('level-name')!;
    this.scoreEl = document.getElementById('score-val')!;
    this.compFill = document.getElementById('comp-fill')!;
    this.compPctEl = document.getElementById('comp-pct')!;
    this.btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
    this.btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
    this.btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.controlHintEl = document.getElementById('control-hint')!;

    this.currentExpr = LEVELS[0].initialExpr();
    this.targetExpr = LEVELS[0].targetExpr();

    this.bindEvents();
    this.updateControlCopy();
    this.registerWindowHandle();
    this.loadLevel(0, false);
    this.setScreen('title');

    void this.initAsync();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async initAsync(): Promise<void> {
    await this.sound.init();
    this.updateMuteButton();
    const saved = await loadState<SavedProgress>('trig_dominoes_v1', {
      bestScore: 0,
      highestLevel: 0,
    });
    this.bestScore = saved.bestScore || 0;
    this.highestLevel = saved.highestLevel || 0;
  }

  private saveProgress(): void {
    this.bestScore = Math.max(this.bestScore, this.score);
    this.highestLevel = Math.max(this.highestLevel, this.levelIndex);
    void saveState<SavedProgress>('trig_dominoes_v1', {
      bestScore: this.bestScore,
      highestLevel: this.highestLevel,
    });
  }

  private updateControlCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHintEl.textContent = isTouch
      ? 'Tap a domino, then tap a term — or drag directly onto the signal'
      : 'Click or drag a domino onto a matching term · Keys 1–5 select · Z undo · H hint';
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.bg.resize());

    // Start CTA
    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playSelect();
      this.startGame();
    });

    // Allow tapping anywhere on title card backdrop to start on touch
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.sound.unlockAndStartBgm();
        this.sound.playSelect();
        this.startGame();
      }
    });

    // Next level & Replay buttons
    document.getElementById('btn-next-level')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playSelect();
      if (this.levelIndex + 1 < LEVELS.length) {
        this.loadLevel(this.levelIndex + 1, true);
        this.setScreen('playing');
      } else {
        this.setScreen('victory');
      }
    });

    document.getElementById('btn-play-again')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playSelect();
      this.score = 0;
      this.streak = 0;
      this.loadLevel(0, true);
      this.setScreen('playing');
    });

    // HUD controls
    this.btnUndo.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.undoStep();
    });

    this.btnReset.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUndo();
      this.loadLevel(this.levelIndex, true);
    });

    this.btnHint.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.showHint();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    // Clicking empty space in LHS panel applies armed domino to root expression
    this.lhsPanel.addEventListener('click', () => {
      if (this.screen !== 'playing') return;
      if (this.selectedDominoId) {
        this.trySnap(this.selectedDominoId, this.currentExpr.id, this.lhsPanel);
      } else {
        this.selectedNodeId = this.currentExpr.id;
        this.renderBoard();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.sound.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.sound.unlockAndStartBgm();
        this.sound.playSelect();
        this.startGame();
        return;
      }
      if (this.screen === 'levelclear' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        document.getElementById('btn-next-level')!.click();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === 'z' || e.key === 'Z') {
        this.undoStep();
      } else if (e.key === 'r' || e.key === 'R') {
        this.sound.playUndo();
        this.loadLevel(this.levelIndex, true);
      } else if (e.key === 'h' || e.key === 'H') {
        this.showHint();
      } else if (e.key === 'Escape') {
        this.selectedDominoId = null;
        this.selectedNodeId = null;
        this.renderBoard();
      } else if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const lvl = LEVELS[this.levelIndex];
        if (idx < lvl.dominoes.length) {
          this.handleDominoSelect(lvl.dominoes[idx]);
        }
      }
    });
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.btnMute.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.btnMute.classList.toggle('is-muted', muted);
  }

  private setScreen(screen: GameScreen): void {
    this.screen = screen;
    this.titleOverlay.classList.toggle('is-hidden', screen !== 'title');
    this.hudLayer.classList.toggle('is-hidden', screen === 'title');
    this.levelClearOverlay.classList.toggle('is-hidden', screen !== 'levelclear');
    this.victoryOverlay.classList.toggle('is-hidden', screen !== 'victory');

    if (screen === 'victory') {
      const vicScore = document.getElementById('victory-score')!;
      vicScore.textContent = `${this.score.toLocaleString()} PTS`;
      this.saveProgress();
    }
  }

  private startGame(): void {
    this.score = 0;
    this.streak = 0;
    this.loadLevel(0, false);
    this.setScreen('playing');
  }

  public loadLevel(index: number, resetMistakes = true): void {
    if (this.levelClearTimeout !== null) {
      window.clearTimeout(this.levelClearTimeout);
      this.levelClearTimeout = null;
    }
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = LEVELS[this.levelIndex];
    resetUidCounter();
    this.currentExpr = lvl.initialExpr();
    this.targetExpr = lvl.targetExpr();
    this.initialComplexity = Math.max(2, exprComplexity(this.currentExpr));
    this.targetComplexity = exprComplexity(this.targetExpr);
    this.undoStack = [];
    this.selectedDominoId = null;
    this.selectedNodeId = null;
    this.morphedNodeId = null;
    this.steps = 0;
    if (resetMistakes) this.mistakes = 0;
    this.hintIndex = 0;

    this.hintBanner.classList.add('is-hidden');
    this.gatePanel.classList.remove('is-unlocked');
    this.lhsPanel.classList.remove('is-error', 'is-compressed');

    this.renderDefaultSpotCheck();
    this.renderBoard();
    this.updateHud();
  }

  private computeCompressionPct(): number {
    if (structEqual(this.currentExpr, this.targetExpr)) return 100;
    const cur = exprComplexity(this.currentExpr);
    const span = Math.max(1, this.initialComplexity - this.targetComplexity);
    const progress = (this.initialComplexity - cur) / span;
    return Math.max(8, Math.min(92, Math.round(15 + progress * 77)));
  }

  private updateHud(): void {
    const lvl = LEVELS[this.levelIndex];
    this.levelBadge.textContent = `${lvl.code} · ${this.levelIndex + 1}/${LEVELS.length}`;
    this.levelNameEl.textContent = `${lvl.title} — ${lvl.subtitle}`;
    this.scoreEl.textContent = String(this.score);

    const pct = this.computeCompressionPct();
    this.compFill.style.width = `${pct}%`;
    this.compPctEl.textContent = `${pct}%`;
    this.bg.setCompression(pct / 100);

    this.btnUndo.disabled = this.undoStack.length === 0;
  }

  private renderDefaultSpotCheck(): void {
    this.spotBar.classList.remove('is-valid', 'is-error');
    this.spotStatus.textContent = 'LIVE NUMERIC SPOT-CHECKER · ARMED';
    this.spotProbes.innerHTML = TEST_ANGLES.map((ang) => {
      const val = evalExpr(this.currentExpr, ang);
      return `<span class="probe-chip">x=${ang.toFixed(2)} → <b>${val.toFixed(3)}</b></span>`;
    }).join('');
  }

  private renderSpotCheckResult(res: SpotCheckResult): void {
    this.spotBar.classList.remove('is-valid', 'is-error');
    this.spotBar.classList.add(res.valid ? 'is-valid' : 'is-error');
    this.spotStatus.textContent = res.reason;

    if (res.samples.length === 0) {
      this.spotProbes.innerHTML = '';
      return;
    }

    this.spotProbes.innerHTML = res.samples
      .map((s) => {
        if (s.passed) {
          return `<span class="probe-chip is-ok">x=${s.angle.toFixed(2)}: ${s.afterVal.toFixed(3)} ✓</span>`;
        }
        const rhsStr = Number.isFinite(s.afterVal) ? s.afterVal.toFixed(3) : 'ERR';
        return `<span class="probe-chip is-bad">x=${s.angle.toFixed(2)}: ${s.beforeVal.toFixed(3)} ≠ ${rhsStr} ✕</span>`;
      })
      .join('');
  }

  private renderBoard(): void {
    // Render Active LHS
    this.lhsContainer.innerHTML = '';
    const lhsEl = renderExprTree(this.currentExpr, {
      interactive: this.screen === 'playing',
      selectedNodeId: this.selectedNodeId,
      highlightedNodeId: this.morphedNodeId,
      armedDomino: this.selectedDominoId,
      onNodeClick: (nodeId, el) => this.handleNodeClick(nodeId, el),
      onNodeHover: () => this.sound.playHover(),
    });
    this.lhsContainer.appendChild(lhsEl);

    // Render Target RHS
    this.rhsContainer.innerHTML = '';
    const rhsEl = renderExprTree(this.targetExpr, {
      interactive: false,
      selectedNodeId: null,
      highlightedNodeId: null,
      armedDomino: null,
    });
    this.rhsContainer.appendChild(rhsEl);

    // Render Domino Tray
    const lvl = LEVELS[this.levelIndex];
    renderDominoTray(this.dominoTray, lvl.dominoes, {
      selectedDominoId: this.selectedDominoId,
      onSelectDomino: (id) => this.handleDominoSelect(id),
      onDropDomino: (id, x, y) => this.handleDominoDrop(id, x, y),
      onHover: () => this.sound.playHover(),
    });
  }

  private handleDominoSelect(ruleId: DominoRuleId): void {
    this.sound.unlockAndStartBgm();
    if (this.screen !== 'playing') return;

    // If a node was already selected, snap immediately onto that node!
    if (this.selectedNodeId) {
      const targetEl = this.lhsContainer.querySelector(
        `[data-node-id="${this.selectedNodeId}"]`
      ) as HTMLElement | null;
      this.trySnap(ruleId, this.selectedNodeId, targetEl ?? this.lhsPanel);
      return;
    }

    // Toggle arming or auto-snap if player taps an already-armed domino
    if (this.selectedDominoId === ruleId) {
      // Second tap on armed domino -> apply to matching node (or root) for fast one-hand play
      const matchId = findMatchingNodeId(this.currentExpr, ruleId) ?? this.currentExpr.id;
      const targetEl = this.lhsContainer.querySelector(
        `[data-node-id="${matchId}"]`
      ) as HTMLElement | null;
      this.trySnap(ruleId, matchId, targetEl ?? this.lhsPanel);
      return;
    }

    this.sound.playSelect();
    this.selectedDominoId = ruleId;
    this.renderBoard();
  }

  private handleNodeClick(nodeId: string, el: HTMLElement): void {
    this.sound.unlockAndStartBgm();
    if (this.screen !== 'playing') return;

    if (this.selectedDominoId) {
      this.trySnap(this.selectedDominoId, nodeId, el);
    } else {
      this.sound.playSelect();
      this.selectedNodeId = this.selectedNodeId === nodeId ? null : nodeId;
      this.renderBoard();
    }
  }

  private handleDominoDrop(ruleId: DominoRuleId, clientX: number, clientY: number): void {
    this.sound.unlockAndStartBgm();
    if (this.screen !== 'playing') return;

    const hit = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const nodeEl = hit?.closest('[data-node-id]') as HTMLElement | null;
    const inLhsPanel = Boolean(hit?.closest('#lhs-panel'));

    if (nodeEl && this.lhsContainer.contains(nodeEl)) {
      const nodeId = nodeEl.dataset.nodeId!;
      this.trySnap(ruleId, nodeId, nodeEl);
    } else if (inLhsPanel) {
      this.trySnap(ruleId, this.currentExpr.id, this.lhsPanel);
    } else {
      // Dropped outside LHS — arm the domino so player can tap target
      this.sound.playSelect();
      this.selectedDominoId = ruleId;
      this.renderBoard();
    }
  }

  public trySnap(ruleId: DominoRuleId, targetNodeId: string, anchorEl?: HTMLElement | null): boolean {
    if (this.screen !== 'playing') return false;

    const rect = (anchorEl ?? this.lhsPanel).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const result = attemptDominoSnap(this.currentExpr, ruleId, targetNodeId);
    this.renderSpotCheckResult(result.spotCheck);

    if (!result.applied) {
      // Invalid substitution or numeric spot-check failure!
      this.mistakes += 1;
      this.streak = 0;
      this.sound.playReject();
      this.bg.spawnShockwave(cx, cy, '#f87171', true);
      if (navigator.vibrate) navigator.vibrate([30, 20, 30]);

      // Signal expansion / shake animation
      this.lhsPanel.classList.remove('is-error');
      void this.lhsPanel.offsetWidth;
      this.lhsPanel.classList.add('is-error');
      window.setTimeout(() => this.lhsPanel.classList.remove('is-error'), 460);

      this.selectedDominoId = null;
      this.selectedNodeId = null;
      this.renderBoard();
      return false;
    }

    // Valid step! Push undo snapshot, morph expression, fire digital shockwave
    this.undoStack.push(cloneExpr(this.currentExpr));
    this.currentExpr = result.newRoot;
    this.steps += 1;
    this.streak += 1;
    this.morphedNodeId = result.matchedNodeId;
    this.selectedDominoId = null;
    this.selectedNodeId = null;
    this.hintBanner.classList.add('is-hidden');

    const cat = DOMINO_CATALOG[ruleId].category;
    const waveColor =
      cat === 'pythagorean'
        ? '#22d3ee'
        : cat === 'quotient'
          ? '#fbbf24'
          : cat === 'reciprocal' || cat === 'evenodd'
            ? '#e879f9'
            : '#34d399';

    this.sound.playSnapMorph();
    this.bg.spawnShockwave(cx, cy, waveColor, false);
    if (navigator.vibrate) navigator.vibrate(15);

    this.renderBoard();
    this.updateHud();

    // Check if LHS now equals Target RHS!
    if (structEqual(this.currentExpr, this.targetExpr)) {
      this.handleLevelClear();
    }
    return true;
  }

  private handleLevelClear(): void {
    const lvl = LEVELS[this.levelIndex];
    const parBonus = this.steps <= lvl.parSteps ? 150 : 60;
    const cleanBonus = this.mistakes === 0 ? 100 : 0;
    const gained = 250 + parBonus + cleanBonus;
    this.score += gained;
    this.saveProgress();

    this.gatePanel.classList.add('is-unlocked');
    this.lhsPanel.classList.add('is-compressed');
    this.updateHud();

    const gateRect = this.gatePanel.getBoundingClientRect();
    this.bg.triggerGateClear(
      gateRect.left + gateRect.width / 2,
      gateRect.top + gateRect.height / 2
    );
    this.sound.playLevelClear();

    const clearTitle = document.getElementById('clear-title')!;
    const clearSub = document.getElementById('clear-sub')!;
    const clearStats = document.getElementById('clear-stats')!;
    const nextBtn = document.getElementById('btn-next-level')!;

    clearTitle.textContent = `${lvl.code} COMPRESSED`;
    clearSub.textContent = `${lvl.title} telemetry locked through bandwidth gate!`;
    clearStats.innerHTML = `
      <div class="stat-pill"><span>STEPS</span><b>${this.steps} / ${lvl.parSteps} PAR</b></div>
      <div class="stat-pill"><span>ERRORS</span><b>${this.mistakes}</b></div>
      <div class="stat-pill"><span>SCORE</span><b>+${gained}</b></div>
    `;
    nextBtn.textContent =
      this.levelIndex + 1 < LEVELS.length ? 'NEXT CHANNEL →' : 'VIEW FINAL TELEMETRY →';

    this.levelClearTimeout = window.setTimeout(() => {
      this.setScreen('levelclear');
    }, 620);
  }

  private undoStep(): void {
    if (this.undoStack.length === 0 || this.screen !== 'playing') return;
    this.currentExpr = this.undoStack.pop()!;
    this.selectedDominoId = null;
    this.selectedNodeId = null;
    this.morphedNodeId = null;
    this.sound.playUndo();
    this.renderDefaultSpotCheck();
    this.renderBoard();
    this.updateHud();
  }

  private showHint(): void {
    if (this.screen !== 'playing') return;
    const lvl = LEVELS[this.levelIndex];
    const msg = lvl.hints[Math.min(this.hintIndex, lvl.hints.length - 1)];
    this.hintIndex = Math.min(this.hintIndex + 1, lvl.hints.length - 1);
    this.hintBanner.textContent = `HINT · ${msg}`;
    this.hintBanner.classList.remove('is-hidden');
    this.sound.playHint();
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    if (!this.paused) {
      this.bg.update(dt);
    }
    this.bg.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      score: this.score,
      steps: this.steps,
      mistakes: this.mistakes,
      compressionPct: this.computeCompressionPct(),
      muted: this.sound.isMuted(),
      lhsText: exprToText(this.currentExpr),
      targetText: exprToText(this.targetExpr),
      selectedDominoId: this.selectedDominoId,
      selectedNodeId: this.selectedNodeId,
      lives: 3,
      player: {
        level: this.levelIndex + 1,
        score: this.score,
        streak: this.streak,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.bg.update(dt);
        }
        self.bg.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      applyDomino(dominoId: DominoRuleId, targetNodeId?: string) {
        const id = targetNodeId ?? findMatchingNodeId(self.currentExpr, dominoId) ?? self.currentExpr.id;
        return self.trySnap(dominoId, id, self.lhsPanel);
      },
      loadLevel(index: number) {
        self.loadLevel(index, true);
        self.setScreen('playing');
      },
    };
    window.game = handle;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void (document.fonts?.ready ?? Promise.resolve()).then(() => {
    new TrigDominoesGame();
  });
});
