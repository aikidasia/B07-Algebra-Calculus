import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { AudioController } from './audio';
import {
  buildDomeSlots,
  DEFAULT_SAVE,
  GLASS_SKIN_ORDER,
  GLASS_SKINS,
  TIERS,
} from './config';
import {
  areRadicalsExactEqual,
  evalRadical,
  formatRadicalText,
  formatRawDraftText,
} from './math/triangles';
import { DomeRenderer } from './render/domeRenderer';
import {
  DomePanelSlot,
  GameStateSnapshot,
  GlassSkinId,
  Radicand,
  RadicalExpr,
  SaveData,
  ScreenState,
} from './types';

const SAVE_KEY = 'apex_glass_architect_save_v1';

class ApexGlassGame {
  private renderer: DomeRenderer;
  private audio: AudioController;
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: ScreenState = 'title';
  private slots: DomePanelSlot[] = [];
  private activeIndex = 0;
  private blueprintSeed = 101;
  private score = 0;
  private streak = 0;
  private stress = 0; // 0..100
  private exactCuts = 0;
  private driftedCuts = 0;
  private tierHasDrift = false;
  private paused = false;

  // Animation & juice timers
  private time = 0;
  private shakeTime = 0;
  private shakeMag = 0;
  private lastCutFlash = 0;
  private lastCutExact = true;
  private feedbackTimer = 0;
  private lastFrameMs = 0;
  private rafId = 0;

  // Radical Stamp Builder Input State
  private draftNum = '';
  private draftRad: Radicand = 1;
  private useDen = false;
  private draftDen = '';
  private editingDen = false;

  // DOM Elements
  private elTitleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private elHudRoot = document.getElementById('hud-root') as HTMLDivElement;
  private elResultOverlay = document.getElementById('result-overlay') as HTMLDivElement;
  private elFeedbackBanner = document.getElementById('feedback-banner') as HTMLDivElement;
  private elGuidePanel = document.getElementById('guide-panel') as HTMLElement;
  private elGlassPopover = document.getElementById('glass-popover') as HTMLDivElement;

  private elTitleBestRow = document.getElementById('title-best-row') as HTMLDivElement;
  private elTitleBestScore = document.getElementById('title-best-score') as HTMLElement;
  private elTitlePristineCount = document.getElementById('title-pristine-count') as HTMLElement;

  private elHudTierName = document.getElementById('hud-tier-name') as HTMLElement;
  private elHudPanelCount = document.getElementById('hud-panel-count') as HTMLElement;
  private elHudStressPct = document.getElementById('hud-stress-pct') as HTMLElement;
  private elStressFill = document.getElementById('stress-bar-fill') as HTMLDivElement;
  private elStressTrack = document.getElementById('stress-bar-track') as HTMLDivElement;
  private elHudScore = document.getElementById('hud-score-val') as HTMLElement;
  private elHudStreak = document.getElementById('hud-streak-val') as HTMLElement;
  private elGlassDot = document.getElementById('glass-active-dot') as HTMLElement;
  private elGlassName = document.getElementById('glass-active-name') as HTMLElement;
  private elGlassOptions = document.getElementById('glass-options') as HTMLDivElement;

  private elCutterSlotLabel = document.getElementById('cutter-slot-label') as HTMLElement;
  private elCutterPrompt = document.getElementById('cutter-prompt-text') as HTMLElement;
  private elCutterPristineBadge = document.getElementById('cutter-pristine-badge') as HTMLElement;
  private elStampPreview = document.getElementById('stamp-expr-preview') as HTMLElement;
  private elStampPart = document.getElementById('stamp-part-indicator') as HTMLElement;
  private elBtnFracToggle = document.getElementById('btn-frac-toggle') as HTMLButtonElement;
  private elBtnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elMuteIcon = document.getElementById('mute-icon') as HTMLElement;

