import { checkDimensions, det, fmtNum, isSingular, PRESETS } from './math';
import type { GameMode, LevelDef, Mat2, RigType } from './types';

export interface UICallbacks {
  onStartCampaign: () => void;
  onStartSandbox: () => void;
  onNextLevel: () => void;
  onOpenMenu: () => void;
  onToggleMode: () => void;
  onToggleMute: () => boolean;
  onEntryChange: (key: keyof Mat2, val: number) => void;
  onEntryStep: (key: keyof Mat2, delta: number) => void;
  onApplyPreset: (mat: Mat2) => void;
  onApplyMultiply: (left: Mat2, compatible: boolean) => void;
  onSelectRig: (rig: RigType) => void;
  onToggleSandboxShock: () => boolean;
  onToggleSandboxStorm: () => boolean;
}

const MUL_B_OPTIONS: { label: string; mat: Mat2 }[] = [
  { label: 'Rot 90°', mat: { a: 0, b: -1, c: 1, d: 0 } },
  { label: 'Shear X', mat: { a: 1, b: 1, c: 0, d: 1 } },
  { label: 'Scale 1.5', mat: { a: 1.5, b: 0, c: 0, d: 1.5 } },
  { label: 'Flip Y', mat: { a: -1, b: 0, c: 0, d: 1 } },
];

export class StudioUI {
  private cb: UICallbacks;
  private mulCols = 2; // 2 (valid 2x2) or 3 (invalid 2x3)
  private selectedMulIdx = 0;

  // Cached DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private clearOverlay = document.getElementById('clear-overlay')!;
  private topHud = document.getElementById('top-hud')!;
  private studioPanel = document.getElementById('studio-panel')!;
  private singularBanner = document.getElementById('singular-banner')!;
  private canvasTip = document.getElementById('canvas-tip')!;

  private hudLevelPill = document.getElementById('hud-level-pill')!;
  private hudSyncPill = document.getElementById('hud-sync-pill')!;
  private syncBarFill = document.getElementById('sync-bar-fill')!;
  private hudSyncVal = document.getElementById('hud-sync-val')!;
  private hudScoreVal = document.getElementById('hud-score-val')!;
  private btnModeToggle = document.getElementById('btn-mode-toggle') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private objectiveCard = document.getElementById('objective-card')!;
  private objHeaderLabel = document.getElementById('obj-header-label')!;
  private objTitle = document.getElementById('obj-title')!;
  private objSub = document.getElementById('obj-sub')!;
  private objBadges = document.getElementById('obj-badges')!;
  private objHint = document.getElementById('obj-hint')!;

  private sandboxCard = document.getElementById('sandbox-card')!;
  private btnToggleShock = document.getElementById('btn-toggle-shock') as HTMLButtonElement;
  private btnToggleStorm = document.getElementById('btn-toggle-storm') as HTMLButtonElement;

  private matrixPanelTitle = document.getElementById('matrix-panel-title')!;
  private detReadout = document.getElementById('det-readout')!;
  private detFormula = document.getElementById('det-formula')!;
  private detStatus = document.getElementById('det-status')!;

  private mulBody = document.getElementById('mul-body')!;
  private btnToggleMul = document.getElementById('btn-toggle-mul') as HTMLButtonElement;
  private dim2x2Btn = document.getElementById('dim-2x2') as HTMLButtonElement;
  private dim2x3Btn = document.getElementById('dim-2x3') as HTMLButtonElement;
  private mulDimStatus = document.getElementById('mul-dim-status')!;
  private btnApplyMul = document.getElementById('btn-apply-mul') as HTMLButtonElement;

  private clearKicker = document.getElementById('clear-kicker')!;
  private clearTitle = document.getElementById('clear-title')!;
  private clearDesc = document.getElementById('clear-desc')!;
  private clearDet = document.getElementById('clear-det')!;
  private clearScore = document.getElementById('clear-score')!;
  private btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

  private sliders: Record<keyof Mat2, HTMLInputElement>;
  private vals: Record<keyof Mat2, HTMLElement>;

  constructor(cb: UICallbacks) {
    this.cb = cb;
    this.sliders = {
      a: document.getElementById('slider-a') as HTMLInputElement,
      b: document.getElementById('slider-b') as HTMLInputElement,
      c: document.getElementById('slider-c') as HTMLInputElement,
      d: document.getElementById('slider-d') as HTMLInputElement,
    };
    this.vals = {
      a: document.getElementById('val-a')!,
      b: document.getElementById('val-b')!,
      c: document.getElementById('val-c')!,
      d: document.getElementById('val-d')!,
    };

    this.bindEvents();
    this.buildPresetButtons();
    this.buildMulButtons();
    this.updateMulStatus();

    if (window.matchMedia('(pointer: coarse)').matches) {
      this.canvasTip.textContent = 'Drag î / ĵ tips on grid or use sliders';
    }
  }

