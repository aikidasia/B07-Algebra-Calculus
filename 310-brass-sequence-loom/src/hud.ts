import type { ChimeUnlock, InspectLens, SequenceKind, SequencePuzzle } from './types';
import { evaluateTerm, formatFormulaString, formatNum, formatSubscript } from './sequences';

export interface HudCallbacks {
  onStart: () => void;
  onModeChange: (kind: SequenceKind) => void;
  onA1Change: (val: number) => void;
  onStepChange: (val: number) => void;
  onPlayMelody: () => void;
  onLensChange: (lens: InspectLens) => void;
  onSynthesize: () => void;
  onNextPuzzle: () => void;
  onToggleChimes: () => void;
  onToggleMute: () => void;
}

export class LoomHud {
  private callbacks: HudCallbacks;

  private titleOverlay: HTMLElement;
  private hudLayer: HTMLElement;
  private btnStart: HTMLButtonElement;

  private hudStage: HTMLElement;
  private hudScore: HTMLElement;
  private hudStreakDots: HTMLElement;
  private hudStreakNum: HTMLElement;
  private btnChimes: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private feedbackBanner: HTMLElement;
  private btnModeArith: HTMLButtonElement;
  private btnModeGeom: HTMLButtonElement;
  private btnPlayMelody: HTMLButtonElement;
  private btnLensDiff: HTMLButtonElement;
  private btnLensRatio: HTMLButtonElement;

  private valA1: HTMLElement;
  private tilesA1: HTMLElement;
  private labelStep: HTMLElement;
  private valStep: HTMLElement;
  private tilesStep: HTMLElement;

  private eqFormula: HTMLElement;
  private eqResult: HTMLElement;
  private btnSynthesize: HTMLButtonElement;

  private currentA1 = 0;
  private currentStep = 0;
  private currentKind: SequenceKind = 'arithmetic';
  private currentStepInc = 1;
  private isSolved = false;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudLayer = document.getElementById('hud-layer')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;

    this.hudStage = document.getElementById('hud-stage')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudStreakDots = document.getElementById('hud-streak-dots')!;
    this.hudStreakNum = document.getElementById('hud-streak-num')!;
    this.btnChimes = document.getElementById('btn-chimes') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.feedbackBanner = document.getElementById('feedback-banner')!;
    this.btnModeArith = document.getElementById('btn-mode-arith') as HTMLButtonElement;
    this.btnModeGeom = document.getElementById('btn-mode-geom') as HTMLButtonElement;
    this.btnPlayMelody = document.getElementById('btn-play-melody') as HTMLButtonElement;
    this.btnLensDiff = document.getElementById('btn-lens-diff') as HTMLButtonElement;
    this.btnLensRatio = document.getElementById('btn-lens-ratio') as HTMLButtonElement;

    this.valA1 = document.getElementById('val-a1')!;
    this.tilesA1 = document.getElementById('tiles-a1')!;
    this.labelStep = document.getElementById('label-step')!;
    this.valStep = document.getElementById('val-step')!;
    this.tilesStep = document.getElementById('tiles-step')!;

