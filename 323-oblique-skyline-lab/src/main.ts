import * as THREE from 'three';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { LabHud } from './hud';
import { warmupShaders } from './shaderWarmup';
import { buildAuditChoices, SOLID_ORDER, SOLID_SPECS } from './specs';
import { StudioScene } from './studioScene';
import { CavalieriTowers, OBLIQUE_TOWER_X } from './towers';
import type { AuditChoice, GameHandle, GameStateSnapshot, SolidType } from './types';
import { WindField } from './wind';

interface SavedProgress {
  bestScore: number;
  completedSolids: SolidType[];
}

const SAVE_KEY = 'oblique_skyline_lab_v1';

class ObliqueSkylineLab {
  private canvas: HTMLCanvasElement;
  private studio: StudioScene;
  private towers: CavalieriTowers;
  private wind: WindField;
  private audio: LabAudio;
  private hud: LabHud;

  private timer = new THREE.Timer();
  private elapsedSec = 0;
  private paused = false;

  // Core simulation state
  private state: GameStateSnapshot = {
    screen: 'title',
    score: 0,
    lives: 3,
    solid: 'prism',
    phase: 'wind',
    shearDeg: 0,
    targetDeg: SOLID_SPECS.prism.windTargetDeg,
    windStress: 0.72,
    windLocked: false,
    liquidLevel: 0,
    pourCompleted: false,
    completedSolids: [],
    overloadFlash: 0,
    player: { x: OBLIQUE_TOWER_X, y: 2.35, z: 0 },
  };

  private windHoldTimer = 0;
  private pouring = false;
  private freeBuildMode = false;
  private bestScore = 0;

  // Pointer drag state for direct 3D slab shearing
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private draggingTower = false;
  private dragStartX = 0;
  private dragStartShear = 0;

  // Keyboard state
  private keys = new Set<string>();

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.studio = new StudioScene(this.canvas);
    this.towers = new CavalieriTowers();
    this.wind = new WindField();
    this.audio = new LabAudio();

    this.studio.scene.add(this.towers.root, this.wind.root);
    this.studio.setWindDirection(this.state.targetDeg);

    this.hud = new LabHud({
      onStart: () => this.startLab(),
      onSelectSolid: (solid) => this.selectSolid(solid),
      onShearInput: (deg) => this.setShear(deg, true),
      onPour: () => this.triggerPour(),
      onToggleAudit: () => this.toggleAudit(),
      onSubmitChoice: (choice) => this.handleAuditChoice(choice),
      onResetCam: () => {
        this.audio.playClick();
        this.studio.resetCamera();
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.hud.setMuted(muted);
      },
      onFreeBuild: () => {
        this.audio.playClick();
        this.freeBuildMode = true;
        this.state.screen = 'playing';
        this.hud.sync(this.state);
      },
      onReplay: () => {
        this.audio.playClick();
        this.resetFullLab();
      },
    });

