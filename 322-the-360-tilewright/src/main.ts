import { COMMISSIONS, getRankTitle, TILE_DEFS, TILE_ORDER } from './data/polygons';
import { GameAudio } from './systems/audio';
import { AngleForgeRenderer } from './systems/forgeRenderer';
import { type CameraState, type HoverPreview, MosaicRenderer } from './systems/renderer';
import { attachAutoSave, DEFAULT_SAVE, loadGameSave, saveGameProgress } from './systems/storage';
import type {
  CommissionDef,
  GameHandle,
  GameStateSnapshot,
  Particle,
  PlacedTile,
  SaveData,
  Shockwave,
  TileTypeId,
  VertexHub,
} from './types';

class TilewrightGame {
  private canvas: HTMLCanvasElement;
  private renderer: MosaicRenderer;
  private forgeCanvas: HTMLCanvasElement;
  private forgeRenderer: AngleForgeRenderer;
  private audio: GameAudio;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private simTime = 0;
  private lastRafMs = 0;
  private rafId = 0;

  // Active commission & hubs
  private currentCommission: CommissionDef = COMMISSIONS[0];
  private hubs: VertexHub[] = [];
  private activeHubId: string | null = null;
  private commissionCompletedThisVisit = false;

  // Tool & selection state
  private selectedTile: TileTypeId = 'triangle';
  private selectedCornerIndex = 0;
  private rotationOffsetDeg = 0;
  private goldMode = false;
  private forgeOpen = false;
  private commissionsOpen = false;
  private victoryOpen = false;

  // Camera & pointer interaction
  private camera: CameraState = {
    x: 0,
    y: 0,
    zoom: 1,
    targetX: 0,
    targetY: 0,
    targetZoom: 1,
  };
  private pointerScreen = { x: -9999, y: -9999 };
  private isDraggingPan = false;
  private dragStart = { x: 0, y: 0, camX: 0, camY: 0, moved: false };
  private hoveredHubId: string | null = null;

  // Visual effects
  private particles: Particle[] = [];
  private shockwaves: Shockwave[] = [];
  private toastTimeout: number | null = null;

  // DOM elements
  private elTitleOverlay!: HTMLElement;
  private elHud!: HTMLElement;
  private elCommissionIndex!: HTMLElement;
  private elCommissionName!: HTMLElement;
  private elCommissionGoal!: HTMLElement;
  private elPrestigeValue!: HTMLElement;
  private elHubsProgress!: HTMLElement;
  private elRankValue!: HTMLElement;
  private elTilePalette!: HTMLElement;
  private elBtnGoldMode!: HTMLButtonElement;
  private elGoldCount!: HTMLElement;
  private elForgeBadge!: HTMLElement;
  private elToast!: HTMLElement;
  private elControlHint!: HTMLElement;
  private elBtnMute!: HTMLButtonElement;
  private elBtnTitleMute!: HTMLButtonElement;

  // Modals
  private elForgeModal!: HTMLElement;
  private elForgeSelector!: HTMLElement;
  private elForgePrompt!: HTMLElement;
  private elForgePolyName!: HTMLElement;
  private elForgePolyN!: HTMLElement;
  private elMathTriangles!: HTMLElement;
  private elMathSum!: HTMLElement;
  private elMathInterior!: HTMLElement;
  private elMathExterior!: HTMLElement;
  private elForgeInsight!: HTMLElement;
  private elBtnForgeComplete!: HTMLButtonElement;

  private elCommissionsModal!: HTMLElement;
  private elCommissionsList!: HTMLElement;

  private elVictoryModal!: HTMLElement;
  private elVictoryTitle!: HTMLElement;
  private elVictoryDesc!: HTMLElement;
  private elVictoryPrestige!: HTMLElement;
  private elVictoryReward!: HTMLElement;
  private elBtnVictoryNext!: HTMLButtonElement;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.forgeCanvas = document.getElementById('forge-canvas') as HTMLCanvasElement;
    this.renderer = new MosaicRenderer(this.canvas);
    this.forgeRenderer = new AngleForgeRenderer(this.forgeCanvas);
    this.audio = new GameAudio();

