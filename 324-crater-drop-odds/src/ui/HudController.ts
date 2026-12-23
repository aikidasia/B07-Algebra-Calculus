import type EventEmitter from 'eventemitter3';
import { gameAudio } from '../audio';
import { SECTORS } from '../sectors';
import type {
  SaveData,
  SectorDef,
  SimCompletePayload,
  SimLiveUpdate,
} from '../types';

export interface HudCallbacks {
  onStartMission: () => void;
  onSelectSector: (sectorId: number) => void;
  onPredictionChange: (pct: number) => void;
  onLaunchDrops: () => void;
  onRetrySector: () => void;
  onNextSector: () => void;
}

export class HudController {
  private bus: EventEmitter;
  private cb: HudCallbacks;
  private save: SaveData;
  private currentSector: SectorDef = SECTORS[0];
  private predictedPct = 50;
  private isSimulating = false;
  private titleDismissed = false;

  // DOM elements
  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private startBtn: HTMLButtonElement;
  private sectorBar: HTMLElement;
  private sectorTitle: HTMLElement;
  private sectorTol: HTMLElement;
  private sectorSub: HTMLElement;
  private scoreReadout: HTMLElement;
  private hintBtn: HTMLButtonElement;
  private hintDrawer: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private predValueDisplay: HTMLElement;
  private predSlider: HTMLInputElement;
  private predInput: HTMLInputElement;
  private predMarker: HTMLElement;
  private launchBtn: HTMLButtonElement;

  private ratioHits: HTMLElement;
  private ratioPct: HTMLElement;
  private ratioFill: HTMLElement;
  private ratioStatus: HTMLElement;

  private resultModal: HTMLElement;
  private resultBadge: HTMLElement;
  private resultTitle: HTMLElement;
  private resultStars: HTMLElement;
  private resultSummary: HTMLElement;
  private resultBreakdown: HTMLElement;
  private resultRetryBtn: HTMLButtonElement;
  private resultNextBtn: HTMLButtonElement;

  constructor(bus: EventEmitter, save: SaveData, cb: HudCallbacks) {
    this.bus = bus;
    this.save = save;
    this.cb = cb;

    this.titleOverlay = this.req('title-overlay');
    this.hudRoot = this.req('hud-root');
    this.startBtn = this.req('btn-start') as HTMLButtonElement;
    this.sectorBar = this.req('sector-bar');
    this.sectorTitle = this.req('sector-title');
    this.sectorTol = this.req('sector-tol');
    this.sectorSub = this.req('sector-sub');
    this.scoreReadout = this.req('score-readout');
    this.hintBtn = this.req('btn-hint') as HTMLButtonElement;
    this.hintDrawer = this.req('hint-drawer');
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;

    this.predValueDisplay = this.req('pred-value');
    this.predSlider = this.req('pred-slider') as HTMLInputElement;
    this.predInput = this.req('pred-input') as HTMLInputElement;
    this.predMarker = this.req('ratio-pred-marker');
    this.launchBtn = this.req('btn-launch') as HTMLButtonElement;

    this.ratioHits = this.req('ratio-hits');
    this.ratioPct = this.req('ratio-pct');
    this.ratioFill = this.req('ratio-fill');
    this.ratioStatus = this.req('ratio-status');

    this.resultModal = this.req('result-modal');
    this.resultBadge = this.req('result-badge');
    this.resultTitle = this.req('result-title');
    this.resultStars = this.req('result-stars');
    this.resultSummary = this.req('result-summary');
    this.resultBreakdown = this.req('result-breakdown');
    this.resultRetryBtn = this.req('btn-result-retry') as HTMLButtonElement;
    this.resultNextBtn = this.req('btn-result-next') as HTMLButtonElement;

    this.bindEvents();
    this.renderSectorTabs();
    this.updateScore(save.totalScore);
    this.updateMuteLabel();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }

