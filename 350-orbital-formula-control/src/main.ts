import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { GameHandle, GameRuntimeState, MissionConfig, SaveData, StageId, StageStatus } from './types';
import {
  MISSIONS,
  computeCylinderVolume,
  computeLinearCost,
  computeQuadraticHeight,
} from './missions';
import { MissionAudio } from './audio';
import { LaunchpadRenderer } from './launchpad';
import { drawCylinderChart, drawLinearChart, drawQuadraticChart, drawStatsChart } from './charts';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  missionsCleared: 0,
  currentMissionIndex: 0,
};

class OrbitalFormulaGame {
  private readonly audio = new MissionAudio();
  private readonly launchpad: LaunchpadRenderer;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private missionElapsed = 0;
  private mobileFocusedStage: StageId = 0;
  private errorResetTimer: number | null = null;
  private prevGamepadConfirm = false;
  private gamepadNudgeCooldown = 0;

  readonly state: GameRuntimeState = {
    screen: 'title',
    missionIndex: 0,
    missionCode: MISSIONS[0].codeName,
    activeStage: 0,
    stageStatus: ['active', 'locked', 'locked', 'locked'],
    score: 0,
    highScore: 0,
    lives: 3,
    attempts: 0,
    errors: 0,
    drawerOpen: false,
    launchProgress: 0,
    player: {
      x: MISSIONS[0].stage1.startX,
      v0: MISSIONS[0].stage2.startV0,
      r: MISSIONS[0].stage3.startR,
      h: MISSIONS[0].stage3.startH,
      stat: MISSIONS[0].stage4.startVal,
    },
  };

  // DOM References
  private readonly els = {
    titleOverlay: document.getElementById('title-overlay') as HTMLDivElement,
    startBtn: document.getElementById('start-btn') as HTMLButtonElement,
    titleBestLine: document.getElementById('title-best-line') as HTMLDivElement,
    completeOverlay: document.getElementById('complete-overlay') as HTMLDivElement,
    completeHeading: document.getElementById('complete-heading') as HTMLHeadingElement,
    statScore: document.getElementById('stat-score') as HTMLSpanElement,
    statAcc: document.getElementById('stat-acc') as HTMLSpanElement,
    statBest: document.getElementById('stat-best') as HTMLSpanElement,
    nextMissionBtn: document.getElementById('next-mission-btn') as HTMLButtonElement,
    replayMissionBtn: document.getElementById('replay-mission-btn') as HTMLButtonElement,
    consoleDeck: document.getElementById('console-deck') as HTMLElement,
    launchpadFrame: document.getElementById('launchpad-frame') as HTMLDivElement,
    globalStatusDot: document.getElementById('global-status-dot') as HTMLSpanElement,
    missionHeaderName: document.getElementById('mission-header-name') as HTMLSpanElement,
    scorePill: document.getElementById('score-pill') as HTMLDivElement,
    muteBtn: document.getElementById('mute-btn') as HTMLButtonElement,
    formulaToggleBtn: document.getElementById('formula-toggle-btn') as HTMLButtonElement,
    drawerCloseBtn: document.getElementById('drawer-close-btn') as HTMLButtonElement,
    formulaDrawer: document.getElementById('formula-drawer') as HTMLElement,
    padStatusBadge: document.getElementById('pad-status-badge') as HTMLSpanElement,
    padMissionBadge: document.getElementById('pad-mission-badge') as HTMLSpanElement,
    padValMass: document.getElementById('pad-val-mass') as HTMLSpanElement,
    padValVel: document.getElementById('pad-val-vel') as HTMLSpanElement,
    padValVol: document.getElementById('pad-val-vol') as HTMLSpanElement,
    padValQa: document.getElementById('pad-val-qa') as HTMLSpanElement,
    telemetryLog: document.getElementById('telemetry-log') as HTMLDivElement,
    logTag: document.getElementById('log-tag') as HTMLSpanElement,
    logMessage: document.getElementById('log-message') as HTMLSpanElement,
    panels: [0, 1, 2, 3].map((i) => document.getElementById(`panel-${i}`) as HTMLElement),
    statuses: [0, 1, 2, 3].map((i) => document.getElementById(`status-${i}`) as HTMLSpanElement),
    briefs: [0, 1, 2, 3].map((i) => document.getElementById(`brief-${i}`) as HTMLDivElement),
    outputs: [0, 1, 2, 3].map((i) => document.getElementById(`out-${i}`) as HTMLSpanElement),
    verifyBtns: [0, 1, 2, 3].map((i) => document.getElementById(`verify-${i}`) as HTMLButtonElement),
    vizCanvases: [0, 1, 2, 3].map((i) => document.getElementById(`viz-${i}`) as HTMLCanvasElement),
    slider0x: document.getElementById('slider-0-x') as HTMLInputElement,
    val0x: document.getElementById('val-0-x') as HTMLSpanElement,
    slider1v0: document.getElementById('slider-1-v0') as HTMLInputElement,
    val1v0: document.getElementById('val-1-v0') as HTMLSpanElement,
    slider2r: document.getElementById('slider-2-r') as HTMLInputElement,
    val2r: document.getElementById('val-2-r') as HTMLSpanElement,
    slider2h: document.getElementById('slider-2-h') as HTMLInputElement,
    val2h: document.getElementById('val-2-h') as HTMLSpanElement,
    slider3s: document.getElementById('slider-3-s') as HTMLInputElement,
    val3s: document.getElementById('val-3-s') as HTMLSpanElement,
    label3Stat: document.getElementById('label-3-stat') as HTMLSpanElement,
    pin3: document.getElementById('pin-3') as HTMLSpanElement,
  };

