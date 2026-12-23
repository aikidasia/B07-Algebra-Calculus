import { BioDomeAudio } from './audio';
import { TelemetryChart } from './chart';
import {
  ALGAE_O2_PER_DELTA,
  BioDomeSimulation,
  ISOTOPE_O2_PER_DELTA,
  O2_LETHAL_MAX,
  O2_LETHAL_MIN,
  O2_SAFE_MAX,
  O2_SAFE_MIN,
} from './simulation';
import { SimSnapshot, ToolMode } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing HUD element #${id}`);
  return el as T;
}

export class HudController {
  private sim: BioDomeSimulation;
  private audio: BioDomeAudio;
  private chart: TelemetryChart;
  private onLayoutRefresh: () => void;

  private hudRoot = byId<HTMLDivElement>('hud-root');
  private titleOverlay = byId<HTMLDivElement>('title-overlay');
  private helpOverlay = byId<HTMLDivElement>('help-overlay');
  private gameOverOverlay = byId<HTMLDivElement>('gameover-overlay');

  private hudDay = byId<HTMLSpanElement>('hud-day');
  private hudPhase = byId<HTMLSpanElement>('hud-phase');
  private hudO2Val = byId<HTMLSpanElement>('hud-o2-val');
  private hudO2Needle = byId<HTMLDivElement>('hud-o2-needle');
  private hudO2Forecast = byId<HTMLDivElement>('hud-o2-forecast');
  private hudIntegrity = byId<HTMLSpanElement>('hud-integrity');
  private hudYield = byId<HTMLSpanElement>('hud-yield');
  private hudAlert = byId<HTMLDivElement>('hud-alert');

  private inspSectorTag = byId<HTMLSpanElement>('insp-sector-tag');
  private btnPlaceAlgae = byId<HTMLButtonElement>('btn-place-algae');
  private btnPlaceIsotope = byId<HTMLButtonElement>('btn-place-isotope');
  private btnClearSector = byId<HTMLButtonElement>('btn-clear-sector');
  private btnValveDec = byId<HTMLButtonElement>('btn-valve-dec');
  private btnValveInc = byId<HTMLButtonElement>('btn-valve-inc');
  private valveSlider = byId<HTMLInputElement>('valve-slider');
  private valveRateVal = byId<HTMLSpanElement>('valve-rate-val');
  private inspFormulaEq = byId<HTMLDivElement>('insp-formula-eq');
  private inspFormulaNext = byId<HTMLSpanElement>('insp-formula-next');
  private inspFormulaO2 = byId<HTMLSpanElement>('insp-formula-o2');

  private forecastNetLabel = byId<HTMLSpanElement>('forecast-net-label');
  private forecastNetVal = byId<HTMLSpanElement>('forecast-net-val');
  private btnStartDay = byId<HTMLButtonElement>('btn-start-day');

  private btnPlay = byId<HTMLButtonElement>('btn-play');
  private btnRetry = byId<HTMLButtonElement>('btn-retry');
  private btnHelp = byId<HTMLButtonElement>('btn-help');
  private btnCloseHelp = byId<HTMLButtonElement>('btn-close-help');
  private btnMute = byId<HTMLButtonElement>('btn-mute');

  private goEyebrow = byId<HTMLDivElement>('go-eyebrow');
  private goTitle = byId<HTMLHeadingElement>('go-title');
  private goDesc = byId<HTMLParagraphElement>('go-desc');
  private goDays = byId<HTMLDivElement>('go-days');
  private goYield = byId<HTMLDivElement>('go-yield');
  private goScore = byId<HTMLDivElement>('go-score');

  private toolButtons: HTMLButtonElement[] = [];

  constructor(
    sim: BioDomeSimulation,
    audio: BioDomeAudio,
    onLayoutRefresh: () => void,
  ) {
    this.sim = sim;
    this.audio = audio;
    this.onLayoutRefresh = onLayoutRefresh;
    this.chart = new TelemetryChart(byId<HTMLCanvasElement>('telemetry-chart'));
    this.toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tool-btn'));

    this.bindEvents();
    this.updateMuteLabel();
    this.render(this.sim.getSnapshot());
  }

