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

  // ../tmp/pf-build-phaser-shim-bOrPeF/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bOrPeF/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var GARDEN_LEVELS = [
    {
      id: 1,
      name: "Tri-Petal Atrium",
      subtitle: "Odd Rose: r = a \xB7 cos(3\u03B8)",
      targetEquation: { family: "rose", trig: "cos", a: 3.2, n: 3, b: 1.6 },
      initialEquation: { family: "rose", trig: "cos", a: 2, n: 2, b: 1.6 },
      allowLimacon: false,
      allowTrigSwitch: false,
      parTimeSec: 28,
      wind: {
        baseStrength: 0,
        gustStrength: 0,
        baseAngleDeg: 0,
        angleDriftDegPerSec: 0,
        gustCycleSec: 8,
        gustDuty: 0
      },
      calibration: {
        x: 3.2,
        y: 0,
        targetR: 3.2,
        targetThetaDeg: 0,
        hint: "Point (3.2, 0) lies straight on the +x axis (r = 3.2, \u03B8 = 0\xB0).",
        options: [
          { label: "(3.2, 0\xB0)", r: 3.2, thetaDeg: 0, isCorrect: true },
          { label: "(3.2, 90\xB0)", r: 3.2, thetaDeg: 90, isCorrect: false },
          { label: "(1.6, 180\xB0)", r: 1.6, thetaDeg: 180, isCorrect: false }
        ]
      },
      discoveryNote: "Because n = 3 is odd, r = a\xB7cos(3\u03B8) traces 3 petals over 0\xB0 to 180\xB0 and retraces the exact same 3 petals from 180\xB0 to 360\xB0.",
      flowerSpriteKeys: ["flower_rose", "flower_sun"]
    },
    {
      id: 2,
      name: "Clover Courtyard",
      subtitle: "Even Rose: r = a \xB7 cos(2\u03B8)",
      targetEquation: { family: "rose", trig: "cos", a: 3.4, n: 2, b: 1.6 },
      initialEquation: { family: "rose", trig: "cos", a: 2.2, n: 3, b: 1.6 },
      allowLimacon: false,
      allowTrigSwitch: false,
      parTimeSec: 30,
      wind: {
        baseStrength: 0.08,
        gustStrength: 0.24,
        baseAngleDeg: 35,
        angleDriftDegPerSec: 8,
        gustCycleSec: 6.5,
        gustDuty: 0.35
      },
      discoveryNote: "When n is even, r = a\xB7cos(n\u03B8) produces 2n petals! Here n = 2 creates 4 petals along 0\xB0, 90\xB0, 180\xB0, and 270\xB0.",
      flowerSpriteKeys: ["flower_lotus", "flower_rose"]
    },
    {
      id: 3,
      name: "Diagonal Blossom",
      subtitle: "Sine Rotation: r = a \xB7 sin(2\u03B8)",
      targetEquation: { family: "rose", trig: "sin", a: 3.4, n: 2, b: 1.6 },
      initialEquation: { family: "rose", trig: "cos", a: 3.4, n: 2, b: 1.6 },
      allowLimacon: false,
      allowTrigSwitch: true,
      parTimeSec: 32,
      wind: {
        baseStrength: 0.1,
        gustStrength: 0.28,
        baseAngleDeg: 120,
        angleDriftDegPerSec: 12,
        gustCycleSec: 6,
        gustDuty: 0.38
      },
      calibration: {
        x: 2.4,
        y: 2.4,
        targetR: 3.4,
        targetThetaDeg: 45,
        hint: "Equal x = y = 2.4 gives \u03B8 = 45\xB0 and r = \u221A(2.4\xB2 + 2.4\xB2) \u2248 3.4.",
        options: [
          { label: "(3.4, 0\xB0)", r: 3.4, thetaDeg: 0, isCorrect: false },
          { label: "(3.4, 45\xB0)", r: 3.4, thetaDeg: 45, isCorrect: true },
          { label: "(2.4, 90\xB0)", r: 2.4, thetaDeg: 90, isCorrect: false }
        ]
      },
      discoveryNote: "Switching from cos(2\u03B8) to sin(2\u03B8) rotates the 4-petal rose by 45\xB0 (\u03C0/4), steering water jets cleanly between the cardinal stone paths.",
      flowerSpriteKeys: ["flower_sun", "flower_lotus"]
    },
    {
      id: 4,
      name: "Starlight Five",
      subtitle: "Odd Sine Rose: r = a \xB7 sin(5\u03B8)",
      targetEquation: { family: "rose", trig: "sin", a: 3.6, n: 5, b: 1.6 },
      initialEquation: { family: "rose", trig: "cos", a: 2.6, n: 3, b: 1.6 },
      allowLimacon: false,
      allowTrigSwitch: true,
      parTimeSec: 36,
      wind: {
        baseStrength: 0.12,
        gustStrength: 0.34,
        baseAngleDeg: 210,
        angleDriftDegPerSec: 15,
        gustCycleSec: 5.8,
        gustDuty: 0.4
      },
      discoveryNote: "Odd n = 5 generates 5 crisp petals spaced 72\xB0 apart. Using sin(5\u03B8) aligns the top petal straight toward 90\xB0 (\u03C0/2).",
      flowerSpriteKeys: ["flower_rose", "flower_sun", "flower_lotus"]
    },
    {
      id: 5,
      name: "Octa-Petal Mandala",
      subtitle: "Even Rose: r = a \xB7 cos(4\u03B8)",
      targetEquation: { family: "rose", trig: "cos", a: 3.6, n: 4, b: 1.6 },
      initialEquation: { family: "rose", trig: "sin", a: 2.8, n: 2, b: 1.6 },
      allowLimacon: false,
      allowTrigSwitch: true,
      parTimeSec: 38,
      wind: {
        baseStrength: 0.14,
        gustStrength: 0.38,
        baseAngleDeg: 45,
        angleDriftDegPerSec: 18,
        gustCycleSec: 5.5,
        gustDuty: 0.42
      },
      calibration: {
        x: -3.6,
        y: 0,
        targetR: 3.6,
        targetThetaDeg: 180,
        hint: "Point (-3.6, 0) lies directly left of the origin: r = 3.6, \u03B8 = 180\xB0 (\u03C0).",
        options: [
          { label: "(3.6, 90\xB0)", r: 3.6, thetaDeg: 90, isCorrect: false },
          { label: "(3.6, 180\xB0)", r: 3.6, thetaDeg: 180, isCorrect: true },
          { label: "(3.6, 270\xB0)", r: 3.6, thetaDeg: 270, isCorrect: false }
        ]
      },
      discoveryNote: "With even n = 4, the sprinkler sweeps 2n = 8 slender petals! Timing your spray between wind gusts keeps droplets off the tight stone lanes.",
      flowerSpriteKeys: ["flower_lotus", "flower_rose", "flower_sun"]
    },
    {
      id: 6,
      name: "Heart Conservatory",
      subtitle: "Cardioid: r = 1.8 + 1.8 \xB7 cos(\u03B8)",
      targetEquation: { family: "limacon", trig: "cos", a: 1.8, n: 3, b: 1.8 },
      initialEquation: { family: "limacon", trig: "cos", a: 2.4, n: 3, b: 1 },
      allowLimacon: true,
      allowTrigSwitch: true,
      parTimeSec: 36,
      wind: {
        baseStrength: 0.12,
        gustStrength: 0.34,
        baseAngleDeg: 310,
        angleDriftDegPerSec: 14,
        gustCycleSec: 6,
        gustDuty: 0.38
      },
      calibration: {
        x: 3.6,
        y: 0,
        targetR: 3.6,
        targetThetaDeg: 0,
        hint: "At \u03B8 = 0\xB0, cos(0\xB0) = 1 so the cardioid reaches its max radius r = a + b = 3.6.",
        options: [
          { label: "(3.6, 0\xB0)", r: 3.6, thetaDeg: 0, isCorrect: true },
          { label: "(1.8, 0\xB0)", r: 1.8, thetaDeg: 0, isCorrect: false },
          { label: "(3.6, 180\xB0)", r: 3.6, thetaDeg: 180, isCorrect: false }
        ]
      },
      discoveryNote: "When a = b in r = a + b\xB7cos(\u03B8), the curve forms a Cardioid whose cusp touches the origin at \u03B8 = 180\xB0 \u2014 curving neatly around the left stone plaza.",
      flowerSpriteKeys: ["flower_rose", "flower_lotus"]
    },
    {
      id: 7,
      name: "Sunlit Dimple",
      subtitle: "Dimpled Limacon: r = 2.4 + 1.4 \xB7 sin(\u03B8)",
      targetEquation: { family: "limacon", trig: "sin", a: 2.4, n: 3, b: 1.4 },
      initialEquation: { family: "limacon", trig: "cos", a: 1.8, n: 3, b: 1.8 },
      allowLimacon: true,
      allowTrigSwitch: true,
      parTimeSec: 38,
      wind: {
        baseStrength: 0.15,
        gustStrength: 0.4,
        baseAngleDeg: 165,
        angleDriftDegPerSec: 16,
        gustCycleSec: 5.5,
        gustDuty: 0.42
      },
      discoveryNote: "When b < a < 2b, the limacon forms a smooth dimple instead of a sharp cusp. Using sin(\u03B8) aims the largest arc upward toward \u03B8 = 90\xB0.",
      flowerSpriteKeys: ["flower_sun", "flower_rose"]
    },
    {
      id: 8,
      name: "Inner-Loop Sanctuary",
      subtitle: "Inner-Loop Limacon: r = 1.4 + 2.4 \xB7 cos(\u03B8)",
      targetEquation: { family: "limacon", trig: "cos", a: 1.4, n: 3, b: 2.4 },
      initialEquation: { family: "limacon", trig: "cos", a: 2.2, n: 3, b: 1.4 },
      allowLimacon: true,
      allowTrigSwitch: true,
      parTimeSec: 42,
      wind: {
        baseStrength: 0.16,
        gustStrength: 0.44,
        baseAngleDeg: 75,
        angleDriftDegPerSec: 20,
        gustCycleSec: 5.2,
        gustDuty: 0.44
      },
      calibration: {
        x: 3.8,
        y: 0,
        targetR: 3.8,
        targetThetaDeg: 0,
        hint: "Outer tip lies at (3.8, 0) where r = a + b = 1.4 + 2.4 = 3.8.",
        options: [
          { label: "(3.8, 0\xB0)", r: 3.8, thetaDeg: 0, isCorrect: true },
          { label: "(2.4, 90\xB0)", r: 2.4, thetaDeg: 90, isCorrect: false },
          { label: "(1.4, 180\xB0)", r: 1.4, thetaDeg: 180, isCorrect: false }
        ]
      },
      discoveryNote: "When a < b, r becomes negative around \u03B8 = 180\xB0 \u2014 plotting a hidden inner loop across the origin that waters the secret inner courtyard!",
      flowerSpriteKeys: ["flower_lotus", "flower_sun", "flower_rose"]
    }
  ];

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
  var GardenAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "polar_rose_garden_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_garden.mp3",
        click: "assets/audio/sfx_ui_click.wav",
        bloom: "assets/audio/sfx_bloom.wav",
        spray: "assets/audio/sfx_spray.wav",
        stone: "assets/audio/sfx_stone_splash.wav",
        wind: "assets/audio/sfx_wind.wav",
        calibrate: "assets/audio/sfx_calibrate.wav",
        win: "assets/audio/sfx_win.wav",
        star: "assets/audio/sfx_star.wav"
      });
    }
    unlockAndStartBgm() {
      void this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 700 });
      }
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.45, rate: 1, jitter: 0.04, minGapMs: 40 });
    }
    playBloom(pitchScale = 1) {
      this.audio.playSfx("bloom", {
        volume: 0.55,
        rate: Math.max(0.75, Math.min(1.5, pitchScale)),
        jitter: 0.03,
        minGapMs: 45
      });
    }
    playSpray() {
      this.audio.playSfx("spray", { volume: 0.3, rate: 1, jitter: 0.08, minGapMs: 140 });
    }
    playStoneSplash() {
      this.audio.playSfx("stone", { volume: 0.55, rate: 0.96, jitter: 0.06, minGapMs: 110 });
    }
    playWind() {
      this.audio.playSfx("wind", { volume: 0.38, rate: 1, jitter: 0.05, minGapMs: 900 });
    }
    playCalibrate() {
      this.audio.playSfx("calibrate", { volume: 0.65, rate: 1, minGapMs: 120 });
    }
    playWin() {
      this.audio.playSfx("win", { volume: 0.72, rate: 1, minGapMs: 300 });
    }
    playStar(index) {
      const rates = [0.95, 1.12, 1.32];
      this.audio.playSfx("star", { volume: 0.62, rate: rates[index] ?? 1, minGapMs: 80 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/GardenScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/math/polar.ts
  var MAX_GRID_RADIUS = 4.2;
  function evaluatePolarR(eq, thetaRad) {
    if (eq.family === "rose") {
      const trigVal2 = eq.trig === "cos" ? Math.cos(eq.n * thetaRad) : Math.sin(eq.n * thetaRad);
      return eq.a * trigVal2;
    }
    const trigVal = eq.trig === "cos" ? Math.cos(thetaRad) : Math.sin(thetaRad);
    return eq.a + eq.b * trigVal;
  }
  function polarToCartesian(r, thetaRad) {
    return {
      x: r * Math.cos(thetaRad),
      y: r * Math.sin(thetaRad)
    };
  }
  function cartesianToScreen(x, y, cx, cy, unitPx) {
    return {
      sx: cx + x * unitPx,
      sy: cy - y * unitPx
    };
  }
  function formatEquation(eq) {
    const aStr = eq.a.toFixed(1);
    if (eq.family === "rose") {
      const nPart = eq.n === 1 ? "\u03B8" : `${eq.n}\u03B8`;
      return `r = ${aStr} \xB7 ${eq.trig}(${nPart})`;
    }
    const bStr = eq.b.toFixed(1);
    return `r = ${aStr} + ${bStr} \xB7 ${eq.trig}(\u03B8)`;
  }
  function getPolarInsight(eq) {
    if (eq.family === "rose") {
      if (eq.n === 1) {
        return `n = 1 \u2192 single circle of diameter ${eq.a.toFixed(1)}`;
      }
      if (eq.n % 2 === 1) {
        return `Odd n = ${eq.n} \u2192 ${eq.n} petals (retraces on \u03C0..2\u03C0)`;
      }
      return `Even n = ${eq.n} \u2192 2n = ${eq.n * 2} symmetrical petals`;
    }
    const diff = Math.abs(eq.a - eq.b);
    if (diff < 0.08) {
      return "a = b \u2192 Cardioid (heart-shaped cusp at origin)";
    }
    if (eq.a < eq.b) {
      return "a < b \u2192 Inner-Loop Limacon (negative r traces inner loop)";
    }
    if (eq.a < 2 * eq.b) {
      return "b < a < 2b \u2192 Dimpled Limacon";
    }
    return "a \u2265 2b \u2192 Convex Limacon";
  }
  function sampleFlowerNodes(eq) {
    const nodes = [];
    const maxTheta = eq.family === "rose" && eq.n % 2 === 1 ? Math.PI : Math.PI * 2;
    const rawSteps = eq.family === "rose" ? Math.max(240, eq.n * 90) : 280;
    const minDist = eq.family === "rose" && eq.n >= 4 ? 0.56 : 0.62;
    for (let i = 0; i < rawSteps; i++) {
      const theta = i / rawSteps * maxTheta;
      const r = evaluatePolarR(eq, theta);
      const absR = Math.abs(r);
      if (absR < 0.72) continue;
      const pt = polarToCartesian(r, theta);
      let tooClose = false;
      for (const existing of nodes) {
        const dx = existing.x - pt.x;
        const dy = existing.y - pt.y;
        if (dx * dx + dy * dy < minDist * minDist) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) {
        nodes.push({ x: pt.x, y: pt.y, r, theta });
      }
    }
    return nodes;
  }
  function distanceToCurve(eq, px, py) {
    const samples = 240;
    let bestSq = Infinity;
    for (let i = 0; i < samples; i++) {
      const theta = i / samples * Math.PI * 2;
      const r = evaluatePolarR(eq, theta);
      const pt = polarToCartesian(r, theta);
      const dx = pt.x - px;
      const dy = pt.y - py;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestSq) bestSq = dSq;
    }
    return Math.sqrt(bestSq);
  }
  function generateStoneWalkways(eq) {
    const stones = [];
    const minClearanceFromCurve = eq.family === "rose" && eq.n >= 4 ? 0.64 : 0.78;
    const minStoneSpacing = 0.68;
    const radii = [1.45, 2.2, 2.95, 3.65];
    const spokeCount = eq.family === "rose" ? Math.max(12, eq.n * 4) : 16;
    for (let s = 0; s < spokeCount; s++) {
      const angle = s / spokeCount * Math.PI * 2;
      for (const r of radii) {
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        if (distanceToCurve(eq, x, y) < minClearanceFromCurve) continue;
        let overlaps = false;
        for (const st of stones) {
          const dx = st.x - x;
          const dy = st.y - y;
          if (dx * dx + dy * dy < minStoneSpacing * minStoneSpacing) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          stones.push({ x, y, angleRad: angle });
        }
      }
    }
    return stones;
  }

  // src/scenes/GardenScene.ts
  var GardenScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    screenMode = "title";
    levelIndex = 0;
    level = GARDEN_LEVELS[0];
    equation = structuredClone(GARDEN_LEVELS[0].initialEquation);
    // Layout geometry (updated on create & resize)
    cx = 480;
    cy = 360;
    unitPx = 68;
    arenaRadiusPx = 285;
    // Display objects
    bgTile;
    staticArenaGfx;
    dynamicRadarGfx;
    previewGfx;
    fxGfx;
    radarLabels = [];
    beaconLabel = null;
    sprinklerHub;
    sprinklerArm;
    flowers = [];
    stones = [];
    droplets = [];
    windStreaks = [];
    // Simulation state
    simTime = 0;
    levelElapsedSec = 0;
    spraying = false;
    sprayTheta = 0;
    sprayMaxTheta = Math.PI * 2;
    armDisplayTheta = 0;
    armDisplayRadius = 1.6;
    dropletsEmitted = 0;
    stoneHits = 0;
    calibrated = false;
    completed = false;
    starsEarned = 0;
    lastWindGusting = false;
    previewTracePhase = 0;
    paused = false;
    telemetryTimer = 0;
    onResizeBound = () => this.handleResize();
    constructor() {
      super("GardenScene");
    }
    init(data) {
      if (data?.audio) this.audio = data.audio;
      if (data?.callbacks) this.callbacks = data.callbacks;
      this.flowers = [];
      this.stones = [];
      this.droplets = [];
      this.windStreaks = [];
      this.radarLabels = [];
      this.beaconLabel = null;
      this.spraying = false;
      this.completed = false;
      this.paused = false;
    }
    preload() {
      this.load.image("garden_meadow", "assets/backgrounds/garden_meadow.png");
      this.load.image("sprinkler_hub", "assets/sprites/sprinkler_hub.png");
      this.load.image("sprinkler_arm", "assets/sprites/sprinkler_arm.png");
      this.load.image("flower_rose", "assets/sprites/flower_rose.png");
      this.load.image("flower_sun", "assets/sprites/flower_sun.png");
      this.load.image("flower_lotus", "assets/sprites/flower_lotus.png");
      this.load.image("flower_bud", "assets/sprites/flower_bud.png");
      this.load.image("stone_paver", "assets/sprites/stone_paver.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(w / 2, h / 2, w, h, "garden_meadow").setDepth(0);
      this.bgTile.setTint(13954012);
      this.staticArenaGfx = this.add.graphics().setDepth(2);
      this.dynamicRadarGfx = this.add.graphics().setDepth(4);
      this.previewGfx = this.add.graphics().setDepth(18);
      this.fxGfx = this.add.graphics().setDepth(26);
      this.sprinklerArm = this.add.image(0, 0, "sprinkler_arm").setOrigin(0.094, 0.5).setDepth(22);
      this.sprinklerHub = this.add.image(0, 0, "sprinkler_hub").setOrigin(0.5, 0.5).setDepth(24);
      for (let i = 0; i < 18; i++) {
        this.windStreaks.push({
          x: (Math.random() - 0.5) * 8.4,
          y: (Math.random() - 0.5) * 8.4,
          len: 0.45 + Math.random() * 0.55,
          speed: 0.8 + Math.random() * 0.6,
          alpha: 0.22 + Math.random() * 0.35
        });
      }
      this.computeLayout();
      this.loadLevel(this.levelIndex, false);
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
      });
    }
    setScreenMode(mode) {
      this.screenMode = mode;
      if (mode === "playing") {
        this.levelElapsedSec = 0;
        this.emitTelemetry();
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    getEquation() {
      return { ...this.equation };
    }
    getLevel() {
      return this.level;
    }
    getLevelIndex() {
      return this.levelIndex;
    }
    loadLevel(index, resetEquation = true) {
      this.levelIndex = Math.max(0, Math.min(GARDEN_LEVELS.length - 1, index));
      this.level = GARDEN_LEVELS[this.levelIndex];
      if (resetEquation) {
        this.equation = structuredClone(this.level.initialEquation);
      } else {
        this.equation = structuredClone(this.level.initialEquation);
      }
      this.spraying = false;
      this.sprayTheta = 0;
      this.levelElapsedSec = 0;
      this.droplets = [];
      this.dropletsEmitted = 0;
      this.stoneHits = 0;
      this.calibrated = !this.level.calibration;
      this.completed = false;
      this.starsEarned = 0;
      this.rebuildGardenEntities();
      this.redrawStaticArena();
      this.redrawPreviewCurve();
      this.updateSprinklerTransform();
      this.emitTelemetry();
    }
    resetCurrentGarden() {
      this.spraying = false;
      this.sprayTheta = 0;
      this.droplets = [];
      this.dropletsEmitted = 0;
      this.stoneHits = 0;
      this.completed = false;
      this.starsEarned = 0;
      for (const f of this.flowers) {
        f.bloomed = false;
        f.bloomProgress = 0;
        f.budSprite.setVisible(true).setAlpha(1);
        f.bloomSprite.setVisible(false).setScale(0.01);
        f.glowCircle.setAlpha(0.18);
      }
      for (const st of this.stones) {
        st.warnTimer = 0;
        st.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
      this.emitTelemetry();
    }
    setEquation(partial) {
      this.equation = { ...this.equation, ...partial };
      this.equation.a = Math.round(Math.max(1, Math.min(4, this.equation.a)) * 10) / 10;
      this.equation.b = Math.round(Math.max(0.4, Math.min(3, this.equation.b)) * 10) / 10;
      this.equation.n = Math.round(Math.max(1, Math.min(6, this.equation.n)));
      this.redrawPreviewCurve();
      this.emitTelemetry();
    }
    markCalibrated() {
      if (this.calibrated) return;
      this.calibrated = true;
      this.audio?.playCalibrate();
      this.redrawStaticArena();
      this.emitTelemetry();
    }
    startIrrigation() {
      if (this.completed) {
        this.resetCurrentGarden();
      }
      if (this.spraying) {
        this.spraying = false;
        this.emitTelemetry();
        return;
      }
      this.spraying = true;
      this.sprayTheta = 0;
      this.sprayMaxTheta = Math.PI * 2;
      this.audio?.playSpray();
      this.emitTelemetry();
    }
    isSpraying() {
      return this.spraying;
    }
    getTelemetry() {
      const total = this.flowers.length || 1;
      let bloomedCount = 0;
      for (const f of this.flowers) {
        if (f.bloomed) bloomedCount++;
      }
      const bloomPercent = Math.round(bloomedCount / total * 100);
      const efficiencyPercent = this.computeEfficiency();
      const wind = this.computeCurrentWind();
      return {
        levelIndex: this.levelIndex,
        bloomedCount,
        totalFlowers: total,
        bloomPercent,
        efficiencyPercent,
        elapsedSec: this.levelElapsedSec,
        spraying: this.spraying,
        calibrated: this.calibrated,
        windAngleDeg: wind.angleDeg,
        windStrength: wind.strength,
        windGusting: wind.gusting,
        thetaRad: this.armDisplayTheta,
        armRadius: this.armDisplayRadius,
        starsEarned: this.starsEarned,
        completed: this.completed
      };
    }
    computeEfficiency() {
      const base = 100 - this.stoneHits * 3.5;
      const calBonus = this.level.calibration && this.calibrated ? 6 : 0;
      return Math.round(Math.max(0, Math.min(100, base + calBonus)));
    }
    computeCurrentWind() {
      const w = this.level.wind;
      if (w.baseStrength <= 0 && w.gustStrength <= 0) {
        return { angleDeg: 0, angleRad: 0, strength: 0, gusting: false };
      }
      const angleDeg = (w.baseAngleDeg + this.simTime * w.angleDriftDegPerSec) % 360;
      const angleRad = angleDeg * Math.PI / 180;
      const cyclePos = this.simTime % w.gustCycleSec / w.gustCycleSec;
      const gusting = cyclePos < w.gustDuty;
      let gustFactor = 0;
      if (gusting && w.gustDuty > 0) {
        gustFactor = Math.sin(cyclePos / w.gustDuty * Math.PI);
      }
      const strength = w.baseStrength + (w.gustStrength - w.baseStrength) * gustFactor;
      return { angleDeg, angleRad, strength, gusting: gustFactor > 0.35 };
    }
    computeLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bgTile) {
        this.bgTile.setPosition(w / 2, h / 2).setSize(w, h);
      }
      const isPortraitNarrow = w <= 740 && h > w;
      const isShortLandscape = h <= 460 && w > h;
      if (isPortraitNarrow) {
        const topSafe = 68;
        const bottomConsole = h * 0.44;
        const availH = Math.max(180, h - topSafe - bottomConsole);
        const availW = w - 24;
        this.arenaRadiusPx = Math.min(availW, availH) * 0.45;
        this.cx = w * 0.5;
        this.cy = topSafe + availH * 0.5;
      } else {
        const rightConsole = isShortLandscape ? 408 : 344;
        const topSafe = isShortLandscape ? 46 : 66;
        const availW = Math.max(220, w - rightConsole - 16);
        const availH = Math.max(200, h - topSafe - 14);
        this.arenaRadiusPx = Math.min(availW, availH) * 0.45;
        this.cx = 12 + availW * 0.5;
        this.cy = topSafe + availH * 0.5;
      }
      this.unitPx = this.arenaRadiusPx / MAX_GRID_RADIUS;
    }
    handleResize() {
      this.computeLayout();
      this.repositionEntities();
      this.redrawStaticArena();
      this.redrawPreviewCurve();
      this.updateSprinklerTransform();
    }
    clearGardenEntities() {
      for (const f of this.flowers) {
        f.budSprite.destroy();
        f.bloomSprite.destroy();
        f.glowCircle.destroy();
      }
      this.flowers = [];
      for (const s of this.stones) {
        s.sprite.destroy();
      }
      this.stones = [];
    }
    rebuildGardenEntities() {
      this.clearGardenEntities();
      const stonePts = generateStoneWalkways(this.level.targetEquation);
      const stoneScale = Math.max(0.11, this.unitPx * 0.54 / 256);
      for (const pt of stonePts) {
        const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
        const sprite = this.add.image(sx, sy, "stone_paver").setScale(stoneScale).setRotation(-pt.angleRad + Math.PI / 6).setDepth(8);
        this.stones.push({ x: pt.x, y: pt.y, sprite, warnTimer: 0 });
      }
      const flowerPts = sampleFlowerNodes(this.level.targetEquation);
      const budScale = Math.max(0.11, this.unitPx * 0.52 / 256);
      const bloomScale = Math.max(0.14, this.unitPx * 0.68 / 256);
      const keys = this.level.flowerSpriteKeys;
      flowerPts.forEach((pt, idx) => {
        const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
        const spriteKey = keys[idx % keys.length];
        const glowColor = spriteKey === "flower_rose" ? 16735646 : spriteKey === "flower_sun" ? 16752453 : 10194175;
        const glowCircle = this.add.circle(sx, sy, this.unitPx * 0.34, glowColor, 0.2).setDepth(7);
        const budSprite = this.add.image(sx, sy, "flower_bud").setScale(budScale).setRotation(idx * 0.85 % (Math.PI * 2)).setDepth(12);
        const bloomSprite = this.add.image(sx, sy, spriteKey).setScale(0.01).setRotation(idx * 0.6 % (Math.PI * 2)).setVisible(false).setDepth(15);
        this.flowers.push({
          x: pt.x,
          y: pt.y,
          bloomed: false,
          bloomProgress: 0,
          spriteKey,
          budSprite,
          bloomSprite,
          glowCircle
        });
        bloomSprite.setData("targetScale", bloomScale);
      });
    }
    repositionEntities() {
      const stoneScale = Math.max(0.11, this.unitPx * 0.54 / 256);
      for (const s of this.stones) {
        const { sx, sy } = cartesianToScreen(s.x, s.y, this.cx, this.cy, this.unitPx);
        s.sprite.setPosition(sx, sy).setScale(stoneScale);
      }
      const budScale = Math.max(0.11, this.unitPx * 0.52 / 256);
      const bloomScale = Math.max(0.14, this.unitPx * 0.68 / 256);
      for (const f of this.flowers) {
        const { sx, sy } = cartesianToScreen(f.x, f.y, this.cx, this.cy, this.unitPx);
        f.glowCircle.setPosition(sx, sy).setRadius(this.unitPx * 0.34);
        f.budSprite.setPosition(sx, sy).setScale(budScale);
        f.bloomSprite.setPosition(sx, sy);
        f.bloomSprite.setData("targetScale", bloomScale);
        if (f.bloomed) {
          f.bloomSprite.setScale(bloomScale * Math.max(0.1, f.bloomProgress));
        }
      }
    }
    redrawStaticArena() {
      const g = this.staticArenaGfx;
      g.clear();
      for (const lbl of this.radarLabels) lbl.destroy();
      this.radarLabels = [];
      if (this.beaconLabel) {
        this.beaconLabel.destroy();
        this.beaconLabel = null;
      }
      g.fillStyle(597014, 0.72);
      g.fillCircle(this.cx, this.cy, this.arenaRadiusPx + 14);
      g.fillStyle(1126951, 0.68);
      g.fillCircle(this.cx, this.cy, this.arenaRadiusPx);
      g.lineStyle(4, 13149277, 0.78);
      g.strokeCircle(this.cx, this.cy, this.arenaRadiusPx + 4);
      g.lineStyle(1.5, 5567188, 0.45);
      g.strokeCircle(this.cx, this.cy, this.arenaRadiusPx);
      for (let r = 1; r <= 4; r++) {
        const radPx = r * this.unitPx;
        g.lineStyle(r === 4 ? 1.5 : 1.1, 5567188, r === 4 ? 0.35 : 0.24);
        g.strokeCircle(this.cx, this.cy, radPx);
        const rLbl = this.add.text(this.cx + radPx + 4, this.cy + 4, `r=${r}`, {
          fontFamily: "Space Mono, monospace",
          fontSize: "11px",
          color: "#7decd7"
        }).setAlpha(0.72).setDepth(5);
        this.radarLabels.push(rLbl);
      }
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = deg * Math.PI / 180;
        const isCardinal = deg % 90 === 0;
        g.lineStyle(isCardinal ? 1.4 : 0.9, 5567188, isCardinal ? 0.36 : 0.16);
        const ex = this.cx + Math.cos(rad) * this.arenaRadiusPx;
        const ey = this.cy - Math.sin(rad) * this.arenaRadiusPx;
        g.beginPath();
        g.moveTo(this.cx, this.cy);
        g.lineTo(ex, ey);
        g.strokePath();
      }
      const cardinalSpecs = [
        { deg: 0, text: "0\xB0", ox: 12, oy: -8 },
        { deg: 90, text: "90\xB0 (\u03C0/2)", ox: 0, oy: -16 },
        { deg: 180, text: "180\xB0 (\u03C0)", ox: -12, oy: -8 },
        { deg: 270, text: "270\xB0", ox: 0, oy: 12 }
      ];
      for (const c of cardinalSpecs) {
        const rad = c.deg * Math.PI / 180;
        const lx = this.cx + Math.cos(rad) * (this.arenaRadiusPx + 8) + c.ox;
        const ly = this.cy - Math.sin(rad) * (this.arenaRadiusPx + 8) + c.oy;
        const originX = c.deg === 0 ? 0 : c.deg === 180 ? 1 : 0.5;
        const t = this.add.text(lx, ly, c.text, {
          fontFamily: "Space Mono, monospace",
          fontSize: "11px",
          color: "#b7f7e9",
          stroke: "#071511",
          strokeThickness: 3
        }).setOrigin(originX, 0.5).setDepth(6);
        this.radarLabels.push(t);
      }
      g.lineStyle(Math.max(12, this.unitPx * 0.44), 1723701, 0.55);
      const steps = 220;
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = i / steps * Math.PI * 2;
        const r = evaluatePolarR(this.level.targetEquation, theta);
        const pt = polarToCartesian(r, theta);
        const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
        if (i === 0) g.moveTo(sx, sy);
        else g.lineTo(sx, sy);
      }
      g.strokePath();
      if (this.level.calibration) {
        const cal = this.level.calibration;
        const { sx, sy } = cartesianToScreen(cal.x, cal.y, this.cx, this.cy, this.unitPx);
        const text = this.calibrated ? `\u2713 (${cal.targetR}, ${cal.targetThetaDeg}\xB0)` : `\u25CE (${cal.x}, ${cal.y})`;
        this.beaconLabel = this.add.text(sx, sy - 22, text, {
          fontFamily: "Space Mono, monospace",
          fontSize: "12px",
          color: this.calibrated ? "#54f2d4" : "#f7c96e",
          backgroundColor: "rgba(8, 22, 18, 0.85)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 1).setDepth(28);
      }
    }
    redrawPreviewCurve() {
      const g = this.previewGfx;
      g.clear();
      const steps = 260;
      g.lineStyle(2.5, 5567188, 0.72);
      for (let i = 0; i < steps; i += 2) {
        const t0 = i / steps * Math.PI * 2;
        const t1 = (i + 1) / steps * Math.PI * 2;
        const r0 = evaluatePolarR(this.equation, t0);
        const r1 = evaluatePolarR(this.equation, t1);
        const p0 = polarToCartesian(r0, t0);
        const p1 = polarToCartesian(r1, t1);
        const s0 = cartesianToScreen(p0.x, p0.y, this.cx, this.cy, this.unitPx);
        const s1 = cartesianToScreen(p1.x, p1.y, this.cx, this.cy, this.unitPx);
        g.beginPath();
        g.moveTo(s0.sx, s0.sy);
        g.lineTo(s1.sx, s1.sy);
        g.strokePath();
      }
    }
    updateSprinklerTransform() {
      const hubScale = Math.max(0.18, this.unitPx * 0.92 / 256);
      this.sprinklerHub.setPosition(this.cx, this.cy).setScale(hubScale);
      const armLenPx = Math.max(this.unitPx * 0.65, Math.min(this.arenaRadiusPx, this.armDisplayRadius * this.unitPx));
      const armScaleX = armLenPx / (256 * 0.86);
      const armScaleY = Math.max(0.24, this.unitPx * 0.44 / 64);
      this.sprinklerArm.setPosition(this.cx, this.cy).setScale(armScaleX, armScaleY).setRotation(-this.armDisplayTheta);
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    /**
     * Deterministic simulation step (called by Phaser update and window.game.sim).
     */
    stepSimulation(dt) {
      this.simTime += dt;
      this.previewTracePhase = (this.previewTracePhase + dt * 0.95) % (Math.PI * 2);
      if (this.screenMode === "playing" && !this.completed) {
        this.levelElapsedSec += dt;
      }
      const wind = this.computeCurrentWind();
      if (wind.gusting && !this.lastWindGusting && this.screenMode === "playing") {
        this.audio?.playWind();
      }
      this.lastWindGusting = wind.gusting;
      if (this.screenMode === "title") {
        const demoTheta = this.simTime * 0.85 % (Math.PI * 2);
        const demoEq = this.level.targetEquation;
        const r = evaluatePolarR(demoEq, demoTheta);
        this.armDisplayTheta = r >= 0 ? demoTheta : demoTheta + Math.PI;
        this.armDisplayRadius = Math.max(0.75, Math.abs(r));
        this.updateSprinklerTransform();
      } else if (this.spraying) {
        const sweepSpeed = 1.65;
        const prevTheta = this.sprayTheta;
        this.sprayTheta += sweepSpeed * dt;
        const subSteps = 3;
        for (let s = 1; s <= subSteps; s++) {
          const th = prevTheta + (this.sprayTheta - prevTheta) * s / subSteps;
          const signedR = evaluatePolarR(this.equation, th);
          const absR = Math.abs(signedR);
          const effTheta = signedR >= 0 ? th : th + Math.PI;
          this.armDisplayTheta = effTheta;
          this.armDisplayRadius = Math.max(0.65, absR);
          if (absR >= 0.65) {
            const nozzlePt = polarToCartesian(signedR, th);
            const jitter = 0.06;
            this.droplets.push({
              x: nozzlePt.x + (Math.random() - 0.5) * jitter,
              y: nozzlePt.y + (Math.random() - 0.5) * jitter,
              vx: Math.cos(wind.angleRad) * wind.strength * 1.15 + (Math.random() - 0.5) * 0.12,
              vy: Math.sin(wind.angleRad) * wind.strength * 1.15 + (Math.random() - 0.5) * 0.12,
              life: 0,
              maxLife: 0.42,
              hitStone: false,
              color: Math.random() > 0.35 ? 5567188 : 10217727
            });
            this.dropletsEmitted++;
          }
        }
        if (Math.random() < 0.25) {
          this.audio?.playSpray();
        }
        if (this.sprayTheta >= this.sprayMaxTheta) {
          this.spraying = false;
          this.sprayTheta = 0;
          this.checkCompletion();
          this.emitTelemetry();
        }
        this.updateSprinklerTransform();
      } else {
        const r = evaluatePolarR(this.equation, this.previewTracePhase);
        this.armDisplayTheta = r >= 0 ? this.previewTracePhase : this.previewTracePhase + Math.PI;
        this.armDisplayRadius = Math.max(0.75, Math.abs(r));
        this.updateSprinklerTransform();
      }
      this.updateDroplets(dt, wind);
      for (const f of this.flowers) {
        if (f.bloomed && f.bloomProgress < 1) {
          f.bloomProgress = Math.min(1, f.bloomProgress + dt * 4.2);
          const targetScale = f.bloomSprite.getData("targetScale") || 0.2;
          const overshoot = f.bloomProgress < 0.8 ? f.bloomProgress / 0.8 * 1.12 : 1.12 - (f.bloomProgress - 0.8) / 0.2 * 0.12;
          f.bloomSprite.setScale(targetScale * overshoot);
        }
      }
      for (const st of this.stones) {
        if (st.warnTimer > 0) {
          st.warnTimer = Math.max(0, st.warnTimer - dt);
          if (st.warnTimer === 0) {
            st.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
      }
      this.drawDynamicVisuals(dt, wind);
      this.telemetryTimer += dt;
      if (this.telemetryTimer >= 0.12) {
        this.telemetryTimer = 0;
        this.emitTelemetry();
      }
    }
    updateDroplets(dt, wind) {
      const flowerHitRadiusSq = 0.44 * 0.44;
      const stoneHitRadiusSq = 0.34 * 0.34;
      let newlyBloomed = false;
      for (let i = this.droplets.length - 1; i >= 0; i--) {
        const d = this.droplets[i];
        d.life += dt;
        d.vx += Math.cos(wind.angleRad) * wind.strength * dt * 1.4;
        d.vy += Math.sin(wind.angleRad) * wind.strength * dt * 1.4;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        for (const f of this.flowers) {
          if (f.bloomed) continue;
          const dx = d.x - f.x;
          const dy = d.y - f.y;
          if (dx * dx + dy * dy <= flowerHitRadiusSq) {
            f.bloomed = true;
            f.bloomProgress = 0.05;
            f.budSprite.setVisible(false);
            f.bloomSprite.setVisible(true).setScale(0.02);
            f.glowCircle.setAlpha(0.45);
            newlyBloomed = true;
          }
        }
        if (!d.hitStone) {
          for (const st of this.stones) {
            const dx = d.x - st.x;
            const dy = d.y - st.y;
            if (dx * dx + dy * dy <= stoneHitRadiusSq) {
              d.hitStone = true;
              this.stoneHits++;
              st.warnTimer = 0.45;
              st.sprite.setTint(16742502).setTintMode(import_phaser.default.TintModes.MULTIPLY);
              this.audio?.playStoneSplash();
              break;
            }
          }
        }
        if (d.life >= d.maxLife) {
          this.droplets.splice(i, 1);
        }
      }
      if (newlyBloomed) {
        const t = this.getTelemetry();
        this.audio?.playBloom(0.85 + t.bloomPercent / 100 * 0.55);
        if (t.bloomPercent >= 100 && !this.completed) {
          this.checkCompletion();
        }
      }
    }
    checkCompletion() {
      if (this.completed || this.screenMode !== "playing") return;
      const t = this.getTelemetry();
      if (t.bloomPercent >= 85) {
        this.completed = true;
        this.spraying = false;
        let stars = 1;
        if (t.efficiencyPercent >= 78) stars = 2;
        if (t.efficiencyPercent >= 90 && this.levelElapsedSec <= this.level.parTimeSec) stars = 3;
        this.starsEarned = stars;
        this.audio?.playWin();
        const finalT = this.getTelemetry();
        this.callbacks?.onLevelComplete(finalT);
      }
    }
    drawDynamicVisuals(dt, wind) {
      const rg = this.dynamicRadarGfx;
      rg.clear();
      for (let k = 0; k < 2; k++) {
        const phase = (this.simTime * 0.38 + k * 0.5) % 1;
        const radiusPx = phase * this.arenaRadiusPx;
        const alpha = (1 - phase) * 0.38;
        rg.lineStyle(2.2, 5567188, alpha);
        rg.strokeCircle(this.cx, this.cy, radiusPx);
      }
      const fg = this.fxGfx;
      fg.clear();
      if (this.level.calibration) {
        const cal = this.level.calibration;
        const { sx, sy } = cartesianToScreen(cal.x, cal.y, this.cx, this.cy, this.unitPx);
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 5);
        const col = this.calibrated ? 5567188 : 16238958;
        fg.lineStyle(2, col, 0.35 + pulse * 0.55);
        fg.strokeCircle(sx, sy, 10 + pulse * 8);
        fg.fillStyle(col, 0.9);
        fg.fillCircle(sx, sy, 4.5);
      }
      if (!this.spraying && this.screenMode === "playing") {
        const r = evaluatePolarR(this.equation, this.previewTracePhase);
        const pt = polarToCartesian(r, this.previewTracePhase);
        const { sx, sy } = cartesianToScreen(pt.x, pt.y, this.cx, this.cy, this.unitPx);
        fg.fillStyle(16777215, 0.92);
        fg.fillCircle(sx, sy, 4.5);
        fg.lineStyle(2, 5567188, 0.75);
        fg.strokeCircle(sx, sy, 8.5);
      }
      for (const st of this.stones) {
        if (st.warnTimer > 0) {
          const { sx, sy } = cartesianToScreen(st.x, st.y, this.cx, this.cy, this.unitPx);
          const p = 1 - st.warnTimer / 0.45;
          fg.lineStyle(2.5, 16739179, (1 - p) * 0.85);
          fg.strokeCircle(sx, sy, this.unitPx * (0.24 + p * 0.26));
        }
      }
      for (const d of this.droplets) {
        const { sx, sy } = cartesianToScreen(d.x, d.y, this.cx, this.cy, this.unitPx);
        const alpha = Math.max(0, 1 - d.life / d.maxLife);
        fg.fillStyle(d.hitStone ? 16743291 : d.color, alpha * 0.92);
        fg.fillCircle(sx, sy, d.hitStone ? 4.2 : 3.4);
      }
      if (wind.strength > 0.02) {
        const wx = Math.cos(wind.angleRad);
        const wy = Math.sin(wind.angleRad);
        const streakCol = wind.gusting ? 16238958 : 11466731;
        for (const s of this.windStreaks) {
          const spd = (1.6 + wind.strength * 8.5) * s.speed;
          s.x += wx * spd * dt;
          s.y += wy * spd * dt;
          if (s.x * s.x + s.y * s.y > (MAX_GRID_RADIUS + 0.6) ** 2) {
            const perpX = -wy;
            const perpY = wx;
            const spread = (Math.random() - 0.5) * MAX_GRID_RADIUS * 1.75;
            s.x = -wx * MAX_GRID_RADIUS + perpX * spread;
            s.y = -wy * MAX_GRID_RADIUS + perpY * spread;
          }
          const p0 = cartesianToScreen(s.x, s.y, this.cx, this.cy, this.unitPx);
          const p1 = cartesianToScreen(
            s.x + wx * s.len * (wind.gusting ? 1.5 : 0.9),
            s.y + wy * s.len * (wind.gusting ? 1.5 : 0.9),
            this.cx,
            this.cy,
            this.unitPx
          );
          fg.lineStyle(wind.gusting ? 2 : 1.3, streakCol, s.alpha * (wind.gusting ? 1.15 : 0.65));
          fg.beginPath();
          fg.moveTo(p0.sx, p0.sy);
          fg.lineTo(p1.sx, p1.sy);
          fg.strokePath();
        }
      }
    }
    emitTelemetry() {
      this.callbacks?.onTelemetry(this.getTelemetry());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    actions;
    audio;
    // Overlays
    titleOverlay = document.getElementById("title-overlay");
    completeOverlay = document.getElementById("complete-overlay");
    selectOverlay = document.getElementById("select-overlay");
    topHud = document.getElementById("top-hud");
    playLayout = document.getElementById("play-layout");
    // Top HUD elements
    hudLevelNum = document.getElementById("hud-level-num");
    hudLevelName = document.getElementById("hud-level-name");
    hudBloom = document.getElementById("hud-bloom");
    hudEff = document.getElementById("hud-eff");
    hudTime = document.getElementById("hud-time");
    hudWindCard = document.getElementById("hud-wind-card");
    hudWindArrow = document.getElementById("hud-wind-arrow");
    hudWindLabel = document.getElementById("hud-wind-label");
    btnMute = document.getElementById("btn-mute");
    btnGardens = document.getElementById("btn-gardens");
    // Console controls
    eqDisplay = document.getElementById("eq-display");
    insightPill = document.getElementById("insight-pill");
    calCard = document.getElementById("calibration-card");
    calStatus = document.getElementById("cal-status");
    calPrompt = document.getElementById("cal-prompt");
    calOptions = document.getElementById("cal-options");
    btnTypeRose = document.getElementById("btn-type-rose");
    btnTypeLimacon = document.getElementById("btn-type-limacon");
    curveTypeHint = document.getElementById("curve-type-hint");
    btnTrigCos = document.getElementById("btn-trig-cos");
    btnTrigSin = document.getElementById("btn-trig-sin");
    trigHint = document.getElementById("trig-hint");
    labelA = document.getElementById("label-a");
    valA = document.getElementById("val-a");
    sliderA = document.getElementById("slider-a");
    rowN = document.getElementById("row-n");
    valN = document.getElementById("val-n");
    sliderN = document.getElementById("slider-n");
    rowB = document.getElementById("row-b");
    valB = document.getElementById("val-b");
    sliderB = document.getElementById("slider-b");
    btnIrrigate = document.getElementById("btn-irrigate");
    btnReset = document.getElementById("btn-reset");
    // Complete modal
    completeTitle = document.getElementById("complete-title");
    resBloom = document.getElementById("res-bloom");
    resEff = document.getElementById("res-eff");
    resTime = document.getElementById("res-time");
    resDiscovery = document.getElementById("res-discovery");
    starEls = [
      document.getElementById("star-1"),
      document.getElementById("star-2"),
      document.getElementById("star-3")
    ];
    btnNextLevel = document.getElementById("btn-next-level");
    levelsGrid = document.getElementById("levels-grid");
    currentLevel = GARDEN_LEVELS[0];
    currentEq = structuredClone(GARDEN_LEVELS[0].initialEquation);
    constructor(actions, audio) {
      this.actions = actions;
      this.audio = audio;
      this.bindEvents();
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start-game");
      startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.actions.onStartGame();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.actions.onToggleMute();
        this.updateMuteButton(muted);
      });
      this.btnGardens.addEventListener("click", () => {
        this.audio.playClick();
        this.selectOverlay.classList.remove("hidden");
      });
      document.getElementById("btn-close-select").addEventListener("click", () => {
        this.audio.playClick();
        this.selectOverlay.classList.add("hidden");
      });
      this.btnTypeRose.addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ family: "rose" });
      });
      this.btnTypeLimacon.addEventListener("click", () => {
        if (this.btnTypeLimacon.disabled) return;
        this.audio.playClick();
        this.actions.onEquationChange({ family: "limacon" });
      });
      this.btnTrigCos.addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ trig: "cos" });
      });
      this.btnTrigSin.addEventListener("click", () => {
        if (this.btnTrigSin.disabled) return;
        this.audio.playClick();
        this.actions.onEquationChange({ trig: "sin" });
      });
      this.sliderA.addEventListener("input", () => {
        this.actions.onEquationChange({ a: parseFloat(this.sliderA.value) });
      });
      document.getElementById("dec-a").addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ a: +(this.currentEq.a - 0.2).toFixed(1) });
      });
      document.getElementById("inc-a").addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ a: +(this.currentEq.a + 0.2).toFixed(1) });
      });
      this.sliderN.addEventListener("input", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ n: parseInt(this.sliderN.value, 10) });
      });
      document.getElementById("dec-n").addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ n: this.currentEq.n - 1 });
      });
      document.getElementById("inc-n").addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ n: this.currentEq.n + 1 });
      });
      this.sliderB.addEventListener("input", () => {
        this.actions.onEquationChange({ b: parseFloat(this.sliderB.value) });
      });
      document.getElementById("dec-b").addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ b: +(this.currentEq.b - 0.2).toFixed(1) });
      });
      document.getElementById("inc-b").addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onEquationChange({ b: +(this.currentEq.b + 0.2).toFixed(1) });
      });
      this.btnIrrigate.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.actions.onIrrigate();
      });
      this.btnReset.addEventListener("click", () => {
        this.audio.playClick();
        this.actions.onReset();
      });
      document.getElementById("btn-replay").addEventListener("click", () => {
        this.audio.playClick();
        this.completeOverlay.classList.add("hidden");
        this.actions.onReplayLevel();
      });
      this.btnNextLevel.addEventListener("click", () => {
        this.audio.playClick();
        this.completeOverlay.classList.add("hidden");
        this.actions.onNextLevel();
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.topHud.classList.add("hidden");
      this.playLayout.classList.add("hidden");
      this.completeOverlay.classList.add("hidden");
      this.selectOverlay.classList.add("hidden");
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.completeOverlay.classList.add("hidden");
      this.selectOverlay.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.playLayout.classList.remove("hidden");
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
    }
    syncLevel(level, eq, save) {
      this.currentLevel = level;
      this.hudLevelNum.textContent = `GARDEN ${level.id} / ${GARDEN_LEVELS.length}`;
      this.hudLevelName.textContent = level.name;
      this.btnTypeLimacon.disabled = !level.allowLimacon;
      this.btnTrigSin.disabled = !level.allowTrigSwitch;
      if (level.calibration) {
        const cal = level.calibration;
        this.calCard.classList.remove("hidden", "calibrated");
        this.calStatus.textContent = "+6% EFFICIENCY";
        this.calPrompt.innerHTML = `Convert beacon <code>(${cal.x}, ${cal.y})</code> to Polar <code>(r, \u03B8)</code>:`;
        this.calOptions.innerHTML = "";
        cal.options.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cal-opt-btn";
          btn.textContent = opt.label;
          btn.addEventListener("click", () => {
            if (opt.isCorrect) {
              btn.classList.add("correct");
              this.calCard.classList.add("calibrated");
              this.calStatus.textContent = "\u2713 LOCKED";
              this.calPrompt.textContent = cal.hint;
              this.calOptions.querySelectorAll("button").forEach((b) => {
                b.disabled = true;
              });
              this.actions.onCalibrateCorrect();
            } else {
              this.audio.playStoneSplash();
              btn.classList.add("wrong");
              setTimeout(() => btn.classList.remove("wrong"), 450);
            }
          });
          this.calOptions.appendChild(btn);
        });
      } else {
        this.calCard.classList.add("hidden");
      }
      this.syncEquation(eq);
      this.renderLevelSelect(save, level.id - 1);
    }
    syncEquation(eq) {
      this.currentEq = { ...eq };
      this.eqDisplay.textContent = formatEquation(eq);
      this.insightPill.textContent = getPolarInsight(eq);
      const isRose = eq.family === "rose";
      this.btnTypeRose.classList.toggle("active", isRose);
      this.btnTypeLimacon.classList.toggle("active", !isRose);
      this.curveTypeHint.textContent = isRose ? "Polar Rose" : "Cardioid / Limacon";
      this.btnTrigCos.classList.toggle("active", eq.trig === "cos");
      this.btnTrigSin.classList.toggle("active", eq.trig === "sin");
      this.trigHint.textContent = eq.trig === "cos" ? "Aligned to 0\xB0 (x-axis)" : "Rotated to 90\xB0 (y-axis)";
      this.labelA.textContent = isRose ? "Petal Length (a)" : "Base Radius (a)";
      this.valA.textContent = eq.a.toFixed(1);
      this.sliderA.value = eq.a.toFixed(1);
      this.rowN.classList.toggle("hidden", !isRose);
      this.rowB.classList.toggle("hidden", isRose);
      this.valN.textContent = String(eq.n);
      this.sliderN.value = String(eq.n);
      this.valB.textContent = eq.b.toFixed(1);
      this.sliderB.value = eq.b.toFixed(1);
    }
    syncTelemetry(t) {
      this.hudBloom.textContent = `${t.bloomPercent}%`;
      this.hudBloom.className = `stat-value ${t.bloomPercent >= 85 ? "good" : ""}`;
      this.hudEff.textContent = `${t.efficiencyPercent}%`;
      this.hudEff.className = `stat-value ${t.efficiencyPercent >= 85 ? "good" : t.efficiencyPercent >= 65 ? "warn" : "bad"}`;
      const mins = Math.floor(t.elapsedSec / 60);
      const secs = Math.floor(t.elapsedSec % 60);
      this.hudTime.textContent = `${mins}:${secs.toString().padStart(2, "0")}`;
      if (t.windStrength <= 0.01) {
        this.hudWindLabel.textContent = "CALM";
        this.hudWindCard.classList.remove("gusting");
        this.hudWindArrow.style.transform = "rotate(0deg)";
      } else {
        this.hudWindLabel.textContent = t.windGusting ? "GUSTING!" : "BREEZE";
        this.hudWindCard.classList.toggle("gusting", t.windGusting);
        this.hudWindArrow.style.transform = `rotate(${-Math.round(t.windAngleDeg)}deg)`;
      }
      this.btnIrrigate.textContent = t.spraying ? "\u25A0 Stop Spray" : "\u25B6 Irrigate";
      this.btnIrrigate.classList.toggle("spraying", t.spraying);
    }
    showLevelComplete(t, level, save) {
      this.completeTitle.textContent = level.name;
      this.resBloom.textContent = `${t.bloomPercent}%`;
      this.resEff.textContent = `${t.efficiencyPercent}%`;
      const mins = Math.floor(t.elapsedSec / 60);
      const secs = Math.floor(t.elapsedSec % 60);
      this.resTime.textContent = `${mins}:${secs.toString().padStart(2, "0")}`;
      this.resDiscovery.innerHTML = `<strong>Polar Insight:</strong> ${level.discoveryNote}`;
      const isLast = level.id >= GARDEN_LEVELS.length;
      this.btnNextLevel.textContent = isLast ? "Replay Conservatory \u21BA" : "Next Garden \u2192";
      this.starEls.forEach((el, idx) => {
        el.classList.remove("earned");
        if (idx < t.starsEarned) {
          setTimeout(() => {
            el.classList.add("earned");
            this.audio.playStar(idx);
          }, 180 + idx * 220);
        }
      });
      this.renderLevelSelect(save, level.id - 1);
      this.completeOverlay.classList.remove("hidden");
    }
    renderLevelSelect(save, activeIndex) {
      this.levelsGrid.innerHTML = "";
      GARDEN_LEVELS.forEach((lvl, idx) => {
        const prog = save.levels[lvl.id];
        const stars = prog?.stars ?? 0;
        const starText = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = `level-tile${idx === activeIndex ? " active" : ""}`;
        tile.innerHTML = `
        <div class="level-tile-top">
          <span>GARDEN ${lvl.id}</span>
          <span class="level-tile-stars">${starText}</span>
        </div>
        <div class="level-tile-name">${lvl.name}</div>
        <div class="level-tile-eq">${lvl.subtitle}</div>
      `;
        tile.addEventListener("click", () => {
          this.audio.playClick();
          this.selectOverlay.classList.add("hidden");
          this.actions.onSelectLevel(idx);
        });
        this.levelsGrid.appendChild(tile);
      });
    }
  };

  // src/storage.ts
  var SAVE_KEY = "polar_rose_garden_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevelIndex: 0,
    totalScore: 0,
    levels: {}
  };
  async function loadGardenSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    return {
      schemaVersion: 1,
      currentLevelIndex: Number.isFinite(raw.currentLevelIndex) ? Math.max(0, Math.min(7, Number(raw.currentLevelIndex))) : 0,
      totalScore: Number.isFinite(raw.totalScore) ? Math.max(0, Number(raw.totalScore)) : 0,
      levels: raw.levels && typeof raw.levels === "object" ? { ...raw.levels } : {}
    };
  }
  async function persistGardenSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindGardenAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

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
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const audio = new GardenAudio();
    void audio.preload();
    let saveData = structuredClone(DEFAULT_SAVE);
    try {
      saveData = await loadGardenSave();
    } catch {
      saveData = structuredClone(DEFAULT_SAVE);
    }
    const gardenScene = new GardenScene();
    let screen = "title";
    let hud;
    const updateWindowGameState = (t) => {
      const tel = t ?? gardenScene.getTelemetry();
      const lvl = gardenScene.getLevel();
      handle.state = {
        screen,
        score: saveData.totalScore,
        lives: 3,
        levelIndex: tel.levelIndex,
        levelName: lvl.name,
        bloomPercent: tel.bloomPercent,
        efficiencyPercent: tel.efficiencyPercent,
        spraying: tel.spraying,
        calibrated: tel.calibrated,
        starsEarned: tel.starsEarned,
        equation: gardenScene.getEquation(),
        player: {
          thetaRad: tel.thetaRad,
          armRadius: tel.armRadius
        }
      };
    };
    const startGame = () => {
      screen = "playing";
      gardenScene.setScreenMode("playing");
      hud.showPlaying();
      hud.syncLevel(gardenScene.getLevel(), gardenScene.getEquation(), saveData);
      updateWindowGameState();
    };
    const selectLevel = (index) => {
      const safeIdx = (index % GARDEN_LEVELS.length + GARDEN_LEVELS.length) % GARDEN_LEVELS.length;
      saveData.currentLevelIndex = safeIdx;
      gardenScene.loadLevel(safeIdx, true);
      if (screen !== "playing") {
        screen = "playing";
        gardenScene.setScreenMode("playing");
        hud.showPlaying();
      }
      hud.syncLevel(gardenScene.getLevel(), gardenScene.getEquation(), saveData);
      updateWindowGameState();
      void persistGardenSave(saveData);
    };
    hud = new HudController(
      {
        onStartGame: startGame,
        onEquationChange: (partial) => {
          gardenScene.setEquation(partial);
          hud.syncEquation(gardenScene.getEquation());
          updateWindowGameState();
        },
        onIrrigate: () => {
          gardenScene.startIrrigation();
          updateWindowGameState();
        },
        onReset: () => {
          gardenScene.resetCurrentGarden();
          updateWindowGameState();
        },
        onCalibrateCorrect: () => {
          gardenScene.markCalibrated();
          updateWindowGameState();
        },
        onSelectLevel: selectLevel,
        onNextLevel: () => {
          const nextIdx = (gardenScene.getLevelIndex() + 1) % GARDEN_LEVELS.length;
          selectLevel(nextIdx);
        },
        onReplayLevel: () => {
          gardenScene.resetCurrentGarden();
          updateWindowGameState();
        },
        onToggleMute: () => audio.toggleMute()
      },
      audio
    );
    hud.updateMuteButton(audio.isMuted());
    hud.showTitle();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1c18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (g) => enableTileSpriteHardwareRepeat(g)
      }
    });
    game.scene.add("GardenScene", gardenScene, true, {
      audio,
      callbacks: {
        onTelemetry: (t) => {
          hud.syncTelemetry(t);
          updateWindowGameState(t);
        },
        onLevelComplete: (t) => {
          const lvl = gardenScene.getLevel();
          const prev = saveData.levels[lvl.id];
          const gainedScore = Math.round(t.efficiencyPercent * 10 + t.starsEarned * 250);
          if (!prev || t.starsEarned > prev.stars || t.efficiencyPercent > prev.bestEfficiency) {
            saveData.levels[lvl.id] = {
              stars: Math.max(prev?.stars ?? 0, t.starsEarned),
              bestEfficiency: Math.max(prev?.bestEfficiency ?? 0, t.efficiencyPercent),
              bestTimeSec: prev ? Math.min(prev.bestTimeSec, t.elapsedSec) : t.elapsedSec
            };
          }
          saveData.totalScore += gainedScore;
          void persistGardenSave(saveData);
          hud.showLevelComplete(t, lvl, saveData);
          updateWindowGameState(t);
        }
      }
    });
    window.addEventListener("keydown", (e) => {
      if (screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        audio.unlockAndStartBgm();
        startGame();
        return;
      }
      if (screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        audio.unlockAndStartBgm();
        gardenScene.startIrrigation();
      } else if (e.code === "KeyR") {
        gardenScene.resetCurrentGarden();
      } else if (e.code === "ArrowUp" || e.code === "KeyW") {
        const eq = gardenScene.getEquation();
        gardenScene.setEquation({ a: +(eq.a + 0.2).toFixed(1) });
        hud.syncEquation(gardenScene.getEquation());
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        const eq = gardenScene.getEquation();
        gardenScene.setEquation({ a: +(eq.a - 0.2).toFixed(1) });
        hud.syncEquation(gardenScene.getEquation());
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        const eq = gardenScene.getEquation();
        if (eq.family === "rose") {
          gardenScene.setEquation({ n: eq.n + 1 });
        } else {
          gardenScene.setEquation({ b: +(eq.b + 0.2).toFixed(1) });
        }
        hud.syncEquation(gardenScene.getEquation());
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        const eq = gardenScene.getEquation();
        if (eq.family === "rose") {
          gardenScene.setEquation({ n: eq.n - 1 });
        } else {
          gardenScene.setEquation({ b: +(eq.b - 0.2).toFixed(1) });
        }
        hud.syncEquation(gardenScene.getEquation());
      }
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    bindGardenAutoSave(() => saveData);
    const handle = {
      state: {
        screen: "title",
        score: saveData.totalScore,
        lives: 3,
        levelIndex: 0,
        levelName: GARDEN_LEVELS[0].name,
        bloomPercent: 0,
        efficiencyPercent: 100,
        spraying: false,
        calibrated: false,
        starsEarned: 0,
        equation: structuredClone(GARDEN_LEVELS[0].initialEquation),
        player: { thetaRad: 0, armRadius: 1.6 }
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          gardenScene.stepSimulation(step);
        }
        updateWindowGameState();
      },
      pause() {
        gardenScene.setPaused(true);
      },
      resume() {
        gardenScene.setPaused(false);
      },
      startGame,
      selectLevel,
      setParams(partial) {
        gardenScene.setEquation(partial);
        hud.syncEquation(gardenScene.getEquation());
        updateWindowGameState();
      },
      startIrrigation() {
        gardenScene.startIrrigation();
        updateWindowGameState();
      },
      resetGarden() {
        gardenScene.resetCurrentGarden();
        updateWindowGameState();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJPclBlRi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0dhcmRlblNjZW5lLnRzIiwgIi4uL3NyYy9tYXRoL3BvbGFyLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdBUkRFTl9MRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBHYXJkZW5BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgR2FyZGVuU2NlbmUsIHR5cGUgU2NlbmVUZWxlbWV0cnkgfSBmcm9tICcuL3NjZW5lcy9HYXJkZW5TY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB7IGJpbmRHYXJkZW5BdXRvU2F2ZSwgREVGQVVMVF9TQVZFLCBsb2FkR2FyZGVuU2F2ZSwgcGVyc2lzdEdhcmRlblNhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBQb2xhckVxdWF0aW9uLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhcmRlbkF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGxldCBzYXZlRGF0YTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgdHJ5IHtcbiAgICBzYXZlRGF0YSA9IGF3YWl0IGxvYWRHYXJkZW5TYXZlKCk7XG4gIH0gY2F0Y2gge1xuICAgIHNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cblxuICBjb25zdCBnYXJkZW5TY2VuZSA9IG5ldyBHYXJkZW5TY2VuZSgpO1xuICBsZXQgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIGxldCBodWQhOiBIdWRDb250cm9sbGVyO1xuXG4gIGNvbnN0IHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZSA9ICh0PzogU2NlbmVUZWxlbWV0cnkpOiB2b2lkID0+IHtcbiAgICBjb25zdCB0ZWwgPSB0ID8/IGdhcmRlblNjZW5lLmdldFRlbGVtZXRyeSgpO1xuICAgIGNvbnN0IGx2bCA9IGdhcmRlblNjZW5lLmdldExldmVsKCk7XG4gICAgaGFuZGxlLnN0YXRlID0ge1xuICAgICAgc2NyZWVuLFxuICAgICAgc2NvcmU6IHNhdmVEYXRhLnRvdGFsU2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGxldmVsSW5kZXg6IHRlbC5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxOYW1lOiBsdmwubmFtZSxcbiAgICAgIGJsb29tUGVyY2VudDogdGVsLmJsb29tUGVyY2VudCxcbiAgICAgIGVmZmljaWVuY3lQZXJjZW50OiB0ZWwuZWZmaWNpZW5jeVBlcmNlbnQsXG4gICAgICBzcHJheWluZzogdGVsLnNwcmF5aW5nLFxuICAgICAgY2FsaWJyYXRlZDogdGVsLmNhbGlicmF0ZWQsXG4gICAgICBzdGFyc0Vhcm5lZDogdGVsLnN0YXJzRWFybmVkLFxuICAgICAgZXF1YXRpb246IGdhcmRlblNjZW5lLmdldEVxdWF0aW9uKCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgdGhldGFSYWQ6IHRlbC50aGV0YVJhZCxcbiAgICAgICAgYXJtUmFkaXVzOiB0ZWwuYXJtUmFkaXVzLFxuICAgICAgfSxcbiAgICB9O1xuICB9O1xuXG4gIGNvbnN0IHN0YXJ0R2FtZSA9ICgpOiB2b2lkID0+IHtcbiAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgZ2FyZGVuU2NlbmUuc2V0U2NyZWVuTW9kZSgncGxheWluZycpO1xuICAgIGh1ZC5zaG93UGxheWluZygpO1xuICAgIGh1ZC5zeW5jTGV2ZWwoZ2FyZGVuU2NlbmUuZ2V0TGV2ZWwoKSwgZ2FyZGVuU2NlbmUuZ2V0RXF1YXRpb24oKSwgc2F2ZURhdGEpO1xuICAgIHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZSgpO1xuICB9O1xuXG4gIGNvbnN0IHNlbGVjdExldmVsID0gKGluZGV4OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBzYWZlSWR4ID0gKChpbmRleCAlIEdBUkRFTl9MRVZFTFMubGVuZ3RoKSArIEdBUkRFTl9MRVZFTFMubGVuZ3RoKSAlIEdBUkRFTl9MRVZFTFMubGVuZ3RoO1xuICAgIHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4ID0gc2FmZUlkeDtcbiAgICBnYXJkZW5TY2VuZS5sb2FkTGV2ZWwoc2FmZUlkeCwgdHJ1ZSk7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBnYXJkZW5TY2VuZS5zZXRTY3JlZW5Nb2RlKCdwbGF5aW5nJyk7XG4gICAgICBodWQuc2hvd1BsYXlpbmcoKTtcbiAgICB9XG4gICAgaHVkLnN5bmNMZXZlbChnYXJkZW5TY2VuZS5nZXRMZXZlbCgpLCBnYXJkZW5TY2VuZS5nZXRFcXVhdGlvbigpLCBzYXZlRGF0YSk7XG4gICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKCk7XG4gICAgdm9pZCBwZXJzaXN0R2FyZGVuU2F2ZShzYXZlRGF0YSk7XG4gIH07XG5cbiAgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoXG4gICAge1xuICAgICAgb25TdGFydEdhbWU6IHN0YXJ0R2FtZSxcbiAgICAgIG9uRXF1YXRpb25DaGFuZ2U6IChwYXJ0aWFsOiBQYXJ0aWFsPFBvbGFyRXF1YXRpb24+KSA9PiB7XG4gICAgICAgIGdhcmRlblNjZW5lLnNldEVxdWF0aW9uKHBhcnRpYWwpO1xuICAgICAgICBodWQuc3luY0VxdWF0aW9uKGdhcmRlblNjZW5lLmdldEVxdWF0aW9uKCkpO1xuICAgICAgICB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBvbklycmlnYXRlOiAoKSA9PiB7XG4gICAgICAgIGdhcmRlblNjZW5lLnN0YXJ0SXJyaWdhdGlvbigpO1xuICAgICAgICB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBvblJlc2V0OiAoKSA9PiB7XG4gICAgICAgIGdhcmRlblNjZW5lLnJlc2V0Q3VycmVudEdhcmRlbigpO1xuICAgICAgICB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBvbkNhbGlicmF0ZUNvcnJlY3Q6ICgpID0+IHtcbiAgICAgICAgZ2FyZGVuU2NlbmUubWFya0NhbGlicmF0ZWQoKTtcbiAgICAgICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RMZXZlbDogc2VsZWN0TGV2ZWwsXG4gICAgICBvbk5leHRMZXZlbDogKCkgPT4ge1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gKGdhcmRlblNjZW5lLmdldExldmVsSW5kZXgoKSArIDEpICUgR0FSREVOX0xFVkVMUy5sZW5ndGg7XG4gICAgICAgIHNlbGVjdExldmVsKG5leHRJZHgpO1xuICAgICAgfSxcbiAgICAgIG9uUmVwbGF5TGV2ZWw6ICgpID0+IHtcbiAgICAgICAgZ2FyZGVuU2NlbmUucmVzZXRDdXJyZW50R2FyZGVuKCk7XG4gICAgICAgIHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgIH0sXG4gICAgYXVkaW9cbiAgKTtcblxuICBodWQudXBkYXRlTXV0ZUJ1dHRvbihhdWRpby5pc011dGVkKCkpO1xuICBodWQuc2hvd1RpdGxlKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMWMxOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZykgPT4gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGcpLFxuICAgIH0sXG4gIH0pO1xuXG4gIGdhbWUuc2NlbmUuYWRkKCdHYXJkZW5TY2VuZScsIGdhcmRlblNjZW5lLCB0cnVlLCB7XG4gICAgYXVkaW8sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBvblRlbGVtZXRyeTogKHQ6IFNjZW5lVGVsZW1ldHJ5KSA9PiB7XG4gICAgICAgIGh1ZC5zeW5jVGVsZW1ldHJ5KHQpO1xuICAgICAgICB1cGRhdGVXaW5kb3dHYW1lU3RhdGUodCk7XG4gICAgICB9LFxuICAgICAgb25MZXZlbENvbXBsZXRlOiAodDogU2NlbmVUZWxlbWV0cnkpID0+IHtcbiAgICAgICAgY29uc3QgbHZsID0gZ2FyZGVuU2NlbmUuZ2V0TGV2ZWwoKTtcbiAgICAgICAgY29uc3QgcHJldiA9IHNhdmVEYXRhLmxldmVsc1tsdmwuaWRdO1xuICAgICAgICBjb25zdCBnYWluZWRTY29yZSA9IE1hdGgucm91bmQodC5lZmZpY2llbmN5UGVyY2VudCAqIDEwICsgdC5zdGFyc0Vhcm5lZCAqIDI1MCk7XG4gICAgICAgIGlmICghcHJldiB8fCB0LnN0YXJzRWFybmVkID4gcHJldi5zdGFycyB8fCB0LmVmZmljaWVuY3lQZXJjZW50ID4gcHJldi5iZXN0RWZmaWNpZW5jeSkge1xuICAgICAgICAgIHNhdmVEYXRhLmxldmVsc1tsdmwuaWRdID0ge1xuICAgICAgICAgICAgc3RhcnM6IE1hdGgubWF4KHByZXY/LnN0YXJzID8/IDAsIHQuc3RhcnNFYXJuZWQpLFxuICAgICAgICAgICAgYmVzdEVmZmljaWVuY3k6IE1hdGgubWF4KHByZXY/LmJlc3RFZmZpY2llbmN5ID8/IDAsIHQuZWZmaWNpZW5jeVBlcmNlbnQpLFxuICAgICAgICAgICAgYmVzdFRpbWVTZWM6IHByZXYgPyBNYXRoLm1pbihwcmV2LmJlc3RUaW1lU2VjLCB0LmVsYXBzZWRTZWMpIDogdC5lbGFwc2VkU2VjLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgICAgc2F2ZURhdGEudG90YWxTY29yZSArPSBnYWluZWRTY29yZTtcbiAgICAgICAgdm9pZCBwZXJzaXN0R2FyZGVuU2F2ZShzYXZlRGF0YSk7XG4gICAgICAgIGh1ZC5zaG93TGV2ZWxDb21wbGV0ZSh0LCBsdmwsIHNhdmVEYXRhKTtcbiAgICAgICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKHQpO1xuICAgICAgfSxcbiAgICB9LFxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgcGxheWVyc1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzdGFydEdhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGdhcmRlblNjZW5lLnN0YXJ0SXJyaWdhdGlvbigpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UicpIHtcbiAgICAgIGdhcmRlblNjZW5lLnJlc2V0Q3VycmVudEdhcmRlbigpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dVcCcgfHwgZS5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgIGNvbnN0IGVxID0gZ2FyZGVuU2NlbmUuZ2V0RXF1YXRpb24oKTtcbiAgICAgIGdhcmRlblNjZW5lLnNldEVxdWF0aW9uKHsgYTogKyhlcS5hICsgMC4yKS50b0ZpeGVkKDEpIH0pO1xuICAgICAgaHVkLnN5bmNFcXVhdGlvbihnYXJkZW5TY2VuZS5nZXRFcXVhdGlvbigpKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgIGNvbnN0IGVxID0gZ2FyZGVuU2NlbmUuZ2V0RXF1YXRpb24oKTtcbiAgICAgIGdhcmRlblNjZW5lLnNldEVxdWF0aW9uKHsgYTogKyhlcS5hIC0gMC4yKS50b0ZpeGVkKDEpIH0pO1xuICAgICAgaHVkLnN5bmNFcXVhdGlvbihnYXJkZW5TY2VuZS5nZXRFcXVhdGlvbigpKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICBjb25zdCBlcSA9IGdhcmRlblNjZW5lLmdldEVxdWF0aW9uKCk7XG4gICAgICBpZiAoZXEuZmFtaWx5ID09PSAncm9zZScpIHtcbiAgICAgICAgZ2FyZGVuU2NlbmUuc2V0RXF1YXRpb24oeyBuOiBlcS5uICsgMSB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhcmRlblNjZW5lLnNldEVxdWF0aW9uKHsgYjogKyhlcS5iICsgMC4yKS50b0ZpeGVkKDEpIH0pO1xuICAgICAgfVxuICAgICAgaHVkLnN5bmNFcXVhdGlvbihnYXJkZW5TY2VuZS5nZXRFcXVhdGlvbigpKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgIGNvbnN0IGVxID0gZ2FyZGVuU2NlbmUuZ2V0RXF1YXRpb24oKTtcbiAgICAgIGlmIChlcS5mYW1pbHkgPT09ICdyb3NlJykge1xuICAgICAgICBnYXJkZW5TY2VuZS5zZXRFcXVhdGlvbih7IG46IGVxLm4gLSAxIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2FyZGVuU2NlbmUuc2V0RXF1YXRpb24oeyBiOiArKGVxLmIgLSAwLjIpLnRvRml4ZWQoMSkgfSk7XG4gICAgICB9XG4gICAgICBodWQuc3luY0VxdWF0aW9uKGdhcmRlblNjZW5lLmdldEVxdWF0aW9uKCkpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gV2ViR0wgY29udGV4dCBsb3N0IHNhZmVndWFyZFxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBiaW5kR2FyZGVuQXV0b1NhdmUoKCkgPT4gc2F2ZURhdGEpO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IHNhdmVEYXRhLnRvdGFsU2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGxldmVsSW5kZXg6IDAsXG4gICAgICBsZXZlbE5hbWU6IEdBUkRFTl9MRVZFTFNbMF0ubmFtZSxcbiAgICAgIGJsb29tUGVyY2VudDogMCxcbiAgICAgIGVmZmljaWVuY3lQZXJjZW50OiAxMDAsXG4gICAgICBzcHJheWluZzogZmFsc2UsXG4gICAgICBjYWxpYnJhdGVkOiBmYWxzZSxcbiAgICAgIHN0YXJzRWFybmVkOiAwLFxuICAgICAgZXF1YXRpb246IHN0cnVjdHVyZWRDbG9uZShHQVJERU5fTEVWRUxTWzBdLmluaXRpYWxFcXVhdGlvbiksXG4gICAgICBwbGF5ZXI6IHsgdGhldGFSYWQ6IDAsIGFybVJhZGl1czogMS42IH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZ2FyZGVuU2NlbmUuc3RlcFNpbXVsYXRpb24oc3RlcCk7XG4gICAgICB9XG4gICAgICB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FyZGVuU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FyZGVuU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSxcbiAgICBzZWxlY3RMZXZlbCxcbiAgICBzZXRQYXJhbXMocGFydGlhbDogUGFydGlhbDxQb2xhckVxdWF0aW9uPikge1xuICAgICAgZ2FyZGVuU2NlbmUuc2V0RXF1YXRpb24ocGFydGlhbCk7XG4gICAgICBodWQuc3luY0VxdWF0aW9uKGdhcmRlblNjZW5lLmdldEVxdWF0aW9uKCkpO1xuICAgICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKCk7XG4gICAgfSxcbiAgICBzdGFydElycmlnYXRpb24oKSB7XG4gICAgICBnYXJkZW5TY2VuZS5zdGFydElycmlnYXRpb24oKTtcbiAgICAgIHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZSgpO1xuICAgIH0sXG4gICAgcmVzZXRHYXJkZW4oKSB7XG4gICAgICBnYXJkZW5TY2VuZS5yZXNldEN1cnJlbnRHYXJkZW4oKTtcbiAgICAgIHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBHYXJkZW5MZXZlbCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0FSREVOX0xFVkVMUzogR2FyZGVuTGV2ZWxbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdUcmktUGV0YWwgQXRyaXVtJyxcbiAgICBzdWJ0aXRsZTogJ09kZCBSb3NlOiByID0gYSBcdTAwQjcgY29zKDNcdTAzQjgpJyxcbiAgICB0YXJnZXRFcXVhdGlvbjogeyBmYW1pbHk6ICdyb3NlJywgdHJpZzogJ2NvcycsIGE6IDMuMiwgbjogMywgYjogMS42IH0sXG4gICAgaW5pdGlhbEVxdWF0aW9uOiB7IGZhbWlseTogJ3Jvc2UnLCB0cmlnOiAnY29zJywgYTogMi4wLCBuOiAyLCBiOiAxLjYgfSxcbiAgICBhbGxvd0xpbWFjb246IGZhbHNlLFxuICAgIGFsbG93VHJpZ1N3aXRjaDogZmFsc2UsXG4gICAgcGFyVGltZVNlYzogMjgsXG4gICAgd2luZDoge1xuICAgICAgYmFzZVN0cmVuZ3RoOiAwLFxuICAgICAgZ3VzdFN0cmVuZ3RoOiAwLFxuICAgICAgYmFzZUFuZ2xlRGVnOiAwLFxuICAgICAgYW5nbGVEcmlmdERlZ1BlclNlYzogMCxcbiAgICAgIGd1c3RDeWNsZVNlYzogOCxcbiAgICAgIGd1c3REdXR5OiAwLFxuICAgIH0sXG4gICAgY2FsaWJyYXRpb246IHtcbiAgICAgIHg6IDMuMixcbiAgICAgIHk6IDAsXG4gICAgICB0YXJnZXRSOiAzLjIsXG4gICAgICB0YXJnZXRUaGV0YURlZzogMCxcbiAgICAgIGhpbnQ6ICdQb2ludCAoMy4yLCAwKSBsaWVzIHN0cmFpZ2h0IG9uIHRoZSAreCBheGlzIChyID0gMy4yLCBcdTAzQjggPSAwXHUwMEIwKS4nLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7IGxhYmVsOiAnKDMuMiwgMFx1MDBCMCknLCByOiAzLjIsIHRoZXRhRGVnOiAwLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgICAgeyBsYWJlbDogJygzLjIsIDkwXHUwMEIwKScsIHI6IDMuMiwgdGhldGFEZWc6IDkwLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgIHsgbGFiZWw6ICcoMS42LCAxODBcdTAwQjApJywgcjogMS42LCB0aGV0YURlZzogMTgwLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgZGlzY292ZXJ5Tm90ZTpcbiAgICAgICdCZWNhdXNlIG4gPSAzIGlzIG9kZCwgciA9IGFcdTAwQjdjb3MoM1x1MDNCOCkgdHJhY2VzIDMgcGV0YWxzIG92ZXIgMFx1MDBCMCB0byAxODBcdTAwQjAgYW5kIHJldHJhY2VzIHRoZSBleGFjdCBzYW1lIDMgcGV0YWxzIGZyb20gMTgwXHUwMEIwIHRvIDM2MFx1MDBCMC4nLFxuICAgIGZsb3dlclNwcml0ZUtleXM6IFsnZmxvd2VyX3Jvc2UnLCAnZmxvd2VyX3N1biddLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ0Nsb3ZlciBDb3VydHlhcmQnLFxuICAgIHN1YnRpdGxlOiAnRXZlbiBSb3NlOiByID0gYSBcdTAwQjcgY29zKDJcdTAzQjgpJyxcbiAgICB0YXJnZXRFcXVhdGlvbjogeyBmYW1pbHk6ICdyb3NlJywgdHJpZzogJ2NvcycsIGE6IDMuNCwgbjogMiwgYjogMS42IH0sXG4gICAgaW5pdGlhbEVxdWF0aW9uOiB7IGZhbWlseTogJ3Jvc2UnLCB0cmlnOiAnY29zJywgYTogMi4yLCBuOiAzLCBiOiAxLjYgfSxcbiAgICBhbGxvd0xpbWFjb246IGZhbHNlLFxuICAgIGFsbG93VHJpZ1N3aXRjaDogZmFsc2UsXG4gICAgcGFyVGltZVNlYzogMzAsXG4gICAgd2luZDoge1xuICAgICAgYmFzZVN0cmVuZ3RoOiAwLjA4LFxuICAgICAgZ3VzdFN0cmVuZ3RoOiAwLjI0LFxuICAgICAgYmFzZUFuZ2xlRGVnOiAzNSxcbiAgICAgIGFuZ2xlRHJpZnREZWdQZXJTZWM6IDgsXG4gICAgICBndXN0Q3ljbGVTZWM6IDYuNSxcbiAgICAgIGd1c3REdXR5OiAwLjM1LFxuICAgIH0sXG4gICAgZGlzY292ZXJ5Tm90ZTpcbiAgICAgICdXaGVuIG4gaXMgZXZlbiwgciA9IGFcdTAwQjdjb3Moblx1MDNCOCkgcHJvZHVjZXMgMm4gcGV0YWxzISBIZXJlIG4gPSAyIGNyZWF0ZXMgNCBwZXRhbHMgYWxvbmcgMFx1MDBCMCwgOTBcdTAwQjAsIDE4MFx1MDBCMCwgYW5kIDI3MFx1MDBCMC4nLFxuICAgIGZsb3dlclNwcml0ZUtleXM6IFsnZmxvd2VyX2xvdHVzJywgJ2Zsb3dlcl9yb3NlJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnRGlhZ29uYWwgQmxvc3NvbScsXG4gICAgc3VidGl0bGU6ICdTaW5lIFJvdGF0aW9uOiByID0gYSBcdTAwQjcgc2luKDJcdTAzQjgpJyxcbiAgICB0YXJnZXRFcXVhdGlvbjogeyBmYW1pbHk6ICdyb3NlJywgdHJpZzogJ3NpbicsIGE6IDMuNCwgbjogMiwgYjogMS42IH0sXG4gICAgaW5pdGlhbEVxdWF0aW9uOiB7IGZhbWlseTogJ3Jvc2UnLCB0cmlnOiAnY29zJywgYTogMy40LCBuOiAyLCBiOiAxLjYgfSxcbiAgICBhbGxvd0xpbWFjb246IGZhbHNlLFxuICAgIGFsbG93VHJpZ1N3aXRjaDogdHJ1ZSxcbiAgICBwYXJUaW1lU2VjOiAzMixcbiAgICB3aW5kOiB7XG4gICAgICBiYXNlU3RyZW5ndGg6IDAuMSxcbiAgICAgIGd1c3RTdHJlbmd0aDogMC4yOCxcbiAgICAgIGJhc2VBbmdsZURlZzogMTIwLFxuICAgICAgYW5nbGVEcmlmdERlZ1BlclNlYzogMTIsXG4gICAgICBndXN0Q3ljbGVTZWM6IDYsXG4gICAgICBndXN0RHV0eTogMC4zOCxcbiAgICB9LFxuICAgIGNhbGlicmF0aW9uOiB7XG4gICAgICB4OiAyLjQsXG4gICAgICB5OiAyLjQsXG4gICAgICB0YXJnZXRSOiAzLjQsXG4gICAgICB0YXJnZXRUaGV0YURlZzogNDUsXG4gICAgICBoaW50OiAnRXF1YWwgeCA9IHkgPSAyLjQgZ2l2ZXMgXHUwM0I4ID0gNDVcdTAwQjAgYW5kIHIgPSBcdTIyMUEoMi40XHUwMEIyICsgMi40XHUwMEIyKSBcdTIyNDggMy40LicsXG4gICAgICBvcHRpb25zOiBbXG4gICAgICAgIHsgbGFiZWw6ICcoMy40LCAwXHUwMEIwKScsIHI6IDMuNCwgdGhldGFEZWc6IDAsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgeyBsYWJlbDogJygzLjQsIDQ1XHUwMEIwKScsIHI6IDMuNCwgdGhldGFEZWc6IDQ1LCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgICAgeyBsYWJlbDogJygyLjQsIDkwXHUwMEIwKScsIHI6IDIuNCwgdGhldGFEZWc6IDkwLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgZGlzY292ZXJ5Tm90ZTpcbiAgICAgICdTd2l0Y2hpbmcgZnJvbSBjb3MoMlx1MDNCOCkgdG8gc2luKDJcdTAzQjgpIHJvdGF0ZXMgdGhlIDQtcGV0YWwgcm9zZSBieSA0NVx1MDBCMCAoXHUwM0MwLzQpLCBzdGVlcmluZyB3YXRlciBqZXRzIGNsZWFubHkgYmV0d2VlbiB0aGUgY2FyZGluYWwgc3RvbmUgcGF0aHMuJyxcbiAgICBmbG93ZXJTcHJpdGVLZXlzOiBbJ2Zsb3dlcl9zdW4nLCAnZmxvd2VyX2xvdHVzJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnU3RhcmxpZ2h0IEZpdmUnLFxuICAgIHN1YnRpdGxlOiAnT2RkIFNpbmUgUm9zZTogciA9IGEgXHUwMEI3IHNpbig1XHUwM0I4KScsXG4gICAgdGFyZ2V0RXF1YXRpb246IHsgZmFtaWx5OiAncm9zZScsIHRyaWc6ICdzaW4nLCBhOiAzLjYsIG46IDUsIGI6IDEuNiB9LFxuICAgIGluaXRpYWxFcXVhdGlvbjogeyBmYW1pbHk6ICdyb3NlJywgdHJpZzogJ2NvcycsIGE6IDIuNiwgbjogMywgYjogMS42IH0sXG4gICAgYWxsb3dMaW1hY29uOiBmYWxzZSxcbiAgICBhbGxvd1RyaWdTd2l0Y2g6IHRydWUsXG4gICAgcGFyVGltZVNlYzogMzYsXG4gICAgd2luZDoge1xuICAgICAgYmFzZVN0cmVuZ3RoOiAwLjEyLFxuICAgICAgZ3VzdFN0cmVuZ3RoOiAwLjM0LFxuICAgICAgYmFzZUFuZ2xlRGVnOiAyMTAsXG4gICAgICBhbmdsZURyaWZ0RGVnUGVyU2VjOiAxNSxcbiAgICAgIGd1c3RDeWNsZVNlYzogNS44LFxuICAgICAgZ3VzdER1dHk6IDAuNCxcbiAgICB9LFxuICAgIGRpc2NvdmVyeU5vdGU6XG4gICAgICAnT2RkIG4gPSA1IGdlbmVyYXRlcyA1IGNyaXNwIHBldGFscyBzcGFjZWQgNzJcdTAwQjAgYXBhcnQuIFVzaW5nIHNpbig1XHUwM0I4KSBhbGlnbnMgdGhlIHRvcCBwZXRhbCBzdHJhaWdodCB0b3dhcmQgOTBcdTAwQjAgKFx1MDNDMC8yKS4nLFxuICAgIGZsb3dlclNwcml0ZUtleXM6IFsnZmxvd2VyX3Jvc2UnLCAnZmxvd2VyX3N1bicsICdmbG93ZXJfbG90dXMnXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdPY3RhLVBldGFsIE1hbmRhbGEnLFxuICAgIHN1YnRpdGxlOiAnRXZlbiBSb3NlOiByID0gYSBcdTAwQjcgY29zKDRcdTAzQjgpJyxcbiAgICB0YXJnZXRFcXVhdGlvbjogeyBmYW1pbHk6ICdyb3NlJywgdHJpZzogJ2NvcycsIGE6IDMuNiwgbjogNCwgYjogMS42IH0sXG4gICAgaW5pdGlhbEVxdWF0aW9uOiB7IGZhbWlseTogJ3Jvc2UnLCB0cmlnOiAnc2luJywgYTogMi44LCBuOiAyLCBiOiAxLjYgfSxcbiAgICBhbGxvd0xpbWFjb246IGZhbHNlLFxuICAgIGFsbG93VHJpZ1N3aXRjaDogdHJ1ZSxcbiAgICBwYXJUaW1lU2VjOiAzOCxcbiAgICB3aW5kOiB7XG4gICAgICBiYXNlU3RyZW5ndGg6IDAuMTQsXG4gICAgICBndXN0U3RyZW5ndGg6IDAuMzgsXG4gICAgICBiYXNlQW5nbGVEZWc6IDQ1LFxuICAgICAgYW5nbGVEcmlmdERlZ1BlclNlYzogMTgsXG4gICAgICBndXN0Q3ljbGVTZWM6IDUuNSxcbiAgICAgIGd1c3REdXR5OiAwLjQyLFxuICAgIH0sXG4gICAgY2FsaWJyYXRpb246IHtcbiAgICAgIHg6IC0zLjYsXG4gICAgICB5OiAwLFxuICAgICAgdGFyZ2V0UjogMy42LFxuICAgICAgdGFyZ2V0VGhldGFEZWc6IDE4MCxcbiAgICAgIGhpbnQ6ICdQb2ludCAoLTMuNiwgMCkgbGllcyBkaXJlY3RseSBsZWZ0IG9mIHRoZSBvcmlnaW46IHIgPSAzLjYsIFx1MDNCOCA9IDE4MFx1MDBCMCAoXHUwM0MwKS4nLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7IGxhYmVsOiAnKDMuNiwgOTBcdTAwQjApJywgcjogMy42LCB0aGV0YURlZzogOTAsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgeyBsYWJlbDogJygzLjYsIDE4MFx1MDBCMCknLCByOiAzLjYsIHRoZXRhRGVnOiAxODAsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgICB7IGxhYmVsOiAnKDMuNiwgMjcwXHUwMEIwKScsIHI6IDMuNiwgdGhldGFEZWc6IDI3MCwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGRpc2NvdmVyeU5vdGU6XG4gICAgICAnV2l0aCBldmVuIG4gPSA0LCB0aGUgc3ByaW5rbGVyIHN3ZWVwcyAybiA9IDggc2xlbmRlciBwZXRhbHMhIFRpbWluZyB5b3VyIHNwcmF5IGJldHdlZW4gd2luZCBndXN0cyBrZWVwcyBkcm9wbGV0cyBvZmYgdGhlIHRpZ2h0IHN0b25lIGxhbmVzLicsXG4gICAgZmxvd2VyU3ByaXRlS2V5czogWydmbG93ZXJfbG90dXMnLCAnZmxvd2VyX3Jvc2UnLCAnZmxvd2VyX3N1biddLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgbmFtZTogJ0hlYXJ0IENvbnNlcnZhdG9yeScsXG4gICAgc3VidGl0bGU6ICdDYXJkaW9pZDogciA9IDEuOCArIDEuOCBcdTAwQjcgY29zKFx1MDNCOCknLFxuICAgIHRhcmdldEVxdWF0aW9uOiB7IGZhbWlseTogJ2xpbWFjb24nLCB0cmlnOiAnY29zJywgYTogMS44LCBuOiAzLCBiOiAxLjggfSxcbiAgICBpbml0aWFsRXF1YXRpb246IHsgZmFtaWx5OiAnbGltYWNvbicsIHRyaWc6ICdjb3MnLCBhOiAyLjQsIG46IDMsIGI6IDEuMCB9LFxuICAgIGFsbG93TGltYWNvbjogdHJ1ZSxcbiAgICBhbGxvd1RyaWdTd2l0Y2g6IHRydWUsXG4gICAgcGFyVGltZVNlYzogMzYsXG4gICAgd2luZDoge1xuICAgICAgYmFzZVN0cmVuZ3RoOiAwLjEyLFxuICAgICAgZ3VzdFN0cmVuZ3RoOiAwLjM0LFxuICAgICAgYmFzZUFuZ2xlRGVnOiAzMTAsXG4gICAgICBhbmdsZURyaWZ0RGVnUGVyU2VjOiAxNCxcbiAgICAgIGd1c3RDeWNsZVNlYzogNixcbiAgICAgIGd1c3REdXR5OiAwLjM4LFxuICAgIH0sXG4gICAgY2FsaWJyYXRpb246IHtcbiAgICAgIHg6IDMuNixcbiAgICAgIHk6IDAsXG4gICAgICB0YXJnZXRSOiAzLjYsXG4gICAgICB0YXJnZXRUaGV0YURlZzogMCxcbiAgICAgIGhpbnQ6ICdBdCBcdTAzQjggPSAwXHUwMEIwLCBjb3MoMFx1MDBCMCkgPSAxIHNvIHRoZSBjYXJkaW9pZCByZWFjaGVzIGl0cyBtYXggcmFkaXVzIHIgPSBhICsgYiA9IDMuNi4nLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7IGxhYmVsOiAnKDMuNiwgMFx1MDBCMCknLCByOiAzLjYsIHRoZXRhRGVnOiAwLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgICAgeyBsYWJlbDogJygxLjgsIDBcdTAwQjApJywgcjogMS44LCB0aGV0YURlZzogMCwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICB7IGxhYmVsOiAnKDMuNiwgMTgwXHUwMEIwKScsIHI6IDMuNiwgdGhldGFEZWc6IDE4MCwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGRpc2NvdmVyeU5vdGU6XG4gICAgICAnV2hlbiBhID0gYiBpbiByID0gYSArIGJcdTAwQjdjb3MoXHUwM0I4KSwgdGhlIGN1cnZlIGZvcm1zIGEgQ2FyZGlvaWQgd2hvc2UgY3VzcCB0b3VjaGVzIHRoZSBvcmlnaW4gYXQgXHUwM0I4ID0gMTgwXHUwMEIwIFx1MjAxNCBjdXJ2aW5nIG5lYXRseSBhcm91bmQgdGhlIGxlZnQgc3RvbmUgcGxhemEuJyxcbiAgICBmbG93ZXJTcHJpdGVLZXlzOiBbJ2Zsb3dlcl9yb3NlJywgJ2Zsb3dlcl9sb3R1cyddLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgbmFtZTogJ1N1bmxpdCBEaW1wbGUnLFxuICAgIHN1YnRpdGxlOiAnRGltcGxlZCBMaW1hY29uOiByID0gMi40ICsgMS40IFx1MDBCNyBzaW4oXHUwM0I4KScsXG4gICAgdGFyZ2V0RXF1YXRpb246IHsgZmFtaWx5OiAnbGltYWNvbicsIHRyaWc6ICdzaW4nLCBhOiAyLjQsIG46IDMsIGI6IDEuNCB9LFxuICAgIGluaXRpYWxFcXVhdGlvbjogeyBmYW1pbHk6ICdsaW1hY29uJywgdHJpZzogJ2NvcycsIGE6IDEuOCwgbjogMywgYjogMS44IH0sXG4gICAgYWxsb3dMaW1hY29uOiB0cnVlLFxuICAgIGFsbG93VHJpZ1N3aXRjaDogdHJ1ZSxcbiAgICBwYXJUaW1lU2VjOiAzOCxcbiAgICB3aW5kOiB7XG4gICAgICBiYXNlU3RyZW5ndGg6IDAuMTUsXG4gICAgICBndXN0U3RyZW5ndGg6IDAuNCxcbiAgICAgIGJhc2VBbmdsZURlZzogMTY1LFxuICAgICAgYW5nbGVEcmlmdERlZ1BlclNlYzogMTYsXG4gICAgICBndXN0Q3ljbGVTZWM6IDUuNSxcbiAgICAgIGd1c3REdXR5OiAwLjQyLFxuICAgIH0sXG4gICAgZGlzY292ZXJ5Tm90ZTpcbiAgICAgICdXaGVuIGIgPCBhIDwgMmIsIHRoZSBsaW1hY29uIGZvcm1zIGEgc21vb3RoIGRpbXBsZSBpbnN0ZWFkIG9mIGEgc2hhcnAgY3VzcC4gVXNpbmcgc2luKFx1MDNCOCkgYWltcyB0aGUgbGFyZ2VzdCBhcmMgdXB3YXJkIHRvd2FyZCBcdTAzQjggPSA5MFx1MDBCMC4nLFxuICAgIGZsb3dlclNwcml0ZUtleXM6IFsnZmxvd2VyX3N1bicsICdmbG93ZXJfcm9zZSddLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgbmFtZTogJ0lubmVyLUxvb3AgU2FuY3R1YXJ5JyxcbiAgICBzdWJ0aXRsZTogJ0lubmVyLUxvb3AgTGltYWNvbjogciA9IDEuNCArIDIuNCBcdTAwQjcgY29zKFx1MDNCOCknLFxuICAgIHRhcmdldEVxdWF0aW9uOiB7IGZhbWlseTogJ2xpbWFjb24nLCB0cmlnOiAnY29zJywgYTogMS40LCBuOiAzLCBiOiAyLjQgfSxcbiAgICBpbml0aWFsRXF1YXRpb246IHsgZmFtaWx5OiAnbGltYWNvbicsIHRyaWc6ICdjb3MnLCBhOiAyLjIsIG46IDMsIGI6IDEuNCB9LFxuICAgIGFsbG93TGltYWNvbjogdHJ1ZSxcbiAgICBhbGxvd1RyaWdTd2l0Y2g6IHRydWUsXG4gICAgcGFyVGltZVNlYzogNDIsXG4gICAgd2luZDoge1xuICAgICAgYmFzZVN0cmVuZ3RoOiAwLjE2LFxuICAgICAgZ3VzdFN0cmVuZ3RoOiAwLjQ0LFxuICAgICAgYmFzZUFuZ2xlRGVnOiA3NSxcbiAgICAgIGFuZ2xlRHJpZnREZWdQZXJTZWM6IDIwLFxuICAgICAgZ3VzdEN5Y2xlU2VjOiA1LjIsXG4gICAgICBndXN0RHV0eTogMC40NCxcbiAgICB9LFxuICAgIGNhbGlicmF0aW9uOiB7XG4gICAgICB4OiAzLjgsXG4gICAgICB5OiAwLFxuICAgICAgdGFyZ2V0UjogMy44LFxuICAgICAgdGFyZ2V0VGhldGFEZWc6IDAsXG4gICAgICBoaW50OiAnT3V0ZXIgdGlwIGxpZXMgYXQgKDMuOCwgMCkgd2hlcmUgciA9IGEgKyBiID0gMS40ICsgMi40ID0gMy44LicsXG4gICAgICBvcHRpb25zOiBbXG4gICAgICAgIHsgbGFiZWw6ICcoMy44LCAwXHUwMEIwKScsIHI6IDMuOCwgdGhldGFEZWc6IDAsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgICB7IGxhYmVsOiAnKDIuNCwgOTBcdTAwQjApJywgcjogMi40LCB0aGV0YURlZzogOTAsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgeyBsYWJlbDogJygxLjQsIDE4MFx1MDBCMCknLCByOiAxLjQsIHRoZXRhRGVnOiAxODAsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBkaXNjb3ZlcnlOb3RlOlxuICAgICAgJ1doZW4gYSA8IGIsIHIgYmVjb21lcyBuZWdhdGl2ZSBhcm91bmQgXHUwM0I4ID0gMTgwXHUwMEIwIFx1MjAxNCBwbG90dGluZyBhIGhpZGRlbiBpbm5lciBsb29wIGFjcm9zcyB0aGUgb3JpZ2luIHRoYXQgd2F0ZXJzIHRoZSBzZWNyZXQgaW5uZXIgY291cnR5YXJkIScsXG4gICAgZmxvd2VyU3ByaXRlS2V5czogWydmbG93ZXJfbG90dXMnLCAnZmxvd2VyX3N1bicsICdmbG93ZXJfcm9zZSddLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBHYXJkZW5BdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncG9sYXJfcm9zZV9nYXJkZW5fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2dhcmRlbi5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG4gICAgICBibG9vbTogJ2Fzc2V0cy9hdWRpby9zZnhfYmxvb20ud2F2JyxcbiAgICAgIHNwcmF5OiAnYXNzZXRzL2F1ZGlvL3NmeF9zcHJheS53YXYnLFxuICAgICAgc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X3N0b25lX3NwbGFzaC53YXYnLFxuICAgICAgd2luZDogJ2Fzc2V0cy9hdWRpby9zZnhfd2luZC53YXYnLFxuICAgICAgY2FsaWJyYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYWxpYnJhdGUud2F2JyxcbiAgICAgIHdpbjogJ2Fzc2V0cy9hdWRpby9zZnhfd2luLndhdicsXG4gICAgICBzdGFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFyLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDcwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1LCByYXRlOiAxLjAsIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDQwIH0pO1xuICB9XG5cbiAgcGxheUJsb29tKHBpdGNoU2NhbGUgPSAxLjApOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Jsb29tJywge1xuICAgICAgdm9sdW1lOiAwLjU1LFxuICAgICAgcmF0ZTogTWF0aC5tYXgoMC43NSwgTWF0aC5taW4oMS41LCBwaXRjaFNjYWxlKSksXG4gICAgICBqaXR0ZXI6IDAuMDMsXG4gICAgICBtaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwbGF5U3ByYXkoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzcHJheScsIHsgdm9sdW1lOiAwLjMsIHJhdGU6IDEuMCwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogMTQwIH0pO1xuICB9XG5cbiAgcGxheVN0b25lU3BsYXNoKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3RvbmUnLCB7IHZvbHVtZTogMC41NSwgcmF0ZTogMC45Niwgaml0dGVyOiAwLjA2LCBtaW5HYXBNczogMTEwIH0pO1xuICB9XG5cbiAgcGxheVdpbmQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3aW5kJywgeyB2b2x1bWU6IDAuMzgsIHJhdGU6IDEuMCwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogOTAwIH0pO1xuICB9XG5cbiAgcGxheUNhbGlicmF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NhbGlicmF0ZScsIHsgdm9sdW1lOiAwLjY1LCByYXRlOiAxLjAsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5V2luKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2luJywgeyB2b2x1bWU6IDAuNzIsIHJhdGU6IDEuMCwgbWluR2FwTXM6IDMwMCB9KTtcbiAgfVxuXG4gIHBsYXlTdGFyKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYXRlcyA9IFswLjk1LCAxLjEyLCAxLjMyXTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YXInLCB7IHZvbHVtZTogMC42MiwgcmF0ZTogcmF0ZXNbaW5kZXhdID8/IDEuMCwgbWluR2FwTXM6IDgwIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEdhcmRlbkxldmVsLCBQb2xhckVxdWF0aW9uIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgR0FSREVOX0xFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQge1xuICBNQVhfR1JJRF9SQURJVVMsXG4gIGNhcnRlc2lhblRvU2NyZWVuLFxuICBldmFsdWF0ZVBvbGFyUixcbiAgZ2VuZXJhdGVTdG9uZVdhbGt3YXlzLFxuICBwb2xhclRvQ2FydGVzaWFuLFxuICBzYW1wbGVGbG93ZXJOb2Rlcyxcbn0gZnJvbSAnLi4vbWF0aC9wb2xhcic7XG5pbXBvcnQgdHlwZSB7IEdhcmRlbkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgRmxvd2VyTm9kZUVudGl0eSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBibG9vbWVkOiBib29sZWFuO1xuICBibG9vbVByb2dyZXNzOiBudW1iZXI7XG4gIHNwcml0ZUtleTogc3RyaW5nO1xuICBidWRTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmxvb21TcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ2xvd0NpcmNsZTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuaW50ZXJmYWNlIFN0b25lRW50aXR5IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB3YXJuVGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdhdGVyRHJvcGxldCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgaGl0U3RvbmU6IGJvb2xlYW47XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBXaW5kU3RyZWFrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lVGVsZW1ldHJ5IHtcbiAgbGV2ZWxJbmRleDogbnVtYmVyO1xuICBibG9vbWVkQ291bnQ6IG51bWJlcjtcbiAgdG90YWxGbG93ZXJzOiBudW1iZXI7XG4gIGJsb29tUGVyY2VudDogbnVtYmVyO1xuICBlZmZpY2llbmN5UGVyY2VudDogbnVtYmVyO1xuICBlbGFwc2VkU2VjOiBudW1iZXI7XG4gIHNwcmF5aW5nOiBib29sZWFuO1xuICBjYWxpYnJhdGVkOiBib29sZWFuO1xuICB3aW5kQW5nbGVEZWc6IG51bWJlcjtcbiAgd2luZFN0cmVuZ3RoOiBudW1iZXI7XG4gIHdpbmRHdXN0aW5nOiBib29sZWFuO1xuICB0aGV0YVJhZDogbnVtYmVyO1xuICBhcm1SYWRpdXM6IG51bWJlcjtcbiAgc3RhcnNFYXJuZWQ6IG51bWJlcjtcbiAgY29tcGxldGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25UZWxlbWV0cnk6ICh0OiBTY2VuZVRlbGVtZXRyeSkgPT4gdm9pZDtcbiAgb25MZXZlbENvbXBsZXRlOiAodDogU2NlbmVUZWxlbWV0cnkpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYXJkZW5TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBHYXJkZW5BdWRpbztcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBTY2VuZUNhbGxiYWNrcztcblxuICBwcml2YXRlIHNjcmVlbk1vZGU6ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsZXZlbDogR2FyZGVuTGV2ZWwgPSBHQVJERU5fTEVWRUxTWzBdO1xuICBwcml2YXRlIGVxdWF0aW9uOiBQb2xhckVxdWF0aW9uID0gc3RydWN0dXJlZENsb25lKEdBUkRFTl9MRVZFTFNbMF0uaW5pdGlhbEVxdWF0aW9uKTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgKHVwZGF0ZWQgb24gY3JlYXRlICYgcmVzaXplKVxuICBwcml2YXRlIGN4ID0gNDgwO1xuICBwcml2YXRlIGN5ID0gMzYwO1xuICBwcml2YXRlIHVuaXRQeCA9IDY4O1xuICBwcml2YXRlIGFyZW5hUmFkaXVzUHggPSAyODU7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc3RhdGljQXJlbmFHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHluYW1pY1JhZGFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByZXZpZXdHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmFkYXJMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBiZWFjb25MYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzcHJpbmtsZXJIdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3ByaW5rbGVyQXJtITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgZmxvd2VyczogRmxvd2VyTm9kZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgc3RvbmVzOiBTdG9uZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgZHJvcGxldHM6IFdhdGVyRHJvcGxldFtdID0gW107XG4gIHByaXZhdGUgd2luZFN0cmVha3M6IFdpbmRTdHJlYWtbXSA9IFtdO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsZXZlbEVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIHNwcmF5aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgc3ByYXlUaGV0YSA9IDA7XG4gIHByaXZhdGUgc3ByYXlNYXhUaGV0YSA9IE1hdGguUEkgKiAyO1xuICBwcml2YXRlIGFybURpc3BsYXlUaGV0YSA9IDA7XG4gIHByaXZhdGUgYXJtRGlzcGxheVJhZGl1cyA9IDEuNjtcbiAgcHJpdmF0ZSBkcm9wbGV0c0VtaXR0ZWQgPSAwO1xuICBwcml2YXRlIHN0b25lSGl0cyA9IDA7XG4gIHByaXZhdGUgY2FsaWJyYXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNvbXBsZXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHN0YXJzRWFybmVkID0gMDtcbiAgcHJpdmF0ZSBsYXN0V2luZEd1c3RpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2aWV3VHJhY2VQaGFzZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGVsZW1ldHJ5VGltZXIgPSAwO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0dhcmRlblNjZW5lJyk7XG4gIH1cblxuICBpbml0KGRhdGE/OiB7IGF1ZGlvPzogR2FyZGVuQXVkaW87IGNhbGxiYWNrcz86IFNjZW5lQ2FsbGJhY2tzIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uYXVkaW8pIHRoaXMuYXVkaW8gPSBkYXRhLmF1ZGlvO1xuICAgIGlmIChkYXRhPy5jYWxsYmFja3MpIHRoaXMuY2FsbGJhY2tzID0gZGF0YS5jYWxsYmFja3M7XG4gICAgdGhpcy5mbG93ZXJzID0gW107XG4gICAgdGhpcy5zdG9uZXMgPSBbXTtcbiAgICB0aGlzLmRyb3BsZXRzID0gW107XG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuICAgIHRoaXMucmFkYXJMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmJlYWNvbkxhYmVsID0gbnVsbDtcbiAgICB0aGlzLnNwcmF5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5jb21wbGV0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhcmRlbl9tZWFkb3cnLCAnYXNzZXRzL2JhY2tncm91bmRzL2dhcmRlbl9tZWFkb3cucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcHJpbmtsZXJfaHViJywgJ2Fzc2V0cy9zcHJpdGVzL3Nwcmlua2xlcl9odWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcHJpbmtsZXJfYXJtJywgJ2Fzc2V0cy9zcHJpdGVzL3Nwcmlua2xlcl9hcm0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbG93ZXJfcm9zZScsICdhc3NldHMvc3ByaXRlcy9mbG93ZXJfcm9zZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb3dlcl9zdW4nLCAnYXNzZXRzL3Nwcml0ZXMvZmxvd2VyX3N1bi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb3dlcl9sb3R1cycsICdhc3NldHMvc3ByaXRlcy9mbG93ZXJfbG90dXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbG93ZXJfYnVkJywgJ2Fzc2V0cy9zcHJpdGVzL2Zsb3dlcl9idWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdG9uZV9wYXZlcicsICdhc3NldHMvc3ByaXRlcy9zdG9uZV9wYXZlci5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUodyAvIDIsIGggLyAyLCB3LCBoLCAnZ2FyZGVuX21lYWRvdycpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdUaWxlLnNldFRpbnQoMHhkNGViZGMpO1xuXG4gICAgdGhpcy5zdGF0aWNBcmVuYUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5keW5hbWljUmFkYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMucHJldmlld0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI2KTtcblxuICAgIC8vIFNwcmlua2xlciBhcm0gcGl2b3RzIGF0IGxlZnQgY29sbGFyIChhcHByb3ggeCA9IDI0LzI1NiA9IDAuMDk0LCB5ID0gMC41KVxuICAgIHRoaXMuc3ByaW5rbGVyQXJtID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3ByaW5rbGVyX2FybScpXG4gICAgICAuc2V0T3JpZ2luKDAuMDk0LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5zcHJpbmtsZXJIdWIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzcHJpbmtsZXJfaHViJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjQpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSB3aW5kIHN0cmVha3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIHRoaXMud2luZFN0cmVha3MucHVzaCh7XG4gICAgICAgIHg6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDguNCxcbiAgICAgICAgeTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOC40LFxuICAgICAgICBsZW46IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgc3BlZWQ6IDAuOCArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgIGFscGhhOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIGZhbHNlKTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW5Nb2RlKG1vZGU6ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gbW9kZTtcbiAgICBpZiAobW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmxldmVsRWxhcHNlZFNlYyA9IDA7XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgZ2V0RXF1YXRpb24oKTogUG9sYXJFcXVhdGlvbiB7XG4gICAgcmV0dXJuIHsgLi4udGhpcy5lcXVhdGlvbiB9O1xuICB9XG5cbiAgcHVibGljIGdldExldmVsKCk6IEdhcmRlbkxldmVsIHtcbiAgICByZXR1cm4gdGhpcy5sZXZlbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRMZXZlbEluZGV4KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMubGV2ZWxJbmRleDtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgcmVzZXRFcXVhdGlvbiA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihHQVJERU5fTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5sZXZlbCA9IEdBUkRFTl9MRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICBpZiAocmVzZXRFcXVhdGlvbikge1xuICAgICAgdGhpcy5lcXVhdGlvbiA9IHN0cnVjdHVyZWRDbG9uZSh0aGlzLmxldmVsLmluaXRpYWxFcXVhdGlvbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXF1YXRpb24gPSBzdHJ1Y3R1cmVkQ2xvbmUodGhpcy5sZXZlbC5pbml0aWFsRXF1YXRpb24pO1xuICAgIH1cblxuICAgIHRoaXMuc3ByYXlpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNwcmF5VGhldGEgPSAwO1xuICAgIHRoaXMubGV2ZWxFbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLmRyb3BsZXRzID0gW107XG4gICAgdGhpcy5kcm9wbGV0c0VtaXR0ZWQgPSAwO1xuICAgIHRoaXMuc3RvbmVIaXRzID0gMDtcbiAgICB0aGlzLmNhbGlicmF0ZWQgPSAhdGhpcy5sZXZlbC5jYWxpYnJhdGlvbjtcbiAgICB0aGlzLmNvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhcnNFYXJuZWQgPSAwO1xuXG4gICAgdGhpcy5yZWJ1aWxkR2FyZGVuRW50aXRpZXMoKTtcbiAgICB0aGlzLnJlZHJhd1N0YXRpY0FyZW5hKCk7XG4gICAgdGhpcy5yZWRyYXdQcmV2aWV3Q3VydmUoKTtcbiAgICB0aGlzLnVwZGF0ZVNwcmlua2xlclRyYW5zZm9ybSgpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0Q3VycmVudEdhcmRlbigpOiB2b2lkIHtcbiAgICB0aGlzLnNwcmF5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zcHJheVRoZXRhID0gMDtcbiAgICB0aGlzLmRyb3BsZXRzID0gW107XG4gICAgdGhpcy5kcm9wbGV0c0VtaXR0ZWQgPSAwO1xuICAgIHRoaXMuc3RvbmVIaXRzID0gMDtcbiAgICB0aGlzLmNvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhcnNFYXJuZWQgPSAwO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dlcnMpIHtcbiAgICAgIGYuYmxvb21lZCA9IGZhbHNlO1xuICAgICAgZi5ibG9vbVByb2dyZXNzID0gMDtcbiAgICAgIGYuYnVkU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSk7XG4gICAgICBmLmJsb29tU3ByaXRlLnNldFZpc2libGUoZmFsc2UpLnNldFNjYWxlKDAuMDEpO1xuICAgICAgZi5nbG93Q2lyY2xlLnNldEFscGhhKDAuMTgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RvbmVzKSB7XG4gICAgICBzdC53YXJuVGltZXIgPSAwO1xuICAgICAgc3Quc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRFcXVhdGlvbihwYXJ0aWFsOiBQYXJ0aWFsPFBvbGFyRXF1YXRpb24+KTogdm9pZCB7XG4gICAgdGhpcy5lcXVhdGlvbiA9IHsgLi4udGhpcy5lcXVhdGlvbiwgLi4ucGFydGlhbCB9O1xuICAgIHRoaXMuZXF1YXRpb24uYSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMS4wLCBNYXRoLm1pbig0LjAsIHRoaXMuZXF1YXRpb24uYSkpICogMTApIC8gMTA7XG4gICAgdGhpcy5lcXVhdGlvbi5iID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLjQsIE1hdGgubWluKDMuMCwgdGhpcy5lcXVhdGlvbi5iKSkgKiAxMCkgLyAxMDtcbiAgICB0aGlzLmVxdWF0aW9uLm4gPSBNYXRoLnJvdW5kKE1hdGgubWF4KDEsIE1hdGgubWluKDYsIHRoaXMuZXF1YXRpb24ubikpKTtcbiAgICB0aGlzLnJlZHJhd1ByZXZpZXdDdXJ2ZSgpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIG1hcmtDYWxpYnJhdGVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNhbGlicmF0ZWQpIHJldHVybjtcbiAgICB0aGlzLmNhbGlicmF0ZWQgPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlDYWxpYnJhdGUoKTtcbiAgICB0aGlzLnJlZHJhd1N0YXRpY0FyZW5hKCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRJcnJpZ2F0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbXBsZXRlZCkge1xuICAgICAgdGhpcy5yZXNldEN1cnJlbnRHYXJkZW4oKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3ByYXlpbmcpIHtcbiAgICAgIHRoaXMuc3ByYXlpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNwcmF5aW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNwcmF5VGhldGEgPSAwO1xuICAgIC8vIEFsd2F5cyBzd2VlcCBmdWxsIDIqUEkgc28gcGxheWVycyB2aXN1YWxseSB3aXRuZXNzIG9kZC1uIHJldHJhY2luZyB2cyBldmVuLW4gMm4gcGV0YWxzXG4gICAgdGhpcy5zcHJheU1heFRoZXRhID0gTWF0aC5QSSAqIDI7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNwcmF5KCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgaXNTcHJheWluZygpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zcHJheWluZztcbiAgfVxuXG4gIHB1YmxpYyBnZXRUZWxlbWV0cnkoKTogU2NlbmVUZWxlbWV0cnkge1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5mbG93ZXJzLmxlbmd0aCB8fCAxO1xuICAgIGxldCBibG9vbWVkQ291bnQgPSAwO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dlcnMpIHtcbiAgICAgIGlmIChmLmJsb29tZWQpIGJsb29tZWRDb3VudCsrO1xuICAgIH1cbiAgICBjb25zdCBibG9vbVBlcmNlbnQgPSBNYXRoLnJvdW5kKChibG9vbWVkQ291bnQgLyB0b3RhbCkgKiAxMDApO1xuICAgIGNvbnN0IGVmZmljaWVuY3lQZXJjZW50ID0gdGhpcy5jb21wdXRlRWZmaWNpZW5jeSgpO1xuICAgIGNvbnN0IHdpbmQgPSB0aGlzLmNvbXB1dGVDdXJyZW50V2luZCgpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGJsb29tZWRDb3VudCxcbiAgICAgIHRvdGFsRmxvd2VyczogdG90YWwsXG4gICAgICBibG9vbVBlcmNlbnQsXG4gICAgICBlZmZpY2llbmN5UGVyY2VudCxcbiAgICAgIGVsYXBzZWRTZWM6IHRoaXMubGV2ZWxFbGFwc2VkU2VjLFxuICAgICAgc3ByYXlpbmc6IHRoaXMuc3ByYXlpbmcsXG4gICAgICBjYWxpYnJhdGVkOiB0aGlzLmNhbGlicmF0ZWQsXG4gICAgICB3aW5kQW5nbGVEZWc6IHdpbmQuYW5nbGVEZWcsXG4gICAgICB3aW5kU3RyZW5ndGg6IHdpbmQuc3RyZW5ndGgsXG4gICAgICB3aW5kR3VzdGluZzogd2luZC5ndXN0aW5nLFxuICAgICAgdGhldGFSYWQ6IHRoaXMuYXJtRGlzcGxheVRoZXRhLFxuICAgICAgYXJtUmFkaXVzOiB0aGlzLmFybURpc3BsYXlSYWRpdXMsXG4gICAgICBzdGFyc0Vhcm5lZDogdGhpcy5zdGFyc0Vhcm5lZCxcbiAgICAgIGNvbXBsZXRlZDogdGhpcy5jb21wbGV0ZWQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUVmZmljaWVuY3koKTogbnVtYmVyIHtcbiAgICBjb25zdCBiYXNlID0gMTAwIC0gdGhpcy5zdG9uZUhpdHMgKiAzLjU7XG4gICAgY29uc3QgY2FsQm9udXMgPSB0aGlzLmxldmVsLmNhbGlicmF0aW9uICYmIHRoaXMuY2FsaWJyYXRlZCA/IDYgOiAwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgYmFzZSArIGNhbEJvbnVzKSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlQ3VycmVudFdpbmQoKTogeyBhbmdsZURlZzogbnVtYmVyOyBhbmdsZVJhZDogbnVtYmVyOyBzdHJlbmd0aDogbnVtYmVyOyBndXN0aW5nOiBib29sZWFuIH0ge1xuICAgIGNvbnN0IHcgPSB0aGlzLmxldmVsLndpbmQ7XG4gICAgaWYgKHcuYmFzZVN0cmVuZ3RoIDw9IDAgJiYgdy5ndXN0U3RyZW5ndGggPD0gMCkge1xuICAgICAgcmV0dXJuIHsgYW5nbGVEZWc6IDAsIGFuZ2xlUmFkOiAwLCBzdHJlbmd0aDogMCwgZ3VzdGluZzogZmFsc2UgfTtcbiAgICB9XG4gICAgY29uc3QgYW5nbGVEZWcgPSAody5iYXNlQW5nbGVEZWcgKyB0aGlzLnNpbVRpbWUgKiB3LmFuZ2xlRHJpZnREZWdQZXJTZWMpICUgMzYwO1xuICAgIGNvbnN0IGFuZ2xlUmFkID0gKGFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgY29uc3QgY3ljbGVQb3MgPSAodGhpcy5zaW1UaW1lICUgdy5ndXN0Q3ljbGVTZWMpIC8gdy5ndXN0Q3ljbGVTZWM7XG4gICAgY29uc3QgZ3VzdGluZyA9IGN5Y2xlUG9zIDwgdy5ndXN0RHV0eTtcbiAgICBsZXQgZ3VzdEZhY3RvciA9IDA7XG4gICAgaWYgKGd1c3RpbmcgJiYgdy5ndXN0RHV0eSA+IDApIHtcbiAgICAgIGd1c3RGYWN0b3IgPSBNYXRoLnNpbigoY3ljbGVQb3MgLyB3Lmd1c3REdXR5KSAqIE1hdGguUEkpO1xuICAgIH1cbiAgICBjb25zdCBzdHJlbmd0aCA9IHcuYmFzZVN0cmVuZ3RoICsgKHcuZ3VzdFN0cmVuZ3RoIC0gdy5iYXNlU3RyZW5ndGgpICogZ3VzdEZhY3RvcjtcbiAgICByZXR1cm4geyBhbmdsZURlZywgYW5nbGVSYWQsIHN0cmVuZ3RoLCBndXN0aW5nOiBndXN0RmFjdG9yID4gMC4zNSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuICAgIH1cblxuICAgIGNvbnN0IGlzUG9ydHJhaXROYXJyb3cgPSB3IDw9IDc0MCAmJiBoID4gdztcbiAgICBjb25zdCBpc1Nob3J0TGFuZHNjYXBlID0gaCA8PSA0NjAgJiYgdyA+IGg7XG5cbiAgICBpZiAoaXNQb3J0cmFpdE5hcnJvdykge1xuICAgICAgY29uc3QgdG9wU2FmZSA9IDY4O1xuICAgICAgY29uc3QgYm90dG9tQ29uc29sZSA9IGggKiAwLjQ0O1xuICAgICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbUNvbnNvbGUpO1xuICAgICAgY29uc3QgYXZhaWxXID0gdyAtIDI0O1xuICAgICAgdGhpcy5hcmVuYVJhZGl1c1B4ID0gTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40NTtcbiAgICAgIHRoaXMuY3ggPSB3ICogMC41O1xuICAgICAgdGhpcy5jeSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHJpZ2h0Q29uc29sZSA9IGlzU2hvcnRMYW5kc2NhcGUgPyA0MDggOiAzNDQ7XG4gICAgICBjb25zdCB0b3BTYWZlID0gaXNTaG9ydExhbmRzY2FwZSA/IDQ2IDogNjY7XG4gICAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHcgLSByaWdodENvbnNvbGUgLSAxNik7XG4gICAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMDAsIGggLSB0b3BTYWZlIC0gMTQpO1xuICAgICAgdGhpcy5hcmVuYVJhZGl1c1B4ID0gTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40NTtcbiAgICAgIHRoaXMuY3ggPSAxMiArIGF2YWlsVyAqIDAuNTtcbiAgICAgIHRoaXMuY3kgPSB0b3BTYWZlICsgYXZhaWxIICogMC41O1xuICAgIH1cblxuICAgIHRoaXMudW5pdFB4ID0gdGhpcy5hcmVuYVJhZGl1c1B4IC8gTUFYX0dSSURfUkFESVVTO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gICAgdGhpcy5yZXBvc2l0aW9uRW50aXRpZXMoKTtcbiAgICB0aGlzLnJlZHJhd1N0YXRpY0FyZW5hKCk7XG4gICAgdGhpcy5yZWRyYXdQcmV2aWV3Q3VydmUoKTtcbiAgICB0aGlzLnVwZGF0ZVNwcmlua2xlclRyYW5zZm9ybSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckdhcmRlbkVudGl0aWVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dlcnMpIHtcbiAgICAgIGYuYnVkU3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGYuYmxvb21TcHJpdGUuZGVzdHJveSgpO1xuICAgICAgZi5nbG93Q2lyY2xlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5mbG93ZXJzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdG9uZXMpIHtcbiAgICAgIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5zdG9uZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEdhcmRlbkVudGl0aWVzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJHYXJkZW5FbnRpdGllcygpO1xuXG4gICAgLy8gMS4gU3RvbmUgd2Fsa3dheXMgKGZvcmJpZGRlbiB6b25lcylcbiAgICBjb25zdCBzdG9uZVB0cyA9IGdlbmVyYXRlU3RvbmVXYWxrd2F5cyh0aGlzLmxldmVsLnRhcmdldEVxdWF0aW9uKTtcbiAgICBjb25zdCBzdG9uZVNjYWxlID0gTWF0aC5tYXgoMC4xMSwgKHRoaXMudW5pdFB4ICogMC41NCkgLyAyNTYpO1xuICAgIGZvciAoY29uc3QgcHQgb2Ygc3RvbmVQdHMpIHtcbiAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSBjYXJ0ZXNpYW5Ub1NjcmVlbihwdC54LCBwdC55LCB0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnVuaXRQeCk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3gsIHN5LCAnc3RvbmVfcGF2ZXInKVxuICAgICAgICAuc2V0U2NhbGUoc3RvbmVTY2FsZSlcbiAgICAgICAgLnNldFJvdGF0aW9uKC1wdC5hbmdsZVJhZCArIE1hdGguUEkgLyA2KVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG4gICAgICB0aGlzLnN0b25lcy5wdXNoKHsgeDogcHQueCwgeTogcHQueSwgc3ByaXRlLCB3YXJuVGltZXI6IDAgfSk7XG4gICAgfVxuXG4gICAgLy8gMi4gRmxvd2VyYmVkIG5vZGVzIGFsb25nIHRhcmdldCBwb2xhciBjdXJ2ZVxuICAgIGNvbnN0IGZsb3dlclB0cyA9IHNhbXBsZUZsb3dlck5vZGVzKHRoaXMubGV2ZWwudGFyZ2V0RXF1YXRpb24pO1xuICAgIGNvbnN0IGJ1ZFNjYWxlID0gTWF0aC5tYXgoMC4xMSwgKHRoaXMudW5pdFB4ICogMC41MikgLyAyNTYpO1xuICAgIGNvbnN0IGJsb29tU2NhbGUgPSBNYXRoLm1heCgwLjE0LCAodGhpcy51bml0UHggKiAwLjY4KSAvIDI1Nik7XG4gICAgY29uc3Qga2V5cyA9IHRoaXMubGV2ZWwuZmxvd2VyU3ByaXRlS2V5cztcblxuICAgIGZsb3dlclB0cy5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB7IHN4LCBzeSB9ID0gY2FydGVzaWFuVG9TY3JlZW4ocHQueCwgcHQueSwgdGhpcy5jeCwgdGhpcy5jeSwgdGhpcy51bml0UHgpO1xuICAgICAgY29uc3Qgc3ByaXRlS2V5ID0ga2V5c1tpZHggJSBrZXlzLmxlbmd0aF07XG4gICAgICBjb25zdCBnbG93Q29sb3IgPVxuICAgICAgICBzcHJpdGVLZXkgPT09ICdmbG93ZXJfcm9zZSdcbiAgICAgICAgICA/IDB4ZmY1ZDllXG4gICAgICAgICAgOiBzcHJpdGVLZXkgPT09ICdmbG93ZXJfc3VuJ1xuICAgICAgICAgICAgPyAweGZmOWY0NVxuICAgICAgICAgICAgOiAweDliOGNmZjtcblxuICAgICAgY29uc3QgZ2xvd0NpcmNsZSA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoc3gsIHN5LCB0aGlzLnVuaXRQeCAqIDAuMzQsIGdsb3dDb2xvciwgMC4yKVxuICAgICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICAgIGNvbnN0IGJ1ZFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzeCwgc3ksICdmbG93ZXJfYnVkJylcbiAgICAgICAgLnNldFNjYWxlKGJ1ZFNjYWxlKVxuICAgICAgICAuc2V0Um90YXRpb24oKGlkeCAqIDAuODUpICUgKE1hdGguUEkgKiAyKSlcbiAgICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgICAgY29uc3QgYmxvb21TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3gsIHN5LCBzcHJpdGVLZXkpXG4gICAgICAgIC5zZXRTY2FsZSgwLjAxKVxuICAgICAgICAuc2V0Um90YXRpb24oKGlkeCAqIDAuNikgJSAoTWF0aC5QSSAqIDIpKVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgICAgLnNldERlcHRoKDE1KTtcblxuICAgICAgdGhpcy5mbG93ZXJzLnB1c2goe1xuICAgICAgICB4OiBwdC54LFxuICAgICAgICB5OiBwdC55LFxuICAgICAgICBibG9vbWVkOiBmYWxzZSxcbiAgICAgICAgYmxvb21Qcm9ncmVzczogMCxcbiAgICAgICAgc3ByaXRlS2V5LFxuICAgICAgICBidWRTcHJpdGUsXG4gICAgICAgIGJsb29tU3ByaXRlLFxuICAgICAgICBnbG93Q2lyY2xlLFxuICAgICAgfSk7XG5cbiAgICAgIC8vIEtlZXAgdGFyZ2V0IHNjYWxlIHN0b3JlZCBvbiBibG9vbVNwcml0ZSBkYXRhXG4gICAgICBibG9vbVNwcml0ZS5zZXREYXRhKCd0YXJnZXRTY2FsZScsIGJsb29tU2NhbGUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZXBvc2l0aW9uRW50aXRpZXMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RvbmVTY2FsZSA9IE1hdGgubWF4KDAuMTEsICh0aGlzLnVuaXRQeCAqIDAuNTQpIC8gMjU2KTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdG9uZXMpIHtcbiAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSBjYXJ0ZXNpYW5Ub1NjcmVlbihzLngsIHMueSwgdGhpcy5jeCwgdGhpcy5jeSwgdGhpcy51bml0UHgpO1xuICAgICAgcy5zcHJpdGUuc2V0UG9zaXRpb24oc3gsIHN5KS5zZXRTY2FsZShzdG9uZVNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBidWRTY2FsZSA9IE1hdGgubWF4KDAuMTEsICh0aGlzLnVuaXRQeCAqIDAuNTIpIC8gMjU2KTtcbiAgICBjb25zdCBibG9vbVNjYWxlID0gTWF0aC5tYXgoMC4xNCwgKHRoaXMudW5pdFB4ICogMC42OCkgLyAyNTYpO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dlcnMpIHtcbiAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSBjYXJ0ZXNpYW5Ub1NjcmVlbihmLngsIGYueSwgdGhpcy5jeCwgdGhpcy5jeSwgdGhpcy51bml0UHgpO1xuICAgICAgZi5nbG93Q2lyY2xlLnNldFBvc2l0aW9uKHN4LCBzeSkuc2V0UmFkaXVzKHRoaXMudW5pdFB4ICogMC4zNCk7XG4gICAgICBmLmJ1ZFNwcml0ZS5zZXRQb3NpdGlvbihzeCwgc3kpLnNldFNjYWxlKGJ1ZFNjYWxlKTtcbiAgICAgIGYuYmxvb21TcHJpdGUuc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICAgIGYuYmxvb21TcHJpdGUuc2V0RGF0YSgndGFyZ2V0U2NhbGUnLCBibG9vbVNjYWxlKTtcbiAgICAgIGlmIChmLmJsb29tZWQpIHtcbiAgICAgICAgZi5ibG9vbVNwcml0ZS5zZXRTY2FsZShibG9vbVNjYWxlICogTWF0aC5tYXgoMC4xLCBmLmJsb29tUHJvZ3Jlc3MpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1N0YXRpY0FyZW5hKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnN0YXRpY0FyZW5hR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMucmFkYXJMYWJlbHMpIGxibC5kZXN0cm95KCk7XG4gICAgdGhpcy5yYWRhckxhYmVscyA9IFtdO1xuICAgIGlmICh0aGlzLmJlYWNvbkxhYmVsKSB7XG4gICAgICB0aGlzLmJlYWNvbkxhYmVsLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmVhY29uTGFiZWwgPSBudWxsO1xuICAgIH1cblxuICAgIC8vIE91dGVyIGNpcmN1bGFyIGdhcmRlbiBiYXNpbiBzaGFkb3cgJiByaWNoIGRhcmsgZW1lcmFsZCBiYWNrZHJvcFxuICAgIGcuZmlsbFN0eWxlKDB4MDkxYzE2LCAwLjcyKTtcbiAgICBnLmZpbGxDaXJjbGUodGhpcy5jeCwgdGhpcy5jeSwgdGhpcy5hcmVuYVJhZGl1c1B4ICsgMTQpO1xuXG4gICAgZy5maWxsU3R5bGUoMHgxMTMyMjcsIDAuNjgpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLmFyZW5hUmFkaXVzUHgpO1xuXG4gICAgLy8gU3VidGxlIGJyYXNzIHJpbSByaW5nXG4gICAgZy5saW5lU3R5bGUoNCwgMHhjOGE0NWQsIDAuNzgpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMuY3gsIHRoaXMuY3ksIHRoaXMuYXJlbmFSYWRpdXNQeCArIDQpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHg1NGYyZDQsIDAuNDUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMuY3gsIHRoaXMuY3ksIHRoaXMuYXJlbmFSYWRpdXNQeCk7XG5cbiAgICAvLyBDb25jZW50cmljIHBvbGFyIHJhZGFyIHJpbmdzIHIgPSAxLCAyLCAzLCA0XG4gICAgZm9yIChsZXQgciA9IDE7IHIgPD0gNDsgcisrKSB7XG4gICAgICBjb25zdCByYWRQeCA9IHIgKiB0aGlzLnVuaXRQeDtcbiAgICAgIGcubGluZVN0eWxlKHIgPT09IDQgPyAxLjUgOiAxLjEsIDB4NTRmMmQ0LCByID09PSA0ID8gMC4zNSA6IDAuMjQpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy5jeCwgdGhpcy5jeSwgcmFkUHgpO1xuXG4gICAgICBjb25zdCByTGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGhpcy5jeCArIHJhZFB4ICsgNCwgdGhpcy5jeSArIDQsIGByPSR7cn1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM3ZGVjZDcnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0QWxwaGEoMC43MilcbiAgICAgICAgLnNldERlcHRoKDUpO1xuICAgICAgdGhpcy5yYWRhckxhYmVscy5wdXNoKHJMYmwpO1xuICAgIH1cblxuICAgIC8vIFJhZGlhbCBzcG9rZXMgZXZlcnkgMzAgZGVncmVlcyAoYW5kIGNhcmRpbmFsIGF4ZXMgYnJpZ2h0ZXIpXG4gICAgZm9yIChsZXQgZGVnID0gMDsgZGVnIDwgMzYwOyBkZWcgKz0gMzApIHtcbiAgICAgIGNvbnN0IHJhZCA9IChkZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IGlzQ2FyZGluYWwgPSBkZWcgJSA5MCA9PT0gMDtcbiAgICAgIGcubGluZVN0eWxlKGlzQ2FyZGluYWwgPyAxLjQgOiAwLjksIDB4NTRmMmQ0LCBpc0NhcmRpbmFsID8gMC4zNiA6IDAuMTYpO1xuICAgICAgY29uc3QgZXggPSB0aGlzLmN4ICsgTWF0aC5jb3MocmFkKSAqIHRoaXMuYXJlbmFSYWRpdXNQeDtcbiAgICAgIGNvbnN0IGV5ID0gdGhpcy5jeSAtIE1hdGguc2luKHJhZCkgKiB0aGlzLmFyZW5hUmFkaXVzUHg7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8odGhpcy5jeCwgdGhpcy5jeSk7XG4gICAgICBnLmxpbmVUbyhleCwgZXkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgY2FyZGluYWwgYW5nbGUgbGFiZWxzXG4gICAgY29uc3QgY2FyZGluYWxTcGVjcyA9IFtcbiAgICAgIHsgZGVnOiAwLCB0ZXh0OiAnMFx1MDBCMCcsIG94OiAxMiwgb3k6IC04IH0sXG4gICAgICB7IGRlZzogOTAsIHRleHQ6ICc5MFx1MDBCMCAoXHUwM0MwLzIpJywgb3g6IDAsIG95OiAtMTYgfSxcbiAgICAgIHsgZGVnOiAxODAsIHRleHQ6ICcxODBcdTAwQjAgKFx1MDNDMCknLCBveDogLTEyLCBveTogLTggfSxcbiAgICAgIHsgZGVnOiAyNzAsIHRleHQ6ICcyNzBcdTAwQjAnLCBveDogMCwgb3k6IDEyIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FyZGluYWxTcGVjcykge1xuICAgICAgY29uc3QgcmFkID0gKGMuZGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBseCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhyYWQpICogKHRoaXMuYXJlbmFSYWRpdXNQeCArIDgpICsgYy5veDtcbiAgICAgIGNvbnN0IGx5ID0gdGhpcy5jeSAtIE1hdGguc2luKHJhZCkgKiAodGhpcy5hcmVuYVJhZGl1c1B4ICsgOCkgKyBjLm95O1xuICAgICAgY29uc3Qgb3JpZ2luWCA9IGMuZGVnID09PSAwID8gMCA6IGMuZGVnID09PSAxODAgPyAxIDogMC41O1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGx4LCBseSwgYy50ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNiN2Y3ZTknLFxuICAgICAgICAgIHN0cm9rZTogJyMwNzE1MTEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbihvcmlnaW5YLCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIHRoaXMucmFkYXJMYWJlbHMucHVzaCh0KTtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IHRhcmdldCBmbG93ZXJiZWQgc29pbCByaWJib24gYWxvbmcgdGFyZ2V0IGN1cnZlIHNvIHBsYXllcnMgc2VlIHRoZSBib3RhbmljYWwgYmVkIGxheW91dFxuICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDEyLCB0aGlzLnVuaXRQeCAqIDAuNDQpLCAweDFhNGQzNSwgMC41NSk7XG4gICAgY29uc3Qgc3RlcHMgPSAyMjA7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0aGV0YSA9IChpIC8gc3RlcHMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCByID0gZXZhbHVhdGVQb2xhclIodGhpcy5sZXZlbC50YXJnZXRFcXVhdGlvbiwgdGhldGEpO1xuICAgICAgY29uc3QgcHQgPSBwb2xhclRvQ2FydGVzaWFuKHIsIHRoZXRhKTtcbiAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSBjYXJ0ZXNpYW5Ub1NjcmVlbihwdC54LCBwdC55LCB0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnVuaXRQeCk7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8oc3gsIHN5KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDYWxpYnJhdGlvbiBCZWFjb24gbGFiZWwgaWYgcHJlc2VudFxuICAgIGlmICh0aGlzLmxldmVsLmNhbGlicmF0aW9uKSB7XG4gICAgICBjb25zdCBjYWwgPSB0aGlzLmxldmVsLmNhbGlicmF0aW9uO1xuICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IGNhcnRlc2lhblRvU2NyZWVuKGNhbC54LCBjYWwueSwgdGhpcy5jeCwgdGhpcy5jeSwgdGhpcy51bml0UHgpO1xuICAgICAgY29uc3QgdGV4dCA9IHRoaXMuY2FsaWJyYXRlZFxuICAgICAgICA/IGBcdTI3MTMgKCR7Y2FsLnRhcmdldFJ9LCAke2NhbC50YXJnZXRUaGV0YURlZ31cdTAwQjApYFxuICAgICAgICA6IGBcdTI1Q0UgKCR7Y2FsLnh9LCAke2NhbC55fSlgO1xuICAgICAgdGhpcy5iZWFjb25MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHN4LCBzeSAtIDIyLCB0ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogdGhpcy5jYWxpYnJhdGVkID8gJyM1NGYyZDQnIDogJyNmN2M5NmUnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwgMjIsIDE4LCAwLjg1KScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0RGVwdGgoMjgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3UHJldmlld0N1cnZlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnByZXZpZXdHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc3RlcHMgPSAyNjA7XG4gICAgLy8gRHJhdyBmYWludCBnbG93aW5nIGRvdHRlZCBwcmV2aWV3IHRyYWNlIG9mIHRoZSBwbGF5ZXIncyBjdXJyZW50IGVxdWF0aW9uXG4gICAgZy5saW5lU3R5bGUoMi41LCAweDU0ZjJkNCwgMC43Mik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSArPSAyKSB7XG4gICAgICBjb25zdCB0MCA9IChpIC8gc3RlcHMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCB0MSA9ICgoaSArIDEpIC8gc3RlcHMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCByMCA9IGV2YWx1YXRlUG9sYXJSKHRoaXMuZXF1YXRpb24sIHQwKTtcbiAgICAgIGNvbnN0IHIxID0gZXZhbHVhdGVQb2xhclIodGhpcy5lcXVhdGlvbiwgdDEpO1xuICAgICAgY29uc3QgcDAgPSBwb2xhclRvQ2FydGVzaWFuKHIwLCB0MCk7XG4gICAgICBjb25zdCBwMSA9IHBvbGFyVG9DYXJ0ZXNpYW4ocjEsIHQxKTtcbiAgICAgIGNvbnN0IHMwID0gY2FydGVzaWFuVG9TY3JlZW4ocDAueCwgcDAueSwgdGhpcy5jeCwgdGhpcy5jeSwgdGhpcy51bml0UHgpO1xuICAgICAgY29uc3QgczEgPSBjYXJ0ZXNpYW5Ub1NjcmVlbihwMS54LCBwMS55LCB0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnVuaXRQeCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oczAuc3gsIHMwLnN5KTtcbiAgICAgIGcubGluZVRvKHMxLnN4LCBzMS5zeSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNwcmlua2xlclRyYW5zZm9ybSgpOiB2b2lkIHtcbiAgICBjb25zdCBodWJTY2FsZSA9IE1hdGgubWF4KDAuMTgsICh0aGlzLnVuaXRQeCAqIDAuOTIpIC8gMjU2KTtcbiAgICB0aGlzLnNwcmlua2xlckh1Yi5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KS5zZXRTY2FsZShodWJTY2FsZSk7XG5cbiAgICAvLyBBcm0gZXh0ZW5kcyBmcm9tIGNlbnRlciB0byBjdXJyZW50IHRhcmdldCByYWRpdXMgKGNsYW1wZWQgbmljZWx5KVxuICAgIGNvbnN0IGFybUxlblB4ID0gTWF0aC5tYXgodGhpcy51bml0UHggKiAwLjY1LCBNYXRoLm1pbih0aGlzLmFyZW5hUmFkaXVzUHgsIHRoaXMuYXJtRGlzcGxheVJhZGl1cyAqIHRoaXMudW5pdFB4KSk7XG4gICAgY29uc3QgYXJtU2NhbGVYID0gYXJtTGVuUHggLyAoMjU2ICogMC44Nik7XG4gICAgY29uc3QgYXJtU2NhbGVZID0gTWF0aC5tYXgoMC4yNCwgKHRoaXMudW5pdFB4ICogMC40NCkgLyA2NCk7XG5cbiAgICAvLyBQaGFzZXIgcm90YXRpb24gaXMgY2xvY2t3aXNlIHBvc2l0aXZlLCBtYXRoIHRoZXRhIGlzIGNvdW50ZXItY2xvY2t3aXNlIHBvc2l0aXZlXG4gICAgdGhpcy5zcHJpbmtsZXJBcm1cbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KVxuICAgICAgLnNldFNjYWxlKGFybVNjYWxlWCwgYXJtU2NhbGVZKVxuICAgICAgLnNldFJvdGF0aW9uKC10aGlzLmFybURpc3BsYXlUaGV0YSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gc3RlcCAoY2FsbGVkIGJ5IFBoYXNlciB1cGRhdGUgYW5kIHdpbmRvdy5nYW1lLnNpbSkuXG4gICAqL1xuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICB0aGlzLnByZXZpZXdUcmFjZVBoYXNlID0gKHRoaXMucHJldmlld1RyYWNlUGhhc2UgKyBkdCAqIDAuOTUpICUgKE1hdGguUEkgKiAyKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5jb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMubGV2ZWxFbGFwc2VkU2VjICs9IGR0O1xuICAgIH1cblxuICAgIGNvbnN0IHdpbmQgPSB0aGlzLmNvbXB1dGVDdXJyZW50V2luZCgpO1xuICAgIGlmICh3aW5kLmd1c3RpbmcgJiYgIXRoaXMubGFzdFdpbmRHdXN0aW5nICYmIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5V2luZCgpO1xuICAgIH1cbiAgICB0aGlzLmxhc3RXaW5kR3VzdGluZyA9IHdpbmQuZ3VzdGluZztcblxuICAgIC8vIFRpdGxlIHNjcmVlbiBnZW50bGUgYXV0by1kZW1vIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGRlbW9UaGV0YSA9ICh0aGlzLnNpbVRpbWUgKiAwLjg1KSAlIChNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkZW1vRXEgPSB0aGlzLmxldmVsLnRhcmdldEVxdWF0aW9uO1xuICAgICAgY29uc3QgciA9IGV2YWx1YXRlUG9sYXJSKGRlbW9FcSwgZGVtb1RoZXRhKTtcbiAgICAgIHRoaXMuYXJtRGlzcGxheVRoZXRhID0gciA+PSAwID8gZGVtb1RoZXRhIDogZGVtb1RoZXRhICsgTWF0aC5QSTtcbiAgICAgIHRoaXMuYXJtRGlzcGxheVJhZGl1cyA9IE1hdGgubWF4KDAuNzUsIE1hdGguYWJzKHIpKTtcbiAgICAgIHRoaXMudXBkYXRlU3ByaW5rbGVyVHJhbnNmb3JtKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNwcmF5aW5nKSB7XG4gICAgICAvLyBTd2VlcCBzcHJpbmtsZXIgYXJtIGFyb3VuZCBwb2xhciBjdXJ2ZVxuICAgICAgY29uc3Qgc3dlZXBTcGVlZCA9IDEuNjU7IC8vIHJhZGlhbnMvc2VjICh+My44cyBmdWxsIDIqcGkgc3dlZXApXG4gICAgICBjb25zdCBwcmV2VGhldGEgPSB0aGlzLnNwcmF5VGhldGE7XG4gICAgICB0aGlzLnNwcmF5VGhldGEgKz0gc3dlZXBTcGVlZCAqIGR0O1xuXG4gICAgICAvLyBTdWItc3RlcCBkcm9wbGV0IGVtaXNzaW9uIHNvIGZhc3QgY3VydmVzIG5ldmVyIHNraXAgZmxvd2VyIG5vZGVzXG4gICAgICBjb25zdCBzdWJTdGVwcyA9IDM7XG4gICAgICBmb3IgKGxldCBzID0gMTsgcyA8PSBzdWJTdGVwczsgcysrKSB7XG4gICAgICAgIGNvbnN0IHRoID0gcHJldlRoZXRhICsgKCh0aGlzLnNwcmF5VGhldGEgLSBwcmV2VGhldGEpICogcykgLyBzdWJTdGVwcztcbiAgICAgICAgY29uc3Qgc2lnbmVkUiA9IGV2YWx1YXRlUG9sYXJSKHRoaXMuZXF1YXRpb24sIHRoKTtcbiAgICAgICAgY29uc3QgYWJzUiA9IE1hdGguYWJzKHNpZ25lZFIpO1xuICAgICAgICBjb25zdCBlZmZUaGV0YSA9IHNpZ25lZFIgPj0gMCA/IHRoIDogdGggKyBNYXRoLlBJO1xuICAgICAgICB0aGlzLmFybURpc3BsYXlUaGV0YSA9IGVmZlRoZXRhO1xuICAgICAgICB0aGlzLmFybURpc3BsYXlSYWRpdXMgPSBNYXRoLm1heCgwLjY1LCBhYnNSKTtcblxuICAgICAgICBpZiAoYWJzUiA+PSAwLjY1KSB7XG4gICAgICAgICAgY29uc3Qgbm96emxlUHQgPSBwb2xhclRvQ2FydGVzaWFuKHNpZ25lZFIsIHRoKTtcbiAgICAgICAgICAvLyBTcGF3biBzcGFya2xpbmcgd2F0ZXIgZHJvcGxldCBhdCBub3p6bGUgdGlwLCBkcmlmdGluZyBzbGlnaHRseSB3aXRoIHdpbmRcbiAgICAgICAgICBjb25zdCBqaXR0ZXIgPSAwLjA2O1xuICAgICAgICAgIHRoaXMuZHJvcGxldHMucHVzaCh7XG4gICAgICAgICAgICB4OiBub3p6bGVQdC54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogaml0dGVyLFxuICAgICAgICAgICAgeTogbm96emxlUHQueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGppdHRlcixcbiAgICAgICAgICAgIHZ4OiBNYXRoLmNvcyh3aW5kLmFuZ2xlUmFkKSAqIHdpbmQuc3RyZW5ndGggKiAxLjE1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4xMixcbiAgICAgICAgICAgIHZ5OiBNYXRoLnNpbih3aW5kLmFuZ2xlUmFkKSAqIHdpbmQuc3RyZW5ndGggKiAxLjE1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4xMixcbiAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjQyLFxuICAgICAgICAgICAgaGl0U3RvbmU6IGZhbHNlLFxuICAgICAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjM1ID8gMHg1NGYyZDQgOiAweDliZThmZixcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLmRyb3BsZXRzRW1pdHRlZCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC4yNSkge1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U3ByYXkoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc3ByYXlUaGV0YSA+PSB0aGlzLnNwcmF5TWF4VGhldGEpIHtcbiAgICAgICAgdGhpcy5zcHJheWluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNwcmF5VGhldGEgPSAwO1xuICAgICAgICB0aGlzLmNoZWNrQ29tcGxldGlvbigpO1xuICAgICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlU3ByaW5rbGVyVHJhbnNmb3JtKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdlbnRseSBhaW0gYXJtIHRvd2FyZCBwcmV2aWV3IHRyYWNlciB3aGVuIGlkbGVcbiAgICAgIGNvbnN0IHIgPSBldmFsdWF0ZVBvbGFyUih0aGlzLmVxdWF0aW9uLCB0aGlzLnByZXZpZXdUcmFjZVBoYXNlKTtcbiAgICAgIHRoaXMuYXJtRGlzcGxheVRoZXRhID0gciA+PSAwID8gdGhpcy5wcmV2aWV3VHJhY2VQaGFzZSA6IHRoaXMucHJldmlld1RyYWNlUGhhc2UgKyBNYXRoLlBJO1xuICAgICAgdGhpcy5hcm1EaXNwbGF5UmFkaXVzID0gTWF0aC5tYXgoMC43NSwgTWF0aC5hYnMocikpO1xuICAgICAgdGhpcy51cGRhdGVTcHJpbmtsZXJUcmFuc2Zvcm0oKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgd2F0ZXIgZHJvcGxldHMgJiBjaGVjayBmbG93ZXIvc3RvbmUgY29sbGlzaW9uc1xuICAgIHRoaXMudXBkYXRlRHJvcGxldHMoZHQsIHdpbmQpO1xuXG4gICAgLy8gQW5pbWF0ZSBibG9vbWluZyBmbG93ZXJzXG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxvd2Vycykge1xuICAgICAgaWYgKGYuYmxvb21lZCAmJiBmLmJsb29tUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIGYuYmxvb21Qcm9ncmVzcyA9IE1hdGgubWluKDEsIGYuYmxvb21Qcm9ncmVzcyArIGR0ICogNC4yKTtcbiAgICAgICAgY29uc3QgdGFyZ2V0U2NhbGUgPSAoZi5ibG9vbVNwcml0ZS5nZXREYXRhKCd0YXJnZXRTY2FsZScpIGFzIG51bWJlcikgfHwgMC4yO1xuICAgICAgICAvLyBTbGlnaHQgc3ByaW5nIG92ZXJzaG9vdFxuICAgICAgICBjb25zdCBvdmVyc2hvb3QgPSBmLmJsb29tUHJvZ3Jlc3MgPCAwLjhcbiAgICAgICAgICA/IGYuYmxvb21Qcm9ncmVzcyAvIDAuOCAqIDEuMTJcbiAgICAgICAgICA6IDEuMTIgLSAoKGYuYmxvb21Qcm9ncmVzcyAtIDAuOCkgLyAwLjIpICogMC4xMjtcbiAgICAgICAgZi5ibG9vbVNwcml0ZS5zZXRTY2FsZSh0YXJnZXRTY2FsZSAqIG92ZXJzaG9vdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0b25lIHdhcm5pbmcgdGltZXJzXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnN0b25lcykge1xuICAgICAgaWYgKHN0Lndhcm5UaW1lciA+IDApIHtcbiAgICAgICAgc3Qud2FyblRpbWVyID0gTWF0aC5tYXgoMCwgc3Qud2FyblRpbWVyIC0gZHQpO1xuICAgICAgICBpZiAoc3Qud2FyblRpbWVyID09PSAwKSB7XG4gICAgICAgICAgc3Quc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHB1bHNpbmcgcmFkYXIgc2NhbiByaW5ncywgd2luZCBzdHJlYWtzLCBwcmV2aWV3IHRyYWNlciwgY2FsaWJyYXRpb24gYmVhY29uICYgZHJvcGxldHNcbiAgICB0aGlzLmRyYXdEeW5hbWljVmlzdWFscyhkdCwgd2luZCk7XG5cbiAgICB0aGlzLnRlbGVtZXRyeVRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLnRlbGVtZXRyeVRpbWVyID49IDAuMTIpIHtcbiAgICAgIHRoaXMudGVsZW1ldHJ5VGltZXIgPSAwO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEcm9wbGV0cyhcbiAgICBkdDogbnVtYmVyLFxuICAgIHdpbmQ6IHsgYW5nbGVSYWQ6IG51bWJlcjsgc3RyZW5ndGg6IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGZsb3dlckhpdFJhZGl1c1NxID0gMC40NCAqIDAuNDQ7XG4gICAgY29uc3Qgc3RvbmVIaXRSYWRpdXNTcSA9IDAuMzQgKiAwLjM0O1xuICAgIGxldCBuZXdseUJsb29tZWQgPSBmYWxzZTtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmRyb3BsZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBkID0gdGhpcy5kcm9wbGV0c1tpXTtcbiAgICAgIGQubGlmZSArPSBkdDtcbiAgICAgIGQudnggKz0gTWF0aC5jb3Mod2luZC5hbmdsZVJhZCkgKiB3aW5kLnN0cmVuZ3RoICogZHQgKiAxLjQ7XG4gICAgICBkLnZ5ICs9IE1hdGguc2luKHdpbmQuYW5nbGVSYWQpICogd2luZC5zdHJlbmd0aCAqIGR0ICogMS40O1xuICAgICAgZC54ICs9IGQudnggKiBkdDtcbiAgICAgIGQueSArPSBkLnZ5ICogZHQ7XG5cbiAgICAgIC8vIENoZWNrIGZsb3dlcmJlZCB3YXRlcmluZ1xuICAgICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxvd2Vycykge1xuICAgICAgICBpZiAoZi5ibG9vbWVkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZHggPSBkLnggLSBmLng7XG4gICAgICAgIGNvbnN0IGR5ID0gZC55IC0gZi55O1xuICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gZmxvd2VySGl0UmFkaXVzU3EpIHtcbiAgICAgICAgICBmLmJsb29tZWQgPSB0cnVlO1xuICAgICAgICAgIGYuYmxvb21Qcm9ncmVzcyA9IDAuMDU7XG4gICAgICAgICAgZi5idWRTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgZi5ibG9vbVNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFNjYWxlKDAuMDIpO1xuICAgICAgICAgIGYuZ2xvd0NpcmNsZS5zZXRBbHBoYSgwLjQ1KTtcbiAgICAgICAgICBuZXdseUJsb29tZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGZvcmJpZGRlbiBzdG9uZSB3YWxrd2F5IGhpdFxuICAgICAgaWYgKCFkLmhpdFN0b25lKSB7XG4gICAgICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdG9uZXMpIHtcbiAgICAgICAgICBjb25zdCBkeCA9IGQueCAtIHN0Lng7XG4gICAgICAgICAgY29uc3QgZHkgPSBkLnkgLSBzdC55O1xuICAgICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSBzdG9uZUhpdFJhZGl1c1NxKSB7XG4gICAgICAgICAgICBkLmhpdFN0b25lID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuc3RvbmVIaXRzKys7XG4gICAgICAgICAgICBzdC53YXJuVGltZXIgPSAwLjQ1O1xuICAgICAgICAgICAgc3Quc3ByaXRlLnNldFRpbnQoMHhmZjc4NjYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICAgICAgdGhpcy5hdWRpbz8ucGxheVN0b25lU3BsYXNoKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGQubGlmZSA+PSBkLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5kcm9wbGV0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKG5ld2x5Qmxvb21lZCkge1xuICAgICAgY29uc3QgdCA9IHRoaXMuZ2V0VGVsZW1ldHJ5KCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Qmxvb20oMC44NSArICh0LmJsb29tUGVyY2VudCAvIDEwMCkgKiAwLjU1KTtcbiAgICAgIGlmICh0LmJsb29tUGVyY2VudCA+PSAxMDAgJiYgIXRoaXMuY29tcGxldGVkKSB7XG4gICAgICAgIHRoaXMuY2hlY2tDb21wbGV0aW9uKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0NvbXBsZXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29tcGxldGVkIHx8IHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgdCA9IHRoaXMuZ2V0VGVsZW1ldHJ5KCk7XG4gICAgaWYgKHQuYmxvb21QZXJjZW50ID49IDg1KSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLnNwcmF5aW5nID0gZmFsc2U7XG4gICAgICBsZXQgc3RhcnMgPSAxO1xuICAgICAgaWYgKHQuZWZmaWNpZW5jeVBlcmNlbnQgPj0gNzgpIHN0YXJzID0gMjtcbiAgICAgIGlmICh0LmVmZmljaWVuY3lQZXJjZW50ID49IDkwICYmIHRoaXMubGV2ZWxFbGFwc2VkU2VjIDw9IHRoaXMubGV2ZWwucGFyVGltZVNlYykgc3RhcnMgPSAzO1xuICAgICAgdGhpcy5zdGFyc0Vhcm5lZCA9IHN0YXJzO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVdpbigpO1xuICAgICAgY29uc3QgZmluYWxUID0gdGhpcy5nZXRUZWxlbWV0cnkoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkxldmVsQ29tcGxldGUoZmluYWxUKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEeW5hbWljVmlzdWFscyhcbiAgICBkdDogbnVtYmVyLFxuICAgIHdpbmQ6IHsgYW5nbGVSYWQ6IG51bWJlcjsgc3RyZW5ndGg6IG51bWJlcjsgZ3VzdGluZzogYm9vbGVhbiB9XG4gICk6IHZvaWQge1xuICAgIC8vIDEuIFB1bHNpbmcgbmVvbiByYWRhciBzY2FubmluZyByaW5nc1xuICAgIGNvbnN0IHJnID0gdGhpcy5keW5hbWljUmFkYXJHZng7XG4gICAgcmcuY2xlYXIoKTtcblxuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMjsgaysrKSB7XG4gICAgICBjb25zdCBwaGFzZSA9ICgodGhpcy5zaW1UaW1lICogMC4zOCkgKyBrICogMC41KSAlIDE7XG4gICAgICBjb25zdCByYWRpdXNQeCA9IHBoYXNlICogdGhpcy5hcmVuYVJhZGl1c1B4O1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHBoYXNlKSAqIDAuMzg7XG4gICAgICByZy5saW5lU3R5bGUoMi4yLCAweDU0ZjJkNCwgYWxwaGEpO1xuICAgICAgcmcuc3Ryb2tlQ2lyY2xlKHRoaXMuY3gsIHRoaXMuY3ksIHJhZGl1c1B4KTtcbiAgICB9XG5cbiAgICAvLyAyLiBGWCBMYXllcjogY2FsaWJyYXRpb24gYmVhY29uLCBsaXZlIHByZXZpZXcgdHJhY2VyIGRvdCwgd2F0ZXIgZHJvcGxldHMsIHdpbmQgc3RyZWFrc1xuICAgIGNvbnN0IGZnID0gdGhpcy5meEdmeDtcbiAgICBmZy5jbGVhcigpO1xuXG4gICAgLy8gQ2FsaWJyYXRpb24gQmVhY29uIHB1bHNlXG4gICAgaWYgKHRoaXMubGV2ZWwuY2FsaWJyYXRpb24pIHtcbiAgICAgIGNvbnN0IGNhbCA9IHRoaXMubGV2ZWwuY2FsaWJyYXRpb247XG4gICAgICBjb25zdCB7IHN4LCBzeSB9ID0gY2FydGVzaWFuVG9TY3JlZW4oY2FsLngsIGNhbC55LCB0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnVuaXRQeCk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUpO1xuICAgICAgY29uc3QgY29sID0gdGhpcy5jYWxpYnJhdGVkID8gMHg1NGYyZDQgOiAweGY3Yzk2ZTtcbiAgICAgIGZnLmxpbmVTdHlsZSgyLCBjb2wsIDAuMzUgKyBwdWxzZSAqIDAuNTUpO1xuICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgMTAgKyBwdWxzZSAqIDgpO1xuICAgICAgZmcuZmlsbFN0eWxlKGNvbCwgMC45KTtcbiAgICAgIGZnLmZpbGxDaXJjbGUoc3gsIHN5LCA0LjUpO1xuICAgIH1cblxuICAgIC8vIExpdmUgUHJldmlldyBUcmFjZXIgRG90IChzaG93cyBob3cgdGhldGEgc3dlZXBzIHRoZSBjdXJ2ZSlcbiAgICBpZiAoIXRoaXMuc3ByYXlpbmcgJiYgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHIgPSBldmFsdWF0ZVBvbGFyUih0aGlzLmVxdWF0aW9uLCB0aGlzLnByZXZpZXdUcmFjZVBoYXNlKTtcbiAgICAgIGNvbnN0IHB0ID0gcG9sYXJUb0NhcnRlc2lhbihyLCB0aGlzLnByZXZpZXdUcmFjZVBoYXNlKTtcbiAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSBjYXJ0ZXNpYW5Ub1NjcmVlbihwdC54LCBwdC55LCB0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnVuaXRQeCk7XG4gICAgICBmZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTIpO1xuICAgICAgZmcuZmlsbENpcmNsZShzeCwgc3ksIDQuNSk7XG4gICAgICBmZy5saW5lU3R5bGUoMiwgMHg1NGYyZDQsIDAuNzUpO1xuICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgOC41KTtcbiAgICB9XG5cbiAgICAvLyBTdG9uZSBzcGxhc2ggd2FybmluZyByaW5nc1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdG9uZXMpIHtcbiAgICAgIGlmIChzdC53YXJuVGltZXIgPiAwKSB7XG4gICAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSBjYXJ0ZXNpYW5Ub1NjcmVlbihzdC54LCBzdC55LCB0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnVuaXRQeCk7XG4gICAgICAgIGNvbnN0IHAgPSAxIC0gc3Qud2FyblRpbWVyIC8gMC40NTtcbiAgICAgICAgZmcubGluZVN0eWxlKDIuNSwgMHhmZjZiNmIsICgxIC0gcCkgKiAwLjg1KTtcbiAgICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgdGhpcy51bml0UHggKiAoMC4yNCArIHAgKiAwLjI2KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gV2F0ZXIgZHJvcGxldHNcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kcm9wbGV0cykge1xuICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IGNhcnRlc2lhblRvU2NyZWVuKGQueCwgZC55LCB0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnVuaXRQeCk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBkLmxpZmUgLyBkLm1heExpZmUpO1xuICAgICAgZmcuZmlsbFN0eWxlKGQuaGl0U3RvbmUgPyAweGZmN2I3YiA6IGQuY29sb3IsIGFscGhhICogMC45Mik7XG4gICAgICBmZy5maWxsQ2lyY2xlKHN4LCBzeSwgZC5oaXRTdG9uZSA/IDQuMiA6IDMuNCk7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZWQgV2luZCBTdHJlYWtzXG4gICAgaWYgKHdpbmQuc3RyZW5ndGggPiAwLjAyKSB7XG4gICAgICBjb25zdCB3eCA9IE1hdGguY29zKHdpbmQuYW5nbGVSYWQpO1xuICAgICAgY29uc3Qgd3kgPSBNYXRoLnNpbih3aW5kLmFuZ2xlUmFkKTtcbiAgICAgIGNvbnN0IHN0cmVha0NvbCA9IHdpbmQuZ3VzdGluZyA/IDB4ZjdjOTZlIDogMHhhZWY3ZWI7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy53aW5kU3RyZWFrcykge1xuICAgICAgICBjb25zdCBzcGQgPSAoMS42ICsgd2luZC5zdHJlbmd0aCAqIDguNSkgKiBzLnNwZWVkO1xuICAgICAgICBzLnggKz0gd3ggKiBzcGQgKiBkdDtcbiAgICAgICAgcy55ICs9IHd5ICogc3BkICogZHQ7XG5cbiAgICAgICAgLy8gV3JhcCBpbnNpZGUgY2lyY3VsYXIgYXJlbmEgYm91bmRzXG4gICAgICAgIGlmIChzLnggKiBzLnggKyBzLnkgKiBzLnkgPiAoTUFYX0dSSURfUkFESVVTICsgMC42KSAqKiAyKSB7XG4gICAgICAgICAgY29uc3QgcGVycFggPSAtd3k7XG4gICAgICAgICAgY29uc3QgcGVycFkgPSB3eDtcbiAgICAgICAgICBjb25zdCBzcHJlYWQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBNQVhfR1JJRF9SQURJVVMgKiAxLjc1O1xuICAgICAgICAgIHMueCA9IC13eCAqIE1BWF9HUklEX1JBRElVUyArIHBlcnBYICogc3ByZWFkO1xuICAgICAgICAgIHMueSA9IC13eSAqIE1BWF9HUklEX1JBRElVUyArIHBlcnBZICogc3ByZWFkO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgcDAgPSBjYXJ0ZXNpYW5Ub1NjcmVlbihzLngsIHMueSwgdGhpcy5jeCwgdGhpcy5jeSwgdGhpcy51bml0UHgpO1xuICAgICAgICBjb25zdCBwMSA9IGNhcnRlc2lhblRvU2NyZWVuKFxuICAgICAgICAgIHMueCArIHd4ICogcy5sZW4gKiAod2luZC5ndXN0aW5nID8gMS41IDogMC45KSxcbiAgICAgICAgICBzLnkgKyB3eSAqIHMubGVuICogKHdpbmQuZ3VzdGluZyA/IDEuNSA6IDAuOSksXG4gICAgICAgICAgdGhpcy5jeCxcbiAgICAgICAgICB0aGlzLmN5LFxuICAgICAgICAgIHRoaXMudW5pdFB4XG4gICAgICAgICk7XG4gICAgICAgIGZnLmxpbmVTdHlsZSh3aW5kLmd1c3RpbmcgPyAyIDogMS4zLCBzdHJlYWtDb2wsIHMuYWxwaGEgKiAod2luZC5ndXN0aW5nID8gMS4xNSA6IDAuNjUpKTtcbiAgICAgICAgZmcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGZnLm1vdmVUbyhwMC5zeCwgcDAuc3kpO1xuICAgICAgICBmZy5saW5lVG8ocDEuc3gsIHAxLnN5KTtcbiAgICAgICAgZmcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW1pdFRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25UZWxlbWV0cnkodGhpcy5nZXRUZWxlbWV0cnkoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFBvbGFyRXF1YXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfR1JJRF9SQURJVVMgPSA0LjI7XG5cbi8qKlxuICogRXZhbHVhdGVzIHNpZ25lZCBwb2xhciByYWRpdXMgcih0aGV0YSkgZm9yIHRoZSBnaXZlbiBwb2xhciBlcXVhdGlvbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlUG9sYXJSKGVxOiBQb2xhckVxdWF0aW9uLCB0aGV0YVJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKGVxLmZhbWlseSA9PT0gJ3Jvc2UnKSB7XG4gICAgY29uc3QgdHJpZ1ZhbCA9IGVxLnRyaWcgPT09ICdjb3MnXG4gICAgICA/IE1hdGguY29zKGVxLm4gKiB0aGV0YVJhZClcbiAgICAgIDogTWF0aC5zaW4oZXEubiAqIHRoZXRhUmFkKTtcbiAgICByZXR1cm4gZXEuYSAqIHRyaWdWYWw7XG4gIH1cbiAgY29uc3QgdHJpZ1ZhbCA9IGVxLnRyaWcgPT09ICdjb3MnXG4gICAgPyBNYXRoLmNvcyh0aGV0YVJhZClcbiAgICA6IE1hdGguc2luKHRoZXRhUmFkKTtcbiAgcmV0dXJuIGVxLmEgKyBlcS5iICogdHJpZ1ZhbDtcbn1cblxuLyoqXG4gKiBDb252ZXJ0cyBwb2xhciAociwgdGhldGEpIHRvIG1hdGhlbWF0aWNhbCBDYXJ0ZXNpYW4gKHgsIHkpIHdoZXJlICt4IGlzIHJpZ2h0LCAreSBpcyB1cC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBvbGFyVG9DYXJ0ZXNpYW4ocjogbnVtYmVyLCB0aGV0YVJhZDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgcmV0dXJuIHtcbiAgICB4OiByICogTWF0aC5jb3ModGhldGFSYWQpLFxuICAgIHk6IHIgKiBNYXRoLnNpbih0aGV0YVJhZCksXG4gIH07XG59XG5cbi8qKlxuICogQ29udmVydHMgbWF0aGVtYXRpY2FsIENhcnRlc2lhbiAoeCwgeSkgdG8gc2NyZWVuIHBpeGVsIGNvb3JkaW5hdGVzIGFyb3VuZCAoY3gsIGN5KS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNhcnRlc2lhblRvU2NyZWVuKFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgdW5pdFB4OiBudW1iZXJcbik6IHsgc3g6IG51bWJlcjsgc3k6IG51bWJlciB9IHtcbiAgcmV0dXJuIHtcbiAgICBzeDogY3ggKyB4ICogdW5pdFB4LFxuICAgIHN5OiBjeSAtIHkgKiB1bml0UHgsXG4gIH07XG59XG5cbi8qKlxuICogRm9ybWF0cyB0aGUgcG9sYXIgZXF1YXRpb24gY2xlYW5seSBmb3IgdGhlIEhVRCBjb25zb2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RXF1YXRpb24oZXE6IFBvbGFyRXF1YXRpb24pOiBzdHJpbmcge1xuICBjb25zdCBhU3RyID0gZXEuYS50b0ZpeGVkKDEpO1xuICBpZiAoZXEuZmFtaWx5ID09PSAncm9zZScpIHtcbiAgICBjb25zdCBuUGFydCA9IGVxLm4gPT09IDEgPyAnXHUwM0I4JyA6IGAke2VxLm59XHUwM0I4YDtcbiAgICByZXR1cm4gYHIgPSAke2FTdHJ9IFx1MDBCNyAke2VxLnRyaWd9KCR7blBhcnR9KWA7XG4gIH1cbiAgY29uc3QgYlN0ciA9IGVxLmIudG9GaXhlZCgxKTtcbiAgcmV0dXJuIGByID0gJHthU3RyfSArICR7YlN0cn0gXHUwMEI3ICR7ZXEudHJpZ30oXHUwM0I4KWA7XG59XG5cbi8qKlxuICogUmV0dXJucyBhIGNvbmNpc2UgbWF0aGVtYXRpY2FsIGluc2lnaHQgZXhwbGFpbmluZyB0aGUgYWN0aXZlIHBvbGFyIGN1cnZlJ3MgZ2VvbWV0cnkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRQb2xhckluc2lnaHQoZXE6IFBvbGFyRXF1YXRpb24pOiBzdHJpbmcge1xuICBpZiAoZXEuZmFtaWx5ID09PSAncm9zZScpIHtcbiAgICBpZiAoZXEubiA9PT0gMSkge1xuICAgICAgcmV0dXJuIGBuID0gMSBcdTIxOTIgc2luZ2xlIGNpcmNsZSBvZiBkaWFtZXRlciAke2VxLmEudG9GaXhlZCgxKX1gO1xuICAgIH1cbiAgICBpZiAoZXEubiAlIDIgPT09IDEpIHtcbiAgICAgIHJldHVybiBgT2RkIG4gPSAke2VxLm59IFx1MjE5MiAke2VxLm59IHBldGFscyAocmV0cmFjZXMgb24gXHUwM0MwLi4yXHUwM0MwKWA7XG4gICAgfVxuICAgIHJldHVybiBgRXZlbiBuID0gJHtlcS5ufSBcdTIxOTIgMm4gPSAke2VxLm4gKiAyfSBzeW1tZXRyaWNhbCBwZXRhbHNgO1xuICB9XG4gIGNvbnN0IGRpZmYgPSBNYXRoLmFicyhlcS5hIC0gZXEuYik7XG4gIGlmIChkaWZmIDwgMC4wOCkge1xuICAgIHJldHVybiAnYSA9IGIgXHUyMTkyIENhcmRpb2lkIChoZWFydC1zaGFwZWQgY3VzcCBhdCBvcmlnaW4pJztcbiAgfVxuICBpZiAoZXEuYSA8IGVxLmIpIHtcbiAgICByZXR1cm4gJ2EgPCBiIFx1MjE5MiBJbm5lci1Mb29wIExpbWFjb24gKG5lZ2F0aXZlIHIgdHJhY2VzIGlubmVyIGxvb3ApJztcbiAgfVxuICBpZiAoZXEuYSA8IDIgKiBlcS5iKSB7XG4gICAgcmV0dXJuICdiIDwgYSA8IDJiIFx1MjE5MiBEaW1wbGVkIExpbWFjb24nO1xuICB9XG4gIHJldHVybiAnYSBcdTIyNjUgMmIgXHUyMTkyIENvbnZleCBMaW1hY29uJztcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgZXZlbmx5IHNwYWNlZCBmbG93ZXJiZWQgbm9kZSBwb3NpdGlvbnMgaW4gbWF0aCBDYXJ0ZXNpYW4gKHgsIHkpIGFsb25nIHRoZSB0YXJnZXQgY3VydmUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVGbG93ZXJOb2RlcyhlcTogUG9sYXJFcXVhdGlvbik6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgdGhldGE6IG51bWJlciB9PiB7XG4gIGNvbnN0IG5vZGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHRoZXRhOiBudW1iZXIgfT4gPSBbXTtcbiAgY29uc3QgbWF4VGhldGEgPSBlcS5mYW1pbHkgPT09ICdyb3NlJyAmJiBlcS5uICUgMiA9PT0gMSA/IE1hdGguUEkgOiBNYXRoLlBJICogMjtcbiAgY29uc3QgcmF3U3RlcHMgPSBlcS5mYW1pbHkgPT09ICdyb3NlJyA/IE1hdGgubWF4KDI0MCwgZXEubiAqIDkwKSA6IDI4MDtcbiAgY29uc3QgbWluRGlzdCA9IGVxLmZhbWlseSA9PT0gJ3Jvc2UnICYmIGVxLm4gPj0gNCA/IDAuNTYgOiAwLjYyO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcmF3U3RlcHM7IGkrKykge1xuICAgIGNvbnN0IHRoZXRhID0gKGkgLyByYXdTdGVwcykgKiBtYXhUaGV0YTtcbiAgICBjb25zdCByID0gZXZhbHVhdGVQb2xhclIoZXEsIHRoZXRhKTtcbiAgICBjb25zdCBhYnNSID0gTWF0aC5hYnMocik7XG4gICAgLy8gU2tpcCBodWIgY2VudGVyIHdoZXJlIHRoZSByb2JvdGljIHNwcmlua2xlciBzaXRzXG4gICAgaWYgKGFic1IgPCAwLjcyKSBjb250aW51ZTtcbiAgICBjb25zdCBwdCA9IHBvbGFyVG9DYXJ0ZXNpYW4ociwgdGhldGEpO1xuICAgIGxldCB0b29DbG9zZSA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgZXhpc3Rpbmcgb2Ygbm9kZXMpIHtcbiAgICAgIGNvbnN0IGR4ID0gZXhpc3RpbmcueCAtIHB0Lng7XG4gICAgICBjb25zdCBkeSA9IGV4aXN0aW5nLnkgLSBwdC55O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDwgbWluRGlzdCAqIG1pbkRpc3QpIHtcbiAgICAgICAgdG9vQ2xvc2UgPSB0cnVlO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCF0b29DbG9zZSkge1xuICAgICAgbm9kZXMucHVzaCh7IHg6IHB0LngsIHk6IHB0LnksIHIsIHRoZXRhIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gbm9kZXM7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgbWluaW11bSBkaXN0YW5jZSBmcm9tIENhcnRlc2lhbiBwb2ludCAocHgsIHB5KSB0byB0aGUgdGFyZ2V0IHBvbGFyIGN1cnZlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZGlzdGFuY2VUb0N1cnZlKGVxOiBQb2xhckVxdWF0aW9uLCBweDogbnVtYmVyLCBweTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3Qgc2FtcGxlcyA9IDI0MDtcbiAgbGV0IGJlc3RTcSA9IEluZmluaXR5O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXM7IGkrKykge1xuICAgIGNvbnN0IHRoZXRhID0gKGkgLyBzYW1wbGVzKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHIgPSBldmFsdWF0ZVBvbGFyUihlcSwgdGhldGEpO1xuICAgIGNvbnN0IHB0ID0gcG9sYXJUb0NhcnRlc2lhbihyLCB0aGV0YSk7XG4gICAgY29uc3QgZHggPSBwdC54IC0gcHg7XG4gICAgY29uc3QgZHkgPSBwdC55IC0gcHk7XG4gICAgY29uc3QgZFNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgaWYgKGRTcSA8IGJlc3RTcSkgYmVzdFNxID0gZFNxO1xuICB9XG4gIHJldHVybiBNYXRoLnNxcnQoYmVzdFNxKTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgZm9yYmlkZGVuIHN0b25lIHdhbGt3YXkgcGF2ZXIgcG9zaXRpb25zIGluIHRoZSBjb3JyaWRvcnMgYmV0d2VlbiBwZXRhbHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVN0b25lV2Fsa3dheXMoZXE6IFBvbGFyRXF1YXRpb24pOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbmdsZVJhZDogbnVtYmVyIH0+IHtcbiAgY29uc3Qgc3RvbmVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbmdsZVJhZDogbnVtYmVyIH0+ID0gW107XG4gIGNvbnN0IG1pbkNsZWFyYW5jZUZyb21DdXJ2ZSA9IGVxLmZhbWlseSA9PT0gJ3Jvc2UnICYmIGVxLm4gPj0gNCA/IDAuNjQgOiAwLjc4O1xuICBjb25zdCBtaW5TdG9uZVNwYWNpbmcgPSAwLjY4O1xuXG4gIC8vIENhbmRpZGF0ZSByaW5ncyBhbmQgYW5ndWxhciBzcG9rZXNcbiAgY29uc3QgcmFkaWkgPSBbMS40NSwgMi4yLCAyLjk1LCAzLjY1XTtcbiAgY29uc3Qgc3Bva2VDb3VudCA9IGVxLmZhbWlseSA9PT0gJ3Jvc2UnID8gTWF0aC5tYXgoMTIsIGVxLm4gKiA0KSA6IDE2O1xuXG4gIGZvciAobGV0IHMgPSAwOyBzIDwgc3Bva2VDb3VudDsgcysrKSB7XG4gICAgY29uc3QgYW5nbGUgPSAocyAvIHNwb2tlQ291bnQpICogTWF0aC5QSSAqIDI7XG4gICAgZm9yIChjb25zdCByIG9mIHJhZGlpKSB7XG4gICAgICBjb25zdCB4ID0gciAqIE1hdGguY29zKGFuZ2xlKTtcbiAgICAgIGNvbnN0IHkgPSByICogTWF0aC5zaW4oYW5nbGUpO1xuICAgICAgaWYgKGRpc3RhbmNlVG9DdXJ2ZShlcSwgeCwgeSkgPCBtaW5DbGVhcmFuY2VGcm9tQ3VydmUpIGNvbnRpbnVlO1xuXG4gICAgICBsZXQgb3ZlcmxhcHMgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3Qgc3Qgb2Ygc3RvbmVzKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gc3QueCAtIHg7XG4gICAgICAgIGNvbnN0IGR5ID0gc3QueSAtIHk7XG4gICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8IG1pblN0b25lU3BhY2luZyAqIG1pblN0b25lU3BhY2luZykge1xuICAgICAgICAgIG92ZXJsYXBzID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFvdmVybGFwcykge1xuICAgICAgICBzdG9uZXMucHVzaCh7IHgsIHksIGFuZ2xlUmFkOiBhbmdsZSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gc3RvbmVzO1xufVxuIiwgImltcG9ydCB7IEdBUkRFTl9MRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgZm9ybWF0RXF1YXRpb24sIGdldFBvbGFySW5zaWdodCB9IGZyb20gJy4uL21hdGgvcG9sYXInO1xuaW1wb3J0IHR5cGUgeyBHYXJkZW5MZXZlbCwgUG9sYXJFcXVhdGlvbiwgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNjZW5lVGVsZW1ldHJ5IH0gZnJvbSAnLi4vc2NlbmVzL0dhcmRlblNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FyZGVuQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQWN0aW9ucyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvbkVxdWF0aW9uQ2hhbmdlOiAocGFydGlhbDogUGFydGlhbDxQb2xhckVxdWF0aW9uPikgPT4gdm9pZDtcbiAgb25JcnJpZ2F0ZTogKCkgPT4gdm9pZDtcbiAgb25SZXNldDogKCkgPT4gdm9pZDtcbiAgb25DYWxpYnJhdGVDb3JyZWN0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdExldmVsOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGFjdGlvbnM6IEh1ZEFjdGlvbnM7XG4gIHByaXZhdGUgYXVkaW86IEdhcmRlbkF1ZGlvO1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgY29tcGxldGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc2VsZWN0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWxlY3Qtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgcHJpdmF0ZSBwbGF5TGF5b3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktbGF5b3V0JykhO1xuXG4gIC8vIFRvcCBIVUQgZWxlbWVudHNcbiAgcHJpdmF0ZSBodWRMZXZlbE51bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbnVtJykhO1xuICBwcml2YXRlIGh1ZExldmVsTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbmFtZScpITtcbiAgcHJpdmF0ZSBodWRCbG9vbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmxvb20nKSE7XG4gIHByaXZhdGUgaHVkRWZmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lZmYnKSE7XG4gIHByaXZhdGUgaHVkVGltZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZScpITtcbiAgcHJpdmF0ZSBodWRXaW5kQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2luZC1jYXJkJykhO1xuICBwcml2YXRlIGh1ZFdpbmRBcnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2luZC1hcnJvdycpITtcbiAgcHJpdmF0ZSBodWRXaW5kTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdpbmQtbGFiZWwnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdhcmRlbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdhcmRlbnMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBDb25zb2xlIGNvbnRyb2xzXG4gIHByaXZhdGUgZXFEaXNwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLWRpc3BsYXknKSE7XG4gIHByaXZhdGUgaW5zaWdodFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zaWdodC1waWxsJykhO1xuICBwcml2YXRlIGNhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsaWJyYXRpb24tY2FyZCcpITtcbiAgcHJpdmF0ZSBjYWxTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBjYWxQcm9tcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsLXByb21wdCcpITtcbiAgcHJpdmF0ZSBjYWxPcHRpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbC1vcHRpb25zJykhO1xuXG4gIHByaXZhdGUgYnRuVHlwZVJvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR5cGUtcm9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR5cGVMaW1hY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10eXBlLWxpbWFjb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjdXJ2ZVR5cGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1cnZlLXR5cGUtaGludCcpITtcbiAgcHJpdmF0ZSBidG5UcmlnQ29zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10cmlnLWNvcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRyaWdTaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRyaWctc2luJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHJpZ0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJpZy1oaW50JykhO1xuXG4gIHByaXZhdGUgbGFiZWxBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYmVsLWEnKSE7XG4gIHByaXZhdGUgdmFsQSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYScpITtcbiAgcHJpdmF0ZSBzbGlkZXJBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByb3dOID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jvdy1uJykhO1xuICBwcml2YXRlIHZhbE4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLW4nKSE7XG4gIHByaXZhdGUgc2xpZGVyTiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItbicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcm93QiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3ctYicpITtcbiAgcHJpdmF0ZSB2YWxCID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1iJykhO1xuICBwcml2YXRlIHNsaWRlckIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuSXJyaWdhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWlycmlnYXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gQ29tcGxldGUgbW9kYWxcbiAgcHJpdmF0ZSBjb21wbGV0ZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXRpdGxlJykhO1xuICBwcml2YXRlIHJlc0Jsb29tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1ibG9vbScpITtcbiAgcHJpdmF0ZSByZXNFZmYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWVmZicpITtcbiAgcHJpdmF0ZSByZXNUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy10aW1lJykhO1xuICBwcml2YXRlIHJlc0Rpc2NvdmVyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtZGlzY292ZXJ5JykhO1xuICBwcml2YXRlIHN0YXJFbHMgPSBbXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXItMScpISxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rhci0yJykhLFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFyLTMnKSEsXG4gIF07XG4gIHByaXZhdGUgYnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbHMtZ3JpZCcpITtcblxuICBwcml2YXRlIGN1cnJlbnRMZXZlbDogR2FyZGVuTGV2ZWwgPSBHQVJERU5fTEVWRUxTWzBdO1xuICBwcml2YXRlIGN1cnJlbnRFcTogUG9sYXJFcXVhdGlvbiA9IHN0cnVjdHVyZWRDbG9uZShHQVJERU5fTEVWRUxTWzBdLmluaXRpYWxFcXVhdGlvbik7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogSHVkQWN0aW9ucywgYXVkaW86IEdhcmRlbkF1ZGlvKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2FyZGVucy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNlbGVjdE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXNlbGVjdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNlbGVjdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBDdXJ2ZSB0eXBlIHRvZ2dsZXNcbiAgICB0aGlzLmJ0blR5cGVSb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkVxdWF0aW9uQ2hhbmdlKHsgZmFtaWx5OiAncm9zZScgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5UeXBlTGltYWNvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blR5cGVMaW1hY29uLmRpc2FibGVkKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uRXF1YXRpb25DaGFuZ2UoeyBmYW1pbHk6ICdsaW1hY29uJyB9KTtcbiAgICB9KTtcblxuICAgIC8vIFRyaWcgdG9nZ2xlc1xuICAgIHRoaXMuYnRuVHJpZ0Nvcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25FcXVhdGlvbkNoYW5nZSh7IHRyaWc6ICdjb3MnIH0pO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuVHJpZ1Npbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blRyaWdTaW4uZGlzYWJsZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25FcXVhdGlvbkNoYW5nZSh7IHRyaWc6ICdzaW4nIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gU2xpZGVycyAmIHN0ZXBwZXJzXG4gICAgdGhpcy5zbGlkZXJBLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uRXF1YXRpb25DaGFuZ2UoeyBhOiBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyQS52YWx1ZSkgfSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYy1hJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkVxdWF0aW9uQ2hhbmdlKHsgYTogKyh0aGlzLmN1cnJlbnRFcS5hIC0gMC4yKS50b0ZpeGVkKDEpIH0pO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmMtYScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25FcXVhdGlvbkNoYW5nZSh7IGE6ICsodGhpcy5jdXJyZW50RXEuYSArIDAuMikudG9GaXhlZCgxKSB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyTi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25FcXVhdGlvbkNoYW5nZSh7IG46IHBhcnNlSW50KHRoaXMuc2xpZGVyTi52YWx1ZSwgMTApIH0pO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWMtbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25FcXVhdGlvbkNoYW5nZSh7IG46IHRoaXMuY3VycmVudEVxLm4gLSAxIH0pO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmMtbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25FcXVhdGlvbkNoYW5nZSh7IG46IHRoaXMuY3VycmVudEVxLm4gKyAxIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJCLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uRXF1YXRpb25DaGFuZ2UoeyBiOiBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyQi52YWx1ZSkgfSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYy1iJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkVxdWF0aW9uQ2hhbmdlKHsgYjogKyh0aGlzLmN1cnJlbnRFcS5iIC0gMC4yKS50b0ZpeGVkKDEpIH0pO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmMtYicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25FcXVhdGlvbkNoYW5nZSh7IGI6ICsodGhpcy5jdXJyZW50RXEuYiArIDAuMikudG9GaXhlZCgxKSB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSXJyaWdhdGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uSXJyaWdhdGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uUmVzZXQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uUmVwbGF5TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uTmV4dExldmVsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucGxheUxheW91dC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNlbGVjdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1BsYXlpbmcoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZWxlY3RPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucGxheUxheW91dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNdXRlQnV0dG9uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3IE11dGVkJyA6ICdcdUQ4M0RcdUREMEEgU291bmQnO1xuICB9XG5cbiAgcHVibGljIHN5bmNMZXZlbChsZXZlbDogR2FyZGVuTGV2ZWwsIGVxOiBQb2xhckVxdWF0aW9uLCBzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudExldmVsID0gbGV2ZWw7XG4gICAgdGhpcy5odWRMZXZlbE51bS50ZXh0Q29udGVudCA9IGBHQVJERU4gJHtsZXZlbC5pZH0gLyAke0dBUkRFTl9MRVZFTFMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRMZXZlbE5hbWUudGV4dENvbnRlbnQgPSBsZXZlbC5uYW1lO1xuXG4gICAgdGhpcy5idG5UeXBlTGltYWNvbi5kaXNhYmxlZCA9ICFsZXZlbC5hbGxvd0xpbWFjb247XG4gICAgdGhpcy5idG5UcmlnU2luLmRpc2FibGVkID0gIWxldmVsLmFsbG93VHJpZ1N3aXRjaDtcblxuICAgIC8vIFJlbmRlciBDYWxpYnJhdGlvbiBDaGFsbGVuZ2UgaWYgcHJlc2VudCBvbiB0aGlzIGxldmVsXG4gICAgaWYgKGxldmVsLmNhbGlicmF0aW9uKSB7XG4gICAgICBjb25zdCBjYWwgPSBsZXZlbC5jYWxpYnJhdGlvbjtcbiAgICAgIHRoaXMuY2FsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nLCAnY2FsaWJyYXRlZCcpO1xuICAgICAgdGhpcy5jYWxTdGF0dXMudGV4dENvbnRlbnQgPSAnKzYlIEVGRklDSUVOQ1knO1xuICAgICAgdGhpcy5jYWxQcm9tcHQuaW5uZXJIVE1MID0gYENvbnZlcnQgYmVhY29uIDxjb2RlPigke2NhbC54fSwgJHtjYWwueX0pPC9jb2RlPiB0byBQb2xhciA8Y29kZT4ociwgXHUwM0I4KTwvY29kZT46YDtcbiAgICAgIHRoaXMuY2FsT3B0aW9ucy5pbm5lckhUTUwgPSAnJztcblxuICAgICAgY2FsLm9wdGlvbnMuZm9yRWFjaCgob3B0KSA9PiB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2NhbC1vcHQtYnRuJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gb3B0LmxhYmVsO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKG9wdC5pc0NvcnJlY3QpIHtcbiAgICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICAgICAgICB0aGlzLmNhbENhcmQuY2xhc3NMaXN0LmFkZCgnY2FsaWJyYXRlZCcpO1xuICAgICAgICAgICAgdGhpcy5jYWxTdGF0dXMudGV4dENvbnRlbnQgPSAnXHUyNzEzIExPQ0tFRCc7XG4gICAgICAgICAgICB0aGlzLmNhbFByb21wdC50ZXh0Q29udGVudCA9IGNhbC5oaW50O1xuICAgICAgICAgICAgdGhpcy5jYWxPcHRpb25zLnF1ZXJ5U2VsZWN0b3JBbGwoJ2J1dHRvbicpLmZvckVhY2goKGIpID0+IHtcbiAgICAgICAgICAgICAgKGIgYXMgSFRNTEJ1dHRvbkVsZW1lbnQpLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgdGhpcy5hY3Rpb25zLm9uQ2FsaWJyYXRlQ29ycmVjdCgpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTdG9uZVNwbGFzaCgpO1xuICAgICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nJyk7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCd3cm9uZycpLCA0NTApO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuY2FsT3B0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNFcXVhdGlvbihlcSk7XG4gICAgdGhpcy5yZW5kZXJMZXZlbFNlbGVjdChzYXZlLCBsZXZlbC5pZCAtIDEpO1xuICB9XG5cbiAgcHVibGljIHN5bmNFcXVhdGlvbihlcTogUG9sYXJFcXVhdGlvbik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudEVxID0geyAuLi5lcSB9O1xuICAgIHRoaXMuZXFEaXNwbGF5LnRleHRDb250ZW50ID0gZm9ybWF0RXF1YXRpb24oZXEpO1xuICAgIHRoaXMuaW5zaWdodFBpbGwudGV4dENvbnRlbnQgPSBnZXRQb2xhckluc2lnaHQoZXEpO1xuXG4gICAgY29uc3QgaXNSb3NlID0gZXEuZmFtaWx5ID09PSAncm9zZSc7XG4gICAgdGhpcy5idG5UeXBlUm9zZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpc1Jvc2UpO1xuICAgIHRoaXMuYnRuVHlwZUxpbWFjb24uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIWlzUm9zZSk7XG4gICAgdGhpcy5jdXJ2ZVR5cGVIaW50LnRleHRDb250ZW50ID0gaXNSb3NlID8gJ1BvbGFyIFJvc2UnIDogJ0NhcmRpb2lkIC8gTGltYWNvbic7XG5cbiAgICB0aGlzLmJ0blRyaWdDb3MuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgZXEudHJpZyA9PT0gJ2NvcycpO1xuICAgIHRoaXMuYnRuVHJpZ1Npbi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBlcS50cmlnID09PSAnc2luJyk7XG4gICAgdGhpcy50cmlnSGludC50ZXh0Q29udGVudCA9IGVxLnRyaWcgPT09ICdjb3MnID8gJ0FsaWduZWQgdG8gMFx1MDBCMCAoeC1heGlzKScgOiAnUm90YXRlZCB0byA5MFx1MDBCMCAoeS1heGlzKSc7XG5cbiAgICB0aGlzLmxhYmVsQS50ZXh0Q29udGVudCA9IGlzUm9zZSA/ICdQZXRhbCBMZW5ndGggKGEpJyA6ICdCYXNlIFJhZGl1cyAoYSknO1xuICAgIHRoaXMudmFsQS50ZXh0Q29udGVudCA9IGVxLmEudG9GaXhlZCgxKTtcbiAgICB0aGlzLnNsaWRlckEudmFsdWUgPSBlcS5hLnRvRml4ZWQoMSk7XG5cbiAgICB0aGlzLnJvd04uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUm9zZSk7XG4gICAgdGhpcy5yb3dCLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzUm9zZSk7XG5cbiAgICB0aGlzLnZhbE4udGV4dENvbnRlbnQgPSBTdHJpbmcoZXEubik7XG4gICAgdGhpcy5zbGlkZXJOLnZhbHVlID0gU3RyaW5nKGVxLm4pO1xuICAgIHRoaXMudmFsQi50ZXh0Q29udGVudCA9IGVxLmIudG9GaXhlZCgxKTtcbiAgICB0aGlzLnNsaWRlckIudmFsdWUgPSBlcS5iLnRvRml4ZWQoMSk7XG4gIH1cblxuICBwdWJsaWMgc3luY1RlbGVtZXRyeSh0OiBTY2VuZVRlbGVtZXRyeSk6IHZvaWQge1xuICAgIHRoaXMuaHVkQmxvb20udGV4dENvbnRlbnQgPSBgJHt0LmJsb29tUGVyY2VudH0lYDtcbiAgICB0aGlzLmh1ZEJsb29tLmNsYXNzTmFtZSA9IGBzdGF0LXZhbHVlICR7dC5ibG9vbVBlcmNlbnQgPj0gODUgPyAnZ29vZCcgOiAnJ31gO1xuXG4gICAgdGhpcy5odWRFZmYudGV4dENvbnRlbnQgPSBgJHt0LmVmZmljaWVuY3lQZXJjZW50fSVgO1xuICAgIHRoaXMuaHVkRWZmLmNsYXNzTmFtZSA9IGBzdGF0LXZhbHVlICR7XG4gICAgICB0LmVmZmljaWVuY3lQZXJjZW50ID49IDg1ID8gJ2dvb2QnIDogdC5lZmZpY2llbmN5UGVyY2VudCA+PSA2NSA/ICd3YXJuJyA6ICdiYWQnXG4gICAgfWA7XG5cbiAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcih0LmVsYXBzZWRTZWMgLyA2MCk7XG4gICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3IodC5lbGFwc2VkU2VjICUgNjApO1xuICAgIHRoaXMuaHVkVGltZS50ZXh0Q29udGVudCA9IGAke21pbnN9OiR7c2Vjcy50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcblxuICAgIC8vIFdpbmQgY29tcGFzcyAmIGd1c3QgYmFkZ2VcbiAgICBpZiAodC53aW5kU3RyZW5ndGggPD0gMC4wMSkge1xuICAgICAgdGhpcy5odWRXaW5kTGFiZWwudGV4dENvbnRlbnQgPSAnQ0FMTSc7XG4gICAgICB0aGlzLmh1ZFdpbmRDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2d1c3RpbmcnKTtcbiAgICAgIHRoaXMuaHVkV2luZEFycm93LnN0eWxlLnRyYW5zZm9ybSA9ICdyb3RhdGUoMGRlZyknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFdpbmRMYWJlbC50ZXh0Q29udGVudCA9IHQud2luZEd1c3RpbmcgPyAnR1VTVElORyEnIDogJ0JSRUVaRSc7XG4gICAgICB0aGlzLmh1ZFdpbmRDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2d1c3RpbmcnLCB0LndpbmRHdXN0aW5nKTtcbiAgICAgIC8vIENTUyByb3RhdGUgaXMgY2xvY2t3aXNlLCBtYXRoIGFuZ2xlIGlzIGNvdW50ZXItY2xvY2t3aXNlXG4gICAgICB0aGlzLmh1ZFdpbmRBcnJvdy5zdHlsZS50cmFuc2Zvcm0gPSBgcm90YXRlKCR7LU1hdGgucm91bmQodC53aW5kQW5nbGVEZWcpfWRlZylgO1xuICAgIH1cblxuICAgIHRoaXMuYnRuSXJyaWdhdGUudGV4dENvbnRlbnQgPSB0LnNwcmF5aW5nID8gJ1x1MjVBMCBTdG9wIFNwcmF5JyA6ICdcdTI1QjYgSXJyaWdhdGUnO1xuICAgIHRoaXMuYnRuSXJyaWdhdGUuY2xhc3NMaXN0LnRvZ2dsZSgnc3ByYXlpbmcnLCB0LnNwcmF5aW5nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93TGV2ZWxDb21wbGV0ZSh0OiBTY2VuZVRlbGVtZXRyeSwgbGV2ZWw6IEdhcmRlbkxldmVsLCBzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuY29tcGxldGVUaXRsZS50ZXh0Q29udGVudCA9IGxldmVsLm5hbWU7XG4gICAgdGhpcy5yZXNCbG9vbS50ZXh0Q29udGVudCA9IGAke3QuYmxvb21QZXJjZW50fSVgO1xuICAgIHRoaXMucmVzRWZmLnRleHRDb250ZW50ID0gYCR7dC5lZmZpY2llbmN5UGVyY2VudH0lYDtcbiAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcih0LmVsYXBzZWRTZWMgLyA2MCk7XG4gICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3IodC5lbGFwc2VkU2VjICUgNjApO1xuICAgIHRoaXMucmVzVGltZS50ZXh0Q29udGVudCA9IGAke21pbnN9OiR7c2Vjcy50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbiAgICB0aGlzLnJlc0Rpc2NvdmVyeS5pbm5lckhUTUwgPSBgPHN0cm9uZz5Qb2xhciBJbnNpZ2h0Ojwvc3Ryb25nPiAke2xldmVsLmRpc2NvdmVyeU5vdGV9YDtcblxuICAgIGNvbnN0IGlzTGFzdCA9IGxldmVsLmlkID49IEdBUkRFTl9MRVZFTFMubGVuZ3RoO1xuICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID0gaXNMYXN0ID8gJ1JlcGxheSBDb25zZXJ2YXRvcnkgXHUyMUJBJyA6ICdOZXh0IEdhcmRlbiBcdTIxOTInO1xuXG4gICAgdGhpcy5zdGFyRWxzLmZvckVhY2goKGVsLCBpZHgpID0+IHtcbiAgICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2Vhcm5lZCcpO1xuICAgICAgaWYgKGlkeCA8IHQuc3RhcnNFYXJuZWQpIHtcbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgZWwuY2xhc3NMaXN0LmFkZCgnZWFybmVkJyk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U3RhcihpZHgpO1xuICAgICAgICB9LCAxODAgKyBpZHggKiAyMjApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5yZW5kZXJMZXZlbFNlbGVjdChzYXZlLCBsZXZlbC5pZCAtIDEpO1xuICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlckxldmVsU2VsZWN0KHNhdmU6IFNhdmVEYXRhLCBhY3RpdmVJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbHNHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIEdBUkRFTl9MRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHByb2cgPSBzYXZlLmxldmVsc1tsdmwuaWRdO1xuICAgICAgY29uc3Qgc3RhcnMgPSBwcm9nPy5zdGFycyA/PyAwO1xuICAgICAgY29uc3Qgc3RhclRleHQgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG5cbiAgICAgIGNvbnN0IHRpbGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHRpbGUudHlwZSA9ICdidXR0b24nO1xuICAgICAgdGlsZS5jbGFzc05hbWUgPSBgbGV2ZWwtdGlsZSR7aWR4ID09PSBhY3RpdmVJbmRleCA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICB0aWxlLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLXRpbGUtdG9wXCI+XG4gICAgICAgICAgPHNwYW4+R0FSREVOICR7bHZsLmlkfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImxldmVsLXRpbGUtc3RhcnNcIj4ke3N0YXJUZXh0fTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC10aWxlLW5hbWVcIj4ke2x2bC5uYW1lfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtdGlsZS1lcVwiPiR7bHZsLnN1YnRpdGxlfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRpbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uU2VsZWN0TGV2ZWwoaWR4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5sZXZlbHNHcmlkLmFwcGVuZENoaWxkKHRpbGUpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAncG9sYXJfcm9zZV9nYXJkZW5fc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjdXJyZW50TGV2ZWxJbmRleDogMCxcbiAgdG90YWxTY29yZTogMCxcbiAgbGV2ZWxzOiB7fSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkR2FyZGVuU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjdXJyZW50TGV2ZWxJbmRleDogTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50TGV2ZWxJbmRleClcbiAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNywgTnVtYmVyKHJhdy5jdXJyZW50TGV2ZWxJbmRleCkpKVxuICAgICAgOiAwLFxuICAgIHRvdGFsU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LnRvdGFsU2NvcmUpKSA6IDAsXG4gICAgbGV2ZWxzOiByYXcubGV2ZWxzICYmIHR5cGVvZiByYXcubGV2ZWxzID09PSAnb2JqZWN0JyA/IHsgLi4ucmF3LmxldmVscyB9IDoge30sXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0R2FyZGVuU2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEdhcmRlbkF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBnZXRTbmFwc2hvdCgpLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAga2V5OiBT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QixjQUFjLENBQUMsRUFBRSxlQUFlO0FBQUEsUUFDMUQsUUFBUSxFQUFFLFVBQVUsR0FBRyxXQUFXLElBQUk7QUFBQSxNQUN4QztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixzQkFBWSxlQUFlLElBQUk7QUFBQSxRQUNqQztBQUNBLDhCQUFzQjtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxRQUFRO0FBQ04sb0JBQVksVUFBVSxJQUFJO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFNBQVM7QUFDUCxvQkFBWSxVQUFVLEtBQUs7QUFBQSxNQUM3QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxVQUFVLFNBQWlDO0FBQ3pDLG9CQUFZLFlBQVksT0FBTztBQUMvQixZQUFJLGFBQWEsWUFBWSxZQUFZLENBQUM7QUFDMUMsOEJBQXNCO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixvQkFBWSxnQkFBZ0I7QUFDNUIsOEJBQXNCO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGNBQWM7QUFDWixvQkFBWSxtQkFBbUI7QUFDL0IsOEJBQXNCO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAidHJpZ1ZhbCIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