  private bindEvents(): void {
    const handleStart = () => {
      if (this.titleDismissed) return;
      this.titleDismissed = true;
      gameAudio.unlockAndStartBgm();
      gameAudio.playClick();
      this.titleOverlay.classList.add('hidden');
      this.hudRoot.classList.remove('hidden');
      this.cb.onStartMission();
    };

    this.startBtn.addEventListener('click', handleStart);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) handleStart();
    });

    this.predSlider.addEventListener('input', () => {
      if (this.isSimulating) return;
      const val = parseFloat(this.predSlider.value);
      this.setPrediction(val, false);
    });

    this.predInput.addEventListener('change', () => {
      if (this.isSimulating) return;
      const val = parseFloat(this.predInput.value);
      if (Number.isFinite(val)) {
        this.setPrediction(val, true);
      } else {
        this.predInput.value = this.predictedPct.toFixed(1);
      }
    });

    // Fine-tune +/- buttons
    const fineBtns = document.querySelectorAll<HTMLButtonElement>('[data-delta]');
    fineBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.isSimulating) return;
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        const delta = parseFloat(btn.dataset.delta || '0');
        this.setPrediction(this.predictedPct + delta, true);
      });
    });

    this.launchBtn.addEventListener('click', () => {
      if (this.isSimulating) return;
      gameAudio.unlockAndStartBgm();
      this.hideResult();
      this.cb.onLaunchDrops();
    });

    this.hintBtn.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playClick();
      const open = this.hintDrawer.classList.toggle('open');
      this.hintBtn.setAttribute('aria-expanded', String(open));
      this.hintBtn.classList.toggle('active', open);
    });

    const closeHintBtn = document.getElementById('btn-hint-close');
    closeHintBtn?.addEventListener('click', () => {
      gameAudio.playClick();
      this.hintDrawer.classList.remove('open');
      this.hintBtn.setAttribute('aria-expanded', 'false');
      this.hintBtn.classList.remove('active');
    });

    this.muteBtn.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.toggleMute();
      this.updateMuteLabel();
    });

    this.resultRetryBtn.addEventListener('click', () => {
      gameAudio.playClick();
      this.hideResult();
      this.cb.onRetrySector();
    });

    this.resultNextBtn.addEventListener('click', () => {
      gameAudio.playClick();
      this.hideResult();
      this.cb.onNextSector();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (!this.titleDismissed) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart();
        }
        return;
      }
      if (document.activeElement === this.predInput) {
        if (e.key === 'Enter') {
          this.predInput.blur();
          if (!this.isSimulating) this.cb.onLaunchDrops();
        }
        return;
      }
      if (e.key === 'ArrowLeft' && !this.isSimulating) {
        e.preventDefault();
        this.setPrediction(this.predictedPct - (e.shiftKey ? 5 : 0.5), true);
      } else if (e.key === 'ArrowRight' && !this.isSimulating) {
        e.preventDefault();
        this.setPrediction(this.predictedPct + (e.shiftKey ? 5 : 0.5), true);
      } else if ((e.key === ' ' || e.key === 'Enter') && !this.isSimulating) {
        if (this.resultModal.classList.contains('open')) return;
        e.preventDefault();
        this.cb.onLaunchDrops();
      } else if (e.key === 'h' || e.key === 'H') {
        this.hintBtn.click();
      } else if (e.key === 'm' || e.key === 'M') {
        this.muteBtn.click();
      }
    });

    // Bus listeners
    this.bus.on('sim:live', (u: SimLiveUpdate) => this.onSimLive(u));
    this.bus.on('sim:complete', (res: SimCompletePayload) => this.onSimComplete(res));
  }

  public setReady(): void {
    this.startBtn.disabled = false;
  }

  public updateSave(save: SaveData): void {
    this.save = save;
    this.renderSectorTabs();
    this.updateScore(save.totalScore);
  }

  public setSector(sector: SectorDef): void {
    this.currentSector = sector;
    this.isSimulating = false;
    this.sectorTitle.textContent = `${sector.code}: ${sector.name}`;
    this.sectorTol.textContent = `±${sector.tolerancePct.toFixed(1)}%`;
    this.sectorSub.textContent = sector.subtitle;
    this.setPrediction(sector.defaultGuessPct, true);
    this.resetRatioMeter();
    this.hideResult();
    this.setControlsDisabled(false);
    this.renderSectorTabs();
  }

  public setPrediction(pct: number, notify: boolean): void {
    const clamped = Math.round(Math.max(0, Math.min(100, pct)) * 10) / 10;
    this.predictedPct = clamped;
    this.predValueDisplay.textContent = `${clamped.toFixed(1)}%`;
    this.predSlider.value = String(clamped);
    this.predInput.value = clamped.toFixed(1);
    this.predMarker.style.left = `${clamped}%`;
    if (notify) {
      this.cb.onPredictionChange(clamped);
    } else {
      this.cb.onPredictionChange(clamped);
    }
  }

  public getPrediction(): number {
    return this.predictedPct;
  }

  public setSimulating(active: boolean): void {
    this.isSimulating = active;
    this.setControlsDisabled(active);
    if (active) {
      this.launchBtn.textContent = 'SIMULATING 500 DROPS…';
      this.ratioStatus.textContent = 'TELEMETRY LIVE — TRACKING PARACHUTES';
      this.ratioStatus.className = 'ratio-status live';
    } else {
      this.launchBtn.textContent = 'LAUNCH 500 DROPS';
    }
  }

  private setControlsDisabled(disabled: boolean): void {
    this.predSlider.disabled = disabled;
    this.predInput.disabled = disabled;
    this.launchBtn.disabled = disabled;
    const fineBtns = document.querySelectorAll<HTMLButtonElement>('[data-delta]');
    fineBtns.forEach((b) => {
      b.disabled = disabled;
    });
  }

  private resetRatioMeter(): void {
    this.ratioHits.textContent = '0 / 500';
    this.ratioPct.textContent = '--.-%';
    this.ratioFill.style.width = '0%';
    this.ratioStatus.textContent = 'SET PREDICTION & LAUNCH PROBES';
    this.ratioStatus.className = 'ratio-status';
  }

  private onSimLive(u: SimLiveUpdate): void {
    this.ratioHits.textContent = `${u.hits} / ${u.landed}`;
    this.ratioPct.textContent =
      u.landed > 0 ? `${u.empiricalPct.toFixed(1)}%` : '--.-%';
    this.ratioFill.style.width = `${Math.min(100, u.empiricalPct)}%`;
  }

  private onSimComplete(res: SimCompletePayload): void {
    this.isSimulating = false;
    this.setControlsDisabled(false);
    this.launchBtn.textContent = 'LAUNCH 500 DROPS';

    this.ratioHits.textContent = `${res.hits} / ${res.total}`;
    this.ratioPct.textContent = `${res.empiricalPct.toFixed(1)}%`;
    this.ratioFill.style.width = `${Math.min(100, res.empiricalPct)}%`;

    if (res.success) {
      this.ratioStatus.textContent = `LOCKED ON! EXACT ${res.exactPct.toFixed(1)}%`;
      this.ratioStatus.className = 'ratio-status success';
    } else {
      this.ratioStatus.textContent = `OFF TARGET BY ${res.errorPct.toFixed(1)}% — ADJUST & RETRY`;
      this.ratioStatus.className = 'ratio-status fail';
    }

    // Populate result breakdown card
    this.resultModal.classList.toggle('success', res.success);
    this.resultModal.classList.toggle('fail', !res.success);

    this.resultBadge.textContent = res.success
      ? 'LANDING ODDS LOCKED'
      : 'RECALIBRATION NEEDED';
    this.resultTitle.textContent = res.success
      ? `${this.currentSector.name} Cleared!`
      : 'Prediction Outside Tolerance';

    this.resultStars.textContent = res.success
      ? '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars)
      : '';
    this.resultStars.style.display = res.success ? 'block' : 'none';

    this.resultSummary.innerHTML = `
      <div class="stat-pill">
        <span class="k">YOUR PREDICTION</span>
        <span class="v">${res.predictedPct.toFixed(1)}%</span>
      </div>
      <div class="stat-pill highlight">
        <span class="k">EXACT GEOMETRIC</span>
        <span class="v">${res.exactPct.toFixed(1)}%</span>
      </div>
      <div class="stat-pill">
        <span class="k">500-DROP RATIO</span>
        <span class="v">${res.empiricalPct.toFixed(1)}%</span>
      </div>
    `;

    // Area formula breakdown
    const rowsHtml = this.currentSector.breakdown
      .map((step) => {
        const sign = step.valueKm2 < 0 ? '−' : '';
        const absVal = Math.abs(step.valueKm2).toFixed(2);
        return `
          <div class="bd-row ${step.kind}">
            <span class="bd-label">${step.label}</span>
            <span class="bd-formula">${step.formula}</span>
            <span class="bd-val">${sign}${absVal} km²</span>
          </div>
        `;
      })
      .join('');

    this.resultBreakdown.innerHTML = `
      ${rowsHtml}
      <div class="bd-total">
        <span>Target / Total</span>
        <span>${this.currentSector.targetAreaKm2.toFixed(2)} ÷ ${this.currentSector.totalAreaKm2.toFixed(2)} = <strong>${res.exactPct.toFixed(1)}%</strong></span>
      </div>
    `;

    const hasNext = res.success && this.currentSector.id < SECTORS.length;
    this.resultNextBtn.style.display = hasNext ? 'inline-flex' : 'none';
    this.resultRetryBtn.textContent = res.success ? 'REPLAY SECTOR' : 'ADJUST & RETRY';

    this.resultModal.classList.add('open');
  }

  private hideResult(): void {
    this.resultModal.classList.remove('open');
  }

  private renderSectorTabs(): void {
    this.sectorBar.innerHTML = '';
    for (const s of SECTORS) {
      const unlocked = s.id <= this.save.unlockedSector;
      const prog = this.save.sectors[s.id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sector-pill';
      if (s.id === this.currentSector.id) btn.classList.add('active');
      if (prog?.cleared) btn.classList.add('cleared');
      if (!unlocked) btn.classList.add('locked');
      btn.disabled = !unlocked;
      btn.title = unlocked ? `${s.code}: ${s.name}` : `Clear Sector ${s.id - 1} to unlock`;

      const starTag = prog?.cleared ? ` ★${prog.stars}` : unlocked ? '' : ' 🔒';
      btn.textContent = `S${s.id}${starTag}`;

      btn.addEventListener('click', () => {
        if (!unlocked || this.isSimulating) return;
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        this.cb.onSelectSector(s.id);
      });
      this.sectorBar.appendChild(btn);
    }
  }

  private updateScore(score: number): void {
    this.scoreReadout.textContent = `SCORE ${score.toLocaleString()}`;
  }

  private updateMuteLabel(): void {
    const muted = gameAudio.isMuted();
    this.muteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.muteBtn.classList.toggle('muted', muted);
  }
}
