import * as THREE from 'three';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LEVELS, computeCarbonTax, computeWasteRatio } from './levels.js';
import { StudioAudio } from './audio.js';
import { StudioViewport3D } from './viewport3d.js';
import { CalculusGraph2D } from './graph2d.js';
import type {
  ChoiceOption,
  GameStateSnapshot,
  LevelConfig,
  LevelProgress,
  ScreenState,
  StepId,
} from './types.js';

interface SavedLabData {
  progress: Record<number, LevelProgress>;
  score: number;
}

class OptimalFoldLab {
  private audio: StudioAudio;
  private viewport: StudioViewport3D;
  private graph: CalculusGraph2D;
  private timer: THREE.Timer;

  // Game state
  private screen: ScreenState = 'title';
  private paused = false;
  private levelIndex = 0;
  private step: StepId = 1;
  private derivativeUnlocked = false;
  private verified = false;
  private paramValue = 0.8;
  private folded = true;
  private mistakesInLevel = 0;
  private score = 0;
  private progress: Record<number, LevelProgress> = {};
  private rafId = 0;

  // DOM elements
  private elLevelPills: HTMLElement;
  private elHudScore: HTMLElement;
  private elHudStars: HTMLElement;
  private elBtnMute: HTMLButtonElement;
  private elSpecTag: HTMLElement;
  private elSpecName: HTMLElement;
  private elSpecConstraint: HTMLElement;
  private elBtnFold: HTMLButtonElement;
  private elBtnResetCam: HTMLButtonElement;
  private elTeleParamLabel: HTMLElement;
  private elTeleParamVal: HTMLElement;
  private elTeleObjLabel: HTMLElement;
  private elTeleObjVal: HTMLElement;
  private elTeleDimsLabel: HTMLElement;
  private elTeleDimsVal: HTMLElement;
  private elCarbonCard: HTMLElement;
  private elCarbonBadge: HTMLElement;
  private elCarbonFill: HTMLElement;
  private elCarbonWastePct: HTMLElement;
  private elCarbonTaxVal: HTMLElement;
  private elStepPills: [HTMLElement, HTMLElement, HTMLElement];
  private elLegendF: HTMLElement;
  private elLegendDf: HTMLElement;
  private elSliderLabel: HTMLElement;
  private elSlopePill: HTMLElement;
  private elSlider: HTMLInputElement;
  private elBtnNudgeDown: HTMLButtonElement;
  private elBtnNudgeUp: HTMLButtonElement;
  private elStatK1: HTMLElement;
  private elStatV1: HTMLElement;
  private elStatK2: HTMLElement;
  private elStatV2: HTMLElement;
  private elStatK3: HTMLElement;
  private elStatV3: HTMLElement;
  private elStepHeading: HTMLElement;
  private elStepPrompt: HTMLElement;
  private elChoiceGrid: HTMLElement;
  private elFeedbackBox: HTMLElement;
  private elBtnPrimary: HTMLButtonElement;
  private elTitleOverlay: HTMLElement;
  private elBtnStartLab: HTMLButtonElement;
  private elResultOverlay: HTMLElement;
  private elResKicker: HTMLElement;
  private elResTitle: HTMLElement;
  private elResStars: HTMLElement;
  private elResDesc: HTMLElement;
  private elResK1: HTMLElement;
  private elResV1: HTMLElement;
  private elResK2: HTMLElement;
  private elResV2: HTMLElement;
  private elResV3: HTMLElement;
  private elResV4: HTMLElement;
  private elBtnRetryLevel: HTMLButtonElement;
  private elBtnNextLevel: HTMLButtonElement;

  private lastGamepadPoll = 0;