  private bindEvents(): void {
    const unlockAudio = () => this.audio.unlockAndStartBgm();

    this.btnPlay.addEventListener('click', () => {
      unlockAudio();
      this.audio.playSunrise();
      this.sim.startNewMission();
      this.onLayoutRefresh();
    });

    this.btnRetry.addEventListener('click', () => {
      unlockAudio();
      this.audio.playSunrise();
      this.sim.startNewMission();
      this.onLayoutRefresh();
    });

    this.btnHelp.addEventListener('click', () => {
      unlockAudio();
      this.audio.playValveClick();
      this.helpOverlay.classList.remove('hidden');
    });

    this.btnCloseHelp.addEventListener('click', () => {
      this.audio.playValveClick();
      this.helpOverlay.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    // Tool palette
    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        unlockAudio();
        const mode = (btn.dataset.tool || 'inspect') as ToolMode;
        this.audio.playValveClick();
        this.sim.setToolMode(mode);
      });
    }

    // Sector Inspector actions
    this.btnPlaceAlgae.addEventListener('click', () => {
      unlockAudio();
      this.sim.placeSector(this.sim.selectedSector, 'algae');
    });

    this.btnPlaceIsotope.addEventListener('click', () => {
      unlockAudio();
      this.sim.placeSector(this.sim.selectedSector, 'isotope');
    });

    this.btnClearSector.addEventListener('click', () => {
      unlockAudio();
      this.sim.placeSector(this.sim.selectedSector, 'empty');
    });

    this.btnValveDec.addEventListener('click', () => {
      unlockAudio();
      const s = this.sim.sectors[this.sim.selectedSector];
      if (s) this.sim.setValveRate(s.index, s.rate - 0.05);
    });

    this.btnValveInc.addEventListener('click', () => {
      unlockAudio();
      const s = this.sim.sectors[this.sim.selectedSector];
      if (s) this.sim.setValveRate(s.index, s.rate + 0.05);
    });

    this.valveSlider.addEventListener('input', () => {
      unlockAudio();
      const val = Number(this.valveSlider.value) / 100;
      this.sim.setValveRate(this.sim.selectedSector, val);
    });

    this.btnStartDay.addEventListener('click', () => {
      unlockAudio();
      if (this.sim.phase === 'calibration') {
        this.sim.startDay();
      } else {
        this.audio.playValveClick();
        this.sim.toggleSpeed();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen !== 'playing') return;
      if (!this.helpOverlay.classList.contains('hidden')) {
        if (e.key === 'Escape') this.helpOverlay.classList.add('hidden');
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        unlockAudio();
        if (this.sim.phase === 'calibration') this.sim.startDay();
        else this.sim.toggleSpeed();
      } else if (e.key === '1') {
        this.sim.setToolMode('inspect');
      } else if (e.key === '2') {
        this.sim.setToolMode('algae');
      } else if (e.key === '3') {
        this.sim.setToolMode('isotope');
      } else if (e.key === '4') {
        this.sim.setToolMode('clear');
      } else if (e.key === 'ArrowRight' || e.key === '+' || e.key === '=') {
        const s = this.sim.sectors[this.sim.selectedSector];
        if (s) this.sim.setValveRate(s.index, s.rate + 0.05);
      } else if (e.key === 'ArrowLeft' || e.key === '-') {
        const s = this.sim.sectors[this.sim.selectedSector];
        if (s) this.sim.setValveRate(s.index, s.rate - 0.05);
      } else if (e.key.toLowerCase() === 'm') {
        this.audio.toggleMute();
        this.updateMuteLabel();
      }
    });

