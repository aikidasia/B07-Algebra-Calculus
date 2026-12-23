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

  // ../tmp/pf-build-phaser-shim-jneXDG/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jneXDG/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/stages.ts
  var STAGES = [
    {
      id: "pagoda",
      index: 0,
      name: "Sunlit Pagoda",
      subtitle: "Shadow Triangle Method",
      methodBadge: "Solar Shadows",
      bgKey: "bg_pagoda",
      landmarkKey: "pagoda",
      usesMirror: false,
      theorem: "AA",
      theoremPrompt: "Both the surveyor\u2019s rod and the pagoda stand at 90\xB0 to the courtyard, and parallel sunbeams meet the ground at 34\xB0. Which theorem proves these triangles similar?",
      theoremExplanation: "AA verified! Two pairs of congruent angles (90\xB0 = 90\xB0 and 34\xB0 = 34\xB0) guarantee similar shadow triangles.",
      theoremHints: {
        AA: "Correct! Two pairs of equal angles prove similarity.",
        SAS: "Lens off-axis! Only one shadow pair is known\u2014check the two pairs of marked angles instead.",
        SSS: "Lens off-axis! The pagoda\u2019s height and sunbeam hypotenuse are unknown, so we cannot compare all 3 sides."
      },
      unknownName: "Pagoda Height (h)",
      unknownVar: "h",
      unit: "m",
      answer: 18,
      tiles: [
        {
          id: "rod_h",
          label: "Rod Height (2 m)",
          shortLabel: "2",
          value: 2,
          unit: "m",
          triangle: "ref",
          role: "vertical"
        },
        {
          id: "pagoda_s",
          label: "Pagoda Shadow (27 m)",
          shortLabel: "27",
          value: 27,
          unit: "m",
          triangle: "target",
          role: "horizontal"
        },
        {
          id: "rod_s",
          label: "Rod Shadow (3 m)",
          shortLabel: "3",
          value: 3,
          unit: "m",
          triangle: "ref",
          role: "horizontal"
        }
      ],
      validProportions: [
        ["rod_h", "pagoda_s", "rod_s"],
        // h / 2 = 27 / 3
        ["pagoda_s", "rod_h", "rod_s"]
        // h / 27 = 2 / 3
      ],
      invertedGags: [
        {
          triple: ["rod_h", "rod_s", "pagoda_s"],
          gag: "tiny",
          impliedValue: 0.2,
          message: "Ratio inverted! h / 2 = 3 / 27 predicts a tiny 0.2 m bonsai pagoda! Match Target over Reference on both sides."
        },
        {
          triple: ["pagoda_s", "rod_s", "rod_h"],
          gag: "giant",
          impliedValue: 40.5,
          message: "Ratio inverted! h / 27 = 3 / 2 predicts a 40.5 m skyscraper pagoda! Keep Height over Shadow on both sides."
        },
        {
          triple: ["rod_s", "pagoda_s", "rod_h"],
          gag: "giant",
          impliedValue: 40.5,
          message: "Sides mismatched! Dividing Height by Rod Shadow stretches the pagoda sky-high. Match corresponding sides!"
        },
        {
          triple: ["rod_s", "rod_h", "pagoda_s"],
          gag: "tiny",
          impliedValue: 0.2,
          message: "Sides mismatched! That ratio shrinks the pagoda to tabletop size. Match corresponding sides in order!"
        }
      ],
      solveHint: "Scale factor: 27 \xF7 3 = 9. Now multiply Rod Height (2 m) \xD7 9.",
      stampText: "18 m VERIFIED"
    },
    {
      id: "canyon",
      index: 1,
      name: "Redrock Canyon",
      subtitle: "Optical Transit Sightlines",
      methodBadge: "Transit Baseline",
      bgKey: "bg_canyon",
      landmarkKey: "canyon_arch",
      usesMirror: false,
      theorem: "SAS",
      theoremPrompt: "Your brass transit locks an identical 60\xB0 sighting angle between two pairs of proportional baselines (20/5 = 4 and 32/8 = 4). Which theorem proves similarity?",
      theoremExplanation: "SAS verified! Two pairs of proportional sides (scale factor 4\xD7) with an equal 60\xB0 included angle prove similarity.",
      theoremHints: {
        AA: "Lens off-axis! Only one angle (60\xB0) is marked between the two baselines.",
        SAS: "Correct! Two proportional side pairs and their included 60\xB0 angle prove SAS.",
        SSS: "Lens off-axis! The canyon width (w) is still unknown, so we only have two pairs of sides plus the included angle."
      },
      unknownName: "Canyon Width (w)",
      unknownVar: "w",
      unit: "m",
      answer: 28,
      tiles: [
        {
          id: "ref_span",
          label: "Ref Span (7 m)",
          shortLabel: "7",
          value: 7,
          unit: "m",
          triangle: "ref",
          role: "vertical"
        },
        {
          id: "canyon_leg",
          label: "Canyon Leg (20 m)",
          shortLabel: "20",
          value: 20,
          unit: "m",
          triangle: "target",
          role: "horizontal"
        },
        {
          id: "ref_leg",
          label: "Ref Leg (5 m)",
          shortLabel: "5",
          value: 5,
          unit: "m",
          triangle: "ref",
          role: "horizontal"
        }
      ],
      validProportions: [
        ["ref_span", "canyon_leg", "ref_leg"],
        // w / 7 = 20 / 5
        ["canyon_leg", "ref_span", "ref_leg"]
        // w / 20 = 7 / 5
      ],
      invertedGags: [
        {
          triple: ["ref_span", "ref_leg", "canyon_leg"],
          gag: "tiny",
          impliedValue: 1.8,
          message: "Ratio inverted! w / 7 = 5 / 20 shrinks the mighty canyon into a 1.8 m ditch! Flip the right ratio."
        },
        {
          triple: ["canyon_leg", "ref_leg", "ref_span"],
          gag: "tiny",
          impliedValue: 14.3,
          message: "Ratio inverted! Keep corresponding sides in strict order: Span over Leg on both sides."
        },
        {
          triple: ["ref_leg", "canyon_leg", "ref_span"],
          gag: "giant",
          impliedValue: 57,
          message: "Sides mismatched! Your mesa pillar rockets upward from a skewed baseline ratio!"
        },
        {
          triple: ["ref_leg", "ref_span", "canyon_leg"],
          gag: "tiny",
          impliedValue: 1.8,
          message: "Sides mismatched! Match Canyon Width with Reference Span in strict corresponding order."
        }
      ],
      solveHint: "Scale factor: 20 \xF7 5 = 4. Now multiply Reference Span (7 m) \xD7 4.",
      stampText: "28 m VERIFIED"
    },
    {
      id: "lighthouse",
      index: 2,
      name: "Beacon Point Lighthouse",
      subtitle: "Ground Mirror Calibration",
      methodBadge: "Ground Mirror",
      bgKey: "bg_lighthouse",
      landmarkKey: "lighthouse",
      usesMirror: true,
      theorem: "SSS",
      theoremPrompt: "At the ground mirror, all three sides of the calibration triangle (6 m, 8 m, 10 m) are exactly double the sighting frame (3 m, 4 m, 5 m), with no angles marked. Which theorem proves similarity?",
      theoremExplanation: "SSS verified! All three side ratios equal 2 (6/3 = 8/4 = 10/5), locking the ground-mirror reflection ratio to measure the full tower!",
      theoremHints: {
        AA: "Lens off-axis! No angle degrees are marked on the mirror calibration triangles\u2014look at the three side pairs.",
        SAS: "Lens off-axis! No included angle is marked here\u2014instead, all three side lengths of both triangles are known!",
        SSS: "Correct! All three corresponding side pairs share the exact same ratio."
      },
      unknownName: "Tower Height (h)",
      unknownVar: "h",
      unit: "m",
      answer: 24,
      tiles: [
        {
          id: "sight_h",
          label: "Sight Height (4 m)",
          shortLabel: "4",
          value: 4,
          unit: "m",
          triangle: "ref",
          role: "vertical"
        },
        {
          id: "mirror_d",
          label: "Mirror-to-Base (18 m)",
          shortLabel: "18",
          value: 18,
          unit: "m",
          triangle: "target",
          role: "horizontal"
        },
        {
          id: "ref_d",
          label: "Mirror-to-Rig (3 m)",
          shortLabel: "3",
          value: 3,
          unit: "m",
          triangle: "ref",
          role: "horizontal"
        }
      ],
      validProportions: [
        ["sight_h", "mirror_d", "ref_d"],
        // h / 4 = 18 / 3
        ["mirror_d", "sight_h", "ref_d"]
        // h / 18 = 4 / 3
      ],
      invertedGags: [
        {
          triple: ["sight_h", "ref_d", "mirror_d"],
          gag: "tiny",
          impliedValue: 0.7,
          message: "Ratio inverted! h / 4 = 3 / 18 shrinks the coastal lighthouse into a 0.7 m garden lantern! Flip the right ratio."
        },
        {
          triple: ["mirror_d", "ref_d", "sight_h"],
          gag: "tiny",
          impliedValue: 13.5,
          message: "Ratio inverted! Keep Tower Height over Mirror Distance matched with Sight Height over Rig Distance."
        },
        {
          triple: ["ref_d", "mirror_d", "sight_h"],
          gag: "giant",
          impliedValue: 48,
          message: "Sides mismatched! The lighthouse shoots into the clouds! Pair Height with Sight Height first."
        },
        {
          triple: ["ref_d", "sight_h", "mirror_d"],
          gag: "tiny",
          impliedValue: 0.7,
          message: "Sides mismatched! Match corresponding vertical and horizontal legs in strict order."
        }
      ],
      solveHint: "Scale factor: 18 \xF7 3 = 6. Now multiply Sight Height (4 m) \xD7 6.",
      stampText: "24 m VERIFIED"
    }
  ];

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
  var SurveyAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "shadow_transit_surveyor_mute",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_expedition.mp3",
        click: "assets/audio/sfx_click.wav",
        lock: "assets/audio/sfx_lock.wav",
        stamp: "assets/audio/sfx_stamp.wav",
        crack: "assets/audio/sfx_crack.wav",
        quake: "assets/audio/sfx_quake.wav",
        boing: "assets/audio/sfx_boing.wav",
        recalibrate: "assets/audio/sfx_recalibrate.wav",
        chime: "assets/audio/sfx_chime.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.unlock();
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var surveyAudio = new SurveyAudio();

  // src/scenes/SurveyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/scenes/SurveyScene.ts
  var SurveyScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    screenMode = "title";
    stage = STAGES[0];
    step = "verify";
    crackLevel = 0;
    quakeActive = false;
    monumentScaleFactor = 1;
    dashOffset = 0;
    elapsed = 0;
    highlightTheorem = null;
    stampVisible = false;
    // Display objects recreated on create()
    bgImage;
    surveyorSprite;
    landmarkSprite;
    mirrorSprite;
    geoGfx;
    lensGfx;
    dustGfx;
    stampContainer;
    stampRect;
    stampLabel;
    labelPool = [];
    dustMotes = [];
    confetti = [];
    baseLandmarkScale = 0.5;
    currentLandmarkMultiplier = 1;
    landmarkTween = null;
    constructor() {
      super({ key: "SurveyScene" });
    }
    preload() {
      this.load.image("bg_pagoda", "assets/backgrounds/bg_pagoda.png");
      this.load.image("bg_canyon", "assets/backgrounds/bg_canyon.png");
      this.load.image("bg_lighthouse", "assets/backgrounds/bg_lighthouse.png");
      this.load.image("pagoda", "assets/sprites/pagoda.png");
      this.load.image("canyon_arch", "assets/sprites/canyon_arch.png");
      this.load.image("lighthouse", "assets/sprites/lighthouse.png");
      this.load.image("surveyor", "assets/sprites/surveyor.png");
      this.load.image("ground_mirror", "assets/sprites/ground_mirror.png");
    }
    create() {
      this.crackLevel = 0;
      this.quakeActive = false;
      this.monumentScaleFactor = 1;
      this.currentLandmarkMultiplier = 1;
      this.stampVisible = false;
      this.confetti = [];
      this.labelPool = [];
      const { width, height } = this.scale;
      this.bgImage = this.add.image(width / 2, height / 2, this.stage.bgKey).setDepth(0);
      this.geoGfx = this.add.graphics().setDepth(12);
      this.landmarkSprite = this.add.image(width * 0.55, height * 0.78, this.stage.landmarkKey).setOrigin(0.5, 1).setDepth(8);
      this.mirrorSprite = this.add.image(width * 0.35, height * 0.79, "ground_mirror").setOrigin(0.5, 0.9).setDepth(9).setVisible(false);
      this.surveyorSprite = this.add.image(width * 0.14, height * 0.8, "surveyor").setOrigin(0.5, 1).setDepth(10);
      this.dustGfx = this.add.graphics().setDepth(15);
      this.lensGfx = this.add.graphics().setDepth(25);
      this.stampContainer = this.add.container(width * 0.35, height * 0.25).setDepth(28).setVisible(false);
      this.stampRect = this.add.graphics();
      this.stampLabel = this.add.text(0, 0, "18 m VERIFIED", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#9f2c1c"
      }).setOrigin(0.5);
      this.stampContainer.add([this.stampRect, this.stampLabel]);
      this.stampContainer.setAngle(-7);
      this.dustMotes = [];
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 6 + Math.random() * 12,
          vy: -3 + Math.random() * 6,
          r: 1.4 + Math.random() * 2.2,
          a: 0.2 + Math.random() * 0.35
        });
      }
      for (let i = 0; i < 12; i++) {
        const bg = this.add.graphics().setDepth(18).setVisible(false);
        const text = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#2b2118"
        }).setOrigin(0.5).setDepth(19).setVisible(false);
        this.labelPool.push({ bg, text });
      }
      this.input.on("pointerdown", () => {
        if (this.crackLevel > 0 && this.screenMode === "playing") {
          this.bus.emit("lensClick");
        }
      });
      const onResize = () => this.layoutScene();
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.layoutScene();
      this.bus.emit("ready");
    }
    setMode(screen) {
      this.screenMode = screen;
      this.layoutScene();
    }
    loadStage(stage, step) {
      this.stage = stage;
      this.step = step;
      this.crackLevel = 0;
      this.quakeActive = false;
      this.stampVisible = false;
      this.confetti = [];
      this.monumentScaleFactor = 1;
      this.currentLandmarkMultiplier = 1;
      if (this.landmarkTween) {
        this.landmarkTween.stop();
        this.landmarkTween = null;
      }
      if (!this.bgImage) return;
      this.bgImage.setTexture(stage.bgKey);
      this.landmarkSprite.setTexture(stage.landmarkKey);
      this.mirrorSprite.setVisible(stage.usesMirror);
      this.stampContainer.setVisible(false);
      this.layoutScene();
    }
    setStep(step) {
      this.step = step;
      if (step !== "complete") {
        this.stampVisible = false;
        this.stampContainer?.setVisible(false);
      }
      this.drawGeometry();
    }
    setCrackLevel(level) {
      this.crackLevel = Math.max(0, Math.min(3, level));
      this.drawLensAndCracks();
    }
    setQuake(active) {
      this.quakeActive = active;
      if (!active && this.cameras?.main) {
        this.cameras.main.setScroll(0, 0);
      }
    }
    setHighlightTheorem(theorem) {
      this.highlightTheorem = theorem;
      this.drawGeometry();
    }
    animateMonumentScale(targetMultiplier) {
      this.monumentScaleFactor = targetMultiplier;
      if (!this.landmarkSprite) return;
      if (this.landmarkTween) {
        this.landmarkTween.stop();
      }
      const startVal = this.currentLandmarkMultiplier;
      const proxy = { val: startVal };
      this.landmarkTween = this.tweens.add({
        targets: proxy,
        val: targetMultiplier,
        duration: 620,
        ease: "Back.easeOut",
        onUpdate: () => {
          this.currentLandmarkMultiplier = proxy.val;
          this.applyLandmarkTransform();
        }
      });
    }
    showVerifiedStamp(text) {
      this.stampVisible = true;
      if (!this.stampContainer) return;
      const { playW, height } = this.getPlayBounds();
      this.stampLabel.setText(text);
      const padX = 22;
      const padY = 12;
      const w = this.stampLabel.width + padX * 2;
      const h = this.stampLabel.height + padY * 2;
      this.stampRect.clear();
      this.stampRect.fillStyle(16445918, 0.94);
      this.stampRect.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.stampRect.lineStyle(4, 10431516, 1);
      this.stampRect.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.stampRect.lineStyle(1.5, 10431516, 0.7);
      this.stampRect.strokeRoundedRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 5);
      this.stampContainer.setPosition(playW * 0.5, Math.max(104, height * 0.23));
      this.stampContainer.setScale(1.8);
      this.stampContainer.setAlpha(0);
      this.stampContainer.setVisible(true);
      this.tweens.add({
        targets: this.stampContainer,
        scale: 1,
        alpha: 1,
        duration: 280,
        ease: "Back.easeOut"
      });
      const colors = [14263361, 12077613, 3894860, 2055306, 16445918];
      const cx = playW * 0.55;
      const cy = height * 0.34;
      for (let i = 0; i < 36; i++) {
        const ang = Math.PI * 2 * i / 36 + (Math.random() - 0.5) * 0.35;
        const spd = 85 + Math.random() * 175;
        this.confetti.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 70,
          r: 3 + Math.random() * 3.5,
          color: colors[i % colors.length],
          life: 1.1 + Math.random() * 0.7
        });
      }
    }
    getPlayerPosition() {
      return {
        x: Math.round(this.surveyorSprite?.x ?? 0),
        y: Math.round(this.surveyorSprite?.y ?? 0)
      };
    }
    getMonumentScale() {
      return Math.round(this.monumentScaleFactor * 100) / 100;
    }
    stepSim(seconds) {
      const dt = Math.max(0, Math.min(seconds, 0.25));
      this.updateFrame(dt);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.updateFrame(dt);
    }
    updateFrame(dt) {
      this.elapsed += dt;
      this.dashOffset = (this.dashOffset + dt * 28) % 24;
      if (this.quakeActive && this.cameras?.main) {
        const sx = Math.sin(this.elapsed * 30) * 3.6 + Math.sin(this.elapsed * 19) * 1.4;
        const sy = Math.cos(this.elapsed * 24) * 2.4;
        this.cameras.main.setScroll(sx, sy);
      } else if (this.cameras?.main) {
        this.cameras.main.setScroll(0, 0);
      }
      if (this.surveyorSprite) {
        const baseScale = this.getSurveyorScale();
        this.surveyorSprite.setScale(baseScale, baseScale * (1 + Math.sin(this.elapsed * 2.3) * 9e-3));
      }
      this.updateParticles(dt);
      if (this.screenMode === "playing") {
        this.drawGeometry();
      }
    }
    getPlayBounds() {
      const width = this.scale.width;
      const height = this.scale.height;
      const panelReserve = this.screenMode === "playing" ? height <= 500 ? Math.min(334, width * 0.44) : Math.min(388, width * 0.42) : 0;
      const playW = Math.max(320, width - panelReserve);
      const groundY = height * (height <= 500 ? 0.85 : 0.8);
      return { width, height, playW, groundY };
    }
    getSurveyorScale() {
      const { height } = this.getPlayBounds();
      return import_phaser.default.Math.Clamp(height * 0.26 / 512, 0.19, 0.44);
    }
    layoutScene() {
      if (!this.bgImage) return;
      const { width, height, playW, groundY } = this.getPlayBounds();
      const bgScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
      this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);
      const survScale = this.getSurveyorScale();
      const survX = playW * (this.stage.id === "canyon" ? 0.14 : 0.16);
      const survY = groundY + (height <= 500 ? 6 : 12);
      this.surveyorSprite.setPosition(survX, survY).setScale(survScale);
      const targetH = height * (height <= 500 ? 0.52 : 0.56);
      this.baseLandmarkScale = import_phaser.default.Math.Clamp(targetH / 512, 0.34, 0.92);
      const landmarkX = this.stage.id === "canyon" ? playW * 0.78 : this.stage.id === "lighthouse" ? playW * 0.79 : playW * 0.75;
      const landmarkY = this.stage.id === "canyon" ? groundY - height * 0.04 : groundY;
      this.landmarkSprite.setPosition(landmarkX, landmarkY);
      this.applyLandmarkTransform();
      const mirrorScale = import_phaser.default.Math.Clamp(height * 0.11 / 256, 0.18, 0.36);
      this.mirrorSprite.setPosition(playW * 0.43, groundY + 4).setScale(mirrorScale).setVisible(this.stage.usesMirror);
      if (this.stampVisible) {
        this.stampContainer.setPosition(playW * 0.5, Math.max(104, height * 0.23));
      }
      this.drawGeometry();
      this.drawLensAndCracks();
    }
    applyLandmarkTransform() {
      if (!this.landmarkSprite) return;
      const s = this.baseLandmarkScale * this.currentLandmarkMultiplier;
      const sx = this.currentLandmarkMultiplier > 1.35 ? this.baseLandmarkScale * (1 + (this.currentLandmarkMultiplier - 1) * 0.28) : s;
      this.landmarkSprite.setScale(sx, s);
    }
    hideLabels() {
      for (const entry of this.labelPool) {
        entry.bg.setVisible(false);
        entry.text.setVisible(false);
      }
    }
    drawLabel(idx, x, y, textStr, accent = 12092461, textColor = "#2b2118") {
      if (idx >= this.labelPool.length) return;
      const { bg, text } = this.labelPool[idx];
      text.setText(textStr).setColor(textColor).setPosition(x, y).setVisible(true);
      const w = text.width + 14;
      const h = text.height + 6;
      bg.clear();
      bg.fillStyle(16445918, 0.94);
      bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      bg.lineStyle(1.8, accent, 0.95);
      bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      bg.setVisible(true);
    }
    drawDashedLine(g, x1, y1, x2, y2, color, width = 2.5, alpha = 0.95) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      const ux = dx / dist;
      const uy = dy / dist;
      const dash = 10;
      const gap = 8;
      const stride = dash + gap;
      g.lineStyle(width, color, alpha);
      for (let d = -(this.dashOffset % stride); d < dist; d += stride) {
        const s = Math.max(0, d);
        const e = Math.min(dist, d + dash);
        if (e > s) {
          g.beginPath();
          g.moveTo(x1 + ux * s, y1 + uy * s);
          g.lineTo(x1 + ux * e, y1 + uy * e);
          g.strokePath();
        }
      }
    }
    drawRightAngle(g, x, y, size, dirX, dirY, color) {
      g.lineStyle(2, color, 0.95);
      g.beginPath();
      g.moveTo(x + dirX * size, y);
      g.lineTo(x + dirX * size, y + dirY * size);
      g.lineTo(x, y + dirY * size);
      g.strokePath();
    }
    drawGeometry() {
      if (!this.geoGfx) return;
      this.geoGfx.clear();
      this.hideLabels();
      if (this.screenMode !== "playing") return;
      const { playW, height, groundY } = this.getPlayBounds();
      const g = this.geoGfx;
      const gold = 13933098;
      const indigo = 2055306;
      const terracotta = 12077613;
      const ink = 2826520;
      const showAnswer = this.step === "complete";
      if (this.stage.id === "pagoda") {
        const rodX = playW * 0.28;
        const rodH = Math.min(82, height * 0.14);
        const rodShadW = Math.min(106, playW * 0.14);
        g.fillStyle(gold, 0.18);
        g.fillTriangle(rodX, groundY, rodX, groundY - rodH, rodX + rodShadW, groundY);
        g.lineStyle(4, 7029795, 1);
        g.beginPath();
        g.moveTo(rodX, groundY);
        g.lineTo(rodX, groundY - rodH);
        g.strokePath();
        g.lineStyle(3.5, gold, 1);
        g.beginPath();
        g.moveTo(rodX, groundY);
        g.lineTo(rodX + rodShadW, groundY);
        g.strokePath();
        this.drawDashedLine(g, rodX, groundY - rodH, rodX + rodShadW, groundY, gold, 2.5);
        this.drawRightAngle(g, rodX, groundY, 12, 1, -1, this.highlightTheorem === "AA" ? terracotta : ink);
        g.lineStyle(2.5, terracotta, 0.95);
        g.beginPath();
        g.arc(rodX + rodShadW, groundY, 24, Math.PI, Math.PI + Math.atan2(rodH, rodShadW), false);
        g.strokePath();
        const pagX = this.landmarkSprite.x;
        const pagTopY = groundY - Math.max(52, this.landmarkSprite.displayHeight * 0.92);
        const pagShadX = Math.max(rodX + rodShadW + 24, pagX - playW * 0.26);
        g.fillStyle(indigo, 0.16);
        g.fillTriangle(pagX, groundY, pagX, pagTopY, pagShadX, groundY);
        g.lineStyle(3, indigo, 0.95);
        g.beginPath();
        g.moveTo(pagX, groundY);
        g.lineTo(pagX, pagTopY);
        g.strokePath();
        g.lineStyle(4, indigo, 1);
        g.beginPath();
        g.moveTo(pagX, groundY);
        g.lineTo(pagShadX, groundY);
        g.strokePath();
        this.drawDashedLine(g, pagX, pagTopY, pagShadX, groundY, indigo, 2.8);
        this.drawRightAngle(g, pagX, groundY, 14, -1, -1, this.highlightTheorem === "AA" ? terracotta : indigo);
        g.lineStyle(2.5, terracotta, 0.95);
        g.beginPath();
        g.arc(pagShadX, groundY, 28, -Math.atan2(groundY - pagTopY, pagX - pagShadX), 0, false);
        g.strokePath();
        this.drawLabel(0, rodX - 28, groundY - rodH * 0.55, "2 m", gold);
        this.drawLabel(1, rodX + rodShadW * 0.5, groundY + 22, "3 m", gold);
        this.drawLabel(2, rodX + rodShadW - 22, groundY - 26, "34\xB0", terracotta, "#8e2d18");
        this.drawLabel(
          3,
          pagX + 46,
          (groundY + pagTopY) * 0.5,
          showAnswer ? "h = 18 m" : "h = ?",
          indigo,
          "#144266"
        );
        this.drawLabel(4, (pagX + pagShadX) * 0.5, groundY + 22, "27 m", indigo, "#144266");
        this.drawLabel(5, pagShadX + 36, groundY - 26, "34\xB0", terracotta, "#8e2d18");
      } else if (this.stage.id === "canyon") {
        const vx = playW * 0.36;
        const vy = groundY - height * 0.14;
        const r1x = playW * 0.21;
        const r1y = groundY - height * 0.31;
        const r2x = playW * 0.22;
        const r2y = groundY - height * 0.02;
        g.fillStyle(gold, 0.2);
        g.fillTriangle(vx, vy, r1x, r1y, r2x, r2y);
        g.lineStyle(3, gold, 1);
        g.strokeTriangle(vx, vy, r1x, r1y, r2x, r2y);
        this.drawDashedLine(g, r1x, r1y, r2x, r2y, terracotta, 2.5);
        const c1x = this.landmarkSprite.x - 16;
        const c1y = Math.max(96, this.landmarkSprite.y - this.landmarkSprite.displayHeight * 0.82);
        const c2x = this.landmarkSprite.x - 16;
        const c2y = this.landmarkSprite.y - 10;
        g.fillStyle(indigo, 0.16);
        g.fillTriangle(vx, vy, c1x, c1y, c2x, c2y);
        this.drawDashedLine(g, vx, vy, c1x, c1y, indigo, 2.8);
        this.drawDashedLine(g, vx, vy, c2x, c2y, indigo, 2.8);
        g.lineStyle(3.5, indigo, 1);
        g.beginPath();
        g.moveTo(c1x, c1y);
        g.lineTo(c2x, c2y);
        g.strokePath();
        g.lineStyle(2.8, terracotta, 1);
        g.beginPath();
        g.arc(vx, vy, 24, Math.PI * 0.72, Math.PI * 1.24, false);
        g.strokePath();
        g.beginPath();
        g.arc(vx, vy, 26, -0.46, 0.32, false);
        g.strokePath();
        this.drawLabel(0, (vx + r1x) * 0.5, (vy + r1y) * 0.5 - 14, "5 m", gold);
        this.drawLabel(1, (vx + r2x) * 0.5, (vy + r2y) * 0.5 + 16, "8 m", gold);
        this.drawLabel(2, r1x - 24, (r1y + r2y) * 0.5, "7 m", gold);
        this.drawLabel(3, vx, vy - 28, "60\xB0 = 60\xB0", terracotta, "#8e2d18");
        this.drawLabel(4, (vx + c1x) * 0.5, (vy + c1y) * 0.5 - 16, "20 m", indigo, "#144266");
        this.drawLabel(5, (vx + c2x) * 0.5, (vy + c2y) * 0.5 + 18, "32 m", indigo, "#144266");
        this.drawLabel(
          6,
          c1x + 42,
          (c1y + c2y) * 0.5,
          showAnswer ? "w = 28 m" : "w = ?",
          indigo,
          "#144266"
        );
      } else {
        const mirX = this.mirrorSprite.x;
        const mirY = groundY;
        const rigX = playW * 0.25;
        const rigTopY = groundY - Math.min(110, height * 0.19);
        g.fillStyle(gold, 0.2);
        g.fillTriangle(rigX, mirY, rigX, rigTopY, mirX, mirY);
        g.lineStyle(3, gold, 1);
        g.beginPath();
        g.moveTo(rigX, mirY);
        g.lineTo(rigX, rigTopY);
        g.moveTo(rigX, mirY);
        g.lineTo(mirX, mirY);
        g.strokePath();
        this.drawDashedLine(g, rigX, rigTopY, mirX, mirY, gold, 2.5);
        const lhX = this.landmarkSprite.x;
        const lhTopY = Math.max(84, groundY - this.landmarkSprite.displayHeight * 0.94);
        if (this.step === "verify") {
          const calX = mirX + (lhX - mirX) * 0.58;
          const calTopY = groundY - (groundY - rigTopY) * 1.68;
          g.fillStyle(indigo, 0.18);
          g.fillTriangle(mirX, mirY, calX, mirY, calX, calTopY);
          g.lineStyle(3, indigo, 1);
          g.beginPath();
          g.moveTo(mirX, mirY);
          g.lineTo(calX, mirY);
          g.lineTo(calX, calTopY);
          g.strokePath();
          this.drawDashedLine(g, mirX, mirY, calX, calTopY, indigo, 2.8);
          this.drawLabel(0, rigX - 24, (mirY + rigTopY) * 0.5, "4 m", gold);
          this.drawLabel(1, (rigX + mirX) * 0.5, mirY + 22, "3 m", gold);
          this.drawLabel(2, (rigX + mirX) * 0.5 + 8, (rigTopY + mirY) * 0.5 - 14, "5 m", gold);
          this.drawLabel(3, (mirX + calX) * 0.5, mirY + 22, "6 m", indigo, "#144266");
          this.drawLabel(4, calX + 28, (mirY + calTopY) * 0.5, "8 m", indigo, "#144266");
          this.drawLabel(5, (mirX + calX) * 0.5 - 10, (mirY + calTopY) * 0.5 - 16, "10 m", indigo, "#144266");
        } else {
          g.fillStyle(indigo, 0.16);
          g.fillTriangle(mirX, mirY, lhX, mirY, lhX, lhTopY);
          g.lineStyle(3.5, indigo, 1);
          g.beginPath();
          g.moveTo(mirX, mirY);
          g.lineTo(lhX, mirY);
          g.lineTo(lhX, lhTopY);
          g.strokePath();
          this.drawDashedLine(g, mirX, mirY, lhX, lhTopY, indigo, 2.8);
          this.drawLabel(0, rigX - 24, (mirY + rigTopY) * 0.5, "4 m", gold);
          this.drawLabel(1, (rigX + mirX) * 0.5, mirY + 22, "3 m", gold);
          this.drawLabel(2, (mirX + lhX) * 0.5, mirY + 22, "18 m", indigo, "#144266");
          this.drawLabel(
            3,
            lhX + 44,
            (mirY + lhTopY) * 0.5,
            showAnswer ? "h = 24 m" : "h = ?",
            indigo,
            "#144266"
          );
        }
      }
    }
    drawLensAndCracks() {
      if (!this.lensGfx) return;
      const g = this.lensGfx;
      g.clear();
      const { width, height, playW } = this.getPlayBounds();
      g.lineStyle(2.5, 12092461, 0.45);
      const m = 10;
      const b = 22;
      g.beginPath();
      g.moveTo(m, m + b);
      g.lineTo(m, m);
      g.lineTo(m + b, m);
      g.moveTo(m, height - m - b);
      g.lineTo(m, height - m);
      g.lineTo(m + b, height - m);
      g.strokePath();
      if (this.crackLevel <= 0) return;
      const ox = playW * 0.12;
      const oy = height * 0.22;
      const branches = [
        [
          [ox, oy],
          [ox + 54, oy + 32],
          [ox + 128, oy + 46],
          [ox + 195, oy + 92]
        ],
        [
          [ox + 54, oy + 32],
          [ox + 78, oy + 98],
          [ox + 112, oy + 165]
        ],
        [
          [ox + 128, oy + 46],
          [ox + 186, oy + 18],
          [ox + 265, oy + 38],
          [ox + 335, oy + 15]
        ],
        [
          [playW * 0.88, height * 0.18],
          [playW * 0.78, height * 0.3],
          [playW * 0.66, height * 0.35],
          [playW * 0.56, height * 0.48]
        ],
        [
          [playW * 0.78, height * 0.3],
          [playW * 0.82, height * 0.46],
          [playW * 0.72, height * 0.58]
        ]
      ];
      const count = this.crackLevel === 1 ? 2 : this.crackLevel === 2 ? 4 : branches.length;
      g.fillStyle(16777215, 0.04 * this.crackLevel);
      g.fillRect(0, 0, width, height);
      for (let i = 0; i < count; i++) {
        const pts = branches[i];
        g.lineStyle(3.2, 2826520, 0.55);
        g.beginPath();
        g.moveTo(pts[0][0] + 1, pts[0][1] + 1);
        for (let j = 1; j < pts.length; j++) g.lineTo(pts[j][0] + 1, pts[j][1] + 1);
        g.strokePath();
        g.lineStyle(1.8, 16775920, 0.92);
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (let j = 1; j < pts.length; j++) g.lineTo(pts[j][0], pts[j][1]);
        g.strokePath();
      }
    }
    updateParticles(dt) {
      if (!this.dustGfx) return;
      const g = this.dustGfx;
      g.clear();
      const { width, height } = this.scale;
      for (const m of this.dustMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt + Math.sin(this.elapsed + m.x * 0.01) * 4 * dt;
        if (m.x > width + 10) m.x = -10;
        if (m.y < -10) m.y = height + 10;
        if (m.y > height + 10) m.y = -10;
        g.fillStyle(16774614, m.a);
        g.fillCircle(m.x, m.y, m.r);
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 260 * dt;
        c.life -= dt;
        if (c.life <= 0) {
          this.confetti.splice(i, 1);
          continue;
        }
        g.fillStyle(c.color, Math.min(1, c.life));
        g.fillRect(c.x - c.r, c.y - c.r * 0.6, c.r * 2, c.r * 1.2);
      }
    }
  };

  // src/ui/SurveyHud.ts
  var SurveyHud = class {
    callbacks;
    stage = null;
    step = "verify";
    // Step 2 state
    slots = [null, null, null];
    activeSlot = 0;
    // Step 3 state
    inputStr = "";
    // Cached elements
    topBar = document.getElementById("top-bar");
    siteBadge = document.getElementById("hud-site-badge");
    siteName = document.getElementById("hud-site-name");
    hudScore = document.getElementById("hud-score");
    btnMute = document.getElementById("btn-mute");
    btnRecalibrate = document.getElementById("btn-recalibrate");
    notebookCard = document.getElementById("notebook-card");
    chip1 = document.getElementById("chip-1");
    chip2 = document.getElementById("chip-2");
    chip3 = document.getElementById("chip-3");
    panelTitle = document.getElementById("panel-title");
    panelDesc = document.getElementById("panel-desc");
    step1Body = document.getElementById("step-1-body");
    step2Body = document.getElementById("step-2-body");
    step3Body = document.getElementById("step-3-body");
    stepCompleteBody = document.getElementById("step-complete-body");
    unknownLabel = document.getElementById("unknown-label");
    slotButtons = [
      document.getElementById("slot-0"),
      document.getElementById("slot-1"),
      document.getElementById("slot-2")
    ];
    tileBank = document.getElementById("tile-bank");
    btnClearSlots = document.getElementById("btn-clear-slots");
    btnCheckRatio = document.getElementById("btn-check-ratio");
    lockedEq = document.getElementById("locked-eq");
    answerValue = document.getElementById("answer-value");
    answerUnit = document.getElementById("answer-unit");
    btnSubmitAnswer = document.getElementById("btn-submit-answer");
    btnNextStage = document.getElementById("btn-next-stage");
    feedbackBox = document.getElementById("feedback-box");
    titleModal = document.getElementById("title-modal");
    btnStart = document.getElementById("btn-start");
    summaryModal = document.getElementById("summary-modal");
    summaryRank = document.getElementById("summary-rank");
    summarySubtitle = document.getElementById("summary-subtitle");
    ledgerList = document.getElementById("ledger-list");
    summaryScore = document.getElementById("summary-score");
    summaryBest = document.getElementById("summary-best");
    btnReplay = document.getElementById("btn-replay");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onStart();
      });
      this.btnReplay.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onReplay();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
      });
      this.btnRecalibrate.addEventListener("click", () => {
        this.callbacks.onRecalibrate();
      });
      const theoremBtns = document.querySelectorAll(".theorem-btn");
      theoremBtns.forEach((btn) => {
        const theorem = btn.dataset.theorem;
        btn.addEventListener("click", () => {
          this.callbacks.onUiClick();
          this.callbacks.onSelectTheorem(theorem);
        });
        btn.addEventListener("pointerenter", () => this.callbacks.onHoverTheorem(theorem));
        btn.addEventListener("pointerleave", () => this.callbacks.onHoverTheorem(null));
      });
      this.slotButtons.forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          this.callbacks.onUiClick();
          if (this.slots[idx] !== null) {
            this.slots[idx] = null;
            this.activeSlot = idx;
            this.renderProportionUI();
          } else {
            this.activeSlot = idx;
            this.renderProportionUI();
          }
        });
      });
      this.btnClearSlots.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.slots = [null, null, null];
        this.activeSlot = 0;
        this.renderProportionUI();
      });
      this.btnCheckRatio.addEventListener("click", () => {
        if (this.slots.some((s) => s === null)) {
          this.showFeedback("Fill all three ratio slots first by tapping the side tiles.", "warn");
          return;
        }
        this.callbacks.onSubmitProportion([this.slots[0], this.slots[1], this.slots[2]]);
      });
      const keyBtns = document.querySelectorAll("#keypad-grid .key-btn");
      keyBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.callbacks.onUiClick();
          this.handleKey(btn.dataset.key || "");
        });
      });
      this.btnSubmitAnswer.addEventListener("click", () => {
        const num = Number(this.inputStr);
        if (!this.inputStr || !Number.isFinite(num)) {
          this.showFeedback("Enter a number using the brass keypad or your keyboard.", "warn");
          return;
        }
        this.callbacks.onSubmitAnswer(num);
      });
      this.btnNextStage.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onNextStage();
      });
      window.addEventListener("keydown", (e) => {
        if (!this.titleModal.classList.contains("hidden") && !this.btnStart.disabled) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.callbacks.onStart();
          }
          return;
        }
        if (this.step === "solve") {
          if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            this.callbacks.onUiClick();
            this.handleKey(e.key);
          } else if (e.key === "Backspace") {
            e.preventDefault();
            this.callbacks.onUiClick();
            this.handleKey("back");
          } else if (e.key === "Enter") {
            e.preventDefault();
            this.btnSubmitAnswer.click();
          }
        } else if (this.step === "complete" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.callbacks.onNextStage();
        }
      });
    }
    setReady(isMuted) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Begin Survey";
      this.btnMute.textContent = isMuted ? "Audio: Off" : "Audio: On";
    }
    showTitle() {
      this.titleModal.classList.remove("hidden");
      this.summaryModal.classList.add("hidden");
      this.topBar.classList.add("hidden");
      this.notebookCard.classList.add("hidden");
    }
    showPlaying() {
      this.titleModal.classList.add("hidden");
      this.summaryModal.classList.add("hidden");
      this.topBar.classList.remove("hidden");
      this.notebookCard.classList.remove("hidden");
    }
    showSummary(stages, score, bestScore, mistakes) {
      this.titleModal.classList.add("hidden");
      this.topBar.classList.add("hidden");
      this.notebookCard.classList.add("hidden");
      this.summaryModal.classList.remove("hidden");
      const rank = mistakes === 0 ? "Royal Master Cartographer" : mistakes <= 2 ? "Senior Field Geometer" : "Expedition Surveyor";
      this.summaryRank.textContent = rank;
      this.summarySubtitle.textContent = mistakes === 0 ? "Flawless optics! Every triangle similarity and proportion verified without a single lens crack." : "All three heritage landmarks verified and stamped in the Royal Survey Archive.";
      this.ledgerList.innerHTML = "";
      for (const st of stages) {
        const row = document.createElement("div");
        row.className = "ledger-row";
        row.innerHTML = `
        <div>
          <strong>${st.name}</strong><br />
          <span style="font-size:13px; color:#5d4a36;">${st.methodBadge} \xB7 ${st.theorem} Similarity</span>
        </div>
        <span class="ledger-stamp">${st.answer} ${st.unit}</span>
      `;
        this.ledgerList.appendChild(row);
      }
      this.summaryScore.textContent = `Score: ${score}`;
      this.summaryBest.textContent = `Best: ${bestScore}`;
    }
    updateScore(score) {
      this.hudScore.textContent = `Score: ${score}`;
    }
    setCrackVisible(cracked) {
      this.btnRecalibrate.style.display = cracked ? "inline-flex" : "none";
    }
    setStage(stage, totalStages) {
      this.stage = stage;
      this.slots = [null, null, null];
      this.activeSlot = 0;
      this.inputStr = "";
      this.siteBadge.textContent = `Site ${stage.index + 1} / ${totalStages}`;
      this.siteName.textContent = stage.name;
      this.unknownLabel.textContent = stage.unknownName;
      this.answerUnit.textContent = stage.unit === "m" ? "meters" : stage.unit;
      this.btnNextStage.textContent = stage.index + 1 < totalStages ? "Next Landmark \u2192" : "View Expedition Log \u2192";
      this.buildTileBank(stage);
      this.setStep("verify");
      this.clearFeedback();
    }
    setStep(step, lockedEquationText) {
      this.step = step;
      if (!this.stage) return;
      this.chip1.className = "step-chip" + (step === "verify" ? " active" : " done");
      this.chip2.className = "step-chip" + (step === "proportion" ? " active" : step === "solve" || step === "complete" ? " done" : "");
      this.chip3.className = "step-chip" + (step === "solve" ? " active" : step === "complete" ? " done" : "");
      this.step1Body.style.display = step === "verify" ? "block" : "none";
      this.step2Body.style.display = step === "proportion" ? "flex" : "none";
      this.step3Body.style.display = step === "solve" ? "flex" : "none";
      this.stepCompleteBody.style.display = step === "complete" ? "flex" : "none";
      if (step === "verify") {
        this.panelTitle.textContent = "Step 1 \xB7 Verify Similarity";
        this.panelDesc.textContent = this.stage.theoremPrompt;
      } else if (step === "proportion") {
        this.panelTitle.textContent = "Step 2 \xB7 Match Corresponding Sides";
        this.panelDesc.textContent = "Place the three side tiles in strict corresponding order to form a valid proportion.";
        this.renderProportionUI();
      } else if (step === "solve") {
        this.panelTitle.textContent = "Step 3 \xB7 Solve the Proportion";
        this.panelDesc.textContent = `Compute ${this.stage.unknownName} using the verified ratio below.`;
        this.lockedEq.textContent = lockedEquationText || "";
        this.inputStr = "";
        this.answerValue.textContent = "\u2014";
      } else if (step === "complete") {
        this.panelTitle.textContent = `${this.stage.name} Verified!`;
        this.panelDesc.textContent = `Survey log stamped at ${this.stage.answer} ${this.stage.unit}. Ready to pack the brass transit for the next site.`;
      }
    }
    showFeedback(message, kind) {
      this.feedbackBox.textContent = message;
      this.feedbackBox.className = `feedback-box show ${kind}`;
    }
    clearFeedback() {
      this.feedbackBox.className = "feedback-box";
      this.feedbackBox.textContent = "";
    }
    buildTileBank(stage) {
      this.tileBank.innerHTML = "";
      for (const tile of stage.tiles) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "side-tile";
        btn.dataset.tileId = tile.id;
        btn.textContent = tile.label;
        btn.addEventListener("click", () => {
          this.callbacks.onUiClick();
          this.placeTile(tile.id);
        });
        this.tileBank.appendChild(btn);
      }
    }
    placeTile(tileId) {
      const existingIdx = this.slots.indexOf(tileId);
      if (existingIdx !== -1) {
        this.slots[existingIdx] = null;
        this.activeSlot = existingIdx;
        this.renderProportionUI();
        return;
      }
      let target = this.activeSlot;
      if (this.slots[target] !== null) {
        const firstEmpty = this.slots.indexOf(null);
        target = firstEmpty !== -1 ? firstEmpty : target;
      }
      this.slots[target] = tileId;
      const nextEmpty = this.slots.indexOf(null);
      this.activeSlot = nextEmpty !== -1 ? nextEmpty : target;
      this.renderProportionUI();
    }
    renderProportionUI() {
      if (!this.stage) return;
      const tileMap = new Map(this.stage.tiles.map((t) => [t.id, t]));
      this.slotButtons.forEach((btn, idx) => {
        const tid = this.slots[idx];
        if (tid && tileMap.has(tid)) {
          btn.textContent = tileMap.get(tid).label;
          btn.classList.add("filled");
        } else {
          btn.textContent = "Tap a side";
          btn.classList.remove("filled");
        }
        btn.classList.toggle("active-slot", idx === this.activeSlot);
      });
      const bankBtns = this.tileBank.querySelectorAll(".side-tile");
      bankBtns.forEach((btn) => {
        const tid = btn.dataset.tileId || "";
        btn.classList.toggle("used", this.slots.includes(tid));
      });
    }
    handleKey(key) {
      if (key === "back") {
        this.inputStr = this.inputStr.slice(0, -1);
      } else if (key === "clear") {
        this.inputStr = "";
      } else if (/^[0-9]$/.test(key) && this.inputStr.length < 4) {
        this.inputStr += key;
      }
      this.answerValue.textContent = this.inputStr || "\u2014";
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    completedRuns: 0
  };
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const savedRaw = await loadState("shadow_transit_save_v1", DEFAULT_SAVE);
    let saveData = {
      schemaVersion: 1,
      bestScore: Number.isFinite(savedRaw?.bestScore) ? Number(savedRaw.bestScore) : 0,
      completedRuns: Number.isFinite(savedRaw?.completedRuns) ? Number(savedRaw.completedRuns) : 0
    };
    let screen = "title";
    let stageIndex = 0;
    let step = "verify";
    let score = 0;
    let stageMistakes = 0;
    let totalMistakes = 0;
    let crackLevel = 0;
    let quakeActive = false;
    const scene = new SurveyScene();
    const hud = new SurveyHud({
      onStart: () => startGame(),
      onReplay: () => startGame(),
      onSelectTheorem: (theorem) => handleSelectTheorem(theorem),
      onHoverTheorem: (theorem) => scene.setHighlightTheorem(theorem),
      onSubmitProportion: (slots) => handleSubmitProportion(slots),
      onSubmitAnswer: (val) => handleSubmitAnswer(val),
      onNextStage: () => handleNextStage(),
      onRecalibrate: () => handleRecalibrate(),
      onToggleMute: () => surveyAudio.toggleMute(),
      onUiClick: () => surveyAudio.play("click", { jitter: 0.06 })
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b2118",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    void surveyAudio.preload();
    scene.bus.on("ready", () => {
      hud.setReady(surveyAudio.isMuted());
      hud.showTitle();
      scene.loadStage(STAGES[0], "verify");
      scene.setMode("title");
    });
    scene.bus.on("lensClick", () => {
      handleRecalibrate();
    });
    function startGame() {
      surveyAudio.unlockAndStartBgm();
      screen = "playing";
      stageIndex = 0;
      step = "verify";
      score = 0;
      stageMistakes = 0;
      totalMistakes = 0;
      crackLevel = 0;
      quakeActive = false;
      hud.updateScore(score);
      hud.setCrackVisible(false);
      hud.showPlaying();
      loadCurrentStage();
    }
    function loadCurrentStage() {
      const stage = STAGES[stageIndex];
      step = "verify";
      stageMistakes = 0;
      crackLevel = 0;
      quakeActive = false;
      scene.setMode("playing");
      scene.loadStage(stage, "verify");
      hud.setCrackVisible(false);
      hud.setStage(stage, STAGES.length);
    }
    function handleRecalibrate() {
      if (crackLevel <= 0) return;
      crackLevel = 0;
      scene.setCrackLevel(0);
      hud.setCrackVisible(false);
      surveyAudio.play("recalibrate");
      hud.showFeedback("Brass optics recalibrated! Sightlines are crystal clear.", "ok");
    }
    function addLensCrack() {
      crackLevel = Math.min(3, crackLevel + 1);
      scene.setCrackLevel(crackLevel);
      hud.setCrackVisible(true);
      surveyAudio.play("crack");
    }
    function handleSelectTheorem(theorem) {
      if (screen !== "playing" || step !== "verify") return;
      const stage = STAGES[stageIndex];
      if (theorem === stage.theorem) {
        crackLevel = 0;
        scene.setCrackLevel(0);
        hud.setCrackVisible(false);
        surveyAudio.play("lock");
        step = "proportion";
        scene.setStep("proportion");
        hud.setStep("proportion");
        hud.showFeedback(stage.theoremExplanation, "ok");
      } else {
        stageMistakes++;
        totalMistakes++;
        addLensCrack();
        hud.showFeedback(stage.theoremHints[theorem], "warn");
      }
    }
    function handleSubmitProportion(slots) {
      if (screen !== "playing" || step !== "proportion") return;
      const stage = STAGES[stageIndex];
      const isValid = stage.validProportions.some(
        (vp) => vp[0] === slots[0] && vp[1] === slots[1] && vp[2] === slots[2]
      );
      if (isValid) {
        quakeActive = false;
        crackLevel = 0;
        scene.setQuake(false);
        scene.setCrackLevel(0);
        scene.animateMonumentScale(1);
        hud.setCrackVisible(false);
        surveyAudio.play("lock");
        const tileMap = new Map(stage.tiles.map((t) => [t.id, t]));
        const s0 = tileMap.get(slots[0]).shortLabel;
        const s1 = tileMap.get(slots[1]).shortLabel;
        const s2 = tileMap.get(slots[2]).shortLabel;
        const eqStr = `${stage.unknownVar} / ${s0}  =  ${s1} / ${s2}`;
        step = "solve";
        scene.setStep("solve");
        hud.setStep("solve", eqStr);
        hud.showFeedback("Proportion locked! Ground stabilized\u2014now solve for the measurement.", "ok");
        return;
      }
      stageMistakes++;
      totalMistakes++;
      quakeActive = true;
      scene.setQuake(true);
      surveyAudio.play("quake");
      surveyAudio.play("boing");
      const gag = stage.invertedGags.find(
        (g) => g.triple[0] === slots[0] && g.triple[1] === slots[1] && g.triple[2] === slots[2]
      );
      if (gag) {
        scene.animateMonumentScale(gag.gag === "tiny" ? 0.22 : 2.1);
        hud.showFeedback(gag.message, "warn");
      } else {
        scene.animateMonumentScale(0.35);
        addLensCrack();
        hud.showFeedback(
          "Proportion off! Match corresponding sides in strict order (Target / Reference = Target / Reference).",
          "warn"
        );
      }
    }
    function handleSubmitAnswer(value) {
      if (screen !== "playing" || step !== "solve") return;
      const stage = STAGES[stageIndex];
      if (Math.abs(value - stage.answer) < 0.01) {
        quakeActive = false;
        crackLevel = 0;
        scene.setQuake(false);
        scene.setCrackLevel(0);
        scene.animateMonumentScale(1);
        hud.setCrackVisible(false);
        const stagePoints = Math.max(150, 350 - stageMistakes * 50);
        score += stagePoints;
        hud.updateScore(score);
        step = "complete";
        scene.setStep("complete");
        scene.showVerifiedStamp(stage.stampText);
        hud.setStep("complete");
        hud.showFeedback(`Spot on! +${stagePoints} pts logged in the Royal Survey Archive.`, "ok");
        surveyAudio.play("stamp");
        setTimeout(() => surveyAudio.play("chime"), 140);
        return;
      }
      stageMistakes++;
      totalMistakes++;
      addLensCrack();
      if (value < stage.answer * 0.65) {
        quakeActive = true;
        scene.setQuake(true);
        scene.animateMonumentScale(0.32);
        surveyAudio.play("boing");
        hud.showFeedback(
          `${value} ${stage.unit} is far too small! ${stage.solveHint}`,
          "warn"
        );
      } else if (value > stage.answer * 1.45) {
        quakeActive = true;
        scene.setQuake(true);
        scene.animateMonumentScale(1.85);
        surveyAudio.play("boing");
        hud.showFeedback(
          `${value} ${stage.unit} is skyscraper-tall! ${stage.solveHint}`,
          "warn"
        );
      } else {
        hud.showFeedback(`Close, but not exact. ${stage.solveHint}`, "warn");
      }
    }
    function handleNextStage() {
      if (screen !== "playing" || step !== "complete") return;
      if (stageIndex + 1 < STAGES.length) {
        stageIndex++;
        loadCurrentStage();
      } else {
        screen = "gameover";
        scene.setMode("gameover");
        saveData = {
          schemaVersion: 1,
          bestScore: Math.max(saveData.bestScore, score),
          completedRuns: saveData.completedRuns + 1
        };
        void saveState("shadow_transit_save_v1", saveData);
        hud.showSummary(STAGES, score, saveData.bestScore, totalMistakes);
      }
    }
    function getStateSnapshot() {
      const stage = STAGES[stageIndex] ?? STAGES[0];
      return {
        screen,
        score,
        lives: Math.max(0, 3 - crackLevel),
        stageIndex,
        stageId: stage.id,
        step,
        crackLevel,
        quakeActive,
        monumentScale: scene.getMonumentScale(),
        player: scene.getPlayerPosition()
      };
    }
    window.game = {
      get state() {
        return getStateSnapshot();
      },
      sim(seconds) {
        scene.stepSim(seconds);
      },
      pause() {
        phaserGame.scene.pause("SurveyScene");
      },
      resume() {
        phaserGame.scene.resume("SurveyScene");
      },
      startGame,
      selectTheorem: handleSelectTheorem,
      submitProportion: handleSubmitProportion,
      submitAnswer: handleSubmitAnswer,
      nextStage: handleNextStage,
      recalibrate: handleRecalibrate
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpuZVhERy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL3N0YWdlcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1N1cnZleVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3VpL1N1cnZleUh1ZC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNUQUdFUyB9IGZyb20gJy4vZGF0YS9zdGFnZXMnO1xuaW1wb3J0IHsgc3VydmV5QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFN1cnZleVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3VydmV5U2NlbmUnO1xuaW1wb3J0IHsgU3VydmV5SHVkIH0gZnJvbSAnLi91aS9TdXJ2ZXlIdWQnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG4gIFNpbWlsYXJpdHlUaGVvcmVtLFxuICBTdXJ2ZXlTdGVwLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBjb21wbGV0ZWRSdW5zOiAwLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGNsZWFubHkgaWYgZm9udHMgQVBJIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBzYXZlZFJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ3NoYWRvd190cmFuc2l0X3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICBsZXQgc2F2ZURhdGE6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRSYXc/LmJlc3RTY29yZSkgPyBOdW1iZXIoc2F2ZWRSYXcuYmVzdFNjb3JlKSA6IDAsXG4gICAgY29tcGxldGVkUnVuczogTnVtYmVyLmlzRmluaXRlKHNhdmVkUmF3Py5jb21wbGV0ZWRSdW5zKSA/IE51bWJlcihzYXZlZFJhdy5jb21wbGV0ZWRSdW5zKSA6IDAsXG4gIH07XG5cbiAgbGV0IHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIGxldCBzdGFnZUluZGV4ID0gMDtcbiAgbGV0IHN0ZXA6IFN1cnZleVN0ZXAgPSAndmVyaWZ5JztcbiAgbGV0IHNjb3JlID0gMDtcbiAgbGV0IHN0YWdlTWlzdGFrZXMgPSAwO1xuICBsZXQgdG90YWxNaXN0YWtlcyA9IDA7XG4gIGxldCBjcmFja0xldmVsID0gMDtcbiAgbGV0IHF1YWtlQWN0aXZlID0gZmFsc2U7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgU3VydmV5U2NlbmUoKTtcblxuICBjb25zdCBodWQgPSBuZXcgU3VydmV5SHVkKHtcbiAgICBvblN0YXJ0OiAoKSA9PiBzdGFydEdhbWUoKSxcbiAgICBvblJlcGxheTogKCkgPT4gc3RhcnRHYW1lKCksXG4gICAgb25TZWxlY3RUaGVvcmVtOiAodGhlb3JlbSkgPT4gaGFuZGxlU2VsZWN0VGhlb3JlbSh0aGVvcmVtKSxcbiAgICBvbkhvdmVyVGhlb3JlbTogKHRoZW9yZW0pID0+IHNjZW5lLnNldEhpZ2hsaWdodFRoZW9yZW0odGhlb3JlbSksXG4gICAgb25TdWJtaXRQcm9wb3J0aW9uOiAoc2xvdHMpID0+IGhhbmRsZVN1Ym1pdFByb3BvcnRpb24oc2xvdHMpLFxuICAgIG9uU3VibWl0QW5zd2VyOiAodmFsKSA9PiBoYW5kbGVTdWJtaXRBbnN3ZXIodmFsKSxcbiAgICBvbk5leHRTdGFnZTogKCkgPT4gaGFuZGxlTmV4dFN0YWdlKCksXG4gICAgb25SZWNhbGlicmF0ZTogKCkgPT4gaGFuZGxlUmVjYWxpYnJhdGUoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHN1cnZleUF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICBvblVpQ2xpY2s6ICgpID0+IHN1cnZleUF1ZGlvLnBsYXkoJ2NsaWNrJywgeyBqaXR0ZXI6IDAuMDYgfSksXG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyYjIxMTgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBQcmVsb2FkIGF1ZGlvIGluIHBhcmFsbGVsXG4gIHZvaWQgc3VydmV5QXVkaW8ucHJlbG9hZCgpO1xuXG4gIHNjZW5lLmJ1cy5vbigncmVhZHknLCAoKSA9PiB7XG4gICAgaHVkLnNldFJlYWR5KHN1cnZleUF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgaHVkLnNob3dUaXRsZSgpO1xuICAgIHNjZW5lLmxvYWRTdGFnZShTVEFHRVNbMF0sICd2ZXJpZnknKTtcbiAgICBzY2VuZS5zZXRNb2RlKCd0aXRsZScpO1xuICB9KTtcblxuICBzY2VuZS5idXMub24oJ2xlbnNDbGljaycsICgpID0+IHtcbiAgICBoYW5kbGVSZWNhbGlicmF0ZSgpO1xuICB9KTtcblxuICBmdW5jdGlvbiBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgc3VydmV5QXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgc3RhZ2VJbmRleCA9IDA7XG4gICAgc3RlcCA9ICd2ZXJpZnknO1xuICAgIHNjb3JlID0gMDtcbiAgICBzdGFnZU1pc3Rha2VzID0gMDtcbiAgICB0b3RhbE1pc3Rha2VzID0gMDtcbiAgICBjcmFja0xldmVsID0gMDtcbiAgICBxdWFrZUFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgaHVkLnVwZGF0ZVNjb3JlKHNjb3JlKTtcbiAgICBodWQuc2V0Q3JhY2tWaXNpYmxlKGZhbHNlKTtcbiAgICBodWQuc2hvd1BsYXlpbmcoKTtcbiAgICBsb2FkQ3VycmVudFN0YWdlKCk7XG4gIH1cblxuICBmdW5jdGlvbiBsb2FkQ3VycmVudFN0YWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3N0YWdlSW5kZXhdO1xuICAgIHN0ZXAgPSAndmVyaWZ5JztcbiAgICBzdGFnZU1pc3Rha2VzID0gMDtcbiAgICBjcmFja0xldmVsID0gMDtcbiAgICBxdWFrZUFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgc2NlbmUuc2V0TW9kZSgncGxheWluZycpO1xuICAgIHNjZW5lLmxvYWRTdGFnZShzdGFnZSwgJ3ZlcmlmeScpO1xuICAgIGh1ZC5zZXRDcmFja1Zpc2libGUoZmFsc2UpO1xuICAgIGh1ZC5zZXRTdGFnZShzdGFnZSwgU1RBR0VTLmxlbmd0aCk7XG4gIH1cblxuICBmdW5jdGlvbiBoYW5kbGVSZWNhbGlicmF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoY3JhY2tMZXZlbCA8PSAwKSByZXR1cm47XG4gICAgY3JhY2tMZXZlbCA9IDA7XG4gICAgc2NlbmUuc2V0Q3JhY2tMZXZlbCgwKTtcbiAgICBodWQuc2V0Q3JhY2tWaXNpYmxlKGZhbHNlKTtcbiAgICBzdXJ2ZXlBdWRpby5wbGF5KCdyZWNhbGlicmF0ZScpO1xuICAgIGh1ZC5zaG93RmVlZGJhY2soJ0JyYXNzIG9wdGljcyByZWNhbGlicmF0ZWQhIFNpZ2h0bGluZXMgYXJlIGNyeXN0YWwgY2xlYXIuJywgJ29rJyk7XG4gIH1cblxuICBmdW5jdGlvbiBhZGRMZW5zQ3JhY2soKTogdm9pZCB7XG4gICAgY3JhY2tMZXZlbCA9IE1hdGgubWluKDMsIGNyYWNrTGV2ZWwgKyAxKTtcbiAgICBzY2VuZS5zZXRDcmFja0xldmVsKGNyYWNrTGV2ZWwpO1xuICAgIGh1ZC5zZXRDcmFja1Zpc2libGUodHJ1ZSk7XG4gICAgc3VydmV5QXVkaW8ucGxheSgnY3JhY2snKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGhhbmRsZVNlbGVjdFRoZW9yZW0odGhlb3JlbTogU2ltaWxhcml0eVRoZW9yZW0pOiB2b2lkIHtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RlcCAhPT0gJ3ZlcmlmeScpIHJldHVybjtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1tzdGFnZUluZGV4XTtcblxuICAgIGlmICh0aGVvcmVtID09PSBzdGFnZS50aGVvcmVtKSB7XG4gICAgICBjcmFja0xldmVsID0gMDtcbiAgICAgIHNjZW5lLnNldENyYWNrTGV2ZWwoMCk7XG4gICAgICBodWQuc2V0Q3JhY2tWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHN1cnZleUF1ZGlvLnBsYXkoJ2xvY2snKTtcbiAgICAgIHN0ZXAgPSAncHJvcG9ydGlvbic7XG4gICAgICBzY2VuZS5zZXRTdGVwKCdwcm9wb3J0aW9uJyk7XG4gICAgICBodWQuc2V0U3RlcCgncHJvcG9ydGlvbicpO1xuICAgICAgaHVkLnNob3dGZWVkYmFjayhzdGFnZS50aGVvcmVtRXhwbGFuYXRpb24sICdvaycpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFnZU1pc3Rha2VzKys7XG4gICAgICB0b3RhbE1pc3Rha2VzKys7XG4gICAgICBhZGRMZW5zQ3JhY2soKTtcbiAgICAgIGh1ZC5zaG93RmVlZGJhY2soc3RhZ2UudGhlb3JlbUhpbnRzW3RoZW9yZW1dLCAnd2FybicpO1xuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIGhhbmRsZVN1Ym1pdFByb3BvcnRpb24oc2xvdHM6IFtzdHJpbmcsIHN0cmluZywgc3RyaW5nXSk6IHZvaWQge1xuICAgIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGVwICE9PSAncHJvcG9ydGlvbicpIHJldHVybjtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1tzdGFnZUluZGV4XTtcblxuICAgIGNvbnN0IGlzVmFsaWQgPSBzdGFnZS52YWxpZFByb3BvcnRpb25zLnNvbWUoXG4gICAgICAodnApID0+IHZwWzBdID09PSBzbG90c1swXSAmJiB2cFsxXSA9PT0gc2xvdHNbMV0gJiYgdnBbMl0gPT09IHNsb3RzWzJdLFxuICAgICk7XG5cbiAgICBpZiAoaXNWYWxpZCkge1xuICAgICAgcXVha2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgIGNyYWNrTGV2ZWwgPSAwO1xuICAgICAgc2NlbmUuc2V0UXVha2UoZmFsc2UpO1xuICAgICAgc2NlbmUuc2V0Q3JhY2tMZXZlbCgwKTtcbiAgICAgIHNjZW5lLmFuaW1hdGVNb251bWVudFNjYWxlKDEuMCk7XG4gICAgICBodWQuc2V0Q3JhY2tWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHN1cnZleUF1ZGlvLnBsYXkoJ2xvY2snKTtcblxuICAgICAgY29uc3QgdGlsZU1hcCA9IG5ldyBNYXAoc3RhZ2UudGlsZXMubWFwKCh0KSA9PiBbdC5pZCwgdF0pKTtcbiAgICAgIGNvbnN0IHMwID0gdGlsZU1hcC5nZXQoc2xvdHNbMF0pIS5zaG9ydExhYmVsO1xuICAgICAgY29uc3QgczEgPSB0aWxlTWFwLmdldChzbG90c1sxXSkhLnNob3J0TGFiZWw7XG4gICAgICBjb25zdCBzMiA9IHRpbGVNYXAuZ2V0KHNsb3RzWzJdKSEuc2hvcnRMYWJlbDtcbiAgICAgIGNvbnN0IGVxU3RyID0gYCR7c3RhZ2UudW5rbm93blZhcn0gLyAke3MwfSAgPSAgJHtzMX0gLyAke3MyfWA7XG5cbiAgICAgIHN0ZXAgPSAnc29sdmUnO1xuICAgICAgc2NlbmUuc2V0U3RlcCgnc29sdmUnKTtcbiAgICAgIGh1ZC5zZXRTdGVwKCdzb2x2ZScsIGVxU3RyKTtcbiAgICAgIGh1ZC5zaG93RmVlZGJhY2soJ1Byb3BvcnRpb24gbG9ja2VkISBHcm91bmQgc3RhYmlsaXplZFx1MjAxNG5vdyBzb2x2ZSBmb3IgdGhlIG1lYXN1cmVtZW50LicsICdvaycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFdyb25nIHByb3BvcnRpb24gLT4gY2hlY2sgaW52ZXJ0ZWQtcmF0aW8gZ2FnIVxuICAgIHN0YWdlTWlzdGFrZXMrKztcbiAgICB0b3RhbE1pc3Rha2VzKys7XG4gICAgcXVha2VBY3RpdmUgPSB0cnVlO1xuICAgIHNjZW5lLnNldFF1YWtlKHRydWUpO1xuICAgIHN1cnZleUF1ZGlvLnBsYXkoJ3F1YWtlJyk7XG4gICAgc3VydmV5QXVkaW8ucGxheSgnYm9pbmcnKTtcblxuICAgIGNvbnN0IGdhZyA9IHN0YWdlLmludmVydGVkR2Fncy5maW5kKFxuICAgICAgKGcpID0+IGcudHJpcGxlWzBdID09PSBzbG90c1swXSAmJiBnLnRyaXBsZVsxXSA9PT0gc2xvdHNbMV0gJiYgZy50cmlwbGVbMl0gPT09IHNsb3RzWzJdLFxuICAgICk7XG5cbiAgICBpZiAoZ2FnKSB7XG4gICAgICBzY2VuZS5hbmltYXRlTW9udW1lbnRTY2FsZShnYWcuZ2FnID09PSAndGlueScgPyAwLjIyIDogMi4xKTtcbiAgICAgIGh1ZC5zaG93RmVlZGJhY2soZ2FnLm1lc3NhZ2UsICd3YXJuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNjZW5lLmFuaW1hdGVNb251bWVudFNjYWxlKDAuMzUpO1xuICAgICAgYWRkTGVuc0NyYWNrKCk7XG4gICAgICBodWQuc2hvd0ZlZWRiYWNrKFxuICAgICAgICAnUHJvcG9ydGlvbiBvZmYhIE1hdGNoIGNvcnJlc3BvbmRpbmcgc2lkZXMgaW4gc3RyaWN0IG9yZGVyIChUYXJnZXQgLyBSZWZlcmVuY2UgPSBUYXJnZXQgLyBSZWZlcmVuY2UpLicsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gaGFuZGxlU3VibWl0QW5zd2VyKHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RlcCAhPT0gJ3NvbHZlJykgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3N0YWdlSW5kZXhdO1xuXG4gICAgaWYgKE1hdGguYWJzKHZhbHVlIC0gc3RhZ2UuYW5zd2VyKSA8IDAuMDEpIHtcbiAgICAgIHF1YWtlQWN0aXZlID0gZmFsc2U7XG4gICAgICBjcmFja0xldmVsID0gMDtcbiAgICAgIHNjZW5lLnNldFF1YWtlKGZhbHNlKTtcbiAgICAgIHNjZW5lLnNldENyYWNrTGV2ZWwoMCk7XG4gICAgICBzY2VuZS5hbmltYXRlTW9udW1lbnRTY2FsZSgxLjApO1xuICAgICAgaHVkLnNldENyYWNrVmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IHN0YWdlUG9pbnRzID0gTWF0aC5tYXgoMTUwLCAzNTAgLSBzdGFnZU1pc3Rha2VzICogNTApO1xuICAgICAgc2NvcmUgKz0gc3RhZ2VQb2ludHM7XG4gICAgICBodWQudXBkYXRlU2NvcmUoc2NvcmUpO1xuXG4gICAgICBzdGVwID0gJ2NvbXBsZXRlJztcbiAgICAgIHNjZW5lLnNldFN0ZXAoJ2NvbXBsZXRlJyk7XG4gICAgICBzY2VuZS5zaG93VmVyaWZpZWRTdGFtcChzdGFnZS5zdGFtcFRleHQpO1xuICAgICAgaHVkLnNldFN0ZXAoJ2NvbXBsZXRlJyk7XG4gICAgICBodWQuc2hvd0ZlZWRiYWNrKGBTcG90IG9uISArJHtzdGFnZVBvaW50c30gcHRzIGxvZ2dlZCBpbiB0aGUgUm95YWwgU3VydmV5IEFyY2hpdmUuYCwgJ29rJyk7XG5cbiAgICAgIHN1cnZleUF1ZGlvLnBsYXkoJ3N0YW1wJyk7XG4gICAgICBzZXRUaW1lb3V0KCgpID0+IHN1cnZleUF1ZGlvLnBsYXkoJ2NoaW1lJyksIDE0MCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc3RhZ2VNaXN0YWtlcysrO1xuICAgIHRvdGFsTWlzdGFrZXMrKztcbiAgICBhZGRMZW5zQ3JhY2soKTtcblxuICAgIGlmICh2YWx1ZSA8IHN0YWdlLmFuc3dlciAqIDAuNjUpIHtcbiAgICAgIHF1YWtlQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHNjZW5lLnNldFF1YWtlKHRydWUpO1xuICAgICAgc2NlbmUuYW5pbWF0ZU1vbnVtZW50U2NhbGUoMC4zMik7XG4gICAgICBzdXJ2ZXlBdWRpby5wbGF5KCdib2luZycpO1xuICAgICAgaHVkLnNob3dGZWVkYmFjayhcbiAgICAgICAgYCR7dmFsdWV9ICR7c3RhZ2UudW5pdH0gaXMgZmFyIHRvbyBzbWFsbCEgJHtzdGFnZS5zb2x2ZUhpbnR9YCxcbiAgICAgICAgJ3dhcm4nLFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHZhbHVlID4gc3RhZ2UuYW5zd2VyICogMS40NSkge1xuICAgICAgcXVha2VBY3RpdmUgPSB0cnVlO1xuICAgICAgc2NlbmUuc2V0UXVha2UodHJ1ZSk7XG4gICAgICBzY2VuZS5hbmltYXRlTW9udW1lbnRTY2FsZSgxLjg1KTtcbiAgICAgIHN1cnZleUF1ZGlvLnBsYXkoJ2JvaW5nJyk7XG4gICAgICBodWQuc2hvd0ZlZWRiYWNrKFxuICAgICAgICBgJHt2YWx1ZX0gJHtzdGFnZS51bml0fSBpcyBza3lzY3JhcGVyLXRhbGwhICR7c3RhZ2Uuc29sdmVIaW50fWAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGh1ZC5zaG93RmVlZGJhY2soYENsb3NlLCBidXQgbm90IGV4YWN0LiAke3N0YWdlLnNvbHZlSGludH1gLCAnd2FybicpO1xuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIGhhbmRsZU5leHRTdGFnZSgpOiB2b2lkIHtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RlcCAhPT0gJ2NvbXBsZXRlJykgcmV0dXJuO1xuXG4gICAgaWYgKHN0YWdlSW5kZXggKyAxIDwgU1RBR0VTLmxlbmd0aCkge1xuICAgICAgc3RhZ2VJbmRleCsrO1xuICAgICAgbG9hZEN1cnJlbnRTdGFnZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgc2NlbmUuc2V0TW9kZSgnZ2FtZW92ZXInKTtcbiAgICAgIHNhdmVEYXRhID0ge1xuICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHNhdmVEYXRhLmJlc3RTY29yZSwgc2NvcmUpLFxuICAgICAgICBjb21wbGV0ZWRSdW5zOiBzYXZlRGF0YS5jb21wbGV0ZWRSdW5zICsgMSxcbiAgICAgIH07XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnc2hhZG93X3RyYW5zaXRfc2F2ZV92MScsIHNhdmVEYXRhKTtcbiAgICAgIGh1ZC5zaG93U3VtbWFyeShTVEFHRVMsIHNjb3JlLCBzYXZlRGF0YS5iZXN0U2NvcmUsIHRvdGFsTWlzdGFrZXMpO1xuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3N0YWdlSW5kZXhdID8/IFNUQUdFU1swXTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuLFxuICAgICAgc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtIGNyYWNrTGV2ZWwpLFxuICAgICAgc3RhZ2VJbmRleCxcbiAgICAgIHN0YWdlSWQ6IHN0YWdlLmlkLFxuICAgICAgc3RlcCxcbiAgICAgIGNyYWNrTGV2ZWwsXG4gICAgICBxdWFrZUFjdGl2ZSxcbiAgICAgIG1vbnVtZW50U2NhbGU6IHNjZW5lLmdldE1vbnVtZW50U2NhbGUoKSxcbiAgICAgIHBsYXllcjogc2NlbmUuZ2V0UGxheWVyUG9zaXRpb24oKSxcbiAgICB9O1xuICB9XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnN0ZXBTaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ1N1cnZleVNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnU3VydmV5U2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSxcbiAgICBzZWxlY3RUaGVvcmVtOiBoYW5kbGVTZWxlY3RUaGVvcmVtLFxuICAgIHN1Ym1pdFByb3BvcnRpb246IGhhbmRsZVN1Ym1pdFByb3BvcnRpb24sXG4gICAgc3VibWl0QW5zd2VyOiBoYW5kbGVTdWJtaXRBbnN3ZXIsXG4gICAgbmV4dFN0YWdlOiBoYW5kbGVOZXh0U3RhZ2UsXG4gICAgcmVjYWxpYnJhdGU6IGhhbmRsZVJlY2FsaWJyYXRlLFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU3RhZ2VDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEFHRVM6IFN0YWdlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3BhZ29kYScsXG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ1N1bmxpdCBQYWdvZGEnLFxuICAgIHN1YnRpdGxlOiAnU2hhZG93IFRyaWFuZ2xlIE1ldGhvZCcsXG4gICAgbWV0aG9kQmFkZ2U6ICdTb2xhciBTaGFkb3dzJyxcbiAgICBiZ0tleTogJ2JnX3BhZ29kYScsXG4gICAgbGFuZG1hcmtLZXk6ICdwYWdvZGEnLFxuICAgIHVzZXNNaXJyb3I6IGZhbHNlLFxuICAgIHRoZW9yZW06ICdBQScsXG4gICAgdGhlb3JlbVByb21wdDpcbiAgICAgICdCb3RoIHRoZSBzdXJ2ZXlvclx1MjAxOXMgcm9kIGFuZCB0aGUgcGFnb2RhIHN0YW5kIGF0IDkwXHUwMEIwIHRvIHRoZSBjb3VydHlhcmQsIGFuZCBwYXJhbGxlbCBzdW5iZWFtcyBtZWV0IHRoZSBncm91bmQgYXQgMzRcdTAwQjAuIFdoaWNoIHRoZW9yZW0gcHJvdmVzIHRoZXNlIHRyaWFuZ2xlcyBzaW1pbGFyPycsXG4gICAgdGhlb3JlbUV4cGxhbmF0aW9uOlxuICAgICAgJ0FBIHZlcmlmaWVkISBUd28gcGFpcnMgb2YgY29uZ3J1ZW50IGFuZ2xlcyAoOTBcdTAwQjAgPSA5MFx1MDBCMCBhbmQgMzRcdTAwQjAgPSAzNFx1MDBCMCkgZ3VhcmFudGVlIHNpbWlsYXIgc2hhZG93IHRyaWFuZ2xlcy4nLFxuICAgIHRoZW9yZW1IaW50czoge1xuICAgICAgQUE6ICdDb3JyZWN0ISBUd28gcGFpcnMgb2YgZXF1YWwgYW5nbGVzIHByb3ZlIHNpbWlsYXJpdHkuJyxcbiAgICAgIFNBUzogJ0xlbnMgb2ZmLWF4aXMhIE9ubHkgb25lIHNoYWRvdyBwYWlyIGlzIGtub3duXHUyMDE0Y2hlY2sgdGhlIHR3byBwYWlycyBvZiBtYXJrZWQgYW5nbGVzIGluc3RlYWQuJyxcbiAgICAgIFNTUzogJ0xlbnMgb2ZmLWF4aXMhIFRoZSBwYWdvZGFcdTIwMTlzIGhlaWdodCBhbmQgc3VuYmVhbSBoeXBvdGVudXNlIGFyZSB1bmtub3duLCBzbyB3ZSBjYW5ub3QgY29tcGFyZSBhbGwgMyBzaWRlcy4nLFxuICAgIH0sXG4gICAgdW5rbm93bk5hbWU6ICdQYWdvZGEgSGVpZ2h0IChoKScsXG4gICAgdW5rbm93blZhcjogJ2gnLFxuICAgIHVuaXQ6ICdtJyxcbiAgICBhbnN3ZXI6IDE4LFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncm9kX2gnLFxuICAgICAgICBsYWJlbDogJ1JvZCBIZWlnaHQgKDIgbSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnMicsXG4gICAgICAgIHZhbHVlOiAyLFxuICAgICAgICB1bml0OiAnbScsXG4gICAgICAgIHRyaWFuZ2xlOiAncmVmJyxcbiAgICAgICAgcm9sZTogJ3ZlcnRpY2FsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGFnb2RhX3MnLFxuICAgICAgICBsYWJlbDogJ1BhZ29kYSBTaGFkb3cgKDI3IG0pJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJzI3JyxcbiAgICAgICAgdmFsdWU6IDI3LFxuICAgICAgICB1bml0OiAnbScsXG4gICAgICAgIHRyaWFuZ2xlOiAndGFyZ2V0JyxcbiAgICAgICAgcm9sZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyb2RfcycsXG4gICAgICAgIGxhYmVsOiAnUm9kIFNoYWRvdyAoMyBtKScsXG4gICAgICAgIHNob3J0TGFiZWw6ICczJyxcbiAgICAgICAgdmFsdWU6IDMsXG4gICAgICAgIHVuaXQ6ICdtJyxcbiAgICAgICAgdHJpYW5nbGU6ICdyZWYnLFxuICAgICAgICByb2xlOiAnaG9yaXpvbnRhbCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdmFsaWRQcm9wb3J0aW9uczogW1xuICAgICAgWydyb2RfaCcsICdwYWdvZGFfcycsICdyb2RfcyddLCAvLyBoIC8gMiA9IDI3IC8gM1xuICAgICAgWydwYWdvZGFfcycsICdyb2RfaCcsICdyb2RfcyddLCAvLyBoIC8gMjcgPSAyIC8gM1xuICAgIF0sXG4gICAgaW52ZXJ0ZWRHYWdzOiBbXG4gICAgICB7XG4gICAgICAgIHRyaXBsZTogWydyb2RfaCcsICdyb2RfcycsICdwYWdvZGFfcyddLFxuICAgICAgICBnYWc6ICd0aW55JyxcbiAgICAgICAgaW1wbGllZFZhbHVlOiAwLjIsXG4gICAgICAgIG1lc3NhZ2U6XG4gICAgICAgICAgJ1JhdGlvIGludmVydGVkISBoIC8gMiA9IDMgLyAyNyBwcmVkaWN0cyBhIHRpbnkgMC4yIG0gYm9uc2FpIHBhZ29kYSEgTWF0Y2ggVGFyZ2V0IG92ZXIgUmVmZXJlbmNlIG9uIGJvdGggc2lkZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRyaXBsZTogWydwYWdvZGFfcycsICdyb2RfcycsICdyb2RfaCddLFxuICAgICAgICBnYWc6ICdnaWFudCcsXG4gICAgICAgIGltcGxpZWRWYWx1ZTogNDAuNSxcbiAgICAgICAgbWVzc2FnZTpcbiAgICAgICAgICAnUmF0aW8gaW52ZXJ0ZWQhIGggLyAyNyA9IDMgLyAyIHByZWRpY3RzIGEgNDAuNSBtIHNreXNjcmFwZXIgcGFnb2RhISBLZWVwIEhlaWdodCBvdmVyIFNoYWRvdyBvbiBib3RoIHNpZGVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0cmlwbGU6IFsncm9kX3MnLCAncGFnb2RhX3MnLCAncm9kX2gnXSxcbiAgICAgICAgZ2FnOiAnZ2lhbnQnLFxuICAgICAgICBpbXBsaWVkVmFsdWU6IDQwLjUsXG4gICAgICAgIG1lc3NhZ2U6XG4gICAgICAgICAgJ1NpZGVzIG1pc21hdGNoZWQhIERpdmlkaW5nIEhlaWdodCBieSBSb2QgU2hhZG93IHN0cmV0Y2hlcyB0aGUgcGFnb2RhIHNreS1oaWdoLiBNYXRjaCBjb3JyZXNwb25kaW5nIHNpZGVzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0cmlwbGU6IFsncm9kX3MnLCAncm9kX2gnLCAncGFnb2RhX3MnXSxcbiAgICAgICAgZ2FnOiAndGlueScsXG4gICAgICAgIGltcGxpZWRWYWx1ZTogMC4yLFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdTaWRlcyBtaXNtYXRjaGVkISBUaGF0IHJhdGlvIHNocmlua3MgdGhlIHBhZ29kYSB0byB0YWJsZXRvcCBzaXplLiBNYXRjaCBjb3JyZXNwb25kaW5nIHNpZGVzIGluIG9yZGVyIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc29sdmVIaW50OiAnU2NhbGUgZmFjdG9yOiAyNyBcdTAwRjcgMyA9IDkuIE5vdyBtdWx0aXBseSBSb2QgSGVpZ2h0ICgyIG0pIFx1MDBENyA5LicsXG4gICAgc3RhbXBUZXh0OiAnMTggbSBWRVJJRklFRCcsXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnY2FueW9uJyxcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnUmVkcm9jayBDYW55b24nLFxuICAgIHN1YnRpdGxlOiAnT3B0aWNhbCBUcmFuc2l0IFNpZ2h0bGluZXMnLFxuICAgIG1ldGhvZEJhZGdlOiAnVHJhbnNpdCBCYXNlbGluZScsXG4gICAgYmdLZXk6ICdiZ19jYW55b24nLFxuICAgIGxhbmRtYXJrS2V5OiAnY2FueW9uX2FyY2gnLFxuICAgIHVzZXNNaXJyb3I6IGZhbHNlLFxuICAgIHRoZW9yZW06ICdTQVMnLFxuICAgIHRoZW9yZW1Qcm9tcHQ6XG4gICAgICAnWW91ciBicmFzcyB0cmFuc2l0IGxvY2tzIGFuIGlkZW50aWNhbCA2MFx1MDBCMCBzaWdodGluZyBhbmdsZSBiZXR3ZWVuIHR3byBwYWlycyBvZiBwcm9wb3J0aW9uYWwgYmFzZWxpbmVzICgyMC81ID0gNCBhbmQgMzIvOCA9IDQpLiBXaGljaCB0aGVvcmVtIHByb3ZlcyBzaW1pbGFyaXR5PycsXG4gICAgdGhlb3JlbUV4cGxhbmF0aW9uOlxuICAgICAgJ1NBUyB2ZXJpZmllZCEgVHdvIHBhaXJzIG9mIHByb3BvcnRpb25hbCBzaWRlcyAoc2NhbGUgZmFjdG9yIDRcdTAwRDcpIHdpdGggYW4gZXF1YWwgNjBcdTAwQjAgaW5jbHVkZWQgYW5nbGUgcHJvdmUgc2ltaWxhcml0eS4nLFxuICAgIHRoZW9yZW1IaW50czoge1xuICAgICAgQUE6ICdMZW5zIG9mZi1heGlzISBPbmx5IG9uZSBhbmdsZSAoNjBcdTAwQjApIGlzIG1hcmtlZCBiZXR3ZWVuIHRoZSB0d28gYmFzZWxpbmVzLicsXG4gICAgICBTQVM6ICdDb3JyZWN0ISBUd28gcHJvcG9ydGlvbmFsIHNpZGUgcGFpcnMgYW5kIHRoZWlyIGluY2x1ZGVkIDYwXHUwMEIwIGFuZ2xlIHByb3ZlIFNBUy4nLFxuICAgICAgU1NTOiAnTGVucyBvZmYtYXhpcyEgVGhlIGNhbnlvbiB3aWR0aCAodykgaXMgc3RpbGwgdW5rbm93biwgc28gd2Ugb25seSBoYXZlIHR3byBwYWlycyBvZiBzaWRlcyBwbHVzIHRoZSBpbmNsdWRlZCBhbmdsZS4nLFxuICAgIH0sXG4gICAgdW5rbm93bk5hbWU6ICdDYW55b24gV2lkdGggKHcpJyxcbiAgICB1bmtub3duVmFyOiAndycsXG4gICAgdW5pdDogJ20nLFxuICAgIGFuc3dlcjogMjgsXG4gICAgdGlsZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZWZfc3BhbicsXG4gICAgICAgIGxhYmVsOiAnUmVmIFNwYW4gKDcgbSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnNycsXG4gICAgICAgIHZhbHVlOiA3LFxuICAgICAgICB1bml0OiAnbScsXG4gICAgICAgIHRyaWFuZ2xlOiAncmVmJyxcbiAgICAgICAgcm9sZTogJ3ZlcnRpY2FsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FueW9uX2xlZycsXG4gICAgICAgIGxhYmVsOiAnQ2FueW9uIExlZyAoMjAgbSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnMjAnLFxuICAgICAgICB2YWx1ZTogMjAsXG4gICAgICAgIHVuaXQ6ICdtJyxcbiAgICAgICAgdHJpYW5nbGU6ICd0YXJnZXQnLFxuICAgICAgICByb2xlOiAnaG9yaXpvbnRhbCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JlZl9sZWcnLFxuICAgICAgICBsYWJlbDogJ1JlZiBMZWcgKDUgbSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnNScsXG4gICAgICAgIHZhbHVlOiA1LFxuICAgICAgICB1bml0OiAnbScsXG4gICAgICAgIHRyaWFuZ2xlOiAncmVmJyxcbiAgICAgICAgcm9sZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHZhbGlkUHJvcG9ydGlvbnM6IFtcbiAgICAgIFsncmVmX3NwYW4nLCAnY2FueW9uX2xlZycsICdyZWZfbGVnJ10sIC8vIHcgLyA3ID0gMjAgLyA1XG4gICAgICBbJ2Nhbnlvbl9sZWcnLCAncmVmX3NwYW4nLCAncmVmX2xlZyddLCAvLyB3IC8gMjAgPSA3IC8gNVxuICAgIF0sXG4gICAgaW52ZXJ0ZWRHYWdzOiBbXG4gICAgICB7XG4gICAgICAgIHRyaXBsZTogWydyZWZfc3BhbicsICdyZWZfbGVnJywgJ2Nhbnlvbl9sZWcnXSxcbiAgICAgICAgZ2FnOiAndGlueScsXG4gICAgICAgIGltcGxpZWRWYWx1ZTogMS44LFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdSYXRpbyBpbnZlcnRlZCEgdyAvIDcgPSA1IC8gMjAgc2hyaW5rcyB0aGUgbWlnaHR5IGNhbnlvbiBpbnRvIGEgMS44IG0gZGl0Y2ghIEZsaXAgdGhlIHJpZ2h0IHJhdGlvLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0cmlwbGU6IFsnY2FueW9uX2xlZycsICdyZWZfbGVnJywgJ3JlZl9zcGFuJ10sXG4gICAgICAgIGdhZzogJ3RpbnknLFxuICAgICAgICBpbXBsaWVkVmFsdWU6IDE0LjMsXG4gICAgICAgIG1lc3NhZ2U6XG4gICAgICAgICAgJ1JhdGlvIGludmVydGVkISBLZWVwIGNvcnJlc3BvbmRpbmcgc2lkZXMgaW4gc3RyaWN0IG9yZGVyOiBTcGFuIG92ZXIgTGVnIG9uIGJvdGggc2lkZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRyaXBsZTogWydyZWZfbGVnJywgJ2Nhbnlvbl9sZWcnLCAncmVmX3NwYW4nXSxcbiAgICAgICAgZ2FnOiAnZ2lhbnQnLFxuICAgICAgICBpbXBsaWVkVmFsdWU6IDU3LFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdTaWRlcyBtaXNtYXRjaGVkISBZb3VyIG1lc2EgcGlsbGFyIHJvY2tldHMgdXB3YXJkIGZyb20gYSBza2V3ZWQgYmFzZWxpbmUgcmF0aW8hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRyaXBsZTogWydyZWZfbGVnJywgJ3JlZl9zcGFuJywgJ2Nhbnlvbl9sZWcnXSxcbiAgICAgICAgZ2FnOiAndGlueScsXG4gICAgICAgIGltcGxpZWRWYWx1ZTogMS44LFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdTaWRlcyBtaXNtYXRjaGVkISBNYXRjaCBDYW55b24gV2lkdGggd2l0aCBSZWZlcmVuY2UgU3BhbiBpbiBzdHJpY3QgY29ycmVzcG9uZGluZyBvcmRlci4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHNvbHZlSGludDogJ1NjYWxlIGZhY3RvcjogMjAgXHUwMEY3IDUgPSA0LiBOb3cgbXVsdGlwbHkgUmVmZXJlbmNlIFNwYW4gKDcgbSkgXHUwMEQ3IDQuJyxcbiAgICBzdGFtcFRleHQ6ICcyOCBtIFZFUklGSUVEJyxcbiAgfSxcblxuICB7XG4gICAgaWQ6ICdsaWdodGhvdXNlJyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnQmVhY29uIFBvaW50IExpZ2h0aG91c2UnLFxuICAgIHN1YnRpdGxlOiAnR3JvdW5kIE1pcnJvciBDYWxpYnJhdGlvbicsXG4gICAgbWV0aG9kQmFkZ2U6ICdHcm91bmQgTWlycm9yJyxcbiAgICBiZ0tleTogJ2JnX2xpZ2h0aG91c2UnLFxuICAgIGxhbmRtYXJrS2V5OiAnbGlnaHRob3VzZScsXG4gICAgdXNlc01pcnJvcjogdHJ1ZSxcbiAgICB0aGVvcmVtOiAnU1NTJyxcbiAgICB0aGVvcmVtUHJvbXB0OlxuICAgICAgJ0F0IHRoZSBncm91bmQgbWlycm9yLCBhbGwgdGhyZWUgc2lkZXMgb2YgdGhlIGNhbGlicmF0aW9uIHRyaWFuZ2xlICg2IG0sIDggbSwgMTAgbSkgYXJlIGV4YWN0bHkgZG91YmxlIHRoZSBzaWdodGluZyBmcmFtZSAoMyBtLCA0IG0sIDUgbSksIHdpdGggbm8gYW5nbGVzIG1hcmtlZC4gV2hpY2ggdGhlb3JlbSBwcm92ZXMgc2ltaWxhcml0eT8nLFxuICAgIHRoZW9yZW1FeHBsYW5hdGlvbjpcbiAgICAgICdTU1MgdmVyaWZpZWQhIEFsbCB0aHJlZSBzaWRlIHJhdGlvcyBlcXVhbCAyICg2LzMgPSA4LzQgPSAxMC81KSwgbG9ja2luZyB0aGUgZ3JvdW5kLW1pcnJvciByZWZsZWN0aW9uIHJhdGlvIHRvIG1lYXN1cmUgdGhlIGZ1bGwgdG93ZXIhJyxcbiAgICB0aGVvcmVtSGludHM6IHtcbiAgICAgIEFBOiAnTGVucyBvZmYtYXhpcyEgTm8gYW5nbGUgZGVncmVlcyBhcmUgbWFya2VkIG9uIHRoZSBtaXJyb3IgY2FsaWJyYXRpb24gdHJpYW5nbGVzXHUyMDE0bG9vayBhdCB0aGUgdGhyZWUgc2lkZSBwYWlycy4nLFxuICAgICAgU0FTOiAnTGVucyBvZmYtYXhpcyEgTm8gaW5jbHVkZWQgYW5nbGUgaXMgbWFya2VkIGhlcmVcdTIwMTRpbnN0ZWFkLCBhbGwgdGhyZWUgc2lkZSBsZW5ndGhzIG9mIGJvdGggdHJpYW5nbGVzIGFyZSBrbm93biEnLFxuICAgICAgU1NTOiAnQ29ycmVjdCEgQWxsIHRocmVlIGNvcnJlc3BvbmRpbmcgc2lkZSBwYWlycyBzaGFyZSB0aGUgZXhhY3Qgc2FtZSByYXRpby4nLFxuICAgIH0sXG4gICAgdW5rbm93bk5hbWU6ICdUb3dlciBIZWlnaHQgKGgpJyxcbiAgICB1bmtub3duVmFyOiAnaCcsXG4gICAgdW5pdDogJ20nLFxuICAgIGFuc3dlcjogMjQsXG4gICAgdGlsZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzaWdodF9oJyxcbiAgICAgICAgbGFiZWw6ICdTaWdodCBIZWlnaHQgKDQgbSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnNCcsXG4gICAgICAgIHZhbHVlOiA0LFxuICAgICAgICB1bml0OiAnbScsXG4gICAgICAgIHRyaWFuZ2xlOiAncmVmJyxcbiAgICAgICAgcm9sZTogJ3ZlcnRpY2FsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWlycm9yX2QnLFxuICAgICAgICBsYWJlbDogJ01pcnJvci10by1CYXNlICgxOCBtKScsXG4gICAgICAgIHNob3J0TGFiZWw6ICcxOCcsXG4gICAgICAgIHZhbHVlOiAxOCxcbiAgICAgICAgdW5pdDogJ20nLFxuICAgICAgICB0cmlhbmdsZTogJ3RhcmdldCcsXG4gICAgICAgIHJvbGU6ICdob3Jpem9udGFsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncmVmX2QnLFxuICAgICAgICBsYWJlbDogJ01pcnJvci10by1SaWcgKDMgbSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnMycsXG4gICAgICAgIHZhbHVlOiAzLFxuICAgICAgICB1bml0OiAnbScsXG4gICAgICAgIHRyaWFuZ2xlOiAncmVmJyxcbiAgICAgICAgcm9sZTogJ2hvcml6b250YWwnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHZhbGlkUHJvcG9ydGlvbnM6IFtcbiAgICAgIFsnc2lnaHRfaCcsICdtaXJyb3JfZCcsICdyZWZfZCddLCAvLyBoIC8gNCA9IDE4IC8gM1xuICAgICAgWydtaXJyb3JfZCcsICdzaWdodF9oJywgJ3JlZl9kJ10sIC8vIGggLyAxOCA9IDQgLyAzXG4gICAgXSxcbiAgICBpbnZlcnRlZEdhZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgdHJpcGxlOiBbJ3NpZ2h0X2gnLCAncmVmX2QnLCAnbWlycm9yX2QnXSxcbiAgICAgICAgZ2FnOiAndGlueScsXG4gICAgICAgIGltcGxpZWRWYWx1ZTogMC43LFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdSYXRpbyBpbnZlcnRlZCEgaCAvIDQgPSAzIC8gMTggc2hyaW5rcyB0aGUgY29hc3RhbCBsaWdodGhvdXNlIGludG8gYSAwLjcgbSBnYXJkZW4gbGFudGVybiEgRmxpcCB0aGUgcmlnaHQgcmF0aW8uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRyaXBsZTogWydtaXJyb3JfZCcsICdyZWZfZCcsICdzaWdodF9oJ10sXG4gICAgICAgIGdhZzogJ3RpbnknLFxuICAgICAgICBpbXBsaWVkVmFsdWU6IDEzLjUsXG4gICAgICAgIG1lc3NhZ2U6XG4gICAgICAgICAgJ1JhdGlvIGludmVydGVkISBLZWVwIFRvd2VyIEhlaWdodCBvdmVyIE1pcnJvciBEaXN0YW5jZSBtYXRjaGVkIHdpdGggU2lnaHQgSGVpZ2h0IG92ZXIgUmlnIERpc3RhbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0cmlwbGU6IFsncmVmX2QnLCAnbWlycm9yX2QnLCAnc2lnaHRfaCddLFxuICAgICAgICBnYWc6ICdnaWFudCcsXG4gICAgICAgIGltcGxpZWRWYWx1ZTogNDgsXG4gICAgICAgIG1lc3NhZ2U6XG4gICAgICAgICAgJ1NpZGVzIG1pc21hdGNoZWQhIFRoZSBsaWdodGhvdXNlIHNob290cyBpbnRvIHRoZSBjbG91ZHMhIFBhaXIgSGVpZ2h0IHdpdGggU2lnaHQgSGVpZ2h0IGZpcnN0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0cmlwbGU6IFsncmVmX2QnLCAnc2lnaHRfaCcsICdtaXJyb3JfZCddLFxuICAgICAgICBnYWc6ICd0aW55JyxcbiAgICAgICAgaW1wbGllZFZhbHVlOiAwLjcsXG4gICAgICAgIG1lc3NhZ2U6XG4gICAgICAgICAgJ1NpZGVzIG1pc21hdGNoZWQhIE1hdGNoIGNvcnJlc3BvbmRpbmcgdmVydGljYWwgYW5kIGhvcml6b250YWwgbGVncyBpbiBzdHJpY3Qgb3JkZXIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzb2x2ZUhpbnQ6ICdTY2FsZSBmYWN0b3I6IDE4IFx1MDBGNyAzID0gNi4gTm93IG11bHRpcGx5IFNpZ2h0IEhlaWdodCAoNCBtKSBcdTAwRDcgNi4nLFxuICAgIHN0YW1wVGV4dDogJzI0IG0gVkVSSUZJRUQnLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdsb2NrJ1xuICB8ICdzdGFtcCdcbiAgfCAnY3JhY2snXG4gIHwgJ3F1YWtlJ1xuICB8ICdib2luZydcbiAgfCAncmVjYWxpYnJhdGUnXG4gIHwgJ2NoaW1lJztcblxuY2xhc3MgU3VydmV5QXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjc4LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzaGFkb3dfdHJhbnNpdF9zdXJ2ZXlvcl9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2V4cGVkaXRpb24ubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfbG9jay53YXYnLFxuICAgICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgICBjcmFjazogJ2Fzc2V0cy9hdWRpby9zZnhfY3JhY2sud2F2JyxcbiAgICAgIHF1YWtlOiAnYXNzZXRzL2F1ZGlvL3NmeF9xdWFrZS53YXYnLFxuICAgICAgYm9pbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2JvaW5nLndhdicsXG4gICAgICByZWNhbGlicmF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfcmVjYWxpYnJhdGUud2F2JyxcbiAgICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc3VydmV5QXVkaW8gPSBuZXcgU3VydmV5QXVkaW8oKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgU1RBR0VTIH0gZnJvbSAnLi4vZGF0YS9zdGFnZXMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBTaW1pbGFyaXR5VGhlb3JlbSwgU3RhZ2VDb25maWcsIFN1cnZleVN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVFdmVudHMge1xuICByZWFkeTogKCkgPT4gdm9pZDtcbiAgbGVuc0NsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgTGFiZWxFbnRyeSB7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5leHBvcnQgY2xhc3MgU3VydmV5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgYnVzID0gbmV3IEV2ZW50RW1pdHRlcjxTY2VuZUV2ZW50cz4oKTtcblxuICBwcml2YXRlIHNjcmVlbk1vZGU6IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHN0YWdlOiBTdGFnZUNvbmZpZyA9IFNUQUdFU1swXTtcbiAgcHJpdmF0ZSBzdGVwOiBTdXJ2ZXlTdGVwID0gJ3ZlcmlmeSc7XG4gIHByaXZhdGUgY3JhY2tMZXZlbCA9IDA7XG4gIHByaXZhdGUgcXVha2VBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb251bWVudFNjYWxlRmFjdG9yID0gMTtcbiAgcHJpdmF0ZSBkYXNoT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBoaWdobGlnaHRUaGVvcmVtOiBTaW1pbGFyaXR5VGhlb3JlbSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YW1wVmlzaWJsZSA9IGZhbHNlO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0cyByZWNyZWF0ZWQgb24gY3JlYXRlKClcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN1cnZleW9yU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxhbmRtYXJrU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1pcnJvclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZW9HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVuc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkdXN0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YW1wQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFtcFJlY3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhbXBMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsUG9vbDogTGFiZWxFbnRyeVtdID0gW107XG4gIHByaXZhdGUgZHVzdE1vdGVzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyByOiBudW1iZXI7IGE6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBjb25mZXR0aTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdng6IG51bWJlcjsgdnk6IG51bWJlcjsgcjogbnVtYmVyOyBjb2xvcjogbnVtYmVyOyBsaWZlOiBudW1iZXIgfVtdID0gW107XG5cbiAgcHJpdmF0ZSBiYXNlTGFuZG1hcmtTY2FsZSA9IDAuNTtcbiAgcHJpdmF0ZSBjdXJyZW50TGFuZG1hcmtNdWx0aXBsaWVyID0gMTtcbiAgcHJpdmF0ZSBsYW5kbWFya1R3ZWVuOiBQaGFzZXIuVHdlZW5zLlR3ZWVuIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdXJ2ZXlTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfcGFnb2RhJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19wYWdvZGEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19jYW55b24nLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX2Nhbnlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2xpZ2h0aG91c2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX2xpZ2h0aG91c2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYWdvZGEnLCAnYXNzZXRzL3Nwcml0ZXMvcGFnb2RhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FueW9uX2FyY2gnLCAnYXNzZXRzL3Nwcml0ZXMvY2FueW9uX2FyY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsaWdodGhvdXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2xpZ2h0aG91c2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdXJ2ZXlvcicsICdhc3NldHMvc3ByaXRlcy9zdXJ2ZXlvci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dyb3VuZF9taXJyb3InLCAnYXNzZXRzL3Nwcml0ZXMvZ3JvdW5kX21pcnJvci5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyYWNrTGV2ZWwgPSAwO1xuICAgIHRoaXMucXVha2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLm1vbnVtZW50U2NhbGVGYWN0b3IgPSAxO1xuICAgIHRoaXMuY3VycmVudExhbmRtYXJrTXVsdGlwbGllciA9IDE7XG4gICAgdGhpcy5zdGFtcFZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLmNvbmZldHRpID0gW107XG4gICAgdGhpcy5sYWJlbFBvb2wgPSBbXTtcblxuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgdGhpcy5zdGFnZS5iZ0tleSkuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLmdlb0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5sYW5kbWFya1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uod2lkdGggKiAwLjU1LCBoZWlnaHQgKiAwLjc4LCB0aGlzLnN0YWdlLmxhbmRtYXJrS2V5KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLm1pcnJvclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uod2lkdGggKiAwLjM1LCBoZWlnaHQgKiAwLjc5LCAnZ3JvdW5kX21pcnJvcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC45KVxuICAgICAgLnNldERlcHRoKDkpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnN1cnZleW9yU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3aWR0aCAqIDAuMTQsIGhlaWdodCAqIDAuOCwgJ3N1cnZleW9yJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuZHVzdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMubGVuc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuXG4gICAgLy8gVmVyaWZpZWQgY2FydG9ncmFwaGljIHN0YW1wXG4gICAgdGhpcy5zdGFtcENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih3aWR0aCAqIDAuMzUsIGhlaWdodCAqIDAuMjUpLnNldERlcHRoKDI4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YW1wUmVjdCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGFtcExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcxOCBtIFZFUklGSUVEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzlmMmMxYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuYWRkKFt0aGlzLnN0YW1wUmVjdCwgdGhpcy5zdGFtcExhYmVsXSk7XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRBbmdsZSgtNyk7XG5cbiAgICAvLyBTZWVkIGdvbGRlbiBzdW5saXQgZHVzdCBtb3Rlc1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHdpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogaGVpZ2h0LFxuICAgICAgICB2eDogNiArIE1hdGgucmFuZG9tKCkgKiAxMixcbiAgICAgICAgdnk6IC0zICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIHI6IDEuNCArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGE6IDAuMiArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIHJldXNhYmxlIGNhbGxvdXQgbGFiZWxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMyYjIxMTgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE5KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmxhYmVsUG9vbC5wdXNoKHsgYmcsIHRleHQgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2xpY2tpbmcgY3JhY2tlZCBsZW5zIHJlY2FsaWJyYXRlc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuY3JhY2tMZXZlbCA+IDAgJiYgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnbGVuc0NsaWNrJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3JlYWR5Jyk7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZShzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSBzY3JlZW47XG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICB9XG5cbiAgcHVibGljIGxvYWRTdGFnZShzdGFnZTogU3RhZ2VDb25maWcsIHN0ZXA6IFN1cnZleVN0ZXApOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlID0gc3RhZ2U7XG4gICAgdGhpcy5zdGVwID0gc3RlcDtcbiAgICB0aGlzLmNyYWNrTGV2ZWwgPSAwO1xuICAgIHRoaXMucXVha2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YW1wVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuY29uZmV0dGkgPSBbXTtcbiAgICB0aGlzLm1vbnVtZW50U2NhbGVGYWN0b3IgPSAxO1xuICAgIHRoaXMuY3VycmVudExhbmRtYXJrTXVsdGlwbGllciA9IDE7XG4gICAgaWYgKHRoaXMubGFuZG1hcmtUd2Vlbikge1xuICAgICAgdGhpcy5sYW5kbWFya1R3ZWVuLnN0b3AoKTtcbiAgICAgIHRoaXMubGFuZG1hcmtUd2VlbiA9IG51bGw7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgdGhpcy5iZ0ltYWdlLnNldFRleHR1cmUoc3RhZ2UuYmdLZXkpO1xuICAgIHRoaXMubGFuZG1hcmtTcHJpdGUuc2V0VGV4dHVyZShzdGFnZS5sYW5kbWFya0tleSk7XG4gICAgdGhpcy5taXJyb3JTcHJpdGUuc2V0VmlzaWJsZShzdGFnZS51c2VzTWlycm9yKTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdGVwKHN0ZXA6IFN1cnZleVN0ZXApOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXAgPSBzdGVwO1xuICAgIGlmIChzdGVwICE9PSAnY29tcGxldGUnKSB7XG4gICAgICB0aGlzLnN0YW1wVmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zdGFtcENvbnRhaW5lcj8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMuZHJhd0dlb21ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q3JhY2tMZXZlbChsZXZlbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jcmFja0xldmVsID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgbGV2ZWwpKTtcbiAgICB0aGlzLmRyYXdMZW5zQW5kQ3JhY2tzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UXVha2UoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5xdWFrZUFjdGl2ZSA9IGFjdGl2ZTtcbiAgICBpZiAoIWFjdGl2ZSAmJiB0aGlzLmNhbWVyYXM/Lm1haW4pIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbCgwLCAwKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0SGlnaGxpZ2h0VGhlb3JlbSh0aGVvcmVtOiBTaW1pbGFyaXR5VGhlb3JlbSB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmhpZ2hsaWdodFRoZW9yZW0gPSB0aGVvcmVtO1xuICAgIHRoaXMuZHJhd0dlb21ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgYW5pbWF0ZU1vbnVtZW50U2NhbGUodGFyZ2V0TXVsdGlwbGllcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb251bWVudFNjYWxlRmFjdG9yID0gdGFyZ2V0TXVsdGlwbGllcjtcbiAgICBpZiAoIXRoaXMubGFuZG1hcmtTcHJpdGUpIHJldHVybjtcbiAgICBpZiAodGhpcy5sYW5kbWFya1R3ZWVuKSB7XG4gICAgICB0aGlzLmxhbmRtYXJrVHdlZW4uc3RvcCgpO1xuICAgIH1cbiAgICBjb25zdCBzdGFydFZhbCA9IHRoaXMuY3VycmVudExhbmRtYXJrTXVsdGlwbGllcjtcbiAgICBjb25zdCBwcm94eSA9IHsgdmFsOiBzdGFydFZhbCB9O1xuICAgIHRoaXMubGFuZG1hcmtUd2VlbiA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwcm94eSxcbiAgICAgIHZhbDogdGFyZ2V0TXVsdGlwbGllcixcbiAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uVXBkYXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuY3VycmVudExhbmRtYXJrTXVsdGlwbGllciA9IHByb3h5LnZhbDtcbiAgICAgICAgdGhpcy5hcHBseUxhbmRtYXJrVHJhbnNmb3JtKCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dWZXJpZmllZFN0YW1wKHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhbXBWaXNpYmxlID0gdHJ1ZTtcbiAgICBpZiAoIXRoaXMuc3RhbXBDb250YWluZXIpIHJldHVybjtcbiAgICBjb25zdCB7IHBsYXlXLCBoZWlnaHQgfSA9IHRoaXMuZ2V0UGxheUJvdW5kcygpO1xuICAgIHRoaXMuc3RhbXBMYWJlbC5zZXRUZXh0KHRleHQpO1xuICAgIGNvbnN0IHBhZFggPSAyMjtcbiAgICBjb25zdCBwYWRZID0gMTI7XG4gICAgY29uc3QgdyA9IHRoaXMuc3RhbXBMYWJlbC53aWR0aCArIHBhZFggKiAyO1xuICAgIGNvbnN0IGggPSB0aGlzLnN0YW1wTGFiZWwuaGVpZ2h0ICsgcGFkWSAqIDI7XG4gICAgdGhpcy5zdGFtcFJlY3QuY2xlYXIoKTtcbiAgICB0aGlzLnN0YW1wUmVjdC5maWxsU3R5bGUoMHhmYWYxZGUsIDAuOTQpO1xuICAgIHRoaXMuc3RhbXBSZWN0LmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgdGhpcy5zdGFtcFJlY3QubGluZVN0eWxlKDQsIDB4OWYyYzFjLCAxKTtcbiAgICB0aGlzLnN0YW1wUmVjdC5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgdGhpcy5zdGFtcFJlY3QubGluZVN0eWxlKDEuNSwgMHg5ZjJjMWMsIDAuNyk7XG4gICAgdGhpcy5zdGFtcFJlY3Quc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyICsgNSwgLWggLyAyICsgNSwgdyAtIDEwLCBoIC0gMTAsIDUpO1xuXG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRQb3NpdGlvbihwbGF5VyAqIDAuNSwgTWF0aC5tYXgoMTA0LCBoZWlnaHQgKiAwLjIzKSk7XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRTY2FsZSgxLjgpO1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBDb250YWluZXIsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gU3Bhd24gY2VsZWJyYXRvcnkgZ29sZGVuL3RlcnJhY290dGEgY29uZmV0dGlcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhkOWE0NDEsIDB4Yjg0YTJkLCAweDNiNmU0YywgMHgxZjVjOGEsIDB4ZmFmMWRlXTtcbiAgICBjb25zdCBjeCA9IHBsYXlXICogMC41NTtcbiAgICBjb25zdCBjeSA9IGhlaWdodCAqIDAuMzQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDM2ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4zNTtcbiAgICAgIGNvbnN0IHNwZCA9IDg1ICsgTWF0aC5yYW5kb20oKSAqIDE3NTtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNzAsXG4gICAgICAgIHI6IDMgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgbGlmZTogMS4xICsgTWF0aC5yYW5kb20oKSAqIDAuNyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRQbGF5ZXJQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuc3VydmV5b3JTcHJpdGU/LnggPz8gMCksXG4gICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuc3VydmV5b3JTcHJpdGU/LnkgPz8gMCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNb251bWVudFNjYWxlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgucm91bmQodGhpcy5tb251bWVudFNjYWxlRmFjdG9yICogMTAwKSAvIDEwMDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oc2Vjb25kcywgMC4yNSkpO1xuICAgIHRoaXMudXBkYXRlRnJhbWUoZHQpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy51cGRhdGVGcmFtZShkdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZyYW1lKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5kYXNoT2Zmc2V0ID0gKHRoaXMuZGFzaE9mZnNldCArIGR0ICogMjgpICUgMjQ7XG5cbiAgICAvLyBHZW50bGUgZ3JvdW5kcXVha2Ugd29iYmxlIHdoZW4gcmF0aW8gaXMgaW52ZXJ0ZWQvbWlzbWF0Y2hlZFxuICAgIGlmICh0aGlzLnF1YWtlQWN0aXZlICYmIHRoaXMuY2FtZXJhcz8ubWFpbikge1xuICAgICAgY29uc3Qgc3ggPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzMCkgKiAzLjYgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxOSkgKiAxLjQ7XG4gICAgICBjb25zdCBzeSA9IE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDI0KSAqIDIuNDtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbChzeCwgc3kpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jYW1lcmFzPy5tYWluKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRTY3JvbGwoMCwgMCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHN1cnZleW9yIGlkbGUgYnJlYXRoZVxuICAgIGlmICh0aGlzLnN1cnZleW9yU3ByaXRlKSB7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLmdldFN1cnZleW9yU2NhbGUoKTtcbiAgICAgIHRoaXMuc3VydmV5b3JTcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlLCBiYXNlU2NhbGUgKiAoMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMykgKiAwLjAwOSkpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgc3VubGl0IGR1c3QgbW90ZXMgKyBjb25mZXR0aVxuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0KTtcblxuICAgIC8vIFJlZHJhdyBhbmltYXRlZCBkYXNoZWQgc2lnaHRsaW5lcyBkdXJpbmcgYWN0aXZlIGdhbWVwbGF5XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmRyYXdHZW9tZXRyeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGxheUJvdW5kcygpOiB7IHdpZHRoOiBudW1iZXI7IGhlaWdodDogbnVtYmVyOyBwbGF5VzogbnVtYmVyOyBncm91bmRZOiBudW1iZXIgfSB7XG4gICAgY29uc3Qgd2lkdGggPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGhlaWdodCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHBhbmVsUmVzZXJ2ZSA9XG4gICAgICB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJ1xuICAgICAgICA/IGhlaWdodCA8PSA1MDBcbiAgICAgICAgICA/IE1hdGgubWluKDMzNCwgd2lkdGggKiAwLjQ0KVxuICAgICAgICAgIDogTWF0aC5taW4oMzg4LCB3aWR0aCAqIDAuNDIpXG4gICAgICAgIDogMDtcbiAgICBjb25zdCBwbGF5VyA9IE1hdGgubWF4KDMyMCwgd2lkdGggLSBwYW5lbFJlc2VydmUpO1xuICAgIGNvbnN0IGdyb3VuZFkgPSBoZWlnaHQgKiAoaGVpZ2h0IDw9IDUwMCA/IDAuODUgOiAwLjgpO1xuICAgIHJldHVybiB7IHdpZHRoLCBoZWlnaHQsIHBsYXlXLCBncm91bmRZIH07XG4gIH1cblxuICBwcml2YXRlIGdldFN1cnZleW9yU2NhbGUoKTogbnVtYmVyIHtcbiAgICBjb25zdCB7IGhlaWdodCB9ID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkNsYW1wKChoZWlnaHQgKiAwLjI2KSAvIDUxMiwgMC4xOSwgMC40NCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBwbGF5VywgZ3JvdW5kWSB9ID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG5cbiAgICAvLyBBc3BlY3QtY292ZXIgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIHRoaXMuYmdJbWFnZS53aWR0aCwgaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBTdXJ2ZXlvciBvbiBsZWZ0IHRlcnJhY2VcbiAgICBjb25zdCBzdXJ2U2NhbGUgPSB0aGlzLmdldFN1cnZleW9yU2NhbGUoKTtcbiAgICBjb25zdCBzdXJ2WCA9IHBsYXlXICogKHRoaXMuc3RhZ2UuaWQgPT09ICdjYW55b24nID8gMC4xNCA6IDAuMTYpO1xuICAgIGNvbnN0IHN1cnZZID0gZ3JvdW5kWSArIChoZWlnaHQgPD0gNTAwID8gNiA6IDEyKTtcbiAgICB0aGlzLnN1cnZleW9yU3ByaXRlLnNldFBvc2l0aW9uKHN1cnZYLCBzdXJ2WSkuc2V0U2NhbGUoc3VydlNjYWxlKTtcblxuICAgIC8vIExhbmRtYXJrIG9uIHJpZ2h0IHNpZGUgb2YgcGxheSBhcmVhXG4gICAgY29uc3QgdGFyZ2V0SCA9IGhlaWdodCAqIChoZWlnaHQgPD0gNTAwID8gMC41MiA6IDAuNTYpO1xuICAgIHRoaXMuYmFzZUxhbmRtYXJrU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0YXJnZXRIIC8gNTEyLCAwLjM0LCAwLjkyKTtcbiAgICBjb25zdCBsYW5kbWFya1ggPVxuICAgICAgdGhpcy5zdGFnZS5pZCA9PT0gJ2NhbnlvbidcbiAgICAgICAgPyBwbGF5VyAqIDAuNzhcbiAgICAgICAgOiB0aGlzLnN0YWdlLmlkID09PSAnbGlnaHRob3VzZSdcbiAgICAgICAgPyBwbGF5VyAqIDAuNzlcbiAgICAgICAgOiBwbGF5VyAqIDAuNzU7XG4gICAgY29uc3QgbGFuZG1hcmtZID0gdGhpcy5zdGFnZS5pZCA9PT0gJ2NhbnlvbicgPyBncm91bmRZIC0gaGVpZ2h0ICogMC4wNCA6IGdyb3VuZFk7XG4gICAgdGhpcy5sYW5kbWFya1Nwcml0ZS5zZXRQb3NpdGlvbihsYW5kbWFya1gsIGxhbmRtYXJrWSk7XG4gICAgdGhpcy5hcHBseUxhbmRtYXJrVHJhbnNmb3JtKCk7XG5cbiAgICAvLyBHcm91bmQgbWlycm9yIGZvciBMaWdodGhvdXNlIHN0YWdlXG4gICAgY29uc3QgbWlycm9yU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoaGVpZ2h0ICogMC4xMSkgLyAyNTYsIDAuMTgsIDAuMzYpO1xuICAgIHRoaXMubWlycm9yU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24ocGxheVcgKiAwLjQzLCBncm91bmRZICsgNClcbiAgICAgIC5zZXRTY2FsZShtaXJyb3JTY2FsZSlcbiAgICAgIC5zZXRWaXNpYmxlKHRoaXMuc3RhZ2UudXNlc01pcnJvcik7XG5cbiAgICBpZiAodGhpcy5zdGFtcFZpc2libGUpIHtcbiAgICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0UG9zaXRpb24ocGxheVcgKiAwLjUsIE1hdGgubWF4KDEwNCwgaGVpZ2h0ICogMC4yMykpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0dlb21ldHJ5KCk7XG4gICAgdGhpcy5kcmF3TGVuc0FuZENyYWNrcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxhbmRtYXJrVHJhbnNmb3JtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sYW5kbWFya1Nwcml0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSB0aGlzLmJhc2VMYW5kbWFya1NjYWxlICogdGhpcy5jdXJyZW50TGFuZG1hcmtNdWx0aXBsaWVyO1xuICAgIC8vIFNsaWdodCBzcXVhc2gvc3RyZXRjaCBmbGFpciB3aGVuIGV4YWdnZXJhdGVkXG4gICAgY29uc3Qgc3ggPVxuICAgICAgdGhpcy5jdXJyZW50TGFuZG1hcmtNdWx0aXBsaWVyID4gMS4zNVxuICAgICAgICA/IHRoaXMuYmFzZUxhbmRtYXJrU2NhbGUgKiAoMSArICh0aGlzLmN1cnJlbnRMYW5kbWFya011bHRpcGxpZXIgLSAxKSAqIDAuMjgpXG4gICAgICAgIDogcztcbiAgICB0aGlzLmxhbmRtYXJrU3ByaXRlLnNldFNjYWxlKHN4LCBzKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZUxhYmVscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIHRoaXMubGFiZWxQb29sKSB7XG4gICAgICBlbnRyeS5iZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGVudHJ5LnRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGFiZWwoaWR4OiBudW1iZXIsIHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0U3RyOiBzdHJpbmcsIGFjY2VudCA9IDB4Yjg4NDJkLCB0ZXh0Q29sb3IgPSAnIzJiMjExOCcpOiB2b2lkIHtcbiAgICBpZiAoaWR4ID49IHRoaXMubGFiZWxQb29sLmxlbmd0aCkgcmV0dXJuO1xuICAgIGNvbnN0IHsgYmcsIHRleHQgfSA9IHRoaXMubGFiZWxQb29sW2lkeF07XG4gICAgdGV4dC5zZXRUZXh0KHRleHRTdHIpLnNldENvbG9yKHRleHRDb2xvcikuc2V0UG9zaXRpb24oeCwgeSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGV4dC53aWR0aCArIDE0O1xuICAgIGNvbnN0IGggPSB0ZXh0LmhlaWdodCArIDY7XG4gICAgYmcuY2xlYXIoKTtcbiAgICBiZy5maWxsU3R5bGUoMHhmYWYxZGUsIDAuOTQpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgNik7XG4gICAgYmcubGluZVN0eWxlKDEuOCwgYWNjZW50LCAwLjk1KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgNik7XG4gICAgYmcuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZExpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICB3aWR0aCA9IDIuNSxcbiAgICBhbHBoYSA9IDAuOTUsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoZGlzdCA8IDEpIHJldHVybjtcbiAgICBjb25zdCB1eCA9IGR4IC8gZGlzdDtcbiAgICBjb25zdCB1eSA9IGR5IC8gZGlzdDtcbiAgICBjb25zdCBkYXNoID0gMTA7XG4gICAgY29uc3QgZ2FwID0gODtcbiAgICBjb25zdCBzdHJpZGUgPSBkYXNoICsgZ2FwO1xuICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGZvciAobGV0IGQgPSAtKHRoaXMuZGFzaE9mZnNldCAlIHN0cmlkZSk7IGQgPCBkaXN0OyBkICs9IHN0cmlkZSkge1xuICAgICAgY29uc3QgcyA9IE1hdGgubWF4KDAsIGQpO1xuICAgICAgY29uc3QgZSA9IE1hdGgubWluKGRpc3QsIGQgKyBkYXNoKTtcbiAgICAgIGlmIChlID4gcykge1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyh4MSArIHV4ICogcywgeTEgKyB1eSAqIHMpO1xuICAgICAgICBnLmxpbmVUbyh4MSArIHV4ICogZSwgeTEgKyB1eSAqIGUpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaWdodEFuZ2xlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgeDogbnVtYmVyLCB5OiBudW1iZXIsIHNpemU6IG51bWJlciwgZGlyWDogbnVtYmVyLCBkaXJZOiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBnLmxpbmVTdHlsZSgyLCBjb2xvciwgMC45NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh4ICsgZGlyWCAqIHNpemUsIHkpO1xuICAgIGcubGluZVRvKHggKyBkaXJYICogc2l6ZSwgeSArIGRpclkgKiBzaXplKTtcbiAgICBnLmxpbmVUbyh4LCB5ICsgZGlyWSAqIHNpemUpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2VvbWV0cnkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmdlb0dmeCkgcmV0dXJuO1xuICAgIHRoaXMuZ2VvR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5oaWRlTGFiZWxzKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHsgcGxheVcsIGhlaWdodCwgZ3JvdW5kWSB9ID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2VvR2Z4O1xuICAgIGNvbnN0IGdvbGQgPSAweGQ0OWEyYTtcbiAgICBjb25zdCBpbmRpZ28gPSAweDFmNWM4YTtcbiAgICBjb25zdCB0ZXJyYWNvdHRhID0gMHhiODRhMmQ7XG4gICAgY29uc3QgaW5rID0gMHgyYjIxMTg7XG5cbiAgICBjb25zdCBzaG93QW5zd2VyID0gdGhpcy5zdGVwID09PSAnY29tcGxldGUnO1xuXG4gICAgaWYgKHRoaXMuc3RhZ2UuaWQgPT09ICdwYWdvZGEnKSB7XG4gICAgICAvLyBSZWZlcmVuY2Ugc2hhZG93IHRyaWFuZ2xlIChyb2QgcmlnaHQgbmV4dCB0byBzdXJ2ZXlvcilcbiAgICAgIGNvbnN0IHJvZFggPSBwbGF5VyAqIDAuMjg7XG4gICAgICBjb25zdCByb2RIID0gTWF0aC5taW4oODIsIGhlaWdodCAqIDAuMTQpO1xuICAgICAgY29uc3Qgcm9kU2hhZFcgPSBNYXRoLm1pbigxMDYsIHBsYXlXICogMC4xNCk7XG5cbiAgICAgIC8vIFNoYWRvdyBmaWxsXG4gICAgICBnLmZpbGxTdHlsZShnb2xkLCAwLjE4KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKHJvZFgsIGdyb3VuZFksIHJvZFgsIGdyb3VuZFkgLSByb2RILCByb2RYICsgcm9kU2hhZFcsIGdyb3VuZFkpO1xuICAgICAgLy8gUm9kIHZlcnRpY2FsIHBvbGVcbiAgICAgIGcubGluZVN0eWxlKDQsIDB4NmI0NDIzLCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhyb2RYLCBncm91bmRZKTtcbiAgICAgIGcubGluZVRvKHJvZFgsIGdyb3VuZFkgLSByb2RIKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgLy8gUm9kIHNoYWRvd1xuICAgICAgZy5saW5lU3R5bGUoMy41LCBnb2xkLCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhyb2RYLCBncm91bmRZKTtcbiAgICAgIGcubGluZVRvKHJvZFggKyByb2RTaGFkVywgZ3JvdW5kWSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIC8vIERhc2hlZCBzdW5iZWFtXG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIHJvZFgsIGdyb3VuZFkgLSByb2RILCByb2RYICsgcm9kU2hhZFcsIGdyb3VuZFksIGdvbGQsIDIuNSk7XG4gICAgICB0aGlzLmRyYXdSaWdodEFuZ2xlKGcsIHJvZFgsIGdyb3VuZFksIDEyLCAxLCAtMSwgdGhpcy5oaWdobGlnaHRUaGVvcmVtID09PSAnQUEnID8gdGVycmFjb3R0YSA6IGluayk7XG5cbiAgICAgIC8vIFN1biBhbmdsZSBhcmMgb24gcmVmXG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIHRlcnJhY290dGEsIDAuOTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHJvZFggKyByb2RTaGFkVywgZ3JvdW5kWSwgMjQsIE1hdGguUEksIE1hdGguUEkgKyBNYXRoLmF0YW4yKHJvZEgsIHJvZFNoYWRXKSwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFBhZ29kYSBzaGFkb3cgdHJpYW5nbGVcbiAgICAgIGNvbnN0IHBhZ1ggPSB0aGlzLmxhbmRtYXJrU3ByaXRlLng7XG4gICAgICBjb25zdCBwYWdUb3BZID0gZ3JvdW5kWSAtIE1hdGgubWF4KDUyLCB0aGlzLmxhbmRtYXJrU3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjkyKTtcbiAgICAgIGNvbnN0IHBhZ1NoYWRYID0gTWF0aC5tYXgocm9kWCArIHJvZFNoYWRXICsgMjQsIHBhZ1ggLSBwbGF5VyAqIDAuMjYpO1xuXG4gICAgICBnLmZpbGxTdHlsZShpbmRpZ28sIDAuMTYpO1xuICAgICAgZy5maWxsVHJpYW5nbGUocGFnWCwgZ3JvdW5kWSwgcGFnWCwgcGFnVG9wWSwgcGFnU2hhZFgsIGdyb3VuZFkpO1xuICAgICAgLy8gVmVydGljYWwgaGVpZ2h0IHNpZ2h0bGluZVxuICAgICAgZy5saW5lU3R5bGUoMywgaW5kaWdvLCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwYWdYLCBncm91bmRZKTtcbiAgICAgIGcubGluZVRvKHBhZ1gsIHBhZ1RvcFkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAvLyBQYWdvZGEgc2hhZG93IGFsb25nIGdyb3VuZFxuICAgICAgZy5saW5lU3R5bGUoNCwgaW5kaWdvLCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwYWdYLCBncm91bmRZKTtcbiAgICAgIGcubGluZVRvKHBhZ1NoYWRYLCBncm91bmRZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgLy8gRGFzaGVkIHN1bmJlYW1cbiAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgcGFnWCwgcGFnVG9wWSwgcGFnU2hhZFgsIGdyb3VuZFksIGluZGlnbywgMi44KTtcbiAgICAgIHRoaXMuZHJhd1JpZ2h0QW5nbGUoZywgcGFnWCwgZ3JvdW5kWSwgMTQsIC0xLCAtMSwgdGhpcy5oaWdobGlnaHRUaGVvcmVtID09PSAnQUEnID8gdGVycmFjb3R0YSA6IGluZGlnbyk7XG5cbiAgICAgIC8vIFN1biBhbmdsZSBhcmMgb24gcGFnb2RhXG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIHRlcnJhY290dGEsIDAuOTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHBhZ1NoYWRYLCBncm91bmRZLCAyOCwgLU1hdGguYXRhbjIoZ3JvdW5kWSAtIHBhZ1RvcFksIHBhZ1ggLSBwYWdTaGFkWCksIDAsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBMYWJlbHNcbiAgICAgIHRoaXMuZHJhd0xhYmVsKDAsIHJvZFggLSAyOCwgZ3JvdW5kWSAtIHJvZEggKiAwLjU1LCAnMiBtJywgZ29sZCk7XG4gICAgICB0aGlzLmRyYXdMYWJlbCgxLCByb2RYICsgcm9kU2hhZFcgKiAwLjUsIGdyb3VuZFkgKyAyMiwgJzMgbScsIGdvbGQpO1xuICAgICAgdGhpcy5kcmF3TGFiZWwoMiwgcm9kWCArIHJvZFNoYWRXIC0gMjIsIGdyb3VuZFkgLSAyNiwgJzM0XHUwMEIwJywgdGVycmFjb3R0YSwgJyM4ZTJkMTgnKTtcbiAgICAgIHRoaXMuZHJhd0xhYmVsKFxuICAgICAgICAzLFxuICAgICAgICBwYWdYICsgNDYsXG4gICAgICAgIChncm91bmRZICsgcGFnVG9wWSkgKiAwLjUsXG4gICAgICAgIHNob3dBbnN3ZXIgPyAnaCA9IDE4IG0nIDogJ2ggPSA/JyxcbiAgICAgICAgaW5kaWdvLFxuICAgICAgICAnIzE0NDI2NicsXG4gICAgICApO1xuICAgICAgdGhpcy5kcmF3TGFiZWwoNCwgKHBhZ1ggKyBwYWdTaGFkWCkgKiAwLjUsIGdyb3VuZFkgKyAyMiwgJzI3IG0nLCBpbmRpZ28sICcjMTQ0MjY2Jyk7XG4gICAgICB0aGlzLmRyYXdMYWJlbCg1LCBwYWdTaGFkWCArIDM2LCBncm91bmRZIC0gMjYsICczNFx1MDBCMCcsIHRlcnJhY290dGEsICcjOGUyZDE4Jyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YWdlLmlkID09PSAnY2FueW9uJykge1xuICAgICAgLy8gVHJhbnNpdCBzdGF0aW9uIHZlcnRleCBiZXR3ZWVuIG5lYXItYmFuayByZWZlcmVuY2UgdHJpYW5nbGUgYW5kIGNhbnlvbiB0cmlhbmdsZVxuICAgICAgY29uc3QgdnggPSBwbGF5VyAqIDAuMzY7XG4gICAgICBjb25zdCB2eSA9IGdyb3VuZFkgLSBoZWlnaHQgKiAwLjE0O1xuXG4gICAgICAvLyBOZWFyLWJhbmsgcmVmZXJlbmNlIHRyaWFuZ2xlIChsZWZ0IG9mIHZlcnRleClcbiAgICAgIGNvbnN0IHIxeCA9IHBsYXlXICogMC4yMTtcbiAgICAgIGNvbnN0IHIxeSA9IGdyb3VuZFkgLSBoZWlnaHQgKiAwLjMxO1xuICAgICAgY29uc3QgcjJ4ID0gcGxheVcgKiAwLjIyO1xuICAgICAgY29uc3QgcjJ5ID0gZ3JvdW5kWSAtIGhlaWdodCAqIDAuMDI7XG5cbiAgICAgIGcuZmlsbFN0eWxlKGdvbGQsIDAuMik7XG4gICAgICBnLmZpbGxUcmlhbmdsZSh2eCwgdnksIHIxeCwgcjF5LCByMngsIHIyeSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCBnb2xkLCAxKTtcbiAgICAgIGcuc3Ryb2tlVHJpYW5nbGUodngsIHZ5LCByMXgsIHIxeSwgcjJ4LCByMnkpO1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCByMXgsIHIxeSwgcjJ4LCByMnksIHRlcnJhY290dGEsIDIuNSk7XG5cbiAgICAgIC8vIENhbnlvbiB0cmlhbmdsZSAocmlnaHQgb2YgdmVydGV4LCBzcGFubmluZyB0byBtZXNhIHBpbGxhcilcbiAgICAgIGNvbnN0IGMxeCA9IHRoaXMubGFuZG1hcmtTcHJpdGUueCAtIDE2O1xuICAgICAgY29uc3QgYzF5ID0gTWF0aC5tYXgoOTYsIHRoaXMubGFuZG1hcmtTcHJpdGUueSAtIHRoaXMubGFuZG1hcmtTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuODIpO1xuICAgICAgY29uc3QgYzJ4ID0gdGhpcy5sYW5kbWFya1Nwcml0ZS54IC0gMTY7XG4gICAgICBjb25zdCBjMnkgPSB0aGlzLmxhbmRtYXJrU3ByaXRlLnkgLSAxMDtcblxuICAgICAgZy5maWxsU3R5bGUoaW5kaWdvLCAwLjE2KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKHZ4LCB2eSwgYzF4LCBjMXksIGMyeCwgYzJ5KTtcbiAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgdngsIHZ5LCBjMXgsIGMxeSwgaW5kaWdvLCAyLjgpO1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCB2eCwgdnksIGMyeCwgYzJ5LCBpbmRpZ28sIDIuOCk7XG4gICAgICBnLmxpbmVTdHlsZSgzLjUsIGluZGlnbywgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oYzF4LCBjMXkpO1xuICAgICAgZy5saW5lVG8oYzJ4LCBjMnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEluY2x1ZGVkIDYwXHUwMEIwIGFuZ2xlIGFyY3MgYXQgdHJhbnNpdCBzdGF0aW9uXG4gICAgICBnLmxpbmVTdHlsZSgyLjgsIHRlcnJhY290dGEsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHZ4LCB2eSwgMjQsIE1hdGguUEkgKiAwLjcyLCBNYXRoLlBJICogMS4yNCwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmModngsIHZ5LCAyNiwgLTAuNDYsIDAuMzIsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBMYWJlbHNcbiAgICAgIHRoaXMuZHJhd0xhYmVsKDAsICh2eCArIHIxeCkgKiAwLjUsICh2eSArIHIxeSkgKiAwLjUgLSAxNCwgJzUgbScsIGdvbGQpO1xuICAgICAgdGhpcy5kcmF3TGFiZWwoMSwgKHZ4ICsgcjJ4KSAqIDAuNSwgKHZ5ICsgcjJ5KSAqIDAuNSArIDE2LCAnOCBtJywgZ29sZCk7XG4gICAgICB0aGlzLmRyYXdMYWJlbCgyLCByMXggLSAyNCwgKHIxeSArIHIyeSkgKiAwLjUsICc3IG0nLCBnb2xkKTtcbiAgICAgIHRoaXMuZHJhd0xhYmVsKDMsIHZ4LCB2eSAtIDI4LCAnNjBcdTAwQjAgPSA2MFx1MDBCMCcsIHRlcnJhY290dGEsICcjOGUyZDE4Jyk7XG4gICAgICB0aGlzLmRyYXdMYWJlbCg0LCAodnggKyBjMXgpICogMC41LCAodnkgKyBjMXkpICogMC41IC0gMTYsICcyMCBtJywgaW5kaWdvLCAnIzE0NDI2NicpO1xuICAgICAgdGhpcy5kcmF3TGFiZWwoNSwgKHZ4ICsgYzJ4KSAqIDAuNSwgKHZ5ICsgYzJ5KSAqIDAuNSArIDE4LCAnMzIgbScsIGluZGlnbywgJyMxNDQyNjYnKTtcbiAgICAgIHRoaXMuZHJhd0xhYmVsKFxuICAgICAgICA2LFxuICAgICAgICBjMXggKyA0MixcbiAgICAgICAgKGMxeSArIGMyeSkgKiAwLjUsXG4gICAgICAgIHNob3dBbnN3ZXIgPyAndyA9IDI4IG0nIDogJ3cgPSA/JyxcbiAgICAgICAgaW5kaWdvLFxuICAgICAgICAnIzE0NDI2NicsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdGFnZSAzOiBDb2FzdGFsIExpZ2h0aG91c2UgKEdyb3VuZCBNaXJyb3IgKyBTU1MgQ2FsaWJyYXRpb24pXG4gICAgICBjb25zdCBtaXJYID0gdGhpcy5taXJyb3JTcHJpdGUueDtcbiAgICAgIGNvbnN0IG1pclkgPSBncm91bmRZO1xuICAgICAgY29uc3QgcmlnWCA9IHBsYXlXICogMC4yNTtcbiAgICAgIGNvbnN0IHJpZ1RvcFkgPSBncm91bmRZIC0gTWF0aC5taW4oMTEwLCBoZWlnaHQgKiAwLjE5KTtcblxuICAgICAgLy8gTGVmdCByZWZlcmVuY2Ugc2lnaHRpbmcgdHJpYW5nbGUgKDNtLCA0bSwgNW0pXG4gICAgICBnLmZpbGxTdHlsZShnb2xkLCAwLjIpO1xuICAgICAgZy5maWxsVHJpYW5nbGUocmlnWCwgbWlyWSwgcmlnWCwgcmlnVG9wWSwgbWlyWCwgbWlyWSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCBnb2xkLCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhyaWdYLCBtaXJZKTtcbiAgICAgIGcubGluZVRvKHJpZ1gsIHJpZ1RvcFkpO1xuICAgICAgZy5tb3ZlVG8ocmlnWCwgbWlyWSk7XG4gICAgICBnLmxpbmVUbyhtaXJYLCBtaXJZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCByaWdYLCByaWdUb3BZLCBtaXJYLCBtaXJZLCBnb2xkLCAyLjUpO1xuXG4gICAgICBjb25zdCBsaFggPSB0aGlzLmxhbmRtYXJrU3ByaXRlLng7XG4gICAgICBjb25zdCBsaFRvcFkgPSBNYXRoLm1heCg4NCwgZ3JvdW5kWSAtIHRoaXMubGFuZG1hcmtTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuOTQpO1xuXG4gICAgICBpZiAodGhpcy5zdGVwID09PSAndmVyaWZ5Jykge1xuICAgICAgICAvLyBTaG93IHRoZSBTU1MgY2FsaWJyYXRpb24gc3ViLXRyaWFuZ2xlICg2bSwgOG0sIDEwbSkgcmlnaHQgb2ZmIHRoZSBtaXJyb3IgXHUyMDE0IE5PIGFuZ2xlIGRlZ3JlZXMhXG4gICAgICAgIGNvbnN0IGNhbFggPSBtaXJYICsgKGxoWCAtIG1pclgpICogMC41ODtcbiAgICAgICAgY29uc3QgY2FsVG9wWSA9IGdyb3VuZFkgLSAoZ3JvdW5kWSAtIHJpZ1RvcFkpICogMS42ODtcbiAgICAgICAgZy5maWxsU3R5bGUoaW5kaWdvLCAwLjE4KTtcbiAgICAgICAgZy5maWxsVHJpYW5nbGUobWlyWCwgbWlyWSwgY2FsWCwgbWlyWSwgY2FsWCwgY2FsVG9wWSk7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIGluZGlnbywgMSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKG1pclgsIG1pclkpO1xuICAgICAgICBnLmxpbmVUbyhjYWxYLCBtaXJZKTtcbiAgICAgICAgZy5saW5lVG8oY2FsWCwgY2FsVG9wWSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIG1pclgsIG1pclksIGNhbFgsIGNhbFRvcFksIGluZGlnbywgMi44KTtcblxuICAgICAgICB0aGlzLmRyYXdMYWJlbCgwLCByaWdYIC0gMjQsIChtaXJZICsgcmlnVG9wWSkgKiAwLjUsICc0IG0nLCBnb2xkKTtcbiAgICAgICAgdGhpcy5kcmF3TGFiZWwoMSwgKHJpZ1ggKyBtaXJYKSAqIDAuNSwgbWlyWSArIDIyLCAnMyBtJywgZ29sZCk7XG4gICAgICAgIHRoaXMuZHJhd0xhYmVsKDIsIChyaWdYICsgbWlyWCkgKiAwLjUgKyA4LCAocmlnVG9wWSArIG1pclkpICogMC41IC0gMTQsICc1IG0nLCBnb2xkKTtcblxuICAgICAgICB0aGlzLmRyYXdMYWJlbCgzLCAobWlyWCArIGNhbFgpICogMC41LCBtaXJZICsgMjIsICc2IG0nLCBpbmRpZ28sICcjMTQ0MjY2Jyk7XG4gICAgICAgIHRoaXMuZHJhd0xhYmVsKDQsIGNhbFggKyAyOCwgKG1pclkgKyBjYWxUb3BZKSAqIDAuNSwgJzggbScsIGluZGlnbywgJyMxNDQyNjYnKTtcbiAgICAgICAgdGhpcy5kcmF3TGFiZWwoNSwgKG1pclggKyBjYWxYKSAqIDAuNSAtIDEwLCAobWlyWSArIGNhbFRvcFkpICogMC41IC0gMTYsICcxMCBtJywgaW5kaWdvLCAnIzE0NDI2NicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRnVsbCBtaXJyb3ItcmVmbGVjdGlvbiB0cmlhbmdsZSB0byBsaWdodGhvdXNlIGxhbnRlcm4gKDE4bSBiYXNlLCBoID0gPylcbiAgICAgICAgZy5maWxsU3R5bGUoaW5kaWdvLCAwLjE2KTtcbiAgICAgICAgZy5maWxsVHJpYW5nbGUobWlyWCwgbWlyWSwgbGhYLCBtaXJZLCBsaFgsIGxoVG9wWSk7XG4gICAgICAgIGcubGluZVN0eWxlKDMuNSwgaW5kaWdvLCAxKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8obWlyWCwgbWlyWSk7XG4gICAgICAgIGcubGluZVRvKGxoWCwgbWlyWSk7XG4gICAgICAgIGcubGluZVRvKGxoWCwgbGhUb3BZKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgbWlyWCwgbWlyWSwgbGhYLCBsaFRvcFksIGluZGlnbywgMi44KTtcblxuICAgICAgICB0aGlzLmRyYXdMYWJlbCgwLCByaWdYIC0gMjQsIChtaXJZICsgcmlnVG9wWSkgKiAwLjUsICc0IG0nLCBnb2xkKTtcbiAgICAgICAgdGhpcy5kcmF3TGFiZWwoMSwgKHJpZ1ggKyBtaXJYKSAqIDAuNSwgbWlyWSArIDIyLCAnMyBtJywgZ29sZCk7XG4gICAgICAgIHRoaXMuZHJhd0xhYmVsKDIsIChtaXJYICsgbGhYKSAqIDAuNSwgbWlyWSArIDIyLCAnMTggbScsIGluZGlnbywgJyMxNDQyNjYnKTtcbiAgICAgICAgdGhpcy5kcmF3TGFiZWwoXG4gICAgICAgICAgMyxcbiAgICAgICAgICBsaFggKyA0NCxcbiAgICAgICAgICAobWlyWSArIGxoVG9wWSkgKiAwLjUsXG4gICAgICAgICAgc2hvd0Fuc3dlciA/ICdoID0gMjQgbScgOiAnaCA9ID8nLFxuICAgICAgICAgIGluZGlnbyxcbiAgICAgICAgICAnIzE0NDI2NicsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGVuc0FuZENyYWNrcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGVuc0dmeCkgcmV0dXJuO1xuICAgIGNvbnN0IGcgPSB0aGlzLmxlbnNHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBwbGF5VyB9ID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG5cbiAgICAvLyBTdWJ0bGUgYnJhc3MgdHJhbnNpdCBjb3JuZXIgYnJhY2tldHMgYXJvdW5kIHRoZSBkaW9yYW1hXG4gICAgZy5saW5lU3R5bGUoMi41LCAweGI4ODQyZCwgMC40NSk7XG4gICAgY29uc3QgbSA9IDEwO1xuICAgIGNvbnN0IGIgPSAyMjtcbiAgICAvLyBUb3AtbGVmdCAmIGJvdHRvbS1sZWZ0IGJyYXNzIHRpY2tzXG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhtLCBtICsgYik7XG4gICAgZy5saW5lVG8obSwgbSk7XG4gICAgZy5saW5lVG8obSArIGIsIG0pO1xuICAgIGcubW92ZVRvKG0sIGhlaWdodCAtIG0gLSBiKTtcbiAgICBnLmxpbmVUbyhtLCBoZWlnaHQgLSBtKTtcbiAgICBnLmxpbmVUbyhtICsgYiwgaGVpZ2h0IC0gbSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBpZiAodGhpcy5jcmFja0xldmVsIDw9IDApIHJldHVybjtcblxuICAgIC8vIFNwcmVhZGluZyBvcHRpY2FsIGdsYXNzIG1pcnJvciBjcmFja3MgYWNyb3NzIHRoZSB0cmFuc2l0IGxlbnNcbiAgICBjb25zdCBveCA9IHBsYXlXICogMC4xMjtcbiAgICBjb25zdCBveSA9IGhlaWdodCAqIDAuMjI7XG4gICAgY29uc3QgYnJhbmNoZXM6IFtudW1iZXIsIG51bWJlcl1bXVtdID0gW1xuICAgICAgW1xuICAgICAgICBbb3gsIG95XSxcbiAgICAgICAgW294ICsgNTQsIG95ICsgMzJdLFxuICAgICAgICBbb3ggKyAxMjgsIG95ICsgNDZdLFxuICAgICAgICBbb3ggKyAxOTUsIG95ICsgOTJdLFxuICAgICAgXSxcbiAgICAgIFtcbiAgICAgICAgW294ICsgNTQsIG95ICsgMzJdLFxuICAgICAgICBbb3ggKyA3OCwgb3kgKyA5OF0sXG4gICAgICAgIFtveCArIDExMiwgb3kgKyAxNjVdLFxuICAgICAgXSxcbiAgICAgIFtcbiAgICAgICAgW294ICsgMTI4LCBveSArIDQ2XSxcbiAgICAgICAgW294ICsgMTg2LCBveSArIDE4XSxcbiAgICAgICAgW294ICsgMjY1LCBveSArIDM4XSxcbiAgICAgICAgW294ICsgMzM1LCBveSArIDE1XSxcbiAgICAgIF0sXG4gICAgICBbXG4gICAgICAgIFtwbGF5VyAqIDAuODgsIGhlaWdodCAqIDAuMThdLFxuICAgICAgICBbcGxheVcgKiAwLjc4LCBoZWlnaHQgKiAwLjNdLFxuICAgICAgICBbcGxheVcgKiAwLjY2LCBoZWlnaHQgKiAwLjM1XSxcbiAgICAgICAgW3BsYXlXICogMC41NiwgaGVpZ2h0ICogMC40OF0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICBbcGxheVcgKiAwLjc4LCBoZWlnaHQgKiAwLjNdLFxuICAgICAgICBbcGxheVcgKiAwLjgyLCBoZWlnaHQgKiAwLjQ2XSxcbiAgICAgICAgW3BsYXlXICogMC43MiwgaGVpZ2h0ICogMC41OF0sXG4gICAgICBdLFxuICAgIF07XG5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMuY3JhY2tMZXZlbCA9PT0gMSA/IDIgOiB0aGlzLmNyYWNrTGV2ZWwgPT09IDIgPyA0IDogYnJhbmNoZXMubGVuZ3RoO1xuICAgIC8vIFN1YnRsZSBmcm9zdHkgdGludFxuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjA0ICogdGhpcy5jcmFja0xldmVsKTtcbiAgICBnLmZpbGxSZWN0KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwdHMgPSBicmFuY2hlc1tpXTtcbiAgICAgIC8vIERhcmsgc2hhZG93IGNyYWNrXG4gICAgICBnLmxpbmVTdHlsZSgzLjIsIDB4MmIyMTE4LCAwLjU1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdHNbMF1bMF0gKyAxLCBwdHNbMF1bMV0gKyAxKTtcbiAgICAgIGZvciAobGV0IGogPSAxOyBqIDwgcHRzLmxlbmd0aDsgaisrKSBnLmxpbmVUbyhwdHNbal1bMF0gKyAxLCBwdHNbal1bMV0gKyAxKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBDcmlzcCBjcnlzdGFsbGluZSBoaWdobGlnaHRcbiAgICAgIGcubGluZVN0eWxlKDEuOCwgMHhmZmZhZjAsIDAuOTIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHB0c1swXVswXSwgcHRzWzBdWzFdKTtcbiAgICAgIGZvciAobGV0IGogPSAxOyBqIDwgcHRzLmxlbmd0aDsgaisrKSBnLmxpbmVUbyhwdHNbal1bMF0sIHB0c1tqXVsxXSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmR1c3RHZngpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5kdXN0R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICAvLyBXYXJtIHN1bmxpdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKyBtLnggKiAwLjAxKSAqIDQgKiBkdDtcbiAgICAgIGlmIChtLnggPiB3aWR0aCArIDEwKSBtLnggPSAtMTA7XG4gICAgICBpZiAobS55IDwgLTEwKSBtLnkgPSBoZWlnaHQgKyAxMDtcbiAgICAgIGlmIChtLnkgPiBoZWlnaHQgKyAxMCkgbS55ID0gLTEwO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmY1ZDYsIG0uYSk7XG4gICAgICBnLmZpbGxDaXJjbGUobS54LCBtLnksIG0ucik7XG4gICAgfVxuXG4gICAgLy8gQ2VsZWJyYXRvcnkgY29uZmV0dGlcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBjLnggKz0gYy52eCAqIGR0O1xuICAgICAgYy55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMudnkgKz0gMjYwICogZHQ7XG4gICAgICBjLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoYy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgZy5maWxsU3R5bGUoYy5jb2xvciwgTWF0aC5taW4oMSwgYy5saWZlKSk7XG4gICAgICBnLmZpbGxSZWN0KGMueCAtIGMuciwgYy55IC0gYy5yICogMC42LCBjLnIgKiAyLCBjLnIgKiAxLjIpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgU2ltaWxhcml0eVRoZW9yZW0sIFN0YWdlQ29uZmlnLCBTdXJ2ZXlTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFRoZW9yZW06ICh0aGVvcmVtOiBTaW1pbGFyaXR5VGhlb3JlbSkgPT4gdm9pZDtcbiAgb25Ib3ZlclRoZW9yZW06ICh0aGVvcmVtOiBTaW1pbGFyaXR5VGhlb3JlbSB8IG51bGwpID0+IHZvaWQ7XG4gIG9uU3VibWl0UHJvcG9ydGlvbjogKHNsb3RzOiBbc3RyaW5nLCBzdHJpbmcsIHN0cmluZ10pID0+IHZvaWQ7XG4gIG9uU3VibWl0QW5zd2VyOiAodmFsdWU6IG51bWJlcikgPT4gdm9pZDtcbiAgb25OZXh0U3RhZ2U6ICgpID0+IHZvaWQ7XG4gIG9uUmVjYWxpYnJhdGU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25VaUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgU3VydmV5SHVkIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSBzdGFnZTogU3RhZ2VDb25maWcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGVwOiBTdXJ2ZXlTdGVwID0gJ3ZlcmlmeSc7XG5cbiAgLy8gU3RlcCAyIHN0YXRlXG4gIHByaXZhdGUgc2xvdHM6IChzdHJpbmcgfCBudWxsKVtdID0gW251bGwsIG51bGwsIG51bGxdO1xuICBwcml2YXRlIGFjdGl2ZVNsb3QgPSAwO1xuXG4gIC8vIFN0ZXAgMyBzdGF0ZVxuICBwcml2YXRlIGlucHV0U3RyID0gJyc7XG5cbiAgLy8gQ2FjaGVkIGVsZW1lbnRzXG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgc2l0ZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaXRlLWJhZGdlJykhO1xuICBwcml2YXRlIHNpdGVOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaXRlLW5hbWUnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZWNhbGlicmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVjYWxpYnJhdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG5vdGVib29rQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub3RlYm9vay1jYXJkJykhO1xuICBwcml2YXRlIGNoaXAxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtMScpITtcbiAgcHJpdmF0ZSBjaGlwMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGlwLTInKSE7XG4gIHByaXZhdGUgY2hpcDMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hpcC0zJykhO1xuICBwcml2YXRlIHBhbmVsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgcGFuZWxEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWRlc2MnKSE7XG5cbiAgcHJpdmF0ZSBzdGVwMUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlcC0xLWJvZHknKSE7XG4gIHByaXZhdGUgc3RlcDJCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtMi1ib2R5JykhO1xuICBwcml2YXRlIHN0ZXAzQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLTMtYm9keScpITtcbiAgcHJpdmF0ZSBzdGVwQ29tcGxldGVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtY29tcGxldGUtYm9keScpITtcblxuICBwcml2YXRlIHVua25vd25MYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1bmtub3duLWxhYmVsJykhO1xuICBwcml2YXRlIHNsb3RCdXR0b25zID0gW1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LTAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xvdC0xJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3QtMicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICBdO1xuICBwcml2YXRlIHRpbGVCYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbGUtYmFuaycpITtcbiAgcHJpdmF0ZSBidG5DbGVhclNsb3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhci1zbG90cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNoZWNrUmF0aW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNoZWNrLXJhdGlvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsb2NrZWRFcSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrZWQtZXEnKSE7XG4gIHByaXZhdGUgYW5zd2VyVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5zd2VyLXZhbHVlJykhO1xuICBwcml2YXRlIGFuc3dlclVuaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5zd2VyLXVuaXQnKSE7XG4gIHByaXZhdGUgYnRuU3VibWl0QW5zd2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdWJtaXQtYW5zd2VyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dFN0YWdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXN0YWdlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYm94JykhO1xuXG4gIHByaXZhdGUgdGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5UmFuayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXJhbmsnKSE7XG4gIHByaXZhdGUgc3VtbWFyeVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKSE7XG4gIHByaXZhdGUgbGVkZ2VyTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWRnZXItbGlzdCcpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zY29yZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5QmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWJlc3QnKSE7XG4gIHByaXZhdGUgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlcGxheSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0F1ZGlvOiBPZmYnIDogJ0F1ZGlvOiBPbic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlY2FsaWJyYXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZWNhbGlicmF0ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RlcCAxIHRoZW9yZW0gYnV0dG9uc1xuICAgIGNvbnN0IHRoZW9yZW1CdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50aGVvcmVtLWJ0bicpO1xuICAgIHRoZW9yZW1CdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgdGhlb3JlbSA9IGJ0bi5kYXRhc2V0LnRoZW9yZW0gYXMgU2ltaWxhcml0eVRoZW9yZW07XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFRoZW9yZW0odGhlb3JlbSk7XG4gICAgICB9KTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZW50ZXInLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkhvdmVyVGhlb3JlbSh0aGVvcmVtKSk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ib3ZlclRoZW9yZW0obnVsbCkpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RlcCAyIHNsb3RzXG4gICAgdGhpcy5zbG90QnV0dG9ucy5mb3JFYWNoKChidG4sIGlkeCkgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2xvdHNbaWR4XSAhPT0gbnVsbCkge1xuICAgICAgICAgIHRoaXMuc2xvdHNbaWR4XSA9IG51bGw7XG4gICAgICAgICAgdGhpcy5hY3RpdmVTbG90ID0gaWR4O1xuICAgICAgICAgIHRoaXMucmVuZGVyUHJvcG9ydGlvblVJKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVTbG90ID0gaWR4O1xuICAgICAgICAgIHRoaXMucmVuZGVyUHJvcG9ydGlvblVJKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbGVhclNsb3RzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLnNsb3RzID0gW251bGwsIG51bGwsIG51bGxdO1xuICAgICAgdGhpcy5hY3RpdmVTbG90ID0gMDtcbiAgICAgIHRoaXMucmVuZGVyUHJvcG9ydGlvblVJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNoZWNrUmF0aW8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zbG90cy5zb21lKChzKSA9PiBzID09PSBudWxsKSkge1xuICAgICAgICB0aGlzLnNob3dGZWVkYmFjaygnRmlsbCBhbGwgdGhyZWUgcmF0aW8gc2xvdHMgZmlyc3QgYnkgdGFwcGluZyB0aGUgc2lkZSB0aWxlcy4nLCAnd2FybicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN1Ym1pdFByb3BvcnRpb24oW3RoaXMuc2xvdHNbMF0hLCB0aGlzLnNsb3RzWzFdISwgdGhpcy5zbG90c1syXSFdKTtcbiAgICB9KTtcblxuICAgIC8vIFN0ZXAgMyBrZXlwYWRcbiAgICBjb25zdCBrZXlCdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJyNrZXlwYWQtZ3JpZCAua2V5LWJ0bicpO1xuICAgIGtleUJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgICB0aGlzLmhhbmRsZUtleShidG4uZGF0YXNldC5rZXkgfHwgJycpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN1Ym1pdEFuc3dlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG51bSA9IE51bWJlcih0aGlzLmlucHV0U3RyKTtcbiAgICAgIGlmICghdGhpcy5pbnB1dFN0ciB8fCAhTnVtYmVyLmlzRmluaXRlKG51bSkpIHtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ0VudGVyIGEgbnVtYmVyIHVzaW5nIHRoZSBicmFzcyBrZXlwYWQgb3IgeW91ciBrZXlib2FyZC4nLCAnd2FybicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN1Ym1pdEFuc3dlcihudW0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0U3RhZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dFN0YWdlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgY29tZm9ydFxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgJiYgIXRoaXMuYnRuU3RhcnQuZGlzYWJsZWQpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0ZXAgPT09ICdzb2x2ZScpIHtcbiAgICAgICAgaWYgKC9eWzAtOV0kLy50ZXN0KGUua2V5KSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZUtleShlLmtleSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlS2V5KCdiYWNrJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5idG5TdWJtaXRBbnN3ZXIuY2xpY2soKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0ZXAgPT09ICdjb21wbGV0ZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0U3RhZ2UoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeShpc011dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnQmVnaW4gU3VydmV5JztcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBpc011dGVkID8gJ0F1ZGlvOiBPZmYnIDogJ0F1ZGlvOiBPbic7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm5vdGVib29rQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UGxheWluZygpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5ub3RlYm9va0NhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1N1bW1hcnkoXG4gICAgc3RhZ2VzOiBTdGFnZUNvbmZpZ1tdLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgYmVzdFNjb3JlOiBudW1iZXIsXG4gICAgbWlzdGFrZXM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubm90ZWJvb2tDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgcmFuayA9XG4gICAgICBtaXN0YWtlcyA9PT0gMFxuICAgICAgICA/ICdSb3lhbCBNYXN0ZXIgQ2FydG9ncmFwaGVyJ1xuICAgICAgICA6IG1pc3Rha2VzIDw9IDJcbiAgICAgICAgPyAnU2VuaW9yIEZpZWxkIEdlb21ldGVyJ1xuICAgICAgICA6ICdFeHBlZGl0aW9uIFN1cnZleW9yJztcbiAgICB0aGlzLnN1bW1hcnlSYW5rLnRleHRDb250ZW50ID0gcmFuaztcbiAgICB0aGlzLnN1bW1hcnlTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICBtaXN0YWtlcyA9PT0gMFxuICAgICAgICA/ICdGbGF3bGVzcyBvcHRpY3MhIEV2ZXJ5IHRyaWFuZ2xlIHNpbWlsYXJpdHkgYW5kIHByb3BvcnRpb24gdmVyaWZpZWQgd2l0aG91dCBhIHNpbmdsZSBsZW5zIGNyYWNrLidcbiAgICAgICAgOiAnQWxsIHRocmVlIGhlcml0YWdlIGxhbmRtYXJrcyB2ZXJpZmllZCBhbmQgc3RhbXBlZCBpbiB0aGUgUm95YWwgU3VydmV5IEFyY2hpdmUuJztcblxuICAgIHRoaXMubGVkZ2VyTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHN0YWdlcykge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ2xlZGdlci1yb3cnO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8c3Ryb25nPiR7c3QubmFtZX08L3N0cm9uZz48YnIgLz5cbiAgICAgICAgICA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4OyBjb2xvcjojNWQ0YTM2O1wiPiR7c3QubWV0aG9kQmFkZ2V9IFx1MDBCNyAke3N0LnRoZW9yZW19IFNpbWlsYXJpdHk8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cImxlZGdlci1zdGFtcFwiPiR7c3QuYW5zd2VyfSAke3N0LnVuaXR9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIHRoaXMubGVkZ2VyTGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH1cblxuICAgIHRoaXMuc3VtbWFyeVNjb3JlLnRleHRDb250ZW50ID0gYFNjb3JlOiAke3Njb3JlfWA7XG4gICAgdGhpcy5zdW1tYXJ5QmVzdC50ZXh0Q29udGVudCA9IGBCZXN0OiAke2Jlc3RTY29yZX1gO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVNjb3JlKHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYFNjb3JlOiAke3Njb3JlfWA7XG4gIH1cblxuICBwdWJsaWMgc2V0Q3JhY2tWaXNpYmxlKGNyYWNrZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blJlY2FsaWJyYXRlLnN0eWxlLmRpc3BsYXkgPSBjcmFja2VkID8gJ2lubGluZS1mbGV4JyA6ICdub25lJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdGFnZShzdGFnZTogU3RhZ2VDb25maWcsIHRvdGFsU3RhZ2VzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlID0gc3RhZ2U7XG4gICAgdGhpcy5zbG90cyA9IFtudWxsLCBudWxsLCBudWxsXTtcbiAgICB0aGlzLmFjdGl2ZVNsb3QgPSAwO1xuICAgIHRoaXMuaW5wdXRTdHIgPSAnJztcblxuICAgIHRoaXMuc2l0ZUJhZGdlLnRleHRDb250ZW50ID0gYFNpdGUgJHtzdGFnZS5pbmRleCArIDF9IC8gJHt0b3RhbFN0YWdlc31gO1xuICAgIHRoaXMuc2l0ZU5hbWUudGV4dENvbnRlbnQgPSBzdGFnZS5uYW1lO1xuICAgIHRoaXMudW5rbm93bkxhYmVsLnRleHRDb250ZW50ID0gc3RhZ2UudW5rbm93bk5hbWU7XG4gICAgdGhpcy5hbnN3ZXJVbml0LnRleHRDb250ZW50ID0gc3RhZ2UudW5pdCA9PT0gJ20nID8gJ21ldGVycycgOiBzdGFnZS51bml0O1xuICAgIHRoaXMuYnRuTmV4dFN0YWdlLnRleHRDb250ZW50ID1cbiAgICAgIHN0YWdlLmluZGV4ICsgMSA8IHRvdGFsU3RhZ2VzID8gJ05leHQgTGFuZG1hcmsgXHUyMTkyJyA6ICdWaWV3IEV4cGVkaXRpb24gTG9nIFx1MjE5Mic7XG5cbiAgICB0aGlzLmJ1aWxkVGlsZUJhbmsoc3RhZ2UpO1xuICAgIHRoaXMuc2V0U3RlcCgndmVyaWZ5Jyk7XG4gICAgdGhpcy5jbGVhckZlZWRiYWNrKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RlcChzdGVwOiBTdXJ2ZXlTdGVwLCBsb2NrZWRFcXVhdGlvblRleHQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXAgPSBzdGVwO1xuICAgIGlmICghdGhpcy5zdGFnZSkgcmV0dXJuO1xuXG4gICAgLy8gU3RlcCBjaGlwc1xuICAgIHRoaXMuY2hpcDEuY2xhc3NOYW1lID0gJ3N0ZXAtY2hpcCcgKyAoc3RlcCA9PT0gJ3ZlcmlmeScgPyAnIGFjdGl2ZScgOiAnIGRvbmUnKTtcbiAgICB0aGlzLmNoaXAyLmNsYXNzTmFtZSA9XG4gICAgICAnc3RlcC1jaGlwJyArIChzdGVwID09PSAncHJvcG9ydGlvbicgPyAnIGFjdGl2ZScgOiBzdGVwID09PSAnc29sdmUnIHx8IHN0ZXAgPT09ICdjb21wbGV0ZScgPyAnIGRvbmUnIDogJycpO1xuICAgIHRoaXMuY2hpcDMuY2xhc3NOYW1lID1cbiAgICAgICdzdGVwLWNoaXAnICsgKHN0ZXAgPT09ICdzb2x2ZScgPyAnIGFjdGl2ZScgOiBzdGVwID09PSAnY29tcGxldGUnID8gJyBkb25lJyA6ICcnKTtcblxuICAgIHRoaXMuc3RlcDFCb2R5LnN0eWxlLmRpc3BsYXkgPSBzdGVwID09PSAndmVyaWZ5JyA/ICdibG9jaycgOiAnbm9uZSc7XG4gICAgdGhpcy5zdGVwMkJvZHkuc3R5bGUuZGlzcGxheSA9IHN0ZXAgPT09ICdwcm9wb3J0aW9uJyA/ICdmbGV4JyA6ICdub25lJztcbiAgICB0aGlzLnN0ZXAzQm9keS5zdHlsZS5kaXNwbGF5ID0gc3RlcCA9PT0gJ3NvbHZlJyA/ICdmbGV4JyA6ICdub25lJztcbiAgICB0aGlzLnN0ZXBDb21wbGV0ZUJvZHkuc3R5bGUuZGlzcGxheSA9IHN0ZXAgPT09ICdjb21wbGV0ZScgPyAnZmxleCcgOiAnbm9uZSc7XG5cbiAgICBpZiAoc3RlcCA9PT0gJ3ZlcmlmeScpIHtcbiAgICAgIHRoaXMucGFuZWxUaXRsZS50ZXh0Q29udGVudCA9ICdTdGVwIDEgXHUwMEI3IFZlcmlmeSBTaW1pbGFyaXR5JztcbiAgICAgIHRoaXMucGFuZWxEZXNjLnRleHRDb250ZW50ID0gdGhpcy5zdGFnZS50aGVvcmVtUHJvbXB0O1xuICAgIH0gZWxzZSBpZiAoc3RlcCA9PT0gJ3Byb3BvcnRpb24nKSB7XG4gICAgICB0aGlzLnBhbmVsVGl0bGUudGV4dENvbnRlbnQgPSAnU3RlcCAyIFx1MDBCNyBNYXRjaCBDb3JyZXNwb25kaW5nIFNpZGVzJztcbiAgICAgIHRoaXMucGFuZWxEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1BsYWNlIHRoZSB0aHJlZSBzaWRlIHRpbGVzIGluIHN0cmljdCBjb3JyZXNwb25kaW5nIG9yZGVyIHRvIGZvcm0gYSB2YWxpZCBwcm9wb3J0aW9uLic7XG4gICAgICB0aGlzLnJlbmRlclByb3BvcnRpb25VSSgpO1xuICAgIH0gZWxzZSBpZiAoc3RlcCA9PT0gJ3NvbHZlJykge1xuICAgICAgdGhpcy5wYW5lbFRpdGxlLnRleHRDb250ZW50ID0gJ1N0ZXAgMyBcdTAwQjcgU29sdmUgdGhlIFByb3BvcnRpb24nO1xuICAgICAgdGhpcy5wYW5lbERlc2MudGV4dENvbnRlbnQgPSBgQ29tcHV0ZSAke3RoaXMuc3RhZ2UudW5rbm93bk5hbWV9IHVzaW5nIHRoZSB2ZXJpZmllZCByYXRpbyBiZWxvdy5gO1xuICAgICAgdGhpcy5sb2NrZWRFcS50ZXh0Q29udGVudCA9IGxvY2tlZEVxdWF0aW9uVGV4dCB8fCAnJztcbiAgICAgIHRoaXMuaW5wdXRTdHIgPSAnJztcbiAgICAgIHRoaXMuYW5zd2VyVmFsdWUudGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICB9IGVsc2UgaWYgKHN0ZXAgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIHRoaXMucGFuZWxUaXRsZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhZ2UubmFtZX0gVmVyaWZpZWQhYDtcbiAgICAgIHRoaXMucGFuZWxEZXNjLnRleHRDb250ZW50ID0gYFN1cnZleSBsb2cgc3RhbXBlZCBhdCAke3RoaXMuc3RhZ2UuYW5zd2VyfSAke3RoaXMuc3RhZ2UudW5pdH0uIFJlYWR5IHRvIHBhY2sgdGhlIGJyYXNzIHRyYW5zaXQgZm9yIHRoZSBuZXh0IHNpdGUuYDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0ZlZWRiYWNrKG1lc3NhZ2U6IHN0cmluZywga2luZDogJ3dhcm4nIHwgJ29rJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCb3gudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tCb3guY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJveCBzaG93ICR7a2luZH1gO1xuICB9XG5cbiAgcHVibGljIGNsZWFyRmVlZGJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0JveC5jbGFzc05hbWUgPSAnZmVlZGJhY2stYm94JztcbiAgICB0aGlzLmZlZWRiYWNrQm94LnRleHRDb250ZW50ID0gJyc7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGlsZUJhbmsoc3RhZ2U6IFN0YWdlQ29uZmlnKTogdm9pZCB7XG4gICAgdGhpcy50aWxlQmFuay5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHRpbGUgb2Ygc3RhZ2UudGlsZXMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnc2lkZS10aWxlJztcbiAgICAgIGJ0bi5kYXRhc2V0LnRpbGVJZCA9IHRpbGUuaWQ7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSB0aWxlLmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5wbGFjZVRpbGUodGlsZS5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudGlsZUJhbmsuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYWNlVGlsZSh0aWxlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIC8vIElmIGFscmVhZHkgcGxhY2VkLCByZW1vdmUgaXQgZnJvbSBpdHMgb2xkIHNsb3RcbiAgICBjb25zdCBleGlzdGluZ0lkeCA9IHRoaXMuc2xvdHMuaW5kZXhPZih0aWxlSWQpO1xuICAgIGlmIChleGlzdGluZ0lkeCAhPT0gLTEpIHtcbiAgICAgIHRoaXMuc2xvdHNbZXhpc3RpbmdJZHhdID0gbnVsbDtcbiAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IGV4aXN0aW5nSWR4O1xuICAgICAgdGhpcy5yZW5kZXJQcm9wb3J0aW9uVUkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQbGFjZSBpbnRvIGFjdGl2ZVNsb3QgKG9yIGZpcnN0IGVtcHR5KVxuICAgIGxldCB0YXJnZXQgPSB0aGlzLmFjdGl2ZVNsb3Q7XG4gICAgaWYgKHRoaXMuc2xvdHNbdGFyZ2V0XSAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgZmlyc3RFbXB0eSA9IHRoaXMuc2xvdHMuaW5kZXhPZihudWxsKTtcbiAgICAgIHRhcmdldCA9IGZpcnN0RW1wdHkgIT09IC0xID8gZmlyc3RFbXB0eSA6IHRhcmdldDtcbiAgICB9XG4gICAgdGhpcy5zbG90c1t0YXJnZXRdID0gdGlsZUlkO1xuXG4gICAgY29uc3QgbmV4dEVtcHR5ID0gdGhpcy5zbG90cy5pbmRleE9mKG51bGwpO1xuICAgIHRoaXMuYWN0aXZlU2xvdCA9IG5leHRFbXB0eSAhPT0gLTEgPyBuZXh0RW1wdHkgOiB0YXJnZXQ7XG4gICAgdGhpcy5yZW5kZXJQcm9wb3J0aW9uVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUHJvcG9ydGlvblVJKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGFnZSkgcmV0dXJuO1xuICAgIGNvbnN0IHRpbGVNYXAgPSBuZXcgTWFwKHRoaXMuc3RhZ2UudGlsZXMubWFwKCh0KSA9PiBbdC5pZCwgdF0pKTtcblxuICAgIHRoaXMuc2xvdEJ1dHRvbnMuZm9yRWFjaCgoYnRuLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHRpZCA9IHRoaXMuc2xvdHNbaWR4XTtcbiAgICAgIGlmICh0aWQgJiYgdGlsZU1hcC5oYXModGlkKSkge1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSB0aWxlTWFwLmdldCh0aWQpIS5sYWJlbDtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2ZpbGxlZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ1RhcCBhIHNpZGUnO1xuICAgICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnZmlsbGVkJyk7XG4gICAgICB9XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLXNsb3QnLCBpZHggPT09IHRoaXMuYWN0aXZlU2xvdCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBiYW5rQnRucyA9IHRoaXMudGlsZUJhbmsucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zaWRlLXRpbGUnKTtcbiAgICBiYW5rQnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHRpZCA9IGJ0bi5kYXRhc2V0LnRpbGVJZCB8fCAnJztcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCd1c2VkJywgdGhpcy5zbG90cy5pbmNsdWRlcyh0aWQpKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5KGtleTogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKGtleSA9PT0gJ2JhY2snKSB7XG4gICAgICB0aGlzLmlucHV0U3RyID0gdGhpcy5pbnB1dFN0ci5zbGljZSgwLCAtMSk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdjbGVhcicpIHtcbiAgICAgIHRoaXMuaW5wdXRTdHIgPSAnJztcbiAgICB9IGVsc2UgaWYgKC9eWzAtOV0kLy50ZXN0KGtleSkgJiYgdGhpcy5pbnB1dFN0ci5sZW5ndGggPCA0KSB7XG4gICAgICB0aGlzLmlucHV0U3RyICs9IGtleTtcbiAgICB9XG4gICAgdGhpcy5hbnN3ZXJWYWx1ZS50ZXh0Q29udGVudCA9IHRoaXMuaW5wdXRTdHIgfHwgJ1x1MjAxNCc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcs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QUFJLHdCQUF3QixNQUFNLFNBQVM7QUFBQSxVQUM3RDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLE9BQU87QUFDTCxZQUFJLGFBQWEseUJBQXlCLE1BQU0sU0FBUyxJQUFJLE1BQU07QUFBQSxNQUNyRTtBQUFBLElBQ0Y7QUFFQSxhQUFTLGtCQUF3QjtBQUMvQixVQUFJLFdBQVcsYUFBYSxTQUFTLFdBQVk7QUFFakQsVUFBSSxhQUFhLElBQUksT0FBTyxRQUFRO0FBQ2xDO0FBQ0EseUJBQWlCO0FBQUEsTUFDbkIsT0FBTztBQUNMLGlCQUFTO0FBQ1QsY0FBTSxRQUFRLFVBQVU7QUFDeEIsbUJBQVc7QUFBQSxVQUNULGVBQWU7QUFBQSxVQUNmLFdBQVcsS0FBSyxJQUFJLFNBQVMsV0FBVyxLQUFLO0FBQUEsVUFDN0MsZUFBZSxTQUFTLGdCQUFnQjtBQUFBLFFBQzFDO0FBQ0EsYUFBSyxVQUFVLDBCQUEwQixRQUFRO0FBQ2pELFlBQUksWUFBWSxRQUFRLE9BQU8sU0FBUyxXQUFXLGFBQWE7QUFBQSxNQUNsRTtBQUFBLElBQ0Y7QUFFQSxhQUFTLG1CQUFzQztBQUM3QyxZQUFNLFFBQVEsT0FBTyxVQUFVLEtBQUssT0FBTyxDQUFDO0FBQzVDLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQTtBQUFBLFFBQ0EsT0FBTyxLQUFLLElBQUksR0FBRyxJQUFJLFVBQVU7QUFBQSxRQUNqQztBQUFBLFFBQ0EsU0FBUyxNQUFNO0FBQUEsUUFDZjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxlQUFlLE1BQU0saUJBQWlCO0FBQUEsUUFDdEMsUUFBUSxNQUFNLGtCQUFrQjtBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUI7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsT0FBTztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsTUFBTSxNQUFNLGFBQWE7QUFBQSxNQUN0QztBQUFBLE1BQ0EsU0FBUztBQUNQLG1CQUFXLE1BQU0sT0FBTyxhQUFhO0FBQUEsTUFDdkM7QUFBQSxNQUNBO0FBQUEsTUFDQSxlQUFlO0FBQUEsTUFDZixrQkFBa0I7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsSUFDZjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
