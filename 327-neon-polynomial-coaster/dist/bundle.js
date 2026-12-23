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

  // ../tmp/pf-build-phaser-shim-F8BZM0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-F8BZM0/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/BlueprintScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      name: "First Drop",
      subtitle: "Lead Sign & Odd Crossing",
      goalText: "Flip <strong>Lead Sign</strong> to \u2212 and place an <strong>Odd (\xB9)</strong> root at <strong>x = 1</strong> to cross the ground gate.",
      leftEnd: "high",
      rightEnd: "low",
      checkpoints: [
        { id: "cp1", x: -2.5, y: 0.56 },
        { id: "cp2", x: 3.5, y: -0.52 }
      ],
      safetyPads: [],
      crossGates: [{ id: "cg1", x: 1, direction: "down" }],
      initialSign: 1,
      initialRoots: [{ x: -1, multiplicity: 1 }],
      maxRoots: 3,
      solutionHint: "Try y = \u2212(x \u2212 1)"
    },
    {
      id: 2,
      name: "Trampoline Valley",
      subtitle: "Even Multiplicity Bounce",
      goalText: "Use an <strong>Even (\xB2)</strong> root at <strong>x = 0</strong> to bounce smoothly off the neon safety pad!",
      leftEnd: "high",
      rightEnd: "high",
      checkpoints: [
        { id: "cp1", x: -3, y: 0.62 },
        { id: "cp2", x: 3, y: 0.62 }
      ],
      safetyPads: [{ id: "sp1", x: 0, side: "above" }],
      crossGates: [],
      initialSign: 1,
      initialRoots: [{ x: 0, multiplicity: 1 }],
      maxRoots: 3,
      solutionHint: "Try y = +x\xB2"
    },
    {
      id: 3,
      name: "Double-Bounce Dip",
      subtitle: "Combine Bounce & Cross",
      goalText: "Bounce off the safety pad at <strong>x = \u22122</strong> with <strong>Even (\xB2)</strong> and cross underground at <strong>x = 3</strong> with <strong>Odd (\xB9)</strong>.",
      leftEnd: "high",
      rightEnd: "low",
      checkpoints: [
        { id: "cp1", x: 0.5, y: 0.56 }
      ],
      safetyPads: [{ id: "sp1", x: -2, side: "above" }],
      crossGates: [{ id: "cg1", x: 3, direction: "down" }],
      initialSign: 1,
      initialRoots: [
        { x: -2, multiplicity: 1 },
        { x: 2, multiplicity: 1 }
      ],
      maxRoots: 3,
      solutionHint: "Try y = \u2212(x + 2)\xB2(x \u2212 3)"
    },
    {
      id: 4,
      name: "Twin Peaks Express",
      subtitle: "Two Odd Roots & Arch",
      goalText: "Launch from <strong>LOW</strong>, cross upward at <strong>x = \u22123</strong>, crest the high gate, and dive at <strong>x = 2</strong>!",
      leftEnd: "low",
      rightEnd: "low",
      checkpoints: [
        { id: "cp1", x: -0.5, y: 0.62 }
      ],
      safetyPads: [],
      crossGates: [
        { id: "cg1", x: -3, direction: "up" },
        { id: "cg2", x: 2, direction: "down" }
      ],
      initialSign: 1,
      initialRoots: [
        { x: -2, multiplicity: 2 },
        { x: 2, multiplicity: 1 }
      ],
      maxRoots: 4,
      solutionHint: "Try y = \u2212(x + 3)(x \u2212 2)"
    },
    {
      id: 5,
      name: "The W-Loop Coaster",
      subtitle: "Degree 4 \xB7 Twin Safety Pads",
      goalText: "Bounce off <strong>both</strong> safety pads at <strong>x = \u22122</strong> and <strong>x = 2</strong> while threading the center crest!",
      leftEnd: "high",
      rightEnd: "high",
      checkpoints: [
        { id: "cp1", x: 0, y: 0.54 }
      ],
      safetyPads: [
        { id: "sp1", x: -2, side: "above" },
        { id: "sp2", x: 2, side: "above" }
      ],
      crossGates: [],
      initialSign: -1,
      initialRoots: [
        { x: -2, multiplicity: 1 },
        { x: 2, multiplicity: 1 }
      ],
      maxRoots: 4,
      solutionHint: "Try y = +(x + 2)\xB2(x \u2212 2)\xB2"
    },
    {
      id: 6,
      name: "Shifting Hills Live",
      subtitle: "Moving Terrain \xB7 Degree 4",
      goalText: "Cross at <strong>x = \u22123</strong> & <strong>x = 3</strong>, bounce at <strong>x = 0</strong>, and time your launch for the <strong>moving gates</strong>!",
      leftEnd: "low",
      rightEnd: "low",
      checkpoints: [
        { id: "cp1", x: -1.7, y: 0.52, moveAmpY: 0.14, moveSpeed: 1.8, movePhase: 0 },
        { id: "cp2", x: 1.7, y: 0.52, moveAmpY: 0.14, moveSpeed: 1.8, movePhase: Math.PI }
      ],
      safetyPads: [{ id: "sp1", x: 0, side: "above" }],
      crossGates: [
        { id: "cg1", x: -3, direction: "up" },
        { id: "cg2", x: 3, direction: "down" }
      ],
      initialSign: 1,
      initialRoots: [
        { x: -3, multiplicity: 1 },
        { x: 0, multiplicity: 1 },
        { x: 3, multiplicity: 1 }
      ],
      maxRoots: 4,
      hasMovingTerrain: true,
      solutionHint: "Try y = \u2212(x + 3)x\xB2(x \u2212 3)"
    }
  ];

  // src/math/polynomial.ts
  var GRAPH_X_MIN = -5.6;
  var GRAPH_X_MAX = 5.6;
  var ROOT_X_MIN = -4;
  var ROOT_X_MAX = 4;
  function evaluateRaw(x, leadSign, roots) {
    if (roots.length === 0) {
      return leadSign;
    }
    let val = leadSign;
    for (let i = 0; i < roots.length; i++) {
      const dx = x - roots[i].x;
      val *= roots[i].multiplicity === 2 ? dx * dx : dx;
    }
    return val;
  }
  function getDegree(roots) {
    let deg = 0;
    for (let i = 0; i < roots.length; i++) {
      deg += roots[i].multiplicity;
    }
    return deg;
  }
  function getEndBehavior(leadSign, roots) {
    const degree = getDegree(roots);
    const isEvenDegree = degree % 2 === 0;
    const right = leadSign > 0 ? "high" : "low";
    const left = isEvenDegree ? right : right === "high" ? "low" : "high";
    return { left, right, degree, isEvenDegree };
  }
  function computeVisualScale(leadSign, roots) {
    const deg = Math.max(1, getDegree(roots));
    let peak = 0;
    for (let x = -3.2; x <= 3.2; x += 0.2) {
      const a = Math.abs(evaluateRaw(x, leadSign, roots));
      if (a > peak) peak = a;
    }
    const baseByDeg = Math.pow(1.85, deg);
    return Math.max(2.4, peak * 0.78 + baseByDeg * 0.18);
  }
  function evaluateVisualY(x, leadSign, roots, scaleOverride) {
    const raw = evaluateRaw(x, leadSign, roots);
    const scale = scaleOverride ?? computeVisualScale(leadSign, roots);
    return 0.9 * Math.tanh(raw / scale);
  }
  function evaluateVisualSlope(x, leadSign, roots, scaleOverride) {
    const h = 0.02;
    const y1 = evaluateVisualY(x - h, leadSign, roots, scaleOverride);
    const y2 = evaluateVisualY(x + h, leadSign, roots, scaleOverride);
    return (y2 - y1) / (2 * h);
  }
  function getCombinedMultiplicityAt(targetX, roots, tolerance = 0.35) {
    let total = 0;
    for (let i = 0; i < roots.length; i++) {
      if (Math.abs(roots[i].x - targetX) <= tolerance) {
        total += roots[i].multiplicity;
      }
    }
    return total;
  }
  function formatFactor(root) {
    const exp = root.multiplicity === 2 ? "\xB2" : "";
    if (root.x === 0) {
      return root.multiplicity === 2 ? "x\xB2" : "x";
    }
    const absX = Math.abs(root.x);
    const signStr = root.x > 0 ? "\u2212" : "+";
    return `(x ${signStr} ${absX})${exp}`;
  }
  function formatEquationPlain(leadSign, roots) {
    const prefix = leadSign > 0 ? "y = +" : "y = \u2212";
    if (roots.length === 0) {
      return `${prefix}1`;
    }
    const sorted = [...roots].sort((a, b) => a.x - b.x);
    return prefix + sorted.map(formatFactor).join("");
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
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "neon_poly_coaster_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.loaded && !this.loadingPromise) {
        this.loadingPromise = this.mgr.load({
          bgm: "assets/audio/bgm_blueprint.mp3",
          click: "assets/audio/sfx_click.wav",
          toggle: "assets/audio/sfx_toggle.wav",
          snap: "assets/audio/sfx_snap.wav",
          launch: "assets/audio/sfx_launch.wav",
          bounce: "assets/audio/sfx_bounce.wav",
          checkpoint: "assets/audio/sfx_checkpoint.wav",
          rewind: "assets/audio/sfx_rewind.wav",
          approved: "assets/audio/sfx_approved.wav"
        }).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.mgr.playBgm("bgm", { loop: true, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 400 });
      }
    }
    play(key, opts) {
      this.mgr.unlock();
      if (!this.loaded) {
        this.unlockAndStartBgm();
        return;
      }
      this.mgr.playSfx(key, {
        rate: opts?.rate ?? 1,
        volume: opts?.volume ?? 1,
        jitter: key === "snap" || key === "click" ? 0.05 : 0
      });
    }
    toggleMute() {
      this.mgr.unlock();
      const muted = this.mgr.toggleMute();
      if (!muted && this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var sound = new SoundController();

  // src/scenes/BlueprintScene.ts
  var BlueprintScene = class extends import_phaser.default.Scene {
    callbacks = null;
    // Game mode & progression
    mode = "title";
    levelIndex = 0;
    score = 0;
    clearedLevels = /* @__PURE__ */ new Set();
    unlockedLevel = 0;
    // Editable polynomial state
    leadSign = 1;
    roots = [];
    nextRootId = 1;
    // Ride simulation state
    simTime = 0;
    coasterX = -5.35;
    coasterY = 0;
    coasterAngle = 0;
    rewindStartX = 0;
    rewindStartY = 0;
    rewindProgress = 0;
    checkedLeftEnd = false;
    rideScale = 10;
    // Dragging state for canvas root handles
    draggingRootId = null;
    dragStartClientX = 0;
    dragMoved = false;
    // Layout metrics
    metrics = {
      left: 72,
      right: 1208,
      top: 96,
      bottom: 620,
      centerY: 358,
      width: 1136,
      height: 524,
      halfY: 220
    };
    // Display objects (recreated in create())
    bgImage;
    gridGfx;
    trackGfx;
    fxGfx;
    axisLabels = [];
    leftStationGfx;
    rightStationGfx;
    leftEndLabel;
    rightEndLabel;
    leftCrowd;
    rightCrowd;
    leftCrowdBaseY = 0;
    rightCrowdBaseY = 0;
    crowdCheerTimer = 0;
    coasterSprite;
    approvedStamp;
    checkpointVisuals = [];
    safetyPadVisuals = [];
    crossGateVisuals = [];
    rootHandles = [];
    sparks = [];
    sparkAccum = 0;
    isPaused = false;
    constructor() {
      super("BlueprintScene");
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    hydrateProgress(unlockedLevel, clearedLevels, score, levelIndex) {
      this.unlockedLevel = Math.max(0, Math.min(LEVELS.length - 1, unlockedLevel));
      this.clearedLevels = new Set(clearedLevels.filter((i) => i >= 0 && i < LEVELS.length));
      this.score = Math.max(0, score);
      this.levelIndex = Math.max(0, Math.min(this.unlockedLevel, levelIndex));
    }
    getProgress() {
      return {
        unlockedLevel: this.unlockedLevel,
        clearedLevels: Array.from(this.clearedLevels).sort((a, b) => a - b),
        score: this.score,
        currentLevelIndex: this.levelIndex
      };
    }
    preload() {
      this.load.image("blueprint_park", "assets/backgrounds/blueprint_park.png");
      this.load.image("coaster_car", "assets/sprites/coaster_car.png");
      this.load.image("station_gate", "assets/sprites/station_gate.png");
      this.load.image("safety_pad", "assets/sprites/safety_pad.png");
      this.load.image("crowd_silhouettes", "assets/sprites/crowd_silhouettes.png");
      this.load.image("approved_stamp", "assets/sprites/approved_stamp.png");
    }
    create() {
      this.axisLabels = [];
      this.checkpointVisuals = [];
      this.safetyPadVisuals = [];
      this.crossGateVisuals = [];
      this.rootHandles = [];
      this.sparks = [];
      this.draggingRootId = null;
      this.bgImage = this.add.image(0, 0, "blueprint_park").setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.leftStationGfx = this.add.graphics().setDepth(4);
      this.rightStationGfx = this.add.graphics().setDepth(4);
      this.trackGfx = this.add.graphics().setDepth(8);
      this.fxGfx = this.add.graphics().setDepth(18);
      this.leftCrowd = this.add.image(0, 0, "crowd_silhouettes").setOrigin(0.5, 1).setDepth(6);
      this.rightCrowd = this.add.image(0, 0, "crowd_silhouettes").setOrigin(0.5, 1).setDepth(6);
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd447",
        backgroundColor: "rgba(7, 18, 42, 0.85)",
        padding: { x: 6, y: 3 }
      };
      this.leftEndLabel = this.add.text(0, 0, "ENTRY HIGH", labelStyle).setOrigin(0, 0.5).setDepth(14);
      this.rightEndLabel = this.add.text(0, 0, "EXIT LOW", labelStyle).setOrigin(1, 0.5).setDepth(14);
      for (let x = -5; x <= 5; x++) {
        const txt = this.add.text(0, 0, `${x}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: x === 0 ? "#ffd447" : "#7ec2e8"
        }).setOrigin(0.5, 0).setDepth(5);
        this.axisLabels.push(txt);
      }
      this.coasterSprite = this.add.image(0, 0, "coaster_car").setOrigin(0.5, 0.84).setDepth(15);
      this.approvedStamp = this.add.image(0, 0, "approved_stamp").setOrigin(0.5, 0.5).setDepth(24).setVisible(false);
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerup", this.onPointerUp, this);
      this.scale.on("resize", this.onResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
        this.input.off("pointermove", this.onPointerMove, this);
        this.input.off("pointerup", this.onPointerUp, this);
      });
      this.layoutViewport(this.scale.width, this.scale.height);
      this.setupTitleDemo();
      this.emitState();
    }
    // ---- Public Gameplay API ----
    startGame(levelIdx) {
      sound.unlockAndStartBgm();
      sound.play("click");
      const target = levelIdx !== void 0 ? levelIdx : this.levelIndex;
      this.loadLevel(target);
    }
    loadLevel(index) {
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.levelIndex = clamped;
      const spec = LEVELS[clamped];
      this.mode = "edit";
      this.leadSign = spec.initialSign;
      this.roots = spec.initialRoots.map((r) => ({
        id: this.nextRootId++,
        x: r.x,
        multiplicity: r.multiplicity
      }));
      this.approvedStamp.setVisible(false);
      this.sparks = [];
      this.crowdCheerTimer = 0;
      this.rebuildLevelObjects(spec);
      this.rebuildRootHandles();
      this.resetCoasterToStation();
      this.redrawAll();
      this.callbacks?.onFeedback(spec.subtitle + " \u2014 Drag roots or click buttons, then press LAUNCH!", "info");
      this.emitState();
    }
    resetCurrentLevel() {
      sound.play("click");
      this.loadLevel(this.levelIndex);
    }
    toggleLeadSign() {
      if (this.mode === "approved") return;
      sound.play("toggle");
      this.leadSign = this.leadSign > 0 ? -1 : 1;
      if (this.mode === "edit") {
        this.resetCoasterToStation();
      }
      this.redrawAll();
      this.emitState();
    }
    nudgeRoot(rootId, delta) {
      if (this.mode === "approved") return;
      const r = this.roots.find((item) => item.id === rootId);
      if (!r) return;
      const nextX = Math.max(ROOT_X_MIN, Math.min(ROOT_X_MAX, Math.round(r.x + delta)));
      if (nextX === r.x) return;
      r.x = nextX;
      sound.play("snap");
      this.syncRootHandlePositions();
      if (this.mode === "edit") {
        this.resetCoasterToStation();
      }
      this.redrawAll();
      this.emitState();
    }
    toggleRootMultiplicity(rootId) {
      if (this.mode === "approved") return;
      const r = this.roots.find((item) => item.id === rootId);
      if (!r) return;
      r.multiplicity = r.multiplicity === 1 ? 2 : 1;
      sound.play("toggle", { rate: r.multiplicity === 2 ? 1.15 : 0.92 });
      this.rebuildRootHandles();
      if (this.mode === "edit") {
        this.resetCoasterToStation();
      }
      this.redrawAll();
      this.emitState();
    }
    addRoot() {
      if (this.mode === "approved") return;
      const spec = LEVELS[this.levelIndex];
      if (this.roots.length >= spec.maxRoots) return;
      const candidates = [0, 1, -1, 2, -2, 3, -3, 4, -4];
      const chosen = candidates.find((c) => !this.roots.some((r) => r.x === c)) ?? 0;
      this.roots.push({
        id: this.nextRootId++,
        x: chosen,
        multiplicity: 1
      });
      sound.play("toggle");
      this.rebuildRootHandles();
      if (this.mode === "edit") {
        this.resetCoasterToStation();
      }
      this.redrawAll();
      this.emitState();
    }
    removeRoot(rootId) {
      if (this.mode === "approved" || this.roots.length <= 1) return;
      this.roots = this.roots.filter((r) => r.id !== rootId);
      sound.play("click");
      this.rebuildRootHandles();
      if (this.mode === "edit") {
        this.resetCoasterToStation();
      }
      this.redrawAll();
      this.emitState();
    }
    setTrackDirect(leadSign, roots) {
      this.leadSign = leadSign;
      this.roots = roots.map((r) => ({
        id: this.nextRootId++,
        x: Math.max(ROOT_X_MIN, Math.min(ROOT_X_MAX, r.x)),
        multiplicity: r.multiplicity
      }));
      this.rebuildRootHandles();
      if (this.mode === "edit") {
        this.resetCoasterToStation();
      }
      this.redrawAll();
      this.emitState();
    }
    launchOrRewind() {
      sound.unlockAndStartBgm();
      if (this.mode === "title") {
        this.startGame();
        return;
      }
      if (this.mode === "approved") {
        this.nextLevel();
        return;
      }
      if (this.mode === "riding" || this.mode === "rewinding") {
        this.triggerSafetyRewind("Manual safety rewind! Adjust your equation and relaunch.");
        return;
      }
      this.mode = "riding";
      this.coasterX = -5.45;
      this.checkedLeftEnd = false;
      this.rideScale = computeVisualScale(this.leadSign, this.roots);
      for (const cp of this.checkpointVisuals) {
        cp.cleared = false;
        cp.sprite.clearTint();
      }
      for (const sp of this.safetyPadVisuals) {
        sp.cleared = false;
      }
      for (const cg of this.crossGateVisuals) {
        cg.cleared = false;
      }
      sound.play("launch");
      this.callbacks?.onFeedback("Coaster launched! Watching end behavior, pads & gates...", "info");
      this.emitState();
    }
    nextLevel() {
      sound.play("click");
      const nextIdx = (this.levelIndex + 1) % LEVELS.length;
      this.loadLevel(nextIdx);
    }
    pauseSim() {
      this.isPaused = true;
    }
    resumeSim() {
      this.isPaused = false;
    }
    getSnapshot() {
      const spec = LEVELS[this.levelIndex] ?? LEVELS[0];
      return {
        screen: this.mode === "title" ? "title" : "playing",
        mode: this.mode,
        levelIndex: this.levelIndex,
        levelName: spec.name,
        score: this.score,
        lives: 3,
        leadSign: this.leadSign,
        roots: this.roots.map((r) => ({ x: r.x, multiplicity: r.multiplicity })),
        equation: formatEquationPlain(this.leadSign, this.roots),
        clearedCount: this.clearedLevels.size,
        player: {
          x: Math.round(this.coasterSprite?.x ?? 0),
          y: Math.round(this.coasterSprite?.y ?? 0),
          coasterX: Math.round(this.coasterX * 100) / 100
        }
      };
    }
    // ---- Deterministic Update Loop ----
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSim(dt);
        remaining -= dt;
      }
    }
    stepSim(dt) {
      this.simTime += dt;
      this.updateMovingCheckpoints();
      if (this.crowdCheerTimer > 0) {
        this.crowdCheerTimer = Math.max(0, this.crowdCheerTimer - dt);
        const jump = Math.abs(Math.sin(this.simTime * 14)) * 12;
        this.leftCrowd.setY(this.leftCrowdBaseY - jump);
        this.rightCrowd.setY(this.rightCrowdBaseY - jump);
      } else {
        const idleBob = Math.sin(this.simTime * 3.2) * 2;
        this.leftCrowd.setY(this.leftCrowdBaseY - Math.max(0, idleBob));
        this.rightCrowd.setY(this.rightCrowdBaseY - Math.max(0, -idleBob));
      }
      if (this.mode === "title") {
        this.stepTitleDemo(dt);
      } else if (this.mode === "riding") {
        this.stepRide(dt);
      } else if (this.mode === "rewinding") {
        this.stepRewind(dt);
      }
      this.stepSparks(dt);
      this.drawTrack();
      this.drawParticles();
    }
    setupTitleDemo() {
      this.mode = "title";
      this.leadSign = -1;
      this.roots = [
        { id: this.nextRootId++, x: -2, multiplicity: 2 },
        { id: this.nextRootId++, x: 3, multiplicity: 1 }
      ];
      this.rideScale = computeVisualScale(this.leadSign, this.roots);
      this.coasterX = -5.4;
      this.clearLevelObjects();
      this.clearRootHandles();
      this.leftEndLabel.setVisible(false);
      this.rightEndLabel.setVisible(false);
      this.redrawAll();
    }
    stepTitleDemo(dt) {
      this.coasterX += 2.35 * dt;
      if (this.coasterX > 5.5) {
        this.coasterX = -5.5;
      }
      this.positionCoasterOnCurve(this.coasterX, this.rideScale);
      this.emitRideSparks(dt);
    }
    stepRide(dt) {
      const spec = LEVELS[this.levelIndex];
      const targetScale = computeVisualScale(this.leadSign, this.roots);
      this.rideScale += (targetScale - this.rideScale) * Math.min(1, dt * 8);
      const prevX = this.coasterX;
      const slope = evaluateVisualSlope(this.coasterX, this.leadSign, this.roots, this.rideScale);
      const speed = import_phaser.default.Math.Clamp(3.3 - slope * 0.75, 2.35, 4.4);
      this.coasterX += speed * dt;
      this.positionCoasterOnCurve(this.coasterX, this.rideScale);
      this.emitRideSparks(dt);
      if (!this.checkedLeftEnd && this.coasterX >= -5.05) {
        this.checkedLeftEnd = true;
        const eb = getEndBehavior(this.leadSign, this.roots);
        if (eb.left !== spec.leftEnd) {
          const expected = spec.leftEnd === "high" ? "HIGH" : "LOW";
          this.triggerSafetyRewind(
            `Left entry must start ${expected}! Flip Lead Sign or toggle a root's Even/Odd degree.`
          );
          return;
        }
      }
      for (const pad of this.safetyPadVisuals) {
        if (!pad.cleared && prevX < pad.x + 0.08 && this.coasterX >= pad.x + 0.08) {
          const mult = getCombinedMultiplicityAt(pad.x, this.roots, 0.35);
          const yBefore = evaluateVisualY(pad.x - 0.5, this.leadSign, this.roots, this.rideScale);
          const yAfter = evaluateVisualY(pad.x + 0.5, this.leadSign, this.roots, this.rideScale);
          if (mult === 0) {
            this.triggerSafetyRewind(
              `Missed Safety Pad at x = ${pad.x}! Place an Even (\xB2) root on x = ${pad.x}.`
            );
            return;
          }
          if (mult % 2 === 1) {
            this.triggerSafetyRewind(
              `Odd root (\xB9) crashed through Safety Pad at x = ${pad.x}! Switch it to Even (\xB2) to bounce.`
            );
            return;
          }
          const correctSide = pad.side === "above" ? yBefore > 0 && yAfter > 0 : yBefore < 0 && yAfter < 0;
          if (!correctSide) {
            this.triggerSafetyRewind(
              `Coaster hit Safety Pad at x = ${pad.x} from underneath! Flip Lead Sign or adjust roots.`
            );
            return;
          }
          pad.cleared = true;
          sound.play("bounce");
          this.spawnBurst(this.graphToScreenX(pad.x), this.graphToScreenY(0), 16730038, 16);
          this.tweens.add({
            targets: pad.sprite,
            scaleY: pad.sprite.scaleY * 0.65,
            duration: 90,
            yoyo: true,
            ease: "Quad.easeOut"
          });
        }
      }
      for (const gate of this.crossGateVisuals) {
        if (!gate.cleared && prevX < gate.x + 0.08 && this.coasterX >= gate.x + 0.08) {
          const mult = getCombinedMultiplicityAt(gate.x, this.roots, 0.35);
          if (mult === 0) {
            this.triggerSafetyRewind(
              `Track missed ground Cross Gate at x = ${gate.x}! Place an Odd (\xB9) root at x = ${gate.x}.`
            );
            return;
          }
          if (mult % 2 === 0) {
            this.triggerSafetyRewind(
              `Even root (\xB2) bounced instead of crossing at x = ${gate.x}! Switch it to Odd (\xB9).`
            );
            return;
          }
          if (gate.direction) {
            const yBefore = evaluateVisualY(gate.x - 0.45, this.leadSign, this.roots, this.rideScale);
            const yAfter = evaluateVisualY(gate.x + 0.45, this.leadSign, this.roots, this.rideScale);
            const goingDown = yBefore > 0 && yAfter < 0;
            const goingUp = yBefore < 0 && yAfter > 0;
            if (gate.direction === "down" && !goingDown || gate.direction === "up" && !goingUp) {
              this.triggerSafetyRewind(
                `Crossed the wrong direction at x = ${gate.x}! Flip your Lead Sign (+ / \u2212).`
              );
              return;
            }
          }
          gate.cleared = true;
          sound.play("checkpoint", { rate: 0.92 });
          this.spawnBurst(this.graphToScreenX(gate.x), this.graphToScreenY(0), 3729663, 14);
        }
      }
      for (const cp of this.checkpointVisuals) {
        if (!cp.cleared && prevX < cp.currentX && this.coasterX >= cp.currentX) {
          const yAtCp = evaluateVisualY(cp.currentX, this.leadSign, this.roots, this.rideScale);
          if (Math.abs(yAtCp - cp.currentY) <= 0.3) {
            cp.cleared = true;
            cp.sprite.setTint(3732126);
            sound.play("checkpoint");
            this.spawnBurst(
              this.graphToScreenX(cp.currentX),
              this.graphToScreenY(cp.currentY),
              16766023,
              18
            );
          } else {
            this.triggerSafetyRewind(
              `Missed Station Gate at x = ${cp.spec.x}! Adjust your curve or launch timing.`
            );
            return;
          }
        }
      }
      if (this.coasterX >= 5.15) {
        const eb = getEndBehavior(this.leadSign, this.roots);
        if (eb.right !== spec.rightEnd) {
          const expected = spec.rightEnd === "high" ? "HIGH" : "LOW";
          this.triggerSafetyRewind(
            `Right exit must finish ${expected}! Check your Leading Sign (+ / \u2212).`
          );
          return;
        }
        const missedCp = this.checkpointVisuals.find((c) => !c.cleared);
        if (missedCp) {
          this.triggerSafetyRewind(`Missed a Station Gate! Thread every ring on the blueprint.`);
          return;
        }
        this.triggerLevelApproved();
      }
    }
    triggerSafetyRewind(reason) {
      this.mode = "rewinding";
      this.rewindStartX = this.coasterSprite.x;
      this.rewindStartY = this.coasterSprite.y;
      this.rewindProgress = 0;
      this.spawnBurst(this.coasterSprite.x, this.coasterSprite.y, 16777215, 14);
      this.spawnBurst(this.coasterSprite.x, this.coasterSprite.y, 16730038, 10);
      this.spawnBurst(this.coasterSprite.x, this.coasterSprite.y, 3729663, 10);
      sound.play("rewind");
      this.cameras.main.shake(140, 4e-3);
      this.callbacks?.onFeedback(reason, "warn");
      this.emitState();
    }
    stepRewind(dt) {
      this.rewindProgress = Math.min(1, this.rewindProgress + dt * 2.8);
      const t = 1 - Math.pow(1 - this.rewindProgress, 3);
      const targetScale = computeVisualScale(this.leadSign, this.roots);
      const startGraphY = evaluateVisualY(-5.35, this.leadSign, this.roots, targetScale);
      const endX = this.graphToScreenX(-5.35);
      const endY = this.graphToScreenY(startGraphY);
      this.coasterSprite.setPosition(
        import_phaser.default.Math.Linear(this.rewindStartX, endX, t),
        import_phaser.default.Math.Linear(this.rewindStartY, endY, t) - Math.sin(t * Math.PI) * 32
      );
      this.coasterSprite.setRotation(-Math.sin(t * Math.PI) * 0.45);
      if (this.rewindProgress >= 1) {
        this.mode = "edit";
        this.resetCoasterToStation();
        this.emitState();
      }
    }
    triggerLevelApproved() {
      this.mode = "approved";
      this.crowdCheerTimer = 3.5;
      const firstClear = !this.clearedLevels.has(this.levelIndex);
      this.clearedLevels.add(this.levelIndex);
      if (this.levelIndex + 1 > this.unlockedLevel && this.levelIndex + 1 < LEVELS.length) {
        this.unlockedLevel = this.levelIndex + 1;
      }
      this.score += firstClear ? 250 : 50;
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.44;
      this.spawnBurst(cx - 120, cy, 16766023, 22);
      this.spawnBurst(cx + 120, cy, 3729663, 22);
      this.spawnBurst(cx, cy - 40, 16730038, 22);
      const stampWidth = Math.min(this.scale.width * 0.44, 380);
      const targetScale = stampWidth / 512;
      this.approvedStamp.setPosition(cx, cy).setVisible(true).setAlpha(0).setScale(targetScale * 2.2).setRotation(-0.08);
      this.tweens.add({
        targets: this.approvedStamp,
        alpha: 1,
        scale: targetScale,
        duration: 210,
        ease: "Back.easeOut",
        onComplete: () => {
          this.cameras.main.shake(160, 6e-3);
        }
      });
      sound.play("approved");
      const eq = formatEquationPlain(this.leadSign, this.roots);
      this.callbacks?.onFeedback(`APPROVED! ${eq} passed every safety check!`, "ok");
      this.callbacks?.onLevelCleared(this.levelIndex, eq, this.score);
      this.emitState();
    }
    // ---- Layout & Coordinate Conversion ----
    onResize(gameSize) {
      if (!this.bgImage || !this.scene.isActive()) return;
      this.layoutViewport(gameSize.width, gameSize.height);
      this.redrawAll();
    }
    layoutViewport(width, height) {
      const safeTop = height < 460 ? 54 : 84;
      const safeBottom = height < 460 ? 64 : 84;
      const sidePad = Math.max(36, Math.min(82, width * 0.06));
      this.metrics = {
        left: sidePad,
        right: width - sidePad,
        top: safeTop,
        bottom: height - safeBottom,
        centerY: safeTop + (height - safeTop - safeBottom) * 0.52,
        width: width - sidePad * 2,
        height: height - safeTop - safeBottom,
        halfY: (height - safeTop - safeBottom) * 0.44
      };
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const coasterTargetW = import_phaser.default.Math.Clamp(width * 0.075, 58, 92);
      this.coasterSprite.setScale(coasterTargetW / 512);
      const crowdTargetW = import_phaser.default.Math.Clamp(width * 0.14, 96, 170);
      const crowdScale = crowdTargetW / 512;
      this.leftCrowdBaseY = height - safeBottom + 10;
      this.rightCrowdBaseY = height - safeBottom + 10;
      this.leftCrowd.setPosition(sidePad + crowdTargetW * 0.45, this.leftCrowdBaseY).setScale(crowdScale);
      this.rightCrowd.setPosition(width - sidePad - crowdTargetW * 0.45, this.rightCrowdBaseY).setScale(crowdScale);
      for (let i = 0; i < this.axisLabels.length; i++) {
        const gx = -5 + i;
        this.axisLabels[i].setPosition(this.graphToScreenX(gx), this.metrics.centerY + 10);
      }
      this.repositionLevelObjects();
      this.syncRootHandlePositions();
      if (this.mode === "edit") {
        this.resetCoasterToStation();
      } else if (this.mode === "approved") {
        const stampWidth = Math.min(width * 0.44, 380);
        this.approvedStamp.setPosition(width * 0.5, height * 0.44).setScale(stampWidth / 512);
      }
    }
    graphToScreenX(gx) {
      const t = (gx - GRAPH_X_MIN) / (GRAPH_X_MAX - GRAPH_X_MIN);
      return this.metrics.left + t * this.metrics.width;
    }
    screenToGraphX(sx) {
      const t = (sx - this.metrics.left) / this.metrics.width;
      return GRAPH_X_MIN + t * (GRAPH_X_MAX - GRAPH_X_MIN);
    }
    graphToScreenY(gy) {
      return this.metrics.centerY - gy * this.metrics.halfY;
    }
    // ---- Level Objects & Root Handles ----
    clearLevelObjects() {
      for (const cp of this.checkpointVisuals) {
        cp.sprite.destroy();
        cp.glow.destroy();
        cp.railLine?.destroy();
      }
      this.checkpointVisuals = [];
      for (const sp of this.safetyPadVisuals) {
        sp.sprite.destroy();
        sp.label.destroy();
      }
      this.safetyPadVisuals = [];
      for (const cg of this.crossGateVisuals) {
        cg.gfx.destroy();
        cg.label.destroy();
      }
      this.crossGateVisuals = [];
    }
    rebuildLevelObjects(spec) {
      this.clearLevelObjects();
      this.leftEndLabel.setVisible(true);
      this.rightEndLabel.setVisible(true);
      for (const cp of spec.checkpoints) {
        const railLine = cp.moveAmpY ? this.add.graphics().setDepth(5) : void 0;
        const glow = this.add.circle(0, 0, 26, 16766023, 0.16).setDepth(6);
        const sprite = this.add.image(0, 0, "station_gate").setDepth(7);
        this.checkpointVisuals.push({
          spec: cp,
          sprite,
          glow,
          railLine,
          cleared: false,
          currentX: cp.x,
          currentY: cp.y
        });
      }
      for (const sp of spec.safetyPads) {
        const sprite = this.add.image(0, 0, "safety_pad").setOrigin(0.5, 0.12).setDepth(7);
        const label = this.add.text(0, 0, "BOUNCE (\xB2)", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#ff94d8",
          backgroundColor: "rgba(30, 8, 44, 0.85)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0).setDepth(13);
        this.safetyPadVisuals.push({
          x: sp.x,
          side: sp.side,
          sprite,
          label,
          cleared: false
        });
      }
      for (const cg of spec.crossGates) {
        const gfx = this.add.graphics().setDepth(7);
        const dirArrow = cg.direction === "down" ? "\u2198" : cg.direction === "up" ? "\u2197" : "\u2715";
        const label = this.add.text(0, 0, `CROSS ${dirArrow} (\xB9)`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#6bf0ff",
          backgroundColor: "rgba(7, 28, 56, 0.88)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 1).setDepth(13);
        this.crossGateVisuals.push({
          x: cg.x,
          direction: cg.direction,
          gfx,
          label,
          cleared: false
        });
      }
      this.repositionLevelObjects();
    }
    repositionLevelObjects() {
      const gateSize = import_phaser.default.Math.Clamp(this.metrics.height * 0.16, 48, 76);
      for (const cp of this.checkpointVisuals) {
        cp.sprite.setScale(gateSize / 256);
        cp.glow.setRadius(gateSize * 0.44);
      }
      const padW = import_phaser.default.Math.Clamp(this.metrics.width * 0.088, 62, 96);
      for (const sp of this.safetyPadVisuals) {
        const sx = this.graphToScreenX(sp.x);
        const sy = this.graphToScreenY(0);
        sp.sprite.setPosition(sx, sy).setScale(padW / 512);
        sp.label.setPosition(sx, sy + padW / 512 * 128 + 18);
      }
      for (const cg of this.crossGateVisuals) {
        const sx = this.graphToScreenX(cg.x);
        const sy = this.graphToScreenY(0);
        cg.gfx.clear();
        cg.gfx.lineStyle(3, 3729663, 0.9);
        cg.gfx.strokeCircle(sx, sy, 14);
        cg.gfx.lineStyle(2, 3729663, 0.5);
        cg.gfx.lineBetween(sx, sy - 24, sx, sy + 24);
        cg.label.setPosition(sx, sy - 46);
      }
      this.updateMovingCheckpoints();
    }
    updateMovingCheckpoints() {
      for (const cp of this.checkpointVisuals) {
        const ampY = cp.spec.moveAmpY ?? 0;
        const ampX = cp.spec.moveAmpX ?? 0;
        const spd = cp.spec.moveSpeed ?? 1.5;
        const ph = cp.spec.movePhase ?? 0;
        cp.currentX = cp.spec.x + (ampX ? Math.sin(this.simTime * spd + ph) * ampX : 0);
        cp.currentY = cp.spec.y + (ampY ? Math.sin(this.simTime * spd + ph) * ampY : 0);
        const sx = this.graphToScreenX(cp.currentX);
        const sy = this.graphToScreenY(cp.currentY);
        cp.sprite.setPosition(sx, sy);
        cp.glow.setPosition(sx, sy);
        if (cp.railLine && ampY > 0) {
          cp.railLine.clear();
          const yTop = this.graphToScreenY(cp.spec.y + ampY);
          const yBot = this.graphToScreenY(cp.spec.y - ampY);
          cp.railLine.lineStyle(2, 16766023, 0.35);
          cp.railLine.lineBetween(sx, yTop, sx, yBot);
          cp.railLine.fillStyle(16766023, 0.65);
          cp.railLine.fillCircle(sx, yTop, 3);
          cp.railLine.fillCircle(sx, yBot, 3);
        }
      }
    }
    clearRootHandles() {
      for (const h of this.rootHandles) {
        h.container.destroy();
      }
      this.rootHandles = [];
    }
    rebuildRootHandles() {
      this.clearRootHandles();
      if (this.mode === "title") return;
      for (const r of this.roots) {
        const isEven = r.multiplicity === 2;
        const accent = isEven ? 16730038 : 3729663;
        const container = this.add.container(0, 0).setDepth(16);
        const ring = this.add.circle(0, 0, 17, accent, 0.2).setStrokeStyle(2.5, accent, 1);
        const core = this.add.circle(0, 0, 7, 16777215, 1);
        const label = this.add.text(0, -28, `x=${r.x}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#ffffff",
          backgroundColor: "rgba(7, 18, 42, 0.9)",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 1);
        const multBadge = this.add.text(0, 22, isEven ? "\xB2 BOUNCE" : "\xB9 CROSS", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "10px",
          fontStyle: "bold",
          color: isEven ? "#ff94d8" : "#7ef0ff",
          backgroundColor: "rgba(7, 18, 42, 0.92)",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 0);
        container.add([ring, core, label, multBadge]);
        container.setInteractive(new import_phaser.default.Geom.Circle(0, 0, 26), import_phaser.default.Geom.Circle.Contains);
        if (container.input) {
          container.input.cursor = "grab";
        }
        container.on("pointerdown", (pointer) => {
          if (this.mode === "approved") return;
          this.draggingRootId = r.id;
          this.dragStartClientX = pointer.x;
          this.dragMoved = false;
          sound.unlockAndStartBgm();
        });
        this.rootHandles.push({
          rootId: r.id,
          container,
          ring,
          core,
          label,
          multBadge
        });
      }
      this.syncRootHandlePositions();
    }
    syncRootHandlePositions() {
      const sy = this.metrics.centerY;
      const seen = /* @__PURE__ */ new Map();
      for (const h of this.rootHandles) {
        const r = this.roots.find((item) => item.id === h.rootId);
        if (!r) continue;
        const count = seen.get(r.x) ?? 0;
        seen.set(r.x, count + 1);
        h.container.setPosition(this.graphToScreenX(r.x), sy - count * 22);
        h.label.setText(`x=${r.x}`);
      }
    }
    onPointerMove(pointer) {
      if (this.draggingRootId === null || !pointer.isDown) return;
      if (Math.abs(pointer.x - this.dragStartClientX) > 6) {
        this.dragMoved = true;
      }
      const rawX = this.screenToGraphX(pointer.x);
      const snapped = Math.max(ROOT_X_MIN, Math.min(ROOT_X_MAX, Math.round(rawX)));
      const r = this.roots.find((item) => item.id === this.draggingRootId);
      if (r && r.x !== snapped) {
        r.x = snapped;
        sound.play("snap");
        this.syncRootHandlePositions();
        if (this.mode === "edit") {
          this.resetCoasterToStation();
        }
        this.redrawAll();
        this.emitState();
      }
    }
    onPointerUp() {
      if (this.draggingRootId === null) return;
      const id = this.draggingRootId;
      const moved = this.dragMoved;
      this.draggingRootId = null;
      if (!moved) {
        this.toggleRootMultiplicity(id);
      }
    }
    // ---- Drawing Blueprint Grid, End Gates, Neon Track & Sparks ----
    redrawAll() {
      this.drawBlueprintGrid();
      this.drawEndStations();
      this.drawTrack();
    }
    drawBlueprintGrid() {
      const g = this.gridGfx;
      g.clear();
      const { left, right, top, bottom, centerY } = this.metrics;
      g.fillStyle(397610, 0.42);
      g.fillRect(left - 16, top - 10, right - left + 32, bottom - top + 20);
      g.fillStyle(1444398, 0.34);
      g.fillRect(left, centerY, right - left, bottom - centerY);
      g.lineStyle(1, 16730038, 0.08);
      for (let x = left; x < right + (bottom - centerY); x += 28) {
        const x1 = Math.max(left, x - (bottom - centerY));
        const y1 = centerY + Math.max(0, left - (x - (bottom - centerY)));
        const x2 = Math.min(right, x);
        const y2 = centerY + (x2 - x1);
        if (x2 > x1 && y2 <= bottom + 2) {
          g.lineBetween(x1, y1, x2, Math.min(bottom, y2));
        }
      }
      for (let gx = -5; gx <= 5; gx++) {
        const sx = this.graphToScreenX(gx);
        const isAxis = gx === 0;
        g.lineStyle(isAxis ? 1.5 : 1, isAxis ? 5687551 : 3709144, isAxis ? 0.36 : 0.16);
        g.lineBetween(sx, top, sx, bottom);
        g.lineStyle(2, isAxis ? 16766023 : 5687551, 0.7);
        g.lineBetween(sx, centerY - 6, sx, centerY + 6);
      }
      for (const gy of [-0.6, -0.3, 0.3, 0.6]) {
        const sy = this.graphToScreenY(gy);
        g.lineStyle(1, 3709144, 0.14);
        g.lineBetween(left, sy, right, sy);
      }
      g.lineStyle(6, 3729663, 0.16);
      g.lineBetween(left, centerY, right, centerY);
      g.lineStyle(2.5, 6483711, 0.9);
      g.lineBetween(left, centerY, right, centerY);
      g.lineStyle(1.5, 3729663, 0.35);
      g.strokeRect(left, top, right - left, bottom - top);
    }
    drawEndStations() {
      this.leftStationGfx.clear();
      this.rightStationGfx.clear();
      if (this.mode === "title") return;
      const spec = LEVELS[this.levelIndex];
      const eb = getEndBehavior(this.leadSign, this.roots);
      const leftMatch = eb.left === spec.leftEnd;
      const rightMatch = eb.right === spec.rightEnd;
      const drawGate = (gfx, label, isLeft, target, matched) => {
        const gx = isLeft ? -5.35 : 5.35;
        const gy = target === "high" ? 0.72 : -0.72;
        const sx = this.graphToScreenX(gx);
        const sy = this.graphToScreenY(gy);
        const color = matched ? 3732126 : 16735340;
        gfx.fillStyle(color, 0.16);
        gfx.fillRoundedRect(sx - 18, sy - 34, 36, 68, 8);
        gfx.lineStyle(2.5, color, 0.95);
        gfx.strokeRoundedRect(sx - 18, sy - 34, 36, 68, 8);
        const arrow = isLeft ? target === "high" ? "\u2196" : "\u2199" : target === "high" ? "\u2197" : "\u2198";
        const role = isLeft ? "ENTRY" : "EXIT";
        const status = matched ? "\u2713" : "!";
        label.setText(`${arrow} ${role} ${target.toUpperCase()} ${status}`).setColor(matched ? "#5fffa8" : "#ff8a96").setPosition(isLeft ? this.metrics.left + 8 : this.metrics.right - 8, sy - 46);
      };
      drawGate(this.leftStationGfx, this.leftEndLabel, true, spec.leftEnd, leftMatch);
      drawGate(this.rightStationGfx, this.rightEndLabel, false, spec.rightEnd, rightMatch);
    }
    drawTrack() {
      const g = this.trackGfx;
      g.clear();
      const scale = this.mode === "riding" ? this.rideScale : computeVisualScale(this.leadSign, this.roots);
      const steps = 140;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const gx = GRAPH_X_MIN + i / steps * (GRAPH_X_MAX - GRAPH_X_MIN);
        const gy = evaluateVisualY(gx, this.leadSign, this.roots, scale);
        pts.push({
          x: this.graphToScreenX(gx),
          y: this.graphToScreenY(gy),
          gy
        });
      }
      g.lineStyle(1.5, 3729663, 0.18);
      for (let i = 4; i < pts.length; i += 8) {
        const p = pts[i];
        if (Math.abs(p.y - this.metrics.centerY) > 12) {
          g.lineBetween(p.x, p.y, p.x, this.metrics.centerY);
        }
      }
      const railColor = this.leadSign > 0 ? 3729663 : 16730038;
      g.lineStyle(11, railColor, 0.2);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();
      g.lineStyle(5, railColor, 0.85);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();
      g.lineStyle(2, 16777215, 0.95);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();
      const pulseOffset = this.simTime * 0.35 % 1;
      for (let k = 0; k < 4; k++) {
        const idx = Math.floor((pulseOffset + k * 0.25) % 1 * (pts.length - 1));
        const p = pts[idx];
        g.fillStyle(16766023, 0.9);
        g.fillCircle(p.x, p.y, 3.5);
      }
    }
    resetCoasterToStation() {
      this.coasterX = -5.35;
      this.rideScale = computeVisualScale(this.leadSign, this.roots);
      this.positionCoasterOnCurve(this.coasterX, this.rideScale);
    }
    positionCoasterOnCurve(gx, scale) {
      const gy = evaluateVisualY(gx, this.leadSign, this.roots, scale);
      const sx = this.graphToScreenX(gx);
      const sy = this.graphToScreenY(gy);
      const eps = 0.04;
      const sx2 = this.graphToScreenX(gx + eps);
      const sy2 = this.graphToScreenY(evaluateVisualY(gx + eps, this.leadSign, this.roots, scale));
      this.coasterAngle = Math.atan2(sy2 - sy, sx2 - sx);
      this.coasterY = gy;
      this.coasterSprite.setPosition(sx, sy);
      this.coasterSprite.setRotation(this.coasterAngle);
    }
    // ---- Spark & Confetti Particles ----
    emitRideSparks(dt) {
      this.sparkAccum += dt;
      if (this.sparkAccum < 0.025) return;
      this.sparkAccum = 0;
      const colors = [16766023, 3729663, 16730038];
      this.sparks.push({
        x: this.coasterSprite.x - Math.cos(this.coasterAngle) * 14,
        y: this.coasterSprite.y - Math.sin(this.coasterAngle) * 14,
        vx: -Math.cos(this.coasterAngle) * 60 + (Math.random() - 0.5) * 45,
        vy: -Math.sin(this.coasterAngle) * 60 + (Math.random() - 0.5) * 45,
        life: 0.36,
        maxLife: 0.36,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2.5 + Math.random() * 2.5
      });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 70 + Math.random() * 170;
        const maxLife = 0.45 + Math.random() * 0.35;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: maxLife,
          maxLife,
          color,
          size: 3 + Math.random() * 3.5
        });
      }
    }
    stepSparks(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 190 * dt;
      }
    }
    drawParticles() {
      const g = this.fxGfx;
      g.clear();
      for (let i = 0; i < this.sparks.length; i++) {
        const p = this.sparks[i];
        const alpha = Math.max(0, p.life / p.maxLife);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
      }
    }
    emitState() {
      this.callbacks?.onStateChanged(this.getSnapshot());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    titleOverlay;
    startBtn;
    hudLayer;
    hudLevelTag;
    hudLevelName;
    hudGoalPill;
    hudScore;
    feedbackBanner;
    btnSign;
    signSymbol;
    degreeVal;
    equationStrip;
    btnLaunch;
    btnMute;
    btnReset;
    btnLevels;
    approvedDock;
    approvedTitle;
    approvedEq;
    btnNextLevel;
    levelsModal;
    levelGrid;
    btnCloseLevels;
    lastEquationSignature = "";
    constructor(scene) {
      this.scene = scene;
      this.titleOverlay = document.getElementById("title-overlay");
      this.startBtn = document.getElementById("start-btn");
      this.hudLayer = document.getElementById("hud-layer");
      this.hudLevelTag = document.getElementById("hud-level-tag");
      this.hudLevelName = document.getElementById("hud-level-name");
      this.hudGoalPill = document.getElementById("hud-goal-pill");
      this.hudScore = document.getElementById("hud-score");
      this.feedbackBanner = document.getElementById("feedback-banner");
      this.btnSign = document.getElementById("btn-sign");
      this.signSymbol = document.getElementById("sign-symbol");
      this.degreeVal = document.getElementById("degree-val");
      this.equationStrip = document.getElementById("equation-strip");
      this.btnLaunch = document.getElementById("btn-launch");
      this.btnMute = document.getElementById("btn-mute");
      this.btnReset = document.getElementById("btn-reset");
      this.btnLevels = document.getElementById("btn-levels");
      this.approvedDock = document.getElementById("approved-dock");
      this.approvedTitle = document.getElementById("approved-title");
      this.approvedEq = document.getElementById("approved-eq");
      this.btnNextLevel = document.getElementById("btn-next-level");
      this.levelsModal = document.getElementById("levels-modal");
      this.levelGrid = document.getElementById("level-grid");
      this.btnCloseLevels = document.getElementById("btn-close-levels");
      this.bindEvents();
      this.syncMuteButton();
    }
    bindEvents() {
      const startAction = () => {
        this.titleOverlay.classList.add("hidden");
        this.hudLayer.classList.remove("hidden");
        this.scene.startGame();
      };
      this.startBtn.addEventListener("click", startAction);
      this.btnSign.addEventListener("click", () => this.scene.toggleLeadSign());
      this.btnLaunch.addEventListener("click", () => this.scene.launchOrRewind());
      this.btnReset.addEventListener("click", () => this.scene.resetCurrentLevel());
      this.btnMute.addEventListener("click", () => {
        sound.toggleMute();
        this.syncMuteButton();
      });
      this.btnLevels.addEventListener("click", () => {
        sound.play("click");
        this.openLevelsModal();
      });
      this.btnCloseLevels.addEventListener("click", () => {
        sound.play("click");
        this.levelsModal.classList.add("hidden");
      });
      this.btnNextLevel.addEventListener("click", () => {
        this.approvedDock.classList.add("hidden");
        this.scene.nextLevel();
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const snap = this.scene.getSnapshot();
        if (snap.mode === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            startAction();
          }
          return;
        }
        if (!this.levelsModal.classList.contains("hidden")) {
          if (e.code === "Escape") {
            this.levelsModal.classList.add("hidden");
          }
          return;
        }
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          if (snap.mode === "approved") {
            this.approvedDock.classList.add("hidden");
            this.scene.nextLevel();
          } else {
            this.scene.launchOrRewind();
          }
        } else if (e.code === "KeyS") {
          this.scene.toggleLeadSign();
        } else if (e.code === "KeyR") {
          this.scene.resetCurrentLevel();
        } else if (e.code === "KeyM") {
          sound.toggleMute();
          this.syncMuteButton();
        }
      });
    }
    syncFromState(state) {
      if (state.mode === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.hudLayer.classList.add("hidden");
        this.approvedDock.classList.add("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      const spec = LEVELS[state.levelIndex] ?? LEVELS[0];
      this.hudLevelTag.textContent = `LVL ${state.levelIndex + 1}/${LEVELS.length}`;
      this.hudLevelName.textContent = spec.name;
      this.hudGoalPill.innerHTML = spec.goalText;
      this.hudScore.textContent = String(state.score);
      const isNeg = state.leadSign < 0;
      this.signSymbol.textContent = isNeg ? "\u2212" : "+";
      this.btnSign.classList.toggle("neg", isNeg);
      const deg = getDegree(state.roots);
      this.degreeVal.textContent = `${deg} \xB7 ${deg % 2 === 0 ? "EVEN" : "ODD"}`;
      if (state.mode === "riding" || state.mode === "rewinding") {
        this.btnLaunch.textContent = "REWIND";
        this.btnLaunch.classList.add("riding");
      } else {
        this.btnLaunch.textContent = "LAUNCH";
        this.btnLaunch.classList.remove("riding");
      }
      if (state.mode === "approved") {
        this.approvedDock.classList.remove("hidden");
        this.approvedTitle.textContent = state.levelIndex === LEVELS.length - 1 ? "ALL BLUEPRINTS APPROVED!" : "BLUEPRINT APPROVED!";
        this.approvedEq.textContent = state.equation;
        this.btnNextLevel.textContent = state.levelIndex === LEVELS.length - 1 ? "REPLAY FROM LVL 1" : "NEXT BLUEPRINT";
      } else {
        this.approvedDock.classList.add("hidden");
      }
      const sig = `${state.levelIndex}|${state.leadSign}|${JSON.stringify(state.roots)}`;
      if (sig !== this.lastEquationSignature) {
        this.lastEquationSignature = sig;
        this.renderEquationStrip(state, spec.maxRoots);
      }
    }
    showFeedback(message, tone) {
      this.feedbackBanner.textContent = message;
      this.feedbackBanner.className = "feedback-banner";
      if (!message) {
        this.feedbackBanner.classList.add("empty");
      } else if (tone === "warn") {
        this.feedbackBanner.classList.add("warn");
      } else if (tone === "ok") {
        this.feedbackBanner.classList.add("ok");
      }
    }
    renderEquationStrip(state, maxRoots) {
      this.equationStrip.innerHTML = "";
      const prefix = document.createElement("span");
      prefix.className = "eq-prefix";
      prefix.textContent = `y = ${state.leadSign > 0 ? "+" : "\u2212"}`;
      this.equationStrip.appendChild(prefix);
      const internalRoots = this.scene.roots;
      internalRoots.forEach((root) => {
        const isEven = root.multiplicity === 2;
        const pill = document.createElement("div");
        pill.className = `factor-pill${isEven ? " even" : ""}`;
        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "nudge-btn";
        minusBtn.textContent = "\u2039";
        minusBtn.title = "Move root left";
        minusBtn.addEventListener("click", () => this.scene.nudgeRoot(root.id, -1));
        const expr = document.createElement("span");
        expr.className = "factor-expr";
        expr.textContent = formatFactor(root);
        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "nudge-btn";
        plusBtn.textContent = "\u203A";
        plusBtn.title = "Move root right";
        plusBtn.addEventListener("click", () => this.scene.nudgeRoot(root.id, 1));
        const multBtn = document.createElement("button");
        multBtn.type = "button";
        multBtn.className = "mult-btn";
        multBtn.textContent = isEven ? "\xB2 BOUNCE" : "\xB9 CROSS";
        multBtn.title = "Toggle Odd Cross / Even Bounce";
        multBtn.addEventListener("click", () => this.scene.toggleRootMultiplicity(root.id));
        pill.append(minusBtn, expr, plusBtn, multBtn);
        if (internalRoots.length > 1) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "del-root-btn";
          delBtn.textContent = "\xD7";
          delBtn.title = "Remove root";
          delBtn.addEventListener("click", () => this.scene.removeRoot(root.id));
          pill.appendChild(delBtn);
        }
        this.equationStrip.appendChild(pill);
      });
      if (internalRoots.length < maxRoots) {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "add-root-btn";
        addBtn.textContent = "+ ROOT";
        addBtn.addEventListener("click", () => this.scene.addRoot());
        this.equationStrip.appendChild(addBtn);
      }
    }
    openLevelsModal() {
      const progress = this.scene.getProgress();
      const cleared = new Set(progress.clearedLevels);
      this.levelGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "lvl-card";
        if (idx === progress.currentLevelIndex) card.classList.add("active");
        if (cleared.has(idx)) card.classList.add("cleared");
        const isUnlocked = idx <= progress.unlockedLevel || cleared.has(idx);
        card.disabled = !isUnlocked;
        card.innerHTML = `
        <span class="num">BLUEPRINT 0${lvl.id}</span>
        <span class="name">${lvl.name}</span>
        <span class="status">${cleared.has(idx) ? "\u2713 APPROVED" : isUnlocked ? lvl.subtitle : "LOCKED"}</span>
      `;
        card.addEventListener("click", () => {
          sound.play("click");
          this.levelsModal.classList.add("hidden");
          this.scene.loadLevel(idx);
        });
        this.levelGrid.appendChild(card);
      });
      this.levelsModal.classList.remove("hidden");
    }
    syncMuteButton() {
      this.btnMute.textContent = sound.isMuted() ? "SFX OFF" : "SFX ON";
    }
  };

  // src/main.ts
  var SAVE_KEY = "neon_poly_coaster_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 0,
    clearedLevels: [],
    score: 0,
    currentLevelIndex: 0
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const rawSave = await loadState(SAVE_KEY, DEFAULT_SAVE);
    const hydrated = {
      schemaVersion: 1,
      unlockedLevel: Number.isFinite(rawSave?.unlockedLevel) ? rawSave.unlockedLevel : 0,
      clearedLevels: Array.isArray(rawSave?.clearedLevels) ? rawSave.clearedLevels : [],
      score: Number.isFinite(rawSave?.score) ? rawSave.score : 0,
      currentLevelIndex: Number.isFinite(rawSave?.currentLevelIndex) ? rawSave.currentLevelIndex : 0
    };
    const scene = new BlueprintScene();
    scene.hydrateProgress(
      hydrated.unlockedLevel,
      hydrated.clearedLevels,
      hydrated.score,
      hydrated.currentLevelIndex
    );
    const hud = new HudController(scene);
    scene.setCallbacks({
      onStateChanged: (snapshot) => {
        hud.syncFromState(snapshot);
      },
      onFeedback: (msg, tone) => hud.showFeedback(msg, tone),
      onLevelCleared: () => {
        const progress = scene.getProgress();
        void saveState(SAVE_KEY, {
          schemaVersion: 1,
          ...progress
        });
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#07122a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    registerAutoSave(
      () => ({
        [SAVE_KEY]: {
          schemaVersion: 1,
          ...scene.getProgress()
        }
      }),
      { intervalMs: 12e3 }
    );
    window.game = {
      get state() {
        return scene.getSnapshot();
      },
      sim: (seconds) => {
        scene.sim(seconds);
      },
      pause: () => scene.pauseSim(),
      resume: () => scene.resumeSim(),
      startGame: () => scene.startGame(),
      launchCoaster: () => scene.launchOrRewind(),
      selectLevel: (index) => scene.loadLevel(index),
      setTrack: (leadSign, roots) => scene.setTrackDirect(leadSign, roots)
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUY4QlpNMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9CbHVlcHJpbnRTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9tYXRoL3BvbHlub21pYWwudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEJsdWVwcmludFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQmx1ZXByaW50U2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ25lb25fcG9seV9jb2FzdGVyX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZExldmVsOiAwLFxuICBjbGVhcmVkTGV2ZWxzOiBbXSxcbiAgc2NvcmU6IDAsXG4gIGN1cnJlbnRMZXZlbEluZGV4OiAwLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gRW5zdXJlIG9mZmxpbmUgT0ZMIGZvbnRzIGFyZSByZWFkeSBiZWZvcmUgZHJhd2luZyBDYW52YXMvV2ViR0wgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZm9udCByZWFkaW5lc3MgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgc2F2ZSBkYXRhIHNhZmVseVxuICBjb25zdCByYXdTYXZlID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgY29uc3QgaHlkcmF0ZWQ6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRMZXZlbDogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmU/LnVubG9ja2VkTGV2ZWwpID8gKHJhd1NhdmUudW5sb2NrZWRMZXZlbCBhcyBudW1iZXIpIDogMCxcbiAgICBjbGVhcmVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KHJhd1NhdmU/LmNsZWFyZWRMZXZlbHMpID8gcmF3U2F2ZS5jbGVhcmVkTGV2ZWxzIDogW10sXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5zY29yZSkgPyAocmF3U2F2ZS5zY29yZSBhcyBudW1iZXIpIDogMCxcbiAgICBjdXJyZW50TGV2ZWxJbmRleDogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmU/LmN1cnJlbnRMZXZlbEluZGV4KVxuICAgICAgPyAocmF3U2F2ZS5jdXJyZW50TGV2ZWxJbmRleCBhcyBudW1iZXIpXG4gICAgICA6IDAsXG4gIH07XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgQmx1ZXByaW50U2NlbmUoKTtcbiAgc2NlbmUuaHlkcmF0ZVByb2dyZXNzKFxuICAgIGh5ZHJhdGVkLnVubG9ja2VkTGV2ZWwsXG4gICAgaHlkcmF0ZWQuY2xlYXJlZExldmVscyxcbiAgICBoeWRyYXRlZC5zY29yZSxcbiAgICBoeWRyYXRlZC5jdXJyZW50TGV2ZWxJbmRleCxcbiAgKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzY2VuZSk7XG5cbiAgc2NlbmUuc2V0Q2FsbGJhY2tzKHtcbiAgICBvblN0YXRlQ2hhbmdlZDogKHNuYXBzaG90KSA9PiB7XG4gICAgICBodWQuc3luY0Zyb21TdGF0ZShzbmFwc2hvdCk7XG4gICAgfSxcbiAgICBvbkZlZWRiYWNrOiAobXNnLCB0b25lKSA9PiBodWQuc2hvd0ZlZWRiYWNrKG1zZywgdG9uZSksXG4gICAgb25MZXZlbENsZWFyZWQ6ICgpID0+IHtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gc2NlbmUuZ2V0UHJvZ3Jlc3MoKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIC4uLnByb2dyZXNzLFxuICAgICAgfSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzEyMmEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gUmVnaXN0ZXIgc2VhbWxlc3MgdGFiLWNsb3NlICYgcGVyaW9kaWMgYXV0by1zYXZlXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4gKHtcbiAgICAgIFtTQVZFX0tFWV06IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgLi4uc2NlbmUuZ2V0UHJvZ3Jlc3MoKSxcbiAgICAgIH0sXG4gICAgfSksXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9LFxuICApO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgIHNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlOiAoKSA9PiBzY2VuZS5wYXVzZVNpbSgpLFxuICAgIHJlc3VtZTogKCkgPT4gc2NlbmUucmVzdW1lU2ltKCksXG4gICAgc3RhcnRHYW1lOiAoKSA9PiBzY2VuZS5zdGFydEdhbWUoKSxcbiAgICBsYXVuY2hDb2FzdGVyOiAoKSA9PiBzY2VuZS5sYXVuY2hPclJld2luZCgpLFxuICAgIHNlbGVjdExldmVsOiAoaW5kZXg6IG51bWJlcikgPT4gc2NlbmUubG9hZExldmVsKGluZGV4KSxcbiAgICBzZXRUcmFjazogKGxlYWRTaWduLCByb290cykgPT4gc2NlbmUuc2V0VHJhY2tEaXJlY3QobGVhZFNpZ24sIHJvb3RzKSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7XG4gIGNvbXB1dGVWaXN1YWxTY2FsZSxcbiAgZXZhbHVhdGVWaXN1YWxTbG9wZSxcbiAgZXZhbHVhdGVWaXN1YWxZLFxuICBmb3JtYXRFcXVhdGlvblBsYWluLFxuICBnZXRDb21iaW5lZE11bHRpcGxpY2l0eUF0LFxuICBnZXRFbmRCZWhhdmlvcixcbiAgR1JBUEhfWF9NQVgsXG4gIEdSQVBIX1hfTUlOLFxuICBST09UX1hfTUFYLFxuICBST09UX1hfTUlOLFxufSBmcm9tICcuLi9tYXRoL3BvbHlub21pYWwnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIENoZWNrcG9pbnRTcGVjLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGV2ZWxTcGVjLFxuICBSb290VGVybSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25TdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIG9uRmVlZGJhY2s6IChtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICdpbmZvJyB8ICd3YXJuJyB8ICdvaycpID0+IHZvaWQ7XG4gIG9uTGV2ZWxDbGVhcmVkOiAobGV2ZWxJbmRleDogbnVtYmVyLCBlcXVhdGlvbjogc3RyaW5nLCBzY29yZTogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgR3JhcGhNZXRyaWNzIHtcbiAgbGVmdDogbnVtYmVyO1xuICByaWdodDogbnVtYmVyO1xuICB0b3A6IG51bWJlcjtcbiAgYm90dG9tOiBudW1iZXI7XG4gIGNlbnRlclk6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGhhbGZZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSb290SGFuZGxlVUkge1xuICByb290SWQ6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBjb3JlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIG11bHRCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBDaGVja3BvaW50VmlzdWFsIHtcbiAgc3BlYzogQ2hlY2twb2ludFNwZWM7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICByYWlsTGluZT86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgY2xlYXJlZDogYm9vbGVhbjtcbiAgY3VycmVudFg6IG51bWJlcjtcbiAgY3VycmVudFk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNhZmV0eVBhZFZpc3VhbCB7XG4gIHg6IG51bWJlcjtcbiAgc2lkZTogJ2Fib3ZlJyB8ICdiZWxvdyc7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNsZWFyZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBDcm9zc0dhdGVWaXN1YWwge1xuICB4OiBudW1iZXI7XG4gIGRpcmVjdGlvbj86ICdkb3duJyB8ICd1cCc7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNsZWFyZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBCbHVlcHJpbnRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTY2VuZUNhbGxiYWNrcyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEdhbWUgbW9kZSAmIHByb2dyZXNzaW9uXG4gIHByaXZhdGUgbW9kZTogJ3RpdGxlJyB8ICdlZGl0JyB8ICdyaWRpbmcnIHwgJ3Jld2luZGluZycgfCAnYXBwcm92ZWQnID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgY2xlYXJlZExldmVscyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBwcml2YXRlIHVubG9ja2VkTGV2ZWwgPSAwO1xuXG4gIC8vIEVkaXRhYmxlIHBvbHlub21pYWwgc3RhdGVcbiAgcHJpdmF0ZSBsZWFkU2lnbjogMSB8IC0xID0gMTtcbiAgcHJpdmF0ZSByb290czogUm9vdFRlcm1bXSA9IFtdO1xuICBwcml2YXRlIG5leHRSb290SWQgPSAxO1xuXG4gIC8vIFJpZGUgc2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGNvYXN0ZXJYID0gLTUuMzU7XG4gIHByaXZhdGUgY29hc3RlclkgPSAwO1xuICBwcml2YXRlIGNvYXN0ZXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgcmV3aW5kU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSByZXdpbmRTdGFydFkgPSAwO1xuICBwcml2YXRlIHJld2luZFByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBjaGVja2VkTGVmdEVuZCA9IGZhbHNlO1xuICBwcml2YXRlIHJpZGVTY2FsZSA9IDEwO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlIGZvciBjYW52YXMgcm9vdCBoYW5kbGVzXG4gIHByaXZhdGUgZHJhZ2dpbmdSb290SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydENsaWVudFggPSAwO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgbWV0cmljczogR3JhcGhNZXRyaWNzID0ge1xuICAgIGxlZnQ6IDcyLFxuICAgIHJpZ2h0OiAxMjA4LFxuICAgIHRvcDogOTYsXG4gICAgYm90dG9tOiA2MjAsXG4gICAgY2VudGVyWTogMzU4LFxuICAgIHdpZHRoOiAxMTM2LFxuICAgIGhlaWdodDogNTI0LFxuICAgIGhhbGZZOiAyMjAsXG4gIH07XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzIChyZWNyZWF0ZWQgaW4gY3JlYXRlKCkpXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGF4aXNMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICBwcml2YXRlIGxlZnRTdGF0aW9uR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpZ2h0U3RhdGlvbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZWZ0RW5kTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByaWdodEVuZExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGVmdENyb3dkITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0Q3Jvd2QhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVmdENyb3dkQmFzZVkgPSAwO1xuICBwcml2YXRlIHJpZ2h0Q3Jvd2RCYXNlWSA9IDA7XG4gIHByaXZhdGUgY3Jvd2RDaGVlclRpbWVyID0gMDtcblxuICBwcml2YXRlIGNvYXN0ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXBwcm92ZWRTdGFtcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIGNoZWNrcG9pbnRWaXN1YWxzOiBDaGVja3BvaW50VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBzYWZldHlQYWRWaXN1YWxzOiBTYWZldHlQYWRWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGNyb3NzR2F0ZVZpc3VhbHM6IENyb3NzR2F0ZVZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgcm9vdEhhbmRsZXM6IFJvb3RIYW5kbGVVSVtdID0gW107XG5cbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrQWNjdW0gPSAwO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0JsdWVwcmludFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q2FsbGJhY2tzKGNiOiBTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2I7XG4gIH1cblxuICBwdWJsaWMgaHlkcmF0ZVByb2dyZXNzKHVubG9ja2VkTGV2ZWw6IG51bWJlciwgY2xlYXJlZExldmVsczogbnVtYmVyW10sIHNjb3JlOiBudW1iZXIsIGxldmVsSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB1bmxvY2tlZExldmVsKSk7XG4gICAgdGhpcy5jbGVhcmVkTGV2ZWxzID0gbmV3IFNldChjbGVhcmVkTGV2ZWxzLmZpbHRlcigoaSkgPT4gaSA+PSAwICYmIGkgPCBMRVZFTFMubGVuZ3RoKSk7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHNjb3JlKTtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLnVubG9ja2VkTGV2ZWwsIGxldmVsSW5kZXgpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQcm9ncmVzcygpOiB7IHVubG9ja2VkTGV2ZWw6IG51bWJlcjsgY2xlYXJlZExldmVsczogbnVtYmVyW107IHNjb3JlOiBudW1iZXI7IGN1cnJlbnRMZXZlbEluZGV4OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHVubG9ja2VkTGV2ZWw6IHRoaXMudW5sb2NrZWRMZXZlbCxcbiAgICAgIGNsZWFyZWRMZXZlbHM6IEFycmF5LmZyb20odGhpcy5jbGVhcmVkTGV2ZWxzKS5zb3J0KChhLCBiKSA9PiBhIC0gYiksXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGN1cnJlbnRMZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmx1ZXByaW50X3BhcmsnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JsdWVwcmludF9wYXJrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29hc3Rlcl9jYXInLCAnYXNzZXRzL3Nwcml0ZXMvY29hc3Rlcl9jYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGF0aW9uX2dhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvc3RhdGlvbl9nYXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2FmZXR5X3BhZCcsICdhc3NldHMvc3ByaXRlcy9zYWZldHlfcGFkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3Jvd2Rfc2lsaG91ZXR0ZXMnLCAnYXNzZXRzL3Nwcml0ZXMvY3Jvd2Rfc2lsaG91ZXR0ZXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcHByb3ZlZF9zdGFtcCcsICdhc3NldHMvc3ByaXRlcy9hcHByb3ZlZF9zdGFtcC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLWNyZWF0ZSBkaXNwbGF5IG9iamVjdCBwb29scyBjbGVhbmx5XG4gICAgdGhpcy5heGlzTGFiZWxzID0gW107XG4gICAgdGhpcy5jaGVja3BvaW50VmlzdWFscyA9IFtdO1xuICAgIHRoaXMuc2FmZXR5UGFkVmlzdWFscyA9IFtdO1xuICAgIHRoaXMuY3Jvc3NHYXRlVmlzdWFscyA9IFtdO1xuICAgIHRoaXMucm9vdEhhbmRsZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuZHJhZ2dpbmdSb290SWQgPSBudWxsO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JsdWVwcmludF9wYXJrJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmxlZnRTdGF0aW9uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnJpZ2h0U3RhdGlvbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuXG4gICAgdGhpcy5sZWZ0Q3Jvd2QgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY3Jvd2Rfc2lsaG91ZXR0ZXMnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnJpZ2h0Q3Jvd2QgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY3Jvd2Rfc2lsaG91ZXR0ZXMnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg2KTtcblxuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmQ0NDcnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LCAxOCwgNDIsIDAuODUpJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgIH07XG4gICAgdGhpcy5sZWZ0RW5kTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFTlRSWSBISUdIJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMucmlnaHRFbmRMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0VYSVQgTE9XJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gQXhpcyBpbnRlZ2VyIGxhYmVscyAtNS4uKzVcbiAgICBmb3IgKGxldCB4ID0gLTU7IHggPD0gNTsgeCsrKSB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHt4fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IHggPT09IDAgPyAnI2ZmZDQ0NycgOiAnIzdlYzJlOCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICB0aGlzLmF4aXNMYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIC8vIENvYXN0ZXIgY2FyIHNwcml0ZSAoYm90dG9tLWNlbnRlciBuZWFyIHdoZWVscyBzbyBpdCByaWRlcyBkaXJlY3RseSBPTiB0aGUgbmVvbiByYWlsISlcbiAgICB0aGlzLmNvYXN0ZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdjb2FzdGVyX2NhcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NClcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBBcHByb3ZlZCBzdGFtcCBzcHJpdGUgKGhpZGRlbiB1bnRpbCBsZXZlbCBjbGVhcmVkKVxuICAgIHRoaXMuYXBwcm92ZWRTdGFtcCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2FwcHJvdmVkX3N0YW1wJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjQpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBQb2ludGVyIGxpc3RlbmVycyBmb3IgZHJhZ2dpbmcgcm9vdCBoYW5kbGVzIHNtb290aGx5IGFsb25nIHgtYXhpc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwLCB0aGlzKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsIGxheW91dCAmIHNjZW5pYyB0aXRsZSBkZW1vXG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zZXR1cFRpdGxlRGVtbygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICAvLyAtLS0tIFB1YmxpYyBHYW1lcGxheSBBUEkgLS0tLVxuXG4gIHB1YmxpYyBzdGFydEdhbWUobGV2ZWxJZHg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgY29uc3QgdGFyZ2V0ID0gbGV2ZWxJZHggIT09IHVuZGVmaW5lZCA/IGxldmVsSWR4IDogdGhpcy5sZXZlbEluZGV4O1xuICAgIHRoaXMubG9hZExldmVsKHRhcmdldCk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gY2xhbXBlZDtcbiAgICBjb25zdCBzcGVjID0gTEVWRUxTW2NsYW1wZWRdO1xuXG4gICAgdGhpcy5tb2RlID0gJ2VkaXQnO1xuICAgIHRoaXMubGVhZFNpZ24gPSBzcGVjLmluaXRpYWxTaWduO1xuICAgIHRoaXMucm9vdHMgPSBzcGVjLmluaXRpYWxSb290cy5tYXAoKHIpID0+ICh7XG4gICAgICBpZDogdGhpcy5uZXh0Um9vdElkKyssXG4gICAgICB4OiByLngsXG4gICAgICBtdWx0aXBsaWNpdHk6IHIubXVsdGlwbGljaXR5LFxuICAgIH0pKTtcbiAgICB0aGlzLmFwcHJvdmVkU3RhbXAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmNyb3dkQ2hlZXJUaW1lciA9IDA7XG5cbiAgICB0aGlzLnJlYnVpbGRMZXZlbE9iamVjdHMoc3BlYyk7XG4gICAgdGhpcy5yZWJ1aWxkUm9vdEhhbmRsZXMoKTtcbiAgICB0aGlzLnJlc2V0Q29hc3RlclRvU3RhdGlvbigpO1xuICAgIHRoaXMucmVkcmF3QWxsKCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uRmVlZGJhY2soc3BlYy5zdWJ0aXRsZSArICcgXHUyMDE0IERyYWcgcm9vdHMgb3IgY2xpY2sgYnV0dG9ucywgdGhlbiBwcmVzcyBMQVVOQ0ghJywgJ2luZm8nKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0Q3VycmVudExldmVsKCk6IHZvaWQge1xuICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVMZWFkU2lnbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnYXBwcm92ZWQnKSByZXR1cm47XG4gICAgc291bmQucGxheSgndG9nZ2xlJyk7XG4gICAgdGhpcy5sZWFkU2lnbiA9IHRoaXMubGVhZFNpZ24gPiAwID8gLTEgOiAxO1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdlZGl0Jykge1xuICAgICAgdGhpcy5yZXNldENvYXN0ZXJUb1N0YXRpb24oKTtcbiAgICB9XG4gICAgdGhpcy5yZWRyYXdBbGwoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIG51ZGdlUm9vdChyb290SWQ6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdhcHByb3ZlZCcpIHJldHVybjtcbiAgICBjb25zdCByID0gdGhpcy5yb290cy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSByb290SWQpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IG5leHRYID0gTWF0aC5tYXgoUk9PVF9YX01JTiwgTWF0aC5taW4oUk9PVF9YX01BWCwgTWF0aC5yb3VuZChyLnggKyBkZWx0YSkpKTtcbiAgICBpZiAobmV4dFggPT09IHIueCkgcmV0dXJuO1xuICAgIHIueCA9IG5leHRYO1xuICAgIHNvdW5kLnBsYXkoJ3NuYXAnKTtcbiAgICB0aGlzLnN5bmNSb290SGFuZGxlUG9zaXRpb25zKCk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2VkaXQnKSB7XG4gICAgICB0aGlzLnJlc2V0Q29hc3RlclRvU3RhdGlvbigpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0FsbCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUm9vdE11bHRpcGxpY2l0eShyb290SWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdhcHByb3ZlZCcpIHJldHVybjtcbiAgICBjb25zdCByID0gdGhpcy5yb290cy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSByb290SWQpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIHIubXVsdGlwbGljaXR5ID0gci5tdWx0aXBsaWNpdHkgPT09IDEgPyAyIDogMTtcbiAgICBzb3VuZC5wbGF5KCd0b2dnbGUnLCB7IHJhdGU6IHIubXVsdGlwbGljaXR5ID09PSAyID8gMS4xNSA6IDAuOTIgfSk7XG4gICAgdGhpcy5yZWJ1aWxkUm9vdEhhbmRsZXMoKTtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnZWRpdCcpIHtcbiAgICAgIHRoaXMucmVzZXRDb2FzdGVyVG9TdGF0aW9uKCk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3QWxsKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZGRSb290KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdhcHByb3ZlZCcpIHJldHVybjtcbiAgICBjb25zdCBzcGVjID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgaWYgKHRoaXMucm9vdHMubGVuZ3RoID49IHNwZWMubWF4Um9vdHMpIHJldHVybjtcbiAgICAvLyBQaWNrIGFuIHVub2NjdXBpZWQgaW50ZWdlciByb290IG5lYXIgMFxuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSBbMCwgMSwgLTEsIDIsIC0yLCAzLCAtMywgNCwgLTRdO1xuICAgIGNvbnN0IGNob3NlbiA9IGNhbmRpZGF0ZXMuZmluZCgoYykgPT4gIXRoaXMucm9vdHMuc29tZSgocikgPT4gci54ID09PSBjKSkgPz8gMDtcbiAgICB0aGlzLnJvb3RzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dFJvb3RJZCsrLFxuICAgICAgeDogY2hvc2VuLFxuICAgICAgbXVsdGlwbGljaXR5OiAxLFxuICAgIH0pO1xuICAgIHNvdW5kLnBsYXkoJ3RvZ2dsZScpO1xuICAgIHRoaXMucmVidWlsZFJvb3RIYW5kbGVzKCk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2VkaXQnKSB7XG4gICAgICB0aGlzLnJlc2V0Q29hc3RlclRvU3RhdGlvbigpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0FsbCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlUm9vdChyb290SWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdhcHByb3ZlZCcgfHwgdGhpcy5yb290cy5sZW5ndGggPD0gMSkgcmV0dXJuO1xuICAgIHRoaXMucm9vdHMgPSB0aGlzLnJvb3RzLmZpbHRlcigocikgPT4gci5pZCAhPT0gcm9vdElkKTtcbiAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMucmVidWlsZFJvb3RIYW5kbGVzKCk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2VkaXQnKSB7XG4gICAgICB0aGlzLnJlc2V0Q29hc3RlclRvU3RhdGlvbigpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0FsbCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VHJhY2tEaXJlY3QobGVhZFNpZ246IDEgfCAtMSwgcm9vdHM6IEFycmF5PHsgeDogbnVtYmVyOyBtdWx0aXBsaWNpdHk6IDEgfCAyIH0+KTogdm9pZCB7XG4gICAgdGhpcy5sZWFkU2lnbiA9IGxlYWRTaWduO1xuICAgIHRoaXMucm9vdHMgPSByb290cy5tYXAoKHIpID0+ICh7XG4gICAgICBpZDogdGhpcy5uZXh0Um9vdElkKyssXG4gICAgICB4OiBNYXRoLm1heChST09UX1hfTUlOLCBNYXRoLm1pbihST09UX1hfTUFYLCByLngpKSxcbiAgICAgIG11bHRpcGxpY2l0eTogci5tdWx0aXBsaWNpdHksXG4gICAgfSkpO1xuICAgIHRoaXMucmVidWlsZFJvb3RIYW5kbGVzKCk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2VkaXQnKSB7XG4gICAgICB0aGlzLnJlc2V0Q29hc3RlclRvU3RhdGlvbigpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0FsbCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoT3JSZXdpbmQoKTogdm9pZCB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5tb2RlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5tb2RlID09PSAnYXBwcm92ZWQnKSB7XG4gICAgICB0aGlzLm5leHRMZXZlbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5tb2RlID09PSAncmlkaW5nJyB8fCB0aGlzLm1vZGUgPT09ICdyZXdpbmRpbmcnKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTYWZldHlSZXdpbmQoJ01hbnVhbCBzYWZldHkgcmV3aW5kISBBZGp1c3QgeW91ciBlcXVhdGlvbiBhbmQgcmVsYXVuY2guJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQmVnaW4gdGVzdCByaWRlXG4gICAgdGhpcy5tb2RlID0gJ3JpZGluZyc7XG4gICAgdGhpcy5jb2FzdGVyWCA9IC01LjQ1O1xuICAgIHRoaXMuY2hlY2tlZExlZnRFbmQgPSBmYWxzZTtcbiAgICB0aGlzLnJpZGVTY2FsZSA9IGNvbXB1dGVWaXN1YWxTY2FsZSh0aGlzLmxlYWRTaWduLCB0aGlzLnJvb3RzKTtcbiAgICBmb3IgKGNvbnN0IGNwIG9mIHRoaXMuY2hlY2twb2ludFZpc3VhbHMpIHtcbiAgICAgIGNwLmNsZWFyZWQgPSBmYWxzZTtcbiAgICAgIGNwLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLnNhZmV0eVBhZFZpc3VhbHMpIHtcbiAgICAgIHNwLmNsZWFyZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBjZyBvZiB0aGlzLmNyb3NzR2F0ZVZpc3VhbHMpIHtcbiAgICAgIGNnLmNsZWFyZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgc291bmQucGxheSgnbGF1bmNoJyk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uRmVlZGJhY2soJ0NvYXN0ZXIgbGF1bmNoZWQhIFdhdGNoaW5nIGVuZCBiZWhhdmlvciwgcGFkcyAmIGdhdGVzLi4uJywgJ2luZm8nKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIG5leHRMZXZlbCgpOiB2b2lkIHtcbiAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5sZXZlbEluZGV4ICsgMSkgJSBMRVZFTFMubGVuZ3RoO1xuICAgIHRoaXMubG9hZExldmVsKG5leHRJZHgpO1xuICB9XG5cbiAgcHVibGljIHBhdXNlU2ltKCk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZVNpbSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHNwZWMgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XSA/PyBMRVZFTFNbMF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5tb2RlID09PSAndGl0bGUnID8gJ3RpdGxlJyA6ICdwbGF5aW5nJyxcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGxldmVsTmFtZTogc3BlYy5uYW1lLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGxlYWRTaWduOiB0aGlzLmxlYWRTaWduLFxuICAgICAgcm9vdHM6IHRoaXMucm9vdHMubWFwKChyKSA9PiAoeyB4OiByLngsIG11bHRpcGxpY2l0eTogci5tdWx0aXBsaWNpdHkgfSkpLFxuICAgICAgZXF1YXRpb246IGZvcm1hdEVxdWF0aW9uUGxhaW4odGhpcy5sZWFkU2lnbiwgdGhpcy5yb290cyksXG4gICAgICBjbGVhcmVkQ291bnQ6IHRoaXMuY2xlYXJlZExldmVscy5zaXplLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jb2FzdGVyU3ByaXRlPy54ID8/IDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuY29hc3RlclNwcml0ZT8ueSA/PyAwKSxcbiAgICAgICAgY29hc3Rlclg6IE1hdGgucm91bmQodGhpcy5jb2FzdGVyWCAqIDEwMCkgLyAxMDAsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICAvLyAtLS0tIERldGVybWluaXN0aWMgVXBkYXRlIExvb3AgLS0tLVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBBbmltYXRlIG1vdmluZyBjaGVja3BvaW50cyAoTGV2ZWwgNiBtb3ZpbmcgdGVycmFpbilcbiAgICB0aGlzLnVwZGF0ZU1vdmluZ0NoZWNrcG9pbnRzKCk7XG5cbiAgICAvLyBVcGRhdGUgY3Jvd2QgY2hlZXIganVtcCBhbmltYXRpb25cbiAgICBpZiAodGhpcy5jcm93ZENoZWVyVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNyb3dkQ2hlZXJUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY3Jvd2RDaGVlclRpbWVyIC0gZHQpO1xuICAgICAgY29uc3QganVtcCA9IE1hdGguYWJzKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE0KSkgKiAxMjtcbiAgICAgIHRoaXMubGVmdENyb3dkLnNldFkodGhpcy5sZWZ0Q3Jvd2RCYXNlWSAtIGp1bXApO1xuICAgICAgdGhpcy5yaWdodENyb3dkLnNldFkodGhpcy5yaWdodENyb3dkQmFzZVkgLSBqdW1wKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaWRsZUJvYiA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuMikgKiAyO1xuICAgICAgdGhpcy5sZWZ0Q3Jvd2Quc2V0WSh0aGlzLmxlZnRDcm93ZEJhc2VZIC0gTWF0aC5tYXgoMCwgaWRsZUJvYikpO1xuICAgICAgdGhpcy5yaWdodENyb3dkLnNldFkodGhpcy5yaWdodENyb3dkQmFzZVkgLSBNYXRoLm1heCgwLCAtaWRsZUJvYikpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RlcFRpdGxlRGVtbyhkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1vZGUgPT09ICdyaWRpbmcnKSB7XG4gICAgICB0aGlzLnN0ZXBSaWRlKGR0KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ3Jld2luZGluZycpIHtcbiAgICAgIHRoaXMuc3RlcFJld2luZChkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5zdGVwU3BhcmtzKGR0KTtcbiAgICB0aGlzLmRyYXdUcmFjaygpO1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFRpdGxlRGVtbygpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSAndGl0bGUnO1xuICAgIHRoaXMubGVhZFNpZ24gPSAtMTtcbiAgICB0aGlzLnJvb3RzID0gW1xuICAgICAgeyBpZDogdGhpcy5uZXh0Um9vdElkKyssIHg6IC0yLCBtdWx0aXBsaWNpdHk6IDIgfSxcbiAgICAgIHsgaWQ6IHRoaXMubmV4dFJvb3RJZCsrLCB4OiAzLCBtdWx0aXBsaWNpdHk6IDEgfSxcbiAgICBdO1xuICAgIHRoaXMucmlkZVNjYWxlID0gY29tcHV0ZVZpc3VhbFNjYWxlKHRoaXMubGVhZFNpZ24sIHRoaXMucm9vdHMpO1xuICAgIHRoaXMuY29hc3RlclggPSAtNS40O1xuICAgIHRoaXMuY2xlYXJMZXZlbE9iamVjdHMoKTtcbiAgICB0aGlzLmNsZWFyUm9vdEhhbmRsZXMoKTtcbiAgICB0aGlzLmxlZnRFbmRMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJpZ2h0RW5kTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5yZWRyYXdBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFRpdGxlRGVtbyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb2FzdGVyWCArPSAyLjM1ICogZHQ7XG4gICAgaWYgKHRoaXMuY29hc3RlclggPiA1LjUpIHtcbiAgICAgIHRoaXMuY29hc3RlclggPSAtNS41O1xuICAgIH1cbiAgICB0aGlzLnBvc2l0aW9uQ29hc3Rlck9uQ3VydmUodGhpcy5jb2FzdGVyWCwgdGhpcy5yaWRlU2NhbGUpO1xuICAgIHRoaXMuZW1pdFJpZGVTcGFya3MoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUmlkZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIC8vIEFsbG93IGxpdmUgcm9vdCByZWNhbGN1bGF0aW9uIGR1cmluZyByaWRlIChlc3BlY2lhbGx5IGF3ZXNvbWUgb24gTGV2ZWwgNiEpXG4gICAgY29uc3QgdGFyZ2V0U2NhbGUgPSBjb21wdXRlVmlzdWFsU2NhbGUodGhpcy5sZWFkU2lnbiwgdGhpcy5yb290cyk7XG4gICAgdGhpcy5yaWRlU2NhbGUgKz0gKHRhcmdldFNjYWxlIC0gdGhpcy5yaWRlU2NhbGUpICogTWF0aC5taW4oMSwgZHQgKiA4KTtcblxuICAgIGNvbnN0IHByZXZYID0gdGhpcy5jb2FzdGVyWDtcbiAgICBjb25zdCBzbG9wZSA9IGV2YWx1YXRlVmlzdWFsU2xvcGUodGhpcy5jb2FzdGVyWCwgdGhpcy5sZWFkU2lnbiwgdGhpcy5yb290cywgdGhpcy5yaWRlU2NhbGUpO1xuICAgIC8vIEZ1biBjb2FzdGVyIHNwZWVkOiBmYXN0ZXIgZG93bmhpbGwsIGVuZXJnZXRpYyB1cGhpbGxcbiAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkNsYW1wKDMuMyAtIHNsb3BlICogMC43NSwgMi4zNSwgNC40KTtcbiAgICB0aGlzLmNvYXN0ZXJYICs9IHNwZWVkICogZHQ7XG4gICAgdGhpcy5wb3NpdGlvbkNvYXN0ZXJPbkN1cnZlKHRoaXMuY29hc3RlclgsIHRoaXMucmlkZVNjYWxlKTtcbiAgICB0aGlzLmVtaXRSaWRlU3BhcmtzKGR0KTtcblxuICAgIC8vIDEuIENoZWNrIExlZnQgRW50cnkgR2F0ZSBlbmQgYmVoYXZpb3JcbiAgICBpZiAoIXRoaXMuY2hlY2tlZExlZnRFbmQgJiYgdGhpcy5jb2FzdGVyWCA+PSAtNS4wNSkge1xuICAgICAgdGhpcy5jaGVja2VkTGVmdEVuZCA9IHRydWU7XG4gICAgICBjb25zdCBlYiA9IGdldEVuZEJlaGF2aW9yKHRoaXMubGVhZFNpZ24sIHRoaXMucm9vdHMpO1xuICAgICAgaWYgKGViLmxlZnQgIT09IHNwZWMubGVmdEVuZCkge1xuICAgICAgICBjb25zdCBleHBlY3RlZCA9IHNwZWMubGVmdEVuZCA9PT0gJ2hpZ2gnID8gJ0hJR0gnIDogJ0xPVyc7XG4gICAgICAgIHRoaXMudHJpZ2dlclNhZmV0eVJld2luZChcbiAgICAgICAgICBgTGVmdCBlbnRyeSBtdXN0IHN0YXJ0ICR7ZXhwZWN0ZWR9ISBGbGlwIExlYWQgU2lnbiBvciB0b2dnbGUgYSByb290J3MgRXZlbi9PZGQgZGVncmVlLmAsXG4gICAgICAgICk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayBTYWZldHkgUGFkcyAobXVzdCBoYXZlIEVWRU4gbXVsdGlwbGljaXR5ICYgc3RheSBvbiBleHBlY3RlZCBzaWRlKVxuICAgIGZvciAoY29uc3QgcGFkIG9mIHRoaXMuc2FmZXR5UGFkVmlzdWFscykge1xuICAgICAgaWYgKCFwYWQuY2xlYXJlZCAmJiBwcmV2WCA8IHBhZC54ICsgMC4wOCAmJiB0aGlzLmNvYXN0ZXJYID49IHBhZC54ICsgMC4wOCkge1xuICAgICAgICBjb25zdCBtdWx0ID0gZ2V0Q29tYmluZWRNdWx0aXBsaWNpdHlBdChwYWQueCwgdGhpcy5yb290cywgMC4zNSk7XG4gICAgICAgIGNvbnN0IHlCZWZvcmUgPSBldmFsdWF0ZVZpc3VhbFkocGFkLnggLSAwLjUsIHRoaXMubGVhZFNpZ24sIHRoaXMucm9vdHMsIHRoaXMucmlkZVNjYWxlKTtcbiAgICAgICAgY29uc3QgeUFmdGVyID0gZXZhbHVhdGVWaXN1YWxZKHBhZC54ICsgMC41LCB0aGlzLmxlYWRTaWduLCB0aGlzLnJvb3RzLCB0aGlzLnJpZGVTY2FsZSk7XG5cbiAgICAgICAgaWYgKG11bHQgPT09IDApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJTYWZldHlSZXdpbmQoXG4gICAgICAgICAgICBgTWlzc2VkIFNhZmV0eSBQYWQgYXQgeCA9ICR7cGFkLnh9ISBQbGFjZSBhbiBFdmVuIChcdTAwQjIpIHJvb3Qgb24geCA9ICR7cGFkLnh9LmAsXG4gICAgICAgICAgKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG11bHQgJSAyID09PSAxKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyU2FmZXR5UmV3aW5kKFxuICAgICAgICAgICAgYE9kZCByb290IChcdTAwQjkpIGNyYXNoZWQgdGhyb3VnaCBTYWZldHkgUGFkIGF0IHggPSAke3BhZC54fSEgU3dpdGNoIGl0IHRvIEV2ZW4gKFx1MDBCMikgdG8gYm91bmNlLmAsXG4gICAgICAgICAgKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgY29ycmVjdFNpZGUgPSBwYWQuc2lkZSA9PT0gJ2Fib3ZlJyA/ICh5QmVmb3JlID4gMCAmJiB5QWZ0ZXIgPiAwKSA6ICh5QmVmb3JlIDwgMCAmJiB5QWZ0ZXIgPCAwKTtcbiAgICAgICAgaWYgKCFjb3JyZWN0U2lkZSkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlclNhZmV0eVJld2luZChcbiAgICAgICAgICAgIGBDb2FzdGVyIGhpdCBTYWZldHkgUGFkIGF0IHggPSAke3BhZC54fSBmcm9tIHVuZGVybmVhdGghIEZsaXAgTGVhZCBTaWduIG9yIGFkanVzdCByb290cy5gLFxuICAgICAgICAgICk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2xlYW4gYm91bmNlIVxuICAgICAgICBwYWQuY2xlYXJlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLnBsYXkoJ2JvdW5jZScpO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5ncmFwaFRvU2NyZWVuWChwYWQueCksIHRoaXMuZ3JhcGhUb1NjcmVlblkoMCksIDB4ZmY0N2I2LCAxNik7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogcGFkLnNwcml0ZSxcbiAgICAgICAgICBzY2FsZVk6IHBhZC5zcHJpdGUuc2NhbGVZICogMC42NSxcbiAgICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQ2hlY2sgQ3Jvc3MgR2F0ZXMgKG11c3QgaGF2ZSBPREQgbXVsdGlwbGljaXR5ISlcbiAgICBmb3IgKGNvbnN0IGdhdGUgb2YgdGhpcy5jcm9zc0dhdGVWaXN1YWxzKSB7XG4gICAgICBpZiAoIWdhdGUuY2xlYXJlZCAmJiBwcmV2WCA8IGdhdGUueCArIDAuMDggJiYgdGhpcy5jb2FzdGVyWCA+PSBnYXRlLnggKyAwLjA4KSB7XG4gICAgICAgIGNvbnN0IG11bHQgPSBnZXRDb21iaW5lZE11bHRpcGxpY2l0eUF0KGdhdGUueCwgdGhpcy5yb290cywgMC4zNSk7XG4gICAgICAgIGlmIChtdWx0ID09PSAwKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyU2FmZXR5UmV3aW5kKFxuICAgICAgICAgICAgYFRyYWNrIG1pc3NlZCBncm91bmQgQ3Jvc3MgR2F0ZSBhdCB4ID0gJHtnYXRlLnh9ISBQbGFjZSBhbiBPZGQgKFx1MDBCOSkgcm9vdCBhdCB4ID0gJHtnYXRlLnh9LmAsXG4gICAgICAgICAgKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG11bHQgJSAyID09PSAwKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyU2FmZXR5UmV3aW5kKFxuICAgICAgICAgICAgYEV2ZW4gcm9vdCAoXHUwMEIyKSBib3VuY2VkIGluc3RlYWQgb2YgY3Jvc3NpbmcgYXQgeCA9ICR7Z2F0ZS54fSEgU3dpdGNoIGl0IHRvIE9kZCAoXHUwMEI5KS5gLFxuICAgICAgICAgICk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmIChnYXRlLmRpcmVjdGlvbikge1xuICAgICAgICAgIGNvbnN0IHlCZWZvcmUgPSBldmFsdWF0ZVZpc3VhbFkoZ2F0ZS54IC0gMC40NSwgdGhpcy5sZWFkU2lnbiwgdGhpcy5yb290cywgdGhpcy5yaWRlU2NhbGUpO1xuICAgICAgICAgIGNvbnN0IHlBZnRlciA9IGV2YWx1YXRlVmlzdWFsWShnYXRlLnggKyAwLjQ1LCB0aGlzLmxlYWRTaWduLCB0aGlzLnJvb3RzLCB0aGlzLnJpZGVTY2FsZSk7XG4gICAgICAgICAgY29uc3QgZ29pbmdEb3duID0geUJlZm9yZSA+IDAgJiYgeUFmdGVyIDwgMDtcbiAgICAgICAgICBjb25zdCBnb2luZ1VwID0geUJlZm9yZSA8IDAgJiYgeUFmdGVyID4gMDtcbiAgICAgICAgICBpZiAoKGdhdGUuZGlyZWN0aW9uID09PSAnZG93bicgJiYgIWdvaW5nRG93bikgfHwgKGdhdGUuZGlyZWN0aW9uID09PSAndXAnICYmICFnb2luZ1VwKSkge1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyU2FmZXR5UmV3aW5kKFxuICAgICAgICAgICAgICBgQ3Jvc3NlZCB0aGUgd3JvbmcgZGlyZWN0aW9uIGF0IHggPSAke2dhdGUueH0hIEZsaXAgeW91ciBMZWFkIFNpZ24gKCsgLyBcdTIyMTIpLmAsXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBnYXRlLmNsZWFyZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5wbGF5KCdjaGVja3BvaW50JywgeyByYXRlOiAwLjkyIH0pO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5ncmFwaFRvU2NyZWVuWChnYXRlLngpLCB0aGlzLmdyYXBoVG9TY3JlZW5ZKDApLCAweDM4ZThmZiwgMTQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIENoZWNrIFN0YXRpb24gQ2hlY2twb2ludHNcbiAgICBmb3IgKGNvbnN0IGNwIG9mIHRoaXMuY2hlY2twb2ludFZpc3VhbHMpIHtcbiAgICAgIGlmICghY3AuY2xlYXJlZCAmJiBwcmV2WCA8IGNwLmN1cnJlbnRYICYmIHRoaXMuY29hc3RlclggPj0gY3AuY3VycmVudFgpIHtcbiAgICAgICAgY29uc3QgeUF0Q3AgPSBldmFsdWF0ZVZpc3VhbFkoY3AuY3VycmVudFgsIHRoaXMubGVhZFNpZ24sIHRoaXMucm9vdHMsIHRoaXMucmlkZVNjYWxlKTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHlBdENwIC0gY3AuY3VycmVudFkpIDw9IDAuMzApIHtcbiAgICAgICAgICBjcC5jbGVhcmVkID0gdHJ1ZTtcbiAgICAgICAgICBjcC5zcHJpdGUuc2V0VGludCgweDM4ZjI5ZSk7XG4gICAgICAgICAgc291bmQucGxheSgnY2hlY2twb2ludCcpO1xuICAgICAgICAgIHRoaXMuc3Bhd25CdXJzdChcbiAgICAgICAgICAgIHRoaXMuZ3JhcGhUb1NjcmVlblgoY3AuY3VycmVudFgpLFxuICAgICAgICAgICAgdGhpcy5ncmFwaFRvU2NyZWVuWShjcC5jdXJyZW50WSksXG4gICAgICAgICAgICAweGZmZDQ0NyxcbiAgICAgICAgICAgIDE4LFxuICAgICAgICAgICk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyU2FmZXR5UmV3aW5kKFxuICAgICAgICAgICAgYE1pc3NlZCBTdGF0aW9uIEdhdGUgYXQgeCA9ICR7Y3Auc3BlYy54fSEgQWRqdXN0IHlvdXIgY3VydmUgb3IgbGF1bmNoIHRpbWluZy5gLFxuICAgICAgICAgICk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQ2hlY2sgUmlnaHQgRXhpdCBHYXRlXG4gICAgaWYgKHRoaXMuY29hc3RlclggPj0gNS4xNSkge1xuICAgICAgY29uc3QgZWIgPSBnZXRFbmRCZWhhdmlvcih0aGlzLmxlYWRTaWduLCB0aGlzLnJvb3RzKTtcbiAgICAgIGlmIChlYi5yaWdodCAhPT0gc3BlYy5yaWdodEVuZCkge1xuICAgICAgICBjb25zdCBleHBlY3RlZCA9IHNwZWMucmlnaHRFbmQgPT09ICdoaWdoJyA/ICdISUdIJyA6ICdMT1cnO1xuICAgICAgICB0aGlzLnRyaWdnZXJTYWZldHlSZXdpbmQoXG4gICAgICAgICAgYFJpZ2h0IGV4aXQgbXVzdCBmaW5pc2ggJHtleHBlY3RlZH0hIENoZWNrIHlvdXIgTGVhZGluZyBTaWduICgrIC8gXHUyMjEyKS5gLFxuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBjaGVja3BvaW50L3BhZC9nYXRlIHdhcyBzb21laG93IHNraXBwZWRcbiAgICAgIGNvbnN0IG1pc3NlZENwID0gdGhpcy5jaGVja3BvaW50VmlzdWFscy5maW5kKChjKSA9PiAhYy5jbGVhcmVkKTtcbiAgICAgIGlmIChtaXNzZWRDcCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTYWZldHlSZXdpbmQoYE1pc3NlZCBhIFN0YXRpb24gR2F0ZSEgVGhyZWFkIGV2ZXJ5IHJpbmcgb24gdGhlIGJsdWVwcmludC5gKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBTVUNDRVNTIFx1MjAxNCBMRVZFTCBBUFBST1ZFRCFcbiAgICAgIHRoaXMudHJpZ2dlckxldmVsQXBwcm92ZWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTYWZldHlSZXdpbmQocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSAncmV3aW5kaW5nJztcbiAgICB0aGlzLnJld2luZFN0YXJ0WCA9IHRoaXMuY29hc3RlclNwcml0ZS54O1xuICAgIHRoaXMucmV3aW5kU3RhcnRZID0gdGhpcy5jb2FzdGVyU3ByaXRlLnk7XG4gICAgdGhpcy5yZXdpbmRQcm9ncmVzcyA9IDA7XG5cbiAgICAvLyBDaGVlcmZ1bCBwdWZmIG9mIHNtb2tlICYgY29uZmV0dGkhXG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuY29hc3RlclNwcml0ZS54LCB0aGlzLmNvYXN0ZXJTcHJpdGUueSwgMHhmZmZmZmYsIDE0KTtcbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5jb2FzdGVyU3ByaXRlLngsIHRoaXMuY29hc3RlclNwcml0ZS55LCAweGZmNDdiNiwgMTApO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmNvYXN0ZXJTcHJpdGUueCwgdGhpcy5jb2FzdGVyU3ByaXRlLnksIDB4MzhlOGZmLCAxMCk7XG4gICAgc291bmQucGxheSgncmV3aW5kJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uRmVlZGJhY2socmVhc29uLCAnd2FybicpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBSZXdpbmQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmV3aW5kUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnJld2luZFByb2dyZXNzICsgZHQgKiAyLjgpO1xuICAgIGNvbnN0IHQgPSAxIC0gTWF0aC5wb3coMSAtIHRoaXMucmV3aW5kUHJvZ3Jlc3MsIDMpO1xuICAgIGNvbnN0IHRhcmdldFNjYWxlID0gY29tcHV0ZVZpc3VhbFNjYWxlKHRoaXMubGVhZFNpZ24sIHRoaXMucm9vdHMpO1xuICAgIGNvbnN0IHN0YXJ0R3JhcGhZID0gZXZhbHVhdGVWaXN1YWxZKC01LjM1LCB0aGlzLmxlYWRTaWduLCB0aGlzLnJvb3RzLCB0YXJnZXRTY2FsZSk7XG4gICAgY29uc3QgZW5kWCA9IHRoaXMuZ3JhcGhUb1NjcmVlblgoLTUuMzUpO1xuICAgIGNvbnN0IGVuZFkgPSB0aGlzLmdyYXBoVG9TY3JlZW5ZKHN0YXJ0R3JhcGhZKTtcblxuICAgIHRoaXMuY29hc3RlclNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnJld2luZFN0YXJ0WCwgZW5kWCwgdCksXG4gICAgICBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5yZXdpbmRTdGFydFksIGVuZFksIHQpIC0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogMzIsXG4gICAgKTtcbiAgICB0aGlzLmNvYXN0ZXJTcHJpdGUuc2V0Um90YXRpb24oLU1hdGguc2luKHQgKiBNYXRoLlBJKSAqIDAuNDUpO1xuXG4gICAgaWYgKHRoaXMucmV3aW5kUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgdGhpcy5tb2RlID0gJ2VkaXQnO1xuICAgICAgdGhpcy5yZXNldENvYXN0ZXJUb1N0YXRpb24oKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTGV2ZWxBcHByb3ZlZCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSAnYXBwcm92ZWQnO1xuICAgIHRoaXMuY3Jvd2RDaGVlclRpbWVyID0gMy41O1xuXG4gICAgY29uc3QgZmlyc3RDbGVhciA9ICF0aGlzLmNsZWFyZWRMZXZlbHMuaGFzKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgdGhpcy5jbGVhcmVkTGV2ZWxzLmFkZCh0aGlzLmxldmVsSW5kZXgpO1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxID4gdGhpcy51bmxvY2tlZExldmVsICYmIHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnVubG9ja2VkTGV2ZWwgPSB0aGlzLmxldmVsSW5kZXggKyAxO1xuICAgIH1cbiAgICB0aGlzLnNjb3JlICs9IGZpcnN0Q2xlYXIgPyAyNTAgOiA1MDtcblxuICAgIC8vIENlbGVicmF0b3J5IGNvbmZldHRpIGJ1cnN0c1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NDtcbiAgICB0aGlzLnNwYXduQnVyc3QoY3ggLSAxMjAsIGN5LCAweGZmZDQ0NywgMjIpO1xuICAgIHRoaXMuc3Bhd25CdXJzdChjeCArIDEyMCwgY3ksIDB4MzhlOGZmLCAyMik7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KGN4LCBjeSAtIDQwLCAweGZmNDdiNiwgMjIpO1xuXG4gICAgLy8gQ3Jpc3AgQVBQUk9WRUQgaW5rIHN0YW1wIHNsYW0hXG4gICAgY29uc3Qgc3RhbXBXaWR0aCA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggKiAwLjQ0LCAzODApO1xuICAgIGNvbnN0IHRhcmdldFNjYWxlID0gc3RhbXBXaWR0aCAvIDUxMjtcbiAgICB0aGlzLmFwcHJvdmVkU3RhbXBcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0U2NhbGUodGFyZ2V0U2NhbGUgKiAyLjIpXG4gICAgICAuc2V0Um90YXRpb24oLTAuMDgpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXBwcm92ZWRTdGFtcCxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgc2NhbGU6IHRhcmdldFNjYWxlLFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNjAsIDAuMDA2KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBzb3VuZC5wbGF5KCdhcHByb3ZlZCcpO1xuICAgIGNvbnN0IGVxID0gZm9ybWF0RXF1YXRpb25QbGFpbih0aGlzLmxlYWRTaWduLCB0aGlzLnJvb3RzKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25GZWVkYmFjayhgQVBQUk9WRUQhICR7ZXF9IHBhc3NlZCBldmVyeSBzYWZldHkgY2hlY2shYCwgJ29rJyk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uTGV2ZWxDbGVhcmVkKHRoaXMubGV2ZWxJbmRleCwgZXEsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICAvLyAtLS0tIExheW91dCAmIENvb3JkaW5hdGUgQ29udmVyc2lvbiAtLS0tXG5cbiAgcHJpdmF0ZSBvblJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlIHx8ICF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICB0aGlzLmxheW91dFZpZXdwb3J0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIHRoaXMucmVkcmF3QWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFZpZXdwb3J0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZVRvcCA9IGhlaWdodCA8IDQ2MCA/IDU0IDogODQ7XG4gICAgY29uc3Qgc2FmZUJvdHRvbSA9IGhlaWdodCA8IDQ2MCA/IDY0IDogODQ7XG4gICAgY29uc3Qgc2lkZVBhZCA9IE1hdGgubWF4KDM2LCBNYXRoLm1pbig4Miwgd2lkdGggKiAwLjA2KSk7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSB7XG4gICAgICBsZWZ0OiBzaWRlUGFkLFxuICAgICAgcmlnaHQ6IHdpZHRoIC0gc2lkZVBhZCxcbiAgICAgIHRvcDogc2FmZVRvcCxcbiAgICAgIGJvdHRvbTogaGVpZ2h0IC0gc2FmZUJvdHRvbSxcbiAgICAgIGNlbnRlclk6IHNhZmVUb3AgKyAoaGVpZ2h0IC0gc2FmZVRvcCAtIHNhZmVCb3R0b20pICogMC41MixcbiAgICAgIHdpZHRoOiB3aWR0aCAtIHNpZGVQYWQgKiAyLFxuICAgICAgaGVpZ2h0OiBoZWlnaHQgLSBzYWZlVG9wIC0gc2FmZUJvdHRvbSxcbiAgICAgIGhhbGZZOiAoaGVpZ2h0IC0gc2FmZVRvcCAtIHNhZmVCb3R0b20pICogMC40NCxcbiAgICB9O1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFNjYWxlIGNvYXN0ZXIgY2FyIGNsZWFubHkgcmVsYXRpdmUgdG8gdmlld3BvcnQgaGVpZ2h0XG4gICAgY29uc3QgY29hc3RlclRhcmdldFcgPSBQaGFzZXIuTWF0aC5DbGFtcCh3aWR0aCAqIDAuMDc1LCA1OCwgOTIpO1xuICAgIHRoaXMuY29hc3RlclNwcml0ZS5zZXRTY2FsZShjb2FzdGVyVGFyZ2V0VyAvIDUxMik7XG5cbiAgICAvLyBDcm93ZCBzaWxob3VldHRlcyBhdCBib3R0b20tbGVmdCAmIGJvdHRvbS1yaWdodCBzdGF0aW9uc1xuICAgIGNvbnN0IGNyb3dkVGFyZ2V0VyA9IFBoYXNlci5NYXRoLkNsYW1wKHdpZHRoICogMC4xNCwgOTYsIDE3MCk7XG4gICAgY29uc3QgY3Jvd2RTY2FsZSA9IGNyb3dkVGFyZ2V0VyAvIDUxMjtcbiAgICB0aGlzLmxlZnRDcm93ZEJhc2VZID0gaGVpZ2h0IC0gc2FmZUJvdHRvbSArIDEwO1xuICAgIHRoaXMucmlnaHRDcm93ZEJhc2VZID0gaGVpZ2h0IC0gc2FmZUJvdHRvbSArIDEwO1xuICAgIHRoaXMubGVmdENyb3dkXG4gICAgICAuc2V0UG9zaXRpb24oc2lkZVBhZCArIGNyb3dkVGFyZ2V0VyAqIDAuNDUsIHRoaXMubGVmdENyb3dkQmFzZVkpXG4gICAgICAuc2V0U2NhbGUoY3Jvd2RTY2FsZSk7XG4gICAgdGhpcy5yaWdodENyb3dkXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggLSBzaWRlUGFkIC0gY3Jvd2RUYXJnZXRXICogMC40NSwgdGhpcy5yaWdodENyb3dkQmFzZVkpXG4gICAgICAuc2V0U2NhbGUoY3Jvd2RTY2FsZSk7XG5cbiAgICAvLyBVcGRhdGUgYXhpcyB0aWNrIGxhYmVsIHBvc2l0aW9uc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5heGlzTGFiZWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBneCA9IC01ICsgaTtcbiAgICAgIHRoaXMuYXhpc0xhYmVsc1tpXS5zZXRQb3NpdGlvbih0aGlzLmdyYXBoVG9TY3JlZW5YKGd4KSwgdGhpcy5tZXRyaWNzLmNlbnRlclkgKyAxMCk7XG4gICAgfVxuXG4gICAgLy8gUmVwb3NpdGlvbiBsZXZlbCBvYmplY3RzICYgcm9vdCBoYW5kbGVzXG4gICAgdGhpcy5yZXBvc2l0aW9uTGV2ZWxPYmplY3RzKCk7XG4gICAgdGhpcy5zeW5jUm9vdEhhbmRsZVBvc2l0aW9ucygpO1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdlZGl0Jykge1xuICAgICAgdGhpcy5yZXNldENvYXN0ZXJUb1N0YXRpb24oKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2FwcHJvdmVkJykge1xuICAgICAgY29uc3Qgc3RhbXBXaWR0aCA9IE1hdGgubWluKHdpZHRoICogMC40NCwgMzgwKTtcbiAgICAgIHRoaXMuYXBwcm92ZWRTdGFtcC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC40NCkuc2V0U2NhbGUoc3RhbXBXaWR0aCAvIDUxMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBncmFwaFRvU2NyZWVuWChneDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCB0ID0gKGd4IC0gR1JBUEhfWF9NSU4pIC8gKEdSQVBIX1hfTUFYIC0gR1JBUEhfWF9NSU4pO1xuICAgIHJldHVybiB0aGlzLm1ldHJpY3MubGVmdCArIHQgKiB0aGlzLm1ldHJpY3Mud2lkdGg7XG4gIH1cblxuICBwcml2YXRlIHNjcmVlblRvR3JhcGhYKHN4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHQgPSAoc3ggLSB0aGlzLm1ldHJpY3MubGVmdCkgLyB0aGlzLm1ldHJpY3Mud2lkdGg7XG4gICAgcmV0dXJuIEdSQVBIX1hfTUlOICsgdCAqIChHUkFQSF9YX01BWCAtIEdSQVBIX1hfTUlOKTtcbiAgfVxuXG4gIHByaXZhdGUgZ3JhcGhUb1NjcmVlblkoZ3k6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMubWV0cmljcy5jZW50ZXJZIC0gZ3kgKiB0aGlzLm1ldHJpY3MuaGFsZlk7XG4gIH1cblxuICAvLyAtLS0tIExldmVsIE9iamVjdHMgJiBSb290IEhhbmRsZXMgLS0tLVxuXG4gIHByaXZhdGUgY2xlYXJMZXZlbE9iamVjdHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjcCBvZiB0aGlzLmNoZWNrcG9pbnRWaXN1YWxzKSB7XG4gICAgICBjcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgY3AuZ2xvdy5kZXN0cm95KCk7XG4gICAgICBjcC5yYWlsTGluZT8uZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNoZWNrcG9pbnRWaXN1YWxzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc2FmZXR5UGFkVmlzdWFscykge1xuICAgICAgc3Auc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHNwLmxhYmVsLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5zYWZldHlQYWRWaXN1YWxzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGNnIG9mIHRoaXMuY3Jvc3NHYXRlVmlzdWFscykge1xuICAgICAgY2cuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgIGNnLmxhYmVsLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jcm9zc0dhdGVWaXN1YWxzID0gW107XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRMZXZlbE9iamVjdHMoc3BlYzogTGV2ZWxTcGVjKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckxldmVsT2JqZWN0cygpO1xuXG4gICAgdGhpcy5sZWZ0RW5kTGFiZWwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnJpZ2h0RW5kTGFiZWwuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIC8vIFN0YXRpb24gQ2hlY2twb2ludHNcbiAgICBmb3IgKGNvbnN0IGNwIG9mIHNwZWMuY2hlY2twb2ludHMpIHtcbiAgICAgIGNvbnN0IHJhaWxMaW5lID0gY3AubW92ZUFtcFkgPyB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpIDogdW5kZWZpbmVkO1xuICAgICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAyNiwgMHhmZmQ0NDcsIDAuMTYpLnNldERlcHRoKDYpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YXRpb25fZ2F0ZScpLnNldERlcHRoKDcpO1xuICAgICAgdGhpcy5jaGVja3BvaW50VmlzdWFscy5wdXNoKHtcbiAgICAgICAgc3BlYzogY3AsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgZ2xvdyxcbiAgICAgICAgcmFpbExpbmUsXG4gICAgICAgIGNsZWFyZWQ6IGZhbHNlLFxuICAgICAgICBjdXJyZW50WDogY3AueCxcbiAgICAgICAgY3VycmVudFk6IGNwLnksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTYWZldHkgUGFkcyBvbiBncm91bmQgeSA9IDBcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHNwZWMuc2FmZXR5UGFkcykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NhZmV0eV9wYWQnKS5zZXRPcmlnaW4oMC41LCAwLjEyKS5zZXREZXB0aCg3KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ0JPVU5DRSAoXHUwMEIyKScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmY5NGQ4JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDMwLCA4LCA0NCwgMC44NSknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgLnNldERlcHRoKDEzKTtcbiAgICAgIHRoaXMuc2FmZXR5UGFkVmlzdWFscy5wdXNoKHtcbiAgICAgICAgeDogc3AueCxcbiAgICAgICAgc2lkZTogc3Auc2lkZSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgY2xlYXJlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDcm9zcyBHYXRlcyBvbiBncm91bmQgeSA9IDBcbiAgICBmb3IgKGNvbnN0IGNnIG9mIHNwZWMuY3Jvc3NHYXRlcykge1xuICAgICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICAgIGNvbnN0IGRpckFycm93ID0gY2cuZGlyZWN0aW9uID09PSAnZG93bicgPyAnXHUyMTk4JyA6IGNnLmRpcmVjdGlvbiA9PT0gJ3VwJyA/ICdcdTIxOTcnIDogJ1x1MjcxNSc7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGBDUk9TUyAke2RpckFycm93fSAoXHUwMEI5KWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjNmJmMGZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDcsIDI4LCA1NiwgMC44OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldERlcHRoKDEzKTtcbiAgICAgIHRoaXMuY3Jvc3NHYXRlVmlzdWFscy5wdXNoKHtcbiAgICAgICAgeDogY2cueCxcbiAgICAgICAgZGlyZWN0aW9uOiBjZy5kaXJlY3Rpb24sXG4gICAgICAgIGdmeCxcbiAgICAgICAgbGFiZWwsXG4gICAgICAgIGNsZWFyZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZXBvc2l0aW9uTGV2ZWxPYmplY3RzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25MZXZlbE9iamVjdHMoKTogdm9pZCB7XG4gICAgY29uc3QgZ2F0ZVNpemUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLm1ldHJpY3MuaGVpZ2h0ICogMC4xNiwgNDgsIDc2KTtcbiAgICBmb3IgKGNvbnN0IGNwIG9mIHRoaXMuY2hlY2twb2ludFZpc3VhbHMpIHtcbiAgICAgIGNwLnNwcml0ZS5zZXRTY2FsZShnYXRlU2l6ZSAvIDI1Nik7XG4gICAgICBjcC5nbG93LnNldFJhZGl1cyhnYXRlU2l6ZSAqIDAuNDQpO1xuICAgIH1cblxuICAgIGNvbnN0IHBhZFcgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLm1ldHJpY3Mud2lkdGggKiAwLjA4OCwgNjIsIDk2KTtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc2FmZXR5UGFkVmlzdWFscykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmdyYXBoVG9TY3JlZW5YKHNwLngpO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmdyYXBoVG9TY3JlZW5ZKDApO1xuICAgICAgc3Auc3ByaXRlLnNldFBvc2l0aW9uKHN4LCBzeSkuc2V0U2NhbGUocGFkVyAvIDUxMik7XG4gICAgICBzcC5sYWJlbC5zZXRQb3NpdGlvbihzeCwgc3kgKyAocGFkVyAvIDUxMikgKiAxMjggKyAxOCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjZyBvZiB0aGlzLmNyb3NzR2F0ZVZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5ncmFwaFRvU2NyZWVuWChjZy54KTtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5ncmFwaFRvU2NyZWVuWSgwKTtcbiAgICAgIGNnLmdmeC5jbGVhcigpO1xuICAgICAgY2cuZ2Z4LmxpbmVTdHlsZSgzLCAweDM4ZThmZiwgMC45KTtcbiAgICAgIGNnLmdmeC5zdHJva2VDaXJjbGUoc3gsIHN5LCAxNCk7XG4gICAgICBjZy5nZngubGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjUpO1xuICAgICAgY2cuZ2Z4LmxpbmVCZXR3ZWVuKHN4LCBzeSAtIDI0LCBzeCwgc3kgKyAyNCk7XG4gICAgICBjZy5sYWJlbC5zZXRQb3NpdGlvbihzeCwgc3kgLSA0Nik7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVNb3ZpbmdDaGVja3BvaW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb3ZpbmdDaGVja3BvaW50cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNwIG9mIHRoaXMuY2hlY2twb2ludFZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IGFtcFkgPSBjcC5zcGVjLm1vdmVBbXBZID8/IDA7XG4gICAgICBjb25zdCBhbXBYID0gY3Auc3BlYy5tb3ZlQW1wWCA/PyAwO1xuICAgICAgY29uc3Qgc3BkID0gY3Auc3BlYy5tb3ZlU3BlZWQgPz8gMS41O1xuICAgICAgY29uc3QgcGggPSBjcC5zcGVjLm1vdmVQaGFzZSA/PyAwO1xuICAgICAgY3AuY3VycmVudFggPSBjcC5zcGVjLnggKyAoYW1wWCA/IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIHNwZCArIHBoKSAqIGFtcFggOiAwKTtcbiAgICAgIGNwLmN1cnJlbnRZID0gY3Auc3BlYy55ICsgKGFtcFkgPyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiBzcGQgKyBwaCkgKiBhbXBZIDogMCk7XG5cbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5ncmFwaFRvU2NyZWVuWChjcC5jdXJyZW50WCk7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuZ3JhcGhUb1NjcmVlblkoY3AuY3VycmVudFkpO1xuICAgICAgY3Auc3ByaXRlLnNldFBvc2l0aW9uKHN4LCBzeSk7XG4gICAgICBjcC5nbG93LnNldFBvc2l0aW9uKHN4LCBzeSk7XG5cbiAgICAgIGlmIChjcC5yYWlsTGluZSAmJiBhbXBZID4gMCkge1xuICAgICAgICBjcC5yYWlsTGluZS5jbGVhcigpO1xuICAgICAgICBjb25zdCB5VG9wID0gdGhpcy5ncmFwaFRvU2NyZWVuWShjcC5zcGVjLnkgKyBhbXBZKTtcbiAgICAgICAgY29uc3QgeUJvdCA9IHRoaXMuZ3JhcGhUb1NjcmVlblkoY3Auc3BlYy55IC0gYW1wWSk7XG4gICAgICAgIGNwLnJhaWxMaW5lLmxpbmVTdHlsZSgyLCAweGZmZDQ0NywgMC4zNSk7XG4gICAgICAgIGNwLnJhaWxMaW5lLmxpbmVCZXR3ZWVuKHN4LCB5VG9wLCBzeCwgeUJvdCk7XG4gICAgICAgIGNwLnJhaWxMaW5lLmZpbGxTdHlsZSgweGZmZDQ0NywgMC42NSk7XG4gICAgICAgIGNwLnJhaWxMaW5lLmZpbGxDaXJjbGUoc3gsIHlUb3AsIDMpO1xuICAgICAgICBjcC5yYWlsTGluZS5maWxsQ2lyY2xlKHN4LCB5Qm90LCAzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyUm9vdEhhbmRsZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMucm9vdEhhbmRsZXMpIHtcbiAgICAgIGguY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5yb290SGFuZGxlcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUm9vdEhhbmRsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclJvb3RIYW5kbGVzKCk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3RpdGxlJykgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucm9vdHMpIHtcbiAgICAgIGNvbnN0IGlzRXZlbiA9IHIubXVsdGlwbGljaXR5ID09PSAyO1xuICAgICAgY29uc3QgYWNjZW50ID0gaXNFdmVuID8gMHhmZjQ3YjYgOiAweDM4ZThmZjtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNik7XG5cbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMTcsIGFjY2VudCwgMC4yKS5zZXRTdHJva2VTdHlsZSgyLjUsIGFjY2VudCwgMSk7XG4gICAgICBjb25zdCBjb3JlID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDcsIDB4ZmZmZmZmLCAxKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTI4LCBgeD0ke3IueH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LCAxOCwgNDIsIDAuOSknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgICBjb25zdCBtdWx0QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAyMiwgaXNFdmVuID8gJ1x1MDBCMiBCT1VOQ0UnIDogJ1x1MDBCOSBDUk9TUycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGlzRXZlbiA/ICcjZmY5NGQ4JyA6ICcjN2VmMGZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDcsIDE4LCA0MiwgMC45MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW3JpbmcsIGNvcmUsIGxhYmVsLCBtdWx0QmFkZ2VdKTtcbiAgICAgIC8vIEdlbmVyb3VzIDQ4eDQ4IGludGVyYWN0aXZlIGhpdCBhcmVhIGZvciBlZmZvcnRsZXNzIHRvdWNoIGRyYWdnaW5nXG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLkNpcmNsZSgwLCAwLCAyNiksIFBoYXNlci5HZW9tLkNpcmNsZS5Db250YWlucyk7XG4gICAgICBpZiAoY29udGFpbmVyLmlucHV0KSB7XG4gICAgICAgIGNvbnRhaW5lci5pbnB1dC5jdXJzb3IgPSAnZ3JhYic7XG4gICAgICB9XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gJ2FwcHJvdmVkJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmRyYWdnaW5nUm9vdElkID0gci5pZDtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRDbGllbnRYID0gcG9pbnRlci54O1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucm9vdEhhbmRsZXMucHVzaCh7XG4gICAgICAgIHJvb3RJZDogci5pZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICByaW5nLFxuICAgICAgICBjb3JlLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgbXVsdEJhZGdlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jUm9vdEhhbmRsZVBvc2l0aW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUm9vdEhhbmRsZVBvc2l0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBzeSA9IHRoaXMubWV0cmljcy5jZW50ZXJZO1xuICAgIC8vIE9mZnNldCB2ZXJ0aWNhbGx5IHNsaWdodGx5IGlmIHR3byByb290cyBzaGFyZSB0aGUgZXhhY3Qgc2FtZSB4XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBNYXA8bnVtYmVyLCBudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMucm9vdEhhbmRsZXMpIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJvb3RzLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IGgucm9vdElkKTtcbiAgICAgIGlmICghcikgY29udGludWU7XG4gICAgICBjb25zdCBjb3VudCA9IHNlZW4uZ2V0KHIueCkgPz8gMDtcbiAgICAgIHNlZW4uc2V0KHIueCwgY291bnQgKyAxKTtcbiAgICAgIGguY29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuZ3JhcGhUb1NjcmVlblgoci54KSwgc3kgLSBjb3VudCAqIDIyKTtcbiAgICAgIGgubGFiZWwuc2V0VGV4dChgeD0ke3IueH1gKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kcmFnZ2luZ1Jvb3RJZCA9PT0gbnVsbCB8fCAhcG9pbnRlci5pc0Rvd24pIHJldHVybjtcbiAgICBpZiAoTWF0aC5hYnMocG9pbnRlci54IC0gdGhpcy5kcmFnU3RhcnRDbGllbnRYKSA+IDYpIHtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICB9XG4gICAgY29uc3QgcmF3WCA9IHRoaXMuc2NyZWVuVG9HcmFwaFgocG9pbnRlci54KTtcbiAgICBjb25zdCBzbmFwcGVkID0gTWF0aC5tYXgoUk9PVF9YX01JTiwgTWF0aC5taW4oUk9PVF9YX01BWCwgTWF0aC5yb3VuZChyYXdYKSkpO1xuICAgIGNvbnN0IHIgPSB0aGlzLnJvb3RzLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IHRoaXMuZHJhZ2dpbmdSb290SWQpO1xuICAgIGlmIChyICYmIHIueCAhPT0gc25hcHBlZCkge1xuICAgICAgci54ID0gc25hcHBlZDtcbiAgICAgIHNvdW5kLnBsYXkoJ3NuYXAnKTtcbiAgICAgIHRoaXMuc3luY1Jvb3RIYW5kbGVQb3NpdGlvbnMoKTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdlZGl0Jykge1xuICAgICAgICB0aGlzLnJlc2V0Q29hc3RlclRvU3RhdGlvbigpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWRyYXdBbGwoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kcmFnZ2luZ1Jvb3RJZCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IGlkID0gdGhpcy5kcmFnZ2luZ1Jvb3RJZDtcbiAgICBjb25zdCBtb3ZlZCA9IHRoaXMuZHJhZ01vdmVkO1xuICAgIHRoaXMuZHJhZ2dpbmdSb290SWQgPSBudWxsO1xuICAgIGlmICghbW92ZWQpIHtcbiAgICAgIC8vIFRhcCB3aXRob3V0IGRyYWdnaW5nIHRvZ2dsZXMgbXVsdGlwbGljaXR5IChPZGQgQ3Jvc3MgPC0+IEV2ZW4gQm91bmNlKVxuICAgICAgdGhpcy50b2dnbGVSb290TXVsdGlwbGljaXR5KGlkKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tIERyYXdpbmcgQmx1ZXByaW50IEdyaWQsIEVuZCBHYXRlcywgTmVvbiBUcmFjayAmIFNwYXJrcyAtLS0tXG5cbiAgcHJpdmF0ZSByZWRyYXdBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3Qmx1ZXByaW50R3JpZCgpO1xuICAgIHRoaXMuZHJhd0VuZFN0YXRpb25zKCk7XG4gICAgdGhpcy5kcmF3VHJhY2soKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JsdWVwcmludEdyaWQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ3JpZEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgeyBsZWZ0LCByaWdodCwgdG9wLCBib3R0b20sIGNlbnRlclkgfSA9IHRoaXMubWV0cmljcztcblxuICAgIC8vIFN1YnRsZSBkYXJrIGJsdWVwcmludCBkcmFmdGluZyB2ZWlsIHNvIG5lb24gcmFpbHMgcG9wIHdpdGggaGlnaCBjb250cmFzdFxuICAgIGcuZmlsbFN0eWxlKDB4MDYxMTJhLCAwLjQyKTtcbiAgICBnLmZpbGxSZWN0KGxlZnQgLSAxNiwgdG9wIC0gMTAsIHJpZ2h0IC0gbGVmdCArIDMyLCBib3R0b20gLSB0b3AgKyAyMCk7XG5cbiAgICAvLyBVbmRlcmdyb3VuZCBzaGFkZWQgem9uZSBiZWxvdyB5ID0gMCAobWFrZXMgY3Jvc3NpbmcgdW5kZXJncm91bmQgdW5taXN0YWthYmxlISlcbiAgICBnLmZpbGxTdHlsZSgweDE2MGEyZSwgMC4zNCk7XG4gICAgZy5maWxsUmVjdChsZWZ0LCBjZW50ZXJZLCByaWdodCAtIGxlZnQsIGJvdHRvbSAtIGNlbnRlclkpO1xuXG4gICAgLy8gU3VidGxlIHVuZGVyZ3JvdW5kIGRpYWdvbmFsIGJsdWVwcmludCBoYXRjaGluZ1xuICAgIGcubGluZVN0eWxlKDEsIDB4ZmY0N2I2LCAwLjA4KTtcbiAgICBmb3IgKGxldCB4ID0gbGVmdDsgeCA8IHJpZ2h0ICsgKGJvdHRvbSAtIGNlbnRlclkpOyB4ICs9IDI4KSB7XG4gICAgICBjb25zdCB4MSA9IE1hdGgubWF4KGxlZnQsIHggLSAoYm90dG9tIC0gY2VudGVyWSkpO1xuICAgICAgY29uc3QgeTEgPSBjZW50ZXJZICsgTWF0aC5tYXgoMCwgbGVmdCAtICh4IC0gKGJvdHRvbSAtIGNlbnRlclkpKSk7XG4gICAgICBjb25zdCB4MiA9IE1hdGgubWluKHJpZ2h0LCB4KTtcbiAgICAgIGNvbnN0IHkyID0gY2VudGVyWSArICh4MiAtIHgxKTtcbiAgICAgIGlmICh4MiA+IHgxICYmIHkyIDw9IGJvdHRvbSArIDIpIHtcbiAgICAgICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCBNYXRoLm1pbihib3R0b20sIHkyKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVmVydGljYWwgaW50ZWdlciBncmlkbGluZXMgKC01IHRvICs1KVxuICAgIGZvciAobGV0IGd4ID0gLTU7IGd4IDw9IDU7IGd4KyspIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5ncmFwaFRvU2NyZWVuWChneCk7XG4gICAgICBjb25zdCBpc0F4aXMgPSBneCA9PT0gMDtcbiAgICAgIGcubGluZVN0eWxlKGlzQXhpcyA/IDEuNSA6IDEsIGlzQXhpcyA/IDB4NTZjOGZmIDogMHgzODk4ZDgsIGlzQXhpcyA/IDAuMzYgOiAwLjE2KTtcbiAgICAgIGcubGluZUJldHdlZW4oc3gsIHRvcCwgc3gsIGJvdHRvbSk7XG4gICAgICAvLyBDcmlzcCBncm91bmQgdGljayBtYXJrXG4gICAgICBnLmxpbmVTdHlsZSgyLCBpc0F4aXMgPyAweGZmZDQ0NyA6IDB4NTZjOGZmLCAwLjcpO1xuICAgICAgZy5saW5lQmV0d2VlbihzeCwgY2VudGVyWSAtIDYsIHN4LCBjZW50ZXJZICsgNik7XG4gICAgfVxuXG4gICAgLy8gSG9yaXpvbnRhbCByZWZlcmVuY2UgbGluZXNcbiAgICBmb3IgKGNvbnN0IGd5IG9mIFstMC42LCAtMC4zLCAwLjMsIDAuNl0pIHtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5ncmFwaFRvU2NyZWVuWShneSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLCAweDM4OThkOCwgMC4xNCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGxlZnQsIHN5LCByaWdodCwgc3kpO1xuICAgIH1cblxuICAgIC8vIFByb21pbmVudCBHcm91bmQgTGluZSAoeSA9IDApXG4gICAgZy5saW5lU3R5bGUoNiwgMHgzOGU4ZmYsIDAuMTYpO1xuICAgIGcubGluZUJldHdlZW4obGVmdCwgY2VudGVyWSwgcmlnaHQsIGNlbnRlclkpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHg2MmVlZmYsIDAuOSk7XG4gICAgZy5saW5lQmV0d2VlbihsZWZ0LCBjZW50ZXJZLCByaWdodCwgY2VudGVyWSk7XG5cbiAgICAvLyBPdXRlciBibHVlcHJpbnQgZHJhZnRpbmcgZnJhbWVcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MzhlOGZmLCAwLjM1KTtcbiAgICBnLnN0cm9rZVJlY3QobGVmdCwgdG9wLCByaWdodCAtIGxlZnQsIGJvdHRvbSAtIHRvcCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFbmRTdGF0aW9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmxlZnRTdGF0aW9uR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5yaWdodFN0YXRpb25HZnguY2xlYXIoKTtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHJldHVybjtcblxuICAgIGNvbnN0IHNwZWMgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICBjb25zdCBlYiA9IGdldEVuZEJlaGF2aW9yKHRoaXMubGVhZFNpZ24sIHRoaXMucm9vdHMpO1xuICAgIGNvbnN0IGxlZnRNYXRjaCA9IGViLmxlZnQgPT09IHNwZWMubGVmdEVuZDtcbiAgICBjb25zdCByaWdodE1hdGNoID0gZWIucmlnaHQgPT09IHNwZWMucmlnaHRFbmQ7XG5cbiAgICBjb25zdCBkcmF3R2F0ZSA9IChcbiAgICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgICAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0LFxuICAgICAgaXNMZWZ0OiBib29sZWFuLFxuICAgICAgdGFyZ2V0OiAnaGlnaCcgfCAnbG93JyxcbiAgICAgIG1hdGNoZWQ6IGJvb2xlYW4sXG4gICAgKSA9PiB7XG4gICAgICBjb25zdCBneCA9IGlzTGVmdCA/IC01LjM1IDogNS4zNTtcbiAgICAgIGNvbnN0IGd5ID0gdGFyZ2V0ID09PSAnaGlnaCcgPyAwLjcyIDogLTAuNzI7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuZ3JhcGhUb1NjcmVlblgoZ3gpO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmdyYXBoVG9TY3JlZW5ZKGd5KTtcbiAgICAgIGNvbnN0IGNvbG9yID0gbWF0Y2hlZCA/IDB4MzhmMjllIDogMHhmZjVjNmM7XG5cbiAgICAgIC8vIEdsb3dpbmcgdGFyZ2V0IHpvbmUgYnJhY2tldFxuICAgICAgZ2Z4LmZpbGxTdHlsZShjb2xvciwgMC4xNik7XG4gICAgICBnZnguZmlsbFJvdW5kZWRSZWN0KHN4IC0gMTgsIHN5IC0gMzQsIDM2LCA2OCwgOCk7XG4gICAgICBnZngubGluZVN0eWxlKDIuNSwgY29sb3IsIDAuOTUpO1xuICAgICAgZ2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHN4IC0gMTgsIHN5IC0gMzQsIDM2LCA2OCwgOCk7XG5cbiAgICAgIC8vIERpcmVjdGlvbiBhcnJvdyB0ZXh0XG4gICAgICBjb25zdCBhcnJvdyA9IGlzTGVmdCA/ICh0YXJnZXQgPT09ICdoaWdoJyA/ICdcdTIxOTYnIDogJ1x1MjE5OScpIDogKHRhcmdldCA9PT0gJ2hpZ2gnID8gJ1x1MjE5NycgOiAnXHUyMTk4Jyk7XG4gICAgICBjb25zdCByb2xlID0gaXNMZWZ0ID8gJ0VOVFJZJyA6ICdFWElUJztcbiAgICAgIGNvbnN0IHN0YXR1cyA9IG1hdGNoZWQgPyAnXHUyNzEzJyA6ICchJztcbiAgICAgIGxhYmVsXG4gICAgICAgIC5zZXRUZXh0KGAke2Fycm93fSAke3JvbGV9ICR7dGFyZ2V0LnRvVXBwZXJDYXNlKCl9ICR7c3RhdHVzfWApXG4gICAgICAgIC5zZXRDb2xvcihtYXRjaGVkID8gJyM1ZmZmYTgnIDogJyNmZjhhOTYnKVxuICAgICAgICAuc2V0UG9zaXRpb24oaXNMZWZ0ID8gdGhpcy5tZXRyaWNzLmxlZnQgKyA4IDogdGhpcy5tZXRyaWNzLnJpZ2h0IC0gOCwgc3kgLSA0Nik7XG4gICAgfTtcblxuICAgIGRyYXdHYXRlKHRoaXMubGVmdFN0YXRpb25HZngsIHRoaXMubGVmdEVuZExhYmVsLCB0cnVlLCBzcGVjLmxlZnRFbmQsIGxlZnRNYXRjaCk7XG4gICAgZHJhd0dhdGUodGhpcy5yaWdodFN0YXRpb25HZngsIHRoaXMucmlnaHRFbmRMYWJlbCwgZmFsc2UsIHNwZWMucmlnaHRFbmQsIHJpZ2h0TWF0Y2gpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhY2soKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudHJhY2tHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLm1vZGUgPT09ICdyaWRpbmcnID8gdGhpcy5yaWRlU2NhbGUgOiBjb21wdXRlVmlzdWFsU2NhbGUodGhpcy5sZWFkU2lnbiwgdGhpcy5yb290cyk7XG4gICAgY29uc3Qgc3RlcHMgPSAxNDA7XG4gICAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBneTogbnVtYmVyIH0+ID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBneCA9IEdSQVBIX1hfTUlOICsgKGkgLyBzdGVwcykgKiAoR1JBUEhfWF9NQVggLSBHUkFQSF9YX01JTik7XG4gICAgICBjb25zdCBneSA9IGV2YWx1YXRlVmlzdWFsWShneCwgdGhpcy5sZWFkU2lnbiwgdGhpcy5yb290cywgc2NhbGUpO1xuICAgICAgcHRzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmdyYXBoVG9TY3JlZW5YKGd4KSxcbiAgICAgICAgeTogdGhpcy5ncmFwaFRvU2NyZWVuWShneSksXG4gICAgICAgIGd5LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3RydWN0dXJhbCBibHVlcHJpbnQgc3VwcG9ydCBzdHJ1dHMgZXZlcnkgOCBzYW1wbGVzXG4gICAgZy5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC4xOCk7XG4gICAgZm9yIChsZXQgaSA9IDQ7IGkgPCBwdHMubGVuZ3RoOyBpICs9IDgpIHtcbiAgICAgIGNvbnN0IHAgPSBwdHNbaV07XG4gICAgICBpZiAoTWF0aC5hYnMocC55IC0gdGhpcy5tZXRyaWNzLmNlbnRlclkpID4gMTIpIHtcbiAgICAgICAgZy5saW5lQmV0d2VlbihwLngsIHAueSwgcC54LCB0aGlzLm1ldHJpY3MuY2VudGVyWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgbmVvbiBibG9vbSBnbG93XG4gICAgY29uc3QgcmFpbENvbG9yID0gdGhpcy5sZWFkU2lnbiA+IDAgPyAweDM4ZThmZiA6IDB4ZmY0N2I2O1xuICAgIGcubGluZVN0eWxlKDExLCByYWlsQ29sb3IsIDAuMik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gTWlkIG5lb24gcmFpbFxuICAgIGcubGluZVN0eWxlKDUsIHJhaWxDb2xvciwgMC44NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQ3Jpc3AgYnJpZ2h0IHdoaXRlLWdvbGQgaW5uZXIgY29yZVxuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBbmltYXRlZCBnbG93aW5nIGVuZXJneSBwdWxzZSBiZWFkcyB0cmF2ZWxpbmcgYWxvbmcgdGhlIHRyYWNrXG4gICAgY29uc3QgcHVsc2VPZmZzZXQgPSAodGhpcy5zaW1UaW1lICogMC4zNSkgJSAxO1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSB7XG4gICAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKCgocHVsc2VPZmZzZXQgKyBrICogMC4yNSkgJSAxKSAqIChwdHMubGVuZ3RoIC0gMSkpO1xuICAgICAgY29uc3QgcCA9IHB0c1tpZHhdO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmQ0NDcsIDAuOSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIDMuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldENvYXN0ZXJUb1N0YXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5jb2FzdGVyWCA9IC01LjM1O1xuICAgIHRoaXMucmlkZVNjYWxlID0gY29tcHV0ZVZpc3VhbFNjYWxlKHRoaXMubGVhZFNpZ24sIHRoaXMucm9vdHMpO1xuICAgIHRoaXMucG9zaXRpb25Db2FzdGVyT25DdXJ2ZSh0aGlzLmNvYXN0ZXJYLCB0aGlzLnJpZGVTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHBvc2l0aW9uQ29hc3Rlck9uQ3VydmUoZ3g6IG51bWJlciwgc2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGd5ID0gZXZhbHVhdGVWaXN1YWxZKGd4LCB0aGlzLmxlYWRTaWduLCB0aGlzLnJvb3RzLCBzY2FsZSk7XG4gICAgY29uc3Qgc3ggPSB0aGlzLmdyYXBoVG9TY3JlZW5YKGd4KTtcbiAgICBjb25zdCBzeSA9IHRoaXMuZ3JhcGhUb1NjcmVlblkoZ3kpO1xuXG4gICAgLy8gQ29tcHV0ZSBzY3JlZW4tc3BhY2UgdGFuZ2VudCBhbmdsZSBjbGVhbmx5XG4gICAgY29uc3QgZXBzID0gMC4wNDtcbiAgICBjb25zdCBzeDIgPSB0aGlzLmdyYXBoVG9TY3JlZW5YKGd4ICsgZXBzKTtcbiAgICBjb25zdCBzeTIgPSB0aGlzLmdyYXBoVG9TY3JlZW5ZKGV2YWx1YXRlVmlzdWFsWShneCArIGVwcywgdGhpcy5sZWFkU2lnbiwgdGhpcy5yb290cywgc2NhbGUpKTtcbiAgICB0aGlzLmNvYXN0ZXJBbmdsZSA9IE1hdGguYXRhbjIoc3kyIC0gc3ksIHN4MiAtIHN4KTtcbiAgICB0aGlzLmNvYXN0ZXJZID0gZ3k7XG5cbiAgICB0aGlzLmNvYXN0ZXJTcHJpdGUuc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICB0aGlzLmNvYXN0ZXJTcHJpdGUuc2V0Um90YXRpb24odGhpcy5jb2FzdGVyQW5nbGUpO1xuICB9XG5cbiAgLy8gLS0tLSBTcGFyayAmIENvbmZldHRpIFBhcnRpY2xlcyAtLS0tXG5cbiAgcHJpdmF0ZSBlbWl0UmlkZVNwYXJrcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zcGFya0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLnNwYXJrQWNjdW0gPCAwLjAyNSkgcmV0dXJuO1xuICAgIHRoaXMuc3BhcmtBY2N1bSA9IDA7XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZmZkNDQ3LCAweDM4ZThmZiwgMHhmZjQ3YjZdO1xuICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgeDogdGhpcy5jb2FzdGVyU3ByaXRlLnggLSBNYXRoLmNvcyh0aGlzLmNvYXN0ZXJBbmdsZSkgKiAxNCxcbiAgICAgIHk6IHRoaXMuY29hc3RlclNwcml0ZS55IC0gTWF0aC5zaW4odGhpcy5jb2FzdGVyQW5nbGUpICogMTQsXG4gICAgICB2eDogLU1hdGguY29zKHRoaXMuY29hc3RlckFuZ2xlKSAqIDYwICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDUsXG4gICAgICB2eTogLU1hdGguc2luKHRoaXMuY29hc3RlckFuZ2xlKSAqIDYwICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDUsXG4gICAgICBsaWZlOiAwLjM2LFxuICAgICAgbWF4TGlmZTogMC4zNixcbiAgICAgIGNvbG9yOiBjb2xvcnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY29sb3JzLmxlbmd0aCldLFxuICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICBjb25zdCBtYXhMaWZlID0gMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1O1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDM1LFxuICAgICAgICBsaWZlOiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTcGFya3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMTkwICogZHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFydGljbGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3BhcmtzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjQgKyAwLjYgKiBhbHBoYSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBMZXZlbFNwZWMgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnRmlyc3QgRHJvcCcsXG4gICAgc3VidGl0bGU6ICdMZWFkIFNpZ24gJiBPZGQgQ3Jvc3NpbmcnLFxuICAgIGdvYWxUZXh0OiAnRmxpcCA8c3Ryb25nPkxlYWQgU2lnbjwvc3Ryb25nPiB0byBcdTIyMTIgYW5kIHBsYWNlIGFuIDxzdHJvbmc+T2RkIChcdTAwQjkpPC9zdHJvbmc+IHJvb3QgYXQgPHN0cm9uZz54ID0gMTwvc3Ryb25nPiB0byBjcm9zcyB0aGUgZ3JvdW5kIGdhdGUuJyxcbiAgICBsZWZ0RW5kOiAnaGlnaCcsXG4gICAgcmlnaHRFbmQ6ICdsb3cnLFxuICAgIGNoZWNrcG9pbnRzOiBbXG4gICAgICB7IGlkOiAnY3AxJywgeDogLTIuNSwgeTogMC41NiB9LFxuICAgICAgeyBpZDogJ2NwMicsIHg6IDMuNSwgeTogLTAuNTIgfSxcbiAgICBdLFxuICAgIHNhZmV0eVBhZHM6IFtdLFxuICAgIGNyb3NzR2F0ZXM6IFt7IGlkOiAnY2cxJywgeDogMSwgZGlyZWN0aW9uOiAnZG93bicgfV0sXG4gICAgaW5pdGlhbFNpZ246IDEsXG4gICAgaW5pdGlhbFJvb3RzOiBbeyB4OiAtMSwgbXVsdGlwbGljaXR5OiAxIH1dLFxuICAgIG1heFJvb3RzOiAzLFxuICAgIHNvbHV0aW9uSGludDogJ1RyeSB5ID0gXHUyMjEyKHggXHUyMjEyIDEpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdUcmFtcG9saW5lIFZhbGxleScsXG4gICAgc3VidGl0bGU6ICdFdmVuIE11bHRpcGxpY2l0eSBCb3VuY2UnLFxuICAgIGdvYWxUZXh0OiAnVXNlIGFuIDxzdHJvbmc+RXZlbiAoXHUwMEIyKTwvc3Ryb25nPiByb290IGF0IDxzdHJvbmc+eCA9IDA8L3N0cm9uZz4gdG8gYm91bmNlIHNtb290aGx5IG9mZiB0aGUgbmVvbiBzYWZldHkgcGFkIScsXG4gICAgbGVmdEVuZDogJ2hpZ2gnLFxuICAgIHJpZ2h0RW5kOiAnaGlnaCcsXG4gICAgY2hlY2twb2ludHM6IFtcbiAgICAgIHsgaWQ6ICdjcDEnLCB4OiAtMy4wLCB5OiAwLjYyIH0sXG4gICAgICB7IGlkOiAnY3AyJywgeDogMy4wLCB5OiAwLjYyIH0sXG4gICAgXSxcbiAgICBzYWZldHlQYWRzOiBbeyBpZDogJ3NwMScsIHg6IDAsIHNpZGU6ICdhYm92ZScgfV0sXG4gICAgY3Jvc3NHYXRlczogW10sXG4gICAgaW5pdGlhbFNpZ246IDEsXG4gICAgaW5pdGlhbFJvb3RzOiBbeyB4OiAwLCBtdWx0aXBsaWNpdHk6IDEgfV0sXG4gICAgbWF4Um9vdHM6IDMsXG4gICAgc29sdXRpb25IaW50OiAnVHJ5IHkgPSAreFx1MDBCMicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnRG91YmxlLUJvdW5jZSBEaXAnLFxuICAgIHN1YnRpdGxlOiAnQ29tYmluZSBCb3VuY2UgJiBDcm9zcycsXG4gICAgZ29hbFRleHQ6ICdCb3VuY2Ugb2ZmIHRoZSBzYWZldHkgcGFkIGF0IDxzdHJvbmc+eCA9IFx1MjIxMjI8L3N0cm9uZz4gd2l0aCA8c3Ryb25nPkV2ZW4gKFx1MDBCMik8L3N0cm9uZz4gYW5kIGNyb3NzIHVuZGVyZ3JvdW5kIGF0IDxzdHJvbmc+eCA9IDM8L3N0cm9uZz4gd2l0aCA8c3Ryb25nPk9kZCAoXHUwMEI5KTwvc3Ryb25nPi4nLFxuICAgIGxlZnRFbmQ6ICdoaWdoJyxcbiAgICByaWdodEVuZDogJ2xvdycsXG4gICAgY2hlY2twb2ludHM6IFtcbiAgICAgIHsgaWQ6ICdjcDEnLCB4OiAwLjUsIHk6IDAuNTYgfSxcbiAgICBdLFxuICAgIHNhZmV0eVBhZHM6IFt7IGlkOiAnc3AxJywgeDogLTIsIHNpZGU6ICdhYm92ZScgfV0sXG4gICAgY3Jvc3NHYXRlczogW3sgaWQ6ICdjZzEnLCB4OiAzLCBkaXJlY3Rpb246ICdkb3duJyB9XSxcbiAgICBpbml0aWFsU2lnbjogMSxcbiAgICBpbml0aWFsUm9vdHM6IFtcbiAgICAgIHsgeDogLTIsIG11bHRpcGxpY2l0eTogMSB9LFxuICAgICAgeyB4OiAyLCBtdWx0aXBsaWNpdHk6IDEgfSxcbiAgICBdLFxuICAgIG1heFJvb3RzOiAzLFxuICAgIHNvbHV0aW9uSGludDogJ1RyeSB5ID0gXHUyMjEyKHggKyAyKVx1MDBCMih4IFx1MjIxMiAzKScsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnVHdpbiBQZWFrcyBFeHByZXNzJyxcbiAgICBzdWJ0aXRsZTogJ1R3byBPZGQgUm9vdHMgJiBBcmNoJyxcbiAgICBnb2FsVGV4dDogJ0xhdW5jaCBmcm9tIDxzdHJvbmc+TE9XPC9zdHJvbmc+LCBjcm9zcyB1cHdhcmQgYXQgPHN0cm9uZz54ID0gXHUyMjEyMzwvc3Ryb25nPiwgY3Jlc3QgdGhlIGhpZ2ggZ2F0ZSwgYW5kIGRpdmUgYXQgPHN0cm9uZz54ID0gMjwvc3Ryb25nPiEnLFxuICAgIGxlZnRFbmQ6ICdsb3cnLFxuICAgIHJpZ2h0RW5kOiAnbG93JyxcbiAgICBjaGVja3BvaW50czogW1xuICAgICAgeyBpZDogJ2NwMScsIHg6IC0wLjUsIHk6IDAuNjIgfSxcbiAgICBdLFxuICAgIHNhZmV0eVBhZHM6IFtdLFxuICAgIGNyb3NzR2F0ZXM6IFtcbiAgICAgIHsgaWQ6ICdjZzEnLCB4OiAtMywgZGlyZWN0aW9uOiAndXAnIH0sXG4gICAgICB7IGlkOiAnY2cyJywgeDogMiwgZGlyZWN0aW9uOiAnZG93bicgfSxcbiAgICBdLFxuICAgIGluaXRpYWxTaWduOiAxLFxuICAgIGluaXRpYWxSb290czogW1xuICAgICAgeyB4OiAtMiwgbXVsdGlwbGljaXR5OiAyIH0sXG4gICAgICB7IHg6IDIsIG11bHRpcGxpY2l0eTogMSB9LFxuICAgIF0sXG4gICAgbWF4Um9vdHM6IDQsXG4gICAgc29sdXRpb25IaW50OiAnVHJ5IHkgPSBcdTIyMTIoeCArIDMpKHggXHUyMjEyIDIpJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdUaGUgVy1Mb29wIENvYXN0ZXInLFxuICAgIHN1YnRpdGxlOiAnRGVncmVlIDQgXHUwMEI3IFR3aW4gU2FmZXR5IFBhZHMnLFxuICAgIGdvYWxUZXh0OiAnQm91bmNlIG9mZiA8c3Ryb25nPmJvdGg8L3N0cm9uZz4gc2FmZXR5IHBhZHMgYXQgPHN0cm9uZz54ID0gXHUyMjEyMjwvc3Ryb25nPiBhbmQgPHN0cm9uZz54ID0gMjwvc3Ryb25nPiB3aGlsZSB0aHJlYWRpbmcgdGhlIGNlbnRlciBjcmVzdCEnLFxuICAgIGxlZnRFbmQ6ICdoaWdoJyxcbiAgICByaWdodEVuZDogJ2hpZ2gnLFxuICAgIGNoZWNrcG9pbnRzOiBbXG4gICAgICB7IGlkOiAnY3AxJywgeDogMCwgeTogMC41NCB9LFxuICAgIF0sXG4gICAgc2FmZXR5UGFkczogW1xuICAgICAgeyBpZDogJ3NwMScsIHg6IC0yLCBzaWRlOiAnYWJvdmUnIH0sXG4gICAgICB7IGlkOiAnc3AyJywgeDogMiwgc2lkZTogJ2Fib3ZlJyB9LFxuICAgIF0sXG4gICAgY3Jvc3NHYXRlczogW10sXG4gICAgaW5pdGlhbFNpZ246IC0xLFxuICAgIGluaXRpYWxSb290czogW1xuICAgICAgeyB4OiAtMiwgbXVsdGlwbGljaXR5OiAxIH0sXG4gICAgICB7IHg6IDIsIG11bHRpcGxpY2l0eTogMSB9LFxuICAgIF0sXG4gICAgbWF4Um9vdHM6IDQsXG4gICAgc29sdXRpb25IaW50OiAnVHJ5IHkgPSArKHggKyAyKVx1MDBCMih4IFx1MjIxMiAyKVx1MDBCMicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnU2hpZnRpbmcgSGlsbHMgTGl2ZScsXG4gICAgc3VidGl0bGU6ICdNb3ZpbmcgVGVycmFpbiBcdTAwQjcgRGVncmVlIDQnLFxuICAgIGdvYWxUZXh0OiAnQ3Jvc3MgYXQgPHN0cm9uZz54ID0gXHUyMjEyMzwvc3Ryb25nPiAmIDxzdHJvbmc+eCA9IDM8L3N0cm9uZz4sIGJvdW5jZSBhdCA8c3Ryb25nPnggPSAwPC9zdHJvbmc+LCBhbmQgdGltZSB5b3VyIGxhdW5jaCBmb3IgdGhlIDxzdHJvbmc+bW92aW5nIGdhdGVzPC9zdHJvbmc+IScsXG4gICAgbGVmdEVuZDogJ2xvdycsXG4gICAgcmlnaHRFbmQ6ICdsb3cnLFxuICAgIGNoZWNrcG9pbnRzOiBbXG4gICAgICB7IGlkOiAnY3AxJywgeDogLTEuNywgeTogMC41MiwgbW92ZUFtcFk6IDAuMTQsIG1vdmVTcGVlZDogMS44LCBtb3ZlUGhhc2U6IDAgfSxcbiAgICAgIHsgaWQ6ICdjcDInLCB4OiAxLjcsIHk6IDAuNTIsIG1vdmVBbXBZOiAwLjE0LCBtb3ZlU3BlZWQ6IDEuOCwgbW92ZVBoYXNlOiBNYXRoLlBJIH0sXG4gICAgXSxcbiAgICBzYWZldHlQYWRzOiBbeyBpZDogJ3NwMScsIHg6IDAsIHNpZGU6ICdhYm92ZScgfV0sXG4gICAgY3Jvc3NHYXRlczogW1xuICAgICAgeyBpZDogJ2NnMScsIHg6IC0zLCBkaXJlY3Rpb246ICd1cCcgfSxcbiAgICAgIHsgaWQ6ICdjZzInLCB4OiAzLCBkaXJlY3Rpb246ICdkb3duJyB9LFxuICAgIF0sXG4gICAgaW5pdGlhbFNpZ246IDEsXG4gICAgaW5pdGlhbFJvb3RzOiBbXG4gICAgICB7IHg6IC0zLCBtdWx0aXBsaWNpdHk6IDEgfSxcbiAgICAgIHsgeDogMCwgbXVsdGlwbGljaXR5OiAxIH0sXG4gICAgICB7IHg6IDMsIG11bHRpcGxpY2l0eTogMSB9LFxuICAgIF0sXG4gICAgbWF4Um9vdHM6IDQsXG4gICAgaGFzTW92aW5nVGVycmFpbjogdHJ1ZSxcbiAgICBzb2x1dGlvbkhpbnQ6ICdUcnkgeSA9IFx1MjIxMih4ICsgMyl4XHUwMEIyKHggXHUyMjEyIDMpJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBFbmRIZWlnaHQsIFJvb3RUZXJtIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JBUEhfWF9NSU4gPSAtNS42O1xuZXhwb3J0IGNvbnN0IEdSQVBIX1hfTUFYID0gNS42O1xuZXhwb3J0IGNvbnN0IFJPT1RfWF9NSU4gPSAtNDtcbmV4cG9ydCBjb25zdCBST09UX1hfTUFYID0gNDtcblxuLyoqXG4gKiBFeGFjdCBwb2x5bm9taWFsIHZhbHVlIFAoeCkgPSBsZWFkU2lnbiAqIHByb2QoKHggLSByX2kpXm1faSlcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlUmF3KHg6IG51bWJlciwgbGVhZFNpZ246IDEgfCAtMSwgcm9vdHM6IFJlYWRvbmx5QXJyYXk8UGljazxSb290VGVybSwgJ3gnIHwgJ211bHRpcGxpY2l0eSc+Pik6IG51bWJlciB7XG4gIGlmIChyb290cy5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4gbGVhZFNpZ247XG4gIH1cbiAgbGV0IHZhbCA9IGxlYWRTaWduIGFzIG51bWJlcjtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCByb290cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGR4ID0geCAtIHJvb3RzW2ldLng7XG4gICAgdmFsICo9IHJvb3RzW2ldLm11bHRpcGxpY2l0eSA9PT0gMiA/IGR4ICogZHggOiBkeDtcbiAgfVxuICByZXR1cm4gdmFsO1xufVxuXG4vKipcbiAqIFRvdGFsIHBvbHlub21pYWwgZGVncmVlID0gc3VtIG9mIG11bHRpcGxpY2l0aWVzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0RGVncmVlKHJvb3RzOiBSZWFkb25seUFycmF5PFBpY2s8Um9vdFRlcm0sICdtdWx0aXBsaWNpdHknPj4pOiBudW1iZXIge1xuICBsZXQgZGVnID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCByb290cy5sZW5ndGg7IGkrKykge1xuICAgIGRlZyArPSByb290c1tpXS5tdWx0aXBsaWNpdHk7XG4gIH1cbiAgcmV0dXJuIGRlZztcbn1cblxuLyoqXG4gKiBFbmQgYmVoYXZpb3IgZGV0ZXJtaW5lZCBzdHJpY3RseSBieSBsZWFkaW5nIGNvZWZmaWNpZW50IHNpZ24gJiBkZWdyZWUgcGFyaXR5LlxuICogLSBSaWdodCBlbmQgKHggLT4gK2luZik6IG1hdGNoZXMgbGVhZFNpZ24gKCdoaWdoJyBpZiArLCAnbG93JyBpZiAtKVxuICogLSBMZWZ0IGVuZCAoeCAtPiAtaW5mKTogbWF0Y2hlcyByaWdodEVuZCBpZiBkZWdyZWUgaXMgRVZFTiwgb3Bwb3NpdGUgaWYgZGVncmVlIGlzIE9ERC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEVuZEJlaGF2aW9yKFxuICBsZWFkU2lnbjogMSB8IC0xLFxuICByb290czogUmVhZG9ubHlBcnJheTxQaWNrPFJvb3RUZXJtLCAnbXVsdGlwbGljaXR5Jz4+LFxuKTogeyBsZWZ0OiBFbmRIZWlnaHQ7IHJpZ2h0OiBFbmRIZWlnaHQ7IGRlZ3JlZTogbnVtYmVyOyBpc0V2ZW5EZWdyZWU6IGJvb2xlYW4gfSB7XG4gIGNvbnN0IGRlZ3JlZSA9IGdldERlZ3JlZShyb290cyk7XG4gIGNvbnN0IGlzRXZlbkRlZ3JlZSA9IGRlZ3JlZSAlIDIgPT09IDA7XG4gIGNvbnN0IHJpZ2h0OiBFbmRIZWlnaHQgPSBsZWFkU2lnbiA+IDAgPyAnaGlnaCcgOiAnbG93JztcbiAgY29uc3QgbGVmdDogRW5kSGVpZ2h0ID0gaXNFdmVuRGVncmVlID8gcmlnaHQgOiAocmlnaHQgPT09ICdoaWdoJyA/ICdsb3cnIDogJ2hpZ2gnKTtcbiAgcmV0dXJuIHsgbGVmdCwgcmlnaHQsIGRlZ3JlZSwgaXNFdmVuRGVncmVlIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZSBhIHNtb290aCB2aXN1YWwgbm9ybWFsaXphdGlvbiBzY2FsZSBzbyB0aGF0IGN1cnZlcyBvZiBkZWdyZWUgMS4uNlxuICogYWxsIGxvb2sgc2hhcGVseSBhbmQgcmVhZGFibGUgaW5zaWRlIHkgaW4gWy0xLCAxXSwgd2hpbGUgcHJlc2VydmluZzpcbiAqIC0gZXhhY3QgemVybyBsb2NhdGlvbnNcbiAqIC0gZXhhY3Qgc2lnbiAoYWJvdmUgdnMgYmVsb3cgeT0wKVxuICogLSBleGFjdCBvZGQtY3Jvc3MgdnMgZXZlbi1ib3VuY2UgbG9jYWwgc2hhcGVcbiAqIC0gY2xlYXIgYXBwcm9hY2ggdG8gSElHSCAoKzAuNzguLiswLjkyKSBvciBMT1cgKC0wLjkyLi4tMC43OCkgYXQgdGhlIGVkZ2VzXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlVmlzdWFsU2NhbGUoXG4gIGxlYWRTaWduOiAxIHwgLTEsXG4gIHJvb3RzOiBSZWFkb25seUFycmF5PFBpY2s8Um9vdFRlcm0sICd4JyB8ICdtdWx0aXBsaWNpdHknPj4sXG4pOiBudW1iZXIge1xuICBjb25zdCBkZWcgPSBNYXRoLm1heCgxLCBnZXREZWdyZWUocm9vdHMpKTtcbiAgLy8gU2FtcGxlIGFjcm9zcyB0aGUgYWN0aXZlIGludGVyaW9yIFstMy4yLCAzLjJdIHNvIGludGVyaW9yIGhpbGxzL3ZhbGxleXMgc3RheSB0YWxsIGFuZCByZWFkYWJsZVxuICBsZXQgcGVhayA9IDA7XG4gIGZvciAobGV0IHggPSAtMy4yOyB4IDw9IDMuMjsgeCArPSAwLjIpIHtcbiAgICBjb25zdCBhID0gTWF0aC5hYnMoZXZhbHVhdGVSYXcoeCwgbGVhZFNpZ24sIHJvb3RzKSk7XG4gICAgaWYgKGEgPiBwZWFrKSBwZWFrID0gYTtcbiAgfVxuICBjb25zdCBiYXNlQnlEZWcgPSBNYXRoLnBvdygxLjg1LCBkZWcpO1xuICByZXR1cm4gTWF0aC5tYXgoMi40LCBwZWFrICogMC43OCArIGJhc2VCeURlZyAqIDAuMTgpO1xufVxuXG4vKipcbiAqIFNtb290aGx5IGNvbXByZXNzZWQgdmlzdWFsIGhlaWdodCB5X3ZpcyBpbiAoLTAuOTQsICswLjk0KS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlVmlzdWFsWShcbiAgeDogbnVtYmVyLFxuICBsZWFkU2lnbjogMSB8IC0xLFxuICByb290czogUmVhZG9ubHlBcnJheTxQaWNrPFJvb3RUZXJtLCAneCcgfCAnbXVsdGlwbGljaXR5Jz4+LFxuICBzY2FsZU92ZXJyaWRlPzogbnVtYmVyLFxuKTogbnVtYmVyIHtcbiAgY29uc3QgcmF3ID0gZXZhbHVhdGVSYXcoeCwgbGVhZFNpZ24sIHJvb3RzKTtcbiAgY29uc3Qgc2NhbGUgPSBzY2FsZU92ZXJyaWRlID8/IGNvbXB1dGVWaXN1YWxTY2FsZShsZWFkU2lnbiwgcm9vdHMpO1xuICByZXR1cm4gMC45ICogTWF0aC50YW5oKHJhdyAvIHNjYWxlKTtcbn1cblxuLyoqXG4gKiBOdW1lcmljYWwgc2xvcGUgZHlfdmlzIC8gZHggZm9yIG9yaWVudGluZyB0aGUgcm9sbGVyY29hc3RlciBjYXIgYWxvbmcgdGhlIHJhaWwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVZpc3VhbFNsb3BlKFxuICB4OiBudW1iZXIsXG4gIGxlYWRTaWduOiAxIHwgLTEsXG4gIHJvb3RzOiBSZWFkb25seUFycmF5PFBpY2s8Um9vdFRlcm0sICd4JyB8ICdtdWx0aXBsaWNpdHknPj4sXG4gIHNjYWxlT3ZlcnJpZGU/OiBudW1iZXIsXG4pOiBudW1iZXIge1xuICBjb25zdCBoID0gMC4wMjtcbiAgY29uc3QgeTEgPSBldmFsdWF0ZVZpc3VhbFkoeCAtIGgsIGxlYWRTaWduLCByb290cywgc2NhbGVPdmVycmlkZSk7XG4gIGNvbnN0IHkyID0gZXZhbHVhdGVWaXN1YWxZKHggKyBoLCBsZWFkU2lnbiwgcm9vdHMsIHNjYWxlT3ZlcnJpZGUpO1xuICByZXR1cm4gKHkyIC0geTEpIC8gKDIgKiBoKTtcbn1cblxuLyoqXG4gKiBBZ2dyZWdhdGUgdG90YWwgbXVsdGlwbGljaXR5IG9mIGFsbCByb290cyBhdCBhIGdpdmVuIHggKHdpdGhpbiB0b2xlcmFuY2UpLlxuICogVGhpcyBoYW5kbGVzIHRoZSBtYXRoZW1hdGljYWxseSBhY2N1cmF0ZSBjYXNlIHdoZXJlIGEgcGxheWVyIHN0YWNrcyB0d29cbiAqIHNpbmdsZSByb290cyBhdCB0aGUgc2FtZSB4IChtYWtpbmcgKHggLSByKSh4IC0gcikgPSAoeCAtIHIpXjIsIGFuIGV2ZW4gYm91bmNlISkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRDb21iaW5lZE11bHRpcGxpY2l0eUF0KFxuICB0YXJnZXRYOiBudW1iZXIsXG4gIHJvb3RzOiBSZWFkb25seUFycmF5PFBpY2s8Um9vdFRlcm0sICd4JyB8ICdtdWx0aXBsaWNpdHknPj4sXG4gIHRvbGVyYW5jZSA9IDAuMzUsXG4pOiBudW1iZXIge1xuICBsZXQgdG90YWwgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHJvb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgaWYgKE1hdGguYWJzKHJvb3RzW2ldLnggLSB0YXJnZXRYKSA8PSB0b2xlcmFuY2UpIHtcbiAgICAgIHRvdGFsICs9IHJvb3RzW2ldLm11bHRpcGxpY2l0eTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHRvdGFsO1xufVxuXG4vKipcbiAqIEZvcm1hdCBhIHNpbmdsZSBmYWN0b3IgbGlrZSBcIih4ICsgMilcdTAwQjJcIiBvciBcInhcdTAwQjJcIiBvciBcIih4IC0gMylcIi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEZhY3Rvcihyb290OiBQaWNrPFJvb3RUZXJtLCAneCcgfCAnbXVsdGlwbGljaXR5Jz4pOiBzdHJpbmcge1xuICBjb25zdCBleHAgPSByb290Lm11bHRpcGxpY2l0eSA9PT0gMiA/ICdcdTAwQjInIDogJyc7XG4gIGlmIChyb290LnggPT09IDApIHtcbiAgICByZXR1cm4gcm9vdC5tdWx0aXBsaWNpdHkgPT09IDIgPyAneFx1MDBCMicgOiAneCc7XG4gIH1cbiAgY29uc3QgYWJzWCA9IE1hdGguYWJzKHJvb3QueCk7XG4gIGNvbnN0IHNpZ25TdHIgPSByb290LnggPiAwID8gJ1x1MjIxMicgOiAnKyc7XG4gIHJldHVybiBgKHggJHtzaWduU3RyfSAke2Fic1h9KSR7ZXhwfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRFcXVhdGlvblBsYWluKFxuICBsZWFkU2lnbjogMSB8IC0xLFxuICByb290czogUmVhZG9ubHlBcnJheTxQaWNrPFJvb3RUZXJtLCAneCcgfCAnbXVsdGlwbGljaXR5Jz4+LFxuKTogc3RyaW5nIHtcbiAgY29uc3QgcHJlZml4ID0gbGVhZFNpZ24gPiAwID8gJ3kgPSArJyA6ICd5ID0gXHUyMjEyJztcbiAgaWYgKHJvb3RzLmxlbmd0aCA9PT0gMCkge1xuICAgIHJldHVybiBgJHtwcmVmaXh9MWA7XG4gIH1cbiAgY29uc3Qgc29ydGVkID0gWy4uLnJvb3RzXS5zb3J0KChhLCBiKSA9PiBhLnggLSBiLngpO1xuICByZXR1cm4gcHJlZml4ICsgc29ydGVkLm1hcChmb3JtYXRGYWN0b3IpLmpvaW4oJycpO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ3RvZ2dsZSdcbiAgfCAnc25hcCdcbiAgfCAnbGF1bmNoJ1xuICB8ICdib3VuY2UnXG4gIHwgJ2NoZWNrcG9pbnQnXG4gIHwgJ3Jld2luZCdcbiAgfCAnYXBwcm92ZWQnO1xuXG5jbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICduZW9uX3BvbHlfY29hc3Rlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQgJiYgIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLm1nclxuICAgICAgICAubG9hZCh7XG4gICAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9ibHVlcHJpbnQubXAzJyxcbiAgICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgICB0b2dnbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3RvZ2dsZS53YXYnLFxuICAgICAgICAgIHNuYXA6ICdhc3NldHMvYXVkaW8vc2Z4X3NuYXAud2F2JyxcbiAgICAgICAgICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICAgICAgICAgIGJvdW5jZTogJ2Fzc2V0cy9hdWRpby9zZnhfYm91bmNlLndhdicsXG4gICAgICAgICAgY2hlY2twb2ludDogJ2Fzc2V0cy9hdWRpby9zZnhfY2hlY2twb2ludC53YXYnLFxuICAgICAgICAgIHJld2luZDogJ2Fzc2V0cy9hdWRpby9zZnhfcmV3aW5kLndhdicsXG4gICAgICAgICAgYXBwcm92ZWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FwcHJvdmVkLndhdicsXG4gICAgICAgIH0pXG4gICAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBBdWRpbyBsb2FkIGZhaWx1cmUgc2hvdWxkIG5ldmVyIGJsb2NrIGdhbWVwbGF5XG4gICAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHJhdGU/OiBudW1iZXI7IHZvbHVtZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwge1xuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMSxcbiAgICAgIGppdHRlcjoga2V5ID09PSAnc25hcCcgfHwga2V5ID09PSAnY2xpY2snID8gMC4wNSA6IDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMubG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogMzAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgZm9ybWF0RmFjdG9yLCBnZXREZWdyZWUgfSBmcm9tICcuLi9tYXRoL3BvbHlub21pYWwnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEJsdWVwcmludFNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0JsdWVwcmludFNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogQmx1ZXByaW50U2NlbmU7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTGV2ZWxUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExldmVsTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkR29hbFBpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lcjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TaWduOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaWduU3ltYm9sOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWdyZWVWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxdWF0aW9uU3RyaXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkxhdW5jaDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkxldmVsczogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBhcHByb3ZlZERvY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFwcHJvdmVkVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFwcHJvdmVkRXE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRMZXZlbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsZXZlbHNNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxHcmlkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbG9zZUxldmVsczogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0RXF1YXRpb25TaWduYXR1cmUgPSAnJztcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogQmx1ZXByaW50U2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5odWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gICAgdGhpcy5odWRMZXZlbFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtdGFnJykhO1xuICAgIHRoaXMuaHVkTGV2ZWxOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJykhO1xuICAgIHRoaXMuaHVkR29hbFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvYWwtcGlsbCcpITtcbiAgICB0aGlzLmh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhbm5lcicpITtcblxuICAgIHRoaXMuYnRuU2lnbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2lnbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc2lnblN5bWJvbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaWduLXN5bWJvbCcpITtcbiAgICB0aGlzLmRlZ3JlZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWdyZWUtdmFsJykhO1xuICAgIHRoaXMuZXF1YXRpb25TdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcXVhdGlvbi1zdHJpcCcpITtcbiAgICB0aGlzLmJ0bkxhdW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmFwcHJvdmVkRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHByb3ZlZC1kb2NrJykhO1xuICAgIHRoaXMuYXBwcm92ZWRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHByb3ZlZC10aXRsZScpITtcbiAgICB0aGlzLmFwcHJvdmVkRXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwcm92ZWQtZXEnKSE7XG4gICAgdGhpcy5idG5OZXh0TGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubGV2ZWxzTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWxzLW1vZGFsJykhO1xuICAgIHRoaXMubGV2ZWxHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWdyaWQnKSE7XG4gICAgdGhpcy5idG5DbG9zZUxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbGV2ZWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRBY3Rpb24gPSAoKSA9PiB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH07XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0QWN0aW9uKTtcblxuICAgIHRoaXMuYnRuU2lnbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUudG9nZ2xlTGVhZFNpZ24oKSk7XG4gICAgdGhpcy5idG5MYXVuY2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLmxhdW5jaE9yUmV3aW5kKCkpO1xuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnJlc2V0Q3VycmVudExldmVsKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGV2ZWxzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkxldmVsc01vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5DbG9zZUxldmVscy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0TGV2ZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFwcHJvdmVkRG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUubmV4dExldmVsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGNyaXNwIGRlc2t0b3AgcGxheVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICAgIGlmIChzbmFwLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgc3RhcnRBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMubGV2ZWxzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIHRoaXMubGV2ZWxzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmIChzbmFwLm1vZGUgPT09ICdhcHByb3ZlZCcpIHtcbiAgICAgICAgICB0aGlzLmFwcHJvdmVkRG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLm5leHRMZXZlbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2NlbmUubGF1bmNoT3JSZXdpbmQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlTJykge1xuICAgICAgICB0aGlzLnNjZW5lLnRvZ2dsZUxlYWRTaWduKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgIHRoaXMuc2NlbmUucmVzZXRDdXJyZW50TGV2ZWwoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgICAgc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3luY0Zyb21TdGF0ZShzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUubW9kZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hcHByb3ZlZERvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHNwZWMgPSBMRVZFTFNbc3RhdGUubGV2ZWxJbmRleF0gPz8gTEVWRUxTWzBdO1xuICAgIHRoaXMuaHVkTGV2ZWxUYWcudGV4dENvbnRlbnQgPSBgTFZMICR7c3RhdGUubGV2ZWxJbmRleCArIDF9LyR7TEVWRUxTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkTGV2ZWxOYW1lLnRleHRDb250ZW50ID0gc3BlYy5uYW1lO1xuICAgIHRoaXMuaHVkR29hbFBpbGwuaW5uZXJIVE1MID0gc3BlYy5nb2FsVGV4dDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcblxuICAgIC8vIExlYWQgU2lnbiAmIERlZ3JlZSBQYXJpdHlcbiAgICBjb25zdCBpc05lZyA9IHN0YXRlLmxlYWRTaWduIDwgMDtcbiAgICB0aGlzLnNpZ25TeW1ib2wudGV4dENvbnRlbnQgPSBpc05lZyA/ICdcdTIyMTInIDogJysnO1xuICAgIHRoaXMuYnRuU2lnbi5jbGFzc0xpc3QudG9nZ2xlKCduZWcnLCBpc05lZyk7XG5cbiAgICBjb25zdCBkZWcgPSBnZXREZWdyZWUoc3RhdGUucm9vdHMpO1xuICAgIHRoaXMuZGVncmVlVmFsLnRleHRDb250ZW50ID0gYCR7ZGVnfSBcdTAwQjcgJHtkZWcgJSAyID09PSAwID8gJ0VWRU4nIDogJ09ERCd9YDtcblxuICAgIC8vIExhdW5jaCBidXR0b24gc3RhdGVcbiAgICBpZiAoc3RhdGUubW9kZSA9PT0gJ3JpZGluZycgfHwgc3RhdGUubW9kZSA9PT0gJ3Jld2luZGluZycpIHtcbiAgICAgIHRoaXMuYnRuTGF1bmNoLnRleHRDb250ZW50ID0gJ1JFV0lORCc7XG4gICAgICB0aGlzLmJ0bkxhdW5jaC5jbGFzc0xpc3QuYWRkKCdyaWRpbmcnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSAnTEFVTkNIJztcbiAgICAgIHRoaXMuYnRuTGF1bmNoLmNsYXNzTGlzdC5yZW1vdmUoJ3JpZGluZycpO1xuICAgIH1cblxuICAgIC8vIEFwcHJvdmVkIGRvY2sgdmlzaWJpbGl0eVxuICAgIGlmIChzdGF0ZS5tb2RlID09PSAnYXBwcm92ZWQnKSB7XG4gICAgICB0aGlzLmFwcHJvdmVkRG9jay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYXBwcm92ZWRUaXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHN0YXRlLmxldmVsSW5kZXggPT09IExFVkVMUy5sZW5ndGggLSAxID8gJ0FMTCBCTFVFUFJJTlRTIEFQUFJPVkVEIScgOiAnQkxVRVBSSU5UIEFQUFJPVkVEISc7XG4gICAgICB0aGlzLmFwcHJvdmVkRXEudGV4dENvbnRlbnQgPSBzdGF0ZS5lcXVhdGlvbjtcbiAgICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID1cbiAgICAgICAgc3RhdGUubGV2ZWxJbmRleCA9PT0gTEVWRUxTLmxlbmd0aCAtIDEgPyAnUkVQTEFZIEZST00gTFZMIDEnIDogJ05FWFQgQkxVRVBSSU5UJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hcHByb3ZlZERvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCBpbnRlcmFjdGl2ZSBlcXVhdGlvbiBzdHJpcCBvbmx5IHdoZW4gcm9vdHMvc2lnbi9sZXZlbCBjaGFuZ2VkXG4gICAgY29uc3Qgc2lnID0gYCR7c3RhdGUubGV2ZWxJbmRleH18JHtzdGF0ZS5sZWFkU2lnbn18JHtKU09OLnN0cmluZ2lmeShzdGF0ZS5yb290cyl9YDtcbiAgICBpZiAoc2lnICE9PSB0aGlzLmxhc3RFcXVhdGlvblNpZ25hdHVyZSkge1xuICAgICAgdGhpcy5sYXN0RXF1YXRpb25TaWduYXR1cmUgPSBzaWc7XG4gICAgICB0aGlzLnJlbmRlckVxdWF0aW9uU3RyaXAoc3RhdGUsIHNwZWMubWF4Um9vdHMpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93RmVlZGJhY2sobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnd2FybicgfCAnb2snKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc05hbWUgPSAnZmVlZGJhY2stYmFubmVyJztcbiAgICBpZiAoIW1lc3NhZ2UpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZW1wdHknKTtcbiAgICB9IGVsc2UgaWYgKHRvbmUgPT09ICd3YXJuJykge1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgfSBlbHNlIGlmICh0b25lID09PSAnb2snKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ29rJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFcXVhdGlvblN0cmlwKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCwgbWF4Um9vdHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZXF1YXRpb25TdHJpcC5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IHByZWZpeCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBwcmVmaXguY2xhc3NOYW1lID0gJ2VxLXByZWZpeCc7XG4gICAgcHJlZml4LnRleHRDb250ZW50ID0gYHkgPSAke3N0YXRlLmxlYWRTaWduID4gMCA/ICcrJyA6ICdcdTIyMTInfWA7XG4gICAgdGhpcy5lcXVhdGlvblN0cmlwLmFwcGVuZENoaWxkKHByZWZpeCk7XG5cbiAgICAvLyBGZXRjaCBsaXZlIHJvb3QgSURzIHZpYSBzY2VuZSBzbmFwc2hvdCBvcmRlciAocm9vdHMgYXJyYXkgaW5kZXggbWF0Y2hlcyBzY2VuZS5yb290cyBvcmRlcilcbiAgICBjb25zdCBpbnRlcm5hbFJvb3RzID0gKHRoaXMuc2NlbmUgYXMgdW5rbm93biBhcyB7IHJvb3RzOiBBcnJheTx7IGlkOiBudW1iZXI7IHg6IG51bWJlcjsgbXVsdGlwbGljaXR5OiAxIHwgMiB9PiB9KS5yb290cztcblxuICAgIGludGVybmFsUm9vdHMuZm9yRWFjaCgocm9vdCkgPT4ge1xuICAgICAgY29uc3QgaXNFdmVuID0gcm9vdC5tdWx0aXBsaWNpdHkgPT09IDI7XG4gICAgICBjb25zdCBwaWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBwaWxsLmNsYXNzTmFtZSA9IGBmYWN0b3ItcGlsbCR7aXNFdmVuID8gJyBldmVuJyA6ICcnfWA7XG5cbiAgICAgIGNvbnN0IG1pbnVzQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBtaW51c0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBtaW51c0J0bi5jbGFzc05hbWUgPSAnbnVkZ2UtYnRuJztcbiAgICAgIG1pbnVzQnRuLnRleHRDb250ZW50ID0gJ1x1MjAzOSc7XG4gICAgICBtaW51c0J0bi50aXRsZSA9ICdNb3ZlIHJvb3QgbGVmdCc7XG4gICAgICBtaW51c0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUubnVkZ2VSb290KHJvb3QuaWQsIC0xKSk7XG5cbiAgICAgIGNvbnN0IGV4cHIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBleHByLmNsYXNzTmFtZSA9ICdmYWN0b3ItZXhwcic7XG4gICAgICBleHByLnRleHRDb250ZW50ID0gZm9ybWF0RmFjdG9yKHJvb3QpO1xuXG4gICAgICBjb25zdCBwbHVzQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBwbHVzQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHBsdXNCdG4uY2xhc3NOYW1lID0gJ251ZGdlLWJ0bic7XG4gICAgICBwbHVzQnRuLnRleHRDb250ZW50ID0gJ1x1MjAzQSc7XG4gICAgICBwbHVzQnRuLnRpdGxlID0gJ01vdmUgcm9vdCByaWdodCc7XG4gICAgICBwbHVzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5udWRnZVJvb3Qocm9vdC5pZCwgMSkpO1xuXG4gICAgICBjb25zdCBtdWx0QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBtdWx0QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIG11bHRCdG4uY2xhc3NOYW1lID0gJ211bHQtYnRuJztcbiAgICAgIG11bHRCdG4udGV4dENvbnRlbnQgPSBpc0V2ZW4gPyAnXHUwMEIyIEJPVU5DRScgOiAnXHUwMEI5IENST1NTJztcbiAgICAgIG11bHRCdG4udGl0bGUgPSAnVG9nZ2xlIE9kZCBDcm9zcyAvIEV2ZW4gQm91bmNlJztcbiAgICAgIG11bHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnRvZ2dsZVJvb3RNdWx0aXBsaWNpdHkocm9vdC5pZCkpO1xuXG4gICAgICBwaWxsLmFwcGVuZChtaW51c0J0biwgZXhwciwgcGx1c0J0biwgbXVsdEJ0bik7XG5cbiAgICAgIGlmIChpbnRlcm5hbFJvb3RzLmxlbmd0aCA+IDEpIHtcbiAgICAgICAgY29uc3QgZGVsQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGRlbEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGRlbEJ0bi5jbGFzc05hbWUgPSAnZGVsLXJvb3QtYnRuJztcbiAgICAgICAgZGVsQnRuLnRleHRDb250ZW50ID0gJ1x1MDBENyc7XG4gICAgICAgIGRlbEJ0bi50aXRsZSA9ICdSZW1vdmUgcm9vdCc7XG4gICAgICAgIGRlbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUucmVtb3ZlUm9vdChyb290LmlkKSk7XG4gICAgICAgIHBpbGwuYXBwZW5kQ2hpbGQoZGVsQnRuKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5lcXVhdGlvblN0cmlwLmFwcGVuZENoaWxkKHBpbGwpO1xuICAgIH0pO1xuXG4gICAgaWYgKGludGVybmFsUm9vdHMubGVuZ3RoIDwgbWF4Um9vdHMpIHtcbiAgICAgIGNvbnN0IGFkZEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYWRkQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGFkZEJ0bi5jbGFzc05hbWUgPSAnYWRkLXJvb3QtYnRuJztcbiAgICAgIGFkZEJ0bi50ZXh0Q29udGVudCA9ICcrIFJPT1QnO1xuICAgICAgYWRkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5hZGRSb290KCkpO1xuICAgICAgdGhpcy5lcXVhdGlvblN0cmlwLmFwcGVuZENoaWxkKGFkZEJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTGV2ZWxzTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgcHJvZ3Jlc3MgPSB0aGlzLnNjZW5lLmdldFByb2dyZXNzKCk7XG4gICAgY29uc3QgY2xlYXJlZCA9IG5ldyBTZXQocHJvZ3Jlc3MuY2xlYXJlZExldmVscyk7XG4gICAgdGhpcy5sZXZlbEdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnbHZsLWNhcmQnO1xuICAgICAgaWYgKGlkeCA9PT0gcHJvZ3Jlc3MuY3VycmVudExldmVsSW5kZXgpIGNhcmQuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAoY2xlYXJlZC5oYXMoaWR4KSkgY2FyZC5jbGFzc0xpc3QuYWRkKCdjbGVhcmVkJyk7XG5cbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSBpZHggPD0gcHJvZ3Jlc3MudW5sb2NrZWRMZXZlbCB8fCBjbGVhcmVkLmhhcyhpZHgpO1xuICAgICAgY2FyZC5kaXNhYmxlZCA9ICFpc1VubG9ja2VkO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJudW1cIj5CTFVFUFJJTlQgMCR7bHZsLmlkfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJuYW1lXCI+JHtsdmwubmFtZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdHVzXCI+JHtjbGVhcmVkLmhhcyhpZHgpID8gJ1x1MjcxMyBBUFBST1ZFRCcgOiBpc1VubG9ja2VkID8gbHZsLnN1YnRpdGxlIDogJ0xPQ0tFRCd9PC9zcGFuPlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zY2VuZS5sb2FkTGV2ZWwoaWR4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5sZXZlbEdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBzb3VuZC5pc011dGVkKCkgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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
