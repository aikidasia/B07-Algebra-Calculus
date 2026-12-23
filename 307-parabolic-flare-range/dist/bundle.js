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

  // ../tmp/pf-build-phaser-shim-V2MOhm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-V2MOhm/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/HarborScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/math/equations.ts
  var nextProblemId = 1;
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function formatEquation(a, b, c) {
    const parts = [];
    if (a === 1) parts.push("x\xB2");
    else if (a === -1) parts.push("-x\xB2");
    else parts.push(`${a}x\xB2`);
    if (b !== 0) {
      const sign = b > 0 ? " + " : " \u2212 ";
      const absB = Math.abs(b);
      parts.push(`${sign}${absB === 1 ? "" : absB}x`);
    }
    if (c !== 0) {
      const sign = c > 0 ? " + " : " \u2212 ";
      parts.push(`${sign}${Math.abs(c)}`);
    }
    return `y = ${parts.join("")}`;
  }
  function formatDiscriminantBreakdown(p) {
    const bStr = p.b < 0 ? `(${p.b})` : `${p.b}`;
    const bSq = p.b * p.b;
    const fourAC = 4 * p.a * p.c;
    const op = fourAC < 0 ? "+" : "\u2212";
    const abs4ac = Math.abs(fourAC);
    let rootSummary = "0 real roots (No water impact)";
    if (p.classification === "two") {
      rootSummary = `2 roots: x = ${p.roots[0]}, ${p.roots[1]}`;
    } else if (p.classification === "one") {
      rootSummary = `1 double root: x = ${p.roots[0]}`;
    }
    return `\u0394 = ${bStr}\xB2 \u2212 4(${p.a})(${p.c}) = ${bSq} ${op} ${abs4ac} = ${p.discriminant} \u2192 ${rootSummary}`;
  }
  function buildDiagnosticTip(p, playerClass, playerRoots, timedOut) {
    if (timedOut && !playerClass) {
      return "Fuse burned out! Classify \u0394 = b\xB2 \u2212 4ac first, then lock in your buoy coordinates.";
    }
    if (playerClass !== p.classification) {
      if (p.a * p.c < 0) {
        return `Watch the sign of \u22124ac! Since a(${p.a})\xB7c(${p.c}) is negative, \u22124ac adds +${Math.abs(4 * p.a * p.c)} to b\xB2.`;
      }
      if (p.discriminant === 0) {
        return `Here b\xB2 (${p.b * p.b}) equals 4ac (${4 * p.a * p.c}), so \u0394 = 0 \u2014 the flare skims the horizon once!`;
      }
      if (p.discriminant < 0) {
        return `Since 4ac (${4 * p.a * p.c}) > b\xB2 (${p.b * p.b}), \u0394 is negative \u2014 no real roots!`;
      }
      return `Check \u0394 = b\xB2 \u2212 4ac carefully: (${p.b})\xB2 \u2212 4(${p.a})(${p.c}) = ${p.discriminant}.`;
    }
    const negatedRoots = p.roots.map((r) => -r).sort((a, b) => a - b);
    const sortedPlayer = [...playerRoots].sort((a, b) => a - b);
    if (sortedPlayer.length === negatedRoots.length && sortedPlayer.every((v, i) => v === negatedRoots[i])) {
      return `Sign flip on \u2212b! Remember the formula uses \u2212b = ${-p.b}, not b = ${p.b}.`;
    }
    if (Math.abs(p.a) > 1) {
      return `Don't forget to divide by 2a = ${2 * p.a} in the Quadratic Formula!`;
    }
    return `Use x = (${-p.b} \xB1 \u221A${p.discriminant}) / (${2 * p.a}) to pinpoint the exact horizon markers.`;
  }
  function generateProblem(wave, roundIndex) {
    const cases = ["two", "two", "one", "zero", "two"];
    let targetClass;
    if (roundIndex === 0) {
      targetClass = "two";
    } else if (roundIndex === 1) {
      targetClass = pick(["one", "zero"]);
    } else {
      targetClass = pick(cases);
    }
    const maxRoot = wave === 1 ? 6 : 8;
    const allowedA = wave >= 3 ? [-2, -1, 1, 2] : [-1, 1];
    const a = pick(allowedA);
    let b = 0;
    let c = 0;
    let roots = [];
    if (targetClass === "two") {
      let r1 = randInt(-maxRoot, maxRoot);
      let r2 = randInt(-maxRoot, maxRoot);
      let guard = 0;
      while ((r1 === r2 || Math.abs(r1 - r2) < 2 || Math.abs(r1 - r2) > 10) && guard < 40) {
        r1 = randInt(-maxRoot, maxRoot);
        r2 = randInt(-maxRoot, maxRoot);
        guard++;
      }
      if (r1 === r2) r2 = r1 > 0 ? r1 - 2 : r1 + 2;
      roots = [r1, r2].sort((u, v) => u - v);
      b = -a * (roots[0] + roots[1]);
      c = a * roots[0] * roots[1];
    } else if (targetClass === "one") {
      let r = randInt(-maxRoot + 1, maxRoot - 1);
      if (wave >= 2 && r === 0) r = pick([-3, -2, 2, 3]);
      roots = [r];
      b = -2 * a * r;
      c = a * r * r;
    } else {
      const h = randInt(-5, 5);
      const kMag = randInt(1, wave === 1 ? 4 : 6);
      const k = a > 0 ? kMag : -kMag;
      b = -2 * a * h;
      c = a * h * h + k;
      roots = [];
    }
    const discriminant = b * b - 4 * a * c;
    const vertexX = -b / (2 * a);
    const vertexY = a * vertexX * vertexX + b * vertexX + c;
    const tidalDrift = wave === 1 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.4 + 0.15 * Math.min(wave, 5));
    return {
      id: nextProblemId++,
      a,
      b,
      c,
      discriminant,
      classification: targetClass,
      roots,
      vertexX,
      vertexY,
      equationText: formatEquation(a, b, c),
      wave,
      tidalDrift
    };
  }

  // src/scenes/HarborScene.ts
  var MIN_X = -10;
  var MAX_X = 10;
  var MAX_LIVES = 3;
  var HarborScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    // Game state
    screen = "title";
    phase = "aiming";
    score = 0;
    highScore = 0;
    streak = 0;
    bestStreak = 0;
    lives = MAX_LIVES;
    wave = 1;
    roundsAttempted = 0;
    roundsHit = 0;
    roundIndex = 0;
    currentProblem = null;
    selectedClass = null;
    placedRoots = [];
    deltaInput = "";
    cursorX = 0;
    hoverX = null;
    fuseDuration = 40;
    fuseRemaining = 40;
    fuseSizzleTimer = 0;
    resolveAutoTimer = 0;
    paused = false;
    // Launch animation state
    launchProgress = 0;
    launchDuration = 1.15;
    launchPoints = [];
    triggeredRootIndices = /* @__PURE__ */ new Set();
    skyburstTriggered = false;
    pendingTimedOut = false;
    // Scene objects
    bgImage;
    pierImage;
    officerImage;
    officerBaseY = 0;
    ambientGfx;
    axisGfx;
    previewGfx;
    flareGfx;
    particleGfx;
    axisLabels = [];
    buoyVisuals = [];
    trueRootMarkers = [];
    floatingTexts = [];
    sparks = [];
    ambientFireworkTimer = 1.2;
    elapsed = 0;
    layout;
    onResizeBound;
    constructor() {
      super({ key: "HarborScene" });
    }
    bindAudio(audio) {
      this.audio = audio;
    }
    setInitialRecords(highScore, bestStreak) {
      this.highScore = highScore;
      this.bestStreak = bestStreak;
      this.emitState();
    }
    preload() {
      this.load.image("harbor_sky", "assets/backgrounds/harbor_sky.png");
      this.load.image("pier", "assets/sprites/pier.png");
      this.load.image("officer", "assets/sprites/officer.png");
      this.load.spritesheet("buoy_states", "assets/sprites/buoy_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.sparks = [];
      this.buoyVisuals = [];
      this.axisLabels = [];
      this.trueRootMarkers = [];
      this.floatingTexts = [];
      this.triggeredRootIndices.clear();
      this.cursorX = 0;
      this.hoverX = null;
      this.bgImage = this.add.image(0, 0, "harbor_sky").setOrigin(0.5, 0.665).setDepth(0);
      this.ambientGfx = this.add.graphics().setDepth(2);
      this.pierImage = this.add.image(0, 0, "pier").setOrigin(0.15, 0.72).setDepth(4);
      this.officerImage = this.add.image(0, 0, "officer").setOrigin(0.5, 0.94).setDepth(5);
      this.axisGfx = this.add.graphics().setDepth(6);
      this.previewGfx = this.add.graphics().setDepth(7);
      this.flareGfx = this.add.graphics().setDepth(10);
      this.particleGfx = this.add.graphics().setDepth(12);
      for (let x = MIN_X; x <= MAX_X; x++) {
        const isMajor = x % 5 === 0;
        const lbl = this.add.text(0, 0, `${x}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: isMajor ? "13px" : "11px",
          fontStyle: isMajor ? "bold" : "normal",
          color: isMajor ? "#ffda85" : "#b7d4f5",
          stroke: "#090e24",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(8);
        this.axisLabels.push(lbl);
      }
      this.computeLayout(this.scale.width, this.scale.height);
      this.applyLayout();
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || this.phase !== "aiming") {
          this.hoverX = null;
          return;
        }
        this.hoverX = this.pointerToIntX(pointer.x, pointer.y);
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.phase !== "aiming") return;
        const xVal = this.pointerToIntX(pointer.x, pointer.y);
        if (xVal !== null) {
          this.cursorX = xVal;
          this.toggleRoot(xVal);
        }
      });
      this.onResizeBound = () => {
        this.computeLayout(this.scale.width, this.scale.height);
        this.applyLayout();
        this.rebuildBuoyPositions();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.emitState();
    }
    computeLayout(width, height) {
      const compact = height <= 460;
      const clipboardReserve = compact ? 182 : 188;
      const topReserve = compact ? 50 : 74;
      const usableH = Math.max(120, height - topReserve - clipboardReserve);
      const horizonY = Math.round(topReserve + usableH * (compact ? 0.72 : 0.68));
      const axisLeft = Math.round(Math.max(width * 0.2, compact ? 125 : 180));
      const axisRight = Math.round(width - (compact ? 20 : 34));
      const pxPerX = Math.max(12, (axisRight - axisLeft) / (MAX_X - MIN_X));
      this.layout = {
        width,
        height,
        horizonY,
        axisLeft,
        axisRight,
        pxPerX,
        plotTop: topReserve + 8,
        plotBottom: height - clipboardReserve - 8,
        compact
      };
    }
    applyLayout() {
      const { width, height, horizonY, axisLeft, axisRight, compact } = this.layout;
      const bgScale = Math.max(
        width / 2048,
        height / 1024,
        horizonY / 0.665 / 1024,
        (height - horizonY) / 0.335 / 1024
      );
      this.bgImage.setPosition(width * 0.5, horizonY).setScale(bgScale);
      const pierScale = Math.min(compact ? 0.34 : 0.52, axisLeft * 1.12 / 420);
      const pierX = Math.max(20, axisLeft * 0.12);
      const pierY = horizonY + (compact ? 14 : 22);
      this.pierImage.setPosition(pierX, pierY).setScale(pierScale);
      const officerScale = pierScale * 0.92;
      this.officerBaseY = pierY - 30 * pierScale;
      this.officerImage.setPosition(pierX + 100 * pierScale, this.officerBaseY).setScale(officerScale);
      for (let i = 0; i < this.axisLabels.length; i++) {
        const xVal = MIN_X + i;
        const sx = this.xToScreen(xVal);
        const isMajor = xVal % 5 === 0;
        const showLabel = !compact || isMajor || xVal % 2 === 0;
        this.axisLabels[i].setPosition(sx, horizonY + (isMajor ? 14 : 11)).setVisible(showLabel);
      }
      void axisRight;
    }
    xToScreen(xVal) {
      return this.layout.axisLeft + (xVal - MIN_X) * this.layout.pxPerX;
    }
    yScaleForProblem(p) {
      const skySpace = Math.max(60, this.layout.horizonY - this.layout.plotTop);
      const waterSpace = Math.max(36, this.layout.plotBottom - this.layout.horizonY);
      if (!p) return skySpace / 14;
      const peak = Math.max(10, Math.abs(p.vertexY) * 1.25);
      const avail = p.vertexY >= 0 ? skySpace : waterSpace;
      return Math.min(skySpace / 10, Math.max(4, avail / peak));
    }
    yToScreen(yVal, p) {
      return this.layout.horizonY - yVal * this.yScaleForProblem(p);
    }
    pointerToIntX(px, py) {
      const { horizonY, axisLeft, axisRight, pxPerX, plotTop, plotBottom } = this.layout;
      if (py < plotTop || py > plotBottom + 18) return null;
      if (px < axisLeft - pxPerX * 0.6 || px > axisRight + pxPerX * 0.6) return null;
      const raw = MIN_X + (px - axisLeft) / pxPerX;
      const clamped = Math.max(MIN_X, Math.min(MAX_X, Math.round(raw)));
      if (Math.abs(py - horizonY) > Math.max(160, this.layout.height * 0.35)) return null;
      return clamped;
    }
    // ---------- PUBLIC GAME ACTIONS ----------
    startGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("ui_click");
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.lives = MAX_LIVES;
      this.wave = 1;
      this.roundsAttempted = 0;
      this.roundsHit = 0;
      this.roundIndex = 0;
      this.paused = false;
      this.loadNextProblem(false);
    }
    setPaused(p) {
      this.paused = p;
    }
    selectClassification(cls) {
      if (this.screen !== "playing" || this.phase !== "aiming") return;
      this.audio?.play("ui_click");
      this.selectedClass = cls;
      const maxBuoys = cls === "two" ? 2 : cls === "one" ? 1 : 0;
      if (this.placedRoots.length > maxBuoys) {
        this.placedRoots = this.placedRoots.slice(0, maxBuoys);
        this.syncBuoySprites();
      }
      this.emitState();
    }
    setDeltaInput(val) {
      if (this.screen !== "playing" || this.phase !== "aiming") return;
      this.deltaInput = val;
      this.emitState();
    }
    toggleRoot(xVal) {
      if (this.screen !== "playing" || this.phase !== "aiming") return;
      const clamped = Math.max(MIN_X, Math.min(MAX_X, Math.round(xVal)));
      if (!this.selectedClass) {
        this.selectedClass = "two";
      }
      if (this.selectedClass === "zero") {
        this.selectedClass = "one";
      }
      const maxBuoys = this.selectedClass === "two" ? 2 : 1;
      const existingIdx = this.placedRoots.indexOf(clamped);
      if (existingIdx >= 0) {
        this.placedRoots.splice(existingIdx, 1);
      } else {
        if (this.placedRoots.length >= maxBuoys) {
          this.placedRoots.shift();
        }
        this.placedRoots.push(clamped);
        this.placedRoots.sort((a, b) => a - b);
      }
      this.audio?.play("buoy_place", { rate: 0.95 + (clamped + 10) * 0.01 });
      this.syncBuoySprites();
      this.emitState();
    }
    clearBuoys() {
      if (this.screen !== "playing" || this.phase !== "aiming") return;
      this.placedRoots = [];
      this.audio?.play("ui_click", { rate: 0.85 });
      this.syncBuoySprites();
      this.emitState();
    }
    moveCursor(delta) {
      if (this.screen !== "playing" || this.phase !== "aiming") return;
      this.cursorX = Math.max(MIN_X, Math.min(MAX_X, this.cursorX + delta));
      this.hoverX = this.cursorX;
      this.audio?.play("ui_click", { volume: 0.35, rate: 1.1 });
      this.emitState();
    }
    canLaunch() {
      if (this.screen !== "playing" || this.phase !== "aiming" || !this.selectedClass) return false;
      if (this.selectedClass === "zero") return true;
      if (this.selectedClass === "one") return this.placedRoots.length === 1;
      return this.placedRoots.length === 2;
    }
    launch(timedOut = false) {
      if (this.screen !== "playing" || this.phase !== "aiming" || !this.currentProblem) return;
      if (!timedOut && !this.canLaunch()) return;
      this.phase = "launching";
      this.pendingTimedOut = timedOut;
      this.launchProgress = 0;
      this.triggeredRootIndices.clear();
      this.skyburstTriggered = false;
      this.hoverX = null;
      const p = this.currentProblem;
      this.launchPoints = [];
      const steps = 90;
      const startX = MIN_X - 0.5;
      const endX = MAX_X + 0.5;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = startX + (endX - startX) * t;
        const y = p.a * x * x + p.b * x + p.c;
        this.launchPoints.push({
          x,
          y,
          sx: this.xToScreen(x),
          sy: this.yToScreen(y, p)
        });
      }
      this.audio?.play("flare_launch");
      this.tweens.add({
        targets: this.officerImage,
        y: this.officerBaseY - 10,
        duration: 120,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      this.emitState();
    }
    quickReload() {
      if (this.screen !== "playing") return;
      this.audio?.play("reload_click");
      const wasAiming = this.phase === "aiming";
      if (wasAiming) {
        this.streak = 0;
      }
      this.loadNextProblem(true);
    }
    loadNextProblem(isReload) {
      if (!isReload && this.roundIndex > 0 && this.roundIndex % 5 === 0) {
        this.wave++;
      }
      this.currentProblem = generateProblem(this.wave, this.roundIndex);
      this.roundIndex++;
      this.phase = "aiming";
      this.selectedClass = null;
      this.placedRoots = [];
      this.deltaInput = "";
      this.hoverX = null;
      this.launchPoints = [];
      this.resolveAutoTimer = 0;
      this.fuseDuration = Math.max(24, 42 - (this.wave - 1) * 4);
      this.fuseRemaining = this.fuseDuration;
      this.clearTrueRootMarkers();
      this.syncBuoySprites();
      this.emitState();
    }
    syncBuoySprites() {
      for (const bv of this.buoyVisuals) {
        bv.sprite.destroy();
        bv.label.destroy();
      }
      this.buoyVisuals = [];
      const buoyScale = this.layout.compact ? 0.12 : 0.16;
      for (const xVal of this.placedRoots) {
        const sx = this.xToScreen(xVal);
        const baseY = this.layout.horizonY + 4;
        const sprite = this.add.sprite(sx, baseY, "buoy_states", 1).setOrigin(0.5, 0.88).setScale(buoyScale).setDepth(9);
        const label = this.add.text(sx, baseY - 46 * (buoyScale / 0.16), `x=${xVal}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#4ae8ff",
          backgroundColor: "rgba(9,14,36,0.82)",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5, 1).setDepth(11);
        this.buoyVisuals.push({ xVal, sprite, label, baseY });
      }
    }
    rebuildBuoyPositions() {
      const buoyScale = this.layout.compact ? 0.12 : 0.16;
      for (const bv of this.buoyVisuals) {
        const sx = this.xToScreen(bv.xVal);
        bv.baseY = this.layout.horizonY + 4;
        bv.sprite.setPosition(sx, bv.baseY).setScale(buoyScale);
        bv.label.setPosition(sx, bv.baseY - 46 * (buoyScale / 0.16));
      }
    }
    clearTrueRootMarkers() {
      for (const g of this.trueRootMarkers) g.destroy();
      this.trueRootMarkers = [];
    }
    // ---------- UPDATE & DETERMINISTIC SIM ----------
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.officerImage) {
        this.officerImage.setScale(
          this.officerImage.scaleX,
          this.officerImage.scaleX * (1 + Math.sin(this.elapsed * 2.4) * 0.012)
        );
      }
      for (let i = 0; i < this.buoyVisuals.length; i++) {
        const bv = this.buoyVisuals[i];
        const bob = Math.sin(this.elapsed * 2.8 + i * 1.4) * 3.5;
        const sway = Math.sin(this.elapsed * 1.7 + i) * 0.05;
        bv.sprite.setY(bv.baseY + bob);
        bv.sprite.setRotation(sway);
      }
      if (this.screen === "title") {
        this.ambientFireworkTimer -= dt;
        if (this.ambientFireworkTimer <= 0) {
          this.ambientFireworkTimer = 1.6 + Math.random() * 1.4;
          const fx = this.layout.width * (0.28 + Math.random() * 0.56);
          const fy = this.layout.horizonY * (0.22 + Math.random() * 0.45);
          this.spawnFireworkBurst(fx, fy, 26);
        }
      }
      if (this.screen === "playing") {
        if (this.phase === "aiming") {
          this.fuseRemaining = Math.max(0, this.fuseRemaining - dt);
          if (this.fuseRemaining <= 8 && this.fuseRemaining > 0) {
            this.fuseSizzleTimer -= dt;
            if (this.fuseSizzleTimer <= 0) {
              this.fuseSizzleTimer = 1.1;
              this.audio?.play("fuse_sizzle", { volume: 0.4 });
            }
          }
          if (this.fuseRemaining <= 0) {
            this.launch(true);
          }
        } else if (this.phase === "launching") {
          this.updateLaunchAnimation(dt);
        } else if (this.phase === "resolved") {
          this.resolveAutoTimer -= dt;
          if (this.resolveAutoTimer <= 0) {
            if (this.lives <= 0) {
              this.triggerGameOver();
            } else {
              this.loadNextProblem(false);
            }
          }
        }
      }
      this.updateParticles(dt);
      this.updateFloatingTexts(dt);
      this.renderHarborVisuals();
    }
    updateLaunchAnimation(dt) {
      const p = this.currentProblem;
      if (!p) return;
      this.launchProgress = Math.min(1, this.launchProgress + dt / this.launchDuration);
      const idx = Math.min(
        this.launchPoints.length - 1,
        Math.floor(this.launchProgress * (this.launchPoints.length - 1))
      );
      const pt = this.launchPoints[idx];
      if (pt && pt.sy > -40 && pt.sy < this.layout.height + 40) {
        for (let i = 0; i < 2; i++) {
          this.sparks.push({
            x: pt.sx + (Math.random() - 0.5) * 4,
            y: pt.sy + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 45,
            vy: (Math.random() - 0.5) * 45 - 12,
            life: 0.35 + Math.random() * 0.25,
            maxLife: 0.6,
            color: Math.random() < 0.5 ? 16765286 : 16743252,
            size: 2.5 + Math.random() * 2,
            gravity: 55
          });
        }
      }
      for (let i = 0; i < p.roots.length; i++) {
        if (!this.triggeredRootIndices.has(i) && pt && pt.x >= p.roots[i]) {
          this.triggeredRootIndices.add(i);
          const rx = this.xToScreen(p.roots[i]);
          const ry = this.layout.horizonY;
          const matchedBuoy = this.buoyVisuals.find((b) => b.xVal === p.roots[i]);
          if (matchedBuoy && this.selectedClass === p.classification) {
            matchedBuoy.sprite.setFrame(2);
            this.spawnFireworkBurst(rx, ry - 48, 36);
            this.audio?.play("firework_burst");
          } else {
            this.spawnWaterSplash(rx, ry);
            this.audio?.play("water_splash");
          }
        }
      }
      if (p.classification === "zero" && !this.skyburstTriggered && pt && pt.x >= p.vertexX) {
        this.skyburstTriggered = true;
        const vx = this.xToScreen(p.vertexX);
        const vy = import_phaser.default.Math.Clamp(
          this.yToScreen(p.vertexY, p),
          this.layout.plotTop + 20,
          this.layout.plotBottom - 20
        );
        if (this.selectedClass === "zero") {
          this.spawnFireworkBurst(vx, vy, 44);
          this.audio?.play("firework_burst");
        } else {
          this.audio?.play("wrong_buzz");
        }
      }
      if (this.launchProgress >= 1) {
        this.resolveRound();
      }
    }
    resolveRound() {
      const p = this.currentProblem;
      if (!p) return;
      this.phase = "resolved";
      this.roundsAttempted++;
      const classificationCorrect = this.selectedClass === p.classification;
      const sortedPlayer = [...this.placedRoots].sort((a, b) => a - b);
      const rootsCorrect = sortedPlayer.length === p.roots.length && sortedPlayer.every((v, i) => v === p.roots[i]);
      const hit = classificationCorrect && rootsCorrect && !this.pendingTimedOut;
      const parsedDelta = Number(this.deltaInput.trim());
      const deltaBonus = this.deltaInput.trim() !== "" && Number.isFinite(parsedDelta) && parsedDelta === p.discriminant;
      let pointsEarned = 0;
      if (hit) {
        this.roundsHit++;
        this.streak++;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const timeBonus = Math.round(this.fuseRemaining / this.fuseDuration * 80);
        const streakMult = 1 + Math.min(this.streak - 1, 5) * 0.25;
        pointsEarned = Math.round((150 + timeBonus + (deltaBonus ? 50 : 0)) * streakMult);
        this.score += pointsEarned;
        if (this.score > this.highScore) this.highScore = this.score;
        this.audio?.play("streak_chime");
        this.spawnFloatingText(
          this.layout.width * 0.56,
          this.layout.horizonY - 84,
          `+${pointsEarned}${this.streak > 1 ? ` \xB7 STREAK x${this.streak}` : ""}`,
          "#4ade80"
        );
        this.resolveAutoTimer = 2.3;
      } else {
        this.streak = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.audio?.play("wrong_buzz");
        this.cameras.main.shake(180, 4e-3);
        this.highlightTrueRoots(p);
        this.resolveAutoTimer = 3.2;
      }
      const result = {
        hit,
        classificationCorrect,
        rootsCorrect,
        deltaBonus,
        pointsEarned,
        timedOut: this.pendingTimedOut,
        problem: p,
        playerClass: this.selectedClass,
        playerRoots: sortedPlayer,
        diagnosticTip: hit ? deltaBonus ? `Exact discriminant \u0394 = ${p.discriminant} (+50 Precision Bonus)!` : "Bullseye trajectory locked!" : buildDiagnosticTip(p, this.selectedClass, sortedPlayer, this.pendingTimedOut)
      };
      this.bus.emit("roundResolved", result);
      this.emitState();
    }
    highlightTrueRoots(p) {
      this.clearTrueRootMarkers();
      for (const r of p.roots) {
        const g = this.add.graphics().setDepth(11);
        const sx = this.xToScreen(r);
        const sy = this.layout.horizonY;
        g.lineStyle(3, 16759369, 0.95);
        g.strokeCircle(sx, sy, 12);
        g.fillStyle(16759369, 0.45);
        g.fillCircle(sx, sy, 6);
        this.trueRootMarkers.push(g);
      }
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.emitState();
      this.bus.emit("gameOver", this.getStateSnapshot());
    }
    // ---------- VFX HELPERS ----------
    spawnFireworkBurst(x, y, count) {
      const palette = [4909311, 16759369, 16739179, 4906624, 16361684, 16774064];
      const mainColor = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.25;
        const speed = 60 + Math.random() * 145;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2,
          color: i % 3 === 0 ? 16777215 : mainColor,
          size: 2.5 + Math.random() * 2.5,
          gravity: 95
        });
      }
    }
    spawnWaterSplash(x, y) {
      for (let i = 0; i < 20; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 55 + Math.random() * 110;
        this.sparks.push({
          x: x + (Math.random() - 0.5) * 10,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color: i % 2 === 0 ? 9684477 : 14742270,
          size: 2.5 + Math.random() * 2.5,
          gravity: 240
        });
      }
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        color,
        stroke: "#090e24",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(15);
      this.floatingTexts.push({ text: txt, vy: -36, life: 1.6 });
    }
    updateParticles(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.vy += s.gravity * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
    }
    updateFloatingTexts(dt) {
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.min(1, ft.life * 1.2));
        if (ft.life <= 0) {
          ft.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
    // ---------- RENDERING ----------
    renderHarborVisuals() {
      const { width, horizonY, axisLeft, axisRight, pxPerX } = this.layout;
      this.ambientGfx.clear();
      const drift = this.currentProblem?.tidalDrift ?? 0.3;
      for (let i = 0; i < 14; i++) {
        const rx = (i * 173 + this.elapsed * (18 + drift * 22)) % (width + 120) - 60;
        const ry = horizonY + 22 + i % 5 * 18;
        const rw = 26 + i % 3 * 18;
        const alpha = 0.08 + 0.06 * Math.sin(this.elapsed * 2 + i);
        this.ambientGfx.fillStyle(i % 2 === 0 ? 16759369 : 4909311, alpha);
        this.ambientGfx.fillRoundedRect(rx, ry, rw, 2.5, 2);
      }
      this.axisGfx.clear();
      this.axisGfx.lineStyle(4, 4909311, 0.22);
      this.axisGfx.lineBetween(axisLeft - 14, horizonY, axisRight + 14, horizonY);
      this.axisGfx.lineStyle(2, 8246268, 0.85);
      this.axisGfx.lineBetween(axisLeft - 12, horizonY, axisRight + 12, horizonY);
      const zeroX = this.xToScreen(0);
      this.axisGfx.lineStyle(1, 8246268, 0.22);
      this.axisGfx.lineBetween(zeroX, this.layout.plotTop, zeroX, this.layout.plotBottom);
      for (let x = MIN_X; x <= MAX_X; x++) {
        const sx = this.xToScreen(x);
        const isMajor = x % 5 === 0;
        const tickH = isMajor ? 9 : 5;
        const isPlaced = this.placedRoots.includes(x);
        const isHovered = this.hoverX === x && this.screen === "playing" && this.phase === "aiming";
        this.axisGfx.lineStyle(
          isMajor || isPlaced ? 2.5 : 1.5,
          isPlaced ? 4909311 : isMajor ? 16767621 : 9684477,
          isPlaced ? 1 : 0.85
        );
        this.axisGfx.lineBetween(sx, horizonY - tickH, sx, horizonY + tickH);
        if (isHovered && this.selectedClass !== "zero") {
          this.axisGfx.lineStyle(2, 4909311, 0.85);
          this.axisGfx.strokeCircle(sx, horizonY, Math.min(13, pxPerX * 0.45));
        }
      }
      this.previewGfx.clear();
      if (this.screen === "playing" && this.phase === "aiming" && this.currentProblem) {
        this.renderDottedPreview(this.currentProblem);
      }
      this.flareGfx.clear();
      if (this.screen === "playing" && (this.phase === "launching" || this.phase === "resolved") && this.launchPoints.length > 1) {
        const maxIdx = this.phase === "resolved" ? this.launchPoints.length - 1 : Math.floor(this.launchProgress * (this.launchPoints.length - 1));
        this.flareGfx.lineStyle(6, 16752412, 0.28);
        this.drawClampedPath(this.flareGfx, maxIdx);
        this.flareGfx.lineStyle(2.5, 16774064, 0.95);
        this.drawClampedPath(this.flareGfx, maxIdx);
        if (this.phase === "launching" && maxIdx < this.launchPoints.length) {
          const head = this.launchPoints[maxIdx];
          if (head.sy > -20 && head.sy < this.layout.height + 20) {
            this.flareGfx.fillStyle(16759369, 0.45);
            this.flareGfx.fillCircle(head.sx, head.sy, 12);
            this.flareGfx.fillStyle(16777215, 1);
            this.flareGfx.fillCircle(head.sx, head.sy, 5);
          }
        }
      }
      this.particleGfx.clear();
      for (const s of this.sparks) {
        const alpha = Math.max(0, Math.min(1, s.life / s.maxLife));
        this.particleGfx.fillStyle(s.color, alpha);
        this.particleGfx.fillCircle(s.x, s.y, s.size * (0.4 + 0.6 * alpha));
      }
    }
    renderDottedPreview(p) {
      let previewFn = null;
      let color = 4909311;
      if (this.selectedClass === "two") {
        if (this.placedRoots.length === 2) {
          const [r1, r2] = this.placedRoots;
          previewFn = (x) => p.a * (x - r1) * (x - r2);
        } else if (this.placedRoots.length === 1 && this.hoverX !== null && this.hoverX !== this.placedRoots[0]) {
          const r1 = this.placedRoots[0];
          const r2 = this.hoverX;
          previewFn = (x) => p.a * (x - r1) * (x - r2);
          color = 8246268;
        }
      } else if (this.selectedClass === "one") {
        const r = this.placedRoots.length === 1 ? this.placedRoots[0] : this.hoverX;
        if (r !== null) {
          previewFn = (x) => p.a * (x - r) * (x - r);
        }
      } else if (this.selectedClass === "zero") {
        const offset = p.a > 0 ? 4 : -4;
        const h = p.vertexX;
        previewFn = (x) => p.a * (x - h) * (x - h) + offset;
        color = 4906624;
      }
      if (!previewFn) return;
      const dotCount = 46;
      const phaseShift = this.elapsed * 0.45 % (1 / dotCount);
      for (let i = 0; i < dotCount; i++) {
        const t = i / dotCount + phaseShift;
        const x = MIN_X + t * (MAX_X - MIN_X);
        const y = previewFn(x);
        const sx = this.xToScreen(x);
        const sy = this.yToScreen(y, p);
        if (sy < this.layout.plotTop - 10 || sy > this.layout.plotBottom + 10) continue;
        this.previewGfx.fillStyle(color, 0.25);
        this.previewGfx.fillCircle(sx, sy, 5.5);
        this.previewGfx.fillStyle(color, 0.92);
        this.previewGfx.fillCircle(sx, sy, 2.5);
      }
    }
    drawClampedPath(gfx, maxIdx) {
      let drawing = false;
      gfx.beginPath();
      for (let i = 0; i <= maxIdx; i++) {
        const pt = this.launchPoints[i];
        const inBounds = pt.sy >= this.layout.plotTop - 30 && pt.sy <= this.layout.plotBottom + 30;
        if (inBounds) {
          if (!drawing) {
            gfx.moveTo(pt.sx, pt.sy);
            drawing = true;
          } else {
            gfx.lineTo(pt.sx, pt.sy);
          }
        } else {
          drawing = false;
        }
      }
      gfx.strokePath();
    }
    // ---------- STATE SNAPSHOT ----------
    getStateSnapshot() {
      const p = this.currentProblem;
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        highScore: this.highScore,
        streak: this.streak,
        bestStreak: this.bestStreak,
        lives: this.lives,
        maxLives: MAX_LIVES,
        wave: this.wave,
        roundsAttempted: this.roundsAttempted,
        roundsHit: this.roundsHit,
        fuseRemaining: Math.round(this.fuseRemaining * 10) / 10,
        fuseDuration: this.fuseDuration,
        player: {
          selectedClass: this.selectedClass,
          placedRoots: [...this.placedRoots],
          deltaInput: this.deltaInput,
          cursorX: this.cursorX
        },
        currentProblem: p ? {
          a: p.a,
          b: p.b,
          c: p.c,
          discriminant: p.discriminant,
          classification: p.classification,
          roots: [...p.roots],
          equationText: p.equationText
        } : null
      };
    }
    emitState() {
      this.bus.emit("stateChanged", this.getStateSnapshot());
    }
  };

  // src/ui/TelemetryHUD.ts
  var TelemetryHUD = class {
    scene;
    audio;
    topHud = document.getElementById("top-hud");
    clipboardWrap = document.getElementById("clipboard-wrap");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    formulaCard = document.getElementById("formula-card");
    debriefBanner = document.getElementById("debrief-banner");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudWave = document.getElementById("hud-wave");
    hudLives = document.getElementById("hud-lives");
    fuseFill = document.getElementById("fuse-fill");
    fuseTime = document.getElementById("fuse-time");
    eqDisplay = document.getElementById("eq-display");
    coeffChips = document.getElementById("coeff-chips");
    deltaInput = document.getElementById("delta-input");
    btnClassTwo = document.getElementById("btn-class-two");
    btnClassOne = document.getElementById("btn-class-one");
    btnClassZero = document.getElementById("btn-class-zero");
    rootsPrompt = document.getElementById("roots-prompt");
    btnClearBuoys = document.getElementById("btn-clear-buoys");
    btnReload = document.getElementById("btn-reload");
    btnLaunch = document.getElementById("btn-launch");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    btnMute = document.getElementById("btn-mute");
    btnFormula = document.getElementById("btn-formula");
    titleHighScore = document.getElementById("title-highscore");
    goScore = document.getElementById("go-score");
    goStreak = document.getElementById("go-streak");
    goAccuracy = document.getElementById("go-accuracy");
    goHighScore = document.getElementById("go-highscore");
    debriefTitle = document.getElementById("debrief-title");
    debriefMath = document.getElementById("debrief-math");
    debriefTip = document.getElementById("debrief-tip");
    isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    lastProblemEq = "";
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.bindEvents();
      this.updateMuteButton();
      this.scene.bus.on("stateChanged", (snap) => this.renderState(snap));
      this.scene.bus.on("roundResolved", (res) => this.showDebrief(res));
      this.scene.bus.on("gameOver", (snap) => this.showGameOver(snap));
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.scene.startGame();
      });
      this.btnRestart.addEventListener("click", () => {
        this.scene.startGame();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.btnFormula.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.formulaCard.classList.toggle("hidden");
      });
      const classButtons = [
        [this.btnClassTwo, "two"],
        [this.btnClassOne, "one"],
        [this.btnClassZero, "zero"]
      ];
      for (const [btn, cls] of classButtons) {
        btn.addEventListener("click", () => {
          this.scene.selectClassification(cls);
        });
      }
      this.deltaInput.addEventListener("input", () => {
        const cleaned = this.deltaInput.value.replace(/[^0-9-]/g, "");
        if (cleaned !== this.deltaInput.value) {
          this.deltaInput.value = cleaned;
        }
        this.scene.setDeltaInput(cleaned);
      });
      this.btnClearBuoys.addEventListener("click", () => {
        this.scene.clearBuoys();
      });
      this.btnReload.addEventListener("click", () => {
        this.debriefBanner.classList.add("hidden");
        this.scene.quickReload();
      });
      this.btnLaunch.addEventListener("click", () => {
        this.scene.launch(false);
      });
      window.addEventListener("keydown", (e) => {
        const snap = this.scene.getStateSnapshot();
        if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.scene.startGame();
          return;
        }
        if (snap.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.scene.startGame();
          return;
        }
        if (snap.screen !== "playing") return;
        const typingDelta = document.activeElement === this.deltaInput;
        if (typingDelta) {
          if (e.key === "Enter") {
            this.deltaInput.blur();
            if (this.scene.canLaunch()) this.scene.launch(false);
          }
          return;
        }
        if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          this.debriefBanner.classList.add("hidden");
          this.scene.quickReload();
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (snap.phase === "aiming" && this.scene.canLaunch()) {
            this.scene.launch(false);
          } else if (snap.phase === "resolved") {
            this.debriefBanner.classList.add("hidden");
            this.scene.quickReload();
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          this.scene.moveCursor(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          this.scene.moveCursor(1);
        } else if (e.key === " ") {
          e.preventDefault();
          this.scene.toggleRoot(snap.player.cursorX);
        }
      });
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.setAttribute("aria-label", muted ? "Unmute Audio" : "Mute Audio");
    }
    syncFuseVisual(remaining, duration) {
      const pct = Math.max(0, Math.min(100, remaining / Math.max(1, duration) * 100));
      this.fuseFill.style.width = `${pct}%`;
      this.fuseTime.textContent = `${Math.ceil(remaining)}s`;
      this.fuseTime.style.color = remaining <= 8 ? "#ff6b6b" : "#f4f7ff";
    }
    renderState(snap) {
      const isPlaying = snap.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", snap.screen !== "gameover");
      this.topHud.classList.toggle("hidden", !isPlaying);
      this.clipboardWrap.classList.toggle("hidden", !isPlaying);
      if (snap.screen === "title") {
        this.debriefBanner.classList.add("hidden");
        this.formulaCard.classList.add("hidden");
        this.titleHighScore.textContent = snap.highScore > 0 ? `Best Shift Score: ${snap.highScore} \xB7 Best Streak: ${snap.bestStreak}` : "Ready for Evening Harbor Launch";
        return;
      }
      if (!isPlaying) return;
      this.hudScore.textContent = `${snap.score}`;
      this.hudStreak.textContent = `${snap.streak}`;
      this.hudWave.textContent = `${snap.wave}`;
      const flareEls = this.hudLives.querySelectorAll(".flare-life");
      flareEls.forEach((el, idx) => {
        el.classList.toggle("spent", idx >= snap.lives);
      });
      this.syncFuseVisual(snap.fuseRemaining, snap.fuseDuration);
      if (snap.phase === "aiming") {
        this.debriefBanner.classList.add("hidden");
      }
      const p = snap.currentProblem;
      if (p) {
        this.eqDisplay.textContent = p.equationText;
        if (this.lastProblemEq !== p.equationText) {
          this.lastProblemEq = p.equationText;
          this.deltaInput.value = snap.player.deltaInput;
          this.coeffChips.innerHTML = `
          <span class="coeff-chip a">a = ${p.a}</span>
          <span class="coeff-chip b">b = ${p.b}</span>
          <span class="coeff-chip c">c = ${p.c}</span>
        `;
        }
      }
      const sel = snap.player.selectedClass;
      this.btnClassTwo.classList.toggle("selected", sel === "two");
      this.btnClassOne.classList.toggle("selected", sel === "one");
      this.btnClassZero.classList.toggle("selected", sel === "zero");
      const placed = snap.player.placedRoots;
      const verb = this.isCoarse ? "Tap" : "Click";
      if (!sel) {
        this.rootsPrompt.innerHTML = "Step 1: Classify <strong>\u0394 = b\xB2 \u2212 4ac</strong>";
        this.btnClearBuoys.classList.add("hidden");
      } else if (sel === "zero") {
        this.rootsPrompt.innerHTML = "Safe Skyburst locked \xB7 <strong>0 water buoys needed</strong>";
        this.btnClearBuoys.classList.add("hidden");
      } else if (sel === "one") {
        if (placed.length === 0) {
          this.rootsPrompt.innerHTML = `Step 2: ${verb} <strong>1 horizon marker</strong> (x = \u2212b / 2a)`;
          this.btnClearBuoys.classList.add("hidden");
        } else {
          this.rootsPrompt.innerHTML = `Buoy locked at <strong>x = ${placed[0]}</strong>`;
          this.btnClearBuoys.classList.remove("hidden");
        }
      } else {
        if (placed.length === 0) {
          this.rootsPrompt.innerHTML = `Step 2: ${verb} <strong>2 horizon markers</strong> for the roots`;
          this.btnClearBuoys.classList.add("hidden");
        } else if (placed.length === 1) {
          this.rootsPrompt.innerHTML = `1st buoy: <strong>x = ${placed[0]}</strong> \xB7 ${verb} 2nd root`;
          this.btnClearBuoys.classList.remove("hidden");
        } else {
          this.rootsPrompt.innerHTML = `Buoys locked: <strong>x = ${placed[0]}, ${placed[1]}</strong>`;
          this.btnClearBuoys.classList.remove("hidden");
        }
      }
      const ready = this.scene.canLaunch();
      this.btnLaunch.disabled = !ready;
      this.btnLaunch.textContent = snap.phase === "launching" ? "Firing..." : sel === "zero" ? "Fire Skyburst" : "Light Fuse";
    }
    showDebrief(res) {
      this.debriefBanner.classList.remove("hidden", "hit", "miss");
      this.debriefBanner.classList.add(res.hit ? "hit" : "miss");
      if (res.hit) {
        this.debriefTitle.textContent = `DIRECT HIT! +${res.pointsEarned} PTS`;
      } else if (res.timedOut) {
        this.debriefTitle.textContent = "FUSE BURNED OUT \u2014 MISFIRE";
      } else {
        this.debriefTitle.textContent = "OFF TARGET \u2014 SPLASH OUTSIDE BUOYS";
      }
      this.debriefMath.textContent = formatDiscriminantBreakdown(res.problem);
      this.debriefTip.textContent = res.diagnosticTip;
    }
    showGameOver(snap) {
      this.debriefBanner.classList.add("hidden");
      this.formulaCard.classList.add("hidden");
      this.goScore.textContent = `${snap.score}`;
      this.goStreak.textContent = `${snap.bestStreak}`;
      const acc = snap.roundsAttempted > 0 ? Math.round(snap.roundsHit / snap.roundsAttempted * 100) : 0;
      this.goAccuracy.textContent = `${acc}%`;
      this.goHighScore.textContent = `All-Time High Score: ${snap.highScore}`;
    }
  };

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

  // src/audio/sfx.ts
  var AUDIO_TRACKS = {
    harbor_bgm: "assets/audio/harbor_bgm.mp3",
    ui_click: "assets/audio/ui_click.wav",
    buoy_place: "assets/audio/buoy_place.wav",
    fuse_sizzle: "assets/audio/fuse_sizzle.wav",
    flare_launch: "assets/audio/flare_launch.wav",
    firework_burst: "assets/audio/firework_burst.wav",
    water_splash: "assets/audio/water_splash.wav",
    streak_chime: "assets/audio/streak_chime.wav",
    wrong_buzz: "assets/audio/wrong_buzz.wav",
    reload_click: "assets/audio/reload_click.wav"
  };
  var HarborAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "parabolic_flare_mute",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(AUDIO_TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("harbor_bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.75,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    highScore: 0,
    bestStreak: 0
  };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const audio = new HarborAudio();
    void audio.preload();
    const harborScene = new HarborScene();
    harborScene.bindAudio(audio);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0d122a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [harborScene]
    });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const hud = new TelemetryHUD(harborScene, audio);
    let prevGamepadMove = 0;
    let prevButtons = [false, false, false, false, false];
    const pollLoop = () => {
      const snap = harborScene.getStateSnapshot();
      if (snap.screen === "playing" && snap.phase === "aiming") {
        hud.syncFuseVisual(snap.fuseRemaining, snap.fuseDuration);
      }
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (pad) {
        const now = performance.now();
        const ax = pad.axes[0] ?? 0;
        const left = ax < -0.5 || pad.buttons[14]?.pressed;
        const right = ax > 0.5 || pad.buttons[15]?.pressed;
        if ((left || right) && now - prevGamepadMove > 180) {
          prevGamepadMove = now;
          harborScene.moveCursor(left ? -1 : 1);
        }
        const bA = Boolean(pad.buttons[0]?.pressed);
        const bB = Boolean(pad.buttons[1]?.pressed);
        const bX = Boolean(pad.buttons[2]?.pressed);
        const bY = Boolean(pad.buttons[3]?.pressed);
        const bStart = Boolean(pad.buttons[9]?.pressed || pad.buttons[5]?.pressed);
        if (bA && !prevButtons[0]) {
          if (snap.screen !== "playing") harborScene.startGame();
          else harborScene.toggleRoot(snap.player.cursorX);
        }
        if (bX && !prevButtons[2]) harborScene.selectClassification("two");
        if (bY && !prevButtons[3]) harborScene.selectClassification("one");
        if (bB && !prevButtons[1]) harborScene.selectClassification("zero");
        if (bStart && !prevButtons[4]) {
          if (snap.screen !== "playing") harborScene.startGame();
          else harborScene.launch(false);
        }
        prevButtons = [bA, bB, bX, bY, bStart];
      }
      requestAnimationFrame(pollLoop);
    };
    requestAnimationFrame(pollLoop);
    const loaded = await loadState("parabolic_flare_records", DEFAULT_SAVE);
    const safeHigh = Number.isFinite(loaded?.highScore) ? loaded.highScore : 0;
    const safeStreak = Number.isFinite(loaded?.bestStreak) ? loaded.bestStreak : 0;
    harborScene.setInitialRecords(safeHigh, safeStreak);
    harborScene.bus.on("roundResolved", () => {
      const s = harborScene.getStateSnapshot();
      void saveState("parabolic_flare_records", {
        highScore: s.highScore,
        bestStreak: s.bestStreak
      });
    });
    registerAutoSave(
      () => {
        const s = harborScene.getStateSnapshot();
        return {
          parabolic_flare_records: {
            highScore: s.highScore,
            bestStreak: s.bestStreak
          }
        };
      },
      { intervalMs: 15e3 }
    );
    const handle = {
      get state() {
        return harborScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          harborScene.stepSimulation(dt);
        }
      },
      pause() {
        harborScene.setPaused(true);
      },
      resume() {
        harborScene.setPaused(false);
      },
      startGame() {
        harborScene.startGame();
      },
      selectClassification(cls) {
        harborScene.selectClassification(cls);
      },
      placeRoot(x) {
        harborScene.toggleRoot(x);
      },
      launch() {
        harborScene.launch(false);
      },
      quickReload() {
        harborScene.quickReload();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVYyTU9obS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvSGFyYm9yU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvbWF0aC9lcXVhdGlvbnMudHMiLCAiLi4vc3JjL3VpL1RlbGVtZXRyeUhVRC50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zZngudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBIYXJib3JTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0hhcmJvclNjZW5lJztcbmltcG9ydCB7IFRlbGVtZXRyeUhVRCB9IGZyb20gJy4vdWkvVGVsZW1ldHJ5SFVEJztcbmltcG9ydCB7IEhhcmJvckF1ZGlvIH0gZnJvbSAnLi9hdWRpby9zZngnO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBSb290Q2xhc3NpZmljYXRpb24sIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIG9mZmxpbmUgZm9udHMgYmVmb3JlIGluaXRpYWxpemluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBIYXJib3JBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBoYXJib3JTY2VuZSA9IG5ldyBIYXJib3JTY2VuZSgpO1xuICBoYXJib3JTY2VuZS5iaW5kQXVkaW8oYXVkaW8pO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBkMTIyYScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2hhcmJvclNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gV2ViR0wgY29udGV4dCBsb3NzIHJlc2lsaWVuY2VcbiAgcGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gcGhhc2VyR2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBUZWxlbWV0cnlIVUQoaGFyYm9yU2NlbmUsIGF1ZGlvKTtcblxuICAvLyBTbW9vdGggMTBIeiBmdXNlIGJhciBzeW5jICsgaGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nXG4gIGxldCBwcmV2R2FtZXBhZE1vdmUgPSAwO1xuICBsZXQgcHJldkJ1dHRvbnMgPSBbZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlXTtcbiAgY29uc3QgcG9sbExvb3AgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IGhhcmJvclNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLnBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgaHVkLnN5bmNGdXNlVmlzdWFsKHNuYXAuZnVzZVJlbWFpbmluZywgc25hcC5mdXNlRHVyYXRpb24pO1xuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIGNvbnN0IGF4ID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgIGNvbnN0IGxlZnQgPSBheCA8IC0wLjUgfHwgcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkO1xuICAgICAgY29uc3QgcmlnaHQgPSBheCA+IDAuNSB8fCBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQ7XG4gICAgICBpZiAoKGxlZnQgfHwgcmlnaHQpICYmIG5vdyAtIHByZXZHYW1lcGFkTW92ZSA+IDE4MCkge1xuICAgICAgICBwcmV2R2FtZXBhZE1vdmUgPSBub3c7XG4gICAgICAgIGhhcmJvclNjZW5lLm1vdmVDdXJzb3IobGVmdCA/IC0xIDogMSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJBID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBiQiA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgYlggPSBCb29sZWFuKHBhZC5idXR0b25zWzJdPy5wcmVzc2VkKTtcbiAgICAgIGNvbnN0IGJZID0gQm9vbGVhbihwYWQuYnV0dG9uc1szXT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBiU3RhcnQgPSBCb29sZWFuKHBhZC5idXR0b25zWzldPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzVdPy5wcmVzc2VkKTtcblxuICAgICAgaWYgKGJBICYmICFwcmV2QnV0dG9uc1swXSkge1xuICAgICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgaGFyYm9yU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICAgIGVsc2UgaGFyYm9yU2NlbmUudG9nZ2xlUm9vdChzbmFwLnBsYXllci5jdXJzb3JYKTtcbiAgICAgIH1cbiAgICAgIGlmIChiWCAmJiAhcHJldkJ1dHRvbnNbMl0pIGhhcmJvclNjZW5lLnNlbGVjdENsYXNzaWZpY2F0aW9uKCd0d28nKTtcbiAgICAgIGlmIChiWSAmJiAhcHJldkJ1dHRvbnNbM10pIGhhcmJvclNjZW5lLnNlbGVjdENsYXNzaWZpY2F0aW9uKCdvbmUnKTtcbiAgICAgIGlmIChiQiAmJiAhcHJldkJ1dHRvbnNbMV0pIGhhcmJvclNjZW5lLnNlbGVjdENsYXNzaWZpY2F0aW9uKCd6ZXJvJyk7XG4gICAgICBpZiAoYlN0YXJ0ICYmICFwcmV2QnV0dG9uc1s0XSkge1xuICAgICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgaGFyYm9yU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICAgIGVsc2UgaGFyYm9yU2NlbmUubGF1bmNoKGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIHByZXZCdXR0b25zID0gW2JBLCBiQiwgYlgsIGJZLCBiU3RhcnRdO1xuICAgIH1cblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShwb2xsTG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShwb2xsTG9vcCk7XG5cbiAgLy8gTG9hZCAmIHBlcnNpc3QgbGlmZXRpbWUgaGlnaCBzY29yZSAvIGJlc3Qgc3RyZWFrIHZpYSBQaWxsb3dmb3J0IHN0b3JhZ2VcbiAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPigncGFyYWJvbGljX2ZsYXJlX3JlY29yZHMnLCBERUZBVUxUX1NBVkUpO1xuICBjb25zdCBzYWZlSGlnaCA9IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmhpZ2hTY29yZSkgPyBsb2FkZWQuaGlnaFNjb3JlIDogMDtcbiAgY29uc3Qgc2FmZVN0cmVhayA9IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmJlc3RTdHJlYWspID8gbG9hZGVkLmJlc3RTdHJlYWsgOiAwO1xuICBoYXJib3JTY2VuZS5zZXRJbml0aWFsUmVjb3JkcyhzYWZlSGlnaCwgc2FmZVN0cmVhayk7XG5cbiAgaGFyYm9yU2NlbmUuYnVzLm9uKCdyb3VuZFJlc29sdmVkJywgKCkgPT4ge1xuICAgIGNvbnN0IHMgPSBoYXJib3JTY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3BhcmFib2xpY19mbGFyZV9yZWNvcmRzJywge1xuICAgICAgaGlnaFNjb3JlOiBzLmhpZ2hTY29yZSxcbiAgICAgIGJlc3RTdHJlYWs6IHMuYmVzdFN0cmVhayxcbiAgICB9KTtcbiAgfSk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiB7XG4gICAgICBjb25zdCBzID0gaGFyYm9yU2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcGFyYWJvbGljX2ZsYXJlX3JlY29yZHM6IHtcbiAgICAgICAgICBoaWdoU2NvcmU6IHMuaGlnaFNjb3JlLFxuICAgICAgICAgIGJlc3RTdHJlYWs6IHMuYmVzdFN0cmVhayxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH1cbiAgKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBmLXBsYXl0ZXN0IC8gcGYtaW5zcGVjdFxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGhhcmJvclNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjAxNikpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgaGFyYm9yU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBoYXJib3JTY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBoYXJib3JTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgaGFyYm9yU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RDbGFzc2lmaWNhdGlvbihjbHM6IFJvb3RDbGFzc2lmaWNhdGlvbikge1xuICAgICAgaGFyYm9yU2NlbmUuc2VsZWN0Q2xhc3NpZmljYXRpb24oY2xzKTtcbiAgICB9LFxuICAgIHBsYWNlUm9vdCh4OiBudW1iZXIpIHtcbiAgICAgIGhhcmJvclNjZW5lLnRvZ2dsZVJvb3QoeCk7XG4gICAgfSxcbiAgICBsYXVuY2goKSB7XG4gICAgICBoYXJib3JTY2VuZS5sYXVuY2goZmFsc2UpO1xuICAgIH0sXG4gICAgcXVpY2tSZWxvYWQoKSB7XG4gICAgICBoYXJib3JTY2VuZS5xdWlja1JlbG9hZCgpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBRdWFkcmF0aWNQcm9ibGVtLFxuICBSb290Q2xhc3NpZmljYXRpb24sXG4gIFJvdW5kUGhhc2UsXG4gIFJvdW5kUmVzdWx0LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBidWlsZERpYWdub3N0aWNUaXAsIGdlbmVyYXRlUHJvYmxlbSB9IGZyb20gJy4uL21hdGgvZXF1YXRpb25zJztcbmltcG9ydCB0eXBlIHsgSGFyYm9yQXVkaW8gfSBmcm9tICcuLi9hdWRpby9zZngnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEhhcmJvckV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgcm91bmRSZXNvbHZlZDogKHJlc3VsdDogUm91bmRSZXN1bHQpID0+IHZvaWQ7XG4gIGdhbWVPdmVyOiAoc25hcHNob3Q6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdW95VmlzdWFsIHtcbiAgeFZhbDogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmFzZVk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgaG9yaXpvblk6IG51bWJlcjtcbiAgYXhpc0xlZnQ6IG51bWJlcjtcbiAgYXhpc1JpZ2h0OiBudW1iZXI7XG4gIHB4UGVyWDogbnVtYmVyO1xuICBwbG90VG9wOiBudW1iZXI7XG4gIHBsb3RCb3R0b206IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbn1cblxuY29uc3QgTUlOX1ggPSAtMTA7XG5jb25zdCBNQVhfWCA9IDEwO1xuY29uc3QgTUFYX0xJVkVTID0gMztcblxuZXhwb3J0IGNsYXNzIEhhcmJvclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHJlYWRvbmx5IGJ1cyA9IG5ldyBFdmVudEVtaXR0ZXI8SGFyYm9yRXZlbnRzPigpO1xuICBwcml2YXRlIGF1ZGlvITogSGFyYm9yQXVkaW87XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IFJvdW5kUGhhc2UgPSAnYWltaW5nJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIHdhdmUgPSAxO1xuICBwcml2YXRlIHJvdW5kc0F0dGVtcHRlZCA9IDA7XG4gIHByaXZhdGUgcm91bmRzSGl0ID0gMDtcbiAgcHJpdmF0ZSByb3VuZEluZGV4ID0gMDtcblxuICBwcml2YXRlIGN1cnJlbnRQcm9ibGVtOiBRdWFkcmF0aWNQcm9ibGVtIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDbGFzczogUm9vdENsYXNzaWZpY2F0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGxhY2VkUm9vdHM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgZGVsdGFJbnB1dCA9ICcnO1xuICBwcml2YXRlIGN1cnNvclggPSAwO1xuICBwcml2YXRlIGhvdmVyWDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBmdXNlRHVyYXRpb24gPSA0MDtcbiAgcHJpdmF0ZSBmdXNlUmVtYWluaW5nID0gNDA7XG4gIHByaXZhdGUgZnVzZVNpenpsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZXNvbHZlQXV0b1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBMYXVuY2ggYW5pbWF0aW9uIHN0YXRlXG4gIHByaXZhdGUgbGF1bmNoUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIGxhdW5jaER1cmF0aW9uID0gMS4xNTtcbiAgcHJpdmF0ZSBsYXVuY2hQb2ludHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHN4OiBudW1iZXI7IHN5OiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgdHJpZ2dlcmVkUm9vdEluZGljZXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBza3lidXJzdFRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBlbmRpbmdUaW1lZE91dCA9IGZhbHNlO1xuXG4gIC8vIFNjZW5lIG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBpZXJJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvZmZpY2VySW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb2ZmaWNlckJhc2VZID0gMDtcblxuICBwcml2YXRlIGFtYmllbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXhpc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmV2aWV3R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsYXJlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYXhpc0xhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGJ1b3lWaXN1YWxzOiBCdW95VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSB0cnVlUm9vdE1hcmtlcnM6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljc1tdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdUZXh0czogeyB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDsgdnk6IG51bWJlcjsgbGlmZTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbWJpZW50RmlyZXdvcmtUaW1lciA9IDEuMjtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdIYXJib3JTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZEF1ZGlvKGF1ZGlvOiBIYXJib3JBdWRpbyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHB1YmxpYyBzZXRJbml0aWFsUmVjb3JkcyhoaWdoU2NvcmU6IG51bWJlciwgYmVzdFN0cmVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBoaWdoU2NvcmU7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gYmVzdFN0cmVhaztcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYXJib3Jfc2t5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9oYXJib3Jfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGllcicsICdhc3NldHMvc3ByaXRlcy9waWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2ZmaWNlcicsICdhc3NldHMvc3ByaXRlcy9vZmZpY2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYnVveV9zdGF0ZXMnLCAnYXNzZXRzL3Nwcml0ZXMvYnVveV9zdGF0ZXNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seSBvbiBzY2VuZSByZXN0YXJ0XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmJ1b3lWaXN1YWxzID0gW107XG4gICAgdGhpcy5heGlzTGFiZWxzID0gW107XG4gICAgdGhpcy50cnVlUm9vdE1hcmtlcnMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgICB0aGlzLnRyaWdnZXJlZFJvb3RJbmRpY2VzLmNsZWFyKCk7XG4gICAgdGhpcy5jdXJzb3JYID0gMDtcbiAgICB0aGlzLmhvdmVyWCA9IG51bGw7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaGFyYm9yX3NreScpLnNldE9yaWdpbigwLjUsIDAuNjY1KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmFtYmllbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucGllckltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BpZXInKS5zZXRPcmlnaW4oMC4xNSwgMC43Mikuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5vZmZpY2VySW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnb2ZmaWNlcicpLnNldE9yaWdpbigwLjUsIDAuOTQpLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5heGlzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnByZXZpZXdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuICAgIHRoaXMuZmxhcmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBDcmVhdGUgaW50ZWdlciBjb29yZGluYXRlIGxhYmVscyAoLTEwLi4rMTApXG4gICAgZm9yIChsZXQgeCA9IE1JTl9YOyB4IDw9IE1BWF9YOyB4KyspIHtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSB4ICUgNSA9PT0gMDtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGAke3h9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGlzTWFqb3IgPyAnMTNweCcgOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiBpc01ham9yID8gJ2JvbGQnIDogJ25vcm1hbCcsXG4gICAgICAgICAgY29sb3I6IGlzTWFqb3IgPyAnI2ZmZGE4NScgOiAnI2I3ZDRmNScsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA5MGUyNCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgLnNldERlcHRoKDgpO1xuICAgICAgdGhpcy5heGlzTGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcblxuICAgIC8vIFBvaW50ZXIgaW5wdXQgb24gd2F0ZXIgaG9yaXpvbiBmb3IgdGFwcGluZy9jbGlja2luZyBjb29yZGluYXRlIG1hcmtlcnNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2FpbWluZycpIHtcbiAgICAgICAgdGhpcy5ob3ZlclggPSBudWxsO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmhvdmVyWCA9IHRoaXMucG9pbnRlclRvSW50WChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2FpbWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IHhWYWwgPSB0aGlzLnBvaW50ZXJUb0ludFgocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKHhWYWwgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5jdXJzb3JYID0geFZhbDtcbiAgICAgICAgdGhpcy50b2dnbGVSb290KHhWYWwpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICAgIHRoaXMucmVidWlsZEJ1b3lQb3NpdGlvbnMoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8PSA0NjA7XG4gICAgLy8gS2VlcCBob3Jpem9uIGFuZCBheGlzIGxhYmVscyBjbGVhbmx5IGFib3ZlIHRoZSBib3R0b20gVGVsZW1ldHJ5IENsaXBib2FyZFxuICAgIGNvbnN0IGNsaXBib2FyZFJlc2VydmUgPSBjb21wYWN0ID8gMTgyIDogMTg4O1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBjb21wYWN0ID8gNTAgOiA3NDtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTIwLCBoZWlnaHQgLSB0b3BSZXNlcnZlIC0gY2xpcGJvYXJkUmVzZXJ2ZSk7XG4gICAgY29uc3QgaG9yaXpvblkgPSBNYXRoLnJvdW5kKHRvcFJlc2VydmUgKyB1c2FibGVIICogKGNvbXBhY3QgPyAwLjcyIDogMC42OCkpO1xuICAgIGNvbnN0IGF4aXNMZWZ0ID0gTWF0aC5yb3VuZChNYXRoLm1heCh3aWR0aCAqIDAuMiwgY29tcGFjdCA/IDEyNSA6IDE4MCkpO1xuICAgIGNvbnN0IGF4aXNSaWdodCA9IE1hdGgucm91bmQod2lkdGggLSAoY29tcGFjdCA/IDIwIDogMzQpKTtcbiAgICBjb25zdCBweFBlclggPSBNYXRoLm1heCgxMiwgKGF4aXNSaWdodCAtIGF4aXNMZWZ0KSAvIChNQVhfWCAtIE1JTl9YKSk7XG5cbiAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgIHdpZHRoLFxuICAgICAgaGVpZ2h0LFxuICAgICAgaG9yaXpvblksXG4gICAgICBheGlzTGVmdCxcbiAgICAgIGF4aXNSaWdodCxcbiAgICAgIHB4UGVyWCxcbiAgICAgIHBsb3RUb3A6IHRvcFJlc2VydmUgKyA4LFxuICAgICAgcGxvdEJvdHRvbTogaGVpZ2h0IC0gY2xpcGJvYXJkUmVzZXJ2ZSAtIDgsXG4gICAgICBjb21wYWN0LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgaG9yaXpvblksIGF4aXNMZWZ0LCBheGlzUmlnaHQsIGNvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gQ292ZXItc2NhbGUgdHdpbGlnaHQgaGFyYm9yIHNreSBhbGlnbmVkIHRvIGhvcml6b25ZLCBmaWxsaW5nIGJvdGggc2t5IGFuZCB3YXRlciBlZGdlc1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChcbiAgICAgIHdpZHRoIC8gMjA0OCxcbiAgICAgIGhlaWdodCAvIDEwMjQsXG4gICAgICAoaG9yaXpvblkgLyAwLjY2NSkgLyAxMDI0LFxuICAgICAgKChoZWlnaHQgLSBob3Jpem9uWSkgLyAwLjMzNSkgLyAxMDI0XG4gICAgKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhvcml6b25ZKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIHBpZXIgb24gbGVmdCBzaWRlIGF0IHdhdGVyIGxldmVsXG4gICAgY29uc3QgcGllclNjYWxlID0gTWF0aC5taW4oY29tcGFjdCA/IDAuMzQgOiAwLjUyLCAoYXhpc0xlZnQgKiAxLjEyKSAvIDQyMCk7XG4gICAgY29uc3QgcGllclggPSBNYXRoLm1heCgyMCwgYXhpc0xlZnQgKiAwLjEyKTtcbiAgICBjb25zdCBwaWVyWSA9IGhvcml6b25ZICsgKGNvbXBhY3QgPyAxNCA6IDIyKTtcbiAgICB0aGlzLnBpZXJJbWFnZS5zZXRQb3NpdGlvbihwaWVyWCwgcGllclkpLnNldFNjYWxlKHBpZXJTY2FsZSk7XG5cbiAgICAvLyBQb3NpdGlvbiBweXJvdGVjaG5pY3Mgb2ZmaWNlciBzdGFuZGluZyBvbiB0aGUgcGllciBkZWNrXG4gICAgY29uc3Qgb2ZmaWNlclNjYWxlID0gcGllclNjYWxlICogMC45MjtcbiAgICB0aGlzLm9mZmljZXJCYXNlWSA9IHBpZXJZIC0gMzAgKiBwaWVyU2NhbGU7XG4gICAgdGhpcy5vZmZpY2VySW1hZ2VcbiAgICAgIC5zZXRQb3NpdGlvbihwaWVyWCArIDEwMCAqIHBpZXJTY2FsZSwgdGhpcy5vZmZpY2VyQmFzZVkpXG4gICAgICAuc2V0U2NhbGUob2ZmaWNlclNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIGludGVnZXIgY29vcmRpbmF0ZSBsYWJlbHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYXhpc0xhYmVscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgeFZhbCA9IE1JTl9YICsgaTtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy54VG9TY3JlZW4oeFZhbCk7XG4gICAgICBjb25zdCBpc01ham9yID0geFZhbCAlIDUgPT09IDA7XG4gICAgICBjb25zdCBzaG93TGFiZWwgPSAhY29tcGFjdCB8fCBpc01ham9yIHx8IHhWYWwgJSAyID09PSAwO1xuICAgICAgdGhpcy5heGlzTGFiZWxzW2ldXG4gICAgICAgIC5zZXRQb3NpdGlvbihzeCwgaG9yaXpvblkgKyAoaXNNYWpvciA/IDE0IDogMTEpKVxuICAgICAgICAuc2V0VmlzaWJsZShzaG93TGFiZWwpO1xuICAgIH1cblxuICAgIC8vIEtlZXAgYXhpc1JpZ2h0IHJlZmVyZW5jZWQgY2xlYW5seVxuICAgIHZvaWQgYXhpc1JpZ2h0O1xuICB9XG5cbiAgcHJpdmF0ZSB4VG9TY3JlZW4oeFZhbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5sYXlvdXQuYXhpc0xlZnQgKyAoeFZhbCAtIE1JTl9YKSAqIHRoaXMubGF5b3V0LnB4UGVyWDtcbiAgfVxuXG4gIHByaXZhdGUgeVNjYWxlRm9yUHJvYmxlbShwOiBRdWFkcmF0aWNQcm9ibGVtIHwgbnVsbCk6IG51bWJlciB7XG4gICAgY29uc3Qgc2t5U3BhY2UgPSBNYXRoLm1heCg2MCwgdGhpcy5sYXlvdXQuaG9yaXpvblkgLSB0aGlzLmxheW91dC5wbG90VG9wKTtcbiAgICBjb25zdCB3YXRlclNwYWNlID0gTWF0aC5tYXgoMzYsIHRoaXMubGF5b3V0LnBsb3RCb3R0b20gLSB0aGlzLmxheW91dC5ob3Jpem9uWSk7XG4gICAgaWYgKCFwKSByZXR1cm4gc2t5U3BhY2UgLyAxNDtcbiAgICBjb25zdCBwZWFrID0gTWF0aC5tYXgoMTAsIE1hdGguYWJzKHAudmVydGV4WSkgKiAxLjI1KTtcbiAgICBjb25zdCBhdmFpbCA9IHAudmVydGV4WSA+PSAwID8gc2t5U3BhY2UgOiB3YXRlclNwYWNlO1xuICAgIHJldHVybiBNYXRoLm1pbihza3lTcGFjZSAvIDEwLCBNYXRoLm1heCg0LCBhdmFpbCAvIHBlYWspKTtcbiAgfVxuXG4gIHByaXZhdGUgeVRvU2NyZWVuKHlWYWw6IG51bWJlciwgcDogUXVhZHJhdGljUHJvYmxlbSB8IG51bGwpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmxheW91dC5ob3Jpem9uWSAtIHlWYWwgKiB0aGlzLnlTY2FsZUZvclByb2JsZW0ocCk7XG4gIH1cblxuICBwcml2YXRlIHBvaW50ZXJUb0ludFgocHg6IG51bWJlciwgcHk6IG51bWJlcik6IG51bWJlciB8IG51bGwge1xuICAgIGNvbnN0IHsgaG9yaXpvblksIGF4aXNMZWZ0LCBheGlzUmlnaHQsIHB4UGVyWCwgcGxvdFRvcCwgcGxvdEJvdHRvbSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBpbiB0aGUgaGFyYm9yIHBsb3Qgem9uZSAoZ2VuZXJvdXMgdmVydGljYWwgYmFuZCBhcm91bmQgaG9yaXpvbilcbiAgICBpZiAocHkgPCBwbG90VG9wIHx8IHB5ID4gcGxvdEJvdHRvbSArIDE4KSByZXR1cm4gbnVsbDtcbiAgICBpZiAocHggPCBheGlzTGVmdCAtIHB4UGVyWCAqIDAuNiB8fCBweCA+IGF4aXNSaWdodCArIHB4UGVyWCAqIDAuNikgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgcmF3ID0gTUlOX1ggKyAocHggLSBheGlzTGVmdCkgLyBweFBlclg7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KE1JTl9YLCBNYXRoLm1pbihNQVhfWCwgTWF0aC5yb3VuZChyYXcpKSk7XG4gICAgLy8gT25seSByZXF1aXJlIHJlYXNvbmFibGUgcHJveGltaXR5IGlmIGNsaWNraW5nIHZlcnkgaGlnaCBpbiB0aGUgc2t5XG4gICAgaWYgKE1hdGguYWJzKHB5IC0gaG9yaXpvblkpID4gTWF0aC5tYXgoMTYwLCB0aGlzLmxheW91dC5oZWlnaHQgKiAwLjM1KSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIGNsYW1wZWQ7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFBVQkxJQyBHQU1FIEFDVElPTlMgLS0tLS0tLS0tLVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMud2F2ZSA9IDE7XG4gICAgdGhpcy5yb3VuZHNBdHRlbXB0ZWQgPSAwO1xuICAgIHRoaXMucm91bmRzSGl0ID0gMDtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5sb2FkTmV4dFByb2JsZW0oZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENsYXNzaWZpY2F0aW9uKGNsczogUm9vdENsYXNzaWZpY2F0aW9uKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2FpbWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2VsZWN0ZWRDbGFzcyA9IGNscztcblxuICAgIC8vIFRyaW0gcGxhY2VkIGJ1b3lzIGlmIHN3aXRjaGluZyB0byBhIHNtYWxsZXIgcm9vdCBjb3VudFxuICAgIGNvbnN0IG1heEJ1b3lzID0gY2xzID09PSAndHdvJyA/IDIgOiBjbHMgPT09ICdvbmUnID8gMSA6IDA7XG4gICAgaWYgKHRoaXMucGxhY2VkUm9vdHMubGVuZ3RoID4gbWF4QnVveXMpIHtcbiAgICAgIHRoaXMucGxhY2VkUm9vdHMgPSB0aGlzLnBsYWNlZFJvb3RzLnNsaWNlKDAsIG1heEJ1b3lzKTtcbiAgICAgIHRoaXMuc3luY0J1b3lTcHJpdGVzKCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0RGVsdGFJbnB1dCh2YWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm47XG4gICAgdGhpcy5kZWx0YUlucHV0ID0gdmFsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUm9vdCh4VmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnYWltaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChNSU5fWCwgTWF0aC5taW4oTUFYX1gsIE1hdGgucm91bmQoeFZhbCkpKTtcblxuICAgIC8vIElmIHBsYXllciB0YXBzIGEgd2F0ZXIgbWFya2VyIGJlZm9yZSBjbGlja2luZyBhIGNsYXNzaWZpY2F0aW9uIGJ1dHRvbiwgYXV0by1zZWxlY3QgJ3R3bydcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRDbGFzcykge1xuICAgICAgdGhpcy5zZWxlY3RlZENsYXNzID0gJ3R3byc7XG4gICAgfVxuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhc3MgPT09ICd6ZXJvJykge1xuICAgICAgLy8gU3dpdGNoIHRvIDEgcm9vdCBpZiB0aGV5IGRlbGliZXJhdGVseSB0YXAgYSB3YXRlciBtYXJrZXJcbiAgICAgIHRoaXMuc2VsZWN0ZWRDbGFzcyA9ICdvbmUnO1xuICAgIH1cblxuICAgIGNvbnN0IG1heEJ1b3lzID0gdGhpcy5zZWxlY3RlZENsYXNzID09PSAndHdvJyA/IDIgOiAxO1xuICAgIGNvbnN0IGV4aXN0aW5nSWR4ID0gdGhpcy5wbGFjZWRSb290cy5pbmRleE9mKGNsYW1wZWQpO1xuICAgIGlmIChleGlzdGluZ0lkeCA+PSAwKSB7XG4gICAgICB0aGlzLnBsYWNlZFJvb3RzLnNwbGljZShleGlzdGluZ0lkeCwgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLnBsYWNlZFJvb3RzLmxlbmd0aCA+PSBtYXhCdW95cykge1xuICAgICAgICB0aGlzLnBsYWNlZFJvb3RzLnNoaWZ0KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnBsYWNlZFJvb3RzLnB1c2goY2xhbXBlZCk7XG4gICAgICB0aGlzLnBsYWNlZFJvb3RzLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdidW95X3BsYWNlJywgeyByYXRlOiAwLjk1ICsgKGNsYW1wZWQgKyAxMCkgKiAwLjAxIH0pO1xuICAgIHRoaXMuc3luY0J1b3lTcHJpdGVzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckJ1b3lzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm47XG4gICAgdGhpcy5wbGFjZWRSb290cyA9IFtdO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpX2NsaWNrJywgeyByYXRlOiAwLjg1IH0pO1xuICAgIHRoaXMuc3luY0J1b3lTcHJpdGVzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3ZlQ3Vyc29yKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnYWltaW5nJykgcmV0dXJuO1xuICAgIHRoaXMuY3Vyc29yWCA9IE1hdGgubWF4KE1JTl9YLCBNYXRoLm1pbihNQVhfWCwgdGhpcy5jdXJzb3JYICsgZGVsdGEpKTtcbiAgICB0aGlzLmhvdmVyWCA9IHRoaXMuY3Vyc29yWDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjM1LCByYXRlOiAxLjEgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5MYXVuY2goKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2FpbWluZycgfHwgIXRoaXMuc2VsZWN0ZWRDbGFzcykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhc3MgPT09ICd6ZXJvJykgcmV0dXJuIHRydWU7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDbGFzcyA9PT0gJ29uZScpIHJldHVybiB0aGlzLnBsYWNlZFJvb3RzLmxlbmd0aCA9PT0gMTtcbiAgICByZXR1cm4gdGhpcy5wbGFjZWRSb290cy5sZW5ndGggPT09IDI7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoKHRpbWVkT3V0ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnYWltaW5nJyB8fCAhdGhpcy5jdXJyZW50UHJvYmxlbSkgcmV0dXJuO1xuICAgIGlmICghdGltZWRPdXQgJiYgIXRoaXMuY2FuTGF1bmNoKCkpIHJldHVybjtcblxuICAgIHRoaXMucGhhc2UgPSAnbGF1bmNoaW5nJztcbiAgICB0aGlzLnBlbmRpbmdUaW1lZE91dCA9IHRpbWVkT3V0O1xuICAgIHRoaXMubGF1bmNoUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMudHJpZ2dlcmVkUm9vdEluZGljZXMuY2xlYXIoKTtcbiAgICB0aGlzLnNreWJ1cnN0VHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5ob3ZlclggPSBudWxsO1xuXG4gICAgLy8gUHJlY29tcHV0ZSBhY3R1YWwgdHJhamVjdG9yeSBwb2ludHMgZm9yIHkgPSBheF4yICsgYnggKyBjXG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFByb2JsZW07XG4gICAgdGhpcy5sYXVuY2hQb2ludHMgPSBbXTtcbiAgICBjb25zdCBzdGVwcyA9IDkwO1xuICAgIGNvbnN0IHN0YXJ0WCA9IE1JTl9YIC0gMC41O1xuICAgIGNvbnN0IGVuZFggPSBNQVhfWCArIDAuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgeCA9IHN0YXJ0WCArIChlbmRYIC0gc3RhcnRYKSAqIHQ7XG4gICAgICBjb25zdCB5ID0gcC5hICogeCAqIHggKyBwLmIgKiB4ICsgcC5jO1xuICAgICAgdGhpcy5sYXVuY2hQb2ludHMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHN4OiB0aGlzLnhUb1NjcmVlbih4KSxcbiAgICAgICAgc3k6IHRoaXMueVRvU2NyZWVuKHksIHApLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpbz8ucGxheSgnZmxhcmVfbGF1bmNoJyk7XG4gICAgLy8gT2ZmaWNlciByZWNvaWwgYm91bmNlXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMub2ZmaWNlckltYWdlLFxuICAgICAgeTogdGhpcy5vZmZpY2VyQmFzZVkgLSAxMCxcbiAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHF1aWNrUmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8ucGxheSgncmVsb2FkX2NsaWNrJyk7XG4gICAgLy8gSWYgcmVsb2FkaW5nIG1pZC1haW1pbmcsIHJlc2V0IHN0cmVhayBnZW50bHk7IGlmIGFmdGVyIHJvdW5kIHJlc29sdmVkLCBhZHZhbmNlIGNsZWFubHlcbiAgICBjb25zdCB3YXNBaW1pbmcgPSB0aGlzLnBoYXNlID09PSAnYWltaW5nJztcbiAgICBpZiAod2FzQWltaW5nKSB7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgfVxuICAgIHRoaXMubG9hZE5leHRQcm9ibGVtKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTmV4dFByb2JsZW0oaXNSZWxvYWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIWlzUmVsb2FkICYmIHRoaXMucm91bmRJbmRleCA+IDAgJiYgdGhpcy5yb3VuZEluZGV4ICUgNSA9PT0gMCkge1xuICAgICAgdGhpcy53YXZlKys7XG4gICAgfVxuICAgIHRoaXMuY3VycmVudFByb2JsZW0gPSBnZW5lcmF0ZVByb2JsZW0odGhpcy53YXZlLCB0aGlzLnJvdW5kSW5kZXgpO1xuICAgIHRoaXMucm91bmRJbmRleCsrO1xuXG4gICAgdGhpcy5waGFzZSA9ICdhaW1pbmcnO1xuICAgIHRoaXMuc2VsZWN0ZWRDbGFzcyA9IG51bGw7XG4gICAgdGhpcy5wbGFjZWRSb290cyA9IFtdO1xuICAgIHRoaXMuZGVsdGFJbnB1dCA9ICcnO1xuICAgIHRoaXMuaG92ZXJYID0gbnVsbDtcbiAgICB0aGlzLmxhdW5jaFBvaW50cyA9IFtdO1xuICAgIHRoaXMucmVzb2x2ZUF1dG9UaW1lciA9IDA7XG5cbiAgICAvLyBGdXNlIGR1cmF0aW9uIHRpZ2h0ZW5zIGdlbnRseSBhY3Jvc3Mgd2F2ZXNcbiAgICB0aGlzLmZ1c2VEdXJhdGlvbiA9IE1hdGgubWF4KDI0LCA0MiAtICh0aGlzLndhdmUgLSAxKSAqIDQpO1xuICAgIHRoaXMuZnVzZVJlbWFpbmluZyA9IHRoaXMuZnVzZUR1cmF0aW9uO1xuXG4gICAgdGhpcy5jbGVhclRydWVSb290TWFya2VycygpO1xuICAgIHRoaXMuc3luY0J1b3lTcHJpdGVzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0J1b3lTcHJpdGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYnYgb2YgdGhpcy5idW95VmlzdWFscykge1xuICAgICAgYnYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGJ2LmxhYmVsLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5idW95VmlzdWFscyA9IFtdO1xuXG4gICAgY29uc3QgYnVveVNjYWxlID0gdGhpcy5sYXlvdXQuY29tcGFjdCA/IDAuMTIgOiAwLjE2O1xuICAgIGZvciAoY29uc3QgeFZhbCBvZiB0aGlzLnBsYWNlZFJvb3RzKSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMueFRvU2NyZWVuKHhWYWwpO1xuICAgICAgY29uc3QgYmFzZVkgPSB0aGlzLmxheW91dC5ob3Jpem9uWSArIDQ7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKHN4LCBiYXNlWSwgJ2J1b3lfc3RhdGVzJywgMSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuODgpXG4gICAgICAgIC5zZXRTY2FsZShidW95U2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCg5KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3gsIGJhc2VZIC0gNDYgKiAoYnVveVNjYWxlIC8gMC4xNiksIGB4PSR7eFZhbH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzRhZThmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg5LDE0LDM2LDAuODIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICB0aGlzLmJ1b3lWaXN1YWxzLnB1c2goeyB4VmFsLCBzcHJpdGUsIGxhYmVsLCBiYXNlWSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRCdW95UG9zaXRpb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1b3lTY2FsZSA9IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAwLjEyIDogMC4xNjtcbiAgICBmb3IgKGNvbnN0IGJ2IG9mIHRoaXMuYnVveVZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy54VG9TY3JlZW4oYnYueFZhbCk7XG4gICAgICBidi5iYXNlWSA9IHRoaXMubGF5b3V0Lmhvcml6b25ZICsgNDtcbiAgICAgIGJ2LnNwcml0ZS5zZXRQb3NpdGlvbihzeCwgYnYuYmFzZVkpLnNldFNjYWxlKGJ1b3lTY2FsZSk7XG4gICAgICBidi5sYWJlbC5zZXRQb3NpdGlvbihzeCwgYnYuYmFzZVkgLSA0NiAqIChidW95U2NhbGUgLyAwLjE2KSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclRydWVSb290TWFya2VycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy50cnVlUm9vdE1hcmtlcnMpIGcuZGVzdHJveSgpO1xuICAgIHRoaXMudHJ1ZVJvb3RNYXJrZXJzID0gW107XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFVQREFURSAmIERFVEVSTUlOSVNUSUMgU0lNIC0tLS0tLS0tLS1cblxuICBwdWJsaWMgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBvZmZpY2VyIGJyZWF0aGluZyBvbiB0aGUgcGllclxuICAgIGlmICh0aGlzLm9mZmljZXJJbWFnZSkge1xuICAgICAgdGhpcy5vZmZpY2VySW1hZ2Uuc2V0U2NhbGUoXG4gICAgICAgIHRoaXMub2ZmaWNlckltYWdlLnNjYWxlWCxcbiAgICAgICAgdGhpcy5vZmZpY2VySW1hZ2Uuc2NhbGVYICogKDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQpICogMC4wMTIpXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEJvYiBwbGFjZWQgYnVveXMgb24gdGhlIHR3aWxpZ2h0IHdhdGVyXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJ1b3lWaXN1YWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBidiA9IHRoaXMuYnVveVZpc3VhbHNbaV07XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjggKyBpICogMS40KSAqIDMuNTtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjcgKyBpKSAqIDAuMDU7XG4gICAgICBidi5zcHJpdGUuc2V0WShidi5iYXNlWSArIGJvYik7XG4gICAgICBidi5zcHJpdGUuc2V0Um90YXRpb24oc3dheSk7XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCBkaXN0YW50IGZpcmV3b3JrcyBvbiBUaXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYW1iaWVudEZpcmV3b3JrVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hbWJpZW50RmlyZXdvcmtUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYW1iaWVudEZpcmV3b3JrVGltZXIgPSAxLjYgKyBNYXRoLnJhbmRvbSgpICogMS40O1xuICAgICAgICBjb25zdCBmeCA9IHRoaXMubGF5b3V0LndpZHRoICogKDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC41Nik7XG4gICAgICAgIGNvbnN0IGZ5ID0gdGhpcy5sYXlvdXQuaG9yaXpvblkgKiAoMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjQ1KTtcbiAgICAgICAgdGhpcy5zcGF3bkZpcmV3b3JrQnVyc3QoZngsIGZ5LCAyNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2FtZXBsYXkgdGltZXJzXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgICB0aGlzLmZ1c2VSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmZ1c2VSZW1haW5pbmcgLSBkdCk7XG4gICAgICAgIGlmICh0aGlzLmZ1c2VSZW1haW5pbmcgPD0gOCAmJiB0aGlzLmZ1c2VSZW1haW5pbmcgPiAwKSB7XG4gICAgICAgICAgdGhpcy5mdXNlU2l6emxlVGltZXIgLT0gZHQ7XG4gICAgICAgICAgaWYgKHRoaXMuZnVzZVNpenpsZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMuZnVzZVNpenpsZVRpbWVyID0gMS4xO1xuICAgICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZnVzZV9zaXp6bGUnLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5mdXNlUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmxhdW5jaCh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbGF1bmNoaW5nJykge1xuICAgICAgICB0aGlzLnVwZGF0ZUxhdW5jaEFuaW1hdGlvbihkdCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdyZXNvbHZlZCcpIHtcbiAgICAgICAgdGhpcy5yZXNvbHZlQXV0b1RpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5yZXNvbHZlQXV0b1RpbWVyIDw9IDApIHtcbiAgICAgICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmxvYWROZXh0UHJvYmxlbShmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlRmxvYXRpbmdUZXh0cyhkdCk7XG4gICAgdGhpcy5yZW5kZXJIYXJib3JWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxhdW5jaEFuaW1hdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFByb2JsZW07XG4gICAgaWYgKCFwKSByZXR1cm47XG5cbiAgICB0aGlzLmxhdW5jaFByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5sYXVuY2hQcm9ncmVzcyArIGR0IC8gdGhpcy5sYXVuY2hEdXJhdGlvbik7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5taW4oXG4gICAgICB0aGlzLmxhdW5jaFBvaW50cy5sZW5ndGggLSAxLFxuICAgICAgTWF0aC5mbG9vcih0aGlzLmxhdW5jaFByb2dyZXNzICogKHRoaXMubGF1bmNoUG9pbnRzLmxlbmd0aCAtIDEpKVxuICAgICk7XG4gICAgY29uc3QgcHQgPSB0aGlzLmxhdW5jaFBvaW50c1tpZHhdO1xuXG4gICAgLy8gRW1pdCBpbmNhbmRlc2NlbnQgZmxhcmUgc3BhcmtzIGFsb25nIHZpc2libGUgYXJjXG4gICAgaWYgKHB0ICYmIHB0LnN5ID4gLTQwICYmIHB0LnN5IDwgdGhpcy5sYXlvdXQuaGVpZ2h0ICsgNDApIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHg6IHB0LnN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNCxcbiAgICAgICAgICB5OiBwdC5zeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ1LFxuICAgICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NSAtIDEyLFxuICAgICAgICAgIGxpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgICBtYXhMaWZlOiAwLjYsXG4gICAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAweGZmZDE2NiA6IDB4ZmY3YjU0LFxuICAgICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLFxuICAgICAgICAgIGdyYXZpdHk6IDU1LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayByb290IGNyb3NzaW5nIGV2ZW50cyBhcyBmbGFyZSBwYXNzZXMgZWFjaCB0cnVlIHJvb3RcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHAucm9vdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICghdGhpcy50cmlnZ2VyZWRSb290SW5kaWNlcy5oYXMoaSkgJiYgcHQgJiYgcHQueCA+PSBwLnJvb3RzW2ldKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlcmVkUm9vdEluZGljZXMuYWRkKGkpO1xuICAgICAgICBjb25zdCByeCA9IHRoaXMueFRvU2NyZWVuKHAucm9vdHNbaV0pO1xuICAgICAgICBjb25zdCByeSA9IHRoaXMubGF5b3V0Lmhvcml6b25ZO1xuICAgICAgICBjb25zdCBtYXRjaGVkQnVveSA9IHRoaXMuYnVveVZpc3VhbHMuZmluZCgoYikgPT4gYi54VmFsID09PSBwLnJvb3RzW2ldKTtcbiAgICAgICAgaWYgKG1hdGNoZWRCdW95ICYmIHRoaXMuc2VsZWN0ZWRDbGFzcyA9PT0gcC5jbGFzc2lmaWNhdGlvbikge1xuICAgICAgICAgIG1hdGNoZWRCdW95LnNwcml0ZS5zZXRGcmFtZSgyKTsgLy8gR29sZGVuIGxpdCBjZWxlYnJhdG9yeSBidW95IVxuICAgICAgICAgIHRoaXMuc3Bhd25GaXJld29ya0J1cnN0KHJ4LCByeSAtIDQ4LCAzNik7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZmlyZXdvcmtfYnVyc3QnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNwYXduV2F0ZXJTcGxhc2gocngsIHJ5KTtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd3YXRlcl9zcGxhc2gnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIHNhZmUgc2t5YnVyc3QgZm9yIDAgcmVhbCByb290c1xuICAgIGlmIChcbiAgICAgIHAuY2xhc3NpZmljYXRpb24gPT09ICd6ZXJvJyAmJlxuICAgICAgIXRoaXMuc2t5YnVyc3RUcmlnZ2VyZWQgJiZcbiAgICAgIHB0ICYmXG4gICAgICBwdC54ID49IHAudmVydGV4WFxuICAgICkge1xuICAgICAgdGhpcy5za3lidXJzdFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICBjb25zdCB2eCA9IHRoaXMueFRvU2NyZWVuKHAudmVydGV4WCk7XG4gICAgICBjb25zdCB2eSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICB0aGlzLnlUb1NjcmVlbihwLnZlcnRleFksIHApLFxuICAgICAgICB0aGlzLmxheW91dC5wbG90VG9wICsgMjAsXG4gICAgICAgIHRoaXMubGF5b3V0LnBsb3RCb3R0b20gLSAyMFxuICAgICAgKTtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhc3MgPT09ICd6ZXJvJykge1xuICAgICAgICB0aGlzLnNwYXduRmlyZXdvcmtCdXJzdCh2eCwgdnksIDQ0KTtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZmlyZXdvcmtfYnVyc3QnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3dyb25nX2J1enonKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5sYXVuY2hQcm9ncmVzcyA+PSAxKSB7XG4gICAgICB0aGlzLnJlc29sdmVSb3VuZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZVJvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQcm9ibGVtO1xuICAgIGlmICghcCkgcmV0dXJuO1xuXG4gICAgdGhpcy5waGFzZSA9ICdyZXNvbHZlZCc7XG4gICAgdGhpcy5yb3VuZHNBdHRlbXB0ZWQrKztcblxuICAgIGNvbnN0IGNsYXNzaWZpY2F0aW9uQ29ycmVjdCA9IHRoaXMuc2VsZWN0ZWRDbGFzcyA9PT0gcC5jbGFzc2lmaWNhdGlvbjtcbiAgICBjb25zdCBzb3J0ZWRQbGF5ZXIgPSBbLi4udGhpcy5wbGFjZWRSb290c10uc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICAgIGNvbnN0IHJvb3RzQ29ycmVjdCA9XG4gICAgICBzb3J0ZWRQbGF5ZXIubGVuZ3RoID09PSBwLnJvb3RzLmxlbmd0aCAmJlxuICAgICAgc29ydGVkUGxheWVyLmV2ZXJ5KCh2LCBpKSA9PiB2ID09PSBwLnJvb3RzW2ldKTtcblxuICAgIGNvbnN0IGhpdCA9IGNsYXNzaWZpY2F0aW9uQ29ycmVjdCAmJiByb290c0NvcnJlY3QgJiYgIXRoaXMucGVuZGluZ1RpbWVkT3V0O1xuXG4gICAgY29uc3QgcGFyc2VkRGVsdGEgPSBOdW1iZXIodGhpcy5kZWx0YUlucHV0LnRyaW0oKSk7XG4gICAgY29uc3QgZGVsdGFCb251cyA9XG4gICAgICB0aGlzLmRlbHRhSW5wdXQudHJpbSgpICE9PSAnJyAmJlxuICAgICAgTnVtYmVyLmlzRmluaXRlKHBhcnNlZERlbHRhKSAmJlxuICAgICAgcGFyc2VkRGVsdGEgPT09IHAuZGlzY3JpbWluYW50O1xuXG4gICAgbGV0IHBvaW50c0Vhcm5lZCA9IDA7XG4gICAgaWYgKGhpdCkge1xuICAgICAgdGhpcy5yb3VuZHNIaXQrKztcbiAgICAgIHRoaXMuc3RyZWFrKys7XG4gICAgICBpZiAodGhpcy5zdHJlYWsgPiB0aGlzLmJlc3RTdHJlYWspIHRoaXMuYmVzdFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuXG4gICAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKCh0aGlzLmZ1c2VSZW1haW5pbmcgLyB0aGlzLmZ1c2VEdXJhdGlvbikgKiA4MCk7XG4gICAgICBjb25zdCBzdHJlYWtNdWx0ID0gMSArIE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNSkgKiAwLjI1O1xuICAgICAgcG9pbnRzRWFybmVkID0gTWF0aC5yb3VuZCgoMTUwICsgdGltZUJvbnVzICsgKGRlbHRhQm9udXMgPyA1MCA6IDApKSAqIHN0cmVha011bHQpO1xuICAgICAgdGhpcy5zY29yZSArPSBwb2ludHNFYXJuZWQ7XG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG5cbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3N0cmVha19jaGltZScpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgdGhpcy5sYXlvdXQud2lkdGggKiAwLjU2LFxuICAgICAgICB0aGlzLmxheW91dC5ob3Jpem9uWSAtIDg0LFxuICAgICAgICBgKyR7cG9pbnRzRWFybmVkfSR7dGhpcy5zdHJlYWsgPiAxID8gYCBcdTAwQjcgU1RSRUFLIHgke3RoaXMuc3RyZWFrfWAgOiAnJ31gLFxuICAgICAgICAnIzRhZGU4MCdcbiAgICAgICk7XG4gICAgICB0aGlzLnJlc29sdmVBdXRvVGltZXIgPSAyLjM7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd3cm9uZ19idXp6Jyk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA0KTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0VHJ1ZVJvb3RzKHApO1xuICAgICAgdGhpcy5yZXNvbHZlQXV0b1RpbWVyID0gMy4yO1xuICAgIH1cblxuICAgIGNvbnN0IHJlc3VsdDogUm91bmRSZXN1bHQgPSB7XG4gICAgICBoaXQsXG4gICAgICBjbGFzc2lmaWNhdGlvbkNvcnJlY3QsXG4gICAgICByb290c0NvcnJlY3QsXG4gICAgICBkZWx0YUJvbnVzLFxuICAgICAgcG9pbnRzRWFybmVkLFxuICAgICAgdGltZWRPdXQ6IHRoaXMucGVuZGluZ1RpbWVkT3V0LFxuICAgICAgcHJvYmxlbTogcCxcbiAgICAgIHBsYXllckNsYXNzOiB0aGlzLnNlbGVjdGVkQ2xhc3MsXG4gICAgICBwbGF5ZXJSb290czogc29ydGVkUGxheWVyLFxuICAgICAgZGlhZ25vc3RpY1RpcDogaGl0XG4gICAgICAgID8gZGVsdGFCb251c1xuICAgICAgICAgID8gYEV4YWN0IGRpc2NyaW1pbmFudCBcdTAzOTQgPSAke3AuZGlzY3JpbWluYW50fSAoKzUwIFByZWNpc2lvbiBCb251cykhYFxuICAgICAgICAgIDogJ0J1bGxzZXllIHRyYWplY3RvcnkgbG9ja2VkISdcbiAgICAgICAgOiBidWlsZERpYWdub3N0aWNUaXAocCwgdGhpcy5zZWxlY3RlZENsYXNzLCBzb3J0ZWRQbGF5ZXIsIHRoaXMucGVuZGluZ1RpbWVkT3V0KSxcbiAgICB9O1xuXG4gICAgdGhpcy5idXMuZW1pdCgncm91bmRSZXNvbHZlZCcsIHJlc3VsdCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0VHJ1ZVJvb3RzKHA6IFF1YWRyYXRpY1Byb2JsZW0pOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyVHJ1ZVJvb3RNYXJrZXJzKCk7XG4gICAgZm9yIChjb25zdCByIG9mIHAucm9vdHMpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy54VG9TY3JlZW4ocik7XG4gICAgICBjb25zdCBzeSA9IHRoaXMubGF5b3V0Lmhvcml6b25ZO1xuICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmJhNDksIDAuOTUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoc3gsIHN5LCAxMik7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmYmE0OSwgMC40NSk7XG4gICAgICBnLmZpbGxDaXJjbGUoc3gsIHN5LCA2KTtcbiAgICAgIHRoaXMudHJ1ZVJvb3RNYXJrZXJzLnB1c2goZyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgdGhpcy5idXMuZW1pdCgnZ2FtZU92ZXInLCB0aGlzLmdldFN0YXRlU25hcHNob3QoKSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFZGWCBIRUxQRVJTIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHNwYXduRmlyZXdvcmtCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHg0YWU4ZmYsIDB4ZmZiYTQ5LCAweGZmNmI2YiwgMHg0YWRlODAsIDB4ZjlhOGQ0LCAweGZmZjNiMF07XG4gICAgY29uc3QgbWFpbkNvbG9yID0gcGFsZXR0ZVtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwYWxldHRlLmxlbmd0aCldO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNTtcbiAgICAgIGNvbnN0IHNwZWVkID0gNjAgKyBNYXRoLnJhbmRvbSgpICogMTQ1O1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLjcgKyBNYXRoLnJhbmRvbSgpICogMC41LFxuICAgICAgICBtYXhMaWZlOiAxLjIsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/IDB4ZmZmZmZmIDogbWFpbkNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBncmF2aXR5OiA5NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25XYXRlclNwbGFzaCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAtTWF0aC5QSSAqICgwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNyk7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDExMDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDAuOCxcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gMHg5M2M1ZmQgOiAweGUwZjJmZSxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgZ3Jhdml0eTogMjQwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGUyNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzLnB1c2goeyB0ZXh0OiB0eHQsIHZ5OiAtMzYsIGxpZmU6IDEuNiB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy52eSArPSBzLmdyYXZpdHkgKiBkdDtcbiAgICAgIHMudnggKj0gMC45ODU7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb2F0aW5nVGV4dHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZ0ID0gdGhpcy5mbG9hdGluZ1RleHRzW2ldO1xuICAgICAgZnQubGlmZSAtPSBkdDtcbiAgICAgIGZ0LnRleHQueSArPSBmdC52eSAqIGR0O1xuICAgICAgZnQudGV4dC5zZXRBbHBoYShNYXRoLm1pbigxLCBmdC5saWZlICogMS4yKSk7XG4gICAgICBpZiAoZnQubGlmZSA8PSAwKSB7XG4gICAgICAgIGZ0LnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gUkVOREVSSU5HIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHJlbmRlckhhcmJvclZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaG9yaXpvblksIGF4aXNMZWZ0LCBheGlzUmlnaHQsIHB4UGVyWCB9ID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyAxLiBBbWJpZW50IHdhdGVyIHNoaW1tZXIgKyB0aWRhbCBjdXJyZW50IHJpcHBsZXNcbiAgICB0aGlzLmFtYmllbnRHZnguY2xlYXIoKTtcbiAgICBjb25zdCBkcmlmdCA9IHRoaXMuY3VycmVudFByb2JsZW0/LnRpZGFsRHJpZnQgPz8gMC4zO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgY29uc3QgcnggPVxuICAgICAgICAoKGkgKiAxNzMgKyB0aGlzLmVsYXBzZWQgKiAoMTggKyBkcmlmdCAqIDIyKSkgJSAod2lkdGggKyAxMjApKSAtIDYwO1xuICAgICAgY29uc3QgcnkgPSBob3Jpem9uWSArIDIyICsgKGkgJSA1KSAqIDE4O1xuICAgICAgY29uc3QgcncgPSAyNiArIChpICUgMykgKiAxODtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4wOCArIDAuMDYgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyICsgaSk7XG4gICAgICB0aGlzLmFtYmllbnRHZnguZmlsbFN0eWxlKGkgJSAyID09PSAwID8gMHhmZmJhNDkgOiAweDRhZThmZiwgYWxwaGEpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxSb3VuZGVkUmVjdChyeCwgcnksIHJ3LCAyLjUsIDIpO1xuICAgIH1cblxuICAgIC8vIDIuIENyaXNwIENvb3JkaW5hdGUgSG9yaXpvbiBBeGlzICh5ID0gMClcbiAgICB0aGlzLmF4aXNHZnguY2xlYXIoKTtcbiAgICAvLyBHbG93aW5nIGhvcml6b24gYmFzZWxpbmVcbiAgICB0aGlzLmF4aXNHZngubGluZVN0eWxlKDQsIDB4NGFlOGZmLCAwLjIyKTtcbiAgICB0aGlzLmF4aXNHZngubGluZUJldHdlZW4oYXhpc0xlZnQgLSAxNCwgaG9yaXpvblksIGF4aXNSaWdodCArIDE0LCBob3Jpem9uWSk7XG4gICAgdGhpcy5heGlzR2Z4LmxpbmVTdHlsZSgyLCAweDdkZDNmYywgMC44NSk7XG4gICAgdGhpcy5heGlzR2Z4LmxpbmVCZXR3ZWVuKGF4aXNMZWZ0IC0gMTIsIGhvcml6b25ZLCBheGlzUmlnaHQgKyAxMiwgaG9yaXpvblkpO1xuXG4gICAgLy8gU3VidGxlIHZlcnRpY2FsIHktYXhpcyBndWlkZSBhdCB4ID0gMFxuICAgIGNvbnN0IHplcm9YID0gdGhpcy54VG9TY3JlZW4oMCk7XG4gICAgdGhpcy5heGlzR2Z4LmxpbmVTdHlsZSgxLCAweDdkZDNmYywgMC4yMik7XG4gICAgdGhpcy5heGlzR2Z4LmxpbmVCZXR3ZWVuKHplcm9YLCB0aGlzLmxheW91dC5wbG90VG9wLCB6ZXJvWCwgdGhpcy5sYXlvdXQucGxvdEJvdHRvbSk7XG5cbiAgICAvLyBJbnRlZ2VyIHRpY2tzICgtMTAuLisxMClcbiAgICBmb3IgKGxldCB4ID0gTUlOX1g7IHggPD0gTUFYX1g7IHgrKykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnhUb1NjcmVlbih4KTtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSB4ICUgNSA9PT0gMDtcbiAgICAgIGNvbnN0IHRpY2tIID0gaXNNYWpvciA/IDkgOiA1O1xuICAgICAgY29uc3QgaXNQbGFjZWQgPSB0aGlzLnBsYWNlZFJvb3RzLmluY2x1ZGVzKHgpO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlclggPT09IHggJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnYWltaW5nJztcblxuICAgICAgdGhpcy5heGlzR2Z4LmxpbmVTdHlsZShcbiAgICAgICAgaXNNYWpvciB8fCBpc1BsYWNlZCA/IDIuNSA6IDEuNSxcbiAgICAgICAgaXNQbGFjZWQgPyAweDRhZThmZiA6IGlzTWFqb3IgPyAweGZmZGE4NSA6IDB4OTNjNWZkLFxuICAgICAgICBpc1BsYWNlZCA/IDEgOiAwLjg1XG4gICAgICApO1xuICAgICAgdGhpcy5heGlzR2Z4LmxpbmVCZXR3ZWVuKHN4LCBob3Jpem9uWSAtIHRpY2tILCBzeCwgaG9yaXpvblkgKyB0aWNrSCk7XG5cbiAgICAgIGlmIChpc0hvdmVyZWQgJiYgdGhpcy5zZWxlY3RlZENsYXNzICE9PSAnemVybycpIHtcbiAgICAgICAgdGhpcy5heGlzR2Z4LmxpbmVTdHlsZSgyLCAweDRhZThmZiwgMC44NSk7XG4gICAgICAgIHRoaXMuYXhpc0dmeC5zdHJva2VDaXJjbGUoc3gsIGhvcml6b25ZLCBNYXRoLm1pbigxMywgcHhQZXJYICogMC40NSkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFJlYWwtdGltZSBHbG93aW5nIERvdHRlZCBQYXJhYm9sYSBQcmV2aWV3XG4gICAgdGhpcy5wcmV2aWV3R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ2FpbWluZycgJiYgdGhpcy5jdXJyZW50UHJvYmxlbSkge1xuICAgICAgdGhpcy5yZW5kZXJEb3R0ZWRQcmV2aWV3KHRoaXMuY3VycmVudFByb2JsZW0pO1xuICAgIH1cblxuICAgIC8vIDQuIEFjdGl2ZSBMYXVuY2hlZCBGbGFyZSBQYXJhYm9saWMgQXJjXG4gICAgdGhpcy5mbGFyZUdmeC5jbGVhcigpO1xuICAgIGlmIChcbiAgICAgIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgICh0aGlzLnBoYXNlID09PSAnbGF1bmNoaW5nJyB8fCB0aGlzLnBoYXNlID09PSAncmVzb2x2ZWQnKSAmJlxuICAgICAgdGhpcy5sYXVuY2hQb2ludHMubGVuZ3RoID4gMVxuICAgICkge1xuICAgICAgY29uc3QgbWF4SWR4ID1cbiAgICAgICAgdGhpcy5waGFzZSA9PT0gJ3Jlc29sdmVkJ1xuICAgICAgICAgID8gdGhpcy5sYXVuY2hQb2ludHMubGVuZ3RoIC0gMVxuICAgICAgICAgIDogTWF0aC5mbG9vcih0aGlzLmxhdW5jaFByb2dyZXNzICogKHRoaXMubGF1bmNoUG9pbnRzLmxlbmd0aCAtIDEpKTtcblxuICAgICAgLy8gR2xvdyBvdXRlciBzdHJva2VcbiAgICAgIHRoaXMuZmxhcmVHZngubGluZVN0eWxlKDYsIDB4ZmY5ZjFjLCAwLjI4KTtcbiAgICAgIHRoaXMuZHJhd0NsYW1wZWRQYXRoKHRoaXMuZmxhcmVHZngsIG1heElkeCk7XG4gICAgICAvLyBDcmlzcCBicmlnaHQgY29yZVxuICAgICAgdGhpcy5mbGFyZUdmeC5saW5lU3R5bGUoMi41LCAweGZmZjNiMCwgMC45NSk7XG4gICAgICB0aGlzLmRyYXdDbGFtcGVkUGF0aCh0aGlzLmZsYXJlR2Z4LCBtYXhJZHgpO1xuXG4gICAgICAvLyBMaXZlIGZsYXJlIGhlYWQgZHVyaW5nIGZsaWdodFxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdsYXVuY2hpbmcnICYmIG1heElkeCA8IHRoaXMubGF1bmNoUG9pbnRzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBoZWFkID0gdGhpcy5sYXVuY2hQb2ludHNbbWF4SWR4XTtcbiAgICAgICAgaWYgKGhlYWQuc3kgPiAtMjAgJiYgaGVhZC5zeSA8IHRoaXMubGF5b3V0LmhlaWdodCArIDIwKSB7XG4gICAgICAgICAgdGhpcy5mbGFyZUdmeC5maWxsU3R5bGUoMHhmZmJhNDksIDAuNDUpO1xuICAgICAgICAgIHRoaXMuZmxhcmVHZnguZmlsbENpcmNsZShoZWFkLnN4LCBoZWFkLnN5LCAxMik7XG4gICAgICAgICAgdGhpcy5mbGFyZUdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgICAgIHRoaXMuZmxhcmVHZnguZmlsbENpcmNsZShoZWFkLnN4LCBoZWFkLnN5LCA1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFNwYXJrICYgU3BsYXNoIFBhcnRpY2xlc1xuICAgIHRoaXMucGFydGljbGVHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcy5saWZlIC8gcy5tYXhMaWZlKSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxTdHlsZShzLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSAqICgwLjQgKyAwLjYgKiBhbHBoYSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRG90dGVkUHJldmlldyhwOiBRdWFkcmF0aWNQcm9ibGVtKTogdm9pZCB7XG4gICAgbGV0IHByZXZpZXdGbjogKCh4OiBudW1iZXIpID0+IG51bWJlcikgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgY29sb3IgPSAweDRhZThmZjtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhc3MgPT09ICd0d28nKSB7XG4gICAgICBpZiAodGhpcy5wbGFjZWRSb290cy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgY29uc3QgW3IxLCByMl0gPSB0aGlzLnBsYWNlZFJvb3RzO1xuICAgICAgICBwcmV2aWV3Rm4gPSAoeCkgPT4gcC5hICogKHggLSByMSkgKiAoeCAtIHIyKTtcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIHRoaXMucGxhY2VkUm9vdHMubGVuZ3RoID09PSAxICYmXG4gICAgICAgIHRoaXMuaG92ZXJYICE9PSBudWxsICYmXG4gICAgICAgIHRoaXMuaG92ZXJYICE9PSB0aGlzLnBsYWNlZFJvb3RzWzBdXG4gICAgICApIHtcbiAgICAgICAgY29uc3QgcjEgPSB0aGlzLnBsYWNlZFJvb3RzWzBdO1xuICAgICAgICBjb25zdCByMiA9IHRoaXMuaG92ZXJYO1xuICAgICAgICBwcmV2aWV3Rm4gPSAoeCkgPT4gcC5hICogKHggLSByMSkgKiAoeCAtIHIyKTtcbiAgICAgICAgY29sb3IgPSAweDdkZDNmYztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRDbGFzcyA9PT0gJ29uZScpIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnBsYWNlZFJvb3RzLmxlbmd0aCA9PT0gMSA/IHRoaXMucGxhY2VkUm9vdHNbMF0gOiB0aGlzLmhvdmVyWDtcbiAgICAgIGlmIChyICE9PSBudWxsKSB7XG4gICAgICAgIHByZXZpZXdGbiA9ICh4KSA9PiBwLmEgKiAoeCAtIHIpICogKHggLSByKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRDbGFzcyA9PT0gJ3plcm8nKSB7XG4gICAgICBjb25zdCBvZmZzZXQgPSBwLmEgPiAwID8gNCA6IC00O1xuICAgICAgY29uc3QgaCA9IHAudmVydGV4WDtcbiAgICAgIHByZXZpZXdGbiA9ICh4KSA9PiBwLmEgKiAoeCAtIGgpICogKHggLSBoKSArIG9mZnNldDtcbiAgICAgIGNvbG9yID0gMHg0YWRlODA7XG4gICAgfVxuXG4gICAgaWYgKCFwcmV2aWV3Rm4pIHJldHVybjtcblxuICAgIGNvbnN0IGRvdENvdW50ID0gNDY7XG4gICAgY29uc3QgcGhhc2VTaGlmdCA9ICh0aGlzLmVsYXBzZWQgKiAwLjQ1KSAlICgxIC8gZG90Q291bnQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZG90Q291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBkb3RDb3VudCArIHBoYXNlU2hpZnQ7XG4gICAgICBjb25zdCB4ID0gTUlOX1ggKyB0ICogKE1BWF9YIC0gTUlOX1gpO1xuICAgICAgY29uc3QgeSA9IHByZXZpZXdGbih4KTtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy54VG9TY3JlZW4oeCk7XG4gICAgICBjb25zdCBzeSA9IHRoaXMueVRvU2NyZWVuKHksIHApO1xuICAgICAgaWYgKHN5IDwgdGhpcy5sYXlvdXQucGxvdFRvcCAtIDEwIHx8IHN5ID4gdGhpcy5sYXlvdXQucGxvdEJvdHRvbSArIDEwKSBjb250aW51ZTtcbiAgICAgIHRoaXMucHJldmlld0dmeC5maWxsU3R5bGUoY29sb3IsIDAuMjUpO1xuICAgICAgdGhpcy5wcmV2aWV3R2Z4LmZpbGxDaXJjbGUoc3gsIHN5LCA1LjUpO1xuICAgICAgdGhpcy5wcmV2aWV3R2Z4LmZpbGxTdHlsZShjb2xvciwgMC45Mik7XG4gICAgICB0aGlzLnByZXZpZXdHZnguZmlsbENpcmNsZShzeCwgc3ksIDIuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2xhbXBlZFBhdGgoZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIG1heElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGRyYXdpbmcgPSBmYWxzZTtcbiAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gbWF4SWR4OyBpKyspIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5sYXVuY2hQb2ludHNbaV07XG4gICAgICBjb25zdCBpbkJvdW5kcyA9IHB0LnN5ID49IHRoaXMubGF5b3V0LnBsb3RUb3AgLSAzMCAmJiBwdC5zeSA8PSB0aGlzLmxheW91dC5wbG90Qm90dG9tICsgMzA7XG4gICAgICBpZiAoaW5Cb3VuZHMpIHtcbiAgICAgICAgaWYgKCFkcmF3aW5nKSB7XG4gICAgICAgICAgZ2Z4Lm1vdmVUbyhwdC5zeCwgcHQuc3kpO1xuICAgICAgICAgIGRyYXdpbmcgPSB0cnVlO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGdmeC5saW5lVG8ocHQuc3gsIHB0LnN5KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd2luZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cbiAgICBnZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBTVEFURSBTTkFQU0hPVCAtLS0tLS0tLS0tXG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQcm9ibGVtO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogTUFYX0xJVkVTLFxuICAgICAgd2F2ZTogdGhpcy53YXZlLFxuICAgICAgcm91bmRzQXR0ZW1wdGVkOiB0aGlzLnJvdW5kc0F0dGVtcHRlZCxcbiAgICAgIHJvdW5kc0hpdDogdGhpcy5yb3VuZHNIaXQsXG4gICAgICBmdXNlUmVtYWluaW5nOiBNYXRoLnJvdW5kKHRoaXMuZnVzZVJlbWFpbmluZyAqIDEwKSAvIDEwLFxuICAgICAgZnVzZUR1cmF0aW9uOiB0aGlzLmZ1c2VEdXJhdGlvbixcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZENsYXNzOiB0aGlzLnNlbGVjdGVkQ2xhc3MsXG4gICAgICAgIHBsYWNlZFJvb3RzOiBbLi4udGhpcy5wbGFjZWRSb290c10sXG4gICAgICAgIGRlbHRhSW5wdXQ6IHRoaXMuZGVsdGFJbnB1dCxcbiAgICAgICAgY3Vyc29yWDogdGhpcy5jdXJzb3JYLFxuICAgICAgfSxcbiAgICAgIGN1cnJlbnRQcm9ibGVtOiBwXG4gICAgICAgID8ge1xuICAgICAgICAgICAgYTogcC5hLFxuICAgICAgICAgICAgYjogcC5iLFxuICAgICAgICAgICAgYzogcC5jLFxuICAgICAgICAgICAgZGlzY3JpbWluYW50OiBwLmRpc2NyaW1pbmFudCxcbiAgICAgICAgICAgIGNsYXNzaWZpY2F0aW9uOiBwLmNsYXNzaWZpY2F0aW9uLFxuICAgICAgICAgICAgcm9vdHM6IFsuLi5wLnJvb3RzXSxcbiAgICAgICAgICAgIGVxdWF0aW9uVGV4dDogcC5lcXVhdGlvblRleHQsXG4gICAgICAgICAgfVxuICAgICAgICA6IG51bGwsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgUXVhZHJhdGljUHJvYmxlbSwgUm9vdENsYXNzaWZpY2F0aW9uIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5sZXQgbmV4dFByb2JsZW1JZCA9IDE7XG5cbmZ1bmN0aW9uIHJhbmRJbnQobWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChtYXggLSBtaW4gKyAxKSkgKyBtaW47XG59XG5cbmZ1bmN0aW9uIHBpY2s8VD4oYXJyOiByZWFkb25seSBUW10pOiBUIHtcbiAgcmV0dXJuIGFycltNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhcnIubGVuZ3RoKV07XG59XG5cbi8qKlxuICogRm9ybWF0cyB5ID0gYXheMiArIGJ4ICsgYyBjbGVhbmx5IGZvciBBbGdlYnJhIDEgZGlzcGxheS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEVxdWF0aW9uKGE6IG51bWJlciwgYjogbnVtYmVyLCBjOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBwYXJ0czogc3RyaW5nW10gPSBbXTtcblxuICAvLyBheF4yIHRlcm1cbiAgaWYgKGEgPT09IDEpIHBhcnRzLnB1c2goJ3hcdTAwQjInKTtcbiAgZWxzZSBpZiAoYSA9PT0gLTEpIHBhcnRzLnB1c2goJy14XHUwMEIyJyk7XG4gIGVsc2UgcGFydHMucHVzaChgJHthfXhcdTAwQjJgKTtcblxuICAvLyBieCB0ZXJtXG4gIGlmIChiICE9PSAwKSB7XG4gICAgY29uc3Qgc2lnbiA9IGIgPiAwID8gJyArICcgOiAnIFx1MjIxMiAnO1xuICAgIGNvbnN0IGFic0IgPSBNYXRoLmFicyhiKTtcbiAgICBwYXJ0cy5wdXNoKGAke3NpZ259JHthYnNCID09PSAxID8gJycgOiBhYnNCfXhgKTtcbiAgfVxuXG4gIC8vIGMgdGVybVxuICBpZiAoYyAhPT0gMCkge1xuICAgIGNvbnN0IHNpZ24gPSBjID4gMCA/ICcgKyAnIDogJyBcdTIyMTIgJztcbiAgICBwYXJ0cy5wdXNoKGAke3NpZ259JHtNYXRoLmFicyhjKX1gKTtcbiAgfVxuXG4gIHJldHVybiBgeSA9ICR7cGFydHMuam9pbignJyl9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdERpc2NyaW1pbmFudEJyZWFrZG93bihwOiBRdWFkcmF0aWNQcm9ibGVtKTogc3RyaW5nIHtcbiAgY29uc3QgYlN0ciA9IHAuYiA8IDAgPyBgKCR7cC5ifSlgIDogYCR7cC5ifWA7XG4gIGNvbnN0IGJTcSA9IHAuYiAqIHAuYjtcbiAgY29uc3QgZm91ckFDID0gNCAqIHAuYSAqIHAuYztcbiAgY29uc3Qgb3AgPSBmb3VyQUMgPCAwID8gJysnIDogJ1x1MjIxMic7XG4gIGNvbnN0IGFiczRhYyA9IE1hdGguYWJzKGZvdXJBQyk7XG4gIGxldCByb290U3VtbWFyeSA9ICcwIHJlYWwgcm9vdHMgKE5vIHdhdGVyIGltcGFjdCknO1xuICBpZiAocC5jbGFzc2lmaWNhdGlvbiA9PT0gJ3R3bycpIHtcbiAgICByb290U3VtbWFyeSA9IGAyIHJvb3RzOiB4ID0gJHtwLnJvb3RzWzBdfSwgJHtwLnJvb3RzWzFdfWA7XG4gIH0gZWxzZSBpZiAocC5jbGFzc2lmaWNhdGlvbiA9PT0gJ29uZScpIHtcbiAgICByb290U3VtbWFyeSA9IGAxIGRvdWJsZSByb290OiB4ID0gJHtwLnJvb3RzWzBdfWA7XG4gIH1cbiAgcmV0dXJuIGBcdTAzOTQgPSAke2JTdHJ9XHUwMEIyIFx1MjIxMiA0KCR7cC5hfSkoJHtwLmN9KSA9ICR7YlNxfSAke29wfSAke2FiczRhY30gPSAke3AuZGlzY3JpbWluYW50fSBcdTIxOTIgJHtyb290U3VtbWFyeX1gO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhbiBBbGdlYnJhIDEtZnJpZW5kbHkgZGlhZ25vc3RpYyB0aXAgd2hlbiBhIHBsYXllciBtaXNzZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZERpYWdub3N0aWNUaXAoXG4gIHA6IFF1YWRyYXRpY1Byb2JsZW0sXG4gIHBsYXllckNsYXNzOiBSb290Q2xhc3NpZmljYXRpb24gfCBudWxsLFxuICBwbGF5ZXJSb290czogbnVtYmVyW10sXG4gIHRpbWVkT3V0OiBib29sZWFuXG4pOiBzdHJpbmcge1xuICBpZiAodGltZWRPdXQgJiYgIXBsYXllckNsYXNzKSB7XG4gICAgcmV0dXJuICdGdXNlIGJ1cm5lZCBvdXQhIENsYXNzaWZ5IFx1MDM5NCA9IGJcdTAwQjIgXHUyMjEyIDRhYyBmaXJzdCwgdGhlbiBsb2NrIGluIHlvdXIgYnVveSBjb29yZGluYXRlcy4nO1xuICB9XG5cbiAgaWYgKHBsYXllckNsYXNzICE9PSBwLmNsYXNzaWZpY2F0aW9uKSB7XG4gICAgaWYgKHAuYSAqIHAuYyA8IDApIHtcbiAgICAgIHJldHVybiBgV2F0Y2ggdGhlIHNpZ24gb2YgXHUyMjEyNGFjISBTaW5jZSBhKCR7cC5hfSlcdTAwQjdjKCR7cC5jfSkgaXMgbmVnYXRpdmUsIFx1MjIxMjRhYyBhZGRzICske01hdGguYWJzKDQgKiBwLmEgKiBwLmMpfSB0byBiXHUwMEIyLmA7XG4gICAgfVxuICAgIGlmIChwLmRpc2NyaW1pbmFudCA9PT0gMCkge1xuICAgICAgcmV0dXJuIGBIZXJlIGJcdTAwQjIgKCR7cC5iICogcC5ifSkgZXF1YWxzIDRhYyAoJHs0ICogcC5hICogcC5jfSksIHNvIFx1MDM5NCA9IDAgXHUyMDE0IHRoZSBmbGFyZSBza2ltcyB0aGUgaG9yaXpvbiBvbmNlIWA7XG4gICAgfVxuICAgIGlmIChwLmRpc2NyaW1pbmFudCA8IDApIHtcbiAgICAgIHJldHVybiBgU2luY2UgNGFjICgkezQgKiBwLmEgKiBwLmN9KSA+IGJcdTAwQjIgKCR7cC5iICogcC5ifSksIFx1MDM5NCBpcyBuZWdhdGl2ZSBcdTIwMTQgbm8gcmVhbCByb290cyFgO1xuICAgIH1cbiAgICByZXR1cm4gYENoZWNrIFx1MDM5NCA9IGJcdTAwQjIgXHUyMjEyIDRhYyBjYXJlZnVsbHk6ICgke3AuYn0pXHUwMEIyIFx1MjIxMiA0KCR7cC5hfSkoJHtwLmN9KSA9ICR7cC5kaXNjcmltaW5hbnR9LmA7XG4gIH1cblxuICAvLyBDbGFzc2lmaWNhdGlvbiBtYXRjaGVkLCBzbyByb290cyB3ZXJlIG9mZlxuICBjb25zdCBuZWdhdGVkUm9vdHMgPSBwLnJvb3RzLm1hcCgocikgPT4gLXIpLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgY29uc3Qgc29ydGVkUGxheWVyID0gWy4uLnBsYXllclJvb3RzXS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gIGlmIChcbiAgICBzb3J0ZWRQbGF5ZXIubGVuZ3RoID09PSBuZWdhdGVkUm9vdHMubGVuZ3RoICYmXG4gICAgc29ydGVkUGxheWVyLmV2ZXJ5KCh2LCBpKSA9PiB2ID09PSBuZWdhdGVkUm9vdHNbaV0pXG4gICkge1xuICAgIHJldHVybiBgU2lnbiBmbGlwIG9uIFx1MjIxMmIhIFJlbWVtYmVyIHRoZSBmb3JtdWxhIHVzZXMgXHUyMjEyYiA9ICR7LXAuYn0sIG5vdCBiID0gJHtwLmJ9LmA7XG4gIH1cblxuICBpZiAoTWF0aC5hYnMocC5hKSA+IDEpIHtcbiAgICByZXR1cm4gYERvbid0IGZvcmdldCB0byBkaXZpZGUgYnkgMmEgPSAkezIgKiBwLmF9IGluIHRoZSBRdWFkcmF0aWMgRm9ybXVsYSFgO1xuICB9XG5cbiAgcmV0dXJuIGBVc2UgeCA9ICgkey1wLmJ9IFx1MDBCMSBcdTIyMUEke3AuZGlzY3JpbWluYW50fSkgLyAoJHsyICogcC5hfSkgdG8gcGlucG9pbnQgdGhlIGV4YWN0IGhvcml6b24gbWFya2Vycy5gO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIGNsZWFuIEFsZ2VicmEgMSBxdWFkcmF0aWMgcHJvYmxlbSBzY2FsZWQgdG8gdGhlIGN1cnJlbnQgd2F2ZS5cbiAqIEFsbCByZWFsIHJvb3RzIGFyZSBleGFjdCBpbnRlZ2VycyBpbiBbLTksIDldIHNvIGhvcml6b24gbWFya2VycyBtYXRjaCBwcmVjaXNlbHkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVByb2JsZW0od2F2ZTogbnVtYmVyLCByb3VuZEluZGV4OiBudW1iZXIpOiBRdWFkcmF0aWNQcm9ibGVtIHtcbiAgLy8gRW5zdXJlIGdvb2QgbWl4IG9mIGFsbCAzIGRpc2NyaW1pbmFudCBjYXNlcyAoZXNwZWNpYWxseSBpbiBXYXZlIDEpXG4gIGNvbnN0IGNhc2VzOiBSb290Q2xhc3NpZmljYXRpb25bXSA9IFsndHdvJywgJ3R3bycsICdvbmUnLCAnemVybycsICd0d28nXTtcbiAgbGV0IHRhcmdldENsYXNzOiBSb290Q2xhc3NpZmljYXRpb247XG4gIGlmIChyb3VuZEluZGV4ID09PSAwKSB7XG4gICAgdGFyZ2V0Q2xhc3MgPSAndHdvJzsgLy8gRmlyc3Qgcm91bmQgaXMgYWx3YXlzIGEgZ3JhdGlmeWluZyAyLXJvb3QgYXJjXG4gIH0gZWxzZSBpZiAocm91bmRJbmRleCA9PT0gMSkge1xuICAgIHRhcmdldENsYXNzID0gcGljayhbJ29uZScsICd6ZXJvJ10pO1xuICB9IGVsc2Uge1xuICAgIHRhcmdldENsYXNzID0gcGljayhjYXNlcyk7XG4gIH1cblxuICBjb25zdCBtYXhSb290ID0gd2F2ZSA9PT0gMSA/IDYgOiA4O1xuICBjb25zdCBhbGxvd2VkQSA9IHdhdmUgPj0gMyA/IFstMiwgLTEsIDEsIDJdIDogWy0xLCAxXTtcbiAgY29uc3QgYSA9IHBpY2soYWxsb3dlZEEpO1xuXG4gIGxldCBiID0gMDtcbiAgbGV0IGMgPSAwO1xuICBsZXQgcm9vdHM6IG51bWJlcltdID0gW107XG5cbiAgaWYgKHRhcmdldENsYXNzID09PSAndHdvJykge1xuICAgIGxldCByMSA9IHJhbmRJbnQoLW1heFJvb3QsIG1heFJvb3QpO1xuICAgIGxldCByMiA9IHJhbmRJbnQoLW1heFJvb3QsIG1heFJvb3QpO1xuICAgIGxldCBndWFyZCA9IDA7XG4gICAgd2hpbGUgKFxuICAgICAgKHIxID09PSByMiB8fCBNYXRoLmFicyhyMSAtIHIyKSA8IDIgfHwgTWF0aC5hYnMocjEgLSByMikgPiAxMCkgJiZcbiAgICAgIGd1YXJkIDwgNDBcbiAgICApIHtcbiAgICAgIHIxID0gcmFuZEludCgtbWF4Um9vdCwgbWF4Um9vdCk7XG4gICAgICByMiA9IHJhbmRJbnQoLW1heFJvb3QsIG1heFJvb3QpO1xuICAgICAgZ3VhcmQrKztcbiAgICB9XG4gICAgaWYgKHIxID09PSByMikgcjIgPSByMSA+IDAgPyByMSAtIDIgOiByMSArIDI7XG4gICAgcm9vdHMgPSBbcjEsIHIyXS5zb3J0KCh1LCB2KSA9PiB1IC0gdik7XG4gICAgLy8geSA9IGEoeCAtIHIxKSh4IC0gcjIpID0gYXheMiAtIGEocjEgKyByMil4ICsgYSpyMSpyMlxuICAgIGIgPSAtYSAqIChyb290c1swXSArIHJvb3RzWzFdKTtcbiAgICBjID0gYSAqIHJvb3RzWzBdICogcm9vdHNbMV07XG4gIH0gZWxzZSBpZiAodGFyZ2V0Q2xhc3MgPT09ICdvbmUnKSB7XG4gICAgLy8gRW5jb3VyYWdlIG5vbi16ZXJvIHZlcnRleCBvbiBXYXZlIDIrXG4gICAgbGV0IHIgPSByYW5kSW50KC1tYXhSb290ICsgMSwgbWF4Um9vdCAtIDEpO1xuICAgIGlmICh3YXZlID49IDIgJiYgciA9PT0gMCkgciA9IHBpY2soWy0zLCAtMiwgMiwgM10pO1xuICAgIHJvb3RzID0gW3JdO1xuICAgIC8vIHkgPSBhKHggLSByKV4yID0gYXheMiAtIDJhcnggKyBhcl4yXG4gICAgYiA9IC0yICogYSAqIHI7XG4gICAgYyA9IGEgKiByICogcjtcbiAgfSBlbHNlIHtcbiAgICAvLyAwIHJlYWwgcm9vdHM6IHkgPSBhKHggLSBoKV4yICsgayB3aGVyZSBzaWduKGspID09PSBzaWduKGEpXG4gICAgY29uc3QgaCA9IHJhbmRJbnQoLTUsIDUpO1xuICAgIGNvbnN0IGtNYWcgPSByYW5kSW50KDEsIHdhdmUgPT09IDEgPyA0IDogNik7XG4gICAgY29uc3QgayA9IGEgPiAwID8ga01hZyA6IC1rTWFnO1xuICAgIGIgPSAtMiAqIGEgKiBoO1xuICAgIGMgPSBhICogaCAqIGggKyBrO1xuICAgIHJvb3RzID0gW107XG4gIH1cblxuICBjb25zdCBkaXNjcmltaW5hbnQgPSBiICogYiAtIDQgKiBhICogYztcbiAgY29uc3QgdmVydGV4WCA9IC1iIC8gKDIgKiBhKTtcbiAgY29uc3QgdmVydGV4WSA9IGEgKiB2ZXJ0ZXhYICogdmVydGV4WCArIGIgKiB2ZXJ0ZXhYICsgYztcbiAgY29uc3QgdGlkYWxEcmlmdCA9IHdhdmUgPT09IDEgPyAwIDogKE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDEpICogKDAuNCArIDAuMTUgKiBNYXRoLm1pbih3YXZlLCA1KSk7XG5cbiAgcmV0dXJuIHtcbiAgICBpZDogbmV4dFByb2JsZW1JZCsrLFxuICAgIGEsXG4gICAgYixcbiAgICBjLFxuICAgIGRpc2NyaW1pbmFudCxcbiAgICBjbGFzc2lmaWNhdGlvbjogdGFyZ2V0Q2xhc3MsXG4gICAgcm9vdHMsXG4gICAgdmVydGV4WCxcbiAgICB2ZXJ0ZXhZLFxuICAgIGVxdWF0aW9uVGV4dDogZm9ybWF0RXF1YXRpb24oYSwgYiwgYyksXG4gICAgd2F2ZSxcbiAgICB0aWRhbERyaWZ0LFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIFJvb3RDbGFzc2lmaWNhdGlvbiwgUm91bmRSZXN1bHQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBmb3JtYXREaXNjcmltaW5hbnRCcmVha2Rvd24gfSBmcm9tICcuLi9tYXRoL2VxdWF0aW9ucyc7XG5pbXBvcnQgdHlwZSB7IEhhcmJvclNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0hhcmJvclNjZW5lJztcbmltcG9ydCB0eXBlIHsgSGFyYm9yQXVkaW8gfSBmcm9tICcuLi9hdWRpby9zZngnO1xuXG5leHBvcnQgY2xhc3MgVGVsZW1ldHJ5SFVEIHtcbiAgcHJpdmF0ZSBzY2VuZTogSGFyYm9yU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEhhcmJvckF1ZGlvO1xuXG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgY2xpcGJvYXJkV3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGlwYm9hcmQtd3JhcCcpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBmb3JtdWxhQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb3JtdWxhLWNhcmQnKSE7XG4gIHByaXZhdGUgZGVicmllZkJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWJhbm5lcicpITtcblxuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpITtcbiAgcHJpdmF0ZSBodWRXYXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13YXZlJykhO1xuICBwcml2YXRlIGh1ZExpdmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1saXZlcycpITtcblxuICBwcml2YXRlIGZ1c2VGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1c2UtZmlsbCcpITtcbiAgcHJpdmF0ZSBmdXNlVGltZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmdXNlLXRpbWUnKSE7XG4gIHByaXZhdGUgZXFEaXNwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLWRpc3BsYXknKSE7XG4gIHByaXZhdGUgY29lZmZDaGlwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2VmZi1jaGlwcycpITtcbiAgcHJpdmF0ZSBkZWx0YUlucHV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLWlucHV0JykgYXMgSFRNTElucHV0RWxlbWVudDtcblxuICBwcml2YXRlIGJ0bkNsYXNzVHdvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGFzcy10d28nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbGFzc09uZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3Mtb25lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xhc3NaZXJvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGFzcy16ZXJvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByb290c1Byb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb290cy1wcm9tcHQnKSE7XG4gIHByaXZhdGUgYnRuQ2xlYXJCdW95cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXItYnVveXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZWxvYWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlbG9hZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkxhdW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkZvcm11bGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZvcm11bGEnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlSGlnaFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpZ2hzY29yZScpITtcbiAgcHJpdmF0ZSBnb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICBwcml2YXRlIGdvU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXN0cmVhaycpITtcbiAgcHJpdmF0ZSBnb0FjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWFjY3VyYWN5JykhO1xuICBwcml2YXRlIGdvSGlnaFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWhpZ2hzY29yZScpITtcblxuICBwcml2YXRlIGRlYnJpZWZUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLXRpdGxlJykhO1xuICBwcml2YXRlIGRlYnJpZWZNYXRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtbWF0aCcpITtcbiAgcHJpdmF0ZSBkZWJyaWVmVGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtdGlwJykhO1xuXG4gIHByaXZhdGUgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFByb2JsZW1FcSA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBIYXJib3JTY2VuZSwgYXVkaW86IEhhcmJvckF1ZGlvKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwKSA9PiB0aGlzLnJlbmRlclN0YXRlKHNuYXApKTtcbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigncm91bmRSZXNvbHZlZCcsIChyZXMpID0+IHRoaXMuc2hvd0RlYnJpZWYocmVzKSk7XG4gICAgdGhpcy5zY2VuZS5idXMub24oJ2dhbWVPdmVyJywgKHNuYXApID0+IHRoaXMuc2hvd0dhbWVPdmVyKHNuYXApKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Gb3JtdWxhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5mb3JtdWxhQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNsYXNzQnV0dG9uczogW0hUTUxCdXR0b25FbGVtZW50LCBSb290Q2xhc3NpZmljYXRpb25dW10gPSBbXG4gICAgICBbdGhpcy5idG5DbGFzc1R3bywgJ3R3byddLFxuICAgICAgW3RoaXMuYnRuQ2xhc3NPbmUsICdvbmUnXSxcbiAgICAgIFt0aGlzLmJ0bkNsYXNzWmVybywgJ3plcm8nXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW2J0biwgY2xzXSBvZiBjbGFzc0J1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zZWxlY3RDbGFzc2lmaWNhdGlvbihjbHMpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5kZWx0YUlucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgLy8gQWxsb3cgb3B0aW9uYWwgbWludXMgc2lnbiArIGRpZ2l0cyBvbmx5XG4gICAgICBjb25zdCBjbGVhbmVkID0gdGhpcy5kZWx0YUlucHV0LnZhbHVlLnJlcGxhY2UoL1teMC05LV0vZywgJycpO1xuICAgICAgaWYgKGNsZWFuZWQgIT09IHRoaXMuZGVsdGFJbnB1dC52YWx1ZSkge1xuICAgICAgICB0aGlzLmRlbHRhSW5wdXQudmFsdWUgPSBjbGVhbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy5zY2VuZS5zZXREZWx0YUlucHV0KGNsZWFuZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbGVhckJ1b3lzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5jbGVhckJ1b3lzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlbG9hZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZGVicmllZkJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUucXVpY2tSZWxvYWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5sYXVuY2goZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICAvLyBJZ25vcmUgbGV0dGVyIHNob3J0Y3V0cyB3aGlsZSB0eXBpbmcgaW4gdGhlIFx1MDM5NCBzY3JhdGNocGFkXG4gICAgICBjb25zdCB0eXBpbmdEZWx0YSA9IGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgPT09IHRoaXMuZGVsdGFJbnB1dDtcbiAgICAgIGlmICh0eXBpbmdEZWx0YSkge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICB0aGlzLmRlbHRhSW5wdXQuYmx1cigpO1xuICAgICAgICAgIGlmICh0aGlzLnNjZW5lLmNhbkxhdW5jaCgpKSB0aGlzLnNjZW5lLmxhdW5jaChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5kZWJyaWVmQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnNjZW5lLnF1aWNrUmVsb2FkKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKHNuYXAucGhhc2UgPT09ICdhaW1pbmcnICYmIHRoaXMuc2NlbmUuY2FuTGF1bmNoKCkpIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLmxhdW5jaChmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ3Jlc29sdmVkJykge1xuICAgICAgICAgIHRoaXMuZGVicmllZkJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnF1aWNrUmVsb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5tb3ZlQ3Vyc29yKC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2NlbmUubW92ZUN1cnNvcigxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2NlbmUudG9nZ2xlUm9vdChzbmFwLnBsYXllci5jdXJzb3JYKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB0aGlzLmJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgbXV0ZWQgPyAnVW5tdXRlIEF1ZGlvJyA6ICdNdXRlIEF1ZGlvJyk7XG4gIH1cblxuICBwdWJsaWMgc3luY0Z1c2VWaXN1YWwocmVtYWluaW5nOiBudW1iZXIsIGR1cmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChyZW1haW5pbmcgLyBNYXRoLm1heCgxLCBkdXJhdGlvbikpICogMTAwKSk7XG4gICAgdGhpcy5mdXNlRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmZ1c2VUaW1lLnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKHJlbWFpbmluZyl9c2A7XG4gICAgdGhpcy5mdXNlVGltZS5zdHlsZS5jb2xvciA9IHJlbWFpbmluZyA8PSA4ID8gJyNmZjZiNmInIDogJyNmNGY3ZmYnO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0ZShzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICB0aGlzLmNsaXBib2FyZFdyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZGVicmllZkJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZm9ybXVsYUNhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRpdGxlSGlnaFNjb3JlLnRleHRDb250ZW50ID1cbiAgICAgICAgc25hcC5oaWdoU2NvcmUgPiAwXG4gICAgICAgICAgPyBgQmVzdCBTaGlmdCBTY29yZTogJHtzbmFwLmhpZ2hTY29yZX0gXHUwMEI3IEJlc3QgU3RyZWFrOiAke3NuYXAuYmVzdFN0cmVha31gXG4gICAgICAgICAgOiAnUmVhZHkgZm9yIEV2ZW5pbmcgSGFyYm9yIExhdW5jaCc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCFpc1BsYXlpbmcpIHJldHVybjtcblxuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgJHtzbmFwLnN0cmVha31gO1xuICAgIHRoaXMuaHVkV2F2ZS50ZXh0Q29udGVudCA9IGAke3NuYXAud2F2ZX1gO1xuXG4gICAgLy8gTGl2ZXMgaW5kaWNhdG9yXG4gICAgY29uc3QgZmxhcmVFbHMgPSB0aGlzLmh1ZExpdmVzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5mbGFyZS1saWZlJyk7XG4gICAgZmxhcmVFbHMuZm9yRWFjaCgoZWwsIGlkeCkgPT4ge1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnc3BlbnQnLCBpZHggPj0gc25hcC5saXZlcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNGdXNlVmlzdWFsKHNuYXAuZnVzZVJlbWFpbmluZywgc25hcC5mdXNlRHVyYXRpb24pO1xuXG4gICAgLy8gSGlkZSBkZWJyaWVmIG9uY2UgYSBmcmVzaCBhaW1pbmcgcm91bmQgc3RhcnRzXG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdhaW1pbmcnKSB7XG4gICAgICB0aGlzLmRlYnJpZWZCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gRXF1YXRpb24gJiBjb2VmZmljaWVudHNcbiAgICBjb25zdCBwID0gc25hcC5jdXJyZW50UHJvYmxlbTtcbiAgICBpZiAocCkge1xuICAgICAgdGhpcy5lcURpc3BsYXkudGV4dENvbnRlbnQgPSBwLmVxdWF0aW9uVGV4dDtcbiAgICAgIGlmICh0aGlzLmxhc3RQcm9ibGVtRXEgIT09IHAuZXF1YXRpb25UZXh0KSB7XG4gICAgICAgIHRoaXMubGFzdFByb2JsZW1FcSA9IHAuZXF1YXRpb25UZXh0O1xuICAgICAgICB0aGlzLmRlbHRhSW5wdXQudmFsdWUgPSBzbmFwLnBsYXllci5kZWx0YUlucHV0O1xuICAgICAgICB0aGlzLmNvZWZmQ2hpcHMuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29lZmYtY2hpcCBhXCI+YSA9ICR7cC5hfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNvZWZmLWNoaXAgYlwiPmIgPSAke3AuYn08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjb2VmZi1jaGlwIGNcIj5jID0gJHtwLmN9PC9zcGFuPlxuICAgICAgICBgO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsYXNzaWZpY2F0aW9uIGJ1dHRvbiBzdGF0ZXNcbiAgICBjb25zdCBzZWwgPSBzbmFwLnBsYXllci5zZWxlY3RlZENsYXNzO1xuICAgIHRoaXMuYnRuQ2xhc3NUd28uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBzZWwgPT09ICd0d28nKTtcbiAgICB0aGlzLmJ0bkNsYXNzT25lLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgc2VsID09PSAnb25lJyk7XG4gICAgdGhpcy5idG5DbGFzc1plcm8uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBzZWwgPT09ICd6ZXJvJyk7XG5cbiAgICAvLyBTdGVwIDIgcHJvbXB0ICYgYnVveSBjb29yZGluYXRlc1xuICAgIGNvbnN0IHBsYWNlZCA9IHNuYXAucGxheWVyLnBsYWNlZFJvb3RzO1xuICAgIGNvbnN0IHZlcmIgPSB0aGlzLmlzQ29hcnNlID8gJ1RhcCcgOiAnQ2xpY2snO1xuICAgIGlmICghc2VsKSB7XG4gICAgICB0aGlzLnJvb3RzUHJvbXB0LmlubmVySFRNTCA9ICdTdGVwIDE6IENsYXNzaWZ5IDxzdHJvbmc+XHUwMzk0ID0gYlx1MDBCMiBcdTIyMTIgNGFjPC9zdHJvbmc+JztcbiAgICAgIHRoaXMuYnRuQ2xlYXJCdW95cy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKHNlbCA9PT0gJ3plcm8nKSB7XG4gICAgICB0aGlzLnJvb3RzUHJvbXB0LmlubmVySFRNTCA9ICdTYWZlIFNreWJ1cnN0IGxvY2tlZCBcdTAwQjcgPHN0cm9uZz4wIHdhdGVyIGJ1b3lzIG5lZWRlZDwvc3Ryb25nPic7XG4gICAgICB0aGlzLmJ0bkNsZWFyQnVveXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIGlmIChzZWwgPT09ICdvbmUnKSB7XG4gICAgICBpZiAocGxhY2VkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLnJvb3RzUHJvbXB0LmlubmVySFRNTCA9IGBTdGVwIDI6ICR7dmVyYn0gPHN0cm9uZz4xIGhvcml6b24gbWFya2VyPC9zdHJvbmc+ICh4ID0gXHUyMjEyYiAvIDJhKWA7XG4gICAgICAgIHRoaXMuYnRuQ2xlYXJCdW95cy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucm9vdHNQcm9tcHQuaW5uZXJIVE1MID0gYEJ1b3kgbG9ja2VkIGF0IDxzdHJvbmc+eCA9ICR7cGxhY2VkWzBdfTwvc3Ryb25nPmA7XG4gICAgICAgIHRoaXMuYnRuQ2xlYXJCdW95cy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHBsYWNlZC5sZW5ndGggPT09IDApIHtcbiAgICAgICAgdGhpcy5yb290c1Byb21wdC5pbm5lckhUTUwgPSBgU3RlcCAyOiAke3ZlcmJ9IDxzdHJvbmc+MiBob3Jpem9uIG1hcmtlcnM8L3N0cm9uZz4gZm9yIHRoZSByb290c2A7XG4gICAgICAgIHRoaXMuYnRuQ2xlYXJCdW95cy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSBpZiAocGxhY2VkLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICB0aGlzLnJvb3RzUHJvbXB0LmlubmVySFRNTCA9IGAxc3QgYnVveTogPHN0cm9uZz54ID0gJHtwbGFjZWRbMF19PC9zdHJvbmc+IFx1MDBCNyAke3ZlcmJ9IDJuZCByb290YDtcbiAgICAgICAgdGhpcy5idG5DbGVhckJ1b3lzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yb290c1Byb21wdC5pbm5lckhUTUwgPSBgQnVveXMgbG9ja2VkOiA8c3Ryb25nPnggPSAke3BsYWNlZFswXX0sICR7cGxhY2VkWzFdfTwvc3Ryb25nPmA7XG4gICAgICAgIHRoaXMuYnRuQ2xlYXJCdW95cy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCByZWFkeSA9IHRoaXMuc2NlbmUuY2FuTGF1bmNoKCk7XG4gICAgdGhpcy5idG5MYXVuY2guZGlzYWJsZWQgPSAhcmVhZHk7XG4gICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPVxuICAgICAgc25hcC5waGFzZSA9PT0gJ2xhdW5jaGluZydcbiAgICAgICAgPyAnRmlyaW5nLi4uJ1xuICAgICAgICA6IHNlbCA9PT0gJ3plcm8nXG4gICAgICAgID8gJ0ZpcmUgU2t5YnVyc3QnXG4gICAgICAgIDogJ0xpZ2h0IEZ1c2UnO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RGVicmllZihyZXM6IFJvdW5kUmVzdWx0KTogdm9pZCB7XG4gICAgdGhpcy5kZWJyaWVmQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdoaXQnLCAnbWlzcycpO1xuICAgIHRoaXMuZGVicmllZkJhbm5lci5jbGFzc0xpc3QuYWRkKHJlcy5oaXQgPyAnaGl0JyA6ICdtaXNzJyk7XG5cbiAgICBpZiAocmVzLmhpdCkge1xuICAgICAgdGhpcy5kZWJyaWVmVGl0bGUudGV4dENvbnRlbnQgPSBgRElSRUNUIEhJVCEgKyR7cmVzLnBvaW50c0Vhcm5lZH0gUFRTYDtcbiAgICB9IGVsc2UgaWYgKHJlcy50aW1lZE91dCkge1xuICAgICAgdGhpcy5kZWJyaWVmVGl0bGUudGV4dENvbnRlbnQgPSAnRlVTRSBCVVJORUQgT1VUIFx1MjAxNCBNSVNGSVJFJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZWJyaWVmVGl0bGUudGV4dENvbnRlbnQgPSAnT0ZGIFRBUkdFVCBcdTIwMTQgU1BMQVNIIE9VVFNJREUgQlVPWVMnO1xuICAgIH1cblxuICAgIHRoaXMuZGVicmllZk1hdGgudGV4dENvbnRlbnQgPSBmb3JtYXREaXNjcmltaW5hbnRCcmVha2Rvd24ocmVzLnByb2JsZW0pO1xuICAgIHRoaXMuZGVicmllZlRpcC50ZXh0Q29udGVudCA9IHJlcy5kaWFnbm9zdGljVGlwO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93R2FtZU92ZXIoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmRlYnJpZWZCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mb3JtdWxhQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG4gICAgdGhpcy5nb1N0cmVhay50ZXh0Q29udGVudCA9IGAke3NuYXAuYmVzdFN0cmVha31gO1xuICAgIGNvbnN0IGFjYyA9XG4gICAgICBzbmFwLnJvdW5kc0F0dGVtcHRlZCA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKChzbmFwLnJvdW5kc0hpdCAvIHNuYXAucm91bmRzQXR0ZW1wdGVkKSAqIDEwMClcbiAgICAgICAgOiAwO1xuICAgIHRoaXMuZ29BY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcbiAgICB0aGlzLmdvSGlnaFNjb3JlLnRleHRDb250ZW50ID0gYEFsbC1UaW1lIEhpZ2ggU2NvcmU6ICR7c25hcC5oaWdoU2NvcmV9YDtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAndWlfY2xpY2snXG4gIHwgJ2J1b3lfcGxhY2UnXG4gIHwgJ2Z1c2Vfc2l6emxlJ1xuICB8ICdmbGFyZV9sYXVuY2gnXG4gIHwgJ2ZpcmV3b3JrX2J1cnN0J1xuICB8ICd3YXRlcl9zcGxhc2gnXG4gIHwgJ3N0cmVha19jaGltZSdcbiAgfCAnd3JvbmdfYnV6eidcbiAgfCAncmVsb2FkX2NsaWNrJztcblxuY29uc3QgQVVESU9fVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBoYXJib3JfYmdtOiAnYXNzZXRzL2F1ZGlvL2hhcmJvcl9iZ20ubXAzJyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgYnVveV9wbGFjZTogJ2Fzc2V0cy9hdWRpby9idW95X3BsYWNlLndhdicsXG4gIGZ1c2Vfc2l6emxlOiAnYXNzZXRzL2F1ZGlvL2Z1c2Vfc2l6emxlLndhdicsXG4gIGZsYXJlX2xhdW5jaDogJ2Fzc2V0cy9hdWRpby9mbGFyZV9sYXVuY2gud2F2JyxcbiAgZmlyZXdvcmtfYnVyc3Q6ICdhc3NldHMvYXVkaW8vZmlyZXdvcmtfYnVyc3Qud2F2JyxcbiAgd2F0ZXJfc3BsYXNoOiAnYXNzZXRzL2F1ZGlvL3dhdGVyX3NwbGFzaC53YXYnLFxuICBzdHJlYWtfY2hpbWU6ICdhc3NldHMvYXVkaW8vc3RyZWFrX2NoaW1lLndhdicsXG4gIHdyb25nX2J1eno6ICdhc3NldHMvYXVkaW8vd3JvbmdfYnV6ei53YXYnLFxuICByZWxvYWRfY2xpY2s6ICdhc3NldHMvYXVkaW8vcmVsb2FkX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgSGFyYm9yQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3BhcmFib2xpY19mbGFyZV9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChBVURJT19UUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGlmIGF1ZGlvIGRlY29kZSBmYWlscyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnaGFyYm9yX2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43NSxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztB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QUFNLGFBQWEsT0FBTyxTQUFTLFFBQVEsVUFBVSxJQUFJLE9BQU8sYUFBYTtBQUM3RSxnQkFBWSxrQkFBa0IsVUFBVSxVQUFVO0FBRWxELGdCQUFZLElBQUksR0FBRyxpQkFBaUIsTUFBTTtBQUN4QyxZQUFNLElBQUksWUFBWSxpQkFBaUI7QUFDdkMsV0FBSyxVQUFVLDJCQUEyQjtBQUFBLFFBQ3hDLFdBQVcsRUFBRTtBQUFBLFFBQ2IsWUFBWSxFQUFFO0FBQUEsTUFDaEIsQ0FBQztBQUFBLElBQ0gsQ0FBQztBQUVEO0FBQUEsTUFDRSxNQUFNO0FBQ0osY0FBTSxJQUFJLFlBQVksaUJBQWlCO0FBQ3ZDLGVBQU87QUFBQSxVQUNMLHlCQUF5QjtBQUFBLFlBQ3ZCLFdBQVcsRUFBRTtBQUFBLFlBQ2IsWUFBWSxFQUFFO0FBQUEsVUFDaEI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsRUFBRSxZQUFZLEtBQU07QUFBQSxJQUN0QjtBQUdBLFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLFlBQVksaUJBQWlCO0FBQUEsTUFDdEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLEtBQUssQ0FBQztBQUNwRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsc0JBQVksZUFBZSxFQUFFO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sb0JBQVksVUFBVSxJQUFJO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFNBQVM7QUFDUCxvQkFBWSxVQUFVLEtBQUs7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLG9CQUFZLFVBQVU7QUFBQSxNQUN4QjtBQUFBLE1BQ0EscUJBQXFCLEtBQXlCO0FBQzVDLG9CQUFZLHFCQUFxQixHQUFHO0FBQUEsTUFDdEM7QUFBQSxNQUNBLFVBQVUsR0FBVztBQUNuQixvQkFBWSxXQUFXLENBQUM7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLE9BQU8sS0FBSztBQUFBLE1BQzFCO0FBQUEsTUFDQSxjQUFjO0FBQ1osb0JBQVksWUFBWTtBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
