import Phaser from 'phaser';
import {
  GRID_MAX_X,
  GRID_MAX_Y,
  GRID_MIN_X,
  GRID_MIN_Y,
  LEVELS,
  formatSlope,
  isPointOnPerpendicularBisector,
} from './levels';
import { GridPoint, GameStateSnapshot, LevelConfig, SaveData } from './types';
import { SurveyorAudio } from './audio';
import { HudController } from './hud';
import { loadState, saveState } from '@pillowfort/web-kit/platform';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: number;
}

export class SurveyorScene extends Phaser.Scene {
  private audio!: SurveyorAudio;
  private hud!: HudController;

  // Game state
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private levelIndex = 0;
  private score = 0;
  private totalOverloads = 0;
  private levelOverloads = 0;
  private overloadActive = false;
  private overloadPoint: GridPoint | null = null;
  private bisectorStep: 1 | 2 = 1;
  private bisectorAnchor: GridPoint | null = null;
  private levelComplete = false;
  private completeDelayTimer = 0;
  private pendingCompleteModal = false;
  private paused = false;

  // Cursor / input state
  private cursorGrid: GridPoint = { x: 0, y: 0 };
  private hasHovered = false;
  private gamepadCooldown = 0;
  private prevGamepadA = false;
  private prevGamepadB = false;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private originX = 640;
  private originY = 360;
  private cellSize = 48;

  // Phaser Display Objects
  private bgTile!: Phaser.GameObjects.TileSprite;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private cursorGfx!: Phaser.GameObjects.Graphics;

  private axisLabels: Phaser.GameObjects.Text[] = [];
  private towerASprite!: Phaser.GameObjects.Image;
  private towerBSprite!: Phaser.GameObjects.Image;
  private holoASprite!: Phaser.GameObjects.Image;
  private holoBSprite!: Phaser.GameObjects.Image;
  private repeaterSprite!: Phaser.GameObjects.Image;
  private bisectorNodeSprite!: Phaser.GameObjects.Image;
  private faultSprite!: Phaser.GameObjects.Image;

  private labelA!: Phaser.GameObjects.Text;
  private labelB!: Phaser.GameObjects.Text;
  private ratioLabel1!: Phaser.GameObjects.Text;
  private ratioLabel2!: Phaser.GameObjects.Text;
  private cursorBadge!: Phaser.GameObjects.Text;
  private faultBadge!: Phaser.GameObjects.Text;

  // Visual timers & pools
  private elapsed = 0;
  private holoGrow = 0;
  private linkProgress = 0;
  private sparks: SparkParticle[] = [];
  private rings: ShockwaveRing[] = [];
  private sparkSpawnAccum = 0;
  private savedData: SaveData = { highestLevel: 0, bestScore: 0 };

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyHandler?: (e: KeyboardEvent) => void;

  constructor() {
    super({ key: 'SurveyorScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.totalOverloads = 0;
    this.levelOverloads = 0;
    this.overloadActive = false;
    this.overloadPoint = null;
    this.bisectorStep = 1;
    this.bisectorAnchor = null;
    this.levelComplete = false;
    this.completeDelayTimer = 0;
    this.pendingCompleteModal = false;
    this.paused = false;
    this.elapsed = 0;
    this.holoGrow = 0;
    this.linkProgress = 0;
    this.sparks = [];
    this.rings = [];
  }

  public preload(): void {
    this.load.image('topo_map', 'assets/backgrounds/topo_map.png');
    this.load.image('city_tower', 'assets/sprites/city_tower.png');
    this.load.image('repeater_station', 'assets/sprites/repeater_station.png');
    this.load.image('holo_skyscrapers', 'assets/sprites/holo_skyscrapers.png');
  }

  public create(): void {
    this.audio = new SurveyorAudio();

    // Tiled topographic background
    this.bgTile = this.add
      .tileSprite(0, 0, this.scale.width, this.scale.height, 'topo_map')
      .setOrigin(0, 0)
      .setDepth(0);

    // Static grid & contour graphics layer
    this.gridGfx = this.add.graphics().setDepth(2);

    // Dynamic fiber links, pulses, sparks, and corridors layer
    this.fxGfx = this.add.graphics().setDepth(5);

    // Holographic skyscraper city expansion rings (behind towers)
    this.holoASprite = this.add
      .image(0, 0, 'holo_skyscrapers')
      .setDepth(4)
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.holoBSprite = this.add
      .image(0, 0, 'holo_skyscrapers')
      .setDepth(4)
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD);

    // City towers A and B
    this.towerASprite = this.add.image(0, 0, 'city_tower').setDepth(7);
    this.towerBSprite = this.add
      .image(0, 0, 'city_tower')
      .setDepth(7)
      .setTint(0xffdf9e);

    // Repeater station (exact midpoint/partition)
    this.repeaterSprite = this.add
      .image(0, 0, 'repeater_station')
      .setDepth(8)
      .setVisible(false);

    // Secondary node for perpendicular bisector anchor
    this.bisectorNodeSprite = this.add
      .image(0, 0, 'repeater_station')
      .setDepth(8)
      .setTint(0xffd27d)
      .setVisible(false);

    // Faulty sparking node on overload
    this.faultSprite = this.add
      .image(0, 0, 'repeater_station')
      .setDepth(9)
      .setTint(0xff4466)
      .setVisible(false);

    // Cursor reticle graphics
    this.cursorGfx = this.add.graphics().setDepth(11);

    // Crisp canvas badges
    const badgeStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e8f7ff',
      backgroundColor: '#061626cc',
      padding: { x: 6, y: 3 },
    };

    this.labelA = this.add.text(0, 0, '', { ...badgeStyle, color: '#00e5ff' }).setOrigin(0.5, 0).setDepth(12);
    this.labelB = this.add.text(0, 0, '', { ...badgeStyle, color: '#ffb84d' }).setOrigin(0.5, 0).setDepth(12);
    this.ratioLabel1 = this.add
      .text(0, 0, '', { ...badgeStyle, color: '#00ff9d', fontSize: '11px' })
      .setOrigin(0.5)
      .setDepth(12)
      .setVisible(false);
    this.ratioLabel2 = this.add
      .text(0, 0, '', { ...badgeStyle, color: '#00ff9d', fontSize: '11px' })
      .setOrigin(0.5)
      .setDepth(12)
      .setVisible(false);
    this.cursorBadge = this.add
      .text(0, 0, '', { ...badgeStyle, color: '#00e5ff', fontSize: '12px' })
      .setOrigin(0, 1)
      .setDepth(13)
      .setVisible(false);
    this.faultBadge = this.add
      .text(0, 0, 'OVERLOAD! CLICK TO RESET', {
        ...badgeStyle,
        color: '#ffccd5',
        backgroundColor: '#8c1028ee',
        fontSize: '11px',
      })
      .setOrigin(0.5, 1)
      .setDepth(14)
      .setVisible(false);

    // Build axis coordinate labels pool
    this.createAxisLabels();

    // Initialize HUD
    this.hud = new HudController({
      onStart: () => this.startGame(),
      onResetBreaker: () => this.resetBreaker(),
      onNextLevel: () => this.nextLevel(),
      onToggleMute: () => this.audio.toggleMute(),
    });
    this.hud.setMuteVisual(this.audio.isMuted());
    this.hud.showTitle();

    // Load saved progress asynchronously
    void loadState<SaveData>('relay_surveyor_save', { highestLevel: 0, bestScore: 0 }).then((data) => {
      this.savedData = data;
    });

    // Pointer input
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      const g = this.screenToGrid(pointer.x, pointer.y);
      if (g) {
        this.setCursorGrid(g.x, g.y, true);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      void this.audio.initAndUnlock();
      const g = this.screenToGrid(pointer.x, pointer.y);
      if (!g) return;
      this.setCursorGrid(g.x, g.y, false);
      this.handleGridAction(g.x, g.y);
    });

