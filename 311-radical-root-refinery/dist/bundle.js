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

  // ../tmp/pf-build-phaser-shim-B4riWp/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-B4riWp/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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

  // src/scenes/RefineryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var bus = new eventemitter3_default();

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
  var TRACKS = {
    bgm: "assets/audio/refinery_bgm.mp3",
    select: "assets/audio/sfx_select.wav",
    extract: "assets/audio/sfx_extract.wav",
    simplify: "assets/audio/sfx_simplify.wav",
    merge: "assets/audio/sfx_merge.wav",
    bounce: "assets/audio/sfx_bounce.wav",
    surge: "assets/audio/sfx_surge.wav",
    pulse: "assets/audio/sfx_pulse.wav",
    freeze: "assets/audio/sfx_freeze.wav",
    shield: "assets/audio/sfx_shield.wav",
    gameover: "assets/audio/sfx_gameover.wav"
  };
  var RefineryAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "radical_root_refinery_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initOnGesture() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        try {
          await this.mgr.load(TRACKS);
        } catch {
        }
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 1,
        rate: opts?.rate ?? 1,
        jitter: 0.04
      });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var sound = new RefineryAudio();

  // src/math.ts
  var PERFECT_SQUARES = [4, 9, 16, 25, 36, 49, 64, 81];
  var CORE_COLORS = {
    2: 3733247,
    // cyan
    3: 3470760,
    // emerald
    5: 16498468,
    // amber
    6: 16020150,
    // rose-magenta
    7: 8490232,
    // indigo-sky
    10: 10741301
    // lime
  };
  function getCoreColor(core) {
    return CORE_COLORS[core] ?? 8246268;
  }
  function getCoreHex(core) {
    const num = getCoreColor(core);
    return `#${num.toString(16).padStart(6, "0")}`;
  }
  function analyzeRadical(coeff, radicand) {
    let largestSquare = 1;
    const maxRoot = Math.floor(Math.sqrt(radicand));
    for (let r = maxRoot; r >= 2; r--) {
      const sq = r * r;
      if (radicand % sq === 0) {
        largestSquare = sq;
        break;
      }
    }
    const core = radicand / largestSquare;
    const root = Math.round(Math.sqrt(largestSquare));
    return {
      coeff: coeff * root,
      core,
      largestSquare,
      isSimplified: largestSquare === 1
    };
  }
  function applySquareFactor(coeff, radicand, square) {
    if (square <= 1 || radicand % square !== 0) {
      return {
        valid: false,
        newCoeff: coeff,
        newRadicand: radicand,
        extractedRoot: 1,
        isNowSimplified: false,
        wasMaxFactor: false
      };
    }
    const extractedRoot = Math.round(Math.sqrt(square));
    const newCoeff = coeff * extractedRoot;
    const newRadicand = radicand / square;
    const after = analyzeRadical(newCoeff, newRadicand);
    return {
      valid: true,
      newCoeff,
      newRadicand,
      extractedRoot,
      isNowSimplified: after.isSimplified,
      wasMaxFactor: after.isSimplified
    };
  }
  function formatRadical(coeff, radicand) {
    if (radicand === 1) {
      return `${coeff}`;
    }
    return coeff > 1 ? `${coeff}\u221A${radicand}` : `\u221A${radicand}`;
  }
  var RADICAND_BY_CORE = {
    2: [
      { tier: 1, radicand: 8 },
      { tier: 1, radicand: 18 },
      { tier: 1, radicand: 32 },
      { tier: 1, radicand: 50 },
      { tier: 1, radicand: 72 },
      { tier: 2, radicand: 98 },
      { tier: 2, radicand: 128 },
      { tier: 3, radicand: 162 },
      { tier: 3, radicand: 18, coeff: 2 }
    ],
    3: [
      { tier: 1, radicand: 12 },
      { tier: 1, radicand: 27 },
      { tier: 1, radicand: 48 },
      { tier: 1, radicand: 75 },
      { tier: 2, radicand: 108 },
      { tier: 2, radicand: 147 },
      { tier: 3, radicand: 192 },
      { tier: 3, radicand: 12, coeff: 2 }
    ],
    5: [
      { tier: 1, radicand: 20 },
      { tier: 1, radicand: 45 },
      { tier: 2, radicand: 80 },
      { tier: 2, radicand: 125 },
      { tier: 3, radicand: 180 },
      { tier: 3, radicand: 20, coeff: 3 }
    ],
    6: [
      { tier: 2, radicand: 24 },
      { tier: 2, radicand: 54 },
      { tier: 2, radicand: 96 },
      { tier: 3, radicand: 150 }
    ],
    7: [
      { tier: 2, radicand: 28 },
      { tier: 2, radicand: 63 },
      { tier: 3, radicand: 112 },
      { tier: 3, radicand: 175 }
    ]
  };
  function generateCrystalSpec(wave, existingCores) {
    const maxTier = wave <= 1 ? 1 : wave <= 3 ? 2 : 3;
    const availableCores = wave <= 1 ? [2, 3, 5] : wave <= 2 ? [2, 3, 5, 6] : [2, 3, 5, 6, 7];
    let chosenCore;
    const validExisting = existingCores.filter((c) => availableCores.includes(c));
    if (validExisting.length > 0 && Math.random() < 0.68) {
      chosenCore = validExisting[Math.floor(Math.random() * validExisting.length)];
    } else {
      chosenCore = availableCores[Math.floor(Math.random() * availableCores.length)];
    }
    const candidates = (RADICAND_BY_CORE[chosenCore] ?? RADICAND_BY_CORE[2]).filter(
      (item) => item.tier <= maxTier
    );
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    return {
      coeff: pick.coeff ?? 1,
      radicand: pick.radicand
    };
  }

  // src/scenes/RefineryScene.ts
  var CHAMBER_COUNT = 8;
  var MAX_ENERGY = 300;
  var ENERGY_COST = 100;
  var RefineryScene = class extends import_phaser.default.Scene {
    bg;
    vignetteGraphics;
    tetherGraphics;
    selectionGraphics;
    chambers = [];
    crystals = /* @__PURE__ */ new Map();
    ambientMotes = [];
    moteGraphics;
    screen = "title";
    score = 0;
    bestScore = 0;
    wave = 1;
    combo = 1;
    comboTimer = 0;
    stability = 100;
    surgeProgress = 0;
    surgeActive = false;
    surgeRemainingDrops = 0;
    surgeDropTimer = 0;
    stabilizedCount = 0;
    energy = 100;
    // Start with 1 ready charge
    freezeRemaining = 0;
    shieldRemaining = 0;
    spawnTimer = 0;
    nextCrystalId = 1;
    selectedCrystalId = null;
    activeDragCrystalId = null;
    chamberDisplaySize = 110;
    elapsed = 0;
    onBestScoreChanged;
    constructor() {
      super({ key: "RefineryScene" });
    }
    setInitialBestScore(best, cb) {
      this.bestScore = Math.max(0, Math.floor(best));
      this.onBestScoreChanged = cb;
      if (this.scene && this.scene.isActive()) {
        this.emitSnapshot();
      }
    }
    preload() {
      this.load.image("refinery_bg", "assets/backgrounds/refinery_lab_bg.png");
      this.load.image("hex_chamber", "assets/sprites/hex_chamber.png");
      this.load.image("crystal_raw", "assets/sprites/crystal_raw.png");
      this.load.image("crystal_pure", "assets/sprites/crystal_pure.png");
      this.load.image("crystal_gold", "assets/sprites/crystal_gold.png");
    }
    create() {
      this.chambers = [];
      this.crystals.clear();
      this.selectedCrystalId = null;
      this.activeDragCrystalId = null;
      this.elapsed = 0;
      if (!this.textures.exists("spark")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 8);
        g.generateTexture("spark", 16, 16);
        g.destroy();
      }
      this.bg = this.add.image(0, 0, "refinery_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.moteGraphics = this.add.graphics().setDepth(2);
      this.ambientMotes = Array.from({ length: 28 }, () => ({
        x: Math.random() * this.scale.width,
        y: Math.random() * this.scale.height,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 14,
        r: 1.5 + Math.random() * 2.5,
        a: 0.18 + Math.random() * 0.35,
        color: Math.random() < 0.6 ? 3733247 : 12616956
      }));
      for (let i = 0; i < CHAMBER_COUNT; i++) {
        const socket = this.add.image(0, 0, "hex_chamber").setDepth(4);
        const ring = this.add.graphics().setDepth(5);
        this.chambers.push({
          index: i,
          x: 0,
          y: 0,
          radius: 50,
          socket,
          ring,
          crystalId: null
        });
      }
      this.selectionGraphics = this.add.graphics().setDepth(9);
      this.tetherGraphics = this.add.graphics().setDepth(18);
      this.vignetteGraphics = this.add.graphics().setDepth(25);
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      bus.on("start-shift", this.handleStartShift, this);
      bus.on("restart-shift", this.handleStartShift, this);
      bus.on("apply-factor", this.handleApplyFactorEvent, this);
      bus.on("trigger-ability", this.handleTriggerAbilityEvent, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.off("pointermove", this.handlePointerMove, this);
        this.input.off("pointerup", this.handlePointerUp, this);
        bus.off("start-shift", this.handleStartShift, this);
        bus.off("restart-shift", this.handleStartShift, this);
        bus.off("apply-factor", this.handleApplyFactorEvent, this);
        bus.off("trigger-ability", this.handleTriggerAbilityEvent, this);
      });
      this.setupTitleDemo();
      this.emitSnapshot();
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(width, height) {
      if (!this.bg) return;
      const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
      this.bg.setPosition(width / 2, height / 2).setScale(bgScale);
      const isCompact = height <= 460 || width <= 900;
      const topSafe = isCompact ? 56 : 74;
      const bottomSafe = isCompact ? 96 : 114;
      const sideSafe = isCompact ? 28 : 48;
      const availW = Math.max(240, width - sideSafe * 2);
      const availH = Math.max(160, height - topSafe - bottomSafe);
      const cols = 4;
      const maxCellW = availW / (cols + 0.45);
      const maxCellH = availH / 2.15;
      const cellSize = Math.max(66, Math.min(148, Math.min(maxCellW, maxCellH)));
      this.chamberDisplaySize = cellSize;
      const spacingX = cellSize * 1.18;
      const spacingY = cellSize * 1.02;
      const staggerX = spacingX * 0.24;
      const centerX = width / 2;
      const centerY = topSafe + availH / 2;
      for (let i = 0; i < this.chambers.length; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const rowOffset = row === 0 ? -staggerX : staggerX;
        const cx = centerX + (col - 1.5) * spacingX + rowOffset;
        const cy = centerY + (row === 0 ? -spacingY * 0.5 : spacingY * 0.5);
        const ch = this.chambers[i];
        ch.x = cx;
        ch.y = cy;
        ch.radius = cellSize * 0.48;
        ch.socket.setPosition(cx, cy).setDisplaySize(cellSize, cellSize);
      }
      for (const entity of this.crystals.values()) {
        const ch = this.chambers[entity.data.chamberIndex];
        if (!ch) continue;
        entity.homeX = ch.x;
        entity.homeY = ch.y;
        if (!entity.isDragging) {
          entity.container.setPosition(ch.x, ch.y);
        }
        this.updateCrystalVisualSize(entity);
      }
    }
    updateCrystalVisualSize(entity) {
      const spriteSize = this.chamberDisplaySize * 0.72;
      entity.sprite.setDisplaySize(spriteSize, spriteSize);
      const fontSize = Math.max(14, Math.min(24, Math.round(this.chamberDisplaySize * 0.21)));
      entity.badgeText.setFontSize(fontSize);
      this.redrawCrystalBadge(entity);
    }
    redrawCrystalBadge(entity) {
      const { coeff, radicand, simplified, core } = entity.data;
      const label = formatRadical(coeff, radicand);
      entity.badgeText.setText(label);
      const padX = Math.max(8, Math.round(this.chamberDisplaySize * 0.1));
      const padY = 4;
      const bw = Math.max(44, entity.badgeText.width + padX * 2);
      const bh = entity.badgeText.height + padY * 2;
      const offsetY = this.chamberDisplaySize * 0.22;
      entity.badgeText.setPosition(0, offsetY);
      entity.badgeBg.clear();
      entity.badgeBg.fillStyle(396052, 0.92);
      entity.badgeBg.fillRoundedRect(-bw / 2, offsetY - bh / 2, bw, bh, 8);
      const borderColor = simplified ? getCoreColor(core) : 12616956;
      entity.badgeBg.lineStyle(2, borderColor, 0.95);
      entity.badgeBg.strokeRoundedRect(-bw / 2, offsetY - bh / 2, bw, bh, 8);
      entity.badgeText.setColor(simplified ? getCoreHex(core) : "#f5d0fe");
    }
    setupTitleDemo() {
      this.clearAllCrystals();
      this.screen = "title";
      this.spawnCrystalInChamber(1, 1, 72);
      this.spawnCrystalInChamber(2, 6, 2);
      this.spawnCrystalInChamber(5, 1, 48);
    }
    clearAllCrystals() {
      for (const entity of this.crystals.values()) {
        entity.container.destroy();
      }
      this.crystals.clear();
      for (const ch of this.chambers) {
        ch.crystalId = null;
      }
      this.selectedCrystalId = null;
      this.activeDragCrystalId = null;
    }
    startNewShift() {
      this.clearAllCrystals();
      this.screen = "playing";
      this.score = 0;
      this.wave = 1;
      this.combo = 1;
      this.comboTimer = 0;
      this.stability = 100;
      this.surgeProgress = 0;
      this.surgeActive = false;
      this.surgeRemainingDrops = 0;
      this.surgeDropTimer = 0;
      this.stabilizedCount = 0;
      this.energy = 100;
      this.freezeRemaining = 0;
      this.shieldRemaining = 0;
      this.spawnTimer = 3.8;
      const c1 = this.spawnCrystalInChamber(1, 1, 72);
      this.spawnCrystalInChamber(2, 1, 18);
      this.spawnCrystalInChamber(5, 1, 27);
      if (c1) {
        this.selectedCrystalId = c1.data.id;
      }
      bus.emit("banner-message", {
        text: "Shift Active \u2014 Factor perfect squares & merge matching cores!",
        tone: "info",
        durationMs: 3200
      });
      this.emitSnapshot();
    }
    handleStartShift() {
      void sound.initOnGesture();
      sound.playSfx("select");
      this.startNewShift();
    }
    spawnCrystalInChamber(chamberIndex, coeff, radicand) {
      const ch = this.chambers[chamberIndex];
      if (!ch || ch.crystalId !== null) return null;
      const info = analyzeRadical(coeff, radicand);
      const id = this.nextCrystalId++;
      const data = {
        id,
        chamberIndex,
        coeff,
        radicand,
        core: info.core,
        largestSquare: info.largestSquare,
        simplified: info.isSimplified,
        unstableAge: 0
      };
      const container = this.add.container(ch.x, ch.y).setDepth(12);
      const halo = this.add.graphics();
      const texKey = data.simplified ? "crystal_pure" : "crystal_raw";
      const sprite = this.add.image(0, -4, texKey);
      const badgeBg = this.add.graphics();
      const badgeText = this.add.text(0, 0, formatRadical(coeff, radicand), {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#f5d0fe"
      }).setOrigin(0.5, 0.5);
      container.add([halo, sprite, badgeBg, badgeText]);
      const hitRadius = Math.max(40, this.chamberDisplaySize * 0.48);
      container.setInteractive(
        new import_phaser.default.Geom.Circle(0, 0, hitRadius),
        import_phaser.default.Geom.Circle.Contains
      );
      const entity = {
        data,
        container,
        halo,
        sprite,
        badgeBg,
        badgeText,
        isDragging: false,
        homeX: ch.x,
        homeY: ch.y,
        pulsePhase: Math.random() * Math.PI * 2
      };
      this.updateCrystalVisualSize(entity);
      container.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        void sound.initOnGesture();
        this.onCrystalPointerDown(entity, pointer);
      });
      container.setScale(0.2);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 240,
        ease: "Back.easeOut"
      });
      ch.crystalId = id;
      this.crystals.set(id, entity);
      return entity;
    }
    spawnRandomCrystal() {
      const emptyIndices = this.chambers.filter((c) => c.crystalId === null).map((c) => c.index);
      if (emptyIndices.length === 0) {
        this.applyStabilityDelta(-8);
        this.cameras.main.shake(120, 5e-3);
        return false;
      }
      const existingCores = Array.from(this.crystals.values()).map((e) => e.data.core);
      const spec = generateCrystalSpec(this.wave, existingCores);
      const idx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      const spawned = this.spawnCrystalInChamber(idx, spec.coeff, spec.radicand);
      if (spawned && this.selectedCrystalId === null && !spawned.data.simplified) {
        this.selectedCrystalId = spawned.data.id;
      }
      this.emitSnapshot();
      return Boolean(spawned);
    }
    onCrystalPointerDown(entity, _pointer) {
      const prevSelected = this.selectedCrystalId !== null ? this.crystals.get(this.selectedCrystalId) ?? null : null;
      if (prevSelected && prevSelected.data.id !== entity.data.id && prevSelected.data.simplified && entity.data.simplified) {
        this.attemptMerge(prevSelected, entity);
        return;
      }
      this.selectedCrystalId = entity.data.id;
      sound.playSfx("select");
      if (entity.data.simplified) {
        entity.isDragging = true;
        this.activeDragCrystalId = entity.data.id;
        entity.container.setDepth(22);
        this.tweens.add({
          targets: entity.container,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 100
        });
      } else {
        this.tweens.add({
          targets: entity.container,
          scaleX: 1.08,
          scaleY: 1.08,
          yoyo: true,
          duration: 110
        });
      }
      this.emitSnapshot();
    }
    handlePointerMove(pointer) {
      if (this.activeDragCrystalId === null) return;
      const entity = this.crystals.get(this.activeDragCrystalId);
      if (!entity || !entity.isDragging) return;
      entity.container.setPosition(pointer.x, pointer.y);
    }
    handlePointerUp(pointer) {
      if (this.activeDragCrystalId === null) return;
      const dragged = this.crystals.get(this.activeDragCrystalId);
      this.activeDragCrystalId = null;
      if (!dragged) return;
      dragged.isDragging = false;
      dragged.container.setDepth(12);
      this.tetherGraphics.clear();
      const target = this.findCrystalAtPoint(pointer.x, pointer.y, dragged.data.id);
      if (target) {
        this.attemptMerge(dragged, target);
        return;
      }
      this.tweens.add({
        targets: dragged.container,
        x: dragged.homeX,
        y: dragged.homeY,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: "Cubic.easeOut"
      });
    }
    findCrystalAtPoint(x, y, excludeId) {
      const hitDist = this.chamberDisplaySize * 0.56;
      let best = null;
      let bestD = Infinity;
      for (const entity of this.crystals.values()) {
        if (entity.data.id === excludeId) continue;
        const d = import_phaser.default.Math.Distance.Between(x, y, entity.homeX, entity.homeY);
        if (d <= hitDist && d < bestD) {
          bestD = d;
          best = entity;
        }
      }
      return best;
    }
    handleApplyFactorEvent(payload) {
      if (this.screen !== "playing") return;
      void sound.initOnGesture();
      let targetId;
      if (payload.screenX !== void 0 && payload.screenY !== void 0) {
        const canvasRect = this.game.canvas.getBoundingClientRect();
        const localX = (payload.screenX - canvasRect.left) / Math.max(1, canvasRect.width) * this.scale.width;
        const localY = (payload.screenY - canvasRect.top) / Math.max(1, canvasRect.height) * this.scale.height;
        const hit = this.findCrystalAtPoint(localX, localY);
        if (!hit) return;
        targetId = hit.data.id;
        this.selectedCrystalId = targetId;
      }
      this.applyFactorToCrystal(payload.square, targetId);
    }
    applyFactorToCrystal(square, crystalId) {
      if (this.screen !== "playing") return false;
      let entity;
      if (crystalId !== void 0) {
        entity = this.crystals.get(crystalId);
      } else if (this.selectedCrystalId !== null) {
        entity = this.crystals.get(this.selectedCrystalId);
      }
      if (!entity || entity.data.simplified) {
        entity = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
        if (entity) {
          this.selectedCrystalId = entity.data.id;
        }
      }
      if (!entity) {
        this.spawnFloatingText(this.scale.width / 2, this.scale.height * 0.42, "All crystals simplified \u2014 merge pairs!", "#38f6ff");
        return false;
      }
      const oldRad = entity.data.radicand;
      const res = applySquareFactor(entity.data.coeff, oldRad, square);
      if (!res.valid) {
        sound.playSfx("bounce");
        this.spawnSparkBurst(entity.homeX, entity.homeY, 16731501, 10);
        this.tweens.add({
          targets: entity.container,
          x: entity.homeX + 8,
          yoyo: true,
          repeat: 2,
          duration: 45,
          onComplete: () => entity.container.setPosition(entity.homeX, entity.homeY)
        });
        if (this.shieldRemaining > 0) {
          this.spawnFloatingText(entity.homeX, entity.homeY - 38, "SHIELDED!", "#fbbf24");
        } else {
          this.applyStabilityDelta(-4);
          this.spawnFloatingText(entity.homeX, entity.homeY - 38, `${oldRad} not \xF7 ${square}`, "#ff4d6d");
        }
        this.emitSnapshot();
        return false;
      }
      const oldCoeff = entity.data.coeff;
      entity.data.coeff = res.newCoeff;
      entity.data.radicand = res.newRadicand;
      entity.data.simplified = res.isNowSimplified;
      const reInfo = analyzeRadical(res.newCoeff, res.newRadicand);
      entity.data.largestSquare = reInfo.largestSquare;
      entity.data.core = reInfo.core;
      this.animateRootExtraction(
        entity.homeX,
        entity.homeY,
        square,
        res.newRadicand,
        res.extractedRoot,
        oldCoeff,
        res.newCoeff
      );
      if (res.isNowSimplified) {
        sound.playSfx("simplify");
        entity.sprite.setTexture("crystal_pure");
        this.updateCrystalVisualSize(entity);
        this.spawnSparkBurst(entity.homeX, entity.homeY, getCoreColor(entity.data.core), 20);
        this.score += 50;
        this.updateBestScore();
        this.tweens.add({
          targets: entity.container,
          scaleX: 1.18,
          scaleY: 1.18,
          yoyo: true,
          duration: 160,
          ease: "Back.easeOut"
        });
        const nextRaw = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
        this.selectedCrystalId = nextRaw ? nextRaw.data.id : entity.data.id;
      } else {
        sound.playSfx("extract");
        this.redrawCrystalBadge(entity);
        this.spawnSparkBurst(entity.homeX, entity.homeY, 12616956, 12);
        this.score += 20;
        this.updateBestScore();
      }
      this.emitSnapshot();
      return true;
    }
    animateRootExtraction(x, y, square, leftover, root, oldCoeff, newCoeff) {
      const splitLabel = `\u221A(${square}\xB7${leftover}) \u2192 ${formatRadical(newCoeff, leftover)}`;
      this.spawnFloatingText(x, y - this.chamberDisplaySize * 0.48, splitLabel, "#38f6ff");
      const slideTxt = this.add.text(x + 22, y + 6, oldCoeff > 1 ? `\xD7${root}` : `${root}`, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#fbbf24",
        stroke: "#060b14",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(24);
      this.tweens.add({
        targets: slideTxt,
        x: x - 26,
        y: y - 16,
        scaleX: 1.25,
        scaleY: 1.25,
        alpha: 0,
        duration: 460,
        ease: "Cubic.easeOut",
        onComplete: () => slideTxt.destroy()
      });
    }
    attemptMerge(a, b) {
      a.container.setScale(1);
      if (!a.data.simplified || !b.data.simplified) {
        sound.playSfx("bounce");
        this.bounceApart(a, b);
        this.spawnFloatingText(
          (a.homeX + b.homeX) / 2,
          (a.homeY + b.homeY) / 2 - 24,
          "Simplify both crystals first!",
          "#f5d0fe"
        );
        return;
      }
      if (a.data.core === b.data.core) {
        const mergedCoeff = a.data.coeff + b.data.coeff;
        const core = a.data.core;
        const equation = `${formatRadical(a.data.coeff, core)} + ${formatRadical(b.data.coeff, core)} = ${formatRadical(mergedCoeff, core)}`;
        sound.playSfx("merge", { rate: Math.min(1.25, 0.96 + this.combo * 0.05) });
        const midX = (a.homeX + b.homeX) / 2;
        const midY = (a.homeY + b.homeY) / 2;
        const chA = this.chambers[a.data.chamberIndex];
        const chB = this.chambers[b.data.chamberIndex];
        if (chA) chA.crystalId = null;
        if (chB) chB.crystalId = null;
        this.crystals.delete(a.data.id);
        this.crystals.delete(b.data.id);
        if (this.selectedCrystalId === a.data.id || this.selectedCrystalId === b.data.id) {
          const nextRaw = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
          this.selectedCrystalId = nextRaw ? nextRaw.data.id : null;
        }
        this.tweens.add({
          targets: [a.container, b.container],
          x: midX,
          y: midY,
          scaleX: 0.4,
          scaleY: 0.4,
          alpha: 0,
          duration: 190,
          ease: "Cubic.easeIn",
          onComplete: () => {
            a.container.destroy();
            b.container.destroy();
          }
        });
        const gold = this.add.image(midX, midY, "crystal_gold").setDisplaySize(this.chamberDisplaySize * 0.85, this.chamberDisplaySize * 0.85).setDepth(23).setScale(0.3);
        this.tweens.add({
          targets: gold,
          scaleX: 1.15,
          scaleY: 1.15,
          alpha: 0,
          angle: 45,
          duration: 520,
          ease: "Cubic.easeOut",
          onComplete: () => gold.destroy()
        });
        this.spawnShockwave(midX, midY, 16498468, this.chamberDisplaySize * 1.4);
        this.spawnSparkBurst(midX, midY, 16498468, 28);
        this.spawnFloatingText(midX, midY - 22, equation, "#fbbf24", 22);
        const shieldMult = this.shieldRemaining > 0 ? 1.5 : 1;
        const pts = Math.round((150 + mergedCoeff * 15) * this.combo * shieldMult);
        this.score += pts;
        this.updateBestScore();
        this.stabilizedCount += 1;
        this.combo = Math.min(8, this.combo + 1);
        this.comboTimer = 8;
        this.applyStabilityDelta(6);
        this.energy = Math.min(MAX_ENERGY, this.energy + 35);
        this.spawnFloatingText(midX, midY + 12, `+${pts} PTS`, "#34f5a8", 16);
        if (this.crystals.size < 2 && this.freezeRemaining <= 0) {
          this.spawnTimer = Math.min(this.spawnTimer, 0.9);
        }
        this.emitSnapshot();
      } else {
        sound.playSfx("bounce");
        this.bounceApart(a, b);
        const midX = (a.homeX + b.homeX) / 2;
        const midY = (a.homeY + b.homeY) / 2;
        this.spawnSparkBurst(midX, midY, 16731501, 18);
        this.cameras.main.shake(150, 6e-3);
        if (this.shieldRemaining > 0) {
          this.spawnFloatingText(midX, midY - 24, `\u221A${a.data.core} \u2260 \u221A${b.data.core} (SHIELDED!)`, "#fbbf24");
        } else {
          this.combo = 1;
          this.comboTimer = 0;
          this.applyStabilityDelta(-10);
          this.spawnFloatingText(midX, midY - 24, `\u221A${a.data.core} \u2260 \u221A${b.data.core} \u2014 Unlike!`, "#ff4d6d");
        }
        this.emitSnapshot();
      }
    }
    bounceApart(a, b) {
      const angle = import_phaser.default.Math.Angle.Between(b.homeX, b.homeY, a.homeX, a.homeY);
      const kick = 22;
      this.tweens.add({
        targets: a.container,
        x: a.homeX + Math.cos(angle) * kick,
        y: a.homeY + Math.sin(angle) * kick,
        duration: 90,
        yoyo: true,
        ease: "Cubic.easeOut",
        onComplete: () => a.container.setPosition(a.homeX, a.homeY)
      });
      this.tweens.add({
        targets: b.container,
        x: b.homeX - Math.cos(angle) * kick,
        y: b.homeY - Math.sin(angle) * kick,
        duration: 90,
        yoyo: true,
        ease: "Cubic.easeOut",
        onComplete: () => b.container.setPosition(b.homeX, b.homeY)
      });
    }
    handleTriggerAbilityEvent(ability) {
      void sound.initOnGesture();
      this.triggerAbility(ability);
    }
    triggerAbility(ability) {
      if (this.screen !== "playing") return false;
      if (this.energy < ENERGY_COST) return false;
      if (ability === "pulse") {
        if (this.crystals.size === 0) return false;
        this.energy -= ENERGY_COST;
        sound.playSfx("pulse");
        this.spawnShockwave(this.scale.width / 2, this.scale.height / 2, 3733247, Math.max(this.scale.width, this.scale.height) * 0.6);
        const coreCounts = /* @__PURE__ */ new Map();
        for (const e of this.crystals.values()) {
          coreCounts.set(e.data.core, (coreCounts.get(e.data.core) ?? 0) + 1);
        }
        const sorted = Array.from(this.crystals.values()).sort((x, y) => {
          const cx = coreCounts.get(x.data.core) ?? 1;
          const cy = coreCounts.get(y.data.core) ?? 1;
          if (cx !== cy) return cx - cy;
          return y.data.unstableAge - x.data.unstableAge;
        });
        const toClear = sorted.slice(0, 3);
        for (const entity of toClear) {
          const ch = this.chambers[entity.data.chamberIndex];
          if (ch) ch.crystalId = null;
          this.crystals.delete(entity.data.id);
          this.spawnSparkBurst(entity.homeX, entity.homeY, 3733247, 16);
          this.spawnFloatingText(entity.homeX, entity.homeY - 12, "+75 PURGED", "#38f6ff", 15);
          entity.container.destroy();
          this.score += 75;
          this.stabilizedCount += 1;
        }
        this.applyStabilityDelta(8);
        this.updateBestScore();
        if (this.selectedCrystalId !== null && !this.crystals.has(this.selectedCrystalId)) {
          const nextRaw = Array.from(this.crystals.values()).find((e) => !e.data.simplified);
          this.selectedCrystalId = nextRaw ? nextRaw.data.id : null;
        }
        bus.emit("banner-message", {
          text: `Resonance Pulse \u2014 Cleared ${toClear.length} unstable crystals!`,
          tone: "info",
          durationMs: 2400
        });
        this.emitSnapshot();
        return true;
      }
      if (ability === "freeze") {
        this.energy -= ENERGY_COST;
        this.freezeRemaining = Math.max(this.freezeRemaining, 10);
        sound.playSfx("freeze");
        this.spawnShockwave(this.scale.width / 2, this.scale.height / 2, 8246268, Math.max(this.scale.width, this.scale.height) * 0.5);
        bus.emit("banner-message", {
          text: "Time Freeze Active \u2014 Cascades slowed for 10s!",
          tone: "freeze",
          durationMs: 2600
        });
        this.emitSnapshot();
        return true;
      }
      if (ability === "shield") {
        this.energy -= ENERGY_COST;
        this.shieldRemaining = Math.max(this.shieldRemaining, 12);
        sound.playSfx("shield");
        this.spawnShockwave(this.scale.width / 2, this.scale.height / 2, 16498468, Math.max(this.scale.width, this.scale.height) * 0.5);
        bus.emit("banner-message", {
          text: "Factor Shield Active \u2014 Bounce immunity & 1.5x merge score!",
          tone: "shield",
          durationMs: 2600
        });
        this.emitSnapshot();
        return true;
      }
      return false;
    }
    applyStabilityDelta(delta) {
      this.stability = import_phaser.default.Math.Clamp(this.stability + delta, 0, 100);
      if (this.stability <= 0 && this.screen === "playing") {
        this.triggerGameOver();
      }
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.surgeActive = false;
      this.activeDragCrystalId = null;
      this.tetherGraphics.clear();
      sound.playSfx("gameover");
      this.updateBestScore();
      this.emitSnapshot();
    }
    updateBestScore() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.onBestScoreChanged?.(this.bestScore);
      }
    }
    spawnSparkBurst(x, y, color, count) {
      const emitter = this.add.particles(x, y, "spark", {
        speed: { min: 55, max: 190 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.95, end: 0 },
        lifespan: { min: 260, max: 520 },
        tint: color,
        blendMode: "ADD",
        emitting: false
      });
      emitter.setDepth(21);
      emitter.explode(count);
      this.time.delayedCall(600, () => emitter.destroy());
    }
    spawnShockwave(x, y, color, maxRadius) {
      const ring = this.add.circle(x, y, 20, color, 0).setStrokeStyle(4, color, 0.95).setDepth(20);
      this.tweens.add({
        targets: ring,
        scaleX: maxRadius / 20,
        scaleY: maxRadius / 20,
        alpha: 0,
        duration: 480,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    spawnFloatingText(x, y, text, color, fontSize = 18) {
      const clampedX = import_phaser.default.Math.Clamp(x, 120, Math.max(120, this.scale.width - 120));
      const clampedY = import_phaser.default.Math.Clamp(y, 70, Math.max(70, this.scale.height - 110));
      const t = this.add.text(clampedX, clampedY, text, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color,
        stroke: "#050810",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(26);
      this.tweens.add({
        targets: t,
        y: clampedY - 36,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.1, delta / 1e3);
      this.stepSimulation(dt);
      this.renderDynamicLayers(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.screen !== "playing") return;
      if (this.freezeRemaining > 0) {
        this.freezeRemaining = Math.max(0, this.freezeRemaining - dt);
      }
      if (this.shieldRemaining > 0) {
        this.shieldRemaining = Math.max(0, this.shieldRemaining - dt);
      }
      if (this.combo > 1) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 1;
        }
      }
      for (const entity of this.crystals.values()) {
        entity.data.unstableAge += dt;
      }
      const timeScale = this.freezeRemaining > 0 ? 0.15 : 1;
      if (this.surgeActive) {
        this.surgeDropTimer -= dt * timeScale;
        if (this.surgeDropTimer <= 0 && this.surgeRemainingDrops > 0) {
          this.spawnRandomCrystal();
          this.surgeRemainingDrops -= 1;
          this.surgeDropTimer = 1.05;
          if (this.surgeRemainingDrops <= 0) {
            this.surgeActive = false;
            this.surgeProgress = 0;
          }
        }
      } else {
        const surgeRate = (2.6 + this.wave * 0.35) * timeScale;
        this.surgeProgress = Math.min(100, this.surgeProgress + surgeRate * dt);
        if (this.surgeProgress >= 100) {
          this.wave += 1;
          this.surgeActive = true;
          this.surgeRemainingDrops = Math.min(4, 2 + Math.floor(this.wave / 2));
          this.surgeDropTimer = 0.4;
          sound.playSfx("surge");
          bus.emit("banner-message", {
            text: `OVERLOAD SURGE \u2014 Wave ${this.wave} incoming!`,
            tone: "surge",
            durationMs: 3200
          });
        }
        this.spawnTimer -= dt * timeScale;
        if (this.spawnTimer <= 0) {
          this.spawnRandomCrystal();
          const baseInterval = Math.max(2.6, 5.8 - (this.wave - 1) * 0.45);
          this.spawnTimer = baseInterval;
        }
      }
      const occupied = this.crystals.size;
      if (occupied >= 6) {
        const pressureRate = occupied === 8 ? 5.8 : occupied === 7 ? 3.2 : 1.5;
        this.applyStabilityDelta(-pressureRate * dt * (this.freezeRemaining > 0 ? 0.35 : 1));
      }
      this.emitSnapshot();
    }
    renderDynamicLayers(dt) {
      this.moteGraphics.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.ambientMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        this.moteGraphics.fillStyle(m.color, m.a);
        this.moteGraphics.fillCircle(m.x, m.y, m.r);
      }
      const highLoad = this.screen === "playing" && this.crystals.size >= 6;
      for (const ch of this.chambers) {
        ch.ring.clear();
        if (highLoad && ch.crystalId !== null) {
          const warnAlpha = 0.3 + 0.35 * Math.abs(Math.sin(this.elapsed * 5.5));
          ch.ring.lineStyle(3, 16731501, warnAlpha);
          ch.ring.strokeCircle(ch.x, ch.y, ch.radius * 0.96);
        }
      }
      for (const entity of this.crystals.values()) {
        entity.halo.clear();
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.2 + entity.pulsePhase);
        if (entity.data.simplified) {
          const coreColor = getCoreColor(entity.data.core);
          entity.halo.lineStyle(3, coreColor, 0.45 + 0.4 * pulse);
          entity.halo.strokeCircle(0, -4, this.chamberDisplaySize * 0.36);
        } else {
          entity.halo.lineStyle(2, 12616956, 0.25 + 0.3 * pulse);
          entity.halo.strokeCircle(0, -4, this.chamberDisplaySize * 0.35);
        }
        if (!entity.isDragging) {
          entity.sprite.y = -4 + Math.sin(this.elapsed * 2.4 + entity.pulsePhase) * 2.5;
        }
      }
      this.selectionGraphics.clear();
      if (this.screen === "playing" && this.selectedCrystalId !== null) {
        const sel = this.crystals.get(this.selectedCrystalId);
        if (sel) {
          const r = this.chamberDisplaySize * 0.45 + Math.sin(this.elapsed * 6) * 2.5;
          const color = sel.data.simplified ? getCoreColor(sel.data.core) : 3733247;
          this.selectionGraphics.lineStyle(3, color, 0.95);
          this.selectionGraphics.strokeCircle(sel.container.x, sel.container.y, r);
        }
      }
      this.tetherGraphics.clear();
      if (this.activeDragCrystalId !== null) {
        const dragged = this.crystals.get(this.activeDragCrystalId);
        if (dragged && dragged.isDragging) {
          const color = getCoreColor(dragged.data.core);
          this.tetherGraphics.lineStyle(3, color, 0.7);
          this.tetherGraphics.lineBetween(
            dragged.homeX,
            dragged.homeY,
            dragged.container.x,
            dragged.container.y
          );
        }
      }
      this.vignetteGraphics.clear();
      if (this.screen === "playing") {
        if (this.surgeActive) {
          const a = 0.25 + 0.25 * Math.abs(Math.sin(this.elapsed * 6));
          this.vignetteGraphics.lineStyle(8, 16731501, a);
          this.vignetteGraphics.strokeRect(4, 4, w - 8, h - 8);
        } else if (this.freezeRemaining > 0) {
          this.vignetteGraphics.lineStyle(6, 8246268, 0.55);
          this.vignetteGraphics.strokeRect(3, 3, w - 6, h - 6);
        } else if (this.shieldRemaining > 0) {
          this.vignetteGraphics.lineStyle(6, 16498468, 0.55);
          this.vignetteGraphics.strokeRect(3, 3, w - 6, h - 6);
        }
      }
    }
    getSnapshot() {
      const sel = this.selectedCrystalId !== null ? this.crystals.get(this.selectedCrystalId) ?? null : null;
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        wave: this.wave,
        combo: this.combo,
        stability: Math.round(this.stability),
        surgeProgress: Math.round(this.surgeProgress),
        surgeActive: this.surgeActive,
        stabilizedCount: this.stabilizedCount,
        energy: Math.round(this.energy),
        freezeRemaining: Math.round(this.freezeRemaining * 10) / 10,
        shieldRemaining: Math.round(this.shieldRemaining * 10) / 10,
        selectedCrystalId: sel ? sel.data.id : null,
        selectedLabel: sel ? formatRadical(sel.data.coeff, sel.data.radicand) : null,
        selectedSimplified: sel ? sel.data.simplified : false,
        activeCrystals: this.crystals.size,
        lives: Math.max(0, Math.ceil(this.stability / 25)),
        player: {
          stability: Math.round(this.stability),
          energy: Math.round(this.energy),
          wave: this.wave
        }
      };
    }
    getCrystalsList() {
      return Array.from(this.crystals.values()).map((e) => ({ ...e.data }));
    }
    emitSnapshot() {
      bus.emit("state-changed", this.getSnapshot());
    }
  };

  // src/ui.ts
  var UIController = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    statusBanner = document.getElementById("status-banner");
    hudScore = document.getElementById("hud-score");
    hudWave = document.getElementById("hud-wave");
    hudCombo = document.getElementById("hud-combo");
    hudStabilityPct = document.getElementById("hud-stability-pct");
    stabilityFill = document.getElementById("stability-fill");
    hudSurgePct = document.getElementById("hud-surge-pct");
    surgeFill = document.getElementById("surge-fill");
    selectedReadout = document.getElementById("selected-readout");
    factorRow = document.getElementById("factor-row");
    dragGhost = document.getElementById("factor-drag-ghost");
    dragGhostSq = this.dragGhost.querySelector(".ghost-sq");
    dragGhostRoot = this.dragGhost.querySelector(".ghost-root");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    btnMute = document.getElementById("btn-mute");
    titleBest = document.getElementById("title-best");
    goScore = document.getElementById("go-score");
    goWave = document.getElementById("go-wave");
    goStabilized = document.getElementById("go-stabilized");
    goBest = document.getElementById("go-best");
    btnPulse = document.getElementById("btn-pulse");
    btnFreeze = document.getElementById("btn-freeze");
    btnShield = document.getElementById("btn-shield");
    energyCells = Array.from(
      document.querySelectorAll(".energy-cell-fill")
    );
    bannerTimeout = null;
    lastScreen = "title";
    draggingSquare = null;
    dragStartX = 0;
    dragStartY = 0;
    didDragMove = false;
    constructor() {
      this.buildFactorButtons();
      this.bindControls();
      this.syncMuteIcon();
    }
    buildFactorButtons() {
      this.factorRow.innerHTML = "";
      for (const sq of PERFECT_SQUARES) {
        const root = Math.round(Math.sqrt(sq));
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "factor-btn";
        btn.dataset.square = String(sq);
        btn.innerHTML = `<span class="sq-num">${sq}</span><span class="sq-root">\u221A=${root}</span>`;
        btn.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          this.draggingSquare = sq;
          this.dragStartX = ev.clientX;
          this.dragStartY = ev.clientY;
          this.didDragMove = false;
          this.dragGhostSq.textContent = String(sq);
          this.dragGhostRoot.textContent = `\u221A=${root}`;
        });
        this.factorRow.appendChild(btn);
      }
      window.addEventListener("pointermove", (ev) => {
        if (this.draggingSquare === null) return;
        const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
        if (dist > 10) {
          this.didDragMove = true;
          this.dragGhost.classList.remove("hidden");
          this.dragGhost.style.left = `${ev.clientX}px`;
          this.dragGhost.style.top = `${ev.clientY}px`;
        }
      });
      window.addEventListener("pointerup", (ev) => {
        if (this.draggingSquare === null) return;
        const sq = this.draggingSquare;
        this.draggingSquare = null;
        this.dragGhost.classList.add("hidden");
        if (this.didDragMove) {
          bus.emit("apply-factor", { square: sq, screenX: ev.clientX, screenY: ev.clientY });
        } else {
          bus.emit("apply-factor", { square: sq });
        }
      });
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        bus.emit("start-shift");
      });
      this.btnRestart.addEventListener("click", () => {
        bus.emit("restart-shift");
      });
      this.btnMute.addEventListener("click", () => {
        void sound.initOnGesture();
        sound.toggleMute();
        this.syncMuteIcon();
      });
      const abilityButtons = [
        [this.btnPulse, "pulse"],
        [this.btnFreeze, "freeze"],
        [this.btnShield, "shield"]
      ];
      for (const [btn, id] of abilityButtons) {
        btn.addEventListener("click", () => {
          bus.emit("trigger-ability", id);
        });
      }
      window.addEventListener("keydown", (ev) => {
        if (ev.repeat) return;
        const key = ev.key.toLowerCase();
        if (this.lastScreen === "title" && (key === "enter" || key === " ")) {
          ev.preventDefault();
          bus.emit("start-shift");
          return;
        }
        if (this.lastScreen === "gameover" && (key === "enter" || key === " " || key === "r")) {
          ev.preventDefault();
          bus.emit("restart-shift");
          return;
        }
        if (this.lastScreen !== "playing") return;
        if (key === "m") {
          sound.toggleMute();
          this.syncMuteIcon();
          return;
        }
        if (key === "q") {
          bus.emit("trigger-ability", "pulse");
          return;
        }
        if (key === "w") {
          bus.emit("trigger-ability", "freeze");
          return;
        }
        if (key === "e") {
          bus.emit("trigger-ability", "shield");
          return;
        }
        const num = Number(key);
        if (Number.isInteger(num) && num >= 2 && num <= 9) {
          bus.emit("apply-factor", { square: num * num });
        }
      });
      bus.on("state-changed", (snap) => this.renderState(snap));
      bus.on("banner-message", (payload) => this.showBanner(payload.text, payload.tone, payload.durationMs));
    }
    syncMuteIcon() {
      const muted = sound.isMuted();
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.setAttribute("aria-pressed", String(muted));
    }
    showBanner(text, tone, durationMs = 2600) {
      this.statusBanner.textContent = text;
      this.statusBanner.className = "";
      if (tone !== "info") {
        this.statusBanner.classList.add(tone);
      }
      this.statusBanner.classList.remove("hidden");
      if (this.bannerTimeout !== null) {
        window.clearTimeout(this.bannerTimeout);
      }
      this.bannerTimeout = window.setTimeout(() => {
        this.statusBanner.classList.add("hidden");
        this.bannerTimeout = null;
      }, durationMs);
    }
    renderState(snap) {
      this.lastScreen = snap.screen;
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", snap.screen !== "gameover");
      this.hudTop.classList.toggle("hidden", snap.screen !== "playing");
      this.hudBottom.classList.toggle("hidden", snap.screen !== "playing");
      if (snap.bestScore > 0) {
        this.titleBest.textContent = `Best Shift: ${snap.bestScore.toLocaleString()}`;
        this.titleBest.classList.remove("hidden");
      }
      if (snap.screen === "gameover") {
        this.goScore.textContent = snap.score.toLocaleString();
        this.goWave.textContent = String(snap.wave);
        this.goStabilized.textContent = String(snap.stabilizedCount);
        this.goBest.textContent = `Best Shift: ${snap.bestScore.toLocaleString()}`;
        this.statusBanner.classList.add("hidden");
        return;
      }
      if (snap.screen !== "playing") return;
      this.hudScore.textContent = snap.score.toLocaleString();
      this.hudWave.textContent = String(snap.wave);
      this.hudCombo.textContent = `x${snap.combo}`;
      this.hudStabilityPct.textContent = `${snap.stability}%`;
      this.stabilityFill.style.width = `${snap.stability}%`;
      this.stabilityFill.classList.toggle("warn", snap.stability <= 55 && snap.stability > 28);
      this.stabilityFill.classList.toggle("critical", snap.stability <= 28);
      this.hudStabilityPct.style.color = snap.stability <= 28 ? "#ff4d6d" : snap.stability <= 55 ? "#fbbf24" : "#34f5a8";
      this.hudSurgePct.textContent = snap.surgeActive ? "SURGE!" : `${snap.surgeProgress}%`;
      this.surgeFill.style.width = `${snap.surgeActive ? 100 : snap.surgeProgress}%`;
      if (snap.selectedLabel) {
        if (snap.selectedSimplified) {
          this.selectedReadout.textContent = `${snap.selectedLabel} ready \u2014 drag or tap a matching core`;
          this.selectedReadout.style.color = "#34f5a8";
        } else {
          this.selectedReadout.textContent = `Factoring ${snap.selectedLabel} \u2014 tap or drag a square`;
          this.selectedReadout.style.color = "#38f6ff";
        }
      } else {
        this.selectedReadout.textContent = "Tap or drag a square onto any violet crystal";
        this.selectedReadout.style.color = "#94a9c4";
      }
      for (let i = 0; i < this.energyCells.length; i++) {
        const cellFill = Math.max(0, Math.min(100, snap.energy - i * 100));
        this.energyCells[i].style.width = `${cellFill}%`;
      }
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      const hasCharge = snap.energy >= 100;
      this.btnPulse.disabled = !hasCharge || snap.activeCrystals === 0;
      this.btnPulse.classList.toggle("ready", hasCharge && snap.activeCrystals > 0);
      const pulseKey = this.btnPulse.querySelector(".ability-key");
      pulseKey.textContent = isTouch ? "Clear" : "[Q] Clear";
      this.btnFreeze.disabled = !hasCharge;
      this.btnFreeze.classList.toggle("ready", hasCharge);
      this.btnFreeze.classList.toggle("active", snap.freezeRemaining > 0);
      const freezeKey = this.btnFreeze.querySelector(".ability-key");
      freezeKey.textContent = snap.freezeRemaining > 0 ? `${Math.ceil(snap.freezeRemaining)}s` : isTouch ? "10s" : "[W] 10s";
      this.btnShield.disabled = !hasCharge;
      this.btnShield.classList.toggle("ready", hasCharge);
      this.btnShield.classList.toggle("active", snap.shieldRemaining > 0);
      const shieldKey = this.btnShield.querySelector(".ability-key");
      shieldKey.textContent = snap.shieldRemaining > 0 ? `${Math.ceil(snap.shieldRemaining)}s` : isTouch ? "12s" : "[E] 12s";
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "radical_root_refinery_high_score";
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new UIController();
    const scene = new RefineryScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#070b12",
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
    const handle = {
      get state() {
        return scene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.scene?.pause();
      },
      resume() {
        scene.scene?.resume();
      },
      startGame() {
        scene.startNewShift();
      },
      restartGame() {
        scene.startNewShift();
      },
      applyFactor(square, crystalId) {
        return scene.applyFactorToCrystal(square, crystalId);
      },
      triggerAbility(ability) {
        return scene.triggerAbility(ability);
      },
      getCrystals() {
        return scene.getCrystalsList();
      }
    };
    window.game = handle;
    const savedBest = await loadState(HIGH_SCORE_KEY, 0);
    const validBest = Number.isFinite(savedBest) ? Math.max(0, Math.floor(savedBest)) : 0;
    scene.setInitialBestScore(validBest, (newBest) => {
      void saveState(HIGH_SCORE_KEY, newBest);
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUI0cmlXcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVmaW5lcnlTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9ldmVudHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL21hdGgudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUmVmaW5lcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1JlZmluZXJ5U2NlbmUnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7IEFiaWxpdHlJZCwgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdyYWRpY2FsX3Jvb3RfcmVmaW5lcnlfaGlnaF9zY29yZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIG9mZmxpbmUgQ2hha3JhIFBldGNoIEBmb250LWZhY2UgdG8gZmluaXNoIGxvYWRpbmcgYmVmb3JlIGRyYXdpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQ29udGludWUgd2l0aCBmYWxsYmFjayBpZiBmb250cyBBUEkgZmFpbHNcbiAgICB9XG4gIH1cblxuICBuZXcgVUlDb250cm9sbGVyKCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgUmVmaW5lcnlTY2VuZSgpO1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBiMTInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIGZvciBhdXRvbWF0ZWQgdmVyaWZpY2F0aW9uICYgZGVidWdnaW5nXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zY2VuZT8ucGF1c2UoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnNjZW5lPy5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICB9LFxuICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0sXG4gICAgYXBwbHlGYWN0b3Ioc3F1YXJlOiBudW1iZXIsIGNyeXN0YWxJZD86IG51bWJlcikge1xuICAgICAgcmV0dXJuIHNjZW5lLmFwcGx5RmFjdG9yVG9DcnlzdGFsKHNxdWFyZSwgY3J5c3RhbElkKTtcbiAgICB9LFxuICAgIHRyaWdnZXJBYmlsaXR5KGFiaWxpdHk6IEFiaWxpdHlJZCkge1xuICAgICAgcmV0dXJuIHNjZW5lLnRyaWdnZXJBYmlsaXR5KGFiaWxpdHkpO1xuICAgIH0sXG4gICAgZ2V0Q3J5c3RhbHMoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0Q3J5c3RhbHNMaXN0KCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICAvLyBMb2FkIGxpZmV0aW1lIGJlc3Qgc2NvcmUgZnJvbSBQaWxsb3dmb3J0IHN0b3JhZ2VcbiAgY29uc3Qgc2F2ZWRCZXN0ID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApO1xuICBjb25zdCB2YWxpZEJlc3QgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRCZXN0KSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2F2ZWRCZXN0KSkgOiAwO1xuICBzY2VuZS5zZXRJbml0aWFsQmVzdFNjb3JlKHZhbGlkQmVzdCwgKG5ld0Jlc3QpID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgbmV3QmVzdCk7XG4gIH0pO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBidXMgfSBmcm9tICcuLi9ldmVudHMnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBhbmFseXplUmFkaWNhbCxcbiAgYXBwbHlTcXVhcmVGYWN0b3IsXG4gIGZvcm1hdFJhZGljYWwsXG4gIGdlbmVyYXRlQ3J5c3RhbFNwZWMsXG4gIGdldENvcmVDb2xvcixcbiAgZ2V0Q29yZUhleCxcbn0gZnJvbSAnLi4vbWF0aCc7XG5pbXBvcnQgdHlwZSB7IEFiaWxpdHlJZCwgQ3J5c3RhbERhdGEsIEdhbWVTY3JlZW4sIEdhbWVTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIENoYW1iZXJWaXN1YWwge1xuICBpbmRleDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNvY2tldDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGNyeXN0YWxJZDogbnVtYmVyIHwgbnVsbDtcbn1cblxuaW50ZXJmYWNlIENyeXN0YWxFbnRpdHkge1xuICBkYXRhOiBDcnlzdGFsRGF0YTtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBoYWxvOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYWRnZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGlzRHJhZ2dpbmc6IGJvb2xlYW47XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIHB1bHNlUGhhc2U6IG51bWJlcjtcbn1cblxuY29uc3QgQ0hBTUJFUl9DT1VOVCA9IDg7XG5jb25zdCBNQVhfRU5FUkdZID0gMzAwOyAvLyAzIGZ1bGwgY2hhcmdlcyBvZiAxMDBcbmNvbnN0IEVORVJHWV9DT1NUID0gMTAwO1xuXG5leHBvcnQgY2xhc3MgUmVmaW5lcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmlnbmV0dGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0ZXRoZXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZWxlY3Rpb25HcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaGFtYmVyczogQ2hhbWJlclZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgY3J5c3RhbHM6IE1hcDxudW1iZXIsIENyeXN0YWxFbnRpdHk+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGFtYmllbnRNb3RlczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdng6IG51bWJlcjsgdnk6IG51bWJlcjsgcjogbnVtYmVyOyBhOiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgbW90ZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSB3YXZlID0gMTtcbiAgcHJpdmF0ZSBjb21ibyA9IDE7XG4gIHByaXZhdGUgY29tYm9UaW1lciA9IDA7XG4gIHByaXZhdGUgc3RhYmlsaXR5ID0gMTAwO1xuICBwcml2YXRlIHN1cmdlUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHN1cmdlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc3VyZ2VSZW1haW5pbmdEcm9wcyA9IDA7XG4gIHByaXZhdGUgc3VyZ2VEcm9wVGltZXIgPSAwO1xuICBwcml2YXRlIHN0YWJpbGl6ZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgZW5lcmd5ID0gMTAwOyAvLyBTdGFydCB3aXRoIDEgcmVhZHkgY2hhcmdlXG4gIHByaXZhdGUgZnJlZXplUmVtYWluaW5nID0gMDtcbiAgcHJpdmF0ZSBzaGllbGRSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIG5leHRDcnlzdGFsSWQgPSAxO1xuICBwcml2YXRlIHNlbGVjdGVkQ3J5c3RhbElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVEcmFnQ3J5c3RhbElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjaGFtYmVyRGlzcGxheVNpemUgPSAxMTA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgb25CZXN0U2NvcmVDaGFuZ2VkPzogKGJlc3Q6IG51bWJlcikgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1JlZmluZXJ5U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldEluaXRpYWxCZXN0U2NvcmUoYmVzdDogbnVtYmVyLCBjYjogKG5ld0Jlc3Q6IG51bWJlcikgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihiZXN0KSk7XG4gICAgdGhpcy5vbkJlc3RTY29yZUNoYW5nZWQgPSBjYjtcbiAgICBpZiAodGhpcy5zY2VuZSAmJiB0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZWZpbmVyeV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvcmVmaW5lcnlfbGFiX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGV4X2NoYW1iZXInLCAnYXNzZXRzL3Nwcml0ZXMvaGV4X2NoYW1iZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcnlzdGFsX3JhdycsICdhc3NldHMvc3ByaXRlcy9jcnlzdGFsX3Jhdy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyeXN0YWxfcHVyZScsICdhc3NldHMvc3ByaXRlcy9jcnlzdGFsX3B1cmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcnlzdGFsX2dvbGQnLCAnYXNzZXRzL3Nwcml0ZXMvY3J5c3RhbF9nb2xkLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBzdGF0ZSBjbGVhbmx5IGZvciBzaW5nbGV0b24gc2NlbmUgcmVzdGFydHNcbiAgICB0aGlzLmNoYW1iZXJzID0gW107XG4gICAgdGhpcy5jcnlzdGFscy5jbGVhcigpO1xuICAgIHRoaXMuc2VsZWN0ZWRDcnlzdGFsSWQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlRHJhZ0NyeXN0YWxJZCA9IG51bGw7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcblxuICAgIC8vIENyZWF0ZSB0aW55IGNyaXNwIGdsb3cgcGFydGljbGUgdGV4dHVyZSBvbmNlXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmsnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoOCwgOCwgOCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnc3BhcmsnLCAxNiwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZVxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmVmaW5lcnlfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgb3ZlcmxheSArIGFtYmllbnQgbW90ZXMgbGF5ZXJcbiAgICB0aGlzLm1vdGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5hbWJpZW50TW90ZXMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAyOCB9LCAoKSA9PiAoe1xuICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMuc2NhbGUud2lkdGgsXG4gICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS5oZWlnaHQsXG4gICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICB2eTogLTYgLSBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICByOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgYTogMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPCAwLjYgPyAweDM4ZjZmZiA6IDB4YzA4NGZjLFxuICAgIH0pKTtcblxuICAgIC8vIENyZWF0ZSA4IGhleGFnb25hbCBjaGFtYmVyc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ0hBTUJFUl9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCBzb2NrZXQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaGV4X2NoYW1iZXInKS5zZXREZXB0aCg0KTtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgICAgdGhpcy5jaGFtYmVycy5wdXNoKHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIHJhZGl1czogNTAsXG4gICAgICAgIHNvY2tldCxcbiAgICAgICAgcmluZyxcbiAgICAgICAgY3J5c3RhbElkOiBudWxsLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0aW9uIHJldGljbGUgJiBkcmFnIHRldGhlciBncmFwaGljc1xuICAgIHRoaXMuc2VsZWN0aW9uR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuICAgIHRoaXMudGV0aGVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLnZpZ25ldHRlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI1KTtcblxuICAgIC8vIFBvaW50ZXIgZHJhZyBoYW5kbGVycyBmb3IgY3J5c3RhbHNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwLCB0aGlzKTtcblxuICAgIC8vIExheW91dCBpbml0aWFsIHZpZXdwb3J0IGFuZCBzdWJzY3JpYmUgdG8gcmVzaXplXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIC8vIEV2ZW50IGJ1cyBiaW5kaW5nc1xuICAgIGJ1cy5vbignc3RhcnQtc2hpZnQnLCB0aGlzLmhhbmRsZVN0YXJ0U2hpZnQsIHRoaXMpO1xuICAgIGJ1cy5vbigncmVzdGFydC1zaGlmdCcsIHRoaXMuaGFuZGxlU3RhcnRTaGlmdCwgdGhpcyk7XG4gICAgYnVzLm9uKCdhcHBseS1mYWN0b3InLCB0aGlzLmhhbmRsZUFwcGx5RmFjdG9yRXZlbnQsIHRoaXMpO1xuICAgIGJ1cy5vbigndHJpZ2dlci1hYmlsaXR5JywgdGhpcy5oYW5kbGVUcmlnZ2VyQWJpbGl0eUV2ZW50LCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwLCB0aGlzKTtcbiAgICAgIGJ1cy5vZmYoJ3N0YXJ0LXNoaWZ0JywgdGhpcy5oYW5kbGVTdGFydFNoaWZ0LCB0aGlzKTtcbiAgICAgIGJ1cy5vZmYoJ3Jlc3RhcnQtc2hpZnQnLCB0aGlzLmhhbmRsZVN0YXJ0U2hpZnQsIHRoaXMpO1xuICAgICAgYnVzLm9mZignYXBwbHktZmFjdG9yJywgdGhpcy5oYW5kbGVBcHBseUZhY3RvckV2ZW50LCB0aGlzKTtcbiAgICAgIGJ1cy5vZmYoJ3RyaWdnZXItYWJpbGl0eScsIHRoaXMuaGFuZGxlVHJpZ2dlckFiaWxpdHlFdmVudCwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3B1bGF0ZSBkZWNvcmF0aXZlIHByZXZpZXcgY3J5c3RhbHMgb24gVGl0bGUgc2NyZWVuXG4gICAgdGhpcy5zZXR1cFRpdGxlRGVtbygpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmcpIHJldHVybjtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgod2lkdGggLyB0aGlzLmJnLndpZHRoLCBoZWlnaHQgLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHRvcCAmIGJvdHRvbSB6b25lcyBmb3IgSFVEICsgRXh0cmFjdG9yIERvY2tcbiAgICBjb25zdCBpc0NvbXBhY3QgPSBoZWlnaHQgPD0gNDYwIHx8IHdpZHRoIDw9IDkwMDtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNDb21wYWN0ID8gNTYgOiA3NDtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaXNDb21wYWN0ID8gOTYgOiAxMTQ7XG4gICAgY29uc3Qgc2lkZVNhZmUgPSBpc0NvbXBhY3QgPyAyOCA6IDQ4O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3aWR0aCAtIHNpZGVTYWZlICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoZWlnaHQgLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG5cbiAgICAvLyAyIHN0YWdnZXJlZCByb3dzIG9mIDQgY2hhbWJlcnMgKGhvbmV5Y29tYiBsYXlvdXQpXG4gICAgY29uc3QgY29scyA9IDQ7XG4gICAgY29uc3QgbWF4Q2VsbFcgPSBhdmFpbFcgLyAoY29scyArIDAuNDUpO1xuICAgIGNvbnN0IG1heENlbGxIID0gYXZhaWxIIC8gMi4xNTtcbiAgICBjb25zdCBjZWxsU2l6ZSA9IE1hdGgubWF4KDY2LCBNYXRoLm1pbigxNDgsIE1hdGgubWluKG1heENlbGxXLCBtYXhDZWxsSCkpKTtcbiAgICB0aGlzLmNoYW1iZXJEaXNwbGF5U2l6ZSA9IGNlbGxTaXplO1xuXG4gICAgY29uc3Qgc3BhY2luZ1ggPSBjZWxsU2l6ZSAqIDEuMTg7XG4gICAgY29uc3Qgc3BhY2luZ1kgPSBjZWxsU2l6ZSAqIDEuMDI7XG4gICAgY29uc3Qgc3RhZ2dlclggPSBzcGFjaW5nWCAqIDAuMjQ7XG5cbiAgICBjb25zdCBjZW50ZXJYID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGNlbnRlclkgPSB0b3BTYWZlICsgYXZhaWxIIC8gMjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jaGFtYmVycy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpIC8gY29scyk7XG4gICAgICBjb25zdCBjb2wgPSBpICUgY29scztcbiAgICAgIGNvbnN0IHJvd09mZnNldCA9IHJvdyA9PT0gMCA/IC1zdGFnZ2VyWCA6IHN0YWdnZXJYO1xuICAgICAgY29uc3QgY3ggPSBjZW50ZXJYICsgKGNvbCAtIDEuNSkgKiBzcGFjaW5nWCArIHJvd09mZnNldDtcbiAgICAgIGNvbnN0IGN5ID0gY2VudGVyWSArIChyb3cgPT09IDAgPyAtc3BhY2luZ1kgKiAwLjUgOiBzcGFjaW5nWSAqIDAuNSk7XG5cbiAgICAgIGNvbnN0IGNoID0gdGhpcy5jaGFtYmVyc1tpXTtcbiAgICAgIGNoLnggPSBjeDtcbiAgICAgIGNoLnkgPSBjeTtcbiAgICAgIGNoLnJhZGl1cyA9IGNlbGxTaXplICogMC40ODtcbiAgICAgIGNoLnNvY2tldC5zZXRQb3NpdGlvbihjeCwgY3kpLnNldERpc3BsYXlTaXplKGNlbGxTaXplLCBjZWxsU2l6ZSk7XG4gICAgfVxuXG4gICAgLy8gUmVwb3NpdGlvbiBhY3RpdmUgY3J5c3RhbHMgdG8gbWF0Y2ggcmVzaXplZCBjaGFtYmVyc1xuICAgIGZvciAoY29uc3QgZW50aXR5IG9mIHRoaXMuY3J5c3RhbHMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGNoID0gdGhpcy5jaGFtYmVyc1tlbnRpdHkuZGF0YS5jaGFtYmVySW5kZXhdO1xuICAgICAgaWYgKCFjaCkgY29udGludWU7XG4gICAgICBlbnRpdHkuaG9tZVggPSBjaC54O1xuICAgICAgZW50aXR5LmhvbWVZID0gY2gueTtcbiAgICAgIGlmICghZW50aXR5LmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgZW50aXR5LmNvbnRhaW5lci5zZXRQb3NpdGlvbihjaC54LCBjaC55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlQ3J5c3RhbFZpc3VhbFNpemUoZW50aXR5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNyeXN0YWxWaXN1YWxTaXplKGVudGl0eTogQ3J5c3RhbEVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IHNwcml0ZVNpemUgPSB0aGlzLmNoYW1iZXJEaXNwbGF5U2l6ZSAqIDAuNzI7XG4gICAgZW50aXR5LnNwcml0ZS5zZXREaXNwbGF5U2l6ZShzcHJpdGVTaXplLCBzcHJpdGVTaXplKTtcbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDE0LCBNYXRoLm1pbigyNCwgTWF0aC5yb3VuZCh0aGlzLmNoYW1iZXJEaXNwbGF5U2l6ZSAqIDAuMjEpKSk7XG4gICAgZW50aXR5LmJhZGdlVGV4dC5zZXRGb250U2l6ZShmb250U2l6ZSk7XG4gICAgdGhpcy5yZWRyYXdDcnlzdGFsQmFkZ2UoZW50aXR5KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3Q3J5c3RhbEJhZGdlKGVudGl0eTogQ3J5c3RhbEVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IHsgY29lZmYsIHJhZGljYW5kLCBzaW1wbGlmaWVkLCBjb3JlIH0gPSBlbnRpdHkuZGF0YTtcbiAgICBjb25zdCBsYWJlbCA9IGZvcm1hdFJhZGljYWwoY29lZmYsIHJhZGljYW5kKTtcbiAgICBlbnRpdHkuYmFkZ2VUZXh0LnNldFRleHQobGFiZWwpO1xuXG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDgsIE1hdGgucm91bmQodGhpcy5jaGFtYmVyRGlzcGxheVNpemUgKiAwLjEpKTtcbiAgICBjb25zdCBwYWRZID0gNDtcbiAgICBjb25zdCBidyA9IE1hdGgubWF4KDQ0LCBlbnRpdHkuYmFkZ2VUZXh0LndpZHRoICsgcGFkWCAqIDIpO1xuICAgIGNvbnN0IGJoID0gZW50aXR5LmJhZGdlVGV4dC5oZWlnaHQgKyBwYWRZICogMjtcbiAgICBjb25zdCBvZmZzZXRZID0gdGhpcy5jaGFtYmVyRGlzcGxheVNpemUgKiAwLjIyO1xuXG4gICAgZW50aXR5LmJhZGdlVGV4dC5zZXRQb3NpdGlvbigwLCBvZmZzZXRZKTtcbiAgICBlbnRpdHkuYmFkZ2VCZy5jbGVhcigpO1xuICAgIGVudGl0eS5iYWRnZUJnLmZpbGxTdHlsZSgweDA2MGIxNCwgMC45Mik7XG4gICAgZW50aXR5LmJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIG9mZnNldFkgLSBiaCAvIDIsIGJ3LCBiaCwgOCk7XG5cbiAgICBjb25zdCBib3JkZXJDb2xvciA9IHNpbXBsaWZpZWQgPyBnZXRDb3JlQ29sb3IoY29yZSkgOiAweGMwODRmYztcbiAgICBlbnRpdHkuYmFkZ2VCZy5saW5lU3R5bGUoMiwgYm9yZGVyQ29sb3IsIDAuOTUpO1xuICAgIGVudGl0eS5iYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIG9mZnNldFkgLSBiaCAvIDIsIGJ3LCBiaCwgOCk7XG5cbiAgICBlbnRpdHkuYmFkZ2VUZXh0LnNldENvbG9yKHNpbXBsaWZpZWQgPyBnZXRDb3JlSGV4KGNvcmUpIDogJyNmNWQwZmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBUaXRsZURlbW8oKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckFsbENyeXN0YWxzKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIC8vIFNob3cgMyBhbWJpZW50IGRlbW8gY3J5c3RhbHMgaW4gdGhlIGJhY2tncm91bmQgb24gdGhlIHRpdGxlIHNjcmVlblxuICAgIHRoaXMuc3Bhd25DcnlzdGFsSW5DaGFtYmVyKDEsIDEsIDcyKTtcbiAgICB0aGlzLnNwYXduQ3J5c3RhbEluQ2hhbWJlcigyLCA2LCAyKTtcbiAgICB0aGlzLnNwYXduQ3J5c3RhbEluQ2hhbWJlcig1LCAxLCA0OCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsQ3J5c3RhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBlbnRpdHkgb2YgdGhpcy5jcnlzdGFscy52YWx1ZXMoKSkge1xuICAgICAgZW50aXR5LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY3J5c3RhbHMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGNoIG9mIHRoaXMuY2hhbWJlcnMpIHtcbiAgICAgIGNoLmNyeXN0YWxJZCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuc2VsZWN0ZWRDcnlzdGFsSWQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlRHJhZ0NyeXN0YWxJZCA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQWxsQ3J5c3RhbHMoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLndhdmUgPSAxO1xuICAgIHRoaXMuY29tYm8gPSAxO1xuICAgIHRoaXMuY29tYm9UaW1lciA9IDA7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSAxMDA7XG4gICAgdGhpcy5zdXJnZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLnN1cmdlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdXJnZVJlbWFpbmluZ0Ryb3BzID0gMDtcbiAgICB0aGlzLnN1cmdlRHJvcFRpbWVyID0gMDtcbiAgICB0aGlzLnN0YWJpbGl6ZWRDb3VudCA9IDA7XG4gICAgdGhpcy5lbmVyZ3kgPSAxMDA7IC8vIFN0YXJ0IHdpdGggMSByZWFkeSBwb3dlci11cCBjaGFyZ2VcbiAgICB0aGlzLmZyZWV6ZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zaGllbGRSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDMuODtcblxuICAgIC8vIFNlZWQgYW4gaW52aXRpbmcgb3BlbmluZyBib2FyZCB3aXRoIGEgZ3VhcmFudGVlZCBcdTIyMUEyIHBhaXIgKyBvbmUgXHUyMjFBMyBjcnlzdGFsXG4gICAgY29uc3QgYzEgPSB0aGlzLnNwYXduQ3J5c3RhbEluQ2hhbWJlcigxLCAxLCA3Mik7XG4gICAgdGhpcy5zcGF3bkNyeXN0YWxJbkNoYW1iZXIoMiwgMSwgMTgpO1xuICAgIHRoaXMuc3Bhd25DcnlzdGFsSW5DaGFtYmVyKDUsIDEsIDI3KTtcbiAgICBpZiAoYzEpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDcnlzdGFsSWQgPSBjMS5kYXRhLmlkO1xuICAgIH1cblxuICAgIGJ1cy5lbWl0KCdiYW5uZXItbWVzc2FnZScsIHtcbiAgICAgIHRleHQ6ICdTaGlmdCBBY3RpdmUgXHUyMDE0IEZhY3RvciBwZXJmZWN0IHNxdWFyZXMgJiBtZXJnZSBtYXRjaGluZyBjb3JlcyEnLFxuICAgICAgdG9uZTogJ2luZm8nLFxuICAgICAgZHVyYXRpb25NczogMzIwMCxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTdGFydFNoaWZ0KCk6IHZvaWQge1xuICAgIHZvaWQgc291bmQuaW5pdE9uR2VzdHVyZSgpO1xuICAgIHNvdW5kLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNyeXN0YWxJbkNoYW1iZXIoXG4gICAgY2hhbWJlckluZGV4OiBudW1iZXIsXG4gICAgY29lZmY6IG51bWJlcixcbiAgICByYWRpY2FuZDogbnVtYmVyLFxuICApOiBDcnlzdGFsRW50aXR5IHwgbnVsbCB7XG4gICAgY29uc3QgY2ggPSB0aGlzLmNoYW1iZXJzW2NoYW1iZXJJbmRleF07XG4gICAgaWYgKCFjaCB8fCBjaC5jcnlzdGFsSWQgIT09IG51bGwpIHJldHVybiBudWxsO1xuXG4gICAgY29uc3QgaW5mbyA9IGFuYWx5emVSYWRpY2FsKGNvZWZmLCByYWRpY2FuZCk7XG4gICAgY29uc3QgaWQgPSB0aGlzLm5leHRDcnlzdGFsSWQrKztcbiAgICBjb25zdCBkYXRhOiBDcnlzdGFsRGF0YSA9IHtcbiAgICAgIGlkLFxuICAgICAgY2hhbWJlckluZGV4LFxuICAgICAgY29lZmYsXG4gICAgICByYWRpY2FuZCxcbiAgICAgIGNvcmU6IGluZm8uY29yZSxcbiAgICAgIGxhcmdlc3RTcXVhcmU6IGluZm8ubGFyZ2VzdFNxdWFyZSxcbiAgICAgIHNpbXBsaWZpZWQ6IGluZm8uaXNTaW1wbGlmaWVkLFxuICAgICAgdW5zdGFibGVBZ2U6IDAsXG4gICAgfTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihjaC54LCBjaC55KS5zZXREZXB0aCgxMik7XG4gICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgdGV4S2V5ID0gZGF0YS5zaW1wbGlmaWVkID8gJ2NyeXN0YWxfcHVyZScgOiAnY3J5c3RhbF9yYXcnO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC00LCB0ZXhLZXkpO1xuICAgIGNvbnN0IGJhZGdlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBmb3JtYXRSYWRpY2FsKGNvZWZmLCByYWRpY2FuZCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNWQwZmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbaGFsbywgc3ByaXRlLCBiYWRnZUJnLCBiYWRnZVRleHRdKTtcblxuICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDQwLCB0aGlzLmNoYW1iZXJEaXNwbGF5U2l6ZSAqIDAuNDgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5DaXJjbGUoMCwgMCwgaGl0UmFkaXVzKSxcbiAgICAgIFBoYXNlci5HZW9tLkNpcmNsZS5Db250YWlucyxcbiAgICApO1xuXG4gICAgY29uc3QgZW50aXR5OiBDcnlzdGFsRW50aXR5ID0ge1xuICAgICAgZGF0YSxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGhhbG8sXG4gICAgICBzcHJpdGUsXG4gICAgICBiYWRnZUJnLFxuICAgICAgYmFkZ2VUZXh0LFxuICAgICAgaXNEcmFnZ2luZzogZmFsc2UsXG4gICAgICBob21lWDogY2gueCxcbiAgICAgIGhvbWVZOiBjaC55LFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH07XG5cbiAgICB0aGlzLnVwZGF0ZUNyeXN0YWxWaXN1YWxTaXplKGVudGl0eSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdm9pZCBzb3VuZC5pbml0T25HZXN0dXJlKCk7XG4gICAgICB0aGlzLm9uQ3J5c3RhbFBvaW50ZXJEb3duKGVudGl0eSwgcG9pbnRlcik7XG4gICAgfSk7XG5cbiAgICAvLyBQb3AtaW4gc3Bhd24gdHdlZW5cbiAgICBjb250YWluZXIuc2V0U2NhbGUoMC4yKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgY2guY3J5c3RhbElkID0gaWQ7XG4gICAgdGhpcy5jcnlzdGFscy5zZXQoaWQsIGVudGl0eSk7XG4gICAgcmV0dXJuIGVudGl0eTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SYW5kb21DcnlzdGFsKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGVtcHR5SW5kaWNlcyA9IHRoaXMuY2hhbWJlcnNcbiAgICAgIC5maWx0ZXIoKGMpID0+IGMuY3J5c3RhbElkID09PSBudWxsKVxuICAgICAgLm1hcCgoYykgPT4gYy5pbmRleCk7XG5cbiAgICBpZiAoZW1wdHlJbmRpY2VzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gQ2hhbWJlciBvdmVyZmxvdyBkYW1hZ2VzIHN0YWJpbGl0eVxuICAgICAgdGhpcy5hcHBseVN0YWJpbGl0eURlbHRhKC04KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDUpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGV4aXN0aW5nQ29yZXMgPSBBcnJheS5mcm9tKHRoaXMuY3J5c3RhbHMudmFsdWVzKCkpLm1hcCgoZSkgPT4gZS5kYXRhLmNvcmUpO1xuICAgIGNvbnN0IHNwZWMgPSBnZW5lcmF0ZUNyeXN0YWxTcGVjKHRoaXMud2F2ZSwgZXhpc3RpbmdDb3Jlcyk7XG4gICAgY29uc3QgaWR4ID0gZW1wdHlJbmRpY2VzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGVtcHR5SW5kaWNlcy5sZW5ndGgpXTtcbiAgICBjb25zdCBzcGF3bmVkID0gdGhpcy5zcGF3bkNyeXN0YWxJbkNoYW1iZXIoaWR4LCBzcGVjLmNvZWZmLCBzcGVjLnJhZGljYW5kKTtcbiAgICBpZiAoc3Bhd25lZCAmJiB0aGlzLnNlbGVjdGVkQ3J5c3RhbElkID09PSBudWxsICYmICFzcGF3bmVkLmRhdGEuc2ltcGxpZmllZCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENyeXN0YWxJZCA9IHNwYXduZWQuZGF0YS5pZDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICByZXR1cm4gQm9vbGVhbihzcGF3bmVkKTtcbiAgfVxuXG4gIHByaXZhdGUgb25DcnlzdGFsUG9pbnRlckRvd24oZW50aXR5OiBDcnlzdGFsRW50aXR5LCBfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2U2VsZWN0ZWQgPVxuICAgICAgdGhpcy5zZWxlY3RlZENyeXN0YWxJZCAhPT0gbnVsbCA/IHRoaXMuY3J5c3RhbHMuZ2V0KHRoaXMuc2VsZWN0ZWRDcnlzdGFsSWQpID8/IG51bGwgOiBudWxsO1xuXG4gICAgLy8gVGFwLXRvLW1lcmdlOiBpZiBhIGRpZmZlcmVudCBzaW1wbGlmaWVkIGNyeXN0YWwgd2FzIGFscmVhZHkgc2VsZWN0ZWQgYW5kIHVzZXIgdGFwcyBhbm90aGVyIHNpbXBsaWZpZWQgY3J5c3RhbFxuICAgIGlmIChcbiAgICAgIHByZXZTZWxlY3RlZCAmJlxuICAgICAgcHJldlNlbGVjdGVkLmRhdGEuaWQgIT09IGVudGl0eS5kYXRhLmlkICYmXG4gICAgICBwcmV2U2VsZWN0ZWQuZGF0YS5zaW1wbGlmaWVkICYmXG4gICAgICBlbnRpdHkuZGF0YS5zaW1wbGlmaWVkXG4gICAgKSB7XG4gICAgICB0aGlzLmF0dGVtcHRNZXJnZShwcmV2U2VsZWN0ZWQsIGVudGl0eSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZENyeXN0YWxJZCA9IGVudGl0eS5kYXRhLmlkO1xuICAgIHNvdW5kLnBsYXlTZngoJ3NlbGVjdCcpO1xuXG4gICAgLy8gQWxsb3cgZHJhZ2dpbmcgc2ltcGxpZmllZCBjcnlzdGFscyBkaXJlY3RseSBvbnRvIG90aGVyIGNyeXN0YWxzXG4gICAgaWYgKGVudGl0eS5kYXRhLnNpbXBsaWZpZWQpIHtcbiAgICAgIGVudGl0eS5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYWN0aXZlRHJhZ0NyeXN0YWxJZCA9IGVudGl0eS5kYXRhLmlkO1xuICAgICAgZW50aXR5LmNvbnRhaW5lci5zZXREZXB0aCgyMik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBlbnRpdHkuY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEuMTIsXG4gICAgICAgIHNjYWxlWTogMS4xMixcbiAgICAgICAgZHVyYXRpb246IDEwMCxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdWJ0bGUgc2VsZWN0aW9uIGJvdW5jZSBmb3IgcmF3IGNyeXN0YWxzXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBlbnRpdHkuY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEuMDgsXG4gICAgICAgIHNjYWxlWTogMS4wOCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlRHJhZ0NyeXN0YWxJZCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IGVudGl0eSA9IHRoaXMuY3J5c3RhbHMuZ2V0KHRoaXMuYWN0aXZlRHJhZ0NyeXN0YWxJZCk7XG4gICAgaWYgKCFlbnRpdHkgfHwgIWVudGl0eS5pc0RyYWdnaW5nKSByZXR1cm47XG4gICAgZW50aXR5LmNvbnRhaW5lci5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZURyYWdDcnlzdGFsSWQgPT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCBkcmFnZ2VkID0gdGhpcy5jcnlzdGFscy5nZXQodGhpcy5hY3RpdmVEcmFnQ3J5c3RhbElkKTtcbiAgICB0aGlzLmFjdGl2ZURyYWdDcnlzdGFsSWQgPSBudWxsO1xuICAgIGlmICghZHJhZ2dlZCkgcmV0dXJuO1xuXG4gICAgZHJhZ2dlZC5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgZHJhZ2dlZC5jb250YWluZXIuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMudGV0aGVyR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIENoZWNrIGlmIGRyb3BwZWQgb250byBhbm90aGVyIGNyeXN0YWxcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmZpbmRDcnlzdGFsQXRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSwgZHJhZ2dlZC5kYXRhLmlkKTtcbiAgICBpZiAodGFyZ2V0KSB7XG4gICAgICB0aGlzLmF0dGVtcHRNZXJnZShkcmFnZ2VkLCB0YXJnZXQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNuYXAgYmFjayBob21lIHNtb290aGx5XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGRyYWdnZWQuY29udGFpbmVyLFxuICAgICAgeDogZHJhZ2dlZC5ob21lWCxcbiAgICAgIHk6IGRyYWdnZWQuaG9tZVksXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kQ3J5c3RhbEF0UG9pbnQoeDogbnVtYmVyLCB5OiBudW1iZXIsIGV4Y2x1ZGVJZD86IG51bWJlcik6IENyeXN0YWxFbnRpdHkgfCBudWxsIHtcbiAgICBjb25zdCBoaXREaXN0ID0gdGhpcy5jaGFtYmVyRGlzcGxheVNpemUgKiAwLjU2O1xuICAgIGxldCBiZXN0OiBDcnlzdGFsRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBlbnRpdHkgb2YgdGhpcy5jcnlzdGFscy52YWx1ZXMoKSkge1xuICAgICAgaWYgKGVudGl0eS5kYXRhLmlkID09PSBleGNsdWRlSWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgZW50aXR5LmhvbWVYLCBlbnRpdHkuaG9tZVkpO1xuICAgICAgaWYgKGQgPD0gaGl0RGlzdCAmJiBkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0ID0gZW50aXR5O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQXBwbHlGYWN0b3JFdmVudChwYXlsb2FkOiB7IHNxdWFyZTogbnVtYmVyOyBzY3JlZW5YPzogbnVtYmVyOyBzY3JlZW5ZPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHZvaWQgc291bmQuaW5pdE9uR2VzdHVyZSgpO1xuXG4gICAgbGV0IHRhcmdldElkOiBudW1iZXIgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHBheWxvYWQuc2NyZWVuWCAhPT0gdW5kZWZpbmVkICYmIHBheWxvYWQuc2NyZWVuWSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjb25zdCBjYW52YXNSZWN0ID0gdGhpcy5nYW1lLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGxvY2FsWCA9ICgocGF5bG9hZC5zY3JlZW5YIC0gY2FudmFzUmVjdC5sZWZ0KSAvIE1hdGgubWF4KDEsIGNhbnZhc1JlY3Qud2lkdGgpKSAqIHRoaXMuc2NhbGUud2lkdGg7XG4gICAgICBjb25zdCBsb2NhbFkgPSAoKHBheWxvYWQuc2NyZWVuWSAtIGNhbnZhc1JlY3QudG9wKSAvIE1hdGgubWF4KDEsIGNhbnZhc1JlY3QuaGVpZ2h0KSkgKiB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMuZmluZENyeXN0YWxBdFBvaW50KGxvY2FsWCwgbG9jYWxZKTtcbiAgICAgIGlmICghaGl0KSByZXR1cm47XG4gICAgICB0YXJnZXRJZCA9IGhpdC5kYXRhLmlkO1xuICAgICAgdGhpcy5zZWxlY3RlZENyeXN0YWxJZCA9IHRhcmdldElkO1xuICAgIH1cblxuICAgIHRoaXMuYXBwbHlGYWN0b3JUb0NyeXN0YWwocGF5bG9hZC5zcXVhcmUsIHRhcmdldElkKTtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseUZhY3RvclRvQ3J5c3RhbChzcXVhcmU6IG51bWJlciwgY3J5c3RhbElkPzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcblxuICAgIGxldCBlbnRpdHk6IENyeXN0YWxFbnRpdHkgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGNyeXN0YWxJZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBlbnRpdHkgPSB0aGlzLmNyeXN0YWxzLmdldChjcnlzdGFsSWQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zZWxlY3RlZENyeXN0YWxJZCAhPT0gbnVsbCkge1xuICAgICAgZW50aXR5ID0gdGhpcy5jcnlzdGFscy5nZXQodGhpcy5zZWxlY3RlZENyeXN0YWxJZCk7XG4gICAgfVxuXG4gICAgLy8gSWYgc2VsZWN0ZWQgY3J5c3RhbCBpcyBhbHJlYWR5IHNpbXBsaWZpZWQgb3IgbWlzc2luZywgYXV0by10YXJnZXQgdGhlIGZpcnN0IHVuc2ltcGxpZmllZCBjcnlzdGFsXG4gICAgaWYgKCFlbnRpdHkgfHwgZW50aXR5LmRhdGEuc2ltcGxpZmllZCkge1xuICAgICAgZW50aXR5ID0gQXJyYXkuZnJvbSh0aGlzLmNyeXN0YWxzLnZhbHVlcygpKS5maW5kKChlKSA9PiAhZS5kYXRhLnNpbXBsaWZpZWQpO1xuICAgICAgaWYgKGVudGl0eSkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ3J5c3RhbElkID0gZW50aXR5LmRhdGEuaWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCFlbnRpdHkpIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5zY2FsZS53aWR0aCAvIDIsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40MiwgJ0FsbCBjcnlzdGFscyBzaW1wbGlmaWVkIFx1MjAxNCBtZXJnZSBwYWlycyEnLCAnIzM4ZjZmZicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IG9sZFJhZCA9IGVudGl0eS5kYXRhLnJhZGljYW5kO1xuICAgIGNvbnN0IHJlcyA9IGFwcGx5U3F1YXJlRmFjdG9yKGVudGl0eS5kYXRhLmNvZWZmLCBvbGRSYWQsIHNxdWFyZSk7XG5cbiAgICBpZiAoIXJlcy52YWxpZCkge1xuICAgICAgc291bmQucGxheVNmeCgnYm91bmNlJyk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChlbnRpdHkuaG9tZVgsIGVudGl0eS5ob21lWSwgMHhmZjRkNmQsIDEwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGVudGl0eS5jb250YWluZXIsXG4gICAgICAgIHg6IGVudGl0eS5ob21lWCArIDgsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIHJlcGVhdDogMixcbiAgICAgICAgZHVyYXRpb246IDQ1LFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBlbnRpdHkuY29udGFpbmVyLnNldFBvc2l0aW9uKGVudGl0eS5ob21lWCwgZW50aXR5LmhvbWVZKSxcbiAgICAgIH0pO1xuXG4gICAgICBpZiAodGhpcy5zaGllbGRSZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZW50aXR5LmhvbWVYLCBlbnRpdHkuaG9tZVkgLSAzOCwgJ1NISUVMREVEIScsICcjZmJiZjI0Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFwcGx5U3RhYmlsaXR5RGVsdGEoLTQpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGVudGl0eS5ob21lWCwgZW50aXR5LmhvbWVZIC0gMzgsIGAke29sZFJhZH0gbm90IFx1MDBGNyAke3NxdWFyZX1gLCAnI2ZmNGQ2ZCcpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBWYWxpZCBwZXJmZWN0LXNxdWFyZSBleHRyYWN0aW9uIVxuICAgIGNvbnN0IG9sZENvZWZmID0gZW50aXR5LmRhdGEuY29lZmY7XG4gICAgZW50aXR5LmRhdGEuY29lZmYgPSByZXMubmV3Q29lZmY7XG4gICAgZW50aXR5LmRhdGEucmFkaWNhbmQgPSByZXMubmV3UmFkaWNhbmQ7XG4gICAgZW50aXR5LmRhdGEuc2ltcGxpZmllZCA9IHJlcy5pc05vd1NpbXBsaWZpZWQ7XG4gICAgY29uc3QgcmVJbmZvID0gYW5hbHl6ZVJhZGljYWwocmVzLm5ld0NvZWZmLCByZXMubmV3UmFkaWNhbmQpO1xuICAgIGVudGl0eS5kYXRhLmxhcmdlc3RTcXVhcmUgPSByZUluZm8ubGFyZ2VzdFNxdWFyZTtcbiAgICBlbnRpdHkuZGF0YS5jb3JlID0gcmVJbmZvLmNvcmU7XG5cbiAgICAvLyBBbmltYXRlZCByb290LXNsaWRlIHZpc3VhbDogc2hvdyBcdTIyMUEoc3EgXHUwMEI3IHJlbSkgLT4gcm9vdCBzbGlkZXMgbGVmdCFcbiAgICB0aGlzLmFuaW1hdGVSb290RXh0cmFjdGlvbihcbiAgICAgIGVudGl0eS5ob21lWCxcbiAgICAgIGVudGl0eS5ob21lWSxcbiAgICAgIHNxdWFyZSxcbiAgICAgIHJlcy5uZXdSYWRpY2FuZCxcbiAgICAgIHJlcy5leHRyYWN0ZWRSb290LFxuICAgICAgb2xkQ29lZmYsXG4gICAgICByZXMubmV3Q29lZmYsXG4gICAgKTtcblxuICAgIGlmIChyZXMuaXNOb3dTaW1wbGlmaWVkKSB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdzaW1wbGlmeScpO1xuICAgICAgZW50aXR5LnNwcml0ZS5zZXRUZXh0dXJlKCdjcnlzdGFsX3B1cmUnKTtcbiAgICAgIHRoaXMudXBkYXRlQ3J5c3RhbFZpc3VhbFNpemUoZW50aXR5KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KGVudGl0eS5ob21lWCwgZW50aXR5LmhvbWVZLCBnZXRDb3JlQ29sb3IoZW50aXR5LmRhdGEuY29yZSksIDIwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICB0aGlzLnVwZGF0ZUJlc3RTY29yZSgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZW50aXR5LmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGVYOiAxLjE4LFxuICAgICAgICBzY2FsZVk6IDEuMTgsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIC8vIEF1dG8tc2VsZWN0IG5leHQgdW5zaW1wbGlmaWVkIGNyeXN0YWwgaWYgYW55IHJlbWFpbiwgZWxzZSBrZWVwIHRoaXMgb25lIHNlbGVjdGVkIGZvciBtZXJnaW5nXG4gICAgICBjb25zdCBuZXh0UmF3ID0gQXJyYXkuZnJvbSh0aGlzLmNyeXN0YWxzLnZhbHVlcygpKS5maW5kKChlKSA9PiAhZS5kYXRhLnNpbXBsaWZpZWQpO1xuICAgICAgdGhpcy5zZWxlY3RlZENyeXN0YWxJZCA9IG5leHRSYXcgPyBuZXh0UmF3LmRhdGEuaWQgOiBlbnRpdHkuZGF0YS5pZDtcbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQucGxheVNmeCgnZXh0cmFjdCcpO1xuICAgICAgdGhpcy5yZWRyYXdDcnlzdGFsQmFkZ2UoZW50aXR5KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KGVudGl0eS5ob21lWCwgZW50aXR5LmhvbWVZLCAweGMwODRmYywgMTIpO1xuICAgICAgdGhpcy5zY29yZSArPSAyMDtcbiAgICAgIHRoaXMudXBkYXRlQmVzdFNjb3JlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZVJvb3RFeHRyYWN0aW9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgc3F1YXJlOiBudW1iZXIsXG4gICAgbGVmdG92ZXI6IG51bWJlcixcbiAgICByb290OiBudW1iZXIsXG4gICAgb2xkQ29lZmY6IG51bWJlcixcbiAgICBuZXdDb2VmZjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICAvLyAxLiBTaG93IHNwbGl0IHJhZGljYW5kIGNhbGxvdXQgYWJvdmUgY3J5c3RhbFxuICAgIGNvbnN0IHNwbGl0TGFiZWwgPSBgXHUyMjFBKCR7c3F1YXJlfVx1MDBCNyR7bGVmdG92ZXJ9KSBcdTIxOTIgJHtmb3JtYXRSYWRpY2FsKG5ld0NvZWZmLCBsZWZ0b3Zlcil9YDtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHgsIHkgLSB0aGlzLmNoYW1iZXJEaXNwbGF5U2l6ZSAqIDAuNDgsIHNwbGl0TGFiZWwsICcjMzhmNmZmJyk7XG5cbiAgICAvLyAyLiBQaHlzaWNhbCBzbGlkaW5nIHJvb3QgdG9rZW4gZnJvbSBpbnNpZGUgcmFkaWNhbCB0byBsZWZ0IGNvZWZmaWNpZW50IHNsb3RcbiAgICBjb25zdCBzbGlkZVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4ICsgMjIsIHkgKyA2LCBvbGRDb2VmZiA+IDEgPyBgXHUwMEQ3JHtyb290fWAgOiBgJHtyb290fWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgICBzdHJva2U6ICcjMDYwYjE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI0KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzbGlkZVR4dCxcbiAgICAgIHg6IHggLSAyNixcbiAgICAgIHk6IHkgLSAxNixcbiAgICAgIHNjYWxlWDogMS4yNSxcbiAgICAgIHNjYWxlWTogMS4yNSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDQ2MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNsaWRlVHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXR0ZW1wdE1lcmdlKGE6IENyeXN0YWxFbnRpdHksIGI6IENyeXN0YWxFbnRpdHkpOiB2b2lkIHtcbiAgICAvLyBTbmFwIGEgYmFjayB2aXN1YWxseSBmaXJzdFxuICAgIGEuY29udGFpbmVyLnNldFNjYWxlKDEpO1xuXG4gICAgaWYgKCFhLmRhdGEuc2ltcGxpZmllZCB8fCAhYi5kYXRhLnNpbXBsaWZpZWQpIHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2JvdW5jZScpO1xuICAgICAgdGhpcy5ib3VuY2VBcGFydChhLCBiKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIChhLmhvbWVYICsgYi5ob21lWCkgLyAyLFxuICAgICAgICAoYS5ob21lWSArIGIuaG9tZVkpIC8gMiAtIDI0LFxuICAgICAgICAnU2ltcGxpZnkgYm90aCBjcnlzdGFscyBmaXJzdCEnLFxuICAgICAgICAnI2Y1ZDBmZScsXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChhLmRhdGEuY29yZSA9PT0gYi5kYXRhLmNvcmUpIHtcbiAgICAgIC8vIExJS0UgVEVSTVMgLT4gSEFSTU9OSUMgTUVSR0UhXG4gICAgICBjb25zdCBtZXJnZWRDb2VmZiA9IGEuZGF0YS5jb2VmZiArIGIuZGF0YS5jb2VmZjtcbiAgICAgIGNvbnN0IGNvcmUgPSBhLmRhdGEuY29yZTtcbiAgICAgIGNvbnN0IGVxdWF0aW9uID0gYCR7Zm9ybWF0UmFkaWNhbChhLmRhdGEuY29lZmYsIGNvcmUpfSArICR7Zm9ybWF0UmFkaWNhbChiLmRhdGEuY29lZmYsIGNvcmUpfSA9ICR7Zm9ybWF0UmFkaWNhbChtZXJnZWRDb2VmZiwgY29yZSl9YDtcblxuICAgICAgc291bmQucGxheVNmeCgnbWVyZ2UnLCB7IHJhdGU6IE1hdGgubWluKDEuMjUsIDAuOTYgKyB0aGlzLmNvbWJvICogMC4wNSkgfSk7XG5cbiAgICAgIGNvbnN0IG1pZFggPSAoYS5ob21lWCArIGIuaG9tZVgpIC8gMjtcbiAgICAgIGNvbnN0IG1pZFkgPSAoYS5ob21lWSArIGIuaG9tZVkpIC8gMjtcblxuICAgICAgLy8gUmVtb3ZlIGJvdGggY3J5c3RhbHMgZnJvbSBjaGFtYmVycyBpbW1lZGlhdGVseSBzbyBzbG90cyBhcmUgZnJlZVxuICAgICAgY29uc3QgY2hBID0gdGhpcy5jaGFtYmVyc1thLmRhdGEuY2hhbWJlckluZGV4XTtcbiAgICAgIGNvbnN0IGNoQiA9IHRoaXMuY2hhbWJlcnNbYi5kYXRhLmNoYW1iZXJJbmRleF07XG4gICAgICBpZiAoY2hBKSBjaEEuY3J5c3RhbElkID0gbnVsbDtcbiAgICAgIGlmIChjaEIpIGNoQi5jcnlzdGFsSWQgPSBudWxsO1xuICAgICAgdGhpcy5jcnlzdGFscy5kZWxldGUoYS5kYXRhLmlkKTtcbiAgICAgIHRoaXMuY3J5c3RhbHMuZGVsZXRlKGIuZGF0YS5pZCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENyeXN0YWxJZCA9PT0gYS5kYXRhLmlkIHx8IHRoaXMuc2VsZWN0ZWRDcnlzdGFsSWQgPT09IGIuZGF0YS5pZCkge1xuICAgICAgICBjb25zdCBuZXh0UmF3ID0gQXJyYXkuZnJvbSh0aGlzLmNyeXN0YWxzLnZhbHVlcygpKS5maW5kKChlKSA9PiAhZS5kYXRhLnNpbXBsaWZpZWQpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ3J5c3RhbElkID0gbmV4dFJhdyA/IG5leHRSYXcuZGF0YS5pZCA6IG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIEZseSBib3RoIGludG8gbWlkcG9pbnQgJiB0cmFuc2Zvcm0gaW50byBnb2xkZW4gc3RhciBjcnlzdGFsIGJ1cnN0XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBbYS5jb250YWluZXIsIGIuY29udGFpbmVyXSxcbiAgICAgICAgeDogbWlkWCxcbiAgICAgICAgeTogbWlkWSxcbiAgICAgICAgc2NhbGVYOiAwLjQsXG4gICAgICAgIHNjYWxlWTogMC40LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDE5MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBhLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgYi5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG5cbiAgICAgIC8vIFJhZGlhbnQgZ29sZCBjcnlzdGFsIGhhcnZlc3QgZmxhc2hcbiAgICAgIGNvbnN0IGdvbGQgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UobWlkWCwgbWlkWSwgJ2NyeXN0YWxfZ29sZCcpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSh0aGlzLmNoYW1iZXJEaXNwbGF5U2l6ZSAqIDAuODUsIHRoaXMuY2hhbWJlckRpc3BsYXlTaXplICogMC44NSlcbiAgICAgICAgLnNldERlcHRoKDIzKVxuICAgICAgICAuc2V0U2NhbGUoMC4zKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGdvbGQsXG4gICAgICAgIHNjYWxlWDogMS4xNSxcbiAgICAgICAgc2NhbGVZOiAxLjE1LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgYW5nbGU6IDQ1LFxuICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGdvbGQuZGVzdHJveSgpLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUobWlkWCwgbWlkWSwgMHhmYmJmMjQsIHRoaXMuY2hhbWJlckRpc3BsYXlTaXplICogMS40KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KG1pZFgsIG1pZFksIDB4ZmJiZjI0LCAyOCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG1pZFgsIG1pZFkgLSAyMiwgZXF1YXRpb24sICcjZmJiZjI0JywgMjIpO1xuXG4gICAgICAvLyBTY29yaW5nLCBjb21ibywgc3RhYmlsaXR5LCBlbmVyZ3lcbiAgICAgIGNvbnN0IHNoaWVsZE11bHQgPSB0aGlzLnNoaWVsZFJlbWFpbmluZyA+IDAgPyAxLjUgOiAxLjA7XG4gICAgICBjb25zdCBwdHMgPSBNYXRoLnJvdW5kKCgxNTAgKyBtZXJnZWRDb2VmZiAqIDE1KSAqIHRoaXMuY29tYm8gKiBzaGllbGRNdWx0KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuICAgICAgdGhpcy51cGRhdGVCZXN0U2NvcmUoKTtcbiAgICAgIHRoaXMuc3RhYmlsaXplZENvdW50ICs9IDE7XG4gICAgICB0aGlzLmNvbWJvID0gTWF0aC5taW4oOCwgdGhpcy5jb21ibyArIDEpO1xuICAgICAgdGhpcy5jb21ib1RpbWVyID0gOC4wO1xuICAgICAgdGhpcy5hcHBseVN0YWJpbGl0eURlbHRhKDYpO1xuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbihNQVhfRU5FUkdZLCB0aGlzLmVuZXJneSArIDM1KTtcblxuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChtaWRYLCBtaWRZICsgMTIsIGArJHtwdHN9IFBUU2AsICcjMzRmNWE4JywgMTYpO1xuXG4gICAgICAvLyBLZWVwIG1vbWVudHVtIGJyaXNrOiBpZiBib2FyZCBoYXMgPCAyIGNyeXN0YWxzLCBzcGF3biBhIGZyZXNoIG9uZSBzb29uXG4gICAgICBpZiAodGhpcy5jcnlzdGFscy5zaXplIDwgMiAmJiB0aGlzLmZyZWV6ZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IE1hdGgubWluKHRoaXMuc3Bhd25UaW1lciwgMC45KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVU5MSUtFIFRFUk1TIC0+IEJPVU5DRSBBUEFSVCFcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2JvdW5jZScpO1xuICAgICAgdGhpcy5ib3VuY2VBcGFydChhLCBiKTtcbiAgICAgIGNvbnN0IG1pZFggPSAoYS5ob21lWCArIGIuaG9tZVgpIC8gMjtcbiAgICAgIGNvbnN0IG1pZFkgPSAoYS5ob21lWSArIGIuaG9tZVkpIC8gMjtcbiAgICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KG1pZFgsIG1pZFksIDB4ZmY0ZDZkLCAxOCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNTAsIDAuMDA2KTtcblxuICAgICAgaWYgKHRoaXMuc2hpZWxkUmVtYWluaW5nID4gMCkge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG1pZFgsIG1pZFkgLSAyNCwgYFx1MjIxQSR7YS5kYXRhLmNvcmV9IFx1MjI2MCBcdTIyMUEke2IuZGF0YS5jb3JlfSAoU0hJRUxERUQhKWAsICcjZmJiZjI0Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNvbWJvID0gMTtcbiAgICAgICAgdGhpcy5jb21ib1RpbWVyID0gMDtcbiAgICAgICAgdGhpcy5hcHBseVN0YWJpbGl0eURlbHRhKC0xMCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobWlkWCwgbWlkWSAtIDI0LCBgXHUyMjFBJHthLmRhdGEuY29yZX0gXHUyMjYwIFx1MjIxQSR7Yi5kYXRhLmNvcmV9IFx1MjAxNCBVbmxpa2UhYCwgJyNmZjRkNmQnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBib3VuY2VBcGFydChhOiBDcnlzdGFsRW50aXR5LCBiOiBDcnlzdGFsRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5CZXR3ZWVuKGIuaG9tZVgsIGIuaG9tZVksIGEuaG9tZVgsIGEuaG9tZVkpO1xuICAgIGNvbnN0IGtpY2sgPSAyMjtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYS5jb250YWluZXIsXG4gICAgICB4OiBhLmhvbWVYICsgTWF0aC5jb3MoYW5nbGUpICoga2ljayxcbiAgICAgIHk6IGEuaG9tZVkgKyBNYXRoLnNpbihhbmdsZSkgKiBraWNrLFxuICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGEuY29udGFpbmVyLnNldFBvc2l0aW9uKGEuaG9tZVgsIGEuaG9tZVkpLFxuICAgIH0pO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBiLmNvbnRhaW5lcixcbiAgICAgIHg6IGIuaG9tZVggLSBNYXRoLmNvcyhhbmdsZSkgKiBraWNrLFxuICAgICAgeTogYi5ob21lWSAtIE1hdGguc2luKGFuZ2xlKSAqIGtpY2ssXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gYi5jb250YWluZXIuc2V0UG9zaXRpb24oYi5ob21lWCwgYi5ob21lWSksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRyaWdnZXJBYmlsaXR5RXZlbnQoYWJpbGl0eTogQWJpbGl0eUlkKTogdm9pZCB7XG4gICAgdm9pZCBzb3VuZC5pbml0T25HZXN0dXJlKCk7XG4gICAgdGhpcy50cmlnZ2VyQWJpbGl0eShhYmlsaXR5KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQWJpbGl0eShhYmlsaXR5OiBBYmlsaXR5SWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmVuZXJneSA8IEVORVJHWV9DT1NUKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAoYWJpbGl0eSA9PT0gJ3B1bHNlJykge1xuICAgICAgaWYgKHRoaXMuY3J5c3RhbHMuc2l6ZSA9PT0gMCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5lbmVyZ3kgLT0gRU5FUkdZX0NPU1Q7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdwdWxzZScpO1xuICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZSh0aGlzLnNjYWxlLndpZHRoIC8gMiwgdGhpcy5zY2FsZS5oZWlnaHQgLyAyLCAweDM4ZjZmZiwgTWF0aC5tYXgodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpICogMC42KTtcblxuICAgICAgLy8gQ2xlYXIgdXAgdG8gMyBjbHV0dGVyZWQgY3J5c3RhbHMgKHByaW9yaXRpemluZyB1bm1hdGNoZWQgY29yZXMgLyBvbGRlc3QgY3J5c3RhbHMpXG4gICAgICBjb25zdCBjb3JlQ291bnRzID0gbmV3IE1hcDxudW1iZXIsIG51bWJlcj4oKTtcbiAgICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmNyeXN0YWxzLnZhbHVlcygpKSB7XG4gICAgICAgIGNvcmVDb3VudHMuc2V0KGUuZGF0YS5jb3JlLCAoY29yZUNvdW50cy5nZXQoZS5kYXRhLmNvcmUpID8/IDApICsgMSk7XG4gICAgICB9XG4gICAgICBjb25zdCBzb3J0ZWQgPSBBcnJheS5mcm9tKHRoaXMuY3J5c3RhbHMudmFsdWVzKCkpLnNvcnQoKHgsIHkpID0+IHtcbiAgICAgICAgY29uc3QgY3ggPSBjb3JlQ291bnRzLmdldCh4LmRhdGEuY29yZSkgPz8gMTtcbiAgICAgICAgY29uc3QgY3kgPSBjb3JlQ291bnRzLmdldCh5LmRhdGEuY29yZSkgPz8gMTtcbiAgICAgICAgaWYgKGN4ICE9PSBjeSkgcmV0dXJuIGN4IC0gY3k7IC8vIFVubWF0Y2hlZCBzaW5nbGV0b25zIGZpcnN0XG4gICAgICAgIHJldHVybiB5LmRhdGEudW5zdGFibGVBZ2UgLSB4LmRhdGEudW5zdGFibGVBZ2U7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgdG9DbGVhciA9IHNvcnRlZC5zbGljZSgwLCAzKTtcbiAgICAgIGZvciAoY29uc3QgZW50aXR5IG9mIHRvQ2xlYXIpIHtcbiAgICAgICAgY29uc3QgY2ggPSB0aGlzLmNoYW1iZXJzW2VudGl0eS5kYXRhLmNoYW1iZXJJbmRleF07XG4gICAgICAgIGlmIChjaCkgY2guY3J5c3RhbElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5jcnlzdGFscy5kZWxldGUoZW50aXR5LmRhdGEuaWQpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChlbnRpdHkuaG9tZVgsIGVudGl0eS5ob21lWSwgMHgzOGY2ZmYsIDE2KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChlbnRpdHkuaG9tZVgsIGVudGl0eS5ob21lWSAtIDEyLCAnKzc1IFBVUkdFRCcsICcjMzhmNmZmJywgMTUpO1xuICAgICAgICBlbnRpdHkuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSA3NTtcbiAgICAgICAgdGhpcy5zdGFiaWxpemVkQ291bnQgKz0gMTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXBwbHlTdGFiaWxpdHlEZWx0YSg4KTtcbiAgICAgIHRoaXMudXBkYXRlQmVzdFNjb3JlKCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENyeXN0YWxJZCAhPT0gbnVsbCAmJiAhdGhpcy5jcnlzdGFscy5oYXModGhpcy5zZWxlY3RlZENyeXN0YWxJZCkpIHtcbiAgICAgICAgY29uc3QgbmV4dFJhdyA9IEFycmF5LmZyb20odGhpcy5jcnlzdGFscy52YWx1ZXMoKSkuZmluZCgoZSkgPT4gIWUuZGF0YS5zaW1wbGlmaWVkKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENyeXN0YWxJZCA9IG5leHRSYXcgPyBuZXh0UmF3LmRhdGEuaWQgOiBudWxsO1xuICAgICAgfVxuICAgICAgYnVzLmVtaXQoJ2Jhbm5lci1tZXNzYWdlJywge1xuICAgICAgICB0ZXh0OiBgUmVzb25hbmNlIFB1bHNlIFx1MjAxNCBDbGVhcmVkICR7dG9DbGVhci5sZW5ndGh9IHVuc3RhYmxlIGNyeXN0YWxzIWAsXG4gICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgICAgZHVyYXRpb25NczogMjQwMCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmIChhYmlsaXR5ID09PSAnZnJlZXplJykge1xuICAgICAgdGhpcy5lbmVyZ3kgLT0gRU5FUkdZX0NPU1Q7XG4gICAgICB0aGlzLmZyZWV6ZVJlbWFpbmluZyA9IE1hdGgubWF4KHRoaXMuZnJlZXplUmVtYWluaW5nLCAxMCk7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdmcmVlemUnKTtcbiAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5zY2FsZS53aWR0aCAvIDIsIHRoaXMuc2NhbGUuaGVpZ2h0IC8gMiwgMHg3ZGQzZmMsIE1hdGgubWF4KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KSAqIDAuNSk7XG4gICAgICBidXMuZW1pdCgnYmFubmVyLW1lc3NhZ2UnLCB7XG4gICAgICAgIHRleHQ6ICdUaW1lIEZyZWV6ZSBBY3RpdmUgXHUyMDE0IENhc2NhZGVzIHNsb3dlZCBmb3IgMTBzIScsXG4gICAgICAgIHRvbmU6ICdmcmVlemUnLFxuICAgICAgICBkdXJhdGlvbk1zOiAyNjAwLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKGFiaWxpdHkgPT09ICdzaGllbGQnKSB7XG4gICAgICB0aGlzLmVuZXJneSAtPSBFTkVSR1lfQ09TVDtcbiAgICAgIHRoaXMuc2hpZWxkUmVtYWluaW5nID0gTWF0aC5tYXgodGhpcy5zaGllbGRSZW1haW5pbmcsIDEyKTtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3NoaWVsZCcpO1xuICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZSh0aGlzLnNjYWxlLndpZHRoIC8gMiwgdGhpcy5zY2FsZS5oZWlnaHQgLyAyLCAweGZiYmYyNCwgTWF0aC5tYXgodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpICogMC41KTtcbiAgICAgIGJ1cy5lbWl0KCdiYW5uZXItbWVzc2FnZScsIHtcbiAgICAgICAgdGV4dDogJ0ZhY3RvciBTaGllbGQgQWN0aXZlIFx1MjAxNCBCb3VuY2UgaW1tdW5pdHkgJiAxLjV4IG1lcmdlIHNjb3JlIScsXG4gICAgICAgIHRvbmU6ICdzaGllbGQnLFxuICAgICAgICBkdXJhdGlvbk1zOiAyNjAwLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVN0YWJpbGl0eURlbHRhKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc3RhYmlsaXR5ICsgZGVsdGEsIDAsIDEwMCk7XG4gICAgaWYgKHRoaXMuc3RhYmlsaXR5IDw9IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlRHJhZ0NyeXN0YWxJZCA9IG51bGw7XG4gICAgdGhpcy50ZXRoZXJHcmFwaGljcy5jbGVhcigpO1xuICAgIHNvdW5kLnBsYXlTZngoJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy51cGRhdGVCZXN0U2NvcmUoKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCZXN0U2NvcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdGhpcy5vbkJlc3RTY29yZUNoYW5nZWQ/Lih0aGlzLmJlc3RTY29yZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBlbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKHgsIHksICdzcGFyaycsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNTUsIG1heDogMTkwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC41NSwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC45NSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDI2MCwgbWF4OiA1MjAgfSxcbiAgICAgIHRpbnQ6IGNvbG9yLFxuICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBlbWl0dGVyLnNldERlcHRoKDIxKTtcbiAgICBlbWl0dGVyLmV4cGxvZGUoY291bnQpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2MDAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TaG9ja3dhdmUoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIG1heFJhZGl1czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAyMCwgY29sb3IsIDApLnNldFN0cm9rZVN0eWxlKDQsIGNvbG9yLCAwLjk1KS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZVg6IG1heFJhZGl1cyAvIDIwLFxuICAgICAgc2NhbGVZOiBtYXhSYWRpdXMgLyAyMCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDQ4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGZvbnRTaXplID0gMTgsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWRYID0gUGhhc2VyLk1hdGguQ2xhbXAoeCwgMTIwLCBNYXRoLm1heCgxMjAsIHRoaXMuc2NhbGUud2lkdGggLSAxMjApKTtcbiAgICBjb25zdCBjbGFtcGVkWSA9IFBoYXNlci5NYXRoLkNsYW1wKHksIDcwLCBNYXRoLm1heCg3MCwgdGhpcy5zY2FsZS5oZWlnaHQgLSAxMTApKTtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNsYW1wZWRYLCBjbGFtcGVkWSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDUwODEwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogY2xhbXBlZFkgLSAzNixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5yZW5kZXJEeW5hbWljTGF5ZXJzKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFBvd2VyLXVwIHRpbWVyc1xuICAgIGlmICh0aGlzLmZyZWV6ZVJlbWFpbmluZyA+IDApIHtcbiAgICAgIHRoaXMuZnJlZXplUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5mcmVlemVSZW1haW5pbmcgLSBkdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNoaWVsZFJlbWFpbmluZyA+IDApIHtcbiAgICAgIHRoaXMuc2hpZWxkUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRSZW1haW5pbmcgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gQ29tYm8gZGVjYXlcbiAgICBpZiAodGhpcy5jb21ibyA+IDEpIHtcbiAgICAgIHRoaXMuY29tYm9UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmNvbWJvVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmNvbWJvID0gMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcnlzdGFsIGFnZXNcbiAgICBmb3IgKGNvbnN0IGVudGl0eSBvZiB0aGlzLmNyeXN0YWxzLnZhbHVlcygpKSB7XG4gICAgICBlbnRpdHkuZGF0YS51bnN0YWJsZUFnZSArPSBkdDtcbiAgICB9XG5cbiAgICAvLyBJbnRha2UgJiBTdXJnZSBwYWNpbmcgKHNsb3dlZCB0byAxNSUgc3BlZWQgZHVyaW5nIFRpbWUgRnJlZXplKVxuICAgIGNvbnN0IHRpbWVTY2FsZSA9IHRoaXMuZnJlZXplUmVtYWluaW5nID4gMCA/IDAuMTUgOiAxLjA7XG5cbiAgICBpZiAodGhpcy5zdXJnZUFjdGl2ZSkge1xuICAgICAgdGhpcy5zdXJnZURyb3BUaW1lciAtPSBkdCAqIHRpbWVTY2FsZTtcbiAgICAgIGlmICh0aGlzLnN1cmdlRHJvcFRpbWVyIDw9IDAgJiYgdGhpcy5zdXJnZVJlbWFpbmluZ0Ryb3BzID4gMCkge1xuICAgICAgICB0aGlzLnNwYXduUmFuZG9tQ3J5c3RhbCgpO1xuICAgICAgICB0aGlzLnN1cmdlUmVtYWluaW5nRHJvcHMgLT0gMTtcbiAgICAgICAgdGhpcy5zdXJnZURyb3BUaW1lciA9IDEuMDU7XG4gICAgICAgIGlmICh0aGlzLnN1cmdlUmVtYWluaW5nRHJvcHMgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnN1cmdlUHJvZ3Jlc3MgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEZpbGwgc3VyZ2UgbWV0ZXJcbiAgICAgIGNvbnN0IHN1cmdlUmF0ZSA9ICgyLjYgKyB0aGlzLndhdmUgKiAwLjM1KSAqIHRpbWVTY2FsZTtcbiAgICAgIHRoaXMuc3VyZ2VQcm9ncmVzcyA9IE1hdGgubWluKDEwMCwgdGhpcy5zdXJnZVByb2dyZXNzICsgc3VyZ2VSYXRlICogZHQpO1xuICAgICAgaWYgKHRoaXMuc3VyZ2VQcm9ncmVzcyA+PSAxMDApIHtcbiAgICAgICAgdGhpcy53YXZlICs9IDE7XG4gICAgICAgIHRoaXMuc3VyZ2VBY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLnN1cmdlUmVtYWluaW5nRHJvcHMgPSBNYXRoLm1pbig0LCAyICsgTWF0aC5mbG9vcih0aGlzLndhdmUgLyAyKSk7XG4gICAgICAgIHRoaXMuc3VyZ2VEcm9wVGltZXIgPSAwLjQ7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ3N1cmdlJyk7XG4gICAgICAgIGJ1cy5lbWl0KCdiYW5uZXItbWVzc2FnZScsIHtcbiAgICAgICAgICB0ZXh0OiBgT1ZFUkxPQUQgU1VSR0UgXHUyMDE0IFdhdmUgJHt0aGlzLndhdmV9IGluY29taW5nIWAsXG4gICAgICAgICAgdG9uZTogJ3N1cmdlJyxcbiAgICAgICAgICBkdXJhdGlvbk1zOiAzMjAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTm9ybWFsIHBhY2VkIGNyeXN0YWwgc3Bhd25pbmdcbiAgICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdCAqIHRpbWVTY2FsZTtcbiAgICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduUmFuZG9tQ3J5c3RhbCgpO1xuICAgICAgICBjb25zdCBiYXNlSW50ZXJ2YWwgPSBNYXRoLm1heCgyLjYsIDUuOCAtICh0aGlzLndhdmUgLSAxKSAqIDAuNDUpO1xuICAgICAgICB0aGlzLnNwYXduVGltZXIgPSBiYXNlSW50ZXJ2YWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29udGFpbm1lbnQgcHJlc3N1cmUgd2hlbiA2KyBjaGFtYmVycyBhcmUgb2NjdXBpZWRcbiAgICBjb25zdCBvY2N1cGllZCA9IHRoaXMuY3J5c3RhbHMuc2l6ZTtcbiAgICBpZiAob2NjdXBpZWQgPj0gNikge1xuICAgICAgY29uc3QgcHJlc3N1cmVSYXRlID0gb2NjdXBpZWQgPT09IDggPyA1LjggOiBvY2N1cGllZCA9PT0gNyA/IDMuMiA6IDEuNTtcbiAgICAgIHRoaXMuYXBwbHlTdGFiaWxpdHlEZWx0YSgtcHJlc3N1cmVSYXRlICogZHQgKiAodGhpcy5mcmVlemVSZW1haW5pbmcgPiAwID8gMC4zNSA6IDEuMCkpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckR5bmFtaWNMYXllcnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIEFtYmllbnQgZHJpZnRpbmcgcmVmaW5lcnkgbW90ZXNcbiAgICB0aGlzLm1vdGVHcmFwaGljcy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5hbWJpZW50TW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0ueSA8IC0xMCkge1xuICAgICAgICBtLnkgPSBoICsgMTA7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCkgKiB3O1xuICAgICAgfVxuICAgICAgaWYgKG0ueCA8IC0xMCkgbS54ID0gdyArIDEwO1xuICAgICAgaWYgKG0ueCA+IHcgKyAxMCkgbS54ID0gLTEwO1xuICAgICAgdGhpcy5tb3RlR3JhcGhpY3MuZmlsbFN0eWxlKG0uY29sb3IsIG0uYSk7XG4gICAgICB0aGlzLm1vdGVHcmFwaGljcy5maWxsQ2lyY2xlKG0ueCwgbS55LCBtLnIpO1xuICAgIH1cblxuICAgIC8vIDIuIENoYW1iZXIgc3RhdHVzIHJpbmdzICYgc3VidGxlIGNyeXN0YWwgZmxvYXRcbiAgICBjb25zdCBoaWdoTG9hZCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5jcnlzdGFscy5zaXplID49IDY7XG4gICAgZm9yIChjb25zdCBjaCBvZiB0aGlzLmNoYW1iZXJzKSB7XG4gICAgICBjaC5yaW5nLmNsZWFyKCk7XG4gICAgICBpZiAoaGlnaExvYWQgJiYgY2guY3J5c3RhbElkICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHdhcm5BbHBoYSA9IDAuMyArIDAuMzUgKiBNYXRoLmFicyhNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1LjUpKTtcbiAgICAgICAgY2gucmluZy5saW5lU3R5bGUoMywgMHhmZjRkNmQsIHdhcm5BbHBoYSk7XG4gICAgICAgIGNoLnJpbmcuc3Ryb2tlQ2lyY2xlKGNoLngsIGNoLnksIGNoLnJhZGl1cyAqIDAuOTYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIENyeXN0YWwgaGFsb3MgJiBnZW50bGUgaG92ZXIgYW5pbWF0aW9uXG4gICAgZm9yIChjb25zdCBlbnRpdHkgb2YgdGhpcy5jcnlzdGFscy52YWx1ZXMoKSkge1xuICAgICAgZW50aXR5LmhhbG8uY2xlYXIoKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4yICsgZW50aXR5LnB1bHNlUGhhc2UpO1xuICAgICAgaWYgKGVudGl0eS5kYXRhLnNpbXBsaWZpZWQpIHtcbiAgICAgICAgY29uc3QgY29yZUNvbG9yID0gZ2V0Q29yZUNvbG9yKGVudGl0eS5kYXRhLmNvcmUpO1xuICAgICAgICBlbnRpdHkuaGFsby5saW5lU3R5bGUoMywgY29yZUNvbG9yLCAwLjQ1ICsgMC40ICogcHVsc2UpO1xuICAgICAgICBlbnRpdHkuaGFsby5zdHJva2VDaXJjbGUoMCwgLTQsIHRoaXMuY2hhbWJlckRpc3BsYXlTaXplICogMC4zNik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlbnRpdHkuaGFsby5saW5lU3R5bGUoMiwgMHhjMDg0ZmMsIDAuMjUgKyAwLjMgKiBwdWxzZSk7XG4gICAgICAgIGVudGl0eS5oYWxvLnN0cm9rZUNpcmNsZSgwLCAtNCwgdGhpcy5jaGFtYmVyRGlzcGxheVNpemUgKiAwLjM1KTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFlbnRpdHkuaXNEcmFnZ2luZykge1xuICAgICAgICBlbnRpdHkuc3ByaXRlLnkgPSAtNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNCArIGVudGl0eS5wdWxzZVBoYXNlKSAqIDIuNTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBBY3RpdmUgc2VsZWN0aW9uIHJldGljbGVcbiAgICB0aGlzLnNlbGVjdGlvbkdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zZWxlY3RlZENyeXN0YWxJZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgc2VsID0gdGhpcy5jcnlzdGFscy5nZXQodGhpcy5zZWxlY3RlZENyeXN0YWxJZCk7XG4gICAgICBpZiAoc2VsKSB7XG4gICAgICAgIGNvbnN0IHIgPSB0aGlzLmNoYW1iZXJEaXNwbGF5U2l6ZSAqIDAuNDUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA2KSAqIDIuNTtcbiAgICAgICAgY29uc3QgY29sb3IgPSBzZWwuZGF0YS5zaW1wbGlmaWVkID8gZ2V0Q29yZUNvbG9yKHNlbC5kYXRhLmNvcmUpIDogMHgzOGY2ZmY7XG4gICAgICAgIHRoaXMuc2VsZWN0aW9uR3JhcGhpY3MubGluZVN0eWxlKDMsIGNvbG9yLCAwLjk1KTtcbiAgICAgICAgdGhpcy5zZWxlY3Rpb25HcmFwaGljcy5zdHJva2VDaXJjbGUoc2VsLmNvbnRhaW5lci54LCBzZWwuY29udGFpbmVyLnksIHIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIERyYWcgdGV0aGVyIGJlYW0gd2hlbiBkcmFnZ2luZyBhIHNpbXBsaWZpZWQgY3J5c3RhbFxuICAgIHRoaXMudGV0aGVyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5hY3RpdmVEcmFnQ3J5c3RhbElkICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBkcmFnZ2VkID0gdGhpcy5jcnlzdGFscy5nZXQodGhpcy5hY3RpdmVEcmFnQ3J5c3RhbElkKTtcbiAgICAgIGlmIChkcmFnZ2VkICYmIGRyYWdnZWQuaXNEcmFnZ2luZykge1xuICAgICAgICBjb25zdCBjb2xvciA9IGdldENvcmVDb2xvcihkcmFnZ2VkLmRhdGEuY29yZSk7XG4gICAgICAgIHRoaXMudGV0aGVyR3JhcGhpY3MubGluZVN0eWxlKDMsIGNvbG9yLCAwLjcpO1xuICAgICAgICB0aGlzLnRldGhlckdyYXBoaWNzLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIGRyYWdnZWQuaG9tZVgsXG4gICAgICAgICAgZHJhZ2dlZC5ob21lWSxcbiAgICAgICAgICBkcmFnZ2VkLmNvbnRhaW5lci54LFxuICAgICAgICAgIGRyYWdnZWQuY29udGFpbmVyLnksXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gU3RhdHVzIHBlcmltZXRlciB2aWduZXR0ZSAoU3VyZ2UgLyBUaW1lIEZyZWV6ZSAvIEZhY3RvciBTaGllbGQpXG4gICAgdGhpcy52aWduZXR0ZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLnN1cmdlQWN0aXZlKSB7XG4gICAgICAgIGNvbnN0IGEgPSAwLjI1ICsgMC4yNSAqIE1hdGguYWJzKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDYpKTtcbiAgICAgICAgdGhpcy52aWduZXR0ZUdyYXBoaWNzLmxpbmVTdHlsZSg4LCAweGZmNGQ2ZCwgYSk7XG4gICAgICAgIHRoaXMudmlnbmV0dGVHcmFwaGljcy5zdHJva2VSZWN0KDQsIDQsIHcgLSA4LCBoIC0gOCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZnJlZXplUmVtYWluaW5nID4gMCkge1xuICAgICAgICB0aGlzLnZpZ25ldHRlR3JhcGhpY3MubGluZVN0eWxlKDYsIDB4N2RkM2ZjLCAwLjU1KTtcbiAgICAgICAgdGhpcy52aWduZXR0ZUdyYXBoaWNzLnN0cm9rZVJlY3QoMywgMywgdyAtIDYsIGggLSA2KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zaGllbGRSZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIHRoaXMudmlnbmV0dGVHcmFwaGljcy5saW5lU3R5bGUoNiwgMHhmYmJmMjQsIDAuNTUpO1xuICAgICAgICB0aGlzLnZpZ25ldHRlR3JhcGhpY3Muc3Ryb2tlUmVjdCgzLCAzLCB3IC0gNiwgaCAtIDYpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IHNlbCA9XG4gICAgICB0aGlzLnNlbGVjdGVkQ3J5c3RhbElkICE9PSBudWxsID8gdGhpcy5jcnlzdGFscy5nZXQodGhpcy5zZWxlY3RlZENyeXN0YWxJZCkgPz8gbnVsbCA6IG51bGw7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICB3YXZlOiB0aGlzLndhdmUsXG4gICAgICBjb21ibzogdGhpcy5jb21ibyxcbiAgICAgIHN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSksXG4gICAgICBzdXJnZVByb2dyZXNzOiBNYXRoLnJvdW5kKHRoaXMuc3VyZ2VQcm9ncmVzcyksXG4gICAgICBzdXJnZUFjdGl2ZTogdGhpcy5zdXJnZUFjdGl2ZSxcbiAgICAgIHN0YWJpbGl6ZWRDb3VudDogdGhpcy5zdGFiaWxpemVkQ291bnQsXG4gICAgICBlbmVyZ3k6IE1hdGgucm91bmQodGhpcy5lbmVyZ3kpLFxuICAgICAgZnJlZXplUmVtYWluaW5nOiBNYXRoLnJvdW5kKHRoaXMuZnJlZXplUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICBzaGllbGRSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy5zaGllbGRSZW1haW5pbmcgKiAxMCkgLyAxMCxcbiAgICAgIHNlbGVjdGVkQ3J5c3RhbElkOiBzZWwgPyBzZWwuZGF0YS5pZCA6IG51bGwsXG4gICAgICBzZWxlY3RlZExhYmVsOiBzZWwgPyBmb3JtYXRSYWRpY2FsKHNlbC5kYXRhLmNvZWZmLCBzZWwuZGF0YS5yYWRpY2FuZCkgOiBudWxsLFxuICAgICAgc2VsZWN0ZWRTaW1wbGlmaWVkOiBzZWwgPyBzZWwuZGF0YS5zaW1wbGlmaWVkIDogZmFsc2UsXG4gICAgICBhY3RpdmVDcnlzdGFsczogdGhpcy5jcnlzdGFscy5zaXplLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnN0YWJpbGl0eSAvIDI1KSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc3RhYmlsaXR5OiBNYXRoLnJvdW5kKHRoaXMuc3RhYmlsaXR5KSxcbiAgICAgICAgZW5lcmd5OiBNYXRoLnJvdW5kKHRoaXMuZW5lcmd5KSxcbiAgICAgICAgd2F2ZTogdGhpcy53YXZlLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldENyeXN0YWxzTGlzdCgpOiBDcnlzdGFsRGF0YVtdIHtcbiAgICByZXR1cm4gQXJyYXkuZnJvbSh0aGlzLmNyeXN0YWxzLnZhbHVlcygpKS5tYXAoKGUpID0+ICh7IC4uLmUuZGF0YSB9KSk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICBidXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUgeyBBYmlsaXR5SWQsIEdhbWVTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJlZmluZXJ5RXZlbnRzIHtcbiAgJ3N0YXRlLWNoYW5nZWQnOiAoc25hcHNob3Q6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgJ2Jhbm5lci1tZXNzYWdlJzogKHBheWxvYWQ6IHsgdGV4dDogc3RyaW5nOyB0b25lOiAnaW5mbycgfCAnc3VyZ2UnIHwgJ2ZyZWV6ZScgfCAnc2hpZWxkJzsgZHVyYXRpb25Ncz86IG51bWJlciB9KSA9PiB2b2lkO1xuICAnc3RhcnQtc2hpZnQnOiAoKSA9PiB2b2lkO1xuICAncmVzdGFydC1zaGlmdCc6ICgpID0+IHZvaWQ7XG4gICdhcHBseS1mYWN0b3InOiAocGF5bG9hZDogeyBzcXVhcmU6IG51bWJlcjsgc2NyZWVuWD86IG51bWJlcjsgc2NyZWVuWT86IG51bWJlciB9KSA9PiB2b2lkO1xuICAndHJpZ2dlci1hYmlsaXR5JzogKGFiaWxpdHk6IEFiaWxpdHlJZCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IGJ1cyA9IG5ldyBFdmVudEVtaXR0ZXI8UmVmaW5lcnlFdmVudHM+KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZWxlY3QnXG4gIHwgJ2V4dHJhY3QnXG4gIHwgJ3NpbXBsaWZ5J1xuICB8ICdtZXJnZSdcbiAgfCAnYm91bmNlJ1xuICB8ICdzdXJnZSdcbiAgfCAncHVsc2UnXG4gIHwgJ2ZyZWV6ZSdcbiAgfCAnc2hpZWxkJ1xuICB8ICdnYW1lb3Zlcic7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL3JlZmluZXJ5X2JnbS5tcDMnLFxuICBzZWxlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X3NlbGVjdC53YXYnLFxuICBleHRyYWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9leHRyYWN0LndhdicsXG4gIHNpbXBsaWZ5OiAnYXNzZXRzL2F1ZGlvL3NmeF9zaW1wbGlmeS53YXYnLFxuICBtZXJnZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWVyZ2Uud2F2JyxcbiAgYm91bmNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9ib3VuY2Uud2F2JyxcbiAgc3VyZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X3N1cmdlLndhdicsXG4gIHB1bHNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wdWxzZS53YXYnLFxuICBmcmVlemU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZyZWV6ZS53YXYnLFxuICBzaGllbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZC53YXYnLFxuICBnYW1lb3ZlcjogJ2Fzc2V0cy9hdWRpby9zZnhfZ2FtZW92ZXIud2F2Jyxcbn07XG5cbmNsYXNzIFJlZmluZXJ5QXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncmFkaWNhbF9yb290X3JlZmluZXJ5X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdE9uR2VzdHVyZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIGRlY29kZS9sb2FkIGZhaWx1cmVzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHJhdGU/OiBudW1iZXI7IHZvbHVtZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDEuMCxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMS4wLFxuICAgICAgaml0dGVyOiAwLjA0LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kID0gbmV3IFJlZmluZXJ5QXVkaW8oKTtcbiIsICJleHBvcnQgY29uc3QgUEVSRkVDVF9TUVVBUkVTID0gWzQsIDksIDE2LCAyNSwgMzYsIDQ5LCA2NCwgODFdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgQ09SRV9DT0xPUlM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7XG4gIDI6IDB4MzhmNmZmLCAvLyBjeWFuXG4gIDM6IDB4MzRmNWE4LCAvLyBlbWVyYWxkXG4gIDU6IDB4ZmJiZjI0LCAvLyBhbWJlclxuICA2OiAweGY0NzJiNiwgLy8gcm9zZS1tYWdlbnRhXG4gIDc6IDB4ODE4Y2Y4LCAvLyBpbmRpZ28tc2t5XG4gIDEwOiAweGEzZTYzNSwgLy8gbGltZVxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldENvcmVDb2xvcihjb3JlOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gQ09SRV9DT0xPUlNbY29yZV0gPz8gMHg3ZGQzZmM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDb3JlSGV4KGNvcmU6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IG51bSA9IGdldENvcmVDb2xvcihjb3JlKTtcbiAgcmV0dXJuIGAjJHtudW0udG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDYsICcwJyl9YDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSYWRpY2FsSW5mbyB7XG4gIGNvZWZmOiBudW1iZXI7XG4gIGNvcmU6IG51bWJlcjtcbiAgbGFyZ2VzdFNxdWFyZTogbnVtYmVyO1xuICBpc1NpbXBsaWZpZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhbmFseXplUmFkaWNhbChjb2VmZjogbnVtYmVyLCByYWRpY2FuZDogbnVtYmVyKTogUmFkaWNhbEluZm8ge1xuICBsZXQgbGFyZ2VzdFNxdWFyZSA9IDE7XG4gIGNvbnN0IG1heFJvb3QgPSBNYXRoLmZsb29yKE1hdGguc3FydChyYWRpY2FuZCkpO1xuICBmb3IgKGxldCByID0gbWF4Um9vdDsgciA+PSAyOyByLS0pIHtcbiAgICBjb25zdCBzcSA9IHIgKiByO1xuICAgIGlmIChyYWRpY2FuZCAlIHNxID09PSAwKSB7XG4gICAgICBsYXJnZXN0U3F1YXJlID0gc3E7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbiAgY29uc3QgY29yZSA9IHJhZGljYW5kIC8gbGFyZ2VzdFNxdWFyZTtcbiAgY29uc3Qgcm9vdCA9IE1hdGgucm91bmQoTWF0aC5zcXJ0KGxhcmdlc3RTcXVhcmUpKTtcbiAgcmV0dXJuIHtcbiAgICBjb2VmZjogY29lZmYgKiByb290LFxuICAgIGNvcmUsXG4gICAgbGFyZ2VzdFNxdWFyZSxcbiAgICBpc1NpbXBsaWZpZWQ6IGxhcmdlc3RTcXVhcmUgPT09IDEsXG4gIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRmFjdG9yUmVzdWx0IHtcbiAgdmFsaWQ6IGJvb2xlYW47XG4gIG5ld0NvZWZmOiBudW1iZXI7XG4gIG5ld1JhZGljYW5kOiBudW1iZXI7XG4gIGV4dHJhY3RlZFJvb3Q6IG51bWJlcjtcbiAgaXNOb3dTaW1wbGlmaWVkOiBib29sZWFuO1xuICB3YXNNYXhGYWN0b3I6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseVNxdWFyZUZhY3RvcihcbiAgY29lZmY6IG51bWJlcixcbiAgcmFkaWNhbmQ6IG51bWJlcixcbiAgc3F1YXJlOiBudW1iZXIsXG4pOiBGYWN0b3JSZXN1bHQge1xuICBpZiAoc3F1YXJlIDw9IDEgfHwgcmFkaWNhbmQgJSBzcXVhcmUgIT09IDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgbmV3Q29lZmY6IGNvZWZmLFxuICAgICAgbmV3UmFkaWNhbmQ6IHJhZGljYW5kLFxuICAgICAgZXh0cmFjdGVkUm9vdDogMSxcbiAgICAgIGlzTm93U2ltcGxpZmllZDogZmFsc2UsXG4gICAgICB3YXNNYXhGYWN0b3I6IGZhbHNlLFxuICAgIH07XG4gIH1cbiAgY29uc3QgZXh0cmFjdGVkUm9vdCA9IE1hdGgucm91bmQoTWF0aC5zcXJ0KHNxdWFyZSkpO1xuICBjb25zdCBuZXdDb2VmZiA9IGNvZWZmICogZXh0cmFjdGVkUm9vdDtcbiAgY29uc3QgbmV3UmFkaWNhbmQgPSByYWRpY2FuZCAvIHNxdWFyZTtcbiAgY29uc3QgYWZ0ZXIgPSBhbmFseXplUmFkaWNhbChuZXdDb2VmZiwgbmV3UmFkaWNhbmQpO1xuICByZXR1cm4ge1xuICAgIHZhbGlkOiB0cnVlLFxuICAgIG5ld0NvZWZmLFxuICAgIG5ld1JhZGljYW5kLFxuICAgIGV4dHJhY3RlZFJvb3QsXG4gICAgaXNOb3dTaW1wbGlmaWVkOiBhZnRlci5pc1NpbXBsaWZpZWQsXG4gICAgd2FzTWF4RmFjdG9yOiBhZnRlci5pc1NpbXBsaWZpZWQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRSYWRpY2FsKGNvZWZmOiBudW1iZXIsIHJhZGljYW5kOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAocmFkaWNhbmQgPT09IDEpIHtcbiAgICByZXR1cm4gYCR7Y29lZmZ9YDtcbiAgfVxuICByZXR1cm4gY29lZmYgPiAxID8gYCR7Y29lZmZ9XHUyMjFBJHtyYWRpY2FuZH1gIDogYFx1MjIxQSR7cmFkaWNhbmR9YDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDcnlzdGFsU3BlYyB7XG4gIGNvZWZmOiBudW1iZXI7XG4gIHJhZGljYW5kOiBudW1iZXI7XG59XG5cbi8vIEN1cmF0ZWQgZWR1Y2F0aW9uYWwgcG9vbCBncm91cGVkIGJ5IHJhZGljYWwgY29yZSBhbmQgZGlmZmljdWx0eSB0aWVyXG5jb25zdCBSQURJQ0FORF9CWV9DT1JFOiBSZWNvcmQ8bnVtYmVyLCB7IHRpZXI6IG51bWJlcjsgcmFkaWNhbmQ6IG51bWJlcjsgY29lZmY/OiBudW1iZXIgfVtdPiA9IHtcbiAgMjogW1xuICAgIHsgdGllcjogMSwgcmFkaWNhbmQ6IDggfSxcbiAgICB7IHRpZXI6IDEsIHJhZGljYW5kOiAxOCB9LFxuICAgIHsgdGllcjogMSwgcmFkaWNhbmQ6IDMyIH0sXG4gICAgeyB0aWVyOiAxLCByYWRpY2FuZDogNTAgfSxcbiAgICB7IHRpZXI6IDEsIHJhZGljYW5kOiA3MiB9LFxuICAgIHsgdGllcjogMiwgcmFkaWNhbmQ6IDk4IH0sXG4gICAgeyB0aWVyOiAyLCByYWRpY2FuZDogMTI4IH0sXG4gICAgeyB0aWVyOiAzLCByYWRpY2FuZDogMTYyIH0sXG4gICAgeyB0aWVyOiAzLCByYWRpY2FuZDogMTgsIGNvZWZmOiAyIH0sXG4gIF0sXG4gIDM6IFtcbiAgICB7IHRpZXI6IDEsIHJhZGljYW5kOiAxMiB9LFxuICAgIHsgdGllcjogMSwgcmFkaWNhbmQ6IDI3IH0sXG4gICAgeyB0aWVyOiAxLCByYWRpY2FuZDogNDggfSxcbiAgICB7IHRpZXI6IDEsIHJhZGljYW5kOiA3NSB9LFxuICAgIHsgdGllcjogMiwgcmFkaWNhbmQ6IDEwOCB9LFxuICAgIHsgdGllcjogMiwgcmFkaWNhbmQ6IDE0NyB9LFxuICAgIHsgdGllcjogMywgcmFkaWNhbmQ6IDE5MiB9LFxuICAgIHsgdGllcjogMywgcmFkaWNhbmQ6IDEyLCBjb2VmZjogMiB9LFxuICBdLFxuICA1OiBbXG4gICAgeyB0aWVyOiAxLCByYWRpY2FuZDogMjAgfSxcbiAgICB7IHRpZXI6IDEsIHJhZGljYW5kOiA0NSB9LFxuICAgIHsgdGllcjogMiwgcmFkaWNhbmQ6IDgwIH0sXG4gICAgeyB0aWVyOiAyLCByYWRpY2FuZDogMTI1IH0sXG4gICAgeyB0aWVyOiAzLCByYWRpY2FuZDogMTgwIH0sXG4gICAgeyB0aWVyOiAzLCByYWRpY2FuZDogMjAsIGNvZWZmOiAzIH0sXG4gIF0sXG4gIDY6IFtcbiAgICB7IHRpZXI6IDIsIHJhZGljYW5kOiAyNCB9LFxuICAgIHsgdGllcjogMiwgcmFkaWNhbmQ6IDU0IH0sXG4gICAgeyB0aWVyOiAyLCByYWRpY2FuZDogOTYgfSxcbiAgICB7IHRpZXI6IDMsIHJhZGljYW5kOiAxNTAgfSxcbiAgXSxcbiAgNzogW1xuICAgIHsgdGllcjogMiwgcmFkaWNhbmQ6IDI4IH0sXG4gICAgeyB0aWVyOiAyLCByYWRpY2FuZDogNjMgfSxcbiAgICB7IHRpZXI6IDMsIHJhZGljYW5kOiAxMTIgfSxcbiAgICB7IHRpZXI6IDMsIHJhZGljYW5kOiAxNzUgfSxcbiAgXSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUNyeXN0YWxTcGVjKHdhdmU6IG51bWJlciwgZXhpc3RpbmdDb3JlczogbnVtYmVyW10pOiBDcnlzdGFsU3BlYyB7XG4gIGNvbnN0IG1heFRpZXIgPSB3YXZlIDw9IDEgPyAxIDogd2F2ZSA8PSAzID8gMiA6IDM7XG4gIGNvbnN0IGF2YWlsYWJsZUNvcmVzID0gd2F2ZSA8PSAxID8gWzIsIDMsIDVdIDogd2F2ZSA8PSAyID8gWzIsIDMsIDUsIDZdIDogWzIsIDMsIDUsIDYsIDddO1xuXG4gIC8vIEJpYXMgNjglIHRvd2FyZCBtYXRjaGluZyBhbiBleGlzdGluZyBjb3JlIG9uIHRoZSBib2FyZCBzbyBtZXJnZWFibGUgcGFpcnMgZm9ybSBuYXR1cmFsbHlcbiAgbGV0IGNob3NlbkNvcmU6IG51bWJlcjtcbiAgY29uc3QgdmFsaWRFeGlzdGluZyA9IGV4aXN0aW5nQ29yZXMuZmlsdGVyKChjKSA9PiBhdmFpbGFibGVDb3Jlcy5pbmNsdWRlcyhjKSk7XG4gIGlmICh2YWxpZEV4aXN0aW5nLmxlbmd0aCA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuNjgpIHtcbiAgICBjaG9zZW5Db3JlID0gdmFsaWRFeGlzdGluZ1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB2YWxpZEV4aXN0aW5nLmxlbmd0aCldO1xuICB9IGVsc2Uge1xuICAgIGNob3NlbkNvcmUgPSBhdmFpbGFibGVDb3Jlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhdmFpbGFibGVDb3Jlcy5sZW5ndGgpXTtcbiAgfVxuXG4gIGNvbnN0IGNhbmRpZGF0ZXMgPSAoUkFESUNBTkRfQllfQ09SRVtjaG9zZW5Db3JlXSA/PyBSQURJQ0FORF9CWV9DT1JFWzJdKS5maWx0ZXIoXG4gICAgKGl0ZW0pID0+IGl0ZW0udGllciA8PSBtYXhUaWVyLFxuICApO1xuICBjb25zdCBwaWNrID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICByZXR1cm4ge1xuICAgIGNvZWZmOiBwaWNrLmNvZWZmID8/IDEsXG4gICAgcmFkaWNhbmQ6IHBpY2sucmFkaWNhbmQsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgYnVzIH0gZnJvbSAnLi9ldmVudHMnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFBFUkZFQ1RfU1FVQVJFUyB9IGZyb20gJy4vbWF0aCc7XG5pbXBvcnQgdHlwZSB7IEFiaWxpdHlJZCwgR2FtZVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFdhdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhdmUnKSE7XG4gIHByaXZhdGUgaHVkQ29tYm8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvbWJvJykhO1xuICBwcml2YXRlIGh1ZFN0YWJpbGl0eVBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhYmlsaXR5LXBjdCcpITtcbiAgcHJpdmF0ZSBzdGFiaWxpdHlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWJpbGl0eS1maWxsJykhO1xuICBwcml2YXRlIGh1ZFN1cmdlUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdXJnZS1wY3QnKSE7XG4gIHByaXZhdGUgc3VyZ2VGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1cmdlLWZpbGwnKSE7XG4gIHByaXZhdGUgc2VsZWN0ZWRSZWFkb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbGVjdGVkLXJlYWRvdXQnKSE7XG5cbiAgcHJpdmF0ZSBmYWN0b3JSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjdG9yLXJvdycpITtcbiAgcHJpdmF0ZSBkcmFnR2hvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjdG9yLWRyYWctZ2hvc3QnKSE7XG4gIHByaXZhdGUgZHJhZ0dob3N0U3EgPSB0aGlzLmRyYWdHaG9zdC5xdWVyeVNlbGVjdG9yKCcuZ2hvc3Qtc3EnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3RSb290ID0gdGhpcy5kcmFnR2hvc3QucXVlcnlTZWxlY3RvcignLmdob3N0LXJvb3QnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QnKSE7XG5cbiAgcHJpdmF0ZSBnb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICBwcml2YXRlIGdvV2F2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby13YXZlJykhO1xuICBwcml2YXRlIGdvU3RhYmlsaXplZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zdGFiaWxpemVkJykhO1xuICBwcml2YXRlIGdvQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iZXN0JykhO1xuXG4gIHByaXZhdGUgYnRuUHVsc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXB1bHNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRnJlZXplID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mcmVlemUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TaGllbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNoaWVsZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVuZXJneUNlbGxzOiBIVE1MRWxlbWVudFtdID0gQXJyYXkuZnJvbShcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcuZW5lcmd5LWNlbGwtZmlsbCcpLFxuICApIGFzIEhUTUxFbGVtZW50W107XG5cbiAgcHJpdmF0ZSBiYW5uZXJUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0U2NyZWVuOiBHYW1lU25hcHNob3RbJ3NjcmVlbiddID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBkcmFnZ2luZ1NxdWFyZTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZGlkRHJhZ01vdmUgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmJ1aWxkRmFjdG9yQnV0dG9ucygpO1xuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUljb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRGYWN0b3JCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuZmFjdG9yUm93LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc3Egb2YgUEVSRkVDVF9TUVVBUkVTKSB7XG4gICAgICBjb25zdCByb290ID0gTWF0aC5yb3VuZChNYXRoLnNxcnQoc3EpKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZmFjdG9yLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5zcXVhcmUgPSBTdHJpbmcoc3EpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInNxLW51bVwiPiR7c3F9PC9zcGFuPjxzcGFuIGNsYXNzPVwic3Etcm9vdFwiPlx1MjIxQT0ke3Jvb3R9PC9zcGFuPmA7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmRyYWdnaW5nU3F1YXJlID0gc3E7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGV2LmNsaWVudFg7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGV2LmNsaWVudFk7XG4gICAgICAgIHRoaXMuZGlkRHJhZ01vdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5kcmFnR2hvc3RTcS50ZXh0Q29udGVudCA9IFN0cmluZyhzcSk7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0Um9vdC50ZXh0Q29udGVudCA9IGBcdTIyMUE9JHtyb290fWA7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5mYWN0b3JSb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nU3F1YXJlID09PSBudWxsKSByZXR1cm47XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChldi5jbGllbnRYIC0gdGhpcy5kcmFnU3RhcnRYLCBldi5jbGllbnRZIC0gdGhpcy5kcmFnU3RhcnRZKTtcbiAgICAgIGlmIChkaXN0ID4gMTApIHtcbiAgICAgICAgdGhpcy5kaWREcmFnTW92ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZXYuY2xpZW50WH1weGA7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2V2LmNsaWVudFl9cHhgO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChldikgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdTcXVhcmUgPT09IG51bGwpIHJldHVybjtcbiAgICAgIGNvbnN0IHNxID0gdGhpcy5kcmFnZ2luZ1NxdWFyZTtcbiAgICAgIHRoaXMuZHJhZ2dpbmdTcXVhcmUgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnR2hvc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICAgIGlmICh0aGlzLmRpZERyYWdNb3ZlKSB7XG4gICAgICAgIGJ1cy5lbWl0KCdhcHBseS1mYWN0b3InLCB7IHNxdWFyZTogc3EsIHNjcmVlblg6IGV2LmNsaWVudFgsIHNjcmVlblk6IGV2LmNsaWVudFkgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBidXMuZW1pdCgnYXBwbHktZmFjdG9yJywgeyBzcXVhcmU6IHNxIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGJ1cy5lbWl0KCdzdGFydC1zaGlmdCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYnVzLmVtaXQoJ3Jlc3RhcnQtc2hpZnQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgc291bmQuaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUljb24oKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGFiaWxpdHlCdXR0b25zOiBbSFRNTEJ1dHRvbkVsZW1lbnQsIEFiaWxpdHlJZF1bXSA9IFtcbiAgICAgIFt0aGlzLmJ0blB1bHNlLCAncHVsc2UnXSxcbiAgICAgIFt0aGlzLmJ0bkZyZWV6ZSwgJ2ZyZWV6ZSddLFxuICAgICAgW3RoaXMuYnRuU2hpZWxkLCAnc2hpZWxkJ10sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgW2J0biwgaWRdIG9mIGFiaWxpdHlCdXR0b25zKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGJ1cy5lbWl0KCd0cmlnZ2VyLWFiaWxpdHknLCBpZCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZXYua2V5LnRvTG93ZXJDYXNlKCk7XG5cbiAgICAgIGlmICh0aGlzLmxhc3RTY3JlZW4gPT09ICd0aXRsZScgJiYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgYnVzLmVtaXQoJ3N0YXJ0LXNoaWZ0Jyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmxhc3RTY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJyB8fCBrZXkgPT09ICdyJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgYnVzLmVtaXQoJ3Jlc3RhcnQtc2hpZnQnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubGFzdFNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChrZXkgPT09ICdxJykge1xuICAgICAgICBidXMuZW1pdCgndHJpZ2dlci1hYmlsaXR5JywgJ3B1bHNlJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChrZXkgPT09ICd3Jykge1xuICAgICAgICBidXMuZW1pdCgndHJpZ2dlci1hYmlsaXR5JywgJ2ZyZWV6ZScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoa2V5ID09PSAnZScpIHtcbiAgICAgICAgYnVzLmVtaXQoJ3RyaWdnZXItYWJpbGl0eScsICdzaGllbGQnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBOdW1iZXIga2V5cyAyLi45IGFwcGx5IHBlcmZlY3Qgc3F1YXJlcyA0Li44MVxuICAgICAgY29uc3QgbnVtID0gTnVtYmVyKGtleSk7XG4gICAgICBpZiAoTnVtYmVyLmlzSW50ZWdlcihudW0pICYmIG51bSA+PSAyICYmIG51bSA8PSA5KSB7XG4gICAgICAgIGJ1cy5lbWl0KCdhcHBseS1mYWN0b3InLCB7IHNxdWFyZTogbnVtICogbnVtIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgYnVzLm9uKCdzdGF0ZS1jaGFuZ2VkJywgKHNuYXApID0+IHRoaXMucmVuZGVyU3RhdGUoc25hcCkpO1xuICAgIGJ1cy5vbignYmFubmVyLW1lc3NhZ2UnLCAocGF5bG9hZCkgPT4gdGhpcy5zaG93QmFubmVyKHBheWxvYWQudGV4dCwgcGF5bG9hZC50b25lLCBwYXlsb2FkLmR1cmF0aW9uTXMpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVJY29uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gc291bmQuaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB0aGlzLmJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcihcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgdG9uZTogJ2luZm8nIHwgJ3N1cmdlJyB8ICdmcmVlemUnIHwgJ3NoaWVsZCcsXG4gICAgZHVyYXRpb25NcyA9IDI2MDAsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSAnJztcbiAgICBpZiAodG9uZSAhPT0gJ2luZm8nKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QuYWRkKHRvbmUpO1xuICAgIH1cbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmICh0aGlzLmJhbm5lclRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJhbm5lclRpbWVvdXQgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0ZShzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTY3JlZW4gPSBzbmFwLnNjcmVlbjtcblxuICAgIC8vIFNjcmVlbiB2aXNpYmlsaXR5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcblxuICAgIGlmIChzbmFwLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0LnRleHRDb250ZW50ID0gYEJlc3QgU2hpZnQ6ICR7c25hcC5iZXN0U2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgICAgdGhpcy50aXRsZUJlc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBzbmFwLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgICB0aGlzLmdvV2F2ZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLndhdmUpO1xuICAgICAgdGhpcy5nb1N0YWJpbGl6ZWQudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zdGFiaWxpemVkQ291bnQpO1xuICAgICAgdGhpcy5nb0Jlc3QudGV4dENvbnRlbnQgPSBgQmVzdCBTaGlmdDogJHtzbmFwLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gVG9wIEhVRCB2YWx1ZXNcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gc25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMuaHVkV2F2ZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLndhdmUpO1xuICAgIHRoaXMuaHVkQ29tYm8udGV4dENvbnRlbnQgPSBgeCR7c25hcC5jb21ib31gO1xuXG4gICAgLy8gU3RhYmlsaXR5IGJhclxuICAgIHRoaXMuaHVkU3RhYmlsaXR5UGN0LnRleHRDb250ZW50ID0gYCR7c25hcC5zdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5zdGFiaWxpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5zdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5zdGFiaWxpdHlGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBzbmFwLnN0YWJpbGl0eSA8PSA1NSAmJiBzbmFwLnN0YWJpbGl0eSA+IDI4KTtcbiAgICB0aGlzLnN0YWJpbGl0eUZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnY3JpdGljYWwnLCBzbmFwLnN0YWJpbGl0eSA8PSAyOCk7XG4gICAgdGhpcy5odWRTdGFiaWxpdHlQY3Quc3R5bGUuY29sb3IgPVxuICAgICAgc25hcC5zdGFiaWxpdHkgPD0gMjggPyAnI2ZmNGQ2ZCcgOiBzbmFwLnN0YWJpbGl0eSA8PSA1NSA/ICcjZmJiZjI0JyA6ICcjMzRmNWE4JztcblxuICAgIC8vIFN1cmdlIGdhdWdlXG4gICAgdGhpcy5odWRTdXJnZVBjdC50ZXh0Q29udGVudCA9IHNuYXAuc3VyZ2VBY3RpdmUgPyAnU1VSR0UhJyA6IGAke3NuYXAuc3VyZ2VQcm9ncmVzc30lYDtcbiAgICB0aGlzLnN1cmdlRmlsbC5zdHlsZS53aWR0aCA9IGAke3NuYXAuc3VyZ2VBY3RpdmUgPyAxMDAgOiBzbmFwLnN1cmdlUHJvZ3Jlc3N9JWA7XG5cbiAgICAvLyBTZWxlY3RlZCBjcnlzdGFsIGhlbHBlciByZWFkb3V0XG4gICAgaWYgKHNuYXAuc2VsZWN0ZWRMYWJlbCkge1xuICAgICAgaWYgKHNuYXAuc2VsZWN0ZWRTaW1wbGlmaWVkKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7c25hcC5zZWxlY3RlZExhYmVsfSByZWFkeSBcdTIwMTQgZHJhZyBvciB0YXAgYSBtYXRjaGluZyBjb3JlYDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFJlYWRvdXQuc3R5bGUuY29sb3IgPSAnIzM0ZjVhOCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbGVjdGVkUmVhZG91dC50ZXh0Q29udGVudCA9IGBGYWN0b3JpbmcgJHtzbmFwLnNlbGVjdGVkTGFiZWx9IFx1MjAxNCB0YXAgb3IgZHJhZyBhIHNxdWFyZWA7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRSZWFkb3V0LnN0eWxlLmNvbG9yID0gJyMzOGY2ZmYnO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGVkUmVhZG91dC50ZXh0Q29udGVudCA9ICdUYXAgb3IgZHJhZyBhIHNxdWFyZSBvbnRvIGFueSB2aW9sZXQgY3J5c3RhbCc7XG4gICAgICB0aGlzLnNlbGVjdGVkUmVhZG91dC5zdHlsZS5jb2xvciA9ICcjOTRhOWM0JztcbiAgICB9XG5cbiAgICAvLyBFbmVyZ3kgY2VsbHMgKDMgY2VsbHMgb2YgMTAwIGVhY2gpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmVuZXJneUNlbGxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjZWxsRmlsbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc25hcC5lbmVyZ3kgLSBpICogMTAwKSk7XG4gICAgICB0aGlzLmVuZXJneUNlbGxzW2ldLnN0eWxlLndpZHRoID0gYCR7Y2VsbEZpbGx9JWA7XG4gICAgfVxuXG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICBjb25zdCBoYXNDaGFyZ2UgPSBzbmFwLmVuZXJneSA+PSAxMDA7XG4gICAgdGhpcy5idG5QdWxzZS5kaXNhYmxlZCA9ICFoYXNDaGFyZ2UgfHwgc25hcC5hY3RpdmVDcnlzdGFscyA9PT0gMDtcbiAgICB0aGlzLmJ0blB1bHNlLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgaGFzQ2hhcmdlICYmIHNuYXAuYWN0aXZlQ3J5c3RhbHMgPiAwKTtcbiAgICBjb25zdCBwdWxzZUtleSA9IHRoaXMuYnRuUHVsc2UucXVlcnlTZWxlY3RvcignLmFiaWxpdHkta2V5JykhO1xuICAgIHB1bHNlS2V5LnRleHRDb250ZW50ID0gaXNUb3VjaCA/ICdDbGVhcicgOiAnW1FdIENsZWFyJztcblxuICAgIHRoaXMuYnRuRnJlZXplLmRpc2FibGVkID0gIWhhc0NoYXJnZTtcbiAgICB0aGlzLmJ0bkZyZWV6ZS5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeScsIGhhc0NoYXJnZSk7XG4gICAgdGhpcy5idG5GcmVlemUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5mcmVlemVSZW1haW5pbmcgPiAwKTtcbiAgICBjb25zdCBmcmVlemVLZXkgPSB0aGlzLmJ0bkZyZWV6ZS5xdWVyeVNlbGVjdG9yKCcuYWJpbGl0eS1rZXknKSE7XG4gICAgZnJlZXplS2V5LnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAuZnJlZXplUmVtYWluaW5nID4gMCA/IGAke01hdGguY2VpbChzbmFwLmZyZWV6ZVJlbWFpbmluZyl9c2AgOiBpc1RvdWNoID8gJzEwcycgOiAnW1ddIDEwcyc7XG5cbiAgICB0aGlzLmJ0blNoaWVsZC5kaXNhYmxlZCA9ICFoYXNDaGFyZ2U7XG4gICAgdGhpcy5idG5TaGllbGQuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBoYXNDaGFyZ2UpO1xuICAgIHRoaXMuYnRuU2hpZWxkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc2hpZWxkUmVtYWluaW5nID4gMCk7XG4gICAgY29uc3Qgc2hpZWxkS2V5ID0gdGhpcy5idG5TaGllbGQucXVlcnlTZWxlY3RvcignLmFiaWxpdHkta2V5JykhO1xuICAgIHNoaWVsZEtleS50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLnNoaWVsZFJlbWFpbmluZyA+IDAgPyBgJHtNYXRoLmNlaWwoc25hcC5zaGllbGRSZW1haW5pbmcpfXNgIDogaXNUb3VjaCA/ICcxMnMnIDogJ1tFXSAxMnMnO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxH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QUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxLQUFLO0FBQUEsSUFDZixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxVQUFNLFNBQXFCO0FBQUEsTUFDekIsSUFBSSxRQUFRO0FBQ1YsZUFBTyxNQUFNLFlBQVk7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFdBQVcsSUFBSSxHQUFHLENBQUM7QUFDdkQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLGVBQWUsRUFBRTtBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sT0FBTyxNQUFNO0FBQUEsTUFDckI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLE9BQU8sT0FBTztBQUFBLE1BQ3RCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsY0FBTSxjQUFjO0FBQUEsTUFDdEI7QUFBQSxNQUNBLGNBQWM7QUFDWixjQUFNLGNBQWM7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsWUFBWSxRQUFnQixXQUFvQjtBQUM5QyxlQUFPLE1BQU0scUJBQXFCLFFBQVEsU0FBUztBQUFBLE1BQ3JEO0FBQUEsTUFDQSxlQUFlLFNBQW9CO0FBQ2pDLGVBQU8sTUFBTSxlQUFlLE9BQU87QUFBQSxNQUNyQztBQUFBLE1BQ0EsY0FBYztBQUNaLGVBQU8sTUFBTSxnQkFBZ0I7QUFBQSxNQUMvQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFHZCxVQUFNLFlBQVksTUFBTSxVQUFrQixnQkFBZ0IsQ0FBQztBQUMzRCxVQUFNLFlBQVksT0FBTyxTQUFTLFNBQVMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sU0FBUyxDQUFDLElBQUk7QUFDcEYsVUFBTSxvQkFBb0IsV0FBVyxDQUFDLFlBQVk7QUFDaEQsV0FBSyxVQUFVLGdCQUFnQixPQUFPO0FBQUEsSUFDeEMsQ0FBQztBQUFBLEVBQ0g7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
