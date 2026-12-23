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

  // ../tmp/pf-build-phaser-shim-D8wCUB/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-D8wCUB/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/CourtyardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      roman: "I",
      name: "Sunlit Entry",
      b: 4,
      c: -5,
      rootsText: "x = 1, x = \u22125",
      cornerOptions: [
        { cols: 2, rows: 1, value: 2, isCorrect: false },
        { cols: 2, rows: 2, value: 4, isCorrect: true },
        { cols: 3, rows: 2, value: 6, isCorrect: false },
        { cols: 3, rows: 3, value: 9, isCorrect: false }
      ]
    },
    {
      id: 2,
      roman: "II",
      name: "Olive Terrace",
      b: 6,
      c: 5,
      rootsText: "x = \u22121, x = \u22125",
      cornerOptions: [
        { cols: 2, rows: 2, value: 4, isCorrect: false },
        { cols: 3, rows: 2, value: 6, isCorrect: false },
        { cols: 3, rows: 3, value: 9, isCorrect: true },
        { cols: 4, rows: 3, value: 12, isCorrect: false }
      ]
    },
    {
      id: 3,
      roman: "III",
      name: "Terracotta Arch",
      b: 8,
      c: 7,
      rootsText: "x = \u22121, x = \u22127",
      cornerOptions: [
        { cols: 4, rows: 2, value: 8, isCorrect: false },
        { cols: 3, rows: 3, value: 9, isCorrect: false },
        { cols: 4, rows: 3, value: 12, isCorrect: false },
        { cols: 4, rows: 4, value: 16, isCorrect: true }
      ]
    },
    {
      id: 4,
      roman: "IV",
      name: "Fountain Walk",
      b: 2,
      c: -8,
      rootsText: "x = 2, x = \u22124",
      cornerOptions: [
        { cols: 1, rows: 1, value: 1, isCorrect: true },
        { cols: 2, rows: 1, value: 2, isCorrect: false },
        { cols: 2, rows: 2, value: 4, isCorrect: false },
        { cols: 3, rows: 1, value: 3, isCorrect: false }
      ]
    },
    {
      id: 5,
      roman: "V",
      name: "Cypress Cloister",
      b: 4,
      c: -3,
      rootsText: "x = \u22122 \xB1 \u221A7",
      cornerOptions: [
        { cols: 1, rows: 1, value: 1, isCorrect: false },
        { cols: 2, rows: 2, value: 4, isCorrect: true },
        { cols: 3, rows: 2, value: 6, isCorrect: false },
        { cols: 3, rows: 3, value: 9, isCorrect: false }
      ]
    },
    {
      id: 6,
      roman: "VI",
      name: "Azure Mosaic",
      b: 6,
      c: -7,
      rootsText: "x = 1, x = \u22127",
      cornerOptions: [
        { cols: 2, rows: 2, value: 4, isCorrect: false },
        { cols: 3, rows: 2, value: 6, isCorrect: false },
        { cols: 3, rows: 3, value: 9, isCorrect: true },
        { cols: 4, rows: 4, value: 16, isCorrect: false }
      ]
    },
    {
      id: 7,
      roman: "VII",
      name: "West Colonnade",
      b: -6,
      c: 5,
      rootsText: "x = 5, x = 1",
      cornerOptions: [
        { cols: 2, rows: 2, value: 4, isCorrect: false },
        { cols: 3, rows: 2, value: 6, isCorrect: false },
        { cols: 3, rows: 3, value: 9, isCorrect: true },
        { cols: 4, rows: 4, value: 16, isCorrect: false }
      ]
    },
    {
      id: 8,
      roman: "VIII",
      name: "Grand Rotunda",
      b: -8,
      c: 12,
      rootsText: "x = 6, x = 2",
      cornerOptions: [
        { cols: 4, rows: 2, value: 8, isCorrect: false },
        { cols: 3, rows: 3, value: 9, isCorrect: false },
        { cols: 4, rows: 3, value: 12, isCorrect: false },
        { cols: 4, rows: 4, value: 16, isCorrect: true }
      ]
    }
  ];
  function formatSignedTerm(value, suffix = "") {
    const abs = Math.abs(value);
    const sign = value >= 0 ? "+" : "\u2212";
    return `${sign} ${abs}${suffix}`;
  }
  function formatNumber(value) {
    return value < 0 ? `\u2212${Math.abs(value)}` : `${value}`;
  }
  function formatStandardEquationPlain(level) {
    const bPart = formatSignedTerm(level.b, "x");
    const cPart = formatSignedTerm(level.c);
    return `x\xB2 ${bPart} ${cPart} = 0`;
  }
  function getLevelMath(level) {
    const halfB = level.b / 2;
    const absHalfB = Math.abs(halfB);
    const corner = halfB * halfB;
    const rhsInitial = -level.c;
    const rhsComplete = rhsInitial + corner;
    const bSign = level.b >= 0 ? "+" : "\u2212";
    const vertexX = -halfB;
    const vertexY = -rhsComplete;
    return {
      halfB,
      absHalfB,
      corner,
      rhsInitial,
      rhsComplete,
      bSign,
      vertexX,
      vertexY,
      vertexFormEq: `(x ${bSign} ${absHalfB})\xB2 = ${formatNumber(rhsComplete)}`,
      vertexCoords: `(${formatNumber(vertexX)}, ${formatNumber(vertexY)})`
    };
  }
  function formatEquationHTML(level, phase) {
    const m = getLevelMath(level);
    const bClass = level.b >= 0 ? "eq-sandstone" : "eq-slate";
    const bPart = `<span class="${bClass}">${formatSignedTerm(level.b, "x")}</span>`;
    const x2 = `<span class="eq-terracotta">x\xB2</span>`;
    const rhsInit = formatNumber(m.rhsInitial);
    if (phase === "split") {
      return {
        stage: "Isolate",
        html: `${x2} ${bPart} = ${rhsInit}`
      };
    }
    if (phase === "place_halves") {
      const halfTerm = `<span class="${bClass}">${m.bSign} ${m.absHalfB}x</span>`;
      return {
        stage: "Split b/2",
        html: `${x2} ${halfTerm} ${halfTerm} = ${rhsInit}`
      };
    }
    if (phase === "place_corner") {
      return {
        stage: "Complete",
        html: `${x2} ${bPart} <span class="eq-turquoise">+ \u25A1</span> = ${rhsInit} <span class="eq-turquoise">+ \u25A1</span>`
      };
    }
    return {
      stage: "Vertex Form",
      html: `<span class="eq-gold">${m.vertexFormEq}</span>`
    };
  }
  function getPhaseInstruction(level, phase, isCoarse) {
    const verb = isCoarse ? "Tap" : "Click";
    const dragVerb = isCoarse ? "Drag or tap" : "Drag or click";
    const m = getLevelMath(level);
    const absB = Math.abs(level.b);
    switch (phase) {
      case "split":
        return `Step 1: ${verb} the ${level.b >= 0 ? "" : "\u2212"}${absB}x stone block to split it into two equal ${m.bSign === "\u2212" ? "\u2212" : ""}${m.absHalfB}x halves.`;
      case "place_halves":
        return `Step 2: ${dragVerb} both ${m.bSign === "\u2212" ? "\u2212" : ""}${m.absHalfB}x halves onto the glowing right & bottom edges of x\xB2.`;
      case "place_corner":
        return `Step 3: ${dragVerb} the exact (${m.absHalfB}\xD7${m.absHalfB}) turquoise corner stone from the quarry to complete the square.`;
      case "complete":
        return `Courtyard ${level.roman} complete! Adding +${m.corner} to both pans reveals ${m.vertexFormEq}.`;
    }
  }
  function getPhaseHint(level, phase) {
    const m = getLevelMath(level);
    switch (phase) {
      case "split":
        return `We move ${formatNumber(level.c)} to the right pan so x\xB2 ${formatSignedTerm(level.b, "x")} = ${formatNumber(m.rhsInitial)}. To make a symmetric square, divide b = ${formatNumber(level.b)} by 2 to get ${formatNumber(m.halfB)} on each side.`;
      case "place_halves":
        return `Place one ${formatNumber(m.halfB)}x half vertically along the right side of x\xB2 and rotate the second ${formatNumber(m.halfB)}x half horizontally along the bottom side.`;
      case "place_corner":
        return `Look at the missing bottom-right corner: it measures ${m.absHalfB} wide by ${m.absHalfB} tall. Compute (b/2)\xB2 = (${formatNumber(m.halfB)})\xB2 = ${m.corner} turquoise unit tiles!`;
      case "complete":
        return `Both sides of the scale gained +${m.corner}: x\xB2 ${formatSignedTerm(level.b, "x")} + ${m.corner} factors into ${m.vertexFormEq}. Taking the square root gives ${level.rootsText}.`;
    }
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
  var CourtyardAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "courtyard_square_mason_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_mediterranean.mp3",
        place: "assets/audio/stone_place.wav",
        split: "assets/audio/stone_split.wav",
        shatter: "assets/audio/stone_shatter.wav",
        complete: "assets/audio/level_complete.wav",
        click: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var audio = new CourtyardAudio();

  // src/scenes/CourtyardScene.ts
  var X2_OPAQUE_RATIO = 384 / 512;
  var STRIP_W_RATIO = 179 / 256;
  var STRIP_H_RATIO = 383 / 512;
  var UNIT_OPAQUE_RATIO = 248 / 256;
  var CourtyardScene = class extends import_phaser.default.Scene {
    hooks;
    levelIndex = 0;
    phase = "split";
    mistakes = 0;
    isPlaying = false;
    isTransitioning = false;
    bgImage;
    sunMotes = [];
    boardLayer;
    scaleLayer;
    quarryLayer;
    fxLayer;
    layout;
    unsplitBlock = null;
    chiselBadge = null;
    rightSlotGuide = null;
    bottomSlotGuide = null;
    cornerGuide = null;
    halfPieces = [];
    quarryPieces = [];
    completedCorner = null;
    completionGlow = null;
    bracketGraphics = null;
    bracketLabels = [];
    // Balance scale parts
    scaleBeamContainer = null;
    leftPanContainer = null;
    rightPanContainer = null;
    leftPanText = null;
    rightPanText = null;
    rightPanBonusContainer = null;
    leftPanBonusContainer = null;
    currentBeamAngle = 0;
    resizeHandler = null;
    constructor(hooks) {
      super({ key: "CourtyardScene" });
      this.hooks = hooks;
    }
    preload() {
      this.load.image("courtyard_bg", "assets/backgrounds/courtyard_bg.png");
      this.load.image("tile_x2", "assets/sprites/tile_x2.png");
      this.load.image("tile_x_strip", "assets/sprites/tile_x_strip.png");
      this.load.image("tile_x_strip_neg", "assets/sprites/tile_x_strip_neg.png");
      this.load.image("tile_unit_turquoise", "assets/sprites/tile_unit_turquoise.png");
      this.load.image("balance_pedestal", "assets/sprites/balance_pedestal.png");
      this.load.image("mason_chisel", "assets/sprites/mason_chisel.png");
    }
    create() {
      this.isTransitioning = false;
      this.sunMotes = [];
      this.halfPieces = [];
      this.quarryPieces = [];
      this.bracketLabels = [];
      this.bgImage = this.add.image(0, 0, "courtyard_bg").setOrigin(0.5);
      this.createSunMotes();
      this.boardLayer = this.add.container(0, 0);
      this.scaleLayer = this.add.container(0, 0);
      this.quarryLayer = this.add.container(0, 0);
      this.fxLayer = this.add.container(0, 0);
      this.updateBackgroundFit(this.scale.width, this.scale.height);
      this.loadLevel(this.levelIndex, false);
      this.resizeHandler = (gameSize) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.updateBackgroundFit(gameSize.width, gameSize.height);
        this.rebuildCurrentVisuals();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
      });
      this.hooks.onReady();
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.sunMotes) {
        m.phase += dt * 1.4;
        m.sprite.x += m.vx * dt;
        m.sprite.y += m.vy * dt;
        m.sprite.setAlpha(m.baseAlpha * (0.55 + 0.45 * Math.sin(m.phase)));
        if (m.sprite.y < -20) m.sprite.y = h + 20;
        if (m.sprite.x > w + 20) m.sprite.x = -20;
        if (m.sprite.x < -20) m.sprite.x = w + 20;
      }
      if (this.chiselBadge && this.phase === "split") {
        const bob = Math.sin(this.time.now * 55e-4) * 5;
        this.chiselBadge.y = this.chiselBadge.getData("baseY") + bob;
      }
    }
    startPlaying(levelIdx) {
      this.isPlaying = true;
      if (typeof levelIdx === "number") {
        this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
      }
      this.loadLevel(this.levelIndex, true);
    }
    getPhase() {
      return this.phase;
    }
    getLevelIndex() {
      return this.levelIndex;
    }
    getMistakes() {
      return this.mistakes;
    }
    getFocalPoint() {
      return this.layout ? { x: Math.round(this.layout.x2CenterX), y: Math.round(this.layout.x2CenterY) } : { x: 0, y: 0 };
    }
    loadLevel(index, notify = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.phase = "split";
      this.mistakes = 0;
      this.isTransitioning = false;
      this.rebuildCurrentVisuals();
      if (notify) {
        this.hooks.onPhaseChange(this.levelIndex, this.phase);
      }
    }
    resetLevel() {
      this.loadLevel(this.levelIndex, true);
    }
    /** Deterministic helper for keyboard / automated test progression */
    performNextStep() {
      if (!this.isPlaying || this.isTransitioning) return;
      if (this.phase === "split") {
        this.triggerSplit();
      } else if (this.phase === "place_halves") {
        const next = this.halfPieces.find((p) => p.placedSlot === null);
        if (next) {
          const slot = this.halfPieces.some((p) => p.placedSlot === "right") ? "bottom" : "right";
          this.snapHalfToSlot(next, slot);
        }
      } else if (this.phase === "place_corner") {
        const correct = this.quarryPieces.find((q) => q.option.isCorrect && !q.locked);
        if (correct) {
          this.attemptCornerDrop(correct);
        }
      }
    }
    createSunMotes() {
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 20; i++) {
        const radius = import_phaser.default.Math.FloatBetween(1.8, 4.2);
        const mote = this.add.circle(
          import_phaser.default.Math.Between(0, w),
          import_phaser.default.Math.Between(0, h),
          radius,
          16773826,
          0.35
        );
        mote.setDepth(2);
        this.sunMotes.push({
          sprite: mote,
          vx: import_phaser.default.Math.FloatBetween(-6, 10),
          vy: import_phaser.default.Math.FloatBetween(-14, -5),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.18, 0.45),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
    }
    updateBackgroundFit(w, h) {
      if (!this.bgImage) return;
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      const scale = Math.max(scaleX, scaleY);
      this.bgImage.setScale(scale);
    }
    computeLayout(level) {
      const w = this.scale.width;
      const h = this.scale.height;
      const isPortrait = w < h * 1.02;
      const absHalfB = Math.abs(level.b) / 2;
      const topSafe = h < 460 ? 94 : 120;
      const bottomSafe = h < 460 ? 22 : 34;
      const availH = Math.max(200, h - topSafe - bottomSafe);
      if (!isPortrait) {
        const leftAreaW = w * 0.56;
        const patioMaxSide2 = Math.min(leftAreaW - 88, availH - 72);
        const unitSize2 = import_phaser.default.Math.Clamp(patioMaxSide2 / (4.6 + absHalfB), 18, 46);
        const xSlabSize2 = unitSize2 * 4.6;
        const totalSquare2 = xSlabSize2 + absHalfB * unitSize2;
        const patioOriginX2 = Math.max(54, (leftAreaW - totalSquare2) / 2 + 16);
        const patioOriginY2 = topSafe + Math.max(28, (availH - totalSquare2) / 2 + 8);
        const x2CenterX2 = patioOriginX2 + xSlabSize2 / 2;
        const x2CenterY2 = patioOriginY2 + xSlabSize2 / 2;
        const halfThick2 = absHalfB * unitSize2;
        const rightColX = w * 0.765;
        const rightColW = Math.min(w * 0.4, 440);
        const scaleY = topSafe + availH * 0.25;
        const quarryY = topSafe + availH * 0.72;
        const quarryH = Math.min(availH * 0.48, 260);
        return {
          width: w,
          height: h,
          isPortrait: false,
          xSlabSize: xSlabSize2,
          unitSize: unitSize2,
          x2CenterX: x2CenterX2,
          x2CenterY: x2CenterY2,
          rightSlotX: patioOriginX2 + xSlabSize2 + halfThick2 / 2,
          rightSlotY: x2CenterY2,
          bottomSlotX: x2CenterX2,
          bottomSlotY: patioOriginY2 + xSlabSize2 + halfThick2 / 2,
          cornerCenterX: patioOriginX2 + xSlabSize2 + halfThick2 / 2,
          cornerCenterY: patioOriginY2 + xSlabSize2 + halfThick2 / 2,
          scaleX: rightColX,
          scaleY,
          scaleWidth: Math.min(rightColW * 0.78, 280),
          quarryX: rightColX,
          quarryY,
          quarryW: rightColW,
          quarryH
        };
      }
      const patioMaxSide = Math.min(w - 64, availH * 0.48);
      const unitSize = import_phaser.default.Math.Clamp(patioMaxSide / (4.6 + absHalfB), 14, 34);
      const xSlabSize = unitSize * 4.6;
      const totalSquare = xSlabSize + absHalfB * unitSize;
      const patioOriginX = (w - totalSquare) / 2;
      const patioOriginY = topSafe + 22;
      const x2CenterX = patioOriginX + xSlabSize / 2;
      const x2CenterY = patioOriginY + xSlabSize / 2;
      const halfThick = absHalfB * unitSize;
      const lowerStartY = patioOriginY + totalSquare + 26;
      const lowerH = Math.max(150, h - bottomSafe - lowerStartY);
      return {
        width: w,
        height: h,
        isPortrait: true,
        xSlabSize,
        unitSize,
        x2CenterX,
        x2CenterY,
        rightSlotX: patioOriginX + xSlabSize + halfThick / 2,
        rightSlotY: x2CenterY,
        bottomSlotX: x2CenterX,
        bottomSlotY: patioOriginY + xSlabSize + halfThick / 2,
        cornerCenterX: patioOriginX + xSlabSize + halfThick / 2,
        cornerCenterY: patioOriginY + xSlabSize + halfThick / 2,
        scaleX: w * 0.5,
        scaleY: lowerStartY + lowerH * 0.28,
        scaleWidth: Math.min(w * 0.68, 240),
        quarryX: w * 0.5,
        quarryY: lowerStartY + lowerH * 0.74,
        quarryW: Math.min(w - 28, 360),
        quarryH: Math.min(lowerH * 0.46, 170)
      };
    }
    clearAllLayers() {
      this.tweens.killAll();
      this.boardLayer.removeAll(true);
      this.scaleLayer.removeAll(true);
      this.quarryLayer.removeAll(true);
      this.fxLayer.removeAll(true);
      this.unsplitBlock = null;
      this.chiselBadge = null;
      this.rightSlotGuide = null;
      this.bottomSlotGuide = null;
      this.cornerGuide = null;
      this.halfPieces = [];
      this.quarryPieces = [];
      this.completedCorner = null;
      this.completionGlow = null;
      this.bracketGraphics = null;
      this.bracketLabels = [];
      this.scaleBeamContainer = null;
      this.leftPanContainer = null;
      this.rightPanContainer = null;
      this.leftPanText = null;
      this.rightPanText = null;
      this.leftPanBonusContainer = null;
      this.rightPanBonusContainer = null;
    }
    rebuildCurrentVisuals() {
      const placedA = this.halfPieces.find((p) => p.id === "A")?.placedSlot ?? null;
      const placedB = this.halfPieces.find((p) => p.id === "B")?.placedSlot ?? null;
      this.clearAllLayers();
      const level = LEVELS[this.levelIndex];
      this.layout = this.computeLayout(level);
      this.buildPatioFoundation(level);
      this.buildX2Slab();
      this.buildBalanceScale(level);
      if (this.phase === "split") {
        this.buildUnsplitBxBlock(level);
        this.buildQuarryPanel(level, false);
      } else if (this.phase === "place_halves") {
        this.buildSlotGuides(level);
        this.buildSplitHalves(level, placedA, placedB);
        this.buildQuarryPanel(level, false);
      } else if (this.phase === "place_corner") {
        this.buildSlotGuides(level);
        this.buildSplitHalves(level, "right", "bottom");
        this.buildCornerTargetGuide(level);
        this.buildQuarryPanel(level, true);
      } else {
        this.buildSplitHalves(level, "right", "bottom");
        this.buildCompletedCorner(level, false);
        this.buildQuarryPanel(level, false);
        this.showCompletionGlow(level, false);
        this.updateScaleForCompletion(level, false);
      }
    }
    buildPatioFoundation(level) {
      const L = this.layout;
      const absHalfB = Math.abs(level.b) / 2;
      const totalSide = L.xSlabSize + absHalfB * L.unitSize;
      const left = L.x2CenterX - L.xSlabSize / 2;
      const top = L.x2CenterY - L.xSlabSize / 2;
      const pad = 22;
      const mat = this.add.graphics();
      mat.fillStyle(4928798, 0.16);
      mat.fillRoundedRect(left - pad + 4, top - pad + 6, totalSide + pad * 2, totalSide + pad * 2, 16);
      mat.fillStyle(16050901, 0.82);
      mat.fillRoundedRect(left - pad, top - pad, totalSide + pad * 2, totalSide + pad * 2, 16);
      mat.lineStyle(2.5, 12886642, 0.9);
      mat.strokeRoundedRect(left - pad, top - pad, totalSide + pad * 2, totalSide + pad * 2, 16);
      this.boardLayer.add(mat);
      const guide = this.add.graphics();
      guide.lineStyle(1.5, 11898458, 0.45);
      guide.strokeRect(left, top, totalSide, totalSide);
      this.boardLayer.add(guide);
      const xTopLabel = this.add.text(L.x2CenterX, top - 13, "x", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#8f3818"
      }).setOrigin(0.5);
      const xLeftLabel = this.add.text(left - 13, L.x2CenterY, "x", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#8f3818"
      }).setOrigin(0.5);
      this.boardLayer.add([xTopLabel, xLeftLabel]);
    }
    buildX2Slab() {
      const L = this.layout;
      const container = this.add.container(L.x2CenterX, L.x2CenterY);
      const shadow = this.add.rectangle(4, 5, L.xSlabSize, L.xSlabSize, 3875344, 0.25);
      const sprite = this.add.image(0, 0, "tile_x2");
      sprite.setDisplaySize(L.xSlabSize / X2_OPAQUE_RATIO, L.xSlabSize / X2_OPAQUE_RATIO);
      const label = this.add.text(0, 0, "x\xB2", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${Math.round(L.xSlabSize * 0.28)}px`,
        fontStyle: "bold",
        color: "#fff6e8",
        stroke: "#6c240d",
        strokeThickness: 5
      }).setOrigin(0.5);
      container.add([shadow, sprite, label]);
      this.boardLayer.add(container);
    }
    createStripGroupContainer(count, isNegative, labelStr) {
      const L = this.layout;
      const totalW = count * L.unitSize;
      const totalH = L.xSlabSize;
      const container = this.add.container(0, 0);
      const shadow = this.add.rectangle(3, 4, totalW, totalH, 3679250, 0.22);
      container.add(shadow);
      const texKey = isNegative ? "tile_x_strip_neg" : "tile_x_strip";
      for (let i = 0; i < count; i++) {
        const sx = -totalW / 2 + L.unitSize * (i + 0.5);
        const strip = this.add.image(sx, 0, texKey);
        strip.setDisplaySize(L.unitSize / STRIP_W_RATIO, totalH / STRIP_H_RATIO);
        container.add(strip);
      }
      const strokeColor = isNegative ? "#223344" : "#6c440a";
      const label = this.add.text(0, 0, labelStr, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${Math.max(16, Math.round(L.unitSize * 0.72))}px`,
        fontStyle: "bold",
        color: "#fffaf0",
        stroke: strokeColor,
        strokeThickness: 4
      }).setOrigin(0.5);
      label.setName("stripLabel");
      container.add(label);
      return container;
    }
    buildUnsplitBxBlock(level) {
      const L = this.layout;
      const absB = Math.abs(level.b);
      const isNeg = level.b < 0;
      const totalW = absB * L.unitSize;
      const totalH = L.xSlabSize;
      const idealX = L.x2CenterX + L.xSlabSize / 2 + totalW / 2 + 24;
      const maxAllowedX = L.isPortrait ? L.width - totalW / 2 - 18 : L.width * 0.54 - totalW / 2;
      const blockX = Math.min(idealX, maxAllowedX);
      const blockY = L.x2CenterY;
      const labelStr = `${isNeg ? "\u2212" : ""}${absB}x`;
      const block = this.createStripGroupContainer(absB, isNeg, labelStr);
      block.setPosition(blockX, blockY);
      const cutLine = this.add.graphics();
      cutLine.lineStyle(3, 16773286, 0.95);
      const dashLen = 8;
      const gapLen = 6;
      for (let y = -totalH / 2 - 6; y < totalH / 2 + 6; y += dashLen + gapLen) {
        cutLine.beginPath();
        cutLine.moveTo(0, y);
        cutLine.lineTo(0, Math.min(y + dashLen, totalH / 2 + 6));
        cutLine.strokePath();
      }
      block.add(cutLine);
      const hitW = Math.max(totalW + 24, 68);
      const hitH = Math.max(totalH + 24, 68);
      block.setSize(hitW, hitH);
      block.setInteractive({ useHandCursor: true });
      block.on("pointerdown", () => {
        if (!this.isPlaying || this.phase !== "split" || this.isTransitioning) return;
        this.triggerSplit();
      });
      block.on("pointerover", () => {
        if (this.phase === "split") this.tweens.add({ targets: block, scale: 1.03, duration: 120 });
      });
      block.on("pointerout", () => {
        if (this.phase === "split") this.tweens.add({ targets: block, scale: 1, duration: 120 });
      });
      this.boardLayer.add(block);
      this.unsplitBlock = block;
      const badgeY = blockY - totalH / 2 - 28;
      const badge = this.add.container(blockX, badgeY);
      badge.setData("baseY", badgeY);
      const pill = this.add.graphics();
      pill.fillStyle(3088404, 0.9);
      pill.fillRoundedRect(-52, -18, 104, 36, 18);
      pill.lineStyle(2, 16108637, 0.95);
      pill.strokeRoundedRect(-52, -18, 104, 36, 18);
      const chiselIcon = this.add.image(-28, 0, "mason_chisel").setDisplaySize(26, 26);
      const splitText = this.add.text(12, 0, "SPLIT", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fde9a7"
      }).setOrigin(0.5);
      badge.add([pill, chiselIcon, splitText]);
      badge.setSize(112, 44);
      badge.setInteractive({ useHandCursor: true });
      badge.on("pointerdown", () => {
        if (!this.isPlaying || this.phase !== "split" || this.isTransitioning) return;
        this.triggerSplit();
      });
      this.boardLayer.add(badge);
      this.chiselBadge = badge;
    }
    triggerSplit() {
      if (this.phase !== "split" || this.isTransitioning || !this.unsplitBlock) return;
      this.isTransitioning = true;
      audio.playSfx("split");
      this.cameras.main.shake(90, 28e-4);
      const bx = this.unsplitBlock.x;
      const by = this.unsplitBlock.y;
      this.spawnStoneDust(bx, by, 14, 15586203);
      this.unsplitBlock.destroy();
      this.unsplitBlock = null;
      if (this.chiselBadge) {
        this.chiselBadge.destroy();
        this.chiselBadge = null;
      }
      const level = LEVELS[this.levelIndex];
      this.phase = "place_halves";
      this.buildSlotGuides(level);
      this.buildSplitHalves(level, null, null, { startX: bx, startY: by });
      this.time.delayedCall(260, () => {
        this.isTransitioning = false;
        this.hooks.onPhaseChange(this.levelIndex, this.phase);
      });
    }
    buildSlotGuides(level) {
      const L = this.layout;
      const absHalfB = Math.abs(level.b) / 2;
      const halfThick = absHalfB * L.unitSize;
      const signStr = level.b >= 0 ? `+${absHalfB}x` : `\u2212${absHalfB}x`;
      const makeGuide = (x, y, w, h, slot) => {
        const c = this.add.container(x, y);
        const g = this.add.graphics();
        g.fillStyle(16108637, 0.16);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
        g.lineStyle(2.5, 13933382, 0.85);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
        const txt = this.add.text(0, 0, signStr, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#7a5216"
        }).setOrigin(0.5);
        c.add([g, txt]);
        c.setSize(Math.max(w, 48), Math.max(h, 48));
        c.setInteractive({ useHandCursor: true });
        c.on("pointerdown", () => {
          if (!this.isPlaying || this.phase !== "place_halves") return;
          const alreadyFilled = this.halfPieces.some((p) => p.placedSlot === slot);
          if (alreadyFilled) return;
          const freePiece = this.halfPieces.find((p) => p.placedSlot === null);
          if (freePiece) {
            this.snapHalfToSlot(freePiece, slot);
          }
        });
        this.boardLayer.add(c);
        return c;
      };
      this.rightSlotGuide = makeGuide(L.rightSlotX, L.rightSlotY, halfThick, L.xSlabSize, "right");
      this.bottomSlotGuide = makeGuide(L.bottomSlotX, L.bottomSlotY, L.xSlabSize, halfThick, "bottom");
    }
    buildSplitHalves(level, placedA, placedB, animateFrom) {
      const L = this.layout;
      const absHalfB = Math.abs(level.b) / 2;
      const isNeg = level.b < 0;
      const halfThick = absHalfB * L.unitSize;
      const labelStr = `${isNeg ? "\u2212" : ""}${absHalfB}x`;
      const stagingA = {
        x: Math.min(L.rightSlotX + halfThick * 0.55 + 24, L.isPortrait ? L.width - halfThick / 2 - 14 : L.width * 0.54 - halfThick / 2),
        y: L.x2CenterY - 12
      };
      const stagingB = {
        x: L.bottomSlotX + 18,
        y: L.bottomSlotY + halfThick * 0.55 + 20
      };
      const specs = [
        { id: "A", homeX: stagingA.x, homeY: stagingA.y, placedSlot: placedA, initialAngle: 0 },
        { id: "B", homeX: stagingB.x, homeY: stagingB.y, placedSlot: placedB, initialAngle: 90 }
      ];
      this.halfPieces = [];
      for (const s of specs) {
        const container = this.createStripGroupContainer(absHalfB, isNeg, labelStr);
        const hitW = Math.max(halfThick + 18, 54);
        const hitH = Math.max(L.xSlabSize + 10, 54);
        container.setSize(hitW, hitH);
        const piece = {
          id: s.id,
          container,
          homeX: s.homeX,
          homeY: s.homeY,
          placedSlot: s.placedSlot,
          dragStartX: 0,
          dragStartY: 0,
          wasDragged: false
        };
        if (s.placedSlot === "right") {
          container.setPosition(L.rightSlotX, L.rightSlotY);
          container.setAngle(0);
        } else if (s.placedSlot === "bottom") {
          container.setPosition(L.bottomSlotX, L.bottomSlotY);
          container.setAngle(90);
          const lbl = container.getByName("stripLabel");
          if (lbl) lbl.setAngle(-90);
        } else {
          if (animateFrom) {
            container.setPosition(animateFrom.startX, animateFrom.startY);
            container.setAngle(0);
            this.tweens.add({
              targets: container,
              x: s.homeX,
              y: s.homeY,
              angle: s.initialAngle,
              duration: 280,
              ease: "Back.easeOut",
              onUpdate: () => {
                const lbl = container.getByName("stripLabel");
                if (lbl) lbl.setAngle(-container.angle);
              }
            });
          } else {
            container.setPosition(s.homeX, s.homeY);
            container.setAngle(s.initialAngle);
            const lbl = container.getByName("stripLabel");
            if (lbl) lbl.setAngle(-s.initialAngle);
          }
          container.setInteractive({ draggable: true, useHandCursor: true });
          this.input.setDraggable(container);
          container.on("pointerdown", (pointer) => {
            if (!this.isPlaying || this.phase !== "place_halves" || piece.placedSlot) return;
            piece.dragStartX = pointer.x;
            piece.dragStartY = pointer.y;
            piece.wasDragged = false;
            this.boardLayer.bringToTop(container);
          });
          container.on("drag", (pointer, dragX, dragY) => {
            if (!this.isPlaying || this.phase !== "place_halves" || piece.placedSlot) return;
            if (import_phaser.default.Math.Distance.Between(piece.dragStartX, piece.dragStartY, pointer.x, pointer.y) > 8) {
              piece.wasDragged = true;
            }
            container.setPosition(dragX, dragY);
            const distR = import_phaser.default.Math.Distance.Between(dragX, dragY, L.rightSlotX, L.rightSlotY);
            const distB = import_phaser.default.Math.Distance.Between(dragX, dragY, L.bottomSlotX, L.bottomSlotY);
            const targetAngle = distB < distR ? 90 : 0;
            container.setAngle(import_phaser.default.Math.Linear(container.angle, targetAngle, 0.25));
            const lbl = container.getByName("stripLabel");
            if (lbl) lbl.setAngle(-container.angle);
          });
          container.on("pointerup", () => {
            if (!this.isPlaying || this.phase !== "place_halves" || piece.placedSlot) return;
            if (!piece.wasDragged) {
              const rightTaken = this.halfPieces.some((p) => p.placedSlot === "right");
              const bottomTaken = this.halfPieces.some((p) => p.placedSlot === "bottom");
              const preferred = s.id === "A" ? !rightTaken ? "right" : "bottom" : !bottomTaken ? "bottom" : "right";
              this.snapHalfToSlot(piece, preferred);
              return;
            }
            const distR = import_phaser.default.Math.Distance.Between(container.x, container.y, L.rightSlotX, L.rightSlotY);
            const distB = import_phaser.default.Math.Distance.Between(container.x, container.y, L.bottomSlotX, L.bottomSlotY);
            const snapRadius = Math.max(L.xSlabSize * 0.65, 85);
            const rightFree = !this.halfPieces.some((p) => p.placedSlot === "right");
            const bottomFree = !this.halfPieces.some((p) => p.placedSlot === "bottom");
            if (distR <= distB && distR < snapRadius && rightFree) {
              this.snapHalfToSlot(piece, "right");
            } else if (distB < snapRadius && bottomFree) {
              this.snapHalfToSlot(piece, "bottom");
            } else if (distR < snapRadius && rightFree) {
              this.snapHalfToSlot(piece, "right");
            } else {
              this.tweens.add({
                targets: container,
                x: piece.homeX,
                y: piece.homeY,
                angle: s.initialAngle,
                duration: 200,
                ease: "Cubic.easeOut",
                onUpdate: () => {
                  const lbl = container.getByName("stripLabel");
                  if (lbl) lbl.setAngle(-container.angle);
                }
              });
            }
          });
        }
        this.boardLayer.add(container);
        this.halfPieces.push(piece);
      }
      if (placedA === "right" || placedB === "right") {
        this.addHalfEdgeLabel(level, "right");
      }
      if (placedA === "bottom" || placedB === "bottom") {
        this.addHalfEdgeLabel(level, "bottom");
      }
    }
    addHalfEdgeLabel(level, slot) {
      const L = this.layout;
      const m = getLevelMath(level);
      const labelText = `${m.bSign}${m.absHalfB}`;
      const color = level.b >= 0 ? "#8f5d11" : "#355068";
      const top = L.x2CenterY - L.xSlabSize / 2;
      const left = L.x2CenterX - L.xSlabSize / 2;
      const lbl = slot === "right" ? this.add.text(L.rightSlotX, top - 13, labelText, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        fontStyle: "bold",
        color
      }) : this.add.text(left - 15, L.bottomSlotY, labelText, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        fontStyle: "bold",
        color
      });
      lbl.setOrigin(0.5);
      this.boardLayer.add(lbl);
    }
    snapHalfToSlot(piece, slot) {
      const L = this.layout;
      piece.placedSlot = slot;
      piece.container.disableInteractive();
      const targetX = slot === "right" ? L.rightSlotX : L.bottomSlotX;
      const targetY = slot === "right" ? L.rightSlotY : L.bottomSlotY;
      const targetAngle = slot === "right" ? 0 : 90;
      if (slot === "right" && this.rightSlotGuide) {
        this.rightSlotGuide.setVisible(false);
      }
      if (slot === "bottom" && this.bottomSlotGuide) {
        this.bottomSlotGuide.setVisible(false);
      }
      audio.playSfx("place");
      this.tweens.add({
        targets: piece.container,
        x: targetX,
        y: targetY,
        angle: targetAngle,
        duration: 220,
        ease: "Back.easeOut",
        onUpdate: () => {
          const lbl = piece.container.getByName("stripLabel");
          if (lbl) lbl.setAngle(-piece.container.angle);
        },
        onComplete: () => {
          const level = LEVELS[this.levelIndex];
          this.spawnStoneDust(targetX, targetY, 10, 15389858);
          this.addHalfEdgeLabel(level, slot);
          const allPlaced = this.halfPieces.every((p) => p.placedSlot !== null);
          if (allPlaced && this.phase === "place_halves") {
            this.phase = "place_corner";
            this.buildCornerTargetGuide(level);
            this.buildQuarryPanel(level, true);
            this.hooks.onPhaseChange(this.levelIndex, this.phase);
          }
        }
      });
    }
    buildCornerTargetGuide(level) {
      if (this.cornerGuide) {
        this.cornerGuide.destroy();
        this.cornerGuide = null;
      }
      const L = this.layout;
      const absHalfB = Math.abs(level.b) / 2;
      const side = absHalfB * L.unitSize;
      const c = this.add.container(L.cornerCenterX, L.cornerCenterY);
      const g = this.add.graphics();
      g.fillStyle(1478553, 0.14);
      g.fillRoundedRect(-side / 2, -side / 2, side, side, 6);
      g.lineStyle(3, 1478553, 0.9);
      g.strokeRoundedRect(-side / 2, -side / 2, side, side, 6);
      const qMark = this.add.text(0, 0, `${absHalfB}\xD7${absHalfB}
?`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${Math.max(14, Math.round(side * 0.26))}px`,
        fontStyle: "bold",
        color: "#0e6b73",
        align: "center"
      }).setOrigin(0.5);
      c.add([g, qMark]);
      this.boardLayer.add(c);
      this.cornerGuide = c;
      this.tweens.add({
        targets: c,
        alpha: 0.62,
        duration: 750,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }
    buildQuarryPanel(level, interactive) {
      this.quarryLayer.removeAll(true);
      this.quarryPieces = [];
      const L = this.layout;
      const tray = this.add.graphics();
      tray.fillStyle(4074006, 0.22);
      tray.fillRoundedRect(L.quarryX - L.quarryW / 2 + 3, L.quarryY - L.quarryH / 2 + 5, L.quarryW, L.quarryH, 16);
      tray.fillStyle(16314591, 0.92);
      tray.fillRoundedRect(L.quarryX - L.quarryW / 2, L.quarryY - L.quarryH / 2, L.quarryW, L.quarryH, 16);
      tray.lineStyle(2.5, interactive ? 1478553 : 13215349, 0.95);
      tray.strokeRoundedRect(L.quarryX - L.quarryW / 2, L.quarryY - L.quarryH / 2, L.quarryW, L.quarryH, 16);
      this.quarryLayer.add(tray);
      const titleText = interactive ? "CORNER STONE QUARRY \u2014 Pick (b/2)\xB2" : this.phase === "complete" ? "SQUARE COMPLETED" : "CORNER STONE QUARRY (Place halves first)";
      const header = this.add.text(L.quarryX, L.quarryY - L.quarryH / 2 + 17, titleText, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: L.isPortrait ? "11px" : "12px",
        fontStyle: "bold",
        color: interactive ? "#0e6b73" : "#7a5d3e"
      }).setOrigin(0.5);
      this.quarryLayer.add(header);
      const cols = 2;
      const rows = 2;
      const innerTop = L.quarryY - L.quarryH / 2 + 32;
      const innerH = L.quarryH - 40;
      const cellW = (L.quarryW - 24) / cols;
      const cellH = innerH / rows;
      level.cornerOptions.forEach((opt, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = L.quarryX - L.quarryW / 2 + 12 + cellW * (col + 0.5);
        const cy = innerTop + cellH * (row + 0.5);
        const card = this.add.container(cx, cy);
        const cardW = cellW - 10;
        const cardH = cellH - 8;
        const bg = this.add.graphics();
        bg.fillStyle(interactive ? 16777215 : 15721938, interactive ? 0.85 : 0.6);
        bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
        bg.lineStyle(1.8, interactive ? 7583677 : 13876892, 0.9);
        bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
        card.add(bg);
        const maxGridW = cardW * 0.48;
        const maxGridH = cardH - 14;
        const tilePx = Math.min(maxGridW / opt.cols, maxGridH / opt.rows, 22);
        const gridW = tilePx * opt.cols;
        const gridH = tilePx * opt.rows;
        const gridOffsetX = -cardW * 0.2;
        for (let r = 0; r < opt.rows; r++) {
          for (let c = 0; c < opt.cols; c++) {
            const tx = gridOffsetX - gridW / 2 + tilePx * (c + 0.5);
            const ty = -gridH / 2 + tilePx * (r + 0.5);
            const tile = this.add.image(tx, ty, "tile_unit_turquoise");
            tile.setDisplaySize(tilePx / UNIT_OPAQUE_RATIO, tilePx / UNIT_OPAQUE_RATIO);
            if (!interactive) tile.setAlpha(0.5);
            card.add(tile);
          }
        }
        const textX = cardW * 0.22;
        const valText = this.add.text(textX, -8, `+${opt.value}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: L.isPortrait ? "19px" : "22px",
          fontStyle: "bold",
          color: interactive ? "#0e6b73" : "#7b6c5a"
        }).setOrigin(0.5);
        const dimText = this.add.text(textX, 13, `${opt.cols} \xD7 ${opt.rows}`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#664c35"
        }).setOrigin(0.5);
        card.add([valText, dimText]);
        card.setSize(Math.max(cardW, 48), Math.max(cardH, 48));
        const qp = {
          option: opt,
          container: card,
          homeX: cx,
          homeY: cy,
          dragStartX: 0,
          dragStartY: 0,
          wasDragged: false,
          locked: false
        };
        if (interactive) {
          card.setInteractive({ draggable: true, useHandCursor: true });
          this.input.setDraggable(card);
          card.on("pointerdown", (pointer) => {
            if (!this.isPlaying || this.phase !== "place_corner" || qp.locked) return;
            qp.dragStartX = pointer.x;
            qp.dragStartY = pointer.y;
            qp.wasDragged = false;
            this.quarryLayer.bringToTop(card);
          });
          card.on("drag", (pointer, dragX, dragY) => {
            if (!this.isPlaying || this.phase !== "place_corner" || qp.locked) return;
            if (import_phaser.default.Math.Distance.Between(qp.dragStartX, qp.dragStartY, pointer.x, pointer.y) > 8) {
              qp.wasDragged = true;
            }
            card.setPosition(dragX, dragY);
          });
          card.on("pointerup", () => {
            if (!this.isPlaying || this.phase !== "place_corner" || qp.locked) return;
            if (!qp.wasDragged) {
              this.attemptCornerDrop(qp);
              return;
            }
            const dist = import_phaser.default.Math.Distance.Between(card.x, card.y, L.cornerCenterX, L.cornerCenterY);
            if (dist < Math.max(L.xSlabSize * 0.75, 110)) {
              this.attemptCornerDrop(qp);
            } else {
              this.tweens.add({
                targets: card,
                x: qp.homeX,
                y: qp.homeY,
                duration: 180,
                ease: "Cubic.easeOut"
              });
            }
          });
        }
        this.quarryLayer.add(card);
        this.quarryPieces.push(qp);
      });
    }
    attemptCornerDrop(qp) {
      if (this.phase !== "place_corner" || this.isTransitioning || qp.locked) return;
      const L = this.layout;
      const level = LEVELS[this.levelIndex];
      const m = getLevelMath(level);
      qp.locked = true;
      this.isTransitioning = true;
      this.tweens.add({
        targets: qp.container,
        x: L.cornerCenterX,
        y: L.cornerCenterY,
        scale: 0.9,
        duration: 210,
        ease: "Cubic.easeInOut",
        onComplete: () => {
          if (qp.option.isCorrect) {
            qp.container.setVisible(false);
            this.completeSquareWithCorner(level);
          } else {
            this.shatterWrongCorner(qp, m.absHalfB, m.corner);
          }
        }
      });
    }
    shatterWrongCorner(qp, needSide, _needTotal) {
      const L = this.layout;
      this.mistakes++;
      audio.playSfx("shatter");
      for (let i = 0; i < 14; i++) {
        const size = import_phaser.default.Math.Between(6, 13);
        const shard = this.add.rectangle(
          L.cornerCenterX + import_phaser.default.Math.Between(-16, 16),
          L.cornerCenterY + import_phaser.default.Math.Between(-16, 16),
          size,
          size * import_phaser.default.Math.FloatBetween(0.6, 1.3),
          i % 3 === 0 ? 16108637 : 2142910
        );
        shard.setAngle(import_phaser.default.Math.Between(0, 360));
        this.fxLayer.add(shard);
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser.default.Math.FloatBetween(45, 125);
        this.tweens.add({
          targets: shard,
          x: shard.x + Math.cos(angle) * dist,
          y: shard.y + Math.sin(angle) * dist + 25,
          angle: shard.angle + import_phaser.default.Math.Between(-240, 240),
          alpha: 0,
          scale: 0.3,
          duration: 560,
          ease: "Cubic.easeOut",
          onComplete: () => shard.destroy()
        });
      }
      const opt = qp.option;
      const reason = opt.cols !== opt.rows ? `${opt.value} (${opt.cols}\xD7${opt.rows}) is a rectangle, not a ${needSide}\xD7${needSide} square!` : opt.value < needSide * needSide ? `+${opt.value} (${opt.cols}\xD7${opt.rows}) is too small for the ${needSide}\xD7${needSide} corner!` : `+${opt.value} (${opt.cols}\xD7${opt.rows}) is too large for the ${needSide}\xD7${needSide} corner!`;
      this.hooks.onMistake(reason);
      qp.container.setAlpha(0);
      qp.container.setPosition(qp.homeX, qp.homeY);
      qp.container.setScale(0.7);
      this.tweens.add({
        targets: qp.container,
        alpha: 1,
        scale: 1,
        duration: 320,
        delay: 240,
        ease: "Back.easeOut",
        onComplete: () => {
          qp.locked = false;
          this.isTransitioning = false;
        }
      });
    }
    completeSquareWithCorner(level) {
      const L = this.layout;
      audio.playSfx("place");
      if (this.cornerGuide) {
        this.cornerGuide.destroy();
        this.cornerGuide = null;
      }
      this.buildCompletedCorner(level, true);
      this.spawnStoneDust(L.cornerCenterX, L.cornerCenterY, 14, 5756126);
      const m = getLevelMath(level);
      const flyStone = this.add.container(L.cornerCenterX, L.cornerCenterY);
      const tile = this.add.image(0, 0, "tile_unit_turquoise").setDisplaySize(34, 34);
      const lbl = this.add.text(0, 0, `+${m.corner}`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#094a50",
        strokeThickness: 4
      }).setOrigin(0.5);
      flyStone.add([tile, lbl]);
      this.fxLayer.add(flyStone);
      const targetPanX = L.scaleX + L.scaleWidth * 0.44;
      const targetPanY = L.scaleY + 26;
      this.tiltScaleBeam(-8, 180);
      this.tweens.add({
        targets: flyStone,
        x: targetPanX,
        y: targetPanY,
        duration: 480,
        ease: "Sine.easeInOut",
        onComplete: () => {
          flyStone.destroy();
          this.phase = "complete";
          this.isTransitioning = false;
          this.updateScaleForCompletion(level, true);
          this.buildQuarryPanel(level, false);
          this.showCompletionGlow(level, true);
          audio.playSfx("complete");
          this.hooks.onPhaseChange(this.levelIndex, this.phase);
          this.hooks.onLevelComplete(this.levelIndex, this.mistakes);
        }
      });
    }
    buildCompletedCorner(level, animate) {
      const L = this.layout;
      const absHalfB = Math.abs(level.b) / 2;
      const side = absHalfB * L.unitSize;
      const c = this.add.container(L.cornerCenterX, L.cornerCenterY);
      const shadow = this.add.rectangle(3, 4, side, side, 1459274, 0.25);
      c.add(shadow);
      for (let r = 0; r < absHalfB; r++) {
        for (let col = 0; col < absHalfB; col++) {
          const tx = -side / 2 + L.unitSize * (col + 0.5);
          const ty = -side / 2 + L.unitSize * (r + 0.5);
          const tile = this.add.image(tx, ty, "tile_unit_turquoise");
          tile.setDisplaySize(L.unitSize / UNIT_OPAQUE_RATIO, L.unitSize / UNIT_OPAQUE_RATIO);
          c.add(tile);
        }
      }
      const total = absHalfB * absHalfB;
      const lbl = this.add.text(0, 0, `+${total}`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${Math.max(16, Math.round(side * 0.34))}px`,
        fontStyle: "bold",
        color: "#fffdf5",
        stroke: "#094c52",
        strokeThickness: 5
      }).setOrigin(0.5);
      c.add(lbl);
      if (animate) {
        c.setScale(0.6);
        this.tweens.add({
          targets: c,
          scale: 1,
          duration: 240,
          ease: "Back.easeOut"
        });
      }
      this.boardLayer.add(c);
      this.completedCorner = c;
    }
    showCompletionGlow(level, animate) {
      const L = this.layout;
      const m = getLevelMath(level);
      const totalSide = L.xSlabSize + m.absHalfB * L.unitSize;
      const left = L.x2CenterX - L.xSlabSize / 2;
      const top = L.x2CenterY - L.xSlabSize / 2;
      if (this.completionGlow) this.completionGlow.destroy();
      const glow = this.add.graphics();
      glow.lineStyle(12, 16240997, 0.32);
      glow.strokeRoundedRect(left - 6, top - 6, totalSide + 12, totalSide + 12, 10);
      glow.lineStyle(4, 16771222, 0.92);
      glow.strokeRoundedRect(left - 2, top - 2, totalSide + 4, totalSide + 4, 8);
      this.boardLayer.add(glow);
      this.completionGlow = glow;
      if (animate) {
        glow.setAlpha(0);
        this.tweens.add({
          targets: glow,
          alpha: 1,
          duration: 420,
          ease: "Sine.easeOut"
        });
        for (let i = 0; i < 24; i++) {
          const sx = left + import_phaser.default.Math.FloatBetween(0, totalSide);
          const sy = top + import_phaser.default.Math.FloatBetween(0, totalSide);
          const star = this.add.circle(sx, sy, import_phaser.default.Math.FloatBetween(2.5, 5.5), 16770688, 0.95);
          this.fxLayer.add(star);
          this.tweens.add({
            targets: star,
            y: sy - import_phaser.default.Math.FloatBetween(26, 70),
            alpha: 0,
            scale: 0.2,
            duration: import_phaser.default.Math.Between(650, 1150),
            delay: import_phaser.default.Math.Between(0, 260),
            ease: "Sine.easeOut",
            onComplete: () => star.destroy()
          });
        }
      }
      if (this.bracketGraphics) this.bracketGraphics.destroy();
      for (const t of this.bracketLabels) t.destroy();
      this.bracketLabels = [];
      const br = this.add.graphics();
      br.lineStyle(2.5, 10250770, 0.9);
      const topBrY = top - 28;
      br.beginPath();
      br.moveTo(left, topBrY + 5);
      br.lineTo(left, topBrY);
      br.lineTo(left + totalSide, topBrY);
      br.lineTo(left + totalSide, topBrY + 5);
      br.strokePath();
      this.boardLayer.add(br);
      this.bracketGraphics = br;
      const sideText = this.add.text(left + totalSide / 2, topBrY - 13, `Side = x ${m.bSign} ${m.absHalfB}   \xB7   Area = ${m.vertexFormEq}`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: L.isPortrait ? "13px" : "15px",
        fontStyle: "bold",
        color: "#6e4307",
        backgroundColor: "rgba(255, 249, 232, 0.92)",
        padding: { x: 8, y: 2 }
      }).setOrigin(0.5);
      this.boardLayer.add(sideText);
      this.bracketLabels.push(sideText);
    }
    buildBalanceScale(level) {
      const L = this.layout;
      const m = getLevelMath(level);
      const panelW = L.quarryW;
      const panelH = L.isPortrait ? 134 : Math.min(200, (L.height - 160) * 0.42);
      const card = this.add.graphics();
      card.fillStyle(4074006, 0.18);
      card.fillRoundedRect(L.scaleX - panelW / 2 + 3, L.scaleY - panelH / 2 + 5, panelW, panelH, 16);
      card.fillStyle(16314591, 0.9);
      card.fillRoundedRect(L.scaleX - panelW / 2, L.scaleY - panelH / 2, panelW, panelH, 16);
      card.lineStyle(2, 13215349, 0.9);
      card.strokeRoundedRect(L.scaleX - panelW / 2, L.scaleY - panelH / 2, panelW, panelH, 16);
      this.scaleLayer.add(card);
      const header = this.add.text(L.scaleX, L.scaleY - panelH / 2 + 16, "EQUATION BALANCE SCALE", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#7a5d3e"
      }).setOrigin(0.5);
      this.scaleLayer.add(header);
      const pedestalH = panelH * 0.64;
      const pedestalBottomY = L.scaleY + panelH / 2 - 10;
      const pedestal = this.add.image(L.scaleX, pedestalBottomY, "balance_pedestal").setOrigin(0.5, 1);
      const pedScale = pedestalH / 320;
      pedestal.setScale(pedScale);
      this.scaleLayer.add(pedestal);
      const pivotY = pedestalBottomY - pedestalH * 0.72;
      const beamHalf = L.scaleWidth * 0.44;
      const beamContainer = this.add.container(L.scaleX, pivotY);
      const beamG = this.add.graphics();
      beamG.lineStyle(6, 10383650, 1);
      beamG.beginPath();
      beamG.moveTo(-beamHalf, 0);
      beamG.lineTo(beamHalf, 0);
      beamG.strokePath();
      beamG.lineStyle(2, 15912824, 0.95);
      beamG.beginPath();
      beamG.moveTo(-beamHalf + 4, -1.5);
      beamG.lineTo(beamHalf - 4, -1.5);
      beamG.strokePath();
      beamG.fillStyle(13145392, 1);
      beamG.fillCircle(0, 0, 7);
      beamG.fillCircle(-beamHalf, 0, 5);
      beamG.fillCircle(beamHalf, 0, 5);
      beamContainer.add(beamG);
      const makePan = (sideX, initialLabel) => {
        const pan = this.add.container(sideX, 0);
        const chainDrop = panelH * 0.28;
        const panW = Math.min(beamHalf * 1.15, 118);
        const g = this.add.graphics();
        g.lineStyle(1.8, 11041834, 0.9);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-panW * 0.42, chainDrop);
        g.moveTo(0, 0);
        g.lineTo(panW * 0.42, chainDrop);
        g.strokePath();
        g.fillStyle(12881965, 1);
        g.fillRoundedRect(-panW / 2, chainDrop, panW, 12, 6);
        g.lineStyle(1.5, 8016912, 1);
        g.strokeRoundedRect(-panW / 2, chainDrop, panW, 12, 6);
        const label = this.add.text(0, chainDrop + 25, initialLabel, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: L.isPortrait ? "13px" : "15px",
          fontStyle: "bold",
          color: "#3b2511"
        }).setOrigin(0.5);
        const bonus = this.add.container(0, chainDrop - 12);
        pan.add([g, bonus, label]);
        return { pan, label, bonus };
      };
      const leftInit = `x\xB2 ${formatSignedTerm(level.b, "x")}`;
      const rightInit = `${formatNumber(m.rhsInitial)}`;
      const left = makePan(-beamHalf, leftInit);
      const right = makePan(beamHalf, rightInit);
      beamContainer.add([left.pan, right.pan]);
      this.scaleLayer.add(beamContainer);
      this.scaleBeamContainer = beamContainer;
      this.leftPanContainer = left.pan;
      this.rightPanContainer = right.pan;
      this.leftPanText = left.label;
      this.rightPanText = right.label;
      this.leftPanBonusContainer = left.bonus;
      this.rightPanBonusContainer = right.bonus;
      this.currentBeamAngle = 0;
    }
    tiltScaleBeam(targetAngleDeg, duration) {
      if (!this.scaleBeamContainer) return;
      this.tweens.add({
        targets: this,
        currentBeamAngle: targetAngleDeg,
        duration,
        ease: "Sine.easeOut",
        onUpdate: () => {
          if (!this.scaleBeamContainer) return;
          this.scaleBeamContainer.setAngle(this.currentBeamAngle);
          this.leftPanContainer?.setAngle(-this.currentBeamAngle);
          this.rightPanContainer?.setAngle(-this.currentBeamAngle);
        }
      });
    }
    updateScaleForCompletion(level, animate) {
      const m = getLevelMath(level);
      if (this.leftPanText) {
        this.leftPanText.setText(`(x ${m.bSign} ${m.absHalfB})\xB2`);
        this.leftPanText.setColor("#0e6b73");
      }
      if (this.rightPanText) {
        this.rightPanText.setText(`${formatNumber(m.rhsInitial)} + ${m.corner} = ${formatNumber(m.rhsComplete)}`);
        this.rightPanText.setColor("#0e6b73");
      }
      const addTurquoiseBadge = (container) => {
        if (!container) return;
        container.removeAll(true);
        const tile = this.add.image(-14, 0, "tile_unit_turquoise").setDisplaySize(22, 22);
        const txt = this.add.text(12, 0, `+${m.corner}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#0e6b73"
        }).setOrigin(0.5);
        container.add([tile, txt]);
        if (animate) {
          container.setScale(0.3);
          this.tweens.add({ targets: container, scale: 1, duration: 280, ease: "Back.easeOut" });
        }
      };
      addTurquoiseBadge(this.leftPanBonusContainer);
      addTurquoiseBadge(this.rightPanBonusContainer);
      this.tiltScaleBeam(0, animate ? 380 : 1);
    }
    spawnStoneDust(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const p = this.add.circle(
          x + import_phaser.default.Math.Between(-18, 18),
          y + import_phaser.default.Math.Between(-18, 18),
          import_phaser.default.Math.FloatBetween(2.5, 6),
          color,
          0.75
        );
        this.fxLayer.add(p);
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser.default.Math.FloatBetween(18, 56);
        this.tweens.add({
          targets: p,
          x: p.x + Math.cos(angle) * dist,
          y: p.y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.25,
          duration: import_phaser.default.Math.Between(300, 520),
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
  };

  // src/ui.ts
  var GameUI = class {
    callbacks;
    isCoarse = false;
    feedbackTimer = null;
    currentLevelIdx = 0;
    currentPhase = "split";
    completedSet = /* @__PURE__ */ new Set();
    titleOverlay;
    btnStart;
    hudTopWrap;
    hudLevelNum;
    hudLevelName;
    eqStageLabel;
    equationText;
    stepBanner;
    hintCard;
    hintBody;
    victoryCard;
    victoryVertexText;
    victoryRootsText;
    btnNextLevel;
    levelsModal;
    levelsGrid;
    btnMute;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.titleOverlay = document.getElementById("title-overlay");
      this.btnStart = document.getElementById("btn-start");
      this.hudTopWrap = document.getElementById("hud-top-wrap");
      this.hudLevelNum = document.getElementById("hud-level-num");
      this.hudLevelName = document.getElementById("hud-level-name");
      this.eqStageLabel = document.getElementById("eq-stage-label");
      this.equationText = document.getElementById("equation-text");
      this.stepBanner = document.getElementById("step-banner");
      this.hintCard = document.getElementById("hint-card");
      this.hintBody = document.getElementById("hint-body");
      this.victoryCard = document.getElementById("victory-card");
      this.victoryVertexText = document.getElementById("victory-vertex-text");
      this.victoryRootsText = document.getElementById("victory-roots-text");
      this.btnNextLevel = document.getElementById("btn-next-level");
      this.levelsModal = document.getElementById("levels-modal");
      this.levelsGrid = document.getElementById("levels-grid");
      this.btnMute = document.getElementById("btn-mute");
      this.bindEvents();
      this.syncMuteButton();
    }
    bindEvents() {
      const startHandler = () => {
        if (this.btnStart.disabled) return;
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        this.callbacks.onStart();
      };
      this.btnStart.addEventListener("click", startHandler);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          startHandler();
        }
      });
      document.getElementById("btn-levels").addEventListener("click", () => {
        audio.playSfx("click");
        this.openLevelsModal();
      });
      document.getElementById("btn-close-levels").addEventListener("click", () => {
        audio.playSfx("click");
        this.closeLevelsModal();
      });
      this.levelsModal.addEventListener("click", (e) => {
        if (e.target === this.levelsModal) {
          this.closeLevelsModal();
        }
      });
      document.getElementById("btn-hint").addEventListener("click", () => {
        audio.playSfx("click");
        this.toggleHint();
      });
      document.getElementById("btn-close-hint").addEventListener("click", () => {
        audio.playSfx("click");
        this.hideHint();
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        audio.playSfx("click");
        this.hideHint();
        this.callbacks.onReset();
      });
      this.btnMute.addEventListener("click", () => {
        audio.toggleMute();
        this.syncMuteButton();
      });
      this.btnNextLevel.addEventListener("click", () => {
        audio.playSfx("click");
        this.hideHint();
        this.callbacks.onNextLevel();
      });
      window.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch") {
          this.isCoarse = true;
        }
      }, { passive: true });
    }
    enableStart(hasProgress) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = hasProgress ? "Continue Masonry" : "Begin Masonry";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudTopWrap.classList.add("hidden");
      this.victoryCard.classList.add("hidden");
      this.hideHint();
      this.closeLevelsModal();
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.hudTopWrap.classList.remove("hidden");
    }
    setCompletedLevels(completed) {
      this.completedSet = new Set(completed);
    }
    updateHUD(levelIdx, phase) {
      this.currentLevelIdx = levelIdx;
      this.currentPhase = phase;
      const level = LEVELS[levelIdx];
      const eq = formatEquationHTML(level, phase);
      this.hudLevelNum.textContent = `${level.id} / ${LEVELS.length}`;
      this.hudLevelName.textContent = level.name;
      this.eqStageLabel.textContent = eq.stage;
      this.equationText.innerHTML = eq.html;
      this.clearFeedbackTimer();
      this.stepBanner.classList.remove("feedback-warn", "feedback-success");
      if (phase === "complete") {
        this.stepBanner.classList.add("feedback-success");
      }
      this.stepBanner.textContent = getPhaseInstruction(level, phase, this.isCoarse);
      if (!this.hintCard.classList.contains("hidden")) {
        this.hintBody.textContent = getPhaseHint(level, phase);
      }
      if (phase === "complete") {
        const m = getLevelMath(level);
        this.victoryVertexText.textContent = m.vertexFormEq;
        this.victoryRootsText.innerHTML = `Vertex: <strong>${m.vertexCoords}</strong> &nbsp;\xB7&nbsp; Roots: <strong>${level.rootsText}</strong>`;
        const isLast = levelIdx >= LEVELS.length - 1;
        this.btnNextLevel.textContent = isLast ? "Replay Courtyard I \u21BA" : "Next Courtyard \u2192";
        this.victoryCard.classList.remove("hidden");
      } else {
        this.victoryCard.classList.add("hidden");
      }
    }
    showFeedback(message, kind = "warn") {
      this.clearFeedbackTimer();
      this.stepBanner.classList.remove("feedback-warn", "feedback-success");
      this.stepBanner.classList.add(kind === "warn" ? "feedback-warn" : "feedback-success");
      this.stepBanner.textContent = message;
      this.feedbackTimer = window.setTimeout(() => {
        const level = LEVELS[this.currentLevelIdx];
        this.stepBanner.classList.remove("feedback-warn", "feedback-success");
        if (this.currentPhase === "complete") {
          this.stepBanner.classList.add("feedback-success");
        }
        this.stepBanner.textContent = getPhaseInstruction(level, this.currentPhase, this.isCoarse);
      }, 2600);
    }
    toggleHint() {
      if (!this.hintCard.classList.contains("hidden")) {
        this.hideHint();
        return;
      }
      const level = LEVELS[this.currentLevelIdx];
      this.hintBody.textContent = getPhaseHint(level, this.currentPhase);
      this.hintCard.classList.remove("hidden");
    }
    hideHint() {
      this.hintCard.classList.add("hidden");
    }
    openLevelsModal() {
      this.levelsGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "level-card";
        if (idx === this.currentLevelIdx) card.classList.add("active");
        if (this.completedSet.has(idx)) card.classList.add("completed");
        const status = this.completedSet.has(idx) ? "\u2605" : `Level ${lvl.id}`;
        card.innerHTML = `
        <div class="level-card-top">
          <span>Courtyard ${lvl.roman}</span>
          <span>${status}</span>
        </div>
        <div class="level-card-name">${lvl.name}</div>
        <div class="level-card-eq">${formatStandardEquationPlain(lvl)}</div>
      `;
        card.addEventListener("click", () => {
          audio.playSfx("click");
          this.closeLevelsModal();
          this.hideHint();
          this.callbacks.onSelectLevel(idx);
        });
        this.levelsGrid.appendChild(card);
      });
      this.levelsModal.classList.remove("hidden");
    }
    closeLevelsModal() {
      this.levelsModal.classList.add("hidden");
    }
    syncMuteButton() {
      const muted = audio.isMuted();
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.title = muted ? "Unmute Sound" : "Mute Sound";
    }
    clearFeedbackTimer() {
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
    }
  };

  // src/storage.ts
  var SAVE_KEY = "courtyard_mason_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevelIndex: 0,
    completedLevels: [],
    score: 0
  };
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
    const idx = Number.isFinite(raw.currentLevelIndex) ? Math.max(0, Math.min(LEVELS.length - 1, Math.floor(raw.currentLevelIndex))) : 0;
    const completed = Array.isArray(raw.completedLevels) ? Array.from(
      new Set(
        raw.completedLevels.filter(
          (n) => Number.isInteger(n) && n >= 0 && n < LEVELS.length
        )
      )
    ) : [];
    const score = Number.isFinite(raw.score) && raw.score >= 0 ? Math.floor(raw.score) : 0;
    return {
      schemaVersion: 1,
      currentLevelIndex: idx,
      completedLevels: completed,
      score
    };
  }
  async function persistProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getData) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getData() }), { intervalMs: 12e3 });
  }

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const saveData = await loadProgress().catch(() => ({
      ...DEFAULT_SAVE,
      completedLevels: []
    }));
    let screen = "title";
    let sceneReady = false;
    let phaserGame = null;
    void audio.preload();
    const ui = new GameUI({
      onStart: () => {
        if (!sceneReady) return;
        screen = "playing";
        ui.showPlaying();
        courtyardScene.startPlaying(saveData.currentLevelIndex);
      },
      onSelectLevel: (idx) => {
        saveData.currentLevelIndex = idx;
        void persistProgress(saveData);
        screen = "playing";
        ui.showPlaying();
        courtyardScene.startPlaying(idx);
      },
      onNextLevel: () => {
        const nextIdx = (courtyardScene.getLevelIndex() + 1) % LEVELS.length;
        saveData.currentLevelIndex = nextIdx;
        void persistProgress(saveData);
        courtyardScene.loadLevel(nextIdx, true);
      },
      onReset: () => {
        courtyardScene.resetLevel();
      }
    });
    ui.setCompletedLevels(saveData.completedLevels);
    const courtyardScene = new CourtyardScene({
      onReady: () => {
        sceneReady = true;
        ui.enableStart(saveData.completedLevels.length > 0);
        syncWindowGame();
      },
      onPhaseChange: (levelIdx, phase) => {
        ui.updateHUD(levelIdx, phase);
        syncWindowGame();
      },
      onLevelComplete: (levelIdx, mistakes) => {
        if (!saveData.completedLevels.includes(levelIdx)) {
          saveData.completedLevels.push(levelIdx);
          const earned = Math.max(50, 150 - mistakes * 25);
          saveData.score += earned;
        }
        saveData.currentLevelIndex = levelIdx;
        ui.setCompletedLevels(saveData.completedLevels);
        void persistProgress(saveData);
        syncWindowGame();
      },
      onMistake: (message) => {
        ui.showFeedback(message, "warn");
        syncWindowGame();
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#e9dcc4",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [courtyardScene]
    };
    phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    bindAutoSave(() => ({ ...saveData }));
    window.addEventListener("keydown", (e) => {
      if (e.code === "KeyM") {
        audio.toggleMute();
        ui.syncMuteButton();
        return;
      }
      if (screen !== "playing") {
        if ((e.code === "Space" || e.code === "Enter") && sceneReady) {
          audio.unlockAndStartBgm();
          screen = "playing";
          ui.showPlaying();
          courtyardScene.startPlaying(saveData.currentLevelIndex);
        }
        return;
      }
      if (e.code === "KeyR") {
        audio.playSfx("click");
        courtyardScene.resetLevel();
      } else if (e.code === "KeyH") {
        audio.playSfx("click");
        ui.toggleHint();
      } else if (e.code === "Space" || e.code === "Enter") {
        if (courtyardScene.getPhase() === "complete") {
          audio.playSfx("click");
          const nextIdx = (courtyardScene.getLevelIndex() + 1) % LEVELS.length;
          saveData.currentLevelIndex = nextIdx;
          void persistProgress(saveData);
          courtyardScene.loadLevel(nextIdx, true);
        } else {
          courtyardScene.performNextStep();
        }
      }
    });
    const handle = {
      state: {
        screen: "title",
        score: saveData.score,
        lives: 3,
        levelIndex: saveData.currentLevelIndex,
        levelCount: LEVELS.length,
        phase: "split",
        completedCount: saveData.completedLevels.length,
        mistakes: 0,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        if (!phaserGame) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        let now = performance.now();
        for (let i = 0; i < steps; i++) {
          now += 16.6667;
          phaserGame.step(now, 16.6667);
        }
        syncWindowGame();
      },
      pause() {
        phaserGame?.scene.pause("CourtyardScene");
      },
      resume() {
        phaserGame?.scene.resume("CourtyardScene");
      },
      startGame() {
        if (!sceneReady) return;
        screen = "playing";
        ui.showPlaying();
        courtyardScene.startPlaying(saveData.currentLevelIndex);
        syncWindowGame();
      },
      selectLevel(index) {
        if (!sceneReady) return;
        saveData.currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
        screen = "playing";
        ui.showPlaying();
        courtyardScene.startPlaying(saveData.currentLevelIndex);
        syncWindowGame();
      },
      resetLevel() {
        courtyardScene.resetLevel();
        syncWindowGame();
      },
      advanceStepForTest() {
        courtyardScene.performNextStep();
        syncWindowGame();
      }
    };
    function syncWindowGame() {
      handle.state.screen = screen;
      handle.state.score = saveData.score;
      handle.state.levelIndex = courtyardScene.getLevelIndex();
      handle.state.phase = courtyardScene.getPhase();
      handle.state.completedCount = saveData.completedLevels.length;
      handle.state.mistakes = courtyardScene.getMistakes();
      handle.state.player = courtyardScene.getFocalPoint();
    }
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUQ4d0NVQi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ291cnR5YXJkU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvc3RvcmFnZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDb3VydHlhcmRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NvdXJ0eWFyZFNjZW5lJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgYmluZEF1dG9TYXZlLCBsb2FkUHJvZ3Jlc3MsIHBlcnNpc3RQcm9ncmVzcyB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlLCBHYW1lU2NyZWVuLCBQdXp6bGVQaGFzZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBjbGVhbmx5IGlmIGZvbnQgQVBJIHVuYXZhaWxhYmxlXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2F2ZURhdGE6IFNhdmVEYXRhID0gYXdhaXQgbG9hZFByb2dyZXNzKCkuY2F0Y2goKCkgPT4gKHtcbiAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbiAgfSkpO1xuXG4gIGxldCBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBsZXQgc2NlbmVSZWFkeSA9IGZhbHNlO1xuICBsZXQgcGhhc2VyR2FtZTogUGhhc2VyLkdhbWUgfCBudWxsID0gbnVsbDtcblxuICAvLyBLaWNrIG9mZiBhdWRpbyBidWZmZXIgcHJlbG9hZGluZyBpbiB0aGUgYmFja2dyb3VuZFxuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCB1aSA9IG5ldyBHYW1lVUkoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHtcbiAgICAgIGlmICghc2NlbmVSZWFkeSkgcmV0dXJuO1xuICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdWkuc2hvd1BsYXlpbmcoKTtcbiAgICAgIGNvdXJ0eWFyZFNjZW5lLnN0YXJ0UGxheWluZyhzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCk7XG4gICAgfSxcbiAgICBvblNlbGVjdExldmVsOiAoaWR4KSA9PiB7XG4gICAgICBzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCA9IGlkeDtcbiAgICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzKHNhdmVEYXRhKTtcbiAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHVpLnNob3dQbGF5aW5nKCk7XG4gICAgICBjb3VydHlhcmRTY2VuZS5zdGFydFBsYXlpbmcoaWR4KTtcbiAgICB9LFxuICAgIG9uTmV4dExldmVsOiAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKGNvdXJ0eWFyZFNjZW5lLmdldExldmVsSW5kZXgoKSArIDEpICUgTEVWRUxTLmxlbmd0aDtcbiAgICAgIHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4ID0gbmV4dElkeDtcbiAgICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzKHNhdmVEYXRhKTtcbiAgICAgIGNvdXJ0eWFyZFNjZW5lLmxvYWRMZXZlbChuZXh0SWR4LCB0cnVlKTtcbiAgICB9LFxuICAgIG9uUmVzZXQ6ICgpID0+IHtcbiAgICAgIGNvdXJ0eWFyZFNjZW5lLnJlc2V0TGV2ZWwoKTtcbiAgICB9LFxuICB9KTtcblxuICB1aS5zZXRDb21wbGV0ZWRMZXZlbHMoc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzKTtcblxuICBjb25zdCBjb3VydHlhcmRTY2VuZSA9IG5ldyBDb3VydHlhcmRTY2VuZSh7XG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICB1aS5lbmFibGVTdGFydChzYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMubGVuZ3RoID4gMCk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0sXG4gICAgb25QaGFzZUNoYW5nZTogKGxldmVsSWR4OiBudW1iZXIsIHBoYXNlOiBQdXp6bGVQaGFzZSkgPT4ge1xuICAgICAgdWkudXBkYXRlSFVEKGxldmVsSWR4LCBwaGFzZSk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0sXG4gICAgb25MZXZlbENvbXBsZXRlOiAobGV2ZWxJZHg6IG51bWJlciwgbWlzdGFrZXM6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKCFzYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobGV2ZWxJZHgpKSB7XG4gICAgICAgIHNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5wdXNoKGxldmVsSWR4KTtcbiAgICAgICAgY29uc3QgZWFybmVkID0gTWF0aC5tYXgoNTAsIDE1MCAtIG1pc3Rha2VzICogMjUpO1xuICAgICAgICBzYXZlRGF0YS5zY29yZSArPSBlYXJuZWQ7XG4gICAgICB9XG4gICAgICBzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCA9IGxldmVsSWR4O1xuICAgICAgdWkuc2V0Q29tcGxldGVkTGV2ZWxzKHNhdmVEYXRhLmNvbXBsZXRlZExldmVscyk7XG4gICAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyhzYXZlRGF0YSk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0sXG4gICAgb25NaXN0YWtlOiAobWVzc2FnZTogc3RyaW5nKSA9PiB7XG4gICAgICB1aS5zaG93RmVlZGJhY2sobWVzc2FnZSwgJ3dhcm4nKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2U5ZGNjNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2NvdXJ0eWFyZFNjZW5lXSxcbiAgfTtcblxuICBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIGJpbmRBdXRvU2F2ZSgoKSA9PiAoeyAuLi5zYXZlRGF0YSB9KSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIHBsYXllcnNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc3luY011dGVCdXR0b24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpICYmIHNjZW5lUmVhZHkpIHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICB1aS5zaG93UGxheWluZygpO1xuICAgICAgICBjb3VydHlhcmRTY2VuZS5zdGFydFBsYXlpbmcoc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5jb2RlID09PSAnS2V5UicpIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBjb3VydHlhcmRTY2VuZS5yZXNldExldmVsKCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlIJykge1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHVpLnRvZ2dsZUhpbnQoKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgIGlmIChjb3VydHlhcmRTY2VuZS5nZXRQaGFzZSgpID09PSAnY29tcGxldGUnKSB7XG4gICAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIGNvbnN0IG5leHRJZHggPSAoY291cnR5YXJkU2NlbmUuZ2V0TGV2ZWxJbmRleCgpICsgMSkgJSBMRVZFTFMubGVuZ3RoO1xuICAgICAgICBzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCA9IG5leHRJZHg7XG4gICAgICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzKHNhdmVEYXRhKTtcbiAgICAgICAgY291cnR5YXJkU2NlbmUubG9hZExldmVsKG5leHRJZHgsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY291cnR5YXJkU2NlbmUucGVyZm9ybU5leHRTdGVwKCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiBzYXZlRGF0YS5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGV2ZWxJbmRleDogc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXgsXG4gICAgICBsZXZlbENvdW50OiBMRVZFTFMubGVuZ3RoLFxuICAgICAgcGhhc2U6ICdzcGxpdCcsXG4gICAgICBjb21wbGV0ZWRDb3VudDogc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmxlbmd0aCxcbiAgICAgIG1pc3Rha2VzOiAwLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGlmICghcGhhc2VyR2FtZSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgbGV0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIG5vdyArPSAxNi42NjY3O1xuICAgICAgICBwaGFzZXJHYW1lLnN0ZXAobm93LCAxNi42NjY3KTtcbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgIHBoYXNlckdhbWU/LnNjZW5lLnBhdXNlKCdDb3VydHlhcmRTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgcGhhc2VyR2FtZT8uc2NlbmUucmVzdW1lKCdDb3VydHlhcmRTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgaWYgKCFzY2VuZVJlYWR5KSByZXR1cm47XG4gICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB1aS5zaG93UGxheWluZygpO1xuICAgICAgY291cnR5YXJkU2NlbmUuc3RhcnRQbGF5aW5nKHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4KTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgICBpZiAoIXNjZW5lUmVhZHkpIHJldHVybjtcbiAgICAgIHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB1aS5zaG93UGxheWluZygpO1xuICAgICAgY291cnR5YXJkU2NlbmUuc3RhcnRQbGF5aW5nKHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4KTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICByZXNldExldmVsKCk6IHZvaWQge1xuICAgICAgY291cnR5YXJkU2NlbmUucmVzZXRMZXZlbCgpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9LFxuICAgIGFkdmFuY2VTdGVwRm9yVGVzdCgpOiB2b2lkIHtcbiAgICAgIGNvdXJ0eWFyZFNjZW5lLnBlcmZvcm1OZXh0U3RlcCgpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9LFxuICB9O1xuXG4gIGZ1bmN0aW9uIHN5bmNXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIGhhbmRsZS5zdGF0ZS5zY3JlZW4gPSBzY3JlZW47XG4gICAgaGFuZGxlLnN0YXRlLnNjb3JlID0gc2F2ZURhdGEuc2NvcmU7XG4gICAgaGFuZGxlLnN0YXRlLmxldmVsSW5kZXggPSBjb3VydHlhcmRTY2VuZS5nZXRMZXZlbEluZGV4KCk7XG4gICAgaGFuZGxlLnN0YXRlLnBoYXNlID0gY291cnR5YXJkU2NlbmUuZ2V0UGhhc2UoKTtcbiAgICBoYW5kbGUuc3RhdGUuY29tcGxldGVkQ291bnQgPSBzYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMubGVuZ3RoO1xuICAgIGhhbmRsZS5zdGF0ZS5taXN0YWtlcyA9IGNvdXJ0eWFyZFNjZW5lLmdldE1pc3Rha2VzKCk7XG4gICAgaGFuZGxlLnN0YXRlLnBsYXllciA9IGNvdXJ0eWFyZFNjZW5lLmdldEZvY2FsUG9pbnQoKTtcbiAgfVxuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENvcm5lck9wdGlvbiwgTGV2ZWxDb25maWcsIFB1enpsZVBoYXNlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgTEVWRUxTLCBmb3JtYXROdW1iZXIsIGZvcm1hdFNpZ25lZFRlcm0sIGdldExldmVsTWF0aCB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuLy8gT3BhcXVlIGJvZHktdG8tY2FudmFzIHJhdGlvcyBmcm9tIGFzc2V0X2FkZF9hc3NldCBtZXRhZGF0YSBzbyBzdG9uZSB0aWxlcyBqb2luIGZsdXNoIGVkZ2UtdG8tZWRnZVxuY29uc3QgWDJfT1BBUVVFX1JBVElPID0gMzg0IC8gNTEyO1xuY29uc3QgU1RSSVBfV19SQVRJTyA9IDE3OSAvIDI1NjtcbmNvbnN0IFNUUklQX0hfUkFUSU8gPSAzODMgLyA1MTI7XG5jb25zdCBVTklUX09QQVFVRV9SQVRJTyA9IDI0OCAvIDI1NjtcblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgaXNQb3J0cmFpdDogYm9vbGVhbjtcbiAgeFNsYWJTaXplOiBudW1iZXI7XG4gIHVuaXRTaXplOiBudW1iZXI7XG4gIHgyQ2VudGVyWDogbnVtYmVyO1xuICB4MkNlbnRlclk6IG51bWJlcjtcbiAgcmlnaHRTbG90WDogbnVtYmVyO1xuICByaWdodFNsb3RZOiBudW1iZXI7XG4gIGJvdHRvbVNsb3RYOiBudW1iZXI7XG4gIGJvdHRvbVNsb3RZOiBudW1iZXI7XG4gIGNvcm5lckNlbnRlclg6IG51bWJlcjtcbiAgY29ybmVyQ2VudGVyWTogbnVtYmVyO1xuICBzY2FsZVg6IG51bWJlcjtcbiAgc2NhbGVZOiBudW1iZXI7XG4gIHNjYWxlV2lkdGg6IG51bWJlcjtcbiAgcXVhcnJ5WDogbnVtYmVyO1xuICBxdWFycnlZOiBudW1iZXI7XG4gIHF1YXJyeVc6IG51bWJlcjtcbiAgcXVhcnJ5SDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgSGFsZlN0cmlwUGllY2Uge1xuICBpZDogJ0EnIHwgJ0InO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIHBsYWNlZFNsb3Q6ICdyaWdodCcgfCAnYm90dG9tJyB8IG51bGw7XG4gIGRyYWdTdGFydFg6IG51bWJlcjtcbiAgZHJhZ1N0YXJ0WTogbnVtYmVyO1xuICB3YXNEcmFnZ2VkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgUXVhcnJ5T3B0aW9uUGllY2Uge1xuICBvcHRpb246IENvcm5lck9wdGlvbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBkcmFnU3RhcnRYOiBudW1iZXI7XG4gIGRyYWdTdGFydFk6IG51bWJlcjtcbiAgd2FzRHJhZ2dlZDogYm9vbGVhbjtcbiAgbG9ja2VkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lSG9va3Mge1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xuICBvblBoYXNlQ2hhbmdlOiAobGV2ZWxJZHg6IG51bWJlciwgcGhhc2U6IFB1enpsZVBoYXNlKSA9PiB2b2lkO1xuICBvbkxldmVsQ29tcGxldGU6IChsZXZlbElkeDogbnVtYmVyLCBtaXN0YWtlczogbnVtYmVyKSA9PiB2b2lkO1xuICBvbk1pc3Rha2U6IChtZXNzYWdlOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBDb3VydHlhcmRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgaG9va3M6IFNjZW5lSG9va3M7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgcGhhc2U6IFB1enpsZVBoYXNlID0gJ3NwbGl0JztcbiAgcHJpdmF0ZSBtaXN0YWtlcyA9IDA7XG4gIHByaXZhdGUgaXNQbGF5aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgaXNUcmFuc2l0aW9uaW5nID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN1bk1vdGVzOiBBcnJheTx7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYzsgdng6IG51bWJlcjsgdnk6IG51bWJlcjsgYmFzZUFscGhhOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBib2FyZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzY2FsZUxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBxdWFycnlMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIHVuc3BsaXRCbG9jazogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNoaXNlbEJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmlnaHRTbG90R3VpZGU6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBib3R0b21TbG90R3VpZGU6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb3JuZXJHdWlkZTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhhbGZQaWVjZXM6IEhhbGZTdHJpcFBpZWNlW10gPSBbXTtcbiAgcHJpdmF0ZSBxdWFycnlQaWVjZXM6IFF1YXJyeU9wdGlvblBpZWNlW10gPSBbXTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRDb3JuZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb21wbGV0aW9uR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnJhY2tldEdyYXBoaWNzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBicmFja2V0TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgLy8gQmFsYW5jZSBzY2FsZSBwYXJ0c1xuICBwcml2YXRlIHNjYWxlQmVhbUNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxlZnRQYW5Db250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByaWdodFBhbkNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxlZnRQYW5UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJpZ2h0UGFuVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByaWdodFBhbkJvbnVzQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGVmdFBhbkJvbnVzQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudEJlYW1BbmdsZSA9IDA7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoaG9va3M6IFNjZW5lSG9va3MpIHtcbiAgICBzdXBlcih7IGtleTogJ0NvdXJ0eWFyZFNjZW5lJyB9KTtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY291cnR5YXJkX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3VydHlhcmRfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aWxlX3gyJywgJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfeDIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aWxlX3hfc3RyaXAnLCAnYXNzZXRzL3Nwcml0ZXMvdGlsZV94X3N0cmlwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGlsZV94X3N0cmlwX25lZycsICdhc3NldHMvc3ByaXRlcy90aWxlX3hfc3RyaXBfbmVnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGlsZV91bml0X3R1cnF1b2lzZScsICdhc3NldHMvc3ByaXRlcy90aWxlX3VuaXRfdHVycXVvaXNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFsYW5jZV9wZWRlc3RhbCcsICdhc3NldHMvc3ByaXRlcy9iYWxhbmNlX3BlZGVzdGFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFzb25fY2hpc2VsJywgJ2Fzc2V0cy9zcHJpdGVzL21hc29uX2NoaXNlbC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHlcbiAgICB0aGlzLmlzVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3VuTW90ZXMgPSBbXTtcbiAgICB0aGlzLmhhbGZQaWVjZXMgPSBbXTtcbiAgICB0aGlzLnF1YXJyeVBpZWNlcyA9IFtdO1xuICAgIHRoaXMuYnJhY2tldExhYmVscyA9IFtdO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NvdXJ0eWFyZF9iZycpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY3JlYXRlU3VuTW90ZXMoKTtcblxuICAgIHRoaXMuYm9hcmRMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnNjYWxlTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5xdWFycnlMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmZ4TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICB0aGlzLnVwZGF0ZUJhY2tncm91bmRGaXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgZmFsc2UpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVCYWNrZ3JvdW5kRml0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5yZWJ1aWxkQ3VycmVudFZpc3VhbHMoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmhvb2tzLm9uUmVhZHkoKTtcbiAgfVxuXG4gIG92ZXJyaWRlIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zdW5Nb3Rlcykge1xuICAgICAgbS5waGFzZSArPSBkdCAqIDEuNDtcbiAgICAgIG0uc3ByaXRlLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5zcHJpdGUueSArPSBtLnZ5ICogZHQ7XG4gICAgICBtLnNwcml0ZS5zZXRBbHBoYShtLmJhc2VBbHBoYSAqICgwLjU1ICsgMC40NSAqIE1hdGguc2luKG0ucGhhc2UpKSk7XG4gICAgICBpZiAobS5zcHJpdGUueSA8IC0yMCkgbS5zcHJpdGUueSA9IGggKyAyMDtcbiAgICAgIGlmIChtLnNwcml0ZS54ID4gdyArIDIwKSBtLnNwcml0ZS54ID0gLTIwO1xuICAgICAgaWYgKG0uc3ByaXRlLnggPCAtMjApIG0uc3ByaXRlLnggPSB3ICsgMjA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2hpc2VsQmFkZ2UgJiYgdGhpcy5waGFzZSA9PT0gJ3NwbGl0Jykge1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA1NSkgKiA1O1xuICAgICAgdGhpcy5jaGlzZWxCYWRnZS55ID0gKHRoaXMuY2hpc2VsQmFkZ2UuZ2V0RGF0YSgnYmFzZVknKSBhcyBudW1iZXIpICsgYm9iO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydFBsYXlpbmcobGV2ZWxJZHg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmlzUGxheWluZyA9IHRydWU7XG4gICAgaWYgKHR5cGVvZiBsZXZlbElkeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBsZXZlbElkeCkpO1xuICAgIH1cbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIGdldFBoYXNlKCk6IFB1enpsZVBoYXNlIHtcbiAgICByZXR1cm4gdGhpcy5waGFzZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRMZXZlbEluZGV4KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMubGV2ZWxJbmRleDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNaXN0YWtlcygpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLm1pc3Rha2VzO1xuICB9XG5cbiAgcHVibGljIGdldEZvY2FsUG9pbnQoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4gdGhpcy5sYXlvdXRcbiAgICAgID8geyB4OiBNYXRoLnJvdW5kKHRoaXMubGF5b3V0LngyQ2VudGVyWCksIHk6IE1hdGgucm91bmQodGhpcy5sYXlvdXQueDJDZW50ZXJZKSB9XG4gICAgICA6IHsgeDogMCwgeTogMCB9O1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBub3RpZnkgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5waGFzZSA9ICdzcGxpdCc7XG4gICAgdGhpcy5taXN0YWtlcyA9IDA7XG4gICAgdGhpcy5pc1RyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICB0aGlzLnJlYnVpbGRDdXJyZW50VmlzdWFscygpO1xuICAgIGlmIChub3RpZnkpIHtcbiAgICAgIHRoaXMuaG9va3Mub25QaGFzZUNoYW5nZSh0aGlzLmxldmVsSW5kZXgsIHRoaXMucGhhc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgdHJ1ZSk7XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBoZWxwZXIgZm9yIGtleWJvYXJkIC8gYXV0b21hdGVkIHRlc3QgcHJvZ3Jlc3Npb24gKi9cbiAgcHVibGljIHBlcmZvcm1OZXh0U3RlcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMuaXNUcmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzcGxpdCcpIHtcbiAgICAgIHRoaXMudHJpZ2dlclNwbGl0KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncGxhY2VfaGFsdmVzJykge1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuaGFsZlBpZWNlcy5maW5kKChwKSA9PiBwLnBsYWNlZFNsb3QgPT09IG51bGwpO1xuICAgICAgaWYgKG5leHQpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuaGFsZlBpZWNlcy5zb21lKChwKSA9PiBwLnBsYWNlZFNsb3QgPT09ICdyaWdodCcpID8gJ2JvdHRvbScgOiAncmlnaHQnO1xuICAgICAgICB0aGlzLnNuYXBIYWxmVG9TbG90KG5leHQsIHNsb3QpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYWNlX2Nvcm5lcicpIHtcbiAgICAgIGNvbnN0IGNvcnJlY3QgPSB0aGlzLnF1YXJyeVBpZWNlcy5maW5kKChxKSA9PiBxLm9wdGlvbi5pc0NvcnJlY3QgJiYgIXEubG9ja2VkKTtcbiAgICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICAgIHRoaXMuYXR0ZW1wdENvcm5lckRyb3AoY29ycmVjdCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTdW5Nb3RlcygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICBjb25zdCByYWRpdXMgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS44LCA0LjIpO1xuICAgICAgY29uc3QgbW90ZSA9IHRoaXMuYWRkLmNpcmNsZShcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCB3KSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCBoKSxcbiAgICAgICAgcmFkaXVzLFxuICAgICAgICAweGZmZjJjMixcbiAgICAgICAgMC4zNSxcbiAgICAgICk7XG4gICAgICBtb3RlLnNldERlcHRoKDIpO1xuICAgICAgdGhpcy5zdW5Nb3Rlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBtb3RlLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02LCAxMCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE0LCAtNSksXG4gICAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTgsIDAuNDUpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmFja2dyb3VuZEZpdCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoc2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KGxldmVsOiBMZXZlbENvbmZpZyk6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdyA8IGggKiAxLjAyO1xuICAgIGNvbnN0IGFic0hhbGZCID0gTWF0aC5hYnMobGV2ZWwuYikgLyAyO1xuXG4gICAgY29uc3QgdG9wU2FmZSA9IGggPCA0NjAgPyA5NCA6IDEyMDtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaCA8IDQ2MCA/IDIyIDogMzQ7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjAwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgaWYgKCFpc1BvcnRyYWl0KSB7XG4gICAgICAvLyBMYW5kc2NhcGU6IExlZnQgNTUlIHBhdGlvLCBSaWdodCA0MyUgYmFsYW5jZSBzY2FsZSAodG9wKSArIHF1YXJyeSAoYm90dG9tKVxuICAgICAgY29uc3QgbGVmdEFyZWFXID0gdyAqIDAuNTY7XG4gICAgICBjb25zdCBwYXRpb01heFNpZGUgPSBNYXRoLm1pbihsZWZ0QXJlYVcgLSA4OCwgYXZhaWxIIC0gNzIpO1xuICAgICAgLy8gVG90YWwgY29tcGxldGVkIHNxdWFyZSBzaWRlID0geFNsYWJTaXplICsgYWJzSGFsZkIgKiB1bml0U2l6ZSwgd2hlcmUgeFNsYWJTaXplID0gNC42ICogdW5pdFNpemVcbiAgICAgIGNvbnN0IHVuaXRTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAocGF0aW9NYXhTaWRlIC8gKDQuNiArIGFic0hhbGZCKSwgMTgsIDQ2KTtcbiAgICAgIGNvbnN0IHhTbGFiU2l6ZSA9IHVuaXRTaXplICogNC42O1xuICAgICAgY29uc3QgdG90YWxTcXVhcmUgPSB4U2xhYlNpemUgKyBhYnNIYWxmQiAqIHVuaXRTaXplO1xuXG4gICAgICBjb25zdCBwYXRpb09yaWdpblggPSBNYXRoLm1heCg1NCwgKGxlZnRBcmVhVyAtIHRvdGFsU3F1YXJlKSAvIDIgKyAxNik7XG4gICAgICBjb25zdCBwYXRpb09yaWdpblkgPSB0b3BTYWZlICsgTWF0aC5tYXgoMjgsIChhdmFpbEggLSB0b3RhbFNxdWFyZSkgLyAyICsgOCk7XG5cbiAgICAgIGNvbnN0IHgyQ2VudGVyWCA9IHBhdGlvT3JpZ2luWCArIHhTbGFiU2l6ZSAvIDI7XG4gICAgICBjb25zdCB4MkNlbnRlclkgPSBwYXRpb09yaWdpblkgKyB4U2xhYlNpemUgLyAyO1xuICAgICAgY29uc3QgaGFsZlRoaWNrID0gYWJzSGFsZkIgKiB1bml0U2l6ZTtcblxuICAgICAgY29uc3QgcmlnaHRDb2xYID0gdyAqIDAuNzY1O1xuICAgICAgY29uc3QgcmlnaHRDb2xXID0gTWF0aC5taW4odyAqIDAuNDAsIDQ0MCk7XG4gICAgICBjb25zdCBzY2FsZVkgPSB0b3BTYWZlICsgYXZhaWxIICogMC4yNTtcbiAgICAgIGNvbnN0IHF1YXJyeVkgPSB0b3BTYWZlICsgYXZhaWxIICogMC43MjtcbiAgICAgIGNvbnN0IHF1YXJyeUggPSBNYXRoLm1pbihhdmFpbEggKiAwLjQ4LCAyNjApO1xuXG4gICAgICByZXR1cm4ge1xuICAgICAgICB3aWR0aDogdyxcbiAgICAgICAgaGVpZ2h0OiBoLFxuICAgICAgICBpc1BvcnRyYWl0OiBmYWxzZSxcbiAgICAgICAgeFNsYWJTaXplLFxuICAgICAgICB1bml0U2l6ZSxcbiAgICAgICAgeDJDZW50ZXJYLFxuICAgICAgICB4MkNlbnRlclksXG4gICAgICAgIHJpZ2h0U2xvdFg6IHBhdGlvT3JpZ2luWCArIHhTbGFiU2l6ZSArIGhhbGZUaGljayAvIDIsXG4gICAgICAgIHJpZ2h0U2xvdFk6IHgyQ2VudGVyWSxcbiAgICAgICAgYm90dG9tU2xvdFg6IHgyQ2VudGVyWCxcbiAgICAgICAgYm90dG9tU2xvdFk6IHBhdGlvT3JpZ2luWSArIHhTbGFiU2l6ZSArIGhhbGZUaGljayAvIDIsXG4gICAgICAgIGNvcm5lckNlbnRlclg6IHBhdGlvT3JpZ2luWCArIHhTbGFiU2l6ZSArIGhhbGZUaGljayAvIDIsXG4gICAgICAgIGNvcm5lckNlbnRlclk6IHBhdGlvT3JpZ2luWSArIHhTbGFiU2l6ZSArIGhhbGZUaGljayAvIDIsXG4gICAgICAgIHNjYWxlWDogcmlnaHRDb2xYLFxuICAgICAgICBzY2FsZVksXG4gICAgICAgIHNjYWxlV2lkdGg6IE1hdGgubWluKHJpZ2h0Q29sVyAqIDAuNzgsIDI4MCksXG4gICAgICAgIHF1YXJyeVg6IHJpZ2h0Q29sWCxcbiAgICAgICAgcXVhcnJ5WSxcbiAgICAgICAgcXVhcnJ5VzogcmlnaHRDb2xXLFxuICAgICAgICBxdWFycnlILFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBQb3J0cmFpdCBsYXlvdXQ6IFBhdGlvIG9uIHVwcGVyIGhhbGYsIEJhbGFuY2UgU2NhbGUgKyBRdWFycnkgc3RhY2tlZCBiZWxvd1xuICAgIGNvbnN0IHBhdGlvTWF4U2lkZSA9IE1hdGgubWluKHcgLSA2NCwgYXZhaWxIICogMC40OCk7XG4gICAgY29uc3QgdW5pdFNpemUgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXRpb01heFNpZGUgLyAoNC42ICsgYWJzSGFsZkIpLCAxNCwgMzQpO1xuICAgIGNvbnN0IHhTbGFiU2l6ZSA9IHVuaXRTaXplICogNC42O1xuICAgIGNvbnN0IHRvdGFsU3F1YXJlID0geFNsYWJTaXplICsgYWJzSGFsZkIgKiB1bml0U2l6ZTtcblxuICAgIGNvbnN0IHBhdGlvT3JpZ2luWCA9ICh3IC0gdG90YWxTcXVhcmUpIC8gMjtcbiAgICBjb25zdCBwYXRpb09yaWdpblkgPSB0b3BTYWZlICsgMjI7XG4gICAgY29uc3QgeDJDZW50ZXJYID0gcGF0aW9PcmlnaW5YICsgeFNsYWJTaXplIC8gMjtcbiAgICBjb25zdCB4MkNlbnRlclkgPSBwYXRpb09yaWdpblkgKyB4U2xhYlNpemUgLyAyO1xuICAgIGNvbnN0IGhhbGZUaGljayA9IGFic0hhbGZCICogdW5pdFNpemU7XG5cbiAgICBjb25zdCBsb3dlclN0YXJ0WSA9IHBhdGlvT3JpZ2luWSArIHRvdGFsU3F1YXJlICsgMjY7XG4gICAgY29uc3QgbG93ZXJIID0gTWF0aC5tYXgoMTUwLCBoIC0gYm90dG9tU2FmZSAtIGxvd2VyU3RhcnRZKTtcblxuICAgIHJldHVybiB7XG4gICAgICB3aWR0aDogdyxcbiAgICAgIGhlaWdodDogaCxcbiAgICAgIGlzUG9ydHJhaXQ6IHRydWUsXG4gICAgICB4U2xhYlNpemUsXG4gICAgICB1bml0U2l6ZSxcbiAgICAgIHgyQ2VudGVyWCxcbiAgICAgIHgyQ2VudGVyWSxcbiAgICAgIHJpZ2h0U2xvdFg6IHBhdGlvT3JpZ2luWCArIHhTbGFiU2l6ZSArIGhhbGZUaGljayAvIDIsXG4gICAgICByaWdodFNsb3RZOiB4MkNlbnRlclksXG4gICAgICBib3R0b21TbG90WDogeDJDZW50ZXJYLFxuICAgICAgYm90dG9tU2xvdFk6IHBhdGlvT3JpZ2luWSArIHhTbGFiU2l6ZSArIGhhbGZUaGljayAvIDIsXG4gICAgICBjb3JuZXJDZW50ZXJYOiBwYXRpb09yaWdpblggKyB4U2xhYlNpemUgKyBoYWxmVGhpY2sgLyAyLFxuICAgICAgY29ybmVyQ2VudGVyWTogcGF0aW9PcmlnaW5ZICsgeFNsYWJTaXplICsgaGFsZlRoaWNrIC8gMixcbiAgICAgIHNjYWxlWDogdyAqIDAuNSxcbiAgICAgIHNjYWxlWTogbG93ZXJTdGFydFkgKyBsb3dlckggKiAwLjI4LFxuICAgICAgc2NhbGVXaWR0aDogTWF0aC5taW4odyAqIDAuNjgsIDI0MCksXG4gICAgICBxdWFycnlYOiB3ICogMC41LFxuICAgICAgcXVhcnJ5WTogbG93ZXJTdGFydFkgKyBsb3dlckggKiAwLjc0LFxuICAgICAgcXVhcnJ5VzogTWF0aC5taW4odyAtIDI4LCAzNjApLFxuICAgICAgcXVhcnJ5SDogTWF0aC5taW4obG93ZXJIICogMC40NiwgMTcwKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbExheWVycygpOiB2b2lkIHtcbiAgICB0aGlzLnR3ZWVucy5raWxsQWxsKCk7XG4gICAgdGhpcy5ib2FyZExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnNjYWxlTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucXVhcnJ5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuZnhMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICB0aGlzLnVuc3BsaXRCbG9jayA9IG51bGw7XG4gICAgdGhpcy5jaGlzZWxCYWRnZSA9IG51bGw7XG4gICAgdGhpcy5yaWdodFNsb3RHdWlkZSA9IG51bGw7XG4gICAgdGhpcy5ib3R0b21TbG90R3VpZGUgPSBudWxsO1xuICAgIHRoaXMuY29ybmVyR3VpZGUgPSBudWxsO1xuICAgIHRoaXMuaGFsZlBpZWNlcyA9IFtdO1xuICAgIHRoaXMucXVhcnJ5UGllY2VzID0gW107XG4gICAgdGhpcy5jb21wbGV0ZWRDb3JuZXIgPSBudWxsO1xuICAgIHRoaXMuY29tcGxldGlvbkdsb3cgPSBudWxsO1xuICAgIHRoaXMuYnJhY2tldEdyYXBoaWNzID0gbnVsbDtcbiAgICB0aGlzLmJyYWNrZXRMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnNjYWxlQmVhbUNvbnRhaW5lciA9IG51bGw7XG4gICAgdGhpcy5sZWZ0UGFuQ29udGFpbmVyID0gbnVsbDtcbiAgICB0aGlzLnJpZ2h0UGFuQ29udGFpbmVyID0gbnVsbDtcbiAgICB0aGlzLmxlZnRQYW5UZXh0ID0gbnVsbDtcbiAgICB0aGlzLnJpZ2h0UGFuVGV4dCA9IG51bGw7XG4gICAgdGhpcy5sZWZ0UGFuQm9udXNDb250YWluZXIgPSBudWxsO1xuICAgIHRoaXMucmlnaHRQYW5Cb251c0NvbnRhaW5lciA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRDdXJyZW50VmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBwbGFjZWRBID0gdGhpcy5oYWxmUGllY2VzLmZpbmQoKHApID0+IHAuaWQgPT09ICdBJyk/LnBsYWNlZFNsb3QgPz8gbnVsbDtcbiAgICBjb25zdCBwbGFjZWRCID0gdGhpcy5oYWxmUGllY2VzLmZpbmQoKHApID0+IHAuaWQgPT09ICdCJyk/LnBsYWNlZFNsb3QgPz8gbnVsbDtcblxuICAgIHRoaXMuY2xlYXJBbGxMYXllcnMoKTtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KGxldmVsKTtcblxuICAgIHRoaXMuYnVpbGRQYXRpb0ZvdW5kYXRpb24obGV2ZWwpO1xuICAgIHRoaXMuYnVpbGRYMlNsYWIoKTtcbiAgICB0aGlzLmJ1aWxkQmFsYW5jZVNjYWxlKGxldmVsKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc3BsaXQnKSB7XG4gICAgICB0aGlzLmJ1aWxkVW5zcGxpdEJ4QmxvY2sobGV2ZWwpO1xuICAgICAgdGhpcy5idWlsZFF1YXJyeVBhbmVsKGxldmVsLCBmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncGxhY2VfaGFsdmVzJykge1xuICAgICAgdGhpcy5idWlsZFNsb3RHdWlkZXMobGV2ZWwpO1xuICAgICAgdGhpcy5idWlsZFNwbGl0SGFsdmVzKGxldmVsLCBwbGFjZWRBLCBwbGFjZWRCKTtcbiAgICAgIHRoaXMuYnVpbGRRdWFycnlQYW5lbChsZXZlbCwgZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYWNlX2Nvcm5lcicpIHtcbiAgICAgIHRoaXMuYnVpbGRTbG90R3VpZGVzKGxldmVsKTtcbiAgICAgIHRoaXMuYnVpbGRTcGxpdEhhbHZlcyhsZXZlbCwgJ3JpZ2h0JywgJ2JvdHRvbScpO1xuICAgICAgdGhpcy5idWlsZENvcm5lclRhcmdldEd1aWRlKGxldmVsKTtcbiAgICAgIHRoaXMuYnVpbGRRdWFycnlQYW5lbChsZXZlbCwgdHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnVpbGRTcGxpdEhhbHZlcyhsZXZlbCwgJ3JpZ2h0JywgJ2JvdHRvbScpO1xuICAgICAgdGhpcy5idWlsZENvbXBsZXRlZENvcm5lcihsZXZlbCwgZmFsc2UpO1xuICAgICAgdGhpcy5idWlsZFF1YXJyeVBhbmVsKGxldmVsLCBmYWxzZSk7XG4gICAgICB0aGlzLnNob3dDb21wbGV0aW9uR2xvdyhsZXZlbCwgZmFsc2UpO1xuICAgICAgdGhpcy51cGRhdGVTY2FsZUZvckNvbXBsZXRpb24obGV2ZWwsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUGF0aW9Gb3VuZGF0aW9uKGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBhYnNIYWxmQiA9IE1hdGguYWJzKGxldmVsLmIpIC8gMjtcbiAgICBjb25zdCB0b3RhbFNpZGUgPSBMLnhTbGFiU2l6ZSArIGFic0hhbGZCICogTC51bml0U2l6ZTtcbiAgICBjb25zdCBsZWZ0ID0gTC54MkNlbnRlclggLSBMLnhTbGFiU2l6ZSAvIDI7XG4gICAgY29uc3QgdG9wID0gTC54MkNlbnRlclkgLSBMLnhTbGFiU2l6ZSAvIDI7XG5cbiAgICAvLyBXYXJtIHJlY2Vzc2VkIGxpbWVzdG9uZSBtYXQgZnJhbWluZyB0aGUgc3F1YXJlIHBhdGlvIGFyZWFcbiAgICBjb25zdCBwYWQgPSAyMjtcbiAgICBjb25zdCBtYXQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIG1hdC5maWxsU3R5bGUoMHg0YjM1MWUsIDAuMTYpO1xuICAgIG1hdC5maWxsUm91bmRlZFJlY3QobGVmdCAtIHBhZCArIDQsIHRvcCAtIHBhZCArIDYsIHRvdGFsU2lkZSArIHBhZCAqIDIsIHRvdGFsU2lkZSArIHBhZCAqIDIsIDE2KTtcbiAgICBtYXQuZmlsbFN0eWxlKDB4ZjRlYWQ1LCAwLjgyKTtcbiAgICBtYXQuZmlsbFJvdW5kZWRSZWN0KGxlZnQgLSBwYWQsIHRvcCAtIHBhZCwgdG90YWxTaWRlICsgcGFkICogMiwgdG90YWxTaWRlICsgcGFkICogMiwgMTYpO1xuICAgIG1hdC5saW5lU3R5bGUoMi41LCAweGM0YTI3MiwgMC45KTtcbiAgICBtYXQuc3Ryb2tlUm91bmRlZFJlY3QobGVmdCAtIHBhZCwgdG9wIC0gcGFkLCB0b3RhbFNpZGUgKyBwYWQgKiAyLCB0b3RhbFNpZGUgKyBwYWQgKiAyLCAxNik7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChtYXQpO1xuXG4gICAgLy8gU3VidGxlIHNxdWFyZSBibHVlcHJpbnQgb3V0bGluZVxuICAgIGNvbnN0IGd1aWRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBndWlkZS5saW5lU3R5bGUoMS41LCAweGI1OGU1YSwgMC40NSk7XG4gICAgZ3VpZGUuc3Ryb2tlUmVjdChsZWZ0LCB0b3AsIHRvdGFsU2lkZSwgdG90YWxTaWRlKTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGd1aWRlKTtcblxuICAgIC8vIFRvcCBhbmQgbGVmdCAneCcgZGltZW5zaW9uIGxhYmVscyBhbG9uZyB0aGUgeF4yIHNsYWJcbiAgICBjb25zdCB4VG9wTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoTC54MkNlbnRlclgsIHRvcCAtIDEzLCAneCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM4ZjM4MTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCB4TGVmdExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGxlZnQgLSAxMywgTC54MkNlbnRlclksICd4Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzhmMzgxOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQoW3hUb3BMYWJlbCwgeExlZnRMYWJlbF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFgyU2xhYigpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKEwueDJDZW50ZXJYLCBMLngyQ2VudGVyWSk7XG5cbiAgICAvLyBTb2Z0IGRyb3Agc2hhZG93XG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDQsIDUsIEwueFNsYWJTaXplLCBMLnhTbGFiU2l6ZSwgMHgzYjIyMTAsIDAuMjUpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0aWxlX3gyJyk7XG4gICAgc3ByaXRlLnNldERpc3BsYXlTaXplKEwueFNsYWJTaXplIC8gWDJfT1BBUVVFX1JBVElPLCBMLnhTbGFiU2l6ZSAvIFgyX09QQVFVRV9SQVRJTyk7XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAneFx1MDBCMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLnJvdW5kKEwueFNsYWJTaXplICogMC4yOCl9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmU4JyxcbiAgICAgICAgc3Ryb2tlOiAnIzZjMjQwZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtzaGFkb3csIHNwcml0ZSwgbGFiZWxdKTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGNvbnRhaW5lcik7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVN0cmlwR3JvdXBDb250YWluZXIoXG4gICAgY291bnQ6IG51bWJlcixcbiAgICBpc05lZ2F0aXZlOiBib29sZWFuLFxuICAgIGxhYmVsU3RyOiBzdHJpbmcsXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCB0b3RhbFcgPSBjb3VudCAqIEwudW5pdFNpemU7XG4gICAgY29uc3QgdG90YWxIID0gTC54U2xhYlNpemU7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDMsIDQsIHRvdGFsVywgdG90YWxILCAweDM4MjQxMiwgMC4yMik7XG4gICAgY29udGFpbmVyLmFkZChzaGFkb3cpO1xuXG4gICAgY29uc3QgdGV4S2V5ID0gaXNOZWdhdGl2ZSA/ICd0aWxlX3hfc3RyaXBfbmVnJyA6ICd0aWxlX3hfc3RyaXAnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSAtdG90YWxXIC8gMiArIEwudW5pdFNpemUgKiAoaSArIDAuNSk7XG4gICAgICBjb25zdCBzdHJpcCA9IHRoaXMuYWRkLmltYWdlKHN4LCAwLCB0ZXhLZXkpO1xuICAgICAgc3RyaXAuc2V0RGlzcGxheVNpemUoTC51bml0U2l6ZSAvIFNUUklQX1dfUkFUSU8sIHRvdGFsSCAvIFNUUklQX0hfUkFUSU8pO1xuICAgICAgY29udGFpbmVyLmFkZChzdHJpcCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3Ryb2tlQ29sb3IgPSBpc05lZ2F0aXZlID8gJyMyMjMzNDQnIDogJyM2YzQ0MGEnO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5tYXgoMTYsIE1hdGgucm91bmQoTC51bml0U2l6ZSAqIDAuNzIpKX1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZhZjAnLFxuICAgICAgICBzdHJva2U6IHN0cm9rZUNvbG9yLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGxhYmVsLnNldE5hbWUoJ3N0cmlwTGFiZWwnKTtcbiAgICBjb250YWluZXIuYWRkKGxhYmVsKTtcblxuICAgIHJldHVybiBjb250YWluZXI7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVW5zcGxpdEJ4QmxvY2sobGV2ZWw6IExldmVsQ29uZmlnKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGFic0IgPSBNYXRoLmFicyhsZXZlbC5iKTtcbiAgICBjb25zdCBpc05lZyA9IGxldmVsLmIgPCAwO1xuICAgIGNvbnN0IHRvdGFsVyA9IGFic0IgKiBMLnVuaXRTaXplO1xuICAgIGNvbnN0IHRvdGFsSCA9IEwueFNsYWJTaXplO1xuXG4gICAgLy8gUG9zaXRpb24gc2xpZ2h0bHkgdG8gdGhlIHJpZ2h0IG9mIHheMiwgY2xhbXBlZCBpbnNpZGUgbGVmdCB3b3Jrc3BhY2VcbiAgICBjb25zdCBpZGVhbFggPSBMLngyQ2VudGVyWCArIEwueFNsYWJTaXplIC8gMiArIHRvdGFsVyAvIDIgKyAyNDtcbiAgICBjb25zdCBtYXhBbGxvd2VkWCA9IEwuaXNQb3J0cmFpdCA/IEwud2lkdGggLSB0b3RhbFcgLyAyIC0gMTggOiBMLndpZHRoICogMC41NCAtIHRvdGFsVyAvIDI7XG4gICAgY29uc3QgYmxvY2tYID0gTWF0aC5taW4oaWRlYWxYLCBtYXhBbGxvd2VkWCk7XG4gICAgY29uc3QgYmxvY2tZID0gTC54MkNlbnRlclk7XG5cbiAgICBjb25zdCBsYWJlbFN0ciA9IGAke2lzTmVnID8gJ1x1MjIxMicgOiAnJ30ke2Fic0J9eGA7XG4gICAgY29uc3QgYmxvY2sgPSB0aGlzLmNyZWF0ZVN0cmlwR3JvdXBDb250YWluZXIoYWJzQiwgaXNOZWcsIGxhYmVsU3RyKTtcbiAgICBibG9jay5zZXRQb3NpdGlvbihibG9ja1gsIGJsb2NrWSk7XG5cbiAgICAvLyBHb2xkZW4gZGFzaGVkIGNoaXNlbCBjdXQgbGluZSByaWdodCBkb3duIHRoZSBjZW50ZXJcbiAgICBjb25zdCBjdXRMaW5lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjdXRMaW5lLmxpbmVTdHlsZSgzLCAweGZmZjBhNiwgMC45NSk7XG4gICAgY29uc3QgZGFzaExlbiA9IDg7XG4gICAgY29uc3QgZ2FwTGVuID0gNjtcbiAgICBmb3IgKGxldCB5ID0gLXRvdGFsSCAvIDIgLSA2OyB5IDwgdG90YWxIIC8gMiArIDY7IHkgKz0gZGFzaExlbiArIGdhcExlbikge1xuICAgICAgY3V0TGluZS5iZWdpblBhdGgoKTtcbiAgICAgIGN1dExpbmUubW92ZVRvKDAsIHkpO1xuICAgICAgY3V0TGluZS5saW5lVG8oMCwgTWF0aC5taW4oeSArIGRhc2hMZW4sIHRvdGFsSCAvIDIgKyA2KSk7XG4gICAgICBjdXRMaW5lLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gICAgYmxvY2suYWRkKGN1dExpbmUpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgaGl0IGFyZWFcbiAgICBjb25zdCBoaXRXID0gTWF0aC5tYXgodG90YWxXICsgMjQsIDY4KTtcbiAgICBjb25zdCBoaXRIID0gTWF0aC5tYXgodG90YWxIICsgMjQsIDY4KTtcbiAgICBibG9jay5zZXRTaXplKGhpdFcsIGhpdEgpO1xuICAgIGJsb2NrLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBibG9jay5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMucGhhc2UgIT09ICdzcGxpdCcgfHwgdGhpcy5pc1RyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICAgIHRoaXMudHJpZ2dlclNwbGl0KCk7XG4gICAgfSk7XG4gICAgYmxvY2sub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdzcGxpdCcpIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGJsb2NrLCBzY2FsZTogMS4wMywgZHVyYXRpb246IDEyMCB9KTtcbiAgICB9KTtcbiAgICBibG9jay5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnc3BsaXQnKSB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBibG9jaywgc2NhbGU6IDEuMCwgZHVyYXRpb246IDEyMCB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYm9hcmRMYXllci5hZGQoYmxvY2spO1xuICAgIHRoaXMudW5zcGxpdEJsb2NrID0gYmxvY2s7XG5cbiAgICAvLyBGbG9hdGluZyBDaGlzZWwgQmFkZ2UgYWJvdmUgdGhlIGN1dCBsaW5lXG4gICAgY29uc3QgYmFkZ2VZID0gYmxvY2tZIC0gdG90YWxIIC8gMiAtIDI4O1xuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKGJsb2NrWCwgYmFkZ2VZKTtcbiAgICBiYWRnZS5zZXREYXRhKCdiYXNlWScsIGJhZGdlWSk7XG5cbiAgICBjb25zdCBwaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwaWxsLmZpbGxTdHlsZSgweDJmMjAxNCwgMC45KTtcbiAgICBwaWxsLmZpbGxSb3VuZGVkUmVjdCgtNTIsIC0xOCwgMTA0LCAzNiwgMTgpO1xuICAgIHBpbGwubGluZVN0eWxlKDIsIDB4ZjVjYzVkLCAwLjk1KTtcbiAgICBwaWxsLnN0cm9rZVJvdW5kZWRSZWN0KC01MiwgLTE4LCAxMDQsIDM2LCAxOCk7XG5cbiAgICBjb25zdCBjaGlzZWxJY29uID0gdGhpcy5hZGQuaW1hZ2UoLTI4LCAwLCAnbWFzb25fY2hpc2VsJykuc2V0RGlzcGxheVNpemUoMjYsIDI2KTtcbiAgICBjb25zdCBzcGxpdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTIsIDAsICdTUExJVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTlhNycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYmFkZ2UuYWRkKFtwaWxsLCBjaGlzZWxJY29uLCBzcGxpdFRleHRdKTtcbiAgICBiYWRnZS5zZXRTaXplKDExMiwgNDQpO1xuICAgIGJhZGdlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBiYWRnZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMucGhhc2UgIT09ICdzcGxpdCcgfHwgdGhpcy5pc1RyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICAgIHRoaXMudHJpZ2dlclNwbGl0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGJhZGdlKTtcbiAgICB0aGlzLmNoaXNlbEJhZGdlID0gYmFkZ2U7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTcGxpdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NwbGl0JyB8fCB0aGlzLmlzVHJhbnNpdGlvbmluZyB8fCAhdGhpcy51bnNwbGl0QmxvY2spIHJldHVybjtcbiAgICB0aGlzLmlzVHJhbnNpdGlvbmluZyA9IHRydWU7XG4gICAgYXVkaW8ucGxheVNmeCgnc3BsaXQnKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSg5MCwgMC4wMDI4KTtcblxuICAgIGNvbnN0IGJ4ID0gdGhpcy51bnNwbGl0QmxvY2sueDtcbiAgICBjb25zdCBieSA9IHRoaXMudW5zcGxpdEJsb2NrLnk7XG4gICAgdGhpcy5zcGF3blN0b25lRHVzdChieCwgYnksIDE0LCAweGVkZDM5Yik7XG5cbiAgICB0aGlzLnVuc3BsaXRCbG9jay5kZXN0cm95KCk7XG4gICAgdGhpcy51bnNwbGl0QmxvY2sgPSBudWxsO1xuICAgIGlmICh0aGlzLmNoaXNlbEJhZGdlKSB7XG4gICAgICB0aGlzLmNoaXNlbEJhZGdlLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuY2hpc2VsQmFkZ2UgPSBudWxsO1xuICAgIH1cblxuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5waGFzZSA9ICdwbGFjZV9oYWx2ZXMnO1xuICAgIHRoaXMuYnVpbGRTbG90R3VpZGVzKGxldmVsKTtcbiAgICB0aGlzLmJ1aWxkU3BsaXRIYWx2ZXMobGV2ZWwsIG51bGwsIG51bGwsIHsgc3RhcnRYOiBieCwgc3RhcnRZOiBieSB9KTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNjAsICgpID0+IHtcbiAgICAgIHRoaXMuaXNUcmFuc2l0aW9uaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmhvb2tzLm9uUGhhc2VDaGFuZ2UodGhpcy5sZXZlbEluZGV4LCB0aGlzLnBoYXNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTbG90R3VpZGVzKGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBhYnNIYWxmQiA9IE1hdGguYWJzKGxldmVsLmIpIC8gMjtcbiAgICBjb25zdCBoYWxmVGhpY2sgPSBhYnNIYWxmQiAqIEwudW5pdFNpemU7XG4gICAgY29uc3Qgc2lnblN0ciA9IGxldmVsLmIgPj0gMCA/IGArJHthYnNIYWxmQn14YCA6IGBcdTIyMTIke2Fic0hhbGZCfXhgO1xuXG4gICAgY29uc3QgbWFrZUd1aWRlID0gKHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgc2xvdDogJ3JpZ2h0JyB8ICdib3R0b20nKSA9PiB7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGY1Y2M1ZCwgMC4xNik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgNik7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZDQ5YjQ2LCAwLjg1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDYpO1xuXG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBzaWduU3RyLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM3YTUyMTYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGMuYWRkKFtnLCB0eHRdKTtcbiAgICAgIGMuc2V0U2l6ZShNYXRoLm1heCh3LCA0OCksIE1hdGgubWF4KGgsIDQ4KSk7XG4gICAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGMub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMucGhhc2UgIT09ICdwbGFjZV9oYWx2ZXMnKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGFscmVhZHlGaWxsZWQgPSB0aGlzLmhhbGZQaWVjZXMuc29tZSgocCkgPT4gcC5wbGFjZWRTbG90ID09PSBzbG90KTtcbiAgICAgICAgaWYgKGFscmVhZHlGaWxsZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgZnJlZVBpZWNlID0gdGhpcy5oYWxmUGllY2VzLmZpbmQoKHApID0+IHAucGxhY2VkU2xvdCA9PT0gbnVsbCk7XG4gICAgICAgIGlmIChmcmVlUGllY2UpIHtcbiAgICAgICAgICB0aGlzLnNuYXBIYWxmVG9TbG90KGZyZWVQaWVjZSwgc2xvdCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGMpO1xuICAgICAgcmV0dXJuIGM7XG4gICAgfTtcblxuICAgIHRoaXMucmlnaHRTbG90R3VpZGUgPSBtYWtlR3VpZGUoTC5yaWdodFNsb3RYLCBMLnJpZ2h0U2xvdFksIGhhbGZUaGljaywgTC54U2xhYlNpemUsICdyaWdodCcpO1xuICAgIHRoaXMuYm90dG9tU2xvdEd1aWRlID0gbWFrZUd1aWRlKEwuYm90dG9tU2xvdFgsIEwuYm90dG9tU2xvdFksIEwueFNsYWJTaXplLCBoYWxmVGhpY2ssICdib3R0b20nKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTcGxpdEhhbHZlcyhcbiAgICBsZXZlbDogTGV2ZWxDb25maWcsXG4gICAgcGxhY2VkQTogJ3JpZ2h0JyB8ICdib3R0b20nIHwgbnVsbCxcbiAgICBwbGFjZWRCOiAncmlnaHQnIHwgJ2JvdHRvbScgfCBudWxsLFxuICAgIGFuaW1hdGVGcm9tPzogeyBzdGFydFg6IG51bWJlcjsgc3RhcnRZOiBudW1iZXIgfSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGFic0hhbGZCID0gTWF0aC5hYnMobGV2ZWwuYikgLyAyO1xuICAgIGNvbnN0IGlzTmVnID0gbGV2ZWwuYiA8IDA7XG4gICAgY29uc3QgaGFsZlRoaWNrID0gYWJzSGFsZkIgKiBMLnVuaXRTaXplO1xuICAgIGNvbnN0IGxhYmVsU3RyID0gYCR7aXNOZWcgPyAnXHUyMjEyJyA6ICcnfSR7YWJzSGFsZkJ9eGA7XG5cbiAgICBjb25zdCBzdGFnaW5nQSA9IHtcbiAgICAgIHg6IE1hdGgubWluKEwucmlnaHRTbG90WCArIGhhbGZUaGljayAqIDAuNTUgKyAyNCwgTC5pc1BvcnRyYWl0ID8gTC53aWR0aCAtIGhhbGZUaGljayAvIDIgLSAxNCA6IEwud2lkdGggKiAwLjU0IC0gaGFsZlRoaWNrIC8gMiksXG4gICAgICB5OiBMLngyQ2VudGVyWSAtIDEyLFxuICAgIH07XG4gICAgY29uc3Qgc3RhZ2luZ0IgPSB7XG4gICAgICB4OiBMLmJvdHRvbVNsb3RYICsgMTgsXG4gICAgICB5OiBMLmJvdHRvbVNsb3RZICsgaGFsZlRoaWNrICogMC41NSArIDIwLFxuICAgIH07XG5cbiAgICBjb25zdCBzcGVjczogQXJyYXk8e1xuICAgICAgaWQ6ICdBJyB8ICdCJztcbiAgICAgIGhvbWVYOiBudW1iZXI7XG4gICAgICBob21lWTogbnVtYmVyO1xuICAgICAgcGxhY2VkU2xvdDogJ3JpZ2h0JyB8ICdib3R0b20nIHwgbnVsbDtcbiAgICAgIGluaXRpYWxBbmdsZTogbnVtYmVyO1xuICAgIH0+ID0gW1xuICAgICAgeyBpZDogJ0EnLCBob21lWDogc3RhZ2luZ0EueCwgaG9tZVk6IHN0YWdpbmdBLnksIHBsYWNlZFNsb3Q6IHBsYWNlZEEsIGluaXRpYWxBbmdsZTogMCB9LFxuICAgICAgeyBpZDogJ0InLCBob21lWDogc3RhZ2luZ0IueCwgaG9tZVk6IHN0YWdpbmdCLnksIHBsYWNlZFNsb3Q6IHBsYWNlZEIsIGluaXRpYWxBbmdsZTogOTAgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5oYWxmUGllY2VzID0gW107XG4gICAgZm9yIChjb25zdCBzIG9mIHNwZWNzKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmNyZWF0ZVN0cmlwR3JvdXBDb250YWluZXIoYWJzSGFsZkIsIGlzTmVnLCBsYWJlbFN0cik7XG4gICAgICBjb25zdCBoaXRXID0gTWF0aC5tYXgoaGFsZlRoaWNrICsgMTgsIDU0KTtcbiAgICAgIGNvbnN0IGhpdEggPSBNYXRoLm1heChMLnhTbGFiU2l6ZSArIDEwLCA1NCk7XG4gICAgICBjb250YWluZXIuc2V0U2l6ZShoaXRXLCBoaXRIKTtcblxuICAgICAgY29uc3QgcGllY2U6IEhhbGZTdHJpcFBpZWNlID0ge1xuICAgICAgICBpZDogcy5pZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBob21lWDogcy5ob21lWCxcbiAgICAgICAgaG9tZVk6IHMuaG9tZVksXG4gICAgICAgIHBsYWNlZFNsb3Q6IHMucGxhY2VkU2xvdCxcbiAgICAgICAgZHJhZ1N0YXJ0WDogMCxcbiAgICAgICAgZHJhZ1N0YXJ0WTogMCxcbiAgICAgICAgd2FzRHJhZ2dlZDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICBpZiAocy5wbGFjZWRTbG90ID09PSAncmlnaHQnKSB7XG4gICAgICAgIGNvbnRhaW5lci5zZXRQb3NpdGlvbihMLnJpZ2h0U2xvdFgsIEwucmlnaHRTbG90WSk7XG4gICAgICAgIGNvbnRhaW5lci5zZXRBbmdsZSgwKTtcbiAgICAgIH0gZWxzZSBpZiAocy5wbGFjZWRTbG90ID09PSAnYm90dG9tJykge1xuICAgICAgICBjb250YWluZXIuc2V0UG9zaXRpb24oTC5ib3R0b21TbG90WCwgTC5ib3R0b21TbG90WSk7XG4gICAgICAgIGNvbnRhaW5lci5zZXRBbmdsZSg5MCk7XG4gICAgICAgIGNvbnN0IGxibCA9IGNvbnRhaW5lci5nZXRCeU5hbWUoJ3N0cmlwTGFiZWwnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGw7XG4gICAgICAgIGlmIChsYmwpIGxibC5zZXRBbmdsZSgtOTApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKGFuaW1hdGVGcm9tKSB7XG4gICAgICAgICAgY29udGFpbmVyLnNldFBvc2l0aW9uKGFuaW1hdGVGcm9tLnN0YXJ0WCwgYW5pbWF0ZUZyb20uc3RhcnRZKTtcbiAgICAgICAgICBjb250YWluZXIuc2V0QW5nbGUoMCk7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgICAgIHg6IHMuaG9tZVgsXG4gICAgICAgICAgICB5OiBzLmhvbWVZLFxuICAgICAgICAgICAgYW5nbGU6IHMuaW5pdGlhbEFuZ2xlLFxuICAgICAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgICAgICAgY29uc3QgbGJsID0gY29udGFpbmVyLmdldEJ5TmFtZSgnc3RyaXBMYWJlbCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbDtcbiAgICAgICAgICAgICAgaWYgKGxibCkgbGJsLnNldEFuZ2xlKC1jb250YWluZXIuYW5nbGUpO1xuICAgICAgICAgICAgfSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb250YWluZXIuc2V0UG9zaXRpb24ocy5ob21lWCwgcy5ob21lWSk7XG4gICAgICAgICAgY29udGFpbmVyLnNldEFuZ2xlKHMuaW5pdGlhbEFuZ2xlKTtcbiAgICAgICAgICBjb25zdCBsYmwgPSBjb250YWluZXIuZ2V0QnlOYW1lKCdzdHJpcExhYmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsO1xuICAgICAgICAgIGlmIChsYmwpIGxibC5zZXRBbmdsZSgtcy5pbml0aWFsQW5nbGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgZHJhZ2dhYmxlOiB0cnVlLCB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICB0aGlzLmlucHV0LnNldERyYWdnYWJsZShjb250YWluZXIpO1xuXG4gICAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMucGhhc2UgIT09ICdwbGFjZV9oYWx2ZXMnIHx8IHBpZWNlLnBsYWNlZFNsb3QpIHJldHVybjtcbiAgICAgICAgICBwaWVjZS5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgICAgIHBpZWNlLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICAgICAgcGllY2Uud2FzRHJhZ2dlZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuYm9hcmRMYXllci5icmluZ1RvVG9wKGNvbnRhaW5lcik7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnRhaW5lci5vbignZHJhZycsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy5pc1BsYXlpbmcgfHwgdGhpcy5waGFzZSAhPT0gJ3BsYWNlX2hhbHZlcycgfHwgcGllY2UucGxhY2VkU2xvdCkgcmV0dXJuO1xuICAgICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBpZWNlLmRyYWdTdGFydFgsIHBpZWNlLmRyYWdTdGFydFksIHBvaW50ZXIueCwgcG9pbnRlci55KSA+IDgpIHtcbiAgICAgICAgICAgIHBpZWNlLndhc0RyYWdnZWQgPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb250YWluZXIuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgICAgICBjb25zdCBkaXN0UiA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oZHJhZ1gsIGRyYWdZLCBMLnJpZ2h0U2xvdFgsIEwucmlnaHRTbG90WSk7XG4gICAgICAgICAgY29uc3QgZGlzdEIgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGRyYWdYLCBkcmFnWSwgTC5ib3R0b21TbG90WCwgTC5ib3R0b21TbG90WSk7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBkaXN0QiA8IGRpc3RSID8gOTAgOiAwO1xuICAgICAgICAgIGNvbnRhaW5lci5zZXRBbmdsZShQaGFzZXIuTWF0aC5MaW5lYXIoY29udGFpbmVyLmFuZ2xlLCB0YXJnZXRBbmdsZSwgMC4yNSkpO1xuICAgICAgICAgIGNvbnN0IGxibCA9IGNvbnRhaW5lci5nZXRCeU5hbWUoJ3N0cmlwTGFiZWwnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGw7XG4gICAgICAgICAgaWYgKGxibCkgbGJsLnNldEFuZ2xlKC1jb250YWluZXIuYW5nbGUpO1xuICAgICAgICB9KTtcblxuICAgICAgICBjb250YWluZXIub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMucGhhc2UgIT09ICdwbGFjZV9oYWx2ZXMnIHx8IHBpZWNlLnBsYWNlZFNsb3QpIHJldHVybjtcbiAgICAgICAgICBpZiAoIXBpZWNlLndhc0RyYWdnZWQpIHtcbiAgICAgICAgICAgIGNvbnN0IHJpZ2h0VGFrZW4gPSB0aGlzLmhhbGZQaWVjZXMuc29tZSgocCkgPT4gcC5wbGFjZWRTbG90ID09PSAncmlnaHQnKTtcbiAgICAgICAgICAgIGNvbnN0IGJvdHRvbVRha2VuID0gdGhpcy5oYWxmUGllY2VzLnNvbWUoKHApID0+IHAucGxhY2VkU2xvdCA9PT0gJ2JvdHRvbScpO1xuICAgICAgICAgICAgY29uc3QgcHJlZmVycmVkOiAncmlnaHQnIHwgJ2JvdHRvbScgPVxuICAgICAgICAgICAgICBzLmlkID09PSAnQScgPyAoIXJpZ2h0VGFrZW4gPyAncmlnaHQnIDogJ2JvdHRvbScpIDogIWJvdHRvbVRha2VuID8gJ2JvdHRvbScgOiAncmlnaHQnO1xuICAgICAgICAgICAgdGhpcy5zbmFwSGFsZlRvU2xvdChwaWVjZSwgcHJlZmVycmVkKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBjb25zdCBkaXN0UiA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oY29udGFpbmVyLngsIGNvbnRhaW5lci55LCBMLnJpZ2h0U2xvdFgsIEwucmlnaHRTbG90WSk7XG4gICAgICAgICAgY29uc3QgZGlzdEIgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGNvbnRhaW5lci54LCBjb250YWluZXIueSwgTC5ib3R0b21TbG90WCwgTC5ib3R0b21TbG90WSk7XG4gICAgICAgICAgY29uc3Qgc25hcFJhZGl1cyA9IE1hdGgubWF4KEwueFNsYWJTaXplICogMC42NSwgODUpO1xuICAgICAgICAgIGNvbnN0IHJpZ2h0RnJlZSA9ICF0aGlzLmhhbGZQaWVjZXMuc29tZSgocCkgPT4gcC5wbGFjZWRTbG90ID09PSAncmlnaHQnKTtcbiAgICAgICAgICBjb25zdCBib3R0b21GcmVlID0gIXRoaXMuaGFsZlBpZWNlcy5zb21lKChwKSA9PiBwLnBsYWNlZFNsb3QgPT09ICdib3R0b20nKTtcblxuICAgICAgICAgIGlmIChkaXN0UiA8PSBkaXN0QiAmJiBkaXN0UiA8IHNuYXBSYWRpdXMgJiYgcmlnaHRGcmVlKSB7XG4gICAgICAgICAgICB0aGlzLnNuYXBIYWxmVG9TbG90KHBpZWNlLCAncmlnaHQnKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGRpc3RCIDwgc25hcFJhZGl1cyAmJiBib3R0b21GcmVlKSB7XG4gICAgICAgICAgICB0aGlzLnNuYXBIYWxmVG9TbG90KHBpZWNlLCAnYm90dG9tJyk7XG4gICAgICAgICAgfSBlbHNlIGlmIChkaXN0UiA8IHNuYXBSYWRpdXMgJiYgcmlnaHRGcmVlKSB7XG4gICAgICAgICAgICB0aGlzLnNuYXBIYWxmVG9TbG90KHBpZWNlLCAncmlnaHQnKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICAgICAgICB4OiBwaWVjZS5ob21lWCxcbiAgICAgICAgICAgICAgeTogcGllY2UuaG9tZVksXG4gICAgICAgICAgICAgIGFuZ2xlOiBzLmluaXRpYWxBbmdsZSxcbiAgICAgICAgICAgICAgZHVyYXRpb246IDIwMCxcbiAgICAgICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICAgICAgICBvblVwZGF0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IGxibCA9IGNvbnRhaW5lci5nZXRCeU5hbWUoJ3N0cmlwTGFiZWwnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGw7XG4gICAgICAgICAgICAgICAgaWYgKGxibCkgbGJsLnNldEFuZ2xlKC1jb250YWluZXIuYW5nbGUpO1xuICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5ib2FyZExheWVyLmFkZChjb250YWluZXIpO1xuICAgICAgdGhpcy5oYWxmUGllY2VzLnB1c2gocGllY2UpO1xuICAgIH1cblxuICAgIC8vIEFkZCBlZGdlIGRpbWVuc2lvbiBsYWJlbHMgZm9yIGFscmVhZHkgcGxhY2VkIGhhbHZlc1xuICAgIGlmIChwbGFjZWRBID09PSAncmlnaHQnIHx8IHBsYWNlZEIgPT09ICdyaWdodCcpIHtcbiAgICAgIHRoaXMuYWRkSGFsZkVkZ2VMYWJlbChsZXZlbCwgJ3JpZ2h0Jyk7XG4gICAgfVxuICAgIGlmIChwbGFjZWRBID09PSAnYm90dG9tJyB8fCBwbGFjZWRCID09PSAnYm90dG9tJykge1xuICAgICAgdGhpcy5hZGRIYWxmRWRnZUxhYmVsKGxldmVsLCAnYm90dG9tJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZGRIYWxmRWRnZUxhYmVsKGxldmVsOiBMZXZlbENvbmZpZywgc2xvdDogJ3JpZ2h0JyB8ICdib3R0b20nKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IG0gPSBnZXRMZXZlbE1hdGgobGV2ZWwpO1xuICAgIGNvbnN0IGxhYmVsVGV4dCA9IGAke20uYlNpZ259JHttLmFic0hhbGZCfWA7XG4gICAgY29uc3QgY29sb3IgPSBsZXZlbC5iID49IDAgPyAnIzhmNWQxMScgOiAnIzM1NTA2OCc7XG4gICAgY29uc3QgdG9wID0gTC54MkNlbnRlclkgLSBMLnhTbGFiU2l6ZSAvIDI7XG4gICAgY29uc3QgbGVmdCA9IEwueDJDZW50ZXJYIC0gTC54U2xhYlNpemUgLyAyO1xuXG4gICAgY29uc3QgbGJsID1cbiAgICAgIHNsb3QgPT09ICdyaWdodCdcbiAgICAgICAgPyB0aGlzLmFkZC50ZXh0KEwucmlnaHRTbG90WCwgdG9wIC0gMTMsIGxhYmVsVGV4dCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcixcbiAgICAgICAgICB9KVxuICAgICAgICA6IHRoaXMuYWRkLnRleHQobGVmdCAtIDE1LCBMLmJvdHRvbVNsb3RZLCBsYWJlbFRleHQsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3IsXG4gICAgICAgICAgfSk7XG4gICAgbGJsLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQobGJsKTtcbiAgfVxuXG4gIHByaXZhdGUgc25hcEhhbGZUb1Nsb3QocGllY2U6IEhhbGZTdHJpcFBpZWNlLCBzbG90OiAncmlnaHQnIHwgJ2JvdHRvbScpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgcGllY2UucGxhY2VkU2xvdCA9IHNsb3Q7XG4gICAgcGllY2UuY29udGFpbmVyLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuXG4gICAgY29uc3QgdGFyZ2V0WCA9IHNsb3QgPT09ICdyaWdodCcgPyBMLnJpZ2h0U2xvdFggOiBMLmJvdHRvbVNsb3RYO1xuICAgIGNvbnN0IHRhcmdldFkgPSBzbG90ID09PSAncmlnaHQnID8gTC5yaWdodFNsb3RZIDogTC5ib3R0b21TbG90WTtcbiAgICBjb25zdCB0YXJnZXRBbmdsZSA9IHNsb3QgPT09ICdyaWdodCcgPyAwIDogOTA7XG5cbiAgICBpZiAoc2xvdCA9PT0gJ3JpZ2h0JyAmJiB0aGlzLnJpZ2h0U2xvdEd1aWRlKSB7XG4gICAgICB0aGlzLnJpZ2h0U2xvdEd1aWRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICBpZiAoc2xvdCA9PT0gJ2JvdHRvbScgJiYgdGhpcy5ib3R0b21TbG90R3VpZGUpIHtcbiAgICAgIHRoaXMuYm90dG9tU2xvdEd1aWRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIGF1ZGlvLnBsYXlTZngoJ3BsYWNlJyk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHBpZWNlLmNvbnRhaW5lcixcbiAgICAgIHg6IHRhcmdldFgsXG4gICAgICB5OiB0YXJnZXRZLFxuICAgICAgYW5nbGU6IHRhcmdldEFuZ2xlLFxuICAgICAgZHVyYXRpb246IDIyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbGJsID0gcGllY2UuY29udGFpbmVyLmdldEJ5TmFtZSgnc3RyaXBMYWJlbCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbDtcbiAgICAgICAgaWYgKGxibCkgbGJsLnNldEFuZ2xlKC1waWVjZS5jb250YWluZXIuYW5nbGUpO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICAgICAgdGhpcy5zcGF3blN0b25lRHVzdCh0YXJnZXRYLCB0YXJnZXRZLCAxMCwgMHhlYWQ0YTIpO1xuICAgICAgICB0aGlzLmFkZEhhbGZFZGdlTGFiZWwobGV2ZWwsIHNsb3QpO1xuXG4gICAgICAgIGNvbnN0IGFsbFBsYWNlZCA9IHRoaXMuaGFsZlBpZWNlcy5ldmVyeSgocCkgPT4gcC5wbGFjZWRTbG90ICE9PSBudWxsKTtcbiAgICAgICAgaWYgKGFsbFBsYWNlZCAmJiB0aGlzLnBoYXNlID09PSAncGxhY2VfaGFsdmVzJykge1xuICAgICAgICAgIHRoaXMucGhhc2UgPSAncGxhY2VfY29ybmVyJztcbiAgICAgICAgICB0aGlzLmJ1aWxkQ29ybmVyVGFyZ2V0R3VpZGUobGV2ZWwpO1xuICAgICAgICAgIHRoaXMuYnVpbGRRdWFycnlQYW5lbChsZXZlbCwgdHJ1ZSk7XG4gICAgICAgICAgdGhpcy5ob29rcy5vblBoYXNlQ2hhbmdlKHRoaXMubGV2ZWxJbmRleCwgdGhpcy5waGFzZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ29ybmVyVGFyZ2V0R3VpZGUobGV2ZWw6IExldmVsQ29uZmlnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29ybmVyR3VpZGUpIHtcbiAgICAgIHRoaXMuY29ybmVyR3VpZGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5jb3JuZXJHdWlkZSA9IG51bGw7XG4gICAgfVxuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBhYnNIYWxmQiA9IE1hdGguYWJzKGxldmVsLmIpIC8gMjtcbiAgICBjb25zdCBzaWRlID0gYWJzSGFsZkIgKiBMLnVuaXRTaXplO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcihMLmNvcm5lckNlbnRlclgsIEwuY29ybmVyQ2VudGVyWSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHgxNjhmOTksIDAuMTQpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1zaWRlIC8gMiwgLXNpZGUgLyAyLCBzaWRlLCBzaWRlLCA2KTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDE2OGY5OSwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1zaWRlIC8gMiwgLXNpZGUgLyAyLCBzaWRlLCBzaWRlLCA2KTtcblxuICAgIGNvbnN0IHFNYXJrID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGAke2Fic0hhbGZCfVx1MDBENyR7YWJzSGFsZkJ9XFxuP2AsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLm1heCgxNCwgTWF0aC5yb3VuZChzaWRlICogMC4yNikpfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzBlNmI3MycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjLmFkZChbZywgcU1hcmtdKTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGMpO1xuICAgIHRoaXMuY29ybmVyR3VpZGUgPSBjO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGMsXG4gICAgICBhbHBoYTogMC42MixcbiAgICAgIGR1cmF0aW9uOiA3NTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUXVhcnJ5UGFuZWwobGV2ZWw6IExldmVsQ29uZmlnLCBpbnRlcmFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucXVhcnJ5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucXVhcnJ5UGllY2VzID0gW107XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gTWVkaXRlcnJhbmVhbiBzdG9uZSBxdWFycnkgdHJheSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgdHJheSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdHJheS5maWxsU3R5bGUoMHgzZTJhMTYsIDAuMjIpO1xuICAgIHRyYXkuZmlsbFJvdW5kZWRSZWN0KEwucXVhcnJ5WCAtIEwucXVhcnJ5VyAvIDIgKyAzLCBMLnF1YXJyeVkgLSBMLnF1YXJyeUggLyAyICsgNSwgTC5xdWFycnlXLCBMLnF1YXJyeUgsIDE2KTtcbiAgICB0cmF5LmZpbGxTdHlsZSgweGY4ZjBkZiwgMC45Mik7XG4gICAgdHJheS5maWxsUm91bmRlZFJlY3QoTC5xdWFycnlYIC0gTC5xdWFycnlXIC8gMiwgTC5xdWFycnlZIC0gTC5xdWFycnlIIC8gMiwgTC5xdWFycnlXLCBMLnF1YXJyeUgsIDE2KTtcbiAgICB0cmF5LmxpbmVTdHlsZSgyLjUsIGludGVyYWN0aXZlID8gMHgxNjhmOTkgOiAweGM5YTY3NSwgMC45NSk7XG4gICAgdHJheS5zdHJva2VSb3VuZGVkUmVjdChMLnF1YXJyeVggLSBMLnF1YXJyeVcgLyAyLCBMLnF1YXJyeVkgLSBMLnF1YXJyeUggLyAyLCBMLnF1YXJyeVcsIEwucXVhcnJ5SCwgMTYpO1xuICAgIHRoaXMucXVhcnJ5TGF5ZXIuYWRkKHRyYXkpO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gaW50ZXJhY3RpdmVcbiAgICAgID8gJ0NPUk5FUiBTVE9ORSBRVUFSUlkgXHUyMDE0IFBpY2sgKGIvMilcdTAwQjInXG4gICAgICA6IHRoaXMucGhhc2UgPT09ICdjb21wbGV0ZSdcbiAgICAgICAgPyAnU1FVQVJFIENPTVBMRVRFRCdcbiAgICAgICAgOiAnQ09STkVSIFNUT05FIFFVQVJSWSAoUGxhY2UgaGFsdmVzIGZpcnN0KSc7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoTC5xdWFycnlYLCBMLnF1YXJyeVkgLSBMLnF1YXJyeUggLyAyICsgMTcsIHRpdGxlVGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5pc1BvcnRyYWl0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGludGVyYWN0aXZlID8gJyMwZTZiNzMnIDogJyM3YTVkM2UnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnF1YXJyeUxheWVyLmFkZChoZWFkZXIpO1xuXG4gICAgY29uc3QgY29scyA9IDI7XG4gICAgY29uc3Qgcm93cyA9IDI7XG4gICAgY29uc3QgaW5uZXJUb3AgPSBMLnF1YXJyeVkgLSBMLnF1YXJyeUggLyAyICsgMzI7XG4gICAgY29uc3QgaW5uZXJIID0gTC5xdWFycnlIIC0gNDA7XG4gICAgY29uc3QgY2VsbFcgPSAoTC5xdWFycnlXIC0gMjQpIC8gY29scztcbiAgICBjb25zdCBjZWxsSCA9IGlubmVySCAvIHJvd3M7XG5cbiAgICBsZXZlbC5jb3JuZXJPcHRpb25zLmZvckVhY2goKG9wdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSBjb2xzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgIGNvbnN0IGN4ID0gTC5xdWFycnlYIC0gTC5xdWFycnlXIC8gMiArIDEyICsgY2VsbFcgKiAoY29sICsgMC41KTtcbiAgICAgIGNvbnN0IGN5ID0gaW5uZXJUb3AgKyBjZWxsSCAqIChyb3cgKyAwLjUpO1xuXG4gICAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBjeSk7XG4gICAgICBjb25zdCBjYXJkVyA9IGNlbGxXIC0gMTA7XG4gICAgICBjb25zdCBjYXJkSCA9IGNlbGxIIC0gODtcblxuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYmcuZmlsbFN0eWxlKGludGVyYWN0aXZlID8gMHhmZmZmZmYgOiAweGVmZTVkMiwgaW50ZXJhY3RpdmUgPyAwLjg1IDogMC42KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEwKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgxLjgsIGludGVyYWN0aXZlID8gMHg3M2I3YmQgOiAweGQzYmU5YywgMC45KTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTApO1xuICAgICAgY2FyZC5hZGQoYmcpO1xuXG4gICAgICAvLyBNaW5pIHR1cnF1b2lzZSB0aWxlIGNsdXN0ZXIgcHJldmlld1xuICAgICAgY29uc3QgbWF4R3JpZFcgPSBjYXJkVyAqIDAuNDg7XG4gICAgICBjb25zdCBtYXhHcmlkSCA9IGNhcmRIIC0gMTQ7XG4gICAgICBjb25zdCB0aWxlUHggPSBNYXRoLm1pbihtYXhHcmlkVyAvIG9wdC5jb2xzLCBtYXhHcmlkSCAvIG9wdC5yb3dzLCAyMik7XG4gICAgICBjb25zdCBncmlkVyA9IHRpbGVQeCAqIG9wdC5jb2xzO1xuICAgICAgY29uc3QgZ3JpZEggPSB0aWxlUHggKiBvcHQucm93cztcbiAgICAgIGNvbnN0IGdyaWRPZmZzZXRYID0gLWNhcmRXICogMC4yO1xuXG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IG9wdC5yb3dzOyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBvcHQuY29sczsgYysrKSB7XG4gICAgICAgICAgY29uc3QgdHggPSBncmlkT2Zmc2V0WCAtIGdyaWRXIC8gMiArIHRpbGVQeCAqIChjICsgMC41KTtcbiAgICAgICAgICBjb25zdCB0eSA9IC1ncmlkSCAvIDIgKyB0aWxlUHggKiAociArIDAuNSk7XG4gICAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuYWRkLmltYWdlKHR4LCB0eSwgJ3RpbGVfdW5pdF90dXJxdW9pc2UnKTtcbiAgICAgICAgICB0aWxlLnNldERpc3BsYXlTaXplKHRpbGVQeCAvIFVOSVRfT1BBUVVFX1JBVElPLCB0aWxlUHggLyBVTklUX09QQVFVRV9SQVRJTyk7XG4gICAgICAgICAgaWYgKCFpbnRlcmFjdGl2ZSkgdGlsZS5zZXRBbHBoYSgwLjUpO1xuICAgICAgICAgIGNhcmQuYWRkKHRpbGUpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFZhbHVlICYgZGltZW5zaW9ucyByZWFkb3V0XG4gICAgICBjb25zdCB0ZXh0WCA9IGNhcmRXICogMC4yMjtcbiAgICAgIGNvbnN0IHZhbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0ZXh0WCwgLTgsIGArJHtvcHQudmFsdWV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmlzUG9ydHJhaXQgPyAnMTlweCcgOiAnMjJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGludGVyYWN0aXZlID8gJyMwZTZiNzMnIDogJyM3YjZjNWEnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGRpbVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0ZXh0WCwgMTMsIGAke29wdC5jb2xzfSBcdTAwRDcgJHtvcHQucm93c31gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzY2NGMzNScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY2FyZC5hZGQoW3ZhbFRleHQsIGRpbVRleHRdKTtcbiAgICAgIGNhcmQuc2V0U2l6ZShNYXRoLm1heChjYXJkVywgNDgpLCBNYXRoLm1heChjYXJkSCwgNDgpKTtcblxuICAgICAgY29uc3QgcXA6IFF1YXJyeU9wdGlvblBpZWNlID0ge1xuICAgICAgICBvcHRpb246IG9wdCxcbiAgICAgICAgY29udGFpbmVyOiBjYXJkLFxuICAgICAgICBob21lWDogY3gsXG4gICAgICAgIGhvbWVZOiBjeSxcbiAgICAgICAgZHJhZ1N0YXJ0WDogMCxcbiAgICAgICAgZHJhZ1N0YXJ0WTogMCxcbiAgICAgICAgd2FzRHJhZ2dlZDogZmFsc2UsXG4gICAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICBpZiAoaW50ZXJhY3RpdmUpIHtcbiAgICAgICAgY2FyZC5zZXRJbnRlcmFjdGl2ZSh7IGRyYWdnYWJsZTogdHJ1ZSwgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgdGhpcy5pbnB1dC5zZXREcmFnZ2FibGUoY2FyZCk7XG5cbiAgICAgICAgY2FyZC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMucGhhc2UgIT09ICdwbGFjZV9jb3JuZXInIHx8IHFwLmxvY2tlZCkgcmV0dXJuO1xuICAgICAgICAgIHFwLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgICAgcXAuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgICAgICBxcC53YXNEcmFnZ2VkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5xdWFycnlMYXllci5icmluZ1RvVG9wKGNhcmQpO1xuICAgICAgICB9KTtcblxuICAgICAgICBjYXJkLm9uKCdkcmFnJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICAgICAgaWYgKCF0aGlzLmlzUGxheWluZyB8fCB0aGlzLnBoYXNlICE9PSAncGxhY2VfY29ybmVyJyB8fCBxcC5sb2NrZWQpIHJldHVybjtcbiAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihxcC5kcmFnU3RhcnRYLCBxcC5kcmFnU3RhcnRZLCBwb2ludGVyLngsIHBvaW50ZXIueSkgPiA4KSB7XG4gICAgICAgICAgICBxcC53YXNEcmFnZ2VkID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY2FyZC5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgICB9KTtcblxuICAgICAgICBjYXJkLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKCF0aGlzLmlzUGxheWluZyB8fCB0aGlzLnBoYXNlICE9PSAncGxhY2VfY29ybmVyJyB8fCBxcC5sb2NrZWQpIHJldHVybjtcbiAgICAgICAgICBpZiAoIXFwLndhc0RyYWdnZWQpIHtcbiAgICAgICAgICAgIHRoaXMuYXR0ZW1wdENvcm5lckRyb3AocXApO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihjYXJkLngsIGNhcmQueSwgTC5jb3JuZXJDZW50ZXJYLCBMLmNvcm5lckNlbnRlclkpO1xuICAgICAgICAgIGlmIChkaXN0IDwgTWF0aC5tYXgoTC54U2xhYlNpemUgKiAwLjc1LCAxMTApKSB7XG4gICAgICAgICAgICB0aGlzLmF0dGVtcHRDb3JuZXJEcm9wKHFwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogY2FyZCxcbiAgICAgICAgICAgICAgeDogcXAuaG9tZVgsXG4gICAgICAgICAgICAgIHk6IHFwLmhvbWVZLFxuICAgICAgICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnF1YXJyeUxheWVyLmFkZChjYXJkKTtcbiAgICAgIHRoaXMucXVhcnJ5UGllY2VzLnB1c2gocXApO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0Q29ybmVyRHJvcChxcDogUXVhcnJ5T3B0aW9uUGllY2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYWNlX2Nvcm5lcicgfHwgdGhpcy5pc1RyYW5zaXRpb25pbmcgfHwgcXAubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgY29uc3QgbSA9IGdldExldmVsTWF0aChsZXZlbCk7XG5cbiAgICBxcC5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuaXNUcmFuc2l0aW9uaW5nID0gdHJ1ZTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBxcC5jb250YWluZXIsXG4gICAgICB4OiBMLmNvcm5lckNlbnRlclgsXG4gICAgICB5OiBMLmNvcm5lckNlbnRlclksXG4gICAgICBzY2FsZTogMC45LFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAocXAub3B0aW9uLmlzQ29ycmVjdCkge1xuICAgICAgICAgIHFwLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlU3F1YXJlV2l0aENvcm5lcihsZXZlbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zaGF0dGVyV3JvbmdDb3JuZXIocXAsIG0uYWJzSGFsZkIsIG0uY29ybmVyKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hhdHRlcldyb25nQ29ybmVyKHFwOiBRdWFycnlPcHRpb25QaWVjZSwgbmVlZFNpZGU6IG51bWJlciwgX25lZWRUb3RhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMubWlzdGFrZXMrKztcbiAgICBhdWRpby5wbGF5U2Z4KCdzaGF0dGVyJyk7XG5cbiAgICAvLyBCdXJzdCBzcGFya2xpbmcgdHVycXVvaXNlIGNlcmFtaWMgc2hhcmRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICBjb25zdCBzaXplID0gUGhhc2VyLk1hdGguQmV0d2Vlbig2LCAxMyk7XG4gICAgICBjb25zdCBzaGFyZCA9IHRoaXMuYWRkLnJlY3RhbmdsZShcbiAgICAgICAgTC5jb3JuZXJDZW50ZXJYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTYsIDE2KSxcbiAgICAgICAgTC5jb3JuZXJDZW50ZXJZICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTYsIDE2KSxcbiAgICAgICAgc2l6ZSxcbiAgICAgICAgc2l6ZSAqIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjYsIDEuMyksXG4gICAgICAgIGkgJSAzID09PSAwID8gMHhmNWNjNWQgOiAweDIwYjJiZSxcbiAgICAgICk7XG4gICAgICBzaGFyZC5zZXRBbmdsZShQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIDM2MCkpO1xuICAgICAgdGhpcy5meExheWVyLmFkZChzaGFyZCk7XG5cbiAgICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNDUsIDEyNSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzaGFyZCxcbiAgICAgICAgeDogc2hhcmQueCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHNoYXJkLnkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0ICsgMjUsXG4gICAgICAgIGFuZ2xlOiBzaGFyZC5hbmdsZSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTI0MCwgMjQwKSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjMsXG4gICAgICAgIGR1cmF0aW9uOiA1NjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc2hhcmQuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgb3B0ID0gcXAub3B0aW9uO1xuICAgIGNvbnN0IHJlYXNvbiA9XG4gICAgICBvcHQuY29scyAhPT0gb3B0LnJvd3NcbiAgICAgICAgPyBgJHtvcHQudmFsdWV9ICgke29wdC5jb2xzfVx1MDBENyR7b3B0LnJvd3N9KSBpcyBhIHJlY3RhbmdsZSwgbm90IGEgJHtuZWVkU2lkZX1cdTAwRDcke25lZWRTaWRlfSBzcXVhcmUhYFxuICAgICAgICA6IG9wdC52YWx1ZSA8IG5lZWRTaWRlICogbmVlZFNpZGVcbiAgICAgICAgICA/IGArJHtvcHQudmFsdWV9ICgke29wdC5jb2xzfVx1MDBENyR7b3B0LnJvd3N9KSBpcyB0b28gc21hbGwgZm9yIHRoZSAke25lZWRTaWRlfVx1MDBENyR7bmVlZFNpZGV9IGNvcm5lciFgXG4gICAgICAgICAgOiBgKyR7b3B0LnZhbHVlfSAoJHtvcHQuY29sc31cdTAwRDcke29wdC5yb3dzfSkgaXMgdG9vIGxhcmdlIGZvciB0aGUgJHtuZWVkU2lkZX1cdTAwRDcke25lZWRTaWRlfSBjb3JuZXIhYDtcblxuICAgIHRoaXMuaG9va3Mub25NaXN0YWtlKHJlYXNvbik7XG5cbiAgICAvLyBSZXR1cm4gc3RvbmUgZ2VudGx5IGJhY2sgdG8gdGhlIHF1YXJyeVxuICAgIHFwLmNvbnRhaW5lci5zZXRBbHBoYSgwKTtcbiAgICBxcC5jb250YWluZXIuc2V0UG9zaXRpb24ocXAuaG9tZVgsIHFwLmhvbWVZKTtcbiAgICBxcC5jb250YWluZXIuc2V0U2NhbGUoMC43KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcXAuY29udGFpbmVyLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICBkZWxheTogMjQwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHFwLmxvY2tlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmlzVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVTcXVhcmVXaXRoQ29ybmVyKGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBhdWRpby5wbGF5U2Z4KCdwbGFjZScpO1xuXG4gICAgaWYgKHRoaXMuY29ybmVyR3VpZGUpIHtcbiAgICAgIHRoaXMuY29ybmVyR3VpZGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5jb3JuZXJHdWlkZSA9IG51bGw7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZENvbXBsZXRlZENvcm5lcihsZXZlbCwgdHJ1ZSk7XG4gICAgdGhpcy5zcGF3blN0b25lRHVzdChMLmNvcm5lckNlbnRlclgsIEwuY29ybmVyQ2VudGVyWSwgMTQsIDB4NTdkNGRlKTtcblxuICAgIC8vIExhdW5jaCBnbG93aW5nIG1hdGNoaW5nICsoYi8yKV4yIHR1cnF1b2lzZSBzdG9uZSBhY3Jvc3MgdG8gdGhlIHJpZ2h0IGJhbGFuY2UgcGFuIVxuICAgIGNvbnN0IG0gPSBnZXRMZXZlbE1hdGgobGV2ZWwpO1xuICAgIGNvbnN0IGZseVN0b25lID0gdGhpcy5hZGQuY29udGFpbmVyKEwuY29ybmVyQ2VudGVyWCwgTC5jb3JuZXJDZW50ZXJZKTtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RpbGVfdW5pdF90dXJxdW9pc2UnKS5zZXREaXNwbGF5U2l6ZSgzNCwgMzQpO1xuICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgKyR7bS5jb3JuZXJ9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwOTRhNTAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGZseVN0b25lLmFkZChbdGlsZSwgbGJsXSk7XG4gICAgdGhpcy5meExheWVyLmFkZChmbHlTdG9uZSk7XG5cbiAgICBjb25zdCB0YXJnZXRQYW5YID0gTC5zY2FsZVggKyBMLnNjYWxlV2lkdGggKiAwLjQ0O1xuICAgIGNvbnN0IHRhcmdldFBhblkgPSBMLnNjYWxlWSArIDI2O1xuXG4gICAgLy8gU2xpZ2h0IHRlbXBvcmFyeSBsZWZ0IHRpbHQgdG8gc2hvdyBhZGRpbmcgdG8gbGVmdCBzaWRlIGZpcnN0LCB0aGVuIGxldmVsIHNtb290aGx5XG4gICAgdGhpcy50aWx0U2NhbGVCZWFtKC04LCAxODApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGZseVN0b25lLFxuICAgICAgeDogdGFyZ2V0UGFuWCxcbiAgICAgIHk6IHRhcmdldFBhblksXG4gICAgICBkdXJhdGlvbjogNDgwLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgZmx5U3RvbmUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBoYXNlID0gJ2NvbXBsZXRlJztcbiAgICAgICAgdGhpcy5pc1RyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy51cGRhdGVTY2FsZUZvckNvbXBsZXRpb24obGV2ZWwsIHRydWUpO1xuICAgICAgICB0aGlzLmJ1aWxkUXVhcnJ5UGFuZWwobGV2ZWwsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5zaG93Q29tcGxldGlvbkdsb3cobGV2ZWwsIHRydWUpO1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdjb21wbGV0ZScpO1xuICAgICAgICB0aGlzLmhvb2tzLm9uUGhhc2VDaGFuZ2UodGhpcy5sZXZlbEluZGV4LCB0aGlzLnBoYXNlKTtcbiAgICAgICAgdGhpcy5ob29rcy5vbkxldmVsQ29tcGxldGUodGhpcy5sZXZlbEluZGV4LCB0aGlzLm1pc3Rha2VzKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ29tcGxldGVkQ29ybmVyKGxldmVsOiBMZXZlbENvbmZpZywgYW5pbWF0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBhYnNIYWxmQiA9IE1hdGguYWJzKGxldmVsLmIpIC8gMjtcbiAgICBjb25zdCBzaWRlID0gYWJzSGFsZkIgKiBMLnVuaXRTaXplO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcihMLmNvcm5lckNlbnRlclgsIEwuY29ybmVyQ2VudGVyWSk7XG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDMsIDQsIHNpZGUsIHNpZGUsIDB4MTY0NDRhLCAwLjI1KTtcbiAgICBjLmFkZChzaGFkb3cpO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBhYnNIYWxmQjsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjb2wgPSAwOyBjb2wgPCBhYnNIYWxmQjsgY29sKyspIHtcbiAgICAgICAgY29uc3QgdHggPSAtc2lkZSAvIDIgKyBMLnVuaXRTaXplICogKGNvbCArIDAuNSk7XG4gICAgICAgIGNvbnN0IHR5ID0gLXNpZGUgLyAyICsgTC51bml0U2l6ZSAqIChyICsgMC41KTtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuYWRkLmltYWdlKHR4LCB0eSwgJ3RpbGVfdW5pdF90dXJxdW9pc2UnKTtcbiAgICAgICAgdGlsZS5zZXREaXNwbGF5U2l6ZShMLnVuaXRTaXplIC8gVU5JVF9PUEFRVUVfUkFUSU8sIEwudW5pdFNpemUgLyBVTklUX09QQVFVRV9SQVRJTyk7XG4gICAgICAgIGMuYWRkKHRpbGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsID0gYWJzSGFsZkIgKiBhYnNIYWxmQjtcbiAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYCske3RvdGFsfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLm1heCgxNiwgTWF0aC5yb3VuZChzaWRlICogMC4zNCkpfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmRmNScsXG4gICAgICAgIHN0cm9rZTogJyMwOTRjNTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGMuYWRkKGxibCk7XG5cbiAgICBpZiAoYW5pbWF0ZSkge1xuICAgICAgYy5zZXRTY2FsZSgwLjYpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYyxcbiAgICAgICAgc2NhbGU6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChjKTtcbiAgICB0aGlzLmNvbXBsZXRlZENvcm5lciA9IGM7XG4gIH1cblxuICBwcml2YXRlIHNob3dDb21wbGV0aW9uR2xvdyhsZXZlbDogTGV2ZWxDb25maWcsIGFuaW1hdGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgbSA9IGdldExldmVsTWF0aChsZXZlbCk7XG4gICAgY29uc3QgdG90YWxTaWRlID0gTC54U2xhYlNpemUgKyBtLmFic0hhbGZCICogTC51bml0U2l6ZTtcbiAgICBjb25zdCBsZWZ0ID0gTC54MkNlbnRlclggLSBMLnhTbGFiU2l6ZSAvIDI7XG4gICAgY29uc3QgdG9wID0gTC54MkNlbnRlclkgLSBMLnhTbGFiU2l6ZSAvIDI7XG5cbiAgICBpZiAodGhpcy5jb21wbGV0aW9uR2xvdykgdGhpcy5jb21wbGV0aW9uR2xvdy5kZXN0cm95KCk7XG4gICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZ2xvdy5saW5lU3R5bGUoMTIsIDB4ZjdkMTY1LCAwLjMyKTtcbiAgICBnbG93LnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQgLSA2LCB0b3AgLSA2LCB0b3RhbFNpZGUgKyAxMiwgdG90YWxTaWRlICsgMTIsIDEwKTtcbiAgICBnbG93LmxpbmVTdHlsZSg0LCAweGZmZTg5NiwgMC45Mik7XG4gICAgZ2xvdy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0IC0gMiwgdG9wIC0gMiwgdG90YWxTaWRlICsgNCwgdG90YWxTaWRlICsgNCwgOCk7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChnbG93KTtcbiAgICB0aGlzLmNvbXBsZXRpb25HbG93ID0gZ2xvdztcblxuICAgIGlmIChhbmltYXRlKSB7XG4gICAgICBnbG93LnNldEFscGhhKDApO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZ2xvdyxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICAvLyBTdW5saXQgZ29sZGVuIHNwYXJrbGUgYnVyc3QgYXJvdW5kIHRoZSBjb21wbGV0ZWQgcGF0aW9cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgICBjb25zdCBzeCA9IGxlZnQgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgdG90YWxTaWRlKTtcbiAgICAgICAgY29uc3Qgc3kgPSB0b3AgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgdG90YWxTaWRlKTtcbiAgICAgICAgY29uc3Qgc3RhciA9IHRoaXMuYWRkLmNpcmNsZShzeCwgc3ksIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLjUsIDUuNSksIDB4ZmZlNjgwLCAwLjk1KTtcbiAgICAgICAgdGhpcy5meExheWVyLmFkZChzdGFyKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzdGFyLFxuICAgICAgICAgIHk6IHN5IC0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDI2LCA3MCksXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2Vlbig2NTAsIDExNTApLFxuICAgICAgICAgIGRlbGF5OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIDI2MCksXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3Rhci5kZXN0cm95KCksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgc2lkZS1sZW5ndGggYnJhY2tldCBjbGVhbmx5IGFsb25nIHRoZSB0b3AgZWRnZSBvZiB0aGUgY29tcGxldGVkIHNxdWFyZVxuICAgIGlmICh0aGlzLmJyYWNrZXRHcmFwaGljcykgdGhpcy5icmFja2V0R3JhcGhpY3MuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLmJyYWNrZXRMYWJlbHMpIHQuZGVzdHJveSgpO1xuICAgIHRoaXMuYnJhY2tldExhYmVscyA9IFtdO1xuXG4gICAgY29uc3QgYnIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJyLmxpbmVTdHlsZSgyLjUsIDB4OWM2YTEyLCAwLjkpO1xuICAgIGNvbnN0IHRvcEJyWSA9IHRvcCAtIDI4O1xuICAgIGJyLmJlZ2luUGF0aCgpO1xuICAgIGJyLm1vdmVUbyhsZWZ0LCB0b3BCclkgKyA1KTtcbiAgICBici5saW5lVG8obGVmdCwgdG9wQnJZKTtcbiAgICBici5saW5lVG8obGVmdCArIHRvdGFsU2lkZSwgdG9wQnJZKTtcbiAgICBici5saW5lVG8obGVmdCArIHRvdGFsU2lkZSwgdG9wQnJZICsgNSk7XG4gICAgYnIuc3Ryb2tlUGF0aCgpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQoYnIpO1xuICAgIHRoaXMuYnJhY2tldEdyYXBoaWNzID0gYnI7XG5cbiAgICBjb25zdCBzaWRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChsZWZ0ICsgdG90YWxTaWRlIC8gMiwgdG9wQnJZIC0gMTMsIGBTaWRlID0geCAke20uYlNpZ259ICR7bS5hYnNIYWxmQn0gICBcdTAwQjcgICBBcmVhID0gJHttLnZlcnRleEZvcm1FcX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5pc1BvcnRyYWl0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNmU0MzA3JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNTUsIDI0OSwgMjMyLCAwLjkyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKHNpZGVUZXh0KTtcbiAgICB0aGlzLmJyYWNrZXRMYWJlbHMucHVzaChzaWRlVGV4dCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFsYW5jZVNjYWxlKGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBtID0gZ2V0TGV2ZWxNYXRoKGxldmVsKTtcblxuICAgIC8vIFN1YnRsZSBzdG9uZSBjYXJkIGJlaGluZCB0aGUgYmFsYW5jZSBzY2FsZSBmb3IgaGlnaCBsZWdpYmlsaXR5XG4gICAgY29uc3QgcGFuZWxXID0gTC5xdWFycnlXO1xuICAgIGNvbnN0IHBhbmVsSCA9IEwuaXNQb3J0cmFpdCA/IDEzNCA6IE1hdGgubWluKDIwMCwgKEwuaGVpZ2h0IC0gMTYwKSAqIDAuNDIpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4M2UyYTE2LCAwLjE4KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChMLnNjYWxlWCAtIHBhbmVsVyAvIDIgKyAzLCBMLnNjYWxlWSAtIHBhbmVsSCAvIDIgKyA1LCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4ZjhmMGRmLCAwLjkpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KEwuc2NhbGVYIC0gcGFuZWxXIC8gMiwgTC5zY2FsZVkgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIGNhcmQubGluZVN0eWxlKDIsIDB4YzlhNjc1LCAwLjkpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoTC5zY2FsZVggLSBwYW5lbFcgLyAyLCBMLnNjYWxlWSAtIHBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNik7XG4gICAgdGhpcy5zY2FsZUxheWVyLmFkZChjYXJkKTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChMLnNjYWxlWCwgTC5zY2FsZVkgLSBwYW5lbEggLyAyICsgMTYsICdFUVVBVElPTiBCQUxBTkNFIFNDQUxFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjN2E1ZDNlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zY2FsZUxheWVyLmFkZChoZWFkZXIpO1xuXG4gICAgLy8gQ2FydmVkIGxpbWVzdG9uZSBwZWRlc3RhbCBhbmNob3JlZCBjbGVhbmx5IGluc2lkZSB0aGUgY2FyZCBib3R0b21cbiAgICBjb25zdCBwZWRlc3RhbEggPSBwYW5lbEggKiAwLjY0O1xuICAgIGNvbnN0IHBlZGVzdGFsQm90dG9tWSA9IEwuc2NhbGVZICsgcGFuZWxIIC8gMiAtIDEwO1xuICAgIGNvbnN0IHBlZGVzdGFsID0gdGhpcy5hZGQuaW1hZ2UoTC5zY2FsZVgsIHBlZGVzdGFsQm90dG9tWSwgJ2JhbGFuY2VfcGVkZXN0YWwnKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICBjb25zdCBwZWRTY2FsZSA9IHBlZGVzdGFsSCAvIDMyMDtcbiAgICBwZWRlc3RhbC5zZXRTY2FsZShwZWRTY2FsZSk7XG4gICAgdGhpcy5zY2FsZUxheWVyLmFkZChwZWRlc3RhbCk7XG5cbiAgICAvLyBGdWxjcnVtIHBpdm90IHBvc2l0aW9uIGFsaWduZWQgbmVhciB0aGUgYnJhc3MgZmluaWFsXG4gICAgY29uc3QgcGl2b3RZID0gcGVkZXN0YWxCb3R0b21ZIC0gcGVkZXN0YWxIICogMC43MjtcbiAgICBjb25zdCBiZWFtSGFsZiA9IEwuc2NhbGVXaWR0aCAqIDAuNDQ7XG5cbiAgICBjb25zdCBiZWFtQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKEwuc2NhbGVYLCBwaXZvdFkpO1xuICAgIGNvbnN0IGJlYW1HID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZWFtRy5saW5lU3R5bGUoNiwgMHg5ZTcxMjIsIDEpO1xuICAgIGJlYW1HLmJlZ2luUGF0aCgpO1xuICAgIGJlYW1HLm1vdmVUbygtYmVhbUhhbGYsIDApO1xuICAgIGJlYW1HLmxpbmVUbyhiZWFtSGFsZiwgMCk7XG4gICAgYmVhbUcuc3Ryb2tlUGF0aCgpO1xuICAgIGJlYW1HLmxpbmVTdHlsZSgyLCAweGYyY2Y3OCwgMC45NSk7XG4gICAgYmVhbUcuYmVnaW5QYXRoKCk7XG4gICAgYmVhbUcubW92ZVRvKC1iZWFtSGFsZiArIDQsIC0xLjUpO1xuICAgIGJlYW1HLmxpbmVUbyhiZWFtSGFsZiAtIDQsIC0xLjUpO1xuICAgIGJlYW1HLnN0cm9rZVBhdGgoKTtcbiAgICBiZWFtRy5maWxsU3R5bGUoMHhjODk1MzAsIDEpO1xuICAgIGJlYW1HLmZpbGxDaXJjbGUoMCwgMCwgNyk7XG4gICAgYmVhbUcuZmlsbENpcmNsZSgtYmVhbUhhbGYsIDAsIDUpO1xuICAgIGJlYW1HLmZpbGxDaXJjbGUoYmVhbUhhbGYsIDAsIDUpO1xuICAgIGJlYW1Db250YWluZXIuYWRkKGJlYW1HKTtcblxuICAgIGNvbnN0IG1ha2VQYW4gPSAoc2lkZVg6IG51bWJlciwgaW5pdGlhbExhYmVsOiBzdHJpbmcpID0+IHtcbiAgICAgIGNvbnN0IHBhbiA9IHRoaXMuYWRkLmNvbnRhaW5lcihzaWRlWCwgMCk7XG4gICAgICBjb25zdCBjaGFpbkRyb3AgPSBwYW5lbEggKiAwLjI4O1xuICAgICAgY29uc3QgcGFuVyA9IE1hdGgubWluKGJlYW1IYWxmICogMS4xNSwgMTE4KTtcblxuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAvLyBIYW5naW5nIGJyYXNzIGNoYWluc1xuICAgICAgZy5saW5lU3R5bGUoMS44LCAweGE4N2MyYSwgMC45KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbygwLCAwKTtcbiAgICAgIGcubGluZVRvKC1wYW5XICogMC40MiwgY2hhaW5Ecm9wKTtcbiAgICAgIGcubW92ZVRvKDAsIDApO1xuICAgICAgZy5saW5lVG8ocGFuVyAqIDAuNDIsIGNoYWluRHJvcCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQnJhc3Mgd2VpZ2hpbmcgZGlzaFxuICAgICAgZy5maWxsU3R5bGUoMHhjNDkwMmQsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXBhblcgLyAyLCBjaGFpbkRyb3AsIHBhblcsIDEyLCA2KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg3YTU0MTAsIDEpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtcGFuVyAvIDIsIGNoYWluRHJvcCwgcGFuVywgMTIsIDYpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIGNoYWluRHJvcCArIDI1LCBpbml0aWFsTGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogTC5pc1BvcnRyYWl0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzNiMjUxMScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgYm9udXMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgY2hhaW5Ecm9wIC0gMTIpO1xuICAgICAgcGFuLmFkZChbZywgYm9udXMsIGxhYmVsXSk7XG4gICAgICByZXR1cm4geyBwYW4sIGxhYmVsLCBib251cyB9O1xuICAgIH07XG5cbiAgICBjb25zdCBsZWZ0SW5pdCA9IGB4XHUwMEIyICR7Zm9ybWF0U2lnbmVkVGVybShsZXZlbC5iLCAneCcpfWA7XG4gICAgY29uc3QgcmlnaHRJbml0ID0gYCR7Zm9ybWF0TnVtYmVyKG0ucmhzSW5pdGlhbCl9YDtcblxuICAgIGNvbnN0IGxlZnQgPSBtYWtlUGFuKC1iZWFtSGFsZiwgbGVmdEluaXQpO1xuICAgIGNvbnN0IHJpZ2h0ID0gbWFrZVBhbihiZWFtSGFsZiwgcmlnaHRJbml0KTtcblxuICAgIGJlYW1Db250YWluZXIuYWRkKFtsZWZ0LnBhbiwgcmlnaHQucGFuXSk7XG4gICAgdGhpcy5zY2FsZUxheWVyLmFkZChiZWFtQ29udGFpbmVyKTtcblxuICAgIHRoaXMuc2NhbGVCZWFtQ29udGFpbmVyID0gYmVhbUNvbnRhaW5lcjtcbiAgICB0aGlzLmxlZnRQYW5Db250YWluZXIgPSBsZWZ0LnBhbjtcbiAgICB0aGlzLnJpZ2h0UGFuQ29udGFpbmVyID0gcmlnaHQucGFuO1xuICAgIHRoaXMubGVmdFBhblRleHQgPSBsZWZ0LmxhYmVsO1xuICAgIHRoaXMucmlnaHRQYW5UZXh0ID0gcmlnaHQubGFiZWw7XG4gICAgdGhpcy5sZWZ0UGFuQm9udXNDb250YWluZXIgPSBsZWZ0LmJvbnVzO1xuICAgIHRoaXMucmlnaHRQYW5Cb251c0NvbnRhaW5lciA9IHJpZ2h0LmJvbnVzO1xuICAgIHRoaXMuY3VycmVudEJlYW1BbmdsZSA9IDA7XG4gIH1cblxuICBwcml2YXRlIHRpbHRTY2FsZUJlYW0odGFyZ2V0QW5nbGVEZWc6IG51bWJlciwgZHVyYXRpb246IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2FsZUJlYW1Db250YWluZXIpIHJldHVybjtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcyxcbiAgICAgIGN1cnJlbnRCZWFtQW5nbGU6IHRhcmdldEFuZ2xlRGVnLFxuICAgICAgZHVyYXRpb24sXG4gICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgIG9uVXBkYXRlOiAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5zY2FsZUJlYW1Db250YWluZXIpIHJldHVybjtcbiAgICAgICAgdGhpcy5zY2FsZUJlYW1Db250YWluZXIuc2V0QW5nbGUodGhpcy5jdXJyZW50QmVhbUFuZ2xlKTtcbiAgICAgICAgdGhpcy5sZWZ0UGFuQ29udGFpbmVyPy5zZXRBbmdsZSgtdGhpcy5jdXJyZW50QmVhbUFuZ2xlKTtcbiAgICAgICAgdGhpcy5yaWdodFBhbkNvbnRhaW5lcj8uc2V0QW5nbGUoLXRoaXMuY3VycmVudEJlYW1BbmdsZSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTY2FsZUZvckNvbXBsZXRpb24obGV2ZWw6IExldmVsQ29uZmlnLCBhbmltYXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IGdldExldmVsTWF0aChsZXZlbCk7XG4gICAgaWYgKHRoaXMubGVmdFBhblRleHQpIHtcbiAgICAgIHRoaXMubGVmdFBhblRleHQuc2V0VGV4dChgKHggJHttLmJTaWdufSAke20uYWJzSGFsZkJ9KVx1MDBCMmApO1xuICAgICAgdGhpcy5sZWZ0UGFuVGV4dC5zZXRDb2xvcignIzBlNmI3MycpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yaWdodFBhblRleHQpIHtcbiAgICAgIHRoaXMucmlnaHRQYW5UZXh0LnNldFRleHQoYCR7Zm9ybWF0TnVtYmVyKG0ucmhzSW5pdGlhbCl9ICsgJHttLmNvcm5lcn0gPSAke2Zvcm1hdE51bWJlcihtLnJoc0NvbXBsZXRlKX1gKTtcbiAgICAgIHRoaXMucmlnaHRQYW5UZXh0LnNldENvbG9yKCcjMGU2YjczJyk7XG4gICAgfVxuXG4gICAgY29uc3QgYWRkVHVycXVvaXNlQmFkZ2UgPSAoY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbCkgPT4ge1xuICAgICAgaWYgKCFjb250YWluZXIpIHJldHVybjtcbiAgICAgIGNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5hZGQuaW1hZ2UoLTE0LCAwLCAndGlsZV91bml0X3R1cnF1b2lzZScpLnNldERpc3BsYXlTaXplKDIyLCAyMik7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgxMiwgMCwgYCske20uY29ybmVyfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzBlNmI3MycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnRhaW5lci5hZGQoW3RpbGUsIHR4dF0pO1xuICAgICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgICAgY29udGFpbmVyLnNldFNjYWxlKDAuMyk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGNvbnRhaW5lciwgc2NhbGU6IDEsIGR1cmF0aW9uOiAyODAsIGVhc2U6ICdCYWNrLmVhc2VPdXQnIH0pO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBhZGRUdXJxdW9pc2VCYWRnZSh0aGlzLmxlZnRQYW5Cb251c0NvbnRhaW5lcik7XG4gICAgYWRkVHVycXVvaXNlQmFkZ2UodGhpcy5yaWdodFBhbkJvbnVzQ29udGFpbmVyKTtcbiAgICB0aGlzLnRpbHRTY2FsZUJlYW0oMCwgYW5pbWF0ZSA/IDM4MCA6IDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0b25lRHVzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkLmNpcmNsZShcbiAgICAgICAgeCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCksXG4gICAgICAgIHkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xOCwgMTgpLFxuICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMi41LCA2KSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIDAuNzUsXG4gICAgICApO1xuICAgICAgdGhpcy5meExheWVyLmFkZChwKTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMTgsIDU2KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHAueCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHAueSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yNSxcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oMzAwLCA1MjApLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcsIFB1enpsZVBoYXNlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICByb21hbjogJ0knLFxuICAgIG5hbWU6ICdTdW5saXQgRW50cnknLFxuICAgIGI6IDQsXG4gICAgYzogLTUsXG4gICAgcm9vdHNUZXh0OiAneCA9IDEsIHggPSBcdTIyMTI1JyxcbiAgICBjb3JuZXJPcHRpb25zOiBbXG4gICAgICB7IGNvbHM6IDIsIHJvd3M6IDEsIHZhbHVlOiAyLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGNvbHM6IDIsIHJvd3M6IDIsIHZhbHVlOiA0LCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgY29sczogMywgcm93czogMiwgdmFsdWU6IDYsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogMywgcm93czogMywgdmFsdWU6IDksIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgcm9tYW46ICdJSScsXG4gICAgbmFtZTogJ09saXZlIFRlcnJhY2UnLFxuICAgIGI6IDYsXG4gICAgYzogNSxcbiAgICByb290c1RleHQ6ICd4ID0gXHUyMjEyMSwgeCA9IFx1MjIxMjUnLFxuICAgIGNvcm5lck9wdGlvbnM6IFtcbiAgICAgIHsgY29sczogMiwgcm93czogMiwgdmFsdWU6IDQsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogMywgcm93czogMiwgdmFsdWU6IDYsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogMywgcm93czogMywgdmFsdWU6IDksIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBjb2xzOiA0LCByb3dzOiAzLCB2YWx1ZTogMTIsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgcm9tYW46ICdJSUknLFxuICAgIG5hbWU6ICdUZXJyYWNvdHRhIEFyY2gnLFxuICAgIGI6IDgsXG4gICAgYzogNyxcbiAgICByb290c1RleHQ6ICd4ID0gXHUyMjEyMSwgeCA9IFx1MjIxMjcnLFxuICAgIGNvcm5lck9wdGlvbnM6IFtcbiAgICAgIHsgY29sczogNCwgcm93czogMiwgdmFsdWU6IDgsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogMywgcm93czogMywgdmFsdWU6IDksIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogNCwgcm93czogMywgdmFsdWU6IDEyLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGNvbHM6IDQsIHJvd3M6IDQsIHZhbHVlOiAxNiwgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHJvbWFuOiAnSVYnLFxuICAgIG5hbWU6ICdGb3VudGFpbiBXYWxrJyxcbiAgICBiOiAyLFxuICAgIGM6IC04LFxuICAgIHJvb3RzVGV4dDogJ3ggPSAyLCB4ID0gXHUyMjEyNCcsXG4gICAgY29ybmVyT3B0aW9uczogW1xuICAgICAgeyBjb2xzOiAxLCByb3dzOiAxLCB2YWx1ZTogMSwgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGNvbHM6IDIsIHJvd3M6IDEsIHZhbHVlOiAyLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGNvbHM6IDIsIHJvd3M6IDIsIHZhbHVlOiA0LCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGNvbHM6IDMsIHJvd3M6IDEsIHZhbHVlOiAzLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHJvbWFuOiAnVicsXG4gICAgbmFtZTogJ0N5cHJlc3MgQ2xvaXN0ZXInLFxuICAgIGI6IDQsXG4gICAgYzogLTMsXG4gICAgcm9vdHNUZXh0OiAneCA9IFx1MjIxMjIgXHUwMEIxIFx1MjIxQTcnLFxuICAgIGNvcm5lck9wdGlvbnM6IFtcbiAgICAgIHsgY29sczogMSwgcm93czogMSwgdmFsdWU6IDEsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogMiwgcm93czogMiwgdmFsdWU6IDQsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBjb2xzOiAzLCByb3dzOiAyLCB2YWx1ZTogNiwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBjb2xzOiAzLCByb3dzOiAzLCB2YWx1ZTogOSwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICByb21hbjogJ1ZJJyxcbiAgICBuYW1lOiAnQXp1cmUgTW9zYWljJyxcbiAgICBiOiA2LFxuICAgIGM6IC03LFxuICAgIHJvb3RzVGV4dDogJ3ggPSAxLCB4ID0gXHUyMjEyNycsXG4gICAgY29ybmVyT3B0aW9uczogW1xuICAgICAgeyBjb2xzOiAyLCByb3dzOiAyLCB2YWx1ZTogNCwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBjb2xzOiAzLCByb3dzOiAyLCB2YWx1ZTogNiwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBjb2xzOiAzLCByb3dzOiAzLCB2YWx1ZTogOSwgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGNvbHM6IDQsIHJvd3M6IDQsIHZhbHVlOiAxNiwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICByb21hbjogJ1ZJSScsXG4gICAgbmFtZTogJ1dlc3QgQ29sb25uYWRlJyxcbiAgICBiOiAtNixcbiAgICBjOiA1LFxuICAgIHJvb3RzVGV4dDogJ3ggPSA1LCB4ID0gMScsXG4gICAgY29ybmVyT3B0aW9uczogW1xuICAgICAgeyBjb2xzOiAyLCByb3dzOiAyLCB2YWx1ZTogNCwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBjb2xzOiAzLCByb3dzOiAyLCB2YWx1ZTogNiwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBjb2xzOiAzLCByb3dzOiAzLCB2YWx1ZTogOSwgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGNvbHM6IDQsIHJvd3M6IDQsIHZhbHVlOiAxNiwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICByb21hbjogJ1ZJSUknLFxuICAgIG5hbWU6ICdHcmFuZCBSb3R1bmRhJyxcbiAgICBiOiAtOCxcbiAgICBjOiAxMixcbiAgICByb290c1RleHQ6ICd4ID0gNiwgeCA9IDInLFxuICAgIGNvcm5lck9wdGlvbnM6IFtcbiAgICAgIHsgY29sczogNCwgcm93czogMiwgdmFsdWU6IDgsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogMywgcm93czogMywgdmFsdWU6IDksIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgY29sczogNCwgcm93czogMywgdmFsdWU6IDEyLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGNvbHM6IDQsIHJvd3M6IDQsIHZhbHVlOiAxNiwgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRTaWduZWRUZXJtKHZhbHVlOiBudW1iZXIsIHN1ZmZpeCA9ICcnKTogc3RyaW5nIHtcbiAgY29uc3QgYWJzID0gTWF0aC5hYnModmFsdWUpO1xuICBjb25zdCBzaWduID0gdmFsdWUgPj0gMCA/ICcrJyA6ICdcdTIyMTInO1xuICByZXR1cm4gYCR7c2lnbn0gJHthYnN9JHtzdWZmaXh9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE51bWJlcih2YWx1ZTogbnVtYmVyKTogc3RyaW5nIHtcbiAgcmV0dXJuIHZhbHVlIDwgMCA/IGBcdTIyMTIke01hdGguYWJzKHZhbHVlKX1gIDogYCR7dmFsdWV9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFN0YW5kYXJkRXF1YXRpb25QbGFpbihsZXZlbDogTGV2ZWxDb25maWcpOiBzdHJpbmcge1xuICBjb25zdCBiUGFydCA9IGZvcm1hdFNpZ25lZFRlcm0obGV2ZWwuYiwgJ3gnKTtcbiAgY29uc3QgY1BhcnQgPSBmb3JtYXRTaWduZWRUZXJtKGxldmVsLmMpO1xuICByZXR1cm4gYHhcdTAwQjIgJHtiUGFydH0gJHtjUGFydH0gPSAwYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExldmVsTWF0aChsZXZlbDogTGV2ZWxDb25maWcpIHtcbiAgY29uc3QgaGFsZkIgPSBsZXZlbC5iIC8gMjtcbiAgY29uc3QgYWJzSGFsZkIgPSBNYXRoLmFicyhoYWxmQik7XG4gIGNvbnN0IGNvcm5lciA9IGhhbGZCICogaGFsZkI7XG4gIGNvbnN0IHJoc0luaXRpYWwgPSAtbGV2ZWwuYztcbiAgY29uc3QgcmhzQ29tcGxldGUgPSByaHNJbml0aWFsICsgY29ybmVyO1xuICBjb25zdCBiU2lnbiA9IGxldmVsLmIgPj0gMCA/ICcrJyA6ICdcdTIyMTInO1xuICBjb25zdCB2ZXJ0ZXhYID0gLWhhbGZCO1xuICBjb25zdCB2ZXJ0ZXhZID0gLXJoc0NvbXBsZXRlO1xuXG4gIHJldHVybiB7XG4gICAgaGFsZkIsXG4gICAgYWJzSGFsZkIsXG4gICAgY29ybmVyLFxuICAgIHJoc0luaXRpYWwsXG4gICAgcmhzQ29tcGxldGUsXG4gICAgYlNpZ24sXG4gICAgdmVydGV4WCxcbiAgICB2ZXJ0ZXhZLFxuICAgIHZlcnRleEZvcm1FcTogYCh4ICR7YlNpZ259ICR7YWJzSGFsZkJ9KVx1MDBCMiA9ICR7Zm9ybWF0TnVtYmVyKHJoc0NvbXBsZXRlKX1gLFxuICAgIHZlcnRleENvb3JkczogYCgke2Zvcm1hdE51bWJlcih2ZXJ0ZXhYKX0sICR7Zm9ybWF0TnVtYmVyKHZlcnRleFkpfSlgLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RXF1YXRpb25IVE1MKGxldmVsOiBMZXZlbENvbmZpZywgcGhhc2U6IFB1enpsZVBoYXNlKTogeyBzdGFnZTogc3RyaW5nOyBodG1sOiBzdHJpbmcgfSB7XG4gIGNvbnN0IG0gPSBnZXRMZXZlbE1hdGgobGV2ZWwpO1xuICBjb25zdCBiQ2xhc3MgPSBsZXZlbC5iID49IDAgPyAnZXEtc2FuZHN0b25lJyA6ICdlcS1zbGF0ZSc7XG4gIGNvbnN0IGJQYXJ0ID0gYDxzcGFuIGNsYXNzPVwiJHtiQ2xhc3N9XCI+JHtmb3JtYXRTaWduZWRUZXJtKGxldmVsLmIsICd4Jyl9PC9zcGFuPmA7XG4gIGNvbnN0IHgyID0gYDxzcGFuIGNsYXNzPVwiZXEtdGVycmFjb3R0YVwiPnhcdTAwQjI8L3NwYW4+YDtcbiAgY29uc3QgcmhzSW5pdCA9IGZvcm1hdE51bWJlcihtLnJoc0luaXRpYWwpO1xuXG4gIGlmIChwaGFzZSA9PT0gJ3NwbGl0Jykge1xuICAgIHJldHVybiB7XG4gICAgICBzdGFnZTogJ0lzb2xhdGUnLFxuICAgICAgaHRtbDogYCR7eDJ9ICR7YlBhcnR9ID0gJHtyaHNJbml0fWAsXG4gICAgfTtcbiAgfVxuICBpZiAocGhhc2UgPT09ICdwbGFjZV9oYWx2ZXMnKSB7XG4gICAgY29uc3QgaGFsZlRlcm0gPSBgPHNwYW4gY2xhc3M9XCIke2JDbGFzc31cIj4ke20uYlNpZ259ICR7bS5hYnNIYWxmQn14PC9zcGFuPmA7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN0YWdlOiAnU3BsaXQgYi8yJyxcbiAgICAgIGh0bWw6IGAke3gyfSAke2hhbGZUZXJtfSAke2hhbGZUZXJtfSA9ICR7cmhzSW5pdH1gLFxuICAgIH07XG4gIH1cbiAgaWYgKHBoYXNlID09PSAncGxhY2VfY29ybmVyJykge1xuICAgIHJldHVybiB7XG4gICAgICBzdGFnZTogJ0NvbXBsZXRlJyxcbiAgICAgIGh0bWw6IGAke3gyfSAke2JQYXJ0fSA8c3BhbiBjbGFzcz1cImVxLXR1cnF1b2lzZVwiPisgXHUyNUExPC9zcGFuPiA9ICR7cmhzSW5pdH0gPHNwYW4gY2xhc3M9XCJlcS10dXJxdW9pc2VcIj4rIFx1MjVBMTwvc3Bhbj5gLFxuICAgIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzdGFnZTogJ1ZlcnRleCBGb3JtJyxcbiAgICBodG1sOiBgPHNwYW4gY2xhc3M9XCJlcS1nb2xkXCI+JHttLnZlcnRleEZvcm1FcX08L3NwYW4+YCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBoYXNlSW5zdHJ1Y3Rpb24obGV2ZWw6IExldmVsQ29uZmlnLCBwaGFzZTogUHV6emxlUGhhc2UsIGlzQ29hcnNlOiBib29sZWFuKTogc3RyaW5nIHtcbiAgY29uc3QgdmVyYiA9IGlzQ29hcnNlID8gJ1RhcCcgOiAnQ2xpY2snO1xuICBjb25zdCBkcmFnVmVyYiA9IGlzQ29hcnNlID8gJ0RyYWcgb3IgdGFwJyA6ICdEcmFnIG9yIGNsaWNrJztcbiAgY29uc3QgbSA9IGdldExldmVsTWF0aChsZXZlbCk7XG4gIGNvbnN0IGFic0IgPSBNYXRoLmFicyhsZXZlbC5iKTtcblxuICBzd2l0Y2ggKHBoYXNlKSB7XG4gICAgY2FzZSAnc3BsaXQnOlxuICAgICAgcmV0dXJuIGBTdGVwIDE6ICR7dmVyYn0gdGhlICR7bGV2ZWwuYiA+PSAwID8gJycgOiAnXHUyMjEyJ30ke2Fic0J9eCBzdG9uZSBibG9jayB0byBzcGxpdCBpdCBpbnRvIHR3byBlcXVhbCAke20uYlNpZ24gPT09ICdcdTIyMTInID8gJ1x1MjIxMicgOiAnJ30ke20uYWJzSGFsZkJ9eCBoYWx2ZXMuYDtcbiAgICBjYXNlICdwbGFjZV9oYWx2ZXMnOlxuICAgICAgcmV0dXJuIGBTdGVwIDI6ICR7ZHJhZ1ZlcmJ9IGJvdGggJHttLmJTaWduID09PSAnXHUyMjEyJyA/ICdcdTIyMTInIDogJyd9JHttLmFic0hhbGZCfXggaGFsdmVzIG9udG8gdGhlIGdsb3dpbmcgcmlnaHQgJiBib3R0b20gZWRnZXMgb2YgeFx1MDBCMi5gO1xuICAgIGNhc2UgJ3BsYWNlX2Nvcm5lcic6XG4gICAgICByZXR1cm4gYFN0ZXAgMzogJHtkcmFnVmVyYn0gdGhlIGV4YWN0ICgke20uYWJzSGFsZkJ9XHUwMEQ3JHttLmFic0hhbGZCfSkgdHVycXVvaXNlIGNvcm5lciBzdG9uZSBmcm9tIHRoZSBxdWFycnkgdG8gY29tcGxldGUgdGhlIHNxdWFyZS5gO1xuICAgIGNhc2UgJ2NvbXBsZXRlJzpcbiAgICAgIHJldHVybiBgQ291cnR5YXJkICR7bGV2ZWwucm9tYW59IGNvbXBsZXRlISBBZGRpbmcgKyR7bS5jb3JuZXJ9IHRvIGJvdGggcGFucyByZXZlYWxzICR7bS52ZXJ0ZXhGb3JtRXF9LmA7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBoYXNlSGludChsZXZlbDogTGV2ZWxDb25maWcsIHBoYXNlOiBQdXp6bGVQaGFzZSk6IHN0cmluZyB7XG4gIGNvbnN0IG0gPSBnZXRMZXZlbE1hdGgobGV2ZWwpO1xuICBzd2l0Y2ggKHBoYXNlKSB7XG4gICAgY2FzZSAnc3BsaXQnOlxuICAgICAgcmV0dXJuIGBXZSBtb3ZlICR7Zm9ybWF0TnVtYmVyKGxldmVsLmMpfSB0byB0aGUgcmlnaHQgcGFuIHNvIHhcdTAwQjIgJHtmb3JtYXRTaWduZWRUZXJtKGxldmVsLmIsICd4Jyl9ID0gJHtmb3JtYXROdW1iZXIobS5yaHNJbml0aWFsKX0uIFRvIG1ha2UgYSBzeW1tZXRyaWMgc3F1YXJlLCBkaXZpZGUgYiA9ICR7Zm9ybWF0TnVtYmVyKGxldmVsLmIpfSBieSAyIHRvIGdldCAke2Zvcm1hdE51bWJlcihtLmhhbGZCKX0gb24gZWFjaCBzaWRlLmA7XG4gICAgY2FzZSAncGxhY2VfaGFsdmVzJzpcbiAgICAgIHJldHVybiBgUGxhY2Ugb25lICR7Zm9ybWF0TnVtYmVyKG0uaGFsZkIpfXggaGFsZiB2ZXJ0aWNhbGx5IGFsb25nIHRoZSByaWdodCBzaWRlIG9mIHhcdTAwQjIgYW5kIHJvdGF0ZSB0aGUgc2Vjb25kICR7Zm9ybWF0TnVtYmVyKG0uaGFsZkIpfXggaGFsZiBob3Jpem9udGFsbHkgYWxvbmcgdGhlIGJvdHRvbSBzaWRlLmA7XG4gICAgY2FzZSAncGxhY2VfY29ybmVyJzpcbiAgICAgIHJldHVybiBgTG9vayBhdCB0aGUgbWlzc2luZyBib3R0b20tcmlnaHQgY29ybmVyOiBpdCBtZWFzdXJlcyAke20uYWJzSGFsZkJ9IHdpZGUgYnkgJHttLmFic0hhbGZCfSB0YWxsLiBDb21wdXRlIChiLzIpXHUwMEIyID0gKCR7Zm9ybWF0TnVtYmVyKG0uaGFsZkIpfSlcdTAwQjIgPSAke20uY29ybmVyfSB0dXJxdW9pc2UgdW5pdCB0aWxlcyFgO1xuICAgIGNhc2UgJ2NvbXBsZXRlJzpcbiAgICAgIHJldHVybiBgQm90aCBzaWRlcyBvZiB0aGUgc2NhbGUgZ2FpbmVkICske20uY29ybmVyfTogeFx1MDBCMiAke2Zvcm1hdFNpZ25lZFRlcm0obGV2ZWwuYiwgJ3gnKX0gKyAke20uY29ybmVyfSBmYWN0b3JzIGludG8gJHttLnZlcnRleEZvcm1FcX0uIFRha2luZyB0aGUgc3F1YXJlIHJvb3QgZ2l2ZXMgJHtsZXZlbC5yb290c1RleHR9LmA7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9ICdwbGFjZScgfCAnc3BsaXQnIHwgJ3NoYXR0ZXInIHwgJ2NvbXBsZXRlJyB8ICdjbGljayc7XG5cbmNsYXNzIENvdXJ0eWFyZEF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY291cnR5YXJkX3NxdWFyZV9tYXNvbl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9tZWRpdGVycmFuZWFuLm1wMycsXG4gICAgICBwbGFjZTogJ2Fzc2V0cy9hdWRpby9zdG9uZV9wbGFjZS53YXYnLFxuICAgICAgc3BsaXQ6ICdhc3NldHMvYXVkaW8vc3RvbmVfc3BsaXQud2F2JyxcbiAgICAgIHNoYXR0ZXI6ICdhc3NldHMvYXVkaW8vc3RvbmVfc2hhdHRlci53YXYnLFxuICAgICAgY29tcGxldGU6ICdhc3NldHMvYXVkaW8vbGV2ZWxfY29tcGxldGUud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpbyA9IG5ldyBDb3VydHlhcmRBdWRpbygpO1xuIiwgImltcG9ydCB7IExFVkVMUywgZm9ybWF0RXF1YXRpb25IVE1MLCBmb3JtYXRTdGFuZGFyZEVxdWF0aW9uUGxhaW4sIGdldExldmVsTWF0aCwgZ2V0UGhhc2VIaW50LCBnZXRQaGFzZUluc3RydWN0aW9uIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgUHV6emxlUGhhc2UgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdExldmVsOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgaXNDb2Fyc2UgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWxJZHggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRQaGFzZTogUHV6emxlUGhhc2UgPSAnc3BsaXQnO1xuICBwcml2YXRlIGNvbXBsZXRlZFNldCA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVG9wV3JhcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTGV2ZWxOdW06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExldmVsTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXFTdGFnZUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlcXVhdGlvblRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0ZXBCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhpbnRDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50Qm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeUNhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlWZXJ0ZXhUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2aWN0b3J5Um9vdHNUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0TGV2ZWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGxldmVsc01vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbHNHcmlkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmh1ZFRvcFdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcC13cmFwJykhO1xuICAgIHRoaXMuaHVkTGV2ZWxOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLW51bScpITtcbiAgICB0aGlzLmh1ZExldmVsTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbmFtZScpITtcbiAgICB0aGlzLmVxU3RhZ2VMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcS1zdGFnZS1sYWJlbCcpITtcbiAgICB0aGlzLmVxdWF0aW9uVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcXVhdGlvbi10ZXh0JykhO1xuICAgIHRoaXMuc3RlcEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLWJhbm5lcicpITtcbiAgICB0aGlzLmhpbnRDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtY2FyZCcpITtcbiAgICB0aGlzLmhpbnRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtYm9keScpITtcbiAgICB0aGlzLnZpY3RvcnlDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktY2FyZCcpITtcbiAgICB0aGlzLnZpY3RvcnlWZXJ0ZXhUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktdmVydGV4LXRleHQnKSE7XG4gICAgdGhpcy52aWN0b3J5Um9vdHNUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktcm9vdHMtdGV4dCcpITtcbiAgICB0aGlzLmJ0bk5leHRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubGV2ZWxzTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWxzLW1vZGFsJykhO1xuICAgIHRoaXMubGV2ZWxzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbHMtZ3JpZCcpITtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEhhbmRsZXIpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgICAgc3RhcnRIYW5kbGVyKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxldmVscycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5MZXZlbHNNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1sZXZlbHMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZUxldmVsc01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxldmVsc01vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5sZXZlbHNNb2RhbCkge1xuICAgICAgICB0aGlzLmNsb3NlTGV2ZWxzTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGludCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnRvZ2dsZUhpbnQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtaGludCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmhpZGVIaW50KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuaGlkZUhpbnQoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzZXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuaGlkZUhpbnQoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dExldmVsKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUucG9pbnRlclR5cGUgPT09ICd0b3VjaCcpIHtcbiAgICAgICAgdGhpcy5pc0NvYXJzZSA9IHRydWU7XG4gICAgICB9XG4gICAgfSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB9XG5cbiAgZW5hYmxlU3RhcnQoaGFzUHJvZ3Jlc3M6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9IGhhc1Byb2dyZXNzID8gJ0NvbnRpbnVlIE1hc29ucnknIDogJ0JlZ2luIE1hc29ucnknO1xuICB9XG5cbiAgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wV3JhcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZpY3RvcnlDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGlkZUhpbnQoKTtcbiAgICB0aGlzLmNsb3NlTGV2ZWxzTW9kYWwoKTtcbiAgfVxuXG4gIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNldENvbXBsZXRlZExldmVscyhjb21wbGV0ZWQ6IG51bWJlcltdKTogdm9pZCB7XG4gICAgdGhpcy5jb21wbGV0ZWRTZXQgPSBuZXcgU2V0KGNvbXBsZXRlZCk7XG4gIH1cblxuICB1cGRhdGVIVUQobGV2ZWxJZHg6IG51bWJlciwgcGhhc2U6IFB1enpsZVBoYXNlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWxJZHggPSBsZXZlbElkeDtcbiAgICB0aGlzLmN1cnJlbnRQaGFzZSA9IHBoYXNlO1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW2xldmVsSWR4XTtcbiAgICBjb25zdCBlcSA9IGZvcm1hdEVxdWF0aW9uSFRNTChsZXZlbCwgcGhhc2UpO1xuXG4gICAgdGhpcy5odWRMZXZlbE51bS50ZXh0Q29udGVudCA9IGAke2xldmVsLmlkfSAvICR7TEVWRUxTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkTGV2ZWxOYW1lLnRleHRDb250ZW50ID0gbGV2ZWwubmFtZTtcbiAgICB0aGlzLmVxU3RhZ2VMYWJlbC50ZXh0Q29udGVudCA9IGVxLnN0YWdlO1xuICAgIHRoaXMuZXF1YXRpb25UZXh0LmlubmVySFRNTCA9IGVxLmh0bWw7XG5cbiAgICB0aGlzLmNsZWFyRmVlZGJhY2tUaW1lcigpO1xuICAgIHRoaXMuc3RlcEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdmZWVkYmFjay13YXJuJywgJ2ZlZWRiYWNrLXN1Y2Nlc3MnKTtcbiAgICBpZiAocGhhc2UgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIHRoaXMuc3RlcEJhbm5lci5jbGFzc0xpc3QuYWRkKCdmZWVkYmFjay1zdWNjZXNzJyk7XG4gICAgfVxuICAgIHRoaXMuc3RlcEJhbm5lci50ZXh0Q29udGVudCA9IGdldFBoYXNlSW5zdHJ1Y3Rpb24obGV2ZWwsIHBoYXNlLCB0aGlzLmlzQ29hcnNlKTtcblxuICAgIGlmICghdGhpcy5oaW50Q2FyZC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmhpbnRCb2R5LnRleHRDb250ZW50ID0gZ2V0UGhhc2VIaW50KGxldmVsLCBwaGFzZSk7XG4gICAgfVxuXG4gICAgaWYgKHBoYXNlID09PSAnY29tcGxldGUnKSB7XG4gICAgICBjb25zdCBtID0gZ2V0TGV2ZWxNYXRoKGxldmVsKTtcbiAgICAgIHRoaXMudmljdG9yeVZlcnRleFRleHQudGV4dENvbnRlbnQgPSBtLnZlcnRleEZvcm1FcTtcbiAgICAgIHRoaXMudmljdG9yeVJvb3RzVGV4dC5pbm5lckhUTUwgPSBgVmVydGV4OiA8c3Ryb25nPiR7bS52ZXJ0ZXhDb29yZHN9PC9zdHJvbmc+ICZuYnNwO1x1MDBCNyZuYnNwOyBSb290czogPHN0cm9uZz4ke2xldmVsLnJvb3RzVGV4dH08L3N0cm9uZz5gO1xuICAgICAgY29uc3QgaXNMYXN0ID0gbGV2ZWxJZHggPj0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgICB0aGlzLmJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdSZXBsYXkgQ291cnR5YXJkIEkgXHUyMUJBJyA6ICdOZXh0IENvdXJ0eWFyZCBcdTIxOTInO1xuICAgICAgdGhpcy52aWN0b3J5Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52aWN0b3J5Q2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBzaG93RmVlZGJhY2sobWVzc2FnZTogc3RyaW5nLCBraW5kOiAnd2FybicgfCAnc3VjY2VzcycgPSAnd2FybicpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyRmVlZGJhY2tUaW1lcigpO1xuICAgIHRoaXMuc3RlcEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdmZWVkYmFjay13YXJuJywgJ2ZlZWRiYWNrLXN1Y2Nlc3MnKTtcbiAgICB0aGlzLnN0ZXBCYW5uZXIuY2xhc3NMaXN0LmFkZChraW5kID09PSAnd2FybicgPyAnZmVlZGJhY2std2FybicgOiAnZmVlZGJhY2stc3VjY2VzcycpO1xuICAgIHRoaXMuc3RlcEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG5cbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmN1cnJlbnRMZXZlbElkeF07XG4gICAgICB0aGlzLnN0ZXBCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnZmVlZGJhY2std2FybicsICdmZWVkYmFjay1zdWNjZXNzJyk7XG4gICAgICBpZiAodGhpcy5jdXJyZW50UGhhc2UgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgICAgdGhpcy5zdGVwQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2ZlZWRiYWNrLXN1Y2Nlc3MnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RlcEJhbm5lci50ZXh0Q29udGVudCA9IGdldFBoYXNlSW5zdHJ1Y3Rpb24obGV2ZWwsIHRoaXMuY3VycmVudFBoYXNlLCB0aGlzLmlzQ29hcnNlKTtcbiAgICB9LCAyNjAwKTtcbiAgfVxuXG4gIHRvZ2dsZUhpbnQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmhpbnRDYXJkLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuaGlkZUhpbnQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5jdXJyZW50TGV2ZWxJZHhdO1xuICAgIHRoaXMuaGludEJvZHkudGV4dENvbnRlbnQgPSBnZXRQaGFzZUhpbnQobGV2ZWwsIHRoaXMuY3VycmVudFBoYXNlKTtcbiAgICB0aGlzLmhpbnRDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgaGlkZUhpbnQoKTogdm9pZCB7XG4gICAgdGhpcy5oaW50Q2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIG9wZW5MZXZlbHNNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsc0dyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2xldmVsLWNhcmQnO1xuICAgICAgaWYgKGlkeCA9PT0gdGhpcy5jdXJyZW50TGV2ZWxJZHgpIGNhcmQuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAodGhpcy5jb21wbGV0ZWRTZXQuaGFzKGlkeCkpIGNhcmQuY2xhc3NMaXN0LmFkZCgnY29tcGxldGVkJyk7XG5cbiAgICAgIGNvbnN0IHN0YXR1cyA9IHRoaXMuY29tcGxldGVkU2V0LmhhcyhpZHgpID8gJ1x1MjYwNScgOiBgTGV2ZWwgJHtsdmwuaWR9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtY2FyZC10b3BcIj5cbiAgICAgICAgICA8c3Bhbj5Db3VydHlhcmQgJHtsdmwucm9tYW59PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPiR7c3RhdHVzfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC1jYXJkLW5hbWVcIj4ke2x2bC5uYW1lfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtY2FyZC1lcVwiPiR7Zm9ybWF0U3RhbmRhcmRFcXVhdGlvblBsYWluKGx2bCl9PC9kaXY+XG4gICAgICBgO1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5jbG9zZUxldmVsc01vZGFsKCk7XG4gICAgICAgIHRoaXMuaGlkZUhpbnQoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RMZXZlbChpZHgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsc0dyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfSk7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGNsb3NlTGV2ZWxzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHN5bmNNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB0aGlzLmJ0bk11dGUudGl0bGUgPSBtdXRlZCA/ICdVbm11dGUgU291bmQnIDogJ011dGUgU291bmQnO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckZlZWRiYWNrVGltZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY291cnR5YXJkX21hc29uX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY3VycmVudExldmVsSW5kZXg6IDAsXG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIHNjb3JlOiAwLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcygpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRMZXZlbHM6IFtdIH07XG4gIH1cbiAgY29uc3QgaWR4ID0gTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50TGV2ZWxJbmRleClcbiAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKHJhdy5jdXJyZW50TGV2ZWxJbmRleCEpKSlcbiAgICA6IDA7XG4gIGNvbnN0IGNvbXBsZXRlZCA9IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZExldmVscylcbiAgICA/IEFycmF5LmZyb20oXG4gICAgICAgIG5ldyBTZXQoXG4gICAgICAgICAgcmF3LmNvbXBsZXRlZExldmVscy5maWx0ZXIoXG4gICAgICAgICAgICAobik6IG4gaXMgbnVtYmVyID0+IE51bWJlci5pc0ludGVnZXIobikgJiYgbiA+PSAwICYmIG4gPCBMRVZFTFMubGVuZ3RoLFxuICAgICAgICAgICksXG4gICAgICAgICksXG4gICAgICApXG4gICAgOiBbXTtcbiAgY29uc3Qgc2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSAmJiByYXcuc2NvcmUhID49IDAgPyBNYXRoLmZsb29yKHJhdy5zY29yZSEpIDogMDtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY3VycmVudExldmVsSW5kZXg6IGlkeCxcbiAgICBjb21wbGV0ZWRMZXZlbHM6IGNvbXBsZXRlZCxcbiAgICBzY29yZSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldERhdGE6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IGdldERhdGEoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxTQUF3QjtBQUFBLElBQ25DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsUUFDYixFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsTUFBTTtBQUFBLFFBQy9DLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxLQUFLO0FBQUEsUUFDOUMsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLE1BQU07QUFBQSxRQUMvQyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsTUFBTTtBQUFBLE1BQ2pEO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILFdBQVc7QUFBQSxNQUNYLGVBQWU7QUFBQSxRQUNiLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxNQUFNO0FBQUEsUUFDL0MsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLE1BQU07QUFBQSxRQUMvQyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsS0FBSztBQUFBLFFBQzlDLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLElBQUksV0FBVyxNQUFNO0FBQUEsTUFDbEQ7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsV0FBVztBQUFBLE1BQ1gsZUFBZTtBQUFBLFFBQ2IsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLE1BQU07QUFBQSxRQUMvQyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsTUFBTTtBQUFBLFFBQy9DLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLElBQUksV0FBVyxNQUFNO0FBQUEsUUFDaEQsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sSUFBSSxXQUFXLEtBQUs7QUFBQSxNQUNqRDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsUUFDYixFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsS0FBSztBQUFBLFFBQzlDLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxNQUFNO0FBQUEsUUFDL0MsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLE1BQU07QUFBQSxRQUMvQyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsTUFBTTtBQUFBLE1BQ2pEO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILFdBQVc7QUFBQSxNQUNYLGVBQWU7QUFBQSxRQUNiLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxNQUFNO0FBQUEsUUFDL0MsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLEtBQUs7QUFBQSxRQUM5QyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsTUFBTTtBQUFBLFFBQy9DLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxNQUFNO0FBQUEsTUFDakQ7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsV0FBVztBQUFBLE1BQ1gsZUFBZTtBQUFBLFFBQ2IsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLE1BQU07QUFBQSxRQUMvQyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsTUFBTTtBQUFBLFFBQy9DLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxLQUFLO0FBQUEsUUFDOUMsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sSUFBSSxXQUFXLE1BQU07QUFBQSxNQUNsRDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsUUFDYixFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLFdBQVcsTUFBTTtBQUFBLFFBQy9DLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxNQUFNO0FBQUEsUUFDL0MsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLEtBQUs7QUFBQSxRQUM5QyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxJQUFJLFdBQVcsTUFBTTtBQUFBLE1BQ2xEO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILFdBQVc7QUFBQSxNQUNYLGVBQWU7QUFBQSxRQUNiLEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLEdBQUcsV0FBVyxNQUFNO0FBQUEsUUFDL0MsRUFBRSxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sR0FBRyxXQUFXLE1BQU07QUFBQSxRQUMvQyxFQUFFLE1BQU0sR0FBRyxNQUFNLEdBQUcsT0FBTyxJQUFJLFdBQVcsTUFBTTtBQUFBLFFBQ2hELEVBQUUsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPLElBQUksV0FBVyxLQUFLO0FBQUEsTUFDakQ7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLFdBQVMsaUJBQWlCLE9BQWUsU0FBUyxJQUFZO0FBQ25FLFVBQU0sTUFBTSxLQUFLLElBQUksS0FBSztBQUMxQixVQUFNLE9BQU8sU0FBUyxJQUFJLE1BQU07QUFDaEMsV0FBTyxHQUFHLElBQUksSUFBSSxHQUFHLEdBQUcsTUFBTTtBQUFBLEVBQ2hDO0FBRU8sV0FBUyxhQUFhLE9BQXVCO0FBQ2xELFdBQU8sUUFBUSxJQUFJLFNBQUksS0FBSyxJQUFJLEtBQUssQ0FBQyxLQUFLLEdBQUcsS0FBSztBQUFBLEVBQ3JEO0FBRU8sV0FBUyw0QkFBNEIsT0FBNEI7QUFDdEUsVUFBTSxRQUFRLGlCQUFpQixNQUFNLEdBQUcsR0FBRztBQUMzQyxVQUFNLFFBQVEsaUJBQWlCLE1BQU0sQ0FBQztBQUN0QyxXQUFPLFNBQU0sS0FBSyxJQUFJLEtBQUs7QUFBQSxFQUM3QjtBQUVPLFdBQVMsYUFBYSxPQUFvQjtBQUMvQyxVQUFNLFFBQVEsTUFBTSxJQUFJO0FBQ3hCLFVBQU0sV0FBVyxLQUFLLElBQUksS0FBSztBQUMvQixVQUFNLFNBQVMsUUFBUTtBQUN2QixVQUFNLGFBQWEsQ0FBQyxNQUFNO0FBQzFCLFVBQU0sY0FBYyxhQUFhO0FBQ2pDLFVBQU0sUUFBUSxNQUFNLEtBQUssSUFBSSxNQUFNO0FBQ25DLFVBQU0sVUFBVSxDQUFDO0FBQ2pCLFVBQU0sVUFBVSxDQUFDO0FBRWpCLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsY0FBYyxNQUFNLEtBQUssSUFBSSxRQUFRLFdBQVEsYUFBYSxXQUFXLENBQUM7QUFBQSxNQUN0RSxjQUFjLElBQUksYUFBYSxPQUFPLENBQUMsS0FBSyxhQUFhLE9BQU8sQ0FBQztBQUFBLElBQ25FO0FBQUEsRUFDRjtBQUVPLFdBQVMsbUJBQW1CLE9BQW9CLE9BQXFEO0FBQzFHLFVBQU0sSUFBSSxhQUFhLEtBQUs7QUFDNUIsVUFBTSxTQUFTLE1BQU0sS0FBSyxJQUFJLGlCQUFpQjtBQUMvQyxVQUFNLFFBQVEsZ0JBQWdCLE1BQU0sS0FBSyxpQkFBaUIsTUFBTSxHQUFHLEdBQUcsQ0FBQztBQUN2RSxVQUFNLEtBQUs7QUFDWCxVQUFNLFVBQVUsYUFBYSxFQUFFLFVBQVU7QUFFekMsUUFBSSxVQUFVLFNBQVM7QUFDckIsYUFBTztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsTUFBTSxHQUFHLEVBQUUsSUFBSSxLQUFLLE1BQU0sT0FBTztBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUNBLFFBQUksVUFBVSxnQkFBZ0I7QUFDNUIsWUFBTSxXQUFXLGdCQUFnQixNQUFNLEtBQUssRUFBRSxLQUFLLElBQUksRUFBRSxRQUFRO0FBQ2pFLGFBQU87QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE1BQU0sR0FBRyxFQUFFLElBQUksUUFBUSxJQUFJLFFBQVEsTUFBTSxPQUFPO0FBQUEsTUFDbEQ7QUFBQSxJQUNGO0FBQ0EsUUFBSSxVQUFVLGdCQUFnQjtBQUM1QixhQUFPO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxNQUFNLEdBQUcsRUFBRSxJQUFJLEtBQUssaURBQTRDLE9BQU87QUFBQSxNQUN6RTtBQUFBLElBQ0Y7QUFDQSxXQUFPO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxNQUFNLHlCQUF5QixFQUFFLFlBQVk7QUFBQSxJQUMvQztBQUFBLEVBQ0Y7QUFFTyxXQUFTLG9CQUFvQixPQUFvQixPQUFvQixVQUEyQjtBQUNyRyxVQUFNLE9BQU8sV0FBVyxRQUFRO0FBQ2hDLFVBQU0sV0FBVyxXQUFXLGdCQUFnQjtBQUM1QyxVQUFNLElBQUksYUFBYSxLQUFLO0FBQzVCLFVBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxDQUFDO0FBRTdCLFlBQVEsT0FBTztBQUFBLE1BQ2IsS0FBSztBQUNILGVBQU8sV0FBVyxJQUFJLFFBQVEsTUFBTSxLQUFLLElBQUksS0FBSyxRQUFHLEdBQUcsSUFBSSw0Q0FBNEMsRUFBRSxVQUFVLFdBQU0sV0FBTSxFQUFFLEdBQUcsRUFBRSxRQUFRO0FBQUEsTUFDakosS0FBSztBQUNILGVBQU8sV0FBVyxRQUFRLFNBQVMsRUFBRSxVQUFVLFdBQU0sV0FBTSxFQUFFLEdBQUcsRUFBRSxRQUFRO0FBQUEsTUFDNUUsS0FBSztBQUNILGVBQU8sV0FBVyxRQUFRLGVBQWUsRUFBRSxRQUFRLE9BQUksRUFBRSxRQUFRO0FBQUEsTUFDbkUsS0FBSztBQUNILGVBQU8sYUFBYSxNQUFNLEtBQUssc0JBQXNCLEVBQUUsTUFBTSx5QkFBeUIsRUFBRSxZQUFZO0FBQUEsSUFDeEc7QUFBQSxFQUNGO0FBRU8sV0FBUyxhQUFhLE9BQW9CLE9BQTRCO0FBQzNFLFVBQU0sSUFBSSxhQUFhLEtBQUs7QUFDNUIsWUFBUSxPQUFPO0FBQUEsTUFDYixLQUFLO0FBQ0gsZUFBTyxXQUFXLGFBQWEsTUFBTSxDQUFDLENBQUMsOEJBQTJCLGlCQUFpQixNQUFNLEdBQUcsR0FBRyxDQUFDLE1BQU0sYUFBYSxFQUFFLFVBQVUsQ0FBQyw0Q0FBNEMsYUFBYSxNQUFNLENBQUMsQ0FBQyxnQkFBZ0IsYUFBYSxFQUFFLEtBQUssQ0FBQztBQUFBLE1BQ3hPLEtBQUs7QUFDSCxlQUFPLGFBQWEsYUFBYSxFQUFFLEtBQUssQ0FBQyx5RUFBc0UsYUFBYSxFQUFFLEtBQUssQ0FBQztBQUFBLE1BQ3RJLEtBQUs7QUFDSCxlQUFPLHdEQUF3RCxFQUFFLFFBQVEsWUFBWSxFQUFFLFFBQVEsK0JBQTRCLGFBQWEsRUFBRSxLQUFLLENBQUMsV0FBUSxFQUFFLE1BQU07QUFBQSxNQUNsSyxLQUFLO0FBQ0gsZUFBTyxtQ0FBbUMsRUFBRSxNQUFNLFdBQVEsaUJBQWlCLE1BQU0sR0FBRyxHQUFHLENBQUMsTUFBTSxFQUFFLE1BQU0saUJBQWlCLEVBQUUsWUFBWSxrQ0FBa0MsTUFBTSxTQUFTO0FBQUEsSUFDMUw7QUFBQSxFQUNGOzs7QUMvSkEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7QUFvQkEsV0FBUyw2QkFDUCxNQUNBLFNBQ007QUFDTixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZix3QkFBa0IsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNyQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUErQixHQUFHO0FBQ3BFLFlBQUksTUFBTSxPQUFXLG1CQUFrQixHQUFHLENBQUM7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsc0JBQ2IsTUFDQSxTQUNlO0FBQ2YsUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDbkMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsWUFBTSxRQUFRO0FBQUEsUUFDWixPQUFPLFFBQVEsSUFBK0IsRUFDM0MsT0FBTyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sTUFBTSxNQUFTLEVBQ2pDLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLFVBQVUsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBT08sV0FBUyxpQkFDZCxVQUNBLFVBQTJCLENBQUMsR0FDaEI7QUFDWixVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxjQUFjLENBQUMsaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ3pELGFBQU8sUUFBUSxXQUFXLE9BQU8sV0FBVztBQUMxQyxjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsWUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsZ0JBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFJQSxxQ0FBNkIsTUFBTSxPQUFPO0FBQzFDLGVBQU87QUFBQSxNQUNULEdBQUcsT0FBTztBQUFBLElBQ1o7QUFFQSxRQUFJLFdBQVc7QUFDZixVQUFNLE1BQU0sT0FBTyxXQUFtQjtBQUNwQyxVQUFJLFNBQVU7QUFDZCxVQUFJO0FBQ0YsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLGNBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUFBLE1BQzNDLFNBQVMsT0FBTztBQUNkLGdCQUFRLE1BQU0sd0JBQXdCLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxlQUFlLEVBQUMsUUFBUSxNQUFNLE9BQU07QUFDMUMsVUFBTSxNQUFPLFdBQXFDO0FBQ2xELFVBQU0sTUFBTyxXQUFpQztBQUM5QyxTQUFLO0FBQUEsTUFDSDtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksS0FBSyxvQkFBb0IsU0FBVSxNQUFLLElBQUksa0JBQWtCO0FBQUEsTUFDcEU7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUNBLFNBQUssaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVk7QUFFMUUsVUFBTSxjQUFjLFFBQVEsY0FBYztBQUMxQyxRQUFJLFFBQStDO0FBQ25ELFFBQUksT0FBTyxTQUFTLFdBQVcsS0FBSyxjQUFjLEdBQUc7QUFDbkQsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFNLFdBQVc7QUFDNUMsY0FBUSxZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxTQUFTO0FBQUEsSUFDM0Q7QUFFQSxXQUFPLE1BQU07QUFDWCxpQkFBVztBQUNYLFlBQU0sTUFBTTtBQUNaLFVBQUksVUFBVSxLQUFNLGVBQWMsS0FBSztBQUFBLElBQ3pDO0FBQUEsRUFDRjs7O0FDdk1BLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3hiQSxNQUFNLGlCQUFOLE1BQXFCO0FBQUEsSUFDWDtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBRXJCLGNBQWM7QUFDWixXQUFLLFVBQVUsWUFBWTtBQUFBLFFBQ3pCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFNLFVBQXlCO0FBQzdCLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFlBQU0sS0FBSyxRQUFRLEtBQUs7QUFBQSxRQUN0QixLQUFLO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxTQUFTO0FBQUEsUUFDVCxVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFdBQUssUUFBUSxPQUFPO0FBQ3BCLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssUUFBUSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDdkU7QUFBQSxJQUNGO0FBQUEsSUFFQSxRQUFRLEtBQWEsTUFBa0U7QUFDckYsV0FBSyxRQUFRLE9BQU87QUFDcEIsV0FBSyxRQUFRLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDaEM7QUFBQSxJQUVBLGFBQXNCO0FBQ3BCLFlBQU0sUUFBUSxLQUFLLFFBQVEsV0FBVztBQUN0QyxVQUFJLENBQUMsU0FBUyxDQUFDLEtBQUssWUFBWTtBQUM5QixhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVBLFVBQW1CO0FBQ2pCLGFBQU8sS0FBSyxRQUFRLFFBQVE7QUFBQSxJQUM5QjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFFBQVEsSUFBSSxlQUFlOzs7QUpuRHhDLE1BQU0sa0JBQWtCLE1BQU07QUFDOUIsTUFBTSxnQkFBZ0IsTUFBTTtBQUM1QixNQUFNLGdCQUFnQixNQUFNO0FBQzVCLE1BQU0sb0JBQW9CLE1BQU07QUFzRHpCLE1BQU0saUJBQU4sY0FBNkIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDdkM7QUFBQSxJQUNBLGFBQWE7QUFBQSxJQUNiLFFBQXFCO0FBQUEsSUFDckIsV0FBVztBQUFBLElBQ1gsWUFBWTtBQUFBLElBQ1osa0JBQWtCO0FBQUEsSUFFbEI7QUFBQSxJQUNBLFdBQWdILENBQUM7QUFBQSxJQUNqSDtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBLGVBQW9EO0FBQUEsSUFDcEQsY0FBbUQ7QUFBQSxJQUNuRCxpQkFBc0Q7QUFBQSxJQUN0RCxrQkFBdUQ7QUFBQSxJQUN2RCxjQUFtRDtBQUFBLElBQ25ELGFBQStCLENBQUM7QUFBQSxJQUNoQyxlQUFvQyxDQUFDO0FBQUEsSUFDckMsa0JBQXVEO0FBQUEsSUFDdkQsaUJBQXFEO0FBQUEsSUFDckQsa0JBQXNEO0FBQUEsSUFDdEQsZ0JBQTJDLENBQUM7QUFBQTtBQUFBLElBRzVDLHFCQUEwRDtBQUFBLElBQzFELG1CQUF3RDtBQUFBLElBQ3hELG9CQUF5RDtBQUFBLElBQ3pELGNBQThDO0FBQUEsSUFDOUMsZUFBK0M7QUFBQSxJQUMvQyx5QkFBOEQ7QUFBQSxJQUM5RCx3QkFBNkQ7QUFBQSxJQUM3RCxtQkFBbUI7QUFBQSxJQUVuQixnQkFBOEQ7QUFBQSxJQUV0RSxZQUFZLE9BQW1CO0FBQzdCLFlBQU0sRUFBRSxLQUFLLGlCQUFpQixDQUFDO0FBQy9CLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVBLFVBQWdCO0FBQ2QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLHFDQUFxQztBQUNyRSxXQUFLLEtBQUssTUFBTSxXQUFXLDRCQUE0QjtBQUN2RCxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLG9CQUFvQixxQ0FBcUM7QUFDekUsV0FBSyxLQUFLLE1BQU0sdUJBQXVCLHdDQUF3QztBQUMvRSxXQUFLLEtBQUssTUFBTSxvQkFBb0IscUNBQXFDO0FBQ3pFLFdBQUssS0FBSyxNQUFNLGdCQUFnQixpQ0FBaUM7QUFBQSxJQUNuRTtBQUFBLElBRUEsU0FBZTtBQUViLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssV0FBVyxDQUFDO0FBQ2pCLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssZUFBZSxDQUFDO0FBQ3JCLFdBQUssZ0JBQWdCLENBQUM7QUFFdEIsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxjQUFjLEVBQUUsVUFBVSxHQUFHO0FBQ2pFLFdBQUssZUFBZTtBQUVwQixXQUFLLGFBQWEsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ3pDLFdBQUssYUFBYSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDekMsV0FBSyxjQUFjLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUMxQyxXQUFLLFVBQVUsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBRXRDLFdBQUssb0JBQW9CLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQzVELFdBQUssVUFBVSxLQUFLLFlBQVksS0FBSztBQUVyQyxXQUFLLGdCQUFnQixDQUFDLGFBQWtDO0FBQ3RELFlBQUksQ0FBQyxLQUFLLFNBQVMsQ0FBQyxLQUFLLE1BQU0sU0FBUyxFQUFHO0FBQzNDLGFBQUssb0JBQW9CLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFDeEQsYUFBSyxzQkFBc0I7QUFBQSxNQUM3QjtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBRTFDLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxZQUFJLEtBQUssZUFBZTtBQUN0QixlQUFLLE1BQU0sSUFBSSxVQUFVLEtBQUssYUFBYTtBQUMzQyxlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLFFBQVE7QUFBQSxJQUNyQjtBQUFBLElBRVMsT0FBTyxPQUFlLE9BQXFCO0FBQ2xELFlBQU0sS0FBSyxLQUFLLElBQUksT0FBTyxFQUFFLElBQUk7QUFDakMsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBRXJCLGlCQUFXLEtBQUssS0FBSyxVQUFVO0FBQzdCLFVBQUUsU0FBUyxLQUFLO0FBQ2hCLFVBQUUsT0FBTyxLQUFLLEVBQUUsS0FBSztBQUNyQixVQUFFLE9BQU8sS0FBSyxFQUFFLEtBQUs7QUFDckIsVUFBRSxPQUFPLFNBQVMsRUFBRSxhQUFhLE9BQU8sT0FBTyxLQUFLLElBQUksRUFBRSxLQUFLLEVBQUU7QUFDakUsWUFBSSxFQUFFLE9BQU8sSUFBSSxJQUFLLEdBQUUsT0FBTyxJQUFJLElBQUk7QUFDdkMsWUFBSSxFQUFFLE9BQU8sSUFBSSxJQUFJLEdBQUksR0FBRSxPQUFPLElBQUk7QUFDdEMsWUFBSSxFQUFFLE9BQU8sSUFBSSxJQUFLLEdBQUUsT0FBTyxJQUFJLElBQUk7QUFBQSxNQUN6QztBQUVBLFVBQUksS0FBSyxlQUFlLEtBQUssVUFBVSxTQUFTO0FBQzlDLGNBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBTSxJQUFJO0FBQy9DLGFBQUssWUFBWSxJQUFLLEtBQUssWUFBWSxRQUFRLE9BQU8sSUFBZTtBQUFBLE1BQ3ZFO0FBQUEsSUFDRjtBQUFBLElBRU8sYUFBYSxVQUF5QjtBQUMzQyxXQUFLLFlBQVk7QUFDakIsVUFBSSxPQUFPLGFBQWEsVUFBVTtBQUNoQyxhQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE9BQU8sU0FBUyxHQUFHLFFBQVEsQ0FBQztBQUFBLE1BQ3JFO0FBQ0EsV0FBSyxVQUFVLEtBQUssWUFBWSxJQUFJO0FBQUEsSUFDdEM7QUFBQSxJQUVPLFdBQXdCO0FBQzdCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLGdCQUF3QjtBQUM3QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxjQUFzQjtBQUMzQixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxnQkFBMEM7QUFDL0MsYUFBTyxLQUFLLFNBQ1IsRUFBRSxHQUFHLEtBQUssTUFBTSxLQUFLLE9BQU8sU0FBUyxHQUFHLEdBQUcsS0FBSyxNQUFNLEtBQUssT0FBTyxTQUFTLEVBQUUsSUFDN0UsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDbkI7QUFBQSxJQUVPLFVBQVUsT0FBZSxTQUFTLE1BQVk7QUFDbkQsV0FBSyxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxPQUFPLFNBQVMsR0FBRyxLQUFLLENBQUM7QUFDaEUsV0FBSyxRQUFRO0FBQ2IsV0FBSyxXQUFXO0FBQ2hCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssc0JBQXNCO0FBQzNCLFVBQUksUUFBUTtBQUNWLGFBQUssTUFBTSxjQUFjLEtBQUssWUFBWSxLQUFLLEtBQUs7QUFBQSxNQUN0RDtBQUFBLElBQ0Y7QUFBQSxJQUVPLGFBQW1CO0FBQ3hCLFdBQUssVUFBVSxLQUFLLFlBQVksSUFBSTtBQUFBLElBQ3RDO0FBQUE7QUFBQSxJQUdPLGtCQUF3QjtBQUM3QixVQUFJLENBQUMsS0FBSyxhQUFhLEtBQUssZ0JBQWlCO0FBQzdDLFVBQUksS0FBSyxVQUFVLFNBQVM7QUFDMUIsYUFBSyxhQUFhO0FBQUEsTUFDcEIsV0FBVyxLQUFLLFVBQVUsZ0JBQWdCO0FBQ3hDLGNBQU0sT0FBTyxLQUFLLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxlQUFlLElBQUk7QUFDOUQsWUFBSSxNQUFNO0FBQ1IsZ0JBQU0sT0FBTyxLQUFLLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxlQUFlLE9BQU8sSUFBSSxXQUFXO0FBQ2hGLGVBQUssZUFBZSxNQUFNLElBQUk7QUFBQSxRQUNoQztBQUFBLE1BQ0YsV0FBVyxLQUFLLFVBQVUsZ0JBQWdCO0FBQ3hDLGNBQU0sVUFBVSxLQUFLLGFBQWEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLGFBQWEsQ0FBQyxFQUFFLE1BQU07QUFDN0UsWUFBSSxTQUFTO0FBQ1gsZUFBSyxrQkFBa0IsT0FBTztBQUFBLFFBQ2hDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxTQUFTLGNBQUFBLFFBQU8sS0FBSyxhQUFhLEtBQUssR0FBRztBQUNoRCxjQUFNLE9BQU8sS0FBSyxJQUFJO0FBQUEsVUFDcEIsY0FBQUEsUUFBTyxLQUFLLFFBQVEsR0FBRyxDQUFDO0FBQUEsVUFDeEIsY0FBQUEsUUFBTyxLQUFLLFFBQVEsR0FBRyxDQUFDO0FBQUEsVUFDeEI7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFDQSxhQUFLLFNBQVMsQ0FBQztBQUNmLGFBQUssU0FBUyxLQUFLO0FBQUEsVUFDakIsUUFBUTtBQUFBLFVBQ1IsSUFBSSxjQUFBQSxRQUFPLEtBQUssYUFBYSxJQUFJLEVBQUU7QUFBQSxVQUNuQyxJQUFJLGNBQUFBLFFBQU8sS0FBSyxhQUFhLEtBQUssRUFBRTtBQUFBLFVBQ3BDLFdBQVcsY0FBQUEsUUFBTyxLQUFLLGFBQWEsTUFBTSxJQUFJO0FBQUEsVUFDOUMsT0FBTyxjQUFBQSxRQUFPLEtBQUssYUFBYSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQUEsUUFDaEQsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBb0IsR0FBVyxHQUFpQjtBQUN0RCxVQUFJLENBQUMsS0FBSyxRQUFTO0FBQ25CLFdBQUssUUFBUSxZQUFZLElBQUksR0FBRyxJQUFJLENBQUM7QUFDckMsWUFBTSxTQUFTLElBQUksS0FBSyxRQUFRO0FBQ2hDLFlBQU0sU0FBUyxJQUFJLEtBQUssUUFBUTtBQUNoQyxZQUFNLFFBQVEsS0FBSyxJQUFJLFFBQVEsTUFBTTtBQUNyQyxXQUFLLFFBQVEsU0FBUyxLQUFLO0FBQUEsSUFDN0I7QUFBQSxJQUVRLGNBQWMsT0FBbUM7QUFDdkQsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sYUFBYSxJQUFJLElBQUk7QUFDM0IsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLENBQUMsSUFBSTtBQUVyQyxZQUFNLFVBQVUsSUFBSSxNQUFNLEtBQUs7QUFDL0IsWUFBTSxhQUFhLElBQUksTUFBTSxLQUFLO0FBQ2xDLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLFVBQVUsVUFBVTtBQUVyRCxVQUFJLENBQUMsWUFBWTtBQUVmLGNBQU0sWUFBWSxJQUFJO0FBQ3RCLGNBQU1DLGdCQUFlLEtBQUssSUFBSSxZQUFZLElBQUksU0FBUyxFQUFFO0FBRXpELGNBQU1DLFlBQVcsY0FBQUYsUUFBTyxLQUFLLE1BQU1DLGlCQUFnQixNQUFNLFdBQVcsSUFBSSxFQUFFO0FBQzFFLGNBQU1FLGFBQVlELFlBQVc7QUFDN0IsY0FBTUUsZUFBY0QsYUFBWSxXQUFXRDtBQUUzQyxjQUFNRyxnQkFBZSxLQUFLLElBQUksS0FBSyxZQUFZRCxnQkFBZSxJQUFJLEVBQUU7QUFDcEUsY0FBTUUsZ0JBQWUsVUFBVSxLQUFLLElBQUksS0FBSyxTQUFTRixnQkFBZSxJQUFJLENBQUM7QUFFMUUsY0FBTUcsYUFBWUYsZ0JBQWVGLGFBQVk7QUFDN0MsY0FBTUssYUFBWUYsZ0JBQWVILGFBQVk7QUFDN0MsY0FBTU0sYUFBWSxXQUFXUDtBQUU3QixjQUFNLFlBQVksSUFBSTtBQUN0QixjQUFNLFlBQVksS0FBSyxJQUFJLElBQUksS0FBTSxHQUFHO0FBQ3hDLGNBQU0sU0FBUyxVQUFVLFNBQVM7QUFDbEMsY0FBTSxVQUFVLFVBQVUsU0FBUztBQUNuQyxjQUFNLFVBQVUsS0FBSyxJQUFJLFNBQVMsTUFBTSxHQUFHO0FBRTNDLGVBQU87QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLFlBQVk7QUFBQSxVQUNaLFdBQUFDO0FBQUEsVUFDQSxVQUFBRDtBQUFBLFVBQ0EsV0FBQUs7QUFBQSxVQUNBLFdBQUFDO0FBQUEsVUFDQSxZQUFZSCxnQkFBZUYsYUFBWU0sYUFBWTtBQUFBLFVBQ25ELFlBQVlEO0FBQUEsVUFDWixhQUFhRDtBQUFBLFVBQ2IsYUFBYUQsZ0JBQWVILGFBQVlNLGFBQVk7QUFBQSxVQUNwRCxlQUFlSixnQkFBZUYsYUFBWU0sYUFBWTtBQUFBLFVBQ3RELGVBQWVILGdCQUFlSCxhQUFZTSxhQUFZO0FBQUEsVUFDdEQsUUFBUTtBQUFBLFVBQ1I7QUFBQSxVQUNBLFlBQVksS0FBSyxJQUFJLFlBQVksTUFBTSxHQUFHO0FBQUEsVUFDMUMsU0FBUztBQUFBLFVBQ1Q7QUFBQSxVQUNBLFNBQVM7QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLGVBQWUsS0FBSyxJQUFJLElBQUksSUFBSSxTQUFTLElBQUk7QUFDbkQsWUFBTSxXQUFXLGNBQUFULFFBQU8sS0FBSyxNQUFNLGdCQUFnQixNQUFNLFdBQVcsSUFBSSxFQUFFO0FBQzFFLFlBQU0sWUFBWSxXQUFXO0FBQzdCLFlBQU0sY0FBYyxZQUFZLFdBQVc7QUFFM0MsWUFBTSxnQkFBZ0IsSUFBSSxlQUFlO0FBQ3pDLFlBQU0sZUFBZSxVQUFVO0FBQy9CLFlBQU0sWUFBWSxlQUFlLFlBQVk7QUFDN0MsWUFBTSxZQUFZLGVBQWUsWUFBWTtBQUM3QyxZQUFNLFlBQVksV0FBVztBQUU3QixZQUFNLGNBQWMsZUFBZSxjQUFjO0FBQ2pELFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLGFBQWEsV0FBVztBQUV6RCxhQUFPO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixZQUFZO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsWUFBWSxlQUFlLFlBQVksWUFBWTtBQUFBLFFBQ25ELFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLGFBQWEsZUFBZSxZQUFZLFlBQVk7QUFBQSxRQUNwRCxlQUFlLGVBQWUsWUFBWSxZQUFZO0FBQUEsUUFDdEQsZUFBZSxlQUFlLFlBQVksWUFBWTtBQUFBLFFBQ3RELFFBQVEsSUFBSTtBQUFBLFFBQ1osUUFBUSxjQUFjLFNBQVM7QUFBQSxRQUMvQixZQUFZLEtBQUssSUFBSSxJQUFJLE1BQU0sR0FBRztBQUFBLFFBQ2xDLFNBQVMsSUFBSTtBQUFBLFFBQ2IsU0FBUyxjQUFjLFNBQVM7QUFBQSxRQUNoQyxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksR0FBRztBQUFBLFFBQzdCLFNBQVMsS0FBSyxJQUFJLFNBQVMsTUFBTSxHQUFHO0FBQUEsTUFDdEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsV0FBSyxPQUFPLFFBQVE7QUFDcEIsV0FBSyxXQUFXLFVBQVUsSUFBSTtBQUM5QixXQUFLLFdBQVcsVUFBVSxJQUFJO0FBQzlCLFdBQUssWUFBWSxVQUFVLElBQUk7QUFDL0IsV0FBSyxRQUFRLFVBQVUsSUFBSTtBQUUzQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssY0FBYztBQUNuQixXQUFLLGFBQWEsQ0FBQztBQUNuQixXQUFLLGVBQWUsQ0FBQztBQUNyQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGdCQUFnQixDQUFDO0FBQ3RCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssY0FBYztBQUNuQixXQUFLLGVBQWU7QUFDcEIsV0FBSyx3QkFBd0I7QUFDN0IsV0FBSyx5QkFBeUI7QUFBQSxJQUNoQztBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFlBQU0sVUFBVSxLQUFLLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEdBQUcsR0FBRyxjQUFjO0FBQ3pFLFlBQU0sVUFBVSxLQUFLLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEdBQUcsR0FBRyxjQUFjO0FBRXpFLFdBQUssZUFBZTtBQUNwQixZQUFNLFFBQVEsT0FBTyxLQUFLLFVBQVU7QUFDcEMsV0FBSyxTQUFTLEtBQUssY0FBYyxLQUFLO0FBRXRDLFdBQUsscUJBQXFCLEtBQUs7QUFDL0IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssa0JBQWtCLEtBQUs7QUFFNUIsVUFBSSxLQUFLLFVBQVUsU0FBUztBQUMxQixhQUFLLG9CQUFvQixLQUFLO0FBQzlCLGFBQUssaUJBQWlCLE9BQU8sS0FBSztBQUFBLE1BQ3BDLFdBQVcsS0FBSyxVQUFVLGdCQUFnQjtBQUN4QyxhQUFLLGdCQUFnQixLQUFLO0FBQzFCLGFBQUssaUJBQWlCLE9BQU8sU0FBUyxPQUFPO0FBQzdDLGFBQUssaUJBQWlCLE9BQU8sS0FBSztBQUFBLE1BQ3BDLFdBQVcsS0FBSyxVQUFVLGdCQUFnQjtBQUN4QyxhQUFLLGdCQUFnQixLQUFLO0FBQzFCLGFBQUssaUJBQWlCLE9BQU8sU0FBUyxRQUFRO0FBQzlDLGFBQUssdUJBQXVCLEtBQUs7QUFDakMsYUFBSyxpQkFBaUIsT0FBTyxJQUFJO0FBQUEsTUFDbkMsT0FBTztBQUNMLGFBQUssaUJBQWlCLE9BQU8sU0FBUyxRQUFRO0FBQzlDLGFBQUsscUJBQXFCLE9BQU8sS0FBSztBQUN0QyxhQUFLLGlCQUFpQixPQUFPLEtBQUs7QUFDbEMsYUFBSyxtQkFBbUIsT0FBTyxLQUFLO0FBQ3BDLGFBQUsseUJBQXlCLE9BQU8sS0FBSztBQUFBLE1BQzVDO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQXFCLE9BQTBCO0FBQ3JELFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLENBQUMsSUFBSTtBQUNyQyxZQUFNLFlBQVksRUFBRSxZQUFZLFdBQVcsRUFBRTtBQUM3QyxZQUFNLE9BQU8sRUFBRSxZQUFZLEVBQUUsWUFBWTtBQUN6QyxZQUFNLE1BQU0sRUFBRSxZQUFZLEVBQUUsWUFBWTtBQUd4QyxZQUFNLE1BQU07QUFDWixZQUFNLE1BQU0sS0FBSyxJQUFJLFNBQVM7QUFDOUIsVUFBSSxVQUFVLFNBQVUsSUFBSTtBQUM1QixVQUFJLGdCQUFnQixPQUFPLE1BQU0sR0FBRyxNQUFNLE1BQU0sR0FBRyxZQUFZLE1BQU0sR0FBRyxZQUFZLE1BQU0sR0FBRyxFQUFFO0FBQy9GLFVBQUksVUFBVSxVQUFVLElBQUk7QUFDNUIsVUFBSSxnQkFBZ0IsT0FBTyxLQUFLLE1BQU0sS0FBSyxZQUFZLE1BQU0sR0FBRyxZQUFZLE1BQU0sR0FBRyxFQUFFO0FBQ3ZGLFVBQUksVUFBVSxLQUFLLFVBQVUsR0FBRztBQUNoQyxVQUFJLGtCQUFrQixPQUFPLEtBQUssTUFBTSxLQUFLLFlBQVksTUFBTSxHQUFHLFlBQVksTUFBTSxHQUFHLEVBQUU7QUFDekYsV0FBSyxXQUFXLElBQUksR0FBRztBQUd2QixZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQ25DLFlBQU0sV0FBVyxNQUFNLEtBQUssV0FBVyxTQUFTO0FBQ2hELFdBQUssV0FBVyxJQUFJLEtBQUs7QUFHekIsWUFBTSxZQUFZLEtBQUssSUFDcEIsS0FBSyxFQUFFLFdBQVcsTUFBTSxJQUFJLEtBQUs7QUFBQSxRQUNoQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFlBQU0sYUFBYSxLQUFLLElBQ3JCLEtBQUssT0FBTyxJQUFJLEVBQUUsV0FBVyxLQUFLO0FBQUEsUUFDakMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLFdBQVcsSUFBSSxDQUFDLFdBQVcsVUFBVSxDQUFDO0FBQUEsSUFDN0M7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxZQUFZLEtBQUssSUFBSSxVQUFVLEVBQUUsV0FBVyxFQUFFLFNBQVM7QUFHN0QsWUFBTSxTQUFTLEtBQUssSUFBSSxVQUFVLEdBQUcsR0FBRyxFQUFFLFdBQVcsRUFBRSxXQUFXLFNBQVUsSUFBSTtBQUNoRixZQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFNBQVM7QUFDN0MsYUFBTyxlQUFlLEVBQUUsWUFBWSxpQkFBaUIsRUFBRSxZQUFZLGVBQWU7QUFFbEYsWUFBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxHQUFHLEdBQUcsU0FBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVUsR0FBRyxLQUFLLE1BQU0sRUFBRSxZQUFZLElBQUksQ0FBQztBQUFBLFFBQzNDLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsZ0JBQVUsSUFBSSxDQUFDLFFBQVEsUUFBUSxLQUFLLENBQUM7QUFDckMsV0FBSyxXQUFXLElBQUksU0FBUztBQUFBLElBQy9CO0FBQUEsSUFFUSwwQkFDTixPQUNBLFlBQ0EsVUFDOEI7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFNBQVMsUUFBUSxFQUFFO0FBQ3pCLFlBQU0sU0FBUyxFQUFFO0FBQ2pCLFlBQU0sWUFBWSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFFekMsWUFBTSxTQUFTLEtBQUssSUFBSSxVQUFVLEdBQUcsR0FBRyxRQUFRLFFBQVEsU0FBVSxJQUFJO0FBQ3RFLGdCQUFVLElBQUksTUFBTTtBQUVwQixZQUFNLFNBQVMsYUFBYSxxQkFBcUI7QUFDakQsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxLQUFLLENBQUMsU0FBUyxJQUFJLEVBQUUsWUFBWSxJQUFJO0FBQzNDLGNBQU0sUUFBUSxLQUFLLElBQUksTUFBTSxJQUFJLEdBQUcsTUFBTTtBQUMxQyxjQUFNLGVBQWUsRUFBRSxXQUFXLGVBQWUsU0FBUyxhQUFhO0FBQ3ZFLGtCQUFVLElBQUksS0FBSztBQUFBLE1BQ3JCO0FBRUEsWUFBTSxjQUFjLGFBQWEsWUFBWTtBQUM3QyxZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLEdBQUcsR0FBRyxVQUFVO0FBQUEsUUFDcEIsWUFBWTtBQUFBLFFBQ1osVUFBVSxHQUFHLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxFQUFFLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFBQSxRQUN4RCxXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFlBQU0sUUFBUSxZQUFZO0FBQzFCLGdCQUFVLElBQUksS0FBSztBQUVuQixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsb0JBQW9CLE9BQTBCO0FBQ3BELFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLENBQUM7QUFDN0IsWUFBTSxRQUFRLE1BQU0sSUFBSTtBQUN4QixZQUFNLFNBQVMsT0FBTyxFQUFFO0FBQ3hCLFlBQU0sU0FBUyxFQUFFO0FBR2pCLFlBQU0sU0FBUyxFQUFFLFlBQVksRUFBRSxZQUFZLElBQUksU0FBUyxJQUFJO0FBQzVELFlBQU0sY0FBYyxFQUFFLGFBQWEsRUFBRSxRQUFRLFNBQVMsSUFBSSxLQUFLLEVBQUUsUUFBUSxPQUFPLFNBQVM7QUFDekYsWUFBTSxTQUFTLEtBQUssSUFBSSxRQUFRLFdBQVc7QUFDM0MsWUFBTSxTQUFTLEVBQUU7QUFFakIsWUFBTSxXQUFXLEdBQUcsUUFBUSxXQUFNLEVBQUUsR0FBRyxJQUFJO0FBQzNDLFlBQU0sUUFBUSxLQUFLLDBCQUEwQixNQUFNLE9BQU8sUUFBUTtBQUNsRSxZQUFNLFlBQVksUUFBUSxNQUFNO0FBR2hDLFlBQU0sVUFBVSxLQUFLLElBQUksU0FBUztBQUNsQyxjQUFRLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDbkMsWUFBTSxVQUFVO0FBQ2hCLFlBQU0sU0FBUztBQUNmLGVBQVMsSUFBSSxDQUFDLFNBQVMsSUFBSSxHQUFHLElBQUksU0FBUyxJQUFJLEdBQUcsS0FBSyxVQUFVLFFBQVE7QUFDdkUsZ0JBQVEsVUFBVTtBQUNsQixnQkFBUSxPQUFPLEdBQUcsQ0FBQztBQUNuQixnQkFBUSxPQUFPLEdBQUcsS0FBSyxJQUFJLElBQUksU0FBUyxTQUFTLElBQUksQ0FBQyxDQUFDO0FBQ3ZELGdCQUFRLFdBQVc7QUFBQSxNQUNyQjtBQUNBLFlBQU0sSUFBSSxPQUFPO0FBR2pCLFlBQU0sT0FBTyxLQUFLLElBQUksU0FBUyxJQUFJLEVBQUU7QUFDckMsWUFBTSxPQUFPLEtBQUssSUFBSSxTQUFTLElBQUksRUFBRTtBQUNyQyxZQUFNLFFBQVEsTUFBTSxJQUFJO0FBQ3hCLFlBQU0sZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQzVDLFlBQU0sR0FBRyxlQUFlLE1BQU07QUFDNUIsWUFBSSxDQUFDLEtBQUssYUFBYSxLQUFLLFVBQVUsV0FBVyxLQUFLLGdCQUFpQjtBQUN2RSxhQUFLLGFBQWE7QUFBQSxNQUNwQixDQUFDO0FBQ0QsWUFBTSxHQUFHLGVBQWUsTUFBTTtBQUM1QixZQUFJLEtBQUssVUFBVSxRQUFTLE1BQUssT0FBTyxJQUFJLEVBQUUsU0FBUyxPQUFPLE9BQU8sTUFBTSxVQUFVLElBQUksQ0FBQztBQUFBLE1BQzVGLENBQUM7QUFDRCxZQUFNLEdBQUcsY0FBYyxNQUFNO0FBQzNCLFlBQUksS0FBSyxVQUFVLFFBQVMsTUFBSyxPQUFPLElBQUksRUFBRSxTQUFTLE9BQU8sT0FBTyxHQUFLLFVBQVUsSUFBSSxDQUFDO0FBQUEsTUFDM0YsQ0FBQztBQUVELFdBQUssV0FBVyxJQUFJLEtBQUs7QUFDekIsV0FBSyxlQUFlO0FBR3BCLFlBQU0sU0FBUyxTQUFTLFNBQVMsSUFBSTtBQUNyQyxZQUFNLFFBQVEsS0FBSyxJQUFJLFVBQVUsUUFBUSxNQUFNO0FBQy9DLFlBQU0sUUFBUSxTQUFTLE1BQU07QUFFN0IsWUFBTSxPQUFPLEtBQUssSUFBSSxTQUFTO0FBQy9CLFdBQUssVUFBVSxTQUFVLEdBQUc7QUFDNUIsV0FBSyxnQkFBZ0IsS0FBSyxLQUFLLEtBQUssSUFBSSxFQUFFO0FBQzFDLFdBQUssVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUNoQyxXQUFLLGtCQUFrQixLQUFLLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFFNUMsWUFBTSxhQUFhLEtBQUssSUFBSSxNQUFNLEtBQUssR0FBRyxjQUFjLEVBQUUsZUFBZSxJQUFJLEVBQUU7QUFDL0UsWUFBTSxZQUFZLEtBQUssSUFDcEIsS0FBSyxJQUFJLEdBQUcsU0FBUztBQUFBLFFBQ3BCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxJQUFJLENBQUMsTUFBTSxZQUFZLFNBQVMsQ0FBQztBQUN2QyxZQUFNLFFBQVEsS0FBSyxFQUFFO0FBQ3JCLFlBQU0sZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQzVDLFlBQU0sR0FBRyxlQUFlLE1BQU07QUFDNUIsWUFBSSxDQUFDLEtBQUssYUFBYSxLQUFLLFVBQVUsV0FBVyxLQUFLLGdCQUFpQjtBQUN2RSxhQUFLLGFBQWE7QUFBQSxNQUNwQixDQUFDO0FBRUQsV0FBSyxXQUFXLElBQUksS0FBSztBQUN6QixXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRVEsZUFBcUI7QUFDM0IsVUFBSSxLQUFLLFVBQVUsV0FBVyxLQUFLLG1CQUFtQixDQUFDLEtBQUssYUFBYztBQUMxRSxXQUFLLGtCQUFrQjtBQUN2QixZQUFNLFFBQVEsT0FBTztBQUNyQixXQUFLLFFBQVEsS0FBSyxNQUFNLElBQUksS0FBTTtBQUVsQyxZQUFNLEtBQUssS0FBSyxhQUFhO0FBQzdCLFlBQU0sS0FBSyxLQUFLLGFBQWE7QUFDN0IsV0FBSyxlQUFlLElBQUksSUFBSSxJQUFJLFFBQVE7QUFFeEMsV0FBSyxhQUFhLFFBQVE7QUFDMUIsV0FBSyxlQUFlO0FBQ3BCLFVBQUksS0FBSyxhQUFhO0FBQ3BCLGFBQUssWUFBWSxRQUFRO0FBQ3pCLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBRUEsWUFBTSxRQUFRLE9BQU8sS0FBSyxVQUFVO0FBQ3BDLFdBQUssUUFBUTtBQUNiLFdBQUssZ0JBQWdCLEtBQUs7QUFDMUIsV0FBSyxpQkFBaUIsT0FBTyxNQUFNLE1BQU0sRUFBRSxRQUFRLElBQUksUUFBUSxHQUFHLENBQUM7QUFFbkUsV0FBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGFBQUssa0JBQWtCO0FBQ3ZCLGFBQUssTUFBTSxjQUFjLEtBQUssWUFBWSxLQUFLLEtBQUs7QUFBQSxNQUN0RCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQWdCLE9BQTBCO0FBQ2hELFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLENBQUMsSUFBSTtBQUNyQyxZQUFNLFlBQVksV0FBVyxFQUFFO0FBQy9CLFlBQU0sVUFBVSxNQUFNLEtBQUssSUFBSSxJQUFJLFFBQVEsTUFBTSxTQUFJLFFBQVE7QUFFN0QsWUFBTSxZQUFZLENBQUMsR0FBVyxHQUFXLEdBQVcsR0FBVyxTQUE2QjtBQUMxRixjQUFNLElBQUksS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ2pDLGNBQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM1QixVQUFFLFVBQVUsVUFBVSxJQUFJO0FBQzFCLFVBQUUsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ3pDLFVBQUUsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUMvQixVQUFFLGtCQUFrQixDQUFDLElBQUksR0FBRyxDQUFDLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUUzQyxjQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxHQUFHLFNBQVM7QUFBQSxVQUNuQixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFVBQUUsSUFBSSxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQ2QsVUFBRSxRQUFRLEtBQUssSUFBSSxHQUFHLEVBQUUsR0FBRyxLQUFLLElBQUksR0FBRyxFQUFFLENBQUM7QUFDMUMsVUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDeEMsVUFBRSxHQUFHLGVBQWUsTUFBTTtBQUN4QixjQUFJLENBQUMsS0FBSyxhQUFhLEtBQUssVUFBVSxlQUFnQjtBQUN0RCxnQkFBTSxnQkFBZ0IsS0FBSyxXQUFXLEtBQUssQ0FBQyxNQUFNLEVBQUUsZUFBZSxJQUFJO0FBQ3ZFLGNBQUksY0FBZTtBQUNuQixnQkFBTSxZQUFZLEtBQUssV0FBVyxLQUFLLENBQUMsTUFBTSxFQUFFLGVBQWUsSUFBSTtBQUNuRSxjQUFJLFdBQVc7QUFDYixpQkFBSyxlQUFlLFdBQVcsSUFBSTtBQUFBLFVBQ3JDO0FBQUEsUUFDRixDQUFDO0FBRUQsYUFBSyxXQUFXLElBQUksQ0FBQztBQUNyQixlQUFPO0FBQUEsTUFDVDtBQUVBLFdBQUssaUJBQWlCLFVBQVUsRUFBRSxZQUFZLEVBQUUsWUFBWSxXQUFXLEVBQUUsV0FBVyxPQUFPO0FBQzNGLFdBQUssa0JBQWtCLFVBQVUsRUFBRSxhQUFhLEVBQUUsYUFBYSxFQUFFLFdBQVcsV0FBVyxRQUFRO0FBQUEsSUFDakc7QUFBQSxJQUVRLGlCQUNOLE9BQ0EsU0FDQSxTQUNBLGFBQ007QUFDTixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sV0FBVyxLQUFLLElBQUksTUFBTSxDQUFDLElBQUk7QUFDckMsWUFBTSxRQUFRLE1BQU0sSUFBSTtBQUN4QixZQUFNLFlBQVksV0FBVyxFQUFFO0FBQy9CLFlBQU0sV0FBVyxHQUFHLFFBQVEsV0FBTSxFQUFFLEdBQUcsUUFBUTtBQUUvQyxZQUFNLFdBQVc7QUFBQSxRQUNmLEdBQUcsS0FBSyxJQUFJLEVBQUUsYUFBYSxZQUFZLE9BQU8sSUFBSSxFQUFFLGFBQWEsRUFBRSxRQUFRLFlBQVksSUFBSSxLQUFLLEVBQUUsUUFBUSxPQUFPLFlBQVksQ0FBQztBQUFBLFFBQzlILEdBQUcsRUFBRSxZQUFZO0FBQUEsTUFDbkI7QUFDQSxZQUFNLFdBQVc7QUFBQSxRQUNmLEdBQUcsRUFBRSxjQUFjO0FBQUEsUUFDbkIsR0FBRyxFQUFFLGNBQWMsWUFBWSxPQUFPO0FBQUEsTUFDeEM7QUFFQSxZQUFNLFFBTUQ7QUFBQSxRQUNILEVBQUUsSUFBSSxLQUFLLE9BQU8sU0FBUyxHQUFHLE9BQU8sU0FBUyxHQUFHLFlBQVksU0FBUyxjQUFjLEVBQUU7QUFBQSxRQUN0RixFQUFFLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxPQUFPLFNBQVMsR0FBRyxZQUFZLFNBQVMsY0FBYyxHQUFHO0FBQUEsTUFDekY7QUFFQSxXQUFLLGFBQWEsQ0FBQztBQUNuQixpQkFBVyxLQUFLLE9BQU87QUFDckIsY0FBTSxZQUFZLEtBQUssMEJBQTBCLFVBQVUsT0FBTyxRQUFRO0FBQzFFLGNBQU0sT0FBTyxLQUFLLElBQUksWUFBWSxJQUFJLEVBQUU7QUFDeEMsY0FBTSxPQUFPLEtBQUssSUFBSSxFQUFFLFlBQVksSUFBSSxFQUFFO0FBQzFDLGtCQUFVLFFBQVEsTUFBTSxJQUFJO0FBRTVCLGNBQU0sUUFBd0I7QUFBQSxVQUM1QixJQUFJLEVBQUU7QUFBQSxVQUNOO0FBQUEsVUFDQSxPQUFPLEVBQUU7QUFBQSxVQUNULE9BQU8sRUFBRTtBQUFBLFVBQ1QsWUFBWSxFQUFFO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsUUFDZDtBQUVBLFlBQUksRUFBRSxlQUFlLFNBQVM7QUFDNUIsb0JBQVUsWUFBWSxFQUFFLFlBQVksRUFBRSxVQUFVO0FBQ2hELG9CQUFVLFNBQVMsQ0FBQztBQUFBLFFBQ3RCLFdBQVcsRUFBRSxlQUFlLFVBQVU7QUFDcEMsb0JBQVUsWUFBWSxFQUFFLGFBQWEsRUFBRSxXQUFXO0FBQ2xELG9CQUFVLFNBQVMsRUFBRTtBQUNyQixnQkFBTSxNQUFNLFVBQVUsVUFBVSxZQUFZO0FBQzVDLGNBQUksSUFBSyxLQUFJLFNBQVMsR0FBRztBQUFBLFFBQzNCLE9BQU87QUFDTCxjQUFJLGFBQWE7QUFDZixzQkFBVSxZQUFZLFlBQVksUUFBUSxZQUFZLE1BQU07QUFDNUQsc0JBQVUsU0FBUyxDQUFDO0FBQ3BCLGlCQUFLLE9BQU8sSUFBSTtBQUFBLGNBQ2QsU0FBUztBQUFBLGNBQ1QsR0FBRyxFQUFFO0FBQUEsY0FDTCxHQUFHLEVBQUU7QUFBQSxjQUNMLE9BQU8sRUFBRTtBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsTUFBTTtBQUFBLGNBQ04sVUFBVSxNQUFNO0FBQ2Qsc0JBQU0sTUFBTSxVQUFVLFVBQVUsWUFBWTtBQUM1QyxvQkFBSSxJQUFLLEtBQUksU0FBUyxDQUFDLFVBQVUsS0FBSztBQUFBLGNBQ3hDO0FBQUEsWUFDRixDQUFDO0FBQUEsVUFDSCxPQUFPO0FBQ0wsc0JBQVUsWUFBWSxFQUFFLE9BQU8sRUFBRSxLQUFLO0FBQ3RDLHNCQUFVLFNBQVMsRUFBRSxZQUFZO0FBQ2pDLGtCQUFNLE1BQU0sVUFBVSxVQUFVLFlBQVk7QUFDNUMsZ0JBQUksSUFBSyxLQUFJLFNBQVMsQ0FBQyxFQUFFLFlBQVk7QUFBQSxVQUN2QztBQUVBLG9CQUFVLGVBQWUsRUFBRSxXQUFXLE1BQU0sZUFBZSxLQUFLLENBQUM7QUFDakUsZUFBSyxNQUFNLGFBQWEsU0FBUztBQUVqQyxvQkFBVSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM3RCxnQkFBSSxDQUFDLEtBQUssYUFBYSxLQUFLLFVBQVUsa0JBQWtCLE1BQU0sV0FBWTtBQUMxRSxrQkFBTSxhQUFhLFFBQVE7QUFDM0Isa0JBQU0sYUFBYSxRQUFRO0FBQzNCLGtCQUFNLGFBQWE7QUFDbkIsaUJBQUssV0FBVyxXQUFXLFNBQVM7QUFBQSxVQUN0QyxDQUFDO0FBRUQsb0JBQVUsR0FBRyxRQUFRLENBQUMsU0FBK0IsT0FBZSxVQUFrQjtBQUNwRixnQkFBSSxDQUFDLEtBQUssYUFBYSxLQUFLLFVBQVUsa0JBQWtCLE1BQU0sV0FBWTtBQUMxRSxnQkFBSSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLE1BQU0sWUFBWSxNQUFNLFlBQVksUUFBUSxHQUFHLFFBQVEsQ0FBQyxJQUFJLEdBQUc7QUFDOUYsb0JBQU0sYUFBYTtBQUFBLFlBQ3JCO0FBQ0Esc0JBQVUsWUFBWSxPQUFPLEtBQUs7QUFDbEMsa0JBQU0sUUFBUSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLE9BQU8sT0FBTyxFQUFFLFlBQVksRUFBRSxVQUFVO0FBQ25GLGtCQUFNLFFBQVEsY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxPQUFPLE9BQU8sRUFBRSxhQUFhLEVBQUUsV0FBVztBQUNyRixrQkFBTSxjQUFjLFFBQVEsUUFBUSxLQUFLO0FBQ3pDLHNCQUFVLFNBQVMsY0FBQUEsUUFBTyxLQUFLLE9BQU8sVUFBVSxPQUFPLGFBQWEsSUFBSSxDQUFDO0FBQ3pFLGtCQUFNLE1BQU0sVUFBVSxVQUFVLFlBQVk7QUFDNUMsZ0JBQUksSUFBSyxLQUFJLFNBQVMsQ0FBQyxVQUFVLEtBQUs7QUFBQSxVQUN4QyxDQUFDO0FBRUQsb0JBQVUsR0FBRyxhQUFhLE1BQU07QUFDOUIsZ0JBQUksQ0FBQyxLQUFLLGFBQWEsS0FBSyxVQUFVLGtCQUFrQixNQUFNLFdBQVk7QUFDMUUsZ0JBQUksQ0FBQyxNQUFNLFlBQVk7QUFDckIsb0JBQU0sYUFBYSxLQUFLLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxlQUFlLE9BQU87QUFDdkUsb0JBQU0sY0FBYyxLQUFLLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxlQUFlLFFBQVE7QUFDekUsb0JBQU0sWUFDSixFQUFFLE9BQU8sTUFBTyxDQUFDLGFBQWEsVUFBVSxXQUFZLENBQUMsY0FBYyxXQUFXO0FBQ2hGLG1CQUFLLGVBQWUsT0FBTyxTQUFTO0FBQ3BDO0FBQUEsWUFDRjtBQUVBLGtCQUFNLFFBQVEsY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxVQUFVLEdBQUcsVUFBVSxHQUFHLEVBQUUsWUFBWSxFQUFFLFVBQVU7QUFDL0Ysa0JBQU0sUUFBUSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLFVBQVUsR0FBRyxVQUFVLEdBQUcsRUFBRSxhQUFhLEVBQUUsV0FBVztBQUNqRyxrQkFBTSxhQUFhLEtBQUssSUFBSSxFQUFFLFlBQVksTUFBTSxFQUFFO0FBQ2xELGtCQUFNLFlBQVksQ0FBQyxLQUFLLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxlQUFlLE9BQU87QUFDdkUsa0JBQU0sYUFBYSxDQUFDLEtBQUssV0FBVyxLQUFLLENBQUMsTUFBTSxFQUFFLGVBQWUsUUFBUTtBQUV6RSxnQkFBSSxTQUFTLFNBQVMsUUFBUSxjQUFjLFdBQVc7QUFDckQsbUJBQUssZUFBZSxPQUFPLE9BQU87QUFBQSxZQUNwQyxXQUFXLFFBQVEsY0FBYyxZQUFZO0FBQzNDLG1CQUFLLGVBQWUsT0FBTyxRQUFRO0FBQUEsWUFDckMsV0FBVyxRQUFRLGNBQWMsV0FBVztBQUMxQyxtQkFBSyxlQUFlLE9BQU8sT0FBTztBQUFBLFlBQ3BDLE9BQU87QUFDTCxtQkFBSyxPQUFPLElBQUk7QUFBQSxnQkFDZCxTQUFTO0FBQUEsZ0JBQ1QsR0FBRyxNQUFNO0FBQUEsZ0JBQ1QsR0FBRyxNQUFNO0FBQUEsZ0JBQ1QsT0FBTyxFQUFFO0FBQUEsZ0JBQ1QsVUFBVTtBQUFBLGdCQUNWLE1BQU07QUFBQSxnQkFDTixVQUFVLE1BQU07QUFDZCx3QkFBTSxNQUFNLFVBQVUsVUFBVSxZQUFZO0FBQzVDLHNCQUFJLElBQUssS0FBSSxTQUFTLENBQUMsVUFBVSxLQUFLO0FBQUEsZ0JBQ3hDO0FBQUEsY0FDRixDQUFDO0FBQUEsWUFDSDtBQUFBLFVBQ0YsQ0FBQztBQUFBLFFBQ0g7QUFFQSxhQUFLLFdBQVcsSUFBSSxTQUFTO0FBQzdCLGFBQUssV0FBVyxLQUFLLEtBQUs7QUFBQSxNQUM1QjtBQUdBLFVBQUksWUFBWSxXQUFXLFlBQVksU0FBUztBQUM5QyxhQUFLLGlCQUFpQixPQUFPLE9BQU87QUFBQSxNQUN0QztBQUNBLFVBQUksWUFBWSxZQUFZLFlBQVksVUFBVTtBQUNoRCxhQUFLLGlCQUFpQixPQUFPLFFBQVE7QUFBQSxNQUN2QztBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUFpQixPQUFvQixNQUFnQztBQUMzRSxZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxhQUFhLEtBQUs7QUFDNUIsWUFBTSxZQUFZLEdBQUcsRUFBRSxLQUFLLEdBQUcsRUFBRSxRQUFRO0FBQ3pDLFlBQU0sUUFBUSxNQUFNLEtBQUssSUFBSSxZQUFZO0FBQ3pDLFlBQU0sTUFBTSxFQUFFLFlBQVksRUFBRSxZQUFZO0FBQ3hDLFlBQU0sT0FBTyxFQUFFLFlBQVksRUFBRSxZQUFZO0FBRXpDLFlBQU0sTUFDSixTQUFTLFVBQ0wsS0FBSyxJQUFJLEtBQUssRUFBRSxZQUFZLE1BQU0sSUFBSSxXQUFXO0FBQUEsUUFDL0MsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1g7QUFBQSxNQUNGLENBQUMsSUFDRCxLQUFLLElBQUksS0FBSyxPQUFPLElBQUksRUFBRSxhQUFhLFdBQVc7QUFBQSxRQUNqRCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWDtBQUFBLE1BQ0YsQ0FBQztBQUNQLFVBQUksVUFBVSxHQUFHO0FBQ2pCLFdBQUssV0FBVyxJQUFJLEdBQUc7QUFBQSxJQUN6QjtBQUFBLElBRVEsZUFBZSxPQUF1QixNQUFnQztBQUM1RSxZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sYUFBYTtBQUNuQixZQUFNLFVBQVUsbUJBQW1CO0FBRW5DLFlBQU0sVUFBVSxTQUFTLFVBQVUsRUFBRSxhQUFhLEVBQUU7QUFDcEQsWUFBTSxVQUFVLFNBQVMsVUFBVSxFQUFFLGFBQWEsRUFBRTtBQUNwRCxZQUFNLGNBQWMsU0FBUyxVQUFVLElBQUk7QUFFM0MsVUFBSSxTQUFTLFdBQVcsS0FBSyxnQkFBZ0I7QUFDM0MsYUFBSyxlQUFlLFdBQVcsS0FBSztBQUFBLE1BQ3RDO0FBQ0EsVUFBSSxTQUFTLFlBQVksS0FBSyxpQkFBaUI7QUFDN0MsYUFBSyxnQkFBZ0IsV0FBVyxLQUFLO0FBQUEsTUFDdkM7QUFFQSxZQUFNLFFBQVEsT0FBTztBQUNyQixXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxNQUFNO0FBQUEsUUFDZixHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsUUFDTixVQUFVLE1BQU07QUFDZCxnQkFBTSxNQUFNLE1BQU0sVUFBVSxVQUFVLFlBQVk7QUFDbEQsY0FBSSxJQUFLLEtBQUksU0FBUyxDQUFDLE1BQU0sVUFBVSxLQUFLO0FBQUEsUUFDOUM7QUFBQSxRQUNBLFlBQVksTUFBTTtBQUNoQixnQkFBTSxRQUFRLE9BQU8sS0FBSyxVQUFVO0FBQ3BDLGVBQUssZUFBZSxTQUFTLFNBQVMsSUFBSSxRQUFRO0FBQ2xELGVBQUssaUJBQWlCLE9BQU8sSUFBSTtBQUVqQyxnQkFBTSxZQUFZLEtBQUssV0FBVyxNQUFNLENBQUMsTUFBTSxFQUFFLGVBQWUsSUFBSTtBQUNwRSxjQUFJLGFBQWEsS0FBSyxVQUFVLGdCQUFnQjtBQUM5QyxpQkFBSyxRQUFRO0FBQ2IsaUJBQUssdUJBQXVCLEtBQUs7QUFDakMsaUJBQUssaUJBQWlCLE9BQU8sSUFBSTtBQUNqQyxpQkFBSyxNQUFNLGNBQWMsS0FBSyxZQUFZLEtBQUssS0FBSztBQUFBLFVBQ3REO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLHVCQUF1QixPQUEwQjtBQUN2RCxVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLFlBQVksUUFBUTtBQUN6QixhQUFLLGNBQWM7QUFBQSxNQUNyQjtBQUNBLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLENBQUMsSUFBSTtBQUNyQyxZQUFNLE9BQU8sV0FBVyxFQUFFO0FBRTFCLFlBQU0sSUFBSSxLQUFLLElBQUksVUFBVSxFQUFFLGVBQWUsRUFBRSxhQUFhO0FBQzdELFlBQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM1QixRQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLFFBQUUsZ0JBQWdCLENBQUMsT0FBTyxHQUFHLENBQUMsT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDO0FBQ3JELFFBQUUsVUFBVSxHQUFHLFNBQVUsR0FBRztBQUM1QixRQUFFLGtCQUFrQixDQUFDLE9BQU8sR0FBRyxDQUFDLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQztBQUV2RCxZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLEdBQUcsR0FBRyxHQUFHLFFBQVEsT0FBSSxRQUFRO0FBQUEsSUFBTztBQUFBLFFBQ3hDLFlBQVk7QUFBQSxRQUNaLFVBQVUsR0FBRyxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sT0FBTyxJQUFJLENBQUMsQ0FBQztBQUFBLFFBQ2xELFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsUUFBRSxJQUFJLENBQUMsR0FBRyxLQUFLLENBQUM7QUFDaEIsV0FBSyxXQUFXLElBQUksQ0FBQztBQUNyQixXQUFLLGNBQWM7QUFFbkIsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFFBQVE7QUFBQSxRQUNSLE1BQU07QUFBQSxNQUNSLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxpQkFBaUIsT0FBb0IsYUFBNEI7QUFDdkUsV0FBSyxZQUFZLFVBQVUsSUFBSTtBQUMvQixXQUFLLGVBQWUsQ0FBQztBQUNyQixZQUFNLElBQUksS0FBSztBQUdmLFlBQU0sT0FBTyxLQUFLLElBQUksU0FBUztBQUMvQixXQUFLLFVBQVUsU0FBVSxJQUFJO0FBQzdCLFdBQUssZ0JBQWdCLEVBQUUsVUFBVSxFQUFFLFVBQVUsSUFBSSxHQUFHLEVBQUUsVUFBVSxFQUFFLFVBQVUsSUFBSSxHQUFHLEVBQUUsU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUMzRyxXQUFLLFVBQVUsVUFBVSxJQUFJO0FBQzdCLFdBQUssZ0JBQWdCLEVBQUUsVUFBVSxFQUFFLFVBQVUsR0FBRyxFQUFFLFVBQVUsRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ25HLFdBQUssVUFBVSxLQUFLLGNBQWMsVUFBVyxVQUFVLElBQUk7QUFDM0QsV0FBSyxrQkFBa0IsRUFBRSxVQUFVLEVBQUUsVUFBVSxHQUFHLEVBQUUsVUFBVSxFQUFFLFVBQVUsR0FBRyxFQUFFLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDckcsV0FBSyxZQUFZLElBQUksSUFBSTtBQUV6QixZQUFNLFlBQVksY0FDZCw4Q0FDQSxLQUFLLFVBQVUsYUFDYixxQkFDQTtBQUVOLFlBQU0sU0FBUyxLQUFLLElBQ2pCLEtBQUssRUFBRSxTQUFTLEVBQUUsVUFBVSxFQUFFLFVBQVUsSUFBSSxJQUFJLFdBQVc7QUFBQSxRQUMxRCxZQUFZO0FBQUEsUUFDWixVQUFVLEVBQUUsYUFBYSxTQUFTO0FBQUEsUUFDbEMsV0FBVztBQUFBLFFBQ1gsT0FBTyxjQUFjLFlBQVk7QUFBQSxNQUNuQyxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssWUFBWSxJQUFJLE1BQU07QUFFM0IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxXQUFXLEVBQUUsVUFBVSxFQUFFLFVBQVUsSUFBSTtBQUM3QyxZQUFNLFNBQVMsRUFBRSxVQUFVO0FBQzNCLFlBQU0sU0FBUyxFQUFFLFVBQVUsTUFBTTtBQUNqQyxZQUFNLFFBQVEsU0FBUztBQUV2QixZQUFNLGNBQWMsUUFBUSxDQUFDLEtBQUssUUFBUTtBQUN4QyxjQUFNLE1BQU0sTUFBTTtBQUNsQixjQUFNLE1BQU0sS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUNqQyxjQUFNLEtBQUssRUFBRSxVQUFVLEVBQUUsVUFBVSxJQUFJLEtBQUssU0FBUyxNQUFNO0FBQzNELGNBQU0sS0FBSyxXQUFXLFNBQVMsTUFBTTtBQUVyQyxjQUFNLE9BQU8sS0FBSyxJQUFJLFVBQVUsSUFBSSxFQUFFO0FBQ3RDLGNBQU0sUUFBUSxRQUFRO0FBQ3RCLGNBQU0sUUFBUSxRQUFRO0FBRXRCLGNBQU0sS0FBSyxLQUFLLElBQUksU0FBUztBQUM3QixXQUFHLFVBQVUsY0FBYyxXQUFXLFVBQVUsY0FBYyxPQUFPLEdBQUc7QUFDeEUsV0FBRyxnQkFBZ0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFDM0QsV0FBRyxVQUFVLEtBQUssY0FBYyxVQUFXLFVBQVUsR0FBRztBQUN4RCxXQUFHLGtCQUFrQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUM3RCxhQUFLLElBQUksRUFBRTtBQUdYLGNBQU0sV0FBVyxRQUFRO0FBQ3pCLGNBQU0sV0FBVyxRQUFRO0FBQ3pCLGNBQU0sU0FBUyxLQUFLLElBQUksV0FBVyxJQUFJLE1BQU0sV0FBVyxJQUFJLE1BQU0sRUFBRTtBQUNwRSxjQUFNLFFBQVEsU0FBUyxJQUFJO0FBQzNCLGNBQU0sUUFBUSxTQUFTLElBQUk7QUFDM0IsY0FBTSxjQUFjLENBQUMsUUFBUTtBQUU3QixpQkFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLE1BQU0sS0FBSztBQUNqQyxtQkFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLE1BQU0sS0FBSztBQUNqQyxrQkFBTSxLQUFLLGNBQWMsUUFBUSxJQUFJLFVBQVUsSUFBSTtBQUNuRCxrQkFBTSxLQUFLLENBQUMsUUFBUSxJQUFJLFVBQVUsSUFBSTtBQUN0QyxrQkFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxxQkFBcUI7QUFDekQsaUJBQUssZUFBZSxTQUFTLG1CQUFtQixTQUFTLGlCQUFpQjtBQUMxRSxnQkFBSSxDQUFDLFlBQWEsTUFBSyxTQUFTLEdBQUc7QUFDbkMsaUJBQUssSUFBSSxJQUFJO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFHQSxjQUFNLFFBQVEsUUFBUTtBQUN0QixjQUFNLFVBQVUsS0FBSyxJQUNsQixLQUFLLE9BQU8sSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJO0FBQUEsVUFDaEMsWUFBWTtBQUFBLFVBQ1osVUFBVSxFQUFFLGFBQWEsU0FBUztBQUFBLFVBQ2xDLFdBQVc7QUFBQSxVQUNYLE9BQU8sY0FBYyxZQUFZO0FBQUEsUUFDbkMsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixjQUFNLFVBQVUsS0FBSyxJQUNsQixLQUFLLE9BQU8sSUFBSSxHQUFHLElBQUksSUFBSSxTQUFNLElBQUksSUFBSSxJQUFJO0FBQUEsVUFDNUMsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixhQUFLLElBQUksQ0FBQyxTQUFTLE9BQU8sQ0FBQztBQUMzQixhQUFLLFFBQVEsS0FBSyxJQUFJLE9BQU8sRUFBRSxHQUFHLEtBQUssSUFBSSxPQUFPLEVBQUUsQ0FBQztBQUVyRCxjQUFNLEtBQXdCO0FBQUEsVUFDNUIsUUFBUTtBQUFBLFVBQ1IsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osUUFBUTtBQUFBLFFBQ1Y7QUFFQSxZQUFJLGFBQWE7QUFDZixlQUFLLGVBQWUsRUFBRSxXQUFXLE1BQU0sZUFBZSxLQUFLLENBQUM7QUFDNUQsZUFBSyxNQUFNLGFBQWEsSUFBSTtBQUU1QixlQUFLLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQ3hELGdCQUFJLENBQUMsS0FBSyxhQUFhLEtBQUssVUFBVSxrQkFBa0IsR0FBRyxPQUFRO0FBQ25FLGVBQUcsYUFBYSxRQUFRO0FBQ3hCLGVBQUcsYUFBYSxRQUFRO0FBQ3hCLGVBQUcsYUFBYTtBQUNoQixpQkFBSyxZQUFZLFdBQVcsSUFBSTtBQUFBLFVBQ2xDLENBQUM7QUFFRCxlQUFLLEdBQUcsUUFBUSxDQUFDLFNBQStCLE9BQWUsVUFBa0I7QUFDL0UsZ0JBQUksQ0FBQyxLQUFLLGFBQWEsS0FBSyxVQUFVLGtCQUFrQixHQUFHLE9BQVE7QUFDbkUsZ0JBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxHQUFHLFlBQVksR0FBRyxZQUFZLFFBQVEsR0FBRyxRQUFRLENBQUMsSUFBSSxHQUFHO0FBQ3hGLGlCQUFHLGFBQWE7QUFBQSxZQUNsQjtBQUNBLGlCQUFLLFlBQVksT0FBTyxLQUFLO0FBQUEsVUFDL0IsQ0FBQztBQUVELGVBQUssR0FBRyxhQUFhLE1BQU07QUFDekIsZ0JBQUksQ0FBQyxLQUFLLGFBQWEsS0FBSyxVQUFVLGtCQUFrQixHQUFHLE9BQVE7QUFDbkUsZ0JBQUksQ0FBQyxHQUFHLFlBQVk7QUFDbEIsbUJBQUssa0JBQWtCLEVBQUU7QUFDekI7QUFBQSxZQUNGO0FBQ0Esa0JBQU0sT0FBTyxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssR0FBRyxLQUFLLEdBQUcsRUFBRSxlQUFlLEVBQUUsYUFBYTtBQUMxRixnQkFBSSxPQUFPLEtBQUssSUFBSSxFQUFFLFlBQVksTUFBTSxHQUFHLEdBQUc7QUFDNUMsbUJBQUssa0JBQWtCLEVBQUU7QUFBQSxZQUMzQixPQUFPO0FBQ0wsbUJBQUssT0FBTyxJQUFJO0FBQUEsZ0JBQ2QsU0FBUztBQUFBLGdCQUNULEdBQUcsR0FBRztBQUFBLGdCQUNOLEdBQUcsR0FBRztBQUFBLGdCQUNOLFVBQVU7QUFBQSxnQkFDVixNQUFNO0FBQUEsY0FDUixDQUFDO0FBQUEsWUFDSDtBQUFBLFVBQ0YsQ0FBQztBQUFBLFFBQ0g7QUFFQSxhQUFLLFlBQVksSUFBSSxJQUFJO0FBQ3pCLGFBQUssYUFBYSxLQUFLLEVBQUU7QUFBQSxNQUMzQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsa0JBQWtCLElBQTZCO0FBQ3JELFVBQUksS0FBSyxVQUFVLGtCQUFrQixLQUFLLG1CQUFtQixHQUFHLE9BQVE7QUFDeEUsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsT0FBTyxLQUFLLFVBQVU7QUFDcEMsWUFBTSxJQUFJLGFBQWEsS0FBSztBQUU1QixTQUFHLFNBQVM7QUFDWixXQUFLLGtCQUFrQjtBQUV2QixXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxHQUFHO0FBQUEsUUFDWixHQUFHLEVBQUU7QUFBQSxRQUNMLEdBQUcsRUFBRTtBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNO0FBQ2hCLGNBQUksR0FBRyxPQUFPLFdBQVc7QUFDdkIsZUFBRyxVQUFVLFdBQVcsS0FBSztBQUM3QixpQkFBSyx5QkFBeUIsS0FBSztBQUFBLFVBQ3JDLE9BQU87QUFDTCxpQkFBSyxtQkFBbUIsSUFBSSxFQUFFLFVBQVUsRUFBRSxNQUFNO0FBQUEsVUFDbEQ7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsbUJBQW1CLElBQXVCLFVBQWtCLFlBQTBCO0FBQzVGLFlBQU0sSUFBSSxLQUFLO0FBQ2YsV0FBSztBQUNMLFlBQU0sUUFBUSxTQUFTO0FBR3ZCLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sT0FBTyxjQUFBQSxRQUFPLEtBQUssUUFBUSxHQUFHLEVBQUU7QUFDdEMsY0FBTSxRQUFRLEtBQUssSUFBSTtBQUFBLFVBQ3JCLEVBQUUsZ0JBQWdCLGNBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssRUFBRTtBQUFBLFVBQzdDLEVBQUUsZ0JBQWdCLGNBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssRUFBRTtBQUFBLFVBQzdDO0FBQUEsVUFDQSxPQUFPLGNBQUFBLFFBQU8sS0FBSyxhQUFhLEtBQUssR0FBRztBQUFBLFVBQ3hDLElBQUksTUFBTSxJQUFJLFdBQVc7QUFBQSxRQUMzQjtBQUNBLGNBQU0sU0FBUyxjQUFBQSxRQUFPLEtBQUssUUFBUSxHQUFHLEdBQUcsQ0FBQztBQUMxQyxhQUFLLFFBQVEsSUFBSSxLQUFLO0FBRXRCLGNBQU0sUUFBUSxjQUFBQSxRQUFPLEtBQUssYUFBYSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3JELGNBQU0sT0FBTyxjQUFBQSxRQUFPLEtBQUssYUFBYSxJQUFJLEdBQUc7QUFDN0MsYUFBSyxPQUFPLElBQUk7QUFBQSxVQUNkLFNBQVM7QUFBQSxVQUNULEdBQUcsTUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxVQUMvQixHQUFHLE1BQU0sSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLE9BQU87QUFBQSxVQUN0QyxPQUFPLE1BQU0sUUFBUSxjQUFBQSxRQUFPLEtBQUssUUFBUSxNQUFNLEdBQUc7QUFBQSxVQUNsRCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixZQUFZLE1BQU0sTUFBTSxRQUFRO0FBQUEsUUFDbEMsQ0FBQztBQUFBLE1BQ0g7QUFFQSxZQUFNLE1BQU0sR0FBRztBQUNmLFlBQU0sU0FDSixJQUFJLFNBQVMsSUFBSSxPQUNiLEdBQUcsSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLE9BQUksSUFBSSxJQUFJLDJCQUEyQixRQUFRLE9BQUksUUFBUSxhQUNwRixJQUFJLFFBQVEsV0FBVyxXQUNyQixJQUFJLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxPQUFJLElBQUksSUFBSSwwQkFBMEIsUUFBUSxPQUFJLFFBQVEsYUFDcEYsSUFBSSxJQUFJLEtBQUssS0FBSyxJQUFJLElBQUksT0FBSSxJQUFJLElBQUksMEJBQTBCLFFBQVEsT0FBSSxRQUFRO0FBRTVGLFdBQUssTUFBTSxVQUFVLE1BQU07QUFHM0IsU0FBRyxVQUFVLFNBQVMsQ0FBQztBQUN2QixTQUFHLFVBQVUsWUFBWSxHQUFHLE9BQU8sR0FBRyxLQUFLO0FBQzNDLFNBQUcsVUFBVSxTQUFTLEdBQUc7QUFDekIsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsR0FBRztBQUFBLFFBQ1osT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNO0FBQ2hCLGFBQUcsU0FBUztBQUNaLGVBQUssa0JBQWtCO0FBQUEsUUFDekI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSx5QkFBeUIsT0FBMEI7QUFDekQsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsT0FBTztBQUVyQixVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLFlBQVksUUFBUTtBQUN6QixhQUFLLGNBQWM7QUFBQSxNQUNyQjtBQUVBLFdBQUsscUJBQXFCLE9BQU8sSUFBSTtBQUNyQyxXQUFLLGVBQWUsRUFBRSxlQUFlLEVBQUUsZUFBZSxJQUFJLE9BQVE7QUFHbEUsWUFBTSxJQUFJLGFBQWEsS0FBSztBQUM1QixZQUFNLFdBQVcsS0FBSyxJQUFJLFVBQVUsRUFBRSxlQUFlLEVBQUUsYUFBYTtBQUNwRSxZQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLHFCQUFxQixFQUFFLGVBQWUsSUFBSSxFQUFFO0FBQzlFLFlBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsSUFBSSxFQUFFLE1BQU0sSUFBSTtBQUFBLFFBQzFCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsZUFBUyxJQUFJLENBQUMsTUFBTSxHQUFHLENBQUM7QUFDeEIsV0FBSyxRQUFRLElBQUksUUFBUTtBQUV6QixZQUFNLGFBQWEsRUFBRSxTQUFTLEVBQUUsYUFBYTtBQUM3QyxZQUFNLGFBQWEsRUFBRSxTQUFTO0FBRzlCLFdBQUssY0FBYyxJQUFJLEdBQUc7QUFFMUIsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULEdBQUc7QUFBQSxRQUNILEdBQUc7QUFBQSxRQUNILFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFlBQVksTUFBTTtBQUNoQixtQkFBUyxRQUFRO0FBQ2pCLGVBQUssUUFBUTtBQUNiLGVBQUssa0JBQWtCO0FBQ3ZCLGVBQUsseUJBQXlCLE9BQU8sSUFBSTtBQUN6QyxlQUFLLGlCQUFpQixPQUFPLEtBQUs7QUFDbEMsZUFBSyxtQkFBbUIsT0FBTyxJQUFJO0FBQ25DLGdCQUFNLFFBQVEsVUFBVTtBQUN4QixlQUFLLE1BQU0sY0FBYyxLQUFLLFlBQVksS0FBSyxLQUFLO0FBQ3BELGVBQUssTUFBTSxnQkFBZ0IsS0FBSyxZQUFZLEtBQUssUUFBUTtBQUFBLFFBQzNEO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEscUJBQXFCLE9BQW9CLFNBQXdCO0FBQ3ZFLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLENBQUMsSUFBSTtBQUNyQyxZQUFNLE9BQU8sV0FBVyxFQUFFO0FBRTFCLFlBQU0sSUFBSSxLQUFLLElBQUksVUFBVSxFQUFFLGVBQWUsRUFBRSxhQUFhO0FBQzdELFlBQU0sU0FBUyxLQUFLLElBQUksVUFBVSxHQUFHLEdBQUcsTUFBTSxNQUFNLFNBQVUsSUFBSTtBQUNsRSxRQUFFLElBQUksTUFBTTtBQUVaLGVBQVMsSUFBSSxHQUFHLElBQUksVUFBVSxLQUFLO0FBQ2pDLGlCQUFTLE1BQU0sR0FBRyxNQUFNLFVBQVUsT0FBTztBQUN2QyxnQkFBTSxLQUFLLENBQUMsT0FBTyxJQUFJLEVBQUUsWUFBWSxNQUFNO0FBQzNDLGdCQUFNLEtBQUssQ0FBQyxPQUFPLElBQUksRUFBRSxZQUFZLElBQUk7QUFDekMsZ0JBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxJQUFJLElBQUkscUJBQXFCO0FBQ3pELGVBQUssZUFBZSxFQUFFLFdBQVcsbUJBQW1CLEVBQUUsV0FBVyxpQkFBaUI7QUFDbEYsWUFBRSxJQUFJLElBQUk7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUVBLFlBQU0sUUFBUSxXQUFXO0FBQ3pCLFlBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsSUFBSSxLQUFLLElBQUk7QUFBQSxRQUN2QixZQUFZO0FBQUEsUUFDWixVQUFVLEdBQUcsS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLE9BQU8sSUFBSSxDQUFDLENBQUM7QUFBQSxRQUNsRCxXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFFBQUUsSUFBSSxHQUFHO0FBRVQsVUFBSSxTQUFTO0FBQ1gsVUFBRSxTQUFTLEdBQUc7QUFDZCxhQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2QsU0FBUztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLFdBQVcsSUFBSSxDQUFDO0FBQ3JCLFdBQUssa0JBQWtCO0FBQUEsSUFDekI7QUFBQSxJQUVRLG1CQUFtQixPQUFvQixTQUF3QjtBQUNyRSxZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxhQUFhLEtBQUs7QUFDNUIsWUFBTSxZQUFZLEVBQUUsWUFBWSxFQUFFLFdBQVcsRUFBRTtBQUMvQyxZQUFNLE9BQU8sRUFBRSxZQUFZLEVBQUUsWUFBWTtBQUN6QyxZQUFNLE1BQU0sRUFBRSxZQUFZLEVBQUUsWUFBWTtBQUV4QyxVQUFJLEtBQUssZUFBZ0IsTUFBSyxlQUFlLFFBQVE7QUFDckQsWUFBTSxPQUFPLEtBQUssSUFBSSxTQUFTO0FBQy9CLFdBQUssVUFBVSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxXQUFLLGtCQUFrQixPQUFPLEdBQUcsTUFBTSxHQUFHLFlBQVksSUFBSSxZQUFZLElBQUksRUFBRTtBQUM1RSxXQUFLLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDaEMsV0FBSyxrQkFBa0IsT0FBTyxHQUFHLE1BQU0sR0FBRyxZQUFZLEdBQUcsWUFBWSxHQUFHLENBQUM7QUFDekUsV0FBSyxXQUFXLElBQUksSUFBSTtBQUN4QixXQUFLLGlCQUFpQjtBQUV0QixVQUFJLFNBQVM7QUFDWCxhQUFLLFNBQVMsQ0FBQztBQUNmLGFBQUssT0FBTyxJQUFJO0FBQUEsVUFDZCxTQUFTO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsUUFDUixDQUFDO0FBRUQsaUJBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGdCQUFNLEtBQUssT0FBTyxjQUFBQSxRQUFPLEtBQUssYUFBYSxHQUFHLFNBQVM7QUFDdkQsZ0JBQU0sS0FBSyxNQUFNLGNBQUFBLFFBQU8sS0FBSyxhQUFhLEdBQUcsU0FBUztBQUN0RCxnQkFBTSxPQUFPLEtBQUssSUFBSSxPQUFPLElBQUksSUFBSSxjQUFBQSxRQUFPLEtBQUssYUFBYSxLQUFLLEdBQUcsR0FBRyxVQUFVLElBQUk7QUFDdkYsZUFBSyxRQUFRLElBQUksSUFBSTtBQUNyQixlQUFLLE9BQU8sSUFBSTtBQUFBLFlBQ2QsU0FBUztBQUFBLFlBQ1QsR0FBRyxLQUFLLGNBQUFBLFFBQU8sS0FBSyxhQUFhLElBQUksRUFBRTtBQUFBLFlBQ3ZDLE9BQU87QUFBQSxZQUNQLE9BQU87QUFBQSxZQUNQLFVBQVUsY0FBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxJQUFJO0FBQUEsWUFDdkMsT0FBTyxjQUFBQSxRQUFPLEtBQUssUUFBUSxHQUFHLEdBQUc7QUFBQSxZQUNqQyxNQUFNO0FBQUEsWUFDTixZQUFZLE1BQU0sS0FBSyxRQUFRO0FBQUEsVUFDakMsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGdCQUFpQixNQUFLLGdCQUFnQixRQUFRO0FBQ3ZELGlCQUFXLEtBQUssS0FBSyxjQUFlLEdBQUUsUUFBUTtBQUM5QyxXQUFLLGdCQUFnQixDQUFDO0FBRXRCLFlBQU0sS0FBSyxLQUFLLElBQUksU0FBUztBQUM3QixTQUFHLFVBQVUsS0FBSyxVQUFVLEdBQUc7QUFDL0IsWUFBTSxTQUFTLE1BQU07QUFDckIsU0FBRyxVQUFVO0FBQ2IsU0FBRyxPQUFPLE1BQU0sU0FBUyxDQUFDO0FBQzFCLFNBQUcsT0FBTyxNQUFNLE1BQU07QUFDdEIsU0FBRyxPQUFPLE9BQU8sV0FBVyxNQUFNO0FBQ2xDLFNBQUcsT0FBTyxPQUFPLFdBQVcsU0FBUyxDQUFDO0FBQ3RDLFNBQUcsV0FBVztBQUNkLFdBQUssV0FBVyxJQUFJLEVBQUU7QUFDdEIsV0FBSyxrQkFBa0I7QUFFdkIsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxPQUFPLFlBQVksR0FBRyxTQUFTLElBQUksWUFBWSxFQUFFLEtBQUssSUFBSSxFQUFFLFFBQVEsb0JBQWlCLEVBQUUsWUFBWSxJQUFJO0FBQUEsUUFDM0csWUFBWTtBQUFBLFFBQ1osVUFBVSxFQUFFLGFBQWEsU0FBUztBQUFBLFFBQ2xDLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLFdBQVcsSUFBSSxRQUFRO0FBQzVCLFdBQUssY0FBYyxLQUFLLFFBQVE7QUFBQSxJQUNsQztBQUFBLElBRVEsa0JBQWtCLE9BQTBCO0FBQ2xELFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxJQUFJLGFBQWEsS0FBSztBQUc1QixZQUFNLFNBQVMsRUFBRTtBQUNqQixZQUFNLFNBQVMsRUFBRSxhQUFhLE1BQU0sS0FBSyxJQUFJLE1BQU0sRUFBRSxTQUFTLE9BQU8sSUFBSTtBQUN6RSxZQUFNLE9BQU8sS0FBSyxJQUFJLFNBQVM7QUFDL0IsV0FBSyxVQUFVLFNBQVUsSUFBSTtBQUM3QixXQUFLLGdCQUFnQixFQUFFLFNBQVMsU0FBUyxJQUFJLEdBQUcsRUFBRSxTQUFTLFNBQVMsSUFBSSxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQzdGLFdBQUssVUFBVSxVQUFVLEdBQUc7QUFDNUIsV0FBSyxnQkFBZ0IsRUFBRSxTQUFTLFNBQVMsR0FBRyxFQUFFLFNBQVMsU0FBUyxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQ3JGLFdBQUssVUFBVSxHQUFHLFVBQVUsR0FBRztBQUMvQixXQUFLLGtCQUFrQixFQUFFLFNBQVMsU0FBUyxHQUFHLEVBQUUsU0FBUyxTQUFTLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFDdkYsV0FBSyxXQUFXLElBQUksSUFBSTtBQUV4QixZQUFNLFNBQVMsS0FBSyxJQUNqQixLQUFLLEVBQUUsUUFBUSxFQUFFLFNBQVMsU0FBUyxJQUFJLElBQUksMEJBQTBCO0FBQUEsUUFDcEUsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLFdBQVcsSUFBSSxNQUFNO0FBRzFCLFlBQU0sWUFBWSxTQUFTO0FBQzNCLFlBQU0sa0JBQWtCLEVBQUUsU0FBUyxTQUFTLElBQUk7QUFDaEQsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLEVBQUUsUUFBUSxpQkFBaUIsa0JBQWtCLEVBQUUsVUFBVSxLQUFLLENBQUM7QUFDL0YsWUFBTSxXQUFXLFlBQVk7QUFDN0IsZUFBUyxTQUFTLFFBQVE7QUFDMUIsV0FBSyxXQUFXLElBQUksUUFBUTtBQUc1QixZQUFNLFNBQVMsa0JBQWtCLFlBQVk7QUFDN0MsWUFBTSxXQUFXLEVBQUUsYUFBYTtBQUVoQyxZQUFNLGdCQUFnQixLQUFLLElBQUksVUFBVSxFQUFFLFFBQVEsTUFBTTtBQUN6RCxZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQzlCLFlBQU0sVUFBVTtBQUNoQixZQUFNLE9BQU8sQ0FBQyxVQUFVLENBQUM7QUFDekIsWUFBTSxPQUFPLFVBQVUsQ0FBQztBQUN4QixZQUFNLFdBQVc7QUFDakIsWUFBTSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ2pDLFlBQU0sVUFBVTtBQUNoQixZQUFNLE9BQU8sQ0FBQyxXQUFXLEdBQUcsSUFBSTtBQUNoQyxZQUFNLE9BQU8sV0FBVyxHQUFHLElBQUk7QUFDL0IsWUFBTSxXQUFXO0FBQ2pCLFlBQU0sVUFBVSxVQUFVLENBQUM7QUFDM0IsWUFBTSxXQUFXLEdBQUcsR0FBRyxDQUFDO0FBQ3hCLFlBQU0sV0FBVyxDQUFDLFVBQVUsR0FBRyxDQUFDO0FBQ2hDLFlBQU0sV0FBVyxVQUFVLEdBQUcsQ0FBQztBQUMvQixvQkFBYyxJQUFJLEtBQUs7QUFFdkIsWUFBTSxVQUFVLENBQUMsT0FBZSxpQkFBeUI7QUFDdkQsY0FBTSxNQUFNLEtBQUssSUFBSSxVQUFVLE9BQU8sQ0FBQztBQUN2QyxjQUFNLFlBQVksU0FBUztBQUMzQixjQUFNLE9BQU8sS0FBSyxJQUFJLFdBQVcsTUFBTSxHQUFHO0FBRTFDLGNBQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUU1QixVQUFFLFVBQVUsS0FBSyxVQUFVLEdBQUc7QUFDOUIsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLEdBQUcsQ0FBQztBQUNiLFVBQUUsT0FBTyxDQUFDLE9BQU8sTUFBTSxTQUFTO0FBQ2hDLFVBQUUsT0FBTyxHQUFHLENBQUM7QUFDYixVQUFFLE9BQU8sT0FBTyxNQUFNLFNBQVM7QUFDL0IsVUFBRSxXQUFXO0FBR2IsVUFBRSxVQUFVLFVBQVUsQ0FBQztBQUN2QixVQUFFLGdCQUFnQixDQUFDLE9BQU8sR0FBRyxXQUFXLE1BQU0sSUFBSSxDQUFDO0FBQ25ELFVBQUUsVUFBVSxLQUFLLFNBQVUsQ0FBQztBQUM1QixVQUFFLGtCQUFrQixDQUFDLE9BQU8sR0FBRyxXQUFXLE1BQU0sSUFBSSxDQUFDO0FBRXJELGNBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssR0FBRyxZQUFZLElBQUksY0FBYztBQUFBLFVBQ3JDLFlBQVk7QUFBQSxVQUNaLFVBQVUsRUFBRSxhQUFhLFNBQVM7QUFBQSxVQUNsQyxXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLGNBQU0sUUFBUSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVksRUFBRTtBQUNsRCxZQUFJLElBQUksQ0FBQyxHQUFHLE9BQU8sS0FBSyxDQUFDO0FBQ3pCLGVBQU8sRUFBRSxLQUFLLE9BQU8sTUFBTTtBQUFBLE1BQzdCO0FBRUEsWUFBTSxXQUFXLFNBQU0saUJBQWlCLE1BQU0sR0FBRyxHQUFHLENBQUM7QUFDckQsWUFBTSxZQUFZLEdBQUcsYUFBYSxFQUFFLFVBQVUsQ0FBQztBQUUvQyxZQUFNLE9BQU8sUUFBUSxDQUFDLFVBQVUsUUFBUTtBQUN4QyxZQUFNLFFBQVEsUUFBUSxVQUFVLFNBQVM7QUFFekMsb0JBQWMsSUFBSSxDQUFDLEtBQUssS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUN2QyxXQUFLLFdBQVcsSUFBSSxhQUFhO0FBRWpDLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssbUJBQW1CLEtBQUs7QUFDN0IsV0FBSyxvQkFBb0IsTUFBTTtBQUMvQixXQUFLLGNBQWMsS0FBSztBQUN4QixXQUFLLGVBQWUsTUFBTTtBQUMxQixXQUFLLHdCQUF3QixLQUFLO0FBQ2xDLFdBQUsseUJBQXlCLE1BQU07QUFDcEMsV0FBSyxtQkFBbUI7QUFBQSxJQUMxQjtBQUFBLElBRVEsY0FBYyxnQkFBd0IsVUFBd0I7QUFDcEUsVUFBSSxDQUFDLEtBQUssbUJBQW9CO0FBQzlCLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxrQkFBa0I7QUFBQSxRQUNsQjtBQUFBLFFBQ0EsTUFBTTtBQUFBLFFBQ04sVUFBVSxNQUFNO0FBQ2QsY0FBSSxDQUFDLEtBQUssbUJBQW9CO0FBQzlCLGVBQUssbUJBQW1CLFNBQVMsS0FBSyxnQkFBZ0I7QUFDdEQsZUFBSyxrQkFBa0IsU0FBUyxDQUFDLEtBQUssZ0JBQWdCO0FBQ3RELGVBQUssbUJBQW1CLFNBQVMsQ0FBQyxLQUFLLGdCQUFnQjtBQUFBLFFBQ3pEO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEseUJBQXlCLE9BQW9CLFNBQXdCO0FBQzNFLFlBQU0sSUFBSSxhQUFhLEtBQUs7QUFDNUIsVUFBSSxLQUFLLGFBQWE7QUFDcEIsYUFBSyxZQUFZLFFBQVEsTUFBTSxFQUFFLEtBQUssSUFBSSxFQUFFLFFBQVEsT0FBSTtBQUN4RCxhQUFLLFlBQVksU0FBUyxTQUFTO0FBQUEsTUFDckM7QUFDQSxVQUFJLEtBQUssY0FBYztBQUNyQixhQUFLLGFBQWEsUUFBUSxHQUFHLGFBQWEsRUFBRSxVQUFVLENBQUMsTUFBTSxFQUFFLE1BQU0sTUFBTSxhQUFhLEVBQUUsV0FBVyxDQUFDLEVBQUU7QUFDeEcsYUFBSyxhQUFhLFNBQVMsU0FBUztBQUFBLE1BQ3RDO0FBRUEsWUFBTSxvQkFBb0IsQ0FBQyxjQUFtRDtBQUM1RSxZQUFJLENBQUMsVUFBVztBQUNoQixrQkFBVSxVQUFVLElBQUk7QUFDeEIsY0FBTSxPQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssR0FBRyxxQkFBcUIsRUFBRSxlQUFlLElBQUksRUFBRTtBQUNoRixjQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxNQUFNLElBQUk7QUFBQSxVQUMzQixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLGtCQUFVLElBQUksQ0FBQyxNQUFNLEdBQUcsQ0FBQztBQUN6QixZQUFJLFNBQVM7QUFDWCxvQkFBVSxTQUFTLEdBQUc7QUFDdEIsZUFBSyxPQUFPLElBQUksRUFBRSxTQUFTLFdBQVcsT0FBTyxHQUFHLFVBQVUsS0FBSyxNQUFNLGVBQWUsQ0FBQztBQUFBLFFBQ3ZGO0FBQUEsTUFDRjtBQUVBLHdCQUFrQixLQUFLLHFCQUFxQjtBQUM1Qyx3QkFBa0IsS0FBSyxzQkFBc0I7QUFDN0MsV0FBSyxjQUFjLEdBQUcsVUFBVSxNQUFNLENBQUM7QUFBQSxJQUN6QztBQUFBLElBRVEsZUFBZSxHQUFXLEdBQVcsT0FBZSxPQUFxQjtBQUMvRSxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFNLElBQUksS0FBSyxJQUFJO0FBQUEsVUFDakIsSUFBSSxjQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEVBQUU7QUFBQSxVQUMvQixJQUFJLGNBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssRUFBRTtBQUFBLFVBQy9CLGNBQUFBLFFBQU8sS0FBSyxhQUFhLEtBQUssQ0FBQztBQUFBLFVBQy9CO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFDQSxhQUFLLFFBQVEsSUFBSSxDQUFDO0FBQ2xCLGNBQU0sUUFBUSxjQUFBQSxRQUFPLEtBQUssYUFBYSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3JELGNBQU0sT0FBTyxjQUFBQSxRQUFPLEtBQUssYUFBYSxJQUFJLEVBQUU7QUFDNUMsYUFBSyxPQUFPLElBQUk7QUFBQSxVQUNkLFNBQVM7QUFBQSxVQUNULEdBQUcsRUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxVQUMzQixHQUFHLEVBQUUsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsVUFDM0IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVSxjQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFBQSxVQUN0QyxNQUFNO0FBQUEsVUFDTixZQUFZLE1BQU0sRUFBRSxRQUFRO0FBQUEsUUFDOUIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FLcmdETyxNQUFNLFNBQU4sTUFBYTtBQUFBLElBQ1Y7QUFBQSxJQUNBLFdBQVc7QUFBQSxJQUNYLGdCQUErQjtBQUFBLElBQy9CLGtCQUFrQjtBQUFBLElBQ2xCLGVBQTRCO0FBQUEsSUFDNUIsZUFBZSxvQkFBSSxJQUFZO0FBQUEsSUFFL0I7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFUixZQUFZLFdBQXdCO0FBQ2xDLFdBQUssWUFBWTtBQUNqQixXQUFLLFdBQVcsT0FBTyxhQUFhLG1CQUFtQixFQUFFLFdBQVc7QUFFcEUsV0FBSyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzNELFdBQUssV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNuRCxXQUFLLGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFDeEQsV0FBSyxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQzFELFdBQUssZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQzVELFdBQUssZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQzVELFdBQUssZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUMzRCxXQUFLLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFDdkQsV0FBSyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ25ELFdBQUssV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNuRCxXQUFLLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFDekQsV0FBSyxvQkFBb0IsU0FBUyxlQUFlLHFCQUFxQjtBQUN0RSxXQUFLLG1CQUFtQixTQUFTLGVBQWUsb0JBQW9CO0FBQ3BFLFdBQUssZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQzVELFdBQUssY0FBYyxTQUFTLGVBQWUsY0FBYztBQUN6RCxXQUFLLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFDdkQsV0FBSyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBRWpELFdBQUssV0FBVztBQUNoQixXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxlQUFlLE1BQU07QUFDekIsWUFBSSxLQUFLLFNBQVMsU0FBVTtBQUM1QixjQUFNLGtCQUFrQjtBQUN4QixjQUFNLFFBQVEsT0FBTztBQUNyQixhQUFLLFVBQVUsUUFBUTtBQUFBLE1BQ3pCO0FBRUEsV0FBSyxTQUFTLGlCQUFpQixTQUFTLFlBQVk7QUFDcEQsV0FBSyxhQUFhLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUNqRCxZQUFJLEVBQUUsV0FBVyxLQUFLLGNBQWM7QUFDbEMsdUJBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRixDQUFDO0FBRUQsZUFBUyxlQUFlLFlBQVksRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3JFLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUVELGVBQVMsZUFBZSxrQkFBa0IsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzNFLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssaUJBQWlCO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDaEQsWUFBSSxFQUFFLFdBQVcsS0FBSyxhQUFhO0FBQ2pDLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxNQUNGLENBQUM7QUFFRCxlQUFTLGVBQWUsVUFBVSxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkUsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUVELGVBQVMsZUFBZSxnQkFBZ0IsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3pFLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssU0FBUztBQUFBLE1BQ2hCLENBQUM7QUFFRCxlQUFTLGVBQWUsV0FBVyxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDcEUsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxTQUFTO0FBQ2QsYUFBSyxVQUFVLFFBQVE7QUFBQSxNQUN6QixDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsY0FBTSxXQUFXO0FBQ2pCLGFBQUssZUFBZTtBQUFBLE1BQ3RCLENBQUM7QUFFRCxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxjQUFNLFFBQVEsT0FBTztBQUNyQixhQUFLLFNBQVM7QUFDZCxhQUFLLFVBQVUsWUFBWTtBQUFBLE1BQzdCLENBQUM7QUFFRCxhQUFPLGlCQUFpQixlQUFlLENBQUMsTUFBTTtBQUM1QyxZQUFJLEVBQUUsZ0JBQWdCLFNBQVM7QUFDN0IsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxNQUNGLEdBQUcsRUFBRSxTQUFTLEtBQUssQ0FBQztBQUFBLElBQ3RCO0FBQUEsSUFFQSxZQUFZLGFBQTRCO0FBQ3RDLFdBQUssU0FBUyxXQUFXO0FBQ3pCLFdBQUssU0FBUyxjQUFjLGNBQWMscUJBQXFCO0FBQUEsSUFDakU7QUFBQSxJQUVBLFlBQWtCO0FBQ2hCLFdBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUMzQyxXQUFLLFdBQVcsVUFBVSxJQUFJLFFBQVE7QUFDdEMsV0FBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLFdBQUssU0FBUztBQUNkLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVBLGNBQW9CO0FBQ2xCLFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxXQUFLLFdBQVcsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUMzQztBQUFBLElBRUEsbUJBQW1CLFdBQTJCO0FBQzVDLFdBQUssZUFBZSxJQUFJLElBQUksU0FBUztBQUFBLElBQ3ZDO0FBQUEsSUFFQSxVQUFVLFVBQWtCLE9BQTBCO0FBQ3BELFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssZUFBZTtBQUNwQixZQUFNLFFBQVEsT0FBTyxRQUFRO0FBQzdCLFlBQU0sS0FBSyxtQkFBbUIsT0FBTyxLQUFLO0FBRTFDLFdBQUssWUFBWSxjQUFjLEdBQUcsTUFBTSxFQUFFLE1BQU0sT0FBTyxNQUFNO0FBQzdELFdBQUssYUFBYSxjQUFjLE1BQU07QUFDdEMsV0FBSyxhQUFhLGNBQWMsR0FBRztBQUNuQyxXQUFLLGFBQWEsWUFBWSxHQUFHO0FBRWpDLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssV0FBVyxVQUFVLE9BQU8saUJBQWlCLGtCQUFrQjtBQUNwRSxVQUFJLFVBQVUsWUFBWTtBQUN4QixhQUFLLFdBQVcsVUFBVSxJQUFJLGtCQUFrQjtBQUFBLE1BQ2xEO0FBQ0EsV0FBSyxXQUFXLGNBQWMsb0JBQW9CLE9BQU8sT0FBTyxLQUFLLFFBQVE7QUFFN0UsVUFBSSxDQUFDLEtBQUssU0FBUyxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQy9DLGFBQUssU0FBUyxjQUFjLGFBQWEsT0FBTyxLQUFLO0FBQUEsTUFDdkQ7QUFFQSxVQUFJLFVBQVUsWUFBWTtBQUN4QixjQUFNLElBQUksYUFBYSxLQUFLO0FBQzVCLGFBQUssa0JBQWtCLGNBQWMsRUFBRTtBQUN2QyxhQUFLLGlCQUFpQixZQUFZLG1CQUFtQixFQUFFLFlBQVksNkNBQTBDLE1BQU0sU0FBUztBQUM1SCxjQUFNLFNBQVMsWUFBWSxPQUFPLFNBQVM7QUFDM0MsYUFBSyxhQUFhLGNBQWMsU0FBUyw4QkFBeUI7QUFDbEUsYUFBSyxZQUFZLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDNUMsT0FBTztBQUNMLGFBQUssWUFBWSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQ3pDO0FBQUEsSUFDRjtBQUFBLElBRUEsYUFBYSxTQUFpQixPQUEyQixRQUFjO0FBQ3JFLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssV0FBVyxVQUFVLE9BQU8saUJBQWlCLGtCQUFrQjtBQUNwRSxXQUFLLFdBQVcsVUFBVSxJQUFJLFNBQVMsU0FBUyxrQkFBa0Isa0JBQWtCO0FBQ3BGLFdBQUssV0FBVyxjQUFjO0FBRTlCLFdBQUssZ0JBQWdCLE9BQU8sV0FBVyxNQUFNO0FBQzNDLGNBQU0sUUFBUSxPQUFPLEtBQUssZUFBZTtBQUN6QyxhQUFLLFdBQVcsVUFBVSxPQUFPLGlCQUFpQixrQkFBa0I7QUFDcEUsWUFBSSxLQUFLLGlCQUFpQixZQUFZO0FBQ3BDLGVBQUssV0FBVyxVQUFVLElBQUksa0JBQWtCO0FBQUEsUUFDbEQ7QUFDQSxhQUFLLFdBQVcsY0FBYyxvQkFBb0IsT0FBTyxLQUFLLGNBQWMsS0FBSyxRQUFRO0FBQUEsTUFDM0YsR0FBRyxJQUFJO0FBQUEsSUFDVDtBQUFBLElBRUEsYUFBbUI7QUFDakIsVUFBSSxDQUFDLEtBQUssU0FBUyxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQy9DLGFBQUssU0FBUztBQUNkO0FBQUEsTUFDRjtBQUNBLFlBQU0sUUFBUSxPQUFPLEtBQUssZUFBZTtBQUN6QyxXQUFLLFNBQVMsY0FBYyxhQUFhLE9BQU8sS0FBSyxZQUFZO0FBQ2pFLFdBQUssU0FBUyxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQ3pDO0FBQUEsSUFFQSxXQUFpQjtBQUNmLFdBQUssU0FBUyxVQUFVLElBQUksUUFBUTtBQUFBLElBQ3RDO0FBQUEsSUFFQSxrQkFBd0I7QUFDdEIsV0FBSyxXQUFXLFlBQVk7QUFDNUIsYUFBTyxRQUFRLENBQUMsS0FBSyxRQUFRO0FBQzNCLGNBQU0sT0FBTyxTQUFTLGNBQWMsUUFBUTtBQUM1QyxhQUFLLE9BQU87QUFDWixhQUFLLFlBQVk7QUFDakIsWUFBSSxRQUFRLEtBQUssZ0JBQWlCLE1BQUssVUFBVSxJQUFJLFFBQVE7QUFDN0QsWUFBSSxLQUFLLGFBQWEsSUFBSSxHQUFHLEVBQUcsTUFBSyxVQUFVLElBQUksV0FBVztBQUU5RCxjQUFNLFNBQVMsS0FBSyxhQUFhLElBQUksR0FBRyxJQUFJLFdBQU0sU0FBUyxJQUFJLEVBQUU7QUFDakUsYUFBSyxZQUFZO0FBQUE7QUFBQSw0QkFFSyxJQUFJLEtBQUs7QUFBQSxrQkFDbkIsTUFBTTtBQUFBO0FBQUEsdUNBRWUsSUFBSSxJQUFJO0FBQUEscUNBQ1YsNEJBQTRCLEdBQUcsQ0FBQztBQUFBO0FBRS9ELGFBQUssaUJBQWlCLFNBQVMsTUFBTTtBQUNuQyxnQkFBTSxRQUFRLE9BQU87QUFDckIsZUFBSyxpQkFBaUI7QUFDdEIsZUFBSyxTQUFTO0FBQ2QsZUFBSyxVQUFVLGNBQWMsR0FBRztBQUFBLFFBQ2xDLENBQUM7QUFDRCxhQUFLLFdBQVcsWUFBWSxJQUFJO0FBQUEsTUFDbEMsQ0FBQztBQUNELFdBQUssWUFBWSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzVDO0FBQUEsSUFFQSxtQkFBeUI7QUFDdkIsV0FBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQUEsSUFDekM7QUFBQSxJQUVBLGlCQUF1QjtBQUNyQixZQUFNLFFBQVEsTUFBTSxRQUFRO0FBQzVCLFdBQUssUUFBUSxjQUFjLFFBQVEsY0FBTztBQUMxQyxXQUFLLFFBQVEsUUFBUSxRQUFRLGlCQUFpQjtBQUFBLElBQ2hEO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsVUFBSSxLQUFLLGtCQUFrQixNQUFNO0FBQy9CLGVBQU8sYUFBYSxLQUFLLGFBQWE7QUFDdEMsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUMvUEEsTUFBTSxXQUFXO0FBRVYsTUFBTSxlQUF5QjtBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLG1CQUFtQjtBQUFBLElBQ25CLGlCQUFpQixDQUFDO0FBQUEsSUFDbEIsT0FBTztBQUFBLEVBQ1Q7QUFFQSxpQkFBc0IsZUFBa0M7QUFDdEQsVUFBTSxNQUFNLE1BQU0sVUFBNkIsVUFBVSxZQUFZO0FBQ3JFLFFBQUksQ0FBQyxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ25DLGFBQU8sRUFBRSxHQUFHLGNBQWMsaUJBQWlCLENBQUMsRUFBRTtBQUFBLElBQ2hEO0FBQ0EsVUFBTSxNQUFNLE9BQU8sU0FBUyxJQUFJLGlCQUFpQixJQUM3QyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksT0FBTyxTQUFTLEdBQUcsS0FBSyxNQUFNLElBQUksaUJBQWtCLENBQUMsQ0FBQyxJQUMzRTtBQUNKLFVBQU0sWUFBWSxNQUFNLFFBQVEsSUFBSSxlQUFlLElBQy9DLE1BQU07QUFBQSxNQUNKLElBQUk7QUFBQSxRQUNGLElBQUksZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQyxNQUFtQixPQUFPLFVBQVUsQ0FBQyxLQUFLLEtBQUssS0FBSyxJQUFJLE9BQU87QUFBQSxRQUNsRTtBQUFBLE1BQ0Y7QUFBQSxJQUNGLElBQ0EsQ0FBQztBQUNMLFVBQU0sUUFBUSxPQUFPLFNBQVMsSUFBSSxLQUFLLEtBQUssSUFBSSxTQUFVLElBQUksS0FBSyxNQUFNLElBQUksS0FBTSxJQUFJO0FBRXZGLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLG1CQUFtQjtBQUFBLE1BQ25CLGlCQUFpQjtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBc0IsZ0JBQWdCLE1BQStCO0FBQ25FLFVBQU0sVUFBVSxVQUFVLElBQUk7QUFBQSxFQUNoQztBQUVPLFdBQVMsYUFBYSxTQUFxQztBQUNoRSxXQUFPLGlCQUFpQixPQUFPLEVBQUUsQ0FBQyxRQUFRLEdBQUcsUUFBUSxFQUFFLElBQUksRUFBRSxZQUFZLEtBQU0sQ0FBQztBQUFBLEVBQ2xGOzs7QVB0Q0EsaUJBQWUsWUFBMkI7QUFDeEMsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFdBQXFCLE1BQU0sYUFBYSxFQUFFLE1BQU0sT0FBTztBQUFBLE1BQzNELEdBQUc7QUFBQSxNQUNILGlCQUFpQixDQUFDO0FBQUEsSUFDcEIsRUFBRTtBQUVGLFFBQUksU0FBcUI7QUFDekIsUUFBSSxhQUFhO0FBQ2pCLFFBQUksYUFBaUM7QUFHckMsU0FBSyxNQUFNLFFBQVE7QUFFbkIsVUFBTSxLQUFLLElBQUksT0FBTztBQUFBLE1BQ3BCLFNBQVMsTUFBTTtBQUNiLFlBQUksQ0FBQyxXQUFZO0FBQ2pCLGlCQUFTO0FBQ1QsV0FBRyxZQUFZO0FBQ2YsdUJBQWUsYUFBYSxTQUFTLGlCQUFpQjtBQUFBLE1BQ3hEO0FBQUEsTUFDQSxlQUFlLENBQUMsUUFBUTtBQUN0QixpQkFBUyxvQkFBb0I7QUFDN0IsYUFBSyxnQkFBZ0IsUUFBUTtBQUM3QixpQkFBUztBQUNULFdBQUcsWUFBWTtBQUNmLHVCQUFlLGFBQWEsR0FBRztBQUFBLE1BQ2pDO0FBQUEsTUFDQSxhQUFhLE1BQU07QUFDakIsY0FBTSxXQUFXLGVBQWUsY0FBYyxJQUFJLEtBQUssT0FBTztBQUM5RCxpQkFBUyxvQkFBb0I7QUFDN0IsYUFBSyxnQkFBZ0IsUUFBUTtBQUM3Qix1QkFBZSxVQUFVLFNBQVMsSUFBSTtBQUFBLE1BQ3hDO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYix1QkFBZSxXQUFXO0FBQUEsTUFDNUI7QUFBQSxJQUNGLENBQUM7QUFFRCxPQUFHLG1CQUFtQixTQUFTLGVBQWU7QUFFOUMsVUFBTSxpQkFBaUIsSUFBSSxlQUFlO0FBQUEsTUFDeEMsU0FBUyxNQUFNO0FBQ2IscUJBQWE7QUFDYixXQUFHLFlBQVksU0FBUyxnQkFBZ0IsU0FBUyxDQUFDO0FBQ2xELHVCQUFlO0FBQUEsTUFDakI7QUFBQSxNQUNBLGVBQWUsQ0FBQyxVQUFrQixVQUF1QjtBQUN2RCxXQUFHLFVBQVUsVUFBVSxLQUFLO0FBQzVCLHVCQUFlO0FBQUEsTUFDakI7QUFBQSxNQUNBLGlCQUFpQixDQUFDLFVBQWtCLGFBQXFCO0FBQ3ZELFlBQUksQ0FBQyxTQUFTLGdCQUFnQixTQUFTLFFBQVEsR0FBRztBQUNoRCxtQkFBUyxnQkFBZ0IsS0FBSyxRQUFRO0FBQ3RDLGdCQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksTUFBTSxXQUFXLEVBQUU7QUFDL0MsbUJBQVMsU0FBUztBQUFBLFFBQ3BCO0FBQ0EsaUJBQVMsb0JBQW9CO0FBQzdCLFdBQUcsbUJBQW1CLFNBQVMsZUFBZTtBQUM5QyxhQUFLLGdCQUFnQixRQUFRO0FBQzdCLHVCQUFlO0FBQUEsTUFDakI7QUFBQSxNQUNBLFdBQVcsQ0FBQyxZQUFvQjtBQUM5QixXQUFHLGFBQWEsU0FBUyxNQUFNO0FBQy9CLHVCQUFlO0FBQUEsTUFDakI7QUFBQSxJQUNGLENBQUM7QUFFRCxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBVSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxjQUFjO0FBQUEsSUFDeEI7QUFFQSxpQkFBYSxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLGVBQVcsUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUM3RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBRUQsaUJBQWEsT0FBTyxFQUFFLEdBQUcsU0FBUyxFQUFFO0FBR3BDLFdBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLFVBQUksRUFBRSxTQUFTLFFBQVE7QUFDckIsY0FBTSxXQUFXO0FBQ2pCLFdBQUcsZUFBZTtBQUNsQjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFdBQVcsV0FBVztBQUN4QixhQUFLLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxZQUFZLFlBQVk7QUFDNUQsZ0JBQU0sa0JBQWtCO0FBQ3hCLG1CQUFTO0FBQ1QsYUFBRyxZQUFZO0FBQ2YseUJBQWUsYUFBYSxTQUFTLGlCQUFpQjtBQUFBLFFBQ3hEO0FBQ0E7QUFBQSxNQUNGO0FBQ0EsVUFBSSxFQUFFLFNBQVMsUUFBUTtBQUNyQixjQUFNLFFBQVEsT0FBTztBQUNyQix1QkFBZSxXQUFXO0FBQUEsTUFDNUIsV0FBVyxFQUFFLFNBQVMsUUFBUTtBQUM1QixjQUFNLFFBQVEsT0FBTztBQUNyQixXQUFHLFdBQVc7QUFBQSxNQUNoQixXQUFXLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxTQUFTO0FBQ25ELFlBQUksZUFBZSxTQUFTLE1BQU0sWUFBWTtBQUM1QyxnQkFBTSxRQUFRLE9BQU87QUFDckIsZ0JBQU0sV0FBVyxlQUFlLGNBQWMsSUFBSSxLQUFLLE9BQU87QUFDOUQsbUJBQVMsb0JBQW9CO0FBQzdCLGVBQUssZ0JBQWdCLFFBQVE7QUFDN0IseUJBQWUsVUFBVSxTQUFTLElBQUk7QUFBQSxRQUN4QyxPQUFPO0FBQ0wseUJBQWUsZ0JBQWdCO0FBQUEsUUFDakM7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBRUQsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLE9BQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLE9BQU8sU0FBUztBQUFBLFFBQ2hCLE9BQU87QUFBQSxRQUNQLFlBQVksU0FBUztBQUFBLFFBQ3JCLFlBQVksT0FBTztBQUFBLFFBQ25CLE9BQU87QUFBQSxRQUNQLGdCQUFnQixTQUFTLGdCQUFnQjtBQUFBLFFBQ3pDLFVBQVU7QUFBQSxRQUNWLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDdkI7QUFBQSxNQUNBLElBQUksU0FBdUI7QUFDekIsWUFBSSxDQUFDLFdBQVk7QUFDakIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxZQUFJLE1BQU0sWUFBWSxJQUFJO0FBQzFCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBTztBQUNQLHFCQUFXLEtBQUssS0FBSyxPQUFPO0FBQUEsUUFDOUI7QUFDQSx1QkFBZTtBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFjO0FBQ1osb0JBQVksTUFBTSxNQUFNLGdCQUFnQjtBQUFBLE1BQzFDO0FBQUEsTUFDQSxTQUFlO0FBQ2Isb0JBQVksTUFBTSxPQUFPLGdCQUFnQjtBQUFBLE1BQzNDO0FBQUEsTUFDQSxZQUFrQjtBQUNoQixZQUFJLENBQUMsV0FBWTtBQUNqQixpQkFBUztBQUNULFdBQUcsWUFBWTtBQUNmLHVCQUFlLGFBQWEsU0FBUyxpQkFBaUI7QUFDdEQsdUJBQWU7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsWUFBWSxPQUFxQjtBQUMvQixZQUFJLENBQUMsV0FBWTtBQUNqQixpQkFBUyxvQkFBb0IsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE9BQU8sU0FBUyxHQUFHLEtBQUssQ0FBQztBQUMzRSxpQkFBUztBQUNULFdBQUcsWUFBWTtBQUNmLHVCQUFlLGFBQWEsU0FBUyxpQkFBaUI7QUFDdEQsdUJBQWU7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsYUFBbUI7QUFDakIsdUJBQWUsV0FBVztBQUMxQix1QkFBZTtBQUFBLE1BQ2pCO0FBQUEsTUFDQSxxQkFBMkI7QUFDekIsdUJBQWUsZ0JBQWdCO0FBQy9CLHVCQUFlO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBRUEsYUFBUyxpQkFBdUI7QUFDOUIsYUFBTyxNQUFNLFNBQVM7QUFDdEIsYUFBTyxNQUFNLFFBQVEsU0FBUztBQUM5QixhQUFPLE1BQU0sYUFBYSxlQUFlLGNBQWM7QUFDdkQsYUFBTyxNQUFNLFFBQVEsZUFBZSxTQUFTO0FBQzdDLGFBQU8sTUFBTSxpQkFBaUIsU0FBUyxnQkFBZ0I7QUFDdkQsYUFBTyxNQUFNLFdBQVcsZUFBZSxZQUFZO0FBQ25ELGFBQU8sTUFBTSxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3JEO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgInBhdGlvTWF4U2lkZSIsICJ1bml0U2l6ZSIsICJ4U2xhYlNpemUiLCAidG90YWxTcXVhcmUiLCAicGF0aW9PcmlnaW5YIiwgInBhdGlvT3JpZ2luWSIsICJ4MkNlbnRlclgiLCAieDJDZW50ZXJZIiwgImhhbGZUaGljayIsICJQaGFzZXIiXQp9Cg==
