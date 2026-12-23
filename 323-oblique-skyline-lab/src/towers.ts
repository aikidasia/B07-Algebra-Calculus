import * as THREE from 'three';
import type { SolidType } from './types';

export const SLAB_COUNT = 18;
export const TOWER_VISUAL_HEIGHT = 4.2;
export const TOWER_BASE_Y = 0.45; // sits flush on top of pedestal.glb
export const RIGHT_TOWER_X = -2.85;
export const OBLIQUE_TOWER_X = 2.55;

interface SlabAssembly {
  group: THREE.Group;
  slabs: THREE.Mesh[];
  edges: THREE.LineSegments[];
  liquidSlabs: THREE.Mesh[];
}

export class CavalieriTowers {
  public readonly root = new THREE.Group();
  public readonly obliqueHitTargets: THREE.Object3D[] = [];
  public readonly dragHandle: THREE.Mesh;

  private rightAssembly: SlabAssembly;
  private obliqueAssembly: SlabAssembly;
  private currentSolid: SolidType = 'prism';

  // Shared materials (mutated via uniforms/colors, never toggling transparent/needsUpdate)
  private rightAcrylicMat: THREE.MeshPhysicalMaterial;
  private obliqueAcrylicMat: THREE.MeshPhysicalMaterial;
  private rightEdgeMat: THREE.LineBasicMaterial;
  private obliqueEdgeMat: THREE.LineBasicMaterial;
  private liquidMat: THREE.MeshStandardMaterial;
  private handleMat: THREE.MeshStandardMaterial;

  // 3D Measurement Laser Guides (Perpendicular Height h vs Slant Height l)
  private perpLine: THREE.Line;
  private perpFootMarker: THREE.Line;
  private slantLine: THREE.Line;
  private rightHeightLine: THREE.Line;
  private topLevelBeam: THREE.Line;

  // Cached geometries per solid type so switching is instant and leak-free
  private slabGeos: Record<SolidType, THREE.BufferGeometry[]>;
  private edgeGeos: Record<SolidType, THREE.EdgesGeometry[]>;
  private liquidGeos: Record<SolidType, THREE.BufferGeometry[]>;

  private readonly cyanColor = new THREE.Color(0x2be3ff);
  private readonly coolGlassColor = new THREE.Color(0x88e6ff);
  private readonly stressOrange = new THREE.Color(0xff6422);
  private readonly overloadRed = new THREE.Color(0xff3314);
  private readonly tmpColor = new THREE.Color();

