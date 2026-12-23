import EventEmitter from 'eventemitter3';
import { LEVELS } from '../levels';
import type { BridgeLayout, GamePhase, LevelData, SlotState } from '../types';
import type { DeductionLink } from '../scenes/BridgeScene';
import type { GameAudio } from '../audio';

type TileKind = 'statement' | 'reason';

interface SelectedTile {
  kind: TileKind;
  id: string;
}

interface DragState {
  kind: TileKind;
  id: string;
  label: string;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
}

export interface OverlayCallbacks {
  onSyncBridge: (
    slotCount: number,
    slots: SlotState[],
    links: DeductionLink[],
    goldenAll?: boolean
  ) => void;
  onSnapFx: (slotIndex: number, hasLinks: boolean) => void;
  onWobble: (slotIndex: number) => void;
  onStartCaravanTest: (
    faultySlotIndex: number,
    handlers: {
      onSuccess: () => void;
      onCrumble: (faultySlot: number) => void;
      onResetComplete: () => void;
    }
  ) => void;
  onProgressChanged: (completedLevels: number[], score: number, currentLevel: number) => void;
}

export class OverlayController {
  private readonly bus: EventEmitter;
  private readonly audio: GameAudio;
  private readonly cb: OverlayCallbacks;

  public phase: GamePhase = 'title';
  public levelIndex = 0;
  public score = 0;
  public completedLevels: Set<number> = new Set();
  public slots: SlotState[] = [];

  private layout: BridgeLayout | null = null;
  private selected: SelectedTile | null = null;
  private drag: DragState | null = null;
  private bannerTimeout: number | null = null;
  private sceneReady = false;
  private faultySlotHighlight = -1;

  // DOM elements
  private topHud = document.getElementById('top-hud') as HTMLElement;
  private playfieldOverlay = document.getElementById('playfield-overlay') as HTMLElement;
  private workspaceTray = document.getElementById('workspace-tray') as HTMLElement;
  private archSlotsLayer = document.getElementById('arch-slots-layer') as HTMLElement;

  private levelPillsEl = document.getElementById('level-pills') as HTMLElement;
  private hudScoreVal = document.getElementById('hud-score-val') as HTMLElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private diagramTablet = document.getElementById('diagram-tablet') as HTMLElement;
  private btnToggleDiagram = document.getElementById('btn-toggle-diagram') as HTMLButtonElement;
  private levelNameLabel = document.getElementById('level-name-label') as HTMLElement;
  private diagramSvgWrap = document.getElementById('diagram-svg-wrap') as HTMLElement;
  private givenTextEl = document.getElementById('given-text') as HTMLElement;
  private proveTextEl = document.getElementById('prove-text') as HTMLElement;
  private statusBanner = document.getElementById('status-banner') as HTMLElement;

  private statementPool = document.getElementById('statement-pool') as HTMLElement;
  private reasonPool = document.getElementById('reason-pool') as HTMLElement;
  private btnTestBridge = document.getElementById('btn-test-bridge') as HTMLButtonElement;
  private trayActionHint = document.getElementById('tray-action-hint') as HTMLElement;
  private dragGhost = document.getElementById('drag-ghost') as HTMLElement;

  private titleModal = document.getElementById('title-modal') as HTMLElement;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;

  private resultModal = document.getElementById('result-modal') as HTMLElement;
  private resultTitle = document.getElementById('result-title') as HTMLElement;
  private resultSubtitle = document.getElementById('result-subtitle') as HTMLElement;
  private resultCompleted = document.getElementById('result-completed') as HTMLElement;
  private resultScore = document.getElementById('result-score') as HTMLElement;
  private btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
  private btnReplayLevel = document.getElementById('btn-replay-level') as HTMLButtonElement;

  constructor(bus: EventEmitter, audio: GameAudio, callbacks: OverlayCallbacks) {
    this.bus = bus;
    this.audio = audio;
    this.cb = callbacks;

    this.bindEvents();
    this.updateMuteLabel();

    this.bus.on('scene:ready', () => {
      this.sceneReady = true;
      this.btnStartGame.disabled = false;
      this.btnStartGame.textContent = 'Begin Building';
    });

    this.bus.on('bridge:layout', (layout: BridgeLayout) => {
      this.layout = layout;
      this.renderArchSlots();
    });
  }

