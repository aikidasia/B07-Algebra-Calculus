import EventEmitter from 'eventemitter3';
import { RULE_CARDS } from './stages';
import { FormulaOption, GamePhase, RuleType, RunSummary, StageConfig, TelemetrySnapshot } from './types';

export class HudController {
  private bus: EventEmitter;
  private isCoarse: boolean;

  private hudRoot = document.getElementById('hud-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;

  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
  private restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;
  private shieldBtn = document.getElementById('shield-btn') as HTMLButtonElement;
  private dtSlider = document.getElementById('dt-slider') as HTMLInputElement;

  private stageBadge = document.getElementById('stage-badge')!;
  private phasePill = document.getElementById('phase-pill')!;
  private stageTitle = document.getElementById('stage-title')!;
  private stageEq = document.getElementById('stage-eq')!;

  private m1Label = document.getElementById('m1-label')!;
  private m1Val = document.getElementById('m1-val')!;
  private m2Label = document.getElementById('m2-label')!;
  private m2Val = document.getElementById('m2-val')!;
  private m3Label = document.getElementById('m3-label')!;
  private m3Val = document.getElementById('m3-val')!;
  private m4Val = document.getElementById('m4-val')!;

  private statusBanner = document.getElementById('status-banner')!;
  private bannerTimer: number | null = null;

  private dockSecant = document.getElementById('dock-secant')!;
  private dockRule = document.getElementById('dock-rule')!;
  private dockRun = document.getElementById('dock-run')!;
  private secantHint = document.getElementById('secant-hint')!;

  private rulePrompt = document.getElementById('rule-prompt')!;
  private ruleStepTag = document.getElementById('rule-step-tag')!;
  private ruleChoices = document.getElementById('rule-choices')!;
  private formulaChoices = document.getElementById('formula-choices')!;

  private stabilityFill = document.getElementById('stability-fill')!;
  private shieldFill = document.getElementById('shield-fill')!;

  private summaryKicker = document.getElementById('summary-kicker')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summaryDesc = document.getElementById('summary-desc')!;
  private statVel = document.getElementById('stat-vel')!;
  private statSpikes = document.getElementById('stat-spikes')!;
  private statStab = document.getElementById('stat-stab')!;
  private statScore = document.getElementById('stat-score')!;
  private summaryPrimaryBtn = document.getElementById('summary-primary-btn') as HTMLButtonElement;
  private summaryReplayBtn = document.getElementById('summary-replay-btn') as HTMLButtonElement;

  private lastPhase: GamePhase = 'title';
  private activeStageId = -1;
  private summaryAction: 'next' | 'retry' | 'new_campaign' = 'next';

  constructor(bus: EventEmitter) {
    this.bus = bus;
    this.isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.bindEvents();
    this.updateDeviceCopy();
  }

  private updateDeviceCopy(): void {
    if (this.isCoarse) {
      this.secantHint.innerHTML =
        'Drag gold node <span>Q(t + Δt)</span> onto cyan anchor <span>P(t)</span> to collapse Δt → 0';
      this.shieldBtn.textContent = 'TAP DERIVATIVE SHIELD';
    } else {
      this.secantHint.innerHTML =
        'Drag gold node <span>Q(t + Δt)</span> onto <span>P(t)</span> (or use ◀ ▶ keys) until Δt → 0';
      this.shieldBtn.textContent = 'DERIVATIVE SHIELD [SPACE]';
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      if (this.startBtn.disabled) return;
      this.bus.emit('ui:start');
    });

    this.muteBtn.addEventListener('click', () => {
      this.bus.emit('ui:toggle_mute');
    });

    this.restartBtn.addEventListener('click', () => {
      this.bus.emit('ui:restart_stage');
    });

    this.dtSlider.addEventListener('input', () => {
      const val = parseFloat(this.dtSlider.value);
      if (!Number.isNaN(val)) {
        this.bus.emit('ui:set_dt', val);
      }
    });

    this.shieldBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.bus.emit('ui:shield');
    });

    this.summaryPrimaryBtn.addEventListener('click', () => {
      if (this.summaryAction === 'next') {
        this.bus.emit('ui:next_stage');
      } else if (this.summaryAction === 'new_campaign') {
        this.bus.emit('ui:new_campaign');
      } else {
        this.bus.emit('ui:restart_stage');
      }
    });

    this.summaryReplayBtn.addEventListener('click', () => {
      this.bus.emit('ui:restart_stage');
    });
  }

  public setSceneReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'START TEST RUN';
  }

  public setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  public showBanner(text: string, variant: 'info' | 'success' | 'danger' = 'info', durationMs = 2000): void {
    this.statusBanner.textContent = text;
    this.statusBanner.className = 'visible' + (variant !== 'info' ? ` ${variant}` : '');
    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
    }
    this.bannerTimer = window.setTimeout(() => {
      this.statusBanner.classList.remove('visible');
      this.bannerTimer = null;
    }, durationMs);
  }

  public configureStage(stage: StageConfig): void {
    this.activeStageId = stage.id;
    const minDt = -(stage.tAnchor - stage.tMin - 0.15);
    const maxDt = stage.tMax - stage.tAnchor - 0.15;
    this.dtSlider.min = minDt.toFixed(2);
    this.dtSlider.max = maxDt.toFixed(2);
    this.dtSlider.value = stage.initialDt.toFixed(2);

    this.buildRuleButtons();
    this.buildFormulaButtons(stage);
  }

  private buildRuleButtons(): void {
    this.ruleChoices.innerHTML = '';
    for (const card of RULE_CARDS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.rule = card.type;
      btn.innerHTML = `<span class="choice-title">${card.title}</span><span class="choice-sub">${card.formula}</span>`;
      btn.addEventListener('click', () => {
        this.bus.emit('ui:select_rule', card.type as RuleType);
      });
      this.ruleChoices.appendChild(btn);
    }
  }

  private buildFormulaButtons(stage: StageConfig): void {
    this.formulaChoices.innerHTML = '';
    // Deterministic rotation so the correct formula varies across slots by stage
    const opts: FormulaOption[] = [...stage.formulaOptions];
    const shift = (stage.id - 1) % opts.length;
    const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];

    for (const opt of rotated) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn formula-card';
      btn.dataset.formulaId = opt.id;
      btn.innerHTML = `<span class="choice-title">${opt.label}</span>`;
      btn.addEventListener('click', () => {
        this.bus.emit('ui:select_formula', opt.id);
      });
      this.formulaChoices.appendChild(btn);
    }
  }

  public flashRuleFeedback(rule: RuleType, ok: boolean): void {
    const btn = this.ruleChoices.querySelector(`[data-rule="${rule}"]`);
    if (!btn) return;
    btn.classList.remove('correct', 'wrong');
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (!ok) {
      window.setTimeout(() => btn.classList.remove('wrong'), 550);
    }
  }

  public flashFormulaFeedback(id: string, ok: boolean): void {
    const btn = this.formulaChoices.querySelector(`[data-formula-id="${id}"]`);
    if (!btn) return;
    btn.classList.remove('correct', 'wrong');
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (!ok) {
      window.setTimeout(() => btn.classList.remove('wrong'), 550);
    }
  }

  public showSummary(summary: RunSummary): void {
    this.summaryOverlay.classList.remove('hud-hidden');
    this.statVel.textContent = `${summary.exactVelocity.toFixed(2)} m/s`;
    this.statSpikes.textContent = `${summary.spikesAbsorbed} / ${summary.spikesTotal}`;
    this.statStab.textContent = `${Math.round(summary.stability)}%`;
    this.statScore.textContent = `${summary.score}`;

    if (!summary.passed) {
      this.summaryAction = 'retry';
      this.summaryKicker.textContent = 'MAGNETIC STORM OVERLOAD';
      this.summaryTitle.textContent = 'TRACK STABILITY LOST';
      this.summaryDesc.textContent = `Deploy the Derivative Shield just before voltage spikes hit to smooth out ${summary.ruleName} slopes.`;
      this.summaryPrimaryBtn.textContent = 'RETRY STAGE';
      this.summaryReplayBtn.classList.add('hud-hidden');
    } else if (summary.isFinalStage) {
      this.summaryAction = 'new_campaign';
      this.summaryKicker.textContent = 'ALL 5 TRACKS CERTIFIED';
      this.summaryTitle.textContent = 'CHIEF MAGLEV ENGINEER';
      this.summaryDesc.textContent =
        'Mastered Secant-to-Tangent limits plus Power, Product, Quotient, and Chain Rule propulsion curves!';
      this.summaryPrimaryBtn.textContent = 'PLAY AGAIN';
      this.summaryReplayBtn.classList.add('hud-hidden');
    } else {
      this.summaryAction = 'next';
      this.summaryKicker.textContent = `STAGE ${summary.stageIndex + 1} COMPLETE`;
      this.summaryTitle.textContent = `${summary.ruleName.toUpperCase()} VERIFIED`;
      this.summaryDesc.textContent = `Calibrated ${summary.derivativeDisplay} with smooth tangent propulsion.`;
      this.summaryPrimaryBtn.textContent = 'NEXT STAGE';
      this.summaryReplayBtn.classList.remove('hud-hidden');
    }
  }

  public hideSummary(): void {
    this.summaryOverlay.classList.add('hud-hidden');
  }

  public updateTelemetry(t: TelemetrySnapshot, stage: StageConfig): void {
    if (this.activeStageId !== stage.id) {
      this.configureStage(stage);
    }

    if (t.screen === 'title') {
      this.titleOverlay.classList.remove('hud-hidden');
      this.hudRoot.classList.add('hud-hidden');
      this.summaryOverlay.classList.add('hud-hidden');
      return;
    }

    this.titleOverlay.classList.add('hud-hidden');
    this.hudRoot.classList.remove('hud-hidden');

    this.stageBadge.textContent = `STAGE ${t.stageIndex + 1} / ${t.stageCount}`;
    this.stageTitle.textContent = t.stageName;
    this.stageEq.textContent = t.equationDisplay;
    this.m4Val.textContent = `${t.score}`;

    if (t.phase === 'secant') {
      this.phasePill.textContent = '1. SECANT LOCK';
      this.m1Label.textContent = 'Δt';
      this.m1Val.textContent = t.dt.toFixed(3);
      this.m1Val.className = 'metric-val ' + (Math.abs(t.dt) < 0.2 ? 'emerald' : 'amber');

      this.m2Label.textContent = 'Avg Δx/Δt';
      this.m2Val.textContent = t.avgSlope.toFixed(2);
      this.m2Val.className = 'metric-val';

      this.m3Label.textContent = 'Tangent v(t₀)';
      this.m3Val.textContent = t.tangentLocked ? `${t.instSlope.toFixed(2)}` : 'COLLAPSE Δt';
      this.m3Val.className = 'metric-val ' + (t.tangentLocked ? 'emerald' : 'amber');

      if (document.activeElement !== this.dtSlider) {
        this.dtSlider.value = t.dt.toFixed(2);
      }
    } else if (t.phase === 'rule_select' || t.phase === 'formula_select') {
      this.phasePill.textContent = '2. RULE MODULE';
      this.m1Label.textContent = 't₀ Anchor';
      this.m1Val.textContent = `${stage.tAnchor.toFixed(1)}s`;
      this.m1Val.className = 'metric-val';

      this.m2Label.textContent = 'Locked v(t₀)';
      this.m2Val.textContent = `${t.instSlope.toFixed(2)}`;
      this.m2Val.className = 'metric-val emerald';

      this.m3Label.textContent = 'Rule Module';
      this.m3Val.textContent = t.phase === 'rule_select' ? 'SELECT' : stage.ruleName.toUpperCase();
      this.m3Val.className = 'metric-val amber';
    } else {
      this.phasePill.textContent = '3. TEST RUN';
      this.m1Label.textContent = 'Time t';
      this.m1Val.textContent = `${t.trainT.toFixed(2)}s`;
      this.m1Val.className = 'metric-val';

      this.m2Label.textContent = 'Speed v(t)';
      this.m2Val.textContent = `${t.instSlope.toFixed(2)}`;
      this.m2Val.className = 'metric-val emerald';

      this.m3Label.textContent = 'Accel a(t)';
      this.m3Val.textContent = `${t.accel.toFixed(2)}`;
      this.m3Val.className = 'metric-val amber';
    }

    // Switch bottom dock panels when phase changes
    if (t.phase !== this.lastPhase) {
      this.lastPhase = t.phase;
      this.dockSecant.classList.toggle('hud-hidden', t.phase !== 'secant');
      this.dockRule.classList.toggle(
        'hud-hidden',
        t.phase !== 'rule_select' && t.phase !== 'formula_select',
      );
      this.dockRun.classList.toggle(
        'hud-hidden',
        t.phase !== 'launch' && t.phase !== 'running',
      );

      if (t.phase === 'rule_select') {
        this.rulePrompt.innerHTML = `Select the differentiation rule for <em>${stage.equationDisplay}</em>:`;
        this.ruleStepTag.textContent = 'STEP 1 / 2';
        this.ruleChoices.classList.remove('hud-hidden');
        this.formulaChoices.classList.add('hud-hidden');
      } else if (t.phase === 'formula_select') {
        this.rulePrompt.innerHTML = `Lock velocity controller <em>v(t) = x'(t)</em> using ${stage.ruleName}:`;
        this.ruleStepTag.textContent = 'STEP 2 / 2';
        this.ruleChoices.classList.add('hud-hidden');
        this.formulaChoices.classList.remove('hud-hidden');
      }
    }

    // Test run meters
    if (t.phase === 'launch' || t.phase === 'running') {
      const stabPct = Math.max(0, Math.min(100, t.stability));
      this.stabilityFill.style.width = `${stabPct}%`;
      this.stabilityFill.classList.toggle('low', stabPct <= 50);

      const chargePct = Math.max(0, Math.min(100, t.shieldCharge * 100));
      this.shieldFill.style.width = `${chargePct}%`;

      this.shieldBtn.classList.toggle('active', t.shieldActive);
      this.shieldBtn.classList.toggle('cooldown', !t.shieldActive && t.shieldCharge < 0.99);
      if (t.shieldActive) {
        this.shieldBtn.textContent = 'SHIELD ACTIVE';
      } else if (t.shieldCharge < 0.99) {
        this.shieldBtn.textContent = 'RECHARGING...';
      } else {
        this.shieldBtn.textContent = this.isCoarse ? 'TAP DERIVATIVE SHIELD' : 'DERIVATIVE SHIELD [SPACE]';
      }
    }
  }
}
