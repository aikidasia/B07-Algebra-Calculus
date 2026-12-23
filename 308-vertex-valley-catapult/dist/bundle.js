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

  // ../tmp/pf-build-phaser-shim-2sbIHX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-2sbIHX/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/CanyonScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/math.ts
  var WORLD_X_MIN = 0;
  var WORLD_X_MAX = 16;
  var WORLD_Y_MIN = -1.2;
  var WORLD_Y_MAX = 10.6;
  var PARAM_LIMITS = {
    aMin: -2,
    aMax: 1.5,
    hMin: 1,
    hMax: 14.5,
    kMin: 0,
    kMax: 9.75
  };
  function roundTo(value, step) {
    return Math.round(value / step) * step;
  }
  function cleanNum(value, decimals = 2) {
    const factor = Math.pow(10, decimals);
    const rounded = Math.round(value * factor) / factor;
    return Object.is(rounded, -0) ? 0 : rounded;
  }
  function clampParams(params) {
    return {
      a: cleanNum(Math.max(PARAM_LIMITS.aMin, Math.min(PARAM_LIMITS.aMax, params.a)), 2),
      h: cleanNum(Math.max(PARAM_LIMITS.hMin, Math.min(PARAM_LIMITS.hMax, params.h)), 2),
      k: cleanNum(Math.max(PARAM_LIMITS.kMin, Math.min(PARAM_LIMITS.kMax, params.k)), 2)
    };
  }
  function evalParabola(a, h, k, x) {
    const dx = x - h;
    return a * dx * dx + k;
  }
  function evalParabolaSlope(a, h, x) {
    return 2 * a * (x - h);
  }
  function getXIntercepts(a, h, k) {
    if (Math.abs(a) < 1e-6) return null;
    const ratio = -k / a;
    if (ratio < 0) return null;
    const span = Math.sqrt(ratio);
    return [cleanNum(h - span, 2), cleanNum(h + span, 2)];
  }
  function formatNum(n) {
    const c = cleanNum(n, 2);
    if (Number.isInteger(c)) return String(c);
    return c.toFixed(2).replace(/0$/, "");
  }
  function formatEquation(a, h, k) {
    const ac = cleanNum(a, 2);
    const hc = cleanNum(h, 2);
    const kc = cleanNum(k, 2);
    let aStr = formatNum(ac);
    if (ac === 1) aStr = "";
    else if (ac === -1) aStr = "-";
    let hPart;
    if (hc === 0) {
      hPart = "x\xB2";
    } else if (hc > 0) {
      hPart = `(x - ${formatNum(hc)})\xB2`;
    } else {
      hPart = `(x + ${formatNum(Math.abs(hc))})\xB2`;
    }
    let kPart = "";
    if (kc > 0) {
      kPart = ` + ${formatNum(kc)}`;
    } else if (kc < 0) {
      kPart = ` - ${formatNum(Math.abs(kc))}`;
    }
    if (ac === 0) {
      return `y = ${formatNum(kc)}`;
    }
    return `y = ${aStr}${hPart}${kPart}`;
  }
  function parseEquation(raw) {
    let s = raw.trim().toLowerCase();
    if (!s) return null;
    s = s.replace(/[−–—]/g, "-").replace(/²/g, "^2").replace(/\s+/g, "").replace(/^y=/, "").replace(/^f\(x\)=/, "");
    if (!s) return null;
    if (/^[+-]?\d*\.?\d+$/.test(s)) {
      const k = parseFloat(s);
      if (!Number.isFinite(k)) return null;
      return clampParams({ a: 0, h: 6, k });
    }
    const parenMatch = s.match(
      /^([+-]?(?:\d+\.?\d*|\.\d+)?)?\*?(\(x([+-](?:\d+\.?\d*|\.\d+))?\))\^2([+-](?:\d+\.?\d*|\.\d+))?$/
    );
    if (parenMatch) {
      const [, aRaw, , hRaw, kRaw] = parenMatch;
      let a = 1;
      if (aRaw === "-" || aRaw === "-1") a = -1;
      else if (aRaw === "" || aRaw === "+" || aRaw === void 0) a = 1;
      else a = parseFloat(aRaw);
      const h = hRaw ? -parseFloat(hRaw) : 0;
      const k = kRaw ? parseFloat(kRaw) : 0;
      if (!Number.isFinite(a) || !Number.isFinite(h) || !Number.isFinite(k)) return null;
      return clampParams({ a, h, k });
    }
    const simpleMatch = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)?)?\*?x\^2([+-](?:\d+\.?\d*|\.\d+))?$/);
    if (simpleMatch) {
      const [, aRaw, kRaw] = simpleMatch;
      let a = 1;
      if (aRaw === "-") a = -1;
      else if (aRaw === "" || aRaw === "+" || aRaw === void 0) a = 1;
      else a = parseFloat(aRaw);
      const k = kRaw ? parseFloat(kRaw) : 0;
      if (!Number.isFinite(a) || !Number.isFinite(k)) return null;
      return clampParams({ a, h: 0, k });
    }
    return null;
  }

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      name: "Pine Ridge Pass",
      subtitle: "Drag Vertex (h, k) over the spire to supply the camp",
      initial: { a: -0.25, h: 5, k: 3.5 },
      spires: [
        { x: 6.5, width: 1.15, height: 4.4 }
      ],
      dropZone: {
        xCenter: 11.4,
        halfWidth: 1.3
      },
      hint: "Drag the gold Vertex knob higher (increase k) and right (increase h) to clear the spire!"
    },
    {
      id: 2,
      name: "Eagle's Needle",
      subtitle: "Raise vertex k & tighten stretch a over the tall spire",
      initial: { a: -0.2, h: 6, k: 5 },
      spires: [
        { x: 7, width: 0.95, height: 7 }
      ],
      dropZone: {
        xCenter: 11.6,
        halfWidth: 1.05
      },
      hint: "Pull the teal Stretch handle downward (more negative a) and lift k above 7.5."
    },
    {
      id: 3,
      name: "Twin Fang Canyon",
      subtitle: "Center your vertex between both jagged spires",
      initial: { a: -0.25, h: 5.5, k: 5.5 },
      spires: [
        { x: 4.8, width: 0.95, height: 4.6 },
        { x: 9.4, width: 0.95, height: 5 }
      ],
      dropZone: {
        xCenter: 12.4,
        halfWidth: 1
      },
      hint: "Place vertex h near 7.25 and raise k to 8 so the parabola clears both peaks."
    },
    {
      id: 4,
      name: "Precision Outpost",
      subtitle: "Exact x-intercept challenge: land squarely on x = 12",
      initial: { a: -0.25, h: 6, k: 6.5 },
      spires: [
        { x: 6.5, width: 1, height: 5.5 }
      ],
      dropZone: {
        xCenter: 12,
        halfWidth: 0.65,
        exactLabel: "x = 12"
      },
      hint: "Try typing y = -0.25(x - 7)\xB2 + 6.25 so the right x-intercept lands at 7 + \u221A25 = 12!"
    },
    {
      id: 5,
      name: "High Arch Gorge",
      subtitle: "Clear the rock spire AND pass beneath the cliff arch",
      initial: { a: -0.2, h: 6.5, k: 8.5 },
      spires: [
        { x: 5.6, width: 1, height: 5.4 }
      ],
      arches: [
        { x: 8.5, width: 1.4, bottomY: 8, topY: 10.6 }
      ],
      dropZone: {
        xCenter: 12.2,
        halfWidth: 0.95
      },
      hint: "Keep k between 6.5 and 7.2 so the crate arcs over the spire and under the cliff arch."
    },
    {
      id: 6,
      name: "Drifting River Camp",
      subtitle: "Time your launch for the moving valley supply camp!",
      initial: { a: -0.25, h: 6, k: 5 },
      spires: [
        { x: 6.2, width: 1.05, height: 5.4 }
      ],
      dropZone: {
        xCenter: 12,
        halfWidth: 1.1,
        driftAmp: 1.75,
        driftSpeed: 0.72
      },
      hint: "Aim your x-intercept near x = 12 and press LAUNCH just as the drifting camp approaches!"
    }
  ];

  // src/scenes/CanyonScene.ts
  var CanyonScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    screenMode = "title";
    levelIndex = 0;
    params = { ...LEVELS[0].initial };
    attempts = 1;
    score = 0;
    totalStars = 0;
    simTime = 0;
    campX = LEVELS[0].dropZone.xCenter;
    // Layout bounds for the math plane in screen pixels
    plotLeft = 40;
    plotRight = 1200;
    plotTop = 70;
    plotBottom = 560;
    unitX = 70;
    unitY = 48;
    // Display objects
    bgSky;
    bgPine;
    terrainGfx;
    gridGfx;
    gridLabels = [];
    archSprites = [];
    spireSprites = [];
    campSprite;
    campLabel;
    catapultLiftGfx;
    catapultSprite;
    engineerSprite;
    parabolaGfx;
    handleGfx;
    vertexLabel;
    stretchLabel;
    interceptLabel;
    crateSprite;
    fxGfx;
    deliveredCrates = [];
    // Interactive dragging state
    draggingHandle = null;
    lastDialSoundVal = "";
    // Active flight & particle effects
    activeCrate = null;
    particles = [];
    emberTimer = 0;
    catapultRecoil = 0;
    celebrateTimer = 0;
    pendingVictoryTimer = -1;
    pendingVictoryPayload = null;
    constructor() {
      super({ key: "CanyonScene" });
    }
    attachAudio(audio) {
      this.audio = audio;
    }
    preload() {
      this.load.image("alpine_sky", "assets/backgrounds/alpine_sky.png");
      this.load.image("pine_ridge", "assets/backgrounds/pine_ridge.png");
      this.load.image("catapult", "assets/sprites/catapult.png");
      this.load.image("engineer", "assets/sprites/engineer.png");
      this.load.image("crate", "assets/sprites/crate.png");
      this.load.image("rock_spire", "assets/sprites/rock_spire.png");
      this.load.image("camp", "assets/sprites/camp.png");
    }
    create() {
      this.draggingHandle = null;
      this.activeCrate = null;
      this.particles = [];
      this.celebrateTimer = 0;
      this.pendingVictoryTimer = -1;
      this.pendingVictoryPayload = null;
      this.gridLabels = [];
      this.spireSprites = [];
      this.archSprites = [];
      this.deliveredCrates = [];
      this.bgSky = this.add.image(0, 0, "alpine_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.bgPine = this.add.tileSprite(0, 0, 2048, 1024, "pine_ridge").setOrigin(0, 1).setDepth(1);
      this.bgPine.setAlpha(0.82);
      this.terrainGfx = this.add.graphics().setDepth(2);
      this.gridGfx = this.add.graphics().setDepth(3);
      this.campSprite = this.add.image(0, 0, "camp").setOrigin(0.5, 0.96).setDepth(6);
      this.campLabel = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#fff6d1",
        backgroundColor: "rgba(18, 30, 40, 0.85)",
        padding: { left: 6, right: 6, top: 2, bottom: 2 }
      }).setOrigin(0.5, 1).setDepth(14);
      this.catapultLiftGfx = this.add.graphics().setDepth(6);
      this.engineerSprite = this.add.image(0, 0, "engineer").setOrigin(0.5, 1).setDepth(7);
      this.catapultSprite = this.add.image(0, 0, "catapult").setOrigin(0.5, 0.96).setDepth(8);
      this.parabolaGfx = this.add.graphics().setDepth(9);
      this.handleGfx = this.add.graphics().setDepth(12);
      this.vertexLabel = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#fff7d4",
        backgroundColor: "rgba(30, 22, 15, 0.9)",
        padding: { left: 6, right: 6, top: 3, bottom: 3 }
      }).setOrigin(0.5, 1).setDepth(15);
      this.stretchLabel = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#d2fff8",
        backgroundColor: "rgba(15, 34, 38, 0.9)",
        padding: { left: 6, right: 6, top: 2, bottom: 2 }
      }).setOrigin(0, 0.5).setDepth(15);
      this.interceptLabel = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#ffe58f",
        backgroundColor: "rgba(20, 30, 40, 0.88)",
        padding: { left: 5, right: 5, top: 2, bottom: 2 }
      }).setOrigin(0.5, 0).setDepth(14);
      this.crateSprite = this.add.image(0, 0, "crate").setOrigin(0.5, 0.5).setDepth(11).setVisible(false);
      this.fxGfx = this.add.graphics().setDepth(16);
      this.input.on("pointerdown", this.onPointerDown, this);
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerup", this.onPointerUp, this);
      this.input.on("pointerupoutside", this.onPointerUp, this);
      this.scale.on("resize", this.onResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
        this.input.off("pointerdown", this.onPointerDown, this);
        this.input.off("pointermove", this.onPointerMove, this);
        this.input.off("pointerup", this.onPointerUp, this);
        this.input.off("pointerupoutside", this.onPointerUp, this);
      });
      this.loadLevel(this.levelIndex, false);
      this.layoutAll(this.scale.width, this.scale.height);
      this.emitState();
    }
    setScreenMode(mode) {
      this.screenMode = mode;
      this.emitState();
    }
    setInitialProgress(levelIndex, totalStars, score) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
      this.totalStars = totalStars;
      this.score = score;
      if (this.scene?.isActive?.()) {
        this.loadLevel(this.levelIndex, false);
      }
    }
    updateTotalStars(totalStars) {
      this.totalStars = totalStars;
      this.emitState();
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex];
    }
    loadLevel(index, showToast = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const level = this.getCurrentLevel();
      this.params = { ...level.initial };
      this.attempts = 1;
      this.activeCrate = null;
      this.celebrateTimer = 0;
      this.pendingVictoryTimer = -1;
      this.pendingVictoryPayload = null;
      this.simTime = 0;
      this.campX = level.dropZone.xCenter;
      if (this.crateSprite) {
        this.crateSprite.setVisible(false);
      }
      for (const c of this.deliveredCrates) c.destroy();
      this.deliveredCrates = [];
      this.rebuildObstacles();
      this.layoutAll(this.scale.width, this.scale.height);
      this.bus.emit("paramsChanged", { ...this.params }, "level");
      this.emitState();
      if (showToast && this.screenMode === "playing") {
        this.bus.emit("toast", level.hint, "info");
      }
    }
    resetLevelParams() {
      if (this.activeCrate) return;
      const level = this.getCurrentLevel();
      this.params = { ...level.initial };
      this.audio?.playUi();
      this.bus.emit("paramsChanged", { ...this.params }, "ui");
      this.redrawDynamic();
      this.emitState();
    }
    setParams(partial, source = "ui") {
      if (this.activeCrate) return;
      const next = clampParams({
        a: partial.a !== void 0 ? partial.a : this.params.a,
        h: partial.h !== void 0 ? partial.h : this.params.h,
        k: partial.k !== void 0 ? partial.k : this.params.k
      });
      const changed = next.a !== this.params.a || next.h !== this.params.h || next.k !== this.params.k;
      this.params = next;
      if (changed) {
        const key = `${next.a},${next.h},${next.k}`;
        if (key !== this.lastDialSoundVal) {
          this.lastDialSoundVal = key;
          this.audio?.playDial();
        }
        this.bus.emit("paramsChanged", { ...this.params }, source);
        this.redrawDynamic();
        this.emitState();
      }
    }
    launch() {
      if (this.screenMode !== "playing" || this.activeCrate || this.pendingVictoryTimer >= 0) return;
      const { a, h, k } = this.params;
      const launchPos = this.getCatapultMathPos();
      this.activeCrate = {
        x: launchPos.x,
        y: Math.max(0.05, launchPos.y),
        speedX: 7.4,
        // math units per second horizontally
        elapsed: 0,
        trailTimer: 0
      };
      this.catapultRecoil = 1;
      if (this.crateSprite) {
        this.crateSprite.setVisible(true);
        const sp = this.mathToScreen(this.activeCrate.x, this.activeCrate.y);
        this.crateSprite.setPosition(sp.x, sp.y);
      }
      this.audio?.playLaunch();
      if (a >= 0) {
        this.bus.emit("toast", "Arc is inverted (a \u2265 0)! Set a < 0 to curve downward to the camp.", "warn");
      } else if (k <= 0.1) {
        this.bus.emit("toast", "Vertex k is too low! Raise k above the rock spires.", "warn");
      }
      this.emitState();
    }
    getSnapshot() {
      const level = this.getCurrentLevel();
      const intercepts = getXIntercepts(this.params.a, this.params.h, this.params.k);
      const catapultPos = this.getCatapultMathPos();
      return {
        screen: this.screenMode,
        levelIndex: this.levelIndex,
        levelId: level.id,
        levelName: level.name,
        score: this.score,
        lives: 3,
        attempts: this.attempts,
        totalStars: this.totalStars,
        parabola: { ...this.params },
        xIntercepts: intercepts,
        launching: Boolean(this.activeCrate),
        campX: cleanNum(this.campX, 2),
        player: {
          x: cleanNum(this.activeCrate ? this.activeCrate.x : catapultPos.x, 2),
          y: cleanNum(this.activeCrate ? this.activeCrate.y : catapultPos.y, 2)
        }
      };
    }
    emitState() {
      this.bus.emit("stateChanged", this.getSnapshot());
    }
    stepSimulation(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.05);
      this.simTime += clampedDt;
      const level = this.getCurrentLevel();
      if (level.dropZone.driftAmp && level.dropZone.driftSpeed) {
        this.campX = level.dropZone.xCenter + Math.sin(this.simTime * level.dropZone.driftSpeed) * level.dropZone.driftAmp;
        this.positionCamp();
      }
      this.emberTimer += clampedDt;
      const emberInterval = this.celebrateTimer > 0 ? 0.03 : 0.14;
      if (this.emberTimer >= emberInterval) {
        this.emberTimer = 0;
        const fireScreen = this.mathToScreen(this.campX + 0.35, 0.25);
        this.particles.push({
          x: fireScreen.x + (Math.random() - 0.5) * 14,
          y: fireScreen.y,
          vx: (Math.random() - 0.5) * 26,
          vy: -(38 + Math.random() * (this.celebrateTimer > 0 ? 95 : 42)),
          life: 0,
          maxLife: 0.65 + Math.random() * 0.55,
          size: this.celebrateTimer > 0 ? 3.5 + Math.random() * 2.5 : 2 + Math.random() * 2,
          color: Math.random() > 0.4 ? 16757560 : 16735787,
          gravity: -12
        });
      }
      if (this.catapultRecoil > 0) {
        this.catapultRecoil = Math.max(0, this.catapultRecoil - clampedDt * 3.8);
        this.positionCatapult();
      }
      if (this.celebrateTimer > 0) {
        this.celebrateTimer = Math.max(0, this.celebrateTimer - clampedDt);
      }
      if (this.pendingVictoryTimer >= 0) {
        this.pendingVictoryTimer -= clampedDt;
        if (this.pendingVictoryTimer < 0 && this.pendingVictoryPayload) {
          const payload = this.pendingVictoryPayload;
          this.pendingVictoryPayload = null;
          this.screenMode = "victory";
          this.bus.emit("levelCleared", payload);
          this.emitState();
        }
      }
      if (this.activeCrate) {
        this.updateActiveCrate(clampedDt);
      }
      this.updateParticles(clampedDt);
      if (level.dropZone.driftAmp) {
        this.redrawDynamic();
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    updateActiveCrate(dt) {
      const crate = this.activeCrate;
      if (!crate) return;
      const { a, h, k } = this.params;
      const prevX = crate.x;
      const nextX = prevX + crate.speedX * dt;
      const subSteps = 6;
      for (let s = 1; s <= subSteps; s++) {
        const sx = prevX + (nextX - prevX) * s / subSteps;
        const sy = evalParabola(a, h, k, sx);
        if (this.checkObstacleHit(sx, sy)) {
          const hitScreen = this.mathToScreen(sx, sy);
          this.spawnDustBurst(hitScreen.x, hitScreen.y, 24);
          this.cameras.main.shake(180, 6e-3);
          this.audio?.playCrash();
          this.activeCrate = null;
          this.crateSprite.setVisible(false);
          this.attempts += 1;
          this.bus.emit(
            "toast",
            `Crate struck rock at (${cleanNum(sx, 1)}, ${cleanNum(sy, 1)})! Adjust h, k, or a and retry.`,
            "warn"
          );
          this.emitState();
          return;
        }
        if (crate.elapsed > 0.08 && sy <= 0) {
          this.handleGroundLanding(sx);
          return;
        }
        if (sx > WORLD_X_MAX + 0.8 || sy > WORLD_Y_MAX + 2.2) {
          this.activeCrate = null;
          this.crateSprite.setVisible(false);
          this.attempts += 1;
          this.bus.emit(
            "toast",
            a >= 0 ? "Crate sailed into the sky! Make a negative (a < 0) to arc downward." : "Crate overshot the valley! Tighten stretch a or shift h left.",
            "warn"
          );
          this.emitState();
          return;
        }
      }
      crate.x = nextX;
      crate.y = evalParabola(a, h, k, nextX);
      crate.elapsed += dt;
      const pos = this.mathToScreen(crate.x, crate.y);
      this.crateSprite.setPosition(pos.x, pos.y);
      const slope = evalParabolaSlope(a, h, crate.x);
      const tangentAngle = Math.atan2(-slope * this.unitY, this.unitX);
      this.crateSprite.setRotation(tangentAngle * 0.45 + crate.elapsed * 2.2);
      crate.trailTimer += dt;
      if (crate.trailTimer >= 0.025) {
        crate.trailTimer = 0;
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20,
          life: 0,
          maxLife: 0.35,
          size: 3,
          color: 16770180,
          gravity: 25
        });
      }
    }
    checkObstacleHit(x, y) {
      const level = this.getCurrentLevel();
      const crateRadiusX = 0.24;
      const crateRadiusY = 0.24;
      for (const spire of level.spires) {
        if (y < spire.height + crateRadiusY && y > -0.2) {
          const heightRatio = Math.max(0, Math.min(1, y / spire.height));
          const halfW = spire.width * 0.5 * (1 - 0.42 * heightRatio) + crateRadiusX;
          if (Math.abs(x - spire.x) <= halfW) {
            return true;
          }
        }
      }
      if (level.arches) {
        for (const arch of level.arches) {
          if (Math.abs(x - arch.x) <= arch.width * 0.5 + crateRadiusX && y >= arch.bottomY - crateRadiusY && y <= arch.topY + crateRadiusY) {
            return true;
          }
        }
      }
      return false;
    }
    handleGroundLanding(landX) {
      const level = this.getCurrentLevel();
      const dist = Math.abs(landX - this.campX);
      const screenLand = this.mathToScreen(landX, 0);
      this.activeCrate = null;
      this.crateSprite.setVisible(false);
      if (dist <= level.dropZone.halfWidth) {
        const stars = this.attempts === 1 ? 3 : this.attempts === 2 ? 2 : 1;
        const scoreGain = stars * 100;
        this.score += scoreGain;
        this.celebrateTimer = 2.4;
        const crateSize = Math.max(24, this.unitX * 0.48);
        const settled = this.add.image(screenLand.x, screenLand.y - crateSize * 0.42, "crate").setDisplaySize(crateSize, crateSize).setDepth(10);
        this.deliveredCrates.push(settled);
        this.spawnCelebrationConfetti(screenLand.x, screenLand.y - 24);
        this.audio?.playCelebrate();
        const msg = dist <= 0.35 ? `BULLSEYE at x = ${cleanNum(landX, 2)}! Camp celebrates!` : `Supply Delivered at x = ${cleanNum(landX, 2)}!`;
        this.bus.emit("toast", msg, "good");
        this.pendingVictoryTimer = 1.05;
        this.pendingVictoryPayload = {
          level,
          stars,
          attempts: this.attempts,
          scoreGain,
          params: { ...this.params },
          landX: cleanNum(landX, 2)
        };
        this.emitState();
      } else {
        this.spawnDustBurst(screenLand.x, screenLand.y, 16);
        this.audio?.playCrash();
        this.attempts += 1;
        const dir = landX < this.campX ? "short" : "past";
        this.bus.emit(
          "toast",
          `Landed ${dir} at x = ${cleanNum(landX, 2)} (Camp is at x = ${cleanNum(this.campX, 1)}). Tune your x-intercept!`,
          "warn"
        );
        this.emitState();
      }
    }
    spawnDustBurst(x, y, count) {
      const colors = [14076080, 10135986, 13079118, 15260094];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          size: 3 + Math.random() * 4.5,
          color: colors[i % colors.length],
          gravity: 260
        });
      }
    }
    spawnCelebrationConfetti(x, y) {
      const colors = [16764736, 3721652, 15754563, 16777215, 7132415, 16745920];
      for (let i = 0; i < 46; i++) {
        const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const spd = 120 + Math.random() * 240;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 32,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.9,
          size: 5 + Math.random() * 4,
          color: colors[i % colors.length],
          gravity: 220,
          isConfetti: true,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10
        });
      }
    }
    updateParticles(dt) {
      this.fxGfx.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        if (p.isConfetti) {
          p.rot = (p.rot ?? 0) + (p.vrot ?? 0) * dt;
          const w = p.size;
          const h = p.size * (0.45 + 0.4 * Math.abs(Math.cos(p.rot)));
          this.fxGfx.fillRect(p.x - w / 2, p.y - h / 2, w, h);
        } else {
          this.fxGfx.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
        }
      }
    }
    // ---- Coordinate Conversion ----
    mathToScreen(mx, my) {
      return {
        x: this.plotLeft + (mx - WORLD_X_MIN) * this.unitX,
        y: this.plotBottom - my * this.unitY
      };
    }
    screenToMath(sx, sy) {
      return {
        x: WORLD_X_MIN + (sx - this.plotLeft) / this.unitX,
        y: (this.plotBottom - sy) / this.unitY
      };
    }
    getStretchHandleMathPos() {
      const { a, h, k } = this.params;
      const dx = h + 2 <= 15.2 ? 2 : -2;
      const sx = h + dx;
      const sy = evalParabola(a, h, k, sx);
      return { x: sx, y: sy, dx };
    }
    /**
     * Computes where the catapult sits on the left launch rail (or brass scissor lift)
     * so the launched crate starts directly on the parabola y = a(x - h)^2 + k.
     */
    getCatapultMathPos() {
      const { a, h, k } = this.params;
      if (a < 0 && k > 0) {
        const intercepts = getXIntercepts(a, h, k);
        if (intercepts) {
          const xLeft = intercepts[0];
          if (xLeft >= 0.45 && xLeft <= Math.min(5.2, h - 0.5)) {
            return { x: xLeft, y: 0, elevated: false };
          }
        }
      }
      const yAtStart = evalParabola(a, h, k, 0.7);
      const clampedY = Math.max(0, Math.min(8.8, yAtStart));
      return { x: 0.7, y: clampedY, elevated: clampedY > 0.15 };
    }
    // ---- Pointer Dragging for Vertex & Stretch Handles ----
    onPointerDown(pointer) {
      if (this.screenMode !== "playing" || this.activeCrate || this.pendingVictoryTimer >= 0) return;
      const vScreen = this.mathToScreen(this.params.h, this.params.k);
      const sMath = this.getStretchHandleMathPos();
      const sScreen = this.mathToScreen(sMath.x, Math.max(WORLD_Y_MIN + 0.4, Math.min(WORLD_Y_MAX - 0.2, sMath.y)));
      const distV = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, vScreen.x, vScreen.y);
      const distS = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, sScreen.x, sScreen.y);
      const hitRadius = 38;
      if (distV <= hitRadius && distV <= distS) {
        this.draggingHandle = "vertex";
        this.audio?.unlockAndStartBgm();
        this.redrawDynamic();
      } else if (distS <= hitRadius) {
        this.draggingHandle = "stretch";
        this.audio?.unlockAndStartBgm();
        this.redrawDynamic();
      }
    }
    onPointerMove(pointer) {
      if (!this.draggingHandle || !pointer.isDown) return;
      const m = this.screenToMath(pointer.x, pointer.y);
      if (this.draggingHandle === "vertex") {
        const newH = roundTo(m.x, 0.25);
        const newK = roundTo(m.y, 0.25);
        this.setParams({ h: newH, k: newK }, "drag");
      } else if (this.draggingHandle === "stretch") {
        const rawA = (m.y - this.params.k) / 4;
        const newA = roundTo(rawA, 0.05);
        this.setParams({ a: newA }, "drag");
      }
    }
    onPointerUp() {
      if (this.draggingHandle) {
        this.draggingHandle = null;
        this.redrawDynamic();
      }
    }
    // ---- Layout & Rendering ----
    onResize(gameSize) {
      this.layoutAll(gameSize.width, gameSize.height);
    }
    rebuildObstacles() {
      for (const s of this.spireSprites) s.destroy();
      for (const a of this.archSprites) a.destroy();
      this.spireSprites = [];
      this.archSprites = [];
      const level = this.getCurrentLevel();
      for (const _spire of level.spires) {
        const spr = this.add.image(0, 0, "rock_spire").setOrigin(0.5, 0.99).setDepth(5);
        this.spireSprites.push(spr);
      }
      if (level.arches) {
        for (const _arch of level.arches) {
          const spr = this.add.image(0, 0, "rock_spire").setOrigin(0.5, 0.99).setFlipY(true).setDepth(5);
          this.archSprites.push(spr);
        }
      }
    }
    layoutAll(width, height) {
      if (!this.bgSky) return;
      const skyScale = Math.max(width / 2048, height / 1024);
      this.bgSky.setPosition(width * 0.5, height * 0.5).setScale(skyScale);
      const isShort = height < 460;
      const isNarrow = width < 900;
      const topMargin = isShort ? 50 : 66;
      const bottomMargin = isShort ? 78 : isNarrow ? 128 : 96;
      const sideMargin = isNarrow ? 24 : 44;
      this.plotLeft = sideMargin;
      this.plotRight = Math.max(this.plotLeft + 240, width - sideMargin);
      this.plotTop = topMargin;
      const availH = Math.max(180, height - topMargin - bottomMargin);
      const groundFrac = 0.88;
      this.plotBottom = topMargin + availH * groundFrac;
      this.unitX = (this.plotRight - this.plotLeft) / (WORLD_X_MAX - WORLD_X_MIN);
      this.unitY = (this.plotBottom - this.plotTop) / (WORLD_Y_MAX - 0);
      const pineH = Math.min(height * 0.34, 230);
      const pineScale = pineH / 1024;
      this.bgPine.setPosition(0, this.plotBottom + 24).setSize(width / pineScale, 1024).setScale(pineScale);
      this.drawTerrain(width, height);
      this.drawGrid();
      const level = this.getCurrentLevel();
      level.spires.forEach((spire, i) => {
        const spr = this.spireSprites[i];
        if (!spr) return;
        const base = this.mathToScreen(spire.x, 0);
        const scaleX = spire.width * this.unitX / 195;
        const scaleY = spire.height * this.unitY / 380;
        spr.setPosition(base.x, base.y + 4).setScale(scaleX, scaleY);
      });
      if (level.arches) {
        level.arches.forEach((arch, i) => {
          const spr = this.archSprites[i];
          if (!spr) return;
          const topScreen = this.mathToScreen(arch.x, arch.topY);
          const hUnits = arch.topY - arch.bottomY;
          const scaleX = arch.width * this.unitX / 195;
          const scaleY = hUnits * this.unitY / 380;
          spr.setPosition(topScreen.x, topScreen.y - 4).setScale(scaleX, scaleY);
        });
      }
      this.positionCamp();
      this.positionCatapult();
      const crateSize = Math.max(24, Math.min(44, this.unitX * 0.54));
      this.crateSprite.setDisplaySize(crateSize, crateSize);
      this.redrawDynamic();
    }
    drawTerrain(width, height) {
      this.terrainGfx.clear();
      const y0 = this.plotBottom;
      this.terrainGfx.fillStyle(1781048, 1);
      this.terrainGfx.fillRect(0, y0, width, height - y0);
      this.terrainGfx.fillStyle(2902851, 1);
      this.terrainGfx.fillRect(0, y0, width, 16);
      this.terrainGfx.fillStyle(5209431, 1);
      this.terrainGfx.fillRect(0, y0 - 2, width, 6);
      const railStart = this.mathToScreen(0.2, 0);
      const railEnd = this.mathToScreen(5.4, 0);
      this.terrainGfx.fillStyle(5388067, 1);
      this.terrainGfx.fillRect(railStart.x, y0 - 4, railEnd.x - railStart.x, 8);
      this.terrainGfx.fillStyle(14198341, 0.9);
      this.terrainGfx.fillRect(railStart.x, y0 - 4, railEnd.x - railStart.x, 2.5);
    }
    drawGrid() {
      this.gridGfx.clear();
      for (const lbl of this.gridLabels) lbl.destroy();
      this.gridLabels = [];
      for (let x = 0; x <= WORLD_X_MAX; x++) {
        const pTop = this.mathToScreen(x, 10);
        const pBot = this.mathToScreen(x, 0);
        const isMajor = x % 2 === 0;
        this.gridGfx.lineStyle(isMajor ? 1.2 : 0.8, 16777215, isMajor ? 0.22 : 0.1);
        this.gridGfx.lineBetween(pTop.x, pTop.y, pBot.x, pBot.y);
        if (isMajor) {
          const t = this.add.text(pBot.x, pBot.y + 7, String(x), {
            fontFamily: "SpaceMono, monospace",
            fontSize: "12px",
            color: "#d8e9f2",
            stroke: "#101d26",
            strokeThickness: 3
          }).setOrigin(0.5, 0).setDepth(4);
          this.gridLabels.push(t);
        }
      }
      for (let y = 0; y <= 10; y++) {
        const pL = this.mathToScreen(0, y);
        const pR = this.mathToScreen(WORLD_X_MAX, y);
        const isAxis = y === 0;
        const isMajor = y % 2 === 0;
        this.gridGfx.lineStyle(
          isAxis ? 2.2 : isMajor ? 1.2 : 0.8,
          isAxis ? 16176506 : 16777215,
          isAxis ? 0.72 : isMajor ? 0.22 : 0.1
        );
        this.gridGfx.lineBetween(pL.x, pL.y, pR.x, pR.y);
        if (y > 0 && isMajor) {
          const t = this.add.text(pL.x - 8, pL.y, String(y), {
            fontFamily: "SpaceMono, monospace",
            fontSize: "12px",
            color: "#d8e9f2",
            stroke: "#101d26",
            strokeThickness: 3
          }).setOrigin(1, 0.5).setDepth(4);
          this.gridLabels.push(t);
        }
      }
      const yAxisTop = this.mathToScreen(0, 10.2);
      const yAxisBot = this.mathToScreen(0, 0);
      this.gridGfx.lineStyle(2.2, 16176506, 0.72);
      this.gridGfx.lineBetween(yAxisTop.x, yAxisTop.y, yAxisBot.x, yAxisBot.y);
    }
    positionCamp() {
      if (!this.campSprite) return;
      const level = this.getCurrentLevel();
      const pos = this.mathToScreen(this.campX, 0);
      const targetW = Math.max(76, level.dropZone.halfWidth * 2 * this.unitX * 0.92);
      const scale = Math.min(0.45, targetW / 338);
      this.campSprite.setPosition(pos.x, pos.y + 4).setScale(scale);
      const badgeText = level.dropZone.exactLabel ? `TARGET ${level.dropZone.exactLabel}` : level.dropZone.driftAmp ? `DRIFTING CAMP x=${cleanNum(this.campX, 1)}` : `CAMP x=${cleanNum(this.campX, 1)}`;
      this.campLabel.setText(badgeText).setPosition(pos.x, pos.y - 224 * scale - 6);
    }
    positionCatapult() {
      if (!this.catapultSprite) return;
      const posMath = this.getCatapultMathPos();
      const pos = this.mathToScreen(posMath.x, posMath.y);
      const ground = this.mathToScreen(posMath.x, 0);
      const scale = Math.max(0.16, Math.min(0.32, this.unitX * 1.45 / 280));
      this.catapultLiftGfx.clear();
      if (posMath.elevated) {
        const topY = pos.y + 2;
        const botY = ground.y;
        const colW = 24;
        this.catapultLiftGfx.lineStyle(3, 13736759, 0.95);
        this.catapultLiftGfx.strokeRect(pos.x - colW / 2, topY, colW, botY - topY);
        const rungs = Math.max(2, Math.floor((botY - topY) / 22));
        for (let i = 0; i < rungs; i++) {
          const yA = topY + (botY - topY) * i / rungs;
          const yB = topY + (botY - topY) * (i + 1) / rungs;
          this.catapultLiftGfx.lineBetween(pos.x - colW / 2, yA, pos.x + colW / 2, yB);
          this.catapultLiftGfx.lineBetween(pos.x + colW / 2, yA, pos.x - colW / 2, yB);
        }
        this.catapultLiftGfx.fillStyle(5190945, 1);
        this.catapultLiftGfx.fillRect(pos.x - 36, topY - 4, 72, 8);
      }
      const recoilShift = this.catapultRecoil * 6;
      const recoilTilt = -this.catapultRecoil * 0.14;
      this.catapultSprite.setPosition(pos.x - recoilShift, pos.y + 4).setScale(scale).setRotation(recoilTilt);
      const engScale = Math.max(0.15, Math.min(0.28, this.unitY * 1.45 / 233));
      const engX = Math.max(this.plotLeft + 18, pos.x - 140 * scale - 18);
      this.engineerSprite.setPosition(engX, ground.y + 2).setScale(engScale);
    }
    redrawDynamic() {
      if (!this.parabolaGfx || !this.handleGfx) return;
      this.parabolaGfx.clear();
      this.handleGfx.clear();
      const { a, h, k } = this.params;
      const level = this.getCurrentLevel();
      const isDownward = a < 0;
      this.positionCatapult();
      const dzLeft = this.mathToScreen(this.campX - level.dropZone.halfWidth, 0);
      const dzRight = this.mathToScreen(this.campX + level.dropZone.halfWidth, 0);
      this.parabolaGfx.fillStyle(3721652, 0.28);
      this.parabolaGfx.fillRoundedRect(dzLeft.x, this.plotBottom - 8, dzRight.x - dzLeft.x, 12, 4);
      this.parabolaGfx.lineStyle(2.5, 6485471, 0.95);
      this.parabolaGfx.strokeRoundedRect(dzLeft.x, this.plotBottom - 8, dzRight.x - dzLeft.x, 12, 4);
      const dzMid = this.mathToScreen(this.campX, 0);
      this.parabolaGfx.lineStyle(2, 16764736, 1);
      this.parabolaGfx.lineBetween(dzMid.x, this.plotBottom - 14, dzMid.x, this.plotBottom + 6);
      const curveColor = isDownward ? 16769126 : 16742484;
      const stepX = 0.08;
      let dashDist = 0;
      let prevScreen = null;
      for (let x = WORLD_X_MIN; x <= WORLD_X_MAX; x += stepX) {
        const y = evalParabola(a, h, k, x);
        const inBounds = y >= WORLD_Y_MIN && y <= WORLD_Y_MAX + 0.5;
        if (!inBounds) {
          prevScreen = null;
          continue;
        }
        const cur = this.mathToScreen(x, y);
        if (prevScreen) {
          const segLen = import_phaser.default.Math.Distance.Between(prevScreen.x, prevScreen.y, cur.x, cur.y);
          const drawOn = Math.floor(dashDist / 12) % 2 === 0;
          if (drawOn) {
            this.parabolaGfx.lineStyle(5.5, 1055780, 0.55);
            this.parabolaGfx.lineBetween(prevScreen.x, prevScreen.y, cur.x, cur.y);
            this.parabolaGfx.lineStyle(3, curveColor, 0.96);
            this.parabolaGfx.lineBetween(prevScreen.x, prevScreen.y, cur.x, cur.y);
          }
          dashDist += segLen;
        }
        prevScreen = cur;
      }
      const intercepts = getXIntercepts(a, h, k);
      if (intercepts && isDownward) {
        const [x1, x2] = intercepts;
        const drawDiamond = (mx, fill) => {
          if (mx < WORLD_X_MIN || mx > WORLD_X_MAX) return;
          const p = this.mathToScreen(mx, 0);
          this.handleGfx.fillStyle(fill, 1);
          this.handleGfx.lineStyle(2, 1253418, 1);
          this.handleGfx.beginPath();
          this.handleGfx.moveTo(p.x, p.y - 8);
          this.handleGfx.lineTo(p.x + 8, p.y);
          this.handleGfx.lineTo(p.x, p.y + 8);
          this.handleGfx.lineTo(p.x - 8, p.y);
          this.handleGfx.closePath();
          this.handleGfx.fillPath();
          this.handleGfx.strokePath();
        };
        drawDiamond(x1, 16176506);
        const inCamp = Math.abs(x2 - this.campX) <= level.dropZone.halfWidth;
        drawDiamond(x2, inCamp ? 3732168 : 16764736);
        if (x2 >= WORLD_X_MIN && x2 <= WORLD_X_MAX) {
          const p2 = this.mathToScreen(x2, 0);
          this.interceptLabel.setVisible(true).setText(`x\u2082=${formatNum(x2)}`).setColor(inCamp ? "#78ffe4" : "#ffe58f").setPosition(
            Math.max(this.plotLeft + 36, Math.min(this.plotRight - 36, p2.x)),
            p2.y + 22
          );
        } else {
          this.interceptLabel.setVisible(false);
        }
      } else {
        this.interceptLabel.setVisible(false);
      }
      const vScreen = this.mathToScreen(h, k);
      const sMath = this.getStretchHandleMathPos();
      const clampedSY = Math.max(WORLD_Y_MIN + 0.4, Math.min(WORLD_Y_MAX - 0.2, sMath.y));
      const sScreen = this.mathToScreen(sMath.x, clampedSY);
      this.handleGfx.lineStyle(1.8, 3721652, 0.65);
      this.handleGfx.lineBetween(vScreen.x, vScreen.y, sScreen.x, vScreen.y);
      this.handleGfx.lineBetween(sScreen.x, vScreen.y, sScreen.x, sScreen.y);
      this.handleGfx.lineStyle(1.2, 16176506, 0.35);
      this.handleGfx.lineBetween(vScreen.x, vScreen.y, vScreen.x, this.plotBottom);
      const vRad = this.draggingHandle === "vertex" ? 15 : 12.5;
      this.handleGfx.fillStyle(1450540, 0.9);
      this.handleGfx.fillCircle(vScreen.x, vScreen.y, vRad + 3);
      this.handleGfx.fillStyle(16176506, 1);
      this.handleGfx.fillCircle(vScreen.x, vScreen.y, vRad);
      this.handleGfx.lineStyle(2.5, 7227152, 1);
      this.handleGfx.strokeCircle(vScreen.x, vScreen.y, vRad);
      this.handleGfx.fillStyle(2956813, 1);
      this.handleGfx.fillCircle(vScreen.x, vScreen.y, 4);
      this.vertexLabel.setText(`V(${formatNum(h)}, ${formatNum(k)})`).setPosition(
        Math.max(this.plotLeft + 54, Math.min(this.plotRight - 54, vScreen.x)),
        Math.max(this.plotTop + 26, vScreen.y - 18)
      );
      const sRad = this.draggingHandle === "stretch" ? 13.5 : 11;
      const sColor = isDownward ? 3721652 : 16742484;
      this.handleGfx.fillStyle(1188395, 0.9);
      this.handleGfx.fillCircle(sScreen.x, sScreen.y, sRad + 3);
      this.handleGfx.fillStyle(sColor, 1);
      this.handleGfx.fillCircle(sScreen.x, sScreen.y, sRad);
      this.handleGfx.lineStyle(2.5, 932664, 1);
      this.handleGfx.strokeCircle(sScreen.x, sScreen.y, sRad);
      this.handleGfx.fillStyle(16777215, 0.95);
      this.handleGfx.fillCircle(sScreen.x, sScreen.y, 3.5);
      const labelOnRight = sScreen.x < this.plotRight - 96;
      this.stretchLabel.setOrigin(labelOnRight ? 0 : 1, 0.5).setText(`a=${formatNum(a)}`).setPosition(sScreen.x + (labelOnRight ? 18 : -18), sScreen.y);
    }
  };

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
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "vertex_valley_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/alpine_bgm.mp3",
        dial: "assets/audio/dial_click.wav",
        launch: "assets/audio/launch_twang.wav",
        whoosh: "assets/audio/crate_whoosh.wav",
        crash: "assets/audio/rock_crash.wav",
        celebrate: "assets/audio/camp_celebrate.wav",
        ui: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    playDial() {
      this.manager.playSfx("dial", { volume: 0.55, jitter: 0.08, minGapMs: 35 });
    }
    playLaunch() {
      this.manager.playSfx("launch", { volume: 0.85, jitter: 0.04 });
      setTimeout(() => {
        this.manager.playSfx("whoosh", { volume: 0.55, jitter: 0.06 });
      }, 110);
    }
    playCrash() {
      this.manager.playSfx("crash", { volume: 0.85, jitter: 0.05 });
    }
    playCelebrate() {
      this.manager.playSfx("celebrate", { volume: 0.9 });
    }
    playUi() {
      this.manager.playSfx("ui", { volume: 0.6 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/storage.ts
  var SAVE_KEY = "vertex_valley_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevelIndex: 0,
    starsByLevel: {},
    highScore: 0
  };
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, starsByLevel: {} };
    }
    const idx = Number.isFinite(raw.currentLevelIndex) ? Math.max(0, Math.min(LEVELS.length - 1, Math.floor(raw.currentLevelIndex))) : 0;
    const starsByLevel = {};
    if (raw.starsByLevel && typeof raw.starsByLevel === "object") {
      for (const [k, v] of Object.entries(raw.starsByLevel)) {
        const id = Number(k);
        const stars = Number(v);
        if (Number.isFinite(id) && Number.isFinite(stars)) {
          starsByLevel[id] = Math.max(0, Math.min(3, Math.floor(stars)));
        }
      }
    }
    const highScore = Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0;
    return {
      schemaVersion: 1,
      currentLevelIndex: idx,
      starsByLevel,
      highScore
    };
  }
  async function saveProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function getTotalStars(data) {
    return Object.values(data.starsByLevel).reduce((sum, s) => sum + s, 0);
  }

  // src/ui.ts
  var UIController = class {
    scene;
    audio;
    saveData;
    topHud = document.getElementById("top-hud");
    controlDeck = document.getElementById("control-deck");
    titleOverlay = document.getElementById("title-overlay");
    levelsModal = document.getElementById("levels-modal");
    victoryModal = document.getElementById("victory-modal");
    statusToast = document.getElementById("status-toast");
    hudLevelTitle = document.getElementById("hud-level-title");
    hudLevelGoal = document.getElementById("hud-level-goal");
    hudAttempts = document.getElementById("hud-attempts");
    hudTotalStars = document.getElementById("hud-total-stars");
    eqArcTag = document.getElementById("eq-arc-tag");
    equationInput = document.getElementById("equation-input");
    valA = document.getElementById("val-a");
    valH = document.getElementById("val-h");
    valK = document.getElementById("val-k");
    needleA = document.getElementById("needle-a");
    needleH = document.getElementById("needle-h");
    needleK = document.getElementById("needle-k");
    btnStart = document.getElementById("btn-start");
    btnLaunch = document.getElementById("btn-launch");
    btnReset = document.getElementById("btn-reset");
    btnLevels = document.getElementById("btn-levels");
    btnCloseLevels = document.getElementById("btn-close-levels");
    btnMute = document.getElementById("btn-mute");
    btnReplay = document.getElementById("btn-replay-level");
    btnNext = document.getElementById("btn-next-level");
    levelGrid = document.getElementById("level-grid");
    victoryTitle = document.getElementById("victory-title");
    victoryStars = document.getElementById("victory-stars");
    victoryEq = document.getElementById("victory-eq");
    victorySummary = document.getElementById("victory-summary");
    titleControlsHint = document.getElementById("title-controls-hint");
    toastTimer = null;
    constructor(scene, audio, saveData) {
      this.scene = scene;
      this.audio = audio;
      this.saveData = saveData;
      this.adaptTouchCopy();
      this.bindDOM();
      this.bindSceneEvents();
      this.updateMuteIcon();
      this.renderLevelGrid();
    }
    adaptTouchCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.titleControlsHint.textContent = "Drag the gold & teal handles \u2022 Tap dials or equation \u2022 Tap LAUNCH";
      }
    }
    bindDOM() {
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        this.startGame();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.startGame();
        }
      });
      this.btnLaunch.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.launch();
      });
      this.btnReset.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.resetLevelParams();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      this.btnLevels.addEventListener("click", () => {
        this.audio.playUi();
        this.renderLevelGrid();
        this.levelsModal.classList.remove("hidden");
      });
      this.btnCloseLevels.addEventListener("click", () => {
        this.audio.playUi();
        this.levelsModal.classList.add("hidden");
      });
      this.levelsModal.addEventListener("click", (e) => {
        if (e.target === this.levelsModal) {
          this.levelsModal.classList.add("hidden");
        }
      });
      this.btnReplay.addEventListener("click", () => {
        this.audio.playUi();
        this.victoryModal.classList.add("hidden");
        this.scene.setScreenMode("playing");
        this.scene.loadLevel(this.scene.getSnapshot().levelIndex, true);
      });
      this.btnNext.addEventListener("click", () => {
        this.audio.playUi();
        this.victoryModal.classList.add("hidden");
        const nextIdx = (this.scene.getSnapshot().levelIndex + 1) % LEVELS.length;
        this.scene.setScreenMode("playing");
        this.scene.loadLevel(nextIdx, true);
        this.saveData.currentLevelIndex = nextIdx;
        void saveProgress(this.saveData);
      });
      document.querySelectorAll(".step-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const param = btn.dataset.param;
          const delta = parseFloat(btn.dataset.delta || "0");
          const cur = this.scene.getSnapshot().parabola;
          this.scene.setParams({ [param]: cur[param] + delta }, "ui");
        });
      });
      const commitEquation = () => {
        const parsed = parseEquation(this.equationInput.value);
        if (parsed) {
          this.equationInput.classList.remove("invalid");
          this.scene.setParams(parsed, "ui");
        } else {
          this.equationInput.classList.add("invalid");
          this.showToast("Use vertex form: y = a(x - h)\xB2 + k (e.g. y = -0.25(x - 6)^2 + 6)", "warn");
        }
      };
      this.equationInput.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          commitEquation();
          this.equationInput.blur();
        }
      });
      this.equationInput.addEventListener("blur", () => {
        commitEquation();
      });
      window.addEventListener("keydown", (e) => {
        if (document.activeElement === this.equationInput) return;
        const snap = this.scene.getSnapshot();
        if (snap.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (snap.screen !== "playing") return;
        if (!this.levelsModal.classList.contains("hidden")) {
          if (e.code === "Escape") this.levelsModal.classList.add("hidden");
          return;
        }
        if (e.code === "Space") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.scene.launch();
        } else if (e.code === "KeyR") {
          this.scene.resetLevelParams();
        } else if (e.code === "ArrowRight") {
          e.preventDefault();
          this.scene.setParams({ h: snap.parabola.h + 0.25 }, "ui");
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          this.scene.setParams({ h: snap.parabola.h - 0.25 }, "ui");
        } else if (e.code === "ArrowUp") {
          e.preventDefault();
          this.scene.setParams({ k: snap.parabola.k + 0.25 }, "ui");
        } else if (e.code === "ArrowDown") {
          e.preventDefault();
          this.scene.setParams({ k: snap.parabola.k - 0.25 }, "ui");
        }
      });
    }
    bindSceneEvents() {
      this.scene.bus.on("paramsChanged", (params) => {
        this.syncParamControls(params);
      });
      this.scene.bus.on("stateChanged", (snap) => {
        this.syncHud(snap);
      });
      this.scene.bus.on("toast", (msg, tone) => {
        this.showToast(msg, tone);
      });
      this.scene.bus.on("levelCleared", ({ level, stars, attempts, scoreGain, params, landX }) => {
        const prevStars = this.saveData.starsByLevel[level.id] || 0;
        if (stars > prevStars) {
          this.saveData.starsByLevel[level.id] = stars;
        }
        this.saveData.highScore = Math.max(this.saveData.highScore, this.scene.getSnapshot().score);
        const total = getTotalStars(this.saveData);
        this.scene.updateTotalStars(total);
        void saveProgress(this.saveData);
        this.victoryTitle.textContent = level.id === LEVELS.length ? "All Valleys Supplied!" : `L${level.id} Complete!`;
        this.victoryStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
        this.victoryEq.textContent = formatEquation(params.a, params.h, params.k);
        this.victorySummary.textContent = `Landed at x = ${landX} in ${attempts} ${attempts === 1 ? "try" : "tries"} (+${scoreGain} pts).`;
        this.btnNext.textContent = level.id === LEVELS.length ? "Back to Valley 1" : "Next Valley \u2192";
        this.victoryModal.classList.remove("hidden");
        this.renderLevelGrid();
      });
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playUi();
      this.titleOverlay.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.controlDeck.classList.remove("hidden");
      this.scene.setScreenMode("playing");
      const level = this.scene.getCurrentLevel();
      this.showToast(level.hint, "info");
    }
    syncParamControls(params) {
      if (document.activeElement !== this.equationInput) {
        this.equationInput.value = formatEquation(params.a, params.h, params.k);
        this.equationInput.classList.remove("invalid");
      }
      this.valA.textContent = formatNum(params.a);
      this.valH.textContent = formatNum(params.h);
      this.valK.textContent = formatNum(params.k);
      const rotA = (params.a - -2) / 3.5 * 250 - 125;
      const rotH = (params.h - 1) / 13.5 * 250 - 125;
      const rotK = params.k / 9.75 * 250 - 125;
      this.needleA.style.transform = `translate(-50%, -100%) rotate(${rotA}deg)`;
      this.needleH.style.transform = `translate(-50%, -100%) rotate(${rotH}deg)`;
      this.needleK.style.transform = `translate(-50%, -100%) rotate(${rotK}deg)`;
      if (params.a < 0) {
        this.eqArcTag.textContent = "ARC DOWN (a < 0)";
        this.eqArcTag.classList.remove("inverted");
      } else if (params.a > 0) {
        this.eqArcTag.textContent = "INVERTED UP (a > 0)";
        this.eqArcTag.classList.add("inverted");
      } else {
        this.eqArcTag.textContent = "FLAT LINE (a = 0)";
        this.eqArcTag.classList.add("inverted");
      }
    }
    syncHud(snap) {
      const level = LEVELS[snap.levelIndex];
      this.hudLevelTitle.textContent = `L${level.id}: ${level.name}`;
      this.hudLevelGoal.textContent = level.subtitle;
      this.hudAttempts.textContent = `Try #${snap.attempts}`;
      this.hudTotalStars.textContent = `\u2605 ${snap.totalStars}/${LEVELS.length * 3}`;
      this.btnLaunch.disabled = snap.launching;
      this.syncParamControls(snap.parabola);
    }
    renderLevelGrid() {
      const activeIdx = this.scene.getSnapshot().levelIndex;
      this.levelGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const stars = this.saveData.starsByLevel[lvl.id] || 0;
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = `level-tile${idx === activeIdx ? " active" : ""}`;
        tile.innerHTML = `
        <span class="level-tile-num">VALLEY ${lvl.id}</span>
        <span class="level-tile-name">${lvl.name}</span>
        <span class="level-tile-stars">${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}</span>
      `;
        tile.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playUi();
          this.levelsModal.classList.add("hidden");
          this.victoryModal.classList.add("hidden");
          this.scene.setScreenMode("playing");
          this.scene.loadLevel(idx, true);
          this.saveData.currentLevelIndex = idx;
          void saveProgress(this.saveData);
        });
        this.levelGrid.appendChild(tile);
      });
    }
    showToast(message, tone) {
      this.statusToast.textContent = message;
      this.statusToast.classList.remove("hidden", "warn", "good");
      if (tone === "warn") this.statusToast.classList.add("warn");
      if (tone === "good") this.statusToast.classList.add("good");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.statusToast.classList.add("hidden");
      }, 4200);
    }
    updateMuteIcon() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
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
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new GameAudio();
    void audio.init();
    const saveData = await loadProgress();
    const scene = new CanyonScene();
    scene.attachAudio(audio);
    scene.setInitialProgress(saveData.currentLevelIndex, getTotalStars(saveData), saveData.highScore);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#172733",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const ui = new UIController(scene, audio, saveData);
    registerAutoSave(
      () => {
        const snap = scene.getSnapshot();
        saveData.currentLevelIndex = snap.levelIndex;
        saveData.highScore = Math.max(saveData.highScore, snap.score);
        return { vertex_valley_save_v1: saveData };
      },
      { intervalMs: 15e3 }
    );
    window.game = {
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
        game.scene.pause("CanyonScene");
      },
      resume() {
        game.scene.resume("CanyonScene");
      },
      startGame() {
        ui.startGame();
      },
      setParams(params) {
        scene.setParams(params, "ui");
      },
      launch() {
        scene.launch();
      },
      selectLevel(index) {
        scene.loadLevel(index, false);
        saveData.currentLevelIndex = index;
        void saveProgress(saveData);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTJzYklIWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0NhbnlvblNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL21hdGgudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ2FueW9uU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9DYW55b25TY2VuZSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgZ2V0VG90YWxTdGFycywgbG9hZFByb2dyZXNzLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUGFyYWJvbGFQYXJhbXMgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG46IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgdGV4dFxuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBDb250aW51ZSBldmVuIGlmIGZvbnQgcmVhZGluZXNzIGNoZWNrIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3Qgc2F2ZURhdGEgPSBhd2FpdCBsb2FkUHJvZ3Jlc3MoKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgQ2FueW9uU2NlbmUoKTtcbiAgc2NlbmUuYXR0YWNoQXVkaW8oYXVkaW8pO1xuICBzY2VuZS5zZXRJbml0aWFsUHJvZ3Jlc3Moc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXgsIGdldFRvdGFsU3RhcnMoc2F2ZURhdGEpLCBzYXZlRGF0YS5oaWdoU2NvcmUpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNzI3MzMnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoc2NlbmUsIGF1ZGlvLCBzYXZlRGF0YSk7XG5cbiAgLy8gUGVyaW9kaWMgJiB0YWItY2xvc2UgYXV0by1zYXZlXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IHNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgICBzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCA9IHNuYXAubGV2ZWxJbmRleDtcbiAgICAgIHNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNhdmVEYXRhLmhpZ2hTY29yZSwgc25hcC5zY29yZSk7XG4gICAgICByZXR1cm4geyB2ZXJ0ZXhfdmFsbGV5X3NhdmVfdjE6IHNhdmVEYXRhIH07XG4gICAgfSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH1cbiAgKTtcblxuICAvLyBEZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdDYW55b25TY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ0NhbnlvblNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICB1aS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHNldFBhcmFtcyhwYXJhbXM6IFBhcnRpYWw8UGFyYWJvbGFQYXJhbXM+KSB7XG4gICAgICBzY2VuZS5zZXRQYXJhbXMocGFyYW1zLCAndWknKTtcbiAgICB9LFxuICAgIGxhdW5jaCgpIHtcbiAgICAgIHNjZW5lLmxhdW5jaCgpO1xuICAgIH0sXG4gICAgc2VsZWN0TGV2ZWwoaW5kZXg6IG51bWJlcikge1xuICAgICAgc2NlbmUubG9hZExldmVsKGluZGV4LCBmYWxzZSk7XG4gICAgICBzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCA9IGluZGV4O1xuICAgICAgdm9pZCBzYXZlUHJvZ3Jlc3Moc2F2ZURhdGEpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZXZlbENvbmZpZyxcbiAgUGFyYWJvbGFQYXJhbXMsXG4gIFNjcmVlbk1vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIFdPUkxEX1hfTUFYLFxuICBXT1JMRF9YX01JTixcbiAgV09STERfWV9NQVgsXG4gIFdPUkxEX1lfTUlOLFxuICBjbGFtcFBhcmFtcyxcbiAgY2xlYW5OdW0sXG4gIGV2YWxQYXJhYm9sYSxcbiAgZXZhbFBhcmFib2xhU2xvcGUsXG4gIGZvcm1hdE51bSxcbiAgZ2V0WEludGVyY2VwdHMsXG4gIHJvdW5kVG8sXG59IGZyb20gJy4uL21hdGgnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZUV2ZW50cyB7XG4gIHBhcmFtc0NoYW5nZWQ6IChwYXJhbXM6IFBhcmFib2xhUGFyYW1zLCBzb3VyY2U6ICdkcmFnJyB8ICd1aScgfCAnbGV2ZWwnKSA9PiB2b2lkO1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIHRvYXN0OiAobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnd2FybicgfCAnZ29vZCcpID0+IHZvaWQ7XG4gIGxldmVsQ2xlYXJlZDogKHBheWxvYWQ6IHtcbiAgICBsZXZlbDogTGV2ZWxDb25maWc7XG4gICAgc3RhcnM6IG51bWJlcjtcbiAgICBhdHRlbXB0czogbnVtYmVyO1xuICAgIHNjb3JlR2FpbjogbnVtYmVyO1xuICAgIHBhcmFtczogUGFyYWJvbGFQYXJhbXM7XG4gICAgbGFuZFg6IG51bWJlcjtcbiAgfSkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEFjdGl2ZUNyYXRlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkWDogbnVtYmVyO1xuICBlbGFwc2VkOiBudW1iZXI7XG4gIHRyYWlsVGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBhcnRpY2xlRG90IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGdyYXZpdHk6IG51bWJlcjtcbiAgaXNDb25mZXR0aT86IGJvb2xlYW47XG4gIHJvdD86IG51bWJlcjtcbiAgdnJvdD86IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENhbnlvblNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGJ1cyA9IG5ldyBFdmVudEVtaXR0ZXI8U2NlbmVFdmVudHM+KCk7XG4gIHB1YmxpYyBhdWRpbyE6IEdhbWVBdWRpbztcblxuICBwcml2YXRlIHNjcmVlbk1vZGU6IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHBhcmFtczogUGFyYWJvbGFQYXJhbXMgPSB7IC4uLkxFVkVMU1swXS5pbml0aWFsIH07XG4gIHByaXZhdGUgYXR0ZW1wdHMgPSAxO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFN0YXJzID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBjYW1wWCA9IExFVkVMU1swXS5kcm9wWm9uZS54Q2VudGVyO1xuXG4gIC8vIExheW91dCBib3VuZHMgZm9yIHRoZSBtYXRoIHBsYW5lIGluIHNjcmVlbiBwaXhlbHNcbiAgcHJpdmF0ZSBwbG90TGVmdCA9IDQwO1xuICBwcml2YXRlIHBsb3RSaWdodCA9IDEyMDA7XG4gIHByaXZhdGUgcGxvdFRvcCA9IDcwO1xuICBwcml2YXRlIHBsb3RCb3R0b20gPSA1NjA7XG4gIHByaXZhdGUgdW5pdFggPSA3MDtcbiAgcHJpdmF0ZSB1bml0WSA9IDQ4O1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnU2t5ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnUGluZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHRlcnJhaW5HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ3JpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBncmlkTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgYXJjaFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgc3BpcmVTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGNhbXBTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FtcExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2F0YXB1bHRMaWZ0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhdGFwdWx0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGVuZ2luZWVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhcmFib2xhR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhhbmRsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZXJ0ZXhMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmV0Y2hMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGludGVyY2VwdExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3JhdGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGVsaXZlcmVkQ3JhdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuXG4gIC8vIEludGVyYWN0aXZlIGRyYWdnaW5nIHN0YXRlXG4gIHByaXZhdGUgZHJhZ2dpbmdIYW5kbGU6ICd2ZXJ0ZXgnIHwgJ3N0cmV0Y2gnIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdERpYWxTb3VuZFZhbCA9ICcnO1xuXG4gIC8vIEFjdGl2ZSBmbGlnaHQgJiBwYXJ0aWNsZSBlZmZlY3RzXG4gIHByaXZhdGUgYWN0aXZlQ3JhdGU6IEFjdGl2ZUNyYXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZURvdFtdID0gW107XG4gIHByaXZhdGUgZW1iZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgY2F0YXB1bHRSZWNvaWwgPSAwO1xuICBwcml2YXRlIGNlbGVicmF0ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nVmljdG9yeVRpbWVyID0gLTE7XG4gIHByaXZhdGUgcGVuZGluZ1ZpY3RvcnlQYXlsb2FkOiB7XG4gICAgbGV2ZWw6IExldmVsQ29uZmlnO1xuICAgIHN0YXJzOiBudW1iZXI7XG4gICAgYXR0ZW1wdHM6IG51bWJlcjtcbiAgICBzY29yZUdhaW46IG51bWJlcjtcbiAgICBwYXJhbXM6IFBhcmFib2xhUGFyYW1zO1xuICAgIGxhbmRYOiBudW1iZXI7XG4gIH0gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NhbnlvblNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRhY2hBdWRpbyhhdWRpbzogR2FtZUF1ZGlvKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbHBpbmVfc2t5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9hbHBpbmVfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGluZV9yaWRnZScsICdhc3NldHMvYmFja2dyb3VuZHMvcGluZV9yaWRnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhdGFwdWx0JywgJ2Fzc2V0cy9zcHJpdGVzL2NhdGFwdWx0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5naW5lZXInLCAnYXNzZXRzL3Nwcml0ZXMvZW5naW5lZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZScsICdhc3NldHMvc3ByaXRlcy9jcmF0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvY2tfc3BpcmUnLCAnYXNzZXRzL3Nwcml0ZXMvcm9ja19zcGlyZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhbXAnLCAnYXNzZXRzL3Nwcml0ZXMvY2FtcC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBvbiBzY2VuZSBjcmVhdGlvbiAvIHJlc3RhcnRcbiAgICB0aGlzLmRyYWdnaW5nSGFuZGxlID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZUNyYXRlID0gbnVsbDtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuY2VsZWJyYXRlVGltZXIgPSAwO1xuICAgIHRoaXMucGVuZGluZ1ZpY3RvcnlUaW1lciA9IC0xO1xuICAgIHRoaXMucGVuZGluZ1ZpY3RvcnlQYXlsb2FkID0gbnVsbDtcbiAgICB0aGlzLmdyaWRMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnNwaXJlU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuYXJjaFNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmRlbGl2ZXJlZENyYXRlcyA9IFtdO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBsYXllcnNcbiAgICB0aGlzLmJnU2t5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FscGluZV9za3knKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdQaW5lID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCAyMDQ4LCAxMDI0LCAncGluZV9yaWRnZScpLnNldE9yaWdpbigwLCAxKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLmJnUGluZS5zZXRBbHBoYSgwLjgyKTtcblxuICAgIC8vIDIuIFRlcnJhaW4gJiBDb29yZGluYXRlIGdyaWRcbiAgICB0aGlzLnRlcnJhaW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZ3JpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyAzLiBDYW1wICYgT2JzdGFjbGVzXG4gICAgdGhpcy5jYW1wU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NhbXAnKS5zZXRPcmlnaW4oMC41LCAwLjk2KS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmNhbXBMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmQxJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTgsIDMwLCA0MCwgMC44NSknLFxuICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyA0LiBDYXRhcHVsdCAmIEVuZ2luZWVyXG4gICAgdGhpcy5jYXRhcHVsdExpZnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuZW5naW5lZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZW5naW5lZXInKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmNhdGFwdWx0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NhdGFwdWx0Jykuc2V0T3JpZ2luKDAuNSwgMC45Nikuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA1LiBEYXNoZWQgUGFyYWJvbGEgJiBIYW5kbGVzXG4gICAgdGhpcy5wYXJhYm9sYUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5oYW5kbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMudmVydGV4TGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZjdkNCcsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDMwLCAyMiwgMTUsIDAuOSknLFxuICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAzLCBib3R0b206IDMgfSxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxNSk7XG5cbiAgICB0aGlzLnN0cmV0Y2hMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjZDJmZmY4JyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTUsIDM0LCAzOCwgMC45KScsXG4gICAgICBwYWRkaW5nOiB7IGxlZnQ6IDYsIHJpZ2h0OiA2LCB0b3A6IDIsIGJvdHRvbTogMiB9LFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMuaW50ZXJjZXB0TGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZTU4ZicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDIwLCAzMCwgNDAsIDAuODgpJyxcbiAgICAgIHBhZGRpbmc6IHsgbGVmdDogNSwgcmlnaHQ6IDUsIHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gNi4gQWN0aXZlIFN1cHBseSBDcmF0ZSAmIFBhcnRpY2xlIEZYXG4gICAgdGhpcy5jcmF0ZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjcmF0ZScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTEpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcblxuICAgIC8vIElucHV0IGhhbmRsZXJzIGZvciBkcmFnZ2luZyBoYW5kbGVzIG9uIHRoZSBjb29yZGluYXRlIGdyaWRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIHRoaXMub25Qb2ludGVyRG93biwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMub25Qb2ludGVyVXAsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cG91dHNpZGUnLCB0aGlzLm9uUG9pbnRlclVwLCB0aGlzKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgcmVzaXplIGhhbmRsaW5nXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcmRvd24nLCB0aGlzLm9uUG9pbnRlckRvd24sIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlLCB0aGlzKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwLCB0aGlzKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVydXBvdXRzaWRlJywgdGhpcy5vblBvaW50ZXJVcCwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIGZhbHNlKTtcbiAgICB0aGlzLmxheW91dEFsbCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW5Nb2RlKG1vZGU6IFNjcmVlbk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSBtb2RlO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0SW5pdGlhbFByb2dyZXNzKGxldmVsSW5kZXg6IG51bWJlciwgdG90YWxTdGFyczogbnVtYmVyLCBzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGxldmVsSW5kZXgpKTtcbiAgICB0aGlzLnRvdGFsU3RhcnMgPSB0b3RhbFN0YXJzO1xuICAgIHRoaXMuc2NvcmUgPSBzY29yZTtcbiAgICBpZiAodGhpcy5zY2VuZT8uaXNBY3RpdmU/LigpKSB7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVG90YWxTdGFycyh0b3RhbFN0YXJzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRvdGFsU3RhcnMgPSB0b3RhbFN0YXJzO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudExldmVsKCk6IExldmVsQ29uZmlnIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIHNob3dUb2FzdCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5wYXJhbXMgPSB7IC4uLmxldmVsLmluaXRpYWwgfTtcbiAgICB0aGlzLmF0dGVtcHRzID0gMTtcbiAgICB0aGlzLmFjdGl2ZUNyYXRlID0gbnVsbDtcbiAgICB0aGlzLmNlbGVicmF0ZVRpbWVyID0gMDtcbiAgICB0aGlzLnBlbmRpbmdWaWN0b3J5VGltZXIgPSAtMTtcbiAgICB0aGlzLnBlbmRpbmdWaWN0b3J5UGF5bG9hZCA9IG51bGw7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmNhbXBYID0gbGV2ZWwuZHJvcFpvbmUueENlbnRlcjtcblxuICAgIGlmICh0aGlzLmNyYXRlU3ByaXRlKSB7XG4gICAgICB0aGlzLmNyYXRlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5kZWxpdmVyZWRDcmF0ZXMpIGMuZGVzdHJveSgpO1xuICAgIHRoaXMuZGVsaXZlcmVkQ3JhdGVzID0gW107XG5cbiAgICB0aGlzLnJlYnVpbGRPYnN0YWNsZXMoKTtcbiAgICB0aGlzLmxheW91dEFsbCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLmJ1cy5lbWl0KCdwYXJhbXNDaGFuZ2VkJywgeyAuLi50aGlzLnBhcmFtcyB9LCAnbGV2ZWwnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuXG4gICAgaWYgKHNob3dUb2FzdCAmJiB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCBsZXZlbC5oaW50LCAnaW5mbycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldExldmVsUGFyYW1zKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNyYXRlKSByZXR1cm47XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMucGFyYW1zID0geyAuLi5sZXZlbC5pbml0aWFsIH07XG4gICAgdGhpcy5hdWRpbz8ucGxheVVpKCk7XG4gICAgdGhpcy5idXMuZW1pdCgncGFyYW1zQ2hhbmdlZCcsIHsgLi4udGhpcy5wYXJhbXMgfSwgJ3VpJyk7XG4gICAgdGhpcy5yZWRyYXdEeW5hbWljKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXJhbXMocGFydGlhbDogUGFydGlhbDxQYXJhYm9sYVBhcmFtcz4sIHNvdXJjZTogJ2RyYWcnIHwgJ3VpJyA9ICd1aScpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVDcmF0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSBjbGFtcFBhcmFtcyh7XG4gICAgICBhOiBwYXJ0aWFsLmEgIT09IHVuZGVmaW5lZCA/IHBhcnRpYWwuYSA6IHRoaXMucGFyYW1zLmEsXG4gICAgICBoOiBwYXJ0aWFsLmggIT09IHVuZGVmaW5lZCA/IHBhcnRpYWwuaCA6IHRoaXMucGFyYW1zLmgsXG4gICAgICBrOiBwYXJ0aWFsLmsgIT09IHVuZGVmaW5lZCA/IHBhcnRpYWwuayA6IHRoaXMucGFyYW1zLmssXG4gICAgfSk7XG4gICAgY29uc3QgY2hhbmdlZCA9IG5leHQuYSAhPT0gdGhpcy5wYXJhbXMuYSB8fCBuZXh0LmggIT09IHRoaXMucGFyYW1zLmggfHwgbmV4dC5rICE9PSB0aGlzLnBhcmFtcy5rO1xuICAgIHRoaXMucGFyYW1zID0gbmV4dDtcbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgY29uc3Qga2V5ID0gYCR7bmV4dC5hfSwke25leHQuaH0sJHtuZXh0Lmt9YDtcbiAgICAgIGlmIChrZXkgIT09IHRoaXMubGFzdERpYWxTb3VuZFZhbCkge1xuICAgICAgICB0aGlzLmxhc3REaWFsU291bmRWYWwgPSBrZXk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlEaWFsKCk7XG4gICAgICB9XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdwYXJhbXNDaGFuZ2VkJywgeyAuLi50aGlzLnBhcmFtcyB9LCBzb3VyY2UpO1xuICAgICAgdGhpcy5yZWRyYXdEeW5hbWljKCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlQ3JhdGUgfHwgdGhpcy5wZW5kaW5nVmljdG9yeVRpbWVyID49IDApIHJldHVybjtcblxuICAgIGNvbnN0IHsgYSwgaCwgayB9ID0gdGhpcy5wYXJhbXM7XG4gICAgY29uc3QgbGF1bmNoUG9zID0gdGhpcy5nZXRDYXRhcHVsdE1hdGhQb3MoKTtcblxuICAgIC8vIExhdW5jaCBjcmF0ZSBhbG9uZyBleGFjdCB5ID0gYSh4IC0gaCleMiArIGtcbiAgICB0aGlzLmFjdGl2ZUNyYXRlID0ge1xuICAgICAgeDogbGF1bmNoUG9zLngsXG4gICAgICB5OiBNYXRoLm1heCgwLjA1LCBsYXVuY2hQb3MueSksXG4gICAgICBzcGVlZFg6IDcuNCwgLy8gbWF0aCB1bml0cyBwZXIgc2Vjb25kIGhvcml6b250YWxseVxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIHRyYWlsVGltZXI6IDAsXG4gICAgfTtcbiAgICB0aGlzLmNhdGFwdWx0UmVjb2lsID0gMS4wO1xuXG4gICAgaWYgKHRoaXMuY3JhdGVTcHJpdGUpIHtcbiAgICAgIHRoaXMuY3JhdGVTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5tYXRoVG9TY3JlZW4odGhpcy5hY3RpdmVDcmF0ZS54LCB0aGlzLmFjdGl2ZUNyYXRlLnkpO1xuICAgICAgdGhpcy5jcmF0ZVNwcml0ZS5zZXRQb3NpdGlvbihzcC54LCBzcC55KTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5TGF1bmNoKCk7XG5cbiAgICBpZiAoYSA+PSAwKSB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsICdBcmMgaXMgaW52ZXJ0ZWQgKGEgXHUyMjY1IDApISBTZXQgYSA8IDAgdG8gY3VydmUgZG93bndhcmQgdG8gdGhlIGNhbXAuJywgJ3dhcm4nKTtcbiAgICB9IGVsc2UgaWYgKGsgPD0gMC4xKSB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsICdWZXJ0ZXggayBpcyB0b28gbG93ISBSYWlzZSBrIGFib3ZlIHRoZSByb2NrIHNwaXJlcy4nLCAnd2FybicpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBpbnRlcmNlcHRzID0gZ2V0WEludGVyY2VwdHModGhpcy5wYXJhbXMuYSwgdGhpcy5wYXJhbXMuaCwgdGhpcy5wYXJhbXMuayk7XG4gICAgY29uc3QgY2F0YXB1bHRQb3MgPSB0aGlzLmdldENhdGFwdWx0TWF0aFBvcygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuTW9kZSxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGxldmVsSWQ6IGxldmVsLmlkLFxuICAgICAgbGV2ZWxOYW1lOiBsZXZlbC5uYW1lLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGF0dGVtcHRzOiB0aGlzLmF0dGVtcHRzLFxuICAgICAgdG90YWxTdGFyczogdGhpcy50b3RhbFN0YXJzLFxuICAgICAgcGFyYWJvbGE6IHsgLi4udGhpcy5wYXJhbXMgfSxcbiAgICAgIHhJbnRlcmNlcHRzOiBpbnRlcmNlcHRzLFxuICAgICAgbGF1bmNoaW5nOiBCb29sZWFuKHRoaXMuYWN0aXZlQ3JhdGUpLFxuICAgICAgY2FtcFg6IGNsZWFuTnVtKHRoaXMuY2FtcFgsIDIpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IGNsZWFuTnVtKHRoaXMuYWN0aXZlQ3JhdGUgPyB0aGlzLmFjdGl2ZUNyYXRlLnggOiBjYXRhcHVsdFBvcy54LCAyKSxcbiAgICAgICAgeTogY2xlYW5OdW0odGhpcy5hY3RpdmVDcmF0ZSA/IHRoaXMuYWN0aXZlQ3JhdGUueSA6IGNhdGFwdWx0UG9zLnksIDIpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjA1KTtcbiAgICB0aGlzLnNpbVRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gMS4gVXBkYXRlIGRyaWZ0aW5nIGNhbXAgaW4gTGV2ZWwgNlxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBpZiAobGV2ZWwuZHJvcFpvbmUuZHJpZnRBbXAgJiYgbGV2ZWwuZHJvcFpvbmUuZHJpZnRTcGVlZCkge1xuICAgICAgdGhpcy5jYW1wWCA9XG4gICAgICAgIGxldmVsLmRyb3Bab25lLnhDZW50ZXIgK1xuICAgICAgICBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiBsZXZlbC5kcm9wWm9uZS5kcmlmdFNwZWVkKSAqIGxldmVsLmRyb3Bab25lLmRyaWZ0QW1wO1xuICAgICAgdGhpcy5wb3NpdGlvbkNhbXAoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBBbWJpZW50IGNhbXBmaXJlIGVtYmVyc1xuICAgIHRoaXMuZW1iZXJUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgY29uc3QgZW1iZXJJbnRlcnZhbCA9IHRoaXMuY2VsZWJyYXRlVGltZXIgPiAwID8gMC4wMyA6IDAuMTQ7XG4gICAgaWYgKHRoaXMuZW1iZXJUaW1lciA+PSBlbWJlckludGVydmFsKSB7XG4gICAgICB0aGlzLmVtYmVyVGltZXIgPSAwO1xuICAgICAgY29uc3QgZmlyZVNjcmVlbiA9IHRoaXMubWF0aFRvU2NyZWVuKHRoaXMuY2FtcFggKyAwLjM1LCAwLjI1KTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBmaXJlU2NyZWVuLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgeTogZmlyZVNjcmVlbi55LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgIHZ5OiAtKDM4ICsgTWF0aC5yYW5kb20oKSAqICh0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCA/IDk1IDogNDIpKSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICBzaXplOiB0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCA/IDMuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUgOiAyICsgTWF0aC5yYW5kb20oKSAqIDIsXG4gICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40ID8gMHhmZmIzMzggOiAweGZmNWUyYixcbiAgICAgICAgZ3Jhdml0eTogLTEyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQ2F0YXB1bHQgcmVjb2lsIGRlY2F5XG4gICAgaWYgKHRoaXMuY2F0YXB1bHRSZWNvaWwgPiAwKSB7XG4gICAgICB0aGlzLmNhdGFwdWx0UmVjb2lsID0gTWF0aC5tYXgoMCwgdGhpcy5jYXRhcHVsdFJlY29pbCAtIGNsYW1wZWREdCAqIDMuOCk7XG4gICAgICB0aGlzLnBvc2l0aW9uQ2F0YXB1bHQoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBDZWxlYnJhdGlvbiB0aW1lciAmIGRlbGF5ZWQgdmljdG9yeSBtb2RhbFxuICAgIGlmICh0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jZWxlYnJhdGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2VsZWJyYXRlVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5wZW5kaW5nVmljdG9yeVRpbWVyID49IDApIHtcbiAgICAgIHRoaXMucGVuZGluZ1ZpY3RvcnlUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5wZW5kaW5nVmljdG9yeVRpbWVyIDwgMCAmJiB0aGlzLnBlbmRpbmdWaWN0b3J5UGF5bG9hZCkge1xuICAgICAgICBjb25zdCBwYXlsb2FkID0gdGhpcy5wZW5kaW5nVmljdG9yeVBheWxvYWQ7XG4gICAgICAgIHRoaXMucGVuZGluZ1ZpY3RvcnlQYXlsb2FkID0gbnVsbDtcbiAgICAgICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3ZpY3RvcnknO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCdsZXZlbENsZWFyZWQnLCBwYXlsb2FkKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBBY3RpdmUgY3JhdGUgZmxpZ2h0IGFsb25nIGV4YWN0IHBhcmFib2xhIHkgPSBhKHggLSBoKV4yICsga1xuICAgIGlmICh0aGlzLmFjdGl2ZUNyYXRlKSB7XG4gICAgICB0aGlzLnVwZGF0ZUFjdGl2ZUNyYXRlKGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gNi4gVXBkYXRlIHBhcnRpY2xlc1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGNsYW1wZWREdCk7XG5cbiAgICAvLyBLZWVwIGR5bmFtaWMgY2FtcCBkcm9wIHpvbmUgaW5kaWNhdG9yIHN5bmNlZCBpZiBkcmlmdGluZ1xuICAgIGlmIChsZXZlbC5kcm9wWm9uZS5kcmlmdEFtcCkge1xuICAgICAgdGhpcy5yZWRyYXdEeW5hbWljKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBY3RpdmVDcmF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3JhdGUgPSB0aGlzLmFjdGl2ZUNyYXRlO1xuICAgIGlmICghY3JhdGUpIHJldHVybjtcblxuICAgIGNvbnN0IHsgYSwgaCwgayB9ID0gdGhpcy5wYXJhbXM7XG4gICAgY29uc3QgcHJldlggPSBjcmF0ZS54O1xuICAgIGNvbnN0IG5leHRYID0gcHJldlggKyBjcmF0ZS5zcGVlZFggKiBkdDtcblxuICAgIC8vIFN1Yi1zdGVwIGNvbGxpc2lvbiBhbG9uZyB0aGUgZXhhY3QgcXVhZHJhdGljIGN1cnZlIHNvIHRoaW4gc3BpcmVzIGFyZSBuZXZlciB0dW5uZWxlZFxuICAgIGNvbnN0IHN1YlN0ZXBzID0gNjtcbiAgICBmb3IgKGxldCBzID0gMTsgcyA8PSBzdWJTdGVwczsgcysrKSB7XG4gICAgICBjb25zdCBzeCA9IHByZXZYICsgKChuZXh0WCAtIHByZXZYKSAqIHMpIC8gc3ViU3RlcHM7XG4gICAgICBjb25zdCBzeSA9IGV2YWxQYXJhYm9sYShhLCBoLCBrLCBzeCk7XG5cbiAgICAgIC8vIENoZWNrIHJvY2sgc3BpcmVzICYgYXJjaGVzXG4gICAgICBpZiAodGhpcy5jaGVja09ic3RhY2xlSGl0KHN4LCBzeSkpIHtcbiAgICAgICAgY29uc3QgaGl0U2NyZWVuID0gdGhpcy5tYXRoVG9TY3JlZW4oc3gsIHN5KTtcbiAgICAgICAgdGhpcy5zcGF3bkR1c3RCdXJzdChoaXRTY3JlZW4ueCwgaGl0U2NyZWVuLnksIDI0KTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNik7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlDcmFzaCgpO1xuICAgICAgICB0aGlzLmFjdGl2ZUNyYXRlID0gbnVsbDtcbiAgICAgICAgdGhpcy5jcmF0ZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5hdHRlbXB0cyArPSAxO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KFxuICAgICAgICAgICd0b2FzdCcsXG4gICAgICAgICAgYENyYXRlIHN0cnVjayByb2NrIGF0ICgke2NsZWFuTnVtKHN4LCAxKX0sICR7Y2xlYW5OdW0oc3ksIDEpfSkhIEFkanVzdCBoLCBrLCBvciBhIGFuZCByZXRyeS5gLFxuICAgICAgICAgICd3YXJuJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGdyb3VuZCBsYW5kaW5nICh5IDw9IDApIGFmdGVyIGxlYXZpbmcgY2F0YXB1bHRcbiAgICAgIGlmIChjcmF0ZS5lbGFwc2VkID4gMC4wOCAmJiBzeSA8PSAwKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlR3JvdW5kTGFuZGluZyhzeCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgb3V0LW9mLWJvdW5kcyAoc2t5IG9yIGZhciByaWdodClcbiAgICAgIGlmIChzeCA+IFdPUkxEX1hfTUFYICsgMC44IHx8IHN5ID4gV09STERfWV9NQVggKyAyLjIpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVDcmF0ZSA9IG51bGw7XG4gICAgICAgIHRoaXMuY3JhdGVTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuYXR0ZW1wdHMgKz0gMTtcbiAgICAgICAgdGhpcy5idXMuZW1pdChcbiAgICAgICAgICAndG9hc3QnLFxuICAgICAgICAgIGEgPj0gMFxuICAgICAgICAgICAgPyAnQ3JhdGUgc2FpbGVkIGludG8gdGhlIHNreSEgTWFrZSBhIG5lZ2F0aXZlIChhIDwgMCkgdG8gYXJjIGRvd253YXJkLidcbiAgICAgICAgICAgIDogJ0NyYXRlIG92ZXJzaG90IHRoZSB2YWxsZXkhIFRpZ2h0ZW4gc3RyZXRjaCBhIG9yIHNoaWZ0IGggbGVmdC4nLFxuICAgICAgICAgICd3YXJuJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3JhdGUueCA9IG5leHRYO1xuICAgIGNyYXRlLnkgPSBldmFsUGFyYWJvbGEoYSwgaCwgaywgbmV4dFgpO1xuICAgIGNyYXRlLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLm1hdGhUb1NjcmVlbihjcmF0ZS54LCBjcmF0ZS55KTtcbiAgICB0aGlzLmNyYXRlU3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgY29uc3Qgc2xvcGUgPSBldmFsUGFyYWJvbGFTbG9wZShhLCBoLCBjcmF0ZS54KTtcbiAgICAvLyBTbGlnaHQgbmF0dXJhbCB0dW1ibGUgYmxlbmRlZCB3aXRoIGN1cnZlIHRhbmdlbnRcbiAgICBjb25zdCB0YW5nZW50QW5nbGUgPSBNYXRoLmF0YW4yKC1zbG9wZSAqIHRoaXMudW5pdFksIHRoaXMudW5pdFgpO1xuICAgIHRoaXMuY3JhdGVTcHJpdGUuc2V0Um90YXRpb24odGFuZ2VudEFuZ2xlICogMC40NSArIGNyYXRlLmVsYXBzZWQgKiAyLjIpO1xuXG4gICAgLy8gR29sZGVuIHRyYWplY3Rvcnkgc3BhcmtzIGJlaGluZCBjcmF0ZVxuICAgIGNyYXRlLnRyYWlsVGltZXIgKz0gZHQ7XG4gICAgaWYgKGNyYXRlLnRyYWlsVGltZXIgPj0gMC4wMjUpIHtcbiAgICAgIGNyYXRlLnRyYWlsVGltZXIgPSAwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHBvcy54LFxuICAgICAgICB5OiBwb3MueSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMzUsXG4gICAgICAgIHNpemU6IDMsXG4gICAgICAgIGNvbG9yOiAweGZmZTQ4NCxcbiAgICAgICAgZ3Jhdml0eTogMjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrT2JzdGFjbGVIaXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgY3JhdGVSYWRpdXNYID0gMC4yNDtcbiAgICBjb25zdCBjcmF0ZVJhZGl1c1kgPSAwLjI0O1xuXG4gICAgZm9yIChjb25zdCBzcGlyZSBvZiBsZXZlbC5zcGlyZXMpIHtcbiAgICAgIC8vIFRhcGVyZWQgZ3Jhbml0ZSBzcGlyZSBwcm9maWxlOiB3aWRlciBhdCBiYXNlLCBuYXJyb3dlciBuZWFyIHBlYWtcbiAgICAgIGlmICh5IDwgc3BpcmUuaGVpZ2h0ICsgY3JhdGVSYWRpdXNZICYmIHkgPiAtMC4yKSB7XG4gICAgICAgIGNvbnN0IGhlaWdodFJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgeSAvIHNwaXJlLmhlaWdodCkpO1xuICAgICAgICBjb25zdCBoYWxmVyA9IChzcGlyZS53aWR0aCAqIDAuNSkgKiAoMSAtIDAuNDIgKiBoZWlnaHRSYXRpbykgKyBjcmF0ZVJhZGl1c1g7XG4gICAgICAgIGlmIChNYXRoLmFicyh4IC0gc3BpcmUueCkgPD0gaGFsZlcpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChsZXZlbC5hcmNoZXMpIHtcbiAgICAgIGZvciAoY29uc3QgYXJjaCBvZiBsZXZlbC5hcmNoZXMpIHtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIE1hdGguYWJzKHggLSBhcmNoLngpIDw9IGFyY2gud2lkdGggKiAwLjUgKyBjcmF0ZVJhZGl1c1ggJiZcbiAgICAgICAgICB5ID49IGFyY2guYm90dG9tWSAtIGNyYXRlUmFkaXVzWSAmJlxuICAgICAgICAgIHkgPD0gYXJjaC50b3BZICsgY3JhdGVSYWRpdXNZXG4gICAgICAgICkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVHcm91bmRMYW5kaW5nKGxhbmRYOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKGxhbmRYIC0gdGhpcy5jYW1wWCk7XG4gICAgY29uc3Qgc2NyZWVuTGFuZCA9IHRoaXMubWF0aFRvU2NyZWVuKGxhbmRYLCAwKTtcblxuICAgIHRoaXMuYWN0aXZlQ3JhdGUgPSBudWxsO1xuICAgIHRoaXMuY3JhdGVTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAoZGlzdCA8PSBsZXZlbC5kcm9wWm9uZS5oYWxmV2lkdGgpIHtcbiAgICAgIC8vIFNVQ0NFU1MgXHUyMDE0IENhbXAgQ2VsZWJyYXRpb24hXG4gICAgICBjb25zdCBzdGFycyA9IHRoaXMuYXR0ZW1wdHMgPT09IDEgPyAzIDogdGhpcy5hdHRlbXB0cyA9PT0gMiA/IDIgOiAxO1xuICAgICAgY29uc3Qgc2NvcmVHYWluID0gc3RhcnMgKiAxMDA7XG4gICAgICB0aGlzLnNjb3JlICs9IHNjb3JlR2FpbjtcbiAgICAgIHRoaXMuY2VsZWJyYXRlVGltZXIgPSAyLjQ7XG5cbiAgICAgIC8vIFBsYWNlIGEgc2V0dGxlZCBzdXBwbHkgY3JhdGUgcmlnaHQgYXQgdGhlIGxhbmRpbmcgc3BvdFxuICAgICAgY29uc3QgY3JhdGVTaXplID0gTWF0aC5tYXgoMjQsIHRoaXMudW5pdFggKiAwLjQ4KTtcbiAgICAgIGNvbnN0IHNldHRsZWQgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc2NyZWVuTGFuZC54LCBzY3JlZW5MYW5kLnkgLSBjcmF0ZVNpemUgKiAwLjQyLCAnY3JhdGUnKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoY3JhdGVTaXplLCBjcmF0ZVNpemUpXG4gICAgICAgIC5zZXREZXB0aCgxMCk7XG4gICAgICB0aGlzLmRlbGl2ZXJlZENyYXRlcy5wdXNoKHNldHRsZWQpO1xuXG4gICAgICB0aGlzLnNwYXduQ2VsZWJyYXRpb25Db25mZXR0aShzY3JlZW5MYW5kLngsIHNjcmVlbkxhbmQueSAtIDI0KTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlDZWxlYnJhdGUoKTtcblxuICAgICAgY29uc3QgbXNnID1cbiAgICAgICAgZGlzdCA8PSAwLjM1XG4gICAgICAgICAgPyBgQlVMTFNFWUUgYXQgeCA9ICR7Y2xlYW5OdW0obGFuZFgsIDIpfSEgQ2FtcCBjZWxlYnJhdGVzIWBcbiAgICAgICAgICA6IGBTdXBwbHkgRGVsaXZlcmVkIGF0IHggPSAke2NsZWFuTnVtKGxhbmRYLCAyKX0hYDtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgbXNnLCAnZ29vZCcpO1xuXG4gICAgICB0aGlzLnBlbmRpbmdWaWN0b3J5VGltZXIgPSAxLjA1O1xuICAgICAgdGhpcy5wZW5kaW5nVmljdG9yeVBheWxvYWQgPSB7XG4gICAgICAgIGxldmVsLFxuICAgICAgICBzdGFycyxcbiAgICAgICAgYXR0ZW1wdHM6IHRoaXMuYXR0ZW1wdHMsXG4gICAgICAgIHNjb3JlR2FpbixcbiAgICAgICAgcGFyYW1zOiB7IC4uLnRoaXMucGFyYW1zIH0sXG4gICAgICAgIGxhbmRYOiBjbGVhbk51bShsYW5kWCwgMiksXG4gICAgICB9O1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTWlzc2VkIHRoZSBkcm9wIHpvbmVcbiAgICAgIHRoaXMuc3Bhd25EdXN0QnVyc3Qoc2NyZWVuTGFuZC54LCBzY3JlZW5MYW5kLnksIDE2KTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlDcmFzaCgpO1xuICAgICAgdGhpcy5hdHRlbXB0cyArPSAxO1xuICAgICAgY29uc3QgZGlyID0gbGFuZFggPCB0aGlzLmNhbXBYID8gJ3Nob3J0JyA6ICdwYXN0JztcbiAgICAgIHRoaXMuYnVzLmVtaXQoXG4gICAgICAgICd0b2FzdCcsXG4gICAgICAgIGBMYW5kZWQgJHtkaXJ9IGF0IHggPSAke2NsZWFuTnVtKGxhbmRYLCAyKX0gKENhbXAgaXMgYXQgeCA9ICR7Y2xlYW5OdW0odGhpcy5jYW1wWCwgMSl9KS4gVHVuZSB5b3VyIHgtaW50ZXJjZXB0IWAsXG4gICAgICAgICd3YXJuJ1xuICAgICAgKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkR1c3RCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGQ2YzhiMCwgMHg5YWE5YjIsIDB4Yzc5MjRlLCAweGU4ZDliZV07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNDUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBncmF2aXR5OiAyNjAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2VsZWJyYXRpb25Db25mZXR0aSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGZmY2Y0MCwgMHgzOGM5YjQsIDB4ZjA2NTQzLCAweGZmZmZmZiwgMHg2Y2Q0ZmYsIDB4ZmY4NWMwXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IC1NYXRoLlBJICogMC4xNSAtIE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMC43O1xuICAgICAgY29uc3Qgc3BkID0gMTIwICsgTWF0aC5yYW5kb20oKSAqIDI0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzIsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4xICsgTWF0aC5yYW5kb20oKSAqIDAuOSxcbiAgICAgICAgc2l6ZTogNSArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgZ3Jhdml0eTogMjIwLFxuICAgICAgICBpc0NvbmZldHRpOiB0cnVlLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdnJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudnkgKz0gcC5ncmF2aXR5ICogZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG5cbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIGlmIChwLmlzQ29uZmV0dGkpIHtcbiAgICAgICAgcC5yb3QgPSAocC5yb3QgPz8gMCkgKyAocC52cm90ID8/IDApICogZHQ7XG4gICAgICAgIGNvbnN0IHcgPSBwLnNpemU7XG4gICAgICAgIGNvbnN0IGggPSBwLnNpemUgKiAoMC40NSArIDAuNCAqIE1hdGguYWJzKE1hdGguY29zKHAucm90KSkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxSZWN0KHAueCAtIHcgLyAyLCBwLnkgLSBoIC8gMiwgdywgaCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjUgKyAwLjUgKiBhbHBoYSkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0gQ29vcmRpbmF0ZSBDb252ZXJzaW9uIC0tLS1cblxuICBwcml2YXRlIG1hdGhUb1NjcmVlbihteDogbnVtYmVyLCBteTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5wbG90TGVmdCArIChteCAtIFdPUkxEX1hfTUlOKSAqIHRoaXMudW5pdFgsXG4gICAgICB5OiB0aGlzLnBsb3RCb3R0b20gLSBteSAqIHRoaXMudW5pdFksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9NYXRoKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiBXT1JMRF9YX01JTiArIChzeCAtIHRoaXMucGxvdExlZnQpIC8gdGhpcy51bml0WCxcbiAgICAgIHk6ICh0aGlzLnBsb3RCb3R0b20gLSBzeSkgLyB0aGlzLnVuaXRZLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldFN0cmV0Y2hIYW5kbGVNYXRoUG9zKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGR4OiBudW1iZXIgfSB7XG4gICAgY29uc3QgeyBhLCBoLCBrIH0gPSB0aGlzLnBhcmFtcztcbiAgICBjb25zdCBkeCA9IGggKyAyIDw9IDE1LjIgPyAyIDogLTI7XG4gICAgY29uc3Qgc3ggPSBoICsgZHg7XG4gICAgY29uc3Qgc3kgPSBldmFsUGFyYWJvbGEoYSwgaCwgaywgc3gpO1xuICAgIHJldHVybiB7IHg6IHN4LCB5OiBzeSwgZHggfTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDb21wdXRlcyB3aGVyZSB0aGUgY2F0YXB1bHQgc2l0cyBvbiB0aGUgbGVmdCBsYXVuY2ggcmFpbCAob3IgYnJhc3Mgc2Npc3NvciBsaWZ0KVxuICAgKiBzbyB0aGUgbGF1bmNoZWQgY3JhdGUgc3RhcnRzIGRpcmVjdGx5IG9uIHRoZSBwYXJhYm9sYSB5ID0gYSh4IC0gaCleMiArIGsuXG4gICAqL1xuICBwcml2YXRlIGdldENhdGFwdWx0TWF0aFBvcygpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBlbGV2YXRlZDogYm9vbGVhbiB9IHtcbiAgICBjb25zdCB7IGEsIGgsIGsgfSA9IHRoaXMucGFyYW1zO1xuICAgIGlmIChhIDwgMCAmJiBrID4gMCkge1xuICAgICAgY29uc3QgaW50ZXJjZXB0cyA9IGdldFhJbnRlcmNlcHRzKGEsIGgsIGspO1xuICAgICAgaWYgKGludGVyY2VwdHMpIHtcbiAgICAgICAgY29uc3QgeExlZnQgPSBpbnRlcmNlcHRzWzBdO1xuICAgICAgICBpZiAoeExlZnQgPj0gMC40NSAmJiB4TGVmdCA8PSBNYXRoLm1pbig1LjIsIGggLSAwLjUpKSB7XG4gICAgICAgICAgcmV0dXJuIHsgeDogeExlZnQsIHk6IDAsIGVsZXZhdGVkOiBmYWxzZSB9O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHlBdFN0YXJ0ID0gZXZhbFBhcmFib2xhKGEsIGgsIGssIDAuNyk7XG4gICAgY29uc3QgY2xhbXBlZFkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig4LjgsIHlBdFN0YXJ0KSk7XG4gICAgcmV0dXJuIHsgeDogMC43LCB5OiBjbGFtcGVkWSwgZWxldmF0ZWQ6IGNsYW1wZWRZID4gMC4xNSB9O1xuICB9XG5cbiAgLy8gLS0tLSBQb2ludGVyIERyYWdnaW5nIGZvciBWZXJ0ZXggJiBTdHJldGNoIEhhbmRsZXMgLS0tLVxuXG4gIHByaXZhdGUgb25Qb2ludGVyRG93bihwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZUNyYXRlIHx8IHRoaXMucGVuZGluZ1ZpY3RvcnlUaW1lciA+PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCB2U2NyZWVuID0gdGhpcy5tYXRoVG9TY3JlZW4odGhpcy5wYXJhbXMuaCwgdGhpcy5wYXJhbXMuayk7XG4gICAgY29uc3Qgc01hdGggPSB0aGlzLmdldFN0cmV0Y2hIYW5kbGVNYXRoUG9zKCk7XG4gICAgY29uc3Qgc1NjcmVlbiA9IHRoaXMubWF0aFRvU2NyZWVuKHNNYXRoLngsIE1hdGgubWF4KFdPUkxEX1lfTUlOICsgMC40LCBNYXRoLm1pbihXT1JMRF9ZX01BWCAtIDAuMiwgc01hdGgueSkpKTtcblxuICAgIGNvbnN0IGRpc3RWID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgdlNjcmVlbi54LCB2U2NyZWVuLnkpO1xuICAgIGNvbnN0IGRpc3RTID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgc1NjcmVlbi54LCBzU2NyZWVuLnkpO1xuXG4gICAgY29uc3QgaGl0UmFkaXVzID0gMzg7IC8vIEdlbmVyb3VzID49IDc2cHggdG91Y2ggZGlhbWV0ZXJcbiAgICBpZiAoZGlzdFYgPD0gaGl0UmFkaXVzICYmIGRpc3RWIDw9IGRpc3RTKSB7XG4gICAgICB0aGlzLmRyYWdnaW5nSGFuZGxlID0gJ3ZlcnRleCc7XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5yZWRyYXdEeW5hbWljKCk7XG4gICAgfSBlbHNlIGlmIChkaXN0UyA8PSBoaXRSYWRpdXMpIHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdIYW5kbGUgPSAnc3RyZXRjaCc7XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5yZWRyYXdEeW5hbWljKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nSGFuZGxlIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuXG4gICAgY29uc3QgbSA9IHRoaXMuc2NyZWVuVG9NYXRoKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICBpZiAodGhpcy5kcmFnZ2luZ0hhbmRsZSA9PT0gJ3ZlcnRleCcpIHtcbiAgICAgIGNvbnN0IG5ld0ggPSByb3VuZFRvKG0ueCwgMC4yNSk7XG4gICAgICBjb25zdCBuZXdLID0gcm91bmRUbyhtLnksIDAuMjUpO1xuICAgICAgdGhpcy5zZXRQYXJhbXMoeyBoOiBuZXdILCBrOiBuZXdLIH0sICdkcmFnJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmRyYWdnaW5nSGFuZGxlID09PSAnc3RyZXRjaCcpIHtcbiAgICAgIC8vIHkgPSBhICogKGR4KV4yICsgayAgPT4gIGEgPSAoeSAtIGspIC8gNFxuICAgICAgY29uc3QgcmF3QSA9IChtLnkgLSB0aGlzLnBhcmFtcy5rKSAvIDQ7XG4gICAgICBjb25zdCBuZXdBID0gcm91bmRUbyhyYXdBLCAwLjA1KTtcbiAgICAgIHRoaXMuc2V0UGFyYW1zKHsgYTogbmV3QSB9LCAnZHJhZycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZHJhZ2dpbmdIYW5kbGUpIHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdIYW5kbGUgPSBudWxsO1xuICAgICAgdGhpcy5yZWRyYXdEeW5hbWljKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLSBMYXlvdXQgJiBSZW5kZXJpbmcgLS0tLVxuXG4gIHByaXZhdGUgb25SZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dEFsbChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZE9ic3RhY2xlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGlyZVNwcml0ZXMpIHMuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFyY2hTcHJpdGVzKSBhLmRlc3Ryb3koKTtcbiAgICB0aGlzLnNwaXJlU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuYXJjaFNwcml0ZXMgPSBbXTtcblxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBmb3IgKGNvbnN0IF9zcGlyZSBvZiBsZXZlbC5zcGlyZXMpIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyb2NrX3NwaXJlJykuc2V0T3JpZ2luKDAuNSwgMC45OSkuc2V0RGVwdGgoNSk7XG4gICAgICB0aGlzLnNwaXJlU3ByaXRlcy5wdXNoKHNwcik7XG4gICAgfVxuICAgIGlmIChsZXZlbC5hcmNoZXMpIHtcbiAgICAgIGZvciAoY29uc3QgX2FyY2ggb2YgbGV2ZWwuYXJjaGVzKSB7XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyb2NrX3NwaXJlJykuc2V0T3JpZ2luKDAuNSwgMC45OSkuc2V0RmxpcFkodHJ1ZSkuc2V0RGVwdGgoNSk7XG4gICAgICAgIHRoaXMuYXJjaFNwcml0ZXMucHVzaChzcHIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QWxsKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnU2t5KSByZXR1cm47XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIHNreSBjb3Zlci1maXRcbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gMjA0OCwgaGVpZ2h0IC8gMTAyNCk7XG4gICAgdGhpcy5iZ1NreS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShza3lTY2FsZSk7XG5cbiAgICAvLyAyLiBDb21wdXRlIHNhZmUgcGxvdCBtYXJnaW5zIGZvciB0b3AgSFVEIGFuZCBib3R0b20gY29udHJvbCBkZWNrXG4gICAgY29uc3QgaXNTaG9ydCA9IGhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCBpc05hcnJvdyA9IHdpZHRoIDwgOTAwO1xuICAgIGNvbnN0IHRvcE1hcmdpbiA9IGlzU2hvcnQgPyA1MCA6IDY2O1xuICAgIGNvbnN0IGJvdHRvbU1hcmdpbiA9IGlzU2hvcnQgPyA3OCA6IGlzTmFycm93ID8gMTI4IDogOTY7XG4gICAgY29uc3Qgc2lkZU1hcmdpbiA9IGlzTmFycm93ID8gMjQgOiA0NDtcblxuICAgIHRoaXMucGxvdExlZnQgPSBzaWRlTWFyZ2luO1xuICAgIHRoaXMucGxvdFJpZ2h0ID0gTWF0aC5tYXgodGhpcy5wbG90TGVmdCArIDI0MCwgd2lkdGggLSBzaWRlTWFyZ2luKTtcbiAgICB0aGlzLnBsb3RUb3AgPSB0b3BNYXJnaW47XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoZWlnaHQgLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuICAgIGNvbnN0IGdyb3VuZEZyYWMgPSAwLjg4OyAvLyB5ID0gMCBzaXRzIG5lYXIgYm90dG9tIG9mIHBsYXkgYXJlYVxuICAgIHRoaXMucGxvdEJvdHRvbSA9IHRvcE1hcmdpbiArIGF2YWlsSCAqIGdyb3VuZEZyYWM7XG5cbiAgICB0aGlzLnVuaXRYID0gKHRoaXMucGxvdFJpZ2h0IC0gdGhpcy5wbG90TGVmdCkgLyAoV09STERfWF9NQVggLSBXT1JMRF9YX01JTik7XG4gICAgdGhpcy51bml0WSA9ICh0aGlzLnBsb3RCb3R0b20gLSB0aGlzLnBsb3RUb3ApIC8gKFdPUkxEX1lfTUFYIC0gMCk7XG5cbiAgICAvLyAzLiBQaW5lIHJpZGdlIHRyZWVsaW5lIGFuY2hvcmVkIHNvZnRseSBhbG9uZyB0aGUgdmFsbGV5IGZsb29yIGhvcml6b25cbiAgICBjb25zdCBwaW5lSCA9IE1hdGgubWluKGhlaWdodCAqIDAuMzQsIDIzMCk7XG4gICAgY29uc3QgcGluZVNjYWxlID0gcGluZUggLyAxMDI0O1xuICAgIHRoaXMuYmdQaW5lXG4gICAgICAuc2V0UG9zaXRpb24oMCwgdGhpcy5wbG90Qm90dG9tICsgMjQpXG4gICAgICAuc2V0U2l6ZSh3aWR0aCAvIHBpbmVTY2FsZSwgMTAyNClcbiAgICAgIC5zZXRTY2FsZShwaW5lU2NhbGUpO1xuXG4gICAgLy8gNC4gVmFsbGV5IGZsb29yIHRlcnJhaW4gJiBsYXVuY2ggcmFpbFxuICAgIHRoaXMuZHJhd1RlcnJhaW4od2lkdGgsIGhlaWdodCk7XG5cbiAgICAvLyA1LiBDb29yZGluYXRlIGdyaWQgJiBheGlzIGxhYmVsc1xuICAgIHRoaXMuZHJhd0dyaWQoKTtcblxuICAgIC8vIDYuIFBvc2l0aW9uIHJvY2sgc3BpcmVzICYgYXJjaGVzIGFjY3VyYXRlbHkgdXNpbmcgcm9ja19zcGlyZS5wbmcgb3BhcXVlIGJvZHkgYm91bmRzICgxOTV4MzgwKVxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBsZXZlbC5zcGlyZXMuZm9yRWFjaCgoc3BpcmUsIGkpID0+IHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuc3BpcmVTcHJpdGVzW2ldO1xuICAgICAgaWYgKCFzcHIpIHJldHVybjtcbiAgICAgIGNvbnN0IGJhc2UgPSB0aGlzLm1hdGhUb1NjcmVlbihzcGlyZS54LCAwKTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IChzcGlyZS53aWR0aCAqIHRoaXMudW5pdFgpIC8gMTk1O1xuICAgICAgY29uc3Qgc2NhbGVZID0gKHNwaXJlLmhlaWdodCAqIHRoaXMudW5pdFkpIC8gMzgwO1xuICAgICAgc3ByLnNldFBvc2l0aW9uKGJhc2UueCwgYmFzZS55ICsgNCkuc2V0U2NhbGUoc2NhbGVYLCBzY2FsZVkpO1xuICAgIH0pO1xuXG4gICAgaWYgKGxldmVsLmFyY2hlcykge1xuICAgICAgbGV2ZWwuYXJjaGVzLmZvckVhY2goKGFyY2gsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgc3ByID0gdGhpcy5hcmNoU3ByaXRlc1tpXTtcbiAgICAgICAgaWYgKCFzcHIpIHJldHVybjtcbiAgICAgICAgY29uc3QgdG9wU2NyZWVuID0gdGhpcy5tYXRoVG9TY3JlZW4oYXJjaC54LCBhcmNoLnRvcFkpO1xuICAgICAgICBjb25zdCBoVW5pdHMgPSBhcmNoLnRvcFkgLSBhcmNoLmJvdHRvbVk7XG4gICAgICAgIGNvbnN0IHNjYWxlWCA9IChhcmNoLndpZHRoICogdGhpcy51bml0WCkgLyAxOTU7XG4gICAgICAgIGNvbnN0IHNjYWxlWSA9IChoVW5pdHMgKiB0aGlzLnVuaXRZKSAvIDM4MDtcbiAgICAgICAgc3ByLnNldFBvc2l0aW9uKHRvcFNjcmVlbi54LCB0b3BTY3JlZW4ueSAtIDQpLnNldFNjYWxlKHNjYWxlWCwgc2NhbGVZKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDcuIFBvc2l0aW9uIGNhbXAsIGNhdGFwdWx0LCBjcmF0ZSBzaXplXG4gICAgdGhpcy5wb3NpdGlvbkNhbXAoKTtcbiAgICB0aGlzLnBvc2l0aW9uQ2F0YXB1bHQoKTtcblxuICAgIGNvbnN0IGNyYXRlU2l6ZSA9IE1hdGgubWF4KDI0LCBNYXRoLm1pbig0NCwgdGhpcy51bml0WCAqIDAuNTQpKTtcbiAgICB0aGlzLmNyYXRlU3ByaXRlLnNldERpc3BsYXlTaXplKGNyYXRlU2l6ZSwgY3JhdGVTaXplKTtcblxuICAgIC8vIDguIERyYXcgbGl2ZSBwYXJhYm9sYSAmIGhhbmRsZXNcbiAgICB0aGlzLnJlZHJhd0R5bmFtaWMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RlcnJhaW4od2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRlcnJhaW5HZnguY2xlYXIoKTtcbiAgICBjb25zdCB5MCA9IHRoaXMucGxvdEJvdHRvbTtcblxuICAgIC8vIERlZXAgc2xhdGUgdmFsbGV5IGJlZHJvY2sgYmVuZWF0aCB5ID0gMFxuICAgIHRoaXMudGVycmFpbkdmeC5maWxsU3R5bGUoMHgxYjJkMzgsIDEpO1xuICAgIHRoaXMudGVycmFpbkdmeC5maWxsUmVjdCgwLCB5MCwgd2lkdGgsIGhlaWdodCAtIHkwKTtcblxuICAgIC8vIFJpY2ggYWxwaW5lIHNvaWwgJiBzdW5saXQgZ3Jhc3MgcmlkZ2UgYWxvbmcgeSA9IDBcbiAgICB0aGlzLnRlcnJhaW5HZnguZmlsbFN0eWxlKDB4MmM0YjQzLCAxKTtcbiAgICB0aGlzLnRlcnJhaW5HZnguZmlsbFJlY3QoMCwgeTAsIHdpZHRoLCAxNik7XG4gICAgdGhpcy50ZXJyYWluR2Z4LmZpbGxTdHlsZSgweDRmN2Q1NywgMSk7XG4gICAgdGhpcy50ZXJyYWluR2Z4LmZpbGxSZWN0KDAsIHkwIC0gMiwgd2lkdGgsIDYpO1xuXG4gICAgLy8gV29vZGVuICYgYnJhc3MgbGF1bmNoIHRyYWNrIHJhaWwgb24gdGhlIGxlZnQgKHggPSAwIHRvIDUuNClcbiAgICBjb25zdCByYWlsU3RhcnQgPSB0aGlzLm1hdGhUb1NjcmVlbigwLjIsIDApO1xuICAgIGNvbnN0IHJhaWxFbmQgPSB0aGlzLm1hdGhUb1NjcmVlbig1LjQsIDApO1xuICAgIHRoaXMudGVycmFpbkdmeC5maWxsU3R5bGUoMHg1MjM3MjMsIDEpO1xuICAgIHRoaXMudGVycmFpbkdmeC5maWxsUmVjdChyYWlsU3RhcnQueCwgeTAgLSA0LCByYWlsRW5kLnggLSByYWlsU3RhcnQueCwgOCk7XG4gICAgdGhpcy50ZXJyYWluR2Z4LmZpbGxTdHlsZSgweGQ4YTY0NSwgMC45KTtcbiAgICB0aGlzLnRlcnJhaW5HZnguZmlsbFJlY3QocmFpbFN0YXJ0LngsIHkwIC0gNCwgcmFpbEVuZC54IC0gcmFpbFN0YXJ0LngsIDIuNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMuZ3JpZExhYmVscykgbGJsLmRlc3Ryb3koKTtcbiAgICB0aGlzLmdyaWRMYWJlbHMgPSBbXTtcblxuICAgIC8vIFN1YnRsZSB0cmFuc2x1Y2VudCBncmlkIGxpbmVzXG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gV09STERfWF9NQVg7IHgrKykge1xuICAgICAgY29uc3QgcFRvcCA9IHRoaXMubWF0aFRvU2NyZWVuKHgsIDEwKTtcbiAgICAgIGNvbnN0IHBCb3QgPSB0aGlzLm1hdGhUb1NjcmVlbih4LCAwKTtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSB4ICUgMiA9PT0gMDtcbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoaXNNYWpvciA/IDEuMiA6IDAuOCwgMHhmZmZmZmYsIGlzTWFqb3IgPyAwLjIyIDogMC4xKTtcbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2VlbihwVG9wLngsIHBUb3AueSwgcEJvdC54LCBwQm90LnkpO1xuXG4gICAgICBpZiAoaXNNYWpvcikge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChwQm90LngsIHBCb3QueSArIDcsIFN0cmluZyh4KSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNkOGU5ZjInLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzEwMWQyNicsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgICAuc2V0RGVwdGgoNCk7XG4gICAgICAgIHRoaXMuZ3JpZExhYmVscy5wdXNoKHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IDEwOyB5KyspIHtcbiAgICAgIGNvbnN0IHBMID0gdGhpcy5tYXRoVG9TY3JlZW4oMCwgeSk7XG4gICAgICBjb25zdCBwUiA9IHRoaXMubWF0aFRvU2NyZWVuKFdPUkxEX1hfTUFYLCB5KTtcbiAgICAgIGNvbnN0IGlzQXhpcyA9IHkgPT09IDA7XG4gICAgICBjb25zdCBpc01ham9yID0geSAlIDIgPT09IDA7XG4gICAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKFxuICAgICAgICBpc0F4aXMgPyAyLjIgOiBpc01ham9yID8gMS4yIDogMC44LFxuICAgICAgICBpc0F4aXMgPyAweGY2ZDU3YSA6IDB4ZmZmZmZmLFxuICAgICAgICBpc0F4aXMgPyAwLjcyIDogaXNNYWpvciA/IDAuMjIgOiAwLjFcbiAgICAgICk7XG4gICAgICB0aGlzLmdyaWRHZngubGluZUJldHdlZW4ocEwueCwgcEwueSwgcFIueCwgcFIueSk7XG5cbiAgICAgIGlmICh5ID4gMCAmJiBpc01ham9yKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHBMLnggLSA4LCBwTC55LCBTdHJpbmcoeSksIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZDhlOWYyJyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMxMDFkMjYnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAgICAgLnNldERlcHRoKDQpO1xuICAgICAgICB0aGlzLmdyaWRMYWJlbHMucHVzaCh0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBZLWF4aXMgbGluZSAoeCA9IDApXG4gICAgY29uc3QgeUF4aXNUb3AgPSB0aGlzLm1hdGhUb1NjcmVlbigwLCAxMC4yKTtcbiAgICBjb25zdCB5QXhpc0JvdCA9IHRoaXMubWF0aFRvU2NyZWVuKDAsIDApO1xuICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMi4yLCAweGY2ZDU3YSwgMC43Mik7XG4gICAgdGhpcy5ncmlkR2Z4LmxpbmVCZXR3ZWVuKHlBeGlzVG9wLngsIHlBeGlzVG9wLnksIHlBeGlzQm90LngsIHlBeGlzQm90LnkpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvbkNhbXAoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbXBTcHJpdGUpIHJldHVybjtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgcG9zID0gdGhpcy5tYXRoVG9TY3JlZW4odGhpcy5jYW1wWCwgMCk7XG4gICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgubWF4KDc2LCBsZXZlbC5kcm9wWm9uZS5oYWxmV2lkdGggKiAyICogdGhpcy51bml0WCAqIDAuOTIpO1xuICAgIC8vIGNhbXAucG5nIG9wYXF1ZSBib2R5IHdpZHRoIGlzIDMzOCBvdXQgb2YgNTEyXG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbigwLjQ1LCB0YXJnZXRXIC8gMzM4KTtcbiAgICB0aGlzLmNhbXBTcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55ICsgNCkuc2V0U2NhbGUoc2NhbGUpO1xuXG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gbGV2ZWwuZHJvcFpvbmUuZXhhY3RMYWJlbFxuICAgICAgPyBgVEFSR0VUICR7bGV2ZWwuZHJvcFpvbmUuZXhhY3RMYWJlbH1gXG4gICAgICA6IGxldmVsLmRyb3Bab25lLmRyaWZ0QW1wXG4gICAgICAgID8gYERSSUZUSU5HIENBTVAgeD0ke2NsZWFuTnVtKHRoaXMuY2FtcFgsIDEpfWBcbiAgICAgICAgOiBgQ0FNUCB4PSR7Y2xlYW5OdW0odGhpcy5jYW1wWCwgMSl9YDtcbiAgICB0aGlzLmNhbXBMYWJlbFxuICAgICAgLnNldFRleHQoYmFkZ2VUZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSAtIDIyNCAqIHNjYWxlIC0gNik7XG4gIH1cblxuICBwcml2YXRlIHBvc2l0aW9uQ2F0YXB1bHQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhdGFwdWx0U3ByaXRlKSByZXR1cm47XG4gICAgY29uc3QgcG9zTWF0aCA9IHRoaXMuZ2V0Q2F0YXB1bHRNYXRoUG9zKCk7XG4gICAgY29uc3QgcG9zID0gdGhpcy5tYXRoVG9TY3JlZW4ocG9zTWF0aC54LCBwb3NNYXRoLnkpO1xuICAgIGNvbnN0IGdyb3VuZCA9IHRoaXMubWF0aFRvU2NyZWVuKHBvc01hdGgueCwgMCk7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCgwLjE2LCBNYXRoLm1pbigwLjMyLCAodGhpcy51bml0WCAqIDEuNDUpIC8gMjgwKSk7XG5cbiAgICAvLyBCcmFzcyBzY2lzc29yLWxpZnQgdG93ZXIgaWYgZWxldmF0ZWQgYWJvdmUgeSA9IDBcbiAgICB0aGlzLmNhdGFwdWx0TGlmdEdmeC5jbGVhcigpO1xuICAgIGlmIChwb3NNYXRoLmVsZXZhdGVkKSB7XG4gICAgICBjb25zdCB0b3BZID0gcG9zLnkgKyAyO1xuICAgICAgY29uc3QgYm90WSA9IGdyb3VuZC55O1xuICAgICAgY29uc3QgY29sVyA9IDI0O1xuICAgICAgdGhpcy5jYXRhcHVsdExpZnRHZngubGluZVN0eWxlKDMsIDB4ZDE5YjM3LCAwLjk1KTtcbiAgICAgIHRoaXMuY2F0YXB1bHRMaWZ0R2Z4LnN0cm9rZVJlY3QocG9zLnggLSBjb2xXIC8gMiwgdG9wWSwgY29sVywgYm90WSAtIHRvcFkpO1xuICAgICAgY29uc3QgcnVuZ3MgPSBNYXRoLm1heCgyLCBNYXRoLmZsb29yKChib3RZIC0gdG9wWSkgLyAyMikpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBydW5nczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHlBID0gdG9wWSArICgoYm90WSAtIHRvcFkpICogaSkgLyBydW5ncztcbiAgICAgICAgY29uc3QgeUIgPSB0b3BZICsgKChib3RZIC0gdG9wWSkgKiAoaSArIDEpKSAvIHJ1bmdzO1xuICAgICAgICB0aGlzLmNhdGFwdWx0TGlmdEdmeC5saW5lQmV0d2Vlbihwb3MueCAtIGNvbFcgLyAyLCB5QSwgcG9zLnggKyBjb2xXIC8gMiwgeUIpO1xuICAgICAgICB0aGlzLmNhdGFwdWx0TGlmdEdmeC5saW5lQmV0d2Vlbihwb3MueCArIGNvbFcgLyAyLCB5QSwgcG9zLnggLSBjb2xXIC8gMiwgeUIpO1xuICAgICAgfVxuICAgICAgdGhpcy5jYXRhcHVsdExpZnRHZnguZmlsbFN0eWxlKDB4NGYzNTIxLCAxKTtcbiAgICAgIHRoaXMuY2F0YXB1bHRMaWZ0R2Z4LmZpbGxSZWN0KHBvcy54IC0gMzYsIHRvcFkgLSA0LCA3MiwgOCk7XG4gICAgfVxuXG4gICAgY29uc3QgcmVjb2lsU2hpZnQgPSB0aGlzLmNhdGFwdWx0UmVjb2lsICogNjtcbiAgICBjb25zdCByZWNvaWxUaWx0ID0gLXRoaXMuY2F0YXB1bHRSZWNvaWwgKiAwLjE0O1xuICAgIHRoaXMuY2F0YXB1bHRTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihwb3MueCAtIHJlY29pbFNoaWZ0LCBwb3MueSArIDQpXG4gICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAuc2V0Um90YXRpb24ocmVjb2lsVGlsdCk7XG5cbiAgICAvLyBFbmdpbmVlciBzdGFuZHMgYmVzaWRlIHRoZSBjYXRhcHVsdCBvbiB0aGUgdmFsbGV5IGZsb29yXG4gICAgY29uc3QgZW5nU2NhbGUgPSBNYXRoLm1heCgwLjE1LCBNYXRoLm1pbigwLjI4LCAodGhpcy51bml0WSAqIDEuNDUpIC8gMjMzKSk7XG4gICAgY29uc3QgZW5nWCA9IE1hdGgubWF4KHRoaXMucGxvdExlZnQgKyAxOCwgcG9zLnggLSAxNDAgKiBzY2FsZSAtIDE4KTtcbiAgICB0aGlzLmVuZ2luZWVyU3ByaXRlLnNldFBvc2l0aW9uKGVuZ1gsIGdyb3VuZC55ICsgMikuc2V0U2NhbGUoZW5nU2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdEeW5hbWljKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wYXJhYm9sYUdmeCB8fCAhdGhpcy5oYW5kbGVHZngpIHJldHVybjtcbiAgICB0aGlzLnBhcmFib2xhR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5oYW5kbGVHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHsgYSwgaCwgayB9ID0gdGhpcy5wYXJhbXM7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGlzRG93bndhcmQgPSBhIDwgMDtcblxuICAgIC8vIDEuIFVwZGF0ZSBjYXRhcHVsdCBwb3NpdGlvbiBhbG9uZyBsYXVuY2ggcmFpbFxuICAgIHRoaXMucG9zaXRpb25DYXRhcHVsdCgpO1xuXG4gICAgLy8gMi4gRHJhdyBnbG93aW5nIGRyb3Atem9uZSBsYW5kaW5nIHBhZCBzdHJpcCBvbiB5ID0gMFxuICAgIGNvbnN0IGR6TGVmdCA9IHRoaXMubWF0aFRvU2NyZWVuKHRoaXMuY2FtcFggLSBsZXZlbC5kcm9wWm9uZS5oYWxmV2lkdGgsIDApO1xuICAgIGNvbnN0IGR6UmlnaHQgPSB0aGlzLm1hdGhUb1NjcmVlbih0aGlzLmNhbXBYICsgbGV2ZWwuZHJvcFpvbmUuaGFsZldpZHRoLCAwKTtcbiAgICB0aGlzLnBhcmFib2xhR2Z4LmZpbGxTdHlsZSgweDM4YzliNCwgMC4yOCk7XG4gICAgdGhpcy5wYXJhYm9sYUdmeC5maWxsUm91bmRlZFJlY3QoZHpMZWZ0LngsIHRoaXMucGxvdEJvdHRvbSAtIDgsIGR6UmlnaHQueCAtIGR6TGVmdC54LCAxMiwgNCk7XG4gICAgdGhpcy5wYXJhYm9sYUdmeC5saW5lU3R5bGUoMi41LCAweDYyZjVkZiwgMC45NSk7XG4gICAgdGhpcy5wYXJhYm9sYUdmeC5zdHJva2VSb3VuZGVkUmVjdChkekxlZnQueCwgdGhpcy5wbG90Qm90dG9tIC0gOCwgZHpSaWdodC54IC0gZHpMZWZ0LngsIDEyLCA0KTtcblxuICAgIC8vIEV4YWN0IGNlbnRlciB0YXJnZXQgdGlja1xuICAgIGNvbnN0IGR6TWlkID0gdGhpcy5tYXRoVG9TY3JlZW4odGhpcy5jYW1wWCwgMCk7XG4gICAgdGhpcy5wYXJhYm9sYUdmeC5saW5lU3R5bGUoMiwgMHhmZmNmNDAsIDEpO1xuICAgIHRoaXMucGFyYWJvbGFHZngubGluZUJldHdlZW4oZHpNaWQueCwgdGhpcy5wbG90Qm90dG9tIC0gMTQsIGR6TWlkLngsIHRoaXMucGxvdEJvdHRvbSArIDYpO1xuXG4gICAgLy8gMy4gRHJhdyBjcmlzcCBkYXNoZWQgcGFyYWJvbGEgeSA9IGEoeCAtIGgpXjIgKyBrXG4gICAgY29uc3QgY3VydmVDb2xvciA9IGlzRG93bndhcmQgPyAweGZmZTA2NiA6IDB4ZmY3ODU0O1xuICAgIGNvbnN0IHN0ZXBYID0gMC4wODtcbiAgICBsZXQgZGFzaERpc3QgPSAwO1xuICAgIGxldCBwcmV2U2NyZWVuOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICAgIGZvciAobGV0IHggPSBXT1JMRF9YX01JTjsgeCA8PSBXT1JMRF9YX01BWDsgeCArPSBzdGVwWCkge1xuICAgICAgY29uc3QgeSA9IGV2YWxQYXJhYm9sYShhLCBoLCBrLCB4KTtcbiAgICAgIGNvbnN0IGluQm91bmRzID0geSA+PSBXT1JMRF9ZX01JTiAmJiB5IDw9IFdPUkxEX1lfTUFYICsgMC41O1xuICAgICAgaWYgKCFpbkJvdW5kcykge1xuICAgICAgICBwcmV2U2NyZWVuID0gbnVsbDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBjdXIgPSB0aGlzLm1hdGhUb1NjcmVlbih4LCB5KTtcbiAgICAgIGlmIChwcmV2U2NyZWVuKSB7XG4gICAgICAgIGNvbnN0IHNlZ0xlbiA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHJldlNjcmVlbi54LCBwcmV2U2NyZWVuLnksIGN1ci54LCBjdXIueSk7XG4gICAgICAgIGNvbnN0IGRyYXdPbiA9IE1hdGguZmxvb3IoZGFzaERpc3QgLyAxMikgJSAyID09PSAwO1xuICAgICAgICBpZiAoZHJhd09uKSB7XG4gICAgICAgICAgLy8gRGFyayBjb250cmFzdCBoYWxvIGZvciBjcmlzcCBsZWdpYmlsaXR5IG92ZXIgc2t5ICYgbW91bnRhaW5zXG4gICAgICAgICAgdGhpcy5wYXJhYm9sYUdmeC5saW5lU3R5bGUoNS41LCAweDEwMWMyNCwgMC41NSk7XG4gICAgICAgICAgdGhpcy5wYXJhYm9sYUdmeC5saW5lQmV0d2VlbihwcmV2U2NyZWVuLngsIHByZXZTY3JlZW4ueSwgY3VyLngsIGN1ci55KTtcbiAgICAgICAgICB0aGlzLnBhcmFib2xhR2Z4LmxpbmVTdHlsZSgzLCBjdXJ2ZUNvbG9yLCAwLjk2KTtcbiAgICAgICAgICB0aGlzLnBhcmFib2xhR2Z4LmxpbmVCZXR3ZWVuKHByZXZTY3JlZW4ueCwgcHJldlNjcmVlbi55LCBjdXIueCwgY3VyLnkpO1xuICAgICAgICB9XG4gICAgICAgIGRhc2hEaXN0ICs9IHNlZ0xlbjtcbiAgICAgIH1cbiAgICAgIHByZXZTY3JlZW4gPSBjdXI7XG4gICAgfVxuXG4gICAgLy8gNC4gSGlnaGxpZ2h0IHgtaW50ZXJjZXB0cyBvbiB5ID0gMFxuICAgIGNvbnN0IGludGVyY2VwdHMgPSBnZXRYSW50ZXJjZXB0cyhhLCBoLCBrKTtcbiAgICBpZiAoaW50ZXJjZXB0cyAmJiBpc0Rvd253YXJkKSB7XG4gICAgICBjb25zdCBbeDEsIHgyXSA9IGludGVyY2VwdHM7XG4gICAgICBjb25zdCBkcmF3RGlhbW9uZCA9IChteDogbnVtYmVyLCBmaWxsOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKG14IDwgV09STERfWF9NSU4gfHwgbXggPiBXT1JMRF9YX01BWCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBwID0gdGhpcy5tYXRoVG9TY3JlZW4obXgsIDApO1xuICAgICAgICB0aGlzLmhhbmRsZUdmeC5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgICAgIHRoaXMuaGFuZGxlR2Z4LmxpbmVTdHlsZSgyLCAweDEzMjAyYSwgMSk7XG4gICAgICAgIHRoaXMuaGFuZGxlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmhhbmRsZUdmeC5tb3ZlVG8ocC54LCBwLnkgLSA4KTtcbiAgICAgICAgdGhpcy5oYW5kbGVHZngubGluZVRvKHAueCArIDgsIHAueSk7XG4gICAgICAgIHRoaXMuaGFuZGxlR2Z4LmxpbmVUbyhwLngsIHAueSArIDgpO1xuICAgICAgICB0aGlzLmhhbmRsZUdmeC5saW5lVG8ocC54IC0gOCwgcC55KTtcbiAgICAgICAgdGhpcy5oYW5kbGVHZnguY2xvc2VQYXRoKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlR2Z4LmZpbGxQYXRoKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH07XG4gICAgICBkcmF3RGlhbW9uZCh4MSwgMHhmNmQ1N2EpO1xuICAgICAgY29uc3QgaW5DYW1wID0gTWF0aC5hYnMoeDIgLSB0aGlzLmNhbXBYKSA8PSBsZXZlbC5kcm9wWm9uZS5oYWxmV2lkdGg7XG4gICAgICBkcmF3RGlhbW9uZCh4MiwgaW5DYW1wID8gMHgzOGYyYzggOiAweGZmY2Y0MCk7XG5cbiAgICAgIGlmICh4MiA+PSBXT1JMRF9YX01JTiAmJiB4MiA8PSBXT1JMRF9YX01BWCkge1xuICAgICAgICBjb25zdCBwMiA9IHRoaXMubWF0aFRvU2NyZWVuKHgyLCAwKTtcbiAgICAgICAgdGhpcy5pbnRlcmNlcHRMYWJlbFxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgICAgLnNldFRleHQoYHhcdTIwODI9JHtmb3JtYXROdW0oeDIpfWApXG4gICAgICAgICAgLnNldENvbG9yKGluQ2FtcCA/ICcjNzhmZmU0JyA6ICcjZmZlNThmJylcbiAgICAgICAgICAuc2V0UG9zaXRpb24oXG4gICAgICAgICAgICBNYXRoLm1heCh0aGlzLnBsb3RMZWZ0ICsgMzYsIE1hdGgubWluKHRoaXMucGxvdFJpZ2h0IC0gMzYsIHAyLngpKSxcbiAgICAgICAgICAgIHAyLnkgKyAyMlxuICAgICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmludGVyY2VwdExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmludGVyY2VwdExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDUuIFZlcnRleCBIYW5kbGUgKGgsIGspICYgU3RyZXRjaCBIYW5kbGUgKGEpXG4gICAgY29uc3QgdlNjcmVlbiA9IHRoaXMubWF0aFRvU2NyZWVuKGgsIGspO1xuICAgIGNvbnN0IHNNYXRoID0gdGhpcy5nZXRTdHJldGNoSGFuZGxlTWF0aFBvcygpO1xuICAgIGNvbnN0IGNsYW1wZWRTWSA9IE1hdGgubWF4KFdPUkxEX1lfTUlOICsgMC40LCBNYXRoLm1pbihXT1JMRF9ZX01BWCAtIDAuMiwgc01hdGgueSkpO1xuICAgIGNvbnN0IHNTY3JlZW4gPSB0aGlzLm1hdGhUb1NjcmVlbihzTWF0aC54LCBjbGFtcGVkU1kpO1xuXG4gICAgLy8gRGFzaGVkIGd1aWRlIGJyYWNrZXQgY29ubmVjdGluZyBWZXJ0ZXggKGgsIGspIHRvIFN0cmV0Y2ggSGFuZGxlIChhKVxuICAgIHRoaXMuaGFuZGxlR2Z4LmxpbmVTdHlsZSgxLjgsIDB4MzhjOWI0LCAwLjY1KTtcbiAgICB0aGlzLmhhbmRsZUdmeC5saW5lQmV0d2Vlbih2U2NyZWVuLngsIHZTY3JlZW4ueSwgc1NjcmVlbi54LCB2U2NyZWVuLnkpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmxpbmVCZXR3ZWVuKHNTY3JlZW4ueCwgdlNjcmVlbi55LCBzU2NyZWVuLngsIHNTY3JlZW4ueSk7XG5cbiAgICAvLyBBeGlzIG9mIHN5bW1ldHJ5IHN1YnRsZSB2ZXJ0aWNhbCBndWlkZVxuICAgIHRoaXMuaGFuZGxlR2Z4LmxpbmVTdHlsZSgxLjIsIDB4ZjZkNTdhLCAwLjM1KTtcbiAgICB0aGlzLmhhbmRsZUdmeC5saW5lQmV0d2Vlbih2U2NyZWVuLngsIHZTY3JlZW4ueSwgdlNjcmVlbi54LCB0aGlzLnBsb3RCb3R0b20pO1xuXG4gICAgLy8gVmVydGV4IGJyYXNzIGtub2JcbiAgICBjb25zdCB2UmFkID0gdGhpcy5kcmFnZ2luZ0hhbmRsZSA9PT0gJ3ZlcnRleCcgPyAxNSA6IDEyLjU7XG4gICAgdGhpcy5oYW5kbGVHZnguZmlsbFN0eWxlKDB4MTYyMjJjLCAwLjkpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmZpbGxDaXJjbGUodlNjcmVlbi54LCB2U2NyZWVuLnksIHZSYWQgKyAzKTtcbiAgICB0aGlzLmhhbmRsZUdmeC5maWxsU3R5bGUoMHhmNmQ1N2EsIDEpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmZpbGxDaXJjbGUodlNjcmVlbi54LCB2U2NyZWVuLnksIHZSYWQpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4NmU0NzEwLCAxKTtcbiAgICB0aGlzLmhhbmRsZUdmeC5zdHJva2VDaXJjbGUodlNjcmVlbi54LCB2U2NyZWVuLnksIHZSYWQpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmZpbGxTdHlsZSgweDJkMWUwZCwgMSk7XG4gICAgdGhpcy5oYW5kbGVHZnguZmlsbENpcmNsZSh2U2NyZWVuLngsIHZTY3JlZW4ueSwgNCk7XG5cbiAgICB0aGlzLnZlcnRleExhYmVsXG4gICAgICAuc2V0VGV4dChgVigke2Zvcm1hdE51bShoKX0sICR7Zm9ybWF0TnVtKGspfSlgKVxuICAgICAgLnNldFBvc2l0aW9uKFxuICAgICAgICBNYXRoLm1heCh0aGlzLnBsb3RMZWZ0ICsgNTQsIE1hdGgubWluKHRoaXMucGxvdFJpZ2h0IC0gNTQsIHZTY3JlZW4ueCkpLFxuICAgICAgICBNYXRoLm1heCh0aGlzLnBsb3RUb3AgKyAyNiwgdlNjcmVlbi55IC0gMTgpXG4gICAgICApO1xuXG4gICAgLy8gU3RyZXRjaCAoYSkgdGVhbCBicmFzcyBrbm9iXG4gICAgY29uc3Qgc1JhZCA9IHRoaXMuZHJhZ2dpbmdIYW5kbGUgPT09ICdzdHJldGNoJyA/IDEzLjUgOiAxMTtcbiAgICBjb25zdCBzQ29sb3IgPSBpc0Rvd253YXJkID8gMHgzOGM5YjQgOiAweGZmNzg1NDtcbiAgICB0aGlzLmhhbmRsZUdmeC5maWxsU3R5bGUoMHgxMjIyMmIsIDAuOSk7XG4gICAgdGhpcy5oYW5kbGVHZnguZmlsbENpcmNsZShzU2NyZWVuLngsIHNTY3JlZW4ueSwgc1JhZCArIDMpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmZpbGxTdHlsZShzQ29sb3IsIDEpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmZpbGxDaXJjbGUoc1NjcmVlbi54LCBzU2NyZWVuLnksIHNSYWQpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MGUzYjM4LCAxKTtcbiAgICB0aGlzLmhhbmRsZUdmeC5zdHJva2VDaXJjbGUoc1NjcmVlbi54LCBzU2NyZWVuLnksIHNSYWQpO1xuICAgIHRoaXMuaGFuZGxlR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgdGhpcy5oYW5kbGVHZnguZmlsbENpcmNsZShzU2NyZWVuLngsIHNTY3JlZW4ueSwgMy41KTtcblxuICAgIGNvbnN0IGxhYmVsT25SaWdodCA9IHNTY3JlZW4ueCA8IHRoaXMucGxvdFJpZ2h0IC0gOTY7XG4gICAgdGhpcy5zdHJldGNoTGFiZWxcbiAgICAgIC5zZXRPcmlnaW4obGFiZWxPblJpZ2h0ID8gMCA6IDEsIDAuNSlcbiAgICAgIC5zZXRUZXh0KGBhPSR7Zm9ybWF0TnVtKGEpfWApXG4gICAgICAuc2V0UG9zaXRpb24oc1NjcmVlbi54ICsgKGxhYmVsT25SaWdodCA/IDE4IDogLTE4KSwgc1NjcmVlbi55KTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IFBhcmFib2xhUGFyYW1zIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9YX01JTiA9IDA7XG5leHBvcnQgY29uc3QgV09STERfWF9NQVggPSAxNjtcbmV4cG9ydCBjb25zdCBXT1JMRF9ZX01JTiA9IC0xLjI7XG5leHBvcnQgY29uc3QgV09STERfWV9NQVggPSAxMC42O1xuXG5leHBvcnQgY29uc3QgUEFSQU1fTElNSVRTID0ge1xuICBhTWluOiAtMi4wLFxuICBhTWF4OiAxLjUsXG4gIGhNaW46IDEuMCxcbiAgaE1heDogMTQuNSxcbiAga01pbjogMC4wLFxuICBrTWF4OiA5Ljc1LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIHJvdW5kVG8odmFsdWU6IG51bWJlciwgc3RlcDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodmFsdWUgLyBzdGVwKSAqIHN0ZXA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGVhbk51bSh2YWx1ZTogbnVtYmVyLCBkZWNpbWFscyA9IDIpOiBudW1iZXIge1xuICBjb25zdCBmYWN0b3IgPSBNYXRoLnBvdygxMCwgZGVjaW1hbHMpO1xuICBjb25zdCByb3VuZGVkID0gTWF0aC5yb3VuZCh2YWx1ZSAqIGZhY3RvcikgLyBmYWN0b3I7XG4gIHJldHVybiBPYmplY3QuaXMocm91bmRlZCwgLTApID8gMCA6IHJvdW5kZWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcFBhcmFtcyhwYXJhbXM6IFBhcmFib2xhUGFyYW1zKTogUGFyYWJvbGFQYXJhbXMge1xuICByZXR1cm4ge1xuICAgIGE6IGNsZWFuTnVtKE1hdGgubWF4KFBBUkFNX0xJTUlUUy5hTWluLCBNYXRoLm1pbihQQVJBTV9MSU1JVFMuYU1heCwgcGFyYW1zLmEpKSwgMiksXG4gICAgaDogY2xlYW5OdW0oTWF0aC5tYXgoUEFSQU1fTElNSVRTLmhNaW4sIE1hdGgubWluKFBBUkFNX0xJTUlUUy5oTWF4LCBwYXJhbXMuaCkpLCAyKSxcbiAgICBrOiBjbGVhbk51bShNYXRoLm1heChQQVJBTV9MSU1JVFMua01pbiwgTWF0aC5taW4oUEFSQU1fTElNSVRTLmtNYXgsIHBhcmFtcy5rKSksIDIpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbFBhcmFib2xhKGE6IG51bWJlciwgaDogbnVtYmVyLCBrOiBudW1iZXIsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGR4ID0geCAtIGg7XG4gIHJldHVybiBhICogZHggKiBkeCArIGs7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsUGFyYWJvbGFTbG9wZShhOiBudW1iZXIsIGg6IG51bWJlciwgeDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIDIgKiBhICogKHggLSBoKTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIHNvcnRlZCByZWFsIHgtaW50ZXJjZXB0cyBbeExlZnQsIHhSaWdodF0gd2hlcmUgYSh4IC0gaCleMiArIGsgPSAwLFxuICogb3IgbnVsbCBpZiBubyByZWFsIHJvb3RzIGV4aXN0IChvciBhID09PSAwKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFhJbnRlcmNlcHRzKGE6IG51bWJlciwgaDogbnVtYmVyLCBrOiBudW1iZXIpOiBbbnVtYmVyLCBudW1iZXJdIHwgbnVsbCB7XG4gIGlmIChNYXRoLmFicyhhKSA8IDFlLTYpIHJldHVybiBudWxsO1xuICBjb25zdCByYXRpbyA9IC1rIC8gYTtcbiAgaWYgKHJhdGlvIDwgMCkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHNwYW4gPSBNYXRoLnNxcnQocmF0aW8pO1xuICByZXR1cm4gW2NsZWFuTnVtKGggLSBzcGFuLCAyKSwgY2xlYW5OdW0oaCArIHNwYW4sIDIpXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE51bShuOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBjID0gY2xlYW5OdW0obiwgMik7XG4gIGlmIChOdW1iZXIuaXNJbnRlZ2VyKGMpKSByZXR1cm4gU3RyaW5nKGMpO1xuICByZXR1cm4gYy50b0ZpeGVkKDIpLnJlcGxhY2UoLzAkLywgJycpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RXF1YXRpb24oYTogbnVtYmVyLCBoOiBudW1iZXIsIGs6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGFjID0gY2xlYW5OdW0oYSwgMik7XG4gIGNvbnN0IGhjID0gY2xlYW5OdW0oaCwgMik7XG4gIGNvbnN0IGtjID0gY2xlYW5OdW0oaywgMik7XG5cbiAgbGV0IGFTdHIgPSBmb3JtYXROdW0oYWMpO1xuICBpZiAoYWMgPT09IDEpIGFTdHIgPSAnJztcbiAgZWxzZSBpZiAoYWMgPT09IC0xKSBhU3RyID0gJy0nO1xuXG4gIGxldCBoUGFydDogc3RyaW5nO1xuICBpZiAoaGMgPT09IDApIHtcbiAgICBoUGFydCA9ICd4XHUwMEIyJztcbiAgfSBlbHNlIGlmIChoYyA+IDApIHtcbiAgICBoUGFydCA9IGAoeCAtICR7Zm9ybWF0TnVtKGhjKX0pXHUwMEIyYDtcbiAgfSBlbHNlIHtcbiAgICBoUGFydCA9IGAoeCArICR7Zm9ybWF0TnVtKE1hdGguYWJzKGhjKSl9KVx1MDBCMmA7XG4gIH1cblxuICBsZXQga1BhcnQgPSAnJztcbiAgaWYgKGtjID4gMCkge1xuICAgIGtQYXJ0ID0gYCArICR7Zm9ybWF0TnVtKGtjKX1gO1xuICB9IGVsc2UgaWYgKGtjIDwgMCkge1xuICAgIGtQYXJ0ID0gYCAtICR7Zm9ybWF0TnVtKE1hdGguYWJzKGtjKSl9YDtcbiAgfVxuXG4gIGlmIChhYyA9PT0gMCkge1xuICAgIHJldHVybiBgeSA9ICR7Zm9ybWF0TnVtKGtjKX1gO1xuICB9XG5cbiAgcmV0dXJuIGB5ID0gJHthU3RyfSR7aFBhcnR9JHtrUGFydH1gO1xufVxuXG4vKipcbiAqIFBhcnNlcyB2ZXJ0ZXgtZm9ybSBxdWFkcmF0aWMgZXF1YXRpb25zIHN1Y2ggYXM6XG4gKiAgIHkgPSAtMC4yNSh4IC0gNileMiArIDZcbiAqICAgeSA9IC0oeCAtIDUpXHUwMEIyICsgNC41XG4gKiAgIDAuNSh4ICsgMileMiAtIDFcbiAqICAgeSA9IC0wLjN4XjIgKyA4XG4gKiAgIHkgPSA1XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUVxdWF0aW9uKHJhdzogc3RyaW5nKTogUGFyYWJvbGFQYXJhbXMgfCBudWxsIHtcbiAgbGV0IHMgPSByYXcudHJpbSgpLnRvTG93ZXJDYXNlKCk7XG4gIGlmICghcykgcmV0dXJuIG51bGw7XG5cbiAgLy8gTm9ybWFsaXplIHVuaWNvZGUgbWludXMvc3VwZXJzY3JpcHRzIGFuZCByZW1vdmUgd2hpdGVzcGFjZVxuICBzID0gc1xuICAgIC5yZXBsYWNlKC9bXHUyMjEyXHUyMDEzXHUyMDE0XS9nLCAnLScpXG4gICAgLnJlcGxhY2UoL1x1MDBCMi9nLCAnXjInKVxuICAgIC5yZXBsYWNlKC9cXHMrL2csICcnKVxuICAgIC5yZXBsYWNlKC9eeT0vLCAnJylcbiAgICAucmVwbGFjZSgvXmZcXCh4XFwpPS8sICcnKTtcblxuICBpZiAoIXMpIHJldHVybiBudWxsO1xuXG4gIC8vIENhc2UgMTogQ29uc3RhbnQgaG9yaXpvbnRhbCBsaW5lIHkgPSBrXG4gIGlmICgvXlsrLV0/XFxkKlxcLj9cXGQrJC8udGVzdChzKSkge1xuICAgIGNvbnN0IGsgPSBwYXJzZUZsb2F0KHMpO1xuICAgIGlmICghTnVtYmVyLmlzRmluaXRlKGspKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gY2xhbXBQYXJhbXMoeyBhOiAwLCBoOiA2LCBrIH0pO1xuICB9XG5cbiAgLy8gQ2FzZSAyOiBhKHggLSBoKV4yICsgayAod2l0aCBvcHRpb25hbCBhLCBvcHRpb25hbCAqICwgb3B0aW9uYWwgK2spXG4gIGNvbnN0IHBhcmVuTWF0Y2ggPSBzLm1hdGNoKFxuICAgIC9eKFsrLV0/KD86XFxkK1xcLj9cXGQqfFxcLlxcZCspPyk/XFwqPyhcXCh4KFsrLV0oPzpcXGQrXFwuP1xcZCp8XFwuXFxkKykpP1xcKSlcXF4yKFsrLV0oPzpcXGQrXFwuP1xcZCp8XFwuXFxkKykpPyQvXG4gICk7XG4gIGlmIChwYXJlbk1hdGNoKSB7XG4gICAgY29uc3QgWywgYVJhdywgLCBoUmF3LCBrUmF3XSA9IHBhcmVuTWF0Y2g7XG4gICAgbGV0IGEgPSAxO1xuICAgIGlmIChhUmF3ID09PSAnLScgfHwgYVJhdyA9PT0gJy0xJykgYSA9IC0xO1xuICAgIGVsc2UgaWYgKGFSYXcgPT09ICcnIHx8IGFSYXcgPT09ICcrJyB8fCBhUmF3ID09PSB1bmRlZmluZWQpIGEgPSAxO1xuICAgIGVsc2UgYSA9IHBhcnNlRmxvYXQoYVJhdyk7XG5cbiAgICAvLyBJbnNpZGUgKHggLSBoKTogaWYgc3RyaW5nIGlzIFwiLTZcIiwgdGhlbiBoID0gKzY7IGlmIFwiKzJcIiwgdGhlbiBoID0gLTJcbiAgICBjb25zdCBoID0gaFJhdyA/IC1wYXJzZUZsb2F0KGhSYXcpIDogMDtcbiAgICBjb25zdCBrID0ga1JhdyA/IHBhcnNlRmxvYXQoa1JhdykgOiAwO1xuXG4gICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUoYSkgfHwgIU51bWJlci5pc0Zpbml0ZShoKSB8fCAhTnVtYmVyLmlzRmluaXRlKGspKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gY2xhbXBQYXJhbXMoeyBhLCBoLCBrIH0pO1xuICB9XG5cbiAgLy8gQ2FzZSAzOiBheF4yICsgayAoaCA9IDApXG4gIGNvbnN0IHNpbXBsZU1hdGNoID0gcy5tYXRjaCgvXihbKy1dPyg/OlxcZCtcXC4/XFxkKnxcXC5cXGQrKT8pP1xcKj94XFxeMihbKy1dKD86XFxkK1xcLj9cXGQqfFxcLlxcZCspKT8kLyk7XG4gIGlmIChzaW1wbGVNYXRjaCkge1xuICAgIGNvbnN0IFssIGFSYXcsIGtSYXddID0gc2ltcGxlTWF0Y2g7XG4gICAgbGV0IGEgPSAxO1xuICAgIGlmIChhUmF3ID09PSAnLScpIGEgPSAtMTtcbiAgICBlbHNlIGlmIChhUmF3ID09PSAnJyB8fCBhUmF3ID09PSAnKycgfHwgYVJhdyA9PT0gdW5kZWZpbmVkKSBhID0gMTtcbiAgICBlbHNlIGEgPSBwYXJzZUZsb2F0KGFSYXcpO1xuXG4gICAgY29uc3QgayA9IGtSYXcgPyBwYXJzZUZsb2F0KGtSYXcpIDogMDtcbiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZShhKSB8fCAhTnVtYmVyLmlzRmluaXRlKGspKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gY2xhbXBQYXJhbXMoeyBhLCBoOiAwLCBrIH0pO1xuICB9XG5cbiAgcmV0dXJuIG51bGw7XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdQaW5lIFJpZGdlIFBhc3MnLFxuICAgIHN1YnRpdGxlOiAnRHJhZyBWZXJ0ZXggKGgsIGspIG92ZXIgdGhlIHNwaXJlIHRvIHN1cHBseSB0aGUgY2FtcCcsXG4gICAgaW5pdGlhbDogeyBhOiAtMC4yNSwgaDogNS4wLCBrOiAzLjUgfSxcbiAgICBzcGlyZXM6IFtcbiAgICAgIHsgeDogNi41LCB3aWR0aDogMS4xNSwgaGVpZ2h0OiA0LjQgfSxcbiAgICBdLFxuICAgIGRyb3Bab25lOiB7XG4gICAgICB4Q2VudGVyOiAxMS40LFxuICAgICAgaGFsZldpZHRoOiAxLjMsXG4gICAgfSxcbiAgICBoaW50OiAnRHJhZyB0aGUgZ29sZCBWZXJ0ZXgga25vYiBoaWdoZXIgKGluY3JlYXNlIGspIGFuZCByaWdodCAoaW5jcmVhc2UgaCkgdG8gY2xlYXIgdGhlIHNwaXJlIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiBcIkVhZ2xlJ3MgTmVlZGxlXCIsXG4gICAgc3VidGl0bGU6ICdSYWlzZSB2ZXJ0ZXggayAmIHRpZ2h0ZW4gc3RyZXRjaCBhIG92ZXIgdGhlIHRhbGwgc3BpcmUnLFxuICAgIGluaXRpYWw6IHsgYTogLTAuMiwgaDogNi4wLCBrOiA1LjAgfSxcbiAgICBzcGlyZXM6IFtcbiAgICAgIHsgeDogNy4wLCB3aWR0aDogMC45NSwgaGVpZ2h0OiA3LjAgfSxcbiAgICBdLFxuICAgIGRyb3Bab25lOiB7XG4gICAgICB4Q2VudGVyOiAxMS42LFxuICAgICAgaGFsZldpZHRoOiAxLjA1LFxuICAgIH0sXG4gICAgaGludDogJ1B1bGwgdGhlIHRlYWwgU3RyZXRjaCBoYW5kbGUgZG93bndhcmQgKG1vcmUgbmVnYXRpdmUgYSkgYW5kIGxpZnQgayBhYm92ZSA3LjUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdUd2luIEZhbmcgQ2FueW9uJyxcbiAgICBzdWJ0aXRsZTogJ0NlbnRlciB5b3VyIHZlcnRleCBiZXR3ZWVuIGJvdGggamFnZ2VkIHNwaXJlcycsXG4gICAgaW5pdGlhbDogeyBhOiAtMC4yNSwgaDogNS41LCBrOiA1LjUgfSxcbiAgICBzcGlyZXM6IFtcbiAgICAgIHsgeDogNC44LCB3aWR0aDogMC45NSwgaGVpZ2h0OiA0LjYgfSxcbiAgICAgIHsgeDogOS40LCB3aWR0aDogMC45NSwgaGVpZ2h0OiA1LjAgfSxcbiAgICBdLFxuICAgIGRyb3Bab25lOiB7XG4gICAgICB4Q2VudGVyOiAxMi40LFxuICAgICAgaGFsZldpZHRoOiAxLjAsXG4gICAgfSxcbiAgICBoaW50OiAnUGxhY2UgdmVydGV4IGggbmVhciA3LjI1IGFuZCByYWlzZSBrIHRvIDggc28gdGhlIHBhcmFib2xhIGNsZWFycyBib3RoIHBlYWtzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnUHJlY2lzaW9uIE91dHBvc3QnLFxuICAgIHN1YnRpdGxlOiAnRXhhY3QgeC1pbnRlcmNlcHQgY2hhbGxlbmdlOiBsYW5kIHNxdWFyZWx5IG9uIHggPSAxMicsXG4gICAgaW5pdGlhbDogeyBhOiAtMC4yNSwgaDogNi4wLCBrOiA2LjUgfSxcbiAgICBzcGlyZXM6IFtcbiAgICAgIHsgeDogNi41LCB3aWR0aDogMS4wLCBoZWlnaHQ6IDUuNSB9LFxuICAgIF0sXG4gICAgZHJvcFpvbmU6IHtcbiAgICAgIHhDZW50ZXI6IDEyLjAsXG4gICAgICBoYWxmV2lkdGg6IDAuNjUsXG4gICAgICBleGFjdExhYmVsOiAneCA9IDEyJyxcbiAgICB9LFxuICAgIGhpbnQ6ICdUcnkgdHlwaW5nIHkgPSAtMC4yNSh4IC0gNylcdTAwQjIgKyA2LjI1IHNvIHRoZSByaWdodCB4LWludGVyY2VwdCBsYW5kcyBhdCA3ICsgXHUyMjFBMjUgPSAxMiEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ0hpZ2ggQXJjaCBHb3JnZScsXG4gICAgc3VidGl0bGU6ICdDbGVhciB0aGUgcm9jayBzcGlyZSBBTkQgcGFzcyBiZW5lYXRoIHRoZSBjbGlmZiBhcmNoJyxcbiAgICBpbml0aWFsOiB7IGE6IC0wLjIsIGg6IDYuNSwgazogOC41IH0sXG4gICAgc3BpcmVzOiBbXG4gICAgICB7IHg6IDUuNiwgd2lkdGg6IDEuMCwgaGVpZ2h0OiA1LjQgfSxcbiAgICBdLFxuICAgIGFyY2hlczogW1xuICAgICAgeyB4OiA4LjUsIHdpZHRoOiAxLjQsIGJvdHRvbVk6IDguMCwgdG9wWTogMTAuNiB9LFxuICAgIF0sXG4gICAgZHJvcFpvbmU6IHtcbiAgICAgIHhDZW50ZXI6IDEyLjIsXG4gICAgICBoYWxmV2lkdGg6IDAuOTUsXG4gICAgfSxcbiAgICBoaW50OiAnS2VlcCBrIGJldHdlZW4gNi41IGFuZCA3LjIgc28gdGhlIGNyYXRlIGFyY3Mgb3ZlciB0aGUgc3BpcmUgYW5kIHVuZGVyIHRoZSBjbGlmZiBhcmNoLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnRHJpZnRpbmcgUml2ZXIgQ2FtcCcsXG4gICAgc3VidGl0bGU6ICdUaW1lIHlvdXIgbGF1bmNoIGZvciB0aGUgbW92aW5nIHZhbGxleSBzdXBwbHkgY2FtcCEnLFxuICAgIGluaXRpYWw6IHsgYTogLTAuMjUsIGg6IDYuMCwgazogNS4wIH0sXG4gICAgc3BpcmVzOiBbXG4gICAgICB7IHg6IDYuMiwgd2lkdGg6IDEuMDUsIGhlaWdodDogNS40IH0sXG4gICAgXSxcbiAgICBkcm9wWm9uZToge1xuICAgICAgeENlbnRlcjogMTIuMCxcbiAgICAgIGhhbGZXaWR0aDogMS4xLFxuICAgICAgZHJpZnRBbXA6IDEuNzUsXG4gICAgICBkcmlmdFNwZWVkOiAwLjcyLFxuICAgIH0sXG4gICAgaGludDogJ0FpbSB5b3VyIHgtaW50ZXJjZXB0IG5lYXIgeCA9IDEyIGFuZCBwcmVzcyBMQVVOQ0gganVzdCBhcyB0aGUgZHJpZnRpbmcgY2FtcCBhcHByb2FjaGVzIScsXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd2ZXJ0ZXhfdmFsbGV5X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYWxwaW5lX2JnbS5tcDMnLFxuICAgICAgZGlhbDogJ2Fzc2V0cy9hdWRpby9kaWFsX2NsaWNrLndhdicsXG4gICAgICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vbGF1bmNoX3R3YW5nLndhdicsXG4gICAgICB3aG9vc2g6ICdhc3NldHMvYXVkaW8vY3JhdGVfd2hvb3NoLndhdicsXG4gICAgICBjcmFzaDogJ2Fzc2V0cy9hdWRpby9yb2NrX2NyYXNoLndhdicsXG4gICAgICBjZWxlYnJhdGU6ICdhc3NldHMvYXVkaW8vY2FtcF9jZWxlYnJhdGUud2F2JyxcbiAgICAgIHVpOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5RGlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZGlhbCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiAzNSB9KTtcbiAgfVxuXG4gIHBsYXlMYXVuY2goKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2xhdW5jaCcsIHsgdm9sdW1lOiAwLjg1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnd2hvb3NoJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNiB9KTtcbiAgICB9LCAxMTApO1xuICB9XG5cbiAgcGxheUNyYXNoKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjcmFzaCcsIHsgdm9sdW1lOiAwLjg1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5Q2VsZWJyYXRlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjZWxlYnJhdGUnLCB7IHZvbHVtZTogMC45IH0pO1xuICB9XG5cbiAgcGxheVVpKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd1aScsIHsgdm9sdW1lOiAwLjYgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICd2ZXJ0ZXhfdmFsbGV5X3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjdXJyZW50TGV2ZWxJbmRleDogMCxcbiAgc3RhcnNCeUxldmVsOiB7fSxcbiAgaGlnaFNjb3JlOiAwLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcygpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBzdGFyc0J5TGV2ZWw6IHt9IH07XG4gIH1cbiAgY29uc3QgaWR4ID0gTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50TGV2ZWxJbmRleClcbiAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKHJhdy5jdXJyZW50TGV2ZWxJbmRleCBhcyBudW1iZXIpKSlcbiAgICA6IDA7XG4gIGNvbnN0IHN0YXJzQnlMZXZlbDogUmVjb3JkPG51bWJlciwgbnVtYmVyPiA9IHt9O1xuICBpZiAocmF3LnN0YXJzQnlMZXZlbCAmJiB0eXBlb2YgcmF3LnN0YXJzQnlMZXZlbCA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhyYXcuc3RhcnNCeUxldmVsKSkge1xuICAgICAgY29uc3QgaWQgPSBOdW1iZXIoayk7XG4gICAgICBjb25zdCBzdGFycyA9IE51bWJlcih2KTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaWQpICYmIE51bWJlci5pc0Zpbml0ZShzdGFycykpIHtcbiAgICAgICAgc3RhcnNCeUxldmVsW2lkXSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGguZmxvb3Ioc3RhcnMpKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGNvbnN0IGhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY3VycmVudExldmVsSW5kZXg6IGlkeCxcbiAgICBzdGFyc0J5TGV2ZWwsXG4gICAgaGlnaFNjb3JlLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUb3RhbFN0YXJzKGRhdGE6IFNhdmVEYXRhKTogbnVtYmVyIHtcbiAgcmV0dXJuIE9iamVjdC52YWx1ZXMoZGF0YS5zdGFyc0J5TGV2ZWwpLnJlZHVjZSgoc3VtLCBzKSA9PiBzdW0gKyBzLCAwKTtcbn1cbiIsICJpbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBmb3JtYXRFcXVhdGlvbiwgZm9ybWF0TnVtLCBwYXJzZUVxdWF0aW9uIH0gZnJvbSAnLi9tYXRoJztcbmltcG9ydCB7IENhbnlvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2FueW9uU2NlbmUnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBnZXRUb3RhbFN0YXJzLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgR2FtZVN0YXRlU25hcHNob3QsIFBhcmFib2xhUGFyYW1zLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogQ2FueW9uU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGE7XG5cbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgcHJpdmF0ZSBjb250cm9sRGVjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWRlY2snKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgbGV2ZWxzTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWxzLW1vZGFsJykhO1xuICBwcml2YXRlIHZpY3RvcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW1vZGFsJykhO1xuICBwcml2YXRlIHN0YXR1c1RvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy10b2FzdCcpITtcblxuICBwcml2YXRlIGh1ZExldmVsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLXRpdGxlJykhO1xuICBwcml2YXRlIGh1ZExldmVsR29hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtZ29hbCcpITtcbiAgcHJpdmF0ZSBodWRBdHRlbXB0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXR0ZW1wdHMnKSE7XG4gIHByaXZhdGUgaHVkVG90YWxTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG90YWwtc3RhcnMnKSE7XG4gIHByaXZhdGUgZXFBcmNUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtYXJjLXRhZycpITtcbiAgcHJpdmF0ZSBlcXVhdGlvbklucHV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxdWF0aW9uLWlucHV0JykgYXMgSFRNTElucHV0RWxlbWVudDtcblxuICBwcml2YXRlIHZhbEEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWEnKSE7XG4gIHByaXZhdGUgdmFsSCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaCcpITtcbiAgcHJpdmF0ZSB2YWxLID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1rJykhO1xuICBwcml2YXRlIG5lZWRsZUEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmVlZGxlLWEnKSE7XG4gIHByaXZhdGUgbmVlZGxlSCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCduZWVkbGUtaCcpITtcbiAgcHJpdmF0ZSBuZWVkbGVLID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25lZWRsZS1rJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGF1bmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5MZXZlbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxldmVscycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlTGV2ZWxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1sZXZlbHMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktbGV2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWdyaWQnKSE7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS10aXRsZScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdGFycycpITtcbiAgcHJpdmF0ZSB2aWN0b3J5RXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1lcScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBDYW55b25TY2VuZSwgYXVkaW86IEdhbWVBdWRpbywgc2F2ZURhdGE6IFNhdmVEYXRhKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnNhdmVEYXRhID0gc2F2ZURhdGE7XG5cbiAgICB0aGlzLmFkYXB0VG91Y2hDb3B5KCk7XG4gICAgdGhpcy5iaW5kRE9NKCk7XG4gICAgdGhpcy5iaW5kU2NlbmVFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgdGhpcy5yZW5kZXJMZXZlbEdyaWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRhcHRUb3VjaENvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9XG4gICAgICAgICdEcmFnIHRoZSBnb2xkICYgdGVhbCBoYW5kbGVzIFx1MjAyMiBUYXAgZGlhbHMgb3IgZXF1YXRpb24gXHUyMDIyIFRhcCBMQVVOQ0gnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZERPTSgpOiB2b2lkIHtcbiAgICAvLyBTdGFydCBFeHBlZGl0aW9uIGJ1dHRvbiAoYW5kIHRhcHBpbmcgYW55d2hlcmUgb24gdGl0bGUgYmFja2Ryb3ApXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBMYXVuY2ggJiBSZXNldFxuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zY2VuZS5sYXVuY2goKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc2V0TGV2ZWxQYXJhbXMoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBMZXZlbCBTZWxlY3RvciBtb2RhbFxuICAgIHRoaXMuYnRuTGV2ZWxzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWkoKTtcbiAgICAgIHRoaXMucmVuZGVyTGV2ZWxHcmlkKCk7XG4gICAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQ2xvc2VMZXZlbHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaSgpO1xuICAgICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmxldmVsc01vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5sZXZlbHNNb2RhbCkge1xuICAgICAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVmljdG9yeSBtb2RhbCBidXR0b25zXG4gICAgdGhpcy5idG5SZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaSgpO1xuICAgICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjZW5lLnNldFNjcmVlbk1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMuc2NlbmUubG9hZExldmVsKHRoaXMuc2NlbmUuZ2V0U25hcHNob3QoKS5sZXZlbEluZGV4LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpKCk7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5zY2VuZS5nZXRTbmFwc2hvdCgpLmxldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgICB0aGlzLnNjZW5lLnNldFNjcmVlbk1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMuc2NlbmUubG9hZExldmVsKG5leHRJZHgsIHRydWUpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCA9IG5leHRJZHg7XG4gICAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnNhdmVEYXRhKTtcbiAgICB9KTtcblxuICAgIC8vIEJyYXNzIGRpYWwgKy8tIHN0ZXBwZXJzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zdGVwLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IHBhcmFtID0gYnRuLmRhdGFzZXQucGFyYW0gYXMga2V5b2YgUGFyYWJvbGFQYXJhbXM7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC5kZWx0YSB8fCAnMCcpO1xuICAgICAgICBjb25zdCBjdXIgPSB0aGlzLnNjZW5lLmdldFNuYXBzaG90KCkucGFyYWJvbGE7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0UGFyYW1zKHsgW3BhcmFtXTogY3VyW3BhcmFtXSArIGRlbHRhIH0sICd1aScpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBEaXJlY3QgRXF1YXRpb24gSW5wdXRcbiAgICBjb25zdCBjb21taXRFcXVhdGlvbiA9ICgpID0+IHtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IHBhcnNlRXF1YXRpb24odGhpcy5lcXVhdGlvbklucHV0LnZhbHVlKTtcbiAgICAgIGlmIChwYXJzZWQpIHtcbiAgICAgICAgdGhpcy5lcXVhdGlvbklucHV0LmNsYXNzTGlzdC5yZW1vdmUoJ2ludmFsaWQnKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMocGFyc2VkLCAndWknKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZXF1YXRpb25JbnB1dC5jbGFzc0xpc3QuYWRkKCdpbnZhbGlkJyk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdVc2UgdmVydGV4IGZvcm06IHkgPSBhKHggLSBoKVx1MDBCMiArIGsgKGUuZy4geSA9IC0wLjI1KHggLSA2KV4yICsgNiknLCAnd2FybicpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLmVxdWF0aW9uSW5wdXQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGNvbW1pdEVxdWF0aW9uKCk7XG4gICAgICAgIHRoaXMuZXF1YXRpb25JbnB1dC5ibHVyKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5lcXVhdGlvbklucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2JsdXInLCAoKSA9PiB7XG4gICAgICBjb21taXRFcXVhdGlvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIChTcGFjZSB0byBsYXVuY2gsIFIgdG8gcmVzZXQsIEFycm93IGtleXMgdG8gbnVkZ2UgdmVydGV4KVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ID09PSB0aGlzLmVxdWF0aW9uSW5wdXQpIHJldHVybjtcblxuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoIXRoaXMubGV2ZWxzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnRXNjYXBlJykgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNjZW5lLmxhdW5jaCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLnNjZW5lLnJlc2V0TGV2ZWxQYXJhbXMoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFBhcmFtcyh7IGg6IHNuYXAucGFyYWJvbGEuaCArIDAuMjUgfSwgJ3VpJyk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFBhcmFtcyh7IGg6IHNuYXAucGFyYWJvbGEuaCAtIDAuMjUgfSwgJ3VpJyk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMoeyBrOiBzbmFwLnBhcmFib2xhLmsgKyAwLjI1IH0sICd1aScpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0Rvd24nKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMoeyBrOiBzbmFwLnBhcmFib2xhLmsgLSAwLjI1IH0sICd1aScpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU2NlbmVFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3BhcmFtc0NoYW5nZWQnLCAocGFyYW1zKSA9PiB7XG4gICAgICB0aGlzLnN5bmNQYXJhbUNvbnRyb2xzKHBhcmFtcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbignc3RhdGVDaGFuZ2VkJywgKHNuYXApID0+IHtcbiAgICAgIHRoaXMuc3luY0h1ZChzbmFwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCd0b2FzdCcsIChtc2csIHRvbmUpID0+IHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KG1zZywgdG9uZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbignbGV2ZWxDbGVhcmVkJywgKHsgbGV2ZWwsIHN0YXJzLCBhdHRlbXB0cywgc2NvcmVHYWluLCBwYXJhbXMsIGxhbmRYIH0pID0+IHtcbiAgICAgIGNvbnN0IHByZXZTdGFycyA9IHRoaXMuc2F2ZURhdGEuc3RhcnNCeUxldmVsW2xldmVsLmlkXSB8fCAwO1xuICAgICAgaWYgKHN0YXJzID4gcHJldlN0YXJzKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuc3RhcnNCeUxldmVsW2xldmVsLmlkXSA9IHN0YXJzO1xuICAgICAgfVxuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY2VuZS5nZXRTbmFwc2hvdCgpLnNjb3JlKTtcbiAgICAgIGNvbnN0IHRvdGFsID0gZ2V0VG90YWxTdGFycyh0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMuc2NlbmUudXBkYXRlVG90YWxTdGFycyh0b3RhbCk7XG4gICAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnNhdmVEYXRhKTtcblxuICAgICAgdGhpcy52aWN0b3J5VGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICBsZXZlbC5pZCA9PT0gTEVWRUxTLmxlbmd0aCA/ICdBbGwgVmFsbGV5cyBTdXBwbGllZCEnIDogYEwke2xldmVsLmlkfSBDb21wbGV0ZSFgO1xuICAgICAgdGhpcy52aWN0b3J5U3RhcnMudGV4dENvbnRlbnQgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG4gICAgICB0aGlzLnZpY3RvcnlFcS50ZXh0Q29udGVudCA9IGZvcm1hdEVxdWF0aW9uKHBhcmFtcy5hLCBwYXJhbXMuaCwgcGFyYW1zLmspO1xuICAgICAgdGhpcy52aWN0b3J5U3VtbWFyeS50ZXh0Q29udGVudCA9IGBMYW5kZWQgYXQgeCA9ICR7bGFuZFh9IGluICR7YXR0ZW1wdHN9ICR7YXR0ZW1wdHMgPT09IDEgPyAndHJ5JyA6ICd0cmllcyd9ICgrJHtzY29yZUdhaW59IHB0cykuYDtcbiAgICAgIHRoaXMuYnRuTmV4dC50ZXh0Q29udGVudCA9IGxldmVsLmlkID09PSBMRVZFTFMubGVuZ3RoID8gJ0JhY2sgdG8gVmFsbGV5IDEnIDogJ05leHQgVmFsbGV5IFx1MjE5Mic7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVuZGVyTGV2ZWxHcmlkKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaSgpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29udHJvbERlY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zY2VuZS5zZXRTY3JlZW5Nb2RlKCdwbGF5aW5nJyk7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLnNjZW5lLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KGxldmVsLmhpbnQsICdpbmZvJyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNQYXJhbUNvbnRyb2xzKHBhcmFtczogUGFyYWJvbGFQYXJhbXMpOiB2b2lkIHtcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5lcXVhdGlvbklucHV0KSB7XG4gICAgICB0aGlzLmVxdWF0aW9uSW5wdXQudmFsdWUgPSBmb3JtYXRFcXVhdGlvbihwYXJhbXMuYSwgcGFyYW1zLmgsIHBhcmFtcy5rKTtcbiAgICAgIHRoaXMuZXF1YXRpb25JbnB1dC5jbGFzc0xpc3QucmVtb3ZlKCdpbnZhbGlkJyk7XG4gICAgfVxuXG4gICAgdGhpcy52YWxBLnRleHRDb250ZW50ID0gZm9ybWF0TnVtKHBhcmFtcy5hKTtcbiAgICB0aGlzLnZhbEgudGV4dENvbnRlbnQgPSBmb3JtYXROdW0ocGFyYW1zLmgpO1xuICAgIHRoaXMudmFsSy50ZXh0Q29udGVudCA9IGZvcm1hdE51bShwYXJhbXMuayk7XG5cbiAgICAvLyBSb3RhdGUgYnJhc3MgZGlhbCBuZWVkbGVzIHNtb290aGx5ICgtMTI1ZGVnIHRvICsxMjVkZWcpXG4gICAgY29uc3Qgcm90QSA9ICgocGFyYW1zLmEgLSAtMi4wKSAvIDMuNSkgKiAyNTAgLSAxMjU7XG4gICAgY29uc3Qgcm90SCA9ICgocGFyYW1zLmggLSAxLjApIC8gMTMuNSkgKiAyNTAgLSAxMjU7XG4gICAgY29uc3Qgcm90SyA9IChwYXJhbXMuayAvIDkuNzUpICogMjUwIC0gMTI1O1xuICAgIHRoaXMubmVlZGxlQS5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlKC01MCUsIC0xMDAlKSByb3RhdGUoJHtyb3RBfWRlZylgO1xuICAgIHRoaXMubmVlZGxlSC5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlKC01MCUsIC0xMDAlKSByb3RhdGUoJHtyb3RIfWRlZylgO1xuICAgIHRoaXMubmVlZGxlSy5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlKC01MCUsIC0xMDAlKSByb3RhdGUoJHtyb3RLfWRlZylgO1xuXG4gICAgaWYgKHBhcmFtcy5hIDwgMCkge1xuICAgICAgdGhpcy5lcUFyY1RhZy50ZXh0Q29udGVudCA9ICdBUkMgRE9XTiAoYSA8IDApJztcbiAgICAgIHRoaXMuZXFBcmNUYWcuY2xhc3NMaXN0LnJlbW92ZSgnaW52ZXJ0ZWQnKTtcbiAgICB9IGVsc2UgaWYgKHBhcmFtcy5hID4gMCkge1xuICAgICAgdGhpcy5lcUFyY1RhZy50ZXh0Q29udGVudCA9ICdJTlZFUlRFRCBVUCAoYSA+IDApJztcbiAgICAgIHRoaXMuZXFBcmNUYWcuY2xhc3NMaXN0LmFkZCgnaW52ZXJ0ZWQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lcUFyY1RhZy50ZXh0Q29udGVudCA9ICdGTEFUIExJTkUgKGEgPSAwKSc7XG4gICAgICB0aGlzLmVxQXJjVGFnLmNsYXNzTGlzdC5hZGQoJ2ludmVydGVkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbc25hcC5sZXZlbEluZGV4XTtcbiAgICB0aGlzLmh1ZExldmVsVGl0bGUudGV4dENvbnRlbnQgPSBgTCR7bGV2ZWwuaWR9OiAke2xldmVsLm5hbWV9YDtcbiAgICB0aGlzLmh1ZExldmVsR29hbC50ZXh0Q29udGVudCA9IGxldmVsLnN1YnRpdGxlO1xuICAgIHRoaXMuaHVkQXR0ZW1wdHMudGV4dENvbnRlbnQgPSBgVHJ5ICMke3NuYXAuYXR0ZW1wdHN9YDtcbiAgICB0aGlzLmh1ZFRvdGFsU3RhcnMudGV4dENvbnRlbnQgPSBgXHUyNjA1ICR7c25hcC50b3RhbFN0YXJzfS8ke0xFVkVMUy5sZW5ndGggKiAzfWA7XG4gICAgdGhpcy5idG5MYXVuY2guZGlzYWJsZWQgPSBzbmFwLmxhdW5jaGluZztcbiAgICB0aGlzLnN5bmNQYXJhbUNvbnRyb2xzKHNuYXAucGFyYWJvbGEpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMZXZlbEdyaWQoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWR4ID0gdGhpcy5zY2VuZS5nZXRTbmFwc2hvdCgpLmxldmVsSW5kZXg7XG4gICAgdGhpcy5sZXZlbEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzdGFycyA9IHRoaXMuc2F2ZURhdGEuc3RhcnNCeUxldmVsW2x2bC5pZF0gfHwgMDtcbiAgICAgIGNvbnN0IHRpbGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHRpbGUudHlwZSA9ICdidXR0b24nO1xuICAgICAgdGlsZS5jbGFzc05hbWUgPSBgbGV2ZWwtdGlsZSR7aWR4ID09PSBhY3RpdmVJZHggPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgdGlsZS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwibGV2ZWwtdGlsZS1udW1cIj5WQUxMRVkgJHtsdmwuaWR9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImxldmVsLXRpbGUtbmFtZVwiPiR7bHZsLm5hbWV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImxldmVsLXRpbGUtc3RhcnNcIj4keydcdTI2MDUnLnJlcGVhdChzdGFycyl9JHsnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKX08L3NwYW4+XG4gICAgICBgO1xuICAgICAgdGlsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaSgpO1xuICAgICAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRTY3JlZW5Nb2RlKCdwbGF5aW5nJyk7XG4gICAgICAgIHRoaXMuc2NlbmUubG9hZExldmVsKGlkeCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXggPSBpZHg7XG4gICAgICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsR3JpZC5hcHBlbmRDaGlsZCh0aWxlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ3dhcm4nIHwgJ2dvb2QnKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0dXNUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5zdGF0dXNUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nLCAnd2FybicsICdnb29kJyk7XG4gICAgaWYgKHRvbmUgPT09ICd3YXJuJykgdGhpcy5zdGF0dXNUb2FzdC5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgaWYgKHRvbmUgPT09ICdnb29kJykgdGhpcy5zdGF0dXNUb2FzdC5jbGFzc0xpc3QuYWRkKCdnb29kJyk7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuc3RhdHVzVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgNDIwMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVJY29uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJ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
