import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LEVELS } from './levels';
import {
  buildFeasibleVertices,
  computeFeasiblePolygon,
  findIntegerPointsOnConstraint,
  findViolatedConstraint,
  formatTestPointCheck,
  isOnBoundary,
  satisfiesConstraint,
  verifyPlottedLine,
} from './math';
import { BlueprintRenderer } from './renderer';
import {
  BreachFx,
  GameScreen,
  LevelConfig,
  LineStyle,
  PlayPhase,
  PlottedConstraintState,
  Point,
  PrismWaveFx,
  SaveData,
  ShatterShard,
  TestPointFx,
  ToolMode,
  VertexInfo,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  unlockedLevel: 1,
  totalCrates: 0,
};

const SFX_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_tactical.mp3',
  snap: 'assets/audio/sfx_snap.wav',
  valid: 'assets/audio/sfx_valid_line.wav',
  shatter: 'assets/audio/sfx_shatter.wav',
  shade: 'assets/audio/sfx_shade.wav',
  prism: 'assets/audio/sfx_prism.wav',
  vertex: 'assets/audio/sfx_vertex_test.wav',
  breach: 'assets/audio/sfx_breach.wav',
  heatwave: 'assets/audio/sfx_heatwave.wav',
  crate: 'assets/audio/sfx_crate.wav',
  victory: 'assets/audio/sfx_victory.wav',
  click: 'assets/audio/sfx_click.wav',
};

class FeasibleRegionFortress {
  private renderer: BlueprintRenderer;
  private canvas: HTMLCanvasElement;
  private audio = createAudio({ bgmVolume: 0.34, sfxVolume: 0.72, muteStorageKey: 'frf_muted' });
  private audioLoaded = false;
  private bgmStarted = false;

  private saveData: SaveData = { ...DEFAULT_SAVE };
  private screen: GameScreen = 'title';
  private phase: PlayPhase = 'plot_line';
  private levelIndex = 0;
  private score = 0;
  private lives = 3;
  private crates = 0;
  private redrawsThisLevel = 0;
  private breachesThisLevel = 0;

  private constraints: PlottedConstraintState[] = [];
  private activeConstraintIndex = 0;
  private lineStyle: LineStyle = 'solid';
  private tool: ToolMode = 'straightedge';
  private firstPoint: Point | null = null;
  private hoverGrid: Point | null = null;
  private hoverExact: Point | null = null;

  private feasiblePoly: Point[] = [];
  private vertices: VertexInfo[] = [];
  private selectedVertex: Point | null = null;
  private prismScanned = false;
  private heatwaveTriggered = false;
  private heatwaveFlash = 0;

  private shards: ShatterShard[] = [];
  private testPointFx: TestPointFx[] = [];
  private breachFx: BreachFx[] = [];
  private prismWaves: PrismWaveFx[] = [];
  private shakeTimer = 0;
  private toastText = '';
  private toastKind: 'info' | 'ok' | 'warn' | 'err' = 'info';
  private toastTimer = 0;

  private time = 0;
  private paused = false;
  private rafId = 0;
  private lastTs = 0;
  private gamepadCooldown = 0;
  private cursorGrid: Point = { x: 4, y: 4 };

  // Cached DOM references
  private elTitleOverlay!: HTMLElement;
  private elModalOverlay!: HTMLElement;
  private elModalTitle!: HTMLElement;
  private elModalBody!: HTMLElement;
  private elModalStats!: HTMLElement;
  private elModalCrate!: HTMLElement;
  private elModalPrimaryBtn!: HTMLButtonElement;
  private elModalSecondaryBtn!: HTMLButtonElement;
  private elHeatwaveBanner!: HTMLElement;
  private elHeatwaveText!: HTMLElement;
  private elPhaseBanner!: HTMLElement;
  private elToast!: HTMLElement;

