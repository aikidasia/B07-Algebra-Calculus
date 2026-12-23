import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audio';
import { LEVELS } from './levels';
import {
  clampEntry,
  clampMat2,
  cloneMat,
  det,
  IDENTITY,
  isSingular,
  lerpMat2,
  MATCH_EPS,
  matDistance,
  matMaxError,
  matSyncPercent,
  mulMat2,
  PRESETS,
  roundClean,
  snapEntry,
} from './math';
import { StudioRenderer } from './renderer';
import type { GameMode, GameScreen, GameStateSnapshot, Mat2, RigType, SaveData } from './types';
import { StudioUI } from './ui';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 0,
  highScore: 0,
  completedLevels: [],
};

class NeonMatrixGame {
  private canvas: HTMLCanvasElement;
  private viewportWrap: HTMLElement;
  private renderer: StudioRenderer;
  private audio: StudioAudio;
  private ui: StudioUI;

  private screen: GameScreen = 'title';
  private mode: GameMode = 'campaign';
  private levelIndex = 0;
  private score = 0;
  private highScore = 0;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  // Logical matrices
  private userMatrix: Mat2 = cloneMat(IDENTITY);
  private visualEffective: Mat2 = cloneMat(IDENTITY);
  private distortionMatrix: Mat2 = cloneMat(IDENTITY);
  private targetMatrix: Mat2 = cloneMat(IDENTITY);

  // Sandbox state
  private sandboxRig: RigType = 'cyberbot';
  private sandboxShock = false;
  private sandboxStorm = false;

  // Timing & animation
  private time = 0;
  private levelElapsed = 0;
  private holdAlignedSec = 0;
  private rippleAge = 99;
  private shockCountdown = 0;
  private shockInterval = 8;
  private shockFlash = 0;
  private wasSingular = false;
  private paused = false;
  private lastRafMs = 0;

  // Direct canvas dragging of basis vector tips
  private hoveredHandle: 'i' | 'j' | null = null;
  private draggingHandle: 'i' | 'j' | null = null;

  constructor() {
    this.canvas = document.getElementById('studio-canvas') as HTMLCanvasElement;
    this.viewportWrap = document.getElementById('viewport-wrap')!;
    this.renderer = new StudioRenderer(this.canvas);
    this.audio = new StudioAudio();

    this.ui = new StudioUI({
      onStartCampaign: () => this.startCampaign(this.levelIndex),
      onStartSandbox: () => this.startSandbox(),
      onNextLevel: () => this.nextLevel(),
      onOpenMenu: () => this.openTitle(),
      onToggleMode: () => {
        if (this.mode === 'campaign') this.startSandbox();
        else this.startCampaign(this.levelIndex);
      },
      onToggleMute: () => this.audio.toggleMute(),
      onEntryChange: (k, v) => this.setUserEntry(k, v, true),
      onEntryStep: (k, delta) => this.setUserEntry(k, roundClean(this.userMatrix[k] + delta), true),
      onApplyPreset: (mat) => this.applyUserMatrix(mat, true),
      onApplyMultiply: (left, compatible) => this.applyMultiply(left, compatible),
      onSelectRig: (rig) => {
        this.sandboxRig = rig;
        this.audio.playTick(2);
      },
      onToggleSandboxShock: () => {
        this.sandboxShock = !this.sandboxShock;
        this.shockCountdown = this.sandboxShock ? 6.5 : 0;
        this.shockInterval = 6.5;
        return this.sandboxShock;
      },
      onToggleSandboxStorm: () => {
        this.sandboxStorm = !this.sandboxStorm;
        return this.sandboxStorm;
      },
    });

    this.bindCanvasPointer();
    this.bindKeyboard();
    this.bindResize();
    this.exposeWindowHandle();

    void this.boot();
  }

