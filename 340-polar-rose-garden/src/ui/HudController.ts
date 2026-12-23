import { GARDEN_LEVELS } from '../levels';
import { formatEquation, getPolarInsight } from '../math/polar';
import type { GardenLevel, PolarEquation, SaveData } from '../types';
import type { SceneTelemetry } from '../scenes/GardenScene';
import type { GardenAudio } from '../audio';

export interface HudActions {
  onStartGame: () => void;
  onEquationChange: (partial: Partial<PolarEquation>) => void;
  onIrrigate: () => void;
  onReset: () => void;
  onCalibrateCorrect: () => void;
  onSelectLevel: (index: number) => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onToggleMute: () => boolean;
}

export class HudController {
  private actions: HudActions;
  private audio: GardenAudio;

  // Overlays
  private titleOverlay = document.getElementById('title-overlay')!;
  private completeOverlay = document.getElementById('complete-overlay')!;
  private selectOverlay = document.getElementById('select-overlay')!;
  private topHud = document.getElementById('top-hud')!;
  private playLayout = document.getElementById('play-layout')!;

  // Top HUD elements
  private hudLevelNum = document.getElementById('hud-level-num')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudBloom = document.getElementById('hud-bloom')!;
  private hudEff = document.getElementById('hud-eff')!;
  private hudTime = document.getElementById('hud-time')!;
  private hudWindCard = document.getElementById('hud-wind-card')!;
  private hudWindArrow = document.getElementById('hud-wind-arrow')!;
  private hudWindLabel = document.getElementById('hud-wind-label')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGardens = document.getElementById('btn-gardens') as HTMLButtonElement;

  // Console controls
  private eqDisplay = document.getElementById('eq-display')!;
  private insightPill = document.getElementById('insight-pill')!;
  private calCard = document.getElementById('calibration-card')!;
  private calStatus = document.getElementById('cal-status')!;
  private calPrompt = document.getElementById('cal-prompt')!;
  private calOptions = document.getElementById('cal-options')!;

  private btnTypeRose = document.getElementById('btn-type-rose') as HTMLButtonElement;
  private btnTypeLimacon = document.getElementById('btn-type-limacon') as HTMLButtonElement;
  private curveTypeHint = document.getElementById('curve-type-hint')!;
  private btnTrigCos = document.getElementById('btn-trig-cos') as HTMLButtonElement;
  private btnTrigSin = document.getElementById('btn-trig-sin') as HTMLButtonElement;
  private trigHint = document.getElementById('trig-hint')!;

  private labelA = document.getElementById('label-a')!;
  private valA = document.getElementById('val-a')!;
  private sliderA = document.getElementById('slider-a') as HTMLInputElement;
  private rowN = document.getElementById('row-n')!;
  private valN = document.getElementById('val-n')!;
  private sliderN = document.getElementById('slider-n') as HTMLInputElement;
  private rowB = document.getElementById('row-b')!;
  private valB = document.getElementById('val-b')!;
  private sliderB = document.getElementById('slider-b') as HTMLInputElement;

  private btnIrrigate = document.getElementById('btn-irrigate') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;

  // Complete modal
  private completeTitle = document.getElementById('complete-title')!;
  private resBloom = document.getElementById('res-bloom')!;
  private resEff = document.getElementById('res-eff')!;
  private resTime = document.getElementById('res-time')!;
  private resDiscovery = document.getElementById('res-discovery')!;
  private starEls = [
    document.getElementById('star-1')!,
    document.getElementById('star-2')!,
    document.getElementById('star-3')!,
  ];
  private btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
  private levelsGrid = document.getElementById('levels-grid')!;

  private currentLevel: GardenLevel = GARDEN_LEVELS[0];
  private currentEq: PolarEquation = structuredClone(GARDEN_LEVELS[0].initialEquation);