  constructor() {
    const canvas = document.getElementById('launchpad-canvas') as HTMLCanvasElement;
    this.launchpad = new LaunchpadRenderer(canvas);
    this.bindEvents();
    this.exposeWindowHandle();
  }

  async boot(): Promise<void> {
    await document.fonts.ready.catch(() => undefined);
    void this.audio.init();
    this.updateMuteButton();

    const loaded = await loadState<SaveData>('orbital_formula_save', DEFAULT_SAVE);
    this.saveData = {
      ...DEFAULT_SAVE,
      ...loaded,
      highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore : 0,
      missionsCleared: Number.isFinite(loaded?.missionsCleared) ? loaded.missionsCleared : 0,
      currentMissionIndex: Number.isFinite(loaded?.currentMissionIndex)
        ? Math.max(0, Math.min(MISSIONS.length - 1, loaded.currentMissionIndex))
        : 0,
    };
    this.state.highScore = this.saveData.highScore;
    this.updateTitleBest();

    registerAutoSave(() => ({ orbital_formula_save: this.saveData }), { intervalMs: 12000 });

    this.loadMission(0);
    this.launchpad.resize();
    this.renderAllCharts();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private getMission(): MissionConfig {
    return MISSIONS[this.state.missionIndex] ?? MISSIONS[0];
  }

  private bindEvents(): void {
    this.els.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startFromTitle();
    });

    this.els.titleOverlay.addEventListener('click', () => {
      if (this.state.screen === 'title') {
        this.startFromTitle();
      }
    });

    this.els.nextMissionBtn.addEventListener('click', () => {
      this.audio.playClick();
      const nextIdx = (this.state.missionIndex + 1) % MISSIONS.length;
      this.els.completeOverlay.classList.remove('visible');
      this.loadMission(nextIdx);
      this.state.screen = 'playing';
    });

