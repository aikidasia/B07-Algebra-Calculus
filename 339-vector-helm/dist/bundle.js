(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-6pUPyi/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6pUPyi/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "River Crossing",
      objective: "Compensate for the South current C so R = H + C hits the target buoy.",
      hint: "Current C = <0, -2> pulls you down. Aim H higher so R = <4, 2>!",
      startPos: { x: -6, y: -3 },
      // Intentionally aimed straight at the buoy without current compensation
      initialHeading: { x: 4, y: 2 },
      current: { x: 0, y: -2 },
      wind: { x: 0, y: 0 },
      buoys: [{ id: "b1", x: 6, y: 3, radius: 0.95 }],
      debris: [],
      whirlpools: []
    },
    {
      id: 2,
      title: "Crosswind Channel",
      objective: "Chain heading H + current C + crosswind W tip-to-tail to reach the buoy.",
      hint: "Combined drift C + W = <-1, -3>. Tune H to cancel drift and hit (5, 3).",
      startPos: { x: -7, y: -3 },
      initialHeading: { x: 4, y: 2 },
      current: { x: 1, y: -2 },
      wind: { x: -2, y: -1 },
      buoys: [{ id: "b1", x: 5, y: 3, radius: 0.95 }],
      debris: [
        { x: 0.5, y: -2.2, radius: 1.05 },
        { x: -1.5, y: 2.8, radius: 1.05 }
      ],
      whirlpools: []
    },
    {
      id: 3,
      title: "Vortex & Debris Run",
      objective: "Thread past the whirlpool and drifting debris to tag both buoys.",
      hint: "Current C = <1, 2> pushes toward the whirlpool! Aim H = <3, -4> for R = <4, -2>.",
      startPos: { x: -7, y: 2 },
      initialHeading: { x: 4, y: -2 },
      current: { x: 1, y: 2 },
      wind: { x: 0, y: 0 },
      buoys: [
        { id: "b1", x: -1, y: -1, radius: 0.95 },
        { id: "b2", x: 5, y: -4, radius: 0.95 }
      ],
      debris: [
        { x: 2.2, y: 0.8, radius: 1.05, drift: { x: 0.15, y: -0.1 } },
        { x: -3.2, y: -3.4, radius: 1.05 }
      ],
      whirlpools: [
        { x: -1.8, y: 2.6, radius: 2.35, strength: 3.1, clockwise: true }
      ]
    },
    {
      id: 4,
      title: "Orthogonal Pier",
      objective: "Sail into the docking bay, then set thruster T perpendicular to dock wall D (T \xB7 D = 0).",
      hint: "Nav: R = <4, 2> reaches the bay. Dock: D = <3, 4>, so T = <4, -3> gives T \xB7 D = 0!",
      startPos: { x: -6, y: -3 },
      initialHeading: { x: 4, y: 2 },
      current: { x: -1, y: -2 },
      wind: { x: 0, y: 1 },
      buoys: [],
      debris: [
        { x: -0.8, y: 2.4, radius: 1.05 },
        { x: 0.8, y: -2.6, radius: 1.05 }
      ],
      whirlpools: [],
      dock: {
        zoneX: 4,
        zoneY: 2,
        zoneRadius: 1.25,
        wallVec: { x: 3, y: 4 },
        pierNormal: { x: 0.8, y: -0.6 },
        initialThruster: { x: 4, y: 0 }
      }
    },
    {
      id: 5,
      title: "Maelstrom Harbor",
      objective: "Tag the channel buoy, dodge twin whirlpools & debris, then execute a T \xB7 D = 0 precision dock.",
      hint: "Nav: C + W = <0, 3>, so H = <4, -5> yields R = <4, -2>. Dock: D = <2, -4> \u2192 T = <4, 2>.",
      startPos: { x: -7, y: 3 },
      initialHeading: { x: 4, y: -2 },
      current: { x: -1, y: 2 },
      wind: { x: 1, y: 1 },
      buoys: [{ id: "b1", x: -1, y: 0, radius: 0.95 }],
      debris: [
        { x: -4.2, y: -1.8, radius: 1, drift: { x: 0.1, y: 0.08 } },
        { x: 1.4, y: -3.6, radius: 1 }
      ],
      whirlpools: [
        { x: -2, y: 3.1, radius: 2.1, strength: 2.8, clockwise: true },
        { x: 2.5, y: 1.4, radius: 2.1, strength: 2.8, clockwise: false }
      ],
      dock: {
        zoneX: 5,
        zoneY: -3,
        zoneRadius: 1.25,
        wallVec: { x: 2, y: -4 },
        pierNormal: { x: 0.894, y: 0.447 },
        initialThruster: { x: 3, y: -1 }
      }
    }
  ];

  // src/math.ts
  function add(a, b) {
    return { x: a.x + b.x, y: a.y + b.y };
  }
  function sub(a, b) {
    return { x: a.x - b.x, y: a.y - b.y };
  }
  function scale(v, s) {
    return { x: v.x * s, y: v.y * s };
  }
  function mag(v) {
    return Math.hypot(v.x, v.y);
  }
  function normalize(v) {
    const m = mag(v);
    if (m < 1e-6) return { x: 1, y: 0 };
    return { x: v.x / m, y: v.y / m };
  }
  function dot(a, b) {
    return a.x * b.x + a.y * b.y;
  }
  function angleDeg(v) {
    return Math.atan2(v.y, v.x) * 180 / Math.PI;
  }
  function angleBetweenDeg(a, b) {
    const ma = mag(a);
    const mb = mag(b);
    if (ma < 1e-6 || mb < 1e-6) return 0;
    const cosTheta = clamp(dot(a, b) / (ma * mb), -1, 1);
    return Math.acos(cosTheta) * 180 / Math.PI;
  }
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
  function snapHalf(val) {
    return Math.round(val * 2) / 2;
  }
  function fmtNum(val) {
    const clean = Math.abs(val) < 5e-3 ? 0 : val;
    return clean.toFixed(1);
  }
  function fmtVec(v) {
    return `<${fmtNum(v.x)}, ${fmtNum(v.y)}>`;
  }

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var SoundController = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.68,
        muteStorageKey: "vector_helm_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/nautical_bgm.mp3",
        tick: "assets/audio/sfx_tick.wav",
        launch: "assets/audio/sfx_launch.wav",
        buoy: "assets/audio/sfx_buoy.wav",
        debris: "assets/audio/sfx_debris.wav",
        whirlpool: "assets/audio/sfx_whirlpool.wav",
        dock_perfect: "assets/audio/sfx_dock_perfect.wav",
        dock_good: "assets/audio/sfx_dock_good.wav",
        fail: "assets/audio/sfx_fail.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(sfx, rate = 1) {
      this.mgr.playSfx(sfx, {
        rate,
        jitter: sfx === "tick" ? 0.04 : 0.02,
        minGapMs: sfx === "tick" ? 40 : 120
      });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var sound = new SoundController();

  // src/scenes/GameScene.ts
  var WORLD_HALF_X = 10;
  var WORLD_HALF_Y = 6;
  var MAX_VEC_COMP = 7.5;
  var GameScene = class extends import_phaser.default.Scene {
    callbacks;
    screen = "title";
    phase = "planning";
    levelIndex = 0;
    score = 0;
    lives = 3;
    level = LEVELS[0];
    // World-to-screen transform
    originX = 640;
    originY = 360;
    pxPerUnit = 52;
    // Simulation state
    boatPos = { x: -6, y: -3 };
    boatVel = { x: 0, y: 0 };
    boatAngleRad = 0;
    // screen angle (radians, 0 = right)
    heading = { x: 4, y: 2 };
    thruster = { x: 4, y: 0 };
    hullPct = 100;
    inDebris = false;
    inWhirlpool = false;
    debrisHitCooldown = 0;
    whirlpoolSfxCooldown = 0;
    sailElapsed = 0;
    wakeSpawnAcc = 0;
    dockAnimT = 0;
    dockAnimStart = { x: 0, y: 0 };
    dockAnimTarget = { x: 0, y: 0 };
    dockPendingPerfect = false;
    dockPendingScore = 0;
    // Dragging state
    isDragging = false;
    lastSnapKey = "";
    gamepadCooldown = 0;
    // Display objects
    oceanTile;
    gridGfx;
    flowGfx;
    wakeGfx;
    vectorGfx;
    boatSprite;
    dockSprite = null;
    gridLabels = [];
    vecLabelH;
    vecLabelC;
    vecLabelW;
    vecLabelR;
    vecLabelD;
    dragBadge;
    buoys = [];
    debrisList = [];
    whirlpools = [];
    ribbons = [];
    wakes = [];
    keys;
    resizeHandler;
    constructor() {
      super("GameScene");
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("ocean_tile", "assets/backgrounds/ocean_tile.png");
      this.load.image("sailboat", "assets/sprites/sailboat.png");
      this.load.image("buoy", "assets/sprites/buoy.png");
      this.load.image("debris", "assets/sprites/debris.png");
      this.load.image("whirlpool", "assets/sprites/whirlpool.png");
      this.load.image("dock", "assets/sprites/dock.png");
    }
    create() {
      this.buoys = [];
      this.debrisList = [];
      this.whirlpools = [];
      this.ribbons = [];
      this.wakes = [];
      this.gridLabels = [];
      this.isDragging = false;
      const w = this.scale.width;
      const h = this.scale.height;
      this.oceanTile = this.add.tileSprite(w * 0.5, h * 0.5, w, h, "ocean_tile");
      this.oceanTile.setDepth(0);
      this.oceanTile.setAlpha(0.95);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.flowGfx = this.add.graphics().setDepth(3);
      this.wakeGfx = this.add.graphics().setDepth(5);
      this.vectorGfx = this.add.graphics().setDepth(12);
      this.boatSprite = this.add.image(0, 0, "sailboat").setDepth(13);
      const pillStyle = (color) => ({
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color,
        backgroundColor: "#061524cc",
        padding: { x: 5, y: 2 }
      });
      this.vecLabelH = this.add.text(0, 0, "", pillStyle("#fbbf24")).setOrigin(0.5).setDepth(15);
      this.vecLabelC = this.add.text(0, 0, "", pillStyle("#22d3ee")).setOrigin(0.5).setDepth(15);
      this.vecLabelW = this.add.text(0, 0, "", pillStyle("#a78bfa")).setOrigin(0.5).setDepth(15);
      this.vecLabelR = this.add.text(0, 0, "", pillStyle("#34d399")).setOrigin(0.5).setDepth(15);
      this.vecLabelD = this.add.text(0, 0, "", pillStyle("#22d3ee")).setOrigin(0.5).setDepth(15);
      this.dragBadge = this.add.text(0, 0, "HULL DRAG", pillStyle("#fb7185")).setOrigin(0.5).setDepth(16).setVisible(false);
      this.setupInputs();
      this.resizeHandler = () => this.layoutViewport();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.layoutViewport();
      this.loadLevel(0, false);
      this.callbacks?.onReady();
    }
    setupInputs() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        if (this.phase !== "planning" && this.phase !== "docking") return;
        sound.unlockAndStartBgm();
        const tipWorld = this.phase === "docking" ? add(this.boatPos, this.thruster) : add(this.boatPos, this.heading);
        const tipScreen = this.worldToScreen(tipWorld);
        const dist = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, tipScreen.x, tipScreen.y);
        if (dist <= 58) {
          this.isDragging = true;
          this.updateVectorFromPointer(pointer);
        } else {
          const worldPt = this.screenToWorld({ x: pointer.x, y: pointer.y });
          if (Math.abs(worldPt.x) <= WORLD_HALF_X + 0.5 && Math.abs(worldPt.y) <= WORLD_HALF_Y + 0.5) {
            this.isDragging = true;
            this.updateVectorFromPointer(pointer);
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging) return;
        this.updateVectorFromPointer(pointer);
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
      if (this.input.keyboard) {
        this.keys = {
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
          r: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R),
          shift: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT)
        };
      }
    }
    updateVectorFromPointer(pointer) {
      const worldPt = this.screenToWorld({ x: pointer.x, y: pointer.y });
      const raw = sub(worldPt, this.boatPos);
      const snapped = {
        x: clamp(snapHalf(raw.x), -MAX_VEC_COMP, MAX_VEC_COMP),
        y: clamp(snapHalf(raw.y), -MAX_VEC_COMP, MAX_VEC_COMP)
      };
      if (mag(snapped) < 0.5) return;
      const snapKey = `${snapped.x},${snapped.y}`;
      if (snapKey !== this.lastSnapKey) {
        this.lastSnapKey = snapKey;
        sound.play("tick");
      }
      if (this.phase === "docking") {
        this.thruster = snapped;
      } else if (this.phase === "planning") {
        this.heading = snapped;
        this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
      }
      this.emitTelemetry();
    }
    layoutViewport() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.oceanTile.setPosition(w * 0.5, h * 0.5);
      this.oceanTile.setSize(w, h);
      const topReserve = h < 500 ? 64 : 84;
      const bottomReserve = h < 500 ? 96 : 126;
      const sideReserve = 28;
      const availW = Math.max(240, w - sideReserve * 2);
      const availH = Math.max(180, h - topReserve - bottomReserve);
      this.pxPerUnit = Math.min(availW / (WORLD_HALF_X * 2), availH / (WORLD_HALF_Y * 2));
      this.originX = w * 0.5;
      this.originY = topReserve + availH * 0.5;
      this.rebuildGrid();
      this.syncEntityTransforms();
    }
    worldToScreen(v) {
      return {
        x: this.originX + v.x * this.pxPerUnit,
        y: this.originY - v.y * this.pxPerUnit
      };
    }
    screenToWorld(p) {
      return {
        x: (p.x - this.originX) / this.pxPerUnit,
        y: (this.originY - p.y) / this.pxPerUnit
      };
    }
    rebuildGrid() {
      this.gridGfx.clear();
      for (const lbl of this.gridLabels) lbl.destroy();
      this.gridLabels = [];
      const left = this.worldToScreen({ x: -WORLD_HALF_X, y: 0 }).x;
      const right = this.worldToScreen({ x: WORLD_HALF_X, y: 0 }).x;
      const top = this.worldToScreen({ x: 0, y: WORLD_HALF_Y }).y;
      const bottom = this.worldToScreen({ x: 0, y: -WORLD_HALF_Y }).y;
      this.gridGfx.fillStyle(266784, 0.28);
      this.gridGfx.fillRect(left, top, right - left, bottom - top);
      this.gridGfx.lineStyle(1, 3718648, 0.14);
      for (let gx = -WORLD_HALF_X; gx <= WORLD_HALF_X; gx++) {
        const sx = this.worldToScreen({ x: gx, y: 0 }).x;
        this.gridGfx.lineBetween(sx, top, sx, bottom);
      }
      for (let gy = -WORLD_HALF_Y; gy <= WORLD_HALF_Y; gy++) {
        const sy = this.worldToScreen({ x: 0, y: gy }).y;
        this.gridGfx.lineBetween(left, sy, right, sy);
      }
      this.gridGfx.lineStyle(1.8, 3718648, 0.42);
      this.gridGfx.lineBetween(left, this.originY, right, this.originY);
      this.gridGfx.lineBetween(this.originX, top, this.originX, bottom);
      this.gridGfx.lineStyle(2, 3718648, 0.35);
      this.gridGfx.strokeRect(left, top, right - left, bottom - top);
      const axisStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: this.pxPerUnit < 36 ? "10px" : "11px",
        color: "#7dd3fc"
      };
      for (let gx = -WORLD_HALF_X; gx <= WORLD_HALF_X; gx += 2) {
        if (gx === 0) continue;
        const p = this.worldToScreen({ x: gx, y: 0 });
        const t = this.add.text(p.x, this.originY + 6, `${gx}`, axisStyle).setOrigin(0.5, 0).setAlpha(0.65).setDepth(3);
        this.gridLabels.push(t);
      }
      for (let gy = -WORLD_HALF_Y; gy <= WORLD_HALF_Y; gy += 2) {
        if (gy === 0) continue;
        const p = this.worldToScreen({ x: 0, y: gy });
        const t = this.add.text(this.originX + 6, p.y, `${gy}`, axisStyle).setOrigin(0, 0.5).setAlpha(0.65).setDepth(3);
        this.gridLabels.push(t);
      }
      this.gridLabels.push(
        this.add.text(right - 8, this.originY - 14, "+X", axisStyle).setOrigin(1, 0.5).setAlpha(0.85).setDepth(3),
        this.add.text(this.originX + 10, top + 8, "+Y", axisStyle).setOrigin(0, 0.5).setAlpha(0.85).setDepth(3)
      );
    }
    startGame() {
      sound.unlockAndStartBgm();
      this.screen = "playing";
      this.score = 0;
      this.lives = 3;
      this.loadLevel(0, true);
    }
    loadLevel(index, announce = true) {
      this.levelIndex = clamp(index, 0, LEVELS.length - 1);
      this.level = LEVELS[this.levelIndex];
      this.phase = "planning";
      this.boatPos = { ...this.level.startPos };
      this.boatVel = { x: 0, y: 0 };
      this.heading = { ...this.level.initialHeading };
      this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
      this.thruster = this.level.dock ? { ...this.level.dock.initialThruster } : { x: 3, y: 0 };
      this.hullPct = 100;
      this.inDebris = false;
      this.inWhirlpool = false;
      this.sailElapsed = 0;
      this.wakeSpawnAcc = 0;
      this.wakes = [];
      this.isDragging = false;
      this.dragBadge.setVisible(false);
      this.clearLevelSprites();
      for (const wp of this.level.whirlpools) {
        const sprite = this.add.image(0, 0, "whirlpool").setDepth(4).setAlpha(0.86);
        this.whirlpools.push({ ...wp, sprite });
      }
      for (const d of this.level.debris) {
        const sprite = this.add.image(0, 0, "debris").setDepth(6);
        this.debrisList.push({
          baseX: d.x,
          baseY: d.y,
          x: d.x,
          y: d.y,
          radius: d.radius,
          drift: d.drift ? { ...d.drift } : { x: 0, y: 0 },
          sprite
        });
      }
      for (const b of this.level.buoys) {
        const sprite = this.add.image(0, 0, "buoy").setDepth(7);
        this.buoys.push({ ...b, hit: false, sprite });
      }
      if (this.level.dock) {
        this.dockSprite = this.add.image(0, 0, "dock").setDepth(6);
      }
      this.seedRibbons();
      this.syncEntityTransforms();
      this.emitTelemetry();
      if (announce && this.screen === "playing") {
        this.callbacks?.onToast(`Mission ${this.level.id}: ${this.level.title}`, 2400);
      }
    }
    clearLevelSprites() {
      for (const b of this.buoys) b.sprite.destroy();
      for (const d of this.debrisList) d.sprite.destroy();
      for (const w of this.whirlpools) w.sprite.destroy();
      if (this.dockSprite) {
        this.dockSprite.destroy();
        this.dockSprite = null;
      }
      this.buoys = [];
      this.debrisList = [];
      this.whirlpools = [];
    }
    seedRibbons() {
      this.ribbons = [];
      const hasCurrent = mag(this.level.current) > 0.05;
      const hasWind = mag(this.level.wind) > 0.05;
      if (hasCurrent) {
        for (let i = 0; i < 24; i++) {
          this.ribbons.push({
            x: import_phaser.default.Math.FloatBetween(-WORLD_HALF_X, WORLD_HALF_X),
            y: import_phaser.default.Math.FloatBetween(-WORLD_HALF_Y, WORLD_HALF_Y),
            life: import_phaser.default.Math.FloatBetween(0, 2.2),
            maxLife: import_phaser.default.Math.FloatBetween(1.8, 3),
            length: import_phaser.default.Math.FloatBetween(1.2, 2.1),
            isWind: false
          });
        }
      }
      if (hasWind) {
        for (let i = 0; i < 14; i++) {
          this.ribbons.push({
            x: import_phaser.default.Math.FloatBetween(-WORLD_HALF_X, WORLD_HALF_X),
            y: import_phaser.default.Math.FloatBetween(-WORLD_HALF_Y, WORLD_HALF_Y),
            life: import_phaser.default.Math.FloatBetween(0, 1.8),
            maxLife: import_phaser.default.Math.FloatBetween(1.4, 2.4),
            length: import_phaser.default.Math.FloatBetween(1.4, 2.4),
            isWind: true
          });
        }
      }
    }
    syncEntityTransforms() {
      const unitPx = this.pxPerUnit;
      const boatScreen = this.worldToScreen(this.boatPos);
      this.boatSprite.setPosition(boatScreen.x, boatScreen.y);
      const boatTargetW = unitPx * 1.85;
      this.boatSprite.setScale(boatTargetW / 256);
      this.boatSprite.setRotation(this.boatAngleRad);
      for (const b of this.buoys) {
        const p = this.worldToScreen({ x: b.x, y: b.y });
        b.sprite.setPosition(p.x, p.y);
        b.sprite.setScale(b.radius * 1.35 * unitPx / 256);
      }
      for (const d of this.debrisList) {
        const p = this.worldToScreen({ x: d.x, y: d.y });
        d.sprite.setPosition(p.x, p.y);
        d.sprite.setScale(d.radius * 1.65 * unitPx / 256);
      }
      for (const wp of this.whirlpools) {
        const p = this.worldToScreen({ x: wp.x, y: wp.y });
        wp.sprite.setPosition(p.x, p.y);
        wp.sprite.setScale(wp.radius * 2 * unitPx / 256);
      }
      if (this.level.dock && this.dockSprite) {
        const dk = this.level.dock;
        const n = normalize(dk.pierNormal);
        const pierCenter = add({ x: dk.zoneX, y: dk.zoneY }, scale(n, 1.45));
        const p = this.worldToScreen(pierCenter);
        this.dockSprite.setPosition(p.x, p.y);
        this.dockSprite.setScale(unitPx * 3.1 / 256);
        const wallScreenAngle = Math.atan2(-dk.wallVec.y, dk.wallVec.x);
        this.dockSprite.setRotation(wallScreenAngle - Math.PI / 2);
      }
    }
    stepVectorAxis(axis, delta) {
      if (this.screen !== "playing") return;
      if (this.phase !== "planning" && this.phase !== "docking") return;
      sound.unlockAndStartBgm();
      const target = this.phase === "docking" ? this.thruster : this.heading;
      const next = {
        x: axis === "x" ? clamp(snapHalf(target.x + delta), -MAX_VEC_COMP, MAX_VEC_COMP) : target.x,
        y: axis === "y" ? clamp(snapHalf(target.y + delta), -MAX_VEC_COMP, MAX_VEC_COMP) : target.y
      };
      if (mag(next) < 0.25) return;
      if (this.phase === "docking") {
        this.thruster = next;
      } else {
        this.heading = next;
        this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
      }
      sound.play("tick");
      this.emitTelemetry();
    }
    setHeading(x, y) {
      this.heading = {
        x: clamp(x, -MAX_VEC_COMP, MAX_VEC_COMP),
        y: clamp(y, -MAX_VEC_COMP, MAX_VEC_COMP)
      };
      this.boatAngleRad = Math.atan2(-this.heading.y, this.heading.x);
      this.emitTelemetry();
    }
    setThruster(x, y) {
      this.thruster = {
        x: clamp(x, -MAX_VEC_COMP, MAX_VEC_COMP),
        y: clamp(y, -MAX_VEC_COMP, MAX_VEC_COMP)
      };
      this.emitTelemetry();
    }
    launchOrFire() {
      if (this.screen !== "playing") return;
      sound.unlockAndStartBgm();
      if (this.phase === "failed") {
        this.resetLevel();
        return;
      }
      if (this.phase === "planning") {
        this.phase = "sailing";
        this.sailElapsed = 0;
        this.wakeSpawnAcc = 0;
        this.wakes = [];
        sound.play("launch");
        this.emitTelemetry();
        return;
      }
      if (this.phase === "docking" && this.level.dock) {
        this.executeDockingThrust();
      }
    }
    executeDockingThrust() {
      const dk = this.level.dock;
      if (!dk) return;
      const dp = dot(this.thruster, dk.wallVec);
      const theta = angleBetweenDeg(this.thruster, dk.wallVec);
      const intoPier = dot(this.thruster, dk.pierNormal) > 0.2;
      const isPerfect = Math.abs(dp) <= 0.05 && intoPier;
      const isGood = Math.abs(theta - 90) <= 8.5 && intoPier;
      if (!intoPier) {
        sound.play("fail");
        this.callbacks?.onToast("Thruster points away from the pier! Aim INTO the dock.", 2200);
        return;
      }
      if (!isGood) {
        sound.play("fail");
        this.hullPct = Math.max(20, this.hullPct - 15);
        this.callbacks?.onToast(
          `Off-angle thrust! T \xB7 D = ${dp.toFixed(1)} (\u03B8 = ${theta.toFixed(1)}\xB0). Need 90\xB0!`,
          2400
        );
        this.emitTelemetry();
        return;
      }
      this.phase = "dock_anim";
      this.dockAnimT = 0;
      this.dockAnimStart = { ...this.boatPos };
      const n = normalize(dk.pierNormal);
      this.dockAnimTarget = add(this.boatPos, scale(n, 0.72));
      this.dockPendingPerfect = isPerfect;
      this.dockPendingScore = isPerfect ? 500 : 250;
      if (isPerfect) {
        sound.play("dock_perfect");
        this.callbacks?.onToast("PRECISION DOCK! T \xB7 D = 0 (+500)", 2600);
      } else {
        sound.play("dock_good");
        this.callbacks?.onToast("SAFE DOCK! (+250)", 2200);
      }
      this.emitTelemetry();
    }
    resetLevel() {
      if (this.screen !== "playing") return;
      sound.unlockAndStartBgm();
      this.loadLevel(this.levelIndex, false);
      this.callbacks?.onToast("Course Reset \u2014 Adjust H and Launch", 1600);
    }
    nextMission() {
      sound.unlockAndStartBgm();
      if (this.levelIndex + 1 < LEVELS.length) {
        this.screen = "playing";
        this.loadLevel(this.levelIndex + 1, true);
      } else {
        this.startGame();
      }
    }
    replayMission() {
      sound.unlockAndStartBgm();
      this.screen = "playing";
      this.loadLevel(this.levelIndex, true);
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.handleKeyboard(dt);
      this.handleGamepad(dt);
      this.stepSimulation(dt);
      this.renderFrame(dt);
    }
    stepSimulation(dt) {
      if (this.oceanTile) {
        this.oceanTile.tilePositionX -= this.level.current.x * dt * 18;
        this.oceanTile.tilePositionY += this.level.current.y * dt * 18;
      }
      for (const wp of this.whirlpools) {
        wp.sprite.rotation += (wp.clockwise ? 1 : -1) * dt * 1.85;
      }
      for (const d of this.debrisList) {
        if (mag(d.drift) > 1e-3) {
          d.x += d.drift.x * dt;
          d.y += d.drift.y * dt;
          if (Math.abs(d.x - d.baseX) > 1.2) d.drift.x *= -1;
          if (Math.abs(d.y - d.baseY) > 1) d.drift.y *= -1;
        }
        d.sprite.rotation += dt * 0.25;
      }
      for (const r of this.ribbons) {
        const v = r.isWind ? this.level.wind : this.level.current;
        r.x += v.x * dt * 0.85;
        r.y += v.y * dt * 0.85;
        r.life += dt;
        if (r.life >= r.maxLife || Math.abs(r.x) > WORLD_HALF_X + 1.5 || Math.abs(r.y) > WORLD_HALF_Y + 1.5) {
          r.x = import_phaser.default.Math.FloatBetween(-WORLD_HALF_X, WORLD_HALF_X);
          r.y = import_phaser.default.Math.FloatBetween(-WORLD_HALF_Y, WORLD_HALF_Y);
          r.life = 0;
        }
      }
      for (let i = this.wakes.length - 1; i >= 0; i--) {
        this.wakes[i].age += dt;
        if (this.wakes[i].age >= this.wakes[i].maxAge) {
          this.wakes.splice(i, 1);
        }
      }
      if (this.debrisHitCooldown > 0) this.debrisHitCooldown -= dt;
      if (this.whirlpoolSfxCooldown > 0) this.whirlpoolSfxCooldown -= dt;
      if (this.phase === "dock_anim") {
        this.dockAnimT = Math.min(1, this.dockAnimT + dt * 1.8);
        const ease = 1 - Math.pow(1 - this.dockAnimT, 3);
        this.boatPos = {
          x: import_phaser.default.Math.Linear(this.dockAnimStart.x, this.dockAnimTarget.x, ease),
          y: import_phaser.default.Math.Linear(this.dockAnimStart.y, this.dockAnimTarget.y, ease)
        };
        if (this.dockAnimT >= 1) {
          this.completeMission(this.dockPendingScore, this.dockPendingPerfect);
        }
        this.syncEntityTransforms();
        return;
      }
      if (this.phase === "sailing") {
        this.sailElapsed += dt;
        let vel = add(add(this.heading, this.level.current), this.level.wind);
        let inVortex = false;
        for (const wp of this.whirlpools) {
          const toCenter = sub({ x: wp.x, y: wp.y }, this.boatPos);
          const dist = mag(toCenter);
          if (dist < wp.radius && dist > 0.08) {
            inVortex = true;
            const falloff = 1 - dist / wp.radius;
            const dirIn = scale(toCenter, 1 / dist);
            const tangent = wp.clockwise ? { x: dirIn.y, y: -dirIn.x } : { x: -dirIn.y, y: dirIn.x };
            const swirl = scale(tangent, wp.strength * falloff);
            const pull = scale(dirIn, wp.strength * 0.35 * falloff);
            vel = add(vel, add(swirl, pull));
          }
        }
        if (inVortex && !this.inWhirlpool && this.whirlpoolSfxCooldown <= 0) {
          sound.play("whirlpool");
          this.whirlpoolSfxCooldown = 1.2;
          this.callbacks?.onToast("Vortex Current! Swirl deflecting hull!", 1400);
        }
        this.inWhirlpool = inVortex;
        let scrapingDebris = false;
        for (const d of this.debrisList) {
          const dist = mag(sub({ x: d.x, y: d.y }, this.boatPos));
          if (dist < d.radius + 0.35) {
            scrapingDebris = true;
          }
        }
        if (scrapingDebris) {
          vel = scale(vel, 0.42);
          this.hullPct = Math.max(15, this.hullPct - dt * 18);
          if (!this.inDebris && this.debrisHitCooldown <= 0) {
            sound.play("debris");
            this.debrisHitCooldown = 0.7;
            this.callbacks?.onToast("Debris Impact! Hull drag slowing vessel (-58%)", 1500);
          }
        }
        this.inDebris = scrapingDebris;
        this.boatVel = vel;
        this.boatPos = add(this.boatPos, scale(vel, dt));
        const speed = mag(vel);
        if (speed > 0.08) {
          this.boatAngleRad = Math.atan2(-vel.y, vel.x);
        }
        this.wakeSpawnAcc += dt;
        const wakeInterval = scrapingDebris ? 0.065 : 0.095;
        if (this.wakeSpawnAcc >= wakeInterval) {
          this.wakeSpawnAcc -= wakeInterval;
          const backDir = speed > 0.05 ? scale(normalize(vel), -0.58) : { x: -0.58, y: 0 };
          const stern = add(this.boatPos, backDir);
          this.wakes.push({
            x: stern.x,
            y: stern.y,
            angleRad: this.boatAngleRad,
            age: 0,
            maxAge: scrapingDebris ? 1.35 : 1.05,
            isDrag: scrapingDebris
          });
        }
        for (const b of this.buoys) {
          if (!b.hit) {
            const dist = mag(sub({ x: b.x, y: b.y }, this.boatPos));
            if (dist <= b.radius + 0.32) {
              b.hit = true;
              b.sprite.setTint(3462041);
              sound.play("buoy");
              this.score += 150;
              this.callbacks?.onToast("Target Buoy Tagged! (+150)", 1400);
              this.emitTelemetry();
            }
          }
        }
        const allBuoysHit = this.buoys.every((b) => b.hit);
        if (this.level.dock) {
          const dk = this.level.dock;
          const distToDock = mag(sub({ x: dk.zoneX, y: dk.zoneY }, this.boatPos));
          if (distToDock <= dk.zoneRadius) {
            if (!allBuoysHit) {
              this.failRun("Missed a required channel buoy before reaching the dock!");
              return;
            }
            this.phase = "docking";
            this.boatPos = { x: dk.zoneX, y: dk.zoneY };
            this.boatVel = { x: 0, y: 0 };
            this.inDebris = false;
            this.dragBadge.setVisible(false);
            sound.play("buoy", 1.15);
            this.callbacks?.onToast("Docking Bay Reached! Align T \xB7 D = 0", 2600);
            this.emitTelemetry();
            this.syncEntityTransforms();
            return;
          }
        } else if (allBuoysHit) {
          const cleanBonus = Math.round(this.hullPct * 2);
          sound.play("dock_good");
          this.completeMission(200 + cleanBonus, false);
          return;
        }
        if (Math.abs(this.boatPos.x) > WORLD_HALF_X + 0.6 || Math.abs(this.boatPos.y) > WORLD_HALF_Y + 0.6 || this.sailElapsed > 12) {
          this.failRun("Swept off course by the current! Adjust H and retry.");
          return;
        }
      }
      this.syncEntityTransforms();
    }
    failRun(reason) {
      this.phase = "failed";
      this.inDebris = false;
      this.dragBadge.setVisible(false);
      sound.play("fail");
      this.callbacks?.onToast(reason, 2600);
      this.emitTelemetry();
    }
    completeMission(bonus, isPrecisionDock) {
      this.score += bonus;
      const hasNext = this.levelIndex + 1 < LEVELS.length;
      this.screen = hasNext ? "levelclear" : "gameover";
      this.dragBadge.setVisible(false);
      this.emitTelemetry();
      const title = isPrecisionDock ? "Precision Dock! (T \xB7 D = 0)" : hasNext ? `Mission ${this.level.id} Complete` : "Fleet Navigation Mastered!";
      const desc = isPrecisionDock ? `Exact orthogonal thruster alignment achieved (90.0\xB0). Hull integrity ${Math.round(this.hullPct)}%.` : hasNext ? `Resultant trajectory R = ${fmtVec(this.getResultant())} nailed the objective with ${Math.round(this.hullPct)}% hull integrity.` : `You mastered 2D vector addition, current & wind compensation, vortex hazards, and dot-product docking across all ${LEVELS.length} missions!`;
      this.callbacks?.onMissionResult({
        kicker: hasNext ? `Mission ${this.level.id} Cleared` : "All Missions Complete",
        title,
        desc,
        missionScore: bonus,
        totalScore: this.score,
        hasNext
      });
    }
    handleKeyboard(_dt) {
      if (!this.keys || this.screen !== "playing") return;
      const step = this.keys.shift.isDown ? 0.25 : 0.5;
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.left) || import_phaser.default.Input.Keyboard.JustDown(this.keys.a)) {
        this.stepVectorAxis("x", -step);
      }
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.right) || import_phaser.default.Input.Keyboard.JustDown(this.keys.d)) {
        this.stepVectorAxis("x", step);
      }
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.up) || import_phaser.default.Input.Keyboard.JustDown(this.keys.w)) {
        this.stepVectorAxis("y", step);
      }
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.down) || import_phaser.default.Input.Keyboard.JustDown(this.keys.s)) {
        this.stepVectorAxis("y", -step);
      }
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.space) || import_phaser.default.Input.Keyboard.JustDown(this.keys.enter)) {
        this.launchOrFire();
      }
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.r)) {
        this.resetLevel();
      }
    }
    handleGamepad(dt) {
      if (this.screen !== "playing") return;
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        if (Math.abs(axX) > 0.45) {
          this.stepVectorAxis("x", axX > 0 ? 0.5 : -0.5);
          this.gamepadCooldown = 0.16;
        } else if (Math.abs(axY) > 0.45) {
          this.stepVectorAxis("y", axY < 0 ? 0.5 : -0.5);
          this.gamepadCooldown = 0.16;
        }
        if (pad.buttons[0]?.pressed) {
          this.launchOrFire();
          this.gamepadCooldown = 0.35;
        } else if (pad.buttons[1]?.pressed) {
          this.resetLevel();
          this.gamepadCooldown = 0.35;
        }
      }
    }
    renderFrame(_dt) {
      this.flowGfx.clear();
      for (const r of this.ribbons) {
        const v = r.isWind ? this.level.wind : this.level.current;
        const m = mag(v);
        if (m < 0.05) continue;
        const dir = normalize(v);
        const t = r.life / r.maxLife;
        const alpha = Math.sin(Math.PI * t) * (r.isWind ? 0.34 : 0.42);
        const p0 = this.worldToScreen({ x: r.x, y: r.y });
        const p1 = this.worldToScreen({
          x: r.x + dir.x * r.length,
          y: r.y + dir.y * r.length
        });
        this.flowGfx.lineStyle(r.isWind ? 1.5 : 2.6, r.isWind ? 10980346 : 2282478, alpha);
        this.flowGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        const headLen = 6;
        this.flowGfx.lineBetween(
          p1.x,
          p1.y,
          p1.x - Math.cos(ang - 0.55) * headLen,
          p1.y - Math.sin(ang - 0.55) * headLen
        );
        this.flowGfx.lineBetween(
          p1.x,
          p1.y,
          p1.x - Math.cos(ang + 0.55) * headLen,
          p1.y - Math.sin(ang + 0.55) * headLen
        );
      }
      const pulse = 0.5 + 0.5 * Math.sin(this.time.now * 45e-4);
      for (const b of this.buoys) {
        const p = this.worldToScreen({ x: b.x, y: b.y });
        const rPx = b.radius * this.pxPerUnit;
        this.flowGfx.lineStyle(2, b.hit ? 3462041 : 16498468, b.hit ? 0.5 : 0.45 + pulse * 0.35);
        this.flowGfx.strokeCircle(p.x, p.y, rPx * (0.95 + pulse * 0.12));
      }
      for (const d of this.debrisList) {
        const p = this.worldToScreen({ x: d.x, y: d.y });
        const rPx = d.radius * this.pxPerUnit;
        this.flowGfx.lineStyle(1.5, 16478597, 0.34);
        this.flowGfx.strokeCircle(p.x, p.y, rPx);
      }
      if (this.level.dock) {
        const dk = this.level.dock;
        const p = this.worldToScreen({ x: dk.zoneX, y: dk.zoneY });
        const rPx = dk.zoneRadius * this.pxPerUnit;
        const inDock = this.phase === "docking" || this.phase === "dock_anim";
        this.flowGfx.fillStyle(2282478, inDock ? 0.14 : 0.08);
        this.flowGfx.fillCircle(p.x, p.y, rPx);
        this.flowGfx.lineStyle(2.2, 2282478, 0.55 + pulse * 0.3);
        this.flowGfx.strokeCircle(p.x, p.y, rPx);
      }
      this.wakeGfx.clear();
      for (const w of this.wakes) {
        const t = w.age / w.maxAge;
        const alpha = (1 - t) * (w.isDrag ? 0.88 : 0.62);
        const p = this.worldToScreen({ x: w.x, y: w.y });
        const spread = (w.isDrag ? 10 : 8) + t * (w.isDrag ? 18 : 26);
        const color = w.isDrag ? 16498468 : 12248829;
        this.wakeGfx.lineStyle(w.isDrag ? 2.6 : 1.8, color, alpha);
        const perp = w.angleRad + Math.PI / 2;
        const back = w.angleRad + Math.PI;
        const leftX = p.x + Math.cos(perp) * spread + Math.cos(back) * (spread * 0.45);
        const leftY = p.y + Math.sin(perp) * spread + Math.sin(back) * (spread * 0.45);
        const rightX = p.x - Math.cos(perp) * spread + Math.cos(back) * (spread * 0.45);
        const rightY = p.y - Math.sin(perp) * spread + Math.sin(back) * (spread * 0.45);
        this.wakeGfx.lineBetween(leftX, leftY, p.x, p.y);
        this.wakeGfx.lineBetween(p.x, p.y, rightX, rightY);
      }
      if (this.inDebris && this.phase === "sailing") {
        const bp = this.worldToScreen(this.boatPos);
        this.dragBadge.setPosition(bp.x, bp.y - 34).setVisible(true);
      } else {
        this.dragBadge.setVisible(false);
      }
      this.renderVectors();
    }
    renderVectors() {
      this.vectorGfx.clear();
      this.vecLabelH.setVisible(false);
      this.vecLabelC.setVisible(false);
      this.vecLabelW.setVisible(false);
      this.vecLabelR.setVisible(false);
      this.vecLabelD.setVisible(false);
      if (this.phase === "docking" && this.level.dock) {
        this.renderDockingVectors();
        return;
      }
      if (this.phase !== "planning" && this.phase !== "sailing" && this.phase !== "failed") {
        return;
      }
      const start = this.boatPos;
      const hTip = add(start, this.heading);
      const cTip = add(hTip, this.level.current);
      const wTip = add(cTip, this.level.wind);
      const resultant = sub(wTip, start);
      const isPlanning = this.phase === "planning" || this.phase === "failed";
      const dim = isPlanning ? 1 : 0.45;
      if (isPlanning && mag(resultant) > 0.1) {
        const dir = normalize(resultant);
        this.drawDashedLine(start, add(start, scale(dir, 16)), 3462041, 0.36);
      }
      this.drawArrow(start, hTip, 16498468, 3.6, dim);
      if (isPlanning) {
        this.placePill(this.vecLabelH, start, hTip, `H ${fmtVec(this.heading)}`, -16);
      }
      if (mag(this.level.current) > 0.05) {
        this.drawArrow(hTip, cTip, 2282478, 3, dim);
        if (isPlanning) {
          this.placePill(this.vecLabelC, hTip, cTip, `C ${fmtVec(this.level.current)}`, 16);
        }
      }
      if (mag(this.level.wind) > 0.05) {
        this.drawArrow(cTip, wTip, 10980346, 3, dim);
        if (isPlanning) {
          this.placePill(this.vecLabelW, cTip, wTip, `W ${fmtVec(this.level.wind)}`, -16);
        }
      }
      if (mag(resultant) > 0.05) {
        this.drawArrow(start, wTip, 3462041, 4.2, isPlanning ? 0.96 : 0.72);
        if (isPlanning) {
          this.placePill(this.vecLabelR, start, wTip, `R ${fmtVec(resultant)}`, 18);
        }
      }
      if (isPlanning) {
        const handleScreen = this.worldToScreen(hTip);
        this.vectorGfx.fillStyle(16498468, 0.28);
        this.vectorGfx.fillCircle(handleScreen.x, handleScreen.y, this.isDragging ? 20 : 16);
        this.vectorGfx.lineStyle(2.5, 16708551, 0.95);
        this.vectorGfx.strokeCircle(handleScreen.x, handleScreen.y, 10);
      }
    }
    renderDockingVectors() {
      const dk = this.level.dock;
      if (!dk) return;
      const boat = this.boatPos;
      const dp = dot(this.thruster, dk.wallVec);
      const intoPier = dot(this.thruster, dk.pierNormal) > 0.2;
      const isPerfect = Math.abs(dp) <= 0.05 && intoPier;
      const n = normalize(dk.pierNormal);
      const wallMid = add(boat, scale(n, 1));
      const wallHalf = scale(dk.wallVec, 0.5);
      const dStart = sub(wallMid, wallHalf);
      const dEnd = add(wallMid, wallHalf);
      this.drawArrow(dStart, dEnd, 2282478, 4, 0.95);
      this.placePill(this.vecLabelD, dStart, dEnd, `D ${fmtVec(dk.wallVec)}`, -20);
      this.drawDashedLine(boat, add(boat, scale(n, 3.2)), 3462041, isPerfect ? 0.65 : 0.28);
      const tTip = add(boat, this.thruster);
      const tColor = isPerfect ? 3462041 : 16498468;
      this.drawArrow(boat, tTip, tColor, 4.4, 1);
      this.placePill(this.vecLabelH, boat, tTip, `T ${fmtVec(this.thruster)}`, 18);
      if (isPerfect) {
        const uT = normalize(this.thruster);
        const uD = normalize(dk.wallVec);
        const s = 0.46;
        const c0 = this.worldToScreen(sub(wallMid, scale(uT, s)));
        const c1 = this.worldToScreen(add(sub(wallMid, scale(uT, s)), scale(uD, s)));
        const c2 = this.worldToScreen(add(wallMid, scale(uD, s)));
        this.vectorGfx.lineStyle(2.8, 3462041, 1);
        this.vectorGfx.lineBetween(c0.x, c0.y, c1.x, c1.y);
        this.vectorGfx.lineBetween(c1.x, c1.y, c2.x, c2.y);
      }
      const handleScreen = this.worldToScreen(tTip);
      this.vectorGfx.fillStyle(tColor, 0.3);
      this.vectorGfx.fillCircle(handleScreen.x, handleScreen.y, this.isDragging ? 20 : 16);
      this.vectorGfx.lineStyle(2.5, 16777215, 0.95);
      this.vectorGfx.strokeCircle(handleScreen.x, handleScreen.y, 10);
    }
    drawArrow(from, to, color, width, alpha) {
      const p0 = this.worldToScreen(from);
      const p1 = this.worldToScreen(to);
      const len = import_phaser.default.Math.Distance.Between(p0.x, p0.y, p1.x, p1.y);
      if (len < 3) return;
      const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const headLen = Math.min(15, Math.max(9, len * 0.25));
      const shaftEndX = p1.x - Math.cos(ang) * (headLen * 0.7);
      const shaftEndY = p1.y - Math.sin(ang) * (headLen * 0.7);
      this.vectorGfx.lineStyle(width, color, alpha);
      this.vectorGfx.lineBetween(p0.x, p0.y, shaftEndX, shaftEndY);
      const wing1X = p1.x - Math.cos(ang - 0.45) * headLen;
      const wing1Y = p1.y - Math.sin(ang - 0.45) * headLen;
      const wing2X = p1.x - Math.cos(ang + 0.45) * headLen;
      const wing2Y = p1.y - Math.sin(ang + 0.45) * headLen;
      this.vectorGfx.fillStyle(color, alpha);
      this.vectorGfx.fillTriangle(p1.x, p1.y, wing1X, wing1Y, wing2X, wing2Y);
    }
    drawDashedLine(from, to, color, alpha) {
      const p0 = this.worldToScreen(from);
      const p1 = this.worldToScreen(to);
      const total = import_phaser.default.Math.Distance.Between(p0.x, p0.y, p1.x, p1.y);
      if (total < 4) return;
      const dx = (p1.x - p0.x) / total;
      const dy = (p1.y - p0.y) / total;
      const dash = 10;
      const gap = 8;
      this.vectorGfx.lineStyle(2, color, alpha);
      for (let d = 0; d < total; d += dash + gap) {
        const end = Math.min(total, d + dash);
        this.vectorGfx.lineBetween(
          p0.x + dx * d,
          p0.y + dy * d,
          p0.x + dx * end,
          p0.y + dy * end
        );
      }
    }
    placePill(textObj, from, to, label, normalOffsetPx) {
      const p0 = this.worldToScreen(from);
      const p1 = this.worldToScreen(to);
      const mx = (p0.x + p1.x) * 0.5;
      const my = (p0.y + p1.y) * 0.5;
      const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
      textObj.setText(label).setPosition(mx + Math.cos(ang) * normalOffsetPx, my + Math.sin(ang) * normalOffsetPx).setVisible(true);
    }
    getResultant() {
      return add(add(this.heading, this.level.current), this.level.wind);
    }
    getDotProduct() {
      if (!this.level.dock) return 0;
      return dot(this.thruster, this.level.dock.wallVec);
    }
    getSnapshot() {
      const dk = this.level.dock ?? null;
      const dp = dk ? dot(this.thruster, dk.wallVec) : 0;
      const theta = dk ? angleBetweenDeg(this.thruster, dk.wallVec) : 0;
      const intoPier = dk ? dot(this.thruster, dk.pierNormal) > 0.2 : false;
      return {
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        levelTitle: this.level.title,
        objective: this.level.objective,
        phase: this.phase,
        score: this.score,
        hullPct: this.hullPct,
        heading: { ...this.heading },
        current: { ...this.level.current },
        wind: { ...this.level.wind },
        resultant: this.getResultant(),
        dockWall: dk ? { ...dk.wallVec } : null,
        thruster: dk ? { ...this.thruster } : null,
        dotProduct: dp,
        dockAngleDeg: theta,
        isExactPerpendicular: Boolean(dk && Math.abs(dp) <= 0.05 && intoPier),
        isDragging: this.isDragging
      };
    }
    getDebugPlayer() {
      return {
        x: Number(this.boatPos.x.toFixed(2)),
        y: Number(this.boatPos.y.toFixed(2)),
        vx: Number(this.boatVel.x.toFixed(2)),
        vy: Number(this.boatVel.y.toFixed(2)),
        hullPct: Math.round(this.hullPct)
      };
    }
    emitTelemetry() {
      this.callbacks?.onTelemetry(this.getSnapshot());
    }
  };

  // src/hud.ts
  var HudController = class {
    constructor(cb) {
      this.cb = cb;
      this.uiLayer = this.el("ui-layer");
      this.titleOverlay = this.el("title-overlay");
      this.resultOverlay = this.el("result-overlay");
      this.statusToast = this.el("status-toast");
      this.btnStart = this.el("btn-start");
      this.btnLaunch = this.el("btn-launch");
      this.btnReset = this.el("btn-reset");
      this.btnMute = this.el("btn-mute");
      this.btnNext = this.el("btn-next");
      this.btnReplay = this.el("btn-replay");
      this.levelBadge = this.el("hud-level-badge");
      this.levelTitle = this.el("hud-level-title");
      this.levelObjective = this.el("hud-level-objective");
      this.hudScore = this.el("hud-score");
      this.hudHull = this.el("hud-hull");
      this.telemetryNav = this.el("telemetry-nav");
      this.telemetryDock = this.el("telemetry-dock");
      this.rowWind = this.el("row-wind");
      this.valH = this.el("val-h");
      this.metaH = this.el("meta-h");
      this.valC = this.el("val-c");
      this.metaC = this.el("meta-c");
      this.valW = this.el("val-w");
      this.metaW = this.el("meta-w");
      this.valR = this.el("val-r");
      this.metaR = this.el("meta-r");
      this.valD = this.el("val-d");
      this.valT = this.el("val-t");
      this.dotBanner = this.el("dot-banner");
      this.valDot = this.el("val-dot");
      this.valAngle = this.el("val-angle");
      this.labelAxX = this.el("label-ax-x");
      this.labelAxY = this.el("label-ax-y");
      this.numX = this.el("num-x");
      this.numY = this.el("num-y");
      this.resultKicker = this.el("result-kicker");
      this.resultTitle = this.el("result-title");
      this.resultDesc = this.el("result-desc");
      this.resultMissionScore = this.el("result-mission-score");
      this.resultTotalScore = this.el("result-total-score");
      this.bindEvents();
    }
    cb;
    uiLayer;
    titleOverlay;
    resultOverlay;
    statusToast;
    btnStart;
    btnLaunch;
    btnReset;
    btnMute;
    btnNext;
    btnReplay;
    levelBadge;
    levelTitle;
    levelObjective;
    hudScore;
    hudHull;
    telemetryNav;
    telemetryDock;
    rowWind;
    valH;
    metaH;
    valC;
    metaC;
    valW;
    metaW;
    valR;
    metaR;
    valD;
    valT;
    dotBanner;
    valDot;
    valAngle;
    labelAxX;
    labelAxY;
    numX;
    numY;
    resultKicker;
    resultTitle;
    resultDesc;
    resultMissionScore;
    resultTotalScore;
    toastTimer = null;
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing HUD element #${id}`);
      return node;
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStart());
      this.btnLaunch.addEventListener("click", () => this.cb.onLaunch());
      this.btnReset.addEventListener("click", () => this.cb.onReset());
      this.btnNext.addEventListener("click", () => this.cb.onNextMission());
      this.btnReplay.addEventListener("click", () => this.cb.onReplayMission());
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.el("btn-x-dec").addEventListener("click", () => this.cb.onStepAxis("x", -0.5));
      this.el("btn-x-inc").addEventListener("click", () => this.cb.onStepAxis("x", 0.5));
      this.el("btn-y-dec").addEventListener("click", () => this.cb.onStepAxis("y", -0.5));
      this.el("btn-y-inc").addEventListener("click", () => this.cb.onStepAxis("y", 0.5));
    }
    setReady() {
      this.btnStart.disabled = false;
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiLayer.classList.add("hidden");
      this.resultOverlay.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.resultOverlay.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
    }
    showMissionResult(opts) {
      this.resultKicker.textContent = opts.kicker;
      this.resultTitle.textContent = opts.title;
      this.resultDesc.textContent = opts.desc;
      this.resultMissionScore.textContent = `+${opts.missionScore}`;
      this.resultTotalScore.textContent = `${opts.totalScore}`;
      this.btnNext.textContent = opts.hasNext ? "Next Mission" : "Play Again";
      this.resultOverlay.classList.remove("hidden");
    }
    showToast(message, durationMs = 2400) {
      this.statusToast.textContent = message;
      this.statusToast.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.statusToast.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    updateTelemetry(snap) {
      this.levelBadge.textContent = `LVL ${snap.levelIndex + 1} / ${snap.levelCount}`;
      this.levelTitle.textContent = snap.levelTitle;
      this.hudScore.textContent = `${snap.score}`;
      this.hudHull.textContent = `${Math.round(snap.hullPct)}%`;
      this.hudHull.style.color = snap.hullPct > 65 ? "var(--emerald)" : snap.hullPct > 35 ? "var(--gold)" : "var(--coral)";
      const isDock = snap.phase === "docking" || snap.phase === "dock_anim";
      this.telemetryNav.classList.toggle("hidden", isDock);
      this.telemetryDock.classList.toggle("hidden", !isDock);
      if (isDock && snap.dockWall && snap.thruster) {
        this.levelObjective.textContent = "Docking Phase: Drag gold Thruster T so T \xB7 D = 0 (strictly 90\xB0 into pier)";
        this.valD.textContent = fmtVec(snap.dockWall);
        this.valT.textContent = fmtVec(snap.thruster);
        this.valDot.textContent = `T \xB7 D = ${fmtNum(snap.dotProduct)}`;
        this.valAngle.textContent = `\u03B8 = ${snap.dockAngleDeg.toFixed(1)}\xB0`;
        this.dotBanner.classList.toggle("perfect", snap.isExactPerpendicular);
        this.labelAxX.textContent = "tx";
        this.labelAxY.textContent = "ty";
        this.numX.textContent = fmtNum(snap.thruster.x);
        this.numY.textContent = fmtNum(snap.thruster.y);
        this.btnLaunch.textContent = snap.phase === "dock_anim" ? "Docking..." : "Fire Thrusters";
        this.btnLaunch.classList.add("dock-mode");
        this.btnLaunch.disabled = snap.phase === "dock_anim";
      } else {
        this.levelObjective.textContent = snap.objective;
        this.valH.textContent = fmtVec(snap.heading);
        this.metaH.textContent = `|H|=${fmtNum(mag(snap.heading))}  ${Math.round(angleDeg(snap.heading))}\xB0`;
        this.valC.textContent = fmtVec(snap.current);
        this.metaC.textContent = `|C|=${fmtNum(mag(snap.current))}  ${Math.round(angleDeg(snap.current))}\xB0`;
        const hasWind = mag(snap.wind) > 0.01;
        this.rowWind.classList.toggle("hidden", !hasWind);
        if (hasWind) {
          this.valW.textContent = fmtVec(snap.wind);
          this.metaW.textContent = `|W|=${fmtNum(mag(snap.wind))}  ${Math.round(angleDeg(snap.wind))}\xB0`;
        }
        this.valR.textContent = fmtVec(snap.resultant);
        this.metaR.textContent = `|R|=${fmtNum(mag(snap.resultant))}  ${Math.round(angleDeg(snap.resultant))}\xB0`;
        this.labelAxX.textContent = "hx";
        this.labelAxY.textContent = "hy";
        this.numX.textContent = fmtNum(snap.heading.x);
        this.numY.textContent = fmtNum(snap.heading.y);
        this.btnLaunch.classList.remove("dock-mode");
        if (snap.phase === "sailing") {
          this.btnLaunch.textContent = "Sailing...";
          this.btnLaunch.disabled = true;
        } else if (snap.phase === "failed") {
          this.btnLaunch.textContent = "Retry";
          this.btnLaunch.disabled = false;
        } else {
          this.btnLaunch.textContent = "Launch";
          this.btnLaunch.disabled = false;
        }
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    void sound.init();
    const gameScene = new GameScene();
    const hud = new HudController({
      onStart: () => {
        hud.showGameplay();
        gameScene.startGame();
      },
      onLaunch: () => {
        gameScene.launchOrFire();
      },
      onReset: () => {
        gameScene.resetLevel();
      },
      onStepAxis: (axis, delta) => {
        gameScene.stepVectorAxis(axis, delta);
      },
      onToggleMute: () => sound.toggleMute(),
      onNextMission: () => {
        hud.showGameplay();
        gameScene.nextMission();
      },
      onReplayMission: () => {
        hud.showGameplay();
        gameScene.replayMission();
      }
    });
    hud.setMuteLabel(sound.isMuted());
    gameScene.setCallbacks({
      onTelemetry: (snap) => hud.updateTelemetry(snap),
      onToast: (msg, ms) => hud.showToast(msg, ms),
      onMissionResult: (opts) => hud.showMissionResult(opts),
      onReady: () => {
        hud.setReady();
        hud.showTitle();
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#071726",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [gameScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        const snap = gameScene.getSnapshot();
        return {
          screen: gameScene.screen,
          phase: gameScene.phase,
          levelIndex: gameScene.levelIndex,
          score: gameScene.score,
          lives: gameScene.lives,
          player: gameScene.getDebugPlayer(),
          heading: snap.heading,
          resultant: snap.resultant,
          thruster: snap.thruster,
          dotProduct: snap.dotProduct
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          gameScene.stepSimulation(step);
        }
      },
      pause() {
        phaserGame.scene.pause("GameScene");
      },
      resume() {
        phaserGame.scene.resume("GameScene");
      },
      setHeading(x, y) {
        gameScene.setHeading(x, y);
      },
      setThruster(x, y) {
        gameScene.setThruster(x, y);
      },
      launch() {
        gameScene.launchOrFire();
      },
      resetLevel() {
        gameScene.resetLevel();
      },
      loadLevel(index) {
        hud.showGameplay();
        gameScene.screen = "playing";
        gameScene.loadLevel(index, false);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZwVVB5aS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL21hdGgudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvaHVkLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuL2F1ZGlvJztcblxuLyoqXG4gKiBQaGFzZXIgNCBUaWxlU3ByaXRlIGhhcmR3YXJlLXJlcGVhdCBwYXRjaCB0byBwcmV2ZW50IDEtMnB4IG1pcG1hcCBVViBzZWFtc1xuICogd2hlbiBMSU5FQVJfTUlQTUFQX0xJTkVBUiBmaWx0ZXJpbmcgaXMgYWN0aXZlIG9uIHBvd2VyLW9mLXR3byB0ZXh0dXJlcy5cbiAqL1xuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgY3VyYXRlZCBvZmZsaW5lIGZvbnRzIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICB2b2lkIHNvdW5kLmluaXQoKTtcblxuICBjb25zdCBnYW1lU2NlbmUgPSBuZXcgR2FtZVNjZW5lKCk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHtcbiAgICAgIGh1ZC5zaG93R2FtZXBsYXkoKTtcbiAgICAgIGdhbWVTY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIG9uTGF1bmNoOiAoKSA9PiB7XG4gICAgICBnYW1lU2NlbmUubGF1bmNoT3JGaXJlKCk7XG4gICAgfSxcbiAgICBvblJlc2V0OiAoKSA9PiB7XG4gICAgICBnYW1lU2NlbmUucmVzZXRMZXZlbCgpO1xuICAgIH0sXG4gICAgb25TdGVwQXhpczogKGF4aXMsIGRlbHRhKSA9PiB7XG4gICAgICBnYW1lU2NlbmUuc3RlcFZlY3RvckF4aXMoYXhpcywgZGVsdGEpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBzb3VuZC50b2dnbGVNdXRlKCksXG4gICAgb25OZXh0TWlzc2lvbjogKCkgPT4ge1xuICAgICAgaHVkLnNob3dHYW1lcGxheSgpO1xuICAgICAgZ2FtZVNjZW5lLm5leHRNaXNzaW9uKCk7XG4gICAgfSxcbiAgICBvblJlcGxheU1pc3Npb246ICgpID0+IHtcbiAgICAgIGh1ZC5zaG93R2FtZXBsYXkoKTtcbiAgICAgIGdhbWVTY2VuZS5yZXBsYXlNaXNzaW9uKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgaHVkLnNldE11dGVMYWJlbChzb3VuZC5pc011dGVkKCkpO1xuXG4gIGdhbWVTY2VuZS5zZXRDYWxsYmFja3Moe1xuICAgIG9uVGVsZW1ldHJ5OiAoc25hcCkgPT4gaHVkLnVwZGF0ZVRlbGVtZXRyeShzbmFwKSxcbiAgICBvblRvYXN0OiAobXNnLCBtcykgPT4gaHVkLnNob3dUb2FzdChtc2csIG1zKSxcbiAgICBvbk1pc3Npb25SZXN1bHQ6IChvcHRzKSA9PiBodWQuc2hvd01pc3Npb25SZXN1bHQob3B0cyksXG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgaHVkLnNldFJlYWR5KCk7XG4gICAgICBodWQuc2hvd1RpdGxlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTcyNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtnYW1lU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IGdhbWVTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBnYW1lU2NlbmUuc2NyZWVuLFxuICAgICAgICBwaGFzZTogZ2FtZVNjZW5lLnBoYXNlLFxuICAgICAgICBsZXZlbEluZGV4OiBnYW1lU2NlbmUubGV2ZWxJbmRleCxcbiAgICAgICAgc2NvcmU6IGdhbWVTY2VuZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IGdhbWVTY2VuZS5saXZlcyxcbiAgICAgICAgcGxheWVyOiBnYW1lU2NlbmUuZ2V0RGVidWdQbGF5ZXIoKSxcbiAgICAgICAgaGVhZGluZzogc25hcC5oZWFkaW5nLFxuICAgICAgICByZXN1bHRhbnQ6IHNuYXAucmVzdWx0YW50LFxuICAgICAgICB0aHJ1c3Rlcjogc25hcC50aHJ1c3RlcixcbiAgICAgICAgZG90UHJvZHVjdDogc25hcC5kb3RQcm9kdWN0LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIHN0ZXApKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBnYW1lU2NlbmUuc3RlcFNpbXVsYXRpb24oc3RlcCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ0dhbWVTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUoJ0dhbWVTY2VuZScpO1xuICAgIH0sXG4gICAgc2V0SGVhZGluZyh4OiBudW1iZXIsIHk6IG51bWJlcikge1xuICAgICAgZ2FtZVNjZW5lLnNldEhlYWRpbmcoeCwgeSk7XG4gICAgfSxcbiAgICBzZXRUaHJ1c3Rlcih4OiBudW1iZXIsIHk6IG51bWJlcikge1xuICAgICAgZ2FtZVNjZW5lLnNldFRocnVzdGVyKHgsIHkpO1xuICAgIH0sXG4gICAgbGF1bmNoKCkge1xuICAgICAgZ2FtZVNjZW5lLmxhdW5jaE9yRmlyZSgpO1xuICAgIH0sXG4gICAgcmVzZXRMZXZlbCgpIHtcbiAgICAgIGdhbWVTY2VuZS5yZXNldExldmVsKCk7XG4gICAgfSxcbiAgICBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcikge1xuICAgICAgaHVkLnNob3dHYW1lcGxheSgpO1xuICAgICAgZ2FtZVNjZW5lLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIGdhbWVTY2VuZS5sb2FkTGV2ZWwoaW5kZXgsIGZhbHNlKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgR2FtZVNjcmVlbixcbiAgTGV2ZWxDb25maWcsXG4gIFBsYXlQaGFzZSxcbiAgVGVsZW1ldHJ5U25hcHNob3QsXG4gIFZlYzIsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIGFkZCxcbiAgYW5nbGVCZXR3ZWVuRGVnLFxuICBjbGFtcCxcbiAgZG90LFxuICBmbXRWZWMsXG4gIG1hZyxcbiAgbm9ybWFsaXplLFxuICBzY2FsZSxcbiAgc25hcEhhbGYsXG4gIHN1Yixcbn0gZnJvbSAnLi4vbWF0aCc7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4uL2F1ZGlvJztcblxuaW50ZXJmYWNlIEN1cnJlbnRSaWJib24ge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGxlbmd0aDogbnVtYmVyO1xuICBpc1dpbmQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBXYWtlUmlwcGxlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFuZ2xlUmFkOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbiAgaXNEcmFnOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQnVveVJ1bnRpbWUge1xuICBpZDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGhpdDogYm9vbGVhbjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBEZWJyaXNSdW50aW1lIHtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBkcmlmdDogVmVjMjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBXaGlybHBvb2xSdW50aW1lIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBzdHJlbmd0aDogbnVtYmVyO1xuICBjbG9ja3dpc2U6IGJvb2xlYW47XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25UZWxlbWV0cnk6IChzbmFwOiBUZWxlbWV0cnlTbmFwc2hvdCkgPT4gdm9pZDtcbiAgb25Ub2FzdDogKG1zZzogc3RyaW5nLCBtcz86IG51bWJlcikgPT4gdm9pZDtcbiAgb25NaXNzaW9uUmVzdWx0OiAob3B0czoge1xuICAgIGtpY2tlcjogc3RyaW5nO1xuICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgZGVzYzogc3RyaW5nO1xuICAgIG1pc3Npb25TY29yZTogbnVtYmVyO1xuICAgIHRvdGFsU2NvcmU6IG51bWJlcjtcbiAgICBoYXNOZXh0OiBib29sZWFuO1xuICB9KSA9PiB2b2lkO1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBXT1JMRF9IQUxGX1ggPSAxMDtcbmNvbnN0IFdPUkxEX0hBTEZfWSA9IDY7XG5jb25zdCBNQVhfVkVDX0NPTVAgPSA3LjU7XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNhbGxiYWNrcz86IFNjZW5lQ2FsbGJhY2tzO1xuXG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgcGhhc2U6IFBsYXlQaGFzZSA9ICdwbGFubmluZyc7XG4gIHB1YmxpYyBsZXZlbEluZGV4ID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGxpdmVzID0gMztcblxuICBwcml2YXRlIGxldmVsOiBMZXZlbENvbmZpZyA9IExFVkVMU1swXTtcblxuICAvLyBXb3JsZC10by1zY3JlZW4gdHJhbnNmb3JtXG4gIHByaXZhdGUgb3JpZ2luWCA9IDY0MDtcbiAgcHJpdmF0ZSBvcmlnaW5ZID0gMzYwO1xuICBwcml2YXRlIHB4UGVyVW5pdCA9IDUyO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBib2F0UG9zOiBWZWMyID0geyB4OiAtNiwgeTogLTMgfTtcbiAgcHJpdmF0ZSBib2F0VmVsOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgYm9hdEFuZ2xlUmFkID0gMDsgLy8gc2NyZWVuIGFuZ2xlIChyYWRpYW5zLCAwID0gcmlnaHQpXG4gIHByaXZhdGUgaGVhZGluZzogVmVjMiA9IHsgeDogNCwgeTogMiB9O1xuICBwcml2YXRlIHRocnVzdGVyOiBWZWMyID0geyB4OiA0LCB5OiAwIH07XG4gIHByaXZhdGUgaHVsbFBjdCA9IDEwMDtcbiAgcHJpdmF0ZSBpbkRlYnJpcyA9IGZhbHNlO1xuICBwcml2YXRlIGluV2hpcmxwb29sID0gZmFsc2U7XG4gIHByaXZhdGUgZGVicmlzSGl0Q29vbGRvd24gPSAwO1xuICBwcml2YXRlIHdoaXJscG9vbFNmeENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzYWlsRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgd2FrZVNwYXduQWNjID0gMDtcbiAgcHJpdmF0ZSBkb2NrQW5pbVQgPSAwO1xuICBwcml2YXRlIGRvY2tBbmltU3RhcnQ6IFZlYzIgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBkb2NrQW5pbVRhcmdldDogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGRvY2tQZW5kaW5nUGVyZmVjdCA9IGZhbHNlO1xuICBwcml2YXRlIGRvY2tQZW5kaW5nU2NvcmUgPSAwO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTbmFwS2V5ID0gJyc7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBvY2VhblRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2FrZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZWN0b3JHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYm9hdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkb2NrU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGdyaWRMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSB2ZWNMYWJlbEghOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2ZWNMYWJlbEMhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2ZWNMYWJlbFchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2ZWNMYWJlbFIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2ZWNMYWJlbEQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkcmFnQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGJ1b3lzOiBCdW95UnVudGltZVtdID0gW107XG4gIHByaXZhdGUgZGVicmlzTGlzdDogRGVicmlzUnVudGltZVtdID0gW107XG4gIHByaXZhdGUgd2hpcmxwb29sczogV2hpcmxwb29sUnVudGltZVtdID0gW107XG4gIHByaXZhdGUgcmliYm9uczogQ3VycmVudFJpYmJvbltdID0gW107XG4gIHByaXZhdGUgd2FrZXM6IFdha2VSaXBwbGVbXSA9IFtdO1xuXG4gIHByaXZhdGUga2V5cz86IHtcbiAgICB1cDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkb3duOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGxlZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcmlnaHQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlbnRlcjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNoaWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHNldENhbGxiYWNrcyhjYjogU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNiO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29jZWFuX3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL29jZWFuX3RpbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYWlsYm9hdCcsICdhc3NldHMvc3ByaXRlcy9zYWlsYm9hdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1b3knLCAnYXNzZXRzL3Nwcml0ZXMvYnVveS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlYnJpcycsICdhc3NldHMvc3ByaXRlcy9kZWJyaXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3aGlybHBvb2wnLCAnYXNzZXRzL3Nwcml0ZXMvd2hpcmxwb29sLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9jaycsICdhc3NldHMvc3ByaXRlcy9kb2NrLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgb24gcmVzdGFydFxuICAgIHRoaXMuYnVveXMgPSBbXTtcbiAgICB0aGlzLmRlYnJpc0xpc3QgPSBbXTtcbiAgICB0aGlzLndoaXJscG9vbHMgPSBbXTtcbiAgICB0aGlzLnJpYmJvbnMgPSBbXTtcbiAgICB0aGlzLndha2VzID0gW107XG4gICAgdGhpcy5ncmlkTGFiZWxzID0gW107XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBPY2VhbiBUaWxlU3ByaXRlXG4gICAgdGhpcy5vY2VhblRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKHcgKiAwLjUsIGggKiAwLjUsIHcsIGgsICdvY2Vhbl90aWxlJyk7XG4gICAgdGhpcy5vY2VhblRpbGUuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5vY2VhblRpbGUuc2V0QWxwaGEoMC45NSk7XG5cbiAgICAvLyAyLiBMYXllcmVkIGdyYXBoaWNzXG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmZsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuICAgIHRoaXMud2FrZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy52ZWN0b3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIC8vIDMuIFNhaWxib2F0IHNwcml0ZSAoYWJvdmUgdmVjdG9yIHRhaWxzIHNvIGh1bGwgc3RheXMgY3Jpc3AgYW5kIHVub2JzdHJ1Y3RlZClcbiAgICB0aGlzLmJvYXRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2FpbGJvYXQnKS5zZXREZXB0aCgxMyk7XG5cbiAgICAvLyA0LiBGbG9hdGluZyB2ZWN0b3IgdGV4dCBwaWxsc1xuICAgIGNvbnN0IHBpbGxTdHlsZSA9IChjb2xvcjogc3RyaW5nKTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0+ICh7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3IsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYxNTI0Y2MnLFxuICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnZlY0xhYmVsSCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHBpbGxTdHlsZSgnI2ZiYmYyNCcpKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy52ZWNMYWJlbEMgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCBwaWxsU3R5bGUoJyMyMmQzZWUnKSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMudmVjTGFiZWxXID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgcGlsbFN0eWxlKCcjYTc4YmZhJykpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLnZlY0xhYmVsUiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHBpbGxTdHlsZSgnIzM0ZDM5OScpKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy52ZWNMYWJlbEQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCBwaWxsU3R5bGUoJyMyMmQzZWUnKSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuZHJhZ0JhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdIVUxMIERSQUcnLCBwaWxsU3R5bGUoJyNmYjcxODUnKSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE2KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gNS4gSW5wdXQgYmluZGluZ3NcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICAvLyA2LiBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0Vmlld3BvcnQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0Vmlld3BvcnQoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25SZWFkeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxhbm5pbmcnICYmIHRoaXMucGhhc2UgIT09ICdkb2NraW5nJykgcmV0dXJuO1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgICAgY29uc3QgdGlwV29ybGQgPVxuICAgICAgICB0aGlzLnBoYXNlID09PSAnZG9ja2luZydcbiAgICAgICAgICA/IGFkZCh0aGlzLmJvYXRQb3MsIHRoaXMudGhydXN0ZXIpXG4gICAgICAgICAgOiBhZGQodGhpcy5ib2F0UG9zLCB0aGlzLmhlYWRpbmcpO1xuICAgICAgY29uc3QgdGlwU2NyZWVuID0gdGhpcy53b3JsZFRvU2NyZWVuKHRpcFdvcmxkKTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aXBTY3JlZW4ueCwgdGlwU2NyZWVuLnkpO1xuXG4gICAgICAvLyBHZW5lcm91cyBncmFiIHJhZGl1cyBmb3IgdG91Y2ggJiBtb3VzZSwgb3IgY2xpY2tpbmcgYW55d2hlcmUgbmVhciB0aGUgdmVjdG9yXG4gICAgICBpZiAoZGlzdCA8PSA1OCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLnVwZGF0ZVZlY3RvckZyb21Qb2ludGVyKHBvaW50ZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQWxzbyBhbGxvdyBkaXJlY3QgZHJhZyBmcm9tIGFueXdoZXJlIG9uIHRoZSB3YXRlciBtYXAgdG8gYWltIHRoZSB2ZWN0b3Igc21vb3RobHlcbiAgICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuc2NyZWVuVG9Xb3JsZCh7IHg6IHBvaW50ZXIueCwgeTogcG9pbnRlci55IH0pO1xuICAgICAgICBpZiAoTWF0aC5hYnMod29ybGRQdC54KSA8PSBXT1JMRF9IQUxGX1ggKyAwLjUgJiYgTWF0aC5hYnMod29ybGRQdC55KSA8PSBXT1JMRF9IQUxGX1kgKyAwLjUpIHtcbiAgICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICAgIHRoaXMudXBkYXRlVmVjdG9yRnJvbVBvaW50ZXIocG9pbnRlcik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVWZWN0b3JGcm9tUG9pbnRlcihwb2ludGVyKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICAgIGRvd246IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgICAgbGVmdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgICByaWdodDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgICAgdzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBhOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIHM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgZDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgZW50ZXI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgICAgIHI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICAgICAgc2hpZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TSElGVCksXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVmVjdG9yRnJvbVBvaW50ZXIocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5zY3JlZW5Ub1dvcmxkKHsgeDogcG9pbnRlci54LCB5OiBwb2ludGVyLnkgfSk7XG4gICAgY29uc3QgcmF3ID0gc3ViKHdvcmxkUHQsIHRoaXMuYm9hdFBvcyk7XG4gICAgY29uc3Qgc25hcHBlZDogVmVjMiA9IHtcbiAgICAgIHg6IGNsYW1wKHNuYXBIYWxmKHJhdy54KSwgLU1BWF9WRUNfQ09NUCwgTUFYX1ZFQ19DT01QKSxcbiAgICAgIHk6IGNsYW1wKHNuYXBIYWxmKHJhdy55KSwgLU1BWF9WRUNfQ09NUCwgTUFYX1ZFQ19DT01QKSxcbiAgICB9O1xuICAgIGlmIChtYWcoc25hcHBlZCkgPCAwLjUpIHJldHVybjtcblxuICAgIGNvbnN0IHNuYXBLZXkgPSBgJHtzbmFwcGVkLnh9LCR7c25hcHBlZC55fWA7XG4gICAgaWYgKHNuYXBLZXkgIT09IHRoaXMubGFzdFNuYXBLZXkpIHtcbiAgICAgIHRoaXMubGFzdFNuYXBLZXkgPSBzbmFwS2V5O1xuICAgICAgc291bmQucGxheSgndGljaycpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZG9ja2luZycpIHtcbiAgICAgIHRoaXMudGhydXN0ZXIgPSBzbmFwcGVkO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYW5uaW5nJykge1xuICAgICAgdGhpcy5oZWFkaW5nID0gc25hcHBlZDtcbiAgICAgIHRoaXMuYm9hdEFuZ2xlUmFkID0gTWF0aC5hdGFuMigtdGhpcy5oZWFkaW5nLnksIHRoaXMuaGVhZGluZy54KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0Vmlld3BvcnQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5vY2VhblRpbGUuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgdGhpcy5vY2VhblRpbGUuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIFJlc2VydmUgY2xlYW4gdG9wICYgYm90dG9tIHNhZmUgbWFyZ2lucyBmb3IgdGhlIEhVRCBwbGF0ZXNcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaCA8IDUwMCA/IDY0IDogODQ7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGggPCA1MDAgPyA5NiA6IDEyNjtcbiAgICBjb25zdCBzaWRlUmVzZXJ2ZSA9IDI4O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3IC0gc2lkZVJlc2VydmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGggLSB0b3BSZXNlcnZlIC0gYm90dG9tUmVzZXJ2ZSk7XG5cbiAgICB0aGlzLnB4UGVyVW5pdCA9IE1hdGgubWluKGF2YWlsVyAvIChXT1JMRF9IQUxGX1ggKiAyKSwgYXZhaWxIIC8gKFdPUkxEX0hBTEZfWSAqIDIpKTtcbiAgICB0aGlzLm9yaWdpblggPSB3ICogMC41O1xuICAgIHRoaXMub3JpZ2luWSA9IHRvcFJlc2VydmUgKyBhdmFpbEggKiAwLjU7XG5cbiAgICB0aGlzLnJlYnVpbGRHcmlkKCk7XG4gICAgdGhpcy5zeW5jRW50aXR5VHJhbnNmb3JtcygpO1xuICB9XG5cbiAgcHVibGljIHdvcmxkVG9TY3JlZW4odjogVmVjMik6IFZlYzIge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLm9yaWdpblggKyB2LnggKiB0aGlzLnB4UGVyVW5pdCxcbiAgICAgIHk6IHRoaXMub3JpZ2luWSAtIHYueSAqIHRoaXMucHhQZXJVbml0LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2NyZWVuVG9Xb3JsZChwOiBWZWMyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChwLnggLSB0aGlzLm9yaWdpblgpIC8gdGhpcy5weFBlclVuaXQsXG4gICAgICB5OiAodGhpcy5vcmlnaW5ZIC0gcC55KSAvIHRoaXMucHhQZXJVbml0LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMuZ3JpZExhYmVscykgbGJsLmRlc3Ryb3koKTtcbiAgICB0aGlzLmdyaWRMYWJlbHMgPSBbXTtcblxuICAgIGNvbnN0IGxlZnQgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiAtV09STERfSEFMRl9YLCB5OiAwIH0pLng7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiBXT1JMRF9IQUxGX1gsIHk6IDAgfSkueDtcbiAgICBjb25zdCB0b3AgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiAwLCB5OiBXT1JMRF9IQUxGX1kgfSkueTtcbiAgICBjb25zdCBib3R0b20gPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiAwLCB5OiAtV09STERfSEFMRl9ZIH0pLnk7XG5cbiAgICAvLyBTdWJ0bGUgZGFyayBoeWRyby1tYXAgZnJhbWVcbiAgICB0aGlzLmdyaWRHZnguZmlsbFN0eWxlKDB4MDQxMjIwLCAwLjI4KTtcbiAgICB0aGlzLmdyaWRHZnguZmlsbFJlY3QobGVmdCwgdG9wLCByaWdodCAtIGxlZnQsIGJvdHRvbSAtIHRvcCk7XG5cbiAgICAvLyBNaW5vciBncmlkIGxpbmVzXG4gICAgdGhpcy5ncmlkR2Z4LmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4xNCk7XG4gICAgZm9yIChsZXQgZ3ggPSAtV09STERfSEFMRl9YOyBneCA8PSBXT1JMRF9IQUxGX1g7IGd4KyspIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy53b3JsZFRvU2NyZWVuKHsgeDogZ3gsIHk6IDAgfSkueDtcbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2VlbihzeCwgdG9wLCBzeCwgYm90dG9tKTtcbiAgICB9XG4gICAgZm9yIChsZXQgZ3kgPSAtV09STERfSEFMRl9ZOyBneSA8PSBXT1JMRF9IQUxGX1k7IGd5KyspIHtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy53b3JsZFRvU2NyZWVuKHsgeDogMCwgeTogZ3kgfSkueTtcbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2VlbihsZWZ0LCBzeSwgcmlnaHQsIHN5KTtcbiAgICB9XG5cbiAgICAvLyBNYWpvciBheGVzIChYPTAsIFk9MClcbiAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEuOCwgMHgzOGJkZjgsIDAuNDIpO1xuICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2VlbihsZWZ0LCB0aGlzLm9yaWdpblksIHJpZ2h0LCB0aGlzLm9yaWdpblkpO1xuICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2Vlbih0aGlzLm9yaWdpblgsIHRvcCwgdGhpcy5vcmlnaW5YLCBib3R0b20pO1xuXG4gICAgLy8gT3V0ZXIgaHlkcm8tbWFwIGJvcmRlclxuICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuMzUpO1xuICAgIHRoaXMuZ3JpZEdmeC5zdHJva2VSZWN0KGxlZnQsIHRvcCwgcmlnaHQgLSBsZWZ0LCBib3R0b20gLSB0b3ApO1xuXG4gICAgY29uc3QgYXhpc1N0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6IHRoaXMucHhQZXJVbml0IDwgMzYgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgIH07XG5cbiAgICBmb3IgKGxldCBneCA9IC1XT1JMRF9IQUxGX1g7IGd4IDw9IFdPUkxEX0hBTEZfWDsgZ3ggKz0gMikge1xuICAgICAgaWYgKGd4ID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiBneCwgeTogMCB9KTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChwLngsIHRoaXMub3JpZ2luWSArIDYsIGAke2d4fWAsIGF4aXNTdHlsZSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXRBbHBoYSgwLjY1KVxuICAgICAgICAuc2V0RGVwdGgoMyk7XG4gICAgICB0aGlzLmdyaWRMYWJlbHMucHVzaCh0KTtcbiAgICB9XG4gICAgZm9yIChsZXQgZ3kgPSAtV09STERfSEFMRl9ZOyBneSA8PSBXT1JMRF9IQUxGX1k7IGd5ICs9IDIpIHtcbiAgICAgIGlmIChneSA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBwID0gdGhpcy53b3JsZFRvU2NyZWVuKHsgeDogMCwgeTogZ3kgfSk7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGhpcy5vcmlnaW5YICsgNiwgcC55LCBgJHtneX1gLCBheGlzU3R5bGUpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAuc2V0QWxwaGEoMC42NSlcbiAgICAgICAgLnNldERlcHRoKDMpO1xuICAgICAgdGhpcy5ncmlkTGFiZWxzLnB1c2godCk7XG4gICAgfVxuXG4gICAgLy8gQXhpcyBsZXR0ZXIgdGFncyAoK1gsICtZKVxuICAgIHRoaXMuZ3JpZExhYmVscy5wdXNoKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQocmlnaHQgLSA4LCB0aGlzLm9yaWdpblkgLSAxNCwgJytYJywgYXhpc1N0eWxlKVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgICAgLnNldEFscGhhKDAuODUpXG4gICAgICAgIC5zZXREZXB0aCgzKSxcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRoaXMub3JpZ2luWCArIDEwLCB0b3AgKyA4LCAnK1knLCBheGlzU3R5bGUpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAuc2V0QWxwaGEoMC44NSlcbiAgICAgICAgLnNldERlcHRoKDMpLFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIGFubm91bmNlID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IGNsYW1wKGluZGV4LCAwLCBMRVZFTFMubGVuZ3RoIC0gMSk7XG4gICAgdGhpcy5sZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMucGhhc2UgPSAncGxhbm5pbmcnO1xuICAgIHRoaXMuYm9hdFBvcyA9IHsgLi4udGhpcy5sZXZlbC5zdGFydFBvcyB9O1xuICAgIHRoaXMuYm9hdFZlbCA9IHsgeDogMCwgeTogMCB9O1xuICAgIHRoaXMuaGVhZGluZyA9IHsgLi4udGhpcy5sZXZlbC5pbml0aWFsSGVhZGluZyB9O1xuICAgIHRoaXMuYm9hdEFuZ2xlUmFkID0gTWF0aC5hdGFuMigtdGhpcy5oZWFkaW5nLnksIHRoaXMuaGVhZGluZy54KTtcbiAgICB0aGlzLnRocnVzdGVyID0gdGhpcy5sZXZlbC5kb2NrID8geyAuLi50aGlzLmxldmVsLmRvY2suaW5pdGlhbFRocnVzdGVyIH0gOiB7IHg6IDMsIHk6IDAgfTtcbiAgICB0aGlzLmh1bGxQY3QgPSAxMDA7XG4gICAgdGhpcy5pbkRlYnJpcyA9IGZhbHNlO1xuICAgIHRoaXMuaW5XaGlybHBvb2wgPSBmYWxzZTtcbiAgICB0aGlzLnNhaWxFbGFwc2VkID0gMDtcbiAgICB0aGlzLndha2VTcGF3bkFjYyA9IDA7XG4gICAgdGhpcy53YWtlcyA9IFtdO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ0JhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5jbGVhckxldmVsU3ByaXRlcygpO1xuXG4gICAgLy8gU3Bhd24gd2hpcmxwb29sc1xuICAgIGZvciAoY29uc3Qgd3Agb2YgdGhpcy5sZXZlbC53aGlybHBvb2xzKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd2hpcmxwb29sJykuc2V0RGVwdGgoNCkuc2V0QWxwaGEoMC44Nik7XG4gICAgICB0aGlzLndoaXJscG9vbHMucHVzaCh7IC4uLndwLCBzcHJpdGUgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gZGVicmlzXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMubGV2ZWwuZGVicmlzKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVicmlzJykuc2V0RGVwdGgoNik7XG4gICAgICB0aGlzLmRlYnJpc0xpc3QucHVzaCh7XG4gICAgICAgIGJhc2VYOiBkLngsXG4gICAgICAgIGJhc2VZOiBkLnksXG4gICAgICAgIHg6IGQueCxcbiAgICAgICAgeTogZC55LFxuICAgICAgICByYWRpdXM6IGQucmFkaXVzLFxuICAgICAgICBkcmlmdDogZC5kcmlmdCA/IHsgLi4uZC5kcmlmdCB9IDogeyB4OiAwLCB5OiAwIH0sXG4gICAgICAgIHNwcml0ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNwYXduIHRhcmdldCBidW95c1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmxldmVsLmJ1b3lzKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnVveScpLnNldERlcHRoKDcpO1xuICAgICAgdGhpcy5idW95cy5wdXNoKHsgLi4uYiwgaGl0OiBmYWxzZSwgc3ByaXRlIH0pO1xuICAgIH1cblxuICAgIC8vIFNwYXduIGRvY2tpbmcgcGllciBpZiBwcmVzZW50XG4gICAgaWYgKHRoaXMubGV2ZWwuZG9jaykge1xuICAgICAgdGhpcy5kb2NrU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RvY2snKS5zZXREZXB0aCg2KTtcbiAgICB9XG5cbiAgICAvLyBTZWVkIGFuaW1hdGVkIHdhdGVyLWN1cnJlbnQgJiB3aW5kIHJpYmJvbnNcbiAgICB0aGlzLnNlZWRSaWJib25zKCk7XG4gICAgdGhpcy5zeW5jRW50aXR5VHJhbnNmb3JtcygpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuXG4gICAgaWYgKGFubm91bmNlICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblRvYXN0KGBNaXNzaW9uICR7dGhpcy5sZXZlbC5pZH06ICR7dGhpcy5sZXZlbC50aXRsZX1gLCAyNDAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyTGV2ZWxTcHJpdGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1b3lzKSBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzTGlzdCkgZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndoaXJscG9vbHMpIHcuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICBpZiAodGhpcy5kb2NrU3ByaXRlKSB7XG4gICAgICB0aGlzLmRvY2tTcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5kb2NrU3ByaXRlID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5idW95cyA9IFtdO1xuICAgIHRoaXMuZGVicmlzTGlzdCA9IFtdO1xuICAgIHRoaXMud2hpcmxwb29scyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkUmliYm9ucygpOiB2b2lkIHtcbiAgICB0aGlzLnJpYmJvbnMgPSBbXTtcbiAgICBjb25zdCBoYXNDdXJyZW50ID0gbWFnKHRoaXMubGV2ZWwuY3VycmVudCkgPiAwLjA1O1xuICAgIGNvbnN0IGhhc1dpbmQgPSBtYWcodGhpcy5sZXZlbC53aW5kKSA+IDAuMDU7XG5cbiAgICBpZiAoaGFzQ3VycmVudCkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICAgIHRoaXMucmliYm9ucy5wdXNoKHtcbiAgICAgICAgICB4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLVdPUkxEX0hBTEZfWCwgV09STERfSEFMRl9YKSxcbiAgICAgICAgICB5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLVdPUkxEX0hBTEZfWSwgV09STERfSEFMRl9ZKSxcbiAgICAgICAgICBsaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgMi4yKSxcbiAgICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS44LCAzLjApLFxuICAgICAgICAgIGxlbmd0aDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuMiwgMi4xKSxcbiAgICAgICAgICBpc1dpbmQ6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGhhc1dpbmQpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgICB0aGlzLnJpYmJvbnMucHVzaCh7XG4gICAgICAgICAgeDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC1XT1JMRF9IQUxGX1gsIFdPUkxEX0hBTEZfWCksXG4gICAgICAgICAgeTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC1XT1JMRF9IQUxGX1ksIFdPUkxEX0hBTEZfWSksXG4gICAgICAgICAgbGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIDEuOCksXG4gICAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuNCwgMi40KSxcbiAgICAgICAgICBsZW5ndGg6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDIuNCksXG4gICAgICAgICAgaXNXaW5kOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNFbnRpdHlUcmFuc2Zvcm1zKCk6IHZvaWQge1xuICAgIGNvbnN0IHVuaXRQeCA9IHRoaXMucHhQZXJVbml0O1xuXG4gICAgLy8gQm9hdCBzcHJpdGUgKDI1NngxMjgsIGZhY2luZyArWClcbiAgICBjb25zdCBib2F0U2NyZWVuID0gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMuYm9hdFBvcyk7XG4gICAgdGhpcy5ib2F0U3ByaXRlLnNldFBvc2l0aW9uKGJvYXRTY3JlZW4ueCwgYm9hdFNjcmVlbi55KTtcbiAgICBjb25zdCBib2F0VGFyZ2V0VyA9IHVuaXRQeCAqIDEuODU7XG4gICAgdGhpcy5ib2F0U3ByaXRlLnNldFNjYWxlKGJvYXRUYXJnZXRXIC8gMjU2KTtcbiAgICB0aGlzLmJvYXRTcHJpdGUuc2V0Um90YXRpb24odGhpcy5ib2F0QW5nbGVSYWQpO1xuXG4gICAgLy8gQnVveXMgKDI1NngyNTYpXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVveXMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiBiLngsIHk6IGIueSB9KTtcbiAgICAgIGIuc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIGIuc3ByaXRlLnNldFNjYWxlKChiLnJhZGl1cyAqIDEuMzUgKiB1bml0UHgpIC8gMjU2KTtcbiAgICB9XG5cbiAgICAvLyBEZWJyaXMgKDI1NngyNTYpXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzTGlzdCkge1xuICAgICAgY29uc3QgcCA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IGQueCwgeTogZC55IH0pO1xuICAgICAgZC5zcHJpdGUuc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgICAgZC5zcHJpdGUuc2V0U2NhbGUoKGQucmFkaXVzICogMS42NSAqIHVuaXRQeCkgLyAyNTYpO1xuICAgIH1cblxuICAgIC8vIFdoaXJscG9vbHMgKDI1NngyNTYpXG4gICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLndoaXJscG9vbHMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiB3cC54LCB5OiB3cC55IH0pO1xuICAgICAgd3Auc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIHdwLnNwcml0ZS5zZXRTY2FsZSgod3AucmFkaXVzICogMi4wICogdW5pdFB4KSAvIDI1Nik7XG4gICAgfVxuXG4gICAgLy8gRG9ja2luZyBwaWVyICgyNTZ4MjU2LCBwaWVyIHJ1bnMgdmVydGljYWxseSBpbiBzb3VyY2UgdGV4dHVyZSlcbiAgICBpZiAodGhpcy5sZXZlbC5kb2NrICYmIHRoaXMuZG9ja1Nwcml0ZSkge1xuICAgICAgY29uc3QgZGsgPSB0aGlzLmxldmVsLmRvY2s7XG4gICAgICBjb25zdCBuID0gbm9ybWFsaXplKGRrLnBpZXJOb3JtYWwpO1xuICAgICAgY29uc3QgcGllckNlbnRlciA9IGFkZCh7IHg6IGRrLnpvbmVYLCB5OiBkay56b25lWSB9LCBzY2FsZShuLCAxLjQ1KSk7XG4gICAgICBjb25zdCBwID0gdGhpcy53b3JsZFRvU2NyZWVuKHBpZXJDZW50ZXIpO1xuICAgICAgdGhpcy5kb2NrU3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIHRoaXMuZG9ja1Nwcml0ZS5zZXRTY2FsZSgodW5pdFB4ICogMy4xKSAvIDI1Nik7XG4gICAgICAvLyBJbiBzY3JlZW4gY29vcmRpbmF0ZXMsICtZIGlzIGRvd24sIHNvIHdhbGxWZWMgKGR4LCBkeSkgaGFzIHNjcmVlbiB2ZWN0b3IgKGR4LCAtZHkpLlxuICAgICAgLy8gU291cmNlIGRvY2sgc3ByaXRlJ3MgcGllciBlZGdlIHJ1bnMgdmVydGljYWxseSAoYWxvbmcgc2NyZWVuIFkpLCBzbyByb3RhdGUgYnkgYXRhbjIoZHgsIGR5KVxuICAgICAgY29uc3Qgd2FsbFNjcmVlbkFuZ2xlID0gTWF0aC5hdGFuMigtZGsud2FsbFZlYy55LCBkay53YWxsVmVjLngpO1xuICAgICAgdGhpcy5kb2NrU3ByaXRlLnNldFJvdGF0aW9uKHdhbGxTY3JlZW5BbmdsZSAtIE1hdGguUEkgLyAyKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFZlY3RvckF4aXMoYXhpczogJ3gnIHwgJ3knLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYW5uaW5nJyAmJiB0aGlzLnBoYXNlICE9PSAnZG9ja2luZycpIHJldHVybjtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5waGFzZSA9PT0gJ2RvY2tpbmcnID8gdGhpcy50aHJ1c3RlciA6IHRoaXMuaGVhZGluZztcbiAgICBjb25zdCBuZXh0OiBWZWMyID0ge1xuICAgICAgeDogYXhpcyA9PT0gJ3gnID8gY2xhbXAoc25hcEhhbGYodGFyZ2V0LnggKyBkZWx0YSksIC1NQVhfVkVDX0NPTVAsIE1BWF9WRUNfQ09NUCkgOiB0YXJnZXQueCxcbiAgICAgIHk6IGF4aXMgPT09ICd5JyA/IGNsYW1wKHNuYXBIYWxmKHRhcmdldC55ICsgZGVsdGEpLCAtTUFYX1ZFQ19DT01QLCBNQVhfVkVDX0NPTVApIDogdGFyZ2V0LnksXG4gICAgfTtcbiAgICBpZiAobWFnKG5leHQpIDwgMC4yNSkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdkb2NraW5nJykge1xuICAgICAgdGhpcy50aHJ1c3RlciA9IG5leHQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGVhZGluZyA9IG5leHQ7XG4gICAgICB0aGlzLmJvYXRBbmdsZVJhZCA9IE1hdGguYXRhbjIoLXRoaXMuaGVhZGluZy55LCB0aGlzLmhlYWRpbmcueCk7XG4gICAgfVxuICAgIHNvdW5kLnBsYXkoJ3RpY2snKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIZWFkaW5nKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5oZWFkaW5nID0ge1xuICAgICAgeDogY2xhbXAoeCwgLU1BWF9WRUNfQ09NUCwgTUFYX1ZFQ19DT01QKSxcbiAgICAgIHk6IGNsYW1wKHksIC1NQVhfVkVDX0NPTVAsIE1BWF9WRUNfQ09NUCksXG4gICAgfTtcbiAgICB0aGlzLmJvYXRBbmdsZVJhZCA9IE1hdGguYXRhbjIoLXRoaXMuaGVhZGluZy55LCB0aGlzLmhlYWRpbmcueCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGhydXN0ZXIoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRocnVzdGVyID0ge1xuICAgICAgeDogY2xhbXAoeCwgLU1BWF9WRUNfQ09NUCwgTUFYX1ZFQ19DT01QKSxcbiAgICAgIHk6IGNsYW1wKHksIC1NQVhfVkVDX0NPTVAsIE1BWF9WRUNfQ09NUCksXG4gICAgfTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hPckZpcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdmYWlsZWQnKSB7XG4gICAgICB0aGlzLnJlc2V0TGV2ZWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYW5uaW5nJykge1xuICAgICAgdGhpcy5waGFzZSA9ICdzYWlsaW5nJztcbiAgICAgIHRoaXMuc2FpbEVsYXBzZWQgPSAwO1xuICAgICAgdGhpcy53YWtlU3Bhd25BY2MgPSAwO1xuICAgICAgdGhpcy53YWtlcyA9IFtdO1xuICAgICAgc291bmQucGxheSgnbGF1bmNoJyk7XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2RvY2tpbmcnICYmIHRoaXMubGV2ZWwuZG9jaykge1xuICAgICAgdGhpcy5leGVjdXRlRG9ja2luZ1RocnVzdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXhlY3V0ZURvY2tpbmdUaHJ1c3QoKTogdm9pZCB7XG4gICAgY29uc3QgZGsgPSB0aGlzLmxldmVsLmRvY2s7XG4gICAgaWYgKCFkaykgcmV0dXJuO1xuXG4gICAgY29uc3QgZHAgPSBkb3QodGhpcy50aHJ1c3RlciwgZGsud2FsbFZlYyk7XG4gICAgY29uc3QgdGhldGEgPSBhbmdsZUJldHdlZW5EZWcodGhpcy50aHJ1c3RlciwgZGsud2FsbFZlYyk7XG4gICAgY29uc3QgaW50b1BpZXIgPSBkb3QodGhpcy50aHJ1c3RlciwgZGsucGllck5vcm1hbCkgPiAwLjI7XG4gICAgY29uc3QgaXNQZXJmZWN0ID0gTWF0aC5hYnMoZHApIDw9IDAuMDUgJiYgaW50b1BpZXI7XG4gICAgY29uc3QgaXNHb29kID0gTWF0aC5hYnModGhldGEgLSA5MCkgPD0gOC41ICYmIGludG9QaWVyO1xuXG4gICAgaWYgKCFpbnRvUGllcikge1xuICAgICAgc291bmQucGxheSgnZmFpbCcpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVG9hc3QoJ1RocnVzdGVyIHBvaW50cyBhd2F5IGZyb20gdGhlIHBpZXIhIEFpbSBJTlRPIHRoZSBkb2NrLicsIDIyMDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghaXNHb29kKSB7XG4gICAgICBzb3VuZC5wbGF5KCdmYWlsJyk7XG4gICAgICB0aGlzLmh1bGxQY3QgPSBNYXRoLm1heCgyMCwgdGhpcy5odWxsUGN0IC0gMTUpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVG9hc3QoXG4gICAgICAgIGBPZmYtYW5nbGUgdGhydXN0ISBUIFx1MDBCNyBEID0gJHtkcC50b0ZpeGVkKDEpfSAoXHUwM0I4ID0gJHt0aGV0YS50b0ZpeGVkKDEpfVx1MDBCMCkuIE5lZWQgOTBcdTAwQjAhYCxcbiAgICAgICAgMjQwMCxcbiAgICAgICk7XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggZG9ja2luZyBzbGlkZSBhbmltYXRpb24gaW50byB0aGUgcGllciBidW1wZXJzXG4gICAgdGhpcy5waGFzZSA9ICdkb2NrX2FuaW0nO1xuICAgIHRoaXMuZG9ja0FuaW1UID0gMDtcbiAgICB0aGlzLmRvY2tBbmltU3RhcnQgPSB7IC4uLnRoaXMuYm9hdFBvcyB9O1xuICAgIGNvbnN0IG4gPSBub3JtYWxpemUoZGsucGllck5vcm1hbCk7XG4gICAgdGhpcy5kb2NrQW5pbVRhcmdldCA9IGFkZCh0aGlzLmJvYXRQb3MsIHNjYWxlKG4sIDAuNzIpKTtcbiAgICB0aGlzLmRvY2tQZW5kaW5nUGVyZmVjdCA9IGlzUGVyZmVjdDtcbiAgICB0aGlzLmRvY2tQZW5kaW5nU2NvcmUgPSBpc1BlcmZlY3QgPyA1MDAgOiAyNTA7XG5cbiAgICBpZiAoaXNQZXJmZWN0KSB7XG4gICAgICBzb3VuZC5wbGF5KCdkb2NrX3BlcmZlY3QnKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblRvYXN0KCdQUkVDSVNJT04gRE9DSyEgVCBcdTAwQjcgRCA9IDAgKCs1MDApJywgMjYwMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLnBsYXkoJ2RvY2tfZ29vZCcpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVG9hc3QoJ1NBRkUgRE9DSyEgKCsyNTApJywgMjIwMCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0TGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgZmFsc2UpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblRvYXN0KCdDb3Vyc2UgUmVzZXQgXHUyMDE0IEFkanVzdCBIIGFuZCBMYXVuY2gnLCAxNjAwKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0TWlzc2lvbigpOiB2b2lkIHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxLCB0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVwbGF5TWlzc2lvbigpOiB2b2lkIHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgdHJ1ZSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5oYW5kbGVLZXlib2FyZChkdCk7XG4gICAgdGhpcy5oYW5kbGVHYW1lcGFkKGR0KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnJlbmRlckZyYW1lKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU2Nyb2xsIG9jZWFuIHRleHR1cmUgZ2VudGx5IGFsb25nIGN1cnJlbnRcbiAgICBpZiAodGhpcy5vY2VhblRpbGUpIHtcbiAgICAgIHRoaXMub2NlYW5UaWxlLnRpbGVQb3NpdGlvblggLT0gdGhpcy5sZXZlbC5jdXJyZW50LnggKiBkdCAqIDE4O1xuICAgICAgdGhpcy5vY2VhblRpbGUudGlsZVBvc2l0aW9uWSArPSB0aGlzLmxldmVsLmN1cnJlbnQueSAqIGR0ICogMTg7XG4gICAgfVxuXG4gICAgLy8gUm90YXRlIHdoaXJscG9vbCBzcHJpdGVzXG4gICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLndoaXJscG9vbHMpIHtcbiAgICAgIHdwLnNwcml0ZS5yb3RhdGlvbiArPSAod3AuY2xvY2t3aXNlID8gMSA6IC0xKSAqIGR0ICogMS44NTtcbiAgICB9XG5cbiAgICAvLyBEcmlmdCBkZWJyaXMgZ2VudGx5XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzTGlzdCkge1xuICAgICAgaWYgKG1hZyhkLmRyaWZ0KSA+IDAuMDAxKSB7XG4gICAgICAgIGQueCArPSBkLmRyaWZ0LnggKiBkdDtcbiAgICAgICAgZC55ICs9IGQuZHJpZnQueSAqIGR0O1xuICAgICAgICAvLyBCb3VuY2UgZ2VudGx5IHdpdGhpbiBzbWFsbCBkcmlmdCBib3ggc28gbGV2ZWwgcmVtYWlucyBzb2x2YWJsZVxuICAgICAgICBpZiAoTWF0aC5hYnMoZC54IC0gZC5iYXNlWCkgPiAxLjIpIGQuZHJpZnQueCAqPSAtMTtcbiAgICAgICAgaWYgKE1hdGguYWJzKGQueSAtIGQuYmFzZVkpID4gMS4wKSBkLmRyaWZ0LnkgKj0gLTE7XG4gICAgICB9XG4gICAgICBkLnNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMjU7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBjdXJyZW50ICYgd2luZCByaWJib25zXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmliYm9ucykge1xuICAgICAgY29uc3QgdiA9IHIuaXNXaW5kID8gdGhpcy5sZXZlbC53aW5kIDogdGhpcy5sZXZlbC5jdXJyZW50O1xuICAgICAgci54ICs9IHYueCAqIGR0ICogMC44NTtcbiAgICAgIHIueSArPSB2LnkgKiBkdCAqIDAuODU7XG4gICAgICByLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAoXG4gICAgICAgIHIubGlmZSA+PSByLm1heExpZmUgfHxcbiAgICAgICAgTWF0aC5hYnMoci54KSA+IFdPUkxEX0hBTEZfWCArIDEuNSB8fFxuICAgICAgICBNYXRoLmFicyhyLnkpID4gV09STERfSEFMRl9ZICsgMS41XG4gICAgICApIHtcbiAgICAgICAgci54ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC1XT1JMRF9IQUxGX1gsIFdPUkxEX0hBTEZfWCk7XG4gICAgICAgIHIueSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtV09STERfSEFMRl9ZLCBXT1JMRF9IQUxGX1kpO1xuICAgICAgICByLmxpZmUgPSAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFnZSB3YWtlIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy53YWtlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy53YWtlc1tpXS5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodGhpcy53YWtlc1tpXS5hZ2UgPj0gdGhpcy53YWtlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy53YWtlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGVicmlzSGl0Q29vbGRvd24gPiAwKSB0aGlzLmRlYnJpc0hpdENvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLndoaXJscG9vbFNmeENvb2xkb3duID4gMCkgdGhpcy53aGlybHBvb2xTZnhDb29sZG93biAtPSBkdDtcblxuICAgIC8vIERvY2sgc2xpZGUgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdkb2NrX2FuaW0nKSB7XG4gICAgICB0aGlzLmRvY2tBbmltVCA9IE1hdGgubWluKDEsIHRoaXMuZG9ja0FuaW1UICsgZHQgKiAxLjgpO1xuICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gdGhpcy5kb2NrQW5pbVQsIDMpO1xuICAgICAgdGhpcy5ib2F0UG9zID0ge1xuICAgICAgICB4OiBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5kb2NrQW5pbVN0YXJ0LngsIHRoaXMuZG9ja0FuaW1UYXJnZXQueCwgZWFzZSksXG4gICAgICAgIHk6IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmRvY2tBbmltU3RhcnQueSwgdGhpcy5kb2NrQW5pbVRhcmdldC55LCBlYXNlKSxcbiAgICAgIH07XG4gICAgICBpZiAodGhpcy5kb2NrQW5pbVQgPj0gMSkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlTWlzc2lvbih0aGlzLmRvY2tQZW5kaW5nU2NvcmUsIHRoaXMuZG9ja1BlbmRpbmdQZXJmZWN0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY0VudGl0eVRyYW5zZm9ybXMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTYWlsaW5nIHBoeXNpY3NcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NhaWxpbmcnKSB7XG4gICAgICB0aGlzLnNhaWxFbGFwc2VkICs9IGR0O1xuXG4gICAgICAvLyBCYXNlIHJlc3VsdGFudCBSID0gSCArIEMgKyBXXG4gICAgICBsZXQgdmVsID0gYWRkKGFkZCh0aGlzLmhlYWRpbmcsIHRoaXMubGV2ZWwuY3VycmVudCksIHRoaXMubGV2ZWwud2luZCk7XG5cbiAgICAgIC8vIFdoaXJscG9vbCB2b3J0ZXggcHVsbCAodGFuZ2VudGlhbCBzd2lybCArIGdlbnRsZSBpbndhcmQgc3VjdGlvbilcbiAgICAgIGxldCBpblZvcnRleCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLndoaXJscG9vbHMpIHtcbiAgICAgICAgY29uc3QgdG9DZW50ZXIgPSBzdWIoeyB4OiB3cC54LCB5OiB3cC55IH0sIHRoaXMuYm9hdFBvcyk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBtYWcodG9DZW50ZXIpO1xuICAgICAgICBpZiAoZGlzdCA8IHdwLnJhZGl1cyAmJiBkaXN0ID4gMC4wOCkge1xuICAgICAgICAgIGluVm9ydGV4ID0gdHJ1ZTtcbiAgICAgICAgICBjb25zdCBmYWxsb2ZmID0gMSAtIGRpc3QgLyB3cC5yYWRpdXM7XG4gICAgICAgICAgY29uc3QgZGlySW4gPSBzY2FsZSh0b0NlbnRlciwgMSAvIGRpc3QpO1xuICAgICAgICAgIC8vIFBlcnBlbmRpY3VsYXIgdGFuZ2VudCAoY2xvY2t3aXNlIGluIG1hdGggY29vcmRzOiAoeSwgLXgpKVxuICAgICAgICAgIGNvbnN0IHRhbmdlbnQ6IFZlYzIgPSB3cC5jbG9ja3dpc2VcbiAgICAgICAgICAgID8geyB4OiBkaXJJbi55LCB5OiAtZGlySW4ueCB9XG4gICAgICAgICAgICA6IHsgeDogLWRpckluLnksIHk6IGRpckluLnggfTtcbiAgICAgICAgICBjb25zdCBzd2lybCA9IHNjYWxlKHRhbmdlbnQsIHdwLnN0cmVuZ3RoICogZmFsbG9mZik7XG4gICAgICAgICAgY29uc3QgcHVsbCA9IHNjYWxlKGRpckluLCB3cC5zdHJlbmd0aCAqIDAuMzUgKiBmYWxsb2ZmKTtcbiAgICAgICAgICB2ZWwgPSBhZGQodmVsLCBhZGQoc3dpcmwsIHB1bGwpKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGluVm9ydGV4ICYmICF0aGlzLmluV2hpcmxwb29sICYmIHRoaXMud2hpcmxwb29sU2Z4Q29vbGRvd24gPD0gMCkge1xuICAgICAgICBzb3VuZC5wbGF5KCd3aGlybHBvb2wnKTtcbiAgICAgICAgdGhpcy53aGlybHBvb2xTZnhDb29sZG93biA9IDEuMjtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVG9hc3QoJ1ZvcnRleCBDdXJyZW50ISBTd2lybCBkZWZsZWN0aW5nIGh1bGwhJywgMTQwMCk7XG4gICAgICB9XG4gICAgICB0aGlzLmluV2hpcmxwb29sID0gaW5Wb3J0ZXg7XG5cbiAgICAgIC8vIERlYnJpcyBodWxsIHJlc2lzdGFuY2Ugc2xvd2Rvd25cbiAgICAgIGxldCBzY3JhcGluZ0RlYnJpcyA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzTGlzdCkge1xuICAgICAgICBjb25zdCBkaXN0ID0gbWFnKHN1Yih7IHg6IGQueCwgeTogZC55IH0sIHRoaXMuYm9hdFBvcykpO1xuICAgICAgICBpZiAoZGlzdCA8IGQucmFkaXVzICsgMC4zNSkge1xuICAgICAgICAgIHNjcmFwaW5nRGVicmlzID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHNjcmFwaW5nRGVicmlzKSB7XG4gICAgICAgIHZlbCA9IHNjYWxlKHZlbCwgMC40Mik7XG4gICAgICAgIHRoaXMuaHVsbFBjdCA9IE1hdGgubWF4KDE1LCB0aGlzLmh1bGxQY3QgLSBkdCAqIDE4KTtcbiAgICAgICAgaWYgKCF0aGlzLmluRGVicmlzICYmIHRoaXMuZGVicmlzSGl0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHNvdW5kLnBsYXkoJ2RlYnJpcycpO1xuICAgICAgICAgIHRoaXMuZGVicmlzSGl0Q29vbGRvd24gPSAwLjc7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVG9hc3QoJ0RlYnJpcyBJbXBhY3QhIEh1bGwgZHJhZyBzbG93aW5nIHZlc3NlbCAoLTU4JSknLCAxNTAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5pbkRlYnJpcyA9IHNjcmFwaW5nRGVicmlzO1xuXG4gICAgICB0aGlzLmJvYXRWZWwgPSB2ZWw7XG4gICAgICB0aGlzLmJvYXRQb3MgPSBhZGQodGhpcy5ib2F0UG9zLCBzY2FsZSh2ZWwsIGR0KSk7XG5cbiAgICAgIGNvbnN0IHNwZWVkID0gbWFnKHZlbCk7XG4gICAgICBpZiAoc3BlZWQgPiAwLjA4KSB7XG4gICAgICAgIHRoaXMuYm9hdEFuZ2xlUmFkID0gTWF0aC5hdGFuMigtdmVsLnksIHZlbC54KTtcbiAgICAgIH1cblxuICAgICAgLy8gU3Bhd24gc3Rlcm4gd2FrZSByaXBwbGVzIGF0IGZpeGVkIHRpbWUgaW50ZXJ2YWxzIC0+IG5hdHVyYWxseSBidW5jaCB1cCBkdXJpbmcgZHJhZyBzbG93ZG93bnMhXG4gICAgICB0aGlzLndha2VTcGF3bkFjYyArPSBkdDtcbiAgICAgIGNvbnN0IHdha2VJbnRlcnZhbCA9IHNjcmFwaW5nRGVicmlzID8gMC4wNjUgOiAwLjA5NTtcbiAgICAgIGlmICh0aGlzLndha2VTcGF3bkFjYyA+PSB3YWtlSW50ZXJ2YWwpIHtcbiAgICAgICAgdGhpcy53YWtlU3Bhd25BY2MgLT0gd2FrZUludGVydmFsO1xuICAgICAgICBjb25zdCBiYWNrRGlyID0gc3BlZWQgPiAwLjA1ID8gc2NhbGUobm9ybWFsaXplKHZlbCksIC0wLjU4KSA6IHsgeDogLTAuNTgsIHk6IDAgfTtcbiAgICAgICAgY29uc3Qgc3Rlcm4gPSBhZGQodGhpcy5ib2F0UG9zLCBiYWNrRGlyKTtcbiAgICAgICAgdGhpcy53YWtlcy5wdXNoKHtcbiAgICAgICAgICB4OiBzdGVybi54LFxuICAgICAgICAgIHk6IHN0ZXJuLnksXG4gICAgICAgICAgYW5nbGVSYWQ6IHRoaXMuYm9hdEFuZ2xlUmFkLFxuICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICBtYXhBZ2U6IHNjcmFwaW5nRGVicmlzID8gMS4zNSA6IDEuMDUsXG4gICAgICAgICAgaXNEcmFnOiBzY3JhcGluZ0RlYnJpcyxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGJ1b3kgaGl0c1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVveXMpIHtcbiAgICAgICAgaWYgKCFiLmhpdCkge1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBtYWcoc3ViKHsgeDogYi54LCB5OiBiLnkgfSwgdGhpcy5ib2F0UG9zKSk7XG4gICAgICAgICAgaWYgKGRpc3QgPD0gYi5yYWRpdXMgKyAwLjMyKSB7XG4gICAgICAgICAgICBiLmhpdCA9IHRydWU7XG4gICAgICAgICAgICBiLnNwcml0ZS5zZXRUaW50KDB4MzRkMzk5KTtcbiAgICAgICAgICAgIHNvdW5kLnBsYXkoJ2J1b3knKTtcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVG9hc3QoJ1RhcmdldCBCdW95IFRhZ2dlZCEgKCsxNTApJywgMTQwMCk7XG4gICAgICAgICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgYWxsQnVveXNIaXQgPSB0aGlzLmJ1b3lzLmV2ZXJ5KChiKSA9PiBiLmhpdCk7XG5cbiAgICAgIC8vIENoZWNrIGRvY2sgem9uZSBlbnRyeSAoaWYgbGV2ZWwgaGFzIGEgZG9jaylcbiAgICAgIGlmICh0aGlzLmxldmVsLmRvY2spIHtcbiAgICAgICAgY29uc3QgZGsgPSB0aGlzLmxldmVsLmRvY2s7XG4gICAgICAgIGNvbnN0IGRpc3RUb0RvY2sgPSBtYWcoc3ViKHsgeDogZGsuem9uZVgsIHk6IGRrLnpvbmVZIH0sIHRoaXMuYm9hdFBvcykpO1xuICAgICAgICBpZiAoZGlzdFRvRG9jayA8PSBkay56b25lUmFkaXVzKSB7XG4gICAgICAgICAgaWYgKCFhbGxCdW95c0hpdCkge1xuICAgICAgICAgICAgdGhpcy5mYWlsUnVuKCdNaXNzZWQgYSByZXF1aXJlZCBjaGFubmVsIGJ1b3kgYmVmb3JlIHJlYWNoaW5nIHRoZSBkb2NrIScpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBUcmFuc2l0aW9uIHRvIFBlcnBlbmRpY3VsYXIgRG9ja2luZyBQaGFzZSFcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ2RvY2tpbmcnO1xuICAgICAgICAgIHRoaXMuYm9hdFBvcyA9IHsgeDogZGsuem9uZVgsIHk6IGRrLnpvbmVZIH07XG4gICAgICAgICAgdGhpcy5ib2F0VmVsID0geyB4OiAwLCB5OiAwIH07XG4gICAgICAgICAgdGhpcy5pbkRlYnJpcyA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZHJhZ0JhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIHNvdW5kLnBsYXkoJ2J1b3knLCAxLjE1KTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25Ub2FzdCgnRG9ja2luZyBCYXkgUmVhY2hlZCEgQWxpZ24gVCBcdTAwQjcgRCA9IDAnLCAyNjAwKTtcbiAgICAgICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgICAgICB0aGlzLnN5bmNFbnRpdHlUcmFuc2Zvcm1zKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFsbEJ1b3lzSGl0KSB7XG4gICAgICAgIC8vIE5vbi1kb2NraW5nIGxldmVsIGNsZWFyZWQhXG4gICAgICAgIGNvbnN0IGNsZWFuQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuaHVsbFBjdCAqIDIpO1xuICAgICAgICBzb3VuZC5wbGF5KCdkb2NrX2dvb2QnKTtcbiAgICAgICAgdGhpcy5jb21wbGV0ZU1pc3Npb24oMjAwICsgY2xlYW5Cb251cywgZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIG91dC1vZi1ib3VuZHMgLyBzd2VwdCBvZmYgY291cnNlXG4gICAgICBpZiAoXG4gICAgICAgIE1hdGguYWJzKHRoaXMuYm9hdFBvcy54KSA+IFdPUkxEX0hBTEZfWCArIDAuNiB8fFxuICAgICAgICBNYXRoLmFicyh0aGlzLmJvYXRQb3MueSkgPiBXT1JMRF9IQUxGX1kgKyAwLjYgfHxcbiAgICAgICAgdGhpcy5zYWlsRWxhcHNlZCA+IDEyXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5mYWlsUnVuKCdTd2VwdCBvZmYgY291cnNlIGJ5IHRoZSBjdXJyZW50ISBBZGp1c3QgSCBhbmQgcmV0cnkuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNFbnRpdHlUcmFuc2Zvcm1zKCk7XG4gIH1cblxuICBwcml2YXRlIGZhaWxSdW4ocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2ZhaWxlZCc7XG4gICAgdGhpcy5pbkRlYnJpcyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ0JhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHNvdW5kLnBsYXkoJ2ZhaWwnKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25Ub2FzdChyZWFzb24sIDI2MDApO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZU1pc3Npb24oYm9udXM6IG51bWJlciwgaXNQcmVjaXNpb25Eb2NrOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICBjb25zdCBoYXNOZXh0ID0gdGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGg7XG4gICAgdGhpcy5zY3JlZW4gPSBoYXNOZXh0ID8gJ2xldmVsY2xlYXInIDogJ2dhbWVvdmVyJztcbiAgICB0aGlzLmRyYWdCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcblxuICAgIGNvbnN0IHRpdGxlID0gaXNQcmVjaXNpb25Eb2NrXG4gICAgICA/ICdQcmVjaXNpb24gRG9jayEgKFQgXHUwMEI3IEQgPSAwKSdcbiAgICAgIDogaGFzTmV4dFxuICAgICAgICA/IGBNaXNzaW9uICR7dGhpcy5sZXZlbC5pZH0gQ29tcGxldGVgXG4gICAgICAgIDogJ0ZsZWV0IE5hdmlnYXRpb24gTWFzdGVyZWQhJztcblxuICAgIGNvbnN0IGRlc2MgPSBpc1ByZWNpc2lvbkRvY2tcbiAgICAgID8gYEV4YWN0IG9ydGhvZ29uYWwgdGhydXN0ZXIgYWxpZ25tZW50IGFjaGlldmVkICg5MC4wXHUwMEIwKS4gSHVsbCBpbnRlZ3JpdHkgJHtNYXRoLnJvdW5kKHRoaXMuaHVsbFBjdCl9JS5gXG4gICAgICA6IGhhc05leHRcbiAgICAgICAgPyBgUmVzdWx0YW50IHRyYWplY3RvcnkgUiA9ICR7Zm10VmVjKHRoaXMuZ2V0UmVzdWx0YW50KCkpfSBuYWlsZWQgdGhlIG9iamVjdGl2ZSB3aXRoICR7TWF0aC5yb3VuZCh0aGlzLmh1bGxQY3QpfSUgaHVsbCBpbnRlZ3JpdHkuYFxuICAgICAgICA6IGBZb3UgbWFzdGVyZWQgMkQgdmVjdG9yIGFkZGl0aW9uLCBjdXJyZW50ICYgd2luZCBjb21wZW5zYXRpb24sIHZvcnRleCBoYXphcmRzLCBhbmQgZG90LXByb2R1Y3QgZG9ja2luZyBhY3Jvc3MgYWxsICR7TEVWRUxTLmxlbmd0aH0gbWlzc2lvbnMhYDtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vbk1pc3Npb25SZXN1bHQoe1xuICAgICAga2lja2VyOiBoYXNOZXh0ID8gYE1pc3Npb24gJHt0aGlzLmxldmVsLmlkfSBDbGVhcmVkYCA6ICdBbGwgTWlzc2lvbnMgQ29tcGxldGUnLFxuICAgICAgdGl0bGUsXG4gICAgICBkZXNjLFxuICAgICAgbWlzc2lvblNjb3JlOiBib251cyxcbiAgICAgIHRvdGFsU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoYXNOZXh0LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlib2FyZChfZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5rZXlzIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gdGhpcy5rZXlzLnNoaWZ0LmlzRG93biA/IDAuMjUgOiAwLjU7XG5cbiAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5sZWZ0KSB8fCBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLmEpKSB7XG4gICAgICB0aGlzLnN0ZXBWZWN0b3JBeGlzKCd4JywgLXN0ZXApO1xuICAgIH1cbiAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5yaWdodCkgfHwgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5kKSkge1xuICAgICAgdGhpcy5zdGVwVmVjdG9yQXhpcygneCcsIHN0ZXApO1xuICAgIH1cbiAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy51cCkgfHwgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy53KSkge1xuICAgICAgdGhpcy5zdGVwVmVjdG9yQXhpcygneScsIHN0ZXApO1xuICAgIH1cbiAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5kb3duKSB8fCBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLnMpKSB7XG4gICAgICB0aGlzLnN0ZXBWZWN0b3JBeGlzKCd5JywgLXN0ZXApO1xuICAgIH1cbiAgICBpZiAoXG4gICAgICBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLnNwYWNlKSB8fFxuICAgICAgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5lbnRlcilcbiAgICApIHtcbiAgICAgIHRoaXMubGF1bmNoT3JGaXJlKCk7XG4gICAgfVxuICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLnIpKSB7XG4gICAgICB0aGlzLnJlc2V0TGV2ZWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gLT0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGF4WCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBjb25zdCBheFkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgaWYgKE1hdGguYWJzKGF4WCkgPiAwLjQ1KSB7XG4gICAgICAgIHRoaXMuc3RlcFZlY3RvckF4aXMoJ3gnLCBheFggPiAwID8gMC41IDogLTAuNSk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xNjtcbiAgICAgIH0gZWxzZSBpZiAoTWF0aC5hYnMoYXhZKSA+IDAuNDUpIHtcbiAgICAgICAgdGhpcy5zdGVwVmVjdG9yQXhpcygneScsIGF4WSA8IDAgPyAwLjUgOiAtMC41KTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjE2O1xuICAgICAgfVxuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMubGF1bmNoT3JGaXJlKCk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5yZXNldExldmVsKCk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKF9kdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gMS4gQ3VycmVudCAmIHdpbmQgcmliYm9ucyArIGRvY2sgem9uZSAvIGJ1b3kgcmluZ3NcbiAgICB0aGlzLmZsb3dHZnguY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpYmJvbnMpIHtcbiAgICAgIGNvbnN0IHYgPSByLmlzV2luZCA/IHRoaXMubGV2ZWwud2luZCA6IHRoaXMubGV2ZWwuY3VycmVudDtcbiAgICAgIGNvbnN0IG0gPSBtYWcodik7XG4gICAgICBpZiAobSA8IDAuMDUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlyID0gbm9ybWFsaXplKHYpO1xuICAgICAgY29uc3QgdCA9IHIubGlmZSAvIHIubWF4TGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4oTWF0aC5QSSAqIHQpICogKHIuaXNXaW5kID8gMC4zNCA6IDAuNDIpO1xuICAgICAgY29uc3QgcDAgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiByLngsIHk6IHIueSB9KTtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy53b3JsZFRvU2NyZWVuKHtcbiAgICAgICAgeDogci54ICsgZGlyLnggKiByLmxlbmd0aCxcbiAgICAgICAgeTogci55ICsgZGlyLnkgKiByLmxlbmd0aCxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmZsb3dHZngubGluZVN0eWxlKHIuaXNXaW5kID8gMS41IDogMi42LCByLmlzV2luZCA/IDB4YTc4YmZhIDogMHgyMmQzZWUsIGFscGhhKTtcbiAgICAgIHRoaXMuZmxvd0dmeC5saW5lQmV0d2VlbihwMC54LCBwMC55LCBwMS54LCBwMS55KTtcblxuICAgICAgLy8gU21hbGwgY2hldnJvbiB0aXAgb24gd2F0ZXItY3VycmVudCByaWJib25zXG4gICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHAxLnkgLSBwMC55LCBwMS54IC0gcDAueCk7XG4gICAgICBjb25zdCBoZWFkTGVuID0gNjtcbiAgICAgIHRoaXMuZmxvd0dmeC5saW5lQmV0d2VlbihcbiAgICAgICAgcDEueCxcbiAgICAgICAgcDEueSxcbiAgICAgICAgcDEueCAtIE1hdGguY29zKGFuZyAtIDAuNTUpICogaGVhZExlbixcbiAgICAgICAgcDEueSAtIE1hdGguc2luKGFuZyAtIDAuNTUpICogaGVhZExlbixcbiAgICAgICk7XG4gICAgICB0aGlzLmZsb3dHZngubGluZUJldHdlZW4oXG4gICAgICAgIHAxLngsXG4gICAgICAgIHAxLnksXG4gICAgICAgIHAxLnggLSBNYXRoLmNvcyhhbmcgKyAwLjU1KSAqIGhlYWRMZW4sXG4gICAgICAgIHAxLnkgLSBNYXRoLnNpbihhbmcgKyAwLjU1KSAqIGhlYWRMZW4sXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEJ1b3kgdGFyZ2V0IHJpbmdzXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDQ1KTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idW95cykge1xuICAgICAgY29uc3QgcCA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IGIueCwgeTogYi55IH0pO1xuICAgICAgY29uc3QgclB4ID0gYi5yYWRpdXMgKiB0aGlzLnB4UGVyVW5pdDtcbiAgICAgIHRoaXMuZmxvd0dmeC5saW5lU3R5bGUoMiwgYi5oaXQgPyAweDM0ZDM5OSA6IDB4ZmJiZjI0LCBiLmhpdCA/IDAuNSA6IDAuNDUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgdGhpcy5mbG93R2Z4LnN0cm9rZUNpcmNsZShwLngsIHAueSwgclB4ICogKDAuOTUgKyBwdWxzZSAqIDAuMTIpKTtcbiAgICB9XG5cbiAgICAvLyBEZWJyaXMgZHJhZy16b25lIGluZGljYXRvcnNcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kZWJyaXNMaXN0KSB7XG4gICAgICBjb25zdCBwID0gdGhpcy53b3JsZFRvU2NyZWVuKHsgeDogZC54LCB5OiBkLnkgfSk7XG4gICAgICBjb25zdCByUHggPSBkLnJhZGl1cyAqIHRoaXMucHhQZXJVbml0O1xuICAgICAgdGhpcy5mbG93R2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmI3MTg1LCAwLjM0KTtcbiAgICAgIHRoaXMuZmxvd0dmeC5zdHJva2VDaXJjbGUocC54LCBwLnksIHJQeCk7XG4gICAgfVxuXG4gICAgLy8gRG9ja2luZyBiYXkgdGFyZ2V0IHpvbmVcbiAgICBpZiAodGhpcy5sZXZlbC5kb2NrKSB7XG4gICAgICBjb25zdCBkayA9IHRoaXMubGV2ZWwuZG9jaztcbiAgICAgIGNvbnN0IHAgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiBkay56b25lWCwgeTogZGsuem9uZVkgfSk7XG4gICAgICBjb25zdCByUHggPSBkay56b25lUmFkaXVzICogdGhpcy5weFBlclVuaXQ7XG4gICAgICBjb25zdCBpbkRvY2sgPSB0aGlzLnBoYXNlID09PSAnZG9ja2luZycgfHwgdGhpcy5waGFzZSA9PT0gJ2RvY2tfYW5pbSc7XG4gICAgICB0aGlzLmZsb3dHZnguZmlsbFN0eWxlKDB4MjJkM2VlLCBpbkRvY2sgPyAwLjE0IDogMC4wOCk7XG4gICAgICB0aGlzLmZsb3dHZnguZmlsbENpcmNsZShwLngsIHAueSwgclB4KTtcbiAgICAgIHRoaXMuZmxvd0dmeC5saW5lU3R5bGUoMi4yLCAweDIyZDNlZSwgMC41NSArIHB1bHNlICogMC4zKTtcbiAgICAgIHRoaXMuZmxvd0dmeC5zdHJva2VDaXJjbGUocC54LCBwLnksIHJQeCk7XG4gICAgfVxuXG4gICAgLy8gMi4gV2FrZSAvIHRyYWlsIHJpcHBsZXMgKGJ1bmNoZWQgdGlnaHRseSBiZWhpbmQgc3Rlcm4gZHVyaW5nIGh1bGwgcmVzaXN0YW5jZSBzbG93ZG93biEpXG4gICAgdGhpcy53YWtlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2FrZXMpIHtcbiAgICAgIGNvbnN0IHQgPSB3LmFnZSAvIHcubWF4QWdlO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHQpICogKHcuaXNEcmFnID8gMC44OCA6IDAuNjIpO1xuICAgICAgY29uc3QgcCA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IHcueCwgeTogdy55IH0pO1xuICAgICAgY29uc3Qgc3ByZWFkID0gKHcuaXNEcmFnID8gMTAgOiA4KSArIHQgKiAody5pc0RyYWcgPyAxOCA6IDI2KTtcbiAgICAgIGNvbnN0IGNvbG9yID0gdy5pc0RyYWcgPyAweGZiYmYyNCA6IDB4YmFlNmZkO1xuXG4gICAgICB0aGlzLndha2VHZngubGluZVN0eWxlKHcuaXNEcmFnID8gMi42IDogMS44LCBjb2xvciwgYWxwaGEpO1xuICAgICAgLy8gRHJhdyBjcmlzcCBWLXNoYXBlZCBzdGVybiB3YWtlIGFyYyBwZXJwZW5kaWN1bGFyIHRvIGJvYXQgbW90aW9uXG4gICAgICBjb25zdCBwZXJwID0gdy5hbmdsZVJhZCArIE1hdGguUEkgLyAyO1xuICAgICAgY29uc3QgYmFjayA9IHcuYW5nbGVSYWQgKyBNYXRoLlBJO1xuICAgICAgY29uc3QgbGVmdFggPSBwLnggKyBNYXRoLmNvcyhwZXJwKSAqIHNwcmVhZCArIE1hdGguY29zKGJhY2spICogKHNwcmVhZCAqIDAuNDUpO1xuICAgICAgY29uc3QgbGVmdFkgPSBwLnkgKyBNYXRoLnNpbihwZXJwKSAqIHNwcmVhZCArIE1hdGguc2luKGJhY2spICogKHNwcmVhZCAqIDAuNDUpO1xuICAgICAgY29uc3QgcmlnaHRYID0gcC54IC0gTWF0aC5jb3MocGVycCkgKiBzcHJlYWQgKyBNYXRoLmNvcyhiYWNrKSAqIChzcHJlYWQgKiAwLjQ1KTtcbiAgICAgIGNvbnN0IHJpZ2h0WSA9IHAueSAtIE1hdGguc2luKHBlcnApICogc3ByZWFkICsgTWF0aC5zaW4oYmFjaykgKiAoc3ByZWFkICogMC40NSk7XG5cbiAgICAgIHRoaXMud2FrZUdmeC5saW5lQmV0d2VlbihsZWZ0WCwgbGVmdFksIHAueCwgcC55KTtcbiAgICAgIHRoaXMud2FrZUdmeC5saW5lQmV0d2VlbihwLngsIHAueSwgcmlnaHRYLCByaWdodFkpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmluRGVicmlzICYmIHRoaXMucGhhc2UgPT09ICdzYWlsaW5nJykge1xuICAgICAgY29uc3QgYnAgPSB0aGlzLndvcmxkVG9TY3JlZW4odGhpcy5ib2F0UG9zKTtcbiAgICAgIHRoaXMuZHJhZ0JhZGdlLnNldFBvc2l0aW9uKGJwLngsIGJwLnkgLSAzNCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmFnQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gMy4gVmVjdG9yIGFycm93cyAmIGxhYmVsc1xuICAgIHRoaXMucmVuZGVyVmVjdG9ycygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJWZWN0b3JzKCk6IHZvaWQge1xuICAgIHRoaXMudmVjdG9yR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy52ZWNMYWJlbEguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy52ZWNMYWJlbEMuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy52ZWNMYWJlbFcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy52ZWNMYWJlbFIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy52ZWNMYWJlbEQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2RvY2tpbmcnICYmIHRoaXMubGV2ZWwuZG9jaykge1xuICAgICAgdGhpcy5yZW5kZXJEb2NraW5nVmVjdG9ycygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxhbm5pbmcnICYmIHRoaXMucGhhc2UgIT09ICdzYWlsaW5nJyAmJiB0aGlzLnBoYXNlICE9PSAnZmFpbGVkJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5ib2F0UG9zO1xuICAgIGNvbnN0IGhUaXAgPSBhZGQoc3RhcnQsIHRoaXMuaGVhZGluZyk7XG4gICAgY29uc3QgY1RpcCA9IGFkZChoVGlwLCB0aGlzLmxldmVsLmN1cnJlbnQpO1xuICAgIGNvbnN0IHdUaXAgPSBhZGQoY1RpcCwgdGhpcy5sZXZlbC53aW5kKTtcbiAgICBjb25zdCByZXN1bHRhbnQgPSBzdWIod1RpcCwgc3RhcnQpO1xuXG4gICAgY29uc3QgaXNQbGFubmluZyA9IHRoaXMucGhhc2UgPT09ICdwbGFubmluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2ZhaWxlZCc7XG4gICAgY29uc3QgZGltID0gaXNQbGFubmluZyA/IDEuMCA6IDAuNDU7XG5cbiAgICAvLyBQcm9qZWN0ZWQgZGFzaGVkIHRyYWplY3RvcnkgYWxvbmcgUmVzdWx0YW50IFJcbiAgICBpZiAoaXNQbGFubmluZyAmJiBtYWcocmVzdWx0YW50KSA+IDAuMSkge1xuICAgICAgY29uc3QgZGlyID0gbm9ybWFsaXplKHJlc3VsdGFudCk7XG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKHN0YXJ0LCBhZGQoc3RhcnQsIHNjYWxlKGRpciwgMTYpKSwgMHgzNGQzOTksIDAuMzYpO1xuICAgIH1cblxuICAgIC8vIEhlYWRpbmcgSCAoR29sZClcbiAgICB0aGlzLmRyYXdBcnJvdyhzdGFydCwgaFRpcCwgMHhmYmJmMjQsIDMuNiwgZGltKTtcbiAgICBpZiAoaXNQbGFubmluZykge1xuICAgICAgdGhpcy5wbGFjZVBpbGwodGhpcy52ZWNMYWJlbEgsIHN0YXJ0LCBoVGlwLCBgSCAke2ZtdFZlYyh0aGlzLmhlYWRpbmcpfWAsIC0xNik7XG4gICAgfVxuXG4gICAgLy8gQ3VycmVudCBDIChDeWFuLCB0aXAtdG8tdGFpbCBmcm9tIEgpXG4gICAgaWYgKG1hZyh0aGlzLmxldmVsLmN1cnJlbnQpID4gMC4wNSkge1xuICAgICAgdGhpcy5kcmF3QXJyb3coaFRpcCwgY1RpcCwgMHgyMmQzZWUsIDMuMCwgZGltKTtcbiAgICAgIGlmIChpc1BsYW5uaW5nKSB7XG4gICAgICAgIHRoaXMucGxhY2VQaWxsKHRoaXMudmVjTGFiZWxDLCBoVGlwLCBjVGlwLCBgQyAke2ZtdFZlYyh0aGlzLmxldmVsLmN1cnJlbnQpfWAsIDE2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcm9zc3dpbmQgVyAoVmlvbGV0LCB0aXAtdG8tdGFpbCBmcm9tIEMpXG4gICAgaWYgKG1hZyh0aGlzLmxldmVsLndpbmQpID4gMC4wNSkge1xuICAgICAgdGhpcy5kcmF3QXJyb3coY1RpcCwgd1RpcCwgMHhhNzhiZmEsIDMuMCwgZGltKTtcbiAgICAgIGlmIChpc1BsYW5uaW5nKSB7XG4gICAgICAgIHRoaXMucGxhY2VQaWxsKHRoaXMudmVjTGFiZWxXLCBjVGlwLCB3VGlwLCBgVyAke2ZtdFZlYyh0aGlzLmxldmVsLndpbmQpfWAsIC0xNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVzdWx0YW50IFIgPSBIICsgQyArIFcgKEVtZXJhbGQpXG4gICAgaWYgKG1hZyhyZXN1bHRhbnQpID4gMC4wNSkge1xuICAgICAgdGhpcy5kcmF3QXJyb3coc3RhcnQsIHdUaXAsIDB4MzRkMzk5LCA0LjIsIGlzUGxhbm5pbmcgPyAwLjk2IDogMC43Mik7XG4gICAgICBpZiAoaXNQbGFubmluZykge1xuICAgICAgICB0aGlzLnBsYWNlUGlsbCh0aGlzLnZlY0xhYmVsUiwgc3RhcnQsIHdUaXAsIGBSICR7Zm10VmVjKHJlc3VsdGFudCl9YCwgMTgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYWdnYWJsZSBoYW5kbGUgb24gSCB0aXBcbiAgICBpZiAoaXNQbGFubmluZykge1xuICAgICAgY29uc3QgaGFuZGxlU2NyZWVuID0gdGhpcy53b3JsZFRvU2NyZWVuKGhUaXApO1xuICAgICAgdGhpcy52ZWN0b3JHZnguZmlsbFN0eWxlKDB4ZmJiZjI0LCAwLjI4KTtcbiAgICAgIHRoaXMudmVjdG9yR2Z4LmZpbGxDaXJjbGUoaGFuZGxlU2NyZWVuLngsIGhhbmRsZVNjcmVlbi55LCB0aGlzLmlzRHJhZ2dpbmcgPyAyMCA6IDE2KTtcbiAgICAgIHRoaXMudmVjdG9yR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmVmM2M3LCAwLjk1KTtcbiAgICAgIHRoaXMudmVjdG9yR2Z4LnN0cm9rZUNpcmNsZShoYW5kbGVTY3JlZW4ueCwgaGFuZGxlU2NyZWVuLnksIDEwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRvY2tpbmdWZWN0b3JzKCk6IHZvaWQge1xuICAgIGNvbnN0IGRrID0gdGhpcy5sZXZlbC5kb2NrO1xuICAgIGlmICghZGspIHJldHVybjtcblxuICAgIGNvbnN0IGJvYXQgPSB0aGlzLmJvYXRQb3M7XG4gICAgY29uc3QgZHAgPSBkb3QodGhpcy50aHJ1c3RlciwgZGsud2FsbFZlYyk7XG4gICAgY29uc3QgaW50b1BpZXIgPSBkb3QodGhpcy50aHJ1c3RlciwgZGsucGllck5vcm1hbCkgPiAwLjI7XG4gICAgY29uc3QgaXNQZXJmZWN0ID0gTWF0aC5hYnMoZHApIDw9IDAuMDUgJiYgaW50b1BpZXI7XG5cbiAgICAvLyBEb2NrIFdhbGwgVmVjdG9yIEQgKEN5YW4pIGRyYXduIGNlbnRlcmVkIGFsb25nIHRoZSBwaWVyIGZhY2VcbiAgICBjb25zdCBuID0gbm9ybWFsaXplKGRrLnBpZXJOb3JtYWwpO1xuICAgIGNvbnN0IHdhbGxNaWQgPSBhZGQoYm9hdCwgc2NhbGUobiwgMS4wKSk7XG4gICAgY29uc3Qgd2FsbEhhbGYgPSBzY2FsZShkay53YWxsVmVjLCAwLjUpO1xuICAgIGNvbnN0IGRTdGFydCA9IHN1Yih3YWxsTWlkLCB3YWxsSGFsZik7XG4gICAgY29uc3QgZEVuZCA9IGFkZCh3YWxsTWlkLCB3YWxsSGFsZik7XG5cbiAgICB0aGlzLmRyYXdBcnJvdyhkU3RhcnQsIGRFbmQsIDB4MjJkM2VlLCA0LjAsIDAuOTUpO1xuICAgIHRoaXMucGxhY2VQaWxsKHRoaXMudmVjTGFiZWxELCBkU3RhcnQsIGRFbmQsIGBEICR7Zm10VmVjKGRrLndhbGxWZWMpfWAsIC0yMCk7XG5cbiAgICAvLyBSZWZlcmVuY2Ugb3J0aG9nb25hbCBndWlkZSByYXkgaW50byBwaWVyXG4gICAgdGhpcy5kcmF3RGFzaGVkTGluZShib2F0LCBhZGQoYm9hdCwgc2NhbGUobiwgMy4yKSksIDB4MzRkMzk5LCBpc1BlcmZlY3QgPyAwLjY1IDogMC4yOCk7XG5cbiAgICAvLyBUaHJ1c3RlciBWZWN0b3IgVCAoR29sZCwgdHVybnMgRW1lcmFsZCB3aGVuIFQgXHUwMEI3IEQgPSAwISlcbiAgICBjb25zdCB0VGlwID0gYWRkKGJvYXQsIHRoaXMudGhydXN0ZXIpO1xuICAgIGNvbnN0IHRDb2xvciA9IGlzUGVyZmVjdCA/IDB4MzRkMzk5IDogMHhmYmJmMjQ7XG4gICAgdGhpcy5kcmF3QXJyb3coYm9hdCwgdFRpcCwgdENvbG9yLCA0LjQsIDEuMCk7XG4gICAgdGhpcy5wbGFjZVBpbGwodGhpcy52ZWNMYWJlbEgsIGJvYXQsIHRUaXAsIGBUICR7Zm10VmVjKHRoaXMudGhydXN0ZXIpfWAsIDE4KTtcblxuICAgIC8vIFJpZ2h0LWFuZ2xlIHNxdWFyZSBtYXJrZXIgXHUyMjFGIHJpZ2h0IHdoZXJlIFRocnVzdGVyIFQgbWVldHMgRG9jayBXYWxsIEQhXG4gICAgaWYgKGlzUGVyZmVjdCkge1xuICAgICAgY29uc3QgdVQgPSBub3JtYWxpemUodGhpcy50aHJ1c3Rlcik7XG4gICAgICBjb25zdCB1RCA9IG5vcm1hbGl6ZShkay53YWxsVmVjKTtcbiAgICAgIGNvbnN0IHMgPSAwLjQ2O1xuICAgICAgY29uc3QgYzAgPSB0aGlzLndvcmxkVG9TY3JlZW4oc3ViKHdhbGxNaWQsIHNjYWxlKHVULCBzKSkpO1xuICAgICAgY29uc3QgYzEgPSB0aGlzLndvcmxkVG9TY3JlZW4oYWRkKHN1Yih3YWxsTWlkLCBzY2FsZSh1VCwgcykpLCBzY2FsZSh1RCwgcykpKTtcbiAgICAgIGNvbnN0IGMyID0gdGhpcy53b3JsZFRvU2NyZWVuKGFkZCh3YWxsTWlkLCBzY2FsZSh1RCwgcykpKTtcbiAgICAgIHRoaXMudmVjdG9yR2Z4LmxpbmVTdHlsZSgyLjgsIDB4MzRkMzk5LCAxLjApO1xuICAgICAgdGhpcy52ZWN0b3JHZngubGluZUJldHdlZW4oYzAueCwgYzAueSwgYzEueCwgYzEueSk7XG4gICAgICB0aGlzLnZlY3RvckdmeC5saW5lQmV0d2VlbihjMS54LCBjMS55LCBjMi54LCBjMi55KTtcbiAgICB9XG5cbiAgICAvLyBEcmFnZ2FibGUgaGFuZGxlIG9uIFQgdGlwXG4gICAgY29uc3QgaGFuZGxlU2NyZWVuID0gdGhpcy53b3JsZFRvU2NyZWVuKHRUaXApO1xuICAgIHRoaXMudmVjdG9yR2Z4LmZpbGxTdHlsZSh0Q29sb3IsIDAuMyk7XG4gICAgdGhpcy52ZWN0b3JHZnguZmlsbENpcmNsZShoYW5kbGVTY3JlZW4ueCwgaGFuZGxlU2NyZWVuLnksIHRoaXMuaXNEcmFnZ2luZyA/IDIwIDogMTYpO1xuICAgIHRoaXMudmVjdG9yR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICB0aGlzLnZlY3RvckdmeC5zdHJva2VDaXJjbGUoaGFuZGxlU2NyZWVuLngsIGhhbmRsZVNjcmVlbi55LCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcnJvdyhmcm9tOiBWZWMyLCB0bzogVmVjMiwgY29sb3I6IG51bWJlciwgd2lkdGg6IG51bWJlciwgYWxwaGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAwID0gdGhpcy53b3JsZFRvU2NyZWVuKGZyb20pO1xuICAgIGNvbnN0IHAxID0gdGhpcy53b3JsZFRvU2NyZWVuKHRvKTtcbiAgICBjb25zdCBsZW4gPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHAwLngsIHAwLnksIHAxLngsIHAxLnkpO1xuICAgIGlmIChsZW4gPCAzKSByZXR1cm47XG5cbiAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHAxLnkgLSBwMC55LCBwMS54IC0gcDAueCk7XG4gICAgY29uc3QgaGVhZExlbiA9IE1hdGgubWluKDE1LCBNYXRoLm1heCg5LCBsZW4gKiAwLjI1KSk7XG4gICAgY29uc3Qgc2hhZnRFbmRYID0gcDEueCAtIE1hdGguY29zKGFuZykgKiAoaGVhZExlbiAqIDAuNyk7XG4gICAgY29uc3Qgc2hhZnRFbmRZID0gcDEueSAtIE1hdGguc2luKGFuZykgKiAoaGVhZExlbiAqIDAuNyk7XG5cbiAgICB0aGlzLnZlY3RvckdmeC5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgdGhpcy52ZWN0b3JHZngubGluZUJldHdlZW4ocDAueCwgcDAueSwgc2hhZnRFbmRYLCBzaGFmdEVuZFkpO1xuXG4gICAgY29uc3Qgd2luZzFYID0gcDEueCAtIE1hdGguY29zKGFuZyAtIDAuNDUpICogaGVhZExlbjtcbiAgICBjb25zdCB3aW5nMVkgPSBwMS55IC0gTWF0aC5zaW4oYW5nIC0gMC40NSkgKiBoZWFkTGVuO1xuICAgIGNvbnN0IHdpbmcyWCA9IHAxLnggLSBNYXRoLmNvcyhhbmcgKyAwLjQ1KSAqIGhlYWRMZW47XG4gICAgY29uc3Qgd2luZzJZID0gcDEueSAtIE1hdGguc2luKGFuZyArIDAuNDUpICogaGVhZExlbjtcblxuICAgIHRoaXMudmVjdG9yR2Z4LmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgIHRoaXMudmVjdG9yR2Z4LmZpbGxUcmlhbmdsZShwMS54LCBwMS55LCB3aW5nMVgsIHdpbmcxWSwgd2luZzJYLCB3aW5nMlkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShmcm9tOiBWZWMyLCB0bzogVmVjMiwgY29sb3I6IG51bWJlciwgYWxwaGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAwID0gdGhpcy53b3JsZFRvU2NyZWVuKGZyb20pO1xuICAgIGNvbnN0IHAxID0gdGhpcy53b3JsZFRvU2NyZWVuKHRvKTtcbiAgICBjb25zdCB0b3RhbCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocDAueCwgcDAueSwgcDEueCwgcDEueSk7XG4gICAgaWYgKHRvdGFsIDwgNCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZHggPSAocDEueCAtIHAwLngpIC8gdG90YWw7XG4gICAgY29uc3QgZHkgPSAocDEueSAtIHAwLnkpIC8gdG90YWw7XG4gICAgY29uc3QgZGFzaCA9IDEwO1xuICAgIGNvbnN0IGdhcCA9IDg7XG5cbiAgICB0aGlzLnZlY3RvckdmeC5saW5lU3R5bGUoMiwgY29sb3IsIGFscGhhKTtcbiAgICBmb3IgKGxldCBkID0gMDsgZCA8IHRvdGFsOyBkICs9IGRhc2ggKyBnYXApIHtcbiAgICAgIGNvbnN0IGVuZCA9IE1hdGgubWluKHRvdGFsLCBkICsgZGFzaCk7XG4gICAgICB0aGlzLnZlY3RvckdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgcDAueCArIGR4ICogZCxcbiAgICAgICAgcDAueSArIGR5ICogZCxcbiAgICAgICAgcDAueCArIGR4ICogZW5kLFxuICAgICAgICBwMC55ICsgZHkgKiBlbmQsXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VQaWxsKFxuICAgIHRleHRPYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0LFxuICAgIGZyb206IFZlYzIsXG4gICAgdG86IFZlYzIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBub3JtYWxPZmZzZXRQeDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwMCA9IHRoaXMud29ybGRUb1NjcmVlbihmcm9tKTtcbiAgICBjb25zdCBwMSA9IHRoaXMud29ybGRUb1NjcmVlbih0byk7XG4gICAgY29uc3QgbXggPSAocDAueCArIHAxLngpICogMC41O1xuICAgIGNvbnN0IG15ID0gKHAwLnkgKyBwMS55KSAqIDAuNTtcbiAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHAxLnkgLSBwMC55LCBwMS54IC0gcDAueCkgKyBNYXRoLlBJIC8gMjtcblxuICAgIHRleHRPYmpcbiAgICAgIC5zZXRUZXh0KGxhYmVsKVxuICAgICAgLnNldFBvc2l0aW9uKG14ICsgTWF0aC5jb3MoYW5nKSAqIG5vcm1hbE9mZnNldFB4LCBteSArIE1hdGguc2luKGFuZykgKiBub3JtYWxPZmZzZXRQeClcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHVibGljIGdldFJlc3VsdGFudCgpOiBWZWMyIHtcbiAgICByZXR1cm4gYWRkKGFkZCh0aGlzLmhlYWRpbmcsIHRoaXMubGV2ZWwuY3VycmVudCksIHRoaXMubGV2ZWwud2luZCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0RG90UHJvZHVjdCgpOiBudW1iZXIge1xuICAgIGlmICghdGhpcy5sZXZlbC5kb2NrKSByZXR1cm4gMDtcbiAgICByZXR1cm4gZG90KHRoaXMudGhydXN0ZXIsIHRoaXMubGV2ZWwuZG9jay53YWxsVmVjKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBUZWxlbWV0cnlTbmFwc2hvdCB7XG4gICAgY29uc3QgZGsgPSB0aGlzLmxldmVsLmRvY2sgPz8gbnVsbDtcbiAgICBjb25zdCBkcCA9IGRrID8gZG90KHRoaXMudGhydXN0ZXIsIGRrLndhbGxWZWMpIDogMDtcbiAgICBjb25zdCB0aGV0YSA9IGRrID8gYW5nbGVCZXR3ZWVuRGVnKHRoaXMudGhydXN0ZXIsIGRrLndhbGxWZWMpIDogMDtcbiAgICBjb25zdCBpbnRvUGllciA9IGRrID8gZG90KHRoaXMudGhydXN0ZXIsIGRrLnBpZXJOb3JtYWwpID4gMC4yIDogZmFsc2U7XG4gICAgcmV0dXJuIHtcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGxldmVsQ291bnQ6IExFVkVMUy5sZW5ndGgsXG4gICAgICBsZXZlbFRpdGxlOiB0aGlzLmxldmVsLnRpdGxlLFxuICAgICAgb2JqZWN0aXZlOiB0aGlzLmxldmVsLm9iamVjdGl2ZSxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBodWxsUGN0OiB0aGlzLmh1bGxQY3QsXG4gICAgICBoZWFkaW5nOiB7IC4uLnRoaXMuaGVhZGluZyB9LFxuICAgICAgY3VycmVudDogeyAuLi50aGlzLmxldmVsLmN1cnJlbnQgfSxcbiAgICAgIHdpbmQ6IHsgLi4udGhpcy5sZXZlbC53aW5kIH0sXG4gICAgICByZXN1bHRhbnQ6IHRoaXMuZ2V0UmVzdWx0YW50KCksXG4gICAgICBkb2NrV2FsbDogZGsgPyB7IC4uLmRrLndhbGxWZWMgfSA6IG51bGwsXG4gICAgICB0aHJ1c3RlcjogZGsgPyB7IC4uLnRoaXMudGhydXN0ZXIgfSA6IG51bGwsXG4gICAgICBkb3RQcm9kdWN0OiBkcCxcbiAgICAgIGRvY2tBbmdsZURlZzogdGhldGEsXG4gICAgICBpc0V4YWN0UGVycGVuZGljdWxhcjogQm9vbGVhbihkayAmJiBNYXRoLmFicyhkcCkgPD0gMC4wNSAmJiBpbnRvUGllciksXG4gICAgICBpc0RyYWdnaW5nOiB0aGlzLmlzRHJhZ2dpbmcsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXREZWJ1Z1BsYXllcigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBodWxsUGN0OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE51bWJlcih0aGlzLmJvYXRQb3MueC50b0ZpeGVkKDIpKSxcbiAgICAgIHk6IE51bWJlcih0aGlzLmJvYXRQb3MueS50b0ZpeGVkKDIpKSxcbiAgICAgIHZ4OiBOdW1iZXIodGhpcy5ib2F0VmVsLngudG9GaXhlZCgyKSksXG4gICAgICB2eTogTnVtYmVyKHRoaXMuYm9hdFZlbC55LnRvRml4ZWQoMikpLFxuICAgICAgaHVsbFBjdDogTWF0aC5yb3VuZCh0aGlzLmh1bGxQY3QpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uVGVsZW1ldHJ5KHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdSaXZlciBDcm9zc2luZycsXG4gICAgb2JqZWN0aXZlOiAnQ29tcGVuc2F0ZSBmb3IgdGhlIFNvdXRoIGN1cnJlbnQgQyBzbyBSID0gSCArIEMgaGl0cyB0aGUgdGFyZ2V0IGJ1b3kuJyxcbiAgICBoaW50OiAnQ3VycmVudCBDID0gPDAsIC0yPiBwdWxscyB5b3UgZG93bi4gQWltIEggaGlnaGVyIHNvIFIgPSA8NCwgMj4hJyxcbiAgICBzdGFydFBvczogeyB4OiAtNiwgeTogLTMgfSxcbiAgICAvLyBJbnRlbnRpb25hbGx5IGFpbWVkIHN0cmFpZ2h0IGF0IHRoZSBidW95IHdpdGhvdXQgY3VycmVudCBjb21wZW5zYXRpb25cbiAgICBpbml0aWFsSGVhZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgY3VycmVudDogeyB4OiAwLCB5OiAtMiB9LFxuICAgIHdpbmQ6IHsgeDogMCwgeTogMCB9LFxuICAgIGJ1b3lzOiBbeyBpZDogJ2IxJywgeDogNiwgeTogMywgcmFkaXVzOiAwLjk1IH1dLFxuICAgIGRlYnJpczogW10sXG4gICAgd2hpcmxwb29sczogW10sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0Nyb3Nzd2luZCBDaGFubmVsJyxcbiAgICBvYmplY3RpdmU6ICdDaGFpbiBoZWFkaW5nIEggKyBjdXJyZW50IEMgKyBjcm9zc3dpbmQgVyB0aXAtdG8tdGFpbCB0byByZWFjaCB0aGUgYnVveS4nLFxuICAgIGhpbnQ6ICdDb21iaW5lZCBkcmlmdCBDICsgVyA9IDwtMSwgLTM+LiBUdW5lIEggdG8gY2FuY2VsIGRyaWZ0IGFuZCBoaXQgKDUsIDMpLicsXG4gICAgc3RhcnRQb3M6IHsgeDogLTcsIHk6IC0zIH0sXG4gICAgaW5pdGlhbEhlYWRpbmc6IHsgeDogNCwgeTogMiB9LFxuICAgIGN1cnJlbnQ6IHsgeDogMSwgeTogLTIgfSxcbiAgICB3aW5kOiB7IHg6IC0yLCB5OiAtMSB9LFxuICAgIGJ1b3lzOiBbeyBpZDogJ2IxJywgeDogNSwgeTogMywgcmFkaXVzOiAwLjk1IH1dLFxuICAgIGRlYnJpczogW1xuICAgICAgeyB4OiAwLjUsIHk6IC0yLjIsIHJhZGl1czogMS4wNSB9LFxuICAgICAgeyB4OiAtMS41LCB5OiAyLjgsIHJhZGl1czogMS4wNSB9LFxuICAgIF0sXG4gICAgd2hpcmxwb29sczogW10sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ1ZvcnRleCAmIERlYnJpcyBSdW4nLFxuICAgIG9iamVjdGl2ZTogJ1RocmVhZCBwYXN0IHRoZSB3aGlybHBvb2wgYW5kIGRyaWZ0aW5nIGRlYnJpcyB0byB0YWcgYm90aCBidW95cy4nLFxuICAgIGhpbnQ6ICdDdXJyZW50IEMgPSA8MSwgMj4gcHVzaGVzIHRvd2FyZCB0aGUgd2hpcmxwb29sISBBaW0gSCA9IDwzLCAtND4gZm9yIFIgPSA8NCwgLTI+LicsXG4gICAgc3RhcnRQb3M6IHsgeDogLTcsIHk6IDIgfSxcbiAgICBpbml0aWFsSGVhZGluZzogeyB4OiA0LCB5OiAtMiB9LFxuICAgIGN1cnJlbnQ6IHsgeDogMSwgeTogMiB9LFxuICAgIHdpbmQ6IHsgeDogMCwgeTogMCB9LFxuICAgIGJ1b3lzOiBbXG4gICAgICB7IGlkOiAnYjEnLCB4OiAtMSwgeTogLTEsIHJhZGl1czogMC45NSB9LFxuICAgICAgeyBpZDogJ2IyJywgeDogNSwgeTogLTQsIHJhZGl1czogMC45NSB9LFxuICAgIF0sXG4gICAgZGVicmlzOiBbXG4gICAgICB7IHg6IDIuMiwgeTogMC44LCByYWRpdXM6IDEuMDUsIGRyaWZ0OiB7IHg6IDAuMTUsIHk6IC0wLjEgfSB9LFxuICAgICAgeyB4OiAtMy4yLCB5OiAtMy40LCByYWRpdXM6IDEuMDUgfSxcbiAgICBdLFxuICAgIHdoaXJscG9vbHM6IFtcbiAgICAgIHsgeDogLTEuOCwgeTogMi42LCByYWRpdXM6IDIuMzUsIHN0cmVuZ3RoOiAzLjEsIGNsb2Nrd2lzZTogdHJ1ZSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ09ydGhvZ29uYWwgUGllcicsXG4gICAgb2JqZWN0aXZlOiAnU2FpbCBpbnRvIHRoZSBkb2NraW5nIGJheSwgdGhlbiBzZXQgdGhydXN0ZXIgVCBwZXJwZW5kaWN1bGFyIHRvIGRvY2sgd2FsbCBEIChUIFx1MDBCNyBEID0gMCkuJyxcbiAgICBoaW50OiAnTmF2OiBSID0gPDQsIDI+IHJlYWNoZXMgdGhlIGJheS4gRG9jazogRCA9IDwzLCA0Piwgc28gVCA9IDw0LCAtMz4gZ2l2ZXMgVCBcdTAwQjcgRCA9IDAhJyxcbiAgICBzdGFydFBvczogeyB4OiAtNiwgeTogLTMgfSxcbiAgICBpbml0aWFsSGVhZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgY3VycmVudDogeyB4OiAtMSwgeTogLTIgfSxcbiAgICB3aW5kOiB7IHg6IDAsIHk6IDEgfSxcbiAgICBidW95czogW10sXG4gICAgZGVicmlzOiBbXG4gICAgICB7IHg6IC0wLjgsIHk6IDIuNCwgcmFkaXVzOiAxLjA1IH0sXG4gICAgICB7IHg6IDAuOCwgeTogLTIuNiwgcmFkaXVzOiAxLjA1IH0sXG4gICAgXSxcbiAgICB3aGlybHBvb2xzOiBbXSxcbiAgICBkb2NrOiB7XG4gICAgICB6b25lWDogNCxcbiAgICAgIHpvbmVZOiAyLFxuICAgICAgem9uZVJhZGl1czogMS4yNSxcbiAgICAgIHdhbGxWZWM6IHsgeDogMywgeTogNCB9LFxuICAgICAgcGllck5vcm1hbDogeyB4OiAwLjgsIHk6IC0wLjYgfSxcbiAgICAgIGluaXRpYWxUaHJ1c3RlcjogeyB4OiA0LCB5OiAwIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnTWFlbHN0cm9tIEhhcmJvcicsXG4gICAgb2JqZWN0aXZlOiAnVGFnIHRoZSBjaGFubmVsIGJ1b3ksIGRvZGdlIHR3aW4gd2hpcmxwb29scyAmIGRlYnJpcywgdGhlbiBleGVjdXRlIGEgVCBcdTAwQjcgRCA9IDAgcHJlY2lzaW9uIGRvY2suJyxcbiAgICBoaW50OiAnTmF2OiBDICsgVyA9IDwwLCAzPiwgc28gSCA9IDw0LCAtNT4geWllbGRzIFIgPSA8NCwgLTI+LiBEb2NrOiBEID0gPDIsIC00PiBcdTIxOTIgVCA9IDw0LCAyPi4nLFxuICAgIHN0YXJ0UG9zOiB7IHg6IC03LCB5OiAzIH0sXG4gICAgaW5pdGlhbEhlYWRpbmc6IHsgeDogNCwgeTogLTIgfSxcbiAgICBjdXJyZW50OiB7IHg6IC0xLCB5OiAyIH0sXG4gICAgd2luZDogeyB4OiAxLCB5OiAxIH0sXG4gICAgYnVveXM6IFt7IGlkOiAnYjEnLCB4OiAtMSwgeTogMCwgcmFkaXVzOiAwLjk1IH1dLFxuICAgIGRlYnJpczogW1xuICAgICAgeyB4OiAtNC4yLCB5OiAtMS44LCByYWRpdXM6IDEuMCwgZHJpZnQ6IHsgeDogMC4xLCB5OiAwLjA4IH0gfSxcbiAgICAgIHsgeDogMS40LCB5OiAtMy42LCByYWRpdXM6IDEuMCB9LFxuICAgIF0sXG4gICAgd2hpcmxwb29sczogW1xuICAgICAgeyB4OiAtMi4wLCB5OiAzLjEsIHJhZGl1czogMi4xLCBzdHJlbmd0aDogMi44LCBjbG9ja3dpc2U6IHRydWUgfSxcbiAgICAgIHsgeDogMi41LCB5OiAxLjQsIHJhZGl1czogMi4xLCBzdHJlbmd0aDogMi44LCBjbG9ja3dpc2U6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBkb2NrOiB7XG4gICAgICB6b25lWDogNSxcbiAgICAgIHpvbmVZOiAtMyxcbiAgICAgIHpvbmVSYWRpdXM6IDEuMjUsXG4gICAgICB3YWxsVmVjOiB7IHg6IDIsIHk6IC00IH0sXG4gICAgICBwaWVyTm9ybWFsOiB7IHg6IDAuODk0LCB5OiAwLjQ0NyB9LFxuICAgICAgaW5pdGlhbFRocnVzdGVyOiB7IHg6IDMsIHk6IC0xIH0sXG4gICAgfSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgZnVuY3Rpb24gYWRkKGE6IFZlYzIsIGI6IFZlYzIpOiBWZWMyIHtcbiAgcmV0dXJuIHsgeDogYS54ICsgYi54LCB5OiBhLnkgKyBiLnkgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN1YihhOiBWZWMyLCBiOiBWZWMyKTogVmVjMiB7XG4gIHJldHVybiB7IHg6IGEueCAtIGIueCwgeTogYS55IC0gYi55IH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzY2FsZSh2OiBWZWMyLCBzOiBudW1iZXIpOiBWZWMyIHtcbiAgcmV0dXJuIHsgeDogdi54ICogcywgeTogdi55ICogcyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWFnKHY6IFZlYzIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5oeXBvdCh2LngsIHYueSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBub3JtYWxpemUodjogVmVjMik6IFZlYzIge1xuICBjb25zdCBtID0gbWFnKHYpO1xuICBpZiAobSA8IDFlLTYpIHJldHVybiB7IHg6IDEsIHk6IDAgfTtcbiAgcmV0dXJuIHsgeDogdi54IC8gbSwgeTogdi55IC8gbSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZG90KGE6IFZlYzIsIGI6IFZlYzIpOiBudW1iZXIge1xuICByZXR1cm4gYS54ICogYi54ICsgYS55ICogYi55O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYW5nbGVEZWcodjogVmVjMik6IG51bWJlciB7XG4gIHJldHVybiAoTWF0aC5hdGFuMih2LnksIHYueCkgKiAxODApIC8gTWF0aC5QSTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFuZ2xlQmV0d2VlbkRlZyhhOiBWZWMyLCBiOiBWZWMyKTogbnVtYmVyIHtcbiAgY29uc3QgbWEgPSBtYWcoYSk7XG4gIGNvbnN0IG1iID0gbWFnKGIpO1xuICBpZiAobWEgPCAxZS02IHx8IG1iIDwgMWUtNikgcmV0dXJuIDA7XG4gIGNvbnN0IGNvc1RoZXRhID0gY2xhbXAoZG90KGEsIGIpIC8gKG1hICogbWIpLCAtMSwgMSk7XG4gIHJldHVybiAoTWF0aC5hY29zKGNvc1RoZXRhKSAqIDE4MCkgLyBNYXRoLlBJO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXAodmFsOiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdmFsKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzbmFwSGFsZih2YWw6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHZhbCAqIDIpIC8gMjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZtdE51bSh2YWw6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGNsZWFuID0gTWF0aC5hYnModmFsKSA8IDAuMDA1ID8gMCA6IHZhbDtcbiAgcmV0dXJuIGNsZWFuLnRvRml4ZWQoMSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmbXRWZWModjogVmVjMik6IHN0cmluZyB7XG4gIHJldHVybiBgPCR7Zm10TnVtKHYueCl9LCAke2ZtdE51bSh2LnkpfT5gO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICd0aWNrJ1xuICB8ICdsYXVuY2gnXG4gIHwgJ2J1b3knXG4gIHwgJ2RlYnJpcydcbiAgfCAnd2hpcmxwb29sJ1xuICB8ICdkb2NrX3BlcmZlY3QnXG4gIHwgJ2RvY2tfZ29vZCdcbiAgfCAnZmFpbCc7XG5cbmNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY4LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd2ZWN0b3JfaGVsbV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbmF1dGljYWxfYmdtLm1wMycsXG4gICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICAgICAgYnVveTogJ2Fzc2V0cy9hdWRpby9zZnhfYnVveS53YXYnLFxuICAgICAgZGVicmlzOiAnYXNzZXRzL2F1ZGlvL3NmeF9kZWJyaXMud2F2JyxcbiAgICAgIHdoaXJscG9vbDogJ2Fzc2V0cy9hdWRpby9zZnhfd2hpcmxwb29sLndhdicsXG4gICAgICBkb2NrX3BlcmZlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2RvY2tfcGVyZmVjdC53YXYnLFxuICAgICAgZG9ja19nb29kOiAnYXNzZXRzL2F1ZGlvL3NmeF9kb2NrX2dvb2Qud2F2JyxcbiAgICAgIGZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhaWwud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoc2Z4OiBTZnhOYW1lLCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeChzZngsIHtcbiAgICAgIHJhdGUsXG4gICAgICBqaXR0ZXI6IHNmeCA9PT0gJ3RpY2snID8gMC4wNCA6IDAuMDIsXG4gICAgICBtaW5HYXBNczogc2Z4ID09PSAndGljaycgPyA0MCA6IDEyMCxcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuIiwgImltcG9ydCB7IFRlbGVtZXRyeVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBhbmdsZURlZywgZm10TnVtLCBmbXRWZWMsIG1hZyB9IGZyb20gJy4vbWF0aCc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25MYXVuY2g6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uU3RlcEF4aXM6IChheGlzOiAneCcgfCAneScsIGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25OZXh0TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlNaXNzaW9uOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgdWlMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0dXNUb2FzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkxhdW5jaDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsZXZlbEJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbE9iamVjdGl2ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEh1bGw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdGVsZW1ldHJ5TmF2OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlEb2NrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb3dXaW5kOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHZhbEg6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1ldGFIOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxDOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtZXRhQzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsVzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWV0YVc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1ldGFSOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHZhbEQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRvdEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsRG90OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxBbmdsZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYWJlbEF4WDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGFiZWxBeFk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG51bVg6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG51bVk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVzdWx0S2lja2VyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0RGVzYzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0TWlzc2lvblNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRUb3RhbFNjb3JlOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2I6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMudWlMYXllciA9IHRoaXMuZWwoJ3VpLWxheWVyJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLmVsKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5ID0gdGhpcy5lbCgncmVzdWx0LW92ZXJsYXknKTtcbiAgICB0aGlzLnN0YXR1c1RvYXN0ID0gdGhpcy5lbCgnc3RhdHVzLXRvYXN0Jyk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0ID0gdGhpcy5lbCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5MYXVuY2ggPSB0aGlzLmVsKCdidG4tbGF1bmNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5SZXNldCA9IHRoaXMuZWwoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IHRoaXMuZWwoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5OZXh0ID0gdGhpcy5lbCgnYnRuLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlcGxheSA9IHRoaXMuZWwoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubGV2ZWxCYWRnZSA9IHRoaXMuZWwoJ2h1ZC1sZXZlbC1iYWRnZScpO1xuICAgIHRoaXMubGV2ZWxUaXRsZSA9IHRoaXMuZWwoJ2h1ZC1sZXZlbC10aXRsZScpO1xuICAgIHRoaXMubGV2ZWxPYmplY3RpdmUgPSB0aGlzLmVsKCdodWQtbGV2ZWwtb2JqZWN0aXZlJyk7XG4gICAgdGhpcy5odWRTY29yZSA9IHRoaXMuZWwoJ2h1ZC1zY29yZScpO1xuICAgIHRoaXMuaHVkSHVsbCA9IHRoaXMuZWwoJ2h1ZC1odWxsJyk7XG5cbiAgICB0aGlzLnRlbGVtZXRyeU5hdiA9IHRoaXMuZWwoJ3RlbGVtZXRyeS1uYXYnKTtcbiAgICB0aGlzLnRlbGVtZXRyeURvY2sgPSB0aGlzLmVsKCd0ZWxlbWV0cnktZG9jaycpO1xuICAgIHRoaXMucm93V2luZCA9IHRoaXMuZWwoJ3Jvdy13aW5kJyk7XG5cbiAgICB0aGlzLnZhbEggPSB0aGlzLmVsKCd2YWwtaCcpO1xuICAgIHRoaXMubWV0YUggPSB0aGlzLmVsKCdtZXRhLWgnKTtcbiAgICB0aGlzLnZhbEMgPSB0aGlzLmVsKCd2YWwtYycpO1xuICAgIHRoaXMubWV0YUMgPSB0aGlzLmVsKCdtZXRhLWMnKTtcbiAgICB0aGlzLnZhbFcgPSB0aGlzLmVsKCd2YWwtdycpO1xuICAgIHRoaXMubWV0YVcgPSB0aGlzLmVsKCdtZXRhLXcnKTtcbiAgICB0aGlzLnZhbFIgPSB0aGlzLmVsKCd2YWwtcicpO1xuICAgIHRoaXMubWV0YVIgPSB0aGlzLmVsKCdtZXRhLXInKTtcblxuICAgIHRoaXMudmFsRCA9IHRoaXMuZWwoJ3ZhbC1kJyk7XG4gICAgdGhpcy52YWxUID0gdGhpcy5lbCgndmFsLXQnKTtcbiAgICB0aGlzLmRvdEJhbm5lciA9IHRoaXMuZWwoJ2RvdC1iYW5uZXInKTtcbiAgICB0aGlzLnZhbERvdCA9IHRoaXMuZWwoJ3ZhbC1kb3QnKTtcbiAgICB0aGlzLnZhbEFuZ2xlID0gdGhpcy5lbCgndmFsLWFuZ2xlJyk7XG5cbiAgICB0aGlzLmxhYmVsQXhYID0gdGhpcy5lbCgnbGFiZWwtYXgteCcpO1xuICAgIHRoaXMubGFiZWxBeFkgPSB0aGlzLmVsKCdsYWJlbC1heC15Jyk7XG4gICAgdGhpcy5udW1YID0gdGhpcy5lbCgnbnVtLXgnKTtcbiAgICB0aGlzLm51bVkgPSB0aGlzLmVsKCdudW0teScpO1xuXG4gICAgdGhpcy5yZXN1bHRLaWNrZXIgPSB0aGlzLmVsKCdyZXN1bHQta2lja2VyJyk7XG4gICAgdGhpcy5yZXN1bHRUaXRsZSA9IHRoaXMuZWwoJ3Jlc3VsdC10aXRsZScpO1xuICAgIHRoaXMucmVzdWx0RGVzYyA9IHRoaXMuZWwoJ3Jlc3VsdC1kZXNjJyk7XG4gICAgdGhpcy5yZXN1bHRNaXNzaW9uU2NvcmUgPSB0aGlzLmVsKCdyZXN1bHQtbWlzc2lvbi1zY29yZScpO1xuICAgIHRoaXMucmVzdWx0VG90YWxTY29yZSA9IHRoaXMuZWwoJ3Jlc3VsdC10b3RhbC1zY29yZScpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGVsKGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIW5vZGUpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBIVUQgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gbm9kZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkxhdW5jaCgpKTtcbiAgICB0aGlzLmJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlc2V0KCkpO1xuICAgIHRoaXMuYnRuTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25OZXh0TWlzc2lvbigpKTtcbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXBsYXlNaXNzaW9uKCkpO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbCgnYnRuLXgtZGVjJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RlcEF4aXMoJ3gnLCAtMC41KSk7XG4gICAgdGhpcy5lbCgnYnRuLXgtaW5jJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RlcEF4aXMoJ3gnLCAwLjUpKTtcbiAgICB0aGlzLmVsKCdidG4teS1kZWMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGVwQXhpcygneScsIC0wLjUpKTtcbiAgICB0aGlzLmVsKCdidG4teS1pbmMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGVwQXhpcygneScsIDAuNSkpO1xuICB9XG5cbiAgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICB9XG5cbiAgc2V0TXV0ZUxhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93TWlzc2lvblJlc3VsdChvcHRzOiB7XG4gICAga2lja2VyOiBzdHJpbmc7XG4gICAgdGl0bGU6IHN0cmluZztcbiAgICBkZXNjOiBzdHJpbmc7XG4gICAgbWlzc2lvblNjb3JlOiBudW1iZXI7XG4gICAgdG90YWxTY29yZTogbnVtYmVyO1xuICAgIGhhc05leHQ6IGJvb2xlYW47XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdEtpY2tlci50ZXh0Q29udGVudCA9IG9wdHMua2lja2VyO1xuICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSBvcHRzLnRpdGxlO1xuICAgIHRoaXMucmVzdWx0RGVzYy50ZXh0Q29udGVudCA9IG9wdHMuZGVzYztcbiAgICB0aGlzLnJlc3VsdE1pc3Npb25TY29yZS50ZXh0Q29udGVudCA9IGArJHtvcHRzLm1pc3Npb25TY29yZX1gO1xuICAgIHRoaXMucmVzdWx0VG90YWxTY29yZS50ZXh0Q29udGVudCA9IGAke29wdHMudG90YWxTY29yZX1gO1xuICAgIHRoaXMuYnRuTmV4dC50ZXh0Q29udGVudCA9IG9wdHMuaGFzTmV4dCA/ICdOZXh0IE1pc3Npb24nIDogJ1BsYXkgQWdhaW4nO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGR1cmF0aW9uTXMgPSAyNDAwKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0dXNUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5zdGF0dXNUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnN0YXR1c1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICB1cGRhdGVUZWxlbWV0cnkoc25hcDogVGVsZW1ldHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsQmFkZ2UudGV4dENvbnRlbnQgPSBgTFZMICR7c25hcC5sZXZlbEluZGV4ICsgMX0gLyAke3NuYXAubGV2ZWxDb3VudH1gO1xuICAgIHRoaXMubGV2ZWxUaXRsZS50ZXh0Q29udGVudCA9IHNuYXAubGV2ZWxUaXRsZTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZX1gO1xuICAgIHRoaXMuaHVkSHVsbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc25hcC5odWxsUGN0KX0lYDtcbiAgICB0aGlzLmh1ZEh1bGwuc3R5bGUuY29sb3IgPVxuICAgICAgc25hcC5odWxsUGN0ID4gNjUgPyAndmFyKC0tZW1lcmFsZCknIDogc25hcC5odWxsUGN0ID4gMzUgPyAndmFyKC0tZ29sZCknIDogJ3ZhcigtLWNvcmFsKSc7XG5cbiAgICBjb25zdCBpc0RvY2sgPSBzbmFwLnBoYXNlID09PSAnZG9ja2luZycgfHwgc25hcC5waGFzZSA9PT0gJ2RvY2tfYW5pbSc7XG4gICAgdGhpcy50ZWxlbWV0cnlOYXYuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNEb2NrKTtcbiAgICB0aGlzLnRlbGVtZXRyeURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzRG9jayk7XG5cbiAgICBpZiAoaXNEb2NrICYmIHNuYXAuZG9ja1dhbGwgJiYgc25hcC50aHJ1c3Rlcikge1xuICAgICAgdGhpcy5sZXZlbE9iamVjdGl2ZS50ZXh0Q29udGVudCA9XG4gICAgICAgICdEb2NraW5nIFBoYXNlOiBEcmFnIGdvbGQgVGhydXN0ZXIgVCBzbyBUIFx1MDBCNyBEID0gMCAoc3RyaWN0bHkgOTBcdTAwQjAgaW50byBwaWVyKSc7XG4gICAgICB0aGlzLnZhbEQudGV4dENvbnRlbnQgPSBmbXRWZWMoc25hcC5kb2NrV2FsbCk7XG4gICAgICB0aGlzLnZhbFQudGV4dENvbnRlbnQgPSBmbXRWZWMoc25hcC50aHJ1c3Rlcik7XG4gICAgICB0aGlzLnZhbERvdC50ZXh0Q29udGVudCA9IGBUIFx1MDBCNyBEID0gJHtmbXROdW0oc25hcC5kb3RQcm9kdWN0KX1gO1xuICAgICAgdGhpcy52YWxBbmdsZS50ZXh0Q29udGVudCA9IGBcdTAzQjggPSAke3NuYXAuZG9ja0FuZ2xlRGVnLnRvRml4ZWQoMSl9XHUwMEIwYDtcbiAgICAgIHRoaXMuZG90QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ3BlcmZlY3QnLCBzbmFwLmlzRXhhY3RQZXJwZW5kaWN1bGFyKTtcblxuICAgICAgdGhpcy5sYWJlbEF4WC50ZXh0Q29udGVudCA9ICd0eCc7XG4gICAgICB0aGlzLmxhYmVsQXhZLnRleHRDb250ZW50ID0gJ3R5JztcbiAgICAgIHRoaXMubnVtWC50ZXh0Q29udGVudCA9IGZtdE51bShzbmFwLnRocnVzdGVyLngpO1xuICAgICAgdGhpcy5udW1ZLnRleHRDb250ZW50ID0gZm10TnVtKHNuYXAudGhydXN0ZXIueSk7XG5cbiAgICAgIHRoaXMuYnRuTGF1bmNoLnRleHRDb250ZW50ID0gc25hcC5waGFzZSA9PT0gJ2RvY2tfYW5pbScgPyAnRG9ja2luZy4uLicgOiAnRmlyZSBUaHJ1c3RlcnMnO1xuICAgICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LmFkZCgnZG9jay1tb2RlJyk7XG4gICAgICB0aGlzLmJ0bkxhdW5jaC5kaXNhYmxlZCA9IHNuYXAucGhhc2UgPT09ICdkb2NrX2FuaW0nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxldmVsT2JqZWN0aXZlLnRleHRDb250ZW50ID0gc25hcC5vYmplY3RpdmU7XG4gICAgICB0aGlzLnZhbEgudGV4dENvbnRlbnQgPSBmbXRWZWMoc25hcC5oZWFkaW5nKTtcbiAgICAgIHRoaXMubWV0YUgudGV4dENvbnRlbnQgPSBgfEh8PSR7Zm10TnVtKG1hZyhzbmFwLmhlYWRpbmcpKX0gICR7TWF0aC5yb3VuZChhbmdsZURlZyhzbmFwLmhlYWRpbmcpKX1cdTAwQjBgO1xuXG4gICAgICB0aGlzLnZhbEMudGV4dENvbnRlbnQgPSBmbXRWZWMoc25hcC5jdXJyZW50KTtcbiAgICAgIHRoaXMubWV0YUMudGV4dENvbnRlbnQgPSBgfEN8PSR7Zm10TnVtKG1hZyhzbmFwLmN1cnJlbnQpKX0gICR7TWF0aC5yb3VuZChhbmdsZURlZyhzbmFwLmN1cnJlbnQpKX1cdTAwQjBgO1xuXG4gICAgICBjb25zdCBoYXNXaW5kID0gbWFnKHNuYXAud2luZCkgPiAwLjAxO1xuICAgICAgdGhpcy5yb3dXaW5kLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFoYXNXaW5kKTtcbiAgICAgIGlmIChoYXNXaW5kKSB7XG4gICAgICAgIHRoaXMudmFsVy50ZXh0Q29udGVudCA9IGZtdFZlYyhzbmFwLndpbmQpO1xuICAgICAgICB0aGlzLm1ldGFXLnRleHRDb250ZW50ID0gYHxXfD0ke2ZtdE51bShtYWcoc25hcC53aW5kKSl9ICAke01hdGgucm91bmQoYW5nbGVEZWcoc25hcC53aW5kKSl9XHUwMEIwYDtcbiAgICAgIH1cblxuICAgICAgdGhpcy52YWxSLnRleHRDb250ZW50ID0gZm10VmVjKHNuYXAucmVzdWx0YW50KTtcbiAgICAgIHRoaXMubWV0YVIudGV4dENvbnRlbnQgPSBgfFJ8PSR7Zm10TnVtKG1hZyhzbmFwLnJlc3VsdGFudCkpfSAgJHtNYXRoLnJvdW5kKGFuZ2xlRGVnKHNuYXAucmVzdWx0YW50KSl9XHUwMEIwYDtcblxuICAgICAgdGhpcy5sYWJlbEF4WC50ZXh0Q29udGVudCA9ICdoeCc7XG4gICAgICB0aGlzLmxhYmVsQXhZLnRleHRDb250ZW50ID0gJ2h5JztcbiAgICAgIHRoaXMubnVtWC50ZXh0Q29udGVudCA9IGZtdE51bShzbmFwLmhlYWRpbmcueCk7XG4gICAgICB0aGlzLm51bVkudGV4dENvbnRlbnQgPSBmbXROdW0oc25hcC5oZWFkaW5nLnkpO1xuXG4gICAgICB0aGlzLmJ0bkxhdW5jaC5jbGFzc0xpc3QucmVtb3ZlKCdkb2NrLW1vZGUnKTtcbiAgICAgIGlmIChzbmFwLnBoYXNlID09PSAnc2FpbGluZycpIHtcbiAgICAgICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSAnU2FpbGluZy4uLic7XG4gICAgICAgIHRoaXMuYnRuTGF1bmNoLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2ZhaWxlZCcpIHtcbiAgICAgICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSAnUmV0cnknO1xuICAgICAgICB0aGlzLmJ0bkxhdW5jaC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSAnTGF1bmNoJztcbiAgICAgICAgdGhpcy5idG5MYXVuY2guZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxTQUF3QjtBQUFBLElBQ25DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixVQUFVLEVBQUUsR0FBRyxJQUFJLEdBQUcsR0FBRztBQUFBO0FBQUEsTUFFekIsZ0JBQWdCLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQzdCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHO0FBQUEsTUFDdkIsTUFBTSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUNuQixPQUFPLENBQUMsRUFBRSxJQUFJLE1BQU0sR0FBRyxHQUFHLEdBQUcsR0FBRyxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQzlDLFFBQVEsQ0FBQztBQUFBLE1BQ1QsWUFBWSxDQUFDO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVUsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHO0FBQUEsTUFDekIsZ0JBQWdCLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQzdCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHO0FBQUEsTUFDdkIsTUFBTSxFQUFFLEdBQUcsSUFBSSxHQUFHLEdBQUc7QUFBQSxNQUNyQixPQUFPLENBQUMsRUFBRSxJQUFJLE1BQU0sR0FBRyxHQUFHLEdBQUcsR0FBRyxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQzlDLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxLQUFLLEdBQUcsTUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNoQyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUssUUFBUSxLQUFLO0FBQUEsTUFDbEM7QUFBQSxNQUNBLFlBQVksQ0FBQztBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixVQUFVLEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUFBLE1BQ3hCLGdCQUFnQixFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUc7QUFBQSxNQUM5QixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3RCLE1BQU0sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDbkIsT0FBTztBQUFBLFFBQ0wsRUFBRSxJQUFJLE1BQU0sR0FBRyxJQUFJLEdBQUcsSUFBSSxRQUFRLEtBQUs7QUFBQSxRQUN2QyxFQUFFLElBQUksTUFBTSxHQUFHLEdBQUcsR0FBRyxJQUFJLFFBQVEsS0FBSztBQUFBLE1BQ3hDO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssUUFBUSxNQUFNLE9BQU8sRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUM1RCxFQUFFLEdBQUcsTUFBTSxHQUFHLE1BQU0sUUFBUSxLQUFLO0FBQUEsTUFDbkM7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSyxRQUFRLE1BQU0sVUFBVSxLQUFLLFdBQVcsS0FBSztBQUFBLE1BQ2xFO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVUsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHO0FBQUEsTUFDekIsZ0JBQWdCLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQzdCLFNBQVMsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHO0FBQUEsTUFDeEIsTUFBTSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUNuQixPQUFPLENBQUM7QUFBQSxNQUNSLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSyxRQUFRLEtBQUs7QUFBQSxRQUNoQyxFQUFFLEdBQUcsS0FBSyxHQUFHLE1BQU0sUUFBUSxLQUFLO0FBQUEsTUFDbEM7QUFBQSxNQUNBLFlBQVksQ0FBQztBQUFBLE1BQ2IsTUFBTTtBQUFBLFFBQ0osT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsWUFBWTtBQUFBLFFBQ1osU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUN0QixZQUFZLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUFBLFFBQzlCLGlCQUFpQixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUNoQztBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixVQUFVLEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUFBLE1BQ3hCLGdCQUFnQixFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUc7QUFBQSxNQUM5QixTQUFTLEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUFBLE1BQ3ZCLE1BQU0sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDbkIsT0FBTyxDQUFDLEVBQUUsSUFBSSxNQUFNLEdBQUcsSUFBSSxHQUFHLEdBQUcsUUFBUSxLQUFLLENBQUM7QUFBQSxNQUMvQyxRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLE1BQU0sUUFBUSxHQUFLLE9BQU8sRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUM1RCxFQUFFLEdBQUcsS0FBSyxHQUFHLE1BQU0sUUFBUSxFQUFJO0FBQUEsTUFDakM7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLEVBQUUsR0FBRyxJQUFNLEdBQUcsS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLLFdBQVcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLLFdBQVcsTUFBTTtBQUFBLE1BQ2pFO0FBQUEsTUFDQSxNQUFNO0FBQUEsUUFDSixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxZQUFZO0FBQUEsUUFDWixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRztBQUFBLFFBQ3ZCLFlBQVksRUFBRSxHQUFHLE9BQU8sR0FBRyxNQUFNO0FBQUEsUUFDakMsaUJBQWlCLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRztBQUFBLE1BQ2pDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3ZHTyxXQUFTLElBQUksR0FBUyxHQUFlO0FBQzFDLFdBQU8sRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLEdBQUcsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO0FBQUEsRUFDdEM7QUFFTyxXQUFTLElBQUksR0FBUyxHQUFlO0FBQzFDLFdBQU8sRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLEdBQUcsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO0FBQUEsRUFDdEM7QUFFTyxXQUFTLE1BQU0sR0FBUyxHQUFpQjtBQUM5QyxXQUFPLEVBQUUsR0FBRyxFQUFFLElBQUksR0FBRyxHQUFHLEVBQUUsSUFBSSxFQUFFO0FBQUEsRUFDbEM7QUFFTyxXQUFTLElBQUksR0FBaUI7QUFDbkMsV0FBTyxLQUFLLE1BQU0sRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLEVBQzVCO0FBRU8sV0FBUyxVQUFVLEdBQWU7QUFDdkMsVUFBTSxJQUFJLElBQUksQ0FBQztBQUNmLFFBQUksSUFBSSxLQUFNLFFBQU8sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQ2xDLFdBQU8sRUFBRSxHQUFHLEVBQUUsSUFBSSxHQUFHLEdBQUcsRUFBRSxJQUFJLEVBQUU7QUFBQSxFQUNsQztBQUVPLFdBQVMsSUFBSSxHQUFTLEdBQWlCO0FBQzVDLFdBQU8sRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRTtBQUFBLEVBQzdCO0FBRU8sV0FBUyxTQUFTLEdBQWlCO0FBQ3hDLFdBQVEsS0FBSyxNQUFNLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxNQUFPLEtBQUs7QUFBQSxFQUM3QztBQUVPLFdBQVMsZ0JBQWdCLEdBQVMsR0FBaUI7QUFDeEQsVUFBTSxLQUFLLElBQUksQ0FBQztBQUNoQixVQUFNLEtBQUssSUFBSSxDQUFDO0FBQ2hCLFFBQUksS0FBSyxRQUFRLEtBQUssS0FBTSxRQUFPO0FBQ25DLFVBQU0sV0FBVyxNQUFNLElBQUksR0FBRyxDQUFDLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQztBQUNuRCxXQUFRLEtBQUssS0FBSyxRQUFRLElBQUksTUFBTyxLQUFLO0FBQUEsRUFDNUM7QUFFTyxXQUFTLE1BQU0sS0FBYSxLQUFhLEtBQXFCO0FBQ25FLFdBQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssR0FBRyxDQUFDO0FBQUEsRUFDekM7QUFFTyxXQUFTLFNBQVMsS0FBcUI7QUFDNUMsV0FBTyxLQUFLLE1BQU0sTUFBTSxDQUFDLElBQUk7QUFBQSxFQUMvQjtBQUVPLFdBQVMsT0FBTyxLQUFxQjtBQUMxQyxVQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsSUFBSSxPQUFRLElBQUk7QUFDMUMsV0FBTyxNQUFNLFFBQVEsQ0FBQztBQUFBLEVBQ3hCO0FBRU8sV0FBUyxPQUFPLEdBQWlCO0FBQ3RDLFdBQU8sSUFBSSxPQUFPLEVBQUUsQ0FBQyxDQUFDLEtBQUssT0FBTyxFQUFFLENBQUMsQ0FBQztBQUFBLEVBQ3hDOzs7QUNLQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDeEZBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2hiQSxNQUFNLGtCQUFOLE1BQXNCO0FBQUEsSUFDWjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBRXJCLGNBQWM7QUFDWixXQUFLLE1BQU0sWUFBWTtBQUFBLFFBQ3JCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFNLE9BQXNCO0FBQzFCLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFlBQU0sS0FBSyxJQUFJLEtBQUs7QUFBQSxRQUNsQixLQUFLO0FBQUEsUUFDTCxNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxXQUFXO0FBQUEsUUFDWCxNQUFNO0FBQUEsTUFDUixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFdBQUssSUFBSSxPQUFPO0FBQ2hCLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssSUFBSSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDbkU7QUFBQSxJQUNGO0FBQUEsSUFFQSxLQUFLLEtBQWMsT0FBTyxHQUFXO0FBQ25DLFdBQUssSUFBSSxRQUFRLEtBQUs7QUFBQSxRQUNwQjtBQUFBLFFBQ0EsUUFBUSxRQUFRLFNBQVMsT0FBTztBQUFBLFFBQ2hDLFVBQVUsUUFBUSxTQUFTLEtBQUs7QUFBQSxNQUNsQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsYUFBc0I7QUFDcEIsV0FBSyxJQUFJLFdBQVc7QUFDcEIsYUFBTyxLQUFLLElBQUksUUFBUTtBQUFBLElBQzFCO0FBQUEsSUFFQSxVQUFtQjtBQUNqQixhQUFPLEtBQUssSUFBSSxRQUFRO0FBQUEsSUFDMUI7QUFBQSxFQUNGO0FBRU8sTUFBTSxRQUFRLElBQUksZ0JBQWdCOzs7QUxlekMsTUFBTSxlQUFlO0FBQ3JCLE1BQU0sZUFBZTtBQUNyQixNQUFNLGVBQWU7QUFFZCxNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbEM7QUFBQSxJQUVELFNBQXFCO0FBQUEsSUFDckIsUUFBbUI7QUFBQSxJQUNuQixhQUFhO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFFUCxRQUFxQixPQUFPLENBQUM7QUFBQTtBQUFBLElBRzdCLFVBQVU7QUFBQSxJQUNWLFVBQVU7QUFBQSxJQUNWLFlBQVk7QUFBQTtBQUFBLElBR1osVUFBZ0IsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHO0FBQUEsSUFDL0IsVUFBZ0IsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDN0IsZUFBZTtBQUFBO0FBQUEsSUFDZixVQUFnQixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUM3QixXQUFpQixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUM5QixVQUFVO0FBQUEsSUFDVixXQUFXO0FBQUEsSUFDWCxjQUFjO0FBQUEsSUFDZCxvQkFBb0I7QUFBQSxJQUNwQix1QkFBdUI7QUFBQSxJQUN2QixjQUFjO0FBQUEsSUFDZCxlQUFlO0FBQUEsSUFDZixZQUFZO0FBQUEsSUFDWixnQkFBc0IsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDbkMsaUJBQXVCLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLElBQ3BDLHFCQUFxQjtBQUFBLElBQ3JCLG1CQUFtQjtBQUFBO0FBQUEsSUFHbkIsYUFBYTtBQUFBLElBQ2IsY0FBYztBQUFBLElBQ2Qsa0JBQWtCO0FBQUE7QUFBQSxJQUdsQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxhQUE4QztBQUFBLElBRTlDLGFBQXdDLENBQUM7QUFBQSxJQUN6QztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxRQUF1QixDQUFDO0FBQUEsSUFDeEIsYUFBOEIsQ0FBQztBQUFBLElBQy9CLGFBQWlDLENBQUM7QUFBQSxJQUNsQyxVQUEyQixDQUFDO0FBQUEsSUFDNUIsUUFBc0IsQ0FBQztBQUFBLElBRXZCO0FBQUEsSUFlQTtBQUFBLElBRVIsY0FBYztBQUNaLFlBQU0sV0FBVztBQUFBLElBQ25CO0FBQUEsSUFFTyxhQUFhLElBQTBCO0FBQzVDLFdBQUssWUFBWTtBQUFBLElBQ25CO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFdBQUssS0FBSyxNQUFNLGNBQWMsbUNBQW1DO0FBQ2pFLFdBQUssS0FBSyxNQUFNLFlBQVksNkJBQTZCO0FBQ3pELFdBQUssS0FBSyxNQUFNLFFBQVEseUJBQXlCO0FBQ2pELFdBQUssS0FBSyxNQUFNLFVBQVUsMkJBQTJCO0FBQ3JELFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxNQUFNLFFBQVEseUJBQXlCO0FBQUEsSUFDbkQ7QUFBQSxJQUVBLFNBQWU7QUFFYixXQUFLLFFBQVEsQ0FBQztBQUNkLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssVUFBVSxDQUFDO0FBQ2hCLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxhQUFhO0FBRWxCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUdyQixXQUFLLFlBQVksS0FBSyxJQUFJLFdBQVcsSUFBSSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsWUFBWTtBQUN6RSxXQUFLLFVBQVUsU0FBUyxDQUFDO0FBQ3pCLFdBQUssVUFBVSxTQUFTLElBQUk7QUFHNUIsV0FBSyxVQUFVLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQzdDLFdBQUssVUFBVSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUM3QyxXQUFLLFVBQVUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDN0MsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBR2hELFdBQUssYUFBYSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsVUFBVSxFQUFFLFNBQVMsRUFBRTtBQUc5RCxZQUFNLFlBQVksQ0FBQyxXQUE0RDtBQUFBLFFBQzdFLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYO0FBQUEsUUFDQSxpQkFBaUI7QUFBQSxRQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3hCO0FBRUEsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxJQUFJLFVBQVUsU0FBUyxDQUFDLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQ3pGLFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsSUFBSSxVQUFVLFNBQVMsQ0FBQyxFQUFFLFVBQVUsR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUN6RixXQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLElBQUksVUFBVSxTQUFTLENBQUMsRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFDekYsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxJQUFJLFVBQVUsU0FBUyxDQUFDLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQ3pGLFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsSUFBSSxVQUFVLFNBQVMsQ0FBQyxFQUFFLFVBQVUsR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUN6RixXQUFLLFlBQVksS0FBSyxJQUNuQixLQUFLLEdBQUcsR0FBRyxhQUFhLFVBQVUsU0FBUyxDQUFDLEVBQzVDLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRSxFQUNYLFdBQVcsS0FBSztBQUduQixXQUFLLFlBQVk7QUFHakIsV0FBSyxnQkFBZ0IsTUFBTSxLQUFLLGVBQWU7QUFDL0MsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFDMUMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQUEsUUFDN0M7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLGVBQWU7QUFDcEIsV0FBSyxVQUFVLEdBQUcsS0FBSztBQUV2QixXQUFLLFdBQVcsUUFBUTtBQUFBLElBQzFCO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixZQUFJLEtBQUssVUFBVSxjQUFjLEtBQUssVUFBVSxVQUFXO0FBQzNELGNBQU0sa0JBQWtCO0FBRXhCLGNBQU0sV0FDSixLQUFLLFVBQVUsWUFDWCxJQUFJLEtBQUssU0FBUyxLQUFLLFFBQVEsSUFDL0IsSUFBSSxLQUFLLFNBQVMsS0FBSyxPQUFPO0FBQ3BDLGNBQU0sWUFBWSxLQUFLLGNBQWMsUUFBUTtBQUM3QyxjQUFNLE9BQU8sY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxRQUFRLEdBQUcsUUFBUSxHQUFHLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFHeEYsWUFBSSxRQUFRLElBQUk7QUFDZCxlQUFLLGFBQWE7QUFDbEIsZUFBSyx3QkFBd0IsT0FBTztBQUFBLFFBQ3RDLE9BQU87QUFFTCxnQkFBTSxVQUFVLEtBQUssY0FBYyxFQUFFLEdBQUcsUUFBUSxHQUFHLEdBQUcsUUFBUSxFQUFFLENBQUM7QUFDakUsY0FBSSxLQUFLLElBQUksUUFBUSxDQUFDLEtBQUssZUFBZSxPQUFPLEtBQUssSUFBSSxRQUFRLENBQUMsS0FBSyxlQUFlLEtBQUs7QUFDMUYsaUJBQUssYUFBYTtBQUNsQixpQkFBSyx3QkFBd0IsT0FBTztBQUFBLFVBQ3RDO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLENBQUMsS0FBSyxXQUFZO0FBQ3RCLGFBQUssd0JBQXdCLE9BQU87QUFBQSxNQUN0QyxDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxNQUFNO0FBQy9CLGFBQUssYUFBYTtBQUFBLE1BQ3BCLENBQUM7QUFFRCxVQUFJLEtBQUssTUFBTSxVQUFVO0FBQ3ZCLGFBQUssT0FBTztBQUFBLFVBQ1YsSUFBSSxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsRUFBRTtBQUFBLFVBQ2hFLE1BQU0sS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLElBQUk7QUFBQSxVQUNwRSxNQUFNLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxJQUFJO0FBQUEsVUFDcEUsT0FBTyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSztBQUFBLFVBQ3RFLEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxPQUFPLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsVUFDdEUsT0FBTyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSztBQUFBLFVBQ3RFLEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxPQUFPLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsUUFDeEU7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsd0JBQXdCLFNBQXFDO0FBQ25FLFlBQU0sVUFBVSxLQUFLLGNBQWMsRUFBRSxHQUFHLFFBQVEsR0FBRyxHQUFHLFFBQVEsRUFBRSxDQUFDO0FBQ2pFLFlBQU0sTUFBTSxJQUFJLFNBQVMsS0FBSyxPQUFPO0FBQ3JDLFlBQU0sVUFBZ0I7QUFBQSxRQUNwQixHQUFHLE1BQU0sU0FBUyxJQUFJLENBQUMsR0FBRyxDQUFDLGNBQWMsWUFBWTtBQUFBLFFBQ3JELEdBQUcsTUFBTSxTQUFTLElBQUksQ0FBQyxHQUFHLENBQUMsY0FBYyxZQUFZO0FBQUEsTUFDdkQ7QUFDQSxVQUFJLElBQUksT0FBTyxJQUFJLElBQUs7QUFFeEIsWUFBTSxVQUFVLEdBQUcsUUFBUSxDQUFDLElBQUksUUFBUSxDQUFDO0FBQ3pDLFVBQUksWUFBWSxLQUFLLGFBQWE7QUFDaEMsYUFBSyxjQUFjO0FBQ25CLGNBQU0sS0FBSyxNQUFNO0FBQUEsTUFDbkI7QUFFQSxVQUFJLEtBQUssVUFBVSxXQUFXO0FBQzVCLGFBQUssV0FBVztBQUFBLE1BQ2xCLFdBQVcsS0FBSyxVQUFVLFlBQVk7QUFDcEMsYUFBSyxVQUFVO0FBQ2YsYUFBSyxlQUFlLEtBQUssTUFBTSxDQUFDLEtBQUssUUFBUSxHQUFHLEtBQUssUUFBUSxDQUFDO0FBQUEsTUFDaEU7QUFDQSxXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUVyQixXQUFLLFVBQVUsWUFBWSxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQzNDLFdBQUssVUFBVSxRQUFRLEdBQUcsQ0FBQztBQUczQixZQUFNLGFBQWEsSUFBSSxNQUFNLEtBQUs7QUFDbEMsWUFBTSxnQkFBZ0IsSUFBSSxNQUFNLEtBQUs7QUFDckMsWUFBTSxjQUFjO0FBRXBCLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLGNBQWMsQ0FBQztBQUNoRCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxhQUFhLGFBQWE7QUFFM0QsV0FBSyxZQUFZLEtBQUssSUFBSSxVQUFVLGVBQWUsSUFBSSxVQUFVLGVBQWUsRUFBRTtBQUNsRixXQUFLLFVBQVUsSUFBSTtBQUNuQixXQUFLLFVBQVUsYUFBYSxTQUFTO0FBRXJDLFdBQUssWUFBWTtBQUNqQixXQUFLLHFCQUFxQjtBQUFBLElBQzVCO0FBQUEsSUFFTyxjQUFjLEdBQWU7QUFDbEMsYUFBTztBQUFBLFFBQ0wsR0FBRyxLQUFLLFVBQVUsRUFBRSxJQUFJLEtBQUs7QUFBQSxRQUM3QixHQUFHLEtBQUssVUFBVSxFQUFFLElBQUksS0FBSztBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUFBLElBRU8sY0FBYyxHQUFlO0FBQ2xDLGFBQU87QUFBQSxRQUNMLElBQUksRUFBRSxJQUFJLEtBQUssV0FBVyxLQUFLO0FBQUEsUUFDL0IsSUFBSSxLQUFLLFVBQVUsRUFBRSxLQUFLLEtBQUs7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFdBQUssUUFBUSxNQUFNO0FBQ25CLGlCQUFXLE9BQU8sS0FBSyxXQUFZLEtBQUksUUFBUTtBQUMvQyxXQUFLLGFBQWEsQ0FBQztBQUVuQixZQUFNLE9BQU8sS0FBSyxjQUFjLEVBQUUsR0FBRyxDQUFDLGNBQWMsR0FBRyxFQUFFLENBQUMsRUFBRTtBQUM1RCxZQUFNLFFBQVEsS0FBSyxjQUFjLEVBQUUsR0FBRyxjQUFjLEdBQUcsRUFBRSxDQUFDLEVBQUU7QUFDNUQsWUFBTSxNQUFNLEtBQUssY0FBYyxFQUFFLEdBQUcsR0FBRyxHQUFHLGFBQWEsQ0FBQyxFQUFFO0FBQzFELFlBQU0sU0FBUyxLQUFLLGNBQWMsRUFBRSxHQUFHLEdBQUcsR0FBRyxDQUFDLGFBQWEsQ0FBQyxFQUFFO0FBRzlELFdBQUssUUFBUSxVQUFVLFFBQVUsSUFBSTtBQUNyQyxXQUFLLFFBQVEsU0FBUyxNQUFNLEtBQUssUUFBUSxNQUFNLFNBQVMsR0FBRztBQUczRCxXQUFLLFFBQVEsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUN4QyxlQUFTLEtBQUssQ0FBQyxjQUFjLE1BQU0sY0FBYyxNQUFNO0FBQ3JELGNBQU0sS0FBSyxLQUFLLGNBQWMsRUFBRSxHQUFHLElBQUksR0FBRyxFQUFFLENBQUMsRUFBRTtBQUMvQyxhQUFLLFFBQVEsWUFBWSxJQUFJLEtBQUssSUFBSSxNQUFNO0FBQUEsTUFDOUM7QUFDQSxlQUFTLEtBQUssQ0FBQyxjQUFjLE1BQU0sY0FBYyxNQUFNO0FBQ3JELGNBQU0sS0FBSyxLQUFLLGNBQWMsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUMsRUFBRTtBQUMvQyxhQUFLLFFBQVEsWUFBWSxNQUFNLElBQUksT0FBTyxFQUFFO0FBQUEsTUFDOUM7QUFHQSxXQUFLLFFBQVEsVUFBVSxLQUFLLFNBQVUsSUFBSTtBQUMxQyxXQUFLLFFBQVEsWUFBWSxNQUFNLEtBQUssU0FBUyxPQUFPLEtBQUssT0FBTztBQUNoRSxXQUFLLFFBQVEsWUFBWSxLQUFLLFNBQVMsS0FBSyxLQUFLLFNBQVMsTUFBTTtBQUdoRSxXQUFLLFFBQVEsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUN4QyxXQUFLLFFBQVEsV0FBVyxNQUFNLEtBQUssUUFBUSxNQUFNLFNBQVMsR0FBRztBQUU3RCxZQUFNLFlBQXFEO0FBQUEsUUFDekQsWUFBWTtBQUFBLFFBQ1osVUFBVSxLQUFLLFlBQVksS0FBSyxTQUFTO0FBQUEsUUFDekMsT0FBTztBQUFBLE1BQ1Q7QUFFQSxlQUFTLEtBQUssQ0FBQyxjQUFjLE1BQU0sY0FBYyxNQUFNLEdBQUc7QUFDeEQsWUFBSSxPQUFPLEVBQUc7QUFDZCxjQUFNLElBQUksS0FBSyxjQUFjLEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRSxDQUFDO0FBQzVDLGNBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxFQUFFLEdBQUcsS0FBSyxVQUFVLEdBQUcsR0FBRyxFQUFFLElBQUksU0FBUyxFQUM5QyxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLElBQUksRUFDYixTQUFTLENBQUM7QUFDYixhQUFLLFdBQVcsS0FBSyxDQUFDO0FBQUEsTUFDeEI7QUFDQSxlQUFTLEtBQUssQ0FBQyxjQUFjLE1BQU0sY0FBYyxNQUFNLEdBQUc7QUFDeEQsWUFBSSxPQUFPLEVBQUc7QUFDZCxjQUFNLElBQUksS0FBSyxjQUFjLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQzVDLGNBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxLQUFLLFVBQVUsR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLElBQUksU0FBUyxFQUM5QyxVQUFVLEdBQUcsR0FBRyxFQUNoQixTQUFTLElBQUksRUFDYixTQUFTLENBQUM7QUFDYixhQUFLLFdBQVcsS0FBSyxDQUFDO0FBQUEsTUFDeEI7QUFHQSxXQUFLLFdBQVc7QUFBQSxRQUNkLEtBQUssSUFDRixLQUFLLFFBQVEsR0FBRyxLQUFLLFVBQVUsSUFBSSxNQUFNLFNBQVMsRUFDbEQsVUFBVSxHQUFHLEdBQUcsRUFDaEIsU0FBUyxJQUFJLEVBQ2IsU0FBUyxDQUFDO0FBQUEsUUFDYixLQUFLLElBQ0YsS0FBSyxLQUFLLFVBQVUsSUFBSSxNQUFNLEdBQUcsTUFBTSxTQUFTLEVBQ2hELFVBQVUsR0FBRyxHQUFHLEVBQ2hCLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixZQUFNLGtCQUFrQjtBQUN4QixXQUFLLFNBQVM7QUFDZCxXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFDYixXQUFLLFVBQVUsR0FBRyxJQUFJO0FBQUEsSUFDeEI7QUFBQSxJQUVPLFVBQVUsT0FBZSxXQUFXLE1BQVk7QUFDckQsV0FBSyxhQUFhLE1BQU0sT0FBTyxHQUFHLE9BQU8sU0FBUyxDQUFDO0FBQ25ELFdBQUssUUFBUSxPQUFPLEtBQUssVUFBVTtBQUNuQyxXQUFLLFFBQVE7QUFDYixXQUFLLFVBQVUsRUFBRSxHQUFHLEtBQUssTUFBTSxTQUFTO0FBQ3hDLFdBQUssVUFBVSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDNUIsV0FBSyxVQUFVLEVBQUUsR0FBRyxLQUFLLE1BQU0sZUFBZTtBQUM5QyxXQUFLLGVBQWUsS0FBSyxNQUFNLENBQUMsS0FBSyxRQUFRLEdBQUcsS0FBSyxRQUFRLENBQUM7QUFDOUQsV0FBSyxXQUFXLEtBQUssTUFBTSxPQUFPLEVBQUUsR0FBRyxLQUFLLE1BQU0sS0FBSyxnQkFBZ0IsSUFBSSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDeEYsV0FBSyxVQUFVO0FBQ2YsV0FBSyxXQUFXO0FBQ2hCLFdBQUssY0FBYztBQUNuQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxhQUFhO0FBQ2xCLFdBQUssVUFBVSxXQUFXLEtBQUs7QUFFL0IsV0FBSyxrQkFBa0I7QUFHdkIsaUJBQVcsTUFBTSxLQUFLLE1BQU0sWUFBWTtBQUN0QyxjQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFdBQVcsRUFBRSxTQUFTLENBQUMsRUFBRSxTQUFTLElBQUk7QUFDMUUsYUFBSyxXQUFXLEtBQUssRUFBRSxHQUFHLElBQUksT0FBTyxDQUFDO0FBQUEsTUFDeEM7QUFHQSxpQkFBVyxLQUFLLEtBQUssTUFBTSxRQUFRO0FBQ2pDLGNBQU0sU0FBUyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsUUFBUSxFQUFFLFNBQVMsQ0FBQztBQUN4RCxhQUFLLFdBQVcsS0FBSztBQUFBLFVBQ25CLE9BQU8sRUFBRTtBQUFBLFVBQ1QsT0FBTyxFQUFFO0FBQUEsVUFDVCxHQUFHLEVBQUU7QUFBQSxVQUNMLEdBQUcsRUFBRTtBQUFBLFVBQ0wsUUFBUSxFQUFFO0FBQUEsVUFDVixPQUFPLEVBQUUsUUFBUSxFQUFFLEdBQUcsRUFBRSxNQUFNLElBQUksRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsVUFDL0M7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBR0EsaUJBQVcsS0FBSyxLQUFLLE1BQU0sT0FBTztBQUNoQyxjQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLE1BQU0sRUFBRSxTQUFTLENBQUM7QUFDdEQsYUFBSyxNQUFNLEtBQUssRUFBRSxHQUFHLEdBQUcsS0FBSyxPQUFPLE9BQU8sQ0FBQztBQUFBLE1BQzlDO0FBR0EsVUFBSSxLQUFLLE1BQU0sTUFBTTtBQUNuQixhQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLE1BQU0sRUFBRSxTQUFTLENBQUM7QUFBQSxNQUMzRDtBQUdBLFdBQUssWUFBWTtBQUNqQixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGNBQWM7QUFFbkIsVUFBSSxZQUFZLEtBQUssV0FBVyxXQUFXO0FBQ3pDLGFBQUssV0FBVyxRQUFRLFdBQVcsS0FBSyxNQUFNLEVBQUUsS0FBSyxLQUFLLE1BQU0sS0FBSyxJQUFJLElBQUk7QUFBQSxNQUMvRTtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxpQkFBVyxLQUFLLEtBQUssTUFBTyxHQUFFLE9BQU8sUUFBUTtBQUM3QyxpQkFBVyxLQUFLLEtBQUssV0FBWSxHQUFFLE9BQU8sUUFBUTtBQUNsRCxpQkFBVyxLQUFLLEtBQUssV0FBWSxHQUFFLE9BQU8sUUFBUTtBQUNsRCxVQUFJLEtBQUssWUFBWTtBQUNuQixhQUFLLFdBQVcsUUFBUTtBQUN4QixhQUFLLGFBQWE7QUFBQSxNQUNwQjtBQUNBLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxhQUFhLENBQUM7QUFBQSxJQUNyQjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxVQUFVLENBQUM7QUFDaEIsWUFBTSxhQUFhLElBQUksS0FBSyxNQUFNLE9BQU8sSUFBSTtBQUM3QyxZQUFNLFVBQVUsSUFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJO0FBRXZDLFVBQUksWUFBWTtBQUNkLGlCQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixlQUFLLFFBQVEsS0FBSztBQUFBLFlBQ2hCLEdBQUcsY0FBQUEsUUFBTyxLQUFLLGFBQWEsQ0FBQyxjQUFjLFlBQVk7QUFBQSxZQUN2RCxHQUFHLGNBQUFBLFFBQU8sS0FBSyxhQUFhLENBQUMsY0FBYyxZQUFZO0FBQUEsWUFDdkQsTUFBTSxjQUFBQSxRQUFPLEtBQUssYUFBYSxHQUFHLEdBQUc7QUFBQSxZQUNyQyxTQUFTLGNBQUFBLFFBQU8sS0FBSyxhQUFhLEtBQUssQ0FBRztBQUFBLFlBQzFDLFFBQVEsY0FBQUEsUUFBTyxLQUFLLGFBQWEsS0FBSyxHQUFHO0FBQUEsWUFDekMsUUFBUTtBQUFBLFVBQ1YsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTO0FBQ1gsaUJBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGVBQUssUUFBUSxLQUFLO0FBQUEsWUFDaEIsR0FBRyxjQUFBQSxRQUFPLEtBQUssYUFBYSxDQUFDLGNBQWMsWUFBWTtBQUFBLFlBQ3ZELEdBQUcsY0FBQUEsUUFBTyxLQUFLLGFBQWEsQ0FBQyxjQUFjLFlBQVk7QUFBQSxZQUN2RCxNQUFNLGNBQUFBLFFBQU8sS0FBSyxhQUFhLEdBQUcsR0FBRztBQUFBLFlBQ3JDLFNBQVMsY0FBQUEsUUFBTyxLQUFLLGFBQWEsS0FBSyxHQUFHO0FBQUEsWUFDMUMsUUFBUSxjQUFBQSxRQUFPLEtBQUssYUFBYSxLQUFLLEdBQUc7QUFBQSxZQUN6QyxRQUFRO0FBQUEsVUFDVixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxTQUFTLEtBQUs7QUFHcEIsWUFBTSxhQUFhLEtBQUssY0FBYyxLQUFLLE9BQU87QUFDbEQsV0FBSyxXQUFXLFlBQVksV0FBVyxHQUFHLFdBQVcsQ0FBQztBQUN0RCxZQUFNLGNBQWMsU0FBUztBQUM3QixXQUFLLFdBQVcsU0FBUyxjQUFjLEdBQUc7QUFDMUMsV0FBSyxXQUFXLFlBQVksS0FBSyxZQUFZO0FBRzdDLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGNBQU0sSUFBSSxLQUFLLGNBQWMsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsRUFBRSxDQUFDO0FBQy9DLFVBQUUsT0FBTyxZQUFZLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDN0IsVUFBRSxPQUFPLFNBQVUsRUFBRSxTQUFTLE9BQU8sU0FBVSxHQUFHO0FBQUEsTUFDcEQ7QUFHQSxpQkFBVyxLQUFLLEtBQUssWUFBWTtBQUMvQixjQUFNLElBQUksS0FBSyxjQUFjLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLEVBQUUsQ0FBQztBQUMvQyxVQUFFLE9BQU8sWUFBWSxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQzdCLFVBQUUsT0FBTyxTQUFVLEVBQUUsU0FBUyxPQUFPLFNBQVUsR0FBRztBQUFBLE1BQ3BEO0FBR0EsaUJBQVcsTUFBTSxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLEtBQUssY0FBYyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUM7QUFDakQsV0FBRyxPQUFPLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUM5QixXQUFHLE9BQU8sU0FBVSxHQUFHLFNBQVMsSUFBTSxTQUFVLEdBQUc7QUFBQSxNQUNyRDtBQUdBLFVBQUksS0FBSyxNQUFNLFFBQVEsS0FBSyxZQUFZO0FBQ3RDLGNBQU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsY0FBTSxJQUFJLFVBQVUsR0FBRyxVQUFVO0FBQ2pDLGNBQU0sYUFBYSxJQUFJLEVBQUUsR0FBRyxHQUFHLE9BQU8sR0FBRyxHQUFHLE1BQU0sR0FBRyxNQUFNLEdBQUcsSUFBSSxDQUFDO0FBQ25FLGNBQU0sSUFBSSxLQUFLLGNBQWMsVUFBVTtBQUN2QyxhQUFLLFdBQVcsWUFBWSxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ3BDLGFBQUssV0FBVyxTQUFVLFNBQVMsTUFBTyxHQUFHO0FBRzdDLGNBQU0sa0JBQWtCLEtBQUssTUFBTSxDQUFDLEdBQUcsUUFBUSxHQUFHLEdBQUcsUUFBUSxDQUFDO0FBQzlELGFBQUssV0FBVyxZQUFZLGtCQUFrQixLQUFLLEtBQUssQ0FBQztBQUFBLE1BQzNEO0FBQUEsSUFDRjtBQUFBLElBRU8sZUFBZSxNQUFpQixPQUFxQjtBQUMxRCxVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFVBQUksS0FBSyxVQUFVLGNBQWMsS0FBSyxVQUFVLFVBQVc7QUFDM0QsWUFBTSxrQkFBa0I7QUFFeEIsWUFBTSxTQUFTLEtBQUssVUFBVSxZQUFZLEtBQUssV0FBVyxLQUFLO0FBQy9ELFlBQU0sT0FBYTtBQUFBLFFBQ2pCLEdBQUcsU0FBUyxNQUFNLE1BQU0sU0FBUyxPQUFPLElBQUksS0FBSyxHQUFHLENBQUMsY0FBYyxZQUFZLElBQUksT0FBTztBQUFBLFFBQzFGLEdBQUcsU0FBUyxNQUFNLE1BQU0sU0FBUyxPQUFPLElBQUksS0FBSyxHQUFHLENBQUMsY0FBYyxZQUFZLElBQUksT0FBTztBQUFBLE1BQzVGO0FBQ0EsVUFBSSxJQUFJLElBQUksSUFBSSxLQUFNO0FBRXRCLFVBQUksS0FBSyxVQUFVLFdBQVc7QUFDNUIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsT0FBTztBQUNMLGFBQUssVUFBVTtBQUNmLGFBQUssZUFBZSxLQUFLLE1BQU0sQ0FBQyxLQUFLLFFBQVEsR0FBRyxLQUFLLFFBQVEsQ0FBQztBQUFBLE1BQ2hFO0FBQ0EsWUFBTSxLQUFLLE1BQU07QUFDakIsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVPLFdBQVcsR0FBVyxHQUFpQjtBQUM1QyxXQUFLLFVBQVU7QUFBQSxRQUNiLEdBQUcsTUFBTSxHQUFHLENBQUMsY0FBYyxZQUFZO0FBQUEsUUFDdkMsR0FBRyxNQUFNLEdBQUcsQ0FBQyxjQUFjLFlBQVk7QUFBQSxNQUN6QztBQUNBLFdBQUssZUFBZSxLQUFLLE1BQU0sQ0FBQyxLQUFLLFFBQVEsR0FBRyxLQUFLLFFBQVEsQ0FBQztBQUM5RCxXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRU8sWUFBWSxHQUFXLEdBQWlCO0FBQzdDLFdBQUssV0FBVztBQUFBLFFBQ2QsR0FBRyxNQUFNLEdBQUcsQ0FBQyxjQUFjLFlBQVk7QUFBQSxRQUN2QyxHQUFHLE1BQU0sR0FBRyxDQUFDLGNBQWMsWUFBWTtBQUFBLE1BQ3pDO0FBQ0EsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsWUFBTSxrQkFBa0I7QUFFeEIsVUFBSSxLQUFLLFVBQVUsVUFBVTtBQUMzQixhQUFLLFdBQVc7QUFDaEI7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFVBQVUsWUFBWTtBQUM3QixhQUFLLFFBQVE7QUFDYixhQUFLLGNBQWM7QUFDbkIsYUFBSyxlQUFlO0FBQ3BCLGFBQUssUUFBUSxDQUFDO0FBQ2QsY0FBTSxLQUFLLFFBQVE7QUFDbkIsYUFBSyxjQUFjO0FBQ25CO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxVQUFVLGFBQWEsS0FBSyxNQUFNLE1BQU07QUFDL0MsYUFBSyxxQkFBcUI7QUFBQSxNQUM1QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLEtBQUssS0FBSyxNQUFNO0FBQ3RCLFVBQUksQ0FBQyxHQUFJO0FBRVQsWUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsT0FBTztBQUN4QyxZQUFNLFFBQVEsZ0JBQWdCLEtBQUssVUFBVSxHQUFHLE9BQU87QUFDdkQsWUFBTSxXQUFXLElBQUksS0FBSyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3JELFlBQU0sWUFBWSxLQUFLLElBQUksRUFBRSxLQUFLLFFBQVE7QUFDMUMsWUFBTSxTQUFTLEtBQUssSUFBSSxRQUFRLEVBQUUsS0FBSyxPQUFPO0FBRTlDLFVBQUksQ0FBQyxVQUFVO0FBQ2IsY0FBTSxLQUFLLE1BQU07QUFDakIsYUFBSyxXQUFXLFFBQVEsMERBQTBELElBQUk7QUFDdEY7QUFBQSxNQUNGO0FBRUEsVUFBSSxDQUFDLFFBQVE7QUFDWCxjQUFNLEtBQUssTUFBTTtBQUNqQixhQUFLLFVBQVUsS0FBSyxJQUFJLElBQUksS0FBSyxVQUFVLEVBQUU7QUFDN0MsYUFBSyxXQUFXO0FBQUEsVUFDZCxnQ0FBNkIsR0FBRyxRQUFRLENBQUMsQ0FBQyxjQUFTLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFBQSxVQUNuRTtBQUFBLFFBQ0Y7QUFDQSxhQUFLLGNBQWM7QUFDbkI7QUFBQSxNQUNGO0FBR0EsV0FBSyxRQUFRO0FBQ2IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssZ0JBQWdCLEVBQUUsR0FBRyxLQUFLLFFBQVE7QUFDdkMsWUFBTSxJQUFJLFVBQVUsR0FBRyxVQUFVO0FBQ2pDLFdBQUssaUJBQWlCLElBQUksS0FBSyxTQUFTLE1BQU0sR0FBRyxJQUFJLENBQUM7QUFDdEQsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxtQkFBbUIsWUFBWSxNQUFNO0FBRTFDLFVBQUksV0FBVztBQUNiLGNBQU0sS0FBSyxjQUFjO0FBQ3pCLGFBQUssV0FBVyxRQUFRLHVDQUFvQyxJQUFJO0FBQUEsTUFDbEUsT0FBTztBQUNMLGNBQU0sS0FBSyxXQUFXO0FBQ3RCLGFBQUssV0FBVyxRQUFRLHFCQUFxQixJQUFJO0FBQUEsTUFDbkQ7QUFDQSxXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRU8sYUFBbUI7QUFDeEIsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixZQUFNLGtCQUFrQjtBQUN4QixXQUFLLFVBQVUsS0FBSyxZQUFZLEtBQUs7QUFDckMsV0FBSyxXQUFXLFFBQVEsMkNBQXNDLElBQUk7QUFBQSxJQUNwRTtBQUFBLElBRU8sY0FBb0I7QUFDekIsWUFBTSxrQkFBa0I7QUFDeEIsVUFBSSxLQUFLLGFBQWEsSUFBSSxPQUFPLFFBQVE7QUFDdkMsYUFBSyxTQUFTO0FBQ2QsYUFBSyxVQUFVLEtBQUssYUFBYSxHQUFHLElBQUk7QUFBQSxNQUMxQyxPQUFPO0FBQ0wsYUFBSyxVQUFVO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQUEsSUFFTyxnQkFBc0I7QUFDM0IsWUFBTSxrQkFBa0I7QUFDeEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxVQUFVLEtBQUssWUFBWSxJQUFJO0FBQUEsSUFDdEM7QUFBQSxJQUVBLE9BQU8sT0FBZSxTQUF1QjtBQUMzQyxZQUFNLEtBQUssS0FBSyxJQUFJLFVBQVUsS0FBTSxJQUFJO0FBQ3hDLFdBQUssZUFBZSxFQUFFO0FBQ3RCLFdBQUssY0FBYyxFQUFFO0FBQ3JCLFdBQUssZUFBZSxFQUFFO0FBQ3RCLFdBQUssWUFBWSxFQUFFO0FBQUEsSUFDckI7QUFBQSxJQUVPLGVBQWUsSUFBa0I7QUFFdEMsVUFBSSxLQUFLLFdBQVc7QUFDbEIsYUFBSyxVQUFVLGlCQUFpQixLQUFLLE1BQU0sUUFBUSxJQUFJLEtBQUs7QUFDNUQsYUFBSyxVQUFVLGlCQUFpQixLQUFLLE1BQU0sUUFBUSxJQUFJLEtBQUs7QUFBQSxNQUM5RDtBQUdBLGlCQUFXLE1BQU0sS0FBSyxZQUFZO0FBQ2hDLFdBQUcsT0FBTyxhQUFhLEdBQUcsWUFBWSxJQUFJLE1BQU0sS0FBSztBQUFBLE1BQ3ZEO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFlBQVk7QUFDL0IsWUFBSSxJQUFJLEVBQUUsS0FBSyxJQUFJLE1BQU87QUFDeEIsWUFBRSxLQUFLLEVBQUUsTUFBTSxJQUFJO0FBQ25CLFlBQUUsS0FBSyxFQUFFLE1BQU0sSUFBSTtBQUVuQixjQUFJLEtBQUssSUFBSSxFQUFFLElBQUksRUFBRSxLQUFLLElBQUksSUFBSyxHQUFFLE1BQU0sS0FBSztBQUNoRCxjQUFJLEtBQUssSUFBSSxFQUFFLElBQUksRUFBRSxLQUFLLElBQUksRUFBSyxHQUFFLE1BQU0sS0FBSztBQUFBLFFBQ2xEO0FBQ0EsVUFBRSxPQUFPLFlBQVksS0FBSztBQUFBLE1BQzVCO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsY0FBTSxJQUFJLEVBQUUsU0FBUyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU07QUFDbEQsVUFBRSxLQUFLLEVBQUUsSUFBSSxLQUFLO0FBQ2xCLFVBQUUsS0FBSyxFQUFFLElBQUksS0FBSztBQUNsQixVQUFFLFFBQVE7QUFDVixZQUNFLEVBQUUsUUFBUSxFQUFFLFdBQ1osS0FBSyxJQUFJLEVBQUUsQ0FBQyxJQUFJLGVBQWUsT0FDL0IsS0FBSyxJQUFJLEVBQUUsQ0FBQyxJQUFJLGVBQWUsS0FDL0I7QUFDQSxZQUFFLElBQUksY0FBQUEsUUFBTyxLQUFLLGFBQWEsQ0FBQyxjQUFjLFlBQVk7QUFDMUQsWUFBRSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxhQUFhLENBQUMsY0FBYyxZQUFZO0FBQzFELFlBQUUsT0FBTztBQUFBLFFBQ1g7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDL0MsYUFBSyxNQUFNLENBQUMsRUFBRSxPQUFPO0FBQ3JCLFlBQUksS0FBSyxNQUFNLENBQUMsRUFBRSxPQUFPLEtBQUssTUFBTSxDQUFDLEVBQUUsUUFBUTtBQUM3QyxlQUFLLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssb0JBQW9CLEVBQUcsTUFBSyxxQkFBcUI7QUFDMUQsVUFBSSxLQUFLLHVCQUF1QixFQUFHLE1BQUssd0JBQXdCO0FBR2hFLFVBQUksS0FBSyxVQUFVLGFBQWE7QUFDOUIsYUFBSyxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssWUFBWSxLQUFLLEdBQUc7QUFDdEQsY0FBTSxPQUFPLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxXQUFXLENBQUM7QUFDL0MsYUFBSyxVQUFVO0FBQUEsVUFDYixHQUFHLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEtBQUssY0FBYyxHQUFHLEtBQUssZUFBZSxHQUFHLElBQUk7QUFBQSxVQUN2RSxHQUFHLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEtBQUssY0FBYyxHQUFHLEtBQUssZUFBZSxHQUFHLElBQUk7QUFBQSxRQUN6RTtBQUNBLFlBQUksS0FBSyxhQUFhLEdBQUc7QUFDdkIsZUFBSyxnQkFBZ0IsS0FBSyxrQkFBa0IsS0FBSyxrQkFBa0I7QUFBQSxRQUNyRTtBQUNBLGFBQUsscUJBQXFCO0FBQzFCO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxVQUFVLFdBQVc7QUFDNUIsYUFBSyxlQUFlO0FBR3BCLFlBQUksTUFBTSxJQUFJLElBQUksS0FBSyxTQUFTLEtBQUssTUFBTSxPQUFPLEdBQUcsS0FBSyxNQUFNLElBQUk7QUFHcEUsWUFBSSxXQUFXO0FBQ2YsbUJBQVcsTUFBTSxLQUFLLFlBQVk7QUFDaEMsZ0JBQU0sV0FBVyxJQUFJLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxLQUFLLE9BQU87QUFDdkQsZ0JBQU0sT0FBTyxJQUFJLFFBQVE7QUFDekIsY0FBSSxPQUFPLEdBQUcsVUFBVSxPQUFPLE1BQU07QUFDbkMsdUJBQVc7QUFDWCxrQkFBTSxVQUFVLElBQUksT0FBTyxHQUFHO0FBQzlCLGtCQUFNLFFBQVEsTUFBTSxVQUFVLElBQUksSUFBSTtBQUV0QyxrQkFBTSxVQUFnQixHQUFHLFlBQ3JCLEVBQUUsR0FBRyxNQUFNLEdBQUcsR0FBRyxDQUFDLE1BQU0sRUFBRSxJQUMxQixFQUFFLEdBQUcsQ0FBQyxNQUFNLEdBQUcsR0FBRyxNQUFNLEVBQUU7QUFDOUIsa0JBQU0sUUFBUSxNQUFNLFNBQVMsR0FBRyxXQUFXLE9BQU87QUFDbEQsa0JBQU0sT0FBTyxNQUFNLE9BQU8sR0FBRyxXQUFXLE9BQU8sT0FBTztBQUN0RCxrQkFBTSxJQUFJLEtBQUssSUFBSSxPQUFPLElBQUksQ0FBQztBQUFBLFVBQ2pDO0FBQUEsUUFDRjtBQUNBLFlBQUksWUFBWSxDQUFDLEtBQUssZUFBZSxLQUFLLHdCQUF3QixHQUFHO0FBQ25FLGdCQUFNLEtBQUssV0FBVztBQUN0QixlQUFLLHVCQUF1QjtBQUM1QixlQUFLLFdBQVcsUUFBUSwwQ0FBMEMsSUFBSTtBQUFBLFFBQ3hFO0FBQ0EsYUFBSyxjQUFjO0FBR25CLFlBQUksaUJBQWlCO0FBQ3JCLG1CQUFXLEtBQUssS0FBSyxZQUFZO0FBQy9CLGdCQUFNLE9BQU8sSUFBSSxJQUFJLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLEVBQUUsR0FBRyxLQUFLLE9BQU8sQ0FBQztBQUN0RCxjQUFJLE9BQU8sRUFBRSxTQUFTLE1BQU07QUFDMUIsNkJBQWlCO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxnQkFBZ0I7QUFDbEIsZ0JBQU0sTUFBTSxLQUFLLElBQUk7QUFDckIsZUFBSyxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssVUFBVSxLQUFLLEVBQUU7QUFDbEQsY0FBSSxDQUFDLEtBQUssWUFBWSxLQUFLLHFCQUFxQixHQUFHO0FBQ2pELGtCQUFNLEtBQUssUUFBUTtBQUNuQixpQkFBSyxvQkFBb0I7QUFDekIsaUJBQUssV0FBVyxRQUFRLGtEQUFrRCxJQUFJO0FBQUEsVUFDaEY7QUFBQSxRQUNGO0FBQ0EsYUFBSyxXQUFXO0FBRWhCLGFBQUssVUFBVTtBQUNmLGFBQUssVUFBVSxJQUFJLEtBQUssU0FBUyxNQUFNLEtBQUssRUFBRSxDQUFDO0FBRS9DLGNBQU0sUUFBUSxJQUFJLEdBQUc7QUFDckIsWUFBSSxRQUFRLE1BQU07QUFDaEIsZUFBSyxlQUFlLEtBQUssTUFBTSxDQUFDLElBQUksR0FBRyxJQUFJLENBQUM7QUFBQSxRQUM5QztBQUdBLGFBQUssZ0JBQWdCO0FBQ3JCLGNBQU0sZUFBZSxpQkFBaUIsUUFBUTtBQUM5QyxZQUFJLEtBQUssZ0JBQWdCLGNBQWM7QUFDckMsZUFBSyxnQkFBZ0I7QUFDckIsZ0JBQU0sVUFBVSxRQUFRLE9BQU8sTUFBTSxVQUFVLEdBQUcsR0FBRyxLQUFLLElBQUksRUFBRSxHQUFHLE9BQU8sR0FBRyxFQUFFO0FBQy9FLGdCQUFNLFFBQVEsSUFBSSxLQUFLLFNBQVMsT0FBTztBQUN2QyxlQUFLLE1BQU0sS0FBSztBQUFBLFlBQ2QsR0FBRyxNQUFNO0FBQUEsWUFDVCxHQUFHLE1BQU07QUFBQSxZQUNULFVBQVUsS0FBSztBQUFBLFlBQ2YsS0FBSztBQUFBLFlBQ0wsUUFBUSxpQkFBaUIsT0FBTztBQUFBLFlBQ2hDLFFBQVE7QUFBQSxVQUNWLENBQUM7QUFBQSxRQUNIO0FBR0EsbUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsY0FBSSxDQUFDLEVBQUUsS0FBSztBQUNWLGtCQUFNLE9BQU8sSUFBSSxJQUFJLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLEVBQUUsR0FBRyxLQUFLLE9BQU8sQ0FBQztBQUN0RCxnQkFBSSxRQUFRLEVBQUUsU0FBUyxNQUFNO0FBQzNCLGdCQUFFLE1BQU07QUFDUixnQkFBRSxPQUFPLFFBQVEsT0FBUTtBQUN6QixvQkFBTSxLQUFLLE1BQU07QUFDakIsbUJBQUssU0FBUztBQUNkLG1CQUFLLFdBQVcsUUFBUSw4QkFBOEIsSUFBSTtBQUMxRCxtQkFBSyxjQUFjO0FBQUEsWUFDckI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUVBLGNBQU0sY0FBYyxLQUFLLE1BQU0sTUFBTSxDQUFDLE1BQU0sRUFBRSxHQUFHO0FBR2pELFlBQUksS0FBSyxNQUFNLE1BQU07QUFDbkIsZ0JBQU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsZ0JBQU0sYUFBYSxJQUFJLElBQUksRUFBRSxHQUFHLEdBQUcsT0FBTyxHQUFHLEdBQUcsTUFBTSxHQUFHLEtBQUssT0FBTyxDQUFDO0FBQ3RFLGNBQUksY0FBYyxHQUFHLFlBQVk7QUFDL0IsZ0JBQUksQ0FBQyxhQUFhO0FBQ2hCLG1CQUFLLFFBQVEsMERBQTBEO0FBQ3ZFO0FBQUEsWUFDRjtBQUVBLGlCQUFLLFFBQVE7QUFDYixpQkFBSyxVQUFVLEVBQUUsR0FBRyxHQUFHLE9BQU8sR0FBRyxHQUFHLE1BQU07QUFDMUMsaUJBQUssVUFBVSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDNUIsaUJBQUssV0FBVztBQUNoQixpQkFBSyxVQUFVLFdBQVcsS0FBSztBQUMvQixrQkFBTSxLQUFLLFFBQVEsSUFBSTtBQUN2QixpQkFBSyxXQUFXLFFBQVEsMkNBQXdDLElBQUk7QUFDcEUsaUJBQUssY0FBYztBQUNuQixpQkFBSyxxQkFBcUI7QUFDMUI7QUFBQSxVQUNGO0FBQUEsUUFDRixXQUFXLGFBQWE7QUFFdEIsZ0JBQU0sYUFBYSxLQUFLLE1BQU0sS0FBSyxVQUFVLENBQUM7QUFDOUMsZ0JBQU0sS0FBSyxXQUFXO0FBQ3RCLGVBQUssZ0JBQWdCLE1BQU0sWUFBWSxLQUFLO0FBQzVDO0FBQUEsUUFDRjtBQUdBLFlBQ0UsS0FBSyxJQUFJLEtBQUssUUFBUSxDQUFDLElBQUksZUFBZSxPQUMxQyxLQUFLLElBQUksS0FBSyxRQUFRLENBQUMsSUFBSSxlQUFlLE9BQzFDLEtBQUssY0FBYyxJQUNuQjtBQUNBLGVBQUssUUFBUSxzREFBc0Q7QUFDbkU7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFdBQUsscUJBQXFCO0FBQUEsSUFDNUI7QUFBQSxJQUVRLFFBQVEsUUFBc0I7QUFDcEMsV0FBSyxRQUFRO0FBQ2IsV0FBSyxXQUFXO0FBQ2hCLFdBQUssVUFBVSxXQUFXLEtBQUs7QUFDL0IsWUFBTSxLQUFLLE1BQU07QUFDakIsV0FBSyxXQUFXLFFBQVEsUUFBUSxJQUFJO0FBQ3BDLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFUSxnQkFBZ0IsT0FBZSxpQkFBZ0M7QUFDckUsV0FBSyxTQUFTO0FBQ2QsWUFBTSxVQUFVLEtBQUssYUFBYSxJQUFJLE9BQU87QUFDN0MsV0FBSyxTQUFTLFVBQVUsZUFBZTtBQUN2QyxXQUFLLFVBQVUsV0FBVyxLQUFLO0FBQy9CLFdBQUssY0FBYztBQUVuQixZQUFNLFFBQVEsa0JBQ1YsbUNBQ0EsVUFDRSxXQUFXLEtBQUssTUFBTSxFQUFFLGNBQ3hCO0FBRU4sWUFBTSxPQUFPLGtCQUNULDJFQUF3RSxLQUFLLE1BQU0sS0FBSyxPQUFPLENBQUMsT0FDaEcsVUFDRSw0QkFBNEIsT0FBTyxLQUFLLGFBQWEsQ0FBQyxDQUFDLDhCQUE4QixLQUFLLE1BQU0sS0FBSyxPQUFPLENBQUMsc0JBQzdHLG9IQUFvSCxPQUFPLE1BQU07QUFFdkksV0FBSyxXQUFXLGdCQUFnQjtBQUFBLFFBQzlCLFFBQVEsVUFBVSxXQUFXLEtBQUssTUFBTSxFQUFFLGFBQWE7QUFBQSxRQUN2RDtBQUFBLFFBQ0E7QUFBQSxRQUNBLGNBQWM7QUFBQSxRQUNkLFlBQVksS0FBSztBQUFBLFFBQ2pCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZUFBZSxLQUFtQjtBQUN4QyxVQUFJLENBQUMsS0FBSyxRQUFRLEtBQUssV0FBVyxVQUFXO0FBQzdDLFlBQU0sT0FBTyxLQUFLLEtBQUssTUFBTSxTQUFTLE9BQU87QUFFN0MsVUFBSSxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUssS0FBSyxJQUFJLEtBQUssY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLLEtBQUssQ0FBQyxHQUFHO0FBQ2pHLGFBQUssZUFBZSxLQUFLLENBQUMsSUFBSTtBQUFBLE1BQ2hDO0FBQ0EsVUFBSSxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUssS0FBSyxLQUFLLEtBQUssY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLLEtBQUssQ0FBQyxHQUFHO0FBQ2xHLGFBQUssZUFBZSxLQUFLLElBQUk7QUFBQSxNQUMvQjtBQUNBLFVBQUksY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLLEtBQUssRUFBRSxLQUFLLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSyxLQUFLLENBQUMsR0FBRztBQUMvRixhQUFLLGVBQWUsS0FBSyxJQUFJO0FBQUEsTUFDL0I7QUFDQSxVQUFJLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSyxLQUFLLElBQUksS0FBSyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUssS0FBSyxDQUFDLEdBQUc7QUFDakcsYUFBSyxlQUFlLEtBQUssQ0FBQyxJQUFJO0FBQUEsTUFDaEM7QUFDQSxVQUNFLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSyxLQUFLLEtBQUssS0FDOUMsY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLLEtBQUssS0FBSyxHQUM5QztBQUNBLGFBQUssYUFBYTtBQUFBLE1BQ3BCO0FBQ0EsVUFBSSxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUssS0FBSyxDQUFDLEdBQUc7QUFDL0MsYUFBSyxXQUFXO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLElBQWtCO0FBQ3RDLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsVUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGFBQUssbUJBQW1CO0FBQ3hCO0FBQUEsTUFDRjtBQUNBLFlBQU0sT0FBTyxVQUFVLGNBQWM7QUFDckMsVUFBSSxDQUFDLEtBQU07QUFDWCxpQkFBVyxPQUFPLE1BQU07QUFDdEIsWUFBSSxDQUFDLElBQUs7QUFDVixjQUFNLE1BQU0sSUFBSSxLQUFLLENBQUMsS0FBSztBQUMzQixjQUFNLE1BQU0sSUFBSSxLQUFLLENBQUMsS0FBSztBQUMzQixZQUFJLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTTtBQUN4QixlQUFLLGVBQWUsS0FBSyxNQUFNLElBQUksTUFBTSxJQUFJO0FBQzdDLGVBQUssa0JBQWtCO0FBQUEsUUFDekIsV0FBVyxLQUFLLElBQUksR0FBRyxJQUFJLE1BQU07QUFDL0IsZUFBSyxlQUFlLEtBQUssTUFBTSxJQUFJLE1BQU0sSUFBSTtBQUM3QyxlQUFLLGtCQUFrQjtBQUFBLFFBQ3pCO0FBQ0EsWUFBSSxJQUFJLFFBQVEsQ0FBQyxHQUFHLFNBQVM7QUFDM0IsZUFBSyxhQUFhO0FBQ2xCLGVBQUssa0JBQWtCO0FBQUEsUUFDekIsV0FBVyxJQUFJLFFBQVEsQ0FBQyxHQUFHLFNBQVM7QUFDbEMsZUFBSyxXQUFXO0FBQ2hCLGVBQUssa0JBQWtCO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxLQUFtQjtBQUVyQyxXQUFLLFFBQVEsTUFBTTtBQUVuQixpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFNLElBQUksRUFBRSxTQUFTLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTTtBQUNsRCxjQUFNLElBQUksSUFBSSxDQUFDO0FBQ2YsWUFBSSxJQUFJLEtBQU07QUFDZCxjQUFNLE1BQU0sVUFBVSxDQUFDO0FBQ3ZCLGNBQU0sSUFBSSxFQUFFLE9BQU8sRUFBRTtBQUNyQixjQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxDQUFDLEtBQUssRUFBRSxTQUFTLE9BQU87QUFDekQsY0FBTSxLQUFLLEtBQUssY0FBYyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsRUFBRSxFQUFFLENBQUM7QUFDaEQsY0FBTSxLQUFLLEtBQUssY0FBYztBQUFBLFVBQzVCLEdBQUcsRUFBRSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsVUFDbkIsR0FBRyxFQUFFLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxRQUNyQixDQUFDO0FBRUQsYUFBSyxRQUFRLFVBQVUsRUFBRSxTQUFTLE1BQU0sS0FBSyxFQUFFLFNBQVMsV0FBVyxTQUFVLEtBQUs7QUFDbEYsYUFBSyxRQUFRLFlBQVksR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRy9DLGNBQU0sTUFBTSxLQUFLLE1BQU0sR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLElBQUksR0FBRyxDQUFDO0FBQy9DLGNBQU0sVUFBVTtBQUNoQixhQUFLLFFBQVE7QUFBQSxVQUNYLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILEdBQUcsSUFBSSxLQUFLLElBQUksTUFBTSxJQUFJLElBQUk7QUFBQSxVQUM5QixHQUFHLElBQUksS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQUEsUUFDaEM7QUFDQSxhQUFLLFFBQVE7QUFBQSxVQUNYLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILEdBQUcsSUFBSSxLQUFLLElBQUksTUFBTSxJQUFJLElBQUk7QUFBQSxVQUM5QixHQUFHLElBQUksS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQUEsUUFDaEM7QUFBQSxNQUNGO0FBR0EsWUFBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBTTtBQUN6RCxpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixjQUFNLElBQUksS0FBSyxjQUFjLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLEVBQUUsQ0FBQztBQUMvQyxjQUFNLE1BQU0sRUFBRSxTQUFTLEtBQUs7QUFDNUIsYUFBSyxRQUFRLFVBQVUsR0FBRyxFQUFFLE1BQU0sVUFBVyxVQUFVLEVBQUUsTUFBTSxNQUFNLE9BQU8sUUFBUSxJQUFJO0FBQ3hGLGFBQUssUUFBUSxhQUFhLEVBQUUsR0FBRyxFQUFFLEdBQUcsT0FBTyxPQUFPLFFBQVEsS0FBSztBQUFBLE1BQ2pFO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFlBQVk7QUFDL0IsY0FBTSxJQUFJLEtBQUssY0FBYyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsRUFBRSxFQUFFLENBQUM7QUFDL0MsY0FBTSxNQUFNLEVBQUUsU0FBUyxLQUFLO0FBQzVCLGFBQUssUUFBUSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQzFDLGFBQUssUUFBUSxhQUFhLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRztBQUFBLE1BQ3pDO0FBR0EsVUFBSSxLQUFLLE1BQU0sTUFBTTtBQUNuQixjQUFNLEtBQUssS0FBSyxNQUFNO0FBQ3RCLGNBQU0sSUFBSSxLQUFLLGNBQWMsRUFBRSxHQUFHLEdBQUcsT0FBTyxHQUFHLEdBQUcsTUFBTSxDQUFDO0FBQ3pELGNBQU0sTUFBTSxHQUFHLGFBQWEsS0FBSztBQUNqQyxjQUFNLFNBQVMsS0FBSyxVQUFVLGFBQWEsS0FBSyxVQUFVO0FBQzFELGFBQUssUUFBUSxVQUFVLFNBQVUsU0FBUyxPQUFPLElBQUk7QUFDckQsYUFBSyxRQUFRLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHO0FBQ3JDLGFBQUssUUFBUSxVQUFVLEtBQUssU0FBVSxPQUFPLFFBQVEsR0FBRztBQUN4RCxhQUFLLFFBQVEsYUFBYSxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUc7QUFBQSxNQUN6QztBQUdBLFdBQUssUUFBUSxNQUFNO0FBQ25CLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGNBQU0sSUFBSSxFQUFFLE1BQU0sRUFBRTtBQUNwQixjQUFNLFNBQVMsSUFBSSxNQUFNLEVBQUUsU0FBUyxPQUFPO0FBQzNDLGNBQU0sSUFBSSxLQUFLLGNBQWMsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsRUFBRSxDQUFDO0FBQy9DLGNBQU0sVUFBVSxFQUFFLFNBQVMsS0FBSyxLQUFLLEtBQUssRUFBRSxTQUFTLEtBQUs7QUFDMUQsY0FBTSxRQUFRLEVBQUUsU0FBUyxXQUFXO0FBRXBDLGFBQUssUUFBUSxVQUFVLEVBQUUsU0FBUyxNQUFNLEtBQUssT0FBTyxLQUFLO0FBRXpELGNBQU0sT0FBTyxFQUFFLFdBQVcsS0FBSyxLQUFLO0FBQ3BDLGNBQU0sT0FBTyxFQUFFLFdBQVcsS0FBSztBQUMvQixjQUFNLFFBQVEsRUFBRSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksU0FBUyxLQUFLLElBQUksSUFBSSxLQUFLLFNBQVM7QUFDekUsY0FBTSxRQUFRLEVBQUUsSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLFNBQVMsS0FBSyxJQUFJLElBQUksS0FBSyxTQUFTO0FBQ3pFLGNBQU0sU0FBUyxFQUFFLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxTQUFTLEtBQUssSUFBSSxJQUFJLEtBQUssU0FBUztBQUMxRSxjQUFNLFNBQVMsRUFBRSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksU0FBUyxLQUFLLElBQUksSUFBSSxLQUFLLFNBQVM7QUFFMUUsYUFBSyxRQUFRLFlBQVksT0FBTyxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDL0MsYUFBSyxRQUFRLFlBQVksRUFBRSxHQUFHLEVBQUUsR0FBRyxRQUFRLE1BQU07QUFBQSxNQUNuRDtBQUVBLFVBQUksS0FBSyxZQUFZLEtBQUssVUFBVSxXQUFXO0FBQzdDLGNBQU0sS0FBSyxLQUFLLGNBQWMsS0FBSyxPQUFPO0FBQzFDLGFBQUssVUFBVSxZQUFZLEdBQUcsR0FBRyxHQUFHLElBQUksRUFBRSxFQUFFLFdBQVcsSUFBSTtBQUFBLE1BQzdELE9BQU87QUFDTCxhQUFLLFVBQVUsV0FBVyxLQUFLO0FBQUEsTUFDakM7QUFHQSxXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssVUFBVSxNQUFNO0FBQ3JCLFdBQUssVUFBVSxXQUFXLEtBQUs7QUFDL0IsV0FBSyxVQUFVLFdBQVcsS0FBSztBQUMvQixXQUFLLFVBQVUsV0FBVyxLQUFLO0FBQy9CLFdBQUssVUFBVSxXQUFXLEtBQUs7QUFDL0IsV0FBSyxVQUFVLFdBQVcsS0FBSztBQUUvQixVQUFJLEtBQUssVUFBVSxhQUFhLEtBQUssTUFBTSxNQUFNO0FBQy9DLGFBQUsscUJBQXFCO0FBQzFCO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxVQUFVLGNBQWMsS0FBSyxVQUFVLGFBQWEsS0FBSyxVQUFVLFVBQVU7QUFDcEY7QUFBQSxNQUNGO0FBRUEsWUFBTSxRQUFRLEtBQUs7QUFDbkIsWUFBTSxPQUFPLElBQUksT0FBTyxLQUFLLE9BQU87QUFDcEMsWUFBTSxPQUFPLElBQUksTUFBTSxLQUFLLE1BQU0sT0FBTztBQUN6QyxZQUFNLE9BQU8sSUFBSSxNQUFNLEtBQUssTUFBTSxJQUFJO0FBQ3RDLFlBQU0sWUFBWSxJQUFJLE1BQU0sS0FBSztBQUVqQyxZQUFNLGFBQWEsS0FBSyxVQUFVLGNBQWMsS0FBSyxVQUFVO0FBQy9ELFlBQU0sTUFBTSxhQUFhLElBQU07QUFHL0IsVUFBSSxjQUFjLElBQUksU0FBUyxJQUFJLEtBQUs7QUFDdEMsY0FBTSxNQUFNLFVBQVUsU0FBUztBQUMvQixhQUFLLGVBQWUsT0FBTyxJQUFJLE9BQU8sTUFBTSxLQUFLLEVBQUUsQ0FBQyxHQUFHLFNBQVUsSUFBSTtBQUFBLE1BQ3ZFO0FBR0EsV0FBSyxVQUFVLE9BQU8sTUFBTSxVQUFVLEtBQUssR0FBRztBQUM5QyxVQUFJLFlBQVk7QUFDZCxhQUFLLFVBQVUsS0FBSyxXQUFXLE9BQU8sTUFBTSxLQUFLLE9BQU8sS0FBSyxPQUFPLENBQUMsSUFBSSxHQUFHO0FBQUEsTUFDOUU7QUFHQSxVQUFJLElBQUksS0FBSyxNQUFNLE9BQU8sSUFBSSxNQUFNO0FBQ2xDLGFBQUssVUFBVSxNQUFNLE1BQU0sU0FBVSxHQUFLLEdBQUc7QUFDN0MsWUFBSSxZQUFZO0FBQ2QsZUFBSyxVQUFVLEtBQUssV0FBVyxNQUFNLE1BQU0sS0FBSyxPQUFPLEtBQUssTUFBTSxPQUFPLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFDbEY7QUFBQSxNQUNGO0FBR0EsVUFBSSxJQUFJLEtBQUssTUFBTSxJQUFJLElBQUksTUFBTTtBQUMvQixhQUFLLFVBQVUsTUFBTSxNQUFNLFVBQVUsR0FBSyxHQUFHO0FBQzdDLFlBQUksWUFBWTtBQUNkLGVBQUssVUFBVSxLQUFLLFdBQVcsTUFBTSxNQUFNLEtBQUssT0FBTyxLQUFLLE1BQU0sSUFBSSxDQUFDLElBQUksR0FBRztBQUFBLFFBQ2hGO0FBQUEsTUFDRjtBQUdBLFVBQUksSUFBSSxTQUFTLElBQUksTUFBTTtBQUN6QixhQUFLLFVBQVUsT0FBTyxNQUFNLFNBQVUsS0FBSyxhQUFhLE9BQU8sSUFBSTtBQUNuRSxZQUFJLFlBQVk7QUFDZCxlQUFLLFVBQVUsS0FBSyxXQUFXLE9BQU8sTUFBTSxLQUFLLE9BQU8sU0FBUyxDQUFDLElBQUksRUFBRTtBQUFBLFFBQzFFO0FBQUEsTUFDRjtBQUdBLFVBQUksWUFBWTtBQUNkLGNBQU0sZUFBZSxLQUFLLGNBQWMsSUFBSTtBQUM1QyxhQUFLLFVBQVUsVUFBVSxVQUFVLElBQUk7QUFDdkMsYUFBSyxVQUFVLFdBQVcsYUFBYSxHQUFHLGFBQWEsR0FBRyxLQUFLLGFBQWEsS0FBSyxFQUFFO0FBQ25GLGFBQUssVUFBVSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQzVDLGFBQUssVUFBVSxhQUFhLGFBQWEsR0FBRyxhQUFhLEdBQUcsRUFBRTtBQUFBLE1BQ2hFO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsVUFBSSxDQUFDLEdBQUk7QUFFVCxZQUFNLE9BQU8sS0FBSztBQUNsQixZQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxPQUFPO0FBQ3hDLFlBQU0sV0FBVyxJQUFJLEtBQUssVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUNyRCxZQUFNLFlBQVksS0FBSyxJQUFJLEVBQUUsS0FBSyxRQUFRO0FBRzFDLFlBQU0sSUFBSSxVQUFVLEdBQUcsVUFBVTtBQUNqQyxZQUFNLFVBQVUsSUFBSSxNQUFNLE1BQU0sR0FBRyxDQUFHLENBQUM7QUFDdkMsWUFBTSxXQUFXLE1BQU0sR0FBRyxTQUFTLEdBQUc7QUFDdEMsWUFBTSxTQUFTLElBQUksU0FBUyxRQUFRO0FBQ3BDLFlBQU0sT0FBTyxJQUFJLFNBQVMsUUFBUTtBQUVsQyxXQUFLLFVBQVUsUUFBUSxNQUFNLFNBQVUsR0FBSyxJQUFJO0FBQ2hELFdBQUssVUFBVSxLQUFLLFdBQVcsUUFBUSxNQUFNLEtBQUssT0FBTyxHQUFHLE9BQU8sQ0FBQyxJQUFJLEdBQUc7QUFHM0UsV0FBSyxlQUFlLE1BQU0sSUFBSSxNQUFNLE1BQU0sR0FBRyxHQUFHLENBQUMsR0FBRyxTQUFVLFlBQVksT0FBTyxJQUFJO0FBR3JGLFlBQU0sT0FBTyxJQUFJLE1BQU0sS0FBSyxRQUFRO0FBQ3BDLFlBQU0sU0FBUyxZQUFZLFVBQVc7QUFDdEMsV0FBSyxVQUFVLE1BQU0sTUFBTSxRQUFRLEtBQUssQ0FBRztBQUMzQyxXQUFLLFVBQVUsS0FBSyxXQUFXLE1BQU0sTUFBTSxLQUFLLE9BQU8sS0FBSyxRQUFRLENBQUMsSUFBSSxFQUFFO0FBRzNFLFVBQUksV0FBVztBQUNiLGNBQU0sS0FBSyxVQUFVLEtBQUssUUFBUTtBQUNsQyxjQUFNLEtBQUssVUFBVSxHQUFHLE9BQU87QUFDL0IsY0FBTSxJQUFJO0FBQ1YsY0FBTSxLQUFLLEtBQUssY0FBYyxJQUFJLFNBQVMsTUFBTSxJQUFJLENBQUMsQ0FBQyxDQUFDO0FBQ3hELGNBQU0sS0FBSyxLQUFLLGNBQWMsSUFBSSxJQUFJLFNBQVMsTUFBTSxJQUFJLENBQUMsQ0FBQyxHQUFHLE1BQU0sSUFBSSxDQUFDLENBQUMsQ0FBQztBQUMzRSxjQUFNLEtBQUssS0FBSyxjQUFjLElBQUksU0FBUyxNQUFNLElBQUksQ0FBQyxDQUFDLENBQUM7QUFDeEQsYUFBSyxVQUFVLFVBQVUsS0FBSyxTQUFVLENBQUc7QUFDM0MsYUFBSyxVQUFVLFlBQVksR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ2pELGFBQUssVUFBVSxZQUFZLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ25EO0FBR0EsWUFBTSxlQUFlLEtBQUssY0FBYyxJQUFJO0FBQzVDLFdBQUssVUFBVSxVQUFVLFFBQVEsR0FBRztBQUNwQyxXQUFLLFVBQVUsV0FBVyxhQUFhLEdBQUcsYUFBYSxHQUFHLEtBQUssYUFBYSxLQUFLLEVBQUU7QUFDbkYsV0FBSyxVQUFVLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDNUMsV0FBSyxVQUFVLGFBQWEsYUFBYSxHQUFHLGFBQWEsR0FBRyxFQUFFO0FBQUEsSUFDaEU7QUFBQSxJQUVRLFVBQVUsTUFBWSxJQUFVLE9BQWUsT0FBZSxPQUFxQjtBQUN6RixZQUFNLEtBQUssS0FBSyxjQUFjLElBQUk7QUFDbEMsWUFBTSxLQUFLLEtBQUssY0FBYyxFQUFFO0FBQ2hDLFlBQU0sTUFBTSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUMvRCxVQUFJLE1BQU0sRUFBRztBQUViLFlBQU0sTUFBTSxLQUFLLE1BQU0sR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLElBQUksR0FBRyxDQUFDO0FBQy9DLFlBQU0sVUFBVSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxNQUFNLElBQUksQ0FBQztBQUNwRCxZQUFNLFlBQVksR0FBRyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVTtBQUNwRCxZQUFNLFlBQVksR0FBRyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVTtBQUVwRCxXQUFLLFVBQVUsVUFBVSxPQUFPLE9BQU8sS0FBSztBQUM1QyxXQUFLLFVBQVUsWUFBWSxHQUFHLEdBQUcsR0FBRyxHQUFHLFdBQVcsU0FBUztBQUUzRCxZQUFNLFNBQVMsR0FBRyxJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSTtBQUM3QyxZQUFNLFNBQVMsR0FBRyxJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSTtBQUM3QyxZQUFNLFNBQVMsR0FBRyxJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSTtBQUM3QyxZQUFNLFNBQVMsR0FBRyxJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSTtBQUU3QyxXQUFLLFVBQVUsVUFBVSxPQUFPLEtBQUs7QUFDckMsV0FBSyxVQUFVLGFBQWEsR0FBRyxHQUFHLEdBQUcsR0FBRyxRQUFRLFFBQVEsUUFBUSxNQUFNO0FBQUEsSUFDeEU7QUFBQSxJQUVRLGVBQWUsTUFBWSxJQUFVLE9BQWUsT0FBcUI7QUFDL0UsWUFBTSxLQUFLLEtBQUssY0FBYyxJQUFJO0FBQ2xDLFlBQU0sS0FBSyxLQUFLLGNBQWMsRUFBRTtBQUNoQyxZQUFNLFFBQVEsY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDakUsVUFBSSxRQUFRLEVBQUc7QUFFZixZQUFNLE1BQU0sR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMzQixZQUFNLE1BQU0sR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMzQixZQUFNLE9BQU87QUFDYixZQUFNLE1BQU07QUFFWixXQUFLLFVBQVUsVUFBVSxHQUFHLE9BQU8sS0FBSztBQUN4QyxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSyxPQUFPLEtBQUs7QUFDMUMsY0FBTSxNQUFNLEtBQUssSUFBSSxPQUFPLElBQUksSUFBSTtBQUNwQyxhQUFLLFVBQVU7QUFBQSxVQUNiLEdBQUcsSUFBSSxLQUFLO0FBQUEsVUFDWixHQUFHLElBQUksS0FBSztBQUFBLFVBQ1osR0FBRyxJQUFJLEtBQUs7QUFBQSxVQUNaLEdBQUcsSUFBSSxLQUFLO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUNOLFNBQ0EsTUFDQSxJQUNBLE9BQ0EsZ0JBQ007QUFDTixZQUFNLEtBQUssS0FBSyxjQUFjLElBQUk7QUFDbEMsWUFBTSxLQUFLLEtBQUssY0FBYyxFQUFFO0FBQ2hDLFlBQU0sTUFBTSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzNCLFlBQU0sTUFBTSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzNCLFlBQU0sTUFBTSxLQUFLLE1BQU0sR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLElBQUksR0FBRyxDQUFDLElBQUksS0FBSyxLQUFLO0FBRTdELGNBQ0csUUFBUSxLQUFLLEVBQ2IsWUFBWSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksZ0JBQWdCLEtBQUssS0FBSyxJQUFJLEdBQUcsSUFBSSxjQUFjLEVBQ3BGLFdBQVcsSUFBSTtBQUFBLElBQ3BCO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixhQUFPLElBQUksSUFBSSxLQUFLLFNBQVMsS0FBSyxNQUFNLE9BQU8sR0FBRyxLQUFLLE1BQU0sSUFBSTtBQUFBLElBQ25FO0FBQUEsSUFFTyxnQkFBd0I7QUFDN0IsVUFBSSxDQUFDLEtBQUssTUFBTSxLQUFNLFFBQU87QUFDN0IsYUFBTyxJQUFJLEtBQUssVUFBVSxLQUFLLE1BQU0sS0FBSyxPQUFPO0FBQUEsSUFDbkQ7QUFBQSxJQUVPLGNBQWlDO0FBQ3RDLFlBQU0sS0FBSyxLQUFLLE1BQU0sUUFBUTtBQUM5QixZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLE9BQU8sSUFBSTtBQUNqRCxZQUFNLFFBQVEsS0FBSyxnQkFBZ0IsS0FBSyxVQUFVLEdBQUcsT0FBTyxJQUFJO0FBQ2hFLFlBQU0sV0FBVyxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsVUFBVSxJQUFJLE1BQU07QUFDaEUsYUFBTztBQUFBLFFBQ0wsWUFBWSxLQUFLO0FBQUEsUUFDakIsWUFBWSxPQUFPO0FBQUEsUUFDbkIsWUFBWSxLQUFLLE1BQU07QUFBQSxRQUN2QixXQUFXLEtBQUssTUFBTTtBQUFBLFFBQ3RCLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLO0FBQUEsUUFDWixTQUFTLEtBQUs7QUFBQSxRQUNkLFNBQVMsRUFBRSxHQUFHLEtBQUssUUFBUTtBQUFBLFFBQzNCLFNBQVMsRUFBRSxHQUFHLEtBQUssTUFBTSxRQUFRO0FBQUEsUUFDakMsTUFBTSxFQUFFLEdBQUcsS0FBSyxNQUFNLEtBQUs7QUFBQSxRQUMzQixXQUFXLEtBQUssYUFBYTtBQUFBLFFBQzdCLFVBQVUsS0FBSyxFQUFFLEdBQUcsR0FBRyxRQUFRLElBQUk7QUFBQSxRQUNuQyxVQUFVLEtBQUssRUFBRSxHQUFHLEtBQUssU0FBUyxJQUFJO0FBQUEsUUFDdEMsWUFBWTtBQUFBLFFBQ1osY0FBYztBQUFBLFFBQ2Qsc0JBQXNCLFFBQVEsTUFBTSxLQUFLLElBQUksRUFBRSxLQUFLLFFBQVEsUUFBUTtBQUFBLFFBQ3BFLFlBQVksS0FBSztBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUFBLElBRU8saUJBQW9GO0FBQ3pGLGFBQU87QUFBQSxRQUNMLEdBQUcsT0FBTyxLQUFLLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ25DLEdBQUcsT0FBTyxLQUFLLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ25DLElBQUksT0FBTyxLQUFLLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ3BDLElBQUksT0FBTyxLQUFLLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ3BDLFNBQVMsS0FBSyxNQUFNLEtBQUssT0FBTztBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssV0FBVyxZQUFZLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDaEQ7QUFBQSxFQUNGOzs7QU03MENPLE1BQU0sZ0JBQU4sTUFBb0I7QUFBQSxJQWtEekIsWUFBb0IsSUFBa0I7QUFBbEI7QUFDbEIsV0FBSyxVQUFVLEtBQUssR0FBRyxVQUFVO0FBQ2pDLFdBQUssZUFBZSxLQUFLLEdBQUcsZUFBZTtBQUMzQyxXQUFLLGdCQUFnQixLQUFLLEdBQUcsZ0JBQWdCO0FBQzdDLFdBQUssY0FBYyxLQUFLLEdBQUcsY0FBYztBQUV6QyxXQUFLLFdBQVcsS0FBSyxHQUFHLFdBQVc7QUFDbkMsV0FBSyxZQUFZLEtBQUssR0FBRyxZQUFZO0FBQ3JDLFdBQUssV0FBVyxLQUFLLEdBQUcsV0FBVztBQUNuQyxXQUFLLFVBQVUsS0FBSyxHQUFHLFVBQVU7QUFDakMsV0FBSyxVQUFVLEtBQUssR0FBRyxVQUFVO0FBQ2pDLFdBQUssWUFBWSxLQUFLLEdBQUcsWUFBWTtBQUVyQyxXQUFLLGFBQWEsS0FBSyxHQUFHLGlCQUFpQjtBQUMzQyxXQUFLLGFBQWEsS0FBSyxHQUFHLGlCQUFpQjtBQUMzQyxXQUFLLGlCQUFpQixLQUFLLEdBQUcscUJBQXFCO0FBQ25ELFdBQUssV0FBVyxLQUFLLEdBQUcsV0FBVztBQUNuQyxXQUFLLFVBQVUsS0FBSyxHQUFHLFVBQVU7QUFFakMsV0FBSyxlQUFlLEtBQUssR0FBRyxlQUFlO0FBQzNDLFdBQUssZ0JBQWdCLEtBQUssR0FBRyxnQkFBZ0I7QUFDN0MsV0FBSyxVQUFVLEtBQUssR0FBRyxVQUFVO0FBRWpDLFdBQUssT0FBTyxLQUFLLEdBQUcsT0FBTztBQUMzQixXQUFLLFFBQVEsS0FBSyxHQUFHLFFBQVE7QUFDN0IsV0FBSyxPQUFPLEtBQUssR0FBRyxPQUFPO0FBQzNCLFdBQUssUUFBUSxLQUFLLEdBQUcsUUFBUTtBQUM3QixXQUFLLE9BQU8sS0FBSyxHQUFHLE9BQU87QUFDM0IsV0FBSyxRQUFRLEtBQUssR0FBRyxRQUFRO0FBQzdCLFdBQUssT0FBTyxLQUFLLEdBQUcsT0FBTztBQUMzQixXQUFLLFFBQVEsS0FBSyxHQUFHLFFBQVE7QUFFN0IsV0FBSyxPQUFPLEtBQUssR0FBRyxPQUFPO0FBQzNCLFdBQUssT0FBTyxLQUFLLEdBQUcsT0FBTztBQUMzQixXQUFLLFlBQVksS0FBSyxHQUFHLFlBQVk7QUFDckMsV0FBSyxTQUFTLEtBQUssR0FBRyxTQUFTO0FBQy9CLFdBQUssV0FBVyxLQUFLLEdBQUcsV0FBVztBQUVuQyxXQUFLLFdBQVcsS0FBSyxHQUFHLFlBQVk7QUFDcEMsV0FBSyxXQUFXLEtBQUssR0FBRyxZQUFZO0FBQ3BDLFdBQUssT0FBTyxLQUFLLEdBQUcsT0FBTztBQUMzQixXQUFLLE9BQU8sS0FBSyxHQUFHLE9BQU87QUFFM0IsV0FBSyxlQUFlLEtBQUssR0FBRyxlQUFlO0FBQzNDLFdBQUssY0FBYyxLQUFLLEdBQUcsY0FBYztBQUN6QyxXQUFLLGFBQWEsS0FBSyxHQUFHLGFBQWE7QUFDdkMsV0FBSyxxQkFBcUIsS0FBSyxHQUFHLHNCQUFzQjtBQUN4RCxXQUFLLG1CQUFtQixLQUFLLEdBQUcsb0JBQW9CO0FBRXBELFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFsRG9CO0FBQUEsSUFqRFo7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLGFBQTRCO0FBQUEsSUFzRDVCLEdBQUcsSUFBeUI7QUFDbEMsWUFBTSxPQUFPLFNBQVMsZUFBZSxFQUFFO0FBQ3ZDLFVBQUksQ0FBQyxLQUFNLE9BQU0sSUFBSSxNQUFNLHdCQUF3QixFQUFFLEVBQUU7QUFDdkQsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssR0FBRyxRQUFRLENBQUM7QUFDL0QsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLFNBQVMsQ0FBQztBQUNqRSxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLEdBQUcsUUFBUSxDQUFDO0FBQy9ELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssR0FBRyxjQUFjLENBQUM7QUFDcEUsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLGdCQUFnQixDQUFDO0FBRXhFLFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGNBQU0sUUFBUSxLQUFLLEdBQUcsYUFBYTtBQUNuQyxhQUFLLGFBQWEsS0FBSztBQUFBLE1BQ3pCLENBQUM7QUFFRCxXQUFLLEdBQUcsV0FBVyxFQUFFLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLFdBQVcsS0FBSyxJQUFJLENBQUM7QUFDbEYsV0FBSyxHQUFHLFdBQVcsRUFBRSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssR0FBRyxXQUFXLEtBQUssR0FBRyxDQUFDO0FBQ2pGLFdBQUssR0FBRyxXQUFXLEVBQUUsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLEdBQUcsV0FBVyxLQUFLLElBQUksQ0FBQztBQUNsRixXQUFLLEdBQUcsV0FBVyxFQUFFLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLFdBQVcsS0FBSyxHQUFHLENBQUM7QUFBQSxJQUNuRjtBQUFBLElBRUEsV0FBaUI7QUFDZixXQUFLLFNBQVMsV0FBVztBQUFBLElBQzNCO0FBQUEsSUFFQSxhQUFhLE9BQXNCO0FBQ2pDLFdBQUssUUFBUSxjQUFjLFFBQVEsWUFBWTtBQUFBLElBQ2pEO0FBQUEsSUFFQSxZQUFrQjtBQUNoQixXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFDM0MsV0FBSyxRQUFRLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUFBLElBQzNDO0FBQUEsSUFFQSxlQUFxQjtBQUNuQixXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLFdBQUssUUFBUSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQ3hDO0FBQUEsSUFFQSxrQkFBa0IsTUFPVDtBQUNQLFdBQUssYUFBYSxjQUFjLEtBQUs7QUFDckMsV0FBSyxZQUFZLGNBQWMsS0FBSztBQUNwQyxXQUFLLFdBQVcsY0FBYyxLQUFLO0FBQ25DLFdBQUssbUJBQW1CLGNBQWMsSUFBSSxLQUFLLFlBQVk7QUFDM0QsV0FBSyxpQkFBaUIsY0FBYyxHQUFHLEtBQUssVUFBVTtBQUN0RCxXQUFLLFFBQVEsY0FBYyxLQUFLLFVBQVUsaUJBQWlCO0FBQzNELFdBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzlDO0FBQUEsSUFFQSxVQUFVLFNBQWlCLGFBQWEsTUFBWTtBQUNsRCxXQUFLLFlBQVksY0FBYztBQUMvQixXQUFLLFlBQVksVUFBVSxJQUFJLFNBQVM7QUFDeEMsVUFBSSxLQUFLLGVBQWUsTUFBTTtBQUM1QixlQUFPLGFBQWEsS0FBSyxVQUFVO0FBQUEsTUFDckM7QUFDQSxXQUFLLGFBQWEsT0FBTyxXQUFXLE1BQU07QUFDeEMsYUFBSyxZQUFZLFVBQVUsT0FBTyxTQUFTO0FBQzNDLGFBQUssYUFBYTtBQUFBLE1BQ3BCLEdBQUcsVUFBVTtBQUFBLElBQ2Y7QUFBQSxJQUVBLGdCQUFnQixNQUErQjtBQUM3QyxXQUFLLFdBQVcsY0FBYyxPQUFPLEtBQUssYUFBYSxDQUFDLE1BQU0sS0FBSyxVQUFVO0FBQzdFLFdBQUssV0FBVyxjQUFjLEtBQUs7QUFDbkMsV0FBSyxTQUFTLGNBQWMsR0FBRyxLQUFLLEtBQUs7QUFDekMsV0FBSyxRQUFRLGNBQWMsR0FBRyxLQUFLLE1BQU0sS0FBSyxPQUFPLENBQUM7QUFDdEQsV0FBSyxRQUFRLE1BQU0sUUFDakIsS0FBSyxVQUFVLEtBQUssbUJBQW1CLEtBQUssVUFBVSxLQUFLLGdCQUFnQjtBQUU3RSxZQUFNLFNBQVMsS0FBSyxVQUFVLGFBQWEsS0FBSyxVQUFVO0FBQzFELFdBQUssYUFBYSxVQUFVLE9BQU8sVUFBVSxNQUFNO0FBQ25ELFdBQUssY0FBYyxVQUFVLE9BQU8sVUFBVSxDQUFDLE1BQU07QUFFckQsVUFBSSxVQUFVLEtBQUssWUFBWSxLQUFLLFVBQVU7QUFDNUMsYUFBSyxlQUFlLGNBQ2xCO0FBQ0YsYUFBSyxLQUFLLGNBQWMsT0FBTyxLQUFLLFFBQVE7QUFDNUMsYUFBSyxLQUFLLGNBQWMsT0FBTyxLQUFLLFFBQVE7QUFDNUMsYUFBSyxPQUFPLGNBQWMsY0FBVyxPQUFPLEtBQUssVUFBVSxDQUFDO0FBQzVELGFBQUssU0FBUyxjQUFjLFlBQU8sS0FBSyxhQUFhLFFBQVEsQ0FBQyxDQUFDO0FBQy9ELGFBQUssVUFBVSxVQUFVLE9BQU8sV0FBVyxLQUFLLG9CQUFvQjtBQUVwRSxhQUFLLFNBQVMsY0FBYztBQUM1QixhQUFLLFNBQVMsY0FBYztBQUM1QixhQUFLLEtBQUssY0FBYyxPQUFPLEtBQUssU0FBUyxDQUFDO0FBQzlDLGFBQUssS0FBSyxjQUFjLE9BQU8sS0FBSyxTQUFTLENBQUM7QUFFOUMsYUFBSyxVQUFVLGNBQWMsS0FBSyxVQUFVLGNBQWMsZUFBZTtBQUN6RSxhQUFLLFVBQVUsVUFBVSxJQUFJLFdBQVc7QUFDeEMsYUFBSyxVQUFVLFdBQVcsS0FBSyxVQUFVO0FBQUEsTUFDM0MsT0FBTztBQUNMLGFBQUssZUFBZSxjQUFjLEtBQUs7QUFDdkMsYUFBSyxLQUFLLGNBQWMsT0FBTyxLQUFLLE9BQU87QUFDM0MsYUFBSyxNQUFNLGNBQWMsT0FBTyxPQUFPLElBQUksS0FBSyxPQUFPLENBQUMsQ0FBQyxLQUFLLEtBQUssTUFBTSxTQUFTLEtBQUssT0FBTyxDQUFDLENBQUM7QUFFaEcsYUFBSyxLQUFLLGNBQWMsT0FBTyxLQUFLLE9BQU87QUFDM0MsYUFBSyxNQUFNLGNBQWMsT0FBTyxPQUFPLElBQUksS0FBSyxPQUFPLENBQUMsQ0FBQyxLQUFLLEtBQUssTUFBTSxTQUFTLEtBQUssT0FBTyxDQUFDLENBQUM7QUFFaEcsY0FBTSxVQUFVLElBQUksS0FBSyxJQUFJLElBQUk7QUFDakMsYUFBSyxRQUFRLFVBQVUsT0FBTyxVQUFVLENBQUMsT0FBTztBQUNoRCxZQUFJLFNBQVM7QUFDWCxlQUFLLEtBQUssY0FBYyxPQUFPLEtBQUssSUFBSTtBQUN4QyxlQUFLLE1BQU0sY0FBYyxPQUFPLE9BQU8sSUFBSSxLQUFLLElBQUksQ0FBQyxDQUFDLEtBQUssS0FBSyxNQUFNLFNBQVMsS0FBSyxJQUFJLENBQUMsQ0FBQztBQUFBLFFBQzVGO0FBRUEsYUFBSyxLQUFLLGNBQWMsT0FBTyxLQUFLLFNBQVM7QUFDN0MsYUFBSyxNQUFNLGNBQWMsT0FBTyxPQUFPLElBQUksS0FBSyxTQUFTLENBQUMsQ0FBQyxLQUFLLEtBQUssTUFBTSxTQUFTLEtBQUssU0FBUyxDQUFDLENBQUM7QUFFcEcsYUFBSyxTQUFTLGNBQWM7QUFDNUIsYUFBSyxTQUFTLGNBQWM7QUFDNUIsYUFBSyxLQUFLLGNBQWMsT0FBTyxLQUFLLFFBQVEsQ0FBQztBQUM3QyxhQUFLLEtBQUssY0FBYyxPQUFPLEtBQUssUUFBUSxDQUFDO0FBRTdDLGFBQUssVUFBVSxVQUFVLE9BQU8sV0FBVztBQUMzQyxZQUFJLEtBQUssVUFBVSxXQUFXO0FBQzVCLGVBQUssVUFBVSxjQUFjO0FBQzdCLGVBQUssVUFBVSxXQUFXO0FBQUEsUUFDNUIsV0FBVyxLQUFLLFVBQVUsVUFBVTtBQUNsQyxlQUFLLFVBQVUsY0FBYztBQUM3QixlQUFLLFVBQVUsV0FBVztBQUFBLFFBQzVCLE9BQU87QUFDTCxlQUFLLFVBQVUsY0FBYztBQUM3QixlQUFLLFVBQVUsV0FBVztBQUFBLFFBQzVCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QVBwUEEsV0FBUywrQkFBK0IsTUFBeUI7QUFDL0QsVUFBTSxRQUFTLEtBQUssVUFBa0I7QUFDdEMsVUFBTSxZQUFZLE9BQU8sVUFBVSxxQkFBcUI7QUFDeEQsVUFBTSxXQUFXLE9BQU8sVUFBVSxvQkFBb0I7QUFDdEQsUUFBSSxDQUFDLGFBQWEsQ0FBQyxZQUFZLFNBQVMsaUJBQWtCO0FBQzFELGFBQVMsbUJBQW1CO0FBQzVCLFVBQU0sVUFBVSxTQUFTO0FBQ3pCLGFBQVMsTUFBTSxTQUFxQixLQUFVLElBQVMsSUFBUztBQUM5RCxjQUFRLEtBQUssTUFBTSxLQUFLLElBQUksRUFBRTtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sUUFBUSxHQUFHLFFBQVE7QUFDekIsWUFBTSxXQUNKLENBQUMsR0FBRyxhQUNKLE9BQU8sVUFBVSxlQUFBQyxRQUFPLFNBQVMsU0FBUyxVQUMxQyxPQUFPLFVBQVUsZUFBQUEsUUFBTyxTQUFTLFNBQVMsVUFDMUMsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPO0FBQ1gsZ0JBQVUsZUFBZSxZQUFZLENBQUM7QUFDdEMsVUFBSSxVQUFVO0FBQ1osY0FBTSxJQUFJLEtBQUssU0FBUztBQUN4QixVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUVuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxTQUFLLE1BQU0sS0FBSztBQUVoQixVQUFNLFlBQVksSUFBSSxVQUFVO0FBRWhDLFVBQU0sTUFBTSxJQUFJLGNBQWM7QUFBQSxNQUM1QixTQUFTLE1BQU07QUFDYixZQUFJLGFBQWE7QUFDakIsa0JBQVUsVUFBVTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxVQUFVLE1BQU07QUFDZCxrQkFBVSxhQUFhO0FBQUEsTUFDekI7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLGtCQUFVLFdBQVc7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsWUFBWSxDQUFDLE1BQU0sVUFBVTtBQUMzQixrQkFBVSxlQUFlLE1BQU0sS0FBSztBQUFBLE1BQ3RDO0FBQUEsTUFDQSxjQUFjLE1BQU0sTUFBTSxXQUFXO0FBQUEsTUFDckMsZUFBZSxNQUFNO0FBQ25CLFlBQUksYUFBYTtBQUNqQixrQkFBVSxZQUFZO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGlCQUFpQixNQUFNO0FBQ3JCLFlBQUksYUFBYTtBQUNqQixrQkFBVSxjQUFjO0FBQUEsTUFDMUI7QUFBQSxJQUNGLENBQUM7QUFFRCxRQUFJLGFBQWEsTUFBTSxRQUFRLENBQUM7QUFFaEMsY0FBVSxhQUFhO0FBQUEsTUFDckIsYUFBYSxDQUFDLFNBQVMsSUFBSSxnQkFBZ0IsSUFBSTtBQUFBLE1BQy9DLFNBQVMsQ0FBQyxLQUFLLE9BQU8sSUFBSSxVQUFVLEtBQUssRUFBRTtBQUFBLE1BQzNDLGlCQUFpQixDQUFDLFNBQVMsSUFBSSxrQkFBa0IsSUFBSTtBQUFBLE1BQ3JELFNBQVMsTUFBTTtBQUNiLFlBQUksU0FBUztBQUNiLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsSUFDRixDQUFDO0FBRUQsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CO0FBRUEsVUFBTSxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHekMsZUFBVyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQzdELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGNBQU0sT0FBTyxVQUFVLFlBQVk7QUFDbkMsZUFBTztBQUFBLFVBQ0wsUUFBUSxVQUFVO0FBQUEsVUFDbEIsT0FBTyxVQUFVO0FBQUEsVUFDakIsWUFBWSxVQUFVO0FBQUEsVUFDdEIsT0FBTyxVQUFVO0FBQUEsVUFDakIsT0FBTyxVQUFVO0FBQUEsVUFDakIsUUFBUSxVQUFVLGVBQWU7QUFBQSxVQUNqQyxTQUFTLEtBQUs7QUFBQSxVQUNkLFdBQVcsS0FBSztBQUFBLFVBQ2hCLFVBQVUsS0FBSztBQUFBLFVBQ2YsWUFBWSxLQUFLO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sT0FBTyxJQUFJO0FBQ2pCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFDcEQsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLG9CQUFVLGVBQWUsSUFBSTtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG1CQUFXLE1BQU0sTUFBTSxXQUFXO0FBQUEsTUFDcEM7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxNQUFNLE9BQU8sV0FBVztBQUFBLE1BQ3JDO0FBQUEsTUFDQSxXQUFXLEdBQVcsR0FBVztBQUMvQixrQkFBVSxXQUFXLEdBQUcsQ0FBQztBQUFBLE1BQzNCO0FBQUEsTUFDQSxZQUFZLEdBQVcsR0FBVztBQUNoQyxrQkFBVSxZQUFZLEdBQUcsQ0FBQztBQUFBLE1BQzVCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asa0JBQVUsYUFBYTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxhQUFhO0FBQ1gsa0JBQVUsV0FBVztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxVQUFVLE9BQWU7QUFDdkIsWUFBSSxhQUFhO0FBQ2pCLGtCQUFVLFNBQVM7QUFDbkIsa0JBQVUsVUFBVSxPQUFPLEtBQUs7QUFBQSxNQUNsQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