  constructor(actions: HudActions, audio: GardenAudio) {
    this.actions = actions;
    this.audio = audio;
    this.bindEvents();
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start-game') as HTMLButtonElement;
    startBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.actions.onStartGame();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.actions.onToggleMute();
      this.updateMuteButton(muted);
    });

    this.btnGardens.addEventListener('click', () => {
      this.audio.playClick();
      this.selectOverlay.classList.remove('hidden');
    });

    document.getElementById('btn-close-select')!.addEventListener('click', () => {
      this.audio.playClick();
      this.selectOverlay.classList.add('hidden');
    });

    // Curve type toggles
    this.btnTypeRose.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ family: 'rose' });
    });
    this.btnTypeLimacon.addEventListener('click', () => {
      if (this.btnTypeLimacon.disabled) return;
      this.audio.playClick();
      this.actions.onEquationChange({ family: 'limacon' });
    });

    // Trig toggles
    this.btnTrigCos.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ trig: 'cos' });
    });
    this.btnTrigSin.addEventListener('click', () => {
      if (this.btnTrigSin.disabled) return;
      this.audio.playClick();
      this.actions.onEquationChange({ trig: 'sin' });
    });

    // Sliders & steppers
    this.sliderA.addEventListener('input', () => {
      this.actions.onEquationChange({ a: parseFloat(this.sliderA.value) });
    });
    document.getElementById('dec-a')!.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ a: +(this.currentEq.a - 0.2).toFixed(1) });
    });
    document.getElementById('inc-a')!.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ a: +(this.currentEq.a + 0.2).toFixed(1) });
    });

    this.sliderN.addEventListener('input', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ n: parseInt(this.sliderN.value, 10) });
    });
    document.getElementById('dec-n')!.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ n: this.currentEq.n - 1 });
    });
    document.getElementById('inc-n')!.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ n: this.currentEq.n + 1 });
    });

    this.sliderB.addEventListener('input', () => {
      this.actions.onEquationChange({ b: parseFloat(this.sliderB.value) });
    });
    document.getElementById('dec-b')!.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ b: +(this.currentEq.b - 0.2).toFixed(1) });
    });
    document.getElementById('inc-b')!.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onEquationChange({ b: +(this.currentEq.b + 0.2).toFixed(1) });
    });

    this.btnIrrigate.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.actions.onIrrigate();
    });

    this.btnReset.addEventListener('click', () => {
      this.audio.playClick();
      this.actions.onReset();
    });

    document.getElementById('btn-replay')!.addEventListener('click', () => {
      this.audio.playClick();
      this.completeOverlay.classList.add('hidden');
      this.actions.onReplayLevel();
    });

    this.btnNextLevel.addEventListener('click', () => {
      this.audio.playClick();
      this.completeOverlay.classList.add('hidden');
      this.actions.onNextLevel();
    });
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.topHud.classList.add('hidden');
    this.playLayout.classList.add('hidden');
    this.completeOverlay.classList.add('hidden');
    this.selectOverlay.classList.add('hidden');
  }

  public showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.completeOverlay.classList.add('hidden');
    this.selectOverlay.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.playLayout.classList.remove('hidden');
  }

  public updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  public syncLevel(level: GardenLevel, eq: PolarEquation, save: SaveData): void {
    this.currentLevel = level;
    this.hudLevelNum.textContent = `GARDEN ${level.id} / ${GARDEN_LEVELS.length}`;
    this.hudLevelName.textContent = level.name;

    this.btnTypeLimacon.disabled = !level.allowLimacon;
    this.btnTrigSin.disabled = !level.allowTrigSwitch;

    // Render Calibration Challenge if present on this level
    if (level.calibration) {
      const cal = level.calibration;
      this.calCard.classList.remove('hidden', 'calibrated');
      this.calStatus.textContent = '+6% EFFICIENCY';
      this.calPrompt.innerHTML = `Convert beacon <code>(${cal.x}, ${cal.y})</code> to Polar <code>(r, θ)</code>:`;
      this.calOptions.innerHTML = '';

      cal.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-opt-btn';
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          if (opt.isCorrect) {
            btn.classList.add('correct');
            this.calCard.classList.add('calibrated');
            this.calStatus.textContent = '✓ LOCKED';
            this.calPrompt.textContent = cal.hint;
            this.calOptions.querySelectorAll('button').forEach((b) => {
              (b as HTMLButtonElement).disabled = true;
            });
            this.actions.onCalibrateCorrect();
          } else {
            this.audio.playStoneSplash();
            btn.classList.add('wrong');
            setTimeout(() => btn.classList.remove('wrong'), 450);
          }
        });
        this.calOptions.appendChild(btn);
      });
    } else {
      this.calCard.classList.add('hidden');
    }

    this.syncEquation(eq);
    this.renderLevelSelect(save, level.id - 1);
  }

  public syncEquation(eq: PolarEquation): void {
    this.currentEq = { ...eq };
    this.eqDisplay.textContent = formatEquation(eq);
    this.insightPill.textContent = getPolarInsight(eq);

    const isRose = eq.family === 'rose';
    this.btnTypeRose.classList.toggle('active', isRose);
    this.btnTypeLimacon.classList.toggle('active', !isRose);
    this.curveTypeHint.textContent = isRose ? 'Polar Rose' : 'Cardioid / Limacon';

    this.btnTrigCos.classList.toggle('active', eq.trig === 'cos');
    this.btnTrigSin.classList.toggle('active', eq.trig === 'sin');
    this.trigHint.textContent = eq.trig === 'cos' ? 'Aligned to 0° (x-axis)' : 'Rotated to 90° (y-axis)';

    this.labelA.textContent = isRose ? 'Petal Length (a)' : 'Base Radius (a)';
    this.valA.textContent = eq.a.toFixed(1);
    this.sliderA.value = eq.a.toFixed(1);

    this.rowN.classList.toggle('hidden', !isRose);
    this.rowB.classList.toggle('hidden', isRose);

    this.valN.textContent = String(eq.n);
    this.sliderN.value = String(eq.n);
    this.valB.textContent = eq.b.toFixed(1);
    this.sliderB.value = eq.b.toFixed(1);
  }

  public syncTelemetry(t: SceneTelemetry): void {
    this.hudBloom.textContent = `${t.bloomPercent}%`;
    this.hudBloom.className = `stat-value ${t.bloomPercent >= 85 ? 'good' : ''}`;

    this.hudEff.textContent = `${t.efficiencyPercent}%`;
    this.hudEff.className = `stat-value ${
      t.efficiencyPercent >= 85 ? 'good' : t.efficiencyPercent >= 65 ? 'warn' : 'bad'
    }`;

    const mins = Math.floor(t.elapsedSec / 60);
    const secs = Math.floor(t.elapsedSec % 60);
    this.hudTime.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

    // Wind compass & gust badge
    if (t.windStrength <= 0.01) {
      this.hudWindLabel.textContent = 'CALM';
      this.hudWindCard.classList.remove('gusting');
      this.hudWindArrow.style.transform = 'rotate(0deg)';
    } else {
      this.hudWindLabel.textContent = t.windGusting ? 'GUSTING!' : 'BREEZE';
      this.hudWindCard.classList.toggle('gusting', t.windGusting);
      // CSS rotate is clockwise, math angle is counter-clockwise
      this.hudWindArrow.style.transform = `rotate(${-Math.round(t.windAngleDeg)}deg)`;
    }

    this.btnIrrigate.textContent = t.spraying ? '■ Stop Spray' : '▶ Irrigate';
    this.btnIrrigate.classList.toggle('spraying', t.spraying);
  }

  public showLevelComplete(t: SceneTelemetry, level: GardenLevel, save: SaveData): void {
    this.completeTitle.textContent = level.name;
    this.resBloom.textContent = `${t.bloomPercent}%`;
    this.resEff.textContent = `${t.efficiencyPercent}%`;
    const mins = Math.floor(t.elapsedSec / 60);
    const secs = Math.floor(t.elapsedSec % 60);
    this.resTime.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    this.resDiscovery.innerHTML = `<strong>Polar Insight:</strong> ${level.discoveryNote}`;

    const isLast = level.id >= GARDEN_LEVELS.length;
    this.btnNextLevel.textContent = isLast ? 'Replay Conservatory ↺' : 'Next Garden →';

    this.starEls.forEach((el, idx) => {
      el.classList.remove('earned');
      if (idx < t.starsEarned) {
        setTimeout(() => {
          el.classList.add('earned');
          this.audio.playStar(idx);
        }, 180 + idx * 220);
      }
    });

    this.renderLevelSelect(save, level.id - 1);
    this.completeOverlay.classList.remove('hidden');
  }

  public renderLevelSelect(save: SaveData, activeIndex: number): void {
    this.levelsGrid.innerHTML = '';
    GARDEN_LEVELS.forEach((lvl, idx) => {
      const prog = save.levels[lvl.id];
      const stars = prog?.stars ?? 0;
      const starText = '★'.repeat(stars) + '☆'.repeat(3 - stars);

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `level-tile${idx === activeIndex ? ' active' : ''}`;
      tile.innerHTML = `
        <div class="level-tile-top">
          <span>GARDEN ${lvl.id}</span>
          <span class="level-tile-stars">${starText}</span>
        </div>
        <div class="level-tile-name">${lvl.name}</div>
        <div class="level-tile-eq">${lvl.subtitle}</div>
      `;
      tile.addEventListener('click', () => {
        this.audio.playClick();
        this.selectOverlay.classList.add('hidden');
        this.actions.onSelectLevel(idx);
      });
      this.levelsGrid.appendChild(tile);
    });
  }
}
