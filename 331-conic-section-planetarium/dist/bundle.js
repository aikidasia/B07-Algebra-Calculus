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

  // ../tmp/pf-build-phaser-shim-GfLo2M/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-GfLo2M/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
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
  var SFX_FILES = {
    bgm: "assets/audio/planetarium_bgm.mp3",
    click: "assets/audio/astrolabe_click.wav",
    pickup: "assets/audio/pin_pickup.wav",
    place: "assets/audio/pin_place.wav",
    lock: "assets/audio/curve_lock.wav",
    launch: "assets/audio/probe_launch.wav",
    moon: "assets/audio/moon_intercept.wav",
    asteroid: "assets/audio/asteroid_hit.wav",
    constellation: "assets/audio/constellation_flash.wav",
    miss: "assets/audio/probe_miss.wav"
  };
  var PlanetariumAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "conic_planetarium_mute",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(SFX_FILES);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    play(key, opts) {
      if (key === "bgm") return;
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/math/conics.ts
  var GRID_HALF_W = 10;
  var GRID_HALF_H = 6;
  function snapHalf(v) {
    return Math.round(v * 2) / 2;
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function roundClean(v) {
    const r = Math.round(v * 100) / 100;
    return Object.is(r, -0) ? 0 : r;
  }
  function fmtNum(v) {
    const r = roundClean(v);
    if (Math.abs(r - Math.round(r)) < 0.01) return String(Math.round(r));
    return r.toFixed(1);
  }
  function getFocalDistance(params) {
    if (params.type === "ellipse") {
      const a2 = params.a * params.a;
      const b2 = params.b * params.b;
      return Math.sqrt(Math.max(0, a2 - b2));
    }
    if (params.type === "hyperbola") {
      return Math.sqrt(params.a * params.a + params.b * params.b);
    }
    return Math.abs(params.p);
  }
  function getFoci(params) {
    const { h, k, orientation, type } = params;
    if (type === "parabola") {
      return orientation === "horizontal" ? [{ x: h + params.p, y: k }] : [{ x: h, y: k + params.p }];
    }
    const c = getFocalDistance(params);
    if (orientation === "horizontal") {
      return [
        { x: h - c, y: k },
        { x: h + c, y: k }
      ];
    }
    return [
      { x: h, y: k - c },
      { x: h, y: k + c }
    ];
  }
  function getVertices(params) {
    const { h, k, a, orientation, type } = params;
    if (type === "parabola") {
      return [{ x: h, y: k }];
    }
    if (orientation === "horizontal") {
      return [
        { x: h - a, y: k },
        { x: h + a, y: k }
      ];
    }
    return [
      { x: h, y: k - a },
      { x: h, y: k + a }
    ];
  }
  function getVertexHandle(params) {
    const { h, k, a, orientation } = params;
    if (orientation === "horizontal") {
      return { x: h + a, y: k };
    }
    return { x: h, y: k + a };
  }
  function getAsymptoteHandle(params) {
    const { h, k, a, b, orientation } = params;
    if (orientation === "horizontal") {
      return { x: h + a, y: k + b };
    }
    return { x: h + b, y: k + a };
  }
  function getDirectrixValue(params) {
    return params.orientation === "horizontal" ? params.h - params.p : params.k - params.p;
  }
  function getDirectrixHandle(params) {
    if (params.orientation === "horizontal") {
      return { x: params.h - params.p, y: params.k };
    }
    return { x: params.h, y: params.k - params.p };
  }
  function sampleConicBranches(params, samples = 140) {
    const { type, orientation, h, k, a, b, p } = params;
    if (type === "ellipse") {
      const pts2 = [];
      for (let i = 0; i <= samples; i++) {
        const t = i / samples * Math.PI * 2;
        if (orientation === "horizontal") {
          pts2.push({ x: h + a * Math.cos(t), y: k + b * Math.sin(t) });
        } else {
          pts2.push({ x: h + b * Math.cos(t), y: k + a * Math.sin(t) });
        }
      }
      return [pts2];
    }
    if (type === "hyperbola") {
      const tMax = 2.15;
      const posBranch = [];
      const negBranch = [];
      for (let i = 0; i <= samples; i++) {
        const t = -tMax + i / samples * (2 * tMax);
        const ch = Math.cosh(t);
        const sh = Math.sinh(t);
        if (orientation === "horizontal") {
          posBranch.push({ x: h + a * ch, y: k + b * sh });
          negBranch.push({ x: h - a * ch, y: k + b * sh });
        } else {
          posBranch.push({ x: h + b * sh, y: k + a * ch });
          negBranch.push({ x: h + b * sh, y: k - a * ch });
        }
      }
      return [posBranch, negBranch];
    }
    const pts = [];
    const safeP = Math.abs(p) < 0.25 ? p >= 0 ? 0.25 : -0.25 : p;
    const maxSpan = 10.5;
    for (let i = 0; i <= samples; i++) {
      const u = -maxSpan + i / samples * (2 * maxSpan);
      const v = u * u / (4 * safeP);
      if (orientation === "horizontal") {
        const x = h + v;
        const y = k + u;
        if (x >= -GRID_HALF_W - 3 && x <= GRID_HALF_W + 3 && y >= -GRID_HALF_H - 3 && y <= GRID_HALF_H + 3) {
          pts.push({ x, y });
        }
      } else {
        const x = h + u;
        const y = k + v;
        if (x >= -GRID_HALF_W - 3 && x <= GRID_HALF_W + 3 && y >= -GRID_HALF_H - 3 && y <= GRID_HALF_H + 3) {
          pts.push({ x, y });
        }
      }
    }
    return [pts];
  }
  function buildProbeTrajectory(params, hyperbolaBranch = 1) {
    const branches = sampleConicBranches(params, 220);
    let raw;
    if (params.type === "hyperbola") {
      const chosen = hyperbolaBranch === 1 ? branches[0] : branches[1];
      raw = chosen.filter(
        (pt) => pt.x >= -GRID_HALF_W - 1.5 && pt.x <= GRID_HALF_W + 1.5 && pt.y >= -GRID_HALF_H - 1.5 && pt.y <= GRID_HALF_H + 1.5
      );
      if (raw.length < 4) raw = chosen;
    } else {
      raw = branches[0];
    }
    if (raw.length < 2) return raw;
    const out = [raw[0]];
    const step = 0.16;
    let accum = 0;
    for (let i = 1; i < raw.length; i++) {
      const p0 = raw[i - 1];
      const p1 = raw[i];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const segLen = Math.hypot(dx, dy);
      if (segLen < 1e-6) continue;
      let d = step - accum;
      while (d <= segLen) {
        const ratio = d / segLen;
        out.push({ x: p0.x + dx * ratio, y: p0.y + dy * ratio });
        d += step;
      }
      accum = segLen - (d - step);
    }
    out.push(raw[raw.length - 1]);
    return out;
  }
  function isEquationMatched(current, target) {
    if (current.type !== target.type) return false;
    if (current.orientation !== target.orientation) {
      if (current.type === "ellipse" && Math.abs(target.a - target.b) < 0.05) {
      } else {
        return false;
      }
    }
    const tol = 0.28;
    if (Math.abs(current.h - target.h) > tol) return false;
    if (Math.abs(current.k - target.k) > tol) return false;
    if (current.type === "parabola") {
      return Math.abs(current.p - target.p) <= tol;
    }
    return Math.abs(current.a - target.a) <= tol && Math.abs(current.b - target.b) <= tol;
  }
  function fmtShiftedSquare(varName, shift) {
    const s = roundClean(shift);
    if (Math.abs(s) < 0.05) return `${varName}\xB2`;
    const sign = s > 0 ? "\u2212" : "+";
    return `(${varName} ${sign} ${fmtNum(Math.abs(s))})\xB2`;
  }
  function fmtShiftedLinear(varName, shift) {
    const s = roundClean(shift);
    if (Math.abs(s) < 0.05) return varName;
    const sign = s > 0 ? "\u2212" : "+";
    return `(${varName} ${sign} ${fmtNum(Math.abs(s))})`;
  }
  function formatEquationHTML(params) {
    const { type, orientation, h, k, a, b, p } = params;
    const xSq = fmtShiftedSquare("x", h);
    const ySq = fmtShiftedSquare("y", k);
    if (type === "ellipse") {
      const xDen = fmtNum(orientation === "horizontal" ? a * a : b * b);
      const yDen = fmtNum(orientation === "horizontal" ? b * b : a * a);
      return `<span class="frac"><span class="num">${xSq}</span><span class="den">${xDen}</span></span><span>+</span><span class="frac"><span class="num">${ySq}</span><span class="den">${yDen}</span></span><span>= 1</span>`;
    }
    if (type === "hyperbola") {
      const a2 = fmtNum(a * a);
      const b2 = fmtNum(b * b);
      if (orientation === "horizontal") {
        return `<span class="frac"><span class="num">${xSq}</span><span class="den">${a2}</span></span><span>\u2212</span><span class="frac"><span class="num">${ySq}</span><span class="den">${b2}</span></span><span>= 1</span>`;
      }
      return `<span class="frac"><span class="num">${ySq}</span><span class="den">${a2}</span></span><span>\u2212</span><span class="frac"><span class="num">${xSq}</span><span class="den">${b2}</span></span><span>= 1</span>`;
    }
    const fourP = roundClean(4 * p);
    const coef = fourP < 0 ? `\u2212${fmtNum(Math.abs(fourP))}` : fmtNum(fourP);
    if (orientation === "horizontal") {
      return `<span>${ySq} = ${coef}${fmtShiftedLinear("x", h)}</span>`;
    }
    return `<span>${xSq} = ${coef}${fmtShiftedLinear("y", k)}</span>`;
  }
  function formatInvariantText(params) {
    if (params.type === "ellipse") {
      const c = getFocalDistance(params);
      return `d\u2081 + d\u2082 = 2a = ${fmtNum(2 * params.a)} \xB7 c = ${fmtNum(c)}`;
    }
    if (params.type === "hyperbola") {
      const c = getFocalDistance(params);
      return `|d\u2081 \u2212 d\u2082| = 2a = ${fmtNum(2 * params.a)} \xB7 c = ${fmtNum(c)}`;
    }
    const dirVar = params.orientation === "horizontal" ? "x" : "y";
    const dirVal = getDirectrixValue(params);
    return `d(F) = d(D) \xB7 p = ${fmtNum(params.p)} \xB7 ${dirVar} = ${fmtNum(dirVal)}`;
  }

  // src/levels.ts
  var LEVELS = [
    // ─── ELLIPSES (1–3) ────────────────────────────────────────────────────────
    {
      id: 1,
      name: "Kepler's Cradle",
      conicType: "ellipse",
      subtitle: "Centered Horizontal Planetary Orbit",
      hint: "Drag the gold foci to (\xB14, 0) and the cyan vertex handle to (5, 0) so d\u2081 + d\u2082 = 10.",
      target: {
        type: "ellipse",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 5,
        b: 3,
        p: 0
      },
      initial: {
        type: "ellipse",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 3.5,
        b: 2.5,
        p: 0
      },
      moons: [
        { x: 0, y: 3, label: "Luna I" },
        { x: 5, y: 0, label: "Luna II" }
      ],
      asteroids: [
        { x: -3.5, y: 2.2, radius: 0.55 },
        { x: 3.2, y: -3.4, radius: 0.55 },
        { x: -6.5, y: -1.5, radius: 0.55 }
      ]
    },
    {
      id: 2,
      name: "Meridian Orbit",
      conicType: "ellipse",
      subtitle: "Vertical Polar Planetary Ellipse",
      hint: "Use ROTATE on the brass astrolabe for a 90\xB0 vertical axis, set foci at (0, \xB14), and vertex at (0, 5).",
      target: {
        type: "ellipse",
        orientation: "vertical",
        h: 0,
        k: 0,
        a: 5,
        b: 3,
        p: 0
      },
      initial: {
        type: "ellipse",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 4,
        b: 3,
        p: 0
      },
      moons: [
        { x: 3, y: 0, label: "Polaris A" },
        { x: 0, y: 5, label: "Polaris B" }
      ],
      asteroids: [
        { x: -4.2, y: 2.5, radius: 0.55 },
        { x: 4.5, y: -2.8, radius: 0.55 },
        { x: 2, y: 4.2, radius: 0.55 }
      ]
    },
    {
      id: 3,
      name: "Off-Axis Sanctuary",
      conicType: "ellipse",
      subtitle: "Translated Orbital Center (h, k)",
      hint: "Drag the center ring to (2, \u22121), place foci 3 units left & right at (\u22121, \u22121) and (5, \u22121), and set a = 5.",
      target: {
        type: "ellipse",
        orientation: "horizontal",
        h: 2,
        k: -1,
        a: 5,
        b: 4,
        p: 0
      },
      initial: {
        type: "ellipse",
        orientation: "horizontal",
        h: -1,
        k: 1,
        a: 4,
        b: 3,
        p: 0
      },
      moons: [
        { x: 2, y: 3, label: "Vespera" },
        { x: 7, y: -1, label: "Aurelia" }
      ],
      asteroids: [
        { x: -4.5, y: 2, radius: 0.55 },
        { x: -2, y: -3.2, radius: 0.55 },
        { x: 5.5, y: 3.5, radius: 0.55 }
      ]
    },
    // ─── HYPERBOLAS (4–6) ──────────────────────────────────────────────────────
    {
      id: 4,
      name: "Comet Slingshot",
      conicType: "hyperbola",
      subtitle: "Horizontal Hyperbolic Flyby",
      hint: "Place foci at (\xB15, 0) and vertex at (3, 0) so |d\u2081 \u2212 d\u2082| = 6 and asymptotes follow y = \xB1(4/3)x.",
      target: {
        type: "hyperbola",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 3,
        b: 4,
        p: 0
      },
      initial: {
        type: "hyperbola",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 2,
        b: 2.5,
        p: 0
      },
      moons: [
        { x: 3, y: 0, label: "Perihelion" },
        { x: 3.75, y: 3, label: "Outrider" }
      ],
      asteroids: [
        { x: 6.2, y: 1.5, radius: 0.55 },
        { x: 2, y: 2.5, radius: 0.55 },
        { x: 5.5, y: -4, radius: 0.55 }
      ],
      hyperbolaBranch: 1
    },
    {
      id: 5,
      name: "Polar Flyby",
      conicType: "hyperbola",
      subtitle: "Vertical Hyperbolic Trajectory",
      hint: "Rotate the astrolabe to 90\xB0 vertical, place foci at (0, \xB15), and drag the vertex to (0, 3).",
      target: {
        type: "hyperbola",
        orientation: "vertical",
        h: 0,
        k: 0,
        a: 3,
        b: 4,
        p: 0
      },
      initial: {
        type: "hyperbola",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 2.5,
        b: 3,
        p: 0
      },
      moons: [
        { x: 0, y: 3, label: "Zenith Gate" },
        { x: 3, y: 3.75, label: "Beacon" }
      ],
      asteroids: [
        { x: -4, y: 2, radius: 0.55 },
        { x: 4.5, y: 1.2, radius: 0.55 },
        { x: -1.5, y: 4.8, radius: 0.55 }
      ],
      hyperbolaBranch: 1
    },
    {
      id: 6,
      name: "Deep-Space Rift",
      conicType: "hyperbola",
      subtitle: "Translated Hyperbolic Slingshot",
      hint: "Shift the center to (\u22121, 1), set foci at (\u22126, 1) and (4, 1), and drag the vertex to (2, 1) (a = 3, b = 4).",
      target: {
        type: "hyperbola",
        orientation: "horizontal",
        h: -1,
        k: 1,
        a: 3,
        b: 4,
        p: 0
      },
      initial: {
        type: "hyperbola",
        orientation: "horizontal",
        h: 1,
        k: -1,
        a: 2,
        b: 3,
        p: 0
      },
      moons: [
        { x: 2, y: 1, label: "Rift Alpha" },
        { x: 2.75, y: 4, label: "Rift Beta" }
      ],
      asteroids: [
        { x: 5, y: -1.5, radius: 0.55 },
        { x: 0.5, y: 3.2, radius: 0.55 },
        { x: 4.8, y: 3.2, radius: 0.55 }
      ],
      hyperbolaBranch: 1
    },
    // ─── PARABOLAS (7–9) ───────────────────────────────────────────────────────
    {
      id: 7,
      name: "Radio-Dish Array",
      conicType: "parabola",
      subtitle: "Focus-Directrix Reflector (Opens Right)",
      hint: "Place the gold focus at (2, 0) and the brass directrix at x = \u22122 so every point satisfies d_F = d_D (p = 2).",
      target: {
        type: "parabola",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 0,
        b: 0,
        p: 2
      },
      initial: {
        type: "parabola",
        orientation: "horizontal",
        h: -2,
        k: 1,
        a: 0,
        b: 0,
        p: 1.5
      },
      moons: [
        { x: 2, y: 4, label: "Relay North" },
        { x: 2, y: -4, label: "Relay South" }
      ],
      asteroids: [
        { x: 5, y: 2, radius: 0.55 },
        { x: -1.5, y: 3, radius: 0.55 },
        { x: 4.5, y: -2.2, radius: 0.55 }
      ]
    },
    {
      id: 8,
      name: "Zenith Reflector",
      conicType: "parabola",
      subtitle: "Vertical Parabolic Dish (Opens Up)",
      hint: "Rotate the astrolabe to 90\xB0 vertical, set focus at (0, 0), and slide the directrix to y = \u22124 (vertex at (0, \u22122), p = 2).",
      target: {
        type: "parabola",
        orientation: "vertical",
        h: 0,
        k: -2,
        a: 0,
        b: 0,
        p: 2
      },
      initial: {
        type: "parabola",
        orientation: "horizontal",
        h: 0,
        k: 0,
        a: 0,
        b: 0,
        p: 2
      },
      moons: [
        { x: -4, y: 0, label: "Dish West" },
        { x: 4, y: 0, label: "Dish East" }
      ],
      asteroids: [
        { x: -2.2, y: 2.5, radius: 0.55 },
        { x: 2.5, y: 2.8, radius: 0.55 },
        { x: 6.2, y: -1, radius: 0.55 }
      ]
    },
    {
      id: 9,
      name: "Grand Observatory Finale",
      conicType: "parabola",
      subtitle: "Inverted Deep-Space Reflector (Opens Left)",
      hint: "Drag the directrix right of the focus: place focus at (1.5, 1) and directrix at x = 4.5 so vertex is (3, 1) and p = \u22121.5.",
      target: {
        type: "parabola",
        orientation: "horizontal",
        h: 3,
        k: 1,
        a: 0,
        b: 0,
        p: -1.5
      },
      initial: {
        type: "parabola",
        orientation: "horizontal",
        h: -1,
        k: -1,
        a: 0,
        b: 0,
        p: 2
      },
      moons: [
        { x: 1.5, y: 4, label: "Crown Alpha" },
        { x: 1.5, y: -2, label: "Crown Omega" }
      ],
      asteroids: [
        { x: -3.5, y: 2.5, radius: 0.55 },
        { x: -2, y: -2.5, radius: 0.55 },
        { x: 5.5, y: 3, radius: 0.55 }
      ]
    }
  ];

  // src/ui.ts
  var PlanetariumUI = class {
    uiLayer;
    titleOverlay;
    btnStart;
    titleControlHint;
    hudLevelNum;
    hudConicType;
    hudLevelTitle;
    hudEqPlaque;
    hudEqTarget;
    hudEqLive;
    hudEqLiveLabel;
    hudScore;
    hudHint;
    hudInvariant;
    hudAstrolabe;
    btnHint;
    btnLevels;
    btnMute;
    btnRotate;
    btnReset;
    btnLaunch;
    levelModal;
    levelGrid;
    btnCloseLevels;
    completeOverlay;
    completeEyebrow;
    completeTitle;
    completeOrbitPts;
    completeEqPts;
    completeTotalPts;
    btnReplayLevel;
    btnNextLevel;
    callbacks;
    hintVisible = false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.uiLayer = document.getElementById("ui-layer");
      this.titleOverlay = document.getElementById("title-overlay");
      this.btnStart = document.getElementById("btn-start");
      this.titleControlHint = document.getElementById("title-control-hint");
      this.hudLevelNum = document.getElementById("hud-level-num");
      this.hudConicType = document.getElementById("hud-conic-type");
      this.hudLevelTitle = document.getElementById("hud-level-title");
      this.hudEqPlaque = document.getElementById("hud-eq-plaque");
      this.hudEqTarget = document.getElementById("hud-eq-target");
      this.hudEqLive = document.getElementById("hud-eq-live");
      this.hudEqLiveLabel = document.getElementById("hud-eq-live-label");
      this.hudScore = document.getElementById("hud-score");
      this.hudHint = document.getElementById("hud-hint");
      this.hudInvariant = document.getElementById("hud-invariant");
      this.hudAstrolabe = document.getElementById("hud-astrolabe");
      this.btnHint = document.getElementById("btn-hint");
      this.btnLevels = document.getElementById("btn-levels");
      this.btnMute = document.getElementById("btn-mute");
      this.btnRotate = document.getElementById("btn-rotate");
      this.btnReset = document.getElementById("btn-reset");
      this.btnLaunch = document.getElementById("btn-launch");
      this.levelModal = document.getElementById("level-modal");
      this.levelGrid = document.getElementById("level-grid");
      this.btnCloseLevels = document.getElementById("btn-close-levels");
      this.completeOverlay = document.getElementById("complete-overlay");
      this.completeEyebrow = document.getElementById("complete-eyebrow");
      this.completeTitle = document.getElementById("complete-title");
      this.completeOrbitPts = document.getElementById("complete-orbit-pts");
      this.completeEqPts = document.getElementById("complete-eq-pts");
      this.completeTotalPts = document.getElementById("complete-total-pts");
      this.btnReplayLevel = document.getElementById("btn-replay-level");
      this.btnNextLevel = document.getElementById("btn-next-level");
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.titleControlHint.textContent = "Drag gold foci & handles \xB7 Tap LAUNCH PROBE";
      }
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnLaunch.addEventListener("click", () => this.callbacks.onLaunch());
      this.btnReset.addEventListener("click", () => this.callbacks.onReset());
      this.btnRotate.addEventListener("click", () => this.callbacks.onRotate());
      this.btnHint.addEventListener("click", () => {
        this.hintVisible = !this.hintVisible;
        this.hudHint.classList.toggle("hud-hidden", !this.hintVisible);
      });
      this.btnLevels.addEventListener("click", () => {
        this.levelModal.classList.remove("hud-hidden");
      });
      this.btnCloseLevels.addEventListener("click", () => {
        this.levelModal.classList.add("hud-hidden");
      });
      this.levelModal.addEventListener("click", (ev) => {
        if (ev.target === this.levelModal) {
          this.levelModal.classList.add("hud-hidden");
        }
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnReplayLevel.addEventListener("click", () => {
        this.completeOverlay.classList.add("hud-hidden");
        this.callbacks.onReplayLevel();
      });
      this.btnNextLevel.addEventListener("click", () => {
        this.completeOverlay.classList.add("hud-hidden");
        this.callbacks.onNextLevel();
      });
    }
    setSceneReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "ENTER DOME";
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX";
    }
    setScreen(screen) {
      const isTitle = screen === "title";
      this.titleOverlay.classList.toggle("hud-hidden", !isTitle);
      this.uiLayer.classList.toggle("hud-hidden", isTitle);
      if (screen === "playing") {
        this.completeOverlay.classList.add("hud-hidden");
      }
    }
    updateLevelHeader(level, index, clearedLevels) {
      const numStr = String(index + 1).padStart(2, "0");
      const totalStr = String(LEVELS.length).padStart(2, "0");
      this.hudLevelNum.textContent = `${numStr} / ${totalStr}`;
      this.hudConicType.textContent = level.conicType.toUpperCase();
      this.hudLevelTitle.textContent = level.name;
      this.hudEqTarget.innerHTML = formatEquationHTML(level.target);
      this.hudHint.textContent = `Clue: ${level.hint}`;
      this.hintVisible = false;
      this.hudHint.classList.add("hud-hidden");
      this.renderLevelGrid(index, clearedLevels);
    }
    updateLiveConic(params, matched, probeActive) {
      this.hudEqLive.innerHTML = formatEquationHTML(params);
      this.hudInvariant.textContent = formatInvariantText(params);
      this.hudAstrolabe.textContent = params.orientation === "horizontal" ? "0\xB0 Horizontal" : "90\xB0 Vertical";
      this.hudEqPlaque.classList.toggle("locked", matched);
      this.hudEqLiveLabel.textContent = matched ? "Orbit Locked \u2713" : "Plotted Curve";
      this.hudEqLiveLabel.classList.toggle("locked", matched);
      this.hudEqLiveLabel.classList.toggle("live", !matched);
      this.btnLaunch.classList.toggle("locked", matched);
      this.btnLaunch.textContent = probeActive ? "IN FLIGHT\u2026" : matched ? "LAUNCH (LOCKED)" : "LAUNCH PROBE";
    }
    updateScore(score) {
      this.hudScore.textContent = score.toLocaleString("en-US");
    }
    showTempStatus(msg) {
      this.hudHint.textContent = msg;
      this.hudHint.classList.remove("hud-hidden");
      this.hintVisible = true;
    }
    showLevelComplete(level, orbitBonus, eqBonus, totalScore, isFinalLevel) {
      this.completeEyebrow.textContent = isFinalLevel ? "All 9 Orbits Calibrated!" : "Constellation Locked";
      this.completeTitle.textContent = isFinalLevel ? "Master of the Dome" : `${level.name} Cleared`;
      this.completeOrbitPts.textContent = `+${orbitBonus}`;
      this.completeEqPts.textContent = eqBonus > 0 ? `+${eqBonus}` : "+0";
      this.completeTotalPts.textContent = totalScore.toLocaleString("en-US");
      this.btnNextLevel.textContent = isFinalLevel ? "PLAY AGAIN" : "NEXT ORBIT";
      this.completeOverlay.classList.remove("hud-hidden");
    }
    renderLevelGrid(activeIndex, clearedLevels) {
      this.levelGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const btn = document.createElement("button");
        btn.className = "level-item";
        if (idx === activeIndex) btn.classList.add("active");
        const isCleared = clearedLevels.includes(lvl.id);
        if (isCleared) btn.classList.add("cleared");
        btn.innerHTML = `
        <div class="level-item-top">
          <span>${String(idx + 1).padStart(2, "0")} \xB7 ${lvl.conicType}</span>
          <span class="level-item-check">${isCleared ? "\u2605 CLEARED" : ""}</span>
        </div>
        <div class="level-item-name">${lvl.name}</div>
      `;
        btn.addEventListener("click", () => {
          this.levelModal.classList.add("hud-hidden");
          this.callbacks.onSelectLevel(idx);
        });
        this.levelGrid.appendChild(btn);
      });
    }
  };

  // src/scenes/PlanetariumScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PlanetariumScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    // Viewport & math-plane transform
    viewW = 1280;
    viewH = 720;
    originX = 640;
    originY = 360;
    unitPx = 54;
    // Game progression state
    screen = "title";
    levelIndex = 0;
    score = 0;
    highScore = 0;
    clearedLevels = [];
    // Active conic state
    params;
    equationMatched = false;
    wasMatched = false;
    elapsed = 0;
    // Display objects
    bgImage;
    gridGfx;
    curveGfx;
    proofGfx;
    fxGfx;
    astrolabeSprite;
    astrolabeTargetAngle = 0;
    focusPin1;
    focusPin2;
    focusLabel1;
    focusLabel2;
    vertexLabel;
    auxLabel;
    axisTickLabels = [];
    moons = [];
    asteroids = [];
    probeSprite;
    // Dragging
    dragTarget = "none";
    lastSnapKey = "";
    // Probe flight state
    probeActive = false;
    probePath = [];
    probeIdx = 0;
    probeTrail = [];
    asteroidsHitThisRun = 0;
    // Constellation flash celebration
    constellationTimer = 0;
    constellationDuration = 1.15;
    pendingComplete = false;
    pendingOrbitBonus = 0;
    pendingEqBonus = 0;
    // Particles & floating score popups
    sparks = [];
    floatingScores = [];
    // Gamepad polling cooldown
    gamepadCooldown = 0;
    constructor() {
      super({ key: "PlanetariumScene" });
    }
    configure(audio, callbacks, initialSave) {
      this.audio = audio;
      this.callbacks = callbacks;
      if (initialSave) {
        this.levelIndex = clamp(initialSave.levelIndex, 0, LEVELS.length - 1);
        this.score = initialSave.score;
        this.highScore = initialSave.highScore;
        this.clearedLevels = [...initialSave.clearedLevels];
      }
    }
    init() {
      this.screen = "title";
      this.dragTarget = "none";
      this.probeActive = false;
      this.constellationTimer = 0;
      this.pendingComplete = false;
      this.sparks = [];
      this.floatingScores = [];
      this.moons = [];
      this.asteroids = [];
      this.axisTickLabels = [];
      this.elapsed = 0;
    }
    preload() {
      this.load.image("bg_dome", "assets/backgrounds/planetarium_dome.png");
      this.load.image("astrolabe_ring", "assets/sprites/astrolabe_ring.png");
      this.load.image("focus_pin", "assets/sprites/focus_pin.png");
      this.load.image("target_moon", "assets/sprites/target_moon.png");
      this.load.image("probe", "assets/sprites/probe.png");
      this.load.image("asteroid", "assets/sprites/asteroid.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "bg_dome").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.curveGfx = this.add.graphics().setDepth(5);
      this.proofGfx = this.add.graphics().setDepth(6);
      this.astrolabeSprite = this.add.image(0, 0, "astrolabe_ring").setOrigin(0.5, 0.5).setAlpha(0.92).setDepth(4);
      this.focusPin1 = this.add.image(0, 0, "focus_pin").setOrigin(0.5, 0.5).setDepth(10);
      this.focusPin2 = this.add.image(0, 0, "focus_pin").setOrigin(0.5, 0.5).setDepth(10);
      const labelStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#f4d284",
        stroke: "#090d18",
        strokeThickness: 3
      };
      this.focusLabel1 = this.add.text(0, 0, "F\u2081", labelStyle).setOrigin(0.5, 0).setDepth(12);
      this.focusLabel2 = this.add.text(0, 0, "F\u2082", labelStyle).setOrigin(0.5, 0).setDepth(12);
      this.vertexLabel = this.add.text(0, 0, "V", { ...labelStyle, color: "#6fe3f5" }).setOrigin(0.5, 0).setDepth(12);
      this.auxLabel = this.add.text(0, 0, "D", { ...labelStyle, color: "#f4d284" }).setOrigin(0.5, 0).setDepth(12);
      this.probeSprite = this.add.image(0, 0, "probe").setOrigin(0.5, 0.5).setVisible(false).setDepth(14);
      this.fxGfx = this.add.graphics().setDepth(15);
      const tickStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#7c90b0"
      };
      for (let x = -8; x <= 8; x += 2) {
        if (x === 0) continue;
        const t = this.add.text(0, 0, String(x), tickStyle).setOrigin(0.5, 0).setDepth(3);
        t.setData("axis", "x");
        t.setData("val", x);
        this.axisTickLabels.push(t);
      }
      for (let y = -4; y <= 4; y += 2) {
        if (y === 0) continue;
        const t = this.add.text(0, 0, String(y), tickStyle).setOrigin(1, 0.5).setDepth(3);
        t.setData("axis", "y");
        t.setData("val", y);
        this.axisTickLabels.push(t);
      }
      this.bindInput();
      this.updateLayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.loadLevel(this.levelIndex, false);
      this.callbacks?.onReady();
    }
    handleResize(gameSize) {
      this.updateLayout(gameSize.width, gameSize.height);
    }
    updateLayout(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      this.originX = this.viewW * 0.5;
      this.originY = this.viewH * 0.51;
      const topMargin = this.viewH < 480 ? 54 : 84;
      const bottomMargin = this.viewH < 480 ? 52 : 74;
      const availW = this.viewW - 36;
      const availH = Math.max(180, this.viewH - topMargin - bottomMargin);
      this.unitPx = Math.min(availW / (GRID_HALF_W * 2), availH / (GRID_HALF_H * 2));
      if (this.bgImage) {
        this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5);
        const scaleX = this.viewW / this.bgImage.width;
        const scaleY = this.viewH / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      for (const lbl of this.axisTickLabels) {
        const axis = lbl.getData("axis");
        const val = lbl.getData("val");
        if (axis === "x") {
          const pt = this.mathToScreen(val, 0);
          lbl.setPosition(pt.x, pt.y + 6);
        } else {
          const pt = this.mathToScreen(0, val);
          lbl.setPosition(pt.x - 8, pt.y);
        }
      }
      this.drawCoordinateDome();
      this.syncDynamicSprites();
    }
    mathToScreen(mx, my) {
      return {
        x: this.originX + mx * this.unitPx,
        y: this.originY - my * this.unitPx
      };
    }
    screenToMath(sx, sy) {
      return {
        x: (sx - this.originX) / this.unitPx,
        y: (this.originY - sy) / this.unitPx
      };
    }
    drawCoordinateDome() {
      if (!this.gridGfx) return;
      const g = this.gridGfx;
      g.clear();
      g.lineStyle(1, 3887224, 0.22);
      for (const r of [2, 4, 6, 8, 10]) {
        g.strokeCircle(this.originX, this.originY, r * this.unitPx);
      }
      for (let x = -GRID_HALF_W; x <= GRID_HALF_W; x++) {
        const sx = this.originX + x * this.unitPx;
        const isMajor = x === 0;
        g.lineStyle(isMajor ? 1.6 : 1, isMajor ? 13936211 : 5335185, isMajor ? 0.42 : 0.14);
        g.lineBetween(sx, this.originY - GRID_HALF_H * this.unitPx, sx, this.originY + GRID_HALF_H * this.unitPx);
      }
      for (let y = -GRID_HALF_H; y <= GRID_HALF_H; y++) {
        const sy = this.originY - y * this.unitPx;
        const isMajor = y === 0;
        g.lineStyle(isMajor ? 1.6 : 1, isMajor ? 13936211 : 5335185, isMajor ? 0.42 : 0.14);
        g.lineBetween(this.originX - GRID_HALF_W * this.unitPx, sy, this.originX + GRID_HALF_W * this.unitPx, sy);
      }
    }
    bindInput() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.probeActive || this.constellationTimer > 0) return;
        this.audio?.unlockAndStartBgm();
        this.tryStartDrag(pointer.x, pointer.y);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.dragTarget === "none" || !pointer.isDown) return;
        this.updateDrag(pointer.x, pointer.y);
      });
      this.input.on("pointerup", () => {
        if (this.dragTarget !== "none") {
          this.dragTarget = "none";
          this.audio?.play("place", { volume: 0.65 });
        }
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "playing") this.launchProbe();
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screen === "playing") this.resetLevelPins();
      });
      this.input.keyboard?.on("keydown-Q", () => {
        if (this.screen === "playing") this.rotateAstrolabe();
      });
      this.input.keyboard?.on("keydown-TAB", (ev) => {
        if (this.screen === "playing") {
          ev.preventDefault();
          this.rotateAstrolabe();
        }
      });
    }
    tryStartDrag(sx, sy) {
      const hitRadius = Math.max(30, this.unitPx * 0.68);
      const distTo = (m) => {
        const p = this.mathToScreen(m.x, m.y);
        return Math.hypot(sx - p.x, sy - p.y);
      };
      const foci = getFoci(this.params);
      const candidates = [];
      if (foci[0]) candidates.push({ target: "focus1", dist: distTo(foci[0]) });
      if (foci[1]) candidates.push({ target: "focus2", dist: distTo(foci[1]) });
      if (this.params.type === "ellipse" || this.params.type === "hyperbola") {
        candidates.push({ target: "vertex", dist: distTo(getVertexHandle(this.params)) });
        candidates.push({ target: "center", dist: distTo({ x: this.params.h, y: this.params.k }) });
        if (this.params.type === "hyperbola") {
          candidates.push({ target: "asymptote", dist: distTo(getAsymptoteHandle(this.params)) });
        }
      } else {
        candidates.push({ target: "directrix", dist: distTo(getDirectrixHandle(this.params)) });
        candidates.push({ target: "center", dist: distTo({ x: this.params.h, y: this.params.k }) });
      }
      candidates.sort((a, b) => a.dist - b.dist);
      if (candidates.length > 0 && candidates[0].dist <= hitRadius) {
        this.dragTarget = candidates[0].target;
        this.lastSnapKey = "";
        this.audio?.play("pickup", { volume: 0.6 });
      }
    }
    updateDrag(sx, sy) {
      const m = this.screenToMath(sx, sy);
      const mx = clamp(snapHalf(m.x), -GRID_HALF_W + 0.5, GRID_HALF_W - 0.5);
      const my = clamp(snapHalf(m.y), -GRID_HALF_H + 0.5, GRID_HALF_H - 0.5);
      const p = this.params;
      if (this.dragTarget === "center") {
        p.h = mx;
        p.k = my;
      } else if (p.type === "ellipse") {
        if (this.dragTarget === "focus1" || this.dragTarget === "focus2") {
          const rawC = p.orientation === "horizontal" ? Math.abs(mx - p.h) : Math.abs(my - p.k);
          const newC = clamp(snapHalf(rawC), 0.5, 7.5);
          if (newC >= p.a - 0.3) {
            p.a = clamp(snapHalf(newC + 0.5), 1.5, 8.5);
          }
          p.b = roundClean(Math.sqrt(Math.max(0.25, p.a * p.a - newC * newC)));
        } else if (this.dragTarget === "vertex") {
          const c = getFocalDistance(p);
          const rawA = p.orientation === "horizontal" ? Math.abs(mx - p.h) : Math.abs(my - p.k);
          const minA = Math.max(1, snapHalf(c + 0.5));
          p.a = clamp(snapHalf(rawA), minA, 8.5);
          p.b = roundClean(Math.sqrt(Math.max(0.25, p.a * p.a - c * c)));
        }
      } else if (p.type === "hyperbola") {
        if (this.dragTarget === "focus1" || this.dragTarget === "focus2") {
          const rawC = p.orientation === "horizontal" ? Math.abs(mx - p.h) : Math.abs(my - p.k);
          const minC = Math.max(1.5, snapHalf(p.a + 0.5));
          const newC = clamp(snapHalf(rawC), minC, 8.5);
          p.b = roundClean(Math.sqrt(Math.max(0.25, newC * newC - p.a * p.a)));
        } else if (this.dragTarget === "vertex") {
          const c = getFocalDistance(p);
          const rawA = p.orientation === "horizontal" ? Math.abs(mx - p.h) : Math.abs(my - p.k);
          const maxA = Math.max(1, snapHalf(c - 0.5));
          p.a = clamp(snapHalf(rawA), 1, maxA);
          p.b = roundClean(Math.sqrt(Math.max(0.25, c * c - p.a * p.a)));
        } else if (this.dragTarget === "asymptote") {
          const rawB = p.orientation === "horizontal" ? Math.abs(my - p.k) : Math.abs(mx - p.h);
          p.b = clamp(snapHalf(rawB), 1, 6.5);
        }
      } else if (p.type === "parabola") {
        if (this.dragTarget === "focus1") {
          const dirVal = getDirectrixValue(p);
          if (p.orientation === "horizontal") {
            let fx = mx;
            if (Math.abs(fx - dirVal) < 1) {
              fx = dirVal + (fx >= dirVal ? 1 : -1);
            }
            p.k = my;
            p.h = roundClean((fx + dirVal) * 0.5);
            p.p = roundClean((fx - dirVal) * 0.5);
          } else {
            let fy = my;
            if (Math.abs(fy - dirVal) < 1) {
              fy = dirVal + (fy >= dirVal ? 1 : -1);
            }
            p.h = mx;
            p.k = roundClean((fy + dirVal) * 0.5);
            p.p = roundClean((fy - dirVal) * 0.5);
          }
        } else if (this.dragTarget === "directrix") {
          const focus = getFoci(p)[0];
          if (p.orientation === "horizontal") {
            let dirX = mx;
            if (Math.abs(focus.x - dirX) < 1) {
              dirX = focus.x + (dirX >= focus.x ? 1 : -1);
            }
            p.h = roundClean((focus.x + dirX) * 0.5);
            p.p = roundClean((focus.x - dirX) * 0.5);
          } else {
            let dirY = my;
            if (Math.abs(focus.y - dirY) < 1) {
              dirY = focus.y + (dirY >= focus.y ? 1 : -1);
            }
            p.k = roundClean((focus.y + dirY) * 0.5);
            p.p = roundClean((focus.y - dirY) * 0.5);
          }
        }
      }
      const snapKey = `${p.h}|${p.k}|${p.a}|${p.b}|${p.p}`;
      if (snapKey !== this.lastSnapKey) {
        this.lastSnapKey = snapKey;
        this.audio?.play("click", { volume: 0.4, jitter: 0.06 });
        this.evaluateConicLock();
        this.emitState();
      }
    }
    startGame() {
      this.audio?.unlockAndStartBgm();
      this.screen = "playing";
      this.loadLevel(this.levelIndex, false);
      this.emitState();
    }
    loadLevel(index, resetScore = false) {
      this.levelIndex = clamp(index, 0, LEVELS.length - 1);
      if (resetScore) this.score = 0;
      const lvl = LEVELS[this.levelIndex];
      this.params = { ...lvl.initial };
      this.probeActive = false;
      this.probeSprite?.setVisible(false);
      this.probeTrail = [];
      this.constellationTimer = 0;
      this.pendingComplete = false;
      this.asteroidsHitThisRun = 0;
      this.wasMatched = false;
      this.astrolabeTargetAngle = this.params.orientation === "horizontal" ? 0 : Math.PI * 0.5;
      this.rebuildLevelEntities(lvl);
      this.evaluateConicLock(true);
      this.syncDynamicSprites();
      this.emitState();
    }
    resetLevelPins() {
      const lvl = LEVELS[this.levelIndex];
      this.params = { ...lvl.initial };
      this.probeActive = false;
      this.probeSprite.setVisible(false);
      this.probeTrail = [];
      this.astrolabeTargetAngle = this.params.orientation === "horizontal" ? 0 : Math.PI * 0.5;
      for (const m of this.moons) m.hit = false;
      for (const a of this.asteroids) a.hit = false;
      this.audio?.play("click", { volume: 0.65 });
      this.evaluateConicLock(true);
      this.emitState();
    }
    rotateAstrolabe() {
      if (this.probeActive || this.constellationTimer > 0) return;
      this.params.orientation = this.params.orientation === "horizontal" ? "vertical" : "horizontal";
      this.astrolabeTargetAngle = this.params.orientation === "horizontal" ? 0 : Math.PI * 0.5;
      this.audio?.play("click", { volume: 0.75, rate: 0.92 });
      this.evaluateConicLock();
      this.emitState();
    }
    snapToSolution() {
      const lvl = LEVELS[this.levelIndex];
      this.params = { ...lvl.target };
      this.astrolabeTargetAngle = this.params.orientation === "horizontal" ? 0 : Math.PI * 0.5;
      this.evaluateConicLock();
      this.emitState();
    }
    launchProbe() {
      if (this.screen !== "playing" || this.probeActive || this.constellationTimer > 0) return;
      this.audio?.unlockAndStartBgm();
      const lvl = LEVELS[this.levelIndex];
      this.probePath = buildProbeTrajectory(this.params, lvl.hyperbolaBranch ?? 1);
      if (this.probePath.length < 2) return;
      this.probeActive = true;
      this.probeIdx = 0;
      this.probeTrail = [];
      this.asteroidsHitThisRun = 0;
      for (const m of this.moons) m.hit = false;
      for (const a of this.asteroids) a.hit = false;
      const start = this.mathToScreen(this.probePath[0].x, this.probePath[0].y);
      this.probeSprite.setPosition(start.x, start.y).setVisible(true);
      this.audio?.play("launch", { volume: 0.75 });
      this.emitState();
    }
    nextLevel() {
      if (this.levelIndex + 1 < LEVELS.length) {
        this.screen = "playing";
        this.loadLevel(this.levelIndex + 1, false);
      } else {
        this.screen = "playing";
        this.loadLevel(0, false);
      }
    }
    getSaveSnapshot() {
      return {
        schemaVersion: 1,
        currentLevelIndex: this.levelIndex,
        clearedLevels: [...this.clearedLevels],
        score: this.score,
        highScore: Math.max(this.highScore, this.score)
      };
    }
    getStateSnapshot() {
      const lvl = LEVELS[this.levelIndex];
      return {
        screen: this.screen,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        levelIndex: this.levelIndex,
        levelId: lvl.id,
        levelName: lvl.name,
        conicType: lvl.conicType,
        equationMatched: this.equationMatched,
        probeActive: this.probeActive,
        moonsHit: this.moons.filter((m) => m.hit).length,
        moonsTotal: this.moons.length,
        asteroidsHit: this.asteroidsHitThisRun,
        params: { ...this.params }
      };
    }
    emitState() {
      this.callbacks?.onStateChange(this.getStateSnapshot());
    }
    evaluateConicLock(silent = false) {
      const lvl = LEVELS[this.levelIndex];
      this.equationMatched = isEquationMatched(this.params, lvl.target);
      if (this.equationMatched && !this.wasMatched && !silent) {
        this.audio?.play("lock", { volume: 0.8 });
      }
      this.wasMatched = this.equationMatched;
    }
    rebuildLevelEntities(lvl) {
      for (const m of this.moons) {
        m.sprite.destroy();
        m.halo.destroy();
        m.text.destroy();
      }
      for (const a of this.asteroids) {
        a.sprite.destroy();
      }
      this.moons = [];
      this.asteroids = [];
      for (const md of lvl.moons) {
        const halo = this.add.circle(0, 0, 22, 7332853, 0.14).setStrokeStyle(1.5, 7332853, 0.75).setDepth(7);
        const sprite = this.add.image(0, 0, "target_moon").setOrigin(0.5, 0.5).setDepth(8);
        const text = this.add.text(0, 0, md.label ?? "Moon", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#cdeeff",
          stroke: "#090d18",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(9);
        this.moons.push({
          x: md.x,
          y: md.y,
          label: md.label ?? "Moon",
          sprite,
          halo,
          text,
          hit: false
        });
      }
      for (const ad of lvl.asteroids) {
        const sprite = this.add.image(0, 0, "asteroid").setOrigin(0.5, 0.5).setRotation(Math.random() * Math.PI * 2).setDepth(7);
        this.asteroids.push({
          x: ad.x,
          y: ad.y,
          radius: ad.radius,
          sprite,
          hit: false,
          rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.35)
        });
      }
    }
    syncDynamicSprites() {
      if (!this.params) return;
      const pinSize = clamp(this.unitPx * 0.78, 28, 46);
      const moonSize = clamp(this.unitPx * 0.88, 30, 50);
      const astSize = clamp(this.unitPx * 0.72, 24, 42);
      const probeSize = clamp(this.unitPx * 0.82, 28, 46);
      const ringSize = clamp(this.unitPx * 3.1, 110, 210);
      const centerPt = this.mathToScreen(this.params.h, this.params.k);
      this.astrolabeSprite.setPosition(centerPt.x, centerPt.y);
      this.astrolabeSprite.setDisplaySize(ringSize, ringSize);
      const foci = getFoci(this.params);
      if (foci[0]) {
        const p1 = this.mathToScreen(foci[0].x, foci[0].y);
        this.focusPin1.setVisible(true).setPosition(p1.x, p1.y).setDisplaySize(pinSize, pinSize);
        this.focusLabel1.setVisible(this.screen === "playing").setPosition(p1.x, p1.y + pinSize * 0.52).setText(foci.length === 1 ? `F (${foci[0].x}, ${foci[0].y})` : "F\u2081");
      } else {
        this.focusPin1.setVisible(false);
        this.focusLabel1.setVisible(false);
      }
      if (foci[1]) {
        const p2 = this.mathToScreen(foci[1].x, foci[1].y);
        this.focusPin2.setVisible(true).setPosition(p2.x, p2.y).setDisplaySize(pinSize, pinSize);
        this.focusLabel2.setVisible(this.screen === "playing").setPosition(p2.x, p2.y + pinSize * 0.52).setText("F\u2082");
      } else {
        this.focusPin2.setVisible(false);
        this.focusLabel2.setVisible(false);
      }
      if (this.params.type === "ellipse" || this.params.type === "hyperbola") {
        const vh = getVertexHandle(this.params);
        const vp = this.mathToScreen(vh.x, vh.y);
        this.vertexLabel.setVisible(this.screen === "playing").setPosition(vp.x, vp.y + 14).setText("V");
        if (this.params.type === "hyperbola") {
          const ah = getAsymptoteHandle(this.params);
          const ap = this.mathToScreen(ah.x, ah.y);
          this.auxLabel.setVisible(this.screen === "playing").setPosition(ap.x, ap.y + 14).setText("A");
        } else {
          this.auxLabel.setVisible(false);
        }
      } else {
        const dh = getDirectrixHandle(this.params);
        const dp = this.mathToScreen(dh.x, dh.y);
        this.vertexLabel.setVisible(false);
        this.auxLabel.setVisible(this.screen === "playing").setPosition(dp.x, dp.y + 14).setText("Directrix");
      }
      for (const m of this.moons) {
        const p = this.mathToScreen(m.x, m.y);
        m.sprite.setPosition(p.x, p.y).setDisplaySize(moonSize, moonSize);
        m.halo.setPosition(p.x, p.y).setRadius(moonSize * 0.62);
        m.text.setVisible(this.screen === "playing").setPosition(p.x, p.y + moonSize * 0.56);
      }
      for (const a of this.asteroids) {
        const p = this.mathToScreen(a.x, a.y);
        a.sprite.setPosition(p.x, p.y).setDisplaySize(astSize, astSize);
      }
      this.probeSprite.setDisplaySize(probeSize, probeSize);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.screen === "title") {
        this.astrolabeSprite.rotation += dt * 0.25;
      } else {
        const diff = import_phaser.default.Math.Angle.Wrap(this.astrolabeTargetAngle - this.astrolabeSprite.rotation);
        this.astrolabeSprite.rotation += diff * Math.min(1, dt * 8);
      }
      for (const a of this.asteroids) {
        a.sprite.rotation += a.rotSpeed * dt;
      }
      const pulse = 1 + Math.sin(this.elapsed * 3.2) * 0.08;
      for (const m of this.moons) {
        m.halo.setScale(m.hit ? 1.25 : pulse);
        m.halo.setStrokeStyle(m.hit ? 2.5 : 1.5, m.hit ? 7268279 : 7332853, m.hit ? 0.95 : 0.72);
      }
      this.pollGamepad(dt);
      if (this.probeActive) {
        const stepsPerSec = 68;
        this.probeIdx += stepsPerSec * dt;
        const idx = Math.floor(this.probeIdx);
        if (idx >= this.probePath.length - 1) {
          this.finishProbeFlight();
        } else {
          const frac = this.probeIdx - idx;
          const p0 = this.probePath[idx];
          const p1 = this.probePath[idx + 1];
          const cur = {
            x: p0.x + (p1.x - p0.x) * frac,
            y: p0.y + (p1.y - p0.y) * frac
          };
          const sp = this.mathToScreen(cur.x, cur.y);
          const angle = Math.atan2(-(p1.y - p0.y), p1.x - p0.x);
          this.probeSprite.setPosition(sp.x, sp.y).setRotation(angle);
          this.probeTrail.push(cur);
          if (this.probeTrail.length > 36) this.probeTrail.shift();
          this.checkProbeCollisions(cur);
        }
      }
      if (this.constellationTimer > 0) {
        this.constellationTimer -= dt;
        if (this.constellationTimer <= 0 && this.pendingComplete) {
          this.pendingComplete = false;
          const lvl = LEVELS[this.levelIndex];
          const isFinal = this.levelIndex === LEVELS.length - 1;
          this.screen = isFinal ? "victory" : "levelcomplete";
          this.emitState();
          this.callbacks?.onLevelComplete(
            lvl,
            this.pendingOrbitBonus,
            this.pendingEqBonus,
            this.score,
            isFinal
          );
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.floatingScores.length - 1; i >= 0; i--) {
        const fs = this.floatingScores[i];
        fs.text.y += fs.vy * dt;
        fs.life -= dt;
        fs.text.setAlpha(clamp(fs.life / 0.85, 0, 1));
        if (fs.life <= 0) {
          fs.text.destroy();
          this.floatingScores.splice(i, 1);
        }
      }
      this.syncDynamicSprites();
      this.renderConicAndGuides();
      this.renderFxAndConstellation();
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      if (this.gamepadCooldown <= 0) {
        if (pad.buttons[0]?.pressed) {
          this.launchProbe();
          this.gamepadCooldown = 0.35;
        } else if (pad.buttons[2]?.pressed) {
          this.rotateAstrolabe();
          this.gamepadCooldown = 0.3;
        } else if (pad.buttons[1]?.pressed) {
          this.resetLevelPins();
          this.gamepadCooldown = 0.3;
        }
      }
    }
    checkProbeCollisions(pos) {
      for (const m of this.moons) {
        if (m.hit) continue;
        if (Math.hypot(pos.x - m.x, pos.y - m.y) <= 0.78) {
          m.hit = true;
          this.audio?.play("moon", { volume: 0.85 });
          const sp = this.mathToScreen(m.x, m.y);
          this.spawnSparks(sp.x, sp.y, 7268279, 18);
          this.spawnFloatingText(sp.x, sp.y - 18, "INTERCEPT!", "#6ee7b7");
          this.emitState();
        }
      }
      for (const a of this.asteroids) {
        if (a.hit) continue;
        if (Math.hypot(pos.x - a.x, pos.y - a.y) <= a.radius + 0.36) {
          a.hit = true;
          this.asteroidsHitThisRun++;
          this.score += 150;
          this.highScore = Math.max(this.highScore, this.score);
          this.audio?.play("asteroid", { volume: 0.8 });
          const sp = this.mathToScreen(a.x, a.y);
          this.spawnSparks(sp.x, sp.y, 16044676, 14);
          this.spawnFloatingText(sp.x, sp.y - 16, "+150 ASTEROID", "#f4d284");
          this.emitState();
        }
      }
    }
    finishProbeFlight() {
      this.probeActive = false;
      this.probeSprite.setVisible(false);
      const allMoonsHit = this.moons.every((m) => m.hit);
      if (allMoonsHit) {
        const lvl = LEVELS[this.levelIndex];
        const orbitBonus = 500;
        const eqBonus = this.equationMatched ? 250 : 0;
        this.score += orbitBonus + eqBonus;
        this.highScore = Math.max(this.highScore, this.score);
        if (!this.clearedLevels.includes(lvl.id)) {
          this.clearedLevels.push(lvl.id);
        }
        this.pendingOrbitBonus = orbitBonus;
        this.pendingEqBonus = eqBonus;
        this.constellationTimer = this.constellationDuration;
        this.pendingComplete = true;
        this.audio?.play("constellation", { volume: 0.9 });
        for (const m of this.moons) {
          const sp = this.mathToScreen(m.x, m.y);
          this.spawnSparks(sp.x, sp.y, 16044676, 22);
        }
        this.emitState();
      } else {
        this.audio?.play("miss", { volume: 0.7 });
        const bonusMsg = this.asteroidsHitThisRun > 0 ? ` (+${this.asteroidsHitThisRun * 150} asteroid bonus!)` : "";
        this.callbacks?.onStatusMessage(
          `Probe missed target moon${bonusMsg} \u2014 adjust foci or handles and relaunch.`
        );
        this.emitState();
      }
    }
    spawnSparks(sx, sy, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 115;
        this.sparks.push({
          x: sx,
          y: sy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color,
          size: 2 + Math.random() * 2.5
        });
      }
    }
    spawnFloatingText(sx, sy, label, color) {
      const text = this.add.text(sx, sy, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color,
        stroke: "#090d18",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(18);
      this.floatingScores.push({ text, vy: -34, life: 0.95 });
    }
    renderConicAndGuides() {
      if (!this.curveGfx || !this.proofGfx || !this.params) return;
      const g = this.curveGfx;
      const pg = this.proofGfx;
      g.clear();
      pg.clear();
      const p = this.params;
      const branches = sampleConicBranches(p, 160);
      const coreColor = this.equationMatched ? 7268279 : 7332853;
      const glowColor = this.equationMatched ? 3462041 : 3718648;
      if (p.type === "hyperbola") {
        const slope = p.orientation === "horizontal" ? p.b / p.a : p.a / p.b;
        const span = 14;
        this.drawDashedLine(
          g,
          this.mathToScreen(p.h - span, p.k - slope * span),
          this.mathToScreen(p.h + span, p.k + slope * span),
          13936211,
          0.48,
          10,
          7
        );
        this.drawDashedLine(
          g,
          this.mathToScreen(p.h - span, p.k + slope * span),
          this.mathToScreen(p.h + span, p.k - slope * span),
          13936211,
          0.48,
          10,
          7
        );
      } else if (p.type === "parabola") {
        const dirVal = getDirectrixValue(p);
        if (p.orientation === "horizontal") {
          this.drawDashedLine(
            g,
            this.mathToScreen(dirVal, -GRID_HALF_H - 1),
            this.mathToScreen(dirVal, GRID_HALF_H + 1),
            16044676,
            0.78,
            12,
            7
          );
        } else {
          this.drawDashedLine(
            g,
            this.mathToScreen(-GRID_HALF_W - 1, dirVal),
            this.mathToScreen(GRID_HALF_W + 1, dirVal),
            16044676,
            0.78,
            12,
            7
          );
        }
      }
      for (const branch of branches) {
        if (branch.length < 2) continue;
        g.lineStyle(8, glowColor, 0.18);
        this.strokePolyline(g, branch);
        g.lineStyle(4, glowColor, 0.42);
        this.strokePolyline(g, branch);
        g.lineStyle(2.2, coreColor, 0.96);
        this.strokePolyline(g, branch);
      }
      const sampleBranch = branches[0];
      if (sampleBranch && sampleBranch.length > 4) {
        const sampleIdx = this.probeActive ? clamp(Math.floor(this.probeIdx), 0, this.probePath.length - 1) : Math.floor(this.elapsed * 0.16 % 1 * (sampleBranch.length - 1));
        const pt = this.probeActive ? this.probePath[sampleIdx] : sampleBranch[sampleIdx];
        if (pt) {
          const sp = this.mathToScreen(pt.x, pt.y);
          const foci = getFoci(p);
          pg.lineStyle(1.4, 16044676, 0.55);
          for (const f of foci) {
            const fp = this.mathToScreen(f.x, f.y);
            pg.lineBetween(fp.x, fp.y, sp.x, sp.y);
          }
          if (p.type === "parabola") {
            const dirVal = getDirectrixValue(p);
            const proj = p.orientation === "horizontal" ? this.mathToScreen(dirVal, pt.y) : this.mathToScreen(pt.x, dirVal);
            pg.lineStyle(1.4, 7332853, 0.6);
            pg.lineBetween(sp.x, sp.y, proj.x, proj.y);
            pg.fillStyle(7332853, 0.9);
            pg.fillCircle(proj.x, proj.y, 3.5);
          }
          if (!this.probeActive) {
            pg.fillStyle(16777215, 0.9);
            pg.fillCircle(sp.x, sp.y, 4);
          }
        }
      }
      if (this.screen === "playing") {
        const cp = this.mathToScreen(p.h, p.k);
        pg.fillStyle(988970, 0.85);
        pg.lineStyle(2, 13936211, 0.9);
        pg.fillCircle(cp.x, cp.y, 9);
        pg.strokeCircle(cp.x, cp.y, 9);
        pg.lineStyle(1.5, 16044676, 0.9);
        pg.lineBetween(cp.x - 5, cp.y, cp.x + 5, cp.y);
        pg.lineBetween(cp.x, cp.y - 5, cp.x, cp.y + 5);
        if (p.type === "ellipse" || p.type === "hyperbola") {
          const vp = this.mathToScreen(getVertexHandle(p).x, getVertexHandle(p).y);
          pg.fillStyle(988970, 0.9);
          pg.lineStyle(2.2, 7332853, 1);
          pg.fillCircle(vp.x, vp.y, 9.5);
          pg.strokeCircle(vp.x, vp.y, 9.5);
          pg.fillStyle(7332853, 1);
          pg.fillCircle(vp.x, vp.y, 3.5);
          if (p.type === "hyperbola") {
            const ap = this.mathToScreen(getAsymptoteHandle(p).x, getAsymptoteHandle(p).y);
            pg.fillStyle(988970, 0.9);
            pg.lineStyle(2, 16044676, 1);
            pg.fillCircle(ap.x, ap.y, 8.5);
            pg.strokeCircle(ap.x, ap.y, 8.5);
          }
        } else {
          const dp = this.mathToScreen(getDirectrixHandle(p).x, getDirectrixHandle(p).y);
          pg.fillStyle(988970, 0.92);
          pg.lineStyle(2.2, 16044676, 1);
          pg.fillRoundedRect(dp.x - 10, dp.y - 10, 20, 20, 4);
          pg.strokeRoundedRect(dp.x - 10, dp.y - 10, 20, 20, 4);
        }
      }
    }
    renderFxAndConstellation() {
      const g = this.fxGfx;
      g.clear();
      if (this.probeActive && this.probeTrail.length > 1) {
        for (let i = 1; i < this.probeTrail.length; i++) {
          const t = i / this.probeTrail.length;
          const a = this.mathToScreen(this.probeTrail[i - 1].x, this.probeTrail[i - 1].y);
          const b = this.mathToScreen(this.probeTrail[i].x, this.probeTrail[i].y);
          g.lineStyle(4 * t, 16044676, 0.72 * t);
          g.lineBetween(a.x, a.y, b.x, b.y);
        }
      }
      for (const s of this.sparks) {
        const alpha = clamp(s.life / s.maxLife, 0, 1);
        g.fillStyle(s.color, alpha);
        g.fillCircle(s.x, s.y, s.size * alpha);
      }
      if (this.constellationTimer > 0) {
        const progress = 1 - this.constellationTimer / this.constellationDuration;
        const alpha = Math.sin(clamp(progress, 0, 1) * Math.PI);
        const nodes = [
          ...getFoci(this.params),
          ...getVertices(this.params),
          ...this.moons.map((m) => ({ x: m.x, y: m.y }))
        ].map((pt) => this.mathToScreen(pt.x, pt.y));
        g.lineStyle(2.2, 16773299, alpha * 0.92);
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const b = nodes[(i + 1) % nodes.length];
          g.lineBetween(a.x, a.y, b.x, b.y);
        }
        g.lineStyle(1.4, 7268279, alpha * 0.72);
        const fociCount = getFoci(this.params).length;
        for (let f = 0; f < fociCount; f++) {
          for (let j = fociCount; j < nodes.length; j++) {
            g.lineBetween(nodes[f].x, nodes[f].y, nodes[j].x, nodes[j].y);
          }
        }
        for (const n of nodes) {
          g.fillStyle(16777215, alpha);
          g.fillCircle(n.x, n.y, 6 * alpha + 2);
          g.lineStyle(1.8, 16044676, alpha);
          const r = 14 * alpha;
          g.lineBetween(n.x - r, n.y, n.x + r, n.y);
          g.lineBetween(n.x, n.y - r, n.x, n.y + r);
        }
      }
    }
    strokePolyline(g, pts) {
      g.beginPath();
      const first = this.mathToScreen(pts[0].x, pts[0].y);
      g.moveTo(first.x, first.y);
      for (let i = 1; i < pts.length; i++) {
        const sp = this.mathToScreen(pts[i].x, pts[i].y);
        g.lineTo(sp.x, sp.y);
      }
      g.strokePath();
    }
    drawDashedLine(g, a, b, color, alpha, dashLen, gapLen) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) return;
      const ux = dx / len;
      const uy = dy / len;
      g.lineStyle(1.6, color, alpha);
      let d = 0;
      while (d < len) {
        const dEnd = Math.min(len, d + dashLen);
        g.lineBetween(a.x + ux * d, a.y + uy * d, a.x + ux * dEnd, a.y + uy * dEnd);
        d += dashLen + gapLen;
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevelIndex: 0,
    clearedLevels: [],
    score: 0,
    highScore: 0
  };
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new PlanetariumAudio();
    void audio.preload();
    const rawSave = await loadState("conic_planetarium_save", DEFAULT_SAVE);
    const hydrated = {
      schemaVersion: 1,
      currentLevelIndex: Number.isFinite(rawSave?.currentLevelIndex) ? Math.max(0, Math.min(LEVELS.length - 1, rawSave.currentLevelIndex)) : 0,
      clearedLevels: Array.isArray(rawSave?.clearedLevels) ? rawSave.clearedLevels.filter((id) => Number.isFinite(id)) : [],
      score: Number.isFinite(rawSave?.score) ? rawSave.score : 0,
      highScore: Number.isFinite(rawSave?.highScore) ? rawSave.highScore : 0
    };
    const scene = new PlanetariumScene();
    const ui = new PlanetariumUI({
      onStart: () => scene.startGame(),
      onLaunch: () => scene.launchProbe(),
      onReset: () => scene.resetLevelPins(),
      onRotate: () => scene.rotateAstrolabe(),
      onSelectLevel: (idx) => scene.loadLevel(idx, false),
      onNextLevel: () => scene.nextLevel(),
      onReplayLevel: () => scene.resetLevelPins(),
      onToggleMute: () => audio.toggleMute()
    });
    ui.setMuteLabel(audio.isMuted());
    let lastLevelIdx = -1;
    scene.configure(
      audio,
      {
        onReady: () => {
          ui.setSceneReady();
        },
        onStateChange: (snapshot) => {
          ui.setScreen(snapshot.screen);
          if (snapshot.levelIndex !== lastLevelIdx) {
            lastLevelIdx = snapshot.levelIndex;
            ui.updateLevelHeader(
              LEVELS[snapshot.levelIndex],
              snapshot.levelIndex,
              scene.getSaveSnapshot().clearedLevels
            );
          }
          ui.updateLiveConic(snapshot.params, snapshot.equationMatched, snapshot.probeActive);
          ui.updateScore(snapshot.score);
          if (window.game) {
            window.game.state = snapshot;
          }
        },
        onLevelComplete: (level, orbitBonus, eqBonus, totalScore, isFinal) => {
          const snap = scene.getSaveSnapshot();
          void saveState("conic_planetarium_save", snap);
          void saveState("high_score", snap.highScore);
          ui.updateLevelHeader(level, scene.getStateSnapshot().levelIndex, snap.clearedLevels);
          ui.showLevelComplete(level, orbitBonus, eqBonus, totalScore, isFinal);
        },
        onStatusMessage: (msg) => {
          ui.showTempStatus(msg);
        }
      },
      {
        levelIndex: hydrated.currentLevelIndex,
        score: hydrated.score,
        highScore: hydrated.highScore,
        clearedLevels: hydrated.clearedLevels
      }
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b101d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      game.canvas?.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    });
    registerAutoSave(
      () => {
        const snap = scene.getSaveSnapshot();
        return {
          conic_planetarium_save: snap,
          high_score: snap.highScore
        };
      },
      { intervalMs: 1e4 }
    );
    window.game = {
      state: scene.getStateSnapshot(),
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(step);
        }
        this.state = scene.getStateSnapshot();
      },
      pause() {
        game.scene.pause("PlanetariumScene");
      },
      resume() {
        game.scene.resume("PlanetariumScene");
      },
      startGame() {
        scene.startGame();
        this.state = scene.getStateSnapshot();
      },
      loadLevel(idx) {
        scene.loadLevel(idx, false);
        this.state = scene.getStateSnapshot();
      },
      snapToSolution() {
        scene.snapToSolution();
        this.state = scene.getStateSnapshot();
      },
      launchProbe() {
        scene.launchProbe();
        this.state = scene.getStateSnapshot();
      },
      rotateAstrolabe() {
        scene.rotateAstrolabe();
        this.state = scene.getStateSnapshot();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUdmTG8yTS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL21hdGgvY29uaWNzLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9zY2VuZXMvUGxhbmV0YXJpdW1TY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUGxhbmV0YXJpdW1BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgUGxhbmV0YXJpdW1VSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgUGxhbmV0YXJpdW1TY2VuZSB9IGZyb20gJy4vc2NlbmVzL1BsYW5ldGFyaXVtU2NlbmUnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY3VycmVudExldmVsSW5kZXg6IDAsXG4gIGNsZWFyZWRMZXZlbHM6IFtdLFxuICBzY29yZTogMCxcbiAgaGlnaFNjb3JlOiAwLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMvRE9NIHR5cG9ncmFwaHkgcmVuZGVycyBjcmlzcGx5XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIHByb2NlZWQgd2l0aCBmYWxsYmFjayBpZiBmb250cyBBUEkgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IFBsYW5ldGFyaXVtQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgcmF3U2F2ZSA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ2NvbmljX3BsYW5ldGFyaXVtX3NhdmUnLCBERUZBVUxUX1NBVkUpO1xuICBjb25zdCBoeWRyYXRlZDogU2F2ZURhdGEgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjdXJyZW50TGV2ZWxJbmRleDogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmU/LmN1cnJlbnRMZXZlbEluZGV4KVxuICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgcmF3U2F2ZS5jdXJyZW50TGV2ZWxJbmRleCEpKVxuICAgICAgOiAwLFxuICAgIGNsZWFyZWRMZXZlbHM6IEFycmF5LmlzQXJyYXkocmF3U2F2ZT8uY2xlYXJlZExldmVscylcbiAgICAgID8gcmF3U2F2ZS5jbGVhcmVkTGV2ZWxzLmZpbHRlcigoaWQpOiBpZCBpcyBudW1iZXIgPT4gTnVtYmVyLmlzRmluaXRlKGlkKSlcbiAgICAgIDogW10sXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5zY29yZSkgPyByYXdTYXZlLnNjb3JlISA6IDAsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZT8uaGlnaFNjb3JlKSA/IHJhd1NhdmUuaGlnaFNjb3JlISA6IDAsXG4gIH07XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgUGxhbmV0YXJpdW1TY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IFBsYW5ldGFyaXVtVUkoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHNjZW5lLnN0YXJ0R2FtZSgpLFxuICAgIG9uTGF1bmNoOiAoKSA9PiBzY2VuZS5sYXVuY2hQcm9iZSgpLFxuICAgIG9uUmVzZXQ6ICgpID0+IHNjZW5lLnJlc2V0TGV2ZWxQaW5zKCksXG4gICAgb25Sb3RhdGU6ICgpID0+IHNjZW5lLnJvdGF0ZUFzdHJvbGFiZSgpLFxuICAgIG9uU2VsZWN0TGV2ZWw6IChpZHgpID0+IHNjZW5lLmxvYWRMZXZlbChpZHgsIGZhbHNlKSxcbiAgICBvbk5leHRMZXZlbDogKCkgPT4gc2NlbmUubmV4dExldmVsKCksXG4gICAgb25SZXBsYXlMZXZlbDogKCkgPT4gc2NlbmUucmVzZXRMZXZlbFBpbnMoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgfSk7XG4gIHVpLnNldE11dGVMYWJlbChhdWRpby5pc011dGVkKCkpO1xuXG4gIGxldCBsYXN0TGV2ZWxJZHggPSAtMTtcblxuICBzY2VuZS5jb25maWd1cmUoXG4gICAgYXVkaW8sXG4gICAge1xuICAgICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgICB1aS5zZXRTY2VuZVJlYWR5KCk7XG4gICAgICB9LFxuICAgICAgb25TdGF0ZUNoYW5nZTogKHNuYXBzaG90KSA9PiB7XG4gICAgICAgIHVpLnNldFNjcmVlbihzbmFwc2hvdC5zY3JlZW4pO1xuICAgICAgICBpZiAoc25hcHNob3QubGV2ZWxJbmRleCAhPT0gbGFzdExldmVsSWR4KSB7XG4gICAgICAgICAgbGFzdExldmVsSWR4ID0gc25hcHNob3QubGV2ZWxJbmRleDtcbiAgICAgICAgICB1aS51cGRhdGVMZXZlbEhlYWRlcihcbiAgICAgICAgICAgIExFVkVMU1tzbmFwc2hvdC5sZXZlbEluZGV4XSxcbiAgICAgICAgICAgIHNuYXBzaG90LmxldmVsSW5kZXgsXG4gICAgICAgICAgICBzY2VuZS5nZXRTYXZlU25hcHNob3QoKS5jbGVhcmVkTGV2ZWxzXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICB1aS51cGRhdGVMaXZlQ29uaWMoc25hcHNob3QucGFyYW1zLCBzbmFwc2hvdC5lcXVhdGlvbk1hdGNoZWQsIHNuYXBzaG90LnByb2JlQWN0aXZlKTtcbiAgICAgICAgdWkudXBkYXRlU2NvcmUoc25hcHNob3Quc2NvcmUpO1xuXG4gICAgICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gc25hcHNob3Q7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBvbkxldmVsQ29tcGxldGU6IChsZXZlbCwgb3JiaXRCb251cywgZXFCb251cywgdG90YWxTY29yZSwgaXNGaW5hbCkgPT4ge1xuICAgICAgICBjb25zdCBzbmFwID0gc2NlbmUuZ2V0U2F2ZVNuYXBzaG90KCk7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKCdjb25pY19wbGFuZXRhcml1bV9zYXZlJywgc25hcCk7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKCdoaWdoX3Njb3JlJywgc25hcC5oaWdoU2NvcmUpO1xuICAgICAgICB1aS51cGRhdGVMZXZlbEhlYWRlcihsZXZlbCwgc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpLmxldmVsSW5kZXgsIHNuYXAuY2xlYXJlZExldmVscyk7XG4gICAgICAgIHVpLnNob3dMZXZlbENvbXBsZXRlKGxldmVsLCBvcmJpdEJvbnVzLCBlcUJvbnVzLCB0b3RhbFNjb3JlLCBpc0ZpbmFsKTtcbiAgICAgIH0sXG4gICAgICBvblN0YXR1c01lc3NhZ2U6IChtc2cpID0+IHtcbiAgICAgICAgdWkuc2hvd1RlbXBTdGF0dXMobXNnKTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICB7XG4gICAgICBsZXZlbEluZGV4OiBoeWRyYXRlZC5jdXJyZW50TGV2ZWxJbmRleCxcbiAgICAgIHNjb3JlOiBoeWRyYXRlZC5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogaHlkcmF0ZWQuaGlnaFNjb3JlLFxuICAgICAgY2xlYXJlZExldmVsczogaHlkcmF0ZWQuY2xlYXJlZExldmVscyxcbiAgICB9XG4gICk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxMDFkJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH0pO1xuXG4gIC8vIFBlcmlvZGljICsgdGFiLWNsb3NlIGF1dG8tc2F2ZVxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSBzY2VuZS5nZXRTYXZlU25hcHNob3QoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGNvbmljX3BsYW5ldGFyaXVtX3NhdmU6IHNuYXAsXG4gICAgICAgIGhpZ2hfc2NvcmU6IHNuYXAuaGlnaFNjb3JlLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICApO1xuXG4gIC8vIFR5cGVkIHdpbmRvdy5nYW1lIGRlYnVnL3BsYXl0ZXN0IGhhbmRsZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpLFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIHN0ZXApKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhdGUgPSBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1BsYW5ldGFyaXVtU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdQbGFuZXRhcml1bVNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIHRoaXMuc3RhdGUgPSBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBsb2FkTGV2ZWwoaWR4OiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLmxvYWRMZXZlbChpZHgsIGZhbHNlKTtcbiAgICAgIHRoaXMuc3RhdGUgPSBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzbmFwVG9Tb2x1dGlvbigpIHtcbiAgICAgIHNjZW5lLnNuYXBUb1NvbHV0aW9uKCk7XG4gICAgICB0aGlzLnN0YXRlID0gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgbGF1bmNoUHJvYmUoKSB7XG4gICAgICBzY2VuZS5sYXVuY2hQcm9iZSgpO1xuICAgICAgdGhpcy5zdGF0ZSA9IHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHJvdGF0ZUFzdHJvbGFiZSgpIHtcbiAgICAgIHNjZW5lLnJvdGF0ZUFzdHJvbGFiZSgpO1xuICAgICAgdGhpcy5zdGF0ZSA9IHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgU0ZYX0ZJTEVTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vcGxhbmV0YXJpdW1fYmdtLm1wMycsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2FzdHJvbGFiZV9jbGljay53YXYnLFxuICBwaWNrdXA6ICdhc3NldHMvYXVkaW8vcGluX3BpY2t1cC53YXYnLFxuICBwbGFjZTogJ2Fzc2V0cy9hdWRpby9waW5fcGxhY2Uud2F2JyxcbiAgbG9jazogJ2Fzc2V0cy9hdWRpby9jdXJ2ZV9sb2NrLndhdicsXG4gIGxhdW5jaDogJ2Fzc2V0cy9hdWRpby9wcm9iZV9sYXVuY2gud2F2JyxcbiAgbW9vbjogJ2Fzc2V0cy9hdWRpby9tb29uX2ludGVyY2VwdC53YXYnLFxuICBhc3Rlcm9pZDogJ2Fzc2V0cy9hdWRpby9hc3Rlcm9pZF9oaXQud2F2JyxcbiAgY29uc3RlbGxhdGlvbjogJ2Fzc2V0cy9hdWRpby9jb25zdGVsbGF0aW9uX2ZsYXNoLndhdicsXG4gIG1pc3M6ICdhc3NldHMvYXVkaW8vcHJvYmVfbWlzcy53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIFBsYW5ldGFyaXVtQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY29uaWNfcGxhbmV0YXJpdW1fbXV0ZScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZChTRlhfRklMRVMpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IGtleW9mIHR5cGVvZiBTRlhfRklMRVMsIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoa2V5ID09PSAnYmdtJykgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ29uaWNQYXJhbXMsIFZlYzIgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX0hBTEZfVyA9IDEwO1xuZXhwb3J0IGNvbnN0IEdSSURfSEFMRl9IID0gNjtcblxuZXhwb3J0IGZ1bmN0aW9uIHNuYXBIYWxmKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHYgKiAyKSAvIDI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcm91bmRDbGVhbih2OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCByID0gTWF0aC5yb3VuZCh2ICogMTAwKSAvIDEwMDtcbiAgcmV0dXJuIE9iamVjdC5pcyhyLCAtMCkgPyAwIDogcjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZtdE51bSh2OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCByID0gcm91bmRDbGVhbih2KTtcbiAgaWYgKE1hdGguYWJzKHIgLSBNYXRoLnJvdW5kKHIpKSA8IDAuMDEpIHJldHVybiBTdHJpbmcoTWF0aC5yb3VuZChyKSk7XG4gIHJldHVybiByLnRvRml4ZWQoMSk7XG59XG5cbi8qKiBDb21wdXRlcyBmb2NhbCBkaXN0YW5jZSBjIGZvciBlbGxpcHNlL2h5cGVyYm9sYSwgb3IgfHB8IGZvciBwYXJhYm9sYSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEZvY2FsRGlzdGFuY2UocGFyYW1zOiBDb25pY1BhcmFtcyk6IG51bWJlciB7XG4gIGlmIChwYXJhbXMudHlwZSA9PT0gJ2VsbGlwc2UnKSB7XG4gICAgY29uc3QgYTIgPSBwYXJhbXMuYSAqIHBhcmFtcy5hO1xuICAgIGNvbnN0IGIyID0gcGFyYW1zLmIgKiBwYXJhbXMuYjtcbiAgICByZXR1cm4gTWF0aC5zcXJ0KE1hdGgubWF4KDAsIGEyIC0gYjIpKTtcbiAgfVxuICBpZiAocGFyYW1zLnR5cGUgPT09ICdoeXBlcmJvbGEnKSB7XG4gICAgcmV0dXJuIE1hdGguc3FydChwYXJhbXMuYSAqIHBhcmFtcy5hICsgcGFyYW1zLmIgKiBwYXJhbXMuYik7XG4gIH1cbiAgcmV0dXJuIE1hdGguYWJzKHBhcmFtcy5wKTtcbn1cblxuLyoqIFJldHVybnMgdGhlIDIgZm9jaSBmb3IgZWxsaXBzZS9oeXBlcmJvbGEsIG9yIFtmb2N1c10gZm9yIHBhcmFib2xhICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0Rm9jaShwYXJhbXM6IENvbmljUGFyYW1zKTogVmVjMltdIHtcbiAgY29uc3QgeyBoLCBrLCBvcmllbnRhdGlvbiwgdHlwZSB9ID0gcGFyYW1zO1xuICBpZiAodHlwZSA9PT0gJ3BhcmFib2xhJykge1xuICAgIHJldHVybiBvcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnXG4gICAgICA/IFt7IHg6IGggKyBwYXJhbXMucCwgeTogayB9XVxuICAgICAgOiBbeyB4OiBoLCB5OiBrICsgcGFyYW1zLnAgfV07XG4gIH1cbiAgY29uc3QgYyA9IGdldEZvY2FsRGlzdGFuY2UocGFyYW1zKTtcbiAgaWYgKG9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcpIHtcbiAgICByZXR1cm4gW1xuICAgICAgeyB4OiBoIC0gYywgeTogayB9LFxuICAgICAgeyB4OiBoICsgYywgeTogayB9LFxuICAgIF07XG4gIH1cbiAgcmV0dXJuIFtcbiAgICB7IHg6IGgsIHk6IGsgLSBjIH0sXG4gICAgeyB4OiBoLCB5OiBrICsgYyB9LFxuICBdO1xufVxuXG4vKiogUmV0dXJucyB0aGUgcHJpbWFyeSB2ZXJ0aWNlcyAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFZlcnRpY2VzKHBhcmFtczogQ29uaWNQYXJhbXMpOiBWZWMyW10ge1xuICBjb25zdCB7IGgsIGssIGEsIG9yaWVudGF0aW9uLCB0eXBlIH0gPSBwYXJhbXM7XG4gIGlmICh0eXBlID09PSAncGFyYWJvbGEnKSB7XG4gICAgcmV0dXJuIFt7IHg6IGgsIHk6IGsgfV07XG4gIH1cbiAgaWYgKG9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcpIHtcbiAgICByZXR1cm4gW1xuICAgICAgeyB4OiBoIC0gYSwgeTogayB9LFxuICAgICAgeyB4OiBoICsgYSwgeTogayB9LFxuICAgIF07XG4gIH1cbiAgcmV0dXJuIFtcbiAgICB7IHg6IGgsIHk6IGsgLSBhIH0sXG4gICAgeyB4OiBoLCB5OiBrICsgYSB9LFxuICBdO1xufVxuXG4vKiogUmV0dXJucyB0aGUgZHJhZ2dhYmxlIHZlcnRleCBjb250cm9sIGhhbmRsZSBwb3NpdGlvbiAocG9zaXRpdmUgc2lkZSkgKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRWZXJ0ZXhIYW5kbGUocGFyYW1zOiBDb25pY1BhcmFtcyk6IFZlYzIge1xuICBjb25zdCB7IGgsIGssIGEsIG9yaWVudGF0aW9uIH0gPSBwYXJhbXM7XG4gIGlmIChvcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnKSB7XG4gICAgcmV0dXJuIHsgeDogaCArIGEsIHk6IGsgfTtcbiAgfVxuICByZXR1cm4geyB4OiBoLCB5OiBrICsgYSB9O1xufVxuXG4vKiogUmV0dXJucyB0aGUgZHJhZ2dhYmxlIGFzeW1wdG90ZSBoYW5kbGUgZm9yIGh5cGVyYm9sYSAoYXQgdmVydGV4ICsgYiBwZXJwZW5kaWN1bGFyKSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEFzeW1wdG90ZUhhbmRsZShwYXJhbXM6IENvbmljUGFyYW1zKTogVmVjMiB7XG4gIGNvbnN0IHsgaCwgaywgYSwgYiwgb3JpZW50YXRpb24gfSA9IHBhcmFtcztcbiAgaWYgKG9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcpIHtcbiAgICByZXR1cm4geyB4OiBoICsgYSwgeTogayArIGIgfTtcbiAgfVxuICByZXR1cm4geyB4OiBoICsgYiwgeTogayArIGEgfTtcbn1cblxuLyoqIFJldHVybnMgZGlyZWN0cml4IGNvb3JkaW5hdGUgdmFsdWUgKHggPSB2YWwgaWYgaG9yaXpvbnRhbCwgeSA9IHZhbCBpZiB2ZXJ0aWNhbCkgKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXREaXJlY3RyaXhWYWx1ZShwYXJhbXM6IENvbmljUGFyYW1zKTogbnVtYmVyIHtcbiAgcmV0dXJuIHBhcmFtcy5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnXG4gICAgPyBwYXJhbXMuaCAtIHBhcmFtcy5wXG4gICAgOiBwYXJhbXMuayAtIHBhcmFtcy5wO1xufVxuXG4vKiogUmV0dXJucyB0aGUgZHJhZ2dhYmxlIGRpcmVjdHJpeCBoYW5kbGUgb24gdGhlIGF4aXMgb2Ygc3ltbWV0cnkgKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXREaXJlY3RyaXhIYW5kbGUocGFyYW1zOiBDb25pY1BhcmFtcyk6IFZlYzIge1xuICBpZiAocGFyYW1zLm9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcpIHtcbiAgICByZXR1cm4geyB4OiBwYXJhbXMuaCAtIHBhcmFtcy5wLCB5OiBwYXJhbXMuayB9O1xuICB9XG4gIHJldHVybiB7IHg6IHBhcmFtcy5oLCB5OiBwYXJhbXMuayAtIHBhcmFtcy5wIH07XG59XG5cbi8qKlxuICogU2FtcGxlcyBwb2x5bGluZSBicmFuY2hlcyBvZiB0aGUgY29uaWMgY3VydmUgaW5zaWRlIHRoZSBkb21lIHZpZXcgYm91bmRzLlxuICogUmV0dXJucyBhbiBhcnJheSBvZiBwb2x5bGluZXMgKDEgZm9yIGVsbGlwc2UvcGFyYWJvbGEsIDIgZm9yIGh5cGVyYm9sYSkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVDb25pY0JyYW5jaGVzKHBhcmFtczogQ29uaWNQYXJhbXMsIHNhbXBsZXMgPSAxNDApOiBWZWMyW11bXSB7XG4gIGNvbnN0IHsgdHlwZSwgb3JpZW50YXRpb24sIGgsIGssIGEsIGIsIHAgfSA9IHBhcmFtcztcblxuICBpZiAodHlwZSA9PT0gJ2VsbGlwc2UnKSB7XG4gICAgY29uc3QgcHRzOiBWZWMyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAoaSAvIHNhbXBsZXMpICogTWF0aC5QSSAqIDI7XG4gICAgICBpZiAob3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJykge1xuICAgICAgICBwdHMucHVzaCh7IHg6IGggKyBhICogTWF0aC5jb3ModCksIHk6IGsgKyBiICogTWF0aC5zaW4odCkgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwdHMucHVzaCh7IHg6IGggKyBiICogTWF0aC5jb3ModCksIHk6IGsgKyBhICogTWF0aC5zaW4odCkgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBbcHRzXTtcbiAgfVxuXG4gIGlmICh0eXBlID09PSAnaHlwZXJib2xhJykge1xuICAgIGNvbnN0IHRNYXggPSAyLjE1O1xuICAgIGNvbnN0IHBvc0JyYW5jaDogVmVjMltdID0gW107XG4gICAgY29uc3QgbmVnQnJhbmNoOiBWZWMyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAtdE1heCArIChpIC8gc2FtcGxlcykgKiAoMiAqIHRNYXgpO1xuICAgICAgY29uc3QgY2ggPSBNYXRoLmNvc2godCk7XG4gICAgICBjb25zdCBzaCA9IE1hdGguc2luaCh0KTtcbiAgICAgIGlmIChvcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnKSB7XG4gICAgICAgIHBvc0JyYW5jaC5wdXNoKHsgeDogaCArIGEgKiBjaCwgeTogayArIGIgKiBzaCB9KTtcbiAgICAgICAgbmVnQnJhbmNoLnB1c2goeyB4OiBoIC0gYSAqIGNoLCB5OiBrICsgYiAqIHNoIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcG9zQnJhbmNoLnB1c2goeyB4OiBoICsgYiAqIHNoLCB5OiBrICsgYSAqIGNoIH0pO1xuICAgICAgICBuZWdCcmFuY2gucHVzaCh7IHg6IGggKyBiICogc2gsIHk6IGsgLSBhICogY2ggfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBbcG9zQnJhbmNoLCBuZWdCcmFuY2hdO1xuICB9XG5cbiAgLy8gUGFyYWJvbGFcbiAgY29uc3QgcHRzOiBWZWMyW10gPSBbXTtcbiAgY29uc3Qgc2FmZVAgPSBNYXRoLmFicyhwKSA8IDAuMjUgPyAocCA+PSAwID8gMC4yNSA6IC0wLjI1KSA6IHA7XG4gIGNvbnN0IG1heFNwYW4gPSAxMC41O1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICBjb25zdCB1ID0gLW1heFNwYW4gKyAoaSAvIHNhbXBsZXMpICogKDIgKiBtYXhTcGFuKTtcbiAgICBjb25zdCB2ID0gKHUgKiB1KSAvICg0ICogc2FmZVApO1xuICAgIGlmIChvcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnKSB7XG4gICAgICBjb25zdCB4ID0gaCArIHY7XG4gICAgICBjb25zdCB5ID0gayArIHU7XG4gICAgICBpZiAoeCA+PSAtR1JJRF9IQUxGX1cgLSAzICYmIHggPD0gR1JJRF9IQUxGX1cgKyAzICYmIHkgPj0gLUdSSURfSEFMRl9IIC0gMyAmJiB5IDw9IEdSSURfSEFMRl9IICsgMykge1xuICAgICAgICBwdHMucHVzaCh7IHgsIHkgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHggPSBoICsgdTtcbiAgICAgIGNvbnN0IHkgPSBrICsgdjtcbiAgICAgIGlmICh4ID49IC1HUklEX0hBTEZfVyAtIDMgJiYgeCA8PSBHUklEX0hBTEZfVyArIDMgJiYgeSA+PSAtR1JJRF9IQUxGX0ggLSAzICYmIHkgPD0gR1JJRF9IQUxGX0ggKyAzKSB7XG4gICAgICAgIHB0cy5wdXNoKHsgeCwgeSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIFtwdHNdO1xufVxuXG4vKipcbiAqIEJ1aWxkcyBhbiBhcmMtbGVuZ3RoLXJlc2FtcGxlZCBwYXRoIGZvciB0aGUgcHJvYmUgdG8gZmx5IHNtb290aGx5IGFsb25nIHRoZSBhY3RpdmUgY29uaWMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFByb2JlVHJhamVjdG9yeShcbiAgcGFyYW1zOiBDb25pY1BhcmFtcyxcbiAgaHlwZXJib2xhQnJhbmNoOiAxIHwgLTEgPSAxXG4pOiBWZWMyW10ge1xuICBjb25zdCBicmFuY2hlcyA9IHNhbXBsZUNvbmljQnJhbmNoZXMocGFyYW1zLCAyMjApO1xuICBsZXQgcmF3OiBWZWMyW107XG5cbiAgaWYgKHBhcmFtcy50eXBlID09PSAnaHlwZXJib2xhJykge1xuICAgIGNvbnN0IGNob3NlbiA9IGh5cGVyYm9sYUJyYW5jaCA9PT0gMSA/IGJyYW5jaGVzWzBdIDogYnJhbmNoZXNbMV07XG4gICAgLy8gQ2xpcCB0byBhIGdlbmVyb3VzIGRvbWUgbWFyZ2luIHNvIHRoZSBwcm9iZSBlbnRlcnMgZnJvbSBvbmUgZWRnZSwgc2xpbmdzaG90cyBwYXN0IHZlcnRleCwgZXhpdHMgb3RoZXIgZWRnZVxuICAgIHJhdyA9IGNob3Nlbi5maWx0ZXIoXG4gICAgICAocHQpID0+XG4gICAgICAgIHB0LnggPj0gLUdSSURfSEFMRl9XIC0gMS41ICYmXG4gICAgICAgIHB0LnggPD0gR1JJRF9IQUxGX1cgKyAxLjUgJiZcbiAgICAgICAgcHQueSA+PSAtR1JJRF9IQUxGX0ggLSAxLjUgJiZcbiAgICAgICAgcHQueSA8PSBHUklEX0hBTEZfSCArIDEuNVxuICAgICk7XG4gICAgaWYgKHJhdy5sZW5ndGggPCA0KSByYXcgPSBjaG9zZW47XG4gIH0gZWxzZSB7XG4gICAgcmF3ID0gYnJhbmNoZXNbMF07XG4gIH1cblxuICBpZiAocmF3Lmxlbmd0aCA8IDIpIHJldHVybiByYXc7XG5cbiAgLy8gUmVzYW1wbGUgYnkgdW5pZm9ybSBhcmMgbGVuZ3RoICh+MC4xOCBncmlkIHVuaXRzIHBlciBzdGVwKVxuICBjb25zdCBvdXQ6IFZlYzJbXSA9IFtyYXdbMF1dO1xuICBjb25zdCBzdGVwID0gMC4xNjtcbiAgbGV0IGFjY3VtID0gMDtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCByYXcubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwMCA9IHJhd1tpIC0gMV07XG4gICAgY29uc3QgcDEgPSByYXdbaV07XG4gICAgY29uc3QgZHggPSBwMS54IC0gcDAueDtcbiAgICBjb25zdCBkeSA9IHAxLnkgLSBwMC55O1xuICAgIGNvbnN0IHNlZ0xlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoc2VnTGVuIDwgMWUtNikgY29udGludWU7XG4gICAgbGV0IGQgPSBzdGVwIC0gYWNjdW07XG4gICAgd2hpbGUgKGQgPD0gc2VnTGVuKSB7XG4gICAgICBjb25zdCByYXRpbyA9IGQgLyBzZWdMZW47XG4gICAgICBvdXQucHVzaCh7IHg6IHAwLnggKyBkeCAqIHJhdGlvLCB5OiBwMC55ICsgZHkgKiByYXRpbyB9KTtcbiAgICAgIGQgKz0gc3RlcDtcbiAgICB9XG4gICAgYWNjdW0gPSBzZWdMZW4gLSAoZCAtIHN0ZXApO1xuICB9XG4gIG91dC5wdXNoKHJhd1tyYXcubGVuZ3RoIC0gMV0pO1xuICByZXR1cm4gb3V0O1xufVxuXG4vKiogQ2hlY2tzIHdoZXRoZXIgdGhlIHBsYXllcidzIHBsb3R0ZWQgY29uaWMgbWF0Y2hlcyB0aGUgbGV2ZWwgdGFyZ2V0IGVxdWF0aW9uIHdpdGhpbiB0b2xlcmFuY2UgKi9cbmV4cG9ydCBmdW5jdGlvbiBpc0VxdWF0aW9uTWF0Y2hlZChjdXJyZW50OiBDb25pY1BhcmFtcywgdGFyZ2V0OiBDb25pY1BhcmFtcyk6IGJvb2xlYW4ge1xuICBpZiAoY3VycmVudC50eXBlICE9PSB0YXJnZXQudHlwZSkgcmV0dXJuIGZhbHNlO1xuICBpZiAoY3VycmVudC5vcmllbnRhdGlvbiAhPT0gdGFyZ2V0Lm9yaWVudGF0aW9uKSB7XG4gICAgLy8gU3BlY2lhbCBjYXNlOiBjaXJjbGUtbGlrZSBlbGxpcHNlIHdoZXJlIGEgPT0gYiBpcyBvcmllbnRhdGlvbi1pbnZhcmlhbnRcbiAgICBpZiAoY3VycmVudC50eXBlID09PSAnZWxsaXBzZScgJiYgTWF0aC5hYnModGFyZ2V0LmEgLSB0YXJnZXQuYikgPCAwLjA1KSB7XG4gICAgICAvLyBhbGxvdyBlaXRoZXIgb3JpZW50YXRpb25cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuICBjb25zdCB0b2wgPSAwLjI4O1xuICBpZiAoTWF0aC5hYnMoY3VycmVudC5oIC0gdGFyZ2V0LmgpID4gdG9sKSByZXR1cm4gZmFsc2U7XG4gIGlmIChNYXRoLmFicyhjdXJyZW50LmsgLSB0YXJnZXQuaykgPiB0b2wpIHJldHVybiBmYWxzZTtcblxuICBpZiAoY3VycmVudC50eXBlID09PSAncGFyYWJvbGEnKSB7XG4gICAgcmV0dXJuIE1hdGguYWJzKGN1cnJlbnQucCAtIHRhcmdldC5wKSA8PSB0b2w7XG4gIH1cbiAgcmV0dXJuIE1hdGguYWJzKGN1cnJlbnQuYSAtIHRhcmdldC5hKSA8PSB0b2wgJiYgTWF0aC5hYnMoY3VycmVudC5iIC0gdGFyZ2V0LmIpIDw9IHRvbDtcbn1cblxuLyoqIEZvcm1hdHMgc2hpZnRlZCBzcXVhcmVkIHRlcm0gbGlrZSB4XHUwMEIyLCAoeCBcdTIyMTIgMilcdTAwQjIsICh5ICsgMSlcdTAwQjIgKi9cbmZ1bmN0aW9uIGZtdFNoaWZ0ZWRTcXVhcmUodmFyTmFtZTogJ3gnIHwgJ3knLCBzaGlmdDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgcyA9IHJvdW5kQ2xlYW4oc2hpZnQpO1xuICBpZiAoTWF0aC5hYnMocykgPCAwLjA1KSByZXR1cm4gYCR7dmFyTmFtZX1cdTAwQjJgO1xuICBjb25zdCBzaWduID0gcyA+IDAgPyAnXHUyMjEyJyA6ICcrJztcbiAgcmV0dXJuIGAoJHt2YXJOYW1lfSAke3NpZ259ICR7Zm10TnVtKE1hdGguYWJzKHMpKX0pXHUwMEIyYDtcbn1cblxuZnVuY3Rpb24gZm10U2hpZnRlZExpbmVhcih2YXJOYW1lOiAneCcgfCAneScsIHNoaWZ0OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBzID0gcm91bmRDbGVhbihzaGlmdCk7XG4gIGlmIChNYXRoLmFicyhzKSA8IDAuMDUpIHJldHVybiB2YXJOYW1lO1xuICBjb25zdCBzaWduID0gcyA+IDAgPyAnXHUyMjEyJyA6ICcrJztcbiAgcmV0dXJuIGAoJHt2YXJOYW1lfSAke3NpZ259ICR7Zm10TnVtKE1hdGguYWJzKHMpKX0pYDtcbn1cblxuLyoqIFJldHVybnMgY3Jpc3AgSFRNTCBmb3IgdGhlIHN0YW5kYXJkIGNvbmljIGVxdWF0aW9uIHdpdGggc3RhY2tlZCBmcmFjdGlvbnMgKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRFcXVhdGlvbkhUTUwocGFyYW1zOiBDb25pY1BhcmFtcyk6IHN0cmluZyB7XG4gIGNvbnN0IHsgdHlwZSwgb3JpZW50YXRpb24sIGgsIGssIGEsIGIsIHAgfSA9IHBhcmFtcztcbiAgY29uc3QgeFNxID0gZm10U2hpZnRlZFNxdWFyZSgneCcsIGgpO1xuICBjb25zdCB5U3EgPSBmbXRTaGlmdGVkU3F1YXJlKCd5Jywgayk7XG5cbiAgaWYgKHR5cGUgPT09ICdlbGxpcHNlJykge1xuICAgIGNvbnN0IHhEZW4gPSBmbXROdW0ob3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJyA/IGEgKiBhIDogYiAqIGIpO1xuICAgIGNvbnN0IHlEZW4gPSBmbXROdW0ob3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJyA/IGIgKiBiIDogYSAqIGEpO1xuICAgIHJldHVybiAoXG4gICAgICBgPHNwYW4gY2xhc3M9XCJmcmFjXCI+PHNwYW4gY2xhc3M9XCJudW1cIj4ke3hTcX08L3NwYW4+PHNwYW4gY2xhc3M9XCJkZW5cIj4ke3hEZW59PC9zcGFuPjwvc3Bhbj5gICtcbiAgICAgIGA8c3Bhbj4rPC9zcGFuPmAgK1xuICAgICAgYDxzcGFuIGNsYXNzPVwiZnJhY1wiPjxzcGFuIGNsYXNzPVwibnVtXCI+JHt5U3F9PC9zcGFuPjxzcGFuIGNsYXNzPVwiZGVuXCI+JHt5RGVufTwvc3Bhbj48L3NwYW4+YCArXG4gICAgICBgPHNwYW4+PSAxPC9zcGFuPmBcbiAgICApO1xuICB9XG5cbiAgaWYgKHR5cGUgPT09ICdoeXBlcmJvbGEnKSB7XG4gICAgY29uc3QgYTIgPSBmbXROdW0oYSAqIGEpO1xuICAgIGNvbnN0IGIyID0gZm10TnVtKGIgKiBiKTtcbiAgICBpZiAob3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJykge1xuICAgICAgcmV0dXJuIChcbiAgICAgICAgYDxzcGFuIGNsYXNzPVwiZnJhY1wiPjxzcGFuIGNsYXNzPVwibnVtXCI+JHt4U3F9PC9zcGFuPjxzcGFuIGNsYXNzPVwiZGVuXCI+JHthMn08L3NwYW4+PC9zcGFuPmAgK1xuICAgICAgICBgPHNwYW4+XHUyMjEyPC9zcGFuPmAgK1xuICAgICAgICBgPHNwYW4gY2xhc3M9XCJmcmFjXCI+PHNwYW4gY2xhc3M9XCJudW1cIj4ke3lTcX08L3NwYW4+PHNwYW4gY2xhc3M9XCJkZW5cIj4ke2IyfTwvc3Bhbj48L3NwYW4+YCArXG4gICAgICAgIGA8c3Bhbj49IDE8L3NwYW4+YFxuICAgICAgKTtcbiAgICB9XG4gICAgcmV0dXJuIChcbiAgICAgIGA8c3BhbiBjbGFzcz1cImZyYWNcIj48c3BhbiBjbGFzcz1cIm51bVwiPiR7eVNxfTwvc3Bhbj48c3BhbiBjbGFzcz1cImRlblwiPiR7YTJ9PC9zcGFuPjwvc3Bhbj5gICtcbiAgICAgIGA8c3Bhbj5cdTIyMTI8L3NwYW4+YCArXG4gICAgICBgPHNwYW4gY2xhc3M9XCJmcmFjXCI+PHNwYW4gY2xhc3M9XCJudW1cIj4ke3hTcX08L3NwYW4+PHNwYW4gY2xhc3M9XCJkZW5cIj4ke2IyfTwvc3Bhbj48L3NwYW4+YCArXG4gICAgICBgPHNwYW4+PSAxPC9zcGFuPmBcbiAgICApO1xuICB9XG5cbiAgLy8gUGFyYWJvbGFcbiAgY29uc3QgZm91clAgPSByb3VuZENsZWFuKDQgKiBwKTtcbiAgY29uc3QgY29lZiA9IGZvdXJQIDwgMCA/IGBcdTIyMTIke2ZtdE51bShNYXRoLmFicyhmb3VyUCkpfWAgOiBmbXROdW0oZm91clApO1xuICBpZiAob3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJykge1xuICAgIHJldHVybiBgPHNwYW4+JHt5U3F9ID0gJHtjb2VmfSR7Zm10U2hpZnRlZExpbmVhcigneCcsIGgpfTwvc3Bhbj5gO1xuICB9XG4gIHJldHVybiBgPHNwYW4+JHt4U3F9ID0gJHtjb2VmfSR7Zm10U2hpZnRlZExpbmVhcigneScsIGspfTwvc3Bhbj5gO1xufVxuXG4vKiogUmV0dXJucyB0aGUgbGl2ZSBnZW9tZXRyaWMgaW52YXJpYW50IHRleHQgc2hvd24gaW4gdGhlIGJvdHRvbSB0ZWxlbWV0cnkgYmFyICovXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0SW52YXJpYW50VGV4dChwYXJhbXM6IENvbmljUGFyYW1zKTogc3RyaW5nIHtcbiAgaWYgKHBhcmFtcy50eXBlID09PSAnZWxsaXBzZScpIHtcbiAgICBjb25zdCBjID0gZ2V0Rm9jYWxEaXN0YW5jZShwYXJhbXMpO1xuICAgIHJldHVybiBgZFx1MjA4MSArIGRcdTIwODIgPSAyYSA9ICR7Zm10TnVtKDIgKiBwYXJhbXMuYSl9IFx1MDBCNyBjID0gJHtmbXROdW0oYyl9YDtcbiAgfVxuICBpZiAocGFyYW1zLnR5cGUgPT09ICdoeXBlcmJvbGEnKSB7XG4gICAgY29uc3QgYyA9IGdldEZvY2FsRGlzdGFuY2UocGFyYW1zKTtcbiAgICByZXR1cm4gYHxkXHUyMDgxIFx1MjIxMiBkXHUyMDgyfCA9IDJhID0gJHtmbXROdW0oMiAqIHBhcmFtcy5hKX0gXHUwMEI3IGMgPSAke2ZtdE51bShjKX1gO1xuICB9XG4gIGNvbnN0IGRpclZhciA9IHBhcmFtcy5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnID8gJ3gnIDogJ3knO1xuICBjb25zdCBkaXJWYWwgPSBnZXREaXJlY3RyaXhWYWx1ZShwYXJhbXMpO1xuICByZXR1cm4gYGQoRikgPSBkKEQpIFx1MDBCNyBwID0gJHtmbXROdW0ocGFyYW1zLnApfSBcdTAwQjcgJHtkaXJWYXJ9ID0gJHtmbXROdW0oZGlyVmFsKX1gO1xufVxuIiwgImltcG9ydCB7IExldmVsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBFTExJUFNFUyAoMVx1MjAxMzMpIFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFxuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogXCJLZXBsZXIncyBDcmFkbGVcIixcbiAgICBjb25pY1R5cGU6ICdlbGxpcHNlJyxcbiAgICBzdWJ0aXRsZTogJ0NlbnRlcmVkIEhvcml6b250YWwgUGxhbmV0YXJ5IE9yYml0JyxcbiAgICBoaW50OiAnRHJhZyB0aGUgZ29sZCBmb2NpIHRvIChcdTAwQjE0LCAwKSBhbmQgdGhlIGN5YW4gdmVydGV4IGhhbmRsZSB0byAoNSwgMCkgc28gZFx1MjA4MSArIGRcdTIwODIgPSAxMC4nLFxuICAgIHRhcmdldDoge1xuICAgICAgdHlwZTogJ2VsbGlwc2UnLFxuICAgICAgb3JpZW50YXRpb246ICdob3Jpem9udGFsJyxcbiAgICAgIGg6IDAsXG4gICAgICBrOiAwLFxuICAgICAgYTogNSxcbiAgICAgIGI6IDMsXG4gICAgICBwOiAwLFxuICAgIH0sXG4gICAgaW5pdGlhbDoge1xuICAgICAgdHlwZTogJ2VsbGlwc2UnLFxuICAgICAgb3JpZW50YXRpb246ICdob3Jpem9udGFsJyxcbiAgICAgIGg6IDAsXG4gICAgICBrOiAwLFxuICAgICAgYTogMy41LFxuICAgICAgYjogMi41LFxuICAgICAgcDogMCxcbiAgICB9LFxuICAgIG1vb25zOiBbXG4gICAgICB7IHg6IDAsIHk6IDMsIGxhYmVsOiAnTHVuYSBJJyB9LFxuICAgICAgeyB4OiA1LCB5OiAwLCBsYWJlbDogJ0x1bmEgSUknIH0sXG4gICAgXSxcbiAgICBhc3Rlcm9pZHM6IFtcbiAgICAgIHsgeDogLTMuNSwgeTogMi4yLCByYWRpdXM6IDAuNTUgfSxcbiAgICAgIHsgeDogMy4yLCB5OiAtMy40LCByYWRpdXM6IDAuNTUgfSxcbiAgICAgIHsgeDogLTYuNSwgeTogLTEuNSwgcmFkaXVzOiAwLjU1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdNZXJpZGlhbiBPcmJpdCcsXG4gICAgY29uaWNUeXBlOiAnZWxsaXBzZScsXG4gICAgc3VidGl0bGU6ICdWZXJ0aWNhbCBQb2xhciBQbGFuZXRhcnkgRWxsaXBzZScsXG4gICAgaGludDogJ1VzZSBST1RBVEUgb24gdGhlIGJyYXNzIGFzdHJvbGFiZSBmb3IgYSA5MFx1MDBCMCB2ZXJ0aWNhbCBheGlzLCBzZXQgZm9jaSBhdCAoMCwgXHUwMEIxNCksIGFuZCB2ZXJ0ZXggYXQgKDAsIDUpLicsXG4gICAgdGFyZ2V0OiB7XG4gICAgICB0eXBlOiAnZWxsaXBzZScsXG4gICAgICBvcmllbnRhdGlvbjogJ3ZlcnRpY2FsJyxcbiAgICAgIGg6IDAsXG4gICAgICBrOiAwLFxuICAgICAgYTogNSxcbiAgICAgIGI6IDMsXG4gICAgICBwOiAwLFxuICAgIH0sXG4gICAgaW5pdGlhbDoge1xuICAgICAgdHlwZTogJ2VsbGlwc2UnLFxuICAgICAgb3JpZW50YXRpb246ICdob3Jpem9udGFsJyxcbiAgICAgIGg6IDAsXG4gICAgICBrOiAwLFxuICAgICAgYTogNCxcbiAgICAgIGI6IDMsXG4gICAgICBwOiAwLFxuICAgIH0sXG4gICAgbW9vbnM6IFtcbiAgICAgIHsgeDogMywgeTogMCwgbGFiZWw6ICdQb2xhcmlzIEEnIH0sXG4gICAgICB7IHg6IDAsIHk6IDUsIGxhYmVsOiAnUG9sYXJpcyBCJyB9LFxuICAgIF0sXG4gICAgYXN0ZXJvaWRzOiBbXG4gICAgICB7IHg6IC00LjIsIHk6IDIuNSwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDQuNSwgeTogLTIuOCwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDIuMCwgeTogNC4yLCByYWRpdXM6IDAuNTUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ09mZi1BeGlzIFNhbmN0dWFyeScsXG4gICAgY29uaWNUeXBlOiAnZWxsaXBzZScsXG4gICAgc3VidGl0bGU6ICdUcmFuc2xhdGVkIE9yYml0YWwgQ2VudGVyIChoLCBrKScsXG4gICAgaGludDogJ0RyYWcgdGhlIGNlbnRlciByaW5nIHRvICgyLCBcdTIyMTIxKSwgcGxhY2UgZm9jaSAzIHVuaXRzIGxlZnQgJiByaWdodCBhdCAoXHUyMjEyMSwgXHUyMjEyMSkgYW5kICg1LCBcdTIyMTIxKSwgYW5kIHNldCBhID0gNS4nLFxuICAgIHRhcmdldDoge1xuICAgICAgdHlwZTogJ2VsbGlwc2UnLFxuICAgICAgb3JpZW50YXRpb246ICdob3Jpem9udGFsJyxcbiAgICAgIGg6IDIsXG4gICAgICBrOiAtMSxcbiAgICAgIGE6IDUsXG4gICAgICBiOiA0LFxuICAgICAgcDogMCxcbiAgICB9LFxuICAgIGluaXRpYWw6IHtcbiAgICAgIHR5cGU6ICdlbGxpcHNlJyxcbiAgICAgIG9yaWVudGF0aW9uOiAnaG9yaXpvbnRhbCcsXG4gICAgICBoOiAtMSxcbiAgICAgIGs6IDEsXG4gICAgICBhOiA0LFxuICAgICAgYjogMyxcbiAgICAgIHA6IDAsXG4gICAgfSxcbiAgICBtb29uczogW1xuICAgICAgeyB4OiAyLCB5OiAzLCBsYWJlbDogJ1Zlc3BlcmEnIH0sXG4gICAgICB7IHg6IDcsIHk6IC0xLCBsYWJlbDogJ0F1cmVsaWEnIH0sXG4gICAgXSxcbiAgICBhc3Rlcm9pZHM6IFtcbiAgICAgIHsgeDogLTQuNSwgeTogMi4wLCByYWRpdXM6IDAuNTUgfSxcbiAgICAgIHsgeDogLTIuMCwgeTogLTMuMiwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDUuNSwgeTogMy41LCByYWRpdXM6IDAuNTUgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBIWVBFUkJPTEFTICg0XHUyMDEzNikgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnQ29tZXQgU2xpbmdzaG90JyxcbiAgICBjb25pY1R5cGU6ICdoeXBlcmJvbGEnLFxuICAgIHN1YnRpdGxlOiAnSG9yaXpvbnRhbCBIeXBlcmJvbGljIEZseWJ5JyxcbiAgICBoaW50OiAnUGxhY2UgZm9jaSBhdCAoXHUwMEIxNSwgMCkgYW5kIHZlcnRleCBhdCAoMywgMCkgc28gfGRcdTIwODEgXHUyMjEyIGRcdTIwODJ8ID0gNiBhbmQgYXN5bXB0b3RlcyBmb2xsb3cgeSA9IFx1MDBCMSg0LzMpeC4nLFxuICAgIHRhcmdldDoge1xuICAgICAgdHlwZTogJ2h5cGVyYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ2hvcml6b250YWwnLFxuICAgICAgaDogMCxcbiAgICAgIGs6IDAsXG4gICAgICBhOiAzLFxuICAgICAgYjogNCxcbiAgICAgIHA6IDAsXG4gICAgfSxcbiAgICBpbml0aWFsOiB7XG4gICAgICB0eXBlOiAnaHlwZXJib2xhJyxcbiAgICAgIG9yaWVudGF0aW9uOiAnaG9yaXpvbnRhbCcsXG4gICAgICBoOiAwLFxuICAgICAgazogMCxcbiAgICAgIGE6IDIsXG4gICAgICBiOiAyLjUsXG4gICAgICBwOiAwLFxuICAgIH0sXG4gICAgbW9vbnM6IFtcbiAgICAgIHsgeDogMywgeTogMCwgbGFiZWw6ICdQZXJpaGVsaW9uJyB9LFxuICAgICAgeyB4OiAzLjc1LCB5OiAzLCBsYWJlbDogJ091dHJpZGVyJyB9LFxuICAgIF0sXG4gICAgYXN0ZXJvaWRzOiBbXG4gICAgICB7IHg6IDYuMiwgeTogMS41LCByYWRpdXM6IDAuNTUgfSxcbiAgICAgIHsgeDogMi4wLCB5OiAyLjUsIHJhZGl1czogMC41NSB9LFxuICAgICAgeyB4OiA1LjUsIHk6IC00LjAsIHJhZGl1czogMC41NSB9LFxuICAgIF0sXG4gICAgaHlwZXJib2xhQnJhbmNoOiAxLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ1BvbGFyIEZseWJ5JyxcbiAgICBjb25pY1R5cGU6ICdoeXBlcmJvbGEnLFxuICAgIHN1YnRpdGxlOiAnVmVydGljYWwgSHlwZXJib2xpYyBUcmFqZWN0b3J5JyxcbiAgICBoaW50OiAnUm90YXRlIHRoZSBhc3Ryb2xhYmUgdG8gOTBcdTAwQjAgdmVydGljYWwsIHBsYWNlIGZvY2kgYXQgKDAsIFx1MDBCMTUpLCBhbmQgZHJhZyB0aGUgdmVydGV4IHRvICgwLCAzKS4nLFxuICAgIHRhcmdldDoge1xuICAgICAgdHlwZTogJ2h5cGVyYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ3ZlcnRpY2FsJyxcbiAgICAgIGg6IDAsXG4gICAgICBrOiAwLFxuICAgICAgYTogMyxcbiAgICAgIGI6IDQsXG4gICAgICBwOiAwLFxuICAgIH0sXG4gICAgaW5pdGlhbDoge1xuICAgICAgdHlwZTogJ2h5cGVyYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ2hvcml6b250YWwnLFxuICAgICAgaDogMCxcbiAgICAgIGs6IDAsXG4gICAgICBhOiAyLjUsXG4gICAgICBiOiAzLFxuICAgICAgcDogMCxcbiAgICB9LFxuICAgIG1vb25zOiBbXG4gICAgICB7IHg6IDAsIHk6IDMsIGxhYmVsOiAnWmVuaXRoIEdhdGUnIH0sXG4gICAgICB7IHg6IDMsIHk6IDMuNzUsIGxhYmVsOiAnQmVhY29uJyB9LFxuICAgIF0sXG4gICAgYXN0ZXJvaWRzOiBbXG4gICAgICB7IHg6IC00LjAsIHk6IDIuMCwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDQuNSwgeTogMS4yLCByYWRpdXM6IDAuNTUgfSxcbiAgICAgIHsgeDogLTEuNSwgeTogNC44LCByYWRpdXM6IDAuNTUgfSxcbiAgICBdLFxuICAgIGh5cGVyYm9sYUJyYW5jaDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIG5hbWU6ICdEZWVwLVNwYWNlIFJpZnQnLFxuICAgIGNvbmljVHlwZTogJ2h5cGVyYm9sYScsXG4gICAgc3VidGl0bGU6ICdUcmFuc2xhdGVkIEh5cGVyYm9saWMgU2xpbmdzaG90JyxcbiAgICBoaW50OiAnU2hpZnQgdGhlIGNlbnRlciB0byAoXHUyMjEyMSwgMSksIHNldCBmb2NpIGF0IChcdTIyMTI2LCAxKSBhbmQgKDQsIDEpLCBhbmQgZHJhZyB0aGUgdmVydGV4IHRvICgyLCAxKSAoYSA9IDMsIGIgPSA0KS4nLFxuICAgIHRhcmdldDoge1xuICAgICAgdHlwZTogJ2h5cGVyYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ2hvcml6b250YWwnLFxuICAgICAgaDogLTEsXG4gICAgICBrOiAxLFxuICAgICAgYTogMyxcbiAgICAgIGI6IDQsXG4gICAgICBwOiAwLFxuICAgIH0sXG4gICAgaW5pdGlhbDoge1xuICAgICAgdHlwZTogJ2h5cGVyYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ2hvcml6b250YWwnLFxuICAgICAgaDogMSxcbiAgICAgIGs6IC0xLFxuICAgICAgYTogMixcbiAgICAgIGI6IDMsXG4gICAgICBwOiAwLFxuICAgIH0sXG4gICAgbW9vbnM6IFtcbiAgICAgIHsgeDogMiwgeTogMSwgbGFiZWw6ICdSaWZ0IEFscGhhJyB9LFxuICAgICAgeyB4OiAyLjc1LCB5OiA0LCBsYWJlbDogJ1JpZnQgQmV0YScgfSxcbiAgICBdLFxuICAgIGFzdGVyb2lkczogW1xuICAgICAgeyB4OiA1LjAsIHk6IC0xLjUsIHJhZGl1czogMC41NSB9LFxuICAgICAgeyB4OiAwLjUsIHk6IDMuMiwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDQuOCwgeTogMy4yLCByYWRpdXM6IDAuNTUgfSxcbiAgICBdLFxuICAgIGh5cGVyYm9sYUJyYW5jaDogMSxcbiAgfSxcblxuICAvLyBcdTI1MDBcdTI1MDBcdTI1MDAgUEFSQUJPTEFTICg3XHUyMDEzOSkgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG4gIHtcbiAgICBpZDogNyxcbiAgICBuYW1lOiAnUmFkaW8tRGlzaCBBcnJheScsXG4gICAgY29uaWNUeXBlOiAncGFyYWJvbGEnLFxuICAgIHN1YnRpdGxlOiAnRm9jdXMtRGlyZWN0cml4IFJlZmxlY3RvciAoT3BlbnMgUmlnaHQpJyxcbiAgICBoaW50OiAnUGxhY2UgdGhlIGdvbGQgZm9jdXMgYXQgKDIsIDApIGFuZCB0aGUgYnJhc3MgZGlyZWN0cml4IGF0IHggPSBcdTIyMTIyIHNvIGV2ZXJ5IHBvaW50IHNhdGlzZmllcyBkX0YgPSBkX0QgKHAgPSAyKS4nLFxuICAgIHRhcmdldDoge1xuICAgICAgdHlwZTogJ3BhcmFib2xhJyxcbiAgICAgIG9yaWVudGF0aW9uOiAnaG9yaXpvbnRhbCcsXG4gICAgICBoOiAwLFxuICAgICAgazogMCxcbiAgICAgIGE6IDAsXG4gICAgICBiOiAwLFxuICAgICAgcDogMixcbiAgICB9LFxuICAgIGluaXRpYWw6IHtcbiAgICAgIHR5cGU6ICdwYXJhYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ2hvcml6b250YWwnLFxuICAgICAgaDogLTIsXG4gICAgICBrOiAxLFxuICAgICAgYTogMCxcbiAgICAgIGI6IDAsXG4gICAgICBwOiAxLjUsXG4gICAgfSxcbiAgICBtb29uczogW1xuICAgICAgeyB4OiAyLCB5OiA0LCBsYWJlbDogJ1JlbGF5IE5vcnRoJyB9LFxuICAgICAgeyB4OiAyLCB5OiAtNCwgbGFiZWw6ICdSZWxheSBTb3V0aCcgfSxcbiAgICBdLFxuICAgIGFzdGVyb2lkczogW1xuICAgICAgeyB4OiA1LjAsIHk6IDIuMCwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IC0xLjUsIHk6IDMuMCwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDQuNSwgeTogLTIuMiwgcmFkaXVzOiAwLjU1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIG5hbWU6ICdaZW5pdGggUmVmbGVjdG9yJyxcbiAgICBjb25pY1R5cGU6ICdwYXJhYm9sYScsXG4gICAgc3VidGl0bGU6ICdWZXJ0aWNhbCBQYXJhYm9saWMgRGlzaCAoT3BlbnMgVXApJyxcbiAgICBoaW50OiAnUm90YXRlIHRoZSBhc3Ryb2xhYmUgdG8gOTBcdTAwQjAgdmVydGljYWwsIHNldCBmb2N1cyBhdCAoMCwgMCksIGFuZCBzbGlkZSB0aGUgZGlyZWN0cml4IHRvIHkgPSBcdTIyMTI0ICh2ZXJ0ZXggYXQgKDAsIFx1MjIxMjIpLCBwID0gMikuJyxcbiAgICB0YXJnZXQ6IHtcbiAgICAgIHR5cGU6ICdwYXJhYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ3ZlcnRpY2FsJyxcbiAgICAgIGg6IDAsXG4gICAgICBrOiAtMixcbiAgICAgIGE6IDAsXG4gICAgICBiOiAwLFxuICAgICAgcDogMixcbiAgICB9LFxuICAgIGluaXRpYWw6IHtcbiAgICAgIHR5cGU6ICdwYXJhYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ2hvcml6b250YWwnLFxuICAgICAgaDogMCxcbiAgICAgIGs6IDAsXG4gICAgICBhOiAwLFxuICAgICAgYjogMCxcbiAgICAgIHA6IDIsXG4gICAgfSxcbiAgICBtb29uczogW1xuICAgICAgeyB4OiAtNCwgeTogMCwgbGFiZWw6ICdEaXNoIFdlc3QnIH0sXG4gICAgICB7IHg6IDQsIHk6IDAsIGxhYmVsOiAnRGlzaCBFYXN0JyB9LFxuICAgIF0sXG4gICAgYXN0ZXJvaWRzOiBbXG4gICAgICB7IHg6IC0yLjIsIHk6IDIuNSwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDIuNSwgeTogMi44LCByYWRpdXM6IDAuNTUgfSxcbiAgICAgIHsgeDogNi4yLCB5OiAtMS4wLCByYWRpdXM6IDAuNTUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgbmFtZTogJ0dyYW5kIE9ic2VydmF0b3J5IEZpbmFsZScsXG4gICAgY29uaWNUeXBlOiAncGFyYWJvbGEnLFxuICAgIHN1YnRpdGxlOiAnSW52ZXJ0ZWQgRGVlcC1TcGFjZSBSZWZsZWN0b3IgKE9wZW5zIExlZnQpJyxcbiAgICBoaW50OiAnRHJhZyB0aGUgZGlyZWN0cml4IHJpZ2h0IG9mIHRoZSBmb2N1czogcGxhY2UgZm9jdXMgYXQgKDEuNSwgMSkgYW5kIGRpcmVjdHJpeCBhdCB4ID0gNC41IHNvIHZlcnRleCBpcyAoMywgMSkgYW5kIHAgPSBcdTIyMTIxLjUuJyxcbiAgICB0YXJnZXQ6IHtcbiAgICAgIHR5cGU6ICdwYXJhYm9sYScsXG4gICAgICBvcmllbnRhdGlvbjogJ2hvcml6b250YWwnLFxuICAgICAgaDogMyxcbiAgICAgIGs6IDEsXG4gICAgICBhOiAwLFxuICAgICAgYjogMCxcbiAgICAgIHA6IC0xLjUsXG4gICAgfSxcbiAgICBpbml0aWFsOiB7XG4gICAgICB0eXBlOiAncGFyYWJvbGEnLFxuICAgICAgb3JpZW50YXRpb246ICdob3Jpem9udGFsJyxcbiAgICAgIGg6IC0xLFxuICAgICAgazogLTEsXG4gICAgICBhOiAwLFxuICAgICAgYjogMCxcbiAgICAgIHA6IDIsXG4gICAgfSxcbiAgICBtb29uczogW1xuICAgICAgeyB4OiAxLjUsIHk6IDQsIGxhYmVsOiAnQ3Jvd24gQWxwaGEnIH0sXG4gICAgICB7IHg6IDEuNSwgeTogLTIsIGxhYmVsOiAnQ3Jvd24gT21lZ2EnIH0sXG4gICAgXSxcbiAgICBhc3Rlcm9pZHM6IFtcbiAgICAgIHsgeDogLTMuNSwgeTogMi41LCByYWRpdXM6IDAuNTUgfSxcbiAgICAgIHsgeDogLTIuMCwgeTogLTIuNSwgcmFkaXVzOiAwLjU1IH0sXG4gICAgICB7IHg6IDUuNSwgeTogMy4wLCByYWRpdXM6IDAuNTUgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBDb25pY1BhcmFtcywgR2FtZVNjcmVlbiwgTGV2ZWxEZWYgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGZvcm1hdEVxdWF0aW9uSFRNTCwgZm9ybWF0SW52YXJpYW50VGV4dCB9IGZyb20gJy4vbWF0aC9jb25pY3MnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25MYXVuY2g6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uUm90YXRlOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdExldmVsOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFBsYW5ldGFyaXVtVUkge1xuICBwcml2YXRlIHVpTGF5ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQ29udHJvbEhpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkTGV2ZWxOdW06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZENvbmljVHlwZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTGV2ZWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRXFQbGFxdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEVxVGFyZ2V0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRFcUxpdmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEVxTGl2ZUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkSGludDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkSW52YXJpYW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRBc3Ryb2xhYmU6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuSGludDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGV2ZWxzOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Sb3RhdGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5MYXVuY2g6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbGV2ZWxNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxHcmlkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbG9zZUxldmVsczogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlRXllYnJvdzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVPcmJpdFB0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVFcVB0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVUb3RhbFB0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5TGV2ZWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRMZXZlbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuICBwcml2YXRlIGhpbnRWaXNpYmxlID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuXG4gICAgdGhpcy51aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbC1oaW50JykhO1xuXG4gICAgdGhpcy5odWRMZXZlbE51bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbnVtJykhO1xuICAgIHRoaXMuaHVkQ29uaWNUeXBlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jb25pYy10eXBlJykhO1xuICAgIHRoaXMuaHVkTGV2ZWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtdGl0bGUnKSE7XG4gICAgdGhpcy5odWRFcVBsYXF1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZXEtcGxhcXVlJykhO1xuICAgIHRoaXMuaHVkRXFUYXJnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVxLXRhcmdldCcpITtcbiAgICB0aGlzLmh1ZEVxTGl2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZXEtbGl2ZScpITtcbiAgICB0aGlzLmh1ZEVxTGl2ZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lcS1saXZlLWxhYmVsJykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGludCcpITtcbiAgICB0aGlzLmh1ZEludmFyaWFudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaW52YXJpYW50JykhO1xuICAgIHRoaXMuaHVkQXN0cm9sYWJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hc3Ryb2xhYmUnKSE7XG5cbiAgICB0aGlzLmJ0bkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5Sb3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJvdGF0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5MYXVuY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5sZXZlbE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLW1vZGFsJykhO1xuICAgIHRoaXMubGV2ZWxHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWdyaWQnKSE7XG4gICAgdGhpcy5idG5DbG9zZUxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbGV2ZWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1vdmVybGF5JykhO1xuICAgIHRoaXMuY29tcGxldGVFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLWV5ZWJyb3cnKSE7XG4gICAgdGhpcy5jb21wbGV0ZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXRpdGxlJykhO1xuICAgIHRoaXMuY29tcGxldGVPcmJpdFB0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1vcmJpdC1wdHMnKSE7XG4gICAgdGhpcy5jb21wbGV0ZUVxUHRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLWVxLXB0cycpITtcbiAgICB0aGlzLmNvbXBsZXRlVG90YWxQdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtdG90YWwtcHRzJykhO1xuICAgIHRoaXMuYnRuUmVwbGF5TGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbCBoaW50XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgZ29sZCBmb2NpICYgaGFuZGxlcyBcdTAwQjcgVGFwIExBVU5DSCBQUk9CRSc7XG4gICAgfVxuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy5idG5MYXVuY2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkxhdW5jaCgpKTtcbiAgICB0aGlzLmJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXNldCgpKTtcbiAgICB0aGlzLmJ0blJvdGF0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUm90YXRlKCkpO1xuXG4gICAgdGhpcy5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaW50VmlzaWJsZSA9ICF0aGlzLmhpbnRWaXNpYmxlO1xuICAgICAgdGhpcy5odWRIaW50LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhdGhpcy5oaW50VmlzaWJsZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkxldmVscy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubGV2ZWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlTGV2ZWxzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5sZXZlbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGV2ZWxNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnRhcmdldCA9PT0gdGhpcy5sZXZlbE1vZGFsKSB7XG4gICAgICAgIHRoaXMubGV2ZWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXBsYXlMZXZlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVwbGF5TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0TGV2ZWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNldFNjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnRU5URVIgRE9NRSc7XG4gIH1cblxuICBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYJztcbiAgfVxuXG4gIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCBpc1RpdGxlKTtcbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVMZXZlbEhlYWRlcihsZXZlbDogTGV2ZWxEZWYsIGluZGV4OiBudW1iZXIsIGNsZWFyZWRMZXZlbHM6IG51bWJlcltdKTogdm9pZCB7XG4gICAgY29uc3QgbnVtU3RyID0gU3RyaW5nKGluZGV4ICsgMSkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICBjb25zdCB0b3RhbFN0ciA9IFN0cmluZyhMRVZFTFMubGVuZ3RoKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIHRoaXMuaHVkTGV2ZWxOdW0udGV4dENvbnRlbnQgPSBgJHtudW1TdHJ9IC8gJHt0b3RhbFN0cn1gO1xuICAgIHRoaXMuaHVkQ29uaWNUeXBlLnRleHRDb250ZW50ID0gbGV2ZWwuY29uaWNUeXBlLnRvVXBwZXJDYXNlKCk7XG4gICAgdGhpcy5odWRMZXZlbFRpdGxlLnRleHRDb250ZW50ID0gbGV2ZWwubmFtZTtcbiAgICB0aGlzLmh1ZEVxVGFyZ2V0LmlubmVySFRNTCA9IGZvcm1hdEVxdWF0aW9uSFRNTChsZXZlbC50YXJnZXQpO1xuICAgIHRoaXMuaHVkSGludC50ZXh0Q29udGVudCA9IGBDbHVlOiAke2xldmVsLmhpbnR9YDtcbiAgICB0aGlzLmhpbnRWaXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5odWRIaW50LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlckxldmVsR3JpZChpbmRleCwgY2xlYXJlZExldmVscyk7XG4gIH1cblxuICB1cGRhdGVMaXZlQ29uaWMocGFyYW1zOiBDb25pY1BhcmFtcywgbWF0Y2hlZDogYm9vbGVhbiwgcHJvYmVBY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEVxTGl2ZS5pbm5lckhUTUwgPSBmb3JtYXRFcXVhdGlvbkhUTUwocGFyYW1zKTtcbiAgICB0aGlzLmh1ZEludmFyaWFudC50ZXh0Q29udGVudCA9IGZvcm1hdEludmFyaWFudFRleHQocGFyYW1zKTtcbiAgICB0aGlzLmh1ZEFzdHJvbGFiZS50ZXh0Q29udGVudCA9XG4gICAgICBwYXJhbXMub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJyA/ICcwXHUwMEIwIEhvcml6b250YWwnIDogJzkwXHUwMEIwIFZlcnRpY2FsJztcblxuICAgIHRoaXMuaHVkRXFQbGFxdWUuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgbWF0Y2hlZCk7XG4gICAgdGhpcy5odWRFcUxpdmVMYWJlbC50ZXh0Q29udGVudCA9IG1hdGNoZWQgPyAnT3JiaXQgTG9ja2VkIFx1MjcxMycgOiAnUGxvdHRlZCBDdXJ2ZSc7XG4gICAgdGhpcy5odWRFcUxpdmVMYWJlbC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCBtYXRjaGVkKTtcbiAgICB0aGlzLmh1ZEVxTGl2ZUxhYmVsLmNsYXNzTGlzdC50b2dnbGUoJ2xpdmUnLCAhbWF0Y2hlZCk7XG5cbiAgICB0aGlzLmJ0bkxhdW5jaC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCBtYXRjaGVkKTtcbiAgICB0aGlzLmJ0bkxhdW5jaC50ZXh0Q29udGVudCA9IHByb2JlQWN0aXZlID8gJ0lOIEZMSUdIVFx1MjAyNicgOiBtYXRjaGVkID8gJ0xBVU5DSCAoTE9DS0VEKScgOiAnTEFVTkNIIFBST0JFJztcbiAgfVxuXG4gIHVwZGF0ZVNjb3JlKHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gc2NvcmUudG9Mb2NhbGVTdHJpbmcoJ2VuLVVTJyk7XG4gIH1cblxuICBzaG93VGVtcFN0YXR1cyhtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuaHVkSGludC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLmh1ZEhpbnQuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMuaGludFZpc2libGUgPSB0cnVlO1xuICB9XG5cbiAgc2hvd0xldmVsQ29tcGxldGUoXG4gICAgbGV2ZWw6IExldmVsRGVmLFxuICAgIG9yYml0Qm9udXM6IG51bWJlcixcbiAgICBlcUJvbnVzOiBudW1iZXIsXG4gICAgdG90YWxTY29yZTogbnVtYmVyLFxuICAgIGlzRmluYWxMZXZlbDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLmNvbXBsZXRlRXllYnJvdy50ZXh0Q29udGVudCA9IGlzRmluYWxMZXZlbCA/ICdBbGwgOSBPcmJpdHMgQ2FsaWJyYXRlZCEnIDogJ0NvbnN0ZWxsYXRpb24gTG9ja2VkJztcbiAgICB0aGlzLmNvbXBsZXRlVGl0bGUudGV4dENvbnRlbnQgPSBpc0ZpbmFsTGV2ZWwgPyAnTWFzdGVyIG9mIHRoZSBEb21lJyA6IGAke2xldmVsLm5hbWV9IENsZWFyZWRgO1xuICAgIHRoaXMuY29tcGxldGVPcmJpdFB0cy50ZXh0Q29udGVudCA9IGArJHtvcmJpdEJvbnVzfWA7XG4gICAgdGhpcy5jb21wbGV0ZUVxUHRzLnRleHRDb250ZW50ID0gZXFCb251cyA+IDAgPyBgKyR7ZXFCb251c31gIDogJyswJztcbiAgICB0aGlzLmNvbXBsZXRlVG90YWxQdHMudGV4dENvbnRlbnQgPSB0b3RhbFNjb3JlLnRvTG9jYWxlU3RyaW5nKCdlbi1VUycpO1xuICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID0gaXNGaW5hbExldmVsID8gJ1BMQVkgQUdBSU4nIDogJ05FWFQgT1JCSVQnO1xuICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGV2ZWxHcmlkKGFjdGl2ZUluZGV4OiBudW1iZXIsIGNsZWFyZWRMZXZlbHM6IG51bWJlcltdKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbGV2ZWwtaXRlbSc7XG4gICAgICBpZiAoaWR4ID09PSBhY3RpdmVJbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgY29uc3QgaXNDbGVhcmVkID0gY2xlYXJlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpO1xuICAgICAgaWYgKGlzQ2xlYXJlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2NsZWFyZWQnKTtcblxuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLWl0ZW0tdG9wXCI+XG4gICAgICAgICAgPHNwYW4+JHtTdHJpbmcoaWR4ICsgMSkucGFkU3RhcnQoMiwgJzAnKX0gXHUwMEI3ICR7bHZsLmNvbmljVHlwZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJsZXZlbC1pdGVtLWNoZWNrXCI+JHtpc0NsZWFyZWQgPyAnXHUyNjA1IENMRUFSRUQnIDogJyd9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLWl0ZW0tbmFtZVwiPiR7bHZsLm5hbWV9PC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmxldmVsTW9kYWwuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdExldmVsKGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubGV2ZWxHcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBDb25pY1BhcmFtcyxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsRGVmLFxuICBWZWMyLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBHUklEX0hBTEZfSCxcbiAgR1JJRF9IQUxGX1csXG4gIGJ1aWxkUHJvYmVUcmFqZWN0b3J5LFxuICBjbGFtcCxcbiAgZ2V0QXN5bXB0b3RlSGFuZGxlLFxuICBnZXREaXJlY3RyaXhIYW5kbGUsXG4gIGdldERpcmVjdHJpeFZhbHVlLFxuICBnZXRGb2NhbERpc3RhbmNlLFxuICBnZXRGb2NpLFxuICBnZXRWZXJ0ZXhIYW5kbGUsXG4gIGdldFZlcnRpY2VzLFxuICBpc0VxdWF0aW9uTWF0Y2hlZCxcbiAgcm91bmRDbGVhbixcbiAgc2FtcGxlQ29uaWNCcmFuY2hlcyxcbiAgc25hcEhhbGYsXG59IGZyb20gJy4uL21hdGgvY29uaWNzJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBQbGFuZXRhcml1bUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG50eXBlIERyYWdUYXJnZXQgPSAnbm9uZScgfCAnY2VudGVyJyB8ICdmb2N1czEnIHwgJ2ZvY3VzMicgfCAndmVydGV4JyB8ICdhc3ltcHRvdGUnIHwgJ2RpcmVjdHJpeCc7XG5cbmludGVyZmFjZSBNb29uTm9kZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsYWJlbDogc3RyaW5nO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEFzdGVyb2lkTm9kZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGhpdDogYm9vbGVhbjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nU2NvcmUge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25TdGF0ZUNoYW5nZTogKHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgb25MZXZlbENvbXBsZXRlOiAobGV2ZWw6IExldmVsRGVmLCBvcmJpdEJvbnVzOiBudW1iZXIsIGVxQm9udXM6IG51bWJlciwgdG90YWxTY29yZTogbnVtYmVyLCBpc0ZpbmFsOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblN0YXR1c01lc3NhZ2U6IChtc2c6IHN0cmluZykgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFBsYW5ldGFyaXVtU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogUGxhbmV0YXJpdW1BdWRpbztcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBTY2VuZUNhbGxiYWNrcztcblxuICAvLyBWaWV3cG9ydCAmIG1hdGgtcGxhbmUgdHJhbnNmb3JtXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIG9yaWdpblggPSA2NDA7XG4gIHByaXZhdGUgb3JpZ2luWSA9IDM2MDtcbiAgcHJpdmF0ZSB1bml0UHggPSA1NDtcblxuICAvLyBHYW1lIHByb2dyZXNzaW9uIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjbGVhcmVkTGV2ZWxzOiBudW1iZXJbXSA9IFtdO1xuXG4gIC8vIEFjdGl2ZSBjb25pYyBzdGF0ZVxuICBwcml2YXRlIHBhcmFtcyE6IENvbmljUGFyYW1zO1xuICBwcml2YXRlIGVxdWF0aW9uTWF0Y2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdhc01hdGNoZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdyaWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3VydmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJvb2ZHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBhc3Ryb2xhYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXN0cm9sYWJlVGFyZ2V0QW5nbGUgPSAwO1xuXG4gIHByaXZhdGUgZm9jdXNQaW4xITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZvY3VzUGluMiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmb2N1c0xhYmVsMSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZvY3VzTGFiZWwyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdmVydGV4TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhdXhMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF4aXNUaWNrTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBtb29uczogTW9vbk5vZGVbXSA9IFtdO1xuICBwcml2YXRlIGFzdGVyb2lkczogQXN0ZXJvaWROb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBwcm9iZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBEcmFnZ2luZ1xuICBwcml2YXRlIGRyYWdUYXJnZXQ6IERyYWdUYXJnZXQgPSAnbm9uZSc7XG4gIHByaXZhdGUgbGFzdFNuYXBLZXkgPSAnJztcblxuICAvLyBQcm9iZSBmbGlnaHQgc3RhdGVcbiAgcHJpdmF0ZSBwcm9iZUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHByb2JlUGF0aDogVmVjMltdID0gW107XG4gIHByaXZhdGUgcHJvYmVJZHggPSAwO1xuICBwcml2YXRlIHByb2JlVHJhaWw6IFZlYzJbXSA9IFtdO1xuICBwcml2YXRlIGFzdGVyb2lkc0hpdFRoaXNSdW4gPSAwO1xuXG4gIC8vIENvbnN0ZWxsYXRpb24gZmxhc2ggY2VsZWJyYXRpb25cbiAgcHJpdmF0ZSBjb25zdGVsbGF0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIGNvbnN0ZWxsYXRpb25EdXJhdGlvbiA9IDEuMTU7XG4gIHByaXZhdGUgcGVuZGluZ0NvbXBsZXRlID0gZmFsc2U7XG4gIHByaXZhdGUgcGVuZGluZ09yYml0Qm9udXMgPSAwO1xuICBwcml2YXRlIHBlbmRpbmdFcUJvbnVzID0gMDtcblxuICAvLyBQYXJ0aWNsZXMgJiBmbG9hdGluZyBzY29yZSBwb3B1cHNcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nU2NvcmVzOiBGbG9hdGluZ1Njb3JlW10gPSBbXTtcblxuICAvLyBHYW1lcGFkIHBvbGxpbmcgY29vbGRvd25cbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnUGxhbmV0YXJpdW1TY2VuZScgfSk7XG4gIH1cblxuICBjb25maWd1cmUoYXVkaW86IFBsYW5ldGFyaXVtQXVkaW8sIGNhbGxiYWNrczogU2NlbmVDYWxsYmFja3MsIGluaXRpYWxTYXZlPzoge1xuICAgIGxldmVsSW5kZXg6IG51bWJlcjtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGhpZ2hTY29yZTogbnVtYmVyO1xuICAgIGNsZWFyZWRMZXZlbHM6IG51bWJlcltdO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIGlmIChpbml0aWFsU2F2ZSkge1xuICAgICAgdGhpcy5sZXZlbEluZGV4ID0gY2xhbXAoaW5pdGlhbFNhdmUubGV2ZWxJbmRleCwgMCwgTEVWRUxTLmxlbmd0aCAtIDEpO1xuICAgICAgdGhpcy5zY29yZSA9IGluaXRpYWxTYXZlLnNjb3JlO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBpbml0aWFsU2F2ZS5oaWdoU2NvcmU7XG4gICAgICB0aGlzLmNsZWFyZWRMZXZlbHMgPSBbLi4uaW5pdGlhbFNhdmUuY2xlYXJlZExldmVsc107XG4gICAgfVxuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5kcmFnVGFyZ2V0ID0gJ25vbmUnO1xuICAgIHRoaXMucHJvYmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmNvbnN0ZWxsYXRpb25UaW1lciA9IDA7XG4gICAgdGhpcy5wZW5kaW5nQ29tcGxldGUgPSBmYWxzZTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdTY29yZXMgPSBbXTtcbiAgICB0aGlzLm1vb25zID0gW107XG4gICAgdGhpcy5hc3Rlcm9pZHMgPSBbXTtcbiAgICB0aGlzLmF4aXNUaWNrTGFiZWxzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19kb21lJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wbGFuZXRhcml1bV9kb21lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXN0cm9sYWJlX3JpbmcnLCAnYXNzZXRzL3Nwcml0ZXMvYXN0cm9sYWJlX3JpbmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmb2N1c19waW4nLCAnYXNzZXRzL3Nwcml0ZXMvZm9jdXNfcGluLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFyZ2V0X21vb24nLCAnYXNzZXRzL3Nwcml0ZXMvdGFyZ2V0X21vb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZScsICdhc3NldHMvc3ByaXRlcy9wcm9iZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FzdGVyb2lkJywgJ2Fzc2V0cy9zcHJpdGVzL2FzdGVyb2lkLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19kb21lJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMuZ3JpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5jdXJ2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5wcm9vZkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICB0aGlzLmFzdHJvbGFiZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2FzdHJvbGFiZV9yaW5nJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QWxwaGEoMC45MilcbiAgICAgIC5zZXREZXB0aCg0KTtcblxuICAgIHRoaXMuZm9jdXNQaW4xID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZvY3VzX3BpbicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZm9jdXNQaW4yID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZvY3VzX3BpbicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNmNGQyODQnLFxuICAgICAgc3Ryb2tlOiAnIzA5MGQxOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfTtcblxuICAgIHRoaXMuZm9jdXNMYWJlbDEgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdGXHUyMDgxJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuZm9jdXNMYWJlbDIgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdGXHUyMDgyJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMudmVydGV4TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1YnLCB7IC4uLmxhYmVsU3R5bGUsIGNvbG9yOiAnIzZmZTNmNScgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmF1eExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdEJywgeyAuLi5sYWJlbFN0eWxlLCBjb2xvcjogJyNmNGQyODQnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLnByb2JlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncHJvYmUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIC8vIFByZS1jcmVhdGUgbnVtZXJpYyBheGlzIGxhYmVscyBmb3IgeCBpbiBbLTguLjhdIHN0ZXAgMiBhbmQgeSBpbiBbLTQuLjRdIHN0ZXAgMlxuICAgIGNvbnN0IHRpY2tTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyM3YzkwYjAnLFxuICAgIH07XG4gICAgZm9yIChsZXQgeCA9IC04OyB4IDw9IDg7IHggKz0gMikge1xuICAgICAgaWYgKHggPT09IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgU3RyaW5nKHgpLCB0aWNrU3R5bGUpLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDMpO1xuICAgICAgdC5zZXREYXRhKCdheGlzJywgJ3gnKTtcbiAgICAgIHQuc2V0RGF0YSgndmFsJywgeCk7XG4gICAgICB0aGlzLmF4aXNUaWNrTGFiZWxzLnB1c2godCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAtNDsgeSA8PSA0OyB5ICs9IDIpIHtcbiAgICAgIGlmICh5ID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIFN0cmluZyh5KSwgdGlja1N0eWxlKS5zZXRPcmlnaW4oMSwgMC41KS5zZXREZXB0aCgzKTtcbiAgICAgIHQuc2V0RGF0YSgnYXhpcycsICd5Jyk7XG4gICAgICB0LnNldERhdGEoJ3ZhbCcsIHkpO1xuICAgICAgdGhpcy5heGlzVGlja0xhYmVscy5wdXNoKHQpO1xuICAgIH1cblxuICAgIHRoaXMuYmluZElucHV0KCk7XG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgZmFsc2UpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcbiAgICB0aGlzLm9yaWdpblggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIHRoaXMub3JpZ2luWSA9IHRoaXMudmlld0ggKiAwLjUxO1xuXG4gICAgLy8gUmVzZXJ2ZSB0b3AgJiBib3R0b20gSFVEIG1hcmdpbnMgc28gWy0xMC4uMTBdIHggWy02Li42XSBmaXRzIGNsZWFubHkgb24gZGVza3RvcCAmIG1vYmlsZVxuICAgIGNvbnN0IHRvcE1hcmdpbiA9IHRoaXMudmlld0ggPCA0ODAgPyA1NCA6IDg0O1xuICAgIGNvbnN0IGJvdHRvbU1hcmdpbiA9IHRoaXMudmlld0ggPCA0ODAgPyA1MiA6IDc0O1xuICAgIGNvbnN0IGF2YWlsVyA9IHRoaXMudmlld1cgLSAzNjtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIHRoaXMudmlld0ggLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuXG4gICAgdGhpcy51bml0UHggPSBNYXRoLm1pbihhdmFpbFcgLyAoR1JJRF9IQUxGX1cgKiAyKSwgYXZhaWxIIC8gKEdSSURfSEFMRl9IICogMikpO1xuXG4gICAgLy8gU2NhbGUgYmFja2Ryb3AgdG8gY292ZXIgZnVsbCB2aWV3cG9ydCB3aXRob3V0IGJsYWNrIGJhcnNcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuNSk7XG4gICAgICBjb25zdCBzY2FsZVggPSB0aGlzLnZpZXdXIC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gdGhpcy52aWV3SCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYXhpcyB0aWNrIGxhYmVsIHBvc2l0aW9uc1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMuYXhpc1RpY2tMYWJlbHMpIHtcbiAgICAgIGNvbnN0IGF4aXMgPSBsYmwuZ2V0RGF0YSgnYXhpcycpIGFzICd4JyB8ICd5JztcbiAgICAgIGNvbnN0IHZhbCA9IGxibC5nZXREYXRhKCd2YWwnKSBhcyBudW1iZXI7XG4gICAgICBpZiAoYXhpcyA9PT0gJ3gnKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5tYXRoVG9TY3JlZW4odmFsLCAwKTtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKHB0LngsIHB0LnkgKyA2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5tYXRoVG9TY3JlZW4oMCwgdmFsKTtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKHB0LnggLSA4LCBwdC55KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRyYXdDb29yZGluYXRlRG9tZSgpO1xuICAgIHRoaXMuc3luY0R5bmFtaWNTcHJpdGVzKCk7XG4gIH1cblxuICBwcml2YXRlIG1hdGhUb1NjcmVlbihteDogbnVtYmVyLCBteTogbnVtYmVyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMub3JpZ2luWCArIG14ICogdGhpcy51bml0UHgsXG4gICAgICB5OiB0aGlzLm9yaWdpblkgLSBteSAqIHRoaXMudW5pdFB4LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNjcmVlblRvTWF0aChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIHRoaXMub3JpZ2luWCkgLyB0aGlzLnVuaXRQeCxcbiAgICAgIHk6ICh0aGlzLm9yaWdpblkgLSBzeSkgLyB0aGlzLnVuaXRQeCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29vcmRpbmF0ZURvbWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmdyaWRHZngpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5ncmlkR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSBjb25jZW50cmljIHBsYW5ldGFyaXVtIGRvbWUgcmluZ3NcbiAgICBnLmxpbmVTdHlsZSgxLCAweDNiNTA3OCwgMC4yMik7XG4gICAgZm9yIChjb25zdCByIG9mIFsyLCA0LCA2LCA4LCAxMF0pIHtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMub3JpZ2luWCwgdGhpcy5vcmlnaW5ZLCByICogdGhpcy51bml0UHgpO1xuICAgIH1cblxuICAgIC8vIEZpbmUgQ2FydGVzaWFuIGdyaWRsaW5lc1xuICAgIGZvciAobGV0IHggPSAtR1JJRF9IQUxGX1c7IHggPD0gR1JJRF9IQUxGX1c7IHgrKykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLm9yaWdpblggKyB4ICogdGhpcy51bml0UHg7XG4gICAgICBjb25zdCBpc01ham9yID0geCA9PT0gMDtcbiAgICAgIGcubGluZVN0eWxlKGlzTWFqb3IgPyAxLjYgOiAxLCBpc01ham9yID8gMHhkNGE2NTMgOiAweDUxNjg5MSwgaXNNYWpvciA/IDAuNDIgOiAwLjE0KTtcbiAgICAgIGcubGluZUJldHdlZW4oc3gsIHRoaXMub3JpZ2luWSAtIEdSSURfSEFMRl9IICogdGhpcy51bml0UHgsIHN4LCB0aGlzLm9yaWdpblkgKyBHUklEX0hBTEZfSCAqIHRoaXMudW5pdFB4KTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IC1HUklEX0hBTEZfSDsgeSA8PSBHUklEX0hBTEZfSDsgeSsrKSB7XG4gICAgICBjb25zdCBzeSA9IHRoaXMub3JpZ2luWSAtIHkgKiB0aGlzLnVuaXRQeDtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSB5ID09PSAwO1xuICAgICAgZy5saW5lU3R5bGUoaXNNYWpvciA/IDEuNiA6IDEsIGlzTWFqb3IgPyAweGQ0YTY1MyA6IDB4NTE2ODkxLCBpc01ham9yID8gMC40MiA6IDAuMTQpO1xuICAgICAgZy5saW5lQmV0d2Vlbih0aGlzLm9yaWdpblggLSBHUklEX0hBTEZfVyAqIHRoaXMudW5pdFB4LCBzeSwgdGhpcy5vcmlnaW5YICsgR1JJRF9IQUxGX1cgKiB0aGlzLnVuaXRQeCwgc3kpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnByb2JlQWN0aXZlIHx8IHRoaXMuY29uc3RlbGxhdGlvblRpbWVyID4gMCkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHJ5U3RhcnREcmFnKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnVGFyZ2V0ID09PSAnbm9uZScgfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICB0aGlzLnVwZGF0ZURyYWcocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ1RhcmdldCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHRoaXMuZHJhZ1RhcmdldCA9ICdub25lJztcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgncGxhY2UnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMubGF1bmNoUHJvYmUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMucmVzZXRMZXZlbFBpbnMoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1RJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMucm90YXRlQXN0cm9sYWJlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVEFCJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnJvdGF0ZUFzdHJvbGFiZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlTdGFydERyYWcoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDMwLCB0aGlzLnVuaXRQeCAqIDAuNjgpO1xuICAgIGNvbnN0IGRpc3RUbyA9IChtOiBWZWMyKSA9PiB7XG4gICAgICBjb25zdCBwID0gdGhpcy5tYXRoVG9TY3JlZW4obS54LCBtLnkpO1xuICAgICAgcmV0dXJuIE1hdGguaHlwb3Qoc3ggLSBwLngsIHN5IC0gcC55KTtcbiAgICB9O1xuXG4gICAgY29uc3QgZm9jaSA9IGdldEZvY2kodGhpcy5wYXJhbXMpO1xuICAgIGNvbnN0IGNhbmRpZGF0ZXM6IEFycmF5PHsgdGFyZ2V0OiBEcmFnVGFyZ2V0OyBkaXN0OiBudW1iZXIgfT4gPSBbXTtcblxuICAgIGlmIChmb2NpWzBdKSBjYW5kaWRhdGVzLnB1c2goeyB0YXJnZXQ6ICdmb2N1czEnLCBkaXN0OiBkaXN0VG8oZm9jaVswXSkgfSk7XG4gICAgaWYgKGZvY2lbMV0pIGNhbmRpZGF0ZXMucHVzaCh7IHRhcmdldDogJ2ZvY3VzMicsIGRpc3Q6IGRpc3RUbyhmb2NpWzFdKSB9KTtcblxuICAgIGlmICh0aGlzLnBhcmFtcy50eXBlID09PSAnZWxsaXBzZScgfHwgdGhpcy5wYXJhbXMudHlwZSA9PT0gJ2h5cGVyYm9sYScpIHtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IHRhcmdldDogJ3ZlcnRleCcsIGRpc3Q6IGRpc3RUbyhnZXRWZXJ0ZXhIYW5kbGUodGhpcy5wYXJhbXMpKSB9KTtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IHRhcmdldDogJ2NlbnRlcicsIGRpc3Q6IGRpc3RUbyh7IHg6IHRoaXMucGFyYW1zLmgsIHk6IHRoaXMucGFyYW1zLmsgfSkgfSk7XG4gICAgICBpZiAodGhpcy5wYXJhbXMudHlwZSA9PT0gJ2h5cGVyYm9sYScpIHtcbiAgICAgICAgY2FuZGlkYXRlcy5wdXNoKHsgdGFyZ2V0OiAnYXN5bXB0b3RlJywgZGlzdDogZGlzdFRvKGdldEFzeW1wdG90ZUhhbmRsZSh0aGlzLnBhcmFtcykpIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQYXJhYm9sYTogZGlyZWN0cml4IGhhbmRsZSwgdmVydGV4L2NlbnRlciBoYW5kbGVcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IHRhcmdldDogJ2RpcmVjdHJpeCcsIGRpc3Q6IGRpc3RUbyhnZXREaXJlY3RyaXhIYW5kbGUodGhpcy5wYXJhbXMpKSB9KTtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IHRhcmdldDogJ2NlbnRlcicsIGRpc3Q6IGRpc3RUbyh7IHg6IHRoaXMucGFyYW1zLmgsIHk6IHRoaXMucGFyYW1zLmsgfSkgfSk7XG4gICAgfVxuXG4gICAgY2FuZGlkYXRlcy5zb3J0KChhLCBiKSA9PiBhLmRpc3QgLSBiLmRpc3QpO1xuICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA+IDAgJiYgY2FuZGlkYXRlc1swXS5kaXN0IDw9IGhpdFJhZGl1cykge1xuICAgICAgdGhpcy5kcmFnVGFyZ2V0ID0gY2FuZGlkYXRlc1swXS50YXJnZXQ7XG4gICAgICB0aGlzLmxhc3RTbmFwS2V5ID0gJyc7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdwaWNrdXAnLCB7IHZvbHVtZTogMC42IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRHJhZyhzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuc2NyZWVuVG9NYXRoKHN4LCBzeSk7XG4gICAgY29uc3QgbXggPSBjbGFtcChzbmFwSGFsZihtLngpLCAtR1JJRF9IQUxGX1cgKyAwLjUsIEdSSURfSEFMRl9XIC0gMC41KTtcbiAgICBjb25zdCBteSA9IGNsYW1wKHNuYXBIYWxmKG0ueSksIC1HUklEX0hBTEZfSCArIDAuNSwgR1JJRF9IQUxGX0ggLSAwLjUpO1xuICAgIGNvbnN0IHAgPSB0aGlzLnBhcmFtcztcblxuICAgIGlmICh0aGlzLmRyYWdUYXJnZXQgPT09ICdjZW50ZXInKSB7XG4gICAgICBwLmggPSBteDtcbiAgICAgIHAuayA9IG15O1xuICAgIH0gZWxzZSBpZiAocC50eXBlID09PSAnZWxsaXBzZScpIHtcbiAgICAgIGlmICh0aGlzLmRyYWdUYXJnZXQgPT09ICdmb2N1czEnIHx8IHRoaXMuZHJhZ1RhcmdldCA9PT0gJ2ZvY3VzMicpIHtcbiAgICAgICAgY29uc3QgcmF3QyA9XG4gICAgICAgICAgcC5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnID8gTWF0aC5hYnMobXggLSBwLmgpIDogTWF0aC5hYnMobXkgLSBwLmspO1xuICAgICAgICBjb25zdCBuZXdDID0gY2xhbXAoc25hcEhhbGYocmF3QyksIDAuNSwgNy41KTtcbiAgICAgICAgaWYgKG5ld0MgPj0gcC5hIC0gMC4zKSB7XG4gICAgICAgICAgcC5hID0gY2xhbXAoc25hcEhhbGYobmV3QyArIDAuNSksIDEuNSwgOC41KTtcbiAgICAgICAgfVxuICAgICAgICBwLmIgPSByb3VuZENsZWFuKE1hdGguc3FydChNYXRoLm1heCgwLjI1LCBwLmEgKiBwLmEgLSBuZXdDICogbmV3QykpKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnVGFyZ2V0ID09PSAndmVydGV4Jykge1xuICAgICAgICBjb25zdCBjID0gZ2V0Rm9jYWxEaXN0YW5jZShwKTtcbiAgICAgICAgY29uc3QgcmF3QSA9XG4gICAgICAgICAgcC5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnID8gTWF0aC5hYnMobXggLSBwLmgpIDogTWF0aC5hYnMobXkgLSBwLmspO1xuICAgICAgICBjb25zdCBtaW5BID0gTWF0aC5tYXgoMS4wLCBzbmFwSGFsZihjICsgMC41KSk7XG4gICAgICAgIHAuYSA9IGNsYW1wKHNuYXBIYWxmKHJhd0EpLCBtaW5BLCA4LjUpO1xuICAgICAgICBwLmIgPSByb3VuZENsZWFuKE1hdGguc3FydChNYXRoLm1heCgwLjI1LCBwLmEgKiBwLmEgLSBjICogYykpKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHAudHlwZSA9PT0gJ2h5cGVyYm9sYScpIHtcbiAgICAgIGlmICh0aGlzLmRyYWdUYXJnZXQgPT09ICdmb2N1czEnIHx8IHRoaXMuZHJhZ1RhcmdldCA9PT0gJ2ZvY3VzMicpIHtcbiAgICAgICAgY29uc3QgcmF3QyA9XG4gICAgICAgICAgcC5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnID8gTWF0aC5hYnMobXggLSBwLmgpIDogTWF0aC5hYnMobXkgLSBwLmspO1xuICAgICAgICBjb25zdCBtaW5DID0gTWF0aC5tYXgoMS41LCBzbmFwSGFsZihwLmEgKyAwLjUpKTtcbiAgICAgICAgY29uc3QgbmV3QyA9IGNsYW1wKHNuYXBIYWxmKHJhd0MpLCBtaW5DLCA4LjUpO1xuICAgICAgICBwLmIgPSByb3VuZENsZWFuKE1hdGguc3FydChNYXRoLm1heCgwLjI1LCBuZXdDICogbmV3QyAtIHAuYSAqIHAuYSkpKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnVGFyZ2V0ID09PSAndmVydGV4Jykge1xuICAgICAgICBjb25zdCBjID0gZ2V0Rm9jYWxEaXN0YW5jZShwKTtcbiAgICAgICAgY29uc3QgcmF3QSA9XG4gICAgICAgICAgcC5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnID8gTWF0aC5hYnMobXggLSBwLmgpIDogTWF0aC5hYnMobXkgLSBwLmspO1xuICAgICAgICBjb25zdCBtYXhBID0gTWF0aC5tYXgoMS4wLCBzbmFwSGFsZihjIC0gMC41KSk7XG4gICAgICAgIHAuYSA9IGNsYW1wKHNuYXBIYWxmKHJhd0EpLCAxLjAsIG1heEEpO1xuICAgICAgICBwLmIgPSByb3VuZENsZWFuKE1hdGguc3FydChNYXRoLm1heCgwLjI1LCBjICogYyAtIHAuYSAqIHAuYSkpKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnVGFyZ2V0ID09PSAnYXN5bXB0b3RlJykge1xuICAgICAgICBjb25zdCByYXdCID1cbiAgICAgICAgICBwLm9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcgPyBNYXRoLmFicyhteSAtIHAuaykgOiBNYXRoLmFicyhteCAtIHAuaCk7XG4gICAgICAgIHAuYiA9IGNsYW1wKHNuYXBIYWxmKHJhd0IpLCAxLjAsIDYuNSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwLnR5cGUgPT09ICdwYXJhYm9sYScpIHtcbiAgICAgIGlmICh0aGlzLmRyYWdUYXJnZXQgPT09ICdmb2N1czEnKSB7XG4gICAgICAgIC8vIEtlZXAgZGlyZWN0cml4IGZpeGVkIHdoaWxlIG1vdmluZyBmb2N1c1xuICAgICAgICBjb25zdCBkaXJWYWwgPSBnZXREaXJlY3RyaXhWYWx1ZShwKTtcbiAgICAgICAgaWYgKHAub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJykge1xuICAgICAgICAgIGxldCBmeCA9IG14O1xuICAgICAgICAgIGlmIChNYXRoLmFicyhmeCAtIGRpclZhbCkgPCAxLjApIHtcbiAgICAgICAgICAgIGZ4ID0gZGlyVmFsICsgKGZ4ID49IGRpclZhbCA/IDEuMCA6IC0xLjApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBwLmsgPSBteTtcbiAgICAgICAgICBwLmggPSByb3VuZENsZWFuKChmeCArIGRpclZhbCkgKiAwLjUpO1xuICAgICAgICAgIHAucCA9IHJvdW5kQ2xlYW4oKGZ4IC0gZGlyVmFsKSAqIDAuNSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgbGV0IGZ5ID0gbXk7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGZ5IC0gZGlyVmFsKSA8IDEuMCkge1xuICAgICAgICAgICAgZnkgPSBkaXJWYWwgKyAoZnkgPj0gZGlyVmFsID8gMS4wIDogLTEuMCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHAuaCA9IG14O1xuICAgICAgICAgIHAuayA9IHJvdW5kQ2xlYW4oKGZ5ICsgZGlyVmFsKSAqIDAuNSk7XG4gICAgICAgICAgcC5wID0gcm91bmRDbGVhbigoZnkgLSBkaXJWYWwpICogMC41KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmRyYWdUYXJnZXQgPT09ICdkaXJlY3RyaXgnKSB7XG4gICAgICAgIGNvbnN0IGZvY3VzID0gZ2V0Rm9jaShwKVswXTtcbiAgICAgICAgaWYgKHAub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJykge1xuICAgICAgICAgIGxldCBkaXJYID0gbXg7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGZvY3VzLnggLSBkaXJYKSA8IDEuMCkge1xuICAgICAgICAgICAgZGlyWCA9IGZvY3VzLnggKyAoZGlyWCA+PSBmb2N1cy54ID8gMS4wIDogLTEuMCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHAuaCA9IHJvdW5kQ2xlYW4oKGZvY3VzLnggKyBkaXJYKSAqIDAuNSk7XG4gICAgICAgICAgcC5wID0gcm91bmRDbGVhbigoZm9jdXMueCAtIGRpclgpICogMC41KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBsZXQgZGlyWSA9IG15O1xuICAgICAgICAgIGlmIChNYXRoLmFicyhmb2N1cy55IC0gZGlyWSkgPCAxLjApIHtcbiAgICAgICAgICAgIGRpclkgPSBmb2N1cy55ICsgKGRpclkgPj0gZm9jdXMueSA/IDEuMCA6IC0xLjApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBwLmsgPSByb3VuZENsZWFuKChmb2N1cy55ICsgZGlyWSkgKiAwLjUpO1xuICAgICAgICAgIHAucCA9IHJvdW5kQ2xlYW4oKGZvY3VzLnkgLSBkaXJZKSAqIDAuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzbmFwS2V5ID0gYCR7cC5ofXwke3Aua318JHtwLmF9fCR7cC5ifXwke3AucH1gO1xuICAgIGlmIChzbmFwS2V5ICE9PSB0aGlzLmxhc3RTbmFwS2V5KSB7XG4gICAgICB0aGlzLmxhc3RTbmFwS2V5ID0gc25hcEtleTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNCwgaml0dGVyOiAwLjA2IH0pO1xuICAgICAgdGhpcy5ldmFsdWF0ZUNvbmljTG9jaygpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCBmYWxzZSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgcmVzZXRTY29yZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gY2xhbXAoaW5kZXgsIDAsIExFVkVMUy5sZW5ndGggLSAxKTtcbiAgICBpZiAocmVzZXRTY29yZSkgdGhpcy5zY29yZSA9IDA7XG5cbiAgICBjb25zdCBsdmwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICB0aGlzLnBhcmFtcyA9IHsgLi4ubHZsLmluaXRpYWwgfTtcbiAgICB0aGlzLnByb2JlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wcm9iZVNwcml0ZT8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wcm9iZVRyYWlsID0gW107XG4gICAgdGhpcy5jb25zdGVsbGF0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMucGVuZGluZ0NvbXBsZXRlID0gZmFsc2U7XG4gICAgdGhpcy5hc3Rlcm9pZHNIaXRUaGlzUnVuID0gMDtcbiAgICB0aGlzLndhc01hdGNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFzdHJvbGFiZVRhcmdldEFuZ2xlID0gdGhpcy5wYXJhbXMub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJyA/IDAgOiBNYXRoLlBJICogMC41O1xuXG4gICAgdGhpcy5yZWJ1aWxkTGV2ZWxFbnRpdGllcyhsdmwpO1xuICAgIHRoaXMuZXZhbHVhdGVDb25pY0xvY2sodHJ1ZSk7XG4gICAgdGhpcy5zeW5jRHluYW1pY1Nwcml0ZXMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0TGV2ZWxQaW5zKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMucGFyYW1zID0geyAuLi5sdmwuaW5pdGlhbCB9O1xuICAgIHRoaXMucHJvYmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucHJvYmVUcmFpbCA9IFtdO1xuICAgIHRoaXMuYXN0cm9sYWJlVGFyZ2V0QW5nbGUgPSB0aGlzLnBhcmFtcy5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnID8gMCA6IE1hdGguUEkgKiAwLjU7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9vbnMpIG0uaGl0ID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMuYXN0ZXJvaWRzKSBhLmhpdCA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgdGhpcy5ldmFsdWF0ZUNvbmljTG9jayh0cnVlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJvdGF0ZUFzdHJvbGFiZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wcm9iZUFjdGl2ZSB8fCB0aGlzLmNvbnN0ZWxsYXRpb25UaW1lciA+IDApIHJldHVybjtcbiAgICB0aGlzLnBhcmFtcy5vcmllbnRhdGlvbiA9XG4gICAgICB0aGlzLnBhcmFtcy5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnID8gJ3ZlcnRpY2FsJyA6ICdob3Jpem9udGFsJztcbiAgICB0aGlzLmFzdHJvbGFiZVRhcmdldEFuZ2xlID0gdGhpcy5wYXJhbXMub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJyA/IDAgOiBNYXRoLlBJICogMC41O1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNzUsIHJhdGU6IDAuOTIgfSk7XG4gICAgdGhpcy5ldmFsdWF0ZUNvbmljTG9jaygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc25hcFRvU29sdXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5wYXJhbXMgPSB7IC4uLmx2bC50YXJnZXQgfTtcbiAgICB0aGlzLmFzdHJvbGFiZVRhcmdldEFuZ2xlID0gdGhpcy5wYXJhbXMub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJyA/IDAgOiBNYXRoLlBJICogMC41O1xuICAgIHRoaXMuZXZhbHVhdGVDb25pY0xvY2soKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaFByb2JlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucHJvYmVBY3RpdmUgfHwgdGhpcy5jb25zdGVsbGF0aW9uVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IGx2bCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMucHJvYmVQYXRoID0gYnVpbGRQcm9iZVRyYWplY3RvcnkodGhpcy5wYXJhbXMsIGx2bC5oeXBlcmJvbGFCcmFuY2ggPz8gMSk7XG4gICAgaWYgKHRoaXMucHJvYmVQYXRoLmxlbmd0aCA8IDIpIHJldHVybjtcblxuICAgIHRoaXMucHJvYmVBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMucHJvYmVJZHggPSAwO1xuICAgIHRoaXMucHJvYmVUcmFpbCA9IFtdO1xuICAgIHRoaXMuYXN0ZXJvaWRzSGl0VGhpc1J1biA9IDA7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9vbnMpIG0uaGl0ID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMuYXN0ZXJvaWRzKSBhLmhpdCA9IGZhbHNlO1xuXG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLm1hdGhUb1NjcmVlbih0aGlzLnByb2JlUGF0aFswXS54LCB0aGlzLnByb2JlUGF0aFswXS55KTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHN0YXJ0LngsIHN0YXJ0LnkpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnbGF1bmNoJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEsIGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNhdmVTbmFwc2hvdCgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGN1cnJlbnRMZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBjbGVhcmVkTGV2ZWxzOiBbLi4udGhpcy5jbGVhcmVkTGV2ZWxzXSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsdmwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbElkOiBsdmwuaWQsXG4gICAgICBsZXZlbE5hbWU6IGx2bC5uYW1lLFxuICAgICAgY29uaWNUeXBlOiBsdmwuY29uaWNUeXBlLFxuICAgICAgZXF1YXRpb25NYXRjaGVkOiB0aGlzLmVxdWF0aW9uTWF0Y2hlZCxcbiAgICAgIHByb2JlQWN0aXZlOiB0aGlzLnByb2JlQWN0aXZlLFxuICAgICAgbW9vbnNIaXQ6IHRoaXMubW9vbnMuZmlsdGVyKChtKSA9PiBtLmhpdCkubGVuZ3RoLFxuICAgICAgbW9vbnNUb3RhbDogdGhpcy5tb29ucy5sZW5ndGgsXG4gICAgICBhc3Rlcm9pZHNIaXQ6IHRoaXMuYXN0ZXJvaWRzSGl0VGhpc1J1bixcbiAgICAgIHBhcmFtczogeyAuLi50aGlzLnBhcmFtcyB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSh0aGlzLmdldFN0YXRlU25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlQ29uaWNMb2NrKHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5lcXVhdGlvbk1hdGNoZWQgPSBpc0VxdWF0aW9uTWF0Y2hlZCh0aGlzLnBhcmFtcywgbHZsLnRhcmdldCk7XG4gICAgaWYgKHRoaXMuZXF1YXRpb25NYXRjaGVkICYmICF0aGlzLndhc01hdGNoZWQgJiYgIXNpbGVudCkge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnbG9jaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgfVxuICAgIHRoaXMud2FzTWF0Y2hlZCA9IHRoaXMuZXF1YXRpb25NYXRjaGVkO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkTGV2ZWxFbnRpdGllcyhsdmw6IExldmVsRGVmKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9vbnMpIHtcbiAgICAgIG0uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIG0uaGFsby5kZXN0cm95KCk7XG4gICAgICBtLnRleHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hc3Rlcm9pZHMpIHtcbiAgICAgIGEuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5tb29ucyA9IFtdO1xuICAgIHRoaXMuYXN0ZXJvaWRzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IG1kIG9mIGx2bC5tb29ucykge1xuICAgICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoMCwgMCwgMjIsIDB4NmZlM2Y1LCAwLjE0KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDZmZTNmNSwgMC43NSlcbiAgICAgICAgLnNldERlcHRoKDcpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RhcmdldF9tb29uJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg4KTtcbiAgICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBtZC5sYWJlbCA/PyAnTW9vbicsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjY2RlZWZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDkwZDE4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoOSk7XG5cbiAgICAgIHRoaXMubW9vbnMucHVzaCh7XG4gICAgICAgIHg6IG1kLngsXG4gICAgICAgIHk6IG1kLnksXG4gICAgICAgIGxhYmVsOiBtZC5sYWJlbCA/PyAnTW9vbicsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgaGFsbyxcbiAgICAgICAgdGV4dCxcbiAgICAgICAgaGl0OiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYWQgb2YgbHZsLmFzdGVyb2lkcykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICdhc3Rlcm9pZCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIpXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMuYXN0ZXJvaWRzLnB1c2goe1xuICAgICAgICB4OiBhZC54LFxuICAgICAgICB5OiBhZC55LFxuICAgICAgICByYWRpdXM6IGFkLnJhZGl1cyxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBoaXQ6IGZhbHNlLFxuICAgICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgPiAwLjUgPyAxIDogLTEpICogKDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNEeW5hbWljU3ByaXRlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGFyYW1zKSByZXR1cm47XG5cbiAgICBjb25zdCBwaW5TaXplID0gY2xhbXAodGhpcy51bml0UHggKiAwLjc4LCAyOCwgNDYpO1xuICAgIGNvbnN0IG1vb25TaXplID0gY2xhbXAodGhpcy51bml0UHggKiAwLjg4LCAzMCwgNTApO1xuICAgIGNvbnN0IGFzdFNpemUgPSBjbGFtcCh0aGlzLnVuaXRQeCAqIDAuNzIsIDI0LCA0Mik7XG4gICAgY29uc3QgcHJvYmVTaXplID0gY2xhbXAodGhpcy51bml0UHggKiAwLjgyLCAyOCwgNDYpO1xuICAgIGNvbnN0IHJpbmdTaXplID0gY2xhbXAodGhpcy51bml0UHggKiAzLjEsIDExMCwgMjEwKTtcblxuICAgIC8vIENlbnRlciBhc3Ryb2xhYmUgb24gKGgsIGspXG4gICAgY29uc3QgY2VudGVyUHQgPSB0aGlzLm1hdGhUb1NjcmVlbih0aGlzLnBhcmFtcy5oLCB0aGlzLnBhcmFtcy5rKTtcbiAgICB0aGlzLmFzdHJvbGFiZVNwcml0ZS5zZXRQb3NpdGlvbihjZW50ZXJQdC54LCBjZW50ZXJQdC55KTtcbiAgICB0aGlzLmFzdHJvbGFiZVNwcml0ZS5zZXREaXNwbGF5U2l6ZShyaW5nU2l6ZSwgcmluZ1NpemUpO1xuXG4gICAgLy8gRm9jaSBwaW5zXG4gICAgY29uc3QgZm9jaSA9IGdldEZvY2kodGhpcy5wYXJhbXMpO1xuICAgIGlmIChmb2NpWzBdKSB7XG4gICAgICBjb25zdCBwMSA9IHRoaXMubWF0aFRvU2NyZWVuKGZvY2lbMF0ueCwgZm9jaVswXS55KTtcbiAgICAgIHRoaXMuZm9jdXNQaW4xLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24ocDEueCwgcDEueSkuc2V0RGlzcGxheVNpemUocGluU2l6ZSwgcGluU2l6ZSk7XG4gICAgICB0aGlzLmZvY3VzTGFiZWwxXG4gICAgICAgIC5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpXG4gICAgICAgIC5zZXRQb3NpdGlvbihwMS54LCBwMS55ICsgcGluU2l6ZSAqIDAuNTIpXG4gICAgICAgIC5zZXRUZXh0KGZvY2kubGVuZ3RoID09PSAxID8gYEYgKCR7Zm9jaVswXS54fSwgJHtmb2NpWzBdLnl9KWAgOiAnRlx1MjA4MScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZvY3VzUGluMS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZm9jdXNMYWJlbDEuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKGZvY2lbMV0pIHtcbiAgICAgIGNvbnN0IHAyID0gdGhpcy5tYXRoVG9TY3JlZW4oZm9jaVsxXS54LCBmb2NpWzFdLnkpO1xuICAgICAgdGhpcy5mb2N1c1BpbjIuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwMi54LCBwMi55KS5zZXREaXNwbGF5U2l6ZShwaW5TaXplLCBwaW5TaXplKTtcbiAgICAgIHRoaXMuZm9jdXNMYWJlbDJcbiAgICAgICAgLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJylcbiAgICAgICAgLnNldFBvc2l0aW9uKHAyLngsIHAyLnkgKyBwaW5TaXplICogMC41MilcbiAgICAgICAgLnNldFRleHQoJ0ZcdTIwODInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb2N1c1BpbjIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmZvY3VzTGFiZWwyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFZlcnRleCAvIEF1eCBsYWJlbHNcbiAgICBpZiAodGhpcy5wYXJhbXMudHlwZSA9PT0gJ2VsbGlwc2UnIHx8IHRoaXMucGFyYW1zLnR5cGUgPT09ICdoeXBlcmJvbGEnKSB7XG4gICAgICBjb25zdCB2aCA9IGdldFZlcnRleEhhbmRsZSh0aGlzLnBhcmFtcyk7XG4gICAgICBjb25zdCB2cCA9IHRoaXMubWF0aFRvU2NyZWVuKHZoLngsIHZoLnkpO1xuICAgICAgdGhpcy52ZXJ0ZXhMYWJlbFxuICAgICAgICAuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKVxuICAgICAgICAuc2V0UG9zaXRpb24odnAueCwgdnAueSArIDE0KVxuICAgICAgICAuc2V0VGV4dCgnVicpO1xuXG4gICAgICBpZiAodGhpcy5wYXJhbXMudHlwZSA9PT0gJ2h5cGVyYm9sYScpIHtcbiAgICAgICAgY29uc3QgYWggPSBnZXRBc3ltcHRvdGVIYW5kbGUodGhpcy5wYXJhbXMpO1xuICAgICAgICBjb25zdCBhcCA9IHRoaXMubWF0aFRvU2NyZWVuKGFoLngsIGFoLnkpO1xuICAgICAgICB0aGlzLmF1eExhYmVsXG4gICAgICAgICAgLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJylcbiAgICAgICAgICAuc2V0UG9zaXRpb24oYXAueCwgYXAueSArIDE0KVxuICAgICAgICAgIC5zZXRUZXh0KCdBJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1eExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBkaCA9IGdldERpcmVjdHJpeEhhbmRsZSh0aGlzLnBhcmFtcyk7XG4gICAgICBjb25zdCBkcCA9IHRoaXMubWF0aFRvU2NyZWVuKGRoLngsIGRoLnkpO1xuICAgICAgdGhpcy52ZXJ0ZXhMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYXV4TGFiZWxcbiAgICAgICAgLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJylcbiAgICAgICAgLnNldFBvc2l0aW9uKGRwLngsIGRwLnkgKyAxNClcbiAgICAgICAgLnNldFRleHQoJ0RpcmVjdHJpeCcpO1xuICAgIH1cblxuICAgIC8vIE1vb25zXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9vbnMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLm1hdGhUb1NjcmVlbihtLngsIG0ueSk7XG4gICAgICBtLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSkuc2V0RGlzcGxheVNpemUobW9vblNpemUsIG1vb25TaXplKTtcbiAgICAgIG0uaGFsby5zZXRQb3NpdGlvbihwLngsIHAueSkuc2V0UmFkaXVzKG1vb25TaXplICogMC42Mik7XG4gICAgICBtLnRleHRcbiAgICAgICAgLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJylcbiAgICAgICAgLnNldFBvc2l0aW9uKHAueCwgcC55ICsgbW9vblNpemUgKiAwLjU2KTtcbiAgICB9XG5cbiAgICAvLyBBc3Rlcm9pZHNcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hc3Rlcm9pZHMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLm1hdGhUb1NjcmVlbihhLngsIGEueSk7XG4gICAgICBhLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSkuc2V0RGlzcGxheVNpemUoYXN0U2l6ZSwgYXN0U2l6ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXREaXNwbGF5U2l6ZShwcm9iZVNpemUsIHByb2JlU2l6ZSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBsaXZlIG1vdGlvbiBvbiB0aXRsZSBzY3JlZW4gKG9yYml0aW5nIGFzdHJvbGFiZSArIGJyZWF0aGluZyBjdXJ2ZSlcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYXN0cm9sYWJlU3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4yNTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU21vb3RoIGJyYXNzIGFzdHJvbGFiZSByb3RhdGlvbiB0b3dhcmQgdGFyZ2V0IGF4aXNcbiAgICAgIGNvbnN0IGRpZmYgPSBQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKHRoaXMuYXN0cm9sYWJlVGFyZ2V0QW5nbGUgLSB0aGlzLmFzdHJvbGFiZVNwcml0ZS5yb3RhdGlvbik7XG4gICAgICB0aGlzLmFzdHJvbGFiZVNwcml0ZS5yb3RhdGlvbiArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiA4KTtcbiAgICB9XG5cbiAgICAvLyBSb3RhdGUgbWlub3IgYXN0ZXJvaWRzIGdlbnRseVxuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFzdGVyb2lkcykge1xuICAgICAgYS5zcHJpdGUucm90YXRpb24gKz0gYS5yb3RTcGVlZCAqIGR0O1xuICAgIH1cblxuICAgIC8vIFB1bHNlIG1vb25zXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4yKSAqIDAuMDg7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW9vbnMpIHtcbiAgICAgIG0uaGFsby5zZXRTY2FsZShtLmhpdCA/IDEuMjUgOiBwdWxzZSk7XG4gICAgICBtLmhhbG8uc2V0U3Ryb2tlU3R5bGUobS5oaXQgPyAyLjUgOiAxLjUsIG0uaGl0ID8gMHg2ZWU3YjcgOiAweDZmZTNmNSwgbS5oaXQgPyAwLjk1IDogMC43Mik7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG5cbiAgICAvLyBBZHZhbmNlIHByb2JlIGFsb25nIHRyYWplY3RvcnlcbiAgICBpZiAodGhpcy5wcm9iZUFjdGl2ZSkge1xuICAgICAgY29uc3Qgc3RlcHNQZXJTZWMgPSA2ODtcbiAgICAgIHRoaXMucHJvYmVJZHggKz0gc3RlcHNQZXJTZWMgKiBkdDtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGguZmxvb3IodGhpcy5wcm9iZUlkeCk7XG5cbiAgICAgIGlmIChpZHggPj0gdGhpcy5wcm9iZVBhdGgubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLmZpbmlzaFByb2JlRmxpZ2h0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBmcmFjID0gdGhpcy5wcm9iZUlkeCAtIGlkeDtcbiAgICAgICAgY29uc3QgcDAgPSB0aGlzLnByb2JlUGF0aFtpZHhdO1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMucHJvYmVQYXRoW2lkeCArIDFdO1xuICAgICAgICBjb25zdCBjdXI6IFZlYzIgPSB7XG4gICAgICAgICAgeDogcDAueCArIChwMS54IC0gcDAueCkgKiBmcmFjLFxuICAgICAgICAgIHk6IHAwLnkgKyAocDEueSAtIHAwLnkpICogZnJhYyxcbiAgICAgICAgfTtcbiAgICAgICAgY29uc3Qgc3AgPSB0aGlzLm1hdGhUb1NjcmVlbihjdXIueCwgY3VyLnkpO1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoLShwMS55IC0gcDAueSksIHAxLnggLSBwMC54KTtcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRQb3NpdGlvbihzcC54LCBzcC55KS5zZXRSb3RhdGlvbihhbmdsZSk7XG5cbiAgICAgICAgdGhpcy5wcm9iZVRyYWlsLnB1c2goY3VyKTtcbiAgICAgICAgaWYgKHRoaXMucHJvYmVUcmFpbC5sZW5ndGggPiAzNikgdGhpcy5wcm9iZVRyYWlsLnNoaWZ0KCk7XG5cbiAgICAgICAgdGhpcy5jaGVja1Byb2JlQ29sbGlzaW9ucyhjdXIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbnN0ZWxsYXRpb24gZmxhc2ggY2VsZWJyYXRpb24gY291bnRkb3duXG4gICAgaWYgKHRoaXMuY29uc3RlbGxhdGlvblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jb25zdGVsbGF0aW9uVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5jb25zdGVsbGF0aW9uVGltZXIgPD0gMCAmJiB0aGlzLnBlbmRpbmdDb21wbGV0ZSkge1xuICAgICAgICB0aGlzLnBlbmRpbmdDb21wbGV0ZSA9IGZhbHNlO1xuICAgICAgICBjb25zdCBsdmwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICAgICAgY29uc3QgaXNGaW5hbCA9IHRoaXMubGV2ZWxJbmRleCA9PT0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gaXNGaW5hbCA/ICd2aWN0b3J5JyA6ICdsZXZlbGNvbXBsZXRlJztcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uTGV2ZWxDb21wbGV0ZShcbiAgICAgICAgICBsdmwsXG4gICAgICAgICAgdGhpcy5wZW5kaW5nT3JiaXRCb251cyxcbiAgICAgICAgICB0aGlzLnBlbmRpbmdFcUJvbnVzLFxuICAgICAgICAgIHRoaXMuc2NvcmUsXG4gICAgICAgICAgaXNGaW5hbFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy5saWZlIC09IGR0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIHNjb3JlIHRleHRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdTY29yZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZzID0gdGhpcy5mbG9hdGluZ1Njb3Jlc1tpXTtcbiAgICAgIGZzLnRleHQueSArPSBmcy52eSAqIGR0O1xuICAgICAgZnMubGlmZSAtPSBkdDtcbiAgICAgIGZzLnRleHQuc2V0QWxwaGEoY2xhbXAoZnMubGlmZSAvIDAuODUsIDAsIDEpKTtcbiAgICAgIGlmIChmcy5saWZlIDw9IDApIHtcbiAgICAgICAgZnMudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdTY29yZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3luY0R5bmFtaWNTcHJpdGVzKCk7XG4gICAgdGhpcy5yZW5kZXJDb25pY0FuZEd1aWRlcygpO1xuICAgIHRoaXMucmVuZGVyRnhBbmRDb25zdGVsbGF0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0KTtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPD0gMCkge1xuICAgICAgLy8gQnV0dG9uIEEgKDApIC0+IExhdW5jaCBwcm9iZVxuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMubGF1bmNoUHJvYmUoKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCkge1xuICAgICAgICAvLyBCdXR0b24gWCAoMikgLT4gUm90YXRlIGFzdHJvbGFiZVxuICAgICAgICB0aGlzLnJvdGF0ZUFzdHJvbGFiZSgpO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMztcbiAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpIHtcbiAgICAgICAgLy8gQnV0dG9uIEIgKDEpIC0+IFJlc2V0IHBpbnNcbiAgICAgICAgdGhpcy5yZXNldExldmVsUGlucygpO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrUHJvYmVDb2xsaXNpb25zKHBvczogVmVjMik6IHZvaWQge1xuICAgIC8vIENoZWNrIHRhcmdldCBtb29uc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vb25zKSB7XG4gICAgICBpZiAobS5oaXQpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguaHlwb3QocG9zLnggLSBtLngsIHBvcy55IC0gbS55KSA8PSAwLjc4KSB7XG4gICAgICAgIG0uaGl0ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnbW9vbicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgICBjb25zdCBzcCA9IHRoaXMubWF0aFRvU2NyZWVuKG0ueCwgbS55KTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhzcC54LCBzcC55LCAweDZlZTdiNywgMTgpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHNwLngsIHNwLnkgLSAxOCwgJ0lOVEVSQ0VQVCEnLCAnIzZlZTdiNycpO1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIG1pbm9yIGFzdGVyb2lkcyAoYm9udXMgcG9pbnRzISlcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hc3Rlcm9pZHMpIHtcbiAgICAgIGlmIChhLmhpdCkgY29udGludWU7XG4gICAgICBpZiAoTWF0aC5oeXBvdChwb3MueCAtIGEueCwgcG9zLnkgLSBhLnkpIDw9IGEucmFkaXVzICsgMC4zNikge1xuICAgICAgICBhLmhpdCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXN0ZXJvaWRzSGl0VGhpc1J1bisrO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2FzdGVyb2lkJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgICAgY29uc3Qgc3AgPSB0aGlzLm1hdGhUb1NjcmVlbihhLngsIGEueSk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3Moc3AueCwgc3AueSwgMHhmNGQyODQsIDE0KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzcC54LCBzcC55IC0gMTYsICcrMTUwIEFTVEVST0lEJywgJyNmNGQyODQnKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFByb2JlRmxpZ2h0KCk6IHZvaWQge1xuICAgIHRoaXMucHJvYmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgYWxsTW9vbnNIaXQgPSB0aGlzLm1vb25zLmV2ZXJ5KChtKSA9PiBtLmhpdCk7XG4gICAgaWYgKGFsbE1vb25zSGl0KSB7XG4gICAgICBjb25zdCBsdmwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICAgIGNvbnN0IG9yYml0Qm9udXMgPSA1MDA7XG4gICAgICBjb25zdCBlcUJvbnVzID0gdGhpcy5lcXVhdGlvbk1hdGNoZWQgPyAyNTAgOiAwO1xuICAgICAgdGhpcy5zY29yZSArPSBvcmJpdEJvbnVzICsgZXFCb251cztcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgaWYgKCF0aGlzLmNsZWFyZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKSkge1xuICAgICAgICB0aGlzLmNsZWFyZWRMZXZlbHMucHVzaChsdmwuaWQpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnBlbmRpbmdPcmJpdEJvbnVzID0gb3JiaXRCb251cztcbiAgICAgIHRoaXMucGVuZGluZ0VxQm9udXMgPSBlcUJvbnVzO1xuICAgICAgdGhpcy5jb25zdGVsbGF0aW9uVGltZXIgPSB0aGlzLmNvbnN0ZWxsYXRpb25EdXJhdGlvbjtcbiAgICAgIHRoaXMucGVuZGluZ0NvbXBsZXRlID0gdHJ1ZTtcblxuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY29uc3RlbGxhdGlvbicsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb29ucykge1xuICAgICAgICBjb25zdCBzcCA9IHRoaXMubWF0aFRvU2NyZWVuKG0ueCwgbS55KTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhzcC54LCBzcC55LCAweGY0ZDI4NCwgMjIpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnbWlzcycsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgICBjb25zdCBib251c01zZyA9XG4gICAgICAgIHRoaXMuYXN0ZXJvaWRzSGl0VGhpc1J1biA+IDBcbiAgICAgICAgICA/IGAgKCske3RoaXMuYXN0ZXJvaWRzSGl0VGhpc1J1biAqIDE1MH0gYXN0ZXJvaWQgYm9udXMhKWBcbiAgICAgICAgICA6ICcnO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdHVzTWVzc2FnZShcbiAgICAgICAgYFByb2JlIG1pc3NlZCB0YXJnZXQgbW9vbiR7Ym9udXNNc2d9IFx1MjAxNCBhZGp1c3QgZm9jaSBvciBoYW5kbGVzIGFuZCByZWxhdW5jaC5gXG4gICAgICApO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHN4OiBudW1iZXIsIHN5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gNDUgKyBNYXRoLnJhbmRvbSgpICogMTE1O1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHg6IHN4LFxuICAgICAgICB5OiBzeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDAuOCxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dChzeDogbnVtYmVyLCBzeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChzeCwgc3ksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDkwZDE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuZmxvYXRpbmdTY29yZXMucHVzaCh7IHRleHQsIHZ5OiAtMzQsIGxpZmU6IDAuOTUgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbmljQW5kR3VpZGVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJ2ZUdmeCB8fCAhdGhpcy5wcm9vZkdmeCB8fCAhdGhpcy5wYXJhbXMpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5jdXJ2ZUdmeDtcbiAgICBjb25zdCBwZyA9IHRoaXMucHJvb2ZHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIHBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBwID0gdGhpcy5wYXJhbXM7XG4gICAgY29uc3QgYnJhbmNoZXMgPSBzYW1wbGVDb25pY0JyYW5jaGVzKHAsIDE2MCk7XG4gICAgY29uc3QgY29yZUNvbG9yID0gdGhpcy5lcXVhdGlvbk1hdGNoZWQgPyAweDZlZTdiNyA6IDB4NmZlM2Y1O1xuICAgIGNvbnN0IGdsb3dDb2xvciA9IHRoaXMuZXF1YXRpb25NYXRjaGVkID8gMHgzNGQzOTkgOiAweDM4YmRmODtcblxuICAgIC8vIDEuIEFzeW1wdG90ZXMgKGh5cGVyYm9sYSkgb3IgRGlyZWN0cml4IChwYXJhYm9sYSlcbiAgICBpZiAocC50eXBlID09PSAnaHlwZXJib2xhJykge1xuICAgICAgY29uc3Qgc2xvcGUgPSBwLm9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcgPyBwLmIgLyBwLmEgOiBwLmEgLyBwLmI7XG4gICAgICBjb25zdCBzcGFuID0gMTQ7XG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKFxuICAgICAgICBnLFxuICAgICAgICB0aGlzLm1hdGhUb1NjcmVlbihwLmggLSBzcGFuLCBwLmsgLSBzbG9wZSAqIHNwYW4pLFxuICAgICAgICB0aGlzLm1hdGhUb1NjcmVlbihwLmggKyBzcGFuLCBwLmsgKyBzbG9wZSAqIHNwYW4pLFxuICAgICAgICAweGQ0YTY1MyxcbiAgICAgICAgMC40OCxcbiAgICAgICAgMTAsXG4gICAgICAgIDdcbiAgICAgICk7XG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKFxuICAgICAgICBnLFxuICAgICAgICB0aGlzLm1hdGhUb1NjcmVlbihwLmggLSBzcGFuLCBwLmsgKyBzbG9wZSAqIHNwYW4pLFxuICAgICAgICB0aGlzLm1hdGhUb1NjcmVlbihwLmggKyBzcGFuLCBwLmsgLSBzbG9wZSAqIHNwYW4pLFxuICAgICAgICAweGQ0YTY1MyxcbiAgICAgICAgMC40OCxcbiAgICAgICAgMTAsXG4gICAgICAgIDdcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChwLnR5cGUgPT09ICdwYXJhYm9sYScpIHtcbiAgICAgIGNvbnN0IGRpclZhbCA9IGdldERpcmVjdHJpeFZhbHVlKHApO1xuICAgICAgaWYgKHAub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJykge1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKFxuICAgICAgICAgIGcsXG4gICAgICAgICAgdGhpcy5tYXRoVG9TY3JlZW4oZGlyVmFsLCAtR1JJRF9IQUxGX0ggLSAxKSxcbiAgICAgICAgICB0aGlzLm1hdGhUb1NjcmVlbihkaXJWYWwsIEdSSURfSEFMRl9IICsgMSksXG4gICAgICAgICAgMHhmNGQyODQsXG4gICAgICAgICAgMC43OCxcbiAgICAgICAgICAxMixcbiAgICAgICAgICA3XG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKFxuICAgICAgICAgIGcsXG4gICAgICAgICAgdGhpcy5tYXRoVG9TY3JlZW4oLUdSSURfSEFMRl9XIC0gMSwgZGlyVmFsKSxcbiAgICAgICAgICB0aGlzLm1hdGhUb1NjcmVlbihHUklEX0hBTEZfVyArIDEsIGRpclZhbCksXG4gICAgICAgICAgMHhmNGQyODQsXG4gICAgICAgICAgMC43OCxcbiAgICAgICAgICAxMixcbiAgICAgICAgICA3XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gTHVtaW5vdXMgbXVsdGktcGFzcyBjb25pYyBjdXJ2ZVxuICAgIGZvciAoY29uc3QgYnJhbmNoIG9mIGJyYW5jaGVzKSB7XG4gICAgICBpZiAoYnJhbmNoLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuICAgICAgLy8gT3V0ZXIgc29mdCBibG9vbVxuICAgICAgZy5saW5lU3R5bGUoOCwgZ2xvd0NvbG9yLCAwLjE4KTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUoZywgYnJhbmNoKTtcbiAgICAgIC8vIE1pZCBzaGltbWVyXG4gICAgICBnLmxpbmVTdHlsZSg0LCBnbG93Q29sb3IsIDAuNDIpO1xuICAgICAgdGhpcy5zdHJva2VQb2x5bGluZShnLCBicmFuY2gpO1xuICAgICAgLy8gQ3Jpc3AgbHVtaW5vdXMgY29yZVxuICAgICAgZy5saW5lU3R5bGUoMi4yLCBjb3JlQ29sb3IsIDAuOTYpO1xuICAgICAgdGhpcy5zdHJva2VQb2x5bGluZShnLCBicmFuY2gpO1xuICAgIH1cblxuICAgIC8vIDMuIEdlb21ldHJpYyBkaXN0YW5jZS1wcm9vZiBsaW5lcyAoZDEsIGQyIG9yIGRfRiwgZF9EKSB0byBhbiBhbmltYXRlZCBwb2ludCBvbiB0aGUgY3VydmVcbiAgICBjb25zdCBzYW1wbGVCcmFuY2ggPSBicmFuY2hlc1swXTtcbiAgICBpZiAoc2FtcGxlQnJhbmNoICYmIHNhbXBsZUJyYW5jaC5sZW5ndGggPiA0KSB7XG4gICAgICBjb25zdCBzYW1wbGVJZHggPSB0aGlzLnByb2JlQWN0aXZlXG4gICAgICAgID8gY2xhbXAoTWF0aC5mbG9vcih0aGlzLnByb2JlSWR4KSwgMCwgdGhpcy5wcm9iZVBhdGgubGVuZ3RoIC0gMSlcbiAgICAgICAgOiBNYXRoLmZsb29yKCgodGhpcy5lbGFwc2VkICogMC4xNikgJSAxKSAqIChzYW1wbGVCcmFuY2gubGVuZ3RoIC0gMSkpO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnByb2JlQWN0aXZlID8gdGhpcy5wcm9iZVBhdGhbc2FtcGxlSWR4XSA6IHNhbXBsZUJyYW5jaFtzYW1wbGVJZHhdO1xuICAgICAgaWYgKHB0KSB7XG4gICAgICAgIGNvbnN0IHNwID0gdGhpcy5tYXRoVG9TY3JlZW4ocHQueCwgcHQueSk7XG4gICAgICAgIGNvbnN0IGZvY2kgPSBnZXRGb2NpKHApO1xuXG4gICAgICAgIHBnLmxpbmVTdHlsZSgxLjQsIDB4ZjRkMjg0LCAwLjU1KTtcbiAgICAgICAgZm9yIChjb25zdCBmIG9mIGZvY2kpIHtcbiAgICAgICAgICBjb25zdCBmcCA9IHRoaXMubWF0aFRvU2NyZWVuKGYueCwgZi55KTtcbiAgICAgICAgICBwZy5saW5lQmV0d2VlbihmcC54LCBmcC55LCBzcC54LCBzcC55KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChwLnR5cGUgPT09ICdwYXJhYm9sYScpIHtcbiAgICAgICAgICBjb25zdCBkaXJWYWwgPSBnZXREaXJlY3RyaXhWYWx1ZShwKTtcbiAgICAgICAgICBjb25zdCBwcm9qID1cbiAgICAgICAgICAgIHAub3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJ1xuICAgICAgICAgICAgICA/IHRoaXMubWF0aFRvU2NyZWVuKGRpclZhbCwgcHQueSlcbiAgICAgICAgICAgICAgOiB0aGlzLm1hdGhUb1NjcmVlbihwdC54LCBkaXJWYWwpO1xuICAgICAgICAgIHBnLmxpbmVTdHlsZSgxLjQsIDB4NmZlM2Y1LCAwLjYpO1xuICAgICAgICAgIHBnLmxpbmVCZXR3ZWVuKHNwLngsIHNwLnksIHByb2oueCwgcHJvai55KTtcbiAgICAgICAgICBwZy5maWxsU3R5bGUoMHg2ZmUzZjUsIDAuOSk7XG4gICAgICAgICAgcGcuZmlsbENpcmNsZShwcm9qLngsIHByb2oueSwgMy41KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEdsb3dpbmcgdHJhY2VyIGJlYWQgb24gY3VydmVcbiAgICAgICAgaWYgKCF0aGlzLnByb2JlQWN0aXZlKSB7XG4gICAgICAgICAgcGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgICAgIHBnLmZpbGxDaXJjbGUoc3AueCwgc3AueSwgNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBEcmFnZ2FibGUgaW50ZXJhY3RpdmUgaGFuZGxlcyAoQ2VudGVyLCBWZXJ0ZXgsIEFzeW1wdG90ZSAvIERpcmVjdHJpeClcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgY3AgPSB0aGlzLm1hdGhUb1NjcmVlbihwLmgsIHAuayk7XG4gICAgICAvLyBDZW50ZXIgLyBWZXJ0ZXggaGFuZGxlXG4gICAgICBwZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuODUpO1xuICAgICAgcGcubGluZVN0eWxlKDIsIDB4ZDRhNjUzLCAwLjkpO1xuICAgICAgcGcuZmlsbENpcmNsZShjcC54LCBjcC55LCA5KTtcbiAgICAgIHBnLnN0cm9rZUNpcmNsZShjcC54LCBjcC55LCA5KTtcbiAgICAgIHBnLmxpbmVTdHlsZSgxLjUsIDB4ZjRkMjg0LCAwLjkpO1xuICAgICAgcGcubGluZUJldHdlZW4oY3AueCAtIDUsIGNwLnksIGNwLnggKyA1LCBjcC55KTtcbiAgICAgIHBnLmxpbmVCZXR3ZWVuKGNwLngsIGNwLnkgLSA1LCBjcC54LCBjcC55ICsgNSk7XG5cbiAgICAgIGlmIChwLnR5cGUgPT09ICdlbGxpcHNlJyB8fCBwLnR5cGUgPT09ICdoeXBlcmJvbGEnKSB7XG4gICAgICAgIGNvbnN0IHZwID0gdGhpcy5tYXRoVG9TY3JlZW4oZ2V0VmVydGV4SGFuZGxlKHApLngsIGdldFZlcnRleEhhbmRsZShwKS55KTtcbiAgICAgICAgcGcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjkpO1xuICAgICAgICBwZy5saW5lU3R5bGUoMi4yLCAweDZmZTNmNSwgMSk7XG4gICAgICAgIHBnLmZpbGxDaXJjbGUodnAueCwgdnAueSwgOS41KTtcbiAgICAgICAgcGcuc3Ryb2tlQ2lyY2xlKHZwLngsIHZwLnksIDkuNSk7XG4gICAgICAgIHBnLmZpbGxTdHlsZSgweDZmZTNmNSwgMSk7XG4gICAgICAgIHBnLmZpbGxDaXJjbGUodnAueCwgdnAueSwgMy41KTtcblxuICAgICAgICBpZiAocC50eXBlID09PSAnaHlwZXJib2xhJykge1xuICAgICAgICAgIGNvbnN0IGFwID0gdGhpcy5tYXRoVG9TY3JlZW4oZ2V0QXN5bXB0b3RlSGFuZGxlKHApLngsIGdldEFzeW1wdG90ZUhhbmRsZShwKS55KTtcbiAgICAgICAgICBwZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOSk7XG4gICAgICAgICAgcGcubGluZVN0eWxlKDIsIDB4ZjRkMjg0LCAxKTtcbiAgICAgICAgICBwZy5maWxsQ2lyY2xlKGFwLngsIGFwLnksIDguNSk7XG4gICAgICAgICAgcGcuc3Ryb2tlQ2lyY2xlKGFwLngsIGFwLnksIDguNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGRwID0gdGhpcy5tYXRoVG9TY3JlZW4oZ2V0RGlyZWN0cml4SGFuZGxlKHApLngsIGdldERpcmVjdHJpeEhhbmRsZShwKS55KTtcbiAgICAgICAgcGcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjkyKTtcbiAgICAgICAgcGcubGluZVN0eWxlKDIuMiwgMHhmNGQyODQsIDEpO1xuICAgICAgICBwZy5maWxsUm91bmRlZFJlY3QoZHAueCAtIDEwLCBkcC55IC0gMTAsIDIwLCAyMCwgNCk7XG4gICAgICAgIHBnLnN0cm9rZVJvdW5kZWRSZWN0KGRwLnggLSAxMCwgZHAueSAtIDEwLCAyMCwgMjAsIDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnhBbmRDb25zdGVsbGF0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFByb2JlIGx1bWlub3VzIHN0YXJkdXN0IHRyYWlsXG4gICAgaWYgKHRoaXMucHJvYmVBY3RpdmUgJiYgdGhpcy5wcm9iZVRyYWlsLmxlbmd0aCA+IDEpIHtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy5wcm9iZVRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gdGhpcy5wcm9iZVRyYWlsLmxlbmd0aDtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMubWF0aFRvU2NyZWVuKHRoaXMucHJvYmVUcmFpbFtpIC0gMV0ueCwgdGhpcy5wcm9iZVRyYWlsW2kgLSAxXS55KTtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMubWF0aFRvU2NyZWVuKHRoaXMucHJvYmVUcmFpbFtpXS54LCB0aGlzLnByb2JlVHJhaWxbaV0ueSk7XG4gICAgICAgIGcubGluZVN0eWxlKDQgKiB0LCAweGY0ZDI4NCwgMC43MiAqIHQpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGEueCwgYS55LCBiLngsIGIueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3BhcmtzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IGNsYW1wKHMubGlmZSAvIHMubWF4TGlmZSwgMCwgMSk7XG4gICAgICBnLmZpbGxTdHlsZShzLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG5cbiAgICAvLyBDb25zdGVsbGF0aW9uIEZsYXNoOiBzdGFyIGxpbmVzIGNvbm5lY3RpbmcgZm9jaSwgdmVydGljZXMsIGFuZCBtb29ucyFcbiAgICBpZiAodGhpcy5jb25zdGVsbGF0aW9uVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IDEgLSB0aGlzLmNvbnN0ZWxsYXRpb25UaW1lciAvIHRoaXMuY29uc3RlbGxhdGlvbkR1cmF0aW9uO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbihjbGFtcChwcm9ncmVzcywgMCwgMSkgKiBNYXRoLlBJKTtcbiAgICAgIGNvbnN0IG5vZGVzOiBWZWMyW10gPSBbXG4gICAgICAgIC4uLmdldEZvY2kodGhpcy5wYXJhbXMpLFxuICAgICAgICAuLi5nZXRWZXJ0aWNlcyh0aGlzLnBhcmFtcyksXG4gICAgICAgIC4uLnRoaXMubW9vbnMubWFwKChtKSA9PiAoeyB4OiBtLngsIHk6IG0ueSB9KSksXG4gICAgICBdLm1hcCgocHQpID0+IHRoaXMubWF0aFRvU2NyZWVuKHB0LngsIHB0LnkpKTtcblxuICAgICAgLy8gRHJhdyBsdW1pbm91cyBjb25zdGVsbGF0aW9uIGxpbmVzXG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4ZmZmMGIzLCBhbHBoYSAqIDAuOTIpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBub2Rlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gbm9kZXNbaV07XG4gICAgICAgIGNvbnN0IGIgPSBub2Rlc1soaSArIDEpICUgbm9kZXMubGVuZ3RoXTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgICAgfVxuICAgICAgLy8gQ3Jvc3Mgc3RhciBsaW5lcyBmcm9tIGZvY2kgdG8gbW9vbnNcbiAgICAgIGcubGluZVN0eWxlKDEuNCwgMHg2ZWU3YjcsIGFscGhhICogMC43Mik7XG4gICAgICBjb25zdCBmb2NpQ291bnQgPSBnZXRGb2NpKHRoaXMucGFyYW1zKS5sZW5ndGg7XG4gICAgICBmb3IgKGxldCBmID0gMDsgZiA8IGZvY2lDb3VudDsgZisrKSB7XG4gICAgICAgIGZvciAobGV0IGogPSBmb2NpQ291bnQ7IGogPCBub2Rlcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgIGcubGluZUJldHdlZW4obm9kZXNbZl0ueCwgbm9kZXNbZl0ueSwgbm9kZXNbal0ueCwgbm9kZXNbal0ueSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3BhcmtsaW5nIHN0YXIgbm9kZXNcbiAgICAgIGZvciAoY29uc3QgbiBvZiBub2Rlcykge1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgYWxwaGEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUobi54LCBuLnksIDYgKiBhbHBoYSArIDIpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjgsIDB4ZjRkMjg0LCBhbHBoYSk7XG4gICAgICAgIGNvbnN0IHIgPSAxNCAqIGFscGhhO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKG4ueCAtIHIsIG4ueSwgbi54ICsgciwgbi55KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihuLngsIG4ueSAtIHIsIG4ueCwgbi55ICsgcik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VQb2x5bGluZShnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHB0czogVmVjMltdKTogdm9pZCB7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBjb25zdCBmaXJzdCA9IHRoaXMubWF0aFRvU2NyZWVuKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZy5tb3ZlVG8oZmlyc3QueCwgZmlyc3QueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5tYXRoVG9TY3JlZW4ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIGcubGluZVRvKHNwLngsIHNwLnkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZExpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGE6IFZlYzIsXG4gICAgYjogVmVjMixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgZGFzaExlbjogbnVtYmVyLFxuICAgIGdhcExlbjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAobGVuIDwgMSkgcmV0dXJuO1xuICAgIGNvbnN0IHV4ID0gZHggLyBsZW47XG4gICAgY29uc3QgdXkgPSBkeSAvIGxlbjtcbiAgICBnLmxpbmVTdHlsZSgxLjYsIGNvbG9yLCBhbHBoYSk7XG4gICAgbGV0IGQgPSAwO1xuICAgIHdoaWxlIChkIDwgbGVuKSB7XG4gICAgICBjb25zdCBkRW5kID0gTWF0aC5taW4obGVuLCBkICsgZGFzaExlbik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGEueCArIHV4ICogZCwgYS55ICsgdXkgKiBkLCBhLnggKyB1eCAqIGRFbmQsIGEueSArIHV5ICogZEVuZCk7XG4gICAgICBkICs9IGRhc2hMZW4gKyBnYXBMZW47XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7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LFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxLQUFLO0FBQUEsSUFDZixDQUFDO0FBR0QsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFdBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUN4RCxXQUFHLGVBQWU7QUFBQSxNQUNwQixDQUFDO0FBQUEsSUFDSCxDQUFDO0FBR0Q7QUFBQSxNQUNFLE1BQU07QUFDSixjQUFNLE9BQU8sTUFBTSxnQkFBZ0I7QUFDbkMsZUFBTztBQUFBLFVBQ0wsd0JBQXdCO0FBQUEsVUFDeEIsWUFBWSxLQUFLO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsTUFDQSxFQUFFLFlBQVksSUFBTTtBQUFBLElBQ3RCO0FBR0EsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPLE1BQU0saUJBQWlCO0FBQUEsTUFDOUIsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixnQkFBTSxlQUFlLElBQUk7QUFBQSxRQUMzQjtBQUNBLGFBQUssUUFBUSxNQUFNLGlCQUFpQjtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxRQUFRO0FBQ04sYUFBSyxNQUFNLE1BQU0sa0JBQWtCO0FBQUEsTUFDckM7QUFBQSxNQUNBLFNBQVM7QUFDUCxhQUFLLE1BQU0sT0FBTyxrQkFBa0I7QUFBQSxNQUN0QztBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sVUFBVTtBQUNoQixhQUFLLFFBQVEsTUFBTSxpQkFBaUI7QUFBQSxNQUN0QztBQUFBLE1BQ0EsVUFBVSxLQUFhO0FBQ3JCLGNBQU0sVUFBVSxLQUFLLEtBQUs7QUFDMUIsYUFBSyxRQUFRLE1BQU0saUJBQWlCO0FBQUEsTUFDdEM7QUFBQSxNQUNBLGlCQUFpQjtBQUNmLGNBQU0sZUFBZTtBQUNyQixhQUFLLFFBQVEsTUFBTSxpQkFBaUI7QUFBQSxNQUN0QztBQUFBLE1BQ0EsY0FBYztBQUNaLGNBQU0sWUFBWTtBQUNsQixhQUFLLFFBQVEsTUFBTSxpQkFBaUI7QUFBQSxNQUN0QztBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLGNBQU0sZ0JBQWdCO0FBQ3RCLGFBQUssUUFBUSxNQUFNLGlCQUFpQjtBQUFBLE1BQ3RDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAicHRzIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