    // Keyboard input
    this.keyHandler = (e: KeyboardEvent) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.setCursorGrid(Math.max(GRID_MIN_X, this.cursorGrid.x - 1), this.cursorGrid.y, true);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.setCursorGrid(Math.min(GRID_MAX_X, this.cursorGrid.x + 1), this.cursorGrid.y, true);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.setCursorGrid(this.cursorGrid.x, Math.min(GRID_MAX_Y, this.cursorGrid.y + 1), true);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.setCursorGrid(this.cursorGrid.x, Math.max(GRID_MIN_Y, this.cursorGrid.y - 1), true);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (this.pendingCompleteModal && !this.completeDelayTimer) {
          this.nextLevel();
        } else {
          this.handleGridAction(this.cursorGrid.x, this.cursorGrid.y);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        if (this.overloadActive) this.resetBreaker();
      } else if (e.key === 'h' || e.key === 'H') {
        this.hud.toggleHint();
      } else if (e.key === 'm' || e.key === 'M') {
        const muted = this.audio.toggleMute();
        this.hud.setMuteVisual(muted);
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    // Responsive resize
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    });

    // Initial layout & load level 0 for animated title backdrop
    this.layoutViewport(this.scale.width, this.scale.height);
    this.loadLevel(0, true);
  }

  private createAxisLabels(): void {
    this.axisLabels.forEach((t) => t.destroy());
    this.axisLabels = [];
    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '11px',
      color: '#7daac4',
    };
    for (let x = GRID_MIN_X; x <= GRID_MAX_X; x++) {
      if (x === 0) continue;
      const t = this.add.text(0, 0, String(x), style).setOrigin(0.5, 0).setDepth(3);
      t.setData('axis', 'x');
      t.setData('val', x);
      this.axisLabels.push(t);
    }
    for (let y = GRID_MIN_Y; y <= GRID_MAX_Y; y++) {
      if (y === 0) continue;
      const t = this.add.text(0, 0, String(y), style).setOrigin(1, 0.5).setDepth(3);
      t.setData('axis', 'y');
      t.setData('val', y);
      this.axisLabels.push(t);
    }
    // Origin and axis letter badges
    const originTxt = this.add.text(0, 0, '0', { ...style, color: '#9ed4f0' }).setOrigin(1, 0).setDepth(3);
    originTxt.setData('axis', 'origin');
    this.axisLabels.push(originTxt);

    const xTag = this.add
      .text(0, 0, 'X', { ...style, fontSize: '12px', fontStyle: 'bold', color: '#00e5ff' })
      .setOrigin(0, 0.5)
      .setDepth(3);
    xTag.setData('axis', 'xTag');
    this.axisLabels.push(xTag);

    const yTag = this.add
      .text(0, 0, 'Y', { ...style, fontSize: '12px', fontStyle: 'bold', color: '#00e5ff' })
      .setOrigin(0.5, 1)
      .setDepth(3);
    yTag.setData('axis', 'yTag');
    this.axisLabels.push(yTag);
  }

  private layoutViewport(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    if (this.bgTile) {
      this.bgTile.setSize(this.viewW, this.viewH);
    }

    const compact = this.viewH < 480;
    const topSafe = compact ? 66 : 84;
    const bottomSafe = compact ? 52 : 68;
    const sideSafe = compact ? 28 : 44;

    const availW = Math.max(200, this.viewW - sideSafe * 2);
    const availH = Math.max(140, this.viewH - topSafe - bottomSafe);

    const cols = GRID_MAX_X - GRID_MIN_X; // 16
    const rows = GRID_MAX_Y - GRID_MIN_Y; // 10

    this.cellSize = Math.max(18, Math.floor(Math.min(availW / (cols + 0.8), availH / (rows + 0.8))));
    this.originX = Math.round(this.viewW * 0.5);
    this.originY = Math.round(topSafe + availH * 0.5);

    this.drawStaticGrid();
    this.syncLevelSpritePositions();
  }

  private gridToScreen(gx: number, gy: number): { x: number; y: number } {
    return {
      x: this.originX + gx * this.cellSize,
      y: this.originY - gy * this.cellSize,
    };
  }

  private screenToGrid(sx: number, sy: number): GridPoint | null {
    const gx = Math.round((sx - this.originX) / this.cellSize);
    const gy = Math.round((this.originY - sy) / this.cellSize);
    if (gx < GRID_MIN_X || gx > GRID_MAX_X || gy < GRID_MIN_Y || gy > GRID_MAX_Y) {
      return null;
    }
    return { x: gx, y: gy };
  }

  private drawStaticGrid(): void {
    const g = this.gridGfx;
    g.clear();

    const left = this.originX + GRID_MIN_X * this.cellSize;
    const right = this.originX + GRID_MAX_X * this.cellSize;
    const top = this.originY - GRID_MAX_Y * this.cellSize;
    const bottom = this.originY - GRID_MIN_Y * this.cellSize;
    const pad = Math.round(this.cellSize * 0.45);

    // Subtle dark cartographic plate behind coordinate grid for high contrast
    g.fillStyle(0x04101c, 0.56);
    g.fillRoundedRect(left - pad, top - pad, right - left + pad * 2, bottom - top + pad * 2, 12);
    g.lineStyle(1.5, 0x00e5ff, 0.25);
    g.strokeRoundedRect(left - pad, top - pad, right - left + pad * 2, bottom - top + pad * 2, 12);

    // Minor grid lines
    for (let x = GRID_MIN_X; x <= GRID_MAX_X; x++) {
      const px = this.originX + x * this.cellSize;
      const isAxis = x === 0;
      g.lineStyle(isAxis ? 2 : 1, isAxis ? 0x00e5ff : 0x2b627f, isAxis ? 0.65 : 0.32);
      g.lineBetween(px, top, px, bottom);
    }

    for (let y = GRID_MIN_Y; y <= GRID_MAX_Y; y++) {
      const py = this.originY - y * this.cellSize;
      const isAxis = y === 0;
      g.lineStyle(isAxis ? 2 : 1, isAxis ? 0x00e5ff : 0x2b627f, isAxis ? 0.65 : 0.32);
      g.lineBetween(left, py, right, py);
    }

    // Crisp intersection dots
    g.fillStyle(0x52b8d8, 0.42);
    for (let x = GRID_MIN_X; x <= GRID_MAX_X; x++) {
      const px = this.originX + x * this.cellSize;
      for (let y = GRID_MIN_Y; y <= GRID_MAX_Y; y++) {
        const py = this.originY - y * this.cellSize;
        g.fillCircle(px, py, 1.6);
      }
    }

    // Position axis labels cleanly
    const fontSize = this.cellSize < 30 ? '9px' : '11px';
    const showAll = this.cellSize >= 26;
    for (const lbl of this.axisLabels) {
      lbl.setFontSize(fontSize);
      const axis = lbl.getData('axis') as string;
      const val = lbl.getData('val') as number;
      if (axis === 'x') {
        const visible = showAll || val % 2 === 0;
        lbl.setVisible(visible);
        lbl.setPosition(this.originX + val * this.cellSize, this.originY + 5);
      } else if (axis === 'y') {
        const visible = showAll || val % 2 === 0;
        lbl.setVisible(visible);
        lbl.setPosition(this.originX - 6, this.originY - val * this.cellSize);
      } else if (axis === 'origin') {
        lbl.setPosition(this.originX - 5, this.originY + 4);
      } else if (axis === 'xTag') {
        lbl.setPosition(right + 6, this.originY);
      } else if (axis === 'yTag') {
        lbl.setPosition(this.originX, top - 4);
      }
    }
  }

  private getCurrentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] || LEVELS[0];
  }

  public startGame(): void {
    void this.audio.initAndUnlock();
    this.screen = 'playing';
    this.score = 0;
    this.totalOverloads = 0;
    this.hud.showPlaying();
    this.loadLevel(0, false);
    this.audio.playReset();
  }

  private loadLevel(index: number, isTitlePreview: boolean): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.getCurrentLevel();

    this.levelOverloads = 0;
    this.overloadActive = false;
    this.overloadPoint = null;
    this.bisectorStep = 1;
    this.bisectorAnchor = null;
    this.levelComplete = isTitlePreview;
    this.completeDelayTimer = 0;
    this.pendingCompleteModal = false;
    this.holoGrow = isTitlePreview ? 1 : 0;
    this.linkProgress = isTitlePreview ? 1 : 0;
    this.sparks = [];
    this.rings = [];

    this.repeaterSprite.setVisible(isTitlePreview);
    this.bisectorNodeSprite.setVisible(false);
    this.faultSprite.setVisible(false);
    this.faultBadge.setVisible(false);
    this.ratioLabel1.setVisible(false);
    this.ratioLabel2.setVisible(false);

    this.syncLevelSpritePositions();

    if (!isTitlePreview) {
      this.hud.updateLevel(lvl, this.levelIndex, LEVELS.length, this.bisectorStep);
      this.hud.updateStats(this.score, this.totalOverloads);
      this.hud.updateOverload(false, 'SIGNAL READY');
      this.setCursorGrid(0, 0, false);
    }
  }

  private syncLevelSpritePositions(): void {
    const lvl = this.getCurrentLevel();
    const posA = this.gridToScreen(lvl.towerA.x, lvl.towerA.y);
    const posB = this.gridToScreen(lvl.towerB.x, lvl.towerB.y);
    const posT = this.gridToScreen(lvl.target.x, lvl.target.y);

    const towerScale = (this.cellSize * 1.15) / 256;
    const repeaterScale = (this.cellSize * 0.92) / 256;
    const holoScale = (this.cellSize * 2.15) / 256;

    this.towerASprite.setPosition(posA.x, posA.y).setScale(towerScale);
    this.towerBSprite.setPosition(posB.x, posB.y).setScale(towerScale);

    this.holoASprite.setPosition(posA.x, posA.y).setScale(holoScale * this.holoGrow);
    this.holoBSprite.setPosition(posB.x, posB.y).setScale(holoScale * this.holoGrow);

    this.repeaterSprite.setPosition(posT.x, posT.y).setScale(repeaterScale);

    if (this.bisectorAnchor) {
      const posQ = this.gridToScreen(this.bisectorAnchor.x, this.bisectorAnchor.y);
      this.bisectorNodeSprite.setPosition(posQ.x, posQ.y).setScale(repeaterScale * 0.85);
    }

    if (this.overloadPoint) {
      const posF = this.gridToScreen(this.overloadPoint.x, this.overloadPoint.y);
      this.faultSprite.setPosition(posF.x, posF.y).setScale(repeaterScale);
      this.faultBadge.setPosition(posF.x, posF.y - this.cellSize * 0.65);
    }

    const labelOffset = Math.round(this.cellSize * 0.66);
    this.labelA
      .setText(`A (${lvl.towerA.x}, ${lvl.towerA.y})`)
      .setPosition(posA.x, posA.y + labelOffset);
    this.labelB
      .setText(`B (${lvl.towerB.x}, ${lvl.towerB.y})`)
      .setPosition(posB.x, posB.y + labelOffset);

    // Ratio marker pills along A->T and T->B
    const mid1X = (posA.x + posT.x) * 0.5;
    const mid1Y = (posA.y + posT.y) * 0.5 - 16;
    const mid2X = (posT.x + posB.x) * 0.5;
    const mid2Y = (posT.y + posB.y) * 0.5 - 16;
    this.ratioLabel1.setPosition(mid1X, mid1Y);
    this.ratioLabel2.setPosition(mid2X, mid2Y);
  }

  private setCursorGrid(gx: number, gy: number, playTick: boolean): void {
    const changed = gx !== this.cursorGrid.x || gy !== this.cursorGrid.y;
    this.cursorGrid = { x: gx, y: gy };
    this.hasHovered = true;
    if (changed && playTick && this.screen === 'playing') {
      this.audio.playTick();
    }
    const lvl = this.getCurrentLevel();
    let extra = '';
    if (lvl.type === 'bisector' && this.bisectorStep === 2 && !this.levelComplete) {
      const dx = gx - lvl.target.x;
      const dy = gy - lvl.target.y;
      extra = `m = ${formatSlope(dx, dy)}`;
    }
    this.hud.updateCursor(this.cursorGrid, extra);
  }

  public handleGridAction(gx: number, gy: number): boolean {
    if (this.screen !== 'playing' || this.levelComplete) return false;
    const lvl = this.getCurrentLevel();

    // If overloaded, clicking the sparking faulty station resets the breaker!
    if (this.overloadActive) {
      if (this.overloadPoint && this.overloadPoint.x === gx && this.overloadPoint.y === gy) {
        this.resetBreaker();
        return true;
      }
      // Locked out: buzz feedback
      this.audio.playOverload();
      this.cameras.main.shake(120, 0.004);
      return false;
    }

    // Ignore clicking directly on Tower A or Tower B
    if (
      (gx === lvl.towerA.x && gy === lvl.towerA.y) ||
      (gx === lvl.towerB.x && gy === lvl.towerB.y)
    ) {
      this.hud.updateOverload(false, 'TOWER SITE OCCUPIED — PLOT BETWEEN A & B');
      return false;
    }

    // Bisector Step 2: check perpendicular bisector condition
    if (lvl.type === 'bisector' && this.bisectorStep === 2) {
      if (isPointOnPerpendicularBisector(lvl, { x: gx, y: gy })) {
        this.bisectorAnchor = { x: gx, y: gy };
        this.completeCurrentLevel();
        return true;
      } else {
        this.triggerOverload(gx, gy);
        return false;
      }
    }

    // Standard Midpoint, Partition, or Bisector Step 1
    if (gx === lvl.target.x && gy === lvl.target.y) {
      if (lvl.type === 'bisector') {
        // Lock in Midpoint M and advance to Step 2
        this.bisectorStep = 2;
        this.audio.playPlace();
        this.audio.playLink();
        const posM = this.gridToScreen(lvl.target.x, lvl.target.y);
        this.repeaterSprite.setPosition(posM.x, posM.y).setVisible(true).setScale(0.01);
        const targetScale = (this.cellSize * 0.92) / 256;
        this.tweens.add({
          targets: this.repeaterSprite,
          scale: targetScale,
          duration: 320,
          ease: 'Back.easeOut',
        });
        this.spawnRing(posM.x, posM.y, 0x00ff9d, this.cellSize * 1.9);
        this.hud.updateLevel(lvl, this.levelIndex, LEVELS.length, 2);
        this.hud.updateOverload(false, 'MIDPOINT LOCKED — ANCHOR PERP CORRIDOR');
        return true;
      } else {
        this.completeCurrentLevel();
        return true;
      }
    } else {
      this.triggerOverload(gx, gy);
      return false;
    }
  }

  private triggerOverload(gx: number, gy: number): void {
    this.overloadActive = true;
    this.overloadPoint = { x: gx, y: gy };
    this.totalOverloads += 1;
    this.levelOverloads += 1;

    const pos = this.gridToScreen(gx, gy);
    const repeaterScale = (this.cellSize * 0.92) / 256;
    this.faultSprite.setPosition(pos.x, pos.y).setScale(repeaterScale).setVisible(true);
    this.faultBadge.setPosition(pos.x, pos.y - this.cellSize * 0.65).setVisible(true);

    this.audio.playOverload();
    this.cameras.main.shake(220, 0.008);
    this.spawnRing(pos.x, pos.y, 0xff4466, this.cellSize * 2.2);
    this.emitSparks(pos.x, pos.y, 18);

    // Also emit sparks from Tower A & B to show nearby station overload
    const lvl = this.getCurrentLevel();
    const posA = this.gridToScreen(lvl.towerA.x, lvl.towerA.y);
    const posB = this.gridToScreen(lvl.towerB.x, lvl.towerB.y);
    this.emitSparks(posA.x, posA.y, 10);
    this.emitSparks(posB.x, posB.y, 10);

    this.hud.updateStats(this.score, this.totalOverloads);
    this.hud.updateOverload(true, 'SIGNAL DROP — OVERLOAD LOCKOUT');
    navigator.vibrate?.([35, 30, 50]);
  }

  public resetBreaker(): void {
    if (!this.overloadActive) return;
    if (this.overloadPoint) {
      const pos = this.gridToScreen(this.overloadPoint.x, this.overloadPoint.y);
      this.spawnRing(pos.x, pos.y, 0x00e5ff, this.cellSize * 1.6);
    }
    this.overloadActive = false;
    this.overloadPoint = null;
    this.faultSprite.setVisible(false);
    this.faultBadge.setVisible(false);
    this.audio.playReset();
    this.hud.updateOverload(false, 'BREAKER RESET — SIGNAL READY');
    navigator.vibrate?.(15);
  }

  private completeCurrentLevel(): void {
    const lvl = this.getCurrentLevel();
    this.levelComplete = true;
    this.pendingCompleteModal = true;
    this.completeDelayTimer = 1.35;

    const bonus = Math.max(400, 1500 - this.levelOverloads * 200);
    this.score += bonus;
    this.hud.updateStats(this.score, this.totalOverloads);
    this.hud.updateOverload(false, 'FIBER LINK ESTABLISHED — CITIES EXPANDING');

    this.audio.playPlace();
    this.audio.playLink();
    this.audio.playComplete();
    navigator.vibrate?.(25);

    const posT = this.gridToScreen(lvl.target.x, lvl.target.y);
    const repeaterScale = (this.cellSize * 0.92) / 256;
    this.repeaterSprite.setPosition(posT.x, posT.y).setVisible(true).setScale(0.01);
    this.tweens.add({
      targets: this.repeaterSprite,
      scale: repeaterScale,
      duration: 380,
      ease: 'Back.easeOut',
    });
    this.spawnRing(posT.x, posT.y, 0x00ff9d, this.cellSize * 2.5);

    if (lvl.type === 'bisector' && this.bisectorAnchor) {
      const posQ = this.gridToScreen(this.bisectorAnchor.x, this.bisectorAnchor.y);
      this.bisectorNodeSprite.setPosition(posQ.x, posQ.y).setVisible(true).setScale(0.01);
      this.tweens.add({
        targets: this.bisectorNodeSprite,
        scale: repeaterScale * 0.85,
        duration: 380,
        ease: 'Back.easeOut',
      });
      this.spawnRing(posQ.x, posQ.y, 0xffb84d, this.cellSize * 2.1);
    }

    // Show crisp ratio markers
    if (lvl.type === 'partition' || lvl.type === 'midpoint') {
      this.ratioLabel1.setText(`${lvl.ratioM} part${lvl.ratioM > 1 ? 's' : ''}`).setVisible(true);
      this.ratioLabel2.setText(`${lvl.ratioN} part${lvl.ratioN > 1 ? 's' : ''}`).setVisible(true);
    } else {
      this.ratioLabel1.setText('d(A,M)').setVisible(true);
      this.ratioLabel2.setText('d(M,B)').setVisible(true);
    }
    this.syncLevelSpritePositions();

    // Save best progress
    const nextHighest = Math.max(this.savedData.highestLevel, this.levelIndex + 1);
    const nextBest = Math.max(this.savedData.bestScore, this.score);
    this.savedData = { highestLevel: nextHighest, bestScore: nextBest };
    void saveState('relay_surveyor_save', this.savedData);
  }

  public nextLevel(): void {
    void this.audio.initAndUnlock();
    this.audio.playReset();
    if (this.levelIndex + 1 >= LEVELS.length) {
      // Restart campaign
      this.score = 0;
      this.totalOverloads = 0;
      this.screen = 'playing';
      this.hud.showPlaying();
      this.loadLevel(0, false);
    } else {
      this.hud.showPlaying();
      this.loadLevel(this.levelIndex + 1, false);
    }
  }

  private spawnRing(x: number, y: number, color: number, maxRadius: number): void {
    this.rings.push({
      x,
      y,
      radius: 6,
      maxRadius,
      life: 0,
      maxLife: 0.65,
      color,
    });
  }

  private emitSparks(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.32,
        color: Math.random() > 0.45 ? 0xffb84d : 0xff4466,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    this.elapsed += dt;

    // Subtle topographic drift
    if (this.bgTile) {
      this.bgTile.tilePositionX += dt * 4;
      this.bgTile.tilePositionY += dt * 2;
    }

    // Animate holographic skyscrapers & fiber link progress
    if (this.levelComplete) {
      this.linkProgress = Math.min(1, this.linkProgress + dt * 2.4);
      this.holoGrow = Math.min(1, this.holoGrow + dt * 1.6);
      const holoScale = ((this.cellSize * 2.15) / 256) * this.holoGrow;
      const pulse = 1 + Math.sin(this.elapsed * 3.5) * 0.04;
      this.holoASprite
        .setScale(holoScale * pulse)
        .setAlpha(0.85 * this.holoGrow)
        .setRotation(this.elapsed * 0.25);
      this.holoBSprite
        .setScale(holoScale * pulse)
        .setAlpha(0.85 * this.holoGrow)
        .setRotation(-this.elapsed * 0.25);
    } else {
      this.holoASprite.setAlpha(0);
      this.holoBSprite.setAlpha(0);
    }

    // Pending level complete summary modal
    if (this.pendingCompleteModal && this.screen === 'playing' && this.completeDelayTimer > 0) {
      this.completeDelayTimer -= dt;
      if (this.completeDelayTimer <= 0) {
        this.completeDelayTimer = 0;
        const lvl = this.getCurrentLevel();
        const isFinal = this.levelIndex + 1 >= LEVELS.length;
        const bonus = Math.max(400, 1500 - this.levelOverloads * 200);
        const solLabel =
          lvl.type === 'bisector' && this.bisectorAnchor
            ? `M(${lvl.target.x},${lvl.target.y}) · m=${formatSlope(
                this.bisectorAnchor.x - lvl.target.x,
                this.bisectorAnchor.y - lvl.target.y
              )}`
            : `(${lvl.target.x}, ${lvl.target.y})`;
        if (isFinal) {
          this.screen = 'gameover';
        }
        this.hud.showLevelComplete({
          level: lvl,
          isFinal,
          bonus,
          levelOverloads: this.levelOverloads,
          totalScore: this.score,
          solutionLabel: solLabel,
        });
      }
    }

    // Continuous sparks while overloaded
    if (this.overloadActive && this.overloadPoint) {
      this.sparkSpawnAccum += dt;
      if (this.sparkSpawnAccum >= 0.12) {
        this.sparkSpawnAccum = 0;
        const pos = this.gridToScreen(this.overloadPoint.x, this.overloadPoint.y);
        this.emitSparks(pos.x, pos.y, 4);
      }
    }

    // Update shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.rings.splice(i, 1);
      } else {
        const p = r.life / r.maxLife;
        r.radius = 6 + (r.maxRadius - 6) * (1 - Math.pow(1 - p, 3));
      }
    }

    // Update spark particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      } else {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
      }
    }

    // Hardware gamepad polling
    this.pollGamepad(dt);

    // Render dynamic fiber lines, corridors, arcs, and cursor reticle
    this.renderDynamicFx();
    this.renderCursorReticle();
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    if (this.gamepadCooldown > 0) this.gamepadCooldown -= dt;
    const pads = navigator.getGamepads();
    const pad = pads ? pads[0] : null;
    if (!pad) return;

    const axX = pad.axes[0] || 0;
    const axY = pad.axes[1] || 0;
    const left = axX < -0.5 || pad.buttons[14]?.pressed;
    const right = axX > 0.5 || pad.buttons[15]?.pressed;
    const up = axY < -0.5 || pad.buttons[12]?.pressed;
    const down = axY > 0.5 || pad.buttons[13]?.pressed;

    if (this.gamepadCooldown <= 0 && (left || right || up || down)) {
      const nx = Math.max(GRID_MIN_X, Math.min(GRID_MAX_X, this.cursorGrid.x + (right ? 1 : left ? -1 : 0)));
      const ny = Math.max(GRID_MIN_Y, Math.min(GRID_MAX_Y, this.cursorGrid.y + (up ? 1 : down ? -1 : 0)));
      this.setCursorGrid(nx, ny, true);
      this.gamepadCooldown = 0.16;
    }

    const aDown = !!pad.buttons[0]?.pressed;
    const bDown = !!pad.buttons[1]?.pressed || !!pad.buttons[2]?.pressed;
    if (aDown && !this.prevGamepadA) {
      this.handleGridAction(this.cursorGrid.x, this.cursorGrid.y);
    }
    if (bDown && !this.prevGamepadB && this.overloadActive) {
      this.resetBreaker();
    }
    this.prevGamepadA = aDown;
    this.prevGamepadB = bDown;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private renderDynamicFx(): void {
    const g = this.fxGfx;
    g.clear();

    const lvl = this.getCurrentLevel();
    const posA = this.gridToScreen(lvl.towerA.x, lvl.towerA.y);
    const posB = this.gridToScreen(lvl.towerB.x, lvl.towerB.y);
    const posT = this.gridToScreen(lvl.target.x, lvl.target.y);

    // Subtle pulsing standby aura rings around Tower A and Tower B
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.0);
    g.lineStyle(2, 0x00e5ff, 0.35 + pulse * 0.25);
    g.strokeCircle(posA.x, posA.y, this.cellSize * (0.64 + pulse * 0.08));
    g.lineStyle(2, 0xffb84d, 0.35 + pulse * 0.25);
    g.strokeCircle(posB.x, posB.y, this.cellSize * (0.64 + pulse * 0.08));

    // Dashed guide line connecting A and B
    this.drawDashedLine(g, posA.x, posA.y, posB.x, posB.y, 8, 6, 0x00e5ff, this.levelComplete ? 0.2 : 0.45, 1.5);

    // If Bisector Step 2 (previewing corridor through M and hovered cursor)
    if (lvl.type === 'bisector' && this.bisectorStep === 2 && !this.levelComplete && !this.overloadActive) {
      const posC = this.gridToScreen(this.cursorGrid.x, this.cursorGrid.y);
      const dx = posC.x - posT.x;
      const dy = posC.y - posT.y;
      const len = Math.hypot(dx, dy);
      if (len > 4) {
        const ux = dx / len;
        const uy = dy / len;
        const ext = Math.max(this.viewW, this.viewH);
        this.drawDashedLine(
          g,
          posT.x - ux * ext,
          posT.y - uy * ext,
          posT.x + ux * ext,
          posT.y + uy * ext,
          10,
          7,
          0xffb84d,
          0.65,
          2
        );
      }
    }

    // Active glowing fiber link when level complete
    if (this.levelComplete) {
      // Glowing outer aura + crisp inner fiber core A -> T -> B
      const drawFiber = (x1: number, y1: number, x2: number, y2: number, color: number) => {
        const ex = x1 + (x2 - x1) * this.linkProgress;
        const ey = y1 + (y2 - y1) * this.linkProgress;
        g.lineStyle(8, color, 0.18);
        g.lineBetween(x1, y1, ex, ey);
        g.lineStyle(3.5, color, 0.85);
        g.lineBetween(x1, y1, ex, ey);
        g.lineStyle(1.4, 0xffffff, 0.95);
        g.lineBetween(x1, y1, ex, ey);
      };
      drawFiber(posA.x, posA.y, posT.x, posT.y, 0x00e5ff);
      drawFiber(posT.x, posT.y, posB.x, posB.y, 0x00ff9d);

      // Animated traveling photon packets along fiber
      const t1 = (this.elapsed * 0.9) % 1;
      const t2 = (this.elapsed * 0.9 + 0.5) % 1;
      for (const t of [t1, t2]) {
        const px1 = posA.x + (posT.x - posA.x) * t;
        const py1 = posA.y + (posT.y - posA.y) * t;
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(px1, py1, 3.8);
        const px2 = posT.x + (posB.x - posT.x) * t;
        const py2 = posT.y + (posB.y - posT.y) * t;
        g.fillStyle(0x00ff9d, 0.95);
        g.fillCircle(px2, py2, 3.8);
      }

      // If Perpendicular Bisector completed, draw blazing equidistant corridor & right-angle mark
      if (lvl.type === 'bisector' && this.bisectorAnchor) {
        const posQ = this.gridToScreen(this.bisectorAnchor.x, this.bisectorAnchor.y);
        const dx = posQ.x - posT.x;
        const dy = posQ.y - posT.y;
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          const ux = dx / len;
          const uy = dy / len;
          const ext = this.cellSize * 7.5 * this.linkProgress;
          g.lineStyle(10, 0xffb84d, 0.16);
          g.lineBetween(posT.x - ux * ext, posT.y - uy * ext, posT.x + ux * ext, posT.y + uy * ext);
          g.lineStyle(3, 0xffb84d, 0.92);
          g.lineBetween(posT.x - ux * ext, posT.y - uy * ext, posT.x + ux * ext, posT.y + uy * ext);

          // Right-angle square marker at M
          const abDx = posB.x - posA.x;
          const abDy = posB.y - posA.y;
          const abLen = Math.hypot(abDx, abDy);
          if (abLen > 1) {
            const ax = (abDx / abLen) * 14;
            const ay = (abDy / abLen) * 14;
            const bx = ux * 14;
            const by = uy * 14;
            g.lineStyle(2, 0x00ff9d, 0.9);
            g.beginPath();
            g.moveTo(posT.x + ax, posT.y + ay);
            g.lineTo(posT.x + ax + bx, posT.y + ay + by);
            g.lineTo(posT.x + bx, posT.y + by);
            g.strokePath();
          }
        }
      }

      // Animated rising holographic spire bars around illuminated cities
      for (const center of [posA, posB]) {
        const count = 8;
        const rad = this.cellSize * 0.98 * this.holoGrow;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + this.elapsed * 0.4;
          const sx = center.x + Math.cos(a) * rad;
          const sy = center.y + Math.sin(a) * rad;
          const h = (6 + 5 * Math.sin(this.elapsed * 4 + i * 1.3)) * this.holoGrow;
          g.lineStyle(2.5, i % 2 === 0 ? 0x00e5ff : 0x00ff9d, 0.72 * this.holoGrow);
          g.lineBetween(sx, sy, sx, sy - h);
        }
      }
    }

    // Power overload jagged electrical arcs
    if (this.overloadActive && this.overloadPoint) {
      const posF = this.gridToScreen(this.overloadPoint.x, this.overloadPoint.y);
      this.drawElectricArc(g, posF.x, posF.y, posA.x, posA.y, 0xff4466);
      this.drawElectricArc(g, posF.x, posF.y, posB.x, posB.y, 0xffb84d);
      const warnPulse = 0.5 + 0.5 * Math.sin(this.elapsed * 12);
      g.lineStyle(3, 0xff4466, 0.4 + warnPulse * 0.55);
      g.strokeCircle(posF.x, posF.y, this.cellSize * (0.58 + warnPulse * 0.14));
    }

    // Shockwave rings
    for (const r of this.rings) {
      const alpha = Math.max(0, 1 - r.life / r.maxLife);
      g.lineStyle(2.5, r.color, alpha);
      g.strokeCircle(r.x, r.y, r.radius);
    }

    // Spark particles
    for (const s of this.sparks) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      g.fillStyle(s.color, alpha);
      g.fillCircle(s.x, s.y, s.size * alpha);
    }
  }

  private renderCursorReticle(): void {
    const g = this.cursorGfx;
    g.clear();

    if (this.screen !== 'playing' || !this.hasHovered || this.levelComplete) {
      this.cursorBadge.setVisible(false);
      return;
    }

    const pos = this.gridToScreen(this.cursorGrid.x, this.cursorGrid.y);
    const color = this.overloadActive ? 0xff4466 : 0x00e5ff;

    // Subtle projection lines to X and Y axes to help count coordinates cleanly
    this.drawDashedLine(g, pos.x, pos.y, pos.x, this.originY, 4, 4, color, 0.35, 1);
    this.drawDashedLine(g, pos.x, pos.y, this.originX, pos.y, 4, 4, color, 0.35, 1);

    // Hexagonal reticle around snapped grid intersection
    const r = this.cellSize * 0.42;
    g.lineStyle(2, color, 0.92);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const hx = pos.x + Math.cos(a) * r;
      const hy = pos.y + Math.sin(a) * r;
      if (i === 0) g.moveTo(hx, hy);
      else g.lineTo(hx, hy);
    }
    g.closePath();
    g.strokePath();

    // Center dot
    g.fillStyle(color, 0.95);
    g.fillCircle(pos.x, pos.y, 3);

    // Floating coordinate readout badge beside cursor
    const lvl = this.getCurrentLevel();
    let txt = `(${this.cursorGrid.x}, ${this.cursorGrid.y})`;
    if (lvl.type === 'bisector' && this.bisectorStep === 2 && !this.overloadActive) {
      const slope = formatSlope(this.cursorGrid.x - lvl.target.x, this.cursorGrid.y - lvl.target.y);
      txt += ` · m=${slope}`;
    }
    this.cursorBadge.setText(txt).setColor(this.overloadActive ? '#ff8da1' : '#00e5ff').setVisible(true);

    // Keep badge inside viewport
    const flipX = pos.x > this.viewW - 140;
    const flipY = pos.y < 110;
    this.cursorBadge.setOrigin(flipX ? 1 : 0, flipY ? 0 : 1);
    this.cursorBadge.setPosition(pos.x + (flipX ? -14 : 14), pos.y + (flipY ? 14 : -14));
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dash: number,
    gap: number,
    color: number,
    alpha: number,
    width: number
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len;
    const uy = dy / len;
    g.lineStyle(width, color, alpha);
    let d = 0;
    while (d < len) {
      const end = Math.min(len, d + dash);
      g.lineBetween(x1 + ux * d, y1 + uy * d, x1 + ux * end, y1 + uy * end);
      d += dash + gap;
    }
  }

  private drawElectricArc(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number
  ): void {
    const steps = 8;
    const jitter = 8;
    g.lineStyle(2.2, color, 0.85);
    g.beginPath();
    g.moveTo(x1, y1);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const bx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter * 2;
      const by = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter * 2;
      g.lineTo(bx, by);
    }
    g.lineTo(x2, y2);
    g.strokePath();
  }

  public getStateSnapshot(): GameStateSnapshot {
    const lvl = this.getCurrentLevel();
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, 3 - this.levelOverloads),
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      overloads: this.totalOverloads,
      levelOverloads: this.levelOverloads,
      overloadActive: this.overloadActive,
      bisectorStep: this.bisectorStep,
      levelComplete: this.levelComplete,
      player: { ...this.cursorGrid },
      target: { ...lvl.target },
    };
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }
}
