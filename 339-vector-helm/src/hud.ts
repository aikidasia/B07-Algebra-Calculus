import { TelemetrySnapshot } from './types';
import { angleDeg, fmtNum, fmtVec, mag } from './math';

export interface HudCallbacks {
  onStart: () => void;
  onLaunch: () => void;
  onReset: () => void;
  onStepAxis: (axis: 'x' | 'y', delta: number) => void;
  onToggleMute: () => boolean;
  onNextMission: () => void;
  onReplayMission: () => void;
}

export class HudController {
  private uiLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private resultOverlay: HTMLElement;
  private statusToast: HTMLElement;
  private btnStart: HTMLButtonElement;
  private btnLaunch: HTMLButtonElement;
  private btnReset: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnNext: HTMLButtonElement;
  private btnReplay: HTMLButtonElement;

  private levelBadge: HTMLElement;
  private levelTitle: HTMLElement;
  private levelObjective: HTMLElement;
  private hudScore: HTMLElement;
  private hudHull: HTMLElement;

  private telemetryNav: HTMLElement;
  private telemetryDock: HTMLElement;
  private rowWind: HTMLElement;

  private valH: HTMLElement;
  private metaH: HTMLElement;
  private valC: HTMLElement;
  private metaC: HTMLElement;
  private valW: HTMLElement;
  private metaW: HTMLElement;
  private valR: HTMLElement;
  private metaR: HTMLElement;

  private valD: HTMLElement;
  private valT: HTMLElement;
  private dotBanner: HTMLElement;
  private valDot: HTMLElement;
  private valAngle: HTMLElement;

  private labelAxX: HTMLElement;
  private labelAxY: HTMLElement;
  private numX: HTMLElement;
  private numY: HTMLElement;

  private resultKicker: HTMLElement;
  private resultTitle: HTMLElement;
  private resultDesc: HTMLElement;
  private resultMissionScore: HTMLElement;
  private resultTotalScore: HTMLElement;

  private toastTimer: number | null = null;

