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

  // ../tmp/pf-build-phaser-shim-W5aexq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-W5aexq/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/RailYardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      name: "Yard Check",
      degree: 3,
      coeffs: [1, -4, 5, -2],
      candidates: [-2, -1, 1, 2, 3],
      defaultC: -1,
      gaps: [],
      tip: "Load all 4 coefficients in order, then set c for (x - c) so Remainder = 0."
    },
    {
      id: 2,
      name: "Missing Link",
      degree: 3,
      coeffs: [2, 0, -5, 6],
      candidates: [-3, -2, -1, 1, 2, 3],
      defaultC: 1,
      gaps: [],
      tip: "Notice x\xB2 is missing! Insert a 0-car in the x\xB2 slot, and remember (x + 2) uses c = -2."
    },
    {
      id: 3,
      name: "Ghost Track",
      degree: 3,
      coeffs: [1, 2, 0, 9],
      candidates: [-3, -1, 1, 3],
      defaultC: 3,
      gaps: [{ col: 2, phase: "add" }],
      tip: "Insert a 0-car for the missing x term, and watch for the Junction Gap on column 3!"
    },
    {
      id: 4,
      name: "Express Junction",
      degree: 3,
      coeffs: [3, 0, -7, -10],
      candidates: [-2, -1, 1, 2, 5],
      defaultC: -1,
      gaps: [{ col: 2, phase: "multiply" }],
      tip: "Missing x\xB2 term! Patch the multiply Junction Gap quickly and use Turbo for bonus points."
    },
    {
      id: 5,
      name: "Quartic Freight",
      degree: 4,
      coeffs: [1, -3, 0, 5, -2],
      candidates: [-2, -1, 1, 2],
      defaultC: -2,
      gaps: [{ col: 3, phase: "add" }],
      tip: "Degree-4 quartic manifest! Insert a 0-car for x\xB2 and flip the switch if numbers diverge."
    },
    {
      id: 6,
      name: "Double Zero-Cars",
      degree: 4,
      coeffs: [1, 0, -1, 0, -12],
      candidates: [-3, -2, -1, 1, 2, 3],
      defaultC: 1,
      gaps: [
        { col: 2, phase: "add" },
        { col: 3, phase: "multiply" }
      ],
      tip: "TWO missing terms (x\xB3 and x)! Insert two 0-cars and patch both Junction Gaps."
    },
    {
      id: 7,
      name: "Grand Central Quartic",
      degree: 4,
      coeffs: [2, -1, 0, -2, -5],
      candidates: [-5, -1, 1, 5],
      defaultC: 1,
      gaps: [
        { col: 2, phase: "multiply" },
        { col: 3, phase: "add" }
      ],
      tip: "Final quartic express! Watch the missing x\xB2 term and test negative candidates."
    }
  ];
  var SUPERSCRIPTS = {
    2: "\xB2",
    3: "\xB3",
    4: "\u2074",
    5: "\u2075"
  };
  function degreeLabel(deg) {
    if (deg === 0) return "1";
    if (deg === 1) return "x";
    return `x${SUPERSCRIPTS[deg] ?? "^" + deg}`;
  }
  function formatFactor(c) {
    if (c === 0) return "x";
    if (c > 0) return `(x - ${c})`;
    return `(x + ${Math.abs(c)})`;
  }
  function formatPolynomial(coeffs) {
    const deg = coeffs.length - 1;
    const parts = [];
    for (let i = 0; i < coeffs.length; i++) {
      const a = coeffs[i];
      const p = deg - i;
      if (a === 0) continue;
      const absA = Math.abs(a);
      const sign = a < 0 ? "-" : "+";
      let termBody = "";
      if (p === 0) {
        termBody = `${absA}`;
      } else if (p === 1) {
        termBody = absA === 1 ? "x" : `${absA}x`;
      } else {
        const sup = SUPERSCRIPTS[p] ?? `^${p}`;
        termBody = absA === 1 ? `x${sup}` : `${absA}x${sup}`;
      }
      if (parts.length === 0) {
        parts.push(a < 0 ? `-${termBody}` : termBody);
      } else {
        parts.push(`${sign} ${termBody}`);
      }
    }
    return parts.length > 0 ? parts.join(" ") : "0";
  }
  function getNonZeroTerms(level) {
    const terms = [];
    for (let i = 0; i < level.coeffs.length; i++) {
      const coeff = level.coeffs[i];
      if (coeff !== 0) {
        terms.push({ coeff, degree: level.degree - i });
      }
    }
    return terms;
  }
  function evaluateSyntheticDivision(coeffs, c) {
    const n = coeffs.length;
    const middle = new Array(n).fill(null);
    const bottom = new Array(n).fill(0);
    bottom[0] = coeffs[0];
    for (let col = 1; col < n; col++) {
      const prod = bottom[col - 1] * c;
      middle[col] = prod;
      bottom[col] = coeffs[col] + prod;
    }
    return {
      middle,
      bottom,
      remainder: bottom[n - 1],
      quotient: bottom.slice(0, n - 1)
    };
  }
  function buildGapOptions(correct) {
    const set = /* @__PURE__ */ new Set([correct]);
    const offsets = [1, -1, 2, -2, 3, -3, 4, -4, -correct * 2 || 5];
    let idx = 0;
    while (set.size < 4 && idx < offsets.length) {
      const candidate = correct + offsets[idx];
      if (!set.has(candidate)) {
        set.add(candidate);
      }
      idx++;
    }
    const arr = Array.from(set);
    arr.sort((a, b) => a - b);
    return arr;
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

  // src/sound.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "sde_muted_v1",
        defaultSfxMinGapMs: 35
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        this.audio.load({ bgm: "assets/audio/bgm_railyard.mp3" }).then(({ loaded }) => {
          if (loaded.includes("bgm") && !this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 450 });
          }
        }).catch(() => {
        });
      } else if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 300 });
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state === "suspended") return null;
      return { ctx, out };
    }
    /** Crisp railcar metallic clack when placing or locking a coefficient car */
    playClack(isZero = false) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isZero ? "triangle" : "square";
      const baseFreq = isZero ? 310 : 210;
      osc.frequency.setValueAtTime(baseFreq * 1.4, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.08);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.095);
      const ping = ctx.createOscillator();
      const pGain = ctx.createGain();
      ping.type = "sine";
      ping.frequency.setValueAtTime(isZero ? 880 : 620, now);
      ping.frequency.exponentialRampToValueAtTime(isZero ? 1120 : 420, now + 0.05);
      pGain.gain.setValueAtTime(0.14, now);
      pGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      ping.connect(pGain);
      pGain.connect(out);
      ping.start(now);
      ping.stop(now + 0.065);
    }
    /** Mechanical rail-switch toggle click */
    playSwitch(pitchOffset = 0) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const f = 440 * Math.pow(2, pitchOffset / 12);
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.055);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    /** Leading coefficient drop chime */
    playDrop() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.17);
    }
    /** Diagonal multiply-by-c ascending synth chime */
    playMultiply(colIndex) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const scale = [392, 440, 493.88, 587.33, 659.25];
      const base = scale[colIndex % scale.length];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.11);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    /** Vertical column addition chime */
    playAdd(colIndex) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const scale = [523.25, 587.33, 659.25, 783.99, 880];
      const base = scale[colIndex % scale.length];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    /** Turbo booster whoosh */
    playTurbo() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.24);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(360, now);
      filter.frequency.exponentialRampToValueAtTime(1850, now + 0.2);
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
    }
    /** Junction gap alert beep */
    playGapAlert() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(680, t);
        osc.frequency.setValueAtTime(860, t + 0.045);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.09);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.095);
      }
    }
    /** Junction gap patched successfully */
    playGapPatch() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const notes = [587.33, 880, 1174.66];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.11);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    }
    /** Factor Gate unlock celebratory arpeggio fanfare */
    playGateUnlock() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((freq, idx) => {
        const t = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === chord.length - 1 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.26, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.38);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }
    /** Derailment / non-zero remainder / wrong car buzz */
    playError() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.linearRampToValueAtTime(125, now + 0.24);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.27);
    }
  };

  // src/ui.ts
  var GameUI = class {
    topHud = document.getElementById("top-hud");
    statusBanner = document.getElementById("status-banner");
    bottomDeck = document.getElementById("bottom-deck");
    loaderPanel = document.getElementById("loader-panel");
    switchPanel = document.getElementById("switch-panel");
    gapPanel = document.getElementById("gap-panel");
    titleOverlay = document.getElementById("title-overlay");
    clearOverlay = document.getElementById("clear-overlay");
    victoryOverlay = document.getElementById("victory-overlay");
    hudLevel = document.getElementById("hud-level");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    manifestTag = document.getElementById("manifest-tag");
    manifestPoly = document.getElementById("manifest-poly");
    carTray = document.getElementById("car-tray");
    rootCandidates = document.getElementById("root-candidates");
    factorBadge = document.getElementById("factor-badge");
    btnStart = document.getElementById("btn-start");
    btnMute = document.getElementById("btn-mute");
    btnReset = document.getElementById("btn-reset");
    btnZeroCar = document.getElementById("btn-zero-car");
    btnUndoCar = document.getElementById("btn-undo-car");
    btnLockLineup = document.getElementById("btn-lock-lineup");
    btnLaunch = document.getElementById("btn-launch");
    btnTurbo = document.getElementById("btn-turbo");
    btnPrecisionSwitch = document.getElementById("btn-precision-switch");
    btnNextLevel = document.getElementById("btn-next-level");
    btnPlayAgain = document.getElementById("btn-play-again");
    gapPrompt = document.getElementById("gap-prompt");
    gapCountdown = document.getElementById("gap-countdown");
    gapTimerFill = document.getElementById("gap-timer-fill");
    gapOptions = document.getElementById("gap-options");
    clearTitle = document.getElementById("clear-title");
    clearFactorization = document.getElementById("clear-factorization");
    clearQuotient = document.getElementById("clear-quotient");
    clearScoreGain = document.getElementById("clear-score-gain");
    clearStreak = document.getElementById("clear-streak");
    clearTotal = document.getElementById("clear-total");
    victoryScore = document.getElementById("victory-score");
    victoryStats = document.getElementById("victory-stats");
    handlers;
    constructor(handlers) {
      this.handlers = handlers;
      this.btnStart.addEventListener("click", () => this.handlers.onStartGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.handlers.onStartGame();
      });
      this.btnZeroCar.addEventListener("click", () => this.handlers.onPlaceZero());
      this.btnUndoCar.addEventListener("click", () => this.handlers.onUndoSlot());
      this.btnLockLineup.addEventListener("click", () => this.handlers.onLockLineup());
      this.btnLaunch.addEventListener("click", () => this.handlers.onLaunchCascade());
      this.btnTurbo.addEventListener("click", () => this.handlers.onToggleTurbo());
      this.btnPrecisionSwitch.addEventListener("click", () => this.handlers.onPrecisionSwitch());
      this.btnNextLevel.addEventListener("click", () => this.handlers.onNextLevel());
      this.btnPlayAgain.addEventListener("click", () => this.handlers.onRestartAll());
      this.btnReset.addEventListener("click", () => this.handlers.onResetLevel());
      this.btnMute.addEventListener("click", () => {
        const muted = this.handlers.onToggleMute();
        this.setMuteLabel(muted);
      });
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    setScreen(screen) {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.clearOverlay.classList.toggle("hidden", screen !== "level_clear");
      this.victoryOverlay.classList.toggle("hidden", screen !== "victory");
      const showHud = screen === "playing" || screen === "level_clear";
      this.topHud.classList.toggle("hidden", !showHud);
      this.statusBanner.classList.toggle("hidden", screen !== "playing");
      this.bottomDeck.classList.toggle("hidden", screen !== "playing");
      if (screen !== "playing") {
        this.gapPanel.classList.add("hidden");
      }
    }
    updateStats(levelIndex, levelCount, score, streak) {
      this.hudLevel.textContent = `${levelIndex + 1}/${levelCount}`;
      this.hudScore.textContent = `${score}`;
      this.hudStreak.textContent = `x${streak}`;
    }
    renderLevelHeader(level) {
      this.manifestTag.textContent = `LINE ${level.id}: ${level.name.toUpperCase()} \u2014 DEGREE ${level.degree}`;
      this.manifestPoly.textContent = `P(x) = ${formatPolynomial(level.coeffs)}`;
    }
    renderLoaderTray(level, usedTermIndices, allFilled) {
      const terms = getNonZeroTerms(level);
      this.carTray.innerHTML = "";
      terms.forEach((t, idx) => {
        const btn = document.createElement("button");
        btn.className = "car-chip";
        if (usedTermIndices.has(idx)) {
          btn.classList.add("used");
        }
        const valSpan = document.createElement("span");
        valSpan.textContent = t.coeff > 0 ? `+${t.coeff}` : `${t.coeff}`;
        const subSpan = document.createElement("span");
        subSpan.className = "chip-sub";
        subSpan.textContent = degreeLabel(t.degree);
        btn.appendChild(valSpan);
        btn.appendChild(subSpan);
        btn.addEventListener("click", () => this.handlers.onPlaceTerm(idx, t.coeff));
        this.carTray.appendChild(btn);
      });
      this.btnLockLineup.disabled = !allFilled;
    }
    renderRootCandidates(level, selectedC) {
      this.rootCandidates.innerHTML = "";
      level.candidates.forEach((cand) => {
        const btn = document.createElement("button");
        btn.className = "root-pill" + (cand === selectedC ? " active" : "");
        btn.textContent = cand > 0 ? `+${cand}` : `${cand}`;
        btn.addEventListener("click", () => this.handlers.onSelectRoot(cand));
        this.rootCandidates.appendChild(btn);
      });
      this.factorBadge.textContent = `Divisor ${formatFactor(selectedC)}`;
    }
    setPhase(phase, turboActive) {
      const isLoading = phase === "loading";
      this.loaderPanel.classList.toggle("hidden", !isLoading);
      this.switchPanel.classList.toggle("hidden", isLoading);
      const isRunning = phase === "cascading" || phase === "gap_pause";
      this.btnLaunch.classList.toggle("hidden", isRunning || phase === "gate_open");
      this.btnLaunch.textContent = phase === "remainder_fail" ? "RETRY RUN" : "LAUNCH";
      this.btnTurbo.classList.toggle("hidden", !isRunning);
      this.btnTurbo.classList.toggle("turbo-on", turboActive);
      this.btnTurbo.textContent = turboActive ? "TURBO ACTIVE!" : "TURBO x2";
      this.btnPrecisionSwitch.classList.toggle("hidden", !isRunning);
    }
    setStatus(text, tone = "info") {
      this.statusBanner.textContent = text;
      this.statusBanner.classList.remove("warn", "error", "success");
      if (tone !== "info") {
        this.statusBanner.classList.add(tone);
      }
    }
    showGapChallenge(challenge) {
      if (!challenge) {
        this.gapPanel.classList.add("hidden");
        return;
      }
      this.gapPanel.classList.remove("hidden");
      this.gapPrompt.textContent = challenge.prompt;
      this.updateGapTimer(challenge.timeRemaining, challenge.maxTime);
      this.gapOptions.innerHTML = "";
      challenge.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "gap-opt-btn";
        btn.innerHTML = `<span class="gap-opt-key">[${idx + 1}]</span>${opt}`;
        btn.addEventListener("click", () => this.handlers.onSelectGapOption(opt));
        this.gapOptions.appendChild(btn);
      });
    }
    updateGapTimer(remaining, maxTime) {
      this.gapCountdown.textContent = `${Math.max(0, remaining).toFixed(1)}s`;
      const pct = Math.max(0, Math.min(100, remaining / maxTime * 100));
      this.gapTimerFill.style.width = `${pct}%`;
    }
    showLevelClear(level, c, quotient, pointsEarned, streak, totalScore, isFinal) {
      this.clearTitle.textContent = `LINE ${level.id}: ${level.name.toUpperCase()} CLEARED!`;
      const qPoly = formatPolynomial(quotient);
      this.clearFactorization.textContent = `P(x) = ${formatFactor(c)}(${qPoly})`;
      this.clearQuotient.textContent = `Depressed Quotient: Q(x) = ${qPoly}`;
      this.clearScoreGain.textContent = `+${pointsEarned} PTS`;
      this.clearStreak.textContent = `STREAK x${streak}`;
      this.clearTotal.textContent = `TOTAL ${totalScore}`;
      this.btnNextLevel.textContent = isFinal ? "VIEW FINAL REPORT" : "NEXT MANIFEST";
      this.setScreen("level_clear");
    }
    showVictory(totalScore, bestStreak, gapsPatched) {
      this.victoryScore.textContent = `FINAL SCORE: ${totalScore}`;
      this.victoryStats.innerHTML = `<span>BEST STREAK: x${bestStreak}</span><span>GAPS PATCHED: ${gapsPatched}</span><span>LINES CLEARED: 7/7</span>`;
      this.setScreen("victory");
    }
  };

  // src/scenes/RailYardScene.ts
  var RailYardScene = class extends import_phaser.default.Scene {
    sfx;
    ui;
    // Game progression state
    screenState = "title";
    phase = "loading";
    levelIndex = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    lives = 3;
    totalGapsPatched = 0;
    // Per-level state
    selectedC = 1;
    placedSlots = [];
    turboActive = false;
    turboBonusEarned = 0;
    gapBonusEarned = 0;
    remainderValue = null;
    // Cascade simulation state
    cascadeSteps = [];
    currentStepIdx = -1;
    stepProgress = 0;
    // 0..1 within current step
    completedMid = [];
    completedBot = [];
    patchedCols = /* @__PURE__ */ new Set();
    activeGap = null;
    gateOpenTimer = 0;
    isPaused = false;
    simTime = 0;
    bgScrollX = 0;
    locoX = 0;
    locoTargetX = 0;
    shakeTimer = 0;
    errorSlotIdx = -1;
    errorFlashTimer = 0;
    // Gamepad edge detection
    prevPadButtons = [];
    // Visual layers
    bgTile;
    trackGfx;
    arrowGfx;
    fxGfx;
    dynamicContainer;
    locoSprite;
    gateSprite;
    carSprites = [];
    carTexts = [];
    slotHitZones = [];
    degreeTexts = [];
    midTexts = [];
    botTexts = [];
    switchValText;
    switchFactorText;
    remainderLabelText;
    sparks = [];
    layout;
    resizeHandler;
    keydownHandler;
    constructor() {
      super({ key: "RailYardScene" });
    }
    preload() {
      this.load.image("railyard_bg", "assets/backgrounds/railyard_bg.png");
      this.load.image("locomotive", "assets/sprites/locomotive.png");
      this.load.image("railcar_coeff", "assets/sprites/railcar_coeff.png");
      this.load.image("railcar_zero", "assets/sprites/railcar_zero.png");
      this.load.spritesheet("factor_gate", "assets/sprites/factor_gate_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.screenState = "title";
      this.phase = "loading";
      this.levelIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.lives = 3;
      this.totalGapsPatched = 0;
      this.turboActive = false;
      this.activeGap = null;
      this.sparks = [];
      this.isPaused = false;
      this.sfx = new SoundEngine();
      this.ui = new GameUI({
        onStartGame: () => this.startGame(),
        onPlaceTerm: (termIdx, coeff) => this.handlePlaceTerm(termIdx, coeff),
        onPlaceZero: () => this.handlePlaceZero(),
        onUndoSlot: () => this.handleUndoSlot(),
        onLockLineup: () => this.handleLockLineup(),
        onSelectRoot: (c) => this.handleSelectRoot(c),
        onLaunchCascade: () => this.handleLaunchCascade(),
        onToggleTurbo: () => this.handleToggleTurbo(),
        onPrecisionSwitch: () => this.handlePrecisionSwitch(),
        onSelectGapOption: (val) => this.handleSelectGapOption(val),
        onNextLevel: () => this.handleNextLevel(),
        onRestartAll: () => this.restartFullRun(),
        onResetLevel: () => this.loadLevel(this.levelIndex),
        onToggleMute: () => this.sfx.toggleMute()
      });
      this.ui.setMuteLabel(this.sfx.isMuted());
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "railyard_bg").setOrigin(0, 0).setDepth(0);
      this.trackGfx = this.add.graphics().setDepth(2);
      this.dynamicContainer = this.add.container(0, 0).setDepth(5);
      this.arrowGfx = this.add.graphics().setDepth(8);
      this.fxGfx = this.add.graphics().setDepth(12);
      this.gateSprite = this.add.sprite(0, 0, "factor_gate", 0).setOrigin(0.5, 0.98).setDepth(6);
      this.locoSprite = this.add.image(0, 0, "locomotive").setOrigin(0.5, 0.96).setDepth(9);
      this.switchValText = this.add.text(0, 0, "c", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "30px",
        color: "#ffb02e",
        stroke: "#060c14",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(7);
      this.switchFactorText = this.add.text(0, 0, "(x - c)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#93b0cc"
      }).setOrigin(0.5).setDepth(7);
      this.remainderLabelText = this.add.text(0, 0, "R", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#93b0cc"
      }).setOrigin(0.5).setDepth(7);
      this.loadLevel(0, false);
      this.ui.setScreen("title");
      this.layoutScene(w, h);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.keydownHandler = (e) => this.handleKeyDown(e);
      window.addEventListener("keydown", this.keydownHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.keydownHandler) window.removeEventListener("keydown", this.keydownHandler);
      });
      this.registerWindowHandle();
    }
    get currentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildPublicState(),
        sim: (seconds) => {
          const dt = 1 / 60;
          const steps = Math.max(1, Math.round(seconds / dt));
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.syncPublicState();
        },
        pause: () => {
          this.isPaused = true;
        },
        resume: () => {
          this.isPaused = false;
        },
        startGame: () => this.startGame(),
        selectRoot: (c) => this.handleSelectRoot(c),
        autoLoadManifest: () => this.autoLoadManifest(),
        launchCascade: () => this.handleLaunchCascade()
      };
    }
    buildPublicState() {
      return {
        screen: this.screenState,
        phase: this.phase,
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        score: this.score,
        streak: this.streak,
        bestStreak: this.bestStreak,
        lives: this.lives,
        selectedC: this.selectedC,
        loadedSlots: this.placedSlots.map((s) => s ? s.value : null),
        turboActive: this.turboActive,
        remainder: this.remainderValue,
        player: {
          x: Math.round(this.locoX),
          y: Math.round(this.layout?.locoRailY ?? 0),
          activeCol: this.currentStepIdx >= 0 ? this.cascadeSteps[this.currentStepIdx]?.col ?? 0 : 0
        }
      };
    }
    syncPublicState() {
      if (window.game) {
        window.game.state = this.buildPublicState();
      }
    }
    startGame() {
      this.sfx.unlockAndStartBgm();
      if (this.screenState !== "title") return;
      this.sfx.playSwitch(4);
      this.screenState = "playing";
      this.ui.setScreen("playing");
      this.loadLevel(0, true);
      this.syncPublicState();
    }
    restartFullRun() {
      this.sfx.unlockAndStartBgm();
      this.sfx.playSwitch(5);
      this.score = 0;
      this.streak = 0;
      this.lives = 3;
      this.totalGapsPatched = 0;
      this.screenState = "playing";
      this.ui.setScreen("playing");
      this.loadLevel(0, true);
      this.syncPublicState();
    }
    loadLevel(index, announce = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.currentLevel;
      this.phase = "loading";
      this.selectedC = lvl.defaultC;
      this.placedSlots = new Array(lvl.coeffs.length).fill(null);
      this.turboActive = false;
      this.turboBonusEarned = 0;
      this.gapBonusEarned = 0;
      this.remainderValue = null;
      this.cascadeSteps = [];
      this.currentStepIdx = -1;
      this.stepProgress = 0;
      this.completedMid = new Array(lvl.coeffs.length).fill(null);
      this.completedBot = new Array(lvl.coeffs.length).fill(null);
      this.patchedCols.clear();
      this.activeGap = null;
      this.gateOpenTimer = 0;
      this.errorSlotIdx = -1;
      this.errorFlashTimer = 0;
      this.gateSprite.setFrame(0);
      this.ui.renderLevelHeader(lvl);
      this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
      this.ui.renderRootCandidates(lvl, this.selectedC);
      this.ui.setPhase(this.phase, this.turboActive);
      this.ui.showGapChallenge(null);
      if (announce) {
        this.ui.setStatus(lvl.tip, "info");
      }
      this.rebuildSlotObjects();
      this.refreshLoaderUI();
      if (this.layout) {
        this.layoutScene(this.scale.width, this.scale.height);
      }
      this.locoX = this.layout ? this.layout.switchX - 40 : 120;
      this.locoTargetX = this.locoX;
      this.syncPublicState();
    }
    rebuildSlotObjects() {
      this.dynamicContainer.removeAll(true);
      this.carSprites = [];
      this.carTexts = [];
      this.slotHitZones = [];
      this.degreeTexts = [];
      this.midTexts = [];
      this.botTexts = [];
      const n = this.currentLevel.coeffs.length;
      for (let i = 0; i < n; i++) {
        const degTxt = this.add.text(0, 0, degreeLabel(this.currentLevel.degree - i), {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#7da6c7"
        }).setOrigin(0.5);
        this.dynamicContainer.add(degTxt);
        this.degreeTexts.push(degTxt);
        const midTxt = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "22px",
          color: "#ffb02e",
          stroke: "#060c14",
          strokeThickness: 4
        }).setOrigin(0.5);
        this.dynamicContainer.add(midTxt);
        this.midTexts.push(midTxt);
        const botTxt = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "24px",
          color: "#22e898",
          stroke: "#060c14",
          strokeThickness: 4
        }).setOrigin(0.5);
        this.dynamicContainer.add(botTxt);
        this.botTexts.push(botTxt);
        const zone = this.add.zone(0, 0, 96, 64).setInteractive({ useHandCursor: true });
        const slotIdx = i;
        zone.on("pointerdown", () => {
          if (this.screenState === "playing" && this.phase === "loading" && this.placedSlots[slotIdx]) {
            this.removeSlotAt(slotIdx);
          }
        });
        this.dynamicContainer.add(zone);
        this.slotHitZones.push(zone);
        this.carSprites.push(null);
        this.carTexts.push(null);
      }
    }
    refreshLoaderUI() {
      const used = /* @__PURE__ */ new Set();
      this.placedSlots.forEach((s) => {
        if (s && s.termIndex !== null) used.add(s.termIndex);
      });
      const allFilled = this.placedSlots.every((s) => s !== null);
      this.ui.renderLoaderTray(this.currentLevel, used, allFilled);
    }
    handlePlaceTerm(termIndex, coeff) {
      if (this.screenState !== "playing" || this.phase !== "loading") return;
      this.sfx.unlockAndStartBgm();
      const emptyIdx = this.placedSlots.findIndex((s) => s === null);
      if (emptyIdx === -1) return;
      this.placedSlots[emptyIdx] = { value: coeff, termIndex };
      this.errorSlotIdx = -1;
      this.sfx.playClack(false);
      this.spawnCarVisual(emptyIdx, coeff, false);
      this.refreshLoaderUI();
      this.syncPublicState();
    }
    handlePlaceZero() {
      if (this.screenState !== "playing" || this.phase !== "loading") return;
      this.sfx.unlockAndStartBgm();
      const emptyIdx = this.placedSlots.findIndex((s) => s === null);
      if (emptyIdx === -1) return;
      this.placedSlots[emptyIdx] = { value: 0, termIndex: null };
      this.errorSlotIdx = -1;
      this.sfx.playClack(true);
      this.spawnCarVisual(emptyIdx, 0, true);
      this.refreshLoaderUI();
      this.syncPublicState();
    }
    handleUndoSlot() {
      if (this.screenState !== "playing" || this.phase !== "loading") return;
      for (let i = this.placedSlots.length - 1; i >= 0; i--) {
        if (this.placedSlots[i] !== null) {
          this.removeSlotAt(i);
          return;
        }
      }
    }
    removeSlotAt(slotIdx) {
      this.placedSlots[slotIdx] = null;
      this.errorSlotIdx = -1;
      this.carSprites[slotIdx]?.destroy();
      this.carSprites[slotIdx] = null;
      this.carTexts[slotIdx]?.destroy();
      this.carTexts[slotIdx] = null;
      this.sfx.playSwitch(-3);
      this.refreshLoaderUI();
      this.syncPublicState();
    }
    autoLoadManifest() {
      if (this.phase !== "loading") return;
      const lvl = this.currentLevel;
      const nonZero = getNonZeroTerms(lvl);
      let nzIdx = 0;
      for (let i = 0; i < lvl.coeffs.length; i++) {
        this.carSprites[i]?.destroy();
        this.carTexts[i]?.destroy();
        const val = lvl.coeffs[i];
        if (val === 0) {
          this.placedSlots[i] = { value: 0, termIndex: null };
          this.spawnCarVisual(i, 0, true);
        } else {
          this.placedSlots[i] = { value: val, termIndex: nzIdx };
          this.spawnCarVisual(i, val, false);
          nzIdx++;
        }
      }
      this.refreshLoaderUI();
      this.handleLockLineup();
    }
    spawnCarVisual(slotIdx, value, isZero) {
      this.carSprites[slotIdx]?.destroy();
      this.carTexts[slotIdx]?.destroy();
      const key = isZero ? "railcar_zero" : "railcar_coeff";
      const x = this.layout.colX[slotIdx];
      const y = this.layout.railTopY;
      const spr = this.add.image(x, y - 22, key);
      this.applyCarTransform(spr, isZero, x, y - 22);
      this.dynamicContainer.add(spr);
      const screenOffsetY = this.getCarScreenOffsetY(isZero);
      const txt = this.add.text(x, y - 22 + screenOffsetY, `${value}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: this.layout.compact ? "18px" : "22px",
        color: isZero ? "#ffdf9e" : "#38e2ff",
        stroke: "#040a12",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.dynamicContainer.add(txt);
      this.tweens.add({
        targets: spr,
        y,
        duration: 180,
        ease: "Back.easeOut"
      });
      this.tweens.add({
        targets: txt,
        y: y + screenOffsetY,
        duration: 180,
        ease: "Back.easeOut"
      });
      this.carSprites[slotIdx] = spr;
      this.carTexts[slotIdx] = txt;
      this.emitSparks(x, y - 6, isZero ? 16756782 : 3728127, 8);
    }
    applyCarTransform(spr, isZero, x, y) {
      const targetH = this.layout.carHeight;
      const bodyH = isZero ? 131 : 100;
      const scale = targetH / bodyH;
      spr.setOrigin(0.5, isZero ? 0.973 : 0.945);
      spr.setScale(scale);
      spr.setPosition(x, y);
    }
    getCarScreenOffsetY(isZero) {
      const targetH = this.layout.carHeight;
      if (isZero) {
        return -targetH * (78.5 / 131);
      }
      return -targetH * (74.5 / 100);
    }
    handleLockLineup() {
      if (this.screenState !== "playing" || this.phase !== "loading") return;
      this.sfx.unlockAndStartBgm();
      const lvl = this.currentLevel;
      for (let i = 0; i < lvl.coeffs.length; i++) {
        const slot = this.placedSlots[i];
        if (!slot || slot.value !== lvl.coeffs[i]) {
          this.errorSlotIdx = i;
          this.errorFlashTimer = 1.4;
          this.shakeTimer = 0.25;
          this.sfx.playError();
          const deg = degreeLabel(lvl.degree - i);
          if (lvl.coeffs[i] === 0) {
            this.ui.setStatus(
              `Missing ${deg} term! Click that car to remove it and insert a 0-car in the ${deg} slot.`,
              "error"
            );
          } else {
            this.ui.setStatus(
              `Check the ${deg} slot \u2014 expected coefficient ${lvl.coeffs[i]} from P(x).`,
              "error"
            );
          }
          return;
        }
      }
      this.phase = "ready_to_run";
      this.errorSlotIdx = -1;
      this.sfx.playGapPatch();
      this.ui.setPhase(this.phase, this.turboActive);
      this.ui.setStatus(
        `Lineup locked! Dial candidate root c for (x - c), then press LAUNCH (Space).`,
        "success"
      );
      this.locoTargetX = this.layout.switchX - 18;
      this.syncPublicState();
    }
    handleSelectRoot(c) {
      if (this.screenState !== "playing") return;
      this.sfx.unlockAndStartBgm();
      if (this.phase === "cascading" || this.phase === "gap_pause") {
        this.abortCascadeForPrecisionSwitch(c);
        return;
      }
      if (this.phase !== "ready_to_run" && this.phase !== "remainder_fail") return;
      this.selectedC = c;
      this.sfx.playSwitch(c);
      this.ui.renderRootCandidates(this.currentLevel, this.selectedC);
      this.updateSwitchReadout();
      if (this.phase === "remainder_fail") {
        this.clearCascadeReadouts();
        this.phase = "ready_to_run";
        this.ui.setPhase(this.phase, this.turboActive);
        this.ui.setStatus(`Switched to c = ${c} for ${formatFactor(c)}. Press LAUNCH to test!`, "info");
      }
      this.syncPublicState();
    }
    handlePrecisionSwitch() {
      if (this.phase !== "cascading" && this.phase !== "gap_pause") return;
      const cands = this.currentLevel.candidates;
      const idx = cands.indexOf(this.selectedC);
      const nextC = cands[(idx + 1) % cands.length];
      this.abortCascadeForPrecisionSwitch(nextC);
    }
    abortCascadeForPrecisionSwitch(newC) {
      this.selectedC = newC;
      this.phase = "ready_to_run";
      this.turboActive = false;
      this.activeGap = null;
      this.ui.showGapChallenge(null);
      this.clearCascadeReadouts();
      this.sfx.playSwitch(6);
      this.ui.renderRootCandidates(this.currentLevel, this.selectedC);
      this.ui.setPhase(this.phase, this.turboActive);
      this.updateSwitchReadout();
      this.locoTargetX = this.layout.switchX - 18;
      this.ui.setStatus(
        `Precision Switch! Rerouted to c = ${newC} for ${formatFactor(newC)} \u2014 streak preserved!`,
        "warn"
      );
      this.syncPublicState();
    }
    clearCascadeReadouts() {
      this.cascadeSteps = [];
      this.currentStepIdx = -1;
      this.stepProgress = 0;
      this.remainderValue = null;
      this.completedMid.fill(null);
      this.completedBot.fill(null);
      this.patchedCols.clear();
      this.midTexts.forEach((t) => t.setText(""));
      this.botTexts.forEach((t) => t.setText("").setColor("#22e898"));
    }
    handleLaunchCascade() {
      if (this.screenState !== "playing") return;
      if (this.phase !== "ready_to_run" && this.phase !== "remainder_fail") return;
      this.sfx.unlockAndStartBgm();
      this.clearCascadeReadouts();
      const lvl = this.currentLevel;
      const { middle, bottom } = evaluateSyntheticDivision(lvl.coeffs, this.selectedC);
      const steps = [];
      steps.push({
        col: 0,
        type: "drop",
        value: bottom[0],
        operandA: lvl.coeffs[0],
        operandB: 0,
        isGap: false
      });
      for (let col = 1; col < lvl.coeffs.length; col++) {
        const mulGap = lvl.gaps.some((g) => g.col === col && g.phase === "multiply");
        steps.push({
          col,
          type: "multiply",
          value: middle[col],
          operandA: bottom[col - 1],
          operandB: this.selectedC,
          isGap: mulGap
        });
        const addGap = lvl.gaps.some((g) => g.col === col && g.phase === "add");
        steps.push({
          col,
          type: "add",
          value: bottom[col],
          operandA: lvl.coeffs[col],
          operandB: middle[col],
          isGap: addGap
        });
      }
      this.cascadeSteps = steps;
      this.currentStepIdx = 0;
      this.stepProgress = 0;
      this.turboActive = false;
      this.turboBonusEarned = 0;
      this.gapBonusEarned = 0;
      this.phase = "cascading";
      this.ui.setPhase(this.phase, this.turboActive);
      this.ui.setStatus(
        `Running cascade for c = ${this.selectedC} (${formatFactor(this.selectedC)})... Press TURBO (Space) for bonus!`,
        "info"
      );
      this.sfx.playDrop();
      this.syncPublicState();
    }
    handleToggleTurbo() {
      if (this.phase !== "cascading") return;
      this.turboActive = !this.turboActive;
      if (this.turboActive) {
        this.sfx.playTurbo();
        this.emitSparks(this.locoX - 45, this.layout.locoRailY - 18, 16756782, 14);
      } else {
        this.sfx.playSwitch(-2);
      }
      this.ui.setPhase(this.phase, this.turboActive);
      this.syncPublicState();
    }
    triggerGapChallenge(stepIdx, step) {
      this.phase = "gap_pause";
      this.turboActive = false;
      this.sfx.playGapAlert();
      const prompt = step.type === "multiply" ? `${step.operandA} \xD7 (${step.operandB}) = ?` : `${step.operandA} + (${step.operandB}) = ?`;
      this.activeGap = {
        stepIndex: stepIdx,
        col: step.col,
        phase: step.type === "multiply" ? "multiply" : "add",
        prompt,
        correctValue: step.value,
        options: buildGapOptions(step.value),
        timeRemaining: 5.5,
        maxTime: 5.5
      };
      this.ui.setPhase(this.phase, false);
      this.ui.showGapChallenge(this.activeGap);
      this.ui.setStatus("JUNCTION GAP! Select the correct mental-math patch before time runs out!", "warn");
      this.syncPublicState();
    }
    handleSelectGapOption(chosen) {
      if (this.phase !== "gap_pause" || !this.activeGap) return;
      const gap = this.activeGap;
      const step = this.cascadeSteps[gap.stepIndex];
      if (chosen === gap.correctValue) {
        this.sfx.playGapPatch();
        this.gapBonusEarned += 150;
        this.totalGapsPatched += 1;
        this.patchedCols.add(`${gap.col}:${gap.phase}`);
        this.emitSparks(this.layout.colX[gap.col], gap.phase === "multiply" ? this.layout.rowMidY : this.layout.rowBotY, 2287768, 18);
        this.ui.setStatus(`Rail patched! +150 Junction Bonus!`, "success");
      } else {
        this.sfx.playError();
        this.streak = 0;
        this.shakeTimer = 0.28;
        this.emitSparks(this.layout.colX[gap.col], this.layout.rowBotY, 16733296, 16);
        this.ui.setStatus(`Missed patch (${gap.prompt.replace("?", String(gap.correctValue))}) \u2014 emergency auto-patch engaged!`, "error");
        this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
      }
      this.activeGap = null;
      this.ui.showGapChallenge(null);
      this.phase = "cascading";
      this.ui.setPhase(this.phase, this.turboActive);
      this.commitStepValue(step);
      this.advanceCascadeStep();
      this.syncPublicState();
    }
    commitStepValue(step) {
      const x = this.layout.colX[step.col];
      if (step.type === "drop") {
        this.completedBot[step.col] = step.value;
        this.botTexts[step.col].setText(`${step.value}`).setColor("#38e2ff");
        this.emitSparks(x, this.layout.rowBotY, 3728127, 8);
      } else if (step.type === "multiply") {
        this.completedMid[step.col] = step.value;
        this.midTexts[step.col].setText(`${step.value}`);
        this.sfx.playMultiply(step.col);
        this.emitSparks(x, this.layout.rowMidY, 16756782, 10);
      } else {
        this.completedBot[step.col] = step.value;
        const isLast = step.col === this.currentLevel.coeffs.length - 1;
        const color = isLast ? step.value === 0 ? "#22e898" : "#ff5470" : "#22e898";
        this.botTexts[step.col].setText(`${step.value}`).setColor(color);
        this.sfx.playAdd(step.col);
        this.emitSparks(x, this.layout.rowBotY, isLast && step.value !== 0 ? 16733296 : 2287768, 10);
      }
      if (this.turboActive) {
        this.turboBonusEarned += 25;
      }
    }
    advanceCascadeStep() {
      this.currentStepIdx++;
      this.stepProgress = 0;
      if (this.currentStepIdx >= this.cascadeSteps.length) {
        this.finishCascade();
      }
    }
    finishCascade() {
      const lvl = this.currentLevel;
      const { remainder, quotient } = evaluateSyntheticDivision(lvl.coeffs, this.selectedC);
      this.remainderValue = remainder;
      if (remainder === 0) {
        this.phase = "gate_open";
        this.turboActive = false;
        this.gateSprite.setFrame(1);
        this.sfx.playGateUnlock();
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const basePts = 300 + lvl.degree * 50;
        const streakBonus = (this.streak - 1) * 75;
        const earned = basePts + streakBonus + this.turboBonusEarned + this.gapBonusEarned;
        this.score += earned;
        this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
        this.ui.setPhase(this.phase, false);
        this.ui.setStatus(
          `Remainder = 0! Factor Gate UNLOCKED! Depressed Quotient: ${formatPolynomial(quotient)}`,
          "success"
        );
        this.locoTargetX = this.layout.w + 180;
        this.emitSparks(this.layout.gateX, this.layout.locoRailY - 45, 2287768, 36);
        this.gateOpenTimer = 1.25;
      } else {
        this.phase = "remainder_fail";
        this.turboActive = false;
        this.streak = 0;
        this.shakeTimer = 0.35;
        this.sfx.playError();
        this.ui.updateStats(this.levelIndex, LEVELS.length, this.score, this.streak);
        this.ui.setPhase(this.phase, false);
        this.ui.setStatus(
          `Remainder Theorem: P(${this.selectedC}) = ${remainder} \u2260 0, so ${formatFactor(this.selectedC)} is NOT a factor. Pick another c!`,
          "error"
        );
        this.emitSparks(this.layout.gateX - 18, this.layout.locoRailY - 30, 16733296, 24);
      }
      this.syncPublicState();
    }
    handleNextLevel() {
      this.sfx.playSwitch(5);
      if (this.levelIndex + 1 >= LEVELS.length) {
        this.screenState = "victory";
        this.ui.showVictory(this.score, this.bestStreak, this.totalGapsPatched);
      } else {
        this.screenState = "playing";
        this.ui.setScreen("playing");
        this.loadLevel(this.levelIndex + 1, true);
      }
      this.syncPublicState();
    }
    handleKeyDown(e) {
      if (e.repeat) return;
      const key = e.key;
      if (key === "m" || key === "M") {
        const muted = this.sfx.toggleMute();
        this.ui.setMuteLabel(muted);
        return;
      }
      if (this.screenState === "title") {
        if (key === "Enter" || key === " ") {
          e.preventDefault();
          this.startGame();
        }
        return;
      }
      if (this.screenState === "level_clear") {
        if (key === "Enter" || key === " ") {
          e.preventDefault();
          this.handleNextLevel();
        }
        return;
      }
      if (this.screenState === "victory") {
        if (key === "Enter" || key === " ") {
          e.preventDefault();
          this.restartFullRun();
        }
        return;
      }
      if (this.phase === "loading") {
        if (key === "0") {
          this.handlePlaceZero();
        } else if (key === "Backspace") {
          e.preventDefault();
          this.handleUndoSlot();
        } else if (key === "Enter") {
          e.preventDefault();
          this.handleLockLineup();
        }
        return;
      }
      if (this.phase === "ready_to_run" || this.phase === "remainder_fail") {
        const cands = this.currentLevel.candidates;
        const idx = cands.indexOf(this.selectedC);
        if (key === "ArrowLeft" || key === "a" || key === "A") {
          const nextIdx = (idx - 1 + cands.length) % cands.length;
          this.handleSelectRoot(cands[nextIdx]);
        } else if (key === "ArrowRight" || key === "d" || key === "D") {
          const nextIdx = (idx + 1) % cands.length;
          this.handleSelectRoot(cands[nextIdx]);
        } else if (key === " " || key === "Enter") {
          e.preventDefault();
          this.handleLaunchCascade();
        }
        return;
      }
      if (this.phase === "cascading") {
        if (key === " " || key === "t" || key === "T") {
          e.preventDefault();
          this.handleToggleTurbo();
        } else if (key === "r" || key === "R" || key === "ArrowLeft" || key === "ArrowRight") {
          this.handlePrecisionSwitch();
        }
        return;
      }
      if (this.phase === "gap_pause" && this.activeGap) {
        const idx = Number(key) - 1;
        if (idx >= 0 && idx < this.activeGap.options.length) {
          this.handleSelectGapOption(this.activeGap.options[idx]);
        }
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (i) => Boolean(pad.buttons[i]?.pressed) && !this.prevPadButtons[i];
      if (this.screenState === "title" && pressed(0)) {
        this.startGame();
      } else if (this.screenState === "level_clear" && pressed(0)) {
        this.handleNextLevel();
      } else if (this.screenState === "playing") {
        if (this.phase === "ready_to_run" || this.phase === "remainder_fail") {
          const cands = this.currentLevel.candidates;
          const idx = cands.indexOf(this.selectedC);
          if (pressed(14)) this.handleSelectRoot(cands[(idx - 1 + cands.length) % cands.length]);
          if (pressed(15)) this.handleSelectRoot(cands[(idx + 1) % cands.length]);
          if (pressed(0)) this.handleLaunchCascade();
        } else if (this.phase === "cascading") {
          if (pressed(0)) this.handleToggleTurbo();
          if (pressed(1)) this.handlePrecisionSwitch();
        }
      }
      this.prevPadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    updateSwitchReadout() {
      this.switchValText.setText(`${this.selectedC}`);
      this.switchFactorText.setText(formatFactor(this.selectedC));
    }
    emitSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 170;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
          color,
          size: 2.5 + Math.random() * 3
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.pollGamepad();
      if (!this.isPaused) {
        this.stepSimulation(dt);
      }
      this.renderSchematic();
      this.syncPublicState();
    }
    stepSimulation(dt) {
      this.simTime += dt;
      const scrollSpeed = this.phase === "gate_open" ? 260 : this.phase === "cascading" ? this.turboActive ? 140 : 58 : 14;
      this.bgScrollX += scrollSpeed * dt;
      this.bgTile.tilePositionX = this.bgScrollX;
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const mag = this.shakeTimer * 18;
        this.cameras.main.setScroll(
          (Math.random() - 0.5) * mag,
          (Math.random() - 0.5) * mag
        );
      } else {
        this.cameras.main.setScroll(0, 0);
      }
      if (this.errorFlashTimer > 0) {
        this.errorFlashTimer = Math.max(0, this.errorFlashTimer - dt);
      }
      if (this.phase === "cascading" && this.currentStepIdx >= 0 && this.currentStepIdx < this.cascadeSteps.length) {
        const step = this.cascadeSteps[this.currentStepIdx];
        const baseDur = step.type === "drop" ? 0.65 : 0.85;
        const speedMul = this.turboActive ? 2.4 : 1;
        this.stepProgress += dt * speedMul / baseDur;
        this.locoTargetX = this.layout.colX[step.col];
        if (this.turboActive && Math.random() < 0.55) {
          this.sparks.push({
            x: this.locoX - 48,
            y: this.layout.locoRailY - 22 + (Math.random() - 0.5) * 10,
            vx: -140 - Math.random() * 90,
            vy: (Math.random() - 0.5) * 35,
            life: 0.25,
            maxLife: 0.25,
            color: Math.random() < 0.5 ? 16756782 : 3728127,
            size: 3.5
          });
        }
        if (step.isGap && this.stepProgress >= 0.52) {
          this.triggerGapChallenge(this.currentStepIdx, step);
        } else if (this.stepProgress >= 1) {
          this.commitStepValue(step);
          this.advanceCascadeStep();
        }
      } else if (this.phase === "gap_pause" && this.activeGap) {
        this.activeGap.timeRemaining -= dt;
        this.ui.updateGapTimer(this.activeGap.timeRemaining, this.activeGap.maxTime);
        if (this.activeGap.timeRemaining <= 0) {
          this.handleSelectGapOption(this.activeGap.correctValue + 9999);
        }
      } else if (this.phase === "gate_open") {
        this.gateOpenTimer -= dt;
        if (this.gateOpenTimer <= 0) {
          const lvl = this.currentLevel;
          const { quotient } = evaluateSyntheticDivision(lvl.coeffs, this.selectedC);
          const earned = 300 + lvl.degree * 50 + Math.max(0, this.streak - 1) * 75 + this.turboBonusEarned + this.gapBonusEarned;
          this.screenState = "level_clear";
          this.ui.showLevelClear(
            lvl,
            this.selectedC,
            quotient,
            earned,
            this.streak,
            this.score,
            this.levelIndex + 1 >= LEVELS.length
          );
        }
      }
      const locoEase = this.phase === "gate_open" ? 3.5 : 6.5;
      this.locoX += (this.locoTargetX - this.locoX) * Math.min(1, dt * locoEase);
      const bob = Math.sin(this.simTime * (this.turboActive ? 26 : 10)) * 1.4;
      this.locoSprite.setPosition(this.locoX, this.layout.locoRailY + bob);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 260 * dt;
        }
      }
    }
    layoutScene(w, h) {
      const compact = h < 480 || w < 720;
      const topSafe = compact ? 90 : 138;
      const bottomSafe = compact ? 58 : 84;
      const playH = Math.max(180, h - topSafe - bottomSafe);
      const bgScale = Math.max(h / 1024, w / 2048);
      this.bgTile.setSize(w, h);
      this.bgTile.setTileScale(bgScale, bgScale);
      const n = this.currentLevel.coeffs.length;
      const usableW = Math.min(w * 0.92, 1080);
      const leftEdge = (w - usableW) * 0.5;
      const switchX = leftEdge + usableW * 0.09;
      const colsLeft = leftEdge + usableW * 0.22;
      const colsRight = leftEdge + usableW * 0.69;
      const gateX = leftEdge + usableW * 0.88;
      const colSpacing = n > 1 ? (colsRight - colsLeft) / (n - 1) : 120;
      const colX = [];
      for (let i = 0; i < n; i++) {
        colX.push(colsLeft + i * colSpacing);
      }
      const railTopY = topSafe + playH * 0.34;
      const rowMidY = topSafe + playH * 0.54;
      const rowBotY = topSafe + playH * 0.74;
      const locoRailY = topSafe + playH * 0.94;
      const carHeight = Math.min(compact ? 38 : 54, playH * 0.21);
      const carWidth = Math.min(colSpacing * 0.84, carHeight * 2.45);
      this.layout = {
        w,
        h,
        topSafe,
        bottomSafe,
        railTopY,
        rowMidY,
        rowBotY,
        locoRailY,
        switchX,
        gateX,
        colX,
        colSpacing,
        carWidth,
        carHeight,
        compact
      };
      const locoScale = carHeight * 1.02 / 107;
      this.locoSprite.setScale(locoScale);
      if (this.locoX === 0) {
        this.locoX = switchX - 18;
        this.locoTargetX = this.locoX;
      }
      this.locoSprite.setPosition(this.locoX, locoRailY);
      const maxGateW = usableW * 0.22;
      const gateScale = Math.min(playH * 0.42 / 178, maxGateW / 248);
      this.gateSprite.setScale(gateScale);
      this.gateSprite.setPosition(gateX, locoRailY + 2);
      this.switchValText.setFontSize(compact ? "22px" : "30px").setPosition(switchX, railTopY - carHeight * 0.48);
      this.switchFactorText.setFontSize(compact ? "11px" : "13px").setPosition(switchX, railTopY + 14);
      this.updateSwitchReadout();
      this.remainderLabelText.setFontSize(compact ? "10px" : "12px").setPosition(colX[n - 1], rowBotY + (compact ? 22 : 28));
      for (let i = 0; i < n; i++) {
        const cx = colX[i];
        this.degreeTexts[i]?.setFontSize(compact ? "11px" : "13px").setColor("#9ec4e6").setPosition(cx, railTopY - carHeight - (compact ? 14 : 20));
        this.midTexts[i]?.setFontSize(compact ? "18px" : "22px").setPosition(cx, rowMidY);
        this.botTexts[i]?.setFontSize(compact ? "20px" : "25px").setPosition(cx, rowBotY);
        this.slotHitZones[i]?.setPosition(cx, railTopY - carHeight * 0.45).setSize(carWidth, carHeight + 16);
        const spr = this.carSprites[i];
        const txt = this.carTexts[i];
        const placed = this.placedSlots[i];
        if (spr && placed) {
          const isZero = placed.termIndex === null;
          this.applyCarTransform(spr, isZero, cx, railTopY);
          if (txt) {
            txt.setFontSize(compact ? "17px" : "22px").setPosition(cx, railTopY + this.getCarScreenOffsetY(isZero));
          }
        }
      }
    }
    renderSchematic() {
      const L = this.layout;
      if (!L) return;
      this.trackGfx.clear();
      this.arrowGfx.clear();
      this.fxGfx.clear();
      const lvl = this.currentLevel;
      const n = lvl.coeffs.length;
      const firstColX = L.colX[0];
      const lastColX = L.colX[n - 1];
      const plateX = L.switchX - 58;
      const plateY = L.railTopY - L.carHeight - 28;
      const plateW = L.gateX - plateX + 64;
      const plateH = L.locoRailY - plateY + 18;
      this.trackGfx.fillStyle(397342, 0.72);
      this.trackGfx.fillRoundedRect(plateX, plateY, plateW, plateH, 14);
      this.trackGfx.lineStyle(1.5, 3728127, 0.25);
      this.trackGfx.strokeRoundedRect(plateX, plateY, plateW, plateH, 14);
      const trackLeft = L.switchX + 38;
      const trackRight = lastColX + L.colSpacing * 0.48;
      this.trackGfx.lineStyle(4, 2902118, 0.9);
      this.trackGfx.lineBetween(trackLeft, L.railTopY + 2, trackRight, L.railTopY + 2);
      this.trackGfx.lineStyle(1.5, 3728127, 0.55);
      this.trackGfx.lineBetween(trackLeft, L.railTopY, trackRight, L.railTopY);
      this.trackGfx.lineStyle(5, 2440793, 0.95);
      this.trackGfx.lineBetween(plateX + 8, L.locoRailY + 2, L.w, L.locoRailY + 2);
      this.trackGfx.lineStyle(2, 2287768, this.phase === "gate_open" ? 0.9 : 0.35);
      this.trackGfx.lineBetween(plateX + 8, L.locoRailY, L.w, L.locoRailY);
      const boxW = L.compact ? 58 : 74;
      const boxH = L.compact ? 42 : 52;
      const boxLeft = L.switchX - boxW * 0.5;
      const boxTop = L.railTopY - L.carHeight * 0.48 - boxH * 0.5;
      this.trackGfx.fillStyle(1319477, 0.92);
      this.trackGfx.fillRoundedRect(boxLeft, boxTop, boxW, boxH, 8);
      this.trackGfx.lineStyle(2.5, 16756782, 0.9);
      this.trackGfx.strokeRoundedRect(boxLeft, boxTop, boxW, boxH, 8);
      const dividerX = (L.switchX + firstColX) * 0.5 - 8;
      const sumLineY = (L.rowMidY + L.rowBotY) * 0.5;
      this.trackGfx.lineStyle(3, 3728127, 0.78);
      this.trackGfx.lineBetween(dividerX, L.railTopY - L.carHeight * 0.85, dividerX, sumLineY);
      this.trackGfx.lineBetween(dividerX, sumLineY, trackRight, sumLineY);
      const remColor = this.remainderValue === null ? 3728127 : this.remainderValue === 0 ? 2287768 : 16733296;
      const remBoxW = L.compact ? 52 : 66;
      const remBoxH = L.compact ? 34 : 42;
      this.trackGfx.fillStyle(remColor, this.remainderValue === null ? 0.08 : 0.22);
      this.trackGfx.fillRoundedRect(
        lastColX - remBoxW * 0.5,
        L.rowBotY - remBoxH * 0.5,
        remBoxW,
        remBoxH,
        8
      );
      this.trackGfx.lineStyle(2, remColor, 0.85);
      this.trackGfx.strokeRoundedRect(
        lastColX - remBoxW * 0.5,
        L.rowBotY - remBoxH * 0.5,
        remBoxW,
        remBoxH,
        8
      );
      for (let i = 0; i < n; i++) {
        const cx = L.colX[i];
        const isNext = this.phase === "loading" && this.placedSlots.findIndex((s) => s === null) === i;
        const isErr = this.errorSlotIdx === i && this.errorFlashTimer > 0;
        if (!this.placedSlots[i] || isErr) {
          const slotW = L.carWidth * 0.92;
          const slotH = L.carHeight * 0.88;
          const col = isErr ? 16733296 : isNext ? 3728127 : 4943505;
          const alpha = isErr ? 0.95 : isNext ? 0.65 + Math.sin(this.simTime * 6) * 0.25 : 0.35;
          this.trackGfx.lineStyle(2, col, alpha);
          this.trackGfx.strokeRoundedRect(cx - slotW * 0.5, L.railTopY - slotH - 2, slotW, slotH, 7);
        }
      }
      for (const gap of lvl.gaps) {
        const gx = L.colX[gap.col];
        const gy = gap.phase === "multiply" ? L.rowMidY : L.rowBotY;
        const patched = this.patchedCols.has(`${gap.col}:${gap.phase}`);
        const color = patched ? 2287768 : 16756782;
        const pulse = patched ? 0.5 : 0.55 + Math.sin(this.simTime * 8) * 0.35;
        this.trackGfx.lineStyle(2, color, pulse);
        this.trackGfx.strokeRoundedRect(gx - 28, gy - 18, 56, 36, 6);
      }
      if (this.cascadeSteps.length > 0) {
        const maxIdx = Math.min(this.currentStepIdx, this.cascadeSteps.length - 1);
        for (let i = 0; i <= maxIdx; i++) {
          const step = this.cascadeSteps[i];
          const frac = i < this.currentStepIdx ? 1 : Math.min(1, this.stepProgress);
          const cx = L.colX[step.col];
          if (step.type === "drop") {
            this.drawSchematicArrow(
              cx,
              L.railTopY + 8,
              cx,
              L.rowBotY - 22,
              frac,
              3728127,
              i === this.currentStepIdx
            );
          } else if (step.type === "multiply") {
            const prevX = L.colX[step.col - 1];
            this.drawSchematicArrow(
              prevX + 20,
              L.rowBotY - 12,
              cx - 20,
              L.rowMidY + 10,
              frac,
              16756782,
              i === this.currentStepIdx
            );
          } else {
            this.drawSchematicArrow(
              cx,
              L.rowMidY + 14,
              cx,
              L.rowBotY - 20,
              frac,
              2287768,
              i === this.currentStepIdx
            );
          }
        }
      }
      for (const p of this.sparks) {
        const a = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, a);
        this.fxGfx.fillCircle(p.x, p.y, p.size * a);
      }
    }
    drawSchematicArrow(x1, y1, x2, y2, frac, color, active) {
      const tx = x1 + (x2 - x1) * frac;
      const ty = y1 + (y2 - y1) * frac;
      this.arrowGfx.lineStyle(active ? 3.5 : 2, color, active ? 0.95 : 0.45);
      this.arrowGfx.lineBetween(x1, y1, tx, ty);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const headLen = active ? 10 : 7;
      this.arrowGfx.fillStyle(color, active ? 1 : 0.5);
      this.arrowGfx.fillTriangle(
        tx,
        ty,
        tx - Math.cos(angle - 0.45) * headLen,
        ty - Math.sin(angle - 0.45) * headLen,
        tx - Math.cos(angle + 0.45) * headLen,
        ty - Math.sin(angle + 0.45) * headLen
      );
      if (active && frac < 1) {
        this.arrowGfx.fillStyle(16777215, 0.95);
        this.arrowGfx.fillCircle(tx, ty, 4.5);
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
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#070d16",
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
      scene: [RailYardScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVc1YWV4cS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmFpbFlhcmRTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc291bmQudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJhaWxZYXJkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9SYWlsWWFyZFNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBmb250IGxvYWQgZXJyb3JzIGFuZCBjb250aW51ZSBib290aW5nXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcwZDE2JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW1JhaWxZYXJkU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBHdWFyZCBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgYnVpbGRHYXBPcHRpb25zLFxuICBkZWdyZWVMYWJlbCxcbiAgZXZhbHVhdGVTeW50aGV0aWNEaXZpc2lvbixcbiAgZm9ybWF0RmFjdG9yLFxuICBmb3JtYXRQb2x5bm9taWFsLFxuICBnZXROb25aZXJvVGVybXMsXG4gIExFVkVMUyxcbn0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi4vc291bmQnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi4vdWknO1xuaW1wb3J0IHR5cGUge1xuICBDYXNjYWRlU3RlcCxcbiAgR2FtZVB1YmxpY1N0YXRlLFxuICBHYXBDaGFsbGVuZ2UsXG4gIExldmVsQ29uZmlnLFxuICBQbGF5UGhhc2UsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIHRvcFNhZmU6IG51bWJlcjtcbiAgYm90dG9tU2FmZTogbnVtYmVyO1xuICByYWlsVG9wWTogbnVtYmVyO1xuICByb3dNaWRZOiBudW1iZXI7XG4gIHJvd0JvdFk6IG51bWJlcjtcbiAgbG9jb1JhaWxZOiBudW1iZXI7XG4gIHN3aXRjaFg6IG51bWJlcjtcbiAgZ2F0ZVg6IG51bWJlcjtcbiAgY29sWDogbnVtYmVyW107XG4gIGNvbFNwYWNpbmc6IG51bWJlcjtcbiAgY2FyV2lkdGg6IG51bWJlcjtcbiAgY2FySGVpZ2h0OiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQbGFjZWRTbG90IHtcbiAgdmFsdWU6IG51bWJlcjtcbiAgdGVybUluZGV4OiBudW1iZXIgfCBudWxsOyAvLyBudWxsIGlmIDAtY2FyXG59XG5cbmV4cG9ydCBjbGFzcyBSYWlsWWFyZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzZnghOiBTb3VuZEVuZ2luZTtcbiAgcHJpdmF0ZSB1aSE6IEdhbWVVSTtcblxuICAvLyBHYW1lIHByb2dyZXNzaW9uIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogUGxheVBoYXNlID0gJ2xvYWRpbmcnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSB0b3RhbEdhcHNQYXRjaGVkID0gMDtcblxuICAvLyBQZXItbGV2ZWwgc3RhdGVcbiAgcHJpdmF0ZSBzZWxlY3RlZEMgPSAxO1xuICBwcml2YXRlIHBsYWNlZFNsb3RzOiAoUGxhY2VkU2xvdCB8IG51bGwpW10gPSBbXTtcbiAgcHJpdmF0ZSB0dXJib0FjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHR1cmJvQm9udXNFYXJuZWQgPSAwO1xuICBwcml2YXRlIGdhcEJvbnVzRWFybmVkID0gMDtcbiAgcHJpdmF0ZSByZW1haW5kZXJWYWx1ZTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FzY2FkZSBzaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgY2FzY2FkZVN0ZXBzOiBDYXNjYWRlU3RlcFtdID0gW107XG4gIHByaXZhdGUgY3VycmVudFN0ZXBJZHggPSAtMTtcbiAgcHJpdmF0ZSBzdGVwUHJvZ3Jlc3MgPSAwOyAvLyAwLi4xIHdpdGhpbiBjdXJyZW50IHN0ZXBcbiAgcHJpdmF0ZSBjb21wbGV0ZWRNaWQ6IChudW1iZXIgfCBudWxsKVtdID0gW107XG4gIHByaXZhdGUgY29tcGxldGVkQm90OiAobnVtYmVyIHwgbnVsbClbXSA9IFtdO1xuICBwcml2YXRlIHBhdGNoZWRDb2xzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYWN0aXZlR2FwOiBHYXBDaGFsbGVuZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnYXRlT3BlblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGJnU2Nyb2xsWCA9IDA7XG4gIHByaXZhdGUgbG9jb1ggPSAwO1xuICBwcml2YXRlIGxvY29UYXJnZXRYID0gMDtcbiAgcHJpdmF0ZSBzaGFrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlcnJvclNsb3RJZHggPSAtMTtcbiAgcHJpdmF0ZSBlcnJvckZsYXNoVGltZXIgPSAwO1xuXG4gIC8vIEdhbWVwYWQgZWRnZSBkZXRlY3Rpb25cbiAgcHJpdmF0ZSBwcmV2UGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHRyYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFycm93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR5bmFtaWNDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxvY29TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2F0ZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgY2FyU3ByaXRlczogKFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwpW10gPSBbXTtcbiAgcHJpdmF0ZSBjYXJUZXh0czogKFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbClbXSA9IFtdO1xuICBwcml2YXRlIHNsb3RIaXRab25lczogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmVbXSA9IFtdO1xuICBwcml2YXRlIGRlZ3JlZVRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgbWlkVGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBib3RUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHN3aXRjaFZhbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzd2l0Y2hGYWN0b3JUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmVtYWluZGVyTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBrZXlkb3duSGFuZGxlcj86IChlOiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnUmFpbFlhcmRTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhaWx5YXJkX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9yYWlseWFyZF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvY29tb3RpdmUnLCAnYXNzZXRzL3Nwcml0ZXMvbG9jb21vdGl2ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhaWxjYXJfY29lZmYnLCAnYXNzZXRzL3Nwcml0ZXMvcmFpbGNhcl9jb2VmZi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhaWxjYXJfemVybycsICdhc3NldHMvc3ByaXRlcy9yYWlsY2FyX3plcm8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdmYWN0b3JfZ2F0ZScsICdhc3NldHMvc3ByaXRlcy9mYWN0b3JfZ2F0ZV8yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgc2luZ2xldG9uIHN0YXRlIG9uIHJlc3RhcnRcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgICB0aGlzLnBoYXNlID0gJ2xvYWRpbmcnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy50b3RhbEdhcHNQYXRjaGVkID0gMDtcbiAgICB0aGlzLnR1cmJvQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVHYXAgPSBudWxsO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zZnggPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgICB0aGlzLnVpID0gbmV3IEdhbWVVSSh7XG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uUGxhY2VUZXJtOiAodGVybUlkeCwgY29lZmYpID0+IHRoaXMuaGFuZGxlUGxhY2VUZXJtKHRlcm1JZHgsIGNvZWZmKSxcbiAgICAgIG9uUGxhY2VaZXJvOiAoKSA9PiB0aGlzLmhhbmRsZVBsYWNlWmVybygpLFxuICAgICAgb25VbmRvU2xvdDogKCkgPT4gdGhpcy5oYW5kbGVVbmRvU2xvdCgpLFxuICAgICAgb25Mb2NrTGluZXVwOiAoKSA9PiB0aGlzLmhhbmRsZUxvY2tMaW5ldXAoKSxcbiAgICAgIG9uU2VsZWN0Um9vdDogKGMpID0+IHRoaXMuaGFuZGxlU2VsZWN0Um9vdChjKSxcbiAgICAgIG9uTGF1bmNoQ2FzY2FkZTogKCkgPT4gdGhpcy5oYW5kbGVMYXVuY2hDYXNjYWRlKCksXG4gICAgICBvblRvZ2dsZVR1cmJvOiAoKSA9PiB0aGlzLmhhbmRsZVRvZ2dsZVR1cmJvKCksXG4gICAgICBvblByZWNpc2lvblN3aXRjaDogKCkgPT4gdGhpcy5oYW5kbGVQcmVjaXNpb25Td2l0Y2goKSxcbiAgICAgIG9uU2VsZWN0R2FwT3B0aW9uOiAodmFsKSA9PiB0aGlzLmhhbmRsZVNlbGVjdEdhcE9wdGlvbih2YWwpLFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHRoaXMuaGFuZGxlTmV4dExldmVsKCksXG4gICAgICBvblJlc3RhcnRBbGw6ICgpID0+IHRoaXMucmVzdGFydEZ1bGxSdW4oKSxcbiAgICAgIG9uUmVzZXRMZXZlbDogKCkgPT4gdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4KSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy5zZngudG9nZ2xlTXV0ZSgpLFxuICAgIH0pO1xuICAgIHRoaXMudWkuc2V0TXV0ZUxhYmVsKHRoaXMuc2Z4LmlzTXV0ZWQoKSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHRpbGUgc3ByaXRlXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAncmFpbHlhcmRfYmcnKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTY2hlbWF0aWMgZ3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5keW5hbWljQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuYXJyb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIC8vIEdhdGUgc3ByaXRlICgyIHN0YXRlczogMD1sb2NrZWQsIDE9b3BlbilcbiAgICB0aGlzLmdhdGVTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2ZhY3Rvcl9nYXRlJywgMCkuc2V0T3JpZ2luKDAuNSwgMC45OCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBMb2NvbW90aXZlIHNwcml0ZVxuICAgIHRoaXMubG9jb1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsb2NvbW90aXZlJykuc2V0T3JpZ2luKDAuNSwgMC45Nikuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyBSb290IHN3aXRjaCB0ZXh0IG9iamVjdHNcbiAgICB0aGlzLnN3aXRjaFZhbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ2MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjAyZScsXG4gICAgICAgIHN0cm9rZTogJyMwNjBjMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICB0aGlzLnN3aXRjaEZhY3RvclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJyh4IC0gYyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzkzYjBjYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICB0aGlzLnJlbWFpbmRlckxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOTNiMGNjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIC8vIExvYWQgaW5pdGlhbCBsZXZlbCBkYXRhICh2aXNpYmxlIGxpdmUgYmVoaW5kIHRpdGxlIHNjcmVlbiEpXG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCd0aXRsZScpO1xuXG4gICAgLy8gSW5pdGlhbCBsYXlvdXQgJiByZXNpemUgbGlzdGVuZXJcbiAgICB0aGlzLmxheW91dFNjZW5lKHcsIGgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmtleWRvd25IYW5kbGVyID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHRoaXMuaGFuZGxlS2V5RG93bihlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5ZG93bkhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIGlmICh0aGlzLmtleWRvd25IYW5kbGVyKSB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5ZG93bkhhbmRsZXIpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgY3VycmVudExldmVsKCk6IExldmVsQ29uZmlnIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF0gPz8gTEVWRUxTWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkUHVibGljU3RhdGUoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBkdCA9IDEgLyA2MDtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBkdCkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgc2VsZWN0Um9vdDogKGM6IG51bWJlcikgPT4gdGhpcy5oYW5kbGVTZWxlY3RSb290KGMpLFxuICAgICAgYXV0b0xvYWRNYW5pZmVzdDogKCkgPT4gdGhpcy5hdXRvTG9hZE1hbmlmZXN0KCksXG4gICAgICBsYXVuY2hDYXNjYWRlOiAoKSA9PiB0aGlzLmhhbmRsZUxhdW5jaENhc2NhZGUoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFB1YmxpY1N0YXRlKCk6IEdhbWVQdWJsaWNTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxDb3VudDogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgc2VsZWN0ZWRDOiB0aGlzLnNlbGVjdGVkQyxcbiAgICAgIGxvYWRlZFNsb3RzOiB0aGlzLnBsYWNlZFNsb3RzLm1hcCgocykgPT4gKHMgPyBzLnZhbHVlIDogbnVsbCkpLFxuICAgICAgdHVyYm9BY3RpdmU6IHRoaXMudHVyYm9BY3RpdmUsXG4gICAgICByZW1haW5kZXI6IHRoaXMucmVtYWluZGVyVmFsdWUsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmxvY29YKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmxheW91dD8ubG9jb1JhaWxZID8/IDApLFxuICAgICAgICBhY3RpdmVDb2w6IHRoaXMuY3VycmVudFN0ZXBJZHggPj0gMCA/ICh0aGlzLmNhc2NhZGVTdGVwc1t0aGlzLmN1cnJlbnRTdGVwSWR4XT8uY29sID8/IDApIDogMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1B1YmxpY1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkUHVibGljU3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICd0aXRsZScpIHJldHVybjtcbiAgICB0aGlzLnNmeC5wbGF5U3dpdGNoKDQpO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCB0cnVlKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXN0YXJ0RnVsbFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2Z4LnBsYXlTd2l0Y2goNSk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMudG90YWxHYXBzUGF0Y2hlZCA9IDA7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBhbm5vdW5jZSA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcblxuICAgIHRoaXMucGhhc2UgPSAnbG9hZGluZyc7XG4gICAgdGhpcy5zZWxlY3RlZEMgPSBsdmwuZGVmYXVsdEM7XG4gICAgdGhpcy5wbGFjZWRTbG90cyA9IG5ldyBBcnJheShsdmwuY29lZmZzLmxlbmd0aCkuZmlsbChudWxsKTtcbiAgICB0aGlzLnR1cmJvQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50dXJib0JvbnVzRWFybmVkID0gMDtcbiAgICB0aGlzLmdhcEJvbnVzRWFybmVkID0gMDtcbiAgICB0aGlzLnJlbWFpbmRlclZhbHVlID0gbnVsbDtcbiAgICB0aGlzLmNhc2NhZGVTdGVwcyA9IFtdO1xuICAgIHRoaXMuY3VycmVudFN0ZXBJZHggPSAtMTtcbiAgICB0aGlzLnN0ZXBQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5jb21wbGV0ZWRNaWQgPSBuZXcgQXJyYXkobHZsLmNvZWZmcy5sZW5ndGgpLmZpbGwobnVsbCk7XG4gICAgdGhpcy5jb21wbGV0ZWRCb3QgPSBuZXcgQXJyYXkobHZsLmNvZWZmcy5sZW5ndGgpLmZpbGwobnVsbCk7XG4gICAgdGhpcy5wYXRjaGVkQ29scy5jbGVhcigpO1xuICAgIHRoaXMuYWN0aXZlR2FwID0gbnVsbDtcbiAgICB0aGlzLmdhdGVPcGVuVGltZXIgPSAwO1xuICAgIHRoaXMuZXJyb3JTbG90SWR4ID0gLTE7XG4gICAgdGhpcy5lcnJvckZsYXNoVGltZXIgPSAwO1xuXG4gICAgdGhpcy5nYXRlU3ByaXRlLnNldEZyYW1lKDApO1xuICAgIHRoaXMudWkucmVuZGVyTGV2ZWxIZWFkZXIobHZsKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVN0YXRzKHRoaXMubGV2ZWxJbmRleCwgTEVWRUxTLmxlbmd0aCwgdGhpcy5zY29yZSwgdGhpcy5zdHJlYWspO1xuICAgIHRoaXMudWkucmVuZGVyUm9vdENhbmRpZGF0ZXMobHZsLCB0aGlzLnNlbGVjdGVkQyk7XG4gICAgdGhpcy51aS5zZXRQaGFzZSh0aGlzLnBoYXNlLCB0aGlzLnR1cmJvQWN0aXZlKTtcbiAgICB0aGlzLnVpLnNob3dHYXBDaGFsbGVuZ2UobnVsbCk7XG4gICAgaWYgKGFubm91bmNlKSB7XG4gICAgICB0aGlzLnVpLnNldFN0YXR1cyhsdmwudGlwLCAnaW5mbycpO1xuICAgIH1cblxuICAgIHRoaXMucmVidWlsZFNsb3RPYmplY3RzKCk7XG4gICAgdGhpcy5yZWZyZXNoTG9hZGVyVUkoKTtcbiAgICBpZiAodGhpcy5sYXlvdXQpIHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIH1cbiAgICB0aGlzLmxvY29YID0gdGhpcy5sYXlvdXQgPyB0aGlzLmxheW91dC5zd2l0Y2hYIC0gNDAgOiAxMjA7XG4gICAgdGhpcy5sb2NvVGFyZ2V0WCA9IHRoaXMubG9jb1g7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFNsb3RPYmplY3RzKCk6IHZvaWQge1xuICAgIHRoaXMuZHluYW1pY0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5jYXJTcHJpdGVzID0gW107XG4gICAgdGhpcy5jYXJUZXh0cyA9IFtdO1xuICAgIHRoaXMuc2xvdEhpdFpvbmVzID0gW107XG4gICAgdGhpcy5kZWdyZWVUZXh0cyA9IFtdO1xuICAgIHRoaXMubWlkVGV4dHMgPSBbXTtcbiAgICB0aGlzLmJvdFRleHRzID0gW107XG5cbiAgICBjb25zdCBuID0gdGhpcy5jdXJyZW50TGV2ZWwuY29lZmZzLmxlbmd0aDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgZGVnVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgZGVncmVlTGFiZWwodGhpcy5jdXJyZW50TGV2ZWwuZGVncmVlIC0gaSksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjN2RhNmM3JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5keW5hbWljQ29udGFpbmVyLmFkZChkZWdUeHQpO1xuICAgICAgdGhpcy5kZWdyZWVUZXh0cy5wdXNoKGRlZ1R4dCk7XG5cbiAgICAgIGNvbnN0IG1pZFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmYjAyZScsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA2MGMxNCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmR5bmFtaWNDb250YWluZXIuYWRkKG1pZFR4dCk7XG4gICAgICB0aGlzLm1pZFRleHRzLnB1c2gobWlkVHh0KTtcblxuICAgICAgY29uc3QgYm90VHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgICAgY29sb3I6ICcjMjJlODk4JyxcbiAgICAgICAgICBzdHJva2U6ICcjMDYwYzE0JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuZHluYW1pY0NvbnRhaW5lci5hZGQoYm90VHh0KTtcbiAgICAgIHRoaXMuYm90VGV4dHMucHVzaChib3RUeHQpO1xuXG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA5NiwgNjQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IHNsb3RJZHggPSBpO1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ2xvYWRpbmcnICYmIHRoaXMucGxhY2VkU2xvdHNbc2xvdElkeF0pIHtcbiAgICAgICAgICB0aGlzLnJlbW92ZVNsb3RBdChzbG90SWR4KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmR5bmFtaWNDb250YWluZXIuYWRkKHpvbmUpO1xuICAgICAgdGhpcy5zbG90SGl0Wm9uZXMucHVzaCh6b25lKTtcblxuICAgICAgdGhpcy5jYXJTcHJpdGVzLnB1c2gobnVsbCk7XG4gICAgICB0aGlzLmNhclRleHRzLnB1c2gobnVsbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTG9hZGVyVUkoKTogdm9pZCB7XG4gICAgY29uc3QgdXNlZCA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIHRoaXMucGxhY2VkU2xvdHMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgaWYgKHMgJiYgcy50ZXJtSW5kZXggIT09IG51bGwpIHVzZWQuYWRkKHMudGVybUluZGV4KTtcbiAgICB9KTtcbiAgICBjb25zdCBhbGxGaWxsZWQgPSB0aGlzLnBsYWNlZFNsb3RzLmV2ZXJ5KChzKSA9PiBzICE9PSBudWxsKTtcbiAgICB0aGlzLnVpLnJlbmRlckxvYWRlclRyYXkodGhpcy5jdXJyZW50TGV2ZWwsIHVzZWQsIGFsbEZpbGxlZCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBsYWNlVGVybSh0ZXJtSW5kZXg6IG51bWJlciwgY29lZmY6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2xvYWRpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBlbXB0eUlkeCA9IHRoaXMucGxhY2VkU2xvdHMuZmluZEluZGV4KChzKSA9PiBzID09PSBudWxsKTtcbiAgICBpZiAoZW1wdHlJZHggPT09IC0xKSByZXR1cm47XG5cbiAgICB0aGlzLnBsYWNlZFNsb3RzW2VtcHR5SWR4XSA9IHsgdmFsdWU6IGNvZWZmLCB0ZXJtSW5kZXggfTtcbiAgICB0aGlzLmVycm9yU2xvdElkeCA9IC0xO1xuICAgIHRoaXMuc2Z4LnBsYXlDbGFjayhmYWxzZSk7XG4gICAgdGhpcy5zcGF3bkNhclZpc3VhbChlbXB0eUlkeCwgY29lZmYsIGZhbHNlKTtcbiAgICB0aGlzLnJlZnJlc2hMb2FkZXJVSSgpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBsYWNlWmVybygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdsb2FkaW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgZW1wdHlJZHggPSB0aGlzLnBsYWNlZFNsb3RzLmZpbmRJbmRleCgocykgPT4gcyA9PT0gbnVsbCk7XG4gICAgaWYgKGVtcHR5SWR4ID09PSAtMSkgcmV0dXJuO1xuXG4gICAgdGhpcy5wbGFjZWRTbG90c1tlbXB0eUlkeF0gPSB7IHZhbHVlOiAwLCB0ZXJtSW5kZXg6IG51bGwgfTtcbiAgICB0aGlzLmVycm9yU2xvdElkeCA9IC0xO1xuICAgIHRoaXMuc2Z4LnBsYXlDbGFjayh0cnVlKTtcbiAgICB0aGlzLnNwYXduQ2FyVmlzdWFsKGVtcHR5SWR4LCAwLCB0cnVlKTtcbiAgICB0aGlzLnJlZnJlc2hMb2FkZXJVSSgpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVVuZG9TbG90KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2xvYWRpbmcnKSByZXR1cm47XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGxhY2VkU2xvdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGlmICh0aGlzLnBsYWNlZFNsb3RzW2ldICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMucmVtb3ZlU2xvdEF0KGkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVTbG90QXQoc2xvdElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wbGFjZWRTbG90c1tzbG90SWR4XSA9IG51bGw7XG4gICAgdGhpcy5lcnJvclNsb3RJZHggPSAtMTtcbiAgICB0aGlzLmNhclNwcml0ZXNbc2xvdElkeF0/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmNhclNwcml0ZXNbc2xvdElkeF0gPSBudWxsO1xuICAgIHRoaXMuY2FyVGV4dHNbc2xvdElkeF0/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmNhclRleHRzW3Nsb3RJZHhdID0gbnVsbDtcbiAgICB0aGlzLnNmeC5wbGF5U3dpdGNoKC0zKTtcbiAgICB0aGlzLnJlZnJlc2hMb2FkZXJVSSgpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGF1dG9Mb2FkTWFuaWZlc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdsb2FkaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGNvbnN0IG5vblplcm8gPSBnZXROb25aZXJvVGVybXMobHZsKTtcbiAgICBsZXQgbnpJZHggPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbHZsLmNvZWZmcy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5jYXJTcHJpdGVzW2ldPy5kZXN0cm95KCk7XG4gICAgICB0aGlzLmNhclRleHRzW2ldPy5kZXN0cm95KCk7XG4gICAgICBjb25zdCB2YWwgPSBsdmwuY29lZmZzW2ldO1xuICAgICAgaWYgKHZhbCA9PT0gMCkge1xuICAgICAgICB0aGlzLnBsYWNlZFNsb3RzW2ldID0geyB2YWx1ZTogMCwgdGVybUluZGV4OiBudWxsIH07XG4gICAgICAgIHRoaXMuc3Bhd25DYXJWaXN1YWwoaSwgMCwgdHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBsYWNlZFNsb3RzW2ldID0geyB2YWx1ZTogdmFsLCB0ZXJtSW5kZXg6IG56SWR4IH07XG4gICAgICAgIHRoaXMuc3Bhd25DYXJWaXN1YWwoaSwgdmFsLCBmYWxzZSk7XG4gICAgICAgIG56SWR4Kys7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaExvYWRlclVJKCk7XG4gICAgdGhpcy5oYW5kbGVMb2NrTGluZXVwKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2FyVmlzdWFsKHNsb3RJZHg6IG51bWJlciwgdmFsdWU6IG51bWJlciwgaXNaZXJvOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jYXJTcHJpdGVzW3Nsb3RJZHhdPy5kZXN0cm95KCk7XG4gICAgdGhpcy5jYXJUZXh0c1tzbG90SWR4XT8uZGVzdHJveSgpO1xuXG4gICAgY29uc3Qga2V5ID0gaXNaZXJvID8gJ3JhaWxjYXJfemVybycgOiAncmFpbGNhcl9jb2VmZic7XG4gICAgY29uc3QgeCA9IHRoaXMubGF5b3V0LmNvbFhbc2xvdElkeF07XG4gICAgY29uc3QgeSA9IHRoaXMubGF5b3V0LnJhaWxUb3BZO1xuXG4gICAgY29uc3Qgc3ByID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSAtIDIyLCBrZXkpO1xuICAgIHRoaXMuYXBwbHlDYXJUcmFuc2Zvcm0oc3ByLCBpc1plcm8sIHgsIHkgLSAyMik7XG4gICAgdGhpcy5keW5hbWljQ29udGFpbmVyLmFkZChzcHIpO1xuXG4gICAgY29uc3Qgc2NyZWVuT2Zmc2V0WSA9IHRoaXMuZ2V0Q2FyU2NyZWVuT2Zmc2V0WShpc1plcm8pO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5IC0gMjIgKyBzY3JlZW5PZmZzZXRZLCBgJHt2YWx1ZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiB0aGlzLmxheW91dC5jb21wYWN0ID8gJzE4cHgnIDogJzIycHgnLFxuICAgICAgICBjb2xvcjogaXNaZXJvID8gJyNmZmRmOWUnIDogJyMzOGUyZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDQwYTEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmR5bmFtaWNDb250YWluZXIuYWRkKHR4dCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc3ByLFxuICAgICAgeTogeSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSArIHNjcmVlbk9mZnNldFksXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLmNhclNwcml0ZXNbc2xvdElkeF0gPSBzcHI7XG4gICAgdGhpcy5jYXJUZXh0c1tzbG90SWR4XSA9IHR4dDtcbiAgICB0aGlzLmVtaXRTcGFya3MoeCwgeSAtIDYsIGlzWmVybyA/IDB4ZmZiMDJlIDogMHgzOGUyZmYsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNhclRyYW5zZm9ybShzcHI6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSwgaXNaZXJvOiBib29sZWFuLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIE1hdGNoIGJvZHkgaGVpZ2h0cyBmcm9tIGFzc2V0IG1ldGFkYXRhOlxuICAgIC8vIHJhaWxjYXJfY29lZmY6IDUxMngxMjgsIGJvZHkgaGVpZ2h0IDEwMCwgYm90dG9tIGF0IHk9MTIxIChvcmlnaW5ZID0gMTIxLzEyOCA9IDAuOTQ1KVxuICAgIC8vIHJhaWxjYXJfemVybzogIDUxMngyNTYsIGJvZHkgaGVpZ2h0IDEzMSwgYm90dG9tIGF0IHk9MjQ5IChvcmlnaW5ZID0gMjQ5LzI1NiA9IDAuOTczKVxuICAgIGNvbnN0IHRhcmdldEggPSB0aGlzLmxheW91dC5jYXJIZWlnaHQ7XG4gICAgY29uc3QgYm9keUggPSBpc1plcm8gPyAxMzEgOiAxMDA7XG4gICAgY29uc3Qgc2NhbGUgPSB0YXJnZXRIIC8gYm9keUg7XG4gICAgc3ByLnNldE9yaWdpbigwLjUsIGlzWmVybyA/IDAuOTczIDogMC45NDUpO1xuICAgIHNwci5zZXRTY2FsZShzY2FsZSk7XG4gICAgc3ByLnNldFBvc2l0aW9uKHgsIHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDYXJTY3JlZW5PZmZzZXRZKGlzWmVybzogYm9vbGVhbik6IG51bWJlciB7XG4gICAgLy8gQ2VudGVyIG9mIHNjcmVlbiByZWxhdGl2ZSB0byBib3R0b20gYW5jaG9yXG4gICAgY29uc3QgdGFyZ2V0SCA9IHRoaXMubGF5b3V0LmNhckhlaWdodDtcbiAgICBpZiAoaXNaZXJvKSB7XG4gICAgICAvLyBzY3JlZW4gY2VudGVyIHk9MTcwLjUsIGJvdHRvbT0yNDkgLT4gZGVsdGEgPSAtNzguNXB4IG91dCBvZiBib2R5SD0xMzFcbiAgICAgIHJldHVybiAtdGFyZ2V0SCAqICg3OC41IC8gMTMxKTtcbiAgICB9XG4gICAgLy8gcmFpbGNhcl9jb2VmZjogc2NyZWVuIGNlbnRlciB5PTQ2LjUsIGJvdHRvbT0xMjEgLT4gZGVsdGEgPSAtNzQuNXB4IG91dCBvZiBib2R5SD0xMDBcbiAgICByZXR1cm4gLXRhcmdldEggKiAoNzQuNSAvIDEwMCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxvY2tMaW5ldXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnbG9hZGluZycpIHJldHVybjtcbiAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsdmwuY29lZmZzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5wbGFjZWRTbG90c1tpXTtcbiAgICAgIGlmICghc2xvdCB8fCBzbG90LnZhbHVlICE9PSBsdmwuY29lZmZzW2ldKSB7XG4gICAgICAgIHRoaXMuZXJyb3JTbG90SWR4ID0gaTtcbiAgICAgICAgdGhpcy5lcnJvckZsYXNoVGltZXIgPSAxLjQ7XG4gICAgICAgIHRoaXMuc2hha2VUaW1lciA9IDAuMjU7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXlFcnJvcigpO1xuICAgICAgICBjb25zdCBkZWcgPSBkZWdyZWVMYWJlbChsdmwuZGVncmVlIC0gaSk7XG4gICAgICAgIGlmIChsdmwuY29lZmZzW2ldID09PSAwKSB7XG4gICAgICAgICAgdGhpcy51aS5zZXRTdGF0dXMoXG4gICAgICAgICAgICBgTWlzc2luZyAke2RlZ30gdGVybSEgQ2xpY2sgdGhhdCBjYXIgdG8gcmVtb3ZlIGl0IGFuZCBpbnNlcnQgYSAwLWNhciBpbiB0aGUgJHtkZWd9IHNsb3QuYCxcbiAgICAgICAgICAgICdlcnJvcidcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMudWkuc2V0U3RhdHVzKFxuICAgICAgICAgICAgYENoZWNrIHRoZSAke2RlZ30gc2xvdCBcdTIwMTQgZXhwZWN0ZWQgY29lZmZpY2llbnQgJHtsdmwuY29lZmZzW2ldfSBmcm9tIFAoeCkuYCxcbiAgICAgICAgICAgICdlcnJvcidcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBWYWxpZCBsaW5ldXAhXG4gICAgdGhpcy5waGFzZSA9ICdyZWFkeV90b19ydW4nO1xuICAgIHRoaXMuZXJyb3JTbG90SWR4ID0gLTE7XG4gICAgdGhpcy5zZngucGxheUdhcFBhdGNoKCk7XG4gICAgdGhpcy51aS5zZXRQaGFzZSh0aGlzLnBoYXNlLCB0aGlzLnR1cmJvQWN0aXZlKTtcbiAgICB0aGlzLnVpLnNldFN0YXR1cyhcbiAgICAgIGBMaW5ldXAgbG9ja2VkISBEaWFsIGNhbmRpZGF0ZSByb290IGMgZm9yICh4IC0gYyksIHRoZW4gcHJlc3MgTEFVTkNIIChTcGFjZSkuYCxcbiAgICAgICdzdWNjZXNzJ1xuICAgICk7XG4gICAgdGhpcy5sb2NvVGFyZ2V0WCA9IHRoaXMubGF5b3V0LnN3aXRjaFggLSAxODtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTZWxlY3RSb290KGM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FzY2FkaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnZ2FwX3BhdXNlJykge1xuICAgICAgLy8gUHJlY2lzaW9uIFN3aXRjaCBtaWQtcnVuIVxuICAgICAgdGhpcy5hYm9ydENhc2NhZGVGb3JQcmVjaXNpb25Td2l0Y2goYyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncmVhZHlfdG9fcnVuJyAmJiB0aGlzLnBoYXNlICE9PSAncmVtYWluZGVyX2ZhaWwnKSByZXR1cm47XG5cbiAgICB0aGlzLnNlbGVjdGVkQyA9IGM7XG4gICAgdGhpcy5zZngucGxheVN3aXRjaChjKTtcbiAgICB0aGlzLnVpLnJlbmRlclJvb3RDYW5kaWRhdGVzKHRoaXMuY3VycmVudExldmVsLCB0aGlzLnNlbGVjdGVkQyk7XG4gICAgdGhpcy51cGRhdGVTd2l0Y2hSZWFkb3V0KCk7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdyZW1haW5kZXJfZmFpbCcpIHtcbiAgICAgIHRoaXMuY2xlYXJDYXNjYWRlUmVhZG91dHMoKTtcbiAgICAgIHRoaXMucGhhc2UgPSAncmVhZHlfdG9fcnVuJztcbiAgICAgIHRoaXMudWkuc2V0UGhhc2UodGhpcy5waGFzZSwgdGhpcy50dXJib0FjdGl2ZSk7XG4gICAgICB0aGlzLnVpLnNldFN0YXR1cyhgU3dpdGNoZWQgdG8gYyA9ICR7Y30gZm9yICR7Zm9ybWF0RmFjdG9yKGMpfS4gUHJlc3MgTEFVTkNIIHRvIHRlc3QhYCwgJ2luZm8nKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHJlY2lzaW9uU3dpdGNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnY2FzY2FkaW5nJyAmJiB0aGlzLnBoYXNlICE9PSAnZ2FwX3BhdXNlJykgcmV0dXJuO1xuICAgIGNvbnN0IGNhbmRzID0gdGhpcy5jdXJyZW50TGV2ZWwuY2FuZGlkYXRlcztcbiAgICBjb25zdCBpZHggPSBjYW5kcy5pbmRleE9mKHRoaXMuc2VsZWN0ZWRDKTtcbiAgICBjb25zdCBuZXh0QyA9IGNhbmRzWyhpZHggKyAxKSAlIGNhbmRzLmxlbmd0aF07XG4gICAgdGhpcy5hYm9ydENhc2NhZGVGb3JQcmVjaXNpb25Td2l0Y2gobmV4dEMpO1xuICB9XG5cbiAgcHJpdmF0ZSBhYm9ydENhc2NhZGVGb3JQcmVjaXNpb25Td2l0Y2gobmV3QzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZEMgPSBuZXdDO1xuICAgIHRoaXMucGhhc2UgPSAncmVhZHlfdG9fcnVuJztcbiAgICB0aGlzLnR1cmJvQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVHYXAgPSBudWxsO1xuICAgIHRoaXMudWkuc2hvd0dhcENoYWxsZW5nZShudWxsKTtcbiAgICB0aGlzLmNsZWFyQ2FzY2FkZVJlYWRvdXRzKCk7XG4gICAgdGhpcy5zZngucGxheVN3aXRjaCg2KTtcbiAgICB0aGlzLnVpLnJlbmRlclJvb3RDYW5kaWRhdGVzKHRoaXMuY3VycmVudExldmVsLCB0aGlzLnNlbGVjdGVkQyk7XG4gICAgdGhpcy51aS5zZXRQaGFzZSh0aGlzLnBoYXNlLCB0aGlzLnR1cmJvQWN0aXZlKTtcbiAgICB0aGlzLnVwZGF0ZVN3aXRjaFJlYWRvdXQoKTtcbiAgICB0aGlzLmxvY29UYXJnZXRYID0gdGhpcy5sYXlvdXQuc3dpdGNoWCAtIDE4O1xuICAgIHRoaXMudWkuc2V0U3RhdHVzKFxuICAgICAgYFByZWNpc2lvbiBTd2l0Y2ghIFJlcm91dGVkIHRvIGMgPSAke25ld0N9IGZvciAke2Zvcm1hdEZhY3RvcihuZXdDKX0gXHUyMDE0IHN0cmVhayBwcmVzZXJ2ZWQhYCxcbiAgICAgICd3YXJuJ1xuICAgICk7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJDYXNjYWRlUmVhZG91dHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYXNjYWRlU3RlcHMgPSBbXTtcbiAgICB0aGlzLmN1cnJlbnRTdGVwSWR4ID0gLTE7XG4gICAgdGhpcy5zdGVwUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMucmVtYWluZGVyVmFsdWUgPSBudWxsO1xuICAgIHRoaXMuY29tcGxldGVkTWlkLmZpbGwobnVsbCk7XG4gICAgdGhpcy5jb21wbGV0ZWRCb3QuZmlsbChudWxsKTtcbiAgICB0aGlzLnBhdGNoZWRDb2xzLmNsZWFyKCk7XG4gICAgdGhpcy5taWRUZXh0cy5mb3JFYWNoKCh0KSA9PiB0LnNldFRleHQoJycpKTtcbiAgICB0aGlzLmJvdFRleHRzLmZvckVhY2goKHQpID0+IHQuc2V0VGV4dCgnJykuc2V0Q29sb3IoJyMyMmU4OTgnKSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxhdW5jaENhc2NhZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncmVhZHlfdG9fcnVuJyAmJiB0aGlzLnBoYXNlICE9PSAncmVtYWluZGVyX2ZhaWwnKSByZXR1cm47XG4gICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIHRoaXMuY2xlYXJDYXNjYWRlUmVhZG91dHMoKTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICBjb25zdCB7IG1pZGRsZSwgYm90dG9tIH0gPSBldmFsdWF0ZVN5bnRoZXRpY0RpdmlzaW9uKGx2bC5jb2VmZnMsIHRoaXMuc2VsZWN0ZWRDKTtcblxuICAgIGNvbnN0IHN0ZXBzOiBDYXNjYWRlU3RlcFtdID0gW107XG4gICAgc3RlcHMucHVzaCh7XG4gICAgICBjb2w6IDAsXG4gICAgICB0eXBlOiAnZHJvcCcsXG4gICAgICB2YWx1ZTogYm90dG9tWzBdLFxuICAgICAgb3BlcmFuZEE6IGx2bC5jb2VmZnNbMF0sXG4gICAgICBvcGVyYW5kQjogMCxcbiAgICAgIGlzR2FwOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIGZvciAobGV0IGNvbCA9IDE7IGNvbCA8IGx2bC5jb2VmZnMubGVuZ3RoOyBjb2wrKykge1xuICAgICAgY29uc3QgbXVsR2FwID0gbHZsLmdhcHMuc29tZSgoZykgPT4gZy5jb2wgPT09IGNvbCAmJiBnLnBoYXNlID09PSAnbXVsdGlwbHknKTtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBjb2wsXG4gICAgICAgIHR5cGU6ICdtdWx0aXBseScsXG4gICAgICAgIHZhbHVlOiBtaWRkbGVbY29sXSEsXG4gICAgICAgIG9wZXJhbmRBOiBib3R0b21bY29sIC0gMV0sXG4gICAgICAgIG9wZXJhbmRCOiB0aGlzLnNlbGVjdGVkQyxcbiAgICAgICAgaXNHYXA6IG11bEdhcCxcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBhZGRHYXAgPSBsdmwuZ2Fwcy5zb21lKChnKSA9PiBnLmNvbCA9PT0gY29sICYmIGcucGhhc2UgPT09ICdhZGQnKTtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBjb2wsXG4gICAgICAgIHR5cGU6ICdhZGQnLFxuICAgICAgICB2YWx1ZTogYm90dG9tW2NvbF0sXG4gICAgICAgIG9wZXJhbmRBOiBsdmwuY29lZmZzW2NvbF0sXG4gICAgICAgIG9wZXJhbmRCOiBtaWRkbGVbY29sXSEsXG4gICAgICAgIGlzR2FwOiBhZGRHYXAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNhc2NhZGVTdGVwcyA9IHN0ZXBzO1xuICAgIHRoaXMuY3VycmVudFN0ZXBJZHggPSAwO1xuICAgIHRoaXMuc3RlcFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnR1cmJvQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50dXJib0JvbnVzRWFybmVkID0gMDtcbiAgICB0aGlzLmdhcEJvbnVzRWFybmVkID0gMDtcbiAgICB0aGlzLnBoYXNlID0gJ2Nhc2NhZGluZyc7XG4gICAgdGhpcy51aS5zZXRQaGFzZSh0aGlzLnBoYXNlLCB0aGlzLnR1cmJvQWN0aXZlKTtcbiAgICB0aGlzLnVpLnNldFN0YXR1cyhcbiAgICAgIGBSdW5uaW5nIGNhc2NhZGUgZm9yIGMgPSAke3RoaXMuc2VsZWN0ZWRDfSAoJHtmb3JtYXRGYWN0b3IodGhpcy5zZWxlY3RlZEMpfSkuLi4gUHJlc3MgVFVSQk8gKFNwYWNlKSBmb3IgYm9udXMhYCxcbiAgICAgICdpbmZvJ1xuICAgICk7XG4gICAgdGhpcy5zZngucGxheURyb3AoKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUb2dnbGVUdXJibygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2Nhc2NhZGluZycpIHJldHVybjtcbiAgICB0aGlzLnR1cmJvQWN0aXZlID0gIXRoaXMudHVyYm9BY3RpdmU7XG4gICAgaWYgKHRoaXMudHVyYm9BY3RpdmUpIHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlUdXJibygpO1xuICAgICAgdGhpcy5lbWl0U3BhcmtzKHRoaXMubG9jb1ggLSA0NSwgdGhpcy5sYXlvdXQubG9jb1JhaWxZIC0gMTgsIDB4ZmZiMDJlLCAxNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlTd2l0Y2goLTIpO1xuICAgIH1cbiAgICB0aGlzLnVpLnNldFBoYXNlKHRoaXMucGhhc2UsIHRoaXMudHVyYm9BY3RpdmUpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYXBDaGFsbGVuZ2Uoc3RlcElkeDogbnVtYmVyLCBzdGVwOiBDYXNjYWRlU3RlcCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnZ2FwX3BhdXNlJztcbiAgICB0aGlzLnR1cmJvQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zZngucGxheUdhcEFsZXJ0KCk7XG5cbiAgICBjb25zdCBwcm9tcHQgPVxuICAgICAgc3RlcC50eXBlID09PSAnbXVsdGlwbHknXG4gICAgICAgID8gYCR7c3RlcC5vcGVyYW5kQX0gXHUwMEQ3ICgke3N0ZXAub3BlcmFuZEJ9KSA9ID9gXG4gICAgICAgIDogYCR7c3RlcC5vcGVyYW5kQX0gKyAoJHtzdGVwLm9wZXJhbmRCfSkgPSA/YDtcblxuICAgIHRoaXMuYWN0aXZlR2FwID0ge1xuICAgICAgc3RlcEluZGV4OiBzdGVwSWR4LFxuICAgICAgY29sOiBzdGVwLmNvbCxcbiAgICAgIHBoYXNlOiBzdGVwLnR5cGUgPT09ICdtdWx0aXBseScgPyAnbXVsdGlwbHknIDogJ2FkZCcsXG4gICAgICBwcm9tcHQsXG4gICAgICBjb3JyZWN0VmFsdWU6IHN0ZXAudmFsdWUsXG4gICAgICBvcHRpb25zOiBidWlsZEdhcE9wdGlvbnMoc3RlcC52YWx1ZSksXG4gICAgICB0aW1lUmVtYWluaW5nOiA1LjUsXG4gICAgICBtYXhUaW1lOiA1LjUsXG4gICAgfTtcblxuICAgIHRoaXMudWkuc2V0UGhhc2UodGhpcy5waGFzZSwgZmFsc2UpO1xuICAgIHRoaXMudWkuc2hvd0dhcENoYWxsZW5nZSh0aGlzLmFjdGl2ZUdhcCk7XG4gICAgdGhpcy51aS5zZXRTdGF0dXMoJ0pVTkNUSU9OIEdBUCEgU2VsZWN0IHRoZSBjb3JyZWN0IG1lbnRhbC1tYXRoIHBhdGNoIGJlZm9yZSB0aW1lIHJ1bnMgb3V0IScsICd3YXJuJyk7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2VsZWN0R2FwT3B0aW9uKGNob3NlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdnYXBfcGF1c2UnIHx8ICF0aGlzLmFjdGl2ZUdhcCkgcmV0dXJuO1xuICAgIGNvbnN0IGdhcCA9IHRoaXMuYWN0aXZlR2FwO1xuICAgIGNvbnN0IHN0ZXAgPSB0aGlzLmNhc2NhZGVTdGVwc1tnYXAuc3RlcEluZGV4XTtcblxuICAgIGlmIChjaG9zZW4gPT09IGdhcC5jb3JyZWN0VmFsdWUpIHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlHYXBQYXRjaCgpO1xuICAgICAgdGhpcy5nYXBCb251c0Vhcm5lZCArPSAxNTA7XG4gICAgICB0aGlzLnRvdGFsR2Fwc1BhdGNoZWQgKz0gMTtcbiAgICAgIHRoaXMucGF0Y2hlZENvbHMuYWRkKGAke2dhcC5jb2x9OiR7Z2FwLnBoYXNlfWApO1xuICAgICAgdGhpcy5lbWl0U3BhcmtzKHRoaXMubGF5b3V0LmNvbFhbZ2FwLmNvbF0sIGdhcC5waGFzZSA9PT0gJ211bHRpcGx5JyA/IHRoaXMubGF5b3V0LnJvd01pZFkgOiB0aGlzLmxheW91dC5yb3dCb3RZLCAweDIyZTg5OCwgMTgpO1xuICAgICAgdGhpcy51aS5zZXRTdGF0dXMoYFJhaWwgcGF0Y2hlZCEgKzE1MCBKdW5jdGlvbiBCb251cyFgLCAnc3VjY2VzcycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNmeC5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc2hha2VUaW1lciA9IDAuMjg7XG4gICAgICB0aGlzLmVtaXRTcGFya3ModGhpcy5sYXlvdXQuY29sWFtnYXAuY29sXSwgdGhpcy5sYXlvdXQucm93Qm90WSwgMHhmZjU0NzAsIDE2KTtcbiAgICAgIHRoaXMudWkuc2V0U3RhdHVzKGBNaXNzZWQgcGF0Y2ggKCR7Z2FwLnByb21wdC5yZXBsYWNlKCc/JywgU3RyaW5nKGdhcC5jb3JyZWN0VmFsdWUpKX0pIFx1MjAxNCBlbWVyZ2VuY3kgYXV0by1wYXRjaCBlbmdhZ2VkIWAsICdlcnJvcicpO1xuICAgICAgdGhpcy51aS51cGRhdGVTdGF0cyh0aGlzLmxldmVsSW5kZXgsIExFVkVMUy5sZW5ndGgsIHRoaXMuc2NvcmUsIHRoaXMuc3RyZWFrKTtcbiAgICB9XG5cbiAgICB0aGlzLmFjdGl2ZUdhcCA9IG51bGw7XG4gICAgdGhpcy51aS5zaG93R2FwQ2hhbGxlbmdlKG51bGwpO1xuICAgIHRoaXMucGhhc2UgPSAnY2FzY2FkaW5nJztcbiAgICB0aGlzLnVpLnNldFBoYXNlKHRoaXMucGhhc2UsIHRoaXMudHVyYm9BY3RpdmUpO1xuICAgIHRoaXMuY29tbWl0U3RlcFZhbHVlKHN0ZXApO1xuICAgIHRoaXMuYWR2YW5jZUNhc2NhZGVTdGVwKCk7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tbWl0U3RlcFZhbHVlKHN0ZXA6IENhc2NhZGVTdGVwKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IHRoaXMubGF5b3V0LmNvbFhbc3RlcC5jb2xdO1xuICAgIGlmIChzdGVwLnR5cGUgPT09ICdkcm9wJykge1xuICAgICAgdGhpcy5jb21wbGV0ZWRCb3Rbc3RlcC5jb2xdID0gc3RlcC52YWx1ZTtcbiAgICAgIHRoaXMuYm90VGV4dHNbc3RlcC5jb2xdLnNldFRleHQoYCR7c3RlcC52YWx1ZX1gKS5zZXRDb2xvcignIzM4ZTJmZicpO1xuICAgICAgdGhpcy5lbWl0U3BhcmtzKHgsIHRoaXMubGF5b3V0LnJvd0JvdFksIDB4MzhlMmZmLCA4KTtcbiAgICB9IGVsc2UgaWYgKHN0ZXAudHlwZSA9PT0gJ211bHRpcGx5Jykge1xuICAgICAgdGhpcy5jb21wbGV0ZWRNaWRbc3RlcC5jb2xdID0gc3RlcC52YWx1ZTtcbiAgICAgIHRoaXMubWlkVGV4dHNbc3RlcC5jb2xdLnNldFRleHQoYCR7c3RlcC52YWx1ZX1gKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXlNdWx0aXBseShzdGVwLmNvbCk7XG4gICAgICB0aGlzLmVtaXRTcGFya3MoeCwgdGhpcy5sYXlvdXQucm93TWlkWSwgMHhmZmIwMmUsIDEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb21wbGV0ZWRCb3Rbc3RlcC5jb2xdID0gc3RlcC52YWx1ZTtcbiAgICAgIGNvbnN0IGlzTGFzdCA9IHN0ZXAuY29sID09PSB0aGlzLmN1cnJlbnRMZXZlbC5jb2VmZnMubGVuZ3RoIC0gMTtcbiAgICAgIGNvbnN0IGNvbG9yID0gaXNMYXN0ID8gKHN0ZXAudmFsdWUgPT09IDAgPyAnIzIyZTg5OCcgOiAnI2ZmNTQ3MCcpIDogJyMyMmU4OTgnO1xuICAgICAgdGhpcy5ib3RUZXh0c1tzdGVwLmNvbF0uc2V0VGV4dChgJHtzdGVwLnZhbHVlfWApLnNldENvbG9yKGNvbG9yKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXlBZGQoc3RlcC5jb2wpO1xuICAgICAgdGhpcy5lbWl0U3BhcmtzKHgsIHRoaXMubGF5b3V0LnJvd0JvdFksIGlzTGFzdCAmJiBzdGVwLnZhbHVlICE9PSAwID8gMHhmZjU0NzAgOiAweDIyZTg5OCwgMTApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnR1cmJvQWN0aXZlKSB7XG4gICAgICB0aGlzLnR1cmJvQm9udXNFYXJuZWQgKz0gMjU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlQ2FzY2FkZVN0ZXAoKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50U3RlcElkeCsrO1xuICAgIHRoaXMuc3RlcFByb2dyZXNzID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRTdGVwSWR4ID49IHRoaXMuY2FzY2FkZVN0ZXBzLmxlbmd0aCkge1xuICAgICAgdGhpcy5maW5pc2hDYXNjYWRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hDYXNjYWRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGNvbnN0IHsgcmVtYWluZGVyLCBxdW90aWVudCB9ID0gZXZhbHVhdGVTeW50aGV0aWNEaXZpc2lvbihsdmwuY29lZmZzLCB0aGlzLnNlbGVjdGVkQyk7XG4gICAgdGhpcy5yZW1haW5kZXJWYWx1ZSA9IHJlbWFpbmRlcjtcblxuICAgIGlmIChyZW1haW5kZXIgPT09IDApIHtcbiAgICAgIHRoaXMucGhhc2UgPSAnZ2F0ZV9vcGVuJztcbiAgICAgIHRoaXMudHVyYm9BY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZ2F0ZVNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXlHYXRlVW5sb2NrKCk7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcblxuICAgICAgY29uc3QgYmFzZVB0cyA9IDMwMCArIGx2bC5kZWdyZWUgKiA1MDtcbiAgICAgIGNvbnN0IHN0cmVha0JvbnVzID0gKHRoaXMuc3RyZWFrIC0gMSkgKiA3NTtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IGJhc2VQdHMgKyBzdHJlYWtCb251cyArIHRoaXMudHVyYm9Cb251c0Vhcm5lZCArIHRoaXMuZ2FwQm9udXNFYXJuZWQ7XG4gICAgICB0aGlzLnNjb3JlICs9IGVhcm5lZDtcbiAgICAgIHRoaXMudWkudXBkYXRlU3RhdHModGhpcy5sZXZlbEluZGV4LCBMRVZFTFMubGVuZ3RoLCB0aGlzLnNjb3JlLCB0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnVpLnNldFBoYXNlKHRoaXMucGhhc2UsIGZhbHNlKTtcbiAgICAgIHRoaXMudWkuc2V0U3RhdHVzKFxuICAgICAgICBgUmVtYWluZGVyID0gMCEgRmFjdG9yIEdhdGUgVU5MT0NLRUQhIERlcHJlc3NlZCBRdW90aWVudDogJHtmb3JtYXRQb2x5bm9taWFsKHF1b3RpZW50KX1gLFxuICAgICAgICAnc3VjY2VzcydcbiAgICAgICk7XG4gICAgICB0aGlzLmxvY29UYXJnZXRYID0gdGhpcy5sYXlvdXQudyArIDE4MDtcbiAgICAgIHRoaXMuZW1pdFNwYXJrcyh0aGlzLmxheW91dC5nYXRlWCwgdGhpcy5sYXlvdXQubG9jb1JhaWxZIC0gNDUsIDB4MjJlODk4LCAzNik7XG4gICAgICB0aGlzLmdhdGVPcGVuVGltZXIgPSAxLjI1O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3JlbWFpbmRlcl9mYWlsJztcbiAgICAgIHRoaXMudHVyYm9BY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc2hha2VUaW1lciA9IDAuMzU7XG4gICAgICB0aGlzLnNmeC5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMudWkudXBkYXRlU3RhdHModGhpcy5sZXZlbEluZGV4LCBMRVZFTFMubGVuZ3RoLCB0aGlzLnNjb3JlLCB0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnVpLnNldFBoYXNlKHRoaXMucGhhc2UsIGZhbHNlKTtcbiAgICAgIHRoaXMudWkuc2V0U3RhdHVzKFxuICAgICAgICBgUmVtYWluZGVyIFRoZW9yZW06IFAoJHt0aGlzLnNlbGVjdGVkQ30pID0gJHtyZW1haW5kZXJ9IFx1MjI2MCAwLCBzbyAke2Zvcm1hdEZhY3Rvcih0aGlzLnNlbGVjdGVkQyl9IGlzIE5PVCBhIGZhY3Rvci4gUGljayBhbm90aGVyIGMhYCxcbiAgICAgICAgJ2Vycm9yJ1xuICAgICAgKTtcbiAgICAgIHRoaXMuZW1pdFNwYXJrcyh0aGlzLmxheW91dC5nYXRlWCAtIDE4LCB0aGlzLmxheW91dC5sb2NvUmFpbFkgLSAzMCwgMHhmZjU0NzAsIDI0KTtcbiAgICB9XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTmV4dExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMuc2Z4LnBsYXlTd2l0Y2goNSk7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPj0gTEVWRUxTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMudWkuc2hvd1ZpY3RvcnkodGhpcy5zY29yZSwgdGhpcy5iZXN0U3RyZWFrLCB0aGlzLnRvdGFsR2Fwc1BhdGNoZWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEsIHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoZS5yZXBlYXQpIHJldHVybjtcbiAgICBjb25zdCBrZXkgPSBlLmtleTtcblxuICAgIGlmIChrZXkgPT09ICdtJyB8fCBrZXkgPT09ICdNJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNmeC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVpLnNldE11dGVMYWJlbChtdXRlZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChrZXkgPT09ICdFbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnbGV2ZWxfY2xlYXInKSB7XG4gICAgICBpZiAoa2V5ID09PSAnRW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVOZXh0TGV2ZWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICBpZiAoa2V5ID09PSAnRW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5yZXN0YXJ0RnVsbFJ1bigpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnbG9hZGluZycpIHtcbiAgICAgIGlmIChrZXkgPT09ICcwJykge1xuICAgICAgICB0aGlzLmhhbmRsZVBsYWNlWmVybygpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVVbmRvU2xvdCgpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmhhbmRsZUxvY2tMaW5ldXAoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JlYWR5X3RvX3J1bicgfHwgdGhpcy5waGFzZSA9PT0gJ3JlbWFpbmRlcl9mYWlsJykge1xuICAgICAgY29uc3QgY2FuZHMgPSB0aGlzLmN1cnJlbnRMZXZlbC5jYW5kaWRhdGVzO1xuICAgICAgY29uc3QgaWR4ID0gY2FuZHMuaW5kZXhPZih0aGlzLnNlbGVjdGVkQyk7XG4gICAgICBpZiAoa2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBrZXkgPT09ICdhJyB8fCBrZXkgPT09ICdBJykge1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gKGlkeCAtIDEgKyBjYW5kcy5sZW5ndGgpICUgY2FuZHMubGVuZ3RoO1xuICAgICAgICB0aGlzLmhhbmRsZVNlbGVjdFJvb3QoY2FuZHNbbmV4dElkeF0pO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBrZXkgPT09ICdkJyB8fCBrZXkgPT09ICdEJykge1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gKGlkeCArIDEpICUgY2FuZHMubGVuZ3RoO1xuICAgICAgICB0aGlzLmhhbmRsZVNlbGVjdFJvb3QoY2FuZHNbbmV4dElkeF0pO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICcgJyB8fCBrZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmhhbmRsZUxhdW5jaENhc2NhZGUoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2Nhc2NhZGluZycpIHtcbiAgICAgIGlmIChrZXkgPT09ICcgJyB8fCBrZXkgPT09ICd0JyB8fCBrZXkgPT09ICdUJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaGFuZGxlVG9nZ2xlVHVyYm8oKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAncicgfHwga2V5ID09PSAnUicgfHwga2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBrZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICB0aGlzLmhhbmRsZVByZWNpc2lvblN3aXRjaCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZ2FwX3BhdXNlJyAmJiB0aGlzLmFjdGl2ZUdhcCkge1xuICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGtleSkgLSAxO1xuICAgICAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IHRoaXMuYWN0aXZlR2FwLm9wdGlvbnMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU2VsZWN0R2FwT3B0aW9uKHRoaXMuYWN0aXZlR2FwLm9wdGlvbnNbaWR4XSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGk6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpXT8ucHJlc3NlZCkgJiYgIXRoaXMucHJldlBhZEJ1dHRvbnNbaV07XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJyAmJiBwcmVzc2VkKDApKSB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2xldmVsX2NsZWFyJyAmJiBwcmVzc2VkKDApKSB7XG4gICAgICB0aGlzLmhhbmRsZU5leHRMZXZlbCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JlYWR5X3RvX3J1bicgfHwgdGhpcy5waGFzZSA9PT0gJ3JlbWFpbmRlcl9mYWlsJykge1xuICAgICAgICBjb25zdCBjYW5kcyA9IHRoaXMuY3VycmVudExldmVsLmNhbmRpZGF0ZXM7XG4gICAgICAgIGNvbnN0IGlkeCA9IGNhbmRzLmluZGV4T2YodGhpcy5zZWxlY3RlZEMpO1xuICAgICAgICBpZiAocHJlc3NlZCgxNCkpIHRoaXMuaGFuZGxlU2VsZWN0Um9vdChjYW5kc1soaWR4IC0gMSArIGNhbmRzLmxlbmd0aCkgJSBjYW5kcy5sZW5ndGhdKTtcbiAgICAgICAgaWYgKHByZXNzZWQoMTUpKSB0aGlzLmhhbmRsZVNlbGVjdFJvb3QoY2FuZHNbKGlkeCArIDEpICUgY2FuZHMubGVuZ3RoXSk7XG4gICAgICAgIGlmIChwcmVzc2VkKDApKSB0aGlzLmhhbmRsZUxhdW5jaENhc2NhZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2Nhc2NhZGluZycpIHtcbiAgICAgICAgaWYgKHByZXNzZWQoMCkpIHRoaXMuaGFuZGxlVG9nZ2xlVHVyYm8oKTtcbiAgICAgICAgaWYgKHByZXNzZWQoMSkpIHRoaXMuaGFuZGxlUHJlY2lzaW9uU3dpdGNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2UGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiPy5wcmVzc2VkKSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN3aXRjaFJlYWRvdXQoKTogdm9pZCB7XG4gICAgdGhpcy5zd2l0Y2hWYWxUZXh0LnNldFRleHQoYCR7dGhpcy5zZWxlY3RlZEN9YCk7XG4gICAgdGhpcy5zd2l0Y2hGYWN0b3JUZXh0LnNldFRleHQoZm9ybWF0RmFjdG9yKHRoaXMuc2VsZWN0ZWRDKSk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRTcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSA1NSArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0MCxcbiAgICAgICAgbGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgaWYgKCF0aGlzLmlzUGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJTY2hlbWF0aWMoKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gUGFyYWxsYXggcmFpbC15YXJkIGRyaWZ0XG4gICAgY29uc3Qgc2Nyb2xsU3BlZWQgPVxuICAgICAgdGhpcy5waGFzZSA9PT0gJ2dhdGVfb3BlbidcbiAgICAgICAgPyAyNjBcbiAgICAgICAgOiB0aGlzLnBoYXNlID09PSAnY2FzY2FkaW5nJ1xuICAgICAgICAgID8gdGhpcy50dXJib0FjdGl2ZVxuICAgICAgICAgICAgPyAxNDBcbiAgICAgICAgICAgIDogNThcbiAgICAgICAgICA6IDE0O1xuICAgIHRoaXMuYmdTY3JvbGxYICs9IHNjcm9sbFNwZWVkICogZHQ7XG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuYmdTY3JvbGxYO1xuXG4gICAgLy8gQ2FtZXJhIHNoYWtlIGRlY2F5XG4gICAgaWYgKHRoaXMuc2hha2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IG1hZyA9IHRoaXMuc2hha2VUaW1lciAqIDE4O1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0U2Nyb2xsKFxuICAgICAgICAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcsXG4gICAgICAgIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0U2Nyb2xsKDAsIDApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmVycm9yRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZXJyb3JGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5lcnJvckZsYXNoVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gQ2FzY2FkZSBzdGVwcGluZ1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FzY2FkaW5nJyAmJiB0aGlzLmN1cnJlbnRTdGVwSWR4ID49IDAgJiYgdGhpcy5jdXJyZW50U3RlcElkeCA8IHRoaXMuY2FzY2FkZVN0ZXBzLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RlcCA9IHRoaXMuY2FzY2FkZVN0ZXBzW3RoaXMuY3VycmVudFN0ZXBJZHhdO1xuICAgICAgY29uc3QgYmFzZUR1ciA9IHN0ZXAudHlwZSA9PT0gJ2Ryb3AnID8gMC42NSA6IDAuODU7XG4gICAgICBjb25zdCBzcGVlZE11bCA9IHRoaXMudHVyYm9BY3RpdmUgPyAyLjQgOiAxLjA7XG4gICAgICB0aGlzLnN0ZXBQcm9ncmVzcyArPSAoZHQgKiBzcGVlZE11bCkgLyBiYXNlRHVyO1xuXG4gICAgICB0aGlzLmxvY29UYXJnZXRYID0gdGhpcy5sYXlvdXQuY29sWFtzdGVwLmNvbF07XG5cbiAgICAgIC8vIFR1cmJvIGV4aGF1c3QgcGFydGljbGVzXG4gICAgICBpZiAodGhpcy50dXJib0FjdGl2ZSAmJiBNYXRoLnJhbmRvbSgpIDwgMC41NSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmxvY29YIC0gNDgsXG4gICAgICAgICAgeTogdGhpcy5sYXlvdXQubG9jb1JhaWxZIC0gMjIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgICB2eDogLTE0MCAtIE1hdGgucmFuZG9tKCkgKiA5MCxcbiAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzUsXG4gICAgICAgICAgbGlmZTogMC4yNSxcbiAgICAgICAgICBtYXhMaWZlOiAwLjI1LFxuICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMHhmZmIwMmUgOiAweDM4ZTJmZixcbiAgICAgICAgICBzaXplOiAzLjUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBQYXVzZSByaWdodCBiZWZvcmUgYXJyaXZpbmcgYXQgYSBKdW5jdGlvbiBHYXAhXG4gICAgICBpZiAoc3RlcC5pc0dhcCAmJiB0aGlzLnN0ZXBQcm9ncmVzcyA+PSAwLjUyKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhcENoYWxsZW5nZSh0aGlzLmN1cnJlbnRTdGVwSWR4LCBzdGVwKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLmNvbW1pdFN0ZXBWYWx1ZShzdGVwKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlQ2FzY2FkZVN0ZXAoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdnYXBfcGF1c2UnICYmIHRoaXMuYWN0aXZlR2FwKSB7XG4gICAgICB0aGlzLmFjdGl2ZUdhcC50aW1lUmVtYWluaW5nIC09IGR0O1xuICAgICAgdGhpcy51aS51cGRhdGVHYXBUaW1lcih0aGlzLmFjdGl2ZUdhcC50aW1lUmVtYWluaW5nLCB0aGlzLmFjdGl2ZUdhcC5tYXhUaW1lKTtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZUdhcC50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgLy8gVGltZWQgb3V0IC0+IG1pc3NcbiAgICAgICAgdGhpcy5oYW5kbGVTZWxlY3RHYXBPcHRpb24odGhpcy5hY3RpdmVHYXAuY29ycmVjdFZhbHVlICsgOTk5OSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZ2F0ZV9vcGVuJykge1xuICAgICAgdGhpcy5nYXRlT3BlblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZ2F0ZU9wZW5UaW1lciA8PSAwKSB7XG4gICAgICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgICAgICBjb25zdCB7IHF1b3RpZW50IH0gPSBldmFsdWF0ZVN5bnRoZXRpY0RpdmlzaW9uKGx2bC5jb2VmZnMsIHRoaXMuc2VsZWN0ZWRDKTtcbiAgICAgICAgY29uc3QgZWFybmVkID1cbiAgICAgICAgICAzMDAgK1xuICAgICAgICAgIGx2bC5kZWdyZWUgKiA1MCArXG4gICAgICAgICAgTWF0aC5tYXgoMCwgdGhpcy5zdHJlYWsgLSAxKSAqIDc1ICtcbiAgICAgICAgICB0aGlzLnR1cmJvQm9udXNFYXJuZWQgK1xuICAgICAgICAgIHRoaXMuZ2FwQm9udXNFYXJuZWQ7XG4gICAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnbGV2ZWxfY2xlYXInO1xuICAgICAgICB0aGlzLnVpLnNob3dMZXZlbENsZWFyKFxuICAgICAgICAgIGx2bCxcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQyxcbiAgICAgICAgICBxdW90aWVudCxcbiAgICAgICAgICBlYXJuZWQsXG4gICAgICAgICAgdGhpcy5zdHJlYWssXG4gICAgICAgICAgdGhpcy5zY29yZSxcbiAgICAgICAgICB0aGlzLmxldmVsSW5kZXggKyAxID49IExFVkVMUy5sZW5ndGhcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbW9vdGggbG9jb21vdGl2ZSBtb3Rpb25cbiAgICBjb25zdCBsb2NvRWFzZSA9IHRoaXMucGhhc2UgPT09ICdnYXRlX29wZW4nID8gMy41IDogNi41O1xuICAgIHRoaXMubG9jb1ggKz0gKHRoaXMubG9jb1RhcmdldFggLSB0aGlzLmxvY29YKSAqIE1hdGgubWluKDEsIGR0ICogbG9jb0Vhc2UpO1xuICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqICh0aGlzLnR1cmJvQWN0aXZlID8gMjYgOiAxMCkpICogMS40O1xuICAgIHRoaXMubG9jb1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmxvY29YLCB0aGlzLmxheW91dC5sb2NvUmFpbFkgKyBib2IpO1xuXG4gICAgLy8gVXBkYXRlIHNwYXJrc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHAudnkgKz0gMjYwICogZHQ7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGNvbXBhY3QgPyA5MCA6IDEzODtcbiAgICBjb25zdCBib3R0b21TYWZlID0gY29tcGFjdCA/IDU4IDogODQ7XG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heCgxODAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHRpbGUgc2NhbGUgdG8gY292ZXIgaGVpZ2h0IGNsZWFubHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoaCAvIDEwMjQsIHcgLyAyMDQ4KTtcbiAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShiZ1NjYWxlLCBiZ1NjYWxlKTtcblxuICAgIGNvbnN0IG4gPSB0aGlzLmN1cnJlbnRMZXZlbC5jb2VmZnMubGVuZ3RoO1xuICAgIGNvbnN0IHVzYWJsZVcgPSBNYXRoLm1pbih3ICogMC45MiwgMTA4MCk7XG4gICAgY29uc3QgbGVmdEVkZ2UgPSAodyAtIHVzYWJsZVcpICogMC41O1xuXG4gICAgY29uc3Qgc3dpdGNoWCA9IGxlZnRFZGdlICsgdXNhYmxlVyAqIDAuMDk7XG4gICAgY29uc3QgY29sc0xlZnQgPSBsZWZ0RWRnZSArIHVzYWJsZVcgKiAwLjIyO1xuICAgIGNvbnN0IGNvbHNSaWdodCA9IGxlZnRFZGdlICsgdXNhYmxlVyAqIDAuNjk7XG4gICAgY29uc3QgZ2F0ZVggPSBsZWZ0RWRnZSArIHVzYWJsZVcgKiAwLjg4O1xuICAgIGNvbnN0IGNvbFNwYWNpbmcgPSBuID4gMSA/IChjb2xzUmlnaHQgLSBjb2xzTGVmdCkgLyAobiAtIDEpIDogMTIwO1xuICAgIGNvbnN0IGNvbFg6IG51bWJlcltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbFgucHVzaChjb2xzTGVmdCArIGkgKiBjb2xTcGFjaW5nKTtcbiAgICB9XG5cbiAgICBjb25zdCByYWlsVG9wWSA9IHRvcFNhZmUgKyBwbGF5SCAqIDAuMzQ7XG4gICAgY29uc3Qgcm93TWlkWSA9IHRvcFNhZmUgKyBwbGF5SCAqIDAuNTQ7XG4gICAgY29uc3Qgcm93Qm90WSA9IHRvcFNhZmUgKyBwbGF5SCAqIDAuNzQ7XG4gICAgY29uc3QgbG9jb1JhaWxZID0gdG9wU2FmZSArIHBsYXlIICogMC45NDtcblxuICAgIGNvbnN0IGNhckhlaWdodCA9IE1hdGgubWluKGNvbXBhY3QgPyAzOCA6IDU0LCBwbGF5SCAqIDAuMjEpO1xuICAgIGNvbnN0IGNhcldpZHRoID0gTWF0aC5taW4oY29sU3BhY2luZyAqIDAuODQsIGNhckhlaWdodCAqIDIuNDUpO1xuXG4gICAgdGhpcy5sYXlvdXQgPSB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIHRvcFNhZmUsXG4gICAgICBib3R0b21TYWZlLFxuICAgICAgcmFpbFRvcFksXG4gICAgICByb3dNaWRZLFxuICAgICAgcm93Qm90WSxcbiAgICAgIGxvY29SYWlsWSxcbiAgICAgIHN3aXRjaFgsXG4gICAgICBnYXRlWCxcbiAgICAgIGNvbFgsXG4gICAgICBjb2xTcGFjaW5nLFxuICAgICAgY2FyV2lkdGgsXG4gICAgICBjYXJIZWlnaHQsXG4gICAgICBjb21wYWN0LFxuICAgIH07XG5cbiAgICAvLyBQb3NpdGlvbiBsb2NvbW90aXZlIChib2R5SD0xMDcsIGJvdHRvbT0xMjMgLT4gb3JpZ2luWT0wLjk2KVxuICAgIGNvbnN0IGxvY29TY2FsZSA9IChjYXJIZWlnaHQgKiAxLjAyKSAvIDEwNztcbiAgICB0aGlzLmxvY29TcHJpdGUuc2V0U2NhbGUobG9jb1NjYWxlKTtcbiAgICBpZiAodGhpcy5sb2NvWCA9PT0gMCkge1xuICAgICAgdGhpcy5sb2NvWCA9IHN3aXRjaFggLSAxODtcbiAgICAgIHRoaXMubG9jb1RhcmdldFggPSB0aGlzLmxvY29YO1xuICAgIH1cbiAgICB0aGlzLmxvY29TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5sb2NvWCwgbG9jb1JhaWxZKTtcblxuICAgIC8vIFBvc2l0aW9uIEZhY3RvciBHYXRlIChib2R5SD0xNzgsIHdpZHRoPTI0OCwgYm90dG9tPTI1MiAtPiBvcmlnaW5ZPTAuOTgpXG4gICAgY29uc3QgbWF4R2F0ZVcgPSAodXNhYmxlVyAqIDAuMjIpO1xuICAgIGNvbnN0IGdhdGVTY2FsZSA9IE1hdGgubWluKChwbGF5SCAqIDAuNDIpIC8gMTc4LCBtYXhHYXRlVyAvIDI0OCk7XG4gICAgdGhpcy5nYXRlU3ByaXRlLnNldFNjYWxlKGdhdGVTY2FsZSk7XG4gICAgdGhpcy5nYXRlU3ByaXRlLnNldFBvc2l0aW9uKGdhdGVYLCBsb2NvUmFpbFkgKyAyKTtcblxuICAgIC8vIFBvc2l0aW9uIFJvb3QgU3dpdGNoIHRleHRcbiAgICB0aGlzLnN3aXRjaFZhbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIycHgnIDogJzMwcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHN3aXRjaFgsIHJhaWxUb3BZIC0gY2FySGVpZ2h0ICogMC40OCk7XG4gICAgdGhpcy5zd2l0Y2hGYWN0b3JUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihzd2l0Y2hYLCByYWlsVG9wWSArIDE0KTtcbiAgICB0aGlzLnVwZGF0ZVN3aXRjaFJlYWRvdXQoKTtcblxuICAgIC8vIFBvc2l0aW9uIFJlbWFpbmRlciBsYWJlbFxuICAgIHRoaXMucmVtYWluZGVyTGFiZWxUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihjb2xYW24gLSAxXSwgcm93Qm90WSArIChjb21wYWN0ID8gMjIgOiAyOCkpO1xuXG4gICAgLy8gUG9zaXRpb24gcGVyLWNvbHVtbiBlbGVtZW50c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBjeCA9IGNvbFhbaV07XG4gICAgICB0aGlzLmRlZ3JlZVRleHRzW2ldXG4gICAgICAgID8uc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgICAgLnNldENvbG9yKCcjOWVjNGU2JylcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCByYWlsVG9wWSAtIGNhckhlaWdodCAtIChjb21wYWN0ID8gMTQgOiAyMCkpO1xuICAgICAgdGhpcy5taWRUZXh0c1tpXT8uc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4Jykuc2V0UG9zaXRpb24oY3gsIHJvd01pZFkpO1xuICAgICAgdGhpcy5ib3RUZXh0c1tpXT8uc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyMHB4JyA6ICcyNXB4Jykuc2V0UG9zaXRpb24oY3gsIHJvd0JvdFkpO1xuICAgICAgdGhpcy5zbG90SGl0Wm9uZXNbaV0/LnNldFBvc2l0aW9uKGN4LCByYWlsVG9wWSAtIGNhckhlaWdodCAqIDAuNDUpLnNldFNpemUoY2FyV2lkdGgsIGNhckhlaWdodCArIDE2KTtcblxuICAgICAgY29uc3Qgc3ByID0gdGhpcy5jYXJTcHJpdGVzW2ldO1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5jYXJUZXh0c1tpXTtcbiAgICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMucGxhY2VkU2xvdHNbaV07XG4gICAgICBpZiAoc3ByICYmIHBsYWNlZCkge1xuICAgICAgICBjb25zdCBpc1plcm8gPSBwbGFjZWQudGVybUluZGV4ID09PSBudWxsO1xuICAgICAgICB0aGlzLmFwcGx5Q2FyVHJhbnNmb3JtKHNwciwgaXNaZXJvLCBjeCwgcmFpbFRvcFkpO1xuICAgICAgICBpZiAodHh0KSB7XG4gICAgICAgICAgdHh0XG4gICAgICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxN3B4JyA6ICcyMnB4JylcbiAgICAgICAgICAgIC5zZXRQb3NpdGlvbihjeCwgcmFpbFRvcFkgKyB0aGlzLmdldENhclNjcmVlbk9mZnNldFkoaXNaZXJvKSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjaGVtYXRpYygpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgaWYgKCFMKSByZXR1cm47XG5cbiAgICB0aGlzLnRyYWNrR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5hcnJvd0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGNvbnN0IG4gPSBsdmwuY29lZmZzLmxlbmd0aDtcbiAgICBjb25zdCBmaXJzdENvbFggPSBMLmNvbFhbMF07XG4gICAgY29uc3QgbGFzdENvbFggPSBMLmNvbFhbbiAtIDFdO1xuXG4gICAgLy8gRGFyayBzY2hlbWF0aWMgYmFja2Ryb3AgcGxhdGUgYmVoaW5kIHRoZSBkaXZpc2lvbiBjaHV0ZSBmb3IgdWx0cmEtY3Jpc3AgY29udHJhc3RcbiAgICBjb25zdCBwbGF0ZVggPSBMLnN3aXRjaFggLSA1ODtcbiAgICBjb25zdCBwbGF0ZVkgPSBMLnJhaWxUb3BZIC0gTC5jYXJIZWlnaHQgLSAyODtcbiAgICBjb25zdCBwbGF0ZVcgPSBMLmdhdGVYIC0gcGxhdGVYICsgNjQ7XG4gICAgY29uc3QgcGxhdGVIID0gTC5sb2NvUmFpbFkgLSBwbGF0ZVkgKyAxODtcbiAgICB0aGlzLnRyYWNrR2Z4LmZpbGxTdHlsZSgweDA2MTAxZSwgMC43Mik7XG4gICAgdGhpcy50cmFja0dmeC5maWxsUm91bmRlZFJlY3QocGxhdGVYLCBwbGF0ZVksIHBsYXRlVywgcGxhdGVILCAxNCk7XG4gICAgdGhpcy50cmFja0dmeC5saW5lU3R5bGUoMS41LCAweDM4ZTJmZiwgMC4yNSk7XG4gICAgdGhpcy50cmFja0dmeC5zdHJva2VSb3VuZGVkUmVjdChwbGF0ZVgsIHBsYXRlWSwgcGxhdGVXLCBwbGF0ZUgsIDE0KTtcblxuICAgIC8vIFRvcCBzdGVlbCBmcmVpZ2h0IHRyYWNrIHJhaWxcbiAgICBjb25zdCB0cmFja0xlZnQgPSBMLnN3aXRjaFggKyAzODtcbiAgICBjb25zdCB0cmFja1JpZ2h0ID0gbGFzdENvbFggKyBMLmNvbFNwYWNpbmcgKiAwLjQ4O1xuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDQsIDB4MmM0ODY2LCAwLjkpO1xuICAgIHRoaXMudHJhY2tHZngubGluZUJldHdlZW4odHJhY2tMZWZ0LCBMLnJhaWxUb3BZICsgMiwgdHJhY2tSaWdodCwgTC5yYWlsVG9wWSArIDIpO1xuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDEuNSwgMHgzOGUyZmYsIDAuNTUpO1xuICAgIHRoaXMudHJhY2tHZngubGluZUJldHdlZW4odHJhY2tMZWZ0LCBMLnJhaWxUb3BZLCB0cmFja1JpZ2h0LCBMLnJhaWxUb3BZKTtcblxuICAgIC8vIExvd2VyIGV4cHJlc3MgbG9jb21vdGl2ZSByYWlsXG4gICAgdGhpcy50cmFja0dmeC5saW5lU3R5bGUoNSwgMHgyNTNlNTksIDAuOTUpO1xuICAgIHRoaXMudHJhY2tHZngubGluZUJldHdlZW4ocGxhdGVYICsgOCwgTC5sb2NvUmFpbFkgKyAyLCBMLncsIEwubG9jb1JhaWxZICsgMik7XG4gICAgdGhpcy50cmFja0dmeC5saW5lU3R5bGUoMiwgMHgyMmU4OTgsIHRoaXMucGhhc2UgPT09ICdnYXRlX29wZW4nID8gMC45IDogMC4zNSk7XG4gICAgdGhpcy50cmFja0dmeC5saW5lQmV0d2VlbihwbGF0ZVggKyA4LCBMLmxvY29SYWlsWSwgTC53LCBMLmxvY29SYWlsWSk7XG5cbiAgICAvLyBTeW50aGV0aWMgRGl2aXNpb24gTC1icmFja2V0IGFyb3VuZCBSb290IFN3aXRjaCBjXG4gICAgY29uc3QgYm94VyA9IEwuY29tcGFjdCA/IDU4IDogNzQ7XG4gICAgY29uc3QgYm94SCA9IEwuY29tcGFjdCA/IDQyIDogNTI7XG4gICAgY29uc3QgYm94TGVmdCA9IEwuc3dpdGNoWCAtIGJveFcgKiAwLjU7XG4gICAgY29uc3QgYm94VG9wID0gTC5yYWlsVG9wWSAtIEwuY2FySGVpZ2h0ICogMC40OCAtIGJveEggKiAwLjU7XG4gICAgdGhpcy50cmFja0dmeC5maWxsU3R5bGUoMHgxNDIyMzUsIDAuOTIpO1xuICAgIHRoaXMudHJhY2tHZnguZmlsbFJvdW5kZWRSZWN0KGJveExlZnQsIGJveFRvcCwgYm94VywgYm94SCwgOCk7XG4gICAgdGhpcy50cmFja0dmeC5saW5lU3R5bGUoMi41LCAweGZmYjAyZSwgMC45KTtcbiAgICB0aGlzLnRyYWNrR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJveExlZnQsIGJveFRvcCwgYm94VywgYm94SCwgOCk7XG5cbiAgICAvLyBDbGFzc2ljIHN5bnRoZXRpYyBkaXZpc2lvbiB2ZXJ0aWNhbCAmIGhvcml6b250YWwgZGl2aWRlciBiYXJzXG4gICAgY29uc3QgZGl2aWRlclggPSAoTC5zd2l0Y2hYICsgZmlyc3RDb2xYKSAqIDAuNSAtIDg7XG4gICAgY29uc3Qgc3VtTGluZVkgPSAoTC5yb3dNaWRZICsgTC5yb3dCb3RZKSAqIDAuNTtcbiAgICB0aGlzLnRyYWNrR2Z4LmxpbmVTdHlsZSgzLCAweDM4ZTJmZiwgMC43OCk7XG4gICAgdGhpcy50cmFja0dmeC5saW5lQmV0d2VlbihkaXZpZGVyWCwgTC5yYWlsVG9wWSAtIEwuY2FySGVpZ2h0ICogMC44NSwgZGl2aWRlclgsIHN1bUxpbmVZKTtcbiAgICB0aGlzLnRyYWNrR2Z4LmxpbmVCZXR3ZWVuKGRpdmlkZXJYLCBzdW1MaW5lWSwgdHJhY2tSaWdodCwgc3VtTGluZVkpO1xuXG4gICAgLy8gUmVtYWluZGVyIGJveCBoaWdobGlnaHQgYXJvdW5kIGxhc3QgYm90dG9tIGNlbGxcbiAgICBjb25zdCByZW1Db2xvciA9XG4gICAgICB0aGlzLnJlbWFpbmRlclZhbHVlID09PSBudWxsID8gMHgzOGUyZmYgOiB0aGlzLnJlbWFpbmRlclZhbHVlID09PSAwID8gMHgyMmU4OTggOiAweGZmNTQ3MDtcbiAgICBjb25zdCByZW1Cb3hXID0gTC5jb21wYWN0ID8gNTIgOiA2NjtcbiAgICBjb25zdCByZW1Cb3hIID0gTC5jb21wYWN0ID8gMzQgOiA0MjtcbiAgICB0aGlzLnRyYWNrR2Z4LmZpbGxTdHlsZShyZW1Db2xvciwgdGhpcy5yZW1haW5kZXJWYWx1ZSA9PT0gbnVsbCA/IDAuMDggOiAwLjIyKTtcbiAgICB0aGlzLnRyYWNrR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIGxhc3RDb2xYIC0gcmVtQm94VyAqIDAuNSxcbiAgICAgIEwucm93Qm90WSAtIHJlbUJveEggKiAwLjUsXG4gICAgICByZW1Cb3hXLFxuICAgICAgcmVtQm94SCxcbiAgICAgIDhcbiAgICApO1xuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDIsIHJlbUNvbG9yLCAwLjg1KTtcbiAgICB0aGlzLnRyYWNrR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgbGFzdENvbFggLSByZW1Cb3hXICogMC41LFxuICAgICAgTC5yb3dCb3RZIC0gcmVtQm94SCAqIDAuNSxcbiAgICAgIHJlbUJveFcsXG4gICAgICByZW1Cb3hILFxuICAgICAgOFxuICAgICk7XG5cbiAgICAvLyBFbXB0eSBzbG90IG91dGxpbmVzIG9uIHRvcCByYWlsIGR1cmluZyBsb2FkaW5nXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gTC5jb2xYW2ldO1xuICAgICAgY29uc3QgaXNOZXh0ID0gdGhpcy5waGFzZSA9PT0gJ2xvYWRpbmcnICYmIHRoaXMucGxhY2VkU2xvdHMuZmluZEluZGV4KChzKSA9PiBzID09PSBudWxsKSA9PT0gaTtcbiAgICAgIGNvbnN0IGlzRXJyID0gdGhpcy5lcnJvclNsb3RJZHggPT09IGkgJiYgdGhpcy5lcnJvckZsYXNoVGltZXIgPiAwO1xuICAgICAgaWYgKCF0aGlzLnBsYWNlZFNsb3RzW2ldIHx8IGlzRXJyKSB7XG4gICAgICAgIGNvbnN0IHNsb3RXID0gTC5jYXJXaWR0aCAqIDAuOTI7XG4gICAgICAgIGNvbnN0IHNsb3RIID0gTC5jYXJIZWlnaHQgKiAwLjg4O1xuICAgICAgICBjb25zdCBjb2wgPSBpc0VyciA/IDB4ZmY1NDcwIDogaXNOZXh0ID8gMHgzOGUyZmYgOiAweDRiNmU5MTtcbiAgICAgICAgY29uc3QgYWxwaGEgPSBpc0VyciA/IDAuOTUgOiBpc05leHQgPyAwLjY1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNikgKiAwLjI1IDogMC4zNTtcbiAgICAgICAgdGhpcy50cmFja0dmeC5saW5lU3R5bGUoMiwgY29sLCBhbHBoYSk7XG4gICAgICAgIHRoaXMudHJhY2tHZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBzbG90VyAqIDAuNSwgTC5yYWlsVG9wWSAtIHNsb3RIIC0gMiwgc2xvdFcsIHNsb3RILCA3KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBKdW5jdGlvbiBHYXAgbWFya2VycyBvbiBkZXNpZ25hdGVkIGNvbHVtbnNcbiAgICBmb3IgKGNvbnN0IGdhcCBvZiBsdmwuZ2Fwcykge1xuICAgICAgY29uc3QgZ3ggPSBMLmNvbFhbZ2FwLmNvbF07XG4gICAgICBjb25zdCBneSA9IGdhcC5waGFzZSA9PT0gJ211bHRpcGx5JyA/IEwucm93TWlkWSA6IEwucm93Qm90WTtcbiAgICAgIGNvbnN0IHBhdGNoZWQgPSB0aGlzLnBhdGNoZWRDb2xzLmhhcyhgJHtnYXAuY29sfToke2dhcC5waGFzZX1gKTtcbiAgICAgIGNvbnN0IGNvbG9yID0gcGF0Y2hlZCA/IDB4MjJlODk4IDogMHhmZmIwMmU7XG4gICAgICBjb25zdCBwdWxzZSA9IHBhdGNoZWQgPyAwLjUgOiAwLjU1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogOCkgKiAwLjM1O1xuICAgICAgdGhpcy50cmFja0dmeC5saW5lU3R5bGUoMiwgY29sb3IsIHB1bHNlKTtcbiAgICAgIHRoaXMudHJhY2tHZnguc3Ryb2tlUm91bmRlZFJlY3QoZ3ggLSAyOCwgZ3kgLSAxOCwgNTYsIDM2LCA2KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGNvbXBsZXRlZCAmIGluLXByb2dyZXNzIGNhc2NhZGUgYXJyb3dzXG4gICAgaWYgKHRoaXMuY2FzY2FkZVN0ZXBzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IG1heElkeCA9IE1hdGgubWluKHRoaXMuY3VycmVudFN0ZXBJZHgsIHRoaXMuY2FzY2FkZVN0ZXBzLmxlbmd0aCAtIDEpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gbWF4SWR4OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3RlcCA9IHRoaXMuY2FzY2FkZVN0ZXBzW2ldO1xuICAgICAgICBjb25zdCBmcmFjID0gaSA8IHRoaXMuY3VycmVudFN0ZXBJZHggPyAxIDogTWF0aC5taW4oMSwgdGhpcy5zdGVwUHJvZ3Jlc3MpO1xuICAgICAgICBjb25zdCBjeCA9IEwuY29sWFtzdGVwLmNvbF07XG5cbiAgICAgICAgaWYgKHN0ZXAudHlwZSA9PT0gJ2Ryb3AnKSB7XG4gICAgICAgICAgdGhpcy5kcmF3U2NoZW1hdGljQXJyb3coXG4gICAgICAgICAgICBjeCxcbiAgICAgICAgICAgIEwucmFpbFRvcFkgKyA4LFxuICAgICAgICAgICAgY3gsXG4gICAgICAgICAgICBMLnJvd0JvdFkgLSAyMixcbiAgICAgICAgICAgIGZyYWMsXG4gICAgICAgICAgICAweDM4ZTJmZixcbiAgICAgICAgICAgIGkgPT09IHRoaXMuY3VycmVudFN0ZXBJZHhcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2UgaWYgKHN0ZXAudHlwZSA9PT0gJ211bHRpcGx5Jykge1xuICAgICAgICAgIGNvbnN0IHByZXZYID0gTC5jb2xYW3N0ZXAuY29sIC0gMV07XG4gICAgICAgICAgdGhpcy5kcmF3U2NoZW1hdGljQXJyb3coXG4gICAgICAgICAgICBwcmV2WCArIDIwLFxuICAgICAgICAgICAgTC5yb3dCb3RZIC0gMTIsXG4gICAgICAgICAgICBjeCAtIDIwLFxuICAgICAgICAgICAgTC5yb3dNaWRZICsgMTAsXG4gICAgICAgICAgICBmcmFjLFxuICAgICAgICAgICAgMHhmZmIwMmUsXG4gICAgICAgICAgICBpID09PSB0aGlzLmN1cnJlbnRTdGVwSWR4XG4gICAgICAgICAgKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmRyYXdTY2hlbWF0aWNBcnJvdyhcbiAgICAgICAgICAgIGN4LFxuICAgICAgICAgICAgTC5yb3dNaWRZICsgMTQsXG4gICAgICAgICAgICBjeCxcbiAgICAgICAgICAgIEwucm93Qm90WSAtIDIwLFxuICAgICAgICAgICAgZnJhYyxcbiAgICAgICAgICAgIDB4MjJlODk4LFxuICAgICAgICAgICAgaSA9PT0gdGhpcy5jdXJyZW50U3RlcElkeFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IHNwYXJrIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShwLmNvbG9yLCBhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogYSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2NoZW1hdGljQXJyb3coXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBmcmFjOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhY3RpdmU6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdHggPSB4MSArICh4MiAtIHgxKSAqIGZyYWM7XG4gICAgY29uc3QgdHkgPSB5MSArICh5MiAtIHkxKSAqIGZyYWM7XG4gICAgdGhpcy5hcnJvd0dmeC5saW5lU3R5bGUoYWN0aXZlID8gMy41IDogMiwgY29sb3IsIGFjdGl2ZSA/IDAuOTUgOiAwLjQ1KTtcbiAgICB0aGlzLmFycm93R2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgdHgsIHR5KTtcblxuICAgIC8vIEFycm93aGVhZFxuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih5MiAtIHkxLCB4MiAtIHgxKTtcbiAgICBjb25zdCBoZWFkTGVuID0gYWN0aXZlID8gMTAgOiA3O1xuICAgIHRoaXMuYXJyb3dHZnguZmlsbFN0eWxlKGNvbG9yLCBhY3RpdmUgPyAxIDogMC41KTtcbiAgICB0aGlzLmFycm93R2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgIHR4LFxuICAgICAgdHksXG4gICAgICB0eCAtIE1hdGguY29zKGFuZ2xlIC0gMC40NSkgKiBoZWFkTGVuLFxuICAgICAgdHkgLSBNYXRoLnNpbihhbmdsZSAtIDAuNDUpICogaGVhZExlbixcbiAgICAgIHR4IC0gTWF0aC5jb3MoYW5nbGUgKyAwLjQ1KSAqIGhlYWRMZW4sXG4gICAgICB0eSAtIE1hdGguc2luKGFuZ2xlICsgMC40NSkgKiBoZWFkTGVuXG4gICAgKTtcblxuICAgIGlmIChhY3RpdmUgJiYgZnJhYyA8IDEpIHtcbiAgICAgIHRoaXMuYXJyb3dHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIHRoaXMuYXJyb3dHZnguZmlsbENpcmNsZSh0eCwgdHksIDQuNSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcsIE1hbmlmZXN0VGVybSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1lhcmQgQ2hlY2snLFxuICAgIGRlZ3JlZTogMyxcbiAgICBjb2VmZnM6IFsxLCAtNCwgNSwgLTJdLFxuICAgIGNhbmRpZGF0ZXM6IFstMiwgLTEsIDEsIDIsIDNdLFxuICAgIGRlZmF1bHRDOiAtMSxcbiAgICBnYXBzOiBbXSxcbiAgICB0aXA6ICdMb2FkIGFsbCA0IGNvZWZmaWNpZW50cyBpbiBvcmRlciwgdGhlbiBzZXQgYyBmb3IgKHggLSBjKSBzbyBSZW1haW5kZXIgPSAwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnTWlzc2luZyBMaW5rJyxcbiAgICBkZWdyZWU6IDMsXG4gICAgY29lZmZzOiBbMiwgMCwgLTUsIDZdLFxuICAgIGNhbmRpZGF0ZXM6IFstMywgLTIsIC0xLCAxLCAyLCAzXSxcbiAgICBkZWZhdWx0QzogMSxcbiAgICBnYXBzOiBbXSxcbiAgICB0aXA6ICdOb3RpY2UgeFx1MDBCMiBpcyBtaXNzaW5nISBJbnNlcnQgYSAwLWNhciBpbiB0aGUgeFx1MDBCMiBzbG90LCBhbmQgcmVtZW1iZXIgKHggKyAyKSB1c2VzIGMgPSAtMi4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0dob3N0IFRyYWNrJyxcbiAgICBkZWdyZWU6IDMsXG4gICAgY29lZmZzOiBbMSwgMiwgMCwgOV0sXG4gICAgY2FuZGlkYXRlczogWy0zLCAtMSwgMSwgM10sXG4gICAgZGVmYXVsdEM6IDMsXG4gICAgZ2FwczogW3sgY29sOiAyLCBwaGFzZTogJ2FkZCcgfV0sXG4gICAgdGlwOiAnSW5zZXJ0IGEgMC1jYXIgZm9yIHRoZSBtaXNzaW5nIHggdGVybSwgYW5kIHdhdGNoIGZvciB0aGUgSnVuY3Rpb24gR2FwIG9uIGNvbHVtbiAzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnRXhwcmVzcyBKdW5jdGlvbicsXG4gICAgZGVncmVlOiAzLFxuICAgIGNvZWZmczogWzMsIDAsIC03LCAtMTBdLFxuICAgIGNhbmRpZGF0ZXM6IFstMiwgLTEsIDEsIDIsIDVdLFxuICAgIGRlZmF1bHRDOiAtMSxcbiAgICBnYXBzOiBbeyBjb2w6IDIsIHBoYXNlOiAnbXVsdGlwbHknIH1dLFxuICAgIHRpcDogJ01pc3NpbmcgeFx1MDBCMiB0ZXJtISBQYXRjaCB0aGUgbXVsdGlwbHkgSnVuY3Rpb24gR2FwIHF1aWNrbHkgYW5kIHVzZSBUdXJibyBmb3IgYm9udXMgcG9pbnRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnUXVhcnRpYyBGcmVpZ2h0JyxcbiAgICBkZWdyZWU6IDQsXG4gICAgY29lZmZzOiBbMSwgLTMsIDAsIDUsIC0yXSxcbiAgICBjYW5kaWRhdGVzOiBbLTIsIC0xLCAxLCAyXSxcbiAgICBkZWZhdWx0QzogLTIsXG4gICAgZ2FwczogW3sgY29sOiAzLCBwaGFzZTogJ2FkZCcgfV0sXG4gICAgdGlwOiAnRGVncmVlLTQgcXVhcnRpYyBtYW5pZmVzdCEgSW5zZXJ0IGEgMC1jYXIgZm9yIHhcdTAwQjIgYW5kIGZsaXAgdGhlIHN3aXRjaCBpZiBudW1iZXJzIGRpdmVyZ2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIG5hbWU6ICdEb3VibGUgWmVyby1DYXJzJyxcbiAgICBkZWdyZWU6IDQsXG4gICAgY29lZmZzOiBbMSwgMCwgLTEsIDAsIC0xMl0sXG4gICAgY2FuZGlkYXRlczogWy0zLCAtMiwgLTEsIDEsIDIsIDNdLFxuICAgIGRlZmF1bHRDOiAxLFxuICAgIGdhcHM6IFtcbiAgICAgIHsgY29sOiAyLCBwaGFzZTogJ2FkZCcgfSxcbiAgICAgIHsgY29sOiAzLCBwaGFzZTogJ211bHRpcGx5JyB9LFxuICAgIF0sXG4gICAgdGlwOiAnVFdPIG1pc3NpbmcgdGVybXMgKHhcdTAwQjMgYW5kIHgpISBJbnNlcnQgdHdvIDAtY2FycyBhbmQgcGF0Y2ggYm90aCBKdW5jdGlvbiBHYXBzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBuYW1lOiAnR3JhbmQgQ2VudHJhbCBRdWFydGljJyxcbiAgICBkZWdyZWU6IDQsXG4gICAgY29lZmZzOiBbMiwgLTEsIDAsIC0yLCAtNV0sXG4gICAgY2FuZGlkYXRlczogWy01LCAtMSwgMSwgNV0sXG4gICAgZGVmYXVsdEM6IDEsXG4gICAgZ2FwczogW1xuICAgICAgeyBjb2w6IDIsIHBoYXNlOiAnbXVsdGlwbHknIH0sXG4gICAgICB7IGNvbDogMywgcGhhc2U6ICdhZGQnIH0sXG4gICAgXSxcbiAgICB0aXA6ICdGaW5hbCBxdWFydGljIGV4cHJlc3MhIFdhdGNoIHRoZSBtaXNzaW5nIHhcdTAwQjIgdGVybSBhbmQgdGVzdCBuZWdhdGl2ZSBjYW5kaWRhdGVzLicsXG4gIH0sXG5dO1xuXG5jb25zdCBTVVBFUlNDUklQVFM6IFJlY29yZDxudW1iZXIsIHN0cmluZz4gPSB7XG4gIDI6ICdcdTAwQjInLFxuICAzOiAnXHUwMEIzJyxcbiAgNDogJ1x1MjA3NCcsXG4gIDU6ICdcdTIwNzUnLFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGRlZ3JlZUxhYmVsKGRlZzogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKGRlZyA9PT0gMCkgcmV0dXJuICcxJztcbiAgaWYgKGRlZyA9PT0gMSkgcmV0dXJuICd4JztcbiAgcmV0dXJuIGB4JHtTVVBFUlNDUklQVFNbZGVnXSA/PyAnXicgKyBkZWd9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEZhY3RvcihjOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoYyA9PT0gMCkgcmV0dXJuICd4JztcbiAgaWYgKGMgPiAwKSByZXR1cm4gYCh4IC0gJHtjfSlgO1xuICByZXR1cm4gYCh4ICsgJHtNYXRoLmFicyhjKX0pYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFBvbHlub21pYWwoY29lZmZzOiBudW1iZXJbXSk6IHN0cmluZyB7XG4gIGNvbnN0IGRlZyA9IGNvZWZmcy5sZW5ndGggLSAxO1xuICBjb25zdCBwYXJ0czogc3RyaW5nW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb2VmZnMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBhID0gY29lZmZzW2ldO1xuICAgIGNvbnN0IHAgPSBkZWcgLSBpO1xuICAgIGlmIChhID09PSAwKSBjb250aW51ZTtcbiAgICBjb25zdCBhYnNBID0gTWF0aC5hYnMoYSk7XG4gICAgY29uc3Qgc2lnbiA9IGEgPCAwID8gJy0nIDogJysnO1xuICAgIGxldCB0ZXJtQm9keSA9ICcnO1xuICAgIGlmIChwID09PSAwKSB7XG4gICAgICB0ZXJtQm9keSA9IGAke2Fic0F9YDtcbiAgICB9IGVsc2UgaWYgKHAgPT09IDEpIHtcbiAgICAgIHRlcm1Cb2R5ID0gYWJzQSA9PT0gMSA/ICd4JyA6IGAke2Fic0F9eGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHN1cCA9IFNVUEVSU0NSSVBUU1twXSA/PyBgXiR7cH1gO1xuICAgICAgdGVybUJvZHkgPSBhYnNBID09PSAxID8gYHgke3N1cH1gIDogYCR7YWJzQX14JHtzdXB9YDtcbiAgICB9XG4gICAgaWYgKHBhcnRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgcGFydHMucHVzaChhIDwgMCA/IGAtJHt0ZXJtQm9keX1gIDogdGVybUJvZHkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBwYXJ0cy5wdXNoKGAke3NpZ259ICR7dGVybUJvZHl9YCk7XG4gICAgfVxuICB9XG4gIHJldHVybiBwYXJ0cy5sZW5ndGggPiAwID8gcGFydHMuam9pbignICcpIDogJzAnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Tm9uWmVyb1Rlcm1zKGxldmVsOiBMZXZlbENvbmZpZyk6IE1hbmlmZXN0VGVybVtdIHtcbiAgY29uc3QgdGVybXM6IE1hbmlmZXN0VGVybVtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbGV2ZWwuY29lZmZzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgY29lZmYgPSBsZXZlbC5jb2VmZnNbaV07XG4gICAgaWYgKGNvZWZmICE9PSAwKSB7XG4gICAgICB0ZXJtcy5wdXNoKHsgY29lZmYsIGRlZ3JlZTogbGV2ZWwuZGVncmVlIC0gaSB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHRlcm1zO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVTeW50aGV0aWNEaXZpc2lvbihcbiAgY29lZmZzOiBudW1iZXJbXSxcbiAgYzogbnVtYmVyXG4pOiB7IG1pZGRsZTogKG51bWJlciB8IG51bGwpW107IGJvdHRvbTogbnVtYmVyW107IHJlbWFpbmRlcjogbnVtYmVyOyBxdW90aWVudDogbnVtYmVyW10gfSB7XG4gIGNvbnN0IG4gPSBjb2VmZnMubGVuZ3RoO1xuICBjb25zdCBtaWRkbGU6IChudW1iZXIgfCBudWxsKVtdID0gbmV3IEFycmF5KG4pLmZpbGwobnVsbCk7XG4gIGNvbnN0IGJvdHRvbTogbnVtYmVyW10gPSBuZXcgQXJyYXkobikuZmlsbCgwKTtcbiAgYm90dG9tWzBdID0gY29lZmZzWzBdO1xuICBmb3IgKGxldCBjb2wgPSAxOyBjb2wgPCBuOyBjb2wrKykge1xuICAgIGNvbnN0IHByb2QgPSBib3R0b21bY29sIC0gMV0gKiBjO1xuICAgIG1pZGRsZVtjb2xdID0gcHJvZDtcbiAgICBib3R0b21bY29sXSA9IGNvZWZmc1tjb2xdICsgcHJvZDtcbiAgfVxuICByZXR1cm4ge1xuICAgIG1pZGRsZSxcbiAgICBib3R0b20sXG4gICAgcmVtYWluZGVyOiBib3R0b21bbiAtIDFdLFxuICAgIHF1b3RpZW50OiBib3R0b20uc2xpY2UoMCwgbiAtIDEpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRHYXBPcHRpb25zKGNvcnJlY3Q6IG51bWJlcik6IG51bWJlcltdIHtcbiAgY29uc3Qgc2V0ID0gbmV3IFNldDxudW1iZXI+KFtjb3JyZWN0XSk7XG4gIGNvbnN0IG9mZnNldHMgPSBbMSwgLTEsIDIsIC0yLCAzLCAtMywgNCwgLTQsIC1jb3JyZWN0ICogMiB8fCA1XTtcbiAgbGV0IGlkeCA9IDA7XG4gIHdoaWxlIChzZXQuc2l6ZSA8IDQgJiYgaWR4IDwgb2Zmc2V0cy5sZW5ndGgpIHtcbiAgICBjb25zdCBjYW5kaWRhdGUgPSBjb3JyZWN0ICsgb2Zmc2V0c1tpZHhdO1xuICAgIGlmICghc2V0LmhhcyhjYW5kaWRhdGUpKSB7XG4gICAgICBzZXQuYWRkKGNhbmRpZGF0ZSk7XG4gICAgfVxuICAgIGlkeCsrO1xuICB9XG4gIC8vIERldGVybWluaXN0aWMtZmVlbGluZyBzaHVmZmxlIHRoYXQgdmFyaWVzIHdpdGggY29ycmVjdCB2YWx1ZVxuICBjb25zdCBhcnIgPSBBcnJheS5mcm9tKHNldCk7XG4gIGFyci5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gIHJldHVybiBhcnI7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NkZV9tdXRlZF92MScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpb1xuICAgICAgICAubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fcmFpbHlhcmQubXAzJyB9KVxuICAgICAgICAudGhlbigoeyBsb2FkZWQgfSkgPT4ge1xuICAgICAgICAgIGlmIChsb2FkZWQuaW5jbHVkZXMoJ2JnbScpICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQ1MCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgLy8gR3JhY2VmdWwgZmFsbGJhY2sgaWYgYXVkaW8gZGVjb2RlIGZhaWxzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDMwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kT3V0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIC8qKiBDcmlzcCByYWlsY2FyIG1ldGFsbGljIGNsYWNrIHdoZW4gcGxhY2luZyBvciBsb2NraW5nIGEgY29lZmZpY2llbnQgY2FyICovXG4gIHB1YmxpYyBwbGF5Q2xhY2soaXNaZXJvID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSBpc1plcm8gPyAndHJpYW5nbGUnIDogJ3NxdWFyZSc7XG4gICAgY29uc3QgYmFzZUZyZXEgPSBpc1plcm8gPyAzMTAgOiAyMTA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuNCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAwLjU1LCBub3cgKyAwLjA4KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA5KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDk1KTtcblxuICAgIC8vIE1ldGFsbGljIGNsaWNrIG92ZXJ0b25lXG4gICAgY29uc3QgcGluZyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgcEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHBpbmcudHlwZSA9ICdzaW5lJztcbiAgICBwaW5nLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShpc1plcm8gPyA4ODAgOiA2MjAsIG5vdyk7XG4gICAgcGluZy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShpc1plcm8gPyAxMTIwIDogNDIwLCBub3cgKyAwLjA1KTtcbiAgICBwR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgcEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA2KTtcbiAgICBwaW5nLmNvbm5lY3QocEdhaW4pO1xuICAgIHBHYWluLmNvbm5lY3Qob3V0KTtcbiAgICBwaW5nLnN0YXJ0KG5vdyk7XG4gICAgcGluZy5zdG9wKG5vdyArIDAuMDY1KTtcbiAgfVxuXG4gIC8qKiBNZWNoYW5pY2FsIHJhaWwtc3dpdGNoIHRvZ2dsZSBjbGljayAqL1xuICBwdWJsaWMgcGxheVN3aXRjaChwaXRjaE9mZnNldCA9IDApOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGYgPSA0NDAgKiBNYXRoLnBvdygyLCBwaXRjaE9mZnNldCAvIDEyKTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGYgKiAxLjM1LCBub3cgKyAwLjA1NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDY1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDcpO1xuICB9XG5cbiAgLyoqIExlYWRpbmcgY29lZmZpY2llbnQgZHJvcCBjaGltZSAqL1xuICBwdWJsaWMgcGxheURyb3AoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNDAsIG5vdyArIDAuMTQpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI2LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTcpO1xuICB9XG5cbiAgLyoqIERpYWdvbmFsIG11bHRpcGx5LWJ5LWMgYXNjZW5kaW5nIHN5bnRoIGNoaW1lICovXG4gIHB1YmxpYyBwbGF5TXVsdGlwbHkoY29sSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgc2NhbGUgPSBbMzkyLCA0NDAsIDQ5My44OCwgNTg3LjMzLCA2NTkuMjVdO1xuICAgIGNvbnN0IGJhc2UgPSBzY2FsZVtjb2xJbmRleCAlIHNjYWxlLmxlbmd0aF07XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2UsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2UgKiAxLjI1LCBub3cgKyAwLjExKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMyk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE0KTtcbiAgfVxuXG4gIC8qKiBWZXJ0aWNhbCBjb2x1bW4gYWRkaXRpb24gY2hpbWUgKi9cbiAgcHVibGljIHBsYXlBZGQoY29sSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgc2NhbGUgPSBbNTIzLjI1LCA1ODcuMzMsIDY1OS4yNSwgNzgzLjk5LCA4ODBdO1xuICAgIGNvbnN0IGJhc2UgPSBzY2FsZVtjb2xJbmRleCAlIHNjYWxlLmxlbmd0aF07XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZSwgbm93KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE1KTtcbiAgfVxuXG4gIC8qKiBUdXJibyBib29zdGVyIHdob29zaCAqL1xuICBwdWJsaWMgcGxheVR1cmJvKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjI0KTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAoMSAtIGkgLyBidWZmZXJTaXplKTtcbiAgICB9XG5cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzYwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxODUwLCBub3cgKyAwLjIpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMS42O1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjQpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gIH1cblxuICAvKiogSnVuY3Rpb24gZ2FwIGFsZXJ0IGJlZXAgKi9cbiAgcHVibGljIHBsYXlHYXBBbGVydCgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMTE7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY4MCwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDg2MCwgdCArIDAuMDQ1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4wOSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMDk1KTtcbiAgICB9XG4gIH1cblxuICAvKiogSnVuY3Rpb24gZ2FwIHBhdGNoZWQgc3VjY2Vzc2Z1bGx5ICovXG4gIHB1YmxpYyBwbGF5R2FwUGF0Y2goKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTg3LjMzLCA4ODAsIDExNzQuNjZdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDQ1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xMSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMTIpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIEZhY3RvciBHYXRlIHVubG9jayBjZWxlYnJhdG9yeSBhcnBlZ2dpbyBmYW5mYXJlICovXG4gIHB1YmxpYyBwbGF5R2F0ZVVubG9jaygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNzU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGlkeCA9PT0gY2hvcmQubGVuZ3RoIC0gMSA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjM4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBEZXJhaWxtZW50IC8gbm9uLXplcm8gcmVtYWluZGVyIC8gd3JvbmcgY2FyIGJ1enogKi9cbiAgcHVibGljIHBsYXlFcnJvcigpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTk1LCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTI1LCBub3cgKyAwLjI0KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI3KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGRlZ3JlZUxhYmVsLCBmb3JtYXRGYWN0b3IsIGZvcm1hdFBvbHlub21pYWwsIGdldE5vblplcm9UZXJtcyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB0eXBlIHsgR2FwQ2hhbGxlbmdlLCBMZXZlbENvbmZpZywgUGxheVBoYXNlLCBTY3JlZW5TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJSGFuZGxlcnMge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25QbGFjZVRlcm06ICh0ZXJtSW5kZXg6IG51bWJlciwgY29lZmY6IG51bWJlcikgPT4gdm9pZDtcbiAgb25QbGFjZVplcm86ICgpID0+IHZvaWQ7XG4gIG9uVW5kb1Nsb3Q6ICgpID0+IHZvaWQ7XG4gIG9uTG9ja0xpbmV1cDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RSb290OiAoYzogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxhdW5jaENhc2NhZGU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlVHVyYm86ICgpID0+IHZvaWQ7XG4gIG9uUHJlY2lzaW9uU3dpdGNoOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdEdhcE9wdGlvbjogKHZhbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbk5leHRMZXZlbDogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0QWxsOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgc3RhdHVzQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1iYW5uZXInKSE7XG4gIHByaXZhdGUgYm90dG9tRGVjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZGVjaycpITtcbiAgcHJpdmF0ZSBsb2FkZXJQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2FkZXItcGFuZWwnKSE7XG4gIHByaXZhdGUgc3dpdGNoUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3dpdGNoLXBhbmVsJykhO1xuICBwcml2YXRlIGdhcFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhcC1wYW5lbCcpITtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGNsZWFyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1vdmVybGF5JykhO1xuICBwcml2YXRlIHZpY3RvcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktb3ZlcmxheScpITtcblxuICBwcml2YXRlIGh1ZExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbCcpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gIHByaXZhdGUgbWFuaWZlc3RUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWFuaWZlc3QtdGFnJykhO1xuICBwcml2YXRlIG1hbmlmZXN0UG9seSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYW5pZmVzdC1wb2x5JykhO1xuXG4gIHByaXZhdGUgY2FyVHJheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXItdHJheScpITtcbiAgcHJpdmF0ZSByb290Q2FuZGlkYXRlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb290LWNhbmRpZGF0ZXMnKSE7XG4gIHByaXZhdGUgZmFjdG9yQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjdG9yLWJhZGdlJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blplcm9DYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXplcm8tY2FyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVW5kb0NhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdW5kby1jYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Mb2NrTGluZXVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb2NrLWxpbmV1cCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkxhdW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHVyYm8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1cmJvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUHJlY2lzaW9uU3dpdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wcmVjaXNpb24tc3dpdGNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnYXBQcm9tcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FwLXByb21wdCcpITtcbiAgcHJpdmF0ZSBnYXBDb3VudGRvd24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FwLWNvdW50ZG93bicpITtcbiAgcHJpdmF0ZSBnYXBUaW1lckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FwLXRpbWVyLWZpbGwnKSE7XG4gIHByaXZhdGUgZ2FwT3B0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXAtb3B0aW9ucycpITtcblxuICBwcml2YXRlIGNsZWFyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItdGl0bGUnKSE7XG4gIHByaXZhdGUgY2xlYXJGYWN0b3JpemF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWZhY3Rvcml6YXRpb24nKSE7XG4gIHByaXZhdGUgY2xlYXJRdW90aWVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1xdW90aWVudCcpITtcbiAgcHJpdmF0ZSBjbGVhclNjb3JlR2FpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1zY29yZS1nYWluJykhO1xuICBwcml2YXRlIGNsZWFyU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXN0cmVhaycpITtcbiAgcHJpdmF0ZSBjbGVhclRvdGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXRvdGFsJykhO1xuXG4gIHByaXZhdGUgdmljdG9yeVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc2NvcmUnKSE7XG4gIHByaXZhdGUgdmljdG9yeVN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3RhdHMnKSE7XG5cbiAgcHJpdmF0ZSBoYW5kbGVyczogVUlIYW5kbGVycztcblxuICBjb25zdHJ1Y3RvcihoYW5kbGVyczogVUlIYW5kbGVycykge1xuICAgIHRoaXMuaGFuZGxlcnMgPSBoYW5kbGVycztcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uU3RhcnRHYW1lKCkpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHRoaXMuaGFuZGxlcnMub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuWmVyb0Nhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25QbGFjZVplcm8oKSk7XG4gICAgdGhpcy5idG5VbmRvQ2FyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblVuZG9TbG90KCkpO1xuICAgIHRoaXMuYnRuTG9ja0xpbmV1cC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Mb2NrTGluZXVwKCkpO1xuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vbkxhdW5jaENhc2NhZGUoKSk7XG4gICAgdGhpcy5idG5UdXJiby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ub2dnbGVUdXJibygpKTtcbiAgICB0aGlzLmJ0blByZWNpc2lvblN3aXRjaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25QcmVjaXNpb25Td2l0Y2goKSk7XG4gICAgdGhpcy5idG5OZXh0TGV2ZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uTmV4dExldmVsKCkpO1xuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblJlc3RhcnRBbGwoKSk7XG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25SZXNldExldmVsKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5oYW5kbGVycy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IFNjcmVlblN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmNsZWFyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdsZXZlbF9jbGVhcicpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndmljdG9yeScpO1xuXG4gICAgY29uc3Qgc2hvd0h1ZCA9IHNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHNjcmVlbiA9PT0gJ2xldmVsX2NsZWFyJztcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIHRoaXMuYm90dG9tRGVjay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmdhcFBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTdGF0cyhsZXZlbEluZGV4OiBudW1iZXIsIGxldmVsQ291bnQ6IG51bWJlciwgc2NvcmU6IG51bWJlciwgc3RyZWFrOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZExldmVsLnRleHRDb250ZW50ID0gYCR7bGV2ZWxJbmRleCArIDF9LyR7bGV2ZWxDb3VudH1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzY29yZX1gO1xuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gYHgke3N0cmVha31gO1xuICB9XG5cbiAgcHVibGljIHJlbmRlckxldmVsSGVhZGVyKGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMubWFuaWZlc3RUYWcudGV4dENvbnRlbnQgPSBgTElORSAke2xldmVsLmlkfTogJHtsZXZlbC5uYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAxNCBERUdSRUUgJHtsZXZlbC5kZWdyZWV9YDtcbiAgICB0aGlzLm1hbmlmZXN0UG9seS50ZXh0Q29udGVudCA9IGBQKHgpID0gJHtmb3JtYXRQb2x5bm9taWFsKGxldmVsLmNvZWZmcyl9YDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJMb2FkZXJUcmF5KGxldmVsOiBMZXZlbENvbmZpZywgdXNlZFRlcm1JbmRpY2VzOiBTZXQ8bnVtYmVyPiwgYWxsRmlsbGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdGVybXMgPSBnZXROb25aZXJvVGVybXMobGV2ZWwpO1xuICAgIHRoaXMuY2FyVHJheS5pbm5lckhUTUwgPSAnJztcbiAgICB0ZXJtcy5mb3JFYWNoKCh0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjYXItY2hpcCc7XG4gICAgICBpZiAodXNlZFRlcm1JbmRpY2VzLmhhcyhpZHgpKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd1c2VkJyk7XG4gICAgICB9XG4gICAgICBjb25zdCB2YWxTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdmFsU3Bhbi50ZXh0Q29udGVudCA9IHQuY29lZmYgPiAwID8gYCske3QuY29lZmZ9YCA6IGAke3QuY29lZmZ9YDtcbiAgICAgIGNvbnN0IHN1YlNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBzdWJTcGFuLmNsYXNzTmFtZSA9ICdjaGlwLXN1Yic7XG4gICAgICBzdWJTcGFuLnRleHRDb250ZW50ID0gZGVncmVlTGFiZWwodC5kZWdyZWUpO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKHZhbFNwYW4pO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKHN1YlNwYW4pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblBsYWNlVGVybShpZHgsIHQuY29lZmYpKTtcbiAgICAgIHRoaXMuY2FyVHJheS5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTG9ja0xpbmV1cC5kaXNhYmxlZCA9ICFhbGxGaWxsZWQ7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyUm9vdENhbmRpZGF0ZXMobGV2ZWw6IExldmVsQ29uZmlnLCBzZWxlY3RlZEM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm9vdENhbmRpZGF0ZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgbGV2ZWwuY2FuZGlkYXRlcy5mb3JFYWNoKChjYW5kKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncm9vdC1waWxsJyArIChjYW5kID09PSBzZWxlY3RlZEMgPyAnIGFjdGl2ZScgOiAnJyk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBjYW5kID4gMCA/IGArJHtjYW5kfWAgOiBgJHtjYW5kfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0Um9vdChjYW5kKSk7XG4gICAgICB0aGlzLnJvb3RDYW5kaWRhdGVzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gICAgdGhpcy5mYWN0b3JCYWRnZS50ZXh0Q29udGVudCA9IGBEaXZpc29yICR7Zm9ybWF0RmFjdG9yKHNlbGVjdGVkQyl9YDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQaGFzZShwaGFzZTogUGxheVBoYXNlLCB0dXJib0FjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGlzTG9hZGluZyA9IHBoYXNlID09PSAnbG9hZGluZyc7XG4gICAgdGhpcy5sb2FkZXJQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNMb2FkaW5nKTtcbiAgICB0aGlzLnN3aXRjaFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzTG9hZGluZyk7XG5cbiAgICBjb25zdCBpc1J1bm5pbmcgPSBwaGFzZSA9PT0gJ2Nhc2NhZGluZycgfHwgcGhhc2UgPT09ICdnYXBfcGF1c2UnO1xuICAgIHRoaXMuYnRuTGF1bmNoLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzUnVubmluZyB8fCBwaGFzZSA9PT0gJ2dhdGVfb3BlbicpO1xuICAgIHRoaXMuYnRuTGF1bmNoLnRleHRDb250ZW50ID0gcGhhc2UgPT09ICdyZW1haW5kZXJfZmFpbCcgPyAnUkVUUlkgUlVOJyA6ICdMQVVOQ0gnO1xuXG4gICAgdGhpcy5idG5UdXJiby5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNSdW5uaW5nKTtcbiAgICB0aGlzLmJ0blR1cmJvLmNsYXNzTGlzdC50b2dnbGUoJ3R1cmJvLW9uJywgdHVyYm9BY3RpdmUpO1xuICAgIHRoaXMuYnRuVHVyYm8udGV4dENvbnRlbnQgPSB0dXJib0FjdGl2ZSA/ICdUVVJCTyBBQ1RJVkUhJyA6ICdUVVJCTyB4Mic7XG5cbiAgICB0aGlzLmJ0blByZWNpc2lvblN3aXRjaC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNSdW5uaW5nKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdGF0dXModGV4dDogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnd2FybicgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnID0gJ2luZm8nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm4nLCAnZXJyb3InLCAnc3VjY2VzcycpO1xuICAgIGlmICh0b25lICE9PSAnaW5mbycpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC5hZGQodG9uZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dHYXBDaGFsbGVuZ2UoY2hhbGxlbmdlOiBHYXBDaGFsbGVuZ2UgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFjaGFsbGVuZ2UpIHtcbiAgICAgIHRoaXMuZ2FwUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZ2FwUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYXBQcm9tcHQudGV4dENvbnRlbnQgPSBjaGFsbGVuZ2UucHJvbXB0O1xuICAgIHRoaXMudXBkYXRlR2FwVGltZXIoY2hhbGxlbmdlLnRpbWVSZW1haW5pbmcsIGNoYWxsZW5nZS5tYXhUaW1lKTtcblxuICAgIHRoaXMuZ2FwT3B0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICBjaGFsbGVuZ2Uub3B0aW9ucy5mb3JFYWNoKChvcHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2dhcC1vcHQtYnRuJztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJnYXAtb3B0LWtleVwiPlske2lkeCArIDF9XTwvc3Bhbj4ke29wdH1gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblNlbGVjdEdhcE9wdGlvbihvcHQpKTtcbiAgICAgIHRoaXMuZ2FwT3B0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUdhcFRpbWVyKHJlbWFpbmluZzogbnVtYmVyLCBtYXhUaW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdhcENvdW50ZG93bi50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KDAsIHJlbWFpbmluZykudG9GaXhlZCgxKX1zYDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChyZW1haW5pbmcgLyBtYXhUaW1lKSAqIDEwMCkpO1xuICAgIHRoaXMuZ2FwVGltZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICB9XG5cbiAgcHVibGljIHNob3dMZXZlbENsZWFyKFxuICAgIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgICBjOiBudW1iZXIsXG4gICAgcXVvdGllbnQ6IG51bWJlcltdLFxuICAgIHBvaW50c0Vhcm5lZDogbnVtYmVyLFxuICAgIHN0cmVhazogbnVtYmVyLFxuICAgIHRvdGFsU2NvcmU6IG51bWJlcixcbiAgICBpc0ZpbmFsOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJUaXRsZS50ZXh0Q29udGVudCA9IGBMSU5FICR7bGV2ZWwuaWR9OiAke2xldmVsLm5hbWUudG9VcHBlckNhc2UoKX0gQ0xFQVJFRCFgO1xuICAgIGNvbnN0IHFQb2x5ID0gZm9ybWF0UG9seW5vbWlhbChxdW90aWVudCk7XG4gICAgdGhpcy5jbGVhckZhY3Rvcml6YXRpb24udGV4dENvbnRlbnQgPSBgUCh4KSA9ICR7Zm9ybWF0RmFjdG9yKGMpfSgke3FQb2x5fSlgO1xuICAgIHRoaXMuY2xlYXJRdW90aWVudC50ZXh0Q29udGVudCA9IGBEZXByZXNzZWQgUXVvdGllbnQ6IFEoeCkgPSAke3FQb2x5fWA7XG4gICAgdGhpcy5jbGVhclNjb3JlR2Fpbi50ZXh0Q29udGVudCA9IGArJHtwb2ludHNFYXJuZWR9IFBUU2A7XG4gICAgdGhpcy5jbGVhclN0cmVhay50ZXh0Q29udGVudCA9IGBTVFJFQUsgeCR7c3RyZWFrfWA7XG4gICAgdGhpcy5jbGVhclRvdGFsLnRleHRDb250ZW50ID0gYFRPVEFMICR7dG90YWxTY29yZX1gO1xuICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdWSUVXIEZJTkFMIFJFUE9SVCcgOiAnTkVYVCBNQU5JRkVTVCc7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ2xldmVsX2NsZWFyJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1ZpY3RvcnkodG90YWxTY29yZTogbnVtYmVyLCBiZXN0U3RyZWFrOiBudW1iZXIsIGdhcHNQYXRjaGVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpY3RvcnlTY29yZS50ZXh0Q29udGVudCA9IGBGSU5BTCBTQ09SRTogJHt0b3RhbFNjb3JlfWA7XG4gICAgdGhpcy52aWN0b3J5U3RhdHMuaW5uZXJIVE1MID0gYDxzcGFuPkJFU1QgU1RSRUFLOiB4JHtiZXN0U3RyZWFrfTwvc3Bhbj48c3Bhbj5HQVBTIFBBVENIRUQ6ICR7Z2Fwc1BhdGNoZWR9PC9zcGFuPjxzcGFuPkxJTkVTIENMRUFSRUQ6IDcvNzwvc3Bhbj5gO1xuICAgIHRoaXMuc2V0U2NyZWVuKCd2aWN0b3J5Jyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxTQUF3QjtBQUFBLElBQ25DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixRQUFRLENBQUMsR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUFBLE1BQ3JCLFlBQVksQ0FBQyxJQUFJLElBQUksR0FBRyxHQUFHLENBQUM7QUFBQSxNQUM1QixVQUFVO0FBQUEsTUFDVixNQUFNLENBQUM7QUFBQSxNQUNQLEtBQUs7QUFBQSxJQUNQO0FBQUEsSUFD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QkFBbUI7QUFDNUIsVUFBTSxVQUFVLFNBQVM7QUFDekIsYUFBUyxNQUFNLFNBQXFCLEtBQVUsSUFBUyxJQUFTO0FBQzlELGNBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEdBQUcsUUFBUTtBQUN6QixZQUFNLFdBQ0osQ0FBQyxHQUFHLGFBQ0osT0FBTyxVQUFVLGVBQUFDLFFBQU8sU0FBUyxTQUFTLFVBQzFDLE9BQU8sVUFBVSxlQUFBQSxRQUFPLFNBQVMsU0FBUyxVQUMxQyxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU87QUFDWCxnQkFBVSxlQUFlLFlBQVksQ0FBQztBQUN0QyxVQUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsT0FBTyxDQUFDLGFBQWE7QUFBQSxJQUN2QjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUN4RCxTQUFHLGVBQWU7QUFBQSxJQUNwQixDQUFDO0FBQUEsRUFDSDtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