  constructor() {
    this.rightAcrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0x9cecff,
      emissive: 0x0b4c66,
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });

    this.obliqueAcrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0x76dcf5,
      emissive: 0x0a536e,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    this.rightEdgeMat = new THREE.LineBasicMaterial({
      color: 0x5bdcff,
      transparent: true,
      opacity: 0.68,
    });

    this.obliqueEdgeMat = new THREE.LineBasicMaterial({
      color: 0x3be8ff,
      transparent: true,
      opacity: 0.92,
    });

    this.liquidMat = new THREE.MeshStandardMaterial({
      color: 0x08b8e0,
      emissive: 0x087fa8,
      emissiveIntensity: 0.36,
      roughness: 0.18,
      metalness: 0.08,
      transparent: true,
      opacity: 0.72,
    });

    this.handleMat = new THREE.MeshStandardMaterial({
      color: 0x4ef2ff,
      emissive: 0x22d5ff,
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.35,
    });

    this.slabGeos = {
      prism: this.buildSlabGeometries('prism', 1.0),
      cylinder: this.buildSlabGeometries('cylinder', 1.0),
      cone: this.buildSlabGeometries('cone', 1.0),
    };
    this.edgeGeos = {
      prism: this.slabGeos.prism.map((g) => new THREE.EdgesGeometry(g, 24)),
      cylinder: this.slabGeos.cylinder.map((g) => new THREE.EdgesGeometry(g, 28)),
      cone: this.slabGeos.cone.map((g) => new THREE.EdgesGeometry(g, 28)),
    };
    this.liquidGeos = {
      prism: this.buildSlabGeometries('prism', 0.84),
      cylinder: this.buildSlabGeometries('cylinder', 0.84),
      cone: this.buildSlabGeometries('cone', 0.84),
    };

    this.rightAssembly = this.createAssembly(RIGHT_TOWER_X, false);
    this.obliqueAssembly = this.createAssembly(OBLIQUE_TOWER_X, true);
    this.root.add(this.rightAssembly.group, this.obliqueAssembly.group);

    // Interactive glowing drag torus handle at top of oblique tower
    const handleGeo = new THREE.TorusGeometry(0.42, 0.055, 14, 32);
    this.dragHandle = new THREE.Mesh(handleGeo, this.handleMat);
    this.dragHandle.rotation.x = Math.PI / 2;
    this.dragHandle.position.set(OBLIQUE_TOWER_X, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT + 0.28, 0);
    this.dragHandle.userData.isObliqueHandle = true;
    this.root.add(this.dragHandle);
    this.obliqueHitTargets.push(this.dragHandle);

    // Measurement laser lines
    const perpMat = new THREE.LineBasicMaterial({ color: 0x3cecff });
    const slantMat = new THREE.LineBasicMaterial({ color: 0xffb347 });
    const levelMat = new THREE.LineDashedMaterial({
      color: 0x6cd8ff,
      dashSize: 0.18,
      gapSize: 0.12,
      transparent: true,
      opacity: 0.65,
    });

    this.perpLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), perpMat);
    this.perpFootMarker = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), perpMat);
    this.slantLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), slantMat);
    this.rightHeightLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(RIGHT_TOWER_X - 1.32, TOWER_BASE_Y, 0),
        new THREE.Vector3(RIGHT_TOWER_X - 1.32, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT, 0),
      ]),
      perpMat
    );
    this.topLevelBeam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(RIGHT_TOWER_X, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT + 0.04, 0),
        new THREE.Vector3(OBLIQUE_TOWER_X, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT + 0.04, 0),
      ]),
      levelMat
    );
    this.topLevelBeam.computeLineDistances();

    this.root.add(
      this.perpLine,
      this.perpFootMarker,
      this.slantLine,
      this.rightHeightLine,
      this.topLevelBeam
    );

    this.setSolid('prism');
    this.updateVisuals(0, 0, 0, 0, 0);
  }

  private buildSlabGeometries(solid: SolidType, scaleXZ: number): THREE.BufferGeometry[] {
    const slabH = (TOWER_VISUAL_HEIGHT / SLAB_COUNT) * 0.84;
    const geos: THREE.BufferGeometry[] = [];
    for (let i = 0; i < SLAB_COUNT; i++) {
      const t = i / (SLAB_COUNT - 1);
      if (solid === 'prism') {
        const w = 1.62 * scaleXZ;
        geos.push(new THREE.BoxGeometry(w, slabH, w));
      } else if (solid === 'cylinder') {
        const r = 0.92 * scaleXZ;
        geos.push(new THREE.CylinderGeometry(r, r, slabH, 32));
      } else {
        // Cone: stacked tapering horizontal discs proving Cavalieri's Principle for cones!
        const rBottom = Math.max(0.09, 1.05 * (1 - t * 0.90)) * scaleXZ;
        const rTop = Math.max(0.06, 1.05 * (1 - Math.min(1, (i + 1) / SLAB_COUNT) * 0.90)) * scaleXZ;
        geos.push(new THREE.CylinderGeometry(rTop, rBottom, slabH, 32));
      }
    }
    return geos;
  }

  private createAssembly(xPos: number, isOblique: boolean): SlabAssembly {
    const group = new THREE.Group();
    group.position.set(xPos, TOWER_BASE_Y, 0);

    const slabs: THREE.Mesh[] = [];
    const edges: THREE.LineSegments[] = [];
    const liquidSlabs: THREE.Mesh[] = [];
    const slabStep = TOWER_VISUAL_HEIGHT / SLAB_COUNT;

    for (let i = 0; i < SLAB_COUNT; i++) {
      const y = (i + 0.5) * slabStep;

      const mesh = new THREE.Mesh(
        this.slabGeos.prism[i],
        isOblique ? this.obliqueAcrylicMat : this.rightAcrylicMat
      );
      mesh.position.set(0, y, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.isObliqueSlab = isOblique;
      group.add(mesh);
      slabs.push(mesh);

      if (isOblique) {
        this.obliqueHitTargets.push(mesh);
      }

      const line = new THREE.LineSegments(
        this.edgeGeos.prism[i],
        isOblique ? this.obliqueEdgeMat : this.rightEdgeMat
      );
      line.position.set(0, y, 0);
      group.add(line);
      edges.push(line);

      const liq = new THREE.Mesh(this.liquidGeos.prism[i], this.liquidMat);
      liq.position.set(0, y, 0);
      liq.scale.set(1, 0.001, 1);
      liq.visible = false;
      group.add(liq);
      liquidSlabs.push(liq);
    }

    return { group, slabs, edges, liquidSlabs };
  }

  public setSolid(solid: SolidType): void {
    this.currentSolid = solid;
    const applyTo = (asm: SlabAssembly) => {
      for (let i = 0; i < SLAB_COUNT; i++) {
        asm.slabs[i].geometry = this.slabGeos[solid][i];
        asm.edges[i].geometry = this.edgeGeos[solid][i];
        asm.liquidSlabs[i].geometry = this.liquidGeos[solid][i];
      }
    };
    applyTo(this.rightAssembly);
    applyTo(this.obliqueAssembly);
  }

  public getSolid(): SolidType {
    return this.currentSolid;
  }

  public updateVisuals(
    shearDeg: number,
    windStress: number,
    liquidLevel: number,
    overloadFlash: number,
    timeSec: number
  ): void {
    const shearRad = (shearDeg * Math.PI) / 180;
    const maxShift = Math.tan(shearRad) * TOWER_VISUAL_HEIGHT;
    const slabStep = TOWER_VISUAL_HEIGHT / SLAB_COUNT;

    // Combined stress factor for orange acrylic glow shift & vibration
    const visualStress = Math.min(1, Math.max(windStress, overloadFlash));
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * (overloadFlash > 0.1 ? 18 : 9));
    const jitterAmp = visualStress > 0.35 ? (visualStress - 0.35) * 0.065 : 0;

    // Update acrylic color & emissive glow (cool cyan -> warning orange/red under stress)
    const glowColor = overloadFlash > 0.2 ? this.overloadRed : this.stressOrange;
    this.tmpColor.copy(this.coolGlassColor).lerp(glowColor, visualStress * (0.65 + 0.35 * pulse));
    this.obliqueAcrylicMat.color.copy(this.tmpColor);

    this.tmpColor.copy(this.cyanColor).lerp(glowColor, visualStress);
    this.obliqueAcrylicMat.emissive.copy(this.tmpColor);
    this.obliqueAcrylicMat.emissiveIntensity = 0.24 + visualStress * (0.48 + 0.28 * pulse);

    this.obliqueEdgeMat.color.copy(this.tmpColor);
    this.handleMat.color.copy(this.tmpColor);
    this.handleMat.emissive.copy(this.tmpColor);

    // Position every horizontal slab along the shear line (each slab stays strictly horizontal!)
    for (let i = 0; i < SLAB_COUNT; i++) {
      const frac = i / (SLAB_COUNT - 1);
      const y = (i + 0.5) * slabStep;
      const vibX = jitterAmp * Math.sin(timeSec * 42 + i * 1.3);
      const vibZ = jitterAmp * 0.5 * Math.cos(timeSec * 37 + i * 1.7);

      const xShift = frac * maxShift;
      // Subtle architectural twist on prisms when sheared for dramatic skyline silhouette
      const twistY = this.currentSolid === 'prism' ? frac * shearRad * 0.25 : 0;

      const obSlab = this.obliqueAssembly.slabs[i];
      const obEdge = this.obliqueAssembly.edges[i];
      const obLiq = this.obliqueAssembly.liquidSlabs[i];

      obSlab.position.set(xShift + vibX, y, vibZ);
      obSlab.rotation.y = twistY;
      obEdge.position.set(xShift + vibX, y, vibZ);
      obEdge.rotation.y = twistY;
      obLiq.position.set(xShift + vibX, y, vibZ);
      obLiq.rotation.y = twistY;

      // Simultaneous liquid-fill across BOTH Right and Oblique solids
      const slabFill = Math.max(0, Math.min(1, liquidLevel * SLAB_COUNT - i));
      const showLiq = slabFill > 0.01;

      const rLiq = this.rightAssembly.liquidSlabs[i];
      rLiq.visible = showLiq;
      obLiq.visible = showLiq;
      if (showLiq) {
        rLiq.scale.set(1, slabFill, 1);
        obLiq.scale.set(1, slabFill, 1);
      }
    }

    // Move glowing drag handle to top of oblique tower
    const topX = OBLIQUE_TOWER_X + maxShift;
    const topY = TOWER_BASE_Y + TOWER_VISUAL_HEIGHT;
    this.dragHandle.position.set(topX, topY + 0.3 + Math.sin(timeSec * 3.2) * 0.04, 0);

    // Update 3D Perpendicular Height (h) laser drop line from top center straight down to floor plane
    const perpPos = this.perpLine.geometry.attributes.position as THREE.BufferAttribute;
    perpPos.setXYZ(0, topX, topY, 0.02);
    perpPos.setXYZ(1, topX, TOWER_BASE_Y, 0.02);
    perpPos.needsUpdate = true;

    // 90-degree right-angle bracket at foot of perpendicular line
    const footSign = maxShift >= 0 ? -1 : 1;
    const footPos = this.perpFootMarker.geometry.attributes.position as THREE.BufferAttribute;
    footPos.setXYZ(0, topX + footSign * 0.28, TOWER_BASE_Y, 0.02);
    footPos.setXYZ(1, topX + footSign * 0.28, TOWER_BASE_Y + 0.28, 0.02);
    footPos.setXYZ(2, topX, TOWER_BASE_Y + 0.28, 0.02);
    footPos.needsUpdate = true;

    // Update 3D Slant Height (l) amber diagonal line from base center to top center
    const slantPos = this.slantLine.geometry.attributes.position as THREE.BufferAttribute;
    slantPos.setXYZ(0, OBLIQUE_TOWER_X, TOWER_BASE_Y, 0.96);
    slantPos.setXYZ(1, topX, topY, 0.96);
    slantPos.needsUpdate = true;

    // Update dashed horizontal top-level equivalence beam connecting Right top to Oblique top
    const beamPos = this.topLevelBeam.geometry.attributes.position as THREE.BufferAttribute;
    beamPos.setXYZ(0, RIGHT_TOWER_X, topY + 0.04, 0);
    beamPos.setXYZ(1, topX, topY + 0.04, 0);
    beamPos.needsUpdate = true;
    this.topLevelBeam.computeLineDistances();
  }
}
