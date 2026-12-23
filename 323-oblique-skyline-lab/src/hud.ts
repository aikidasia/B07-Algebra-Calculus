import { buildAuditChoices, computeSlantHeight, computeVolume, SOLID_SPECS } from './specs';
import type { AuditChoice, GameStateSnapshot, SolidType } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onSelectSolid: (solid: SolidType) => void;
  onShearInput: (deg: number) => void;
  onPour: () => void;
  onToggleAudit: () => void;
  onSubmitChoice: (choice: AuditChoice) => void;
  onResetCam: () => void;
  onToggleMute: () => void;
  onFreeBuild: () => void;
  onReplay: () => void;
}

export class LabHud {
  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private hudRoot: HTMLElement;
  private summaryOverlay: HTMLElement;
  private summaryText: HTMLElement;

  private tabButtons: HTMLButtonElement[];
  private objPhase: HTMLElement;
  private windReadout: HTMLElement;
  private objText: HTMLElement;
  private scoreVal: HTMLElement;
  private btnMute: HTMLButtonElement;

  private solidTitle: HTMLElement;
  private valBase: HTMLElement;
  private valHeight: HTMLElement;
  private valSlant: HTMLElement;
  private valVolRight: HTMLElement;
  private valVolOblique: HTMLElement;
  private formulaText: HTMLElement;
  private stressPct: HTMLElement;
  private stressFill: HTMLElement;

  private shearSlider: HTMLInputElement;
  private shearDegVal: HTMLElement;
  private targetDegVal: HTMLElement;
  private targetBand: HTMLElement;
  private btnPour: HTMLButtonElement;
  private btnAudit: HTMLButtonElement;

  private challengePanel: HTMLElement;
  private challengePrompt: HTMLElement;
  private challengeChoices: HTMLElement;
  private challengeFeedback: HTMLElement;

  private auditOpen = false;
  private activeChoices: AuditChoice[] = [];
  private cb: HudCallbacks;

  constructor(cb: HudCallbacks) {
    this.cb = cb;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.hudRoot = document.getElementById('hud')!;
    this.summaryOverlay = document.getElementById('summary-overlay')!;
    this.summaryText = document.getElementById('summary-text')!;

    this.tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-btn'));
    this.objPhase = document.getElementById('obj-phase')!;
    this.windReadout = document.getElementById('wind-readout')!;
    this.objText = document.getElementById('obj-text')!;
    this.scoreVal = document.getElementById('score-val')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.solidTitle = document.getElementById('solid-title')!;
    this.valBase = document.getElementById('val-base')!;
    this.valHeight = document.getElementById('val-height')!;
    this.valSlant = document.getElementById('val-slant')!;
    this.valVolRight = document.getElementById('val-vol-right')!;
    this.valVolOblique = document.getElementById('val-vol-oblique')!;
    this.formulaText = document.getElementById('formula-text')!;
    this.stressPct = document.getElementById('stress-pct')!;
    this.stressFill = document.getElementById('stress-fill')!;

    this.shearSlider = document.getElementById('shear-slider') as HTMLInputElement;
    this.shearDegVal = document.getElementById('shear-deg-val')!;
    this.targetDegVal = document.getElementById('target-deg-val')!;
    this.targetBand = document.getElementById('target-band')!;
    this.btnPour = document.getElementById('btn-pour') as HTMLButtonElement;
    this.btnAudit = document.getElementById('btn-audit') as HTMLButtonElement;

    this.challengePanel = document.getElementById('challenge-panel')!;
    this.challengePrompt = document.getElementById('challenge-prompt')!;
    this.challengeChoices = document.getElementById('challenge-choices')!;
    this.challengeFeedback = document.getElementById('challenge-feedback')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStart());