    this.eqFormula = document.getElementById('eq-formula')!;
    this.eqResult = document.getElementById('eq-result')!;
    this.btnSynthesize = document.getElementById('btn-synthesize') as HTMLButtonElement;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.callbacks.onStart();
      }
    });

    this.btnModeArith.addEventListener('click', () => this.callbacks.onModeChange('arithmetic'));
    this.btnModeGeom.addEventListener('click', () => this.callbacks.onModeChange('geometric'));
    this.btnPlayMelody.addEventListener('click', () => this.callbacks.onPlayMelody());
    this.btnLensDiff.addEventListener('click', () => this.callbacks.onLensChange('diff'));
    this.btnLensRatio.addEventListener('click', () => this.callbacks.onLensChange('ratio'));

    document.getElementById('btn-a1-dec')!.addEventListener('click', () => {
      this.callbacks.onA1Change(this.currentA1 - 1);
    });
    document.getElementById('btn-a1-inc')!.addEventListener('click', () => {
      this.callbacks.onA1Change(this.currentA1 + 1);
    });
    document.getElementById('btn-step-dec')!.addEventListener('click', () => {
      const next = Math.round((this.currentStep - this.currentStepInc) * 100) / 100;
      this.callbacks.onStepChange(next);
    });
    document.getElementById('btn-step-inc')!.addEventListener('click', () => {
      const next = Math.round((this.currentStep + this.currentStepInc) * 100) / 100;
      this.callbacks.onStepChange(next);
    });

    this.btnSynthesize.addEventListener('click', () => {
      if (this.isSolved) {
        this.callbacks.onNextPuzzle();
      } else {
        this.callbacks.onSynthesize();
      }
    });

    this.btnChimes.addEventListener('click', () => this.callbacks.onToggleChimes());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
  }

  public setStartReady(ready: boolean): void {
    this.btnStart.disabled = !ready;
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudLayer.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
  }

  public updateStats(
    stage: number,
    title: string,
    score: number,
    streak: number,
    chimes: ChimeUnlock[],
    muted: boolean
  ): void {
    this.hudStage.textContent = `${stage} · ${title}`;
    this.hudScore.textContent = String(score);
    this.hudStreakNum.textContent = String(streak);

    const dots = this.hudStreakDots.querySelectorAll('.streak-dot');
    const filledCount = streak > 0 && streak % 5 === 0 ? 5 : streak % 5;
    dots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < filledCount);
    });

    const unlockedCount = chimes.filter((c) => c.unlocked).length;
    const anyEnabled = chimes.some((c) => c.unlocked && c.enabled);
    this.btnChimes.textContent =
      unlockedCount > 0
        ? `Chimes: ${unlockedCount}/${chimes.length} (${anyEnabled ? 'On' : 'Off'})`
        : `Chimes: 0/${chimes.length}`;
    this.btnChimes.classList.toggle('active', anyEnabled);

    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public updateFormulaControls(
    puzzle: SequencePuzzle,
    kind: SequenceKind,
    a1: number,
    step: number,
    lens: InspectLens,
    solved: boolean
  ): void {
    this.currentKind = kind;
    this.currentA1 = a1;
    this.currentStep = step;
    this.currentStepInc = kind === 'geometric' ? 0.5 : 1;
    this.isSolved = solved;

    this.btnModeArith.classList.toggle('selected-arith', kind === 'arithmetic');
    this.btnModeGeom.classList.toggle('selected-geom', kind === 'geometric');

    this.btnLensDiff.classList.toggle('active', lens === 'diff');
    this.btnLensRatio.classList.toggle('teal-active', lens === 'ratio');

    this.valA1.textContent = formatNum(a1);
    this.labelStep.textContent =
      kind === 'arithmetic' ? 'Common Difference (d)' : 'Common Ratio (r)';
    this.valStep.textContent = formatNum(step);

    // Render clickable brass preset tiles for a1
    this.renderTiles(this.tilesA1, puzzle.a1Choices, a1, (v) => this.callbacks.onA1Change(v));

    // Render clickable brass preset tiles for d or r
    this.renderTiles(this.tilesStep, puzzle.stepChoices, step, (v) =>
      this.callbacks.onStepChange(v)
    );

    // Live formula & computed target preview
    const sub = formatSubscript(puzzle.targetN);
    this.eqFormula.textContent = formatFormulaString(kind, a1, step, puzzle.targetN);
    const previewVal = evaluateTerm(kind, a1, step, puzzle.targetN);
    this.eqResult.textContent = `→ ${formatNum(previewVal)} ${puzzle.unit}`;

    if (solved) {
      this.btnSynthesize.textContent = 'Next Cylinder →';
      this.btnSynthesize.classList.add('next-stage');
    } else {
      this.btnSynthesize.textContent = `Synthesize a${sub}`;
      this.btnSynthesize.classList.remove('next-stage');
    }
  }

  private renderTiles(
    container: HTMLElement,
    values: number[],
    selected: number,
    onPick: (val: number) => void
  ): void {
    container.innerHTML = '';
    for (const v of values) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'brass-tile';
      if (Math.abs(v - selected) < 1e-4) {
        btn.classList.add('active');
      }
      btn.textContent = formatNum(v);
      btn.addEventListener('click', () => onPick(v));
      container.appendChild(btn);
    }
  }

  public setFeedback(message: string, variant: 'empty' | 'neutral' | 'success' | 'jam' | 'chime'): void {
    this.feedbackBanner.textContent = message;
    this.feedbackBanner.className = `feedback-banner ${variant === 'neutral' ? '' : variant}`;
  }
}