    this.bindDom();
    this.bindEvents();
    this.registerWindowHandle();
    this.init();
  }

  private bindDom(): void {
    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elHud = document.getElementById('hud')!;
    this.elCommissionIndex = document.getElementById('commission-index')!;
    this.elCommissionName = document.getElementById('commission-name')!;
    this.elCommissionGoal = document.getElementById('commission-goal')!;
    this.elPrestigeValue = document.getElementById('prestige-value')!;
    this.elHubsProgress = document.getElementById('hubs-progress')!;
    this.elRankValue = document.getElementById('rank-value')!;
    this.elTilePalette = document.getElementById('tile-palette')!;
    this.elBtnGoldMode = document.getElementById('btn-gold-mode') as HTMLButtonElement;
    this.elGoldCount = document.getElementById('gold-count')!;
    this.elForgeBadge = document.getElementById('forge-badge')!;
    this.elToast = document.getElementById('toast-banner')!;
    this.elControlHint = document.getElementById('control-hint')!;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elBtnTitleMute = document.getElementById('btn-title-mute') as HTMLButtonElement;

    this.elForgeModal = document.getElementById('forge-modal')!;
    this.elForgeSelector = document.getElementById('forge-selector')!;
    this.elForgePrompt = document.getElementById('forge-prompt')!;
    this.elForgePolyName = document.getElementById('forge-poly-name')!;
    this.elForgePolyN = document.getElementById('forge-poly-n')!;
    this.elMathTriangles = document.getElementById('math-triangles')!;
    this.elMathSum = document.getElementById('math-sum')!;
    this.elMathInterior = document.getElementById('math-interior')!;
    this.elMathExterior = document.getElementById('math-exterior')!;
    this.elForgeInsight = document.getElementById('forge-insight')!;
    this.elBtnForgeComplete = document.getElementById('btn-forge-complete') as HTMLButtonElement;

    this.elCommissionsModal = document.getElementById('commissions-modal')!;
    this.elCommissionsList = document.getElementById('commissions-list')!;

    this.elVictoryModal = document.getElementById('victory-modal')!;
    this.elVictoryTitle = document.getElementById('victory-title')!;
    this.elVictoryDesc = document.getElementById('victory-desc')!;
    this.elVictoryPrestige = document.getElementById('victory-prestige')!;
    this.elVictoryReward = document.getElementById('victory-reward')!;
    this.elBtnVictoryNext = document.getElementById('btn-victory-next') as HTMLButtonElement;

    // Device-aware hint
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.elControlHint.textContent = 'Tap a golden hub to snap tile · Drag floor to pan';
    }
  }

  private async init(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {});
    }

    this.save = await loadGameSave();
    this.audio.preload().catch(() => {});
    this.unsubscribeAutoSave = attachAutoSave(() => this.save);

    this.loadCommission(this.save.currentCommissionIndex, false);
    this.updateMuteButtons();
    this.refreshHud();

    this.lastRafMs = performance.now();
    this.rafId = requestAnimationFrame((now) => this.loop(now));
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.fitCameraToCommission(false);
    });

    // Title buttons
    document.getElementById('btn-play')?.addEventListener('click', () => {
      this.startPlaying();
    });

    this.elBtnTitleMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButtons();
    });

    // Top HUD buttons
    this.elBtnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButtons();
    });

    document.getElementById('btn-forge')?.addEventListener('click', () => {
      this.audio.play('click');
      const nextLocked = this.currentCommission.recommendedPolygons.find(
        (id) => !this.save.unlockedPolygons.includes(id)
      );
      this.openForge(nextLocked ?? this.selectedTile);
    });

    document.getElementById('btn-commissions')?.addEventListener('click', () => {
      this.audio.play('click');
      this.openCommissions();
    });

    // Bottom tool strip
    this.elBtnGoldMode.addEventListener('click', () => {
      this.toggleGoldMode();
    });

    document.getElementById('btn-rotate')?.addEventListener('click', () => {
      this.rotateSelection();
    });

    document.getElementById('btn-undo')?.addEventListener('click', () => {
      this.undoLastTile();
    });

    document.getElementById('btn-clear')?.addEventListener('click', () => {
      this.clearActiveHub();
    });

    document.getElementById('btn-recenter')?.addEventListener('click', () => {
      this.audio.play('click');
      this.fitCameraToCommission(true);
    });

    // Angle Forge modal buttons & canvas
    document.getElementById('btn-close-forge')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeForge();
    });

    document.getElementById('btn-forge-reset')?.addEventListener('click', () => {
      this.audio.play('click');
      this.forgeRenderer.resetDiagonals();
      this.refreshForgeMathUi();
    });

    this.elBtnForgeComplete.addEventListener('click', () => {
      this.audio.play('click');
      const tileId = this.forgeRenderer.getTileId();
      if (this.save.unlockedPolygons.includes(tileId)) {
        this.selectedTile = tileId;
        this.selectedCornerIndex = 0;
      }
      this.closeForge();
      this.refreshHud();
    });

    this.forgeCanvas.addEventListener('pointermove', (e) => {
      if (!this.forgeOpen) return;
      this.forgeRenderer.handlePointerMove(e.clientX, e.clientY);
    });

    this.forgeCanvas.addEventListener('pointerdown', (e) => {
      if (!this.forgeOpen) return;
      this.audio.unlockAndStartBgm();
      const res = this.forgeRenderer.handlePointerDown(e.clientX, e.clientY);
      if (res.added) {
        const pitch = 0.92 + this.forgeRenderer.getConnectedCount() * 0.08;
        this.audio.play('triangulate', { rate: Math.min(1.5, pitch) });
        if (res.justCompleted) {
          this.onPolygonForged(this.forgeRenderer.getTileId());
        }
        this.refreshForgeMathUi();
      }
    });

    // Commissions modal
    document.getElementById('btn-close-commissions')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeCommissions();
    });

    // Victory modal
    document.getElementById('btn-victory-stay')?.addEventListener('click', () => {
      this.audio.play('click');
      this.victoryOpen = false;
      this.elVictoryModal.classList.add('hidden');
    });

    this.elBtnVictoryNext.addEventListener('click', () => {
      this.audio.play('click');
      this.victoryOpen = false;
      this.elVictoryModal.classList.add('hidden');
      const nextIdx = (this.currentCommission.index + 1) % COMMISSIONS.length;
      this.loadCommission(nextIdx, true);
    });

    // Main canvas pointer controls
    this.canvas.addEventListener('pointerdown', (e) => this.onCanvasPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onCanvasPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onCanvasPointerUp(e));

    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.screen === 'playing' && !this.isModalOpen()) {
        this.rotateSelection();
      }
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        if (this.screen !== 'playing' || this.isModalOpen()) return;
        e.preventDefault();
        const factor = e.deltaY > 0 ? 0.9 : 1.11;
        this.camera.targetZoom = Math.max(0.55, Math.min(1.85, this.camera.targetZoom * factor));
      },
      { passive: false }
    );

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startPlaying();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === 'Escape') {
        if (this.forgeOpen) this.closeForge();
        if (this.commissionsOpen) this.closeCommissions();
        return;
      }

      if (this.isModalOpen()) return;

      const key = e.key.toLowerCase();
      if (key === 'r') {
        this.rotateSelection();
      } else if (key === 'z') {
        this.undoLastTile();
      } else if (key === 'c') {
        this.clearActiveHub();
      } else if (key === 'f') {
        this.openForge(this.selectedTile);
      } else if (key === 'g') {
        this.toggleGoldMode();
      } else if (key === 'm') {
        this.audio.toggleMute();
        this.updateMuteButtons();
      } else if (key >= '1' && key <= '7') {
        const idx = parseInt(key, 10) - 1;
        const tileId = TILE_ORDER[idx];
        if (tileId) {
          this.handleTileCardSelect(tileId);
        }
      }
    });
  }

  private isModalOpen(): boolean {
    return this.forgeOpen || this.commissionsOpen || this.victoryOpen;
  }

  private startPlaying(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.screen = 'playing';
    this.elTitleOverlay.classList.add('hidden');
    this.elHud.classList.remove('hidden');
    this.fitCameraToCommission(true);
    this.refreshHud();
  }

  private loadCommission(index: number, persist: boolean): void {
    const safeIdx = Math.max(0, Math.min(COMMISSIONS.length - 1, index));
    this.currentCommission = COMMISSIONS[safeIdx];
    this.save.currentCommissionIndex = safeIdx;
    this.commissionCompletedThisVisit = false;

    // Build hubs
    this.hubs = this.currentCommission.hubs.map((h) => {
      const hub: VertexHub = {
        id: h.id,
        label: h.label,
        x: h.x,
        y: h.y,
        baseAngleDeg: h.baseAngleDeg ?? -90,
        hint: h.hint,
        minDistinctTypes: h.minDistinctTypes,
        tiles: [],
        sumDeg: 0,
        status: 'empty',
        scored: false,
        lockedAt: -10,
        warnAt: -10,
      };

      if (h.starterTiles) {
        for (const st of h.starterTiles) {
          const def = TILE_DEFS[st.type];
          const corner = st.cornerIndex ?? 0;
          const angleDeg = def.interiorAngles[corner % def.interiorAngles.length];
          const startAngleDeg = this.getNextStartAngle(hub);
          hub.tiles.push({
            id: `starter_${hub.id}_${hub.tiles.length}`,
            type: st.type,
            cornerIndex: corner,
            startAngleDeg,
            angleDeg,
            isGolden: Boolean(st.isGolden),
            placedAt: -10,
          });
          this.recomputeHub(hub, false);
        }
      }

      return hub;
    });

    this.activeHubId = this.hubs[0]?.id ?? null;
    this.fitCameraToCommission(false);
    this.refreshHud();

    if (persist) {
      saveGameProgress(this.save).catch(() => {});
    }
  }

  private fitCameraToCommission(smooth: boolean): void {
    const { width, height } = this.renderer.getSize();
    let minX = -160;
    let maxX = 160;
    let minY = -140;
    let maxY = 160;

    for (const h of this.hubs) {
      minX = Math.min(minX, h.x - 165);
      maxX = Math.max(maxX, h.x + 165);
      minY = Math.min(minY, h.y - 165);
      maxY = Math.max(maxY, h.y + 185);
    }

    const spanW = maxX - minX;
    const spanH = maxY - minY;
    const usableW = Math.max(320, width - 80);
    const usableH = Math.max(240, height - 240);
    const zoom = Math.max(0.58, Math.min(1.18, Math.min(usableW / spanW, usableH / spanH)));

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;

    this.camera.targetX = cx;
    this.camera.targetY = cy;
    this.camera.targetZoom = zoom;
    if (!smooth) {
      this.camera.x = cx;
      this.camera.y = cy;
      this.camera.zoom = zoom;
    }
  }

  private getNextStartAngle(hub: VertexHub): number {
    if (hub.tiles.length === 0) {
      return hub.baseAngleDeg + this.rotationOffsetDeg;
    }
    const last = hub.tiles[hub.tiles.length - 1];
    return last.startAngleDeg + last.angleDeg;
  }

  private findNearestHub(wx: number, wy: number, maxDist: number): VertexHub | null {
    let best: VertexHub | null = null;
    let bestDist = maxDist;
    for (const h of this.hubs) {
      const d = Math.hypot(wx - h.x, wy - h.y);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    return best;
  }

  private onCanvasPointerDown(e: PointerEvent): void {
    if (this.screen !== 'playing' || this.isModalOpen()) return;
    if (e.button === 2) return; // handled by contextmenu (rotate)

    this.audio.unlockAndStartBgm();
    this.pointerScreen = { x: e.clientX, y: e.clientY };
    this.isDraggingPan = true;
    this.dragStart = {
      x: e.clientX,
      y: e.clientY,
      camX: this.camera.targetX,
      camY: this.camera.targetY,
      moved: false,
    };
  }

  private onCanvasPointerMove(e: PointerEvent): void {
    this.pointerScreen = { x: e.clientX, y: e.clientY };
    if (this.screen !== 'playing' || this.isModalOpen()) return;

    if (this.isDraggingPan) {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 8) {
        this.dragStart.moved = true;
        this.camera.targetX = this.dragStart.camX - dx / this.camera.zoom;
        this.camera.targetY = this.dragStart.camY - dy / this.camera.zoom;
      }
    }

    const world = this.renderer.screenToWorld(e.clientX, e.clientY, this.camera);
    const near = this.findNearestHub(world.x, world.y, 138);
    this.hoveredHubId = near?.id ?? null;
  }

  private onCanvasPointerUp(e: PointerEvent): void {
    if (!this.isDraggingPan) return;
    const wasMoved = this.dragStart.moved;
    this.isDraggingPan = false;

    if (wasMoved || this.screen !== 'playing' || this.isModalOpen()) return;

    const world = this.renderer.screenToWorld(e.clientX, e.clientY, this.camera);
    const hub = this.findNearestHub(world.x, world.y, 142);
    if (hub) {
      this.activeHubId = hub.id;
      this.placeTileOnHub(hub);
    }
  }

  private placeTileOnHub(hub: VertexHub): void {
    if (hub.status === 'locked') {
      this.showToast('This hub is already sealed at 360°! Clear or select another hub.');
      this.audio.play('click');
      return;
    }

    if (!this.save.unlockedPolygons.includes(this.selectedTile)) {
      this.openForge(this.selectedTile);
      return;
    }

    const def = TILE_DEFS[this.selectedTile];
    const cornerIndex = this.selectedCornerIndex % def.interiorAngles.length;
    const angleDeg = def.interiorAngles[cornerIndex];
    const startAngleDeg = this.getNextStartAngle(hub);
    const useGold = this.goldMode && this.save.goldenMarbleCharges > 0;

    if (useGold) {
      this.save.goldenMarbleCharges -= 1;
      if (this.save.goldenMarbleCharges <= 0) {
        this.goldMode = false;
      }
    }

    const tile: PlacedTile = {
      id: `tile_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: this.selectedTile,
      cornerIndex,
      startAngleDeg,
      angleDeg,
      isGolden: useGold,
      placedAt: this.simTime,
    };

    hub.tiles.push(tile);
    this.audio.play('snap', { rate: useGold ? 1.12 : 1.0 });
    this.spawnSnapParticles(hub.x, hub.y, useGold ? '#ffe58f' : '#f7f3e8', 10);
    this.recomputeHub(hub, true);
    this.refreshHud();
  }

  private recomputeHub(hub: VertexHub, triggerFeedback: boolean): void {
    const sum = hub.tiles.reduce((acc, t) => acc + t.angleDeg, 0);
    hub.sumDeg = Math.round(sum * 10) / 10;

    if (hub.tiles.length === 0) {
      hub.status = 'empty';
      return;
    }

    if (Math.abs(hub.sumDeg - 360) < 0.05) {
      // Check optional mastery constraint (e.g. minDistinctTypes in Commission VI)
      const distinctTypes = new Set(hub.tiles.map((t) => t.type)).size;
      if (hub.minDistinctTypes && distinctTypes < hub.minDistinctTypes) {
        hub.status = 'overlap';
        hub.warnAt = this.simTime;
        if (triggerFeedback) {
          this.audio.play('warn_crack');
          this.showToast(
            `360° reached, but ${hub.label} requires ${hub.minDistinctTypes}+ distinct polygon types!`
          );
        }
        return;
      }

      hub.status = 'locked';
      hub.lockedAt = this.simTime;

      if (triggerFeedback) {
        this.audio.play('lock360');
        this.shockwaves.push({
          x: hub.x,
          y: hub.y,
          radius: 18,
          maxRadius: 155,
          life: 0.75,
          maxLife: 0.75,
          color: '#ffe58f',
        });
        this.spawnSnapParticles(hub.x, hub.y, '#f5d061', 28);

        if (!hub.scored) {
          hub.scored = true;
          const hasGold = hub.tiles.some((t) => t.isGolden);
          const basePts = 100 + distinctTypes * 20;
          const pts = hasGold ? basePts * 2 : basePts;
          this.save.prestige += pts;
          this.showToast(
            hasGold
              ? `✦ 360° Vertex Sealed! +${pts} Prestige (2× Golden Marble Bonus!)`
              : `✦ 360° Vertex Sealed! +${pts} Prestige`
          );
          saveGameProgress(this.save).catch(() => {});
        }

        this.checkCommissionCompletion();
      }
    } else if (hub.sumDeg > 360.05) {
      hub.status = 'overlap';
      hub.warnAt = this.simTime;
      if (triggerFeedback) {
        this.audio.play('warn_overlap');
        const over = Math.round((hub.sumDeg - 360) * 10) / 10;
        this.showToast(`Overlap! ${hub.sumDeg}° exceeds 360° by ${over}°. Press Undo to adjust.`);
      }
    } else {
      hub.status = 'gap';
      if (triggerFeedback) {
        this.audio.play('warn_crack', { volume: 0.45 });
      }
    }
  }

  private checkCommissionCompletion(): void {
    if (this.commissionCompletedThisVisit) return;
    const allLocked = this.hubs.every((h) => h.status === 'locked');
    if (!allLocked) return;

    this.commissionCompletedThisVisit = true;
    const firstTime = !this.save.completedCommissions.includes(this.currentCommission.id);
    const bonusPrestige = firstTime
      ? this.currentCommission.completionPrestige
      : Math.floor(this.currentCommission.completionPrestige * 0.4);
    const goldAward = firstTime ? this.currentCommission.goldenReward : 1;

    this.save.prestige += bonusPrestige;
    if (firstTime) {
      this.save.completedCommissions.push(this.currentCommission.id);
    }
    const unlockedGoldJustNow = !this.save.goldenMarbleUnlocked;
    this.save.goldenMarbleUnlocked = true;
    this.save.goldenMarbleCharges += goldAward;

    saveGameProgress(this.save).catch(() => {});
    this.audio.play('gold_fanfare');

    // Show Victory Modal
    this.elVictoryTitle.textContent = `${this.currentCommission.name} Complete`;
    this.elVictoryDesc.textContent = unlockedGoldJustNow
      ? 'Royal Award Unlocked! You can now toggle Golden Marble Tiles to double Prestige for every 360° vertex they touch.'
      : 'Every marble vertex meets in flawless 360° harmony across the palace floor.';
    this.elVictoryPrestige.textContent = `+${bonusPrestige}`;
    this.elVictoryReward.textContent = `+${goldAward} Golden Marble`;
    this.elBtnVictoryNext.textContent =
      this.currentCommission.index < COMMISSIONS.length - 1
        ? 'Next Commission →'
        : 'Replay From Start →';

    this.victoryOpen = true;
    this.elVictoryModal.classList.remove('hidden');
    this.refreshHud();
  }

  private rotateSelection(): void {
    const def = TILE_DEFS[this.selectedTile];
    if (def.interiorAngles.length > 1) {
      this.selectedCornerIndex = (this.selectedCornerIndex + 1) % def.interiorAngles.length;
      const deg = def.interiorAngles[this.selectedCornerIndex];
      this.showToast(`${def.shortName} corner rotated to ${deg}°`);
    } else {
      this.rotationOffsetDeg = (this.rotationOffsetDeg + 15) % 360;
    }
    this.audio.play('rotate');
    this.refreshHud();
  }

  private undoLastTile(): void {
    const hub = this.hubs.find((h) => h.id === this.activeHubId) ?? this.hubs[0];
    if (!hub || hub.tiles.length === 0) return;

    const removed = hub.tiles.pop();
    if (removed?.isGolden) {
      this.save.goldenMarbleCharges += 1;
    }
    this.audio.play('click', { rate: 0.85 });
    this.recomputeHub(hub, false);
    this.refreshHud();
  }

  private clearActiveHub(): void {
    const hub = this.hubs.find((h) => h.id === this.activeHubId) ?? this.hubs[0];
    if (!hub || hub.tiles.length === 0) return;

    for (const t of hub.tiles) {
      if (t.isGolden) this.save.goldenMarbleCharges += 1;
    }
    hub.tiles = [];
    this.audio.play('click', { rate: 0.75 });
    this.recomputeHub(hub, false);
    this.refreshHud();
  }

  private toggleGoldMode(): void {
    if (!this.save.goldenMarbleUnlocked) {
      this.audio.play('warn_crack', { volume: 0.5 });
      this.showToast('Complete Commission I to unlock prestigious Golden Marble Tiles!');
      return;
    }
    if (this.save.goldenMarbleCharges <= 0) {
      this.audio.play('warn_crack', { volume: 0.5 });
      this.showToast('No Golden Marble charges left — complete a Commission to earn more!');
      return;
    }
    this.goldMode = !this.goldMode;
    this.audio.play('click', { rate: this.goldMode ? 1.2 : 0.95 });
    this.refreshHud();
  }

  private handleTileCardSelect(tileId: TileTypeId): void {
    this.audio.play('click');
    if (!this.save.unlockedPolygons.includes(tileId)) {
      this.openForge(tileId);
      return;
    }
    this.selectedTile = tileId;
    this.selectedCornerIndex = 0;
    this.refreshHud();
  }

  // --- ANGLE FORGE ---

  public openForge(tileId?: TileTypeId): void {
    const target = tileId ?? this.selectedTile;
    this.forgeOpen = true;
    this.elForgeModal.classList.remove('hidden');
    this.selectForgePolygon(target);
  }

  private closeForge(): void {
    this.forgeOpen = false;
    this.elForgeModal.classList.add('hidden');
  }

  private selectForgePolygon(tileId: TileTypeId): void {
    const alreadyForged = this.save.forgedPolygons.includes(tileId);
    this.forgeRenderer.setPolygon(tileId, alreadyForged);
    this.renderForgeSelector(tileId);
    this.refreshForgeMathUi();
  }

  private renderForgeSelector(activeId: TileTypeId): void {
    this.elForgeSelector.innerHTML = '';
    for (const id of TILE_ORDER) {
      const def = TILE_DEFS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'forge-tab';
      if (id === activeId) btn.classList.add('active');
      if (this.save.forgedPolygons.includes(id)) btn.classList.add('forged');
      btn.textContent = `${def.shortName} (${def.sides})`;
      btn.addEventListener('click', () => {
        this.audio.play('click');
        this.selectForgePolygon(id);
      });
      this.elForgeSelector.appendChild(btn);
    }
  }

  private refreshForgeMathUi(): void {
    const tileId = this.forgeRenderer.getTileId();
    const def = TILE_DEFS[tileId];
    const reqDiags = this.forgeRenderer.getRequiredDiagonals();
    const formed = this.forgeRenderer.getTrianglesFormed();
    const targetTris = Math.max(1, def.sides - 2);
    const done = this.forgeRenderer.isComplete();

    this.elForgePolyName.textContent = def.name;
    this.elForgePolyN.textContent = `n = ${def.sides}`;
    this.elMathTriangles.textContent = `${formed} / ${targetTris}`;

    if (done) {
      this.elMathSum.textContent = `${def.interiorSum}°`;
      this.elMathInterior.textContent = def.isRegular
        ? `${def.interiorAngles[0]}°`
        : `${def.interiorAngles.join('° / ')}°`;
      this.elMathExterior.textContent = def.isRegular
        ? `${def.exteriorAngle}° (${def.sides}× = 360°)`
        : 'Sum = 360°';
      this.elForgePrompt.textContent = `✦ Forged! (${def.sides} − 2) × 180° = ${def.interiorSum}°`;
      this.elBtnForgeComplete.classList.remove('hidden');
    } else {
      const remaining = reqDiags - this.forgeRenderer.getConnectedCount();
      this.elMathSum.textContent = `${formed} × 180° = ${formed * 180}°…`;
      this.elMathInterior.textContent = 'Triangulate to derive';
      this.elMathExterior.textContent = def.isRegular ? `360° ÷ ${def.sides} = ${def.exteriorAngle}°` : 'Sum = 360°';
      this.elForgePrompt.textContent = `Click ${remaining} glowing cyan ${remaining === 1 ? 'vertex' : 'vertices'} to draw diagonals from Anchor A`;
      this.elBtnForgeComplete.classList.add('hidden');
    }

    this.elForgeInsight.textContent = def.insight;
  }

  private onPolygonForged(tileId: TileTypeId): void {
    const def = TILE_DEFS[tileId];
    const newlyForged = !this.save.forgedPolygons.includes(tileId);
    if (newlyForged) {
      this.save.forgedPolygons.push(tileId);
      this.save.prestige += def.forgePrestige;
    }
    if (!this.save.unlockedPolygons.includes(tileId)) {
      this.save.unlockedPolygons.push(tileId);
    }
    this.selectedTile = tileId;
    this.selectedCornerIndex = 0;

    this.audio.play('gold_fanfare');
    this.showToast(
      newlyForged
        ? `✦ ${def.name} Forged & Unlocked! +${def.forgePrestige} Prestige`
        : `✦ ${def.name} Verified: ${def.interiorSum}° interior sum!`
    );

    saveGameProgress(this.save).catch(() => {});
    this.renderForgeSelector(tileId);
    this.refreshHud();
  }

  // --- COMMISSIONS MODAL ---

  private openCommissions(): void {
    this.commissionsOpen = true;
    this.elCommissionsList.innerHTML = '';

    for (const comm of COMMISSIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'commission-item';
      if (comm.index === this.currentCommission.index) btn.classList.add('current');
      const done = this.save.completedCommissions.includes(comm.id);
      if (done) btn.classList.add('completed');

      btn.innerHTML = `
        <div>
          <div class="commission-item-title">${comm.roman}. ${comm.name}</div>
          <div class="commission-item-desc">${comm.goalText}</div>
        </div>
        <span class="commission-item-status">${done ? '360° Sealed ✓' : `${comm.hubs.length} Hub${comm.hubs.length > 1 ? 's' : ''}`}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.play('click');
        this.closeCommissions();
        this.loadCommission(comm.index, true);
      });
      this.elCommissionsList.appendChild(btn);
    }

    this.elCommissionsModal.classList.remove('hidden');
  }

  private closeCommissions(): void {
    this.commissionsOpen = false;
    this.elCommissionsModal.classList.add('hidden');
  }

  // --- HUD & PALETTE ---

  private refreshHud(): void {
    const lockedCount = this.hubs.filter((h) => h.status === 'locked').length;
    this.elCommissionIndex.textContent = `COMMISSION ${this.currentCommission.roman} / VI`;
    this.elCommissionName.textContent = this.currentCommission.name;
    this.elCommissionGoal.textContent = this.currentCommission.goalText;
    this.elPrestigeValue.textContent = String(this.save.prestige);
    this.elHubsProgress.textContent = `${lockedCount} / ${this.hubs.length}`;
    this.elRankValue.textContent = getRankTitle(this.save.prestige);

    // Golden Marble toggle state
    this.elGoldCount.textContent = String(this.save.goldenMarbleCharges);
    this.elBtnGoldMode.classList.toggle('locked', !this.save.goldenMarbleUnlocked);
    this.elBtnGoldMode.classList.toggle('active', this.goldMode && this.save.goldenMarbleCharges > 0);

    // Badge on Angle Forge if a recommended polygon for this commission is still locked
    const hasLockedRec = this.currentCommission.recommendedPolygons.some(
      (id) => !this.save.unlockedPolygons.includes(id)
    );
    this.elForgeBadge.classList.toggle('hidden', !hasLockedRec);

    this.renderPalette();
  }

  private renderPalette(): void {
    this.elTilePalette.innerHTML = '';

    for (const id of TILE_ORDER) {
      const def = TILE_DEFS[id];
      const unlocked = this.save.unlockedPolygons.includes(id);
      const isSelected = unlocked && this.selectedTile === id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile-card';
      if (isSelected) btn.classList.add('selected');
      if (!unlocked) btn.classList.add('locked');
      if (isSelected && this.goldMode) btn.classList.add('gold-active');

      const angleText = !unlocked
        ? 'Forge △'
        : def.interiorAngles.length > 1
          ? `${def.interiorAngles[isSelected ? this.selectedCornerIndex % def.interiorAngles.length : 0]}°`
          : `${def.interiorAngles[0]}°`;

      btn.innerHTML = `
        ${this.buildPolygonSvg(id, unlocked, isSelected && this.goldMode)}
        <span class="tile-card-name">${def.shortName}</span>
        <span class="tile-card-angle">${angleText}</span>
      `;
      btn.addEventListener('click', () => this.handleTileCardSelect(id));
      this.elTilePalette.appendChild(btn);
    }
  }

  private buildPolygonSvg(id: TileTypeId, unlocked: boolean, isGold: boolean): string {
    const def = TILE_DEFS[id];
    const cx = 18;
    const cy = 18;
    const r = 13;
    let pts = '';

    if (id === 'rhombus36') {
      pts = `${cx},${cy - 14} ${cx + 7},${cy} ${cx},${cy + 14} ${cx - 7},${cy}`;
    } else {
      const arr: string[] = [];
      for (let i = 0; i < def.sides; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / def.sides;
        arr.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
      }
      pts = arr.join(' ');
    }

    const fill = !unlocked
      ? 'rgba(22, 50, 102, 0.4)'
      : isGold
        ? '#f5d061'
        : def.accentColor;
    const stroke = !unlocked ? '#7a8fb8' : isGold ? '#fff4bd' : '#d4af37';

    return `<svg class="tile-svg" viewBox="0 0 36 36" aria-hidden="true">
      <polygon points="${pts}" fill="${fill}" fill-opacity="${unlocked ? '0.88' : '0.45'}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round" />
    </svg>`;
  }

  private updateMuteButtons(): void {
    const muted = this.audio.isMuted();
    this.elBtnMute.textContent = muted ? '♪ Off' : '♪ On';
    this.elBtnTitleMute.textContent = muted ? '♪ Music: Off' : '♪ Music: On';
  }

  private showToast(message: string): void {
    this.elToast.textContent = message;
    this.elToast.classList.remove('hidden');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.elToast.classList.add('hidden');
      this.toastTimeout = null;
    }, 3200);
  }

  private spawnSnapParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 110;
      const maxLife = 0.45 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 1.8 + Math.random() * 2.8,
        alpha: 0.95,
        life: maxLife,
        maxLife,
        color,
      });
    }
  }

  private buildHoverPreview(): HoverPreview | null {
    if (this.screen !== 'playing' || this.isModalOpen() || !this.hoveredHubId) return null;
    const hub = this.hubs.find((h) => h.id === this.hoveredHubId);
    if (!hub || hub.status === 'locked') return null;
    if (!this.save.unlockedPolygons.includes(this.selectedTile)) return null;

    const def = TILE_DEFS[this.selectedTile];
    const cornerIndex = this.selectedCornerIndex % def.interiorAngles.length;
    const angleDeg = def.interiorAngles[cornerIndex];
    const startAngleDeg = this.getNextStartAngle(hub);

    return {
      hubId: hub.id,
      type: this.selectedTile,
      cornerIndex,
      startAngleDeg,
      angleDeg,
      isGolden: this.goldMode && this.save.goldenMarbleCharges > 0,
      projectedSum: Math.round((hub.sumDeg + angleDeg) * 10) / 10,
    };
  }

  private step(dt: number): void {
    this.simTime += dt;

    // Smooth camera interpolation
    const lerp = Math.min(1, dt * 10);
    this.camera.x += (this.camera.targetX - this.camera.x) * lerp;
    this.camera.y += (this.camera.targetY - this.camera.y) * lerp;
    this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * lerp;

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
      }
    }

    // Render main mosaic floor
    this.renderer.render(
      this.simTime,
      this.camera,
      this.hubs,
      this.activeHubId,
      this.buildHoverPreview(),
      this.particles,
      this.shockwaves,
      this.screen === 'title'
    );

    // Render Angle Forge canvas when open
    if (this.forgeOpen) {
      this.forgeRenderer.render(dt);
    }
  }

  private loop(nowMs: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastRafMs) / 1000));
    this.lastRafMs = nowMs;

    if (!this.paused) {
      this.step(dt);
    }

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private getStateSnapshot(): GameStateSnapshot {
    const lockedHubs = this.hubs.filter((h) => h.status === 'locked').length;
    return {
      screen: this.screen,
      score: this.save.prestige,
      prestige: this.save.prestige,
      lives: 3,
      commissionIndex: this.currentCommission.index,
      commissionName: this.currentCommission.name,
      lockedHubs,
      totalHubs: this.hubs.length,
      selectedTile: this.selectedTile,
      goldMode: this.goldMode,
      goldenCharges: this.save.goldenMarbleCharges,
      forgeOpen: this.forgeOpen,
      unlockedCount: this.save.unlockedPolygons.length,
      player: {
        x: Math.round(this.camera.x),
        y: Math.round(this.camera.y),
        rank: getRankTitle(this.save.prestige),
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
        self.lastRafMs = performance.now();
      },
      openForge(tileId?: TileTypeId): void {
        self.openForge(tileId);
      },
      selectCommission(index: number): void {
        self.loadCommission(index, false);
      },
    };
    window.game = handle;
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.audio.dispose();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new TilewrightGame();
});
