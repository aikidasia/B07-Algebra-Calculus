import * as THREE from 'three';
import { OBLIQUE_TOWER_X, TOWER_BASE_Y, TOWER_VISUAL_HEIGHT } from './towers';

interface WindStream {
  mesh: THREE.Mesh;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
  length: number;
}

export class WindField {
  public readonly root = new THREE.Group();
  private streams: WindStream[] = [];
  private streamMat: THREE.MeshBasicMaterial;
  private readonly cyan = new THREE.Color(0x42ecff);
  private readonly orange = new THREE.Color(0xff7733);
  private readonly tmpColor = new THREE.Color();

  constructor() {
    this.streamMat = new THREE.MeshBasicMaterial({
      color: 0x42ecff,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });

    const count = 26;
    for (let i = 0; i < count; i++) {
      const length = 1.1 + (i % 4) * 0.35;
      const geo = new THREE.BoxGeometry(length, 0.032, 0.032);
      const mesh = new THREE.Mesh(geo, this.streamMat);
      const baseY = TOWER_BASE_Y + 0.35 + ((i * 0.41) % (TOWER_VISUAL_HEIGHT - 0.4));
      const baseZ = ((i % 7) - 3) * 0.48;
      this.root.add(mesh);
      this.streams.push({
        mesh,
        baseY,
        baseZ,
        speed: 4.8 + (i % 5) * 0.75,
        phase: (i / count) * 10,
        length,
      });
    }
  }

  public update(dt: number, targetDeg: number, shearDeg: number, stress: number): void {
    // Wind blows in the direction of targetDeg (+X if target > 0, -X if target < 0)
    const dir = targetDeg >= 0 ? 1 : -1;
    const shearRad = (shearDeg * Math.PI) / 180;

    // Color shifts from clean aerodynamic cyan to turbulent orange under stress
    this.tmpColor.copy(this.cyan).lerp(this.orange, Math.min(1, stress * 1.15));
    this.streamMat.color.copy(this.tmpColor);
    this.streamMat.opacity = 0.38 + 0.36 * Math.min(1, stress + 0.35);

    const span = 9.5;
    for (const s of this.streams) {
      s.phase = (s.phase + dt * s.speed) % span;
      const localX = -span * 0.5 + s.phase;
      const worldX = OBLIQUE_TOWER_X + localX * dir;

      // Deflect stream smoothly up/around the oblique tower
      const dx = worldX - OBLIQUE_TOWER_X;
      const nearTower = Math.exp(-(dx * dx) / 3.2);
      const deflectZ = nearTower * (s.baseZ >= 0 ? 0.55 : -0.55) * (1 - stress * 0.4);
      const turbulenceY = nearTower * stress * Math.sin(s.phase * 7.5 + s.baseY * 4) * 0.24;

      s.mesh.position.set(worldX, s.baseY + turbulenceY, s.baseZ + deflectZ);
      // Tilt stream slightly to echo aerodynamic flow along the sheared profile
      s.mesh.rotation.z = nearTower * (stress < 0.35 ? shearRad * 0.28 : 0);
      s.mesh.scale.x = 0.7 + 0.5 * Math.sin((s.phase / span) * Math.PI);
    }
  }
}