  public hydrateProgress(completed: number[], score: number, currentLevel: number): void {
    this.completedLevels = new Set(completed.filter((i) => i >= 0 && i < LEVELS.length));
    this.score = Math.max(0, score);
    this.levelIndex = Math.min(LEVELS.length - 1, Math.max(0, currentLevel));
    this.hudScoreVal.textContent = String(this.score);
  }

  public startGame(): void {
    if (!this.sceneReady && this.phase === 'title') {
      // Allow starting even if called programmatically right at boot
      this.sceneReady = true;
    }
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.titleModal.classList.add('hidden');
    this.topHud.style.display = 'flex';
    this.playfieldOverlay.style.display = 'block';
    this.workspaceTray.style.display = 'grid';
    this.loadLevel(this.levelIndex);
  }

  public getCurrentLevel(): LevelData {
    return LEVELS[this.levelIndex];
  }

  public loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = this.getCurrentLevel();

    this.phase = 'building';
    this.selected = null;
    this.faultySlotHighlight = -1;
    this.resultModal.classList.add('hidden');

    this.slots = level.steps.map((_, idx) => ({
      slotIndex: idx,
      statementId: null,
      reasonId: null
    }));

    this.levelNameLabel.textContent = level.title;
    this.diagramSvgWrap.innerHTML = level.diagramSvg;
    this.givenTextEl.textContent = level.givenText;
    this.proveTextEl.textContent = level.proveText;
    this.hudScoreVal.textContent = String(this.score);

    this.renderLevelPills();
    this.renderWorkspaceTiles();
    this.syncBridgeToScene(false);
    this.renderArchSlots();
    this.updateTestButtonState();
    this.hideBanner();

