import type {
  DispatchEvaluation,
  FlightLevelId,
  GameScreen,
  RescueMission,
  TrigLaw,
} from '../types';
import { FLIGHT_LEVELS } from '../math/triangulation';

export interface HudCallbacks {
  onStartGame: () => void;
  onRestartGame: () => void;
  onFlightLevelChange: (fl: FlightLevelId) => void;
  onToggleMute: () => boolean;
  onDispatch: (law: TrigLaw | null, value: number, planes: 1 | 2) => void;
  onUiClick: () => void;
}

export class HudController {
  private callbacks: HudCallbacks;
  private selectedLaw: TrigLaw | null = null;
  private dispatchPlanes: 1 | 2 = 1;
  private currentMission: RescueMission | null = null;
  private toastTimer: number | null = null;

  // Cached DOM references
  private hudTop = document.getElementById('hud-top')!;
  private hudWorkspace = document.getElementById('hud-workspace')!;
  private titleModal = document.getElementById('title-modal')!;
  private helpModal = document.getElementById('help-modal')!;
  private gameoverModal = document.getElementById('gameover-modal')!;

  private elMission = document.getElementById('hud-mission')!;
  private elScore = document.getElementById('hud-score')!;
  private elFuelPct = document.getElementById('hud-fuel-pct')!;
  private elFuelFill = document.getElementById('hud-fuel-fill')!;
  private elWind = document.getElementById('hud-wind')!;
  private btnMute = document.getElementById('btn-mute')!;

  private elSectorName = document.getElementById('sector-name')!;
  private elCaseBadge = document.getElementById('case-badge')!;
  private elKnownsGrid = document.getElementById('knowns-grid')!;
  private elTargetDesc = document.getElementById('target-desc')!;
  private elTargetSymbol = document.getElementById('target-symbol')!;
  private elAnswerUnit = document.getElementById('answer-unit')!;
  private elAnswerInput = document.getElementById('answer-input') as HTMLInputElement;
  private elSsaHint = document.getElementById('ssa-check-hint')!;

  private btnLawCosines = document.getElementById('btn-law-cosines')!;
  private btnLawSines = document.getElementById('btn-law-sines')!;
  private btnDispSingle = document.getElementById('btn-disp-single')!;
  private btnDispDual = document.getElementById('btn-disp-dual')!;
  private btnDispatch = document.getElementById('btn-dispatch') as HTMLButtonElement;

  private elTrigHelper = document.getElementById('trig-helper')!;
  private elHelperFormula = document.getElementById('helper-formula')!;
  private elHelperSub = document.getElementById('helper-substituted')!;
  private elHelperResult = document.getElementById('helper-result')!;

  private elGuideBanner = document.getElementById('guide-banner')!;
  private elGuideTitle = document.getElementById('guide-title')!;
  private elGuideText = document.getElementById('guide-text')!;

  private elToast = document.getElementById('feedback-toast')!;
  private elToastTitle = document.getElementById('toast-title')!;
  private elToastBody = document.getElementById('toast-body')!;