  private elModalEyebrow = document.getElementById('modal-eyebrow') as HTMLElement;
  private elModalHeading = document.getElementById('modal-heading') as HTMLElement;
  private elModalBody = document.getElementById('modal-body') as HTMLElement;
  private elModalUnlock = document.getElementById('modal-unlock') as HTMLDivElement;
  private elModalScore = document.getElementById('modal-stat-score') as HTMLElement;
  private elModalExact = document.getElementById('modal-stat-exact') as HTMLElement;
  private elModalStress = document.getElementById('modal-stat-stress') as HTMLElement;
  private elBtnModalPrimary = document.getElementById('btn-modal-primary') as HTMLButtonElement;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new DomeRenderer(canvas);
    this.audio = new AudioController();

    this.slots = buildDomeSlots(this.blueprintSeed, this.save.selectedSkin);
    // Light up a few showcase panels on the live title backdrop
    this.decorateTitleShowcase();

    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateSave();

    this.updateMuteUI();
    this.updateGlassUI();
    this.startLoop();
  }

  private decorateTitleShowcase(): void {
    // Showcase a partially luminous dome on the title screen
    for (let i = 0; i < this.slots.length; i++) {
      if (i < 9) {
        this.slots[i].status = 'exact';
        this.slots[i].installAnim = 1;
      } else if (i === 9) {
        this.slots[i].status = 'active';
      } else {
        this.slots[i].status = 'locked';
      }
    }
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        const unlocked: GlassSkinId[] = Array.isArray(raw.unlockedSkins)
          ? raw.unlockedSkins.filter((s): s is GlassSkinId => s in GLASS_SKINS)
          : ['cyan'];
        if (!unlocked.includes('cyan')) unlocked.unshift('cyan');
        const selected: GlassSkinId =
          raw.selectedSkin && unlocked.includes(raw.selectedSkin) ? raw.selectedSkin : 'cyan';

        this.save = {
          schemaVersion: 1,
          highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
          pristineTiersTotal: Number.isFinite(raw.pristineTiersTotal)
            ? Number(raw.pristineTiersTotal)
            : 0,
          unlockedSkins: unlocked,
          selectedSkin: selected,
          domesCompleted: Number.isFinite(raw.domesCompleted) ? Number(raw.domesCompleted) : 0,
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }

    if (this.save.highScore > 0 || this.save.pristineTiersTotal > 0) {
      this.elTitleBestRow.hidden = false;
      this.elTitleBestScore.textContent = String(this.save.highScore);
      this.elTitlePristineCount.textContent = String(this.save.pristineTiersTotal);
    }

    this.updateGlassUI();
    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12000, key: SAVE_KEY });
  }

  private persistSave(): void {
    this.save.highScore = Math.max(this.save.highScore, this.score);
    saveState(SAVE_KEY, this.save).catch(() => {});
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playTap();
      this.startNewBlueprint();
    });

    // Radical buttons
    document.querySelectorAll<HTMLButtonElement>('.btn-rad').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTap();
        const rad = Number(btn.dataset.rad) as Radicand;
        this.draftRad = rad;
        this.editingDen = false;
        this.updateStampUI();
      });
    });

    // Fraction toggle
    this.elBtnFracToggle.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playTap();
      if (!this.useDen) {
        this.useDen = true;
        this.editingDen = true;
      } else if (this.editingDen) {
        if (!this.draftDen) {
          this.useDen = false;
        }
        this.editingDen = false;
      } else {
        this.editingDen = true;
      }
      this.updateStampUI();
    });

    // Digit buttons
    document.querySelectorAll<HTMLButtonElement>('.btn-digit').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTap();
        this.appendDigit(btn.dataset.digit || '');
      });
    });

    document.getElementById('btn-clear')?.addEventListener('click', () => {
      this.audio.playTap();
      this.clearDraft();
    });

    document.getElementById('btn-back')?.addEventListener('click', () => {
      this.audio.playTap();
      this.backspaceDraft();
    });

    document.getElementById('btn-cut')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.handleSubmitExact();
    });

    document.getElementById('btn-approx')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.handleSubmitRoundedDemo();
    });

    this.elBtnGuide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playTap();
      this.toggleGuide();
    });

    document.getElementById('btn-close-guide')?.addEventListener('click', () => {
      this.audio.playTap();
      this.elGuidePanel.hidden = true;
      this.elBtnGuide.setAttribute('aria-pressed', 'false');
    });

    document.getElementById('btn-glass-picker')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playTap();
      const willOpen = this.elGlassPopover.hidden;
      this.elGlassPopover.hidden = !willOpen;
      if (willOpen) {
        this.elGuidePanel.hidden = true;
        this.elBtnGuide.setAttribute('aria-pressed', 'false');
      }
    });

    document.getElementById('btn-close-glass')?.addEventListener('click', () => {
      this.audio.playTap();
      this.elGlassPopover.hidden = true;
    });

    this.elBtnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteUI();
    });

    this.elBtnModalPrimary.addEventListener('click', () => {
      this.audio.playTap();
      this.handleModalPrimaryAction();
    });

    // Keyboard controls for crisp desktop play
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteUI();
        return;
      }

      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startNewBlueprint();
        return;
      }

      if (
        (this.screen === 'tier_complete' ||
          this.screen === 'victory' ||
          this.screen === 'gameover') &&
        e.key === 'Enter'
      ) {
        e.preventDefault();
        this.handleModalPrimaryAction();
        return;
      }

      if (this.screen !== 'playing') return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.playTap();
        this.appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        this.audio.playTap();
        this.backspaceDraft();
      } else if (e.key === 'Escape') {
        this.clearDraft();
        this.elGuidePanel.hidden = true;
        this.elGlassPopover.hidden = true;
      } else if (e.key === '/') {
        e.preventDefault();
        this.audio.playTap();
        this.useDen = true;
        this.editingDen = true;
        this.updateStampUI();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.audio.playTap();
        this.draftRad = this.draftRad === 1 ? 2 : this.draftRad === 2 ? 3 : 1;
        this.editingDen = false;
        this.updateStampUI();
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        this.toggleGuide();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.handleSubmitExact();
      }
    });
  }

  private startNewBlueprint(): void {
    this.blueprintSeed += 17;
    this.slots = buildDomeSlots(this.blueprintSeed, this.save.selectedSkin);
    this.activeIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.stress = 0;
    this.exactCuts = 0;
    this.driftedCuts = 0;
    this.tierHasDrift = false;
    this.screen = 'playing';

    this.elTitleOverlay.hidden = true;
    this.elResultOverlay.hidden = true;
    this.elHudRoot.hidden = false;
    this.elGuidePanel.hidden = true;
    this.elGlassPopover.hidden = true;

    this.clearDraft();
    this.updateHud();
    this.showFeedback('Exact ratios lock seamlessly. Begin Tier 1: Base Ring!', 'info');
  }

  private appendDigit(digit: string): void {
    if (this.editingDen && this.useDen) {
      if (this.draftDen.length < 2) {
        if (this.draftDen === '' && digit === '0') return;
        this.draftDen += digit;
      }
    } else {
      if (this.draftNum.length < 3) {
        if (this.draftNum === '' && digit === '0') return;
        this.draftNum += digit;
      }
    }
    this.updateStampUI();
  }

  private backspaceDraft(): void {
    if (this.editingDen && this.useDen) {
      if (this.draftDen.length > 0) {
        this.draftDen = this.draftDen.slice(0, -1);
      } else {
        this.useDen = false;
        this.editingDen = false;
      }
    } else if (this.draftNum.length > 0) {
      this.draftNum = this.draftNum.slice(0, -1);
    } else if (this.draftRad !== 1) {
      this.draftRad = 1;
    }
    this.updateStampUI();
  }

  private clearDraft(): void {
    this.draftNum = '';
    this.draftRad = 1;
    this.useDen = false;
    this.draftDen = '';
    this.editingDen = false;
    this.updateStampUI();
  }

  private buildDraftExpr(): RadicalExpr | null {
    if (this.draftNum === '' && this.draftRad === 1) return null;
    const num = this.draftNum === '' ? 1 : Number(this.draftNum);
    if (!Number.isFinite(num) || num <= 0) return null;
    let den = 1;
    if (this.useDen) {
      den = Number(this.draftDen);
      if (!Number.isFinite(den) || den <= 0) return null;
    }
    return { num, rad: this.draftRad, den };
  }

  private handleSubmitExact(): void {
    if (this.screen !== 'playing') return;
    const slot = this.slots[this.activeIndex];
    if (!slot) return;

    const expr = this.buildDraftExpr();
    if (!expr) {
      this.showFeedback('Enter a coefficient or radical before cutting.', 'warn');
      return;
    }

    this.audio.playCut();
    const isExact = areRadicalsExactEqual(expr, slot.problem.answerExpr);

    if (isExact) {
      this.applyExactCut(slot, expr);
    } else {
      const exactVal = evalRadical(slot.problem.answerExpr);
      const subVal = evalRadical(expr);
      const relErr = Math.abs(subVal - exactVal) / Math.max(0.01, exactVal);
      const mmDrift = Math.max(0.4, Math.round(Math.abs(subVal - exactVal) * 14 * 10) / 10);
      this.applyDriftedCut(
        slot,
        formatRadicalText(expr),
        relErr,
        `DRIFT ${mmDrift.toFixed(1)}mm — Exact was ${slot.exactLabel}`
      );
    }
  }

  private handleSubmitRoundedDemo(): void {
    if (this.screen !== 'playing') return;
    const slot = this.slots[this.activeIndex];
    if (!slot) return;

    this.audio.playCut();
    const exactVal = evalRadical(slot.problem.answerExpr);
    const rounded = Math.round(exactVal * 10) / 10;
    const mmDrift = Math.max(0.6, Math.round(Math.abs(rounded - exactVal) * 28 * 10) / 10 + 0.7);
    this.applyDriftedCut(
      slot,
      `≈${rounded.toFixed(1)}`,
      0.14,
      `ROUNDING DRIFT +${mmDrift.toFixed(1)}mm! Exact ${slot.exactLabel} prevents cracks.`
    );
  }

  private applyExactCut(slot: DomePanelSlot, submitted: RadicalExpr): void {
    slot.status = 'exact';
    slot.skinId = this.save.selectedSkin;
    slot.installAnim = 0;
    slot.submittedLabel = formatRadicalText(submitted);
    slot.driftAmount = 0;

    this.exactCuts++;
    this.streak++;
    const tierBonus = (slot.tierIndex + 1) * 50;
    const streakBonus = Math.min(250, (this.streak - 1) * 25);
    const points = 100 + tierBonus + streakBonus;
    this.score += points;

    // 3+ streak stabilizes structural stress slightly
    if (this.streak >= 3 && this.stress > 0) {
      this.stress = Math.max(0, this.stress - 5);
    }

    this.lastCutFlash = 1;
    this.lastCutExact = true;
    this.audio.playExact(this.streak);
    this.renderer.spawnExactBurst(slot);

    this.showFeedback(
      `EXACT LOCK ${slot.exactLabel}  +${points} pts${this.streak >= 3 ? ` • ${this.streak}x STREAK` : ''}`,
      'exact'
    );

    this.clearDraft();
    this.advanceAfterCut(slot.tierIndex);
  }

  private applyDriftedCut(
    slot: DomePanelSlot,
    submittedLabel: string,
    relErr: number,
    message: string
  ): void {
    slot.status = 'drifted';
    slot.skinId = this.save.selectedSkin;
    slot.installAnim = 0;
    slot.submittedLabel = submittedLabel;
    slot.driftAmount = Math.min(1, Math.max(0.28, relErr));
    slot.wobbleAmp = 2.6 + slot.driftAmount * 3.2;

    // Propagate sympathetic structural wobble to adjacent installed panels
    for (let i = Math.max(0, slot.index - 2); i < slot.index; i++) {
      this.slots[i].wobbleAmp = Math.max(this.slots[i].wobbleAmp, 1.4);
    }

    this.driftedCuts++;
    this.streak = 0;
    this.tierHasDrift = true;

    const stressAdded = Math.min(34, Math.max(22, Math.round(22 + relErr * 18)));
    this.stress = Math.min(100, this.stress + stressAdded);

    this.shakeTime = 0.36;
    this.shakeMag = 7;
    this.lastCutFlash = 1;
    this.lastCutExact = false;

    this.audio.playDrift();
    this.renderer.spawnDriftBurst(slot);
    this.showFeedback(`${message} (+${stressAdded}% Stress)`, 'drift');

    this.clearDraft();

    if (this.stress >= 100) {
      this.triggerStructuralCollapse();
      return;
    }

    this.advanceAfterCut(slot.tierIndex);
  }

  private advanceAfterCut(completedSlotTier: number): void {
    const nextIdx = this.activeIndex + 1;

    if (nextIdx >= this.slots.length) {
      // Entire Dome Apex Completed!
      this.handleTierCompleted(completedSlotTier, true);
      return;
    }

    const nextSlot = this.slots[nextIdx];
    this.activeIndex = nextIdx;
    nextSlot.status = 'active';

    if (nextSlot.tierIndex > completedSlotTier) {
      this.handleTierCompleted(completedSlotTier, false);
    } else {
      this.updateHud();
    }
  }

  private handleTierCompleted(tierIndex: number, isFinalApex: boolean): void {
    const tier = TIERS[tierIndex];
    const isPristine = !this.tierHasDrift;
    let newlyUnlockedSkin: GlassSkinId | null = null;

    if (isPristine) {
      this.score += 250 * (tierIndex + 1);
      this.save.pristineTiersTotal++;
      // Check for newly unlocked glowing glass skin
      for (const skinId of GLASS_SKIN_ORDER) {
        const def = GLASS_SKINS[skinId];
        if (
          this.save.pristineTiersTotal >= def.requiredPristineTiers &&
          !this.save.unlockedSkins.includes(skinId)
        ) {
          this.save.unlockedSkins.push(skinId);
          this.save.selectedSkin = skinId;
          newlyUnlockedSkin = skinId;
          // Upgrade existing exact panels to celebrate the newly unlocked glass!
          for (const s of this.slots) {
            if (s.status === 'exact') s.skinId = skinId;
          }
          break;
        }
      }
    }

    if (isFinalApex) {
      this.save.domesCompleted++;
      this.screen = 'victory';
      this.renderer.spawnApexCelebration(this.save.selectedSkin);
    } else {
      this.screen = 'tier_complete';
    }

    this.persistSave();
    this.updateGlassUI();
    this.updateHud();

    if (newlyUnlockedSkin) {
      this.audio.playUnlock();
    } else {
      this.audio.playTier();
    }

    // Configure modal
    this.elModalEyebrow.textContent = isFinalApex
      ? 'GEODESIC DOME COMPLETE'
      : `TIER ${tierIndex + 1} SEALED`;
    this.elModalHeading.textContent = isFinalApex
      ? 'APEX KEYSTONE LOCKED'
      : `${tier.shortName.toUpperCase()} COMPLETE`;

    this.elModalBody.textContent = isFinalApex
      ? isPristine
        ? 'Flawless geometric precision! All 21 panels converged at the apex with zero rounding error.'
        : 'The apex is sealed, though micro-drift left structural stress in the lower trusses. Try again for a 100% Pristine Dome!'
      : isPristine
      ? `Pristine ${tier.shortName}! Zero dimensional drift earned a +${250 * (tierIndex + 1)} precision bonus.`
      : `${tier.shortName} assembled with ${this.stress}% structural stress. Keep exact ratios sharp in the next tier!`;

    if (newlyUnlockedSkin) {
      const def = GLASS_SKINS[newlyUnlockedSkin];
      this.elModalUnlock.hidden = false;
      this.elModalUnlock.textContent = `NEW GLOWING GLASS UNLOCKED: ${def.name.toUpperCase()}`;
    } else {
      this.elModalUnlock.hidden = true;
    }

    this.elModalScore.textContent = String(this.score);
    const doneCount = this.slots.filter((s) => s.status === 'exact' || s.status === 'drifted').length;
    this.elModalExact.textContent = `${this.exactCuts} / ${doneCount}`;
    this.elModalStress.textContent = `${this.stress}%`;
    this.elBtnModalPrimary.textContent = isFinalApex ? 'BUILD NEW DOME' : 'NEXT TIER';
    this.elResultOverlay.hidden = false;
  }

  private triggerStructuralCollapse(): void {
    this.screen = 'gameover';
    this.audio.playCollapse();
    this.persistSave();
    this.updateHud();

    this.elModalEyebrow.textContent = 'STRUCTURAL STRESS 100%';
    this.elModalHeading.textContent = 'TRUSS FRACTURE';
    this.elModalBody.textContent =
      'Cumulative rounding drift warped the geodesic truss beyond tolerance. Use exact √2 and √3 radical ratios so every facet locks flush.';
    this.elModalUnlock.hidden = true;
    this.elModalScore.textContent = String(this.score);
    const doneCount = this.slots.filter((s) => s.status === 'exact' || s.status === 'drifted').length;
    this.elModalExact.textContent = `${this.exactCuts} / ${doneCount}`;
    this.elModalStress.textContent = '100%';
    this.elBtnModalPrimary.textContent = 'REBUILD DOME';
    this.elResultOverlay.hidden = false;
  }

  private handleModalPrimaryAction(): void {
    this.elResultOverlay.hidden = true;
    if (this.screen === 'tier_complete') {
      this.tierHasDrift = false;
      this.screen = 'playing';
      this.updateHud();
      const nextTier = TIERS[this.slots[this.activeIndex]?.tierIndex ?? 0];
      this.showFeedback(`Advancing to ${nextTier.name}: ${nextTier.subtitle}`, 'info');
    } else {
      this.startNewBlueprint();
    }
  }

  private toggleGuide(): void {
    const willOpen = this.elGuidePanel.hidden;
    this.elGuidePanel.hidden = !willOpen;
    this.elBtnGuide.setAttribute('aria-pressed', String(willOpen));
    if (willOpen) {
      this.elGlassPopover.hidden = true;
    }
  }

  private showFeedback(msg: string, tone: 'exact' | 'drift' | 'warn' | 'info'): void {
    this.elFeedbackBanner.textContent = msg;
    this.elFeedbackBanner.className = `feedback-banner feedback-banner--${tone}`;
    this.elFeedbackBanner.hidden = false;
    this.feedbackTimer = 3.2;
  }

  private updateHud(): void {
    const activeSlot = this.slots[this.activeIndex];
    const tierIdx = activeSlot ? activeSlot.tierIndex : TIERS.length - 1;
    const tier = TIERS[tierIdx];

    const completed = this.slots.filter((s) => s.status === 'exact' || s.status === 'drifted').length;
    this.elHudTierName.textContent = tier.name;
    this.elHudPanelCount.textContent = `${completed} / ${this.slots.length}`;
    this.elHudScore.textContent = String(this.score);
    this.elHudStreak.textContent = `${this.streak}x`;

    this.elHudStressPct.textContent = `${this.stress}%`;
    this.elStressFill.style.width = `${this.stress}%`;
    this.elStressTrack.setAttribute('aria-valuenow', String(this.stress));
    this.elStressFill.dataset.level =
      this.stress >= 70 ? 'critical' : this.stress >= 35 ? 'warn' : 'safe';

    if (activeSlot) {
      this.elCutterSlotLabel.textContent = `PANEL ${activeSlot.index + 1} • ${activeSlot.problem.kind}`;
      this.elCutterPrompt.textContent = activeSlot.problem.promptText;
    }

    this.elCutterPristineBadge.textContent = this.tierHasDrift ? 'DRIFTED' : 'PRISTINE';
    this.elCutterPristineBadge.dataset.state = this.tierHasDrift ? 'drifted' : 'pristine';

    this.updateStampUI();
  }

  private updateStampUI(): void {
    const text = formatRawDraftText(this.draftNum, this.draftRad, this.useDen, this.draftDen);
    if (!text) {
      this.elStampPreview.innerHTML = '<span class="stamp-placeholder">Tap digits or &radic;</span>';
    } else {
      this.elStampPreview.textContent = text;
    }

    this.elStampPart.textContent =
      this.useDen && this.editingDen ? 'EDITING DENOMINATOR' : 'NUMERATOR / RADICAL';

    document.querySelectorAll<HTMLButtonElement>('.btn-rad').forEach((btn) => {
      const r = Number(btn.dataset.rad);
      btn.classList.toggle('is-active', r === this.draftRad);
    });

    this.elBtnFracToggle.classList.toggle('is-active', this.useDen);
  }

  private updateGlassUI(): void {
    const activeDef = GLASS_SKINS[this.save.selectedSkin];
    this.elGlassDot.style.background = activeDef.dotColor;
    this.elGlassDot.style.boxShadow = `0 0 8px ${activeDef.dotColor}`;
    this.elGlassName.textContent = activeDef.shortName;

    this.elGlassOptions.innerHTML = '';
    for (const skinId of GLASS_SKIN_ORDER) {
      const def = GLASS_SKINS[skinId];
      const unlocked = this.save.unlockedSkins.includes(skinId);
      const selected = this.save.selectedSkin === skinId;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `glass-option${selected ? ' is-selected' : ''}${!unlocked ? ' is-locked' : ''}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span class="glass-dot" style="background:${def.dotColor};box-shadow:0 0 8px ${def.dotColor}"></span>
        <span class="glass-option__meta">
          <strong>${def.name}</strong>
          <small>${unlocked ? (selected ? 'Active Glass' : 'Tap to Equip') : def.unlockRequirement}</small>
        </span>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          this.audio.playTap();
          this.save.selectedSkin = skinId;
          for (const s of this.slots) {
            if (s.status === 'exact') s.skinId = skinId;
          }
          this.persistSave();
          this.updateGlassUI();
          this.elGlassPopover.hidden = true;
        });
      }
      this.elGlassOptions.appendChild(btn);
    }
  }

  private updateMuteUI(): void {
    const muted = this.audio.isMuted();
    this.elBtnMute.setAttribute('aria-pressed', String(muted));
    this.elMuteIcon.textContent = muted ? '✕' : '♫';
    this.elBtnMute.classList.toggle('is-muted', muted);
  }

  private stepSimulation(dt: number): void {
    this.time += dt;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }
    if (this.lastCutFlash > 0) {
      this.lastCutFlash = Math.max(0, this.lastCutFlash - dt * 2.5);
    }
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        this.elFeedbackBanner.hidden = true;
      }
    }

    for (const slot of this.slots) {
      if ((slot.status === 'exact' || slot.status === 'drifted') && slot.installAnim < 1) {
        slot.installAnim = Math.min(1, slot.installAnim + dt * 4.5);
      }
    }

    this.renderer.updateEffects(dt);
  }

  private renderFrame(): void {
    this.renderer.render({
      screen: this.screen,
      slots: this.slots,
      activeIndex: this.activeIndex,
      stress: this.stress,
      selectedSkin: this.save.selectedSkin,
      time: this.time,
      shakeTime: this.shakeTime,
      shakeMag: this.shakeMag,
      lastCutFlash: this.lastCutFlash,
      lastCutExact: this.lastCutExact,
    });
  }

  private startLoop(): void {
    const tick = (nowMs: number) => {
      if (this.lastFrameMs === 0) this.lastFrameMs = nowMs;
      const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
      this.lastFrameMs = nowMs;

      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getSnapshot(): GameStateSnapshot {
    const active = this.slots[this.activeIndex];
    const pos = this.renderer.getActivePanelScreenPos(active);
    const completed = this.slots.filter((s) => s.status === 'exact' || s.status === 'drifted').length;
    const normalizedScreen =
      this.screen === 'title'
        ? 'title'
        : this.screen === 'gameover'
        ? 'gameover'
        : 'playing';

    return {
      screen: normalizedScreen,
      score: this.score,
      lives: Math.max(0, Math.ceil((100 - this.stress) / 25)),
      streak: this.streak,
      stress: this.stress,
      tierIndex: active ? active.tierIndex : TIERS.length - 1,
      activePanelIndex: this.activeIndex,
      panelsCompleted: completed,
      totalPanels: this.slots.length,
      exactCuts: this.exactCuts,
      driftedCuts: this.driftedCuts,
      selectedSkin: this.save.selectedSkin,
      unlockedSkins: [...this.save.unlockedSkins],
      player: {
        x: Math.round(pos.x),
        y: Math.round(pos.y),
        targetAnswer: active ? active.exactLabel : '',
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.renderFrame();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      submitExactForTest(): void {
        const slot = self.slots[self.activeIndex];
        if (!slot || self.screen !== 'playing') return;
        self.applyExactCut(slot, slot.problem.answerExpr);
      },
      submitApproxForTest(): void {
        self.handleSubmitRoundedDemo();
      },
    };
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  new ApexGlassGame();
}

boot();
