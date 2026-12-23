import Phaser from 'phaser';
import {
  ALGAE_MAX_MASS,
  BioDomeSimulation,
  GRID_COLS,
  GRID_ROWS,
  ISOTOPE_INIT_MASS,
} from './simulation';
import { SectorType, SimSnapshot } from './types';

interface CellVisual {
  index: number;
  container: Phaser.GameObjects.Container;
  plate: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
  podSprite: Phaser.GameObjects.Image;
  lockSprite: Phaser.GameObjects.Image;
  labelText: Phaser.GameObjects.Text;
  massText: Phaser.GameObjects.Text;
  factorText: Phaser.GameObjects.Text;
  factorBg: Phaser.GameObjects.Graphics;
  glowRing: Phaser.GameObjects.Graphics;
  cellSize: number;
  hovered: boolean;
}

interface FloatingParticle {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export class BioDomeScene extends Phaser.Scene {
  private sim!: BioDomeSimulation;
  private bgImage!: Phaser.GameObjects.Image;
  private ambientShade!: Phaser.GameObjects.Rectangle;
  private sunBeam!: Phaser.GameObjects.Rectangle;
  private hazardBorder!: Phaser.GameObjects.Graphics;
  private electricGfx!: Phaser.GameObjects.Graphics;
  private cells: CellVisual[] = [];
  private particles: FloatingParticle[] = [];
  private particleTimer = 0;
  private elapsed = 0;
  private lastSnapshot: SimSnapshot | null = null;