  private elHudSector!: HTMLElement;
  private elHudScore!: HTMLElement;
  private elHudLives!: HTMLElement;
  private elHudCrates!: HTMLElement;
  private elObjFormula!: HTMLElement;
  private elConstraintList!: HTMLElement;
  private elVertexLog!: HTMLElement;
  private elBtnSolid!: HTMLButtonElement;
  private elBtnDashed!: HTMLButtonElement;
  private elBtnStraightedge!: HTMLButtonElement;
  private elBtnPrism!: HTMLButtonElement;
  private elBtnCaliper!: HTMLButtonElement;
  private elBtnDeploy!: HTMLButtonElement;
  private elBtnMute!: HTMLButtonElement;
  private elBtnHint!: HTMLButtonElement;
  private elHintBox!: HTMLElement;
  private elControlTip!: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new BlueprintRenderer(this.canvas);
    this.bindDom();
    this.bindEvents();
    this.registerWindowHandle();
    this.initAsync();
  }

  private async initAsync(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors
    }

    const loaded = await loadState<Partial<SaveData>>('frf_save_v1', DEFAULT_SAVE);
    this.saveData = {
      ...DEFAULT_SAVE,
      ...loaded,
      highScore: Number.isFinite(loaded?.highScore) ? Number(loaded.highScore) : 0,
      unlockedLevel: Number.isFinite(loaded?.unlockedLevel) ? Math.max(1, Math.min(LEVELS.length, Number(loaded.unlockedLevel))) : 1,
      totalCrates: Number.isFinite(loaded?.totalCrates) ? Number(loaded.totalCrates) : 0,
    };

    registerAutoSave(
      () => ({
        frf_save_v1: {
          ...this.saveData,
          highScore: Math.max(this.saveData.highScore, this.score),
        },
      }),
      { intervalMs: 10000 },
    );

    const bestEl = document.getElementById('title-best-score');
    if (bestEl && this.saveData.highScore > 0) {
      bestEl.textContent = `BEST SCORE: ${this.saveData.highScore}  •  CRATES: ${this.saveData.totalCrates}`;
    }

    this.handleResize();
    this.updateMuteLabel();
    this.syncHud();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private bindDom(): void {
    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elModalOverlay = document.getElementById('modal-overlay')!;
    this.elModalTitle = document.getElementById('modal-title')!;
    this.elModalBody = document.getElementById('modal-body')!;
    this.elModalStats = document.getElementById('modal-stats')!;
    this.elModalCrate = document.getElementById('modal-crate')!;
    this.elModalPrimaryBtn = document.getElementById('modal-primary-btn') as HTMLButtonElement;
    this.elModalSecondaryBtn = document.getElementById('modal-secondary-btn') as HTMLButtonElement;
    this.elHeatwaveBanner = document.getElementById('heatwave-banner')!;
    this.elHeatwaveText = document.getElementById('heatwave-text')!;
    this.elPhaseBanner = document.getElementById('phase-banner')!;
    this.elToast = document.getElementById('toast-banner')!;

    this.elHudSector = document.getElementById('hud-sector')!;
    this.elHudScore = document.getElementById('hud-score')!;
    this.elHudLives = document.getElementById('hud-lives')!;
    this.elHudCrates = document.getElementById('hud-crates')!;
    this.elObjFormula = document.getElementById('obj-formula')!;
    this.elConstraintList = document.getElementById('constraint-list')!;
    this.elVertexLog = document.getElementById('vertex-log')!;

    this.elBtnSolid = document.getElementById('btn-solid') as HTMLButtonElement;
    this.elBtnDashed = document.getElementById('btn-dashed') as HTMLButtonElement;
    this.elBtnStraightedge = document.getElementById('btn-tool-straightedge') as HTMLButtonElement;
    this.elBtnPrism = document.getElementById('btn-tool-prism') as HTMLButtonElement;
    this.elBtnCaliper = document.getElementById('btn-tool-caliper') as HTMLButtonElement;
    this.elBtnDeploy = document.getElementById('btn-deploy') as HTMLButtonElement;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elBtnHint = document.getElementById('btn-hint') as HTMLButtonElement;
    this.elHintBox = document.getElementById('hint-box')!;
    this.elControlTip = document.getElementById('control-tip')!;

    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    this.elControlTip.textContent = isTouch
      ? 'Tap grid points to snap laser lines & test vertices.'
      : 'Click grid points to plot • [S/D] Solid/Dashed • [P] Prism • [C] Caliper';
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start') as HTMLButtonElement;
    startBtn.addEventListener('click', () => {
      this.unlockAudio();
      this.playSfx('click');
      this.startNewCampaign();
    });

    // Also allow tapping title backdrop outside button to start cleanly
    this.elTitleOverlay.addEventListener('click', (ev) => {
      if (ev.target === this.elTitleOverlay) {
        this.unlockAudio();
        this.playSfx('click');
        this.startNewCampaign();
      }
    });

    this.elBtnSolid.addEventListener('click', () => {
      this.unlockAudio();
      this.setLineStyle('solid');
    });
    this.elBtnDashed.addEventListener('click', () => {
      this.unlockAudio();
      this.setLineStyle('dashed');
    });

    this.elBtnStraightedge.addEventListener('click', () => {
      this.unlockAudio();
      this.setTool('straightedge');
    });
    this.elBtnPrism.addEventListener('click', () => {
      this.unlockAudio();
      this.activatePrismLens();
    });
    this.elBtnCaliper.addEventListener('click', () => {
      this.unlockAudio();
      this.setTool(this.tool === 'caliper' ? 'straightedge' : 'caliper');
    });

    this.elBtnDeploy.addEventListener('click', () => {
      this.unlockAudio();
      this.deploySelectedVertex();
    });

    this.elBtnMute.addEventListener('click', () => {
      this.unlockAudio();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.elBtnHint.addEventListener('click', () => {
      this.unlockAudio();
      this.playSfx('click');
      this.elHintBox.classList.toggle('visible');
    });

    this.elModalPrimaryBtn.addEventListener('click', () => {
      this.unlockAudio();
      this.playSfx('click');
      if (this.screen === 'level_clear') {
        if (this.levelIndex + 1 < LEVELS.length) {
          this.loadLevel(this.levelIndex + 1);
        } else {
          this.showCampaignVictory();
        }
      } else if (this.screen === 'gameover') {
        this.loadLevel(this.levelIndex);
      } else if (this.screen === 'victory') {
        this.startNewCampaign();
      }
    });

    this.elModalSecondaryBtn.addEventListener('click', () => {
      this.unlockAudio();
      this.playSfx('click');
      this.screen = 'title';
      this.elModalOverlay.classList.add('hidden');
      this.elTitleOverlay.classList.remove('hidden');
      document.getElementById('hud-panel')?.classList.add('hidden');
      this.elPhaseBanner.classList.add('hidden');
      this.handleResize();
      this.syncHud();
    });

    // Canvas pointer events (unified mouse & touch)
    this.canvas.addEventListener('pointermove', (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = ev.clientX - rect.left;
      const sy = ev.clientY - rect.top;
      this.hoverExact = this.renderer.screenToGridExact(sx, sy);
      this.hoverGrid = this.renderer.screenToGridSnapped(sx, sy);
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoverGrid = null;
      this.hoverExact = null;
    });

    this.canvas.addEventListener('pointerdown', (ev) => {
      this.unlockAudio();
      const rect = this.canvas.getBoundingClientRect();
      const sx = ev.clientX - rect.left;
      const sy = ev.clientY - rect.top;
      this.hoverExact = this.renderer.screenToGridExact(sx, sy);
      const snapped = this.renderer.screenToGridSnapped(sx, sy);
      this.hoverGrid = snapped;
      if (this.screen === 'playing' && snapped) {
        this.handleGridTap(snapped, this.hoverExact);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (this.screen === 'title') {
          ev.preventDefault();
          this.unlockAudio();
          this.startNewCampaign();
          return;
        }
        if (this.screen === 'playing' && this.phase === 'optimize_vertex' && this.selectedVertex) {
          ev.preventDefault();
          this.deploySelectedVertex();
          return;
        }
      }
      if (this.screen !== 'playing') return;
      const k = ev.key.toLowerCase();
      if (k === 's') this.setLineStyle('solid');
      else if (k === 'd') this.setLineStyle('dashed');
      else if (k === 'p') this.activatePrismLens();
      else if (k === 'c') this.setTool(this.tool === 'caliper' ? 'straightedge' : 'caliper');
      else if (k === 'escape') {
        this.firstPoint = null;
        this.syncHud();
      }
    });

    window.addEventListener('resize', () => this.handleResize());
  }

  private unlockAudio(): void {
    this.audio.unlock();
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      this.audio.load(SFX_TRACKS).then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
        }
      });
    } else if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  private playSfx(key: string): void {
    if (!this.audioLoaded) return;
    this.audio.playSfx(key);
  }

  private updateMuteLabel(): void {
    this.elBtnMute.textContent = this.audio.isMuted() ? 'AUDIO: OFF' : 'AUDIO: ON';
  }

  private handleResize(): void {
    const wrap = document.getElementById('map-wrap');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const lvl = this.currentLevel();
    this.renderer.resize(rect.width, rect.height, lvl.gridMax);
  }

  private currentLevel(): LevelConfig {
    return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, this.levelIndex))];
  }

  public startNewCampaign(): void {
    this.score = 0;
    this.crates = 0;
    this.elTitleOverlay.classList.add('hidden');
    this.elModalOverlay.classList.add('hidden');
    this.loadLevel(0);
  }

  public loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.currentLevel();
    this.screen = 'playing';
    this.phase = 'plot_line';
    this.lives = 3;
    this.redrawsThisLevel = 0;
    this.breachesThisLevel = 0;
    this.activeConstraintIndex = 0;
    this.lineStyle = 'solid';
    this.tool = 'straightedge';
    this.firstPoint = null;
    this.feasiblePoly = [];
    this.vertices = [];
    this.selectedVertex = null;
    this.prismScanned = false;
    this.heatwaveTriggered = false;
    this.heatwaveFlash = 0;
    this.shards = [];
    this.testPointFx = [];
    this.breachFx = [];
    this.prismWaves = [];

    this.constraints = lvl.constraints.map((c) => ({
      constraint: c,
      linePlotted: false,
      shaded: false,
      pulseTimer: 0,
    }));

    this.elTitleOverlay.classList.add('hidden');
    this.elModalOverlay.classList.add('hidden');
    this.elHeatwaveBanner.classList.add('hidden');
    this.elHintBox.classList.remove('visible');
    document.getElementById('hud-panel')?.classList.remove('hidden');
    this.elPhaseBanner.classList.remove('hidden');
    this.handleResize();
    this.showToast(`Sector ${lvl.id}: Plot ${lvl.constraints[0].formula}`, 'info', 3.0);
    this.syncHud();
  }

  private setLineStyle(style: LineStyle): void {
    this.lineStyle = style;
    this.playSfx('click');
    this.syncHud();
  }

  private setTool(mode: ToolMode): void {
    this.tool = mode;
    this.playSfx('click');
    this.syncHud();
  }

  private activatePrismLens(): void {
    if (this.screen !== 'playing') return;
    if (this.phase !== 'prism_scan' && this.phase !== 'optimize_vertex') {
      this.showToast('Finish plotting & shading all constraints first!', 'warn', 2.4);
      this.playSfx('click');
      return;
    }
    this.tool = 'prism';
    this.prismScanned = true;
    this.phase = 'optimize_vertex';
    this.testPointFx = [];
    this.playSfx('prism');

    // Compute centroid for radial Prism Lens wave
    let cx = 4;
    let cy = 4;
    if (this.feasiblePoly.length > 0) {
      cx = this.feasiblePoly.reduce((s, p) => s + p.x, 0) / this.feasiblePoly.length;
      cy = this.feasiblePoly.reduce((s, p) => s + p.y, 0) / this.feasiblePoly.length;
    }
    this.prismWaves.push({ cx, cy, timer: 0.9, maxTimer: 0.9 });
    this.showToast('Prism Scan complete! Tap corner vertices to test Relief Impact.', 'ok', 3.2);
    this.syncHud();
  }

  private handleGridTap(gridPt: Point, exactPt: Point): void {
    const lvl = this.currentLevel();

    // If Thermal Caliper is active during plotting, let clicks still work cleanly or switch back
    if (this.phase === 'plot_line') {
      const active = this.constraints[this.activeConstraintIndex];
      if (!active) return;

      if (!this.firstPoint) {
        this.firstPoint = { ...gridPt };
        this.playSfx('snap');
        navigator.vibrate?.(10);
        this.syncHud();
        return;
      }

      if (this.firstPoint.x === gridPt.x && this.firstPoint.y === gridPt.y) {
        this.firstPoint = null;
        this.playSfx('click');
        this.syncHud();
        return;
      }

      const check = verifyPlottedLine(active.constraint, this.firstPoint, gridPt, this.lineStyle);
      if (check.ok) {
        active.linePlotted = true;
        active.p1 = { ...this.firstPoint };
        active.p2 = { ...gridPt };
        active.pulseTimer = 0.85;
        this.firstPoint = null;
        this.phase = 'shade_halfplane';
        this.score += 50;
        this.playSfx('valid');
        navigator.vibrate?.(18);
        this.showToast(
          `Boundary locked! Now tap a TEST POINT on the valid side of ${active.constraint.formula}.`,
          'ok',
          3.4,
        );
      } else {
        // Shatter the blueprint line!
        this.spawnLineShatter(this.firstPoint, gridPt);
        this.firstPoint = null;
        this.redrawsThisLevel++;
        this.shakeTimer = 0.28;
        this.playSfx('shatter');
        navigator.vibrate?.(25);
        if (check.reason === 'wrong_style') {
          const needed = active.constraint.strict ? 'DASHED (< or >)' : 'SOLID (≤ or ≥)';
          this.showToast(`Line shattered! ${active.constraint.formula} needs a ${needed} line.`, 'err', 3.6);
        } else {
          this.showToast(
            `Line shattered! Recheck points on ${active.constraint.formula}.`,
            'err',
            3.4,
          );
        }
      }
      this.syncHud();
      return;
    }

    if (this.phase === 'shade_halfplane') {
      const active = this.constraints[this.activeConstraintIndex];
      if (!active) return;
      if (isOnBoundary(active.constraint, gridPt.x, gridPt.y)) {
        this.showToast('Pick a test point OFF the boundary line!', 'warn', 2.4);
        this.playSfx('click');
        return;
      }

      const res = formatTestPointCheck(active.constraint, gridPt.x, gridPt.y);
      this.testPointFx.push({
        x: gridPt.x,
        y: gridPt.y,
        text: res.text,
        valid: res.valid,
        timer: 2.2,
        maxTimer: 2.2,
      });

      if (res.valid) {
        active.shaded = true;
        this.score += 50;
        this.playSfx('shade');
        navigator.vibrate?.(15);
        this.advanceAfterShade();
      } else {
        this.playSfx('breach');
        this.showToast(`${res.text} — Tap the OTHER side to shade valid half-plane!`, 'warn', 3.0);
      }
      this.syncHud();
      return;
    }

    if (this.phase === 'prism_scan') {
      this.activatePrismLens();
      return;
    }

    if (this.phase === 'optimize_vertex') {
      const activeConstraints = this.constraints.filter((c) => c.shaded).map((c) => c.constraint);

      // Check if tap is near one of the feasible polygon corner vertices
      let nearest: VertexInfo | null = null;
      let bestDist = 0.65;
      for (const v of this.vertices) {
        const d = Math.hypot(v.x - exactPt.x, v.y - exactPt.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = v;
        }
      }

      if (nearest) {
        if (nearest.isOpen) {
          this.triggerBreach(nearest.x, nearest.y, 'Open Dashed Boundary');
          return;
        }
        const alreadySelected =
          this.selectedVertex &&
          Math.hypot(this.selectedVertex.x - nearest.x, this.selectedVertex.y - nearest.y) < 0.05;
        nearest.tested = true;
        this.selectedVertex = { x: nearest.x, y: nearest.y };
        this.playSfx('vertex');
        navigator.vibrate?.(12);
        this.showToast(
          `Vertex (${nearest.x}, ${nearest.y}) → Impact = ${lvl.objX}(${nearest.x}) + ${lvl.objY}(${nearest.y}) = ${nearest.impact}`,
          'info',
          3.0,
        );
        if (alreadySelected) {
          // Second click on same vertex deploys directly!
          this.deploySelectedVertex();
          return;
        }
        this.syncHud();
        return;
      }

      // Check if tapped point is OUTSIDE the feasible region -> Constraint Wall Breach!
      const violated = findViolatedConstraint(activeConstraints, exactPt.x, exactPt.y);
      if (violated) {
        this.triggerBreach(gridPt.x, gridPt.y, violated.label);
        return;
      }

      // Inside feasible region, but not on a corner vertex
      const interiorImpact = Math.round(lvl.objX * gridPt.x + lvl.objY * gridPt.y);
      this.showToast(
        `Interior point (${gridPt.x},${gridPt.y}) = ${interiorImpact}. Maximum always lies at a CORNER vertex!`,
        'info',
        3.0,
      );
      this.playSfx('click');
    }
  }

  private advanceAfterShade(): void {
    const lvl = this.currentLevel();
    const shadedConstraints = this.constraints.filter((c) => c.shaded).map((c) => c.constraint);
    this.feasiblePoly = computeFeasiblePolygon(shadedConstraints, lvl.gridMax);

    // Next unplotted constraint?
    const nextIdx = this.constraints.findIndex((c) => !c.shaded);
    if (nextIdx !== -1) {
      this.activeConstraintIndex = nextIdx;
      this.phase = 'plot_line';
      this.elHintBox.classList.remove('visible');
      this.showToast(
        `Half-plane shaded! Next: plot ${this.constraints[nextIdx].constraint.formula}`,
        'ok',
        2.8,
      );
      return;
    }

    // All current constraints shaded — check if a mid-game Heatwave triggers!
    if (lvl.heatwaveConstraint && !this.heatwaveTriggered) {
      this.heatwaveTriggered = true;
      this.heatwaveFlash = 1.0;
      this.playSfx('heatwave');
      navigator.vibrate?.([30, 40, 30]);
      this.constraints.push({
        constraint: lvl.heatwaveConstraint,
        linePlotted: false,
        shaded: false,
        pulseTimer: 0,
      });
      this.activeConstraintIndex = this.constraints.length - 1;
      this.phase = 'plot_line';
      this.elHeatwaveText.textContent = lvl.heatwaveMessage ?? 'HEATWAVE! New constraint added.';
      this.elHeatwaveBanner.classList.remove('hidden');
      this.showToast(`HEATWAVE! Plot ${lvl.heatwaveConstraint.formula}`, 'err', 4.0);
      return;
    }

    // Ready for Prism Lens scan & vertex optimization!
    this.vertices = buildFeasibleVertices(
      this.feasiblePoly,
      shadedConstraints,
      lvl.objX,
      lvl.objY,
    );
    this.phase = 'prism_scan';
    this.showToast('Feasible Region formed! Activate PRISM LENS to highlight corner vertices.', 'ok', 3.6);
  }

  private triggerBreach(gx: number, gy: number, label: string): void {
    this.lives = Math.max(0, this.lives - 1);
    this.breachesThisLevel++;
    this.shakeTimer = 0.35;
    this.playSfx('breach');
    navigator.vibrate?.(35);
    this.breachFx.push({ x: gx, y: gy, label, timer: 1.6, maxTimer: 1.6 });
    this.showToast(`CONSTRAINT BREACH! Violates ${label}. Integrity -1`, 'err', 3.2);

    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.showModal(
        'FORTRESS BREACHED',
        'Too many constraint wall breaches compromised the relief plan. Re-evaluate the feasible region and try again!',
        `Score: ${this.score}  •  Sector: ${this.currentLevel().code}`,
        false,
        'RETRY SECTOR',
        'MAIN MENU',
      );
    }
    this.syncHud();
  }

  private deploySelectedVertex(): void {
    if (this.screen !== 'playing' || this.phase !== 'optimize_vertex' || !this.selectedVertex) return;
    const lvl = this.currentLevel();
    const chosen = this.vertices.find(
      (v) =>
        Math.hypot(v.x - this.selectedVertex!.x, v.y - this.selectedVertex!.y) < 0.05,
    );
    if (!chosen) return;

    if (chosen.isOptimal) {
      const basePts = 200 + chosen.impact * 4;
      const surplus = this.breachesThisLevel === 0 && this.redrawsThisLevel <= 1;
      const bonus = surplus ? lvl.surplusBonus : 0;
      this.score += basePts + bonus;
      if (surplus) {
        this.crates += 1;
        this.saveData.totalCrates += 1;
        this.playSfx('crate');
      } else {
        this.playSfx('victory');
      }

      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.unlockedLevel = Math.max(
        this.saveData.unlockedLevel,
        Math.min(LEVELS.length, this.levelIndex + 2),
      );
      void saveState('frf_save_v1', this.saveData);

      this.screen = 'level_clear';
      const isLast = this.levelIndex + 1 >= LEVELS.length;
      this.showModal(
        `${lvl.code} OPTIMIZED`,
        `Optimal allocation locked at (${chosen.x} Water, ${chosen.y} Solar) with maximum Relief Impact = ${chosen.impact}!`,
        `Sector Bonus: +${basePts}${surplus ? `  •  Surplus Crate: +${bonus}` : ''}  •  Total: ${this.score}`,
        surplus,
        isLast ? 'COMPLETE CAMPAIGN' : 'NEXT SECTOR',
        'MAIN MENU',
      );
      this.syncHud();
    } else {
      const best = this.vertices.find((v) => v.isOptimal);
      this.playSfx('breach');
      this.showToast(
        `Not optimal! (${chosen.x},${chosen.y}) gives I = ${chosen.impact}. Test other corner vertices for higher impact!`,
        'warn',
        3.6,
      );
      void best;
    }
  }

  private showCampaignVictory(): void {
    this.screen = 'victory';
    this.playSfx('victory');
    this.showModal(
      'CITY RELIEF SECURED',
      'All 5 tactical sectors optimized! Your feasible region logistics saved the city across every constraint and heatwave.',
      `Final Score: ${this.score}  •  Surplus Crates Unlocked: ${this.crates}`,
      this.crates > 0,
      'PLAY AGAIN',
      'MAIN MENU',
    );
    this.syncHud();
  }

  private showModal(
    title: string,
    body: string,
    stats: string,
    showCrate: boolean,
    primaryLabel: string,
    secondaryLabel: string,
  ): void {
    this.elModalTitle.textContent = title;
    this.elModalBody.textContent = body;
    this.elModalStats.textContent = stats;
    this.elModalCrate.classList.toggle('hidden', !showCrate);
    this.elModalPrimaryBtn.textContent = primaryLabel;
    this.elModalSecondaryBtn.textContent = secondaryLabel;
    this.elModalOverlay.classList.remove('hidden');
  }

  private spawnLineShatter(p1: Point, p2: Point): void {
    const s1 = this.renderer.gridToScreen(p1.x, p1.y);
    const s2 = this.renderer.gridToScreen(p2.x, p2.y);
    const baseAngle = Math.atan2(s2.sy - s1.sy, s2.sx - s1.sx);
    const count = 16;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const x = s1.sx + (s2.sx - s1.sx) * t;
      const y = s1.sy + (s2.sy - s1.sy) * t;
      const spread = (Math.random() - 0.5) * 2.4;
      const speed = 70 + Math.random() * 140;
      this.shards.push({
        x,
        y,
        vx: Math.cos(baseAngle + Math.PI / 2 + spread) * speed,
        vy: Math.sin(baseAngle + Math.PI / 2 + spread) * speed,
        len: 10 + Math.random() * 14,
        angle: baseAngle + (Math.random() - 0.5) * 0.6,
        vAngle: (Math.random() - 0.5) * 9,
        life: 0.75,
        maxLife: 0.75,
        color: i % 2 === 0 ? '#fb7185' : '#38bdf8',
      });
    }
  }

  private showToast(text: string, kind: 'info' | 'ok' | 'warn' | 'err', duration = 2.8): void {
    this.toastText = text;
    this.toastKind = kind;
    this.toastTimer = duration;
    this.elToast.textContent = text;
    this.elToast.className = `toast-banner visible toast-${kind}`;
  }

  private syncHud(): void {
    const lvl = this.currentLevel();
    this.elHudSector.textContent = `${lvl.code}: ${lvl.name}`;
    this.elHudScore.textContent = String(this.score);
    this.elHudLives.textContent = '◆'.repeat(this.lives) + '◇'.repeat(Math.max(0, 3 - this.lives));
    this.elHudCrates.textContent = String(this.crates);
    this.elObjFormula.textContent = `MAXIMIZE ${lvl.objLabel}`;

    // Phase banner
    const active = this.constraints[this.activeConstraintIndex];
    if (this.screen !== 'playing') {
      this.elPhaseBanner.textContent = 'TACTICAL BLUEPRINT STANDBY';
    } else if (this.phase === 'plot_line' && active) {
      const styleWord = active.constraint.strict ? 'DASHED' : 'SOLID';
      this.elPhaseBanner.textContent = this.firstPoint
        ? `STEP 1: Snap 2nd point for ${active.constraint.formula} (${styleWord})`
        : `STEP 1: Plot ${active.constraint.formula} — Select ${styleWord} & snap 2 points`;
    } else if (this.phase === 'shade_halfplane' && active) {
      this.elPhaseBanner.textContent = `STEP 2: Tap a TEST POINT on the valid side of ${active.constraint.formula}`;
    } else if (this.phase === 'prism_scan') {
      this.elPhaseBanner.textContent = 'STEP 3: Activate PRISM LENS to scan feasible corner vertices';
    } else if (this.phase === 'optimize_vertex') {
      this.elPhaseBanner.textContent = `STEP 4: Test corner vertices in ${lvl.objLabel}, then DEPLOY optimal corner`;
    }

    // Hint box text
    if (active && (this.phase === 'plot_line' || this.phase === 'shade_halfplane')) {
      this.elHintBox.textContent =
        this.phase === 'plot_line'
          ? `Hint: ${active.constraint.hint}`
          : `Hint: Test (0,0) or another point — if true, shade that side!`;
    } else {
      this.elHintBox.textContent = `Hint: Evaluate ${lvl.objLabel} at each glowing solid diamond vertex.`;
    }

    // Constraint list
    this.elConstraintList.innerHTML = '';
    this.constraints.forEach((item, idx) => {
      const div = document.createElement('div');
      const isCurrent =
        this.screen === 'playing' &&
        (this.phase === 'plot_line' || this.phase === 'shade_halfplane') &&
        idx === this.activeConstraintIndex;
      div.className = `constraint-row ${item.shaded ? 'done' : isCurrent ? 'active' : 'pending'}${item.constraint.isHeatwave ? ' heatwave' : ''}`;
      const status = item.shaded ? 'SHADED ✓' : item.linePlotted ? 'SHADE NOW' : isCurrent ? 'PLOT LINE' : 'QUEUED';
      div.innerHTML = `
        <div class="c-left">
          <span class="c-dot dot-${item.constraint.color}"></span>
          <span class="c-formula">${item.constraint.formula}</span>
          <span class="c-label">${item.constraint.label}</span>
        </div>
        <span class="c-status">${status}</span>
      `;
      this.elConstraintList.appendChild(div);
    });

    // Vertex evaluation log
    this.elVertexLog.innerHTML = '';
    if (!this.prismScanned) {
      this.elVertexLog.innerHTML = '<div class="v-empty">Scan feasible region with Prism Lens to reveal vertices.</div>';
    } else {
      for (const v of this.vertices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isSel =
          this.selectedVertex !== null &&
          Math.hypot(this.selectedVertex.x - v.x, this.selectedVertex.y - v.y) < 0.05;
        btn.className = `v-chip ${v.isOpen ? 'open' : isSel ? 'selected' : v.tested ? 'tested' : ''}`;
        btn.textContent = v.isOpen
          ? `(${v.x},${v.y}) OPEN`
          : v.tested
            ? `(${v.x},${v.y}) → ${v.impact}`
            : `(${v.x},${v.y}) ?`;
        btn.addEventListener('click', () => {
          this.unlockAudio();
          if (v.isOpen) {
            this.triggerBreach(v.x, v.y, 'Open Dashed Boundary');
          } else {
            v.tested = true;
            this.selectedVertex = { x: v.x, y: v.y };
            this.playSfx('vertex');
            this.syncHud();
          }
        });
        this.elVertexLog.appendChild(btn);
      }
    }

    // Tool & line style active states
    this.elBtnSolid.classList.toggle('active', this.lineStyle === 'solid');
    this.elBtnDashed.classList.toggle('active', this.lineStyle === 'dashed');
    this.elBtnStraightedge.classList.toggle('active', this.tool === 'straightedge');
    this.elBtnPrism.classList.toggle('active', this.tool === 'prism' || this.phase === 'prism_scan');
    this.elBtnPrism.classList.toggle('pulse-cta', this.phase === 'prism_scan');
    this.elBtnCaliper.classList.toggle('active', this.tool === 'caliper');

    const canDeploy = this.screen === 'playing' && this.phase === 'optimize_vertex' && this.selectedVertex !== null;
    this.elBtnDeploy.disabled = !canDeploy;
    this.elBtnDeploy.textContent = this.selectedVertex
      ? `DEPLOY AT (${this.selectedVertex.x}, ${this.selectedVertex.y})`
      : 'SELECT A VERTEX';
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    const gridMax = this.currentLevel().gridMax;
    if (Math.abs(ax) > 0.45 || Math.abs(ay) > 0.45) {
      this.cursorGrid.x = Math.max(0, Math.min(gridMax, this.cursorGrid.x + Math.sign(ax)));
      this.cursorGrid.y = Math.max(0, Math.min(gridMax, this.cursorGrid.y - Math.sign(ay)));
      this.hoverGrid = { ...this.cursorGrid };
      this.hoverExact = { ...this.cursorGrid };
      this.gamepadCooldown = 0.16;
    }
    if (pad.buttons[0]?.pressed) {
      this.gamepadCooldown = 0.28;
      if (this.screen === 'title') this.startNewCampaign();
      else if (this.screen === 'playing') this.handleGridTap(this.cursorGrid, this.cursorGrid);
    } else if (pad.buttons[1]?.pressed) {
      this.gamepadCooldown = 0.28;
      this.setLineStyle(this.lineStyle === 'solid' ? 'dashed' : 'solid');
    } else if (pad.buttons[2]?.pressed) {
      this.gamepadCooldown = 0.28;
      this.activatePrismLens();
    }
  }

  public step(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.time += clampedDt;
    this.pollGamepad(clampedDt);

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - clampedDt);
    if (this.heatwaveFlash > 0) this.heatwaveFlash = Math.max(0, this.heatwaveFlash - clampedDt * 0.9);

    for (const c of this.constraints) {
      if (c.pulseTimer > 0) c.pulseTimer = Math.max(0, c.pulseTimer - clampedDt);
    }

    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.vy += 190 * clampedDt;
      s.angle += s.vAngle * clampedDt;
      s.life -= clampedDt;
      if (s.life <= 0) this.shards.splice(i, 1);
    }

    for (let i = this.testPointFx.length - 1; i >= 0; i--) {
      this.testPointFx[i].timer -= clampedDt;
      if (this.testPointFx[i].timer <= 0) this.testPointFx.splice(i, 1);
    }

    for (let i = this.breachFx.length - 1; i >= 0; i--) {
      this.breachFx[i].timer -= clampedDt;
      if (this.breachFx[i].timer <= 0) this.breachFx.splice(i, 1);
    }

    for (let i = this.prismWaves.length - 1; i >= 0; i--) {
      this.prismWaves[i].timer -= clampedDt;
      if (this.prismWaves[i].timer <= 0) this.prismWaves.splice(i, 1);
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= clampedDt;
      if (this.toastTimer <= 0) {
        this.elToast.classList.remove('visible');
      }
    }

    this.renderFrame();
  }

  private renderFrame(): void {
    const lvl = this.currentLevel();
    this.renderer.render({
      isTitle: this.screen === 'title',
      time: this.time,
      gridMax: lvl.gridMax,
      phase: this.phase,
      tool: this.tool,
      lineStyle: this.lineStyle,
      constraints: this.constraints,
      activeConstraintIndex: this.activeConstraintIndex,
      firstPoint: this.firstPoint,
      hoverGrid: this.hoverGrid,
      hoverExact: this.hoverExact,
      feasiblePoly: this.feasiblePoly,
      vertices: this.vertices,
      selectedVertex: this.selectedVertex,
      prismScanned: this.prismScanned,
      heatwaveActive: this.heatwaveTriggered,
      heatwaveFlash: this.heatwaveFlash,
      shards: this.shards,
      testPointFx: this.testPointFx,
      breachFx: this.breachFx,
      prismWaves: this.prismWaves,
      objX: lvl.objX,
      objY: lvl.objY,
      shakeTimer: this.shakeTimer,
    });
  }

  private loop(ts: number): void {
    const dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    if (!this.paused) {
      this.step(dt);
    }
    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  /** Helper for deterministic automated verification & playtests. */
  public autoSolveStep(): void {
    if (this.screen === 'title') {
      this.startNewCampaign();
      return;
    }
    if (this.screen !== 'playing') return;
    const lvl = this.currentLevel();

    if (this.phase === 'plot_line') {
      const active = this.constraints[this.activeConstraintIndex];
      if (!active) return;
      this.lineStyle = active.constraint.strict ? 'dashed' : 'solid';
      const [p1, p2] = findIntegerPointsOnConstraint(active.constraint, lvl.gridMax);
      this.firstPoint = null;
      this.handleGridTap(p1, p1);
      this.handleGridTap(p2, p2);
    } else if (this.phase === 'shade_halfplane') {
      const active = this.constraints[this.activeConstraintIndex];
      if (!active) return;
      for (let x = 0; x <= lvl.gridMax; x++) {
        for (let y = 0; y <= lvl.gridMax; y++) {
          if (!isOnBoundary(active.constraint, x, y) && satisfiesConstraint(active.constraint, x, y, false)) {
            this.handleGridTap({ x, y }, { x, y });
            return;
          }
        }
      }
    } else if (this.phase === 'prism_scan') {
      this.activatePrismLens();
    } else if (this.phase === 'optimize_vertex') {
      const best = this.vertices.find((v) => v.isOptimal);
      if (best) {
        best.tested = true;
        this.selectedVertex = { x: best.x, y: best.y };
        this.deploySelectedVertex();
      }
    }
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const mappedScreen: 'title' | 'playing' | 'gameover' =
          self.screen === 'title'
            ? 'title'
            : self.screen === 'gameover'
              ? 'gameover'
              : 'playing';
        return {
          screen: mappedScreen,
          subscreen: self.screen,
          phase: self.phase,
          level: self.levelIndex + 1,
          score: self.score,
          lives: self.lives,
          crates: self.crates,
          activeConstraintIndex: self.activeConstraintIndex,
          lineStyle: self.lineStyle,
          tool: self.tool,
          prismScanned: self.prismScanned,
          heatwaveActive: self.heatwaveTriggered,
          selectedVertex: self.selectedVertex,
          player: self.hoverGrid ?? self.cursorGrid,
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startLevel(index: number) {
        self.loadLevel(index);
      },
      autoSolveStep() {
        self.autoSolveStep();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new FeasibleRegionFortress();
});