  private async boot(): Promise<void> {
    await Promise.all([
      document.fonts?.ready?.catch(() => undefined),
      this.audio.init(),
      this.hydrateSave(),
    ]);

    this.ui.setMutedLabel(this.audio.isMuted());
    this.handleResize();
    this.openTitle();

    registerAutoSave(
      () => ({
        neon_matrix_save: this.saveData,
        high_score: this.highScore,
      }),
      { intervalMs: 12000 },
    );

    this.lastRafMs = performance.now();
    requestAnimationFrame(this.loop);
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<Partial<SaveData>>('neon_matrix_save', DEFAULT_SAVE);
      const savedHigh = await loadState<number>('high_score', 0);
      this.saveData = {
        ...DEFAULT_SAVE,
        ...loaded,
        unlockedLevel: Number.isFinite(loaded?.unlockedLevel)
          ? Math.max(0, Math.min(LEVELS.length - 1, loaded.unlockedLevel!))
          : 0,
        highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore! : 0,
        completedLevels: Array.isArray(loaded?.completedLevels) ? loaded.completedLevels : [],
      };
      this.highScore = Math.max(this.saveData.highScore, Number.isFinite(savedHigh) ? savedHigh : 0);
    } catch {
      this.saveData = { ...DEFAULT_SAVE };
    }
  }

  private persistProgress(): void {
    this.highScore = Math.max(this.highScore, this.score);
    this.saveData.highScore = this.highScore;
    void saveState('neon_matrix_save', this.saveData);
    void saveState('high_score', this.highScore);
  }

  private currentLevel() {
    return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, this.levelIndex))];
  }

  private computeEffectiveMatrix(): Mat2 {
    if (this.mode === 'campaign') {
      return mulMat2(this.userMatrix, this.distortionMatrix);
    }
    return cloneMat(this.userMatrix);
  }

  private openTitle(): void {
    this.screen = 'title';
    this.ui.showTitle();
    this.handleResize();
  }

  startCampaign(levelIdx = 0): void {
    this.audio.unlockAndStartBgm();
    this.mode = 'campaign';
    this.screen = 'playing';
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
    const lvl = this.currentLevel();

    this.distortionMatrix = cloneMat(lvl.distortion);
    this.targetMatrix = cloneMat(lvl.target);
    this.userMatrix = cloneMat(lvl.initialUser);
    this.visualEffective = this.computeEffectiveMatrix();
    this.levelElapsed = 0;
    this.holdAlignedSec = 0;
    this.rippleAge = 99;
    this.shockFlash = 0;
    this.shockInterval = lvl.shockInterval ?? 7.5;
    this.shockCountdown = lvl.gridShocks ? this.shockInterval : 0;
    this.wasSingular = isSingular(this.computeEffectiveMatrix());

    this.ui.showGameplay('campaign', lvl, LEVELS.length);
    this.handleResize();
    this.syncHUD();
    this.audio.playTick(3);
  }

  startSandbox(): void {
    this.audio.unlockAndStartBgm();
    this.mode = 'sandbox';
    this.screen = 'playing';
    this.distortionMatrix = cloneMat(IDENTITY);
    this.targetMatrix = cloneMat(IDENTITY);
    this.userMatrix = cloneMat(IDENTITY);
    this.visualEffective = cloneMat(IDENTITY);
    this.holdAlignedSec = 0;
    this.rippleAge = 99;
    this.shockFlash = 0;
    this.shockInterval = 6.5;
    this.shockCountdown = this.sandboxShock ? this.shockInterval : 0;
    this.wasSingular = false;

    this.ui.showGameplay('sandbox', null, LEVELS.length);
    this.handleResize();
    this.syncHUD();
    this.audio.playTick(2);
  }

  nextLevel(): void {
    this.audio.unlockAndStartBgm();
    if (this.levelIndex + 1 < LEVELS.length) {
      this.startCampaign(this.levelIndex + 1);
    } else {
      this.score = 0;
      this.startCampaign(0);
    }
  }

  private setUserEntry(key: keyof Mat2, value: number, fromInput: boolean): void {
    this.audio.unlockAndStartBgm();
    const clamped = roundClean(clampEntry(value));
    if (Math.abs(this.userMatrix[key] - clamped) < 0.001) return;
    this.userMatrix[key] = clamped;
    if (fromInput) {
      this.audio.playTick(clamped);
    }
    this.checkSingularFeedback();
    this.syncHUD();
  }

  private applyUserMatrix(mat: Mat2, playSfx: boolean): void {
    this.audio.unlockAndStartBgm();
    this.userMatrix = clampMat2(mat);
    if (playSfx) this.audio.playTick(1.5);
    this.checkSingularFeedback();
    this.syncHUD();
  }

  private applyMultiply(left: Mat2, compatible: boolean): void {
    this.audio.unlockAndStartBgm();
    if (!compatible) {
      this.audio.playErrorBuzz();
      return;
    }
    const product = clampMat2(mulMat2(left, this.userMatrix));
    this.userMatrix = {
      a: roundClean(product.a),
      b: roundClean(product.b),
      c: roundClean(product.c),
      d: roundClean(product.d),
    };
    this.audio.playMultiplyApply();
    this.checkSingularFeedback();
    this.syncHUD();
  }

  private checkSingularFeedback(): void {
    const eff = this.computeEffectiveMatrix();
    const singular = isSingular(eff);
    if (singular && !this.wasSingular) {
      this.audio.playSingularWarning();
      navigator.vibrate?.(25);
    }
    this.wasSingular = singular;
  }

  private syncHUD(): void {
    const eff = this.computeEffectiveMatrix();
    const syncPct = this.mode === 'campaign' ? matSyncPercent(eff, this.targetMatrix) : 100;
    this.ui.updateMatrixReadout(this.userMatrix, eff, syncPct, this.score, this.mode === 'campaign');
  }

  private triggerGridShock(): void {
    const keys: (keyof Mat2)[] = ['a', 'b', 'c', 'd'];
    const pick = keys[Math.floor((this.time * 7.3) % keys.length)];
    const dir = Math.sin(this.time * 13.7) >= 0 ? 0.5 : -0.5;
    this.userMatrix[pick] = roundClean(clampEntry(this.userMatrix[pick] + dir));
    this.shockFlash = 1.0;
    this.audio.playGridShock();
    navigator.vibrate?.(20);
    this.checkSingularFeedback();
    this.syncHUD();
  }

  private step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    if (this.rippleAge < 2) this.rippleAge += clampedDt;
    if (this.shockFlash > 0) this.shockFlash = Math.max(0, this.shockFlash - clampedDt * 2.6);

    if (this.screen === 'title') {
      // Gentle living morph animation behind the title screen
      const t = this.time * 0.65;
      const angle = Math.sin(t) * 0.25;
      const shear = Math.sin(t * 1.4) * 0.35;
      const sx = 1.05 + Math.cos(t * 0.9) * 0.2;
      const sy = 1.0 + Math.sin(t * 1.1) * 0.16;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      this.visualEffective = {
        a: c * sx + shear * s,
        b: -s * sy + shear * c,
        c: s * sx,
        d: c * sy,
      };
      return;
    }

    if (this.screen !== 'playing') {
      return;
    }

    this.pollGamepad(clampedDt);
    this.levelElapsed += clampedDt;

    // Hazards
    const lvl = this.currentLevel();
    const shocksOn = this.mode === 'campaign' ? Boolean(lvl.gridShocks) : this.sandboxShock;
    const stormOn = this.mode === 'campaign' ? Boolean(lvl.shearStorm) : this.sandboxStorm;

    if (shocksOn) {
      this.shockCountdown -= clampedDt;
      if (this.shockCountdown <= 0) {
        this.shockCountdown = this.shockInterval;
        this.triggerGridShock();
      }
    } else {
      this.shockCountdown = 0;
    }

    if (stormOn && !this.draggingHandle) {
      const rate = this.mode === 'campaign' ? (lvl.shearRate ?? 0.07) : 0.08;
      const driftB = Math.sin(this.time * 0.7) * rate * clampedDt;
      const driftC = Math.cos(this.time * 0.55) * rate * 0.75 * clampedDt;
      this.userMatrix.b = clampEntry(this.userMatrix.b + driftB);
      this.userMatrix.c = clampEntry(this.userMatrix.c + driftC);
      this.syncHUD();
    }

    // Smoothly interpolate visual matrix toward logical effective matrix
    const targetEff = this.computeEffectiveMatrix();
    const dist = matDistance(this.visualEffective, targetEff);
    const lerpAlpha = 1 - Math.exp(-14 * clampedDt);
    this.visualEffective = lerpMat2(this.visualEffective, targetEff, lerpAlpha);

    if (dist > 0.03) {
      this.audio.playMorphHum(Math.min(1, dist), det(this.visualEffective));
    }

    // Campaign win check
    if (this.mode === 'campaign') {
      const err = matMaxError(targetEff, this.targetMatrix);
      if (err <= MATCH_EPS) {
        this.holdAlignedSec += clampedDt;
        if (this.holdAlignedSec >= 0.22) {
          this.completeLevel();
        }
      } else {
        this.holdAlignedSec = 0;
      }
    }
  }

  private completeLevel(): void {
    const lvl = this.currentLevel();
    this.screen = 'levelclear';
    this.rippleAge = 0;
    const timeBonus = Math.max(100, Math.round(600 - this.levelElapsed * 15));
    const hazardBonus = (lvl.gridShocks ? 250 : 0) + (lvl.shearStorm ? 250 : 0);
    this.score += 500 + timeBonus + hazardBonus;

    if (!this.saveData.completedLevels.includes(lvl.id)) {
      this.saveData.completedLevels.push(lvl.id);
    }
    this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length - 1, this.levelIndex + 1));
    this.persistProgress();

    this.audio.playSuccessChime();
    navigator.vibrate?.([15, 35, 25]);
    this.syncHUD();

    const isFinal = this.levelIndex === LEVELS.length - 1;
    this.ui.showLevelClear(lvl, isFinal, det(this.computeEffectiveMatrix()), this.score);
  }

  private render(): void {
    const lvl = this.currentLevel();
    const rig: RigType = this.screen === 'title' ? 'cyberbot' : this.mode === 'campaign' ? lvl.rig : this.sandboxRig;
    const stormOn =
      this.screen === 'playing' && (this.mode === 'campaign' ? Boolean(lvl.shearStorm) : this.sandboxStorm);

    this.renderer.render({
      effectiveMatrix: this.visualEffective,
      targetMatrix: this.targetMatrix,
      showTarget: this.screen === 'playing' && this.mode === 'campaign',
      rig,
      time: this.time,
      rippleAge: this.rippleAge,
      shockFlash: this.shockFlash,
      shockCountdown: this.screen === 'playing' ? this.shockCountdown : 0,
      shockInterval: this.shockInterval,
      shearStorm: stormOn,
      hoveredHandle: this.hoveredHandle,
      draggingHandle: this.draggingHandle,
      isTitle: this.screen === 'title',
    });
  }

  private loop = (nowMs: number): void => {
    const dt = (nowMs - this.lastRafMs) / 1000;
    this.lastRafMs = nowMs;
    if (!this.paused) {
      this.step(Math.max(0, dt));
    }
    this.render();
    requestAnimationFrame(this.loop);
  };

  private bindCanvasPointer(): void {
    const getLocal = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing') return;
      const pt = getLocal(e);
      const hit = this.renderer.hitTestHandle(pt.x, pt.y, this.visualEffective);
      if (hit) {
        this.draggingHandle = hit;
        this.canvas.setPointerCapture(e.pointerId);
        this.canvas.style.cursor = 'grabbing';
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing') return;
      const pt = getLocal(e);
      if (this.draggingHandle) {
        const w = this.renderer.screenToWorld(pt.x, pt.y);
        const sx = snapEntry(w.x, 0.25);
        const sy = snapEntry(w.y, 0.25);

        // If in match/sandbox mode (distortion = Identity), directly set column of userMatrix.
        // In inverse mode, dragging updates userMatrix column directly for intuitive tactile control.
        if (this.draggingHandle === 'i') {
          this.setUserEntry('a', sx, true);
          this.setUserEntry('c', sy, false);
        } else {
          this.setUserEntry('b', sx, true);
          this.setUserEntry('d', sy, false);
        }
      } else {
        const hit = this.renderer.hitTestHandle(pt.x, pt.y, this.visualEffective);
        this.hoveredHandle = hit;
        this.canvas.style.cursor = hit ? 'grab' : 'crosshair';
      }
    });

    const endDrag = () => {
      if (this.draggingHandle) {
        this.draggingHandle = null;
        this.canvas.style.cursor = 'crosshair';
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;

      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startCampaign(this.levelIndex);
        return;
      }

      if (this.screen === 'levelclear' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.nextLevel();
        return;
      }

      if (this.screen !== 'playing') return;

      if (e.key >= '1' && e.key <= '5') {
        const preset = PRESETS[Number(e.key) - 1];
        if (preset) this.applyUserMatrix(preset.matrix, true);
      } else if (e.key === 'r' || e.key === 'R') {
        this.applyUserMatrix(IDENTITY, true);
      } else if (e.key === 'm' || e.key === 'M') {
        this.ui.toggleMulDrawer();
      } else if (e.key === 'h' || e.key === 'H') {
        this.ui.toggleHint();
      }
    });
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;
    const dead = 0.25;
    const lx = Math.abs(pad.axes[0] ?? 0) > dead ? pad.axes[0] : 0;
    const ly = Math.abs(pad.axes[1] ?? 0) > dead ? -(pad.axes[1]) : 0;
    const rx = Math.abs(pad.axes[2] ?? 0) > dead ? pad.axes[2] : 0;
    const ry = Math.abs(pad.axes[3] ?? 0) > dead ? -(pad.axes[3]) : 0;
    const speed = 1.6 * dt;
    if (lx || ly || rx || ry) {
      this.userMatrix.a = clampEntry(this.userMatrix.a + lx * speed);
      this.userMatrix.c = clampEntry(this.userMatrix.c + ly * speed);
      this.userMatrix.b = clampEntry(this.userMatrix.b + rx * speed);
      this.userMatrix.d = clampEntry(this.userMatrix.d + ry * speed);
      this.syncHUD();
    }
  }

  private bindResize(): void {
    window.addEventListener('resize', () => this.handleResize());
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.handleResize());
      ro.observe(this.viewportWrap);
    }
  }

  private handleResize(): void {
    const rect = this.viewportWrap.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.renderer.resize(rect.width, rect.height);
    }
  }

  private getSnapshot(): GameStateSnapshot {
    const eff = this.computeEffectiveMatrix();
    const lvl = this.currentLevel();
    return {
      screen: this.screen,
      mode: this.mode,
      levelIndex: this.levelIndex,
      levelTitle: this.mode === 'campaign' ? lvl.title : 'SANDBOX',
      puzzleKind: this.mode === 'campaign' ? lvl.kind : 'match',
      rig: this.mode === 'campaign' ? lvl.rig : this.sandboxRig,
      score: this.score,
      highScore: this.highScore,
      lives: 3,
      syncPercent: this.mode === 'campaign' ? matSyncPercent(eff, this.targetMatrix) : 100,
      det: roundClean(det(eff)),
      isSingular: isSingular(eff),
      userMatrix: cloneMat(this.userMatrix),
      effectiveMatrix: eff,
      targetMatrix: cloneMat(this.targetMatrix),
      distortionMatrix: cloneMat(this.distortionMatrix),
      player: { x: eff.a, y: eff.c },
      hazards: {
        gridShocks: this.mode === 'campaign' ? Boolean(lvl.gridShocks) : this.sandboxShock,
        shearStorm: this.mode === 'campaign' ? Boolean(lvl.shearStorm) : this.sandboxStorm,
        shockCountdown: roundClean(this.shockCountdown),
        shockFlash: roundClean(this.shockFlash),
      },
    };
  }

  private exposeWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
        self.lastRafMs = performance.now();
      },
      setMatrix(m: Partial<Mat2>): void {
        self.userMatrix = clampMat2({
          a: m.a ?? self.userMatrix.a,
          b: m.b ?? self.userMatrix.b,
          c: m.c ?? self.userMatrix.c,
          d: m.d ?? self.userMatrix.d,
        });
        self.checkSingularFeedback();
        self.syncHUD();
      },
      startCampaign(levelIndex = 0): void {
        self.startCampaign(levelIndex);
      },
      startSandbox(): void {
        self.startSandbox();
      },
      nextLevel(): void {
        self.nextLevel();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new NeonMatrixGame();
});
