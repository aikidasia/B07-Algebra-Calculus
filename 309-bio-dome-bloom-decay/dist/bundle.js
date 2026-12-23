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

  // ../tmp/pf-build-phaser-shim-rEDCCC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-rEDCCC/phaser-global-shim.cjs"(exports, module) {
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
    bgm: "assets/audio/bgm_biodome.mp3",
    valve_click: "assets/audio/valve_click.wav",
    place_algae: "assets/audio/place_algae.wav",
    place_isotope: "assets/audio/place_isotope.wav",
    clear_cell: "assets/audio/clear_cell.wav",
    sunrise_chime: "assets/audio/sunrise_chime.wav",
    day_complete: "assets/audio/day_complete.wav",
    power_surge: "assets/audio/power_surge.wav",
    klaxon_warn: "assets/audio/klaxon_warn.wav",
    victory_fanfare: "assets/audio/victory_fanfare.wav",
    fail_alarm: "assets/audio/fail_alarm.wav"
  };
  var BioDomeAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "biodome_bloom_decay_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    playValveClick() {
      this.audio.playSfx("valve_click", { volume: 0.65, jitter: 0.06 });
    }
    playPlaceAlgae() {
      this.audio.playSfx("place_algae", { volume: 0.72, jitter: 0.05 });
    }
    playPlaceIsotope() {
      this.audio.playSfx("place_isotope", { volume: 0.72, jitter: 0.05 });
    }
    playClear() {
      this.audio.playSfx("clear_cell", { volume: 0.65 });
    }
    playSunrise() {
      this.audio.playSfx("sunrise_chime", { volume: 0.78 });
    }
    playDayComplete() {
      this.audio.playSfx("day_complete", { volume: 0.75 });
    }
    playPowerSurge() {
      this.audio.playSfx("power_surge", { volume: 0.8 });
    }
    playKlaxon() {
      this.audio.playSfx("klaxon_warn", { volume: 0.68, minGapMs: 900 });
    }
    playVictory() {
      this.audio.playSfx("victory_fanfare", { volume: 0.82 });
    }
    playFail() {
      this.audio.playSfx("fail_alarm", { volume: 0.8 });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/BioDomeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var GRID_COLS = 5;
  var GRID_ROWS = 4;
  var TOTAL_SECTORS = GRID_COLS * GRID_ROWS;
  var MAX_DAYS = 6;
  var O2_START = 21;
  var O2_SAFE_MIN = 18;
  var O2_SAFE_MAX = 24;
  var O2_LETHAL_MIN = 10;
  var O2_LETHAL_MAX = 32;
  var ALGAE_INIT_MASS = 10;
  var ALGAE_MAX_MASS = 85;
  var ALGAE_O2_PER_DELTA = 0.5;
  var ISOTOPE_INIT_MASS = 14;
  var ISOTOPE_MIN_MASS = 0.8;
  var ISOTOPE_O2_PER_DELTA = 0.45;
  var BASELINE_O2_DRAIN = 1.2;
  var DAY_DURATION_SEC = 6;
  var MIN_RATE = 0.05;
  var MAX_RATE = 0.5;
  var COL_LETTERS = ["A", "B", "C", "D", "E"];
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function roundRate(r) {
    const stepped = Math.round(r * 20) / 20;
    return clamp(Number(stepped.toFixed(2)), MIN_RATE, MAX_RATE);
  }
  var BioDomeSimulation = class extends eventemitter3_default {
    screen = "title";
    day = 1;
    phase = "calibration";
    dayProgress = 0;
    speedMultiplier = 1;
    oxygen = O2_START;
    integrity = 100;
    medicinalYield = 0;
    score = 0;
    selectedSector = 6;
    // B2
    toolMode = "inspect";
    alertText = "";
    alertLevel = "none";
    failReason = "";
    paused = false;
    sectors = [];
    history = [];
    nextHistorySample = 0.1;
    klaxonCooldown = 0;
    rngState = 1337;
    constructor() {
      super();
      this.initGrid();
      this.seedStartingDome();
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    initGrid() {
      this.sectors = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const index = r * GRID_COLS + c;
          this.sectors.push({
            index,
            col: c,
            row: r,
            label: `${COL_LETTERS[c]}${r + 1}`,
            type: "empty",
            mass: 0,
            rate: 0.2,
            locked: false,
            wilted: false
          });
        }
      }
    }
    seedStartingDome() {
      for (const s of this.sectors) {
        s.type = "empty";
        s.mass = 0;
        s.rate = 0.2;
        s.locked = false;
        s.wilted = false;
      }
      this.setSectorRaw(6, "algae", ALGAE_INIT_MASS, 0.2);
      this.setSectorRaw(8, "algae", ALGAE_INIT_MASS, 0.25);
      this.setSectorRaw(11, "isotope", ISOTOPE_INIT_MASS, 0.2);
      this.setSectorRaw(13, "isotope", ISOTOPE_INIT_MASS, 0.2);
      this.day = 1;
      this.phase = "calibration";
      this.dayProgress = 0;
      this.speedMultiplier = 1;
      this.oxygen = O2_START;
      this.integrity = 100;
      this.medicinalYield = 0;
      this.score = 0;
      this.selectedSector = 6;
      this.toolMode = "inspect";
      this.alertText = "";
      this.alertLevel = "none";
      this.failReason = "";
      this.nextHistorySample = 0.1;
      this.klaxonCooldown = 0;
      this.history = [
        {
          time: 0,
          oxygen: this.oxygen,
          algaeMass: this.getTotalMass("algae"),
          isotopeMass: this.getTotalMass("isotope")
        }
      ];
    }
    setSectorRaw(index, type, mass, rate) {
      const s = this.sectors[index];
      if (!s) return;
      s.type = type;
      s.mass = mass;
      s.rate = roundRate(rate);
    }
    startNewMission() {
      this.rngState = Date.now() & 268435455 ^ 5913629;
      this.seedStartingDome();
      this.screen = "playing";
      this.emit("change", this.getSnapshot());
    }
    getTotalMass(type) {
      let sum = 0;
      for (const s of this.sectors) {
        if (s.type === type) sum += s.mass;
      }
      return sum;
    }
    isOutOfSafeLimits(o2 = this.oxygen) {
      return o2 < O2_SAFE_MIN || o2 > O2_SAFE_MAX;
    }
    setToolMode(mode) {
      this.toolMode = mode;
      this.emit("change", this.getSnapshot());
    }
    selectSector(index) {
      if (index < 0 || index >= TOTAL_SECTORS) return;
      this.selectedSector = index;
      this.emit("change", this.getSnapshot());
    }
    interactSector(index) {
      if (index < 0 || index >= TOTAL_SECTORS) return;
      this.selectedSector = index;
      if (this.screen !== "playing" || this.phase !== "calibration") {
        this.emit("change", this.getSnapshot());
        return;
      }
      const sector = this.sectors[index];
      if (this.toolMode === "inspect") {
        this.emit("change", this.getSnapshot());
        return;
      }
      if (sector.locked) {
        this.alertText = `Sector ${sector.label} is SURGE LOCKED for Day ${this.day}!`;
        this.alertLevel = "surge";
        this.emit("change", this.getSnapshot());
        return;
      }
      if (this.toolMode === "algae") {
        this.placeSector(index, "algae");
      } else if (this.toolMode === "isotope") {
        this.placeSector(index, "isotope");
      } else if (this.toolMode === "clear") {
        this.placeSector(index, "empty");
      }
    }
    placeSector(index, type) {
      if (this.screen !== "playing" || this.phase !== "calibration") return false;
      const s = this.sectors[index];
      if (!s || s.locked) return false;
      if (type === "empty") {
        if (s.type === "empty") return false;
        s.type = "empty";
        s.mass = 0;
        s.wilted = false;
      } else if (type === "algae") {
        if (s.type === "algae") return false;
        s.type = "algae";
        s.mass = ALGAE_INIT_MASS;
        s.rate = 0.2;
        s.wilted = this.isOutOfSafeLimits();
      } else if (type === "isotope") {
        if (s.type === "isotope") return false;
        s.type = "isotope";
        s.mass = ISOTOPE_INIT_MASS;
        s.rate = 0.2;
        s.wilted = false;
      }
      this.emit("change", this.getSnapshot());
      this.emit("place", index, type);
      return true;
    }
    setValveRate(index, rate) {
      if (this.screen !== "playing" || this.phase !== "calibration") return false;
      const s = this.sectors[index];
      if (!s || s.locked || s.type === "empty") return false;
      const clamped = roundRate(rate);
      if (Math.abs(clamped - s.rate) < 1e-3) return false;
      s.rate = clamped;
      this.emit("valve", index, clamped);
      this.emit("change", this.getSnapshot());
      return true;
    }
    toggleSpeed() {
      this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
      this.emit("change", this.getSnapshot());
    }
    startDay() {
      if (this.screen !== "playing" || this.phase !== "calibration") return false;
      this.phase = "simulating";
      this.dayProgress = 0;
      this.nextHistorySample = 0.1;
      this.klaxonCooldown = 0;
      if (this.alertLevel === "surge") {
        this.alertText = "";
        this.alertLevel = "none";
      }
      this.emit("sunrise", this.day);
      this.emit("change", this.getSnapshot());
      return true;
    }
    computeForecast() {
      let netO2 = -BASELINE_O2_DRAIN;
      let endAlgae = 0;
      let endIsotope = 0;
      let projectedYield = 0;
      const sectorForecasts = [];
      for (const s of this.sectors) {
        if (s.type === "algae") {
          const endMass = Math.min(ALGAE_MAX_MASS, s.mass * (1 + s.rate));
          const delta = endMass - s.mass;
          const o2Delta = delta * ALGAE_O2_PER_DELTA;
          netO2 += o2Delta;
          endAlgae += endMass;
          sectorForecasts.push({
            index: s.index,
            startMass: s.mass,
            endMass,
            deltaMass: delta,
            o2Delta,
            yieldDelta: 0
          });
        } else if (s.type === "isotope") {
          const endMass = Math.max(ISOTOPE_MIN_MASS, s.mass * (1 - s.rate));
          const delta = endMass - s.mass;
          const decayed = -delta;
          const o2Delta = -decayed * ISOTOPE_O2_PER_DELTA;
          netO2 += o2Delta;
          endIsotope += endMass;
          projectedYield += decayed;
          sectorForecasts.push({
            index: s.index,
            startMass: s.mass,
            endMass,
            deltaMass: delta,
            o2Delta,
            yieldDelta: decayed
          });
        } else {
          sectorForecasts.push({
            index: s.index,
            startMass: 0,
            endMass: 0,
            deltaMass: 0,
            o2Delta: 0,
            yieldDelta: 0
          });
        }
      }
      const endO2 = clamp(this.oxygen + netO2, 0, 40);
      let status = "safe";
      if (endO2 < O2_LETHAL_MIN + 2 || endO2 > O2_LETHAL_MAX - 2) {
        status = "danger";
      } else if (endO2 < O2_SAFE_MIN || endO2 > O2_SAFE_MAX) {
        status = "warn";
      }
      return {
        startO2: this.oxygen,
        endO2,
        netO2Delta: netO2,
        endAlgaeMass: endAlgae,
        endIsotopeMass: endIsotope,
        projectedYield,
        status,
        sectors: sectorForecasts
      };
    }
    step(dtSeconds) {
      if (this.paused || this.screen !== "playing" || this.phase !== "simulating") return;
      if (dtSeconds <= 0) return;
      const scaledDt = dtSeconds * this.speedMultiplier;
      const rawFrac = scaledDt / DAY_DURATION_SEC;
      const remaining = 1 - this.dayProgress;
      const stepFrac = Math.min(rawFrac, remaining);
      const outOfLimits = this.isOutOfSafeLimits();
      let o2Delta = -BASELINE_O2_DRAIN * stepFrac;
      for (const s of this.sectors) {
        if (s.type === "algae") {
          s.wilted = outOfLimits;
          const effectiveRate = outOfLimits ? s.rate * 0.55 : s.rate;
          const factor = Math.pow(1 + effectiveRate, stepFrac);
          const nextMass = Math.min(ALGAE_MAX_MASS, s.mass * factor);
          const delta = nextMass - s.mass;
          s.mass = nextMass;
          o2Delta += delta * ALGAE_O2_PER_DELTA;
        } else if (s.type === "isotope") {
          s.wilted = false;
          const factor = Math.pow(1 - s.rate, stepFrac);
          const nextMass = Math.max(ISOTOPE_MIN_MASS, s.mass * factor);
          const decayed = s.mass - nextMass;
          s.mass = nextMass;
          o2Delta -= decayed * ISOTOPE_O2_PER_DELTA;
          this.medicinalYield += decayed;
          this.score += decayed * 12;
        }
      }
      this.oxygen = clamp(this.oxygen + o2Delta, 0, 40);
      this.dayProgress += stepFrac;
      const nowOut = this.isOutOfSafeLimits();
      if (nowOut) {
        const overshoot = this.oxygen < O2_SAFE_MIN ? O2_SAFE_MIN - this.oxygen : this.oxygen - O2_SAFE_MAX;
        this.integrity = Math.max(0, this.integrity - (8 + overshoot * 5.5) * stepFrac);
        this.alertText = this.oxygen < O2_SAFE_MIN ? `O\u2082 HYPOXIA WARNING (${this.oxygen.toFixed(1)}%) \u2014 ALGAE WILTING!` : `O\u2082 HYPEROXIA OVERFLOW (${this.oxygen.toFixed(1)}%) \u2014 BIO-DOME STRESS!`;
        this.alertLevel = "danger";
        this.klaxonCooldown -= dtSeconds;
        if (this.klaxonCooldown <= 0) {
          this.klaxonCooldown = 1.65;
          this.emit("klaxon", this.oxygen);
        }
      } else if (this.alertLevel === "danger") {
        this.alertText = "";
        this.alertLevel = "none";
      }
      if (this.dayProgress >= this.nextHistorySample || this.dayProgress >= 1) {
        this.nextHistorySample = Math.min(1, this.nextHistorySample + 0.1);
        this.history.push({
          time: this.day - 1 + this.dayProgress,
          oxygen: this.oxygen,
          algaeMass: this.getTotalMass("algae"),
          isotopeMass: this.getTotalMass("isotope")
        });
      }
      if (this.integrity <= 0 || this.oxygen <= O2_LETHAL_MIN || this.oxygen >= O2_LETHAL_MAX) {
        this.integrity = 0;
        this.screen = "gameover";
        this.failReason = this.oxygen <= O2_LETHAL_MIN ? "Critical hypoxia: Oxygen dropped to lethal levels." : this.oxygen >= O2_LETHAL_MAX ? "Critical hyperoxia: Unchecked algae bloom triggered a pressure overflow." : "Habitat Integrity collapsed from prolonged out-of-limits oxygen exposure.";
        const snap = this.getSnapshot();
        this.emit("gameover", snap);
        this.emit("change", snap);
        return;
      }
      if (this.dayProgress >= 1 - 1e-6) {
        this.completeDay();
      } else {
        this.emit("change", this.getSnapshot());
      }
    }
    completeDay() {
      this.dayProgress = 1;
      if (!this.isOutOfSafeLimits()) {
        this.score += 150;
        this.integrity = Math.min(100, this.integrity + 5);
      }
      const finishedDay = this.day;
      this.emit("dayComplete", finishedDay);
      if (this.day >= MAX_DAYS) {
        this.score += Math.round(this.integrity * 5);
        this.screen = "victory";
        const snap = this.getSnapshot();
        this.emit("victory", snap);
        this.emit("change", snap);
        return;
      }
      this.day += 1;
      this.phase = "calibration";
      this.dayProgress = 0;
      for (const s of this.sectors) {
        s.locked = false;
        s.wilted = this.isOutOfSafeLimits();
      }
      const lockCount = this.day >= 4 ? 2 : 1;
      const lockedIndices = this.triggerPowerSurge(lockCount);
      if (lockedIndices.length > 0) {
        const labels = lockedIndices.map((idx) => this.sectors[idx].label).join(" & ");
        this.alertText = `POWER SURGE! Sector${lockedIndices.length > 1 ? "s" : ""} ${labels} valve${lockedIndices.length > 1 ? "s" : ""} locked for Day ${this.day}.`;
        this.alertLevel = "surge";
        this.emit("surge", lockedIndices);
      }
      this.emit("change", this.getSnapshot());
    }
    triggerPowerSurge(count) {
      const occupied = this.sectors.filter((s) => s.type !== "empty").map((s) => s.index);
      const pool = occupied.length >= count ? [...occupied] : this.sectors.map((s) => s.index);
      const chosen = [];
      for (let i = 0; i < count && pool.length > 0; i++) {
        const pickIdx = Math.floor(this.rand() * pool.length);
        const sectorIdx = pool.splice(pickIdx, 1)[0];
        this.sectors[sectorIdx].locked = true;
        chosen.push(sectorIdx);
      }
      return chosen;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        day: this.day,
        maxDays: MAX_DAYS,
        phase: this.phase,
        dayProgress: this.dayProgress,
        speedMultiplier: this.speedMultiplier,
        oxygen: this.oxygen,
        integrity: this.integrity,
        medicinalYield: this.medicinalYield,
        score: Math.round(this.score),
        selectedSector: this.selectedSector,
        toolMode: this.toolMode,
        alertText: this.alertText,
        alertLevel: this.alertLevel,
        isOutOfLimits: this.isOutOfSafeLimits(),
        failReason: this.failReason,
        sectors: this.sectors.map((s) => ({ ...s })),
        history: this.history,
        forecast: this.computeForecast()
      };
    }
  };

  // src/BioDomeScene.ts
  var BioDomeScene = class extends import_phaser.default.Scene {
    sim;
    bgImage;
    ambientShade;
    sunBeam;
    hazardBorder;
    electricGfx;
    cells = [];
    particles = [];
    particleTimer = 0;
    elapsed = 0;
    lastSnapshot = null;
    boundOnChange;
    boundOnPlace;
    boundOnSurge;
    boundOnResize;
    constructor() {
      super({ key: "BioDomeScene" });
    }
    bindSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("biodome_floor", "assets/backgrounds/biodome_floor.png");
      this.load.image("algae_healthy", "assets/sprites/algae_healthy.png");
      this.load.image("algae_wilted", "assets/sprites/algae_wilted.png");
      this.load.image("isotope_pod", "assets/sprites/isotope_pod.png");
      this.load.image("surge_lock", "assets/sprites/surge_lock.png");
    }
    create() {
      this.cells = [];
      this.particles = [];
      this.particleTimer = 0;
      this.elapsed = 0;
      this.bgImage = this.add.image(0, 0, "biodome_floor").setOrigin(0.5, 0.5).setDepth(0);
      this.ambientShade = this.add.rectangle(0, 0, 100, 100, 463648, 0.42).setOrigin(0, 0).setDepth(1);
      this.sunBeam = this.add.rectangle(0, 0, 140, 1e3, 16773299, 0).setOrigin(0.5, 0.5).setAngle(14).setDepth(2).setBlendMode(import_phaser.default.BlendModes.ADD);
      for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
        const container = this.add.container(0, 0).setDepth(5);
        const plate = this.add.graphics();
        const glowRing = this.add.graphics();
        const podSprite = this.add.image(0, 0, "algae_healthy").setOrigin(0.5, 0.5).setVisible(false);
        const lockSprite = this.add.image(0, 0, "surge_lock").setOrigin(0.5, 0.5).setVisible(false);
        const labelText = this.add.text(0, 0, this.sim.sectors[i].label, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          color: "#88a6b8",
          fontStyle: "bold"
        }).setOrigin(0, 0);
        const massText = this.add.text(0, 0, "", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          color: "#ffffff",
          fontStyle: "bold",
          stroke: "#07111a",
          strokeThickness: 3
        }).setOrigin(1, 0);
        const factorBg = this.add.graphics();
        const factorText = this.add.text(0, 0, "", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          color: "#051510",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, 0, 96, 96).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
        container.add([
          plate,
          glowRing,
          podSprite,
          lockSprite,
          labelText,
          massText,
          factorBg,
          factorText,
          hitZone
        ]);
        const cell = {
          index: i,
          container,
          plate,
          hitZone,
          podSprite,
          lockSprite,
          labelText,
          massText,
          factorText,
          factorBg,
          glowRing,
          cellSize: 100,
          hovered: false
        };
        hitZone.on("pointerover", () => {
          cell.hovered = true;
          this.redrawCellPlate(cell);
        });
        hitZone.on("pointerout", () => {
          cell.hovered = false;
          this.redrawCellPlate(cell);
        });
        hitZone.on("pointerdown", () => {
          if (this.sim.screen === "playing") {
            this.sim.interactSector(i);
          }
        });
        this.cells.push(cell);
      }
      this.electricGfx = this.add.graphics().setDepth(12);
      this.hazardBorder = this.add.graphics().setDepth(15);
      this.boundOnChange = (snap) => {
        this.lastSnapshot = snap;
        this.syncAllCells(snap);
      };
      this.boundOnPlace = (index, type) => {
        this.playPlacementJuice(index, type);
      };
      this.boundOnSurge = (indices) => {
        this.playSurgeJuice(indices);
      };
      this.boundOnResize = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.sim.on("change", this.boundOnChange);
      this.sim.on("place", this.boundOnPlace);
      this.sim.on("surge", this.boundOnSurge);
      this.scale.on("resize", this.boundOnResize);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.sim.off("change", this.boundOnChange);
        this.sim.off("place", this.boundOnPlace);
        this.sim.off("surge", this.boundOnSurge);
        this.scale.off("resize", this.boundOnResize);
      });
      this.lastSnapshot = this.sim.getSnapshot();
      this.layoutViewport(this.scale.width, this.scale.height);
      this.syncAllCells(this.lastSnapshot);
    }
    layoutViewport(width, height) {
      if (!this.bgImage) return;
      const bgTex = this.textures.get("biodome_floor").getSourceImage();
      const bgW = bgTex ? bgTex.width : 2048;
      const bgH = bgTex ? bgTex.height : 1024;
      const coverScale = Math.max(width / bgW, height / bgH);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);
      this.ambientShade.setSize(width, height);
      this.sunBeam.setSize(Math.max(120, width * 0.16), height * 1.6);
      const isCompact = width <= 920 || height <= 520;
      const consoleReserve = this.sim.screen === "title" ? 0 : width <= 680 ? 258 : isCompact ? 290 : 356;
      const topReserve = this.sim.screen === "title" ? 24 : isCompact ? 72 : 98;
      const bottomReserve = this.sim.screen === "title" ? 24 : isCompact ? 54 : 66;
      const sidePad = isCompact ? 12 : 24;
      const availW = Math.max(200, width - consoleReserve - sidePad * 2);
      const availH = Math.max(160, height - topReserve - bottomReserve);
      const gap = isCompact ? 6 : 10;
      const cellW = (availW - gap * (GRID_COLS - 1)) / GRID_COLS;
      const cellH = (availH - gap * (GRID_ROWS - 1)) / GRID_ROWS;
      const cellSize = Math.floor(Math.max(46, Math.min(cellW, cellH, 132)));
      const gridW = cellSize * GRID_COLS + gap * (GRID_COLS - 1);
      const gridH = cellSize * GRID_ROWS + gap * (GRID_ROWS - 1);
      const startX = sidePad + (availW - gridW) * 0.5 + cellSize * 0.5;
      const startY = topReserve + (availH - gridH) * 0.5 + cellSize * 0.5;
      for (const cell of this.cells) {
        const s = this.sim.sectors[cell.index];
        const cx = startX + s.col * (cellSize + gap);
        const cy = startY + s.row * (cellSize + gap);
        cell.cellSize = cellSize;
        cell.container.setPosition(cx, cy);
        cell.hitZone.setSize(cellSize, cellSize);
        const half = cellSize * 0.5;
        cell.labelText.setFontSize(cellSize < 70 ? 9 : 11).setPosition(-half + 5, -half + 4);
        cell.massText.setFontSize(cellSize < 70 ? 10 : 12).setPosition(half - 5, -half + 4);
        cell.factorText.setFontSize(cellSize < 70 ? 9 : 11).setPosition(0, half - (cellSize < 70 ? 9 : 11));
        this.redrawCellPlate(cell);
      }
      if (this.lastSnapshot) {
        this.syncAllCells(this.lastSnapshot);
      }
    }
    redrawCellPlate(cell) {
      const snap = this.lastSnapshot;
      const sector = snap ? snap.sectors[cell.index] : this.sim.sectors[cell.index];
      const isSelected = snap ? snap.selectedSector === cell.index : false;
      const half = cell.cellSize * 0.5;
      const radius = Math.max(6, Math.round(cell.cellSize * 0.11));
      cell.plate.clear();
      let fillColor = 792868;
      let fillAlpha = 0.78;
      let strokeColor = 3892600;
      let strokeWidth = 1.5;
      if (sector.type === "algae") {
        fillColor = sector.wilted ? 2497808 : 795677;
        strokeColor = sector.wilted ? 16234289 : 3133822;
      } else if (sector.type === "isotope") {
        fillColor = 794411;
        strokeColor = 3725045;
      }
      if (sector.locked) {
        strokeColor = 16234289;
        strokeWidth = 2.2;
      }
      if (cell.hovered && this.sim.screen === "playing") {
        fillAlpha = 0.92;
        strokeWidth = Math.max(strokeWidth, 2.2);
      }
      if (isSelected && this.sim.screen === "playing") {
        strokeColor = 16777215;
        strokeWidth = 2.8;
        fillAlpha = 0.94;
      }
      cell.plate.fillStyle(fillColor, fillAlpha);
      cell.plate.fillRoundedRect(-half, -half, cell.cellSize, cell.cellSize, radius);
      cell.plate.lineStyle(strokeWidth, strokeColor, 0.9);
      cell.plate.strokeRoundedRect(-half, -half, cell.cellSize, cell.cellSize, radius);
      if (isSelected && this.sim.screen === "playing") {
        const b = Math.min(14, cell.cellSize * 0.16);
        cell.plate.lineStyle(2.5, 7659732, 1);
        cell.plate.lineBetween(-half - 2, -half + b, -half - 2, -half - 2);
        cell.plate.lineBetween(-half - 2, -half - 2, -half + b, -half - 2);
        cell.plate.lineBetween(half - b, -half - 2, half + 2, -half - 2);
        cell.plate.lineBetween(half + 2, -half - 2, half + 2, -half + b);
        cell.plate.lineBetween(-half - 2, half - b, -half - 2, half + 2);
        cell.plate.lineBetween(-half - 2, half + 2, -half + b, half + 2);
        cell.plate.lineBetween(half - b, half + 2, half + 2, half + 2);
        cell.plate.lineBetween(half + 2, half - b, half + 2, half + 2);
      }
    }
    syncAllCells(snap) {
      for (const cell of this.cells) {
        const s = snap.sectors[cell.index];
        const sz = cell.cellSize;
        const half = sz * 0.5;
        this.redrawCellPlate(cell);
        if (s.type === "empty") {
          cell.podSprite.setVisible(false);
          cell.massText.setVisible(false);
          cell.factorText.setVisible(false);
          cell.factorBg.clear();
          cell.glowRing.clear();
        } else {
          cell.podSprite.setVisible(true);
          cell.massText.setVisible(true);
          cell.factorText.setVisible(true);
          const texKey = s.type === "algae" ? s.wilted || snap.isOutOfLimits ? "algae_wilted" : "algae_healthy" : "isotope_pod";
          if (cell.podSprite.texture.key !== texKey) {
            cell.podSprite.setTexture(texKey);
          }
          const massNorm = s.type === "algae" ? import_phaser.default.Math.Clamp(0.62 + s.mass / ALGAE_MAX_MASS * 0.3, 0.6, 0.86) : import_phaser.default.Math.Clamp(0.56 + s.mass / ISOTOPE_INIT_MASS * 0.24, 0.52, 0.82);
          const podScale = sz * massNorm / 256;
          cell.podSprite.setScale(podScale);
          cell.podSprite.setPosition(0, -2);
          if (s.type === "algae" && (s.wilted || snap.isOutOfLimits)) {
            cell.podSprite.setAlpha(0.92);
          } else if (s.type === "isotope" && s.mass <= 2) {
            cell.podSprite.setAlpha(0.55);
          } else {
            cell.podSprite.setAlpha(1);
          }
          cell.massText.setText(s.mass.toFixed(1));
          cell.massText.setColor(s.type === "algae" ? "#7ef7b6" : "#80e6ff");
          const mult = s.type === "algae" ? 1 + s.rate : 1 - s.rate;
          cell.factorText.setText(`\xD7${mult.toFixed(2)}`);
          const pillW = Math.min(sz - 12, cell.cellSize < 70 ? 44 : 54);
          const pillH = cell.cellSize < 70 ? 14 : 17;
          const pillY = half - pillH * 0.5 - 3;
          cell.factorText.setPosition(0, pillY);
          cell.factorBg.clear();
          const pillColor = s.locked ? 16234289 : s.type === "algae" ? s.wilted || snap.isOutOfLimits ? 15244077 : 3465351 : 3725045;
          cell.factorBg.fillStyle(pillColor, 0.92);
          cell.factorBg.fillRoundedRect(-pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, 5);
        }
        if (s.locked) {
          cell.lockSprite.setVisible(true);
          cell.lockSprite.setScale(sz * 0.96 / 256);
        } else {
          cell.lockSprite.setVisible(false);
        }
      }
    }
    playPlacementJuice(index, type) {
      const cell = this.cells[index];
      if (!cell) return;
      this.tweens.killTweensOf(cell.podSprite);
      if (type !== "empty") {
        const s = this.sim.sectors[index];
        const massNorm = type === "algae" ? import_phaser.default.Math.Clamp(0.62 + s.mass / ALGAE_MAX_MASS * 0.3, 0.6, 0.86) : import_phaser.default.Math.Clamp(0.56 + s.mass / ISOTOPE_INIT_MASS * 0.24, 0.52, 0.82);
        const targetScale = cell.cellSize * massNorm / 256;
        cell.podSprite.setScale(targetScale * 0.45);
        this.tweens.add({
          targets: cell.podSprite,
          scale: targetScale,
          duration: 210,
          ease: "Back.Out"
        });
      }
      const burstColor = type === "algae" ? 3465351 : type === "isotope" ? 3725045 : 16743291;
      this.spawnBurst(cell.container.x, cell.container.y, burstColor, 8);
    }
    playSurgeJuice(indices) {
      this.cameras.main.shake(220, 4e-3);
      for (const idx of indices) {
        const cell = this.cells[idx];
        if (!cell) continue;
        this.spawnBurst(cell.container.x, cell.container.y, 16234289, 12);
        const tag = this.add.text(cell.container.x, cell.container.y - cell.cellSize * 0.35, "SURGE LOCK!", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffe38f",
          stroke: "#0b141c",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(20);
        this.tweens.add({
          targets: tag,
          y: tag.y - 34,
          alpha: 0,
          duration: 1200,
          ease: "Cubic.Out",
          onComplete: () => tag.destroy()
        });
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 28 + Math.random() * 44;
        const arc = this.add.circle(x, y, 2.5 + Math.random() * 2, color, 0.9).setDepth(14);
        this.particles.push({
          gfx: arc,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      this.sim.step(dt);
      const snap = this.lastSnapshot;
      if (!snap) return;
      if (snap.phase === "simulating") {
        const sunArc = Math.sin(snap.dayProgress * Math.PI);
        this.ambientShade.setFillStyle(794154, 0.36 - sunArc * 0.24);
        this.sunBeam.setAlpha(sunArc * 0.14);
        this.sunBeam.setPosition(
          this.scale.width * (0.05 + snap.dayProgress * 0.72),
          this.scale.height * 0.5
        );
      } else {
        this.ambientShade.setFillStyle(463648, 0.44);
        this.sunBeam.setAlpha(0);
      }
      for (const cell of this.cells) {
        const s = snap.sectors[cell.index];
        if (s.type === "algae" && cell.podSprite.visible) {
          const spinSpeed = snap.phase === "simulating" ? 0.45 + s.rate * 1.4 : 0.16;
          cell.podSprite.rotation += dt * spinSpeed * (s.wilted ? 0.3 : 1);
        } else if (s.type === "isotope" && cell.podSprite.visible) {
          cell.podSprite.rotation = Math.sin(this.elapsed * 1.4 + cell.index) * 0.05;
        }
      }
      this.particleTimer += dt;
      const spawnInterval = snap.phase === "simulating" ? 0.12 : 0.34;
      if (this.particleTimer >= spawnInterval && this.particles.length < 48) {
        this.particleTimer = 0;
        const active = snap.sectors.filter((s) => s.type !== "empty");
        if (active.length > 0) {
          const pick = active[Math.floor(Math.random() * active.length)];
          const cell = this.cells[pick.index];
          if (cell) {
            const spread = cell.cellSize * 0.26;
            const px = cell.container.x + (Math.random() - 0.5) * spread * 2;
            const py = cell.container.y + (Math.random() - 0.5) * spread;
            const color = pick.type === "algae" ? snap.isOutOfLimits ? 16234289 : 6225840 : 7136255;
            const arc = this.add.circle(px, py, 2 + Math.random() * 2.2, color, 0.78).setDepth(11);
            this.particles.push({
              gfx: arc,
              vx: (Math.random() - 0.5) * 10,
              vy: -18 - Math.random() * 20,
              life: 0,
              maxLife: 0.7 + Math.random() * 0.4
            });
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.gfx.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        p.gfx.setAlpha(1 - p.life / p.maxLife);
      }
      this.electricGfx.clear();
      for (const cell of this.cells) {
        const s = snap.sectors[cell.index];
        if (!s.locked) continue;
        if (Math.sin(this.elapsed * 22 + cell.index * 3) > -0.25) {
          const half = cell.cellSize * 0.44;
          const cx = cell.container.x;
          const cy = cell.container.y;
          this.electricGfx.lineStyle(1.6, 7140095, 0.75);
          this.electricGfx.beginPath();
          this.electricGfx.moveTo(cx - half, cy - half);
          this.electricGfx.lineTo(
            cx + (Math.random() - 0.5) * 14,
            cy - half + (Math.random() - 0.5) * 8
          );
          this.electricGfx.lineTo(cx + half, cy - half);
          this.electricGfx.strokePath();
        }
      }
      this.hazardBorder.clear();
      if (snap.isOutOfLimits && snap.screen === "playing") {
        const pulse = 0.28 + 0.28 * Math.sin(this.elapsed * 8.5);
        this.hazardBorder.lineStyle(10, 16731469, pulse);
        this.hazardBorder.strokeRect(5, 5, this.scale.width - 10, this.scale.height - 10);
      }
    }
  };

  // src/chart.ts
  var TelemetryChart = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for telemetry chart");
      }
      this.ctx = ctx;
    }
    render(snap) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(180, Math.round(rect.width || 300));
      const cssH = Math.max(72, Math.round(rect.height || 120));
      if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
        this.canvas.width = Math.round(cssW * dpr);
        this.canvas.height = Math.round(cssH * dpr);
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#07111a";
      ctx.fillRect(0, 0, cssW, cssH);
      const padL = 28;
      const padR = 10;
      const padT = 10;
      const padB = 18;
      const plotW = Math.max(10, cssW - padL - padR);
      const plotH = Math.max(10, cssH - padT - padB);
      const xOf = (t) => padL + t / MAX_DAYS * plotW;
      const yOfO2 = (o2) => {
        const clamped = Math.max(O2_LETHAL_MIN, Math.min(O2_LETHAL_MAX, o2));
        const norm = (clamped - O2_LETHAL_MIN) / (O2_LETHAL_MAX - O2_LETHAL_MIN);
        return padT + plotH * (1 - norm);
      };
      let maxMass = 60;
      for (const pt of snap.history) {
        if (pt.algaeMass > maxMass) maxMass = pt.algaeMass;
        if (pt.isotopeMass > maxMass) maxMass = pt.isotopeMass;
      }
      maxMass = Math.max(maxMass, snap.forecast.endAlgaeMass, snap.forecast.endIsotopeMass) * 1.15;
      const yOfMass = (m) => {
        const norm = Math.max(0, Math.min(1, m / maxMass));
        return padT + plotH * (1 - norm);
      };
      const ySafeTop = yOfO2(O2_SAFE_MAX);
      const ySafeBot = yOfO2(O2_SAFE_MIN);
      ctx.fillStyle = "rgba(52, 224, 135, 0.14)";
      ctx.fillRect(padL, ySafeTop, plotW, ySafeBot - ySafeTop);
      ctx.strokeStyle = "rgba(52, 224, 135, 0.45)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padL, ySafeTop);
      ctx.lineTo(padL + plotW, ySafeTop);
      ctx.moveTo(padL, ySafeBot);
      ctx.lineTo(padL + plotW, ySafeBot);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.font = '9px "Space Mono", monospace';
      ctx.fillStyle = "#7f99aa";
      ctx.textAlign = "center";
      for (let d = 0; d <= MAX_DAYS; d++) {
        const x = xOf(d);
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
        ctx.stroke();
        if (d > 0) {
          ctx.fillText(`D${d}`, x, cssH - 4);
        }
      }
      ctx.textAlign = "right";
      ctx.fillStyle = "#6de8a8";
      ctx.fillText("24%", padL - 4, ySafeTop + 3);
      ctx.fillText("18%", padL - 4, ySafeBot + 3);
      const hist = snap.history;
      if (hist.length > 0) {
        this.drawSeries(ctx, hist, xOf, (pt) => yOfMass(pt.algaeMass), "#34e087", 1.75);
        this.drawSeries(ctx, hist, xOf, (pt) => yOfMass(pt.isotopeMass), "#38d6f5", 1.75);
        const o2Stroke = snap.isOutOfLimits ? "#ff6b6b" : "#ffffff";
        this.drawSeries(ctx, hist, xOf, (pt) => yOfO2(pt.oxygen), o2Stroke, 2.2);
        const last = hist[hist.length - 1];
        if (snap.phase === "calibration" && snap.screen === "playing") {
          const tNow = snap.day - 1;
          const tNext = snap.day;
          const x0 = xOf(tNow);
          const x1 = xOf(tNext);
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = "rgba(52, 224, 135, 0.65)";
          ctx.beginPath();
          ctx.moveTo(x0, yOfMass(last.algaeMass));
          ctx.lineTo(x1, yOfMass(snap.forecast.endAlgaeMass));
          ctx.stroke();
          ctx.strokeStyle = "rgba(56, 214, 245, 0.65)";
          ctx.beginPath();
          ctx.moveTo(x0, yOfMass(last.isotopeMass));
          ctx.lineTo(x1, yOfMass(snap.forecast.endIsotopeMass));
          ctx.stroke();
          const fColor = snap.forecast.status === "safe" ? "#ffffff" : snap.forecast.status === "warn" ? "#f7b731" : "#ff5b5b";
          ctx.strokeStyle = fColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x0, yOfO2(snap.oxygen));
          ctx.lineTo(x1, yOfO2(snap.forecast.endO2));
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = fColor;
          ctx.beginPath();
          ctx.arc(x1, yOfO2(snap.forecast.endO2), 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        const cx = xOf(last.time);
        const cy = yOfO2(last.oxygen);
        ctx.fillStyle = o2Stroke;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawSeries(ctx, pts, xOf, yOf, color, lineWidth) {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = xOf(pts[i].time);
        const y = yOf(pts[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  // src/hud.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }
  var HudController = class {
    sim;
    audio;
    chart;
    onLayoutRefresh;
    hudRoot = byId("hud-root");
    titleOverlay = byId("title-overlay");
    helpOverlay = byId("help-overlay");
    gameOverOverlay = byId("gameover-overlay");
    hudDay = byId("hud-day");
    hudPhase = byId("hud-phase");
    hudO2Val = byId("hud-o2-val");
    hudO2Needle = byId("hud-o2-needle");
    hudO2Forecast = byId("hud-o2-forecast");
    hudIntegrity = byId("hud-integrity");
    hudYield = byId("hud-yield");
    hudAlert = byId("hud-alert");
    inspSectorTag = byId("insp-sector-tag");
    btnPlaceAlgae = byId("btn-place-algae");
    btnPlaceIsotope = byId("btn-place-isotope");
    btnClearSector = byId("btn-clear-sector");
    btnValveDec = byId("btn-valve-dec");
    btnValveInc = byId("btn-valve-inc");
    valveSlider = byId("valve-slider");
    valveRateVal = byId("valve-rate-val");
    inspFormulaEq = byId("insp-formula-eq");
    inspFormulaNext = byId("insp-formula-next");
    inspFormulaO2 = byId("insp-formula-o2");
    forecastNetLabel = byId("forecast-net-label");
    forecastNetVal = byId("forecast-net-val");
    btnStartDay = byId("btn-start-day");
    btnPlay = byId("btn-play");
    btnRetry = byId("btn-retry");
    btnHelp = byId("btn-help");
    btnCloseHelp = byId("btn-close-help");
    btnMute = byId("btn-mute");
    goEyebrow = byId("go-eyebrow");
    goTitle = byId("go-title");
    goDesc = byId("go-desc");
    goDays = byId("go-days");
    goYield = byId("go-yield");
    goScore = byId("go-score");
    toolButtons = [];
    constructor(sim, audio, onLayoutRefresh) {
      this.sim = sim;
      this.audio = audio;
      this.onLayoutRefresh = onLayoutRefresh;
      this.chart = new TelemetryChart(byId("telemetry-chart"));
      this.toolButtons = Array.from(document.querySelectorAll(".tool-btn"));
      this.bindEvents();
      this.updateMuteLabel();
      this.render(this.sim.getSnapshot());
    }
    bindEvents() {
      const unlockAudio = () => this.audio.unlockAndStartBgm();
      this.btnPlay.addEventListener("click", () => {
        unlockAudio();
        this.audio.playSunrise();
        this.sim.startNewMission();
        this.onLayoutRefresh();
      });
      this.btnRetry.addEventListener("click", () => {
        unlockAudio();
        this.audio.playSunrise();
        this.sim.startNewMission();
        this.onLayoutRefresh();
      });
      this.btnHelp.addEventListener("click", () => {
        unlockAudio();
        this.audio.playValveClick();
        this.helpOverlay.classList.remove("hidden");
      });
      this.btnCloseHelp.addEventListener("click", () => {
        this.audio.playValveClick();
        this.helpOverlay.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          unlockAudio();
          const mode = btn.dataset.tool || "inspect";
          this.audio.playValveClick();
          this.sim.setToolMode(mode);
        });
      }
      this.btnPlaceAlgae.addEventListener("click", () => {
        unlockAudio();
        this.sim.placeSector(this.sim.selectedSector, "algae");
      });
      this.btnPlaceIsotope.addEventListener("click", () => {
        unlockAudio();
        this.sim.placeSector(this.sim.selectedSector, "isotope");
      });
      this.btnClearSector.addEventListener("click", () => {
        unlockAudio();
        this.sim.placeSector(this.sim.selectedSector, "empty");
      });
      this.btnValveDec.addEventListener("click", () => {
        unlockAudio();
        const s = this.sim.sectors[this.sim.selectedSector];
        if (s) this.sim.setValveRate(s.index, s.rate - 0.05);
      });
      this.btnValveInc.addEventListener("click", () => {
        unlockAudio();
        const s = this.sim.sectors[this.sim.selectedSector];
        if (s) this.sim.setValveRate(s.index, s.rate + 0.05);
      });
      this.valveSlider.addEventListener("input", () => {
        unlockAudio();
        const val = Number(this.valveSlider.value) / 100;
        this.sim.setValveRate(this.sim.selectedSector, val);
      });
      this.btnStartDay.addEventListener("click", () => {
        unlockAudio();
        if (this.sim.phase === "calibration") {
          this.sim.startDay();
        } else {
          this.audio.playValveClick();
          this.sim.toggleSpeed();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen !== "playing") return;
        if (!this.helpOverlay.classList.contains("hidden")) {
          if (e.key === "Escape") this.helpOverlay.classList.add("hidden");
          return;
        }
        if (e.code === "Space") {
          e.preventDefault();
          unlockAudio();
          if (this.sim.phase === "calibration") this.sim.startDay();
          else this.sim.toggleSpeed();
        } else if (e.key === "1") {
          this.sim.setToolMode("inspect");
        } else if (e.key === "2") {
          this.sim.setToolMode("algae");
        } else if (e.key === "3") {
          this.sim.setToolMode("isotope");
        } else if (e.key === "4") {
          this.sim.setToolMode("clear");
        } else if (e.key === "ArrowRight" || e.key === "+" || e.key === "=") {
          const s = this.sim.sectors[this.sim.selectedSector];
          if (s) this.sim.setValveRate(s.index, s.rate + 0.05);
        } else if (e.key === "ArrowLeft" || e.key === "-") {
          const s = this.sim.sectors[this.sim.selectedSector];
          if (s) this.sim.setValveRate(s.index, s.rate - 0.05);
        } else if (e.key.toLowerCase() === "m") {
          this.audio.toggleMute();
          this.updateMuteLabel();
        }
      });
      this.sim.on("change", (snap) => this.render(snap));
      this.sim.on("place", (_idx, type) => {
        if (type === "algae") this.audio.playPlaceAlgae();
        else if (type === "isotope") this.audio.playPlaceIsotope();
        else this.audio.playClear();
      });
      this.sim.on("valve", () => this.audio.playValveClick());
      this.sim.on("sunrise", () => this.audio.playSunrise());
      this.sim.on("dayComplete", () => this.audio.playDayComplete());
      this.sim.on("surge", () => this.audio.playPowerSurge());
      this.sim.on("klaxon", () => this.audio.playKlaxon());
      this.sim.on("victory", () => this.audio.playVictory());
      this.sim.on("gameover", () => this.audio.playFail());
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      const isEnd = snap.screen === "victory" || snap.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudRoot.classList.toggle("hidden", isTitle);
      this.gameOverOverlay.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        if (snap.screen === "victory") {
          this.goEyebrow.textContent = "MISSION COMPLETE \xB7 BIO-DOME STABILIZED";
          this.goEyebrow.style.color = "#34e087";
          this.goTitle.textContent = "6-Day Cycle Survived!";
          this.goDesc.textContent = "Outstanding ecological modeling! You balanced exponential algae blooms and medicinal isotope decay across all 6 days while keeping Habitat O\u2082 safe.";
        } else {
          this.goEyebrow.textContent = "CRITICAL HABITAT FAILURE";
          this.goEyebrow.style.color = "#ff5b5b";
          this.goTitle.textContent = "Bio-Dome Containment Lost";
          this.goDesc.textContent = snap.failReason;
        }
        this.goDays.textContent = `${snap.screen === "victory" ? snap.maxDays : snap.day} / ${snap.maxDays}`;
        this.goYield.textContent = `${snap.medicinalYield.toFixed(1)} mg`;
        this.goScore.textContent = `${snap.score}`;
      }
      this.hudDay.textContent = `DAY ${snap.day} / ${snap.maxDays}`;
      if (snap.phase === "calibration") {
        this.hudPhase.textContent = "PRE-DAWN CALIBRATION";
        this.hudPhase.classList.remove("simulating");
      } else {
        const pct = Math.round(snap.dayProgress * 100);
        this.hudPhase.textContent = `SOLAR CYCLE \xB7 ${pct}%`;
        this.hudPhase.classList.add("simulating");
      }
      this.hudO2Val.textContent = `${snap.oxygen.toFixed(1)}%`;
      this.hudO2Val.classList.remove("warn", "danger");
      if (snap.oxygen < O2_SAFE_MIN || snap.oxygen > O2_SAFE_MAX) {
        this.hudO2Val.classList.add(
          snap.oxygen < O2_LETHAL_MIN + 3 || snap.oxygen > O2_LETHAL_MAX - 3 ? "danger" : "warn"
        );
      }
      const normO2 = (v) => Math.max(0, Math.min(100, (v - O2_LETHAL_MIN) / (O2_LETHAL_MAX - O2_LETHAL_MIN) * 100));
      this.hudO2Needle.style.left = `${normO2(snap.oxygen)}%`;
      if (snap.phase === "calibration") {
        this.hudO2Forecast.style.display = "block";
        this.hudO2Forecast.style.left = `${normO2(snap.forecast.endO2)}%`;
      } else {
        this.hudO2Forecast.style.display = "none";
      }
      this.hudIntegrity.textContent = `${Math.round(snap.integrity)}%`;
      this.hudIntegrity.classList.toggle("integrity-low", snap.integrity < 50);
      this.hudYield.textContent = `${snap.medicinalYield.toFixed(1)} mg`;
      if (snap.alertText) {
        this.hudAlert.textContent = snap.alertText;
        this.hudAlert.classList.add("visible");
        this.hudAlert.classList.toggle("danger", snap.alertLevel === "danger");
      } else {
        this.hudAlert.classList.remove("visible", "danger");
      }
      for (const btn of this.toolButtons) {
        btn.classList.toggle("active", btn.dataset.tool === snap.toolMode);
      }
      const sel = snap.sectors[snap.selectedSector];
      const selForecast = snap.forecast.sectors[snap.selectedSector];
      const canEdit = snap.screen === "playing" && snap.phase === "calibration" && !sel.locked;
      const typeLabel = sel.type === "algae" ? "ALGAE" : sel.type === "isotope" ? "ISOTOPE" : "EMPTY";
      this.inspSectorTag.textContent = sel.locked ? `${sel.label} \xB7 SURGE LOCKED` : `${sel.label} \xB7 ${typeLabel}`;
      this.inspSectorTag.classList.toggle("locked", sel.locked);
      this.btnPlaceAlgae.disabled = !canEdit;
      this.btnPlaceIsotope.disabled = !canEdit;
      this.btnClearSector.disabled = !canEdit || sel.type === "empty";
      this.btnPlaceAlgae.classList.toggle("active", sel.type === "algae");
      this.btnPlaceIsotope.classList.toggle("active", sel.type === "isotope");
      const canTuneValve = canEdit && sel.type !== "empty";
      this.btnValveDec.disabled = !canTuneValve || sel.rate <= 0.05;
      this.btnValveInc.disabled = !canTuneValve || sel.rate >= 0.5;
      this.valveSlider.disabled = !canTuneValve;
      this.valveSlider.classList.toggle("isotope-mode", sel.type === "isotope");
      this.valveSlider.value = String(Math.round(sel.rate * 100));
      this.valveRateVal.textContent = sel.type === "empty" ? "\u2014" : `${Math.round(sel.rate * 100)}%`;
      if (sel.type === "algae") {
        const rStr = sel.rate.toFixed(2);
        const mult = (1 + sel.rate).toFixed(2);
        this.inspFormulaEq.innerHTML = `<span class="algae-txt">N(t)</span> = ${sel.mass.toFixed(1)} \xB7 (1 + <span class="algae-txt">${rStr}</span>)<sup>t</sup> = ${sel.mass.toFixed(1)}\xB7(${mult})<sup>t</sup>`;
        this.inspFormulaNext.textContent = `Day End: ${selForecast.endMass.toFixed(1)} (+${selForecast.deltaMass.toFixed(1)})`;
        this.inspFormulaO2.textContent = `O\u2082: +${(selForecast.deltaMass * ALGAE_O2_PER_DELTA).toFixed(2)}%`;
        this.inspFormulaO2.className = "algae-txt";
      } else if (sel.type === "isotope") {
        const rStr = sel.rate.toFixed(2);
        const mult = (1 - sel.rate).toFixed(2);
        const decayed = -selForecast.deltaMass;
        this.inspFormulaEq.innerHTML = `<span class="iso-txt">N(t)</span> = ${sel.mass.toFixed(1)} \xB7 (1 \u2212 <span class="iso-txt">${rStr}</span>)<sup>t</sup> = ${sel.mass.toFixed(1)}\xB7(${mult})<sup>t</sup>`;
        this.inspFormulaNext.textContent = `Day End: ${selForecast.endMass.toFixed(1)} (\u2212${decayed.toFixed(1)})`;
        this.inspFormulaO2.textContent = `O\u2082: \u2212${(decayed * ISOTOPE_O2_PER_DELTA).toFixed(2)}%`;
        this.inspFormulaO2.className = "iso-txt";
      } else {
        const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
        this.inspFormulaEq.textContent = "Empty Bio-Dome Sector";
        this.inspFormulaNext.textContent = isCoarse ? "Tap + Algae or + Isotope above" : "Click + Algae (1+r) or + Isotope (1\u2212r)";
        this.inspFormulaO2.textContent = "O\u2082: 0.00%";
        this.inspFormulaO2.className = "";
      }
      if (snap.phase === "calibration") {
        this.forecastNetLabel.textContent = "Projected Day End O\u2082:";
        const statusTag = snap.forecast.status === "safe" ? "SAFE" : snap.forecast.status === "warn" ? "CAUTION" : "CRITICAL";
        this.forecastNetVal.textContent = `${snap.forecast.endO2.toFixed(1)}% (${statusTag})`;
        this.forecastNetVal.className = snap.forecast.status === "safe" ? "algae-txt" : snap.forecast.status === "warn" ? "amber-txt" : "danger-txt";
      } else {
        this.forecastNetLabel.textContent = "Live O\u2082 Status:";
        this.forecastNetVal.textContent = snap.isOutOfLimits ? `${snap.oxygen.toFixed(1)}% (OUT OF LIMITS)` : `${snap.oxygen.toFixed(1)}% (NOMINAL)`;
        this.forecastNetVal.className = snap.isOutOfLimits ? "danger-txt" : "algae-txt";
      }
      if (snap.phase === "calibration") {
        this.btnStartDay.textContent = `START DAY ${snap.day} \xB7 SUNRISE`;
        this.btnStartDay.classList.remove("running");
      } else {
        this.btnStartDay.textContent = snap.speedMultiplier === 2 ? "SPEED: 2\xD7 (TAP FOR 1\xD7)" : "SPEED: 1\xD7 (TAP FOR 2\xD7)";
        this.btnStartDay.classList.add("running");
      }
      if (!isTitle) {
        this.chart.render(snap);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new BioDomeSimulation();
    const audio = new BioDomeAudio();
    void audio.preload();
    const scene = new BioDomeScene();
    scene.bindSimulation(sim);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b141c",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (evt) => {
      evt.preventDefault();
      sim.paused = true;
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      sim.paused = false;
    });
    const refreshLayout = () => {
      if (game.isBooted && scene.sys?.isActive()) {
        scene.layoutViewport(scene.scale.width, scene.scale.height);
      }
    };
    new HudController(sim, audio, refreshLayout);
    window.game = {
      get state() {
        const snap = sim.getSnapshot();
        const lockedCount = snap.sectors.filter((s) => s.locked).length;
        const normalizedScreen = snap.screen === "victory" || snap.screen === "gameover" ? "gameover" : snap.screen;
        return {
          screen: normalizedScreen,
          victory: snap.screen === "victory",
          score: snap.score,
          lives: Math.ceil(snap.integrity / 34),
          day: snap.day,
          phase: snap.phase,
          oxygen: Number(snap.oxygen.toFixed(2)),
          integrity: Math.round(snap.integrity),
          medicinalYield: Number(snap.medicinalYield.toFixed(2)),
          selectedSector: snap.selectedSector,
          lockedCount,
          player: { x: snap.selectedSector % 5, y: Math.floor(snap.selectedSector / 5) }
        };
      },
      sim(seconds) {
        const stepSize = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepSize, remaining);
          sim.step(dt);
          remaining -= dt;
        }
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startMission() {
        sim.startNewMission();
        refreshLayout();
      },
      startDay() {
        sim.startDay();
      },
      selectSector(index) {
        sim.selectSector(index);
      },
      placeSector(index, type) {
        sim.placeSector(index, type);
      },
      setValveRate(index, rate) {
        sim.setValveRate(index, rate);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXJFRENDQy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9CaW9Eb21lU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvY2hhcnQudHMiLCAiLi4vc3JjL2h1ZC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQmlvRG9tZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBCaW9Eb21lU2NlbmUgfSBmcm9tICcuL0Jpb0RvbWVTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHsgQmlvRG9tZVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU2VjdG9yVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIENvbnRpbnVlIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgZm9udCBsb2FkaW5nIGZhaWxzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IEJpb0RvbWVTaW11bGF0aW9uKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEJpb0RvbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBCaW9Eb21lU2NlbmUoKTtcbiAgc2NlbmUuYmluZFNpbXVsYXRpb24oc2ltKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjE0MWMnLFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2dCkgPT4ge1xuICAgIGV2dC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICB9KTtcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgfSk7XG5cbiAgY29uc3QgcmVmcmVzaExheW91dCA9ICgpID0+IHtcbiAgICBpZiAoZ2FtZS5pc0Jvb3RlZCAmJiBzY2VuZS5zeXM/LmlzQWN0aXZlKCkpIHtcbiAgICAgIHNjZW5lLmxheW91dFZpZXdwb3J0KHNjZW5lLnNjYWxlLndpZHRoLCBzY2VuZS5zY2FsZS5oZWlnaHQpO1xuICAgIH1cbiAgfTtcblxuICBuZXcgSHVkQ29udHJvbGxlcihzaW0sIGF1ZGlvLCByZWZyZXNoTGF5b3V0KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9zdGF0ZSBoYW5kbGUgZm9yIGF1dG9tYXRlZCBwbGF5dGVzdHNcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgY29uc3QgbG9ja2VkQ291bnQgPSBzbmFwLnNlY3RvcnMuZmlsdGVyKChzKSA9PiBzLmxvY2tlZCkubGVuZ3RoO1xuICAgICAgY29uc3Qgbm9ybWFsaXplZFNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPVxuICAgICAgICBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInXG4gICAgICAgICAgPyAnZ2FtZW92ZXInXG4gICAgICAgICAgOiBzbmFwLnNjcmVlbjtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogbm9ybWFsaXplZFNjcmVlbixcbiAgICAgICAgdmljdG9yeTogc25hcC5zY3JlZW4gPT09ICd2aWN0b3J5JyxcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLmNlaWwoc25hcC5pbnRlZ3JpdHkgLyAzNCksXG4gICAgICAgIGRheTogc25hcC5kYXksXG4gICAgICAgIHBoYXNlOiBzbmFwLnBoYXNlLFxuICAgICAgICBveHlnZW46IE51bWJlcihzbmFwLm94eWdlbi50b0ZpeGVkKDIpKSxcbiAgICAgICAgaW50ZWdyaXR5OiBNYXRoLnJvdW5kKHNuYXAuaW50ZWdyaXR5KSxcbiAgICAgICAgbWVkaWNpbmFsWWllbGQ6IE51bWJlcihzbmFwLm1lZGljaW5hbFlpZWxkLnRvRml4ZWQoMikpLFxuICAgICAgICBzZWxlY3RlZFNlY3Rvcjogc25hcC5zZWxlY3RlZFNlY3RvcixcbiAgICAgICAgbG9ja2VkQ291bnQsXG4gICAgICAgIHBsYXllcjogeyB4OiBzbmFwLnNlbGVjdGVkU2VjdG9yICUgNSwgeTogTWF0aC5mbG9vcihzbmFwLnNlbGVjdGVkU2VjdG9yIC8gNSkgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbigpIHtcbiAgICAgIHNpbS5zdGFydE5ld01pc3Npb24oKTtcbiAgICAgIHJlZnJlc2hMYXlvdXQoKTtcbiAgICB9LFxuICAgIHN0YXJ0RGF5KCkge1xuICAgICAgc2ltLnN0YXJ0RGF5KCk7XG4gICAgfSxcbiAgICBzZWxlY3RTZWN0b3IoaW5kZXg6IG51bWJlcikge1xuICAgICAgc2ltLnNlbGVjdFNlY3RvcihpbmRleCk7XG4gICAgfSxcbiAgICBwbGFjZVNlY3RvcihpbmRleDogbnVtYmVyLCB0eXBlOiBTZWN0b3JUeXBlKSB7XG4gICAgICBzaW0ucGxhY2VTZWN0b3IoaW5kZXgsIHR5cGUpO1xuICAgIH0sXG4gICAgc2V0VmFsdmVSYXRlKGluZGV4OiBudW1iZXIsIHJhdGU6IG51bWJlcikge1xuICAgICAgc2ltLnNldFZhbHZlUmF0ZShpbmRleCwgcmF0ZSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9iaW9kb21lLm1wMycsXG4gIHZhbHZlX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3ZhbHZlX2NsaWNrLndhdicsXG4gIHBsYWNlX2FsZ2FlOiAnYXNzZXRzL2F1ZGlvL3BsYWNlX2FsZ2FlLndhdicsXG4gIHBsYWNlX2lzb3RvcGU6ICdhc3NldHMvYXVkaW8vcGxhY2VfaXNvdG9wZS53YXYnLFxuICBjbGVhcl9jZWxsOiAnYXNzZXRzL2F1ZGlvL2NsZWFyX2NlbGwud2F2JyxcbiAgc3VucmlzZV9jaGltZTogJ2Fzc2V0cy9hdWRpby9zdW5yaXNlX2NoaW1lLndhdicsXG4gIGRheV9jb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9kYXlfY29tcGxldGUud2F2JyxcbiAgcG93ZXJfc3VyZ2U6ICdhc3NldHMvYXVkaW8vcG93ZXJfc3VyZ2Uud2F2JyxcbiAga2xheG9uX3dhcm46ICdhc3NldHMvYXVkaW8va2xheG9uX3dhcm4ud2F2JyxcbiAgdmljdG9yeV9mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3ZpY3RvcnlfZmFuZmFyZS53YXYnLFxuICBmYWlsX2FsYXJtOiAnYXNzZXRzL2F1ZGlvL2ZhaWxfYWxhcm0ud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBCaW9Eb21lQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2Jpb2RvbWVfYmxvb21fZGVjYXlfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBHcmFjZWZ1bGx5IGlnbm9yZSBhdWRpbyBsb2FkIGlzc3VlcyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlWYWx2ZUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndmFsdmVfY2xpY2snLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQbGFjZUFsZ2FlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGxhY2VfYWxnYWUnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQbGFjZUlzb3RvcGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwbGFjZV9pc290b3BlJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGVhcl9jZWxsJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN1bnJpc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdW5yaXNlX2NoaW1lJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURheUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZGF5X2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBvd2VyU3VyZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwb3dlcl9zdXJnZScsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUtsYXhvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2tsYXhvbl93YXJuJywgeyB2b2x1bWU6IDAuNjgsIG1pbkdhcE1zOiA5MDAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2aWN0b3J5X2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44MiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmFpbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2ZhaWxfYWxhcm0nLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBBTEdBRV9NQVhfTUFTUyxcbiAgQmlvRG9tZVNpbXVsYXRpb24sXG4gIEdSSURfQ09MUyxcbiAgR1JJRF9ST1dTLFxuICBJU09UT1BFX0lOSVRfTUFTUyxcbn0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFNlY3RvclR5cGUsIFNpbVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBDZWxsVmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwbGF0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcG9kU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxvY2tTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbWFzc1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBmYWN0b3JUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZmFjdG9yQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgZ2xvd1Jpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgY2VsbFNpemU6IG51bWJlcjtcbiAgaG92ZXJlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQmlvRG9tZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBCaW9Eb21lU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFtYmllbnRTaGFkZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc3VuQmVhbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgaGF6YXJkQm9yZGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVsZWN0cmljR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNlbGxzOiBDZWxsVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlVGltZXIgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGxhc3RTbmFwc2hvdDogU2ltU25hcHNob3QgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJvdW5kT25DaGFuZ2UhOiAoc25hcDogU2ltU25hcHNob3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRPblBsYWNlITogKGluZGV4OiBudW1iZXIsIHR5cGU6IFNlY3RvclR5cGUpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRPblN1cmdlITogKGluZGljZXM6IG51bWJlcltdKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kT25SZXNpemUhOiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCaW9Eb21lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRTaW11bGF0aW9uKHNpbTogQmlvRG9tZVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmlvZG9tZV9mbG9vcicsICdhc3NldHMvYmFja2dyb3VuZHMvYmlvZG9tZV9mbG9vci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FsZ2FlX2hlYWx0aHknLCAnYXNzZXRzL3Nwcml0ZXMvYWxnYWVfaGVhbHRoeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FsZ2FlX3dpbHRlZCcsICdhc3NldHMvc3ByaXRlcy9hbGdhZV93aWx0ZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpc290b3BlX3BvZCcsICdhc3NldHMvc3ByaXRlcy9pc290b3BlX3BvZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1cmdlX2xvY2snLCAnYXNzZXRzL3Nwcml0ZXMvc3VyZ2VfbG9jay5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jZWxscyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZVRpbWVyID0gMDtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBsYWJvcmF0b3J5IGZsb29yXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jpb2RvbWVfZmxvb3InKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIHR3aWxpZ2h0IC8gZGF5bGlnaHQgb3ZlcmxheVxuICAgIHRoaXMuYW1iaWVudFNoYWRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MDcxMzIwLCAwLjQyKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgLy8gU29mdCBnb2xkZW4gc3VubGlnaHQgc3dlZXAgZHVyaW5nIFNvbGFyIEN5Y2xlXG4gICAgdGhpcy5zdW5CZWFtID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTQwLCAxMDAwLCAweGZmZjBiMywgMC4wKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRBbmdsZSgxNClcbiAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuXG4gICAgLy8gQnVpbGQgNXg0IEJpby1Eb21lIEdyaWQgc2VjdG9yc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgR1JJRF9DT0xTICogR1JJRF9ST1dTOyBpKyspIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1KTtcblxuICAgICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZ2xvd1JpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICBjb25zdCBwb2RTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2FsZ2FlX2hlYWx0aHknKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGxvY2tTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ3N1cmdlX2xvY2snKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHRoaXMuc2ltLnNlY3RvcnNbaV0ubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM4OGE2YjgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgICBjb25zdCBtYXNzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDcxMTFhJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICAgIGNvbnN0IGZhY3RvckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGZhY3RvclRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzA1MTUxMCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgOTYsIDk2KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtcbiAgICAgICAgcGxhdGUsXG4gICAgICAgIGdsb3dSaW5nLFxuICAgICAgICBwb2RTcHJpdGUsXG4gICAgICAgIGxvY2tTcHJpdGUsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgbWFzc1RleHQsXG4gICAgICAgIGZhY3RvckJnLFxuICAgICAgICBmYWN0b3JUZXh0LFxuICAgICAgICBoaXRab25lLFxuICAgICAgXSk7XG5cbiAgICAgIGNvbnN0IGNlbGw6IENlbGxWaXN1YWwgPSB7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHBsYXRlLFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBwb2RTcHJpdGUsXG4gICAgICAgIGxvY2tTcHJpdGUsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgbWFzc1RleHQsXG4gICAgICAgIGZhY3RvclRleHQsXG4gICAgICAgIGZhY3RvckJnLFxuICAgICAgICBnbG93UmluZyxcbiAgICAgICAgY2VsbFNpemU6IDEwMCxcbiAgICAgICAgaG92ZXJlZDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgY2VsbC5ob3ZlcmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5yZWRyYXdDZWxsUGxhdGUoY2VsbCk7XG4gICAgICB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGNlbGwuaG92ZXJlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlZHJhd0NlbGxQbGF0ZShjZWxsKTtcbiAgICAgIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuc2ltLmludGVyYWN0U2VjdG9yKGkpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5jZWxscy5wdXNoKGNlbGwpO1xuICAgIH1cblxuICAgIC8vIEVsZWN0cmljIHN1cmdlIGFyY3MgJiBoYXphcmQgcGVyaW1ldGVyIHZpZ25ldHRlXG4gICAgdGhpcy5lbGVjdHJpY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuaGF6YXJkQm9yZGVyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBTdWJzY3JpYmUgdG8gc2ltdWxhdGlvbiBldmVudHNcbiAgICB0aGlzLmJvdW5kT25DaGFuZ2UgPSAoc25hcDogU2ltU25hcHNob3QpID0+IHtcbiAgICAgIHRoaXMubGFzdFNuYXBzaG90ID0gc25hcDtcbiAgICAgIHRoaXMuc3luY0FsbENlbGxzKHNuYXApO1xuICAgIH07XG4gICAgdGhpcy5ib3VuZE9uUGxhY2UgPSAoaW5kZXg6IG51bWJlciwgdHlwZTogU2VjdG9yVHlwZSkgPT4ge1xuICAgICAgdGhpcy5wbGF5UGxhY2VtZW50SnVpY2UoaW5kZXgsIHR5cGUpO1xuICAgIH07XG4gICAgdGhpcy5ib3VuZE9uU3VyZ2UgPSAoaW5kaWNlczogbnVtYmVyW10pID0+IHtcbiAgICAgIHRoaXMucGxheVN1cmdlSnVpY2UoaW5kaWNlcyk7XG4gICAgfTtcbiAgICB0aGlzLmJvdW5kT25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Vmlld3BvcnQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcblxuICAgIHRoaXMuc2ltLm9uKCdjaGFuZ2UnLCB0aGlzLmJvdW5kT25DaGFuZ2UpO1xuICAgIHRoaXMuc2ltLm9uKCdwbGFjZScsIHRoaXMuYm91bmRPblBsYWNlKTtcbiAgICB0aGlzLnNpbS5vbignc3VyZ2UnLCB0aGlzLmJvdW5kT25TdXJnZSk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLm9mZignY2hhbmdlJywgdGhpcy5ib3VuZE9uQ2hhbmdlKTtcbiAgICAgIHRoaXMuc2ltLm9mZigncGxhY2UnLCB0aGlzLmJvdW5kT25QbGFjZSk7XG4gICAgICB0aGlzLnNpbS5vZmYoJ3N1cmdlJywgdGhpcy5ib3VuZE9uU3VyZ2UpO1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsIGxheW91dCArIHZpc3VhbCBzeW5jXG4gICAgdGhpcy5sYXN0U25hcHNob3QgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMubGF5b3V0Vmlld3BvcnQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc3luY0FsbENlbGxzKHRoaXMubGFzdFNuYXBzaG90KTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXRWaWV3cG9ydCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciB2aWV3cG9ydCB3aXRoIGJhY2tncm91bmQgaW1hZ2UgcHJlc2VydmluZyBhc3BlY3QgcmF0aW9cbiAgICBjb25zdCBiZ1RleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdiaW9kb21lX2Zsb29yJykuZ2V0U291cmNlSW1hZ2UoKTtcbiAgICBjb25zdCBiZ1cgPSBiZ1RleCA/IGJnVGV4LndpZHRoIDogMjA0ODtcbiAgICBjb25zdCBiZ0ggPSBiZ1RleCA/IGJnVGV4LmhlaWdodCA6IDEwMjQ7XG4gICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gYmdXLCBoZWlnaHQgLyBiZ0gpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIHRoaXMuYW1iaWVudFNoYWRlLnNldFNpemUod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5zdW5CZWFtLnNldFNpemUoTWF0aC5tYXgoMTIwLCB3aWR0aCAqIDAuMTYpLCBoZWlnaHQgKiAxLjYpO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHJlZ2lvbiB0byB0aGUgbGVmdCBvZiB0aGUgcmlnaHQtaGFuZCBzY2llbnRpZmljIGNvbnNvbGVcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3aWR0aCA8PSA5MjAgfHwgaGVpZ2h0IDw9IDUyMDtcbiAgICBjb25zdCBjb25zb2xlUmVzZXJ2ZSA9XG4gICAgICB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgPyAwXG4gICAgICAgIDogd2lkdGggPD0gNjgwXG4gICAgICAgICAgPyAyNThcbiAgICAgICAgICA6IGlzQ29tcGFjdFxuICAgICAgICAgICAgPyAyOTBcbiAgICAgICAgICAgIDogMzU2O1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScgPyAyNCA6IGlzQ29tcGFjdCA/IDcyIDogOTg7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDI0IDogaXNDb21wYWN0ID8gNTQgOiA2NjtcbiAgICBjb25zdCBzaWRlUGFkID0gaXNDb21wYWN0ID8gMTIgOiAyNDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIwMCwgd2lkdGggLSBjb25zb2xlUmVzZXJ2ZSAtIHNpZGVQYWQgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIGhlaWdodCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcblxuICAgIGNvbnN0IGdhcCA9IGlzQ29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBjZWxsVyA9IChhdmFpbFcgLSBnYXAgKiAoR1JJRF9DT0xTIC0gMSkpIC8gR1JJRF9DT0xTO1xuICAgIGNvbnN0IGNlbGxIID0gKGF2YWlsSCAtIGdhcCAqIChHUklEX1JPV1MgLSAxKSkgLyBHUklEX1JPV1M7XG4gICAgY29uc3QgY2VsbFNpemUgPSBNYXRoLmZsb29yKE1hdGgubWF4KDQ2LCBNYXRoLm1pbihjZWxsVywgY2VsbEgsIDEzMikpKTtcblxuICAgIGNvbnN0IGdyaWRXID0gY2VsbFNpemUgKiBHUklEX0NPTFMgKyBnYXAgKiAoR1JJRF9DT0xTIC0gMSk7XG4gICAgY29uc3QgZ3JpZEggPSBjZWxsU2l6ZSAqIEdSSURfUk9XUyArIGdhcCAqIChHUklEX1JPV1MgLSAxKTtcbiAgICBjb25zdCBzdGFydFggPSBzaWRlUGFkICsgKGF2YWlsVyAtIGdyaWRXKSAqIDAuNSArIGNlbGxTaXplICogMC41O1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRvcFJlc2VydmUgKyAoYXZhaWxIIC0gZ3JpZEgpICogMC41ICsgY2VsbFNpemUgKiAwLjU7XG5cbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5jZWxscykge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2ltLnNlY3RvcnNbY2VsbC5pbmRleF07XG4gICAgICBjb25zdCBjeCA9IHN0YXJ0WCArIHMuY29sICogKGNlbGxTaXplICsgZ2FwKTtcbiAgICAgIGNvbnN0IGN5ID0gc3RhcnRZICsgcy5yb3cgKiAoY2VsbFNpemUgKyBnYXApO1xuXG4gICAgICBjZWxsLmNlbGxTaXplID0gY2VsbFNpemU7XG4gICAgICBjZWxsLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgICAgY2VsbC5oaXRab25lLnNldFNpemUoY2VsbFNpemUsIGNlbGxTaXplKTtcblxuICAgICAgY29uc3QgaGFsZiA9IGNlbGxTaXplICogMC41O1xuICAgICAgY2VsbC5sYWJlbFRleHRcbiAgICAgICAgLnNldEZvbnRTaXplKGNlbGxTaXplIDwgNzAgPyA5IDogMTEpXG4gICAgICAgIC5zZXRQb3NpdGlvbigtaGFsZiArIDUsIC1oYWxmICsgNCk7XG4gICAgICBjZWxsLm1hc3NUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShjZWxsU2l6ZSA8IDcwID8gMTAgOiAxMilcbiAgICAgICAgLnNldFBvc2l0aW9uKGhhbGYgLSA1LCAtaGFsZiArIDQpO1xuICAgICAgY2VsbC5mYWN0b3JUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShjZWxsU2l6ZSA8IDcwID8gOSA6IDExKVxuICAgICAgICAuc2V0UG9zaXRpb24oMCwgaGFsZiAtIChjZWxsU2l6ZSA8IDcwID8gOSA6IDExKSk7XG5cbiAgICAgIHRoaXMucmVkcmF3Q2VsbFBsYXRlKGNlbGwpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmxhc3RTbmFwc2hvdCkge1xuICAgICAgdGhpcy5zeW5jQWxsQ2VsbHModGhpcy5sYXN0U25hcHNob3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3Q2VsbFBsYXRlKGNlbGw6IENlbGxWaXN1YWwpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5sYXN0U25hcHNob3Q7XG4gICAgY29uc3Qgc2VjdG9yID0gc25hcCA/IHNuYXAuc2VjdG9yc1tjZWxsLmluZGV4XSA6IHRoaXMuc2ltLnNlY3RvcnNbY2VsbC5pbmRleF07XG4gICAgY29uc3QgaXNTZWxlY3RlZCA9IHNuYXAgPyBzbmFwLnNlbGVjdGVkU2VjdG9yID09PSBjZWxsLmluZGV4IDogZmFsc2U7XG4gICAgY29uc3QgaGFsZiA9IGNlbGwuY2VsbFNpemUgKiAwLjU7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoNiwgTWF0aC5yb3VuZChjZWxsLmNlbGxTaXplICogMC4xMSkpO1xuXG4gICAgY2VsbC5wbGF0ZS5jbGVhcigpO1xuXG4gICAgLy8gQmFzZSBnbGFzcy1kZWNrIHNvY2tldFxuICAgIGxldCBmaWxsQ29sb3IgPSAweDBjMTkyNDtcbiAgICBsZXQgZmlsbEFscGhhID0gMC43ODtcbiAgICBsZXQgc3Ryb2tlQ29sb3IgPSAweDNiNjU3ODtcbiAgICBsZXQgc3Ryb2tlV2lkdGggPSAxLjU7XG5cbiAgICBpZiAoc2VjdG9yLnR5cGUgPT09ICdhbGdhZScpIHtcbiAgICAgIGZpbGxDb2xvciA9IHNlY3Rvci53aWx0ZWQgPyAweDI2MWQxMCA6IDB4MGMyNDFkO1xuICAgICAgc3Ryb2tlQ29sb3IgPSBzZWN0b3Iud2lsdGVkID8gMHhmN2I3MzEgOiAweDJmZDE3ZTtcbiAgICB9IGVsc2UgaWYgKHNlY3Rvci50eXBlID09PSAnaXNvdG9wZScpIHtcbiAgICAgIGZpbGxDb2xvciA9IDB4MGMxZjJiO1xuICAgICAgc3Ryb2tlQ29sb3IgPSAweDM4ZDZmNTtcbiAgICB9XG5cbiAgICBpZiAoc2VjdG9yLmxvY2tlZCkge1xuICAgICAgc3Ryb2tlQ29sb3IgPSAweGY3YjczMTtcbiAgICAgIHN0cm9rZVdpZHRoID0gMi4yO1xuICAgIH1cbiAgICBpZiAoY2VsbC5ob3ZlcmVkICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBmaWxsQWxwaGEgPSAwLjkyO1xuICAgICAgc3Ryb2tlV2lkdGggPSBNYXRoLm1heChzdHJva2VXaWR0aCwgMi4yKTtcbiAgICB9XG4gICAgaWYgKGlzU2VsZWN0ZWQgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHN0cm9rZUNvbG9yID0gMHhmZmZmZmY7XG4gICAgICBzdHJva2VXaWR0aCA9IDIuODtcbiAgICAgIGZpbGxBbHBoYSA9IDAuOTQ7XG4gICAgfVxuXG4gICAgY2VsbC5wbGF0ZS5maWxsU3R5bGUoZmlsbENvbG9yLCBmaWxsQWxwaGEpO1xuICAgIGNlbGwucGxhdGUuZmlsbFJvdW5kZWRSZWN0KC1oYWxmLCAtaGFsZiwgY2VsbC5jZWxsU2l6ZSwgY2VsbC5jZWxsU2l6ZSwgcmFkaXVzKTtcbiAgICBjZWxsLnBsYXRlLmxpbmVTdHlsZShzdHJva2VXaWR0aCwgc3Ryb2tlQ29sb3IsIDAuOSk7XG4gICAgY2VsbC5wbGF0ZS5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZiwgLWhhbGYsIGNlbGwuY2VsbFNpemUsIGNlbGwuY2VsbFNpemUsIHJhZGl1cyk7XG5cbiAgICAvLyBTdWJ0bGUgY29ybmVyIGJyYWNrZXRzIHdoZW4gc2VsZWN0ZWRcbiAgICBpZiAoaXNTZWxlY3RlZCAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYiA9IE1hdGgubWluKDE0LCBjZWxsLmNlbGxTaXplICogMC4xNik7XG4gICAgICBjZWxsLnBsYXRlLmxpbmVTdHlsZSgyLjUsIDB4NzRlMGQ0LCAxKTtcbiAgICAgIC8vIFRvcC1sZWZ0XG4gICAgICBjZWxsLnBsYXRlLmxpbmVCZXR3ZWVuKC1oYWxmIC0gMiwgLWhhbGYgKyBiLCAtaGFsZiAtIDIsIC1oYWxmIC0gMik7XG4gICAgICBjZWxsLnBsYXRlLmxpbmVCZXR3ZWVuKC1oYWxmIC0gMiwgLWhhbGYgLSAyLCAtaGFsZiArIGIsIC1oYWxmIC0gMik7XG4gICAgICAvLyBUb3AtcmlnaHRcbiAgICAgIGNlbGwucGxhdGUubGluZUJldHdlZW4oaGFsZiAtIGIsIC1oYWxmIC0gMiwgaGFsZiArIDIsIC1oYWxmIC0gMik7XG4gICAgICBjZWxsLnBsYXRlLmxpbmVCZXR3ZWVuKGhhbGYgKyAyLCAtaGFsZiAtIDIsIGhhbGYgKyAyLCAtaGFsZiArIGIpO1xuICAgICAgLy8gQm90dG9tLWxlZnRcbiAgICAgIGNlbGwucGxhdGUubGluZUJldHdlZW4oLWhhbGYgLSAyLCBoYWxmIC0gYiwgLWhhbGYgLSAyLCBoYWxmICsgMik7XG4gICAgICBjZWxsLnBsYXRlLmxpbmVCZXR3ZWVuKC1oYWxmIC0gMiwgaGFsZiArIDIsIC1oYWxmICsgYiwgaGFsZiArIDIpO1xuICAgICAgLy8gQm90dG9tLXJpZ2h0XG4gICAgICBjZWxsLnBsYXRlLmxpbmVCZXR3ZWVuKGhhbGYgLSBiLCBoYWxmICsgMiwgaGFsZiArIDIsIGhhbGYgKyAyKTtcbiAgICAgIGNlbGwucGxhdGUubGluZUJldHdlZW4oaGFsZiArIDIsIGhhbGYgLSBiLCBoYWxmICsgMiwgaGFsZiArIDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0FsbENlbGxzKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gUmUtbGF5b3V0IGlmIHRyYW5zaXRpb25pbmcgYmV0d2VlbiB0aXRsZSBhbmQgcGxheWluZ1xuICAgIGZvciAoY29uc3QgY2VsbCBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBjb25zdCBzID0gc25hcC5zZWN0b3JzW2NlbGwuaW5kZXhdO1xuICAgICAgY29uc3Qgc3ogPSBjZWxsLmNlbGxTaXplO1xuICAgICAgY29uc3QgaGFsZiA9IHN6ICogMC41O1xuXG4gICAgICB0aGlzLnJlZHJhd0NlbGxQbGF0ZShjZWxsKTtcblxuICAgICAgLy8gUG9kIHNwcml0ZSAmIHNjYWxpbmcgcHJvcG9ydGlvbmFsIHRvIGJpb21hc3MgLyBpc290b3BlIG1hc3NcbiAgICAgIGlmIChzLnR5cGUgPT09ICdlbXB0eScpIHtcbiAgICAgICAgY2VsbC5wb2RTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNlbGwubWFzc1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNlbGwuZmFjdG9yVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY2VsbC5mYWN0b3JCZy5jbGVhcigpO1xuICAgICAgICBjZWxsLmdsb3dSaW5nLmNsZWFyKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjZWxsLnBvZFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBjZWxsLm1hc3NUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGNlbGwuZmFjdG9yVGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgICAgIGNvbnN0IHRleEtleSA9XG4gICAgICAgICAgcy50eXBlID09PSAnYWxnYWUnXG4gICAgICAgICAgICA/IHMud2lsdGVkIHx8IHNuYXAuaXNPdXRPZkxpbWl0c1xuICAgICAgICAgICAgICA/ICdhbGdhZV93aWx0ZWQnXG4gICAgICAgICAgICAgIDogJ2FsZ2FlX2hlYWx0aHknXG4gICAgICAgICAgICA6ICdpc290b3BlX3BvZCc7XG4gICAgICAgIGlmIChjZWxsLnBvZFNwcml0ZS50ZXh0dXJlLmtleSAhPT0gdGV4S2V5KSB7XG4gICAgICAgICAgY2VsbC5wb2RTcHJpdGUuc2V0VGV4dHVyZSh0ZXhLZXkpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVW5pZm9ybSBzY2FsZSBiYXNlZCBvbiBjZWxsIHNpemUgJiBiaW9tYXNzL21hc3MgcmF0aW9cbiAgICAgICAgY29uc3QgbWFzc05vcm0gPVxuICAgICAgICAgIHMudHlwZSA9PT0gJ2FsZ2FlJ1xuICAgICAgICAgICAgPyBQaGFzZXIuTWF0aC5DbGFtcCgwLjYyICsgKHMubWFzcyAvIEFMR0FFX01BWF9NQVNTKSAqIDAuMzAsIDAuNjAsIDAuODYpXG4gICAgICAgICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKDAuNTYgKyAocy5tYXNzIC8gSVNPVE9QRV9JTklUX01BU1MpICogMC4yNCwgMC41MiwgMC44Mik7XG4gICAgICAgIGNvbnN0IHBvZFNjYWxlID0gKHN6ICogbWFzc05vcm0pIC8gMjU2O1xuICAgICAgICBjZWxsLnBvZFNwcml0ZS5zZXRTY2FsZShwb2RTY2FsZSk7XG4gICAgICAgIGNlbGwucG9kU3ByaXRlLnNldFBvc2l0aW9uKDAsIC0yKTtcblxuICAgICAgICAvLyBTdWJ0bGUgd2lsdGVkIGFtYmVyIHRpbnQgb3IgZGVwbGV0ZWQgZGltbmVzc1xuICAgICAgICBpZiAocy50eXBlID09PSAnYWxnYWUnICYmIChzLndpbHRlZCB8fCBzbmFwLmlzT3V0T2ZMaW1pdHMpKSB7XG4gICAgICAgICAgY2VsbC5wb2RTcHJpdGUuc2V0QWxwaGEoMC45Mik7XG4gICAgICAgIH0gZWxzZSBpZiAocy50eXBlID09PSAnaXNvdG9wZScgJiYgcy5tYXNzIDw9IDIuMCkge1xuICAgICAgICAgIGNlbGwucG9kU3ByaXRlLnNldEFscGhhKDAuNTUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNlbGwucG9kU3ByaXRlLnNldEFscGhhKDEpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ3VycmVudCBtYXNzIHJlYWRvdXRcbiAgICAgICAgY2VsbC5tYXNzVGV4dC5zZXRUZXh0KHMubWFzcy50b0ZpeGVkKDEpKTtcbiAgICAgICAgY2VsbC5tYXNzVGV4dC5zZXRDb2xvcihzLnR5cGUgPT09ICdhbGdhZScgPyAnIzdlZjdiNicgOiAnIzgwZTZmZicpO1xuXG4gICAgICAgIC8vIEV4cG9uZW50aWFsIG11bHRpcGxpZXIgcGlsbDogeDEuMjAgb3IgeDAuODBcbiAgICAgICAgY29uc3QgbXVsdCA9IHMudHlwZSA9PT0gJ2FsZ2FlJyA/IDEgKyBzLnJhdGUgOiAxIC0gcy5yYXRlO1xuICAgICAgICBjZWxsLmZhY3RvclRleHQuc2V0VGV4dChgXHUwMEQ3JHttdWx0LnRvRml4ZWQoMil9YCk7XG5cbiAgICAgICAgY29uc3QgcGlsbFcgPSBNYXRoLm1pbihzeiAtIDEyLCBjZWxsLmNlbGxTaXplIDwgNzAgPyA0NCA6IDU0KTtcbiAgICAgICAgY29uc3QgcGlsbEggPSBjZWxsLmNlbGxTaXplIDwgNzAgPyAxNCA6IDE3O1xuICAgICAgICBjb25zdCBwaWxsWSA9IGhhbGYgLSBwaWxsSCAqIDAuNSAtIDM7XG4gICAgICAgIGNlbGwuZmFjdG9yVGV4dC5zZXRQb3NpdGlvbigwLCBwaWxsWSk7XG4gICAgICAgIGNlbGwuZmFjdG9yQmcuY2xlYXIoKTtcbiAgICAgICAgY29uc3QgcGlsbENvbG9yID1cbiAgICAgICAgICBzLmxvY2tlZFxuICAgICAgICAgICAgPyAweGY3YjczMVxuICAgICAgICAgICAgOiBzLnR5cGUgPT09ICdhbGdhZSdcbiAgICAgICAgICAgICAgPyBzLndpbHRlZCB8fCBzbmFwLmlzT3V0T2ZMaW1pdHNcbiAgICAgICAgICAgICAgICA/IDB4ZTg5YjJkXG4gICAgICAgICAgICAgICAgOiAweDM0ZTA4N1xuICAgICAgICAgICAgICA6IDB4MzhkNmY1O1xuICAgICAgICBjZWxsLmZhY3RvckJnLmZpbGxTdHlsZShwaWxsQ29sb3IsIDAuOTIpO1xuICAgICAgICBjZWxsLmZhY3RvckJnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgKiAwLjUsIHBpbGxZIC0gcGlsbEggKiAwLjUsIHBpbGxXLCBwaWxsSCwgNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFBvd2VyIFN1cmdlIExvY2sgQ2xhbXAgb3ZlcmxheVxuICAgICAgaWYgKHMubG9ja2VkKSB7XG4gICAgICAgIGNlbGwubG9ja1Nwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBjZWxsLmxvY2tTcHJpdGUuc2V0U2NhbGUoKHN6ICogMC45NikgLyAyNTYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2VsbC5sb2NrU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVBsYWNlbWVudEp1aWNlKGluZGV4OiBudW1iZXIsIHR5cGU6IFNlY3RvclR5cGUpOiB2b2lkIHtcbiAgICBjb25zdCBjZWxsID0gdGhpcy5jZWxsc1tpbmRleF07XG4gICAgaWYgKCFjZWxsKSByZXR1cm47XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YoY2VsbC5wb2RTcHJpdGUpO1xuICAgIGlmICh0eXBlICE9PSAnZW1wdHknKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaW0uc2VjdG9yc1tpbmRleF07XG4gICAgICBjb25zdCBtYXNzTm9ybSA9XG4gICAgICAgIHR5cGUgPT09ICdhbGdhZSdcbiAgICAgICAgICA/IFBoYXNlci5NYXRoLkNsYW1wKDAuNjIgKyAocy5tYXNzIC8gQUxHQUVfTUFYX01BU1MpICogMC4zMCwgMC42MCwgMC44NilcbiAgICAgICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKDAuNTYgKyAocy5tYXNzIC8gSVNPVE9QRV9JTklUX01BU1MpICogMC4yNCwgMC41MiwgMC44Mik7XG4gICAgICBjb25zdCB0YXJnZXRTY2FsZSA9IChjZWxsLmNlbGxTaXplICogbWFzc05vcm0pIC8gMjU2O1xuICAgICAgY2VsbC5wb2RTcHJpdGUuc2V0U2NhbGUodGFyZ2V0U2NhbGUgKiAwLjQ1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNlbGwucG9kU3ByaXRlLFxuICAgICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAyMTAsXG4gICAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBidXJzdENvbG9yID1cbiAgICAgIHR5cGUgPT09ICdhbGdhZScgPyAweDM0ZTA4NyA6IHR5cGUgPT09ICdpc290b3BlJyA/IDB4MzhkNmY1IDogMHhmZjdiN2I7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KGNlbGwuY29udGFpbmVyLngsIGNlbGwuY29udGFpbmVyLnksIGJ1cnN0Q29sb3IsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U3VyZ2VKdWljZShpbmRpY2VzOiBudW1iZXJbXSk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDQpO1xuICAgIGZvciAoY29uc3QgaWR4IG9mIGluZGljZXMpIHtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmNlbGxzW2lkeF07XG4gICAgICBpZiAoIWNlbGwpIGNvbnRpbnVlO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGNlbGwuY29udGFpbmVyLngsIGNlbGwuY29udGFpbmVyLnksIDB4ZjdiNzMxLCAxMik7XG5cbiAgICAgIGNvbnN0IHRhZyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNlbGwuY29udGFpbmVyLngsIGNlbGwuY29udGFpbmVyLnkgLSBjZWxsLmNlbGxTaXplICogMC4zNSwgJ1NVUkdFIExPQ0shJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTM4ZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzBiMTQxYycsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0YWcsXG4gICAgICAgIHk6IHRhZy55IC0gMzQsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMTIwMCxcbiAgICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRhZy5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gMjggKyBNYXRoLnJhbmRvbSgpICogNDQ7XG4gICAgICBjb25zdCBhcmMgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMi41ICsgTWF0aC5yYW5kb20oKSAqIDIsIGNvbG9yLCAwLjkpLnNldERlcHRoKDE0KTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICBnZng6IGFyYyxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gU3RlcCBzaW11bGF0aW9uXG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5sYXN0U25hcHNob3Q7XG4gICAgaWYgKCFzbmFwKSByZXR1cm47XG5cbiAgICAvLyBBbWJpZW50IGxpZ2h0aW5nOiBwcmUtZGF3biBjb29sIHNsYXRlIHZzIHdhcm0gZGF5bGlnaHQgc3dlZXAgZHVyaW5nIFNvbGFyIEN5Y2xlXG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdzaW11bGF0aW5nJykge1xuICAgICAgY29uc3Qgc3VuQXJjID0gTWF0aC5zaW4oc25hcC5kYXlQcm9ncmVzcyAqIE1hdGguUEkpO1xuICAgICAgdGhpcy5hbWJpZW50U2hhZGUuc2V0RmlsbFN0eWxlKDB4MGMxZTJhLCAwLjM2IC0gc3VuQXJjICogMC4yNCk7XG4gICAgICB0aGlzLnN1bkJlYW0uc2V0QWxwaGEoc3VuQXJjICogMC4xNCk7XG4gICAgICB0aGlzLnN1bkJlYW0uc2V0UG9zaXRpb24oXG4gICAgICAgIHRoaXMuc2NhbGUud2lkdGggKiAoMC4wNSArIHNuYXAuZGF5UHJvZ3Jlc3MgKiAwLjcyKSxcbiAgICAgICAgdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjUsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFtYmllbnRTaGFkZS5zZXRGaWxsU3R5bGUoMHgwNzEzMjAsIDAuNDQpO1xuICAgICAgdGhpcy5zdW5CZWFtLnNldEFscGhhKDApO1xuICAgIH1cblxuICAgIC8vIExpdmluZyBwb2QgbW90aW9uOiBnZW50bGUgc3dpcmwgb24gYWxnYWUsIHN1YnRsZSBwdWxzZSBvbiBpc290b3Blc1xuICAgIGZvciAoY29uc3QgY2VsbCBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBjb25zdCBzID0gc25hcC5zZWN0b3JzW2NlbGwuaW5kZXhdO1xuICAgICAgaWYgKHMudHlwZSA9PT0gJ2FsZ2FlJyAmJiBjZWxsLnBvZFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICAgIGNvbnN0IHNwaW5TcGVlZCA9IHNuYXAucGhhc2UgPT09ICdzaW11bGF0aW5nJyA/IDAuNDUgKyBzLnJhdGUgKiAxLjQgOiAwLjE2O1xuICAgICAgICBjZWxsLnBvZFNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIHNwaW5TcGVlZCAqIChzLndpbHRlZCA/IDAuMyA6IDEpO1xuICAgICAgfSBlbHNlIGlmIChzLnR5cGUgPT09ICdpc290b3BlJyAmJiBjZWxsLnBvZFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICAgIGNlbGwucG9kU3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40ICsgY2VsbC5pbmRleCkgKiAwLjA1O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbnRpbnVvdXMgYnViYmxpbmcgLyBkZWNheSBwYXJ0aWNsZXNcbiAgICB0aGlzLnBhcnRpY2xlVGltZXIgKz0gZHQ7XG4gICAgY29uc3Qgc3Bhd25JbnRlcnZhbCA9IHNuYXAucGhhc2UgPT09ICdzaW11bGF0aW5nJyA/IDAuMTIgOiAwLjM0O1xuICAgIGlmICh0aGlzLnBhcnRpY2xlVGltZXIgPj0gc3Bhd25JbnRlcnZhbCAmJiB0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCA0OCkge1xuICAgICAgdGhpcy5wYXJ0aWNsZVRpbWVyID0gMDtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHNuYXAuc2VjdG9ycy5maWx0ZXIoKHMpID0+IHMudHlwZSAhPT0gJ2VtcHR5Jyk7XG4gICAgICBpZiAoYWN0aXZlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgcGljayA9IGFjdGl2ZVtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhY3RpdmUubGVuZ3RoKV07XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmNlbGxzW3BpY2suaW5kZXhdO1xuICAgICAgICBpZiAoY2VsbCkge1xuICAgICAgICAgIGNvbnN0IHNwcmVhZCA9IGNlbGwuY2VsbFNpemUgKiAwLjI2O1xuICAgICAgICAgIGNvbnN0IHB4ID0gY2VsbC5jb250YWluZXIueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNwcmVhZCAqIDI7XG4gICAgICAgICAgY29uc3QgcHkgPSBjZWxsLmNvbnRhaW5lci55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogc3ByZWFkO1xuICAgICAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgICAgIHBpY2sudHlwZSA9PT0gJ2FsZ2FlJ1xuICAgICAgICAgICAgICA/IHNuYXAuaXNPdXRPZkxpbWl0c1xuICAgICAgICAgICAgICAgID8gMHhmN2I3MzFcbiAgICAgICAgICAgICAgICA6IDB4NWVmZmIwXG4gICAgICAgICAgICAgIDogMHg2Y2UzZmY7XG4gICAgICAgICAgY29uc3QgYXJjID0gdGhpcy5hZGQuY2lyY2xlKHB4LCBweSwgMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsIGNvbG9yLCAwLjc4KS5zZXREZXB0aCgxMSk7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICBnZng6IGFyYyxcbiAgICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgICAgIHZ5OiAtMTggLSBNYXRoLnJhbmRvbSgpICogMjAsXG4gICAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgICAgbWF4TGlmZTogMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHAuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAuZ2Z4LnggKz0gcC52eCAqIGR0O1xuICAgICAgcC5nZngueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLmdmeC5zZXRBbHBoYSgxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICB9XG5cbiAgICAvLyBFbGVjdHJpYyBzdXJnZSBmbGlja2VyIG9uIGxvY2tlZCBzZWN0b3JzXG4gICAgdGhpcy5lbGVjdHJpY0dmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgY2VsbCBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBjb25zdCBzID0gc25hcC5zZWN0b3JzW2NlbGwuaW5kZXhdO1xuICAgICAgaWYgKCFzLmxvY2tlZCkgY29udGludWU7XG4gICAgICBpZiAoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjIgKyBjZWxsLmluZGV4ICogMykgPiAtMC4yNSkge1xuICAgICAgICBjb25zdCBoYWxmID0gY2VsbC5jZWxsU2l6ZSAqIDAuNDQ7XG4gICAgICAgIGNvbnN0IGN4ID0gY2VsbC5jb250YWluZXIueDtcbiAgICAgICAgY29uc3QgY3kgPSBjZWxsLmNvbnRhaW5lci55O1xuICAgICAgICB0aGlzLmVsZWN0cmljR2Z4LmxpbmVTdHlsZSgxLjYsIDB4NmNmMmZmLCAwLjc1KTtcbiAgICAgICAgdGhpcy5lbGVjdHJpY0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5lbGVjdHJpY0dmeC5tb3ZlVG8oY3ggLSBoYWxmLCBjeSAtIGhhbGYpO1xuICAgICAgICB0aGlzLmVsZWN0cmljR2Z4LmxpbmVUbyhcbiAgICAgICAgICBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICAgIGN5IC0gaGFsZiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuZWxlY3RyaWNHZngubGluZVRvKGN4ICsgaGFsZiwgY3kgLSBoYWxmKTtcbiAgICAgICAgdGhpcy5lbGVjdHJpY0dmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3V0LW9mLWxpbWl0cyByZWQvYW1iZXIgd2FybmluZyBwZXJpbWV0ZXIgcHVsc2VcbiAgICB0aGlzLmhhemFyZEJvcmRlci5jbGVhcigpO1xuICAgIGlmIChzbmFwLmlzT3V0T2ZMaW1pdHMgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjI4ICsgMC4yOCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDguNSk7XG4gICAgICB0aGlzLmhhemFyZEJvcmRlci5saW5lU3R5bGUoMTAsIDB4ZmY0ZDRkLCBwdWxzZSk7XG4gICAgICB0aGlzLmhhemFyZEJvcmRlci5zdHJva2VSZWN0KDUsIDUsIHRoaXMuc2NhbGUud2lkdGggLSAxMCwgdGhpcy5zY2FsZS5oZWlnaHQgLSAxMCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIERheUZvcmVjYXN0LFxuICBEYXlQaGFzZSxcbiAgR2FtZVNjcmVlbixcbiAgSGlzdG9yeVBvaW50LFxuICBTZWN0b3JGb3JlY2FzdCxcbiAgU2VjdG9yU3RhdGUsXG4gIFNlY3RvclR5cGUsXG4gIFNpbVNuYXBzaG90LFxuICBUb29sTW9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX0NPTFMgPSA1O1xuZXhwb3J0IGNvbnN0IEdSSURfUk9XUyA9IDQ7XG5leHBvcnQgY29uc3QgVE9UQUxfU0VDVE9SUyA9IEdSSURfQ09MUyAqIEdSSURfUk9XUztcblxuZXhwb3J0IGNvbnN0IE1BWF9EQVlTID0gNjtcbmV4cG9ydCBjb25zdCBPMl9TVEFSVCA9IDIxLjA7XG5leHBvcnQgY29uc3QgTzJfU0FGRV9NSU4gPSAxOC4wO1xuZXhwb3J0IGNvbnN0IE8yX1NBRkVfTUFYID0gMjQuMDtcbmV4cG9ydCBjb25zdCBPMl9MRVRIQUxfTUlOID0gMTAuMDtcbmV4cG9ydCBjb25zdCBPMl9MRVRIQUxfTUFYID0gMzIuMDtcblxuZXhwb3J0IGNvbnN0IEFMR0FFX0lOSVRfTUFTUyA9IDEwLjA7XG5leHBvcnQgY29uc3QgQUxHQUVfTUFYX01BU1MgPSA4NS4wO1xuZXhwb3J0IGNvbnN0IEFMR0FFX08yX1BFUl9ERUxUQSA9IDAuNTA7XG5cbmV4cG9ydCBjb25zdCBJU09UT1BFX0lOSVRfTUFTUyA9IDE0LjA7XG5leHBvcnQgY29uc3QgSVNPVE9QRV9NSU5fTUFTUyA9IDAuODtcbmV4cG9ydCBjb25zdCBJU09UT1BFX08yX1BFUl9ERUxUQSA9IDAuNDU7XG5cbmV4cG9ydCBjb25zdCBCQVNFTElORV9PMl9EUkFJTiA9IDEuMjtcbmV4cG9ydCBjb25zdCBEQVlfRFVSQVRJT05fU0VDID0gNi4wO1xuXG5leHBvcnQgY29uc3QgTUlOX1JBVEUgPSAwLjA1O1xuZXhwb3J0IGNvbnN0IE1BWF9SQVRFID0gMC41MDtcblxuY29uc3QgQ09MX0xFVFRFUlMgPSBbJ0EnLCAnQicsICdDJywgJ0QnLCAnRSddO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIGNoYW5nZTogKHNuYXBzaG90OiBTaW1TbmFwc2hvdCkgPT4gdm9pZDtcbiAgcGxhY2U6IChpbmRleDogbnVtYmVyLCB0eXBlOiBTZWN0b3JUeXBlKSA9PiB2b2lkO1xuICB2YWx2ZTogKGluZGV4OiBudW1iZXIsIHJhdGU6IG51bWJlcikgPT4gdm9pZDtcbiAgc3VucmlzZTogKGRheTogbnVtYmVyKSA9PiB2b2lkO1xuICBkYXlDb21wbGV0ZTogKGRheTogbnVtYmVyKSA9PiB2b2lkO1xuICBzdXJnZTogKGxvY2tlZEluZGljZXM6IG51bWJlcltdKSA9PiB2b2lkO1xuICBrbGF4b246IChveHlnZW46IG51bWJlcikgPT4gdm9pZDtcbiAgdmljdG9yeTogKHNuYXBzaG90OiBTaW1TbmFwc2hvdCkgPT4gdm9pZDtcbiAgZ2FtZW92ZXI6IChzbmFwc2hvdDogU2ltU25hcHNob3QpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIHJvdW5kUmF0ZShyOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBzdGVwcGVkID0gTWF0aC5yb3VuZChyICogMjApIC8gMjA7XG4gIHJldHVybiBjbGFtcChOdW1iZXIoc3RlcHBlZC50b0ZpeGVkKDIpKSwgTUlOX1JBVEUsIE1BWF9SQVRFKTtcbn1cblxuZXhwb3J0IGNsYXNzIEJpb0RvbWVTaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHVibGljIGRheSA9IDE7XG4gIHB1YmxpYyBwaGFzZTogRGF5UGhhc2UgPSAnY2FsaWJyYXRpb24nO1xuICBwdWJsaWMgZGF5UHJvZ3Jlc3MgPSAwO1xuICBwdWJsaWMgc3BlZWRNdWx0aXBsaWVyID0gMTtcbiAgcHVibGljIG94eWdlbiA9IE8yX1NUQVJUO1xuICBwdWJsaWMgaW50ZWdyaXR5ID0gMTAwO1xuICBwdWJsaWMgbWVkaWNpbmFsWWllbGQgPSAwO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgc2VsZWN0ZWRTZWN0b3IgPSA2OyAvLyBCMlxuICBwdWJsaWMgdG9vbE1vZGU6IFRvb2xNb2RlID0gJ2luc3BlY3QnO1xuICBwdWJsaWMgYWxlcnRUZXh0ID0gJyc7XG4gIHB1YmxpYyBhbGVydExldmVsOiAnbm9uZScgfCAnc3VyZ2UnIHwgJ2RhbmdlcicgPSAnbm9uZSc7XG4gIHB1YmxpYyBmYWlsUmVhc29uID0gJyc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgc2VjdG9yczogU2VjdG9yU3RhdGVbXSA9IFtdO1xuICBwdWJsaWMgaGlzdG9yeTogSGlzdG9yeVBvaW50W10gPSBbXTtcblxuICBwcml2YXRlIG5leHRIaXN0b3J5U2FtcGxlID0gMC4xO1xuICBwcml2YXRlIGtsYXhvbkNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmluaXRHcmlkKCk7XG4gICAgdGhpcy5zZWVkU3RhcnRpbmdEb21lKCk7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIExDRyBzbyByZXBsYXlzICYgdGVzdHMgYXJlIHByZWRpY3RhYmxlIHlldCB2YXJpZWRcbiAgICB0aGlzLnJuZ1N0YXRlID0gKHRoaXMucm5nU3RhdGUgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHRoaXMucm5nU3RhdGUgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0R3JpZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNlY3RvcnMgPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IGluZGV4ID0gciAqIEdSSURfQ09MUyArIGM7XG4gICAgICAgIHRoaXMuc2VjdG9ycy5wdXNoKHtcbiAgICAgICAgICBpbmRleCxcbiAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgcm93OiByLFxuICAgICAgICAgIGxhYmVsOiBgJHtDT0xfTEVUVEVSU1tjXX0ke3IgKyAxfWAsXG4gICAgICAgICAgdHlwZTogJ2VtcHR5JyxcbiAgICAgICAgICBtYXNzOiAwLFxuICAgICAgICAgIHJhdGU6IDAuMixcbiAgICAgICAgICBsb2NrZWQ6IGZhbHNlLFxuICAgICAgICAgIHdpbHRlZDogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZFN0YXJ0aW5nRG9tZSgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zZWN0b3JzKSB7XG4gICAgICBzLnR5cGUgPSAnZW1wdHknO1xuICAgICAgcy5tYXNzID0gMDtcbiAgICAgIHMucmF0ZSA9IDAuMjtcbiAgICAgIHMubG9ja2VkID0gZmFsc2U7XG4gICAgICBzLndpbHRlZCA9IGZhbHNlO1xuICAgIH1cbiAgICAvLyBQcmUtc2VlZCAyIEFsZ2FlIGN1bHR1cmVzIGFuZCAyIE1lZGljaW5hbCBJc290b3BlcyBzbyB0aGUgYmlvLWRvbWUgaXMgYWxpdmUgaW1tZWRpYXRlbHlcbiAgICB0aGlzLnNldFNlY3RvclJhdyg2LCAnYWxnYWUnLCBBTEdBRV9JTklUX01BU1MsIDAuMik7ICAgLy8gQjJcbiAgICB0aGlzLnNldFNlY3RvclJhdyg4LCAnYWxnYWUnLCBBTEdBRV9JTklUX01BU1MsIDAuMjUpOyAgLy8gRDJcbiAgICB0aGlzLnNldFNlY3RvclJhdygxMSwgJ2lzb3RvcGUnLCBJU09UT1BFX0lOSVRfTUFTUywgMC4yKTsgLy8gQjNcbiAgICB0aGlzLnNldFNlY3RvclJhdygxMywgJ2lzb3RvcGUnLCBJU09UT1BFX0lOSVRfTUFTUywgMC4yKTsgLy8gRDNcblxuICAgIHRoaXMuZGF5ID0gMTtcbiAgICB0aGlzLnBoYXNlID0gJ2NhbGlicmF0aW9uJztcbiAgICB0aGlzLmRheVByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IDE7XG4gICAgdGhpcy5veHlnZW4gPSBPMl9TVEFSVDtcbiAgICB0aGlzLmludGVncml0eSA9IDEwMDtcbiAgICB0aGlzLm1lZGljaW5hbFlpZWxkID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkU2VjdG9yID0gNjtcbiAgICB0aGlzLnRvb2xNb2RlID0gJ2luc3BlY3QnO1xuICAgIHRoaXMuYWxlcnRUZXh0ID0gJyc7XG4gICAgdGhpcy5hbGVydExldmVsID0gJ25vbmUnO1xuICAgIHRoaXMuZmFpbFJlYXNvbiA9ICcnO1xuICAgIHRoaXMubmV4dEhpc3RvcnlTYW1wbGUgPSAwLjE7XG4gICAgdGhpcy5rbGF4b25Db29sZG93biA9IDA7XG5cbiAgICB0aGlzLmhpc3RvcnkgPSBbXG4gICAgICB7XG4gICAgICAgIHRpbWU6IDAsXG4gICAgICAgIG94eWdlbjogdGhpcy5veHlnZW4sXG4gICAgICAgIGFsZ2FlTWFzczogdGhpcy5nZXRUb3RhbE1hc3MoJ2FsZ2FlJyksXG4gICAgICAgIGlzb3RvcGVNYXNzOiB0aGlzLmdldFRvdGFsTWFzcygnaXNvdG9wZScpLFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTZWN0b3JSYXcoaW5kZXg6IG51bWJlciwgdHlwZTogU2VjdG9yVHlwZSwgbWFzczogbnVtYmVyLCByYXRlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zZWN0b3JzW2luZGV4XTtcbiAgICBpZiAoIXMpIHJldHVybjtcbiAgICBzLnR5cGUgPSB0eXBlO1xuICAgIHMubWFzcyA9IG1hc3M7XG4gICAgcy5yYXRlID0gcm91bmRSYXRlKHJhdGUpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3TWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLnJuZ1N0YXRlID0gKERhdGUubm93KCkgJiAweGZmZmZmZmYpIF4gMHg1YTNjMWQ7XG4gICAgdGhpcy5zZWVkU3RhcnRpbmdEb21lKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGdldFRvdGFsTWFzcyh0eXBlOiAnYWxnYWUnIHwgJ2lzb3RvcGUnKTogbnVtYmVyIHtcbiAgICBsZXQgc3VtID0gMDtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zZWN0b3JzKSB7XG4gICAgICBpZiAocy50eXBlID09PSB0eXBlKSBzdW0gKz0gcy5tYXNzO1xuICAgIH1cbiAgICByZXR1cm4gc3VtO1xuICB9XG5cbiAgcHVibGljIGlzT3V0T2ZTYWZlTGltaXRzKG8yID0gdGhpcy5veHlnZW4pOiBib29sZWFuIHtcbiAgICByZXR1cm4gbzIgPCBPMl9TQUZFX01JTiB8fCBvMiA+IE8yX1NBRkVfTUFYO1xuICB9XG5cbiAgcHVibGljIHNldFRvb2xNb2RlKG1vZGU6IFRvb2xNb2RlKTogdm9pZCB7XG4gICAgdGhpcy50b29sTW9kZSA9IG1vZGU7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFNlY3RvcihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBUT1RBTF9TRUNUT1JTKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFNlY3RvciA9IGluZGV4O1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBpbnRlcmFjdFNlY3RvcihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBUT1RBTF9TRUNUT1JTKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFNlY3RvciA9IGluZGV4O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2NhbGlicmF0aW9uJykge1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNlY3RvciA9IHRoaXMuc2VjdG9yc1tpbmRleF07XG4gICAgaWYgKHRoaXMudG9vbE1vZGUgPT09ICdpbnNwZWN0Jykge1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzZWN0b3IubG9ja2VkKSB7XG4gICAgICB0aGlzLmFsZXJ0VGV4dCA9IGBTZWN0b3IgJHtzZWN0b3IubGFiZWx9IGlzIFNVUkdFIExPQ0tFRCBmb3IgRGF5ICR7dGhpcy5kYXl9IWA7XG4gICAgICB0aGlzLmFsZXJ0TGV2ZWwgPSAnc3VyZ2UnO1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnRvb2xNb2RlID09PSAnYWxnYWUnKSB7XG4gICAgICB0aGlzLnBsYWNlU2VjdG9yKGluZGV4LCAnYWxnYWUnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudG9vbE1vZGUgPT09ICdpc290b3BlJykge1xuICAgICAgdGhpcy5wbGFjZVNlY3RvcihpbmRleCwgJ2lzb3RvcGUnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudG9vbE1vZGUgPT09ICdjbGVhcicpIHtcbiAgICAgIHRoaXMucGxhY2VTZWN0b3IoaW5kZXgsICdlbXB0eScpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGFjZVNlY3RvcihpbmRleDogbnVtYmVyLCB0eXBlOiBTZWN0b3JUeXBlKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2NhbGlicmF0aW9uJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHMgPSB0aGlzLnNlY3RvcnNbaW5kZXhdO1xuICAgIGlmICghcyB8fCBzLmxvY2tlZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgaWYgKHR5cGUgPT09ICdlbXB0eScpIHtcbiAgICAgIGlmIChzLnR5cGUgPT09ICdlbXB0eScpIHJldHVybiBmYWxzZTtcbiAgICAgIHMudHlwZSA9ICdlbXB0eSc7XG4gICAgICBzLm1hc3MgPSAwO1xuICAgICAgcy53aWx0ZWQgPSBmYWxzZTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdhbGdhZScpIHtcbiAgICAgIGlmIChzLnR5cGUgPT09ICdhbGdhZScpIHJldHVybiBmYWxzZTtcbiAgICAgIHMudHlwZSA9ICdhbGdhZSc7XG4gICAgICBzLm1hc3MgPSBBTEdBRV9JTklUX01BU1M7XG4gICAgICBzLnJhdGUgPSAwLjI7XG4gICAgICBzLndpbHRlZCA9IHRoaXMuaXNPdXRPZlNhZmVMaW1pdHMoKTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdpc290b3BlJykge1xuICAgICAgaWYgKHMudHlwZSA9PT0gJ2lzb3RvcGUnKSByZXR1cm4gZmFsc2U7XG4gICAgICBzLnR5cGUgPSAnaXNvdG9wZSc7XG4gICAgICBzLm1hc3MgPSBJU09UT1BFX0lOSVRfTUFTUztcbiAgICAgIHMucmF0ZSA9IDAuMjtcbiAgICAgIHMud2lsdGVkID0gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHRoaXMuZW1pdCgncGxhY2UnLCBpbmRleCwgdHlwZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2V0VmFsdmVSYXRlKGluZGV4OiBudW1iZXIsIHJhdGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdjYWxpYnJhdGlvbicpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzID0gdGhpcy5zZWN0b3JzW2luZGV4XTtcbiAgICBpZiAoIXMgfHwgcy5sb2NrZWQgfHwgcy50eXBlID09PSAnZW1wdHknKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBjbGFtcGVkID0gcm91bmRSYXRlKHJhdGUpO1xuICAgIGlmIChNYXRoLmFicyhjbGFtcGVkIC0gcy5yYXRlKSA8IDAuMDAxKSByZXR1cm4gZmFsc2U7XG4gICAgcy5yYXRlID0gY2xhbXBlZDtcbiAgICB0aGlzLmVtaXQoJ3ZhbHZlJywgaW5kZXgsIGNsYW1wZWQpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTcGVlZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IHRoaXMuc3BlZWRNdWx0aXBsaWVyID09PSAxID8gMiA6IDE7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RGF5KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdjYWxpYnJhdGlvbicpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnBoYXNlID0gJ3NpbXVsYXRpbmcnO1xuICAgIHRoaXMuZGF5UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMubmV4dEhpc3RvcnlTYW1wbGUgPSAwLjE7XG4gICAgdGhpcy5rbGF4b25Db29sZG93biA9IDA7XG4gICAgaWYgKHRoaXMuYWxlcnRMZXZlbCA9PT0gJ3N1cmdlJykge1xuICAgICAgdGhpcy5hbGVydFRleHQgPSAnJztcbiAgICAgIHRoaXMuYWxlcnRMZXZlbCA9ICdub25lJztcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdW5yaXNlJywgdGhpcy5kYXkpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjb21wdXRlRm9yZWNhc3QoKTogRGF5Rm9yZWNhc3Qge1xuICAgIGxldCBuZXRPMiA9IC1CQVNFTElORV9PMl9EUkFJTjtcbiAgICBsZXQgZW5kQWxnYWUgPSAwO1xuICAgIGxldCBlbmRJc290b3BlID0gMDtcbiAgICBsZXQgcHJvamVjdGVkWWllbGQgPSAwO1xuICAgIGNvbnN0IHNlY3RvckZvcmVjYXN0czogU2VjdG9yRm9yZWNhc3RbXSA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2VjdG9ycykge1xuICAgICAgaWYgKHMudHlwZSA9PT0gJ2FsZ2FlJykge1xuICAgICAgICBjb25zdCBlbmRNYXNzID0gTWF0aC5taW4oQUxHQUVfTUFYX01BU1MsIHMubWFzcyAqICgxICsgcy5yYXRlKSk7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gZW5kTWFzcyAtIHMubWFzcztcbiAgICAgICAgY29uc3QgbzJEZWx0YSA9IGRlbHRhICogQUxHQUVfTzJfUEVSX0RFTFRBO1xuICAgICAgICBuZXRPMiArPSBvMkRlbHRhO1xuICAgICAgICBlbmRBbGdhZSArPSBlbmRNYXNzO1xuICAgICAgICBzZWN0b3JGb3JlY2FzdHMucHVzaCh7XG4gICAgICAgICAgaW5kZXg6IHMuaW5kZXgsXG4gICAgICAgICAgc3RhcnRNYXNzOiBzLm1hc3MsXG4gICAgICAgICAgZW5kTWFzcyxcbiAgICAgICAgICBkZWx0YU1hc3M6IGRlbHRhLFxuICAgICAgICAgIG8yRGVsdGEsXG4gICAgICAgICAgeWllbGREZWx0YTogMCxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKHMudHlwZSA9PT0gJ2lzb3RvcGUnKSB7XG4gICAgICAgIGNvbnN0IGVuZE1hc3MgPSBNYXRoLm1heChJU09UT1BFX01JTl9NQVNTLCBzLm1hc3MgKiAoMSAtIHMucmF0ZSkpO1xuICAgICAgICBjb25zdCBkZWx0YSA9IGVuZE1hc3MgLSBzLm1hc3M7IC8vIG5lZ2F0aXZlXG4gICAgICAgIGNvbnN0IGRlY2F5ZWQgPSAtZGVsdGE7XG4gICAgICAgIGNvbnN0IG8yRGVsdGEgPSAtZGVjYXllZCAqIElTT1RPUEVfTzJfUEVSX0RFTFRBO1xuICAgICAgICBuZXRPMiArPSBvMkRlbHRhO1xuICAgICAgICBlbmRJc290b3BlICs9IGVuZE1hc3M7XG4gICAgICAgIHByb2plY3RlZFlpZWxkICs9IGRlY2F5ZWQ7XG4gICAgICAgIHNlY3RvckZvcmVjYXN0cy5wdXNoKHtcbiAgICAgICAgICBpbmRleDogcy5pbmRleCxcbiAgICAgICAgICBzdGFydE1hc3M6IHMubWFzcyxcbiAgICAgICAgICBlbmRNYXNzLFxuICAgICAgICAgIGRlbHRhTWFzczogZGVsdGEsXG4gICAgICAgICAgbzJEZWx0YSxcbiAgICAgICAgICB5aWVsZERlbHRhOiBkZWNheWVkLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlY3RvckZvcmVjYXN0cy5wdXNoKHtcbiAgICAgICAgICBpbmRleDogcy5pbmRleCxcbiAgICAgICAgICBzdGFydE1hc3M6IDAsXG4gICAgICAgICAgZW5kTWFzczogMCxcbiAgICAgICAgICBkZWx0YU1hc3M6IDAsXG4gICAgICAgICAgbzJEZWx0YTogMCxcbiAgICAgICAgICB5aWVsZERlbHRhOiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBlbmRPMiA9IGNsYW1wKHRoaXMub3h5Z2VuICsgbmV0TzIsIDAsIDQwKTtcbiAgICBsZXQgc3RhdHVzOiAnc2FmZScgfCAnd2FybicgfCAnZGFuZ2VyJyA9ICdzYWZlJztcbiAgICBpZiAoZW5kTzIgPCBPMl9MRVRIQUxfTUlOICsgMiB8fCBlbmRPMiA+IE8yX0xFVEhBTF9NQVggLSAyKSB7XG4gICAgICBzdGF0dXMgPSAnZGFuZ2VyJztcbiAgICB9IGVsc2UgaWYgKGVuZE8yIDwgTzJfU0FGRV9NSU4gfHwgZW5kTzIgPiBPMl9TQUZFX01BWCkge1xuICAgICAgc3RhdHVzID0gJ3dhcm4nO1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBzdGFydE8yOiB0aGlzLm94eWdlbixcbiAgICAgIGVuZE8yLFxuICAgICAgbmV0TzJEZWx0YTogbmV0TzIsXG4gICAgICBlbmRBbGdhZU1hc3M6IGVuZEFsZ2FlLFxuICAgICAgZW5kSXNvdG9wZU1hc3M6IGVuZElzb3RvcGUsXG4gICAgICBwcm9qZWN0ZWRZaWVsZCxcbiAgICAgIHN0YXR1cyxcbiAgICAgIHNlY3RvcnM6IHNlY3RvckZvcmVjYXN0cyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnc2ltdWxhdGluZycpIHJldHVybjtcbiAgICBpZiAoZHRTZWNvbmRzIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IHNjYWxlZER0ID0gZHRTZWNvbmRzICogdGhpcy5zcGVlZE11bHRpcGxpZXI7XG4gICAgY29uc3QgcmF3RnJhYyA9IHNjYWxlZER0IC8gREFZX0RVUkFUSU9OX1NFQztcbiAgICBjb25zdCByZW1haW5pbmcgPSAxIC0gdGhpcy5kYXlQcm9ncmVzcztcbiAgICBjb25zdCBzdGVwRnJhYyA9IE1hdGgubWluKHJhd0ZyYWMsIHJlbWFpbmluZyk7XG5cbiAgICBjb25zdCBvdXRPZkxpbWl0cyA9IHRoaXMuaXNPdXRPZlNhZmVMaW1pdHMoKTtcbiAgICBsZXQgbzJEZWx0YSA9IC1CQVNFTElORV9PMl9EUkFJTiAqIHN0ZXBGcmFjO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2VjdG9ycykge1xuICAgICAgaWYgKHMudHlwZSA9PT0gJ2FsZ2FlJykge1xuICAgICAgICBzLndpbHRlZCA9IG91dE9mTGltaXRzO1xuICAgICAgICAvLyBPdXQtb2YtbGltaXRzIG94eWdlbiBzdHJlc3NlcyBhbGdhZSBhbmQgc2xvd3MgZ3Jvd3RoXG4gICAgICAgIGNvbnN0IGVmZmVjdGl2ZVJhdGUgPSBvdXRPZkxpbWl0cyA/IHMucmF0ZSAqIDAuNTUgOiBzLnJhdGU7XG4gICAgICAgIGNvbnN0IGZhY3RvciA9IE1hdGgucG93KDEgKyBlZmZlY3RpdmVSYXRlLCBzdGVwRnJhYyk7XG4gICAgICAgIGNvbnN0IG5leHRNYXNzID0gTWF0aC5taW4oQUxHQUVfTUFYX01BU1MsIHMubWFzcyAqIGZhY3Rvcik7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gbmV4dE1hc3MgLSBzLm1hc3M7XG4gICAgICAgIHMubWFzcyA9IG5leHRNYXNzO1xuICAgICAgICBvMkRlbHRhICs9IGRlbHRhICogQUxHQUVfTzJfUEVSX0RFTFRBO1xuICAgICAgfSBlbHNlIGlmIChzLnR5cGUgPT09ICdpc290b3BlJykge1xuICAgICAgICBzLndpbHRlZCA9IGZhbHNlO1xuICAgICAgICBjb25zdCBmYWN0b3IgPSBNYXRoLnBvdygxIC0gcy5yYXRlLCBzdGVwRnJhYyk7XG4gICAgICAgIGNvbnN0IG5leHRNYXNzID0gTWF0aC5tYXgoSVNPVE9QRV9NSU5fTUFTUywgcy5tYXNzICogZmFjdG9yKTtcbiAgICAgICAgY29uc3QgZGVjYXllZCA9IHMubWFzcyAtIG5leHRNYXNzO1xuICAgICAgICBzLm1hc3MgPSBuZXh0TWFzcztcbiAgICAgICAgbzJEZWx0YSAtPSBkZWNheWVkICogSVNPVE9QRV9PMl9QRVJfREVMVEE7XG4gICAgICAgIHRoaXMubWVkaWNpbmFsWWllbGQgKz0gZGVjYXllZDtcbiAgICAgICAgdGhpcy5zY29yZSArPSBkZWNheWVkICogMTI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5veHlnZW4gPSBjbGFtcCh0aGlzLm94eWdlbiArIG8yRGVsdGEsIDAsIDQwKTtcbiAgICB0aGlzLmRheVByb2dyZXNzICs9IHN0ZXBGcmFjO1xuXG4gICAgLy8gT3V0LW9mLWxpbWl0cyBjb25zZXF1ZW5jZXM6IGludGVncml0eSBkcmFpbiwgd2lsdGluZywgd2FybmluZyBrbGF4b25cbiAgICBjb25zdCBub3dPdXQgPSB0aGlzLmlzT3V0T2ZTYWZlTGltaXRzKCk7XG4gICAgaWYgKG5vd091dCkge1xuICAgICAgY29uc3Qgb3ZlcnNob290ID1cbiAgICAgICAgdGhpcy5veHlnZW4gPCBPMl9TQUZFX01JTlxuICAgICAgICAgID8gTzJfU0FGRV9NSU4gLSB0aGlzLm94eWdlblxuICAgICAgICAgIDogdGhpcy5veHlnZW4gLSBPMl9TQUZFX01BWDtcbiAgICAgIC8vIERyYWluIGludGVncml0eSBwcm9wb3J0aW9uYWxseSB0byBzZXZlcml0eVxuICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmludGVncml0eSAtICg4ICsgb3ZlcnNob290ICogNS41KSAqIHN0ZXBGcmFjKTtcbiAgICAgIHRoaXMuYWxlcnRUZXh0ID1cbiAgICAgICAgdGhpcy5veHlnZW4gPCBPMl9TQUZFX01JTlxuICAgICAgICAgID8gYE9cdTIwODIgSFlQT1hJQSBXQVJOSU5HICgke3RoaXMub3h5Z2VuLnRvRml4ZWQoMSl9JSkgXHUyMDE0IEFMR0FFIFdJTFRJTkchYFxuICAgICAgICAgIDogYE9cdTIwODIgSFlQRVJPWElBIE9WRVJGTE9XICgke3RoaXMub3h5Z2VuLnRvRml4ZWQoMSl9JSkgXHUyMDE0IEJJTy1ET01FIFNUUkVTUyFgO1xuICAgICAgdGhpcy5hbGVydExldmVsID0gJ2Rhbmdlcic7XG5cbiAgICAgIHRoaXMua2xheG9uQ29vbGRvd24gLT0gZHRTZWNvbmRzO1xuICAgICAgaWYgKHRoaXMua2xheG9uQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmtsYXhvbkNvb2xkb3duID0gMS42NTtcbiAgICAgICAgdGhpcy5lbWl0KCdrbGF4b24nLCB0aGlzLm94eWdlbik7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFsZXJ0TGV2ZWwgPT09ICdkYW5nZXInKSB7XG4gICAgICB0aGlzLmFsZXJ0VGV4dCA9ICcnO1xuICAgICAgdGhpcy5hbGVydExldmVsID0gJ25vbmUnO1xuICAgIH1cblxuICAgIC8vIFJlY29yZCBjb250aW51b3VzIHRlbGVtZXRyeSBwb2ludFxuICAgIGlmICh0aGlzLmRheVByb2dyZXNzID49IHRoaXMubmV4dEhpc3RvcnlTYW1wbGUgfHwgdGhpcy5kYXlQcm9ncmVzcyA+PSAxKSB7XG4gICAgICB0aGlzLm5leHRIaXN0b3J5U2FtcGxlID0gTWF0aC5taW4oMSwgdGhpcy5uZXh0SGlzdG9yeVNhbXBsZSArIDAuMSk7XG4gICAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICAgIHRpbWU6IHRoaXMuZGF5IC0gMSArIHRoaXMuZGF5UHJvZ3Jlc3MsXG4gICAgICAgIG94eWdlbjogdGhpcy5veHlnZW4sXG4gICAgICAgIGFsZ2FlTWFzczogdGhpcy5nZXRUb3RhbE1hc3MoJ2FsZ2FlJyksXG4gICAgICAgIGlzb3RvcGVNYXNzOiB0aGlzLmdldFRvdGFsTWFzcygnaXNvdG9wZScpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbGV0aGFsIGZhaWx1cmVcbiAgICBpZiAodGhpcy5pbnRlZ3JpdHkgPD0gMCB8fCB0aGlzLm94eWdlbiA8PSBPMl9MRVRIQUxfTUlOIHx8IHRoaXMub3h5Z2VuID49IE8yX0xFVEhBTF9NQVgpIHtcbiAgICAgIHRoaXMuaW50ZWdyaXR5ID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZmFpbFJlYXNvbiA9XG4gICAgICAgIHRoaXMub3h5Z2VuIDw9IE8yX0xFVEhBTF9NSU5cbiAgICAgICAgICA/ICdDcml0aWNhbCBoeXBveGlhOiBPeHlnZW4gZHJvcHBlZCB0byBsZXRoYWwgbGV2ZWxzLidcbiAgICAgICAgICA6IHRoaXMub3h5Z2VuID49IE8yX0xFVEhBTF9NQVhcbiAgICAgICAgICAgID8gJ0NyaXRpY2FsIGh5cGVyb3hpYTogVW5jaGVja2VkIGFsZ2FlIGJsb29tIHRyaWdnZXJlZCBhIHByZXNzdXJlIG92ZXJmbG93LidcbiAgICAgICAgICAgIDogJ0hhYml0YXQgSW50ZWdyaXR5IGNvbGxhcHNlZCBmcm9tIHByb2xvbmdlZCBvdXQtb2YtbGltaXRzIG94eWdlbiBleHBvc3VyZS4nO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZ2V0U25hcHNob3QoKTtcbiAgICAgIHRoaXMuZW1pdCgnZ2FtZW92ZXInLCBzbmFwKTtcbiAgICAgIHRoaXMuZW1pdCgnY2hhbmdlJywgc25hcCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRW5kIG9mIERheSB0cmFuc2l0aW9uXG4gICAgaWYgKHRoaXMuZGF5UHJvZ3Jlc3MgPj0gMSAtIDFlLTYpIHtcbiAgICAgIHRoaXMuY29tcGxldGVEYXkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVEYXkoKTogdm9pZCB7XG4gICAgdGhpcy5kYXlQcm9ncmVzcyA9IDE7XG4gICAgLy8gU3RhYmlsaXR5IGJvbnVzIGlmIGVuZGVkIGluc2lkZSBzYWZlIHpvbmVcbiAgICBpZiAoIXRoaXMuaXNPdXRPZlNhZmVMaW1pdHMoKSkge1xuICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICAvLyBTbGlnaHQgaW50ZWdyaXR5IHJlY292ZXJ5IHdoZW4gc3RhYmxlXG4gICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkgKyA1KTtcbiAgICB9XG5cbiAgICBjb25zdCBmaW5pc2hlZERheSA9IHRoaXMuZGF5O1xuICAgIHRoaXMuZW1pdCgnZGF5Q29tcGxldGUnLCBmaW5pc2hlZERheSk7XG5cbiAgICBpZiAodGhpcy5kYXkgPj0gTUFYX0RBWVMpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZCh0aGlzLmludGVncml0eSAqIDUpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgICAgdGhpcy5lbWl0KCd2aWN0b3J5Jywgc25hcCk7XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZScsIHNuYXApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgdG8gbmV4dCBQcmUtRGF3biBDYWxpYnJhdGlvblxuICAgIHRoaXMuZGF5ICs9IDE7XG4gICAgdGhpcy5waGFzZSA9ICdjYWxpYnJhdGlvbic7XG4gICAgdGhpcy5kYXlQcm9ncmVzcyA9IDA7XG5cbiAgICAvLyBDbGVhciBwcmV2aW91cyBkYXkncyBsb2Nrc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNlY3RvcnMpIHtcbiAgICAgIHMubG9ja2VkID0gZmFsc2U7XG4gICAgICBzLndpbHRlZCA9IHRoaXMuaXNPdXRPZlNhZmVMaW1pdHMoKTtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIFBvd2VyIFN1cmdlIG9uIERheSAyKyAoMSBzZWN0b3Igb24gRGF5cyAyLTMsIDIgc2VjdG9ycyBvbiBEYXlzIDQtNilcbiAgICBjb25zdCBsb2NrQ291bnQgPSB0aGlzLmRheSA+PSA0ID8gMiA6IDE7XG4gICAgY29uc3QgbG9ja2VkSW5kaWNlcyA9IHRoaXMudHJpZ2dlclBvd2VyU3VyZ2UobG9ja0NvdW50KTtcbiAgICBpZiAobG9ja2VkSW5kaWNlcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBsYWJlbHMgPSBsb2NrZWRJbmRpY2VzLm1hcCgoaWR4KSA9PiB0aGlzLnNlY3RvcnNbaWR4XS5sYWJlbCkuam9pbignICYgJyk7XG4gICAgICB0aGlzLmFsZXJ0VGV4dCA9IGBQT1dFUiBTVVJHRSEgU2VjdG9yJHtsb2NrZWRJbmRpY2VzLmxlbmd0aCA+IDEgPyAncycgOiAnJ30gJHtsYWJlbHN9IHZhbHZlJHtsb2NrZWRJbmRpY2VzLmxlbmd0aCA+IDEgPyAncycgOiAnJ30gbG9ja2VkIGZvciBEYXkgJHt0aGlzLmRheX0uYDtcbiAgICAgIHRoaXMuYWxlcnRMZXZlbCA9ICdzdXJnZSc7XG4gICAgICB0aGlzLmVtaXQoJ3N1cmdlJywgbG9ja2VkSW5kaWNlcyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUG93ZXJTdXJnZShjb3VudDogbnVtYmVyKTogbnVtYmVyW10ge1xuICAgIC8vIFByZWZlciBsb2NraW5nIG9jY3VwaWVkIHNlY3RvcnMgc28gdGhlIHBsYXllciBnZW51aW5lbHkgYWRhcHRzIGFyb3VuZCBhY3RpdmUgdmFsdmVzXG4gICAgY29uc3Qgb2NjdXBpZWQgPSB0aGlzLnNlY3RvcnMuZmlsdGVyKChzKSA9PiBzLnR5cGUgIT09ICdlbXB0eScpLm1hcCgocykgPT4gcy5pbmRleCk7XG4gICAgY29uc3QgcG9vbCA9IG9jY3VwaWVkLmxlbmd0aCA+PSBjb3VudCA/IFsuLi5vY2N1cGllZF0gOiB0aGlzLnNlY3RvcnMubWFwKChzKSA9PiBzLmluZGV4KTtcbiAgICBjb25zdCBjaG9zZW46IG51bWJlcltdID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50ICYmIHBvb2wubGVuZ3RoID4gMDsgaSsrKSB7XG4gICAgICBjb25zdCBwaWNrSWR4ID0gTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIHBvb2wubGVuZ3RoKTtcbiAgICAgIGNvbnN0IHNlY3RvcklkeCA9IHBvb2wuc3BsaWNlKHBpY2tJZHgsIDEpWzBdO1xuICAgICAgdGhpcy5zZWN0b3JzW3NlY3RvcklkeF0ubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGNob3Nlbi5wdXNoKHNlY3RvcklkeCk7XG4gICAgfVxuICAgIHJldHVybiBjaG9zZW47XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogU2ltU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgZGF5OiB0aGlzLmRheSxcbiAgICAgIG1heERheXM6IE1BWF9EQVlTLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBkYXlQcm9ncmVzczogdGhpcy5kYXlQcm9ncmVzcyxcbiAgICAgIHNwZWVkTXVsdGlwbGllcjogdGhpcy5zcGVlZE11bHRpcGxpZXIsXG4gICAgICBveHlnZW46IHRoaXMub3h5Z2VuLFxuICAgICAgaW50ZWdyaXR5OiB0aGlzLmludGVncml0eSxcbiAgICAgIG1lZGljaW5hbFlpZWxkOiB0aGlzLm1lZGljaW5hbFlpZWxkLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBzZWxlY3RlZFNlY3RvcjogdGhpcy5zZWxlY3RlZFNlY3RvcixcbiAgICAgIHRvb2xNb2RlOiB0aGlzLnRvb2xNb2RlLFxuICAgICAgYWxlcnRUZXh0OiB0aGlzLmFsZXJ0VGV4dCxcbiAgICAgIGFsZXJ0TGV2ZWw6IHRoaXMuYWxlcnRMZXZlbCxcbiAgICAgIGlzT3V0T2ZMaW1pdHM6IHRoaXMuaXNPdXRPZlNhZmVMaW1pdHMoKSxcbiAgICAgIGZhaWxSZWFzb246IHRoaXMuZmFpbFJlYXNvbixcbiAgICAgIHNlY3RvcnM6IHRoaXMuc2VjdG9ycy5tYXAoKHMpID0+ICh7IC4uLnMgfSkpLFxuICAgICAgaGlzdG9yeTogdGhpcy5oaXN0b3J5LFxuICAgICAgZm9yZWNhc3Q6IHRoaXMuY29tcHV0ZUZvcmVjYXN0KCksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIE1BWF9EQVlTLFxuICBPMl9MRVRIQUxfTUFYLFxuICBPMl9MRVRIQUxfTUlOLFxuICBPMl9TQUZFX01BWCxcbiAgTzJfU0FGRV9NSU4sXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTaW1TbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVGVsZW1ldHJ5Q2hhcnQge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNvbnRleHQgZm9yIHRlbGVtZXRyeSBjaGFydCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3NzVyA9IE1hdGgubWF4KDE4MCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IDMwMCkpO1xuICAgIGNvbnN0IGNzc0ggPSBNYXRoLm1heCg3MiwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCB8fCAxMjApKTtcblxuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gTWF0aC5yb3VuZChjc3NXICogZHByKSB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IE1hdGgucm91bmQoY3NzSCAqIGRwcikpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZChjc3NXICogZHByKTtcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoY3NzSCAqIGRwcik7XG4gICAgfVxuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUoZHByLCBkcHIpO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MTExYSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIGNzc1csIGNzc0gpO1xuXG4gICAgY29uc3QgcGFkTCA9IDI4O1xuICAgIGNvbnN0IHBhZFIgPSAxMDtcbiAgICBjb25zdCBwYWRUID0gMTA7XG4gICAgY29uc3QgcGFkQiA9IDE4O1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMTAsIGNzc1cgLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCgxMCwgY3NzSCAtIHBhZFQgLSBwYWRCKTtcblxuICAgIGNvbnN0IHhPZiA9ICh0OiBudW1iZXIpID0+IHBhZEwgKyAodCAvIE1BWF9EQVlTKSAqIHBsb3RXO1xuICAgIGNvbnN0IHlPZk8yID0gKG8yOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChPMl9MRVRIQUxfTUlOLCBNYXRoLm1pbihPMl9MRVRIQUxfTUFYLCBvMikpO1xuICAgICAgY29uc3Qgbm9ybSA9IChjbGFtcGVkIC0gTzJfTEVUSEFMX01JTikgLyAoTzJfTEVUSEFMX01BWCAtIE8yX0xFVEhBTF9NSU4pO1xuICAgICAgcmV0dXJuIHBhZFQgKyBwbG90SCAqICgxIC0gbm9ybSk7XG4gICAgfTtcblxuICAgIC8vIERldGVybWluZSBkeW5hbWljIG1heCBtYXNzIGZvciBiaW9tYXNzL2lzb3RvcGUgc2Vjb25kYXJ5IHNjYWxlXG4gICAgbGV0IG1heE1hc3MgPSA2MDtcbiAgICBmb3IgKGNvbnN0IHB0IG9mIHNuYXAuaGlzdG9yeSkge1xuICAgICAgaWYgKHB0LmFsZ2FlTWFzcyA+IG1heE1hc3MpIG1heE1hc3MgPSBwdC5hbGdhZU1hc3M7XG4gICAgICBpZiAocHQuaXNvdG9wZU1hc3MgPiBtYXhNYXNzKSBtYXhNYXNzID0gcHQuaXNvdG9wZU1hc3M7XG4gICAgfVxuICAgIG1heE1hc3MgPSBNYXRoLm1heChtYXhNYXNzLCBzbmFwLmZvcmVjYXN0LmVuZEFsZ2FlTWFzcywgc25hcC5mb3JlY2FzdC5lbmRJc290b3BlTWFzcykgKiAxLjE1O1xuICAgIGNvbnN0IHlPZk1hc3MgPSAobTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbSAvIG1heE1hc3MpKTtcbiAgICAgIHJldHVybiBwYWRUICsgcGxvdEggKiAoMSAtIG5vcm0pO1xuICAgIH07XG5cbiAgICAvLyBTYWZlIE8yIFpvbmUgc2hhZGVkIGJhbmQgKDE4JSAtIDI0JSlcbiAgICBjb25zdCB5U2FmZVRvcCA9IHlPZk8yKE8yX1NBRkVfTUFYKTtcbiAgICBjb25zdCB5U2FmZUJvdCA9IHlPZk8yKE8yX1NBRkVfTUlOKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTIsIDIyNCwgMTM1LCAwLjE0KSc7XG4gICAgY3R4LmZpbGxSZWN0KHBhZEwsIHlTYWZlVG9wLCBwbG90VywgeVNhZmVCb3QgLSB5U2FmZVRvcCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjI0LCAxMzUsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCB5U2FmZVRvcCk7XG4gICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIHlTYWZlVG9wKTtcbiAgICBjdHgubW92ZVRvKHBhZEwsIHlTYWZlQm90KTtcbiAgICBjdHgubGluZVRvKHBhZEwgKyBwbG90VywgeVNhZmVCb3QpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gVmVydGljYWwgZGF5IGdyaWRsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguZm9udCA9ICc5cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2Y5OWFhJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgZm9yIChsZXQgZCA9IDA7IGQgPD0gTUFYX0RBWVM7IGQrKykge1xuICAgICAgY29uc3QgeCA9IHhPZihkKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcGFkVCk7XG4gICAgICBjdHgubGluZVRvKHgsIHBhZFQgKyBwbG90SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBpZiAoZCA+IDApIHtcbiAgICAgICAgY3R4LmZpbGxUZXh0KGBEJHtkfWAsIHgsIGNzc0ggLSA0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBZLWF4aXMgTzIgcmVmZXJlbmNlIGxhYmVsc1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZkZThhOCc7XG4gICAgY3R4LmZpbGxUZXh0KCcyNCUnLCBwYWRMIC0gNCwgeVNhZmVUb3AgKyAzKTtcbiAgICBjdHguZmlsbFRleHQoJzE4JScsIHBhZEwgLSA0LCB5U2FmZUJvdCArIDMpO1xuXG4gICAgY29uc3QgaGlzdCA9IHNuYXAuaGlzdG9yeTtcbiAgICBpZiAoaGlzdC5sZW5ndGggPiAwKSB7XG4gICAgICAvLyBBbGdhZSBCaW9tYXNzIGN1cnZlIChlbWVyYWxkKVxuICAgICAgdGhpcy5kcmF3U2VyaWVzKGN0eCwgaGlzdCwgeE9mLCAocHQpID0+IHlPZk1hc3MocHQuYWxnYWVNYXNzKSwgJyMzNGUwODcnLCAxLjc1KTtcbiAgICAgIC8vIElzb3RvcGUgTWFzcyBjdXJ2ZSAoY3lhbilcbiAgICAgIHRoaXMuZHJhd1NlcmllcyhjdHgsIGhpc3QsIHhPZiwgKHB0KSA9PiB5T2ZNYXNzKHB0Lmlzb3RvcGVNYXNzKSwgJyMzOGQ2ZjUnLCAxLjc1KTtcbiAgICAgIC8vIEhhYml0YXQgTzIgY3VydmUgKGNyaXNwIHdoaXRlLCBvciBkYW5nZXIgdGludCBpZiBvdXQgb2YgYm91bmRzKVxuICAgICAgY29uc3QgbzJTdHJva2UgPSBzbmFwLmlzT3V0T2ZMaW1pdHMgPyAnI2ZmNmI2YicgOiAnI2ZmZmZmZic7XG4gICAgICB0aGlzLmRyYXdTZXJpZXMoY3R4LCBoaXN0LCB4T2YsIChwdCkgPT4geU9mTzIocHQub3h5Z2VuKSwgbzJTdHJva2UsIDIuMik7XG5cbiAgICAgIGNvbnN0IGxhc3QgPSBoaXN0W2hpc3QubGVuZ3RoIC0gMV07XG5cbiAgICAgIC8vIFByZS1kYXduIENhbGlicmF0aW9uOiBkYXNoZWQgcHJvamVjdGVkIG5leHQtZGF5IGV4cG9uZW50aWFsIGN1cnZlc1xuICAgICAgaWYgKHNuYXAucGhhc2UgPT09ICdjYWxpYnJhdGlvbicgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCB0Tm93ID0gc25hcC5kYXkgLSAxO1xuICAgICAgICBjb25zdCB0TmV4dCA9IHNuYXAuZGF5O1xuICAgICAgICBjb25zdCB4MCA9IHhPZih0Tm93KTtcbiAgICAgICAgY29uc3QgeDEgPSB4T2YodE5leHQpO1xuXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuXG4gICAgICAgIC8vIFByb2plY3RlZCBBbGdhZVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjI0LCAxMzUsIDAuNjUpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHgwLCB5T2ZNYXNzKGxhc3QuYWxnYWVNYXNzKSk7XG4gICAgICAgIGN0eC5saW5lVG8oeDEsIHlPZk1hc3Moc25hcC5mb3JlY2FzdC5lbmRBbGdhZU1hc3MpKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIFByb2plY3RlZCBJc290b3BlXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMTQsIDI0NSwgMC42NSknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oeDAsIHlPZk1hc3MobGFzdC5pc290b3BlTWFzcykpO1xuICAgICAgICBjdHgubGluZVRvKHgxLCB5T2ZNYXNzKHNuYXAuZm9yZWNhc3QuZW5kSXNvdG9wZU1hc3MpKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIFByb2plY3RlZCBPMlxuICAgICAgICBjb25zdCBmQ29sb3IgPVxuICAgICAgICAgIHNuYXAuZm9yZWNhc3Quc3RhdHVzID09PSAnc2FmZSdcbiAgICAgICAgICAgID8gJyNmZmZmZmYnXG4gICAgICAgICAgICA6IHNuYXAuZm9yZWNhc3Quc3RhdHVzID09PSAnd2FybidcbiAgICAgICAgICAgICAgPyAnI2Y3YjczMSdcbiAgICAgICAgICAgICAgOiAnI2ZmNWI1Yic7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGZDb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4MCwgeU9mTzIoc25hcC5veHlnZW4pKTtcbiAgICAgICAgY3R4LmxpbmVUbyh4MSwgeU9mTzIoc25hcC5mb3JlY2FzdC5lbmRPMikpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgICAgLy8gRW5kcG9pbnQgZG90IGZvciBwcm9qZWN0ZWQgTzJcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGZDb2xvcjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgxLCB5T2ZPMihzbmFwLmZvcmVjYXN0LmVuZE8yKSwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEN1cnJlbnQgTzIgYmVhY29uIGRvdFxuICAgICAgY29uc3QgY3ggPSB4T2YobGFzdC50aW1lKTtcbiAgICAgIGNvbnN0IGN5ID0geU9mTzIobGFzdC5veHlnZW4pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG8yU3Ryb2tlO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2VyaWVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHB0czogU2ltU25hcHNob3RbJ2hpc3RvcnknXSxcbiAgICB4T2Y6ICh0OiBudW1iZXIpID0+IG51bWJlcixcbiAgICB5T2Y6IChwdDogU2ltU25hcHNob3RbJ2hpc3RvcnknXVtudW1iZXJdKSA9PiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBsaW5lV2lkdGg6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGxpbmVXaWR0aDtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSB4T2YocHRzW2ldLnRpbWUpO1xuICAgICAgY29uc3QgeSA9IHlPZihwdHNbaV0pO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJpb0RvbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgVGVsZW1ldHJ5Q2hhcnQgfSBmcm9tICcuL2NoYXJ0JztcbmltcG9ydCB7XG4gIEFMR0FFX08yX1BFUl9ERUxUQSxcbiAgQmlvRG9tZVNpbXVsYXRpb24sXG4gIElTT1RPUEVfTzJfUEVSX0RFTFRBLFxuICBPMl9MRVRIQUxfTUFYLFxuICBPMl9MRVRIQUxfTUlOLFxuICBPMl9TQUZFX01BWCxcbiAgTzJfU0FGRV9NSU4sXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTaW1TbmFwc2hvdCwgVG9vbE1vZGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gYnlJZDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBIVUQgZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIGVsIGFzIFQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IEJpb0RvbWVTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBCaW9Eb21lQXVkaW87XG4gIHByaXZhdGUgY2hhcnQ6IFRlbGVtZXRyeUNoYXJ0O1xuICBwcml2YXRlIG9uTGF5b3V0UmVmcmVzaDogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGh1ZFJvb3QgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLXJvb3QnKTtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBieUlkPEhUTUxEaXZFbGVtZW50PigndGl0bGUtb3ZlcmxheScpO1xuICBwcml2YXRlIGhlbHBPdmVybGF5ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2hlbHAtb3ZlcmxheScpO1xuICBwcml2YXRlIGdhbWVPdmVyT3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnYW1lb3Zlci1vdmVybGF5Jyk7XG5cbiAgcHJpdmF0ZSBodWREYXkgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1kYXknKTtcbiAgcHJpdmF0ZSBodWRQaGFzZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignaHVkLXBoYXNlJyk7XG4gIHByaXZhdGUgaHVkTzJWYWwgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1vMi12YWwnKTtcbiAgcHJpdmF0ZSBodWRPMk5lZWRsZSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtbzItbmVlZGxlJyk7XG4gIHByaXZhdGUgaHVkTzJGb3JlY2FzdCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtbzItZm9yZWNhc3QnKTtcbiAgcHJpdmF0ZSBodWRJbnRlZ3JpdHkgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1pbnRlZ3JpdHknKTtcbiAgcHJpdmF0ZSBodWRZaWVsZCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignaHVkLXlpZWxkJyk7XG4gIHByaXZhdGUgaHVkQWxlcnQgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLWFsZXJ0Jyk7XG5cbiAgcHJpdmF0ZSBpbnNwU2VjdG9yVGFnID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdpbnNwLXNlY3Rvci10YWcnKTtcbiAgcHJpdmF0ZSBidG5QbGFjZUFsZ2FlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wbGFjZS1hbGdhZScpO1xuICBwcml2YXRlIGJ0blBsYWNlSXNvdG9wZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcGxhY2UtaXNvdG9wZScpO1xuICBwcml2YXRlIGJ0bkNsZWFyU2VjdG9yID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1jbGVhci1zZWN0b3InKTtcbiAgcHJpdmF0ZSBidG5WYWx2ZURlYyA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdmFsdmUtZGVjJyk7XG4gIHByaXZhdGUgYnRuVmFsdmVJbmMgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXZhbHZlLWluYycpO1xuICBwcml2YXRlIHZhbHZlU2xpZGVyID0gYnlJZDxIVE1MSW5wdXRFbGVtZW50PigndmFsdmUtc2xpZGVyJyk7XG4gIHByaXZhdGUgdmFsdmVSYXRlVmFsID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWx2ZS1yYXRlLXZhbCcpO1xuICBwcml2YXRlIGluc3BGb3JtdWxhRXEgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaW5zcC1mb3JtdWxhLWVxJyk7XG4gIHByaXZhdGUgaW5zcEZvcm11bGFOZXh0ID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdpbnNwLWZvcm11bGEtbmV4dCcpO1xuICBwcml2YXRlIGluc3BGb3JtdWxhTzIgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2luc3AtZm9ybXVsYS1vMicpO1xuXG4gIHByaXZhdGUgZm9yZWNhc3ROZXRMYWJlbCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignZm9yZWNhc3QtbmV0LWxhYmVsJyk7XG4gIHByaXZhdGUgZm9yZWNhc3ROZXRWYWwgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2ZvcmVjYXN0LW5ldC12YWwnKTtcbiAgcHJpdmF0ZSBidG5TdGFydERheSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RhcnQtZGF5Jyk7XG5cbiAgcHJpdmF0ZSBidG5QbGF5ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wbGF5Jyk7XG4gIHByaXZhdGUgYnRuUmV0cnkgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJldHJ5Jyk7XG4gIHByaXZhdGUgYnRuSGVscCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4taGVscCcpO1xuICBwcml2YXRlIGJ0bkNsb3NlSGVscCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY2xvc2UtaGVscCcpO1xuICBwcml2YXRlIGJ0bk11dGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcblxuICBwcml2YXRlIGdvRXllYnJvdyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnby1leWVicm93Jyk7XG4gIHByaXZhdGUgZ29UaXRsZSA9IGJ5SWQ8SFRNTEhlYWRpbmdFbGVtZW50PignZ28tdGl0bGUnKTtcbiAgcHJpdmF0ZSBnb0Rlc2MgPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignZ28tZGVzYycpO1xuICBwcml2YXRlIGdvRGF5cyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnby1kYXlzJyk7XG4gIHByaXZhdGUgZ29ZaWVsZCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnby15aWVsZCcpO1xuICBwcml2YXRlIGdvU2NvcmUgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZ28tc2NvcmUnKTtcblxuICBwcml2YXRlIHRvb2xCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoXG4gICAgc2ltOiBCaW9Eb21lU2ltdWxhdGlvbixcbiAgICBhdWRpbzogQmlvRG9tZUF1ZGlvLFxuICAgIG9uTGF5b3V0UmVmcmVzaDogKCkgPT4gdm9pZCxcbiAgKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMub25MYXlvdXRSZWZyZXNoID0gb25MYXlvdXRSZWZyZXNoO1xuICAgIHRoaXMuY2hhcnQgPSBuZXcgVGVsZW1ldHJ5Q2hhcnQoYnlJZDxIVE1MQ2FudmFzRWxlbWVudD4oJ3RlbGVtZXRyeS1jaGFydCcpKTtcbiAgICB0aGlzLnRvb2xCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRvb2wtYnRuJykpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tBdWRpbyA9ICgpID0+IHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIHRoaXMuYnRuUGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdW5yaXNlKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld01pc3Npb24oKTtcbiAgICAgIHRoaXMub25MYXlvdXRSZWZyZXNoKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1bnJpc2UoKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3TWlzc2lvbigpO1xuICAgICAgdGhpcy5vbkxheW91dFJlZnJlc2goKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlWYWx2ZUNsaWNrKCk7XG4gICAgICB0aGlzLmhlbHBPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbG9zZUhlbHAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlWYWx2ZUNsaWNrKCk7XG4gICAgICB0aGlzLmhlbHBPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVG9vbCBwYWxldHRlXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgICBjb25zdCBtb2RlID0gKGJ0bi5kYXRhc2V0LnRvb2wgfHwgJ2luc3BlY3QnKSBhcyBUb29sTW9kZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VmFsdmVDbGljaygpO1xuICAgICAgICB0aGlzLnNpbS5zZXRUb29sTW9kZShtb2RlKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlY3RvciBJbnNwZWN0b3IgYWN0aW9uc1xuICAgIHRoaXMuYnRuUGxhY2VBbGdhZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLnNpbS5wbGFjZVNlY3Rvcih0aGlzLnNpbS5zZWxlY3RlZFNlY3RvciwgJ2FsZ2FlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYWNlSXNvdG9wZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLnNpbS5wbGFjZVNlY3Rvcih0aGlzLnNpbS5zZWxlY3RlZFNlY3RvciwgJ2lzb3RvcGUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xlYXJTZWN0b3IuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5zaW0ucGxhY2VTZWN0b3IodGhpcy5zaW0uc2VsZWN0ZWRTZWN0b3IsICdlbXB0eScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WYWx2ZURlYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaW0uc2VjdG9yc1t0aGlzLnNpbS5zZWxlY3RlZFNlY3Rvcl07XG4gICAgICBpZiAocykgdGhpcy5zaW0uc2V0VmFsdmVSYXRlKHMuaW5kZXgsIHMucmF0ZSAtIDAuMDUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WYWx2ZUluYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaW0uc2VjdG9yc1t0aGlzLnNpbS5zZWxlY3RlZFNlY3Rvcl07XG4gICAgICBpZiAocykgdGhpcy5zaW0uc2V0VmFsdmVSYXRlKHMuaW5kZXgsIHMucmF0ZSArIDAuMDUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy52YWx2ZVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodGhpcy52YWx2ZVNsaWRlci52YWx1ZSkgLyAxMDA7XG4gICAgICB0aGlzLnNpbS5zZXRWYWx2ZVJhdGUodGhpcy5zaW0uc2VsZWN0ZWRTZWN0b3IsIHZhbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0RGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIGlmICh0aGlzLnNpbS5waGFzZSA9PT0gJ2NhbGlicmF0aW9uJykge1xuICAgICAgICB0aGlzLnNpbS5zdGFydERheSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VmFsdmVDbGljaygpO1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVTcGVlZCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoIXRoaXMuaGVscE92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB0aGlzLmhlbHBPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgICBpZiAodGhpcy5zaW0ucGhhc2UgPT09ICdjYWxpYnJhdGlvbicpIHRoaXMuc2ltLnN0YXJ0RGF5KCk7XG4gICAgICAgIGVsc2UgdGhpcy5zaW0udG9nZ2xlU3BlZWQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRUb29sTW9kZSgnaW5zcGVjdCcpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICAgIHRoaXMuc2ltLnNldFRvb2xNb2RlKCdhbGdhZScpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB7XG4gICAgICAgIHRoaXMuc2ltLnNldFRvb2xNb2RlKCdpc290b3BlJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0VG9vbE1vZGUoJ2NsZWFyJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICcrJyB8fCBlLmtleSA9PT0gJz0nKSB7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zZWN0b3JzW3RoaXMuc2ltLnNlbGVjdGVkU2VjdG9yXTtcbiAgICAgICAgaWYgKHMpIHRoaXMuc2ltLnNldFZhbHZlUmF0ZShzLmluZGV4LCBzLnJhdGUgKyAwLjA1KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnLScpIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuc2ltLnNlY3RvcnNbdGhpcy5zaW0uc2VsZWN0ZWRTZWN0b3JdO1xuICAgICAgICBpZiAocykgdGhpcy5zaW0uc2V0VmFsdmVSYXRlKHMuaW5kZXgsIHMucmF0ZSAtIDAuMDUpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTaW11bGF0aW9uIGV2ZW50IGhvb2tzXG4gICAgdGhpcy5zaW0ub24oJ2NoYW5nZScsIChzbmFwKSA9PiB0aGlzLnJlbmRlcihzbmFwKSk7XG4gICAgdGhpcy5zaW0ub24oJ3BsYWNlJywgKF9pZHgsIHR5cGUpID0+IHtcbiAgICAgIGlmICh0eXBlID09PSAnYWxnYWUnKSB0aGlzLmF1ZGlvLnBsYXlQbGFjZUFsZ2FlKCk7XG4gICAgICBlbHNlIGlmICh0eXBlID09PSAnaXNvdG9wZScpIHRoaXMuYXVkaW8ucGxheVBsYWNlSXNvdG9wZSgpO1xuICAgICAgZWxzZSB0aGlzLmF1ZGlvLnBsYXlDbGVhcigpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCd2YWx2ZScsICgpID0+IHRoaXMuYXVkaW8ucGxheVZhbHZlQ2xpY2soKSk7XG4gICAgdGhpcy5zaW0ub24oJ3N1bnJpc2UnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTdW5yaXNlKCkpO1xuICAgIHRoaXMuc2ltLm9uKCdkYXlDb21wbGV0ZScsICgpID0+IHRoaXMuYXVkaW8ucGxheURheUNvbXBsZXRlKCkpO1xuICAgIHRoaXMuc2ltLm9uKCdzdXJnZScsICgpID0+IHRoaXMuYXVkaW8ucGxheVBvd2VyU3VyZ2UoKSk7XG4gICAgdGhpcy5zaW0ub24oJ2tsYXhvbicsICgpID0+IHRoaXMuYXVkaW8ucGxheUtsYXhvbigpKTtcbiAgICB0aGlzLnNpbS5vbigndmljdG9yeScsICgpID0+IHRoaXMuYXVkaW8ucGxheVZpY3RvcnkoKSk7XG4gICAgdGhpcy5zaW0ub24oJ2dhbWVvdmVyJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5RmFpbCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gTW9kYWwgdmlzaWJpbGl0eVxuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc0VuZCA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgfHwgc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0VuZCk7XG5cbiAgICBpZiAoaXNFbmQpIHtcbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMuZ29FeWVicm93LnRleHRDb250ZW50ID0gJ01JU1NJT04gQ09NUExFVEUgXHUwMEI3IEJJTy1ET01FIFNUQUJJTElaRUQnO1xuICAgICAgICB0aGlzLmdvRXllYnJvdy5zdHlsZS5jb2xvciA9ICcjMzRlMDg3JztcbiAgICAgICAgdGhpcy5nb1RpdGxlLnRleHRDb250ZW50ID0gJzYtRGF5IEN5Y2xlIFN1cnZpdmVkISc7XG4gICAgICAgIHRoaXMuZ29EZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgICAnT3V0c3RhbmRpbmcgZWNvbG9naWNhbCBtb2RlbGluZyEgWW91IGJhbGFuY2VkIGV4cG9uZW50aWFsIGFsZ2FlIGJsb29tcyBhbmQgbWVkaWNpbmFsIGlzb3RvcGUgZGVjYXkgYWNyb3NzIGFsbCA2IGRheXMgd2hpbGUga2VlcGluZyBIYWJpdGF0IE9cdTIwODIgc2FmZS4nO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5nb0V5ZWJyb3cudGV4dENvbnRlbnQgPSAnQ1JJVElDQUwgSEFCSVRBVCBGQUlMVVJFJztcbiAgICAgICAgdGhpcy5nb0V5ZWJyb3cuc3R5bGUuY29sb3IgPSAnI2ZmNWI1Yic7XG4gICAgICAgIHRoaXMuZ29UaXRsZS50ZXh0Q29udGVudCA9ICdCaW8tRG9tZSBDb250YWlubWVudCBMb3N0JztcbiAgICAgICAgdGhpcy5nb0Rlc2MudGV4dENvbnRlbnQgPSBzbmFwLmZhaWxSZWFzb247XG4gICAgICB9XG4gICAgICB0aGlzLmdvRGF5cy50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NyZWVuID09PSAndmljdG9yeScgPyBzbmFwLm1heERheXMgOiBzbmFwLmRheX0gLyAke3NuYXAubWF4RGF5c31gO1xuICAgICAgdGhpcy5nb1lpZWxkLnRleHRDb250ZW50ID0gYCR7c25hcC5tZWRpY2luYWxZaWVsZC50b0ZpeGVkKDEpfSBtZ2A7XG4gICAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG4gICAgfVxuXG4gICAgLy8gVG9wIFRlbGVtZXRyeSBCYXJcbiAgICB0aGlzLmh1ZERheS50ZXh0Q29udGVudCA9IGBEQVkgJHtzbmFwLmRheX0gLyAke3NuYXAubWF4RGF5c31gO1xuICAgIGlmIChzbmFwLnBoYXNlID09PSAnY2FsaWJyYXRpb24nKSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlLnRleHRDb250ZW50ID0gJ1BSRS1EQVdOIENBTElCUkFUSU9OJztcbiAgICAgIHRoaXMuaHVkUGhhc2UuY2xhc3NMaXN0LnJlbW92ZSgnc2ltdWxhdGluZycpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHNuYXAuZGF5UHJvZ3Jlc3MgKiAxMDApO1xuICAgICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9IGBTT0xBUiBDWUNMRSBcdTAwQjcgJHtwY3R9JWA7XG4gICAgICB0aGlzLmh1ZFBoYXNlLmNsYXNzTGlzdC5hZGQoJ3NpbXVsYXRpbmcnKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZE8yVmFsLnRleHRDb250ZW50ID0gYCR7c25hcC5veHlnZW4udG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmh1ZE8yVmFsLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm4nLCAnZGFuZ2VyJyk7XG4gICAgaWYgKHNuYXAub3h5Z2VuIDwgTzJfU0FGRV9NSU4gfHwgc25hcC5veHlnZW4gPiBPMl9TQUZFX01BWCkge1xuICAgICAgdGhpcy5odWRPMlZhbC5jbGFzc0xpc3QuYWRkKFxuICAgICAgICBzbmFwLm94eWdlbiA8IE8yX0xFVEhBTF9NSU4gKyAzIHx8IHNuYXAub3h5Z2VuID4gTzJfTEVUSEFMX01BWCAtIDNcbiAgICAgICAgICA/ICdkYW5nZXInXG4gICAgICAgICAgOiAnd2FybicsXG4gICAgICApO1xuICAgIH1cblxuICAgIGNvbnN0IG5vcm1PMiA9ICh2OiBudW1iZXIpID0+XG4gICAgICBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICgodiAtIE8yX0xFVEhBTF9NSU4pIC8gKE8yX0xFVEhBTF9NQVggLSBPMl9MRVRIQUxfTUlOKSkgKiAxMDApKTtcbiAgICB0aGlzLmh1ZE8yTmVlZGxlLnN0eWxlLmxlZnQgPSBgJHtub3JtTzIoc25hcC5veHlnZW4pfSVgO1xuXG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdjYWxpYnJhdGlvbicpIHtcbiAgICAgIHRoaXMuaHVkTzJGb3JlY2FzdC5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICAgIHRoaXMuaHVkTzJGb3JlY2FzdC5zdHlsZS5sZWZ0ID0gYCR7bm9ybU8yKHNuYXAuZm9yZWNhc3QuZW5kTzIpfSVgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZE8yRm9yZWNhc3Quc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB9XG5cbiAgICB0aGlzLmh1ZEludGVncml0eS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc25hcC5pbnRlZ3JpdHkpfSVgO1xuICAgIHRoaXMuaHVkSW50ZWdyaXR5LmNsYXNzTGlzdC50b2dnbGUoJ2ludGVncml0eS1sb3cnLCBzbmFwLmludGVncml0eSA8IDUwKTtcbiAgICB0aGlzLmh1ZFlpZWxkLnRleHRDb250ZW50ID0gYCR7c25hcC5tZWRpY2luYWxZaWVsZC50b0ZpeGVkKDEpfSBtZ2A7XG5cbiAgICAvLyBBbGVydCBCYW5uZXJcbiAgICBpZiAoc25hcC5hbGVydFRleHQpIHtcbiAgICAgIHRoaXMuaHVkQWxlcnQudGV4dENvbnRlbnQgPSBzbmFwLmFsZXJ0VGV4dDtcbiAgICAgIHRoaXMuaHVkQWxlcnQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy5odWRBbGVydC5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBzbmFwLmFsZXJ0TGV2ZWwgPT09ICdkYW5nZXInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRBbGVydC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJywgJ2RhbmdlcicpO1xuICAgIH1cblxuICAgIC8vIFRvb2wgUGFsZXR0ZSBoaWdobGlnaHRcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRvb2xCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudG9vbCA9PT0gc25hcC50b29sTW9kZSk7XG4gICAgfVxuXG4gICAgLy8gU2VjdG9yIEluc3BlY3RvclxuICAgIGNvbnN0IHNlbCA9IHNuYXAuc2VjdG9yc1tzbmFwLnNlbGVjdGVkU2VjdG9yXTtcbiAgICBjb25zdCBzZWxGb3JlY2FzdCA9IHNuYXAuZm9yZWNhc3Quc2VjdG9yc1tzbmFwLnNlbGVjdGVkU2VjdG9yXTtcbiAgICBjb25zdCBjYW5FZGl0ID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLnBoYXNlID09PSAnY2FsaWJyYXRpb24nICYmICFzZWwubG9ja2VkO1xuXG4gICAgY29uc3QgdHlwZUxhYmVsID1cbiAgICAgIHNlbC50eXBlID09PSAnYWxnYWUnID8gJ0FMR0FFJyA6IHNlbC50eXBlID09PSAnaXNvdG9wZScgPyAnSVNPVE9QRScgOiAnRU1QVFknO1xuICAgIHRoaXMuaW5zcFNlY3RvclRhZy50ZXh0Q29udGVudCA9IHNlbC5sb2NrZWRcbiAgICAgID8gYCR7c2VsLmxhYmVsfSBcdTAwQjcgU1VSR0UgTE9DS0VEYFxuICAgICAgOiBgJHtzZWwubGFiZWx9IFx1MDBCNyAke3R5cGVMYWJlbH1gO1xuICAgIHRoaXMuaW5zcFNlY3RvclRhZy5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCBzZWwubG9ja2VkKTtcblxuICAgIHRoaXMuYnRuUGxhY2VBbGdhZS5kaXNhYmxlZCA9ICFjYW5FZGl0O1xuICAgIHRoaXMuYnRuUGxhY2VJc290b3BlLmRpc2FibGVkID0gIWNhbkVkaXQ7XG4gICAgdGhpcy5idG5DbGVhclNlY3Rvci5kaXNhYmxlZCA9ICFjYW5FZGl0IHx8IHNlbC50eXBlID09PSAnZW1wdHknO1xuICAgIHRoaXMuYnRuUGxhY2VBbGdhZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzZWwudHlwZSA9PT0gJ2FsZ2FlJyk7XG4gICAgdGhpcy5idG5QbGFjZUlzb3RvcGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc2VsLnR5cGUgPT09ICdpc290b3BlJyk7XG5cbiAgICBjb25zdCBjYW5UdW5lVmFsdmUgPSBjYW5FZGl0ICYmIHNlbC50eXBlICE9PSAnZW1wdHknO1xuICAgIHRoaXMuYnRuVmFsdmVEZWMuZGlzYWJsZWQgPSAhY2FuVHVuZVZhbHZlIHx8IHNlbC5yYXRlIDw9IDAuMDU7XG4gICAgdGhpcy5idG5WYWx2ZUluYy5kaXNhYmxlZCA9ICFjYW5UdW5lVmFsdmUgfHwgc2VsLnJhdGUgPj0gMC41O1xuICAgIHRoaXMudmFsdmVTbGlkZXIuZGlzYWJsZWQgPSAhY2FuVHVuZVZhbHZlO1xuICAgIHRoaXMudmFsdmVTbGlkZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaXNvdG9wZS1tb2RlJywgc2VsLnR5cGUgPT09ICdpc290b3BlJyk7XG4gICAgdGhpcy52YWx2ZVNsaWRlci52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHNlbC5yYXRlICogMTAwKSk7XG4gICAgdGhpcy52YWx2ZVJhdGVWYWwudGV4dENvbnRlbnQgPSBzZWwudHlwZSA9PT0gJ2VtcHR5JyA/ICdcdTIwMTQnIDogYCR7TWF0aC5yb3VuZChzZWwucmF0ZSAqIDEwMCl9JWA7XG5cbiAgICAvLyBBbGdlYnJhIDEgRm9ybXVsYSBSZWFkb3V0XG4gICAgaWYgKHNlbC50eXBlID09PSAnYWxnYWUnKSB7XG4gICAgICBjb25zdCByU3RyID0gc2VsLnJhdGUudG9GaXhlZCgyKTtcbiAgICAgIGNvbnN0IG11bHQgPSAoMSArIHNlbC5yYXRlKS50b0ZpeGVkKDIpO1xuICAgICAgdGhpcy5pbnNwRm9ybXVsYUVxLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImFsZ2FlLXR4dFwiPk4odCk8L3NwYW4+ID0gJHtzZWwubWFzcy50b0ZpeGVkKDEpfSBcdTAwQjcgKDEgKyA8c3BhbiBjbGFzcz1cImFsZ2FlLXR4dFwiPiR7clN0cn08L3NwYW4+KTxzdXA+dDwvc3VwPiA9ICR7c2VsLm1hc3MudG9GaXhlZCgxKX1cdTAwQjcoJHttdWx0fSk8c3VwPnQ8L3N1cD5gO1xuICAgICAgdGhpcy5pbnNwRm9ybXVsYU5leHQudGV4dENvbnRlbnQgPSBgRGF5IEVuZDogJHtzZWxGb3JlY2FzdC5lbmRNYXNzLnRvRml4ZWQoMSl9ICgrJHtzZWxGb3JlY2FzdC5kZWx0YU1hc3MudG9GaXhlZCgxKX0pYDtcbiAgICAgIHRoaXMuaW5zcEZvcm11bGFPMi50ZXh0Q29udGVudCA9IGBPXHUyMDgyOiArJHsoc2VsRm9yZWNhc3QuZGVsdGFNYXNzICogQUxHQUVfTzJfUEVSX0RFTFRBKS50b0ZpeGVkKDIpfSVgO1xuICAgICAgdGhpcy5pbnNwRm9ybXVsYU8yLmNsYXNzTmFtZSA9ICdhbGdhZS10eHQnO1xuICAgIH0gZWxzZSBpZiAoc2VsLnR5cGUgPT09ICdpc290b3BlJykge1xuICAgICAgY29uc3QgclN0ciA9IHNlbC5yYXRlLnRvRml4ZWQoMik7XG4gICAgICBjb25zdCBtdWx0ID0gKDEgLSBzZWwucmF0ZSkudG9GaXhlZCgyKTtcbiAgICAgIGNvbnN0IGRlY2F5ZWQgPSAtc2VsRm9yZWNhc3QuZGVsdGFNYXNzO1xuICAgICAgdGhpcy5pbnNwRm9ybXVsYUVxLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImlzby10eHRcIj5OKHQpPC9zcGFuPiA9ICR7c2VsLm1hc3MudG9GaXhlZCgxKX0gXHUwMEI3ICgxIFx1MjIxMiA8c3BhbiBjbGFzcz1cImlzby10eHRcIj4ke3JTdHJ9PC9zcGFuPik8c3VwPnQ8L3N1cD4gPSAke3NlbC5tYXNzLnRvRml4ZWQoMSl9XHUwMEI3KCR7bXVsdH0pPHN1cD50PC9zdXA+YDtcbiAgICAgIHRoaXMuaW5zcEZvcm11bGFOZXh0LnRleHRDb250ZW50ID0gYERheSBFbmQ6ICR7c2VsRm9yZWNhc3QuZW5kTWFzcy50b0ZpeGVkKDEpfSAoXHUyMjEyJHtkZWNheWVkLnRvRml4ZWQoMSl9KWA7XG4gICAgICB0aGlzLmluc3BGb3JtdWxhTzIudGV4dENvbnRlbnQgPSBgT1x1MjA4MjogXHUyMjEyJHsoZGVjYXllZCAqIElTT1RPUEVfTzJfUEVSX0RFTFRBKS50b0ZpeGVkKDIpfSVgO1xuICAgICAgdGhpcy5pbnNwRm9ybXVsYU8yLmNsYXNzTmFtZSA9ICdpc28tdHh0JztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgICAgdGhpcy5pbnNwRm9ybXVsYUVxLnRleHRDb250ZW50ID0gJ0VtcHR5IEJpby1Eb21lIFNlY3Rvcic7XG4gICAgICB0aGlzLmluc3BGb3JtdWxhTmV4dC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICAgID8gJ1RhcCArIEFsZ2FlIG9yICsgSXNvdG9wZSBhYm92ZSdcbiAgICAgICAgOiAnQ2xpY2sgKyBBbGdhZSAoMStyKSBvciArIElzb3RvcGUgKDFcdTIyMTJyKSc7XG4gICAgICB0aGlzLmluc3BGb3JtdWxhTzIudGV4dENvbnRlbnQgPSAnT1x1MjA4MjogMC4wMCUnO1xuICAgICAgdGhpcy5pbnNwRm9ybXVsYU8yLmNsYXNzTmFtZSA9ICcnO1xuICAgIH1cblxuICAgIC8vIEZvcmVjYXN0IFN1bW1hcnkgU3RyaXBcbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ2NhbGlicmF0aW9uJykge1xuICAgICAgdGhpcy5mb3JlY2FzdE5ldExhYmVsLnRleHRDb250ZW50ID0gJ1Byb2plY3RlZCBEYXkgRW5kIE9cdTIwODI6JztcbiAgICAgIGNvbnN0IHN0YXR1c1RhZyA9XG4gICAgICAgIHNuYXAuZm9yZWNhc3Quc3RhdHVzID09PSAnc2FmZSdcbiAgICAgICAgICA/ICdTQUZFJ1xuICAgICAgICAgIDogc25hcC5mb3JlY2FzdC5zdGF0dXMgPT09ICd3YXJuJ1xuICAgICAgICAgICAgPyAnQ0FVVElPTidcbiAgICAgICAgICAgIDogJ0NSSVRJQ0FMJztcbiAgICAgIHRoaXMuZm9yZWNhc3ROZXRWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmZvcmVjYXN0LmVuZE8yLnRvRml4ZWQoMSl9JSAoJHtzdGF0dXNUYWd9KWA7XG4gICAgICB0aGlzLmZvcmVjYXN0TmV0VmFsLmNsYXNzTmFtZSA9XG4gICAgICAgIHNuYXAuZm9yZWNhc3Quc3RhdHVzID09PSAnc2FmZSdcbiAgICAgICAgICA/ICdhbGdhZS10eHQnXG4gICAgICAgICAgOiBzbmFwLmZvcmVjYXN0LnN0YXR1cyA9PT0gJ3dhcm4nXG4gICAgICAgICAgICA/ICdhbWJlci10eHQnXG4gICAgICAgICAgICA6ICdkYW5nZXItdHh0JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb3JlY2FzdE5ldExhYmVsLnRleHRDb250ZW50ID0gJ0xpdmUgT1x1MjA4MiBTdGF0dXM6JztcbiAgICAgIHRoaXMuZm9yZWNhc3ROZXRWYWwudGV4dENvbnRlbnQgPSBzbmFwLmlzT3V0T2ZMaW1pdHNcbiAgICAgICAgPyBgJHtzbmFwLm94eWdlbi50b0ZpeGVkKDEpfSUgKE9VVCBPRiBMSU1JVFMpYFxuICAgICAgICA6IGAke3NuYXAub3h5Z2VuLnRvRml4ZWQoMSl9JSAoTk9NSU5BTClgO1xuICAgICAgdGhpcy5mb3JlY2FzdE5ldFZhbC5jbGFzc05hbWUgPSBzbmFwLmlzT3V0T2ZMaW1pdHMgPyAnZGFuZ2VyLXR4dCcgOiAnYWxnYWUtdHh0JztcbiAgICB9XG5cbiAgICAvLyBQcmltYXJ5IEFjdGlvbiBCdXR0b25cbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ2NhbGlicmF0aW9uJykge1xuICAgICAgdGhpcy5idG5TdGFydERheS50ZXh0Q29udGVudCA9IGBTVEFSVCBEQVkgJHtzbmFwLmRheX0gXHUwMEI3IFNVTlJJU0VgO1xuICAgICAgdGhpcy5idG5TdGFydERheS5jbGFzc0xpc3QucmVtb3ZlKCdydW5uaW5nJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuU3RhcnREYXkudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLnNwZWVkTXVsdGlwbGllciA9PT0gMiA/ICdTUEVFRDogMlx1MDBENyAoVEFQIEZPUiAxXHUwMEQ3KScgOiAnU1BFRUQ6IDFcdTAwRDcgKFRBUCBGT1IgMlx1MDBENyknO1xuICAgICAgdGhpcy5idG5TdGFydERheS5jbGFzc0xpc3QuYWRkKCdydW5uaW5nJyk7XG4gICAgfVxuXG4gICAgLy8gVGVsZW1ldHJ5IENoYXJ0XG4gICAgaWYgKCFpc1RpdGxlKSB7XG4gICAgICB0aGlzLmNoYXJ0LnJlbmRlcihzbmFwKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FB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O0FBQ3pELGNBQU0sbUJBQ0osS0FBSyxXQUFXLGFBQWEsS0FBSyxXQUFXLGFBQ3pDLGFBQ0EsS0FBSztBQUNYLGVBQU87QUFBQSxVQUNMLFFBQVE7QUFBQSxVQUNSLFNBQVMsS0FBSyxXQUFXO0FBQUEsVUFDekIsT0FBTyxLQUFLO0FBQUEsVUFDWixPQUFPLEtBQUssS0FBSyxLQUFLLFlBQVksRUFBRTtBQUFBLFVBQ3BDLEtBQUssS0FBSztBQUFBLFVBQ1YsT0FBTyxLQUFLO0FBQUEsVUFDWixRQUFRLE9BQU8sS0FBSyxPQUFPLFFBQVEsQ0FBQyxDQUFDO0FBQUEsVUFDckMsV0FBVyxLQUFLLE1BQU0sS0FBSyxTQUFTO0FBQUEsVUFDcEMsZ0JBQWdCLE9BQU8sS0FBSyxlQUFlLFFBQVEsQ0FBQyxDQUFDO0FBQUEsVUFDckQsZ0JBQWdCLEtBQUs7QUFBQSxVQUNyQjtBQUFBLFVBQ0EsUUFBUSxFQUFFLEdBQUcsS0FBSyxpQkFBaUIsR0FBRyxHQUFHLEtBQUssTUFBTSxLQUFLLGlCQUFpQixDQUFDLEVBQUU7QUFBQSxRQUMvRTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxXQUFXLElBQUk7QUFDckIsWUFBSSxZQUFZLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbkMsZUFBTyxZQUFZLEdBQUc7QUFDcEIsZ0JBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxTQUFTO0FBQ3ZDLGNBQUksS0FBSyxFQUFFO0FBQ1gsdUJBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQUEsTUFDQSxlQUFlO0FBQ2IsWUFBSSxnQkFBZ0I7QUFDcEIsc0JBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVztBQUNULFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLGFBQWEsT0FBZTtBQUMxQixZQUFJLGFBQWEsS0FBSztBQUFBLE1BQ3hCO0FBQUEsTUFDQSxZQUFZLE9BQWUsTUFBa0I7QUFDM0MsWUFBSSxZQUFZLE9BQU8sSUFBSTtBQUFBLE1BQzdCO0FBQUEsTUFDQSxhQUFhLE9BQWUsTUFBYztBQUN4QyxZQUFJLGFBQWEsT0FBTyxJQUFJO0FBQUEsTUFDOUI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