  constructor(private cb: HudCallbacks) {
    this.uiLayer = this.el('ui-layer');
    this.titleOverlay = this.el('title-overlay');
    this.resultOverlay = this.el('result-overlay');
    this.statusToast = this.el('status-toast');

    this.btnStart = this.el('btn-start') as HTMLButtonElement;
    this.btnLaunch = this.el('btn-launch') as HTMLButtonElement;
    this.btnReset = this.el('btn-reset') as HTMLButtonElement;
    this.btnMute = this.el('btn-mute') as HTMLButtonElement;
    this.btnNext = this.el('btn-next') as HTMLButtonElement;
    this.btnReplay = this.el('btn-replay') as HTMLButtonElement;

    this.levelBadge = this.el('hud-level-badge');
    this.levelTitle = this.el('hud-level-title');
    this.levelObjective = this.el('hud-level-objective');
    this.hudScore = this.el('hud-score');
    this.hudHull = this.el('hud-hull');

    this.telemetryNav = this.el('telemetry-nav');
    this.telemetryDock = this.el('telemetry-dock');
    this.rowWind = this.el('row-wind');

    this.valH = this.el('val-h');
    this.metaH = this.el('meta-h');
    this.valC = this.el('val-c');
    this.metaC = this.el('meta-c');
    this.valW = this.el('val-w');
    this.metaW = this.el('meta-w');
    this.valR = this.el('val-r');
    this.metaR = this.el('meta-r');

    this.valD = this.el('val-d');
    this.valT = this.el('val-t');
    this.dotBanner = this.el('dot-banner');
    this.valDot = this.el('val-dot');
    this.valAngle = this.el('val-angle');

    this.labelAxX = this.el('label-ax-x');
    this.labelAxY = this.el('label-ax-y');
    this.numX = this.el('num-x');
    this.numY = this.el('num-y');

    this.resultKicker = this.el('result-kicker');
    this.resultTitle = this.el('result-title');
    this.resultDesc = this.el('result-desc');
    this.resultMissionScore = this.el('result-mission-score');
    this.resultTotalScore = this.el('result-total-score');

    this.bindEvents();
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing HUD element #${id}`);
    return node;
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStart());
    this.btnLaunch.addEventListener('click', () => this.cb.onLaunch());
    this.btnReset.addEventListener('click', () => this.cb.onReset());
    this.btnNext.addEventListener('click', () => this.cb.onNextMission());
    this.btnReplay.addEventListener('click', () => this.cb.onReplayMission());

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.el('btn-x-dec').addEventListener('click', () => this.cb.onStepAxis('x', -0.5));
    this.el('btn-x-inc').addEventListener('click', () => this.cb.onStepAxis('x', 0.5));
    this.el('btn-y-dec').addEventListener('click', () => this.cb.onStepAxis('y', -0.5));
    this.el('btn-y-inc').addEventListener('click', () => this.cb.onStepAxis('y', 0.5));
  }

  setReady(): void {
    this.btnStart.disabled = false;
  }

  setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiLayer.classList.add('hidden');
    this.resultOverlay.classList.add('hidden');
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.resultOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
  }

  showMissionResult(opts: {
    kicker: string;
    title: string;
    desc: string;
    missionScore: number;
    totalScore: number;
    hasNext: boolean;
  }): void {
    this.resultKicker.textContent = opts.kicker;
    this.resultTitle.textContent = opts.title;
    this.resultDesc.textContent = opts.desc;
    this.resultMissionScore.textContent = `+${opts.missionScore}`;
    this.resultTotalScore.textContent = `${opts.totalScore}`;
    this.btnNext.textContent = opts.hasNext ? 'Next Mission' : 'Play Again';
    this.resultOverlay.classList.remove('hidden');
  }

  showToast(message: string, durationMs = 2400): void {
    this.statusToast.textContent = message;
    this.statusToast.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.statusToast.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  updateTelemetry(snap: TelemetrySnapshot): void {
    this.levelBadge.textContent = `LVL ${snap.levelIndex + 1} / ${snap.levelCount}`;
    this.levelTitle.textContent = snap.levelTitle;
    this.hudScore.textContent = `${snap.score}`;
    this.hudHull.textContent = `${Math.round(snap.hullPct)}%`;
    this.hudHull.style.color =
      snap.hullPct > 65 ? 'var(--emerald)' : snap.hullPct > 35 ? 'var(--gold)' : 'var(--coral)';

    const isDock = snap.phase === 'docking' || snap.phase === 'dock_anim';
    this.telemetryNav.classList.toggle('hidden', isDock);
    this.telemetryDock.classList.toggle('hidden', !isDock);

    if (isDock && snap.dockWall && snap.thruster) {
      this.levelObjective.textContent =
        'Docking Phase: Drag gold Thruster T so T · D = 0 (strictly 90° into pier)';
      this.valD.textContent = fmtVec(snap.dockWall);
      this.valT.textContent = fmtVec(snap.thruster);
      this.valDot.textContent = `T · D = ${fmtNum(snap.dotProduct)}`;
      this.valAngle.textContent = `θ = ${snap.dockAngleDeg.toFixed(1)}°`;
      this.dotBanner.classList.toggle('perfect', snap.isExactPerpendicular);

      this.labelAxX.textContent = 'tx';
      this.labelAxY.textContent = 'ty';
      this.numX.textContent = fmtNum(snap.thruster.x);
      this.numY.textContent = fmtNum(snap.thruster.y);

      this.btnLaunch.textContent = snap.phase === 'dock_anim' ? 'Docking...' : 'Fire Thrusters';
      this.btnLaunch.classList.add('dock-mode');
      this.btnLaunch.disabled = snap.phase === 'dock_anim';
    } else {
      this.levelObjective.textContent = snap.objective;
      this.valH.textContent = fmtVec(snap.heading);
      this.metaH.textContent = `|H|=${fmtNum(mag(snap.heading))}  ${Math.round(angleDeg(snap.heading))}°`;

      this.valC.textContent = fmtVec(snap.current);
      this.metaC.textContent = `|C|=${fmtNum(mag(snap.current))}  ${Math.round(angleDeg(snap.current))}°`;

      const hasWind = mag(snap.wind) > 0.01;
      this.rowWind.classList.toggle('hidden', !hasWind);
      if (hasWind) {
        this.valW.textContent = fmtVec(snap.wind);
        this.metaW.textContent = `|W|=${fmtNum(mag(snap.wind))}  ${Math.round(angleDeg(snap.wind))}°`;
      }

      this.valR.textContent = fmtVec(snap.resultant);
      this.metaR.textContent = `|R|=${fmtNum(mag(snap.resultant))}  ${Math.round(angleDeg(snap.resultant))}°`;

      this.labelAxX.textContent = 'hx';
      this.labelAxY.textContent = 'hy';
      this.numX.textContent = fmtNum(snap.heading.x);
      this.numY.textContent = fmtNum(snap.heading.y);

      this.btnLaunch.classList.remove('dock-mode');
      if (snap.phase === 'sailing') {
        this.btnLaunch.textContent = 'Sailing...';
        this.btnLaunch.disabled = true;
      } else if (snap.phase === 'failed') {
        this.btnLaunch.textContent = 'Retry';
        this.btnLaunch.disabled = false;
      } else {
        this.btnLaunch.textContent = 'Launch';
        this.btnLaunch.disabled = false;
      }
    }
  }
}
