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

  // ../tmp/pf-build-phaser-shim-uirhjQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-uirhjQ/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var vaultBus = new eventemitter3_default();

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_clockwork.mp3",
    tumbler_click: "assets/audio/tumbler_click.wav",
    sign_toggle: "assets/audio/sign_toggle.wav",
    gcf_lever: "assets/audio/gcf_lever.wav",
    gear_jam: "assets/audio/gear_jam.wav",
    bolt_retract: "assets/audio/bolt_retract.wav",
    steam_unlock: "assets/audio/steam_unlock.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var VaultAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    onSfxBound;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "clockwork_factor_vault_muted",
        defaultSfxMinGapMs: 30
      });
      this.onSfxBound = (key, opts) => {
        this.playSfx(key, opts);
      };
      vaultBus.on("audio:sfx", this.onSfxBound);
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.85,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      vaultBus.off("audio:sfx", this.onSfxBound);
      this.manager.dispose();
    }
  };

  // src/scenes/VaultScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var VaultScene = class extends import_phaser.default.Scene {
    treasuryBg;
    chamberBg;
    leftDoor;
    rightDoor;
    gears = [];
    bolts = [];
    steamEmitter;
    sparkEmitter;
    dustEmitter;
    doorOpenProgress = 0;
    // 0 = closed, 1 = open
    boltRetractProgress = 0;
    // 0 = locked, 1 = retracted
    gearVelocity = 0.22;
    // rad/s base idle
    gearKickVel = 0;
    jamTimeLeft = 0;
    elapsed = 0;
    onResizeBound;
    onGearKickBound;
    onGearJamBound;
    onGearClearJamBound;
    onVaultUnlockBound;
    onVaultCloseBound;
    onVaultVictoryBound;
    constructor() {
      super("VaultScene");
    }
    preload() {
      this.load.image("vault_chamber", "assets/backgrounds/vault_chamber.png");
      this.load.image("treasury_glow", "assets/backgrounds/treasury_glow.png");
      this.load.image("gear_large", "assets/sprites/gear_large.png");
      this.load.image("gear_medium", "assets/sprites/gear_medium.png");
      this.load.image("vault_bolt", "assets/sprites/vault_bolt.png");
      this.load.image("vault_door_panel", "assets/sprites/vault_door_panel.png");
    }
    create() {
      this.gears = [];
      this.bolts = [];
      this.doorOpenProgress = 0;
      this.boltRetractProgress = 0;
      this.gearVelocity = 0.22;
      this.gearKickVel = 0;
      this.jamTimeLeft = 0;
      this.elapsed = 0;
      this.ensureProceduralParticleTextures();
      this.treasuryBg = this.add.image(0, 0, "treasury_glow").setDepth(0);
      this.leftDoor = this.add.image(0, 0, "vault_door_panel").setDepth(2).setOrigin(1, 0.5);
      this.rightDoor = this.add.image(0, 0, "vault_door_panel").setDepth(2).setOrigin(0, 0.5).setFlipX(true);
      this.chamberBg = this.add.image(0, 0, "vault_chamber").setDepth(0);
      this.treasuryBg.setDepth(1).setAlpha(0);
      this.leftDoor.setDepth(2);
      this.rightDoor.setDepth(2);
      const gearSpecs = [
        { key: "gear_large", side: "left", relX: -0.36, relY: -0.24, baseScale: 0.48, dir: 1, ratio: 1, originY: 0.5 },
        { key: "gear_medium", side: "left", relX: -0.43, relY: 0.16, baseScale: 0.44, dir: -1, ratio: 1.35, originY: 316 / 512 },
        { key: "gear_medium", side: "left", relX: -0.27, relY: 0.34, baseScale: 0.3, dir: 1, ratio: 1.8, originY: 316 / 512 },
        { key: "gear_large", side: "right", relX: 0.36, relY: -0.24, baseScale: 0.48, dir: -1, ratio: 1, originY: 0.5 },
        { key: "gear_medium", side: "right", relX: 0.43, relY: 0.16, baseScale: 0.44, dir: 1, ratio: 1.35, originY: 316 / 512 },
        { key: "gear_medium", side: "right", relX: 0.27, relY: 0.34, baseScale: 0.3, dir: -1, ratio: 1.8, originY: 316 / 512 }
      ];
      for (const spec of gearSpecs) {
        const sprite = this.add.image(0, 0, spec.key).setOrigin(0.5, spec.originY).setDepth(3);
        this.gears.push({
          sprite,
          side: spec.side,
          relX: spec.relX,
          relY: spec.relY,
          baseScale: spec.baseScale,
          dir: spec.dir,
          ratio: spec.ratio,
          baseAngle: 0
        });
      }
      const boltSpecs = [
        { side: "left", relY: -0.17 },
        { side: "left", relY: 0.17 },
        { side: "right", relY: -0.17 },
        { side: "right", relY: 0.17 }
      ];
      for (const bs of boltSpecs) {
        const sprite = this.add.image(0, 0, "vault_bolt").setOrigin(0.5, 0.54).setDepth(4);
        if (bs.side === "right") {
          sprite.setFlipX(true);
        }
        this.bolts.push({
          sprite,
          side: bs.side,
          relY: bs.relY,
          baseScale: 0.42
        });
      }
      this.steamEmitter = this.add.particles(0, 0, "steam_puff", {
        emitting: false,
        lifespan: { min: 900, max: 1700 },
        speed: { min: 65, max: 210 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.45, end: 2.1 },
        alpha: { start: 0.72, end: 0 },
        tint: [16768904, 16172115, 16773826],
        gravityY: -55,
        blendMode: import_phaser.default.BlendModes.ADD
      }).setDepth(6);
      this.sparkEmitter = this.add.particles(0, 0, "spark_dot", {
        emitting: false,
        lifespan: { min: 260, max: 620 },
        speed: { min: 130, max: 360 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0.1 },
        alpha: { start: 1, end: 0 },
        tint: [16730923, 16752412, 16769126],
        gravityY: 320,
        blendMode: import_phaser.default.BlendModes.ADD
      }).setDepth(7);
      this.dustEmitter = this.add.particles(0, 0, "spark_dot", {
        x: { min: 0, max: this.scale.width },
        y: { min: 0, max: this.scale.height },
        lifespan: { min: 3500, max: 6e3 },
        speedY: { min: -12, max: -4 },
        speedX: { min: -8, max: 8 },
        scale: { start: 0.25, end: 0.05 },
        alpha: { start: 0.35, end: 0 },
        tint: [16765565, 16757575],
        frequency: 240,
        quantity: 1,
        blendMode: import_phaser.default.BlendModes.ADD
      }).setDepth(5);
      this.layout(this.scale.width, this.scale.height);
      this.onResizeBound = (size) => {
        this.layout(size.width, size.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.onGearKickBound = (dir, strength = 1) => {
        this.gearKickVel = dir * 2.4 * strength;
      };
      this.onGearJamBound = (durationSec) => {
        this.triggerGearJam(durationSec);
      };
      this.onGearClearJamBound = () => {
        this.jamTimeLeft = 0;
        for (const g of this.gears) {
          g.sprite.clearTint();
        }
      };
      this.onVaultUnlockBound = () => {
        this.triggerVaultUnlock();
      };
      this.onVaultCloseBound = () => {
        this.triggerVaultClose();
      };
      this.onVaultVictoryBound = () => {
        this.triggerVaultUnlock(true);
      };
      vaultBus.on("gear:kick", this.onGearKickBound);
      vaultBus.on("gear:jam", this.onGearJamBound);
      vaultBus.on("gear:clearJam", this.onGearClearJamBound);
      vaultBus.on("vault:unlock", this.onVaultUnlockBound);
      vaultBus.on("vault:close", this.onVaultCloseBound);
      vaultBus.on("vault:victory", this.onVaultVictoryBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.onGearKickBound) vaultBus.off("gear:kick", this.onGearKickBound);
        if (this.onGearJamBound) vaultBus.off("gear:jam", this.onGearJamBound);
        if (this.onGearClearJamBound) vaultBus.off("gear:clearJam", this.onGearClearJamBound);
        if (this.onVaultUnlockBound) vaultBus.off("vault:unlock", this.onVaultUnlockBound);
        if (this.onVaultCloseBound) vaultBus.off("vault:close", this.onVaultCloseBound);
        if (this.onVaultVictoryBound) vaultBus.off("vault:victory", this.onVaultVictoryBound);
      });
    }
    ensureProceduralParticleTextures() {
      if (!this.textures.exists("steam_puff")) {
        const tex = this.textures.createCanvas("steam_puff", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
          grad.addColorStop(0, "rgba(255, 244, 210, 0.95)");
          grad.addColorStop(0.5, "rgba(255, 214, 130, 0.45)");
          grad.addColorStop(1, "rgba(255, 190, 90, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
        }
      }
      if (!this.textures.exists("spark_dot")) {
        const tex = this.textures.createCanvas("spark_dot", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255, 255, 240, 1)");
          grad.addColorStop(0.45, "rgba(255, 190, 70, 0.85)");
          grad.addColorStop(1, "rgba(255, 100, 20, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
      if (!this.textures.exists("glow_orb")) {
        const tex = this.textures.createCanvas("glow_orb", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
          grad.addColorStop(0, "rgba(255, 210, 120, 0.85)");
          grad.addColorStop(0.5, "rgba(255, 160, 60, 0.28)");
          grad.addColorStop(1, "rgba(255, 120, 20, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          tex.refresh();
        }
      }
    }
    layout(width, height) {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.chamberBg.setPosition(cx, cy).setScale(bgScale);
      this.treasuryBg.setPosition(cx, cy).setScale(bgScale);
      const doorHeight = Math.min(height * 0.86, width * 0.52);
      const doorScale = doorHeight / 512;
      this.leftDoor.setScale(doorScale);
      this.rightDoor.setScale(doorScale);
      const gearUnit = Math.min(width / 1280, height / 720);
      for (const g of this.gears) {
        g.sprite.setScale(g.baseScale * Math.max(0.55, gearUnit));
      }
      for (const b of this.bolts) {
        b.sprite.setScale(b.baseScale * Math.max(0.5, gearUnit));
      }
      this.updateMechanismPositions();
    }
    updateMechanismPositions() {
      const width = this.scale.width;
      const height = this.scale.height;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const slideOffset = this.doorOpenProgress * Math.min(width * 0.36, 420);
      this.leftDoor.setPosition(cx - slideOffset, cy);
      this.rightDoor.setPosition(cx + slideOffset, cy);
      const doorHalfW = this.leftDoor.displayWidth * 0.72;
      const boltPull = this.boltRetractProgress * Math.min(width * 0.13, 130);
      for (const b of this.bolts) {
        const sign = b.side === "left" ? -1 : 1;
        const baseX = cx + sign * (doorHalfW * 0.78 + slideOffset * 0.85);
        b.sprite.setPosition(baseX + sign * boltPull, cy + b.relY * height);
      }
      for (const g of this.gears) {
        const sign = g.side === "left" ? -1 : 1;
        g.sprite.setPosition(
          cx + g.relX * width + sign * slideOffset * 0.55,
          cy + g.relY * height
        );
      }
    }
    triggerGearJam(durationSec) {
      this.jamTimeLeft = durationSec;
      this.cameras.main.shake(280, 65e-4);
      for (const g of this.gears) {
        g.sprite.setTint(16739146);
        this.sparkEmitter?.emitParticleAt(g.sprite.x, g.sprite.y, 12);
      }
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.5;
      this.sparkEmitter?.emitParticleAt(cx - 120, cy, 14);
      this.sparkEmitter?.emitParticleAt(cx + 120, cy, 14);
    }
    triggerVaultUnlock(keepOpen = false) {
      this.jamTimeLeft = 0;
      for (const g of this.gears) {
        g.sprite.clearTint();
      }
      this.gearKickVel = 5.8;
      this.tweens.killTweensOf(this);
      this.tweens.add({
        targets: this,
        boltRetractProgress: 1,
        duration: 260,
        ease: "Back.easeIn",
        onUpdate: () => this.updateMechanismPositions()
      });
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.5;
      this.steamEmitter?.emitParticleAt(cx, cy, 24);
      this.time.delayedCall(140, () => {
        this.steamEmitter?.emitParticleAt(cx, cy, 38);
        this.steamEmitter?.emitParticleAt(cx - 160, cy - 70, 22);
        this.steamEmitter?.emitParticleAt(cx + 160, cy + 70, 22);
        this.tweens.add({
          targets: this,
          doorOpenProgress: 1,
          duration: 580,
          ease: "Cubic.easeInOut",
          onUpdate: () => {
            this.updateMechanismPositions();
            this.treasuryBg.setAlpha(Math.min(1, this.doorOpenProgress * 1.25));
          }
        });
      });
      if (keepOpen) {
        this.time.delayedCall(550, () => {
          this.steamEmitter?.emitParticleAt(cx, cy - 40, 28);
        });
      }
    }
    triggerVaultClose() {
      this.jamTimeLeft = 0;
      for (const g of this.gears) {
        g.sprite.clearTint();
      }
      this.tweens.killTweensOf(this);
      this.tweens.add({
        targets: this,
        doorOpenProgress: 0,
        boltRetractProgress: 0,
        duration: 520,
        ease: "Cubic.easeOut",
        onUpdate: () => {
          this.updateMechanismPositions();
          this.treasuryBg.setAlpha(Math.min(1, this.doorOpenProgress * 1.15));
        }
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      if (this.jamTimeLeft > 0) {
        this.jamTimeLeft = Math.max(0, this.jamTimeLeft - dt);
        const shudder = Math.sin(this.elapsed * 52) * 0.045 * Math.min(1, this.jamTimeLeft);
        for (const g of this.gears) {
          g.sprite.rotation = g.baseAngle + shudder * g.dir;
        }
        if (this.jamTimeLeft === 0) {
          for (const g of this.gears) {
            g.sprite.clearTint();
          }
        }
        return;
      }
      this.gearKickVel *= Math.exp(-3.4 * dt);
      const omega = this.gearVelocity + this.gearKickVel;
      for (const g of this.gears) {
        g.baseAngle += omega * g.dir * g.ratio * dt;
        g.sprite.rotation = g.baseAngle;
      }
    }
  };

  // src/math/quadratics.ts
  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x === 0 ? 1 : x;
  }
  function gcd3(a, b, c) {
    return gcd(gcd(a, b), c);
  }
  function formatSignedTerm(value, variable = "", isFirst = false) {
    if (value === 0) {
      return isFirst ? "0" : "+ 0";
    }
    const absVal = Math.abs(value);
    const mag = variable ? absVal === 1 ? variable : `${absVal}${variable}` : `${absVal}`;
    if (isFirst) {
      return value < 0 ? `\u2212${mag}` : mag;
    }
    return value < 0 ? `\u2212 ${mag}` : `+ ${mag}`;
  }
  function formatCompactTerm(value, variable = "") {
    if (value === 0) return "0";
    const absVal = Math.abs(value);
    const mag = variable ? absVal === 1 ? variable : `${absVal}${variable}` : `${absVal}`;
    return value < 0 ? `\u2212${mag}` : mag;
  }
  function formatHeaderConst(value) {
    if (value === 0) return "+ 0";
    return value < 0 ? `\u2212 ${Math.abs(value)}` : `+ ${value}`;
  }
  function formatPolynomial(a, b, c) {
    const parts = [];
    if (a !== 0) {
      parts.push(formatSignedTerm(a, "x\xB2", true));
    }
    if (b !== 0) {
      parts.push(formatSignedTerm(b, "x", parts.length === 0));
    }
    if (c !== 0 || parts.length === 0) {
      parts.push(formatSignedTerm(c, "", parts.length === 0));
    }
    return parts.join(" ");
  }
  function formatBinomial(coeffX, constant) {
    const xPart = coeffX === 1 ? "x" : coeffX === -1 ? "\u2212x" : `${coeffX}x`;
    if (constant === 0) return `(${xPart})`;
    const cPart = constant < 0 ? `\u2212 ${Math.abs(constant)}` : `+ ${constant}`;
    return `(${xPart} ${cPart})`;
  }
  var CURATED_LEVELS = [
    {
      id: 1,
      title: "Vault I \xB7 Brass Primer",
      subtitle: "x\xB2 + bx + c  \u2022  +/+ Signs",
      A: 1,
      B: 7,
      C: 12,
      hint: "Find two positive integers that multiply to 12 and add to 7."
    },
    {
      id: 2,
      title: "Vault II \xB7 Twin Negatives",
      subtitle: "x\xB2 + bx + c  \u2022  \u2212/\u2212 Signs",
      A: 1,
      B: -8,
      C: 15,
      hint: "A positive product (+15) with a negative sum (\u22128) means both signs are negative."
    },
    {
      id: 3,
      title: "Vault III \xB7 Crossed Polarity",
      subtitle: "x\xB2 + bx + c  \u2022  +/\u2212 Signs",
      A: 1,
      B: 2,
      C: -15,
      hint: "A negative product (\u221215) needs one + and one \u2212 factor; the larger factor is positive."
    },
    {
      id: 4,
      title: "Vault IV \xB7 Counterweight",
      subtitle: "x\xB2 + bx + c  \u2022  +/\u2212 Signs",
      A: 1,
      B: -3,
      C: -18,
      hint: "Multiply to \u221218 and add to \u22123. Make the larger-magnitude factor negative."
    },
    {
      id: 5,
      title: "Vault V \xB7 Geared Leading Term",
      subtitle: "ax\xB2 + bx + c  \u2022  a > 1",
      A: 2,
      B: 7,
      C: 3,
      hint: "Target product is a\xB7c = 2\xB73 = 6 and target sum is b = 7."
    },
    {
      id: 6,
      title: "Vault VI \xB7 Split Tension",
      subtitle: "ax\xB2 + bx + c  \u2022  a > 1, +/\u2212",
      A: 3,
      B: -7,
      C: -6,
      hint: "Target product is a\xB7c = 3\xB7(\u22126) = \u221218 and target sum is b = \u22127."
    },
    {
      id: 7,
      title: "Vault VII \xB7 Common Factor Lock",
      subtitle: "Pull Out GCF First  \u2022  g(x\xB2 + bx + c)",
      A: 2,
      B: 10,
      C: 12,
      hint: "All three terms share a GCF of 2! Pull the GCF lever to 2 first, then factor x\xB2 + 5x + 6."
    },
    {
      id: 8,
      title: "Vault VIII \xB7 Master Clockwork",
      subtitle: "Pull Out GCF First  \u2022  g(ax\xB2 + bx + c)",
      A: 6,
      B: 15,
      C: -9,
      hint: "Pull out the GCF of 3 first to get 3(2x\xB2 + 5x \u2212 3), then match product a\xB7c = \u22126 and sum b = 5."
    }
  ];
  function generateProceduralLevel(vaultIndex) {
    let seed = vaultIndex * 2654435761 >>> 0;
    const rand = () => {
      seed = 1664525 * seed + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const useGcf = vaultIndex % 2 === 0;
    const g = useGcf ? pick([2, 3, 4]) : 1;
    const p = pick([1, 2, 3]);
    const r = p === 1 ? pick([1, 2]) : 1;
    const signs = pick([
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1]
    ]);
    const qMag = pick([1, 2, 3, 4, 5]);
    const sMag = pick([1, 2, 3, 4, 5, 6]);
    let q = signs[0] * qMag;
    let s = signs[1] * sMag;
    if (gcd(p, q) > 1) q = signs[0] * 1;
    if (gcd(r, s) > 1) s = signs[1] * 1;
    const a = p * r;
    const b = p * s + r * q;
    const c = q * s;
    const A = g * a;
    const B = g * b;
    const C = g * c;
    return {
      id: vaultIndex + 1,
      title: `Vault ${vaultIndex + 1} \xB7 Endless Master`,
      subtitle: g > 1 ? `GCF + ${a > 1 ? "ax\xB2 + bx + c" : "x\xB2 + bx + c"}` : `${a > 1 ? "ax\xB2 + bx + c" : "x\xB2 + bx + c"}`,
      A,
      B,
      C,
      hint: g > 1 ? `Pull out the leading GCF of ${g} first, then match a\xB7c = ${a * c} and b = ${b}.` : `Find two factors whose product is a\xB7c = ${a * c} and sum is b = ${b}.`
    };
  }
  function getLevel(levelIndex) {
    if (levelIndex < CURATED_LEVELS.length) {
      return CURATED_LEVELS[levelIndex];
    }
    return generateProceduralLevel(levelIndex);
  }
  function analyzeVault(level, gcf, f1, f2) {
    const trueGcf = gcd3(level.A, level.B, level.C);
    const safeGcf = Math.max(1, Math.round(gcf));
    const gcfDividesAll = level.A % safeGcf === 0 && level.B % safeGcf === 0 && level.C % safeGcf === 0;
    const gcfComplete = safeGcf === trueGcf;
    const reducedA = gcfDividesAll ? level.A / safeGcf : level.A;
    const reducedB = gcfDividesAll ? level.B / safeGcf : level.B;
    const reducedC = gcfDividesAll ? level.C / safeGcf : level.C;
    const targetProduct = reducedA * reducedC;
    const targetSum = reducedB;
    const currentProduct = f1 * f2;
    const currentSum = f1 + f2;
    const productMatches = currentProduct === targetProduct;
    const sumMatches = currentSum === targetSum;
    const isCompleteSolution = gcfComplete && productMatches && sumMatches;
    const p = f1 === 0 ? reducedA : gcd(reducedA, Math.abs(f1));
    const r = reducedA / p;
    const qVal = f1 / p;
    const sExact = f2 % r === 0;
    const sVal = f2 / r;
    const brExact = currentProduct % reducedA === 0;
    const brNum = currentProduct / reducedA;
    const brText = brExact ? formatCompactTerm(brNum) : `${currentProduct}/${reducedA}`;
    const topHeaders = [
      formatCompactTerm(r, "x"),
      formatHeaderConst(qVal)
    ];
    const leftHeaders = [
      formatCompactTerm(p, "x"),
      sExact ? formatHeaderConst(sVal) : `${f2 < 0 ? "\u2212" : "+"} ${Math.abs(f2)}/${r}`
    ];
    const tlOk = true;
    const brOk = brExact && brNum === reducedC;
    const linearOk = currentSum === reducedB;
    const trOk = productMatches && linearOk;
    const blOk = productMatches && linearOk;
    const gridMatchesReduced = brOk && linearOk;
    const sumText = brExact ? formatPolynomial(reducedA, currentSum, brNum) : `${formatSignedTerm(reducedA, "x\xB2", true)} ${formatSignedTerm(currentSum, "x", false)} ${brNum < 0 ? "\u2212" : "+"} ${Math.abs(currentProduct)}/${reducedA}`;
    const gcfPrefix = safeGcf > 1 && gcfDividesAll ? `${safeGcf}` : "";
    let factoredDisplay;
    if (sExact) {
      factoredDisplay = `${gcfPrefix}${formatBinomial(p, sVal)}${formatBinomial(r, qVal)}`;
    } else {
      factoredDisplay = `${gcfPrefix}(${formatCompactTerm(p, "x")} ${leftHeaders[1]})(${formatCompactTerm(r, "x")} ${topHeaders[1]})`;
    }
    const areaGrid = {
      topHeaders,
      leftHeaders,
      tl: formatCompactTerm(reducedA, "x\xB2"),
      tr: formatCompactTerm(f1, "x"),
      bl: formatCompactTerm(f2, "x"),
      br: brText,
      tlOk,
      trOk,
      blOk,
      brOk,
      sumText,
      gridMatchesReduced,
      factoredDisplay
    };
    return {
      trueGcf,
      gcfDividesAll,
      gcfComplete,
      reducedA,
      reducedB,
      reducedC,
      targetProduct,
      targetSum,
      currentProduct,
      currentSum,
      productMatches,
      sumMatches,
      isCompleteSolution,
      areaGrid
    };
  }

  // src/ui/VaultUI.ts
  var MAX_GCF = 9;
  var MAX_FACTOR_MAG = 24;
  var JAM_DURATION_SEC = 3;
  var VaultUI = class {
    root;
    callbacks;
    // Game state
    screen = "title";
    levelIndex = 0;
    gcf = 1;
    f1Sign = 1;
    f1Mag = 1;
    f2Sign = 1;
    f2Mag = 1;
    jamTimer = 0;
    unlockTimer = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    vaultsCracked = 0;
    attempts = 0;
    jams = 0;
    hintVisible = false;
    feedbackMsg = "";
    feedbackKind = "neutral";
    activeControl = "t1";
    isPaused = false;
    endlessMode = false;
    // Cached DOM nodes
    titleOverlay;
    hudBar;
    consoleEl;
    unlockBanner;
    victoryOverlay;
    hudVaultText;
    hudScoreText;
    hudStreakText;
    muteBtn;
    hintBtn;
    plaqueTitle;
    plaqueSubtitle;
    plaquePoly;
    plaqueReduced;
    hintStrip;
    gcfValueEl;
    gcfStatusEl;
    gcfCardEl;
    prodGaugeVal;
    prodGaugeTarget;
    prodLed;
    sumGaugeVal;
    sumGaugeTarget;
    sumLed;
    t1CardEl;
    t2CardEl;
    t1SignBtn;
    t2SignBtn;
    t1NumEl;
    t2NumEl;
    t1PrevEl;
    t1NextEl;
    t2PrevEl;
    t2NextEl;
    factoredPreviewEl;
    gridTop1;
    gridTop2;
    gridLeft1;
    gridLeft2;
    gridCellTL;
    gridCellTR;
    gridCellBL;
    gridCellBR;
    gridSumEl;
    verifyBtn;
    verifyLabelEl;
    jamBarFill;
    feedbackEl;
    unlockEquationEl;
    unlockBonusEl;
    victoryScoreEl;
    victoryVaultsEl;
    victoryAccuracyEl;
    victoryStreakEl;
    onKeyDownBound;
    constructor(root, callbacks) {
      this.root = root;
      this.callbacks = callbacks;
      this.buildDOM();
      this.bindEvents();
      this.onKeyDownBound = (e) => this.handleKeyDown(e);
      window.addEventListener("keydown", this.onKeyDownBound);
      this.render();
    }
    buildDOM() {
      this.root.innerHTML = `
      <!-- Top HUD Bar (kept clear of top-left host menu safe zone) -->
      <header class="vault-hud hidden" id="vault-hud">
        <div class="hud-spacer"></div>
        <div class="hud-pill hud-vault">
          <span class="hud-label">VAULT</span>
          <span class="hud-val" id="hud-vault-val">1 / 8</span>
        </div>
        <div class="hud-pill">
          <span class="hud-label">SCORE</span>
          <span class="hud-val" id="hud-score-val">0</span>
        </div>
        <div class="hud-pill">
          <span class="hud-label">STREAK</span>
          <span class="hud-val" id="hud-streak-val">0</span>
        </div>
        <div class="hud-actions">
          <button type="button" class="brass-icon-btn" id="btn-hint" aria-label="Toggle Hint">HINT</button>
          <button type="button" class="brass-icon-btn" id="btn-mute" aria-label="Toggle Sound">SFX ON</button>
        </div>
      </header>

      <!-- Title Overlay (sits over live animated Phaser steampunk vault) -->
      <section class="title-overlay" id="title-overlay">
        <div class="title-plaque">
          <div class="rivet r-tl"></div><div class="rivet r-tr"></div>
          <div class="rivet r-bl"></div><div class="rivet r-br"></div>
          <div class="title-kicker">ALGEBRA I \xB7 QUADRATIC LOCKSMITHING</div>
          <h1 class="game-title">CLOCKWORK<br/>FACTOR VAULT</h1>
          <p class="title-desc">
            Pull out the leading GCF, spin the brass product-sum tumblers, and verify the 2\xD72 area grid to retract the vault bolts.
          </p>
          <div class="title-pills">
            <span class="mini-tag">x\xB2 + bx + c</span>
            <span class="mini-tag">ax\xB2 + bx + c</span>
            <span class="mini-tag">GCF Lock</span>
            <span class="mini-tag">Area-Grid Check</span>
          </div>
          <button type="button" class="primary-brass-btn" id="btn-start">UNLOCK FIRST VAULT</button>
        </div>
      </section>

      <!-- Main Vault Mechanism Console -->
      <main class="vault-console hidden" id="vault-console">
        <div class="rivet r-tl"></div><div class="rivet r-tr"></div>
        <div class="rivet r-bl"></div><div class="rivet r-br"></div>

        <!-- Top Polynomial Brass Plaque -->
        <div class="poly-plaque">
          <div class="poly-meta">
            <span class="poly-vault-name" id="plaque-title">Vault I \xB7 Brass Primer</span>
            <span class="poly-skill-tag" id="plaque-subtitle">x\xB2 + bx + c \u2022 +/+ Signs</span>
          </div>
          <div class="poly-equation-row">
            <div class="poly-equation" id="plaque-poly">x\xB2 + 7x + 12</div>
            <div class="poly-reduced hidden" id="plaque-reduced">= 2(x\xB2 + 5x + 6)</div>
          </div>
          <div class="hint-strip hidden" id="hint-strip"></div>
        </div>

        <!-- 3-Column Steampunk Lock Mechanism -->
        <div class="mechanism-grid">
          <!-- Left Column: GCF Dial + Linked Brass Gauges -->
          <div class="mech-col col-left">
            <div class="brass-panel gcf-panel" id="gcf-card">
              <div class="panel-header">
                <span class="panel-title">GCF RING</span>
                <span class="gcf-status" id="gcf-status">GCF = 1</span>
              </div>
              <div class="gcf-controls">
                <button type="button" class="step-btn" id="gcf-dec" aria-label="Decrease GCF">\u2212</button>
                <div class="gcf-readout" id="gcf-val">1</div>
                <button type="button" class="step-btn" id="gcf-inc" aria-label="Increase GCF">+</button>
              </div>
            </div>

            <div class="brass-panel gauges-panel">
              <div class="gauge-row">
                <div class="gauge-info">
                  <span class="gauge-name">PRODUCT (a\xB7c)</span>
                  <span class="gauge-target" id="prod-target">TARGET: 12</span>
                </div>
                <div class="gauge-meter">
                  <span class="gauge-num" id="prod-val">1</span>
                  <span class="led-dot" id="prod-led" aria-label="Product match indicator"></span>
                </div>
              </div>
              <div class="gauge-divider"></div>
              <div class="gauge-row">
                <div class="gauge-info">
                  <span class="gauge-name">SUM (b)</span>
                  <span class="gauge-target" id="sum-target">TARGET: 7</span>
                </div>
                <div class="gauge-meter">
                  <span class="gauge-num" id="sum-val">2</span>
                  <span class="led-dot" id="sum-led" aria-label="Sum match indicator"></span>
                </div>
              </div>
            </div>
          </div>

          <!-- Center Column: Linked Product-Sum Tumbler Wheels -->
          <div class="mech-col col-center">
            <div class="tumblers-row">
              <!-- Tumbler 1 -->
              <div class="tumbler-card" id="t1-card">
                <div class="tumbler-label">FACTOR 1</div>
                <button type="button" class="sign-toggle is-pos" id="t1-sign" aria-label="Toggle Factor 1 Sign">+</button>
                <div class="wheel-shell" id="t1-wheel" data-wheel="1">
                  <button type="button" class="wheel-arrow" id="t1-up" aria-label="Increase Factor 1">\u25B2</button>
                  <div class="wheel-drum">
                    <div class="wheel-ghost" id="t1-prev">0</div>
                    <div class="wheel-active" id="t1-num">1</div>
                    <div class="wheel-ghost" id="t1-next">2</div>
                  </div>
                  <button type="button" class="wheel-arrow" id="t1-down" aria-label="Decrease Factor 1">\u25BC</button>
                </div>
              </div>

              <div class="tumbler-link-icon" aria-hidden="true">\xD7 / +</div>

              <!-- Tumbler 2 -->
              <div class="tumbler-card" id="t2-card">
                <div class="tumbler-label">FACTOR 2</div>
                <button type="button" class="sign-toggle is-pos" id="t2-sign" aria-label="Toggle Factor 2 Sign">+</button>
                <div class="wheel-shell" id="t2-wheel" data-wheel="2">
                  <button type="button" class="wheel-arrow" id="t2-up" aria-label="Increase Factor 2">\u25B2</button>
                  <div class="wheel-drum">
                    <div class="wheel-ghost" id="t2-prev">0</div>
                    <div class="wheel-active" id="t2-num">1</div>
                    <div class="wheel-ghost" id="t2-next">2</div>
                  </div>
                  <button type="button" class="wheel-arrow" id="t2-down" aria-label="Decrease Factor 2">\u25BC</button>
                </div>
              </div>
            </div>

            <div class="factored-strip">
              <span class="factored-caption">BINOMIALS</span>
              <span class="factored-value" id="factored-preview">(x + 1)(x + 1)</span>
            </div>
          </div>

          <!-- Right Column: Automatic 2x2 Area-Grid & Verify Lever -->
          <div class="mech-col col-right">
            <div class="brass-panel grid-panel">
              <div class="panel-header">
                <span class="panel-title">2\xD72 AREA GRID</span>
                <span class="grid-sum-badge" id="grid-sum">x\xB2 + 2x + 1</span>
              </div>
              <div class="area-grid">
                <div class="ag-corner">\xD7</div>
                <div class="ag-head" id="ag-top-1">x</div>
                <div class="ag-head" id="ag-top-2">+ 1</div>

                <div class="ag-head" id="ag-left-1">x</div>
                <div class="ag-cell" id="ag-tl">x\xB2</div>
                <div class="ag-cell" id="ag-tr">x</div>

                <div class="ag-head" id="ag-left-2">+ 1</div>
                <div class="ag-cell" id="ag-bl">x</div>
                <div class="ag-cell" id="ag-br">1</div>
              </div>
            </div>

            <div class="verify-wrap">
              <button type="button" class="verify-btn" id="btn-verify">
                <span class="jam-bar-fill" id="jam-bar-fill"></span>
                <span class="verify-label" id="verify-label">VERIFY &amp; UNLOCK</span>
              </button>
              <div class="feedback-line" id="feedback-line">Dial factors matching Product (a\xB7c) &amp; Sum (b)</div>
            </div>
          </div>
        </div>
      </main>

      <!-- Brief Unlock Celebration Banner (seen as doors slide open) -->
      <section class="unlock-banner hidden" id="unlock-banner">
        <div class="unlock-kicker">VAULT BOLTS RETRACTED</div>
        <div class="unlock-eq" id="unlock-eq">x\xB2 + 7x + 12 = (x + 3)(x + 4)</div>
        <div class="unlock-bonus" id="unlock-bonus">+250 PTS \xB7 CLEAN CRACK</div>
      </section>

      <!-- Victory / Grand Treasury Overlay -->
      <section class="title-overlay hidden" id="victory-overlay">
        <div class="title-plaque victory-plaque">
          <div class="rivet r-tl"></div><div class="rivet r-tr"></div>
          <div class="rivet r-bl"></div><div class="rivet r-br"></div>
          <div class="title-kicker">GRAND TREASURY OPENED</div>
          <h2 class="game-title victory-title">MASTER LOCKSMITH</h2>
          <p class="title-desc">
            You cracked every quadratic lock\u2014from monic pairs to leading coefficients and GCF rings!
          </p>
          <div class="victory-stats">
            <div class="v-stat"><span class="v-label">SCORE</span><span class="v-num" id="v-score">0</span></div>
            <div class="v-stat"><span class="v-label">VAULTS</span><span class="v-num" id="v-vaults">8</span></div>
            <div class="v-stat"><span class="v-label">ACCURACY</span><span class="v-num" id="v-acc">100%</span></div>
            <div class="v-stat"><span class="v-label">BEST STREAK</span><span class="v-num" id="v-streak">8</span></div>
          </div>
          <div class="victory-buttons">
            <button type="button" class="primary-brass-btn" id="btn-endless">ENDLESS VAULTS</button>
            <button type="button" class="secondary-brass-btn" id="btn-replay">PLAY AGAIN</button>
          </div>
        </div>
      </section>
    `;
      const q = (sel) => {
        const el = this.root.querySelector(sel);
        if (!el) throw new Error(`Missing DOM element: ${sel}`);
        return el;
      };
      this.titleOverlay = q("#title-overlay");
      this.hudBar = q("#vault-hud");
      this.consoleEl = q("#vault-console");
      this.unlockBanner = q("#unlock-banner");
      this.victoryOverlay = q("#victory-overlay");
      this.hudVaultText = q("#hud-vault-val");
      this.hudScoreText = q("#hud-score-val");
      this.hudStreakText = q("#hud-streak-val");
      this.muteBtn = q("#btn-mute");
      this.hintBtn = q("#btn-hint");
      this.plaqueTitle = q("#plaque-title");
      this.plaqueSubtitle = q("#plaque-subtitle");
      this.plaquePoly = q("#plaque-poly");
      this.plaqueReduced = q("#plaque-reduced");
      this.hintStrip = q("#hint-strip");
      this.gcfValueEl = q("#gcf-val");
      this.gcfStatusEl = q("#gcf-status");
      this.gcfCardEl = q("#gcf-card");
      this.prodGaugeVal = q("#prod-val");
      this.prodGaugeTarget = q("#prod-target");
      this.prodLed = q("#prod-led");
      this.sumGaugeVal = q("#sum-val");
      this.sumGaugeTarget = q("#sum-target");
      this.sumLed = q("#sum-led");
      this.t1CardEl = q("#t1-card");
      this.t2CardEl = q("#t2-card");
      this.t1SignBtn = q("#t1-sign");
      this.t2SignBtn = q("#t2-sign");
      this.t1NumEl = q("#t1-num");
      this.t2NumEl = q("#t2-num");
      this.t1PrevEl = q("#t1-prev");
      this.t1NextEl = q("#t1-next");
      this.t2PrevEl = q("#t2-prev");
      this.t2NextEl = q("#t2-next");
      this.factoredPreviewEl = q("#factored-preview");
      this.gridTop1 = q("#ag-top-1");
      this.gridTop2 = q("#ag-top-2");
      this.gridLeft1 = q("#ag-left-1");
      this.gridLeft2 = q("#ag-left-2");
      this.gridCellTL = q("#ag-tl");
      this.gridCellTR = q("#ag-tr");
      this.gridCellBL = q("#ag-bl");
      this.gridCellBR = q("#ag-br");
      this.gridSumEl = q("#grid-sum");
      this.verifyBtn = q("#btn-verify");
      this.verifyLabelEl = q("#verify-label");
      this.jamBarFill = q("#jam-bar-fill");
      this.feedbackEl = q("#feedback-line");
      this.unlockEquationEl = q("#unlock-eq");
      this.unlockBonusEl = q("#unlock-bonus");
      this.victoryScoreEl = q("#v-score");
      this.victoryVaultsEl = q("#v-vaults");
      this.victoryAccuracyEl = q("#v-acc");
      this.victoryStreakEl = q("#v-streak");
    }
    bindEvents() {
      const on = (sel, evt, fn) => {
        this.root.querySelector(sel)?.addEventListener(evt, fn);
      };
      on("#btn-start", "click", () => this.startGame());
      on("#btn-replay", "click", () => this.startGame());
      on("#btn-endless", "click", () => this.continueEndless());
      on("#btn-mute", "click", () => {
        this.callbacks.onAudioUnlock();
        const muted = this.callbacks.onToggleMute();
        this.muteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
        if (!muted) vaultBus.emit("audio:sfx", "ui_click");
      });
      on("#btn-hint", "click", () => {
        this.callbacks.onAudioUnlock();
        vaultBus.emit("audio:sfx", "ui_click");
        this.hintVisible = !this.hintVisible;
        this.render();
      });
      on("#gcf-dec", "click", () => this.stepGcf(-1));
      on("#gcf-inc", "click", () => this.stepGcf(1));
      on("#t1-sign", "click", () => this.toggleSign(1));
      on("#t1-up", "click", () => this.stepTumbler(1, 1));
      on("#t1-down", "click", () => this.stepTumbler(1, -1));
      on("#t2-sign", "click", () => this.toggleSign(2));
      on("#t2-up", "click", () => this.stepTumbler(2, 1));
      on("#t2-down", "click", () => this.stepTumbler(2, -1));
      this.bindWheelGestures("#t1-wheel", 1);
      this.bindWheelGestures("#t2-wheel", 2);
      this.gcfCardEl.addEventListener("pointerdown", () => {
        this.activeControl = "gcf";
        this.renderActiveHighlight();
      });
      this.t1CardEl.addEventListener("pointerdown", () => {
        this.activeControl = "t1";
        this.renderActiveHighlight();
      });
      this.t2CardEl.addEventListener("pointerdown", () => {
        this.activeControl = "t2";
        this.renderActiveHighlight();
      });
      on("#btn-verify", "click", () => this.verify());
    }
    bindWheelGestures(selector, which) {
      const el = this.root.querySelector(selector);
      if (!el) return;
      el.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          this.stepTumbler(which, e.deltaY < 0 ? 1 : -1);
        },
        { passive: false }
      );
      let dragging = false;
      let lastY = 0;
      const drum = el.querySelector(".wheel-drum");
      if (!drum) return;
      drum.addEventListener("pointerdown", (e) => {
        dragging = true;
        lastY = e.clientY;
        drum.setPointerCapture(e.pointerId);
      });
      drum.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dy = lastY - e.clientY;
        if (Math.abs(dy) >= 18) {
          this.stepTumbler(which, dy > 0 ? 1 : -1);
          lastY = e.clientY;
        }
      });
      const endDrag = () => {
        dragging = false;
      };
      drum.addEventListener("pointerup", endDrag);
      drum.addEventListener("pointercancel", endDrag);
    }
    handleKeyDown(e) {
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.startGame();
        }
        return;
      }
      if (this.screen === "victory") {
        if (e.key === "Enter") {
          e.preventDefault();
          this.continueEndless();
        }
        return;
      }
      if (this.screen !== "playing" || this.isPaused) return;
      if (e.key === "m" || e.key === "M") {
        const muted = this.callbacks.onToggleMute();
        this.muteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        this.activeControl = this.activeControl === "t2" ? "t1" : this.activeControl === "t1" ? "gcf" : "t2";
        this.renderActiveHighlight();
      } else if (e.key === "ArrowRight" || e.key === "Tab") {
        e.preventDefault();
        this.activeControl = this.activeControl === "gcf" ? "t1" : this.activeControl === "t1" ? "t2" : "gcf";
        this.renderActiveHighlight();
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (this.activeControl === "gcf") this.stepGcf(1);
        else if (this.activeControl === "t1") this.stepTumbler(1, 1);
        else this.stepTumbler(2, 1);
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        if (this.activeControl === "gcf") this.stepGcf(-1);
        else if (this.activeControl === "t1") this.stepTumbler(1, -1);
        else this.stepTumbler(2, -1);
      } else if (e.key === "+" || e.key === "=" || e.key === "-") {
        e.preventDefault();
        if (this.activeControl === "t1") this.toggleSign(1);
        else if (this.activeControl === "t2") this.toggleSign(2);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.verify();
      }
    }
    startGame() {
      this.callbacks.onAudioUnlock();
      vaultBus.emit("audio:sfx", "ui_click");
      this.screen = "playing";
      this.levelIndex = 0;
      this.endlessMode = false;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.vaultsCracked = 0;
      this.attempts = 0;
      this.jams = 0;
      this.jamTimer = 0;
      this.unlockTimer = 0;
      this.resetDialsForCurrentLevel();
      vaultBus.emit("vault:close");
      this.render();
    }
    continueEndless() {
      this.callbacks.onAudioUnlock();
      vaultBus.emit("audio:sfx", "ui_click");
      this.endlessMode = true;
      this.screen = "playing";
      this.levelIndex = Math.max(CURATED_LEVELS.length, this.levelIndex);
      this.jamTimer = 0;
      this.unlockTimer = 0;
      this.resetDialsForCurrentLevel();
      vaultBus.emit("vault:close");
      this.render();
    }
    resetDialsForCurrentLevel() {
      this.gcf = 1;
      this.f1Sign = 1;
      this.f1Mag = 1;
      this.f2Sign = 1;
      this.f2Mag = 1;
      this.hintVisible = false;
      this.activeControl = "t1";
      this.feedbackMsg = "Dial factors matching Product (a\xB7c) & Sum (b)";
      this.feedbackKind = "neutral";
    }
    getCurrentLevel() {
      return getLevel(this.levelIndex);
    }
    getF1() {
      return this.f1Sign * this.f1Mag;
    }
    getF2() {
      return this.f2Sign * this.f2Mag;
    }
    getAnalysis() {
      return analyzeVault(this.getCurrentLevel(), this.gcf, this.getF1(), this.getF2());
    }
    isInputLocked() {
      return this.screen !== "playing" || this.jamTimer > 0 || this.isPaused;
    }
    stepGcf(delta) {
      if (this.isInputLocked()) return;
      this.callbacks.onAudioUnlock();
      this.activeControl = "gcf";
      const next = Math.max(1, Math.min(MAX_GCF, this.gcf + delta));
      if (next === this.gcf) return;
      this.gcf = next;
      vaultBus.emit("audio:sfx", "gcf_lever", { rate: 0.94 + next * 0.025 });
      vaultBus.emit("gear:kick", delta > 0 ? 1 : -1, 1.15);
      navigator.vibrate?.(12);
      this.feedbackMsg = "GCF ring adjusted \u2014 check the reduced quadratic";
      this.feedbackKind = "neutral";
      this.render();
    }
    stepTumbler(which, delta) {
      if (this.isInputLocked()) return;
      this.callbacks.onAudioUnlock();
      this.activeControl = which === 1 ? "t1" : "t2";
      if (which === 1) {
        const next = Math.max(0, Math.min(MAX_FACTOR_MAG, this.f1Mag + delta));
        if (next === this.f1Mag) return;
        this.f1Mag = next;
      } else {
        const next = Math.max(0, Math.min(MAX_FACTOR_MAG, this.f2Mag + delta));
        if (next === this.f2Mag) return;
        this.f2Mag = next;
      }
      vaultBus.emit("audio:sfx", "tumbler_click", { rate: 0.95 + (which === 1 ? 0 : 0.08), jitter: 0.04 });
      vaultBus.emit("gear:kick", delta > 0 ? 1 : -1, 0.9);
      navigator.vibrate?.(10);
      this.render();
    }
    toggleSign(which) {
      if (this.isInputLocked()) return;
      this.callbacks.onAudioUnlock();
      this.activeControl = which === 1 ? "t1" : "t2";
      if (which === 1) {
        this.f1Sign = this.f1Sign === 1 ? -1 : 1;
      } else {
        this.f2Sign = this.f2Sign === 1 ? -1 : 1;
      }
      vaultBus.emit("audio:sfx", "sign_toggle", { rate: which === 1 ? 1 : 1.12 });
      vaultBus.emit("gear:kick", which === 1 ? 1 : -1, 0.65);
      navigator.vibrate?.(8);
      this.render();
    }
    /** Programmatic setter for deterministic tests / debugging */
    setDial(gcf, f1, f2) {
      this.gcf = Math.max(1, Math.min(MAX_GCF, Math.round(gcf)));
      this.f1Sign = f1 < 0 ? -1 : 1;
      this.f1Mag = Math.min(MAX_FACTOR_MAG, Math.abs(Math.round(f1)));
      this.f2Sign = f2 < 0 ? -1 : 1;
      this.f2Mag = Math.min(MAX_FACTOR_MAG, Math.abs(Math.round(f2)));
      this.render();
    }
    verify() {
      if (this.isInputLocked()) return false;
      this.callbacks.onAudioUnlock();
      const level = this.getCurrentLevel();
      const analysis = this.getAnalysis();
      this.attempts += 1;
      if (analysis.isCompleteSolution) {
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.vaultsCracked += 1;
        const bonus = 200 + this.streak * 50 + (analysis.trueGcf > 1 ? 100 : 0) + (analysis.reducedA > 1 ? 75 : 0);
        this.score += bonus;
        this.callbacks.onSaveProgress(this.score, this.vaultsCracked, this.bestStreak);
        this.screen = "unlocking";
        this.unlockTimer = 2.3;
        const origPoly = formatPolynomial(level.A, level.B, level.C);
        this.unlockEquationEl.textContent = `${origPoly} = ${analysis.areaGrid.factoredDisplay}`;
        this.unlockBonusEl.textContent = `+${bonus} PTS \xB7 STREAK \xD7${this.streak}`;
        vaultBus.emit("audio:sfx", "bolt_retract", { volume: 0.9 });
        setTimeout(() => {
          vaultBus.emit("audio:sfx", "steam_unlock", { volume: 0.9 });
        }, 210);
        vaultBus.emit("vault:unlock");
        navigator.vibrate?.([18, 40, 28]);
        this.render();
        return true;
      }
      this.streak = 0;
      this.jams += 1;
      this.jamTimer = JAM_DURATION_SEC;
      if (!analysis.gcfDividesAll) {
        this.feedbackMsg = `GEAR JAM! ${this.gcf} does not divide all terms cleanly.`;
      } else if (!analysis.gcfComplete) {
        this.feedbackMsg = `GEAR JAM! Pull out the full leading GCF first!`;
      } else if (!analysis.productMatches && !analysis.sumMatches) {
        this.feedbackMsg = `GEAR JAM! Check both Product (${analysis.targetProduct}) and Sum (${analysis.targetSum}).`;
      } else if (!analysis.productMatches) {
        this.feedbackMsg = `GEAR JAM! Sum matches, but Product needs to be ${analysis.targetProduct}.`;
      } else {
        this.feedbackMsg = `GEAR JAM! Product matches, but Sum needs to be ${analysis.targetSum} \u2014 check your signs!`;
      }
      this.feedbackKind = "error";
      vaultBus.emit("audio:sfx", "gear_jam", { volume: 0.92 });
      vaultBus.emit("gear:jam", JAM_DURATION_SEC);
      navigator.vibrate?.([35, 30, 35]);
      this.render();
      return false;
    }
    nextVault() {
      this.levelIndex += 1;
      if (!this.endlessMode && this.levelIndex >= CURATED_LEVELS.length) {
        this.screen = "victory";
        vaultBus.emit("vault:victory");
        this.render();
        return;
      }
      this.screen = "playing";
      this.resetDialsForCurrentLevel();
      vaultBus.emit("vault:close");
      this.render();
    }
    step(dt) {
      if (this.isPaused) return;
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      if (this.jamTimer > 0) {
        this.jamTimer = Math.max(0, this.jamTimer - safeDt);
        this.updateJamVisuals();
        if (this.jamTimer === 0) {
          vaultBus.emit("gear:clearJam");
          this.feedbackMsg = "Gears cleared \u2014 spin tumblers and verify again.";
          this.feedbackKind = "neutral";
          this.render();
        }
      }
      if (this.screen === "unlocking" && this.unlockTimer > 0) {
        this.unlockTimer = Math.max(0, this.unlockTimer - safeDt);
        if (this.unlockTimer === 0) {
          this.nextVault();
        }
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    getStateSnapshot() {
      const analysis = this.getAnalysis();
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        levelIndex: this.levelIndex,
        totalCuratedLevels: CURATED_LEVELS.length,
        vaultNumber: this.levelIndex + 1,
        gcf: this.gcf,
        f1: this.getF1(),
        f2: this.getF2(),
        jamTimer: Number(this.jamTimer.toFixed(2)),
        streak: this.streak,
        vaultsCracked: this.vaultsCracked,
        attempts: this.attempts,
        jams: this.jams,
        isSolved: analysis.isCompleteSolution,
        player: {
          activeControl: this.activeControl,
          isJammed: this.jamTimer > 0
        }
      };
    }
    updateJamVisuals() {
      const jammed = this.jamTimer > 0;
      this.consoleEl.classList.toggle("is-jammed", jammed);
      this.verifyBtn.disabled = jammed;
      if (jammed) {
        const pct = Math.max(0, Math.min(100, this.jamTimer / JAM_DURATION_SEC * 100));
        this.jamBarFill.style.width = `${pct.toFixed(1)}%`;
        this.verifyLabelEl.textContent = `GEAR JAMMED \xB7 ${this.jamTimer.toFixed(1)}s`;
      } else {
        this.jamBarFill.style.width = "0%";
        this.verifyLabelEl.textContent = "VERIFY & UNLOCK";
      }
    }
    renderActiveHighlight() {
      this.gcfCardEl.classList.toggle("is-focused", this.activeControl === "gcf");
      this.t1CardEl.classList.toggle("is-focused", this.activeControl === "t1");
      this.t2CardEl.classList.toggle("is-focused", this.activeControl === "t2");
    }
    render() {
      this.titleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.hudBar.classList.toggle("hidden", this.screen === "title");
      this.consoleEl.classList.toggle("hidden", this.screen !== "playing");
      this.unlockBanner.classList.toggle("hidden", this.screen !== "unlocking");
      this.victoryOverlay.classList.toggle("hidden", this.screen !== "victory");
      this.muteBtn.textContent = this.callbacks.isMuted() ? "SFX OFF" : "SFX ON";
      const totalStr = this.endlessMode ? "\u221E" : `${CURATED_LEVELS.length}`;
      this.hudVaultText.textContent = `${this.levelIndex + 1} / ${totalStr}`;
      this.hudScoreText.textContent = `${this.score}`;
      this.hudStreakText.textContent = `${this.streak}`;
      if (this.screen === "victory") {
        const acc = this.attempts > 0 ? Math.round(this.vaultsCracked / this.attempts * 100) : 100;
        this.victoryScoreEl.textContent = `${this.score}`;
        this.victoryVaultsEl.textContent = `${this.vaultsCracked}`;
        this.victoryAccuracyEl.textContent = `${acc}%`;
        this.victoryStreakEl.textContent = `${this.bestStreak}`;
        return;
      }
      const level = this.getCurrentLevel();
      const analysis = this.getAnalysis();
      this.plaqueTitle.textContent = level.title;
      this.plaqueSubtitle.textContent = level.subtitle;
      this.plaquePoly.textContent = formatPolynomial(level.A, level.B, level.C);
      if (this.gcf > 1 && analysis.gcfDividesAll) {
        this.plaqueReduced.classList.remove("hidden");
        this.plaqueReduced.textContent = `= ${this.gcf}(${formatPolynomial(
          analysis.reducedA,
          analysis.reducedB,
          analysis.reducedC
        )})`;
      } else {
        this.plaqueReduced.classList.add("hidden");
      }
      this.hintStrip.classList.toggle("hidden", !this.hintVisible);
      this.hintStrip.textContent = level.hint;
      this.hintBtn.classList.toggle("is-active", this.hintVisible);
      this.gcfValueEl.textContent = `${this.gcf}`;
      this.gcfStatusEl.classList.remove("status-ok", "status-warn", "status-err");
      if (!analysis.gcfDividesAll) {
        this.gcfStatusEl.textContent = "NOT A FACTOR";
        this.gcfStatusEl.classList.add("status-err");
      } else if (analysis.gcfComplete && analysis.trueGcf > 1) {
        this.gcfStatusEl.textContent = "GCF PULLED \u2713";
        this.gcfStatusEl.classList.add("status-ok");
      } else if (analysis.trueGcf > 1) {
        this.gcfStatusEl.textContent = "PULL GCF FIRST";
        this.gcfStatusEl.classList.add("status-warn");
      } else {
        this.gcfStatusEl.textContent = "NO GCF (>1)";
        this.gcfStatusEl.classList.add("status-ok");
      }
      this.prodGaugeTarget.textContent = `TARGET: ${analysis.targetProduct}`;
      this.prodGaugeVal.textContent = `${analysis.currentProduct}`;
      this.prodLed.classList.toggle("is-lit", analysis.productMatches);
      this.prodGaugeVal.classList.toggle("is-match", analysis.productMatches);
      this.sumGaugeTarget.textContent = `TARGET: ${analysis.targetSum}`;
      this.sumGaugeVal.textContent = `${analysis.currentSum}`;
      this.sumLed.classList.toggle("is-lit", analysis.sumMatches);
      this.sumGaugeVal.classList.toggle("is-match", analysis.sumMatches);
      this.t1SignBtn.textContent = this.f1Sign > 0 ? "+" : "\u2212";
      this.t1SignBtn.classList.toggle("is-pos", this.f1Sign > 0);
      this.t1SignBtn.classList.toggle("is-neg", this.f1Sign < 0);
      this.t1PrevEl.textContent = `${Math.max(0, this.f1Mag - 1)}`;
      this.t1NumEl.textContent = `${this.f1Mag}`;
      this.t1NextEl.textContent = `${Math.min(MAX_FACTOR_MAG, this.f1Mag + 1)}`;
      this.t2SignBtn.textContent = this.f2Sign > 0 ? "+" : "\u2212";
      this.t2SignBtn.classList.toggle("is-pos", this.f2Sign > 0);
      this.t2SignBtn.classList.toggle("is-neg", this.f2Sign < 0);
      this.t2PrevEl.textContent = `${Math.max(0, this.f2Mag - 1)}`;
      this.t2NumEl.textContent = `${this.f2Mag}`;
      this.t2NextEl.textContent = `${Math.min(MAX_FACTOR_MAG, this.f2Mag + 1)}`;
      this.factoredPreviewEl.textContent = analysis.areaGrid.factoredDisplay;
      this.factoredPreviewEl.classList.toggle("is-ready", analysis.isCompleteSolution);
      const ag = analysis.areaGrid;
      this.gridTop1.textContent = ag.topHeaders[0];
      this.gridTop2.textContent = ag.topHeaders[1];
      this.gridLeft1.textContent = ag.leftHeaders[0];
      this.gridLeft2.textContent = ag.leftHeaders[1];
      this.gridCellTL.textContent = ag.tl;
      this.gridCellTR.textContent = ag.tr;
      this.gridCellBL.textContent = ag.bl;
      this.gridCellBR.textContent = ag.br;
      this.gridCellTL.classList.toggle("cell-ok", ag.tlOk && ag.gridMatchesReduced);
      this.gridCellTR.classList.toggle("cell-ok", ag.trOk);
      this.gridCellBL.classList.toggle("cell-ok", ag.blOk);
      this.gridCellBR.classList.toggle("cell-ok", ag.brOk);
      this.gridCellBR.classList.toggle("cell-err", !ag.brOk);
      this.gridSumEl.textContent = ag.sumText;
      this.gridSumEl.classList.toggle("is-match", ag.gridMatchesReduced && analysis.gcfComplete);
      this.verifyBtn.classList.toggle("is-ready", analysis.isCompleteSolution && this.jamTimer <= 0);
      this.updateJamVisuals();
      this.feedbackEl.textContent = this.feedbackMsg;
      this.feedbackEl.classList.remove("fb-error", "fb-success");
      if (this.feedbackKind === "error") this.feedbackEl.classList.add("fb-error");
      else if (this.feedbackKind === "success") this.feedbackEl.classList.add("fb-success");
      this.renderActiveHighlight();
    }
    dispose() {
      window.removeEventListener("keydown", this.onKeyDownBound);
    }
  };

  // src/main.ts
  var SAVE_KEY = "clockwork_factor_vault_save_v1";
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new VaultAudio();
    void audio.preload();
    let saveData = await loadState(SAVE_KEY, {
      bestScore: 0,
      vaultsCrackedTotal: 0,
      bestStreak: 0
    });
    const stageEl = document.getElementById("phaser-stage");
    const uiRoot = document.getElementById("ui-root");
    if (!stageEl || !uiRoot) {
      throw new Error("Missing #phaser-stage or #ui-root container");
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: stageEl,
      backgroundColor: "#17100b",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [VaultScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const ui = new VaultUI(uiRoot, {
      onAudioUnlock: () => audio.unlockAndStartBgm(),
      onToggleMute: () => audio.toggleMute(),
      isMuted: () => audio.isMuted(),
      onSaveProgress: (score, vaultsCracked, streak) => {
        saveData = {
          bestScore: Math.max(saveData.bestScore, score),
          vaultsCrackedTotal: Math.max(saveData.vaultsCrackedTotal, vaultsCracked),
          bestStreak: Math.max(saveData.bestStreak, streak)
        };
        void saveState(SAVE_KEY, saveData);
      }
    });
    registerAutoSave(() => saveData, { key: SAVE_KEY, intervalMs: 3e4 });
    let lastTime = performance.now();
    const tick = (now) => {
      const dt = (now - lastTime) / 1e3;
      lastTime = now;
      ui.step(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.game = {
      get state() {
        return ui.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          ui.step(dt);
        }
      },
      pause() {
        ui.setPaused(true);
        phaserGame.scene.pause("VaultScene");
      },
      resume() {
        ui.setPaused(false);
        phaserGame.scene.resume("VaultScene");
      },
      startGame() {
        ui.startGame();
      },
      setDial(gcf, f1, f2) {
        ui.setDial(gcf, f1, f2);
      },
      verify() {
        return ui.verify();
      },
      nextVault() {
        ui.nextVault();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXVpcmhqUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZXZlbnRzLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1ZhdWx0U2NlbmUudHMiLCAiLi4vc3JjL21hdGgvcXVhZHJhdGljcy50cyIsICIuLi9zcmMvdWkvVmF1bHRVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFZhdWx0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFZhdWx0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9WYXVsdFNjZW5lJztcbmltcG9ydCB0eXBlIHsgVmF1bHRTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVmF1bHRVSSB9IGZyb20gJy4vdWkvVmF1bHRVSSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2Nsb2Nrd29ya19mYWN0b3JfdmF1bHRfc2F2ZV92MSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBWYXVsdEF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGxldCBzYXZlRGF0YSA9IGF3YWl0IGxvYWRTdGF0ZTxWYXVsdFNhdmVEYXRhPihTQVZFX0tFWSwge1xuICAgIGJlc3RTY29yZTogMCxcbiAgICB2YXVsdHNDcmFja2VkVG90YWw6IDAsXG4gICAgYmVzdFN0cmVhazogMCxcbiAgfSk7XG5cbiAgY29uc3Qgc3RhZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZXItc3RhZ2UnKTtcbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKCFzdGFnZUVsIHx8ICF1aVJvb3QpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3BoYXNlci1zdGFnZSBvciAjdWktcm9vdCBjb250YWluZXInKTtcbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IHN0YWdlRWwsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzE3MTAwYicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtWYXVsdFNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCB1aSA9IG5ldyBWYXVsdFVJKHVpUm9vdCwge1xuICAgIG9uQXVkaW9VbmxvY2s6ICgpID0+IGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCksXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBhdWRpby50b2dnbGVNdXRlKCksXG4gICAgaXNNdXRlZDogKCkgPT4gYXVkaW8uaXNNdXRlZCgpLFxuICAgIG9uU2F2ZVByb2dyZXNzOiAoc2NvcmUsIHZhdWx0c0NyYWNrZWQsIHN0cmVhaykgPT4ge1xuICAgICAgc2F2ZURhdGEgPSB7XG4gICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgoc2F2ZURhdGEuYmVzdFNjb3JlLCBzY29yZSksXG4gICAgICAgIHZhdWx0c0NyYWNrZWRUb3RhbDogTWF0aC5tYXgoc2F2ZURhdGEudmF1bHRzQ3JhY2tlZFRvdGFsLCB2YXVsdHNDcmFja2VkKSxcbiAgICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgoc2F2ZURhdGEuYmVzdFN0cmVhaywgc3RyZWFrKSxcbiAgICAgIH07XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZURhdGEpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gc2F2ZURhdGEsIHsga2V5OiBTQVZFX0tFWSwgaW50ZXJ2YWxNczogMzAwMDAgfSk7XG5cbiAgLy8gRml4ZWQtdGltZXN0ZXAgVUkgdGltZXIgbG9vcCBzeW5jZWQgd2l0aCByQUZcbiAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IChub3cgLSBsYXN0VGltZSkgLyAxMDAwO1xuICAgIGxhc3RUaW1lID0gbm93O1xuICAgIHVpLnN0ZXAoZHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHVpLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgdWkuc3RlcChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHVpLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ1ZhdWx0U2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHVpLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnVmF1bHRTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgdWkuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzZXREaWFsKGdjZjogbnVtYmVyLCBmMTogbnVtYmVyLCBmMjogbnVtYmVyKSB7XG4gICAgICB1aS5zZXREaWFsKGdjZiwgZjEsIGYyKTtcbiAgICB9LFxuICAgIHZlcmlmeSgpIHtcbiAgICAgIHJldHVybiB1aS52ZXJpZnkoKTtcbiAgICB9LFxuICAgIG5leHRWYXVsdCgpIHtcbiAgICAgIHVpLm5leHRWYXVsdCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmF1bHRFdmVudHMge1xuICAnZ2VhcjpraWNrJzogKGRpcmVjdGlvbjogMSB8IC0xLCBzdHJlbmd0aD86IG51bWJlcikgPT4gdm9pZDtcbiAgJ2dlYXI6amFtJzogKGR1cmF0aW9uU2VjOiBudW1iZXIpID0+IHZvaWQ7XG4gICdnZWFyOmNsZWFySmFtJzogKCkgPT4gdm9pZDtcbiAgJ3ZhdWx0OnVubG9jayc6ICgpID0+IHZvaWQ7XG4gICd2YXVsdDpjbG9zZSc6ICgpID0+IHZvaWQ7XG4gICd2YXVsdDp2aWN0b3J5JzogKCkgPT4gdm9pZDtcbiAgJ2F1ZGlvOnNmeCc6IChrZXk6IHN0cmluZywgb3B0cz86IHsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyOyB2b2x1bWU/OiBudW1iZXIgfSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IHZhdWx0QnVzID0gbmV3IEV2ZW50RW1pdHRlcjxWYXVsdEV2ZW50cz4oKTtcbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IHZhdWx0QnVzIH0gZnJvbSAnLi9ldmVudHMnO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2xvY2t3b3JrLm1wMycsXG4gIHR1bWJsZXJfY2xpY2s6ICdhc3NldHMvYXVkaW8vdHVtYmxlcl9jbGljay53YXYnLFxuICBzaWduX3RvZ2dsZTogJ2Fzc2V0cy9hdWRpby9zaWduX3RvZ2dsZS53YXYnLFxuICBnY2ZfbGV2ZXI6ICdhc3NldHMvYXVkaW8vZ2NmX2xldmVyLndhdicsXG4gIGdlYXJfamFtOiAnYXNzZXRzL2F1ZGlvL2dlYXJfamFtLndhdicsXG4gIGJvbHRfcmV0cmFjdDogJ2Fzc2V0cy9hdWRpby9ib2x0X3JldHJhY3Qud2F2JyxcbiAgc3RlYW1fdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL3N0ZWFtX3VubG9jay53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIFZhdWx0QXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVhZG9ubHkgb25TZnhCb3VuZDogKFxuICAgIGtleTogc3RyaW5nLFxuICAgIG9wdHM/OiB7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlcjsgdm9sdW1lPzogbnVtYmVyIH1cbiAgKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2xvY2t3b3JrX2ZhY3Rvcl92YXVsdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDMwLFxuICAgIH0pO1xuXG4gICAgdGhpcy5vblNmeEJvdW5kID0gKGtleSwgb3B0cykgPT4ge1xuICAgICAgdGhpcy5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gICAgfTtcbiAgICB2YXVsdEJ1cy5vbignYXVkaW86c2Z4JywgdGhpcy5vblNmeEJvdW5kKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAga2V5OiBzdHJpbmcsXG4gICAgb3B0cz86IHsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyOyB2b2x1bWU/OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjg1LFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB2YXVsdEJ1cy5vZmYoJ2F1ZGlvOnNmeCcsIHRoaXMub25TZnhCb3VuZCk7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHZhdWx0QnVzIH0gZnJvbSAnLi4vZXZlbnRzJztcblxuaW50ZXJmYWNlIEdlYXJSaWcge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JztcbiAgcmVsWDogbnVtYmVyO1xuICByZWxZOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBkaXI6IDEgfCAtMTtcbiAgcmF0aW86IG51bWJlcjtcbiAgYmFzZUFuZ2xlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCb2x0UmlnIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNpZGU6ICdsZWZ0JyB8ICdyaWdodCc7XG4gIHJlbFk6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBWYXVsdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSB0cmVhc3VyeUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNoYW1iZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZWZ0RG9vciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByaWdodERvb3IhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhcnM6IEdlYXJSaWdbXSA9IFtdO1xuICBwcml2YXRlIGJvbHRzOiBCb2x0UmlnW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGVhbUVtaXR0ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBzcGFya0VtaXR0ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBkdXN0RW1pdHRlcj86IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuXG4gIHByaXZhdGUgZG9vck9wZW5Qcm9ncmVzcyA9IDA7IC8vIDAgPSBjbG9zZWQsIDEgPSBvcGVuXG4gIHByaXZhdGUgYm9sdFJldHJhY3RQcm9ncmVzcyA9IDA7IC8vIDAgPSBsb2NrZWQsIDEgPSByZXRyYWN0ZWRcbiAgcHJpdmF0ZSBnZWFyVmVsb2NpdHkgPSAwLjIyOyAvLyByYWQvcyBiYXNlIGlkbGVcbiAgcHJpdmF0ZSBnZWFyS2lja1ZlbCA9IDA7XG4gIHByaXZhdGUgamFtVGltZUxlZnQgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkdlYXJLaWNrQm91bmQ/OiAoZGlyOiAxIHwgLTEsIHN0cmVuZ3RoPzogbnVtYmVyKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uR2VhckphbUJvdW5kPzogKGR1cmF0aW9uU2VjOiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25HZWFyQ2xlYXJKYW1Cb3VuZD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25WYXVsdFVubG9ja0JvdW5kPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblZhdWx0Q2xvc2VCb3VuZD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25WYXVsdFZpY3RvcnlCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1ZhdWx0U2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmF1bHRfY2hhbWJlcicsICdhc3NldHMvYmFja2dyb3VuZHMvdmF1bHRfY2hhbWJlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyZWFzdXJ5X2dsb3cnLCAnYXNzZXRzL2JhY2tncm91bmRzL3RyZWFzdXJ5X2dsb3cucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnZWFyX2xhcmdlJywgJ2Fzc2V0cy9zcHJpdGVzL2dlYXJfbGFyZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnZWFyX21lZGl1bScsICdhc3NldHMvc3ByaXRlcy9nZWFyX21lZGl1bS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZhdWx0X2JvbHQnLCAnYXNzZXRzL3Nwcml0ZXMvdmF1bHRfYm9sdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZhdWx0X2Rvb3JfcGFuZWwnLCAnYXNzZXRzL3Nwcml0ZXMvdmF1bHRfZG9vcl9wYW5lbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5nZWFycyA9IFtdO1xuICAgIHRoaXMuYm9sdHMgPSBbXTtcbiAgICB0aGlzLmRvb3JPcGVuUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuYm9sdFJldHJhY3RQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5nZWFyVmVsb2NpdHkgPSAwLjIyO1xuICAgIHRoaXMuZ2VhcktpY2tWZWwgPSAwO1xuICAgIHRoaXMuamFtVGltZUxlZnQgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG5cbiAgICB0aGlzLmVuc3VyZVByb2NlZHVyYWxQYXJ0aWNsZVRleHR1cmVzKCk7XG5cbiAgICAvLyAxLiBSYWRpYW50IGdvbGRlbiB0cmVhc3VyeSBiZWhpbmQgdGhlIHZhdWx0IGRvb3JzXG4gICAgdGhpcy50cmVhc3VyeUJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RyZWFzdXJ5X2dsb3cnKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIExlZnQgJiByaWdodCBoZWF2eSBzbGlkaW5nIHZhdWx0IGRvb3JzXG4gICAgdGhpcy5sZWZ0RG9vciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd2YXVsdF9kb29yX3BhbmVsJykuc2V0RGVwdGgoMikuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgdGhpcy5yaWdodERvb3IgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd2YXVsdF9kb29yX3BhbmVsJylcbiAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RmxpcFgodHJ1ZSk7XG5cbiAgICAvLyAzLiBTdGVhbXB1bmsgdmF1bHQgY2hhbWJlciBmcmFtZSAoZGFyayByZWNlc3NlZCBjZW50ZXIsIGNvcHBlciBwaXBlcyAmIGxhbnRlcm5zKVxuICAgIC8vIERyYXduIGJlaGluZCBkb29ycz8gQWN0dWFsbHkgY2hhbWJlciBpcyB0aGUgb3V0ZXIgd2FsbHM7IGxldCdzIHJlbmRlciBjaGFtYmVyIGF0IGRlcHRoIDFcbiAgICAvLyBhbmQgcGxhY2UgdGhlIHNsaWRpbmcgZG9vcnMgb3ZlciB0aGUgcmVjZXNzZWQgZG9vcndheSBvcGVuaW5nIChkZXB0aCAyKSwgd2l0aCB0cmVhc3VyeSBhdCBkZXB0aCAxLjUgY2xpcHBlZCBvciByZXZlYWxlZCFcbiAgICAvLyBFdmVuIGJldHRlcjogdHJlYXN1cnkgYXQgZGVwdGggMS4yICh2aXNpYmxlIGluIGNlbnRlciBvcGVuaW5nKSwgY2hhbWJlciBhdCBkZXB0aCAxIHdpdGggc3VidGxlIGJsZW5kLFxuICAgIC8vIE9SIGNoYW1iZXIgYXQgZGVwdGggMCwgdHJlYXN1cnkgYXQgZGVwdGggMSBzY2FsZWQgaW5zaWRlIHRoZSBkb29yd2F5IGZyYW1lLCBkb29ycyBhdCBkZXB0aCAyIVxuICAgIHRoaXMuY2hhbWJlckJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZhdWx0X2NoYW1iZXInKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnRyZWFzdXJ5Qmcuc2V0RGVwdGgoMSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5sZWZ0RG9vci5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnJpZ2h0RG9vci5zZXREZXB0aCgyKTtcblxuICAgIC8vIDQuIEludGVybG9ja2luZyBicmFzcyAmIGNvcHBlciBnZWFycyBmcmFtaW5nIHRoZSB2YXVsdCBkb29yc1xuICAgIGNvbnN0IGdlYXJTcGVjczogQXJyYXk8e1xuICAgICAga2V5OiBzdHJpbmc7XG4gICAgICBzaWRlOiAnbGVmdCcgfCAncmlnaHQnO1xuICAgICAgcmVsWDogbnVtYmVyO1xuICAgICAgcmVsWTogbnVtYmVyO1xuICAgICAgYmFzZVNjYWxlOiBudW1iZXI7XG4gICAgICBkaXI6IDEgfCAtMTtcbiAgICAgIHJhdGlvOiBudW1iZXI7XG4gICAgICBvcmlnaW5ZOiBudW1iZXI7XG4gICAgfT4gPSBbXG4gICAgICB7IGtleTogJ2dlYXJfbGFyZ2UnLCBzaWRlOiAnbGVmdCcsIHJlbFg6IC0wLjM2LCByZWxZOiAtMC4yNCwgYmFzZVNjYWxlOiAwLjQ4LCBkaXI6IDEsIHJhdGlvOiAxLjAsIG9yaWdpblk6IDAuNSB9LFxuICAgICAgeyBrZXk6ICdnZWFyX21lZGl1bScsIHNpZGU6ICdsZWZ0JywgcmVsWDogLTAuNDMsIHJlbFk6IDAuMTYsIGJhc2VTY2FsZTogMC40NCwgZGlyOiAtMSwgcmF0aW86IDEuMzUsIG9yaWdpblk6IDMxNiAvIDUxMiB9LFxuICAgICAgeyBrZXk6ICdnZWFyX21lZGl1bScsIHNpZGU6ICdsZWZ0JywgcmVsWDogLTAuMjcsIHJlbFk6IDAuMzQsIGJhc2VTY2FsZTogMC4zMCwgZGlyOiAxLCByYXRpbzogMS44LCBvcmlnaW5ZOiAzMTYgLyA1MTIgfSxcbiAgICAgIHsga2V5OiAnZ2Vhcl9sYXJnZScsIHNpZGU6ICdyaWdodCcsIHJlbFg6IDAuMzYsIHJlbFk6IC0wLjI0LCBiYXNlU2NhbGU6IDAuNDgsIGRpcjogLTEsIHJhdGlvOiAxLjAsIG9yaWdpblk6IDAuNSB9LFxuICAgICAgeyBrZXk6ICdnZWFyX21lZGl1bScsIHNpZGU6ICdyaWdodCcsIHJlbFg6IDAuNDMsIHJlbFk6IDAuMTYsIGJhc2VTY2FsZTogMC40NCwgZGlyOiAxLCByYXRpbzogMS4zNSwgb3JpZ2luWTogMzE2IC8gNTEyIH0sXG4gICAgICB7IGtleTogJ2dlYXJfbWVkaXVtJywgc2lkZTogJ3JpZ2h0JywgcmVsWDogMC4yNywgcmVsWTogMC4zNCwgYmFzZVNjYWxlOiAwLjMwLCBkaXI6IC0xLCByYXRpbzogMS44LCBvcmlnaW5ZOiAzMTYgLyA1MTIgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBzcGVjIG9mIGdlYXJTcGVjcykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsIHNwZWMua2V5KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgc3BlYy5vcmlnaW5ZKVxuICAgICAgICAuc2V0RGVwdGgoMyk7XG4gICAgICB0aGlzLmdlYXJzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNpZGU6IHNwZWMuc2lkZSxcbiAgICAgICAgcmVsWDogc3BlYy5yZWxYLFxuICAgICAgICByZWxZOiBzcGVjLnJlbFksXG4gICAgICAgIGJhc2VTY2FsZTogc3BlYy5iYXNlU2NhbGUsXG4gICAgICAgIGRpcjogc3BlYy5kaXIsXG4gICAgICAgIHJhdGlvOiBzcGVjLnJhdGlvLFxuICAgICAgICBiYXNlQW5nbGU6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA1LiBIZWF2eSBicmFzcyBsb2NraW5nIGJvbHRzICgyIGxlZnQsIDIgcmlnaHQpXG4gICAgY29uc3QgYm9sdFNwZWNzOiBBcnJheTx7IHNpZGU6ICdsZWZ0JyB8ICdyaWdodCc7IHJlbFk6IG51bWJlciB9PiA9IFtcbiAgICAgIHsgc2lkZTogJ2xlZnQnLCByZWxZOiAtMC4xNyB9LFxuICAgICAgeyBzaWRlOiAnbGVmdCcsIHJlbFk6IDAuMTcgfSxcbiAgICAgIHsgc2lkZTogJ3JpZ2h0JywgcmVsWTogLTAuMTcgfSxcbiAgICAgIHsgc2lkZTogJ3JpZ2h0JywgcmVsWTogMC4xNyB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBicyBvZiBib2x0U3BlY3MpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAndmF1bHRfYm9sdCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjU0KVxuICAgICAgICAuc2V0RGVwdGgoNCk7XG4gICAgICBpZiAoYnMuc2lkZSA9PT0gJ3JpZ2h0Jykge1xuICAgICAgICBzcHJpdGUuc2V0RmxpcFgodHJ1ZSk7XG4gICAgICB9XG4gICAgICB0aGlzLmJvbHRzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNpZGU6IGJzLnNpZGUsXG4gICAgICAgIHJlbFk6IGJzLnJlbFksXG4gICAgICAgIGJhc2VTY2FsZTogMC40MixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDYuIFBhcnRpY2xlIGVtaXR0ZXJzIChnb2xkZW4gc3RlYW0sIHJlZC9hbWJlciBqYW0gc3BhcmtzLCBhbWJpZW50IGR1c3QpXG4gICAgdGhpcy5zdGVhbUVtaXR0ZXIgPSB0aGlzLmFkZFxuICAgICAgLnBhcnRpY2xlcygwLCAwLCAnc3RlYW1fcHVmZicsIHtcbiAgICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgICAgICBsaWZlc3BhbjogeyBtaW46IDkwMCwgbWF4OiAxNzAwIH0sXG4gICAgICAgIHNwZWVkOiB7IG1pbjogNjUsIG1heDogMjEwIH0sXG4gICAgICAgIGFuZ2xlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNDUsIGVuZDogMi4xIH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjcyLCBlbmQ6IDAgfSxcbiAgICAgICAgdGludDogWzB4ZmZkZjg4LCAweGY2YzQ1MywgMHhmZmYyYzJdLFxuICAgICAgICBncmF2aXR5WTogLTU1LFxuICAgICAgICBibGVuZE1vZGU6IFBoYXNlci5CbGVuZE1vZGVzLkFERCxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICB0aGlzLnNwYXJrRW1pdHRlciA9IHRoaXMuYWRkXG4gICAgICAucGFydGljbGVzKDAsIDAsICdzcGFya19kb3QnLCB7XG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgICAgbGlmZXNwYW46IHsgbWluOiAyNjAsIG1heDogNjIwIH0sXG4gICAgICAgIHNwZWVkOiB7IG1pbjogMTMwLCBtYXg6IDM2MCB9LFxuICAgICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjksIGVuZDogMC4xIH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgICAgdGludDogWzB4ZmY0YjJiLCAweGZmOWYxYywgMHhmZmUwNjZdLFxuICAgICAgICBncmF2aXR5WTogMzIwLFxuICAgICAgICBibGVuZE1vZGU6IFBoYXNlci5CbGVuZE1vZGVzLkFERCxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICB0aGlzLmR1c3RFbWl0dGVyID0gdGhpcy5hZGRcbiAgICAgIC5wYXJ0aWNsZXMoMCwgMCwgJ3NwYXJrX2RvdCcsIHtcbiAgICAgICAgeDogeyBtaW46IDAsIG1heDogdGhpcy5zY2FsZS53aWR0aCB9LFxuICAgICAgICB5OiB7IG1pbjogMCwgbWF4OiB0aGlzLnNjYWxlLmhlaWdodCB9LFxuICAgICAgICBsaWZlc3BhbjogeyBtaW46IDM1MDAsIG1heDogNjAwMCB9LFxuICAgICAgICBzcGVlZFk6IHsgbWluOiAtMTIsIG1heDogLTQgfSxcbiAgICAgICAgc3BlZWRYOiB7IG1pbjogLTgsIG1heDogOCB9LFxuICAgICAgICBzY2FsZTogeyBzdGFydDogMC4yNSwgZW5kOiAwLjA1IH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjM1LCBlbmQ6IDAgfSxcbiAgICAgICAgdGludDogWzB4ZmZkMjdkLCAweGZmYjM0N10sXG4gICAgICAgIGZyZXF1ZW5jeTogMjQwLFxuICAgICAgICBxdWFudGl0eTogMSxcbiAgICAgICAgYmxlbmRNb2RlOiBQaGFzZXIuQmxlbmRNb2Rlcy5BREQsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gQmluZCByZXNpemUgJiBldmVudCBidXNcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMub25HZWFyS2lja0JvdW5kID0gKGRpciwgc3RyZW5ndGggPSAxKSA9PiB7XG4gICAgICB0aGlzLmdlYXJLaWNrVmVsID0gZGlyICogMi40ICogc3RyZW5ndGg7XG4gICAgfTtcbiAgICB0aGlzLm9uR2VhckphbUJvdW5kID0gKGR1cmF0aW9uU2VjKSA9PiB7XG4gICAgICB0aGlzLnRyaWdnZXJHZWFySmFtKGR1cmF0aW9uU2VjKTtcbiAgICB9O1xuICAgIHRoaXMub25HZWFyQ2xlYXJKYW1Cb3VuZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuamFtVGltZUxlZnQgPSAwO1xuICAgICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2VhcnMpIHtcbiAgICAgICAgZy5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLm9uVmF1bHRVbmxvY2tCb3VuZCA9ICgpID0+IHtcbiAgICAgIHRoaXMudHJpZ2dlclZhdWx0VW5sb2NrKCk7XG4gICAgfTtcbiAgICB0aGlzLm9uVmF1bHRDbG9zZUJvdW5kID0gKCkgPT4ge1xuICAgICAgdGhpcy50cmlnZ2VyVmF1bHRDbG9zZSgpO1xuICAgIH07XG4gICAgdGhpcy5vblZhdWx0VmljdG9yeUJvdW5kID0gKCkgPT4ge1xuICAgICAgdGhpcy50cmlnZ2VyVmF1bHRVbmxvY2sodHJ1ZSk7XG4gICAgfTtcblxuICAgIHZhdWx0QnVzLm9uKCdnZWFyOmtpY2snLCB0aGlzLm9uR2VhcktpY2tCb3VuZCk7XG4gICAgdmF1bHRCdXMub24oJ2dlYXI6amFtJywgdGhpcy5vbkdlYXJKYW1Cb3VuZCk7XG4gICAgdmF1bHRCdXMub24oJ2dlYXI6Y2xlYXJKYW0nLCB0aGlzLm9uR2VhckNsZWFySmFtQm91bmQpO1xuICAgIHZhdWx0QnVzLm9uKCd2YXVsdDp1bmxvY2snLCB0aGlzLm9uVmF1bHRVbmxvY2tCb3VuZCk7XG4gICAgdmF1bHRCdXMub24oJ3ZhdWx0OmNsb3NlJywgdGhpcy5vblZhdWx0Q2xvc2VCb3VuZCk7XG4gICAgdmF1bHRCdXMub24oJ3ZhdWx0OnZpY3RvcnknLCB0aGlzLm9uVmF1bHRWaWN0b3J5Qm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uR2VhcktpY2tCb3VuZCkgdmF1bHRCdXMub2ZmKCdnZWFyOmtpY2snLCB0aGlzLm9uR2VhcktpY2tCb3VuZCk7XG4gICAgICBpZiAodGhpcy5vbkdlYXJKYW1Cb3VuZCkgdmF1bHRCdXMub2ZmKCdnZWFyOmphbScsIHRoaXMub25HZWFySmFtQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25HZWFyQ2xlYXJKYW1Cb3VuZCkgdmF1bHRCdXMub2ZmKCdnZWFyOmNsZWFySmFtJywgdGhpcy5vbkdlYXJDbGVhckphbUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uVmF1bHRVbmxvY2tCb3VuZCkgdmF1bHRCdXMub2ZmKCd2YXVsdDp1bmxvY2snLCB0aGlzLm9uVmF1bHRVbmxvY2tCb3VuZCk7XG4gICAgICBpZiAodGhpcy5vblZhdWx0Q2xvc2VCb3VuZCkgdmF1bHRCdXMub2ZmKCd2YXVsdDpjbG9zZScsIHRoaXMub25WYXVsdENsb3NlQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25WYXVsdFZpY3RvcnlCb3VuZCkgdmF1bHRCdXMub2ZmKCd2YXVsdDp2aWN0b3J5JywgdGhpcy5vblZhdWx0VmljdG9yeUJvdW5kKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUHJvY2VkdXJhbFBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3RlYW1fcHVmZicpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3RlYW1fcHVmZicsIDY0LCA2NCk7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMzIsIDMyLCA0LCAzMiwgMzIsIDMwKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNDQsIDIxMCwgMC45NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgyNTUsIDIxNCwgMTMwLCAwLjQ1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDE5MCwgOTAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgNjQsIDY0KTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcGFya19kb3QnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3NwYXJrX2RvdCcsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAxLCAxNiwgMTYsIDE1KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTUsIDI0MCwgMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMjU1LCAxOTAsIDcwLCAwLjg1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDEwMCwgMjAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdnbG93X29yYicpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZ2xvd19vcmInLCAxMjgsIDEyOCk7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoNjQsIDY0LCA0LCA2NCwgNjQsIDYyKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMTAsIDEyMCwgMC44NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgyNTUsIDE2MCwgNjAsIDAuMjgpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTIwLCAyMCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAxMjgsIDEyOCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0ICogMC41O1xuXG4gICAgLy8gQ292ZXItc2NhbGUgY2hhbWJlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gMjA0OCwgaGVpZ2h0IC8gMTAyNCk7XG4gICAgdGhpcy5jaGFtYmVyQmcuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB0aGlzLnRyZWFzdXJ5Qmcuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFNjYWxlIGRvb3JzIHRvIGZyYW1lIHRoZSBjZW50ZXIgdmF1bHQgb3BlbmluZ1xuICAgIGNvbnN0IGRvb3JIZWlnaHQgPSBNYXRoLm1pbihoZWlnaHQgKiAwLjg2LCB3aWR0aCAqIDAuNTIpO1xuICAgIGNvbnN0IGRvb3JTY2FsZSA9IGRvb3JIZWlnaHQgLyA1MTI7XG4gICAgdGhpcy5sZWZ0RG9vci5zZXRTY2FsZShkb29yU2NhbGUpO1xuICAgIHRoaXMucmlnaHREb29yLnNldFNjYWxlKGRvb3JTY2FsZSk7XG5cbiAgICAvLyBTY2FsZSBnZWFycyByZWxhdGl2ZSB0byB2aWV3cG9ydFxuICAgIGNvbnN0IGdlYXJVbml0ID0gTWF0aC5taW4od2lkdGggLyAxMjgwLCBoZWlnaHQgLyA3MjApO1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICBnLnNwcml0ZS5zZXRTY2FsZShnLmJhc2VTY2FsZSAqIE1hdGgubWF4KDAuNTUsIGdlYXJVbml0KSk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvbHRzKSB7XG4gICAgICBiLnNwcml0ZS5zZXRTY2FsZShiLmJhc2VTY2FsZSAqIE1hdGgubWF4KDAuNSwgZ2VhclVuaXQpKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZU1lY2hhbmlzbVBvc2l0aW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNZWNoYW5pc21Qb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3Qgd2lkdGggPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGhlaWdodCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjU7XG5cbiAgICBjb25zdCBzbGlkZU9mZnNldCA9IHRoaXMuZG9vck9wZW5Qcm9ncmVzcyAqIE1hdGgubWluKHdpZHRoICogMC4zNiwgNDIwKTtcbiAgICB0aGlzLmxlZnREb29yLnNldFBvc2l0aW9uKGN4IC0gc2xpZGVPZmZzZXQsIGN5KTtcbiAgICB0aGlzLnJpZ2h0RG9vci5zZXRQb3NpdGlvbihjeCArIHNsaWRlT2Zmc2V0LCBjeSk7XG5cbiAgICBjb25zdCBkb29ySGFsZlcgPSB0aGlzLmxlZnREb29yLmRpc3BsYXlXaWR0aCAqIDAuNzI7XG4gICAgY29uc3QgYm9sdFB1bGwgPSB0aGlzLmJvbHRSZXRyYWN0UHJvZ3Jlc3MgKiBNYXRoLm1pbih3aWR0aCAqIDAuMTMsIDEzMCk7XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2x0cykge1xuICAgICAgY29uc3Qgc2lnbiA9IGIuc2lkZSA9PT0gJ2xlZnQnID8gLTEgOiAxO1xuICAgICAgY29uc3QgYmFzZVggPSBjeCArIHNpZ24gKiAoZG9vckhhbGZXICogMC43OCArIHNsaWRlT2Zmc2V0ICogMC44NSk7XG4gICAgICBiLnNwcml0ZS5zZXRQb3NpdGlvbihiYXNlWCArIHNpZ24gKiBib2x0UHVsbCwgY3kgKyBiLnJlbFkgKiBoZWlnaHQpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICBjb25zdCBzaWduID0gZy5zaWRlID09PSAnbGVmdCcgPyAtMSA6IDE7XG4gICAgICBnLnNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgY3ggKyBnLnJlbFggKiB3aWR0aCArIHNpZ24gKiBzbGlkZU9mZnNldCAqIDAuNTUsXG4gICAgICAgIGN5ICsgZy5yZWxZICogaGVpZ2h0XG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdlYXJKYW0oZHVyYXRpb25TZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuamFtVGltZUxlZnQgPSBkdXJhdGlvblNlYztcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyODAsIDAuMDA2NSk7XG5cbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5nZWFycykge1xuICAgICAgZy5zcHJpdGUuc2V0VGludCgweGZmNmI0YSk7XG4gICAgICB0aGlzLnNwYXJrRW1pdHRlcj8uZW1pdFBhcnRpY2xlQXQoZy5zcHJpdGUueCwgZy5zcHJpdGUueSwgMTIpO1xuICAgIH1cbiAgICAvLyBBZGRpdGlvbmFsIHNwYXJrIGJ1cnN0cyBuZWFyIGNlbnRlciB2YXVsdCBzZWFtc1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41O1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyPy5lbWl0UGFydGljbGVBdChjeCAtIDEyMCwgY3ksIDE0KTtcbiAgICB0aGlzLnNwYXJrRW1pdHRlcj8uZW1pdFBhcnRpY2xlQXQoY3ggKyAxMjAsIGN5LCAxNCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJWYXVsdFVubG9jayhrZWVwT3BlbiA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5qYW1UaW1lTGVmdCA9IDA7XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2VhcnMpIHtcbiAgICAgIGcuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgIH1cbiAgICB0aGlzLmdlYXJLaWNrVmVsID0gNS44O1xuXG4gICAgLy8gMS4gUmV0cmFjdCBib2x0cyBpbW1lZGlhdGVseVxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcyxcbiAgICAgIGJvbHRSZXRyYWN0UHJvZ3Jlc3M6IDEsXG4gICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZUluJyxcbiAgICAgIG9uVXBkYXRlOiAoKSA9PiB0aGlzLnVwZGF0ZU1lY2hhbmlzbVBvc2l0aW9ucygpLFxuICAgIH0pO1xuXG4gICAgLy8gMi4gQnVyc3Qgd2FybSBnb2xkZW4gc3RlYW0gJiBzbGlkZSBkb29ycyB3aWRlIG9wZW5cbiAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNTtcbiAgICB0aGlzLnN0ZWFtRW1pdHRlcj8uZW1pdFBhcnRpY2xlQXQoY3gsIGN5LCAyNCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE0MCwgKCkgPT4ge1xuICAgICAgdGhpcy5zdGVhbUVtaXR0ZXI/LmVtaXRQYXJ0aWNsZUF0KGN4LCBjeSwgMzgpO1xuICAgICAgdGhpcy5zdGVhbUVtaXR0ZXI/LmVtaXRQYXJ0aWNsZUF0KGN4IC0gMTYwLCBjeSAtIDcwLCAyMik7XG4gICAgICB0aGlzLnN0ZWFtRW1pdHRlcj8uZW1pdFBhcnRpY2xlQXQoY3ggKyAxNjAsIGN5ICsgNzAsIDIyKTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcyxcbiAgICAgICAgZG9vck9wZW5Qcm9ncmVzczogMSxcbiAgICAgICAgZHVyYXRpb246IDU4MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICAgIG9uVXBkYXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy51cGRhdGVNZWNoYW5pc21Qb3NpdGlvbnMoKTtcbiAgICAgICAgICB0aGlzLnRyZWFzdXJ5Qmcuc2V0QWxwaGEoTWF0aC5taW4oMSwgdGhpcy5kb29yT3BlblByb2dyZXNzICogMS4yNSkpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBpZiAoa2VlcE9wZW4pIHtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg1NTAsICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGVhbUVtaXR0ZXI/LmVtaXRQYXJ0aWNsZUF0KGN4LCBjeSAtIDQwLCAyOCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJWYXVsdENsb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuamFtVGltZUxlZnQgPSAwO1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICBnLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICB9XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLFxuICAgICAgZG9vck9wZW5Qcm9ncmVzczogMCxcbiAgICAgIGJvbHRSZXRyYWN0UHJvZ3Jlc3M6IDAsXG4gICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy51cGRhdGVNZWNoYW5pc21Qb3NpdGlvbnMoKTtcbiAgICAgICAgdGhpcy50cmVhc3VyeUJnLnNldEFscGhhKE1hdGgubWluKDEsIHRoaXMuZG9vck9wZW5Qcm9ncmVzcyAqIDEuMTUpKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuamFtVGltZUxlZnQgPiAwKSB7XG4gICAgICB0aGlzLmphbVRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5qYW1UaW1lTGVmdCAtIGR0KTtcbiAgICAgIC8vIFNodWRkZXIgZ2VhcnMgYmFjayBhbmQgZm9ydGggd2hpbGUgamFtbWVkXG4gICAgICBjb25zdCBzaHVkZGVyID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNTIpICogMC4wNDUgKiBNYXRoLm1pbigxLCB0aGlzLmphbVRpbWVMZWZ0KTtcbiAgICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICAgIGcuc3ByaXRlLnJvdGF0aW9uID0gZy5iYXNlQW5nbGUgKyBzaHVkZGVyICogZy5kaXI7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5qYW1UaW1lTGVmdCA9PT0gMCkge1xuICAgICAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5nZWFycykge1xuICAgICAgICAgIGcuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRGVjYXkgZ2VhciBraWNrIHZlbG9jaXR5IHNtb290aGx5XG4gICAgdGhpcy5nZWFyS2lja1ZlbCAqPSBNYXRoLmV4cCgtMy40ICogZHQpO1xuICAgIGNvbnN0IG9tZWdhID0gdGhpcy5nZWFyVmVsb2NpdHkgKyB0aGlzLmdlYXJLaWNrVmVsO1xuXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2VhcnMpIHtcbiAgICAgIGcuYmFzZUFuZ2xlICs9IG9tZWdhICogZy5kaXIgKiBnLnJhdGlvICogZHQ7XG4gICAgICBnLnNwcml0ZS5yb3RhdGlvbiA9IGcuYmFzZUFuZ2xlO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQXJlYUdyaWRBbmFseXNpcywgRmFjdG9yQW5hbHlzaXMsIFF1YWRyYXRpY0xldmVsIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2NkKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHggPSBNYXRoLmFicyhNYXRoLnJvdW5kKGEpKTtcbiAgbGV0IHkgPSBNYXRoLmFicyhNYXRoLnJvdW5kKGIpKTtcbiAgd2hpbGUgKHkgIT09IDApIHtcbiAgICBjb25zdCB0ID0geTtcbiAgICB5ID0geCAlIHk7XG4gICAgeCA9IHQ7XG4gIH1cbiAgcmV0dXJuIHggPT09IDAgPyAxIDogeDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdjZDMoYTogbnVtYmVyLCBiOiBudW1iZXIsIGM6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBnY2QoZ2NkKGEsIGIpLCBjKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFNpZ25lZFRlcm0odmFsdWU6IG51bWJlciwgdmFyaWFibGUgPSAnJywgaXNGaXJzdCA9IGZhbHNlKTogc3RyaW5nIHtcbiAgaWYgKHZhbHVlID09PSAwKSB7XG4gICAgcmV0dXJuIGlzRmlyc3QgPyAnMCcgOiAnKyAwJztcbiAgfVxuICBjb25zdCBhYnNWYWwgPSBNYXRoLmFicyh2YWx1ZSk7XG4gIGNvbnN0IG1hZyA9IHZhcmlhYmxlID8gKGFic1ZhbCA9PT0gMSA/IHZhcmlhYmxlIDogYCR7YWJzVmFsfSR7dmFyaWFibGV9YCkgOiBgJHthYnNWYWx9YDtcbiAgaWYgKGlzRmlyc3QpIHtcbiAgICByZXR1cm4gdmFsdWUgPCAwID8gYFx1MjIxMiR7bWFnfWAgOiBtYWc7XG4gIH1cbiAgcmV0dXJuIHZhbHVlIDwgMCA/IGBcdTIyMTIgJHttYWd9YCA6IGArICR7bWFnfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRDb21wYWN0VGVybSh2YWx1ZTogbnVtYmVyLCB2YXJpYWJsZSA9ICcnKTogc3RyaW5nIHtcbiAgaWYgKHZhbHVlID09PSAwKSByZXR1cm4gJzAnO1xuICBjb25zdCBhYnNWYWwgPSBNYXRoLmFicyh2YWx1ZSk7XG4gIGNvbnN0IG1hZyA9IHZhcmlhYmxlID8gKGFic1ZhbCA9PT0gMSA/IHZhcmlhYmxlIDogYCR7YWJzVmFsfSR7dmFyaWFibGV9YCkgOiBgJHthYnNWYWx9YDtcbiAgcmV0dXJuIHZhbHVlIDwgMCA/IGBcdTIyMTIke21hZ31gIDogbWFnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0SGVhZGVyQ29uc3QodmFsdWU6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICh2YWx1ZSA9PT0gMCkgcmV0dXJuICcrIDAnO1xuICByZXR1cm4gdmFsdWUgPCAwID8gYFx1MjIxMiAke01hdGguYWJzKHZhbHVlKX1gIDogYCsgJHt2YWx1ZX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0UG9seW5vbWlhbChhOiBudW1iZXIsIGI6IG51bWJlciwgYzogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgcGFydHM6IHN0cmluZ1tdID0gW107XG4gIGlmIChhICE9PSAwKSB7XG4gICAgcGFydHMucHVzaChmb3JtYXRTaWduZWRUZXJtKGEsICd4XHUwMEIyJywgdHJ1ZSkpO1xuICB9XG4gIGlmIChiICE9PSAwKSB7XG4gICAgcGFydHMucHVzaChmb3JtYXRTaWduZWRUZXJtKGIsICd4JywgcGFydHMubGVuZ3RoID09PSAwKSk7XG4gIH1cbiAgaWYgKGMgIT09IDAgfHwgcGFydHMubGVuZ3RoID09PSAwKSB7XG4gICAgcGFydHMucHVzaChmb3JtYXRTaWduZWRUZXJtKGMsICcnLCBwYXJ0cy5sZW5ndGggPT09IDApKTtcbiAgfVxuICByZXR1cm4gcGFydHMuam9pbignICcpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0Qmlub21pYWwoY29lZmZYOiBudW1iZXIsIGNvbnN0YW50OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCB4UGFydCA9IGNvZWZmWCA9PT0gMSA/ICd4JyA6IGNvZWZmWCA9PT0gLTEgPyAnXHUyMjEyeCcgOiBgJHtjb2VmZlh9eGA7XG4gIGlmIChjb25zdGFudCA9PT0gMCkgcmV0dXJuIGAoJHt4UGFydH0pYDtcbiAgY29uc3QgY1BhcnQgPSBjb25zdGFudCA8IDAgPyBgXHUyMjEyICR7TWF0aC5hYnMoY29uc3RhbnQpfWAgOiBgKyAke2NvbnN0YW50fWA7XG4gIHJldHVybiBgKCR7eFBhcnR9ICR7Y1BhcnR9KWA7XG59XG5cbmV4cG9ydCBjb25zdCBDVVJBVEVEX0xFVkVMUzogUXVhZHJhdGljTGV2ZWxbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnVmF1bHQgSSBcdTAwQjcgQnJhc3MgUHJpbWVyJyxcbiAgICBzdWJ0aXRsZTogJ3hcdTAwQjIgKyBieCArIGMgIFx1MjAyMiAgKy8rIFNpZ25zJyxcbiAgICBBOiAxLFxuICAgIEI6IDcsXG4gICAgQzogMTIsXG4gICAgaGludDogJ0ZpbmQgdHdvIHBvc2l0aXZlIGludGVnZXJzIHRoYXQgbXVsdGlwbHkgdG8gMTIgYW5kIGFkZCB0byA3LicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ1ZhdWx0IElJIFx1MDBCNyBUd2luIE5lZ2F0aXZlcycsXG4gICAgc3VidGl0bGU6ICd4XHUwMEIyICsgYnggKyBjICBcdTIwMjIgIFx1MjIxMi9cdTIyMTIgU2lnbnMnLFxuICAgIEE6IDEsXG4gICAgQjogLTgsXG4gICAgQzogMTUsXG4gICAgaGludDogJ0EgcG9zaXRpdmUgcHJvZHVjdCAoKzE1KSB3aXRoIGEgbmVnYXRpdmUgc3VtIChcdTIyMTI4KSBtZWFucyBib3RoIHNpZ25zIGFyZSBuZWdhdGl2ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdWYXVsdCBJSUkgXHUwMEI3IENyb3NzZWQgUG9sYXJpdHknLFxuICAgIHN1YnRpdGxlOiAneFx1MDBCMiArIGJ4ICsgYyAgXHUyMDIyICArL1x1MjIxMiBTaWducycsXG4gICAgQTogMSxcbiAgICBCOiAyLFxuICAgIEM6IC0xNSxcbiAgICBoaW50OiAnQSBuZWdhdGl2ZSBwcm9kdWN0IChcdTIyMTIxNSkgbmVlZHMgb25lICsgYW5kIG9uZSBcdTIyMTIgZmFjdG9yOyB0aGUgbGFyZ2VyIGZhY3RvciBpcyBwb3NpdGl2ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdWYXVsdCBJViBcdTAwQjcgQ291bnRlcndlaWdodCcsXG4gICAgc3VidGl0bGU6ICd4XHUwMEIyICsgYnggKyBjICBcdTIwMjIgICsvXHUyMjEyIFNpZ25zJyxcbiAgICBBOiAxLFxuICAgIEI6IC0zLFxuICAgIEM6IC0xOCxcbiAgICBoaW50OiAnTXVsdGlwbHkgdG8gXHUyMjEyMTggYW5kIGFkZCB0byBcdTIyMTIzLiBNYWtlIHRoZSBsYXJnZXItbWFnbml0dWRlIGZhY3RvciBuZWdhdGl2ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdWYXVsdCBWIFx1MDBCNyBHZWFyZWQgTGVhZGluZyBUZXJtJyxcbiAgICBzdWJ0aXRsZTogJ2F4XHUwMEIyICsgYnggKyBjICBcdTIwMjIgIGEgPiAxJyxcbiAgICBBOiAyLFxuICAgIEI6IDcsXG4gICAgQzogMyxcbiAgICBoaW50OiAnVGFyZ2V0IHByb2R1Y3QgaXMgYVx1MDBCN2MgPSAyXHUwMEI3MyA9IDYgYW5kIHRhcmdldCBzdW0gaXMgYiA9IDcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHRpdGxlOiAnVmF1bHQgVkkgXHUwMEI3IFNwbGl0IFRlbnNpb24nLFxuICAgIHN1YnRpdGxlOiAnYXhcdTAwQjIgKyBieCArIGMgIFx1MjAyMiAgYSA+IDEsICsvXHUyMjEyJyxcbiAgICBBOiAzLFxuICAgIEI6IC03LFxuICAgIEM6IC02LFxuICAgIGhpbnQ6ICdUYXJnZXQgcHJvZHVjdCBpcyBhXHUwMEI3YyA9IDNcdTAwQjcoXHUyMjEyNikgPSBcdTIyMTIxOCBhbmQgdGFyZ2V0IHN1bSBpcyBiID0gXHUyMjEyNy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgdGl0bGU6ICdWYXVsdCBWSUkgXHUwMEI3IENvbW1vbiBGYWN0b3IgTG9jaycsXG4gICAgc3VidGl0bGU6ICdQdWxsIE91dCBHQ0YgRmlyc3QgIFx1MjAyMiAgZyh4XHUwMEIyICsgYnggKyBjKScsXG4gICAgQTogMixcbiAgICBCOiAxMCxcbiAgICBDOiAxMixcbiAgICBoaW50OiAnQWxsIHRocmVlIHRlcm1zIHNoYXJlIGEgR0NGIG9mIDIhIFB1bGwgdGhlIEdDRiBsZXZlciB0byAyIGZpcnN0LCB0aGVuIGZhY3RvciB4XHUwMEIyICsgNXggKyA2LicsXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICB0aXRsZTogJ1ZhdWx0IFZJSUkgXHUwMEI3IE1hc3RlciBDbG9ja3dvcmsnLFxuICAgIHN1YnRpdGxlOiAnUHVsbCBPdXQgR0NGIEZpcnN0ICBcdTIwMjIgIGcoYXhcdTAwQjIgKyBieCArIGMpJyxcbiAgICBBOiA2LFxuICAgIEI6IDE1LFxuICAgIEM6IC05LFxuICAgIGhpbnQ6ICdQdWxsIG91dCB0aGUgR0NGIG9mIDMgZmlyc3QgdG8gZ2V0IDMoMnhcdTAwQjIgKyA1eCBcdTIyMTIgMyksIHRoZW4gbWF0Y2ggcHJvZHVjdCBhXHUwMEI3YyA9IFx1MjIxMjYgYW5kIHN1bSBiID0gNS4nLFxuICB9LFxuXTtcblxuLyoqIERldGVybWluaXN0aWMgcHJvY2VkdXJhbCBnZW5lcmF0b3IgZm9yIEVuZGxlc3MgTWFzdGVyIFZhdWx0cyBhZnRlciBWYXVsdCBWSUlJICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVQcm9jZWR1cmFsTGV2ZWwodmF1bHRJbmRleDogbnVtYmVyKTogUXVhZHJhdGljTGV2ZWwge1xuICBsZXQgc2VlZCA9ICh2YXVsdEluZGV4ICogMjY1NDQzNTc2MSkgPj4+IDA7XG4gIGNvbnN0IHJhbmQgPSAoKTogbnVtYmVyID0+IHtcbiAgICBzZWVkID0gKDE2NjQ1MjUgKiBzZWVkICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHNlZWQgLyA0Mjk0OTY3Mjk2O1xuICB9O1xuICBjb25zdCBwaWNrID0gPFQ+KGFycjogVFtdKTogVCA9PiBhcnJbTWF0aC5mbG9vcihyYW5kKCkgKiBhcnIubGVuZ3RoKV07XG5cbiAgY29uc3QgdXNlR2NmID0gdmF1bHRJbmRleCAlIDIgPT09IDA7XG4gIGNvbnN0IGcgPSB1c2VHY2YgPyBwaWNrKFsyLCAzLCA0XSkgOiAxO1xuICBjb25zdCBwID0gcGljayhbMSwgMiwgM10pO1xuICBjb25zdCByID0gcCA9PT0gMSA/IHBpY2soWzEsIDJdKSA6IDE7XG4gIGNvbnN0IHNpZ25zID0gcGljayhbXG4gICAgWzEsIDFdLFxuICAgIFstMSwgLTFdLFxuICAgIFsxLCAtMV0sXG4gICAgWy0xLCAxXSxcbiAgXSk7XG4gIGNvbnN0IHFNYWcgPSBwaWNrKFsxLCAyLCAzLCA0LCA1XSk7XG4gIGNvbnN0IHNNYWcgPSBwaWNrKFsxLCAyLCAzLCA0LCA1LCA2XSk7XG4gIGxldCBxID0gc2lnbnNbMF0gKiBxTWFnO1xuICBsZXQgcyA9IHNpZ25zWzFdICogc01hZztcblxuICAvLyBFbnN1cmUgKHB4ICsgcSkgYW5kIChyeCArIHMpIGRvbid0IGludHJvZHVjZSBhbiBhY2NpZGVudGFsIGV4dHJhIGNvbW1vbiBmYWN0b3JcbiAgaWYgKGdjZChwLCBxKSA+IDEpIHEgPSBzaWduc1swXSAqIDE7XG4gIGlmIChnY2QociwgcykgPiAxKSBzID0gc2lnbnNbMV0gKiAxO1xuXG4gIGNvbnN0IGEgPSBwICogcjtcbiAgY29uc3QgYiA9IHAgKiBzICsgciAqIHE7XG4gIGNvbnN0IGMgPSBxICogcztcblxuICBjb25zdCBBID0gZyAqIGE7XG4gIGNvbnN0IEIgPSBnICogYjtcbiAgY29uc3QgQyA9IGcgKiBjO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IHZhdWx0SW5kZXggKyAxLFxuICAgIHRpdGxlOiBgVmF1bHQgJHt2YXVsdEluZGV4ICsgMX0gXHUwMEI3IEVuZGxlc3MgTWFzdGVyYCxcbiAgICBzdWJ0aXRsZTogZyA+IDEgPyBgR0NGICsgJHthID4gMSA/ICdheFx1MDBCMiArIGJ4ICsgYycgOiAneFx1MDBCMiArIGJ4ICsgYyd9YCA6IGAke2EgPiAxID8gJ2F4XHUwMEIyICsgYnggKyBjJyA6ICd4XHUwMEIyICsgYnggKyBjJ31gLFxuICAgIEEsXG4gICAgQixcbiAgICBDLFxuICAgIGhpbnQ6XG4gICAgICBnID4gMVxuICAgICAgICA/IGBQdWxsIG91dCB0aGUgbGVhZGluZyBHQ0Ygb2YgJHtnfSBmaXJzdCwgdGhlbiBtYXRjaCBhXHUwMEI3YyA9ICR7YSAqIGN9IGFuZCBiID0gJHtifS5gXG4gICAgICAgIDogYEZpbmQgdHdvIGZhY3RvcnMgd2hvc2UgcHJvZHVjdCBpcyBhXHUwMEI3YyA9ICR7YSAqIGN9IGFuZCBzdW0gaXMgYiA9ICR7Yn0uYCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExldmVsKGxldmVsSW5kZXg6IG51bWJlcik6IFF1YWRyYXRpY0xldmVsIHtcbiAgaWYgKGxldmVsSW5kZXggPCBDVVJBVEVEX0xFVkVMUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gQ1VSQVRFRF9MRVZFTFNbbGV2ZWxJbmRleF07XG4gIH1cbiAgcmV0dXJuIGdlbmVyYXRlUHJvY2VkdXJhbExldmVsKGxldmVsSW5kZXgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYW5hbHl6ZVZhdWx0KFxuICBsZXZlbDogUXVhZHJhdGljTGV2ZWwsXG4gIGdjZjogbnVtYmVyLFxuICBmMTogbnVtYmVyLFxuICBmMjogbnVtYmVyXG4pOiBGYWN0b3JBbmFseXNpcyB7XG4gIGNvbnN0IHRydWVHY2YgPSBnY2QzKGxldmVsLkEsIGxldmVsLkIsIGxldmVsLkMpO1xuICBjb25zdCBzYWZlR2NmID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChnY2YpKTtcbiAgY29uc3QgZ2NmRGl2aWRlc0FsbCA9XG4gICAgbGV2ZWwuQSAlIHNhZmVHY2YgPT09IDAgJiYgbGV2ZWwuQiAlIHNhZmVHY2YgPT09IDAgJiYgbGV2ZWwuQyAlIHNhZmVHY2YgPT09IDA7XG4gIGNvbnN0IGdjZkNvbXBsZXRlID0gc2FmZUdjZiA9PT0gdHJ1ZUdjZjtcblxuICBjb25zdCByZWR1Y2VkQSA9IGdjZkRpdmlkZXNBbGwgPyBsZXZlbC5BIC8gc2FmZUdjZiA6IGxldmVsLkE7XG4gIGNvbnN0IHJlZHVjZWRCID0gZ2NmRGl2aWRlc0FsbCA/IGxldmVsLkIgLyBzYWZlR2NmIDogbGV2ZWwuQjtcbiAgY29uc3QgcmVkdWNlZEMgPSBnY2ZEaXZpZGVzQWxsID8gbGV2ZWwuQyAvIHNhZmVHY2YgOiBsZXZlbC5DO1xuXG4gIGNvbnN0IHRhcmdldFByb2R1Y3QgPSByZWR1Y2VkQSAqIHJlZHVjZWRDO1xuICBjb25zdCB0YXJnZXRTdW0gPSByZWR1Y2VkQjtcbiAgY29uc3QgY3VycmVudFByb2R1Y3QgPSBmMSAqIGYyO1xuICBjb25zdCBjdXJyZW50U3VtID0gZjEgKyBmMjtcblxuICBjb25zdCBwcm9kdWN0TWF0Y2hlcyA9IGN1cnJlbnRQcm9kdWN0ID09PSB0YXJnZXRQcm9kdWN0O1xuICBjb25zdCBzdW1NYXRjaGVzID0gY3VycmVudFN1bSA9PT0gdGFyZ2V0U3VtO1xuICBjb25zdCBpc0NvbXBsZXRlU29sdXRpb24gPSBnY2ZDb21wbGV0ZSAmJiBwcm9kdWN0TWF0Y2hlcyAmJiBzdW1NYXRjaGVzO1xuXG4gIC8vIEJ1aWxkIDJ4MiBBcmVhLUdyaWQgKEJveCBNZXRob2QpXG4gIC8vIEZvciByZWR1Y2VkIGF4XjIgKyBieCArIGMgYW5kIGRpYWxlZCBmYWN0b3JzIGYxLCBmMjpcbiAgLy8gVG9wLWxlZnQgaXMgYSp4XjIsIHRvcC1yaWdodCBpcyBmMSp4LCBib3R0b20tbGVmdCBpcyBmMip4LCBib3R0b20tcmlnaHQgaXMgKGYxKmYyKS9hXG4gIGNvbnN0IHAgPSBmMSA9PT0gMCA/IHJlZHVjZWRBIDogZ2NkKHJlZHVjZWRBLCBNYXRoLmFicyhmMSkpO1xuICBjb25zdCByID0gcmVkdWNlZEEgLyBwO1xuICBjb25zdCBxVmFsID0gZjEgLyBwOyAvLyBhbHdheXMgaW50ZWdlciBzaW5jZSBwID0gZ2NkKHJlZHVjZWRBLCB8ZjF8KVxuICBjb25zdCBzRXhhY3QgPSBmMiAlIHIgPT09IDA7XG4gIGNvbnN0IHNWYWwgPSBmMiAvIHI7XG5cbiAgY29uc3QgYnJFeGFjdCA9IGN1cnJlbnRQcm9kdWN0ICUgcmVkdWNlZEEgPT09IDA7XG4gIGNvbnN0IGJyTnVtID0gY3VycmVudFByb2R1Y3QgLyByZWR1Y2VkQTtcbiAgY29uc3QgYnJUZXh0ID0gYnJFeGFjdCA/IGZvcm1hdENvbXBhY3RUZXJtKGJyTnVtKSA6IGAke2N1cnJlbnRQcm9kdWN0fS8ke3JlZHVjZWRBfWA7XG5cbiAgY29uc3QgdG9wSGVhZGVyczogW3N0cmluZywgc3RyaW5nXSA9IFtcbiAgICBmb3JtYXRDb21wYWN0VGVybShyLCAneCcpLFxuICAgIGZvcm1hdEhlYWRlckNvbnN0KHFWYWwpLFxuICBdO1xuICBjb25zdCBsZWZ0SGVhZGVyczogW3N0cmluZywgc3RyaW5nXSA9IFtcbiAgICBmb3JtYXRDb21wYWN0VGVybShwLCAneCcpLFxuICAgIHNFeGFjdCA/IGZvcm1hdEhlYWRlckNvbnN0KHNWYWwpIDogYCR7ZjIgPCAwID8gJ1x1MjIxMicgOiAnKyd9ICR7TWF0aC5hYnMoZjIpfS8ke3J9YCxcbiAgXTtcblxuICBjb25zdCB0bE9rID0gdHJ1ZTtcbiAgY29uc3QgYnJPayA9IGJyRXhhY3QgJiYgYnJOdW0gPT09IHJlZHVjZWRDO1xuICBjb25zdCBsaW5lYXJPayA9IGN1cnJlbnRTdW0gPT09IHJlZHVjZWRCO1xuICBjb25zdCB0ck9rID0gcHJvZHVjdE1hdGNoZXMgJiYgbGluZWFyT2s7XG4gIGNvbnN0IGJsT2sgPSBwcm9kdWN0TWF0Y2hlcyAmJiBsaW5lYXJPaztcbiAgY29uc3QgZ3JpZE1hdGNoZXNSZWR1Y2VkID0gYnJPayAmJiBsaW5lYXJPaztcblxuICBjb25zdCBzdW1UZXh0ID0gYnJFeGFjdFxuICAgID8gZm9ybWF0UG9seW5vbWlhbChyZWR1Y2VkQSwgY3VycmVudFN1bSwgYnJOdW0pXG4gICAgOiBgJHtmb3JtYXRTaWduZWRUZXJtKHJlZHVjZWRBLCAneFx1MDBCMicsIHRydWUpfSAke2Zvcm1hdFNpZ25lZFRlcm0oY3VycmVudFN1bSwgJ3gnLCBmYWxzZSl9ICR7YnJOdW0gPCAwID8gJ1x1MjIxMicgOiAnKyd9ICR7TWF0aC5hYnMoY3VycmVudFByb2R1Y3QpfS8ke3JlZHVjZWRBfWA7XG5cbiAgY29uc3QgZ2NmUHJlZml4ID0gc2FmZUdjZiA+IDEgJiYgZ2NmRGl2aWRlc0FsbCA/IGAke3NhZmVHY2Z9YCA6ICcnO1xuICBsZXQgZmFjdG9yZWREaXNwbGF5OiBzdHJpbmc7XG4gIGlmIChzRXhhY3QpIHtcbiAgICBmYWN0b3JlZERpc3BsYXkgPSBgJHtnY2ZQcmVmaXh9JHtmb3JtYXRCaW5vbWlhbChwLCBzVmFsKX0ke2Zvcm1hdEJpbm9taWFsKHIsIHFWYWwpfWA7XG4gIH0gZWxzZSB7XG4gICAgZmFjdG9yZWREaXNwbGF5ID0gYCR7Z2NmUHJlZml4fSgke2Zvcm1hdENvbXBhY3RUZXJtKHAsICd4Jyl9ICR7bGVmdEhlYWRlcnNbMV19KSgke2Zvcm1hdENvbXBhY3RUZXJtKHIsICd4Jyl9ICR7dG9wSGVhZGVyc1sxXX0pYDtcbiAgfVxuXG4gIGNvbnN0IGFyZWFHcmlkOiBBcmVhR3JpZEFuYWx5c2lzID0ge1xuICAgIHRvcEhlYWRlcnMsXG4gICAgbGVmdEhlYWRlcnMsXG4gICAgdGw6IGZvcm1hdENvbXBhY3RUZXJtKHJlZHVjZWRBLCAneFx1MDBCMicpLFxuICAgIHRyOiBmb3JtYXRDb21wYWN0VGVybShmMSwgJ3gnKSxcbiAgICBibDogZm9ybWF0Q29tcGFjdFRlcm0oZjIsICd4JyksXG4gICAgYnI6IGJyVGV4dCxcbiAgICB0bE9rLFxuICAgIHRyT2ssXG4gICAgYmxPayxcbiAgICBick9rLFxuICAgIHN1bVRleHQsXG4gICAgZ3JpZE1hdGNoZXNSZWR1Y2VkLFxuICAgIGZhY3RvcmVkRGlzcGxheSxcbiAgfTtcblxuICByZXR1cm4ge1xuICAgIHRydWVHY2YsXG4gICAgZ2NmRGl2aWRlc0FsbCxcbiAgICBnY2ZDb21wbGV0ZSxcbiAgICByZWR1Y2VkQSxcbiAgICByZWR1Y2VkQixcbiAgICByZWR1Y2VkQyxcbiAgICB0YXJnZXRQcm9kdWN0LFxuICAgIHRhcmdldFN1bSxcbiAgICBjdXJyZW50UHJvZHVjdCxcbiAgICBjdXJyZW50U3VtLFxuICAgIHByb2R1Y3RNYXRjaGVzLFxuICAgIHN1bU1hdGNoZXMsXG4gICAgaXNDb21wbGV0ZVNvbHV0aW9uLFxuICAgIGFyZWFHcmlkLFxuICB9O1xufVxuIiwgImltcG9ydCB7XG4gIGFuYWx5emVWYXVsdCxcbiAgQ1VSQVRFRF9MRVZFTFMsXG4gIGZvcm1hdFBvbHlub21pYWwsXG4gIGdldExldmVsLFxufSBmcm9tICcuLi9tYXRoL3F1YWRyYXRpY3MnO1xuaW1wb3J0IHR5cGUgeyBGYWN0b3JBbmFseXNpcywgR2FtZVN0YXRlU25hcHNob3QsIFF1YWRyYXRpY0xldmVsLCBTY3JlZW5TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IHZhdWx0QnVzIH0gZnJvbSAnLi4vZXZlbnRzJztcblxuY29uc3QgTUFYX0dDRiA9IDk7XG5jb25zdCBNQVhfRkFDVE9SX01BRyA9IDI0O1xuY29uc3QgSkFNX0RVUkFUSU9OX1NFQyA9IDMuMDtcblxuZXhwb3J0IGludGVyZmFjZSBWYXVsdENvbnRyb2xsZXJDYWxsYmFja3Mge1xuICBvbkF1ZGlvVW5sb2NrOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIGlzTXV0ZWQ6ICgpID0+IGJvb2xlYW47XG4gIG9uU2F2ZVByb2dyZXNzOiAoc2NvcmU6IG51bWJlciwgdmF1bHRzQ3JhY2tlZDogbnVtYmVyLCBzdHJlYWs6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFZhdWx0VUkge1xuICBwcml2YXRlIHJlYWRvbmx5IHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbGxiYWNrczogVmF1bHRDb250cm9sbGVyQ2FsbGJhY2tzO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBnY2YgPSAxO1xuICBwcml2YXRlIGYxU2lnbjogMSB8IC0xID0gMTtcbiAgcHJpdmF0ZSBmMU1hZyA9IDE7XG4gIHByaXZhdGUgZjJTaWduOiAxIHwgLTEgPSAxO1xuICBwcml2YXRlIGYyTWFnID0gMTtcbiAgcHJpdmF0ZSBqYW1UaW1lciA9IDA7XG4gIHByaXZhdGUgdW5sb2NrVGltZXIgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHZhdWx0c0NyYWNrZWQgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBqYW1zID0gMDtcbiAgcHJpdmF0ZSBoaW50VmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIGZlZWRiYWNrTXNnID0gJyc7XG4gIHByaXZhdGUgZmVlZGJhY2tLaW5kOiAnbmV1dHJhbCcgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnID0gJ25ldXRyYWwnO1xuICBwcml2YXRlIGFjdGl2ZUNvbnRyb2w6ICdnY2YnIHwgJ3QxJyB8ICd0MicgPSAndDEnO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgZW5kbGVzc01vZGUgPSBmYWxzZTtcblxuICAvLyBDYWNoZWQgRE9NIG5vZGVzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uc29sZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdW5sb2NrQmFubmVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFZhdWx0VGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVha1RleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaGludEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcGxhcXVlVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGFxdWVTdWJ0aXRsZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBsYXF1ZVBvbHkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGFxdWVSZWR1Y2VkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGludFN0cmlwITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnY2ZWYWx1ZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2NmU3RhdHVzRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnY2ZDYXJkRWwhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHByb2RHYXVnZVZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb2RHYXVnZVRhcmdldCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb2RMZWQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1HYXVnZVZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bUdhdWdlVGFyZ2V0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtTGVkITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0MUNhcmRFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHQyQ2FyZEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdDFTaWduQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdDJTaWduQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdDFOdW1FbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHQyTnVtRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0MVByZXZFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHQxTmV4dEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdDJQcmV2RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0Mk5leHRFbCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZmFjdG9yZWRQcmV2aWV3RWwhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGdyaWRUb3AxITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ3JpZFRvcDIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBncmlkTGVmdDEhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBncmlkTGVmdDIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBncmlkQ2VsbFRMITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ3JpZENlbGxUUiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdyaWRDZWxsQkwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBncmlkQ2VsbEJSITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ3JpZFN1bUVsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2ZXJpZnlCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB2ZXJpZnlMYWJlbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgamFtQmFyRmlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrRWwhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHVubG9ja0VxdWF0aW9uRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1bmxvY2tCb251c0VsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5U2NvcmVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlWYXVsdHNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlBY2N1cmFjeUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeVN0cmVha0VsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBvbktleURvd25Cb3VuZDogKGU6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3Iocm9vdDogSFRNTEVsZW1lbnQsIGNhbGxiYWNrczogVmF1bHRDb250cm9sbGVyQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJ1aWxkRE9NKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5vbktleURvd25Cb3VuZCA9IChlKSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bkJvdW5kKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERPTSgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPCEtLSBUb3AgSFVEIEJhciAoa2VwdCBjbGVhciBvZiB0b3AtbGVmdCBob3N0IG1lbnUgc2FmZSB6b25lKSAtLT5cbiAgICAgIDxoZWFkZXIgY2xhc3M9XCJ2YXVsdC1odWQgaGlkZGVuXCIgaWQ9XCJ2YXVsdC1odWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zcGFjZXJcIj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsIGh1ZC12YXVsdFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCI+VkFVTFQ8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtdmFsXCIgaWQ9XCJodWQtdmF1bHQtdmFsXCI+MSAvIDg8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGxcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1sYWJlbFwiPlNDT1JFPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXZhbFwiIGlkPVwiaHVkLXNjb3JlLXZhbFwiPjA8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGxcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1sYWJlbFwiPlNUUkVBSzwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC12YWxcIiBpZD1cImh1ZC1zdHJlYWstdmFsXCI+MDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtYWN0aW9uc1wiPlxuICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnJhc3MtaWNvbi1idG5cIiBpZD1cImJ0bi1oaW50XCIgYXJpYS1sYWJlbD1cIlRvZ2dsZSBIaW50XCI+SElOVDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnJhc3MtaWNvbi1idG5cIiBpZD1cImJ0bi1tdXRlXCIgYXJpYS1sYWJlbD1cIlRvZ2dsZSBTb3VuZFwiPlNGWCBPTjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvaGVhZGVyPlxuXG4gICAgICA8IS0tIFRpdGxlIE92ZXJsYXkgKHNpdHMgb3ZlciBsaXZlIGFuaW1hdGVkIFBoYXNlciBzdGVhbXB1bmsgdmF1bHQpIC0tPlxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJ0aXRsZS1vdmVybGF5XCIgaWQ9XCJ0aXRsZS1vdmVybGF5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1wbGFxdWVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicml2ZXQgci10bFwiPjwvZGl2PjxkaXYgY2xhc3M9XCJyaXZldCByLXRyXCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJpdmV0IHItYmxcIj48L2Rpdj48ZGl2IGNsYXNzPVwicml2ZXQgci1iclwiPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5BTEdFQlJBIEkgXHUwMEI3IFFVQURSQVRJQyBMT0NLU01JVEhJTkc8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJnYW1lLXRpdGxlXCI+Q0xPQ0tXT1JLPGJyLz5GQUNUT1IgVkFVTFQ8L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtZGVzY1wiPlxuICAgICAgICAgICAgUHVsbCBvdXQgdGhlIGxlYWRpbmcgR0NGLCBzcGluIHRoZSBicmFzcyBwcm9kdWN0LXN1bSB0dW1ibGVycywgYW5kIHZlcmlmeSB0aGUgMlx1MDBENzIgYXJlYSBncmlkIHRvIHJldHJhY3QgdGhlIHZhdWx0IGJvbHRzLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbHNcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS10YWdcIj54XHUwMEIyICsgYnggKyBjPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXRhZ1wiPmF4XHUwMEIyICsgYnggKyBjPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXRhZ1wiPkdDRiBMb2NrPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXRhZ1wiPkFyZWEtR3JpZCBDaGVjazwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInByaW1hcnktYnJhc3MtYnRuXCIgaWQ9XCJidG4tc3RhcnRcIj5VTkxPQ0sgRklSU1QgVkFVTFQ8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG5cbiAgICAgIDwhLS0gTWFpbiBWYXVsdCBNZWNoYW5pc20gQ29uc29sZSAtLT5cbiAgICAgIDxtYWluIGNsYXNzPVwidmF1bHQtY29uc29sZSBoaWRkZW5cIiBpZD1cInZhdWx0LWNvbnNvbGVcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJpdmV0IHItdGxcIj48L2Rpdj48ZGl2IGNsYXNzPVwicml2ZXQgci10clwiPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicml2ZXQgci1ibFwiPjwvZGl2PjxkaXYgY2xhc3M9XCJyaXZldCByLWJyXCI+PC9kaXY+XG5cbiAgICAgICAgPCEtLSBUb3AgUG9seW5vbWlhbCBCcmFzcyBQbGFxdWUgLS0+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwb2x5LXBsYXF1ZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2x5LW1ldGFcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicG9seS12YXVsdC1uYW1lXCIgaWQ9XCJwbGFxdWUtdGl0bGVcIj5WYXVsdCBJIFx1MDBCNyBCcmFzcyBQcmltZXI8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBvbHktc2tpbGwtdGFnXCIgaWQ9XCJwbGFxdWUtc3VidGl0bGVcIj54XHUwMEIyICsgYnggKyBjIFx1MjAyMiArLysgU2lnbnM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBvbHktZXF1YXRpb24tcm93XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9seS1lcXVhdGlvblwiIGlkPVwicGxhcXVlLXBvbHlcIj54XHUwMEIyICsgN3ggKyAxMjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBvbHktcmVkdWNlZCBoaWRkZW5cIiBpZD1cInBsYXF1ZS1yZWR1Y2VkXCI+PSAyKHhcdTAwQjIgKyA1eCArIDYpPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhpbnQtc3RyaXAgaGlkZGVuXCIgaWQ9XCJoaW50LXN0cmlwXCI+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDwhLS0gMy1Db2x1bW4gU3RlYW1wdW5rIExvY2sgTWVjaGFuaXNtIC0tPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWVjaGFuaXNtLWdyaWRcIj5cbiAgICAgICAgICA8IS0tIExlZnQgQ29sdW1uOiBHQ0YgRGlhbCArIExpbmtlZCBCcmFzcyBHYXVnZXMgLS0+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1lY2gtY29sIGNvbC1sZWZ0XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJhc3MtcGFuZWwgZ2NmLXBhbmVsXCIgaWQ9XCJnY2YtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYW5lbC10aXRsZVwiPkdDRiBSSU5HPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2NmLXN0YXR1c1wiIGlkPVwiZ2NmLXN0YXR1c1wiPkdDRiA9IDE8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2NmLWNvbnRyb2xzXCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGVwLWJ0blwiIGlkPVwiZ2NmLWRlY1wiIGFyaWEtbGFiZWw9XCJEZWNyZWFzZSBHQ0ZcIj5cdTIyMTI8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2NmLXJlYWRvdXRcIiBpZD1cImdjZi12YWxcIj4xPC9kaXY+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGVwLWJ0blwiIGlkPVwiZ2NmLWluY1wiIGFyaWEtbGFiZWw9XCJJbmNyZWFzZSBHQ0ZcIj4rPC9idXR0b24+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJicmFzcy1wYW5lbCBnYXVnZXMtcGFuZWxcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1pbmZvXCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdhdWdlLW5hbWVcIj5QUk9EVUNUIChhXHUwMEI3Yyk8L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdhdWdlLXRhcmdldFwiIGlkPVwicHJvZC10YXJnZXRcIj5UQVJHRVQ6IDEyPC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1tZXRlclwiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXVnZS1udW1cIiBpZD1cInByb2QtdmFsXCI+MTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVkLWRvdFwiIGlkPVwicHJvZC1sZWRcIiBhcmlhLWxhYmVsPVwiUHJvZHVjdCBtYXRjaCBpbmRpY2F0b3JcIj48L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtZGl2aWRlclwiPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2Utcm93XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLWluZm9cIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtbmFtZVwiPlNVTSAoYik8L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdhdWdlLXRhcmdldFwiIGlkPVwic3VtLXRhcmdldFwiPlRBUkdFVDogNzwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtbWV0ZXJcIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtbnVtXCIgaWQ9XCJzdW0tdmFsXCI+Mjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVkLWRvdFwiIGlkPVwic3VtLWxlZFwiIGFyaWEtbGFiZWw9XCJTdW0gbWF0Y2ggaW5kaWNhdG9yXCI+PC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPCEtLSBDZW50ZXIgQ29sdW1uOiBMaW5rZWQgUHJvZHVjdC1TdW0gVHVtYmxlciBXaGVlbHMgLS0+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1lY2gtY29sIGNvbC1jZW50ZXJcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dW1ibGVycy1yb3dcIj5cbiAgICAgICAgICAgICAgPCEtLSBUdW1ibGVyIDEgLS0+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dW1ibGVyLWNhcmRcIiBpZD1cInQxLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidHVtYmxlci1sYWJlbFwiPkZBQ1RPUiAxPC9kaXY+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzaWduLXRvZ2dsZSBpcy1wb3NcIiBpZD1cInQxLXNpZ25cIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIEZhY3RvciAxIFNpZ25cIj4rPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIndoZWVsLXNoZWxsXCIgaWQ9XCJ0MS13aGVlbFwiIGRhdGEtd2hlZWw9XCIxXCI+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIndoZWVsLWFycm93XCIgaWQ9XCJ0MS11cFwiIGFyaWEtbGFiZWw9XCJJbmNyZWFzZSBGYWN0b3IgMVwiPlx1MjVCMjwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIndoZWVsLWRydW1cIj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIndoZWVsLWdob3N0XCIgaWQ9XCJ0MS1wcmV2XCI+MDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwid2hlZWwtYWN0aXZlXCIgaWQ9XCJ0MS1udW1cIj4xPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3aGVlbC1naG9zdFwiIGlkPVwidDEtbmV4dFwiPjI8L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJ3aGVlbC1hcnJvd1wiIGlkPVwidDEtZG93blwiIGFyaWEtbGFiZWw9XCJEZWNyZWFzZSBGYWN0b3IgMVwiPlx1MjVCQzwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidHVtYmxlci1saW5rLWljb25cIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cdTAwRDcgLyArPC9kaXY+XG5cbiAgICAgICAgICAgICAgPCEtLSBUdW1ibGVyIDIgLS0+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dW1ibGVyLWNhcmRcIiBpZD1cInQyLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidHVtYmxlci1sYWJlbFwiPkZBQ1RPUiAyPC9kaXY+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzaWduLXRvZ2dsZSBpcy1wb3NcIiBpZD1cInQyLXNpZ25cIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIEZhY3RvciAyIFNpZ25cIj4rPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIndoZWVsLXNoZWxsXCIgaWQ9XCJ0Mi13aGVlbFwiIGRhdGEtd2hlZWw9XCIyXCI+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIndoZWVsLWFycm93XCIgaWQ9XCJ0Mi11cFwiIGFyaWEtbGFiZWw9XCJJbmNyZWFzZSBGYWN0b3IgMlwiPlx1MjVCMjwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIndoZWVsLWRydW1cIj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIndoZWVsLWdob3N0XCIgaWQ9XCJ0Mi1wcmV2XCI+MDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwid2hlZWwtYWN0aXZlXCIgaWQ9XCJ0Mi1udW1cIj4xPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3aGVlbC1naG9zdFwiIGlkPVwidDItbmV4dFwiPjI8L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJ3aGVlbC1hcnJvd1wiIGlkPVwidDItZG93blwiIGFyaWEtbGFiZWw9XCJEZWNyZWFzZSBGYWN0b3IgMlwiPlx1MjVCQzwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmFjdG9yZWQtc3RyaXBcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJmYWN0b3JlZC1jYXB0aW9uXCI+QklOT01JQUxTPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImZhY3RvcmVkLXZhbHVlXCIgaWQ9XCJmYWN0b3JlZC1wcmV2aWV3XCI+KHggKyAxKSh4ICsgMSk8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDwhLS0gUmlnaHQgQ29sdW1uOiBBdXRvbWF0aWMgMngyIEFyZWEtR3JpZCAmIFZlcmlmeSBMZXZlciAtLT5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVjaC1jb2wgY29sLXJpZ2h0XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJhc3MtcGFuZWwgZ3JpZC1wYW5lbFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYW5lbC10aXRsZVwiPjJcdTAwRDcyIEFSRUEgR1JJRDwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdyaWQtc3VtLWJhZGdlXCIgaWQ9XCJncmlkLXN1bVwiPnhcdTAwQjIgKyAyeCArIDE8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXJlYS1ncmlkXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFnLWNvcm5lclwiPlx1MDBENzwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhZy1oZWFkXCIgaWQ9XCJhZy10b3AtMVwiPng8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWctaGVhZFwiIGlkPVwiYWctdG9wLTJcIj4rIDE8L2Rpdj5cblxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhZy1oZWFkXCIgaWQ9XCJhZy1sZWZ0LTFcIj54PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFnLWNlbGxcIiBpZD1cImFnLXRsXCI+eFx1MDBCMjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhZy1jZWxsXCIgaWQ9XCJhZy10clwiPng8L2Rpdj5cblxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhZy1oZWFkXCIgaWQ9XCJhZy1sZWZ0LTJcIj4rIDE8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWctY2VsbFwiIGlkPVwiYWctYmxcIj54PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFnLWNlbGxcIiBpZD1cImFnLWJyXCI+MTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidmVyaWZ5LXdyYXBcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJ2ZXJpZnktYnRuXCIgaWQ9XCJidG4tdmVyaWZ5XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJqYW0tYmFyLWZpbGxcIiBpZD1cImphbS1iYXItZmlsbFwiPjwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInZlcmlmeS1sYWJlbFwiIGlkPVwidmVyaWZ5LWxhYmVsXCI+VkVSSUZZICZhbXA7IFVOTE9DSzwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmZWVkYmFjay1saW5lXCIgaWQ9XCJmZWVkYmFjay1saW5lXCI+RGlhbCBmYWN0b3JzIG1hdGNoaW5nIFByb2R1Y3QgKGFcdTAwQjdjKSAmYW1wOyBTdW0gKGIpPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L21haW4+XG5cbiAgICAgIDwhLS0gQnJpZWYgVW5sb2NrIENlbGVicmF0aW9uIEJhbm5lciAoc2VlbiBhcyBkb29ycyBzbGlkZSBvcGVuKSAtLT5cbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwidW5sb2NrLWJhbm5lciBoaWRkZW5cIiBpZD1cInVubG9jay1iYW5uZXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVubG9jay1raWNrZXJcIj5WQVVMVCBCT0xUUyBSRVRSQUNURUQ8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVubG9jay1lcVwiIGlkPVwidW5sb2NrLWVxXCI+eFx1MDBCMiArIDd4ICsgMTIgPSAoeCArIDMpKHggKyA0KTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidW5sb2NrLWJvbnVzXCIgaWQ9XCJ1bmxvY2stYm9udXNcIj4rMjUwIFBUUyBcdTAwQjcgQ0xFQU4gQ1JBQ0s8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgPCEtLSBWaWN0b3J5IC8gR3JhbmQgVHJlYXN1cnkgT3ZlcmxheSAtLT5cbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwidGl0bGUtb3ZlcmxheSBoaWRkZW5cIiBpZD1cInZpY3Rvcnktb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGxhcXVlIHZpY3RvcnktcGxhcXVlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJpdmV0IHItdGxcIj48L2Rpdj48ZGl2IGNsYXNzPVwicml2ZXQgci10clwiPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyaXZldCByLWJsXCI+PC9kaXY+PGRpdiBjbGFzcz1cInJpdmV0IHItYnJcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUta2lja2VyXCI+R1JBTkQgVFJFQVNVUlkgT1BFTkVEPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwiZ2FtZS10aXRsZSB2aWN0b3J5LXRpdGxlXCI+TUFTVEVSIExPQ0tTTUlUSDwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1kZXNjXCI+XG4gICAgICAgICAgICBZb3UgY3JhY2tlZCBldmVyeSBxdWFkcmF0aWMgbG9ja1x1MjAxNGZyb20gbW9uaWMgcGFpcnMgdG8gbGVhZGluZyBjb2VmZmljaWVudHMgYW5kIEdDRiByaW5ncyFcbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInZpY3Rvcnktc3RhdHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48c3BhbiBjbGFzcz1cInYtbGFiZWxcIj5TQ09SRTwvc3Bhbj48c3BhbiBjbGFzcz1cInYtbnVtXCIgaWQ9XCJ2LXNjb3JlXCI+MDwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48c3BhbiBjbGFzcz1cInYtbGFiZWxcIj5WQVVMVFM8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2LW51bVwiIGlkPVwidi12YXVsdHNcIj44PC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInYtc3RhdFwiPjxzcGFuIGNsYXNzPVwidi1sYWJlbFwiPkFDQ1VSQUNZPC9zcGFuPjxzcGFuIGNsYXNzPVwidi1udW1cIiBpZD1cInYtYWNjXCI+MTAwJTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48c3BhbiBjbGFzcz1cInYtbGFiZWxcIj5CRVNUIFNUUkVBSzwvc3Bhbj48c3BhbiBjbGFzcz1cInYtbnVtXCIgaWQ9XCJ2LXN0cmVha1wiPjg8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInZpY3RvcnktYnV0dG9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJwcmltYXJ5LWJyYXNzLWJ0blwiIGlkPVwiYnRuLWVuZGxlc3NcIj5FTkRMRVNTIFZBVUxUUzwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzZWNvbmRhcnktYnJhc3MtYnRuXCIgaWQ9XCJidG4tcmVwbGF5XCI+UExBWSBBR0FJTjwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cbiAgICBgO1xuXG4gICAgLy8gQ2FjaGUgcmVmc1xuICAgIGNvbnN0IHEgPSA8VCBleHRlbmRzIEhUTUxFbGVtZW50PihzZWw6IHN0cmluZyk6IFQgPT4ge1xuICAgICAgY29uc3QgZWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxUPihzZWwpO1xuICAgICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIERPTSBlbGVtZW50OiAke3NlbH1gKTtcbiAgICAgIHJldHVybiBlbDtcbiAgICB9O1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBxKCcjdGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkQmFyID0gcSgnI3ZhdWx0LWh1ZCcpO1xuICAgIHRoaXMuY29uc29sZUVsID0gcSgnI3ZhdWx0LWNvbnNvbGUnKTtcbiAgICB0aGlzLnVubG9ja0Jhbm5lciA9IHEoJyN1bmxvY2stYmFubmVyJyk7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheSA9IHEoJyN2aWN0b3J5LW92ZXJsYXknKTtcblxuICAgIHRoaXMuaHVkVmF1bHRUZXh0ID0gcSgnI2h1ZC12YXVsdC12YWwnKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHEoJyNodWQtc2NvcmUtdmFsJyk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0ID0gcSgnI2h1ZC1zdHJlYWstdmFsJyk7XG4gICAgdGhpcy5tdXRlQnRuID0gcSgnI2J0bi1tdXRlJyk7XG4gICAgdGhpcy5oaW50QnRuID0gcSgnI2J0bi1oaW50Jyk7XG5cbiAgICB0aGlzLnBsYXF1ZVRpdGxlID0gcSgnI3BsYXF1ZS10aXRsZScpO1xuICAgIHRoaXMucGxhcXVlU3VidGl0bGUgPSBxKCcjcGxhcXVlLXN1YnRpdGxlJyk7XG4gICAgdGhpcy5wbGFxdWVQb2x5ID0gcSgnI3BsYXF1ZS1wb2x5Jyk7XG4gICAgdGhpcy5wbGFxdWVSZWR1Y2VkID0gcSgnI3BsYXF1ZS1yZWR1Y2VkJyk7XG4gICAgdGhpcy5oaW50U3RyaXAgPSBxKCcjaGludC1zdHJpcCcpO1xuXG4gICAgdGhpcy5nY2ZWYWx1ZUVsID0gcSgnI2djZi12YWwnKTtcbiAgICB0aGlzLmdjZlN0YXR1c0VsID0gcSgnI2djZi1zdGF0dXMnKTtcbiAgICB0aGlzLmdjZkNhcmRFbCA9IHEoJyNnY2YtY2FyZCcpO1xuXG4gICAgdGhpcy5wcm9kR2F1Z2VWYWwgPSBxKCcjcHJvZC12YWwnKTtcbiAgICB0aGlzLnByb2RHYXVnZVRhcmdldCA9IHEoJyNwcm9kLXRhcmdldCcpO1xuICAgIHRoaXMucHJvZExlZCA9IHEoJyNwcm9kLWxlZCcpO1xuICAgIHRoaXMuc3VtR2F1Z2VWYWwgPSBxKCcjc3VtLXZhbCcpO1xuICAgIHRoaXMuc3VtR2F1Z2VUYXJnZXQgPSBxKCcjc3VtLXRhcmdldCcpO1xuICAgIHRoaXMuc3VtTGVkID0gcSgnI3N1bS1sZWQnKTtcblxuICAgIHRoaXMudDFDYXJkRWwgPSBxKCcjdDEtY2FyZCcpO1xuICAgIHRoaXMudDJDYXJkRWwgPSBxKCcjdDItY2FyZCcpO1xuICAgIHRoaXMudDFTaWduQnRuID0gcSgnI3QxLXNpZ24nKTtcbiAgICB0aGlzLnQyU2lnbkJ0biA9IHEoJyN0Mi1zaWduJyk7XG4gICAgdGhpcy50MU51bUVsID0gcSgnI3QxLW51bScpO1xuICAgIHRoaXMudDJOdW1FbCA9IHEoJyN0Mi1udW0nKTtcbiAgICB0aGlzLnQxUHJldkVsID0gcSgnI3QxLXByZXYnKTtcbiAgICB0aGlzLnQxTmV4dEVsID0gcSgnI3QxLW5leHQnKTtcbiAgICB0aGlzLnQyUHJldkVsID0gcSgnI3QyLXByZXYnKTtcbiAgICB0aGlzLnQyTmV4dEVsID0gcSgnI3QyLW5leHQnKTtcblxuICAgIHRoaXMuZmFjdG9yZWRQcmV2aWV3RWwgPSBxKCcjZmFjdG9yZWQtcHJldmlldycpO1xuXG4gICAgdGhpcy5ncmlkVG9wMSA9IHEoJyNhZy10b3AtMScpO1xuICAgIHRoaXMuZ3JpZFRvcDIgPSBxKCcjYWctdG9wLTInKTtcbiAgICB0aGlzLmdyaWRMZWZ0MSA9IHEoJyNhZy1sZWZ0LTEnKTtcbiAgICB0aGlzLmdyaWRMZWZ0MiA9IHEoJyNhZy1sZWZ0LTInKTtcbiAgICB0aGlzLmdyaWRDZWxsVEwgPSBxKCcjYWctdGwnKTtcbiAgICB0aGlzLmdyaWRDZWxsVFIgPSBxKCcjYWctdHInKTtcbiAgICB0aGlzLmdyaWRDZWxsQkwgPSBxKCcjYWctYmwnKTtcbiAgICB0aGlzLmdyaWRDZWxsQlIgPSBxKCcjYWctYnInKTtcbiAgICB0aGlzLmdyaWRTdW1FbCA9IHEoJyNncmlkLXN1bScpO1xuXG4gICAgdGhpcy52ZXJpZnlCdG4gPSBxKCcjYnRuLXZlcmlmeScpO1xuICAgIHRoaXMudmVyaWZ5TGFiZWxFbCA9IHEoJyN2ZXJpZnktbGFiZWwnKTtcbiAgICB0aGlzLmphbUJhckZpbGwgPSBxKCcjamFtLWJhci1maWxsJyk7XG4gICAgdGhpcy5mZWVkYmFja0VsID0gcSgnI2ZlZWRiYWNrLWxpbmUnKTtcblxuICAgIHRoaXMudW5sb2NrRXF1YXRpb25FbCA9IHEoJyN1bmxvY2stZXEnKTtcbiAgICB0aGlzLnVubG9ja0JvbnVzRWwgPSBxKCcjdW5sb2NrLWJvbnVzJyk7XG5cbiAgICB0aGlzLnZpY3RvcnlTY29yZUVsID0gcSgnI3Ytc2NvcmUnKTtcbiAgICB0aGlzLnZpY3RvcnlWYXVsdHNFbCA9IHEoJyN2LXZhdWx0cycpO1xuICAgIHRoaXMudmljdG9yeUFjY3VyYWN5RWwgPSBxKCcjdi1hY2MnKTtcbiAgICB0aGlzLnZpY3RvcnlTdHJlYWtFbCA9IHEoJyN2LXN0cmVhaycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uID0gKHNlbDogc3RyaW5nLCBldnQ6IHN0cmluZywgZm46IChlOiBFdmVudCkgPT4gdm9pZCkgPT4ge1xuICAgICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3Ioc2VsKT8uYWRkRXZlbnRMaXN0ZW5lcihldnQsIGZuKTtcbiAgICB9O1xuXG4gICAgb24oJyNidG4tc3RhcnQnLCAnY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICBvbignI2J0bi1yZXBsYXknLCAnY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICBvbignI2J0bi1lbmRsZXNzJywgJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250aW51ZUVuZGxlc3MoKSk7XG5cbiAgICBvbignI2J0bi1tdXRlJywgJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BdWRpb1VubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gICAgICBpZiAoIW11dGVkKSB2YXVsdEJ1cy5lbWl0KCdhdWRpbzpzZngnLCAndWlfY2xpY2snKTtcbiAgICB9KTtcblxuICAgIG9uKCcjYnRuLWhpbnQnLCAnY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkF1ZGlvVW5sb2NrKCk7XG4gICAgICB2YXVsdEJ1cy5lbWl0KCdhdWRpbzpzZngnLCAndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuaGludFZpc2libGUgPSAhdGhpcy5oaW50VmlzaWJsZTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICAvLyBHQ0YgYnV0dG9uc1xuICAgIG9uKCcjZ2NmLWRlYycsICdjbGljaycsICgpID0+IHRoaXMuc3RlcEdjZigtMSkpO1xuICAgIG9uKCcjZ2NmLWluYycsICdjbGljaycsICgpID0+IHRoaXMuc3RlcEdjZigxKSk7XG5cbiAgICAvLyBUdW1ibGVyIDEgY29udHJvbHNcbiAgICBvbignI3QxLXNpZ24nLCAnY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZVNpZ24oMSkpO1xuICAgIG9uKCcjdDEtdXAnLCAnY2xpY2snLCAoKSA9PiB0aGlzLnN0ZXBUdW1ibGVyKDEsIDEpKTtcbiAgICBvbignI3QxLWRvd24nLCAnY2xpY2snLCAoKSA9PiB0aGlzLnN0ZXBUdW1ibGVyKDEsIC0xKSk7XG5cbiAgICAvLyBUdW1ibGVyIDIgY29udHJvbHNcbiAgICBvbignI3QyLXNpZ24nLCAnY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZVNpZ24oMikpO1xuICAgIG9uKCcjdDItdXAnLCAnY2xpY2snLCAoKSA9PiB0aGlzLnN0ZXBUdW1ibGVyKDIsIDEpKTtcbiAgICBvbignI3QyLWRvd24nLCAnY2xpY2snLCAoKSA9PiB0aGlzLnN0ZXBUdW1ibGVyKDIsIC0xKSk7XG5cbiAgICAvLyBNb3VzZSB3aGVlbCAmIHZlcnRpY2FsIHBvaW50ZXIgZHJhZyBvbiB0dW1ibGVyIGRydW1zXG4gICAgdGhpcy5iaW5kV2hlZWxHZXN0dXJlcygnI3QxLXdoZWVsJywgMSk7XG4gICAgdGhpcy5iaW5kV2hlZWxHZXN0dXJlcygnI3QyLXdoZWVsJywgMik7XG5cbiAgICAvLyBGb2N1cyBzZWxlY3Rpb24gb24gY2FyZHNcbiAgICB0aGlzLmdjZkNhcmRFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aXZlQ29udHJvbCA9ICdnY2YnO1xuICAgICAgdGhpcy5yZW5kZXJBY3RpdmVIaWdobGlnaHQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnQxQ2FyZEVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3RpdmVDb250cm9sID0gJ3QxJztcbiAgICAgIHRoaXMucmVuZGVyQWN0aXZlSGlnaGxpZ2h0KCk7XG4gICAgfSk7XG4gICAgdGhpcy50MkNhcmRFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aXZlQ29udHJvbCA9ICd0Mic7XG4gICAgICB0aGlzLnJlbmRlckFjdGl2ZUhpZ2hsaWdodCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVmVyaWZ5IC8gVW5sb2NrXG4gICAgb24oJyNidG4tdmVyaWZ5JywgJ2NsaWNrJywgKCkgPT4gdGhpcy52ZXJpZnkoKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRXaGVlbEdlc3R1cmVzKHNlbGVjdG9yOiBzdHJpbmcsIHdoaWNoOiAxIHwgMik6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KHNlbGVjdG9yKTtcbiAgICBpZiAoIWVsKSByZXR1cm47XG5cbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgJ3doZWVsJyxcbiAgICAgIChlOiBXaGVlbEV2ZW50KSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGVwVHVtYmxlcih3aGljaCwgZS5kZWx0YVkgPCAwID8gMSA6IC0xKTtcbiAgICAgIH0sXG4gICAgICB7IHBhc3NpdmU6IGZhbHNlIH1cbiAgICApO1xuXG4gICAgbGV0IGRyYWdnaW5nID0gZmFsc2U7XG4gICAgbGV0IGxhc3RZID0gMDtcbiAgICBjb25zdCBkcnVtID0gZWwucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJy53aGVlbC1kcnVtJyk7XG4gICAgaWYgKCFkcnVtKSByZXR1cm47XG5cbiAgICBkcnVtLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgbGFzdFkgPSBlLmNsaWVudFk7XG4gICAgICBkcnVtLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICB9KTtcbiAgICBkcnVtLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKCFkcmFnZ2luZykgcmV0dXJuO1xuICAgICAgY29uc3QgZHkgPSBsYXN0WSAtIGUuY2xpZW50WTtcbiAgICAgIGlmIChNYXRoLmFicyhkeSkgPj0gMTgpIHtcbiAgICAgICAgdGhpcy5zdGVwVHVtYmxlcih3aGljaCwgZHkgPiAwID8gMSA6IC0xKTtcbiAgICAgICAgbGFzdFkgPSBlLmNsaWVudFk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIGRyYWdnaW5nID0gZmFsc2U7XG4gICAgfTtcbiAgICBkcnVtLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIGRydW0uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jb250aW51ZUVuZGxlc3MoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzUGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmFjdGl2ZUNvbnRyb2wgPVxuICAgICAgICB0aGlzLmFjdGl2ZUNvbnRyb2wgPT09ICd0MicgPyAndDEnIDogdGhpcy5hY3RpdmVDb250cm9sID09PSAndDEnID8gJ2djZicgOiAndDInO1xuICAgICAgdGhpcy5yZW5kZXJBY3RpdmVIaWdobGlnaHQoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdUYWInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmFjdGl2ZUNvbnRyb2wgPVxuICAgICAgICB0aGlzLmFjdGl2ZUNvbnRyb2wgPT09ICdnY2YnID8gJ3QxJyA6IHRoaXMuYWN0aXZlQ29udHJvbCA9PT0gJ3QxJyA/ICd0MicgOiAnZ2NmJztcbiAgICAgIHRoaXMucmVuZGVyQWN0aXZlSGlnaGxpZ2h0KCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlQ29udHJvbCA9PT0gJ2djZicpIHRoaXMuc3RlcEdjZigxKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuYWN0aXZlQ29udHJvbCA9PT0gJ3QxJykgdGhpcy5zdGVwVHVtYmxlcigxLCAxKTtcbiAgICAgIGVsc2UgdGhpcy5zdGVwVHVtYmxlcigyLCAxKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dEb3duJyB8fCBlLmtleSA9PT0gJ3MnIHx8IGUua2V5ID09PSAnUycpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZUNvbnRyb2wgPT09ICdnY2YnKSB0aGlzLnN0ZXBHY2YoLTEpO1xuICAgICAgZWxzZSBpZiAodGhpcy5hY3RpdmVDb250cm9sID09PSAndDEnKSB0aGlzLnN0ZXBUdW1ibGVyKDEsIC0xKTtcbiAgICAgIGVsc2UgdGhpcy5zdGVwVHVtYmxlcigyLCAtMSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJysnIHx8IGUua2V5ID09PSAnPScgfHwgZS5rZXkgPT09ICctJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlQ29udHJvbCA9PT0gJ3QxJykgdGhpcy50b2dnbGVTaWduKDEpO1xuICAgICAgZWxzZSBpZiAodGhpcy5hY3RpdmVDb250cm9sID09PSAndDInKSB0aGlzLnRvZ2dsZVNpZ24oMik7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnZlcmlmeSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsYmFja3Mub25BdWRpb1VubG9jaygpO1xuICAgIHZhdWx0QnVzLmVtaXQoJ2F1ZGlvOnNmeCcsICd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMudmF1bHRzQ3JhY2tlZCA9IDA7XG4gICAgdGhpcy5hdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5qYW1zID0gMDtcbiAgICB0aGlzLmphbVRpbWVyID0gMDtcbiAgICB0aGlzLnVubG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLnJlc2V0RGlhbHNGb3JDdXJyZW50TGV2ZWwoKTtcbiAgICB2YXVsdEJ1cy5lbWl0KCd2YXVsdDpjbG9zZScpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbnRpbnVlRW5kbGVzcygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkF1ZGlvVW5sb2NrKCk7XG4gICAgdmF1bHRCdXMuZW1pdCgnYXVkaW86c2Z4JywgJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoQ1VSQVRFRF9MRVZFTFMubGVuZ3RoLCB0aGlzLmxldmVsSW5kZXgpO1xuICAgIHRoaXMuamFtVGltZXIgPSAwO1xuICAgIHRoaXMudW5sb2NrVGltZXIgPSAwO1xuICAgIHRoaXMucmVzZXREaWFsc0ZvckN1cnJlbnRMZXZlbCgpO1xuICAgIHZhdWx0QnVzLmVtaXQoJ3ZhdWx0OmNsb3NlJyk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXREaWFsc0ZvckN1cnJlbnRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmdjZiA9IDE7XG4gICAgdGhpcy5mMVNpZ24gPSAxO1xuICAgIHRoaXMuZjFNYWcgPSAxO1xuICAgIHRoaXMuZjJTaWduID0gMTtcbiAgICB0aGlzLmYyTWFnID0gMTtcbiAgICB0aGlzLmhpbnRWaXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVDb250cm9sID0gJ3QxJztcbiAgICB0aGlzLmZlZWRiYWNrTXNnID0gJ0RpYWwgZmFjdG9ycyBtYXRjaGluZyBQcm9kdWN0IChhXHUwMEI3YykgJiBTdW0gKGIpJztcbiAgICB0aGlzLmZlZWRiYWNrS2luZCA9ICduZXV0cmFsJztcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50TGV2ZWwoKTogUXVhZHJhdGljTGV2ZWwge1xuICAgIHJldHVybiBnZXRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICB9XG5cbiAgcHVibGljIGdldEYxKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuZjFTaWduICogdGhpcy5mMU1hZztcbiAgfVxuXG4gIHB1YmxpYyBnZXRGMigpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmYyU2lnbiAqIHRoaXMuZjJNYWc7XG4gIH1cblxuICBwdWJsaWMgZ2V0QW5hbHlzaXMoKTogRmFjdG9yQW5hbHlzaXMge1xuICAgIHJldHVybiBhbmFseXplVmF1bHQodGhpcy5nZXRDdXJyZW50TGV2ZWwoKSwgdGhpcy5nY2YsIHRoaXMuZ2V0RjEoKSwgdGhpcy5nZXRGMigpKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNJbnB1dExvY2tlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmphbVRpbWVyID4gMCB8fCB0aGlzLmlzUGF1c2VkO1xuICB9XG5cbiAgcHVibGljIHN0ZXBHY2YoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzSW5wdXRMb2NrZWQoKSkgcmV0dXJuO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVkaW9VbmxvY2soKTtcbiAgICB0aGlzLmFjdGl2ZUNvbnRyb2wgPSAnZ2NmJztcbiAgICBjb25zdCBuZXh0ID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oTUFYX0dDRiwgdGhpcy5nY2YgKyBkZWx0YSkpO1xuICAgIGlmIChuZXh0ID09PSB0aGlzLmdjZikgcmV0dXJuO1xuICAgIHRoaXMuZ2NmID0gbmV4dDtcbiAgICB2YXVsdEJ1cy5lbWl0KCdhdWRpbzpzZngnLCAnZ2NmX2xldmVyJywgeyByYXRlOiAwLjk0ICsgbmV4dCAqIDAuMDI1IH0pO1xuICAgIHZhdWx0QnVzLmVtaXQoJ2dlYXI6a2ljaycsIGRlbHRhID4gMCA/IDEgOiAtMSwgMS4xNSk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgdGhpcy5mZWVkYmFja01zZyA9ICdHQ0YgcmluZyBhZGp1c3RlZCBcdTIwMTQgY2hlY2sgdGhlIHJlZHVjZWQgcXVhZHJhdGljJztcbiAgICB0aGlzLmZlZWRiYWNrS2luZCA9ICduZXV0cmFsJztcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBUdW1ibGVyKHdoaWNoOiAxIHwgMiwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzSW5wdXRMb2NrZWQoKSkgcmV0dXJuO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVkaW9VbmxvY2soKTtcbiAgICB0aGlzLmFjdGl2ZUNvbnRyb2wgPSB3aGljaCA9PT0gMSA/ICd0MScgOiAndDInO1xuICAgIGlmICh3aGljaCA9PT0gMSkge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1BWF9GQUNUT1JfTUFHLCB0aGlzLmYxTWFnICsgZGVsdGEpKTtcbiAgICAgIGlmIChuZXh0ID09PSB0aGlzLmYxTWFnKSByZXR1cm47XG4gICAgICB0aGlzLmYxTWFnID0gbmV4dDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1BWF9GQUNUT1JfTUFHLCB0aGlzLmYyTWFnICsgZGVsdGEpKTtcbiAgICAgIGlmIChuZXh0ID09PSB0aGlzLmYyTWFnKSByZXR1cm47XG4gICAgICB0aGlzLmYyTWFnID0gbmV4dDtcbiAgICB9XG4gICAgdmF1bHRCdXMuZW1pdCgnYXVkaW86c2Z4JywgJ3R1bWJsZXJfY2xpY2snLCB7IHJhdGU6IDAuOTUgKyAod2hpY2ggPT09IDEgPyAwIDogMC4wOCksIGppdHRlcjogMC4wNCB9KTtcbiAgICB2YXVsdEJ1cy5lbWl0KCdnZWFyOmtpY2snLCBkZWx0YSA+IDAgPyAxIDogLTEsIDAuOSk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTaWduKHdoaWNoOiAxIHwgMik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzSW5wdXRMb2NrZWQoKSkgcmV0dXJuO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVkaW9VbmxvY2soKTtcbiAgICB0aGlzLmFjdGl2ZUNvbnRyb2wgPSB3aGljaCA9PT0gMSA/ICd0MScgOiAndDInO1xuICAgIGlmICh3aGljaCA9PT0gMSkge1xuICAgICAgdGhpcy5mMVNpZ24gPSB0aGlzLmYxU2lnbiA9PT0gMSA/IC0xIDogMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mMlNpZ24gPSB0aGlzLmYyU2lnbiA9PT0gMSA/IC0xIDogMTtcbiAgICB9XG4gICAgdmF1bHRCdXMuZW1pdCgnYXVkaW86c2Z4JywgJ3NpZ25fdG9nZ2xlJywgeyByYXRlOiB3aGljaCA9PT0gMSA/IDEuMCA6IDEuMTIgfSk7XG4gICAgdmF1bHRCdXMuZW1pdCgnZ2VhcjpraWNrJywgd2hpY2ggPT09IDEgPyAxIDogLTEsIDAuNjUpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oOCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIC8qKiBQcm9ncmFtbWF0aWMgc2V0dGVyIGZvciBkZXRlcm1pbmlzdGljIHRlc3RzIC8gZGVidWdnaW5nICovXG4gIHB1YmxpYyBzZXREaWFsKGdjZjogbnVtYmVyLCBmMTogbnVtYmVyLCBmMjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5nY2YgPSBNYXRoLm1heCgxLCBNYXRoLm1pbihNQVhfR0NGLCBNYXRoLnJvdW5kKGdjZikpKTtcbiAgICB0aGlzLmYxU2lnbiA9IGYxIDwgMCA/IC0xIDogMTtcbiAgICB0aGlzLmYxTWFnID0gTWF0aC5taW4oTUFYX0ZBQ1RPUl9NQUcsIE1hdGguYWJzKE1hdGgucm91bmQoZjEpKSk7XG4gICAgdGhpcy5mMlNpZ24gPSBmMiA8IDAgPyAtMSA6IDE7XG4gICAgdGhpcy5mMk1hZyA9IE1hdGgubWluKE1BWF9GQUNUT1JfTUFHLCBNYXRoLmFicyhNYXRoLnJvdW5kKGYyKSkpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgdmVyaWZ5KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmlzSW5wdXRMb2NrZWQoKSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVkaW9VbmxvY2soKTtcblxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBhbmFseXNpcyA9IHRoaXMuZ2V0QW5hbHlzaXMoKTtcbiAgICB0aGlzLmF0dGVtcHRzICs9IDE7XG5cbiAgICBpZiAoYW5hbHlzaXMuaXNDb21wbGV0ZVNvbHV0aW9uKSB7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnZhdWx0c0NyYWNrZWQgKz0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gMjAwICsgdGhpcy5zdHJlYWsgKiA1MCArIChhbmFseXNpcy50cnVlR2NmID4gMSA/IDEwMCA6IDApICsgKGFuYWx5c2lzLnJlZHVjZWRBID4gMSA/IDc1IDogMCk7XG4gICAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TYXZlUHJvZ3Jlc3ModGhpcy5zY29yZSwgdGhpcy52YXVsdHNDcmFja2VkLCB0aGlzLmJlc3RTdHJlYWspO1xuXG4gICAgICB0aGlzLnNjcmVlbiA9ICd1bmxvY2tpbmcnO1xuICAgICAgdGhpcy51bmxvY2tUaW1lciA9IDIuMztcblxuICAgICAgY29uc3Qgb3JpZ1BvbHkgPSBmb3JtYXRQb2x5bm9taWFsKGxldmVsLkEsIGxldmVsLkIsIGxldmVsLkMpO1xuICAgICAgdGhpcy51bmxvY2tFcXVhdGlvbkVsLnRleHRDb250ZW50ID0gYCR7b3JpZ1BvbHl9ID0gJHthbmFseXNpcy5hcmVhR3JpZC5mYWN0b3JlZERpc3BsYXl9YDtcbiAgICAgIHRoaXMudW5sb2NrQm9udXNFbC50ZXh0Q29udGVudCA9IGArJHtib251c30gUFRTIFx1MDBCNyBTVFJFQUsgXHUwMEQ3JHt0aGlzLnN0cmVha31gO1xuXG4gICAgICB2YXVsdEJ1cy5lbWl0KCdhdWRpbzpzZngnLCAnYm9sdF9yZXRyYWN0JywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB2YXVsdEJ1cy5lbWl0KCdhdWRpbzpzZngnLCAnc3RlYW1fdW5sb2NrJywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgICAgIH0sIDIxMCk7XG4gICAgICB2YXVsdEJ1cy5lbWl0KCd2YXVsdDp1bmxvY2snKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzE4LCA0MCwgMjhdKTtcblxuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIC8vIEluY29ycmVjdCAtPiBHZWFyIEphbSAoMyBzZWNvbmRzKVxuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmphbXMgKz0gMTtcbiAgICB0aGlzLmphbVRpbWVyID0gSkFNX0RVUkFUSU9OX1NFQztcblxuICAgIGlmICghYW5hbHlzaXMuZ2NmRGl2aWRlc0FsbCkge1xuICAgICAgdGhpcy5mZWVkYmFja01zZyA9IGBHRUFSIEpBTSEgJHt0aGlzLmdjZn0gZG9lcyBub3QgZGl2aWRlIGFsbCB0ZXJtcyBjbGVhbmx5LmA7XG4gICAgfSBlbHNlIGlmICghYW5hbHlzaXMuZ2NmQ29tcGxldGUpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tNc2cgPSBgR0VBUiBKQU0hIFB1bGwgb3V0IHRoZSBmdWxsIGxlYWRpbmcgR0NGIGZpcnN0IWA7XG4gICAgfSBlbHNlIGlmICghYW5hbHlzaXMucHJvZHVjdE1hdGNoZXMgJiYgIWFuYWx5c2lzLnN1bU1hdGNoZXMpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tNc2cgPSBgR0VBUiBKQU0hIENoZWNrIGJvdGggUHJvZHVjdCAoJHthbmFseXNpcy50YXJnZXRQcm9kdWN0fSkgYW5kIFN1bSAoJHthbmFseXNpcy50YXJnZXRTdW19KS5gO1xuICAgIH0gZWxzZSBpZiAoIWFuYWx5c2lzLnByb2R1Y3RNYXRjaGVzKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrTXNnID0gYEdFQVIgSkFNISBTdW0gbWF0Y2hlcywgYnV0IFByb2R1Y3QgbmVlZHMgdG8gYmUgJHthbmFseXNpcy50YXJnZXRQcm9kdWN0fS5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZlZWRiYWNrTXNnID0gYEdFQVIgSkFNISBQcm9kdWN0IG1hdGNoZXMsIGJ1dCBTdW0gbmVlZHMgdG8gYmUgJHthbmFseXNpcy50YXJnZXRTdW19IFx1MjAxNCBjaGVjayB5b3VyIHNpZ25zIWA7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tLaW5kID0gJ2Vycm9yJztcblxuICAgIHZhdWx0QnVzLmVtaXQoJ2F1ZGlvOnNmeCcsICdnZWFyX2phbScsIHsgdm9sdW1lOiAwLjkyIH0pO1xuICAgIHZhdWx0QnVzLmVtaXQoJ2dlYXI6amFtJywgSkFNX0RVUkFUSU9OX1NFQyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMzUsIDMwLCAzNV0pO1xuXG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgbmV4dFZhdWx0KCk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCArPSAxO1xuICAgIGlmICghdGhpcy5lbmRsZXNzTW9kZSAmJiB0aGlzLmxldmVsSW5kZXggPj0gQ1VSQVRFRF9MRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHZhdWx0QnVzLmVtaXQoJ3ZhdWx0OnZpY3RvcnknKTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucmVzZXREaWFsc0ZvckN1cnJlbnRMZXZlbCgpO1xuICAgIHZhdWx0QnVzLmVtaXQoJ3ZhdWx0OmNsb3NlJyk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcblxuICAgIGlmICh0aGlzLmphbVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5qYW1UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuamFtVGltZXIgLSBzYWZlRHQpO1xuICAgICAgdGhpcy51cGRhdGVKYW1WaXN1YWxzKCk7XG4gICAgICBpZiAodGhpcy5qYW1UaW1lciA9PT0gMCkge1xuICAgICAgICB2YXVsdEJ1cy5lbWl0KCdnZWFyOmNsZWFySmFtJyk7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tNc2cgPSAnR2VhcnMgY2xlYXJlZCBcdTIwMTQgc3BpbiB0dW1ibGVycyBhbmQgdmVyaWZ5IGFnYWluLic7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tLaW5kID0gJ25ldXRyYWwnO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3VubG9ja2luZycgJiYgdGhpcy51bmxvY2tUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudW5sb2NrVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnVubG9ja1RpbWVyIC0gc2FmZUR0KTtcbiAgICAgIGlmICh0aGlzLnVubG9ja1RpbWVyID09PSAwKSB7XG4gICAgICAgIHRoaXMubmV4dFZhdWx0KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGFuYWx5c2lzID0gdGhpcy5nZXRBbmFseXNpcygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIHRvdGFsQ3VyYXRlZExldmVsczogQ1VSQVRFRF9MRVZFTFMubGVuZ3RoLFxuICAgICAgdmF1bHROdW1iZXI6IHRoaXMubGV2ZWxJbmRleCArIDEsXG4gICAgICBnY2Y6IHRoaXMuZ2NmLFxuICAgICAgZjE6IHRoaXMuZ2V0RjEoKSxcbiAgICAgIGYyOiB0aGlzLmdldEYyKCksXG4gICAgICBqYW1UaW1lcjogTnVtYmVyKHRoaXMuamFtVGltZXIudG9GaXhlZCgyKSksXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgdmF1bHRzQ3JhY2tlZDogdGhpcy52YXVsdHNDcmFja2VkLFxuICAgICAgYXR0ZW1wdHM6IHRoaXMuYXR0ZW1wdHMsXG4gICAgICBqYW1zOiB0aGlzLmphbXMsXG4gICAgICBpc1NvbHZlZDogYW5hbHlzaXMuaXNDb21wbGV0ZVNvbHV0aW9uLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGFjdGl2ZUNvbnRyb2w6IHRoaXMuYWN0aXZlQ29udHJvbCxcbiAgICAgICAgaXNKYW1tZWQ6IHRoaXMuamFtVGltZXIgPiAwLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVKYW1WaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGphbW1lZCA9IHRoaXMuamFtVGltZXIgPiAwO1xuICAgIHRoaXMuY29uc29sZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWphbW1lZCcsIGphbW1lZCk7XG4gICAgdGhpcy52ZXJpZnlCdG4uZGlzYWJsZWQgPSBqYW1tZWQ7XG4gICAgaWYgKGphbW1lZCkge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAodGhpcy5qYW1UaW1lciAvIEpBTV9EVVJBVElPTl9TRUMpICogMTAwKSk7XG4gICAgICB0aGlzLmphbUJhckZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcbiAgICAgIHRoaXMudmVyaWZ5TGFiZWxFbC50ZXh0Q29udGVudCA9IGBHRUFSIEpBTU1FRCBcdTAwQjcgJHt0aGlzLmphbVRpbWVyLnRvRml4ZWQoMSl9c2A7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuamFtQmFyRmlsbC5zdHlsZS53aWR0aCA9ICcwJSc7XG4gICAgICB0aGlzLnZlcmlmeUxhYmVsRWwudGV4dENvbnRlbnQgPSAnVkVSSUZZICYgVU5MT0NLJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFjdGl2ZUhpZ2hsaWdodCgpOiB2b2lkIHtcbiAgICB0aGlzLmdjZkNhcmRFbC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1mb2N1c2VkJywgdGhpcy5hY3RpdmVDb250cm9sID09PSAnZ2NmJyk7XG4gICAgdGhpcy50MUNhcmRFbC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1mb2N1c2VkJywgdGhpcy5hY3RpdmVDb250cm9sID09PSAndDEnKTtcbiAgICB0aGlzLnQyQ2FyZEVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWZvY3VzZWQnLCB0aGlzLmFjdGl2ZUNvbnRyb2wgPT09ICd0MicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoKTogdm9pZCB7XG4gICAgLy8gVmlzaWJpbGl0eSBvZiBzY3JlZW5zXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLmNvbnNvbGVFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVubG9ja0Jhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjcmVlbiAhPT0gJ3VubG9ja2luZycpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICd2aWN0b3J5Jyk7XG5cbiAgICAvLyBTeW5jIG11dGUgdGV4dFxuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuY2FsbGJhY2tzLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuXG4gICAgLy8gSFVEIHN0YXRzXG4gICAgY29uc3QgdG90YWxTdHIgPSB0aGlzLmVuZGxlc3NNb2RlID8gJ1x1MjIxRScgOiBgJHtDVVJBVEVEX0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZFZhdWx0VGV4dC50ZXh0Q29udGVudCA9IGAke3RoaXMubGV2ZWxJbmRleCArIDF9IC8gJHt0b3RhbFN0cn1gO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RyZWFrfWA7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgY29uc3QgYWNjID0gdGhpcy5hdHRlbXB0cyA+IDAgPyBNYXRoLnJvdW5kKCh0aGlzLnZhdWx0c0NyYWNrZWQgLyB0aGlzLmF0dGVtcHRzKSAqIDEwMCkgOiAxMDA7XG4gICAgICB0aGlzLnZpY3RvcnlTY29yZUVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuICAgICAgdGhpcy52aWN0b3J5VmF1bHRzRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnZhdWx0c0NyYWNrZWR9YDtcbiAgICAgIHRoaXMudmljdG9yeUFjY3VyYWN5RWwudGV4dENvbnRlbnQgPSBgJHthY2N9JWA7XG4gICAgICB0aGlzLnZpY3RvcnlTdHJlYWtFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuYmVzdFN0cmVha31gO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBhbmFseXNpcyA9IHRoaXMuZ2V0QW5hbHlzaXMoKTtcblxuICAgIC8vIFBvbHlub21pYWwgcGxhcXVlXG4gICAgdGhpcy5wbGFxdWVUaXRsZS50ZXh0Q29udGVudCA9IGxldmVsLnRpdGxlO1xuICAgIHRoaXMucGxhcXVlU3VidGl0bGUudGV4dENvbnRlbnQgPSBsZXZlbC5zdWJ0aXRsZTtcbiAgICB0aGlzLnBsYXF1ZVBvbHkudGV4dENvbnRlbnQgPSBmb3JtYXRQb2x5bm9taWFsKGxldmVsLkEsIGxldmVsLkIsIGxldmVsLkMpO1xuXG4gICAgaWYgKHRoaXMuZ2NmID4gMSAmJiBhbmFseXNpcy5nY2ZEaXZpZGVzQWxsKSB7XG4gICAgICB0aGlzLnBsYXF1ZVJlZHVjZWQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnBsYXF1ZVJlZHVjZWQudGV4dENvbnRlbnQgPSBgPSAke3RoaXMuZ2NmfSgke2Zvcm1hdFBvbHlub21pYWwoXG4gICAgICAgIGFuYWx5c2lzLnJlZHVjZWRBLFxuICAgICAgICBhbmFseXNpcy5yZWR1Y2VkQixcbiAgICAgICAgYW5hbHlzaXMucmVkdWNlZENcbiAgICAgICl9KWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxhcXVlUmVkdWNlZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmhpbnRTdHJpcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGhpcy5oaW50VmlzaWJsZSk7XG4gICAgdGhpcy5oaW50U3RyaXAudGV4dENvbnRlbnQgPSBsZXZlbC5oaW50O1xuICAgIHRoaXMuaGludEJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1hY3RpdmUnLCB0aGlzLmhpbnRWaXNpYmxlKTtcblxuICAgIC8vIEdDRiBSaW5nXG4gICAgdGhpcy5nY2ZWYWx1ZUVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5nY2Z9YDtcbiAgICB0aGlzLmdjZlN0YXR1c0VsLmNsYXNzTGlzdC5yZW1vdmUoJ3N0YXR1cy1vaycsICdzdGF0dXMtd2FybicsICdzdGF0dXMtZXJyJyk7XG4gICAgaWYgKCFhbmFseXNpcy5nY2ZEaXZpZGVzQWxsKSB7XG4gICAgICB0aGlzLmdjZlN0YXR1c0VsLnRleHRDb250ZW50ID0gJ05PVCBBIEZBQ1RPUic7XG4gICAgICB0aGlzLmdjZlN0YXR1c0VsLmNsYXNzTGlzdC5hZGQoJ3N0YXR1cy1lcnInKTtcbiAgICB9IGVsc2UgaWYgKGFuYWx5c2lzLmdjZkNvbXBsZXRlICYmIGFuYWx5c2lzLnRydWVHY2YgPiAxKSB7XG4gICAgICB0aGlzLmdjZlN0YXR1c0VsLnRleHRDb250ZW50ID0gJ0dDRiBQVUxMRUQgXHUyNzEzJztcbiAgICAgIHRoaXMuZ2NmU3RhdHVzRWwuY2xhc3NMaXN0LmFkZCgnc3RhdHVzLW9rJyk7XG4gICAgfSBlbHNlIGlmIChhbmFseXNpcy50cnVlR2NmID4gMSkge1xuICAgICAgdGhpcy5nY2ZTdGF0dXNFbC50ZXh0Q29udGVudCA9ICdQVUxMIEdDRiBGSVJTVCc7XG4gICAgICB0aGlzLmdjZlN0YXR1c0VsLmNsYXNzTGlzdC5hZGQoJ3N0YXR1cy13YXJuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ2NmU3RhdHVzRWwudGV4dENvbnRlbnQgPSAnTk8gR0NGICg+MSknO1xuICAgICAgdGhpcy5nY2ZTdGF0dXNFbC5jbGFzc0xpc3QuYWRkKCdzdGF0dXMtb2snKTtcbiAgICB9XG5cbiAgICAvLyBMaW5rZWQgUHJvZHVjdCAmIFN1bSBHYXVnZXNcbiAgICB0aGlzLnByb2RHYXVnZVRhcmdldC50ZXh0Q29udGVudCA9IGBUQVJHRVQ6ICR7YW5hbHlzaXMudGFyZ2V0UHJvZHVjdH1gO1xuICAgIHRoaXMucHJvZEdhdWdlVmFsLnRleHRDb250ZW50ID0gYCR7YW5hbHlzaXMuY3VycmVudFByb2R1Y3R9YDtcbiAgICB0aGlzLnByb2RMZWQuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtbGl0JywgYW5hbHlzaXMucHJvZHVjdE1hdGNoZXMpO1xuICAgIHRoaXMucHJvZEdhdWdlVmFsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW1hdGNoJywgYW5hbHlzaXMucHJvZHVjdE1hdGNoZXMpO1xuXG4gICAgdGhpcy5zdW1HYXVnZVRhcmdldC50ZXh0Q29udGVudCA9IGBUQVJHRVQ6ICR7YW5hbHlzaXMudGFyZ2V0U3VtfWA7XG4gICAgdGhpcy5zdW1HYXVnZVZhbC50ZXh0Q29udGVudCA9IGAke2FuYWx5c2lzLmN1cnJlbnRTdW19YDtcbiAgICB0aGlzLnN1bUxlZC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1saXQnLCBhbmFseXNpcy5zdW1NYXRjaGVzKTtcbiAgICB0aGlzLnN1bUdhdWdlVmFsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW1hdGNoJywgYW5hbHlzaXMuc3VtTWF0Y2hlcyk7XG5cbiAgICAvLyBUdW1ibGVyIDEgJiAyXG4gICAgdGhpcy50MVNpZ25CdG4udGV4dENvbnRlbnQgPSB0aGlzLmYxU2lnbiA+IDAgPyAnKycgOiAnXHUyMjEyJztcbiAgICB0aGlzLnQxU2lnbkJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1wb3MnLCB0aGlzLmYxU2lnbiA+IDApO1xuICAgIHRoaXMudDFTaWduQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW5lZycsIHRoaXMuZjFTaWduIDwgMCk7XG4gICAgdGhpcy50MVByZXZFbC50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KDAsIHRoaXMuZjFNYWcgLSAxKX1gO1xuICAgIHRoaXMudDFOdW1FbC50ZXh0Q29udGVudCA9IGAke3RoaXMuZjFNYWd9YDtcbiAgICB0aGlzLnQxTmV4dEVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5taW4oTUFYX0ZBQ1RPUl9NQUcsIHRoaXMuZjFNYWcgKyAxKX1gO1xuXG4gICAgdGhpcy50MlNpZ25CdG4udGV4dENvbnRlbnQgPSB0aGlzLmYyU2lnbiA+IDAgPyAnKycgOiAnXHUyMjEyJztcbiAgICB0aGlzLnQyU2lnbkJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1wb3MnLCB0aGlzLmYyU2lnbiA+IDApO1xuICAgIHRoaXMudDJTaWduQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW5lZycsIHRoaXMuZjJTaWduIDwgMCk7XG4gICAgdGhpcy50MlByZXZFbC50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KDAsIHRoaXMuZjJNYWcgLSAxKX1gO1xuICAgIHRoaXMudDJOdW1FbC50ZXh0Q29udGVudCA9IGAke3RoaXMuZjJNYWd9YDtcbiAgICB0aGlzLnQyTmV4dEVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5taW4oTUFYX0ZBQ1RPUl9NQUcsIHRoaXMuZjJNYWcgKyAxKX1gO1xuXG4gICAgLy8gRmFjdG9yZWQgQmlub21pYWwgUHJldmlld1xuICAgIHRoaXMuZmFjdG9yZWRQcmV2aWV3RWwudGV4dENvbnRlbnQgPSBhbmFseXNpcy5hcmVhR3JpZC5mYWN0b3JlZERpc3BsYXk7XG4gICAgdGhpcy5mYWN0b3JlZFByZXZpZXdFbC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1yZWFkeScsIGFuYWx5c2lzLmlzQ29tcGxldGVTb2x1dGlvbik7XG5cbiAgICAvLyAyeDIgQXJlYS1HcmlkXG4gICAgY29uc3QgYWcgPSBhbmFseXNpcy5hcmVhR3JpZDtcbiAgICB0aGlzLmdyaWRUb3AxLnRleHRDb250ZW50ID0gYWcudG9wSGVhZGVyc1swXTtcbiAgICB0aGlzLmdyaWRUb3AyLnRleHRDb250ZW50ID0gYWcudG9wSGVhZGVyc1sxXTtcbiAgICB0aGlzLmdyaWRMZWZ0MS50ZXh0Q29udGVudCA9IGFnLmxlZnRIZWFkZXJzWzBdO1xuICAgIHRoaXMuZ3JpZExlZnQyLnRleHRDb250ZW50ID0gYWcubGVmdEhlYWRlcnNbMV07XG5cbiAgICB0aGlzLmdyaWRDZWxsVEwudGV4dENvbnRlbnQgPSBhZy50bDtcbiAgICB0aGlzLmdyaWRDZWxsVFIudGV4dENvbnRlbnQgPSBhZy50cjtcbiAgICB0aGlzLmdyaWRDZWxsQkwudGV4dENvbnRlbnQgPSBhZy5ibDtcbiAgICB0aGlzLmdyaWRDZWxsQlIudGV4dENvbnRlbnQgPSBhZy5icjtcblxuICAgIHRoaXMuZ3JpZENlbGxUTC5jbGFzc0xpc3QudG9nZ2xlKCdjZWxsLW9rJywgYWcudGxPayAmJiBhZy5ncmlkTWF0Y2hlc1JlZHVjZWQpO1xuICAgIHRoaXMuZ3JpZENlbGxUUi5jbGFzc0xpc3QudG9nZ2xlKCdjZWxsLW9rJywgYWcudHJPayk7XG4gICAgdGhpcy5ncmlkQ2VsbEJMLmNsYXNzTGlzdC50b2dnbGUoJ2NlbGwtb2snLCBhZy5ibE9rKTtcbiAgICB0aGlzLmdyaWRDZWxsQlIuY2xhc3NMaXN0LnRvZ2dsZSgnY2VsbC1vaycsIGFnLmJyT2spO1xuICAgIHRoaXMuZ3JpZENlbGxCUi5jbGFzc0xpc3QudG9nZ2xlKCdjZWxsLWVycicsICFhZy5ick9rKTtcblxuICAgIHRoaXMuZ3JpZFN1bUVsLnRleHRDb250ZW50ID0gYWcuc3VtVGV4dDtcbiAgICB0aGlzLmdyaWRTdW1FbC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tYXRjaCcsIGFnLmdyaWRNYXRjaGVzUmVkdWNlZCAmJiBhbmFseXNpcy5nY2ZDb21wbGV0ZSk7XG5cbiAgICAvLyBWZXJpZnkgYnV0dG9uIHJlYWRpbmVzcyBoaWdobGlnaHRcbiAgICB0aGlzLnZlcmlmeUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1yZWFkeScsIGFuYWx5c2lzLmlzQ29tcGxldGVTb2x1dGlvbiAmJiB0aGlzLmphbVRpbWVyIDw9IDApO1xuICAgIHRoaXMudXBkYXRlSmFtVmlzdWFscygpO1xuXG4gICAgLy8gRmVlZGJhY2sgbGluZVxuICAgIHRoaXMuZmVlZGJhY2tFbC50ZXh0Q29udGVudCA9IHRoaXMuZmVlZGJhY2tNc2c7XG4gICAgdGhpcy5mZWVkYmFja0VsLmNsYXNzTGlzdC5yZW1vdmUoJ2ZiLWVycm9yJywgJ2ZiLXN1Y2Nlc3MnKTtcbiAgICBpZiAodGhpcy5mZWVkYmFja0tpbmQgPT09ICdlcnJvcicpIHRoaXMuZmVlZGJhY2tFbC5jbGFzc0xpc3QuYWRkKCdmYi1lcnJvcicpO1xuICAgIGVsc2UgaWYgKHRoaXMuZmVlZGJhY2tLaW5kID09PSAnc3VjY2VzcycpIHRoaXMuZmVlZGJhY2tFbC5jbGFzc0xpc3QuYWRkKCdmYi1zdWNjZXNzJyk7XG5cbiAgICB0aGlzLnJlbmRlckFjdGl2ZUhpZ2hsaWdodCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bkJvdW5kKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEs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RzFCLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxHQUFHLGlCQUFpQjtBQUFBLE1BQzdCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsYUFBRyxLQUFLLEVBQUU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFdBQUcsVUFBVSxJQUFJO0FBQ2pCLG1CQUFXLE1BQU0sTUFBTSxZQUFZO0FBQUEsTUFDckM7QUFBQSxNQUNBLFNBQVM7QUFDUCxXQUFHLFVBQVUsS0FBSztBQUNsQixtQkFBVyxNQUFNLE9BQU8sWUFBWTtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxZQUFZO0FBQ1YsV0FBRyxVQUFVO0FBQUEsTUFDZjtBQUFBLE1BQ0EsUUFBUSxLQUFhLElBQVksSUFBWTtBQUMzQyxXQUFHLFFBQVEsS0FBSyxJQUFJLEVBQUU7QUFBQSxNQUN4QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGVBQU8sR0FBRyxPQUFPO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFlBQVk7QUFDVixXQUFHLFVBQVU7QUFBQSxNQUNmO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
