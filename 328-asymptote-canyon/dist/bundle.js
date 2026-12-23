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

  // ../tmp/pf-build-phaser-shim-mY0Hxx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-mY0Hxx/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm: "assets/audio/cyber_canyon_bgm.mp3",
    boost: "assets/audio/sfx_boost.wav",
    portal: "assets/audio/sfx_portal.wav",
    fracture: "assets/audio/sfx_fracture.wav",
    scan_ok: "assets/audio/sfx_scan_ok.wav",
    scan_err: "assets/audio/sfx_scan_err.wav",
    clear: "assets/audio/sfx_section_clear.wav",
    shard: "assets/audio/sfx_shard.wav",
    click: "assets/audio/sfx_ui_click.wav"
  };
  var AudioController = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muted: initialMuted,
        muteStorageKey: "asymptote_canyon_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async unlockAndStart() {
      try {
        await this.manager.unlock();
        if (!this.loaded) {
          if (!this.loadingPromise) {
            this.loadingPromise = this.manager.load(TRACKS).then(() => {
              this.loaded = true;
            }).catch(() => {
              this.loaded = false;
            });
          }
          await this.loadingPromise;
        }
        if (this.loaded && !this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.38, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(key, opts) {
      if (!this.loaded) return;
      try {
        this.manager.playSfx(key, opts);
      } catch {
      }
    }
    toggleMute() {
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/CanyonScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/sectors.ts
  var RATIONAL_SECTORS = [
    {
      id: 1,
      name: "Hyperbolic Rift",
      subtitle: "Simple Vertical & Horizontal Asymptote",
      numDisplay: "2",
      denDisplay: "x - 3",
      numFactored: "2",
      denFactored: "x - 3",
      evalFn: (x) => 2 / (x - 3),
      xMin: -3,
      xMax: 11,
      yMin: -6,
      yMax: 6,
      verticalAsymptotes: [
        { x: 3, gapSide: "bottom", gapCenterY: -3.2, gapHalfHeight: 1.85, label: "VA: x = 3" }
      ],
      holes: [],
      horizontalAsymptote: {
        y: 0,
        label: "HA: y = 0",
        degreeRule: "deg(N) < deg(D) \u2192 y = 0"
      },
      scanQuestions: [
        {
          id: "s1_va",
          prompt: "Where is the impassable Vertical Asymptote force field?",
          options: ["x = 3 (zero of denominator)", "x = -3", "x = 2", "No vertical asymptote"],
          correctIndex: 0,
          hint: "Set the denominator equal to zero: x - 3 = 0 \u2192 x = 3.",
          revealType: "singularities"
        },
        {
          id: "s1_ha",
          prompt: "Compare leading degrees to lock the Horizontal Asymptote rail:",
          options: ["y = 0 (deg N < deg D)", "y = 2 (deg N = deg D)", "y = 3", "None (deg N > deg D)"],
          correctIndex: 0,
          hint: "Numerator degree is 0, denominator degree is 1 \u2192 HA is y = 0.",
          revealType: "horizontal"
        }
      ]
    },
    {
      id: 2,
      name: "Canceled Conduit",
      subtitle: "Removable Hole-Portal Shortcut",
      numDisplay: "x\xB2 - 4",
      denDisplay: "x - 2",
      numFactored: "(x - 2)(x + 2)",
      denFactored: "(x - 2)",
      evalFn: (x) => (x + 2) * 0.65 - 1.2,
      xMin: -3,
      xMax: 10,
      yMin: -6,
      yMax: 6,
      verticalAsymptotes: [],
      holes: [
        { x: 2, y: 1.4, warpToX: 6.2, label: "HOLE: x = 2" }
      ],
      horizontalAsymptote: {
        y: null,
        label: "HA: None (Slant)",
        degreeRule: "deg(N) > deg(D) \u2192 No Horizontal Rail"
      },
      scanQuestions: [
        {
          id: "s2_hole",
          prompt: "Factor (x\xB2 - 4)/(x - 2). What happens at x = 2?",
          options: ["Removable Hole-Portal (factor cancels)", "Vertical Asymptote Wall", "Horizontal Asymptote", "x-intercept"],
          correctIndex: 0,
          hint: "(x - 2) appears in both numerator and denominator, so it cancels into a Hole-Portal!",
          revealType: "singularities"
        },
        {
          id: "s2_ha",
          prompt: "Compare leading degrees: deg(N) = 2, deg(D) = 1. Horizontal Asymptote?",
          options: ["None (deg N > deg D)", "y = 0", "y = 1", "y = -2"],
          correctIndex: 0,
          hint: "When numerator degree exceeds denominator degree, there is no horizontal asymptote.",
          revealType: "horizontal"
        }
      ]
    },
    {
      id: 3,
      name: "Twin Pole Gorge",
      subtitle: "Hole-Portal + Vertical Asymptote + Equal Degrees",
      numDisplay: "2x\xB2 - 2x - 12",
      denDisplay: "x\xB2 - 9",
      numFactored: "2(x - 3)(x + 2)",
      denFactored: "(x - 3)(x + 3)",
      evalFn: (x) => 2 * (x + 2) / (x + 3),
      xMin: -7,
      xMax: 10,
      yMin: -6,
      yMax: 6,
      verticalAsymptotes: [
        { x: -3, gapSide: "top", gapCenterY: 3.3, gapHalfHeight: 1.85, label: "VA: x = -3" }
      ],
      holes: [
        { x: 3, y: 10 / 6, warpToX: 7.4, label: "HOLE: x = 3" }
      ],
      horizontalAsymptote: {
        y: 2,
        label: "HA: y = 2",
        degreeRule: "deg(N) = deg(D) \u2192 y = 2/1 = 2"
      },
      scanQuestions: [
        {
          id: "s3_sing",
          prompt: "Classify x = -3 and x = 3 from the factored form:",
          options: ["VA at x = -3, Hole at x = 3", "Hole at x = -3, VA at x = 3", "VAs at both x = \xB13", "Holes at both x = \xB13"],
          correctIndex: 0,
          hint: "(x - 3) cancels \u2192 Hole at x = 3; (x + 3) stays in denominator \u2192 VA at x = -3.",
          revealType: "singularities"
        },
        {
          id: "s3_ha",
          prompt: "Both degrees are 2. Lock the Horizontal Asymptote guide rail:",
          options: ["y = 2 (ratio 2/1)", "y = 0", "y = -3", "None"],
          correctIndex: 0,
          hint: "Divide leading coefficients: 2 / 1 = 2 \u2192 HA rail at y = 2.",
          revealType: "horizontal"
        }
      ]
    },
    {
      id: 4,
      name: "Horizon Rail",
      subtitle: "Elevated Guide Rail & Steep Asymptote",
      numDisplay: "3x - 3",
      denDisplay: "x - 2",
      numFactored: "3(x - 1)",
      denFactored: "(x - 2)",
      evalFn: (x) => (3 * x - 3) / (x - 2),
      xMin: -4,
      xMax: 11,
      yMin: -6,
      yMax: 7,
      verticalAsymptotes: [
        { x: 2, gapSide: "bottom", gapCenterY: -2.8, gapHalfHeight: 1.8, label: "VA: x = 2" }
      ],
      holes: [],
      horizontalAsymptote: {
        y: 3,
        label: "HA: y = 3",
        degreeRule: "deg(N) = deg(D) \u2192 y = 3/1 = 3"
      },
      scanQuestions: [
        {
          id: "s4_va",
          prompt: "Locate the Vertical Asymptote wall for (3x - 3)/(x - 2):",
          options: ["x = 2", "x = 1", "x = 3", "Hole at x = 2"],
          correctIndex: 0,
          hint: "x - 2 does not cancel with 3(x - 1), so x = 2 is a Vertical Asymptote.",
          revealType: "singularities"
        },
        {
          id: "s4_ha",
          prompt: "What is the Horizontal Asymptote rail height?",
          options: ["y = 3", "y = 0", "y = -1.5", "None"],
          correctIndex: 0,
          hint: "Leading terms are 3x and 1x \u2192 equal degree \u2192 y = 3/1 = 3.",
          revealType: "horizontal"
        }
      ]
    },
    {
      id: 5,
      name: "Dual Singularity",
      subtitle: "Twin Vertical Force Fields",
      numDisplay: "4",
      denDisplay: "x\xB2 - x - 6",
      numFactored: "4",
      denFactored: "(x + 2)(x - 3)",
      evalFn: (x) => 4 / ((x + 2) * (x - 3)),
      xMin: -6,
      xMax: 10,
      yMin: -6,
      yMax: 6,
      verticalAsymptotes: [
        { x: -2, gapSide: "top", gapCenterY: 3.1, gapHalfHeight: 1.75, label: "VA: x = -2" },
        { x: 3, gapSide: "bottom", gapCenterY: -3.1, gapHalfHeight: 1.75, label: "VA: x = 3" }
      ],
      holes: [],
      horizontalAsymptote: {
        y: 0,
        label: "HA: y = 0",
        degreeRule: "deg(N) < deg(D) \u2192 y = 0"
      },
      scanQuestions: [
        {
          id: "s5_va",
          prompt: "Factor x\xB2 - x - 6 to locate BOTH Vertical Asymptote walls:",
          options: ["x = -2 and x = 3", "x = 2 and x = -3", "x = -1 and x = 6", "Only x = 3"],
          correctIndex: 0,
          hint: "x\xB2 - x - 6 = (x + 2)(x - 3) \u2192 VAs at x = -2 and x = 3.",
          revealType: "singularities"
        },
        {
          id: "s5_ha",
          prompt: "Predict the Horizontal Asymptote guide rail:",
          options: ["y = 0 (deg N < deg D)", "y = 4", "y = -6", "None"],
          correctIndex: 0,
          hint: "Constant numerator (degree 0) over quadratic (degree 2) \u2192 y = 0.",
          revealType: "horizontal"
        }
      ]
    },
    {
      id: 6,
      name: "Factor Spire",
      subtitle: "Quadratic Factoring & Shortcut Warp",
      numDisplay: "x\xB2 - x - 6",
      denDisplay: "x\xB2 - 4x + 3",
      numFactored: "(x - 3)(x + 2)",
      denFactored: "(x - 3)(x - 1)",
      evalFn: (x) => (x + 2) / (x - 1),
      xMin: -4,
      xMax: 10,
      yMin: -6,
      yMax: 6,
      verticalAsymptotes: [
        { x: 1, gapSide: "bottom", gapCenterY: -3, gapHalfHeight: 1.75, label: "VA: x = 1" }
      ],
      holes: [
        { x: 3, y: 2.5, warpToX: 7.5, label: "HOLE: x = 3" }
      ],
      horizontalAsymptote: {
        y: 1,
        label: "HA: y = 1",
        degreeRule: "deg(N) = deg(D) \u2192 y = 1/1 = 1"
      },
      scanQuestions: [
        {
          id: "s6_sing",
          prompt: "Identify the Hole-Portal and the Vertical Asymptote:",
          options: ["Hole at x = 3, VA at x = 1", "VA at x = 3, Hole at x = 1", "Hole at x = -2, VA at x = 3", "VAs at x = 1 and x = 3"],
          correctIndex: 0,
          hint: "(x - 3) cancels into a Hole-Portal at (3, 2.5); (x - 1) remains a VA wall.",
          revealType: "singularities"
        },
        {
          id: "s6_ha",
          prompt: "Lock the Horizontal Asymptote guide rail:",
          options: ["y = 1", "y = 0", "y = -2", "y = 3"],
          correctIndex: 0,
          hint: "Leading terms are x\xB2 / x\xB2 \u2192 ratio 1/1 \u2192 HA rail at y = 1.",
          revealType: "horizontal"
        }
      ]
    },
    {
      id: 7,
      name: "Sum Conduit",
      subtitle: "Rational Addition \u2192 Common Denominator",
      numDisplay: "1/(x-2) + 2/(x+3)",
      denDisplay: "Combine",
      numFactored: "3x - 1",
      denFactored: "(x - 2)(x + 3)",
      evalFn: (x) => (3 * x - 1) / ((x - 2) * (x + 3)),
      xMin: -7,
      xMax: 10,
      yMin: -6,
      yMax: 6,
      verticalAsymptotes: [
        { x: -3, gapSide: "top", gapCenterY: 3.2, gapHalfHeight: 1.75, label: "VA: x = -3" },
        { x: 2, gapSide: "bottom", gapCenterY: -3.2, gapHalfHeight: 1.75, label: "VA: x = 2" }
      ],
      holes: [],
      horizontalAsymptote: {
        y: 0,
        label: "HA: y = 0",
        degreeRule: "deg(N)=1 < deg(D)=2 \u2192 y = 0"
      },
      scanQuestions: [
        {
          id: "s7_op",
          prompt: "Combine 1/(x-2) + 2/(x+3). What are the Vertical Asymptotes?",
          options: ["x = -3 and x = 2", "x = 3 and x = -2", "Only x = 1/3", "Hole at x = 2"],
          correctIndex: 0,
          hint: "Common denominator is (x - 2)(x + 3), giving VAs at x = -3 and x = 2.",
          revealType: "singularities"
        },
        {
          id: "s7_ha",
          prompt: "For (3x - 1)/((x - 2)(x + 3)), where is the Horizontal Rail?",
          options: ["y = 0 (deg 1 < deg 2)", "y = 3", "y = 1", "None"],
          correctIndex: 0,
          hint: "Numerator degree 1 < denominator degree 2 \u2192 HA rail at y = 0.",
          revealType: "horizontal"
        }
      ]
    },
    {
      id: 8,
      name: "Apex Asymptote",
      subtitle: "Final Gauntlet: Twin VAs + Hole-Portal",
      numDisplay: "2x\xB2 + 6x - 8",
      denDisplay: "(x-1)(x-3)(x+2)",
      numFactored: "2(x - 1)(x + 4)",
      denFactored: "(x - 1)(x - 3)(x + 2)",
      evalFn: (x) => 2 * (x + 4) / ((x - 3) * (x + 2)),
      xMin: -6,
      xMax: 10,
      yMin: -6,
      yMax: 6,
      verticalAsymptotes: [
        { x: -2, gapSide: "top", gapCenterY: 3.1, gapHalfHeight: 1.7, label: "VA: x = -2" },
        { x: 3, gapSide: "bottom", gapCenterY: -3, gapHalfHeight: 1.7, label: "VA: x = 3" }
      ],
      holes: [
        { x: 1, y: -5 / 3, warpToX: 5.8, label: "HOLE: x = 1" }
      ],
      horizontalAsymptote: {
        y: 0,
        label: "HA: y = 0",
        degreeRule: "deg(N)=2 < deg(D)=3 \u2192 y = 0"
      },
      scanQuestions: [
        {
          id: "s8_sing",
          prompt: "Final Calibration: Which x-value opens a Hole-Portal shortcut?",
          options: ["x = 1 (cancels out)", "x = -2", "x = 3", "x = -4"],
          correctIndex: 0,
          hint: "(x - 1) cancels from numerator and denominator, opening a warp tunnel past x = 3!",
          revealType: "singularities"
        },
        {
          id: "s8_ha",
          prompt: "Final Rail Check: deg(N) = 2, deg(D) = 3 \u2192 Horizontal Asymptote?",
          options: ["y = 0", "y = 2", "y = -1", "None"],
          correctIndex: 0,
          hint: "Denominator has higher degree (3 > 2), so the Horizontal Guide Rail is y = 0.",
          revealType: "horizontal"
        }
      ]
    }
  ];

  // src/scenes/CanyonScene.ts
  var MAX_LIVES = 3;
  var VIEW_MATH_WIDTH = 12;
  var SKIFF_VIEW_FRAC = 0.24;
  var CanyonScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    onSaveMilestone;
    // Parallax layers
    bgSky;
    bgFar;
    bgNear;
    // Graphics layers
    gridGfx;
    worldGfx;
    trailGfx;
    fxGfx;
    // Sprites
    skiff;
    portalSprites = [];
    axisLabels = [];
    featureLabels = [];
    haLabel = null;
    callouts = [];
    // Input
    keyUp;
    keyDown;
    keyW;
    keyS;
    pointerActive = false;
    pointerTargetScreenY = 0;
    // Viewport
    viewW = 1280;
    viewH = 720;
    // Game state
    phase = "title";
    sectorIndex = 0;
    scanQuestionIndex = 0;
    scanLockTimer = 0;
    singularitiesRevealed = false;
    horizontalRevealed = false;
    score = 0;
    highScore = 0;
    lives = MAX_LIVES;
    nearMissCount = 0;
    holeWarpCount = 0;
    scanBonuses = 0;
    // Skiff physics in math coordinates
    skiffX = -3;
    skiffY = 0;
    skiffVy = 0;
    baseSpeed = 1.65;
    // math units per second
    boostTimer = 0;
    warpTimer = 0;
    warpStartX = 0;
    warpTargetX = 0;
    warpStartY = 0;
    warpTargetY = 0;
    invulnTimer = 0;
    railSyncTimer = 0;
    rewindTimer = 0;
    rewindFromX = 0;
    rewindFromY = 0;
    // Per-sector runtime tracking
    passedVAs = /* @__PURE__ */ new Set();
    usedHoles = /* @__PURE__ */ new Set();
    shards = [];
    sparks = [];
    trail = [];
    animClock = 0;
    isPaused = false;
    constructor() {
      super({ key: "CanyonScene" });
    }
    initServices(audio, ui, initialHighScore, onSaveMilestone) {
      this.audio = audio;
      this.ui = ui;
      this.highScore = initialHighScore;
      this.onSaveMilestone = onSaveMilestone;
    }
    preload() {
      this.load.image("canyon_sky", "assets/backgrounds/canyon_sky.png");
      this.load.image("canyon_far", "assets/backgrounds/canyon_far.png");
      this.load.image("canyon_near", "assets/backgrounds/canyon_near.png");
      this.load.image("hover_skiff", "assets/sprites/hover_skiff.png");
      this.load.image("hole_portal", "assets/sprites/hole_portal.png");
    }
    create() {
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      this.portalSprites = [];
      this.axisLabels = [];
      this.featureLabels = [];
      this.callouts = [];
      this.sparks = [];
      this.trail = [];
      this.isPaused = false;
      this.pointerActive = false;
      this.pointerTargetScreenY = 0;
      this.bgSky = this.add.tileSprite(0, 0, this.viewW, this.viewH, "canyon_sky").setOrigin(0, 0).setDepth(0);
      this.bgFar = this.add.tileSprite(0, 0, this.viewW, this.viewH, "canyon_far").setOrigin(0, 0).setDepth(1);
      this.bgNear = this.add.tileSprite(0, 0, this.viewW, this.viewH, "canyon_near").setOrigin(0, 0).setDepth(2);
      this.gridGfx = this.add.graphics().setDepth(3);
      this.worldGfx = this.add.graphics().setDepth(5);
      this.trailGfx = this.add.graphics().setDepth(6);
      this.fxGfx = this.add.graphics().setDepth(9);
      this.skiff = this.add.image(this.viewW * SKIFF_VIEW_FRAC, this.viewH * 0.5, "hover_skiff");
      this.skiff.setOrigin(270 / 512, 77 / 128);
      this.skiff.setDepth(8);
      if (this.input.keyboard) {
        this.keyUp = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP);
        this.keyDown = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN);
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
      }
      this.input.on("pointerdown", (pointer) => {
        this.pointerActive = true;
        this.pointerTargetScreenY = pointer.y;
      });
      this.input.on("pointermove", (pointer) => {
        if (this.pointerActive || pointer.isDown) {
          this.pointerTargetScreenY = pointer.y;
        }
      });
      this.input.on("pointerup", () => {
        this.pointerActive = false;
      });
      this.layout(this.viewW, this.viewH);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.setupSector(0, true);
      this.phase = "title";
      this.syncUI();
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      if (this.bgSky && this.bgFar && this.bgNear) {
        const skyScale = this.viewH / 1024;
        this.bgSky.setSize(this.viewW, this.viewH);
        this.bgSky.setTileScale(skyScale, skyScale);
        const farScale = this.viewH / 1024;
        this.bgFar.setSize(this.viewW, this.viewH);
        this.bgFar.setTileScale(farScale, farScale);
        const nearScale = this.viewH / 1024;
        this.bgNear.setSize(this.viewW, this.viewH);
        this.bgNear.setTileScale(nearScale, nearScale);
      }
      if (this.skiff) {
        const targetBodyH = import_phaser.default.Math.Clamp(this.viewH * 0.068, 28, 52);
        const uniformScale = targetBodyH / 89;
        this.skiff.setScale(uniformScale);
      }
    }
    getCurrentSector() {
      return RATIONAL_SECTORS[this.sectorIndex] ?? RATIONAL_SECTORS[0];
    }
    startNewRun() {
      this.audio.unlockAndStart();
      this.audio.playSfx("click");
      this.score = 0;
      this.lives = MAX_LIVES;
      this.nearMissCount = 0;
      this.holeWarpCount = 0;
      this.scanBonuses = 0;
      this.sectorIndex = 0;
      this.enterSectorScan(0);
    }
    enterSectorScan(index) {
      this.sectorIndex = import_phaser.default.Math.Clamp(index, 0, RATIONAL_SECTORS.length - 1);
      this.setupSector(this.sectorIndex, false);
      this.phase = "scan";
      this.scanQuestionIndex = 0;
      this.scanLockTimer = 0;
      this.singularitiesRevealed = false;
      this.horizontalRevealed = false;
      this.syncUI();
      const sector = this.getCurrentSector();
      const q = sector.scanQuestions[0];
      if (q) {
        this.ui.renderScanQuestion(sector, q, 0, sector.scanQuestions.length);
      } else {
        this.launchFlight();
      }
    }
    answerScanQuestion(optionIndex) {
      if (this.phase !== "scan" || this.scanLockTimer > 0) return false;
      const sector = this.getCurrentSector();
      const q = sector.scanQuestions[this.scanQuestionIndex];
      if (!q) return false;
      if (optionIndex === q.correctIndex) {
        this.audio.playSfx("scan_ok");
        this.score += 150;
        this.scanBonuses += 1;
        this.updateHighScore();
        if (q.revealType === "singularities") {
          this.singularitiesRevealed = true;
        } else {
          this.horizontalRevealed = true;
        }
        this.ui.showScanFeedback(optionIndex, true, "CALIBRATION LOCKED! +150 PTS");
        this.spawnCallout(this.skiff.x + 20, this.skiff.y - 36, "+150 CALIBRATED!", "#34d399");
        this.scanLockTimer = 0.65;
        this.syncUI();
        return true;
      } else {
        this.audio.playSfx("scan_err");
        this.ui.showScanFeedback(optionIndex, false, `Hint: ${q.hint}`);
        return false;
      }
    }
    skipScan() {
      if (this.phase !== "scan") return;
      this.audio.playSfx("click");
      this.singularitiesRevealed = true;
      this.horizontalRevealed = true;
      this.launchFlight();
    }
    launchFlight() {
      this.phase = "fly";
      this.singularitiesRevealed = true;
      this.horizontalRevealed = true;
      this.scanLockTimer = 0;
      const sector = this.getCurrentSector();
      this.skiffX = sector.xMin;
      this.skiffY = this.safeCurveY(sector, this.skiffX);
      this.skiffVy = 0;
      this.boostTimer = 0;
      this.warpTimer = 0;
      this.invulnTimer = 0.8;
      this.passedVAs.clear();
      this.usedHoles.clear();
      this.trail = [];
      this.syncUI();
    }
    advanceToNextSector() {
      this.audio.playSfx("click");
      if (this.sectorIndex + 1 < RATIONAL_SECTORS.length) {
        this.enterSectorScan(this.sectorIndex + 1);
      } else {
        this.phase = "victory";
        this.syncUI();
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    setupSector(index, forTitle) {
      const sector = RATIONAL_SECTORS[index] ?? RATIONAL_SECTORS[0];
      this.skiffX = sector.xMin;
      this.skiffY = this.safeCurveY(sector, this.skiffX);
      this.skiffVy = 0;
      this.boostTimer = 0;
      this.warpTimer = 0;
      this.rewindTimer = 0;
      this.passedVAs.clear();
      this.usedHoles.clear();
      this.trail = [];
      this.sparks = [];
      this.singularitiesRevealed = forTitle;
      this.horizontalRevealed = forTitle;
      this.portalSprites.forEach((p) => p.destroy());
      this.portalSprites = [];
      this.featureLabels.forEach((l) => l.destroy());
      this.featureLabels = [];
      this.axisLabels.forEach((l) => l.destroy());
      this.axisLabels = [];
      this.haLabel?.destroy();
      this.haLabel = null;
      if (sector.horizontalAsymptote.y !== null) {
        this.haLabel = this.add.text(0, 0, sector.horizontalAsymptote.label, {
          fontFamily: "Chakra Petch",
          fontSize: "13px",
          color: "#d8b4fe",
          stroke: "#040818",
          strokeThickness: 4
        }).setOrigin(1, 1).setDepth(10);
      }
      for (const hole of sector.holes) {
        const sprite = this.add.image(0, 0, "hole_portal").setDepth(7);
        this.portalSprites.push(sprite);
        const lbl = this.add.text(0, 0, hole.label, {
          fontFamily: "Chakra Petch",
          fontSize: "13px",
          color: "#ffd15c",
          stroke: "#040818",
          strokeThickness: 4
        }).setOrigin(0.5, 1).setDepth(10);
        this.featureLabels.push(lbl);
      }
      for (const va of sector.verticalAsymptotes) {
        const lbl = this.add.text(0, 0, va.label, {
          fontFamily: "Chakra Petch",
          fontSize: "13px",
          color: "#ff6b81",
          stroke: "#040818",
          strokeThickness: 4
        }).setOrigin(0.5, 0).setDepth(10);
        this.featureLabels.push(lbl);
      }
      this.shards = [];
      const step = 1.15;
      for (let x = sector.xMin + 1.4; x < sector.xMax - 0.8; x += step) {
        const nearVA = sector.verticalAsymptotes.some((va) => Math.abs(x - va.x) < 0.95);
        const nearHole = sector.holes.some((h) => Math.abs(x - h.x) < 0.85);
        if (nearVA || nearHole) continue;
        const y = sector.evalFn(x);
        if (!Number.isFinite(y) || y < sector.yMin + 0.8 || y > sector.yMax - 0.8) continue;
        this.shards.push({ mathX: x, mathY: y, collected: false });
      }
    }
    safeCurveY(sector, x) {
      const raw = sector.evalFn(x);
      if (!Number.isFinite(raw)) return 0;
      return import_phaser.default.Math.Clamp(raw, sector.yMin + 1, sector.yMax - 1);
    }
    // Coordinate conversions
    getCorridorBounds() {
      const top = Math.max(72, this.viewH * 0.14);
      const bottom = this.viewH - Math.max(44, this.viewH * 0.11);
      return { top, bottom };
    }
    mathXToScreenX(mathX) {
      const skiffScreenX = this.viewW * SKIFF_VIEW_FRAC;
      const pxPerUnit = this.viewW / VIEW_MATH_WIDTH;
      return skiffScreenX + (mathX - this.skiffX) * pxPerUnit;
    }
    mathYToScreenY(mathY) {
      const sector = this.getCurrentSector();
      const { top, bottom } = this.getCorridorBounds();
      const t = (mathY - sector.yMin) / (sector.yMax - sector.yMin);
      return bottom - t * (bottom - top);
    }
    screenYToMathY(screenY) {
      const sector = this.getCurrentSector();
      const { top, bottom } = this.getCorridorBounds();
      const t = (bottom - screenY) / Math.max(1, bottom - top);
      return import_phaser.default.Math.Clamp(sector.yMin + t * (sector.yMax - sector.yMin), sector.yMin + 0.4, sector.yMax - 0.4);
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.animClock += dt;
      const sector = this.getCurrentSector();
      this.updateParticlesAndCallouts(dt);
      if (this.phase === "title") {
        this.skiffX += 1.35 * dt;
        if (this.skiffX > sector.xMax - 1.2) {
          this.skiffX = sector.xMin;
          this.trail = [];
        }
        const targetY = this.safeCurveY(sector, this.skiffX + 0.35);
        let desiredY = targetY;
        for (const va of sector.verticalAsymptotes) {
          if (Math.abs(this.skiffX - va.x) < 1.8) {
            desiredY = va.gapCenterY;
          }
        }
        const prevY = this.skiffY;
        this.skiffY = import_phaser.default.Math.Linear(this.skiffY, desiredY, Math.min(1, dt * 4.5));
        this.skiffVy = (this.skiffY - prevY) / Math.max(1e-3, dt);
        this.scrollParallax(1.35 * dt);
        this.recordTrail(false, false);
        this.renderWorld();
        return;
      }
      if (this.phase === "scan") {
        this.scrollParallax(0.55 * dt);
        const hoverTarget = this.safeCurveY(sector, sector.xMin) + Math.sin(this.animClock * 2.8) * 0.25;
        this.skiffY = import_phaser.default.Math.Linear(this.skiffY, hoverTarget, Math.min(1, dt * 4));
        this.skiffVy = Math.cos(this.animClock * 2.8) * 0.5;
        this.recordTrail(false, false);
        if (this.scanLockTimer > 0) {
          this.scanLockTimer -= dt;
          if (this.scanLockTimer <= 0) {
            this.scanQuestionIndex += 1;
            if (this.scanQuestionIndex < sector.scanQuestions.length) {
              this.ui.renderScanQuestion(
                sector,
                sector.scanQuestions[this.scanQuestionIndex],
                this.scanQuestionIndex,
                sector.scanQuestions.length
              );
            } else {
              this.launchFlight();
            }
          }
        }
        this.renderWorld();
        return;
      }
      if (this.phase === "rewinding") {
        this.rewindTimer -= dt;
        const progress = 1 - Math.max(0, this.rewindTimer / 0.55);
        const eased = 1 - Math.pow(1 - progress, 3);
        this.skiffX = import_phaser.default.Math.Linear(this.rewindFromX, sector.xMin, eased);
        const startY = this.safeCurveY(sector, sector.xMin);
        this.skiffY = import_phaser.default.Math.Linear(this.rewindFromY, startY, eased);
        this.scrollParallax(-4.5 * dt);
        this.recordTrail(false, true);
        if (this.rewindTimer <= 0) {
          this.skiff.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          if (this.lives <= 0) {
            this.phase = "gameover";
            this.updateHighScore();
            this.syncUI();
          } else {
            this.phase = "fly";
            this.skiffX = sector.xMin;
            this.skiffY = startY;
            this.skiffVy = 0;
            this.invulnTimer = 1.1;
            this.passedVAs.clear();
            this.usedHoles.clear();
            this.syncUI();
          }
        }
        this.renderWorld();
        return;
      }
      if (this.phase !== "fly") {
        this.scrollParallax(0.35 * dt);
        this.renderWorld();
        return;
      }
      if (this.invulnTimer > 0) this.invulnTimer -= dt;
      if (this.boostTimer > 0) this.boostTimer -= dt;
      if (this.warpTimer > 0) {
        this.warpTimer -= dt;
        const t = 1 - Math.max(0, this.warpTimer / 0.55);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        this.skiffX = import_phaser.default.Math.Linear(this.warpStartX, this.warpTargetX, eased);
        this.skiffY = import_phaser.default.Math.Linear(this.warpStartY, this.warpTargetY, eased);
        this.skiffVy = 0;
        this.scrollParallax(5.2 * dt);
        this.recordTrail(false, true);
        if (Math.random() < 0.65) {
          this.spawnSpark(this.skiff.x - 16, this.skiff.y + (Math.random() - 0.5) * 28, -280, (Math.random() - 0.5) * 80, 3729663, 3.5);
        }
        this.renderWorld();
        this.syncUI();
        return;
      }
      let moveInput = 0;
      if (this.keyUp?.isDown || this.keyW?.isDown) moveInput += 1;
      if (this.keyDown?.isDown || this.keyS?.isDown) moveInput -= 1;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          const axisY = pad.axes[1] ?? 0;
          if (Math.abs(axisY) > 0.18) {
            moveInput -= axisY;
          }
          if (pad.buttons[12]?.pressed) moveInput += 1;
          if (pad.buttons[13]?.pressed) moveInput -= 1;
        }
      }
      if (Math.abs(moveInput) > 0.05) {
        const targetVy = import_phaser.default.Math.Clamp(moveInput, -1, 1) * 6.4;
        this.skiffVy = import_phaser.default.Math.Linear(this.skiffVy, targetVy, Math.min(1, dt * 11));
      } else if (this.pointerActive) {
        const targetMathY = this.screenYToMathY(this.pointerTargetScreenY);
        const diff = targetMathY - this.skiffY;
        const targetVy = import_phaser.default.Math.Clamp(diff * 7.5, -7.2, 7.2);
        this.skiffVy = import_phaser.default.Math.Linear(this.skiffVy, targetVy, Math.min(1, dt * 14));
      } else {
        this.skiffVy *= Math.pow(0.06, dt);
      }
      this.skiffY = import_phaser.default.Math.Clamp(this.skiffY + this.skiffVy * dt, sector.yMin + 0.45, sector.yMax - 0.45);
      const speedMult = this.getSpeedMultiplier();
      const dx = this.baseSpeed * speedMult * dt;
      const prevX = this.skiffX;
      this.skiffX += dx;
      this.scrollParallax(dx * 1.1);
      this.recordTrail(this.boostTimer > 0, false);
      if (this.boostTimer > 0 && Math.random() < 0.7) {
        this.spawnSpark(
          this.skiff.x - 18,
          this.skiff.y + (Math.random() - 0.5) * 18,
          -220 - Math.random() * 140,
          (Math.random() - 0.5) * 110,
          16765276,
          3.2
        );
      }
      if (sector.horizontalAsymptote.y !== null) {
        const haY = sector.horizontalAsymptote.y;
        const distHA = Math.abs(this.skiffY - haY);
        const nearAnyVA = sector.verticalAsymptotes.some((va) => Math.abs(this.skiffX - va.x) < 1.3);
        if (distHA < 0.5 && !nearAnyVA) {
          this.railSyncTimer += dt;
          if (this.railSyncTimer >= 0.45) {
            this.railSyncTimer = 0;
            this.score += 25;
            this.updateHighScore();
            this.spawnSpark(this.skiff.x - 14, this.skiff.y, -160, (Math.random() - 0.5) * 40, 12616956, 2.8);
          }
        }
      }
      for (const shard of this.shards) {
        if (shard.collected) continue;
        const d = Math.hypot(this.skiffX - shard.mathX, this.skiffY - shard.mathY);
        if (d < 0.78) {
          shard.collected = true;
          this.score += 50;
          this.updateHighScore();
          this.audio.playSfx("shard", { jitter: 0.08 });
          const sx = this.mathXToScreenX(shard.mathX);
          const sy = this.mathYToScreenY(shard.mathY);
          for (let i = 0; i < 8; i++) {
            const ang = Math.PI * 2 * i / 8;
            this.spawnSpark(sx, sy, Math.cos(ang) * 130, Math.sin(ang) * 130, 3729663, 3);
          }
        }
      }
      for (let i = 0; i < sector.holes.length; i++) {
        if (this.usedHoles.has(i)) continue;
        const hole = sector.holes[i];
        const dist = Math.hypot(this.skiffX - hole.x, this.skiffY - hole.y);
        if (dist < 0.95) {
          this.triggerHoleWarp(i, hole);
          break;
        }
      }
      for (let i = 0; i < sector.verticalAsymptotes.length; i++) {
        const va = sector.verticalAsymptotes[i];
        const crossed = prevX <= va.x + 0.18 && this.skiffX >= va.x - 0.18;
        if (!crossed || this.passedVAs.has(i)) continue;
        const gapTop = va.gapCenterY + va.gapHalfHeight;
        const gapBottom = va.gapCenterY - va.gapHalfHeight;
        const insideGap = this.skiffY <= gapTop && this.skiffY >= gapBottom;
        if (!insideGap && this.invulnTimer <= 0) {
          this.triggerHullFracture(va);
          return;
        }
        if (this.skiffX >= va.x + 0.15) {
          this.passedVAs.add(i);
          const distToEdge = Math.min(Math.abs(gapTop - this.skiffY), Math.abs(this.skiffY - gapBottom));
          if (distToEdge < 0.72) {
            this.triggerNearMissBoost(va);
          } else {
            this.score += 100;
            this.updateHighScore();
            this.spawnCallout(this.skiff.x + 12, this.skiff.y - 30, "+100 CLEAR!", "#38e8ff");
          }
        }
      }
      if (this.skiffX >= sector.xMax) {
        this.score += 300;
        this.updateHighScore();
        this.audio.playSfx("clear");
        this.onSaveMilestone?.(this.highScore, this.sectorIndex + 1);
        this.phase = this.sectorIndex + 1 >= RATIONAL_SECTORS.length ? "victory" : "sector_clear";
        this.syncUI();
        this.renderWorld();
        return;
      }
      this.renderWorld();
      this.syncUI();
    }
    triggerHoleWarp(holeIdx, hole) {
      const sector = this.getCurrentSector();
      this.usedHoles.add(holeIdx);
      this.holeWarpCount += 1;
      this.score += 300;
      this.updateHighScore();
      this.audio.playSfx("portal");
      navigator.vibrate?.(20);
      sector.verticalAsymptotes.forEach((va, idx) => {
        if (va.x > hole.x && va.x < hole.warpToX) {
          this.passedVAs.add(idx);
        }
      });
      this.warpStartX = this.skiffX;
      this.warpStartY = this.skiffY;
      this.warpTargetX = Math.min(hole.warpToX, sector.xMax - 0.6);
      this.warpTargetY = this.safeCurveY(sector, this.warpTargetX);
      this.warpTimer = 0.55;
      this.invulnTimer = 1;
      const sx = this.mathXToScreenX(hole.x);
      const sy = this.mathYToScreenY(hole.y);
      for (let i = 0; i < 20; i++) {
        const ang = Math.PI * 2 * i / 20;
        const spd = 120 + Math.random() * 140;
        this.spawnSpark(sx, sy, Math.cos(ang) * spd, Math.sin(ang) * spd, i % 2 === 0 ? 3729663 : 16765276, 4);
      }
      this.spawnCallout(sx, sy - 34, "+300 HOLE SHORTCUT!", "#ffd15c");
    }
    triggerNearMissBoost(va) {
      this.nearMissCount += 1;
      this.boostTimer = 2.2;
      this.score += 250;
      this.updateHighScore();
      this.audio.playSfx("boost");
      navigator.vibrate?.(15);
      const wallX = this.mathXToScreenX(va.x);
      const skiffY = this.mathYToScreenY(this.skiffY);
      for (let i = 0; i < 24; i++) {
        const vx = 100 + Math.random() * 240;
        const vy = (Math.random() - 0.5) * 260;
        this.spawnSpark(wallX + 6, skiffY + (Math.random() - 0.5) * 20, vx, vy, 16765276, 3.6);
      }
      this.spawnCallout(this.skiff.x + 16, this.skiff.y - 34, "+250 NEAR-MISS BOOST!", "#ffd15c");
    }
    triggerHullFracture(va) {
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playSfx("fracture");
      navigator.vibrate?.([30, 30, 40]);
      this.cameras.main.shake(260, 0.012);
      this.skiff.setTint(16726876).setTintMode(import_phaser.default.TintModes.FILL);
      const sx = this.mathXToScreenX(va.x);
      const sy = this.mathYToScreenY(this.skiffY);
      for (let i = 0; i < 28; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 220;
        this.spawnSpark(sx, sy, Math.cos(ang) * spd, Math.sin(ang) * spd, i % 2 === 0 ? 16726876 : 3729663, 4.2);
      }
      this.spawnCallout(sx, sy - 32, "HULL FRACTURE \u2014 REWINDING!", "#ff6b81");
      this.phase = "rewinding";
      this.rewindTimer = 0.55;
      this.rewindFromX = this.skiffX;
      this.rewindFromY = this.skiffY;
      this.boostTimer = 0;
      this.syncUI();
    }
    scrollParallax(amount) {
      const px = amount * 54;
      this.bgSky.tilePositionX += px * 0.14;
      this.bgFar.tilePositionX += px * 0.42;
      this.bgNear.tilePositionX += px * 0.92;
    }
    recordTrail(boosted, warping) {
      const sx = this.mathXToScreenX(this.skiffX) - 24;
      const sy = this.mathYToScreenY(this.skiffY);
      this.trail.push({ x: sx, y: sy, alpha: 1, boosted, warping });
      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].x -= warping ? 9 : boosted ? 6.5 : 4.2;
        this.trail[i].alpha -= 0.032;
        if (this.trail[i].alpha <= 0) {
          this.trail.splice(i, 1);
        }
      }
      if (this.trail.length > 48) {
        this.trail.shift();
      }
    }
    spawnSpark(x, y, vx, vy, color, size) {
      if (this.sparks.length > 140) return;
      this.sparks.push({ x, y, vx, vy, life: 0.45 + Math.random() * 0.25, maxLife: 0.7, color, size });
    }
    spawnCallout(x, y, message, color) {
      const text = this.add.text(x, y, message, {
        fontFamily: "Audiowide",
        fontSize: "15px",
        color,
        stroke: "#040818",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(12);
      this.callouts.push({ text, vy: -42, life: 1, maxLife: 1 });
    }
    updateParticlesAndCallouts(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life -= dt;
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.max(0, c.life / c.maxLife));
        if (c.life <= 0) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
    }
    renderWorld() {
      const sector = this.getCurrentSector();
      const { top, bottom } = this.getCorridorBounds();
      this.gridGfx.clear();
      this.worldGfx.clear();
      this.trailGfx.clear();
      this.fxGfx.clear();
      const visibleLeftX = Math.floor(this.skiffX - VIEW_MATH_WIDTH * SKIFF_VIEW_FRAC) - 1;
      const visibleRightX = Math.ceil(this.skiffX + VIEW_MATH_WIDTH * (1 - SKIFF_VIEW_FRAC)) + 1;
      this.gridGfx.lineStyle(1, 3729663, 0.08);
      for (let gx = visibleLeftX; gx <= visibleRightX; gx++) {
        const sx = this.mathXToScreenX(gx);
        if (sx < -10 || sx > this.viewW + 10) continue;
        if (gx === 0) {
          this.gridGfx.lineStyle(1.5, 3729663, 0.22);
        } else {
          this.gridGfx.lineStyle(1, 3729663, 0.07);
        }
        this.gridGfx.lineBetween(sx, top, sx, bottom);
      }
      for (let gy = Math.ceil(sector.yMin); gy <= Math.floor(sector.yMax); gy += 2) {
        const sy = this.mathYToScreenY(gy);
        if (gy === 0) {
          this.gridGfx.lineStyle(1.5, 3729663, 0.22);
        } else {
          this.gridGfx.lineStyle(1, 3729663, 0.07);
        }
        this.gridGfx.lineBetween(0, sy, this.viewW, sy);
      }
      if (sector.horizontalAsymptote.y !== null) {
        const haScreenY = this.mathYToScreenY(sector.horizontalAsymptote.y);
        const railAlpha = this.horizontalRevealed ? 0.85 : 0.3;
        this.worldGfx.lineStyle(8, 12616956, railAlpha * 0.18);
        this.worldGfx.lineBetween(0, haScreenY, this.viewW, haScreenY);
        this.worldGfx.lineStyle(2.5, 12616956, railAlpha);
        const dashLen = 18;
        const gapLen = 12;
        const offset = this.animClock * 45 % (dashLen + gapLen);
        for (let x = -offset; x < this.viewW; x += dashLen + gapLen) {
          this.worldGfx.lineBetween(x, haScreenY, x + dashLen, haScreenY);
        }
        if (this.haLabel) {
          this.haLabel.setVisible(this.phase !== "title");
          this.haLabel.setAlpha(railAlpha);
          this.haLabel.setPosition(this.viewW - 18, haScreenY - 6);
        }
      }
      const sampleCount = 160;
      const xStart = this.skiffX - VIEW_MATH_WIDTH * SKIFF_VIEW_FRAC;
      const xEnd = this.skiffX + VIEW_MATH_WIDTH * (1 - SKIFF_VIEW_FRAC);
      const dxSample = (xEnd - xStart) / sampleCount;
      const drawCurvePass = (width, color, alpha) => {
        this.worldGfx.lineStyle(width, color, alpha);
        let drawing = false;
        let prevScreenY = 0;
        const finishBranch = () => {
          if (drawing) {
            this.worldGfx.strokePath();
            drawing = false;
          }
        };
        for (let i = 0; i <= sampleCount; i++) {
          const mx = xStart + i * dxSample;
          if (mx < sector.xMin - 0.5 || mx > sector.xMax + 0.5) {
            finishBranch();
            continue;
          }
          const nearVA = sector.verticalAsymptotes.some((va) => Math.abs(mx - va.x) < 0.18);
          const nearHole = sector.holes.some((h) => Math.abs(mx - h.x) < 0.22);
          if (nearVA || nearHole) {
            finishBranch();
            continue;
          }
          const my = sector.evalFn(mx);
          if (!Number.isFinite(my) || my < sector.yMin - 0.4 || my > sector.yMax + 0.4) {
            finishBranch();
            continue;
          }
          const sx = this.mathXToScreenX(mx);
          const sy = this.mathYToScreenY(my);
          if (drawing && Math.abs(sy - prevScreenY) < this.viewH * 0.45) {
            this.worldGfx.lineTo(sx, sy);
          } else {
            finishBranch();
            this.worldGfx.beginPath();
            this.worldGfx.moveTo(sx, sy);
            drawing = true;
          }
          prevScreenY = sy;
        }
        finishBranch();
      };
      drawCurvePass(9, 3729663, 0.18);
      drawCurvePass(3, 8255999, 0.92);
      for (const shard of this.shards) {
        if (shard.collected) continue;
        const sx = this.mathXToScreenX(shard.mathX);
        if (sx < -20 || sx > this.viewW + 20) continue;
        const sy = this.mathYToScreenY(shard.mathY) + Math.sin(this.animClock * 4 + shard.mathX) * 4;
        const r = 7;
        this.worldGfx.fillStyle(3729663, 0.25);
        this.worldGfx.fillCircle(sx, sy, r * 1.7);
        this.worldGfx.fillStyle(8255999, 0.95);
        this.worldGfx.fillTriangle(sx, sy - r, sx + r * 0.75, sy, sx, sy + r);
        this.worldGfx.fillTriangle(sx, sy - r, sx - r * 0.75, sy, sx, sy + r);
      }
      const labelStartIdx = sector.holes.length;
      sector.verticalAsymptotes.forEach((va, idx) => {
        const sx = this.mathXToScreenX(va.x);
        const lbl = this.featureLabels[labelStartIdx + idx];
        if (sx < -60 || sx > this.viewW + 60) {
          lbl?.setVisible(false);
          return;
        }
        lbl?.setVisible(true).setPosition(sx, top + 6);
        const gapTopY = this.mathYToScreenY(va.gapCenterY + va.gapHalfHeight);
        const gapBotY = this.mathYToScreenY(va.gapCenterY - va.gapHalfHeight);
        const pulse = 0.75 + 0.25 * Math.sin(this.animClock * 7 + idx);
        const wallAlpha = this.singularitiesRevealed ? 0.95 : 0.45;
        const drawRedBeam = (y1, y2) => {
          if (y2 <= y1) return;
          this.worldGfx.lineStyle(18, 16722517, 0.16 * pulse * wallAlpha);
          this.worldGfx.lineBetween(sx, y1, sx, y2);
          this.worldGfx.lineStyle(4, 16726876, wallAlpha);
          const dash = 14;
          const gap = 9;
          const scrollOff = this.animClock * 55 % (dash + gap);
          for (let y = y1 - scrollOff; y < y2; y += dash + gap) {
            const segStart = Math.max(y1, y);
            const segEnd = Math.min(y2, y + dash);
            if (segEnd > segStart) {
              this.worldGfx.lineBetween(sx, segStart, sx, segEnd);
            }
          }
          this.worldGfx.lineStyle(1.5, 16765148, 0.8 * wallAlpha);
          this.worldGfx.lineBetween(sx, y1, sx, y2);
        };
        drawRedBeam(top, gapTopY);
        drawRedBeam(gapBotY, bottom);
        this.worldGfx.fillStyle(16765276, 0.22 * pulse);
        this.worldGfx.fillCircle(sx, gapTopY, 16);
        this.worldGfx.fillCircle(sx, gapBotY, 16);
        this.worldGfx.fillStyle(16726876, 1);
        this.worldGfx.fillCircle(sx, gapTopY, 6);
        this.worldGfx.fillCircle(sx, gapBotY, 6);
        const midGapY = (gapTopY + gapBotY) * 0.5;
        this.worldGfx.lineStyle(2, 3729663, 0.65 * pulse);
        this.worldGfx.lineBetween(sx - 8, midGapY - 10, sx + 4, midGapY);
        this.worldGfx.lineBetween(sx + 4, midGapY, sx - 8, midGapY + 10);
      });
      sector.holes.forEach((hole, idx) => {
        const sx = this.mathXToScreenX(hole.x);
        const sy = this.mathYToScreenY(hole.y);
        const sprite = this.portalSprites[idx];
        const lbl = this.featureLabels[idx];
        if (!sprite) return;
        const onScreen = sx > -80 && sx < this.viewW + 80;
        sprite.setVisible(onScreen);
        lbl?.setVisible(onScreen);
        if (!onScreen) return;
        const targetDiameter = import_phaser.default.Math.Clamp(this.viewH * 0.135, 52, 86);
        sprite.setPosition(sx, sy);
        sprite.setScale(targetDiameter / 256);
        sprite.setRotation(this.animClock * 1.4);
        sprite.setAlpha(this.usedHoles.has(idx) ? 0.35 : 0.96);
        lbl?.setPosition(sx, sy - targetDiameter * 0.58);
        const pulseR = targetDiameter * (0.56 + 0.08 * Math.sin(this.animClock * 5));
        this.worldGfx.lineStyle(2.5, 3729663, 0.55);
        this.worldGfx.strokeCircle(sx, sy, pulseR);
      });
      const exitX = this.mathXToScreenX(sector.xMax);
      if (exitX > -40 && exitX < this.viewW + 40) {
        this.worldGfx.lineStyle(12, 3462041, 0.22);
        this.worldGfx.lineBetween(exitX, top, exitX, bottom);
        this.worldGfx.lineStyle(3, 3462041, 0.9);
        this.worldGfx.lineBetween(exitX, top, exitX, bottom);
      }
      if (this.trail.length > 1) {
        for (let i = 1; i < this.trail.length; i++) {
          const p0 = this.trail[i - 1];
          const p1 = this.trail[i];
          const color = p1.warping ? 8255999 : p1.boosted ? 16765276 : 3729663;
          const width = (p1.warping ? 9 : p1.boosted ? 7 : 4.5) * p1.alpha;
          this.trailGfx.lineStyle(width, color, p1.alpha * 0.78);
          this.trailGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
        }
      }
      const skiffScreenX = this.mathXToScreenX(this.skiffX) + (this.boostTimer > 0 ? 14 : 0);
      const skiffScreenY = this.mathYToScreenY(this.skiffY);
      this.skiff.setPosition(skiffScreenX, skiffScreenY);
      const pitch = import_phaser.default.Math.Clamp(-this.skiffVy * 0.055, -0.32, 0.32);
      this.skiff.setRotation(pitch);
      if (this.invulnTimer > 0 && this.phase === "fly") {
        this.skiff.setAlpha(0.65 + 0.35 * Math.sin(this.animClock * 24));
      } else {
        this.skiff.setAlpha(1);
      }
      for (const s of this.sparks) {
        const a = Math.max(0, s.life / s.maxLife);
        this.fxGfx.fillStyle(s.color, a);
        this.fxGfx.fillCircle(s.x, s.y, s.size * a);
      }
    }
    getSpeedMultiplier() {
      if (this.warpTimer > 0) return 2.4;
      if (this.boostTimer > 0) return 1.55;
      return 1 + this.sectorIndex * 0.05;
    }
    updateHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
    }
    getStateSnapshot() {
      const sector = this.getCurrentSector();
      const progress = import_phaser.default.Math.Clamp(
        (this.skiffX - sector.xMin) / Math.max(0.01, sector.xMax - sector.xMin),
        0,
        1
      );
      const screen = this.phase === "title" ? "title" : this.phase === "gameover" || this.phase === "victory" ? "gameover" : "playing";
      return {
        screen,
        phase: this.phase,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        sectorIndex: this.sectorIndex,
        sectorCount: RATIONAL_SECTORS.length,
        progress,
        nearMissCount: this.nearMissCount,
        holeWarpCount: this.holeWarpCount,
        scanBonuses: this.scanBonuses,
        player: {
          x: Math.round(this.skiffX * 100) / 100,
          y: Math.round(this.skiffY * 100) / 100,
          vy: Math.round(this.skiffVy * 100) / 100,
          speedMultiplier: Math.round(this.getSpeedMultiplier() * 100) / 100,
          inWarp: this.warpTimer > 0,
          boosting: this.boostTimer > 0
        }
      };
    }
    syncUI() {
      if (!this.ui) return;
      this.ui.syncState(this.getStateSnapshot(), this.getCurrentSector());
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui.ts
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function formatFractionHtml(num, den) {
    if (den === "Combine") {
      return `<span class="math-fn">f(x) = ${escapeHtml(num)}</span>`;
    }
    return `
    <span class="math-fn">
      <span>f(x) =</span>
      <span class="math-frac">
        <span class="math-num">${escapeHtml(num)}</span>
        <span class="math-den">${escapeHtml(den)}</span>
      </span>
    </span>
  `;
  }
  var UIController = class extends eventemitter3_default {
    titleOverlay = document.getElementById("title-overlay");
    titleBest = document.getElementById("title-best");
    btnStart = document.getElementById("btn-start");
    hudTop = document.getElementById("hud-top");
    hudSector = document.getElementById("hud-sector");
    hudFnDisplay = document.getElementById("hud-fn-display");
    hudShields = document.getElementById("hud-shields");
    hudScore = document.getElementById("hud-score");
    hudSpeed = document.getElementById("hud-speed");
    btnMute = document.getElementById("btn-mute");
    progressWrap = document.getElementById("sector-progress-wrap");
    progressFill = document.getElementById("sector-progress-fill");
    navScanner = document.getElementById("nav-scanner");
    scannerTitle = document.getElementById("scanner-title");
    scannerEq = document.getElementById("scanner-eq");
    scannerPrompt = document.getElementById("scanner-prompt");
    scannerOptions = document.getElementById("scanner-options");
    scannerFeedback = document.getElementById("scanner-feedback");
    btnSkipScan = document.getElementById("btn-skip-scan");
    bottomHint = document.getElementById("bottom-hint");
    resultOverlay = document.getElementById("result-overlay");
    resultTitle = document.getElementById("result-title");
    resultSub = document.getElementById("result-sub");
    resScore = document.getElementById("res-score");
    resBest = document.getElementById("res-best");
    resNearMiss = document.getElementById("res-nearmiss");
    resHoles = document.getElementById("res-holes");
    btnResultPrimary = document.getElementById("btn-result-primary");
    btnResultRestart = document.getElementById("btn-result-restart");
    resultMode = "sector_clear";
    isTouch = false;
    constructor() {
      super();
      this.isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.updateHintCopy();
      this.bindEvents();
    }
    updateHintCopy() {
      this.bottomHint.textContent = this.isTouch ? "Drag Vertically to Steer \u2022 Follow Cyan Curve \u2022 Warp Through Holes" : "W / S or \u2191 / \u2193 (or Drag) to Steer \u2022 Near-Miss Red Walls for Boost \u2022 Warp Through Holes";
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.emit("start"));
      this.btnSkipScan.addEventListener("click", () => this.emit("skipScan"));
      this.btnMute.addEventListener("click", () => this.emit("toggleMute"));
      this.btnResultPrimary.addEventListener("click", () => {
        if (this.resultMode === "sector_clear") {
          this.emit("nextSector");
        } else {
          this.emit("restartRun");
        }
      });
      this.btnResultRestart.addEventListener("click", () => {
        this.emit("restartRun");
      });
      window.addEventListener("keydown", (e) => {
        if (!this.titleOverlay.classList.contains("hidden")) {
          if (e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            this.emit("start");
          }
          return;
        }
        if (!this.navScanner.classList.contains("hidden")) {
          if (e.key >= "1" && e.key <= "4") {
            const idx = parseInt(e.key, 10) - 1;
            this.emit("answerScan", idx);
          } else if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.emit("skipScan");
          }
          return;
        }
        if (!this.resultOverlay.classList.contains("hidden")) {
          if (e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            if (this.resultMode === "sector_clear") {
              this.emit("nextSector");
            } else {
              this.emit("restartRun");
            }
          }
        }
      });
      window.addEventListener("touchstart", () => {
        if (!this.isTouch) {
          this.isTouch = true;
          this.updateHintCopy();
        }
      }, { passive: true });
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    syncState(state, sector) {
      this.titleBest.textContent = `Best Score: ${state.highScore.toLocaleString()}`;
      const isTitle = state.phase === "title";
      const isScan = state.phase === "scan";
      const isFlying = state.phase === "fly" || state.phase === "rewinding";
      const isResult = state.phase === "sector_clear" || state.phase === "gameover" || state.phase === "victory";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.progressWrap.classList.toggle("hidden", !isFlying);
      this.bottomHint.classList.toggle("hidden", !isFlying);
      this.navScanner.classList.toggle("hidden", !isScan);
      this.resultOverlay.classList.toggle("hidden", !isResult);
      if (!isTitle) {
        this.hudSector.textContent = `${state.sectorIndex + 1} / ${state.sectorCount}`;
        this.hudFnDisplay.innerHTML = formatFractionHtml(sector.numDisplay, sector.denDisplay);
        this.hudScore.textContent = state.score.toLocaleString();
        this.hudSpeed.textContent = `${state.player.speedMultiplier.toFixed(1)}x`;
        this.progressFill.style.width = `${Math.round(state.progress * 100)}%`;
        const pips = this.hudShields.querySelectorAll(".shield-pip");
        pips.forEach((pip, i) => {
          pip.classList.toggle("lost", i >= state.lives);
        });
      }
      if (isResult) {
        this.resultMode = state.phase;
        this.resScore.textContent = state.score.toLocaleString();
        this.resBest.textContent = state.highScore.toLocaleString();
        this.resNearMiss.textContent = String(state.nearMissCount);
        this.resHoles.textContent = String(state.holeWarpCount);
        if (state.phase === "sector_clear") {
          this.resultTitle.textContent = `SECTOR ${state.sectorIndex + 1} CLEARED`;
          this.resultTitle.classList.remove("danger");
          this.resultSub.textContent = `${sector.name} \u2014 ${sector.horizontalAsymptote.degreeRule}`;
          this.btnResultPrimary.textContent = "NEXT SECTOR \u25B8";
          this.btnResultRestart.classList.add("hidden");
        } else if (state.phase === "victory") {
          this.resultTitle.textContent = "CANYON CONQUERED!";
          this.resultTitle.classList.remove("danger");
          this.resultSub.textContent = "All 8 Rational Sectors Mastered! Asymptotes, Holes & Guide Rails locked.";
          this.btnResultPrimary.textContent = "PLAY AGAIN";
          this.btnResultRestart.classList.add("hidden");
        } else {
          this.resultTitle.textContent = "HULL FRACTURED";
          this.resultTitle.classList.add("danger");
          this.resultSub.textContent = `Asymptote collision in Sector ${state.sectorIndex + 1}: ${sector.name}. Re-calibrate and try again!`;
          this.btnResultPrimary.textContent = "RETRY RUN";
          this.btnResultRestart.classList.add("hidden");
        }
      }
    }
    renderScanQuestion(sector, question, qIndex, qTotal) {
      this.scannerTitle.textContent = `NAV-SCAN // SECTOR ${sector.id}: ${sector.name.toUpperCase()} (${qIndex + 1}/${qTotal})`;
      const showFactored = sector.numFactored !== sector.numDisplay || sector.denFactored !== sector.denDisplay;
      const stdHtml = formatFractionHtml(sector.numDisplay, sector.denDisplay);
      const facHtml = showFactored ? `<span class="eq-arrow">\u21D2</span>${formatFractionHtml(sector.numFactored, sector.denFactored)}` : "";
      this.scannerEq.innerHTML = stdHtml + facHtml;
      this.scannerPrompt.textContent = question.prompt;
      this.scannerFeedback.textContent = "";
      this.scannerOptions.innerHTML = "";
      question.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "scan-opt-btn";
        btn.textContent = `${idx + 1}. ${opt}`;
        btn.addEventListener("click", () => this.emit("answerScan", idx));
        this.scannerOptions.appendChild(btn);
      });
    }
    showScanFeedback(optionIndex, isCorrect, message) {
      const buttons = this.scannerOptions.querySelectorAll(".scan-opt-btn");
      const target = buttons[optionIndex];
      if (target) {
        target.classList.remove("correct", "wrong");
        target.classList.add(isCorrect ? "correct" : "wrong");
      }
      this.scannerFeedback.style.color = isCorrect ? "#34d399" : "#ffd15c";
      this.scannerFeedback.textContent = message;
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    highestSector: 1,
    muted: false
  };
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
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const savedRaw = await loadState("asymptote_canyon_save", DEFAULT_SAVE);
    const save = {
      ...DEFAULT_SAVE,
      ...savedRaw,
      highScore: Number.isFinite(savedRaw?.highScore) ? Number(savedRaw.highScore) : 0,
      highestSector: Number.isFinite(savedRaw?.highestSector) ? Number(savedRaw.highestSector) : 1,
      muted: Boolean(savedRaw?.muted)
    };
    const audio = new AudioController(save.muted);
    const ui = new UIController();
    ui.setMuted(audio.isMuted());
    const canyonScene = new CanyonScene();
    canyonScene.initServices(audio, ui, save.highScore, (newHigh, sectorNum) => {
      save.highScore = Math.max(save.highScore, newHigh);
      save.highestSector = Math.max(save.highestSector, sectorNum);
      saveState("asymptote_canyon_save", save).catch(() => {
      });
    });
    ui.on("start", () => canyonScene.startNewRun());
    ui.on("skipScan", () => canyonScene.skipScan());
    ui.on("answerScan", (idx) => canyonScene.answerScanQuestion(idx));
    ui.on("nextSector", () => canyonScene.advanceToNextSector());
    ui.on("restartRun", () => canyonScene.startNewRun());
    ui.on("toggleMute", () => {
      const muted = audio.toggleMute();
      ui.setMuted(muted);
      save.muted = muted;
      saveState("asymptote_canyon_save", save).catch(() => {
      });
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060917",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [canyonScene],
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      }
    });
    registerAutoSave(
      () => {
        const snap = canyonScene.getStateSnapshot();
        save.highScore = Math.max(save.highScore, snap.highScore);
        save.highestSector = Math.max(save.highestSector, snap.sectorIndex + 1);
        return { asymptote_canyon_save: save };
      },
      { intervalMs: 1e4 }
    );
    window.game = {
      get state() {
        return canyonScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          canyonScene.stepSimulation(dt);
        }
      },
      pause() {
        canyonScene.setPaused(true);
      },
      resume() {
        canyonScene.setPaused(false);
      },
      startGame() {
        canyonScene.startNewRun();
      },
      skipScan() {
        canyonScene.skipScan();
      },
      answerScan(optionIndex) {
        return canyonScene.answerScanQuestion(optionIndex);
      },
      nextSector() {
        canyonScene.advanceToNextSector();
      },
      restartRun() {
        canyonScene.startNewRun();
      }
    };
    void game;
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW1ZMEh4eC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2FueW9uU2NlbmUudHMiLCAiLi4vc3JjL3NlY3RvcnMudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENhbnlvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2FueW9uU2NlbmUnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGhpZ2hlc3RTZWN0b3I6IDEsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJiBmLnYwID09PSAxICYmIGYudTEgPT09IDEgJiYgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCB1c2VzIEF1ZGlvd2lkZS9DaGFrcmEgUGV0Y2hcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgaW1tZWRpYXRlbHlcbiAgfVxuXG4gIGNvbnN0IHNhdmVkUmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PignYXN5bXB0b3RlX2Nhbnlvbl9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgY29uc3Qgc2F2ZTogU2F2ZURhdGEgPSB7XG4gICAgLi4uREVGQVVMVF9TQVZFLFxuICAgIC4uLnNhdmVkUmF3LFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkUmF3Py5oaWdoU2NvcmUpID8gTnVtYmVyKHNhdmVkUmF3LmhpZ2hTY29yZSkgOiAwLFxuICAgIGhpZ2hlc3RTZWN0b3I6IE51bWJlci5pc0Zpbml0ZShzYXZlZFJhdz8uaGlnaGVzdFNlY3RvcikgPyBOdW1iZXIoc2F2ZWRSYXcuaGlnaGVzdFNlY3RvcikgOiAxLFxuICAgIG11dGVkOiBCb29sZWFuKHNhdmVkUmF3Py5tdXRlZCksXG4gIH07XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKHNhdmUubXV0ZWQpO1xuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoKTtcbiAgdWkuc2V0TXV0ZWQoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBjb25zdCBjYW55b25TY2VuZSA9IG5ldyBDYW55b25TY2VuZSgpO1xuICBjYW55b25TY2VuZS5pbml0U2VydmljZXMoYXVkaW8sIHVpLCBzYXZlLmhpZ2hTY29yZSwgKG5ld0hpZ2gsIHNlY3Rvck51bSkgPT4ge1xuICAgIHNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIG5ld0hpZ2gpO1xuICAgIHNhdmUuaGlnaGVzdFNlY3RvciA9IE1hdGgubWF4KHNhdmUuaGlnaGVzdFNlY3Rvciwgc2VjdG9yTnVtKTtcbiAgICBzYXZlU3RhdGUoJ2FzeW1wdG90ZV9jYW55b25fc2F2ZScsIHNhdmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSk7XG5cbiAgdWkub24oJ3N0YXJ0JywgKCkgPT4gY2FueW9uU2NlbmUuc3RhcnROZXdSdW4oKSk7XG4gIHVpLm9uKCdza2lwU2NhbicsICgpID0+IGNhbnlvblNjZW5lLnNraXBTY2FuKCkpO1xuICB1aS5vbignYW5zd2VyU2NhbicsIChpZHg6IG51bWJlcikgPT4gY2FueW9uU2NlbmUuYW5zd2VyU2NhblF1ZXN0aW9uKGlkeCkpO1xuICB1aS5vbignbmV4dFNlY3RvcicsICgpID0+IGNhbnlvblNjZW5lLmFkdmFuY2VUb05leHRTZWN0b3IoKSk7XG4gIHVpLm9uKCdyZXN0YXJ0UnVuJywgKCkgPT4gY2FueW9uU2NlbmUuc3RhcnROZXdSdW4oKSk7XG4gIHVpLm9uKCd0b2dnbGVNdXRlJywgKCkgPT4ge1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHVpLnNldE11dGVkKG11dGVkKTtcbiAgICBzYXZlLm11dGVkID0gbXV0ZWQ7XG4gICAgc2F2ZVN0YXRlKCdhc3ltcHRvdGVfY2FueW9uX3NhdmUnLCBzYXZlKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MDkxNycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2NhbnlvblNjZW5lXSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoYm9vdGVkR2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGJvb3RlZEdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBib290ZWRHYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICB9KTtcblxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSBjYW55b25TY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICBzYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNhdmUuaGlnaFNjb3JlLCBzbmFwLmhpZ2hTY29yZSk7XG4gICAgICBzYXZlLmhpZ2hlc3RTZWN0b3IgPSBNYXRoLm1heChzYXZlLmhpZ2hlc3RTZWN0b3IsIHNuYXAuc2VjdG9ySW5kZXggKyAxKTtcbiAgICAgIHJldHVybiB7IGFzeW1wdG90ZV9jYW55b25fc2F2ZTogc2F2ZSB9O1xuICAgIH0sXG4gICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9LFxuICApO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGNhbnlvblNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNhbnlvblNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY2FueW9uU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY2FueW9uU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGNhbnlvblNjZW5lLnN0YXJ0TmV3UnVuKCk7XG4gICAgfSxcbiAgICBza2lwU2NhbigpIHtcbiAgICAgIGNhbnlvblNjZW5lLnNraXBTY2FuKCk7XG4gICAgfSxcbiAgICBhbnN3ZXJTY2FuKG9wdGlvbkluZGV4OiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBjYW55b25TY2VuZS5hbnN3ZXJTY2FuUXVlc3Rpb24ob3B0aW9uSW5kZXgpO1xuICAgIH0sXG4gICAgbmV4dFNlY3RvcigpIHtcbiAgICAgIGNhbnlvblNjZW5lLmFkdmFuY2VUb05leHRTZWN0b3IoKTtcbiAgICB9LFxuICAgIHJlc3RhcnRSdW4oKSB7XG4gICAgICBjYW55b25TY2VuZS5zdGFydE5ld1J1bigpO1xuICAgIH0sXG4gIH07XG5cbiAgdm9pZCBnYW1lO1xufVxuXG5ib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2N5YmVyX2Nhbnlvbl9iZ20ubXAzJyxcbiAgYm9vc3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2Jvb3N0LndhdicsXG4gIHBvcnRhbDogJ2Fzc2V0cy9hdWRpby9zZnhfcG9ydGFsLndhdicsXG4gIGZyYWN0dXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mcmFjdHVyZS53YXYnLFxuICBzY2FuX29rOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY2FuX29rLndhdicsXG4gIHNjYW5fZXJyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY2FuX2Vyci53YXYnLFxuICBjbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2VjdGlvbl9jbGVhci53YXYnLFxuICBzaGFyZDogJ2Fzc2V0cy9hdWRpby9zZnhfc2hhcmQud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlZDogaW5pdGlhbE11dGVkLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdhc3ltcHRvdGVfY2FueW9uX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgICAgaWYgKCF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWFuYWdlci5sb2FkKFRSQUNLUykudGhlbigoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgICAgfSkuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5sb2FkZWQgPSBmYWxzZTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgICBhd2FpdCB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM4LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAga2V5OiAnYm9vc3QnIHwgJ3BvcnRhbCcgfCAnZnJhY3R1cmUnIHwgJ3NjYW5fb2snIHwgJ3NjYW5fZXJyJyB8ICdjbGVhcicgfCAnc2hhcmQnIHwgJ2NsaWNrJyxcbiAgICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9LFxuICApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIG5vLW9wXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICAgIHRoaXMubWFuYWdlci5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJBVElPTkFMX1NFQ1RPUlMgfSBmcm9tICcuLi9zZWN0b3JzJztcbmltcG9ydCB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBIb2xlUG9ydGFsRGVmLFxuICBQbGF5UGhhc2UsXG4gIFJhdGlvbmFsU2VjdG9yLFxuICBWZXJ0aWNhbEFzeW1wdG90ZURlZixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi4vdWknO1xuXG5pbnRlcmZhY2UgRGF0YVNoYXJkIHtcbiAgbWF0aFg6IG51bWJlcjtcbiAgbWF0aFk6IG51bWJlcjtcbiAgY29sbGVjdGVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVHJhaWxQb2ludCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBib29zdGVkOiBib29sZWFuO1xuICB3YXJwaW5nOiBib29sZWFuO1xufVxuXG5jb25zdCBNQVhfTElWRVMgPSAzO1xuY29uc3QgVklFV19NQVRIX1dJRFRIID0gMTIuMDtcbmNvbnN0IFNLSUZGX1ZJRVdfRlJBQyA9IDAuMjQ7XG5cbmV4cG9ydCBjbGFzcyBDYW55b25TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgdWkhOiBVSUNvbnRyb2xsZXI7XG4gIHByaXZhdGUgb25TYXZlTWlsZXN0b25lPzogKHNjb3JlOiBudW1iZXIsIHNlY3RvckluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgLy8gUGFyYWxsYXggbGF5ZXJzXG4gIHByaXZhdGUgYmdTa3khOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZ0ZhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGJnTmVhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuXG4gIC8vIEdyYXBoaWNzIGxheWVyc1xuICBwcml2YXRlIGdyaWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd29ybGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhaWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gU3ByaXRlc1xuICBwcml2YXRlIHNraWZmITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBvcnRhbFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYXhpc0xhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGZlYXR1cmVMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBoYUxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuXG4gIC8vIElucHV0XG4gIHByaXZhdGUga2V5VXAhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleURvd24hOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVchOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVMhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIHBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyVGFyZ2V0U2NyZWVuWSA9IDA7XG5cbiAgLy8gVmlld3BvcnRcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHBoYXNlOiBQbGF5UGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIHNlY3RvckluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY2FuUXVlc3Rpb25JbmRleCA9IDA7XG4gIHByaXZhdGUgc2NhbkxvY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgc2luZ3VsYXJpdGllc1JldmVhbGVkID0gZmFsc2U7XG4gIHByaXZhdGUgaG9yaXpvbnRhbFJldmVhbGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IE1BWF9MSVZFUztcbiAgcHJpdmF0ZSBuZWFyTWlzc0NvdW50ID0gMDtcbiAgcHJpdmF0ZSBob2xlV2FycENvdW50ID0gMDtcbiAgcHJpdmF0ZSBzY2FuQm9udXNlcyA9IDA7XG5cbiAgLy8gU2tpZmYgcGh5c2ljcyBpbiBtYXRoIGNvb3JkaW5hdGVzXG4gIHByaXZhdGUgc2tpZmZYID0gLTM7XG4gIHByaXZhdGUgc2tpZmZZID0gMDtcbiAgcHJpdmF0ZSBza2lmZlZ5ID0gMDtcbiAgcHJpdmF0ZSBiYXNlU3BlZWQgPSAxLjY1OyAvLyBtYXRoIHVuaXRzIHBlciBzZWNvbmRcbiAgcHJpdmF0ZSBib29zdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB3YXJwVGltZXIgPSAwO1xuICBwcml2YXRlIHdhcnBTdGFydFggPSAwO1xuICBwcml2YXRlIHdhcnBUYXJnZXRYID0gMDtcbiAgcHJpdmF0ZSB3YXJwU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSB3YXJwVGFyZ2V0WSA9IDA7XG4gIHByaXZhdGUgaW52dWxuVGltZXIgPSAwO1xuICBwcml2YXRlIHJhaWxTeW5jVGltZXIgPSAwO1xuICBwcml2YXRlIHJld2luZFRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZXdpbmRGcm9tWCA9IDA7XG4gIHByaXZhdGUgcmV3aW5kRnJvbVkgPSAwO1xuXG4gIC8vIFBlci1zZWN0b3IgcnVudGltZSB0cmFja2luZ1xuICBwcml2YXRlIHBhc3NlZFZBcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBwcml2YXRlIHVzZWRIb2xlcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBwcml2YXRlIHNoYXJkczogRGF0YVNoYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHRyYWlsOiBUcmFpbFBvaW50W10gPSBbXTtcbiAgcHJpdmF0ZSBhbmltQ2xvY2sgPSAwO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDYW55b25TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdFNlcnZpY2VzKFxuICAgIGF1ZGlvOiBBdWRpb0NvbnRyb2xsZXIsXG4gICAgdWk6IFVJQ29udHJvbGxlcixcbiAgICBpbml0aWFsSGlnaFNjb3JlOiBudW1iZXIsXG4gICAgb25TYXZlTWlsZXN0b25lOiAoc2NvcmU6IG51bWJlciwgc2VjdG9ySW5kZXg6IG51bWJlcikgPT4gdm9pZCxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMudWkgPSB1aTtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IGluaXRpYWxIaWdoU2NvcmU7XG4gICAgdGhpcy5vblNhdmVNaWxlc3RvbmUgPSBvblNhdmVNaWxlc3RvbmU7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhbnlvbl9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL2Nhbnlvbl9za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW55b25fZmFyJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jYW55b25fZmFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FueW9uX25lYXInLCAnYXNzZXRzL2JhY2tncm91bmRzL2Nhbnlvbl9uZWFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaG92ZXJfc2tpZmYnLCAnYXNzZXRzL3Nwcml0ZXMvaG92ZXJfc2tpZmYucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdob2xlX3BvcnRhbCcsICdhc3NldHMvc3ByaXRlcy9ob2xlX3BvcnRhbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwO1xuXG4gICAgLy8gUmVzZXQgcnVudGltZSBhcnJheXMgY2xlYW5seSBvbiBjcmVhdGUvcmVzdGFydFxuICAgIHRoaXMucG9ydGFsU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuYXhpc0xhYmVscyA9IFtdO1xuICAgIHRoaXMuZmVhdHVyZUxhYmVscyA9IFtdO1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMudHJhaWwgPSBbXTtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5wb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wb2ludGVyVGFyZ2V0U2NyZWVuWSA9IDA7XG5cbiAgICAvLyAxLiBQYXJhbGxheCBiYWNrZ3JvdW5kIGxheWVyc1xuICAgIHRoaXMuYmdTa3kgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gsICdjYW55b25fc2t5Jykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdGYXIgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gsICdjYW55b25fZmFyJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDEpO1xuICAgIHRoaXMuYmdOZWFyID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdILCAnY2FueW9uX25lYXInKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyAyLiBWZWN0b3IgLyBuZW9uIGdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMuZ3JpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy53b3JsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy50cmFpbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyAzLiBIb3Zlci1Ta2lmZiBzcHJpdGUgKGNlbnRlcmVkIG9uIGNvcmUgaHVsbCBib2R5IGJveCBmcm9tIDUxMngxMjggbWV0YWRhdGEpXG4gICAgdGhpcy5za2lmZiA9IHRoaXMuYWRkLmltYWdlKHRoaXMudmlld1cgKiBTS0lGRl9WSUVXX0ZSQUMsIHRoaXMudmlld0ggKiAwLjUsICdob3Zlcl9za2lmZicpO1xuICAgIHRoaXMuc2tpZmYuc2V0T3JpZ2luKDI3MCAvIDUxMiwgNzcgLyAxMjgpO1xuICAgIHRoaXMuc2tpZmYuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA0LiBLZXlib2FyZCAmIFBvaW50ZXIgY29udHJvbHNcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5rZXlVcCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCk7XG4gICAgICB0aGlzLmtleURvd24gPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRE9XTik7XG4gICAgICB0aGlzLmtleVcgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyk7XG4gICAgICB0aGlzLmtleVMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXRTY3JlZW5ZID0gcG9pbnRlci55O1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5wb2ludGVyQWN0aXZlIHx8IHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIHRoaXMucG9pbnRlclRhcmdldFNjcmVlblkgPSBwb2ludGVyLnk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyA1LiBSZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lciAoY2xlYW5lZCB1cCBvbiBzaHV0ZG93bilcbiAgICB0aGlzLmxheW91dCh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gNi4gSW5pdGlhbGl6ZSB0aXRsZSBsaXZlIGJhY2tncm91bmQgZGVtb1xuICAgIHRoaXMuc2V0dXBTZWN0b3IoMCwgdHJ1ZSk7XG4gICAgdGhpcy5waGFzZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuYmdTa3kgJiYgdGhpcy5iZ0ZhciAmJiB0aGlzLmJnTmVhcikge1xuICAgICAgY29uc3Qgc2t5U2NhbGUgPSB0aGlzLnZpZXdIIC8gMTAyNDtcbiAgICAgIHRoaXMuYmdTa3kuc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICAgIHRoaXMuYmdTa3kuc2V0VGlsZVNjYWxlKHNreVNjYWxlLCBza3lTY2FsZSk7XG5cbiAgICAgIGNvbnN0IGZhclNjYWxlID0gdGhpcy52aWV3SCAvIDEwMjQ7XG4gICAgICB0aGlzLmJnRmFyLnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICB0aGlzLmJnRmFyLnNldFRpbGVTY2FsZShmYXJTY2FsZSwgZmFyU2NhbGUpO1xuXG4gICAgICBjb25zdCBuZWFyU2NhbGUgPSB0aGlzLnZpZXdIIC8gMTAyNDtcbiAgICAgIHRoaXMuYmdOZWFyLnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICB0aGlzLmJnTmVhci5zZXRUaWxlU2NhbGUobmVhclNjYWxlLCBuZWFyU2NhbGUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNraWZmKSB7XG4gICAgICAvLyBVbmlmb3JtIHNjYWxlIHJlbGF0aXZlIHRvIHZpZXdwb3J0IGhlaWdodCBzbyBza2lmZiBsb29rcyBzbGVlayBvbiBkZXNrdG9wIGFuZCBwaG9uZXNcbiAgICAgIGNvbnN0IHRhcmdldEJvZHlIID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3SCAqIDAuMDY4LCAyOCwgNTIpO1xuICAgICAgY29uc3QgdW5pZm9ybVNjYWxlID0gdGFyZ2V0Qm9keUggLyA4OTsgLy8gYm9keSBoZWlnaHQgaW4gaG92ZXJfc2tpZmYucG5nIGlzIDg5cHhcbiAgICAgIHRoaXMuc2tpZmYuc2V0U2NhbGUodW5pZm9ybVNjYWxlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudFNlY3RvcigpOiBSYXRpb25hbFNlY3RvciB7XG4gICAgcmV0dXJuIFJBVElPTkFMX1NFQ1RPUlNbdGhpcy5zZWN0b3JJbmRleF0gPz8gUkFUSU9OQUxfU0VDVE9SU1swXTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5uZWFyTWlzc0NvdW50ID0gMDtcbiAgICB0aGlzLmhvbGVXYXJwQ291bnQgPSAwO1xuICAgIHRoaXMuc2NhbkJvbnVzZXMgPSAwO1xuICAgIHRoaXMuc2VjdG9ySW5kZXggPSAwO1xuICAgIHRoaXMuZW50ZXJTZWN0b3JTY2FuKDApO1xuICB9XG5cbiAgcHVibGljIGVudGVyU2VjdG9yU2NhbihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZWN0b3JJbmRleCA9IFBoYXNlci5NYXRoLkNsYW1wKGluZGV4LCAwLCBSQVRJT05BTF9TRUNUT1JTLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMuc2V0dXBTZWN0b3IodGhpcy5zZWN0b3JJbmRleCwgZmFsc2UpO1xuICAgIHRoaXMucGhhc2UgPSAnc2Nhbic7XG4gICAgdGhpcy5zY2FuUXVlc3Rpb25JbmRleCA9IDA7XG4gICAgdGhpcy5zY2FuTG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLnNpbmd1bGFyaXRpZXNSZXZlYWxlZCA9IGZhbHNlO1xuICAgIHRoaXMuaG9yaXpvbnRhbFJldmVhbGVkID0gZmFsc2U7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICBjb25zdCBzZWN0b3IgPSB0aGlzLmdldEN1cnJlbnRTZWN0b3IoKTtcbiAgICBjb25zdCBxID0gc2VjdG9yLnNjYW5RdWVzdGlvbnNbMF07XG4gICAgaWYgKHEpIHtcbiAgICAgIHRoaXMudWkucmVuZGVyU2NhblF1ZXN0aW9uKHNlY3RvciwgcSwgMCwgc2VjdG9yLnNjYW5RdWVzdGlvbnMubGVuZ3RoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXVuY2hGbGlnaHQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYW5zd2VyU2NhblF1ZXN0aW9uKG9wdGlvbkluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NjYW4nIHx8IHRoaXMuc2NhbkxvY2tUaW1lciA+IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzZWN0b3IgPSB0aGlzLmdldEN1cnJlbnRTZWN0b3IoKTtcbiAgICBjb25zdCBxID0gc2VjdG9yLnNjYW5RdWVzdGlvbnNbdGhpcy5zY2FuUXVlc3Rpb25JbmRleF07XG4gICAgaWYgKCFxKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAob3B0aW9uSW5kZXggPT09IHEuY29ycmVjdEluZGV4KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NjYW5fb2snKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgdGhpcy5zY2FuQm9udXNlcyArPSAxO1xuICAgICAgdGhpcy51cGRhdGVIaWdoU2NvcmUoKTtcbiAgICAgIGlmIChxLnJldmVhbFR5cGUgPT09ICdzaW5ndWxhcml0aWVzJykge1xuICAgICAgICB0aGlzLnNpbmd1bGFyaXRpZXNSZXZlYWxlZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhvcml6b250YWxSZXZlYWxlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnNob3dTY2FuRmVlZGJhY2sob3B0aW9uSW5kZXgsIHRydWUsICdDQUxJQlJBVElPTiBMT0NLRUQhICsxNTAgUFRTJyk7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnNraWZmLnggKyAyMCwgdGhpcy5za2lmZi55IC0gMzYsICcrMTUwIENBTElCUkFURUQhJywgJyMzNGQzOTknKTtcbiAgICAgIHRoaXMuc2NhbkxvY2tUaW1lciA9IDAuNjU7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Nhbl9lcnInKTtcbiAgICAgIHRoaXMudWkuc2hvd1NjYW5GZWVkYmFjayhvcHRpb25JbmRleCwgZmFsc2UsIGBIaW50OiAke3EuaGludH1gKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2tpcFNjYW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzY2FuJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnNpbmd1bGFyaXRpZXNSZXZlYWxlZCA9IHRydWU7XG4gICAgdGhpcy5ob3Jpem9udGFsUmV2ZWFsZWQgPSB0cnVlO1xuICAgIHRoaXMubGF1bmNoRmxpZ2h0KCk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoRmxpZ2h0KCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnZmx5JztcbiAgICB0aGlzLnNpbmd1bGFyaXRpZXNSZXZlYWxlZCA9IHRydWU7XG4gICAgdGhpcy5ob3Jpem9udGFsUmV2ZWFsZWQgPSB0cnVlO1xuICAgIHRoaXMuc2NhbkxvY2tUaW1lciA9IDA7XG4gICAgY29uc3Qgc2VjdG9yID0gdGhpcy5nZXRDdXJyZW50U2VjdG9yKCk7XG4gICAgdGhpcy5za2lmZlggPSBzZWN0b3IueE1pbjtcbiAgICB0aGlzLnNraWZmWSA9IHRoaXMuc2FmZUN1cnZlWShzZWN0b3IsIHRoaXMuc2tpZmZYKTtcbiAgICB0aGlzLnNraWZmVnkgPSAwO1xuICAgIHRoaXMuYm9vc3RUaW1lciA9IDA7XG4gICAgdGhpcy53YXJwVGltZXIgPSAwO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAwLjg7XG4gICAgdGhpcy5wYXNzZWRWQXMuY2xlYXIoKTtcbiAgICB0aGlzLnVzZWRIb2xlcy5jbGVhcigpO1xuICAgIHRoaXMudHJhaWwgPSBbXTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VUb05leHRTZWN0b3IoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIGlmICh0aGlzLnNlY3RvckluZGV4ICsgMSA8IFJBVElPTkFMX1NFQ1RPUlMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmVudGVyU2VjdG9yU2Nhbih0aGlzLnNlY3RvckluZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGhhc2UgPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBTZWN0b3IoaW5kZXg6IG51bWJlciwgZm9yVGl0bGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzZWN0b3IgPSBSQVRJT05BTF9TRUNUT1JTW2luZGV4XSA/PyBSQVRJT05BTF9TRUNUT1JTWzBdO1xuICAgIHRoaXMuc2tpZmZYID0gc2VjdG9yLnhNaW47XG4gICAgdGhpcy5za2lmZlkgPSB0aGlzLnNhZmVDdXJ2ZVkoc2VjdG9yLCB0aGlzLnNraWZmWCk7XG4gICAgdGhpcy5za2lmZlZ5ID0gMDtcbiAgICB0aGlzLmJvb3N0VGltZXIgPSAwO1xuICAgIHRoaXMud2FycFRpbWVyID0gMDtcbiAgICB0aGlzLnJld2luZFRpbWVyID0gMDtcbiAgICB0aGlzLnBhc3NlZFZBcy5jbGVhcigpO1xuICAgIHRoaXMudXNlZEhvbGVzLmNsZWFyKCk7XG4gICAgdGhpcy50cmFpbCA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5zaW5ndWxhcml0aWVzUmV2ZWFsZWQgPSBmb3JUaXRsZTtcbiAgICB0aGlzLmhvcml6b250YWxSZXZlYWxlZCA9IGZvclRpdGxlO1xuXG4gICAgLy8gQ2xlYXIgb2xkIHBvcnRhbCBzcHJpdGVzIGFuZCBsYWJlbHNcbiAgICB0aGlzLnBvcnRhbFNwcml0ZXMuZm9yRWFjaCgocCkgPT4gcC5kZXN0cm95KCkpO1xuICAgIHRoaXMucG9ydGFsU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZmVhdHVyZUxhYmVscy5mb3JFYWNoKChsKSA9PiBsLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5mZWF0dXJlTGFiZWxzID0gW107XG4gICAgdGhpcy5heGlzTGFiZWxzLmZvckVhY2goKGwpID0+IGwuZGVzdHJveSgpKTtcbiAgICB0aGlzLmF4aXNMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmhhTGFiZWw/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmhhTGFiZWwgPSBudWxsO1xuXG4gICAgaWYgKHNlY3Rvci5ob3Jpem9udGFsQXN5bXB0b3RlLnkgIT09IG51bGwpIHtcbiAgICAgIHRoaXMuaGFMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgc2VjdG9yLmhvcml6b250YWxBc3ltcHRvdGUubGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q4YjRmZScsXG4gICAgICAgIHN0cm9rZTogJyMwNDA4MTgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KS5zZXRPcmlnaW4oMSwgMSkuc2V0RGVwdGgoMTApO1xuICAgIH1cblxuICAgIC8vIENyZWF0ZSBob2xlLXBvcnRhbCBzcHJpdGVzIGZvciB0aGlzIHNlY3RvclxuICAgIGZvciAoY29uc3QgaG9sZSBvZiBzZWN0b3IuaG9sZXMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdob2xlX3BvcnRhbCcpLnNldERlcHRoKDcpO1xuICAgICAgdGhpcy5wb3J0YWxTcHJpdGVzLnB1c2goc3ByaXRlKTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgaG9sZS5sYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTVjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MDgxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDEwKTtcbiAgICAgIHRoaXMuZmVhdHVyZUxhYmVscy5wdXNoKGxibCk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIFZBIGxhYmVsc1xuICAgIGZvciAoY29uc3QgdmEgb2Ygc2VjdG9yLnZlcnRpY2FsQXN5bXB0b3Rlcykge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGQudGV4dCgwLCAwLCB2YS5sYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmY2YjgxJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MDgxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDEwKTtcbiAgICAgIHRoaXMuZmVhdHVyZUxhYmVscy5wdXNoKGxibCk7XG4gICAgfVxuXG4gICAgLy8gUG9wdWxhdGUgZGF0YSBzaGFyZHMgYWxvbmcgc2FmZSBwYXJ0cyBvZiB0aGUgY3VydmVcbiAgICB0aGlzLnNoYXJkcyA9IFtdO1xuICAgIGNvbnN0IHN0ZXAgPSAxLjE1O1xuICAgIGZvciAobGV0IHggPSBzZWN0b3IueE1pbiArIDEuNDsgeCA8IHNlY3Rvci54TWF4IC0gMC44OyB4ICs9IHN0ZXApIHtcbiAgICAgIGNvbnN0IG5lYXJWQSA9IHNlY3Rvci52ZXJ0aWNhbEFzeW1wdG90ZXMuc29tZSgodmEpID0+IE1hdGguYWJzKHggLSB2YS54KSA8IDAuOTUpO1xuICAgICAgY29uc3QgbmVhckhvbGUgPSBzZWN0b3IuaG9sZXMuc29tZSgoaCkgPT4gTWF0aC5hYnMoeCAtIGgueCkgPCAwLjg1KTtcbiAgICAgIGlmIChuZWFyVkEgfHwgbmVhckhvbGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgeSA9IHNlY3Rvci5ldmFsRm4oeCk7XG4gICAgICBpZiAoIU51bWJlci5pc0Zpbml0ZSh5KSB8fCB5IDwgc2VjdG9yLnlNaW4gKyAwLjggfHwgeSA+IHNlY3Rvci55TWF4IC0gMC44KSBjb250aW51ZTtcbiAgICAgIHRoaXMuc2hhcmRzLnB1c2goeyBtYXRoWDogeCwgbWF0aFk6IHksIGNvbGxlY3RlZDogZmFsc2UgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzYWZlQ3VydmVZKHNlY3RvcjogUmF0aW9uYWxTZWN0b3IsIHg6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgcmF3ID0gc2VjdG9yLmV2YWxGbih4KTtcbiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZShyYXcpKSByZXR1cm4gMDtcbiAgICByZXR1cm4gUGhhc2VyLk1hdGguQ2xhbXAocmF3LCBzZWN0b3IueU1pbiArIDEuMCwgc2VjdG9yLnlNYXggLSAxLjApO1xuICB9XG5cbiAgLy8gQ29vcmRpbmF0ZSBjb252ZXJzaW9uc1xuICBwcml2YXRlIGdldENvcnJpZG9yQm91bmRzKCk6IHsgdG9wOiBudW1iZXI7IGJvdHRvbTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHRvcCA9IE1hdGgubWF4KDcyLCB0aGlzLnZpZXdIICogMC4xNCk7XG4gICAgY29uc3QgYm90dG9tID0gdGhpcy52aWV3SCAtIE1hdGgubWF4KDQ0LCB0aGlzLnZpZXdIICogMC4xMSk7XG4gICAgcmV0dXJuIHsgdG9wLCBib3R0b20gfTtcbiAgfVxuXG4gIHByaXZhdGUgbWF0aFhUb1NjcmVlblgobWF0aFg6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3Qgc2tpZmZTY3JlZW5YID0gdGhpcy52aWV3VyAqIFNLSUZGX1ZJRVdfRlJBQztcbiAgICBjb25zdCBweFBlclVuaXQgPSB0aGlzLnZpZXdXIC8gVklFV19NQVRIX1dJRFRIO1xuICAgIHJldHVybiBza2lmZlNjcmVlblggKyAobWF0aFggLSB0aGlzLnNraWZmWCkgKiBweFBlclVuaXQ7XG4gIH1cblxuICBwcml2YXRlIG1hdGhZVG9TY3JlZW5ZKG1hdGhZOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHNlY3RvciA9IHRoaXMuZ2V0Q3VycmVudFNlY3RvcigpO1xuICAgIGNvbnN0IHsgdG9wLCBib3R0b20gfSA9IHRoaXMuZ2V0Q29ycmlkb3JCb3VuZHMoKTtcbiAgICBjb25zdCB0ID0gKG1hdGhZIC0gc2VjdG9yLnlNaW4pIC8gKHNlY3Rvci55TWF4IC0gc2VjdG9yLnlNaW4pO1xuICAgIHJldHVybiBib3R0b20gLSB0ICogKGJvdHRvbSAtIHRvcCk7XG4gIH1cblxuICBwcml2YXRlIHNjcmVlbllUb01hdGhZKHNjcmVlblk6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3Qgc2VjdG9yID0gdGhpcy5nZXRDdXJyZW50U2VjdG9yKCk7XG4gICAgY29uc3QgeyB0b3AsIGJvdHRvbSB9ID0gdGhpcy5nZXRDb3JyaWRvckJvdW5kcygpO1xuICAgIGNvbnN0IHQgPSAoYm90dG9tIC0gc2NyZWVuWSkgLyBNYXRoLm1heCgxLCBib3R0b20gLSB0b3ApO1xuICAgIHJldHVybiBQaGFzZXIuTWF0aC5DbGFtcChzZWN0b3IueU1pbiArIHQgKiAoc2VjdG9yLnlNYXggLSBzZWN0b3IueU1pbiksIHNlY3Rvci55TWluICsgMC40LCBzZWN0b3IueU1heCAtIDAuNCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltQ2xvY2sgKz0gZHQ7XG4gICAgY29uc3Qgc2VjdG9yID0gdGhpcy5nZXRDdXJyZW50U2VjdG9yKCk7XG5cbiAgICAvLyBVcGRhdGUgY2FsbG91dHMgYW5kIHNwYXJrcyByZWdhcmRsZXNzIG9mIHBoYXNlXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXNBbmRDYWxsb3V0cyhkdCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gTGl2ZSBhbmltYXRlZCBjeWJlcnB1bmsgY2FueW9uIGRlbW8gYmVoaW5kIHRpdGxlXG4gICAgICB0aGlzLnNraWZmWCArPSAxLjM1ICogZHQ7XG4gICAgICBpZiAodGhpcy5za2lmZlggPiBzZWN0b3IueE1heCAtIDEuMikge1xuICAgICAgICB0aGlzLnNraWZmWCA9IHNlY3Rvci54TWluO1xuICAgICAgICB0aGlzLnRyYWlsID0gW107XG4gICAgICB9XG4gICAgICBjb25zdCB0YXJnZXRZID0gdGhpcy5zYWZlQ3VydmVZKHNlY3RvciwgdGhpcy5za2lmZlggKyAwLjM1KTtcbiAgICAgIC8vIEF2b2lkIFZBIGluIHRpdGxlIGF1dG9waWxvdFxuICAgICAgbGV0IGRlc2lyZWRZID0gdGFyZ2V0WTtcbiAgICAgIGZvciAoY29uc3QgdmEgb2Ygc2VjdG9yLnZlcnRpY2FsQXN5bXB0b3Rlcykge1xuICAgICAgICBpZiAoTWF0aC5hYnModGhpcy5za2lmZlggLSB2YS54KSA8IDEuOCkge1xuICAgICAgICAgIGRlc2lyZWRZID0gdmEuZ2FwQ2VudGVyWTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY29uc3QgcHJldlkgPSB0aGlzLnNraWZmWTtcbiAgICAgIHRoaXMuc2tpZmZZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc2tpZmZZLCBkZXNpcmVkWSwgTWF0aC5taW4oMSwgZHQgKiA0LjUpKTtcbiAgICAgIHRoaXMuc2tpZmZWeSA9ICh0aGlzLnNraWZmWSAtIHByZXZZKSAvIE1hdGgubWF4KDAuMDAxLCBkdCk7XG4gICAgICB0aGlzLnNjcm9sbFBhcmFsbGF4KDEuMzUgKiBkdCk7XG4gICAgICB0aGlzLnJlY29yZFRyYWlsKGZhbHNlLCBmYWxzZSk7XG4gICAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzY2FuJykge1xuICAgICAgLy8gR2VudGxlIGhvdmVyIGNydWlzZSBhdCBzZWN0b3Igc3RhcnQgd2hpbGUgY2FsaWJyYXRpbmdcbiAgICAgIHRoaXMuc2Nyb2xsUGFyYWxsYXgoMC41NSAqIGR0KTtcbiAgICAgIGNvbnN0IGhvdmVyVGFyZ2V0ID0gdGhpcy5zYWZlQ3VydmVZKHNlY3Rvciwgc2VjdG9yLnhNaW4pICsgTWF0aC5zaW4odGhpcy5hbmltQ2xvY2sgKiAyLjgpICogMC4yNTtcbiAgICAgIHRoaXMuc2tpZmZZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc2tpZmZZLCBob3ZlclRhcmdldCwgTWF0aC5taW4oMSwgZHQgKiA0KSk7XG4gICAgICB0aGlzLnNraWZmVnkgPSBNYXRoLmNvcyh0aGlzLmFuaW1DbG9jayAqIDIuOCkgKiAwLjU7XG4gICAgICB0aGlzLnJlY29yZFRyYWlsKGZhbHNlLCBmYWxzZSk7XG5cbiAgICAgIGlmICh0aGlzLnNjYW5Mb2NrVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuc2NhbkxvY2tUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc2NhbkxvY2tUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zY2FuUXVlc3Rpb25JbmRleCArPSAxO1xuICAgICAgICAgIGlmICh0aGlzLnNjYW5RdWVzdGlvbkluZGV4IDwgc2VjdG9yLnNjYW5RdWVzdGlvbnMubGVuZ3RoKSB7XG4gICAgICAgICAgICB0aGlzLnVpLnJlbmRlclNjYW5RdWVzdGlvbihcbiAgICAgICAgICAgICAgc2VjdG9yLFxuICAgICAgICAgICAgICBzZWN0b3Iuc2NhblF1ZXN0aW9uc1t0aGlzLnNjYW5RdWVzdGlvbkluZGV4XSxcbiAgICAgICAgICAgICAgdGhpcy5zY2FuUXVlc3Rpb25JbmRleCxcbiAgICAgICAgICAgICAgc2VjdG9yLnNjYW5RdWVzdGlvbnMubGVuZ3RoLFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5sYXVuY2hGbGlnaHQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Jld2luZGluZycpIHtcbiAgICAgIHRoaXMucmV3aW5kVGltZXIgLT0gZHQ7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IDEgLSBNYXRoLm1heCgwLCB0aGlzLnJld2luZFRpbWVyIC8gMC41NSk7XG4gICAgICBjb25zdCBlYXNlZCA9IDEgLSBNYXRoLnBvdygxIC0gcHJvZ3Jlc3MsIDMpO1xuICAgICAgdGhpcy5za2lmZlggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5yZXdpbmRGcm9tWCwgc2VjdG9yLnhNaW4sIGVhc2VkKTtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMuc2FmZUN1cnZlWShzZWN0b3IsIHNlY3Rvci54TWluKTtcbiAgICAgIHRoaXMuc2tpZmZZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucmV3aW5kRnJvbVksIHN0YXJ0WSwgZWFzZWQpO1xuICAgICAgdGhpcy5zY3JvbGxQYXJhbGxheCgtNC41ICogZHQpO1xuICAgICAgdGhpcy5yZWNvcmRUcmFpbChmYWxzZSwgdHJ1ZSk7XG5cbiAgICAgIGlmICh0aGlzLnJld2luZFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5za2lmZi5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICAgIHRoaXMucGhhc2UgPSAnZ2FtZW92ZXInO1xuICAgICAgICAgIHRoaXMudXBkYXRlSGlnaFNjb3JlKCk7XG4gICAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ2ZseSc7XG4gICAgICAgICAgdGhpcy5za2lmZlggPSBzZWN0b3IueE1pbjtcbiAgICAgICAgICB0aGlzLnNraWZmWSA9IHN0YXJ0WTtcbiAgICAgICAgICB0aGlzLnNraWZmVnkgPSAwO1xuICAgICAgICAgIHRoaXMuaW52dWxuVGltZXIgPSAxLjE7XG4gICAgICAgICAgdGhpcy5wYXNzZWRWQXMuY2xlYXIoKTtcbiAgICAgICAgICB0aGlzLnVzZWRIb2xlcy5jbGVhcigpO1xuICAgICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2ZseScpIHtcbiAgICAgIHRoaXMuc2Nyb2xsUGFyYWxsYXgoMC4zNSAqIGR0KTtcbiAgICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA9PT0gQUNUSVZFIENBTllPTiBGTElHSFQgPT09XG4gICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPiAwKSB0aGlzLmludnVsblRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmJvb3N0VGltZXIgPiAwKSB0aGlzLmJvb3N0VGltZXIgLT0gZHQ7XG5cbiAgICAvLyAxLiBXYXJwIHR1bm5lbCBzaG9ydGN1dCBoYW5kbGluZ1xuICAgIGlmICh0aGlzLndhcnBUaW1lciA+IDApIHtcbiAgICAgIHRoaXMud2FycFRpbWVyIC09IGR0O1xuICAgICAgY29uc3QgdCA9IDEgLSBNYXRoLm1heCgwLCB0aGlzLndhcnBUaW1lciAvIDAuNTUpO1xuICAgICAgY29uc3QgZWFzZWQgPSB0IDwgMC41ID8gMiAqIHQgKiB0IDogMSAtIE1hdGgucG93KC0yICogdCArIDIsIDIpIC8gMjtcbiAgICAgIHRoaXMuc2tpZmZYID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMud2FycFN0YXJ0WCwgdGhpcy53YXJwVGFyZ2V0WCwgZWFzZWQpO1xuICAgICAgdGhpcy5za2lmZlkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy53YXJwU3RhcnRZLCB0aGlzLndhcnBUYXJnZXRZLCBlYXNlZCk7XG4gICAgICB0aGlzLnNraWZmVnkgPSAwO1xuICAgICAgdGhpcy5zY3JvbGxQYXJhbGxheCg1LjIgKiBkdCk7XG4gICAgICB0aGlzLnJlY29yZFRyYWlsKGZhbHNlLCB0cnVlKTtcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC42NSkge1xuICAgICAgICB0aGlzLnNwYXduU3BhcmsodGhpcy5za2lmZi54IC0gMTYsIHRoaXMuc2tpZmYueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI4LCAtMjgwLCAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4MCwgMHgzOGU4ZmYsIDMuNSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIFZlcnRpY2FsIHN0ZWVyaW5nIGlucHV0IChLZXlib2FyZCArIEdhbWVwYWQgKyBQb2ludGVyL1RvdWNoKVxuICAgIGxldCBtb3ZlSW5wdXQgPSAwO1xuICAgIGlmICh0aGlzLmtleVVwPy5pc0Rvd24gfHwgdGhpcy5rZXlXPy5pc0Rvd24pIG1vdmVJbnB1dCArPSAxO1xuICAgIGlmICh0aGlzLmtleURvd24/LmlzRG93biB8fCB0aGlzLmtleVM/LmlzRG93bikgbW92ZUlucHV0IC09IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmdcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAocGFkcykge1xuICAgICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGF4aXNZID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgICAgaWYgKE1hdGguYWJzKGF4aXNZKSA+IDAuMTgpIHtcbiAgICAgICAgICBtb3ZlSW5wdXQgLT0gYXhpc1k7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgbW92ZUlucHV0ICs9IDE7XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIG1vdmVJbnB1dCAtPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChNYXRoLmFicyhtb3ZlSW5wdXQpID4gMC4wNSkge1xuICAgICAgY29uc3QgdGFyZ2V0VnkgPSBQaGFzZXIuTWF0aC5DbGFtcChtb3ZlSW5wdXQsIC0xLCAxKSAqIDYuNDtcbiAgICAgIHRoaXMuc2tpZmZWeSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnNraWZmVnksIHRhcmdldFZ5LCBNYXRoLm1pbigxLCBkdCAqIDExKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBvaW50ZXJBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHRhcmdldE1hdGhZID0gdGhpcy5zY3JlZW5ZVG9NYXRoWSh0aGlzLnBvaW50ZXJUYXJnZXRTY3JlZW5ZKTtcbiAgICAgIGNvbnN0IGRpZmYgPSB0YXJnZXRNYXRoWSAtIHRoaXMuc2tpZmZZO1xuICAgICAgY29uc3QgdGFyZ2V0VnkgPSBQaGFzZXIuTWF0aC5DbGFtcChkaWZmICogNy41LCAtNy4yLCA3LjIpO1xuICAgICAgdGhpcy5za2lmZlZ5ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc2tpZmZWeSwgdGFyZ2V0VnksIE1hdGgubWluKDEsIGR0ICogMTQpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU21vb3RoIGRhbXBpbmdcbiAgICAgIHRoaXMuc2tpZmZWeSAqPSBNYXRoLnBvdygwLjA2LCBkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5za2lmZlkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNraWZmWSArIHRoaXMuc2tpZmZWeSAqIGR0LCBzZWN0b3IueU1pbiArIDAuNDUsIHNlY3Rvci55TWF4IC0gMC40NSk7XG5cbiAgICAvLyAzLiBGb3J3YXJkIHByb2dyZXNzaW9uXG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5nZXRTcGVlZE11bHRpcGxpZXIoKTtcbiAgICBjb25zdCBkeCA9IHRoaXMuYmFzZVNwZWVkICogc3BlZWRNdWx0ICogZHQ7XG4gICAgY29uc3QgcHJldlggPSB0aGlzLnNraWZmWDtcbiAgICB0aGlzLnNraWZmWCArPSBkeDtcbiAgICB0aGlzLnNjcm9sbFBhcmFsbGF4KGR4ICogMS4xKTtcbiAgICB0aGlzLnJlY29yZFRyYWlsKHRoaXMuYm9vc3RUaW1lciA+IDAsIGZhbHNlKTtcblxuICAgIC8vIEdvbGRlbiBib29zdCB0cmFpbCBwYXJ0aWNsZXNcbiAgICBpZiAodGhpcy5ib29zdFRpbWVyID4gMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC43KSB7XG4gICAgICB0aGlzLnNwYXduU3BhcmsoXG4gICAgICAgIHRoaXMuc2tpZmYueCAtIDE4LFxuICAgICAgICB0aGlzLnNraWZmLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgLTIyMCAtIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDExMCxcbiAgICAgICAgMHhmZmQxNWMsXG4gICAgICAgIDMuMixcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gNC4gSG9yaXpvbnRhbCBBc3ltcHRvdGUgR3VpZGUgUmFpbCBzeW5jIGJvbnVzXG4gICAgaWYgKHNlY3Rvci5ob3Jpem9udGFsQXN5bXB0b3RlLnkgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGhhWSA9IHNlY3Rvci5ob3Jpem9udGFsQXN5bXB0b3RlLnk7XG4gICAgICBjb25zdCBkaXN0SEEgPSBNYXRoLmFicyh0aGlzLnNraWZmWSAtIGhhWSk7XG4gICAgICBjb25zdCBuZWFyQW55VkEgPSBzZWN0b3IudmVydGljYWxBc3ltcHRvdGVzLnNvbWUoKHZhKSA9PiBNYXRoLmFicyh0aGlzLnNraWZmWCAtIHZhLngpIDwgMS4zKTtcbiAgICAgIGlmIChkaXN0SEEgPCAwLjUgJiYgIW5lYXJBbnlWQSkge1xuICAgICAgICB0aGlzLnJhaWxTeW5jVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnJhaWxTeW5jVGltZXIgPj0gMC40NSkge1xuICAgICAgICAgIHRoaXMucmFpbFN5bmNUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgICAgICB0aGlzLnVwZGF0ZUhpZ2hTY29yZSgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFyayh0aGlzLnNraWZmLnggLSAxNCwgdGhpcy5za2lmZi55LCAtMTYwLCAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MCwgMHhjMDg0ZmMsIDIuOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBEYXRhIFNoYXJkcyBhbG9uZyB0aGUgcmF0aW9uYWwgY3VydmVcbiAgICBmb3IgKGNvbnN0IHNoYXJkIG9mIHRoaXMuc2hhcmRzKSB7XG4gICAgICBpZiAoc2hhcmQuY29sbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHRoaXMuc2tpZmZYIC0gc2hhcmQubWF0aFgsIHRoaXMuc2tpZmZZIC0gc2hhcmQubWF0aFkpO1xuICAgICAgaWYgKGQgPCAwLjc4KSB7XG4gICAgICAgIHNoYXJkLmNvbGxlY3RlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICAgIHRoaXMudXBkYXRlSGlnaFNjb3JlKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hhcmQnLCB7IGppdHRlcjogMC4wOCB9KTtcbiAgICAgICAgY29uc3Qgc3ggPSB0aGlzLm1hdGhYVG9TY3JlZW5YKHNoYXJkLm1hdGhYKTtcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLm1hdGhZVG9TY3JlZW5ZKHNoYXJkLm1hdGhZKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDg7XG4gICAgICAgICAgdGhpcy5zcGF3blNwYXJrKHN4LCBzeSwgTWF0aC5jb3MoYW5nKSAqIDEzMCwgTWF0aC5zaW4oYW5nKSAqIDEzMCwgMHgzOGU4ZmYsIDMpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gUmVtb3ZhYmxlIEhvbGUtUG9ydGFsIHNob3J0Y3V0IGNoZWNrXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWN0b3IuaG9sZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnVzZWRIb2xlcy5oYXMoaSkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaG9sZSA9IHNlY3Rvci5ob2xlc1tpXTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHRoaXMuc2tpZmZYIC0gaG9sZS54LCB0aGlzLnNraWZmWSAtIGhvbGUueSk7XG4gICAgICBpZiAoZGlzdCA8IDAuOTUpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VySG9sZVdhcnAoaSwgaG9sZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDcuIFZlcnRpY2FsIEFzeW1wdG90ZSBjb2xsaXNpb24gJiBOZWFyLU1pc3MgQ2xlYXJhbmNlIEJvb3N0IGNoZWNrXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWN0b3IudmVydGljYWxBc3ltcHRvdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB2YSA9IHNlY3Rvci52ZXJ0aWNhbEFzeW1wdG90ZXNbaV07XG4gICAgICBjb25zdCBjcm9zc2VkID0gKHByZXZYIDw9IHZhLnggKyAwLjE4ICYmIHRoaXMuc2tpZmZYID49IHZhLnggLSAwLjE4KTtcbiAgICAgIGlmICghY3Jvc3NlZCB8fCB0aGlzLnBhc3NlZFZBcy5oYXMoaSkpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBnYXBUb3AgPSB2YS5nYXBDZW50ZXJZICsgdmEuZ2FwSGFsZkhlaWdodDtcbiAgICAgIGNvbnN0IGdhcEJvdHRvbSA9IHZhLmdhcENlbnRlclkgLSB2YS5nYXBIYWxmSGVpZ2h0O1xuICAgICAgY29uc3QgaW5zaWRlR2FwID0gdGhpcy5za2lmZlkgPD0gZ2FwVG9wICYmIHRoaXMuc2tpZmZZID49IGdhcEJvdHRvbTtcblxuICAgICAgaWYgKCFpbnNpZGVHYXAgJiYgdGhpcy5pbnZ1bG5UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckh1bGxGcmFjdHVyZSh2YSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gUGFzc2VkIHNhZmVseSB0aHJvdWdoIHRoZSBieXBhc3MgcmlmdCEgQ2hlY2sgbmVhci1taXNzIGNsZWFyYW5jZSBkaXN0YW5jZVxuICAgICAgaWYgKHRoaXMuc2tpZmZYID49IHZhLnggKyAwLjE1KSB7XG4gICAgICAgIHRoaXMucGFzc2VkVkFzLmFkZChpKTtcbiAgICAgICAgY29uc3QgZGlzdFRvRWRnZSA9IE1hdGgubWluKE1hdGguYWJzKGdhcFRvcCAtIHRoaXMuc2tpZmZZKSwgTWF0aC5hYnModGhpcy5za2lmZlkgLSBnYXBCb3R0b20pKTtcbiAgICAgICAgaWYgKGRpc3RUb0VkZ2UgPCAwLjcyKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyTmVhck1pc3NCb29zdCh2YSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICAgICAgdGhpcy51cGRhdGVIaWdoU2NvcmUoKTtcbiAgICAgICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnNraWZmLnggKyAxMiwgdGhpcy5za2lmZi55IC0gMzAsICcrMTAwIENMRUFSIScsICcjMzhlOGZmJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA4LiBTZWN0b3IgY29tcGxldGlvbiBjaGVja1xuICAgIGlmICh0aGlzLnNraWZmWCA+PSBzZWN0b3IueE1heCkge1xuICAgICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgICB0aGlzLnVwZGF0ZUhpZ2hTY29yZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGVhcicpO1xuICAgICAgdGhpcy5vblNhdmVNaWxlc3RvbmU/Lih0aGlzLmhpZ2hTY29yZSwgdGhpcy5zZWN0b3JJbmRleCArIDEpO1xuICAgICAgdGhpcy5waGFzZSA9IHRoaXMuc2VjdG9ySW5kZXggKyAxID49IFJBVElPTkFMX1NFQ1RPUlMubGVuZ3RoID8gJ3ZpY3RvcnknIDogJ3NlY3Rvcl9jbGVhcic7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgdGhpcy5yZW5kZXJXb3JsZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySG9sZVdhcnAoaG9sZUlkeDogbnVtYmVyLCBob2xlOiBIb2xlUG9ydGFsRGVmKTogdm9pZCB7XG4gICAgY29uc3Qgc2VjdG9yID0gdGhpcy5nZXRDdXJyZW50U2VjdG9yKCk7XG4gICAgdGhpcy51c2VkSG9sZXMuYWRkKGhvbGVJZHgpO1xuICAgIHRoaXMuaG9sZVdhcnBDb3VudCArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgIHRoaXMudXBkYXRlSGlnaFNjb3JlKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwb3J0YWwnKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDIwKTtcblxuICAgIC8vIE1hcmsgYW55IFZBcyBza2lwcGVkIGJ5IHRoZSBzaG9ydGN1dCB0dW5uZWwgYXMgcGFzc2VkXG4gICAgc2VjdG9yLnZlcnRpY2FsQXN5bXB0b3Rlcy5mb3JFYWNoKCh2YSwgaWR4KSA9PiB7XG4gICAgICBpZiAodmEueCA+IGhvbGUueCAmJiB2YS54IDwgaG9sZS53YXJwVG9YKSB7XG4gICAgICAgIHRoaXMucGFzc2VkVkFzLmFkZChpZHgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy53YXJwU3RhcnRYID0gdGhpcy5za2lmZlg7XG4gICAgdGhpcy53YXJwU3RhcnRZID0gdGhpcy5za2lmZlk7XG4gICAgdGhpcy53YXJwVGFyZ2V0WCA9IE1hdGgubWluKGhvbGUud2FycFRvWCwgc2VjdG9yLnhNYXggLSAwLjYpO1xuICAgIHRoaXMud2FycFRhcmdldFkgPSB0aGlzLnNhZmVDdXJ2ZVkoc2VjdG9yLCB0aGlzLndhcnBUYXJnZXRYKTtcbiAgICB0aGlzLndhcnBUaW1lciA9IDAuNTU7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDEuMDtcblxuICAgIGNvbnN0IHN4ID0gdGhpcy5tYXRoWFRvU2NyZWVuWChob2xlLngpO1xuICAgIGNvbnN0IHN5ID0gdGhpcy5tYXRoWVRvU2NyZWVuWShob2xlLnkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAyMDtcbiAgICAgIGNvbnN0IHNwZCA9IDEyMCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnNwYXduU3Bhcmsoc3gsIHN5LCBNYXRoLmNvcyhhbmcpICogc3BkLCBNYXRoLnNpbihhbmcpICogc3BkLCBpICUgMiA9PT0gMCA/IDB4MzhlOGZmIDogMHhmZmQxNWMsIDQpO1xuICAgIH1cbiAgICB0aGlzLnNwYXduQ2FsbG91dChzeCwgc3kgLSAzNCwgJyszMDAgSE9MRSBTSE9SVENVVCEnLCAnI2ZmZDE1YycpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTmVhck1pc3NCb29zdCh2YTogVmVydGljYWxBc3ltcHRvdGVEZWYpOiB2b2lkIHtcbiAgICB0aGlzLm5lYXJNaXNzQ291bnQgKz0gMTtcbiAgICB0aGlzLmJvb3N0VGltZXIgPSAyLjI7XG4gICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgdGhpcy51cGRhdGVIaWdoU2NvcmUoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Jvb3N0Jyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG5cbiAgICBjb25zdCB3YWxsWCA9IHRoaXMubWF0aFhUb1NjcmVlblgodmEueCk7XG4gICAgY29uc3Qgc2tpZmZZID0gdGhpcy5tYXRoWVRvU2NyZWVuWSh0aGlzLnNraWZmWSk7XG4gICAgLy8gU2NhdHRlciBnb2xkZW4gZnJpY3Rpb24gc3BhcmtzIHNhZmVseSBhd2F5IGZyb20gdGhlIHJlZCBiYXJyaWVyXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCB2eCA9IDEwMCArIE1hdGgucmFuZG9tKCkgKiAyNDA7XG4gICAgICBjb25zdCB2eSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2MDtcbiAgICAgIHRoaXMuc3Bhd25TcGFyayh3YWxsWCArIDYsIHNraWZmWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLCB2eCwgdnksIDB4ZmZkMTVjLCAzLjYpO1xuICAgIH1cbiAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnNraWZmLnggKyAxNiwgdGhpcy5za2lmZi55IC0gMzQsICcrMjUwIE5FQVItTUlTUyBCT09TVCEnLCAnI2ZmZDE1YycpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySHVsbEZyYWN0dXJlKHZhOiBWZXJ0aWNhbEFzeW1wdG90ZURlZik6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmcmFjdHVyZScpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzMwLCAzMCwgNDBdKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDEyKTtcblxuICAgIC8vIFBoYXNlciA0IGZpbGwgdGludCBmbGFzaFxuICAgIHRoaXMuc2tpZmYuc2V0VGludCgweGZmM2I1Yykuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcblxuICAgIGNvbnN0IHN4ID0gdGhpcy5tYXRoWFRvU2NyZWVuWCh2YS54KTtcbiAgICBjb25zdCBzeSA9IHRoaXMubWF0aFlUb1NjcmVlblkodGhpcy5za2lmZlkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gODAgKyBNYXRoLnJhbmRvbSgpICogMjIwO1xuICAgICAgdGhpcy5zcGF3blNwYXJrKHN4LCBzeSwgTWF0aC5jb3MoYW5nKSAqIHNwZCwgTWF0aC5zaW4oYW5nKSAqIHNwZCwgaSAlIDIgPT09IDAgPyAweGZmM2I1YyA6IDB4MzhlOGZmLCA0LjIpO1xuICAgIH1cbiAgICB0aGlzLnNwYXduQ2FsbG91dChzeCwgc3kgLSAzMiwgJ0hVTEwgRlJBQ1RVUkUgXHUyMDE0IFJFV0lORElORyEnLCAnI2ZmNmI4MScpO1xuXG4gICAgdGhpcy5waGFzZSA9ICdyZXdpbmRpbmcnO1xuICAgIHRoaXMucmV3aW5kVGltZXIgPSAwLjU1O1xuICAgIHRoaXMucmV3aW5kRnJvbVggPSB0aGlzLnNraWZmWDtcbiAgICB0aGlzLnJld2luZEZyb21ZID0gdGhpcy5za2lmZlk7XG4gICAgdGhpcy5ib29zdFRpbWVyID0gMDtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JvbGxQYXJhbGxheChhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHB4ID0gYW1vdW50ICogNTQ7XG4gICAgdGhpcy5iZ1NreS50aWxlUG9zaXRpb25YICs9IHB4ICogMC4xNDtcbiAgICB0aGlzLmJnRmFyLnRpbGVQb3NpdGlvblggKz0gcHggKiAwLjQyO1xuICAgIHRoaXMuYmdOZWFyLnRpbGVQb3NpdGlvblggKz0gcHggKiAwLjkyO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRUcmFpbChib29zdGVkOiBib29sZWFuLCB3YXJwaW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc3ggPSB0aGlzLm1hdGhYVG9TY3JlZW5YKHRoaXMuc2tpZmZYKSAtIDI0O1xuICAgIGNvbnN0IHN5ID0gdGhpcy5tYXRoWVRvU2NyZWVuWSh0aGlzLnNraWZmWSk7XG4gICAgdGhpcy50cmFpbC5wdXNoKHsgeDogc3gsIHk6IHN5LCBhbHBoYTogMSwgYm9vc3RlZCwgd2FycGluZyB9KTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy50cmFpbC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy50cmFpbFtpXS54IC09ICh3YXJwaW5nID8gOSA6IGJvb3N0ZWQgPyA2LjUgOiA0LjIpO1xuICAgICAgdGhpcy50cmFpbFtpXS5hbHBoYSAtPSAwLjAzMjtcbiAgICAgIGlmICh0aGlzLnRyYWlsW2ldLmFscGhhIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmFpbC5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnRyYWlsLmxlbmd0aCA+IDQ4KSB7XG4gICAgICB0aGlzLnRyYWlsLnNoaWZ0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrKHg6IG51bWJlciwgeTogbnVtYmVyLCB2eDogbnVtYmVyLCB2eTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBzaXplOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zcGFya3MubGVuZ3RoID4gMTQwKSByZXR1cm47XG4gICAgdGhpcy5zcGFya3MucHVzaCh7IHgsIHksIHZ4LCB2eSwgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LCBtYXhMaWZlOiAwLjcsIGNvbG9yLCBzaXplIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbGxvdXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZC50ZXh0KHgsIHksIG1lc3NhZ2UsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdBdWRpb3dpZGUnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yLFxuICAgICAgc3Ryb2tlOiAnIzA0MDgxOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuY2FsbG91dHMucHVzaCh7IHRleHQsIHZ5OiAtNDIsIGxpZmU6IDEuMCwgbWF4TGlmZTogMS4wIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXNBbmRDYWxsb3V0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMubGlmZSAtPSBkdDtcbiAgICAgIGMudGV4dC55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCBjLmxpZmUgLyBjLm1heExpZmUpKTtcbiAgICAgIGlmIChjLmxpZmUgPD0gMCkge1xuICAgICAgICBjLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNhbGxvdXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldvcmxkKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlY3RvciA9IHRoaXMuZ2V0Q3VycmVudFNlY3RvcigpO1xuICAgIGNvbnN0IHsgdG9wLCBib3R0b20gfSA9IHRoaXMuZ2V0Q29ycmlkb3JCb3VuZHMoKTtcblxuICAgIHRoaXMuZ3JpZEdmeC5jbGVhcigpO1xuICAgIHRoaXMud29ybGRHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRyYWlsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuXG4gICAgLy8gMS4gU3VidGxlIGN5YmVycHVuayBjb29yZGluYXRlIGdyaWRcbiAgICBjb25zdCB2aXNpYmxlTGVmdFggPSBNYXRoLmZsb29yKHRoaXMuc2tpZmZYIC0gVklFV19NQVRIX1dJRFRIICogU0tJRkZfVklFV19GUkFDKSAtIDE7XG4gICAgY29uc3QgdmlzaWJsZVJpZ2h0WCA9IE1hdGguY2VpbCh0aGlzLnNraWZmWCArIFZJRVdfTUFUSF9XSURUSCAqICgxIC0gU0tJRkZfVklFV19GUkFDKSkgKyAxO1xuXG4gICAgdGhpcy5ncmlkR2Z4LmxpbmVTdHlsZSgxLCAweDM4ZThmZiwgMC4wOCk7XG4gICAgZm9yIChsZXQgZ3ggPSB2aXNpYmxlTGVmdFg7IGd4IDw9IHZpc2libGVSaWdodFg7IGd4KyspIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5tYXRoWFRvU2NyZWVuWChneCk7XG4gICAgICBpZiAoc3ggPCAtMTAgfHwgc3ggPiB0aGlzLnZpZXdXICsgMTApIGNvbnRpbnVlO1xuICAgICAgaWYgKGd4ID09PSAwKSB7XG4gICAgICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC4yMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEsIDB4MzhlOGZmLCAwLjA3KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2VlbihzeCwgdG9wLCBzeCwgYm90dG9tKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBneSA9IE1hdGguY2VpbChzZWN0b3IueU1pbik7IGd5IDw9IE1hdGguZmxvb3Ioc2VjdG9yLnlNYXgpOyBneSArPSAyKSB7XG4gICAgICBjb25zdCBzeSA9IHRoaXMubWF0aFlUb1NjcmVlblkoZ3kpO1xuICAgICAgaWYgKGd5ID09PSAwKSB7XG4gICAgICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC4yMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEsIDB4MzhlOGZmLCAwLjA3KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2VlbigwLCBzeSwgdGhpcy52aWV3Vywgc3kpO1xuICAgIH1cblxuICAgIC8vIDIuIEhvcml6b250YWwgQXN5bXB0b3RlIEd1aWRlIFJhaWwgKGdsb3dpbmcgZGFzaGVkIHZpb2xldC90ZWFsIHJhaWwpXG4gICAgaWYgKHNlY3Rvci5ob3Jpem9udGFsQXN5bXB0b3RlLnkgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGhhU2NyZWVuWSA9IHRoaXMubWF0aFlUb1NjcmVlblkoc2VjdG9yLmhvcml6b250YWxBc3ltcHRvdGUueSk7XG4gICAgICBjb25zdCByYWlsQWxwaGEgPSB0aGlzLmhvcml6b250YWxSZXZlYWxlZCA/IDAuODUgOiAwLjM7XG4gICAgICAvLyBTb2Z0IG91dGVyIGdsb3dcbiAgICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDgsIDB4YzA4NGZjLCByYWlsQWxwaGEgKiAwLjE4KTtcbiAgICAgIHRoaXMud29ybGRHZngubGluZUJldHdlZW4oMCwgaGFTY3JlZW5ZLCB0aGlzLnZpZXdXLCBoYVNjcmVlblkpO1xuICAgICAgLy8gRGFzaGVkIHJhaWwgY29yZVxuICAgICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMi41LCAweGMwODRmYywgcmFpbEFscGhhKTtcbiAgICAgIGNvbnN0IGRhc2hMZW4gPSAxODtcbiAgICAgIGNvbnN0IGdhcExlbiA9IDEyO1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gKHRoaXMuYW5pbUNsb2NrICogNDUpICUgKGRhc2hMZW4gKyBnYXBMZW4pO1xuICAgICAgZm9yIChsZXQgeCA9IC1vZmZzZXQ7IHggPCB0aGlzLnZpZXdXOyB4ICs9IGRhc2hMZW4gKyBnYXBMZW4pIHtcbiAgICAgICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2Vlbih4LCBoYVNjcmVlblksIHggKyBkYXNoTGVuLCBoYVNjcmVlblkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaGFMYWJlbCkge1xuICAgICAgICB0aGlzLmhhTGFiZWwuc2V0VmlzaWJsZSh0aGlzLnBoYXNlICE9PSAndGl0bGUnKTtcbiAgICAgICAgdGhpcy5oYUxhYmVsLnNldEFscGhhKHJhaWxBbHBoYSk7XG4gICAgICAgIHRoaXMuaGFMYWJlbC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC0gMTgsIGhhU2NyZWVuWSAtIDYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEdsb3dpbmcgQ3lhbiBSYXRpb25hbCBDdXJ2ZSBUcmFpbCB5ID0gZih4KVxuICAgIGNvbnN0IHNhbXBsZUNvdW50ID0gMTYwO1xuICAgIGNvbnN0IHhTdGFydCA9IHRoaXMuc2tpZmZYIC0gVklFV19NQVRIX1dJRFRIICogU0tJRkZfVklFV19GUkFDO1xuICAgIGNvbnN0IHhFbmQgPSB0aGlzLnNraWZmWCArIFZJRVdfTUFUSF9XSURUSCAqICgxIC0gU0tJRkZfVklFV19GUkFDKTtcbiAgICBjb25zdCBkeFNhbXBsZSA9ICh4RW5kIC0geFN0YXJ0KSAvIHNhbXBsZUNvdW50O1xuXG4gICAgY29uc3QgZHJhd0N1cnZlUGFzcyA9ICh3aWR0aDogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBhbHBoYTogbnVtYmVyKSA9PiB7XG4gICAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZSh3aWR0aCwgY29sb3IsIGFscGhhKTtcbiAgICAgIGxldCBkcmF3aW5nID0gZmFsc2U7XG4gICAgICBsZXQgcHJldlNjcmVlblkgPSAwO1xuXG4gICAgICBjb25zdCBmaW5pc2hCcmFuY2ggPSAoKSA9PiB7XG4gICAgICAgIGlmIChkcmF3aW5nKSB7XG4gICAgICAgICAgdGhpcy53b3JsZEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgZHJhd2luZyA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IG14ID0geFN0YXJ0ICsgaSAqIGR4U2FtcGxlO1xuICAgICAgICBpZiAobXggPCBzZWN0b3IueE1pbiAtIDAuNSB8fCBteCA+IHNlY3Rvci54TWF4ICsgMC41KSB7XG4gICAgICAgICAgZmluaXNoQnJhbmNoKCk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgLy8gQnJlYWsgY2xlYW5seSBuZWFyIHZlcnRpY2FsIGFzeW1wdG90ZXMgJiBob2xlc1xuICAgICAgICBjb25zdCBuZWFyVkEgPSBzZWN0b3IudmVydGljYWxBc3ltcHRvdGVzLnNvbWUoKHZhKSA9PiBNYXRoLmFicyhteCAtIHZhLngpIDwgMC4xOCk7XG4gICAgICAgIGNvbnN0IG5lYXJIb2xlID0gc2VjdG9yLmhvbGVzLnNvbWUoKGgpID0+IE1hdGguYWJzKG14IC0gaC54KSA8IDAuMjIpO1xuICAgICAgICBpZiAobmVhclZBIHx8IG5lYXJIb2xlKSB7XG4gICAgICAgICAgZmluaXNoQnJhbmNoKCk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbXkgPSBzZWN0b3IuZXZhbEZuKG14KTtcbiAgICAgICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUobXkpIHx8IG15IDwgc2VjdG9yLnlNaW4gLSAwLjQgfHwgbXkgPiBzZWN0b3IueU1heCArIDAuNCkge1xuICAgICAgICAgIGZpbmlzaEJyYW5jaCgpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHN4ID0gdGhpcy5tYXRoWFRvU2NyZWVuWChteCk7XG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5tYXRoWVRvU2NyZWVuWShteSk7XG4gICAgICAgIGlmIChkcmF3aW5nICYmIE1hdGguYWJzKHN5IC0gcHJldlNjcmVlblkpIDwgdGhpcy52aWV3SCAqIDAuNDUpIHtcbiAgICAgICAgICB0aGlzLndvcmxkR2Z4LmxpbmVUbyhzeCwgc3kpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGZpbmlzaEJyYW5jaCgpO1xuICAgICAgICAgIHRoaXMud29ybGRHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy53b3JsZEdmeC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgICBkcmF3aW5nID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBwcmV2U2NyZWVuWSA9IHN5O1xuICAgICAgfVxuICAgICAgZmluaXNoQnJhbmNoKCk7XG4gICAgfTtcblxuICAgIGRyYXdDdXJ2ZVBhc3MoOSwgMHgzOGU4ZmYsIDAuMTgpO1xuICAgIGRyYXdDdXJ2ZVBhc3MoMywgMHg3ZGY5ZmYsIDAuOTIpO1xuXG4gICAgLy8gNC4gRGF0YSBTaGFyZHNcbiAgICBmb3IgKGNvbnN0IHNoYXJkIG9mIHRoaXMuc2hhcmRzKSB7XG4gICAgICBpZiAoc2hhcmQuY29sbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5tYXRoWFRvU2NyZWVuWChzaGFyZC5tYXRoWCk7XG4gICAgICBpZiAoc3ggPCAtMjAgfHwgc3ggPiB0aGlzLnZpZXdXICsgMjApIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLm1hdGhZVG9TY3JlZW5ZKHNoYXJkLm1hdGhZKSArIE1hdGguc2luKHRoaXMuYW5pbUNsb2NrICogNCArIHNoYXJkLm1hdGhYKSAqIDQ7XG4gICAgICBjb25zdCByID0gNztcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbFN0eWxlKDB4MzhlOGZmLCAwLjI1KTtcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbENpcmNsZShzeCwgc3ksIHIgKiAxLjcpO1xuICAgICAgdGhpcy53b3JsZEdmeC5maWxsU3R5bGUoMHg3ZGY5ZmYsIDAuOTUpO1xuICAgICAgdGhpcy53b3JsZEdmeC5maWxsVHJpYW5nbGUoc3gsIHN5IC0gciwgc3ggKyByICogMC43NSwgc3ksIHN4LCBzeSArIHIpO1xuICAgICAgdGhpcy53b3JsZEdmeC5maWxsVHJpYW5nbGUoc3gsIHN5IC0gciwgc3ggLSByICogMC43NSwgc3ksIHN4LCBzeSArIHIpO1xuICAgIH1cblxuICAgIC8vIDUuIFZlcnRpY2FsIEFzeW1wdG90ZSBGb3JjZSBGaWVsZHMgKGdsb3dpbmcgZGFzaGVkIHJlZCB3YWxscyArIGJ5cGFzcyByaWZ0ICsgZ29sZGVuIG5lYXItbWlzcyB6b25lKVxuICAgIGNvbnN0IGxhYmVsU3RhcnRJZHggPSBzZWN0b3IuaG9sZXMubGVuZ3RoO1xuICAgIHNlY3Rvci52ZXJ0aWNhbEFzeW1wdG90ZXMuZm9yRWFjaCgodmEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLm1hdGhYVG9TY3JlZW5YKHZhLngpO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5mZWF0dXJlTGFiZWxzW2xhYmVsU3RhcnRJZHggKyBpZHhdO1xuICAgICAgaWYgKHN4IDwgLTYwIHx8IHN4ID4gdGhpcy52aWV3VyArIDYwKSB7XG4gICAgICAgIGxibD8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGxibD8uc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihzeCwgdG9wICsgNik7XG5cbiAgICAgIGNvbnN0IGdhcFRvcFkgPSB0aGlzLm1hdGhZVG9TY3JlZW5ZKHZhLmdhcENlbnRlclkgKyB2YS5nYXBIYWxmSGVpZ2h0KTtcbiAgICAgIGNvbnN0IGdhcEJvdFkgPSB0aGlzLm1hdGhZVG9TY3JlZW5ZKHZhLmdhcENlbnRlclkgLSB2YS5nYXBIYWxmSGVpZ2h0KTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC43NSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDcgKyBpZHgpO1xuICAgICAgY29uc3Qgd2FsbEFscGhhID0gdGhpcy5zaW5ndWxhcml0aWVzUmV2ZWFsZWQgPyAwLjk1IDogMC40NTtcblxuICAgICAgY29uc3QgZHJhd1JlZEJlYW0gPSAoeTE6IG51bWJlciwgeTI6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAoeTIgPD0geTEpIHJldHVybjtcbiAgICAgICAgLy8gQ3JpbXNvbiBvdXRlciBlbmVyZ3kgZ2xvd1xuICAgICAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZSgxOCwgMHhmZjJhNTUsIDAuMTYgKiBwdWxzZSAqIHdhbGxBbHBoYSk7XG4gICAgICAgIHRoaXMud29ybGRHZngubGluZUJldHdlZW4oc3gsIHkxLCBzeCwgeTIpO1xuICAgICAgICAvLyBEYXNoZWQgbGFzZXIgY29yZVxuICAgICAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZSg0LCAweGZmM2I1Yywgd2FsbEFscGhhKTtcbiAgICAgICAgY29uc3QgZGFzaCA9IDE0O1xuICAgICAgICBjb25zdCBnYXAgPSA5O1xuICAgICAgICBjb25zdCBzY3JvbGxPZmYgPSAodGhpcy5hbmltQ2xvY2sgKiA1NSkgJSAoZGFzaCArIGdhcCk7XG4gICAgICAgIGZvciAobGV0IHkgPSB5MSAtIHNjcm9sbE9mZjsgeSA8IHkyOyB5ICs9IGRhc2ggKyBnYXApIHtcbiAgICAgICAgICBjb25zdCBzZWdTdGFydCA9IE1hdGgubWF4KHkxLCB5KTtcbiAgICAgICAgICBjb25zdCBzZWdFbmQgPSBNYXRoLm1pbih5MiwgeSArIGRhc2gpO1xuICAgICAgICAgIGlmIChzZWdFbmQgPiBzZWdTdGFydCkge1xuICAgICAgICAgICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihzeCwgc2VnU3RhcnQsIHN4LCBzZWdFbmQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICAvLyBCcmlnaHQgd2hpdGUtcGluayBjZW50ZXIgZmlsYW1lbnRcbiAgICAgICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMS41LCAweGZmZDBkYywgMC44ICogd2FsbEFscGhhKTtcbiAgICAgICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihzeCwgeTEsIHN4LCB5Mik7XG4gICAgICB9O1xuXG4gICAgICBkcmF3UmVkQmVhbSh0b3AsIGdhcFRvcFkpO1xuICAgICAgZHJhd1JlZEJlYW0oZ2FwQm90WSwgYm90dG9tKTtcblxuICAgICAgLy8gR29sZGVuIG5lYXItbWlzcyBjbGVhcmFuY2UgaGFsbyBhdCB0aGUgcmlmdCBlbWl0dGVyIHRpcHNcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbFN0eWxlKDB4ZmZkMTVjLCAwLjIyICogcHVsc2UpO1xuICAgICAgdGhpcy53b3JsZEdmeC5maWxsQ2lyY2xlKHN4LCBnYXBUb3BZLCAxNik7XG4gICAgICB0aGlzLndvcmxkR2Z4LmZpbGxDaXJjbGUoc3gsIGdhcEJvdFksIDE2KTtcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbFN0eWxlKDB4ZmYzYjVjLCAxKTtcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbENpcmNsZShzeCwgZ2FwVG9wWSwgNik7XG4gICAgICB0aGlzLndvcmxkR2Z4LmZpbGxDaXJjbGUoc3gsIGdhcEJvdFksIDYpO1xuXG4gICAgICAvLyBDeWFuIHNhZmUtcmlmdCBjaGV2cm9uIGd1aWRlIGluc2lkZSB0aGUgZ2FwXG4gICAgICBjb25zdCBtaWRHYXBZID0gKGdhcFRvcFkgKyBnYXBCb3RZKSAqIDAuNTtcbiAgICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjY1ICogcHVsc2UpO1xuICAgICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihzeCAtIDgsIG1pZEdhcFkgLSAxMCwgc3ggKyA0LCBtaWRHYXBZKTtcbiAgICAgIHRoaXMud29ybGRHZngubGluZUJldHdlZW4oc3ggKyA0LCBtaWRHYXBZLCBzeCAtIDgsIG1pZEdhcFkgKyAxMCk7XG4gICAgfSk7XG5cbiAgICAvLyA2LiBSZW1vdmFibGUgSG9sZS1Qb3J0YWxzIChob2xsb3cgZ2xvd2luZyByaW5ncylcbiAgICBzZWN0b3IuaG9sZXMuZm9yRWFjaCgoaG9sZSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMubWF0aFhUb1NjcmVlblgoaG9sZS54KTtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5tYXRoWVRvU2NyZWVuWShob2xlLnkpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5wb3J0YWxTcHJpdGVzW2lkeF07XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmZlYXR1cmVMYWJlbHNbaWR4XTtcbiAgICAgIGlmICghc3ByaXRlKSByZXR1cm47XG4gICAgICBjb25zdCBvblNjcmVlbiA9IHN4ID4gLTgwICYmIHN4IDwgdGhpcy52aWV3VyArIDgwO1xuICAgICAgc3ByaXRlLnNldFZpc2libGUob25TY3JlZW4pO1xuICAgICAgbGJsPy5zZXRWaXNpYmxlKG9uU2NyZWVuKTtcbiAgICAgIGlmICghb25TY3JlZW4pIHJldHVybjtcblxuICAgICAgY29uc3QgdGFyZ2V0RGlhbWV0ZXIgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnZpZXdIICogMC4xMzUsIDUyLCA4Nik7XG4gICAgICBzcHJpdGUuc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZSh0YXJnZXREaWFtZXRlciAvIDI1Nik7XG4gICAgICBzcHJpdGUuc2V0Um90YXRpb24odGhpcy5hbmltQ2xvY2sgKiAxLjQpO1xuICAgICAgc3ByaXRlLnNldEFscGhhKHRoaXMudXNlZEhvbGVzLmhhcyhpZHgpID8gMC4zNSA6IDAuOTYpO1xuXG4gICAgICBsYmw/LnNldFBvc2l0aW9uKHN4LCBzeSAtIHRhcmdldERpYW1ldGVyICogMC41OCk7XG5cbiAgICAgIC8vIE91dGVyIGhvbG9ncmFwaGljIHB1bHNlIHJpbmdcbiAgICAgIGNvbnN0IHB1bHNlUiA9IHRhcmdldERpYW1ldGVyICogKDAuNTYgKyAwLjA4ICogTWF0aC5zaW4odGhpcy5hbmltQ2xvY2sgKiA1KSk7XG4gICAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MzhlOGZmLCAwLjU1KTtcbiAgICAgIHRoaXMud29ybGRHZnguc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgcHVsc2VSKTtcbiAgICB9KTtcblxuICAgIC8vIDcuIFNlY3RvciBFeGl0IEdhdGUgYXQgeE1heFxuICAgIGNvbnN0IGV4aXRYID0gdGhpcy5tYXRoWFRvU2NyZWVuWChzZWN0b3IueE1heCk7XG4gICAgaWYgKGV4aXRYID4gLTQwICYmIGV4aXRYIDwgdGhpcy52aWV3VyArIDQwKSB7XG4gICAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZSgxMiwgMHgzNGQzOTksIDAuMjIpO1xuICAgICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihleGl0WCwgdG9wLCBleGl0WCwgYm90dG9tKTtcbiAgICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDMsIDB4MzRkMzk5LCAwLjkpO1xuICAgICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihleGl0WCwgdG9wLCBleGl0WCwgYm90dG9tKTtcbiAgICB9XG5cbiAgICAvLyA4LiBDeWFuIC8gR29sZCBTa2lmZiBSaWJib24gVHJhaWxcbiAgICBpZiAodGhpcy50cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMudHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcDAgPSB0aGlzLnRyYWlsW2kgLSAxXTtcbiAgICAgICAgY29uc3QgcDEgPSB0aGlzLnRyYWlsW2ldO1xuICAgICAgICBjb25zdCBjb2xvciA9IHAxLndhcnBpbmcgPyAweDdkZjlmZiA6IHAxLmJvb3N0ZWQgPyAweGZmZDE1YyA6IDB4MzhlOGZmO1xuICAgICAgICBjb25zdCB3aWR0aCA9IChwMS53YXJwaW5nID8gOSA6IHAxLmJvb3N0ZWQgPyA3IDogNC41KSAqIHAxLmFscGhhO1xuICAgICAgICB0aGlzLnRyYWlsR2Z4LmxpbmVTdHlsZSh3aWR0aCwgY29sb3IsIHAxLmFscGhhICogMC43OCk7XG4gICAgICAgIHRoaXMudHJhaWxHZngubGluZUJldHdlZW4ocDAueCwgcDAueSwgcDEueCwgcDEueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOS4gVXBkYXRlIEhvdmVyLVNraWZmIHBvc2l0aW9uICYgcGl0Y2hcbiAgICBjb25zdCBza2lmZlNjcmVlblggPSB0aGlzLm1hdGhYVG9TY3JlZW5YKHRoaXMuc2tpZmZYKSArICh0aGlzLmJvb3N0VGltZXIgPiAwID8gMTQgOiAwKTtcbiAgICBjb25zdCBza2lmZlNjcmVlblkgPSB0aGlzLm1hdGhZVG9TY3JlZW5ZKHRoaXMuc2tpZmZZKTtcbiAgICB0aGlzLnNraWZmLnNldFBvc2l0aW9uKHNraWZmU2NyZWVuWCwgc2tpZmZTY3JlZW5ZKTtcbiAgICBjb25zdCBwaXRjaCA9IFBoYXNlci5NYXRoLkNsYW1wKC10aGlzLnNraWZmVnkgKiAwLjA1NSwgLTAuMzIsIDAuMzIpO1xuICAgIHRoaXMuc2tpZmYuc2V0Um90YXRpb24ocGl0Y2gpO1xuICAgIGlmICh0aGlzLmludnVsblRpbWVyID4gMCAmJiB0aGlzLnBoYXNlID09PSAnZmx5Jykge1xuICAgICAgdGhpcy5za2lmZi5zZXRBbHBoYSgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuYW5pbUNsb2NrICogMjQpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5za2lmZi5zZXRBbHBoYSgxKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gU3BhcmsgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHMuY29sb3IsIGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUgKiBhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFNwZWVkTXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLndhcnBUaW1lciA+IDApIHJldHVybiAyLjQ7XG4gICAgaWYgKHRoaXMuYm9vc3RUaW1lciA+IDApIHJldHVybiAxLjU1O1xuICAgIHJldHVybiAxLjAgKyB0aGlzLnNlY3RvckluZGV4ICogMC4wNTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGlnaFNjb3JlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2VjdG9yID0gdGhpcy5nZXRDdXJyZW50U2VjdG9yKCk7XG4gICAgY29uc3QgcHJvZ3Jlc3MgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICh0aGlzLnNraWZmWCAtIHNlY3Rvci54TWluKSAvIE1hdGgubWF4KDAuMDEsIHNlY3Rvci54TWF4IC0gc2VjdG9yLnhNaW4pLFxuICAgICAgMCxcbiAgICAgIDEsXG4gICAgKTtcbiAgICBjb25zdCBzY3JlZW4gPSB0aGlzLnBoYXNlID09PSAndGl0bGUnXG4gICAgICA/ICd0aXRsZSdcbiAgICAgIDogdGhpcy5waGFzZSA9PT0gJ2dhbWVvdmVyJyB8fCB0aGlzLnBoYXNlID09PSAndmljdG9yeSdcbiAgICAgICAgPyAnZ2FtZW92ZXInXG4gICAgICAgIDogJ3BsYXlpbmcnO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBzZWN0b3JJbmRleDogdGhpcy5zZWN0b3JJbmRleCxcbiAgICAgIHNlY3RvckNvdW50OiBSQVRJT05BTF9TRUNUT1JTLmxlbmd0aCxcbiAgICAgIHByb2dyZXNzLFxuICAgICAgbmVhck1pc3NDb3VudDogdGhpcy5uZWFyTWlzc0NvdW50LFxuICAgICAgaG9sZVdhcnBDb3VudDogdGhpcy5ob2xlV2FycENvdW50LFxuICAgICAgc2NhbkJvbnVzZXM6IHRoaXMuc2NhbkJvbnVzZXMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnNraWZmWCAqIDEwMCkgLyAxMDAsXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5za2lmZlkgKiAxMDApIC8gMTAwLFxuICAgICAgICB2eTogTWF0aC5yb3VuZCh0aGlzLnNraWZmVnkgKiAxMDApIC8gMTAwLFxuICAgICAgICBzcGVlZE11bHRpcGxpZXI6IE1hdGgucm91bmQodGhpcy5nZXRTcGVlZE11bHRpcGxpZXIoKSAqIDEwMCkgLyAxMDAsXG4gICAgICAgIGluV2FycDogdGhpcy53YXJwVGltZXIgPiAwLFxuICAgICAgICBib29zdGluZzogdGhpcy5ib29zdFRpbWVyID4gMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51aSkgcmV0dXJuO1xuICAgIHRoaXMudWkuc3luY1N0YXRlKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpLCB0aGlzLmdldEN1cnJlbnRTZWN0b3IoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBSYXRpb25hbFNlY3RvciB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUkFUSU9OQUxfU0VDVE9SUzogUmF0aW9uYWxTZWN0b3JbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdIeXBlcmJvbGljIFJpZnQnLFxuICAgIHN1YnRpdGxlOiAnU2ltcGxlIFZlcnRpY2FsICYgSG9yaXpvbnRhbCBBc3ltcHRvdGUnLFxuICAgIG51bURpc3BsYXk6ICcyJyxcbiAgICBkZW5EaXNwbGF5OiAneCAtIDMnLFxuICAgIG51bUZhY3RvcmVkOiAnMicsXG4gICAgZGVuRmFjdG9yZWQ6ICd4IC0gMycsXG4gICAgZXZhbEZuOiAoeDogbnVtYmVyKSA9PiAyIC8gKHggLSAzKSxcbiAgICB4TWluOiAtMyxcbiAgICB4TWF4OiAxMSxcbiAgICB5TWluOiAtNixcbiAgICB5TWF4OiA2LFxuICAgIHZlcnRpY2FsQXN5bXB0b3RlczogW1xuICAgICAgeyB4OiAzLCBnYXBTaWRlOiAnYm90dG9tJywgZ2FwQ2VudGVyWTogLTMuMiwgZ2FwSGFsZkhlaWdodDogMS44NSwgbGFiZWw6ICdWQTogeCA9IDMnIH0sXG4gICAgXSxcbiAgICBob2xlczogW10sXG4gICAgaG9yaXpvbnRhbEFzeW1wdG90ZToge1xuICAgICAgeTogMCxcbiAgICAgIGxhYmVsOiAnSEE6IHkgPSAwJyxcbiAgICAgIGRlZ3JlZVJ1bGU6ICdkZWcoTikgPCBkZWcoRCkgXHUyMTkyIHkgPSAwJyxcbiAgICB9LFxuICAgIHNjYW5RdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMV92YScsXG4gICAgICAgIHByb21wdDogJ1doZXJlIGlzIHRoZSBpbXBhc3NhYmxlIFZlcnRpY2FsIEFzeW1wdG90ZSBmb3JjZSBmaWVsZD8nLFxuICAgICAgICBvcHRpb25zOiBbJ3ggPSAzICh6ZXJvIG9mIGRlbm9taW5hdG9yKScsICd4ID0gLTMnLCAneCA9IDInLCAnTm8gdmVydGljYWwgYXN5bXB0b3RlJ10sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJ1NldCB0aGUgZGVub21pbmF0b3IgZXF1YWwgdG8gemVybzogeCAtIDMgPSAwIFx1MjE5MiB4ID0gMy4nLFxuICAgICAgICByZXZlYWxUeXBlOiAnc2luZ3VsYXJpdGllcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MxX2hhJyxcbiAgICAgICAgcHJvbXB0OiAnQ29tcGFyZSBsZWFkaW5nIGRlZ3JlZXMgdG8gbG9jayB0aGUgSG9yaXpvbnRhbCBBc3ltcHRvdGUgcmFpbDonLFxuICAgICAgICBvcHRpb25zOiBbJ3kgPSAwIChkZWcgTiA8IGRlZyBEKScsICd5ID0gMiAoZGVnIE4gPSBkZWcgRCknLCAneSA9IDMnLCAnTm9uZSAoZGVnIE4gPiBkZWcgRCknXSxcbiAgICAgICAgY29ycmVjdEluZGV4OiAwLFxuICAgICAgICBoaW50OiAnTnVtZXJhdG9yIGRlZ3JlZSBpcyAwLCBkZW5vbWluYXRvciBkZWdyZWUgaXMgMSBcdTIxOTIgSEEgaXMgeSA9IDAuJyxcbiAgICAgICAgcmV2ZWFsVHlwZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ0NhbmNlbGVkIENvbmR1aXQnLFxuICAgIHN1YnRpdGxlOiAnUmVtb3ZhYmxlIEhvbGUtUG9ydGFsIFNob3J0Y3V0JyxcbiAgICBudW1EaXNwbGF5OiAneFx1MDBCMiAtIDQnLFxuICAgIGRlbkRpc3BsYXk6ICd4IC0gMicsXG4gICAgbnVtRmFjdG9yZWQ6ICcoeCAtIDIpKHggKyAyKScsXG4gICAgZGVuRmFjdG9yZWQ6ICcoeCAtIDIpJyxcbiAgICBldmFsRm46ICh4OiBudW1iZXIpID0+ICh4ICsgMikgKiAwLjY1IC0gMS4yLFxuICAgIHhNaW46IC0zLFxuICAgIHhNYXg6IDEwLFxuICAgIHlNaW46IC02LFxuICAgIHlNYXg6IDYsXG4gICAgdmVydGljYWxBc3ltcHRvdGVzOiBbXSxcbiAgICBob2xlczogW1xuICAgICAgeyB4OiAyLCB5OiAxLjQsIHdhcnBUb1g6IDYuMiwgbGFiZWw6ICdIT0xFOiB4ID0gMicgfSxcbiAgICBdLFxuICAgIGhvcml6b250YWxBc3ltcHRvdGU6IHtcbiAgICAgIHk6IG51bGwsXG4gICAgICBsYWJlbDogJ0hBOiBOb25lIChTbGFudCknLFxuICAgICAgZGVncmVlUnVsZTogJ2RlZyhOKSA+IGRlZyhEKSBcdTIxOTIgTm8gSG9yaXpvbnRhbCBSYWlsJyxcbiAgICB9LFxuICAgIHNjYW5RdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMl9ob2xlJyxcbiAgICAgICAgcHJvbXB0OiAnRmFjdG9yICh4XHUwMEIyIC0gNCkvKHggLSAyKS4gV2hhdCBoYXBwZW5zIGF0IHggPSAyPycsXG4gICAgICAgIG9wdGlvbnM6IFsnUmVtb3ZhYmxlIEhvbGUtUG9ydGFsIChmYWN0b3IgY2FuY2VscyknLCAnVmVydGljYWwgQXN5bXB0b3RlIFdhbGwnLCAnSG9yaXpvbnRhbCBBc3ltcHRvdGUnLCAneC1pbnRlcmNlcHQnXSxcbiAgICAgICAgY29ycmVjdEluZGV4OiAwLFxuICAgICAgICBoaW50OiAnKHggLSAyKSBhcHBlYXJzIGluIGJvdGggbnVtZXJhdG9yIGFuZCBkZW5vbWluYXRvciwgc28gaXQgY2FuY2VscyBpbnRvIGEgSG9sZS1Qb3J0YWwhJyxcbiAgICAgICAgcmV2ZWFsVHlwZTogJ3Npbmd1bGFyaXRpZXMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMl9oYScsXG4gICAgICAgIHByb21wdDogJ0NvbXBhcmUgbGVhZGluZyBkZWdyZWVzOiBkZWcoTikgPSAyLCBkZWcoRCkgPSAxLiBIb3Jpem9udGFsIEFzeW1wdG90ZT8nLFxuICAgICAgICBvcHRpb25zOiBbJ05vbmUgKGRlZyBOID4gZGVnIEQpJywgJ3kgPSAwJywgJ3kgPSAxJywgJ3kgPSAtMiddLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICdXaGVuIG51bWVyYXRvciBkZWdyZWUgZXhjZWVkcyBkZW5vbWluYXRvciBkZWdyZWUsIHRoZXJlIGlzIG5vIGhvcml6b250YWwgYXN5bXB0b3RlLicsXG4gICAgICAgIHJldmVhbFR5cGU6ICdob3Jpem9udGFsJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdUd2luIFBvbGUgR29yZ2UnLFxuICAgIHN1YnRpdGxlOiAnSG9sZS1Qb3J0YWwgKyBWZXJ0aWNhbCBBc3ltcHRvdGUgKyBFcXVhbCBEZWdyZWVzJyxcbiAgICBudW1EaXNwbGF5OiAnMnhcdTAwQjIgLSAyeCAtIDEyJyxcbiAgICBkZW5EaXNwbGF5OiAneFx1MDBCMiAtIDknLFxuICAgIG51bUZhY3RvcmVkOiAnMih4IC0gMykoeCArIDIpJyxcbiAgICBkZW5GYWN0b3JlZDogJyh4IC0gMykoeCArIDMpJyxcbiAgICBldmFsRm46ICh4OiBudW1iZXIpID0+ICgyICogKHggKyAyKSkgLyAoeCArIDMpLFxuICAgIHhNaW46IC03LFxuICAgIHhNYXg6IDEwLFxuICAgIHlNaW46IC02LFxuICAgIHlNYXg6IDYsXG4gICAgdmVydGljYWxBc3ltcHRvdGVzOiBbXG4gICAgICB7IHg6IC0zLCBnYXBTaWRlOiAndG9wJywgZ2FwQ2VudGVyWTogMy4zLCBnYXBIYWxmSGVpZ2h0OiAxLjg1LCBsYWJlbDogJ1ZBOiB4ID0gLTMnIH0sXG4gICAgXSxcbiAgICBob2xlczogW1xuICAgICAgeyB4OiAzLCB5OiAxMCAvIDYsIHdhcnBUb1g6IDcuNCwgbGFiZWw6ICdIT0xFOiB4ID0gMycgfSxcbiAgICBdLFxuICAgIGhvcml6b250YWxBc3ltcHRvdGU6IHtcbiAgICAgIHk6IDIsXG4gICAgICBsYWJlbDogJ0hBOiB5ID0gMicsXG4gICAgICBkZWdyZWVSdWxlOiAnZGVnKE4pID0gZGVnKEQpIFx1MjE5MiB5ID0gMi8xID0gMicsXG4gICAgfSxcbiAgICBzY2FuUXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczNfc2luZycsXG4gICAgICAgIHByb21wdDogJ0NsYXNzaWZ5IHggPSAtMyBhbmQgeCA9IDMgZnJvbSB0aGUgZmFjdG9yZWQgZm9ybTonLFxuICAgICAgICBvcHRpb25zOiBbJ1ZBIGF0IHggPSAtMywgSG9sZSBhdCB4ID0gMycsICdIb2xlIGF0IHggPSAtMywgVkEgYXQgeCA9IDMnLCAnVkFzIGF0IGJvdGggeCA9IFx1MDBCMTMnLCAnSG9sZXMgYXQgYm90aCB4ID0gXHUwMEIxMyddLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICcoeCAtIDMpIGNhbmNlbHMgXHUyMTkyIEhvbGUgYXQgeCA9IDM7ICh4ICsgMykgc3RheXMgaW4gZGVub21pbmF0b3IgXHUyMTkyIFZBIGF0IHggPSAtMy4nLFxuICAgICAgICByZXZlYWxUeXBlOiAnc2luZ3VsYXJpdGllcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MzX2hhJyxcbiAgICAgICAgcHJvbXB0OiAnQm90aCBkZWdyZWVzIGFyZSAyLiBMb2NrIHRoZSBIb3Jpem9udGFsIEFzeW1wdG90ZSBndWlkZSByYWlsOicsXG4gICAgICAgIG9wdGlvbnM6IFsneSA9IDIgKHJhdGlvIDIvMSknLCAneSA9IDAnLCAneSA9IC0zJywgJ05vbmUnXSxcbiAgICAgICAgY29ycmVjdEluZGV4OiAwLFxuICAgICAgICBoaW50OiAnRGl2aWRlIGxlYWRpbmcgY29lZmZpY2llbnRzOiAyIC8gMSA9IDIgXHUyMTkyIEhBIHJhaWwgYXQgeSA9IDIuJyxcbiAgICAgICAgcmV2ZWFsVHlwZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ0hvcml6b24gUmFpbCcsXG4gICAgc3VidGl0bGU6ICdFbGV2YXRlZCBHdWlkZSBSYWlsICYgU3RlZXAgQXN5bXB0b3RlJyxcbiAgICBudW1EaXNwbGF5OiAnM3ggLSAzJyxcbiAgICBkZW5EaXNwbGF5OiAneCAtIDInLFxuICAgIG51bUZhY3RvcmVkOiAnMyh4IC0gMSknLFxuICAgIGRlbkZhY3RvcmVkOiAnKHggLSAyKScsXG4gICAgZXZhbEZuOiAoeDogbnVtYmVyKSA9PiAoMyAqIHggLSAzKSAvICh4IC0gMiksXG4gICAgeE1pbjogLTQsXG4gICAgeE1heDogMTEsXG4gICAgeU1pbjogLTYsXG4gICAgeU1heDogNyxcbiAgICB2ZXJ0aWNhbEFzeW1wdG90ZXM6IFtcbiAgICAgIHsgeDogMiwgZ2FwU2lkZTogJ2JvdHRvbScsIGdhcENlbnRlclk6IC0yLjgsIGdhcEhhbGZIZWlnaHQ6IDEuOCwgbGFiZWw6ICdWQTogeCA9IDInIH0sXG4gICAgXSxcbiAgICBob2xlczogW10sXG4gICAgaG9yaXpvbnRhbEFzeW1wdG90ZToge1xuICAgICAgeTogMyxcbiAgICAgIGxhYmVsOiAnSEE6IHkgPSAzJyxcbiAgICAgIGRlZ3JlZVJ1bGU6ICdkZWcoTikgPSBkZWcoRCkgXHUyMTkyIHkgPSAzLzEgPSAzJyxcbiAgICB9LFxuICAgIHNjYW5RdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNF92YScsXG4gICAgICAgIHByb21wdDogJ0xvY2F0ZSB0aGUgVmVydGljYWwgQXN5bXB0b3RlIHdhbGwgZm9yICgzeCAtIDMpLyh4IC0gMik6JyxcbiAgICAgICAgb3B0aW9uczogWyd4ID0gMicsICd4ID0gMScsICd4ID0gMycsICdIb2xlIGF0IHggPSAyJ10sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJ3ggLSAyIGRvZXMgbm90IGNhbmNlbCB3aXRoIDMoeCAtIDEpLCBzbyB4ID0gMiBpcyBhIFZlcnRpY2FsIEFzeW1wdG90ZS4nLFxuICAgICAgICByZXZlYWxUeXBlOiAnc2luZ3VsYXJpdGllcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3M0X2hhJyxcbiAgICAgICAgcHJvbXB0OiAnV2hhdCBpcyB0aGUgSG9yaXpvbnRhbCBBc3ltcHRvdGUgcmFpbCBoZWlnaHQ/JyxcbiAgICAgICAgb3B0aW9uczogWyd5ID0gMycsICd5ID0gMCcsICd5ID0gLTEuNScsICdOb25lJ10sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJ0xlYWRpbmcgdGVybXMgYXJlIDN4IGFuZCAxeCBcdTIxOTIgZXF1YWwgZGVncmVlIFx1MjE5MiB5ID0gMy8xID0gMy4nLFxuICAgICAgICByZXZlYWxUeXBlOiAnaG9yaXpvbnRhbCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnRHVhbCBTaW5ndWxhcml0eScsXG4gICAgc3VidGl0bGU6ICdUd2luIFZlcnRpY2FsIEZvcmNlIEZpZWxkcycsXG4gICAgbnVtRGlzcGxheTogJzQnLFxuICAgIGRlbkRpc3BsYXk6ICd4XHUwMEIyIC0geCAtIDYnLFxuICAgIG51bUZhY3RvcmVkOiAnNCcsXG4gICAgZGVuRmFjdG9yZWQ6ICcoeCArIDIpKHggLSAzKScsXG4gICAgZXZhbEZuOiAoeDogbnVtYmVyKSA9PiA0IC8gKCh4ICsgMikgKiAoeCAtIDMpKSxcbiAgICB4TWluOiAtNixcbiAgICB4TWF4OiAxMCxcbiAgICB5TWluOiAtNixcbiAgICB5TWF4OiA2LFxuICAgIHZlcnRpY2FsQXN5bXB0b3RlczogW1xuICAgICAgeyB4OiAtMiwgZ2FwU2lkZTogJ3RvcCcsIGdhcENlbnRlclk6IDMuMSwgZ2FwSGFsZkhlaWdodDogMS43NSwgbGFiZWw6ICdWQTogeCA9IC0yJyB9LFxuICAgICAgeyB4OiAzLCBnYXBTaWRlOiAnYm90dG9tJywgZ2FwQ2VudGVyWTogLTMuMSwgZ2FwSGFsZkhlaWdodDogMS43NSwgbGFiZWw6ICdWQTogeCA9IDMnIH0sXG4gICAgXSxcbiAgICBob2xlczogW10sXG4gICAgaG9yaXpvbnRhbEFzeW1wdG90ZToge1xuICAgICAgeTogMCxcbiAgICAgIGxhYmVsOiAnSEE6IHkgPSAwJyxcbiAgICAgIGRlZ3JlZVJ1bGU6ICdkZWcoTikgPCBkZWcoRCkgXHUyMTkyIHkgPSAwJyxcbiAgICB9LFxuICAgIHNjYW5RdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNV92YScsXG4gICAgICAgIHByb21wdDogJ0ZhY3RvciB4XHUwMEIyIC0geCAtIDYgdG8gbG9jYXRlIEJPVEggVmVydGljYWwgQXN5bXB0b3RlIHdhbGxzOicsXG4gICAgICAgIG9wdGlvbnM6IFsneCA9IC0yIGFuZCB4ID0gMycsICd4ID0gMiBhbmQgeCA9IC0zJywgJ3ggPSAtMSBhbmQgeCA9IDYnLCAnT25seSB4ID0gMyddLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICd4XHUwMEIyIC0geCAtIDYgPSAoeCArIDIpKHggLSAzKSBcdTIxOTIgVkFzIGF0IHggPSAtMiBhbmQgeCA9IDMuJyxcbiAgICAgICAgcmV2ZWFsVHlwZTogJ3Npbmd1bGFyaXRpZXMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNV9oYScsXG4gICAgICAgIHByb21wdDogJ1ByZWRpY3QgdGhlIEhvcml6b250YWwgQXN5bXB0b3RlIGd1aWRlIHJhaWw6JyxcbiAgICAgICAgb3B0aW9uczogWyd5ID0gMCAoZGVnIE4gPCBkZWcgRCknLCAneSA9IDQnLCAneSA9IC02JywgJ05vbmUnXSxcbiAgICAgICAgY29ycmVjdEluZGV4OiAwLFxuICAgICAgICBoaW50OiAnQ29uc3RhbnQgbnVtZXJhdG9yIChkZWdyZWUgMCkgb3ZlciBxdWFkcmF0aWMgKGRlZ3JlZSAyKSBcdTIxOTIgeSA9IDAuJyxcbiAgICAgICAgcmV2ZWFsVHlwZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgbmFtZTogJ0ZhY3RvciBTcGlyZScsXG4gICAgc3VidGl0bGU6ICdRdWFkcmF0aWMgRmFjdG9yaW5nICYgU2hvcnRjdXQgV2FycCcsXG4gICAgbnVtRGlzcGxheTogJ3hcdTAwQjIgLSB4IC0gNicsXG4gICAgZGVuRGlzcGxheTogJ3hcdTAwQjIgLSA0eCArIDMnLFxuICAgIG51bUZhY3RvcmVkOiAnKHggLSAzKSh4ICsgMiknLFxuICAgIGRlbkZhY3RvcmVkOiAnKHggLSAzKSh4IC0gMSknLFxuICAgIGV2YWxGbjogKHg6IG51bWJlcikgPT4gKHggKyAyKSAvICh4IC0gMSksXG4gICAgeE1pbjogLTQsXG4gICAgeE1heDogMTAsXG4gICAgeU1pbjogLTYsXG4gICAgeU1heDogNixcbiAgICB2ZXJ0aWNhbEFzeW1wdG90ZXM6IFtcbiAgICAgIHsgeDogMSwgZ2FwU2lkZTogJ2JvdHRvbScsIGdhcENlbnRlclk6IC0zLjAsIGdhcEhhbGZIZWlnaHQ6IDEuNzUsIGxhYmVsOiAnVkE6IHggPSAxJyB9LFxuICAgIF0sXG4gICAgaG9sZXM6IFtcbiAgICAgIHsgeDogMywgeTogMi41LCB3YXJwVG9YOiA3LjUsIGxhYmVsOiAnSE9MRTogeCA9IDMnIH0sXG4gICAgXSxcbiAgICBob3Jpem9udGFsQXN5bXB0b3RlOiB7XG4gICAgICB5OiAxLFxuICAgICAgbGFiZWw6ICdIQTogeSA9IDEnLFxuICAgICAgZGVncmVlUnVsZTogJ2RlZyhOKSA9IGRlZyhEKSBcdTIxOTIgeSA9IDEvMSA9IDEnLFxuICAgIH0sXG4gICAgc2NhblF1ZXN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3M2X3NpbmcnLFxuICAgICAgICBwcm9tcHQ6ICdJZGVudGlmeSB0aGUgSG9sZS1Qb3J0YWwgYW5kIHRoZSBWZXJ0aWNhbCBBc3ltcHRvdGU6JyxcbiAgICAgICAgb3B0aW9uczogWydIb2xlIGF0IHggPSAzLCBWQSBhdCB4ID0gMScsICdWQSBhdCB4ID0gMywgSG9sZSBhdCB4ID0gMScsICdIb2xlIGF0IHggPSAtMiwgVkEgYXQgeCA9IDMnLCAnVkFzIGF0IHggPSAxIGFuZCB4ID0gMyddLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICcoeCAtIDMpIGNhbmNlbHMgaW50byBhIEhvbGUtUG9ydGFsIGF0ICgzLCAyLjUpOyAoeCAtIDEpIHJlbWFpbnMgYSBWQSB3YWxsLicsXG4gICAgICAgIHJldmVhbFR5cGU6ICdzaW5ndWxhcml0aWVzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczZfaGEnLFxuICAgICAgICBwcm9tcHQ6ICdMb2NrIHRoZSBIb3Jpem9udGFsIEFzeW1wdG90ZSBndWlkZSByYWlsOicsXG4gICAgICAgIG9wdGlvbnM6IFsneSA9IDEnLCAneSA9IDAnLCAneSA9IC0yJywgJ3kgPSAzJ10sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJ0xlYWRpbmcgdGVybXMgYXJlIHhcdTAwQjIgLyB4XHUwMEIyIFx1MjE5MiByYXRpbyAxLzEgXHUyMTkyIEhBIHJhaWwgYXQgeSA9IDEuJyxcbiAgICAgICAgcmV2ZWFsVHlwZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgbmFtZTogJ1N1bSBDb25kdWl0JyxcbiAgICBzdWJ0aXRsZTogJ1JhdGlvbmFsIEFkZGl0aW9uIFx1MjE5MiBDb21tb24gRGVub21pbmF0b3InLFxuICAgIG51bURpc3BsYXk6ICcxLyh4LTIpICsgMi8oeCszKScsXG4gICAgZGVuRGlzcGxheTogJ0NvbWJpbmUnLFxuICAgIG51bUZhY3RvcmVkOiAnM3ggLSAxJyxcbiAgICBkZW5GYWN0b3JlZDogJyh4IC0gMikoeCArIDMpJyxcbiAgICBldmFsRm46ICh4OiBudW1iZXIpID0+ICgzICogeCAtIDEpIC8gKCh4IC0gMikgKiAoeCArIDMpKSxcbiAgICB4TWluOiAtNyxcbiAgICB4TWF4OiAxMCxcbiAgICB5TWluOiAtNixcbiAgICB5TWF4OiA2LFxuICAgIHZlcnRpY2FsQXN5bXB0b3RlczogW1xuICAgICAgeyB4OiAtMywgZ2FwU2lkZTogJ3RvcCcsIGdhcENlbnRlclk6IDMuMiwgZ2FwSGFsZkhlaWdodDogMS43NSwgbGFiZWw6ICdWQTogeCA9IC0zJyB9LFxuICAgICAgeyB4OiAyLCBnYXBTaWRlOiAnYm90dG9tJywgZ2FwQ2VudGVyWTogLTMuMiwgZ2FwSGFsZkhlaWdodDogMS43NSwgbGFiZWw6ICdWQTogeCA9IDInIH0sXG4gICAgXSxcbiAgICBob2xlczogW10sXG4gICAgaG9yaXpvbnRhbEFzeW1wdG90ZToge1xuICAgICAgeTogMCxcbiAgICAgIGxhYmVsOiAnSEE6IHkgPSAwJyxcbiAgICAgIGRlZ3JlZVJ1bGU6ICdkZWcoTik9MSA8IGRlZyhEKT0yIFx1MjE5MiB5ID0gMCcsXG4gICAgfSxcbiAgICBzY2FuUXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczdfb3AnLFxuICAgICAgICBwcm9tcHQ6ICdDb21iaW5lIDEvKHgtMikgKyAyLyh4KzMpLiBXaGF0IGFyZSB0aGUgVmVydGljYWwgQXN5bXB0b3Rlcz8nLFxuICAgICAgICBvcHRpb25zOiBbJ3ggPSAtMyBhbmQgeCA9IDInLCAneCA9IDMgYW5kIHggPSAtMicsICdPbmx5IHggPSAxLzMnLCAnSG9sZSBhdCB4ID0gMiddLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICdDb21tb24gZGVub21pbmF0b3IgaXMgKHggLSAyKSh4ICsgMyksIGdpdmluZyBWQXMgYXQgeCA9IC0zIGFuZCB4ID0gMi4nLFxuICAgICAgICByZXZlYWxUeXBlOiAnc2luZ3VsYXJpdGllcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3M3X2hhJyxcbiAgICAgICAgcHJvbXB0OiAnRm9yICgzeCAtIDEpLygoeCAtIDIpKHggKyAzKSksIHdoZXJlIGlzIHRoZSBIb3Jpem9udGFsIFJhaWw/JyxcbiAgICAgICAgb3B0aW9uczogWyd5ID0gMCAoZGVnIDEgPCBkZWcgMiknLCAneSA9IDMnLCAneSA9IDEnLCAnTm9uZSddLFxuICAgICAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgICAgIGhpbnQ6ICdOdW1lcmF0b3IgZGVncmVlIDEgPCBkZW5vbWluYXRvciBkZWdyZWUgMiBcdTIxOTIgSEEgcmFpbCBhdCB5ID0gMC4nLFxuICAgICAgICByZXZlYWxUeXBlOiAnaG9yaXpvbnRhbCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICBuYW1lOiAnQXBleCBBc3ltcHRvdGUnLFxuICAgIHN1YnRpdGxlOiAnRmluYWwgR2F1bnRsZXQ6IFR3aW4gVkFzICsgSG9sZS1Qb3J0YWwnLFxuICAgIG51bURpc3BsYXk6ICcyeFx1MDBCMiArIDZ4IC0gOCcsXG4gICAgZGVuRGlzcGxheTogJyh4LTEpKHgtMykoeCsyKScsXG4gICAgbnVtRmFjdG9yZWQ6ICcyKHggLSAxKSh4ICsgNCknLFxuICAgIGRlbkZhY3RvcmVkOiAnKHggLSAxKSh4IC0gMykoeCArIDIpJyxcbiAgICBldmFsRm46ICh4OiBudW1iZXIpID0+ICgyICogKHggKyA0KSkgLyAoKHggLSAzKSAqICh4ICsgMikpLFxuICAgIHhNaW46IC02LFxuICAgIHhNYXg6IDEwLFxuICAgIHlNaW46IC02LFxuICAgIHlNYXg6IDYsXG4gICAgdmVydGljYWxBc3ltcHRvdGVzOiBbXG4gICAgICB7IHg6IC0yLCBnYXBTaWRlOiAndG9wJywgZ2FwQ2VudGVyWTogMy4xLCBnYXBIYWxmSGVpZ2h0OiAxLjcsIGxhYmVsOiAnVkE6IHggPSAtMicgfSxcbiAgICAgIHsgeDogMywgZ2FwU2lkZTogJ2JvdHRvbScsIGdhcENlbnRlclk6IC0zLjAsIGdhcEhhbGZIZWlnaHQ6IDEuNywgbGFiZWw6ICdWQTogeCA9IDMnIH0sXG4gICAgXSxcbiAgICBob2xlczogW1xuICAgICAgeyB4OiAxLCB5OiAtNSAvIDMsIHdhcnBUb1g6IDUuOCwgbGFiZWw6ICdIT0xFOiB4ID0gMScgfSxcbiAgICBdLFxuICAgIGhvcml6b250YWxBc3ltcHRvdGU6IHtcbiAgICAgIHk6IDAsXG4gICAgICBsYWJlbDogJ0hBOiB5ID0gMCcsXG4gICAgICBkZWdyZWVSdWxlOiAnZGVnKE4pPTIgPCBkZWcoRCk9MyBcdTIxOTIgeSA9IDAnLFxuICAgIH0sXG4gICAgc2NhblF1ZXN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3M4X3NpbmcnLFxuICAgICAgICBwcm9tcHQ6ICdGaW5hbCBDYWxpYnJhdGlvbjogV2hpY2ggeC12YWx1ZSBvcGVucyBhIEhvbGUtUG9ydGFsIHNob3J0Y3V0PycsXG4gICAgICAgIG9wdGlvbnM6IFsneCA9IDEgKGNhbmNlbHMgb3V0KScsICd4ID0gLTInLCAneCA9IDMnLCAneCA9IC00J10sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJyh4IC0gMSkgY2FuY2VscyBmcm9tIG51bWVyYXRvciBhbmQgZGVub21pbmF0b3IsIG9wZW5pbmcgYSB3YXJwIHR1bm5lbCBwYXN0IHggPSAzIScsXG4gICAgICAgIHJldmVhbFR5cGU6ICdzaW5ndWxhcml0aWVzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczhfaGEnLFxuICAgICAgICBwcm9tcHQ6ICdGaW5hbCBSYWlsIENoZWNrOiBkZWcoTikgPSAyLCBkZWcoRCkgPSAzIFx1MjE5MiBIb3Jpem9udGFsIEFzeW1wdG90ZT8nLFxuICAgICAgICBvcHRpb25zOiBbJ3kgPSAwJywgJ3kgPSAyJywgJ3kgPSAtMScsICdOb25lJ10sXG4gICAgICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICAgICAgaGludDogJ0Rlbm9taW5hdG9yIGhhcyBoaWdoZXIgZGVncmVlICgzID4gMiksIHNvIHRoZSBIb3Jpem9udGFsIEd1aWRlIFJhaWwgaXMgeSA9IDAuJyxcbiAgICAgICAgcmV2ZWFsVHlwZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgR2FtZVN0YXRlU25hcHNob3QsIFJhdGlvbmFsU2VjdG9yLCBTY2FuUXVlc3Rpb24gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUV2ZW50cyB7XG4gIHN0YXJ0OiAoKSA9PiB2b2lkO1xuICBza2lwU2NhbjogKCkgPT4gdm9pZDtcbiAgYW5zd2VyU2NhbjogKG9wdGlvbkluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG5leHRTZWN0b3I6ICgpID0+IHZvaWQ7XG4gIHJlc3RhcnRSdW46ICgpID0+IHZvaWQ7XG4gIHRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGVzY2FwZUh0bWwodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpO1xufVxuXG5mdW5jdGlvbiBmb3JtYXRGcmFjdGlvbkh0bWwobnVtOiBzdHJpbmcsIGRlbjogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKGRlbiA9PT0gJ0NvbWJpbmUnKSB7XG4gICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cIm1hdGgtZm5cIj5mKHgpID0gJHtlc2NhcGVIdG1sKG51bSl9PC9zcGFuPmA7XG4gIH1cbiAgcmV0dXJuIGBcbiAgICA8c3BhbiBjbGFzcz1cIm1hdGgtZm5cIj5cbiAgICAgIDxzcGFuPmYoeCkgPTwvc3Bhbj5cbiAgICAgIDxzcGFuIGNsYXNzPVwibWF0aC1mcmFjXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibWF0aC1udW1cIj4ke2VzY2FwZUh0bWwobnVtKX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibWF0aC1kZW5cIj4ke2VzY2FwZUh0bWwoZGVuKX08L3NwYW4+XG4gICAgICA8L3NwYW4+XG4gICAgPC9zcGFuPlxuICBgO1xufVxuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFVJRXZlbnRzPiB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTZWN0b3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlY3RvcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGh1ZEZuRGlzcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZm4tZGlzcGxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNoaWVsZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaWVsZHMnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTcGVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3BlZWQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlY3Rvci1wcm9ncmVzcy13cmFwJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlY3Rvci1wcm9ncmVzcy1maWxsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBuYXZTY2FubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25hdi1zY2FubmVyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgc2Nhbm5lclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYW5uZXItdGl0bGUnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2Nhbm5lckVxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYW5uZXItZXEnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBzY2FubmVyUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYW5uZXItcHJvbXB0JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIHByaXZhdGUgc2Nhbm5lck9wdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2Nhbm5lci1vcHRpb25zJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgc2Nhbm5lckZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYW5uZXItZmVlZGJhY2snKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ta2lwU2NhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2tpcC1zY2FuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBib3R0b21IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1oaW50JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXN1bHRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc3ViJykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHJlc0Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWJlc3QnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzTmVhck1pc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLW5lYXJtaXNzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHJlc0hvbGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1ob2xlcycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN1bHRQcmltYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtcHJpbWFyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3VsdFJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXN1bHRNb2RlOiAnc2VjdG9yX2NsZWFyJyB8ICdnYW1lb3ZlcicgfCAndmljdG9yeScgPSAnc2VjdG9yX2NsZWFyJztcbiAgcHJpdmF0ZSBpc1RvdWNoID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy51cGRhdGVIaW50Q29weSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIaW50Q29weSgpOiB2b2lkIHtcbiAgICB0aGlzLmJvdHRvbUhpbnQudGV4dENvbnRlbnQgPSB0aGlzLmlzVG91Y2hcbiAgICAgID8gJ0RyYWcgVmVydGljYWxseSB0byBTdGVlciBcdTIwMjIgRm9sbG93IEN5YW4gQ3VydmUgXHUyMDIyIFdhcnAgVGhyb3VnaCBIb2xlcydcbiAgICAgIDogJ1cgLyBTIG9yIFx1MjE5MSAvIFx1MjE5MyAob3IgRHJhZykgdG8gU3RlZXIgXHUyMDIyIE5lYXItTWlzcyBSZWQgV2FsbHMgZm9yIEJvb3N0IFx1MjAyMiBXYXJwIFRocm91Z2ggSG9sZXMnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3N0YXJ0JykpO1xuICAgIHRoaXMuYnRuU2tpcFNjYW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3NraXBTY2FuJykpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgndG9nZ2xlTXV0ZScpKTtcblxuICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc3VsdE1vZGUgPT09ICdzZWN0b3JfY2xlYXInKSB7XG4gICAgICAgIHRoaXMuZW1pdCgnbmV4dFNlY3RvcicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbWl0KCdyZXN0YXJ0UnVuJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3VsdFJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3Jlc3RhcnRSdW4nKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3Igc3RhcnQgJiBzY2FuIG9wdGlvbnNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdzdGFydCcpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5uYXZTY2FubmVyLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNCcpIHtcbiAgICAgICAgICBjb25zdCBpZHggPSBwYXJzZUludChlLmtleSwgMTApIC0gMTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2Fuc3dlclNjYW4nLCBpZHgpO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdza2lwU2NhbicpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgaWYgKHRoaXMucmVzdWx0TW9kZSA9PT0gJ3NlY3Rvcl9jbGVhcicpIHtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnbmV4dFNlY3RvcicpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3Jlc3RhcnRSdW4nKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzVG91Y2gpIHtcbiAgICAgICAgdGhpcy5pc1RvdWNoID0gdHJ1ZTtcbiAgICAgICAgdGhpcy51cGRhdGVIaW50Q29weSgpO1xuICAgICAgfVxuICAgIH0sIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHN5bmNTdGF0ZShzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QsIHNlY3RvcjogUmF0aW9uYWxTZWN0b3IpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9IGBCZXN0IFNjb3JlOiAke3N0YXRlLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfWA7XG5cbiAgICBjb25zdCBpc1RpdGxlID0gc3RhdGUucGhhc2UgPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNTY2FuID0gc3RhdGUucGhhc2UgPT09ICdzY2FuJztcbiAgICBjb25zdCBpc0ZseWluZyA9IHN0YXRlLnBoYXNlID09PSAnZmx5JyB8fCBzdGF0ZS5waGFzZSA9PT0gJ3Jld2luZGluZyc7XG4gICAgY29uc3QgaXNSZXN1bHQgPSBzdGF0ZS5waGFzZSA9PT0gJ3NlY3Rvcl9jbGVhcicgfHwgc3RhdGUucGhhc2UgPT09ICdnYW1lb3ZlcicgfHwgc3RhdGUucGhhc2UgPT09ICd2aWN0b3J5JztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLnByb2dyZXNzV3JhcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNGbHlpbmcpO1xuICAgIHRoaXMuYm90dG9tSGludC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNGbHlpbmcpO1xuICAgIHRoaXMubmF2U2Nhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNTY2FuKTtcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUmVzdWx0KTtcblxuICAgIGlmICghaXNUaXRsZSkge1xuICAgICAgdGhpcy5odWRTZWN0b3IudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zZWN0b3JJbmRleCArIDF9IC8gJHtzdGF0ZS5zZWN0b3JDb3VudH1gO1xuICAgICAgdGhpcy5odWRGbkRpc3BsYXkuaW5uZXJIVE1MID0gZm9ybWF0RnJhY3Rpb25IdG1sKHNlY3Rvci5udW1EaXNwbGF5LCBzZWN0b3IuZGVuRGlzcGxheSk7XG4gICAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gc3RhdGUuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICAgIHRoaXMuaHVkU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5wbGF5ZXIuc3BlZWRNdWx0aXBsaWVyLnRvRml4ZWQoMSl9eGA7XG4gICAgICB0aGlzLnByb2dyZXNzRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoc3RhdGUucHJvZ3Jlc3MgKiAxMDApfSVgO1xuXG4gICAgICBjb25zdCBwaXBzID0gdGhpcy5odWRTaGllbGRzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5zaGllbGQtcGlwJyk7XG4gICAgICBwaXBzLmZvckVhY2goKHBpcCwgaSkgPT4ge1xuICAgICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnbG9zdCcsIGkgPj0gc3RhdGUubGl2ZXMpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKGlzUmVzdWx0KSB7XG4gICAgICB0aGlzLnJlc3VsdE1vZGUgPSBzdGF0ZS5waGFzZSBhcyAnc2VjdG9yX2NsZWFyJyB8ICdnYW1lb3ZlcicgfCAndmljdG9yeSc7XG4gICAgICB0aGlzLnJlc1Njb3JlLnRleHRDb250ZW50ID0gc3RhdGUuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICAgIHRoaXMucmVzQmVzdC50ZXh0Q29udGVudCA9IHN0YXRlLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgICAgdGhpcy5yZXNOZWFyTWlzcy50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5uZWFyTWlzc0NvdW50KTtcbiAgICAgIHRoaXMucmVzSG9sZXMudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuaG9sZVdhcnBDb3VudCk7XG5cbiAgICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3NlY3Rvcl9jbGVhcicpIHtcbiAgICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IGBTRUNUT1IgJHtzdGF0ZS5zZWN0b3JJbmRleCArIDF9IENMRUFSRURgO1xuICAgICAgICB0aGlzLnJlc3VsdFRpdGxlLmNsYXNzTGlzdC5yZW1vdmUoJ2RhbmdlcicpO1xuICAgICAgICB0aGlzLnJlc3VsdFN1Yi50ZXh0Q29udGVudCA9IGAke3NlY3Rvci5uYW1lfSBcdTIwMTQgJHtzZWN0b3IuaG9yaXpvbnRhbEFzeW1wdG90ZS5kZWdyZWVSdWxlfWA7XG4gICAgICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9ICdORVhUIFNFQ1RPUiBcdTI1QjgnO1xuICAgICAgICB0aGlzLmJ0blJlc3VsdFJlc3RhcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2UgaWYgKHN0YXRlLnBoYXNlID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdDQU5ZT04gQ09OUVVFUkVEISc7XG4gICAgICAgIHRoaXMucmVzdWx0VGl0bGUuY2xhc3NMaXN0LnJlbW92ZSgnZGFuZ2VyJyk7XG4gICAgICAgIHRoaXMucmVzdWx0U3ViLnRleHRDb250ZW50ID0gJ0FsbCA4IFJhdGlvbmFsIFNlY3RvcnMgTWFzdGVyZWQhIEFzeW1wdG90ZXMsIEhvbGVzICYgR3VpZGUgUmFpbHMgbG9ja2VkLic7XG4gICAgICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9ICdQTEFZIEFHQUlOJztcbiAgICAgICAgdGhpcy5idG5SZXN1bHRSZXN0YXJ0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdIVUxMIEZSQUNUVVJFRCc7XG4gICAgICAgIHRoaXMucmVzdWx0VGl0bGUuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgICAgIHRoaXMucmVzdWx0U3ViLnRleHRDb250ZW50ID0gYEFzeW1wdG90ZSBjb2xsaXNpb24gaW4gU2VjdG9yICR7c3RhdGUuc2VjdG9ySW5kZXggKyAxfTogJHtzZWN0b3IubmFtZX0uIFJlLWNhbGlicmF0ZSBhbmQgdHJ5IGFnYWluIWA7XG4gICAgICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9ICdSRVRSWSBSVU4nO1xuICAgICAgICB0aGlzLmJ0blJlc3VsdFJlc3RhcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlclNjYW5RdWVzdGlvbihzZWN0b3I6IFJhdGlvbmFsU2VjdG9yLCBxdWVzdGlvbjogU2NhblF1ZXN0aW9uLCBxSW5kZXg6IG51bWJlciwgcVRvdGFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjYW5uZXJUaXRsZS50ZXh0Q29udGVudCA9IGBOQVYtU0NBTiAvLyBTRUNUT1IgJHtzZWN0b3IuaWR9OiAke3NlY3Rvci5uYW1lLnRvVXBwZXJDYXNlKCl9ICgke3FJbmRleCArIDF9LyR7cVRvdGFsfSlgO1xuICAgIGNvbnN0IHNob3dGYWN0b3JlZCA9IHNlY3Rvci5udW1GYWN0b3JlZCAhPT0gc2VjdG9yLm51bURpc3BsYXkgfHwgc2VjdG9yLmRlbkZhY3RvcmVkICE9PSBzZWN0b3IuZGVuRGlzcGxheTtcbiAgICBjb25zdCBzdGRIdG1sID0gZm9ybWF0RnJhY3Rpb25IdG1sKHNlY3Rvci5udW1EaXNwbGF5LCBzZWN0b3IuZGVuRGlzcGxheSk7XG4gICAgY29uc3QgZmFjSHRtbCA9IHNob3dGYWN0b3JlZFxuICAgICAgPyBgPHNwYW4gY2xhc3M9XCJlcS1hcnJvd1wiPlx1MjFEMjwvc3Bhbj4ke2Zvcm1hdEZyYWN0aW9uSHRtbChzZWN0b3IubnVtRmFjdG9yZWQsIHNlY3Rvci5kZW5GYWN0b3JlZCl9YFxuICAgICAgOiAnJztcbiAgICB0aGlzLnNjYW5uZXJFcS5pbm5lckhUTUwgPSBzdGRIdG1sICsgZmFjSHRtbDtcbiAgICB0aGlzLnNjYW5uZXJQcm9tcHQudGV4dENvbnRlbnQgPSBxdWVzdGlvbi5wcm9tcHQ7XG4gICAgdGhpcy5zY2FubmVyRmVlZGJhY2sudGV4dENvbnRlbnQgPSAnJztcblxuICAgIHRoaXMuc2Nhbm5lck9wdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgcXVlc3Rpb24ub3B0aW9ucy5mb3JFYWNoKChvcHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzY2FuLW9wdC1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYCR7aWR4ICsgMX0uICR7b3B0fWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ2Fuc3dlclNjYW4nLCBpZHgpKTtcbiAgICAgIHRoaXMuc2Nhbm5lck9wdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93U2NhbkZlZWRiYWNrKG9wdGlvbkluZGV4OiBudW1iZXIsIGlzQ29ycmVjdDogYm9vbGVhbiwgbWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgYnV0dG9ucyA9IHRoaXMuc2Nhbm5lck9wdGlvbnMucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zY2FuLW9wdC1idG4nKTtcbiAgICBjb25zdCB0YXJnZXQgPSBidXR0b25zW29wdGlvbkluZGV4XTtcbiAgICBpZiAodGFyZ2V0KSB7XG4gICAgICB0YXJnZXQuY2xhc3NMaXN0LnJlbW92ZSgnY29ycmVjdCcsICd3cm9uZycpO1xuICAgICAgdGFyZ2V0LmNsYXNzTGlzdC5hZGQoaXNDb3JyZWN0ID8gJ2NvcnJlY3QnIDogJ3dyb25nJyk7XG4gICAgfVxuICAgIHRoaXMuc2Nhbm5lckZlZWRiYWNrLnN0eWxlLmNvbG9yID0gaXNDb3JyZWN0ID8gJyMzNGQzOTknIDogJyNmZmQxNWMnO1xuICAgIHRoaXMuc2Nhbm5lckZlZWRiYWNrLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FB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eEQsYUFBSyxnQkFBZ0IsS0FBSyxJQUFJLEtBQUssZUFBZSxLQUFLLGNBQWMsQ0FBQztBQUN0RSxlQUFPLEVBQUUsdUJBQXVCLEtBQUs7QUFBQSxNQUN2QztBQUFBLE1BQ0EsRUFBRSxZQUFZLElBQU07QUFBQSxJQUN0QjtBQUdBLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxZQUFZLGlCQUFpQjtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHNCQUFZLGVBQWUsRUFBRTtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLFVBQVUsSUFBSTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asb0JBQVksVUFBVSxLQUFLO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFlBQVk7QUFDVixvQkFBWSxZQUFZO0FBQUEsTUFDMUI7QUFBQSxNQUNBLFdBQVc7QUFDVCxvQkFBWSxTQUFTO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFdBQVcsYUFBcUI7QUFDOUIsZUFBTyxZQUFZLG1CQUFtQixXQUFXO0FBQUEsTUFDbkQ7QUFBQSxNQUNBLGFBQWE7QUFDWCxvQkFBWSxvQkFBb0I7QUFBQSxNQUNsQztBQUFBLE1BQ0EsYUFBYTtBQUNYLG9CQUFZLFlBQVk7QUFBQSxNQUMxQjtBQUFBLElBQ0Y7QUFFQSxTQUFLO0FBQUEsRUFDUDtBQUVBLFlBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