    this.cb.onProgressChanged(Array.from(this.completedLevels), this.score, this.levelIndex);
  }

  public resetCurrentLevel(): void {
    if (this.phase === 'testing' || this.phase === 'crumbling') return;
    this.audio.play('clatter');
    this.loadLevel(this.levelIndex);
    this.showBanner('Marble blocks returned to your workspace.', 'info', 2200);
  }

  public autoSolve(): void {
    if (this.phase !== 'building') return;
    const level = this.getCurrentLevel();
    this.slots = level.steps.map((step, i) => ({
      slotIndex: i,
      statementId: step.id,
      reasonId: step.correctReasonId
    }));
    this.selected = null;
    this.faultySlotHighlight = -1;
    this.renderWorkspaceTiles();
    this.syncBridgeToScene(false);
    this.renderArchSlots();
    this.updateTestButtonState();
  }

  public showHint(): void {
    if (this.phase !== 'building') return;
    this.audio.play('click');
    const level = this.getCurrentLevel();

    // Clear previous hint glows
    this.clearTileHighlights();

    // 1. Find first empty statement slot and suggest a valid next statement
    for (let i = 0; i < this.slots.length; i++) {
      if (!this.slots[i].statementId) {
        const placedBefore = new Set(
          this.slots.slice(0, i).map((s) => s.statementId).filter(Boolean) as string[]
        );
        const alreadyPlaced = new Set(
          this.slots.map((s) => s.statementId).filter(Boolean) as string[]
        );
        const candidate = level.steps.find(
          (st) => !alreadyPlaced.has(st.id) && st.prereqs.every((p) => placedBefore.has(p))
        );
        if (candidate) {
          const el = this.statementPool.querySelector(`[data-tile-id="${candidate.id}"]`);
          el?.classList.add('hint-glow');
          this.showBanner(`Hint (Slot ${i + 1}): ${candidate.hintText}`, 'hint', 4200);
          return;
        }
      }
    }

    // 2. Otherwise find first slot with missing or incorrect reason keystone
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (!slot.statementId) continue;
      const step = level.steps.find((s) => s.id === slot.statementId);
      if (!step) continue;
      if (slot.reasonId !== step.correctReasonId) {
        const el = this.reasonPool.querySelector(`[data-tile-id="${step.correctReasonId}"]`);
        el?.classList.add('hint-glow');
        this.showBanner(`Hint (Slot ${i + 1} Reason): ${step.hintText}`, 'hint', 4400);
        return;
      }
    }

    this.showBanner('Your proof looks solid — press Test Bridge to send the caravan!', 'success', 3000);
  }

  public triggerTestBridge(): void {
    if (this.phase !== 'building') return;
    if (!this.areAllSlotsFilled()) return;

    this.phase = 'testing';
    this.selected = null;
    this.faultySlotHighlight = -1;
    this.btnTestBridge.disabled = true;
    this.btnTestBridge.classList.remove('ready-pulse');
    this.renderArchSlots();

    const level = this.getCurrentLevel();
    // Validate every slot's Reason keystone against its placed Statement
    let faultySlotIndex = -1;
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      const step = level.steps.find((s) => s.id === slot.statementId);
      if (!step || slot.reasonId !== step.correctReasonId) {
        faultySlotIndex = i;
        break;
      }
    }

    this.audio.play('roll');
    this.showBanner('Caravan crossing — testing the strength of your proof...', 'info', 2500);

    this.cb.onStartCaravanTest(faultySlotIndex, {
      onSuccess: () => {
        this.handleCaravanSuccess();
      },
      onCrumble: (badSlot) => {
        this.phase = 'crumbling';
        this.faultySlotHighlight = badSlot;
        this.audio.play('crumble');
        const step = level.steps.find((s) => s.id === this.slots[badSlot]?.statementId);
        this.showBanner(
          `Arch crumbled at Step ${badSlot + 1}! "${step?.statement ?? 'This step'}" needs a different Reason keystone.`,
          'warn',
          3800
        );
        this.renderArchSlots();
      },
      onResetComplete: () => {
        // Return the faulty keystone (and any blocks from that failed segment) back to workspace with a clatter
        this.audio.play('clatter');
        if (this.faultySlotHighlight >= 0 && this.slots[this.faultySlotHighlight]) {
          this.slots[this.faultySlotHighlight].reasonId = null;
        }
        this.faultySlotHighlight = -1;
        this.phase = 'building';
        this.renderWorkspaceTiles();
        this.syncBridgeToScene(false);
        this.renderArchSlots();
        this.updateTestButtonState();
      }
    });
  }

  private handleCaravanSuccess(): void {
    this.audio.play('fanfare');
    const newlyCompleted = !this.completedLevels.has(this.levelIndex);
    this.completedLevels.add(this.levelIndex);
    if (newlyCompleted) {
      this.score += 250 + this.levelIndex * 50;
    } else {
      this.score += 50;
    }
    this.hudScoreVal.textContent = String(this.score);
    this.renderLevelPills();
    this.syncBridgeToScene(true);

    const allDone = this.completedLevels.size >= LEVELS.length;
    this.phase = allDone && this.levelIndex === LEVELS.length - 1 ? 'victory' : 'level_complete';
    this.cb.onProgressChanged(Array.from(this.completedLevels), this.score, this.levelIndex);

    this.showBanner('Proof Verified! The caravan crossed safely!', 'success', 2800);

    // Show classical victory modal
    this.resultCompleted.textContent = `${this.completedLevels.size} / ${LEVELS.length}`;
    this.resultScore.textContent = String(this.score);

    if (this.phase === 'victory') {
      this.resultTitle.textContent = 'Master of Reason!';
      this.resultSubtitle.textContent =
        'Every stone arch stands firm across the chasm. You have mastered all four geometric proofs!';
      this.btnNextLevel.textContent = 'Play Again from Bridge I';
    } else {
      const nextIdx = (this.levelIndex + 1) % LEVELS.length;
      this.resultTitle.textContent = `Bridge ${this.getCurrentLevel().roman} Proven!`;
      this.resultSubtitle.textContent = `Your deductive proof held the caravan's weight. Ready for ${LEVELS[nextIdx].title}?`;
      this.btnNextLevel.textContent = 'Next Proof Bridge';
    }

    this.resultModal.classList.remove('hidden');
  }

  private bindEvents(): void {
    this.btnStartGame.addEventListener('click', () => {
      if (this.btnStartGame.disabled) return;
      this.startGame();
    });

    this.btnHint.addEventListener('click', () => this.showHint());
    this.btnReset.addEventListener('click', () => this.resetCurrentLevel());
    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnToggleDiagram.addEventListener('click', () => {
      this.diagramTablet.classList.toggle('collapsed');
      this.btnToggleDiagram.textContent = this.diagramTablet.classList.contains('collapsed')
        ? 'Show'
        : 'Hide';
    });

    this.btnTestBridge.addEventListener('click', () => this.triggerTestBridge());

    this.btnNextLevel.addEventListener('click', () => {
      this.audio.play('click');
      const nextIndex = this.phase === 'victory' ? 0 : (this.levelIndex + 1) % LEVELS.length;
      this.loadLevel(nextIndex);
    });

    this.btnReplayLevel.addEventListener('click', () => {
      this.audio.play('click');
      this.loadLevel(this.levelIndex);
    });

    // Global pointer drag listeners for smooth mouse + touch drag-and-drop
    window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    window.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  private renderLevelPills(): void {
    this.levelPillsEl.innerHTML = '';
    for (const lvl of LEVELS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-pill';
      if (lvl.index === this.levelIndex) btn.classList.add('active');
      if (this.completedLevels.has(lvl.index)) btn.classList.add('completed');
      btn.textContent = lvl.roman;
      btn.title = lvl.title;
      btn.addEventListener('click', () => {
        if (this.phase === 'testing' || this.phase === 'crumbling') return;
        this.audio.play('click');
        this.loadLevel(lvl.index);
      });
      this.levelPillsEl.appendChild(btn);
    }
  }

  private renderWorkspaceTiles(): void {
    const level = this.getCurrentLevel();
    const placedStatements = new Set(this.slots.map((s) => s.statementId).filter(Boolean));
    const placedReasons = new Set(this.slots.map((s) => s.reasonId).filter(Boolean));

    // Deterministic shuffled display order per level so player actually reasons about order
    const shuffledSteps = [...level.steps].sort((a, b) => {
      const ha = this.simpleHash(a.id + level.index);
      const hb = this.simpleHash(b.id + level.index);
      return ha - hb;
    });

    this.statementPool.innerHTML = '';
    for (const step of shuffledSteps) {
      const btn = document.createElement('div');
      btn.className = 'proof-tile statement-tile';
      if (placedStatements.has(step.id)) btn.classList.add('used');
      if (this.selected?.kind === 'statement' && this.selected.id === step.id) {
        btn.classList.add('selected');
      }
      btn.dataset.tileKind = 'statement';
      btn.dataset.tileId = step.id;
      btn.textContent = step.statement;
      btn.addEventListener('pointerdown', (e) =>
        this.startTilePointer(e, 'statement', step.id, step.statement)
      );
      this.statementPool.appendChild(btn);
    }

    const shuffledReasons = [...level.reasons].sort((a, b) => {
      const ha = this.simpleHash(a.id + 'r' + level.index);
      const hb = this.simpleHash(b.id + 'r' + level.index);
      return ha - hb;
    });

    this.reasonPool.innerHTML = '';
    for (const r of shuffledReasons) {
      const btn = document.createElement('div');
      btn.className = 'proof-tile reason-tile';
      if (placedReasons.has(r.id)) btn.classList.add('used');
      if (this.selected?.kind === 'reason' && this.selected.id === r.id) {
        btn.classList.add('selected');
      }
      btn.dataset.tileKind = 'reason';
      btn.dataset.tileId = r.id;
      btn.textContent = r.label;
      btn.addEventListener('pointerdown', (e) =>
        this.startTilePointer(e, 'reason', r.id, r.label)
      );
      this.reasonPool.appendChild(btn);
    }
  }

  private renderArchSlots(): void {
    this.archSlotsLayer.innerHTML = '';
    if (!this.layout || this.phase === 'title') return;

    const level = this.getCurrentLevel();

    for (let i = 0; i < this.layout.slots.length; i++) {
      const pt = this.layout.slots[i];
      const st = this.slots[i];
      if (!st) continue;

      const card = document.createElement('div');
      card.className = 'arch-slot-card';
      card.style.left = `${pt.x}px`;
      card.style.top = `${pt.y}px`;
      card.style.width = `${pt.width}px`;
      card.dataset.slotIndex = String(i);

      const badge = document.createElement('div');
      badge.className = 'slot-badge';
      badge.textContent = String(i + 1);
      card.appendChild(badge);

      // Statement Drop Box
      const stmtBox = document.createElement('div');
      stmtBox.className = 'slot-box statement-slot';
      stmtBox.dataset.dropKind = 'statement';
      stmtBox.dataset.slotIndex = String(i);

      const placedStep = st.statementId
        ? level.steps.find((s) => s.id === st.statementId)
        : null;
      if (placedStep) {
        stmtBox.classList.add('filled');
        stmtBox.textContent = placedStep.statement;
        if (this.phase === 'level_complete' || this.phase === 'victory') {
          stmtBox.classList.add('locked-valid');
        }
      } else {
        stmtBox.textContent = 'Statement';
        if (this.selected?.kind === 'statement') {
          stmtBox.classList.add('drop-ready');
        }
      }
      if (this.faultySlotHighlight === i) {
        stmtBox.classList.add('faulty');
      }

      stmtBox.addEventListener('click', () => this.handleSlotClick(i, 'statement'));
      card.appendChild(stmtBox);

      // Reason Keystone Drop Box
      const reasonBox = document.createElement('div');
      reasonBox.className = 'slot-box reason-slot';
      reasonBox.dataset.dropKind = 'reason';
      reasonBox.dataset.slotIndex = String(i);

      const placedReason = st.reasonId
        ? level.reasons.find((r) => r.id === st.reasonId)
        : null;
      if (placedReason) {
        reasonBox.classList.add('filled');
        reasonBox.textContent = placedReason.label;
        if (this.phase === 'level_complete' || this.phase === 'victory') {
          reasonBox.classList.add('locked-valid');
        }
      } else {
        reasonBox.textContent = 'Reason Keystone';
        if (this.selected?.kind === 'reason') {
          reasonBox.classList.add('drop-ready');
        }
      }
      if (this.faultySlotHighlight === i) {
        reasonBox.classList.add('faulty');
      }

      reasonBox.addEventListener('click', () => this.handleSlotClick(i, 'reason'));
      card.appendChild(reasonBox);

      this.archSlotsLayer.appendChild(card);
    }
  }

  private startTilePointer(
    e: PointerEvent,
    kind: TileKind,
    id: string,
    label: string
  ): void {
    if (this.phase !== 'building') return;
    e.preventDefault();
    this.audio.unlockAndStartBgm();

    this.drag = {
      kind,
      id,
      label,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false
    };
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;

    const dx = e.clientX - this.drag.startX;
    const dy = e.clientY - this.drag.startY;
    if (!this.drag.moved && Math.hypot(dx, dy) > 8) {
      this.drag.moved = true;
      this.dragGhost.textContent = this.drag.label;
      this.dragGhost.className = `proof-tile ${
        this.drag.kind === 'statement' ? 'statement-tile' : 'reason-tile'
      }`;
      this.dragGhost.style.display = 'inline-flex';
      this.selected = { kind: this.drag.kind, id: this.drag.id };
      this.renderArchSlots();
    }

    if (this.drag.moved) {
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const drag = this.drag;
    this.drag = null;
    this.dragGhost.style.display = 'none';

    if (!drag.moved) {
      // Treat as tap/click-to-select (or toggle off if already selected)
      this.audio.play('click');
      if (this.selected && this.selected.kind === drag.kind && this.selected.id === drag.id) {
        this.selected = null;
      } else {
        this.selected = { kind: drag.kind, id: drag.id };
      }
      this.renderWorkspaceTiles();
      this.renderArchSlots();
      return;
    }

    // Find drop target under pointer
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const slotBox = el?.closest('.slot-box') as HTMLElement | null;
    const slotCard = el?.closest('.arch-slot-card') as HTMLElement | null;

    if (slotBox) {
      const targetIndex = Number(slotBox.dataset.slotIndex);
      const dropKind = slotBox.dataset.dropKind as TileKind;
      if (dropKind === drag.kind) {
        this.tryPlaceTile(targetIndex, drag.kind, drag.id);
        return;
      }
    }
    if (slotCard) {
      // Forgiving drop: if dropped anywhere on the arch slot card, place into matching kind!
      const targetIndex = Number(slotCard.dataset.slotIndex);
      this.tryPlaceTile(targetIndex, drag.kind, drag.id);
      return;
    }

    this.selected = null;
    this.renderWorkspaceTiles();
    this.renderArchSlots();
  }

  private handleSlotClick(slotIndex: number, kind: TileKind): void {
    if (this.phase !== 'building') return;

    const slot = this.slots[slotIndex];
    if (!slot) return;

    // If user has a matching tile selected, place it!
    if (this.selected && this.selected.kind === kind) {
      this.tryPlaceTile(slotIndex, kind, this.selected.id);
      return;
    }

    // Otherwise, clicking a filled slot returns that tile back to the workspace
    if (kind === 'statement' && slot.statementId) {
      this.removeStatementFromSlot(slotIndex);
    } else if (kind === 'reason' && slot.reasonId) {
      slot.reasonId = null;
      this.audio.play('click');
      this.renderWorkspaceTiles();
      this.syncBridgeToScene(false);
      this.renderArchSlots();
      this.updateTestButtonState();
    }
  }

  private tryPlaceTile(slotIndex: number, kind: TileKind, tileId: string): void {
    const level = this.getCurrentLevel();
    const slot = this.slots[slotIndex];
    if (!slot) return;

    if (kind === 'statement') {
      const step = level.steps.find((s) => s.id === tileId);
      if (!step) return;

      // Dependency Validation: check every prerequisite is placed in an EARLIER slot (0 .. slotIndex-1)
      const earlierStatements = new Set(
        this.slots
          .slice(0, slotIndex)
          .map((s) => s.statementId)
          .filter(Boolean) as string[]
      );

      const missingPrereqs = step.prereqs.filter((pid) => !earlierStatements.has(pid));
      if (missingPrereqs.length > 0) {
        // Arch wobbles & highlights missing prerequisite!
        this.audio.play('wobble');
        this.cb.onWobble(slotIndex);

        const missingStep = level.steps.find((s) => s.id === missingPrereqs[0]);
        this.showBanner(
          `Arch wobbled! Step ${slotIndex + 1} requires "${missingStep?.statement ?? 'an earlier fact'}" first.`,
          'warn',
          3600
        );

        // Visual wobble on the arch slot card + highlight missing prereq tile in tray
        const card = this.archSlotsLayer.querySelector(
          `.arch-slot-card[data-slot-index="${slotIndex}"]`
        );
        card?.classList.remove('wobble');
        void (card as HTMLElement | null)?.offsetWidth;
        card?.classList.add('wobble');

        this.highlightPrerequisite(missingPrereqs[0]);
        this.selected = null;
        this.renderWorkspaceTiles();
        this.renderArchSlots();
        return;
      }

      // Valid dependency order! Snap into place
      slot.statementId = tileId;
      this.selected = null;
      this.audio.play('snap');

      const hasPrereqs = step.prereqs.length > 0;
      if (hasPrereqs) {
        this.audio.play('chime', { volume: 0.65 });
      }
      this.cb.onSnapFx(slotIndex, hasPrereqs);

      this.renderWorkspaceTiles();
      this.syncBridgeToScene(false);
      this.renderArchSlots();
      this.updateTestButtonState();
    } else {
      // Placing a Reason keystone
      slot.reasonId = tileId;
      this.selected = null;
      this.audio.play('snap');
      this.cb.onSnapFx(slotIndex, false);

      this.renderWorkspaceTiles();
      this.syncBridgeToScene(false);
      this.renderArchSlots();
      this.updateTestButtonState();
    }
  }

  private removeStatementFromSlot(slotIndex: number): void {
    const removedId = this.slots[slotIndex].statementId;
    if (!removedId) return;

    const level = this.getCurrentLevel();
    this.slots[slotIndex].statementId = null;

    // Cascade-remove any later statements that depended on the removed statement
    let changed = true;
    let cascaded = false;
    while (changed) {
      changed = false;
      for (let i = 0; i < this.slots.length; i++) {
        const sid = this.slots[i].statementId;
        if (!sid) continue;
        const step = level.steps.find((s) => s.id === sid);
        if (!step) continue;
        const earlier = new Set(
          this.slots.slice(0, i).map((s) => s.statementId).filter(Boolean) as string[]
        );
        if (!step.prereqs.every((p) => earlier.has(p))) {
          this.slots[i].statementId = null;
          changed = true;
          cascaded = true;
        }
      }
    }

    this.audio.play(cascaded ? 'clatter' : 'click');
    if (cascaded) {
      this.showBanner('Dependent blocks were returned to workspace.', 'info', 2200);
    }

    this.renderWorkspaceTiles();
    this.syncBridgeToScene(false);
    this.renderArchSlots();
    this.updateTestButtonState();
  }

  private highlightPrerequisite(prereqId: string): void {
    // Highlight in workspace tray if unplaced, or highlight its slot if placed later
    const tile = this.statementPool.querySelector(`[data-tile-id="${prereqId}"]`);
    if (tile && !tile.classList.contains('used')) {
      tile.classList.remove('prereq-highlight');
      void (tile as HTMLElement).offsetWidth;
      tile.classList.add('prereq-highlight');
    }
  }

  private clearTileHighlights(): void {
    document
      .querySelectorAll('.proof-tile.hint-glow, .proof-tile.prereq-highlight')
      .forEach((el) => el.classList.remove('hint-glow', 'prereq-highlight'));
  }

  private computeDeductionLinks(): DeductionLink[] {
    const level = this.getCurrentLevel();
    const slotByStatement = new Map<string, number>();
    for (let i = 0; i < this.slots.length; i++) {
      const sid = this.slots[i].statementId;
      if (sid) slotByStatement.set(sid, i);
    }

    const links: DeductionLink[] = [];
    for (let i = 0; i < this.slots.length; i++) {
      const sid = this.slots[i].statementId;
      if (!sid) continue;
      const step = level.steps.find((s) => s.id === sid);
      if (!step) continue;
      for (const pid of step.prereqs) {
        const fromIdx = slotByStatement.get(pid);
        if (fromIdx !== undefined && fromIdx < i) {
          links.push({ fromSlot: fromIdx, toSlot: i });
        }
      }
    }
    return links;
  }

  private syncBridgeToScene(goldenAll: boolean): void {
    const links = this.computeDeductionLinks();
    this.cb.onSyncBridge(this.slots.length, this.slots, links, goldenAll);
  }

  private areAllSlotsFilled(): boolean {
    return this.slots.length > 0 && this.slots.every((s) => s.statementId && s.reasonId);
  }

  private updateTestButtonState(): void {
    const ready = this.phase === 'building' && this.areAllSlotsFilled();
    this.btnTestBridge.disabled = !ready;
    if (ready) {
      this.btnTestBridge.classList.add('ready-pulse');
      this.trayActionHint.textContent = 'Bridge assembled! Send the caravan.';
    } else {
      this.btnTestBridge.classList.remove('ready-pulse');
      const filledStmts = this.slots.filter((s) => s.statementId).length;
      const filledReasons = this.slots.filter((s) => s.reasonId).length;
      this.trayActionHint.textContent = `${filledStmts}/${this.slots.length} Statements · ${filledReasons}/${this.slots.length} Reasons`;
    }
  }

  private showBanner(text: string, type: 'info' | 'warn' | 'success' | 'hint', durationMs: number): void {
    if (this.bannerTimeout !== null) {
      window.clearTimeout(this.bannerTimeout);
    }
    this.statusBanner.textContent = text;
    this.statusBanner.className = 'visible';
    if (type !== 'info') {
      this.statusBanner.classList.add(type);
    }
    this.bannerTimeout = window.setTimeout(() => {
      this.hideBanner();
    }, durationMs);
  }

  private hideBanner(): void {
    this.statusBanner.classList.remove('visible');
  }

  private simpleHash(str: string): number {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
}