    // Simulation event hooks
    this.sim.on('change', (snap) => this.render(snap));
    this.sim.on('place', (_idx, type) => {
      if (type === 'algae') this.audio.playPlaceAlgae();
      else if (type === 'isotope') this.audio.playPlaceIsotope();
      else this.audio.playClear();
    });
    this.sim.on('valve', () => this.audio.playValveClick());
    this.sim.on('sunrise', () => this.audio.playSunrise());
    this.sim.on('dayComplete', () => this.audio.playDayComplete());
    this.sim.on('surge', () => this.audio.playPowerSurge());
    this.sim.on('klaxon', () => this.audio.playKlaxon());
    this.sim.on('victory', () => this.audio.playVictory());
    this.sim.on('gameover', () => this.audio.playFail());
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';
  }

  public render(snap: SimSnapshot): void {
    // Modal visibility
    const isTitle = snap.screen === 'title';
    const isEnd = snap.screen === 'victory' || snap.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudRoot.classList.toggle('hidden', isTitle);
    this.gameOverOverlay.classList.toggle('hidden', !isEnd);

    if (isEnd) {
      if (snap.screen === 'victory') {
        this.goEyebrow.textContent = 'MISSION COMPLETE · BIO-DOME STABILIZED';
        this.goEyebrow.style.color = '#34e087';
        this.goTitle.textContent = '6-Day Cycle Survived!';
        this.goDesc.textContent =
          'Outstanding ecological modeling! You balanced exponential algae blooms and medicinal isotope decay across all 6 days while keeping Habitat O₂ safe.';
      } else {
        this.goEyebrow.textContent = 'CRITICAL HABITAT FAILURE';
        this.goEyebrow.style.color = '#ff5b5b';
        this.goTitle.textContent = 'Bio-Dome Containment Lost';
        this.goDesc.textContent = snap.failReason;
      }
      this.goDays.textContent = `${snap.screen === 'victory' ? snap.maxDays : snap.day} / ${snap.maxDays}`;
      this.goYield.textContent = `${snap.medicinalYield.toFixed(1)} mg`;
      this.goScore.textContent = `${snap.score}`;
    }

    // Top Telemetry Bar
    this.hudDay.textContent = `DAY ${snap.day} / ${snap.maxDays}`;
    if (snap.phase === 'calibration') {
      this.hudPhase.textContent = 'PRE-DAWN CALIBRATION';
      this.hudPhase.classList.remove('simulating');
    } else {
      const pct = Math.round(snap.dayProgress * 100);
      this.hudPhase.textContent = `SOLAR CYCLE · ${pct}%`;
      this.hudPhase.classList.add('simulating');
    }

    this.hudO2Val.textContent = `${snap.oxygen.toFixed(1)}%`;
    this.hudO2Val.classList.remove('warn', 'danger');
    if (snap.oxygen < O2_SAFE_MIN || snap.oxygen > O2_SAFE_MAX) {
      this.hudO2Val.classList.add(
        snap.oxygen < O2_LETHAL_MIN + 3 || snap.oxygen > O2_LETHAL_MAX - 3
          ? 'danger'
          : 'warn',
      );
    }

    const normO2 = (v: number) =>
      Math.max(0, Math.min(100, ((v - O2_LETHAL_MIN) / (O2_LETHAL_MAX - O2_LETHAL_MIN)) * 100));
    this.hudO2Needle.style.left = `${normO2(snap.oxygen)}%`;

    if (snap.phase === 'calibration') {
      this.hudO2Forecast.style.display = 'block';
      this.hudO2Forecast.style.left = `${normO2(snap.forecast.endO2)}%`;
    } else {
      this.hudO2Forecast.style.display = 'none';
    }

    this.hudIntegrity.textContent = `${Math.round(snap.integrity)}%`;
    this.hudIntegrity.classList.toggle('integrity-low', snap.integrity < 50);
    this.hudYield.textContent = `${snap.medicinalYield.toFixed(1)} mg`;

    // Alert Banner
    if (snap.alertText) {
      this.hudAlert.textContent = snap.alertText;
      this.hudAlert.classList.add('visible');
      this.hudAlert.classList.toggle('danger', snap.alertLevel === 'danger');
    } else {
      this.hudAlert.classList.remove('visible', 'danger');
    }

    // Tool Palette highlight
    for (const btn of this.toolButtons) {
      btn.classList.toggle('active', btn.dataset.tool === snap.toolMode);
    }

    // Sector Inspector
    const sel = snap.sectors[snap.selectedSector];
    const selForecast = snap.forecast.sectors[snap.selectedSector];
    const canEdit = snap.screen === 'playing' && snap.phase === 'calibration' && !sel.locked;

    const typeLabel =
      sel.type === 'algae' ? 'ALGAE' : sel.type === 'isotope' ? 'ISOTOPE' : 'EMPTY';
    this.inspSectorTag.textContent = sel.locked
      ? `${sel.label} · SURGE LOCKED`
      : `${sel.label} · ${typeLabel}`;
    this.inspSectorTag.classList.toggle('locked', sel.locked);

    this.btnPlaceAlgae.disabled = !canEdit;
    this.btnPlaceIsotope.disabled = !canEdit;
    this.btnClearSector.disabled = !canEdit || sel.type === 'empty';
    this.btnPlaceAlgae.classList.toggle('active', sel.type === 'algae');
    this.btnPlaceIsotope.classList.toggle('active', sel.type === 'isotope');

    const canTuneValve = canEdit && sel.type !== 'empty';
    this.btnValveDec.disabled = !canTuneValve || sel.rate <= 0.05;
    this.btnValveInc.disabled = !canTuneValve || sel.rate >= 0.5;
    this.valveSlider.disabled = !canTuneValve;
    this.valveSlider.classList.toggle('isotope-mode', sel.type === 'isotope');
    this.valveSlider.value = String(Math.round(sel.rate * 100));
    this.valveRateVal.textContent = sel.type === 'empty' ? '—' : `${Math.round(sel.rate * 100)}%`;

    // Algebra 1 Formula Readout
    if (sel.type === 'algae') {
      const rStr = sel.rate.toFixed(2);
      const mult = (1 + sel.rate).toFixed(2);
      this.inspFormulaEq.innerHTML = `<span class="algae-txt">N(t)</span> = ${sel.mass.toFixed(1)} · (1 + <span class="algae-txt">${rStr}</span>)<sup>t</sup> = ${sel.mass.toFixed(1)}·(${mult})<sup>t</sup>`;
      this.inspFormulaNext.textContent = `Day End: ${selForecast.endMass.toFixed(1)} (+${selForecast.deltaMass.toFixed(1)})`;
      this.inspFormulaO2.textContent = `O₂: +${(selForecast.deltaMass * ALGAE_O2_PER_DELTA).toFixed(2)}%`;
      this.inspFormulaO2.className = 'algae-txt';
    } else if (sel.type === 'isotope') {
      const rStr = sel.rate.toFixed(2);
      const mult = (1 - sel.rate).toFixed(2);
      const decayed = -selForecast.deltaMass;
      this.inspFormulaEq.innerHTML = `<span class="iso-txt">N(t)</span> = ${sel.mass.toFixed(1)} · (1 − <span class="iso-txt">${rStr}</span>)<sup>t</sup> = ${sel.mass.toFixed(1)}·(${mult})<sup>t</sup>`;
      this.inspFormulaNext.textContent = `Day End: ${selForecast.endMass.toFixed(1)} (−${decayed.toFixed(1)})`;
      this.inspFormulaO2.textContent = `O₂: −${(decayed * ISOTOPE_O2_PER_DELTA).toFixed(2)}%`;
      this.inspFormulaO2.className = 'iso-txt';
    } else {
      const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
      this.inspFormulaEq.textContent = 'Empty Bio-Dome Sector';
      this.inspFormulaNext.textContent = isCoarse
        ? 'Tap + Algae or + Isotope above'
        : 'Click + Algae (1+r) or + Isotope (1−r)';
      this.inspFormulaO2.textContent = 'O₂: 0.00%';
      this.inspFormulaO2.className = '';
    }

    // Forecast Summary Strip
    if (snap.phase === 'calibration') {
      this.forecastNetLabel.textContent = 'Projected Day End O₂:';
      const statusTag =
        snap.forecast.status === 'safe'
          ? 'SAFE'
          : snap.forecast.status === 'warn'
            ? 'CAUTION'
            : 'CRITICAL';
      this.forecastNetVal.textContent = `${snap.forecast.endO2.toFixed(1)}% (${statusTag})`;
      this.forecastNetVal.className =
        snap.forecast.status === 'safe'
          ? 'algae-txt'
          : snap.forecast.status === 'warn'
            ? 'amber-txt'
            : 'danger-txt';
    } else {
      this.forecastNetLabel.textContent = 'Live O₂ Status:';
      this.forecastNetVal.textContent = snap.isOutOfLimits
        ? `${snap.oxygen.toFixed(1)}% (OUT OF LIMITS)`
        : `${snap.oxygen.toFixed(1)}% (NOMINAL)`;
      this.forecastNetVal.className = snap.isOutOfLimits ? 'danger-txt' : 'algae-txt';
    }

    // Primary Action Button
    if (snap.phase === 'calibration') {
      this.btnStartDay.textContent = `START DAY ${snap.day} · SUNRISE`;
      this.btnStartDay.classList.remove('running');
    } else {
      this.btnStartDay.textContent =
        snap.speedMultiplier === 2 ? 'SPEED: 2× (TAP FOR 1×)' : 'SPEED: 1× (TAP FOR 2×)';
      this.btnStartDay.classList.add('running');
    }

    // Telemetry Chart
    if (!isTitle) {
      this.chart.render(snap);
    }
  }
}
