import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { OrbitalAudio } from './audio';
import { BlueprintRenderer } from './graphRenderer';
import {
  applyCardToTransform,
  cloneTransform,
  evaluateAlignment,
  formatFormula,
  formatNum,
  IDENTITY_TRANSFORM,
  isCardActive,
  TIERS,
} from './levels';
import type {
  AlignmentMetrics,
  SaveData,
  ScreenState,
  TierConfig,
  TransformCard,
  TransformState,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestTierUnlocked: 0,
  bestScore: 0,
  completedTiers: [],
};

class OrbitalCurveAlignGame {
  private screen: ScreenState = 'title';
  private tierIndex = 0;
  private score = 0;
  private movesInTier = 0;
  private currentTransform: TransformState = cloneTransform(IDENTITY_TRANSFORM);
  private displayTransform: TransformState = cloneTransform(IDENTITY_TRANSFORM);
  private alignment: AlignmentMetrics;
  private showBaseFn = true;
  private hoveredX: number | null = null;
  private paused = false;
  private time = 0;
  private transmitProgress = 0;
  private finaleProgress = 0;
  private focusedCardIdx = 0;
  private gamepadActive = false;
  private prevGamepadButtons: boolean[] = [];
  private prevGamepadAxisX = 0;

  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private audio = new OrbitalAudio();
  private renderer!: BlueprintRenderer;
  private rafId = 0;
  private lastTs = 0;

  // DOM elements
  private titleOverlay!: HTMLElement;
  private gameplayShell!: HTMLElement;
  private finaleOverlay!: HTMLElement;
  private graphCanvas!: HTMLCanvasElement;
  private bgCanvas!: HTMLCanvasElement;
  private finaleCanvas!: HTMLCanvasElement;
  private bgRenderer!: BlueprintRenderer;
  private finaleRenderer!: BlueprintRenderer;

  private tierBadgeEl!: HTMLElement;
  private tierTitleEl!: HTMLElement;
  private tierBriefingEl!: HTMLElement;
  private tierPipsEl!: HTMLElement;
  private scoreEl!: HTMLElement;
  private formulaDisplayEl!: HTMLElement;
  private baseFnLabelEl!: HTMLElement;
  private deviationValueEl!: HTMLElement;
  private deviationBarEl!: HTMLElement;
  private diagnosticEl!: HTMLElement;
  private tableBodyEl!: HTMLElement;
  private insideDeckEl!: HTMLElement;
  private outsideDeckEl!: HTMLElement;
  private transmitBtn!: HTMLButtonElement;
  private toggleBaseBtn!: HTMLButtonElement;
  private resetBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;
  private finaleScoreEl!: HTMLElement;
  private finaleBestEl!: HTMLElement;

  constructor() {
    this.alignment = evaluateAlignment(this.getTier(), this.currentTransform);
  }

  private getTier(): TierConfig {
    return TIERS[Math.max(0, Math.min(TIERS.length - 1, this.tierIndex))];
  }

