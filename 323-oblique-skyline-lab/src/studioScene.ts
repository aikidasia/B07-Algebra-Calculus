import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OBLIQUE_TOWER_X, RIGHT_TOWER_X } from './towers';

export class StudioScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly controls: OrbitControls;
  public readonly composer: EffectComposer;
  public readonly windTurbineGroup = new THREE.Group();
  public readonly loadedTextures: THREE.Texture[] = [];

  private bloomPass: UnrealBloomPass;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d1624);
    this.scene.fog = new THREE.FogExp2(0x0d1624, 0.028);

    // Subtle studio reflection environment for crisp acrylic highlights
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.55;

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
    this.camera.position.set(0.1, 4.9, 11.4);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 2.35, 0);
    this.controls.minDistance = 6.2;
    this.controls.maxDistance = 19.0;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.enablePan = false;
    this.controls.update();

    this.setupLighting();
    this.setupStudioFloor();

    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, window.innerWidth * 0.5), Math.max(1, window.innerHeight * 0.5)),
      0.32,
      0.45,
      0.78
    );
    const outputPass = new OutputPass();
    this.composer.addPass(renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(outputPass);

    this.resize(window.innerWidth, window.innerHeight);

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xcbe8ff, 0x1a283c, 1.55);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xf2f8ff, 2.6);
    key.position.set(6.5, 12.5, 8.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 32;
    const d = 10;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x42d6ff, 1.15);
    rim.position.set(-8.0, 6.0, -7.5);
    this.scene.add(rim);
  }

  private setupStudioFloor(): void {
    const texLoader = new THREE.TextureLoader();
    const slateTex = texLoader.load('assets/textures/studio_slate.jpg');
    slateTex.colorSpace = THREE.SRGBColorSpace;
    slateTex.wrapS = THREE.RepeatWrapping;
    slateTex.wrapT = THREE.RepeatWrapping;
    slateTex.repeat.set(8, 8);
    this.loadedTextures.push(slateTex);

    const floorGeo = new THREE.PlaneGeometry(46, 46);
    const floorMat = new THREE.MeshStandardMaterial({
      map: slateTex,
      color: 0x627c99,
      roughness: 0.72,
      metalness: 0.14,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Crisp architectural coordinate grid slightly above the drafting floor
    const grid = new THREE.GridHelper(32, 32, 0x2d6992, 0x1b334c);
    grid.position.y = 0.012;
    this.scene.add(grid);
  }

  public async loadStudioProps(): Promise<void> {
    const loader = new GLTFLoader();
    const loadOne = (url: string) =>
      new Promise<THREE.Group>((resolve, reject) => {
        loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      });

    const [pedestalTemplate, turbineScene, tankScene] = await Promise.all([
      loadOne('assets/models/pedestal.glb'),
      loadOne('assets/models/wind_turbine.glb'),
      loadOne('assets/models/fluid_tank.glb'),
    ]);

    const prepShadows = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
    };

    const leftPedestal = pedestalTemplate.clone(true);
    leftPedestal.position.set(RIGHT_TOWER_X, 0, 0);
    prepShadows(leftPedestal);
    this.scene.add(leftPedestal);

    const rightPedestal = pedestalTemplate.clone(true);
    rightPedestal.position.set(OBLIQUE_TOWER_X, 0, 0);
    prepShadows(rightPedestal);
    this.scene.add(rightPedestal);

    prepShadows(turbineScene);
    this.windTurbineGroup.add(turbineScene);
    this.windTurbineGroup.position.set(OBLIQUE_TOWER_X + 4.3, 0, 0);
    this.windTurbineGroup.rotation.y = Math.PI;
    this.scene.add(this.windTurbineGroup);

    prepShadows(tankScene);
    tankScene.position.set(RIGHT_TOWER_X - 2.95, 0, -1.65);
    this.scene.add(tankScene);
  }

  public setWindDirection(targetDeg: number): void {
    // Keep the wind turbine cleanly on the outer right perimeter so the center sightline stays unobstructed
    if (targetDeg >= 0) {
      this.windTurbineGroup.position.set(OBLIQUE_TOWER_X + 4.35, 0, -1.65);
      this.windTurbineGroup.rotation.y = Math.PI - 0.35;
    } else {
      this.windTurbineGroup.position.set(OBLIQUE_TOWER_X + 4.35, 0, 0.35);
      this.windTurbineGroup.rotation.y = Math.PI + 0.18;
    }
  }

  public resetCamera(): void {
    this.camera.position.set(0.1, 4.9, 11.4);
    this.controls.target.set(0, 2.35, 0);
    this.controls.update();
  }

  public resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    // Slight FOV widening on narrow viewports so both pedestals stay comfortably framed
    this.camera.fov = w / h < 1.35 ? 49 : 42;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.max(1, w * 0.5), Math.max(1, h * 0.5));
  }

  public render(): void {
    this.controls.update();
    this.composer.render();
  }
}
