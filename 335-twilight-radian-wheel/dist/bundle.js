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

  // ../tmp/pf-build-phaser-shim-AJZicg/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-AJZicg/phaser-global-shim.cjs"(exports, module) {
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
  var TwilightAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    lastTickTime = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "twilight_radian_wheel_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initAndLoad() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/twilight_boardwalk_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    getSfxDest() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const dest = this.manager.sfxGain;
      if (!ctx || !dest || ctx.state !== "running") return null;
      return { ctx, dest };
    }
    /** Subtle brass-ratchet tick when passing a unit-circle stop */
    playWheelTick() {
      const out = this.getSfxDest();
      if (!out) return;
      const now = out.ctx.currentTime;
      if (now - this.lastTickTime < 0.055) return;
      this.lastTickTime = now;
      const osc = out.ctx.createOscillator();
      const gain = out.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.032);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 4e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.036);
      osc.connect(gain);
      gain.connect(out.dest);
      osc.start(now);
      osc.stop(now + 0.04);
    }
    /** Warm crystal chime when the cabin aligns with the target angle */
    playAngleLock() {
      const out = this.getSfxDest();
      if (!out) return;
      const now = out.ctx.currentTime;
      const notes = [587.33, 880];
      notes.forEach((freq, i) => {
        const t = now + i * 0.065;
        const osc = out.ctx.createOscillator();
        const gain = out.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.28);
        osc.connect(gain);
        gain.connect(out.dest);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    /** Crisp coordinate/quadrant chip snap */
    playChipSnap() {
      const out = this.getSfxDest();
      if (!out) return;
      const now = out.ctx.currentTime;
      const osc = out.ctx.createOscillator();
      const gain = out.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.075);
      osc.connect(gain);
      gain.connect(out.dest);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    /** Sparkling docking fanfare scaled to 1, 2, or 3 star reward drops */
    playDockFanfare(rewardCount) {
      const out = this.getSfxDest();
      if (!out) return;
      const now = out.ctx.currentTime;
      const chords = {
        1: [523.25, 659.25, 783.99],
        2: [523.25, 659.25, 783.99, 1046.5],
        3: [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51]
      };
      const notes = chords[rewardCount];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.06;
        const osc = out.ctx.createOscillator();
        const gain = out.ctx.createGain();
        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.42);
        osc.connect(gain);
        gain.connect(out.dest);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }
    /** Gentle descending twilight breeze whoosh on miss/reset */
    playGentleReset() {
      const out = this.getSfxDest();
      if (!out) return;
      const now = out.ctx.currentTime;
      const osc = out.ctx.createOscillator();
      const gain = out.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(195, now + 0.34);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.38);
      osc.connect(gain);
      gain.connect(out.dest);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  };

  // src/scenes/FerrisWheelScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/unitCircle.ts
  var SQRT2_2 = Math.SQRT2 / 2;
  var SQRT3_2 = Math.sqrt(3) / 2;
  var UNIT_CIRCLE_STOPS = [
    {
      id: "0",
      deg: 0,
      rad: 0,
      radLabel: "0",
      degLabel: "0\xB0",
      cosLabel: "1",
      sinLabel: "0",
      coordLabel: "(1, 0)",
      cosVal: 1,
      sinVal: 0,
      quadrant: "AXIS",
      astcHint: "Positive x-axis: cos = 1, sin = 0"
    },
    {
      id: "pi/6",
      deg: 30,
      rad: Math.PI / 6,
      radLabel: "\u03C0/6",
      degLabel: "30\xB0",
      cosLabel: "\u221A3/2",
      sinLabel: "1/2",
      coordLabel: "(\u221A3/2, 1/2)",
      cosVal: SQRT3_2,
      sinVal: 0.5,
      quadrant: "QI",
      astcHint: "Q I (All +): cos > 0, sin > 0"
    },
    {
      id: "pi/4",
      deg: 45,
      rad: Math.PI / 4,
      radLabel: "\u03C0/4",
      degLabel: "45\xB0",
      cosLabel: "\u221A2/2",
      sinLabel: "\u221A2/2",
      coordLabel: "(\u221A2/2, \u221A2/2)",
      cosVal: SQRT2_2,
      sinVal: SQRT2_2,
      quadrant: "QI",
      astcHint: "Q I (All +): cos > 0, sin > 0"
    },
    {
      id: "pi/3",
      deg: 60,
      rad: Math.PI / 3,
      radLabel: "\u03C0/3",
      degLabel: "60\xB0",
      cosLabel: "1/2",
      sinLabel: "\u221A3/2",
      coordLabel: "(1/2, \u221A3/2)",
      cosVal: 0.5,
      sinVal: SQRT3_2,
      quadrant: "QI",
      astcHint: "Q I (All +): cos > 0, sin > 0"
    },
    {
      id: "pi/2",
      deg: 90,
      rad: Math.PI / 2,
      radLabel: "\u03C0/2",
      degLabel: "90\xB0",
      cosLabel: "0",
      sinLabel: "1",
      coordLabel: "(0, 1)",
      cosVal: 0,
      sinVal: 1,
      quadrant: "AXIS",
      astcHint: "Positive y-axis: cos = 0, sin = 1"
    },
    {
      id: "2pi/3",
      deg: 120,
      rad: 2 * Math.PI / 3,
      radLabel: "2\u03C0/3",
      degLabel: "120\xB0",
      cosLabel: "-1/2",
      sinLabel: "\u221A3/2",
      coordLabel: "(-1/2, \u221A3/2)",
      cosVal: -0.5,
      sinVal: SQRT3_2,
      quadrant: "QII",
      astcHint: "Q II (Sin +): cos < 0, sin > 0"
    },
    {
      id: "3pi/4",
      deg: 135,
      rad: 3 * Math.PI / 4,
      radLabel: "3\u03C0/4",
      degLabel: "135\xB0",
      cosLabel: "-\u221A2/2",
      sinLabel: "\u221A2/2",
      coordLabel: "(-\u221A2/2, \u221A2/2)",
      cosVal: -SQRT2_2,
      sinVal: SQRT2_2,
      quadrant: "QII",
      astcHint: "Q II (Sin +): cos < 0, sin > 0"
    },
    {
      id: "5pi/6",
      deg: 150,
      rad: 5 * Math.PI / 6,
      radLabel: "5\u03C0/6",
      degLabel: "150\xB0",
      cosLabel: "-\u221A3/2",
      sinLabel: "1/2",
      coordLabel: "(-\u221A3/2, 1/2)",
      cosVal: -SQRT3_2,
      sinVal: 0.5,
      quadrant: "QII",
      astcHint: "Q II (Sin +): cos < 0, sin > 0"
    },
    {
      id: "pi",
      deg: 180,
      rad: Math.PI,
      radLabel: "\u03C0",
      degLabel: "180\xB0",
      cosLabel: "-1",
      sinLabel: "0",
      coordLabel: "(-1, 0)",
      cosVal: -1,
      sinVal: 0,
      quadrant: "AXIS",
      astcHint: "Negative x-axis: cos = -1, sin = 0"
    },
    {
      id: "7pi/6",
      deg: 210,
      rad: 7 * Math.PI / 6,
      radLabel: "7\u03C0/6",
      degLabel: "210\xB0",
      cosLabel: "-\u221A3/2",
      sinLabel: "-1/2",
      coordLabel: "(-\u221A3/2, -1/2)",
      cosVal: -SQRT3_2,
      sinVal: -0.5,
      quadrant: "QIII",
      astcHint: "Q III (Tan +): cos < 0, sin < 0"
    },
    {
      id: "5pi/4",
      deg: 225,
      rad: 5 * Math.PI / 4,
      radLabel: "5\u03C0/4",
      degLabel: "225\xB0",
      cosLabel: "-\u221A2/2",
      sinLabel: "-\u221A2/2",
      coordLabel: "(-\u221A2/2, -\u221A2/2)",
      cosVal: -SQRT2_2,
      sinVal: -SQRT2_2,
      quadrant: "QIII",
      astcHint: "Q III (Tan +): cos < 0, sin < 0"
    },
    {
      id: "4pi/3",
      deg: 240,
      rad: 4 * Math.PI / 3,
      radLabel: "4\u03C0/3",
      degLabel: "240\xB0",
      cosLabel: "-1/2",
      sinLabel: "-\u221A3/2",
      coordLabel: "(-1/2, -\u221A3/2)",
      cosVal: -0.5,
      sinVal: -SQRT3_2,
      quadrant: "QIII",
      astcHint: "Q III (Tan +): cos < 0, sin < 0"
    },
    {
      id: "3pi/2",
      deg: 270,
      rad: 3 * Math.PI / 2,
      radLabel: "3\u03C0/2",
      degLabel: "270\xB0",
      cosLabel: "0",
      sinLabel: "-1",
      coordLabel: "(0, -1)",
      cosVal: 0,
      sinVal: -1,
      quadrant: "AXIS",
      astcHint: "Negative y-axis: cos = 0, sin = -1"
    },
    {
      id: "5pi/3",
      deg: 300,
      rad: 5 * Math.PI / 3,
      radLabel: "5\u03C0/3",
      degLabel: "300\xB0",
      cosLabel: "1/2",
      sinLabel: "-\u221A3/2",
      coordLabel: "(1/2, -\u221A3/2)",
      cosVal: 0.5,
      sinVal: -SQRT3_2,
      quadrant: "QIV",
      astcHint: "Q IV (Cos +): cos > 0, sin < 0"
    },
    {
      id: "7pi/4",
      deg: 315,
      rad: 7 * Math.PI / 4,
      radLabel: "7\u03C0/4",
      degLabel: "315\xB0",
      cosLabel: "\u221A2/2",
      sinLabel: "-\u221A2/2",
      coordLabel: "(\u221A2/2, -\u221A2/2)",
      cosVal: SQRT2_2,
      sinVal: -SQRT2_2,
      quadrant: "QIV",
      astcHint: "Q IV (Cos +): cos > 0, sin < 0"
    },
    {
      id: "11pi/6",
      deg: 330,
      rad: 11 * Math.PI / 6,
      radLabel: "11\u03C0/6",
      degLabel: "330\xB0",
      cosLabel: "\u221A3/2",
      sinLabel: "-1/2",
      coordLabel: "(\u221A3/2, -1/2)",
      cosVal: SQRT3_2,
      sinVal: -0.5,
      quadrant: "QIV",
      astcHint: "Q IV (Cos +): cos > 0, sin < 0"
    }
  ];
  var STOP_BY_ID = new Map(
    UNIT_CIRCLE_STOPS.map((s) => [s.id, s])
  );
  function normalizeAngleRad(rad) {
    const tau = Math.PI * 2;
    let r = rad % tau;
    if (r < 0) r += tau;
    return r;
  }
  function shortestAngleDiff(a, b) {
    const tau = Math.PI * 2;
    let diff = ((a - b + Math.PI) % tau + tau) % tau - Math.PI;
    if (diff < -Math.PI) diff += tau;
    return diff;
  }
  function findNearestStop(rad) {
    const norm = normalizeAngleRad(rad);
    let bestIdx = 0;
    let bestAbs = Infinity;
    let bestDiff = 0;
    for (let i = 0; i < UNIT_CIRCLE_STOPS.length; i++) {
      const d = shortestAngleDiff(norm, UNIT_CIRCLE_STOPS[i].rad);
      const ad = Math.abs(d);
      if (ad < bestAbs) {
        bestAbs = ad;
        bestDiff = d;
        bestIdx = i;
      }
    }
    return { stop: UNIT_CIRCLE_STOPS[bestIdx], diff: bestDiff, index: bestIdx };
  }
  function getQuadrantName(q) {
    switch (q) {
      case "QI":
        return "Q I (All +)";
      case "QII":
        return "Q II (Sin +)";
      case "QIII":
        return "Q III (Tan +)";
      case "QIV":
        return "Q IV (Cos +)";
      case "AXIS":
        return "Axis (0 / \xB11)";
    }
  }
  function generateCoordinateChoices(stop) {
    const choices = /* @__PURE__ */ new Set([stop.coordLabel]);
    const swapped = `(${stop.sinLabel}, ${stop.cosLabel})`;
    if (swapped !== stop.coordLabel) {
      choices.add(swapped);
    }
    const flipCos = stop.cosLabel === "0" ? "0" : stop.cosLabel.startsWith("-") ? stop.cosLabel.slice(1) : `-${stop.cosLabel}`;
    const flipSin = stop.sinLabel === "0" ? "0" : stop.sinLabel.startsWith("-") ? stop.sinLabel.slice(1) : `-${stop.sinLabel}`;
    const candidates = [
      `(${flipCos}, ${stop.sinLabel})`,
      `(${stop.cosLabel}, ${flipSin})`,
      `(${flipCos}, ${flipSin})`,
      `(${stop.sinLabel}, ${flipCos})`
    ];
    const extraPool = UNIT_CIRCLE_STOPS.map((s) => s.coordLabel);
    for (const c of candidates) {
      if (choices.size >= 4) break;
      if (c !== stop.coordLabel) choices.add(c);
    }
    let safety = 0;
    while (choices.size < 4 && safety < 50) {
      safety++;
      const pick = extraPool[Math.floor(Math.random() * extraPool.length)];
      choices.add(pick);
    }
    const arr = Array.from(choices);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function makeOrder(t) {
    const stop = STOP_BY_ID.get(t.stopId) ?? UNIT_CIRCLE_STOPS[0];
    return {
      stop,
      promptLabel: t.promptLabel,
      category: t.category,
      targetRadUnwrapped: t.targetRadUnwrapped,
      explanation: t.explanation,
      choices: generateCoordinateChoices(stop)
    };
  }
  function shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  var NEGATIVE_AND_COTERMINAL_POOL = [
    {
      stopId: "11pi/6",
      promptLabel: "-\u03C0/6",
      category: "Negative",
      targetRadUnwrapped: -Math.PI / 6,
      explanation: "-\u03C0/6 rotates 30\xB0 clockwise, coterminal with 11\u03C0/6 in Q IV."
    },
    {
      stopId: "7pi/4",
      promptLabel: "-\u03C0/4",
      category: "Negative",
      targetRadUnwrapped: -Math.PI / 4,
      explanation: "-\u03C0/4 rotates 45\xB0 clockwise, coterminal with 7\u03C0/4 in Q IV."
    },
    {
      stopId: "4pi/3",
      promptLabel: "-2\u03C0/3",
      category: "Negative",
      targetRadUnwrapped: -2 * Math.PI / 3,
      explanation: "-2\u03C0/3 rotates 120\xB0 clockwise, landing at 4\u03C0/3 in Q III."
    },
    {
      stopId: "7pi/6",
      promptLabel: "-150\xB0",
      category: "Negative",
      targetRadUnwrapped: -5 * Math.PI / 6,
      explanation: "-150\xB0 + 360\xB0 = 210\xB0 (7\u03C0/6) in Q III."
    },
    {
      stopId: "5pi/4",
      promptLabel: "-3\u03C0/4",
      category: "Negative",
      targetRadUnwrapped: -3 * Math.PI / 4,
      explanation: "-3\u03C0/4 rotates 135\xB0 clockwise, coterminal with 5\u03C0/4 in Q III."
    },
    {
      stopId: "pi/6",
      promptLabel: "13\u03C0/6",
      category: "Coterminal",
      targetRadUnwrapped: 13 * Math.PI / 6,
      explanation: "13\u03C0/6 = 2\u03C0 + \u03C0/6, one full turn past \u03C0/6 in Q I."
    },
    {
      stopId: "pi/4",
      promptLabel: "9\u03C0/4",
      category: "Coterminal",
      targetRadUnwrapped: 9 * Math.PI / 4,
      explanation: "9\u03C0/4 = 2\u03C0 + \u03C0/4, coterminal with \u03C0/4 (45\xB0) in Q I."
    },
    {
      stopId: "pi/3",
      promptLabel: "420\xB0",
      category: "Coterminal",
      targetRadUnwrapped: 7 * Math.PI / 3,
      explanation: "420\xB0 - 360\xB0 = 60\xB0 (\u03C0/3) in Q I."
    },
    {
      stopId: "5pi/6",
      promptLabel: "-7\u03C0/6",
      category: "Negative",
      targetRadUnwrapped: -7 * Math.PI / 6,
      explanation: "-7\u03C0/6 + 2\u03C0 = 5\u03C0/6 (150\xB0) in Q II."
    },
    {
      stopId: "3pi/2",
      promptLabel: "-\u03C0/2",
      category: "Negative",
      targetRadUnwrapped: -Math.PI / 2,
      explanation: "-\u03C0/2 rotates 90\xB0 clockwise to the negative y-axis (3\u03C0/2)."
    }
  ];
  function generateShiftOrders(shiftNumber) {
    if (shiftNumber === 1) {
      const ids = ["pi/6", "pi/4", "pi/3", "pi/2", "2pi/3", "pi"];
      return ids.map((id) => {
        const s = STOP_BY_ID.get(id);
        return makeOrder({
          stopId: id,
          promptLabel: s.radLabel,
          category: "Radians",
          targetRadUnwrapped: s.rad,
          explanation: `${s.radLabel} (${s.degLabel}) lands at ${s.coordLabel}.`
        });
      });
    }
    if (shiftNumber === 2) {
      const pool = shuffle(["5pi/6", "3pi/4", "7pi/6", "5pi/4", "4pi/3", "3pi/2", "5pi/3", "7pi/4", "11pi/6"]).slice(0, 6);
      return pool.map((id) => {
        const s = STOP_BY_ID.get(id);
        return makeOrder({
          stopId: id,
          promptLabel: s.radLabel,
          category: "Radians",
          targetRadUnwrapped: s.rad,
          explanation: `${s.radLabel} (${s.degLabel}) has coordinates ${s.coordLabel}.`
        });
      });
    }
    if (shiftNumber === 3) {
      const pool = shuffle(["pi/6", "2pi/3", "3pi/4", "5pi/6", "7pi/6", "5pi/4", "4pi/3", "5pi/3", "7pi/4", "11pi/6"]).slice(0, 6);
      return pool.map((id) => {
        const s = STOP_BY_ID.get(id);
        return makeOrder({
          stopId: id,
          promptLabel: s.degLabel,
          category: "Degrees",
          targetRadUnwrapped: s.rad,
          explanation: `${s.degLabel} (${s.radLabel}) lands at ${s.coordLabel}.`
        });
      });
    }
    if (shiftNumber === 4) {
      return shuffle(NEGATIVE_AND_COTERMINAL_POOL).slice(0, 6).map(makeOrder);
    }
    const mixed = [];
    const negs = shuffle(NEGATIVE_AND_COTERMINAL_POOL).slice(0, 3).map(makeOrder);
    const rads = shuffle(UNIT_CIRCLE_STOPS).slice(0, 3).map(
      (s, idx) => makeOrder({
        stopId: s.id,
        promptLabel: idx === 0 ? s.degLabel : s.radLabel,
        category: idx === 0 ? "Degrees" : "Radians",
        targetRadUnwrapped: s.rad,
        explanation: `${s.radLabel} (${s.degLabel}) lands at ${s.coordLabel}.`
      })
    );
    mixed.push(...negs, ...rads);
    return shuffle(mixed);
  }

  // src/scenes/FerrisWheelScene.ts
  var ANGLE_LOCK_TOLERANCE_RAD = import_phaser.default.Math.DegToRad(8.5);
  var MAGNETIC_SNAP_TOLERANCE_RAD = import_phaser.default.Math.DegToRad(7.5);
  var CABIN_COUNT = 8;
  var FerrisWheelScene = class extends import_phaser.default.Scene {
    audio;
    hooks;
    // Game state
    screen = "title";
    shift = 1;
    orders = [];
    orderIndex = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    stars = 0;
    shiftAttempts = 0;
    shiftSuccesses = 0;
    // Wheel physics & angle
    wheelAngleRad = 0;
    // Active cabin angle in standard math radians (0 = +x right, CCW positive)
    angularVel = 0;
    isDraggingWheel = false;
    dragLastPointerAngle = 0;
    lastStopIndex = 0;
    wasAngleLocked = false;
    // Gentle reset animation state
    isResetting = false;
    resetStartAngle = 0;
    resetTargetAngle = 0;
    resetElapsed = 0;
    resetDuration = 1.05;
    // Operator selections
    selectedCoord = null;
    selectedQuadrant = null;
    hintsEnabled = false;
    // Timing reward drop cycle (1 -> 2 -> 3)
    rewardCycleTimer = 0;
    rewardTier = 1;
    // Layout geometry (computed in layoutScene)
    viewW = 1280;
    viewH = 720;
    wheelCX = 430;
    wheelCY = 365;
    wheelR = 215;
    // Display objects
    bgImage;
    ambientGfx;
    structureGfx;
    wheelGfx;
    guideGfx;
    operatorBooth;
    cabins = [];
    cabinSwayAngles = [];
    stopLabels = [];
    axisLabels = [];
    quadrantLabels = [];
    cosBadge;
    sinBadge;
    activeTagBg;
    activeTagText;
    platformLabel;
    twinkleStars = [];
    waterShimmers = [];
    flyingRewards = [];
    floatingTexts = [];
    // Input keys
    cursors;
    keyA;
    keyD;
    keyQ;
    keyE;
    keyH;
    keyM;
    keySpace;
    keyEnter;
    elapsedTotal = 0;
    isPausedSim = false;
    onResizeBound;
    lastGamepadButtons = [];
    constructor() {
      super({ key: "FerrisWheelScene" });
    }
    configure(audio, hooks, initialBestStreak) {
      this.audio = audio;
      this.hooks = hooks;
      this.bestStreak = initialBestStreak;
    }
    preload() {
      this.load.image("bg_boardwalk", "assets/backgrounds/twilight_boardwalk_bg.png");
      this.load.image("gondola_cabin", "assets/sprites/gondola_cabin.png");
      this.load.image("reward_token", "assets/sprites/reward_token.png");
      this.load.image("operator_booth", "assets/sprites/operator_booth.png");
    }
    create() {
      this.cabins = [];
      this.cabinSwayAngles = [];
      this.stopLabels = [];
      this.axisLabels = [];
      this.quadrantLabels = [];
      this.flyingRewards = [];
      this.floatingTexts = [];
      this.isDraggingWheel = false;
      this.dragLastPointerAngle = 0;
      this.isResetting = false;
      this.angularVel = 0;
      this.rewardTier = 1;
      this.rewardCycleTimer = 0;
      this.bgImage = this.add.image(0, 0, "bg_boardwalk").setOrigin(0.5, 0.5).setDepth(0);
      this.initAmbientParticles();
      this.ambientGfx = this.add.graphics().setDepth(1);
      this.structureGfx = this.add.graphics().setDepth(2);
      this.operatorBooth = this.add.image(0, 0, "operator_booth").setOrigin(0.5, 1).setDepth(3);
      this.wheelGfx = this.add.graphics().setDepth(4);
      const quadDefs = [
        { text: "Q I\nAll +", color: "#5effb8" },
        { text: "Q II\nSin +", color: "#ff85d0" },
        { text: "Q III\nTan +", color: "#ffd166" },
        { text: "Q IV\nCos +", color: "#5eeaff" }
      ];
      for (const qd of quadDefs) {
        const txt = this.add.text(0, 0, qd.text, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: qd.color,
          align: "center",
          stroke: "#090d22",
          strokeThickness: 4
        }).setOrigin(0.5).setAlpha(0.55).setDepth(5);
        this.quadrantLabels.push(txt);
      }
      const axisTexts = ["(1, 0)", "(0, 1)", "(-1, 0)", "(0, -1)"];
      for (const at of axisTexts) {
        const txt = this.add.text(0, 0, at, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#b8c8f5",
          backgroundColor: "rgba(11, 15, 38, 0.72)",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5).setDepth(6);
        this.axisLabels.push(txt);
      }
      for (const stop of UNIT_CIRCLE_STOPS) {
        const txt = this.add.text(0, 0, stop.radLabel, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#d8e6ff",
          stroke: "#070a1d",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(6);
        this.stopLabels.push(txt);
      }
      this.guideGfx = this.add.graphics().setDepth(7);
      this.cosBadge = this.add.text(0, 0, "cos \u03B8 = 1.00", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#5eeaff",
        backgroundColor: "rgba(8, 16, 40, 0.88)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(10);
      this.sinBadge = this.add.text(0, 0, "sin \u03B8 = 0.00", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ff7ad0",
        backgroundColor: "rgba(28, 10, 36, 0.88)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(10);
      this.platformLabel = this.add.text(0, 0, "y = sin \u03B8", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffd166",
        backgroundColor: "rgba(14, 18, 44, 0.85)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(10);
      for (let i = 0; i < CABIN_COUNT; i++) {
        const cabin = this.add.image(0, 0, "gondola_cabin").setOrigin(0.5, 0.16).setDepth(i === 0 ? 9 : 8);
        if (i > 0) {
          cabin.setAlpha(0.62);
        }
        this.cabins.push(cabin);
        this.cabinSwayAngles.push(0);
      }
      this.activeTagBg = this.add.graphics().setDepth(11);
      this.activeTagText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#0a0f2c",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(12);
      this.setupInputs();
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.orders = generateShiftOrders(1);
      this.emitState();
    }
    initAmbientParticles() {
      this.twinkleStars = [];
      for (let i = 0; i < 42; i++) {
        this.twinkleStars.push({
          xFrac: (i * 0.173 + 0.05) % 0.96,
          yFrac: 0.03 + i * 0.291 % 0.42,
          radius: 1 + i % 3 * 0.65,
          phase: i * 1.17,
          speed: 1.2 + i % 4 * 0.45
        });
      }
      this.waterShimmers = [];
      const shimmerColors = [6220543, 16737988, 16765286];
      for (let i = 0; i < 24; i++) {
        this.waterShimmers.push({
          xFrac: 0.05 + i * 0.237 % 0.88,
          yFrac: 0.72 + i * 0.131 % 0.24,
          width: 18 + i % 5 * 14,
          color: shimmerColors[i % shimmerColors.length],
          phase: i * 0.83,
          speed: 1.4 + i % 3 * 0.55
        });
      }
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keyQ = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q);
        this.keyE = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E);
        this.keyH = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.H);
        this.keyM = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M);
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyEnter = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
        this.keyQ.on("down", () => {
          if (this.screen === "playing") this.stepToStop(-1);
        });
        this.keyE.on("down", () => {
          if (this.screen === "playing") this.stepToStop(1);
        });
        this.keyH.on("down", () => {
          if (this.screen === "playing") this.toggleHint();
        });
        this.keyM.on("down", () => {
          this.audio.toggleMute();
        });
        const onActionKey = () => {
          if (this.screen === "title") {
            this.startShift(1);
          } else if (this.screen === "playing") {
            this.attemptDock();
          } else if (this.screen === "shift_complete") {
            this.startShift(this.shift + 1);
          }
        };
        this.keySpace.on("down", onActionKey);
        this.keyEnter.on("down", onActionKey);
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing" || this.isResetting) return;
        const dx = pointer.x - this.wheelCX;
        const dy = -(pointer.y - this.wheelCY);
        const dist = Math.hypot(dx, dy);
        if (dist <= this.wheelR * 1.42 && dist >= 16) {
          this.isDraggingWheel = true;
          this.dragLastPointerAngle = Math.atan2(dy, dx);
          this.angularVel = 0;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingWheel || this.screen !== "playing" || this.isResetting) return;
        const dx = pointer.x - this.wheelCX;
        const dy = -(pointer.y - this.wheelCY);
        if (Math.hypot(dx, dy) < 12) return;
        const curr = Math.atan2(dy, dx);
        const delta = shortestAngleDiff(curr, this.dragLastPointerAngle);
        this.dragLastPointerAngle = curr;
        this.applyAngleDelta(delta);
      });
      this.input.on("pointerup", () => {
        if (this.isDraggingWheel) {
          this.isDraggingWheel = false;
          this.snapIfNearStop();
        }
      });
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      if (this.bgImage) {
        this.bgImage.setPosition(this.viewW / 2, this.viewH / 2);
        const scaleX = this.viewW / this.bgImage.width;
        const scaleY = this.viewH / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      const isCompact = this.viewW <= 920 || this.viewH <= 520;
      const consoleReserve = Math.min(isCompact ? 314 : 368, this.viewW * 0.46);
      const topReserve = isCompact ? 54 : 66;
      const availW = Math.max(220, this.viewW - consoleReserve - 20);
      const availH = Math.max(200, this.viewH - topReserve - 24);
      this.wheelR = Math.max(88, Math.min(availW * 0.365, availH * 0.385, 238));
      this.wheelCX = 16 + availW * 0.5;
      this.wheelCY = topReserve + availH * 0.51;
      if (this.operatorBooth) {
        const boothScale = import_phaser.default.Math.Clamp(this.wheelR / 470, 0.24, 0.5);
        this.operatorBooth.setScale(boothScale);
        const deckY = Math.min(this.viewH - 8, this.wheelCY + this.wheelR * 1.24);
        this.operatorBooth.setPosition(
          Math.max(54, this.wheelCX - this.wheelR * 0.88),
          deckY
        );
      }
      const activeCabinScale = import_phaser.default.Math.Clamp(this.wheelR / 780, 0.14, 0.27);
      const passiveCabinScale = activeCabinScale * 0.78;
      this.cabins.forEach((c, i) => {
        c.setScale(i === 0 ? activeCabinScale : passiveCabinScale);
      });
      const qOffset = this.wheelR * 0.44;
      const qPositions = [
        { x: this.wheelCX + qOffset, y: this.wheelCY - qOffset },
        { x: this.wheelCX - qOffset, y: this.wheelCY - qOffset },
        { x: this.wheelCX - qOffset, y: this.wheelCY + qOffset },
        { x: this.wheelCX + qOffset, y: this.wheelCY + qOffset }
      ];
      const qFontSize = this.wheelR < 140 ? "11px" : "14px";
      this.quadrantLabels.forEach((lbl, idx) => {
        lbl.setFontSize(qFontSize);
        lbl.setPosition(qPositions[idx].x, qPositions[idx].y);
      });
      const labelRadius = this.wheelR + (this.wheelR < 145 ? 20 : 28);
      const stopFontSize = this.wheelR < 145 ? "10px" : "12px";
      UNIT_CIRCLE_STOPS.forEach((stop, idx) => {
        const lbl = this.stopLabels[idx];
        if (!lbl) return;
        lbl.setFontSize(stopFontSize);
        lbl.setPosition(
          this.wheelCX + Math.cos(stop.rad) * labelRadius,
          this.wheelCY - Math.sin(stop.rad) * labelRadius
        );
      });
      const axisR = this.wheelR * 0.76;
      const axisOffsets = [
        { x: this.wheelCX + axisR, y: this.wheelCY + 14 },
        { x: this.wheelCX + 26, y: this.wheelCY - axisR },
        { x: this.wheelCX - axisR, y: this.wheelCY + 14 },
        { x: this.wheelCX + 28, y: this.wheelCY + axisR }
      ];
      this.axisLabels.forEach((lbl, idx) => {
        lbl.setVisible(this.wheelR >= 135);
        lbl.setPosition(axisOffsets[idx].x, axisOffsets[idx].y);
      });
      this.drawStructure();
    }
    drawStructure() {
      const g = this.structureGfx;
      g.clear();
      const deckY = Math.min(this.viewH - 6, this.wheelCY + this.wheelR * 1.24);
      const legSpread = this.wheelR * 0.72;
      g.fillStyle(1119536, 0.92);
      g.fillRect(0, deckY - 6, this.viewW, this.viewH - deckY + 10);
      g.lineStyle(2, 16765286, 0.55);
      g.lineBetween(0, deckY - 6, this.viewW, deckY - 6);
      g.lineStyle(7, 1449021, 0.95);
      g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX - legSpread, deckY);
      g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX + legSpread, deckY);
      g.lineStyle(2, 6220543, 0.42);
      g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX - legSpread, deckY);
      g.lineBetween(this.wheelCX, this.wheelCY, this.wheelCX + legSpread, deckY);
      const midY = this.wheelCY + (deckY - this.wheelCY) * 0.62;
      const midSpan = legSpread * 0.62;
      g.lineStyle(3, 2503006, 0.9);
      g.lineBetween(this.wheelCX - midSpan, midY, this.wheelCX + midSpan, midY);
      const railX = this.wheelCX + this.wheelR + (this.wheelR < 145 ? 42 : 56);
      if (railX < this.viewW - 320) {
        g.lineStyle(3, 2766184, 0.85);
        g.lineBetween(railX, this.wheelCY - this.wheelR, railX, this.wheelCY + this.wheelR);
        g.lineStyle(1.5, 16737988, 0.4);
        g.lineBetween(railX - 4, this.wheelCY - this.wheelR, railX + 4, this.wheelCY - this.wheelR);
        g.lineBetween(railX - 4, this.wheelCY, railX + 4, this.wheelCY);
        g.lineBetween(railX - 4, this.wheelCY + this.wheelR, railX + 4, this.wheelCY + this.wheelR);
      }
    }
    startShift(shiftNumber) {
      this.audio.unlockAndStartBgm();
      this.shift = Math.max(1, shiftNumber);
      this.orders = generateShiftOrders(this.shift);
      this.orderIndex = 0;
      this.shiftAttempts = 0;
      this.shiftSuccesses = 0;
      this.screen = "playing";
      this.selectedCoord = null;
      this.selectedQuadrant = null;
      this.isResetting = false;
      this.wasAngleLocked = false;
      this.wheelAngleRad = 0;
      this.angularVel = 0;
      this.rewardCycleTimer = 0;
      this.rewardTier = 1;
      this.hooks.onFeedback(
        `Shift ${this.shift} started! Spin the wheel to \u03B8 = ${this.getCurrentOrder()?.promptLabel ?? ""}, snap coordinates, and dock.`,
        "neutral"
      );
      this.emitState();
    }
    getCurrentOrder() {
      if (this.orderIndex < 0 || this.orderIndex >= this.orders.length) return null;
      return this.orders[this.orderIndex];
    }
    stepToStop(deltaStops) {
      if (this.screen !== "playing" || this.isResetting) return;
      this.audio.unlockAndStartBgm();
      const { index } = findNearestStop(this.wheelAngleRad);
      const nextIdx = (index + deltaStops + UNIT_CIRCLE_STOPS.length) % UNIT_CIRCLE_STOPS.length;
      const targetRad = UNIT_CIRCLE_STOPS[nextIdx].rad;
      const diff = shortestAngleDiff(targetRad, normalizeAngleRad(this.wheelAngleRad));
      this.applyAngleDelta(diff);
      this.audio.playWheelTick();
    }
    nudgeDegrees(deltaDeg) {
      if (this.screen !== "playing" || this.isResetting) return;
      this.audio.unlockAndStartBgm();
      this.applyAngleDelta(import_phaser.default.Math.DegToRad(deltaDeg));
      this.snapIfNearStop();
    }
    setAngleRadDirect(rad) {
      this.wheelAngleRad = rad;
      this.checkAngleLockChange();
      this.emitState();
    }
    selectCoord(coord) {
      if (this.screen !== "playing" || this.isResetting) return;
      this.audio.unlockAndStartBgm();
      this.selectedCoord = coord;
      this.audio.playChipSnap();
      this.emitState();
    }
    selectQuadrant(quad) {
      if (this.screen !== "playing" || this.isResetting) return;
      this.audio.unlockAndStartBgm();
      this.selectedQuadrant = quad;
      this.audio.playChipSnap();
      this.emitState();
    }
    toggleHint() {
      this.audio.unlockAndStartBgm();
      this.hintsEnabled = !this.hintsEnabled;
      this.audio.playChipSnap();
      this.emitState();
    }
    applyAngleDelta(deltaRad) {
      this.wheelAngleRad += deltaRad;
      for (let i = 0; i < this.cabinSwayAngles.length; i++) {
        this.cabinSwayAngles[i] = import_phaser.default.Math.Clamp(
          this.cabinSwayAngles[i] - deltaRad * 0.45,
          -0.32,
          0.32
        );
      }
      const nearest = findNearestStop(this.wheelAngleRad);
      if (nearest.index !== this.lastStopIndex) {
        this.lastStopIndex = nearest.index;
        this.audio.playWheelTick();
      }
      this.checkAngleLockChange();
      this.emitState();
    }
    snapIfNearStop() {
      const nearest = findNearestStop(this.wheelAngleRad);
      if (Math.abs(nearest.diff) <= MAGNETIC_SNAP_TOLERANCE_RAD) {
        this.wheelAngleRad -= nearest.diff;
        this.checkAngleLockChange();
        this.emitState();
      }
    }
    isAngleLocked() {
      const order = this.getCurrentOrder();
      if (!order) return false;
      const diff = Math.abs(shortestAngleDiff(normalizeAngleRad(this.wheelAngleRad), order.stop.rad));
      return diff <= ANGLE_LOCK_TOLERANCE_RAD;
    }
    checkAngleLockChange() {
      const locked = this.isAngleLocked();
      if (locked && !this.wasAngleLocked && this.screen === "playing") {
        this.audio.playAngleLock();
      }
      this.wasAngleLocked = locked;
    }
    attemptDock() {
      if (this.screen !== "playing" || this.isResetting) return false;
      const order = this.getCurrentOrder();
      if (!order) return false;
      this.audio.unlockAndStartBgm();
      this.shiftAttempts++;
      const angleOk = this.isAngleLocked();
      const coordOk = this.selectedCoord === order.stop.coordLabel;
      const quadOk = this.selectedQuadrant === order.stop.quadrant;
      if (angleOk && coordOk && quadOk) {
        const diff = shortestAngleDiff(order.stop.rad, normalizeAngleRad(this.wheelAngleRad));
        this.wheelAngleRad += diff;
        this.shiftSuccesses++;
        this.streak++;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const dropCount = this.rewardTier;
        const basePoints = 100;
        const streakBonus = Math.min(this.streak * 20, 120);
        const timingBonus = dropCount * 50;
        const gained = basePoints + streakBonus + timingBonus;
        this.score += gained;
        this.stars += dropCount;
        this.audio.playDockFanfare(dropCount);
        this.spawnRewardDrops(dropCount, gained);
        this.hooks.onFeedback(
          `Docked at ${order.promptLabel} = ${order.stop.coordLabel}! +${gained} pts & ${"\u2605".repeat(dropCount)} (${dropCount} reward drop${dropCount > 1 ? "s" : ""})!`,
          "success"
        );
        this.hooks.onPersistStats(this.score, this.bestStreak, this.stars, this.shift);
        this.orderIndex++;
        this.selectedCoord = null;
        this.selectedQuadrant = null;
        this.wasAngleLocked = false;
        if (this.orderIndex >= this.orders.length) {
          this.screen = "shift_complete";
          const accuracyPct = Math.round(this.shiftSuccesses / Math.max(1, this.shiftAttempts) * 100);
          this.hooks.onShiftComplete(this.shift, this.score, this.stars, accuracyPct);
        }
        this.emitState();
        return true;
      }
      this.streak = 0;
      this.audio.playGentleReset();
      let hintMsg = "";
      if (!angleOk) {
        hintMsg = `Angle off target! ${order.explanation} Cycling cabin around for another pass...`;
      } else if (!quadOk) {
        hintMsg = `Check quadrant signs: ${order.stop.astcHint}. Cycling cabin around...`;
      } else if (!coordOk) {
        hintMsg = `Verify (cos \u03B8, sin \u03B8): x is cosine, y is sine (${order.stop.astcHint}). Cycling cabin around...`;
      }
      this.hooks.onFeedback(hintMsg, "gentle");
      this.triggerGentleResetCycle();
      this.emitState();
      return false;
    }
    triggerGentleResetCycle() {
      this.isResetting = true;
      this.resetElapsed = 0;
      this.resetDuration = 1.05;
      this.resetStartAngle = this.wheelAngleRad;
      this.resetTargetAngle = this.wheelAngleRad + Math.PI * 2;
    }
    spawnRewardDrops(count, pointsGained) {
      const cabinX = this.wheelCX + Math.cos(this.wheelAngleRad) * this.wheelR;
      const cabinY = this.wheelCY - Math.sin(this.wheelAngleRad) * this.wheelR;
      for (let i = 0; i < count; i++) {
        const sprite = this.add.image(cabinX, cabinY, "reward_token").setScale(0.18).setDepth(15);
        const spreadX = (i - (count - 1) / 2) * 58;
        this.flyingRewards.push({
          sprite,
          startX: cabinX,
          startY: cabinY,
          ctrlX: cabinX + spreadX,
          ctrlY: cabinY - 110 - i * 18,
          endX: Math.min(260, this.viewW * 0.24),
          endY: 32,
          t: -i * 0.1,
          duration: 0.85
        });
      }
      const pop = this.add.text(cabinX, Math.max(48, cabinY - 62), `+${pointsGained}  ${"\u2605".repeat(count)}`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffd166",
        stroke: "#120a2e",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(16);
      this.floatingTexts.push({
        text: pop,
        vy: -48,
        life: 0,
        maxLife: 1.25
      });
    }
    stepSimulation(dtSeconds) {
      const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
      this.elapsedTotal += dt;
      if (this.screen === "title" || this.screen === "shift_complete") {
        this.wheelAngleRad += dt * 0.28;
      } else if (this.screen === "playing") {
        this.rewardCycleTimer += dt;
        const cycleIndex = Math.floor(this.rewardCycleTimer / 1.45) % 3;
        const nextTier = cycleIndex + 1;
        if (nextTier !== this.rewardTier) {
          this.rewardTier = nextTier;
          this.emitState();
        }
        if (this.isResetting) {
          this.resetElapsed += dt;
          const p = Math.min(1, this.resetElapsed / this.resetDuration);
          const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          this.wheelAngleRad = import_phaser.default.Math.Linear(this.resetStartAngle, this.resetTargetAngle, eased);
          if (p >= 1) {
            this.isResetting = false;
            this.wheelAngleRad = normalizeAngleRad(this.wheelAngleRad);
            this.checkAngleLockChange();
            this.emitState();
          }
        } else {
          let spinInput = 0;
          if (this.cursors?.left?.isDown || this.keyA?.isDown) spinInput += 1;
          if (this.cursors?.right?.isDown || this.keyD?.isDown) spinInput -= 1;
          spinInput += this.pollGamepadSpin();
          if (spinInput !== 0) {
            this.angularVel = spinInput * 1.65;
            this.applyAngleDelta(this.angularVel * dt);
          } else if (Math.abs(this.angularVel) > 0.01 && !this.isDraggingWheel) {
            this.angularVel *= Math.pow(0.08, dt);
            this.applyAngleDelta(this.angularVel * dt);
            if (Math.abs(this.angularVel) <= 0.06) {
              this.angularVel = 0;
              this.snapIfNearStop();
            }
          }
        }
      }
      for (let i = 0; i < this.cabinSwayAngles.length; i++) {
        this.cabinSwayAngles[i] *= Math.pow(0.04, dt);
      }
      for (let i = this.flyingRewards.length - 1; i >= 0; i--) {
        const r = this.flyingRewards[i];
        r.t += dt / r.duration;
        if (r.t < 0) continue;
        if (r.t >= 1) {
          r.sprite.destroy();
          this.flyingRewards.splice(i, 1);
          continue;
        }
        const u = 1 - r.t;
        const x = u * u * r.startX + 2 * u * r.t * r.ctrlX + r.t * r.t * r.endX;
        const y = u * u * r.startY + 2 * u * r.t * r.ctrlY + r.t * r.t * r.endY;
        r.sprite.setPosition(x, y);
        r.sprite.setRotation(r.t * Math.PI * 3);
        r.sprite.setScale(0.18 * (1 - r.t * 0.45));
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life += dt;
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.max(0, 1 - ft.life / ft.maxLife));
        if (ft.life >= ft.maxLife) {
          ft.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
      this.renderFrame();
    }
    pollGamepadSpin() {
      const pads = navigator.getGamepads?.();
      if (!pads) return 0;
      for (const pad of pads) {
        if (!pad) continue;
        let axis = 0;
        if (Math.abs(pad.axes[0] ?? 0) > 0.22) {
          axis = -(pad.axes[0] ?? 0);
        }
        if (pad.buttons[14]?.pressed) axis += 1;
        if (pad.buttons[15]?.pressed) axis -= 1;
        const aPressed = Boolean(pad.buttons[0]?.pressed);
        if (aPressed && !this.lastGamepadButtons[0]) {
          if (this.screen === "title") this.startShift(1);
          else if (this.screen === "playing") this.attemptDock();
          else if (this.screen === "shift_complete") this.startShift(this.shift + 1);
        }
        this.lastGamepadButtons[0] = aPressed;
        if (axis !== 0) return import_phaser.default.Math.Clamp(axis, -1, 1);
      }
      return 0;
    }
    update(_time, delta) {
      if (this.isPausedSim) return;
      this.stepSimulation(delta / 1e3);
    }
    renderFrame() {
      this.renderAmbient();
      this.renderWheel();
      this.renderGuidesAndCabins();
    }
    renderAmbient() {
      const g = this.ambientGfx;
      g.clear();
      for (const st of this.twinkleStars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsedTotal * st.speed + st.phase));
        g.fillStyle(16774358, alpha);
        g.fillCircle(st.xFrac * this.viewW, st.yFrac * this.viewH, st.radius);
      }
      for (const sh of this.waterShimmers) {
        const wave = Math.sin(this.elapsedTotal * sh.speed + sh.phase);
        const alpha = 0.08 + 0.14 * (0.5 + 0.5 * wave);
        const x = sh.xFrac * this.viewW + wave * 6;
        const y = sh.yFrac * this.viewH;
        g.fillStyle(sh.color, alpha);
        g.fillRoundedRect(x - sh.width / 2, y, sh.width, 3, 2);
      }
    }
    renderWheel() {
      const g = this.wheelGfx;
      g.clear();
      const cx = this.wheelCX;
      const cy = this.wheelCY;
      const r = this.wheelR;
      g.fillStyle(724778, 0.58);
      g.fillCircle(cx, cy, r);
      g.lineStyle(1.5, 9349375, 0.34);
      g.lineBetween(cx - r * 1.07, cy, cx + r * 1.07, cy);
      g.lineBetween(cx, cy - r * 1.07, cx, cy + r * 1.07);
      g.lineStyle(1, 6220543, 0.14);
      g.strokeCircle(cx, cy, r * 0.5);
      g.strokeCircle(cx, cy, r * 0.866);
      for (let i = 0; i < 16; i++) {
        const a = this.wheelAngleRad + i * Math.PI * 2 / 16;
        const isPrimary = i === 0;
        g.lineStyle(isPrimary ? 3 : 1.3, isPrimary ? 16765286 : 6455496, isPrimary ? 0.9 : 0.32);
        g.lineBetween(cx, cy, cx + Math.cos(a) * r, cy - Math.sin(a) * r);
      }
      g.lineStyle(10, 6220543, 0.14);
      g.strokeCircle(cx, cy, r);
      g.lineStyle(4, 6220543, 0.85);
      g.strokeCircle(cx, cy, r);
      g.lineStyle(1.8, 16765286, 0.72);
      g.strokeCircle(cx, cy, r * 0.94);
      const order = this.getCurrentOrder();
      const activeNearest = findNearestStop(this.wheelAngleRad).stop;
      UNIT_CIRCLE_STOPS.forEach((stop, idx) => {
        const sx = cx + Math.cos(stop.rad) * r;
        const sy = cy - Math.sin(stop.rad) * r;
        const isTarget = this.screen === "playing" && order?.stop.id === stop.id;
        const isNearest = activeNearest.id === stop.id;
        if (isTarget && (this.hintsEnabled || this.isAngleLocked())) {
          const pulse = 1 + 0.25 * Math.sin(this.elapsedTotal * 6);
          g.lineStyle(3, 16765286, 0.9);
          g.strokeCircle(sx, sy, 11 * pulse);
        }
        g.fillStyle(isNearest ? 16765286 : 6220543, isNearest ? 1 : 0.85);
        g.fillCircle(sx, sy, isNearest ? 5 : 3.2);
        const lbl = this.stopLabels[idx];
        if (lbl) {
          if (isTarget && this.hintsEnabled) {
            lbl.setColor("#ffd166");
          } else if (isNearest) {
            lbl.setColor("#5eeaff");
          } else {
            lbl.setColor("#c9d8ff");
          }
        }
      });
      g.fillStyle(1449286, 1);
      g.fillCircle(cx, cy, 13);
      g.lineStyle(2.5, 16765286, 0.95);
      g.strokeCircle(cx, cy, 13);
      g.fillStyle(6220543, 0.95);
      g.fillCircle(cx, cy, 4.5);
      const norm = normalizeAngleRad(this.wheelAngleRad);
      let activeQ = -1;
      if (norm > 0.05 && norm < Math.PI / 2 - 0.05) activeQ = 0;
      else if (norm > Math.PI / 2 + 0.05 && norm < Math.PI - 0.05) activeQ = 1;
      else if (norm > Math.PI + 0.05 && norm < 3 * Math.PI / 2 - 0.05) activeQ = 2;
      else if (norm > 3 * Math.PI / 2 + 0.05 && norm < Math.PI * 2 - 0.05) activeQ = 3;
      this.quadrantLabels.forEach((lbl, idx) => {
        const bright = idx === activeQ || this.hintsEnabled;
        lbl.setAlpha(bright ? 0.95 : 0.34);
      });
    }
    renderGuidesAndCabins() {
      const g = this.guideGfx;
      g.clear();
      const cx = this.wheelCX;
      const cy = this.wheelCY;
      const r = this.wheelR;
      const cosV = Math.cos(this.wheelAngleRad);
      const sinV = Math.sin(this.wheelAngleRad);
      const px = cx + cosV * r;
      const py = cy - sinV * r;
      g.fillStyle(6220543, 0.12);
      g.fillTriangle(cx, cy, px, cy, px, py);
      const arcR = Math.min(36, r * 0.24);
      const normRad = normalizeAngleRad(this.wheelAngleRad);
      g.lineStyle(3, 16765286, 0.9);
      g.beginPath();
      g.arc(cx, cy, arcR, 0, -normRad, true);
      g.strokePath();
      g.lineStyle(3.5, 6220543, 0.95);
      g.lineBetween(cx, cy, px, cy);
      g.fillStyle(6220543, 1);
      g.fillCircle(px, cy, 4.5);
      g.lineStyle(3.5, 16737988, 0.95);
      g.lineBetween(px, cy, px, py);
      g.fillStyle(16737988, 1);
      g.fillCircle(px, py, 4.5);
      const order = this.getCurrentOrder();
      if (this.screen === "playing" && this.hintsEnabled && order) {
        const tx = cx + Math.cos(order.stop.rad) * r;
        const ty = cy - Math.sin(order.stop.rad) * r;
        g.lineStyle(2.5, 16765286, 0.55);
        g.lineBetween(cx, cy, tx, ty);
      }
      const railX = cx + r + (r < 145 ? 42 : 56);
      const showRail = railX < this.viewW - 320;
      if (showRail) {
        g.lineStyle(1.5, 16765286, 0.35);
        g.lineBetween(px, py, railX, py);
        const locked2 = this.isAngleLocked() && this.screen === "playing";
        g.fillStyle(locked2 ? 6225848 : 16765286, 0.95);
        g.fillRoundedRect(railX - 18, py - 4, 36, 8, 4);
        this.platformLabel.setVisible(true);
        this.platformLabel.setPosition(railX, py - 18);
        this.platformLabel.setText(`y = ${sinV.toFixed(2)}`);
      } else {
        this.platformLabel.setVisible(false);
      }
      const nearest = findNearestStop(this.wheelAngleRad);
      const nearExact = Math.abs(nearest.diff) < import_phaser.default.Math.DegToRad(3.5);
      const cosStr = nearExact ? nearest.stop.cosLabel : cosV.toFixed(2);
      const sinStr = nearExact ? nearest.stop.sinLabel : sinV.toFixed(2);
      this.cosBadge.setText(`cos = ${cosStr}`);
      this.cosBadge.setPosition(
        cx + cosV * r / 2,
        cy + (sinV >= 0 ? 18 : -18)
      );
      this.sinBadge.setText(`sin = ${sinStr}`);
      this.sinBadge.setPosition(
        px + (cosV >= 0 ? 44 : -44),
        cy - sinV * r / 2
      );
      for (let i = 0; i < this.cabins.length; i++) {
        const a = this.wheelAngleRad + i * Math.PI * 2 / this.cabins.length;
        const gx = cx + Math.cos(a) * r;
        const gy = cy - Math.sin(a) * r;
        const cabin = this.cabins[i];
        cabin.setPosition(gx, gy);
        cabin.setRotation(this.cabinSwayAngles[i]);
      }
      const locked = this.isAngleLocked() && this.screen === "playing";
      const haloColor = locked ? 6225848 : 16765286;
      const haloPulse = 1 + 0.08 * Math.sin(this.elapsedTotal * 5);
      g.lineStyle(3.2, haloColor, 0.95);
      g.strokeCircle(px, py + 12, (r < 145 ? 20 : 28) * haloPulse);
      this.activeTagBg.clear();
      if (this.screen === "playing") {
        const tagLabel = this.selectedCoord ? this.selectedCoord : locked ? "Locked! Pick (x, y)" : `\u03B8 \u2248 ${nearest.stop.radLabel}`;
        const tagX = import_phaser.default.Math.Clamp(px, 78, this.viewW - 360);
        const tagY = Math.max(66, py - (r < 145 ? 28 : 36));
        this.activeTagText.setVisible(true);
        this.activeTagText.setText(tagLabel);
        this.activeTagText.setPosition(tagX, tagY);
        this.activeTagText.setColor(this.selectedCoord ? "#5eeaff" : locked ? "#5effb8" : "#ffd166");
        const bw = this.activeTagText.width + 16;
        const bh = this.activeTagText.height + 8;
        this.activeTagBg.fillStyle(725036, 0.9);
        this.activeTagBg.fillRoundedRect(tagX - bw / 2, tagY - bh / 2, bw, bh, 8);
        this.activeTagBg.lineStyle(1.5, this.selectedCoord ? 6220543 : haloColor, 0.85);
        this.activeTagBg.strokeRoundedRect(tagX - bw / 2, tagY - bh / 2, bw, bh, 8);
      } else {
        this.activeTagText.setVisible(false);
      }
    }
    getStateSnapshot() {
      const order = this.getCurrentOrder();
      const norm = normalizeAngleRad(this.wheelAngleRad);
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        // Gentle reset design — no harsh life loss
        streak: this.streak,
        bestStreak: this.bestStreak,
        stars: this.stars,
        shift: this.shift,
        orderIndex: this.orderIndex,
        ordersPerShift: this.orders.length || 6,
        targetAngleLabel: order?.promptLabel ?? "",
        targetCoord: order?.stop.coordLabel ?? "",
        targetQuadrant: order?.stop.quadrant ?? "QI",
        currentAngleRad: norm,
        currentAngleDeg: import_phaser.default.Math.RadToDeg(norm),
        angleLocked: this.isAngleLocked(),
        selectedCoord: this.selectedCoord,
        selectedQuadrant: this.selectedQuadrant,
        rewardTier: this.rewardTier,
        hintsEnabled: this.hintsEnabled,
        isResetting: this.isResetting,
        player: {
          x: Math.cos(this.wheelAngleRad),
          y: Math.sin(this.wheelAngleRad),
          angleRad: norm
        }
      };
    }
    emitState() {
      if (!this.hooks) return;
      const snap = this.getStateSnapshot();
      const nearest = findNearestStop(this.wheelAngleRad).stop;
      this.hooks.onStateChange(snap, this.getCurrentOrder(), nearest.radLabel);
    }
    setPaused(paused) {
      this.isPausedSim = paused;
    }
    getQuadrantFeedback(q) {
      return getQuadrantName(q);
    }
  };

  // src/ui/ConsoleUI.ts
  var ConsoleUI = class {
    callbacks;
    titleOverlay;
    shiftOverlay;
    topHud;
    operatorConsole;
    hudShift;
    hudScore;
    hudStreak;
    hudStars;
    btnHint;
    btnMute;
    orderModeBadge;
    targetAngleDisplay;
    currentAngleDisplay;
    angleLockStatus;
    coordStatusBadge;
    coordGrid;
    quadGrid;
    rewardTiers;
    dockBtn;
    feedbackBox;
    titleBestScore;
    shiftKicker;
    shiftTitle;
    shiftSubtitle;
    sumScore;
    sumStars;
    sumAccuracy;
    currentOrderKey = "";
    coordButtons = [];
    quadButtons = [];
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.shiftOverlay = document.getElementById("shift-overlay");
      this.topHud = document.getElementById("top-hud");
      this.operatorConsole = document.getElementById("operator-console");
      this.hudShift = document.getElementById("hud-shift");
      this.hudScore = document.getElementById("hud-score");
      this.hudStreak = document.getElementById("hud-streak");
      this.hudStars = document.getElementById("hud-stars");
      this.btnHint = document.getElementById("btn-hint");
      this.btnMute = document.getElementById("btn-mute");
      this.orderModeBadge = document.getElementById("order-mode-badge");
      this.targetAngleDisplay = document.getElementById("target-angle-display");
      this.currentAngleDisplay = document.getElementById("current-angle-display");
      this.angleLockStatus = document.getElementById("angle-lock-status");
      this.coordStatusBadge = document.getElementById("coord-status-badge");
      this.coordGrid = document.getElementById("coord-grid");
      this.quadGrid = document.getElementById("quad-grid");
      this.rewardTiers = document.getElementById("reward-tiers");
      this.dockBtn = document.getElementById("dock-btn");
      this.feedbackBox = document.getElementById("feedback-box");
      this.titleBestScore = document.getElementById("title-best-score");
      this.shiftKicker = document.getElementById("shift-kicker");
      this.shiftTitle = document.getElementById("shift-title");
      this.shiftSubtitle = document.getElementById("shift-subtitle");
      this.sumScore = document.getElementById("sum-score");
      this.sumStars = document.getElementById("sum-stars");
      this.sumAccuracy = document.getElementById("sum-accuracy");
      this.quadButtons = Array.from(this.quadGrid.querySelectorAll(".quad-btn"));
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.callbacks.onStartGame();
      });
      this.titleOverlay.addEventListener("click", (ev) => {
        if (ev.target === this.titleOverlay) {
          this.callbacks.onStartGame();
        }
      });
      document.getElementById("btn-next-shift")?.addEventListener("click", () => {
        this.callbacks.onNextShift();
      });
      document.getElementById("btn-replay-shift")?.addEventListener("click", () => {
        this.callbacks.onReplayShift();
      });
      document.getElementById("btn-step-ccw")?.addEventListener("click", () => {
        this.callbacks.onStepStop(1);
      });
      document.getElementById("btn-step-cw")?.addEventListener("click", () => {
        this.callbacks.onStepStop(-1);
      });
      document.getElementById("btn-nudge-ccw")?.addEventListener("click", () => {
        this.callbacks.onNudgeDeg(15);
      });
      document.getElementById("btn-nudge-cw")?.addEventListener("click", () => {
        this.callbacks.onNudgeDeg(-15);
      });
      this.quadButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = btn.dataset.quad;
          if (q) this.callbacks.onSelectQuadrant(q);
        });
      });
      this.dockBtn.addEventListener("click", () => {
        this.callbacks.onAttemptDock();
      });
      this.btnHint.addEventListener("click", () => {
        this.callbacks.onToggleHint();
      });
      this.btnMute.addEventListener("click", () => {
        this.callbacks.onToggleMute();
      });
    }
    setHighScoreBanner(highScore, bestStreak) {
      if (highScore > 0) {
        this.titleBestScore.textContent = `Best Score: ${highScore}  \u2022  Best Streak: ${bestStreak}`;
      } else {
        this.titleBestScore.textContent = "";
      }
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
      this.btnMute.classList.toggle("active", !muted);
    }
    setFeedback(text, tone = "neutral") {
      this.feedbackBox.textContent = text;
      this.feedbackBox.classList.remove("success", "gentle");
      if (tone === "success") this.feedbackBox.classList.add("success");
      if (tone === "gentle") this.feedbackBox.classList.add("gentle");
    }
    showShiftSummary(shift, score, stars, accuracyPct) {
      this.shiftKicker.textContent = `Shift ${shift} Complete`;
      const titles = [
        "TWILIGHT WARMUP CLEARED",
        "FULL WHEEL MASTERED",
        "DEGREE DIAL ACE",
        "COTERMINAL NAVIGATOR",
        "BOARDWALK VIRTUOSO"
      ];
      this.shiftTitle.textContent = titles[Math.min(shift - 1, titles.length - 1)];
      this.shiftSubtitle.textContent = shift < 4 ? `Ready for Shift ${shift + 1}? New angles and exact radical challenges await!` : `Endless Twilight Express unlocked \u2014 keep your streak glowing across the bay!`;
      this.sumScore.textContent = String(score);
      this.sumStars.textContent = `\u2605 ${stars}`;
      this.sumAccuracy.textContent = `${accuracyPct}%`;
    }
    sync(state, order, nearestStopLabel) {
      const isPlaying = state.screen === "playing";
      const isTitle = state.screen === "title";
      const isSummary = state.screen === "shift_complete";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.shiftOverlay.classList.toggle("hidden", !isSummary);
      this.topHud.classList.toggle("visible", !isTitle);
      this.operatorConsole.classList.toggle("visible", isPlaying);
      this.hudShift.textContent = `${state.shift} \u2022 ${Math.min(state.orderIndex + 1, state.ordersPerShift)}/${state.ordersPerShift}`;
      this.hudScore.textContent = String(state.score);
      this.hudStreak.textContent = String(state.streak);
      this.hudStars.textContent = `\u2605 ${state.stars}`;
      this.btnHint.textContent = state.hintsEnabled ? "Hint: ON" : "Hint: OFF";
      this.btnHint.classList.toggle("active", state.hintsEnabled);
      if (!order) return;
      const orderKey = `${state.shift}-${state.orderIndex}-${order.promptLabel}`;
      if (orderKey !== this.currentOrderKey) {
        this.currentOrderKey = orderKey;
        this.rebuildCoordChips(order.choices);
      }
      this.targetAngleDisplay.textContent = `\u03B8 = ${order.promptLabel}`;
      this.orderModeBadge.textContent = order.category;
      this.orderModeBadge.className = "badge";
      if (order.category === "Coterminal") this.orderModeBadge.classList.add("coterminal");
      if (order.category === "Negative") this.orderModeBadge.classList.add("negative");
      const degRounded = Math.round(state.currentAngleDeg);
      const firstLine = this.currentAngleDisplay.firstElementChild;
      if (firstLine) {
        firstLine.textContent = `Wheel: ${nearestStopLabel} (${degRounded}\xB0)`;
      }
      if (state.isResetting) {
        this.angleLockStatus.textContent = "Cycling cabin around...";
        this.angleLockStatus.style.color = "#ffd166";
      } else if (state.angleLocked) {
        this.angleLockStatus.textContent = "ANGLE LOCKED \u2713";
        this.angleLockStatus.style.color = "#5effb8";
      } else {
        const coarse = window.matchMedia?.("(pointer: coarse)").matches;
        this.angleLockStatus.textContent = coarse ? "Drag wheel / tap \xB115\xB0" : "Drag wheel / \u25C0 \u25B6";
        this.angleLockStatus.style.color = "#a9b4d9";
      }
      this.coordStatusBadge.textContent = state.selectedCoord ? "Tagged \u2713" : "Pick Tag";
      this.coordStatusBadge.className = state.selectedCoord ? "badge locked" : "badge";
      this.coordButtons.forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.coord === state.selectedCoord);
      });
      this.quadButtons.forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.quad === state.selectedQuadrant);
      });
      const tiers = this.rewardTiers.querySelectorAll(".reward-tier");
      tiers.forEach((el) => {
        const tier = Number(el.dataset.tier);
        el.classList.toggle("active", tier === state.rewardTier);
      });
      const ready = state.angleLocked && Boolean(state.selectedCoord) && Boolean(state.selectedQuadrant) && !state.isResetting;
      this.dockBtn.classList.toggle("ready", ready);
      this.dockBtn.textContent = ready ? `DOCK CABIN (${"\u2605".repeat(state.rewardTier)})` : "DOCK CABIN";
    }
    rebuildCoordChips(choices) {
      this.coordGrid.innerHTML = "";
      this.coordButtons = [];
      choices.forEach((coord) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "coord-chip";
        btn.dataset.coord = coord;
        btn.textContent = coord;
        btn.addEventListener("click", () => {
          this.callbacks.onSelectCoord(coord);
        });
        this.coordGrid.appendChild(btn);
        this.coordButtons.push(btn);
      });
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    highScore: 0,
    bestStreak: 0,
    totalStars: 0,
    highestShift: 1
  };
  async function waitForFonts() {
    if (!document.fonts?.ready) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1200))
    ]);
  }
  async function bootstrap() {
    await waitForFonts();
    const savedRaw = await loadState("twilight_radian_save_v1", DEFAULT_SAVE);
    const saveData = {
      highScore: Number.isFinite(savedRaw?.highScore) ? Number(savedRaw.highScore) : 0,
      bestStreak: Number.isFinite(savedRaw?.bestStreak) ? Number(savedRaw.bestStreak) : 0,
      totalStars: Number.isFinite(savedRaw?.totalStars) ? Number(savedRaw.totalStars) : 0,
      highestShift: Number.isFinite(savedRaw?.highestShift) ? Number(savedRaw.highestShift) : 1
    };
    const audio = new TwilightAudio();
    void audio.initAndLoad();
    const scene = new FerrisWheelScene();
    const ui = new ConsoleUI({
      onStartGame: () => {
        audio.unlockAndStartBgm();
        scene.startShift(1);
      },
      onNextShift: () => {
        const next = scene.getStateSnapshot().shift + 1;
        scene.startShift(next);
      },
      onReplayShift: () => {
        const curr = scene.getStateSnapshot().shift;
        scene.startShift(curr);
      },
      onStepStop: (deltaStops) => {
        scene.stepToStop(deltaStops);
      },
      onNudgeDeg: (deltaDeg) => {
        scene.nudgeDegrees(deltaDeg);
      },
      onSelectCoord: (coord) => {
        scene.selectCoord(coord);
      },
      onSelectQuadrant: (quad) => {
        scene.selectQuadrant(quad);
      },
      onAttemptDock: () => {
        scene.attemptDock();
      },
      onToggleHint: () => {
        scene.toggleHint();
      },
      onToggleMute: () => {
        const muted = audio.toggleMute();
        ui.setMutedLabel(muted);
      }
    });
    ui.setHighScoreBanner(saveData.highScore, saveData.bestStreak);
    ui.setMutedLabel(audio.isMuted());
    scene.configure(
      audio,
      {
        onStateChange: (snapshot, order, nearestStopLabel) => {
          ui.sync(snapshot, order, nearestStopLabel);
          if (window.game) {
            window.game.state = snapshot;
          }
        },
        onFeedback: (text, tone) => {
          ui.setFeedback(text, tone);
        },
        onShiftComplete: (shift, score, stars, accuracyPct) => {
          ui.showShiftSummary(shift, score, stars, accuracyPct);
        },
        onPersistStats: (score, bestStreak, stars, shift) => {
          saveData.highScore = Math.max(saveData.highScore, score);
          saveData.bestStreak = Math.max(saveData.bestStreak, bestStreak);
          saveData.totalStars = Math.max(saveData.totalStars, stars);
          saveData.highestShift = Math.max(saveData.highestShift, shift);
          ui.setHighScoreBanner(saveData.highScore, saveData.bestStreak);
          void saveState("twilight_radian_save_v1", saveData);
        }
      },
      saveData.bestStreak
    );
    registerAutoSave(
      () => ({ twilight_radian_save_v1: saveData }),
      { intervalMs: 15e3 }
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b0d21",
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
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      state: scene.getStateSnapshot(),
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        if (window.game) {
          window.game.state = scene.getStateSnapshot();
        }
      },
      pause: () => scene.setPaused(true),
      resume: () => scene.setPaused(false),
      startShift: (shift = 1) => scene.startShift(shift),
      setAngleRad: (rad) => scene.setAngleRadDirect(rad),
      selectCoord: (coord) => scene.selectCoord(coord),
      selectQuadrant: (quad) => scene.selectQuadrant(quad),
      attemptDock: () => scene.attemptDock()
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUFKWmljZy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9GZXJyaXNXaGVlbFNjZW5lLnRzIiwgIi4uL3NyYy91bml0Q2lyY2xlLnRzIiwgIi4uL3NyYy91aS9Db25zb2xlVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFR3aWxpZ2h0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEZlcnJpc1doZWVsU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9GZXJyaXNXaGVlbFNjZW5lJztcbmltcG9ydCB7IENvbnNvbGVVSSB9IGZyb20gJy4vdWkvQ29uc29sZVVJJztcbmltcG9ydCB7IFBsYXllclNhdmVEYXRhLCBRdWFkcmFudEtleSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFBsYXllclNhdmVEYXRhID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIHRvdGFsU3RhcnM6IDAsXG4gIGhpZ2hlc3RTaGlmdDogMSxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIHdhaXRGb3JGb250cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKCFkb2N1bWVudC5mb250cz8ucmVhZHkpIHJldHVybjtcbiAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gIF0pO1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHdhaXRGb3JGb250cygpO1xuXG4gIGNvbnN0IHNhdmVkUmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8UGxheWVyU2F2ZURhdGE+PigndHdpbGlnaHRfcmFkaWFuX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICBjb25zdCBzYXZlRGF0YTogUGxheWVyU2F2ZURhdGEgPSB7XG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRSYXc/LmhpZ2hTY29yZSkgPyBOdW1iZXIoc2F2ZWRSYXcuaGlnaFNjb3JlKSA6IDAsXG4gICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHNhdmVkUmF3Py5iZXN0U3RyZWFrKSA/IE51bWJlcihzYXZlZFJhdy5iZXN0U3RyZWFrKSA6IDAsXG4gICAgdG90YWxTdGFyczogTnVtYmVyLmlzRmluaXRlKHNhdmVkUmF3Py50b3RhbFN0YXJzKSA/IE51bWJlcihzYXZlZFJhdy50b3RhbFN0YXJzKSA6IDAsXG4gICAgaGlnaGVzdFNoaWZ0OiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRSYXc/LmhpZ2hlc3RTaGlmdCkgPyBOdW1iZXIoc2F2ZWRSYXcuaGlnaGVzdFNoaWZ0KSA6IDEsXG4gIH07XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgVHdpbGlnaHRBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXRBbmRMb2FkKCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgRmVycmlzV2hlZWxTY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IENvbnNvbGVVSSh7XG4gICAgb25TdGFydEdhbWU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzY2VuZS5zdGFydFNoaWZ0KDEpO1xuICAgIH0sXG4gICAgb25OZXh0U2hpZnQ6ICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCkuc2hpZnQgKyAxO1xuICAgICAgc2NlbmUuc3RhcnRTaGlmdChuZXh0KTtcbiAgICB9LFxuICAgIG9uUmVwbGF5U2hpZnQ6ICgpID0+IHtcbiAgICAgIGNvbnN0IGN1cnIgPSBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCkuc2hpZnQ7XG4gICAgICBzY2VuZS5zdGFydFNoaWZ0KGN1cnIpO1xuICAgIH0sXG4gICAgb25TdGVwU3RvcDogKGRlbHRhU3RvcHM6IG51bWJlcikgPT4ge1xuICAgICAgc2NlbmUuc3RlcFRvU3RvcChkZWx0YVN0b3BzKTtcbiAgICB9LFxuICAgIG9uTnVkZ2VEZWc6IChkZWx0YURlZzogbnVtYmVyKSA9PiB7XG4gICAgICBzY2VuZS5udWRnZURlZ3JlZXMoZGVsdGFEZWcpO1xuICAgIH0sXG4gICAgb25TZWxlY3RDb29yZDogKGNvb3JkOiBzdHJpbmcpID0+IHtcbiAgICAgIHNjZW5lLnNlbGVjdENvb3JkKGNvb3JkKTtcbiAgICB9LFxuICAgIG9uU2VsZWN0UXVhZHJhbnQ6IChxdWFkOiBRdWFkcmFudEtleSkgPT4ge1xuICAgICAgc2NlbmUuc2VsZWN0UXVhZHJhbnQocXVhZCk7XG4gICAgfSxcbiAgICBvbkF0dGVtcHREb2NrOiAoKSA9PiB7XG4gICAgICBzY2VuZS5hdHRlbXB0RG9jaygpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVIaW50OiAoKSA9PiB7XG4gICAgICBzY2VuZS50b2dnbGVIaW50KCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0SGlnaFNjb3JlQmFubmVyKHNhdmVEYXRhLmhpZ2hTY29yZSwgc2F2ZURhdGEuYmVzdFN0cmVhayk7XG4gIHVpLnNldE11dGVkTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBzY2VuZS5jb25maWd1cmUoXG4gICAgYXVkaW8sXG4gICAge1xuICAgICAgb25TdGF0ZUNoYW5nZTogKHNuYXBzaG90LCBvcmRlciwgbmVhcmVzdFN0b3BMYWJlbCkgPT4ge1xuICAgICAgICB1aS5zeW5jKHNuYXBzaG90LCBvcmRlciwgbmVhcmVzdFN0b3BMYWJlbCk7XG4gICAgICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gc25hcHNob3Q7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBvbkZlZWRiYWNrOiAodGV4dCwgdG9uZSkgPT4ge1xuICAgICAgICB1aS5zZXRGZWVkYmFjayh0ZXh0LCB0b25lKTtcbiAgICAgIH0sXG4gICAgICBvblNoaWZ0Q29tcGxldGU6IChzaGlmdCwgc2NvcmUsIHN0YXJzLCBhY2N1cmFjeVBjdCkgPT4ge1xuICAgICAgICB1aS5zaG93U2hpZnRTdW1tYXJ5KHNoaWZ0LCBzY29yZSwgc3RhcnMsIGFjY3VyYWN5UGN0KTtcbiAgICAgIH0sXG4gICAgICBvblBlcnNpc3RTdGF0czogKHNjb3JlLCBiZXN0U3RyZWFrLCBzdGFycywgc2hpZnQpID0+IHtcbiAgICAgICAgc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2F2ZURhdGEuaGlnaFNjb3JlLCBzY29yZSk7XG4gICAgICAgIHNhdmVEYXRhLmJlc3RTdHJlYWsgPSBNYXRoLm1heChzYXZlRGF0YS5iZXN0U3RyZWFrLCBiZXN0U3RyZWFrKTtcbiAgICAgICAgc2F2ZURhdGEudG90YWxTdGFycyA9IE1hdGgubWF4KHNhdmVEYXRhLnRvdGFsU3RhcnMsIHN0YXJzKTtcbiAgICAgICAgc2F2ZURhdGEuaGlnaGVzdFNoaWZ0ID0gTWF0aC5tYXgoc2F2ZURhdGEuaGlnaGVzdFNoaWZ0LCBzaGlmdCk7XG4gICAgICAgIHVpLnNldEhpZ2hTY29yZUJhbm5lcihzYXZlRGF0YS5oaWdoU2NvcmUsIHNhdmVEYXRhLmJlc3RTdHJlYWspO1xuICAgICAgICB2b2lkIHNhdmVTdGF0ZSgndHdpbGlnaHRfcmFkaWFuX3NhdmVfdjEnLCBzYXZlRGF0YSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2F2ZURhdGEuYmVzdFN0cmVha1xuICApO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4gKHsgdHdpbGlnaHRfcmFkaWFuX3NhdmVfdjE6IHNhdmVEYXRhIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTUwMDAgfVxuICApO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMGQyMScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0cyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpLFxuICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2U6ICgpID0+IHNjZW5lLnNldFBhdXNlZCh0cnVlKSxcbiAgICByZXN1bWU6ICgpID0+IHNjZW5lLnNldFBhdXNlZChmYWxzZSksXG4gICAgc3RhcnRTaGlmdDogKHNoaWZ0ID0gMSkgPT4gc2NlbmUuc3RhcnRTaGlmdChzaGlmdCksXG4gICAgc2V0QW5nbGVSYWQ6IChyYWQ6IG51bWJlcikgPT4gc2NlbmUuc2V0QW5nbGVSYWREaXJlY3QocmFkKSxcbiAgICBzZWxlY3RDb29yZDogKGNvb3JkOiBzdHJpbmcpID0+IHNjZW5lLnNlbGVjdENvb3JkKGNvb3JkKSxcbiAgICBzZWxlY3RRdWFkcmFudDogKHF1YWQ6IFF1YWRyYW50S2V5KSA9PiBzY2VuZS5zZWxlY3RRdWFkcmFudChxdWFkKSxcbiAgICBhdHRlbXB0RG9jazogKCkgPT4gc2NlbmUuYXR0ZW1wdERvY2soKSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBUd2lsaWdodEF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUaWNrVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0d2lsaWdodF9yYWRpYW5fd2hlZWxfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0QW5kTG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vdHdpbGlnaHRfYm9hcmR3YWxrX2JnbS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZnhEZXN0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IGRlc3Q6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIGRlc3QgfTtcbiAgfVxuXG4gIC8qKiBTdWJ0bGUgYnJhc3MtcmF0Y2hldCB0aWNrIHdoZW4gcGFzc2luZyBhIHVuaXQtY2lyY2xlIHN0b3AgKi9cbiAgcHVibGljIHBsYXlXaGVlbFRpY2soKTogdm9pZCB7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5nZXRTZnhEZXN0KCk7XG4gICAgaWYgKCFvdXQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBvdXQuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RUaWNrVGltZSA8IDAuMDU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0VGlja1RpbWUgPSBub3c7XG5cbiAgICBjb25zdCBvc2MgPSBvdXQuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gb3V0LmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNDAsIG5vdyArIDAuMDMyKTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIG5vdyArIDAuMDA0KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMDM2KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQuZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNCk7XG4gIH1cblxuICAvKiogV2FybSBjcnlzdGFsIGNoaW1lIHdoZW4gdGhlIGNhYmluIGFsaWducyB3aXRoIHRoZSB0YXJnZXQgYW5nbGUgKi9cbiAgcHVibGljIHBsYXlBbmdsZUxvY2soKTogdm9pZCB7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5nZXRTZnhEZXN0KCk7XG4gICAgaWYgKCFvdXQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBvdXQuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzU4Ny4zMywgODgwXTsgLy8gRDUgLT4gQTUgbHVtaW5vdXMgZmlmdGhcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDY1O1xuICAgICAgY29uc3Qgb3NjID0gb3V0LmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gb3V0LmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjI4KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0LmRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMyk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogQ3Jpc3AgY29vcmRpbmF0ZS9xdWFkcmFudCBjaGlwIHNuYXAgKi9cbiAgcHVibGljIHBsYXlDaGlwU25hcCgpOiB2b2lkIHtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmdldFNmeERlc3QoKTtcbiAgICBpZiAoIW91dCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IG91dC5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gb3V0LmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IG91dC5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3NjAsIG5vdyArIDAuMDU1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTIsIG5vdyArIDAuMDA4KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMDc1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQuZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOCk7XG4gIH1cblxuICAvKiogU3BhcmtsaW5nIGRvY2tpbmcgZmFuZmFyZSBzY2FsZWQgdG8gMSwgMiwgb3IgMyBzdGFyIHJld2FyZCBkcm9wcyAqL1xuICBwdWJsaWMgcGxheURvY2tGYW5mYXJlKHJld2FyZENvdW50OiAxIHwgMiB8IDMpOiB2b2lkIHtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmdldFNmeERlc3QoKTtcbiAgICBpZiAoIW91dCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IG91dC5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2hvcmRzOiBSZWNvcmQ8MSB8IDIgfCAzLCBudW1iZXJbXT4gPSB7XG4gICAgICAxOiBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV0sXG4gICAgICAyOiBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XSxcbiAgICAgIDM6IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCA5ODcuNzcsIDExNzQuNjYsIDEzMTguNTFdLFxuICAgIH07XG4gICAgY29uc3Qgbm90ZXMgPSBjaG9yZHNbcmV3YXJkQ291bnRdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDY7XG4gICAgICBjb25zdCBvc2MgPSBvdXQuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBvdXQuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ICUgMiA9PT0gMCA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCB0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC40Mik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dC5kZXN0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ1KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBHZW50bGUgZGVzY2VuZGluZyB0d2lsaWdodCBicmVlemUgd2hvb3NoIG9uIG1pc3MvcmVzZXQgKi9cbiAgcHVibGljIHBsYXlHZW50bGVSZXNldCgpOiB2b2lkIHtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmdldFNmeERlc3QoKTtcbiAgICBpZiAoIW91dCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IG91dC5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gb3V0LmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IG91dC5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxOTUsIG5vdyArIDAuMzQpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjM4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQuZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC40KTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBQYXNzZW5nZXJPcmRlcixcbiAgUXVhZHJhbnRLZXksXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIFVOSVRfQ0lSQ0xFX1NUT1BTLFxuICBmaW5kTmVhcmVzdFN0b3AsXG4gIGdlbmVyYXRlU2hpZnRPcmRlcnMsXG4gIGdldFF1YWRyYW50TmFtZSxcbiAgbm9ybWFsaXplQW5nbGVSYWQsXG4gIHNob3J0ZXN0QW5nbGVEaWZmLFxufSBmcm9tICcuLi91bml0Q2lyY2xlJztcbmltcG9ydCB7IFR3aWxpZ2h0QXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVIb29rcyB7XG4gIG9uU3RhdGVDaGFuZ2U6IChcbiAgICBzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QsXG4gICAgb3JkZXI6IFBhc3Nlbmdlck9yZGVyIHwgbnVsbCxcbiAgICBuZWFyZXN0U3RvcExhYmVsOiBzdHJpbmdcbiAgKSA9PiB2b2lkO1xuICBvbkZlZWRiYWNrOiAodGV4dDogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnc3VjY2VzcycgfCAnZ2VudGxlJykgPT4gdm9pZDtcbiAgb25TaGlmdENvbXBsZXRlOiAoc2hpZnQ6IG51bWJlciwgc2NvcmU6IG51bWJlciwgc3RhcnM6IG51bWJlciwgYWNjdXJhY3lQY3Q6IG51bWJlcikgPT4gdm9pZDtcbiAgb25QZXJzaXN0U3RhdHM6IChzY29yZTogbnVtYmVyLCBiZXN0U3RyZWFrOiBudW1iZXIsIHN0YXJzOiBudW1iZXIsIHNoaWZ0OiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBUd2lua2xlU3RhciB7XG4gIHhGcmFjOiBudW1iZXI7XG4gIHlGcmFjOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2F0ZXJTaGltbWVyIHtcbiAgeEZyYWM6IG51bWJlcjtcbiAgeUZyYWM6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZseWluZ1Jld2FyZCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzdGFydFg6IG51bWJlcjtcbiAgc3RhcnRZOiBudW1iZXI7XG4gIGN0cmxYOiBudW1iZXI7XG4gIGN0cmxZOiBudW1iZXI7XG4gIGVuZFg6IG51bWJlcjtcbiAgZW5kWTogbnVtYmVyO1xuICB0OiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG59XG5cbmNvbnN0IEFOR0xFX0xPQ0tfVE9MRVJBTkNFX1JBRCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKDguNSk7XG5jb25zdCBNQUdORVRJQ19TTkFQX1RPTEVSQU5DRV9SQUQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCg3LjUpO1xuY29uc3QgQ0FCSU5fQ09VTlQgPSA4O1xuXG5leHBvcnQgY2xhc3MgRmVycmlzV2hlZWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBUd2lsaWdodEF1ZGlvO1xuICBwcml2YXRlIGhvb2tzITogU2NlbmVIb29rcztcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzaGlmdCA9IDE7XG4gIHByaXZhdGUgb3JkZXJzOiBQYXNzZW5nZXJPcmRlcltdID0gW107XG4gIHByaXZhdGUgb3JkZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgc3RhcnMgPSAwO1xuICBwcml2YXRlIHNoaWZ0QXR0ZW1wdHMgPSAwO1xuICBwcml2YXRlIHNoaWZ0U3VjY2Vzc2VzID0gMDtcblxuICAvLyBXaGVlbCBwaHlzaWNzICYgYW5nbGVcbiAgcHJpdmF0ZSB3aGVlbEFuZ2xlUmFkID0gMDsgLy8gQWN0aXZlIGNhYmluIGFuZ2xlIGluIHN0YW5kYXJkIG1hdGggcmFkaWFucyAoMCA9ICt4IHJpZ2h0LCBDQ1cgcG9zaXRpdmUpXG4gIHByaXZhdGUgYW5ndWxhclZlbCA9IDA7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ1doZWVsID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ0xhc3RQb2ludGVyQW5nbGUgPSAwO1xuICBwcml2YXRlIGxhc3RTdG9wSW5kZXggPSAwO1xuICBwcml2YXRlIHdhc0FuZ2xlTG9ja2VkID0gZmFsc2U7XG5cbiAgLy8gR2VudGxlIHJlc2V0IGFuaW1hdGlvbiBzdGF0ZVxuICBwcml2YXRlIGlzUmVzZXR0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzZXRTdGFydEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSByZXNldFRhcmdldEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSByZXNldEVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHJlc2V0RHVyYXRpb24gPSAxLjA1O1xuXG4gIC8vIE9wZXJhdG9yIHNlbGVjdGlvbnNcbiAgcHJpdmF0ZSBzZWxlY3RlZENvb3JkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFF1YWRyYW50OiBRdWFkcmFudEtleSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhpbnRzRW5hYmxlZCA9IGZhbHNlO1xuXG4gIC8vIFRpbWluZyByZXdhcmQgZHJvcCBjeWNsZSAoMSAtPiAyIC0+IDMpXG4gIHByaXZhdGUgcmV3YXJkQ3ljbGVUaW1lciA9IDA7XG4gIHByaXZhdGUgcmV3YXJkVGllcjogMSB8IDIgfCAzID0gMTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgKGNvbXB1dGVkIGluIGxheW91dFNjZW5lKVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSB3aGVlbENYID0gNDMwO1xuICBwcml2YXRlIHdoZWVsQ1kgPSAzNjU7XG4gIHByaXZhdGUgd2hlZWxSID0gMjE1O1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYW1iaWVudEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdHJ1Y3R1cmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2hlZWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ3VpZGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3BlcmF0b3JCb290aCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjYWJpbnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgY2FiaW5Td2F5QW5nbGVzOiBudW1iZXJbXSA9IFtdO1xuXG4gIHByaXZhdGUgc3RvcExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGF4aXNMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBxdWFkcmFudExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGNvc0JhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2luQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhY3RpdmVUYWdCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhY3RpdmVUYWdUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGxhdGZvcm1MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgdHdpbmtsZVN0YXJzOiBUd2lua2xlU3RhcltdID0gW107XG4gIHByaXZhdGUgd2F0ZXJTaGltbWVyczogV2F0ZXJTaGltbWVyW10gPSBbXTtcbiAgcHJpdmF0ZSBmbHlpbmdSZXdhcmRzOiBGbHlpbmdSZXdhcmRbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nVGV4dHM6IEFycmF5PHtcbiAgICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB2eTogbnVtYmVyO1xuICAgIGxpZmU6IG51bWJlcjtcbiAgICBtYXhMaWZlOiBudW1iZXI7XG4gIH0+ID0gW107XG5cbiAgLy8gSW5wdXQga2V5c1xuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlBITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlRITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlFITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlIITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlNITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTcGFjZSE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RW50ZXIhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuXG4gIHByaXZhdGUgZWxhcHNlZFRvdGFsID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZFNpbSA9IGZhbHNlO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0ZlcnJpc1doZWVsU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZShhdWRpbzogVHdpbGlnaHRBdWRpbywgaG9va3M6IFNjZW5lSG9va3MsIGluaXRpYWxCZXN0U3RyZWFrOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5ob29rcyA9IGhvb2tzO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IGluaXRpYWxCZXN0U3RyZWFrO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19ib2FyZHdhbGsnLCAnYXNzZXRzL2JhY2tncm91bmRzL3R3aWxpZ2h0X2JvYXJkd2Fsa19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvbmRvbGFfY2FiaW4nLCAnYXNzZXRzL3Nwcml0ZXMvZ29uZG9sYV9jYWJpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Jld2FyZF90b2tlbicsICdhc3NldHMvc3ByaXRlcy9yZXdhcmRfdG9rZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcGVyYXRvcl9ib290aCcsICdhc3NldHMvc3ByaXRlcy9vcGVyYXRvcl9ib290aC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biByZWZlcmVuY2VzIGNsZWFubHkgKFBoYXNlciBzaW5nbGV0b24gc2NlbmUgc2FmZWd1YXJkKVxuICAgIHRoaXMuY2FiaW5zID0gW107XG4gICAgdGhpcy5jYWJpblN3YXlBbmdsZXMgPSBbXTtcbiAgICB0aGlzLnN0b3BMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmF4aXNMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnF1YWRyYW50TGFiZWxzID0gW107XG4gICAgdGhpcy5mbHlpbmdSZXdhcmRzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzID0gW107XG4gICAgdGhpcy5pc0RyYWdnaW5nV2hlZWwgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdMYXN0UG9pbnRlckFuZ2xlID0gMDtcbiAgICB0aGlzLmlzUmVzZXR0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5hbmd1bGFyVmVsID0gMDtcbiAgICB0aGlzLnJld2FyZFRpZXIgPSAxO1xuICAgIHRoaXMucmV3YXJkQ3ljbGVUaW1lciA9IDA7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGltYWdlXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JnX2JvYXJkd2FsaycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBBbWJpZW50IHR3aWxpZ2h0IHN0YXJzICYgc2hpbW1lcmluZyB3YXRlciBsaWdodHNcbiAgICB0aGlzLmluaXRBbWJpZW50UGFydGljbGVzKCk7XG4gICAgdGhpcy5hbWJpZW50R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcblxuICAgIC8vIDIuIFdoZWVsIHBpZXIgc3RydWN0dXJlICYgb3BlcmF0b3IgYm9vdGhcbiAgICB0aGlzLnN0cnVjdHVyZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5vcGVyYXRvckJvb3RoID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29wZXJhdG9yX2Jvb3RoJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyAzLiBVbml0IGNpcmNsZSB3aGVlbCAmIHNwb2tlc1xuICAgIHRoaXMud2hlZWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gNC4gUXVhZHJhbnQgd2F0ZXJtYXJrIGxhYmVsc1xuICAgIGNvbnN0IHF1YWREZWZzOiBBcnJheTx7IHRleHQ6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9PiA9IFtcbiAgICAgIHsgdGV4dDogJ1EgSVxcbkFsbCArJywgY29sb3I6ICcjNWVmZmI4JyB9LFxuICAgICAgeyB0ZXh0OiAnUSBJSVxcblNpbiArJywgY29sb3I6ICcjZmY4NWQwJyB9LFxuICAgICAgeyB0ZXh0OiAnUSBJSUlcXG5UYW4gKycsIGNvbG9yOiAnI2ZmZDE2NicgfSxcbiAgICAgIHsgdGV4dDogJ1EgSVZcXG5Db3MgKycsIGNvbG9yOiAnIzVlZWFmZicgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgcWQgb2YgcXVhZERlZnMpIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHFkLnRleHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IHFkLmNvbG9yLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDkwZDIyJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0QWxwaGEoMC41NSlcbiAgICAgICAgLnNldERlcHRoKDUpO1xuICAgICAgdGhpcy5xdWFkcmFudExhYmVscy5wdXNoKHR4dCk7XG4gICAgfVxuXG4gICAgLy8gNS4gQXhpcyBlbmRwb2ludCBsYWJlbHNcbiAgICBjb25zdCBheGlzVGV4dHMgPSBbJygxLCAwKScsICcoMCwgMSknLCAnKC0xLCAwKScsICcoMCwgLTEpJ107XG4gICAgZm9yIChjb25zdCBhdCBvZiBheGlzVGV4dHMpIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGF0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2I4YzhmNScsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMSwgMTUsIDM4LCAwLjcyKScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoNik7XG4gICAgICB0aGlzLmF4aXNMYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIC8vIDYuIDE2IFJhZGlhbiBzdG9wIGxhYmVscyBhcm91bmQgdGhlIG91dGVyIHJpbVxuICAgIGZvciAoY29uc3Qgc3RvcCBvZiBVTklUX0NJUkNMRV9TVE9QUykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgc3RvcC5yYWRMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNkOGU2ZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNzBhMWQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIHRoaXMuc3RvcExhYmVscy5wdXNoKHR4dCk7XG4gICAgfVxuXG4gICAgLy8gNy4gTGl2ZSBzaW4vY29zIHByb2plY3Rpb24gZ3JhcGhpY3MgJiBiYWRnZXNcbiAgICB0aGlzLmd1aWRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuY29zQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ2NvcyBcdTAzQjggPSAxLjAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNWVlYWZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LCAxNiwgNDAsIDAuODgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5zaW5CYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnc2luIFx1MDNCOCA9IDAuMDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZjdhZDAnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI4LCAxMCwgMzYsIDAuODgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5wbGF0Zm9ybUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICd5ID0gc2luIFx1MDNCOCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTQsIDE4LCA0NCwgMC44NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyA4LiA4IEdvbmRvbGEgY2FiaW5zIChpbmRleCAwIGlzIHRoZSBBY3RpdmUgT3BlcmF0b3IgQ2FiaW4hKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ0FCSU5fQ09VTlQ7IGkrKykge1xuICAgICAgY29uc3QgY2FiaW4gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ29uZG9sYV9jYWJpbicpLnNldE9yaWdpbigwLjUsIDAuMTYpLnNldERlcHRoKGkgPT09IDAgPyA5IDogOCk7XG4gICAgICBpZiAoaSA+IDApIHtcbiAgICAgICAgY2FiaW4uc2V0QWxwaGEoMC42Mik7XG4gICAgICB9XG4gICAgICB0aGlzLmNhYmlucy5wdXNoKGNhYmluKTtcbiAgICAgIHRoaXMuY2FiaW5Td2F5QW5nbGVzLnB1c2goMCk7XG4gICAgfVxuXG4gICAgLy8gOS4gQWN0aXZlIENhYmluIFJhZGljYWwgQ29vcmRpbmF0ZSBQb3B1cCBUYWdcbiAgICB0aGlzLmFjdGl2ZVRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG4gICAgdGhpcy5hY3RpdmVUYWdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMGEwZjJjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIDEwLiBJbnB1dCBsaXN0ZW5lcnNcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICAvLyAxMS4gTGF5b3V0ICYgcmVzaXplIGhhbmRsZXJcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFByZXBhcmUgU2hpZnQgMSBvcmRlcnMgaW4gYmFja2dyb3VuZCBzbyB0aXRsZSBzY3JlZW4gaGFzIGxpdmUgc3Bpbm5pbmcgd2hlZWxcbiAgICB0aGlzLm9yZGVycyA9IGdlbmVyYXRlU2hpZnRPcmRlcnMoMSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEFtYmllbnRQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgdGhpcy50d2lua2xlU3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMudHdpbmtsZVN0YXJzLnB1c2goe1xuICAgICAgICB4RnJhYzogKGkgKiAwLjE3MyArIDAuMDUpICUgMC45NixcbiAgICAgICAgeUZyYWM6IDAuMDMgKyAoKGkgKiAwLjI5MSkgJSAwLjQyKSxcbiAgICAgICAgcmFkaXVzOiAxICsgKGkgJSAzKSAqIDAuNjUsXG4gICAgICAgIHBoYXNlOiBpICogMS4xNyxcbiAgICAgICAgc3BlZWQ6IDEuMiArIChpICUgNCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMud2F0ZXJTaGltbWVycyA9IFtdO1xuICAgIGNvbnN0IHNoaW1tZXJDb2xvcnMgPSBbMHg1ZWVhZmYsIDB4ZmY2NmM0LCAweGZmZDE2Nl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLndhdGVyU2hpbW1lcnMucHVzaCh7XG4gICAgICAgIHhGcmFjOiAwLjA1ICsgKChpICogMC4yMzcpICUgMC44OCksXG4gICAgICAgIHlGcmFjOiAwLjcyICsgKChpICogMC4xMzEpICUgMC4yNCksXG4gICAgICAgIHdpZHRoOiAxOCArIChpICUgNSkgKiAxNCxcbiAgICAgICAgY29sb3I6IHNoaW1tZXJDb2xvcnNbaSAlIHNoaW1tZXJDb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjgzLFxuICAgICAgICBzcGVlZDogMS40ICsgKGkgJSAzKSAqIDAuNTUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5QSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKTtcbiAgICAgIHRoaXMua2V5RCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcbiAgICAgIHRoaXMua2V5USA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKTtcbiAgICAgIHRoaXMua2V5RSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKTtcbiAgICAgIHRoaXMua2V5SCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5IKTtcbiAgICAgIHRoaXMua2V5TSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5NKTtcbiAgICAgIHRoaXMua2V5U3BhY2UgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgICAgdGhpcy5rZXlFbnRlciA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUik7XG5cbiAgICAgIHRoaXMua2V5US5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc3RlcFRvU3RvcCgtMSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5RS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc3RlcFRvU3RvcCgxKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlILm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy50b2dnbGVIaW50KCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5TS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IG9uQWN0aW9uS2V5ID0gKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoMSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdERvY2soKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3NoaWZ0X2NvbXBsZXRlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0ICsgMSk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICB0aGlzLmtleVNwYWNlLm9uKCdkb3duJywgb25BY3Rpb25LZXkpO1xuICAgICAgdGhpcy5rZXlFbnRlci5vbignZG93bicsIG9uQWN0aW9uS2V5KTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIGRyYWcgZGlyZWN0bHkgb24gdGhlIEZlcnJpcyB3aGVlbFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzUmVzZXR0aW5nKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy53aGVlbENYO1xuICAgICAgY29uc3QgZHkgPSAtKHBvaW50ZXIueSAtIHRoaXMud2hlZWxDWSk7IC8vIFN0YW5kYXJkIG1hdGggWS11cFxuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDw9IHRoaXMud2hlZWxSICogMS40MiAmJiBkaXN0ID49IDE2KSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ1doZWVsID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kcmFnTGFzdFBvaW50ZXJBbmdsZSA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgICAgdGhpcy5hbmd1bGFyVmVsID0gMDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ1doZWVsIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1Jlc2V0dGluZykgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLndoZWVsQ1g7XG4gICAgICBjb25zdCBkeSA9IC0ocG9pbnRlci55IC0gdGhpcy53aGVlbENZKTtcbiAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCAxMikgcmV0dXJuO1xuICAgICAgY29uc3QgY3VyciA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgIGNvbnN0IGRlbHRhID0gc2hvcnRlc3RBbmdsZURpZmYoY3VyciwgdGhpcy5kcmFnTGFzdFBvaW50ZXJBbmdsZSk7XG4gICAgICB0aGlzLmRyYWdMYXN0UG9pbnRlckFuZ2xlID0gY3VycjtcbiAgICAgIHRoaXMuYXBwbHlBbmdsZURlbHRhKGRlbHRhKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdXaGVlbCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdXaGVlbCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNuYXBJZk5lYXJTdG9wKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgaCk7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kIGltYWdlIGNsZWFubHlcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyKTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHRoaXMudmlld1cgLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgICBjb25zdCBzY2FsZVkgPSB0aGlzLnZpZXdIIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkpO1xuICAgIH1cblxuICAgIC8vIFJlc2VydmUgc3BhY2UgZm9yIHRoZSByaWdodC1oYW5kIE9wZXJhdG9yIENvbnNvbGUgJiBUb3AgSFVEXG4gICAgY29uc3QgaXNDb21wYWN0ID0gdGhpcy52aWV3VyA8PSA5MjAgfHwgdGhpcy52aWV3SCA8PSA1MjA7XG4gICAgY29uc3QgY29uc29sZVJlc2VydmUgPSBNYXRoLm1pbihpc0NvbXBhY3QgPyAzMTQgOiAzNjgsIHRoaXMudmlld1cgKiAwLjQ2KTtcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaXNDb21wYWN0ID8gNTQgOiA2NjtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHRoaXMudmlld1cgLSBjb25zb2xlUmVzZXJ2ZSAtIDIwKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMDAsIHRoaXMudmlld0ggLSB0b3BSZXNlcnZlIC0gMjQpO1xuXG4gICAgdGhpcy53aGVlbFIgPSBNYXRoLm1heCg4OCwgTWF0aC5taW4oYXZhaWxXICogMC4zNjUsIGF2YWlsSCAqIDAuMzg1LCAyMzgpKTtcbiAgICB0aGlzLndoZWVsQ1ggPSAxNiArIGF2YWlsVyAqIDAuNTtcbiAgICB0aGlzLndoZWVsQ1kgPSB0b3BSZXNlcnZlICsgYXZhaWxIICogMC41MTtcblxuICAgIC8vIFBvc2l0aW9uIG9wZXJhdG9yIGJvb3RoIGF0IHRoZSBsb3dlci1sZWZ0IGJvYXJkd2FsayBiYXNlIG9mIHRoZSB3aGVlbFxuICAgIGlmICh0aGlzLm9wZXJhdG9yQm9vdGgpIHtcbiAgICAgIGNvbnN0IGJvb3RoU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLndoZWVsUiAvIDQ3MCwgMC4yNCwgMC41KTtcbiAgICAgIHRoaXMub3BlcmF0b3JCb290aC5zZXRTY2FsZShib290aFNjYWxlKTtcbiAgICAgIGNvbnN0IGRlY2tZID0gTWF0aC5taW4odGhpcy52aWV3SCAtIDgsIHRoaXMud2hlZWxDWSArIHRoaXMud2hlZWxSICogMS4yNCk7XG4gICAgICB0aGlzLm9wZXJhdG9yQm9vdGguc2V0UG9zaXRpb24oXG4gICAgICAgIE1hdGgubWF4KDU0LCB0aGlzLndoZWVsQ1ggLSB0aGlzLndoZWVsUiAqIDAuODgpLFxuICAgICAgICBkZWNrWVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBTY2FsZSBjYWJpbnMgcHJvcG9ydGlvbmFsbHkgdG8gd2hlZWwgcmFkaXVzXG4gICAgY29uc3QgYWN0aXZlQ2FiaW5TY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMud2hlZWxSIC8gNzgwLCAwLjE0LCAwLjI3KTtcbiAgICBjb25zdCBwYXNzaXZlQ2FiaW5TY2FsZSA9IGFjdGl2ZUNhYmluU2NhbGUgKiAwLjc4O1xuICAgIHRoaXMuY2FiaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGMuc2V0U2NhbGUoaSA9PT0gMCA/IGFjdGl2ZUNhYmluU2NhbGUgOiBwYXNzaXZlQ2FiaW5TY2FsZSk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiBxdWFkcmFudCB3YXRlcm1hcmtzIGluc2lkZSB0aGUgNCBxdWFkcmFudHNcbiAgICBjb25zdCBxT2Zmc2V0ID0gdGhpcy53aGVlbFIgKiAwLjQ0O1xuICAgIGNvbnN0IHFQb3NpdGlvbnMgPSBbXG4gICAgICB7IHg6IHRoaXMud2hlZWxDWCArIHFPZmZzZXQsIHk6IHRoaXMud2hlZWxDWSAtIHFPZmZzZXQgfSxcbiAgICAgIHsgeDogdGhpcy53aGVlbENYIC0gcU9mZnNldCwgeTogdGhpcy53aGVlbENZIC0gcU9mZnNldCB9LFxuICAgICAgeyB4OiB0aGlzLndoZWVsQ1ggLSBxT2Zmc2V0LCB5OiB0aGlzLndoZWVsQ1kgKyBxT2Zmc2V0IH0sXG4gICAgICB7IHg6IHRoaXMud2hlZWxDWCArIHFPZmZzZXQsIHk6IHRoaXMud2hlZWxDWSArIHFPZmZzZXQgfSxcbiAgICBdO1xuICAgIGNvbnN0IHFGb250U2l6ZSA9IHRoaXMud2hlZWxSIDwgMTQwID8gJzExcHgnIDogJzE0cHgnO1xuICAgIHRoaXMucXVhZHJhbnRMYWJlbHMuZm9yRWFjaCgobGJsLCBpZHgpID0+IHtcbiAgICAgIGxibC5zZXRGb250U2l6ZShxRm9udFNpemUpO1xuICAgICAgbGJsLnNldFBvc2l0aW9uKHFQb3NpdGlvbnNbaWR4XS54LCBxUG9zaXRpb25zW2lkeF0ueSk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiAxNiByYWRpYW4gc3RvcCBsYWJlbHMgYXJvdW5kIG91dGVyIHJpbVxuICAgIGNvbnN0IGxhYmVsUmFkaXVzID0gdGhpcy53aGVlbFIgKyAodGhpcy53aGVlbFIgPCAxNDUgPyAyMCA6IDI4KTtcbiAgICBjb25zdCBzdG9wRm9udFNpemUgPSB0aGlzLndoZWVsUiA8IDE0NSA/ICcxMHB4JyA6ICcxMnB4JztcbiAgICBVTklUX0NJUkNMRV9TVE9QUy5mb3JFYWNoKChzdG9wLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuc3RvcExhYmVsc1tpZHhdO1xuICAgICAgaWYgKCFsYmwpIHJldHVybjtcbiAgICAgIGxibC5zZXRGb250U2l6ZShzdG9wRm9udFNpemUpO1xuICAgICAgbGJsLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLndoZWVsQ1ggKyBNYXRoLmNvcyhzdG9wLnJhZCkgKiBsYWJlbFJhZGl1cyxcbiAgICAgICAgdGhpcy53aGVlbENZIC0gTWF0aC5zaW4oc3RvcC5yYWQpICogbGFiZWxSYWRpdXNcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiBheGlzIGxhYmVscyBzbGlnaHRseSBpbnNpZGUgdGhlIG91dGVyIHJpbSBhbG9uZyB0aGUgNCBheGVzXG4gICAgY29uc3QgYXhpc1IgPSB0aGlzLndoZWVsUiAqIDAuNzY7XG4gICAgY29uc3QgYXhpc09mZnNldHMgPSBbXG4gICAgICB7IHg6IHRoaXMud2hlZWxDWCArIGF4aXNSLCB5OiB0aGlzLndoZWVsQ1kgKyAxNCB9LFxuICAgICAgeyB4OiB0aGlzLndoZWVsQ1ggKyAyNiwgeTogdGhpcy53aGVlbENZIC0gYXhpc1IgfSxcbiAgICAgIHsgeDogdGhpcy53aGVlbENYIC0gYXhpc1IsIHk6IHRoaXMud2hlZWxDWSArIDE0IH0sXG4gICAgICB7IHg6IHRoaXMud2hlZWxDWCArIDI4LCB5OiB0aGlzLndoZWVsQ1kgKyBheGlzUiB9LFxuICAgIF07XG4gICAgdGhpcy5heGlzTGFiZWxzLmZvckVhY2goKGxibCwgaWR4KSA9PiB7XG4gICAgICBsYmwuc2V0VmlzaWJsZSh0aGlzLndoZWVsUiA+PSAxMzUpO1xuICAgICAgbGJsLnNldFBvc2l0aW9uKGF4aXNPZmZzZXRzW2lkeF0ueCwgYXhpc09mZnNldHNbaWR4XS55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZHJhd1N0cnVjdHVyZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RydWN0dXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnN0cnVjdHVyZUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBkZWNrWSA9IE1hdGgubWluKHRoaXMudmlld0ggLSA2LCB0aGlzLndoZWVsQ1kgKyB0aGlzLndoZWVsUiAqIDEuMjQpO1xuICAgIGNvbnN0IGxlZ1NwcmVhZCA9IHRoaXMud2hlZWxSICogMC43MjtcblxuICAgIC8vIEJvYXJkd2FsayBwaWVyIGRlY2sgc2lsaG91ZXR0ZSBhdCBib3R0b20gb2Ygd2hlZWxcbiAgICBnLmZpbGxTdHlsZSgweDExMTUzMCwgMC45Mik7XG4gICAgZy5maWxsUmVjdCgwLCBkZWNrWSAtIDYsIHRoaXMudmlld1csIHRoaXMudmlld0ggLSBkZWNrWSArIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZmZDE2NiwgMC41NSk7XG4gICAgZy5saW5lQmV0d2VlbigwLCBkZWNrWSAtIDYsIHRoaXMudmlld1csIGRlY2tZIC0gNik7XG5cbiAgICAvLyBTdXBwb3J0IEEtZnJhbWUgbGVncyBmcm9tIHdoZWVsIGh1YiB0byBwaWVyIGRlY2tcbiAgICBnLmxpbmVTdHlsZSg3LCAweDE2MWMzZCwgMC45NSk7XG4gICAgZy5saW5lQmV0d2Vlbih0aGlzLndoZWVsQ1gsIHRoaXMud2hlZWxDWSwgdGhpcy53aGVlbENYIC0gbGVnU3ByZWFkLCBkZWNrWSk7XG4gICAgZy5saW5lQmV0d2Vlbih0aGlzLndoZWVsQ1gsIHRoaXMud2hlZWxDWSwgdGhpcy53aGVlbENYICsgbGVnU3ByZWFkLCBkZWNrWSk7XG5cbiAgICBnLmxpbmVTdHlsZSgyLCAweDVlZWFmZiwgMC40Mik7XG4gICAgZy5saW5lQmV0d2Vlbih0aGlzLndoZWVsQ1gsIHRoaXMud2hlZWxDWSwgdGhpcy53aGVlbENYIC0gbGVnU3ByZWFkLCBkZWNrWSk7XG4gICAgZy5saW5lQmV0d2Vlbih0aGlzLndoZWVsQ1gsIHRoaXMud2hlZWxDWSwgdGhpcy53aGVlbENYICsgbGVnU3ByZWFkLCBkZWNrWSk7XG5cbiAgICAvLyBDcm9zcy1icmFjZVxuICAgIGNvbnN0IG1pZFkgPSB0aGlzLndoZWVsQ1kgKyAoZGVja1kgLSB0aGlzLndoZWVsQ1kpICogMC42MjtcbiAgICBjb25zdCBtaWRTcGFuID0gbGVnU3ByZWFkICogMC42MjtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDI2MzE1ZSwgMC45KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHRoaXMud2hlZWxDWCAtIG1pZFNwYW4sIG1pZFksIHRoaXMud2hlZWxDWCArIG1pZFNwYW4sIG1pZFkpO1xuXG4gICAgLy8gVmVydGljYWwgQm9hcmRpbmcgRWxldmF0b3IgUmFpbCBvbiB0aGUgcmlnaHQgb2YgdGhlIHdoZWVsIChmb3IgZXhhY3Qgc2luIFx1MDNCOCBoZWlnaHQgdmlzdWFsKVxuICAgIGNvbnN0IHJhaWxYID0gdGhpcy53aGVlbENYICsgdGhpcy53aGVlbFIgKyAodGhpcy53aGVlbFIgPCAxNDUgPyA0MiA6IDU2KTtcbiAgICBpZiAocmFpbFggPCB0aGlzLnZpZXdXIC0gMzIwKSB7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDJhMzU2OCwgMC44NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHJhaWxYLCB0aGlzLndoZWVsQ1kgLSB0aGlzLndoZWVsUiwgcmFpbFgsIHRoaXMud2hlZWxDWSArIHRoaXMud2hlZWxSKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZjY2YzQsIDAuNCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHJhaWxYIC0gNCwgdGhpcy53aGVlbENZIC0gdGhpcy53aGVlbFIsIHJhaWxYICsgNCwgdGhpcy53aGVlbENZIC0gdGhpcy53aGVlbFIpO1xuICAgICAgZy5saW5lQmV0d2VlbihyYWlsWCAtIDQsIHRoaXMud2hlZWxDWSwgcmFpbFggKyA0LCB0aGlzLndoZWVsQ1kpO1xuICAgICAgZy5saW5lQmV0d2VlbihyYWlsWCAtIDQsIHRoaXMud2hlZWxDWSArIHRoaXMud2hlZWxSLCByYWlsWCArIDQsIHRoaXMud2hlZWxDWSArIHRoaXMud2hlZWxSKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaGlmdChzaGlmdE51bWJlcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2hpZnQgPSBNYXRoLm1heCgxLCBzaGlmdE51bWJlcik7XG4gICAgdGhpcy5vcmRlcnMgPSBnZW5lcmF0ZVNoaWZ0T3JkZXJzKHRoaXMuc2hpZnQpO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDA7XG4gICAgdGhpcy5zaGlmdEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLnNoaWZ0U3VjY2Vzc2VzID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNlbGVjdGVkQ29vcmQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRRdWFkcmFudCA9IG51bGw7XG4gICAgdGhpcy5pc1Jlc2V0dGluZyA9IGZhbHNlO1xuICAgIHRoaXMud2FzQW5nbGVMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLndoZWVsQW5nbGVSYWQgPSAwO1xuICAgIHRoaXMuYW5ndWxhclZlbCA9IDA7XG4gICAgdGhpcy5yZXdhcmRDeWNsZVRpbWVyID0gMDtcbiAgICB0aGlzLnJld2FyZFRpZXIgPSAxO1xuXG4gICAgdGhpcy5ob29rcy5vbkZlZWRiYWNrKFxuICAgICAgYFNoaWZ0ICR7dGhpcy5zaGlmdH0gc3RhcnRlZCEgU3BpbiB0aGUgd2hlZWwgdG8gXHUwM0I4ID0gJHt0aGlzLmdldEN1cnJlbnRPcmRlcigpPy5wcm9tcHRMYWJlbCA/PyAnJ30sIHNuYXAgY29vcmRpbmF0ZXMsIGFuZCBkb2NrLmAsXG4gICAgICAnbmV1dHJhbCdcbiAgICApO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudE9yZGVyKCk6IFBhc3Nlbmdlck9yZGVyIHwgbnVsbCB7XG4gICAgaWYgKHRoaXMub3JkZXJJbmRleCA8IDAgfHwgdGhpcy5vcmRlckluZGV4ID49IHRoaXMub3JkZXJzLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMub3JkZXJzW3RoaXMub3JkZXJJbmRleF07XG4gIH1cblxuICBwdWJsaWMgc3RlcFRvU3RvcChkZWx0YVN0b3BzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzUmVzZXR0aW5nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IHsgaW5kZXggfSA9IGZpbmROZWFyZXN0U3RvcCh0aGlzLndoZWVsQW5nbGVSYWQpO1xuICAgIGNvbnN0IG5leHRJZHggPSAoaW5kZXggKyBkZWx0YVN0b3BzICsgVU5JVF9DSVJDTEVfU1RPUFMubGVuZ3RoKSAlIFVOSVRfQ0lSQ0xFX1NUT1BTLmxlbmd0aDtcbiAgICBjb25zdCB0YXJnZXRSYWQgPSBVTklUX0NJUkNMRV9TVE9QU1tuZXh0SWR4XS5yYWQ7XG4gICAgY29uc3QgZGlmZiA9IHNob3J0ZXN0QW5nbGVEaWZmKHRhcmdldFJhZCwgbm9ybWFsaXplQW5nbGVSYWQodGhpcy53aGVlbEFuZ2xlUmFkKSk7XG4gICAgdGhpcy5hcHBseUFuZ2xlRGVsdGEoZGlmZik7XG4gICAgdGhpcy5hdWRpby5wbGF5V2hlZWxUaWNrKCk7XG4gIH1cblxuICBwdWJsaWMgbnVkZ2VEZWdyZWVzKGRlbHRhRGVnOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzUmVzZXR0aW5nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXBwbHlBbmdsZURlbHRhKFBoYXNlci5NYXRoLkRlZ1RvUmFkKGRlbHRhRGVnKSk7XG4gICAgdGhpcy5zbmFwSWZOZWFyU3RvcCgpO1xuICB9XG5cbiAgcHVibGljIHNldEFuZ2xlUmFkRGlyZWN0KHJhZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aGVlbEFuZ2xlUmFkID0gcmFkO1xuICAgIHRoaXMuY2hlY2tBbmdsZUxvY2tDaGFuZ2UoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENvb3JkKGNvb3JkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzUmVzZXR0aW5nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2VsZWN0ZWRDb29yZCA9IGNvb3JkO1xuICAgIHRoaXMuYXVkaW8ucGxheUNoaXBTbmFwKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RRdWFkcmFudChxdWFkOiBRdWFkcmFudEtleSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNSZXNldHRpbmcpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zZWxlY3RlZFF1YWRyYW50ID0gcXVhZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDaGlwU25hcCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlSGludCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5oaW50c0VuYWJsZWQgPSAhdGhpcy5oaW50c0VuYWJsZWQ7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2hpcFNuYXAoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUFuZ2xlRGVsdGEoZGVsdGFSYWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2hlZWxBbmdsZVJhZCArPSBkZWx0YVJhZDtcblxuICAgIC8vIEdpdmUgY2FiaW5zIHN1YnRsZSBwZW5kdWx1bSBzd2F5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNhYmluU3dheUFuZ2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5jYWJpblN3YXlBbmdsZXNbaV0gPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgdGhpcy5jYWJpblN3YXlBbmdsZXNbaV0gLSBkZWx0YVJhZCAqIDAuNDUsXG4gICAgICAgIC0wLjMyLFxuICAgICAgICAwLjMyXG4gICAgICApO1xuICAgIH1cblxuICAgIGNvbnN0IG5lYXJlc3QgPSBmaW5kTmVhcmVzdFN0b3AodGhpcy53aGVlbEFuZ2xlUmFkKTtcbiAgICBpZiAobmVhcmVzdC5pbmRleCAhPT0gdGhpcy5sYXN0U3RvcEluZGV4KSB7XG4gICAgICB0aGlzLmxhc3RTdG9wSW5kZXggPSBuZWFyZXN0LmluZGV4O1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2hlZWxUaWNrKCk7XG4gICAgfVxuICAgIHRoaXMuY2hlY2tBbmdsZUxvY2tDaGFuZ2UoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzbmFwSWZOZWFyU3RvcCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZWFyZXN0ID0gZmluZE5lYXJlc3RTdG9wKHRoaXMud2hlZWxBbmdsZVJhZCk7XG4gICAgaWYgKE1hdGguYWJzKG5lYXJlc3QuZGlmZikgPD0gTUFHTkVUSUNfU05BUF9UT0xFUkFOQ0VfUkFEKSB7XG4gICAgICB0aGlzLndoZWVsQW5nbGVSYWQgLT0gbmVhcmVzdC5kaWZmO1xuICAgICAgdGhpcy5jaGVja0FuZ2xlTG9ja0NoYW5nZSgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGlzQW5nbGVMb2NrZWQoKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGlmICghb3JkZXIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkaWZmID0gTWF0aC5hYnMoc2hvcnRlc3RBbmdsZURpZmYobm9ybWFsaXplQW5nbGVSYWQodGhpcy53aGVlbEFuZ2xlUmFkKSwgb3JkZXIuc3RvcC5yYWQpKTtcbiAgICByZXR1cm4gZGlmZiA8PSBBTkdMRV9MT0NLX1RPTEVSQU5DRV9SQUQ7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQW5nbGVMb2NrQ2hhbmdlKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMuaXNBbmdsZUxvY2tlZCgpO1xuICAgIGlmIChsb2NrZWQgJiYgIXRoaXMud2FzQW5nbGVMb2NrZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QW5nbGVMb2NrKCk7XG4gICAgfVxuICAgIHRoaXMud2FzQW5nbGVMb2NrZWQgPSBsb2NrZWQ7XG4gIH1cblxuICBwdWJsaWMgYXR0ZW1wdERvY2soKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1Jlc2V0dGluZykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBpZiAoIW9yZGVyKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgdGhpcy5zaGlmdEF0dGVtcHRzKys7XG5cbiAgICBjb25zdCBhbmdsZU9rID0gdGhpcy5pc0FuZ2xlTG9ja2VkKCk7XG4gICAgY29uc3QgY29vcmRPayA9IHRoaXMuc2VsZWN0ZWRDb29yZCA9PT0gb3JkZXIuc3RvcC5jb29yZExhYmVsO1xuICAgIGNvbnN0IHF1YWRPayA9IHRoaXMuc2VsZWN0ZWRRdWFkcmFudCA9PT0gb3JkZXIuc3RvcC5xdWFkcmFudDtcblxuICAgIGlmIChhbmdsZU9rICYmIGNvb3JkT2sgJiYgcXVhZE9rKSB7XG4gICAgICAvLyBTbmFwIGNsZWFubHkgdG8gZXhhY3Qgc3RvcCBmb3IgY3Jpc3AgdmlzdWFsIGFsaWdubWVudFxuICAgICAgY29uc3QgZGlmZiA9IHNob3J0ZXN0QW5nbGVEaWZmKG9yZGVyLnN0b3AucmFkLCBub3JtYWxpemVBbmdsZVJhZCh0aGlzLndoZWVsQW5nbGVSYWQpKTtcbiAgICAgIHRoaXMud2hlZWxBbmdsZVJhZCArPSBkaWZmO1xuXG4gICAgICB0aGlzLnNoaWZ0U3VjY2Vzc2VzKys7XG4gICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcblxuICAgICAgY29uc3QgZHJvcENvdW50ID0gdGhpcy5yZXdhcmRUaWVyO1xuICAgICAgY29uc3QgYmFzZVBvaW50cyA9IDEwMDtcbiAgICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4odGhpcy5zdHJlYWsgKiAyMCwgMTIwKTtcbiAgICAgIGNvbnN0IHRpbWluZ0JvbnVzID0gZHJvcENvdW50ICogNTA7XG4gICAgICBjb25zdCBnYWluZWQgPSBiYXNlUG9pbnRzICsgc3RyZWFrQm9udXMgKyB0aW1pbmdCb251cztcblxuICAgICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgICB0aGlzLnN0YXJzICs9IGRyb3BDb3VudDtcblxuICAgICAgdGhpcy5hdWRpby5wbGF5RG9ja0ZhbmZhcmUoZHJvcENvdW50KTtcbiAgICAgIHRoaXMuc3Bhd25SZXdhcmREcm9wcyhkcm9wQ291bnQsIGdhaW5lZCk7XG4gICAgICB0aGlzLmhvb2tzLm9uRmVlZGJhY2soXG4gICAgICAgIGBEb2NrZWQgYXQgJHtvcmRlci5wcm9tcHRMYWJlbH0gPSAke29yZGVyLnN0b3AuY29vcmRMYWJlbH0hICske2dhaW5lZH0gcHRzICYgJHsnXHUyNjA1Jy5yZXBlYXQoZHJvcENvdW50KX0gKCR7ZHJvcENvdW50fSByZXdhcmQgZHJvcCR7ZHJvcENvdW50ID4gMSA/ICdzJyA6ICcnfSkhYCxcbiAgICAgICAgJ3N1Y2Nlc3MnXG4gICAgICApO1xuICAgICAgdGhpcy5ob29rcy5vblBlcnNpc3RTdGF0cyh0aGlzLnNjb3JlLCB0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RhcnMsIHRoaXMuc2hpZnQpO1xuXG4gICAgICAvLyBBZHZhbmNlIHRvIG5leHQgcGFzc2VuZ2VyIG9yZGVyIG9yIGZpbmlzaCBzaGlmdFxuICAgICAgdGhpcy5vcmRlckluZGV4Kys7XG4gICAgICB0aGlzLnNlbGVjdGVkQ29vcmQgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZFF1YWRyYW50ID0gbnVsbDtcbiAgICAgIHRoaXMud2FzQW5nbGVMb2NrZWQgPSBmYWxzZTtcblxuICAgICAgaWYgKHRoaXMub3JkZXJJbmRleCA+PSB0aGlzLm9yZGVycy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnc2hpZnRfY29tcGxldGUnO1xuICAgICAgICBjb25zdCBhY2N1cmFjeVBjdCA9IE1hdGgucm91bmQoKHRoaXMuc2hpZnRTdWNjZXNzZXMgLyBNYXRoLm1heCgxLCB0aGlzLnNoaWZ0QXR0ZW1wdHMpKSAqIDEwMCk7XG4gICAgICAgIHRoaXMuaG9va3Mub25TaGlmdENvbXBsZXRlKHRoaXMuc2hpZnQsIHRoaXMuc2NvcmUsIHRoaXMuc3RhcnMsIGFjY3VyYWN5UGN0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgcmVzZXQ6IGN5Y2xlIGNhYmluIGFyb3VuZCBmb3IgYW5vdGhlciBwYXNzIHdpdGhvdXQgaGFyc2ggZmFpbHVyZSFcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5R2VudGxlUmVzZXQoKTtcblxuICAgIGxldCBoaW50TXNnID0gJyc7XG4gICAgaWYgKCFhbmdsZU9rKSB7XG4gICAgICBoaW50TXNnID0gYEFuZ2xlIG9mZiB0YXJnZXQhICR7b3JkZXIuZXhwbGFuYXRpb259IEN5Y2xpbmcgY2FiaW4gYXJvdW5kIGZvciBhbm90aGVyIHBhc3MuLi5gO1xuICAgIH0gZWxzZSBpZiAoIXF1YWRPaykge1xuICAgICAgaGludE1zZyA9IGBDaGVjayBxdWFkcmFudCBzaWduczogJHtvcmRlci5zdG9wLmFzdGNIaW50fS4gQ3ljbGluZyBjYWJpbiBhcm91bmQuLi5gO1xuICAgIH0gZWxzZSBpZiAoIWNvb3JkT2spIHtcbiAgICAgIGhpbnRNc2cgPSBgVmVyaWZ5IChjb3MgXHUwM0I4LCBzaW4gXHUwM0I4KTogeCBpcyBjb3NpbmUsIHkgaXMgc2luZSAoJHtvcmRlci5zdG9wLmFzdGNIaW50fSkuIEN5Y2xpbmcgY2FiaW4gYXJvdW5kLi4uYDtcbiAgICB9XG5cbiAgICB0aGlzLmhvb2tzLm9uRmVlZGJhY2soaGludE1zZywgJ2dlbnRsZScpO1xuICAgIHRoaXMudHJpZ2dlckdlbnRsZVJlc2V0Q3ljbGUoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdlbnRsZVJlc2V0Q3ljbGUoKTogdm9pZCB7XG4gICAgdGhpcy5pc1Jlc2V0dGluZyA9IHRydWU7XG4gICAgdGhpcy5yZXNldEVsYXBzZWQgPSAwO1xuICAgIHRoaXMucmVzZXREdXJhdGlvbiA9IDEuMDU7XG4gICAgdGhpcy5yZXNldFN0YXJ0QW5nbGUgPSB0aGlzLndoZWVsQW5nbGVSYWQ7XG4gICAgLy8gR2VudGx5IHJvdGF0ZSBhIGZ1bGwgY29tZm9ydGluZyBsb29wICgrMlx1MDNDMCkgbWludXMgYSBzbGlnaHQgb2Zmc2V0IHNvIHRoZSBwbGF5ZXIgcmUtYXBwcm9hY2hlcyBjbGVhbmx5XG4gICAgdGhpcy5yZXNldFRhcmdldEFuZ2xlID0gdGhpcy53aGVlbEFuZ2xlUmFkICsgTWF0aC5QSSAqIDI7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUmV3YXJkRHJvcHMoY291bnQ6IDEgfCAyIHwgMywgcG9pbnRzR2FpbmVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYWJpblggPSB0aGlzLndoZWVsQ1ggKyBNYXRoLmNvcyh0aGlzLndoZWVsQW5nbGVSYWQpICogdGhpcy53aGVlbFI7XG4gICAgY29uc3QgY2FiaW5ZID0gdGhpcy53aGVlbENZIC0gTWF0aC5zaW4odGhpcy53aGVlbEFuZ2xlUmFkKSAqIHRoaXMud2hlZWxSO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY2FiaW5YLCBjYWJpblksICdyZXdhcmRfdG9rZW4nKVxuICAgICAgICAuc2V0U2NhbGUoMC4xOClcbiAgICAgICAgLnNldERlcHRoKDE1KTtcblxuICAgICAgY29uc3Qgc3ByZWFkWCA9IChpIC0gKGNvdW50IC0gMSkgLyAyKSAqIDU4O1xuICAgICAgdGhpcy5mbHlpbmdSZXdhcmRzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHN0YXJ0WDogY2FiaW5YLFxuICAgICAgICBzdGFydFk6IGNhYmluWSxcbiAgICAgICAgY3RybFg6IGNhYmluWCArIHNwcmVhZFgsXG4gICAgICAgIGN0cmxZOiBjYWJpblkgLSAxMTAgLSBpICogMTgsXG4gICAgICAgIGVuZFg6IE1hdGgubWluKDI2MCwgdGhpcy52aWV3VyAqIDAuMjQpLFxuICAgICAgICBlbmRZOiAzMixcbiAgICAgICAgdDogLWkgKiAwLjEsXG4gICAgICAgIGR1cmF0aW9uOiAwLjg1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgcG9wID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNhYmluWCwgTWF0aC5tYXgoNDgsIGNhYmluWSAtIDYyKSwgYCske3BvaW50c0dhaW5lZH0gICR7J1x1MjYwNScucmVwZWF0KGNvdW50KX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICBzdHJva2U6ICcjMTIwYTJlJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wdXNoKHtcbiAgICAgIHRleHQ6IHBvcCxcbiAgICAgIHZ5OiAtNDgsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4yNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHRTZWNvbmRzLCAwKSwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWRUb3RhbCArPSBkdDtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3NoaWZ0X2NvbXBsZXRlJykge1xuICAgICAgLy8gR2VudGxlIHNjZW5pYyBpZGxlIHJvdGF0aW9uIG9uIHRpdGxlIC8gc2hpZnQgc3VtbWFyeVxuICAgICAgdGhpcy53aGVlbEFuZ2xlUmFkICs9IGR0ICogMC4yODtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIC8vIFJld2FyZCBkcm9wIGN5Y2xlICgxIC0+IDIgLT4gMykgZXZlcnkgMS40NSBzZWNvbmRzXG4gICAgICB0aGlzLnJld2FyZEN5Y2xlVGltZXIgKz0gZHQ7XG4gICAgICBjb25zdCBjeWNsZUluZGV4ID0gTWF0aC5mbG9vcih0aGlzLnJld2FyZEN5Y2xlVGltZXIgLyAxLjQ1KSAlIDM7XG4gICAgICBjb25zdCBuZXh0VGllciA9IChjeWNsZUluZGV4ICsgMSkgYXMgMSB8IDIgfCAzO1xuICAgICAgaWYgKG5leHRUaWVyICE9PSB0aGlzLnJld2FyZFRpZXIpIHtcbiAgICAgICAgdGhpcy5yZXdhcmRUaWVyID0gbmV4dFRpZXI7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmlzUmVzZXR0aW5nKSB7XG4gICAgICAgIHRoaXMucmVzZXRFbGFwc2VkICs9IGR0O1xuICAgICAgICBjb25zdCBwID0gTWF0aC5taW4oMSwgdGhpcy5yZXNldEVsYXBzZWQgLyB0aGlzLnJlc2V0RHVyYXRpb24pO1xuICAgICAgICAvLyBTbW9vdGggY3ViaWMgZWFzZSBpbi1vdXRcbiAgICAgICAgY29uc3QgZWFzZWQgPSBwIDwgMC41ID8gNCAqIHAgKiBwICogcCA6IDEgLSBNYXRoLnBvdygtMiAqIHAgKyAyLCAzKSAvIDI7XG4gICAgICAgIHRoaXMud2hlZWxBbmdsZVJhZCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnJlc2V0U3RhcnRBbmdsZSwgdGhpcy5yZXNldFRhcmdldEFuZ2xlLCBlYXNlZCk7XG4gICAgICAgIGlmIChwID49IDEpIHtcbiAgICAgICAgICB0aGlzLmlzUmVzZXR0aW5nID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy53aGVlbEFuZ2xlUmFkID0gbm9ybWFsaXplQW5nbGVSYWQodGhpcy53aGVlbEFuZ2xlUmFkKTtcbiAgICAgICAgICB0aGlzLmNoZWNrQW5nbGVMb2NrQ2hhbmdlKCk7XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gS2V5Ym9hcmQgc21vb3RoIHJvdGF0aW9uXG4gICAgICAgIGxldCBzcGluSW5wdXQgPSAwO1xuICAgICAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0Py5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIHNwaW5JbnB1dCArPSAxOyAvLyBDQ1cgKCtcdTAzQjgpXG4gICAgICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0Py5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIHNwaW5JbnB1dCAtPSAxOyAvLyBDVyAoLVx1MDNCOClcblxuICAgICAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmdcbiAgICAgICAgc3BpbklucHV0ICs9IHRoaXMucG9sbEdhbWVwYWRTcGluKCk7XG5cbiAgICAgICAgaWYgKHNwaW5JbnB1dCAhPT0gMCkge1xuICAgICAgICAgIHRoaXMuYW5ndWxhclZlbCA9IHNwaW5JbnB1dCAqIDEuNjU7XG4gICAgICAgICAgdGhpcy5hcHBseUFuZ2xlRGVsdGEodGhpcy5hbmd1bGFyVmVsICogZHQpO1xuICAgICAgICB9IGVsc2UgaWYgKE1hdGguYWJzKHRoaXMuYW5ndWxhclZlbCkgPiAwLjAxICYmICF0aGlzLmlzRHJhZ2dpbmdXaGVlbCkge1xuICAgICAgICAgIHRoaXMuYW5ndWxhclZlbCAqPSBNYXRoLnBvdygwLjA4LCBkdCk7XG4gICAgICAgICAgdGhpcy5hcHBseUFuZ2xlRGVsdGEodGhpcy5hbmd1bGFyVmVsICogZHQpO1xuICAgICAgICAgIGlmIChNYXRoLmFicyh0aGlzLmFuZ3VsYXJWZWwpIDw9IDAuMDYpIHtcbiAgICAgICAgICAgIHRoaXMuYW5ndWxhclZlbCA9IDA7XG4gICAgICAgICAgICB0aGlzLnNuYXBJZk5lYXJTdG9wKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGFtcCBjYWJpbiBwZW5kdWx1bSBzd2F5IHNtb290aGx5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNhYmluU3dheUFuZ2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5jYWJpblN3YXlBbmdsZXNbaV0gKj0gTWF0aC5wb3coMC4wNCwgZHQpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgZmx5aW5nIHJld2FyZCBzdGFyc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZseWluZ1Jld2FyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmZseWluZ1Jld2FyZHNbaV07XG4gICAgICByLnQgKz0gZHQgLyByLmR1cmF0aW9uO1xuICAgICAgaWYgKHIudCA8IDApIGNvbnRpbnVlO1xuICAgICAgaWYgKHIudCA+PSAxKSB7XG4gICAgICAgIHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbHlpbmdSZXdhcmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCB1ID0gMSAtIHIudDtcbiAgICAgIGNvbnN0IHggPSB1ICogdSAqIHIuc3RhcnRYICsgMiAqIHUgKiByLnQgKiByLmN0cmxYICsgci50ICogci50ICogci5lbmRYO1xuICAgICAgY29uc3QgeSA9IHUgKiB1ICogci5zdGFydFkgKyAyICogdSAqIHIudCAqIHIuY3RybFkgKyByLnQgKiByLnQgKiByLmVuZFk7XG4gICAgICByLnNwcml0ZS5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICAgIHIuc3ByaXRlLnNldFJvdGF0aW9uKHIudCAqIE1hdGguUEkgKiAzKTtcbiAgICAgIHIuc3ByaXRlLnNldFNjYWxlKDAuMTggKiAoMSAtIHIudCAqIDAuNDUpKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlIGZsb2F0aW5nIHNjb3JlIHRleHRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdUZXh0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZnQgPSB0aGlzLmZsb2F0aW5nVGV4dHNbaV07XG4gICAgICBmdC5saWZlICs9IGR0O1xuICAgICAgZnQudGV4dC55ICs9IGZ0LnZ5ICogZHQ7XG4gICAgICBmdC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSBmdC5saWZlIC8gZnQubWF4TGlmZSkpO1xuICAgICAgaWYgKGZ0LmxpZmUgPj0gZnQubWF4TGlmZSkge1xuICAgICAgICBmdC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ1RleHRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkU3BpbigpOiBudW1iZXIge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuIDA7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgbGV0IGF4aXMgPSAwO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4yMikge1xuICAgICAgICBheGlzID0gLShwYWQuYXhlc1swXSA/PyAwKTtcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIGF4aXMgKz0gMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIGF4aXMgLT0gMTtcblxuICAgICAgY29uc3QgYVByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICAgIGlmIChhUHJlc3NlZCAmJiAhdGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbMF0pIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB0aGlzLnN0YXJ0U2hpZnQoMSk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuYXR0ZW1wdERvY2soKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdzaGlmdF9jb21wbGV0ZScpIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0ICsgMSk7XG4gICAgICB9XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1swXSA9IGFQcmVzc2VkO1xuICAgICAgaWYgKGF4aXMgIT09IDApIHJldHVybiBQaGFzZXIuTWF0aC5DbGFtcChheGlzLCAtMSwgMSk7XG4gICAgfVxuICAgIHJldHVybiAwO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWRTaW0pIHJldHVybjtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyQW1iaWVudCgpO1xuICAgIHRoaXMucmVuZGVyV2hlZWwoKTtcbiAgICB0aGlzLnJlbmRlckd1aWRlc0FuZENhYmlucygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbWJpZW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFtYmllbnRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gVHdpbmtsaW5nIHR3aWxpZ2h0IHN0YXJzXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnR3aW5rbGVTdGFycykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC41NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUb3RhbCAqIHN0LnNwZWVkICsgc3QucGhhc2UpKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmNGQ2LCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUoc3QueEZyYWMgKiB0aGlzLnZpZXdXLCBzdC55RnJhYyAqIHRoaXMudmlld0gsIHN0LnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gU2hpbW1lcmluZyBuZW9uIHdhdGVyIHJlZmxlY3Rpb25zXG4gICAgZm9yIChjb25zdCBzaCBvZiB0aGlzLndhdGVyU2hpbW1lcnMpIHtcbiAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRUb3RhbCAqIHNoLnNwZWVkICsgc2gucGhhc2UpO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjA4ICsgMC4xNCAqICgwLjUgKyAwLjUgKiB3YXZlKTtcbiAgICAgIGNvbnN0IHggPSBzaC54RnJhYyAqIHRoaXMudmlld1cgKyB3YXZlICogNjtcbiAgICAgIGNvbnN0IHkgPSBzaC55RnJhYyAqIHRoaXMudmlld0g7XG4gICAgICBnLmZpbGxTdHlsZShzaC5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIHNoLndpZHRoIC8gMiwgeSwgc2gud2lkdGgsIDMsIDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV2hlZWwoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMud2hlZWxHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLndoZWVsQ1g7XG4gICAgY29uc3QgY3kgPSB0aGlzLndoZWVsQ1k7XG4gICAgY29uc3QgciA9IHRoaXMud2hlZWxSO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgYmFja2Ryb3AgZGlzYyBmb3IgY3Jpc3AgbWF0aCBjb250cmFzdCBvdmVyIHR3aWxpZ2h0IGNsb3Vkc1xuICAgIGcuZmlsbFN0eWxlKDB4MGIwZjJhLCAwLjU4KTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCByKTtcblxuICAgIC8vIFN1YnRsZSB1bml0LWNpcmNsZSBheGVzICh4ID0gY29zIFx1MDNCOCwgeSA9IHNpbiBcdTAzQjgpXG4gICAgZy5saW5lU3R5bGUoMS41LCAweDhlYThmZiwgMC4zNCk7XG4gICAgZy5saW5lQmV0d2VlbihjeCAtIHIgKiAxLjA3LCBjeSwgY3ggKyByICogMS4wNywgY3kpO1xuICAgIGcubGluZUJldHdlZW4oY3gsIGN5IC0gciAqIDEuMDcsIGN4LCBjeSArIHIgKiAxLjA3KTtcblxuICAgIC8vIFN1YnRsZSBpbm5lciBjb25jZW50cmljIHJpbmdzIChyID0gMC41LCByID0gMC44NjYpXG4gICAgZy5saW5lU3R5bGUoMSwgMHg1ZWVhZmYsIDAuMTQpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuNSk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogMC44NjYpO1xuXG4gICAgLy8gUm90YXRpbmcgMTYgd2hlZWwgc3Bva2VzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy53aGVlbEFuZ2xlUmFkICsgKGkgKiBNYXRoLlBJICogMikgLyAxNjtcbiAgICAgIGNvbnN0IGlzUHJpbWFyeSA9IGkgPT09IDA7XG4gICAgICBnLmxpbmVTdHlsZShpc1ByaW1hcnkgPyAzIDogMS4zLCBpc1ByaW1hcnkgPyAweGZmZDE2NiA6IDB4NjI4MGM4LCBpc1ByaW1hcnkgPyAwLjkgOiAwLjMyKTtcbiAgICAgIGcubGluZUJldHdlZW4oY3gsIGN5LCBjeCArIE1hdGguY29zKGEpICogciwgY3kgLSBNYXRoLnNpbihhKSAqIHIpO1xuICAgIH1cblxuICAgIC8vIE91dGVyIGx1bWlub3VzIG5lb24gd2hlZWwgcmltIChsYXllcmVkIGdsb3cpXG4gICAgZy5saW5lU3R5bGUoMTAsIDB4NWVlYWZmLCAwLjE0KTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4NWVlYWZmLCAwLjg1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIpO1xuICAgIGcubGluZVN0eWxlKDEuOCwgMHhmZmQxNjYsIDAuNzIpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuOTQpO1xuXG4gICAgLy8gMTYgZml4ZWQgdW5pdC1jaXJjbGUgcmFkaWFuIHN0b3Agbm9kZXMgYXJvdW5kIHRoZSByaW1cbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgY29uc3QgYWN0aXZlTmVhcmVzdCA9IGZpbmROZWFyZXN0U3RvcCh0aGlzLndoZWVsQW5nbGVSYWQpLnN0b3A7XG5cbiAgICBVTklUX0NJUkNMRV9TVE9QUy5mb3JFYWNoKChzdG9wLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN4ID0gY3ggKyBNYXRoLmNvcyhzdG9wLnJhZCkgKiByO1xuICAgICAgY29uc3Qgc3kgPSBjeSAtIE1hdGguc2luKHN0b3AucmFkKSAqIHI7XG4gICAgICBjb25zdCBpc1RhcmdldCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgb3JkZXI/LnN0b3AuaWQgPT09IHN0b3AuaWQ7XG4gICAgICBjb25zdCBpc05lYXJlc3QgPSBhY3RpdmVOZWFyZXN0LmlkID09PSBzdG9wLmlkO1xuXG4gICAgICBpZiAoaXNUYXJnZXQgJiYgKHRoaXMuaGludHNFbmFibGVkIHx8IHRoaXMuaXNBbmdsZUxvY2tlZCgpKSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVG90YWwgKiA2KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmQxNjYsIDAuOSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgMTEgKiBwdWxzZSk7XG4gICAgICB9XG5cbiAgICAgIGcuZmlsbFN0eWxlKGlzTmVhcmVzdCA/IDB4ZmZkMTY2IDogMHg1ZWVhZmYsIGlzTmVhcmVzdCA/IDEgOiAwLjg1KTtcbiAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIGlzTmVhcmVzdCA/IDUgOiAzLjIpO1xuXG4gICAgICBjb25zdCBsYmwgPSB0aGlzLnN0b3BMYWJlbHNbaWR4XTtcbiAgICAgIGlmIChsYmwpIHtcbiAgICAgICAgaWYgKGlzVGFyZ2V0ICYmIHRoaXMuaGludHNFbmFibGVkKSB7XG4gICAgICAgICAgbGJsLnNldENvbG9yKCcjZmZkMTY2Jyk7XG4gICAgICAgIH0gZWxzZSBpZiAoaXNOZWFyZXN0KSB7XG4gICAgICAgICAgbGJsLnNldENvbG9yKCcjNWVlYWZmJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgbGJsLnNldENvbG9yKCcjYzlkOGZmJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIENlbnRlciBnbG93aW5nIGh1YlxuICAgIGcuZmlsbFN0eWxlKDB4MTYxZDQ2LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCAxMyk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweGZmZDE2NiwgMC45NSk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCAxMyk7XG4gICAgZy5maWxsU3R5bGUoMHg1ZWVhZmYsIDAuOTUpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIDQuNSk7XG5cbiAgICAvLyBIaWdobGlnaHQgYWN0aXZlIHF1YWRyYW50IHdhdGVybWFya1xuICAgIGNvbnN0IG5vcm0gPSBub3JtYWxpemVBbmdsZVJhZCh0aGlzLndoZWVsQW5nbGVSYWQpO1xuICAgIGxldCBhY3RpdmVRID0gLTE7XG4gICAgaWYgKG5vcm0gPiAwLjA1ICYmIG5vcm0gPCBNYXRoLlBJIC8gMiAtIDAuMDUpIGFjdGl2ZVEgPSAwO1xuICAgIGVsc2UgaWYgKG5vcm0gPiBNYXRoLlBJIC8gMiArIDAuMDUgJiYgbm9ybSA8IE1hdGguUEkgLSAwLjA1KSBhY3RpdmVRID0gMTtcbiAgICBlbHNlIGlmIChub3JtID4gTWF0aC5QSSArIDAuMDUgJiYgbm9ybSA8ICgzICogTWF0aC5QSSkgLyAyIC0gMC4wNSkgYWN0aXZlUSA9IDI7XG4gICAgZWxzZSBpZiAobm9ybSA+ICgzICogTWF0aC5QSSkgLyAyICsgMC4wNSAmJiBub3JtIDwgTWF0aC5QSSAqIDIgLSAwLjA1KSBhY3RpdmVRID0gMztcblxuICAgIHRoaXMucXVhZHJhbnRMYWJlbHMuZm9yRWFjaCgobGJsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJyaWdodCA9IGlkeCA9PT0gYWN0aXZlUSB8fCB0aGlzLmhpbnRzRW5hYmxlZDtcbiAgICAgIGxibC5zZXRBbHBoYShicmlnaHQgPyAwLjk1IDogMC4zNCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckd1aWRlc0FuZENhYmlucygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ndWlkZUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBjeCA9IHRoaXMud2hlZWxDWDtcbiAgICBjb25zdCBjeSA9IHRoaXMud2hlZWxDWTtcbiAgICBjb25zdCByID0gdGhpcy53aGVlbFI7XG5cbiAgICBjb25zdCBjb3NWID0gTWF0aC5jb3ModGhpcy53aGVlbEFuZ2xlUmFkKTtcbiAgICBjb25zdCBzaW5WID0gTWF0aC5zaW4odGhpcy53aGVlbEFuZ2xlUmFkKTtcbiAgICBjb25zdCBweCA9IGN4ICsgY29zViAqIHI7XG4gICAgY29uc3QgcHkgPSBjeSAtIHNpblYgKiByO1xuXG4gICAgLy8gMS4gRmlsbGVkIHJpZ2h0LXRyaWFuZ2xlIGNvbm5lY3RpbmcgKDAsMCksIChjb3MgXHUwM0I4LCAwKSwgKGNvcyBcdTAzQjgsIHNpbiBcdTAzQjgpXG4gICAgZy5maWxsU3R5bGUoMHg1ZWVhZmYsIDAuMTIpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKGN4LCBjeSwgcHgsIGN5LCBweCwgcHkpO1xuXG4gICAgLy8gMi4gR29sZGVuIGFuZ2xlIHN3ZWVwIGFyYyBmcm9tIDAgdG8gY3VycmVudCBhbmdsZVxuICAgIGNvbnN0IGFyY1IgPSBNYXRoLm1pbigzNiwgciAqIDAuMjQpO1xuICAgIGNvbnN0IG5vcm1SYWQgPSBub3JtYWxpemVBbmdsZVJhZCh0aGlzLndoZWVsQW5nbGVSYWQpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4ZmZkMTY2LCAwLjkpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIGN5LCBhcmNSLCAwLCAtbm9ybVJhZCwgdHJ1ZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyAzLiBMaXZlIENvc2luZSBob3Jpem9udGFsIGd1aWRlIChjeWFuKVxuICAgIGcubGluZVN0eWxlKDMuNSwgMHg1ZWVhZmYsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4oY3gsIGN5LCBweCwgY3kpO1xuICAgIGcuZmlsbFN0eWxlKDB4NWVlYWZmLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUocHgsIGN5LCA0LjUpO1xuXG4gICAgLy8gNC4gTGl2ZSBTaW5lIHZlcnRpY2FsIGd1aWRlIChtYWdlbnRhKVxuICAgIGcubGluZVN0eWxlKDMuNSwgMHhmZjY2YzQsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4ocHgsIGN5LCBweCwgcHkpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmY2NmM0LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCA0LjUpO1xuXG4gICAgLy8gNS4gSGludCBnaG9zdCB0ZXJtaW5hbCByYXkgaWYgSGludHMgYXJlIE9OXG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuaGludHNFbmFibGVkICYmIG9yZGVyKSB7XG4gICAgICBjb25zdCB0eCA9IGN4ICsgTWF0aC5jb3Mob3JkZXIuc3RvcC5yYWQpICogcjtcbiAgICAgIGNvbnN0IHR5ID0gY3kgLSBNYXRoLnNpbihvcmRlci5zdG9wLnJhZCkgKiByO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZDE2NiwgMC41NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGN4LCBjeSwgdHgsIHR5KTtcbiAgICB9XG5cbiAgICAvLyA2LiBCb2FyZGluZyBFbGV2YXRvciBQbGF0Zm9ybSB0cmFja2luZyBleGFjdCBzaW4oXHUwM0I4KSBoZWlnaHQgb24gcmlnaHQgc3VwcG9ydCByYWlsXG4gICAgY29uc3QgcmFpbFggPSBjeCArIHIgKyAociA8IDE0NSA/IDQyIDogNTYpO1xuICAgIGNvbnN0IHNob3dSYWlsID0gcmFpbFggPCB0aGlzLnZpZXdXIC0gMzIwO1xuICAgIGlmIChzaG93UmFpbCkge1xuICAgICAgLy8gSG9yaXpvbnRhbCBhbGlnbm1lbnQgYmVhbSBmcm9tIGNhYmluIHRvIGJvYXJkaW5nIHBsYXRmb3JtXG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmZkMTY2LCAwLjM1KTtcbiAgICAgIGcubGluZUJldHdlZW4ocHgsIHB5LCByYWlsWCwgcHkpO1xuXG4gICAgICAvLyBQbGF0Zm9ybSBkZWNrXG4gICAgICBjb25zdCBsb2NrZWQgPSB0aGlzLmlzQW5nbGVMb2NrZWQoKSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgICAgZy5maWxsU3R5bGUobG9ja2VkID8gMHg1ZWZmYjggOiAweGZmZDE2NiwgMC45NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChyYWlsWCAtIDE4LCBweSAtIDQsIDM2LCA4LCA0KTtcblxuICAgICAgdGhpcy5wbGF0Zm9ybUxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnBsYXRmb3JtTGFiZWwuc2V0UG9zaXRpb24ocmFpbFgsIHB5IC0gMTgpO1xuICAgICAgdGhpcy5wbGF0Zm9ybUxhYmVsLnNldFRleHQoYHkgPSAke3NpblYudG9GaXhlZCgyKX1gKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbGF0Zm9ybUxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDcuIExpdmUgQ29zaW5lICYgU2luZSBudW1lcmljL2V4YWN0IGJhZGdlc1xuICAgIGNvbnN0IG5lYXJlc3QgPSBmaW5kTmVhcmVzdFN0b3AodGhpcy53aGVlbEFuZ2xlUmFkKTtcbiAgICBjb25zdCBuZWFyRXhhY3QgPSBNYXRoLmFicyhuZWFyZXN0LmRpZmYpIDwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMy41KTtcbiAgICBjb25zdCBjb3NTdHIgPSBuZWFyRXhhY3QgPyBuZWFyZXN0LnN0b3AuY29zTGFiZWwgOiBjb3NWLnRvRml4ZWQoMik7XG4gICAgY29uc3Qgc2luU3RyID0gbmVhckV4YWN0ID8gbmVhcmVzdC5zdG9wLnNpbkxhYmVsIDogc2luVi50b0ZpeGVkKDIpO1xuXG4gICAgdGhpcy5jb3NCYWRnZS5zZXRUZXh0KGBjb3MgPSAke2Nvc1N0cn1gKTtcbiAgICB0aGlzLmNvc0JhZGdlLnNldFBvc2l0aW9uKFxuICAgICAgY3ggKyAoY29zViAqIHIpIC8gMixcbiAgICAgIGN5ICsgKHNpblYgPj0gMCA/IDE4IDogLTE4KVxuICAgICk7XG5cbiAgICB0aGlzLnNpbkJhZGdlLnNldFRleHQoYHNpbiA9ICR7c2luU3RyfWApO1xuICAgIHRoaXMuc2luQmFkZ2Uuc2V0UG9zaXRpb24oXG4gICAgICBweCArIChjb3NWID49IDAgPyA0NCA6IC00NCksXG4gICAgICBjeSAtIChzaW5WICogcikgLyAyXG4gICAgKTtcblxuICAgIC8vIDguIFVwZGF0ZSA4IEdvbmRvbGEgQ2FiaW5zIGFyb3VuZCB0aGUgd2hlZWxcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2FiaW5zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy53aGVlbEFuZ2xlUmFkICsgKGkgKiBNYXRoLlBJICogMikgLyB0aGlzLmNhYmlucy5sZW5ndGg7XG4gICAgICBjb25zdCBneCA9IGN4ICsgTWF0aC5jb3MoYSkgKiByO1xuICAgICAgY29uc3QgZ3kgPSBjeSAtIE1hdGguc2luKGEpICogcjtcbiAgICAgIGNvbnN0IGNhYmluID0gdGhpcy5jYWJpbnNbaV07XG4gICAgICBjYWJpbi5zZXRQb3NpdGlvbihneCwgZ3kpO1xuICAgICAgY2FiaW4uc2V0Um90YXRpb24odGhpcy5jYWJpblN3YXlBbmdsZXNbaV0pO1xuICAgIH1cblxuICAgIC8vIDkuIEFjdGl2ZSBDYWJpbiBIYWxvIFJpbmcgJiBTbmFwcGVkIFJhZGljYWwgQ29vcmRpbmF0ZSBQb3B1cCBUYWdcbiAgICBjb25zdCBsb2NrZWQgPSB0aGlzLmlzQW5nbGVMb2NrZWQoKSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGhhbG9Db2xvciA9IGxvY2tlZCA/IDB4NWVmZmI4IDogMHhmZmQxNjY7XG4gICAgY29uc3QgaGFsb1B1bHNlID0gMSArIDAuMDggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUb3RhbCAqIDUpO1xuICAgIGcubGluZVN0eWxlKDMuMiwgaGFsb0NvbG9yLCAwLjk1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShweCwgcHkgKyAxMiwgKHIgPCAxNDUgPyAyMCA6IDI4KSAqIGhhbG9QdWxzZSk7XG5cbiAgICAvLyBGbG9hdGluZyByYWRpY2FsIGNvb3JkaW5hdGUgdGFnIGFib3ZlIHRoZSBhY3RpdmUgY2FiaW5cbiAgICB0aGlzLmFjdGl2ZVRhZ0JnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHRhZ0xhYmVsID0gdGhpcy5zZWxlY3RlZENvb3JkXG4gICAgICAgID8gdGhpcy5zZWxlY3RlZENvb3JkXG4gICAgICAgIDogbG9ja2VkXG4gICAgICAgICAgPyAnTG9ja2VkISBQaWNrICh4LCB5KSdcbiAgICAgICAgICA6IGBcdTAzQjggXHUyMjQ4ICR7bmVhcmVzdC5zdG9wLnJhZExhYmVsfWA7XG5cbiAgICAgIGNvbnN0IHRhZ1ggPSBQaGFzZXIuTWF0aC5DbGFtcChweCwgNzgsIHRoaXMudmlld1cgLSAzNjApO1xuICAgICAgY29uc3QgdGFnWSA9IE1hdGgubWF4KDY2LCBweSAtIChyIDwgMTQ1ID8gMjggOiAzNikpO1xuICAgICAgdGhpcy5hY3RpdmVUYWdUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmFjdGl2ZVRhZ1RleHQuc2V0VGV4dCh0YWdMYWJlbCk7XG4gICAgICB0aGlzLmFjdGl2ZVRhZ1RleHQuc2V0UG9zaXRpb24odGFnWCwgdGFnWSk7XG4gICAgICB0aGlzLmFjdGl2ZVRhZ1RleHQuc2V0Q29sb3IodGhpcy5zZWxlY3RlZENvb3JkID8gJyM1ZWVhZmYnIDogbG9ja2VkID8gJyM1ZWZmYjgnIDogJyNmZmQxNjYnKTtcblxuICAgICAgY29uc3QgYncgPSB0aGlzLmFjdGl2ZVRhZ1RleHQud2lkdGggKyAxNjtcbiAgICAgIGNvbnN0IGJoID0gdGhpcy5hY3RpdmVUYWdUZXh0LmhlaWdodCArIDg7XG4gICAgICB0aGlzLmFjdGl2ZVRhZ0JnLmZpbGxTdHlsZSgweDBiMTAyYywgMC45KTtcbiAgICAgIHRoaXMuYWN0aXZlVGFnQmcuZmlsbFJvdW5kZWRSZWN0KHRhZ1ggLSBidyAvIDIsIHRhZ1kgLSBiaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgICB0aGlzLmFjdGl2ZVRhZ0JnLmxpbmVTdHlsZSgxLjUsIHRoaXMuc2VsZWN0ZWRDb29yZCA/IDB4NWVlYWZmIDogaGFsb0NvbG9yLCAwLjg1KTtcbiAgICAgIHRoaXMuYWN0aXZlVGFnQmcuc3Ryb2tlUm91bmRlZFJlY3QodGFnWCAtIGJ3IC8gMiwgdGFnWSAtIGJoIC8gMiwgYncsIGJoLCA4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVUYWdUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgY29uc3Qgbm9ybSA9IG5vcm1hbGl6ZUFuZ2xlUmFkKHRoaXMud2hlZWxBbmdsZVJhZCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLCAvLyBHZW50bGUgcmVzZXQgZGVzaWduIFx1MjAxNCBubyBoYXJzaCBsaWZlIGxvc3NcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBzdGFyczogdGhpcy5zdGFycyxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgb3JkZXJJbmRleDogdGhpcy5vcmRlckluZGV4LFxuICAgICAgb3JkZXJzUGVyU2hpZnQ6IHRoaXMub3JkZXJzLmxlbmd0aCB8fCA2LFxuICAgICAgdGFyZ2V0QW5nbGVMYWJlbDogb3JkZXI/LnByb21wdExhYmVsID8/ICcnLFxuICAgICAgdGFyZ2V0Q29vcmQ6IG9yZGVyPy5zdG9wLmNvb3JkTGFiZWwgPz8gJycsXG4gICAgICB0YXJnZXRRdWFkcmFudDogb3JkZXI/LnN0b3AucXVhZHJhbnQgPz8gJ1FJJyxcbiAgICAgIGN1cnJlbnRBbmdsZVJhZDogbm9ybSxcbiAgICAgIGN1cnJlbnRBbmdsZURlZzogUGhhc2VyLk1hdGguUmFkVG9EZWcobm9ybSksXG4gICAgICBhbmdsZUxvY2tlZDogdGhpcy5pc0FuZ2xlTG9ja2VkKCksXG4gICAgICBzZWxlY3RlZENvb3JkOiB0aGlzLnNlbGVjdGVkQ29vcmQsXG4gICAgICBzZWxlY3RlZFF1YWRyYW50OiB0aGlzLnNlbGVjdGVkUXVhZHJhbnQsXG4gICAgICByZXdhcmRUaWVyOiB0aGlzLnJld2FyZFRpZXIsXG4gICAgICBoaW50c0VuYWJsZWQ6IHRoaXMuaGludHNFbmFibGVkLFxuICAgICAgaXNSZXNldHRpbmc6IHRoaXMuaXNSZXNldHRpbmcsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5jb3ModGhpcy53aGVlbEFuZ2xlUmFkKSxcbiAgICAgICAgeTogTWF0aC5zaW4odGhpcy53aGVlbEFuZ2xlUmFkKSxcbiAgICAgICAgYW5nbGVSYWQ6IG5vcm0sXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaG9va3MpIHJldHVybjtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgY29uc3QgbmVhcmVzdCA9IGZpbmROZWFyZXN0U3RvcCh0aGlzLndoZWVsQW5nbGVSYWQpLnN0b3A7XG4gICAgdGhpcy5ob29rcy5vblN0YXRlQ2hhbmdlKHNuYXAsIHRoaXMuZ2V0Q3VycmVudE9yZGVyKCksIG5lYXJlc3QucmFkTGFiZWwpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkU2ltID0gcGF1c2VkO1xuICB9XG5cbiAgcHVibGljIGdldFF1YWRyYW50RmVlZGJhY2socTogUXVhZHJhbnRLZXkpOiBzdHJpbmcge1xuICAgIHJldHVybiBnZXRRdWFkcmFudE5hbWUocSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBPcmRlckNhdGVnb3J5LCBQYXNzZW5nZXJPcmRlciwgUXVhZHJhbnRLZXksIFVuaXRDaXJjbGVTdG9wIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNRUlQyXzIgPSBNYXRoLlNRUlQyIC8gMjtcbmNvbnN0IFNRUlQzXzIgPSBNYXRoLnNxcnQoMykgLyAyO1xuXG5leHBvcnQgY29uc3QgVU5JVF9DSVJDTEVfU1RPUFM6IFVuaXRDaXJjbGVTdG9wW10gPSBbXG4gIHtcbiAgICBpZDogJzAnLFxuICAgIGRlZzogMCxcbiAgICByYWQ6IDAsXG4gICAgcmFkTGFiZWw6ICcwJyxcbiAgICBkZWdMYWJlbDogJzBcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnMScsXG4gICAgc2luTGFiZWw6ICcwJyxcbiAgICBjb29yZExhYmVsOiAnKDEsIDApJyxcbiAgICBjb3NWYWw6IDEsXG4gICAgc2luVmFsOiAwLFxuICAgIHF1YWRyYW50OiAnQVhJUycsXG4gICAgYXN0Y0hpbnQ6ICdQb3NpdGl2ZSB4LWF4aXM6IGNvcyA9IDEsIHNpbiA9IDAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaS82JyxcbiAgICBkZWc6IDMwLFxuICAgIHJhZDogTWF0aC5QSSAvIDYsXG4gICAgcmFkTGFiZWw6ICdcdTAzQzAvNicsXG4gICAgZGVnTGFiZWw6ICczMFx1MDBCMCcsXG4gICAgY29zTGFiZWw6ICdcdTIyMUEzLzInLFxuICAgIHNpbkxhYmVsOiAnMS8yJyxcbiAgICBjb29yZExhYmVsOiAnKFx1MjIxQTMvMiwgMS8yKScsXG4gICAgY29zVmFsOiBTUVJUM18yLFxuICAgIHNpblZhbDogMC41LFxuICAgIHF1YWRyYW50OiAnUUknLFxuICAgIGFzdGNIaW50OiAnUSBJIChBbGwgKyk6IGNvcyA+IDAsIHNpbiA+IDAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaS80JyxcbiAgICBkZWc6IDQ1LFxuICAgIHJhZDogTWF0aC5QSSAvIDQsXG4gICAgcmFkTGFiZWw6ICdcdTAzQzAvNCcsXG4gICAgZGVnTGFiZWw6ICc0NVx1MDBCMCcsXG4gICAgY29zTGFiZWw6ICdcdTIyMUEyLzInLFxuICAgIHNpbkxhYmVsOiAnXHUyMjFBMi8yJyxcbiAgICBjb29yZExhYmVsOiAnKFx1MjIxQTIvMiwgXHUyMjFBMi8yKScsXG4gICAgY29zVmFsOiBTUVJUMl8yLFxuICAgIHNpblZhbDogU1FSVDJfMixcbiAgICBxdWFkcmFudDogJ1FJJyxcbiAgICBhc3RjSGludDogJ1EgSSAoQWxsICspOiBjb3MgPiAwLCBzaW4gPiAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGkvMycsXG4gICAgZGVnOiA2MCxcbiAgICByYWQ6IE1hdGguUEkgLyAzLFxuICAgIHJhZExhYmVsOiAnXHUwM0MwLzMnLFxuICAgIGRlZ0xhYmVsOiAnNjBcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnMS8yJyxcbiAgICBzaW5MYWJlbDogJ1x1MjIxQTMvMicsXG4gICAgY29vcmRMYWJlbDogJygxLzIsIFx1MjIxQTMvMiknLFxuICAgIGNvc1ZhbDogMC41LFxuICAgIHNpblZhbDogU1FSVDNfMixcbiAgICBxdWFkcmFudDogJ1FJJyxcbiAgICBhc3RjSGludDogJ1EgSSAoQWxsICspOiBjb3MgPiAwLCBzaW4gPiAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGkvMicsXG4gICAgZGVnOiA5MCxcbiAgICByYWQ6IE1hdGguUEkgLyAyLFxuICAgIHJhZExhYmVsOiAnXHUwM0MwLzInLFxuICAgIGRlZ0xhYmVsOiAnOTBcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnMCcsXG4gICAgc2luTGFiZWw6ICcxJyxcbiAgICBjb29yZExhYmVsOiAnKDAsIDEpJyxcbiAgICBjb3NWYWw6IDAsXG4gICAgc2luVmFsOiAxLFxuICAgIHF1YWRyYW50OiAnQVhJUycsXG4gICAgYXN0Y0hpbnQ6ICdQb3NpdGl2ZSB5LWF4aXM6IGNvcyA9IDAsIHNpbiA9IDEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICcycGkvMycsXG4gICAgZGVnOiAxMjAsXG4gICAgcmFkOiAoMiAqIE1hdGguUEkpIC8gMyxcbiAgICByYWRMYWJlbDogJzJcdTAzQzAvMycsXG4gICAgZGVnTGFiZWw6ICcxMjBcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnLTEvMicsXG4gICAgc2luTGFiZWw6ICdcdTIyMUEzLzInLFxuICAgIGNvb3JkTGFiZWw6ICcoLTEvMiwgXHUyMjFBMy8yKScsXG4gICAgY29zVmFsOiAtMC41LFxuICAgIHNpblZhbDogU1FSVDNfMixcbiAgICBxdWFkcmFudDogJ1FJSScsXG4gICAgYXN0Y0hpbnQ6ICdRIElJIChTaW4gKyk6IGNvcyA8IDAsIHNpbiA+IDAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICczcGkvNCcsXG4gICAgZGVnOiAxMzUsXG4gICAgcmFkOiAoMyAqIE1hdGguUEkpIC8gNCxcbiAgICByYWRMYWJlbDogJzNcdTAzQzAvNCcsXG4gICAgZGVnTGFiZWw6ICcxMzVcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnLVx1MjIxQTIvMicsXG4gICAgc2luTGFiZWw6ICdcdTIyMUEyLzInLFxuICAgIGNvb3JkTGFiZWw6ICcoLVx1MjIxQTIvMiwgXHUyMjFBMi8yKScsXG4gICAgY29zVmFsOiAtU1FSVDJfMixcbiAgICBzaW5WYWw6IFNRUlQyXzIsXG4gICAgcXVhZHJhbnQ6ICdRSUknLFxuICAgIGFzdGNIaW50OiAnUSBJSSAoU2luICspOiBjb3MgPCAwLCBzaW4gPiAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnNXBpLzYnLFxuICAgIGRlZzogMTUwLFxuICAgIHJhZDogKDUgKiBNYXRoLlBJKSAvIDYsXG4gICAgcmFkTGFiZWw6ICc1XHUwM0MwLzYnLFxuICAgIGRlZ0xhYmVsOiAnMTUwXHUwMEIwJyxcbiAgICBjb3NMYWJlbDogJy1cdTIyMUEzLzInLFxuICAgIHNpbkxhYmVsOiAnMS8yJyxcbiAgICBjb29yZExhYmVsOiAnKC1cdTIyMUEzLzIsIDEvMiknLFxuICAgIGNvc1ZhbDogLVNRUlQzXzIsXG4gICAgc2luVmFsOiAwLjUsXG4gICAgcXVhZHJhbnQ6ICdRSUknLFxuICAgIGFzdGNIaW50OiAnUSBJSSAoU2luICspOiBjb3MgPCAwLCBzaW4gPiAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGknLFxuICAgIGRlZzogMTgwLFxuICAgIHJhZDogTWF0aC5QSSxcbiAgICByYWRMYWJlbDogJ1x1MDNDMCcsXG4gICAgZGVnTGFiZWw6ICcxODBcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnLTEnLFxuICAgIHNpbkxhYmVsOiAnMCcsXG4gICAgY29vcmRMYWJlbDogJygtMSwgMCknLFxuICAgIGNvc1ZhbDogLTEsXG4gICAgc2luVmFsOiAwLFxuICAgIHF1YWRyYW50OiAnQVhJUycsXG4gICAgYXN0Y0hpbnQ6ICdOZWdhdGl2ZSB4LWF4aXM6IGNvcyA9IC0xLCBzaW4gPSAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnN3BpLzYnLFxuICAgIGRlZzogMjEwLFxuICAgIHJhZDogKDcgKiBNYXRoLlBJKSAvIDYsXG4gICAgcmFkTGFiZWw6ICc3XHUwM0MwLzYnLFxuICAgIGRlZ0xhYmVsOiAnMjEwXHUwMEIwJyxcbiAgICBjb3NMYWJlbDogJy1cdTIyMUEzLzInLFxuICAgIHNpbkxhYmVsOiAnLTEvMicsXG4gICAgY29vcmRMYWJlbDogJygtXHUyMjFBMy8yLCAtMS8yKScsXG4gICAgY29zVmFsOiAtU1FSVDNfMixcbiAgICBzaW5WYWw6IC0wLjUsXG4gICAgcXVhZHJhbnQ6ICdRSUlJJyxcbiAgICBhc3RjSGludDogJ1EgSUlJIChUYW4gKyk6IGNvcyA8IDAsIHNpbiA8IDAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICc1cGkvNCcsXG4gICAgZGVnOiAyMjUsXG4gICAgcmFkOiAoNSAqIE1hdGguUEkpIC8gNCxcbiAgICByYWRMYWJlbDogJzVcdTAzQzAvNCcsXG4gICAgZGVnTGFiZWw6ICcyMjVcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnLVx1MjIxQTIvMicsXG4gICAgc2luTGFiZWw6ICctXHUyMjFBMi8yJyxcbiAgICBjb29yZExhYmVsOiAnKC1cdTIyMUEyLzIsIC1cdTIyMUEyLzIpJyxcbiAgICBjb3NWYWw6IC1TUVJUMl8yLFxuICAgIHNpblZhbDogLVNRUlQyXzIsXG4gICAgcXVhZHJhbnQ6ICdRSUlJJyxcbiAgICBhc3RjSGludDogJ1EgSUlJIChUYW4gKyk6IGNvcyA8IDAsIHNpbiA8IDAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICc0cGkvMycsXG4gICAgZGVnOiAyNDAsXG4gICAgcmFkOiAoNCAqIE1hdGguUEkpIC8gMyxcbiAgICByYWRMYWJlbDogJzRcdTAzQzAvMycsXG4gICAgZGVnTGFiZWw6ICcyNDBcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnLTEvMicsXG4gICAgc2luTGFiZWw6ICctXHUyMjFBMy8yJyxcbiAgICBjb29yZExhYmVsOiAnKC0xLzIsIC1cdTIyMUEzLzIpJyxcbiAgICBjb3NWYWw6IC0wLjUsXG4gICAgc2luVmFsOiAtU1FSVDNfMixcbiAgICBxdWFkcmFudDogJ1FJSUknLFxuICAgIGFzdGNIaW50OiAnUSBJSUkgKFRhbiArKTogY29zIDwgMCwgc2luIDwgMCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJzNwaS8yJyxcbiAgICBkZWc6IDI3MCxcbiAgICByYWQ6ICgzICogTWF0aC5QSSkgLyAyLFxuICAgIHJhZExhYmVsOiAnM1x1MDNDMC8yJyxcbiAgICBkZWdMYWJlbDogJzI3MFx1MDBCMCcsXG4gICAgY29zTGFiZWw6ICcwJyxcbiAgICBzaW5MYWJlbDogJy0xJyxcbiAgICBjb29yZExhYmVsOiAnKDAsIC0xKScsXG4gICAgY29zVmFsOiAwLFxuICAgIHNpblZhbDogLTEsXG4gICAgcXVhZHJhbnQ6ICdBWElTJyxcbiAgICBhc3RjSGludDogJ05lZ2F0aXZlIHktYXhpczogY29zID0gMCwgc2luID0gLTEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICc1cGkvMycsXG4gICAgZGVnOiAzMDAsXG4gICAgcmFkOiAoNSAqIE1hdGguUEkpIC8gMyxcbiAgICByYWRMYWJlbDogJzVcdTAzQzAvMycsXG4gICAgZGVnTGFiZWw6ICczMDBcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnMS8yJyxcbiAgICBzaW5MYWJlbDogJy1cdTIyMUEzLzInLFxuICAgIGNvb3JkTGFiZWw6ICcoMS8yLCAtXHUyMjFBMy8yKScsXG4gICAgY29zVmFsOiAwLjUsXG4gICAgc2luVmFsOiAtU1FSVDNfMixcbiAgICBxdWFkcmFudDogJ1FJVicsXG4gICAgYXN0Y0hpbnQ6ICdRIElWIChDb3MgKyk6IGNvcyA+IDAsIHNpbiA8IDAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICc3cGkvNCcsXG4gICAgZGVnOiAzMTUsXG4gICAgcmFkOiAoNyAqIE1hdGguUEkpIC8gNCxcbiAgICByYWRMYWJlbDogJzdcdTAzQzAvNCcsXG4gICAgZGVnTGFiZWw6ICczMTVcdTAwQjAnLFxuICAgIGNvc0xhYmVsOiAnXHUyMjFBMi8yJyxcbiAgICBzaW5MYWJlbDogJy1cdTIyMUEyLzInLFxuICAgIGNvb3JkTGFiZWw6ICcoXHUyMjFBMi8yLCAtXHUyMjFBMi8yKScsXG4gICAgY29zVmFsOiBTUVJUMl8yLFxuICAgIHNpblZhbDogLVNRUlQyXzIsXG4gICAgcXVhZHJhbnQ6ICdRSVYnLFxuICAgIGFzdGNIaW50OiAnUSBJViAoQ29zICspOiBjb3MgPiAwLCBzaW4gPCAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnMTFwaS82JyxcbiAgICBkZWc6IDMzMCxcbiAgICByYWQ6ICgxMSAqIE1hdGguUEkpIC8gNixcbiAgICByYWRMYWJlbDogJzExXHUwM0MwLzYnLFxuICAgIGRlZ0xhYmVsOiAnMzMwXHUwMEIwJyxcbiAgICBjb3NMYWJlbDogJ1x1MjIxQTMvMicsXG4gICAgc2luTGFiZWw6ICctMS8yJyxcbiAgICBjb29yZExhYmVsOiAnKFx1MjIxQTMvMiwgLTEvMiknLFxuICAgIGNvc1ZhbDogU1FSVDNfMixcbiAgICBzaW5WYWw6IC0wLjUsXG4gICAgcXVhZHJhbnQ6ICdRSVYnLFxuICAgIGFzdGNIaW50OiAnUSBJViAoQ29zICspOiBjb3MgPiAwLCBzaW4gPCAwJyxcbiAgfSxcbl07XG5cbmNvbnN0IFNUT1BfQllfSUQgPSBuZXcgTWFwPHN0cmluZywgVW5pdENpcmNsZVN0b3A+KFxuICBVTklUX0NJUkNMRV9TVE9QUy5tYXAoKHMpID0+IFtzLmlkLCBzXSlcbik7XG5cbmV4cG9ydCBmdW5jdGlvbiBub3JtYWxpemVBbmdsZVJhZChyYWQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHRhdSA9IE1hdGguUEkgKiAyO1xuICBsZXQgciA9IHJhZCAlIHRhdTtcbiAgaWYgKHIgPCAwKSByICs9IHRhdTtcbiAgcmV0dXJuIHI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaG9ydGVzdEFuZ2xlRGlmZihhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHRhdSA9IE1hdGguUEkgKiAyO1xuICBsZXQgZGlmZiA9ICgoYSAtIGIgKyBNYXRoLlBJKSAlIHRhdSArIHRhdSkgJSB0YXUgLSBNYXRoLlBJO1xuICBpZiAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IHRhdTtcbiAgcmV0dXJuIGRpZmY7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmaW5kTmVhcmVzdFN0b3AocmFkOiBudW1iZXIpOiB7IHN0b3A6IFVuaXRDaXJjbGVTdG9wOyBkaWZmOiBudW1iZXI7IGluZGV4OiBudW1iZXIgfSB7XG4gIGNvbnN0IG5vcm0gPSBub3JtYWxpemVBbmdsZVJhZChyYWQpO1xuICBsZXQgYmVzdElkeCA9IDA7XG4gIGxldCBiZXN0QWJzID0gSW5maW5pdHk7XG4gIGxldCBiZXN0RGlmZiA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgVU5JVF9DSVJDTEVfU1RPUFMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBkID0gc2hvcnRlc3RBbmdsZURpZmYobm9ybSwgVU5JVF9DSVJDTEVfU1RPUFNbaV0ucmFkKTtcbiAgICBjb25zdCBhZCA9IE1hdGguYWJzKGQpO1xuICAgIGlmIChhZCA8IGJlc3RBYnMpIHtcbiAgICAgIGJlc3RBYnMgPSBhZDtcbiAgICAgIGJlc3REaWZmID0gZDtcbiAgICAgIGJlc3RJZHggPSBpO1xuICAgIH1cbiAgfVxuICByZXR1cm4geyBzdG9wOiBVTklUX0NJUkNMRV9TVE9QU1tiZXN0SWR4XSwgZGlmZjogYmVzdERpZmYsIGluZGV4OiBiZXN0SWR4IH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRRdWFkcmFudE5hbWUocTogUXVhZHJhbnRLZXkpOiBzdHJpbmcge1xuICBzd2l0Y2ggKHEpIHtcbiAgICBjYXNlICdRSSc6XG4gICAgICByZXR1cm4gJ1EgSSAoQWxsICspJztcbiAgICBjYXNlICdRSUknOlxuICAgICAgcmV0dXJuICdRIElJIChTaW4gKyknO1xuICAgIGNhc2UgJ1FJSUknOlxuICAgICAgcmV0dXJuICdRIElJSSAoVGFuICspJztcbiAgICBjYXNlICdRSVYnOlxuICAgICAgcmV0dXJuICdRIElWIChDb3MgKyknO1xuICAgIGNhc2UgJ0FYSVMnOlxuICAgICAgcmV0dXJuICdBeGlzICgwIC8gXHUwMEIxMSknO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUNvb3JkaW5hdGVDaG9pY2VzKHN0b3A6IFVuaXRDaXJjbGVTdG9wKTogc3RyaW5nW10ge1xuICBjb25zdCBjaG9pY2VzID0gbmV3IFNldDxzdHJpbmc+KFtzdG9wLmNvb3JkTGFiZWxdKTtcblxuICAvLyAxLiBTd2FwcGVkIChzaW4sIGNvcykgZGlzdHJhY3RvciBpZiBkaXN0aW5jdFxuICBjb25zdCBzd2FwcGVkID0gYCgke3N0b3Auc2luTGFiZWx9LCAke3N0b3AuY29zTGFiZWx9KWA7XG4gIGlmIChzd2FwcGVkICE9PSBzdG9wLmNvb3JkTGFiZWwpIHtcbiAgICBjaG9pY2VzLmFkZChzd2FwcGVkKTtcbiAgfVxuXG4gIC8vIDIuIFNpZ24tZmxpcHBlZCBkaXN0cmFjdG9ycyAodGVzdGluZyBxdWFkcmFudCBzaWducyEpXG4gIGNvbnN0IGZsaXBDb3MgPSBzdG9wLmNvc0xhYmVsID09PSAnMCdcbiAgICA/ICcwJ1xuICAgIDogc3RvcC5jb3NMYWJlbC5zdGFydHNXaXRoKCctJylcbiAgICAgID8gc3RvcC5jb3NMYWJlbC5zbGljZSgxKVxuICAgICAgOiBgLSR7c3RvcC5jb3NMYWJlbH1gO1xuICBjb25zdCBmbGlwU2luID0gc3RvcC5zaW5MYWJlbCA9PT0gJzAnXG4gICAgPyAnMCdcbiAgICA6IHN0b3Auc2luTGFiZWwuc3RhcnRzV2l0aCgnLScpXG4gICAgICA/IHN0b3Auc2luTGFiZWwuc2xpY2UoMSlcbiAgICAgIDogYC0ke3N0b3Auc2luTGFiZWx9YDtcblxuICBjb25zdCBjYW5kaWRhdGVzID0gW1xuICAgIGAoJHtmbGlwQ29zfSwgJHtzdG9wLnNpbkxhYmVsfSlgLFxuICAgIGAoJHtzdG9wLmNvc0xhYmVsfSwgJHtmbGlwU2lufSlgLFxuICAgIGAoJHtmbGlwQ29zfSwgJHtmbGlwU2lufSlgLFxuICAgIGAoJHtzdG9wLnNpbkxhYmVsfSwgJHtmbGlwQ29zfSlgLFxuICBdO1xuXG4gIC8vIEFkZCBuZWlnaGJvcmluZyByZWZlcmVuY2UtYW5nbGUgZGlzdHJhY3RvcnMgZm9yIHZhcmlldHlcbiAgY29uc3QgZXh0cmFQb29sID0gVU5JVF9DSVJDTEVfU1RPUFMubWFwKChzKSA9PiBzLmNvb3JkTGFiZWwpO1xuICBmb3IgKGNvbnN0IGMgb2YgY2FuZGlkYXRlcykge1xuICAgIGlmIChjaG9pY2VzLnNpemUgPj0gNCkgYnJlYWs7XG4gICAgaWYgKGMgIT09IHN0b3AuY29vcmRMYWJlbCkgY2hvaWNlcy5hZGQoYyk7XG4gIH1cblxuICBsZXQgc2FmZXR5ID0gMDtcbiAgd2hpbGUgKGNob2ljZXMuc2l6ZSA8IDQgJiYgc2FmZXR5IDwgNTApIHtcbiAgICBzYWZldHkrKztcbiAgICBjb25zdCBwaWNrID0gZXh0cmFQb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGV4dHJhUG9vbC5sZW5ndGgpXTtcbiAgICBjaG9pY2VzLmFkZChwaWNrKTtcbiAgfVxuXG4gIC8vIERldGVybWluaXN0aWMtZnJpZW5kbHkgc2h1ZmZsZVxuICBjb25zdCBhcnIgPSBBcnJheS5mcm9tKGNob2ljZXMpO1xuICBmb3IgKGxldCBpID0gYXJyLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgW2FycltpXSwgYXJyW2pdXSA9IFthcnJbal0sIGFycltpXV07XG4gIH1cbiAgcmV0dXJuIGFycjtcbn1cblxuaW50ZXJmYWNlIE9yZGVyVGVtcGxhdGUge1xuICBzdG9wSWQ6IHN0cmluZztcbiAgcHJvbXB0TGFiZWw6IHN0cmluZztcbiAgY2F0ZWdvcnk6IE9yZGVyQ2F0ZWdvcnk7XG4gIHRhcmdldFJhZFVud3JhcHBlZDogbnVtYmVyO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xufVxuXG5mdW5jdGlvbiBtYWtlT3JkZXIodDogT3JkZXJUZW1wbGF0ZSk6IFBhc3Nlbmdlck9yZGVyIHtcbiAgY29uc3Qgc3RvcCA9IFNUT1BfQllfSUQuZ2V0KHQuc3RvcElkKSA/PyBVTklUX0NJUkNMRV9TVE9QU1swXTtcbiAgcmV0dXJuIHtcbiAgICBzdG9wLFxuICAgIHByb21wdExhYmVsOiB0LnByb21wdExhYmVsLFxuICAgIGNhdGVnb3J5OiB0LmNhdGVnb3J5LFxuICAgIHRhcmdldFJhZFVud3JhcHBlZDogdC50YXJnZXRSYWRVbndyYXBwZWQsXG4gICAgZXhwbGFuYXRpb246IHQuZXhwbGFuYXRpb24sXG4gICAgY2hvaWNlczogZ2VuZXJhdGVDb29yZGluYXRlQ2hvaWNlcyhzdG9wKSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gc2h1ZmZsZTxUPihpdGVtczogVFtdKTogVFtdIHtcbiAgY29uc3QgYXJyID0gWy4uLml0ZW1zXTtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICB9XG4gIHJldHVybiBhcnI7XG59XG5cbmNvbnN0IE5FR0FUSVZFX0FORF9DT1RFUk1JTkFMX1BPT0w6IE9yZGVyVGVtcGxhdGVbXSA9IFtcbiAge1xuICAgIHN0b3BJZDogJzExcGkvNicsXG4gICAgcHJvbXB0TGFiZWw6ICctXHUwM0MwLzYnLFxuICAgIGNhdGVnb3J5OiAnTmVnYXRpdmUnLFxuICAgIHRhcmdldFJhZFVud3JhcHBlZDogLU1hdGguUEkgLyA2LFxuICAgIGV4cGxhbmF0aW9uOiAnLVx1MDNDMC82IHJvdGF0ZXMgMzBcdTAwQjAgY2xvY2t3aXNlLCBjb3Rlcm1pbmFsIHdpdGggMTFcdTAzQzAvNiBpbiBRIElWLicsXG4gIH0sXG4gIHtcbiAgICBzdG9wSWQ6ICc3cGkvNCcsXG4gICAgcHJvbXB0TGFiZWw6ICctXHUwM0MwLzQnLFxuICAgIGNhdGVnb3J5OiAnTmVnYXRpdmUnLFxuICAgIHRhcmdldFJhZFVud3JhcHBlZDogLU1hdGguUEkgLyA0LFxuICAgIGV4cGxhbmF0aW9uOiAnLVx1MDNDMC80IHJvdGF0ZXMgNDVcdTAwQjAgY2xvY2t3aXNlLCBjb3Rlcm1pbmFsIHdpdGggN1x1MDNDMC80IGluIFEgSVYuJyxcbiAgfSxcbiAge1xuICAgIHN0b3BJZDogJzRwaS8zJyxcbiAgICBwcm9tcHRMYWJlbDogJy0yXHUwM0MwLzMnLFxuICAgIGNhdGVnb3J5OiAnTmVnYXRpdmUnLFxuICAgIHRhcmdldFJhZFVud3JhcHBlZDogKC0yICogTWF0aC5QSSkgLyAzLFxuICAgIGV4cGxhbmF0aW9uOiAnLTJcdTAzQzAvMyByb3RhdGVzIDEyMFx1MDBCMCBjbG9ja3dpc2UsIGxhbmRpbmcgYXQgNFx1MDNDMC8zIGluIFEgSUlJLicsXG4gIH0sXG4gIHtcbiAgICBzdG9wSWQ6ICc3cGkvNicsXG4gICAgcHJvbXB0TGFiZWw6ICctMTUwXHUwMEIwJyxcbiAgICBjYXRlZ29yeTogJ05lZ2F0aXZlJyxcbiAgICB0YXJnZXRSYWRVbndyYXBwZWQ6ICgtNSAqIE1hdGguUEkpIC8gNixcbiAgICBleHBsYW5hdGlvbjogJy0xNTBcdTAwQjAgKyAzNjBcdTAwQjAgPSAyMTBcdTAwQjAgKDdcdTAzQzAvNikgaW4gUSBJSUkuJyxcbiAgfSxcbiAge1xuICAgIHN0b3BJZDogJzVwaS80JyxcbiAgICBwcm9tcHRMYWJlbDogJy0zXHUwM0MwLzQnLFxuICAgIGNhdGVnb3J5OiAnTmVnYXRpdmUnLFxuICAgIHRhcmdldFJhZFVud3JhcHBlZDogKC0zICogTWF0aC5QSSkgLyA0LFxuICAgIGV4cGxhbmF0aW9uOiAnLTNcdTAzQzAvNCByb3RhdGVzIDEzNVx1MDBCMCBjbG9ja3dpc2UsIGNvdGVybWluYWwgd2l0aCA1XHUwM0MwLzQgaW4gUSBJSUkuJyxcbiAgfSxcbiAge1xuICAgIHN0b3BJZDogJ3BpLzYnLFxuICAgIHByb21wdExhYmVsOiAnMTNcdTAzQzAvNicsXG4gICAgY2F0ZWdvcnk6ICdDb3Rlcm1pbmFsJyxcbiAgICB0YXJnZXRSYWRVbndyYXBwZWQ6ICgxMyAqIE1hdGguUEkpIC8gNixcbiAgICBleHBsYW5hdGlvbjogJzEzXHUwM0MwLzYgPSAyXHUwM0MwICsgXHUwM0MwLzYsIG9uZSBmdWxsIHR1cm4gcGFzdCBcdTAzQzAvNiBpbiBRIEkuJyxcbiAgfSxcbiAge1xuICAgIHN0b3BJZDogJ3BpLzQnLFxuICAgIHByb21wdExhYmVsOiAnOVx1MDNDMC80JyxcbiAgICBjYXRlZ29yeTogJ0NvdGVybWluYWwnLFxuICAgIHRhcmdldFJhZFVud3JhcHBlZDogKDkgKiBNYXRoLlBJKSAvIDQsXG4gICAgZXhwbGFuYXRpb246ICc5XHUwM0MwLzQgPSAyXHUwM0MwICsgXHUwM0MwLzQsIGNvdGVybWluYWwgd2l0aCBcdTAzQzAvNCAoNDVcdTAwQjApIGluIFEgSS4nLFxuICB9LFxuICB7XG4gICAgc3RvcElkOiAncGkvMycsXG4gICAgcHJvbXB0TGFiZWw6ICc0MjBcdTAwQjAnLFxuICAgIGNhdGVnb3J5OiAnQ290ZXJtaW5hbCcsXG4gICAgdGFyZ2V0UmFkVW53cmFwcGVkOiAoNyAqIE1hdGguUEkpIC8gMyxcbiAgICBleHBsYW5hdGlvbjogJzQyMFx1MDBCMCAtIDM2MFx1MDBCMCA9IDYwXHUwMEIwIChcdTAzQzAvMykgaW4gUSBJLicsXG4gIH0sXG4gIHtcbiAgICBzdG9wSWQ6ICc1cGkvNicsXG4gICAgcHJvbXB0TGFiZWw6ICctN1x1MDNDMC82JyxcbiAgICBjYXRlZ29yeTogJ05lZ2F0aXZlJyxcbiAgICB0YXJnZXRSYWRVbndyYXBwZWQ6ICgtNyAqIE1hdGguUEkpIC8gNixcbiAgICBleHBsYW5hdGlvbjogJy03XHUwM0MwLzYgKyAyXHUwM0MwID0gNVx1MDNDMC82ICgxNTBcdTAwQjApIGluIFEgSUkuJyxcbiAgfSxcbiAge1xuICAgIHN0b3BJZDogJzNwaS8yJyxcbiAgICBwcm9tcHRMYWJlbDogJy1cdTAzQzAvMicsXG4gICAgY2F0ZWdvcnk6ICdOZWdhdGl2ZScsXG4gICAgdGFyZ2V0UmFkVW53cmFwcGVkOiAtTWF0aC5QSSAvIDIsXG4gICAgZXhwbGFuYXRpb246ICctXHUwM0MwLzIgcm90YXRlcyA5MFx1MDBCMCBjbG9ja3dpc2UgdG8gdGhlIG5lZ2F0aXZlIHktYXhpcyAoM1x1MDNDMC8yKS4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlU2hpZnRPcmRlcnMoc2hpZnROdW1iZXI6IG51bWJlcik6IFBhc3Nlbmdlck9yZGVyW10ge1xuICBpZiAoc2hpZnROdW1iZXIgPT09IDEpIHtcbiAgICAvLyBTaGlmdCAxOiBGaXJzdCBRdWFkcmFudCAmIEtleSBBeGVzIChXYXJtdXApXG4gICAgY29uc3QgaWRzID0gWydwaS82JywgJ3BpLzQnLCAncGkvMycsICdwaS8yJywgJzJwaS8zJywgJ3BpJ107XG4gICAgcmV0dXJuIGlkcy5tYXAoKGlkKSA9PiB7XG4gICAgICBjb25zdCBzID0gU1RPUF9CWV9JRC5nZXQoaWQpITtcbiAgICAgIHJldHVybiBtYWtlT3JkZXIoe1xuICAgICAgICBzdG9wSWQ6IGlkLFxuICAgICAgICBwcm9tcHRMYWJlbDogcy5yYWRMYWJlbCxcbiAgICAgICAgY2F0ZWdvcnk6ICdSYWRpYW5zJyxcbiAgICAgICAgdGFyZ2V0UmFkVW53cmFwcGVkOiBzLnJhZCxcbiAgICAgICAgZXhwbGFuYXRpb246IGAke3MucmFkTGFiZWx9ICgke3MuZGVnTGFiZWx9KSBsYW5kcyBhdCAke3MuY29vcmRMYWJlbH0uYCxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgaWYgKHNoaWZ0TnVtYmVyID09PSAyKSB7XG4gICAgLy8gU2hpZnQgMjogQWxsIEZvdXIgUXVhZHJhbnRzIGluIFJhZGlhbnNcbiAgICBjb25zdCBwb29sID0gc2h1ZmZsZShbJzVwaS82JywgJzNwaS80JywgJzdwaS82JywgJzVwaS80JywgJzRwaS8zJywgJzNwaS8yJywgJzVwaS8zJywgJzdwaS80JywgJzExcGkvNiddKS5zbGljZSgwLCA2KTtcbiAgICByZXR1cm4gcG9vbC5tYXAoKGlkKSA9PiB7XG4gICAgICBjb25zdCBzID0gU1RPUF9CWV9JRC5nZXQoaWQpITtcbiAgICAgIHJldHVybiBtYWtlT3JkZXIoe1xuICAgICAgICBzdG9wSWQ6IGlkLFxuICAgICAgICBwcm9tcHRMYWJlbDogcy5yYWRMYWJlbCxcbiAgICAgICAgY2F0ZWdvcnk6ICdSYWRpYW5zJyxcbiAgICAgICAgdGFyZ2V0UmFkVW53cmFwcGVkOiBzLnJhZCxcbiAgICAgICAgZXhwbGFuYXRpb246IGAke3MucmFkTGFiZWx9ICgke3MuZGVnTGFiZWx9KSBoYXMgY29vcmRpbmF0ZXMgJHtzLmNvb3JkTGFiZWx9LmAsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIGlmIChzaGlmdE51bWJlciA9PT0gMykge1xuICAgIC8vIFNoaWZ0IDM6IERlZ3JlZXMgJiBRdWFkcmFudCBTaWduc1xuICAgIGNvbnN0IHBvb2wgPSBzaHVmZmxlKFsncGkvNicsICcycGkvMycsICczcGkvNCcsICc1cGkvNicsICc3cGkvNicsICc1cGkvNCcsICc0cGkvMycsICc1cGkvMycsICc3cGkvNCcsICcxMXBpLzYnXSkuc2xpY2UoMCwgNik7XG4gICAgcmV0dXJuIHBvb2wubWFwKChpZCkgPT4ge1xuICAgICAgY29uc3QgcyA9IFNUT1BfQllfSUQuZ2V0KGlkKSE7XG4gICAgICByZXR1cm4gbWFrZU9yZGVyKHtcbiAgICAgICAgc3RvcElkOiBpZCxcbiAgICAgICAgcHJvbXB0TGFiZWw6IHMuZGVnTGFiZWwsXG4gICAgICAgIGNhdGVnb3J5OiAnRGVncmVlcycsXG4gICAgICAgIHRhcmdldFJhZFVud3JhcHBlZDogcy5yYWQsXG4gICAgICAgIGV4cGxhbmF0aW9uOiBgJHtzLmRlZ0xhYmVsfSAoJHtzLnJhZExhYmVsfSkgbGFuZHMgYXQgJHtzLmNvb3JkTGFiZWx9LmAsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIGlmIChzaGlmdE51bWJlciA9PT0gNCkge1xuICAgIC8vIFNoaWZ0IDQ6IE5lZ2F0aXZlICYgQ290ZXJtaW5hbCBNYXN0ZXJ5XG4gICAgcmV0dXJuIHNodWZmbGUoTkVHQVRJVkVfQU5EX0NPVEVSTUlOQUxfUE9PTCkuc2xpY2UoMCwgNikubWFwKG1ha2VPcmRlcik7XG4gIH1cblxuICAvLyBTaGlmdCA1KzogRW5kbGVzcyBUd2lsaWdodCBFeHByZXNzIChtaXhlZCByYWRpYW5zLCBkZWdyZWVzLCBuZWdhdGl2ZSwgY290ZXJtaW5hbClcbiAgY29uc3QgbWl4ZWQ6IFBhc3Nlbmdlck9yZGVyW10gPSBbXTtcbiAgY29uc3QgbmVncyA9IHNodWZmbGUoTkVHQVRJVkVfQU5EX0NPVEVSTUlOQUxfUE9PTCkuc2xpY2UoMCwgMykubWFwKG1ha2VPcmRlcik7XG4gIGNvbnN0IHJhZHMgPSBzaHVmZmxlKFVOSVRfQ0lSQ0xFX1NUT1BTKS5zbGljZSgwLCAzKS5tYXAoKHMsIGlkeCkgPT5cbiAgICBtYWtlT3JkZXIoe1xuICAgICAgc3RvcElkOiBzLmlkLFxuICAgICAgcHJvbXB0TGFiZWw6IGlkeCA9PT0gMCA/IHMuZGVnTGFiZWwgOiBzLnJhZExhYmVsLFxuICAgICAgY2F0ZWdvcnk6IGlkeCA9PT0gMCA/ICdEZWdyZWVzJyA6ICdSYWRpYW5zJyxcbiAgICAgIHRhcmdldFJhZFVud3JhcHBlZDogcy5yYWQsXG4gICAgICBleHBsYW5hdGlvbjogYCR7cy5yYWRMYWJlbH0gKCR7cy5kZWdMYWJlbH0pIGxhbmRzIGF0ICR7cy5jb29yZExhYmVsfS5gLFxuICAgIH0pXG4gICk7XG4gIG1peGVkLnB1c2goLi4ubmVncywgLi4ucmFkcyk7XG4gIHJldHVybiBzaHVmZmxlKG1peGVkKTtcbn1cbiIsICJpbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCwgUGFzc2VuZ2VyT3JkZXIsIFF1YWRyYW50S2V5IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbnNvbGVDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25OZXh0U2hpZnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5U2hpZnQ6ICgpID0+IHZvaWQ7XG4gIG9uU3RlcFN0b3A6IChkZWx0YVN0b3BzOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTnVkZ2VEZWc6IChkZWx0YURlZzogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNlbGVjdENvb3JkOiAoY29vcmQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25TZWxlY3RRdWFkcmFudDogKHF1YWQ6IFF1YWRyYW50S2V5KSA9PiB2b2lkO1xuICBvbkF0dGVtcHREb2NrOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUhpbnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIENvbnNvbGVVSSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBDb25zb2xlQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaGlmdE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvcEh1ZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3BlcmF0b3JDb25zb2xlOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFNoaWZ0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdGFyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGludDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBvcmRlck1vZGVCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFyZ2V0QW5nbGVEaXNwbGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjdXJyZW50QW5nbGVEaXNwbGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhbmdsZUxvY2tTdGF0dXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvb3JkU3RhdHVzQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvb3JkR3JpZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcXVhZEdyaWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJld2FyZFRpZXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkb2NrQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0JveDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aXRsZUJlc3RTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hpZnRLaWNrZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoaWZ0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoaWZ0U3VidGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bVNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1TdGFyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtQWNjdXJhY3k6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY3VycmVudE9yZGVyS2V5ID0gJyc7XG4gIHByaXZhdGUgY29vcmRCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG4gIHByaXZhdGUgcXVhZEJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IENvbnNvbGVDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5zaGlmdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQtb3ZlcmxheScpITtcbiAgICB0aGlzLnRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICAgIHRoaXMub3BlcmF0b3JDb25zb2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29wZXJhdG9yLWNvbnNvbGUnKSE7XG5cbiAgICB0aGlzLmh1ZFNoaWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGlmdCcpITtcbiAgICB0aGlzLmh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuICAgIHRoaXMuaHVkU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXJzJykhO1xuICAgIHRoaXMuYnRuSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGludCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5vcmRlck1vZGVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1tb2RlLWJhZGdlJykhO1xuICAgIHRoaXMudGFyZ2V0QW5nbGVEaXNwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1hbmdsZS1kaXNwbGF5JykhO1xuICAgIHRoaXMuY3VycmVudEFuZ2xlRGlzcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdXJyZW50LWFuZ2xlLWRpc3BsYXknKSE7XG4gICAgdGhpcy5hbmdsZUxvY2tTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5nbGUtbG9jay1zdGF0dXMnKSE7XG4gICAgdGhpcy5jb29yZFN0YXR1c0JhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nvb3JkLXN0YXR1cy1iYWRnZScpITtcbiAgICB0aGlzLmNvb3JkR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb29yZC1ncmlkJykhO1xuICAgIHRoaXMucXVhZEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVhZC1ncmlkJykhO1xuICAgIHRoaXMucmV3YXJkVGllcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV3YXJkLXRpZXJzJykhO1xuICAgIHRoaXMuZG9ja0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZmVlZGJhY2tCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYm94JykhO1xuXG4gICAgdGhpcy50aXRsZUJlc3RTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykhO1xuICAgIHRoaXMuc2hpZnRLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQta2lja2VyJykhO1xuICAgIHRoaXMuc2hpZnRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGlmdC10aXRsZScpITtcbiAgICB0aGlzLnNoaWZ0U3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQtc3VidGl0bGUnKSE7XG4gICAgdGhpcy5zdW1TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc2NvcmUnKSE7XG4gICAgdGhpcy5zdW1TdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc3RhcnMnKSE7XG4gICAgdGhpcy5zdW1BY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYWNjdXJhY3knKSE7XG5cbiAgICB0aGlzLnF1YWRCdXR0b25zID0gQXJyYXkuZnJvbSh0aGlzLnF1YWRHcmlkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucXVhZC1idG4nKSk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuICAgIC8vIEFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGhlIHRpdGxlIG92ZXJsYXkgYmFja2Ryb3AgdG8gc3RhcnQgZWFzaWx5IG9uIG1vYmlsZVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXNoaWZ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0U2hpZnQoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1zaGlmdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVwbGF5U2hpZnQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RlcC1jY3cnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0ZXBTdG9wKDEpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RlcC1jdycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RlcFN0b3AoLTEpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbnVkZ2UtY2N3Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OdWRnZURlZygxNSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1udWRnZS1jdycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTnVkZ2VEZWcoLTE1KTtcbiAgICB9KTtcblxuICAgIHRoaXMucXVhZEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHEgPSBidG4uZGF0YXNldC5xdWFkIGFzIFF1YWRyYW50S2V5O1xuICAgICAgICBpZiAocSkgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RRdWFkcmFudChxKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kb2NrQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BdHRlbXB0RG9jaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVIaW50KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIaWdoU2NvcmVCYW5uZXIoaGlnaFNjb3JlOiBudW1iZXIsIGJlc3RTdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChoaWdoU2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFNjb3JlLnRleHRDb250ZW50ID0gYEJlc3QgU2NvcmU6ICR7aGlnaFNjb3JlfSAgXHUyMDIyICBCZXN0IFN0cmVhazogJHtiZXN0U3RyZWFrfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSAnJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPRkYnIDogJ1NvdW5kOiBPTic7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgc2V0RmVlZGJhY2sodGV4dDogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnc3VjY2VzcycgfCAnZ2VudGxlJyA9ICduZXV0cmFsJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCb3gudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZmVlZGJhY2tCb3guY2xhc3NMaXN0LnJlbW92ZSgnc3VjY2VzcycsICdnZW50bGUnKTtcbiAgICBpZiAodG9uZSA9PT0gJ3N1Y2Nlc3MnKSB0aGlzLmZlZWRiYWNrQm94LmNsYXNzTGlzdC5hZGQoJ3N1Y2Nlc3MnKTtcbiAgICBpZiAodG9uZSA9PT0gJ2dlbnRsZScpIHRoaXMuZmVlZGJhY2tCb3guY2xhc3NMaXN0LmFkZCgnZ2VudGxlJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1NoaWZ0U3VtbWFyeShzaGlmdDogbnVtYmVyLCBzY29yZTogbnVtYmVyLCBzdGFyczogbnVtYmVyLCBhY2N1cmFjeVBjdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdEtpY2tlci50ZXh0Q29udGVudCA9IGBTaGlmdCAke3NoaWZ0fSBDb21wbGV0ZWA7XG4gICAgY29uc3QgdGl0bGVzID0gW1xuICAgICAgJ1RXSUxJR0hUIFdBUk1VUCBDTEVBUkVEJyxcbiAgICAgICdGVUxMIFdIRUVMIE1BU1RFUkVEJyxcbiAgICAgICdERUdSRUUgRElBTCBBQ0UnLFxuICAgICAgJ0NPVEVSTUlOQUwgTkFWSUdBVE9SJyxcbiAgICAgICdCT0FSRFdBTEsgVklSVFVPU08nLFxuICAgIF07XG4gICAgdGhpcy5zaGlmdFRpdGxlLnRleHRDb250ZW50ID0gdGl0bGVzW01hdGgubWluKHNoaWZ0IC0gMSwgdGl0bGVzLmxlbmd0aCAtIDEpXTtcbiAgICB0aGlzLnNoaWZ0U3VidGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgc2hpZnQgPCA0XG4gICAgICAgID8gYFJlYWR5IGZvciBTaGlmdCAke3NoaWZ0ICsgMX0/IE5ldyBhbmdsZXMgYW5kIGV4YWN0IHJhZGljYWwgY2hhbGxlbmdlcyBhd2FpdCFgXG4gICAgICAgIDogYEVuZGxlc3MgVHdpbGlnaHQgRXhwcmVzcyB1bmxvY2tlZCBcdTIwMTQga2VlcCB5b3VyIHN0cmVhayBnbG93aW5nIGFjcm9zcyB0aGUgYmF5IWA7XG4gICAgdGhpcy5zdW1TY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gICAgdGhpcy5zdW1TdGFycy50ZXh0Q29udGVudCA9IGBcdTI2MDUgJHtzdGFyc31gO1xuICAgIHRoaXMuc3VtQWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHthY2N1cmFjeVBjdH0lYDtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCwgb3JkZXI6IFBhc3Nlbmdlck9yZGVyIHwgbnVsbCwgbmVhcmVzdFN0b3BMYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNUaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1N1bW1hcnkgPSBzdGF0ZS5zY3JlZW4gPT09ICdzaGlmdF9jb21wbGV0ZSc7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5zaGlmdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzU3VtbWFyeSk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsICFpc1RpdGxlKTtcbiAgICB0aGlzLm9wZXJhdG9yQ29uc29sZS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgaXNQbGF5aW5nKTtcblxuICAgIHRoaXMuaHVkU2hpZnQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zaGlmdH0gXHUyMDIyICR7TWF0aC5taW4oc3RhdGUub3JkZXJJbmRleCArIDEsIHN0YXRlLm9yZGVyc1BlclNoaWZ0KX0vJHtzdGF0ZS5vcmRlcnNQZXJTaGlmdH1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnN0cmVhayk7XG4gICAgdGhpcy5odWRTdGFycy50ZXh0Q29udGVudCA9IGBcdTI2MDUgJHtzdGF0ZS5zdGFyc31gO1xuXG4gICAgdGhpcy5idG5IaW50LnRleHRDb250ZW50ID0gc3RhdGUuaGludHNFbmFibGVkID8gJ0hpbnQ6IE9OJyA6ICdIaW50OiBPRkYnO1xuICAgIHRoaXMuYnRuSGludC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS5oaW50c0VuYWJsZWQpO1xuXG4gICAgaWYgKCFvcmRlcikgcmV0dXJuO1xuXG4gICAgY29uc3Qgb3JkZXJLZXkgPSBgJHtzdGF0ZS5zaGlmdH0tJHtzdGF0ZS5vcmRlckluZGV4fS0ke29yZGVyLnByb21wdExhYmVsfWA7XG4gICAgaWYgKG9yZGVyS2V5ICE9PSB0aGlzLmN1cnJlbnRPcmRlcktleSkge1xuICAgICAgdGhpcy5jdXJyZW50T3JkZXJLZXkgPSBvcmRlcktleTtcbiAgICAgIHRoaXMucmVidWlsZENvb3JkQ2hpcHMob3JkZXIuY2hvaWNlcyk7XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0ICYgY2F0ZWdvcnkgYmFkZ2VcbiAgICB0aGlzLnRhcmdldEFuZ2xlRGlzcGxheS50ZXh0Q29udGVudCA9IGBcdTAzQjggPSAke29yZGVyLnByb21wdExhYmVsfWA7XG4gICAgdGhpcy5vcmRlck1vZGVCYWRnZS50ZXh0Q29udGVudCA9IG9yZGVyLmNhdGVnb3J5O1xuICAgIHRoaXMub3JkZXJNb2RlQmFkZ2UuY2xhc3NOYW1lID0gJ2JhZGdlJztcbiAgICBpZiAob3JkZXIuY2F0ZWdvcnkgPT09ICdDb3Rlcm1pbmFsJykgdGhpcy5vcmRlck1vZGVCYWRnZS5jbGFzc0xpc3QuYWRkKCdjb3Rlcm1pbmFsJyk7XG4gICAgaWYgKG9yZGVyLmNhdGVnb3J5ID09PSAnTmVnYXRpdmUnKSB0aGlzLm9yZGVyTW9kZUJhZGdlLmNsYXNzTGlzdC5hZGQoJ25lZ2F0aXZlJyk7XG5cbiAgICAvLyBMaXZlIHdoZWVsIGFuZ2xlXG4gICAgY29uc3QgZGVnUm91bmRlZCA9IE1hdGgucm91bmQoc3RhdGUuY3VycmVudEFuZ2xlRGVnKTtcbiAgICBjb25zdCBmaXJzdExpbmUgPSB0aGlzLmN1cnJlbnRBbmdsZURpc3BsYXkuZmlyc3RFbGVtZW50Q2hpbGQgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChmaXJzdExpbmUpIHtcbiAgICAgIGZpcnN0TGluZS50ZXh0Q29udGVudCA9IGBXaGVlbDogJHtuZWFyZXN0U3RvcExhYmVsfSAoJHtkZWdSb3VuZGVkfVx1MDBCMClgO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5pc1Jlc2V0dGluZykge1xuICAgICAgdGhpcy5hbmdsZUxvY2tTdGF0dXMudGV4dENvbnRlbnQgPSAnQ3ljbGluZyBjYWJpbiBhcm91bmQuLi4nO1xuICAgICAgdGhpcy5hbmdsZUxvY2tTdGF0dXMuc3R5bGUuY29sb3IgPSAnI2ZmZDE2Nic7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5hbmdsZUxvY2tlZCkge1xuICAgICAgdGhpcy5hbmdsZUxvY2tTdGF0dXMudGV4dENvbnRlbnQgPSAnQU5HTEUgTE9DS0VEIFx1MjcxMyc7XG4gICAgICB0aGlzLmFuZ2xlTG9ja1N0YXR1cy5zdHlsZS5jb2xvciA9ICcjNWVmZmI4JztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgICAgdGhpcy5hbmdsZUxvY2tTdGF0dXMudGV4dENvbnRlbnQgPSBjb2Fyc2UgPyAnRHJhZyB3aGVlbCAvIHRhcCBcdTAwQjExNVx1MDBCMCcgOiAnRHJhZyB3aGVlbCAvIFx1MjVDMCBcdTI1QjYnO1xuICAgICAgdGhpcy5hbmdsZUxvY2tTdGF0dXMuc3R5bGUuY29sb3IgPSAnI2E5YjRkOSc7XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0ZWQgY29vcmRpbmF0ZSBoaWdobGlnaHRcbiAgICB0aGlzLmNvb3JkU3RhdHVzQmFkZ2UudGV4dENvbnRlbnQgPSBzdGF0ZS5zZWxlY3RlZENvb3JkID8gJ1RhZ2dlZCBcdTI3MTMnIDogJ1BpY2sgVGFnJztcbiAgICB0aGlzLmNvb3JkU3RhdHVzQmFkZ2UuY2xhc3NOYW1lID0gc3RhdGUuc2VsZWN0ZWRDb29yZCA/ICdiYWRnZSBsb2NrZWQnIDogJ2JhZGdlJztcbiAgICB0aGlzLmNvb3JkQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGJ0bi5kYXRhc2V0LmNvb3JkID09PSBzdGF0ZS5zZWxlY3RlZENvb3JkKTtcbiAgICB9KTtcblxuICAgIC8vIFNlbGVjdGVkIHF1YWRyYW50IGhpZ2hsaWdodFxuICAgIHRoaXMucXVhZEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC5xdWFkID09PSBzdGF0ZS5zZWxlY3RlZFF1YWRyYW50KTtcbiAgICB9KTtcblxuICAgIC8vIFJld2FyZCBjeWNsZSBoaWdobGlnaHQgKDEsIDIsIDMpXG4gICAgY29uc3QgdGllcnMgPSB0aGlzLnJld2FyZFRpZXJzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcucmV3YXJkLXRpZXInKTtcbiAgICB0aWVycy5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3QgdGllciA9IE51bWJlcihlbC5kYXRhc2V0LnRpZXIpO1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGllciA9PT0gc3RhdGUucmV3YXJkVGllcik7XG4gICAgfSk7XG5cbiAgICAvLyBEb2NrIGJ1dHRvbiByZWFkaW5lc3NcbiAgICBjb25zdCByZWFkeSA9IHN0YXRlLmFuZ2xlTG9ja2VkICYmIEJvb2xlYW4oc3RhdGUuc2VsZWN0ZWRDb29yZCkgJiYgQm9vbGVhbihzdGF0ZS5zZWxlY3RlZFF1YWRyYW50KSAmJiAhc3RhdGUuaXNSZXNldHRpbmc7XG4gICAgdGhpcy5kb2NrQnRuLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgcmVhZHkpO1xuICAgIHRoaXMuZG9ja0J0bi50ZXh0Q29udGVudCA9IHJlYWR5XG4gICAgICA/IGBET0NLIENBQklOICgkeydcdTI2MDUnLnJlcGVhdChzdGF0ZS5yZXdhcmRUaWVyKX0pYFxuICAgICAgOiAnRE9DSyBDQUJJTic7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRDb29yZENoaXBzKGNob2ljZXM6IHN0cmluZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5jb29yZEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5jb29yZEJ1dHRvbnMgPSBbXTtcbiAgICBjaG9pY2VzLmZvckVhY2goKGNvb3JkKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2Nvb3JkLWNoaXAnO1xuICAgICAgYnRuLmRhdGFzZXQuY29vcmQgPSBjb29yZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGNvb3JkO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdENvb3JkKGNvb3JkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jb29yZEdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMuY29vcmRCdXR0b25zLnB1c2goYnRuKTtcbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8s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QTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsS0FBSyxLQUFLLEtBQUs7QUFBQSxNQUNmLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsS0FBSyxLQUFLLEtBQUs7QUFBQSxNQUNmLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsS0FBTSxJQUFJLEtBQUssS0FBTTtBQUFBLE1BQ3JCLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsS0FBTSxJQUFJLEtBQUssS0FBTTtBQUFBLE1BQ3JCLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVEsQ0FBQztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxLQUFNLElBQUksS0FBSyxLQUFNO0FBQUEsTUFDckIsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUSxDQUFDO0FBQUEsTUFDVCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLEtBQUssS0FBSztBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxLQUFNLElBQUksS0FBSyxLQUFNO0FBQUEsTUFDckIsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUSxDQUFDO0FBQUEsTUFDVCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLEtBQU0sSUFBSSxLQUFLLEtBQU07QUFBQSxNQUNyQixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixRQUFRLENBQUM7QUFBQSxNQUNULFFBQVEsQ0FBQztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxLQUFNLElBQUksS0FBSyxLQUFNO0FBQUEsTUFDckIsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsUUFBUSxDQUFDO0FBQUEsTUFDVCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLEtBQU0sSUFBSSxLQUFLLEtBQU07QUFBQSxNQUNyQixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLEtBQU0sSUFBSSxLQUFLLEtBQU07QUFBQSxNQUNyQixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixRQUFRLENBQUM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osS0FBSztBQUFBLE1BQ0wsS0FBTSxJQUFJLEtBQUssS0FBTTtBQUFBLE1BQ3JCLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLFFBQVEsQ0FBQztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxLQUFNLEtBQUssS0FBSyxLQUFNO0FBQUEsTUFDdEIsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQSxFQUNGO0FBRUEsTUFBTSxhQUFhLElBQUk7QUFBQSxJQUNyQixrQkFBa0IsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLElBQUksQ0FBQyxDQUFDO0FBQUEsRUFDeEM7QUFFTyxXQUFTLGtCQUFrQixLQUFxQjtBQUNyRCxVQUFNLE1BQU0sS0FBSyxLQUFLO0FBQ3RCLFFBQUksSUFBSSxNQUFNO0FBQ2QsUUFBSSxJQUFJLEVBQUcsTUFBSztBQUNoQixXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsa0JBQWtCLEdBQVcsR0FBbUI7QUFDOUQsVUFBTSxNQUFNLEtBQUssS0FBSztBQUN0QixRQUFJLFNBQVMsSUFBSSxJQUFJLEtBQUssTUFBTSxNQUFNLE9BQU8sTUFBTSxLQUFLO0FBQ3hELFFBQUksT0FBTyxDQUFDLEtBQUssR0FBSSxTQUFRO0FBQzdCLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxnQkFBZ0IsS0FBb0U7QUFDbEcsVUFBTSxPQUFPLGtCQUFrQixHQUFHO0FBQ2xDLFFBQUksVUFBVTtBQUNkLFFBQUksVUFBVTtBQUNkLFFBQUksV0FBVztBQUNmLGFBQVMsSUFBSSxHQUFHLElBQUksa0JBQWtCLFFBQVEsS0FBSztBQUNqRCxZQUFNLElBQUksa0JBQWtCLE1BQU0sa0JBQWtCLENBQUMsRUFBRSxHQUFHO0FBQzFELFlBQU0sS0FBSyxLQUFLLElBQUksQ0FBQztBQUNyQixVQUFJLEtBQUssU0FBUztBQUNoQixrQkFBVTtBQUNWLG1CQUFXO0FBQ1gsa0JBQVU7QUFBQSxNQUNaO0FBQUEsSUFDRjtBQUNBLFdBQU8sRUFBRSxNQUFNLGtCQUFrQixPQUFPLEdBQUcsTUFBTSxVQUFVLE9BQU8sUUFBUTtBQUFBLEVBQzVFO0FBRU8sV0FBUyxnQkFBZ0IsR0FBd0I7QUFDdEQsWUFBUSxHQUFHO0FBQUEsTUFDVCxLQUFLO0FBQ0gsZUFBTztBQUFBLE1BQ1QsS0FBSztBQUNILGVBQU87QUFBQSxNQUNULEtBQUs7QUFDSCxlQUFPO0FBQUEsTUFDVCxLQUFLO0FBQ0gsZUFBTztBQUFBLE1BQ1QsS0FBSztBQUNILGVBQU87QUFBQSxJQUNYO0FBQUEsRUFDRjtBQUVPLFdBQVMsMEJBQTBCLE1BQWdDO0FBQ3hFLFVBQU0sVUFBVSxvQkFBSSxJQUFZLENBQUMsS0FBSyxVQUFVLENBQUM7QUFHakQsVUFBTSxVQUFVLElBQUksS0FBSyxRQUFRLEtBQUssS0FBSyxRQUFRO0FBQ25ELFFBQUksWUFBWSxLQUFLLFlBQVk7QUFDL0IsY0FBUSxJQUFJLE9BQU87QUFBQSxJQUNyQjtBQUdBLFVBQU0sVUFBVSxLQUFLLGFBQWEsTUFDOUIsTUFDQSxLQUFLLFNBQVMsV0FBVyxHQUFHLElBQzFCLEtBQUssU0FBUyxNQUFNLENBQUMsSUFDckIsSUFBSSxLQUFLLFFBQVE7QUFDdkIsVUFBTSxVQUFVLEtBQUssYUFBYSxNQUM5QixNQUNBLEtBQUssU0FBUyxXQUFXLEdBQUcsSUFDMUIsS0FBSyxTQUFTLE1BQU0sQ0FBQyxJQUNyQixJQUFJLEtBQUssUUFBUTtBQUV2QixVQUFNLGFBQWE7QUFBQSxNQUNqQixJQUFJLE9BQU8sS0FBSyxLQUFLLFFBQVE7QUFBQSxNQUM3QixJQUFJLEtBQUssUUFBUSxLQUFLLE9BQU87QUFBQSxNQUM3QixJQUFJLE9BQU8sS0FBSyxPQUFPO0FBQUEsTUFDdkIsSUFBSSxLQUFLLFFBQVEsS0FBSyxPQUFPO0FBQUEsSUFDL0I7QUFHQSxVQUFNLFlBQVksa0JBQWtCLElBQUksQ0FBQyxNQUFNLEVBQUUsVUFBVTtBQUMzRCxlQUFXLEtBQUssWUFBWTtBQUMxQixVQUFJLFFBQVEsUUFBUSxFQUFHO0FBQ3ZCLFVBQUksTUFBTSxLQUFLLFdBQVksU0FBUSxJQUFJLENBQUM7QUFBQSxJQUMxQztBQUVBLFFBQUksU0FBUztBQUNiLFdBQU8sUUFBUSxPQUFPLEtBQUssU0FBUyxJQUFJO0FBQ3RDO0FBQ0EsWUFBTSxPQUFPLFVBQVUsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLFVBQVUsTUFBTSxDQUFDO0FBQ25FLGNBQVEsSUFBSSxJQUFJO0FBQUEsSUFDbEI7QUFHQSxVQUFNLE1BQU0sTUFBTSxLQUFLLE9BQU87QUFDOUIsYUFBUyxJQUFJLElBQUksU0FBUyxHQUFHLElBQUksR0FBRyxLQUFLO0FBQ3ZDLFlBQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxPQUFPLEtBQUssSUFBSSxFQUFFO0FBQzVDLE9BQUMsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLElBQUksQ0FBQyxDQUFDO0FBQUEsSUFDcEM7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQVVBLFdBQVMsVUFBVSxHQUFrQztBQUNuRCxVQUFNLE9BQU8sV0FBVyxJQUFJLEVBQUUsTUFBTSxLQUFLLGtCQUFrQixDQUFDO0FBQzVELFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQSxhQUFhLEVBQUU7QUFBQSxNQUNmLFVBQVUsRUFBRTtBQUFBLE1BQ1osb0JBQW9CLEVBQUU7QUFBQSxNQUN0QixhQUFhLEVBQUU7QUFBQSxNQUNmLFNBQVMsMEJBQTBCLElBQUk7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7QUFFQSxXQUFTLFFBQVcsT0FBaUI7QUFDbkMsVUFBTSxNQUFNLENBQUMsR0FBRyxLQUFLO0FBQ3JCLGFBQVMsSUFBSSxJQUFJLFNBQVMsR0FBRyxJQUFJLEdBQUcsS0FBSztBQUN2QyxZQUFNLElBQUksS0FBSyxNQUFNLEtBQUssT0FBTyxLQUFLLElBQUksRUFBRTtBQUM1QyxPQUFDLElBQUksQ0FBQyxHQUFHLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsR0FBRyxJQUFJLENBQUMsQ0FBQztBQUFBLElBQ3BDO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFFQSxNQUFNLCtCQUFnRDtBQUFBLElBQ3BEO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixvQkFBb0IsQ0FBQyxLQUFLLEtBQUs7QUFBQSxNQUMvQixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLG9CQUFvQixDQUFDLEtBQUssS0FBSztBQUFBLE1BQy9CLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1Ysb0JBQXFCLEtBQUssS0FBSyxLQUFNO0FBQUEsTUFDckMsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixvQkFBcUIsS0FBSyxLQUFLLEtBQU07QUFBQSxNQUNyQyxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLG9CQUFxQixLQUFLLEtBQUssS0FBTTtBQUFBLE1BQ3JDLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1Ysb0JBQXFCLEtBQUssS0FBSyxLQUFNO0FBQUEsTUFDckMsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixvQkFBcUIsSUFBSSxLQUFLLEtBQU07QUFBQSxNQUNwQyxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLG9CQUFxQixJQUFJLEtBQUssS0FBTTtBQUFBLE1BQ3BDLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1Ysb0JBQXFCLEtBQUssS0FBSyxLQUFNO0FBQUEsTUFDckMsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixvQkFBb0IsQ0FBQyxLQUFLLEtBQUs7QUFBQSxNQUMvQixhQUFhO0FBQUEsSUFDZjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLG9CQUFvQixhQUF1QztBQUN6RSxRQUFJLGdCQUFnQixHQUFHO0FBRXJCLFlBQU0sTUFBTSxDQUFDLFFBQVEsUUFBUSxRQUFRLFFBQVEsU0FBUyxJQUFJO0FBQzFELGFBQU8sSUFBSSxJQUFJLENBQUMsT0FBTztBQUNyQixjQUFNLElBQUksV0FBVyxJQUFJLEVBQUU7QUFDM0IsZUFBTyxVQUFVO0FBQUEsVUFDZixRQUFRO0FBQUEsVUFDUixhQUFhLEVBQUU7QUFBQSxVQUNmLFVBQVU7QUFBQSxVQUNWLG9CQUFvQixFQUFFO0FBQUEsVUFDdEIsYUFBYSxHQUFHLEVBQUUsUUFBUSxLQUFLLEVBQUUsUUFBUSxjQUFjLEVBQUUsVUFBVTtBQUFBLFFBQ3JFLENBQUM7QUFBQSxNQUNILENBQUM7QUFBQSxJQUNIO0FBRUEsUUFBSSxnQkFBZ0IsR0FBRztBQUVyQixZQUFNLE9BQU8sUUFBUSxDQUFDLFNBQVMsU0FBUyxTQUFTLFNBQVMsU0FBUyxTQUFTLFNBQVMsU0FBUyxRQUFRLENBQUMsRUFBRSxNQUFNLEdBQUcsQ0FBQztBQUNuSCxhQUFPLEtBQUssSUFBSSxDQUFDLE9BQU87QUFDdEIsY0FBTSxJQUFJLFdBQVcsSUFBSSxFQUFFO0FBQzNCLGVBQU8sVUFBVTtBQUFBLFVBQ2YsUUFBUTtBQUFBLFVBQ1IsYUFBYSxFQUFFO0FBQUEsVUFDZixVQUFVO0FBQUEsVUFDVixvQkFBb0IsRUFBRTtBQUFBLFVBQ3RCLGFBQWEsR0FBRyxFQUFFLFFBQVEsS0FBSyxFQUFFLFFBQVEscUJBQXFCLEVBQUUsVUFBVTtBQUFBLFFBQzVFLENBQUM7QUFBQSxNQUNILENBQUM7QUFBQSxJQUNIO0FBRUEsUUFBSSxnQkFBZ0IsR0FBRztBQUVyQixZQUFNLE9BQU8sUUFBUSxDQUFDLFFBQVEsU0FBUyxTQUFTLFNBQVMsU0FBUyxTQUFTLFNBQVMsU0FBUyxTQUFTLFFBQVEsQ0FBQyxFQUFFLE1BQU0sR0FBRyxDQUFDO0FBQzNILGFBQU8sS0FBSyxJQUFJLENBQUMsT0FBTztBQUN0QixjQUFNLElBQUksV0FBVyxJQUFJLEVBQUU7QUFDM0IsZUFBTyxVQUFVO0FBQUEsVUFDZixRQUFRO0FBQUEsVUFDUixhQUFhLEVBQUU7QUFBQSxVQUNmLFVBQVU7QUFBQSxVQUNWLG9CQUFvQixFQUFFO0FBQUEsVUFDdEIsYUFBYSxHQUFHLEVBQUUsUUFBUSxLQUFLLEVBQUUsUUFBUSxjQUFjLEVBQUUsVUFBVTtBQUFBLFFBQ3JFLENBQUM7QUFBQSxNQUNILENBQUM7QUFBQSxJQUNIO0FBRUEsUUFBSSxnQkFBZ0IsR0FBRztBQUVyQixhQUFPLFFBQVEsNEJBQTRCLEVBQUUsTUFBTSxHQUFHLENBQUMsRUFBRSxJQUFJLFNBQVM7QUFBQSxJQUN4RTtBQUdBLFVBQU0sUUFBMEIsQ0FBQztBQUNqQyxVQUFNLE9BQU8sUUFBUSw0QkFBNEIsRUFBRSxNQUFNLEdBQUcsQ0FBQyxFQUFFLElBQUksU0FBUztBQUM1RSxVQUFNLE9BQU8sUUFBUSxpQkFBaUIsRUFBRSxNQUFNLEdBQUcsQ0FBQyxFQUFFO0FBQUEsTUFBSSxDQUFDLEdBQUcsUUFDMUQsVUFBVTtBQUFBLFFBQ1IsUUFBUSxFQUFFO0FBQUEsUUFDVixhQUFhLFFBQVEsSUFBSSxFQUFFLFdBQVcsRUFBRTtBQUFBLFFBQ3hDLFVBQVUsUUFBUSxJQUFJLFlBQVk7QUFBQSxRQUNsQyxvQkFBb0IsRUFBRTtBQUFBLFFBQ3RCLGFBQWEsR0FBRyxFQUFFLFFBQVEsS0FBSyxFQUFFLFFBQVEsY0FBYyxFQUFFLFVBQVU7QUFBQSxNQUNyRSxDQUFDO0FBQUEsSUFDSDtBQUNBLFVBQU0sS0FBSyxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQzNCLFdBQU8sUUFBUSxLQUFLO0FBQUEsRUFDdEI7OztBRDNiQSxNQUFNLDJCQUEyQixjQUFBQyxRQUFPLEtBQUssU0FBUyxHQUFHO0FBQ3pELE1BQU0sOEJBQThCLGNBQUFBLFFBQU8sS0FBSyxTQUFTLEdBQUc7QUFDNUQsTUFBTSxjQUFjO0FBRWIsTUFBTSxtQkFBTixjQUErQixjQUFBQSxRQUFPLE1BQU07QUFBQSxJQUN6QztBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsU0FBcUI7QUFBQSxJQUNyQixRQUFRO0FBQUEsSUFDUixTQUEyQixDQUFDO0FBQUEsSUFDNUIsYUFBYTtBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsZ0JBQWdCO0FBQUEsSUFDaEIsaUJBQWlCO0FBQUE7QUFBQSxJQUdqQixnQkFBZ0I7QUFBQTtBQUFBLElBQ2hCLGFBQWE7QUFBQSxJQUNiLGtCQUFrQjtBQUFBLElBQ2xCLHVCQUF1QjtBQUFBLElBQ3ZCLGdCQUFnQjtBQUFBLElBQ2hCLGlCQUFpQjtBQUFBO0FBQUEsSUFHakIsY0FBYztBQUFBLElBQ2Qsa0JBQWtCO0FBQUEsSUFDbEIsbUJBQW1CO0FBQUEsSUFDbkIsZUFBZTtBQUFBLElBQ2YsZ0JBQWdCO0FBQUE7QUFBQSxJQUdoQixnQkFBK0I7QUFBQSxJQUMvQixtQkFBdUM7QUFBQSxJQUN2QyxlQUFlO0FBQUE7QUFBQSxJQUdmLG1CQUFtQjtBQUFBLElBQ25CLGFBQXdCO0FBQUE7QUFBQSxJQUd4QixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixVQUFVO0FBQUEsSUFDVixVQUFVO0FBQUEsSUFDVixTQUFTO0FBQUE7QUFBQSxJQUdUO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFNBQXFDLENBQUM7QUFBQSxJQUN0QyxrQkFBNEIsQ0FBQztBQUFBLElBRTdCLGFBQXdDLENBQUM7QUFBQSxJQUN6QyxhQUF3QyxDQUFDO0FBQUEsSUFDekMsaUJBQTRDLENBQUM7QUFBQSxJQUM3QztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLGVBQThCLENBQUM7QUFBQSxJQUMvQixnQkFBZ0MsQ0FBQztBQUFBLElBQ2pDLGdCQUFnQyxDQUFDO0FBQUEsSUFDakMsZ0JBS0gsQ0FBQztBQUFBO0FBQUEsSUFHRTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxlQUFlO0FBQUEsSUFDZixjQUFjO0FBQUEsSUFDZDtBQUFBLElBQ0EscUJBQWdDLENBQUM7QUFBQSxJQUV6QyxjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssbUJBQW1CLENBQUM7QUFBQSxJQUNuQztBQUFBLElBRU8sVUFBVSxPQUFzQixPQUFtQixtQkFBaUM7QUFDekYsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxhQUFhO0FBQUEsSUFDcEI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLGdCQUFnQiw4Q0FBOEM7QUFDOUUsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUNuRSxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFBQSxJQUN2RTtBQUFBLElBRU8sU0FBZTtBQUVwQixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssa0JBQWtCLENBQUM7QUFDeEIsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLGdCQUFnQixDQUFDO0FBQ3RCLFdBQUssZ0JBQWdCLENBQUM7QUFDdEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyx1QkFBdUI7QUFDNUIsV0FBSyxjQUFjO0FBQ25CLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxtQkFBbUI7QUFHeEIsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxjQUFjLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLENBQUM7QUFHbEYsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBR2hELFdBQUssZUFBZSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUNsRCxXQUFLLGdCQUFnQixLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsZ0JBQWdCLEVBQUUsVUFBVSxLQUFLLENBQUMsRUFBRSxTQUFTLENBQUM7QUFHeEYsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBRzlDLFlBQU0sV0FBbUQ7QUFBQSxRQUN2RCxFQUFFLE1BQU0sY0FBYyxPQUFPLFVBQVU7QUFBQSxRQUN2QyxFQUFFLE1BQU0sZUFBZSxPQUFPLFVBQVU7QUFBQSxRQUN4QyxFQUFFLE1BQU0sZ0JBQWdCLE9BQU8sVUFBVTtBQUFBLFFBQ3pDLEVBQUUsTUFBTSxlQUFlLE9BQU8sVUFBVTtBQUFBLE1BQzFDO0FBQ0EsaUJBQVcsTUFBTSxVQUFVO0FBQ3pCLGNBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsR0FBRyxNQUFNO0FBQUEsVUFDbkIsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTyxHQUFHO0FBQUEsVUFDVixPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxRQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxJQUFJLEVBQ2IsU0FBUyxDQUFDO0FBQ2IsYUFBSyxlQUFlLEtBQUssR0FBRztBQUFBLE1BQzlCO0FBR0EsWUFBTSxZQUFZLENBQUMsVUFBVSxVQUFVLFdBQVcsU0FBUztBQUMzRCxpQkFBVyxNQUFNLFdBQVc7QUFDMUIsY0FBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxJQUFJO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxpQkFBaUI7QUFBQSxVQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ3hCLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLENBQUM7QUFDYixhQUFLLFdBQVcsS0FBSyxHQUFHO0FBQUEsTUFDMUI7QUFHQSxpQkFBVyxRQUFRLG1CQUFtQjtBQUNwQyxjQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxHQUFHLEtBQUssVUFBVTtBQUFBLFVBQ3pCLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLENBQUM7QUFDYixhQUFLLFdBQVcsS0FBSyxHQUFHO0FBQUEsTUFDMUI7QUFHQSxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFFOUMsV0FBSyxXQUFXLEtBQUssSUFDbEIsS0FBSyxHQUFHLEdBQUcscUJBQWdCO0FBQUEsUUFDMUIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxXQUFXLEtBQUssSUFDbEIsS0FBSyxHQUFHLEdBQUcscUJBQWdCO0FBQUEsUUFDMUIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxnQkFBZ0IsS0FBSyxJQUN2QixLQUFLLEdBQUcsR0FBRyxrQkFBYTtBQUFBLFFBQ3ZCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUdkLGVBQVMsSUFBSSxHQUFHLElBQUksYUFBYSxLQUFLO0FBQ3BDLGNBQU0sUUFBUSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsZUFBZSxFQUFFLFVBQVUsS0FBSyxJQUFJLEVBQUUsU0FBUyxNQUFNLElBQUksSUFBSSxDQUFDO0FBQ2pHLFlBQUksSUFBSSxHQUFHO0FBQ1QsZ0JBQU0sU0FBUyxJQUFJO0FBQUEsUUFDckI7QUFDQSxhQUFLLE9BQU8sS0FBSyxLQUFLO0FBQ3RCLGFBQUssZ0JBQWdCLEtBQUssQ0FBQztBQUFBLE1BQzdCO0FBR0EsV0FBSyxjQUFjLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ2xELFdBQUssZ0JBQWdCLEtBQUssSUFDdkIsS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUFBLFFBQ2QsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUdkLFdBQUssWUFBWTtBQUdqQixXQUFLLFlBQVksS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDcEQsV0FBSyxnQkFBZ0IsQ0FBQyxhQUFrQztBQUN0RCxhQUFLLFlBQVksU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLE1BQ2xEO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFDMUMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQUEsUUFDN0M7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLFNBQVMsb0JBQW9CLENBQUM7QUFDbkMsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxXQUFLLGVBQWUsQ0FBQztBQUNyQixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixhQUFLLGFBQWEsS0FBSztBQUFBLFVBQ3JCLFFBQVEsSUFBSSxRQUFRLFFBQVE7QUFBQSxVQUM1QixPQUFPLE9BQVMsSUFBSSxRQUFTO0FBQUEsVUFDN0IsUUFBUSxJQUFLLElBQUksSUFBSztBQUFBLFVBQ3RCLE9BQU8sSUFBSTtBQUFBLFVBQ1gsT0FBTyxNQUFPLElBQUksSUFBSztBQUFBLFFBQ3pCLENBQUM7QUFBQSxNQUNIO0FBQ0EsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixZQUFNLGdCQUFnQixDQUFDLFNBQVUsVUFBVSxRQUFRO0FBQ25ELGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssY0FBYyxLQUFLO0FBQUEsVUFDdEIsT0FBTyxPQUFTLElBQUksUUFBUztBQUFBLFVBQzdCLE9BQU8sT0FBUyxJQUFJLFFBQVM7QUFBQSxVQUM3QixPQUFPLEtBQU0sSUFBSSxJQUFLO0FBQUEsVUFDdEIsT0FBTyxjQUFjLElBQUksY0FBYyxNQUFNO0FBQUEsVUFDN0MsT0FBTyxJQUFJO0FBQUEsVUFDWCxPQUFPLE1BQU8sSUFBSSxJQUFLO0FBQUEsUUFDekIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixVQUFJLEtBQUssTUFBTSxVQUFVO0FBQ3ZCLGFBQUssVUFBVSxLQUFLLE1BQU0sU0FBUyxpQkFBaUI7QUFDcEQsYUFBSyxPQUFPLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQ3ZFLGFBQUssT0FBTyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUN2RSxhQUFLLE9BQU8sS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFDdkUsYUFBSyxPQUFPLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQ3ZFLGFBQUssT0FBTyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUN2RSxhQUFLLE9BQU8sS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFDdkUsYUFBSyxXQUFXLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQy9FLGFBQUssV0FBVyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSztBQUUvRSxhQUFLLEtBQUssR0FBRyxRQUFRLE1BQU07QUFDekIsY0FBSSxLQUFLLFdBQVcsVUFBVyxNQUFLLFdBQVcsRUFBRTtBQUFBLFFBQ25ELENBQUM7QUFDRCxhQUFLLEtBQUssR0FBRyxRQUFRLE1BQU07QUFDekIsY0FBSSxLQUFLLFdBQVcsVUFBVyxNQUFLLFdBQVcsQ0FBQztBQUFBLFFBQ2xELENBQUM7QUFDRCxhQUFLLEtBQUssR0FBRyxRQUFRLE1BQU07QUFDekIsY0FBSSxLQUFLLFdBQVcsVUFBVyxNQUFLLFdBQVc7QUFBQSxRQUNqRCxDQUFDO0FBQ0QsYUFBSyxLQUFLLEdBQUcsUUFBUSxNQUFNO0FBQ3pCLGVBQUssTUFBTSxXQUFXO0FBQUEsUUFDeEIsQ0FBQztBQUNELGNBQU0sY0FBYyxNQUFNO0FBQ3hCLGNBQUksS0FBSyxXQUFXLFNBQVM7QUFDM0IsaUJBQUssV0FBVyxDQUFDO0FBQUEsVUFDbkIsV0FBVyxLQUFLLFdBQVcsV0FBVztBQUNwQyxpQkFBSyxZQUFZO0FBQUEsVUFDbkIsV0FBVyxLQUFLLFdBQVcsa0JBQWtCO0FBQzNDLGlCQUFLLFdBQVcsS0FBSyxRQUFRLENBQUM7QUFBQSxVQUNoQztBQUFBLFFBQ0Y7QUFDQSxhQUFLLFNBQVMsR0FBRyxRQUFRLFdBQVc7QUFDcEMsYUFBSyxTQUFTLEdBQUcsUUFBUSxXQUFXO0FBQUEsTUFDdEM7QUFHQSxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixZQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssWUFBYTtBQUVuRCxjQUFNLEtBQUssUUFBUSxJQUFJLEtBQUs7QUFDNUIsY0FBTSxLQUFLLEVBQUUsUUFBUSxJQUFJLEtBQUs7QUFDOUIsY0FBTSxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDOUIsWUFBSSxRQUFRLEtBQUssU0FBUyxRQUFRLFFBQVEsSUFBSTtBQUM1QyxlQUFLLGtCQUFrQjtBQUN2QixlQUFLLHVCQUF1QixLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQzdDLGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELFlBQUksQ0FBQyxLQUFLLG1CQUFtQixLQUFLLFdBQVcsYUFBYSxLQUFLLFlBQWE7QUFDNUUsY0FBTSxLQUFLLFFBQVEsSUFBSSxLQUFLO0FBQzVCLGNBQU0sS0FBSyxFQUFFLFFBQVEsSUFBSSxLQUFLO0FBQzlCLFlBQUksS0FBSyxNQUFNLElBQUksRUFBRSxJQUFJLEdBQUk7QUFDN0IsY0FBTSxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDOUIsY0FBTSxRQUFRLGtCQUFrQixNQUFNLEtBQUssb0JBQW9CO0FBQy9ELGFBQUssdUJBQXVCO0FBQzVCLGFBQUssZ0JBQWdCLEtBQUs7QUFBQSxNQUM1QixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxNQUFNO0FBQy9CLFlBQUksS0FBSyxpQkFBaUI7QUFDeEIsZUFBSyxrQkFBa0I7QUFDdkIsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxZQUFZLEdBQVcsR0FBaUI7QUFDOUMsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLENBQUM7QUFDNUIsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLENBQUM7QUFHNUIsVUFBSSxLQUFLLFNBQVM7QUFDaEIsYUFBSyxRQUFRLFlBQVksS0FBSyxRQUFRLEdBQUcsS0FBSyxRQUFRLENBQUM7QUFDdkQsY0FBTSxTQUFTLEtBQUssUUFBUSxLQUFLLFFBQVE7QUFDekMsY0FBTSxTQUFTLEtBQUssUUFBUSxLQUFLLFFBQVE7QUFDekMsYUFBSyxRQUFRLFNBQVMsS0FBSyxJQUFJLFFBQVEsTUFBTSxDQUFDO0FBQUEsTUFDaEQ7QUFHQSxZQUFNLFlBQVksS0FBSyxTQUFTLE9BQU8sS0FBSyxTQUFTO0FBQ3JELFlBQU0saUJBQWlCLEtBQUssSUFBSSxZQUFZLE1BQU0sS0FBSyxLQUFLLFFBQVEsSUFBSTtBQUN4RSxZQUFNLGFBQWEsWUFBWSxLQUFLO0FBQ3BDLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLFFBQVEsaUJBQWlCLEVBQUU7QUFDN0QsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxhQUFhLEVBQUU7QUFFekQsV0FBSyxTQUFTLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxTQUFTLE9BQU8sU0FBUyxPQUFPLEdBQUcsQ0FBQztBQUN4RSxXQUFLLFVBQVUsS0FBSyxTQUFTO0FBQzdCLFdBQUssVUFBVSxhQUFhLFNBQVM7QUFHckMsVUFBSSxLQUFLLGVBQWU7QUFDdEIsY0FBTSxhQUFhLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssU0FBUyxLQUFLLE1BQU0sR0FBRztBQUNqRSxhQUFLLGNBQWMsU0FBUyxVQUFVO0FBQ3RDLGNBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxRQUFRLEdBQUcsS0FBSyxVQUFVLEtBQUssU0FBUyxJQUFJO0FBQ3hFLGFBQUssY0FBYztBQUFBLFVBQ2pCLEtBQUssSUFBSSxJQUFJLEtBQUssVUFBVSxLQUFLLFNBQVMsSUFBSTtBQUFBLFVBQzlDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLG1CQUFtQixjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxNQUFNLElBQUk7QUFDeEUsWUFBTSxvQkFBb0IsbUJBQW1CO0FBQzdDLFdBQUssT0FBTyxRQUFRLENBQUMsR0FBRyxNQUFNO0FBQzVCLFVBQUUsU0FBUyxNQUFNLElBQUksbUJBQW1CLGlCQUFpQjtBQUFBLE1BQzNELENBQUM7QUFHRCxZQUFNLFVBQVUsS0FBSyxTQUFTO0FBQzlCLFlBQU0sYUFBYTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssVUFBVSxRQUFRO0FBQUEsUUFDdkQsRUFBRSxHQUFHLEtBQUssVUFBVSxTQUFTLEdBQUcsS0FBSyxVQUFVLFFBQVE7QUFBQSxRQUN2RCxFQUFFLEdBQUcsS0FBSyxVQUFVLFNBQVMsR0FBRyxLQUFLLFVBQVUsUUFBUTtBQUFBLFFBQ3ZELEVBQUUsR0FBRyxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssVUFBVSxRQUFRO0FBQUEsTUFDekQ7QUFDQSxZQUFNLFlBQVksS0FBSyxTQUFTLE1BQU0sU0FBUztBQUMvQyxXQUFLLGVBQWUsUUFBUSxDQUFDLEtBQUssUUFBUTtBQUN4QyxZQUFJLFlBQVksU0FBUztBQUN6QixZQUFJLFlBQVksV0FBVyxHQUFHLEVBQUUsR0FBRyxXQUFXLEdBQUcsRUFBRSxDQUFDO0FBQUEsTUFDdEQsQ0FBQztBQUdELFlBQU0sY0FBYyxLQUFLLFVBQVUsS0FBSyxTQUFTLE1BQU0sS0FBSztBQUM1RCxZQUFNLGVBQWUsS0FBSyxTQUFTLE1BQU0sU0FBUztBQUNsRCx3QkFBa0IsUUFBUSxDQUFDLE1BQU0sUUFBUTtBQUN2QyxjQUFNLE1BQU0sS0FBSyxXQUFXLEdBQUc7QUFDL0IsWUFBSSxDQUFDLElBQUs7QUFDVixZQUFJLFlBQVksWUFBWTtBQUM1QixZQUFJO0FBQUEsVUFDRixLQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDcEMsS0FBSyxVQUFVLEtBQUssSUFBSSxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ3RDO0FBQUEsTUFDRixDQUFDO0FBR0QsWUFBTSxRQUFRLEtBQUssU0FBUztBQUM1QixZQUFNLGNBQWM7QUFBQSxRQUNsQixFQUFFLEdBQUcsS0FBSyxVQUFVLE9BQU8sR0FBRyxLQUFLLFVBQVUsR0FBRztBQUFBLFFBQ2hELEVBQUUsR0FBRyxLQUFLLFVBQVUsSUFBSSxHQUFHLEtBQUssVUFBVSxNQUFNO0FBQUEsUUFDaEQsRUFBRSxHQUFHLEtBQUssVUFBVSxPQUFPLEdBQUcsS0FBSyxVQUFVLEdBQUc7QUFBQSxRQUNoRCxFQUFFLEdBQUcsS0FBSyxVQUFVLElBQUksR0FBRyxLQUFLLFVBQVUsTUFBTTtBQUFBLE1BQ2xEO0FBQ0EsV0FBSyxXQUFXLFFBQVEsQ0FBQyxLQUFLLFFBQVE7QUFDcEMsWUFBSSxXQUFXLEtBQUssVUFBVSxHQUFHO0FBQ2pDLFlBQUksWUFBWSxZQUFZLEdBQUcsRUFBRSxHQUFHLFlBQVksR0FBRyxFQUFFLENBQUM7QUFBQSxNQUN4RCxDQUFDO0FBRUQsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUVSLFlBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxRQUFRLEdBQUcsS0FBSyxVQUFVLEtBQUssU0FBUyxJQUFJO0FBQ3hFLFlBQU0sWUFBWSxLQUFLLFNBQVM7QUFHaEMsUUFBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixRQUFFLFNBQVMsR0FBRyxRQUFRLEdBQUcsS0FBSyxPQUFPLEtBQUssUUFBUSxRQUFRLEVBQUU7QUFDNUQsUUFBRSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzdCLFFBQUUsWUFBWSxHQUFHLFFBQVEsR0FBRyxLQUFLLE9BQU8sUUFBUSxDQUFDO0FBR2pELFFBQUUsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM3QixRQUFFLFlBQVksS0FBSyxTQUFTLEtBQUssU0FBUyxLQUFLLFVBQVUsV0FBVyxLQUFLO0FBQ3pFLFFBQUUsWUFBWSxLQUFLLFNBQVMsS0FBSyxTQUFTLEtBQUssVUFBVSxXQUFXLEtBQUs7QUFFekUsUUFBRSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdCLFFBQUUsWUFBWSxLQUFLLFNBQVMsS0FBSyxTQUFTLEtBQUssVUFBVSxXQUFXLEtBQUs7QUFDekUsUUFBRSxZQUFZLEtBQUssU0FBUyxLQUFLLFNBQVMsS0FBSyxVQUFVLFdBQVcsS0FBSztBQUd6RSxZQUFNLE9BQU8sS0FBSyxXQUFXLFFBQVEsS0FBSyxXQUFXO0FBQ3JELFlBQU0sVUFBVSxZQUFZO0FBQzVCLFFBQUUsVUFBVSxHQUFHLFNBQVUsR0FBRztBQUM1QixRQUFFLFlBQVksS0FBSyxVQUFVLFNBQVMsTUFBTSxLQUFLLFVBQVUsU0FBUyxJQUFJO0FBR3hFLFlBQU0sUUFBUSxLQUFLLFVBQVUsS0FBSyxVQUFVLEtBQUssU0FBUyxNQUFNLEtBQUs7QUFDckUsVUFBSSxRQUFRLEtBQUssUUFBUSxLQUFLO0FBQzVCLFVBQUUsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM3QixVQUFFLFlBQVksT0FBTyxLQUFLLFVBQVUsS0FBSyxRQUFRLE9BQU8sS0FBSyxVQUFVLEtBQUssTUFBTTtBQUNsRixVQUFFLFVBQVUsS0FBSyxVQUFVLEdBQUc7QUFDOUIsVUFBRSxZQUFZLFFBQVEsR0FBRyxLQUFLLFVBQVUsS0FBSyxRQUFRLFFBQVEsR0FBRyxLQUFLLFVBQVUsS0FBSyxNQUFNO0FBQzFGLFVBQUUsWUFBWSxRQUFRLEdBQUcsS0FBSyxTQUFTLFFBQVEsR0FBRyxLQUFLLE9BQU87QUFDOUQsVUFBRSxZQUFZLFFBQVEsR0FBRyxLQUFLLFVBQVUsS0FBSyxRQUFRLFFBQVEsR0FBRyxLQUFLLFVBQVUsS0FBSyxNQUFNO0FBQUEsTUFDNUY7QUFBQSxJQUNGO0FBQUEsSUFFTyxXQUFXLGFBQTJCO0FBQzNDLFdBQUssTUFBTSxrQkFBa0I7QUFDN0IsV0FBSyxRQUFRLEtBQUssSUFBSSxHQUFHLFdBQVc7QUFDcEMsV0FBSyxTQUFTLG9CQUFvQixLQUFLLEtBQUs7QUFDNUMsV0FBSyxhQUFhO0FBQ2xCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssU0FBUztBQUNkLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssY0FBYztBQUNuQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxhQUFhO0FBRWxCLFdBQUssTUFBTTtBQUFBLFFBQ1QsU0FBUyxLQUFLLEtBQUssd0NBQW1DLEtBQUssZ0JBQWdCLEdBQUcsZUFBZSxFQUFFO0FBQUEsUUFDL0Y7QUFBQSxNQUNGO0FBQ0EsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLGtCQUF5QztBQUM5QyxVQUFJLEtBQUssYUFBYSxLQUFLLEtBQUssY0FBYyxLQUFLLE9BQU8sT0FBUSxRQUFPO0FBQ3pFLGFBQU8sS0FBSyxPQUFPLEtBQUssVUFBVTtBQUFBLElBQ3BDO0FBQUEsSUFFTyxXQUFXLFlBQTBCO0FBQzFDLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxZQUFhO0FBQ25ELFdBQUssTUFBTSxrQkFBa0I7QUFDN0IsWUFBTSxFQUFFLE1BQU0sSUFBSSxnQkFBZ0IsS0FBSyxhQUFhO0FBQ3BELFlBQU0sV0FBVyxRQUFRLGFBQWEsa0JBQWtCLFVBQVUsa0JBQWtCO0FBQ3BGLFlBQU0sWUFBWSxrQkFBa0IsT0FBTyxFQUFFO0FBQzdDLFlBQU0sT0FBTyxrQkFBa0IsV0FBVyxrQkFBa0IsS0FBSyxhQUFhLENBQUM7QUFDL0UsV0FBSyxnQkFBZ0IsSUFBSTtBQUN6QixXQUFLLE1BQU0sY0FBYztBQUFBLElBQzNCO0FBQUEsSUFFTyxhQUFhLFVBQXdCO0FBQzFDLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxZQUFhO0FBQ25ELFdBQUssTUFBTSxrQkFBa0I7QUFDN0IsV0FBSyxnQkFBZ0IsY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxDQUFDO0FBQ25ELFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFTyxrQkFBa0IsS0FBbUI7QUFDMUMsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLFlBQVksT0FBcUI7QUFDdEMsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFlBQWE7QUFDbkQsV0FBSyxNQUFNLGtCQUFrQjtBQUM3QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLE1BQU0sYUFBYTtBQUN4QixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRU8sZUFBZSxNQUF5QjtBQUM3QyxVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssWUFBYTtBQUNuRCxXQUFLLE1BQU0sa0JBQWtCO0FBQzdCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssTUFBTSxhQUFhO0FBQ3hCLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFTyxhQUFtQjtBQUN4QixXQUFLLE1BQU0sa0JBQWtCO0FBQzdCLFdBQUssZUFBZSxDQUFDLEtBQUs7QUFDMUIsV0FBSyxNQUFNLGFBQWE7QUFDeEIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLGdCQUFnQixVQUF3QjtBQUM5QyxXQUFLLGlCQUFpQjtBQUd0QixlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssZ0JBQWdCLFFBQVEsS0FBSztBQUNwRCxhQUFLLGdCQUFnQixDQUFDLElBQUksY0FBQUEsUUFBTyxLQUFLO0FBQUEsVUFDcEMsS0FBSyxnQkFBZ0IsQ0FBQyxJQUFJLFdBQVc7QUFBQSxVQUNyQztBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFlBQU0sVUFBVSxnQkFBZ0IsS0FBSyxhQUFhO0FBQ2xELFVBQUksUUFBUSxVQUFVLEtBQUssZUFBZTtBQUN4QyxhQUFLLGdCQUFnQixRQUFRO0FBQzdCLGFBQUssTUFBTSxjQUFjO0FBQUEsTUFDM0I7QUFDQSxXQUFLLHFCQUFxQjtBQUMxQixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFlBQU0sVUFBVSxnQkFBZ0IsS0FBSyxhQUFhO0FBQ2xELFVBQUksS0FBSyxJQUFJLFFBQVEsSUFBSSxLQUFLLDZCQUE2QjtBQUN6RCxhQUFLLGlCQUFpQixRQUFRO0FBQzlCLGFBQUsscUJBQXFCO0FBQzFCLGFBQUssVUFBVTtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQXlCO0FBQy9CLFlBQU0sUUFBUSxLQUFLLGdCQUFnQjtBQUNuQyxVQUFJLENBQUMsTUFBTyxRQUFPO0FBQ25CLFlBQU0sT0FBTyxLQUFLLElBQUksa0JBQWtCLGtCQUFrQixLQUFLLGFBQWEsR0FBRyxNQUFNLEtBQUssR0FBRyxDQUFDO0FBQzlGLGFBQU8sUUFBUTtBQUFBLElBQ2pCO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxTQUFTLEtBQUssY0FBYztBQUNsQyxVQUFJLFVBQVUsQ0FBQyxLQUFLLGtCQUFrQixLQUFLLFdBQVcsV0FBVztBQUMvRCxhQUFLLE1BQU0sY0FBYztBQUFBLE1BQzNCO0FBQ0EsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRU8sY0FBdUI7QUFDNUIsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFlBQWEsUUFBTztBQUMxRCxZQUFNLFFBQVEsS0FBSyxnQkFBZ0I7QUFDbkMsVUFBSSxDQUFDLE1BQU8sUUFBTztBQUNuQixXQUFLLE1BQU0sa0JBQWtCO0FBRTdCLFdBQUs7QUFFTCxZQUFNLFVBQVUsS0FBSyxjQUFjO0FBQ25DLFlBQU0sVUFBVSxLQUFLLGtCQUFrQixNQUFNLEtBQUs7QUFDbEQsWUFBTSxTQUFTLEtBQUsscUJBQXFCLE1BQU0sS0FBSztBQUVwRCxVQUFJLFdBQVcsV0FBVyxRQUFRO0FBRWhDLGNBQU0sT0FBTyxrQkFBa0IsTUFBTSxLQUFLLEtBQUssa0JBQWtCLEtBQUssYUFBYSxDQUFDO0FBQ3BGLGFBQUssaUJBQWlCO0FBRXRCLGFBQUs7QUFDTCxhQUFLO0FBQ0wsWUFBSSxLQUFLLFNBQVMsS0FBSyxXQUFZLE1BQUssYUFBYSxLQUFLO0FBRTFELGNBQU0sWUFBWSxLQUFLO0FBQ3ZCLGNBQU0sYUFBYTtBQUNuQixjQUFNLGNBQWMsS0FBSyxJQUFJLEtBQUssU0FBUyxJQUFJLEdBQUc7QUFDbEQsY0FBTSxjQUFjLFlBQVk7QUFDaEMsY0FBTSxTQUFTLGFBQWEsY0FBYztBQUUxQyxhQUFLLFNBQVM7QUFDZCxhQUFLLFNBQVM7QUFFZCxhQUFLLE1BQU0sZ0JBQWdCLFNBQVM7QUFDcEMsYUFBSyxpQkFBaUIsV0FBVyxNQUFNO0FBQ3ZDLGFBQUssTUFBTTtBQUFBLFVBQ1QsYUFBYSxNQUFNLFdBQVcsTUFBTSxNQUFNLEtBQUssVUFBVSxNQUFNLE1BQU0sVUFBVSxTQUFJLE9BQU8sU0FBUyxDQUFDLEtBQUssU0FBUyxlQUFlLFlBQVksSUFBSSxNQUFNLEVBQUU7QUFBQSxVQUN6SjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLE1BQU0sZUFBZSxLQUFLLE9BQU8sS0FBSyxZQUFZLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFHN0UsYUFBSztBQUNMLGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssaUJBQWlCO0FBRXRCLFlBQUksS0FBSyxjQUFjLEtBQUssT0FBTyxRQUFRO0FBQ3pDLGVBQUssU0FBUztBQUNkLGdCQUFNLGNBQWMsS0FBSyxNQUFPLEtBQUssaUJBQWlCLEtBQUssSUFBSSxHQUFHLEtBQUssYUFBYSxJQUFLLEdBQUc7QUFDNUYsZUFBSyxNQUFNLGdCQUFnQixLQUFLLE9BQU8sS0FBSyxPQUFPLEtBQUssT0FBTyxXQUFXO0FBQUEsUUFDNUU7QUFDQSxhQUFLLFVBQVU7QUFDZixlQUFPO0FBQUEsTUFDVDtBQUdBLFdBQUssU0FBUztBQUNkLFdBQUssTUFBTSxnQkFBZ0I7QUFFM0IsVUFBSSxVQUFVO0FBQ2QsVUFBSSxDQUFDLFNBQVM7QUFDWixrQkFBVSxxQkFBcUIsTUFBTSxXQUFXO0FBQUEsTUFDbEQsV0FBVyxDQUFDLFFBQVE7QUFDbEIsa0JBQVUseUJBQXlCLE1BQU0sS0FBSyxRQUFRO0FBQUEsTUFDeEQsV0FBVyxDQUFDLFNBQVM7QUFDbkIsa0JBQVUsNERBQWtELE1BQU0sS0FBSyxRQUFRO0FBQUEsTUFDakY7QUFFQSxXQUFLLE1BQU0sV0FBVyxTQUFTLFFBQVE7QUFDdkMsV0FBSyx3QkFBd0I7QUFDN0IsV0FBSyxVQUFVO0FBQ2YsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssa0JBQWtCLEtBQUs7QUFFNUIsV0FBSyxtQkFBbUIsS0FBSyxnQkFBZ0IsS0FBSyxLQUFLO0FBQUEsSUFDekQ7QUFBQSxJQUVRLGlCQUFpQixPQUFrQixjQUE0QjtBQUNyRSxZQUFNLFNBQVMsS0FBSyxVQUFVLEtBQUssSUFBSSxLQUFLLGFBQWEsSUFBSSxLQUFLO0FBQ2xFLFlBQU0sU0FBUyxLQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssYUFBYSxJQUFJLEtBQUs7QUFFbEUsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxTQUFTLEtBQUssSUFDakIsTUFBTSxRQUFRLFFBQVEsY0FBYyxFQUNwQyxTQUFTLElBQUksRUFDYixTQUFTLEVBQUU7QUFFZCxjQUFNLFdBQVcsS0FBSyxRQUFRLEtBQUssS0FBSztBQUN4QyxhQUFLLGNBQWMsS0FBSztBQUFBLFVBQ3RCO0FBQUEsVUFDQSxRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixPQUFPLFNBQVM7QUFBQSxVQUNoQixPQUFPLFNBQVMsTUFBTSxJQUFJO0FBQUEsVUFDMUIsTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLFFBQVEsSUFBSTtBQUFBLFVBQ3JDLE1BQU07QUFBQSxVQUNOLEdBQUcsQ0FBQyxJQUFJO0FBQUEsVUFDUixVQUFVO0FBQUEsUUFDWixDQUFDO0FBQUEsTUFDSDtBQUVBLFlBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxRQUFRLEtBQUssSUFBSSxJQUFJLFNBQVMsRUFBRSxHQUFHLElBQUksWUFBWSxLQUFLLFNBQUksT0FBTyxLQUFLLENBQUMsSUFBSTtBQUFBLFFBQ2pGLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFFZCxXQUFLLGNBQWMsS0FBSztBQUFBLFFBQ3RCLE1BQU07QUFBQSxRQUNOLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFNBQVM7QUFBQSxNQUNYLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxlQUFlLFdBQXlCO0FBQzdDLFlBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLFdBQVcsQ0FBQyxHQUFHLEdBQUc7QUFDL0MsV0FBSyxnQkFBZ0I7QUFFckIsVUFBSSxLQUFLLFdBQVcsV0FBVyxLQUFLLFdBQVcsa0JBQWtCO0FBRS9ELGFBQUssaUJBQWlCLEtBQUs7QUFBQSxNQUM3QixXQUFXLEtBQUssV0FBVyxXQUFXO0FBRXBDLGFBQUssb0JBQW9CO0FBQ3pCLGNBQU0sYUFBYSxLQUFLLE1BQU0sS0FBSyxtQkFBbUIsSUFBSSxJQUFJO0FBQzlELGNBQU0sV0FBWSxhQUFhO0FBQy9CLFlBQUksYUFBYSxLQUFLLFlBQVk7QUFDaEMsZUFBSyxhQUFhO0FBQ2xCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBRUEsWUFBSSxLQUFLLGFBQWE7QUFDcEIsZUFBSyxnQkFBZ0I7QUFDckIsZ0JBQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLGVBQWUsS0FBSyxhQUFhO0FBRTVELGdCQUFNLFFBQVEsSUFBSSxNQUFNLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQ3RFLGVBQUssZ0JBQWdCLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEtBQUssaUJBQWlCLEtBQUssa0JBQWtCLEtBQUs7QUFDMUYsY0FBSSxLQUFLLEdBQUc7QUFDVixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLGdCQUFnQixrQkFBa0IsS0FBSyxhQUFhO0FBQ3pELGlCQUFLLHFCQUFxQjtBQUMxQixpQkFBSyxVQUFVO0FBQUEsVUFDakI7QUFBQSxRQUNGLE9BQU87QUFFTCxjQUFJLFlBQVk7QUFDaEIsY0FBSSxLQUFLLFNBQVMsTUFBTSxVQUFVLEtBQUssTUFBTSxPQUFRLGNBQWE7QUFDbEUsY0FBSSxLQUFLLFNBQVMsT0FBTyxVQUFVLEtBQUssTUFBTSxPQUFRLGNBQWE7QUFHbkUsdUJBQWEsS0FBSyxnQkFBZ0I7QUFFbEMsY0FBSSxjQUFjLEdBQUc7QUFDbkIsaUJBQUssYUFBYSxZQUFZO0FBQzlCLGlCQUFLLGdCQUFnQixLQUFLLGFBQWEsRUFBRTtBQUFBLFVBQzNDLFdBQVcsS0FBSyxJQUFJLEtBQUssVUFBVSxJQUFJLFFBQVEsQ0FBQyxLQUFLLGlCQUFpQjtBQUNwRSxpQkFBSyxjQUFjLEtBQUssSUFBSSxNQUFNLEVBQUU7QUFDcEMsaUJBQUssZ0JBQWdCLEtBQUssYUFBYSxFQUFFO0FBQ3pDLGdCQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsS0FBSyxNQUFNO0FBQ3JDLG1CQUFLLGFBQWE7QUFDbEIsbUJBQUssZUFBZTtBQUFBLFlBQ3RCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLGdCQUFnQixRQUFRLEtBQUs7QUFDcEQsYUFBSyxnQkFBZ0IsQ0FBQyxLQUFLLEtBQUssSUFBSSxNQUFNLEVBQUU7QUFBQSxNQUM5QztBQUdBLGVBQVMsSUFBSSxLQUFLLGNBQWMsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ3ZELGNBQU0sSUFBSSxLQUFLLGNBQWMsQ0FBQztBQUM5QixVQUFFLEtBQUssS0FBSyxFQUFFO0FBQ2QsWUFBSSxFQUFFLElBQUksRUFBRztBQUNiLFlBQUksRUFBRSxLQUFLLEdBQUc7QUFDWixZQUFFLE9BQU8sUUFBUTtBQUNqQixlQUFLLGNBQWMsT0FBTyxHQUFHLENBQUM7QUFDOUI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxJQUFJLElBQUksRUFBRTtBQUNoQixjQUFNLElBQUksSUFBSSxJQUFJLEVBQUUsU0FBUyxJQUFJLElBQUksRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUU7QUFDbkUsY0FBTSxJQUFJLElBQUksSUFBSSxFQUFFLFNBQVMsSUFBSSxJQUFJLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFO0FBQ25FLFVBQUUsT0FBTyxZQUFZLEdBQUcsQ0FBQztBQUN6QixVQUFFLE9BQU8sWUFBWSxFQUFFLElBQUksS0FBSyxLQUFLLENBQUM7QUFDdEMsVUFBRSxPQUFPLFNBQVMsUUFBUSxJQUFJLEVBQUUsSUFBSSxLQUFLO0FBQUEsTUFDM0M7QUFHQSxlQUFTLElBQUksS0FBSyxjQUFjLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUN2RCxjQUFNLEtBQUssS0FBSyxjQUFjLENBQUM7QUFDL0IsV0FBRyxRQUFRO0FBQ1gsV0FBRyxLQUFLLEtBQUssR0FBRyxLQUFLO0FBQ3JCLFdBQUcsS0FBSyxTQUFTLEtBQUssSUFBSSxHQUFHLElBQUksR0FBRyxPQUFPLEdBQUcsT0FBTyxDQUFDO0FBQ3RELFlBQUksR0FBRyxRQUFRLEdBQUcsU0FBUztBQUN6QixhQUFHLEtBQUssUUFBUTtBQUNoQixlQUFLLGNBQWMsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFFQSxXQUFLLFlBQVk7QUFBQSxJQUNuQjtBQUFBLElBRVEsa0JBQTBCO0FBQ2hDLFlBQU0sT0FBTyxVQUFVLGNBQWM7QUFDckMsVUFBSSxDQUFDLEtBQU0sUUFBTztBQUNsQixpQkFBVyxPQUFPLE1BQU07QUFDdEIsWUFBSSxDQUFDLElBQUs7QUFDVixZQUFJLE9BQU87QUFDWCxZQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNO0FBQ3JDLGlCQUFPLEVBQUUsSUFBSSxLQUFLLENBQUMsS0FBSztBQUFBLFFBQzFCO0FBQ0EsWUFBSSxJQUFJLFFBQVEsRUFBRSxHQUFHLFFBQVMsU0FBUTtBQUN0QyxZQUFJLElBQUksUUFBUSxFQUFFLEdBQUcsUUFBUyxTQUFRO0FBRXRDLGNBQU0sV0FBVyxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsT0FBTztBQUNoRCxZQUFJLFlBQVksQ0FBQyxLQUFLLG1CQUFtQixDQUFDLEdBQUc7QUFDM0MsY0FBSSxLQUFLLFdBQVcsUUFBUyxNQUFLLFdBQVcsQ0FBQztBQUFBLG1CQUNyQyxLQUFLLFdBQVcsVUFBVyxNQUFLLFlBQVk7QUFBQSxtQkFDNUMsS0FBSyxXQUFXLGlCQUFrQixNQUFLLFdBQVcsS0FBSyxRQUFRLENBQUM7QUFBQSxRQUMzRTtBQUNBLGFBQUssbUJBQW1CLENBQUMsSUFBSTtBQUM3QixZQUFJLFNBQVMsRUFBRyxRQUFPLGNBQUFBLFFBQU8sS0FBSyxNQUFNLE1BQU0sSUFBSSxDQUFDO0FBQUEsTUFDdEQ7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFVBQUksS0FBSyxZQUFhO0FBQ3RCLFdBQUssZUFBZSxRQUFRLEdBQUk7QUFBQSxJQUNsQztBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxjQUFjO0FBQ25CLFdBQUssWUFBWTtBQUNqQixXQUFLLHNCQUFzQjtBQUFBLElBQzdCO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFHUixpQkFBVyxNQUFNLEtBQUssY0FBYztBQUNsQyxjQUFNLFFBQVEsT0FBTyxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxlQUFlLEdBQUcsUUFBUSxHQUFHLEtBQUs7QUFDekYsVUFBRSxVQUFVLFVBQVUsS0FBSztBQUMzQixVQUFFLFdBQVcsR0FBRyxRQUFRLEtBQUssT0FBTyxHQUFHLFFBQVEsS0FBSyxPQUFPLEdBQUcsTUFBTTtBQUFBLE1BQ3RFO0FBR0EsaUJBQVcsTUFBTSxLQUFLLGVBQWU7QUFDbkMsY0FBTSxPQUFPLEtBQUssSUFBSSxLQUFLLGVBQWUsR0FBRyxRQUFRLEdBQUcsS0FBSztBQUM3RCxjQUFNLFFBQVEsT0FBTyxRQUFRLE1BQU0sTUFBTTtBQUN6QyxjQUFNLElBQUksR0FBRyxRQUFRLEtBQUssUUFBUSxPQUFPO0FBQ3pDLGNBQU0sSUFBSSxHQUFHLFFBQVEsS0FBSztBQUMxQixVQUFFLFVBQVUsR0FBRyxPQUFPLEtBQUs7QUFDM0IsVUFBRSxnQkFBZ0IsSUFBSSxHQUFHLFFBQVEsR0FBRyxHQUFHLEdBQUcsT0FBTyxHQUFHLENBQUM7QUFBQSxNQUN2RDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBRVIsWUFBTSxLQUFLLEtBQUs7QUFDaEIsWUFBTSxLQUFLLEtBQUs7QUFDaEIsWUFBTSxJQUFJLEtBQUs7QUFHZixRQUFFLFVBQVUsUUFBVSxJQUFJO0FBQzFCLFFBQUUsV0FBVyxJQUFJLElBQUksQ0FBQztBQUd0QixRQUFFLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDL0IsUUFBRSxZQUFZLEtBQUssSUFBSSxNQUFNLElBQUksS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUNsRCxRQUFFLFlBQVksSUFBSSxLQUFLLElBQUksTUFBTSxJQUFJLEtBQUssSUFBSSxJQUFJO0FBR2xELFFBQUUsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM3QixRQUFFLGFBQWEsSUFBSSxJQUFJLElBQUksR0FBRztBQUM5QixRQUFFLGFBQWEsSUFBSSxJQUFJLElBQUksS0FBSztBQUdoQyxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLElBQUksS0FBSyxnQkFBaUIsSUFBSSxLQUFLLEtBQUssSUFBSztBQUNuRCxjQUFNLFlBQVksTUFBTTtBQUN4QixVQUFFLFVBQVUsWUFBWSxJQUFJLEtBQUssWUFBWSxXQUFXLFNBQVUsWUFBWSxNQUFNLElBQUk7QUFDeEYsVUFBRSxZQUFZLElBQUksSUFBSSxLQUFLLEtBQUssSUFBSSxDQUFDLElBQUksR0FBRyxLQUFLLEtBQUssSUFBSSxDQUFDLElBQUksQ0FBQztBQUFBLE1BQ2xFO0FBR0EsUUFBRSxVQUFVLElBQUksU0FBVSxJQUFJO0FBQzlCLFFBQUUsYUFBYSxJQUFJLElBQUksQ0FBQztBQUN4QixRQUFFLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDN0IsUUFBRSxhQUFhLElBQUksSUFBSSxDQUFDO0FBQ3hCLFFBQUUsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUMvQixRQUFFLGFBQWEsSUFBSSxJQUFJLElBQUksSUFBSTtBQUcvQixZQUFNLFFBQVEsS0FBSyxnQkFBZ0I7QUFDbkMsWUFBTSxnQkFBZ0IsZ0JBQWdCLEtBQUssYUFBYSxFQUFFO0FBRTFELHdCQUFrQixRQUFRLENBQUMsTUFBTSxRQUFRO0FBQ3ZDLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLEdBQUcsSUFBSTtBQUNyQyxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksS0FBSyxHQUFHLElBQUk7QUFDckMsY0FBTSxXQUFXLEtBQUssV0FBVyxhQUFhLE9BQU8sS0FBSyxPQUFPLEtBQUs7QUFDdEUsY0FBTSxZQUFZLGNBQWMsT0FBTyxLQUFLO0FBRTVDLFlBQUksYUFBYSxLQUFLLGdCQUFnQixLQUFLLGNBQWMsSUFBSTtBQUMzRCxnQkFBTSxRQUFRLElBQUksT0FBTyxLQUFLLElBQUksS0FBSyxlQUFlLENBQUM7QUFDdkQsWUFBRSxVQUFVLEdBQUcsVUFBVSxHQUFHO0FBQzVCLFlBQUUsYUFBYSxJQUFJLElBQUksS0FBSyxLQUFLO0FBQUEsUUFDbkM7QUFFQSxVQUFFLFVBQVUsWUFBWSxXQUFXLFNBQVUsWUFBWSxJQUFJLElBQUk7QUFDakUsVUFBRSxXQUFXLElBQUksSUFBSSxZQUFZLElBQUksR0FBRztBQUV4QyxjQUFNLE1BQU0sS0FBSyxXQUFXLEdBQUc7QUFDL0IsWUFBSSxLQUFLO0FBQ1AsY0FBSSxZQUFZLEtBQUssY0FBYztBQUNqQyxnQkFBSSxTQUFTLFNBQVM7QUFBQSxVQUN4QixXQUFXLFdBQVc7QUFDcEIsZ0JBQUksU0FBUyxTQUFTO0FBQUEsVUFDeEIsT0FBTztBQUNMLGdCQUFJLFNBQVMsU0FBUztBQUFBLFVBQ3hCO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUdELFFBQUUsVUFBVSxTQUFVLENBQUM7QUFDdkIsUUFBRSxXQUFXLElBQUksSUFBSSxFQUFFO0FBQ3ZCLFFBQUUsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUMvQixRQUFFLGFBQWEsSUFBSSxJQUFJLEVBQUU7QUFDekIsUUFBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixRQUFFLFdBQVcsSUFBSSxJQUFJLEdBQUc7QUFHeEIsWUFBTSxPQUFPLGtCQUFrQixLQUFLLGFBQWE7QUFDakQsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLFFBQVEsT0FBTyxLQUFLLEtBQUssSUFBSSxLQUFNLFdBQVU7QUFBQSxlQUMvQyxPQUFPLEtBQUssS0FBSyxJQUFJLFFBQVEsT0FBTyxLQUFLLEtBQUssS0FBTSxXQUFVO0FBQUEsZUFDOUQsT0FBTyxLQUFLLEtBQUssUUFBUSxPQUFRLElBQUksS0FBSyxLQUFNLElBQUksS0FBTSxXQUFVO0FBQUEsZUFDcEUsT0FBUSxJQUFJLEtBQUssS0FBTSxJQUFJLFFBQVEsT0FBTyxLQUFLLEtBQUssSUFBSSxLQUFNLFdBQVU7QUFFakYsV0FBSyxlQUFlLFFBQVEsQ0FBQyxLQUFLLFFBQVE7QUFDeEMsY0FBTSxTQUFTLFFBQVEsV0FBVyxLQUFLO0FBQ3ZDLFlBQUksU0FBUyxTQUFTLE9BQU8sSUFBSTtBQUFBLE1BQ25DLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSx3QkFBOEI7QUFDcEMsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFFUixZQUFNLEtBQUssS0FBSztBQUNoQixZQUFNLEtBQUssS0FBSztBQUNoQixZQUFNLElBQUksS0FBSztBQUVmLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxhQUFhO0FBQ3hDLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxhQUFhO0FBQ3hDLFlBQU0sS0FBSyxLQUFLLE9BQU87QUFDdkIsWUFBTSxLQUFLLEtBQUssT0FBTztBQUd2QixRQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLFFBQUUsYUFBYSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUdyQyxZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJO0FBQ2xDLFlBQU0sVUFBVSxrQkFBa0IsS0FBSyxhQUFhO0FBQ3BELFFBQUUsVUFBVSxHQUFHLFVBQVUsR0FBRztBQUM1QixRQUFFLFVBQVU7QUFDWixRQUFFLElBQUksSUFBSSxJQUFJLE1BQU0sR0FBRyxDQUFDLFNBQVMsSUFBSTtBQUNyQyxRQUFFLFdBQVc7QUFHYixRQUFFLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDL0IsUUFBRSxZQUFZLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDNUIsUUFBRSxVQUFVLFNBQVUsQ0FBQztBQUN2QixRQUFFLFdBQVcsSUFBSSxJQUFJLEdBQUc7QUFHeEIsUUFBRSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQy9CLFFBQUUsWUFBWSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQzVCLFFBQUUsVUFBVSxVQUFVLENBQUM7QUFDdkIsUUFBRSxXQUFXLElBQUksSUFBSSxHQUFHO0FBR3hCLFlBQU0sUUFBUSxLQUFLLGdCQUFnQjtBQUNuQyxVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssZ0JBQWdCLE9BQU87QUFDM0QsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxHQUFHLElBQUk7QUFDM0MsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxHQUFHLElBQUk7QUFDM0MsVUFBRSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQy9CLFVBQUUsWUFBWSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsTUFDOUI7QUFHQSxZQUFNLFFBQVEsS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLO0FBQ3ZDLFlBQU0sV0FBVyxRQUFRLEtBQUssUUFBUTtBQUN0QyxVQUFJLFVBQVU7QUFFWixVQUFFLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDL0IsVUFBRSxZQUFZLElBQUksSUFBSSxPQUFPLEVBQUU7QUFHL0IsY0FBTUMsVUFBUyxLQUFLLGNBQWMsS0FBSyxLQUFLLFdBQVc7QUFDdkQsVUFBRSxVQUFVQSxVQUFTLFVBQVcsVUFBVSxJQUFJO0FBQzlDLFVBQUUsZ0JBQWdCLFFBQVEsSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLENBQUM7QUFFOUMsYUFBSyxjQUFjLFdBQVcsSUFBSTtBQUNsQyxhQUFLLGNBQWMsWUFBWSxPQUFPLEtBQUssRUFBRTtBQUM3QyxhQUFLLGNBQWMsUUFBUSxPQUFPLEtBQUssUUFBUSxDQUFDLENBQUMsRUFBRTtBQUFBLE1BQ3JELE9BQU87QUFDTCxhQUFLLGNBQWMsV0FBVyxLQUFLO0FBQUEsTUFDckM7QUFHQSxZQUFNLFVBQVUsZ0JBQWdCLEtBQUssYUFBYTtBQUNsRCxZQUFNLFlBQVksS0FBSyxJQUFJLFFBQVEsSUFBSSxJQUFJLGNBQUFELFFBQU8sS0FBSyxTQUFTLEdBQUc7QUFDbkUsWUFBTSxTQUFTLFlBQVksUUFBUSxLQUFLLFdBQVcsS0FBSyxRQUFRLENBQUM7QUFDakUsWUFBTSxTQUFTLFlBQVksUUFBUSxLQUFLLFdBQVcsS0FBSyxRQUFRLENBQUM7QUFFakUsV0FBSyxTQUFTLFFBQVEsU0FBUyxNQUFNLEVBQUU7QUFDdkMsV0FBSyxTQUFTO0FBQUEsUUFDWixLQUFNLE9BQU8sSUFBSztBQUFBLFFBQ2xCLE1BQU0sUUFBUSxJQUFJLEtBQUs7QUFBQSxNQUN6QjtBQUVBLFdBQUssU0FBUyxRQUFRLFNBQVMsTUFBTSxFQUFFO0FBQ3ZDLFdBQUssU0FBUztBQUFBLFFBQ1osTUFBTSxRQUFRLElBQUksS0FBSztBQUFBLFFBQ3ZCLEtBQU0sT0FBTyxJQUFLO0FBQUEsTUFDcEI7QUFHQSxlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDM0MsY0FBTSxJQUFJLEtBQUssZ0JBQWlCLElBQUksS0FBSyxLQUFLLElBQUssS0FBSyxPQUFPO0FBQy9ELGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxDQUFDLElBQUk7QUFDOUIsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLENBQUMsSUFBSTtBQUM5QixjQUFNLFFBQVEsS0FBSyxPQUFPLENBQUM7QUFDM0IsY0FBTSxZQUFZLElBQUksRUFBRTtBQUN4QixjQUFNLFlBQVksS0FBSyxnQkFBZ0IsQ0FBQyxDQUFDO0FBQUEsTUFDM0M7QUFHQSxZQUFNLFNBQVMsS0FBSyxjQUFjLEtBQUssS0FBSyxXQUFXO0FBQ3ZELFlBQU0sWUFBWSxTQUFTLFVBQVc7QUFDdEMsWUFBTSxZQUFZLElBQUksT0FBTyxLQUFLLElBQUksS0FBSyxlQUFlLENBQUM7QUFDM0QsUUFBRSxVQUFVLEtBQUssV0FBVyxJQUFJO0FBQ2hDLFFBQUUsYUFBYSxJQUFJLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxNQUFNLFNBQVM7QUFHM0QsV0FBSyxZQUFZLE1BQU07QUFDdkIsVUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixjQUFNLFdBQVcsS0FBSyxnQkFDbEIsS0FBSyxnQkFDTCxTQUNFLHdCQUNBLGlCQUFPLFFBQVEsS0FBSyxRQUFRO0FBRWxDLGNBQU0sT0FBTyxjQUFBQSxRQUFPLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxRQUFRLEdBQUc7QUFDdkQsY0FBTSxPQUFPLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxNQUFNLEtBQUssR0FBRztBQUNsRCxhQUFLLGNBQWMsV0FBVyxJQUFJO0FBQ2xDLGFBQUssY0FBYyxRQUFRLFFBQVE7QUFDbkMsYUFBSyxjQUFjLFlBQVksTUFBTSxJQUFJO0FBQ3pDLGFBQUssY0FBYyxTQUFTLEtBQUssZ0JBQWdCLFlBQVksU0FBUyxZQUFZLFNBQVM7QUFFM0YsY0FBTSxLQUFLLEtBQUssY0FBYyxRQUFRO0FBQ3RDLGNBQU0sS0FBSyxLQUFLLGNBQWMsU0FBUztBQUN2QyxhQUFLLFlBQVksVUFBVSxRQUFVLEdBQUc7QUFDeEMsYUFBSyxZQUFZLGdCQUFnQixPQUFPLEtBQUssR0FBRyxPQUFPLEtBQUssR0FBRyxJQUFJLElBQUksQ0FBQztBQUN4RSxhQUFLLFlBQVksVUFBVSxLQUFLLEtBQUssZ0JBQWdCLFVBQVcsV0FBVyxJQUFJO0FBQy9FLGFBQUssWUFBWSxrQkFBa0IsT0FBTyxLQUFLLEdBQUcsT0FBTyxLQUFLLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFBQSxNQUM1RSxPQUFPO0FBQ0wsYUFBSyxjQUFjLFdBQVcsS0FBSztBQUFBLE1BQ3JDO0FBQUEsSUFDRjtBQUFBLElBRU8sbUJBQXNDO0FBQzNDLFlBQU0sUUFBUSxLQUFLLGdCQUFnQjtBQUNuQyxZQUFNLE9BQU8sa0JBQWtCLEtBQUssYUFBYTtBQUNqRCxhQUFPO0FBQUEsUUFDTCxRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTztBQUFBO0FBQUEsUUFDUCxRQUFRLEtBQUs7QUFBQSxRQUNiLFlBQVksS0FBSztBQUFBLFFBQ2pCLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLO0FBQUEsUUFDWixZQUFZLEtBQUs7QUFBQSxRQUNqQixnQkFBZ0IsS0FBSyxPQUFPLFVBQVU7QUFBQSxRQUN0QyxrQkFBa0IsT0FBTyxlQUFlO0FBQUEsUUFDeEMsYUFBYSxPQUFPLEtBQUssY0FBYztBQUFBLFFBQ3ZDLGdCQUFnQixPQUFPLEtBQUssWUFBWTtBQUFBLFFBQ3hDLGlCQUFpQjtBQUFBLFFBQ2pCLGlCQUFpQixjQUFBQSxRQUFPLEtBQUssU0FBUyxJQUFJO0FBQUEsUUFDMUMsYUFBYSxLQUFLLGNBQWM7QUFBQSxRQUNoQyxlQUFlLEtBQUs7QUFBQSxRQUNwQixrQkFBa0IsS0FBSztBQUFBLFFBQ3ZCLFlBQVksS0FBSztBQUFBLFFBQ2pCLGNBQWMsS0FBSztBQUFBLFFBQ25CLGFBQWEsS0FBSztBQUFBLFFBQ2xCLFFBQVE7QUFBQSxVQUNOLEdBQUcsS0FBSyxJQUFJLEtBQUssYUFBYTtBQUFBLFVBQzlCLEdBQUcsS0FBSyxJQUFJLEtBQUssYUFBYTtBQUFBLFVBQzlCLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFVBQUksQ0FBQyxLQUFLLE1BQU87QUFDakIsWUFBTSxPQUFPLEtBQUssaUJBQWlCO0FBQ25DLFlBQU0sVUFBVSxnQkFBZ0IsS0FBSyxhQUFhLEVBQUU7QUFDcEQsV0FBSyxNQUFNLGNBQWMsTUFBTSxLQUFLLGdCQUFnQixHQUFHLFFBQVEsUUFBUTtBQUFBLElBQ3pFO0FBQUEsSUFFTyxVQUFVLFFBQXVCO0FBQ3RDLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFTyxvQkFBb0IsR0FBd0I7QUFDakQsYUFBTyxnQkFBZ0IsQ0FBQztBQUFBLElBQzFCO0FBQUEsRUFDRjs7O0FFbnJDTyxNQUFNLFlBQU4sTUFBZ0I7QUFBQSxJQUNiO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxrQkFBa0I7QUFBQSxJQUNsQixlQUFvQyxDQUFDO0FBQUEsSUFDckMsY0FBbUMsQ0FBQztBQUFBLElBRTVDLFlBQVksV0FBNkI7QUFDdkMsV0FBSyxZQUFZO0FBRWpCLFdBQUssZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUMzRCxXQUFLLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFDM0QsV0FBSyxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQy9DLFdBQUssa0JBQWtCLFNBQVMsZUFBZSxrQkFBa0I7QUFFakUsV0FBSyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ25ELFdBQUssV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNuRCxXQUFLLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFDckQsV0FBSyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ25ELFdBQUssVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNqRCxXQUFLLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFFakQsV0FBSyxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUNoRSxXQUFLLHFCQUFxQixTQUFTLGVBQWUsc0JBQXNCO0FBQ3hFLFdBQUssc0JBQXNCLFNBQVMsZUFBZSx1QkFBdUI7QUFDMUUsV0FBSyxrQkFBa0IsU0FBUyxlQUFlLG1CQUFtQjtBQUNsRSxXQUFLLG1CQUFtQixTQUFTLGVBQWUsb0JBQW9CO0FBQ3BFLFdBQUssWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUNyRCxXQUFLLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDbkQsV0FBSyxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQ3pELFdBQUssVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNqRCxXQUFLLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFFekQsV0FBSyxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUNoRSxXQUFLLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFDekQsV0FBSyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQ3ZELFdBQUssZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFDN0QsV0FBSyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ25ELFdBQUssV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNuRCxXQUFLLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFFekQsV0FBSyxjQUFjLE1BQU0sS0FBSyxLQUFLLFNBQVMsaUJBQW9DLFdBQVcsQ0FBQztBQUU1RixXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRVEsYUFBbUI7QUFDekIsZUFBUyxlQUFlLGdCQUFnQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsYUFBSyxVQUFVLFlBQVk7QUFBQSxNQUM3QixDQUFDO0FBRUQsV0FBSyxhQUFhLGlCQUFpQixTQUFTLENBQUMsT0FBTztBQUNsRCxZQUFJLEdBQUcsV0FBVyxLQUFLLGNBQWM7QUFDbkMsZUFBSyxVQUFVLFlBQVk7QUFBQSxRQUM3QjtBQUFBLE1BQ0YsQ0FBQztBQUVELGVBQVMsZUFBZSxnQkFBZ0IsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3pFLGFBQUssVUFBVSxZQUFZO0FBQUEsTUFDN0IsQ0FBQztBQUNELGVBQVMsZUFBZSxrQkFBa0IsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzNFLGFBQUssVUFBVSxjQUFjO0FBQUEsTUFDL0IsQ0FBQztBQUVELGVBQVMsZUFBZSxjQUFjLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN2RSxhQUFLLFVBQVUsV0FBVyxDQUFDO0FBQUEsTUFDN0IsQ0FBQztBQUNELGVBQVMsZUFBZSxhQUFhLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN0RSxhQUFLLFVBQVUsV0FBVyxFQUFFO0FBQUEsTUFDOUIsQ0FBQztBQUNELGVBQVMsZUFBZSxlQUFlLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN4RSxhQUFLLFVBQVUsV0FBVyxFQUFFO0FBQUEsTUFDOUIsQ0FBQztBQUNELGVBQVMsZUFBZSxjQUFjLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN2RSxhQUFLLFVBQVUsV0FBVyxHQUFHO0FBQUEsTUFDL0IsQ0FBQztBQUVELFdBQUssWUFBWSxRQUFRLENBQUMsUUFBUTtBQUNoQyxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZ0JBQU0sSUFBSSxJQUFJLFFBQVE7QUFDdEIsY0FBSSxFQUFHLE1BQUssVUFBVSxpQkFBaUIsQ0FBQztBQUFBLFFBQzFDLENBQUM7QUFBQSxNQUNILENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxhQUFLLFVBQVUsY0FBYztBQUFBLE1BQy9CLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxhQUFLLFVBQVUsYUFBYTtBQUFBLE1BQzlCLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxhQUFLLFVBQVUsYUFBYTtBQUFBLE1BQzlCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxtQkFBbUIsV0FBbUIsWUFBMEI7QUFDckUsVUFBSSxZQUFZLEdBQUc7QUFDakIsYUFBSyxlQUFlLGNBQWMsZUFBZSxTQUFTLDBCQUFxQixVQUFVO0FBQUEsTUFDM0YsT0FBTztBQUNMLGFBQUssZUFBZSxjQUFjO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsSUFFTyxjQUFjLE9BQXNCO0FBQ3pDLFdBQUssUUFBUSxjQUFjLFFBQVEsZUFBZTtBQUNsRCxXQUFLLFFBQVEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxLQUFLO0FBQUEsSUFDaEQ7QUFBQSxJQUVPLFlBQVksTUFBYyxPQUF5QyxXQUFpQjtBQUN6RixXQUFLLFlBQVksY0FBYztBQUMvQixXQUFLLFlBQVksVUFBVSxPQUFPLFdBQVcsUUFBUTtBQUNyRCxVQUFJLFNBQVMsVUFBVyxNQUFLLFlBQVksVUFBVSxJQUFJLFNBQVM7QUFDaEUsVUFBSSxTQUFTLFNBQVUsTUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQUEsSUFDaEU7QUFBQSxJQUVPLGlCQUFpQixPQUFlLE9BQWUsT0FBZSxhQUEyQjtBQUM5RixXQUFLLFlBQVksY0FBYyxTQUFTLEtBQUs7QUFDN0MsWUFBTSxTQUFTO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxXQUFXLGNBQWMsT0FBTyxLQUFLLElBQUksUUFBUSxHQUFHLE9BQU8sU0FBUyxDQUFDLENBQUM7QUFDM0UsV0FBSyxjQUFjLGNBQ2pCLFFBQVEsSUFDSixtQkFBbUIsUUFBUSxDQUFDLHFEQUM1QjtBQUNOLFdBQUssU0FBUyxjQUFjLE9BQU8sS0FBSztBQUN4QyxXQUFLLFNBQVMsY0FBYyxVQUFLLEtBQUs7QUFDdEMsV0FBSyxZQUFZLGNBQWMsR0FBRyxXQUFXO0FBQUEsSUFDL0M7QUFBQSxJQUVPLEtBQUssT0FBMEIsT0FBOEIsa0JBQWdDO0FBQ2xHLFlBQU0sWUFBWSxNQUFNLFdBQVc7QUFDbkMsWUFBTSxVQUFVLE1BQU0sV0FBVztBQUNqQyxZQUFNLFlBQVksTUFBTSxXQUFXO0FBRW5DLFdBQUssYUFBYSxVQUFVLE9BQU8sVUFBVSxDQUFDLE9BQU87QUFDckQsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLENBQUMsU0FBUztBQUN2RCxXQUFLLE9BQU8sVUFBVSxPQUFPLFdBQVcsQ0FBQyxPQUFPO0FBQ2hELFdBQUssZ0JBQWdCLFVBQVUsT0FBTyxXQUFXLFNBQVM7QUFFMUQsV0FBSyxTQUFTLGNBQWMsR0FBRyxNQUFNLEtBQUssV0FBTSxLQUFLLElBQUksTUFBTSxhQUFhLEdBQUcsTUFBTSxjQUFjLENBQUMsSUFBSSxNQUFNLGNBQWM7QUFDNUgsV0FBSyxTQUFTLGNBQWMsT0FBTyxNQUFNLEtBQUs7QUFDOUMsV0FBSyxVQUFVLGNBQWMsT0FBTyxNQUFNLE1BQU07QUFDaEQsV0FBSyxTQUFTLGNBQWMsVUFBSyxNQUFNLEtBQUs7QUFFNUMsV0FBSyxRQUFRLGNBQWMsTUFBTSxlQUFlLGFBQWE7QUFDN0QsV0FBSyxRQUFRLFVBQVUsT0FBTyxVQUFVLE1BQU0sWUFBWTtBQUUxRCxVQUFJLENBQUMsTUFBTztBQUVaLFlBQU0sV0FBVyxHQUFHLE1BQU0sS0FBSyxJQUFJLE1BQU0sVUFBVSxJQUFJLE1BQU0sV0FBVztBQUN4RSxVQUFJLGFBQWEsS0FBSyxpQkFBaUI7QUFDckMsYUFBSyxrQkFBa0I7QUFDdkIsYUFBSyxrQkFBa0IsTUFBTSxPQUFPO0FBQUEsTUFDdEM7QUFHQSxXQUFLLG1CQUFtQixjQUFjLFlBQU8sTUFBTSxXQUFXO0FBQzlELFdBQUssZUFBZSxjQUFjLE1BQU07QUFDeEMsV0FBSyxlQUFlLFlBQVk7QUFDaEMsVUFBSSxNQUFNLGFBQWEsYUFBYyxNQUFLLGVBQWUsVUFBVSxJQUFJLFlBQVk7QUFDbkYsVUFBSSxNQUFNLGFBQWEsV0FBWSxNQUFLLGVBQWUsVUFBVSxJQUFJLFVBQVU7QUFHL0UsWUFBTSxhQUFhLEtBQUssTUFBTSxNQUFNLGVBQWU7QUFDbkQsWUFBTSxZQUFZLEtBQUssb0JBQW9CO0FBQzNDLFVBQUksV0FBVztBQUNiLGtCQUFVLGNBQWMsVUFBVSxnQkFBZ0IsS0FBSyxVQUFVO0FBQUEsTUFDbkU7QUFFQSxVQUFJLE1BQU0sYUFBYTtBQUNyQixhQUFLLGdCQUFnQixjQUFjO0FBQ25DLGFBQUssZ0JBQWdCLE1BQU0sUUFBUTtBQUFBLE1BQ3JDLFdBQVcsTUFBTSxhQUFhO0FBQzVCLGFBQUssZ0JBQWdCLGNBQWM7QUFDbkMsYUFBSyxnQkFBZ0IsTUFBTSxRQUFRO0FBQUEsTUFDckMsT0FBTztBQUNMLGNBQU0sU0FBUyxPQUFPLGFBQWEsbUJBQW1CLEVBQUU7QUFDeEQsYUFBSyxnQkFBZ0IsY0FBYyxTQUFTLGdDQUEwQjtBQUN0RSxhQUFLLGdCQUFnQixNQUFNLFFBQVE7QUFBQSxNQUNyQztBQUdBLFdBQUssaUJBQWlCLGNBQWMsTUFBTSxnQkFBZ0Isa0JBQWE7QUFDdkUsV0FBSyxpQkFBaUIsWUFBWSxNQUFNLGdCQUFnQixpQkFBaUI7QUFDekUsV0FBSyxhQUFhLFFBQVEsQ0FBQyxRQUFRO0FBQ2pDLFlBQUksVUFBVSxPQUFPLFlBQVksSUFBSSxRQUFRLFVBQVUsTUFBTSxhQUFhO0FBQUEsTUFDNUUsQ0FBQztBQUdELFdBQUssWUFBWSxRQUFRLENBQUMsUUFBUTtBQUNoQyxZQUFJLFVBQVUsT0FBTyxZQUFZLElBQUksUUFBUSxTQUFTLE1BQU0sZ0JBQWdCO0FBQUEsTUFDOUUsQ0FBQztBQUdELFlBQU0sUUFBUSxLQUFLLFlBQVksaUJBQThCLGNBQWM7QUFDM0UsWUFBTSxRQUFRLENBQUMsT0FBTztBQUNwQixjQUFNLE9BQU8sT0FBTyxHQUFHLFFBQVEsSUFBSTtBQUNuQyxXQUFHLFVBQVUsT0FBTyxVQUFVLFNBQVMsTUFBTSxVQUFVO0FBQUEsTUFDekQsQ0FBQztBQUdELFlBQU0sUUFBUSxNQUFNLGVBQWUsUUFBUSxNQUFNLGFBQWEsS0FBSyxRQUFRLE1BQU0sZ0JBQWdCLEtBQUssQ0FBQyxNQUFNO0FBQzdHLFdBQUssUUFBUSxVQUFVLE9BQU8sU0FBUyxLQUFLO0FBQzVDLFdBQUssUUFBUSxjQUFjLFFBQ3ZCLGVBQWUsU0FBSSxPQUFPLE1BQU0sVUFBVSxDQUFDLE1BQzNDO0FBQUEsSUFDTjtBQUFBLElBRVEsa0JBQWtCLFNBQXlCO0FBQ2pELFdBQUssVUFBVSxZQUFZO0FBQzNCLFdBQUssZUFBZSxDQUFDO0FBQ3JCLGNBQVEsUUFBUSxDQUFDLFVBQVU7QUFDekIsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFFBQVEsUUFBUTtBQUNwQixZQUFJLGNBQWM7QUFDbEIsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGVBQUssVUFBVSxjQUFjLEtBQUs7QUFBQSxRQUNwQyxDQUFDO0FBQ0QsYUFBSyxVQUFVLFlBQVksR0FBRztBQUM5QixhQUFLLGFBQWEsS0FBSyxHQUFHO0FBQUEsTUFDNUIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGOzs7QU45UUEsTUFBTSxlQUErQjtBQUFBLElBQ25DLFdBQVc7QUFBQSxJQUNYLFlBQVk7QUFBQSxJQUNaLFlBQVk7QUFBQSxJQUNaLGNBQWM7QUFBQSxFQUNoQjtBQUVBLGlCQUFlLGVBQThCO0FBQzNDLFFBQUksQ0FBQyxTQUFTLE9BQU8sTUFBTztBQUM1QixVQUFNLFFBQVEsS0FBSztBQUFBLE1BQ2pCLFNBQVMsTUFBTTtBQUFBLE1BQ2YsSUFBSSxRQUFjLENBQUMsWUFBWSxXQUFXLFNBQVMsSUFBSSxDQUFDO0FBQUEsSUFDMUQsQ0FBQztBQUFBLEVBQ0g7QUFFQSxpQkFBZSxZQUEyQjtBQUN4QyxVQUFNLGFBQWE7QUFFbkIsVUFBTSxXQUFXLE1BQU0sVUFBbUMsMkJBQTJCLFlBQVk7QUFDakcsVUFBTSxXQUEyQjtBQUFBLE1BQy9CLFdBQVcsT0FBTyxTQUFTLFVBQVUsU0FBUyxJQUFJLE9BQU8sU0FBUyxTQUFTLElBQUk7QUFBQSxNQUMvRSxZQUFZLE9BQU8sU0FBUyxVQUFVLFVBQVUsSUFBSSxPQUFPLFNBQVMsVUFBVSxJQUFJO0FBQUEsTUFDbEYsWUFBWSxPQUFPLFNBQVMsVUFBVSxVQUFVLElBQUksT0FBTyxTQUFTLFVBQVUsSUFBSTtBQUFBLE1BQ2xGLGNBQWMsT0FBTyxTQUFTLFVBQVUsWUFBWSxJQUFJLE9BQU8sU0FBUyxZQUFZLElBQUk7QUFBQSxJQUMxRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGNBQWM7QUFDaEMsU0FBSyxNQUFNLFlBQVk7QUFFdkIsVUFBTSxRQUFRLElBQUksaUJBQWlCO0FBRW5DLFVBQU0sS0FBSyxJQUFJLFVBQVU7QUFBQSxNQUN2QixhQUFhLE1BQU07QUFDakIsY0FBTSxrQkFBa0I7QUFDeEIsY0FBTSxXQUFXLENBQUM7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsYUFBYSxNQUFNO0FBQ2pCLGNBQU0sT0FBTyxNQUFNLGlCQUFpQixFQUFFLFFBQVE7QUFDOUMsY0FBTSxXQUFXLElBQUk7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsZUFBZSxNQUFNO0FBQ25CLGNBQU0sT0FBTyxNQUFNLGlCQUFpQixFQUFFO0FBQ3RDLGNBQU0sV0FBVyxJQUFJO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFlBQVksQ0FBQyxlQUF1QjtBQUNsQyxjQUFNLFdBQVcsVUFBVTtBQUFBLE1BQzdCO0FBQUEsTUFDQSxZQUFZLENBQUMsYUFBcUI7QUFDaEMsY0FBTSxhQUFhLFFBQVE7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsZUFBZSxDQUFDLFVBQWtCO0FBQ2hDLGNBQU0sWUFBWSxLQUFLO0FBQUEsTUFDekI7QUFBQSxNQUNBLGtCQUFrQixDQUFDLFNBQXNCO0FBQ3ZDLGNBQU0sZUFBZSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGVBQWUsTUFBTTtBQUNuQixjQUFNLFlBQVk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsY0FBYyxNQUFNO0FBQ2xCLGNBQU0sV0FBVztBQUFBLE1BQ25CO0FBQUEsTUFDQSxjQUFjLE1BQU07QUFDbEIsY0FBTSxRQUFRLE1BQU0sV0FBVztBQUMvQixXQUFHLGNBQWMsS0FBSztBQUFBLE1BQ3hCO0FBQUEsSUFDRixDQUFDO0FBRUQsT0FBRyxtQkFBbUIsU0FBUyxXQUFXLFNBQVMsVUFBVTtBQUM3RCxPQUFHLGNBQWMsTUFBTSxRQUFRLENBQUM7QUFFaEMsVUFBTTtBQUFBLE1BQ0o7QUFBQSxNQUNBO0FBQUEsUUFDRSxlQUFlLENBQUMsVUFBVSxPQUFPLHFCQUFxQjtBQUNwRCxhQUFHLEtBQUssVUFBVSxPQUFPLGdCQUFnQjtBQUN6QyxjQUFJLE9BQU8sTUFBTTtBQUNmLG1CQUFPLEtBQUssUUFBUTtBQUFBLFVBQ3RCO0FBQUEsUUFDRjtBQUFBLFFBQ0EsWUFBWSxDQUFDLE1BQU0sU0FBUztBQUMxQixhQUFHLFlBQVksTUFBTSxJQUFJO0FBQUEsUUFDM0I7QUFBQSxRQUNBLGlCQUFpQixDQUFDLE9BQU8sT0FBTyxPQUFPLGdCQUFnQjtBQUNyRCxhQUFHLGlCQUFpQixPQUFPLE9BQU8sT0FBTyxXQUFXO0FBQUEsUUFDdEQ7QUFBQSxRQUNBLGdCQUFnQixDQUFDLE9BQU8sWUFBWSxPQUFPLFVBQVU7QUFDbkQsbUJBQVMsWUFBWSxLQUFLLElBQUksU0FBUyxXQUFXLEtBQUs7QUFDdkQsbUJBQVMsYUFBYSxLQUFLLElBQUksU0FBUyxZQUFZLFVBQVU7QUFDOUQsbUJBQVMsYUFBYSxLQUFLLElBQUksU0FBUyxZQUFZLEtBQUs7QUFDekQsbUJBQVMsZUFBZSxLQUFLLElBQUksU0FBUyxjQUFjLEtBQUs7QUFDN0QsYUFBRyxtQkFBbUIsU0FBUyxXQUFXLFNBQVMsVUFBVTtBQUM3RCxlQUFLLFVBQVUsMkJBQTJCLFFBQVE7QUFBQSxRQUNwRDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFNBQVM7QUFBQSxJQUNYO0FBRUE7QUFBQSxNQUNFLE9BQU8sRUFBRSx5QkFBeUIsU0FBUztBQUFBLE1BQzNDLEVBQUUsWUFBWSxLQUFNO0FBQUEsSUFDdEI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBRSxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLE1BQU07QUFDL0MsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osT0FBTyxNQUFNLGlCQUFpQjtBQUFBLE1BQzlCLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixnQkFBTSxlQUFlLEVBQUU7QUFBQSxRQUN6QjtBQUNBLFlBQUksT0FBTyxNQUFNO0FBQ2YsaUJBQU8sS0FBSyxRQUFRLE1BQU0saUJBQWlCO0FBQUEsUUFDN0M7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPLE1BQU0sTUFBTSxVQUFVLElBQUk7QUFBQSxNQUNqQyxRQUFRLE1BQU0sTUFBTSxVQUFVLEtBQUs7QUFBQSxNQUNuQyxZQUFZLENBQUMsUUFBUSxNQUFNLE1BQU0sV0FBVyxLQUFLO0FBQUEsTUFDakQsYUFBYSxDQUFDLFFBQWdCLE1BQU0sa0JBQWtCLEdBQUc7QUFBQSxNQUN6RCxhQUFhLENBQUMsVUFBa0IsTUFBTSxZQUFZLEtBQUs7QUFBQSxNQUN2RCxnQkFBZ0IsQ0FBQyxTQUFzQixNQUFNLGVBQWUsSUFBSTtBQUFBLE1BQ2hFLGFBQWEsTUFBTSxNQUFNLFlBQVk7QUFBQSxJQUN2QztBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImxvY2tlZCIsICJQaGFzZXIiXQp9Cg==
