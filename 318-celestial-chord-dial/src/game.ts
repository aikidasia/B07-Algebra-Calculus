import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { LEVELS } from './levels';
import { ObservatoryAudio } from './audio';
import {
  AstrolabeRenderer,
  computeLayout,
  computeHandlePosition,
  valueFromPointer,
  type DialLayout,
} from './renderer';
import type { GameScreen, GameStateSnapshot, LevelDef, Particle, SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  unlockedRingIndex: 0,
};

export interface UiHooks {
  onStateSync: (state: GameStateSnapshot, level: LevelDef, ui: {
    lockedRings: boolean[];
    hintOpen: boolean;
    feedbackText: string;
    feedbackType: 'neutral' | 'error' | 'success';
    bestScore: number;
  }) => void;
}

export class CelestialDialGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new AstrolabeRenderer();
  private audio = new ObservatoryAudio();
  private hooks: UiHooks;

  private layout: DialLayout = computeLayout(1280, 720, 'title');
  private screen: GameScreen = 'title';
  private paused = false;
  private levelIndex = 0;
  private lockedRings: boolean[] = LEVELS.map(() => false);
  private ringAngles: number[] = LEVELS.map((_, i) => i * 0.9);
  private ringTargetAngles: number[] = LEVELS.map((_, i) => i * 0.9);

  private currentValue = LEVELS[0].startVal;
  private displayValue = LEVELS[0].startVal;
  private lastTickVal = LEVELS[0].startVal;

  private score = 0;
  private bestScore = 0;
  private attemptsThisRing = 0;
  private hintUsedThisRing = false;
  private hintOpen = false;
  private feedbackText = '';
  private feedbackType: 'neutral' | 'error' | 'success' = 'neutral';

  private time = 0;
  private flareIntensity = 0;
  private errorFlash = 0;
  private particles: Particle[] = [];

  private isDragging = false;
  private activePointerId: number | null = null;
  private lastGamepadStepTime = 0;
  private prevGamepadConfirm = false;

  private unsubscribeAutoSave: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement, hooks: UiHooks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    this.hooks = hooks;
  }

  async init(): Promise<void> {
    this.handleResize();
    await this.audio.init();
    this.loadAssets();
    await this.hydrateSave();
    this.registerPlatformAutoSave();
    this.bindEvents();
    this.syncUi();
  }

  private loadAssets(): void {
    const bg = new Image();
    bg.src = 'assets/backgrounds/celestial_sky.png';
    const sun = new Image();
    sun.src = 'assets/sprites/sun_medallion.png';
    this.renderer.setAssets(bg, sun);
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>('celestial_dial_save', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.bestScore = Number.isFinite(raw.bestScore) ? Math.max(0, Number(raw.bestScore)) : 0;
      }
    } catch {
      this.bestScore = 0;
    }
  }

  private registerPlatformAutoSave(): void {
    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        celestial_dial_save: {
          schemaVersion: 1,
          bestScore: Math.max(this.bestScore, this.score),
          unlockedRingIndex: this.levelIndex,
        },
      }),
      { intervalMs: 12000 },
    );
  }

  private persistBestScore(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
    void saveState('celestial_dial_save', {
      schemaVersion: 1,
      bestScore: this.bestScore,
      unlockedRingIndex: this.levelIndex,
    });
  }

  handleResize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layout = computeLayout(w, h, this.screen);
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing' || this.lockedRings[this.levelIndex]) return;
      this.audio.unlockAndStartBgm();
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Allow grabbing near handle or anywhere on the dial face
      const distCenter = Math.hypot(px - this.layout.cx, py - this.layout.cy);
      const handle = computeHandlePosition(this.getLevel(), this.displayValue, this.layout);
      const distHandle = Math.hypot(px - handle.x, py - handle.y);

      if (distHandle <= 54 || distCenter <= this.layout.outerBezelR * 1.15) {
        this.isDragging = true;
        this.activePointerId = e.pointerId;
        this.canvas.setPointerCapture(e.pointerId);
        this.canvas.classList.add('dragging');
        this.updateFromPointer(px, py);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging || e.pointerId !== this.activePointerId) return;
      const rect = this.canvas.getBoundingClientRect();
      this.updateFromPointer(e.clientX - rect.left, e.clientY - rect.top);
    });

    const endDrag = (e: PointerEvent) => {
      if (e.pointerId !== this.activePointerId) return;
      this.isDragging = false;
      this.activePointerId = null;
      this.canvas.classList.remove('dragging');
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.stepValue(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.stepValue(1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (this.lockedRings[this.levelIndex]) {
          this.nextRing();
        } else {
          this.submit();
        }
      } else if (e.key === 'h' || e.key === 'H') {
        this.toggleHint();
      }
    });
  }

  private updateFromPointer(px: number, py: number): void {
    const lvl = this.getLevel();
    const val = valueFromPointer(lvl, px, py, this.layout);
    this.setValue(val, true);
  }

  startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.screen = 'playing';
    this.score = 0;
    this.lockedRings = LEVELS.map(() => false);
    this.selectRing(0, false);
    this.handleResize();
    this.syncUi();
  }

  selectRing(index: number, playClick = true): void {
    if (index < 0 || index >= LEVELS.length) return;
    if (playClick) {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
    }
    this.levelIndex = index;
    const lvl = LEVELS[index];
    this.currentValue = this.lockedRings[index] ? lvl.targetVal : lvl.startVal;
    this.displayValue = this.currentValue;
    this.lastTickVal = this.currentValue;
    this.attemptsThisRing = 0;
    this.hintUsedThisRing = false;
    this.hintOpen = false;
    this.feedbackText = this.lockedRings[index]
      ? 'Ring aligned in golden harmony.'
      : '';
    this.feedbackType = this.lockedRings[index] ? 'success' : 'neutral';
    this.syncUi();
  }

  setValue(val: number, fromUser = false): void {
    if (this.lockedRings[this.levelIndex]) return;
    const lvl = this.getLevel();
    const clamped = Math.max(lvl.minVal, Math.min(lvl.maxVal, Math.round(val / lvl.step) * lvl.step));
    if (clamped !== this.currentValue) {
      this.currentValue = clamped;
      if (fromUser && Math.abs(clamped - this.lastTickVal) >= (lvl.unit === '°' ? 2 : 1)) {
        this.lastTickVal = clamped;
        const norm = (clamped - lvl.minVal) / Math.max(1, lvl.maxVal - lvl.minVal);
        this.audio.playGearTick(norm);
      }
      if (this.feedbackType === 'error') {
        this.feedbackText = '';
        this.feedbackType = 'neutral';
      }
      this.syncUi();
    }
  }

  stepValue(dir: -1 | 1): void {
    if (this.screen !== 'playing' || this.lockedRings[this.levelIndex]) return;
    this.audio.unlockAndStartBgm();
    const lvl = this.getLevel();
    this.setValue(this.currentValue + dir * lvl.step, true);
  }

  toggleHint(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.hintOpen = !this.hintOpen;
    if (this.hintOpen) this.hintUsedThisRing = true;
    this.syncUi();
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  submit(): boolean {
    if (this.screen !== 'playing') return false;
    this.audio.unlockAndStartBgm();
    const lvl = this.getLevel();
    if (this.lockedRings[this.levelIndex]) {
      this.nextRing();
      return true;
    }

    const diff = Math.abs(this.currentValue - lvl.targetVal);
    if (diff <= lvl.tolerance) {
      // Exact lock!
      this.currentValue = lvl.targetVal;
      this.displayValue = lvl.targetVal;
      this.lockedRings[this.levelIndex] = true;
      this.ringTargetAngles[this.levelIndex] = -Math.PI * 0.5; // Align planetary pip to zenith!

      const basePts = this.attemptsThisRing === 0 ? 250 : this.attemptsThisRing === 1 ? 180 : 120;
      const hintPenalty = this.hintUsedThisRing ? 30 : 0;
      const earned = Math.max(80, basePts - hintPenalty);
      this.score += earned;
      this.persistBestScore();

      this.flareIntensity = 1.0;
      this.spawnGoldenBurst();
      if (navigator.vibrate) navigator.vibrate(18);

      const allLocked = this.lockedRings.every(Boolean);
      if (allLocked) {
        this.audio.playVictory();
        this.feedbackText = `Grand Alignment! +${earned} pts — All 7 rings locked!`;
      } else {
        this.audio.playRingLock();
        this.feedbackText = `${lvl.ringRoman} (${lvl.planetName}) locked! +${earned} pts`;
      }
      this.feedbackType = 'success';
      this.syncUi();
      return true;
    } else {
      // Wrong attempt: mechanical snap-back!
      this.attemptsThisRing += 1;
      this.audio.playSnapBack();
      this.errorFlash = 1.0;
      if (navigator.vibrate) navigator.vibrate([12, 35, 12]);
      // Gently snap ring back toward startVal so player re-measures
      this.currentValue = lvl.startVal;
      this.lastTickVal = lvl.startVal;
      this.feedbackText =
        diff <= 10
          ? 'Close calibration—ring snapped back. Re-check the theorem.'
          : 'Alignment mismatch—ring snapped back. Use Hint for the rule.';
      this.feedbackType = 'error';
      this.syncUi();
      return false;
    }
  }

  nextRing(): void {
    if (this.screen !== 'playing') return;
    this.audio.playUiClick();
    const allLocked = this.lockedRings.every(Boolean);
    if (allLocked) {
      this.screen = 'gameover';
      this.persistBestScore();
      this.syncUi();
      return;
    }
    // Advance to next unlocked ring
    for (let offset = 1; offset <= LEVELS.length; offset++) {
      const idx = (this.levelIndex + offset) % LEVELS.length;
      if (!this.lockedRings[idx]) {
        this.selectRing(idx, false);
        return;
      }
    }
  }

  private spawnGoldenBurst(): void {
    const { cx, cy, radius: R } = this.layout;
    for (let i = 0; i < 42; i++) {
      const ang = (i / 42) * Math.PI * 2 + Math.random() * 0.2;
      const spd = 45 + Math.random() * 145;
      const startR = R * (0.35 + Math.random() * 0.65);
      this.particles.push({
        x: cx + Math.cos(ang) * startR,
        y: cy + Math.sin(ang) * startR,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.9 + Math.random() * 0.7,
        maxLife: 1.6,
        size: 2.2 + Math.random() * 3.2,
        color: i % 3 === 0 ? '#fff5cf' : '#f4c85b',
      });
    }
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const axisX = pad.axes[0] ?? 0;
    const dLeft = pad.buttons[14]?.pressed;
    const dRight = pad.buttons[15]?.pressed;
    const confirm = Boolean(pad.buttons[0]?.pressed);

    if (this.time - this.lastGamepadStepTime > 0.08) {
      if (axisX < -0.45 || dLeft) {
        this.stepValue(-1);
        this.lastGamepadStepTime = this.time;
      } else if (axisX > 0.45 || dRight) {
        this.stepValue(1);
        this.lastGamepadStepTime = this.time;
      }
    }
    if (confirm && !this.prevGamepadConfirm) {
      if (this.lockedRings[this.levelIndex]) {
        this.nextRing();
      } else {
        this.submit();
      }
    }
    this.prevGamepadConfirm = confirm;
  }

  step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.time += clampedDt;
    this.pollGamepad();

    // Smooth spring/easing for handle value (including snap-back recoil!)
    const lerpSpeed = this.isDragging ? 24 : 11;
    this.displayValue += (this.currentValue - this.displayValue) * Math.min(1, clampedDt * lerpSpeed);

    // Concentric planetary ring motion
    for (let i = 0; i < this.ringAngles.length; i++) {
      if (this.lockedRings[i]) {
        const diff = this.ringTargetAngles[i] - this.ringAngles[i];
        this.ringAngles[i] += diff * Math.min(1, clampedDt * 5.5);
      } else {
        const dir = i % 2 === 0 ? 1 : -1;
        this.ringAngles[i] += dir * (0.08 + i * 0.015) * clampedDt;
      }
    }

    if (this.flareIntensity > 0) {
      this.flareIntensity = Math.max(0, this.flareIntensity - clampedDt * 0.85);
    }
    if (this.errorFlash > 0) {
      this.errorFlash = Math.max(0, this.errorFlash - clampedDt * 2.2);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= Math.pow(0.25, clampedDt);
      p.vy *= Math.pow(0.25, clampedDt);
      p.life -= clampedDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  render(): void {
    this.renderer.render(this.ctx, this.layout, {
      screen: this.screen,
      level: this.getLevel(),
      levelIndex: this.levelIndex,
      lockedRings: this.lockedRings,
      displayValue: this.displayValue,
      time: this.time,
      flareIntensity: this.flareIntensity,
      errorFlash: this.errorFlash,
      isDragging: this.isDragging,
      isCurrentLocked: this.lockedRings[this.levelIndex],
      particles: this.particles,
      ringAngles: this.ringAngles,
    });
  }

  getLevel(): LevelDef {
    return LEVELS[this.levelIndex];
  }

  getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      ringCount: LEVELS.length,
      lockedCount: this.lockedRings.filter(Boolean).length,
      currentValue: this.currentValue,
      targetValue: this.getLevel().targetVal,
      isRingLocked: this.lockedRings[this.levelIndex],
      player: {
        dialValue: this.currentValue,
        ringIndex: this.levelIndex,
      },
    };
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  dispose(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }

  private syncUi(): void {
    this.hooks.onStateSync(this.getStateSnapshot(), this.getLevel(), {
      lockedRings: this.lockedRings,
      hintOpen: this.hintOpen,
      feedbackText: this.feedbackText,
      feedbackType: this.feedbackType,
      bestScore: Math.max(this.bestScore, this.score),
    });
  }
}
