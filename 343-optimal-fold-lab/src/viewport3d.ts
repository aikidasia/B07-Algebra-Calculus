import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { LevelConfig } from './types.js';

export class StudioViewport3D {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  // Shared materials
  private cardboardMat: THREE.MeshStandardMaterial;
  private cardboardInnerMat: THREE.MeshStandardMaterial;
  private wasteCutoutMat: THREE.MeshStandardMaterial;
  private metalMat: THREE.MeshStandardMaterial;
  private metalRimMat: THREE.MeshStandardMaterial;
  private liquidMat: THREE.MeshPhysicalMaterial;
  private excessMetalMat: THREE.MeshStandardMaterial;
  private optimumGlowMat: THREE.MeshBasicMaterial;

  // Root groups
  private boxGroup: THREE.Group;
  private canGroup: THREE.Group;
  private fxGroup: THREE.Group;
  private contactShadow: THREE.Mesh;

  // Box articulated parts
  private boxBase: THREE.Mesh;
  private flapNorthPivot: THREE.Group;
  private flapSouthPivot: THREE.Group;
  private flapEastPivot: THREE.Group;
  private flapWestPivot: THREE.Group;
  private flapNorthMesh: THREE.Mesh;
  private flapSouthMesh: THREE.Mesh;
  private flapEastMesh: THREE.Mesh;
  private flapWestMesh: THREE.Mesh;
  private wasteCorners: THREE.Mesh[] = [];
  private boxOptimumRim: THREE.LineSegments;

  // Can articulated parts
  private canBody: THREE.Mesh;
  private canTopRim: THREE.Mesh;
  private canBottomRim: THREE.Mesh;
  private canLid: THREE.Mesh;
  private canTab: THREE.Mesh;
  private canLiquid: THREE.Mesh;
  private canExcessShell: THREE.Mesh;
  private canOptimumRing: THREE.Mesh;

  // Celebration laser scan ring
  private scanRing: THREE.Mesh;
  private scanProgress = -1;

  // Animation state
  private targetFoldFactor = 1; // 1 = folded 3D, 0 = flat sheet
  private currentFoldFactor = 1;
  private displayParam = 2.0;
  private targetParam = 2.0;
  private currentLevel: LevelConfig | null = null;
  private currentWaste = 0;
  private currentAtOptimum = false;
  private idleTime = 0;
  private isTitleMode = true;

