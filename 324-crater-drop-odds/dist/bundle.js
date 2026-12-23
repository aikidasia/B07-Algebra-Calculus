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

  // ../tmp/pf-build-phaser-shim-p5WB1b/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-p5WB1b/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "crater_drop_odds_muted",
        defaultSfxMinGapMs: 28
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/mars_ambient_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        launch: "assets/audio/sfx_launch.wav",
        hit: "assets/audio/sfx_drop_hit.wav",
        miss: "assets/audio/sfx_drop_miss.wav",
        success: "assets/audio/sfx_success.wav",
        fail: "assets/audio/sfx_fail.wav"
      });
    }
    unlockAndStartBgm() {
      void this.mgr.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.55, jitter: 0.04, minGapMs: 35 });
    }
    playLaunch() {
      this.mgr.playSfx("launch", { volume: 0.75, minGapMs: 120 });
    }
    playDropHit() {
      this.mgr.playSfx("hit", {
        volume: 0.24,
        rate: 0.96,
        jitter: 0.12,
        minGapMs: 52
      });
    }
    playDropMiss() {
      this.mgr.playSfx("miss", {
        volume: 0.16,
        rate: 0.95,
        jitter: 0.1,
        minGapMs: 65
      });
    }
    playSuccess() {
      this.mgr.playSfx("success", { volume: 0.85, minGapMs: 200 });
    }
    playFail() {
      this.mgr.playSfx("fail", { volume: 0.7, minGapMs: 200 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // src/scenes/MarsMapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/sectors.ts
  var PI = Math.PI;
  function shapeArea(s) {
    switch (s.kind) {
      case "rect":
        return s.width * s.height;
      case "circle":
        return PI * s.radius * s.radius;
      case "triangle":
        return 0.5 * s.base * s.height;
    }
  }
  function pointInShape(p, s) {
    switch (s.kind) {
      case "rect":
        return Math.abs(p.x - s.cx) <= s.width * 0.5 && Math.abs(p.y - s.cy) <= s.height * 0.5;
      case "circle": {
        const dx = p.x - s.cx;
        const dy = p.y - s.cy;
        return dx * dx + dy * dy <= s.radius * s.radius;
      }
      case "triangle": {
        const d1 = sign(p, s.a, s.b);
        const d2 = sign(p, s.b, s.c);
        const d3 = sign(p, s.c, s.a);
        const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
        const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
        return !(hasNeg && hasPos);
      }
    }
  }
  function sign(p1, p2, p3) {
    return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  }
  function sampleUniformInShape(s, rng) {
    switch (s.kind) {
      case "rect":
        return {
          x: s.cx + (rng() - 0.5) * s.width,
          y: s.cy + (rng() - 0.5) * s.height
        };
      case "circle": {
        const r = s.radius * Math.sqrt(rng());
        const theta = rng() * PI * 2;
        return {
          x: s.cx + Math.cos(theta) * r,
          y: s.cy + Math.sin(theta) * r
        };
      }
      case "triangle": {
        let u = rng();
        let v = rng();
        if (u + v > 1) {
          u = 1 - u;
          v = 1 - v;
        }
        const w = 1 - u - v;
        return {
          x: w * s.a.x + u * s.b.x + v * s.c.x,
          y: w * s.a.y + u * s.b.y + v * s.c.y
        };
      }
    }
  }
  function isPointSafe(p, sector) {
    let inTarget = false;
    for (const t of sector.targets) {
      if (pointInShape(p, t)) {
        inTarget = true;
        break;
      }
    }
    if (!inTarget) return false;
    for (const h of sector.hazards) {
      if (pointInShape(p, h)) return false;
    }
    return true;
  }
  function makeSector(cfg) {
    const totalAreaKm2 = shapeArea(cfg.bounding);
    const targetGross = cfg.targets.reduce((acc, s) => acc + shapeArea(s), 0);
    const hazardLoss = cfg.hazards.reduce((acc, s) => acc + shapeArea(s), 0);
    const targetAreaKm2 = Math.max(0, targetGross - hazardLoss);
    const exactPct = targetAreaKm2 / totalAreaKm2 * 100;
    return {
      ...cfg,
      targetAreaKm2,
      totalAreaKm2,
      exactPct
    };
  }
  var SECTORS = [
    // SECTOR 1: Rectangle (20 x 15 = 300) + Circular Crater (r = 6 -> 36π ≈ 113.10) => 37.7%
    makeSector({
      id: 1,
      code: "SEC-01",
      name: "Jezero Basin",
      subtitle: "Circular crater floor inside a rectangular drop corridor.",
      difficulty: "CADET",
      bounding: { kind: "rect", cx: 0, cy: 0, width: 20, height: 15 },
      targets: [{ kind: "circle", cx: 0, cy: 0, radius: 6, label: "SAFE CRATER" }],
      hazards: [],
      extentHalfW: 12.5,
      extentHalfH: 10.2,
      tolerancePct: 3.5,
      defaultGuessPct: 50,
      roverLandingKm: { x: 0, y: 0 },
      callouts: [
        {
          from: { x: -10, y: -8.6 },
          to: { x: 10, y: -8.6 },
          text: "l = 20 km",
          color: "bound",
          labelOffset: { x: 0, y: -0.9 }
        },
        {
          from: { x: 11.1, y: -7.5 },
          to: { x: 11.1, y: 7.5 },
          text: "w = 15 km",
          color: "bound",
          labelOffset: { x: 1.5, y: 0 }
        },
        {
          from: { x: 0, y: 0 },
          to: { x: 6, y: 0 },
          text: "r = 6 km",
          color: "target",
          labelOffset: { x: 0, y: -1.1 }
        }
      ],
      breakdown: [
        {
          label: "Safe Crater (Circle)",
          formula: "\u03C0 \xD7 6\xB2 = 36\u03C0",
          valueKm2: PI * 36,
          kind: "target"
        },
        {
          label: "Drop Corridor (Rect)",
          formula: "20 \xD7 15",
          valueKm2: 300,
          kind: "bound"
        }
      ]
    }),
    // SECTOR 2: Rectangle (24 x 16 = 384) + Triangle Plateau (b = 18, h = 12 -> 108) => 28.1%
    makeSector({
      id: 2,
      code: "SEC-02",
      name: "Valles Mesa",
      subtitle: "Triangular flat plateau surrounded by canyon rubble.",
      difficulty: "CADET",
      bounding: { kind: "rect", cx: 0, cy: 0, width: 24, height: 16 },
      targets: [
        {
          kind: "triangle",
          a: { x: 0, y: -6 },
          b: { x: -9, y: 6 },
          c: { x: 9, y: 6 },
          base: 18,
          height: 12,
          label: "SAFE PLATEAU"
        }
      ],
      hazards: [],
      extentHalfW: 14.8,
      extentHalfH: 10.6,
      tolerancePct: 3,
      defaultGuessPct: 50,
      roverLandingKm: { x: 0, y: 2 },
      callouts: [
        {
          from: { x: -12, y: -9.1 },
          to: { x: 12, y: -9.1 },
          text: "l = 24 km",
          color: "bound",
          labelOffset: { x: 0, y: -0.9 }
        },
        {
          from: { x: 13.2, y: -8 },
          to: { x: 13.2, y: 8 },
          text: "w = 16 km",
          color: "bound",
          labelOffset: { x: 1.6, y: 0 }
        },
        {
          from: { x: -9, y: 6.9 },
          to: { x: 9, y: 6.9 },
          text: "b = 18 km",
          color: "target",
          labelOffset: { x: 0, y: 1 }
        },
        {
          from: { x: 0, y: -6 },
          to: { x: 0, y: 6 },
          text: "h = 12 km",
          color: "target",
          labelOffset: { x: 2.3, y: -0.4 },
          dashed: true
        }
      ],
      breakdown: [
        {
          label: "Safe Plateau (Triangle)",
          formula: "\xBD \xD7 18 \xD7 12",
          valueKm2: 108,
          kind: "target"
        },
        {
          label: "Drop Zone (Rect)",
          formula: "24 \xD7 16",
          valueKm2: 384,
          kind: "bound"
        }
      ]
    }),
    // SECTOR 3: Outer Circle (R = 10 -> 100π) + Concentric Inner Circle (r = 6 -> 36π) => 36.0%
    makeSector({
      id: 3,
      code: "SEC-03",
      name: "Gale Concentric Ring",
      subtitle: "Flat inner crater basin ringed by a steep rocky rim.",
      difficulty: "ANALYST",
      bounding: { kind: "circle", cx: 0, cy: 0, radius: 10 },
      targets: [{ kind: "circle", cx: 0, cy: 0, radius: 6, label: "CRATER FLOOR" }],
      hazards: [],
      extentHalfW: 12.6,
      extentHalfH: 12,
      tolerancePct: 3,
      defaultGuessPct: 50,
      roverLandingKm: { x: 0, y: 0 },
      callouts: [
        {
          from: { x: 0, y: 0 },
          to: { x: 0, y: -10 },
          text: "R = 10 km",
          color: "bound",
          labelOffset: { x: 2.6, y: -2.4 }
        },
        {
          from: { x: 0, y: 0 },
          to: { x: 6, y: 0 },
          text: "r = 6 km",
          color: "target",
          labelOffset: { x: 0.4, y: 1.2 }
        }
      ],
      breakdown: [
        {
          label: "Inner Floor (Circle)",
          formula: "\u03C0 \xD7 6\xB2 = 36\u03C0",
          valueKm2: PI * 36,
          kind: "target"
        },
        {
          label: "Outer Basin (Circle)",
          formula: "\u03C0 \xD7 10\xB2 = 100\u03C0",
          valueKm2: PI * 100,
          kind: "bound"
        }
      ]
    }),
    // SECTOR 4: Triangular Canyon (b = 26, h = 20 -> 260) + Circular Crater (r = 5 -> 25π ≈ 78.54) => 30.2%
    makeSector({
      id: 4,
      code: "SEC-04",
      name: "Ares Canyon",
      subtitle: "Circular crater shelter nestled inside a triangular rift.",
      difficulty: "ANALYST",
      bounding: {
        kind: "triangle",
        a: { x: 0, y: -10 },
        b: { x: -13, y: 10 },
        c: { x: 13, y: 10 },
        base: 26,
        height: 20
      },
      targets: [{ kind: "circle", cx: 0, cy: 3.2, radius: 5, label: "SAFE CRATER" }],
      hazards: [],
      extentHalfW: 15.8,
      extentHalfH: 12.8,
      tolerancePct: 3,
      defaultGuessPct: 50,
      roverLandingKm: { x: 0, y: 3.2 },
      callouts: [
        {
          from: { x: -13, y: 11.2 },
          to: { x: 13, y: 11.2 },
          text: "b = 26 km",
          color: "bound",
          labelOffset: { x: 0, y: 1 }
        },
        {
          from: { x: -14.2, y: -10 },
          to: { x: -14.2, y: 10 },
          text: "h = 20 km",
          color: "bound",
          labelOffset: { x: -1.8, y: 0 },
          dashed: true
        },
        {
          from: { x: 0, y: 3.2 },
          to: { x: 5, y: 3.2 },
          text: "r = 5 km",
          color: "target",
          labelOffset: { x: 0.2, y: -1.1 }
        }
      ],
      breakdown: [
        {
          label: "Safe Crater (Circle)",
          formula: "\u03C0 \xD7 5\xB2 = 25\u03C0",
          valueKm2: PI * 25,
          kind: "target"
        },
        {
          label: "Canyon Rift (Triangle)",
          formula: "\xBD \xD7 26 \xD7 20",
          valueKm2: 260,
          kind: "bound"
        }
      ]
    }),
    // SECTOR 5: Compound — Rectangle (28 x 18 = 504) + Twin Craters (r1 = 5, r2 = 4 -> 41π ≈ 128.81) => 25.6%
    makeSector({
      id: 5,
      code: "SEC-05",
      name: "Twin Craters Plains",
      subtitle: "Two separate circular landing craters across a wide plain.",
      difficulty: "SPECIALIST",
      bounding: { kind: "rect", cx: 0, cy: 0, width: 28, height: 18 },
      targets: [
        { kind: "circle", cx: -6.2, cy: 0, radius: 5, label: "CRATER A" },
        { kind: "circle", cx: 6.8, cy: 0.8, radius: 4, label: "CRATER B" }
      ],
      hazards: [],
      extentHalfW: 16.8,
      extentHalfH: 11.8,
      tolerancePct: 3,
      defaultGuessPct: 50,
      roverLandingKm: { x: -6.2, y: 0 },
      callouts: [
        {
          from: { x: -14, y: -10.2 },
          to: { x: 14, y: -10.2 },
          text: "l = 28 km",
          color: "bound",
          labelOffset: { x: 0, y: -1 }
        },
        {
          from: { x: 15.2, y: -9 },
          to: { x: 15.2, y: 9 },
          text: "w = 18 km",
          color: "bound",
          labelOffset: { x: 1.7, y: 0 }
        },
        {
          from: { x: -6.2, y: 0 },
          to: { x: -1.2, y: 0 },
          text: "r\u2081 = 5 km",
          color: "target",
          labelOffset: { x: 0, y: -1.2 }
        },
        {
          from: { x: 6.8, y: 0.8 },
          to: { x: 10.8, y: 0.8 },
          text: "r\u2082 = 4 km",
          color: "target",
          labelOffset: { x: 0, y: -1.2 }
        }
      ],
      breakdown: [
        {
          label: "Crater A (Circle)",
          formula: "\u03C0 \xD7 5\xB2 = 25\u03C0",
          valueKm2: PI * 25,
          kind: "target"
        },
        {
          label: "Crater B (Circle)",
          formula: "\u03C0 \xD7 4\xB2 = 16\u03C0",
          valueKm2: PI * 16,
          kind: "target"
        },
        {
          label: "Total Plain (Rect)",
          formula: "28 \xD7 18",
          valueKm2: 504,
          kind: "bound"
        }
      ]
    }),
    // SECTOR 6: Olympus Highlands — Rect (30 x 20 = 600) with Safe Pad (16x12 = 192)
    // + Safe Triangle (b=10, h=12 = 60) - Rocky Spire Circle (r=4 -> 16π ≈ 50.27) => 201.73 / 600 = 33.6%
    makeSector({
      id: 6,
      code: "SEC-06",
      name: "Olympus Highlands",
      subtitle: "Combined pad + triangular strip minus a central rocky spire.",
      difficulty: "COMMANDER",
      bounding: { kind: "rect", cx: 0, cy: 0, width: 30, height: 20 },
      targets: [
        { kind: "rect", cx: -5, cy: 0, width: 16, height: 12, label: "MAIN PAD" },
        {
          kind: "triangle",
          a: { x: 3, y: -6 },
          b: { x: 3, y: 6 },
          c: { x: 13, y: 0 },
          base: 12,
          height: 10,
          label: "EAST STRIP"
        }
      ],
      hazards: [
        { kind: "circle", cx: -5, cy: 0, radius: 4, label: "ROCK SPIRE" }
      ],
      extentHalfW: 18,
      extentHalfH: 13,
      tolerancePct: 3,
      defaultGuessPct: 50,
      roverLandingKm: { x: 6.5, y: 0 },
      callouts: [
        {
          from: { x: -15, y: -11.3 },
          to: { x: 15, y: -11.3 },
          text: "L = 30 km",
          color: "bound",
          labelOffset: { x: 0, y: -1.1 }
        },
        {
          from: { x: 16.3, y: -10 },
          to: { x: 16.3, y: 10 },
          text: "W = 20 km",
          color: "bound",
          labelOffset: { x: 1.9, y: 0 }
        },
        {
          from: { x: -13, y: -7.1 },
          to: { x: 3, y: -7.1 },
          text: "16 km",
          color: "target",
          labelOffset: { x: 0, y: -1 }
        },
        {
          from: { x: -13.9, y: -6 },
          to: { x: -13.9, y: 6 },
          text: "12 km",
          color: "target",
          labelOffset: { x: -1.8, y: 0 }
        },
        {
          from: { x: 3, y: 0 },
          to: { x: 13, y: 0 },
          text: "h = 10 km",
          color: "target",
          labelOffset: { x: 0.4, y: -1.2 },
          dashed: true
        },
        {
          from: { x: -5, y: 0 },
          to: { x: -1, y: 0 },
          text: "r = 4 km",
          color: "hazard",
          labelOffset: { x: 0, y: 1.3 }
        }
      ],
      breakdown: [
        {
          label: "Main Pad (Rect)",
          formula: "16 \xD7 12",
          valueKm2: 192,
          kind: "target"
        },
        {
          label: "East Strip (Triangle)",
          formula: "\xBD \xD7 12 \xD7 10",
          valueKm2: 60,
          kind: "target"
        },
        {
          label: "Minus Rock Spire (Circle)",
          formula: "\u2212 (\u03C0 \xD7 4\xB2 = 16\u03C0)",
          valueKm2: -(PI * 16),
          kind: "hazard"
        },
        {
          label: "Highlands Region (Rect)",
          formula: "30 \xD7 20",
          valueKm2: 600,
          kind: "bound"
        }
      ]
    })
  ];

  // src/scenes/MarsMapScene.ts
  var TOTAL_DROPS = 500;
  var SPAWN_DURATION = 2.45;
  var FLIGHT_DURATION = 0.58;
  var MarsMapScene = class extends import_phaser.default.Scene {
    bus;
    sector = SECTORS[0];
    mode = "title";
    predictedPct = 50;
    // Map transform (km -> screen px)
    mapCenterX = 480;
    mapCenterY = 360;
    pxPerKm = 22;
    mapRect = { x: 20, y: 70, w: 800, h: 600 };
    // Display layers
    terrainTile;
    gridGraphics;
    zoneGraphics;
    dotsGraphics;
    fxGraphics;
    calloutGroup;
    windBadge;
    roverSprite;
    // Parachute pool & simulation state
    chutePool = [];
    activeChutes = [];
    scheduledDrops = [];
    simTime = 0;
    landedCount = 0;
    hitCount = 0;
    lastHudEmitLanded = -1;
    // Visual effects
    ripples = [];
    successRings = [];
    sparkles = [];
    demoChutes = [];
    pulseTime = 0;
    resizeHandler;
    constructor() {
      super({ key: "MarsMapScene" });
    }
    init(data) {
      if (data?.bus) {
        this.bus = data.bus;
      }
      const found = SECTORS.find((s) => s.id === (data?.sectorId ?? 1));
      this.sector = found ?? SECTORS[0];
      this.mode = "title";
      this.predictedPct = this.sector.defaultGuessPct;
      this.activeChutes = [];
      this.scheduledDrops = [];
      this.ripples = [];
      this.successRings = [];
      this.sparkles = [];
      this.demoChutes = [];
      this.chutePool = [];
      this.simTime = 0;
      this.landedCount = 0;
      this.hitCount = 0;
      this.lastHudEmitLanded = -1;
      this.pulseTime = 0;
    }
    preload() {
      if (!this.textures.exists("mars_terrain")) {
        this.load.image("mars_terrain", "assets/backgrounds/mars_terrain.png");
      }
      if (!this.textures.exists("parachute_probe")) {
        this.load.image("parachute_probe", "assets/sprites/parachute_probe.png");
      }
      if (!this.textures.exists("lander_rover")) {
        this.load.image("lander_rover", "assets/sprites/lander_rover.png");
      }
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.terrainTile = this.add.tileSprite(0, 0, w, h, "mars_terrain").setOrigin(0, 0).setDepth(0);
      this.terrainTile.setTint(14198932);
      this.gridGraphics = this.add.graphics().setDepth(2);
      this.zoneGraphics = this.add.graphics().setDepth(4);
      this.dotsGraphics = this.add.graphics().setDepth(6);
      this.fxGraphics = this.add.graphics().setDepth(9);
      this.calloutGroup = this.add.container(0, 0).setDepth(10);
      this.windBadge = this.add.container(0, 0).setDepth(11);
      this.chutePool = [];
      for (let i = 0; i < 110; i++) {
        const img = this.add.image(-200, -200, "parachute_probe").setDepth(8).setVisible(false);
        this.chutePool.push(img);
      }
      this.roverSprite = this.add.image(-200, -200, "lander_rover").setDepth(12).setVisible(false);
      this.initDemoChutes();
      this.buildWindBadge();
      this.computeLayout();
      this.redrawSector();
      this.resizeHandler = () => {
        if (!this.scene || !this.scene.isActive()) return;
        this.computeLayout();
        this.redrawSector();
        this.reprojectLandedDots();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.bus?.emit("scene:ready");
    }
    initDemoChutes() {
      this.demoChutes = [];
      for (let i = 0; i < 8; i++) {
        const sprite = this.add.image(
          Math.random() * this.scale.width,
          Math.random() * this.scale.height,
          "parachute_probe"
        ).setDepth(7).setScale(0.11 + Math.random() * 0.04).setAlpha(0.72);
        this.demoChutes.push({
          sprite,
          x: sprite.x,
          y: sprite.y,
          vx: 16 + Math.random() * 14,
          vy: 22 + Math.random() * 16,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    buildWindBadge() {
      this.windBadge.removeAll(true);
      const bg = this.add.graphics();
      bg.fillStyle(791067, 0.84);
      bg.lineStyle(1, 16752196, 0.45);
      bg.fillRoundedRect(0, 0, 148, 28, 6);
      bg.strokeRoundedRect(0, 0, 148, 28, 6);
      const txt = this.add.text(10, 6, "WIND SE 12 m/s \u2198", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#ffd2a6"
      }).setResolution(2);
      this.windBadge.add([bg, txt]);
    }
    computeLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.terrainTile) {
        this.terrainTile.setSize(w, h);
      }
      const isPortrait = w < 680;
      const topPad = w < 680 ? 58 : 66;
      const sideDockW = isPortrait ? 0 : w >= 980 ? 336 : 292;
      const bottomDockH = isPortrait ? 236 : 16;
      const leftPad = 18;
      const rightPad = sideDockW + 18;
      const availW = Math.max(220, w - leftPad - rightPad);
      const availH = Math.max(180, h - topPad - bottomDockH);
      this.mapRect = { x: leftPad, y: topPad, w: availW, h: availH };
      this.mapCenterX = leftPad + availW * 0.5;
      this.mapCenterY = topPad + availH * 0.5;
      const padFactor = 0.86;
      const scaleX = availW * padFactor / (this.sector.extentHalfW * 2);
      const scaleY = availH * padFactor / (this.sector.extentHalfH * 2);
      this.pxPerKm = Math.max(6, Math.min(scaleX, scaleY));
      if (this.windBadge) {
        this.windBadge.setPosition(
          this.mapRect.x + 8,
          this.mapRect.y + this.mapRect.h - 34
        );
        this.windBadge.setVisible(this.mode !== "title");
      }
    }
    kmToPx(p) {
      return {
        x: this.mapCenterX + p.x * this.pxPerKm,
        y: this.mapCenterY + p.y * this.pxPerKm
      };
    }
    setMode(nextMode) {
      this.mode = nextMode;
      const showDemo = nextMode === "title";
      for (const d of this.demoChutes) {
        d.sprite.setVisible(showDemo);
      }
      if (this.windBadge) {
        this.windBadge.setVisible(!showDemo);
      }
      if (nextMode === "playing") {
        this.clearSimulationVisuals();
      }
    }
    loadSector(sectorId) {
      const found = SECTORS.find((s) => s.id === sectorId);
      if (!found) return;
      this.sector = found;
      this.predictedPct = found.defaultGuessPct;
      this.clearSimulationVisuals();
      this.computeLayout();
      this.redrawSector();
    }
    setPrediction(pct) {
      this.predictedPct = Math.max(0, Math.min(100, pct));
    }
    getSector() {
      return this.sector;
    }
    getTelemetry() {
      return {
        landed: this.landedCount,
        hits: this.hitCount,
        mode: this.mode
      };
    }
    clearSimulationVisuals() {
      this.scheduledDrops = [];
      for (const c of this.activeChutes) {
        c.sprite.setVisible(false);
      }
      this.activeChutes = [];
      this.ripples = [];
      this.successRings = [];
      this.sparkles = [];
      this.simTime = 0;
      this.landedCount = 0;
      this.hitCount = 0;
      this.lastHudEmitLanded = -1;
      if (this.dotsGraphics) this.dotsGraphics.clear();
      if (this.fxGraphics) this.fxGraphics.clear();
      if (this.roverSprite) this.roverSprite.setVisible(false);
    }
    startSimulation(predictedPct) {
      this.predictedPct = Math.max(0, Math.min(100, predictedPct));
      this.clearSimulationVisuals();
      this.mode = "simulating";
      for (const d of this.demoChutes) d.sprite.setVisible(false);
      if (this.windBadge) this.windBadge.setVisible(true);
      this.scheduledDrops = [];
      for (let i = 0; i < TOTAL_DROPS; i++) {
        const targetKm = sampleUniformInShape(this.sector.bounding, Math.random);
        const targetPx = this.kmToPx(targetKm);
        const isHit = isPointSafe(targetKm, this.sector);
        const spawnTime = i / TOTAL_DROPS * SPAWN_DURATION + (Math.random() - 0.5) * 0.04;
        this.scheduledDrops.push({
          targetKm,
          targetPx,
          isHit,
          spawnTime: Math.max(0, spawnTime),
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 3 + Math.random() * 5,
          spawned: false,
          landed: false
        });
      }
      gameAudio.playLaunch();
      this.bus?.emit("sim:live", {
        landed: 0,
        total: TOTAL_DROPS,
        hits: 0,
        empiricalPct: 0
      });
    }
    /** Step simulation deterministically (also used by window.game.sim) */
    stepSimulation(dt) {
      this.pulseTime += dt;
      if (this.mode === "title") {
        const w = this.scale.width;
        const h = this.scale.height;
        for (const d of this.demoChutes) {
          d.phase += dt * 1.8;
          d.x += (d.vx + Math.sin(d.phase) * 8) * dt;
          d.y += d.vy * dt;
          if (d.x > w + 40) d.x = -40;
          if (d.y > h + 40) {
            d.y = -40;
            d.x = Math.random() * w;
          }
          d.sprite.setPosition(d.x, d.y);
          d.sprite.setRotation(Math.sin(d.phase) * 0.14);
        }
        return;
      }
      if (this.mode === "simulating") {
        this.simTime += dt;
        for (let i = 0; i < this.scheduledDrops.length; i++) {
          const drop = this.scheduledDrops[i];
          if (!drop.spawned && this.simTime >= drop.spawnTime) {
            drop.spawned = true;
            const sprite = this.acquireChute();
            if (sprite) {
              const startX = drop.targetPx.x - 28 - Math.random() * 16;
              const startY = drop.targetPx.y - 36 - Math.random() * 18;
              sprite.setPosition(startX, startY).setScale(0.115).setAlpha(0.95).setVisible(true);
              this.activeChutes.push({
                sprite,
                drop,
                startX,
                startY,
                elapsed: 0
              });
            } else {
              this.onDropLanded(drop);
            }
          }
        }
        for (let i = this.activeChutes.length - 1; i >= 0; i--) {
          const c = this.activeChutes[i];
          c.elapsed += dt;
          const t = Math.min(1, c.elapsed / FLIGHT_DURATION);
          const ease = 1 - Math.pow(1 - t, 2);
          const sway = Math.sin(c.drop.swayPhase + t * Math.PI * 2.5) * c.drop.swayAmp * (1 - t);
          const x = import_phaser.default.Math.Linear(c.startX, c.drop.targetPx.x, ease) + sway;
          const y = import_phaser.default.Math.Linear(c.startY, c.drop.targetPx.y, ease);
          const scale = import_phaser.default.Math.Linear(0.115, 0.055, ease);
          c.sprite.setPosition(x, y);
          c.sprite.setScale(scale);
          c.sprite.setRotation(Math.sin(c.drop.swayPhase + t * 6) * 0.18);
          c.sprite.setAlpha(t > 0.85 ? 1 - (t - 0.85) * 3 : 0.96);
          if (t >= 1) {
            c.sprite.setVisible(false);
            this.activeChutes.splice(i, 1);
            this.onDropLanded(c.drop);
          }
        }
        if (this.landedCount !== this.lastHudEmitLanded) {
          this.lastHudEmitLanded = this.landedCount;
          const empiricalPct = this.landedCount > 0 ? this.hitCount / this.landedCount * 100 : 0;
          this.bus?.emit("sim:live", {
            landed: this.landedCount,
            total: TOTAL_DROPS,
            hits: this.hitCount,
            empiricalPct
          });
        }
        if (this.landedCount >= TOTAL_DROPS) {
          this.finishSimulation();
        }
      }
      this.updateEffects(dt);
    }
    acquireChute() {
      for (let i = 0; i < this.chutePool.length; i++) {
        if (!this.chutePool[i].visible) {
          return this.chutePool[i];
        }
      }
      return null;
    }
    onDropLanded(drop) {
      if (drop.landed) return;
      drop.landed = true;
      this.landedCount++;
      if (drop.isHit) {
        this.hitCount++;
        gameAudio.playDropHit();
      } else {
        gameAudio.playDropMiss();
      }
      const r = Math.max(2.1, Math.min(3.4, this.pxPerKm * 0.11));
      if (drop.isHit) {
        this.dotsGraphics.fillStyle(1096065, 0.92);
        this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r);
        this.dotsGraphics.fillStyle(13761253, 0.95);
        this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.42);
      } else {
        this.dotsGraphics.fillStyle(16347926, 0.62);
        this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.82);
      }
      if (this.ripples.length < 36) {
        this.ripples.push({
          x: drop.targetPx.x,
          y: drop.targetPx.y,
          radius: 2,
          maxRadius: drop.isHit ? 14 : 9,
          alpha: drop.isHit ? 0.85 : 0.5,
          color: drop.isHit ? 3462041 : 16486972
        });
      }
    }
    finishSimulation() {
      this.mode = "result";
      const empiricalPct = this.hitCount / TOTAL_DROPS * 100;
      const exactPct = this.sector.exactPct;
      const errorPct = Math.abs(this.predictedPct - exactPct);
      const success = errorPct <= this.sector.tolerancePct;
      let stars = 0;
      let scoreAwarded = 0;
      if (success) {
        if (errorPct <= 0.6) stars = 3;
        else if (errorPct <= 1.6) stars = 2;
        else stars = 1;
        scoreAwarded = Math.round(500 + stars * 250 + Math.max(0, 200 - errorPct * 50));
        gameAudio.playSuccess();
        this.triggerSuccessFlare();
      } else {
        gameAudio.playFail();
      }
      const payload = {
        sectorId: this.sector.id,
        predictedPct: this.predictedPct,
        exactPct,
        empiricalPct,
        hits: this.hitCount,
        total: TOTAL_DROPS,
        errorPct,
        tolerancePct: this.sector.tolerancePct,
        success,
        stars,
        scoreAwarded,
        unlockedNext: success && this.sector.id < SECTORS.length
      };
      this.bus?.emit("sim:complete", payload);
    }
    triggerSuccessFlare() {
      for (const target of this.sector.targets) {
        let centerKm;
        let baseR;
        if (target.kind === "circle") {
          centerKm = { x: target.cx, y: target.cy };
          baseR = target.radius * this.pxPerKm;
        } else if (target.kind === "rect") {
          centerKm = { x: target.cx, y: target.cy };
          baseR = Math.hypot(target.width, target.height) * 0.45 * this.pxPerKm;
        } else {
          centerKm = {
            x: (target.a.x + target.b.x + target.c.x) / 3,
            y: (target.a.y + target.b.y + target.c.y) / 3
          };
          baseR = Math.max(target.base, target.height) * 0.48 * this.pxPerKm;
        }
        const cPx = this.kmToPx(centerKm);
        for (let wave = 0; wave < 4; wave++) {
          this.successRings.push({
            x: cPx.x,
            y: cPx.y,
            radius: baseR * 0.15,
            maxRadius: baseR * (1.45 + wave * 0.25),
            alpha: 0.95,
            lineWidth: 4.5 - wave * 0.6,
            delay: wave * 0.16
          });
        }
        for (let i = 0; i < 42; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * baseR * 0.95;
          const speed = 28 + Math.random() * 88;
          this.sparkles.push({
            x: cPx.x + Math.cos(angle) * dist * 0.5,
            y: cPx.y + Math.sin(angle) * dist * 0.5,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 3 + Math.random() * 4.5,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.85,
            color: i % 3 === 0 ? 16707722 : i % 2 === 0 ? 7268279 : 3462041,
            rot: Math.random() * Math.PI
          });
        }
      }
      const roverPos = this.kmToPx(this.sector.roverLandingKm);
      const roverScale = Math.max(0.14, Math.min(0.24, this.pxPerKm * 2.3 / 256));
      this.roverSprite.setPosition(roverPos.x, roverPos.y).setScale(roverScale * 2.1).setAlpha(0).setVisible(true);
      this.tweens.add({
        targets: this.roverSprite,
        scale: roverScale,
        alpha: 1,
        duration: 520,
        ease: "Back.easeOut"
      });
    }
    updateEffects(dt) {
      this.fxGraphics.clear();
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.radius += dt * 42;
        rp.alpha -= dt * 2.6;
        if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }
        this.fxGraphics.lineStyle(1.5, rp.color, rp.alpha);
        this.fxGraphics.strokeCircle(rp.x, rp.y, rp.radius);
      }
      for (let i = this.successRings.length - 1; i >= 0; i--) {
        const ring = this.successRings[i];
        if (ring.delay > 0) {
          ring.delay -= dt;
          continue;
        }
        ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 3.8) + dt * 48;
        ring.alpha -= dt * 0.85;
        if (ring.alpha <= 0.02 || ring.radius >= ring.maxRadius) {
          this.successRings.splice(i, 1);
          continue;
        }
        this.fxGraphics.lineStyle(ring.lineWidth + 4, 1096065, ring.alpha * 0.28);
        this.fxGraphics.strokeCircle(ring.x, ring.y, ring.radius);
        this.fxGraphics.lineStyle(ring.lineWidth, 7268279, ring.alpha);
        this.fxGraphics.strokeCircle(ring.x, ring.y, ring.radius);
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          this.sparkles.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        sp.rot += dt * 3.5;
        const t = sp.life / sp.maxLife;
        const alpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
        const s = sp.size * (1 - t * 0.35);
        this.fxGraphics.fillStyle(sp.color, alpha);
        this.fxGraphics.beginPath();
        for (let p = 0; p < 8; p++) {
          const ang = sp.rot + p * Math.PI / 4;
          const rad = p % 2 === 0 ? s * 1.6 : s * 0.42;
          const px = sp.x + Math.cos(ang) * rad;
          const py = sp.y + Math.sin(ang) * rad;
          if (p === 0) this.fxGraphics.moveTo(px, py);
          else this.fxGraphics.lineTo(px, py);
        }
        this.fxGraphics.closePath();
        this.fxGraphics.fillPath();
      }
    }
    reprojectLandedDots() {
      if (!this.dotsGraphics || this.scheduledDrops.length === 0) return;
      this.dotsGraphics.clear();
      const r = Math.max(2.1, Math.min(3.4, this.pxPerKm * 0.11));
      for (const drop of this.scheduledDrops) {
        drop.targetPx = this.kmToPx(drop.targetKm);
        if (!drop.landed) continue;
        if (drop.isHit) {
          this.dotsGraphics.fillStyle(1096065, 0.92);
          this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r);
          this.dotsGraphics.fillStyle(13761253, 0.95);
          this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.42);
        } else {
          this.dotsGraphics.fillStyle(16347926, 0.62);
          this.dotsGraphics.fillCircle(drop.targetPx.x, drop.targetPx.y, r * 0.82);
        }
      }
      if (this.roverSprite && this.roverSprite.visible) {
        const pos = this.kmToPx(this.sector.roverLandingKm);
        this.roverSprite.setPosition(pos.x, pos.y);
      }
    }
    redrawSector() {
      this.drawSurveyGrid();
      this.drawZones();
      this.drawCallouts();
    }
    drawSurveyGrid() {
      const g = this.gridGraphics;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      g.fillStyle(722694, 0.26);
      g.fillRect(0, 0, w, h);
      const stepPx = Math.max(24, this.pxPerKm * 5);
      g.lineStyle(1, 16764848, 0.11);
      for (let x = this.mapCenterX % stepPx; x < w; x += stepPx) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.strokePath();
      }
      for (let y = this.mapCenterY % stepPx; y < h; y += stepPx) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.strokePath();
      }
      g.lineStyle(1, 16765606, 0.25);
      g.beginPath();
      g.moveTo(this.mapCenterX - 10, this.mapCenterY);
      g.lineTo(this.mapCenterX + 10, this.mapCenterY);
      g.moveTo(this.mapCenterX, this.mapCenterY - 10);
      g.lineTo(this.mapCenterX, this.mapCenterY + 10);
      g.strokePath();
    }
    drawZones() {
      const g = this.zoneGraphics;
      g.clear();
      this.fillGeoShape(g, this.sector.bounding, 3871498, 0.44);
      this.strokeGeoShape(g, this.sector.bounding, 16752196, 2.8, 0.95);
      this.strokeGeoShape(g, this.sector.bounding, 16752196, 7.5, 0.18);
      for (const target of this.sector.targets) {
        this.fillGeoShape(g, target, 366185, 0.34);
        this.strokeGeoShape(g, target, 3462041, 2.8, 0.98);
        this.strokeGeoShape(g, target, 7268279, 7.5, 0.2);
        if (target.kind === "circle") {
          const c = this.kmToPx({ x: target.cx, y: target.cy });
          const r = target.radius * this.pxPerKm;
          g.lineStyle(1, 11006928, 0.35);
          g.strokeCircle(c.x, c.y, r * 0.72);
          g.strokeCircle(c.x, c.y, r * 0.42);
        }
      }
      for (const hazard of this.sector.hazards) {
        this.fillGeoShape(g, hazard, 8330525, 0.68);
        this.strokeGeoShape(g, hazard, 16281969, 2.6, 0.95);
        if (hazard.kind === "circle") {
          const c = this.kmToPx({ x: hazard.cx, y: hazard.cy });
          const r = hazard.radius * this.pxPerKm;
          g.lineStyle(1.4, 16557477, 0.45);
          g.strokeCircle(c.x, c.y, r * 0.62);
        }
      }
    }
    fillGeoShape(g, s, color, alpha) {
      g.fillStyle(color, alpha);
      if (s.kind === "rect") {
        const tl = this.kmToPx({
          x: s.cx - s.width * 0.5,
          y: s.cy - s.height * 0.5
        });
        g.fillRect(tl.x, tl.y, s.width * this.pxPerKm, s.height * this.pxPerKm);
      } else if (s.kind === "circle") {
        const c = this.kmToPx({ x: s.cx, y: s.cy });
        g.fillCircle(c.x, c.y, s.radius * this.pxPerKm);
      } else {
        const a = this.kmToPx(s.a);
        const b = this.kmToPx(s.b);
        const c = this.kmToPx(s.c);
        g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
      }
    }
    strokeGeoShape(g, s, color, lineWidth, alpha) {
      g.lineStyle(lineWidth, color, alpha);
      if (s.kind === "rect") {
        const tl = this.kmToPx({
          x: s.cx - s.width * 0.5,
          y: s.cy - s.height * 0.5
        });
        g.strokeRect(tl.x, tl.y, s.width * this.pxPerKm, s.height * this.pxPerKm);
      } else if (s.kind === "circle") {
        const c = this.kmToPx({ x: s.cx, y: s.cy });
        g.strokeCircle(c.x, c.y, s.radius * this.pxPerKm);
      } else {
        const a = this.kmToPx(s.a);
        const b = this.kmToPx(s.b);
        const c = this.kmToPx(s.c);
        g.strokeTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
      }
    }
    drawCallouts() {
      this.calloutGroup.removeAll(true);
      const lineGfx = this.add.graphics();
      this.calloutGroup.add(lineGfx);
      const isCompact = this.scale.width < 720;
      const fontSize = isCompact ? "11px" : "12px";
      for (const c of this.sector.callouts) {
        this.renderSingleCallout(lineGfx, c, fontSize);
      }
      for (const t of this.sector.targets) {
        if (!t.label) continue;
        let posKm;
        if (t.kind === "circle") posKm = { x: t.cx, y: t.cy + t.radius * 0.52 };
        else if (t.kind === "rect") posKm = { x: t.cx, y: t.cy + t.height * 0.36 };
        else {
          posKm = {
            x: (t.a.x + t.b.x + t.c.x) / 3,
            y: (t.a.y + t.b.y + t.c.y) / 3 + 1.8
          };
        }
        const p = this.kmToPx(posKm);
        const tag = this.add.text(p.x, p.y, t.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? "10px" : "11px",
          fontStyle: "bold",
          color: "#a7f3d0",
          stroke: "#06281e",
          strokeThickness: 3
        }).setOrigin(0.5).setResolution(2);
        this.calloutGroup.add(tag);
      }
      for (const h of this.sector.hazards) {
        if (!h.label || h.kind !== "circle") continue;
        const p = this.kmToPx({ x: h.cx, y: h.cy - 1.5 });
        const tag = this.add.text(p.x, p.y, h.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? "9px" : "10px",
          fontStyle: "bold",
          color: "#fecaca",
          stroke: "#450a0a",
          strokeThickness: 3
        }).setOrigin(0.5).setResolution(2);
        this.calloutGroup.add(tag);
      }
    }
    renderSingleCallout(g, c, fontSize) {
      const p1 = this.kmToPx(c.from);
      const p2 = this.kmToPx(c.to);
      const palette = c.color === "target" ? { stroke: 7268279, text: "#a7f3d0", border: 3462041 } : c.color === "hazard" ? { stroke: 16557477, text: "#fecaca", border: 16281969 } : { stroke: 16758896, text: "#ffdfbf", border: 16752196 };
      g.lineStyle(1.8, palette.stroke, 0.92);
      if (c.dashed) {
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const steps = Math.max(4, Math.floor(dist / 8));
        for (let i = 0; i < steps; i += 2) {
          const t0 = i / steps;
          const t1 = Math.min(1, (i + 1) / steps);
          g.beginPath();
          g.moveTo(import_phaser.default.Math.Linear(p1.x, p2.x, t0), import_phaser.default.Math.Linear(p1.y, p2.y, t0));
          g.lineTo(import_phaser.default.Math.Linear(p1.x, p2.x, t1), import_phaser.default.Math.Linear(p1.y, p2.y, t1));
          g.strokePath();
        }
      } else {
        g.beginPath();
        g.moveTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();
      }
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len * 5;
      const ny = dx / len * 5;
      g.beginPath();
      g.moveTo(p1.x - nx, p1.y - ny);
      g.lineTo(p1.x + nx, p1.y + ny);
      g.moveTo(p2.x - nx, p2.y - ny);
      g.lineTo(p2.x + nx, p2.y + ny);
      g.strokePath();
      const midX = (p1.x + p2.x) * 0.5 + (c.labelOffset?.x ?? 0) * this.pxPerKm;
      const midY = (p1.y + p2.y) * 0.5 + (c.labelOffset?.y ?? 0) * this.pxPerKm;
      const txt = this.add.text(midX, midY, c.text, {
        fontFamily: '"Space Mono", monospace',
        fontSize,
        fontStyle: "bold",
        color: palette.text
      }).setOrigin(0.5).setResolution(2);
      const padX = 7;
      const padY = 3;
      const bw = txt.width + padX * 2;
      const bh = txt.height + padY * 2;
      const pill = this.add.graphics();
      pill.fillStyle(725274, 0.9);
      pill.lineStyle(1.2, palette.border, 0.85);
      pill.fillRoundedRect(midX - bw * 0.5, midY - bh * 0.5, bw, bh, 5);
      pill.strokeRoundedRect(midX - bw * 0.5, midY - bh * 0.5, bw, bh, 5);
      this.calloutGroup.add([pill, txt]);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
  };

  // src/storage.ts
  var SAVE_KEY = "crater_drop_odds_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedSector: 1,
    totalScore: 0,
    sectors: {}
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const unlocked = typeof raw.unlockedSector === "number" && Number.isFinite(raw.unlockedSector) ? Math.max(1, Math.min(6, Math.floor(raw.unlockedSector))) : 1;
    const totalScore = typeof raw.totalScore === "number" && Number.isFinite(raw.totalScore) ? Math.max(0, Math.floor(raw.totalScore)) : 0;
    const sectors = {};
    if (raw.sectors && typeof raw.sectors === "object") {
      for (const [k, v] of Object.entries(raw.sectors)) {
        const id = Number(k);
        if (!Number.isInteger(id) || id < 1 || id > 6 || !v || typeof v !== "object") {
          continue;
        }
        const p = v;
        sectors[id] = {
          cleared: Boolean(p.cleared),
          stars: typeof p.stars === "number" && Number.isFinite(p.stars) ? Math.max(0, Math.min(3, Math.floor(p.stars))) : 0,
          bestErrorPct: typeof p.bestErrorPct === "number" && Number.isFinite(p.bestErrorPct) ? p.bestErrorPct : null
        };
      }
    }
    return {
      schemaVersion: 1,
      unlockedSector: unlocked,
      totalScore,
      sectors
    };
  }
  async function persistSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
      intervalMs: 12e3
    });
  }

  // src/ui/HudController.ts
  var HudController = class {
    bus;
    cb;
    save;
    currentSector = SECTORS[0];
    predictedPct = 50;
    isSimulating = false;
    titleDismissed = false;
    // DOM elements
    titleOverlay;
    hudRoot;
    startBtn;
    sectorBar;
    sectorTitle;
    sectorTol;
    sectorSub;
    scoreReadout;
    hintBtn;
    hintDrawer;
    muteBtn;
    predValueDisplay;
    predSlider;
    predInput;
    predMarker;
    launchBtn;
    ratioHits;
    ratioPct;
    ratioFill;
    ratioStatus;
    resultModal;
    resultBadge;
    resultTitle;
    resultStars;
    resultSummary;
    resultBreakdown;
    resultRetryBtn;
    resultNextBtn;
    constructor(bus, save, cb) {
      this.bus = bus;
      this.save = save;
      this.cb = cb;
      this.titleOverlay = this.req("title-overlay");
      this.hudRoot = this.req("hud-root");
      this.startBtn = this.req("btn-start");
      this.sectorBar = this.req("sector-bar");
      this.sectorTitle = this.req("sector-title");
      this.sectorTol = this.req("sector-tol");
      this.sectorSub = this.req("sector-sub");
      this.scoreReadout = this.req("score-readout");
      this.hintBtn = this.req("btn-hint");
      this.hintDrawer = this.req("hint-drawer");
      this.muteBtn = this.req("btn-mute");
      this.predValueDisplay = this.req("pred-value");
      this.predSlider = this.req("pred-slider");
      this.predInput = this.req("pred-input");
      this.predMarker = this.req("ratio-pred-marker");
      this.launchBtn = this.req("btn-launch");
      this.ratioHits = this.req("ratio-hits");
      this.ratioPct = this.req("ratio-pct");
      this.ratioFill = this.req("ratio-fill");
      this.ratioStatus = this.req("ratio-status");
      this.resultModal = this.req("result-modal");
      this.resultBadge = this.req("result-badge");
      this.resultTitle = this.req("result-title");
      this.resultStars = this.req("result-stars");
      this.resultSummary = this.req("result-summary");
      this.resultBreakdown = this.req("result-breakdown");
      this.resultRetryBtn = this.req("btn-result-retry");
      this.resultNextBtn = this.req("btn-result-next");
      this.bindEvents();
      this.renderSectorTabs();
      this.updateScore(save.totalScore);
      this.updateMuteLabel();
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing HUD element #${id}`);
      return el;
    }
    bindEvents() {
      const handleStart = () => {
        if (this.titleDismissed) return;
        this.titleDismissed = true;
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        this.titleOverlay.classList.add("hidden");
        this.hudRoot.classList.remove("hidden");
        this.cb.onStartMission();
      };
      this.startBtn.addEventListener("click", handleStart);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) handleStart();
      });
      this.predSlider.addEventListener("input", () => {
        if (this.isSimulating) return;
        const val = parseFloat(this.predSlider.value);
        this.setPrediction(val, false);
      });
      this.predInput.addEventListener("change", () => {
        if (this.isSimulating) return;
        const val = parseFloat(this.predInput.value);
        if (Number.isFinite(val)) {
          this.setPrediction(val, true);
        } else {
          this.predInput.value = this.predictedPct.toFixed(1);
        }
      });
      const fineBtns = document.querySelectorAll("[data-delta]");
      fineBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.isSimulating) return;
          gameAudio.unlockAndStartBgm();
          gameAudio.playClick();
          const delta = parseFloat(btn.dataset.delta || "0");
          this.setPrediction(this.predictedPct + delta, true);
        });
      });
      this.launchBtn.addEventListener("click", () => {
        if (this.isSimulating) return;
        gameAudio.unlockAndStartBgm();
        this.hideResult();
        this.cb.onLaunchDrops();
      });
      this.hintBtn.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        const open = this.hintDrawer.classList.toggle("open");
        this.hintBtn.setAttribute("aria-expanded", String(open));
        this.hintBtn.classList.toggle("active", open);
      });
      const closeHintBtn = document.getElementById("btn-hint-close");
      closeHintBtn?.addEventListener("click", () => {
        gameAudio.playClick();
        this.hintDrawer.classList.remove("open");
        this.hintBtn.setAttribute("aria-expanded", "false");
        this.hintBtn.classList.remove("active");
      });
      this.muteBtn.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.toggleMute();
        this.updateMuteLabel();
      });
      this.resultRetryBtn.addEventListener("click", () => {
        gameAudio.playClick();
        this.hideResult();
        this.cb.onRetrySector();
      });
      this.resultNextBtn.addEventListener("click", () => {
        gameAudio.playClick();
        this.hideResult();
        this.cb.onNextSector();
      });
      window.addEventListener("keydown", (e) => {
        if (!this.titleDismissed) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleStart();
          }
          return;
        }
        if (document.activeElement === this.predInput) {
          if (e.key === "Enter") {
            this.predInput.blur();
            if (!this.isSimulating) this.cb.onLaunchDrops();
          }
          return;
        }
        if (e.key === "ArrowLeft" && !this.isSimulating) {
          e.preventDefault();
          this.setPrediction(this.predictedPct - (e.shiftKey ? 5 : 0.5), true);
        } else if (e.key === "ArrowRight" && !this.isSimulating) {
          e.preventDefault();
          this.setPrediction(this.predictedPct + (e.shiftKey ? 5 : 0.5), true);
        } else if ((e.key === " " || e.key === "Enter") && !this.isSimulating) {
          if (this.resultModal.classList.contains("open")) return;
          e.preventDefault();
          this.cb.onLaunchDrops();
        } else if (e.key === "h" || e.key === "H") {
          this.hintBtn.click();
        } else if (e.key === "m" || e.key === "M") {
          this.muteBtn.click();
        }
      });
      this.bus.on("sim:live", (u) => this.onSimLive(u));
      this.bus.on("sim:complete", (res) => this.onSimComplete(res));
    }
    setReady() {
      this.startBtn.disabled = false;
    }
    updateSave(save) {
      this.save = save;
      this.renderSectorTabs();
      this.updateScore(save.totalScore);
    }
    setSector(sector) {
      this.currentSector = sector;
      this.isSimulating = false;
      this.sectorTitle.textContent = `${sector.code}: ${sector.name}`;
      this.sectorTol.textContent = `\xB1${sector.tolerancePct.toFixed(1)}%`;
      this.sectorSub.textContent = sector.subtitle;
      this.setPrediction(sector.defaultGuessPct, true);
      this.resetRatioMeter();
      this.hideResult();
      this.setControlsDisabled(false);
      this.renderSectorTabs();
    }
    setPrediction(pct, notify) {
      const clamped = Math.round(Math.max(0, Math.min(100, pct)) * 10) / 10;
      this.predictedPct = clamped;
      this.predValueDisplay.textContent = `${clamped.toFixed(1)}%`;
      this.predSlider.value = String(clamped);
      this.predInput.value = clamped.toFixed(1);
      this.predMarker.style.left = `${clamped}%`;
      if (notify) {
        this.cb.onPredictionChange(clamped);
      } else {
        this.cb.onPredictionChange(clamped);
      }
    }
    getPrediction() {
      return this.predictedPct;
    }
    setSimulating(active) {
      this.isSimulating = active;
      this.setControlsDisabled(active);
      if (active) {
        this.launchBtn.textContent = "SIMULATING 500 DROPS\u2026";
        this.ratioStatus.textContent = "TELEMETRY LIVE \u2014 TRACKING PARACHUTES";
        this.ratioStatus.className = "ratio-status live";
      } else {
        this.launchBtn.textContent = "LAUNCH 500 DROPS";
      }
    }
    setControlsDisabled(disabled) {
      this.predSlider.disabled = disabled;
      this.predInput.disabled = disabled;
      this.launchBtn.disabled = disabled;
      const fineBtns = document.querySelectorAll("[data-delta]");
      fineBtns.forEach((b) => {
        b.disabled = disabled;
      });
    }
    resetRatioMeter() {
      this.ratioHits.textContent = "0 / 500";
      this.ratioPct.textContent = "--.-%";
      this.ratioFill.style.width = "0%";
      this.ratioStatus.textContent = "SET PREDICTION & LAUNCH PROBES";
      this.ratioStatus.className = "ratio-status";
    }
    onSimLive(u) {
      this.ratioHits.textContent = `${u.hits} / ${u.landed}`;
      this.ratioPct.textContent = u.landed > 0 ? `${u.empiricalPct.toFixed(1)}%` : "--.-%";
      this.ratioFill.style.width = `${Math.min(100, u.empiricalPct)}%`;
    }
    onSimComplete(res) {
      this.isSimulating = false;
      this.setControlsDisabled(false);
      this.launchBtn.textContent = "LAUNCH 500 DROPS";
      this.ratioHits.textContent = `${res.hits} / ${res.total}`;
      this.ratioPct.textContent = `${res.empiricalPct.toFixed(1)}%`;
      this.ratioFill.style.width = `${Math.min(100, res.empiricalPct)}%`;
      if (res.success) {
        this.ratioStatus.textContent = `LOCKED ON! EXACT ${res.exactPct.toFixed(1)}%`;
        this.ratioStatus.className = "ratio-status success";
      } else {
        this.ratioStatus.textContent = `OFF TARGET BY ${res.errorPct.toFixed(1)}% \u2014 ADJUST & RETRY`;
        this.ratioStatus.className = "ratio-status fail";
      }
      this.resultModal.classList.toggle("success", res.success);
      this.resultModal.classList.toggle("fail", !res.success);
      this.resultBadge.textContent = res.success ? "LANDING ODDS LOCKED" : "RECALIBRATION NEEDED";
      this.resultTitle.textContent = res.success ? `${this.currentSector.name} Cleared!` : "Prediction Outside Tolerance";
      this.resultStars.textContent = res.success ? "\u2605".repeat(res.stars) + "\u2606".repeat(3 - res.stars) : "";
      this.resultStars.style.display = res.success ? "block" : "none";
      this.resultSummary.innerHTML = `
      <div class="stat-pill">
        <span class="k">YOUR PREDICTION</span>
        <span class="v">${res.predictedPct.toFixed(1)}%</span>
      </div>
      <div class="stat-pill highlight">
        <span class="k">EXACT GEOMETRIC</span>
        <span class="v">${res.exactPct.toFixed(1)}%</span>
      </div>
      <div class="stat-pill">
        <span class="k">500-DROP RATIO</span>
        <span class="v">${res.empiricalPct.toFixed(1)}%</span>
      </div>
    `;
      const rowsHtml = this.currentSector.breakdown.map((step) => {
        const sign2 = step.valueKm2 < 0 ? "\u2212" : "";
        const absVal = Math.abs(step.valueKm2).toFixed(2);
        return `
          <div class="bd-row ${step.kind}">
            <span class="bd-label">${step.label}</span>
            <span class="bd-formula">${step.formula}</span>
            <span class="bd-val">${sign2}${absVal} km\xB2</span>
          </div>
        `;
      }).join("");
      this.resultBreakdown.innerHTML = `
      ${rowsHtml}
      <div class="bd-total">
        <span>Target / Total</span>
        <span>${this.currentSector.targetAreaKm2.toFixed(2)} \xF7 ${this.currentSector.totalAreaKm2.toFixed(2)} = <strong>${res.exactPct.toFixed(1)}%</strong></span>
      </div>
    `;
      const hasNext = res.success && this.currentSector.id < SECTORS.length;
      this.resultNextBtn.style.display = hasNext ? "inline-flex" : "none";
      this.resultRetryBtn.textContent = res.success ? "REPLAY SECTOR" : "ADJUST & RETRY";
      this.resultModal.classList.add("open");
    }
    hideResult() {
      this.resultModal.classList.remove("open");
    }
    renderSectorTabs() {
      this.sectorBar.innerHTML = "";
      for (const s of SECTORS) {
        const unlocked = s.id <= this.save.unlockedSector;
        const prog = this.save.sectors[s.id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sector-pill";
        if (s.id === this.currentSector.id) btn.classList.add("active");
        if (prog?.cleared) btn.classList.add("cleared");
        if (!unlocked) btn.classList.add("locked");
        btn.disabled = !unlocked;
        btn.title = unlocked ? `${s.code}: ${s.name}` : `Clear Sector ${s.id - 1} to unlock`;
        const starTag = prog?.cleared ? ` \u2605${prog.stars}` : unlocked ? "" : " \u{1F512}";
        btn.textContent = `S${s.id}${starTag}`;
        btn.addEventListener("click", () => {
          if (!unlocked || this.isSimulating) return;
          gameAudio.unlockAndStartBgm();
          gameAudio.playClick();
          this.cb.onSelectSector(s.id);
        });
        this.sectorBar.appendChild(btn);
      }
    }
    updateScore(score) {
      this.scoreReadout.textContent = `SCORE ${score.toLocaleString()}`;
    }
    updateMuteLabel() {
      const muted = gameAudio.isMuted();
      this.muteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.muteBtn.classList.toggle("muted", muted);
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix?.quad) {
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
    const bus = new eventemitter3_default();
    const save = await hydrateSave();
    let currentSectorId = Math.min(save.unlockedSector, SECTORS.length);
    let screenState = "title";
    let paused = false;
    void gameAudio.init();
    const mapScene = new MarsMapScene();
    let sceneReady = false;
    let hud;
    bus.on("scene:ready", () => {
      sceneReady = true;
      hud?.setReady();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1a0d08",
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
      scene: [mapScene]
    });
    game.scene.start("MarsMapScene", { bus, sectorId: currentSectorId });
    hud = new HudController(bus, save, {
      onStartMission: () => {
        screenState = "playing";
        mapScene.setMode("playing");
        const sec = SECTORS.find((s) => s.id === currentSectorId) ?? SECTORS[0];
        mapScene.loadSector(sec.id);
        hud?.setSector(sec);
        syncWindowState();
      },
      onSelectSector: (sectorId) => {
        if (sectorId > save.unlockedSector) return;
        currentSectorId = sectorId;
        const sec = SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];
        mapScene.setMode("playing");
        mapScene.loadSector(sec.id);
        hud?.setSector(sec);
        syncWindowState();
      },
      onPredictionChange: (pct) => {
        mapScene.setPrediction(pct);
        syncWindowState();
      },
      onLaunchDrops: () => {
        const pct = hud?.getPrediction() ?? 50;
        hud?.setSimulating(true);
        mapScene.startSimulation(pct);
        syncWindowState();
      },
      onRetrySector: () => {
        mapScene.setMode("playing");
        mapScene.clearSimulationVisuals();
        syncWindowState();
      },
      onNextSector: () => {
        const nextId = Math.min(SECTORS.length, currentSectorId + 1);
        currentSectorId = nextId;
        const sec = SECTORS.find((s) => s.id === nextId) ?? SECTORS[0];
        mapScene.setMode("playing");
        mapScene.loadSector(sec.id);
        hud?.setSector(sec);
        syncWindowState();
      }
    });
    const hudCtrl = hud;
    if (sceneReady) {
      hudCtrl.setReady();
    }
    bus.on("sim:complete", (res) => {
      if (res.success) {
        const prev = save.sectors[res.sectorId];
        const bestErr = prev?.bestErrorPct != null ? Math.min(prev.bestErrorPct, res.errorPct) : res.errorPct;
        const bestStars = Math.max(prev?.stars ?? 0, res.stars);
        const firstClear = !prev?.cleared;
        save.sectors[res.sectorId] = {
          cleared: true,
          stars: bestStars,
          bestErrorPct: Math.round(bestErr * 100) / 100
        };
        if (res.sectorId >= save.unlockedSector && res.sectorId < SECTORS.length) {
          save.unlockedSector = res.sectorId + 1;
        }
        if (firstClear) {
          save.totalScore += res.scoreAwarded;
        } else if (res.stars > (prev?.stars ?? 0)) {
          save.totalScore += (res.stars - (prev?.stars ?? 0)) * 250;
        }
        hudCtrl.updateSave(save);
        void persistSave(save);
      }
      syncWindowState();
    });
    bindAutoSave(() => save);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    function syncWindowState() {
      const sec = mapScene.getSector();
      const tel = mapScene.getTelemetry();
      if (!window.game) return;
      window.game.state.screen = screenState;
      window.game.state.mode = tel.mode;
      window.game.state.score = save.totalScore;
      window.game.state.sectorId = sec.id;
      window.game.state.unlockedSector = save.unlockedSector;
      window.game.state.predictedPct = hudCtrl.getPrediction();
      window.game.state.exactPct = Math.round(sec.exactPct * 10) / 10;
      window.game.state.landed = tel.landed;
      window.game.state.hits = tel.hits;
    }
    window.game = {
      state: {
        screen: screenState,
        mode: "title",
        score: save.totalScore,
        lives: 3,
        sectorId: currentSectorId,
        unlockedSector: save.unlockedSector,
        predictedPct: 50,
        exactPct: Math.round(SECTORS[0].exactPct * 10) / 10,
        landed: 0,
        hits: 0,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        if (paused) return;
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          mapScene.stepSimulation(dt);
        }
        syncWindowState();
      },
      pause() {
        paused = true;
        game.scene.pause("MarsMapScene");
      },
      resume() {
        paused = false;
        game.scene.resume("MarsMapScene");
      },
      selectSector(id) {
        const clamped = Math.max(1, Math.min(SECTORS.length, id));
        currentSectorId = clamped;
        const sec = SECTORS.find((s) => s.id === clamped) ?? SECTORS[0];
        mapScene.setMode("playing");
        mapScene.loadSector(sec.id);
        hudCtrl.setSector(sec);
        syncWindowState();
      },
      setPrediction(pct) {
        hudCtrl.setPrediction(pct, true);
        syncWindowState();
      },
      launchDrops() {
        const pct = hudCtrl.getPrediction();
        hudCtrl.setSimulating(true);
        mapScene.startSimulation(pct);
        syncWindowState();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL3RtcC9wZi1idWlsZC1waGFzZXItc2hpbS1wNVdCMWIvcGhhc2VyLWdsb2JhbC1zaGltLmNqcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9NYXJzTWFwU2NlbmUudHMiLCAiLi4vc3JjL3NlY3RvcnMudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE1hcnNNYXBTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01hcnNNYXBTY2VuZSc7XG5pbXBvcnQgeyBTRUNUT1JTIH0gZnJvbSAnLi9zZWN0b3JzJztcbmltcG9ydCB7IGJpbmRBdXRvU2F2ZSwgaHlkcmF0ZVNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEsIFNpbUNvbXBsZXRlUGF5bG9hZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbi8qKlxuICogRW5hYmxlIGNvbnRpbnVvdXMgaGFyZHdhcmUtcmVwZWF0ZWQgVVZzIG9uIGZ1bGwtZnJhbWUgUkVQRUFUIFRpbGVTcHJpdGVzXG4gKiBzbyBXZWJHTDEgTElORUFSX01JUE1BUF9MSU5FQVIgbmV2ZXIgZmxhc2hlcyAxLTJweCBzZWFtcyBhY3Jvc3MgdGlsZXMuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmRlZmluZWQgfTtcbiAgfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZT86IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzoge1xuICAgICAgICAgIHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUz86IG51bWJlcjsgd3JhcFQ/OiBudW1iZXIgfSB9O1xuICAgICAgICAgIHUwPzogbnVtYmVyO1xuICAgICAgICAgIHYwPzogbnVtYmVyO1xuICAgICAgICAgIHUxPzogbnVtYmVyO1xuICAgICAgICAgIHYxPzogbnVtYmVyO1xuICAgICAgICB9O1xuICAgICAgICB1dk1hdHJpeD86IHsgcXVhZD86IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkIHx8ICF0ZXh0dXJlci5ydW4pIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4Py5xdWFkKSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgY3VyYXRlZCBvZmZsaW5lIGZvbnRzIGJlZm9yZSBkcmF3aW5nIGNhbnZhcyBkaW1lbnNpb24gY2FsbG91dHNcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IHNhdmU6IFNhdmVEYXRhID0gYXdhaXQgaHlkcmF0ZVNhdmUoKTtcbiAgbGV0IGN1cnJlbnRTZWN0b3JJZCA9IE1hdGgubWluKHNhdmUudW5sb2NrZWRTZWN0b3IsIFNFQ1RPUlMubGVuZ3RoKTtcbiAgbGV0IHNjcmVlblN0YXRlOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIGxldCBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBQcmVsb2FkIGF1ZGlvIGJ1ZmZlcnMgaW4gYmFja2dyb3VuZCAocGxheWJhY2sgc3RhcnRzIG9uIGZpcnN0IHVzZXIgZ2VzdHVyZSlcbiAgdm9pZCBnYW1lQXVkaW8uaW5pdCgpO1xuXG4gIGNvbnN0IG1hcFNjZW5lID0gbmV3IE1hcnNNYXBTY2VuZSgpO1xuXG4gIGxldCBzY2VuZVJlYWR5ID0gZmFsc2U7XG4gIGxldCBodWQ6IEh1ZENvbnRyb2xsZXIgfCB1bmRlZmluZWQ7XG4gIGJ1cy5vbignc2NlbmU6cmVhZHknLCAoKSA9PiB7XG4gICAgc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgaHVkPy5zZXRSZWFkeSgpO1xuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMGQwOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFttYXBTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIFBhc3MgYnVzICYgaW5pdGlhbCBzZWN0b3IgdG8gc2NlbmVcbiAgZ2FtZS5zY2VuZS5zdGFydCgnTWFyc01hcFNjZW5lJywgeyBidXMsIHNlY3RvcklkOiBjdXJyZW50U2VjdG9ySWQgfSk7XG5cbiAgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoYnVzLCBzYXZlLCB7XG4gICAgb25TdGFydE1pc3Npb246ICgpID0+IHtcbiAgICAgIHNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgICAgbWFwU2NlbmUuc2V0TW9kZSgncGxheWluZycpO1xuICAgICAgY29uc3Qgc2VjID0gU0VDVE9SUy5maW5kKChzKSA9PiBzLmlkID09PSBjdXJyZW50U2VjdG9ySWQpID8/IFNFQ1RPUlNbMF07XG4gICAgICBtYXBTY2VuZS5sb2FkU2VjdG9yKHNlYy5pZCk7XG4gICAgICBodWQ/LnNldFNlY3RvcihzZWMpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBvblNlbGVjdFNlY3RvcjogKHNlY3RvcklkOiBudW1iZXIpID0+IHtcbiAgICAgIGlmIChzZWN0b3JJZCA+IHNhdmUudW5sb2NrZWRTZWN0b3IpIHJldHVybjtcbiAgICAgIGN1cnJlbnRTZWN0b3JJZCA9IHNlY3RvcklkO1xuICAgICAgY29uc3Qgc2VjID0gU0VDVE9SUy5maW5kKChzKSA9PiBzLmlkID09PSBzZWN0b3JJZCkgPz8gU0VDVE9SU1swXTtcbiAgICAgIG1hcFNjZW5lLnNldE1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgIG1hcFNjZW5lLmxvYWRTZWN0b3Ioc2VjLmlkKTtcbiAgICAgIGh1ZD8uc2V0U2VjdG9yKHNlYyk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIG9uUHJlZGljdGlvbkNoYW5nZTogKHBjdDogbnVtYmVyKSA9PiB7XG4gICAgICBtYXBTY2VuZS5zZXRQcmVkaWN0aW9uKHBjdCk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIG9uTGF1bmNoRHJvcHM6ICgpID0+IHtcbiAgICAgIGNvbnN0IHBjdCA9IGh1ZD8uZ2V0UHJlZGljdGlvbigpID8/IDUwO1xuICAgICAgaHVkPy5zZXRTaW11bGF0aW5nKHRydWUpO1xuICAgICAgbWFwU2NlbmUuc3RhcnRTaW11bGF0aW9uKHBjdCk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIG9uUmV0cnlTZWN0b3I6ICgpID0+IHtcbiAgICAgIG1hcFNjZW5lLnNldE1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgIG1hcFNjZW5lLmNsZWFyU2ltdWxhdGlvblZpc3VhbHMoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25OZXh0U2VjdG9yOiAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0SWQgPSBNYXRoLm1pbihTRUNUT1JTLmxlbmd0aCwgY3VycmVudFNlY3RvcklkICsgMSk7XG4gICAgICBjdXJyZW50U2VjdG9ySWQgPSBuZXh0SWQ7XG4gICAgICBjb25zdCBzZWMgPSBTRUNUT1JTLmZpbmQoKHMpID0+IHMuaWQgPT09IG5leHRJZCkgPz8gU0VDVE9SU1swXTtcbiAgICAgIG1hcFNjZW5lLnNldE1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgIG1hcFNjZW5lLmxvYWRTZWN0b3Ioc2VjLmlkKTtcbiAgICAgIGh1ZD8uc2V0U2VjdG9yKHNlYyk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBodWRDdHJsID0gaHVkO1xuICBpZiAoc2NlbmVSZWFkeSkge1xuICAgIGh1ZEN0cmwuc2V0UmVhZHkoKTtcbiAgfVxuXG4gIGJ1cy5vbignc2ltOmNvbXBsZXRlJywgKHJlczogU2ltQ29tcGxldGVQYXlsb2FkKSA9PiB7XG4gICAgaWYgKHJlcy5zdWNjZXNzKSB7XG4gICAgICBjb25zdCBwcmV2ID0gc2F2ZS5zZWN0b3JzW3Jlcy5zZWN0b3JJZF07XG4gICAgICBjb25zdCBiZXN0RXJyID1cbiAgICAgICAgcHJldj8uYmVzdEVycm9yUGN0ICE9IG51bGxcbiAgICAgICAgICA/IE1hdGgubWluKHByZXYuYmVzdEVycm9yUGN0LCByZXMuZXJyb3JQY3QpXG4gICAgICAgICAgOiByZXMuZXJyb3JQY3Q7XG4gICAgICBjb25zdCBiZXN0U3RhcnMgPSBNYXRoLm1heChwcmV2Py5zdGFycyA/PyAwLCByZXMuc3RhcnMpO1xuICAgICAgY29uc3QgZmlyc3RDbGVhciA9ICFwcmV2Py5jbGVhcmVkO1xuXG4gICAgICBzYXZlLnNlY3RvcnNbcmVzLnNlY3RvcklkXSA9IHtcbiAgICAgICAgY2xlYXJlZDogdHJ1ZSxcbiAgICAgICAgc3RhcnM6IGJlc3RTdGFycyxcbiAgICAgICAgYmVzdEVycm9yUGN0OiBNYXRoLnJvdW5kKGJlc3RFcnIgKiAxMDApIC8gMTAwLFxuICAgICAgfTtcbiAgICAgIGlmIChyZXMuc2VjdG9ySWQgPj0gc2F2ZS51bmxvY2tlZFNlY3RvciAmJiByZXMuc2VjdG9ySWQgPCBTRUNUT1JTLmxlbmd0aCkge1xuICAgICAgICBzYXZlLnVubG9ja2VkU2VjdG9yID0gcmVzLnNlY3RvcklkICsgMTtcbiAgICAgIH1cbiAgICAgIGlmIChmaXJzdENsZWFyKSB7XG4gICAgICAgIHNhdmUudG90YWxTY29yZSArPSByZXMuc2NvcmVBd2FyZGVkO1xuICAgICAgfSBlbHNlIGlmIChyZXMuc3RhcnMgPiAocHJldj8uc3RhcnMgPz8gMCkpIHtcbiAgICAgICAgc2F2ZS50b3RhbFNjb3JlICs9IChyZXMuc3RhcnMgLSAocHJldj8uc3RhcnMgPz8gMCkpICogMjUwO1xuICAgICAgfVxuXG4gICAgICBodWRDdHJsLnVwZGF0ZVNhdmUoc2F2ZSk7XG4gICAgICB2b2lkIHBlcnNpc3RTYXZlKHNhdmUpO1xuICAgIH1cbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfSk7XG5cbiAgYmluZEF1dG9TYXZlKCgpID0+IHNhdmUpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBmdW5jdGlvbiBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VjID0gbWFwU2NlbmUuZ2V0U2VjdG9yKCk7XG4gICAgY29uc3QgdGVsID0gbWFwU2NlbmUuZ2V0VGVsZW1ldHJ5KCk7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHNjcmVlblN0YXRlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1vZGUgPSB0ZWwubW9kZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHNhdmUudG90YWxTY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zZWN0b3JJZCA9IHNlYy5pZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS51bmxvY2tlZFNlY3RvciA9IHNhdmUudW5sb2NrZWRTZWN0b3I7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucHJlZGljdGVkUGN0ID0gaHVkQ3RybC5nZXRQcmVkaWN0aW9uKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuZXhhY3RQY3QgPSBNYXRoLnJvdW5kKHNlYy5leGFjdFBjdCAqIDEwKSAvIDEwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxhbmRlZCA9IHRlbC5sYW5kZWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuaGl0cyA9IHRlbC5oaXRzO1xuICB9XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogc2NyZWVuU3RhdGUsXG4gICAgICBtb2RlOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IHNhdmUudG90YWxTY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc2VjdG9ySWQ6IGN1cnJlbnRTZWN0b3JJZCxcbiAgICAgIHVubG9ja2VkU2VjdG9yOiBzYXZlLnVubG9ja2VkU2VjdG9yLFxuICAgICAgcHJlZGljdGVkUGN0OiA1MCxcbiAgICAgIGV4YWN0UGN0OiBNYXRoLnJvdW5kKFNFQ1RPUlNbMF0uZXhhY3RQY3QgKiAxMCkgLyAxMCxcbiAgICAgIGxhbmRlZDogMCxcbiAgICAgIGhpdHM6IDAsXG4gICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgaWYgKHBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDE2KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBtYXBTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ01hcnNNYXBTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgcGF1c2VkID0gZmFsc2U7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnTWFyc01hcFNjZW5lJyk7XG4gICAgfSxcbiAgICBzZWxlY3RTZWN0b3IoaWQ6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDEsIE1hdGgubWluKFNFQ1RPUlMubGVuZ3RoLCBpZCkpO1xuICAgICAgY3VycmVudFNlY3RvcklkID0gY2xhbXBlZDtcbiAgICAgIGNvbnN0IHNlYyA9IFNFQ1RPUlMuZmluZCgocykgPT4gcy5pZCA9PT0gY2xhbXBlZCkgPz8gU0VDVE9SU1swXTtcbiAgICAgIG1hcFNjZW5lLnNldE1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgIG1hcFNjZW5lLmxvYWRTZWN0b3Ioc2VjLmlkKTtcbiAgICAgIGh1ZEN0cmwuc2V0U2VjdG9yKHNlYyk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIHNldFByZWRpY3Rpb24ocGN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGh1ZEN0cmwuc2V0UHJlZGljdGlvbihwY3QsIHRydWUpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBsYXVuY2hEcm9wcygpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHBjdCA9IGh1ZEN0cmwuZ2V0UHJlZGljdGlvbigpO1xuICAgICAgaHVkQ3RybC5zZXRTaW11bGF0aW5nKHRydWUpO1xuICAgICAgbWFwU2NlbmUuc3RhcnRTaW11bGF0aW9uKHBjdCk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjcmF0ZXJfZHJvcF9vZGRzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMjgsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9tYXJzX2FtYmllbnRfYmdtLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGxhdW5jaDogJ2Fzc2V0cy9hdWRpby9zZnhfbGF1bmNoLndhdicsXG4gICAgICBoaXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2Ryb3BfaGl0LndhdicsXG4gICAgICBtaXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9kcm9wX21pc3Mud2F2JyxcbiAgICAgIHN1Y2Nlc3M6ICdhc3NldHMvYXVkaW8vc2Z4X3N1Y2Nlc3Mud2F2JyxcbiAgICAgIGZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhaWwud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCkudGhlbigoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA0LCBtaW5HYXBNczogMzUgfSk7XG4gIH1cblxuICBwbGF5TGF1bmNoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2xhdW5jaCcsIHsgdm9sdW1lOiAwLjc1LCBtaW5HYXBNczogMTIwIH0pO1xuICB9XG5cbiAgcGxheURyb3BIaXQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnaGl0Jywge1xuICAgICAgdm9sdW1lOiAwLjI0LFxuICAgICAgcmF0ZTogMC45NixcbiAgICAgIGppdHRlcjogMC4xMixcbiAgICAgIG1pbkdhcE1zOiA1MixcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlEcm9wTWlzcygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdtaXNzJywge1xuICAgICAgdm9sdW1lOiAwLjE2LFxuICAgICAgcmF0ZTogMC45NSxcbiAgICAgIGppdHRlcjogMC4xLFxuICAgICAgbWluR2FwTXM6IDY1LFxuICAgIH0pO1xuICB9XG5cbiAgcGxheVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3VjY2VzcycsIHsgdm9sdW1lOiAwLjg1LCBtaW5HYXBNczogMjAwIH0pO1xuICB9XG5cbiAgcGxheUZhaWwoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZmFpbCcsIHsgdm9sdW1lOiAwLjcsIG1pbkdhcE1zOiAyMDAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBpc1BvaW50U2FmZSwgc2FtcGxlVW5pZm9ybUluU2hhcGUsIFNFQ1RPUlMgfSBmcm9tICcuLi9zZWN0b3JzJztcbmltcG9ydCB0eXBlIHtcbiAgRGltZW5zaW9uQ2FsbG91dCxcbiAgR2VvU2hhcGUsXG4gIFNjcmVlbk1vZGUsXG4gIFNlY3RvckRlZixcbiAgU2ltQ29tcGxldGVQYXlsb2FkLFxuICBTaW1MaXZlVXBkYXRlLFxuICBWZWMyLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFRPVEFMX0RST1BTID0gNTAwO1xuY29uc3QgU1BBV05fRFVSQVRJT04gPSAyLjQ1OyAvLyBzZWNvbmRzIG92ZXIgd2hpY2ggNTAwIGRyb3BzIHJlbGVhc2VcbmNvbnN0IEZMSUdIVF9EVVJBVElPTiA9IDAuNTg7IC8vIHNlY29uZHMgZWFjaCBwYXJhY2h1dGUgZHJpZnRzIGJlZm9yZSB0b3VjaGRvd25cblxuaW50ZXJmYWNlIFNjaGVkdWxlZERyb3Age1xuICB0YXJnZXRLbTogVmVjMjtcbiAgdGFyZ2V0UHg6IFZlYzI7XG4gIGlzSGl0OiBib29sZWFuO1xuICBzcGF3blRpbWU6IG51bWJlcjtcbiAgc3dheVBoYXNlOiBudW1iZXI7XG4gIHN3YXlBbXA6IG51bWJlcjtcbiAgc3Bhd25lZDogYm9vbGVhbjtcbiAgbGFuZGVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQWN0aXZlUGFyYWNodXRlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGRyb3A6IFNjaGVkdWxlZERyb3A7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgZWxhcHNlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVG91Y2hkb3duUmlwcGxlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN1Y2Nlc3NSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGluZVdpZHRoOiBudW1iZXI7XG4gIGRlbGF5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya2xlUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEZW1vQ2h1dGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBNYXJzTWFwU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJ1cyE6IEV2ZW50RW1pdHRlcjtcbiAgcHJpdmF0ZSBzZWN0b3I6IFNlY3RvckRlZiA9IFNFQ1RPUlNbMF07XG4gIHByaXZhdGUgbW9kZTogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcHJlZGljdGVkUGN0ID0gNTA7XG5cbiAgLy8gTWFwIHRyYW5zZm9ybSAoa20gLT4gc2NyZWVuIHB4KVxuICBwcml2YXRlIG1hcENlbnRlclggPSA0ODA7XG4gIHByaXZhdGUgbWFwQ2VudGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSBweFBlckttID0gMjI7XG4gIHByaXZhdGUgbWFwUmVjdCA9IHsgeDogMjAsIHk6IDcwLCB3OiA4MDAsIGg6IDYwMCB9O1xuXG4gIC8vIERpc3BsYXkgbGF5ZXJzXG4gIHByaXZhdGUgdGVycmFpblRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBncmlkR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgem9uZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRvdHNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhbGxvdXRHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgd2luZEJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByb3ZlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBQYXJhY2h1dGUgcG9vbCAmIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBjaHV0ZVBvb2w6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQ2h1dGVzOiBBY3RpdmVQYXJhY2h1dGVbXSA9IFtdO1xuICBwcml2YXRlIHNjaGVkdWxlZERyb3BzOiBTY2hlZHVsZWREcm9wW10gPSBbXTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsYW5kZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgaGl0Q291bnQgPSAwO1xuICBwcml2YXRlIGxhc3RIdWRFbWl0TGFuZGVkID0gLTE7XG5cbiAgLy8gVmlzdWFsIGVmZmVjdHNcbiAgcHJpdmF0ZSByaXBwbGVzOiBUb3VjaGRvd25SaXBwbGVbXSA9IFtdO1xuICBwcml2YXRlIHN1Y2Nlc3NSaW5nczogU3VjY2Vzc1JpbmdbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVzOiBTcGFya2xlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGRlbW9DaHV0ZXM6IERlbW9DaHV0ZVtdID0gW107XG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFyc01hcFNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YTogeyBidXM/OiBFdmVudEVtaXR0ZXI7IHNlY3RvcklkPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uYnVzKSB7XG4gICAgICB0aGlzLmJ1cyA9IGRhdGEuYnVzO1xuICAgIH1cbiAgICBjb25zdCBmb3VuZCA9IFNFQ1RPUlMuZmluZCgocykgPT4gcy5pZCA9PT0gKGRhdGE/LnNlY3RvcklkID8/IDEpKTtcbiAgICB0aGlzLnNlY3RvciA9IGZvdW5kID8/IFNFQ1RPUlNbMF07XG4gICAgdGhpcy5tb2RlID0gJ3RpdGxlJztcbiAgICB0aGlzLnByZWRpY3RlZFBjdCA9IHRoaXMuc2VjdG9yLmRlZmF1bHRHdWVzc1BjdDtcbiAgICB0aGlzLmFjdGl2ZUNodXRlcyA9IFtdO1xuICAgIHRoaXMuc2NoZWR1bGVkRHJvcHMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLnN1Y2Nlc3NSaW5ncyA9IFtdO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLmRlbW9DaHV0ZXMgPSBbXTtcbiAgICB0aGlzLmNodXRlUG9vbCA9IFtdO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5sYW5kZWRDb3VudCA9IDA7XG4gICAgdGhpcy5oaXRDb3VudCA9IDA7XG4gICAgdGhpcy5sYXN0SHVkRW1pdExhbmRlZCA9IC0xO1xuICAgIHRoaXMucHVsc2VUaW1lID0gMDtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnbWFyc190ZXJyYWluJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnbWFyc190ZXJyYWluJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tYXJzX3RlcnJhaW4ucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BhcmFjaHV0ZV9wcm9iZScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BhcmFjaHV0ZV9wcm9iZScsICdhc3NldHMvc3ByaXRlcy9wYXJhY2h1dGVfcHJvYmUucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2xhbmRlcl9yb3ZlcicpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhbmRlcl9yb3ZlcicsICdhc3NldHMvc3ByaXRlcy9sYW5kZXJfcm92ZXIucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMudGVycmFpblRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgdywgaCwgJ21hcnNfdGVycmFpbicpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMCk7XG4gICAgLy8gU3VidGxlIGRhcmstcnVzdCB0aW50IHNvIGJyaWdodCBncmVlbi9hbWJlciB0ZWxlbWV0cnkgcG9wcyBjcmlzcGx5XG4gICAgdGhpcy50ZXJyYWluVGlsZS5zZXRUaW50KDB4ZDhhODk0KTtcblxuICAgIHRoaXMuZ3JpZEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnpvbmVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5kb3RzR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5jYWxsb3V0R3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMud2luZEJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDExKTtcblxuICAgIC8vIFByZS1hbGxvY2F0ZSBwYXJhY2h1dGUgc3ByaXRlIHBvb2wgKHJldXNlZCBhY3Jvc3MgYWxsIDUwMCBkcm9wcylcbiAgICB0aGlzLmNodXRlUG9vbCA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTEwOyBpKyspIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgtMjAwLCAtMjAwLCAncGFyYWNodXRlX3Byb2JlJylcbiAgICAgICAgLnNldERlcHRoKDgpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuY2h1dGVQb29sLnB1c2goaW1nKTtcbiAgICB9XG5cbiAgICAvLyBIZXJvIHJvdmVyIHNwcml0ZSAoYXBwZWFycyBvbiBzZWN0b3IgY2xlYXIpXG4gICAgdGhpcy5yb3ZlclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTIwMCwgLTIwMCwgJ2xhbmRlcl9yb3ZlcicpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBBbWJpZW50IHRpdGxlLXNjcmVlbiBkcmlmdGluZyBwYXJhY2h1dGVzXG4gICAgdGhpcy5pbml0RGVtb0NodXRlcygpO1xuICAgIHRoaXMuYnVpbGRXaW5kQmFkZ2UoKTtcblxuICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgIHRoaXMucmVkcmF3U2VjdG9yKCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gICAgICB0aGlzLnJlZHJhd1NlY3RvcigpO1xuICAgICAgdGhpcy5yZXByb2plY3RMYW5kZWREb3RzKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cz8uZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdERlbW9DaHV0ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5kZW1vQ2h1dGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShcbiAgICAgICAgICBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS53aWR0aCxcbiAgICAgICAgICBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS5oZWlnaHQsXG4gICAgICAgICAgJ3BhcmFjaHV0ZV9wcm9iZScsXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDcpXG4gICAgICAgIC5zZXRTY2FsZSgwLjExICsgTWF0aC5yYW5kb20oKSAqIDAuMDQpXG4gICAgICAgIC5zZXRBbHBoYSgwLjcyKTtcbiAgICAgIHRoaXMuZGVtb0NodXRlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB4OiBzcHJpdGUueCxcbiAgICAgICAgeTogc3ByaXRlLnksXG4gICAgICAgIHZ4OiAxNiArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgdnk6IDIyICsgTWF0aC5yYW5kb20oKSAqIDE2LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdpbmRCYWRnZSgpOiB2b2lkIHtcbiAgICB0aGlzLndpbmRCYWRnZS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDBjMTIxYiwgMC44NCk7XG4gICAgYmcubGluZVN0eWxlKDEsIDB4ZmY5ZTQ0LCAwLjQ1KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoMCwgMCwgMTQ4LCAyOCwgNik7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgMTQ4LCAyOCwgNik7XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTAsIDYsICdXSU5EIFNFIDEyIG0vcyBcdTIxOTgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMmE2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0UmVzb2x1dGlvbigyKTtcblxuICAgIHRoaXMud2luZEJhZGdlLmFkZChbYmcsIHR4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGlmICh0aGlzLnRlcnJhaW5UaWxlKSB7XG4gICAgICB0aGlzLnRlcnJhaW5UaWxlLnNldFNpemUodywgaCk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHcgPCA2ODA7XG4gICAgY29uc3QgdG9wUGFkID0gdyA8IDY4MCA/IDU4IDogNjY7XG4gICAgY29uc3Qgc2lkZURvY2tXID0gaXNQb3J0cmFpdCA/IDAgOiB3ID49IDk4MCA/IDMzNiA6IDI5MjtcbiAgICBjb25zdCBib3R0b21Eb2NrSCA9IGlzUG9ydHJhaXQgPyAyMzYgOiAxNjtcblxuICAgIGNvbnN0IGxlZnRQYWQgPSAxODtcbiAgICBjb25zdCByaWdodFBhZCA9IHNpZGVEb2NrVyArIDE4O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjIwLCB3IC0gbGVmdFBhZCAtIHJpZ2h0UGFkKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGggLSB0b3BQYWQgLSBib3R0b21Eb2NrSCk7XG5cbiAgICB0aGlzLm1hcFJlY3QgPSB7IHg6IGxlZnRQYWQsIHk6IHRvcFBhZCwgdzogYXZhaWxXLCBoOiBhdmFpbEggfTtcbiAgICB0aGlzLm1hcENlbnRlclggPSBsZWZ0UGFkICsgYXZhaWxXICogMC41O1xuICAgIHRoaXMubWFwQ2VudGVyWSA9IHRvcFBhZCArIGF2YWlsSCAqIDAuNTtcblxuICAgIGNvbnN0IHBhZEZhY3RvciA9IDAuODY7XG4gICAgY29uc3Qgc2NhbGVYID0gKGF2YWlsVyAqIHBhZEZhY3RvcikgLyAodGhpcy5zZWN0b3IuZXh0ZW50SGFsZlcgKiAyKTtcbiAgICBjb25zdCBzY2FsZVkgPSAoYXZhaWxIICogcGFkRmFjdG9yKSAvICh0aGlzLnNlY3Rvci5leHRlbnRIYWxmSCAqIDIpO1xuICAgIHRoaXMucHhQZXJLbSA9IE1hdGgubWF4KDYsIE1hdGgubWluKHNjYWxlWCwgc2NhbGVZKSk7XG5cbiAgICBpZiAodGhpcy53aW5kQmFkZ2UpIHtcbiAgICAgIHRoaXMud2luZEJhZGdlLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLm1hcFJlY3QueCArIDgsXG4gICAgICAgIHRoaXMubWFwUmVjdC55ICsgdGhpcy5tYXBSZWN0LmggLSAzNCxcbiAgICAgICk7XG4gICAgICB0aGlzLndpbmRCYWRnZS5zZXRWaXNpYmxlKHRoaXMubW9kZSAhPT0gJ3RpdGxlJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBrbVRvUHgocDogVmVjMik6IFZlYzIge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLm1hcENlbnRlclggKyBwLnggKiB0aGlzLnB4UGVyS20sXG4gICAgICB5OiB0aGlzLm1hcENlbnRlclkgKyBwLnkgKiB0aGlzLnB4UGVyS20sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RlKG5leHRNb2RlOiBTY3JlZW5Nb2RlKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbmV4dE1vZGU7XG4gICAgY29uc3Qgc2hvd0RlbW8gPSBuZXh0TW9kZSA9PT0gJ3RpdGxlJztcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kZW1vQ2h1dGVzKSB7XG4gICAgICBkLnNwcml0ZS5zZXRWaXNpYmxlKHNob3dEZW1vKTtcbiAgICB9XG4gICAgaWYgKHRoaXMud2luZEJhZGdlKSB7XG4gICAgICB0aGlzLndpbmRCYWRnZS5zZXRWaXNpYmxlKCFzaG93RGVtbyk7XG4gICAgfVxuICAgIGlmIChuZXh0TW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmNsZWFyU2ltdWxhdGlvblZpc3VhbHMoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbG9hZFNlY3RvcihzZWN0b3JJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZm91bmQgPSBTRUNUT1JTLmZpbmQoKHMpID0+IHMuaWQgPT09IHNlY3RvcklkKTtcbiAgICBpZiAoIWZvdW5kKSByZXR1cm47XG4gICAgdGhpcy5zZWN0b3IgPSBmb3VuZDtcbiAgICB0aGlzLnByZWRpY3RlZFBjdCA9IGZvdW5kLmRlZmF1bHRHdWVzc1BjdDtcbiAgICB0aGlzLmNsZWFyU2ltdWxhdGlvblZpc3VhbHMoKTtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICB0aGlzLnJlZHJhd1NlY3RvcigpO1xuICB9XG5cbiAgcHVibGljIHNldFByZWRpY3Rpb24ocGN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnByZWRpY3RlZFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcGN0KSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VjdG9yKCk6IFNlY3RvckRlZiB7XG4gICAgcmV0dXJuIHRoaXMuc2VjdG9yO1xuICB9XG5cbiAgcHVibGljIGdldFRlbGVtZXRyeSgpOiB7IGxhbmRlZDogbnVtYmVyOyBoaXRzOiBudW1iZXI7IG1vZGU6IFNjcmVlbk1vZGUgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGxhbmRlZDogdGhpcy5sYW5kZWRDb3VudCxcbiAgICAgIGhpdHM6IHRoaXMuaGl0Q291bnQsXG4gICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhclNpbXVsYXRpb25WaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuc2NoZWR1bGVkRHJvcHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5hY3RpdmVDaHV0ZXMpIHtcbiAgICAgIGMuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZUNodXRlcyA9IFtdO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuc3VjY2Vzc1JpbmdzID0gW107XG4gICAgdGhpcy5zcGFya2xlcyA9IFtdO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5sYW5kZWRDb3VudCA9IDA7XG4gICAgdGhpcy5oaXRDb3VudCA9IDA7XG4gICAgdGhpcy5sYXN0SHVkRW1pdExhbmRlZCA9IC0xO1xuICAgIGlmICh0aGlzLmRvdHNHcmFwaGljcykgdGhpcy5kb3RzR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5meEdyYXBoaWNzKSB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5yb3ZlclNwcml0ZSkgdGhpcy5yb3ZlclNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNpbXVsYXRpb24ocHJlZGljdGVkUGN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnByZWRpY3RlZFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcHJlZGljdGVkUGN0KSk7XG4gICAgdGhpcy5jbGVhclNpbXVsYXRpb25WaXN1YWxzKCk7XG4gICAgdGhpcy5tb2RlID0gJ3NpbXVsYXRpbmcnO1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlbW9DaHV0ZXMpIGQuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGlmICh0aGlzLndpbmRCYWRnZSkgdGhpcy53aW5kQmFkZ2Uuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIC8vIFByZS1zYW1wbGUgNTAwIHVuaWZvcm1seSBkaXN0cmlidXRlZCBkcm9wIGNvb3JkaW5hdGVzIGluc2lkZSB0aGUgYm91bmRpbmcgc2hhcGVcbiAgICB0aGlzLnNjaGVkdWxlZERyb3BzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBUT1RBTF9EUk9QUzsgaSsrKSB7XG4gICAgICBjb25zdCB0YXJnZXRLbSA9IHNhbXBsZVVuaWZvcm1JblNoYXBlKHRoaXMuc2VjdG9yLmJvdW5kaW5nLCBNYXRoLnJhbmRvbSk7XG4gICAgICBjb25zdCB0YXJnZXRQeCA9IHRoaXMua21Ub1B4KHRhcmdldEttKTtcbiAgICAgIGNvbnN0IGlzSGl0ID0gaXNQb2ludFNhZmUodGFyZ2V0S20sIHRoaXMuc2VjdG9yKTtcbiAgICAgIC8vIFNsaWdodCBqaXR0ZXJlZCB3YXZlIHJlbGVhc2Ugb3ZlciBTUEFXTl9EVVJBVElPTlxuICAgICAgY29uc3Qgc3Bhd25UaW1lID1cbiAgICAgICAgKGkgLyBUT1RBTF9EUk9QUykgKiBTUEFXTl9EVVJBVElPTiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDQ7XG4gICAgICB0aGlzLnNjaGVkdWxlZERyb3BzLnB1c2goe1xuICAgICAgICB0YXJnZXRLbSxcbiAgICAgICAgdGFyZ2V0UHgsXG4gICAgICAgIGlzSGl0LFxuICAgICAgICBzcGF3blRpbWU6IE1hdGgubWF4KDAsIHNwYXduVGltZSksXG4gICAgICAgIHN3YXlQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzd2F5QW1wOiAzICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIHNwYXduZWQ6IGZhbHNlLFxuICAgICAgICBsYW5kZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZ2FtZUF1ZGlvLnBsYXlMYXVuY2goKTtcbiAgICB0aGlzLmJ1cz8uZW1pdCgnc2ltOmxpdmUnLCB7XG4gICAgICBsYW5kZWQ6IDAsXG4gICAgICB0b3RhbDogVE9UQUxfRFJPUFMsXG4gICAgICBoaXRzOiAwLFxuICAgICAgZW1waXJpY2FsUGN0OiAwLFxuICAgIH0gc2F0aXNmaWVzIFNpbUxpdmVVcGRhdGUpO1xuICB9XG5cbiAgLyoqIFN0ZXAgc2ltdWxhdGlvbiBkZXRlcm1pbmlzdGljYWxseSAoYWxzbyB1c2VkIGJ5IHdpbmRvdy5nYW1lLnNpbSkgKi9cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVtb0NodXRlcykge1xuICAgICAgICBkLnBoYXNlICs9IGR0ICogMS44O1xuICAgICAgICBkLnggKz0gKGQudnggKyBNYXRoLnNpbihkLnBoYXNlKSAqIDgpICogZHQ7XG4gICAgICAgIGQueSArPSBkLnZ5ICogZHQ7XG4gICAgICAgIGlmIChkLnggPiB3ICsgNDApIGQueCA9IC00MDtcbiAgICAgICAgaWYgKGQueSA+IGggKyA0MCkge1xuICAgICAgICAgIGQueSA9IC00MDtcbiAgICAgICAgICBkLnggPSBNYXRoLnJhbmRvbSgpICogdztcbiAgICAgICAgfVxuICAgICAgICBkLnNwcml0ZS5zZXRQb3NpdGlvbihkLngsIGQueSk7XG4gICAgICAgIGQuc3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKGQucGhhc2UpICogMC4xNCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFjdGl2ZSBzaW11bGF0aW9uIGRyb3BzXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NpbXVsYXRpbmcnKSB7XG4gICAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAgIC8vIFNwYXduIHNjaGVkdWxlZCBkcm9wcyB3aG9zZSBzcGF3blRpbWUgaGFzIGVsYXBzZWRcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zY2hlZHVsZWREcm9wcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBkcm9wID0gdGhpcy5zY2hlZHVsZWREcm9wc1tpXTtcbiAgICAgICAgaWYgKCFkcm9wLnNwYXduZWQgJiYgdGhpcy5zaW1UaW1lID49IGRyb3Auc3Bhd25UaW1lKSB7XG4gICAgICAgICAgZHJvcC5zcGF3bmVkID0gdHJ1ZTtcbiAgICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFjcXVpcmVDaHV0ZSgpO1xuICAgICAgICAgIGlmIChzcHJpdGUpIHtcbiAgICAgICAgICAgIGNvbnN0IHN0YXJ0WCA9IGRyb3AudGFyZ2V0UHgueCAtIDI4IC0gTWF0aC5yYW5kb20oKSAqIDE2O1xuICAgICAgICAgICAgY29uc3Qgc3RhcnRZID0gZHJvcC50YXJnZXRQeC55IC0gMzYgLSBNYXRoLnJhbmRvbSgpICogMTg7XG4gICAgICAgICAgICBzcHJpdGVcbiAgICAgICAgICAgICAgLnNldFBvc2l0aW9uKHN0YXJ0WCwgc3RhcnRZKVxuICAgICAgICAgICAgICAuc2V0U2NhbGUoMC4xMTUpXG4gICAgICAgICAgICAgIC5zZXRBbHBoYSgwLjk1KVxuICAgICAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgICAgIHRoaXMuYWN0aXZlQ2h1dGVzLnB1c2goe1xuICAgICAgICAgICAgICBzcHJpdGUsXG4gICAgICAgICAgICAgIGRyb3AsXG4gICAgICAgICAgICAgIHN0YXJ0WCxcbiAgICAgICAgICAgICAgc3RhcnRZLFxuICAgICAgICAgICAgICBlbGFwc2VkOiAwLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIFBvb2wgbW9tZW50YXJpbHkgZnVsbCAoZS5nLiBodWdlIGR0IGluIHNpbSgpKTogbGFuZCBpbW1lZGlhdGVseVxuICAgICAgICAgICAgdGhpcy5vbkRyb3BMYW5kZWQoZHJvcCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEFkdmFuY2UgZHJpZnRpbmcgcGFyYWNodXRlc1xuICAgICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlQ2h1dGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IGMgPSB0aGlzLmFjdGl2ZUNodXRlc1tpXTtcbiAgICAgICAgYy5lbGFwc2VkICs9IGR0O1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgYy5lbGFwc2VkIC8gRkxJR0hUX0RVUkFUSU9OKTtcbiAgICAgICAgLy8gU21vb3RoIGVhc2Utb3V0IGRlc2NlbnRcbiAgICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMik7XG4gICAgICAgIGNvbnN0IHN3YXkgPVxuICAgICAgICAgIE1hdGguc2luKGMuZHJvcC5zd2F5UGhhc2UgKyB0ICogTWF0aC5QSSAqIDIuNSkgKlxuICAgICAgICAgIGMuZHJvcC5zd2F5QW1wICpcbiAgICAgICAgICAoMSAtIHQpO1xuICAgICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKGMuc3RhcnRYLCBjLmRyb3AudGFyZ2V0UHgueCwgZWFzZSkgKyBzd2F5O1xuICAgICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguTGluZWFyKGMuc3RhcnRZLCBjLmRyb3AudGFyZ2V0UHgueSwgZWFzZSk7XG4gICAgICAgIGNvbnN0IHNjYWxlID0gUGhhc2VyLk1hdGguTGluZWFyKDAuMTE1LCAwLjA1NSwgZWFzZSk7XG5cbiAgICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgICAgIGMuc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgICAgYy5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4oYy5kcm9wLnN3YXlQaGFzZSArIHQgKiA2KSAqIDAuMTgpO1xuICAgICAgICBjLnNwcml0ZS5zZXRBbHBoYSh0ID4gMC44NSA/IDEgLSAodCAtIDAuODUpICogMyA6IDAuOTYpO1xuXG4gICAgICAgIGlmICh0ID49IDEpIHtcbiAgICAgICAgICBjLnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUNodXRlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgdGhpcy5vbkRyb3BMYW5kZWQoYy5kcm9wKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBFbWl0IGxpdmUgSFVEIHVwZGF0ZVxuICAgICAgaWYgKHRoaXMubGFuZGVkQ291bnQgIT09IHRoaXMubGFzdEh1ZEVtaXRMYW5kZWQpIHtcbiAgICAgICAgdGhpcy5sYXN0SHVkRW1pdExhbmRlZCA9IHRoaXMubGFuZGVkQ291bnQ7XG4gICAgICAgIGNvbnN0IGVtcGlyaWNhbFBjdCA9XG4gICAgICAgICAgdGhpcy5sYW5kZWRDb3VudCA+IDAgPyAodGhpcy5oaXRDb3VudCAvIHRoaXMubGFuZGVkQ291bnQpICogMTAwIDogMDtcbiAgICAgICAgdGhpcy5idXM/LmVtaXQoJ3NpbTpsaXZlJywge1xuICAgICAgICAgIGxhbmRlZDogdGhpcy5sYW5kZWRDb3VudCxcbiAgICAgICAgICB0b3RhbDogVE9UQUxfRFJPUFMsXG4gICAgICAgICAgaGl0czogdGhpcy5oaXRDb3VudCxcbiAgICAgICAgICBlbXBpcmljYWxQY3QsXG4gICAgICAgIH0gc2F0aXNmaWVzIFNpbUxpdmVVcGRhdGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBjb21wbGV0aW9uXG4gICAgICBpZiAodGhpcy5sYW5kZWRDb3VudCA+PSBUT1RBTF9EUk9QUykge1xuICAgICAgICB0aGlzLmZpbmlzaFNpbXVsYXRpb24oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgRlggKHJpcHBsZXMsIHN1Y2Nlc3MgY29uZmlybWF0aW9uIHJpbmdzLCBzcGFya2xlcylcbiAgICB0aGlzLnVwZGF0ZUVmZmVjdHMoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhY3F1aXJlQ2h1dGUoKTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNodXRlUG9vbC5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKCF0aGlzLmNodXRlUG9vbFtpXS52aXNpYmxlKSB7XG4gICAgICAgIHJldHVybiB0aGlzLmNodXRlUG9vbFtpXTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIG9uRHJvcExhbmRlZChkcm9wOiBTY2hlZHVsZWREcm9wKTogdm9pZCB7XG4gICAgaWYgKGRyb3AubGFuZGVkKSByZXR1cm47XG4gICAgZHJvcC5sYW5kZWQgPSB0cnVlO1xuICAgIHRoaXMubGFuZGVkQ291bnQrKztcbiAgICBpZiAoZHJvcC5pc0hpdCkge1xuICAgICAgdGhpcy5oaXRDb3VudCsrO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlEcm9wSGl0KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5RHJvcE1pc3MoKTtcbiAgICB9XG5cbiAgICAvLyBQYWludCBwZXJzaXN0ZW50IGxhbmRpbmcgZG90XG4gICAgY29uc3QgciA9IE1hdGgubWF4KDIuMSwgTWF0aC5taW4oMy40LCB0aGlzLnB4UGVyS20gKiAwLjExKSk7XG4gICAgaWYgKGRyb3AuaXNIaXQpIHtcbiAgICAgIHRoaXMuZG90c0dyYXBoaWNzLmZpbGxTdHlsZSgweDEwYjk4MSwgMC45Mik7XG4gICAgICB0aGlzLmRvdHNHcmFwaGljcy5maWxsQ2lyY2xlKGRyb3AudGFyZ2V0UHgueCwgZHJvcC50YXJnZXRQeC55LCByKTtcbiAgICAgIHRoaXMuZG90c0dyYXBoaWNzLmZpbGxTdHlsZSgweGQxZmFlNSwgMC45NSk7XG4gICAgICB0aGlzLmRvdHNHcmFwaGljcy5maWxsQ2lyY2xlKGRyb3AudGFyZ2V0UHgueCwgZHJvcC50YXJnZXRQeC55LCByICogMC40Mik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZG90c0dyYXBoaWNzLmZpbGxTdHlsZSgweGY5NzMxNiwgMC42Mik7XG4gICAgICB0aGlzLmRvdHNHcmFwaGljcy5maWxsQ2lyY2xlKGRyb3AudGFyZ2V0UHgueCwgZHJvcC50YXJnZXRQeC55LCByICogMC44Mik7XG4gICAgfVxuXG4gICAgLy8gQWRkIGJyaWVmIHRvdWNoZG93biByaXBwbGUgKGNhcCBhY3RpdmUgcmlwcGxlcyBmb3IgcGVyZm9ybWFuY2UpXG4gICAgaWYgKHRoaXMucmlwcGxlcy5sZW5ndGggPCAzNikge1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4OiBkcm9wLnRhcmdldFB4LngsXG4gICAgICAgIHk6IGRyb3AudGFyZ2V0UHgueSxcbiAgICAgICAgcmFkaXVzOiAyLFxuICAgICAgICBtYXhSYWRpdXM6IGRyb3AuaXNIaXQgPyAxNCA6IDksXG4gICAgICAgIGFscGhhOiBkcm9wLmlzSGl0ID8gMC44NSA6IDAuNSxcbiAgICAgICAgY29sb3I6IGRyb3AuaXNIaXQgPyAweDM0ZDM5OSA6IDB4ZmI5MjNjLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTaW11bGF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9ICdyZXN1bHQnO1xuICAgIGNvbnN0IGVtcGlyaWNhbFBjdCA9ICh0aGlzLmhpdENvdW50IC8gVE9UQUxfRFJPUFMpICogMTAwO1xuICAgIGNvbnN0IGV4YWN0UGN0ID0gdGhpcy5zZWN0b3IuZXhhY3RQY3Q7XG4gICAgY29uc3QgZXJyb3JQY3QgPSBNYXRoLmFicyh0aGlzLnByZWRpY3RlZFBjdCAtIGV4YWN0UGN0KTtcbiAgICBjb25zdCBzdWNjZXNzID0gZXJyb3JQY3QgPD0gdGhpcy5zZWN0b3IudG9sZXJhbmNlUGN0O1xuXG4gICAgbGV0IHN0YXJzID0gMDtcbiAgICBsZXQgc2NvcmVBd2FyZGVkID0gMDtcbiAgICBpZiAoc3VjY2Vzcykge1xuICAgICAgaWYgKGVycm9yUGN0IDw9IDAuNikgc3RhcnMgPSAzO1xuICAgICAgZWxzZSBpZiAoZXJyb3JQY3QgPD0gMS42KSBzdGFycyA9IDI7XG4gICAgICBlbHNlIHN0YXJzID0gMTtcbiAgICAgIHNjb3JlQXdhcmRlZCA9IE1hdGgucm91bmQoNTAwICsgc3RhcnMgKiAyNTAgKyBNYXRoLm1heCgwLCAyMDAgLSBlcnJvclBjdCAqIDUwKSk7XG4gICAgICBnYW1lQXVkaW8ucGxheVN1Y2Nlc3MoKTtcbiAgICAgIHRoaXMudHJpZ2dlclN1Y2Nlc3NGbGFyZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnYW1lQXVkaW8ucGxheUZhaWwoKTtcbiAgICB9XG5cbiAgICBjb25zdCBwYXlsb2FkOiBTaW1Db21wbGV0ZVBheWxvYWQgPSB7XG4gICAgICBzZWN0b3JJZDogdGhpcy5zZWN0b3IuaWQsXG4gICAgICBwcmVkaWN0ZWRQY3Q6IHRoaXMucHJlZGljdGVkUGN0LFxuICAgICAgZXhhY3RQY3QsXG4gICAgICBlbXBpcmljYWxQY3QsXG4gICAgICBoaXRzOiB0aGlzLmhpdENvdW50LFxuICAgICAgdG90YWw6IFRPVEFMX0RST1BTLFxuICAgICAgZXJyb3JQY3QsXG4gICAgICB0b2xlcmFuY2VQY3Q6IHRoaXMuc2VjdG9yLnRvbGVyYW5jZVBjdCxcbiAgICAgIHN1Y2Nlc3MsXG4gICAgICBzdGFycyxcbiAgICAgIHNjb3JlQXdhcmRlZCxcbiAgICAgIHVubG9ja2VkTmV4dDogc3VjY2VzcyAmJiB0aGlzLnNlY3Rvci5pZCA8IFNFQ1RPUlMubGVuZ3RoLFxuICAgIH07XG5cbiAgICB0aGlzLmJ1cz8uZW1pdCgnc2ltOmNvbXBsZXRlJywgcGF5bG9hZCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTdWNjZXNzRmxhcmUoKTogdm9pZCB7XG4gICAgLy8gMS4gRXhwYW5kaW5nIGdyZWVuIGNvbmZpcm1hdGlvbiByaW5ncyB3YXNoaW5nIG92ZXIgZWFjaCBzYWZlIHRhcmdldCB6b25lXG4gICAgZm9yIChjb25zdCB0YXJnZXQgb2YgdGhpcy5zZWN0b3IudGFyZ2V0cykge1xuICAgICAgbGV0IGNlbnRlckttOiBWZWMyO1xuICAgICAgbGV0IGJhc2VSOiBudW1iZXI7XG4gICAgICBpZiAodGFyZ2V0LmtpbmQgPT09ICdjaXJjbGUnKSB7XG4gICAgICAgIGNlbnRlckttID0geyB4OiB0YXJnZXQuY3gsIHk6IHRhcmdldC5jeSB9O1xuICAgICAgICBiYXNlUiA9IHRhcmdldC5yYWRpdXMgKiB0aGlzLnB4UGVyS207XG4gICAgICB9IGVsc2UgaWYgKHRhcmdldC5raW5kID09PSAncmVjdCcpIHtcbiAgICAgICAgY2VudGVyS20gPSB7IHg6IHRhcmdldC5jeCwgeTogdGFyZ2V0LmN5IH07XG4gICAgICAgIGJhc2VSID0gTWF0aC5oeXBvdCh0YXJnZXQud2lkdGgsIHRhcmdldC5oZWlnaHQpICogMC40NSAqIHRoaXMucHhQZXJLbTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNlbnRlckttID0ge1xuICAgICAgICAgIHg6ICh0YXJnZXQuYS54ICsgdGFyZ2V0LmIueCArIHRhcmdldC5jLngpIC8gMyxcbiAgICAgICAgICB5OiAodGFyZ2V0LmEueSArIHRhcmdldC5iLnkgKyB0YXJnZXQuYy55KSAvIDMsXG4gICAgICAgIH07XG4gICAgICAgIGJhc2VSID0gTWF0aC5tYXgodGFyZ2V0LmJhc2UsIHRhcmdldC5oZWlnaHQpICogMC40OCAqIHRoaXMucHhQZXJLbTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNQeCA9IHRoaXMua21Ub1B4KGNlbnRlckttKTtcblxuICAgICAgZm9yIChsZXQgd2F2ZSA9IDA7IHdhdmUgPCA0OyB3YXZlKyspIHtcbiAgICAgICAgdGhpcy5zdWNjZXNzUmluZ3MucHVzaCh7XG4gICAgICAgICAgeDogY1B4LngsXG4gICAgICAgICAgeTogY1B4LnksXG4gICAgICAgICAgcmFkaXVzOiBiYXNlUiAqIDAuMTUsXG4gICAgICAgICAgbWF4UmFkaXVzOiBiYXNlUiAqICgxLjQ1ICsgd2F2ZSAqIDAuMjUpLFxuICAgICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICAgIGxpbmVXaWR0aDogNC41IC0gd2F2ZSAqIDAuNixcbiAgICAgICAgICBkZWxheTogd2F2ZSAqIDAuMTYsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyAyLiBTcGFya2xlcyB3YXNoaW5nIGFjcm9zcyB0aGUgdGFyZ2V0IHpvbmVcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGgucmFuZG9tKCkgKiBiYXNlUiAqIDAuOTU7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gMjggKyBNYXRoLnJhbmRvbSgpICogODg7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgICAgeDogY1B4LnggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0ICogMC41LFxuICAgICAgICAgIHk6IGNQeC55ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAqIDAuNSxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjg1LFxuICAgICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/IDB4ZmVmMDhhIDogaSAlIDIgPT09IDAgPyAweDZlZTdiNyA6IDB4MzRkMzk5LFxuICAgICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIERlcGxveSBoZXJvIGxhbmRlciByb3ZlciBvbnRvIHNhZmUgdGFyZ2V0IHNwb3RcbiAgICBjb25zdCByb3ZlclBvcyA9IHRoaXMua21Ub1B4KHRoaXMuc2VjdG9yLnJvdmVyTGFuZGluZ0ttKTtcbiAgICBjb25zdCByb3ZlclNjYWxlID0gTWF0aC5tYXgoMC4xNCwgTWF0aC5taW4oMC4yNCwgKHRoaXMucHhQZXJLbSAqIDIuMykgLyAyNTYpKTtcbiAgICB0aGlzLnJvdmVyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24ocm92ZXJQb3MueCwgcm92ZXJQb3MueSlcbiAgICAgIC5zZXRTY2FsZShyb3ZlclNjYWxlICogMi4xKVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnJvdmVyU3ByaXRlLFxuICAgICAgc2NhbGU6IHJvdmVyU2NhbGUsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5meEdyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICAvLyBUb3VjaGRvd24gcmlwcGxlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHJwID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgcnAucmFkaXVzICs9IGR0ICogNDI7XG4gICAgICBycC5hbHBoYSAtPSBkdCAqIDIuNjtcbiAgICAgIGlmIChycC5hbHBoYSA8PSAwIHx8IHJwLnJhZGl1cyA+PSBycC5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDEuNSwgcnAuY29sb3IsIHJwLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5zdHJva2VDaXJjbGUocnAueCwgcnAueSwgcnAucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBncmVlbiBjb25maXJtYXRpb24gcmluZ3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdWNjZXNzUmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLnN1Y2Nlc3NSaW5nc1tpXTtcbiAgICAgIGlmIChyaW5nLmRlbGF5ID4gMCkge1xuICAgICAgICByaW5nLmRlbGF5IC09IGR0O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHJpbmcucmFkaXVzICs9IChyaW5nLm1heFJhZGl1cyAtIHJpbmcucmFkaXVzKSAqIE1hdGgubWluKDEsIGR0ICogMy44KSArIGR0ICogNDg7XG4gICAgICByaW5nLmFscGhhIC09IGR0ICogMC44NTtcbiAgICAgIGlmIChyaW5nLmFscGhhIDw9IDAuMDIgfHwgcmluZy5yYWRpdXMgPj0gcmluZy5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zdWNjZXNzUmluZ3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIC8vIFNvZnQgZ3JlZW4gZ2xvdyB3YXNoICsgY3Jpc3AgY29uZmlybWF0aW9uIHJpbmdcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lU3R5bGUocmluZy5saW5lV2lkdGggKyA0LCAweDEwYjk4MSwgcmluZy5hbHBoYSAqIDAuMjgpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLnN0cm9rZUNpcmNsZShyaW5nLngsIHJpbmcueSwgcmluZy5yYWRpdXMpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZShyaW5nLmxpbmVXaWR0aCwgMHg2ZWU3YjcsIHJpbmcuYWxwaGEpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLnN0cm9rZUNpcmNsZShyaW5nLngsIHJpbmcueSwgcmluZy5yYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIENlbGVicmF0b3J5IDQtcG9pbnQgc3BhcmtsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgc3AubGlmZSArPSBkdDtcbiAgICAgIGlmIChzcC5saWZlID49IHNwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgc3AueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3AueSArPSBzcC52eSAqIGR0O1xuICAgICAgc3AudnggKj0gMC45NjtcbiAgICAgIHNwLnZ5ICo9IDAuOTY7XG4gICAgICBzcC5yb3QgKz0gZHQgKiAzLjU7XG5cbiAgICAgIGNvbnN0IHQgPSBzcC5saWZlIC8gc3AubWF4TGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gdCA8IDAuMiA/IHQgLyAwLjIgOiAxIC0gKHQgLSAwLjIpIC8gMC44O1xuICAgICAgY29uc3QgcyA9IHNwLnNpemUgKiAoMSAtIHQgKiAwLjM1KTtcblxuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxTdHlsZShzcC5jb2xvciwgYWxwaGEpO1xuICAgICAgLy8gRHJhdyBjcmlzcCA0LXBvaW50IGRpYW1vbmQgc3RhclxuICAgICAgdGhpcy5meEdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCA4OyBwKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gc3Aucm90ICsgKHAgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICAgIGNvbnN0IHJhZCA9IHAgJSAyID09PSAwID8gcyAqIDEuNiA6IHMgKiAwLjQyO1xuICAgICAgICBjb25zdCBweCA9IHNwLnggKyBNYXRoLmNvcyhhbmcpICogcmFkO1xuICAgICAgICBjb25zdCBweSA9IHNwLnkgKyBNYXRoLnNpbihhbmcpICogcmFkO1xuICAgICAgICBpZiAocCA9PT0gMCkgdGhpcy5meEdyYXBoaWNzLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIHRoaXMuZnhHcmFwaGljcy5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZnhHcmFwaGljcy5jbG9zZVBhdGgoKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVwcm9qZWN0TGFuZGVkRG90cygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZG90c0dyYXBoaWNzIHx8IHRoaXMuc2NoZWR1bGVkRHJvcHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgdGhpcy5kb3RzR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCByID0gTWF0aC5tYXgoMi4xLCBNYXRoLm1pbigzLjQsIHRoaXMucHhQZXJLbSAqIDAuMTEpKTtcbiAgICBmb3IgKGNvbnN0IGRyb3Agb2YgdGhpcy5zY2hlZHVsZWREcm9wcykge1xuICAgICAgZHJvcC50YXJnZXRQeCA9IHRoaXMua21Ub1B4KGRyb3AudGFyZ2V0S20pO1xuICAgICAgaWYgKCFkcm9wLmxhbmRlZCkgY29udGludWU7XG4gICAgICBpZiAoZHJvcC5pc0hpdCkge1xuICAgICAgICB0aGlzLmRvdHNHcmFwaGljcy5maWxsU3R5bGUoMHgxMGI5ODEsIDAuOTIpO1xuICAgICAgICB0aGlzLmRvdHNHcmFwaGljcy5maWxsQ2lyY2xlKGRyb3AudGFyZ2V0UHgueCwgZHJvcC50YXJnZXRQeC55LCByKTtcbiAgICAgICAgdGhpcy5kb3RzR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZDFmYWU1LCAwLjk1KTtcbiAgICAgICAgdGhpcy5kb3RzR3JhcGhpY3MuZmlsbENpcmNsZShkcm9wLnRhcmdldFB4LngsIGRyb3AudGFyZ2V0UHgueSwgciAqIDAuNDIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kb3RzR3JhcGhpY3MuZmlsbFN0eWxlKDB4Zjk3MzE2LCAwLjYyKTtcbiAgICAgICAgdGhpcy5kb3RzR3JhcGhpY3MuZmlsbENpcmNsZShkcm9wLnRhcmdldFB4LngsIGRyb3AudGFyZ2V0UHgueSwgciAqIDAuODIpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5yb3ZlclNwcml0ZSAmJiB0aGlzLnJvdmVyU3ByaXRlLnZpc2libGUpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMua21Ub1B4KHRoaXMuc2VjdG9yLnJvdmVyTGFuZGluZ0ttKTtcbiAgICAgIHRoaXMucm92ZXJTcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1NlY3RvcigpOiB2b2lkIHtcbiAgICB0aGlzLmRyYXdTdXJ2ZXlHcmlkKCk7XG4gICAgdGhpcy5kcmF3Wm9uZXMoKTtcbiAgICB0aGlzLmRyYXdDYWxsb3V0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3VydmV5R3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ncmlkR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFN1YnRsZSBkYXJrIGVkaXRvcmlhbCB2aWduZXR0ZSBhcm91bmQgb3V0ZXIgZWRnZXNcbiAgICBnLmZpbGxTdHlsZSgweDBiMDcwNiwgMC4yNik7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBvcmJpdGFsIGNvb3JkaW5hdGUgZ3JpZCBzcGFjZWQgZXZlcnkgNSBrbVxuICAgIGNvbnN0IHN0ZXBQeCA9IE1hdGgubWF4KDI0LCB0aGlzLnB4UGVyS20gKiA1KTtcbiAgICBnLmxpbmVTdHlsZSgxLCAweGZmY2ZiMCwgMC4xMSk7XG5cbiAgICBmb3IgKGxldCB4ID0gdGhpcy5tYXBDZW50ZXJYICUgc3RlcFB4OyB4IDwgdzsgeCArPSBzdGVwUHgpIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4LCAwKTtcbiAgICAgIGcubGluZVRvKHgsIGgpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSB0aGlzLm1hcENlbnRlclkgJSBzdGVwUHg7IHkgPCBoOyB5ICs9IHN0ZXBQeCkge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKDAsIHkpO1xuICAgICAgZy5saW5lVG8odywgeSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgY3Jvc3NoYWlyIHRpY2tzIGF0IG1hcCBjZW50ZXJcbiAgICBnLmxpbmVTdHlsZSgxLCAweGZmZDJhNiwgMC4yNSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh0aGlzLm1hcENlbnRlclggLSAxMCwgdGhpcy5tYXBDZW50ZXJZKTtcbiAgICBnLmxpbmVUbyh0aGlzLm1hcENlbnRlclggKyAxMCwgdGhpcy5tYXBDZW50ZXJZKTtcbiAgICBnLm1vdmVUbyh0aGlzLm1hcENlbnRlclgsIHRoaXMubWFwQ2VudGVyWSAtIDEwKTtcbiAgICBnLmxpbmVUbyh0aGlzLm1hcENlbnRlclgsIHRoaXMubWFwQ2VudGVyWSArIDEwKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1pvbmVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnpvbmVHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyAxLiBUb3RhbCBCb3VuZGluZyBSZWdpb24gKHJvY2t5IGhhemFyZCBjb3JyaWRvcilcbiAgICB0aGlzLmZpbGxHZW9TaGFwZShnLCB0aGlzLnNlY3Rvci5ib3VuZGluZywgMHgzYjEzMGEsIDAuNDQpO1xuICAgIHRoaXMuc3Ryb2tlR2VvU2hhcGUoZywgdGhpcy5zZWN0b3IuYm91bmRpbmcsIDB4ZmY5ZTQ0LCAyLjgsIDAuOTUpO1xuICAgIC8vIFN1YnRsZSBvdXRlciBnbG93XG4gICAgdGhpcy5zdHJva2VHZW9TaGFwZShnLCB0aGlzLnNlY3Rvci5ib3VuZGluZywgMHhmZjllNDQsIDcuNSwgMC4xOCk7XG5cbiAgICAvLyAyLiBTYWZlIFRhcmdldCBab25lKHMpXG4gICAgZm9yIChjb25zdCB0YXJnZXQgb2YgdGhpcy5zZWN0b3IudGFyZ2V0cykge1xuICAgICAgdGhpcy5maWxsR2VvU2hhcGUoZywgdGFyZ2V0LCAweDA1OTY2OSwgMC4zNCk7XG4gICAgICB0aGlzLnN0cm9rZUdlb1NoYXBlKGcsIHRhcmdldCwgMHgzNGQzOTksIDIuOCwgMC45OCk7XG4gICAgICB0aGlzLnN0cm9rZUdlb1NoYXBlKGcsIHRhcmdldCwgMHg2ZWU3YjcsIDcuNSwgMC4yKTtcblxuICAgICAgLy8gU3VidGxlIGNvbmNlbnRyaWMgaW5uZXIgY29udG91ciByaW5nIGZvciBjaXJjbGVzXG4gICAgICBpZiAodGFyZ2V0LmtpbmQgPT09ICdjaXJjbGUnKSB7XG4gICAgICAgIGNvbnN0IGMgPSB0aGlzLmttVG9QeCh7IHg6IHRhcmdldC5jeCwgeTogdGFyZ2V0LmN5IH0pO1xuICAgICAgICBjb25zdCByID0gdGFyZ2V0LnJhZGl1cyAqIHRoaXMucHhQZXJLbTtcbiAgICAgICAgZy5saW5lU3R5bGUoMSwgMHhhN2YzZDAsIDAuMzUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShjLngsIGMueSwgciAqIDAuNzIpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShjLngsIGMueSwgciAqIDAuNDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIE9wdGlvbmFsIFJvY2t5IEhhemFyZCBDdXRvdXQocykgKFNlY3RvciA2KVxuICAgIGZvciAoY29uc3QgaGF6YXJkIG9mIHRoaXMuc2VjdG9yLmhhemFyZHMpIHtcbiAgICAgIHRoaXMuZmlsbEdlb1NoYXBlKGcsIGhhemFyZCwgMHg3ZjFkMWQsIDAuNjgpO1xuICAgICAgdGhpcy5zdHJva2VHZW9TaGFwZShnLCBoYXphcmQsIDB4Zjg3MTcxLCAyLjYsIDAuOTUpO1xuICAgICAgLy8gSW5uZXIgd2FybmluZyBYIC8gcmluZ1xuICAgICAgaWYgKGhhemFyZC5raW5kID09PSAnY2lyY2xlJykge1xuICAgICAgICBjb25zdCBjID0gdGhpcy5rbVRvUHgoeyB4OiBoYXphcmQuY3gsIHk6IGhhemFyZC5jeSB9KTtcbiAgICAgICAgY29uc3QgciA9IGhhemFyZC5yYWRpdXMgKiB0aGlzLnB4UGVyS207XG4gICAgICAgIGcubGluZVN0eWxlKDEuNCwgMHhmY2E1YTUsIDAuNDUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShjLngsIGMueSwgciAqIDAuNjIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmlsbEdlb1NoYXBlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBzOiBHZW9TaGFwZSxcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgaWYgKHMua2luZCA9PT0gJ3JlY3QnKSB7XG4gICAgICBjb25zdCB0bCA9IHRoaXMua21Ub1B4KHtcbiAgICAgICAgeDogcy5jeCAtIHMud2lkdGggKiAwLjUsXG4gICAgICAgIHk6IHMuY3kgLSBzLmhlaWdodCAqIDAuNSxcbiAgICAgIH0pO1xuICAgICAgZy5maWxsUmVjdCh0bC54LCB0bC55LCBzLndpZHRoICogdGhpcy5weFBlckttLCBzLmhlaWdodCAqIHRoaXMucHhQZXJLbSk7XG4gICAgfSBlbHNlIGlmIChzLmtpbmQgPT09ICdjaXJjbGUnKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5rbVRvUHgoeyB4OiBzLmN4LCB5OiBzLmN5IH0pO1xuICAgICAgZy5maWxsQ2lyY2xlKGMueCwgYy55LCBzLnJhZGl1cyAqIHRoaXMucHhQZXJLbSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmttVG9QeChzLmEpO1xuICAgICAgY29uc3QgYiA9IHRoaXMua21Ub1B4KHMuYik7XG4gICAgICBjb25zdCBjID0gdGhpcy5rbVRvUHgocy5jKTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKGEueCwgYS55LCBiLngsIGIueSwgYy54LCBjLnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlR2VvU2hhcGUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHM6IEdlb1NoYXBlLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgbGluZVdpZHRoOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZy5saW5lU3R5bGUobGluZVdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGlmIChzLmtpbmQgPT09ICdyZWN0Jykge1xuICAgICAgY29uc3QgdGwgPSB0aGlzLmttVG9QeCh7XG4gICAgICAgIHg6IHMuY3ggLSBzLndpZHRoICogMC41LFxuICAgICAgICB5OiBzLmN5IC0gcy5oZWlnaHQgKiAwLjUsXG4gICAgICB9KTtcbiAgICAgIGcuc3Ryb2tlUmVjdCh0bC54LCB0bC55LCBzLndpZHRoICogdGhpcy5weFBlckttLCBzLmhlaWdodCAqIHRoaXMucHhQZXJLbSk7XG4gICAgfSBlbHNlIGlmIChzLmtpbmQgPT09ICdjaXJjbGUnKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5rbVRvUHgoeyB4OiBzLmN4LCB5OiBzLmN5IH0pO1xuICAgICAgZy5zdHJva2VDaXJjbGUoYy54LCBjLnksIHMucmFkaXVzICogdGhpcy5weFBlckttKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYSA9IHRoaXMua21Ub1B4KHMuYSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5rbVRvUHgocy5iKTtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmttVG9QeChzLmMpO1xuICAgICAgZy5zdHJva2VUcmlhbmdsZShhLngsIGEueSwgYi54LCBiLnksIGMueCwgYy55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYWxsb3V0cygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxvdXRHcm91cC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgbGluZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jYWxsb3V0R3JvdXAuYWRkKGxpbmVHZngpO1xuXG4gICAgY29uc3QgaXNDb21wYWN0ID0gdGhpcy5zY2FsZS53aWR0aCA8IDcyMDtcbiAgICBjb25zdCBmb250U2l6ZSA9IGlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JztcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNlY3Rvci5jYWxsb3V0cykge1xuICAgICAgdGhpcy5yZW5kZXJTaW5nbGVDYWxsb3V0KGxpbmVHZngsIGMsIGZvbnRTaXplKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgem9uZSB0aXRsZSB0YWdzIChlLmcuLCBTQUZFIENSQVRFUiAvIFJPQ0sgU1BJUkUpXG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMuc2VjdG9yLnRhcmdldHMpIHtcbiAgICAgIGlmICghdC5sYWJlbCkgY29udGludWU7XG4gICAgICBsZXQgcG9zS206IFZlYzI7XG4gICAgICBpZiAodC5raW5kID09PSAnY2lyY2xlJykgcG9zS20gPSB7IHg6IHQuY3gsIHk6IHQuY3kgKyB0LnJhZGl1cyAqIDAuNTIgfTtcbiAgICAgIGVsc2UgaWYgKHQua2luZCA9PT0gJ3JlY3QnKSBwb3NLbSA9IHsgeDogdC5jeCwgeTogdC5jeSArIHQuaGVpZ2h0ICogMC4zNiB9O1xuICAgICAgZWxzZSB7XG4gICAgICAgIHBvc0ttID0ge1xuICAgICAgICAgIHg6ICh0LmEueCArIHQuYi54ICsgdC5jLngpIC8gMyxcbiAgICAgICAgICB5OiAodC5hLnkgKyB0LmIueSArIHQuYy55KSAvIDMgKyAxLjgsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICBjb25zdCBwID0gdGhpcy5rbVRvUHgocG9zS20pO1xuICAgICAgY29uc3QgdGFnID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocC54LCBwLnksIHQubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNhN2YzZDAnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNjI4MWUnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKDIpO1xuICAgICAgdGhpcy5jYWxsb3V0R3JvdXAuYWRkKHRhZyk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuc2VjdG9yLmhhemFyZHMpIHtcbiAgICAgIGlmICghaC5sYWJlbCB8fCBoLmtpbmQgIT09ICdjaXJjbGUnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmttVG9QeCh7IHg6IGguY3gsIHk6IGguY3kgLSAxLjUgfSk7XG4gICAgICBjb25zdCB0YWcgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChwLngsIHAueSwgaC5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzlweCcgOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmVjYWNhJyxcbiAgICAgICAgICBzdHJva2U6ICcjNDUwYTBhJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbigyKTtcbiAgICAgIHRoaXMuY2FsbG91dEdyb3VwLmFkZCh0YWcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2luZ2xlQ2FsbG91dChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgYzogRGltZW5zaW9uQ2FsbG91dCxcbiAgICBmb250U2l6ZTogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwMSA9IHRoaXMua21Ub1B4KGMuZnJvbSk7XG4gICAgY29uc3QgcDIgPSB0aGlzLmttVG9QeChjLnRvKTtcblxuICAgIGNvbnN0IHBhbGV0dGUgPVxuICAgICAgYy5jb2xvciA9PT0gJ3RhcmdldCdcbiAgICAgICAgPyB7IHN0cm9rZTogMHg2ZWU3YjcsIHRleHQ6ICcjYTdmM2QwJywgYm9yZGVyOiAweDM0ZDM5OSB9XG4gICAgICAgIDogYy5jb2xvciA9PT0gJ2hhemFyZCdcbiAgICAgICAgICA/IHsgc3Ryb2tlOiAweGZjYTVhNSwgdGV4dDogJyNmZWNhY2EnLCBib3JkZXI6IDB4Zjg3MTcxIH1cbiAgICAgICAgICA6IHsgc3Ryb2tlOiAweGZmYjg3MCwgdGV4dDogJyNmZmRmYmYnLCBib3JkZXI6IDB4ZmY5ZTQ0IH07XG5cbiAgICBnLmxpbmVTdHlsZSgxLjgsIHBhbGV0dGUuc3Ryb2tlLCAwLjkyKTtcblxuICAgIGlmIChjLmRhc2hlZCkge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocDIueCAtIHAxLngsIHAyLnkgLSBwMS55KTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoNCwgTWF0aC5mbG9vcihkaXN0IC8gOCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSArPSAyKSB7XG4gICAgICAgIGNvbnN0IHQwID0gaSAvIHN0ZXBzO1xuICAgICAgICBjb25zdCB0MSA9IE1hdGgubWluKDEsIChpICsgMSkgLyBzdGVwcyk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKFBoYXNlci5NYXRoLkxpbmVhcihwMS54LCBwMi54LCB0MCksIFBoYXNlci5NYXRoLkxpbmVhcihwMS55LCBwMi55LCB0MCkpO1xuICAgICAgICBnLmxpbmVUbyhQaGFzZXIuTWF0aC5MaW5lYXIocDEueCwgcDIueCwgdDEpLCBQaGFzZXIuTWF0aC5MaW5lYXIocDEueSwgcDIueSwgdDEpKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgIGcubGluZVRvKHAyLngsIHAyLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gRW5kIHRpY2tzIHBlcnBlbmRpY3VsYXIgdG8gZGltZW5zaW9uIGxpbmVcbiAgICBjb25zdCBkeCA9IHAyLnggLSBwMS54O1xuICAgIGNvbnN0IGR5ID0gcDIueSAtIHAxLnk7XG4gICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgY29uc3QgbnggPSAoLWR5IC8gbGVuKSAqIDU7XG4gICAgY29uc3QgbnkgPSAoZHggLyBsZW4pICogNTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHAxLnggLSBueCwgcDEueSAtIG55KTtcbiAgICBnLmxpbmVUbyhwMS54ICsgbngsIHAxLnkgKyBueSk7XG4gICAgZy5tb3ZlVG8ocDIueCAtIG54LCBwMi55IC0gbnkpO1xuICAgIGcubGluZVRvKHAyLnggKyBueCwgcDIueSArIG55KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIExhYmVsIHBpbGxcbiAgICBjb25zdCBtaWRYID0gKHAxLnggKyBwMi54KSAqIDAuNSArIChjLmxhYmVsT2Zmc2V0Py54ID8/IDApICogdGhpcy5weFBlckttO1xuICAgIGNvbnN0IG1pZFkgPSAocDEueSArIHAyLnkpICogMC41ICsgKGMubGFiZWxPZmZzZXQ/LnkgPz8gMCkgKiB0aGlzLnB4UGVyS207XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobWlkWCwgbWlkWSwgYy50ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemUsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogcGFsZXR0ZS50ZXh0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oMik7XG5cbiAgICBjb25zdCBwYWRYID0gNztcbiAgICBjb25zdCBwYWRZID0gMztcbiAgICBjb25zdCBidyA9IHR4dC53aWR0aCArIHBhZFggKiAyO1xuICAgIGNvbnN0IGJoID0gdHh0LmhlaWdodCArIHBhZFkgKiAyO1xuXG4gICAgY29uc3QgcGlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGlsbC5maWxsU3R5bGUoMHgwYjExMWEsIDAuOSk7XG4gICAgcGlsbC5saW5lU3R5bGUoMS4yLCBwYWxldHRlLmJvcmRlciwgMC44NSk7XG4gICAgcGlsbC5maWxsUm91bmRlZFJlY3QobWlkWCAtIGJ3ICogMC41LCBtaWRZIC0gYmggKiAwLjUsIGJ3LCBiaCwgNSk7XG4gICAgcGlsbC5zdHJva2VSb3VuZGVkUmVjdChtaWRYIC0gYncgKiAwLjUsIG1pZFkgLSBiaCAqIDAuNSwgYncsIGJoLCA1KTtcblxuICAgIHRoaXMuY2FsbG91dEdyb3VwLmFkZChbcGlsbCwgdHh0XSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgR2VvU2hhcGUsIFNlY3RvckRlZiwgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBQSSA9IE1hdGguUEk7XG5cbmV4cG9ydCBmdW5jdGlvbiBzaGFwZUFyZWEoczogR2VvU2hhcGUpOiBudW1iZXIge1xuICBzd2l0Y2ggKHMua2luZCkge1xuICAgIGNhc2UgJ3JlY3QnOlxuICAgICAgcmV0dXJuIHMud2lkdGggKiBzLmhlaWdodDtcbiAgICBjYXNlICdjaXJjbGUnOlxuICAgICAgcmV0dXJuIFBJICogcy5yYWRpdXMgKiBzLnJhZGl1cztcbiAgICBjYXNlICd0cmlhbmdsZSc6XG4gICAgICByZXR1cm4gMC41ICogcy5iYXNlICogcy5oZWlnaHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBvaW50SW5TaGFwZShwOiBWZWMyLCBzOiBHZW9TaGFwZSk6IGJvb2xlYW4ge1xuICBzd2l0Y2ggKHMua2luZCkge1xuICAgIGNhc2UgJ3JlY3QnOlxuICAgICAgcmV0dXJuIChcbiAgICAgICAgTWF0aC5hYnMocC54IC0gcy5jeCkgPD0gcy53aWR0aCAqIDAuNSAmJlxuICAgICAgICBNYXRoLmFicyhwLnkgLSBzLmN5KSA8PSBzLmhlaWdodCAqIDAuNVxuICAgICAgKTtcbiAgICBjYXNlICdjaXJjbGUnOiB7XG4gICAgICBjb25zdCBkeCA9IHAueCAtIHMuY3g7XG4gICAgICBjb25zdCBkeSA9IHAueSAtIHMuY3k7XG4gICAgICByZXR1cm4gZHggKiBkeCArIGR5ICogZHkgPD0gcy5yYWRpdXMgKiBzLnJhZGl1cztcbiAgICB9XG4gICAgY2FzZSAndHJpYW5nbGUnOiB7XG4gICAgICAvLyBCYXJ5Y2VudHJpYyBzaWduIHRlc3RcbiAgICAgIGNvbnN0IGQxID0gc2lnbihwLCBzLmEsIHMuYik7XG4gICAgICBjb25zdCBkMiA9IHNpZ24ocCwgcy5iLCBzLmMpO1xuICAgICAgY29uc3QgZDMgPSBzaWduKHAsIHMuYywgcy5hKTtcbiAgICAgIGNvbnN0IGhhc05lZyA9IGQxIDwgMCB8fCBkMiA8IDAgfHwgZDMgPCAwO1xuICAgICAgY29uc3QgaGFzUG9zID0gZDEgPiAwIHx8IGQyID4gMCB8fCBkMyA+IDA7XG4gICAgICByZXR1cm4gIShoYXNOZWcgJiYgaGFzUG9zKTtcbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gc2lnbihwMTogVmVjMiwgcDI6IFZlYzIsIHAzOiBWZWMyKTogbnVtYmVyIHtcbiAgcmV0dXJuIChwMS54IC0gcDMueCkgKiAocDIueSAtIHAzLnkpIC0gKHAyLnggLSBwMy54KSAqIChwMS55IC0gcDMueSk7XG59XG5cbi8qKiBFeGFjdCB1bmlmb3JtIHJhbmRvbSBwb2ludCBpbnNpZGUgYW55IGJvdW5kaW5nIEdlb1NoYXBlICovXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlVW5pZm9ybUluU2hhcGUoczogR2VvU2hhcGUsIHJuZzogKCkgPT4gbnVtYmVyKTogVmVjMiB7XG4gIHN3aXRjaCAocy5raW5kKSB7XG4gICAgY2FzZSAncmVjdCc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBzLmN4ICsgKHJuZygpIC0gMC41KSAqIHMud2lkdGgsXG4gICAgICAgIHk6IHMuY3kgKyAocm5nKCkgLSAwLjUpICogcy5oZWlnaHQsXG4gICAgICB9O1xuICAgIGNhc2UgJ2NpcmNsZSc6IHtcbiAgICAgIGNvbnN0IHIgPSBzLnJhZGl1cyAqIE1hdGguc3FydChybmcoKSk7XG4gICAgICBjb25zdCB0aGV0YSA9IHJuZygpICogUEkgKiAyO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogcy5jeCArIE1hdGguY29zKHRoZXRhKSAqIHIsXG4gICAgICAgIHk6IHMuY3kgKyBNYXRoLnNpbih0aGV0YSkgKiByLFxuICAgICAgfTtcbiAgICB9XG4gICAgY2FzZSAndHJpYW5nbGUnOiB7XG4gICAgICBsZXQgdSA9IHJuZygpO1xuICAgICAgbGV0IHYgPSBybmcoKTtcbiAgICAgIGlmICh1ICsgdiA+IDEpIHtcbiAgICAgICAgdSA9IDEgLSB1O1xuICAgICAgICB2ID0gMSAtIHY7XG4gICAgICB9XG4gICAgICBjb25zdCB3ID0gMSAtIHUgLSB2O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogdyAqIHMuYS54ICsgdSAqIHMuYi54ICsgdiAqIHMuYy54LFxuICAgICAgICB5OiB3ICogcy5hLnkgKyB1ICogcy5iLnkgKyB2ICogcy5jLnksXG4gICAgICB9O1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQb2ludFNhZmUocDogVmVjMiwgc2VjdG9yOiBTZWN0b3JEZWYpOiBib29sZWFuIHtcbiAgbGV0IGluVGFyZ2V0ID0gZmFsc2U7XG4gIGZvciAoY29uc3QgdCBvZiBzZWN0b3IudGFyZ2V0cykge1xuICAgIGlmIChwb2ludEluU2hhcGUocCwgdCkpIHtcbiAgICAgIGluVGFyZ2V0ID0gdHJ1ZTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuICBpZiAoIWluVGFyZ2V0KSByZXR1cm4gZmFsc2U7XG4gIGZvciAoY29uc3QgaCBvZiBzZWN0b3IuaGF6YXJkcykge1xuICAgIGlmIChwb2ludEluU2hhcGUocCwgaCkpIHJldHVybiBmYWxzZTtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gbWFrZVNlY3RvcihcbiAgY2ZnOiBPbWl0PFNlY3RvckRlZiwgJ3RhcmdldEFyZWFLbTInIHwgJ3RvdGFsQXJlYUttMicgfCAnZXhhY3RQY3QnPixcbik6IFNlY3RvckRlZiB7XG4gIGNvbnN0IHRvdGFsQXJlYUttMiA9IHNoYXBlQXJlYShjZmcuYm91bmRpbmcpO1xuICBjb25zdCB0YXJnZXRHcm9zcyA9IGNmZy50YXJnZXRzLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyBzaGFwZUFyZWEocyksIDApO1xuICBjb25zdCBoYXphcmRMb3NzID0gY2ZnLmhhemFyZHMucmVkdWNlKChhY2MsIHMpID0+IGFjYyArIHNoYXBlQXJlYShzKSwgMCk7XG4gIGNvbnN0IHRhcmdldEFyZWFLbTIgPSBNYXRoLm1heCgwLCB0YXJnZXRHcm9zcyAtIGhhemFyZExvc3MpO1xuICBjb25zdCBleGFjdFBjdCA9ICh0YXJnZXRBcmVhS20yIC8gdG90YWxBcmVhS20yKSAqIDEwMDtcbiAgcmV0dXJuIHtcbiAgICAuLi5jZmcsXG4gICAgdGFyZ2V0QXJlYUttMixcbiAgICB0b3RhbEFyZWFLbTIsXG4gICAgZXhhY3RQY3QsXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBTRUNUT1JTOiBTZWN0b3JEZWZbXSA9IFtcbiAgLy8gU0VDVE9SIDE6IFJlY3RhbmdsZSAoMjAgeCAxNSA9IDMwMCkgKyBDaXJjdWxhciBDcmF0ZXIgKHIgPSA2IC0+IDM2XHUwM0MwIFx1MjI0OCAxMTMuMTApID0+IDM3LjclXG4gIG1ha2VTZWN0b3Ioe1xuICAgIGlkOiAxLFxuICAgIGNvZGU6ICdTRUMtMDEnLFxuICAgIG5hbWU6ICdKZXplcm8gQmFzaW4nLFxuICAgIHN1YnRpdGxlOiAnQ2lyY3VsYXIgY3JhdGVyIGZsb29yIGluc2lkZSBhIHJlY3Rhbmd1bGFyIGRyb3AgY29ycmlkb3IuJyxcbiAgICBkaWZmaWN1bHR5OiAnQ0FERVQnLFxuICAgIGJvdW5kaW5nOiB7IGtpbmQ6ICdyZWN0JywgY3g6IDAsIGN5OiAwLCB3aWR0aDogMjAsIGhlaWdodDogMTUgfSxcbiAgICB0YXJnZXRzOiBbeyBraW5kOiAnY2lyY2xlJywgY3g6IDAsIGN5OiAwLCByYWRpdXM6IDYsIGxhYmVsOiAnU0FGRSBDUkFURVInIH1dLFxuICAgIGhhemFyZHM6IFtdLFxuICAgIGV4dGVudEhhbGZXOiAxMi41LFxuICAgIGV4dGVudEhhbGZIOiAxMC4yLFxuICAgIHRvbGVyYW5jZVBjdDogMy41LFxuICAgIGRlZmF1bHRHdWVzc1BjdDogNTAsXG4gICAgcm92ZXJMYW5kaW5nS206IHsgeDogMCwgeTogMCB9LFxuICAgIGNhbGxvdXRzOiBbXG4gICAgICB7XG4gICAgICAgIGZyb206IHsgeDogLTEwLCB5OiAtOC42IH0sXG4gICAgICAgIHRvOiB7IHg6IDEwLCB5OiAtOC42IH0sXG4gICAgICAgIHRleHQ6ICdsID0gMjAga20nLFxuICAgICAgICBjb2xvcjogJ2JvdW5kJyxcbiAgICAgICAgbGFiZWxPZmZzZXQ6IHsgeDogMCwgeTogLTAuOSB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAxMS4xLCB5OiAtNy41IH0sXG4gICAgICAgIHRvOiB7IHg6IDExLjEsIHk6IDcuNSB9LFxuICAgICAgICB0ZXh0OiAndyA9IDE1IGttJyxcbiAgICAgICAgY29sb3I6ICdib3VuZCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IDEuNSwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAwLCB5OiAwIH0sXG4gICAgICAgIHRvOiB7IHg6IDYsIHk6IDAgfSxcbiAgICAgICAgdGV4dDogJ3IgPSA2IGttJyxcbiAgICAgICAgY29sb3I6ICd0YXJnZXQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAwLCB5OiAtMS4xIH0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgYnJlYWtkb3duOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnU2FmZSBDcmF0ZXIgKENpcmNsZSknLFxuICAgICAgICBmb3JtdWxhOiAnXHUwM0MwIFx1MDBENyA2XHUwMEIyID0gMzZcdTAzQzAnLFxuICAgICAgICB2YWx1ZUttMjogUEkgKiAzNixcbiAgICAgICAga2luZDogJ3RhcmdldCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ0Ryb3AgQ29ycmlkb3IgKFJlY3QpJyxcbiAgICAgICAgZm9ybXVsYTogJzIwIFx1MDBENyAxNScsXG4gICAgICAgIHZhbHVlS20yOiAzMDAsXG4gICAgICAgIGtpbmQ6ICdib3VuZCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0pLFxuXG4gIC8vIFNFQ1RPUiAyOiBSZWN0YW5nbGUgKDI0IHggMTYgPSAzODQpICsgVHJpYW5nbGUgUGxhdGVhdSAoYiA9IDE4LCBoID0gMTIgLT4gMTA4KSA9PiAyOC4xJVxuICBtYWtlU2VjdG9yKHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnU0VDLTAyJyxcbiAgICBuYW1lOiAnVmFsbGVzIE1lc2EnLFxuICAgIHN1YnRpdGxlOiAnVHJpYW5ndWxhciBmbGF0IHBsYXRlYXUgc3Vycm91bmRlZCBieSBjYW55b24gcnViYmxlLicsXG4gICAgZGlmZmljdWx0eTogJ0NBREVUJyxcbiAgICBib3VuZGluZzogeyBraW5kOiAncmVjdCcsIGN4OiAwLCBjeTogMCwgd2lkdGg6IDI0LCBoZWlnaHQ6IDE2IH0sXG4gICAgdGFyZ2V0czogW1xuICAgICAge1xuICAgICAgICBraW5kOiAndHJpYW5nbGUnLFxuICAgICAgICBhOiB7IHg6IDAsIHk6IC02IH0sXG4gICAgICAgIGI6IHsgeDogLTksIHk6IDYgfSxcbiAgICAgICAgYzogeyB4OiA5LCB5OiA2IH0sXG4gICAgICAgIGJhc2U6IDE4LFxuICAgICAgICBoZWlnaHQ6IDEyLFxuICAgICAgICBsYWJlbDogJ1NBRkUgUExBVEVBVScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaGF6YXJkczogW10sXG4gICAgZXh0ZW50SGFsZlc6IDE0LjgsXG4gICAgZXh0ZW50SGFsZkg6IDEwLjYsXG4gICAgdG9sZXJhbmNlUGN0OiAzLjAsXG4gICAgZGVmYXVsdEd1ZXNzUGN0OiA1MCxcbiAgICByb3ZlckxhbmRpbmdLbTogeyB4OiAwLCB5OiAyIH0sXG4gICAgY2FsbG91dHM6IFtcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAtMTIsIHk6IC05LjEgfSxcbiAgICAgICAgdG86IHsgeDogMTIsIHk6IC05LjEgfSxcbiAgICAgICAgdGV4dDogJ2wgPSAyNCBrbScsXG4gICAgICAgIGNvbG9yOiAnYm91bmQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAwLCB5OiAtMC45IH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmcm9tOiB7IHg6IDEzLjIsIHk6IC04IH0sXG4gICAgICAgIHRvOiB7IHg6IDEzLjIsIHk6IDggfSxcbiAgICAgICAgdGV4dDogJ3cgPSAxNiBrbScsXG4gICAgICAgIGNvbG9yOiAnYm91bmQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAxLjYsIHk6IDAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZyb206IHsgeDogLTksIHk6IDYuOSB9LFxuICAgICAgICB0bzogeyB4OiA5LCB5OiA2LjkgfSxcbiAgICAgICAgdGV4dDogJ2IgPSAxOCBrbScsXG4gICAgICAgIGNvbG9yOiAndGFyZ2V0JyxcbiAgICAgICAgbGFiZWxPZmZzZXQ6IHsgeDogMCwgeTogMS4wIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmcm9tOiB7IHg6IDAsIHk6IC02IH0sXG4gICAgICAgIHRvOiB7IHg6IDAsIHk6IDYgfSxcbiAgICAgICAgdGV4dDogJ2ggPSAxMiBrbScsXG4gICAgICAgIGNvbG9yOiAndGFyZ2V0JyxcbiAgICAgICAgbGFiZWxPZmZzZXQ6IHsgeDogMi4zLCB5OiAtMC40IH0sXG4gICAgICAgIGRhc2hlZDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmVha2Rvd246IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTYWZlIFBsYXRlYXUgKFRyaWFuZ2xlKScsXG4gICAgICAgIGZvcm11bGE6ICdcdTAwQkQgXHUwMEQ3IDE4IFx1MDBENyAxMicsXG4gICAgICAgIHZhbHVlS20yOiAxMDgsXG4gICAgICAgIGtpbmQ6ICd0YXJnZXQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdEcm9wIFpvbmUgKFJlY3QpJyxcbiAgICAgICAgZm9ybXVsYTogJzI0IFx1MDBENyAxNicsXG4gICAgICAgIHZhbHVlS20yOiAzODQsXG4gICAgICAgIGtpbmQ6ICdib3VuZCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0pLFxuXG4gIC8vIFNFQ1RPUiAzOiBPdXRlciBDaXJjbGUgKFIgPSAxMCAtPiAxMDBcdTAzQzApICsgQ29uY2VudHJpYyBJbm5lciBDaXJjbGUgKHIgPSA2IC0+IDM2XHUwM0MwKSA9PiAzNi4wJVxuICBtYWtlU2VjdG9yKHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnU0VDLTAzJyxcbiAgICBuYW1lOiAnR2FsZSBDb25jZW50cmljIFJpbmcnLFxuICAgIHN1YnRpdGxlOiAnRmxhdCBpbm5lciBjcmF0ZXIgYmFzaW4gcmluZ2VkIGJ5IGEgc3RlZXAgcm9ja3kgcmltLicsXG4gICAgZGlmZmljdWx0eTogJ0FOQUxZU1QnLFxuICAgIGJvdW5kaW5nOiB7IGtpbmQ6ICdjaXJjbGUnLCBjeDogMCwgY3k6IDAsIHJhZGl1czogMTAgfSxcbiAgICB0YXJnZXRzOiBbeyBraW5kOiAnY2lyY2xlJywgY3g6IDAsIGN5OiAwLCByYWRpdXM6IDYsIGxhYmVsOiAnQ1JBVEVSIEZMT09SJyB9XSxcbiAgICBoYXphcmRzOiBbXSxcbiAgICBleHRlbnRIYWxmVzogMTIuNixcbiAgICBleHRlbnRIYWxmSDogMTIuMCxcbiAgICB0b2xlcmFuY2VQY3Q6IDMuMCxcbiAgICBkZWZhdWx0R3Vlc3NQY3Q6IDUwLFxuICAgIHJvdmVyTGFuZGluZ0ttOiB7IHg6IDAsIHk6IDAgfSxcbiAgICBjYWxsb3V0czogW1xuICAgICAge1xuICAgICAgICBmcm9tOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgICAgdG86IHsgeDogMCwgeTogLTEwIH0sXG4gICAgICAgIHRleHQ6ICdSID0gMTAga20nLFxuICAgICAgICBjb2xvcjogJ2JvdW5kJyxcbiAgICAgICAgbGFiZWxPZmZzZXQ6IHsgeDogMi42LCB5OiAtMi40IH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmcm9tOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgICAgdG86IHsgeDogNiwgeTogMCB9LFxuICAgICAgICB0ZXh0OiAnciA9IDYga20nLFxuICAgICAgICBjb2xvcjogJ3RhcmdldCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IDAuNCwgeTogMS4yIH0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgYnJlYWtkb3duOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSW5uZXIgRmxvb3IgKENpcmNsZSknLFxuICAgICAgICBmb3JtdWxhOiAnXHUwM0MwIFx1MDBENyA2XHUwMEIyID0gMzZcdTAzQzAnLFxuICAgICAgICB2YWx1ZUttMjogUEkgKiAzNixcbiAgICAgICAga2luZDogJ3RhcmdldCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ091dGVyIEJhc2luIChDaXJjbGUpJyxcbiAgICAgICAgZm9ybXVsYTogJ1x1MDNDMCBcdTAwRDcgMTBcdTAwQjIgPSAxMDBcdTAzQzAnLFxuICAgICAgICB2YWx1ZUttMjogUEkgKiAxMDAsXG4gICAgICAgIGtpbmQ6ICdib3VuZCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0pLFxuXG4gIC8vIFNFQ1RPUiA0OiBUcmlhbmd1bGFyIENhbnlvbiAoYiA9IDI2LCBoID0gMjAgLT4gMjYwKSArIENpcmN1bGFyIENyYXRlciAociA9IDUgLT4gMjVcdTAzQzAgXHUyMjQ4IDc4LjU0KSA9PiAzMC4yJVxuICBtYWtlU2VjdG9yKHtcbiAgICBpZDogNCxcbiAgICBjb2RlOiAnU0VDLTA0JyxcbiAgICBuYW1lOiAnQXJlcyBDYW55b24nLFxuICAgIHN1YnRpdGxlOiAnQ2lyY3VsYXIgY3JhdGVyIHNoZWx0ZXIgbmVzdGxlZCBpbnNpZGUgYSB0cmlhbmd1bGFyIHJpZnQuJyxcbiAgICBkaWZmaWN1bHR5OiAnQU5BTFlTVCcsXG4gICAgYm91bmRpbmc6IHtcbiAgICAgIGtpbmQ6ICd0cmlhbmdsZScsXG4gICAgICBhOiB7IHg6IDAsIHk6IC0xMCB9LFxuICAgICAgYjogeyB4OiAtMTMsIHk6IDEwIH0sXG4gICAgICBjOiB7IHg6IDEzLCB5OiAxMCB9LFxuICAgICAgYmFzZTogMjYsXG4gICAgICBoZWlnaHQ6IDIwLFxuICAgIH0sXG4gICAgdGFyZ2V0czogW3sga2luZDogJ2NpcmNsZScsIGN4OiAwLCBjeTogMy4yLCByYWRpdXM6IDUsIGxhYmVsOiAnU0FGRSBDUkFURVInIH1dLFxuICAgIGhhemFyZHM6IFtdLFxuICAgIGV4dGVudEhhbGZXOiAxNS44LFxuICAgIGV4dGVudEhhbGZIOiAxMi44LFxuICAgIHRvbGVyYW5jZVBjdDogMy4wLFxuICAgIGRlZmF1bHRHdWVzc1BjdDogNTAsXG4gICAgcm92ZXJMYW5kaW5nS206IHsgeDogMCwgeTogMy4yIH0sXG4gICAgY2FsbG91dHM6IFtcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAtMTMsIHk6IDExLjIgfSxcbiAgICAgICAgdG86IHsgeDogMTMsIHk6IDExLjIgfSxcbiAgICAgICAgdGV4dDogJ2IgPSAyNiBrbScsXG4gICAgICAgIGNvbG9yOiAnYm91bmQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAwLCB5OiAxLjAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZyb206IHsgeDogLTE0LjIsIHk6IC0xMCB9LFxuICAgICAgICB0bzogeyB4OiAtMTQuMiwgeTogMTAgfSxcbiAgICAgICAgdGV4dDogJ2ggPSAyMCBrbScsXG4gICAgICAgIGNvbG9yOiAnYm91bmQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAtMS44LCB5OiAwIH0sXG4gICAgICAgIGRhc2hlZDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZyb206IHsgeDogMCwgeTogMy4yIH0sXG4gICAgICAgIHRvOiB7IHg6IDUsIHk6IDMuMiB9LFxuICAgICAgICB0ZXh0OiAnciA9IDUga20nLFxuICAgICAgICBjb2xvcjogJ3RhcmdldCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IDAuMiwgeTogLTEuMSB9LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJyZWFrZG93bjogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ1NhZmUgQ3JhdGVyIChDaXJjbGUpJyxcbiAgICAgICAgZm9ybXVsYTogJ1x1MDNDMCBcdTAwRDcgNVx1MDBCMiA9IDI1XHUwM0MwJyxcbiAgICAgICAgdmFsdWVLbTI6IFBJICogMjUsXG4gICAgICAgIGtpbmQ6ICd0YXJnZXQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdDYW55b24gUmlmdCAoVHJpYW5nbGUpJyxcbiAgICAgICAgZm9ybXVsYTogJ1x1MDBCRCBcdTAwRDcgMjYgXHUwMEQ3IDIwJyxcbiAgICAgICAgdmFsdWVLbTI6IDI2MCxcbiAgICAgICAga2luZDogJ2JvdW5kJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSksXG5cbiAgLy8gU0VDVE9SIDU6IENvbXBvdW5kIFx1MjAxNCBSZWN0YW5nbGUgKDI4IHggMTggPSA1MDQpICsgVHdpbiBDcmF0ZXJzIChyMSA9IDUsIHIyID0gNCAtPiA0MVx1MDNDMCBcdTIyNDggMTI4LjgxKSA9PiAyNS42JVxuICBtYWtlU2VjdG9yKHtcbiAgICBpZDogNSxcbiAgICBjb2RlOiAnU0VDLTA1JyxcbiAgICBuYW1lOiAnVHdpbiBDcmF0ZXJzIFBsYWlucycsXG4gICAgc3VidGl0bGU6ICdUd28gc2VwYXJhdGUgY2lyY3VsYXIgbGFuZGluZyBjcmF0ZXJzIGFjcm9zcyBhIHdpZGUgcGxhaW4uJyxcbiAgICBkaWZmaWN1bHR5OiAnU1BFQ0lBTElTVCcsXG4gICAgYm91bmRpbmc6IHsga2luZDogJ3JlY3QnLCBjeDogMCwgY3k6IDAsIHdpZHRoOiAyOCwgaGVpZ2h0OiAxOCB9LFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHsga2luZDogJ2NpcmNsZScsIGN4OiAtNi4yLCBjeTogMCwgcmFkaXVzOiA1LCBsYWJlbDogJ0NSQVRFUiBBJyB9LFxuICAgICAgeyBraW5kOiAnY2lyY2xlJywgY3g6IDYuOCwgY3k6IDAuOCwgcmFkaXVzOiA0LCBsYWJlbDogJ0NSQVRFUiBCJyB9LFxuICAgIF0sXG4gICAgaGF6YXJkczogW10sXG4gICAgZXh0ZW50SGFsZlc6IDE2LjgsXG4gICAgZXh0ZW50SGFsZkg6IDExLjgsXG4gICAgdG9sZXJhbmNlUGN0OiAzLjAsXG4gICAgZGVmYXVsdEd1ZXNzUGN0OiA1MCxcbiAgICByb3ZlckxhbmRpbmdLbTogeyB4OiAtNi4yLCB5OiAwIH0sXG4gICAgY2FsbG91dHM6IFtcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAtMTQsIHk6IC0xMC4yIH0sXG4gICAgICAgIHRvOiB7IHg6IDE0LCB5OiAtMTAuMiB9LFxuICAgICAgICB0ZXh0OiAnbCA9IDI4IGttJyxcbiAgICAgICAgY29sb3I6ICdib3VuZCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IDAsIHk6IC0xLjAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZyb206IHsgeDogMTUuMiwgeTogLTkgfSxcbiAgICAgICAgdG86IHsgeDogMTUuMiwgeTogOSB9LFxuICAgICAgICB0ZXh0OiAndyA9IDE4IGttJyxcbiAgICAgICAgY29sb3I6ICdib3VuZCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IDEuNywgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAtNi4yLCB5OiAwIH0sXG4gICAgICAgIHRvOiB7IHg6IC0xLjIsIHk6IDAgfSxcbiAgICAgICAgdGV4dDogJ3JcdTIwODEgPSA1IGttJyxcbiAgICAgICAgY29sb3I6ICd0YXJnZXQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAwLCB5OiAtMS4yIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmcm9tOiB7IHg6IDYuOCwgeTogMC44IH0sXG4gICAgICAgIHRvOiB7IHg6IDEwLjgsIHk6IDAuOCB9LFxuICAgICAgICB0ZXh0OiAnclx1MjA4MiA9IDQga20nLFxuICAgICAgICBjb2xvcjogJ3RhcmdldCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IDAsIHk6IC0xLjIgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmVha2Rvd246IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdDcmF0ZXIgQSAoQ2lyY2xlKScsXG4gICAgICAgIGZvcm11bGE6ICdcdTAzQzAgXHUwMEQ3IDVcdTAwQjIgPSAyNVx1MDNDMCcsXG4gICAgICAgIHZhbHVlS20yOiBQSSAqIDI1LFxuICAgICAgICBraW5kOiAndGFyZ2V0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQ3JhdGVyIEIgKENpcmNsZSknLFxuICAgICAgICBmb3JtdWxhOiAnXHUwM0MwIFx1MDBENyA0XHUwMEIyID0gMTZcdTAzQzAnLFxuICAgICAgICB2YWx1ZUttMjogUEkgKiAxNixcbiAgICAgICAga2luZDogJ3RhcmdldCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ1RvdGFsIFBsYWluIChSZWN0KScsXG4gICAgICAgIGZvcm11bGE6ICcyOCBcdTAwRDcgMTgnLFxuICAgICAgICB2YWx1ZUttMjogNTA0LFxuICAgICAgICBraW5kOiAnYm91bmQnLFxuICAgICAgfSxcbiAgICBdLFxuICB9KSxcblxuICAvLyBTRUNUT1IgNjogT2x5bXB1cyBIaWdobGFuZHMgXHUyMDE0IFJlY3QgKDMwIHggMjAgPSA2MDApIHdpdGggU2FmZSBQYWQgKDE2eDEyID0gMTkyKVxuICAvLyArIFNhZmUgVHJpYW5nbGUgKGI9MTAsIGg9MTIgPSA2MCkgLSBSb2NreSBTcGlyZSBDaXJjbGUgKHI9NCAtPiAxNlx1MDNDMCBcdTIyNDggNTAuMjcpID0+IDIwMS43MyAvIDYwMCA9IDMzLjYlXG4gIG1ha2VTZWN0b3Ioe1xuICAgIGlkOiA2LFxuICAgIGNvZGU6ICdTRUMtMDYnLFxuICAgIG5hbWU6ICdPbHltcHVzIEhpZ2hsYW5kcycsXG4gICAgc3VidGl0bGU6ICdDb21iaW5lZCBwYWQgKyB0cmlhbmd1bGFyIHN0cmlwIG1pbnVzIGEgY2VudHJhbCByb2NreSBzcGlyZS4nLFxuICAgIGRpZmZpY3VsdHk6ICdDT01NQU5ERVInLFxuICAgIGJvdW5kaW5nOiB7IGtpbmQ6ICdyZWN0JywgY3g6IDAsIGN5OiAwLCB3aWR0aDogMzAsIGhlaWdodDogMjAgfSxcbiAgICB0YXJnZXRzOiBbXG4gICAgICB7IGtpbmQ6ICdyZWN0JywgY3g6IC01LCBjeTogMCwgd2lkdGg6IDE2LCBoZWlnaHQ6IDEyLCBsYWJlbDogJ01BSU4gUEFEJyB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAndHJpYW5nbGUnLFxuICAgICAgICBhOiB7IHg6IDMsIHk6IC02IH0sXG4gICAgICAgIGI6IHsgeDogMywgeTogNiB9LFxuICAgICAgICBjOiB7IHg6IDEzLCB5OiAwIH0sXG4gICAgICAgIGJhc2U6IDEyLFxuICAgICAgICBoZWlnaHQ6IDEwLFxuICAgICAgICBsYWJlbDogJ0VBU1QgU1RSSVAnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhhemFyZHM6IFtcbiAgICAgIHsga2luZDogJ2NpcmNsZScsIGN4OiAtNSwgY3k6IDAsIHJhZGl1czogNCwgbGFiZWw6ICdST0NLIFNQSVJFJyB9LFxuICAgIF0sXG4gICAgZXh0ZW50SGFsZlc6IDE4LjAsXG4gICAgZXh0ZW50SGFsZkg6IDEzLjAsXG4gICAgdG9sZXJhbmNlUGN0OiAzLjAsXG4gICAgZGVmYXVsdEd1ZXNzUGN0OiA1MCxcbiAgICByb3ZlckxhbmRpbmdLbTogeyB4OiA2LjUsIHk6IDAgfSxcbiAgICBjYWxsb3V0czogW1xuICAgICAge1xuICAgICAgICBmcm9tOiB7IHg6IC0xNSwgeTogLTExLjMgfSxcbiAgICAgICAgdG86IHsgeDogMTUsIHk6IC0xMS4zIH0sXG4gICAgICAgIHRleHQ6ICdMID0gMzAga20nLFxuICAgICAgICBjb2xvcjogJ2JvdW5kJyxcbiAgICAgICAgbGFiZWxPZmZzZXQ6IHsgeDogMCwgeTogLTEuMSB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAxNi4zLCB5OiAtMTAgfSxcbiAgICAgICAgdG86IHsgeDogMTYuMywgeTogMTAgfSxcbiAgICAgICAgdGV4dDogJ1cgPSAyMCBrbScsXG4gICAgICAgIGNvbG9yOiAnYm91bmQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAxLjksIHk6IDAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZyb206IHsgeDogLTEzLCB5OiAtNy4xIH0sXG4gICAgICAgIHRvOiB7IHg6IDMsIHk6IC03LjEgfSxcbiAgICAgICAgdGV4dDogJzE2IGttJyxcbiAgICAgICAgY29sb3I6ICd0YXJnZXQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAwLCB5OiAtMS4wIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmcm9tOiB7IHg6IC0xMy45LCB5OiAtNiB9LFxuICAgICAgICB0bzogeyB4OiAtMTMuOSwgeTogNiB9LFxuICAgICAgICB0ZXh0OiAnMTIga20nLFxuICAgICAgICBjb2xvcjogJ3RhcmdldCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IC0xLjgsIHk6IDAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZyb206IHsgeDogMywgeTogMCB9LFxuICAgICAgICB0bzogeyB4OiAxMywgeTogMCB9LFxuICAgICAgICB0ZXh0OiAnaCA9IDEwIGttJyxcbiAgICAgICAgY29sb3I6ICd0YXJnZXQnLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAwLjQsIHk6IC0xLjIgfSxcbiAgICAgICAgZGFzaGVkOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZnJvbTogeyB4OiAtNSwgeTogMCB9LFxuICAgICAgICB0bzogeyB4OiAtMSwgeTogMCB9LFxuICAgICAgICB0ZXh0OiAnciA9IDQga20nLFxuICAgICAgICBjb2xvcjogJ2hhemFyZCcsXG4gICAgICAgIGxhYmVsT2Zmc2V0OiB7IHg6IDAsIHk6IDEuMyB9LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJyZWFrZG93bjogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ01haW4gUGFkIChSZWN0KScsXG4gICAgICAgIGZvcm11bGE6ICcxNiBcdTAwRDcgMTInLFxuICAgICAgICB2YWx1ZUttMjogMTkyLFxuICAgICAgICBraW5kOiAndGFyZ2V0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnRWFzdCBTdHJpcCAoVHJpYW5nbGUpJyxcbiAgICAgICAgZm9ybXVsYTogJ1x1MDBCRCBcdTAwRDcgMTIgXHUwMEQ3IDEwJyxcbiAgICAgICAgdmFsdWVLbTI6IDYwLFxuICAgICAgICBraW5kOiAndGFyZ2V0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnTWludXMgUm9jayBTcGlyZSAoQ2lyY2xlKScsXG4gICAgICAgIGZvcm11bGE6ICdcdTIyMTIgKFx1MDNDMCBcdTAwRDcgNFx1MDBCMiA9IDE2XHUwM0MwKScsXG4gICAgICAgIHZhbHVlS20yOiAtKFBJICogMTYpLFxuICAgICAgICBraW5kOiAnaGF6YXJkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSGlnaGxhbmRzIFJlZ2lvbiAoUmVjdCknLFxuICAgICAgICBmb3JtdWxhOiAnMzAgXHUwMEQ3IDIwJyxcbiAgICAgICAgdmFsdWVLbTI6IDYwMCxcbiAgICAgICAga2luZDogJ2JvdW5kJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSksXG5dO1xuIiwgImltcG9ydCB7XG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEsIFNlY3RvclByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2NyYXRlcl9kcm9wX29kZHNfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFNlY3RvcjogMSxcbiAgdG90YWxTY29yZTogMCxcbiAgc2VjdG9yczoge30sXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IHVubG9ja2VkID1cbiAgICB0eXBlb2YgcmF3LnVubG9ja2VkU2VjdG9yID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocmF3LnVubG9ja2VkU2VjdG9yKVxuICAgICAgPyBNYXRoLm1heCgxLCBNYXRoLm1pbig2LCBNYXRoLmZsb29yKHJhdy51bmxvY2tlZFNlY3RvcikpKVxuICAgICAgOiAxO1xuICBjb25zdCB0b3RhbFNjb3JlID1cbiAgICB0eXBlb2YgcmF3LnRvdGFsU2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxTY29yZSlcbiAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyYXcudG90YWxTY29yZSkpXG4gICAgICA6IDA7XG4gIGNvbnN0IHNlY3RvcnM6IFJlY29yZDxudW1iZXIsIFNlY3RvclByb2dyZXNzPiA9IHt9O1xuICBpZiAocmF3LnNlY3RvcnMgJiYgdHlwZW9mIHJhdy5zZWN0b3JzID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHJhdy5zZWN0b3JzKSkge1xuICAgICAgY29uc3QgaWQgPSBOdW1iZXIoayk7XG4gICAgICBpZiAoIU51bWJlci5pc0ludGVnZXIoaWQpIHx8IGlkIDwgMSB8fCBpZCA+IDYgfHwgIXYgfHwgdHlwZW9mIHYgIT09ICdvYmplY3QnKSB7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcCA9IHYgYXMgUGFydGlhbDxTZWN0b3JQcm9ncmVzcz47XG4gICAgICBzZWN0b3JzW2lkXSA9IHtcbiAgICAgICAgY2xlYXJlZDogQm9vbGVhbihwLmNsZWFyZWQpLFxuICAgICAgICBzdGFyczpcbiAgICAgICAgICB0eXBlb2YgcC5zdGFycyA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHAuc3RhcnMpXG4gICAgICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGguZmxvb3IocC5zdGFycykpKVxuICAgICAgICAgICAgOiAwLFxuICAgICAgICBiZXN0RXJyb3JQY3Q6XG4gICAgICAgICAgdHlwZW9mIHAuYmVzdEVycm9yUGN0ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocC5iZXN0RXJyb3JQY3QpXG4gICAgICAgICAgICA/IHAuYmVzdEVycm9yUGN0XG4gICAgICAgICAgICA6IG51bGwsXG4gICAgICB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRTZWN0b3I6IHVubG9ja2VkLFxuICAgIHRvdGFsU2NvcmUsXG4gICAgc2VjdG9ycyxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IGdldFNuYXBzaG90KCkgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgfSk7XG59XG4iLCAiaW1wb3J0IHR5cGUgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgZ2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU0VDVE9SUyB9IGZyb20gJy4uL3NlY3RvcnMnO1xuaW1wb3J0IHR5cGUge1xuICBTYXZlRGF0YSxcbiAgU2VjdG9yRGVmLFxuICBTaW1Db21wbGV0ZVBheWxvYWQsXG4gIFNpbUxpdmVVcGRhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTZWN0b3I6IChzZWN0b3JJZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblByZWRpY3Rpb25DaGFuZ2U6IChwY3Q6IG51bWJlcikgPT4gdm9pZDtcbiAgb25MYXVuY2hEcm9wczogKCkgPT4gdm9pZDtcbiAgb25SZXRyeVNlY3RvcjogKCkgPT4gdm9pZDtcbiAgb25OZXh0U2VjdG9yOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYnVzOiBFdmVudEVtaXR0ZXI7XG4gIHByaXZhdGUgY2I6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSBjdXJyZW50U2VjdG9yOiBTZWN0b3JEZWYgPSBTRUNUT1JTWzBdO1xuICBwcml2YXRlIHByZWRpY3RlZFBjdCA9IDUwO1xuICBwcml2YXRlIGlzU2ltdWxhdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHRpdGxlRGlzbWlzc2VkID0gZmFsc2U7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2VjdG9yQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWN0b3JUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VjdG9yVG9sOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWN0b3JTdWI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlUmVhZG91dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGludEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaGludERyYXdlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwcmVkVmFsdWVEaXNwbGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcmVkU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHByZWRJbnB1dDogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBwcmVkTWFya2VyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYXVuY2hCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmF0aW9IaXRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByYXRpb1BjdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmF0aW9GaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByYXRpb1N0YXR1czogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXN1bHRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRTdGFyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0U3VtbWFyeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0QnJlYWtkb3duOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRSZXRyeUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0TmV4dEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoYnVzOiBFdmVudEVtaXR0ZXIsIHNhdmU6IFNhdmVEYXRhLCBjYjogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5idXMgPSBidXM7XG4gICAgdGhpcy5zYXZlID0gc2F2ZTtcbiAgICB0aGlzLmNiID0gY2I7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucmVxKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5odWRSb290ID0gdGhpcy5yZXEoJ2h1ZC1yb290Jyk7XG4gICAgdGhpcy5zdGFydEJ0biA9IHRoaXMucmVxKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNlY3RvckJhciA9IHRoaXMucmVxKCdzZWN0b3ItYmFyJyk7XG4gICAgdGhpcy5zZWN0b3JUaXRsZSA9IHRoaXMucmVxKCdzZWN0b3ItdGl0bGUnKTtcbiAgICB0aGlzLnNlY3RvclRvbCA9IHRoaXMucmVxKCdzZWN0b3ItdG9sJyk7XG4gICAgdGhpcy5zZWN0b3JTdWIgPSB0aGlzLnJlcSgnc2VjdG9yLXN1YicpO1xuICAgIHRoaXMuc2NvcmVSZWFkb3V0ID0gdGhpcy5yZXEoJ3Njb3JlLXJlYWRvdXQnKTtcbiAgICB0aGlzLmhpbnRCdG4gPSB0aGlzLnJlcSgnYnRuLWhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmhpbnREcmF3ZXIgPSB0aGlzLnJlcSgnaGludC1kcmF3ZXInKTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLnJlcSgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucHJlZFZhbHVlRGlzcGxheSA9IHRoaXMucmVxKCdwcmVkLXZhbHVlJyk7XG4gICAgdGhpcy5wcmVkU2xpZGVyID0gdGhpcy5yZXEoJ3ByZWQtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnByZWRJbnB1dCA9IHRoaXMucmVxKCdwcmVkLWlucHV0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnByZWRNYXJrZXIgPSB0aGlzLnJlcSgncmF0aW8tcHJlZC1tYXJrZXInKTtcbiAgICB0aGlzLmxhdW5jaEJ0biA9IHRoaXMucmVxKCdidG4tbGF1bmNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnJhdGlvSGl0cyA9IHRoaXMucmVxKCdyYXRpby1oaXRzJyk7XG4gICAgdGhpcy5yYXRpb1BjdCA9IHRoaXMucmVxKCdyYXRpby1wY3QnKTtcbiAgICB0aGlzLnJhdGlvRmlsbCA9IHRoaXMucmVxKCdyYXRpby1maWxsJyk7XG4gICAgdGhpcy5yYXRpb1N0YXR1cyA9IHRoaXMucmVxKCdyYXRpby1zdGF0dXMnKTtcblxuICAgIHRoaXMucmVzdWx0TW9kYWwgPSB0aGlzLnJlcSgncmVzdWx0LW1vZGFsJyk7XG4gICAgdGhpcy5yZXN1bHRCYWRnZSA9IHRoaXMucmVxKCdyZXN1bHQtYmFkZ2UnKTtcbiAgICB0aGlzLnJlc3VsdFRpdGxlID0gdGhpcy5yZXEoJ3Jlc3VsdC10aXRsZScpO1xuICAgIHRoaXMucmVzdWx0U3RhcnMgPSB0aGlzLnJlcSgncmVzdWx0LXN0YXJzJyk7XG4gICAgdGhpcy5yZXN1bHRTdW1tYXJ5ID0gdGhpcy5yZXEoJ3Jlc3VsdC1zdW1tYXJ5Jyk7XG4gICAgdGhpcy5yZXN1bHRCcmVha2Rvd24gPSB0aGlzLnJlcSgncmVzdWx0LWJyZWFrZG93bicpO1xuICAgIHRoaXMucmVzdWx0UmV0cnlCdG4gPSB0aGlzLnJlcSgnYnRuLXJlc3VsdC1yZXRyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucmVzdWx0TmV4dEJ0biA9IHRoaXMucmVxKCdidG4tcmVzdWx0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyU2VjdG9yVGFicygpO1xuICAgIHRoaXMudXBkYXRlU2NvcmUoc2F2ZS50b3RhbFNjb3JlKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgSFVEIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZVN0YXJ0ID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMudGl0bGVEaXNtaXNzZWQpIHJldHVybjtcbiAgICAgIHRoaXMudGl0bGVEaXNtaXNzZWQgPSB0cnVlO1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydE1pc3Npb24oKTtcbiAgICB9O1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGhhbmRsZVN0YXJ0KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSBoYW5kbGVTdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wcmVkU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNTaW11bGF0aW5nKSByZXR1cm47XG4gICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KHRoaXMucHJlZFNsaWRlci52YWx1ZSk7XG4gICAgICB0aGlzLnNldFByZWRpY3Rpb24odmFsLCBmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnByZWRJbnB1dC5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc1NpbXVsYXRpbmcpIHJldHVybjtcbiAgICAgIGNvbnN0IHZhbCA9IHBhcnNlRmxvYXQodGhpcy5wcmVkSW5wdXQudmFsdWUpO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZSh2YWwpKSB7XG4gICAgICAgIHRoaXMuc2V0UHJlZGljdGlvbih2YWwsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wcmVkSW5wdXQudmFsdWUgPSB0aGlzLnByZWRpY3RlZFBjdC50b0ZpeGVkKDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRmluZS10dW5lICsvLSBidXR0b25zXG4gICAgY29uc3QgZmluZUJ0bnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtZGVsdGFdJyk7XG4gICAgZmluZUJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBjb25zdCBkZWx0YSA9IHBhcnNlRmxvYXQoYnRuLmRhdGFzZXQuZGVsdGEgfHwgJzAnKTtcbiAgICAgICAgdGhpcy5zZXRQcmVkaWN0aW9uKHRoaXMucHJlZGljdGVkUGN0ICsgZGVsdGEsIHRydWUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxhdW5jaEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmhpZGVSZXN1bHQoKTtcbiAgICAgIHRoaXMuY2Iub25MYXVuY2hEcm9wcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5oaW50QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBjb25zdCBvcGVuID0gdGhpcy5oaW50RHJhd2VyLmNsYXNzTGlzdC50b2dnbGUoJ29wZW4nKTtcbiAgICAgIHRoaXMuaGludEJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtZXhwYW5kZWQnLCBTdHJpbmcob3BlbikpO1xuICAgICAgdGhpcy5oaW50QnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG9wZW4pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgY2xvc2VIaW50QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50LWNsb3NlJyk7XG4gICAgY2xvc2VIaW50QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuaGludERyYXdlci5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICB0aGlzLmhpbnRCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWV4cGFuZGVkJywgJ2ZhbHNlJyk7XG4gICAgICB0aGlzLmhpbnRCdG4uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGdhbWVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXN1bHRSZXRyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuaGlkZVJlc3VsdCgpO1xuICAgICAgdGhpcy5jYi5vblJldHJ5U2VjdG9yKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc3VsdE5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmhpZGVSZXN1bHQoKTtcbiAgICAgIHRoaXMuY2Iub25OZXh0U2VjdG9yKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMudGl0bGVEaXNtaXNzZWQpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgaGFuZGxlU3RhcnQoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCA9PT0gdGhpcy5wcmVkSW5wdXQpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgdGhpcy5wcmVkSW5wdXQuYmx1cigpO1xuICAgICAgICAgIGlmICghdGhpcy5pc1NpbXVsYXRpbmcpIHRoaXMuY2Iub25MYXVuY2hEcm9wcygpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgJiYgIXRoaXMuaXNTaW11bGF0aW5nKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRQcmVkaWN0aW9uKHRoaXMucHJlZGljdGVkUGN0IC0gKGUuc2hpZnRLZXkgPyA1IDogMC41KSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgJiYgIXRoaXMuaXNTaW11bGF0aW5nKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRQcmVkaWN0aW9uKHRoaXMucHJlZGljdGVkUGN0ICsgKGUuc2hpZnRLZXkgPyA1IDogMC41KSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInKSAmJiAhdGhpcy5pc1NpbXVsYXRpbmcpIHtcbiAgICAgICAgaWYgKHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdvcGVuJykpIHJldHVybjtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNiLm9uTGF1bmNoRHJvcHMoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdoJyB8fCBlLmtleSA9PT0gJ0gnKSB7XG4gICAgICAgIHRoaXMuaGludEJ0bi5jbGljaygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5tdXRlQnRuLmNsaWNrKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBCdXMgbGlzdGVuZXJzXG4gICAgdGhpcy5idXMub24oJ3NpbTpsaXZlJywgKHU6IFNpbUxpdmVVcGRhdGUpID0+IHRoaXMub25TaW1MaXZlKHUpKTtcbiAgICB0aGlzLmJ1cy5vbignc2ltOmNvbXBsZXRlJywgKHJlczogU2ltQ29tcGxldGVQYXlsb2FkKSA9PiB0aGlzLm9uU2ltQ29tcGxldGUocmVzKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVNhdmUoc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmUgPSBzYXZlO1xuICAgIHRoaXMucmVuZGVyU2VjdG9yVGFicygpO1xuICAgIHRoaXMudXBkYXRlU2NvcmUoc2F2ZS50b3RhbFNjb3JlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTZWN0b3Ioc2VjdG9yOiBTZWN0b3JEZWYpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTZWN0b3IgPSBzZWN0b3I7XG4gICAgdGhpcy5pc1NpbXVsYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNlY3RvclRpdGxlLnRleHRDb250ZW50ID0gYCR7c2VjdG9yLmNvZGV9OiAke3NlY3Rvci5uYW1lfWA7XG4gICAgdGhpcy5zZWN0b3JUb2wudGV4dENvbnRlbnQgPSBgXHUwMEIxJHtzZWN0b3IudG9sZXJhbmNlUGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5zZWN0b3JTdWIudGV4dENvbnRlbnQgPSBzZWN0b3Iuc3VidGl0bGU7XG4gICAgdGhpcy5zZXRQcmVkaWN0aW9uKHNlY3Rvci5kZWZhdWx0R3Vlc3NQY3QsIHRydWUpO1xuICAgIHRoaXMucmVzZXRSYXRpb01ldGVyKCk7XG4gICAgdGhpcy5oaWRlUmVzdWx0KCk7XG4gICAgdGhpcy5zZXRDb250cm9sc0Rpc2FibGVkKGZhbHNlKTtcbiAgICB0aGlzLnJlbmRlclNlY3RvclRhYnMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQcmVkaWN0aW9uKHBjdDogbnVtYmVyLCBub3RpZnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHBjdCkpICogMTApIC8gMTA7XG4gICAgdGhpcy5wcmVkaWN0ZWRQY3QgPSBjbGFtcGVkO1xuICAgIHRoaXMucHJlZFZhbHVlRGlzcGxheS50ZXh0Q29udGVudCA9IGAke2NsYW1wZWQudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLnByZWRTbGlkZXIudmFsdWUgPSBTdHJpbmcoY2xhbXBlZCk7XG4gICAgdGhpcy5wcmVkSW5wdXQudmFsdWUgPSBjbGFtcGVkLnRvRml4ZWQoMSk7XG4gICAgdGhpcy5wcmVkTWFya2VyLnN0eWxlLmxlZnQgPSBgJHtjbGFtcGVkfSVgO1xuICAgIGlmIChub3RpZnkpIHtcbiAgICAgIHRoaXMuY2Iub25QcmVkaWN0aW9uQ2hhbmdlKGNsYW1wZWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNiLm9uUHJlZGljdGlvbkNoYW5nZShjbGFtcGVkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0UHJlZGljdGlvbigpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnByZWRpY3RlZFBjdDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTaW11bGF0aW5nKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNTaW11bGF0aW5nID0gYWN0aXZlO1xuICAgIHRoaXMuc2V0Q29udHJvbHNEaXNhYmxlZChhY3RpdmUpO1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIHRoaXMubGF1bmNoQnRuLnRleHRDb250ZW50ID0gJ1NJTVVMQVRJTkcgNTAwIERST1BTXHUyMDI2JztcbiAgICAgIHRoaXMucmF0aW9TdGF0dXMudGV4dENvbnRlbnQgPSAnVEVMRU1FVFJZIExJVkUgXHUyMDE0IFRSQUNLSU5HIFBBUkFDSFVURVMnO1xuICAgICAgdGhpcy5yYXRpb1N0YXR1cy5jbGFzc05hbWUgPSAncmF0aW8tc3RhdHVzIGxpdmUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhdW5jaEJ0bi50ZXh0Q29udGVudCA9ICdMQVVOQ0ggNTAwIERST1BTJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldENvbnRyb2xzRGlzYWJsZWQoZGlzYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnByZWRTbGlkZXIuZGlzYWJsZWQgPSBkaXNhYmxlZDtcbiAgICB0aGlzLnByZWRJbnB1dC5kaXNhYmxlZCA9IGRpc2FibGVkO1xuICAgIHRoaXMubGF1bmNoQnRuLmRpc2FibGVkID0gZGlzYWJsZWQ7XG4gICAgY29uc3QgZmluZUJ0bnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtZGVsdGFdJyk7XG4gICAgZmluZUJ0bnMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi5kaXNhYmxlZCA9IGRpc2FibGVkO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldFJhdGlvTWV0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yYXRpb0hpdHMudGV4dENvbnRlbnQgPSAnMCAvIDUwMCc7XG4gICAgdGhpcy5yYXRpb1BjdC50ZXh0Q29udGVudCA9ICctLS4tJSc7XG4gICAgdGhpcy5yYXRpb0ZpbGwuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgIHRoaXMucmF0aW9TdGF0dXMudGV4dENvbnRlbnQgPSAnU0VUIFBSRURJQ1RJT04gJiBMQVVOQ0ggUFJPQkVTJztcbiAgICB0aGlzLnJhdGlvU3RhdHVzLmNsYXNzTmFtZSA9ICdyYXRpby1zdGF0dXMnO1xuICB9XG5cbiAgcHJpdmF0ZSBvblNpbUxpdmUodTogU2ltTGl2ZVVwZGF0ZSk6IHZvaWQge1xuICAgIHRoaXMucmF0aW9IaXRzLnRleHRDb250ZW50ID0gYCR7dS5oaXRzfSAvICR7dS5sYW5kZWR9YDtcbiAgICB0aGlzLnJhdGlvUGN0LnRleHRDb250ZW50ID1cbiAgICAgIHUubGFuZGVkID4gMCA/IGAke3UuZW1waXJpY2FsUGN0LnRvRml4ZWQoMSl9JWAgOiAnLS0uLSUnO1xuICAgIHRoaXMucmF0aW9GaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCB1LmVtcGlyaWNhbFBjdCl9JWA7XG4gIH1cblxuICBwcml2YXRlIG9uU2ltQ29tcGxldGUocmVzOiBTaW1Db21wbGV0ZVBheWxvYWQpOiB2b2lkIHtcbiAgICB0aGlzLmlzU2ltdWxhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2V0Q29udHJvbHNEaXNhYmxlZChmYWxzZSk7XG4gICAgdGhpcy5sYXVuY2hCdG4udGV4dENvbnRlbnQgPSAnTEFVTkNIIDUwMCBEUk9QUyc7XG5cbiAgICB0aGlzLnJhdGlvSGl0cy50ZXh0Q29udGVudCA9IGAke3Jlcy5oaXRzfSAvICR7cmVzLnRvdGFsfWA7XG4gICAgdGhpcy5yYXRpb1BjdC50ZXh0Q29udGVudCA9IGAke3Jlcy5lbXBpcmljYWxQY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLnJhdGlvRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgcmVzLmVtcGlyaWNhbFBjdCl9JWA7XG5cbiAgICBpZiAocmVzLnN1Y2Nlc3MpIHtcbiAgICAgIHRoaXMucmF0aW9TdGF0dXMudGV4dENvbnRlbnQgPSBgTE9DS0VEIE9OISBFWEFDVCAke3Jlcy5leGFjdFBjdC50b0ZpeGVkKDEpfSVgO1xuICAgICAgdGhpcy5yYXRpb1N0YXR1cy5jbGFzc05hbWUgPSAncmF0aW8tc3RhdHVzIHN1Y2Nlc3MnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJhdGlvU3RhdHVzLnRleHRDb250ZW50ID0gYE9GRiBUQVJHRVQgQlkgJHtyZXMuZXJyb3JQY3QudG9GaXhlZCgxKX0lIFx1MjAxNCBBREpVU1QgJiBSRVRSWWA7XG4gICAgICB0aGlzLnJhdGlvU3RhdHVzLmNsYXNzTmFtZSA9ICdyYXRpby1zdGF0dXMgZmFpbCc7XG4gICAgfVxuXG4gICAgLy8gUG9wdWxhdGUgcmVzdWx0IGJyZWFrZG93biBjYXJkXG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdzdWNjZXNzJywgcmVzLnN1Y2Nlc3MpO1xuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnZmFpbCcsICFyZXMuc3VjY2Vzcyk7XG5cbiAgICB0aGlzLnJlc3VsdEJhZGdlLnRleHRDb250ZW50ID0gcmVzLnN1Y2Nlc3NcbiAgICAgID8gJ0xBTkRJTkcgT0REUyBMT0NLRUQnXG4gICAgICA6ICdSRUNBTElCUkFUSU9OIE5FRURFRCc7XG4gICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IHJlcy5zdWNjZXNzXG4gICAgICA/IGAke3RoaXMuY3VycmVudFNlY3Rvci5uYW1lfSBDbGVhcmVkIWBcbiAgICAgIDogJ1ByZWRpY3Rpb24gT3V0c2lkZSBUb2xlcmFuY2UnO1xuXG4gICAgdGhpcy5yZXN1bHRTdGFycy50ZXh0Q29udGVudCA9IHJlcy5zdWNjZXNzXG4gICAgICA/ICdcdTI2MDUnLnJlcGVhdChyZXMuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSByZXMuc3RhcnMpXG4gICAgICA6ICcnO1xuICAgIHRoaXMucmVzdWx0U3RhcnMuc3R5bGUuZGlzcGxheSA9IHJlcy5zdWNjZXNzID8gJ2Jsb2NrJyA6ICdub25lJztcblxuICAgIHRoaXMucmVzdWx0U3VtbWFyeS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwia1wiPllPVVIgUFJFRElDVElPTjwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ2XCI+JHtyZXMucHJlZGljdGVkUGN0LnRvRml4ZWQoMSl9JTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbCBoaWdobGlnaHRcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJrXCI+RVhBQ1QgR0VPTUVUUklDPC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInZcIj4ke3Jlcy5leGFjdFBjdC50b0ZpeGVkKDEpfSU8L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJrXCI+NTAwLURST1AgUkFUSU88L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidlwiPiR7cmVzLmVtcGlyaWNhbFBjdC50b0ZpeGVkKDEpfSU8L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgLy8gQXJlYSBmb3JtdWxhIGJyZWFrZG93blxuICAgIGNvbnN0IHJvd3NIdG1sID0gdGhpcy5jdXJyZW50U2VjdG9yLmJyZWFrZG93blxuICAgICAgLm1hcCgoc3RlcCkgPT4ge1xuICAgICAgICBjb25zdCBzaWduID0gc3RlcC52YWx1ZUttMiA8IDAgPyAnXHUyMjEyJyA6ICcnO1xuICAgICAgICBjb25zdCBhYnNWYWwgPSBNYXRoLmFicyhzdGVwLnZhbHVlS20yKS50b0ZpeGVkKDIpO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiZC1yb3cgJHtzdGVwLmtpbmR9XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJkLWxhYmVsXCI+JHtzdGVwLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmQtZm9ybXVsYVwiPiR7c3RlcC5mb3JtdWxhfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmQtdmFsXCI+JHtzaWdufSR7YWJzVmFsfSBrbVx1MDBCMjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLnJlc3VsdEJyZWFrZG93bi5pbm5lckhUTUwgPSBgXG4gICAgICAke3Jvd3NIdG1sfVxuICAgICAgPGRpdiBjbGFzcz1cImJkLXRvdGFsXCI+XG4gICAgICAgIDxzcGFuPlRhcmdldCAvIFRvdGFsPC9zcGFuPlxuICAgICAgICA8c3Bhbj4ke3RoaXMuY3VycmVudFNlY3Rvci50YXJnZXRBcmVhS20yLnRvRml4ZWQoMil9IFx1MDBGNyAke3RoaXMuY3VycmVudFNlY3Rvci50b3RhbEFyZWFLbTIudG9GaXhlZCgyKX0gPSA8c3Ryb25nPiR7cmVzLmV4YWN0UGN0LnRvRml4ZWQoMSl9JTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBoYXNOZXh0ID0gcmVzLnN1Y2Nlc3MgJiYgdGhpcy5jdXJyZW50U2VjdG9yLmlkIDwgU0VDVE9SUy5sZW5ndGg7XG4gICAgdGhpcy5yZXN1bHROZXh0QnRuLnN0eWxlLmRpc3BsYXkgPSBoYXNOZXh0ID8gJ2lubGluZS1mbGV4JyA6ICdub25lJztcbiAgICB0aGlzLnJlc3VsdFJldHJ5QnRuLnRleHRDb250ZW50ID0gcmVzLnN1Y2Nlc3MgPyAnUkVQTEFZIFNFQ1RPUicgOiAnQURKVVNUICYgUkVUUlknO1xuXG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGhpZGVSZXN1bHQoKTogdm9pZCB7XG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNlY3RvclRhYnMoKTogdm9pZCB7XG4gICAgdGhpcy5zZWN0b3JCYXIuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzIG9mIFNFQ1RPUlMpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gcy5pZCA8PSB0aGlzLnNhdmUudW5sb2NrZWRTZWN0b3I7XG4gICAgICBjb25zdCBwcm9nID0gdGhpcy5zYXZlLnNlY3RvcnNbcy5pZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3NlY3Rvci1waWxsJztcbiAgICAgIGlmIChzLmlkID09PSB0aGlzLmN1cnJlbnRTZWN0b3IuaWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIGlmIChwcm9nPy5jbGVhcmVkKSBidG4uY2xhc3NMaXN0LmFkZCgnY2xlYXJlZCcpO1xuICAgICAgaWYgKCF1bmxvY2tlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2xvY2tlZCcpO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLnRpdGxlID0gdW5sb2NrZWQgPyBgJHtzLmNvZGV9OiAke3MubmFtZX1gIDogYENsZWFyIFNlY3RvciAke3MuaWQgLSAxfSB0byB1bmxvY2tgO1xuXG4gICAgICBjb25zdCBzdGFyVGFnID0gcHJvZz8uY2xlYXJlZCA/IGAgXHUyNjA1JHtwcm9nLnN0YXJzfWAgOiB1bmxvY2tlZCA/ICcnIDogJyBcdUQ4M0RcdUREMTInO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYFMke3MuaWR9JHtzdGFyVGFnfWA7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCF1bmxvY2tlZCB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNiLm9uU2VsZWN0U2VjdG9yKHMuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnNlY3RvckJhci5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVSZWFkb3V0LnRleHRDb250ZW50ID0gYFNDT1JFICR7c2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSBnYW1lQXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nO1xuICAgIHRoaXMubXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdtdXRlZCcsIG11dGVkKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0QsZUFBTztBQUFBLE1BQ1Q7QUFTQSxlQUFTLFdBQVcsU0FBUyxLQUFLO0FBQ2hDLFlBQUksRUFBRSxRQUFRLGlCQUFpQixFQUFHLFNBQVEsVUFBVSxJQUFJLE9BQU87QUFBQSxZQUMxRCxRQUFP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QUksV0FBVyxFQUFFLElBQUk7QUFDN0QsYUFBTyxLQUFLLE1BQU0sU0FBUyxJQUFJO0FBQy9CLGFBQU8sS0FBSyxNQUFNLE9BQU8sSUFBSTtBQUFBLElBQy9CO0FBRUEsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsUUFDTixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLGdCQUFnQixLQUFLO0FBQUEsUUFDckIsY0FBYztBQUFBLFFBQ2QsVUFBVSxLQUFLLE1BQU0sUUFBUSxDQUFDLEVBQUUsV0FBVyxFQUFFLElBQUk7QUFBQSxRQUNqRCxRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsUUFDTixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxJQUFJLFNBQXVCO0FBQ3pCLFlBQUksT0FBUTtBQUNaLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxLQUFLLENBQUM7QUFDcEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLG1CQUFTLGVBQWUsRUFBRTtBQUFBLFFBQzVCO0FBQ0Esd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFFBQWM7QUFDWixpQkFBUztBQUNULGFBQUssTUFBTSxNQUFNLGNBQWM7QUFBQSxNQUNqQztBQUFBLE1BQ0EsU0FBZTtBQUNiLGlCQUFTO0FBQ1QsYUFBSyxNQUFNLE9BQU8sY0FBYztBQUFBLE1BQ2xDO0FBQUEsTUFDQSxhQUFhLElBQWtCO0FBQzdCLGNBQU0sVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksUUFBUSxRQUFRLEVBQUUsQ0FBQztBQUN4RCwwQkFBa0I7QUFDbEIsY0FBTSxNQUFNLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLE9BQU8sS0FBSyxRQUFRLENBQUM7QUFDOUQsaUJBQVMsUUFBUSxTQUFTO0FBQzFCLGlCQUFTLFdBQVcsSUFBSSxFQUFFO0FBQzFCLGdCQUFRLFVBQVUsR0FBRztBQUNyQix3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsY0FBYyxLQUFtQjtBQUMvQixnQkFBUSxjQUFjLEtBQUssSUFBSTtBQUMvQix3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsY0FBb0I7QUFDbEIsY0FBTSxNQUFNLFFBQVEsY0FBYztBQUNsQyxnQkFBUSxjQUFjLElBQUk7QUFDMUIsaUJBQVMsZ0JBQWdCLEdBQUc7QUFDNUIsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJzaWduIiwgIlBoYXNlciJdCn0K