  private bindEvents(): void {
    document.getElementById('btn-start-campaign')!.addEventListener('click', () => this.cb.onStartCampaign());
    document.getElementById('btn-start-sandbox')!.addEventListener('click', () => this.cb.onStartSandbox());
    this.btnNextLevel.addEventListener('click', () => this.cb.onNextLevel());
    document.getElementById('btn-clear-sandbox')!.addEventListener('click', () => this.cb.onStartSandbox());
    document.getElementById('btn-menu')!.addEventListener('click', () => this.cb.onOpenMenu());
    this.btnModeToggle.addEventListener('click', () => this.cb.onToggleMode());

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMutedLabel(muted);
    });

    document.getElementById('btn-hint')!.addEventListener('click', () => {
      this.objHint.classList.toggle('visible');
    });

    document.getElementById('btn-reset-id')!.addEventListener('click', () => {
      this.cb.onApplyPreset({ a: 1, b: 0, c: 0, d: 1 });
    });

    (['a', 'b', 'c', 'd'] as (keyof Mat2)[]).forEach((key) => {
      this.sliders[key].addEventListener('input', () => {
        const val = parseFloat(this.sliders[key].value);
        this.cb.onEntryChange(key, val);
      });
    });

    document.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = btn.dataset.entry as keyof Mat2;
        const delta = parseFloat(btn.dataset.delta || '0');
        this.cb.onEntryStep(entry, delta);
      });
    });

    this.btnToggleMul.addEventListener('click', () => {
      const open = this.mulBody.style.display === 'none';
      this.mulBody.style.display = open ? 'flex' : 'none';
      this.btnToggleMul.textContent = open ? 'HIDE' : 'OPEN';
    });

    this.dim2x2Btn.addEventListener('click', () => {
      this.mulCols = 2;
      this.dim2x2Btn.classList.add('active');
      this.dim2x3Btn.classList.remove('active');
      this.updateMulStatus();
    });

    this.dim2x3Btn.addEventListener('click', () => {
      this.mulCols = 3;
      this.dim2x3Btn.classList.add('active');
      this.dim2x2Btn.classList.remove('active');
      this.updateMulStatus();
    });

    this.btnApplyMul.addEventListener('click', () => {
      const check = checkDimensions(2, this.mulCols, 2, 2);
      const opt = MUL_B_OPTIONS[this.selectedMulIdx];
      this.cb.onApplyMultiply(opt.mat, check.compatible);
    });

    document.querySelectorAll<HTMLButtonElement>('#rig-selector .rig-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rig = btn.dataset.rig as RigType;
        document.querySelectorAll('#rig-selector .rig-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.cb.onSelectRig(rig);
      });
    });

    this.btnToggleShock.addEventListener('click', () => {
      const active = this.cb.onToggleSandboxShock();
      this.btnToggleShock.textContent = `Grid Shocks: ${active ? 'ON' : 'OFF'}`;
      this.btnToggleShock.classList.toggle('active', active);
    });

    this.btnToggleStorm.addEventListener('click', () => {
      const active = this.cb.onToggleSandboxStorm();
      this.btnToggleStorm.textContent = `Shear Storm: ${active ? 'ON' : 'OFF'}`;
      this.btnToggleStorm.classList.toggle('active', active);
    });
  }

  private buildPresetButtons(): void {
    const grid = document.getElementById('preset-grid')!;
    grid.innerHTML = '';
    for (const p of PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = p.short;
      btn.title = p.label;
      btn.addEventListener('click', () => this.cb.onApplyPreset(p.matrix));
      grid.appendChild(btn);
    }
  }

  private buildMulButtons(): void {
    const grid = document.getElementById('mul-b-presets')!;
    grid.innerHTML = '';
    MUL_B_OPTIONS.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      if (idx === 0) btn.style.borderColor = '#00f2ff';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        this.selectedMulIdx = idx;
        Array.from(grid.children).forEach((el, i) => {
          (el as HTMLElement).style.borderColor = i === idx ? '#00f2ff' : 'rgba(0, 242, 255, 0.25)';
        });
      });
      grid.appendChild(btn);
    });
  }

  private updateMulStatus(): void {
    const check = checkDimensions(2, this.mulCols, 2, 2);
    if (check.compatible) {
      this.mulDimStatus.className = 'dim-status ok';
      this.mulDimStatus.textContent = `2×[2] · [2]×2 → ${check.resultLabel} MATCH ✓`;
      this.btnApplyMul.disabled = false;
    } else {
      this.mulDimStatus.className = 'dim-status err';
      this.mulDimStatus.textContent = `2×[3] · [2]×2 → INNER 3 ≠ 2 ✗`;
      this.btnApplyMul.disabled = false; // Allow click so player hears error buzz
    }
  }

  toggleMulDrawer(): void {
    this.btnToggleMul.click();
  }

  toggleHint(): void {
    this.objHint.classList.toggle('visible');
  }

  setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.clearOverlay.classList.add('hidden');
    this.topHud.style.display = 'none';
    this.studioPanel.classList.add('hidden-on-title');
    this.singularBanner.classList.remove('visible');
    this.canvasTip.style.display = 'none';
  }

  showGameplay(mode: GameMode, level: LevelDef | null, totalLevels: number): void {
    this.titleOverlay.classList.add('hidden');
    this.clearOverlay.classList.add('hidden');
    this.topHud.style.display = 'flex';
    this.studioPanel.classList.remove('hidden-on-title');
    this.canvasTip.style.display = '';

    if (mode === 'campaign' && level) {
      this.objectiveCard.style.display = 'flex';
      this.sandboxCard.classList.remove('visible');
      this.hudSyncPill.style.display = 'flex';
      this.hudLevelPill.textContent = `LVL ${level.id}/${totalLevels}`;
      this.btnModeToggle.textContent = 'SANDBOX';
      this.objHeaderLabel.textContent = level.kind === 'inverse' ? 'INVERSE RESTORE' : 'BLUEPRINT MATCH';
      this.objTitle.textContent = level.title;
      this.objSub.textContent = level.subtitle;
      this.objHint.textContent = level.hint;
      this.objHint.classList.remove('visible');
      this.matrixPanelTitle.textContent = level.kind === 'inverse' ? 'YOUR INVERSE M⁻¹' : '2×2 MATRIX M';

      this.objBadges.innerHTML = '';
      const modeBadge = document.createElement('span');
      modeBadge.className = `mini-badge ${level.kind === 'inverse' ? 'badge-inverse' : 'badge-match'}`;
      modeBadge.textContent = level.kind === 'inverse' ? 'APPLY M⁻¹ → IDENTITY' : 'MATCH TARGET';
      this.objBadges.appendChild(modeBadge);

      if (level.gridShocks) {
        const b = document.createElement('span');
        b.className = 'mini-badge badge-hazard';
        b.textContent = '⚡ GRID SHOCKS';
        this.objBadges.appendChild(b);
      }
      if (level.shearStorm) {
        const b = document.createElement('span');
        b.className = 'mini-badge badge-hazard';
        b.textContent = '〰 SHEAR STORM';
        this.objBadges.appendChild(b);
      }
    } else {
      this.objectiveCard.style.display = 'none';
      this.sandboxCard.classList.add('visible');
      this.hudSyncPill.style.display = 'none';
      this.hudLevelPill.textContent = 'SANDBOX';
      this.btnModeToggle.textContent = 'CAMPAIGN';
      this.matrixPanelTitle.textContent = '2×2 MATRIX M';
    }
  }

  showLevelClear(level: LevelDef, isFinal: boolean, detVal: number, totalScore: number): void {
    this.clearKicker.textContent = isFinal ? 'ALL 10 RIGS CALIBRATED' : `LEVEL ${level.id} COMPLETE`;
    this.clearTitle.textContent = isFinal ? 'STUDIO MASTERED!' : 'BLUEPRINT LOCKED';
    this.clearDesc.textContent = isFinal
      ? 'You mastered stretches, shears, rotations, reflections, and inverse matrices.'
      : `${level.title} synchronized with exact vector precision.`;
    this.clearDet.textContent = fmtNum(detVal);
    this.clearScore.textContent = String(totalScore);
    this.btnNextLevel.textContent = isFinal ? 'PLAY AGAIN' : 'NEXT LEVEL';
    this.clearOverlay.classList.remove('hidden');
  }

  updateMatrixReadout(userMat: Mat2, effectiveMat: Mat2, syncPct: number, score: number, showSync: boolean): void {
    (['a', 'b', 'c', 'd'] as (keyof Mat2)[]).forEach((k) => {
      const v = userMat[k];
      if (document.activeElement !== this.sliders[k]) {
        this.sliders[k].value = String(v);
      }
      this.vals[k].textContent = fmtNum(v);
    });

    const d = det(effectiveMat);
    const singular = isSingular(effectiveMat);
    this.detFormula.textContent = `det = ad−bc = ${fmtNum(d)}`;

    if (singular) {
      this.detReadout.className = 'det-row singular';
      this.detStatus.textContent = 'SINGULAR!';
      this.singularBanner.classList.add('visible');
      this.canvasTip.style.visibility = 'hidden';
    } else if (d < 0) {
      this.detReadout.className = 'det-row negative';
      this.detStatus.textContent = `FLIP · ${fmtNum(Math.abs(d))}×`;
      this.singularBanner.classList.remove('visible');
      this.canvasTip.style.visibility = 'visible';
    } else {
      this.detReadout.className = 'det-row positive';
      this.detStatus.textContent = `AREA ${fmtNum(d)}×`;
      this.singularBanner.classList.remove('visible');
      this.canvasTip.style.visibility = 'visible';
    }

    if (showSync) {
      this.syncBarFill.style.width = `${syncPct}%`;
      this.hudSyncVal.textContent = `${syncPct}%`;
    }
    this.hudScoreVal.textContent = String(score);
  }
}