    this.bindInputs();
    this.registerGameHandle();
    void this.boot();
  }

  private async boot(): Promise<void> {
    const [, , saved] = await Promise.all([
      this.studio.loadStudioProps(),
      this.audio.preload(),
      loadState<SavedProgress>(SAVE_KEY, { bestScore: 0, completedSolids: [] }),
    ]);

    this.bestScore = saved.bestScore || 0;
    this.hud.setMuted(this.audio.isMuted());

    await warmupShaders({
      renderer: this.studio.renderer,
      scene: this.studio.scene,
      camera: this.studio.camera,
      composer: this.studio.composer,
      textures: this.studio.loadedTextures,
    });

    this.hud.setReady();
    this.hud.sync(this.state);
    this.loop(performance.now());
  }

  private bindInputs(): void {
    window.addEventListener('resize', () => {
      this.studio.resize(window.innerWidth, window.innerHeight);
    });

    // Direct 3D pointer drag on the oblique tower slabs or drag ring
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();

      const rect = this.canvas.getBoundingClientRect();
      this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNdc, this.studio.camera);

      const hits = this.raycaster.intersectObjects(this.towers.obliqueHitTargets, false);
      if (hits.length > 0) {
        this.draggingTower = true;
        this.dragStartX = e.clientX;
        this.dragStartShear = this.state.shearDeg;
        this.studio.controls.enabled = false;
        this.canvas.setPointerCapture(e.pointerId);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.draggingTower) return;
      const dx = e.clientX - this.dragStartX;
      const nextShear = this.dragStartShear + dx * 0.22;
      this.setShear(nextShear, true);
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.draggingTower) return;
      this.draggingTower = false;
      this.studio.controls.enabled = true;
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (this.state.screen !== 'playing') return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.triggerPour();
      } else if (e.code === 'Digit1') {
        this.selectSolid('prism');
      } else if (e.code === 'Digit2') {
        this.selectSolid('cylinder');
      } else if (e.code === 'Digit3') {
        this.selectSolid('cone');
      } else if (e.code === 'KeyR') {
        this.studio.resetCamera();
      } else if (e.code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.hud.setMuted(muted);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  public startLab(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.state.screen = 'playing';
    this.hud.sync(this.state);
  }

  private resetFullLab(): void {
    this.freeBuildMode = false;
    this.state.score = 0;
    this.state.lives = 3;
    this.state.completedSolids = [];
    this.state.screen = 'playing';
    this.selectSolid('prism', false);
  }

  public selectSolid(solid: SolidType, playSfx = true): void {
    if (playSfx) this.audio.playClick();
    const spec = SOLID_SPECS[solid];
    this.state.solid = solid;
    this.state.targetDeg = spec.windTargetDeg;
    this.state.shearDeg = 0;
    this.state.liquidLevel = 0;
    this.state.pourCompleted = false;
    this.state.windLocked = this.state.completedSolids.includes(solid);
    this.state.phase = this.state.completedSolids.includes(solid) ? 'certified' : 'wind';
    this.state.overloadFlash = 0;
    this.pouring = false;
    this.windHoldTimer = 0;

    this.hud.closeAuditCard();
    this.towers.setSolid(solid);
    this.studio.setWindDirection(spec.windTargetDeg);
    this.hud.sync(this.state);
  }

  public setShear(deg: number, fromUser = false): void {
    const clamped = Math.max(-40, Math.min(40, deg));
    if (fromUser && Math.abs(clamped - this.state.shearDeg) >= 1.2) {
      this.audio.playSlabSlide(clamped / 40);
    }
    this.state.shearDeg = clamped;
    this.state.player.x = OBLIQUE_TOWER_X + Math.tan((clamped * Math.PI) / 180) * 2.1;
  }

  public triggerPour(): void {
    if (this.state.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playLiquidPour();
    this.state.liquidLevel = 0.01;
    this.pouring = true;
  }

  public toggleAudit(): void {
    if (this.state.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    if (this.hud.isAuditOpen()) {
      this.hud.closeAuditCard();
    } else {
      this.hud.openAuditCard(this.state.solid, this.state.shearDeg);
    }
  }

  private handleAuditChoice(choice: AuditChoice): void {
    this.hud.showAuditFeedback(choice);
    if (choice.kind === 'correct') {
      this.audio.playSuccessChime();
      if (!this.state.completedSolids.includes(this.state.solid)) {
        this.state.completedSolids.push(this.state.solid);
        this.state.score += 300;
        if (this.state.score > this.bestScore) {
          this.bestScore = this.state.score;
        }
        void saveState(SAVE_KEY, {
          bestScore: this.bestScore,
          completedSolids: this.state.completedSolids,
        });
      }
      this.state.phase = 'certified';
      this.hud.sync(this.state);

      // Advance smoothly to next uncompleted solid or show Master Architect summary
      window.setTimeout(() => {
        if (this.state.screen !== 'playing') return;
        this.hud.closeAuditCard();
        const nextSolid = SOLID_ORDER.find((s) => !this.state.completedSolids.includes(s));
        if (nextSolid) {
          this.selectSolid(nextSolid, false);
        } else if (!this.freeBuildMode) {
          this.state.screen = 'gameover';
          this.hud.sync(this.state);
        }
      }, 1500);
    } else {
      // Visual structural overload demonstration when Slant Height l is mistakenly chosen
      this.audio.playOverloadAlarm();
      this.state.overloadFlash = 1.0;
      this.state.lives = Math.max(1, this.state.lives - 1);
      if (navigator.vibrate) navigator.vibrate(45);
      this.hud.sync(this.state);
    }
  }

  private pollGamepad(dt: number): void {
    if (this.state.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad) continue;
      const lx = pad.axes[0] ?? 0;
      if (Math.abs(lx) > 0.16) {
        this.setShear(this.state.shearDeg + lx * 42 * dt, true);
      }
      const rx = pad.axes[2] ?? 0;
      if (Math.abs(rx) > 0.2) {
        this.studio.camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -rx * 1.4 * dt);
      }
      if (pad.buttons[0]?.pressed && !this.pouring && this.state.liquidLevel < 0.05) {
        this.triggerPour();
      }
      break;
    }
  }

  public stepSim(dt: number): void {
    this.elapsedSec += dt;

    // Gentle idle showcase animation on the title screen
    if (this.state.screen === 'title') {
      const demoShear = Math.sin(this.elapsedSec * 0.7) * 26;
      const demoLiq = 0.5 + 0.45 * Math.sin(this.elapsedSec * 0.55 - 0.8);
      this.towers.updateVisuals(demoShear, 0.12, demoLiq, 0, this.elapsedSec);
      this.wind.update(dt, 28, demoShear, 0.12);
      return;
    }

    // Keyboard shear controls
    let keyDir = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) keyDir -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) keyDir += 1;
    if (keyDir !== 0) {
      this.setShear(this.state.shearDeg + keyDir * 38 * dt, true);
    }

    this.pollGamepad(dt);

    // Wind stress calculation based on deviation from target wind-deflection angle
    const spec = SOLID_SPECS[this.state.solid];
    const errDeg = Math.abs(this.state.shearDeg - spec.windTargetDeg);
    const inSweetSpot = errDeg <= spec.windToleranceDeg;
    const targetStress = inSweetSpot
      ? Math.max(0.05, (errDeg / spec.windToleranceDeg) * 0.22)
      : Math.min(1, 0.36 + ((errDeg - spec.windToleranceDeg) / 36) * 0.64);

    this.state.windStress += (targetStress - this.state.windStress) * Math.min(1, dt * 6);

    if (this.state.windStress > 0.58) {
      this.audio.playStressPulse(this.state.windStress);
    }

    if (this.state.phase === 'wind') {
      if (inSweetSpot) {
        this.windHoldTimer += dt;
        if (this.windHoldTimer >= 0.55) {
          this.state.windLocked = true;
          this.state.phase = 'pour';
          this.state.score += 100;
          this.audio.playWindAligned();
          if (navigator.vibrate) navigator.vibrate(20);
        }
      } else {
        this.windHoldTimer = Math.max(0, this.windHoldTimer - dt * 1.5);
      }
    }

    // Simultaneous liquid-fill progression
    if (this.pouring) {
      this.state.liquidLevel = Math.min(1, this.state.liquidLevel + dt * 0.68);
      if (this.state.liquidLevel >= 1) {
        this.pouring = false;
        if (!this.state.pourCompleted) {
          this.state.pourCompleted = true;
          this.state.score += 100;
          if (this.state.phase === 'pour' || this.state.phase === 'wind') {
            this.state.phase = 'audit';
            this.hud.openAuditCard(this.state.solid, this.state.shearDeg);
          }
        }
      }
    }

    // Decay overload visual flash
    if (this.state.overloadFlash > 0) {
      this.state.overloadFlash = Math.max(0, this.state.overloadFlash - dt * 0.65);
    }

    this.towers.updateVisuals(
      this.state.shearDeg,
      this.state.windStress,
      this.state.liquidLevel,
      this.state.overloadFlash,
      this.elapsedSec
    );
    this.wind.update(dt, spec.windTargetDeg, this.state.shearDeg, this.state.windStress);
    this.hud.sync(this.state);
  }

  private loop = (now: number): void => {
    requestAnimationFrame(this.loop);
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSim(dt);
    }
    this.studio.render();
  };

  private registerGameHandle(): void {
    const handle: GameHandle = {
      get state() {
        return app.state;
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSim(1 / 60);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setSolid: (solid: SolidType) => this.selectSolid(solid, false),
      setShear: (deg: number) => this.setShear(deg, false),
      triggerPour: () => this.triggerPour(),
      openAudit: () => {
        this.hud.openAuditCard(this.state.solid, this.state.shearDeg);
      },
      submitAudit: (choiceKind: AuditChoice['kind']) => {
        const { choices } = buildAuditChoices(SOLID_SPECS[this.state.solid], this.state.shearDeg);
        const found = choices.find((c) => c.kind === choiceKind);
        if (found) this.handleAuditChoice(found);
      },
      startLab: () => this.startLab(),
    };

    const app = this;
    window.game = handle;
  }
}

new ObliqueSkylineLab();