    this.els.replayMissionBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.els.completeOverlay.classList.remove('visible');
      this.loadMission(this.state.missionIndex);
      this.state.screen = 'playing';
    });

    this.els.muteBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.els.formulaToggleBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.toggleDrawer();
    });

    this.els.drawerCloseBtn.addEventListener('click', () => {
      this.toggleDrawer(false);
    });

    // Formula card click highlights corresponding stage
    document.querySelectorAll<HTMLElement>('.formula-card').forEach((card) => {
      card.addEventListener('click', () => {
        this.audio.playClick();
        document.querySelectorAll('.formula-card').forEach((c) => c.classList.remove('highlighted'));
        card.classList.add('highlighted');
      });
    });

    // Mobile tabs
    document.querySelectorAll<HTMLButtonElement>('.mobile-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.dataset.tab) as StageId;
        this.audio.playClick();
        this.focusMobileStage(idx);
      });
    });

    // Sliders
    this.els.slider0x.addEventListener('input', () => {
      this.onSliderInput(0, 'x', Number(this.els.slider0x.value));
    });
    this.els.slider1v0.addEventListener('input', () => {
      this.onSliderInput(1, 'v0', Number(this.els.slider1v0.value));
    });
    this.els.slider2r.addEventListener('input', () => {
      this.onSliderInput(2, 'r', Number(this.els.slider2r.value));
    });
    this.els.slider2h.addEventListener('input', () => {
      this.onSliderInput(2, 'h', Number(this.els.slider2h.value));
    });
    this.els.slider3s.addEventListener('input', () => {
      this.onSliderInput(3, 'stat', Number(this.els.slider3s.value));
    });

    // Nudge +/- buttons
    document.querySelectorAll<HTMLButtonElement>('.nudge-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = btn.dataset.nudge;
        if (!raw) return;
        const [target, deltaStr] = raw.split(':');
        const delta = Number(deltaStr);
        if (target === '0-x' && this.state.stageStatus[0] === 'active') {
          this.nudgeSlider(this.els.slider0x, delta, 0, 'x');
        } else if (target === '1-v0' && this.state.stageStatus[1] === 'active') {
          this.nudgeSlider(this.els.slider1v0, delta, 1, 'v0');
        } else if (target === '2-r' && this.state.stageStatus[2] === 'active') {
          this.nudgeSlider(this.els.slider2r, delta, 2, 'r');
        } else if (target === '2-h' && this.state.stageStatus[2] === 'active') {
          this.nudgeSlider(this.els.slider2h, delta, 2, 'h');
        } else if (target === '3-s' && this.state.stageStatus[3] === 'active') {
          this.nudgeSlider(this.els.slider3s, delta, 3, 'stat');
        }
      });
    });

    // Verify buttons
    this.els.verifyBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.verifyStage(idx as StageId);
      });
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (this.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startFromTitle();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        this.toggleDrawer();
      } else if (e.key === 'Escape' && this.state.drawerOpen) {
        this.toggleDrawer(false);
      } else if (this.state.screen === 'playing' && e.key === 'Enter') {
        this.verifyStage(this.state.activeStage);
      }
    });

    window.addEventListener('resize', () => {
      this.launchpad.resize();
      this.renderAllCharts();
    });
  }

  private startFromTitle(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    document.body.classList.remove('on-title');
    this.els.titleOverlay.classList.add('hidden');
    this.state.screen = 'playing';
    this.launchpad.resize();
    this.renderAllCharts();
  }

  private updateMuteButton(): void {
    this.els.muteBtn.textContent = this.audio.isMuted() ? 'AUDIO OFF' : 'AUDIO ON';
  }

  private updateTitleBest(): void {
    this.els.titleBestLine.textContent =
      `MISSIONS CLEARED: ${this.saveData.missionsCleared}  |  HIGH SCORE: ${this.saveData.highScore}`;
  }

  private nudgeSlider(
    input: HTMLInputElement,
    delta: number,
    stage: StageId,
    key: 'x' | 'v0' | 'r' | 'h' | 'stat'
  ): void {
    const min = Number(input.min);
    const max = Number(input.max);
    const next = Math.max(min, Math.min(max, Number(input.value) + delta));
    input.value = String(next);
    this.onSliderInput(stage, key, next);
  }

  setSliderValue(stage: StageId, key: 'x' | 'v0' | 'r' | 'h' | 'stat', value: number): void {
    if (key === 'x') this.els.slider0x.value = String(value);
    if (key === 'v0') this.els.slider1v0.value = String(value);
    if (key === 'r') this.els.slider2r.value = String(value);
    if (key === 'h') this.els.slider2h.value = String(value);
    if (key === 'stat') this.els.slider3s.value = String(value);
    this.onSliderInput(stage, key, value, true);
  }

  private onSliderInput(
    stage: StageId,
    key: 'x' | 'v0' | 'r' | 'h' | 'stat',
    val: number,
    silent = false
  ): void {
    if (!silent) {
      this.audio.unlockAndStartBgm();
      this.audio.playTick();
    }
    this.state.player[key] = val;
    this.refreshPanelReadouts();
    this.renderStageChart(stage);
  }

  toggleDrawer(force?: boolean): void {
    const next = typeof force === 'boolean' ? force : !this.state.drawerOpen;
    this.state.drawerOpen = next;
    this.els.formulaDrawer.classList.toggle('open', next);
    this.els.formulaToggleBtn.classList.toggle('open', next);
    this.audio.playDrawer();

    // Highlight active stage formula automatically
    document.querySelectorAll<HTMLElement>('.formula-card').forEach((card) => {
      card.classList.toggle('highlighted', Number(card.dataset.formulaStage) === this.state.activeStage);
    });
  }

  private focusMobileStage(stage: StageId): void {
    this.mobileFocusedStage = stage;
    this.els.panels.forEach((p, i) => {
      p.classList.toggle('mobile-focused', i === stage);
    });
    document.querySelectorAll<HTMLButtonElement>('.mobile-tab').forEach((tab, i) => {
      tab.classList.toggle('active', i === stage);
    });
    requestAnimationFrame(() => this.renderStageChart(stage));
  }

  private setLog(tag: string, message: string, tone: 'sys' | 'ok' | 'error' = 'sys'): void {
    this.els.logTag.textContent = tag;
    this.els.logMessage.textContent = message;
    this.els.telemetryLog.classList.remove('ok', 'error');
    if (tone === 'ok') this.els.telemetryLog.classList.add('ok');
    if (tone === 'error') this.els.telemetryLog.classList.add('error');
  }

  loadMission(index: number): void {
    const m = MISSIONS[index % MISSIONS.length];
    this.state.missionIndex = m.index;
    this.state.missionCode = m.codeName;
    this.state.activeStage = 0;
    this.state.stageStatus = ['active', 'locked', 'locked', 'locked'];
    this.state.score = 0;
    this.state.attempts = 0;
    this.state.errors = 0;
    this.state.launchProgress = 0;
    this.missionElapsed = 0;

    this.state.player = {
      x: m.stage1.startX,
      v0: m.stage2.startV0,
      r: m.stage3.startR,
      h: m.stage3.startH,
      stat: m.stage4.startVal,
    };

    // Configure sliders
    this.els.slider0x.min = String(m.stage1.minX);
    this.els.slider0x.max = String(m.stage1.maxX);
    this.els.slider0x.value = String(m.stage1.startX);

    this.els.slider1v0.min = String(m.stage2.minV0);
    this.els.slider1v0.max = String(m.stage2.maxV0);
    this.els.slider1v0.step = String(m.stage2.stepV0);
    this.els.slider1v0.value = String(m.stage2.startV0);

    this.els.slider2r.min = String(m.stage3.minR);
    this.els.slider2r.max = String(m.stage3.maxR);
    this.els.slider2r.value = String(m.stage3.startR);

    this.els.slider2h.min = String(m.stage3.minH);
    this.els.slider2h.max = String(m.stage3.maxH);
    this.els.slider2h.value = String(m.stage3.startH);

    this.els.slider3s.min = String(m.stage4.minVal);
    this.els.slider3s.max = String(m.stage4.maxVal);
    this.els.slider3s.value = String(m.stage4.startVal);

    const metricCap = m.stage4.metric.toUpperCase();
    this.els.label3Stat.textContent = `Target ${metricCap} (${m.stage4.unit})`;
    this.els.pin3.textContent =
      m.stage4.metric === 'mean'
        ? 'Mean = Σx / n'
        : m.stage4.metric === 'median'
          ? 'Median = Middle (Sorted)'
          : 'Range = Max - Min';

    // Reset deck aesthetics
    this.els.consoleDeck.classList.remove('all-green');
    this.els.launchpadFrame.classList.remove('ready-green');
    this.els.globalStatusDot.classList.remove('green');
    this.els.padStatusBadge.classList.remove('green');
    this.els.padStatusBadge.textContent = 'PAD-04 // PRE-FLIGHT';
    this.els.padMissionBadge.textContent = `M${m.index + 1} / ${MISSIONS.length}`;
    this.els.missionHeaderName.textContent = `MISSION 0${m.index + 1}: ${m.codeName}`;

    this.launchpad.resetForMission();
    this.launchpad.setStageStatus(this.state.stageStatus);

    this.refreshPanelBriefs();
    this.refreshStageLocks();
    this.refreshPanelReadouts();
    this.focusMobileStage(0);
    this.setLog('SYS', `Mission ${m.codeName} ready. Solve Stage 1 using y = mx + b.`, 'sys');
    this.renderAllCharts();
  }

  private refreshPanelBriefs(): void {
    const m = this.getMission();
    const s1Done = this.state.stageStatus[0] === 'verified';
    const s2Done = this.state.stageStatus[1] === 'verified';
    const s3Done = this.state.stageStatus[2] === 'verified';

    this.els.briefs[0].innerHTML =
      `Budget <strong>$${m.stage1.budgetCap.toLocaleString()}</strong> | Pad fee b = <strong>$${m.stage1.fixedFee.toLocaleString()}</strong> | Rate m = <strong>$${m.stage1.ratePerKg}/kg</strong>. Solve for mass <strong>x</strong>.`;

    this.els.briefs[1].innerHTML = s1Done
      ? `<span class="chain-tag">FROM S1: ${m.stage1.targetMass}kg</span>Reach <strong>h(${m.stage2.checkTime}) = ${m.stage2.targetHeight} ft</strong> from pad <strong>h₀ = ${m.stage2.padHeight} ft</strong>. Solve for <strong>v₀</strong>.`
      : `Awaiting verified payload mass from Stage 1 to compute required burn velocity <strong>v₀</strong>.`;

    this.els.briefs[2].innerHTML = s2Done
      ? `<span class="chain-tag">FROM S2: ${m.stage2.targetV0} ft/s</span>Target cylinder volume <strong>V = ${m.stage3.targetVolume} ft³</strong>. Adjust <strong>r</strong> and <strong>h</strong>.`
      : `Awaiting verified launch velocity from Stage 2 to size cylindrical fuel tank volume <strong>V</strong>.`;

    this.els.briefs[3].innerHTML = s3Done
      ? `<span class="chain-tag">FROM S3: ${m.stage3.targetVolume} ft³</span>Readings (${m.stage4.unit}): <strong>[${m.stage4.readings.join(', ')}]</strong>. Verify the <strong>${m.stage4.metric.toUpperCase()}</strong>.`
      : `Awaiting fuel load from Stage 3 to run statistical sensor QA before liftoff.`;
  }

  private refreshStageLocks(): void {
    const statuses = this.state.stageStatus;

    statuses.forEach((st, idx) => {
      const panel = this.els.panels[idx];
      panel.classList.remove('locked', 'active', 'verified');
      panel.classList.add(st);

      const chip = this.els.statuses[idx];
      chip.textContent = st === 'verified' ? 'VERIFIED' : st === 'active' ? 'ACTIVE' : 'LOCKED';

      const btn = this.els.verifyBtns[idx];
      btn.disabled = st !== 'active';
      if (st === 'verified') {
        btn.textContent = 'LOCKED ✓';
      } else {
        btn.textContent = idx === 3 ? 'CLEAR FOR LIFTOFF' : `VERIFY STAGE ${idx + 1}`;
      }
    });

    // Slider & nudge enablement
    const setInputsEnabled = (stageIdx: StageId, enabled: boolean) => {
      const panel = this.els.panels[stageIdx];
      panel.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach((el) => {
        el.disabled = !enabled;
      });
      panel.querySelectorAll<HTMLButtonElement>('.nudge-btn').forEach((el) => {
        el.disabled = !enabled;
      });
    };

    ([0, 1, 2, 3] as StageId[]).forEach((id) => {
      setInputsEnabled(id, statuses[id] === 'active');
    });

    // Top LEDs & mobile tabs
    document.querySelectorAll<HTMLElement>('.stage-led').forEach((led) => {
      const i = Number(led.dataset.stage) as StageId;
      led.classList.remove('active', 'verified');
      if (statuses[i] === 'active') led.classList.add('active');
      if (statuses[i] === 'verified') led.classList.add('verified');
    });

    document.querySelectorAll<HTMLButtonElement>('.mobile-tab').forEach((tab) => {
      const i = Number(tab.dataset.tab) as StageId;
      tab.classList.toggle('verified', statuses[i] === 'verified');
    });

    this.els.scorePill.textContent = `PTS ${this.state.score}`;
  }

  private refreshPanelReadouts(): void {
    const m = this.getMission();
    const p = this.state.player;

    // Stage 1
    const cost = computeLinearCost(m.stage1.ratePerKg, p.x, m.stage1.fixedFee);
    this.els.val0x.textContent = `${p.x} kg`;
    this.els.outputs[0].innerHTML = `Cost y: <b>$${cost.toLocaleString()}</b>`;

    // Stage 2
    const alt = computeQuadraticHeight(m.stage2.checkTime, p.v0, m.stage2.padHeight);
    this.els.val1v0.textContent = `${p.v0} ft/s`;
    this.els.outputs[1].innerHTML =
      this.state.stageStatus[1] === 'locked'
        ? `Height h(t): <b>-- ft</b>`
        : `h(${m.stage2.checkTime}): <b>${alt} ft</b>`;

    // Stage 3
    const vol = computeCylinderVolume(p.r, p.h);
    this.els.val2r.textContent = `${p.r} ft`;
    this.els.val2h.textContent = `${p.h} ft`;
    this.els.outputs[2].innerHTML =
      this.state.stageStatus[2] === 'locked'
        ? `Tank Vol V: <b>-- ft³</b>`
        : `Tank Vol V: <b>${vol.toFixed(2)} ft³</b>`;

    // Stage 4
    this.els.val3s.textContent = `${p.stat} ${m.stage4.unit}`;
    this.els.outputs[3].innerHTML =
      this.state.stageStatus[3] === 'locked'
        ? `QA Status: <b>PENDING</b>`
        : this.state.stageStatus[3] === 'verified'
          ? `QA Status: <b>CLEARED</b>`
          : `Dialed ${m.stage4.metric.toUpperCase()}: <b>${p.stat}</b>`;

    // Pad HUD readouts
    this.els.padValMass.textContent =
      this.state.stageStatus[0] === 'verified' ? `${m.stage1.targetMass} kg` : '-- kg';
    this.els.padValVel.textContent =
      this.state.stageStatus[1] === 'verified' ? `${m.stage2.targetV0} ft/s` : '-- ft/s';
    this.els.padValVol.textContent =
      this.state.stageStatus[2] === 'verified' ? `${m.stage3.targetVolume} ft³` : '-- ft³';
    this.els.padValQa.textContent =
      this.state.stageStatus[3] === 'verified' ? 'GO!' : 'WAIT';
  }

  verifyStage(stage: StageId): boolean {
    if (this.state.screen !== 'playing') return false;
    if (this.state.stageStatus[stage] !== 'active') return false;

    const m = this.getMission();
    const p = this.state.player;
    this.state.attempts += 1;

    let ok = false;
    let errorHint = '';

    if (stage === 0) {
      ok = Math.abs(p.x - m.stage1.targetMass) < 0.01;
      if (!ok) {
        const curCost = computeLinearCost(m.stage1.ratePerKg, p.x, m.stage1.fixedFee);
        errorHint = `Cost $${curCost.toLocaleString()} ≠ $${m.stage1.budgetCap.toLocaleString()}. Formula reset — try x = (y - b) / m.`;
      }
    } else if (stage === 1) {
      ok = Math.abs(p.v0 - m.stage2.targetV0) < 0.01;
      if (!ok) {
        const curH = computeQuadraticHeight(m.stage2.checkTime, p.v0, m.stage2.padHeight);
        errorHint = `h(${m.stage2.checkTime}) = ${curH} ft ≠ ${m.stage2.targetHeight} ft. Formula reset — check v₀ = (h(t) + 16t² - h₀) / t.`;
      }
    } else if (stage === 2) {
      const vol = computeCylinderVolume(p.r, p.h);
      const diffPct = Math.abs(vol - m.stage3.targetVolume) / m.stage3.targetVolume;
      ok = diffPct <= m.stage3.tolerancePct;
      if (!ok) {
        errorHint = `Volume ${vol.toFixed(2)} ft³ ≠ ${m.stage3.targetVolume} ft³. Formula reset — match V = 3.14 × r² × h.`;
      }
    } else if (stage === 3) {
      ok = Math.abs(p.stat - m.stage4.targetValue) < 0.01;
      if (!ok) {
        errorHint = `Sensor ${m.stage4.metric.toUpperCase()} mismatch (${p.stat} ${m.stage4.unit}). Formula reset — re-check readings [${m.stage4.readings.join(', ')}].`;
      }
    }

    if (ok) {
      this.state.stageStatus[stage] = 'verified';
      this.state.score += 250;
      if (this.state.errors === 0) this.state.score += 50; // precision bonus

      if (stage < 3) {
        const nextStage = (stage + 1) as StageId;
        this.state.activeStage = nextStage;
        this.state.stageStatus[nextStage] = 'active';
        this.audio.playLock();
        this.setLog('LOCK', `Stage ${stage + 1} verified! Chained parameters transferred to Stage ${nextStage + 1}.`, 'ok');
        this.focusMobileStage(nextStage);
      } else {
        this.triggerLaunchSequence();
      }

      this.launchpad.setStageStatus(this.state.stageStatus);
      this.refreshPanelBriefs();
      this.refreshStageLocks();
      this.refreshPanelReadouts();
      this.renderAllCharts();
      return true;
    }

    // Failure -> Instant Formula Reset with shake & clear diagnostic feedback
    this.state.errors += 1;
    this.audio.playError();
    this.setLog('ERR', errorHint, 'error');

    const panel = this.els.panels[stage];
    panel.classList.remove('error-shake');
    void panel.offsetWidth;
    panel.classList.add('error-shake');

    if (this.errorResetTimer !== null) {
      window.clearTimeout(this.errorResetTimer);
    }
    this.errorResetTimer = window.setTimeout(() => {
      panel.classList.remove('error-shake');
      this.resetStageSliders(stage);
      this.errorResetTimer = null;
    }, 520);

    return false;
  }

  private resetStageSliders(stage: StageId): void {
    const m = this.getMission();
    if (stage === 0) {
      this.setSliderValue(0, 'x', m.stage1.startX);
    } else if (stage === 1) {
      this.setSliderValue(1, 'v0', m.stage2.startV0);
    } else if (stage === 2) {
      this.setSliderValue(2, 'r', m.stage3.startR);
      this.setSliderValue(2, 'h', m.stage3.startH);
    } else if (stage === 3) {
      this.setSliderValue(3, 'stat', m.stage4.startVal);
    }
  }

  private triggerLaunchSequence(): void {
    this.state.screen = 'launching';
    this.toggleDrawer(false);
    this.els.consoleDeck.classList.add('all-green');
    this.els.launchpadFrame.classList.add('ready-green');
    this.els.globalStatusDot.classList.add('green');
    this.els.padStatusBadge.classList.add('green');
    this.els.padStatusBadge.textContent = 'PAD-04 // ALL GREEN — LIFTOFF!';

    this.audio.playVictory();
    window.setTimeout(() => this.audio.playLiftoff(), 380);
    this.setLog('GO!', 'ALL TELEMETRY GREEN! Main engine ignition — launching micro-satellite into orbit!', 'ok');

    // Update persistent records
    const accuracy = Math.max(
      25,
      Math.round((4 / Math.max(4, this.state.attempts)) * 100)
    );
    this.state.score += Math.round(accuracy * 2);
    this.saveData.missionsCleared += 1;
    if (this.state.score > this.saveData.highScore) {
      this.saveData.highScore = this.state.score;
    }
    this.state.highScore = this.saveData.highScore;
    void saveState('orbital_formula_save', this.saveData);
    this.updateTitleBest();

    this.launchpad.startLaunch(() => {
      this.state.screen = 'gameover';
      this.els.completeHeading.textContent = `${this.getMission().codeName} IN ORBIT!`;
      this.els.statScore.textContent = String(this.state.score);
      this.els.statAcc.textContent = `${accuracy}%`;
      this.els.statBest.textContent = String(this.state.highScore);
      this.els.completeOverlay.classList.add('visible');
    });
  }

  private renderStageChart(stage: StageId): void {
    const m = this.getMission();
    const p = this.state.player;
    const verified = this.state.stageStatus[stage] === 'verified';
    if (stage === 0) drawLinearChart(this.els.vizCanvases[0], m, p.x, verified);
    if (stage === 1) drawQuadraticChart(this.els.vizCanvases[1], m, p.v0, verified);
    if (stage === 2) drawCylinderChart(this.els.vizCanvases[2], m, p.r, p.h, verified);
    if (stage === 3) drawStatsChart(this.els.vizCanvases[3], m, p.stat, verified);
  }

  private renderAllCharts(): void {
    ([0, 1, 2, 3] as StageId[]).forEach((s) => this.renderStageChart(s));
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    const confirm = Boolean(pad.buttons[0]?.pressed);
    if (confirm && !this.prevGamepadConfirm) {
      if (this.state.screen === 'title') {
        this.startFromTitle();
      } else if (this.state.screen === 'playing') {
        this.verifyStage(this.state.activeStage);
      }
    }
    this.prevGamepadConfirm = confirm;

    if (this.state.screen !== 'playing') return;
    this.gamepadNudgeCooldown = Math.max(0, this.gamepadNudgeCooldown - dt);
    if (this.gamepadNudgeCooldown > 0) return;

    const axisX = pad.axes[0] ?? 0;
    const left = axisX < -0.45 || Boolean(pad.buttons[14]?.pressed);
    const right = axisX > 0.45 || Boolean(pad.buttons[15]?.pressed);
    if (!left && !right) return;

    const dir = right ? 1 : -1;
    const st = this.state.activeStage;
    if (st === 0) this.nudgeSlider(this.els.slider0x, dir, 0, 'x');
    else if (st === 1) this.nudgeSlider(this.els.slider1v0, dir * 5, 1, 'v0');
    else if (st === 2) this.nudgeSlider(this.els.slider2h, dir, 2, 'h');
    else if (st === 3) this.nudgeSlider(this.els.slider3s, dir, 3, 'stat');
    this.gamepadNudgeCooldown = 0.14;
  }

  step(dt: number): void {
    if (this.paused) return;
    if (this.state.screen === 'playing') {
      this.missionElapsed += dt;
    }
    this.pollGamepad(dt);
    this.launchpad.step(dt);
    this.state.launchProgress = this.launchpad.getLaunchProgress();
    this.launchpad.render();
  }

  private readonly loop = (timestamp: number): void => {
    const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;
    this.step(dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private exposeWindowHandle(): void {
    const handle: GameHandle = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      toggleDrawer: (force?: boolean) => this.toggleDrawer(force),
      verifyStage: (stage: StageId) => this.verifyStage(stage),
      setSliderValue: (stage, key, value) => this.setSliderValue(stage, key, value),
    };
    window.game = handle;
  }
}

const game = new OrbitalFormulaGame();
void game.boot();