    this.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const solid = btn.dataset.solid as SolidType;
        if (solid) this.cb.onSelectSolid(solid);
      });
    });

    this.shearSlider.addEventListener('input', () => {
      this.cb.onShearInput(parseFloat(this.shearSlider.value));
    });

    this.btnPour.addEventListener('click', () => this.cb.onPour());
    this.btnAudit.addEventListener('click', () => this.cb.onToggleAudit());

    document.getElementById('btn-reset-cam')!.addEventListener('click', () => this.cb.onResetCam());
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());
    document.getElementById('btn-freebuild')!.addEventListener('click', () => this.cb.onFreeBuild());
    document.getElementById('btn-replay')!.addEventListener('click', () => this.cb.onReplay());
  }

  public setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.dataset.gate = 'ready';
    this.btnStart.textContent = 'ENTER STUDIO LAB';
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
  }

  public openAuditCard(solid: SolidType, currentShearDeg: number): void {
    const spec = SOLID_SPECS[solid];
    const { slantUsed, choices } = buildAuditChoices(spec, currentShearDeg);
    this.activeChoices = choices;
    this.auditOpen = true;
    this.challengePanel.classList.add('visible');
    this.challengeFeedback.className = 'challenge-feedback';
    this.challengeFeedback.textContent = '';

    this.challengePrompt.innerHTML =
      `Concrete density: <strong>${spec.concreteDensity} t/m³</strong>.<br/>` +
      `Base Area <strong>B = ${spec.baseArea} m²</strong>, Perp. Height <strong>h = ${spec.perpHeight} m</strong>, Slant Height <strong>l = ${slantUsed} m</strong>.<br/>` +
      `Select the true structural concrete weight:`;

    this.challengeChoices.innerHTML = '';
    choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        this.cb.onSubmitChoice(choice);
      });
      this.challengeChoices.appendChild(btn);
    });
  }

  public showAuditFeedback(choice: AuditChoice): void {
    const buttons = Array.from(this.challengeChoices.querySelectorAll<HTMLButtonElement>('.choice-btn'));
    buttons.forEach((btn, idx) => {
      const item = this.activeChoices[idx];
      if (!item) return;
      if (item.id === choice.id) {
        btn.classList.add(choice.kind === 'correct' ? 'correct' : 'wrong');
      }
    });

    this.challengeFeedback.className = `challenge-feedback ${choice.kind === 'correct' ? 'ok' : 'warn'}`;
    this.challengeFeedback.textContent = choice.explanation;
  }

  public closeAuditCard(): void {
    this.auditOpen = false;
    this.challengePanel.classList.remove('visible');
  }

  public isAuditOpen(): boolean {
    return this.auditOpen;
  }

  public sync(state: GameStateSnapshot): void {
    const isTitle = state.screen === 'title';
    const isSummary = state.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudRoot.classList.toggle('hidden', isTitle);
    this.summaryOverlay.classList.toggle('visible', isSummary);

    if (isSummary) {
      this.summaryText.textContent =
        `Final Architect Score: ${state.score}. You proved Cavalieri's Principle across Prisms, Cylinders, and Cones—horizontal shearing changes slant height l, never perpendicular height h or volume V!`;
    }

    const spec = SOLID_SPECS[state.solid];
    const slant = computeSlantHeight(spec.perpHeight, state.shearDeg);
    const vol = computeVolume(spec);

    // Tabs
    this.tabButtons.forEach((btn) => {
      const id = btn.dataset.solid as SolidType;
      btn.classList.toggle('active', id === state.solid);
      btn.classList.toggle('done', state.completedSolids.includes(id));
    });

    // Score
    this.scoreVal.textContent = String(state.score);

    // Objective banner
    const windDirLabel = spec.windTargetDeg >= 0 ? 'RIGHT' : 'LEFT';
    this.windReadout.textContent = `GALE: ${Math.abs(spec.windTargetDeg)}° ${windDirLabel}`;

    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const dragHint = isCoarse ? 'Drag tower or slider' : 'Drag oblique tower or slider';

    if (state.phase === 'wind') {
      this.objPhase.textContent = 'PHASE 1 / 3 • WIND DEFLECTION';
      this.objText.textContent = `${dragHint} to lean ${Math.abs(spec.windTargetDeg)}° ${windDirLabel} so acrylic slabs glow cool cyan.`;
    } else if (state.phase === 'pour') {
      this.objPhase.textContent = 'PHASE 2 / 3 • CAVALIERI LIQUID PROOF';
      this.objText.textContent = 'Wind stabilized! Tap POUR LIQUID to fill both solids and prove equal volume.';
    } else if (state.phase === 'audit') {
      this.objPhase.textContent = 'PHASE 3 / 3 • CONCRETE WEIGHT AUDIT';
      this.objText.textContent = 'Volumes match! Open WEIGHT AUDIT and calculate weight using perpendicular height h.';
    } else {
      this.objPhase.textContent = 'BLUEPRINT CERTIFIED • FREE EXPERIMENT';
      this.objText.textContent = 'Solid certified! Shear freely, re-pour fluid, or switch to the next solid tab.';
    }

    // Telemetry metrics
    this.solidTitle.textContent = spec.name;
    this.valBase.textContent = `${spec.baseArea.toFixed(1)} m²`;
    this.valHeight.textContent = `${spec.perpHeight.toFixed(1)} m`;
    this.valSlant.textContent = `${slant.toFixed(1)} m`;
    const filledVol = vol * (state.liquidLevel > 0.02 ? state.liquidLevel : 1);
    this.valVolRight.textContent = `${filledVol.toFixed(1)} m³`;
    this.valVolOblique.textContent = `${filledVol.toFixed(1)} m³`;

    if (spec.id === 'cone') {
      this.formulaText.textContent = `V = ⅓·B·h = ⅓×${spec.baseArea}×${spec.perpHeight} = ${vol.toFixed(0)} m³`;
    } else {
      this.formulaText.textContent = `V = B·h = ${spec.baseArea}×${spec.perpHeight} = ${vol.toFixed(0)} m³`;
    }

    // Wind stress meter
    const stressVal = Math.max(state.windStress, state.overloadFlash);
    const pct = Math.round(stressVal * 100);
    this.stressFill.style.width = `${Math.max(8, pct)}%`;
    if (state.overloadFlash > 0.15) {
      this.stressPct.textContent = 'OVERLOAD!';
      this.stressPct.className = 'metric-val amber';
      this.stressFill.style.background = 'linear-gradient(90deg, #ff5522, #ff2200)';
    } else if (stressVal > 0.45) {
      this.stressPct.textContent = `HIGH (${pct}%)`;
      this.stressPct.className = 'metric-val amber';
      this.stressFill.style.background = 'linear-gradient(90deg, #ffaa33, #ff5522)';
    } else {
      this.stressPct.textContent = 'STABLE';
      this.stressPct.className = 'metric-val cyan';
      this.stressFill.style.background = 'linear-gradient(90deg, #3be4ff, #4ef2a1)';
    }

    // Shear slider & target band
    const roundedShear = Math.round(state.shearDeg * 10) / 10;
    if (document.activeElement !== this.shearSlider) {
      this.shearSlider.value = String(roundedShear);
    }
    const sign = roundedShear > 0 ? '+' : '';
    this.shearDegVal.textContent = `${sign}${roundedShear.toFixed(0)}°`;

    const lo = spec.windTargetDeg - spec.windToleranceDeg;
    const hi = spec.windTargetDeg + spec.windToleranceDeg;
    this.targetDegVal.textContent = `TARGET: ${lo > 0 ? '+' : ''}${lo}° to ${hi > 0 ? '+' : ''}${hi}°`;
    const leftPct = ((lo + 40) / 80) * 100;
    const widthPct = ((hi - lo) / 80) * 100;
    this.targetBand.style.left = `${leftPct}%`;
    this.targetBand.style.width = `${widthPct}%`;

    // Button highlights guiding the player smoothly through phases
    this.btnPour.classList.toggle('highlight', state.phase === 'pour');
    this.btnPour.textContent = state.liquidLevel > 0.98 ? 'RE-POUR LIQUID' : 'POUR LIQUID';
    this.btnAudit.classList.toggle('highlight', state.phase === 'audit');
  }
}
