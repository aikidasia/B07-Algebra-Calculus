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

  // ../tmp/pf-build-phaser-shim-e3Qllh/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-e3Qllh/phaser-global-shim.cjs"(exports, module) {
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

  // src/sequences.ts
  function roundClean(val) {
    return Math.round(val * 1e4) / 1e4;
  }
  function evaluateTerm(kind, a1, step, n) {
    if (kind === "arithmetic") {
      return roundClean(a1 + (n - 1) * step);
    }
    return roundClean(a1 * Math.pow(step, n - 1));
  }
  function formatNum(val) {
    if (!Number.isFinite(val)) return "\u221E";
    const clean = roundClean(val);
    if (Math.abs(clean) >= 1e6) {
      return clean.toExponential(2);
    }
    if (Math.abs(clean - Math.round(clean)) < 1e-6) {
      return String(Math.round(clean));
    }
    if (Math.abs(clean - 0.5) < 1e-6) return "0.5";
    if (Math.abs(clean - 0.25) < 1e-6) return "0.25";
    if (Math.abs(clean - 1.5) < 1e-6) return "1.5";
    return Number(clean.toFixed(2)).toString();
  }
  function formatSubscript(n) {
    const digits = "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089";
    return String(n).split("").map((ch) => {
      const code = ch.charCodeAt(0) - 48;
      return code >= 0 && code <= 9 ? digits[code] : ch;
    }).join("");
  }
  function formatFormulaString(kind, a1, step, targetN) {
    const sub = formatSubscript(targetN);
    const a1Str = formatNum(a1);
    const stepStr = step < 0 ? `(${formatNum(step)})` : formatNum(step);
    if (kind === "arithmetic") {
      return `a${sub} = ${a1Str} + (${targetN} \u2212 1)\xB7${stepStr}`;
    }
    return `a${sub} = ${a1Str} \xB7 ${stepStr}^(${targetN} \u2212 1)`;
  }
  function uniqueSorted(values, target, maxCount = 5) {
    const set = /* @__PURE__ */ new Set();
    set.add(roundClean(target));
    for (const v of values) {
      if (Number.isFinite(v)) {
        set.add(roundClean(v));
      }
      if (set.size >= maxCount) break;
    }
    return Array.from(set).sort((a, b) => a - b);
  }
  function makePuzzle(id, title, kind, a1, step, targetN) {
    const terms = [
      evaluateTerm(kind, a1, step, 1),
      evaluateTerm(kind, a1, step, 2),
      evaluateTerm(kind, a1, step, 3),
      evaluateTerm(kind, a1, step, 4)
    ];
    const targetValue = evaluateTerm(kind, a1, step, targetN);
    const a1Distractors = [
      terms[1],
      kind === "arithmetic" ? a1 - step : roundClean(a1 / (step || 1)),
      terms[2],
      a1 + (kind === "arithmetic" ? Math.abs(step) * 2 : 10)
    ];
    const diff1 = roundClean(terms[1] - terms[0]);
    const ratio1 = terms[0] !== 0 ? roundClean(terms[1] / terms[0]) : 2;
    const stepDistractors = kind === "arithmetic" ? [-step, step + 5, step - 5, ratio1, Math.round(step / 2) || 1] : [diff1, step === 0.5 ? 2 : 0.5, step + 1, step === 1.5 ? 2 : 1.5, 3];
    return {
      id,
      title,
      kind,
      a1,
      step,
      terms,
      targetN,
      targetValue,
      a1Choices: uniqueSorted(a1Distractors, a1, 5),
      stepChoices: uniqueSorted(stepDistractors, step, 5),
      stepIncrement: kind === "geometric" ? 0.5 : 1,
      unit: "Hz"
    };
  }
  var CURATED_PUZZLES = [
    makePuzzle(1, "Amber Waltz", "arithmetic", 120, 25, 50),
    makePuzzle(2, "Octave Doubler", "geometric", 15, 2, 10),
    makePuzzle(3, "Descending Chimes", "arithmetic", 600, -12, 25),
    makePuzzle(4, "Pendulum Decay", "geometric", 640, 0.5, 8),
    makePuzzle(5, "Grand Loom Finale", "arithmetic", 88, 14, 50),
    makePuzzle(6, "Triplet Spirals", "geometric", 4, 3, 7),
    makePuzzle(7, "Fifths Resonance", "geometric", 64, 1.5, 7),
    makePuzzle(8, "Copper Counterpoint", "arithmetic", 920, -15, 50)
  ];
  var PROCEDURAL_TITLES = [
    "Gaslamp Etude",
    "Mainspring Nocturne",
    "Brass Harmonium",
    "Escapement Suite",
    "Filigree Prelude",
    "Cogwheel Fugue",
    "Velvet Resonance",
    "Astral Carillon"
  ];
  function seededRand(seed) {
    let s = seed * 1664525 + 1013904223 >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function getPuzzleForStage(stageNumber) {
    if (stageNumber >= 1 && stageNumber <= CURATED_PUZZLES.length) {
      return CURATED_PUZZLES[stageNumber - 1];
    }
    const rand = seededRand(stageNumber * 7919 + 31);
    const title = PROCEDURAL_TITLES[(stageNumber - 1) % PROCEDURAL_TITLES.length] + ` No. ${stageNumber - CURATED_PUZZLES.length}`;
    const isArith = stageNumber % 2 === 1;
    if (isArith) {
      const negative = rand() < 0.4;
      const dChoices = [6, 8, 10, 12, 15, 18, 20, 24, 30];
      const absD = dChoices[Math.floor(rand() * dChoices.length)];
      const d = negative ? -absD : absD;
      const targetChoices = [20, 25, 40, 50];
      const targetN = targetChoices[Math.floor(rand() * targetChoices.length)];
      const minA1 = negative ? absD * targetN + 40 : 40;
      const a1 = minA1 + Math.floor(rand() * 12) * 10;
      return makePuzzle(stageNumber, title, "arithmetic", a1, d, targetN);
    } else {
      const templates = [
        { a1: 8, r: 2, targetN: 10 },
        { a1: 12, r: 2, targetN: 9 },
        { a1: 5, r: 3, targetN: 7 },
        { a1: 3, r: 3, targetN: 8 },
        { a1: 512, r: 0.5, targetN: 8 },
        { a1: 960, r: 0.5, targetN: 7 },
        { a1: 32, r: 1.5, targetN: 6 },
        { a1: 128, r: 1.5, targetN: 6 }
      ];
      const pick = templates[Math.floor(rand() * templates.length)];
      return makePuzzle(stageNumber, title, "geometric", pick.a1, pick.r, pick.targetN);
    }
  }
  function getInitialGuess(puzzle) {
    return {
      kind: "arithmetic",
      a1: puzzle.a1,
      step: puzzle.stepChoices[0] === puzzle.step ? puzzle.stepChoices[1] ?? 10 : puzzle.stepChoices[0]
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
  var LoomAudio = class {
    manager;
    bgmStarted = false;
    bgmLoaded = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "brass_sequence_loom_muted"
      });
    }
    async initAndLoad() {
      const res = await this.manager.load({
        bgm: "assets/audio/bgm_atelier.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlock() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 400 });
      }
      return muted;
    }
    getCtxAndBus() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const dest = this.manager.sfxGain;
      if (!ctx || !dest) return null;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      return { ctx, dest };
    }
    /** Crisp mechanical brass gear click for buttons, dials, and tiles */
    playGearClick(pitchMult = 1) {
      const bus = this.getCtxAndBus();
      if (!bus) return;
      const { ctx, dest } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520 * pitchMult, now);
      osc.frequency.exponentialRampToValueAtTime(140 * pitchMult, now + 0.045);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 5e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    /** Map an arbitrary sequence term to a musical audible frequency (196 Hz to 980 Hz) */
    mapTermToAudibleHz(term, minTerm, maxTerm) {
      if (minTerm >= 140 && maxTerm <= 980) {
        return Math.max(140, Math.min(980, term));
      }
      const span = Math.max(1e-6, maxTerm - minTerm);
      const norm = (term - minTerm) / span;
      return 240 + norm * 520;
    }
    /** Pluck a single warm music-box / celesta note, optionally layered with unlocked chimes */
    playMusicBoxNote(term, minTerm, maxTerm, delaySec = 0, chimes = { crystal: false, celestial: false }) {
      const bus = this.getCtxAndBus();
      if (!bus) return;
      const { ctx, dest } = bus;
      const start = ctx.currentTime + delaySec;
      const freq = this.mapTermToAudibleHz(term, minTerm, maxTerm);
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, start);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, start);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.22, start);
      gain.gain.setValueAtTime(1e-4, start);
      gain.gain.linearRampToValueAtTime(0.26, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.72);
      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(dest);
      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + 0.75);
      osc2.stop(start + 0.75);
      if (chimes.crystal) {
        const cOsc = ctx.createOscillator();
        const cGain = ctx.createGain();
        cOsc.type = "sine";
        cOsc.frequency.setValueAtTime(freq * 3, start + 0.015);
        cGain.gain.setValueAtTime(1e-4, start + 0.015);
        cGain.gain.linearRampToValueAtTime(0.09, start + 0.03);
        cGain.gain.exponentialRampToValueAtTime(1e-3, start + 0.85);
        cOsc.connect(cGain);
        cGain.connect(dest);
        cOsc.start(start + 0.015);
        cOsc.stop(start + 0.9);
      }
      if (chimes.celestial) {
        const sOsc = ctx.createOscillator();
        const sGain = ctx.createGain();
        sOsc.type = "sine";
        sOsc.frequency.setValueAtTime(freq * 1.503, start + 0.03);
        sGain.gain.setValueAtTime(1e-4, start + 0.03);
        sGain.gain.linearRampToValueAtTime(0.11, start + 0.07);
        sGain.gain.exponentialRampToValueAtTime(1e-3, start + 1.15);
        sOsc.connect(sGain);
        sGain.connect(dest);
        sOsc.start(start + 0.03);
        sOsc.stop(start + 1.2);
      }
    }
    /** Play a standalone ring when player clicks an unlocked decorative chime */
    playDecorativeChimeRing(type) {
      const bus = this.getCtxAndBus();
      if (!bus) return;
      const { ctx, dest } = bus;
      const now = ctx.currentTime;
      const freqs = type === "crystal" ? [1046.5, 1318.5, 1567.98] : [523.25, 783.99, 1174.66, 1567.98];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.065;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 1.2);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 1.25);
      });
    }
    /** Triumphant golden chime synthesis arpeggio on correct explicit formula */
    playSynthesisSuccess(chimes) {
      const bus = this.getCtxAndBus();
      if (!bus) return;
      const { ctx, dest } = bus;
      const now = ctx.currentTime;
      const chord = [293.66, 369.99, 440, 587.33, 739.99, 880];
      if (chimes.crystal) chord.push(1174.66);
      if (chimes.celestial) chord.push(1479.98);
      chord.forEach((freq, i) => {
        const t = now + i * 0.07;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        const ovGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, t);
        ovGain.gain.setValueAtTime(0.18, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 1.15);
        osc.connect(gain);
        overtone.connect(ovGain);
        ovGain.connect(gain);
        gain.connect(dest);
        osc.start(t);
        overtone.start(t);
        osc.stop(t + 1.2);
        overtone.stop(t + 1.2);
      });
    }
    /** Dissonant buzzing brass gear jam chord on incorrect formula */
    playGearJam() {
      const bus = this.getCtxAndBus();
      if (!bus) return;
      const { ctx, dest } = bus;
      const now = ctx.currentTime;
      const dissonantFreqs = [110, 117.5, 155.56, 224];
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.55);
      filter.connect(dest);
      dissonantFreqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.86, now + 0.52);
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.56);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(now);
        osc.stop(now + 0.6);
      });
    }
  };

  // src/LoomScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LoomScene = class extends import_phaser.default.Scene {
    callbacks;
    bgImage;
    vignetteGfx;
    chassisGfx;
    barsGfx;
    arcsGfx;
    fxGfx;
    cylinder;
    gearLeftBig;
    gearLeftSmall;
    gearRightBig;
    gearRightSmall;
    chimeCrystal;
    chimeCelestial;
    chimeCrystalLabel;
    chimeCelestialLabel;
    bars = [];
    arcTexts = [];
    targetHeaderText;
    targetValueText;
    leapBadgeText;
    cylinderTitleText;
    currentPuzzle = null;
    inspectLens = "diff";
    solved = false;
    chimesState = [];
    hoveredBar = -1;
    // Animation state
    elapsedSec = 0;
    gearSpeed = 0.45;
    targetGearSpeed = 0.45;
    jamTimer = 0;
    celebrateTimer = 0;
    melodyPlayTimer = 0;
    sparks = [];
    rings = [];
    dustMotes = [];
    // Layout anchors
    centerX = 640;
    cylY = 340;
    cylWidth = 440;
    uiScale = 1;
    targetChamberX = 900;
    targetChamberY = 260;
    onResizeBound;
    constructor(callbacks) {
      super({ key: "LoomScene" });
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("gear_large", "assets/sprites/brass_gear_large.png");
      this.load.image("gear_small", "assets/sprites/brass_gear_small.png");
      this.load.image("cylinder", "assets/sprites/music_cylinder.png");
      this.load.image("chime_crystal", "assets/sprites/chime_crystal.png");
      this.load.image("chime_celestial", "assets/sprites/chime_celestial.png");
    }
    create() {
      this.elapsedSec = 0;
      this.gearSpeed = 0.45;
      this.targetGearSpeed = 0.45;
      this.jamTimer = 0;
      this.celebrateTimer = 0;
      this.melodyPlayTimer = 0;
      this.sparks = [];
      this.rings = [];
      this.bars = [];
      this.arcTexts = [];
      this.bgImage = this.add.image(0, 0, "workshop_bg").setOrigin(0.5);
      this.vignetteGfx = this.add.graphics();
      this.dustMotes = [];
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: Math.random() * this.scale.width,
          y: Math.random() * this.scale.height,
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 10,
          vy: -5 - Math.random() * 10,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.chassisGfx = this.add.graphics();
      this.gearLeftBig = this.add.image(0, 0, "gear_large").setOrigin(0.5);
      this.gearLeftSmall = this.add.image(0, 0, "gear_small").setOrigin(0.5);
      this.gearRightBig = this.add.image(0, 0, "gear_large").setOrigin(0.5);
      this.gearRightSmall = this.add.image(0, 0, "gear_small").setOrigin(0.5);
      this.cylinder = this.add.image(0, 0, "cylinder").setOrigin(0.5);
      this.chimeCrystal = this.add.image(0, 0, "chime_crystal").setOrigin(0.5, 0.08).setInteractive({ useHandCursor: true });
      this.chimeCrystal.on("pointerdown", () => this.callbacks.onChimeClicked("crystal"));
      this.chimeCelestial = this.add.image(0, 0, "chime_celestial").setOrigin(0.5, 0.08).setInteractive({ useHandCursor: true });
      this.chimeCelestial.on("pointerdown", () => this.callbacks.onChimeClicked("celestial"));
      const chimeLabelStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#f5d896",
        backgroundColor: "rgba(22, 12, 7, 0.82)",
        padding: { x: 5, y: 2 }
      };
      this.chimeCrystalLabel = this.add.text(0, 0, "Crystal Chime", chimeLabelStyle).setOrigin(0.5);
      this.chimeCelestialLabel = this.add.text(0, 0, "Astrolabe Chime", chimeLabelStyle).setOrigin(0.5);
      this.barsGfx = this.add.graphics();
      this.arcsGfx = this.add.graphics();
      for (let i = 0; i < 4; i++) {
        const hitZone = this.add.zone(0, 0, 76, 150).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          this.pulseBar(i);
          this.callbacks.onBarClicked(i);
        });
        hitZone.on("pointerover", () => {
          this.hoveredBar = i;
        });
        hitZone.on("pointerout", () => {
          if (this.hoveredBar === i) this.hoveredBar = -1;
        });
        const labelIndex = this.add.text(0, 0, `a${formatSubscript(i + 1)}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          color: "#f6d38b",
          stroke: "#160c06",
          strokeThickness: 3
        }).setOrigin(0.5);
        const labelValue = this.add.text(0, 0, "---", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "14px",
          color: "#fff6e2",
          backgroundColor: "rgba(22, 12, 7, 0.88)",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5);
        this.bars.push({
          index: i,
          x: 0,
          baseY: 0,
          height: 40,
          targetHeight: 60,
          pulse: 0,
          hitZone,
          labelIndex,
          labelValue
        });
      }
      for (let i = 0; i < 3; i++) {
        const txt = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#ffdf9a",
          backgroundColor: "rgba(18, 10, 6, 0.92)",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5);
        this.arcTexts.push(txt);
      }
      this.targetHeaderText = this.add.text(0, 0, "TARGET a\u2085\u2080", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        color: "#ffd98a",
        stroke: "#140a05",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.targetValueText = this.add.text(0, 0, "? Hz", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#ffe8b6",
        backgroundColor: "rgba(18, 10, 6, 0.9)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5);
      this.leapBadgeText = this.add.text(0, 0, "Explicit Leap \u2192", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#f2c879",
        backgroundColor: "rgba(20, 11, 6, 0.85)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5);
      this.cylinderTitleText = this.add.text(0, 0, "Click any glowing bar to pluck its note", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#e6cfa3",
        backgroundColor: "rgba(18, 10, 6, 0.78)",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5);
      this.fxGfx = this.add.graphics();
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
      this.callbacks.onSceneReady();
    }
    setPuzzle(puzzle, solved) {
      this.currentPuzzle = puzzle;
      this.solved = solved;
      this.updateBarTargets();
      this.updateArcTexts();
      this.updateTargetChamberText();
    }
    setInspectLens(lens) {
      this.inspectLens = lens;
      this.updateArcTexts();
    }
    setChimes(chimes) {
      this.chimesState = chimes;
      this.refreshChimeSprites();
    }
    pulseBar(index) {
      if (index >= 0 && index < this.bars.length) {
        this.bars[index].pulse = 1;
        const b = this.bars[index];
        this.spawnRing(b.x, b.baseY - b.height * 0.6, 48 * this.uiScale, 16762460);
        this.spawnSparks(b.x, b.baseY - b.height, 8, 16765557);
      }
    }
    playMelodyAnimation() {
      this.melodyPlayTimer = 1.6;
      this.targetGearSpeed = 1.4;
    }
    triggerSynthesisSuccess() {
      this.solved = true;
      this.celebrateTimer = 2.4;
      this.targetGearSpeed = 2.6;
      this.updateTargetChamberText();
      this.spawnRing(this.targetChamberX, this.targetChamberY, 130 * this.uiScale, 7270556);
      this.spawnRing(this.centerX, this.cylY - 40 * this.uiScale, 160 * this.uiScale, 16764779);
      this.spawnSparks(this.targetChamberX, this.targetChamberY, 28, 16769154);
      this.spawnSparks(this.centerX, this.cylY - 20 * this.uiScale, 20, 8320424);
      this.bars.forEach((b) => {
        b.pulse = 1;
      });
    }
    triggerGearJam() {
      this.jamTimer = 0.85;
      this.gearSpeed = 0;
      this.targetGearSpeed = 0.45;
      this.cameras.main.shake(260, 8e-3);
      this.spawnSparks(this.gearLeftSmall.x, this.gearLeftSmall.y, 18, 16736824);
      this.spawnSparks(this.gearRightSmall.x, this.gearRightSmall.y, 18, 16749378);
      this.spawnRing(this.gearLeftSmall.x, this.gearLeftSmall.y, 70 * this.uiScale, 16732728);
    }
    triggerChimeRingEffect(chimeId) {
      const sprite = chimeId === "crystal" ? this.chimeCrystal : this.chimeCelestial;
      this.spawnRing(sprite.x, sprite.y + 45 * this.uiScale, 85 * this.uiScale, 16770186);
      this.spawnSparks(sprite.x, sprite.y + 45 * this.uiScale, 14, 16773299);
    }
    layoutScene(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.vignetteGfx.clear();
      this.vignetteGfx.fillStyle(1116421, 0.42);
      this.vignetteGfx.fillRect(0, 0, w, h);
      const compact = h < 480;
      const topMargin = compact ? 44 : 60;
      const bottomReserve = compact ? 156 : w < 860 ? 255 : 210;
      const usableH = Math.max(140, h - topMargin - bottomReserve);
      const usableCenterY = topMargin + usableH * 0.54;
      this.uiScale = import_phaser.default.Math.Clamp(Math.min(w / 1180, usableH / 340), 0.55, 1.15);
      this.centerX = w * 0.455;
      this.cylY = usableCenterY + 56 * this.uiScale;
      this.cylWidth = 440 * this.uiScale;
      this.cylinder.setPosition(this.centerX, this.cylY).setScale(0.92 * this.uiScale);
      const leftGearX = this.centerX - 245 * this.uiScale;
      const rightGearX = this.centerX + 245 * this.uiScale;
      this.gearLeftBig.setPosition(leftGearX - 42 * this.uiScale, this.cylY + 12 * this.uiScale).setScale(0.56 * this.uiScale);
      this.gearLeftSmall.setPosition(leftGearX + 36 * this.uiScale, this.cylY - 22 * this.uiScale).setScale(0.32 * this.uiScale);
      this.gearRightBig.setPosition(rightGearX + 42 * this.uiScale, this.cylY + 12 * this.uiScale).setScale(0.56 * this.uiScale);
      this.gearRightSmall.setPosition(rightGearX - 36 * this.uiScale, this.cylY - 22 * this.uiScale).setScale(0.32 * this.uiScale);
      const archTopY = topMargin + 8 * this.uiScale;
      const leftChimeX = Math.max(66 * this.uiScale, w * 0.095);
      const rightChimeX = Math.min(w - 66 * this.uiScale, w * 0.905);
      this.chimeCrystal.setPosition(leftChimeX, archTopY).setScale(0.54 * this.uiScale);
      this.chimeCrystalLabel.setPosition(
        this.chimeCrystal.x,
        this.chimeCrystal.y + 142 * this.uiScale
      );
      this.chimeCelestial.setPosition(rightChimeX, archTopY).setScale(0.44 * this.uiScale);
      this.chimeCelestialLabel.setPosition(
        this.chimeCelestial.x,
        this.chimeCelestial.y + 124 * this.uiScale
      );
      const barSpan = 310 * this.uiScale;
      const startX = this.centerX - barSpan / 2;
      const stepX = barSpan / 3;
      const barBaseY = this.cylY - 38 * this.uiScale;
      this.bars.forEach((bar, i) => {
        bar.x = startX + i * stepX;
        bar.baseY = barBaseY;
        bar.hitZone.setPosition(bar.x, barBaseY - 64 * this.uiScale);
        bar.hitZone.setSize(74 * this.uiScale, 145 * this.uiScale);
        bar.labelIndex.setPosition(bar.x, barBaseY + 16 * this.uiScale);
        bar.labelIndex.setFontSize(`${Math.max(12, Math.round(15 * this.uiScale))}px`);
        bar.labelValue.setFontSize(`${Math.max(11, Math.round(13 * this.uiScale))}px`);
      });
      this.targetChamberX = Math.min(rightChimeX - 140 * this.uiScale, this.centerX + 335 * this.uiScale);
      this.targetChamberY = barBaseY - 58 * this.uiScale;
      this.targetHeaderText.setPosition(this.targetChamberX, this.targetChamberY - 46 * this.uiScale).setFontSize(`${Math.max(12, Math.round(14 * this.uiScale))}px`);
      this.targetValueText.setPosition(this.targetChamberX, this.targetChamberY + 8 * this.uiScale).setFontSize(`${Math.max(14, Math.round(18 * this.uiScale))}px`);
      const lastBarX = this.bars[3]?.x ?? this.centerX + 150 * this.uiScale;
      const leapMidX = (lastBarX + 26 * this.uiScale + (this.targetChamberX - 72 * this.uiScale)) * 0.5;
      this.leapBadgeText.setPosition(leapMidX, this.targetChamberY - 64 * this.uiScale).setFontSize(`${Math.max(10, Math.round(11 * this.uiScale))}px`);
      this.cylinderTitleText.setPosition(this.centerX, this.cylY + 56 * this.uiScale).setFontSize(`${Math.max(10, Math.round(12 * this.uiScale))}px`);
      this.updateBarTargets();
      this.updateArcTexts();
      this.refreshChimeSprites();
    }
    updateBarTargets() {
      if (!this.currentPuzzle || this.bars.length === 0) return;
      const terms = this.currentPuzzle.terms;
      const minVal = Math.min(...terms);
      const maxVal = Math.max(...terms);
      const span = Math.max(1e-6, maxVal - minVal);
      const minH = 38 * this.uiScale;
      const maxH = 122 * this.uiScale;
      terms.forEach((t, i) => {
        const norm = (t - minVal) / span;
        this.bars[i].targetHeight = minH + norm * (maxH - minH);
        this.bars[i].labelValue.setText(`${formatNum(t)}`);
      });
    }
    updateArcTexts() {
      if (!this.currentPuzzle || this.arcTexts.length < 3) return;
      const terms = this.currentPuzzle.terms;
      if (this.inspectLens === "off") {
        this.arcTexts.forEach((t) => t.setVisible(false));
        return;
      }
      const diffs = [terms[1] - terms[0], terms[2] - terms[1], terms[3] - terms[2]];
      const ratios = [
        terms[0] !== 0 ? terms[1] / terms[0] : 0,
        terms[1] !== 0 ? terms[2] / terms[1] : 0,
        terms[2] !== 0 ? terms[3] / terms[2] : 0
      ];
      const diffsConst = Math.abs(diffs[0] - diffs[1]) < 1e-4 && Math.abs(diffs[1] - diffs[2]) < 1e-4;
      const ratiosConst = Math.abs(ratios[0] - ratios[1]) < 1e-4 && Math.abs(ratios[1] - ratios[2]) < 1e-4;
      for (let i = 0; i < 3; i++) {
        const txt = this.arcTexts[i];
        txt.setVisible(true);
        const b1 = this.bars[i];
        const b2 = this.bars[i + 1];
        const midX = (b1.x + b2.x) * 0.5;
        const topY = b1.baseY - Math.max(b1.targetHeight, b2.targetHeight) - 42 * this.uiScale;
        txt.setPosition(midX, topY);
        txt.setFontSize(`${Math.max(11, Math.round(12 * this.uiScale))}px`);
        if (this.inspectLens === "diff") {
          const d = diffs[i];
          const sign = d >= 0 ? "+" : "";
          txt.setText(`${sign}${formatNum(d)}`);
          txt.setColor(diffsConst ? "#7effad" : "#e0a97a");
        } else {
          const r = ratios[i];
          txt.setText(`\xD7${formatNum(r)}`);
          txt.setColor(ratiosConst ? "#76f7eb" : "#e0a97a");
        }
      }
    }
    updateTargetChamberText() {
      if (!this.currentPuzzle) return;
      const sub = formatSubscript(this.currentPuzzle.targetN);
      this.targetHeaderText.setText(`TARGET a${sub}`);
      if (this.solved) {
        this.targetValueText.setText(`${formatNum(this.currentPuzzle.targetValue)} Hz`);
        this.targetValueText.setColor("#7effad");
      } else {
        this.targetValueText.setText(`? Hz`);
        this.targetValueText.setColor("#ffe8b6");
      }
    }
    refreshChimeSprites() {
      const crystal = this.chimesState.find((c) => c.id === "crystal");
      const celestial = this.chimesState.find((c) => c.id === "celestial");
      if (crystal?.unlocked) {
        this.chimeCrystal.setVisible(true).setAlpha(crystal.enabled ? 1 : 0.45);
        this.chimeCrystal.clearTint();
        this.chimeCrystalLabel.setVisible(true).setText(crystal.enabled ? "Crystal: ON" : "Crystal: OFF");
      } else {
        this.chimeCrystal.setVisible(true).setAlpha(0.18).setTint(4863264);
        this.chimeCrystalLabel.setVisible(true).setText("5-Streak Chime");
      }
      if (celestial?.unlocked) {
        this.chimeCelestial.setVisible(true).setAlpha(celestial.enabled ? 1 : 0.45);
        this.chimeCelestial.clearTint();
        this.chimeCelestialLabel.setVisible(true).setText(celestial.enabled ? "Astrolabe: ON" : "Astrolabe: OFF");
      } else {
        this.chimeCelestial.setVisible(true).setAlpha(0.18).setTint(4863264);
        this.chimeCelestialLabel.setVisible(true).setText("10-Streak Chime");
      }
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          size: 2 + Math.random() * 3,
          color
        });
      }
    }
    spawnRing(x, y, maxRadius, color) {
      this.rings.push({
        x,
        y,
        radius: 10,
        maxRadius,
        alpha: 0.9,
        color
      });
    }
    stepSim(dt) {
      this.elapsedSec += dt;
      if (this.celebrateTimer > 0) {
        this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
        if (this.celebrateTimer === 0) this.targetGearSpeed = 0.45;
      } else if (this.melodyPlayTimer > 0) {
        this.melodyPlayTimer = Math.max(0, this.melodyPlayTimer - dt);
        if (this.melodyPlayTimer === 0) this.targetGearSpeed = 0.45;
      }
      if (this.jamTimer > 0) {
        this.jamTimer = Math.max(0, this.jamTimer - dt);
        const jitter = Math.sin(this.elapsedSec * 75) * 0.08;
        this.gearLeftBig.rotation += jitter;
        this.gearLeftSmall.rotation -= jitter * 1.4;
        this.gearRightBig.rotation -= jitter;
        this.gearRightSmall.rotation += jitter * 1.4;
        const flashRed = Math.floor(this.jamTimer * 18) % 2 === 0;
        if (flashRed) {
          this.gearLeftSmall.setTint(16734780);
          this.gearRightSmall.setTint(16734780);
        } else {
          this.gearLeftSmall.clearTint();
          this.gearRightSmall.clearTint();
        }
        if (this.jamTimer === 0) {
          this.gearLeftSmall.clearTint();
          this.gearRightSmall.clearTint();
        }
      } else {
        this.gearSpeed = import_phaser.default.Math.Linear(this.gearSpeed, this.targetGearSpeed, Math.min(1, dt * 4));
        this.gearLeftBig.rotation += this.gearSpeed * dt;
        this.gearLeftSmall.rotation -= this.gearSpeed * 1.65 * dt;
        this.gearRightBig.rotation -= this.gearSpeed * dt;
        this.gearRightSmall.rotation += this.gearSpeed * 1.65 * dt;
      }
      this.chimeCrystal.rotation = Math.sin(this.elapsedSec * 1.4) * 0.04;
      this.chimeCelestial.rotation = Math.sin(this.elapsedSec * 1.1 + 1.2) * 0.045;
      for (const bar of this.bars) {
        bar.height = import_phaser.default.Math.Linear(bar.height, bar.targetHeight, Math.min(1, dt * 8));
        if (bar.pulse > 0) {
          bar.pulse = Math.max(0, bar.pulse - dt * 2.2);
        }
        bar.labelValue.setPosition(bar.x, bar.baseY - bar.height - 16 * this.uiScale);
      }
      const w = this.scale.width;
      const h = this.scale.height;
      for (const d of this.dustMotes) {
        d.x += (d.vx + Math.sin(this.elapsedSec + d.phase) * 6) * dt;
        d.y += d.vy * dt;
        if (d.y < -10) {
          d.y = h + 10;
          d.x = Math.random() * w;
        }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        if (p.life >= p.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.radius = import_phaser.default.Math.Linear(r.radius, r.maxRadius, Math.min(1, dt * 5));
        r.alpha -= dt * 1.3;
        if (r.alpha <= 0.02) {
          this.rings.splice(i, 1);
        }
      }
      this.redrawGraphics();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSim(dt);
    }
    redrawGraphics() {
      const s = this.uiScale;
      this.chassisGfx.clear();
      const cradleW = 540 * s;
      const cradleH = 38 * s;
      this.chassisGfx.fillStyle(2627084, 0.94);
      this.chassisGfx.fillRoundedRect(
        this.centerX - cradleW / 2,
        this.cylY + 28 * s,
        cradleW,
        cradleH,
        10 * s
      );
      this.chassisGfx.lineStyle(2.5 * s, 13867843, 0.9);
      this.chassisGfx.strokeRoundedRect(
        this.centerX - cradleW / 2,
        this.cylY + 28 * s,
        cradleW,
        cradleH,
        10 * s
      );
      const boxW = 136 * s;
      const boxH = 128 * s;
      const chamberColor = this.solved ? 1456164 : 2233099;
      const chamberBorder = this.solved ? 7270556 : 13867843;
      this.chassisGfx.fillStyle(chamberColor, 0.92);
      this.chassisGfx.fillRoundedRect(
        this.targetChamberX - boxW / 2,
        this.targetChamberY - boxH / 2,
        boxW,
        boxH,
        14 * s
      );
      this.chassisGfx.lineStyle(2.5 * s, chamberBorder, 0.95);
      this.chassisGfx.strokeRoundedRect(
        this.targetChamberX - boxW / 2,
        this.targetChamberY - boxH / 2,
        boxW,
        boxH,
        14 * s
      );
      const glowPulse = 0.25 + 0.12 * Math.sin(this.elapsedSec * 3);
      this.chassisGfx.fillStyle(this.solved ? 7270556 : 16758861, glowPulse);
      this.chassisGfx.fillCircle(this.targetChamberX, this.targetChamberY + 4 * s, 38 * s);
      if (this.bars.length === 4) {
        const b4 = this.bars[3];
        const startX = b4.x + 24 * s;
        const startY = b4.baseY - b4.height * 0.65;
        const endX = this.targetChamberX - boxW / 2 - 4 * s;
        const endY = this.targetChamberY;
        this.chassisGfx.lineStyle(2 * s, this.solved ? 7270556 : 15911033, 0.75);
        const segs = 10;
        for (let k = 0; k < segs; k += 2) {
          const t0 = k / segs;
          const t1 = Math.min(1, (k + 1) / segs);
          const x0 = import_phaser.default.Math.Linear(startX, endX, t0);
          const y0 = import_phaser.default.Math.Linear(startY, endY, t0) - Math.sin(t0 * Math.PI) * 26 * s;
          const x1 = import_phaser.default.Math.Linear(startX, endX, t1);
          const y1 = import_phaser.default.Math.Linear(startY, endY, t1) - Math.sin(t1 * Math.PI) * 26 * s;
          this.chassisGfx.beginPath();
          this.chassisGfx.moveTo(x0, y0);
          this.chassisGfx.lineTo(x1, y1);
          this.chassisGfx.strokePath();
        }
      }
      this.barsGfx.clear();
      const barW = 34 * s;
      for (const bar of this.bars) {
        const isHovered = this.hoveredBar === bar.index;
        const glowExtra = bar.pulse * 0.55 + (isHovered ? 0.25 : 0);
        this.barsGfx.fillStyle(1444871, 0.85);
        this.barsGfx.fillRoundedRect(
          bar.x - barW / 2 - 3 * s,
          bar.baseY - bar.height - 4 * s,
          barW + 6 * s,
          bar.height + 6 * s,
          8 * s
        );
        const fillColor = this.solved ? 7794853 : bar.pulse > 0.2 ? 16770191 : 16757575;
        this.barsGfx.fillStyle(fillColor, Math.min(1, 0.78 + glowExtra));
        this.barsGfx.fillRoundedRect(
          bar.x - barW / 2,
          bar.baseY - bar.height,
          barW,
          bar.height,
          6 * s
        );
        this.barsGfx.fillStyle(16775132, 0.42);
        this.barsGfx.fillRoundedRect(
          bar.x - barW / 2 + 4 * s,
          bar.baseY - bar.height + 4 * s,
          5 * s,
          Math.max(8, bar.height - 8 * s),
          3 * s
        );
        this.barsGfx.lineStyle(2 * s, isHovered ? 16771235 : 13867843, 0.95);
        this.barsGfx.strokeRoundedRect(
          bar.x - barW / 2 - 3 * s,
          bar.baseY - bar.height - 4 * s,
          barW + 6 * s,
          bar.height + 6 * s,
          8 * s
        );
        this.barsGfx.fillStyle(13143346, 1);
        this.barsGfx.fillRoundedRect(
          bar.x - barW / 2 - 6 * s,
          bar.baseY - 4 * s,
          barW + 12 * s,
          8 * s,
          3 * s
        );
      }
      this.arcsGfx.clear();
      if (this.currentPuzzle && this.inspectLens !== "off" && this.bars.length === 4) {
        const terms = this.currentPuzzle.terms;
        const diffs = [terms[1] - terms[0], terms[2] - terms[1], terms[3] - terms[2]];
        const ratios = [
          terms[0] !== 0 ? terms[1] / terms[0] : 0,
          terms[1] !== 0 ? terms[2] / terms[1] : 0,
          terms[2] !== 0 ? terms[3] / terms[2] : 0
        ];
        const diffsConst = Math.abs(diffs[0] - diffs[1]) < 1e-4 && Math.abs(diffs[1] - diffs[2]) < 1e-4;
        const ratiosConst = Math.abs(ratios[0] - ratios[1]) < 1e-4 && Math.abs(ratios[1] - ratios[2]) < 1e-4;
        for (let i = 0; i < 3; i++) {
          const b1 = this.bars[i];
          const b2 = this.bars[i + 1];
          const midX = (b1.x + b2.x) * 0.5;
          const arcTopY = b1.baseY - Math.max(b1.targetHeight, b2.targetHeight) - 36 * s;
          if (this.inspectLens === "diff") {
            const color = diffsConst ? 7270556 : 13930068;
            this.arcsGfx.lineStyle(2.2 * s, color, diffsConst ? 0.92 : 0.65);
            this.arcsGfx.beginPath();
            this.arcsGfx.moveTo(b1.x, b1.baseY - b1.height - 6 * s);
            this.arcsGfx.lineTo(b1.x, arcTopY + 12 * s);
            this.arcsGfx.lineTo(b2.x, arcTopY + 12 * s);
            this.arcsGfx.lineTo(b2.x, b2.baseY - b2.height - 6 * s);
            this.arcsGfx.strokePath();
          } else {
            const color = ratiosConst ? 5825493 : 13930068;
            const ringY = arcTopY + 14 * s;
            this.arcsGfx.lineStyle(2 * s, color, ratiosConst ? 0.92 : 0.6);
            const rot = this.elapsedSec * (ratiosConst ? 1.8 : 0.5) + i;
            for (let ring = 0; ring < 2; ring++) {
              const rad = (13 + ring * 8) * s;
              this.arcsGfx.beginPath();
              this.arcsGfx.arc(midX, ringY, rad, rot + ring * 1.4, rot + ring * 1.4 + Math.PI * 1.35);
              this.arcsGfx.strokePath();
            }
          }
        }
      }
      this.fxGfx.clear();
      for (const d of this.dustMotes) {
        const a = 0.16 + 0.12 * Math.sin(this.elapsedSec * 1.5 + d.phase);
        this.fxGfx.fillStyle(16768928, a);
        this.fxGfx.fillCircle(d.x, d.y, d.r);
      }
      for (const r of this.rings) {
        this.fxGfx.lineStyle(3 * s, r.color, Math.max(0, r.alpha));
        this.fxGfx.strokeCircle(r.x, r.y, r.radius);
      }
      for (const p of this.sparks) {
        const a = 1 - p.life / p.maxLife;
        this.fxGfx.fillStyle(p.color, a);
        this.fxGfx.fillCircle(p.x, p.y, p.size * a);
      }
    }
  };

  // src/hud.ts
  var LoomHud = class {
    callbacks;
    titleOverlay;
    hudLayer;
    btnStart;
    hudStage;
    hudScore;
    hudStreakDots;
    hudStreakNum;
    btnChimes;
    btnMute;
    feedbackBanner;
    btnModeArith;
    btnModeGeom;
    btnPlayMelody;
    btnLensDiff;
    btnLensRatio;
    valA1;
    tilesA1;
    labelStep;
    valStep;
    tilesStep;
    eqFormula;
    eqResult;
    btnSynthesize;
    currentA1 = 0;
    currentStep = 0;
    currentKind = "arithmetic";
    currentStepInc = 1;
    isSolved = false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudLayer = document.getElementById("hud-layer");
      this.btnStart = document.getElementById("btn-start");
      this.hudStage = document.getElementById("hud-stage");
      this.hudScore = document.getElementById("hud-score");
      this.hudStreakDots = document.getElementById("hud-streak-dots");
      this.hudStreakNum = document.getElementById("hud-streak-num");
      this.btnChimes = document.getElementById("btn-chimes");
      this.btnMute = document.getElementById("btn-mute");
      this.feedbackBanner = document.getElementById("feedback-banner");
      this.btnModeArith = document.getElementById("btn-mode-arith");
      this.btnModeGeom = document.getElementById("btn-mode-geom");
      this.btnPlayMelody = document.getElementById("btn-play-melody");
      this.btnLensDiff = document.getElementById("btn-lens-diff");
      this.btnLensRatio = document.getElementById("btn-lens-ratio");
      this.valA1 = document.getElementById("val-a1");
      this.tilesA1 = document.getElementById("tiles-a1");
      this.labelStep = document.getElementById("label-step");
      this.valStep = document.getElementById("val-step");
      this.tilesStep = document.getElementById("tiles-step");
      this.eqFormula = document.getElementById("eq-formula");
      this.eqResult = document.getElementById("eq-result");
      this.btnSynthesize = document.getElementById("btn-synthesize");
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.callbacks.onStart();
        }
      });
      this.btnModeArith.addEventListener("click", () => this.callbacks.onModeChange("arithmetic"));
      this.btnModeGeom.addEventListener("click", () => this.callbacks.onModeChange("geometric"));
      this.btnPlayMelody.addEventListener("click", () => this.callbacks.onPlayMelody());
      this.btnLensDiff.addEventListener("click", () => this.callbacks.onLensChange("diff"));
      this.btnLensRatio.addEventListener("click", () => this.callbacks.onLensChange("ratio"));
      document.getElementById("btn-a1-dec").addEventListener("click", () => {
        this.callbacks.onA1Change(this.currentA1 - 1);
      });
      document.getElementById("btn-a1-inc").addEventListener("click", () => {
        this.callbacks.onA1Change(this.currentA1 + 1);
      });
      document.getElementById("btn-step-dec").addEventListener("click", () => {
        const next = Math.round((this.currentStep - this.currentStepInc) * 100) / 100;
        this.callbacks.onStepChange(next);
      });
      document.getElementById("btn-step-inc").addEventListener("click", () => {
        const next = Math.round((this.currentStep + this.currentStepInc) * 100) / 100;
        this.callbacks.onStepChange(next);
      });
      this.btnSynthesize.addEventListener("click", () => {
        if (this.isSolved) {
          this.callbacks.onNextPuzzle();
        } else {
          this.callbacks.onSynthesize();
        }
      });
      this.btnChimes.addEventListener("click", () => this.callbacks.onToggleChimes());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
    }
    setStartReady(ready) {
      this.btnStart.disabled = !ready;
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudLayer.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
    }
    updateStats(stage, title, score, streak, chimes, muted) {
      this.hudStage.textContent = `${stage} \xB7 ${title}`;
      this.hudScore.textContent = String(score);
      this.hudStreakNum.textContent = String(streak);
      const dots = this.hudStreakDots.querySelectorAll(".streak-dot");
      const filledCount = streak > 0 && streak % 5 === 0 ? 5 : streak % 5;
      dots.forEach((dot, idx) => {
        dot.classList.toggle("filled", idx < filledCount);
      });
      const unlockedCount = chimes.filter((c) => c.unlocked).length;
      const anyEnabled = chimes.some((c) => c.unlocked && c.enabled);
      this.btnChimes.textContent = unlockedCount > 0 ? `Chimes: ${unlockedCount}/${chimes.length} (${anyEnabled ? "On" : "Off"})` : `Chimes: 0/${chimes.length}`;
      this.btnChimes.classList.toggle("active", anyEnabled);
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    updateFormulaControls(puzzle, kind, a1, step, lens, solved) {
      this.currentKind = kind;
      this.currentA1 = a1;
      this.currentStep = step;
      this.currentStepInc = kind === "geometric" ? 0.5 : 1;
      this.isSolved = solved;
      this.btnModeArith.classList.toggle("selected-arith", kind === "arithmetic");
      this.btnModeGeom.classList.toggle("selected-geom", kind === "geometric");
      this.btnLensDiff.classList.toggle("active", lens === "diff");
      this.btnLensRatio.classList.toggle("teal-active", lens === "ratio");
      this.valA1.textContent = formatNum(a1);
      this.labelStep.textContent = kind === "arithmetic" ? "Common Difference (d)" : "Common Ratio (r)";
      this.valStep.textContent = formatNum(step);
      this.renderTiles(this.tilesA1, puzzle.a1Choices, a1, (v) => this.callbacks.onA1Change(v));
      this.renderTiles(
        this.tilesStep,
        puzzle.stepChoices,
        step,
        (v) => this.callbacks.onStepChange(v)
      );
      const sub = formatSubscript(puzzle.targetN);
      this.eqFormula.textContent = formatFormulaString(kind, a1, step, puzzle.targetN);
      const previewVal = evaluateTerm(kind, a1, step, puzzle.targetN);
      this.eqResult.textContent = `\u2192 ${formatNum(previewVal)} ${puzzle.unit}`;
      if (solved) {
        this.btnSynthesize.textContent = "Next Cylinder \u2192";
        this.btnSynthesize.classList.add("next-stage");
      } else {
        this.btnSynthesize.textContent = `Synthesize a${sub}`;
        this.btnSynthesize.classList.remove("next-stage");
      }
    }
    renderTiles(container, values, selected, onPick) {
      container.innerHTML = "";
      for (const v of values) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "brass-tile";
        if (Math.abs(v - selected) < 1e-4) {
          btn.classList.add("active");
        }
        btn.textContent = formatNum(v);
        btn.addEventListener("click", () => onPick(v));
        container.appendChild(btn);
      }
    }
    setFeedback(message, variant) {
      this.feedbackBanner.textContent = message;
      this.feedbackBanner.className = `feedback-banner ${variant === "neutral" ? "" : variant}`;
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    solvedCount: 0,
    unlockedChimeIds: []
  };
  var BrassSequenceLoomApp = class {
    phaserGame;
    scene;
    hud;
    audio = new LoomAudio();
    screen = "title";
    stage = 1;
    score = 0;
    streak = 0;
    bestStreak = 0;
    jams = 0;
    solvedCount = 0;
    highScore = 0;
    puzzle = getPuzzleForStage(1);
    selectedKind = "arithmetic";
    selectedA1 = 120;
    selectedStep = 10;
    inspectLens = "diff";
    solved = false;
    sceneReady = false;
    melodyTimers = [];
    chimes = [
      {
        id: "crystal",
        name: "Amber Crystal Chime",
        unlockStreak: 5,
        unlocked: false,
        enabled: true
      },
      {
        id: "celestial",
        name: "Celestial Astrolabe Chime",
        unlockStreak: 10,
        unlocked: false,
        enabled: true
      }
    ];
    async boot() {
      await document.fonts.ready.catch(() => {
      });
      this.hud = new LoomHud({
        onStart: () => this.startGame(),
        onModeChange: (kind) => this.setMode(kind),
        onA1Change: (val) => this.setA1(val),
        onStepChange: (val) => this.setStep(val),
        onPlayMelody: () => this.playFourNotePreview(),
        onLensChange: (lens) => this.toggleLens(lens),
        onSynthesize: () => this.submitFormula(),
        onNextPuzzle: () => this.nextPuzzle(),
        onToggleChimes: () => this.toggleAllChimes(),
        onToggleMute: () => this.toggleMute()
      });
      this.hud.setStartReady(false);
      this.hud.showTitle();
      const [saved] = await Promise.all([
        loadState("brass_sequence_loom_v1", DEFAULT_SAVE),
        this.audio.initAndLoad()
      ]);
      this.hydrateSave(saved);
      this.scene = new LoomScene({
        onBarClicked: (idx) => this.playSingleBarNote(idx),
        onChimeClicked: (id) => this.handleChimeClick(id),
        onSceneReady: () => this.onSceneReady()
      });
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#130b07",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          antialias: true
        },
        scene: [this.scene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "Enter") {
          e.preventDefault();
          if (this.solved) this.nextPuzzle();
          else this.submitFormula();
        } else if (e.key === " ") {
          e.preventDefault();
          this.playFourNotePreview();
        }
      });
      registerAutoSave(() => ({ brass_sequence_loom_v1: this.buildSaveData() }), {
        intervalMs: 12e3
      });
      this.registerWindowHandle();
    }
    hydrateSave(raw) {
      if (!raw || typeof raw !== "object") return;
      this.highScore = Number.isFinite(raw.highScore) ? raw.highScore : 0;
      this.bestStreak = Number.isFinite(raw.bestStreak) ? raw.bestStreak : 0;
      this.solvedCount = Number.isFinite(raw.solvedCount) ? raw.solvedCount : 0;
      const ids = Array.isArray(raw.unlockedChimeIds) ? raw.unlockedChimeIds : [];
      for (const chime of this.chimes) {
        if (ids.includes(chime.id)) {
          chime.unlocked = true;
          chime.enabled = true;
        }
      }
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.score),
        bestStreak: Math.max(this.bestStreak, this.streak),
        solvedCount: this.solvedCount,
        unlockedChimeIds: this.chimes.filter((c) => c.unlocked).map((c) => c.id)
      };
    }
    persistSave() {
      saveState("brass_sequence_loom_v1", this.buildSaveData()).catch(() => {
      });
    }
    onSceneReady() {
      this.sceneReady = true;
      this.hud.setStartReady(true);
      this.loadStage(1, false);
    }
    startGame() {
      if (!this.sceneReady) return;
      this.audio.unlock();
      this.audio.playGearClick(1.2);
      this.screen = "playing";
      this.hud.showGameplay();
      this.syncUI();
      this.playFourNotePreview();
    }
    loadStage(stageNum, autoPlayPreview = true) {
      this.clearMelodyTimers();
      this.stage = stageNum;
      this.puzzle = getPuzzleForStage(stageNum);
      const guess = getInitialGuess(this.puzzle);
      this.selectedKind = guess.kind;
      this.selectedA1 = guess.a1;
      this.selectedStep = guess.step;
      this.solved = false;
      this.scene.setPuzzle(this.puzzle, false);
      this.scene.setInspectLens(this.inspectLens);
      this.scene.setChimes(this.chimes);
      this.hud.setFeedback(
        `Inspect a\u2081\u2013a\u2084 to find constant +d or \xD7r, then assemble the explicit rule for a${formatSubscript(this.puzzle.targetN)}.`,
        "neutral"
      );
      this.syncUI();
      if (autoPlayPreview && this.screen === "playing") {
        this.playFourNotePreview();
      }
    }
    syncUI() {
      this.hud.updateStats(
        this.stage,
        this.puzzle.title,
        this.score,
        this.streak,
        this.chimes,
        this.audio.isMuted()
      );
      this.hud.updateFormulaControls(
        this.puzzle,
        this.selectedKind,
        this.selectedA1,
        this.selectedStep,
        this.inspectLens,
        this.solved
      );
    }
    getActiveChimeFlags() {
      const crystal = this.chimes.find((c) => c.id === "crystal");
      const celestial = this.chimes.find((c) => c.id === "celestial");
      return {
        crystal: Boolean(crystal?.unlocked && crystal.enabled),
        celestial: Boolean(celestial?.unlocked && celestial.enabled)
      };
    }
    setMode(kind) {
      if (this.solved) return;
      this.audio.unlock();
      this.audio.playGearClick(kind === "arithmetic" ? 1 : 1.25);
      this.selectedKind = kind;
      this.inspectLens = kind === "arithmetic" ? "diff" : "ratio";
      this.scene.setInspectLens(this.inspectLens);
      this.syncUI();
    }
    setA1(val) {
      if (this.solved) return;
      this.audio.unlock();
      this.audio.playGearClick(0.95);
      this.selectedA1 = Math.round(val * 100) / 100;
      this.syncUI();
    }
    setStep(val) {
      if (this.solved) return;
      this.audio.unlock();
      this.audio.playGearClick(1.1);
      this.selectedStep = Math.round(val * 100) / 100;
      this.syncUI();
    }
    toggleLens(lens) {
      this.audio.unlock();
      this.audio.playGearClick(1.3);
      this.inspectLens = this.inspectLens === lens ? "off" : lens;
      this.scene.setInspectLens(this.inspectLens);
      this.syncUI();
    }
    clearMelodyTimers() {
      for (const id of this.melodyTimers) {
        window.clearTimeout(id);
      }
      this.melodyTimers = [];
    }
    playFourNotePreview() {
      this.audio.unlock();
      this.clearMelodyTimers();
      const terms = this.puzzle.terms;
      const minT = Math.min(...terms);
      const maxT = Math.max(...terms);
      const chimes = this.getActiveChimeFlags();
      this.scene.playMelodyAnimation();
      terms.forEach((term, idx) => {
        const id = window.setTimeout(() => {
          this.scene.pulseBar(idx);
          this.audio.playMusicBoxNote(term, minT, maxT, 0, chimes);
        }, idx * 320);
        this.melodyTimers.push(id);
      });
    }
    playSingleBarNote(index) {
      this.audio.unlock();
      const terms = this.puzzle.terms;
      const minT = Math.min(...terms);
      const maxT = Math.max(...terms);
      this.audio.playMusicBoxNote(terms[index], minT, maxT, 0, this.getActiveChimeFlags());
    }
    handleChimeClick(chimeId) {
      this.audio.unlock();
      const chime = this.chimes.find((c) => c.id === chimeId);
      if (!chime) return;
      if (!chime.unlocked) {
        this.audio.playGearClick(0.7);
        this.hud.setFeedback(
          `Complete ${chime.unlockStreak} sequences in a row without a gear jam to unlock the ${chime.name}!`,
          "neutral"
        );
        return;
      }
      chime.enabled = !chime.enabled;
      this.scene.setChimes(this.chimes);
      if (chime.enabled) {
        this.audio.playDecorativeChimeRing(chimeId);
        this.scene.triggerChimeRingEffect(chimeId);
      } else {
        this.audio.playGearClick(0.85);
      }
      this.syncUI();
    }
    toggleAllChimes() {
      this.audio.unlock();
      const unlocked = this.chimes.filter((c) => c.unlocked);
      if (unlocked.length === 0) {
        this.audio.playGearClick(0.75);
        this.hud.setFeedback(
          "Finish 5 sequences without a jam to unlock your first rare decorative chime!",
          "neutral"
        );
        return;
      }
      const anyOn = unlocked.some((c) => c.enabled);
      unlocked.forEach((c) => {
        c.enabled = !anyOn;
      });
      this.scene.setChimes(this.chimes);
      if (!anyOn) {
        this.audio.playDecorativeChimeRing(unlocked[0].id);
        this.scene.triggerChimeRingEffect(unlocked[0].id);
      } else {
        this.audio.playGearClick(0.85);
      }
      this.syncUI();
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      this.syncUI();
    }
    setFormula(kind, a1, step) {
      this.selectedKind = kind;
      this.selectedA1 = a1;
      this.selectedStep = step;
      this.syncUI();
    }
    submitFormula() {
      if (this.screen !== "playing" || this.solved) return;
      this.audio.unlock();
      const kindOk = this.selectedKind === this.puzzle.kind;
      const a1Ok = Math.abs(this.selectedA1 - this.puzzle.a1) < 1e-4;
      const stepOk = Math.abs(this.selectedStep - this.puzzle.step) < 1e-4;
      if (kindOk && a1Ok && stepOk) {
        this.solved = true;
        this.streak += 1;
        this.solvedCount += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        const pts = 100 + Math.min(100, (this.streak - 1) * 20);
        this.score += pts;
        this.highScore = Math.max(this.highScore, this.score);
        let unlockedNow = null;
        for (const chime of this.chimes) {
          if (!chime.unlocked && this.streak >= chime.unlockStreak) {
            chime.unlocked = true;
            chime.enabled = true;
            unlockedNow = chime;
          }
        }
        this.scene.setChimes(this.chimes);
        this.scene.triggerSynthesisSuccess();
        this.audio.playSynthesisSuccess(this.getActiveChimeFlags());
        const sub = formatSubscript(this.puzzle.targetN);
        if (unlockedNow) {
          this.audio.playDecorativeChimeRing(unlockedNow.id);
          this.scene.triggerChimeRingEffect(unlockedNow.id);
          this.hud.setFeedback(
            `RARE CHIME UNLOCKED: ${unlockedNow.name}! Synthesized a${sub} = ${formatNum(this.puzzle.targetValue)} Hz (+${pts} pts).`,
            "chime"
          );
        } else {
          this.hud.setFeedback(
            `Harmonic Synthesis! Exact rule jumped straight to a${sub} = ${formatNum(this.puzzle.targetValue)} Hz (+${pts} pts).`,
            "success"
          );
        }
        this.persistSave();
        this.syncUI();
      } else {
        this.jams += 1;
        this.streak = 0;
        this.scene.triggerGearJam();
        this.audio.playGearJam();
        const produced = [1, 2, 3, 4].map(
          (n) => formatNum(evaluateTerm(this.selectedKind, this.selectedA1, this.selectedStep, n))
        );
        let hint = "";
        if (!kindOk) {
          hint = this.puzzle.kind === "arithmetic" ? "Gear Jam! Check Inspect +d: the differences between consecutive terms are constant (Arithmetic)." : "Gear Jam! Check Inspect \xD7r: the ratios between consecutive terms are constant (Geometric).";
        } else if (!a1Ok) {
          hint = `Gear Jam! Your rule starts at a\u2081 = ${formatNum(this.selectedA1)}, but the cylinder's first term is ${formatNum(this.puzzle.a1)}.`;
        } else {
          const paramName = this.puzzle.kind === "arithmetic" ? "d" : "r";
          hint = `Gear Jam! Your rule plays [${produced.join(", ")}]. Adjust ${paramName} to match [${this.puzzle.terms.map(formatNum).join(", ")}].`;
        }
        this.hud.setFeedback(hint, "jam");
        this.syncUI();
      }
    }
    nextPuzzle() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      this.audio.playGearClick(1.2);
      this.loadStage(this.stage + 1, true);
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        stage: this.stage,
        streak: this.streak,
        bestStreak: this.bestStreak,
        jams: this.jams,
        solved: this.solved,
        inspectLens: this.inspectLens,
        selectedKind: this.selectedKind,
        selectedA1: this.selectedA1,
        selectedStep: this.selectedStep,
        unlockedChimes: this.chimes.filter((c) => c.unlocked).map((c) => c.id),
        puzzle: {
          title: this.puzzle.title,
          kind: this.puzzle.kind,
          terms: [...this.puzzle.terms],
          targetN: this.puzzle.targetN,
          targetValue: this.puzzle.targetValue
        },
        player: {
          x: Math.round(this.phaserGame?.scale?.width * 0.5 || 640),
          y: Math.round(this.phaserGame?.scale?.height * 0.5 || 360),
          composerLevel: this.stage
        }
      };
    }
    registerWindowHandle() {
      const app2 = this;
      window.game = {
        get state() {
          return app2.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app2.scene?.stepSim(dt);
          }
        },
        pause() {
          app2.phaserGame?.scene?.pause("LoomScene");
        },
        resume() {
          app2.phaserGame?.scene?.resume("LoomScene");
        },
        startGame() {
          app2.startGame();
        },
        submitFormula() {
          app2.submitFormula();
        },
        nextPuzzle() {
          app2.nextPuzzle();
        },
        setFormula(kind, a1, step) {
          app2.setFormula(kind, a1, step);
        }
      };
    }
  };
  var app = new BrassSequenceLoomApp();
  app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWUzUWxsaC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NlcXVlbmNlcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvTG9vbVNjZW5lLnRzIiwgIi4uL3NyYy9odWQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHtcbiAgQ2hpbWVVbmxvY2ssXG4gIEdhbWVTY3JlZW4sXG4gIEluc3BlY3RMZW5zLFxuICBMb29tU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG4gIFNlcXVlbmNlS2luZCxcbiAgU2VxdWVuY2VQdXp6bGUsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgZXZhbHVhdGVUZXJtLFxuICBmb3JtYXROdW0sXG4gIGZvcm1hdFN1YnNjcmlwdCxcbiAgZ2V0SW5pdGlhbEd1ZXNzLFxuICBnZXRQdXp6bGVGb3JTdGFnZSxcbn0gZnJvbSAnLi9zZXF1ZW5jZXMnO1xuaW1wb3J0IHsgTG9vbUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMb29tU2NlbmUgfSBmcm9tICcuL0xvb21TY2VuZSc7XG5pbXBvcnQgeyBMb29tSHVkIH0gZnJvbSAnLi9odWQnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIHNvbHZlZENvdW50OiAwLFxuICB1bmxvY2tlZENoaW1lSWRzOiBbXSxcbn07XG5cbmNsYXNzIEJyYXNzU2VxdWVuY2VMb29tQXBwIHtcbiAgcHJpdmF0ZSBwaGFzZXJHYW1lITogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmUhOiBMb29tU2NlbmU7XG4gIHByaXZhdGUgaHVkITogTG9vbUh1ZDtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBMb29tQXVkaW8oKTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc3RhZ2UgPSAxO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIGphbXMgPSAwO1xuICBwcml2YXRlIHNvbHZlZENvdW50ID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuXG4gIHByaXZhdGUgcHV6emxlOiBTZXF1ZW5jZVB1enpsZSA9IGdldFB1enpsZUZvclN0YWdlKDEpO1xuICBwcml2YXRlIHNlbGVjdGVkS2luZDogU2VxdWVuY2VLaW5kID0gJ2FyaXRobWV0aWMnO1xuICBwcml2YXRlIHNlbGVjdGVkQTEgPSAxMjA7XG4gIHByaXZhdGUgc2VsZWN0ZWRTdGVwID0gMTA7XG4gIHByaXZhdGUgaW5zcGVjdExlbnM6IEluc3BlY3RMZW5zID0gJ2RpZmYnO1xuICBwcml2YXRlIHNvbHZlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjZW5lUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtZWxvZHlUaW1lcnM6IG51bWJlcltdID0gW107XG5cbiAgcHJpdmF0ZSBjaGltZXM6IENoaW1lVW5sb2NrW10gPSBbXG4gICAge1xuICAgICAgaWQ6ICdjcnlzdGFsJyxcbiAgICAgIG5hbWU6ICdBbWJlciBDcnlzdGFsIENoaW1lJyxcbiAgICAgIHVubG9ja1N0cmVhazogNSxcbiAgICAgIHVubG9ja2VkOiBmYWxzZSxcbiAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2NlbGVzdGlhbCcsXG4gICAgICBuYW1lOiAnQ2VsZXN0aWFsIEFzdHJvbGFiZSBDaGltZScsXG4gICAgICB1bmxvY2tTdHJlYWs6IDEwLFxuICAgICAgdW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgZW5hYmxlZDogdHJ1ZSxcbiAgICB9LFxuICBdO1xuXG4gIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4ge30pO1xuXG4gICAgdGhpcy5odWQgPSBuZXcgTG9vbUh1ZCh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25Nb2RlQ2hhbmdlOiAoa2luZCkgPT4gdGhpcy5zZXRNb2RlKGtpbmQpLFxuICAgICAgb25BMUNoYW5nZTogKHZhbCkgPT4gdGhpcy5zZXRBMSh2YWwpLFxuICAgICAgb25TdGVwQ2hhbmdlOiAodmFsKSA9PiB0aGlzLnNldFN0ZXAodmFsKSxcbiAgICAgIG9uUGxheU1lbG9keTogKCkgPT4gdGhpcy5wbGF5Rm91ck5vdGVQcmV2aWV3KCksXG4gICAgICBvbkxlbnNDaGFuZ2U6IChsZW5zKSA9PiB0aGlzLnRvZ2dsZUxlbnMobGVucyksXG4gICAgICBvblN5bnRoZXNpemU6ICgpID0+IHRoaXMuc3VibWl0Rm9ybXVsYSgpLFxuICAgICAgb25OZXh0UHV6emxlOiAoKSA9PiB0aGlzLm5leHRQdXp6bGUoKSxcbiAgICAgIG9uVG9nZ2xlQ2hpbWVzOiAoKSA9PiB0aGlzLnRvZ2dsZUFsbENoaW1lcygpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZC5zZXRTdGFydFJlYWR5KGZhbHNlKTtcbiAgICB0aGlzLmh1ZC5zaG93VGl0bGUoKTtcblxuICAgIC8vIExvYWQgc2F2ZWQgcHJvZ3Jlc3MgJiBCR00gaW4gcGFyYWxsZWxcbiAgICBjb25zdCBbc2F2ZWRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZFN0YXRlPFNhdmVEYXRhPignYnJhc3Nfc2VxdWVuY2VfbG9vbV92MScsIERFRkFVTFRfU0FWRSksXG4gICAgICB0aGlzLmF1ZGlvLmluaXRBbmRMb2FkKCksXG4gICAgXSk7XG4gICAgdGhpcy5oeWRyYXRlU2F2ZShzYXZlZCk7XG5cbiAgICAvLyBJbml0aWFsaXplIFBoYXNlciA0IHNjZW5lXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBMb29tU2NlbmUoe1xuICAgICAgb25CYXJDbGlja2VkOiAoaWR4KSA9PiB0aGlzLnBsYXlTaW5nbGVCYXJOb3RlKGlkeCksXG4gICAgICBvbkNoaW1lQ2xpY2tlZDogKGlkKSA9PiB0aGlzLmhhbmRsZUNoaW1lQ2xpY2soaWQpLFxuICAgICAgb25TY2VuZVJlYWR5OiAoKSA9PiB0aGlzLm9uU2NlbmVSZWFkeSgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTMwYjA3JyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5zY2VuZV0sXG4gICAgfSk7XG5cbiAgICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgICB0aGlzLnBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoRW50ZXIgdG8gc3ludGhlc2l6ZSAvIGFkdmFuY2UsIFNwYWNlIHRvIHBsYXkgcHJldmlldylcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLnNvbHZlZCkgdGhpcy5uZXh0UHV6emxlKCk7XG4gICAgICAgIGVsc2UgdGhpcy5zdWJtaXRGb3JtdWxhKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnBsYXlGb3VyTm90ZVByZXZpZXcoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlZ2lzdGVyIGF1dG8tc2F2ZVxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgYnJhc3Nfc2VxdWVuY2VfbG9vbV92MTogdGhpcy5idWlsZFNhdmVEYXRhKCkgfSksIHtcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoeWRyYXRlU2F2ZShyYXc6IFNhdmVEYXRhIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm47XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyByYXcuaGlnaFNjb3JlIDogMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTdHJlYWspID8gcmF3LmJlc3RTdHJlYWsgOiAwO1xuICAgIHRoaXMuc29sdmVkQ291bnQgPSBOdW1iZXIuaXNGaW5pdGUocmF3LnNvbHZlZENvdW50KSA/IHJhdy5zb2x2ZWRDb3VudCA6IDA7XG4gICAgY29uc3QgaWRzID0gQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRDaGltZUlkcykgPyByYXcudW5sb2NrZWRDaGltZUlkcyA6IFtdO1xuICAgIGZvciAoY29uc3QgY2hpbWUgb2YgdGhpcy5jaGltZXMpIHtcbiAgICAgIGlmIChpZHMuaW5jbHVkZXMoY2hpbWUuaWQpKSB7XG4gICAgICAgIGNoaW1lLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgY2hpbWUuZW5hYmxlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNhdmVEYXRhKCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayksXG4gICAgICBzb2x2ZWRDb3VudDogdGhpcy5zb2x2ZWRDb3VudCxcbiAgICAgIHVubG9ja2VkQ2hpbWVJZHM6IHRoaXMuY2hpbWVzLmZpbHRlcigoYykgPT4gYy51bmxvY2tlZCkubWFwKChjKSA9PiBjLmlkKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0U2F2ZSgpOiB2b2lkIHtcbiAgICBzYXZlU3RhdGUoJ2JyYXNzX3NlcXVlbmNlX2xvb21fdjEnLCB0aGlzLmJ1aWxkU2F2ZURhdGEoKSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBvblNjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmh1ZC5zZXRTdGFydFJlYWR5KHRydWUpO1xuICAgIHRoaXMubG9hZFN0YWdlKDEsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheUdlYXJDbGljaygxLjIpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gICAgdGhpcy5wbGF5Rm91ck5vdGVQcmV2aWV3KCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRTdGFnZShzdGFnZU51bTogbnVtYmVyLCBhdXRvUGxheVByZXZpZXcgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhck1lbG9keVRpbWVycygpO1xuICAgIHRoaXMuc3RhZ2UgPSBzdGFnZU51bTtcbiAgICB0aGlzLnB1enpsZSA9IGdldFB1enpsZUZvclN0YWdlKHN0YWdlTnVtKTtcbiAgICBjb25zdCBndWVzcyA9IGdldEluaXRpYWxHdWVzcyh0aGlzLnB1enpsZSk7XG4gICAgdGhpcy5zZWxlY3RlZEtpbmQgPSBndWVzcy5raW5kO1xuICAgIHRoaXMuc2VsZWN0ZWRBMSA9IGd1ZXNzLmExO1xuICAgIHRoaXMuc2VsZWN0ZWRTdGVwID0gZ3Vlc3Muc3RlcDtcbiAgICB0aGlzLnNvbHZlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zY2VuZS5zZXRQdXp6bGUodGhpcy5wdXp6bGUsIGZhbHNlKTtcbiAgICB0aGlzLnNjZW5lLnNldEluc3BlY3RMZW5zKHRoaXMuaW5zcGVjdExlbnMpO1xuICAgIHRoaXMuc2NlbmUuc2V0Q2hpbWVzKHRoaXMuY2hpbWVzKTtcbiAgICB0aGlzLmh1ZC5zZXRGZWVkYmFjayhcbiAgICAgIGBJbnNwZWN0IGFcdTIwODFcdTIwMTNhXHUyMDg0IHRvIGZpbmQgY29uc3RhbnQgK2Qgb3IgXHUwMEQ3ciwgdGhlbiBhc3NlbWJsZSB0aGUgZXhwbGljaXQgcnVsZSBmb3IgYSR7Zm9ybWF0U3Vic2NyaXB0KHRoaXMucHV6emxlLnRhcmdldE4pfS5gLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuXG4gICAgaWYgKGF1dG9QbGF5UHJldmlldyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnBsYXlGb3VyTm90ZVByZXZpZXcoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSSgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZC51cGRhdGVTdGF0cyhcbiAgICAgIHRoaXMuc3RhZ2UsXG4gICAgICB0aGlzLnB1enpsZS50aXRsZSxcbiAgICAgIHRoaXMuc2NvcmUsXG4gICAgICB0aGlzLnN0cmVhayxcbiAgICAgIHRoaXMuY2hpbWVzLFxuICAgICAgdGhpcy5hdWRpby5pc011dGVkKClcbiAgICApO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUZvcm11bGFDb250cm9scyhcbiAgICAgIHRoaXMucHV6emxlLFxuICAgICAgdGhpcy5zZWxlY3RlZEtpbmQsXG4gICAgICB0aGlzLnNlbGVjdGVkQTEsXG4gICAgICB0aGlzLnNlbGVjdGVkU3RlcCxcbiAgICAgIHRoaXMuaW5zcGVjdExlbnMsXG4gICAgICB0aGlzLnNvbHZlZFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZUNoaW1lRmxhZ3MoKTogeyBjcnlzdGFsOiBib29sZWFuOyBjZWxlc3RpYWw6IGJvb2xlYW4gfSB7XG4gICAgY29uc3QgY3J5c3RhbCA9IHRoaXMuY2hpbWVzLmZpbmQoKGMpID0+IGMuaWQgPT09ICdjcnlzdGFsJyk7XG4gICAgY29uc3QgY2VsZXN0aWFsID0gdGhpcy5jaGltZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gJ2NlbGVzdGlhbCcpO1xuICAgIHJldHVybiB7XG4gICAgICBjcnlzdGFsOiBCb29sZWFuKGNyeXN0YWw/LnVubG9ja2VkICYmIGNyeXN0YWwuZW5hYmxlZCksXG4gICAgICBjZWxlc3RpYWw6IEJvb2xlYW4oY2VsZXN0aWFsPy51bmxvY2tlZCAmJiBjZWxlc3RpYWwuZW5hYmxlZCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0TW9kZShraW5kOiBTZXF1ZW5jZUtpbmQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheUdlYXJDbGljayhraW5kID09PSAnYXJpdGhtZXRpYycgPyAxLjAgOiAxLjI1KTtcbiAgICB0aGlzLnNlbGVjdGVkS2luZCA9IGtpbmQ7XG4gICAgLy8gQXV0b21hdGljYWxseSBzd2l0Y2ggZGlhZ25vc3RpYyBsZW5zIHRvIGhlbHAgdmlzdWFsIGFsaWdubWVudFxuICAgIHRoaXMuaW5zcGVjdExlbnMgPSBraW5kID09PSAnYXJpdGhtZXRpYycgPyAnZGlmZicgOiAncmF0aW8nO1xuICAgIHRoaXMuc2NlbmUuc2V0SW5zcGVjdExlbnModGhpcy5pbnNwZWN0TGVucyk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0QTEodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheUdlYXJDbGljaygwLjk1KTtcbiAgICB0aGlzLnNlbGVjdGVkQTEgPSBNYXRoLnJvdW5kKHZhbCAqIDEwMCkgLyAxMDA7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0U3RlcCh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvbHZlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDEuMSk7XG4gICAgdGhpcy5zZWxlY3RlZFN0ZXAgPSBNYXRoLnJvdW5kKHZhbCAqIDEwMCkgLyAxMDA7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTGVucyhsZW5zOiBJbnNwZWN0TGVucyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDEuMyk7XG4gICAgdGhpcy5pbnNwZWN0TGVucyA9IHRoaXMuaW5zcGVjdExlbnMgPT09IGxlbnMgPyAnb2ZmJyA6IGxlbnM7XG4gICAgdGhpcy5zY2VuZS5zZXRJbnNwZWN0TGVucyh0aGlzLmluc3BlY3RMZW5zKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhck1lbG9keVRpbWVycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIHRoaXMubWVsb2R5VGltZXJzKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KGlkKTtcbiAgICB9XG4gICAgdGhpcy5tZWxvZHlUaW1lcnMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Rm91ck5vdGVQcmV2aWV3KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5jbGVhck1lbG9keVRpbWVycygpO1xuICAgIGNvbnN0IHRlcm1zID0gdGhpcy5wdXp6bGUudGVybXM7XG4gICAgY29uc3QgbWluVCA9IE1hdGgubWluKC4uLnRlcm1zKTtcbiAgICBjb25zdCBtYXhUID0gTWF0aC5tYXgoLi4udGVybXMpO1xuICAgIGNvbnN0IGNoaW1lcyA9IHRoaXMuZ2V0QWN0aXZlQ2hpbWVGbGFncygpO1xuICAgIHRoaXMuc2NlbmUucGxheU1lbG9keUFuaW1hdGlvbigpO1xuXG4gICAgdGVybXMuZm9yRWFjaCgodGVybSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBpZCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5wdWxzZUJhcihpZHgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlNdXNpY0JveE5vdGUodGVybSwgbWluVCwgbWF4VCwgMCwgY2hpbWVzKTtcbiAgICAgIH0sIGlkeCAqIDMyMCk7XG4gICAgICB0aGlzLm1lbG9keVRpbWVycy5wdXNoKGlkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNpbmdsZUJhck5vdGUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgdGVybXMgPSB0aGlzLnB1enpsZS50ZXJtcztcbiAgICBjb25zdCBtaW5UID0gTWF0aC5taW4oLi4udGVybXMpO1xuICAgIGNvbnN0IG1heFQgPSBNYXRoLm1heCguLi50ZXJtcyk7XG4gICAgdGhpcy5hdWRpby5wbGF5TXVzaWNCb3hOb3RlKHRlcm1zW2luZGV4XSwgbWluVCwgbWF4VCwgMCwgdGhpcy5nZXRBY3RpdmVDaGltZUZsYWdzKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDaGltZUNsaWNrKGNoaW1lSWQ6ICdjcnlzdGFsJyB8ICdjZWxlc3RpYWwnKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjaGltZSA9IHRoaXMuY2hpbWVzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNoaW1lSWQpO1xuICAgIGlmICghY2hpbWUpIHJldHVybjtcbiAgICBpZiAoIWNoaW1lLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMC43KTtcbiAgICAgIHRoaXMuaHVkLnNldEZlZWRiYWNrKFxuICAgICAgICBgQ29tcGxldGUgJHtjaGltZS51bmxvY2tTdHJlYWt9IHNlcXVlbmNlcyBpbiBhIHJvdyB3aXRob3V0IGEgZ2VhciBqYW0gdG8gdW5sb2NrIHRoZSAke2NoaW1lLm5hbWV9IWAsXG4gICAgICAgICduZXV0cmFsJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY2hpbWUuZW5hYmxlZCA9ICFjaGltZS5lbmFibGVkO1xuICAgIHRoaXMuc2NlbmUuc2V0Q2hpbWVzKHRoaXMuY2hpbWVzKTtcbiAgICBpZiAoY2hpbWUuZW5hYmxlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGVjb3JhdGl2ZUNoaW1lUmluZyhjaGltZUlkKTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckNoaW1lUmluZ0VmZmVjdChjaGltZUlkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDAuODUpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVBbGxDaGltZXMoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuY2hpbWVzLmZpbHRlcigoYykgPT4gYy51bmxvY2tlZCk7XG4gICAgaWYgKHVubG9ja2VkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDAuNzUpO1xuICAgICAgdGhpcy5odWQuc2V0RmVlZGJhY2soXG4gICAgICAgICdGaW5pc2ggNSBzZXF1ZW5jZXMgd2l0aG91dCBhIGphbSB0byB1bmxvY2sgeW91ciBmaXJzdCByYXJlIGRlY29yYXRpdmUgY2hpbWUhJyxcbiAgICAgICAgJ25ldXRyYWwnXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBhbnlPbiA9IHVubG9ja2VkLnNvbWUoKGMpID0+IGMuZW5hYmxlZCk7XG4gICAgdW5sb2NrZWQuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgYy5lbmFibGVkID0gIWFueU9uO1xuICAgIH0pO1xuICAgIHRoaXMuc2NlbmUuc2V0Q2hpbWVzKHRoaXMuY2hpbWVzKTtcbiAgICBpZiAoIWFueU9uKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEZWNvcmF0aXZlQ2hpbWVSaW5nKHVubG9ja2VkWzBdLmlkKTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckNoaW1lUmluZ0VmZmVjdCh1bmxvY2tlZFswXS5pZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUdlYXJDbGljaygwLjg1KTtcbiAgICB9XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Rm9ybXVsYShraW5kOiBTZXF1ZW5jZUtpbmQsIGExOiBudW1iZXIsIHN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRLaW5kID0ga2luZDtcbiAgICB0aGlzLnNlbGVjdGVkQTEgPSBhMTtcbiAgICB0aGlzLnNlbGVjdGVkU3RlcCA9IHN0ZXA7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRGb3JtdWxhKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc29sdmVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcblxuICAgIGNvbnN0IGtpbmRPayA9IHRoaXMuc2VsZWN0ZWRLaW5kID09PSB0aGlzLnB1enpsZS5raW5kO1xuICAgIGNvbnN0IGExT2sgPSBNYXRoLmFicyh0aGlzLnNlbGVjdGVkQTEgLSB0aGlzLnB1enpsZS5hMSkgPCAxZS00O1xuICAgIGNvbnN0IHN0ZXBPayA9IE1hdGguYWJzKHRoaXMuc2VsZWN0ZWRTdGVwIC0gdGhpcy5wdXp6bGUuc3RlcCkgPCAxZS00O1xuXG4gICAgaWYgKGtpbmRPayAmJiBhMU9rICYmIHN0ZXBPaykge1xuICAgICAgdGhpcy5zb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuc29sdmVkQ291bnQgKz0gMTtcbiAgICAgIHRoaXMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgICAgY29uc3QgcHRzID0gMTAwICsgTWF0aC5taW4oMTAwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDIwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG5cbiAgICAgIC8vIENoZWNrIGZvciByYXJlIGRlY29yYXRpdmUgY2hpbWUgdW5sb2NrcyFcbiAgICAgIGxldCB1bmxvY2tlZE5vdzogQ2hpbWVVbmxvY2sgfCBudWxsID0gbnVsbDtcbiAgICAgIGZvciAoY29uc3QgY2hpbWUgb2YgdGhpcy5jaGltZXMpIHtcbiAgICAgICAgaWYgKCFjaGltZS51bmxvY2tlZCAmJiB0aGlzLnN0cmVhayA+PSBjaGltZS51bmxvY2tTdHJlYWspIHtcbiAgICAgICAgICBjaGltZS51bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgY2hpbWUuZW5hYmxlZCA9IHRydWU7XG4gICAgICAgICAgdW5sb2NrZWROb3cgPSBjaGltZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnNjZW5lLnNldENoaW1lcyh0aGlzLmNoaW1lcyk7XG4gICAgICB0aGlzLnNjZW5lLnRyaWdnZXJTeW50aGVzaXNTdWNjZXNzKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTeW50aGVzaXNTdWNjZXNzKHRoaXMuZ2V0QWN0aXZlQ2hpbWVGbGFncygpKTtcblxuICAgICAgY29uc3Qgc3ViID0gZm9ybWF0U3Vic2NyaXB0KHRoaXMucHV6emxlLnRhcmdldE4pO1xuICAgICAgaWYgKHVubG9ja2VkTm93KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheURlY29yYXRpdmVDaGltZVJpbmcodW5sb2NrZWROb3cuaWQpO1xuICAgICAgICB0aGlzLnNjZW5lLnRyaWdnZXJDaGltZVJpbmdFZmZlY3QodW5sb2NrZWROb3cuaWQpO1xuICAgICAgICB0aGlzLmh1ZC5zZXRGZWVkYmFjayhcbiAgICAgICAgICBgUkFSRSBDSElNRSBVTkxPQ0tFRDogJHt1bmxvY2tlZE5vdy5uYW1lfSEgU3ludGhlc2l6ZWQgYSR7c3VifSA9ICR7Zm9ybWF0TnVtKHRoaXMucHV6emxlLnRhcmdldFZhbHVlKX0gSHogKCske3B0c30gcHRzKS5gLFxuICAgICAgICAgICdjaGltZSdcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaHVkLnNldEZlZWRiYWNrKFxuICAgICAgICAgIGBIYXJtb25pYyBTeW50aGVzaXMhIEV4YWN0IHJ1bGUganVtcGVkIHN0cmFpZ2h0IHRvIGEke3N1Yn0gPSAke2Zvcm1hdE51bSh0aGlzLnB1enpsZS50YXJnZXRWYWx1ZSl9IEh6ICgrJHtwdHN9IHB0cykuYCxcbiAgICAgICAgICAnc3VjY2VzcydcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQnJhc3MgR2VhciBKYW0hXG4gICAgICB0aGlzLmphbXMgKz0gMTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckdlYXJKYW0oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUdlYXJKYW0oKTtcblxuICAgICAgLy8gQ2xlYXIsIGVuY291cmFnaW5nIG1hdGhlbWF0aWNhbCBkaWFnbm9zdGljIGZlZWRiYWNrXG4gICAgICBjb25zdCBwcm9kdWNlZCA9IFsxLCAyLCAzLCA0XS5tYXAoKG4pID0+XG4gICAgICAgIGZvcm1hdE51bShldmFsdWF0ZVRlcm0odGhpcy5zZWxlY3RlZEtpbmQsIHRoaXMuc2VsZWN0ZWRBMSwgdGhpcy5zZWxlY3RlZFN0ZXAsIG4pKVxuICAgICAgKTtcbiAgICAgIGxldCBoaW50ID0gJyc7XG4gICAgICBpZiAoIWtpbmRPaykge1xuICAgICAgICBoaW50ID1cbiAgICAgICAgICB0aGlzLnB1enpsZS5raW5kID09PSAnYXJpdGhtZXRpYydcbiAgICAgICAgICAgID8gJ0dlYXIgSmFtISBDaGVjayBJbnNwZWN0ICtkOiB0aGUgZGlmZmVyZW5jZXMgYmV0d2VlbiBjb25zZWN1dGl2ZSB0ZXJtcyBhcmUgY29uc3RhbnQgKEFyaXRobWV0aWMpLidcbiAgICAgICAgICAgIDogJ0dlYXIgSmFtISBDaGVjayBJbnNwZWN0IFx1MDBEN3I6IHRoZSByYXRpb3MgYmV0d2VlbiBjb25zZWN1dGl2ZSB0ZXJtcyBhcmUgY29uc3RhbnQgKEdlb21ldHJpYykuJztcbiAgICAgIH0gZWxzZSBpZiAoIWExT2spIHtcbiAgICAgICAgaGludCA9IGBHZWFyIEphbSEgWW91ciBydWxlIHN0YXJ0cyBhdCBhXHUyMDgxID0gJHtmb3JtYXROdW0odGhpcy5zZWxlY3RlZEExKX0sIGJ1dCB0aGUgY3lsaW5kZXIncyBmaXJzdCB0ZXJtIGlzICR7Zm9ybWF0TnVtKHRoaXMucHV6emxlLmExKX0uYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHBhcmFtTmFtZSA9IHRoaXMucHV6emxlLmtpbmQgPT09ICdhcml0aG1ldGljJyA/ICdkJyA6ICdyJztcbiAgICAgICAgaGludCA9IGBHZWFyIEphbSEgWW91ciBydWxlIHBsYXlzIFske3Byb2R1Y2VkLmpvaW4oJywgJyl9XS4gQWRqdXN0ICR7cGFyYW1OYW1lfSB0byBtYXRjaCBbJHt0aGlzLnB1enpsZS50ZXJtcy5tYXAoZm9ybWF0TnVtKS5qb2luKCcsICcpfV0uYDtcbiAgICAgIH1cblxuICAgICAgdGhpcy5odWQuc2V0RmVlZGJhY2soaGludCwgJ2phbScpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbmV4dFB1enpsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDEuMik7XG4gICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZSArIDEsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IExvb21TdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBzdGFnZTogdGhpcy5zdGFnZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBqYW1zOiB0aGlzLmphbXMsXG4gICAgICBzb2x2ZWQ6IHRoaXMuc29sdmVkLFxuICAgICAgaW5zcGVjdExlbnM6IHRoaXMuaW5zcGVjdExlbnMsXG4gICAgICBzZWxlY3RlZEtpbmQ6IHRoaXMuc2VsZWN0ZWRLaW5kLFxuICAgICAgc2VsZWN0ZWRBMTogdGhpcy5zZWxlY3RlZEExLFxuICAgICAgc2VsZWN0ZWRTdGVwOiB0aGlzLnNlbGVjdGVkU3RlcCxcbiAgICAgIHVubG9ja2VkQ2hpbWVzOiB0aGlzLmNoaW1lcy5maWx0ZXIoKGMpID0+IGMudW5sb2NrZWQpLm1hcCgoYykgPT4gYy5pZCksXG4gICAgICBwdXp6bGU6IHtcbiAgICAgICAgdGl0bGU6IHRoaXMucHV6emxlLnRpdGxlLFxuICAgICAgICBraW5kOiB0aGlzLnB1enpsZS5raW5kLFxuICAgICAgICB0ZXJtczogWy4uLnRoaXMucHV6emxlLnRlcm1zXSxcbiAgICAgICAgdGFyZ2V0TjogdGhpcy5wdXp6bGUudGFyZ2V0TixcbiAgICAgICAgdGFyZ2V0VmFsdWU6IHRoaXMucHV6emxlLnRhcmdldFZhbHVlLFxuICAgICAgfSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMucGhhc2VyR2FtZT8uc2NhbGU/LndpZHRoICogMC41IHx8IDY0MCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5waGFzZXJHYW1lPy5zY2FsZT8uaGVpZ2h0ICogMC41IHx8IDM2MCksXG4gICAgICAgIGNvbXBvc2VyTGV2ZWw6IHRoaXMuc3RhZ2UsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFwcCA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogTG9vbVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gYXBwLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGFwcC5zY2VuZT8uc3RlcFNpbShkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgYXBwLnBoYXNlckdhbWU/LnNjZW5lPy5wYXVzZSgnTG9vbVNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBhcHAucGhhc2VyR2FtZT8uc2NlbmU/LnJlc3VtZSgnTG9vbVNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgICBhcHAuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgc3VibWl0Rm9ybXVsYSgpOiB2b2lkIHtcbiAgICAgICAgYXBwLnN1Ym1pdEZvcm11bGEoKTtcbiAgICAgIH0sXG4gICAgICBuZXh0UHV6emxlKCk6IHZvaWQge1xuICAgICAgICBhcHAubmV4dFB1enpsZSgpO1xuICAgICAgfSxcbiAgICAgIHNldEZvcm11bGEoa2luZDogU2VxdWVuY2VLaW5kLCBhMTogbnVtYmVyLCBzdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgYXBwLnNldEZvcm11bGEoa2luZCwgYTEsIHN0ZXApO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBCcmFzc1NlcXVlbmNlTG9vbUFwcCgpO1xuYXBwLmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNlcXVlbmNlS2luZCwgU2VxdWVuY2VQdXp6bGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gcm91bmRDbGVhbih2YWw6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHZhbCAqIDEwMDAwKSAvIDEwMDAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVUZXJtKGtpbmQ6IFNlcXVlbmNlS2luZCwgYTE6IG51bWJlciwgc3RlcDogbnVtYmVyLCBuOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoa2luZCA9PT0gJ2FyaXRobWV0aWMnKSB7XG4gICAgcmV0dXJuIHJvdW5kQ2xlYW4oYTEgKyAobiAtIDEpICogc3RlcCk7XG4gIH1cbiAgcmV0dXJuIHJvdW5kQ2xlYW4oYTEgKiBNYXRoLnBvdyhzdGVwLCBuIC0gMSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0TnVtKHZhbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKCFOdW1iZXIuaXNGaW5pdGUodmFsKSkgcmV0dXJuICdcdTIyMUUnO1xuICBjb25zdCBjbGVhbiA9IHJvdW5kQ2xlYW4odmFsKTtcbiAgaWYgKE1hdGguYWJzKGNsZWFuKSA+PSAxXzAwMF8wMDApIHtcbiAgICByZXR1cm4gY2xlYW4udG9FeHBvbmVudGlhbCgyKTtcbiAgfVxuICBpZiAoTWF0aC5hYnMoY2xlYW4gLSBNYXRoLnJvdW5kKGNsZWFuKSkgPCAxZS02KSB7XG4gICAgcmV0dXJuIFN0cmluZyhNYXRoLnJvdW5kKGNsZWFuKSk7XG4gIH1cbiAgLy8gQ2xlYW4gZnJhY3Rpb24gbGFiZWxzIGZvciBjb21tb24gcmF0aW9zXG4gIGlmIChNYXRoLmFicyhjbGVhbiAtIDAuNSkgPCAxZS02KSByZXR1cm4gJzAuNSc7XG4gIGlmIChNYXRoLmFicyhjbGVhbiAtIDAuMjUpIDwgMWUtNikgcmV0dXJuICcwLjI1JztcbiAgaWYgKE1hdGguYWJzKGNsZWFuIC0gMS41KSA8IDFlLTYpIHJldHVybiAnMS41JztcbiAgcmV0dXJuIE51bWJlcihjbGVhbi50b0ZpeGVkKDIpKS50b1N0cmluZygpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0U3Vic2NyaXB0KG46IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGRpZ2l0cyA9ICdcdTIwODBcdTIwODFcdTIwODJcdTIwODNcdTIwODRcdTIwODVcdTIwODZcdTIwODdcdTIwODhcdTIwODknO1xuICByZXR1cm4gU3RyaW5nKG4pXG4gICAgLnNwbGl0KCcnKVxuICAgIC5tYXAoKGNoKSA9PiB7XG4gICAgICBjb25zdCBjb2RlID0gY2guY2hhckNvZGVBdCgwKSAtIDQ4O1xuICAgICAgcmV0dXJuIGNvZGUgPj0gMCAmJiBjb2RlIDw9IDkgPyBkaWdpdHNbY29kZV0gOiBjaDtcbiAgICB9KVxuICAgIC5qb2luKCcnKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEZvcm11bGFTdHJpbmcoXG4gIGtpbmQ6IFNlcXVlbmNlS2luZCxcbiAgYTE6IG51bWJlcixcbiAgc3RlcDogbnVtYmVyLFxuICB0YXJnZXROOiBudW1iZXJcbik6IHN0cmluZyB7XG4gIGNvbnN0IHN1YiA9IGZvcm1hdFN1YnNjcmlwdCh0YXJnZXROKTtcbiAgY29uc3QgYTFTdHIgPSBmb3JtYXROdW0oYTEpO1xuICBjb25zdCBzdGVwU3RyID0gc3RlcCA8IDAgPyBgKCR7Zm9ybWF0TnVtKHN0ZXApfSlgIDogZm9ybWF0TnVtKHN0ZXApO1xuICBpZiAoa2luZCA9PT0gJ2FyaXRobWV0aWMnKSB7XG4gICAgcmV0dXJuIGBhJHtzdWJ9ID0gJHthMVN0cn0gKyAoJHt0YXJnZXROfSBcdTIyMTIgMSlcdTAwQjcke3N0ZXBTdHJ9YDtcbiAgfVxuICByZXR1cm4gYGEke3N1Yn0gPSAke2ExU3RyfSBcdTAwQjcgJHtzdGVwU3RyfV4oJHt0YXJnZXROfSBcdTIyMTIgMSlgO1xufVxuXG5mdW5jdGlvbiB1bmlxdWVTb3J0ZWQodmFsdWVzOiBudW1iZXJbXSwgdGFyZ2V0OiBudW1iZXIsIG1heENvdW50ID0gNSk6IG51bWJlcltdIHtcbiAgY29uc3Qgc2V0ID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHNldC5hZGQocm91bmRDbGVhbih0YXJnZXQpKTtcbiAgZm9yIChjb25zdCB2IG9mIHZhbHVlcykge1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUodikpIHtcbiAgICAgIHNldC5hZGQocm91bmRDbGVhbih2KSk7XG4gICAgfVxuICAgIGlmIChzZXQuc2l6ZSA+PSBtYXhDb3VudCkgYnJlYWs7XG4gIH1cbiAgcmV0dXJuIEFycmF5LmZyb20oc2V0KS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG59XG5cbmZ1bmN0aW9uIG1ha2VQdXp6bGUoXG4gIGlkOiBudW1iZXIsXG4gIHRpdGxlOiBzdHJpbmcsXG4gIGtpbmQ6IFNlcXVlbmNlS2luZCxcbiAgYTE6IG51bWJlcixcbiAgc3RlcDogbnVtYmVyLFxuICB0YXJnZXROOiBudW1iZXJcbik6IFNlcXVlbmNlUHV6emxlIHtcbiAgY29uc3QgdGVybXM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdID0gW1xuICAgIGV2YWx1YXRlVGVybShraW5kLCBhMSwgc3RlcCwgMSksXG4gICAgZXZhbHVhdGVUZXJtKGtpbmQsIGExLCBzdGVwLCAyKSxcbiAgICBldmFsdWF0ZVRlcm0oa2luZCwgYTEsIHN0ZXAsIDMpLFxuICAgIGV2YWx1YXRlVGVybShraW5kLCBhMSwgc3RlcCwgNCksXG4gIF07XG4gIGNvbnN0IHRhcmdldFZhbHVlID0gZXZhbHVhdGVUZXJtKGtpbmQsIGExLCBzdGVwLCB0YXJnZXROKTtcblxuICBjb25zdCBhMURpc3RyYWN0b3JzID0gW1xuICAgIHRlcm1zWzFdLFxuICAgIGtpbmQgPT09ICdhcml0aG1ldGljJyA/IGExIC0gc3RlcCA6IHJvdW5kQ2xlYW4oYTEgLyAoc3RlcCB8fCAxKSksXG4gICAgdGVybXNbMl0sXG4gICAgYTEgKyAoa2luZCA9PT0gJ2FyaXRobWV0aWMnID8gTWF0aC5hYnMoc3RlcCkgKiAyIDogMTApLFxuICBdO1xuXG4gIGNvbnN0IGRpZmYxID0gcm91bmRDbGVhbih0ZXJtc1sxXSAtIHRlcm1zWzBdKTtcbiAgY29uc3QgcmF0aW8xID0gdGVybXNbMF0gIT09IDAgPyByb3VuZENsZWFuKHRlcm1zWzFdIC8gdGVybXNbMF0pIDogMjtcblxuICBjb25zdCBzdGVwRGlzdHJhY3RvcnMgPVxuICAgIGtpbmQgPT09ICdhcml0aG1ldGljJ1xuICAgICAgPyBbLXN0ZXAsIHN0ZXAgKyA1LCBzdGVwIC0gNSwgcmF0aW8xLCBNYXRoLnJvdW5kKHN0ZXAgLyAyKSB8fCAxXVxuICAgICAgOiBbZGlmZjEsIHN0ZXAgPT09IDAuNSA/IDIgOiAwLjUsIHN0ZXAgKyAxLCBzdGVwID09PSAxLjUgPyAyIDogMS41LCAzXTtcblxuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIHRpdGxlLFxuICAgIGtpbmQsXG4gICAgYTEsXG4gICAgc3RlcCxcbiAgICB0ZXJtcyxcbiAgICB0YXJnZXROLFxuICAgIHRhcmdldFZhbHVlLFxuICAgIGExQ2hvaWNlczogdW5pcXVlU29ydGVkKGExRGlzdHJhY3RvcnMsIGExLCA1KSxcbiAgICBzdGVwQ2hvaWNlczogdW5pcXVlU29ydGVkKHN0ZXBEaXN0cmFjdG9ycywgc3RlcCwgNSksXG4gICAgc3RlcEluY3JlbWVudDoga2luZCA9PT0gJ2dlb21ldHJpYycgPyAwLjUgOiAxLFxuICAgIHVuaXQ6ICdIeicsXG4gIH07XG59XG5cbmNvbnN0IENVUkFURURfUFVaWkxFUzogU2VxdWVuY2VQdXp6bGVbXSA9IFtcbiAgbWFrZVB1enpsZSgxLCAnQW1iZXIgV2FsdHonLCAnYXJpdGhtZXRpYycsIDEyMCwgMjUsIDUwKSxcbiAgbWFrZVB1enpsZSgyLCAnT2N0YXZlIERvdWJsZXInLCAnZ2VvbWV0cmljJywgMTUsIDIsIDEwKSxcbiAgbWFrZVB1enpsZSgzLCAnRGVzY2VuZGluZyBDaGltZXMnLCAnYXJpdGhtZXRpYycsIDYwMCwgLTEyLCAyNSksXG4gIG1ha2VQdXp6bGUoNCwgJ1BlbmR1bHVtIERlY2F5JywgJ2dlb21ldHJpYycsIDY0MCwgMC41LCA4KSxcbiAgbWFrZVB1enpsZSg1LCAnR3JhbmQgTG9vbSBGaW5hbGUnLCAnYXJpdGhtZXRpYycsIDg4LCAxNCwgNTApLFxuICBtYWtlUHV6emxlKDYsICdUcmlwbGV0IFNwaXJhbHMnLCAnZ2VvbWV0cmljJywgNCwgMywgNyksXG4gIG1ha2VQdXp6bGUoNywgJ0ZpZnRocyBSZXNvbmFuY2UnLCAnZ2VvbWV0cmljJywgNjQsIDEuNSwgNyksXG4gIG1ha2VQdXp6bGUoOCwgJ0NvcHBlciBDb3VudGVycG9pbnQnLCAnYXJpdGhtZXRpYycsIDkyMCwgLTE1LCA1MCksXG5dO1xuXG5jb25zdCBQUk9DRURVUkFMX1RJVExFUyA9IFtcbiAgJ0dhc2xhbXAgRXR1ZGUnLFxuICAnTWFpbnNwcmluZyBOb2N0dXJuZScsXG4gICdCcmFzcyBIYXJtb25pdW0nLFxuICAnRXNjYXBlbWVudCBTdWl0ZScsXG4gICdGaWxpZ3JlZSBQcmVsdWRlJyxcbiAgJ0NvZ3doZWVsIEZ1Z3VlJyxcbiAgJ1ZlbHZldCBSZXNvbmFuY2UnLFxuICAnQXN0cmFsIENhcmlsbG9uJyxcbl07XG5cbmZ1bmN0aW9uIHNlZWRlZFJhbmQoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IHMgPSAoc2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgcmV0dXJuICgpID0+IHtcbiAgICBzID0gKHMgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHMgLyA0Mjk0OTY3Mjk2O1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UHV6emxlRm9yU3RhZ2Uoc3RhZ2VOdW1iZXI6IG51bWJlcik6IFNlcXVlbmNlUHV6emxlIHtcbiAgaWYgKHN0YWdlTnVtYmVyID49IDEgJiYgc3RhZ2VOdW1iZXIgPD0gQ1VSQVRFRF9QVVpaTEVTLmxlbmd0aCkge1xuICAgIHJldHVybiBDVVJBVEVEX1BVWlpMRVNbc3RhZ2VOdW1iZXIgLSAxXTtcbiAgfVxuXG4gIGNvbnN0IHJhbmQgPSBzZWVkZWRSYW5kKHN0YWdlTnVtYmVyICogNzkxOSArIDMxKTtcbiAgY29uc3QgdGl0bGUgPVxuICAgIFBST0NFRFVSQUxfVElUTEVTWyhzdGFnZU51bWJlciAtIDEpICUgUFJPQ0VEVVJBTF9USVRMRVMubGVuZ3RoXSArXG4gICAgYCBOby4gJHtzdGFnZU51bWJlciAtIENVUkFURURfUFVaWkxFUy5sZW5ndGh9YDtcbiAgY29uc3QgaXNBcml0aCA9IHN0YWdlTnVtYmVyICUgMiA9PT0gMTtcblxuICBpZiAoaXNBcml0aCkge1xuICAgIGNvbnN0IG5lZ2F0aXZlID0gcmFuZCgpIDwgMC40O1xuICAgIGNvbnN0IGRDaG9pY2VzID0gWzYsIDgsIDEwLCAxMiwgMTUsIDE4LCAyMCwgMjQsIDMwXTtcbiAgICBjb25zdCBhYnNEID0gZENob2ljZXNbTWF0aC5mbG9vcihyYW5kKCkgKiBkQ2hvaWNlcy5sZW5ndGgpXTtcbiAgICBjb25zdCBkID0gbmVnYXRpdmUgPyAtYWJzRCA6IGFic0Q7XG4gICAgY29uc3QgdGFyZ2V0Q2hvaWNlcyA9IFsyMCwgMjUsIDQwLCA1MF07XG4gICAgY29uc3QgdGFyZ2V0TiA9IHRhcmdldENob2ljZXNbTWF0aC5mbG9vcihyYW5kKCkgKiB0YXJnZXRDaG9pY2VzLmxlbmd0aCldO1xuICAgIGNvbnN0IG1pbkExID0gbmVnYXRpdmUgPyBhYnNEICogdGFyZ2V0TiArIDQwIDogNDA7XG4gICAgY29uc3QgYTEgPSBtaW5BMSArIE1hdGguZmxvb3IocmFuZCgpICogMTIpICogMTA7XG4gICAgcmV0dXJuIG1ha2VQdXp6bGUoc3RhZ2VOdW1iZXIsIHRpdGxlLCAnYXJpdGhtZXRpYycsIGExLCBkLCB0YXJnZXROKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCB0ZW1wbGF0ZXM6IEFycmF5PHsgYTE6IG51bWJlcjsgcjogbnVtYmVyOyB0YXJnZXROOiBudW1iZXIgfT4gPSBbXG4gICAgICB7IGExOiA4LCByOiAyLCB0YXJnZXROOiAxMCB9LFxuICAgICAgeyBhMTogMTIsIHI6IDIsIHRhcmdldE46IDkgfSxcbiAgICAgIHsgYTE6IDUsIHI6IDMsIHRhcmdldE46IDcgfSxcbiAgICAgIHsgYTE6IDMsIHI6IDMsIHRhcmdldE46IDggfSxcbiAgICAgIHsgYTE6IDUxMiwgcjogMC41LCB0YXJnZXROOiA4IH0sXG4gICAgICB7IGExOiA5NjAsIHI6IDAuNSwgdGFyZ2V0TjogNyB9LFxuICAgICAgeyBhMTogMzIsIHI6IDEuNSwgdGFyZ2V0TjogNiB9LFxuICAgICAgeyBhMTogMTI4LCByOiAxLjUsIHRhcmdldE46IDYgfSxcbiAgICBdO1xuICAgIGNvbnN0IHBpY2sgPSB0ZW1wbGF0ZXNbTWF0aC5mbG9vcihyYW5kKCkgKiB0ZW1wbGF0ZXMubGVuZ3RoKV07XG4gICAgcmV0dXJuIG1ha2VQdXp6bGUoc3RhZ2VOdW1iZXIsIHRpdGxlLCAnZ2VvbWV0cmljJywgcGljay5hMSwgcGljay5yLCBwaWNrLnRhcmdldE4pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRJbml0aWFsR3Vlc3MocHV6emxlOiBTZXF1ZW5jZVB1enpsZSk6IHtcbiAga2luZDogU2VxdWVuY2VLaW5kO1xuICBhMTogbnVtYmVyO1xuICBzdGVwOiBudW1iZXI7XG59IHtcbiAgLy8gU3RhcnQgd2l0aCBhIG5ldXRyYWwvZWRpdGFibGUgZ3Vlc3Mgc28gdGhlIHBsYXllciBhY3RpdmVseSBkaWFnbm9zZXMgYW5kIGNvbmZpZ3VyZXMgdGhlIGZvcm11bGFcbiAgcmV0dXJuIHtcbiAgICBraW5kOiAnYXJpdGhtZXRpYycsXG4gICAgYTE6IHB1enpsZS5hMSxcbiAgICBzdGVwOiBwdXp6bGUuc3RlcENob2ljZXNbMF0gPT09IHB1enpsZS5zdGVwID8gcHV6emxlLnN0ZXBDaG9pY2VzWzFdID8/IDEwIDogcHV6emxlLnN0ZXBDaG9pY2VzWzBdLFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIExvb21BdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2JyYXNzX3NlcXVlbmNlX2xvb21fbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdEFuZExvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9hdGVsaWVyLm1wMycsXG4gICAgfSk7XG4gICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgfVxuXG4gIHVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjYsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjYsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eEFuZEJ1cygpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBkZXN0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB7IGN0eCwgZGVzdCB9O1xuICB9XG5cbiAgLyoqIENyaXNwIG1lY2hhbmljYWwgYnJhc3MgZ2VhciBjbGljayBmb3IgYnV0dG9ucywgZGlhbHMsIGFuZCB0aWxlcyAqL1xuICBwbGF5R2VhckNsaWNrKHBpdGNoTXVsdCA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCAqIHBpdGNoTXVsdCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQwICogcGl0Y2hNdWx0LCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIG5vdyArIDAuMDA1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNTUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDYpO1xuICB9XG5cbiAgLyoqIE1hcCBhbiBhcmJpdHJhcnkgc2VxdWVuY2UgdGVybSB0byBhIG11c2ljYWwgYXVkaWJsZSBmcmVxdWVuY3kgKDE5NiBIeiB0byA5ODAgSHopICovXG4gIHByaXZhdGUgbWFwVGVybVRvQXVkaWJsZUh6KHRlcm06IG51bWJlciwgbWluVGVybTogbnVtYmVyLCBtYXhUZXJtOiBudW1iZXIpOiBudW1iZXIge1xuICAgIC8vIElmIGFscmVhZHkgaW4gYSBjb21mb3J0YWJsZSBtdXNpY2FsIHJhbmdlLCBrZWVwIGNsb3NlIHRvIHRydWUgSHpcbiAgICBpZiAobWluVGVybSA+PSAxNDAgJiYgbWF4VGVybSA8PSA5ODApIHtcbiAgICAgIHJldHVybiBNYXRoLm1heCgxNDAsIE1hdGgubWluKDk4MCwgdGVybSkpO1xuICAgIH1cbiAgICBjb25zdCBzcGFuID0gTWF0aC5tYXgoMWUtNiwgbWF4VGVybSAtIG1pblRlcm0pO1xuICAgIGNvbnN0IG5vcm0gPSAodGVybSAtIG1pblRlcm0pIC8gc3BhbjsgLy8gMC4uMSBwcmVzZXJ2aW5nIHJlbGF0aXZlIHNwYWNpbmchXG4gICAgcmV0dXJuIDI0MCArIG5vcm0gKiA1MjA7XG4gIH1cblxuICAvKiogUGx1Y2sgYSBzaW5nbGUgd2FybSBtdXNpYy1ib3ggLyBjZWxlc3RhIG5vdGUsIG9wdGlvbmFsbHkgbGF5ZXJlZCB3aXRoIHVubG9ja2VkIGNoaW1lcyAqL1xuICBwbGF5TXVzaWNCb3hOb3RlKFxuICAgIHRlcm06IG51bWJlcixcbiAgICBtaW5UZXJtOiBudW1iZXIsXG4gICAgbWF4VGVybTogbnVtYmVyLFxuICAgIGRlbGF5U2VjID0gMCxcbiAgICBjaGltZXM6IHsgY3J5c3RhbDogYm9vbGVhbjsgY2VsZXN0aWFsOiBib29sZWFuIH0gPSB7IGNyeXN0YWw6IGZhbHNlLCBjZWxlc3RpYWw6IGZhbHNlIH1cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBkZXN0IH0gPSBidXM7XG4gICAgY29uc3Qgc3RhcnQgPSBjdHguY3VycmVudFRpbWUgKyBkZWxheVNlYztcbiAgICBjb25zdCBmcmVxID0gdGhpcy5tYXBUZXJtVG9BdWRpYmxlSHoodGVybSwgbWluVGVybSwgbWF4VGVybSk7XG5cbiAgICAvLyBQcmltYXJ5IGJyYXNzIHRpbmUgKHNpbmUgKyBzb2Z0IDJuZCBoYXJtb25pYylcbiAgICBjb25zdCBvc2MxID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYzEudHlwZSA9ICdzaW5lJztcbiAgICBvc2MxLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG5cbiAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEgKiAyLCBzdGFydCk7XG5cbiAgICBjb25zdCBnMiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZzIuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCBzdGFydCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydCk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjYsIHN0YXJ0ICsgMC4wMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuNzIpO1xuXG4gICAgb3NjMS5jb25uZWN0KGdhaW4pO1xuICAgIG9zYzIuY29ubmVjdChnMik7XG4gICAgZzIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG5cbiAgICBvc2MxLnN0YXJ0KHN0YXJ0KTtcbiAgICBvc2MyLnN0YXJ0KHN0YXJ0KTtcbiAgICBvc2MxLnN0b3Aoc3RhcnQgKyAwLjc1KTtcbiAgICBvc2MyLnN0b3Aoc3RhcnQgKyAwLjc1KTtcblxuICAgIC8vIE9wdGlvbmFsIGRlY29yYXRpdmUgQW1iZXIgQ3J5c3RhbCBDaGltZSBzaGltbWVyIChvY3RhdmUgKyBmaWZ0aCBjcnlzdGFsIHBpbmcpXG4gICAgaWYgKGNoaW1lcy5jcnlzdGFsKSB7XG4gICAgICBjb25zdCBjT3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGNHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNPc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNPc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEgKiAzLCBzdGFydCArIDAuMDE1KTtcbiAgICAgIGNHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydCArIDAuMDE1KTtcbiAgICAgIGNHYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOSwgc3RhcnQgKyAwLjAzKTtcbiAgICAgIGNHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjg1KTtcbiAgICAgIGNPc2MuY29ubmVjdChjR2Fpbik7XG4gICAgICBjR2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgY09zYy5zdGFydChzdGFydCArIDAuMDE1KTtcbiAgICAgIGNPc2Muc3RvcChzdGFydCArIDAuOSk7XG4gICAgfVxuXG4gICAgLy8gT3B0aW9uYWwgZGVjb3JhdGl2ZSBDZWxlc3RpYWwgQXN0cm9sYWJlIENoaW1lIHNoaW1tZXIgKHdhcm0gZGV0dW5lZCBjaG9ydXMgYmVsbClcbiAgICBpZiAoY2hpbWVzLmNlbGVzdGlhbCkge1xuICAgICAgY29uc3Qgc09zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBzR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzT3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBzT3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogMS41MDMsIHN0YXJ0ICsgMC4wMyk7XG4gICAgICBzR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnQgKyAwLjAzKTtcbiAgICAgIHNHYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSwgc3RhcnQgKyAwLjA3KTtcbiAgICAgIHNHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAxLjE1KTtcbiAgICAgIHNPc2MuY29ubmVjdChzR2Fpbik7XG4gICAgICBzR2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgc09zYy5zdGFydChzdGFydCArIDAuMDMpO1xuICAgICAgc09zYy5zdG9wKHN0YXJ0ICsgMS4yKTtcbiAgICB9XG4gIH1cblxuICAvKiogUGxheSBhIHN0YW5kYWxvbmUgcmluZyB3aGVuIHBsYXllciBjbGlja3MgYW4gdW5sb2NrZWQgZGVjb3JhdGl2ZSBjaGltZSAqL1xuICBwbGF5RGVjb3JhdGl2ZUNoaW1lUmluZyh0eXBlOiAnY3J5c3RhbCcgfCAnY2VsZXN0aWFsJyk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZGVzdCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IHR5cGUgPT09ICdjcnlzdGFsJyA/IFsxMDQ2LjUsIDEzMTguNSwgMTU2Ny45OF0gOiBbNTIzLjI1LCA3ODMuOTksIDExNzQuNjYsIDE1NjcuOThdO1xuXG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNjU7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCB0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAxLjIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMS4yNSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogVHJpdW1waGFudCBnb2xkZW4gY2hpbWUgc3ludGhlc2lzIGFycGVnZ2lvIG9uIGNvcnJlY3QgZXhwbGljaXQgZm9ybXVsYSAqL1xuICBwbGF5U3ludGhlc2lzU3VjY2VzcyhjaGltZXM6IHsgY3J5c3RhbDogYm9vbGVhbjsgY2VsZXN0aWFsOiBib29sZWFuIH0pOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgLy8gV2FybSBELW1ham9yOSBWaWN0b3JpYW4gbXVzaWMtYm94IGZsb3VyaXNoXG4gICAgY29uc3QgY2hvcmQgPSBbMjkzLjY2LCAzNjkuOTksIDQ0MC4wLCA1ODcuMzMsIDczOS45OSwgODgwLjBdO1xuICAgIGlmIChjaGltZXMuY3J5c3RhbCkgY2hvcmQucHVzaCgxMTc0LjY2KTtcbiAgICBpZiAoY2hpbWVzLmNlbGVzdGlhbCkgY2hvcmQucHVzaCgxNDc5Ljk4KTtcblxuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNztcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBvdmVydG9uZSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IG92R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIG92ZXJ0b25lLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3ZlcnRvbmUuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEgKiAyLCB0KTtcbiAgICAgIG92R2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIsIHQgKyAwLjAxNCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDEuMTUpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIG92ZXJ0b25lLmNvbm5lY3Qob3ZHYWluKTtcbiAgICAgIG92R2Fpbi5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuXG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvdmVydG9uZS5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAxLjIpO1xuICAgICAgb3ZlcnRvbmUuc3RvcCh0ICsgMS4yKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBEaXNzb25hbnQgYnV6emluZyBicmFzcyBnZWFyIGphbSBjaG9yZCBvbiBpbmNvcnJlY3QgZm9ybXVsYSAqL1xuICBwbGF5R2VhckphbSgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBEaXNzb25hbnQgbWlub3Itc2Vjb25kIC8gdHJpdG9uZSBtZXRhbGxpYyBidXp6XG4gICAgY29uc3QgZGlzc29uYW50RnJlcXMgPSBbMTEwLCAxMTcuNSwgMTU1LjU2LCAyMjRdO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk1MCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjIwLCBub3cgKyAwLjU1KTtcbiAgICBmaWx0ZXIuY29ubmVjdChkZXN0KTtcblxuICAgIGRpc3NvbmFudEZyZXFzLmZvckVhY2goKGZyZXEpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSAqIDAuODYsIG5vdyArIDAuNTIpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41Nik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGZpbHRlcik7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuNik7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IENoaW1lVW5sb2NrLCBJbnNwZWN0TGVucywgU2VxdWVuY2VQdXp6bGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGZvcm1hdE51bSwgZm9ybWF0U3Vic2NyaXB0IH0gZnJvbSAnLi9zZXF1ZW5jZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExvb21TY2VuZUNhbGxiYWNrcyB7XG4gIG9uQmFyQ2xpY2tlZDogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQ2hpbWVDbGlja2VkOiAoY2hpbWVJZDogJ2NyeXN0YWwnIHwgJ2NlbGVzdGlhbCcpID0+IHZvaWQ7XG4gIG9uU2NlbmVSZWFkeTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEJhclZpc3VhbCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHRhcmdldEhlaWdodDogbnVtYmVyO1xuICBwdWxzZTogbnVtYmVyO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgbGFiZWxJbmRleDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxhYmVsVmFsdWU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmluZ1dhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTG9vbVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IExvb21TY2VuZUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZpZ25ldHRlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNoYXNzaXNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFyc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhcmNzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgY3lsaW5kZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhckxlZnRCaWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhckxlZnRTbWFsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWFyUmlnaHRCaWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhclJpZ2h0U21hbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBjaGltZUNyeXN0YWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2hpbWVDZWxlc3RpYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2hpbWVDcnlzdGFsTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjaGltZUNlbGVzdGlhbExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBiYXJzOiBCYXJWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGFyY1RleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgdGFyZ2V0SGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRhcmdldFZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlYXBCYWRnZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjeWxpbmRlclRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY3VycmVudFB1enpsZTogU2VxdWVuY2VQdXp6bGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpbnNwZWN0TGVuczogSW5zcGVjdExlbnMgPSAnZGlmZic7XG4gIHByaXZhdGUgc29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgY2hpbWVzU3RhdGU6IENoaW1lVW5sb2NrW10gPSBbXTtcbiAgcHJpdmF0ZSBob3ZlcmVkQmFyID0gLTE7XG5cbiAgLy8gQW5pbWF0aW9uIHN0YXRlXG4gIHByaXZhdGUgZWxhcHNlZFNlYyA9IDA7XG4gIHByaXZhdGUgZ2VhclNwZWVkID0gMC40NTtcbiAgcHJpdmF0ZSB0YXJnZXRHZWFyU3BlZWQgPSAwLjQ1O1xuICBwcml2YXRlIGphbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjZWxlYnJhdGVUaW1lciA9IDA7XG4gIHByaXZhdGUgbWVsb2R5UGxheVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBSaW5nV2F2ZVtdID0gW107XG4gIHByaXZhdGUgZHVzdE1vdGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcblxuICAvLyBMYXlvdXQgYW5jaG9yc1xuICBwcml2YXRlIGNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgY3lsWSA9IDM0MDtcbiAgcHJpdmF0ZSBjeWxXaWR0aCA9IDQ0MDtcbiAgcHJpdmF0ZSB1aVNjYWxlID0gMTtcbiAgcHJpdmF0ZSB0YXJnZXRDaGFtYmVyWCA9IDkwMDtcbiAgcHJpdmF0ZSB0YXJnZXRDaGFtYmVyWSA9IDI2MDtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBMb29tU2NlbmVDYWxsYmFja3MpIHtcbiAgICBzdXBlcih7IGtleTogJ0xvb21TY2VuZScgfSk7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ya3Nob3BfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvcmtzaG9wX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2Vhcl9sYXJnZScsICdhc3NldHMvc3ByaXRlcy9icmFzc19nZWFyX2xhcmdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2Vhcl9zbWFsbCcsICdhc3NldHMvc3ByaXRlcy9icmFzc19nZWFyX3NtYWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3lsaW5kZXInLCAnYXNzZXRzL3Nwcml0ZXMvbXVzaWNfY3lsaW5kZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGltZV9jcnlzdGFsJywgJ2Fzc2V0cy9zcHJpdGVzL2NoaW1lX2NyeXN0YWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGltZV9jZWxlc3RpYWwnLCAnYXNzZXRzL3Nwcml0ZXMvY2hpbWVfY2VsZXN0aWFsLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5nZWFyU3BlZWQgPSAwLjQ1O1xuICAgIHRoaXMudGFyZ2V0R2VhclNwZWVkID0gMC40NTtcbiAgICB0aGlzLmphbVRpbWVyID0gMDtcbiAgICB0aGlzLmNlbGVicmF0ZVRpbWVyID0gMDtcbiAgICB0aGlzLm1lbG9keVBsYXlUaW1lciA9IDA7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnJpbmdzID0gW107XG4gICAgdGhpcy5iYXJzID0gW107XG4gICAgdGhpcy5hcmNUZXh0cyA9IFtdO1xuXG4gICAgLy8gMS4gV29ya3Nob3AgYmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd3b3Jrc2hvcF9iZycpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudmlnbmV0dGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gMi4gQW1iaWVudCBkdXN0IG1vdGVzXG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS53aWR0aCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMuc2NhbGUuaGVpZ2h0LFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIHZ5OiAtNSAtIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDMuIENoYXNzaXMgJiBhcmNoIGxheWVyXG4gICAgdGhpcy5jaGFzc2lzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDQuIEludGVybG9ja2luZyBicmFzcyBnZWFycyAoYmVoaW5kIGN5bGluZGVyIGVuZHMpXG4gICAgdGhpcy5nZWFyTGVmdEJpZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZWFyX2xhcmdlJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5nZWFyTGVmdFNtYWxsID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dlYXJfc21hbGwnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmdlYXJSaWdodEJpZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZWFyX2xhcmdlJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5nZWFyUmlnaHRTbWFsbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZWFyX3NtYWxsJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyA1LiBQaW5uZWQgQnJhc3MgTXVzaWMgQ3lsaW5kZXJcbiAgICB0aGlzLmN5bGluZGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2N5bGluZGVyJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyA2LiBEZWNvcmF0aXZlIHVubG9ja2VkIGNoaW1lcyBoYW5naW5nIGZyb20gdXBwZXIgYnJhc3MgYXJjaFxuICAgIHRoaXMuY2hpbWVDcnlzdGFsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY2hpbWVfY3J5c3RhbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC4wOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5jaGltZUNyeXN0YWwub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25DaGltZUNsaWNrZWQoJ2NyeXN0YWwnKSk7XG5cbiAgICB0aGlzLmNoaW1lQ2VsZXN0aWFsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY2hpbWVfY2VsZXN0aWFsJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjA4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmNoaW1lQ2VsZXN0aWFsLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQ2hpbWVDbGlja2VkKCdjZWxlc3RpYWwnKSk7XG5cbiAgICBjb25zdCBjaGltZUxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjZjVkODk2JyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjIsIDEyLCA3LCAwLjgyKScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICB9O1xuICAgIHRoaXMuY2hpbWVDcnlzdGFsTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDcnlzdGFsIENoaW1lJywgY2hpbWVMYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmNoaW1lQ2VsZXN0aWFsTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBc3Ryb2xhYmUgQ2hpbWUnLCBjaGltZUxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gNy4gQmFycyAmIGRpYWdub3N0aWMgYXJjcyBncmFwaGljc1xuICAgIHRoaXMuYmFyc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5hcmNzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDguIDQgSW50ZXJhY3RpdmUgTm90ZS1TdGVwIEJhcnMgKGExLi5hNClcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNzYsIDE1MCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucHVsc2VCYXIoaSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQmFyQ2xpY2tlZChpKTtcbiAgICAgIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuaG92ZXJlZEJhciA9IGk7XG4gICAgICB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmhvdmVyZWRCYXIgPT09IGkpIHRoaXMuaG92ZXJlZEJhciA9IC0xO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsSW5kZXggPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgYSR7Zm9ybWF0U3Vic2NyaXB0KGkgKyAxKX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmNmQzOGInLFxuICAgICAgICAgIHN0cm9rZTogJyMxNjBjMDYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBsYWJlbFZhbHVlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJy0tLScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNmUyJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDIyLCAxMiwgNywgMC44OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMuYmFycy5wdXNoKHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIHg6IDAsXG4gICAgICAgIGJhc2VZOiAwLFxuICAgICAgICBoZWlnaHQ6IDQwLFxuICAgICAgICB0YXJnZXRIZWlnaHQ6IDYwLFxuICAgICAgICBwdWxzZTogMCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgbGFiZWxJbmRleCxcbiAgICAgICAgbGFiZWxWYWx1ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDkuIDMgRGlhZ25vc3RpYyBhcmMgYmFkZ2UgdGV4dHMgKGJldHdlZW4gYWRqYWNlbnQgYmFycylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkZjlhJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDE4LCAxMCwgNiwgMC45MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmFyY1RleHRzLnB1c2godHh0KTtcbiAgICB9XG5cbiAgICAvLyAxMC4gVGFyZ2V0IHN5bnRoZXNpcyBjaGFtYmVyIHRleHRzXG4gICAgdGhpcy50YXJnZXRIZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUQVJHRVQgYVx1MjA4NVx1MjA4MCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk4YScsXG4gICAgICAgIHN0cm9rZTogJyMxNDBhMDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50YXJnZXRWYWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJz8gSHonLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThiNicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTgsIDEwLCA2LCAwLjkpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sZWFwQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdFeHBsaWNpdCBMZWFwIFx1MjE5MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjJjODc5JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMCwgMTEsIDYsIDAuODUpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5jeWxpbmRlclRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ2xpY2sgYW55IGdsb3dpbmcgYmFyIHRvIHBsdWNrIGl0cyBub3RlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNlNmNmYTMnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDE4LCAxMCwgNiwgMC43OCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyAxMS4gRm9yZWdyb3VuZCBGWCBsYXllclxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2NlbmVSZWFkeSgpO1xuICB9XG5cbiAgcHVibGljIHNldFB1enpsZShwdXp6bGU6IFNlcXVlbmNlUHV6emxlLCBzb2x2ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRQdXp6bGUgPSBwdXp6bGU7XG4gICAgdGhpcy5zb2x2ZWQgPSBzb2x2ZWQ7XG4gICAgdGhpcy51cGRhdGVCYXJUYXJnZXRzKCk7XG4gICAgdGhpcy51cGRhdGVBcmNUZXh0cygpO1xuICAgIHRoaXMudXBkYXRlVGFyZ2V0Q2hhbWJlclRleHQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRJbnNwZWN0TGVucyhsZW5zOiBJbnNwZWN0TGVucyk6IHZvaWQge1xuICAgIHRoaXMuaW5zcGVjdExlbnMgPSBsZW5zO1xuICAgIHRoaXMudXBkYXRlQXJjVGV4dHMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDaGltZXMoY2hpbWVzOiBDaGltZVVubG9ja1tdKTogdm9pZCB7XG4gICAgdGhpcy5jaGltZXNTdGF0ZSA9IGNoaW1lcztcbiAgICB0aGlzLnJlZnJlc2hDaGltZVNwcml0ZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBwdWxzZUJhcihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4ID49IDAgJiYgaW5kZXggPCB0aGlzLmJhcnMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmJhcnNbaW5kZXhdLnB1bHNlID0gMTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJhcnNbaW5kZXhdO1xuICAgICAgdGhpcy5zcGF3blJpbmcoYi54LCBiLmJhc2VZIC0gYi5oZWlnaHQgKiAwLjYsIDQ4ICogdGhpcy51aVNjYWxlLCAweGZmYzY1Yyk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKGIueCwgYi5iYXNlWSAtIGIuaGVpZ2h0LCA4LCAweGZmZDI3NSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlNZWxvZHlBbmltYXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5tZWxvZHlQbGF5VGltZXIgPSAxLjY7XG4gICAgdGhpcy50YXJnZXRHZWFyU3BlZWQgPSAxLjQ7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN5bnRoZXNpc1N1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5zb2x2ZWQgPSB0cnVlO1xuICAgIHRoaXMuY2VsZWJyYXRlVGltZXIgPSAyLjQ7XG4gICAgdGhpcy50YXJnZXRHZWFyU3BlZWQgPSAyLjY7XG4gICAgdGhpcy51cGRhdGVUYXJnZXRDaGFtYmVyVGV4dCgpO1xuXG4gICAgLy8gR29sZGVuIHJpbmdzICYgY2VsZWJyYXRvcnkgc3BhcmtzIGZyb20gY3lsaW5kZXIgYW5kIHRhcmdldCBjaGFtYmVyXG4gICAgdGhpcy5zcGF3blJpbmcodGhpcy50YXJnZXRDaGFtYmVyWCwgdGhpcy50YXJnZXRDaGFtYmVyWSwgMTMwICogdGhpcy51aVNjYWxlLCAweDZlZjA5Yyk7XG4gICAgdGhpcy5zcGF3blJpbmcodGhpcy5jZW50ZXJYLCB0aGlzLmN5bFkgLSA0MCAqIHRoaXMudWlTY2FsZSwgMTYwICogdGhpcy51aVNjYWxlLCAweGZmY2Y2Yik7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnRhcmdldENoYW1iZXJYLCB0aGlzLnRhcmdldENoYW1iZXJZLCAyOCwgMHhmZmUwODIpO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5jZW50ZXJYLCB0aGlzLmN5bFkgLSAyMCAqIHRoaXMudWlTY2FsZSwgMjAsIDB4N2VmNWE4KTtcbiAgICB0aGlzLmJhcnMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi5wdWxzZSA9IDE7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckdlYXJKYW0oKTogdm9pZCB7XG4gICAgdGhpcy5qYW1UaW1lciA9IDAuODU7XG4gICAgdGhpcy5nZWFyU3BlZWQgPSAwO1xuICAgIHRoaXMudGFyZ2V0R2VhclNwZWVkID0gMC40NTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDA4KTtcbiAgICAvLyBTcGFya3MgZnJvbSBib3RoIGdlYXIgcGFpcnNcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuZ2VhckxlZnRTbWFsbC54LCB0aGlzLmdlYXJMZWZ0U21hbGwueSwgMTgsIDB4ZmY2MjM4KTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuZ2VhclJpZ2h0U21hbGwueCwgdGhpcy5nZWFyUmlnaHRTbWFsbC55LCAxOCwgMHhmZjkzNDIpO1xuICAgIHRoaXMuc3Bhd25SaW5nKHRoaXMuZ2VhckxlZnRTbWFsbC54LCB0aGlzLmdlYXJMZWZ0U21hbGwueSwgNzAgKiB0aGlzLnVpU2NhbGUsIDB4ZmY1MjM4KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ2hpbWVSaW5nRWZmZWN0KGNoaW1lSWQ6ICdjcnlzdGFsJyB8ICdjZWxlc3RpYWwnKTogdm9pZCB7XG4gICAgY29uc3Qgc3ByaXRlID0gY2hpbWVJZCA9PT0gJ2NyeXN0YWwnID8gdGhpcy5jaGltZUNyeXN0YWwgOiB0aGlzLmNoaW1lQ2VsZXN0aWFsO1xuICAgIHRoaXMuc3Bhd25SaW5nKHNwcml0ZS54LCBzcHJpdGUueSArIDQ1ICogdGhpcy51aVNjYWxlLCA4NSAqIHRoaXMudWlTY2FsZSwgMHhmZmU0OGEpO1xuICAgIHRoaXMuc3Bhd25TcGFya3Moc3ByaXRlLngsIHNwcml0ZS55ICsgNDUgKiB0aGlzLnVpU2NhbGUsIDE0LCAweGZmZjBiMyk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXItc2NhbGUgd29ya3Nob3AgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gV2FybSBkYXJrIHZpZ25ldHRlIHRvIG1ha2UgYnJhc3MgJiBnbG93aW5nIHR1YmVzIHBvcFxuICAgIHRoaXMudmlnbmV0dGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxTdHlsZSgweDExMDkwNSwgMC40Mik7XG4gICAgdGhpcy52aWduZXR0ZUdmeC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFJlc2VydmUgdG9wIGJhciAofjU0cHgpIGFuZCBib3R0b20gZm9ybXVsYSBjb25zb2xlICh+MjEwcHggZGVza3RvcCwgfjE1OHB4IHNob3J0IGxhbmRzY2FwZSlcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MDtcbiAgICBjb25zdCB0b3BNYXJnaW4gPSBjb21wYWN0ID8gNDQgOiA2MDtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gY29tcGFjdCA/IDE1NiA6IHcgPCA4NjAgPyAyNTUgOiAyMTA7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDE0MCwgaCAtIHRvcE1hcmdpbiAtIGJvdHRvbVJlc2VydmUpO1xuICAgIGNvbnN0IHVzYWJsZUNlbnRlclkgPSB0b3BNYXJnaW4gKyB1c2FibGVIICogMC41NDtcblxuICAgIHRoaXMudWlTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcgLyAxMTgwLCB1c2FibGVIIC8gMzQwKSwgMC41NSwgMS4xNSk7XG4gICAgdGhpcy5jZW50ZXJYID0gdyAqIDAuNDU1O1xuICAgIHRoaXMuY3lsWSA9IHVzYWJsZUNlbnRlclkgKyA1NiAqIHRoaXMudWlTY2FsZTtcbiAgICB0aGlzLmN5bFdpZHRoID0gNDQwICogdGhpcy51aVNjYWxlO1xuXG4gICAgLy8gQ3lsaW5kZXIgc3ByaXRlICg1MTJ4MTI4IG5hdGl2ZSlcbiAgICB0aGlzLmN5bGluZGVyLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jeWxZKS5zZXRTY2FsZSgwLjkyICogdGhpcy51aVNjYWxlKTtcblxuICAgIC8vIE1lc2hpbmcgZ2VhcnMgZmxhbmtpbmcgdGhlIGN5bGluZGVyXG4gICAgY29uc3QgbGVmdEdlYXJYID0gdGhpcy5jZW50ZXJYIC0gMjQ1ICogdGhpcy51aVNjYWxlO1xuICAgIGNvbnN0IHJpZ2h0R2VhclggPSB0aGlzLmNlbnRlclggKyAyNDUgKiB0aGlzLnVpU2NhbGU7XG4gICAgdGhpcy5nZWFyTGVmdEJpZ1xuICAgICAgLnNldFBvc2l0aW9uKGxlZnRHZWFyWCAtIDQyICogdGhpcy51aVNjYWxlLCB0aGlzLmN5bFkgKyAxMiAqIHRoaXMudWlTY2FsZSlcbiAgICAgIC5zZXRTY2FsZSgwLjU2ICogdGhpcy51aVNjYWxlKTtcbiAgICB0aGlzLmdlYXJMZWZ0U21hbGxcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0R2VhclggKyAzNiAqIHRoaXMudWlTY2FsZSwgdGhpcy5jeWxZIC0gMjIgKiB0aGlzLnVpU2NhbGUpXG4gICAgICAuc2V0U2NhbGUoMC4zMiAqIHRoaXMudWlTY2FsZSk7XG5cbiAgICB0aGlzLmdlYXJSaWdodEJpZ1xuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0R2VhclggKyA0MiAqIHRoaXMudWlTY2FsZSwgdGhpcy5jeWxZICsgMTIgKiB0aGlzLnVpU2NhbGUpXG4gICAgICAuc2V0U2NhbGUoMC41NiAqIHRoaXMudWlTY2FsZSk7XG4gICAgdGhpcy5nZWFyUmlnaHRTbWFsbFxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0R2VhclggLSAzNiAqIHRoaXMudWlTY2FsZSwgdGhpcy5jeWxZIC0gMjIgKiB0aGlzLnVpU2NhbGUpXG4gICAgICAuc2V0U2NhbGUoMC4zMiAqIHRoaXMudWlTY2FsZSk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIENoaW1lIEhhbmdpbmcgUG9zaXRpb25zIChmbGFua2luZyBvdXRlciBsZWZ0ICYgcmlnaHQgc3R1ZGlvIGFyY2hlcywgY2xlYXIgb2YgVGFyZ2V0IENoYW1iZXIpXG4gICAgY29uc3QgYXJjaFRvcFkgPSB0b3BNYXJnaW4gKyA4ICogdGhpcy51aVNjYWxlO1xuICAgIGNvbnN0IGxlZnRDaGltZVggPSBNYXRoLm1heCg2NiAqIHRoaXMudWlTY2FsZSwgdyAqIDAuMDk1KTtcbiAgICBjb25zdCByaWdodENoaW1lWCA9IE1hdGgubWluKHcgLSA2NiAqIHRoaXMudWlTY2FsZSwgdyAqIDAuOTA1KTtcbiAgICB0aGlzLmNoaW1lQ3J5c3RhbFxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRDaGltZVgsIGFyY2hUb3BZKVxuICAgICAgLnNldFNjYWxlKDAuNTQgKiB0aGlzLnVpU2NhbGUpO1xuICAgIHRoaXMuY2hpbWVDcnlzdGFsTGFiZWwuc2V0UG9zaXRpb24oXG4gICAgICB0aGlzLmNoaW1lQ3J5c3RhbC54LFxuICAgICAgdGhpcy5jaGltZUNyeXN0YWwueSArIDE0MiAqIHRoaXMudWlTY2FsZVxuICAgICk7XG5cbiAgICB0aGlzLmNoaW1lQ2VsZXN0aWFsXG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRDaGltZVgsIGFyY2hUb3BZKVxuICAgICAgLnNldFNjYWxlKDAuNDQgKiB0aGlzLnVpU2NhbGUpO1xuICAgIHRoaXMuY2hpbWVDZWxlc3RpYWxMYWJlbC5zZXRQb3NpdGlvbihcbiAgICAgIHRoaXMuY2hpbWVDZWxlc3RpYWwueCxcbiAgICAgIHRoaXMuY2hpbWVDZWxlc3RpYWwueSArIDEyNCAqIHRoaXMudWlTY2FsZVxuICAgICk7XG5cbiAgICAvLyBQb3NpdGlvbiA0IE5vdGUtU3RlcCBCYXJzIGV2ZW5seSBhY3Jvc3MgY3lsaW5kZXJcbiAgICBjb25zdCBiYXJTcGFuID0gMzEwICogdGhpcy51aVNjYWxlO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMuY2VudGVyWCAtIGJhclNwYW4gLyAyO1xuICAgIGNvbnN0IHN0ZXBYID0gYmFyU3BhbiAvIDM7XG4gICAgY29uc3QgYmFyQmFzZVkgPSB0aGlzLmN5bFkgLSAzOCAqIHRoaXMudWlTY2FsZTtcblxuICAgIHRoaXMuYmFycy5mb3JFYWNoKChiYXIsIGkpID0+IHtcbiAgICAgIGJhci54ID0gc3RhcnRYICsgaSAqIHN0ZXBYO1xuICAgICAgYmFyLmJhc2VZID0gYmFyQmFzZVk7XG4gICAgICBiYXIuaGl0Wm9uZS5zZXRQb3NpdGlvbihiYXIueCwgYmFyQmFzZVkgLSA2NCAqIHRoaXMudWlTY2FsZSk7XG4gICAgICBiYXIuaGl0Wm9uZS5zZXRTaXplKDc0ICogdGhpcy51aVNjYWxlLCAxNDUgKiB0aGlzLnVpU2NhbGUpO1xuICAgICAgYmFyLmxhYmVsSW5kZXguc2V0UG9zaXRpb24oYmFyLngsIGJhckJhc2VZICsgMTYgKiB0aGlzLnVpU2NhbGUpO1xuICAgICAgYmFyLmxhYmVsSW5kZXguc2V0Rm9udFNpemUoYCR7TWF0aC5tYXgoMTIsIE1hdGgucm91bmQoMTUgKiB0aGlzLnVpU2NhbGUpKX1weGApO1xuICAgICAgYmFyLmxhYmVsVmFsdWUuc2V0Rm9udFNpemUoYCR7TWF0aC5tYXgoMTEsIE1hdGgucm91bmQoMTMgKiB0aGlzLnVpU2NhbGUpKX1weGApO1xuICAgIH0pO1xuXG4gICAgLy8gVGFyZ2V0IFRlcm0gU3ludGhlc2lzIENoYW1iZXIgb24gcmlnaHQgc2lkZVxuICAgIHRoaXMudGFyZ2V0Q2hhbWJlclggPSBNYXRoLm1pbihyaWdodENoaW1lWCAtIDE0MCAqIHRoaXMudWlTY2FsZSwgdGhpcy5jZW50ZXJYICsgMzM1ICogdGhpcy51aVNjYWxlKTtcbiAgICB0aGlzLnRhcmdldENoYW1iZXJZID0gYmFyQmFzZVkgLSA1OCAqIHRoaXMudWlTY2FsZTtcbiAgICB0aGlzLnRhcmdldEhlYWRlclRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnRhcmdldENoYW1iZXJYLCB0aGlzLnRhcmdldENoYW1iZXJZIC0gNDYgKiB0aGlzLnVpU2NhbGUpXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5tYXgoMTIsIE1hdGgucm91bmQoMTQgKiB0aGlzLnVpU2NhbGUpKX1weGApO1xuICAgIHRoaXMudGFyZ2V0VmFsdWVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy50YXJnZXRDaGFtYmVyWCwgdGhpcy50YXJnZXRDaGFtYmVyWSArIDggKiB0aGlzLnVpU2NhbGUpXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5tYXgoMTQsIE1hdGgucm91bmQoMTggKiB0aGlzLnVpU2NhbGUpKX1weGApO1xuXG4gICAgY29uc3QgbGFzdEJhclggPSB0aGlzLmJhcnNbM10/LnggPz8gdGhpcy5jZW50ZXJYICsgMTUwICogdGhpcy51aVNjYWxlO1xuICAgIGNvbnN0IGxlYXBNaWRYID0gKGxhc3RCYXJYICsgMjYgKiB0aGlzLnVpU2NhbGUgKyAodGhpcy50YXJnZXRDaGFtYmVyWCAtIDcyICogdGhpcy51aVNjYWxlKSkgKiAwLjU7XG4gICAgdGhpcy5sZWFwQmFkZ2VUZXh0XG4gICAgICAuc2V0UG9zaXRpb24obGVhcE1pZFgsIHRoaXMudGFyZ2V0Q2hhbWJlclkgLSA2NCAqIHRoaXMudWlTY2FsZSlcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCgxMSAqIHRoaXMudWlTY2FsZSkpfXB4YCk7XG5cbiAgICB0aGlzLmN5bGluZGVyVGl0bGVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmN5bFkgKyA1NiAqIHRoaXMudWlTY2FsZSlcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCgxMiAqIHRoaXMudWlTY2FsZSkpfXB4YCk7XG5cbiAgICB0aGlzLnVwZGF0ZUJhclRhcmdldHMoKTtcbiAgICB0aGlzLnVwZGF0ZUFyY1RleHRzKCk7XG4gICAgdGhpcy5yZWZyZXNoQ2hpbWVTcHJpdGVzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJhclRhcmdldHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRQdXp6bGUgfHwgdGhpcy5iYXJzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHRlcm1zID0gdGhpcy5jdXJyZW50UHV6emxlLnRlcm1zO1xuICAgIGNvbnN0IG1pblZhbCA9IE1hdGgubWluKC4uLnRlcm1zKTtcbiAgICBjb25zdCBtYXhWYWwgPSBNYXRoLm1heCguLi50ZXJtcyk7XG4gICAgY29uc3Qgc3BhbiA9IE1hdGgubWF4KDFlLTYsIG1heFZhbCAtIG1pblZhbCk7XG4gICAgY29uc3QgbWluSCA9IDM4ICogdGhpcy51aVNjYWxlO1xuICAgIGNvbnN0IG1heEggPSAxMjIgKiB0aGlzLnVpU2NhbGU7XG5cbiAgICB0ZXJtcy5mb3JFYWNoKCh0LCBpKSA9PiB7XG4gICAgICBjb25zdCBub3JtID0gKHQgLSBtaW5WYWwpIC8gc3BhbjtcbiAgICAgIHRoaXMuYmFyc1tpXS50YXJnZXRIZWlnaHQgPSBtaW5IICsgbm9ybSAqIChtYXhIIC0gbWluSCk7XG4gICAgICB0aGlzLmJhcnNbaV0ubGFiZWxWYWx1ZS5zZXRUZXh0KGAke2Zvcm1hdE51bSh0KX1gKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQXJjVGV4dHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRQdXp6bGUgfHwgdGhpcy5hcmNUZXh0cy5sZW5ndGggPCAzKSByZXR1cm47XG4gICAgY29uc3QgdGVybXMgPSB0aGlzLmN1cnJlbnRQdXp6bGUudGVybXM7XG5cbiAgICBpZiAodGhpcy5pbnNwZWN0TGVucyA9PT0gJ29mZicpIHtcbiAgICAgIHRoaXMuYXJjVGV4dHMuZm9yRWFjaCgodCkgPT4gdC5zZXRWaXNpYmxlKGZhbHNlKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZGlmZnMgPSBbdGVybXNbMV0gLSB0ZXJtc1swXSwgdGVybXNbMl0gLSB0ZXJtc1sxXSwgdGVybXNbM10gLSB0ZXJtc1syXV07XG4gICAgY29uc3QgcmF0aW9zID0gW1xuICAgICAgdGVybXNbMF0gIT09IDAgPyB0ZXJtc1sxXSAvIHRlcm1zWzBdIDogMCxcbiAgICAgIHRlcm1zWzFdICE9PSAwID8gdGVybXNbMl0gLyB0ZXJtc1sxXSA6IDAsXG4gICAgICB0ZXJtc1syXSAhPT0gMCA/IHRlcm1zWzNdIC8gdGVybXNbMl0gOiAwLFxuICAgIF07XG5cbiAgICBjb25zdCBkaWZmc0NvbnN0ID1cbiAgICAgIE1hdGguYWJzKGRpZmZzWzBdIC0gZGlmZnNbMV0pIDwgMWUtNCAmJiBNYXRoLmFicyhkaWZmc1sxXSAtIGRpZmZzWzJdKSA8IDFlLTQ7XG4gICAgY29uc3QgcmF0aW9zQ29uc3QgPVxuICAgICAgTWF0aC5hYnMocmF0aW9zWzBdIC0gcmF0aW9zWzFdKSA8IDFlLTQgJiYgTWF0aC5hYnMocmF0aW9zWzFdIC0gcmF0aW9zWzJdKSA8IDFlLTQ7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hcmNUZXh0c1tpXTtcbiAgICAgIHR4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgY29uc3QgYjEgPSB0aGlzLmJhcnNbaV07XG4gICAgICBjb25zdCBiMiA9IHRoaXMuYmFyc1tpICsgMV07XG4gICAgICBjb25zdCBtaWRYID0gKGIxLnggKyBiMi54KSAqIDAuNTtcbiAgICAgIGNvbnN0IHRvcFkgPSBiMS5iYXNlWSAtIE1hdGgubWF4KGIxLnRhcmdldEhlaWdodCwgYjIudGFyZ2V0SGVpZ2h0KSAtIDQyICogdGhpcy51aVNjYWxlO1xuICAgICAgdHh0LnNldFBvc2l0aW9uKG1pZFgsIHRvcFkpO1xuICAgICAgdHh0LnNldEZvbnRTaXplKGAke01hdGgubWF4KDExLCBNYXRoLnJvdW5kKDEyICogdGhpcy51aVNjYWxlKSl9cHhgKTtcblxuICAgICAgaWYgKHRoaXMuaW5zcGVjdExlbnMgPT09ICdkaWZmJykge1xuICAgICAgICBjb25zdCBkID0gZGlmZnNbaV07XG4gICAgICAgIGNvbnN0IHNpZ24gPSBkID49IDAgPyAnKycgOiAnJztcbiAgICAgICAgdHh0LnNldFRleHQoYCR7c2lnbn0ke2Zvcm1hdE51bShkKX1gKTtcbiAgICAgICAgdHh0LnNldENvbG9yKGRpZmZzQ29uc3QgPyAnIzdlZmZhZCcgOiAnI2UwYTk3YScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgciA9IHJhdGlvc1tpXTtcbiAgICAgICAgdHh0LnNldFRleHQoYFx1MDBENyR7Zm9ybWF0TnVtKHIpfWApO1xuICAgICAgICB0eHQuc2V0Q29sb3IocmF0aW9zQ29uc3QgPyAnIzc2ZjdlYicgOiAnI2UwYTk3YScpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGFyZ2V0Q2hhbWJlclRleHQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRQdXp6bGUpIHJldHVybjtcbiAgICBjb25zdCBzdWIgPSBmb3JtYXRTdWJzY3JpcHQodGhpcy5jdXJyZW50UHV6emxlLnRhcmdldE4pO1xuICAgIHRoaXMudGFyZ2V0SGVhZGVyVGV4dC5zZXRUZXh0KGBUQVJHRVQgYSR7c3VifWApO1xuICAgIGlmICh0aGlzLnNvbHZlZCkge1xuICAgICAgdGhpcy50YXJnZXRWYWx1ZVRleHQuc2V0VGV4dChgJHtmb3JtYXROdW0odGhpcy5jdXJyZW50UHV6emxlLnRhcmdldFZhbHVlKX0gSHpgKTtcbiAgICAgIHRoaXMudGFyZ2V0VmFsdWVUZXh0LnNldENvbG9yKCcjN2VmZmFkJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGFyZ2V0VmFsdWVUZXh0LnNldFRleHQoYD8gSHpgKTtcbiAgICAgIHRoaXMudGFyZ2V0VmFsdWVUZXh0LnNldENvbG9yKCcjZmZlOGI2Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQ2hpbWVTcHJpdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNyeXN0YWwgPSB0aGlzLmNoaW1lc1N0YXRlLmZpbmQoKGMpID0+IGMuaWQgPT09ICdjcnlzdGFsJyk7XG4gICAgY29uc3QgY2VsZXN0aWFsID0gdGhpcy5jaGltZXNTdGF0ZS5maW5kKChjKSA9PiBjLmlkID09PSAnY2VsZXN0aWFsJyk7XG5cbiAgICBpZiAoY3J5c3RhbD8udW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuY2hpbWVDcnlzdGFsLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoY3J5c3RhbC5lbmFibGVkID8gMSA6IDAuNDUpO1xuICAgICAgdGhpcy5jaGltZUNyeXN0YWwuY2xlYXJUaW50KCk7XG4gICAgICB0aGlzLmNoaW1lQ3J5c3RhbExhYmVsXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRUZXh0KGNyeXN0YWwuZW5hYmxlZCA/ICdDcnlzdGFsOiBPTicgOiAnQ3J5c3RhbDogT0ZGJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2hpbWVDcnlzdGFsLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMC4xOCkuc2V0VGludCgweDRhMzUyMCk7XG4gICAgICB0aGlzLmNoaW1lQ3J5c3RhbExhYmVsLnNldFZpc2libGUodHJ1ZSkuc2V0VGV4dCgnNS1TdHJlYWsgQ2hpbWUnKTtcbiAgICB9XG5cbiAgICBpZiAoY2VsZXN0aWFsPy51bmxvY2tlZCkge1xuICAgICAgdGhpcy5jaGltZUNlbGVzdGlhbC5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKGNlbGVzdGlhbC5lbmFibGVkID8gMSA6IDAuNDUpO1xuICAgICAgdGhpcy5jaGltZUNlbGVzdGlhbC5jbGVhclRpbnQoKTtcbiAgICAgIHRoaXMuY2hpbWVDZWxlc3RpYWxMYWJlbFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChjZWxlc3RpYWwuZW5hYmxlZCA/ICdBc3Ryb2xhYmU6IE9OJyA6ICdBc3Ryb2xhYmU6IE9GRicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoaW1lQ2VsZXN0aWFsLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMC4xOCkuc2V0VGludCgweDRhMzUyMCk7XG4gICAgICB0aGlzLmNoaW1lQ2VsZXN0aWFsTGFiZWwuc2V0VmlzaWJsZSh0cnVlKS5zZXRUZXh0KCcxMC1TdHJlYWsgQ2hpbWUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNDUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICBjb2xvcixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SaW5nKHg6IG51bWJlciwgeTogbnVtYmVyLCBtYXhSYWRpdXM6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgICBtYXhSYWRpdXMsXG4gICAgICBhbHBoYTogMC45LFxuICAgICAgY29sb3IsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuXG4gICAgLy8gRGVjYXkgY2VsZWJyYXRpb24gJiBtZWxvZHkgdGltZXJzXG4gICAgaWYgKHRoaXMuY2VsZWJyYXRlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNlbGVicmF0ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jZWxlYnJhdGVUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLmNlbGVicmF0ZVRpbWVyID09PSAwKSB0aGlzLnRhcmdldEdlYXJTcGVlZCA9IDAuNDU7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1lbG9keVBsYXlUaW1lciA+IDApIHtcbiAgICAgIHRoaXMubWVsb2R5UGxheVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5tZWxvZHlQbGF5VGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5tZWxvZHlQbGF5VGltZXIgPT09IDApIHRoaXMudGFyZ2V0R2VhclNwZWVkID0gMC40NTtcbiAgICB9XG5cbiAgICAvLyBHZWFyIHJvdGF0aW9uICYgamFtIHNoYWtlXG4gICAgaWYgKHRoaXMuamFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmphbVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5qYW1UaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IGppdHRlciA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDc1KSAqIDAuMDg7XG4gICAgICB0aGlzLmdlYXJMZWZ0QmlnLnJvdGF0aW9uICs9IGppdHRlcjtcbiAgICAgIHRoaXMuZ2VhckxlZnRTbWFsbC5yb3RhdGlvbiAtPSBqaXR0ZXIgKiAxLjQ7XG4gICAgICB0aGlzLmdlYXJSaWdodEJpZy5yb3RhdGlvbiAtPSBqaXR0ZXI7XG4gICAgICB0aGlzLmdlYXJSaWdodFNtYWxsLnJvdGF0aW9uICs9IGppdHRlciAqIDEuNDtcblxuICAgICAgY29uc3QgZmxhc2hSZWQgPSBNYXRoLmZsb29yKHRoaXMuamFtVGltZXIgKiAxOCkgJSAyID09PSAwO1xuICAgICAgaWYgKGZsYXNoUmVkKSB7XG4gICAgICAgIHRoaXMuZ2VhckxlZnRTbWFsbC5zZXRUaW50KDB4ZmY1YTNjKTtcbiAgICAgICAgdGhpcy5nZWFyUmlnaHRTbWFsbC5zZXRUaW50KDB4ZmY1YTNjKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2VhckxlZnRTbWFsbC5jbGVhclRpbnQoKTtcbiAgICAgICAgdGhpcy5nZWFyUmlnaHRTbWFsbC5jbGVhclRpbnQoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmphbVRpbWVyID09PSAwKSB7XG4gICAgICAgIHRoaXMuZ2VhckxlZnRTbWFsbC5jbGVhclRpbnQoKTtcbiAgICAgICAgdGhpcy5nZWFyUmlnaHRTbWFsbC5jbGVhclRpbnQoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5nZWFyU3BlZWQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5nZWFyU3BlZWQsIHRoaXMudGFyZ2V0R2VhclNwZWVkLCBNYXRoLm1pbigxLCBkdCAqIDQpKTtcbiAgICAgIHRoaXMuZ2VhckxlZnRCaWcucm90YXRpb24gKz0gdGhpcy5nZWFyU3BlZWQgKiBkdDtcbiAgICAgIHRoaXMuZ2VhckxlZnRTbWFsbC5yb3RhdGlvbiAtPSB0aGlzLmdlYXJTcGVlZCAqIDEuNjUgKiBkdDtcbiAgICAgIHRoaXMuZ2VhclJpZ2h0QmlnLnJvdGF0aW9uIC09IHRoaXMuZ2VhclNwZWVkICogZHQ7XG4gICAgICB0aGlzLmdlYXJSaWdodFNtYWxsLnJvdGF0aW9uICs9IHRoaXMuZ2VhclNwZWVkICogMS42NSAqIGR0O1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBwZW5kdWx1bSBzd2F5IG9uIGhhbmdpbmcgY2hpbWVzXG4gICAgdGhpcy5jaGltZUNyeXN0YWwucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjQpICogMC4wNDtcbiAgICB0aGlzLmNoaW1lQ2VsZXN0aWFsLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMS4xICsgMS4yKSAqIDAuMDQ1O1xuXG4gICAgLy8gU21vb3RobHkgaW50ZXJwb2xhdGUgYmFyIGhlaWdodHMgJiBkZWNheSBwdWxzZXNcbiAgICBmb3IgKGNvbnN0IGJhciBvZiB0aGlzLmJhcnMpIHtcbiAgICAgIGJhci5oZWlnaHQgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYmFyLmhlaWdodCwgYmFyLnRhcmdldEhlaWdodCwgTWF0aC5taW4oMSwgZHQgKiA4KSk7XG4gICAgICBpZiAoYmFyLnB1bHNlID4gMCkge1xuICAgICAgICBiYXIucHVsc2UgPSBNYXRoLm1heCgwLCBiYXIucHVsc2UgLSBkdCAqIDIuMik7XG4gICAgICB9XG4gICAgICBiYXIubGFiZWxWYWx1ZS5zZXRQb3NpdGlvbihiYXIueCwgYmFyLmJhc2VZIC0gYmFyLmhlaWdodCAtIDE2ICogdGhpcy51aVNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZHVzdCBtb3Rlc1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIGQueCArPSAoZC52eCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyArIGQucGhhc2UpICogNikgKiBkdDtcbiAgICAgIGQueSArPSBkLnZ5ICogZHQ7XG4gICAgICBpZiAoZC55IDwgLTEwKSB7XG4gICAgICAgIGQueSA9IGggKyAxMDtcbiAgICAgICAgZC54ID0gTWF0aC5yYW5kb20oKSAqIHc7XG4gICAgICB9XG4gICAgICBpZiAoZC54IDwgLTEwKSBkLnggPSB3ICsgMTA7XG4gICAgICBpZiAoZC54ID4gdyArIDEwKSBkLnggPSAtMTA7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwYXJrc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ5ICs9IDI2MCAqIGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBleHBhbmRpbmcgY2hpbWUgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaW5ncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmluZ3NbaV07XG4gICAgICByLnJhZGl1cyA9IFBoYXNlci5NYXRoLkxpbmVhcihyLnJhZGl1cywgci5tYXhSYWRpdXMsIE1hdGgubWluKDEsIGR0ICogNSkpO1xuICAgICAgci5hbHBoYSAtPSBkdCAqIDEuMztcbiAgICAgIGlmIChyLmFscGhhIDw9IDAuMDIpIHtcbiAgICAgICAgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdHcmFwaGljcygpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3R3JhcGhpY3MoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMudWlTY2FsZTtcblxuICAgIC8vIDEuIENoYXNzaXMgJiBNYWhvZ2FueSBDcmFkbGVcbiAgICB0aGlzLmNoYXNzaXNHZnguY2xlYXIoKTtcbiAgICBjb25zdCBjcmFkbGVXID0gNTQwICogcztcbiAgICBjb25zdCBjcmFkbGVIID0gMzggKiBzO1xuICAgIHRoaXMuY2hhc3Npc0dmeC5maWxsU3R5bGUoMHgyODE2MGMsIDAuOTQpO1xuICAgIHRoaXMuY2hhc3Npc0dmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmNlbnRlclggLSBjcmFkbGVXIC8gMixcbiAgICAgIHRoaXMuY3lsWSArIDI4ICogcyxcbiAgICAgIGNyYWRsZVcsXG4gICAgICBjcmFkbGVILFxuICAgICAgMTAgKiBzXG4gICAgKTtcbiAgICB0aGlzLmNoYXNzaXNHZngubGluZVN0eWxlKDIuNSAqIHMsIDB4ZDM5YjQzLCAwLjkpO1xuICAgIHRoaXMuY2hhc3Npc0dmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuY2VudGVyWCAtIGNyYWRsZVcgLyAyLFxuICAgICAgdGhpcy5jeWxZICsgMjggKiBzLFxuICAgICAgY3JhZGxlVyxcbiAgICAgIGNyYWRsZUgsXG4gICAgICAxMCAqIHNcbiAgICApO1xuXG4gICAgLy8gVGFyZ2V0IFRlcm0gU3ludGhlc2lzIENoYW1iZXIgKE9ybmF0ZSBCcmFzcyBWYWN1dW0gVHViZSBCb3gpXG4gICAgY29uc3QgYm94VyA9IDEzNiAqIHM7XG4gICAgY29uc3QgYm94SCA9IDEyOCAqIHM7XG4gICAgY29uc3QgY2hhbWJlckNvbG9yID0gdGhpcy5zb2x2ZWQgPyAweDE2MzgyNCA6IDB4MjIxMzBiO1xuICAgIGNvbnN0IGNoYW1iZXJCb3JkZXIgPSB0aGlzLnNvbHZlZCA/IDB4NmVmMDljIDogMHhkMzliNDM7XG4gICAgdGhpcy5jaGFzc2lzR2Z4LmZpbGxTdHlsZShjaGFtYmVyQ29sb3IsIDAuOTIpO1xuICAgIHRoaXMuY2hhc3Npc0dmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLnRhcmdldENoYW1iZXJYIC0gYm94VyAvIDIsXG4gICAgICB0aGlzLnRhcmdldENoYW1iZXJZIC0gYm94SCAvIDIsXG4gICAgICBib3hXLFxuICAgICAgYm94SCxcbiAgICAgIDE0ICogc1xuICAgICk7XG4gICAgdGhpcy5jaGFzc2lzR2Z4LmxpbmVTdHlsZSgyLjUgKiBzLCBjaGFtYmVyQm9yZGVyLCAwLjk1KTtcbiAgICB0aGlzLmNoYXNzaXNHZnguc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLnRhcmdldENoYW1iZXJYIC0gYm94VyAvIDIsXG4gICAgICB0aGlzLnRhcmdldENoYW1iZXJZIC0gYm94SCAvIDIsXG4gICAgICBib3hXLFxuICAgICAgYm94SCxcbiAgICAgIDE0ICogc1xuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgZ2xvd2luZyBmaWxhbWVudCBpbnNpZGUgdGFyZ2V0IGNoYW1iZXJcbiAgICBjb25zdCBnbG93UHVsc2UgPSAwLjI1ICsgMC4xMiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDMpO1xuICAgIHRoaXMuY2hhc3Npc0dmeC5maWxsU3R5bGUodGhpcy5zb2x2ZWQgPyAweDZlZjA5YyA6IDB4ZmZiODRkLCBnbG93UHVsc2UpO1xuICAgIHRoaXMuY2hhc3Npc0dmeC5maWxsQ2lyY2xlKHRoaXMudGFyZ2V0Q2hhbWJlclgsIHRoaXMudGFyZ2V0Q2hhbWJlclkgKyA0ICogcywgMzggKiBzKTtcblxuICAgIC8vIERhc2hlZCBFeHBsaWNpdCBMZWFwIENvbm5lY3RvciBmcm9tIGE0IHRvIFRhcmdldCBDaGFtYmVyXG4gICAgaWYgKHRoaXMuYmFycy5sZW5ndGggPT09IDQpIHtcbiAgICAgIGNvbnN0IGI0ID0gdGhpcy5iYXJzWzNdO1xuICAgICAgY29uc3Qgc3RhcnRYID0gYjQueCArIDI0ICogcztcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IGI0LmJhc2VZIC0gYjQuaGVpZ2h0ICogMC42NTtcbiAgICAgIGNvbnN0IGVuZFggPSB0aGlzLnRhcmdldENoYW1iZXJYIC0gYm94VyAvIDIgLSA0ICogcztcbiAgICAgIGNvbnN0IGVuZFkgPSB0aGlzLnRhcmdldENoYW1iZXJZO1xuICAgICAgdGhpcy5jaGFzc2lzR2Z4LmxpbmVTdHlsZSgyICogcywgdGhpcy5zb2x2ZWQgPyAweDZlZjA5YyA6IDB4ZjJjODc5LCAwLjc1KTtcbiAgICAgIGNvbnN0IHNlZ3MgPSAxMDtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgc2VnczsgayArPSAyKSB7XG4gICAgICAgIGNvbnN0IHQwID0gayAvIHNlZ3M7XG4gICAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGsgKyAxKSAvIHNlZ3MpO1xuICAgICAgICBjb25zdCB4MCA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFgsIGVuZFgsIHQwKTtcbiAgICAgICAgY29uc3QgeTAgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRZLCBlbmRZLCB0MCkgLSBNYXRoLnNpbih0MCAqIE1hdGguUEkpICogMjYgKiBzO1xuICAgICAgICBjb25zdCB4MSA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFgsIGVuZFgsIHQxKTtcbiAgICAgICAgY29uc3QgeTEgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRZLCBlbmRZLCB0MSkgLSBNYXRoLnNpbih0MSAqIE1hdGguUEkpICogMjYgKiBzO1xuICAgICAgICB0aGlzLmNoYXNzaXNHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuY2hhc3Npc0dmeC5tb3ZlVG8oeDAsIHkwKTtcbiAgICAgICAgdGhpcy5jaGFzc2lzR2Z4LmxpbmVUbyh4MSwgeTEpO1xuICAgICAgICB0aGlzLmNoYXNzaXNHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIEdsb3dpbmcgTm90ZS1TdGVwIEJhcnMgKGExLi5hNClcbiAgICB0aGlzLmJhcnNHZnguY2xlYXIoKTtcbiAgICBjb25zdCBiYXJXID0gMzQgKiBzO1xuICAgIGZvciAoY29uc3QgYmFyIG9mIHRoaXMuYmFycykge1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkQmFyID09PSBiYXIuaW5kZXg7XG4gICAgICBjb25zdCBnbG93RXh0cmEgPSBiYXIucHVsc2UgKiAwLjU1ICsgKGlzSG92ZXJlZCA/IDAuMjUgOiAwKTtcblxuICAgICAgLy8gT3V0ZXIgZ2xhc3MgdHViZSBjYXNpbmdcbiAgICAgIHRoaXMuYmFyc0dmeC5maWxsU3R5bGUoMHgxNjBjMDcsIDAuODUpO1xuICAgICAgdGhpcy5iYXJzR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgYmFyLnggLSBiYXJXIC8gMiAtIDMgKiBzLFxuICAgICAgICBiYXIuYmFzZVkgLSBiYXIuaGVpZ2h0IC0gNCAqIHMsXG4gICAgICAgIGJhclcgKyA2ICogcyxcbiAgICAgICAgYmFyLmhlaWdodCArIDYgKiBzLFxuICAgICAgICA4ICogc1xuICAgICAgKTtcblxuICAgICAgLy8gSW5uZXIgZ2xvd2luZyBhbWJlci9nb2xkIGZpbGFtZW50IGJhclxuICAgICAgY29uc3QgZmlsbENvbG9yID0gdGhpcy5zb2x2ZWQgPyAweDc2ZjBhNSA6IGJhci5wdWxzZSA+IDAuMiA/IDB4ZmZlNDhmIDogMHhmZmIzNDc7XG4gICAgICB0aGlzLmJhcnNHZnguZmlsbFN0eWxlKGZpbGxDb2xvciwgTWF0aC5taW4oMSwgMC43OCArIGdsb3dFeHRyYSkpO1xuICAgICAgdGhpcy5iYXJzR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgYmFyLnggLSBiYXJXIC8gMixcbiAgICAgICAgYmFyLmJhc2VZIC0gYmFyLmhlaWdodCxcbiAgICAgICAgYmFyVyxcbiAgICAgICAgYmFyLmhlaWdodCxcbiAgICAgICAgNiAqIHNcbiAgICAgICk7XG5cbiAgICAgIC8vIFNwZWN1bGFyIGhpZ2hsaWdodCBzdHJpcCBvbiBsZWZ0IGVkZ2Ugb2YgdHViZVxuICAgICAgdGhpcy5iYXJzR2Z4LmZpbGxTdHlsZSgweGZmZjdkYywgMC40Mik7XG4gICAgICB0aGlzLmJhcnNHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICBiYXIueCAtIGJhclcgLyAyICsgNCAqIHMsXG4gICAgICAgIGJhci5iYXNlWSAtIGJhci5oZWlnaHQgKyA0ICogcyxcbiAgICAgICAgNSAqIHMsXG4gICAgICAgIE1hdGgubWF4KDgsIGJhci5oZWlnaHQgLSA4ICogcyksXG4gICAgICAgIDMgKiBzXG4gICAgICApO1xuXG4gICAgICAvLyBCcmFzcyByaW0gb3V0bGluZSAmIGJhc2UgY2FwXG4gICAgICB0aGlzLmJhcnNHZngubGluZVN0eWxlKDIgKiBzLCBpc0hvdmVyZWQgPyAweGZmZThhMyA6IDB4ZDM5YjQzLCAwLjk1KTtcbiAgICAgIHRoaXMuYmFyc0dmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgYmFyLnggLSBiYXJXIC8gMiAtIDMgKiBzLFxuICAgICAgICBiYXIuYmFzZVkgLSBiYXIuaGVpZ2h0IC0gNCAqIHMsXG4gICAgICAgIGJhclcgKyA2ICogcyxcbiAgICAgICAgYmFyLmhlaWdodCArIDYgKiBzLFxuICAgICAgICA4ICogc1xuICAgICAgKTtcbiAgICAgIHRoaXMuYmFyc0dmeC5maWxsU3R5bGUoMHhjODhkMzIsIDEpO1xuICAgICAgdGhpcy5iYXJzR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgYmFyLnggLSBiYXJXIC8gMiAtIDYgKiBzLFxuICAgICAgICBiYXIuYmFzZVkgLSA0ICogcyxcbiAgICAgICAgYmFyVyArIDEyICogcyxcbiAgICAgICAgOCAqIHMsXG4gICAgICAgIDMgKiBzXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDMuIERpYWdub3N0aWMgQXJjczogRGlmZmVyZW5jZSBTdGVwIEJhcnMgKCtkKSB2cy4gU3BpcmFsIFJhdGlvIFJpbmdzIChcdTAwRDdyKVxuICAgIHRoaXMuYXJjc0dmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmN1cnJlbnRQdXp6bGUgJiYgdGhpcy5pbnNwZWN0TGVucyAhPT0gJ29mZicgJiYgdGhpcy5iYXJzLmxlbmd0aCA9PT0gNCkge1xuICAgICAgY29uc3QgdGVybXMgPSB0aGlzLmN1cnJlbnRQdXp6bGUudGVybXM7XG4gICAgICBjb25zdCBkaWZmcyA9IFt0ZXJtc1sxXSAtIHRlcm1zWzBdLCB0ZXJtc1syXSAtIHRlcm1zWzFdLCB0ZXJtc1szXSAtIHRlcm1zWzJdXTtcbiAgICAgIGNvbnN0IHJhdGlvcyA9IFtcbiAgICAgICAgdGVybXNbMF0gIT09IDAgPyB0ZXJtc1sxXSAvIHRlcm1zWzBdIDogMCxcbiAgICAgICAgdGVybXNbMV0gIT09IDAgPyB0ZXJtc1syXSAvIHRlcm1zWzFdIDogMCxcbiAgICAgICAgdGVybXNbMl0gIT09IDAgPyB0ZXJtc1szXSAvIHRlcm1zWzJdIDogMCxcbiAgICAgIF07XG4gICAgICBjb25zdCBkaWZmc0NvbnN0ID1cbiAgICAgICAgTWF0aC5hYnMoZGlmZnNbMF0gLSBkaWZmc1sxXSkgPCAxZS00ICYmIE1hdGguYWJzKGRpZmZzWzFdIC0gZGlmZnNbMl0pIDwgMWUtNDtcbiAgICAgIGNvbnN0IHJhdGlvc0NvbnN0ID1cbiAgICAgICAgTWF0aC5hYnMocmF0aW9zWzBdIC0gcmF0aW9zWzFdKSA8IDFlLTQgJiYgTWF0aC5hYnMocmF0aW9zWzFdIC0gcmF0aW9zWzJdKSA8IDFlLTQ7XG5cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGIxID0gdGhpcy5iYXJzW2ldO1xuICAgICAgICBjb25zdCBiMiA9IHRoaXMuYmFyc1tpICsgMV07XG4gICAgICAgIGNvbnN0IG1pZFggPSAoYjEueCArIGIyLngpICogMC41O1xuICAgICAgICBjb25zdCBhcmNUb3BZID0gYjEuYmFzZVkgLSBNYXRoLm1heChiMS50YXJnZXRIZWlnaHQsIGIyLnRhcmdldEhlaWdodCkgLSAzNiAqIHM7XG5cbiAgICAgICAgaWYgKHRoaXMuaW5zcGVjdExlbnMgPT09ICdkaWZmJykge1xuICAgICAgICAgIC8vIEdsb3dpbmcgc3RlcCBicmlkZ2UgYXJjIGZvciBjb25zdGFudCBkaWZmZXJlbmNlcyAoK2QpXG4gICAgICAgICAgY29uc3QgY29sb3IgPSBkaWZmc0NvbnN0ID8gMHg2ZWYwOWMgOiAweGQ0OGU1NDtcbiAgICAgICAgICB0aGlzLmFyY3NHZngubGluZVN0eWxlKDIuMiAqIHMsIGNvbG9yLCBkaWZmc0NvbnN0ID8gMC45MiA6IDAuNjUpO1xuICAgICAgICAgIHRoaXMuYXJjc0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICB0aGlzLmFyY3NHZngubW92ZVRvKGIxLngsIGIxLmJhc2VZIC0gYjEuaGVpZ2h0IC0gNiAqIHMpO1xuICAgICAgICAgIHRoaXMuYXJjc0dmeC5saW5lVG8oYjEueCwgYXJjVG9wWSArIDEyICogcyk7XG4gICAgICAgICAgdGhpcy5hcmNzR2Z4LmxpbmVUbyhiMi54LCBhcmNUb3BZICsgMTIgKiBzKTtcbiAgICAgICAgICB0aGlzLmFyY3NHZngubGluZVRvKGIyLngsIGIyLmJhc2VZIC0gYjIuaGVpZ2h0IC0gNiAqIHMpO1xuICAgICAgICAgIHRoaXMuYXJjc0dmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gU3BpcmFsIHJhdGlvIHJpbmdzIGZvciBnZW9tZXRyaWMgcmF0aW9zIChcdTAwRDdyKVxuICAgICAgICAgIGNvbnN0IGNvbG9yID0gcmF0aW9zQ29uc3QgPyAweDU4ZTNkNSA6IDB4ZDQ4ZTU0O1xuICAgICAgICAgIGNvbnN0IHJpbmdZID0gYXJjVG9wWSArIDE0ICogcztcbiAgICAgICAgICB0aGlzLmFyY3NHZngubGluZVN0eWxlKDIgKiBzLCBjb2xvciwgcmF0aW9zQ29uc3QgPyAwLjkyIDogMC42KTtcbiAgICAgICAgICBjb25zdCByb3QgPSB0aGlzLmVsYXBzZWRTZWMgKiAocmF0aW9zQ29uc3QgPyAxLjggOiAwLjUpICsgaTtcbiAgICAgICAgICAvLyBEcmF3IHNwaXJhbC1saWtlIGNvbmNlbnRyaWMgYnJva2VuIGFyY3NcbiAgICAgICAgICBmb3IgKGxldCByaW5nID0gMDsgcmluZyA8IDI7IHJpbmcrKykge1xuICAgICAgICAgICAgY29uc3QgcmFkID0gKDEzICsgcmluZyAqIDgpICogcztcbiAgICAgICAgICAgIHRoaXMuYXJjc0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIHRoaXMuYXJjc0dmeC5hcmMobWlkWCwgcmluZ1ksIHJhZCwgcm90ICsgcmluZyAqIDEuNCwgcm90ICsgcmluZyAqIDEuNCArIE1hdGguUEkgKiAxLjM1KTtcbiAgICAgICAgICAgIHRoaXMuYXJjc0dmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gRm9yZWdyb3VuZCBGWDogRHVzdCBNb3RlcywgUmluZ3MsIGFuZCBTcGFya3NcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBjb25zdCBhID0gMC4xNiArIDAuMTIgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjUgKyBkLnBoYXNlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZmZkZmEwLCBhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShkLngsIGQueSwgZC5yKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaW5ncykge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMyAqIHMsIHIuY29sb3IsIE1hdGgubWF4KDAsIHIuYWxwaGEpKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENoaW1lVW5sb2NrLCBJbnNwZWN0TGVucywgU2VxdWVuY2VLaW5kLCBTZXF1ZW5jZVB1enpsZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZXZhbHVhdGVUZXJtLCBmb3JtYXRGb3JtdWxhU3RyaW5nLCBmb3JtYXROdW0sIGZvcm1hdFN1YnNjcmlwdCB9IGZyb20gJy4vc2VxdWVuY2VzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbk1vZGVDaGFuZ2U6IChraW5kOiBTZXF1ZW5jZUtpbmQpID0+IHZvaWQ7XG4gIG9uQTFDaGFuZ2U6ICh2YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TdGVwQ2hhbmdlOiAodmFsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUGxheU1lbG9keTogKCkgPT4gdm9pZDtcbiAgb25MZW5zQ2hhbmdlOiAobGVuczogSW5zcGVjdExlbnMpID0+IHZvaWQ7XG4gIG9uU3ludGhlc2l6ZTogKCkgPT4gdm9pZDtcbiAgb25OZXh0UHV6emxlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUNoaW1lczogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTG9vbUh1ZCB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRTdGFnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVha0RvdHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVha051bTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2hpbWVzOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGZlZWRiYWNrQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Nb2RlQXJpdGg6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1vZGVHZW9tOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5TWVsb2R5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5MZW5zRGlmZjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGVuc1JhdGlvOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZhbEExOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aWxlc0ExOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYWJlbFN0ZXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFN0ZXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbGVzU3RlcDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlcUZvcm11bGE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxUmVzdWx0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TeW50aGVzaXplOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGN1cnJlbnRBMSA9IDA7XG4gIHByaXZhdGUgY3VycmVudFN0ZXAgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRLaW5kOiBTZXF1ZW5jZUtpbmQgPSAnYXJpdGhtZXRpYyc7XG4gIHByaXZhdGUgY3VycmVudFN0ZXBJbmMgPSAxO1xuICBwcml2YXRlIGlzU29sdmVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuaHVkU3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWdlJykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkU3RyZWFrRG90cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrLWRvdHMnKSE7XG4gICAgdGhpcy5odWRTdHJlYWtOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhay1udW0nKSE7XG4gICAgdGhpcy5idG5DaGltZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNoaW1lcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSE7XG4gICAgdGhpcy5idG5Nb2RlQXJpdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGUtYXJpdGgnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk1vZGVHZW9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLWdlb20nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blBsYXlNZWxvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktbWVsb2R5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5MZW5zRGlmZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGVucy1kaWZmJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5MZW5zUmF0aW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxlbnMtcmF0aW8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMudmFsQTEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWExJykhO1xuICAgIHRoaXMudGlsZXNBMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWxlcy1hMScpITtcbiAgICB0aGlzLmxhYmVsU3RlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWJlbC1zdGVwJykhO1xuICAgIHRoaXMudmFsU3RlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc3RlcCcpITtcbiAgICB0aGlzLnRpbGVzU3RlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWxlcy1zdGVwJykhO1xuXG4gICAgdGhpcy5lcUZvcm11bGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtZm9ybXVsYScpITtcbiAgICB0aGlzLmVxUmVzdWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXJlc3VsdCcpITtcbiAgICB0aGlzLmJ0blN5bnRoZXNpemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN5bnRoZXNpemUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Nb2RlQXJpdGguYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbk1vZGVDaGFuZ2UoJ2FyaXRobWV0aWMnKSk7XG4gICAgdGhpcy5idG5Nb2RlR2VvbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uTW9kZUNoYW5nZSgnZ2VvbWV0cmljJykpO1xuICAgIHRoaXMuYnRuUGxheU1lbG9keS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUGxheU1lbG9keSgpKTtcbiAgICB0aGlzLmJ0bkxlbnNEaWZmLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25MZW5zQ2hhbmdlKCdkaWZmJykpO1xuICAgIHRoaXMuYnRuTGVuc1JhdGlvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25MZW5zQ2hhbmdlKCdyYXRpbycpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYTEtZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BMUNoYW5nZSh0aGlzLmN1cnJlbnRBMSAtIDEpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYTEtaW5jJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BMUNoYW5nZSh0aGlzLmN1cnJlbnRBMSArIDEpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RlcC1kZWMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5yb3VuZCgodGhpcy5jdXJyZW50U3RlcCAtIHRoaXMuY3VycmVudFN0ZXBJbmMpICogMTAwKSAvIDEwMDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RlcENoYW5nZShuZXh0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0ZXAtaW5jJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgucm91bmQoKHRoaXMuY3VycmVudFN0ZXAgKyB0aGlzLmN1cnJlbnRTdGVwSW5jKSAqIDEwMCkgLyAxMDA7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0ZXBDaGFuZ2UobmV4dCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN5bnRoZXNpemUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc1NvbHZlZCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbk5leHRQdXp6bGUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3ludGhlc2l6ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DaGltZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZUNoaW1lcygpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhcnRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSAhcmVhZHk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU3RhdHMoXG4gICAgc3RhZ2U6IG51bWJlcixcbiAgICB0aXRsZTogc3RyaW5nLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgc3RyZWFrOiBudW1iZXIsXG4gICAgY2hpbWVzOiBDaGltZVVubG9ja1tdLFxuICAgIG11dGVkOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMuaHVkU3RhZ2UudGV4dENvbnRlbnQgPSBgJHtzdGFnZX0gXHUwMEI3ICR7dGl0bGV9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgICB0aGlzLmh1ZFN0cmVha051bS50ZXh0Q29udGVudCA9IFN0cmluZyhzdHJlYWspO1xuXG4gICAgY29uc3QgZG90cyA9IHRoaXMuaHVkU3RyZWFrRG90cy5xdWVyeVNlbGVjdG9yQWxsKCcuc3RyZWFrLWRvdCcpO1xuICAgIGNvbnN0IGZpbGxlZENvdW50ID0gc3RyZWFrID4gMCAmJiBzdHJlYWsgJSA1ID09PSAwID8gNSA6IHN0cmVhayAlIDU7XG4gICAgZG90cy5mb3JFYWNoKChkb3QsIGlkeCkgPT4ge1xuICAgICAgZG90LmNsYXNzTGlzdC50b2dnbGUoJ2ZpbGxlZCcsIGlkeCA8IGZpbGxlZENvdW50KTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHVubG9ja2VkQ291bnQgPSBjaGltZXMuZmlsdGVyKChjKSA9PiBjLnVubG9ja2VkKS5sZW5ndGg7XG4gICAgY29uc3QgYW55RW5hYmxlZCA9IGNoaW1lcy5zb21lKChjKSA9PiBjLnVubG9ja2VkICYmIGMuZW5hYmxlZCk7XG4gICAgdGhpcy5idG5DaGltZXMudGV4dENvbnRlbnQgPVxuICAgICAgdW5sb2NrZWRDb3VudCA+IDBcbiAgICAgICAgPyBgQ2hpbWVzOiAke3VubG9ja2VkQ291bnR9LyR7Y2hpbWVzLmxlbmd0aH0gKCR7YW55RW5hYmxlZCA/ICdPbicgOiAnT2ZmJ30pYFxuICAgICAgICA6IGBDaGltZXM6IDAvJHtjaGltZXMubGVuZ3RofWA7XG4gICAgdGhpcy5idG5DaGltZXMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYW55RW5hYmxlZCk7XG5cbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUZvcm11bGFDb250cm9scyhcbiAgICBwdXp6bGU6IFNlcXVlbmNlUHV6emxlLFxuICAgIGtpbmQ6IFNlcXVlbmNlS2luZCxcbiAgICBhMTogbnVtYmVyLFxuICAgIHN0ZXA6IG51bWJlcixcbiAgICBsZW5zOiBJbnNwZWN0TGVucyxcbiAgICBzb2x2ZWQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50S2luZCA9IGtpbmQ7XG4gICAgdGhpcy5jdXJyZW50QTEgPSBhMTtcbiAgICB0aGlzLmN1cnJlbnRTdGVwID0gc3RlcDtcbiAgICB0aGlzLmN1cnJlbnRTdGVwSW5jID0ga2luZCA9PT0gJ2dlb21ldHJpYycgPyAwLjUgOiAxO1xuICAgIHRoaXMuaXNTb2x2ZWQgPSBzb2x2ZWQ7XG5cbiAgICB0aGlzLmJ0bk1vZGVBcml0aC5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZC1hcml0aCcsIGtpbmQgPT09ICdhcml0aG1ldGljJyk7XG4gICAgdGhpcy5idG5Nb2RlR2VvbS5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZC1nZW9tJywga2luZCA9PT0gJ2dlb21ldHJpYycpO1xuXG4gICAgdGhpcy5idG5MZW5zRGlmZi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBsZW5zID09PSAnZGlmZicpO1xuICAgIHRoaXMuYnRuTGVuc1JhdGlvLmNsYXNzTGlzdC50b2dnbGUoJ3RlYWwtYWN0aXZlJywgbGVucyA9PT0gJ3JhdGlvJyk7XG5cbiAgICB0aGlzLnZhbEExLnRleHRDb250ZW50ID0gZm9ybWF0TnVtKGExKTtcbiAgICB0aGlzLmxhYmVsU3RlcC50ZXh0Q29udGVudCA9XG4gICAgICBraW5kID09PSAnYXJpdGhtZXRpYycgPyAnQ29tbW9uIERpZmZlcmVuY2UgKGQpJyA6ICdDb21tb24gUmF0aW8gKHIpJztcbiAgICB0aGlzLnZhbFN0ZXAudGV4dENvbnRlbnQgPSBmb3JtYXROdW0oc3RlcCk7XG5cbiAgICAvLyBSZW5kZXIgY2xpY2thYmxlIGJyYXNzIHByZXNldCB0aWxlcyBmb3IgYTFcbiAgICB0aGlzLnJlbmRlclRpbGVzKHRoaXMudGlsZXNBMSwgcHV6emxlLmExQ2hvaWNlcywgYTEsICh2KSA9PiB0aGlzLmNhbGxiYWNrcy5vbkExQ2hhbmdlKHYpKTtcblxuICAgIC8vIFJlbmRlciBjbGlja2FibGUgYnJhc3MgcHJlc2V0IHRpbGVzIGZvciBkIG9yIHJcbiAgICB0aGlzLnJlbmRlclRpbGVzKHRoaXMudGlsZXNTdGVwLCBwdXp6bGUuc3RlcENob2ljZXMsIHN0ZXAsICh2KSA9PlxuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGVwQ2hhbmdlKHYpXG4gICAgKTtcblxuICAgIC8vIExpdmUgZm9ybXVsYSAmIGNvbXB1dGVkIHRhcmdldCBwcmV2aWV3XG4gICAgY29uc3Qgc3ViID0gZm9ybWF0U3Vic2NyaXB0KHB1enpsZS50YXJnZXROKTtcbiAgICB0aGlzLmVxRm9ybXVsYS50ZXh0Q29udGVudCA9IGZvcm1hdEZvcm11bGFTdHJpbmcoa2luZCwgYTEsIHN0ZXAsIHB1enpsZS50YXJnZXROKTtcbiAgICBjb25zdCBwcmV2aWV3VmFsID0gZXZhbHVhdGVUZXJtKGtpbmQsIGExLCBzdGVwLCBwdXp6bGUudGFyZ2V0Tik7XG4gICAgdGhpcy5lcVJlc3VsdC50ZXh0Q29udGVudCA9IGBcdTIxOTIgJHtmb3JtYXROdW0ocHJldmlld1ZhbCl9ICR7cHV6emxlLnVuaXR9YDtcblxuICAgIGlmIChzb2x2ZWQpIHtcbiAgICAgIHRoaXMuYnRuU3ludGhlc2l6ZS50ZXh0Q29udGVudCA9ICdOZXh0IEN5bGluZGVyIFx1MjE5Mic7XG4gICAgICB0aGlzLmJ0blN5bnRoZXNpemUuY2xhc3NMaXN0LmFkZCgnbmV4dC1zdGFnZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0blN5bnRoZXNpemUudGV4dENvbnRlbnQgPSBgU3ludGhlc2l6ZSBhJHtzdWJ9YDtcbiAgICAgIHRoaXMuYnRuU3ludGhlc2l6ZS5jbGFzc0xpc3QucmVtb3ZlKCduZXh0LXN0YWdlJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaWxlcyhcbiAgICBjb250YWluZXI6IEhUTUxFbGVtZW50LFxuICAgIHZhbHVlczogbnVtYmVyW10sXG4gICAgc2VsZWN0ZWQ6IG51bWJlcixcbiAgICBvblBpY2s6ICh2YWw6IG51bWJlcikgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB2IG9mIHZhbHVlcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdicmFzcy10aWxlJztcbiAgICAgIGlmIChNYXRoLmFicyh2IC0gc2VsZWN0ZWQpIDwgMWUtNCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB9XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBmb3JtYXROdW0odik7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBvblBpY2sodikpO1xuICAgICAgY29udGFpbmVyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEZlZWRiYWNrKG1lc3NhZ2U6IHN0cmluZywgdmFyaWFudDogJ2VtcHR5JyB8ICduZXV0cmFsJyB8ICdzdWNjZXNzJyB8ICdqYW0nIHwgJ2NoaW1lJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciAke3ZhcmlhbnQgPT09ICduZXV0cmFsJyA/ICcnIDogdmFyaWFudH1gO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFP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