  private elGoScore = document.getElementById('go-score')!;
  private elGoRelays = document.getElementById('go-relays')!;
  private elGoBest = document.getElementById('go-best')!;
  private elGoSummary = document.getElementById('gameover-summary')!;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.callbacks.onStartGame();
    });

    document.getElementById('btn-restart-game')?.addEventListener('click', () => {
      this.callbacks.onRestartGame();
    });

    document.getElementById('btn-help')?.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.helpModal.classList.remove('hidden');
    });

    document.getElementById('btn-close-help')?.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.helpModal.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.updateMuteLabel(muted);
    });

    document.getElementById('guide-close')?.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.elGuideBanner.classList.add('hidden');
    });

    // Flight Level buttons
    document.querySelectorAll<HTMLButtonElement>('.fl-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fl = btn.dataset.fl as FlightLevelId;
        if (!fl) return;
        this.callbacks.onUiClick();
        this.setFlightLevelUi(fl);
        this.callbacks.onFlightLevelChange(fl);
      });
    });

    // Law Selection
    this.btnLawCosines.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.selectLaw('cosines');
    });
    this.btnLawSines.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.selectLaw('sines');
    });

    // Dispatch Count
    this.btnDispSingle.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.selectDispatch(1);
    });
    this.btnDispDual.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.selectDispatch(2);
    });

    // Steppers
    document.getElementById('btn-step-minus')?.addEventListener('click', () => {
      this.callbacks.onUiClick();
      const cur = parseFloat(this.elAnswerInput.value);
      const next = Number.isFinite(cur) ? Math.max(0, Math.round((cur - 1) * 10) / 10) : 0;
      this.elAnswerInput.value = String(next);
    });
    document.getElementById('btn-step-plus')?.addEventListener('click', () => {
      this.callbacks.onUiClick();
      const cur = parseFloat(this.elAnswerInput.value);
      const next = Number.isFinite(cur) ? Math.round((cur + 1) * 10) / 10 : 1;
      this.elAnswerInput.value = String(next);
    });

    // Trig helper drawer
    document.getElementById('btn-toggle-helper')?.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.elTrigHelper.classList.toggle('hidden');
    });

    document.getElementById('btn-calc-hint')?.addEventListener('click', () => {
      this.callbacks.onUiClick();
      if (!this.currentMission) return;
      this.elHelperResult.textContent = this.currentMission.stepHintText;
    });

    // Enter key submits from numeric field
    this.elAnswerInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && !this.btnDispatch.disabled) {
        ev.preventDefault();
        this.triggerDispatch();
      }
    });

    this.btnDispatch.addEventListener('click', () => {
      this.triggerDispatch();
    });
  }

  private triggerDispatch(): void {
    if (this.btnDispatch.disabled) return;
    const raw = parseFloat(this.elAnswerInput.value);
    this.callbacks.onDispatch(this.selectedLaw, raw, this.dispatchPlanes);
  }

  selectLaw(law: TrigLaw | null): void {
    this.selectedLaw = law;
    this.btnLawCosines.classList.toggle('selected', law === 'cosines');
    this.btnLawSines.classList.toggle('selected', law === 'sines');
  }

  selectDispatch(planes: 1 | 2): void {
    this.dispatchPlanes = planes;
    this.btnDispSingle.classList.toggle('selected', planes === 1);
    this.btnDispDual.classList.toggle('selected-amber', planes === 2);
    this.btnDispatch.textContent =
      planes === 2 ? 'DISPATCH 2 PLANES (DUAL)' : 'DISPATCH SEARCH PLANE';
  }

  setFlightLevelUi(fl: FlightLevelId): void {
    document.querySelectorAll<HTMLButtonElement>('.fl-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.fl === fl);
    });
  }

  updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.style.borderColor = muted ? 'rgba(255,77,90,0.6)' : '';
  }

  setScreen(screen: GameScreen): void {
    this.titleModal.classList.toggle('hidden', screen !== 'title');
    this.gameoverModal.classList.toggle('hidden', screen !== 'gameover');
    const playing = screen === 'playing';
    this.hudTop.classList.toggle('hidden', !playing);
    this.hudWorkspace.classList.toggle('hidden', !playing);
    if (!playing) {
      this.helpModal.classList.add('hidden');
      this.elToast.classList.add('hidden');
    }
  }

  updateStats(missionNum: number, score: number, fuel: number, windLabel: string): void {
    this.elMission.textContent = String(missionNum).padStart(2, '0');
    this.elScore.textContent = String(score);
    const clampedFuel = Math.max(0, Math.min(100, Math.round(fuel)));
    this.elFuelPct.textContent = `${clampedFuel}%`;
    this.elFuelFill.style.width = `${clampedFuel}%`;
    this.elFuelFill.classList.remove('warn', 'crit');
    if (clampedFuel <= 25) {
      this.elFuelFill.classList.add('crit');
      this.elFuelPct.style.color = '#ff4d5a';
    } else if (clampedFuel <= 50) {
      this.elFuelFill.classList.add('warn');
      this.elFuelPct.style.color = '#ffb830';
    } else {
      this.elFuelPct.style.color = '#34f5b2';
    }
    this.elWind.textContent = windLabel;
  }

  loadMission(mission: RescueMission): void {
    this.currentMission = mission;
    this.elSectorName.textContent = mission.sectorName;
    this.elCaseBadge.textContent = mission.caseType;
    this.elCaseBadge.classList.toggle('ssa', mission.caseType === 'SSA');

    this.elKnownsGrid.innerHTML = mission.knowns
      .map(
        (k) => `
        <div class="known-chip">
          <span class="k-lbl">${k.label}</span>
          <span class="k-val">${k.symbol}=${k.value}${k.unit}</span>
        </div>`
      )
      .join('');

    this.elTargetDesc.textContent = mission.targetDescription;
    this.elTargetSymbol.textContent = `${mission.targetSymbol} = ?`;
    this.elAnswerUnit.textContent = mission.targetUnit;
    this.elAnswerInput.value = '';
    this.elAnswerInput.placeholder = mission.targetUnit === '°' ? 'deg' : 'NM';

    // Reset selections cleanly per mission
    this.selectLaw(null);
    this.selectDispatch(1);
    this.setDispatchEnabled(true);

    // SSA hint indicator
    if (mission.caseType === 'SSA' && mission.ssaAltitudeH !== undefined) {
      this.elSsaHint.textContent = `h = c·sinA ≈ ${mission.ssaAltitudeH} NM`;
    } else {
      this.elSsaHint.textContent = '';
    }

    // Trig Helper contents
    this.elTrigHelper.classList.add('hidden');
    this.elHelperFormula.textContent = mission.formulaText;
    this.elHelperSub.textContent = mission.substitutedText;
    this.elHelperResult.textContent = '';

    // Mission guidance banner (for early missions)
    if (mission.guideTitle && mission.guideText) {
      this.elGuideTitle.textContent = mission.guideTitle;
      this.elGuideText.textContent = mission.guideText;
      this.elGuideBanner.classList.remove('hidden');
    } else {
      this.elGuideBanner.classList.add('hidden');
    }
  }

  setDispatchEnabled(enabled: boolean): void {
    this.btnDispatch.disabled = !enabled;
  }

  showEvaluationToast(evalRes: DispatchEvaluation): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.elToast.classList.remove('hidden', 'error', 'warn');
    if (!evalRes.success) {
      this.elToast.classList.add('error');
    }
    this.elToastTitle.textContent = evalRes.headline;
    this.elToastBody.textContent = evalRes.detail;
    this.toastTimer = window.setTimeout(() => {
      this.elToast.classList.add('hidden');
      this.toastTimer = null;
    }, 4500);
  }

  showGameOver(score: number, relays: number, highScore: number, flightLevel: FlightLevelId): void {
    this.elGoScore.textContent = String(score);
    this.elGoRelays.textContent = String(relays);
    this.elGoBest.textContent = String(highScore);
    const fl = FLIGHT_LEVELS[flightLevel];
    this.elGoSummary.textContent = `Established ${relays} secure distress ${relays === 1 ? 'relay' : 'relays'} operating at ${fl.altitudeLabel}.`;
    this.setScreen('gameover');
  }

  getSolverPanelWidth(): number {
    const panel = document.getElementById('solver-panel');
    if (!panel || this.hudWorkspace.classList.contains('hidden')) return 0;
    return panel.getBoundingClientRect().width;
  }
}
