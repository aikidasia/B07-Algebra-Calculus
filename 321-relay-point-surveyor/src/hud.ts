import { GridPoint, LevelConfig } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onResetBreaker: () => void;
  onNextLevel: () => void;
  onToggleMute: () => boolean;
}

export class HudController {
  private hudLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private completeOverlay: HTMLElement;
  private hintDrawer: HTMLElement;

  private levelLabel: HTMLElement;
  private modeBadge: HTMLElement;
  private objectiveEl: HTMLElement;
  private scoreEl: HTMLElement;
  private overloadsEl: HTMLElement;
  private cursorEl: HTMLElement;
  private statusEl: HTMLElement;
  private statusTextEl: HTMLElement;

  private btnStart: HTMLButtonElement;
  private btnResetBreaker: HTMLButtonElement;
  private btnNextLevel: HTMLButtonElement;
  private btnHint: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private hintTitle: HTMLElement;
  private hintFormula: HTMLElement;
  private hintNote: HTMLElement;

  private completeTag: HTMLElement;
  private completeTitle: HTMLElement;
  private completeDesc: HTMLElement;
  private sumCoord: HTMLElement;
  private sumBonus: HTMLElement;
  private sumOverloads: HTMLElement;

  private hintOpen = false;

  constructor(callbacks: HudCallbacks) {
    this.hudLayer = document.getElementById('hud-layer')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.completeOverlay = document.getElementById('complete-overlay')!;
    this.hintDrawer = document.getElementById('hint-drawer')!;

    this.levelLabel = document.getElementById('hud-level-label')!;
    this.modeBadge = document.getElementById('hud-mode-badge')!;
    this.objectiveEl = document.getElementById('hud-objective')!;
    this.scoreEl = document.getElementById('hud-score')!;
    this.overloadsEl = document.getElementById('hud-overloads')!;
    this.cursorEl = document.getElementById('hud-cursor')!;
    this.statusEl = document.getElementById('hud-status')!;
    this.statusTextEl = document.getElementById('hud-status-text')!;

    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnResetBreaker = document.getElementById('btn-reset-breaker') as HTMLButtonElement;
    this.btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
    this.btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.hintTitle = document.getElementById('hint-title')!;
    this.hintFormula = document.getElementById('hint-formula')!;
    this.hintNote = document.getElementById('hint-note')!;

    this.completeTag = document.getElementById('complete-tag')!;
    this.completeTitle = document.getElementById('complete-title')!;
    this.completeDesc = document.getElementById('complete-desc')!;
    this.sumCoord = document.getElementById('sum-coord')!;
    this.sumBonus = document.getElementById('sum-bonus')!;
    this.sumOverloads = document.getElementById('sum-overloads')!;

    // Device-aware control hint
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const controlsHint = document.getElementById('title-controls-hint');
    if (controlsHint) {
      controlsHint.textContent = isTouch
        ? 'Tap any grid intersection to deploy repeater'
        : 'Click grid intersections or use Arrows + Enter to deploy';
    }

    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onStart();
    });

    // Also allow tapping anywhere on title overlay backdrop to start
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        callbacks.onStart();
      }
    });

    this.btnResetBreaker.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onResetBreaker();
    });

    this.btnNextLevel.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onNextLevel();
    });

    this.btnHint.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleHint();
    });

    this.btnMute.addEventListener('click', (e) => {
      e.stopPropagation();
      const muted = callbacks.onToggleMute();
      this.setMuteVisual(muted);
    });
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudLayer.classList.add('hidden');
    this.completeOverlay.classList.add('hidden');
    this.setHintOpen(false);
  }

  public showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.completeOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
  }

  public updateLevel(
    level: LevelConfig,
    index: number,
    total: number,
    bisectorStep: 1 | 2
  ): void {
    const num = String(index + 1).padStart(2, '0');
    const tot = String(total).padStart(2, '0');
    this.levelLabel.textContent = `SECTOR ${num} / ${tot} · ${level.name.toUpperCase()}`;
    this.modeBadge.textContent = level.badgeText;
    this.modeBadge.classList.toggle('bisector', level.type === 'bisector');

    const aStr = `<span class="coord-a">A(${level.towerA.x}, ${level.towerA.y})</span>`;
    const bStr = `<span class="coord-b">B(${level.towerB.x}, ${level.towerB.y})</span>`;

    if (level.type === 'midpoint') {
      this.objectiveEl.innerHTML = `Place repeater at <span class="ratio-hl">Exact Midpoint (1:1)</span> between ${aStr} and ${bStr}`;
    } else if (level.type === 'partition') {
      this.objectiveEl.innerHTML = `Partition <span class="ratio-hl">${level.ratioM}:${level.ratioN}</span> from ${aStr} to ${bStr}`;
    } else if (bisectorStep === 1) {
      this.objectiveEl.innerHTML = `Step 1/2: Plot <span class="ratio-hl">Midpoint M</span> between ${aStr} and ${bStr}`;
    } else {
      const mStr = `<span class="ratio-hl">M(${level.target.x}, ${level.target.y})</span>`;
      this.objectiveEl.innerHTML = `Step 2/2: Anchor <span class="ratio-hl">Perp Bisector</span> through ${mStr} using slope −dx/dy`;
    }

    this.hintTitle.textContent = level.formulaTitle;
    this.hintFormula.textContent = level.formulaExpr;
    this.hintNote.textContent = level.formulaHint;
  }

  public updateStats(score: number, overloads: number): void {
    this.scoreEl.textContent = String(score);
    this.overloadsEl.textContent = String(overloads);
  }

  public updateCursor(point: GridPoint, extraLabel?: string): void {
    this.cursorEl.textContent = extraLabel
      ? `GRID (${point.x}, ${point.y})  ${extraLabel}`
      : `GRID (${point.x}, ${point.y})`;
  }

  public updateOverload(active: boolean, message?: string): void {
    this.statusEl.classList.toggle('overload', active);
    this.btnResetBreaker.classList.toggle('visible', active);
    if (active) {
      this.statusTextEl.textContent = message || 'POWER OVERLOAD — RESET BREAKER';
    } else {
      this.statusTextEl.textContent = message || 'SIGNAL READY';
    }
  }

  public showLevelComplete(params: {
    level: LevelConfig;
    isFinal: boolean;
    bonus: number;
    levelOverloads: number;
    totalScore: number;
    solutionLabel: string;
  }): void {
    this.setHintOpen(false);
    this.completeOverlay.classList.remove('hidden');
    if (params.isFinal) {
      this.completeTag.textContent = 'NETWORK CAMPAIGN COMPLETE';
      this.completeTitle.textContent = 'ALL SECTORS ONLINE';
      this.completeDesc.textContent = `Master Surveyor! All fiber corridors established with a total score of ${params.totalScore}.`;
      this.btnNextLevel.textContent = 'REPLAY CAMPAIGN';
    } else {
      this.completeTag.textContent = 'FIBER LINK ESTABLISHED';
      this.completeTitle.textContent = `${params.level.name.toUpperCase()} ONLINE`;
      this.completeDesc.textContent = `${params.level.cityAName} & ${params.level.cityBName} linked — holographic city cores expanded!`;
      this.btnNextLevel.textContent = 'NEXT SECTOR';
    }
    this.sumCoord.textContent = params.solutionLabel;
    this.sumBonus.textContent = `+${params.bonus}`;
    this.sumOverloads.textContent = String(params.levelOverloads);
  }

  public toggleHint(): void {
    this.setHintOpen(!this.hintOpen);
  }

  public setHintOpen(open: boolean): void {
    this.hintOpen = open;
    this.hintDrawer.classList.toggle('visible', open);
    this.btnHint.classList.toggle('active', open);
  }

  public setMuteVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.classList.toggle('active', !muted);
  }
}