  constructor() {
    const studioCanvas = document.getElementById('studio-canvas') as HTMLCanvasElement;
    const graphCanvas = document.getElementById('graph-canvas') as HTMLCanvasElement;

    this.audio = new StudioAudio();
    this.viewport = new StudioViewport3D(studioCanvas);
    this.graph = new CalculusGraph2D(graphCanvas);
    this.timer = new THREE.Timer();

    // Bind DOM references
    this.elLevelPills = document.getElementById('level-pills')!;
    this.elHudScore = document.getElementById('hud-score')!;
    this.elHudStars = document.getElementById('hud-stars')!;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elSpecTag = document.getElementById('spec-tag')!;
    this.elSpecName = document.getElementById('spec-name')!;
    this.elSpecConstraint = document.getElementById('spec-constraint')!;
    this.elBtnFold = document.getElementById('btn-fold-toggle') as HTMLButtonElement;
    this.elBtnResetCam = document.getElementById('btn-reset-cam') as HTMLButtonElement;
    this.elTeleParamLabel = document.getElementById('tele-param-label')!;
    this.elTeleParamVal = document.getElementById('tele-param-val')!;
    this.elTeleObjLabel = document.getElementById('tele-obj-label')!;
    this.elTeleObjVal = document.getElementById('tele-obj-val')!;
    this.elTeleDimsLabel = document.getElementById('tele-dims-label')!;
    this.elTeleDimsVal = document.getElementById('tele-dims-val')!;
    this.elCarbonCard = document.getElementById('carbon-card')!;
    this.elCarbonBadge = document.getElementById('carbon-badge')!;
    this.elCarbonFill = document.getElementById('carbon-fill')!;
    this.elCarbonWastePct = document.getElementById('carbon-waste-pct')!;
    this.elCarbonTaxVal = document.getElementById('carbon-tax-val')!;
    this.elStepPills = [
      document.getElementById('step-pill-1')!,
      document.getElementById('step-pill-2')!,
      document.getElementById('step-pill-3')!,
    ];
    this.elLegendF = document.getElementById('legend-f')!;
    this.elLegendDf = document.getElementById('legend-df')!;
    this.elSliderLabel = document.getElementById('slider-label')!;
    this.elSlopePill = document.getElementById('slope-pill')!;
    this.elSlider = document.getElementById('dim-slider') as HTMLInputElement;
    this.elBtnNudgeDown = document.getElementById('btn-nudge-down') as HTMLButtonElement;
    this.elBtnNudgeUp = document.getElementById('btn-nudge-up') as HTMLButtonElement;
    this.elStatK1 = document.getElementById('stat-k1')!;
    this.elStatV1 = document.getElementById('stat-v1')!;
    this.elStatK2 = document.getElementById('stat-k2')!;
    this.elStatV2 = document.getElementById('stat-v2')!;
    this.elStatK3 = document.getElementById('stat-k3')!;
    this.elStatV3 = document.getElementById('stat-v3')!;
    this.elStepHeading = document.getElementById('step-heading')!;
    this.elStepPrompt = document.getElementById('step-prompt')!;
    this.elChoiceGrid = document.getElementById('choice-grid')!;
    this.elFeedbackBox = document.getElementById('feedback-box')!;
    this.elBtnPrimary = document.getElementById('btn-primary-action') as HTMLButtonElement;
    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elBtnStartLab = document.getElementById('btn-start-lab') as HTMLButtonElement;
    this.elResultOverlay = document.getElementById('result-overlay')!;
    this.elResKicker = document.getElementById('res-kicker')!;
    this.elResTitle = document.getElementById('res-title')!;
    this.elResStars = document.getElementById('res-stars')!;
    this.elResDesc = document.getElementById('res-desc')!;
    this.elResK1 = document.getElementById('res-k1')!;
    this.elResV1 = document.getElementById('res-v1')!;
    this.elResK2 = document.getElementById('res-k2')!;
    this.elResV2 = document.getElementById('res-v2')!;
    this.elResV3 = document.getElementById('res-v3')!;
    this.elResV4 = document.getElementById('res-v4')!;
    this.elBtnRetryLevel = document.getElementById('btn-retry-level') as HTMLButtonElement;
    this.elBtnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

    this.bindEvents();
    this.hydrateSavedProgress();
    this.loadLevel(0, true);
    this.registerWindowHandle();
    this.startLoop();

    // Re-render 2D graph once offline fonts finish loading
    document.fonts?.ready.then(() => {
      this.graph.resize();
      this.renderGraph();
    });
  }