  async init(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    this.bindDom();
    this.renderer = new BlueprintRenderer(this.graphCanvas);
    this.bgRenderer = new BlueprintRenderer(this.bgCanvas);
    this.finaleRenderer = new BlueprintRenderer(this.finaleCanvas);

    await this.audio.init();
    this.updateMuteButton();

    // Hydrate saved progression defensively
    try {
      const raw = await loadState<Partial<SaveData>>('orbital_save_v1', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          schemaVersion: 1,
          highestTierUnlocked: Number.isFinite(raw.highestTierUnlocked)
            ? Math.max(0, Math.min(TIERS.length - 1, Number(raw.highestTierUnlocked)))
            : 0,
          bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Number(raw.bestScore)) : 0,
          completedTiers: Array.isArray(raw.completedTiers) ? raw.completedTiers : [],
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    registerAutoSave(() => this.saveData, { intervalMs: 15000, key: 'orbital_save_v1' });

    this.attachEvents();
    this.exposeWindowHandle();
    this.renderAllUi();
    this.updateScreens();

    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private bindDom(): void {
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.gameplayShell = document.getElementById('gameplay-shell')!;
    this.finaleOverlay = document.getElementById('finale-overlay')!;

    this.bgCanvas = document.getElementById('title-bg-canvas') as HTMLCanvasElement;
    this.graphCanvas = document.getElementById('graph-canvas') as HTMLCanvasElement;
    this.finaleCanvas = document.getElementById('finale-canvas') as HTMLCanvasElement;

    this.tierBadgeEl = document.getElementById('tier-badge')!;
    this.tierTitleEl = document.getElementById('tier-title')!;
    this.tierBriefingEl = document.getElementById('tier-briefing')!;
    this.tierPipsEl = document.getElementById('tier-pips')!;
    this.scoreEl = document.getElementById('hud-score')!;
    this.formulaDisplayEl = document.getElementById('formula-display')!;
    this.baseFnLabelEl = document.getElementById('base-fn-label')!;
    this.deviationValueEl = document.getElementById('deviation-value')!;
    this.deviationBarEl = document.getElementById('deviation-bar-fill')!;
    this.diagnosticEl = document.getElementById('diagnostic-banner')!;
    this.tableBodyEl = document.getElementById('telemetry-table-body')!;
    this.insideDeckEl = document.getElementById('inside-deck')!;
    this.outsideDeckEl = document.getElementById('outside-deck')!;

    this.transmitBtn = document.getElementById('transmit-btn') as HTMLButtonElement;
    this.toggleBaseBtn = document.getElementById('toggle-base-btn') as HTMLButtonElement;
    this.resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

    this.finaleScoreEl = document.getElementById('finale-score')!;
    this.finaleBestEl = document.getElementById('finale-best')!;
  }

  private attachEvents(): void {
    const startBtn = document.getElementById('start-btn');
    startBtn?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.startGame();
    });

    const replayBtn = document.getElementById('replay-btn');
    replayBtn?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.startGame();
    });

    // Unlock audio on first pointer interaction anywhere
    const firstGesture = () => {
      this.audio.unlockAndStartBgm();
      window.removeEventListener('pointerdown', firstGesture);
    };
    window.addEventListener('pointerdown', firstGesture);

    this.transmitBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.tryTransmit();
    });

    this.toggleBaseBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.showBaseFn = !this.showBaseFn;
      this.toggleBaseBtn.classList.toggle('active', this.showBaseFn);
      this.toggleBaseBtn.textContent = this.showBaseFn ? 'f(x): ON' : 'f(x): OFF';
      this.audio.playCardApply(true);
    });

    this.resetBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.resetCurrentTransform();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    // Graph canvas pointer hover -> highlight nearest sample X
    this.graphCanvas.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing') return;
      const tier = this.getTier();
      const mathX = this.renderer.screenToMathX(e.clientX, tier);
      if (mathX === null) {
        this.setHoveredX(null);
        return;
      }
      let bestX: number | null = null;
      let bestDist = 0.55;
      for (const sx of tier.sampleX) {
        const d = Math.abs(sx - mathX);
        if (d < bestDist) {
          bestDist = d;
          bestX = sx;
        }
      }
      this.setHoveredX(bestX);
    });
    this.graphCanvas.addEventListener('pointerleave', () => this.setHoveredX(null));

    // Drag-and-drop card support onto the graph container or formula bar
    const dropZones = [this.graphCanvas, this.formulaDisplayEl];
    for (const zone of dropZones) {
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('drop-active');
      });
      zone.addEventListener('dragleave', () => {
        zone.classList.remove('drop-active');
      });
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drop-active');
        const cardId = e.dataTransfer?.getData('text/plain');
        if (cardId) {
          this.audio.unlockAndStartBgm();
          this.applyCardById(cardId);
        }
      });
    }

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        const card = this.getTier().cards[idx];
        if (card) {
          this.audio.unlockAndStartBgm();
          this.applyCardById(card.id);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        const tier = this.getTier();
        const card = tier.cards.find((c) => c.domain === 'inside' && c.value > 0) ?? tier.cards[0];
        if (card) {
          this.audio.unlockAndStartBgm();
          this.applyCardById(card.id);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        const tier = this.getTier();
        const card = tier.cards.find((c) => c.domain === 'inside' && c.value < 0) ?? tier.cards[0];
        if (card) {
          this.audio.unlockAndStartBgm();
          this.applyCardById(card.id);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        const tier = this.getTier();
        const card = tier.cards.find((c) => c.domain === 'outside' && c.value > 0) ?? tier.cards[tier.cards.length - 1];
        if (card) {
          this.audio.unlockAndStartBgm();
          this.applyCardById(card.id);
        }
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        const tier = this.getTier();
        const card = tier.cards.find((c) => c.domain === 'outside' && c.value < 0) ?? tier.cards[tier.cards.length - 1];
        if (card) {
          this.audio.unlockAndStartBgm();
          this.applyCardById(card.id);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        this.resetCurrentTransform();
      } else if (e.key === 'f' || e.key === 'F') {
        this.toggleBaseBtn.click();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.tryTransmit();
      }
    });

    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.bgRenderer.resize();
      this.finaleRenderer.resize();
    });
  }

  private setHoveredX(x: number | null): void {
    if (this.hoveredX === x) return;
    this.hoveredX = x;
    const rows = this.tableBodyEl.querySelectorAll<HTMLTableRowElement>('tr[data-x]');
    rows.forEach((tr) => {
      const rx = Number(tr.dataset.x);
      tr.classList.toggle('row-hover', x !== null && Math.abs(rx - x) < 0.01);
    });
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? 'SFX: MUTED' : 'SFX: ON';
    this.muteBtn.classList.toggle('muted', muted);
  }

  startGame(): void {
    this.tierIndex = 0;
    this.score = 0;
    this.screen = 'playing';
    this.finaleProgress = 0;
    this.loadTier(0);
    this.updateScreens();
    this.audio.playCardApply(true);
  }

  private loadTier(index: number): void {
    this.tierIndex = Math.max(0, Math.min(TIERS.length - 1, index));
    this.movesInTier = 0;
    this.transmitProgress = 0;
    this.focusedCardIdx = 0;
    this.currentTransform = cloneTransform(IDENTITY_TRANSFORM);
    this.displayTransform = cloneTransform(IDENTITY_TRANSFORM);
    this.alignment = evaluateAlignment(this.getTier(), this.currentTransform);
    this.renderAllUi();
  }

  private resetCurrentTransform(): void {
    if (this.screen !== 'playing') return;
    this.currentTransform = cloneTransform(IDENTITY_TRANSFORM);
    this.alignment = evaluateAlignment(this.getTier(), this.currentTransform);
    this.audio.playCardRemove();
    this.renderDynamicUi();
  }

  applyCardById(cardId: string): void {
    if (this.screen !== 'playing') return;
    const tier = this.getTier();
    const card = tier.cards.find((c) => c.id === cardId);
    if (!card) return;

    const prevDeviation = this.alignment.totalDeviation;
    const wasAligned = this.alignment.isAligned;

    const { next, activated } = applyCardToTransform(this.currentTransform, card);
    this.currentTransform = next;
    this.movesInTier++;
    this.alignment = evaluateAlignment(tier, this.currentTransform);

    if (activated) {
      this.audio.playCardApply(card.domain === 'inside');
      if (this.alignment.isAligned && !wasAligned) {
        this.audio.playLockReady();
        navigator.vibrate?.(20);
      } else {
        this.audio.playMorphHum(this.alignment.totalDeviation < prevDeviation);
      }
    } else {
      this.audio.playCardRemove();
    }

    this.renderDynamicUi();
  }

  solveCurrentTier(): void {
    if (this.screen !== 'playing') return;
    const tier = this.getTier();
    this.currentTransform = cloneTransform(tier.target);
    this.alignment = evaluateAlignment(tier, this.currentTransform);
    this.audio.playLockReady();
    this.renderDynamicUi();
  }

  tryTransmit(): void {
    if (this.screen !== 'playing') return;
    if (!this.alignment.isAligned) {
      this.audio.playError();
      this.transmitBtn.classList.remove('shake');
      void this.transmitBtn.offsetWidth;
      this.transmitBtn.classList.add('shake');
      return;
    }

    this.screen = 'transmitting';
    this.transmitProgress = 0.001;
    this.audio.playTransmit();
    navigator.vibrate?.([15, 30, 25]);

    // Calculate tier score (base 250 + efficiency bonus)
    const tierBonus = Math.max(50, 250 - Math.max(0, this.movesInTier - 3) * 20);
    this.score += tierBonus;
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
    if (!this.saveData.completedTiers.includes(this.getTier().id)) {
      this.saveData.completedTiers.push(this.getTier().id);
    }
    this.saveData.highestTierUnlocked = Math.max(
      this.saveData.highestTierUnlocked,
      Math.min(TIERS.length - 1, this.tierIndex + 1),
    );
    void saveState('orbital_save_v1', this.saveData);

    this.transmitBtn.textContent = 'BEAMING TELEMETRY...';
    this.transmitBtn.disabled = true;
    this.scoreEl.textContent = String(this.score);
  }

  private finishTransmit(): void {
    if (this.tierIndex + 1 < TIERS.length) {
      this.screen = 'playing';
      this.loadTier(this.tierIndex + 1);
      this.updateScreens();
    } else {
      this.screen = 'finale';
      this.finaleProgress = 0;
      this.finaleScoreEl.textContent = String(this.score);
      this.finaleBestEl.textContent = String(this.saveData.bestScore);
      this.updateScreens();
      this.audio.playFinaleFanfare();
    }
  }

  private updateScreens(): void {
    this.titleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.gameplayShell.classList.toggle(
      'hidden',
      this.screen !== 'playing' && this.screen !== 'transmitting',
    );
    this.finaleOverlay.classList.toggle('hidden', this.screen !== 'finale');

    this.renderer.resize();
    this.bgRenderer.resize();
    this.finaleRenderer.resize();
  }

  private renderAllUi(): void {
    const tier = this.getTier();
    this.tierBadgeEl.textContent = `TIER ${tier.id}/${TIERS.length} · ${tier.sectorCode}`;
    this.tierTitleEl.textContent = tier.title;
    this.tierBriefingEl.textContent = tier.briefing;
    this.baseFnLabelEl.textContent = `Base ${tier.baseFn.formulaText}`;

    // Render tier pips
    this.tierPipsEl.innerHTML = '';
    TIERS.forEach((t, idx) => {
      const pip = document.createElement('button');
      pip.type = 'button';
      pip.className = 'tier-pip';
      pip.title = `Tier ${t.id}: ${t.title}`;
      pip.textContent = String(t.id);
      if (idx === this.tierIndex) pip.classList.add('current');
      else if (idx < this.tierIndex || this.saveData.completedTiers.includes(t.id)) {
        pip.classList.add('done');
      }
      pip.addEventListener('click', () => {
        if (this.screen === 'playing') {
          this.audio.unlockAndStartBgm();
          this.loadTier(idx);
        }
      });
      this.tierPipsEl.appendChild(pip);
    });

    // Build card buttons
    this.buildCardDecks(tier);
    this.renderDynamicUi();
  }

  private buildCardDecks(tier: TierConfig): void {
    this.insideDeckEl.innerHTML = '';
    this.outsideDeckEl.innerHTML = '';

    tier.cards.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `transform-card ${card.domain === 'inside' ? 'card-inside' : 'card-outside'}`;
      btn.dataset.cardId = card.id;
      btn.draggable = true;
      btn.innerHTML = `
        <span class="card-key">${idx + 1}</span>
        <span class="card-formula">${card.label}</span>
        <span class="card-tag">${card.sublabel}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.applyCardById(card.id);
      });
      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', card.id);
      });

      if (card.domain === 'inside') {
        this.insideDeckEl.appendChild(btn);
      } else {
        this.outsideDeckEl.appendChild(btn);
      }
    });
  }

  private renderDynamicUi(): void {
    const tier = this.getTier();
    const m = this.alignment;

    this.scoreEl.textContent = String(this.score);
    this.formulaDisplayEl.textContent = formatFormula(this.currentTransform);
    this.formulaDisplayEl.classList.toggle('locked', m.isAligned);

    // Deviation meter
    this.deviationValueEl.textContent = m.isAligned
      ? '0.00 · LOCKED'
      : `${m.totalDeviation.toFixed(2)} / ≤ ${tier.errorBudget.toFixed(2)}`;
    const accuracyPct = m.isAligned
      ? 100
      : Math.max(4, Math.min(96, Math.round(100 / (1 + m.totalDeviation * 0.28))));
    this.deviationBarEl.style.width = `${accuracyPct}%`;
    this.deviationBarEl.classList.toggle('locked', m.isAligned);
    this.deviationBarEl.classList.toggle('warn', m.diagnosticKind === 'warn');

    // Diagnostic telemetry banner
    this.diagnosticEl.textContent = m.diagnostic;
    this.diagnosticEl.dataset.kind = m.diagnosticKind;

    // Update numeric table rows
    this.tableBodyEl.innerHTML = '';
    for (const row of m.rows) {
      const tr = document.createElement('tr');
      tr.dataset.x = String(row.x);
      tr.className = row.matched ? 'row-match' : 'row-mismatch';
      if (this.hoveredX !== null && Math.abs(this.hoveredX - row.x) < 0.01) {
        tr.classList.add('row-hover');
      }
      tr.innerHTML = `
        <td class="col-x">${formatNum(row.x)}</td>
        <td class="col-base">${formatNum(row.baseY)}</td>
        <td class="col-ghost">${formatNum(row.ghostY)}</td>
        <td class="col-target">${formatNum(row.targetY)}</td>
        <td class="col-status">${row.matched ? 'LOCK' : `Δ${formatNum(row.diff)}`}</td>
      `;
      tr.addEventListener('pointerenter', () => this.setHoveredX(row.x));
      tr.addEventListener('pointerleave', () => this.setHoveredX(null));
      this.tableBodyEl.appendChild(tr);
    }

    // Update card active states
    const cards = document.querySelectorAll<HTMLButtonElement>('.transform-card');
    cards.forEach((el, idx) => {
      const card = tier.cards.find((c) => c.id === el.dataset.cardId);
      if (!card) return;
      el.classList.toggle('active', isCardActive(this.currentTransform, card));
      el.classList.toggle('gamepad-focus', this.gamepadActive && idx === this.focusedCardIdx);
    });

    // Transmit CTA button
    this.transmitBtn.disabled = false;
    this.transmitBtn.classList.toggle('ready', m.isAligned);
    this.transmitBtn.textContent = m.isAligned
      ? 'LOCK-ON · TRANSMIT DATA'
      : `ALIGN CURVE (${m.matchedCount}/${m.totalRows} ROWS)`;

    this.syncWindowState();
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number) =>
      Boolean(pressed[idx] && !this.prevGamepadButtons[idx]);

    if (pressed.some(Boolean) || Math.abs(pad.axes[0] ?? 0) > 0.65) {
      this.gamepadActive = true;
    }

    if (this.screen === 'title' && (justPressed(0) || justPressed(9))) {
      this.audio.unlockAndStartBgm();
      this.startGame();
    } else if (this.screen === 'playing') {
      const tier = this.getTier();
      const axisX = pad.axes[0] ?? 0;
      const moveRight = justPressed(15) || (axisX > 0.65 && this.prevGamepadAxisX <= 0.65);
      const moveLeft = justPressed(14) || (axisX < -0.65 && this.prevGamepadAxisX >= -0.65);
      if (moveRight) {
        this.focusedCardIdx = (this.focusedCardIdx + 1) % tier.cards.length;
        this.renderDynamicUi();
      } else if (moveLeft) {
        this.focusedCardIdx =
          (this.focusedCardIdx - 1 + tier.cards.length) % tier.cards.length;
        this.renderDynamicUi();
      }
      if (justPressed(0)) {
        const card = tier.cards[this.focusedCardIdx];
        if (card) this.applyCardById(card.id);
      }
      if (justPressed(1)) {
        this.resetCurrentTransform();
      }
      if (justPressed(2) || justPressed(9)) {
        this.tryTransmit();
      }
      this.prevGamepadAxisX = axisX;
    }

    this.prevGamepadButtons = pressed;
  }

  private step(dt: number): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this.time += clampedDt;

    // Smoothly interpolate ghost curve display parameters
    const alpha = 1 - Math.exp(-12 * clampedDt);
    this.displayTransform.hShift +=
      (this.currentTransform.hShift - this.displayTransform.hShift) * alpha;
    this.displayTransform.hFlip = (this.displayTransform.hFlip +
      (this.currentTransform.hFlip - this.displayTransform.hFlip) * alpha) as 1 | -1;
    this.displayTransform.hScale +=
      (this.currentTransform.hScale - this.displayTransform.hScale) * alpha;
    this.displayTransform.vShift +=
      (this.currentTransform.vShift - this.displayTransform.vShift) * alpha;
    this.displayTransform.vFlip = (this.displayTransform.vFlip +
      (this.currentTransform.vFlip - this.displayTransform.vFlip) * alpha) as 1 | -1;
    this.displayTransform.vScale +=
      (this.currentTransform.vScale - this.displayTransform.vScale) * alpha;

    if (this.screen === 'transmitting') {
      this.transmitProgress += clampedDt * 1.15;
      if (this.transmitProgress >= 1) {
        this.transmitProgress = 1;
        this.finishTransmit();
      }
    } else if (this.screen === 'finale') {
      this.finaleProgress = Math.min(1, this.finaleProgress + clampedDt * 0.38);
    }

    this.pollGamepad();
    this.draw();
    this.syncWindowState();
  }

  private draw(): void {
    const rc = {
      screen: this.screen,
      tier: this.getTier(),
      displayTransform: this.displayTransform,
      alignment: this.alignment,
      showBaseFn: this.showBaseFn,
      hoveredX: this.hoveredX,
      time: this.time,
      transmitProgress: this.transmitProgress,
      finaleProgress: this.finaleProgress,
    };

    if (this.screen === 'title') {
      this.bgRenderer.render(rc);
    } else if (this.screen === 'finale') {
      this.finaleRenderer.render(rc);
    } else {
      this.renderer.render(rc);
    }
  }

  private loop = (ts: number): void => {
    const dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    if (!this.paused) {
      this.step(dt);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private syncWindowState(): void {
    if (!window.game) return;
    const tier = this.getTier();
    window.game.state = {
      screen: this.screen,
      tierIndex: this.tierIndex,
      tierCount: TIERS.length,
      score: this.score,
      lives: 3,
      deviation: this.alignment.totalDeviation,
      errorBudget: tier.errorBudget,
      isAligned: this.alignment.isAligned,
      activeFormula: formatFormula(this.currentTransform),
      targetFormula: formatFormula(tier.target),
      player: {
        transform: cloneTransform(this.currentTransform),
        activeCardIds: tier.cards
          .filter((c) => isCardActive(this.currentTransform, c))
          .map((c) => c.id),
      },
    };
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        tierIndex: this.tierIndex,
        tierCount: TIERS.length,
        score: this.score,
        lives: 3,
        deviation: this.alignment.totalDeviation,
        errorBudget: this.getTier().errorBudget,
        isAligned: this.alignment.isAligned,
        activeFormula: formatFormula(this.currentTransform),
        targetFormula: formatFormula(this.getTier().target),
        player: {
          transform: cloneTransform(this.currentTransform),
          activeCardIds: [],
        },
      },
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
        this.lastTs = performance.now();
      },
      startGame: () => this.startGame(),
      applyCardById: (id: string) => this.applyCardById(id),
      solveCurrentTier: () => this.solveCurrentTier(),
      transmitTier: () => this.tryTransmit(),
    };
  }
}

const app = new OrbitalCurveAlignGame();
void app.init();
