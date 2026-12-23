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

  // ../tmp/pf-build-phaser-shim-q7sgjw/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-q7sgjw/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/SurveyorScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var GRID_MIN_X = -8;
  var GRID_MAX_X = 8;
  var GRID_MIN_Y = -5;
  var GRID_MAX_Y = 5;
  var LEVELS = [
    {
      id: 1,
      name: "Metro Link",
      cityAName: "Northport",
      cityBName: "Eastgate",
      towerA: { x: -4, y: -2 },
      towerB: { x: 4, y: 2 },
      type: "midpoint",
      ratioM: 1,
      ratioN: 1,
      target: { x: 0, y: 0 },
      badgeText: "MIDPOINT 1:1",
      formulaTitle: "Midpoint Formula",
      formulaExpr: "M = ( (x1 + x2)/2 , (y1 + y2)/2 )",
      formulaHint: "Average the x-coordinates and average the y-coordinates of Tower A and Tower B."
    },
    {
      id: 2,
      name: "Ridge Relay",
      cityAName: "Summit",
      cityBName: "Harbor",
      towerA: { x: -5, y: 3 },
      towerB: { x: 3, y: -1 },
      type: "midpoint",
      ratioM: 1,
      ratioN: 1,
      target: { x: -1, y: 1 },
      badgeText: "MIDPOINT 1:1",
      formulaTitle: "Midpoint Formula",
      formulaExpr: "M = ( (x1 + x2)/2 , (y1 + y2)/2 )",
      formulaHint: "Find half the run (dx/2) and half the rise (dy/2) from Tower A to Tower B."
    },
    {
      id: 3,
      name: "Tri-Split Trunk",
      cityAName: "Solstice",
      cityBName: "Veridian",
      towerA: { x: -6, y: -3 },
      towerB: { x: 3, y: 3 },
      type: "partition",
      ratioM: 1,
      ratioN: 2,
      target: { x: -3, y: -1 },
      badgeText: "PARTITION 1:2",
      formulaTitle: "Directed Segment Partition (m:n)",
      formulaExpr: "P = ( x1 + (m/(m+n))\xB7dx , y1 + (m/(m+n))\xB7dy )",
      formulaHint: "For 1:2 from A to B, travel 1/3 of dx and 1/3 of dy starting from Tower A."
    },
    {
      id: 4,
      name: "Asymmetric Backbone",
      cityAName: "Aegis",
      cityBName: "Kestrel",
      towerA: { x: -5, y: 4 },
      towerB: { x: 5, y: -1 },
      type: "partition",
      ratioM: 2,
      ratioN: 3,
      target: { x: -1, y: 2 },
      badgeText: "PARTITION 2:3",
      formulaTitle: "Directed Segment Partition (2:3)",
      formulaExpr: "dx = x2 - x1 ,  dy = y2 - y1\nP = ( x1 + (2/5)\xB7dx , y1 + (2/5)\xB7dy )",
      formulaHint: "Step 2/5 of the way along dx and dy starting from Tower A toward Tower B."
    },
    {
      id: 5,
      name: "High-Gain Corridor",
      cityAName: "Cobalt",
      cityBName: "Helios",
      towerA: { x: -4, y: -2 },
      towerB: { x: 4, y: 2 },
      type: "bisector",
      ratioM: 1,
      ratioN: 1,
      target: { x: 0, y: 0 },
      badgeText: "PERP BISECTOR",
      formulaTitle: "Perpendicular Bisector",
      formulaExpr: "1) Midpoint M = ((x1+x2)/2, (y1+y2)/2)\n2) Perp Slope m\u22A5 = -dx / dy",
      formulaHint: "First place the midpoint M, then click any second grid point using the negative-reciprocal slope from M."
    },
    {
      id: 6,
      name: "Weighted Backbone",
      cityAName: "Obsidian",
      cityBName: "Nova",
      towerA: { x: -4, y: -3 },
      towerB: { x: 6, y: 2 },
      type: "partition",
      ratioM: 3,
      ratioN: 2,
      target: { x: 2, y: 0 },
      badgeText: "PARTITION 3:2",
      formulaTitle: "Directed Segment Partition (3:2)",
      formulaExpr: "P = ( x1 + (3/5)\xB7dx , y1 + (3/5)\xB7dy )",
      formulaHint: "Ratio 3:2 means 3 parts from A and 2 parts to B: advance 3/5 of dx and 3/5 of dy from A."
    },
    {
      id: 7,
      name: "Equidistant Spine",
      cityAName: "Boreal",
      cityBName: "Vesper",
      towerA: { x: -4, y: 3 },
      towerB: { x: 2, y: -1 },
      type: "bisector",
      ratioM: 1,
      ratioN: 1,
      target: { x: -1, y: 1 },
      badgeText: "PERP BISECTOR",
      formulaTitle: "Perpendicular Bisector",
      formulaExpr: "Slope AB = dy/dx = -4/6 = -2/3\nPerp Slope m\u22A5 = +3/2 from M",
      formulaHint: "Plot midpoint M first, then step right 2 and up 3 (or left 2, down 3) from M to anchor the corridor."
    },
    {
      id: 8,
      name: "Precision Cascade",
      cityAName: "Zenith",
      cityBName: "Apex",
      towerA: { x: -7, y: -3 },
      towerB: { x: 7, y: 4 },
      type: "partition",
      ratioM: 3,
      ratioN: 4,
      target: { x: -1, y: 0 },
      badgeText: "PARTITION 3:4",
      formulaTitle: "Directed Segment Partition (3:4)",
      formulaExpr: "P = ( x1 + (3/7)\xB7dx , y1 + (3/7)\xB7dy )",
      formulaHint: "Compute dx = 14 and dy = 7, then move 3/7 of those distances from Tower A."
    }
  ];
  function isPointOnPerpendicularBisector(level, point) {
    const mx = level.target.x;
    const my = level.target.y;
    if (point.x === mx && point.y === my) return false;
    const dx = level.towerB.x - level.towerA.x;
    const dy = level.towerB.y - level.towerA.y;
    return (point.x - mx) * dx + (point.y - my) * dy === 0;
  }
  function formatSlope(dx, dy) {
    if (dx === 0 && dy === 0) return "\u2014";
    if (dx === 0) return "undefined (vertical)";
    if (dy === 0) return "0";
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    const g = gcd(Math.abs(dx), Math.abs(dy));
    let nx = dx / g;
    let ny = dy / g;
    if (nx < 0) {
      nx = -nx;
      ny = -ny;
    }
    return nx === 1 ? `${ny}` : `${ny}/${nx}`;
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
  var SurveyorAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "relay_surveyor_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async initAndUnlock() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load({
          bgm: "assets/audio/bgm_surveyor.mp3",
          tick: "assets/audio/grid_tick.wav",
          place: "assets/audio/tower_place.wav",
          link: "assets/audio/fiber_link.wav",
          overload: "assets/audio/overload_spark.wav",
          reset: "assets/audio/reset_click.wav",
          complete: "assets/audio/level_complete.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playTick() {
      this.mgr.playSfx("tick", { volume: 0.28, jitter: 0.04, minGapMs: 45 });
    }
    playPlace() {
      this.mgr.playSfx("place", { volume: 0.65, jitter: 0.03 });
    }
    playLink() {
      this.mgr.playSfx("link", { volume: 0.72 });
    }
    playOverload() {
      this.mgr.playSfx("overload", { volume: 0.78 });
    }
    playReset() {
      this.mgr.playSfx("reset", { volume: 0.72 });
    }
    playComplete() {
      this.mgr.playSfx("complete", { volume: 0.75 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/hud.ts
  var HudController = class {
    hudLayer;
    titleOverlay;
    completeOverlay;
    hintDrawer;
    levelLabel;
    modeBadge;
    objectiveEl;
    scoreEl;
    overloadsEl;
    cursorEl;
    statusEl;
    statusTextEl;
    btnStart;
    btnResetBreaker;
    btnNextLevel;
    btnHint;
    btnMute;
    hintTitle;
    hintFormula;
    hintNote;
    completeTag;
    completeTitle;
    completeDesc;
    sumCoord;
    sumBonus;
    sumOverloads;
    hintOpen = false;
    constructor(callbacks) {
      this.hudLayer = document.getElementById("hud-layer");
      this.titleOverlay = document.getElementById("title-overlay");
      this.completeOverlay = document.getElementById("complete-overlay");
      this.hintDrawer = document.getElementById("hint-drawer");
      this.levelLabel = document.getElementById("hud-level-label");
      this.modeBadge = document.getElementById("hud-mode-badge");
      this.objectiveEl = document.getElementById("hud-objective");
      this.scoreEl = document.getElementById("hud-score");
      this.overloadsEl = document.getElementById("hud-overloads");
      this.cursorEl = document.getElementById("hud-cursor");
      this.statusEl = document.getElementById("hud-status");
      this.statusTextEl = document.getElementById("hud-status-text");
      this.btnStart = document.getElementById("btn-start");
      this.btnResetBreaker = document.getElementById("btn-reset-breaker");
      this.btnNextLevel = document.getElementById("btn-next-level");
      this.btnHint = document.getElementById("btn-hint");
      this.btnMute = document.getElementById("btn-mute");
      this.hintTitle = document.getElementById("hint-title");
      this.hintFormula = document.getElementById("hint-formula");
      this.hintNote = document.getElementById("hint-note");
      this.completeTag = document.getElementById("complete-tag");
      this.completeTitle = document.getElementById("complete-title");
      this.completeDesc = document.getElementById("complete-desc");
      this.sumCoord = document.getElementById("sum-coord");
      this.sumBonus = document.getElementById("sum-bonus");
      this.sumOverloads = document.getElementById("sum-overloads");
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const controlsHint = document.getElementById("title-controls-hint");
      if (controlsHint) {
        controlsHint.textContent = isTouch ? "Tap any grid intersection to deploy repeater" : "Click grid intersections or use Arrows + Enter to deploy";
      }
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onStart();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          callbacks.onStart();
        }
      });
      this.btnResetBreaker.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onResetBreaker();
      });
      this.btnNextLevel.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onNextLevel();
      });
      this.btnHint.addEventListener("click", (e) => {
        e.stopPropagation();
        this.toggleHint();
      });
      this.btnMute.addEventListener("click", (e) => {
        e.stopPropagation();
        const muted = callbacks.onToggleMute();
        this.setMuteVisual(muted);
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudLayer.classList.add("hidden");
      this.completeOverlay.classList.add("hidden");
      this.setHintOpen(false);
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.completeOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
    }
    updateLevel(level, index, total, bisectorStep) {
      const num = String(index + 1).padStart(2, "0");
      const tot = String(total).padStart(2, "0");
      this.levelLabel.textContent = `SECTOR ${num} / ${tot} \xB7 ${level.name.toUpperCase()}`;
      this.modeBadge.textContent = level.badgeText;
      this.modeBadge.classList.toggle("bisector", level.type === "bisector");
      const aStr = `<span class="coord-a">A(${level.towerA.x}, ${level.towerA.y})</span>`;
      const bStr = `<span class="coord-b">B(${level.towerB.x}, ${level.towerB.y})</span>`;
      if (level.type === "midpoint") {
        this.objectiveEl.innerHTML = `Place repeater at <span class="ratio-hl">Exact Midpoint (1:1)</span> between ${aStr} and ${bStr}`;
      } else if (level.type === "partition") {
        this.objectiveEl.innerHTML = `Partition <span class="ratio-hl">${level.ratioM}:${level.ratioN}</span> from ${aStr} to ${bStr}`;
      } else if (bisectorStep === 1) {
        this.objectiveEl.innerHTML = `Step 1/2: Plot <span class="ratio-hl">Midpoint M</span> between ${aStr} and ${bStr}`;
      } else {
        const mStr = `<span class="ratio-hl">M(${level.target.x}, ${level.target.y})</span>`;
        this.objectiveEl.innerHTML = `Step 2/2: Anchor <span class="ratio-hl">Perp Bisector</span> through ${mStr} using slope \u2212dx/dy`;
      }
      this.hintTitle.textContent = level.formulaTitle;
      this.hintFormula.textContent = level.formulaExpr;
      this.hintNote.textContent = level.formulaHint;
    }
    updateStats(score, overloads) {
      this.scoreEl.textContent = String(score);
      this.overloadsEl.textContent = String(overloads);
    }
    updateCursor(point, extraLabel) {
      this.cursorEl.textContent = extraLabel ? `GRID (${point.x}, ${point.y})  ${extraLabel}` : `GRID (${point.x}, ${point.y})`;
    }
    updateOverload(active, message) {
      this.statusEl.classList.toggle("overload", active);
      this.btnResetBreaker.classList.toggle("visible", active);
      if (active) {
        this.statusTextEl.textContent = message || "POWER OVERLOAD \u2014 RESET BREAKER";
      } else {
        this.statusTextEl.textContent = message || "SIGNAL READY";
      }
    }
    showLevelComplete(params) {
      this.setHintOpen(false);
      this.completeOverlay.classList.remove("hidden");
      if (params.isFinal) {
        this.completeTag.textContent = "NETWORK CAMPAIGN COMPLETE";
        this.completeTitle.textContent = "ALL SECTORS ONLINE";
        this.completeDesc.textContent = `Master Surveyor! All fiber corridors established with a total score of ${params.totalScore}.`;
        this.btnNextLevel.textContent = "REPLAY CAMPAIGN";
      } else {
        this.completeTag.textContent = "FIBER LINK ESTABLISHED";
        this.completeTitle.textContent = `${params.level.name.toUpperCase()} ONLINE`;
        this.completeDesc.textContent = `${params.level.cityAName} & ${params.level.cityBName} linked \u2014 holographic city cores expanded!`;
        this.btnNextLevel.textContent = "NEXT SECTOR";
      }
      this.sumCoord.textContent = params.solutionLabel;
      this.sumBonus.textContent = `+${params.bonus}`;
      this.sumOverloads.textContent = String(params.levelOverloads);
    }
    toggleHint() {
      this.setHintOpen(!this.hintOpen);
    }
    setHintOpen(open) {
      this.hintOpen = open;
      this.hintDrawer.classList.toggle("visible", open);
      this.btnHint.classList.toggle("active", open);
    }
    setMuteVisual(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.classList.toggle("active", !muted);
    }
  };

  // src/SurveyorScene.ts
  var SurveyorScene = class extends import_phaser.default.Scene {
    audio;
    hud;
    // Game state
    screen = "title";
    levelIndex = 0;
    score = 0;
    totalOverloads = 0;
    levelOverloads = 0;
    overloadActive = false;
    overloadPoint = null;
    bisectorStep = 1;
    bisectorAnchor = null;
    levelComplete = false;
    completeDelayTimer = 0;
    pendingCompleteModal = false;
    paused = false;
    // Cursor / input state
    cursorGrid = { x: 0, y: 0 };
    hasHovered = false;
    gamepadCooldown = 0;
    prevGamepadA = false;
    prevGamepadB = false;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    originX = 640;
    originY = 360;
    cellSize = 48;
    // Phaser Display Objects
    bgTile;
    gridGfx;
    fxGfx;
    cursorGfx;
    axisLabels = [];
    towerASprite;
    towerBSprite;
    holoASprite;
    holoBSprite;
    repeaterSprite;
    bisectorNodeSprite;
    faultSprite;
    labelA;
    labelB;
    ratioLabel1;
    ratioLabel2;
    cursorBadge;
    faultBadge;
    // Visual timers & pools
    elapsed = 0;
    holoGrow = 0;
    linkProgress = 0;
    sparks = [];
    rings = [];
    sparkSpawnAccum = 0;
    savedData = { highestLevel: 0, bestScore: 0 };
    resizeHandler;
    keyHandler;
    constructor() {
      super({ key: "SurveyorScene" });
    }
    init() {
      this.screen = "title";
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
    preload() {
      this.load.image("topo_map", "assets/backgrounds/topo_map.png");
      this.load.image("city_tower", "assets/sprites/city_tower.png");
      this.load.image("repeater_station", "assets/sprites/repeater_station.png");
      this.load.image("holo_skyscrapers", "assets/sprites/holo_skyscrapers.png");
    }
    create() {
      this.audio = new SurveyorAudio();
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "topo_map").setOrigin(0, 0).setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.fxGfx = this.add.graphics().setDepth(5);
      this.holoASprite = this.add.image(0, 0, "holo_skyscrapers").setDepth(4).setAlpha(0).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.holoBSprite = this.add.image(0, 0, "holo_skyscrapers").setDepth(4).setAlpha(0).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.towerASprite = this.add.image(0, 0, "city_tower").setDepth(7);
      this.towerBSprite = this.add.image(0, 0, "city_tower").setDepth(7).setTint(16768926);
      this.repeaterSprite = this.add.image(0, 0, "repeater_station").setDepth(8).setVisible(false);
      this.bisectorNodeSprite = this.add.image(0, 0, "repeater_station").setDepth(8).setTint(16765565).setVisible(false);
      this.faultSprite = this.add.image(0, 0, "repeater_station").setDepth(9).setTint(16729190).setVisible(false);
      this.cursorGfx = this.add.graphics().setDepth(11);
      const badgeStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e8f7ff",
        backgroundColor: "#061626cc",
        padding: { x: 6, y: 3 }
      };
      this.labelA = this.add.text(0, 0, "", { ...badgeStyle, color: "#00e5ff" }).setOrigin(0.5, 0).setDepth(12);
      this.labelB = this.add.text(0, 0, "", { ...badgeStyle, color: "#ffb84d" }).setOrigin(0.5, 0).setDepth(12);
      this.ratioLabel1 = this.add.text(0, 0, "", { ...badgeStyle, color: "#00ff9d", fontSize: "11px" }).setOrigin(0.5).setDepth(12).setVisible(false);
      this.ratioLabel2 = this.add.text(0, 0, "", { ...badgeStyle, color: "#00ff9d", fontSize: "11px" }).setOrigin(0.5).setDepth(12).setVisible(false);
      this.cursorBadge = this.add.text(0, 0, "", { ...badgeStyle, color: "#00e5ff", fontSize: "12px" }).setOrigin(0, 1).setDepth(13).setVisible(false);
      this.faultBadge = this.add.text(0, 0, "OVERLOAD! CLICK TO RESET", {
        ...badgeStyle,
        color: "#ffccd5",
        backgroundColor: "#8c1028ee",
        fontSize: "11px"
      }).setOrigin(0.5, 1).setDepth(14).setVisible(false);
      this.createAxisLabels();
      this.hud = new HudController({
        onStart: () => this.startGame(),
        onResetBreaker: () => this.resetBreaker(),
        onNextLevel: () => this.nextLevel(),
        onToggleMute: () => this.audio.toggleMute()
      });
      this.hud.setMuteVisual(this.audio.isMuted());
      this.hud.showTitle();
      void loadState("relay_surveyor_save", { highestLevel: 0, bestScore: 0 }).then((data) => {
        this.savedData = data;
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing") return;
        const g = this.screenToGrid(pointer.x, pointer.y);
        if (g) {
          this.setCursorGrid(g.x, g.y, true);
        }
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        void this.audio.initAndUnlock();
        const g = this.screenToGrid(pointer.x, pointer.y);
        if (!g) return;
        this.setCursorGrid(g.x, g.y, false);
        this.handleGridAction(g.x, g.y);
      });
      this.keyHandler = (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          this.setCursorGrid(Math.max(GRID_MIN_X, this.cursorGrid.x - 1), this.cursorGrid.y, true);
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          this.setCursorGrid(Math.min(GRID_MAX_X, this.cursorGrid.x + 1), this.cursorGrid.y, true);
        } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          this.setCursorGrid(this.cursorGrid.x, Math.min(GRID_MAX_Y, this.cursorGrid.y + 1), true);
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          this.setCursorGrid(this.cursorGrid.x, Math.max(GRID_MIN_Y, this.cursorGrid.y - 1), true);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (this.pendingCompleteModal && !this.completeDelayTimer) {
            this.nextLevel();
          } else {
            this.handleGridAction(this.cursorGrid.x, this.cursorGrid.y);
          }
        } else if (e.key === "r" || e.key === "R") {
          if (this.overloadActive) this.resetBreaker();
        } else if (e.key === "h" || e.key === "H") {
          this.hud.toggleHint();
        } else if (e.key === "m" || e.key === "M") {
          const muted = this.audio.toggleMute();
          this.hud.setMuteVisual(muted);
        }
      };
      window.addEventListener("keydown", this.keyHandler);
      this.resizeHandler = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.keyHandler) window.removeEventListener("keydown", this.keyHandler);
      });
      this.layoutViewport(this.scale.width, this.scale.height);
      this.loadLevel(0, true);
    }
    createAxisLabels() {
      this.axisLabels.forEach((t) => t.destroy());
      this.axisLabels = [];
      const style = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#7daac4"
      };
      for (let x = GRID_MIN_X; x <= GRID_MAX_X; x++) {
        if (x === 0) continue;
        const t = this.add.text(0, 0, String(x), style).setOrigin(0.5, 0).setDepth(3);
        t.setData("axis", "x");
        t.setData("val", x);
        this.axisLabels.push(t);
      }
      for (let y = GRID_MIN_Y; y <= GRID_MAX_Y; y++) {
        if (y === 0) continue;
        const t = this.add.text(0, 0, String(y), style).setOrigin(1, 0.5).setDepth(3);
        t.setData("axis", "y");
        t.setData("val", y);
        this.axisLabels.push(t);
      }
      const originTxt = this.add.text(0, 0, "0", { ...style, color: "#9ed4f0" }).setOrigin(1, 0).setDepth(3);
      originTxt.setData("axis", "origin");
      this.axisLabels.push(originTxt);
      const xTag = this.add.text(0, 0, "X", { ...style, fontSize: "12px", fontStyle: "bold", color: "#00e5ff" }).setOrigin(0, 0.5).setDepth(3);
      xTag.setData("axis", "xTag");
      this.axisLabels.push(xTag);
      const yTag = this.add.text(0, 0, "Y", { ...style, fontSize: "12px", fontStyle: "bold", color: "#00e5ff" }).setOrigin(0.5, 1).setDepth(3);
      yTag.setData("axis", "yTag");
      this.axisLabels.push(yTag);
    }
    layoutViewport(w, h) {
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
      const cols = GRID_MAX_X - GRID_MIN_X;
      const rows = GRID_MAX_Y - GRID_MIN_Y;
      this.cellSize = Math.max(18, Math.floor(Math.min(availW / (cols + 0.8), availH / (rows + 0.8))));
      this.originX = Math.round(this.viewW * 0.5);
      this.originY = Math.round(topSafe + availH * 0.5);
      this.drawStaticGrid();
      this.syncLevelSpritePositions();
    }
    gridToScreen(gx, gy) {
      return {
        x: this.originX + gx * this.cellSize,
        y: this.originY - gy * this.cellSize
      };
    }
    screenToGrid(sx, sy) {
      const gx = Math.round((sx - this.originX) / this.cellSize);
      const gy = Math.round((this.originY - sy) / this.cellSize);
      if (gx < GRID_MIN_X || gx > GRID_MAX_X || gy < GRID_MIN_Y || gy > GRID_MAX_Y) {
        return null;
      }
      return { x: gx, y: gy };
    }
    drawStaticGrid() {
      const g = this.gridGfx;
      g.clear();
      const left = this.originX + GRID_MIN_X * this.cellSize;
      const right = this.originX + GRID_MAX_X * this.cellSize;
      const top = this.originY - GRID_MAX_Y * this.cellSize;
      const bottom = this.originY - GRID_MIN_Y * this.cellSize;
      const pad = Math.round(this.cellSize * 0.45);
      g.fillStyle(266268, 0.56);
      g.fillRoundedRect(left - pad, top - pad, right - left + pad * 2, bottom - top + pad * 2, 12);
      g.lineStyle(1.5, 58879, 0.25);
      g.strokeRoundedRect(left - pad, top - pad, right - left + pad * 2, bottom - top + pad * 2, 12);
      for (let x = GRID_MIN_X; x <= GRID_MAX_X; x++) {
        const px = this.originX + x * this.cellSize;
        const isAxis = x === 0;
        g.lineStyle(isAxis ? 2 : 1, isAxis ? 58879 : 2843263, isAxis ? 0.65 : 0.32);
        g.lineBetween(px, top, px, bottom);
      }
      for (let y = GRID_MIN_Y; y <= GRID_MAX_Y; y++) {
        const py = this.originY - y * this.cellSize;
        const isAxis = y === 0;
        g.lineStyle(isAxis ? 2 : 1, isAxis ? 58879 : 2843263, isAxis ? 0.65 : 0.32);
        g.lineBetween(left, py, right, py);
      }
      g.fillStyle(5421272, 0.42);
      for (let x = GRID_MIN_X; x <= GRID_MAX_X; x++) {
        const px = this.originX + x * this.cellSize;
        for (let y = GRID_MIN_Y; y <= GRID_MAX_Y; y++) {
          const py = this.originY - y * this.cellSize;
          g.fillCircle(px, py, 1.6);
        }
      }
      const fontSize = this.cellSize < 30 ? "9px" : "11px";
      const showAll = this.cellSize >= 26;
      for (const lbl of this.axisLabels) {
        lbl.setFontSize(fontSize);
        const axis = lbl.getData("axis");
        const val = lbl.getData("val");
        if (axis === "x") {
          const visible = showAll || val % 2 === 0;
          lbl.setVisible(visible);
          lbl.setPosition(this.originX + val * this.cellSize, this.originY + 5);
        } else if (axis === "y") {
          const visible = showAll || val % 2 === 0;
          lbl.setVisible(visible);
          lbl.setPosition(this.originX - 6, this.originY - val * this.cellSize);
        } else if (axis === "origin") {
          lbl.setPosition(this.originX - 5, this.originY + 4);
        } else if (axis === "xTag") {
          lbl.setPosition(right + 6, this.originY);
        } else if (axis === "yTag") {
          lbl.setPosition(this.originX, top - 4);
        }
      }
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] || LEVELS[0];
    }
    startGame() {
      void this.audio.initAndUnlock();
      this.screen = "playing";
      this.score = 0;
      this.totalOverloads = 0;
      this.hud.showPlaying();
      this.loadLevel(0, false);
      this.audio.playReset();
    }
    loadLevel(index, isTitlePreview) {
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
        this.hud.updateOverload(false, "SIGNAL READY");
        this.setCursorGrid(0, 0, false);
      }
    }
    syncLevelSpritePositions() {
      const lvl = this.getCurrentLevel();
      const posA = this.gridToScreen(lvl.towerA.x, lvl.towerA.y);
      const posB = this.gridToScreen(lvl.towerB.x, lvl.towerB.y);
      const posT = this.gridToScreen(lvl.target.x, lvl.target.y);
      const towerScale = this.cellSize * 1.15 / 256;
      const repeaterScale = this.cellSize * 0.92 / 256;
      const holoScale = this.cellSize * 2.15 / 256;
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
      this.labelA.setText(`A (${lvl.towerA.x}, ${lvl.towerA.y})`).setPosition(posA.x, posA.y + labelOffset);
      this.labelB.setText(`B (${lvl.towerB.x}, ${lvl.towerB.y})`).setPosition(posB.x, posB.y + labelOffset);
      const mid1X = (posA.x + posT.x) * 0.5;
      const mid1Y = (posA.y + posT.y) * 0.5 - 16;
      const mid2X = (posT.x + posB.x) * 0.5;
      const mid2Y = (posT.y + posB.y) * 0.5 - 16;
      this.ratioLabel1.setPosition(mid1X, mid1Y);
      this.ratioLabel2.setPosition(mid2X, mid2Y);
    }
    setCursorGrid(gx, gy, playTick) {
      const changed = gx !== this.cursorGrid.x || gy !== this.cursorGrid.y;
      this.cursorGrid = { x: gx, y: gy };
      this.hasHovered = true;
      if (changed && playTick && this.screen === "playing") {
        this.audio.playTick();
      }
      const lvl = this.getCurrentLevel();
      let extra = "";
      if (lvl.type === "bisector" && this.bisectorStep === 2 && !this.levelComplete) {
        const dx = gx - lvl.target.x;
        const dy = gy - lvl.target.y;
        extra = `m = ${formatSlope(dx, dy)}`;
      }
      this.hud.updateCursor(this.cursorGrid, extra);
    }
    handleGridAction(gx, gy) {
      if (this.screen !== "playing" || this.levelComplete) return false;
      const lvl = this.getCurrentLevel();
      if (this.overloadActive) {
        if (this.overloadPoint && this.overloadPoint.x === gx && this.overloadPoint.y === gy) {
          this.resetBreaker();
          return true;
        }
        this.audio.playOverload();
        this.cameras.main.shake(120, 4e-3);
        return false;
      }
      if (gx === lvl.towerA.x && gy === lvl.towerA.y || gx === lvl.towerB.x && gy === lvl.towerB.y) {
        this.hud.updateOverload(false, "TOWER SITE OCCUPIED \u2014 PLOT BETWEEN A & B");
        return false;
      }
      if (lvl.type === "bisector" && this.bisectorStep === 2) {
        if (isPointOnPerpendicularBisector(lvl, { x: gx, y: gy })) {
          this.bisectorAnchor = { x: gx, y: gy };
          this.completeCurrentLevel();
          return true;
        } else {
          this.triggerOverload(gx, gy);
          return false;
        }
      }
      if (gx === lvl.target.x && gy === lvl.target.y) {
        if (lvl.type === "bisector") {
          this.bisectorStep = 2;
          this.audio.playPlace();
          this.audio.playLink();
          const posM = this.gridToScreen(lvl.target.x, lvl.target.y);
          this.repeaterSprite.setPosition(posM.x, posM.y).setVisible(true).setScale(0.01);
          const targetScale = this.cellSize * 0.92 / 256;
          this.tweens.add({
            targets: this.repeaterSprite,
            scale: targetScale,
            duration: 320,
            ease: "Back.easeOut"
          });
          this.spawnRing(posM.x, posM.y, 65437, this.cellSize * 1.9);
          this.hud.updateLevel(lvl, this.levelIndex, LEVELS.length, 2);
          this.hud.updateOverload(false, "MIDPOINT LOCKED \u2014 ANCHOR PERP CORRIDOR");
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
    triggerOverload(gx, gy) {
      this.overloadActive = true;
      this.overloadPoint = { x: gx, y: gy };
      this.totalOverloads += 1;
      this.levelOverloads += 1;
      const pos = this.gridToScreen(gx, gy);
      const repeaterScale = this.cellSize * 0.92 / 256;
      this.faultSprite.setPosition(pos.x, pos.y).setScale(repeaterScale).setVisible(true);
      this.faultBadge.setPosition(pos.x, pos.y - this.cellSize * 0.65).setVisible(true);
      this.audio.playOverload();
      this.cameras.main.shake(220, 8e-3);
      this.spawnRing(pos.x, pos.y, 16729190, this.cellSize * 2.2);
      this.emitSparks(pos.x, pos.y, 18);
      const lvl = this.getCurrentLevel();
      const posA = this.gridToScreen(lvl.towerA.x, lvl.towerA.y);
      const posB = this.gridToScreen(lvl.towerB.x, lvl.towerB.y);
      this.emitSparks(posA.x, posA.y, 10);
      this.emitSparks(posB.x, posB.y, 10);
      this.hud.updateStats(this.score, this.totalOverloads);
      this.hud.updateOverload(true, "SIGNAL DROP \u2014 OVERLOAD LOCKOUT");
      navigator.vibrate?.([35, 30, 50]);
    }
    resetBreaker() {
      if (!this.overloadActive) return;
      if (this.overloadPoint) {
        const pos = this.gridToScreen(this.overloadPoint.x, this.overloadPoint.y);
        this.spawnRing(pos.x, pos.y, 58879, this.cellSize * 1.6);
      }
      this.overloadActive = false;
      this.overloadPoint = null;
      this.faultSprite.setVisible(false);
      this.faultBadge.setVisible(false);
      this.audio.playReset();
      this.hud.updateOverload(false, "BREAKER RESET \u2014 SIGNAL READY");
      navigator.vibrate?.(15);
    }
    completeCurrentLevel() {
      const lvl = this.getCurrentLevel();
      this.levelComplete = true;
      this.pendingCompleteModal = true;
      this.completeDelayTimer = 1.35;
      const bonus = Math.max(400, 1500 - this.levelOverloads * 200);
      this.score += bonus;
      this.hud.updateStats(this.score, this.totalOverloads);
      this.hud.updateOverload(false, "FIBER LINK ESTABLISHED \u2014 CITIES EXPANDING");
      this.audio.playPlace();
      this.audio.playLink();
      this.audio.playComplete();
      navigator.vibrate?.(25);
      const posT = this.gridToScreen(lvl.target.x, lvl.target.y);
      const repeaterScale = this.cellSize * 0.92 / 256;
      this.repeaterSprite.setPosition(posT.x, posT.y).setVisible(true).setScale(0.01);
      this.tweens.add({
        targets: this.repeaterSprite,
        scale: repeaterScale,
        duration: 380,
        ease: "Back.easeOut"
      });
      this.spawnRing(posT.x, posT.y, 65437, this.cellSize * 2.5);
      if (lvl.type === "bisector" && this.bisectorAnchor) {
        const posQ = this.gridToScreen(this.bisectorAnchor.x, this.bisectorAnchor.y);
        this.bisectorNodeSprite.setPosition(posQ.x, posQ.y).setVisible(true).setScale(0.01);
        this.tweens.add({
          targets: this.bisectorNodeSprite,
          scale: repeaterScale * 0.85,
          duration: 380,
          ease: "Back.easeOut"
        });
        this.spawnRing(posQ.x, posQ.y, 16758861, this.cellSize * 2.1);
      }
      if (lvl.type === "partition" || lvl.type === "midpoint") {
        this.ratioLabel1.setText(`${lvl.ratioM} part${lvl.ratioM > 1 ? "s" : ""}`).setVisible(true);
        this.ratioLabel2.setText(`${lvl.ratioN} part${lvl.ratioN > 1 ? "s" : ""}`).setVisible(true);
      } else {
        this.ratioLabel1.setText("d(A,M)").setVisible(true);
        this.ratioLabel2.setText("d(M,B)").setVisible(true);
      }
      this.syncLevelSpritePositions();
      const nextHighest = Math.max(this.savedData.highestLevel, this.levelIndex + 1);
      const nextBest = Math.max(this.savedData.bestScore, this.score);
      this.savedData = { highestLevel: nextHighest, bestScore: nextBest };
      void saveState("relay_surveyor_save", this.savedData);
    }
    nextLevel() {
      void this.audio.initAndUnlock();
      this.audio.playReset();
      if (this.levelIndex + 1 >= LEVELS.length) {
        this.score = 0;
        this.totalOverloads = 0;
        this.screen = "playing";
        this.hud.showPlaying();
        this.loadLevel(0, false);
      } else {
        this.hud.showPlaying();
        this.loadLevel(this.levelIndex + 1, false);
      }
    }
    spawnRing(x, y, color, maxRadius) {
      this.rings.push({
        x,
        y,
        radius: 6,
        maxRadius,
        life: 0,
        maxLife: 0.65,
        color
      });
    }
    emitSparks(x, y, count) {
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
          color: Math.random() > 0.45 ? 16758861 : 16729190,
          size: 2 + Math.random() * 2.5
        });
      }
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.elapsed += dt;
      if (this.bgTile) {
        this.bgTile.tilePositionX += dt * 4;
        this.bgTile.tilePositionY += dt * 2;
      }
      if (this.levelComplete) {
        this.linkProgress = Math.min(1, this.linkProgress + dt * 2.4);
        this.holoGrow = Math.min(1, this.holoGrow + dt * 1.6);
        const holoScale = this.cellSize * 2.15 / 256 * this.holoGrow;
        const pulse = 1 + Math.sin(this.elapsed * 3.5) * 0.04;
        this.holoASprite.setScale(holoScale * pulse).setAlpha(0.85 * this.holoGrow).setRotation(this.elapsed * 0.25);
        this.holoBSprite.setScale(holoScale * pulse).setAlpha(0.85 * this.holoGrow).setRotation(-this.elapsed * 0.25);
      } else {
        this.holoASprite.setAlpha(0);
        this.holoBSprite.setAlpha(0);
      }
      if (this.pendingCompleteModal && this.screen === "playing" && this.completeDelayTimer > 0) {
        this.completeDelayTimer -= dt;
        if (this.completeDelayTimer <= 0) {
          this.completeDelayTimer = 0;
          const lvl = this.getCurrentLevel();
          const isFinal = this.levelIndex + 1 >= LEVELS.length;
          const bonus = Math.max(400, 1500 - this.levelOverloads * 200);
          const solLabel = lvl.type === "bisector" && this.bisectorAnchor ? `M(${lvl.target.x},${lvl.target.y}) \xB7 m=${formatSlope(
            this.bisectorAnchor.x - lvl.target.x,
            this.bisectorAnchor.y - lvl.target.y
          )}` : `(${lvl.target.x}, ${lvl.target.y})`;
          if (isFinal) {
            this.screen = "gameover";
          }
          this.hud.showLevelComplete({
            level: lvl,
            isFinal,
            bonus,
            levelOverloads: this.levelOverloads,
            totalScore: this.score,
            solutionLabel: solLabel
          });
        }
      }
      if (this.overloadActive && this.overloadPoint) {
        this.sparkSpawnAccum += dt;
        if (this.sparkSpawnAccum >= 0.12) {
          this.sparkSpawnAccum = 0;
          const pos = this.gridToScreen(this.overloadPoint.x, this.overloadPoint.y);
          this.emitSparks(pos.x, pos.y, 4);
        }
      }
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
      this.pollGamepad(dt);
      this.renderDynamicFx();
      this.renderCursorReticle();
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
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
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    renderDynamicFx() {
      const g = this.fxGfx;
      g.clear();
      const lvl = this.getCurrentLevel();
      const posA = this.gridToScreen(lvl.towerA.x, lvl.towerA.y);
      const posB = this.gridToScreen(lvl.towerB.x, lvl.towerB.y);
      const posT = this.gridToScreen(lvl.target.x, lvl.target.y);
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3);
      g.lineStyle(2, 58879, 0.35 + pulse * 0.25);
      g.strokeCircle(posA.x, posA.y, this.cellSize * (0.64 + pulse * 0.08));
      g.lineStyle(2, 16758861, 0.35 + pulse * 0.25);
      g.strokeCircle(posB.x, posB.y, this.cellSize * (0.64 + pulse * 0.08));
      this.drawDashedLine(g, posA.x, posA.y, posB.x, posB.y, 8, 6, 58879, this.levelComplete ? 0.2 : 0.45, 1.5);
      if (lvl.type === "bisector" && this.bisectorStep === 2 && !this.levelComplete && !this.overloadActive) {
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
            16758861,
            0.65,
            2
          );
        }
      }
      if (this.levelComplete) {
        const drawFiber = (x1, y1, x2, y2, color) => {
          const ex = x1 + (x2 - x1) * this.linkProgress;
          const ey = y1 + (y2 - y1) * this.linkProgress;
          g.lineStyle(8, color, 0.18);
          g.lineBetween(x1, y1, ex, ey);
          g.lineStyle(3.5, color, 0.85);
          g.lineBetween(x1, y1, ex, ey);
          g.lineStyle(1.4, 16777215, 0.95);
          g.lineBetween(x1, y1, ex, ey);
        };
        drawFiber(posA.x, posA.y, posT.x, posT.y, 58879);
        drawFiber(posT.x, posT.y, posB.x, posB.y, 65437);
        const t1 = this.elapsed * 0.9 % 1;
        const t2 = (this.elapsed * 0.9 + 0.5) % 1;
        for (const t of [t1, t2]) {
          const px1 = posA.x + (posT.x - posA.x) * t;
          const py1 = posA.y + (posT.y - posA.y) * t;
          g.fillStyle(16777215, 0.95);
          g.fillCircle(px1, py1, 3.8);
          const px2 = posT.x + (posB.x - posT.x) * t;
          const py2 = posT.y + (posB.y - posT.y) * t;
          g.fillStyle(65437, 0.95);
          g.fillCircle(px2, py2, 3.8);
        }
        if (lvl.type === "bisector" && this.bisectorAnchor) {
          const posQ = this.gridToScreen(this.bisectorAnchor.x, this.bisectorAnchor.y);
          const dx = posQ.x - posT.x;
          const dy = posQ.y - posT.y;
          const len = Math.hypot(dx, dy);
          if (len > 1) {
            const ux = dx / len;
            const uy = dy / len;
            const ext = this.cellSize * 7.5 * this.linkProgress;
            g.lineStyle(10, 16758861, 0.16);
            g.lineBetween(posT.x - ux * ext, posT.y - uy * ext, posT.x + ux * ext, posT.y + uy * ext);
            g.lineStyle(3, 16758861, 0.92);
            g.lineBetween(posT.x - ux * ext, posT.y - uy * ext, posT.x + ux * ext, posT.y + uy * ext);
            const abDx = posB.x - posA.x;
            const abDy = posB.y - posA.y;
            const abLen = Math.hypot(abDx, abDy);
            if (abLen > 1) {
              const ax = abDx / abLen * 14;
              const ay = abDy / abLen * 14;
              const bx = ux * 14;
              const by = uy * 14;
              g.lineStyle(2, 65437, 0.9);
              g.beginPath();
              g.moveTo(posT.x + ax, posT.y + ay);
              g.lineTo(posT.x + ax + bx, posT.y + ay + by);
              g.lineTo(posT.x + bx, posT.y + by);
              g.strokePath();
            }
          }
        }
        for (const center of [posA, posB]) {
          const count = 8;
          const rad = this.cellSize * 0.98 * this.holoGrow;
          for (let i = 0; i < count; i++) {
            const a = i / count * Math.PI * 2 + this.elapsed * 0.4;
            const sx = center.x + Math.cos(a) * rad;
            const sy = center.y + Math.sin(a) * rad;
            const h = (6 + 5 * Math.sin(this.elapsed * 4 + i * 1.3)) * this.holoGrow;
            g.lineStyle(2.5, i % 2 === 0 ? 58879 : 65437, 0.72 * this.holoGrow);
            g.lineBetween(sx, sy, sx, sy - h);
          }
        }
      }
      if (this.overloadActive && this.overloadPoint) {
        const posF = this.gridToScreen(this.overloadPoint.x, this.overloadPoint.y);
        this.drawElectricArc(g, posF.x, posF.y, posA.x, posA.y, 16729190);
        this.drawElectricArc(g, posF.x, posF.y, posB.x, posB.y, 16758861);
        const warnPulse = 0.5 + 0.5 * Math.sin(this.elapsed * 12);
        g.lineStyle(3, 16729190, 0.4 + warnPulse * 0.55);
        g.strokeCircle(posF.x, posF.y, this.cellSize * (0.58 + warnPulse * 0.14));
      }
      for (const r of this.rings) {
        const alpha = Math.max(0, 1 - r.life / r.maxLife);
        g.lineStyle(2.5, r.color, alpha);
        g.strokeCircle(r.x, r.y, r.radius);
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        g.fillStyle(s.color, alpha);
        g.fillCircle(s.x, s.y, s.size * alpha);
      }
    }
    renderCursorReticle() {
      const g = this.cursorGfx;
      g.clear();
      if (this.screen !== "playing" || !this.hasHovered || this.levelComplete) {
        this.cursorBadge.setVisible(false);
        return;
      }
      const pos = this.gridToScreen(this.cursorGrid.x, this.cursorGrid.y);
      const color = this.overloadActive ? 16729190 : 58879;
      this.drawDashedLine(g, pos.x, pos.y, pos.x, this.originY, 4, 4, color, 0.35, 1);
      this.drawDashedLine(g, pos.x, pos.y, this.originX, pos.y, 4, 4, color, 0.35, 1);
      const r = this.cellSize * 0.42;
      g.lineStyle(2, color, 0.92);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 6;
        const hx = pos.x + Math.cos(a) * r;
        const hy = pos.y + Math.sin(a) * r;
        if (i === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      g.closePath();
      g.strokePath();
      g.fillStyle(color, 0.95);
      g.fillCircle(pos.x, pos.y, 3);
      const lvl = this.getCurrentLevel();
      let txt = `(${this.cursorGrid.x}, ${this.cursorGrid.y})`;
      if (lvl.type === "bisector" && this.bisectorStep === 2 && !this.overloadActive) {
        const slope = formatSlope(this.cursorGrid.x - lvl.target.x, this.cursorGrid.y - lvl.target.y);
        txt += ` \xB7 m=${slope}`;
      }
      this.cursorBadge.setText(txt).setColor(this.overloadActive ? "#ff8da1" : "#00e5ff").setVisible(true);
      const flipX = pos.x > this.viewW - 140;
      const flipY = pos.y < 110;
      this.cursorBadge.setOrigin(flipX ? 1 : 0, flipY ? 0 : 1);
      this.cursorBadge.setPosition(pos.x + (flipX ? -14 : 14), pos.y + (flipY ? 14 : -14));
    }
    drawDashedLine(g, x1, y1, x2, y2, dash, gap, color, alpha, width) {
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
    drawElectricArc(g, x1, y1, x2, y2, color) {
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
    getStateSnapshot() {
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
        target: { ...lvl.target }
      };
    }
    setPaused(p) {
      this.paused = p;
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
      await document.fonts.ready;
    }
    const scene = new SurveyorScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#06101b",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.setPaused(false);
        });
      }
    });
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        scene.startGame();
      },
      placeAt(gx, gy) {
        return scene.handleGridAction(gx, gy);
      },
      resetBreaker() {
        scene.resetBreaker();
      },
      nextLevel() {
        scene.nextLevel();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXE3c2dqdy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9TdXJ2ZXlvclNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvaHVkLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFN1cnZleW9yU2NlbmUgfSBmcm9tICcuL1N1cnZleW9yU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IHNjZW5lID0gbmV3IFN1cnZleW9yU2NlbmUoKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjEwMWInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6ICcxMDAlJyxcbiAgICAgIGhlaWdodDogJzEwMCUnLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBwbGFjZUF0KGd4OiBudW1iZXIsIGd5OiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzY2VuZS5oYW5kbGVHcmlkQWN0aW9uKGd4LCBneSk7XG4gICAgfSxcbiAgICByZXNldEJyZWFrZXIoKSB7XG4gICAgICBzY2VuZS5yZXNldEJyZWFrZXIoKTtcbiAgICB9LFxuICAgIG5leHRMZXZlbCgpIHtcbiAgICAgIHNjZW5lLm5leHRMZXZlbCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIEdSSURfTUFYX1gsXG4gIEdSSURfTUFYX1ksXG4gIEdSSURfTUlOX1gsXG4gIEdSSURfTUlOX1ksXG4gIExFVkVMUyxcbiAgZm9ybWF0U2xvcGUsXG4gIGlzUG9pbnRPblBlcnBlbmRpY3VsYXJCaXNlY3Rvcixcbn0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgR3JpZFBvaW50LCBHYW1lU3RhdGVTbmFwc2hvdCwgTGV2ZWxDb25maWcsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBTdXJ2ZXlvckF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNob2Nrd2F2ZVJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFN1cnZleW9yU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogU3VydmV5b3JBdWRpbztcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgdG90YWxPdmVybG9hZHMgPSAwO1xuICBwcml2YXRlIGxldmVsT3ZlcmxvYWRzID0gMDtcbiAgcHJpdmF0ZSBvdmVybG9hZEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIG92ZXJsb2FkUG9pbnQ6IEdyaWRQb2ludCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJpc2VjdG9yU3RlcDogMSB8IDIgPSAxO1xuICBwcml2YXRlIGJpc2VjdG9yQW5jaG9yOiBHcmlkUG9pbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsZXZlbENvbXBsZXRlID0gZmFsc2U7XG4gIHByaXZhdGUgY29tcGxldGVEZWxheVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nQ29tcGxldGVNb2RhbCA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIEN1cnNvciAvIGlucHV0IHN0YXRlXG4gIHByaXZhdGUgY3Vyc29yR3JpZDogR3JpZFBvaW50ID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgaGFzSG92ZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRBID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgb3JpZ2luWCA9IDY0MDtcbiAgcHJpdmF0ZSBvcmlnaW5ZID0gMzYwO1xuICBwcml2YXRlIGNlbGxTaXplID0gNDg7XG5cbiAgLy8gUGhhc2VyIERpc3BsYXkgT2JqZWN0c1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGdyaWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3Vyc29yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYXhpc0xhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHRvd2VyQVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0b3dlckJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaG9sb0FTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaG9sb0JTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmVwZWF0ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmlzZWN0b3JOb2RlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZhdWx0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgbGFiZWxBITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxCITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmF0aW9MYWJlbDEhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByYXRpb0xhYmVsMiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGN1cnNvckJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmF1bHRCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFZpc3VhbCB0aW1lcnMgJiBwb29sc1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGhvbG9Hcm93ID0gMDtcbiAgcHJpdmF0ZSBsaW5rUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmluZ3M6IFNob2Nrd2F2ZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrU3Bhd25BY2N1bSA9IDA7XG4gIHByaXZhdGUgc2F2ZWREYXRhOiBTYXZlRGF0YSA9IHsgaGlnaGVzdExldmVsOiAwLCBiZXN0U2NvcmU6IDAgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5SGFuZGxlcj86IChlOiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3VydmV5b3JTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnRvdGFsT3ZlcmxvYWRzID0gMDtcbiAgICB0aGlzLmxldmVsT3ZlcmxvYWRzID0gMDtcbiAgICB0aGlzLm92ZXJsb2FkQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5vdmVybG9hZFBvaW50ID0gbnVsbDtcbiAgICB0aGlzLmJpc2VjdG9yU3RlcCA9IDE7XG4gICAgdGhpcy5iaXNlY3RvckFuY2hvciA9IG51bGw7XG4gICAgdGhpcy5sZXZlbENvbXBsZXRlID0gZmFsc2U7XG4gICAgdGhpcy5jb21wbGV0ZURlbGF5VGltZXIgPSAwO1xuICAgIHRoaXMucGVuZGluZ0NvbXBsZXRlTW9kYWwgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5ob2xvR3JvdyA9IDA7XG4gICAgdGhpcy5saW5rUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5yaW5ncyA9IFtdO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0b3BvX21hcCcsICdhc3NldHMvYmFja2dyb3VuZHMvdG9wb19tYXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXR5X3Rvd2VyJywgJ2Fzc2V0cy9zcHJpdGVzL2NpdHlfdG93ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZXBlYXRlcl9zdGF0aW9uJywgJ2Fzc2V0cy9zcHJpdGVzL3JlcGVhdGVyX3N0YXRpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdob2xvX3NreXNjcmFwZXJzJywgJ2Fzc2V0cy9zcHJpdGVzL2hvbG9fc2t5c2NyYXBlcnMucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgU3VydmV5b3JBdWRpbygpO1xuXG4gICAgLy8gVGlsZWQgdG9wb2dyYXBoaWMgYmFja2dyb3VuZFxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCAndG9wb19tYXAnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3RhdGljIGdyaWQgJiBjb250b3VyIGdyYXBoaWNzIGxheWVyXG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIER5bmFtaWMgZmliZXIgbGlua3MsIHB1bHNlcywgc3BhcmtzLCBhbmQgY29ycmlkb3JzIGxheWVyXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBIb2xvZ3JhcGhpYyBza3lzY3JhcGVyIGNpdHkgZXhwYW5zaW9uIHJpbmdzIChiZWhpbmQgdG93ZXJzKVxuICAgIHRoaXMuaG9sb0FTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdob2xvX3NreXNjcmFwZXJzJylcbiAgICAgIC5zZXREZXB0aCg0KVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgdGhpcy5ob2xvQlNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2hvbG9fc2t5c2NyYXBlcnMnKVxuICAgICAgLnNldERlcHRoKDQpXG4gICAgICAuc2V0QWxwaGEoMClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIC8vIENpdHkgdG93ZXJzIEEgYW5kIEJcbiAgICB0aGlzLnRvd2VyQVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaXR5X3Rvd2VyJykuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy50b3dlckJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdjaXR5X3Rvd2VyJylcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldFRpbnQoMHhmZmRmOWUpO1xuXG4gICAgLy8gUmVwZWF0ZXIgc3RhdGlvbiAoZXhhY3QgbWlkcG9pbnQvcGFydGl0aW9uKVxuICAgIHRoaXMucmVwZWF0ZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdyZXBlYXRlcl9zdGF0aW9uJylcbiAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU2Vjb25kYXJ5IG5vZGUgZm9yIHBlcnBlbmRpY3VsYXIgYmlzZWN0b3IgYW5jaG9yXG4gICAgdGhpcy5iaXNlY3Rvck5vZGVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdyZXBlYXRlcl9zdGF0aW9uJylcbiAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgLnNldFRpbnQoMHhmZmQyN2QpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBGYXVsdHkgc3Bhcmtpbmcgbm9kZSBvbiBvdmVybG9hZFxuICAgIHRoaXMuZmF1bHRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdyZXBlYXRlcl9zdGF0aW9uJylcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldFRpbnQoMHhmZjQ0NjYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDdXJzb3IgcmV0aWNsZSBncmFwaGljc1xuICAgIHRoaXMuY3Vyc29yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyBDcmlzcCBjYW52YXMgYmFkZ2VzXG4gICAgY29uc3QgYmFkZ2VTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2U4ZjdmZicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYxNjI2Y2MnLFxuICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgfTtcblxuICAgIHRoaXMubGFiZWxBID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyAuLi5iYWRnZVN0eWxlLCBjb2xvcjogJyMwMGU1ZmYnIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmxhYmVsQiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHsgLi4uYmFkZ2VTdHlsZSwgY29sb3I6ICcjZmZiODRkJyB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5yYXRpb0xhYmVsMSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywgeyAuLi5iYWRnZVN0eWxlLCBjb2xvcjogJyMwMGZmOWQnLCBmb250U2l6ZTogJzExcHgnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJhdGlvTGFiZWwyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7IC4uLmJhZGdlU3R5bGUsIGNvbG9yOiAnIzAwZmY5ZCcsIGZvbnRTaXplOiAnMTFweCcgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY3Vyc29yQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHsgLi4uYmFkZ2VTdHlsZSwgY29sb3I6ICcjMDBlNWZmJywgZm9udFNpemU6ICcxMnB4JyB9KVxuICAgICAgLnNldE9yaWdpbigwLCAxKVxuICAgICAgLnNldERlcHRoKDEzKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZmF1bHRCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnT1ZFUkxPQUQhIENMSUNLIFRPIFJFU0VUJywge1xuICAgICAgICAuLi5iYWRnZVN0eWxlLFxuICAgICAgICBjb2xvcjogJyNmZmNjZDUnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjOGMxMDI4ZWUnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gQnVpbGQgYXhpcyBjb29yZGluYXRlIGxhYmVscyBwb29sXG4gICAgdGhpcy5jcmVhdGVBeGlzTGFiZWxzKCk7XG5cbiAgICAvLyBJbml0aWFsaXplIEhVRFxuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uUmVzZXRCcmVha2VyOiAoKSA9PiB0aGlzLnJlc2V0QnJlYWtlcigpLFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHRoaXMubmV4dExldmVsKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgIH0pO1xuICAgIHRoaXMuaHVkLnNldE11dGVWaXN1YWwodGhpcy5hdWRpby5pc011dGVkKCkpO1xuICAgIHRoaXMuaHVkLnNob3dUaXRsZSgpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseVxuICAgIHZvaWQgbG9hZFN0YXRlPFNhdmVEYXRhPigncmVsYXlfc3VydmV5b3Jfc2F2ZScsIHsgaGlnaGVzdExldmVsOiAwLCBiZXN0U2NvcmU6IDAgfSkudGhlbigoZGF0YSkgPT4ge1xuICAgICAgdGhpcy5zYXZlZERhdGEgPSBkYXRhO1xuICAgIH0pO1xuXG4gICAgLy8gUG9pbnRlciBpbnB1dFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgZyA9IHRoaXMuc2NyZWVuVG9HcmlkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChnKSB7XG4gICAgICAgIHRoaXMuc2V0Q3Vyc29yR3JpZChnLngsIGcueSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBjb25zdCBnID0gdGhpcy5zY3JlZW5Ub0dyaWQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKCFnKSByZXR1cm47XG4gICAgICB0aGlzLnNldEN1cnNvckdyaWQoZy54LCBnLnksIGZhbHNlKTtcbiAgICAgIHRoaXMuaGFuZGxlR3JpZEFjdGlvbihnLngsIGcueSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBpbnB1dFxuICAgIHRoaXMua2V5SGFuZGxlciA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICAgIHRoaXMuc2V0Q3Vyc29yR3JpZChNYXRoLm1heChHUklEX01JTl9YLCB0aGlzLmN1cnNvckdyaWQueCAtIDEpLCB0aGlzLmN1cnNvckdyaWQueSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIHRoaXMuc2V0Q3Vyc29yR3JpZChNYXRoLm1pbihHUklEX01BWF9YLCB0aGlzLmN1cnNvckdyaWQueCArIDEpLCB0aGlzLmN1cnNvckdyaWQueSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSB7XG4gICAgICAgIHRoaXMuc2V0Q3Vyc29yR3JpZCh0aGlzLmN1cnNvckdyaWQueCwgTWF0aC5taW4oR1JJRF9NQVhfWSwgdGhpcy5jdXJzb3JHcmlkLnkgKyAxKSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dEb3duJyB8fCBlLmtleSA9PT0gJ3MnIHx8IGUua2V5ID09PSAnUycpIHtcbiAgICAgICAgdGhpcy5zZXRDdXJzb3JHcmlkKHRoaXMuY3Vyc29yR3JpZC54LCBNYXRoLm1heChHUklEX01JTl9ZLCB0aGlzLmN1cnNvckdyaWQueSAtIDEpLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLnBlbmRpbmdDb21wbGV0ZU1vZGFsICYmICF0aGlzLmNvbXBsZXRlRGVsYXlUaW1lcikge1xuICAgICAgICAgIHRoaXMubmV4dExldmVsKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVHcmlkQWN0aW9uKHRoaXMuY3Vyc29yR3JpZC54LCB0aGlzLmN1cnNvckdyaWQueSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICAgIGlmICh0aGlzLm92ZXJsb2FkQWN0aXZlKSB0aGlzLnJlc2V0QnJlYWtlcigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ2gnIHx8IGUua2V5ID09PSAnSCcpIHtcbiAgICAgICAgdGhpcy5odWQudG9nZ2xlSGludCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5odWQuc2V0TXV0ZVZpc3VhbChtdXRlZCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5SGFuZGxlcik7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZVxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRWaWV3cG9ydChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgaWYgKHRoaXMua2V5SGFuZGxlcikgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleUhhbmRsZXIpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5pdGlhbCBsYXlvdXQgJiBsb2FkIGxldmVsIDAgZm9yIGFuaW1hdGVkIHRpdGxlIGJhY2tkcm9wXG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUF4aXNMYWJlbHMoKTogdm9pZCB7XG4gICAgdGhpcy5heGlzTGFiZWxzLmZvckVhY2goKHQpID0+IHQuZGVzdHJveSgpKTtcbiAgICB0aGlzLmF4aXNMYWJlbHMgPSBbXTtcbiAgICBjb25zdCBzdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyM3ZGFhYzQnLFxuICAgIH07XG4gICAgZm9yIChsZXQgeCA9IEdSSURfTUlOX1g7IHggPD0gR1JJRF9NQVhfWDsgeCsrKSB7XG4gICAgICBpZiAoeCA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBTdHJpbmcoeCksIHN0eWxlKS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgzKTtcbiAgICAgIHQuc2V0RGF0YSgnYXhpcycsICd4Jyk7XG4gICAgICB0LnNldERhdGEoJ3ZhbCcsIHgpO1xuICAgICAgdGhpcy5heGlzTGFiZWxzLnB1c2godCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSBHUklEX01JTl9ZOyB5IDw9IEdSSURfTUFYX1k7IHkrKykge1xuICAgICAgaWYgKHkgPT09IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgU3RyaW5nKHkpLCBzdHlsZSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMyk7XG4gICAgICB0LnNldERhdGEoJ2F4aXMnLCAneScpO1xuICAgICAgdC5zZXREYXRhKCd2YWwnLCB5KTtcbiAgICAgIHRoaXMuYXhpc0xhYmVscy5wdXNoKHQpO1xuICAgIH1cbiAgICAvLyBPcmlnaW4gYW5kIGF4aXMgbGV0dGVyIGJhZGdlc1xuICAgIGNvbnN0IG9yaWdpblR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzAnLCB7IC4uLnN0eWxlLCBjb2xvcjogJyM5ZWQ0ZjAnIH0pLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgzKTtcbiAgICBvcmlnaW5UeHQuc2V0RGF0YSgnYXhpcycsICdvcmlnaW4nKTtcbiAgICB0aGlzLmF4aXNMYWJlbHMucHVzaChvcmlnaW5UeHQpO1xuXG4gICAgY29uc3QgeFRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnWCcsIHsgLi4uc3R5bGUsIGZvbnRTaXplOiAnMTJweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyMwMGU1ZmYnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzKTtcbiAgICB4VGFnLnNldERhdGEoJ2F4aXMnLCAneFRhZycpO1xuICAgIHRoaXMuYXhpc0xhYmVscy5wdXNoKHhUYWcpO1xuXG4gICAgY29uc3QgeVRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnWScsIHsgLi4uc3R5bGUsIGZvbnRTaXplOiAnMTJweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyMwMGU1ZmYnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgzKTtcbiAgICB5VGFnLnNldERhdGEoJ2F4aXMnLCAneVRhZycpO1xuICAgIHRoaXMuYXhpc0xhYmVscy5wdXNoKHlUYWcpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWV3cG9ydCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgyNDAsIGgpO1xuXG4gICAgaWYgKHRoaXMuYmdUaWxlKSB7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0ID8gNjYgOiA4NDtcbiAgICBjb25zdCBib3R0b21TYWZlID0gY29tcGFjdCA/IDUyIDogNjg7XG4gICAgY29uc3Qgc2lkZVNhZmUgPSBjb21wYWN0ID8gMjggOiA0NDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIwMCwgdGhpcy52aWV3VyAtIHNpZGVTYWZlICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTQwLCB0aGlzLnZpZXdIIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3QgY29scyA9IEdSSURfTUFYX1ggLSBHUklEX01JTl9YOyAvLyAxNlxuICAgIGNvbnN0IHJvd3MgPSBHUklEX01BWF9ZIC0gR1JJRF9NSU5fWTsgLy8gMTBcblxuICAgIHRoaXMuY2VsbFNpemUgPSBNYXRoLm1heCgxOCwgTWF0aC5mbG9vcihNYXRoLm1pbihhdmFpbFcgLyAoY29scyArIDAuOCksIGF2YWlsSCAvIChyb3dzICsgMC44KSkpKTtcbiAgICB0aGlzLm9yaWdpblggPSBNYXRoLnJvdW5kKHRoaXMudmlld1cgKiAwLjUpO1xuICAgIHRoaXMub3JpZ2luWSA9IE1hdGgucm91bmQodG9wU2FmZSArIGF2YWlsSCAqIDAuNSk7XG5cbiAgICB0aGlzLmRyYXdTdGF0aWNHcmlkKCk7XG4gICAgdGhpcy5zeW5jTGV2ZWxTcHJpdGVQb3NpdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ3JpZFRvU2NyZWVuKGd4OiBudW1iZXIsIGd5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLm9yaWdpblggKyBneCAqIHRoaXMuY2VsbFNpemUsXG4gICAgICB5OiB0aGlzLm9yaWdpblkgLSBneSAqIHRoaXMuY2VsbFNpemUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9HcmlkKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiBHcmlkUG9pbnQgfCBudWxsIHtcbiAgICBjb25zdCBneCA9IE1hdGgucm91bmQoKHN4IC0gdGhpcy5vcmlnaW5YKSAvIHRoaXMuY2VsbFNpemUpO1xuICAgIGNvbnN0IGd5ID0gTWF0aC5yb3VuZCgodGhpcy5vcmlnaW5ZIC0gc3kpIC8gdGhpcy5jZWxsU2l6ZSk7XG4gICAgaWYgKGd4IDwgR1JJRF9NSU5fWCB8fCBneCA+IEdSSURfTUFYX1ggfHwgZ3kgPCBHUklEX01JTl9ZIHx8IGd5ID4gR1JJRF9NQVhfWSkge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiB7IHg6IGd4LCB5OiBneSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGljR3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ncmlkR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGxlZnQgPSB0aGlzLm9yaWdpblggKyBHUklEX01JTl9YICogdGhpcy5jZWxsU2l6ZTtcbiAgICBjb25zdCByaWdodCA9IHRoaXMub3JpZ2luWCArIEdSSURfTUFYX1ggKiB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IHRvcCA9IHRoaXMub3JpZ2luWSAtIEdSSURfTUFYX1kgKiB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IGJvdHRvbSA9IHRoaXMub3JpZ2luWSAtIEdSSURfTUlOX1kgKiB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IHBhZCA9IE1hdGgucm91bmQodGhpcy5jZWxsU2l6ZSAqIDAuNDUpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgY2FydG9ncmFwaGljIHBsYXRlIGJlaGluZCBjb29yZGluYXRlIGdyaWQgZm9yIGhpZ2ggY29udHJhc3RcbiAgICBnLmZpbGxTdHlsZSgweDA0MTAxYywgMC41Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobGVmdCAtIHBhZCwgdG9wIC0gcGFkLCByaWdodCAtIGxlZnQgKyBwYWQgKiAyLCBib3R0b20gLSB0b3AgKyBwYWQgKiAyLCAxMik7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDAwZTVmZiwgMC4yNSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0IC0gcGFkLCB0b3AgLSBwYWQsIHJpZ2h0IC0gbGVmdCArIHBhZCAqIDIsIGJvdHRvbSAtIHRvcCArIHBhZCAqIDIsIDEyKTtcblxuICAgIC8vIE1pbm9yIGdyaWQgbGluZXNcbiAgICBmb3IgKGxldCB4ID0gR1JJRF9NSU5fWDsgeCA8PSBHUklEX01BWF9YOyB4KyspIHtcbiAgICAgIGNvbnN0IHB4ID0gdGhpcy5vcmlnaW5YICsgeCAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjb25zdCBpc0F4aXMgPSB4ID09PSAwO1xuICAgICAgZy5saW5lU3R5bGUoaXNBeGlzID8gMiA6IDEsIGlzQXhpcyA/IDB4MDBlNWZmIDogMHgyYjYyN2YsIGlzQXhpcyA/IDAuNjUgOiAwLjMyKTtcbiAgICAgIGcubGluZUJldHdlZW4ocHgsIHRvcCwgcHgsIGJvdHRvbSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgeSA9IEdSSURfTUlOX1k7IHkgPD0gR1JJRF9NQVhfWTsgeSsrKSB7XG4gICAgICBjb25zdCBweSA9IHRoaXMub3JpZ2luWSAtIHkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgY29uc3QgaXNBeGlzID0geSA9PT0gMDtcbiAgICAgIGcubGluZVN0eWxlKGlzQXhpcyA/IDIgOiAxLCBpc0F4aXMgPyAweDAwZTVmZiA6IDB4MmI2MjdmLCBpc0F4aXMgPyAwLjY1IDogMC4zMik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGxlZnQsIHB5LCByaWdodCwgcHkpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIGludGVyc2VjdGlvbiBkb3RzXG4gICAgZy5maWxsU3R5bGUoMHg1MmI4ZDgsIDAuNDIpO1xuICAgIGZvciAobGV0IHggPSBHUklEX01JTl9YOyB4IDw9IEdSSURfTUFYX1g7IHgrKykge1xuICAgICAgY29uc3QgcHggPSB0aGlzLm9yaWdpblggKyB4ICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgIGZvciAobGV0IHkgPSBHUklEX01JTl9ZOyB5IDw9IEdSSURfTUFYX1k7IHkrKykge1xuICAgICAgICBjb25zdCBweSA9IHRoaXMub3JpZ2luWSAtIHkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCAxLjYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGF4aXMgbGFiZWxzIGNsZWFubHlcbiAgICBjb25zdCBmb250U2l6ZSA9IHRoaXMuY2VsbFNpemUgPCAzMCA/ICc5cHgnIDogJzExcHgnO1xuICAgIGNvbnN0IHNob3dBbGwgPSB0aGlzLmNlbGxTaXplID49IDI2O1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMuYXhpc0xhYmVscykge1xuICAgICAgbGJsLnNldEZvbnRTaXplKGZvbnRTaXplKTtcbiAgICAgIGNvbnN0IGF4aXMgPSBsYmwuZ2V0RGF0YSgnYXhpcycpIGFzIHN0cmluZztcbiAgICAgIGNvbnN0IHZhbCA9IGxibC5nZXREYXRhKCd2YWwnKSBhcyBudW1iZXI7XG4gICAgICBpZiAoYXhpcyA9PT0gJ3gnKSB7XG4gICAgICAgIGNvbnN0IHZpc2libGUgPSBzaG93QWxsIHx8IHZhbCAlIDIgPT09IDA7XG4gICAgICAgIGxibC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24odGhpcy5vcmlnaW5YICsgdmFsICogdGhpcy5jZWxsU2l6ZSwgdGhpcy5vcmlnaW5ZICsgNSk7XG4gICAgICB9IGVsc2UgaWYgKGF4aXMgPT09ICd5Jykge1xuICAgICAgICBjb25zdCB2aXNpYmxlID0gc2hvd0FsbCB8fCB2YWwgJSAyID09PSAwO1xuICAgICAgICBsYmwuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKHRoaXMub3JpZ2luWCAtIDYsIHRoaXMub3JpZ2luWSAtIHZhbCAqIHRoaXMuY2VsbFNpemUpO1xuICAgICAgfSBlbHNlIGlmIChheGlzID09PSAnb3JpZ2luJykge1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24odGhpcy5vcmlnaW5YIC0gNSwgdGhpcy5vcmlnaW5ZICsgNCk7XG4gICAgICB9IGVsc2UgaWYgKGF4aXMgPT09ICd4VGFnJykge1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24ocmlnaHQgKyA2LCB0aGlzLm9yaWdpblkpO1xuICAgICAgfSBlbHNlIGlmIChheGlzID09PSAneVRhZycpIHtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKHRoaXMub3JpZ2luWCwgdG9wIC0gNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50TGV2ZWwoKTogTGV2ZWxDb25maWcge1xuICAgIHJldHVybiBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XSB8fCBMRVZFTFNbMF07XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbE92ZXJsb2FkcyA9IDA7XG4gICAgdGhpcy5odWQuc2hvd1BsYXlpbmcoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5UmVzZXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIGlzVGl0bGVQcmV2aWV3OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIHRoaXMubGV2ZWxPdmVybG9hZHMgPSAwO1xuICAgIHRoaXMub3ZlcmxvYWRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJsb2FkUG9pbnQgPSBudWxsO1xuICAgIHRoaXMuYmlzZWN0b3JTdGVwID0gMTtcbiAgICB0aGlzLmJpc2VjdG9yQW5jaG9yID0gbnVsbDtcbiAgICB0aGlzLmxldmVsQ29tcGxldGUgPSBpc1RpdGxlUHJldmlldztcbiAgICB0aGlzLmNvbXBsZXRlRGVsYXlUaW1lciA9IDA7XG4gICAgdGhpcy5wZW5kaW5nQ29tcGxldGVNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMuaG9sb0dyb3cgPSBpc1RpdGxlUHJldmlldyA/IDEgOiAwO1xuICAgIHRoaXMubGlua1Byb2dyZXNzID0gaXNUaXRsZVByZXZpZXcgPyAxIDogMDtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMucmluZ3MgPSBbXTtcblxuICAgIHRoaXMucmVwZWF0ZXJTcHJpdGUuc2V0VmlzaWJsZShpc1RpdGxlUHJldmlldyk7XG4gICAgdGhpcy5iaXNlY3Rvck5vZGVTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5mYXVsdFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmZhdWx0QmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5yYXRpb0xhYmVsMS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJhdGlvTGFiZWwyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5zeW5jTGV2ZWxTcHJpdGVQb3NpdGlvbnMoKTtcblxuICAgIGlmICghaXNUaXRsZVByZXZpZXcpIHtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUxldmVsKGx2bCwgdGhpcy5sZXZlbEluZGV4LCBMRVZFTFMubGVuZ3RoLCB0aGlzLmJpc2VjdG9yU3RlcCk7XG4gICAgICB0aGlzLmh1ZC51cGRhdGVTdGF0cyh0aGlzLnNjb3JlLCB0aGlzLnRvdGFsT3ZlcmxvYWRzKTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZU92ZXJsb2FkKGZhbHNlLCAnU0lHTkFMIFJFQURZJyk7XG4gICAgICB0aGlzLnNldEN1cnNvckdyaWQoMCwgMCwgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0xldmVsU3ByaXRlUG9zaXRpb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgcG9zQSA9IHRoaXMuZ3JpZFRvU2NyZWVuKGx2bC50b3dlckEueCwgbHZsLnRvd2VyQS55KTtcbiAgICBjb25zdCBwb3NCID0gdGhpcy5ncmlkVG9TY3JlZW4obHZsLnRvd2VyQi54LCBsdmwudG93ZXJCLnkpO1xuICAgIGNvbnN0IHBvc1QgPSB0aGlzLmdyaWRUb1NjcmVlbihsdmwudGFyZ2V0LngsIGx2bC50YXJnZXQueSk7XG5cbiAgICBjb25zdCB0b3dlclNjYWxlID0gKHRoaXMuY2VsbFNpemUgKiAxLjE1KSAvIDI1NjtcbiAgICBjb25zdCByZXBlYXRlclNjYWxlID0gKHRoaXMuY2VsbFNpemUgKiAwLjkyKSAvIDI1NjtcbiAgICBjb25zdCBob2xvU2NhbGUgPSAodGhpcy5jZWxsU2l6ZSAqIDIuMTUpIC8gMjU2O1xuXG4gICAgdGhpcy50b3dlckFTcHJpdGUuc2V0UG9zaXRpb24ocG9zQS54LCBwb3NBLnkpLnNldFNjYWxlKHRvd2VyU2NhbGUpO1xuICAgIHRoaXMudG93ZXJCU3ByaXRlLnNldFBvc2l0aW9uKHBvc0IueCwgcG9zQi55KS5zZXRTY2FsZSh0b3dlclNjYWxlKTtcblxuICAgIHRoaXMuaG9sb0FTcHJpdGUuc2V0UG9zaXRpb24ocG9zQS54LCBwb3NBLnkpLnNldFNjYWxlKGhvbG9TY2FsZSAqIHRoaXMuaG9sb0dyb3cpO1xuICAgIHRoaXMuaG9sb0JTcHJpdGUuc2V0UG9zaXRpb24ocG9zQi54LCBwb3NCLnkpLnNldFNjYWxlKGhvbG9TY2FsZSAqIHRoaXMuaG9sb0dyb3cpO1xuXG4gICAgdGhpcy5yZXBlYXRlclNwcml0ZS5zZXRQb3NpdGlvbihwb3NULngsIHBvc1QueSkuc2V0U2NhbGUocmVwZWF0ZXJTY2FsZSk7XG5cbiAgICBpZiAodGhpcy5iaXNlY3RvckFuY2hvcikge1xuICAgICAgY29uc3QgcG9zUSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMuYmlzZWN0b3JBbmNob3IueCwgdGhpcy5iaXNlY3RvckFuY2hvci55KTtcbiAgICAgIHRoaXMuYmlzZWN0b3JOb2RlU3ByaXRlLnNldFBvc2l0aW9uKHBvc1EueCwgcG9zUS55KS5zZXRTY2FsZShyZXBlYXRlclNjYWxlICogMC44NSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMub3ZlcmxvYWRQb2ludCkge1xuICAgICAgY29uc3QgcG9zRiA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMub3ZlcmxvYWRQb2ludC54LCB0aGlzLm92ZXJsb2FkUG9pbnQueSk7XG4gICAgICB0aGlzLmZhdWx0U3ByaXRlLnNldFBvc2l0aW9uKHBvc0YueCwgcG9zRi55KS5zZXRTY2FsZShyZXBlYXRlclNjYWxlKTtcbiAgICAgIHRoaXMuZmF1bHRCYWRnZS5zZXRQb3NpdGlvbihwb3NGLngsIHBvc0YueSAtIHRoaXMuY2VsbFNpemUgKiAwLjY1KTtcbiAgICB9XG5cbiAgICBjb25zdCBsYWJlbE9mZnNldCA9IE1hdGgucm91bmQodGhpcy5jZWxsU2l6ZSAqIDAuNjYpO1xuICAgIHRoaXMubGFiZWxBXG4gICAgICAuc2V0VGV4dChgQSAoJHtsdmwudG93ZXJBLnh9LCAke2x2bC50b3dlckEueX0pYClcbiAgICAgIC5zZXRQb3NpdGlvbihwb3NBLngsIHBvc0EueSArIGxhYmVsT2Zmc2V0KTtcbiAgICB0aGlzLmxhYmVsQlxuICAgICAgLnNldFRleHQoYEIgKCR7bHZsLnRvd2VyQi54fSwgJHtsdmwudG93ZXJCLnl9KWApXG4gICAgICAuc2V0UG9zaXRpb24ocG9zQi54LCBwb3NCLnkgKyBsYWJlbE9mZnNldCk7XG5cbiAgICAvLyBSYXRpbyBtYXJrZXIgcGlsbHMgYWxvbmcgQS0+VCBhbmQgVC0+QlxuICAgIGNvbnN0IG1pZDFYID0gKHBvc0EueCArIHBvc1QueCkgKiAwLjU7XG4gICAgY29uc3QgbWlkMVkgPSAocG9zQS55ICsgcG9zVC55KSAqIDAuNSAtIDE2O1xuICAgIGNvbnN0IG1pZDJYID0gKHBvc1QueCArIHBvc0IueCkgKiAwLjU7XG4gICAgY29uc3QgbWlkMlkgPSAocG9zVC55ICsgcG9zQi55KSAqIDAuNSAtIDE2O1xuICAgIHRoaXMucmF0aW9MYWJlbDEuc2V0UG9zaXRpb24obWlkMVgsIG1pZDFZKTtcbiAgICB0aGlzLnJhdGlvTGFiZWwyLnNldFBvc2l0aW9uKG1pZDJYLCBtaWQyWSk7XG4gIH1cblxuICBwcml2YXRlIHNldEN1cnNvckdyaWQoZ3g6IG51bWJlciwgZ3k6IG51bWJlciwgcGxheVRpY2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjaGFuZ2VkID0gZ3ggIT09IHRoaXMuY3Vyc29yR3JpZC54IHx8IGd5ICE9PSB0aGlzLmN1cnNvckdyaWQueTtcbiAgICB0aGlzLmN1cnNvckdyaWQgPSB7IHg6IGd4LCB5OiBneSB9O1xuICAgIHRoaXMuaGFzSG92ZXJlZCA9IHRydWU7XG4gICAgaWYgKGNoYW5nZWQgJiYgcGxheVRpY2sgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljaygpO1xuICAgIH1cbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGxldCBleHRyYSA9ICcnO1xuICAgIGlmIChsdmwudHlwZSA9PT0gJ2Jpc2VjdG9yJyAmJiB0aGlzLmJpc2VjdG9yU3RlcCA9PT0gMiAmJiAhdGhpcy5sZXZlbENvbXBsZXRlKSB7XG4gICAgICBjb25zdCBkeCA9IGd4IC0gbHZsLnRhcmdldC54O1xuICAgICAgY29uc3QgZHkgPSBneSAtIGx2bC50YXJnZXQueTtcbiAgICAgIGV4dHJhID0gYG0gPSAke2Zvcm1hdFNsb3BlKGR4LCBkeSl9YDtcbiAgICB9XG4gICAgdGhpcy5odWQudXBkYXRlQ3Vyc29yKHRoaXMuY3Vyc29yR3JpZCwgZXh0cmEpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUdyaWRBY3Rpb24oZ3g6IG51bWJlciwgZ3k6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubGV2ZWxDb21wbGV0ZSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG5cbiAgICAvLyBJZiBvdmVybG9hZGVkLCBjbGlja2luZyB0aGUgc3BhcmtpbmcgZmF1bHR5IHN0YXRpb24gcmVzZXRzIHRoZSBicmVha2VyIVxuICAgIGlmICh0aGlzLm92ZXJsb2FkQWN0aXZlKSB7XG4gICAgICBpZiAodGhpcy5vdmVybG9hZFBvaW50ICYmIHRoaXMub3ZlcmxvYWRQb2ludC54ID09PSBneCAmJiB0aGlzLm92ZXJsb2FkUG9pbnQueSA9PT0gZ3kpIHtcbiAgICAgICAgdGhpcy5yZXNldEJyZWFrZXIoKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgICAvLyBMb2NrZWQgb3V0OiBidXp6IGZlZWRiYWNrXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlPdmVybG9hZCgpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTIwLCAwLjAwNCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWdub3JlIGNsaWNraW5nIGRpcmVjdGx5IG9uIFRvd2VyIEEgb3IgVG93ZXIgQlxuICAgIGlmIChcbiAgICAgIChneCA9PT0gbHZsLnRvd2VyQS54ICYmIGd5ID09PSBsdmwudG93ZXJBLnkpIHx8XG4gICAgICAoZ3ggPT09IGx2bC50b3dlckIueCAmJiBneSA9PT0gbHZsLnRvd2VyQi55KVxuICAgICkge1xuICAgICAgdGhpcy5odWQudXBkYXRlT3ZlcmxvYWQoZmFsc2UsICdUT1dFUiBTSVRFIE9DQ1VQSUVEIFx1MjAxNCBQTE9UIEJFVFdFRU4gQSAmIEInKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBCaXNlY3RvciBTdGVwIDI6IGNoZWNrIHBlcnBlbmRpY3VsYXIgYmlzZWN0b3IgY29uZGl0aW9uXG4gICAgaWYgKGx2bC50eXBlID09PSAnYmlzZWN0b3InICYmIHRoaXMuYmlzZWN0b3JTdGVwID09PSAyKSB7XG4gICAgICBpZiAoaXNQb2ludE9uUGVycGVuZGljdWxhckJpc2VjdG9yKGx2bCwgeyB4OiBneCwgeTogZ3kgfSkpIHtcbiAgICAgICAgdGhpcy5iaXNlY3RvckFuY2hvciA9IHsgeDogZ3gsIHk6IGd5IH07XG4gICAgICAgIHRoaXMuY29tcGxldGVDdXJyZW50TGV2ZWwoKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRyaWdnZXJPdmVybG9hZChneCwgZ3kpO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RhbmRhcmQgTWlkcG9pbnQsIFBhcnRpdGlvbiwgb3IgQmlzZWN0b3IgU3RlcCAxXG4gICAgaWYgKGd4ID09PSBsdmwudGFyZ2V0LnggJiYgZ3kgPT09IGx2bC50YXJnZXQueSkge1xuICAgICAgaWYgKGx2bC50eXBlID09PSAnYmlzZWN0b3InKSB7XG4gICAgICAgIC8vIExvY2sgaW4gTWlkcG9pbnQgTSBhbmQgYWR2YW5jZSB0byBTdGVwIDJcbiAgICAgICAgdGhpcy5iaXNlY3RvclN0ZXAgPSAyO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQbGFjZSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMaW5rKCk7XG4gICAgICAgIGNvbnN0IHBvc00gPSB0aGlzLmdyaWRUb1NjcmVlbihsdmwudGFyZ2V0LngsIGx2bC50YXJnZXQueSk7XG4gICAgICAgIHRoaXMucmVwZWF0ZXJTcHJpdGUuc2V0UG9zaXRpb24ocG9zTS54LCBwb3NNLnkpLnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUoMC4wMSk7XG4gICAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gKHRoaXMuY2VsbFNpemUgKiAwLjkyKSAvIDI1NjtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLnJlcGVhdGVyU3ByaXRlLFxuICAgICAgICAgIHNjYWxlOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zcGF3blJpbmcocG9zTS54LCBwb3NNLnksIDB4MDBmZjlkLCB0aGlzLmNlbGxTaXplICogMS45KTtcbiAgICAgICAgdGhpcy5odWQudXBkYXRlTGV2ZWwobHZsLCB0aGlzLmxldmVsSW5kZXgsIExFVkVMUy5sZW5ndGgsIDIpO1xuICAgICAgICB0aGlzLmh1ZC51cGRhdGVPdmVybG9hZChmYWxzZSwgJ01JRFBPSU5UIExPQ0tFRCBcdTIwMTQgQU5DSE9SIFBFUlAgQ09SUklET1InKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudExldmVsKCk7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyaWdnZXJPdmVybG9hZChneCwgZ3kpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck92ZXJsb2FkKGd4OiBudW1iZXIsIGd5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsb2FkQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLm92ZXJsb2FkUG9pbnQgPSB7IHg6IGd4LCB5OiBneSB9O1xuICAgIHRoaXMudG90YWxPdmVybG9hZHMgKz0gMTtcbiAgICB0aGlzLmxldmVsT3ZlcmxvYWRzICs9IDE7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdyaWRUb1NjcmVlbihneCwgZ3kpO1xuICAgIGNvbnN0IHJlcGVhdGVyU2NhbGUgPSAodGhpcy5jZWxsU2l6ZSAqIDAuOTIpIC8gMjU2O1xuICAgIHRoaXMuZmF1bHRTcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KS5zZXRTY2FsZShyZXBlYXRlclNjYWxlKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuZmF1bHRCYWRnZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgLSB0aGlzLmNlbGxTaXplICogMC42NSkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheU92ZXJsb2FkKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOCk7XG4gICAgdGhpcy5zcGF3blJpbmcocG9zLngsIHBvcy55LCAweGZmNDQ2NiwgdGhpcy5jZWxsU2l6ZSAqIDIuMik7XG4gICAgdGhpcy5lbWl0U3BhcmtzKHBvcy54LCBwb3MueSwgMTgpO1xuXG4gICAgLy8gQWxzbyBlbWl0IHNwYXJrcyBmcm9tIFRvd2VyIEEgJiBCIHRvIHNob3cgbmVhcmJ5IHN0YXRpb24gb3ZlcmxvYWRcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IHBvc0EgPSB0aGlzLmdyaWRUb1NjcmVlbihsdmwudG93ZXJBLngsIGx2bC50b3dlckEueSk7XG4gICAgY29uc3QgcG9zQiA9IHRoaXMuZ3JpZFRvU2NyZWVuKGx2bC50b3dlckIueCwgbHZsLnRvd2VyQi55KTtcbiAgICB0aGlzLmVtaXRTcGFya3MocG9zQS54LCBwb3NBLnksIDEwKTtcbiAgICB0aGlzLmVtaXRTcGFya3MocG9zQi54LCBwb3NCLnksIDEwKTtcblxuICAgIHRoaXMuaHVkLnVwZGF0ZVN0YXRzKHRoaXMuc2NvcmUsIHRoaXMudG90YWxPdmVybG9hZHMpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZU92ZXJsb2FkKHRydWUsICdTSUdOQUwgRFJPUCBcdTIwMTQgT1ZFUkxPQUQgTE9DS09VVCcpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzM1LCAzMCwgNTBdKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEJyZWFrZXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm92ZXJsb2FkQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHRoaXMub3ZlcmxvYWRQb2ludCkge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9TY3JlZW4odGhpcy5vdmVybG9hZFBvaW50LngsIHRoaXMub3ZlcmxvYWRQb2ludC55KTtcbiAgICAgIHRoaXMuc3Bhd25SaW5nKHBvcy54LCBwb3MueSwgMHgwMGU1ZmYsIHRoaXMuY2VsbFNpemUgKiAxLjYpO1xuICAgIH1cbiAgICB0aGlzLm92ZXJsb2FkQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5vdmVybG9hZFBvaW50ID0gbnVsbDtcbiAgICB0aGlzLmZhdWx0U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZmF1bHRCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlSZXNldCgpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZU92ZXJsb2FkKGZhbHNlLCAnQlJFQUtFUiBSRVNFVCBcdTIwMTQgU0lHTkFMIFJFQURZJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQ3VycmVudExldmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5sZXZlbENvbXBsZXRlID0gdHJ1ZTtcbiAgICB0aGlzLnBlbmRpbmdDb21wbGV0ZU1vZGFsID0gdHJ1ZTtcbiAgICB0aGlzLmNvbXBsZXRlRGVsYXlUaW1lciA9IDEuMzU7XG5cbiAgICBjb25zdCBib251cyA9IE1hdGgubWF4KDQwMCwgMTUwMCAtIHRoaXMubGV2ZWxPdmVybG9hZHMgKiAyMDApO1xuICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgdGhpcy5odWQudXBkYXRlU3RhdHModGhpcy5zY29yZSwgdGhpcy50b3RhbE92ZXJsb2Fkcyk7XG4gICAgdGhpcy5odWQudXBkYXRlT3ZlcmxvYWQoZmFsc2UsICdGSUJFUiBMSU5LIEVTVEFCTElTSEVEIFx1MjAxNCBDSVRJRVMgRVhQQU5ESU5HJyk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlQbGFjZSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUxpbmsoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDb21wbGV0ZSgpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuXG4gICAgY29uc3QgcG9zVCA9IHRoaXMuZ3JpZFRvU2NyZWVuKGx2bC50YXJnZXQueCwgbHZsLnRhcmdldC55KTtcbiAgICBjb25zdCByZXBlYXRlclNjYWxlID0gKHRoaXMuY2VsbFNpemUgKiAwLjkyKSAvIDI1NjtcbiAgICB0aGlzLnJlcGVhdGVyU3ByaXRlLnNldFBvc2l0aW9uKHBvc1QueCwgcG9zVC55KS5zZXRWaXNpYmxlKHRydWUpLnNldFNjYWxlKDAuMDEpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnJlcGVhdGVyU3ByaXRlLFxuICAgICAgc2NhbGU6IHJlcGVhdGVyU2NhbGUsXG4gICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy5zcGF3blJpbmcocG9zVC54LCBwb3NULnksIDB4MDBmZjlkLCB0aGlzLmNlbGxTaXplICogMi41KTtcblxuICAgIGlmIChsdmwudHlwZSA9PT0gJ2Jpc2VjdG9yJyAmJiB0aGlzLmJpc2VjdG9yQW5jaG9yKSB7XG4gICAgICBjb25zdCBwb3NRID0gdGhpcy5ncmlkVG9TY3JlZW4odGhpcy5iaXNlY3RvckFuY2hvci54LCB0aGlzLmJpc2VjdG9yQW5jaG9yLnkpO1xuICAgICAgdGhpcy5iaXNlY3Rvck5vZGVTcHJpdGUuc2V0UG9zaXRpb24ocG9zUS54LCBwb3NRLnkpLnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUoMC4wMSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmJpc2VjdG9yTm9kZVNwcml0ZSxcbiAgICAgICAgc2NhbGU6IHJlcGVhdGVyU2NhbGUgKiAwLjg1LFxuICAgICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zcGF3blJpbmcocG9zUS54LCBwb3NRLnksIDB4ZmZiODRkLCB0aGlzLmNlbGxTaXplICogMi4xKTtcbiAgICB9XG5cbiAgICAvLyBTaG93IGNyaXNwIHJhdGlvIG1hcmtlcnNcbiAgICBpZiAobHZsLnR5cGUgPT09ICdwYXJ0aXRpb24nIHx8IGx2bC50eXBlID09PSAnbWlkcG9pbnQnKSB7XG4gICAgICB0aGlzLnJhdGlvTGFiZWwxLnNldFRleHQoYCR7bHZsLnJhdGlvTX0gcGFydCR7bHZsLnJhdGlvTSA+IDEgPyAncycgOiAnJ31gKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5yYXRpb0xhYmVsMi5zZXRUZXh0KGAke2x2bC5yYXRpb059IHBhcnQke2x2bC5yYXRpb04gPiAxID8gJ3MnIDogJyd9YCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yYXRpb0xhYmVsMS5zZXRUZXh0KCdkKEEsTSknKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5yYXRpb0xhYmVsMi5zZXRUZXh0KCdkKE0sQiknKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNMZXZlbFNwcml0ZVBvc2l0aW9ucygpO1xuXG4gICAgLy8gU2F2ZSBiZXN0IHByb2dyZXNzXG4gICAgY29uc3QgbmV4dEhpZ2hlc3QgPSBNYXRoLm1heCh0aGlzLnNhdmVkRGF0YS5oaWdoZXN0TGV2ZWwsIHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgIGNvbnN0IG5leHRCZXN0ID0gTWF0aC5tYXgodGhpcy5zYXZlZERhdGEuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVkRGF0YSA9IHsgaGlnaGVzdExldmVsOiBuZXh0SGlnaGVzdCwgYmVzdFNjb3JlOiBuZXh0QmVzdCB9O1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdyZWxheV9zdXJ2ZXlvcl9zYXZlJywgdGhpcy5zYXZlZERhdGEpO1xuICB9XG5cbiAgcHVibGljIG5leHRMZXZlbCgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVJlc2V0KCk7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPj0gTEVWRUxTLmxlbmd0aCkge1xuICAgICAgLy8gUmVzdGFydCBjYW1wYWlnblxuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLnRvdGFsT3ZlcmxvYWRzID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5odWQuc2hvd1BsYXlpbmcoKTtcbiAgICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWQuc2hvd1BsYXlpbmcoKTtcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUmluZyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgbWF4UmFkaXVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDYsXG4gICAgICBtYXhSYWRpdXMsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMC42NSxcbiAgICAgIGNvbG9yLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMzIsXG4gICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40NSA/IDB4ZmZiODRkIDogMHhmZjQ0NjYsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBTdWJ0bGUgdG9wb2dyYXBoaWMgZHJpZnRcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiA0O1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSArPSBkdCAqIDI7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBob2xvZ3JhcGhpYyBza3lzY3JhcGVycyAmIGZpYmVyIGxpbmsgcHJvZ3Jlc3NcbiAgICBpZiAodGhpcy5sZXZlbENvbXBsZXRlKSB7XG4gICAgICB0aGlzLmxpbmtQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMubGlua1Byb2dyZXNzICsgZHQgKiAyLjQpO1xuICAgICAgdGhpcy5ob2xvR3JvdyA9IE1hdGgubWluKDEsIHRoaXMuaG9sb0dyb3cgKyBkdCAqIDEuNik7XG4gICAgICBjb25zdCBob2xvU2NhbGUgPSAoKHRoaXMuY2VsbFNpemUgKiAyLjE1KSAvIDI1NikgKiB0aGlzLmhvbG9Hcm93O1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy41KSAqIDAuMDQ7XG4gICAgICB0aGlzLmhvbG9BU3ByaXRlXG4gICAgICAgIC5zZXRTY2FsZShob2xvU2NhbGUgKiBwdWxzZSlcbiAgICAgICAgLnNldEFscGhhKDAuODUgKiB0aGlzLmhvbG9Hcm93KVxuICAgICAgICAuc2V0Um90YXRpb24odGhpcy5lbGFwc2VkICogMC4yNSk7XG4gICAgICB0aGlzLmhvbG9CU3ByaXRlXG4gICAgICAgIC5zZXRTY2FsZShob2xvU2NhbGUgKiBwdWxzZSlcbiAgICAgICAgLnNldEFscGhhKDAuODUgKiB0aGlzLmhvbG9Hcm93KVxuICAgICAgICAuc2V0Um90YXRpb24oLXRoaXMuZWxhcHNlZCAqIDAuMjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhvbG9BU3ByaXRlLnNldEFscGhhKDApO1xuICAgICAgdGhpcy5ob2xvQlNwcml0ZS5zZXRBbHBoYSgwKTtcbiAgICB9XG5cbiAgICAvLyBQZW5kaW5nIGxldmVsIGNvbXBsZXRlIHN1bW1hcnkgbW9kYWxcbiAgICBpZiAodGhpcy5wZW5kaW5nQ29tcGxldGVNb2RhbCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuY29tcGxldGVEZWxheVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jb21wbGV0ZURlbGF5VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5jb21wbGV0ZURlbGF5VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlRGVsYXlUaW1lciA9IDA7XG4gICAgICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLmxldmVsSW5kZXggKyAxID49IExFVkVMUy5sZW5ndGg7XG4gICAgICAgIGNvbnN0IGJvbnVzID0gTWF0aC5tYXgoNDAwLCAxNTAwIC0gdGhpcy5sZXZlbE92ZXJsb2FkcyAqIDIwMCk7XG4gICAgICAgIGNvbnN0IHNvbExhYmVsID1cbiAgICAgICAgICBsdmwudHlwZSA9PT0gJ2Jpc2VjdG9yJyAmJiB0aGlzLmJpc2VjdG9yQW5jaG9yXG4gICAgICAgICAgICA/IGBNKCR7bHZsLnRhcmdldC54fSwke2x2bC50YXJnZXQueX0pIFx1MDBCNyBtPSR7Zm9ybWF0U2xvcGUoXG4gICAgICAgICAgICAgICAgdGhpcy5iaXNlY3RvckFuY2hvci54IC0gbHZsLnRhcmdldC54LFxuICAgICAgICAgICAgICAgIHRoaXMuYmlzZWN0b3JBbmNob3IueSAtIGx2bC50YXJnZXQueVxuICAgICAgICAgICAgICApfWBcbiAgICAgICAgICAgIDogYCgke2x2bC50YXJnZXQueH0sICR7bHZsLnRhcmdldC55fSlgO1xuICAgICAgICBpZiAoaXNGaW5hbCkge1xuICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmh1ZC5zaG93TGV2ZWxDb21wbGV0ZSh7XG4gICAgICAgICAgbGV2ZWw6IGx2bCxcbiAgICAgICAgICBpc0ZpbmFsLFxuICAgICAgICAgIGJvbnVzLFxuICAgICAgICAgIGxldmVsT3ZlcmxvYWRzOiB0aGlzLmxldmVsT3ZlcmxvYWRzLFxuICAgICAgICAgIHRvdGFsU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgICAgc29sdXRpb25MYWJlbDogc29sTGFiZWwsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbnRpbnVvdXMgc3BhcmtzIHdoaWxlIG92ZXJsb2FkZWRcbiAgICBpZiAodGhpcy5vdmVybG9hZEFjdGl2ZSAmJiB0aGlzLm92ZXJsb2FkUG9pbnQpIHtcbiAgICAgIHRoaXMuc3BhcmtTcGF3bkFjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMuc3BhcmtTcGF3bkFjY3VtID49IDAuMTIpIHtcbiAgICAgICAgdGhpcy5zcGFya1NwYXduQWNjdW0gPSAwO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmdyaWRUb1NjcmVlbih0aGlzLm92ZXJsb2FkUG9pbnQueCwgdGhpcy5vdmVybG9hZFBvaW50LnkpO1xuICAgICAgICB0aGlzLmVtaXRTcGFya3MocG9zLngsIHBvcy55LCA0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc2hvY2t3YXZlIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5saWZlICs9IGR0O1xuICAgICAgaWYgKHIubGlmZSA+PSByLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBwID0gci5saWZlIC8gci5tYXhMaWZlO1xuICAgICAgICByLnJhZGl1cyA9IDYgKyAoci5tYXhSYWRpdXMgLSA2KSAqICgxIC0gTWF0aC5wb3coMSAtIHAsIDMpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmsgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICAgIHMudnkgKj0gMC45NDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmdcbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcblxuICAgIC8vIFJlbmRlciBkeW5hbWljIGZpYmVyIGxpbmVzLCBjb3JyaWRvcnMsIGFyY3MsIGFuZCBjdXJzb3IgcmV0aWNsZVxuICAgIHRoaXMucmVuZGVyRHluYW1pY0Z4KCk7XG4gICAgdGhpcy5yZW5kZXJDdXJzb3JSZXRpY2xlKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkgdGhpcy5nYW1lcGFkQ29vbGRvd24gLT0gZHQ7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMgPyBwYWRzWzBdIDogbnVsbDtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXhYID0gcGFkLmF4ZXNbMF0gfHwgMDtcbiAgICBjb25zdCBheFkgPSBwYWQuYXhlc1sxXSB8fCAwO1xuICAgIGNvbnN0IGxlZnQgPSBheFggPCAtMC41IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZDtcbiAgICBjb25zdCByaWdodCA9IGF4WCA+IDAuNSB8fCBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQ7XG4gICAgY29uc3QgdXAgPSBheFkgPCAtMC41IHx8IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZDtcbiAgICBjb25zdCBkb3duID0gYXhZID4gMC41IHx8IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZDtcblxuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA8PSAwICYmIChsZWZ0IHx8IHJpZ2h0IHx8IHVwIHx8IGRvd24pKSB7XG4gICAgICBjb25zdCBueCA9IE1hdGgubWF4KEdSSURfTUlOX1gsIE1hdGgubWluKEdSSURfTUFYX1gsIHRoaXMuY3Vyc29yR3JpZC54ICsgKHJpZ2h0ID8gMSA6IGxlZnQgPyAtMSA6IDApKSk7XG4gICAgICBjb25zdCBueSA9IE1hdGgubWF4KEdSSURfTUlOX1ksIE1hdGgubWluKEdSSURfTUFYX1ksIHRoaXMuY3Vyc29yR3JpZC55ICsgKHVwID8gMSA6IGRvd24gPyAtMSA6IDApKSk7XG4gICAgICB0aGlzLnNldEN1cnNvckdyaWQobngsIG55LCB0cnVlKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xNjtcbiAgICB9XG5cbiAgICBjb25zdCBhRG93biA9ICEhcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQ7XG4gICAgY29uc3QgYkRvd24gPSAhIXBhZC5idXR0b25zWzFdPy5wcmVzc2VkIHx8ICEhcGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQ7XG4gICAgaWYgKGFEb3duICYmICF0aGlzLnByZXZHYW1lcGFkQSkge1xuICAgICAgdGhpcy5oYW5kbGVHcmlkQWN0aW9uKHRoaXMuY3Vyc29yR3JpZC54LCB0aGlzLmN1cnNvckdyaWQueSk7XG4gICAgfVxuICAgIGlmIChiRG93biAmJiAhdGhpcy5wcmV2R2FtZXBhZEIgJiYgdGhpcy5vdmVybG9hZEFjdGl2ZSkge1xuICAgICAgdGhpcy5yZXNldEJyZWFrZXIoKTtcbiAgICB9XG4gICAgdGhpcy5wcmV2R2FtZXBhZEEgPSBhRG93bjtcbiAgICB0aGlzLnByZXZHYW1lcGFkQiA9IGJEb3duO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEeW5hbWljRngoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBwb3NBID0gdGhpcy5ncmlkVG9TY3JlZW4obHZsLnRvd2VyQS54LCBsdmwudG93ZXJBLnkpO1xuICAgIGNvbnN0IHBvc0IgPSB0aGlzLmdyaWRUb1NjcmVlbihsdmwudG93ZXJCLngsIGx2bC50b3dlckIueSk7XG4gICAgY29uc3QgcG9zVCA9IHRoaXMuZ3JpZFRvU2NyZWVuKGx2bC50YXJnZXQueCwgbHZsLnRhcmdldC55KTtcblxuICAgIC8vIFN1YnRsZSBwdWxzaW5nIHN0YW5kYnkgYXVyYSByaW5ncyBhcm91bmQgVG93ZXIgQSBhbmQgVG93ZXIgQlxuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4wKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDAwZTVmZiwgMC4zNSArIHB1bHNlICogMC4yNSk7XG4gICAgZy5zdHJva2VDaXJjbGUocG9zQS54LCBwb3NBLnksIHRoaXMuY2VsbFNpemUgKiAoMC42NCArIHB1bHNlICogMC4wOCkpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZiODRkLCAwLjM1ICsgcHVsc2UgKiAwLjI1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShwb3NCLngsIHBvc0IueSwgdGhpcy5jZWxsU2l6ZSAqICgwLjY0ICsgcHVsc2UgKiAwLjA4KSk7XG5cbiAgICAvLyBEYXNoZWQgZ3VpZGUgbGluZSBjb25uZWN0aW5nIEEgYW5kIEJcbiAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIHBvc0EueCwgcG9zQS55LCBwb3NCLngsIHBvc0IueSwgOCwgNiwgMHgwMGU1ZmYsIHRoaXMubGV2ZWxDb21wbGV0ZSA/IDAuMiA6IDAuNDUsIDEuNSk7XG5cbiAgICAvLyBJZiBCaXNlY3RvciBTdGVwIDIgKHByZXZpZXdpbmcgY29ycmlkb3IgdGhyb3VnaCBNIGFuZCBob3ZlcmVkIGN1cnNvcilcbiAgICBpZiAobHZsLnR5cGUgPT09ICdiaXNlY3RvcicgJiYgdGhpcy5iaXNlY3RvclN0ZXAgPT09IDIgJiYgIXRoaXMubGV2ZWxDb21wbGV0ZSAmJiAhdGhpcy5vdmVybG9hZEFjdGl2ZSkge1xuICAgICAgY29uc3QgcG9zQyA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMuY3Vyc29yR3JpZC54LCB0aGlzLmN1cnNvckdyaWQueSk7XG4gICAgICBjb25zdCBkeCA9IHBvc0MueCAtIHBvc1QueDtcbiAgICAgIGNvbnN0IGR5ID0gcG9zQy55IC0gcG9zVC55O1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGxlbiA+IDQpIHtcbiAgICAgICAgY29uc3QgdXggPSBkeCAvIGxlbjtcbiAgICAgICAgY29uc3QgdXkgPSBkeSAvIGxlbjtcbiAgICAgICAgY29uc3QgZXh0ID0gTWF0aC5tYXgodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoXG4gICAgICAgICAgZyxcbiAgICAgICAgICBwb3NULnggLSB1eCAqIGV4dCxcbiAgICAgICAgICBwb3NULnkgLSB1eSAqIGV4dCxcbiAgICAgICAgICBwb3NULnggKyB1eCAqIGV4dCxcbiAgICAgICAgICBwb3NULnkgKyB1eSAqIGV4dCxcbiAgICAgICAgICAxMCxcbiAgICAgICAgICA3LFxuICAgICAgICAgIDB4ZmZiODRkLFxuICAgICAgICAgIDAuNjUsXG4gICAgICAgICAgMlxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBnbG93aW5nIGZpYmVyIGxpbmsgd2hlbiBsZXZlbCBjb21wbGV0ZVxuICAgIGlmICh0aGlzLmxldmVsQ29tcGxldGUpIHtcbiAgICAgIC8vIEdsb3dpbmcgb3V0ZXIgYXVyYSArIGNyaXNwIGlubmVyIGZpYmVyIGNvcmUgQSAtPiBUIC0+IEJcbiAgICAgIGNvbnN0IGRyYXdGaWJlciA9ICh4MTogbnVtYmVyLCB5MTogbnVtYmVyLCB4MjogbnVtYmVyLCB5MjogbnVtYmVyLCBjb2xvcjogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IGV4ID0geDEgKyAoeDIgLSB4MSkgKiB0aGlzLmxpbmtQcm9ncmVzcztcbiAgICAgICAgY29uc3QgZXkgPSB5MSArICh5MiAtIHkxKSAqIHRoaXMubGlua1Byb2dyZXNzO1xuICAgICAgICBnLmxpbmVTdHlsZSg4LCBjb2xvciwgMC4xOCk7XG4gICAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCBleCwgZXkpO1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjUsIGNvbG9yLCAwLjg1KTtcbiAgICAgICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIGV4LCBleSk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNCwgMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHgxLCB5MSwgZXgsIGV5KTtcbiAgICAgIH07XG4gICAgICBkcmF3RmliZXIocG9zQS54LCBwb3NBLnksIHBvc1QueCwgcG9zVC55LCAweDAwZTVmZik7XG4gICAgICBkcmF3RmliZXIocG9zVC54LCBwb3NULnksIHBvc0IueCwgcG9zQi55LCAweDAwZmY5ZCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIHRyYXZlbGluZyBwaG90b24gcGFja2V0cyBhbG9uZyBmaWJlclxuICAgICAgY29uc3QgdDEgPSAodGhpcy5lbGFwc2VkICogMC45KSAlIDE7XG4gICAgICBjb25zdCB0MiA9ICh0aGlzLmVsYXBzZWQgKiAwLjkgKyAwLjUpICUgMTtcbiAgICAgIGZvciAoY29uc3QgdCBvZiBbdDEsIHQyXSkge1xuICAgICAgICBjb25zdCBweDEgPSBwb3NBLnggKyAocG9zVC54IC0gcG9zQS54KSAqIHQ7XG4gICAgICAgIGNvbnN0IHB5MSA9IHBvc0EueSArIChwb3NULnkgLSBwb3NBLnkpICogdDtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgxLCBweTEsIDMuOCk7XG4gICAgICAgIGNvbnN0IHB4MiA9IHBvc1QueCArIChwb3NCLnggLSBwb3NULngpICogdDtcbiAgICAgICAgY29uc3QgcHkyID0gcG9zVC55ICsgKHBvc0IueSAtIHBvc1QueSkgKiB0O1xuICAgICAgICBnLmZpbGxTdHlsZSgweDAwZmY5ZCwgMC45NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShweDIsIHB5MiwgMy44KTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgUGVycGVuZGljdWxhciBCaXNlY3RvciBjb21wbGV0ZWQsIGRyYXcgYmxhemluZyBlcXVpZGlzdGFudCBjb3JyaWRvciAmIHJpZ2h0LWFuZ2xlIG1hcmtcbiAgICAgIGlmIChsdmwudHlwZSA9PT0gJ2Jpc2VjdG9yJyAmJiB0aGlzLmJpc2VjdG9yQW5jaG9yKSB7XG4gICAgICAgIGNvbnN0IHBvc1EgPSB0aGlzLmdyaWRUb1NjcmVlbih0aGlzLmJpc2VjdG9yQW5jaG9yLngsIHRoaXMuYmlzZWN0b3JBbmNob3IueSk7XG4gICAgICAgIGNvbnN0IGR4ID0gcG9zUS54IC0gcG9zVC54O1xuICAgICAgICBjb25zdCBkeSA9IHBvc1EueSAtIHBvc1QueTtcbiAgICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAobGVuID4gMSkge1xuICAgICAgICAgIGNvbnN0IHV4ID0gZHggLyBsZW47XG4gICAgICAgICAgY29uc3QgdXkgPSBkeSAvIGxlbjtcbiAgICAgICAgICBjb25zdCBleHQgPSB0aGlzLmNlbGxTaXplICogNy41ICogdGhpcy5saW5rUHJvZ3Jlc3M7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMTAsIDB4ZmZiODRkLCAwLjE2KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHBvc1QueCAtIHV4ICogZXh0LCBwb3NULnkgLSB1eSAqIGV4dCwgcG9zVC54ICsgdXggKiBleHQsIHBvc1QueSArIHV5ICogZXh0KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgzLCAweGZmYjg0ZCwgMC45Mik7XG4gICAgICAgICAgZy5saW5lQmV0d2Vlbihwb3NULnggLSB1eCAqIGV4dCwgcG9zVC55IC0gdXkgKiBleHQsIHBvc1QueCArIHV4ICogZXh0LCBwb3NULnkgKyB1eSAqIGV4dCk7XG5cbiAgICAgICAgICAvLyBSaWdodC1hbmdsZSBzcXVhcmUgbWFya2VyIGF0IE1cbiAgICAgICAgICBjb25zdCBhYkR4ID0gcG9zQi54IC0gcG9zQS54O1xuICAgICAgICAgIGNvbnN0IGFiRHkgPSBwb3NCLnkgLSBwb3NBLnk7XG4gICAgICAgICAgY29uc3QgYWJMZW4gPSBNYXRoLmh5cG90KGFiRHgsIGFiRHkpO1xuICAgICAgICAgIGlmIChhYkxlbiA+IDEpIHtcbiAgICAgICAgICAgIGNvbnN0IGF4ID0gKGFiRHggLyBhYkxlbikgKiAxNDtcbiAgICAgICAgICAgIGNvbnN0IGF5ID0gKGFiRHkgLyBhYkxlbikgKiAxNDtcbiAgICAgICAgICAgIGNvbnN0IGJ4ID0gdXggKiAxNDtcbiAgICAgICAgICAgIGNvbnN0IGJ5ID0gdXkgKiAxNDtcbiAgICAgICAgICAgIGcubGluZVN0eWxlKDIsIDB4MDBmZjlkLCAwLjkpO1xuICAgICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIGcubW92ZVRvKHBvc1QueCArIGF4LCBwb3NULnkgKyBheSk7XG4gICAgICAgICAgICBnLmxpbmVUbyhwb3NULnggKyBheCArIGJ4LCBwb3NULnkgKyBheSArIGJ5KTtcbiAgICAgICAgICAgIGcubGluZVRvKHBvc1QueCArIGJ4LCBwb3NULnkgKyBieSk7XG4gICAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQW5pbWF0ZWQgcmlzaW5nIGhvbG9ncmFwaGljIHNwaXJlIGJhcnMgYXJvdW5kIGlsbHVtaW5hdGVkIGNpdGllc1xuICAgICAgZm9yIChjb25zdCBjZW50ZXIgb2YgW3Bvc0EsIHBvc0JdKSB7XG4gICAgICAgIGNvbnN0IGNvdW50ID0gODtcbiAgICAgICAgY29uc3QgcmFkID0gdGhpcy5jZWxsU2l6ZSAqIDAuOTggKiB0aGlzLmhvbG9Hcm93O1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBhID0gKGkgLyBjb3VudCkgKiBNYXRoLlBJICogMiArIHRoaXMuZWxhcHNlZCAqIDAuNDtcbiAgICAgICAgICBjb25zdCBzeCA9IGNlbnRlci54ICsgTWF0aC5jb3MoYSkgKiByYWQ7XG4gICAgICAgICAgY29uc3Qgc3kgPSBjZW50ZXIueSArIE1hdGguc2luKGEpICogcmFkO1xuICAgICAgICAgIGNvbnN0IGggPSAoNiArIDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0ICsgaSAqIDEuMykpICogdGhpcy5ob2xvR3JvdztcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIGkgJSAyID09PSAwID8gMHgwMGU1ZmYgOiAweDAwZmY5ZCwgMC43MiAqIHRoaXMuaG9sb0dyb3cpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4oc3gsIHN5LCBzeCwgc3kgLSBoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvd2VyIG92ZXJsb2FkIGphZ2dlZCBlbGVjdHJpY2FsIGFyY3NcbiAgICBpZiAodGhpcy5vdmVybG9hZEFjdGl2ZSAmJiB0aGlzLm92ZXJsb2FkUG9pbnQpIHtcbiAgICAgIGNvbnN0IHBvc0YgPSB0aGlzLmdyaWRUb1NjcmVlbih0aGlzLm92ZXJsb2FkUG9pbnQueCwgdGhpcy5vdmVybG9hZFBvaW50LnkpO1xuICAgICAgdGhpcy5kcmF3RWxlY3RyaWNBcmMoZywgcG9zRi54LCBwb3NGLnksIHBvc0EueCwgcG9zQS55LCAweGZmNDQ2Nik7XG4gICAgICB0aGlzLmRyYXdFbGVjdHJpY0FyYyhnLCBwb3NGLngsIHBvc0YueSwgcG9zQi54LCBwb3NCLnksIDB4ZmZiODRkKTtcbiAgICAgIGNvbnN0IHdhcm5QdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEyKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmY0NDY2LCAwLjQgKyB3YXJuUHVsc2UgKiAwLjU1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvc0YueCwgcG9zRi55LCB0aGlzLmNlbGxTaXplICogKDAuNTggKyB3YXJuUHVsc2UgKiAwLjE0KSk7XG4gICAgfVxuXG4gICAgLy8gU2hvY2t3YXZlIHJpbmdzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmluZ3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHIubGlmZSAvIHIubWF4TGlmZSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIHIuY29sb3IsIGFscGhhKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gU3BhcmsgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgZy5maWxsU3R5bGUocy5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUgKiBhbHBoYSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDdXJzb3JSZXRpY2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmN1cnNvckdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5oYXNIb3ZlcmVkIHx8IHRoaXMubGV2ZWxDb21wbGV0ZSkge1xuICAgICAgdGhpcy5jdXJzb3JCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdyaWRUb1NjcmVlbih0aGlzLmN1cnNvckdyaWQueCwgdGhpcy5jdXJzb3JHcmlkLnkpO1xuICAgIGNvbnN0IGNvbG9yID0gdGhpcy5vdmVybG9hZEFjdGl2ZSA/IDB4ZmY0NDY2IDogMHgwMGU1ZmY7XG5cbiAgICAvLyBTdWJ0bGUgcHJvamVjdGlvbiBsaW5lcyB0byBYIGFuZCBZIGF4ZXMgdG8gaGVscCBjb3VudCBjb29yZGluYXRlcyBjbGVhbmx5XG4gICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCBwb3MueCwgcG9zLnksIHBvcy54LCB0aGlzLm9yaWdpblksIDQsIDQsIGNvbG9yLCAwLjM1LCAxKTtcbiAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIHBvcy54LCBwb3MueSwgdGhpcy5vcmlnaW5YLCBwb3MueSwgNCwgNCwgY29sb3IsIDAuMzUsIDEpO1xuXG4gICAgLy8gSGV4YWdvbmFsIHJldGljbGUgYXJvdW5kIHNuYXBwZWQgZ3JpZCBpbnRlcnNlY3Rpb25cbiAgICBjb25zdCByID0gdGhpcy5jZWxsU2l6ZSAqIDAuNDI7XG4gICAgZy5saW5lU3R5bGUoMiwgY29sb3IsIDAuOTIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDMpICogaSAtIE1hdGguUEkgLyA2O1xuICAgICAgY29uc3QgaHggPSBwb3MueCArIE1hdGguY29zKGEpICogcjtcbiAgICAgIGNvbnN0IGh5ID0gcG9zLnkgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oaHgsIGh5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8oaHgsIGh5KTtcbiAgICB9XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENlbnRlciBkb3RcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgMC45NSk7XG4gICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgMyk7XG5cbiAgICAvLyBGbG9hdGluZyBjb29yZGluYXRlIHJlYWRvdXQgYmFkZ2UgYmVzaWRlIGN1cnNvclxuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgbGV0IHR4dCA9IGAoJHt0aGlzLmN1cnNvckdyaWQueH0sICR7dGhpcy5jdXJzb3JHcmlkLnl9KWA7XG4gICAgaWYgKGx2bC50eXBlID09PSAnYmlzZWN0b3InICYmIHRoaXMuYmlzZWN0b3JTdGVwID09PSAyICYmICF0aGlzLm92ZXJsb2FkQWN0aXZlKSB7XG4gICAgICBjb25zdCBzbG9wZSA9IGZvcm1hdFNsb3BlKHRoaXMuY3Vyc29yR3JpZC54IC0gbHZsLnRhcmdldC54LCB0aGlzLmN1cnNvckdyaWQueSAtIGx2bC50YXJnZXQueSk7XG4gICAgICB0eHQgKz0gYCBcdTAwQjcgbT0ke3Nsb3BlfWA7XG4gICAgfVxuICAgIHRoaXMuY3Vyc29yQmFkZ2Uuc2V0VGV4dCh0eHQpLnNldENvbG9yKHRoaXMub3ZlcmxvYWRBY3RpdmUgPyAnI2ZmOGRhMScgOiAnIzAwZTVmZicpLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAvLyBLZWVwIGJhZGdlIGluc2lkZSB2aWV3cG9ydFxuICAgIGNvbnN0IGZsaXBYID0gcG9zLnggPiB0aGlzLnZpZXdXIC0gMTQwO1xuICAgIGNvbnN0IGZsaXBZID0gcG9zLnkgPCAxMTA7XG4gICAgdGhpcy5jdXJzb3JCYWRnZS5zZXRPcmlnaW4oZmxpcFggPyAxIDogMCwgZmxpcFkgPyAwIDogMSk7XG4gICAgdGhpcy5jdXJzb3JCYWRnZS5zZXRQb3NpdGlvbihwb3MueCArIChmbGlwWCA/IC0xNCA6IDE0KSwgcG9zLnkgKyAoZmxpcFkgPyAxNCA6IC0xNCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBkYXNoOiBudW1iZXIsXG4gICAgZ2FwOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSB4MiAtIHgxO1xuICAgIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGxlbiA8IDEpIHJldHVybjtcbiAgICBjb25zdCB1eCA9IGR4IC8gbGVuO1xuICAgIGNvbnN0IHV5ID0gZHkgLyBsZW47XG4gICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgbGV0IGQgPSAwO1xuICAgIHdoaWxlIChkIDwgbGVuKSB7XG4gICAgICBjb25zdCBlbmQgPSBNYXRoLm1pbihsZW4sIGQgKyBkYXNoKTtcbiAgICAgIGcubGluZUJldHdlZW4oeDEgKyB1eCAqIGQsIHkxICsgdXkgKiBkLCB4MSArIHV4ICogZW5kLCB5MSArIHV5ICogZW5kKTtcbiAgICAgIGQgKz0gZGFzaCArIGdhcDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdFbGVjdHJpY0FyYyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gODtcbiAgICBjb25zdCBqaXR0ZXIgPSA4O1xuICAgIGcubGluZVN0eWxlKDIuMiwgY29sb3IsIDAuODUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeDEsIHkxKTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBieCA9IHgxICsgKHgyIC0geDEpICogdCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGppdHRlciAqIDI7XG4gICAgICBjb25zdCBieSA9IHkxICsgKHkyIC0geTEpICogdCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGppdHRlciAqIDI7XG4gICAgICBnLmxpbmVUbyhieCwgYnkpO1xuICAgIH1cbiAgICBnLmxpbmVUbyh4MiwgeTIpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCAzIC0gdGhpcy5sZXZlbE92ZXJsb2FkcyksXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbENvdW50OiBMRVZFTFMubGVuZ3RoLFxuICAgICAgb3ZlcmxvYWRzOiB0aGlzLnRvdGFsT3ZlcmxvYWRzLFxuICAgICAgbGV2ZWxPdmVybG9hZHM6IHRoaXMubGV2ZWxPdmVybG9hZHMsXG4gICAgICBvdmVybG9hZEFjdGl2ZTogdGhpcy5vdmVybG9hZEFjdGl2ZSxcbiAgICAgIGJpc2VjdG9yU3RlcDogdGhpcy5iaXNlY3RvclN0ZXAsXG4gICAgICBsZXZlbENvbXBsZXRlOiB0aGlzLmxldmVsQ29tcGxldGUsXG4gICAgICBwbGF5ZXI6IHsgLi4udGhpcy5jdXJzb3JHcmlkIH0sXG4gICAgICB0YXJnZXQ6IHsgLi4ubHZsLnRhcmdldCB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHcmlkUG9pbnQsIExldmVsQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX01JTl9YID0gLTg7XG5leHBvcnQgY29uc3QgR1JJRF9NQVhfWCA9IDg7XG5leHBvcnQgY29uc3QgR1JJRF9NSU5fWSA9IC01O1xuZXhwb3J0IGNvbnN0IEdSSURfTUFYX1kgPSA1O1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ01ldHJvIExpbmsnLFxuICAgIGNpdHlBTmFtZTogJ05vcnRocG9ydCcsXG4gICAgY2l0eUJOYW1lOiAnRWFzdGdhdGUnLFxuICAgIHRvd2VyQTogeyB4OiAtNCwgeTogLTIgfSxcbiAgICB0b3dlckI6IHsgeDogNCwgeTogMiB9LFxuICAgIHR5cGU6ICdtaWRwb2ludCcsXG4gICAgcmF0aW9NOiAxLFxuICAgIHJhdGlvTjogMSxcbiAgICB0YXJnZXQ6IHsgeDogMCwgeTogMCB9LFxuICAgIGJhZGdlVGV4dDogJ01JRFBPSU5UIDE6MScsXG4gICAgZm9ybXVsYVRpdGxlOiAnTWlkcG9pbnQgRm9ybXVsYScsXG4gICAgZm9ybXVsYUV4cHI6ICdNID0gKCAoeDEgKyB4MikvMiAsICh5MSArIHkyKS8yICknLFxuICAgIGZvcm11bGFIaW50OiAnQXZlcmFnZSB0aGUgeC1jb29yZGluYXRlcyBhbmQgYXZlcmFnZSB0aGUgeS1jb29yZGluYXRlcyBvZiBUb3dlciBBIGFuZCBUb3dlciBCLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnUmlkZ2UgUmVsYXknLFxuICAgIGNpdHlBTmFtZTogJ1N1bW1pdCcsXG4gICAgY2l0eUJOYW1lOiAnSGFyYm9yJyxcbiAgICB0b3dlckE6IHsgeDogLTUsIHk6IDMgfSxcbiAgICB0b3dlckI6IHsgeDogMywgeTogLTEgfSxcbiAgICB0eXBlOiAnbWlkcG9pbnQnLFxuICAgIHJhdGlvTTogMSxcbiAgICByYXRpb046IDEsXG4gICAgdGFyZ2V0OiB7IHg6IC0xLCB5OiAxIH0sXG4gICAgYmFkZ2VUZXh0OiAnTUlEUE9JTlQgMToxJyxcbiAgICBmb3JtdWxhVGl0bGU6ICdNaWRwb2ludCBGb3JtdWxhJyxcbiAgICBmb3JtdWxhRXhwcjogJ00gPSAoICh4MSArIHgyKS8yICwgKHkxICsgeTIpLzIgKScsXG4gICAgZm9ybXVsYUhpbnQ6ICdGaW5kIGhhbGYgdGhlIHJ1biAoZHgvMikgYW5kIGhhbGYgdGhlIHJpc2UgKGR5LzIpIGZyb20gVG93ZXIgQSB0byBUb3dlciBCLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnVHJpLVNwbGl0IFRydW5rJyxcbiAgICBjaXR5QU5hbWU6ICdTb2xzdGljZScsXG4gICAgY2l0eUJOYW1lOiAnVmVyaWRpYW4nLFxuICAgIHRvd2VyQTogeyB4OiAtNiwgeTogLTMgfSxcbiAgICB0b3dlckI6IHsgeDogMywgeTogMyB9LFxuICAgIHR5cGU6ICdwYXJ0aXRpb24nLFxuICAgIHJhdGlvTTogMSxcbiAgICByYXRpb046IDIsXG4gICAgdGFyZ2V0OiB7IHg6IC0zLCB5OiAtMSB9LFxuICAgIGJhZGdlVGV4dDogJ1BBUlRJVElPTiAxOjInLFxuICAgIGZvcm11bGFUaXRsZTogJ0RpcmVjdGVkIFNlZ21lbnQgUGFydGl0aW9uIChtOm4pJyxcbiAgICBmb3JtdWxhRXhwcjogJ1AgPSAoIHgxICsgKG0vKG0rbikpXHUwMEI3ZHggLCB5MSArIChtLyhtK24pKVx1MDBCN2R5ICknLFxuICAgIGZvcm11bGFIaW50OiAnRm9yIDE6MiBmcm9tIEEgdG8gQiwgdHJhdmVsIDEvMyBvZiBkeCBhbmQgMS8zIG9mIGR5IHN0YXJ0aW5nIGZyb20gVG93ZXIgQS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ0FzeW1tZXRyaWMgQmFja2JvbmUnLFxuICAgIGNpdHlBTmFtZTogJ0FlZ2lzJyxcbiAgICBjaXR5Qk5hbWU6ICdLZXN0cmVsJyxcbiAgICB0b3dlckE6IHsgeDogLTUsIHk6IDQgfSxcbiAgICB0b3dlckI6IHsgeDogNSwgeTogLTEgfSxcbiAgICB0eXBlOiAncGFydGl0aW9uJyxcbiAgICByYXRpb006IDIsXG4gICAgcmF0aW9OOiAzLFxuICAgIHRhcmdldDogeyB4OiAtMSwgeTogMiB9LFxuICAgIGJhZGdlVGV4dDogJ1BBUlRJVElPTiAyOjMnLFxuICAgIGZvcm11bGFUaXRsZTogJ0RpcmVjdGVkIFNlZ21lbnQgUGFydGl0aW9uICgyOjMpJyxcbiAgICBmb3JtdWxhRXhwcjogJ2R4ID0geDIgLSB4MSAsICBkeSA9IHkyIC0geTFcXG5QID0gKCB4MSArICgyLzUpXHUwMEI3ZHggLCB5MSArICgyLzUpXHUwMEI3ZHkgKScsXG4gICAgZm9ybXVsYUhpbnQ6ICdTdGVwIDIvNSBvZiB0aGUgd2F5IGFsb25nIGR4IGFuZCBkeSBzdGFydGluZyBmcm9tIFRvd2VyIEEgdG93YXJkIFRvd2VyIEIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdIaWdoLUdhaW4gQ29ycmlkb3InLFxuICAgIGNpdHlBTmFtZTogJ0NvYmFsdCcsXG4gICAgY2l0eUJOYW1lOiAnSGVsaW9zJyxcbiAgICB0b3dlckE6IHsgeDogLTQsIHk6IC0yIH0sXG4gICAgdG93ZXJCOiB7IHg6IDQsIHk6IDIgfSxcbiAgICB0eXBlOiAnYmlzZWN0b3InLFxuICAgIHJhdGlvTTogMSxcbiAgICByYXRpb046IDEsXG4gICAgdGFyZ2V0OiB7IHg6IDAsIHk6IDAgfSxcbiAgICBiYWRnZVRleHQ6ICdQRVJQIEJJU0VDVE9SJyxcbiAgICBmb3JtdWxhVGl0bGU6ICdQZXJwZW5kaWN1bGFyIEJpc2VjdG9yJyxcbiAgICBmb3JtdWxhRXhwcjogJzEpIE1pZHBvaW50IE0gPSAoKHgxK3gyKS8yLCAoeTEreTIpLzIpXFxuMikgUGVycCBTbG9wZSBtXHUyMkE1ID0gLWR4IC8gZHknLFxuICAgIGZvcm11bGFIaW50OiAnRmlyc3QgcGxhY2UgdGhlIG1pZHBvaW50IE0sIHRoZW4gY2xpY2sgYW55IHNlY29uZCBncmlkIHBvaW50IHVzaW5nIHRoZSBuZWdhdGl2ZS1yZWNpcHJvY2FsIHNsb3BlIGZyb20gTS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgbmFtZTogJ1dlaWdodGVkIEJhY2tib25lJyxcbiAgICBjaXR5QU5hbWU6ICdPYnNpZGlhbicsXG4gICAgY2l0eUJOYW1lOiAnTm92YScsXG4gICAgdG93ZXJBOiB7IHg6IC00LCB5OiAtMyB9LFxuICAgIHRvd2VyQjogeyB4OiA2LCB5OiAyIH0sXG4gICAgdHlwZTogJ3BhcnRpdGlvbicsXG4gICAgcmF0aW9NOiAzLFxuICAgIHJhdGlvTjogMixcbiAgICB0YXJnZXQ6IHsgeDogMiwgeTogMCB9LFxuICAgIGJhZGdlVGV4dDogJ1BBUlRJVElPTiAzOjInLFxuICAgIGZvcm11bGFUaXRsZTogJ0RpcmVjdGVkIFNlZ21lbnQgUGFydGl0aW9uICgzOjIpJyxcbiAgICBmb3JtdWxhRXhwcjogJ1AgPSAoIHgxICsgKDMvNSlcdTAwQjdkeCAsIHkxICsgKDMvNSlcdTAwQjdkeSApJyxcbiAgICBmb3JtdWxhSGludDogJ1JhdGlvIDM6MiBtZWFucyAzIHBhcnRzIGZyb20gQSBhbmQgMiBwYXJ0cyB0byBCOiBhZHZhbmNlIDMvNSBvZiBkeCBhbmQgMy81IG9mIGR5IGZyb20gQS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgbmFtZTogJ0VxdWlkaXN0YW50IFNwaW5lJyxcbiAgICBjaXR5QU5hbWU6ICdCb3JlYWwnLFxuICAgIGNpdHlCTmFtZTogJ1Zlc3BlcicsXG4gICAgdG93ZXJBOiB7IHg6IC00LCB5OiAzIH0sXG4gICAgdG93ZXJCOiB7IHg6IDIsIHk6IC0xIH0sXG4gICAgdHlwZTogJ2Jpc2VjdG9yJyxcbiAgICByYXRpb006IDEsXG4gICAgcmF0aW9OOiAxLFxuICAgIHRhcmdldDogeyB4OiAtMSwgeTogMSB9LFxuICAgIGJhZGdlVGV4dDogJ1BFUlAgQklTRUNUT1InLFxuICAgIGZvcm11bGFUaXRsZTogJ1BlcnBlbmRpY3VsYXIgQmlzZWN0b3InLFxuICAgIGZvcm11bGFFeHByOiAnU2xvcGUgQUIgPSBkeS9keCA9IC00LzYgPSAtMi8zXFxuUGVycCBTbG9wZSBtXHUyMkE1ID0gKzMvMiBmcm9tIE0nLFxuICAgIGZvcm11bGFIaW50OiAnUGxvdCBtaWRwb2ludCBNIGZpcnN0LCB0aGVuIHN0ZXAgcmlnaHQgMiBhbmQgdXAgMyAob3IgbGVmdCAyLCBkb3duIDMpIGZyb20gTSB0byBhbmNob3IgdGhlIGNvcnJpZG9yLicsXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICBuYW1lOiAnUHJlY2lzaW9uIENhc2NhZGUnLFxuICAgIGNpdHlBTmFtZTogJ1plbml0aCcsXG4gICAgY2l0eUJOYW1lOiAnQXBleCcsXG4gICAgdG93ZXJBOiB7IHg6IC03LCB5OiAtMyB9LFxuICAgIHRvd2VyQjogeyB4OiA3LCB5OiA0IH0sXG4gICAgdHlwZTogJ3BhcnRpdGlvbicsXG4gICAgcmF0aW9NOiAzLFxuICAgIHJhdGlvTjogNCxcbiAgICB0YXJnZXQ6IHsgeDogLTEsIHk6IDAgfSxcbiAgICBiYWRnZVRleHQ6ICdQQVJUSVRJT04gMzo0JyxcbiAgICBmb3JtdWxhVGl0bGU6ICdEaXJlY3RlZCBTZWdtZW50IFBhcnRpdGlvbiAoMzo0KScsXG4gICAgZm9ybXVsYUV4cHI6ICdQID0gKCB4MSArICgzLzcpXHUwMEI3ZHggLCB5MSArICgzLzcpXHUwMEI3ZHkgKScsXG4gICAgZm9ybXVsYUhpbnQ6ICdDb21wdXRlIGR4ID0gMTQgYW5kIGR5ID0gNywgdGhlbiBtb3ZlIDMvNyBvZiB0aG9zZSBkaXN0YW5jZXMgZnJvbSBUb3dlciBBLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gaXNQb2ludE9uUGVycGVuZGljdWxhckJpc2VjdG9yKFxuICBsZXZlbDogTGV2ZWxDb25maWcsXG4gIHBvaW50OiBHcmlkUG9pbnRcbik6IGJvb2xlYW4ge1xuICBjb25zdCBteCA9IGxldmVsLnRhcmdldC54O1xuICBjb25zdCBteSA9IGxldmVsLnRhcmdldC55O1xuICBpZiAocG9pbnQueCA9PT0gbXggJiYgcG9pbnQueSA9PT0gbXkpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgZHggPSBsZXZlbC50b3dlckIueCAtIGxldmVsLnRvd2VyQS54O1xuICBjb25zdCBkeSA9IGxldmVsLnRvd2VyQi55IC0gbGV2ZWwudG93ZXJBLnk7XG4gIHJldHVybiAocG9pbnQueCAtIG14KSAqIGR4ICsgKHBvaW50LnkgLSBteSkgKiBkeSA9PT0gMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFNsb3BlKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoZHggPT09IDAgJiYgZHkgPT09IDApIHJldHVybiAnXHUyMDE0JztcbiAgaWYgKGR4ID09PSAwKSByZXR1cm4gJ3VuZGVmaW5lZCAodmVydGljYWwpJztcbiAgaWYgKGR5ID09PSAwKSByZXR1cm4gJzAnO1xuICBjb25zdCBnY2QgPSAoYTogbnVtYmVyLCBiOiBudW1iZXIpOiBudW1iZXIgPT4gKGIgPT09IDAgPyBhIDogZ2NkKGIsIGEgJSBiKSk7XG4gIGNvbnN0IGcgPSBnY2QoTWF0aC5hYnMoZHgpLCBNYXRoLmFicyhkeSkpO1xuICBsZXQgbnggPSBkeCAvIGc7XG4gIGxldCBueSA9IGR5IC8gZztcbiAgaWYgKG54IDwgMCkge1xuICAgIG54ID0gLW54O1xuICAgIG55ID0gLW55O1xuICB9XG4gIHJldHVybiBueCA9PT0gMSA/IGAke255fWAgOiBgJHtueX0vJHtueH1gO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN1cnZleW9yQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncmVsYXlfc3VydmV5b3JfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N1cnZleW9yLm1wMycsXG4gICAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vZ3JpZF90aWNrLndhdicsXG4gICAgICAgIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3Rvd2VyX3BsYWNlLndhdicsXG4gICAgICAgIGxpbms6ICdhc3NldHMvYXVkaW8vZmliZXJfbGluay53YXYnLFxuICAgICAgICBvdmVybG9hZDogJ2Fzc2V0cy9hdWRpby9vdmVybG9hZF9zcGFyay53YXYnLFxuICAgICAgICByZXNldDogJ2Fzc2V0cy9hdWRpby9yZXNldF9jbGljay53YXYnLFxuICAgICAgICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9sZXZlbF9jb21wbGV0ZS53YXYnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5VGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuMjgsIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDQ1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQbGFjZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwbGFjZScsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxpbmsoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnbGluaycsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlPdmVybG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdvdmVybG9hZCcsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdyZXNldCcsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjb21wbGV0ZScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHcmlkUG9pbnQsIExldmVsQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25SZXNldEJyZWFrZXI6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dExldmVsOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhpbnREcmF3ZXI6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbGV2ZWxMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kZUJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvYmplY3RpdmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3ZlcmxvYWRzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGN1cnNvckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0dXNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdHVzVGV4dEVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldEJyZWFrZXI6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRMZXZlbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGludDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBoaW50VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhpbnRGb3JtdWxhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50Tm90ZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVEZXNjOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1Db29yZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtQm9udXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bU92ZXJsb2FkczogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBoaW50T3BlbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5odWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaGludERyYXdlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LWRyYXdlcicpITtcblxuICAgIHRoaXMubGV2ZWxMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbGFiZWwnKSE7XG4gICAgdGhpcy5tb2RlQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1vZGUtYmFkZ2UnKSE7XG4gICAgdGhpcy5vYmplY3RpdmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb2JqZWN0aXZlJykhO1xuICAgIHRoaXMuc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5vdmVybG9hZHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3ZlcmxvYWRzJykhO1xuICAgIHRoaXMuY3Vyc29yRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWN1cnNvcicpITtcbiAgICB0aGlzLnN0YXR1c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGF0dXMnKSE7XG4gICAgdGhpcy5zdGF0dXNUZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXR1cy10ZXh0JykhO1xuXG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc2V0QnJlYWtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQtYnJlYWtlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmhpbnRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXRpdGxlJykhO1xuICAgIHRoaXMuaGludEZvcm11bGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1mb3JtdWxhJykhO1xuICAgIHRoaXMuaGludE5vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1ub3RlJykhO1xuXG4gICAgdGhpcy5jb21wbGV0ZVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS10YWcnKSE7XG4gICAgdGhpcy5jb21wbGV0ZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXRpdGxlJykhO1xuICAgIHRoaXMuY29tcGxldGVEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLWRlc2MnKSE7XG4gICAgdGhpcy5zdW1Db29yZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tY29vcmQnKSE7XG4gICAgdGhpcy5zdW1Cb251cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYm9udXMnKSE7XG4gICAgdGhpcy5zdW1PdmVybG9hZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLW92ZXJsb2FkcycpITtcblxuICAgIC8vIERldmljZS1hd2FyZSBjb250cm9sIGhpbnRcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBjb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpO1xuICAgIGlmIChjb250cm9sc0hpbnQpIHtcbiAgICAgIGNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgICAgPyAnVGFwIGFueSBncmlkIGludGVyc2VjdGlvbiB0byBkZXBsb3kgcmVwZWF0ZXInXG4gICAgICAgIDogJ0NsaWNrIGdyaWQgaW50ZXJzZWN0aW9ucyBvciB1c2UgQXJyb3dzICsgRW50ZXIgdG8gZGVwbG95JztcbiAgICB9XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIG92ZXJsYXkgYmFja2Ryb3AgdG8gc3RhcnRcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIGNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc2V0QnJlYWtlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY2FsbGJhY2tzLm9uUmVzZXRCcmVha2VyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRMZXZlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY2FsbGJhY2tzLm9uTmV4dExldmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMudG9nZ2xlSGludCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZVZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRIaW50T3BlbihmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1BsYXlpbmcoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVMZXZlbChcbiAgICBsZXZlbDogTGV2ZWxDb25maWcsXG4gICAgaW5kZXg6IG51bWJlcixcbiAgICB0b3RhbDogbnVtYmVyLFxuICAgIGJpc2VjdG9yU3RlcDogMSB8IDJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbnVtID0gU3RyaW5nKGluZGV4ICsgMSkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICBjb25zdCB0b3QgPSBTdHJpbmcodG90YWwpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgdGhpcy5sZXZlbExhYmVsLnRleHRDb250ZW50ID0gYFNFQ1RPUiAke251bX0gLyAke3RvdH0gXHUwMEI3ICR7bGV2ZWwubmFtZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgdGhpcy5tb2RlQmFkZ2UudGV4dENvbnRlbnQgPSBsZXZlbC5iYWRnZVRleHQ7XG4gICAgdGhpcy5tb2RlQmFkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnYmlzZWN0b3InLCBsZXZlbC50eXBlID09PSAnYmlzZWN0b3InKTtcblxuICAgIGNvbnN0IGFTdHIgPSBgPHNwYW4gY2xhc3M9XCJjb29yZC1hXCI+QSgke2xldmVsLnRvd2VyQS54fSwgJHtsZXZlbC50b3dlckEueX0pPC9zcGFuPmA7XG4gICAgY29uc3QgYlN0ciA9IGA8c3BhbiBjbGFzcz1cImNvb3JkLWJcIj5CKCR7bGV2ZWwudG93ZXJCLnh9LCAke2xldmVsLnRvd2VyQi55fSk8L3NwYW4+YDtcblxuICAgIGlmIChsZXZlbC50eXBlID09PSAnbWlkcG9pbnQnKSB7XG4gICAgICB0aGlzLm9iamVjdGl2ZUVsLmlubmVySFRNTCA9IGBQbGFjZSByZXBlYXRlciBhdCA8c3BhbiBjbGFzcz1cInJhdGlvLWhsXCI+RXhhY3QgTWlkcG9pbnQgKDE6MSk8L3NwYW4+IGJldHdlZW4gJHthU3RyfSBhbmQgJHtiU3RyfWA7XG4gICAgfSBlbHNlIGlmIChsZXZlbC50eXBlID09PSAncGFydGl0aW9uJykge1xuICAgICAgdGhpcy5vYmplY3RpdmVFbC5pbm5lckhUTUwgPSBgUGFydGl0aW9uIDxzcGFuIGNsYXNzPVwicmF0aW8taGxcIj4ke2xldmVsLnJhdGlvTX06JHtsZXZlbC5yYXRpb059PC9zcGFuPiBmcm9tICR7YVN0cn0gdG8gJHtiU3RyfWA7XG4gICAgfSBlbHNlIGlmIChiaXNlY3RvclN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlRWwuaW5uZXJIVE1MID0gYFN0ZXAgMS8yOiBQbG90IDxzcGFuIGNsYXNzPVwicmF0aW8taGxcIj5NaWRwb2ludCBNPC9zcGFuPiBiZXR3ZWVuICR7YVN0cn0gYW5kICR7YlN0cn1gO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtU3RyID0gYDxzcGFuIGNsYXNzPVwicmF0aW8taGxcIj5NKCR7bGV2ZWwudGFyZ2V0Lnh9LCAke2xldmVsLnRhcmdldC55fSk8L3NwYW4+YDtcbiAgICAgIHRoaXMub2JqZWN0aXZlRWwuaW5uZXJIVE1MID0gYFN0ZXAgMi8yOiBBbmNob3IgPHNwYW4gY2xhc3M9XCJyYXRpby1obFwiPlBlcnAgQmlzZWN0b3I8L3NwYW4+IHRocm91Z2ggJHttU3RyfSB1c2luZyBzbG9wZSBcdTIyMTJkeC9keWA7XG4gICAgfVxuXG4gICAgdGhpcy5oaW50VGl0bGUudGV4dENvbnRlbnQgPSBsZXZlbC5mb3JtdWxhVGl0bGU7XG4gICAgdGhpcy5oaW50Rm9ybXVsYS50ZXh0Q29udGVudCA9IGxldmVsLmZvcm11bGFFeHByO1xuICAgIHRoaXMuaGludE5vdGUudGV4dENvbnRlbnQgPSBsZXZlbC5mb3JtdWxhSGludDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTdGF0cyhzY29yZTogbnVtYmVyLCBvdmVybG9hZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gICAgdGhpcy5vdmVybG9hZHNFbC50ZXh0Q29udGVudCA9IFN0cmluZyhvdmVybG9hZHMpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUN1cnNvcihwb2ludDogR3JpZFBvaW50LCBleHRyYUxhYmVsPzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jdXJzb3JFbC50ZXh0Q29udGVudCA9IGV4dHJhTGFiZWxcbiAgICAgID8gYEdSSUQgKCR7cG9pbnQueH0sICR7cG9pbnQueX0pICAke2V4dHJhTGFiZWx9YFxuICAgICAgOiBgR1JJRCAoJHtwb2ludC54fSwgJHtwb2ludC55fSlgO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU92ZXJsb2FkKGFjdGl2ZTogYm9vbGVhbiwgbWVzc2FnZT86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzRWwuY2xhc3NMaXN0LnRvZ2dsZSgnb3ZlcmxvYWQnLCBhY3RpdmUpO1xuICAgIHRoaXMuYnRuUmVzZXRCcmVha2VyLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBhY3RpdmUpO1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RhdHVzVGV4dEVsLnRleHRDb250ZW50ID0gbWVzc2FnZSB8fCAnUE9XRVIgT1ZFUkxPQUQgXHUyMDE0IFJFU0VUIEJSRUFLRVInO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXR1c1RleHRFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2UgfHwgJ1NJR05BTCBSRUFEWSc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dMZXZlbENvbXBsZXRlKHBhcmFtczoge1xuICAgIGxldmVsOiBMZXZlbENvbmZpZztcbiAgICBpc0ZpbmFsOiBib29sZWFuO1xuICAgIGJvbnVzOiBudW1iZXI7XG4gICAgbGV2ZWxPdmVybG9hZHM6IG51bWJlcjtcbiAgICB0b3RhbFNjb3JlOiBudW1iZXI7XG4gICAgc29sdXRpb25MYWJlbDogc3RyaW5nO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5zZXRIaW50T3BlbihmYWxzZSk7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHBhcmFtcy5pc0ZpbmFsKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlVGFnLnRleHRDb250ZW50ID0gJ05FVFdPUksgQ0FNUEFJR04gQ09NUExFVEUnO1xuICAgICAgdGhpcy5jb21wbGV0ZVRpdGxlLnRleHRDb250ZW50ID0gJ0FMTCBTRUNUT1JTIE9OTElORSc7XG4gICAgICB0aGlzLmNvbXBsZXRlRGVzYy50ZXh0Q29udGVudCA9IGBNYXN0ZXIgU3VydmV5b3IhIEFsbCBmaWJlciBjb3JyaWRvcnMgZXN0YWJsaXNoZWQgd2l0aCBhIHRvdGFsIHNjb3JlIG9mICR7cGFyYW1zLnRvdGFsU2NvcmV9LmA7XG4gICAgICB0aGlzLmJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9ICdSRVBMQVkgQ0FNUEFJR04nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbXBsZXRlVGFnLnRleHRDb250ZW50ID0gJ0ZJQkVSIExJTksgRVNUQUJMSVNIRUQnO1xuICAgICAgdGhpcy5jb21wbGV0ZVRpdGxlLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLmxldmVsLm5hbWUudG9VcHBlckNhc2UoKX0gT05MSU5FYDtcbiAgICAgIHRoaXMuY29tcGxldGVEZXNjLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLmxldmVsLmNpdHlBTmFtZX0gJiAke3BhcmFtcy5sZXZlbC5jaXR5Qk5hbWV9IGxpbmtlZCBcdTIwMTQgaG9sb2dyYXBoaWMgY2l0eSBjb3JlcyBleHBhbmRlZCFgO1xuICAgICAgdGhpcy5idG5OZXh0TGV2ZWwudGV4dENvbnRlbnQgPSAnTkVYVCBTRUNUT1InO1xuICAgIH1cbiAgICB0aGlzLnN1bUNvb3JkLnRleHRDb250ZW50ID0gcGFyYW1zLnNvbHV0aW9uTGFiZWw7XG4gICAgdGhpcy5zdW1Cb251cy50ZXh0Q29udGVudCA9IGArJHtwYXJhbXMuYm9udXN9YDtcbiAgICB0aGlzLnN1bU92ZXJsb2Fkcy50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMubGV2ZWxPdmVybG9hZHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUhpbnQoKTogdm9pZCB7XG4gICAgdGhpcy5zZXRIaW50T3BlbighdGhpcy5oaW50T3Blbik7XG4gIH1cblxuICBwdWJsaWMgc2V0SGludE9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaGludE9wZW4gPSBvcGVuO1xuICAgIHRoaXMuaGludERyYXdlci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgb3Blbik7XG4gICAgdGhpcy5idG5IaW50LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG9wZW4pO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVWaXN1YWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgIHRoaXMuYnRuTXV0ZS5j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QUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsTUFDVjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsT0FBTyxDQUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFDakIsZ0JBQU0sVUFBVSxJQUFJO0FBQUEsUUFDdEIsQ0FBQztBQUNELGVBQU8saUJBQWlCLHdCQUF3QixNQUFNO0FBQ3BELGdCQUFNLFVBQVUsS0FBSztBQUFBLFFBQ3ZCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0saUJBQWlCO0FBQUEsTUFDaEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sZUFBZSxFQUFFO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxVQUFVLElBQUk7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsUUFBUSxJQUFZLElBQVk7QUFDOUIsZUFBTyxNQUFNLGlCQUFpQixJQUFJLEVBQUU7QUFBQSxNQUN0QztBQUFBLE1BQ0EsZUFBZTtBQUNiLGNBQU0sYUFBYTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsY0FBTSxVQUFVO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