  private boundOnChange!: (snap: SimSnapshot) => void;
  private boundOnPlace!: (index: number, type: SectorType) => void;
  private boundOnSurge!: (indices: number[]) => void;
  private boundOnResize!: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'BioDomeScene' });
  }

  public bindSimulation(sim: BioDomeSimulation): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('biodome_floor', 'assets/backgrounds/biodome_floor.png');
    this.load.image('algae_healthy', 'assets/sprites/algae_healthy.png');
    this.load.image('algae_wilted', 'assets/sprites/algae_wilted.png');
    this.load.image('isotope_pod', 'assets/sprites/isotope_pod.png');
    this.load.image('surge_lock', 'assets/sprites/surge_lock.png');
  }

  public create(): void {
    this.cells = [];
    this.particles = [];
    this.particleTimer = 0;
    this.elapsed = 0;

    // Background laboratory floor
    this.bgImage = this.add.image(0, 0, 'biodome_floor').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle twilight / daylight overlay
    this.ambientShade = this.add
      .rectangle(0, 0, 100, 100, 0x071320, 0.42)
      .setOrigin(0, 0)
      .setDepth(1);

    // Soft golden sunlight sweep during Solar Cycle
    this.sunBeam = this.add
      .rectangle(0, 0, 140, 1000, 0xfff0b3, 0.0)
      .setOrigin(0.5, 0.5)
      .setAngle(14)
      .setDepth(2)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Build 5x4 Bio-Dome Grid sectors
    for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
      const container = this.add.container(0, 0).setDepth(5);

      const plate = this.add.graphics();
      const glowRing = this.add.graphics();

      const podSprite = this.add
        .image(0, 0, 'algae_healthy')
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      const lockSprite = this.add
        .image(0, 0, 'surge_lock')
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      const labelText = this.add
        .text(0, 0, this.sim.sectors[i].label, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: '#88a6b8',
          fontStyle: 'bold',
        })
        .setOrigin(0, 0);

      const massText = this.add
        .text(0, 0, '', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          color: '#ffffff',
          fontStyle: 'bold',
          stroke: '#07111a',
          strokeThickness: 3,
        })
        .setOrigin(1, 0);

      const factorBg = this.add.graphics();
      const factorText = this.add
        .text(0, 0, '', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: '#051510',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5);

      const hitZone = this.add
        .zone(0, 0, 96, 96)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });

      container.add([
        plate,
        glowRing,
        podSprite,
        lockSprite,
        labelText,
        massText,
        factorBg,
        factorText,
        hitZone,
      ]);

      const cell: CellVisual = {
        index: i,
        container,
        plate,
        hitZone,
        podSprite,
        lockSprite,
        labelText,
        massText,
        factorText,
        factorBg,
        glowRing,
        cellSize: 100,
        hovered: false,
      };

      hitZone.on('pointerover', () => {
        cell.hovered = true;
        this.redrawCellPlate(cell);
      });
      hitZone.on('pointerout', () => {
        cell.hovered = false;
        this.redrawCellPlate(cell);
      });
      hitZone.on('pointerdown', () => {
        if (this.sim.screen === 'playing') {
          this.sim.interactSector(i);
        }
      });

      this.cells.push(cell);
    }

    // Electric surge arcs & hazard perimeter vignette
    this.electricGfx = this.add.graphics().setDepth(12);
    this.hazardBorder = this.add.graphics().setDepth(15);

    // Subscribe to simulation events
    this.boundOnChange = (snap: SimSnapshot) => {
      this.lastSnapshot = snap;
      this.syncAllCells(snap);
    };
    this.boundOnPlace = (index: number, type: SectorType) => {
      this.playPlacementJuice(index, type);
    };
    this.boundOnSurge = (indices: number[]) => {
      this.playSurgeJuice(indices);
    };
    this.boundOnResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };

    this.sim.on('change', this.boundOnChange);
    this.sim.on('place', this.boundOnPlace);
    this.sim.on('surge', this.boundOnSurge);
    this.scale.on('resize', this.boundOnResize);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.sim.off('change', this.boundOnChange);
      this.sim.off('place', this.boundOnPlace);
      this.sim.off('surge', this.boundOnSurge);
      this.scale.off('resize', this.boundOnResize);
    });

    // Initial layout + visual sync
    this.lastSnapshot = this.sim.getSnapshot();
    this.layoutViewport(this.scale.width, this.scale.height);
    this.syncAllCells(this.lastSnapshot);
  }

  public layoutViewport(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover viewport with background image preserving aspect ratio
    const bgTex = this.textures.get('biodome_floor').getSourceImage();
    const bgW = bgTex ? bgTex.width : 2048;
    const bgH = bgTex ? bgTex.height : 1024;
    const coverScale = Math.max(width / bgW, height / bgH);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);

    this.ambientShade.setSize(width, height);
    this.sunBeam.setSize(Math.max(120, width * 0.16), height * 1.6);

    // Reserve safe region to the left of the right-hand scientific console
    const isCompact = width <= 920 || height <= 520;
    const consoleReserve =
      this.sim.screen === 'title'
        ? 0
        : width <= 680
          ? 258
          : isCompact
            ? 290
            : 356;
    const topReserve = this.sim.screen === 'title' ? 24 : isCompact ? 72 : 98;
    const bottomReserve = this.sim.screen === 'title' ? 24 : isCompact ? 54 : 66;
    const sidePad = isCompact ? 12 : 24;

    const availW = Math.max(200, width - consoleReserve - sidePad * 2);
    const availH = Math.max(160, height - topReserve - bottomReserve);

    const gap = isCompact ? 6 : 10;
    const cellW = (availW - gap * (GRID_COLS - 1)) / GRID_COLS;
    const cellH = (availH - gap * (GRID_ROWS - 1)) / GRID_ROWS;
    const cellSize = Math.floor(Math.max(46, Math.min(cellW, cellH, 132)));

    const gridW = cellSize * GRID_COLS + gap * (GRID_COLS - 1);
    const gridH = cellSize * GRID_ROWS + gap * (GRID_ROWS - 1);
    const startX = sidePad + (availW - gridW) * 0.5 + cellSize * 0.5;
    const startY = topReserve + (availH - gridH) * 0.5 + cellSize * 0.5;

    for (const cell of this.cells) {
      const s = this.sim.sectors[cell.index];
      const cx = startX + s.col * (cellSize + gap);
      const cy = startY + s.row * (cellSize + gap);

      cell.cellSize = cellSize;
      cell.container.setPosition(cx, cy);
      cell.hitZone.setSize(cellSize, cellSize);

      const half = cellSize * 0.5;
      cell.labelText
        .setFontSize(cellSize < 70 ? 9 : 11)
        .setPosition(-half + 5, -half + 4);
      cell.massText
        .setFontSize(cellSize < 70 ? 10 : 12)
        .setPosition(half - 5, -half + 4);
      cell.factorText
        .setFontSize(cellSize < 70 ? 9 : 11)
        .setPosition(0, half - (cellSize < 70 ? 9 : 11));

      this.redrawCellPlate(cell);
    }

    if (this.lastSnapshot) {
      this.syncAllCells(this.lastSnapshot);
    }
  }

  private redrawCellPlate(cell: CellVisual): void {
    const snap = this.lastSnapshot;
    const sector = snap ? snap.sectors[cell.index] : this.sim.sectors[cell.index];
    const isSelected = snap ? snap.selectedSector === cell.index : false;
    const half = cell.cellSize * 0.5;
    const radius = Math.max(6, Math.round(cell.cellSize * 0.11));

    cell.plate.clear();

    // Base glass-deck socket
    let fillColor = 0x0c1924;
    let fillAlpha = 0.78;
    let strokeColor = 0x3b6578;
    let strokeWidth = 1.5;

    if (sector.type === 'algae') {
      fillColor = sector.wilted ? 0x261d10 : 0x0c241d;
      strokeColor = sector.wilted ? 0xf7b731 : 0x2fd17e;
    } else if (sector.type === 'isotope') {
      fillColor = 0x0c1f2b;
      strokeColor = 0x38d6f5;
    }

    if (sector.locked) {
      strokeColor = 0xf7b731;
      strokeWidth = 2.2;
    }
    if (cell.hovered && this.sim.screen === 'playing') {
      fillAlpha = 0.92;
      strokeWidth = Math.max(strokeWidth, 2.2);
    }
    if (isSelected && this.sim.screen === 'playing') {
      strokeColor = 0xffffff;
      strokeWidth = 2.8;
      fillAlpha = 0.94;
    }

    cell.plate.fillStyle(fillColor, fillAlpha);
    cell.plate.fillRoundedRect(-half, -half, cell.cellSize, cell.cellSize, radius);
    cell.plate.lineStyle(strokeWidth, strokeColor, 0.9);
    cell.plate.strokeRoundedRect(-half, -half, cell.cellSize, cell.cellSize, radius);

    // Subtle corner brackets when selected
    if (isSelected && this.sim.screen === 'playing') {
      const b = Math.min(14, cell.cellSize * 0.16);
      cell.plate.lineStyle(2.5, 0x74e0d4, 1);
      // Top-left
      cell.plate.lineBetween(-half - 2, -half + b, -half - 2, -half - 2);
      cell.plate.lineBetween(-half - 2, -half - 2, -half + b, -half - 2);
      // Top-right
      cell.plate.lineBetween(half - b, -half - 2, half + 2, -half - 2);
      cell.plate.lineBetween(half + 2, -half - 2, half + 2, -half + b);
      // Bottom-left
      cell.plate.lineBetween(-half - 2, half - b, -half - 2, half + 2);
      cell.plate.lineBetween(-half - 2, half + 2, -half + b, half + 2);
      // Bottom-right
      cell.plate.lineBetween(half - b, half + 2, half + 2, half + 2);
      cell.plate.lineBetween(half + 2, half - b, half + 2, half + 2);
    }
  }

  private syncAllCells(snap: SimSnapshot): void {
    // Re-layout if transitioning between title and playing
    for (const cell of this.cells) {
      const s = snap.sectors[cell.index];
      const sz = cell.cellSize;
      const half = sz * 0.5;

      this.redrawCellPlate(cell);

      // Pod sprite & scaling proportional to biomass / isotope mass
      if (s.type === 'empty') {
        cell.podSprite.setVisible(false);
        cell.massText.setVisible(false);
        cell.factorText.setVisible(false);
        cell.factorBg.clear();
        cell.glowRing.clear();
      } else {
        cell.podSprite.setVisible(true);
        cell.massText.setVisible(true);
        cell.factorText.setVisible(true);

        const texKey =
          s.type === 'algae'
            ? s.wilted || snap.isOutOfLimits
              ? 'algae_wilted'
              : 'algae_healthy'
            : 'isotope_pod';
        if (cell.podSprite.texture.key !== texKey) {
          cell.podSprite.setTexture(texKey);
        }

        // Uniform scale based on cell size & biomass/mass ratio
        const massNorm =
          s.type === 'algae'
            ? Phaser.Math.Clamp(0.62 + (s.mass / ALGAE_MAX_MASS) * 0.30, 0.60, 0.86)
            : Phaser.Math.Clamp(0.56 + (s.mass / ISOTOPE_INIT_MASS) * 0.24, 0.52, 0.82);
        const podScale = (sz * massNorm) / 256;
        cell.podSprite.setScale(podScale);
        cell.podSprite.setPosition(0, -2);

        // Subtle wilted amber tint or depleted dimness
        if (s.type === 'algae' && (s.wilted || snap.isOutOfLimits)) {
          cell.podSprite.setAlpha(0.92);
        } else if (s.type === 'isotope' && s.mass <= 2.0) {
          cell.podSprite.setAlpha(0.55);
        } else {
          cell.podSprite.setAlpha(1);
        }

        // Current mass readout
        cell.massText.setText(s.mass.toFixed(1));
        cell.massText.setColor(s.type === 'algae' ? '#7ef7b6' : '#80e6ff');

        // Exponential multiplier pill: x1.20 or x0.80
        const mult = s.type === 'algae' ? 1 + s.rate : 1 - s.rate;
        cell.factorText.setText(`×${mult.toFixed(2)}`);

        const pillW = Math.min(sz - 12, cell.cellSize < 70 ? 44 : 54);
        const pillH = cell.cellSize < 70 ? 14 : 17;
        const pillY = half - pillH * 0.5 - 3;
        cell.factorText.setPosition(0, pillY);
        cell.factorBg.clear();
        const pillColor =
          s.locked
            ? 0xf7b731
            : s.type === 'algae'
              ? s.wilted || snap.isOutOfLimits
                ? 0xe89b2d
                : 0x34e087
              : 0x38d6f5;
        cell.factorBg.fillStyle(pillColor, 0.92);
        cell.factorBg.fillRoundedRect(-pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, 5);
      }

      // Power Surge Lock Clamp overlay
      if (s.locked) {
        cell.lockSprite.setVisible(true);
        cell.lockSprite.setScale((sz * 0.96) / 256);
      } else {
        cell.lockSprite.setVisible(false);
      }
    }
  }

  private playPlacementJuice(index: number, type: SectorType): void {
    const cell = this.cells[index];
    if (!cell) return;

    this.tweens.killTweensOf(cell.podSprite);
    if (type !== 'empty') {
      const s = this.sim.sectors[index];
      const massNorm =
        type === 'algae'
          ? Phaser.Math.Clamp(0.62 + (s.mass / ALGAE_MAX_MASS) * 0.30, 0.60, 0.86)
          : Phaser.Math.Clamp(0.56 + (s.mass / ISOTOPE_INIT_MASS) * 0.24, 0.52, 0.82);
      const targetScale = (cell.cellSize * massNorm) / 256;
      cell.podSprite.setScale(targetScale * 0.45);
      this.tweens.add({
        targets: cell.podSprite,
        scale: targetScale,
        duration: 210,
        ease: 'Back.Out',
      });
    }

    const burstColor =
      type === 'algae' ? 0x34e087 : type === 'isotope' ? 0x38d6f5 : 0xff7b7b;
    this.spawnBurst(cell.container.x, cell.container.y, burstColor, 8);
  }

  private playSurgeJuice(indices: number[]): void {
    this.cameras.main.shake(220, 0.004);
    for (const idx of indices) {
      const cell = this.cells[idx];
      if (!cell) continue;
      this.spawnBurst(cell.container.x, cell.container.y, 0xf7b731, 12);

      const tag = this.add
        .text(cell.container.x, cell.container.y - cell.cellSize * 0.35, 'SURGE LOCK!', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ffe38f',
          stroke: '#0b141c',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(20);

      this.tweens.add({
        targets: tag,
        y: tag.y - 34,
        alpha: 0,
        duration: 1200,
        ease: 'Cubic.Out',
        onComplete: () => tag.destroy(),
      });
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 28 + Math.random() * 44;
      const arc = this.add.circle(x, y, 2.5 + Math.random() * 2, color, 0.9).setDepth(14);
      this.particles.push({
        gfx: arc,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    // Step simulation
    this.sim.step(dt);

    const snap = this.lastSnapshot;
    if (!snap) return;

    // Ambient lighting: pre-dawn cool slate vs warm daylight sweep during Solar Cycle
    if (snap.phase === 'simulating') {
      const sunArc = Math.sin(snap.dayProgress * Math.PI);
      this.ambientShade.setFillStyle(0x0c1e2a, 0.36 - sunArc * 0.24);
      this.sunBeam.setAlpha(sunArc * 0.14);
      this.sunBeam.setPosition(
        this.scale.width * (0.05 + snap.dayProgress * 0.72),
        this.scale.height * 0.5,
      );
    } else {
      this.ambientShade.setFillStyle(0x071320, 0.44);
      this.sunBeam.setAlpha(0);
    }

    // Living pod motion: gentle swirl on algae, subtle pulse on isotopes
    for (const cell of this.cells) {
      const s = snap.sectors[cell.index];
      if (s.type === 'algae' && cell.podSprite.visible) {
        const spinSpeed = snap.phase === 'simulating' ? 0.45 + s.rate * 1.4 : 0.16;
        cell.podSprite.rotation += dt * spinSpeed * (s.wilted ? 0.3 : 1);
      } else if (s.type === 'isotope' && cell.podSprite.visible) {
        cell.podSprite.rotation = Math.sin(this.elapsed * 1.4 + cell.index) * 0.05;
      }
    }

    // Continuous bubbling / decay particles
    this.particleTimer += dt;
    const spawnInterval = snap.phase === 'simulating' ? 0.12 : 0.34;
    if (this.particleTimer >= spawnInterval && this.particles.length < 48) {
      this.particleTimer = 0;
      const active = snap.sectors.filter((s) => s.type !== 'empty');
      if (active.length > 0) {
        const pick = active[Math.floor(Math.random() * active.length)];
        const cell = this.cells[pick.index];
        if (cell) {
          const spread = cell.cellSize * 0.26;
          const px = cell.container.x + (Math.random() - 0.5) * spread * 2;
          const py = cell.container.y + (Math.random() - 0.5) * spread;
          const color =
            pick.type === 'algae'
              ? snap.isOutOfLimits
                ? 0xf7b731
                : 0x5effb0
              : 0x6ce3ff;
          const arc = this.add.circle(px, py, 2 + Math.random() * 2.2, color, 0.78).setDepth(11);
          this.particles.push({
            gfx: arc,
            vx: (Math.random() - 0.5) * 10,
            vy: -18 - Math.random() * 20,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.4,
          });
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.gfx.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.setAlpha(1 - p.life / p.maxLife);
    }

    // Electric surge flicker on locked sectors
    this.electricGfx.clear();
    for (const cell of this.cells) {
      const s = snap.sectors[cell.index];
      if (!s.locked) continue;
      if (Math.sin(this.elapsed * 22 + cell.index * 3) > -0.25) {
        const half = cell.cellSize * 0.44;
        const cx = cell.container.x;
        const cy = cell.container.y;
        this.electricGfx.lineStyle(1.6, 0x6cf2ff, 0.75);
        this.electricGfx.beginPath();
        this.electricGfx.moveTo(cx - half, cy - half);
        this.electricGfx.lineTo(
          cx + (Math.random() - 0.5) * 14,
          cy - half + (Math.random() - 0.5) * 8,
        );
        this.electricGfx.lineTo(cx + half, cy - half);
        this.electricGfx.strokePath();
      }
    }

    // Out-of-limits red/amber warning perimeter pulse
    this.hazardBorder.clear();
    if (snap.isOutOfLimits && snap.screen === 'playing') {
      const pulse = 0.28 + 0.28 * Math.sin(this.elapsed * 8.5);
      this.hazardBorder.lineStyle(10, 0xff4d4d, pulse);
      this.hazardBorder.strokeRect(5, 5, this.scale.width - 10, this.scale.height - 10);
    }
  }
}