  // Scale factor: 1 world unit = 1 cm (camera sits comfortably around ~24 units away)
  private readonly thickness = 0.16;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#e4eaf0');
    this.scene.fog = new THREE.Fog('#e4eaf0', 38, 92);

    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.2, 160);
    this.camera.position.set(16.5, 14.5, 19.5);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minPolarAngle = 0.15;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 42;
    this.controls.target.set(0, 2.2, 0);
    this.controls.enablePan = false;

    // Build studio PMREM environment for crisp brushed aluminum reflections
    this.buildStudioEnvironment();
    this.buildLights();
    this.buildDraftingTable();

    // Load PBR textures
    const loader = new THREE.TextureLoader();
    const cardboardTex = loader.load('assets/textures/cardboard_albedo.jpg');
    cardboardTex.colorSpace = THREE.SRGBColorSpace;
    cardboardTex.wrapS = THREE.RepeatWrapping;
    cardboardTex.wrapT = THREE.RepeatWrapping;
    cardboardTex.repeat.set(2, 2);

    const metalTex = loader.load('assets/textures/metal_albedo.jpg');
    metalTex.colorSpace = THREE.SRGBColorSpace;
    metalTex.wrapS = THREE.RepeatWrapping;
    metalTex.wrapT = THREE.RepeatWrapping;
    metalTex.repeat.set(2, 1);

    this.cardboardMat = new THREE.MeshStandardMaterial({
      map: cardboardTex,
      color: new THREE.Color('#d8b083'),
      roughness: 0.84,
      metalness: 0.02,
    });

    this.cardboardInnerMat = new THREE.MeshStandardMaterial({
      map: cardboardTex,
      color: new THREE.Color('#c89c6c'),
      roughness: 0.88,
      metalness: 0.02,
    });

    this.wasteCutoutMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e04836'),
      emissive: new THREE.Color('#a31c10'),
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.52,
      roughness: 0.55,
      metalness: 0.05,
    });

    this.metalMat = new THREE.MeshStandardMaterial({
      map: metalTex,
      color: new THREE.Color('#d7e1ec'),
      roughness: 0.28,
      metalness: 0.82,
    });

    this.metalRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#eef4fa'),
      roughness: 0.18,
      metalness: 0.92,
    });

    this.liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#2596f3'),
      emissive: new THREE.Color('#0c4a8a'),
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
      metalness: 0.05,
      depthWrite: false,
    });

    this.excessMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e04836'),
      emissive: new THREE.Color('#b52316'),
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.0,
      roughness: 0.4,
      metalness: 0.3,
      depthWrite: false,
      wireframe: true,
    });

    this.optimumGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#0a9366'),
      transparent: true,
      opacity: 0.0,
    });

    // Contact shadow decal
    this.contactShadow = this.createContactShadow();
    this.scene.add(this.contactShadow);

    // Build Open-Top Box Rig
    this.boxGroup = new THREE.Group();
    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

    this.boxBase = new THREE.Mesh(unitBoxGeo, this.cardboardMat);
    this.boxBase.castShadow = true;
    this.boxBase.receiveShadow = true;
    this.boxGroup.add(this.boxBase);

    this.flapNorthPivot = new THREE.Group();
    this.flapSouthPivot = new THREE.Group();
    this.flapEastPivot = new THREE.Group();
    this.flapWestPivot = new THREE.Group();

    this.flapNorthMesh = new THREE.Mesh(unitBoxGeo, this.cardboardInnerMat);
    this.flapSouthMesh = new THREE.Mesh(unitBoxGeo, this.cardboardInnerMat);
    this.flapEastMesh = new THREE.Mesh(unitBoxGeo, this.cardboardMat);
    this.flapWestMesh = new THREE.Mesh(unitBoxGeo, this.cardboardMat);

    for (const m of [this.flapNorthMesh, this.flapSouthMesh, this.flapEastMesh, this.flapWestMesh]) {
      m.castShadow = true;
      m.receiveShadow = true;
    }

    this.flapNorthPivot.add(this.flapNorthMesh);
    this.flapSouthPivot.add(this.flapSouthMesh);
    this.flapEastPivot.add(this.flapEastMesh);
    this.flapWestPivot.add(this.flapWestMesh);

    this.boxGroup.add(this.flapNorthPivot, this.flapSouthPivot, this.flapEastPivot, this.flapWestPivot);

    // 4 Waste corner cutouts
    for (let i = 0; i < 4; i++) {
      const wMesh = new THREE.Mesh(unitBoxGeo, this.wasteCutoutMat);
      wMesh.receiveShadow = true;
      this.wasteCorners.push(wMesh);
      this.boxGroup.add(wMesh);
    }

    // Optimum emerald wireframe outline for box
    const edgesGeo = new THREE.EdgesGeometry(unitBoxGeo);
    this.boxOptimumRim = new THREE.LineSegments(
      edgesGeo,
      new THREE.LineBasicMaterial({ color: '#0a9366', transparent: true, opacity: 0 })
    );
    this.boxGroup.add(this.boxOptimumRim);
    this.scene.add(this.boxGroup);

    // Build Cylindrical Can Rig
    this.canGroup = new THREE.Group();
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true);
    this.canBody = new THREE.Mesh(cylGeo, this.metalMat);
    this.canBody.castShadow = true;
    this.canBody.receiveShadow = true;
    this.canGroup.add(this.canBody);

    const lidGeo = new THREE.CylinderGeometry(1, 1, 0.14, 48);
    this.canLid = new THREE.Mesh(lidGeo, this.metalRimMat);
    this.canLid.castShadow = true;
    this.canLid.receiveShadow = true;
    this.canGroup.add(this.canLid);

    const rimGeo = new THREE.TorusGeometry(1, 0.08, 14, 48);
    rimGeo.rotateX(Math.PI / 2);
    this.canTopRim = new THREE.Mesh(rimGeo, this.metalRimMat);
    this.canBottomRim = new THREE.Mesh(rimGeo, this.metalRimMat);
    this.canGroup.add(this.canTopRim, this.canBottomRim);

    const tabGeo = new THREE.BoxGeometry(0.65, 0.08, 0.35);
    this.canTab = new THREE.Mesh(tabGeo, this.metalRimMat);
    this.canGroup.add(this.canTab);

    const liqGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.96, 36);
    this.canLiquid = new THREE.Mesh(liqGeo, this.liquidMat);
    this.canGroup.add(this.canLiquid);

    const excessGeo = new THREE.CylinderGeometry(1.06, 1.06, 1.02, 24, 3, true);
    this.canExcessShell = new THREE.Mesh(excessGeo, this.excessMetalMat);
    this.canGroup.add(this.canExcessShell);

    const optRingGeo = new THREE.TorusGeometry(1.05, 0.06, 12, 48);
    optRingGeo.rotateX(Math.PI / 2);
    this.canOptimumRing = new THREE.Mesh(optRingGeo, this.optimumGlowMat);
    this.canGroup.add(this.canOptimumRing);

    this.canGroup.visible = false;
    this.scene.add(this.canGroup);

    // Celebration scan ring
    this.fxGroup = new THREE.Group();
    const scanGeo = new THREE.TorusGeometry(6.5, 0.09, 12, 64);
    scanGeo.rotateX(Math.PI / 2);
    this.scanRing = new THREE.Mesh(
      scanGeo,
      new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0 })
    );
    this.fxGroup.add(this.scanRing);
    this.scene.add(this.fxGroup);

    // WebGL context loss safety
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.resize();
  }

  private buildStudioEnvironment(): void {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#dfe7f0');

    // Softbox studio light panels for crisp metallic specular bands
    const panelMat1 = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const panel1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), panelMat1);
    panel1.position.set(10, 12, 8);
    panel1.lookAt(0, 0, 0);
    envScene.add(panel1);

    const panelMat2 = new THREE.MeshBasicMaterial({ color: '#c4dcff' });
    const panel2 = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), panelMat2);
    panel2.position.set(-12, 8, -6);
    panel2.lookAt(0, 0, 0);
    envScene.add(panel2);

    const panelMat3 = new THREE.MeshBasicMaterial({ color: '#ffe8cc' });
    const panel3 = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), panelMat3);
    panel3.position.set(0, 4, -14);
    panel3.lookAt(0, 0, 0);
    envScene.add(panel3);

    const envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 0.72;
    pmrem.dispose();
  }

  private buildLights(): void {
    const hemi = new THREE.HemisphereLight('#f5f9ff', '#b9c6d4', 1.35);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff8ef', 2.25);
    key.position.set(14, 22, 16);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 4;
    key.shadow.camera.far = 55;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -16;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#b5d4ff', 0.75);
    rim.position.set(-14, 10, -14);
    this.scene.add(rim);
  }

  private buildDraftingTable(): void {
    // Procedural crisp architectural blueprint drafting mat
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#e6ecf2';
    ctx.fillRect(0, 0, size, size);

    // Minor grid (every 32px)
    ctx.strokeStyle = 'rgba(130, 156, 184, 0.24)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    // Major grid (every 128px)
    ctx.strokeStyle = 'rgba(72, 109, 150, 0.34)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i <= size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    // Subtle drafting center crosshairs & protractor circles
    const half = size / 2;
    ctx.strokeStyle = 'rgba(27, 98, 216, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(half, half, 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(half, half, 340, 0, Math.PI * 2);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.anisotropy = 4;

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.92,
        metalness: 0.02,
      })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0;
    plane.receiveShadow = true;
    this.scene.add(plane);
  }

  private createContactShadow(): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      uniforms: { uOpacity: { value: 0.32 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float alpha = (1.0 - smoothstep(0.18, 1.0, d)) * uOpacity;
          gl_FragColor = vec4(0.06, 0.11, 0.18, alpha);
        }
      `,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.02;
    return mesh;
  }

  public setTitleMode(isTitle: boolean): void {
    this.isTitleMode = isTitle;
  }

  public setFolded(folded: boolean): void {
    this.targetFoldFactor = folded ? 1 : 0;
  }

  public resetCamera(): void {
    if (this.currentLevel?.packageType === 'can') {
      this.camera.position.set(14.5, 11.5, 16.5);
      this.controls.target.set(0, 4.0, 0);
    } else {
      this.camera.position.set(16.5, 14.5, 19.5);
      this.controls.target.set(0, 2.0, 0);
    }
    this.controls.update();
  }

  public triggerCertifyPulse(): void {
    this.scanProgress = 0;
  }

  public syncLevelAndParam(
    level: LevelConfig,
    paramVal: number,
    wasteRatio: number,
    atOptimum: boolean,
    snapImmediate = false
  ): void {
    const levelChanged = !this.currentLevel || this.currentLevel.id !== level.id;
    this.currentLevel = level;
    this.targetParam = paramVal;
    this.currentWaste = wasteRatio;
    this.currentAtOptimum = atOptimum;

    if (levelChanged || snapImmediate) {
      this.displayParam = paramVal;
      this.boxGroup.visible = level.packageType === 'box';
      this.canGroup.visible = level.packageType === 'can';
      if (levelChanged) {
        this.resetCamera();
      }
    }
    this.applyGeometry();
  }

  private applyGeometry(): void {
    const level = this.currentLevel;
    if (!level) return;

    const p = this.displayParam;

    if (level.packageType === 'box') {
      const L = level.sheetL ?? 12;
      const W = level.sheetW ?? 12;
      const x = Math.max(0.15, Math.min(Math.min(L, W) / 2 - 0.15, p));
      const baseL = L - 2 * x;
      const baseW = W - 2 * x;
      const t = this.thickness;

      // Base panel sits cleanly on y = t/2
      this.boxBase.scale.set(baseL, t, baseW);
      this.boxBase.position.set(0, t / 2, 0);

      // Fold angle: 0 = flat sheet, PI/2 = vertical 90-deg folded walls
      const foldAngle = this.currentFoldFactor * (Math.PI / 2);

      // North flap (-Z edge)
      this.flapNorthPivot.position.set(0, t / 2, -baseW / 2);
      this.flapNorthPivot.rotation.set(foldAngle, 0, 0);
      this.flapNorthMesh.scale.set(baseL, t, x);
      this.flapNorthMesh.position.set(0, 0, -x / 2);

      // South flap (+Z edge)
      this.flapSouthPivot.position.set(0, t / 2, baseW / 2);
      this.flapSouthPivot.rotation.set(-foldAngle, 0, 0);
      this.flapSouthMesh.scale.set(baseL, t, x);
      this.flapSouthMesh.position.set(0, 0, x / 2);

      // East flap (+X edge)
      this.flapEastPivot.position.set(baseL / 2, t / 2, 0);
      this.flapEastPivot.rotation.set(0, 0, foldAngle);
      this.flapEastMesh.scale.set(x, t, baseW);
      this.flapEastMesh.position.set(x / 2, 0, 0);

      // West flap (-X edge)
      this.flapWestPivot.position.set(-baseL / 2, t / 2, 0);
      this.flapWestPivot.rotation.set(0, 0, -foldAngle);
      this.flapWestMesh.scale.set(x, t, baseW);
      this.flapWestMesh.position.set(-x / 2, 0, 0);

      // 4 Waste corner cutouts (x by x): drift slightly outward when folded so waste is visually clear
      const drift = this.currentFoldFactor * 0.85;
      const cornerCoords: [number, number][] = [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ];
      this.wasteCorners.forEach((mesh, idx) => {
        const [sx, sz] = cornerCoords[idx];
        mesh.scale.set(x, t * 0.72, x);
        mesh.position.set(
          sx * (baseL / 2 + x / 2 + drift),
          t * 0.36,
          sz * (baseW / 2 + x / 2 + drift)
        );
      });

      // Waste cutout emissive intensity reacts to Carbon Tax waste
      this.wasteCutoutMat.emissiveIntensity = 0.12 + this.currentWaste * 0.65;
      this.wasteCutoutMat.opacity = 0.32 + this.currentWaste * 0.45;

      // Optimum emerald outline
      const rimMat = this.boxOptimumRim.material as THREE.LineBasicMaterial;
      rimMat.opacity = this.currentAtOptimum && this.currentFoldFactor > 0.8 ? 0.9 : 0.0;
      this.boxOptimumRim.scale.set(baseL + 0.12, x + 0.12, baseW + 0.12);
      this.boxOptimumRim.position.set(0, x / 2 + t / 2, 0);

      // Contact shadow scale
      const shadowSpan = Math.max(L, W) * (1.28 - this.currentFoldFactor * 0.18);
      this.contactShadow.scale.set(shadowSpan, 1, shadowSpan);
    } else {
      // Cylindrical Can
      const V = level.targetVolume ?? 500;
      const r = Math.max(1.2, Math.min(11, p));
      const h = Math.min(26, V / (Math.PI * r * r));

      // Scale slightly so 1000cm³ fits comfortably in viewport
      const s = V >= 900 ? 0.78 : 0.92;
      const sr = r * s;
      const sh = h * s;

      this.canBody.scale.set(sr, sh, sr);
      this.canBody.position.set(0, sh / 2, 0);

      this.canLid.scale.set(sr * 0.98, 1, sr * 0.98);
      this.canLid.position.set(0, sh - 0.07, 0);

      this.canTopRim.scale.set(sr, 1, sr);
      this.canTopRim.position.set(0, sh, 0);

      this.canBottomRim.scale.set(sr, 1, sr);
      this.canBottomRim.position.set(0, 0.08, 0);

      this.canTab.position.set(0, sh + 0.06, sr * 0.25);
      this.canTab.scale.set(Math.min(1.3, sr * 0.35), 1, Math.min(1.3, sr * 0.35));

      // Inner translucent liquid volume core (shows fixed target volume!)
      this.canLiquid.scale.set(sr * 0.92, sh * 0.94, sr * 0.92);
      this.canLiquid.position.set(0, sh / 2, 0);

      // Excess metal waste ghost shell
      this.canExcessShell.scale.set(sr * 1.06, sh * 1.01, sr * 1.06);
      this.canExcessShell.position.set(0, sh / 2, 0);
      this.excessMetalMat.opacity = this.currentWaste > 0.08 ? Math.min(0.45, this.currentWaste * 0.55) : 0;

      // Optimum emerald ring
      this.canOptimumRing.scale.set(sr * 1.04, 1, sr * 1.04);
      this.canOptimumRing.position.set(0, sh / 2, 0);
      this.optimumGlowMat.opacity = this.currentAtOptimum ? 0.85 : 0.0;

      // Contact shadow scale
      const shadowSpan = sr * 3.1;
      this.contactShadow.scale.set(shadowSpan, 1, shadowSpan);
    }
  }

  public update(dt: number): void {
    const safeDt = Math.min(0.05, Math.max(0, dt));
    this.idleTime += safeDt;

    // Smoothly interpolate fold factor & morph parameter
    const foldDiff = this.targetFoldFactor - this.currentFoldFactor;
    if (Math.abs(foldDiff) > 0.001) {
      this.currentFoldFactor += foldDiff * Math.min(1, safeDt * 9);
    } else {
      this.currentFoldFactor = this.targetFoldFactor;
    }

    const paramDiff = this.targetParam - this.displayParam;
    if (Math.abs(paramDiff) > 0.0005) {
      this.displayParam += paramDiff * Math.min(1, safeDt * 14);
    } else {
      this.displayParam = this.targetParam;
    }

    this.applyGeometry();

    // Gentle turntable rotation on title screen
    if (this.isTitleMode) {
      this.boxGroup.rotation.y = this.idleTime * 0.32;
      this.canGroup.rotation.y = this.idleTime * 0.32;
    } else {
      // Smoothly return rotation toward 0 or let OrbitControls handle viewing
      this.boxGroup.rotation.y *= Math.max(0, 1 - safeDt * 4);
      this.canGroup.rotation.y *= Math.max(0, 1 - safeDt * 4);
    }

    // Celebratory laser scan ring animation
    if (this.scanProgress >= 0) {
      this.scanProgress += safeDt * 1.15;
      const mat = this.scanRing.material as THREE.MeshBasicMaterial;
      if (this.scanProgress >= 1) {
        this.scanProgress = -1;
        mat.opacity = 0;
      } else {
        const y = this.scanProgress * 10;
        const s = 0.75 + Math.sin(this.scanProgress * Math.PI) * 0.45;
        this.scanRing.position.set(0, y, 0);
        this.scanRing.scale.set(s, 1, s);
        mat.opacity = (1 - this.scanProgress) * 0.9;
      }
    }

    this.controls.update();
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(100, parent.clientWidth);
    const h = Math.max(100, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
}