  private get currentLevel(): LevelConfig {
    return LEVELS[this.levelIndex];
  }

  private get isAtOptimum(): boolean {
    const lvl = this.currentLevel;
    return Math.abs(this.paramValue - lvl.optimalVal) <= lvl.tolerance;
  }

  private async hydrateSavedProgress(): Promise<void> {
    try {
      const saved = await loadState<SavedLabData>('optimal_fold_lab_save', {
        progress: {},
        score: 0,
      });
      if (saved && typeof saved === 'object') {
        this.progress = saved.progress ?? {};
        this.score = typeof saved.score === 'number' ? saved.score : 0;
        this.renderHeaderHUD();
      }
    } catch {
      // Ignore storage failures
    }
  }

  private persistProgress(): void {
    saveState<SavedLabData>('optimal_fold_lab_save', {
      progress: this.progress,
      score: this.score,
    }).catch(() => {});
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.viewport.resize();
      this.graph.resize();
      this.renderGraph();
    });

    this.elBtnStartLab.addEventListener('click', () => {
      this.startGame();
    });

    this.elBtnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.elBtnMute.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    });

    this.elBtnFold.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.folded = !this.folded;
      this.viewport.setFolded(this.folded);
      this.elBtnFold.textContent = this.folded ? 'FOLDED 3D' : 'FLAT SHEET';
      this.elBtnFold.classList.toggle('active', this.folded);
      this.audio.playFoldWhoosh(this.folded);
    });

    this.elBtnResetCam.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.viewport.resetCamera();
    });

    this.elSlider.addEventListener('input', () => {
      this.audio.unlockAndStart();
      this.setParamValue(parseFloat(this.elSlider.value), true);
    });

    this.elBtnNudgeDown.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.nudgeParam(-0.05);
    });

    this.elBtnNudgeUp.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.nudgeParam(0.05);
    });

    this.elBtnPrimary.addEventListener('click', () => {
      this.audio.unlockAndStart();
      if (this.step === 2 && this.derivativeUnlocked) {
        this.advanceToStep3();
      } else if (this.step === 3 && this.verified) {
        this.lockInOptimalFold();
      }
    });

    this.elBtnRetryLevel.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.elResultOverlay.classList.add('hidden');
      this.screen = 'playing';
      this.loadLevel(this.levelIndex, false);
    });

    this.elBtnNextLevel.addEventListener('click', () => {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.elResultOverlay.classList.add('hidden');
      this.screen = 'playing';
      const nextIdx = (this.levelIndex + 1) % LEVELS.length;
      this.loadLevel(nextIdx, false);
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.audio.unlockAndStart();
        this.nudgeParam(e.shiftKey ? -0.01 : -0.05);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.audio.unlockAndStart();
        this.nudgeParam(e.shiftKey ? 0.01 : 0.05);
      } else if ((e.key === 'f' || e.key === 'F') && this.currentLevel.packageType === 'box') {
        this.elBtnFold.click();
      } else if (e.key === 'm' || e.key === 'M') {
        this.elBtnMute.click();
      }
    });
  }

  public startGame(): void {
    this.audio.unlockAndStart();
    this.audio.playCorrect();
    this.screen = 'playing';
    document.body.classList.remove('title-active');
    this.elTitleOverlay.classList.add('hidden');
    this.viewport.setTitleMode(false);
    this.elBtnMute.textContent = this.audio.isMuted() ? 'AUDIO OFF' : 'AUDIO ON';
    this.viewport.resize();
    this.graph.resize();
    this.renderGraph();
    this.syncWindowState();
  }

  private renderHeaderHUD(): void {
    this.elHudScore.textContent = String(this.score);
    let stars = 0;
    for (const lvl of LEVELS) {
      stars += this.progress[lvl.id]?.stars ?? 0;
    }
    this.elHudStars.textContent = `${stars}/${LEVELS.length * 3}`;

    this.elLevelPills.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lvl-pill';
      if (idx === this.levelIndex) btn.classList.add('active');
      if (this.progress[lvl.id]?.completed) btn.classList.add('completed');
      const starMark = this.progress[lvl.id]?.completed
        ? ` ${'★'.repeat(this.progress[lvl.id].stars)}`
        : '';
      btn.textContent = `${lvl.code}${starMark}`;
      btn.title = lvl.title;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStart();
        this.audio.playClick();
        this.elResultOverlay.classList.add('hidden');
        if (this.screen === 'title') {
          this.startGame();
        } else {
          this.screen = 'playing';
        }
        this.loadLevel(idx, false);
      });
      this.elLevelPills.appendChild(btn);
    });
  }

  public loadLevel(index: number, snapImmediate = false): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.currentLevel;

    this.step = 1;
    this.derivativeUnlocked = false;
    this.verified = false;
    this.mistakesInLevel = 0;
    this.paramValue = lvl.initialVal;
    this.folded = true;
    this.viewport.setFolded(true);

    // Update top spec plate
    const goalTag = lvl.goal === 'maximize' ? 'MAXIMIZE VOLUME' : 'MINIMIZE METAL';
    this.elSpecTag.textContent = `CHALLENGE 0${lvl.id} // ${goalTag}${lvl.carbonTaxStrict ? ' // CARBON TAX' : ''}`;
    this.elSpecName.textContent = lvl.title;
    this.elSpecConstraint.textContent = lvl.constraintText;

    // Fold button only applies to cardboard box levels
    if (lvl.packageType === 'box') {
      this.elBtnFold.style.display = 'inline-block';
      this.elBtnFold.textContent = 'FOLDED 3D';
      this.elBtnFold.classList.add('active');
    } else {
      this.elBtnFold.style.display = 'none';
    }

    // Graph legend & slider config
    this.elLegendF.textContent = lvl.objSymbol;
    this.elLegendDf.textContent = lvl.derivSymbol;
    this.elSliderLabel.textContent = `Adjust ${lvl.paramName} (${lvl.paramUnit})`;
    this.elSlider.min = String(lvl.minVal);
    this.elSlider.max = String(lvl.maxVal);
    this.elSlider.step = '0.01';
    this.elSlider.value = String(this.paramValue);

    this.elTeleParamLabel.textContent = lvl.paramName.toUpperCase();
    this.elTeleObjLabel.textContent = `${lvl.objName.toUpperCase()} ${lvl.objSymbol}`;
    this.elStatK1.textContent = lvl.objSymbol;
    this.elStatK2.textContent = `${lvl.derivSymbol} SLOPE`;
    this.elStatK3.textContent = `${lvl.secondDerivSymbol} CONCAVITY`;

    this.renderHeaderHUD();
    this.renderWorkbench();
    this.updateLiveMetrics(snapImmediate, false);
  }

  private nudgeParam(delta: number): void {
    const lvl = this.currentLevel;
    const next = Math.max(lvl.minVal, Math.min(lvl.maxVal, +(this.paramValue + delta).toFixed(2)));
    this.elSlider.value = String(next);
    this.setParamValue(next, true);
  }

  public setParamValue(val: number, playAudio = false): void {
    const lvl = this.currentLevel;
    this.paramValue = Math.max(lvl.minVal, Math.min(lvl.maxVal, val));
    this.elSlider.value = this.paramValue.toFixed(2);
    this.updateLiveMetrics(false, playAudio);
  }

  private updateLiveMetrics(snapImmediate: boolean, playAudio: boolean): void {
    const lvl = this.currentLevel;
    const v = this.paramValue;
    const objVal = lvl.objective(v);
    const dfVal = lvl.derivative(v);
    const d2fVal = lvl.secondDerivative(v);
    const wasteRatio = computeWasteRatio(lvl, v);
    const carbonTax = computeCarbonTax(lvl, wasteRatio);
    const atOpt = this.isAtOptimum;

    // Telemetry strip on 3D viewport
    this.elTeleParamVal.textContent = `${v.toFixed(2)} ${lvl.paramUnit}`;
    this.elTeleObjVal.textContent = `${objVal.toFixed(1)} ${lvl.objUnit}`;
    this.elTeleObjVal.className = `tele-val ${atOpt ? 'good' : wasteRatio > 0.45 ? 'bad' : 'warn'}`;

    if (lvl.packageType === 'box') {
      const L = (lvl.sheetL ?? 12) - 2 * v;
      const W = (lvl.sheetW ?? 12) - 2 * v;
      this.elTeleDimsLabel.textContent = 'BOX L × W × H';
      this.elTeleDimsVal.textContent = `${L.toFixed(1)} × ${W.toFixed(1)} × ${v.toFixed(1)}`;
    } else {
      const h = (lvl.targetVolume ?? 500) / (Math.PI * v * v);
      this.elTeleDimsLabel.textContent = 'CAN RADIUS × H';
      this.elTeleDimsVal.textContent = `r=${v.toFixed(2)}  h=${h.toFixed(2)}`;
    }

    // Carbon Tax Meter
    const wastePct = Math.round(wasteRatio * 100);
    this.elCarbonFill.style.width = `${wastePct}%`;
    this.elCarbonWastePct.textContent = `Waste: ${wastePct}%`;
    this.elCarbonTaxVal.textContent = `Tax: $${carbonTax}`;

    if (atOpt || carbonTax === 0) {
      this.elCarbonBadge.textContent = 'ZERO TAX';
      this.elCarbonBadge.className = 'carbon-badge';
      this.elCarbonCard.classList.remove('alert');
    } else if (wasteRatio < 0.4) {
      this.elCarbonBadge.textContent = 'MODERATE';
      this.elCarbonBadge.className = 'carbon-badge warn';
      this.elCarbonCard.classList.remove('alert');
    } else {
      this.elCarbonBadge.textContent = lvl.carbonTaxStrict ? 'TAX PENALTY!' : 'HIGH WASTE';
      this.elCarbonBadge.className = 'carbon-badge danger';
      this.elCarbonCard.classList.add('alert');
    }

    // Slope & concavity readouts
    const dfSign = dfVal > 0.5 ? '+' : dfVal < -0.5 ? '−' : '';
    const absDf = Math.abs(dfVal) < 0.05 ? '0.00' : Math.abs(dfVal).toFixed(1);
    const optTag = lvl.goal === 'maximize' ? 'PEAK!' : 'MIN!';
    this.elSlopePill.textContent = atOpt
      ? `${lvl.derivSymbol} ≈ 0 (${optTag})`
      : `${lvl.derivSymbol} = ${dfSign}${absDf}`;
    this.elSlopePill.classList.toggle('zero', atOpt);

    this.elStatV1.textContent = `${objVal.toFixed(1)}`;
    this.elStatV2.textContent = `${dfSign}${absDf}`;
    const d2Sign = d2fVal >= 0 ? '+' : '−';
    const concText = d2fVal < 0 ? 'Down' : 'Up';
    this.elStatV3.textContent = `${d2Sign}${Math.abs(d2fVal).toFixed(1)} (${concText})`;

    // Update Step 2 primary CTA state dynamically
    if (this.step === 2 && this.derivativeUnlocked) {
      this.elBtnPrimary.style.display = 'block';
      if (atOpt) {
        this.elBtnPrimary.disabled = false;
        this.elBtnPrimary.className = 'primary-cta emerald';
        this.elBtnPrimary.textContent = 'ZERO SLOPE FOUND — VERIFY EXTREMUM →';
        this.showFeedback(
          'good',
          `Zero slope detected at ${lvl.paramSymbol} ≈ ${v.toFixed(2)} ${lvl.paramUnit}! Click below to prove Max vs. Min.`
        );
      } else {
        this.elBtnPrimary.disabled = true;
        this.elBtnPrimary.className = 'primary-cta';
        const dirHint =
          (lvl.goal === 'maximize' && dfVal > 0) || (lvl.goal === 'minimize' && dfVal < 0)
            ? 'increase'
            : 'decrease';
        this.elBtnPrimary.textContent = `SCRUB ${lvl.paramSymbol.toUpperCase()} UNTIL ${lvl.derivSymbol} = 0`;
        this.showFeedback(
          'info',
          `Currently ${lvl.derivSymbol} = ${dfSign}${absDf}. Try to ${dirHint} ${lvl.paramSymbol} until the tangent line is flat!`
        );
      }
    }

    // Sync 3D viewport & 2D graph
    this.viewport.syncLevelAndParam(lvl, v, wasteRatio, atOpt, snapImmediate);
    this.renderGraph();

    if (playAudio) {
      this.audio.playWastePitchFeedback(wasteRatio, atOpt);
    }

    this.syncWindowState();
  }

  private renderGraph(): void {
    this.graph.render({
      level: this.currentLevel,
      paramVal: this.paramValue,
      showObjective: this.step >= 2 || this.screen === 'title',
      showDerivative: this.derivativeUnlocked,
      atOptimum: this.isAtOptimum,
      locked: this.verified,
    });
  }

  private renderWorkbench(): void {
    const lvl = this.currentLevel;

    // Update stepper pills
    this.elStepPills.forEach((pill, idx) => {
      const stepNum = idx + 1;
      pill.classList.remove('active', 'done');
      if (stepNum < this.step) pill.classList.add('done');
      else if (stepNum === this.step) pill.classList.add('active');
    });

    this.elChoiceGrid.innerHTML = '';
    this.hideFeedback();
    this.elBtnPrimary.style.display = 'none';

    if (this.step === 1) {
      this.elStepHeading.textContent = `Step 1: Build Objective Function ${lvl.objSymbol}`;
      this.elStepPrompt.textContent = lvl.objectivePrompt;
      this.renderChoices(lvl.objectiveChoices, (opt, btn) => {
        if (opt.correct) {
          btn.classList.add('correct');
          this.audio.playCorrect();
          this.showFeedback('good', opt.hint);
          this.step = 2;
          setTimeout(() => {
            if (this.currentLevel.id === lvl.id && this.step === 2) {
              this.renderWorkbench();
              this.renderGraph();
            }
          }, 420);
        } else {
          this.mistakesInLevel++;
          btn.classList.add('wrong');
          this.audio.playWrong();
          this.showFeedback('bad', opt.hint);
        }
      });
    } else if (this.step === 2) {
      if (!this.derivativeUnlocked) {
        this.elStepHeading.textContent = `Step 2: Find First Derivative ${lvl.derivSymbol}`;
        this.elStepPrompt.textContent = lvl.derivativePrompt;
        this.renderChoices(lvl.derivativeChoices, (opt, btn) => {
          if (opt.correct) {
            btn.classList.add('correct');
            this.audio.playCorrect();
            this.derivativeUnlocked = true;
            this.showFeedback('good', opt.hint);
            setTimeout(() => {
              if (this.currentLevel.id === lvl.id && this.step === 2) {
                this.renderWorkbench();
                this.updateLiveMetrics(false, false);
              }
            }, 420);
          } else {
            this.mistakesInLevel++;
            btn.classList.add('wrong');
            this.audio.playWrong();
            this.showFeedback('bad', opt.hint);
          }
        });
      } else {
        this.elStepHeading.textContent = `Step 2B: Dial In Zero Slope (${lvl.derivSymbol} = 0)`;
        this.elStepPrompt.textContent = `Scrub the ${lvl.paramName} slider above until ${lvl.derivSymbol} crosses zero and Carbon Tax hits $0.`;
        this.updateLiveMetrics(false, false);
      }
    } else if (this.step === 3) {
      this.elStepHeading.textContent = 'Step 3: Verify Maximum vs. Minimum';
      this.elStepPrompt.textContent = lvl.verifyPrompt;
      this.renderChoices(lvl.verifyChoices, (opt, btn) => {
        if (opt.correct) {
          Array.from(this.elChoiceGrid.children).forEach((c) => c.classList.remove('correct', 'wrong'));
          btn.classList.add('correct');
          this.verified = true;
          this.audio.playCorrect();
          this.showFeedback('good', opt.hint);
          this.elBtnPrimary.style.display = 'block';
          this.elBtnPrimary.disabled = false;
          this.elBtnPrimary.className = 'primary-cta emerald';
          this.elBtnPrimary.textContent = 'LOCK IN OPTIMAL FOLD ✓';
        } else {
          this.mistakesInLevel++;
          btn.classList.add('wrong');
          this.audio.playWrong();
          this.showFeedback('bad', opt.hint);
        }
      });
    }

    this.syncWindowState();
  }

  private renderChoices(
    options: ChoiceOption[],
    onSelect: (opt: ChoiceOption, btn: HTMLButtonElement) => void
  ): void {
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-chip';
      const mainSpan = document.createElement('span');
      mainSpan.textContent = opt.label;
      btn.appendChild(mainSpan);
      if (opt.sublabel) {
        const sub = document.createElement('span');
        sub.className = 'chip-sub';
        sub.textContent = opt.sublabel;
        btn.appendChild(sub);
      }
      btn.addEventListener('click', () => {
        this.audio.unlockAndStart();
        onSelect(opt, btn);
      });
      this.elChoiceGrid.appendChild(btn);
    });
  }

  private advanceToStep3(): void {
    this.audio.playOptimumChime();
    this.step = 3;
    this.verified = false;
    this.renderWorkbench();
  }

  private lockInOptimalFold(): void {
    const lvl = this.currentLevel;
    // Snap cleanly to exact critical point for visual satisfaction if within tolerance
    const wasteRatio = computeWasteRatio(lvl, this.paramValue);
    const carbonTax = computeCarbonTax(lvl, wasteRatio);

    this.viewport.triggerCertifyPulse();
    this.audio.playCertifyFanfare();

    // Calculate stars (1-3)
    let stars = 3;
    if (this.mistakesInLevel >= 2 || carbonTax > 0) stars = 2;
    if (this.mistakesInLevel >= 4 || carbonTax > 40) stars = 1;

    const earnedScore = stars * 100 + (carbonTax === 0 ? 50 : 0);
    const prev = this.progress[lvl.id];
    if (!prev || earnedScore > prev.bestScore) {
      const delta = earnedScore - (prev?.bestScore ?? 0);
      this.score += Math.max(0, delta);
      this.progress[lvl.id] = {
        completed: true,
        stars: Math.max(stars, prev?.stars ?? 0),
        bestScore: Math.max(earnedScore, prev?.bestScore ?? 0),
      };
    }
    this.persistProgress();
    this.renderHeaderHUD();

    const allDone = LEVELS.every((l) => this.progress[l.id]?.completed);
    this.elResKicker.textContent = allDone
      ? 'MASTER PACKAGING ENGINEER CERTIFIED'
      : 'ZERO-SLOPE PEAK CERTIFIED';
    this.elResTitle.textContent = allDone
      ? 'All 5 Prototypes Optimized!'
      : `${lvl.title} Approved!`;
    this.elResStars.innerHTML =
      `<span class="${stars >= 1 ? 'star-on' : 'star-off'}">★</span>` +
      `<span class="${stars >= 2 ? 'star-on' : 'star-off'}">★</span>` +
      `<span class="${stars >= 3 ? 'star-on' : 'star-off'}">★</span>`;
    this.elResDesc.textContent =
      lvl.goal === 'maximize'
        ? `Confirmed maximum ${lvl.objName.toLowerCase()} at ${lvl.paramSymbol}* = ${lvl.optimalVal.toFixed(2)} ${lvl.paramUnit} where ${lvl.derivSymbol} = 0 and ${lvl.secondDerivSymbol} < 0.`
        : `Confirmed minimum ${lvl.objName.toLowerCase()} at ${lvl.paramSymbol}* = ${lvl.optimalVal.toFixed(2)} ${lvl.paramUnit} where ${lvl.derivSymbol} = 0 and ${lvl.secondDerivSymbol} > 0.`;

    this.elResK1.textContent = `OPTIMAL ${lvl.paramName.toUpperCase()}`;
    this.elResV1.textContent = `${lvl.paramSymbol}* = ${lvl.optimalVal.toFixed(2)} ${lvl.paramUnit}`;
    this.elResK2.textContent = `ACHIEVED ${lvl.objName.toUpperCase()}`;
    this.elResV2.textContent = `${lvl.objective(this.paramValue).toFixed(1)} ${lvl.objUnit}`;
    this.elResV3.textContent = carbonTax === 0 ? '$0 (ZERO WASTE)' : `$${carbonTax}`;
    this.elResV4.textContent = `+${earnedScore} pts`;

    const isLast = this.levelIndex === LEVELS.length - 1;
    this.elBtnNextLevel.textContent = isLast ? 'PLAY FROM L1 ↻' : 'NEXT CHALLENGE →';
    this.elResultOverlay.classList.remove('hidden');

    if (allDone) {
      this.screen = 'gameover';
    }
    this.syncWindowState();
  }

  private showFeedback(type: 'info' | 'good' | 'bad', message: string): void {
    this.elFeedbackBox.className = `feedback-box show ${type}`;
    this.elFeedbackBox.textContent = message;
  }

  private hideFeedback(): void {
    this.elFeedbackBox.className = 'feedback-box';
    this.elFeedbackBox.textContent = '';
  }

  private pollGamepad(now: number): void {
    if (this.screen !== 'playing' || now - this.lastGamepadPoll < 60) return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      const ax = pad.axes[0] ?? 0;
      if (Math.abs(ax) > 0.25) {
        this.lastGamepadPoll = now;
        this.nudgeParam(ax * 0.08);
        break;
      }
    }
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    this.viewport.update(dt);
  }

  private startLoop(): void {
    const tick = (time: number) => {
      this.rafId = requestAnimationFrame(tick);
      this.timer.update(time);
      const dt = Math.min(0.05, this.timer.getDelta());
      this.pollGamepad(time);
      this.stepSimulation(dt);
      this.viewport.render();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getSnapshot(): GameStateSnapshot {
    const lvl = this.currentLevel;
    const wasteRatio = computeWasteRatio(lvl, this.paramValue);
    let totalStars = 0;
    let completedLevels = 0;
    for (const l of LEVELS) {
      if (this.progress[l.id]?.completed) {
        completedLevels++;
        totalStars += this.progress[l.id].stars;
      }
    }
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      levelId: lvl.id,
      step: this.step,
      derivativeUnlocked: this.derivativeUnlocked,
      paramValue: Number(this.paramValue.toFixed(3)),
      objectiveValue: Number(lvl.objective(this.paramValue).toFixed(2)),
      derivativeValue: Number(lvl.derivative(this.paramValue).toFixed(2)),
      secondDerivativeValue: Number(lvl.secondDerivative(this.paramValue).toFixed(2)),
      wasteRatio: Number(wasteRatio.toFixed(3)),
      carbonTax: computeCarbonTax(lvl, wasteRatio),
      atOptimum: this.isAtOptimum,
      folded: this.folded,
      totalStars,
      completedLevels,
      player: {
        x: Number(this.paramValue.toFixed(2)),
        y: Number(lvl.objective(this.paramValue).toFixed(2)),
        param: Number(this.paramValue.toFixed(2)),
      },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.getSnapshot();
    }
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      state: this.getSnapshot(),
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
        self.syncWindowState();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame();
      },
      selectLevel(idx: number) {
        self.loadLevel(idx, true);
      },
      setParam(val: number) {
        self.setParamValue(val, false);
      },
      solveCurrentStep() {
        const lvl = self.currentLevel;
        if (self.step === 1) {
          self.step = 2;
          self.renderWorkbench();
          self.renderGraph();
        } else if (self.step === 2 && !self.derivativeUnlocked) {
          self.derivativeUnlocked = true;
          self.renderWorkbench();
          self.updateLiveMetrics(false, false);
        } else if (self.step === 2 && self.derivativeUnlocked) {
          self.setParamValue(lvl.optimalVal, false);
          self.advanceToStep3();
        } else if (self.step === 3) {
          self.verified = true;
          self.lockInOptimalFold();
        }
      },
    };
  }
}

new OptimalFoldLab();
