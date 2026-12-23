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

  // ../tmp/pf-build-phaser-shim-sMk8te/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-sMk8te/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/scenes/TrackScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/stages.ts
  var RULE_CARDS = [
    { type: "power", title: "POWER RULE", formula: "d/dt [t\u207F] = n\xB7t\u207F\u207B\xB9" },
    { type: "product", title: "PRODUCT RULE", formula: "(f\xB7g)' = f'g + fg'" },
    { type: "quotient", title: "QUOTIENT RULE", formula: "(f/g)' = (f'g \u2212 fg')/g\xB2" },
    { type: "chain", title: "CHAIN RULE", formula: "d/dt f(g) = f'(g)\xB7g'" }
  ];
  var STAGES = [
    {
      id: 1,
      name: "Power Rail Calibration",
      ruleType: "power",
      ruleName: "Power Rule",
      equationDisplay: "x(t) = 0.5t\xB3 \u2212 1.5t\xB2 + 3t",
      derivativeDisplay: "v(t) = 1.5t\xB2 \u2212 3t + 3",
      accelDisplay: "a(t) = 3t \u2212 3",
      tMin: 0,
      tMax: 5,
      tAnchor: 2,
      initialDt: 1.8,
      xFn: (t) => 0.5 * t * t * t - 1.5 * t * t + 3 * t,
      vFn: (t) => 1.5 * t * t - 3 * t + 3,
      aFn: (t) => 3 * t - 3,
      formulaOptions: [
        {
          id: "s1_a",
          label: "v(t) = 1.5t\xB2 \u2212 3t + 3",
          correct: true,
          hint: "Multiply each exponent by its coefficient and subtract 1 from each power."
        },
        {
          id: "s1_b",
          label: "v(t) = 1.5t\xB3 \u2212 3t\xB2 + 3",
          correct: false,
          hint: "Remember to reduce each exponent by 1 when applying the Power Rule."
        },
        {
          id: "s1_c",
          label: "v(t) = 0.5t\xB2 \u2212 1.5t + 3",
          correct: false,
          hint: "Bring the original exponent down as a multiplier: 0.5 \xD7 3 = 1.5."
        }
      ],
      spikes: [
        { t: 1.9, severity: 1 },
        { t: 3.6, severity: 1.15 }
      ],
      runDurationSec: 7.5
    },
    {
      id: 2,
      name: "Dual-Flux Product Track",
      ruleType: "product",
      ruleName: "Product Rule",
      equationDisplay: "x(t) = (t\xB2 + 1)(t + 1)",
      derivativeDisplay: "v(t) = 2t(t + 1) + (t\xB2 + 1)(1)",
      accelDisplay: "a(t) = 6t + 2",
      tMin: 0,
      tMax: 4,
      tAnchor: 1.5,
      initialDt: 1.5,
      xFn: (t) => (t * t + 1) * (t + 1),
      vFn: (t) => 2 * t * (t + 1) + (t * t + 1),
      aFn: (t) => 6 * t + 2,
      formulaOptions: [
        {
          id: "s2_a",
          label: "v(t) = 2t(t + 1) + (t\xB2 + 1)(1)",
          correct: true,
          hint: "Product Rule: differentiate the first factor, keep the second, plus keep the first times derivative of the second."
        },
        {
          id: "s2_b",
          label: "v(t) = (2t)(1)",
          correct: false,
          hint: "The derivative of a product is NOT f'\xB7g' \u2014 add both cross-terms f'g + fg'."
        },
        {
          id: "s2_c",
          label: "v(t) = 2t(t + 1) \u2212 (t\xB2 + 1)(1)",
          correct: false,
          hint: "Product Rule sums the two terms (+), whereas Quotient Rule subtracts."
        }
      ],
      spikes: [
        { t: 1.35, severity: 1.05 },
        { t: 2.55, severity: 1.15 },
        { t: 3.45, severity: 1.2 }
      ],
      runDurationSec: 8.5
    },
    {
      id: 3,
      name: "Rational Quotient Bridge",
      ruleType: "quotient",
      ruleName: "Quotient Rule",
      equationDisplay: "x(t) = 6t\xB2 / (t + 1)",
      derivativeDisplay: "v(t) = [12t(t + 1) \u2212 6t\xB2] / (t + 1)\xB2",
      accelDisplay: "a(t) = 12 / (t + 1)\xB3",
      tMin: 0,
      tMax: 5,
      tAnchor: 1,
      initialDt: 1.9,
      xFn: (t) => 6 * t * t / (t + 1),
      vFn: (t) => (12 * t * (t + 1) - 6 * t * t) / ((t + 1) * (t + 1)),
      aFn: (t) => 12 / Math.pow(t + 1, 3),
      formulaOptions: [
        {
          id: "s3_a",
          label: "v(t) = [12t(t + 1) \u2212 6t\xB2] / (t + 1)\xB2",
          correct: true,
          hint: "Quotient Rule: (low\xB7d-high \u2212 high\xB7d-low) divided by low squared."
        },
        {
          id: "s3_b",
          label: "v(t) = [12t(t + 1) + 6t\xB2] / (t + 1)\xB2",
          correct: false,
          hint: "Check the numerator sign: Quotient Rule subtracts high\xB7d-low."
        },
        {
          id: "s3_c",
          label: "v(t) = 12t / 1",
          correct: false,
          hint: "You can't just divide f' by g' \u2014 apply (f'g \u2212 fg') / g\xB2."
        }
      ],
      spikes: [
        { t: 1.5, severity: 1.1 },
        { t: 2.9, severity: 1.2 },
        { t: 4.1, severity: 1.25 }
      ],
      runDurationSec: 8.8
    },
    {
      id: 4,
      name: "Composite Chain Accelerator",
      ruleType: "chain",
      ruleName: "Chain Rule",
      equationDisplay: "x(t) = (0.5t + 1)\xB3",
      derivativeDisplay: "v(t) = 1.5(0.5t + 1)\xB2",
      accelDisplay: "a(t) = 1.5(0.5t + 1)",
      tMin: 0,
      tMax: 5,
      tAnchor: 2,
      initialDt: 1.7,
      xFn: (t) => Math.pow(0.5 * t + 1, 3),
      vFn: (t) => 1.5 * Math.pow(0.5 * t + 1, 2),
      aFn: (t) => 1.5 * (0.5 * t + 1),
      formulaOptions: [
        {
          id: "s4_a",
          label: "v(t) = 1.5(0.5t + 1)\xB2",
          correct: true,
          hint: "Outer derivative 3(0.5t + 1)\xB2 times inner derivative 0.5 equals 1.5(0.5t + 1)\xB2."
        },
        {
          id: "s4_b",
          label: "v(t) = 3(0.5t + 1)\xB2",
          correct: false,
          hint: "Don't forget to multiply by the inner derivative g'(t) = 0.5!"
        },
        {
          id: "s4_c",
          label: "v(t) = 3(0.5)\xB2",
          correct: false,
          hint: "Keep the inner expression (0.5t + 1) inside the outer derivative."
        }
      ],
      spikes: [
        { t: 1.4, severity: 1.15 },
        { t: 2.8, severity: 1.25 },
        { t: 4.15, severity: 1.3 }
      ],
      runDurationSec: 9
    },
    {
      id: 5,
      name: "Hyper-Slope Harmonic Run",
      ruleType: "chain",
      ruleName: "Chain Rule (Harmonic)",
      equationDisplay: "x(t) = 2t + 1.5\xB7sin(1.5t)",
      derivativeDisplay: "v(t) = 2 + 2.25\xB7cos(1.5t)",
      accelDisplay: "a(t) = \u22123.375\xB7sin(1.5t)",
      tMin: 0,
      tMax: 5.5,
      tAnchor: 2,
      initialDt: 1.8,
      xFn: (t) => 2 * t + 1.5 * Math.sin(1.5 * t),
      vFn: (t) => 2 + 2.25 * Math.cos(1.5 * t),
      aFn: (t) => -3.375 * Math.sin(1.5 * t),
      formulaOptions: [
        {
          id: "s5_a",
          label: "v(t) = 2 + 2.25\xB7cos(1.5t)",
          correct: true,
          hint: "d/dt[1.5\xB7sin(1.5t)] = 1.5\xB7cos(1.5t)\xB71.5 = 2.25\xB7cos(1.5t)."
        },
        {
          id: "s5_b",
          label: "v(t) = 2 + 1.5\xB7cos(1.5t)",
          correct: false,
          hint: "Apply Chain Rule to sin(1.5t): multiply by the inner factor 1.5!"
        },
        {
          id: "s5_c",
          label: "v(t) = 2 \u2212 2.25\xB7cos(1.5t)",
          correct: false,
          hint: "The derivative of +sin(u) is +cos(u)\xB7u\u2032, not negative."
        }
      ],
      spikes: [
        { t: 1.35, severity: 1.2 },
        { t: 2.75, severity: 1.25 },
        { t: 4.05, severity: 1.3 },
        { t: 4.95, severity: 1.35 }
      ],
      runDurationSec: 9.5
    }
  ];

  // src/scenes/TrackScene.ts
  var TANGENT_LOCK_TOLERANCE = 0.055;
  var SHIELD_DURATION_SEC = 1.15;
  var SHIELD_COOLDOWN_SEC = 1.35;
  var TrackScene = class extends import_phaser.default.Scene {
    bus;
    sfx;
    bgTile;
    gfx;
    maglevSprite;
    labelP;
    labelQ;
    labelDt;
    labelDx;
    labelSlope;
    labelAxisT;
    labelAxisX;
    screen = "title";
    phase = "title";
    stageIndex = 0;
    score = 0;
    stability = 100;
    dt = 1.6;
    tangentLocked = false;
    tangentLockDelay = 0;
    launchDelay = 0;
    trainT = 0;
    demoT = 0;
    shieldTimer = 0;
    shieldCooldown = 0;
    hitFlashTimer = 0;
    shakeTimer = 0;
    elapsedSec = 0;
    draggingQ = false;
    lastTickDt = 1.6;
    spikesAbsorbed = 0;
    spikes = [];
    ripples = [];
    sparks = [];
    bounds = {
      left: 70,
      right: 1210,
      top: 120,
      bottom: 580,
      width: 1140,
      height: 460,
      xMin: 0,
      xMax: 30
    };
    cursors;
    keySpace;
    keyA;
    keyD;
    prevGamepadA = false;
    constructor() {
      super({ key: "TrackScene" });
    }
    bindServices(bus, sfx) {
      this.bus = bus;
      this.sfx = sfx;
    }
    preload() {
      this.load.image("maglev_bg", "assets/backgrounds/maglev_bg.png");
      this.load.image("maglev_train", "assets/sprites/maglev_train.png");
      this.load.image("storm_pylon", "assets/sprites/storm_pylon.png");
    }
    create() {
      const initialStage = this.getCurrentStage();
      this.dt = initialStage.initialDt;
      this.lastTickDt = initialStage.initialDt;
      this.tangentLocked = false;
      this.tangentLockDelay = 0;
      this.launchDelay = 0;
      this.shieldTimer = 0;
      this.shieldCooldown = 0;
      this.hitFlashTimer = 0;
      this.shakeTimer = 0;
      this.draggingQ = false;
      this.ripples = [];
      this.sparks = [];
      this.spikes = [];
      this.elapsedSec = 0;
      this.demoT = 0;
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "maglev_bg").setOrigin(0, 0).setDepth(0);
      this.fitBackground(w, h);
      this.gfx = this.add.graphics().setDepth(5);
      this.maglevSprite = this.add.image(0, 0, "maglev_train").setOrigin(0.5, 0.72).setDepth(14).setVisible(true);
      const fontStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e0f2fe",
        backgroundColor: "rgba(6, 13, 28, 0.78)",
        padding: { x: 6, y: 3 }
      };
      this.labelP = this.add.text(0, 0, "P(t\u2080)", { ...fontStyle, color: "#67e8f9" }).setOrigin(0.5, 1).setDepth(20);
      this.labelQ = this.add.text(0, 0, "Q(t\u2080+\u0394t)", { ...fontStyle, color: "#fbbf24" }).setOrigin(0.5, 1).setDepth(20);
      this.labelDt = this.add.text(0, 0, "\u0394t", { ...fontStyle, color: "#fbbf24" }).setOrigin(0.5, 0).setDepth(18);
      this.labelDx = this.add.text(0, 0, "\u0394x", { ...fontStyle, color: "#38bdf8" }).setOrigin(0, 0.5).setDepth(18);
      this.labelSlope = this.add.text(0, 0, "", { ...fontStyle, fontSize: "14px", color: "#34d399" }).setOrigin(0.5, 1).setDepth(21);
      this.labelAxisT = this.add.text(0, 0, "TIME  t (s)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(1, 0).setDepth(12);
      this.labelAxisX = this.add.text(0, 0, "POSITION  x(t)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0, 1).setDepth(12);
      this.cursors = this.input.keyboard?.createCursorKeys();
      this.keySpace = this.input.keyboard?.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
      this.keyA = this.input.keyboard?.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard?.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      this.input.on("pointerdown", this.handlePointerDown, this);
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.input.on("pointerupoutside", this.handlePointerUp, this);
      this.scale.on("resize", this.onResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.onResize, this);
        this.clearSpikeSprites();
      });
      this.computeBounds(w, h);
      this.updateMaglevScale(w, h);
      this.emitTelemetry();
      this.bus.emit("scene:ready");
    }
    fitBackground(w, h) {
      if (!this.bgTile) return;
      this.bgTile.setSize(w, h);
      const tex = this.textures.get("maglev_bg");
      const srcH = tex?.getSourceImage()?.height || 1024;
      const scaleY = h / srcH;
      this.bgTile.setTileScale(scaleY, scaleY);
    }
    updateMaglevScale(w, h) {
      if (!this.maglevSprite) return;
      const compact = h < 480 || w < 700;
      const targetW = compact ? 104 : 146;
      const scale = targetW / 512;
      this.maglevSprite.setScale(scale);
    }
    onResize(gameSize) {
      const w = gameSize.width;
      const h = gameSize.height;
      this.fitBackground(w, h);
      this.updateMaglevScale(w, h);
      this.computeBounds(w, h);
    }
    getCurrentStage() {
      return STAGES[Math.max(0, Math.min(STAGES.length - 1, this.stageIndex))];
    }
    computeBounds(w, h) {
      const stage = this.getCurrentStage();
      const compact = h < 480;
      const topPad = compact ? 86 : 126;
      const bottomPad = compact ? 92 : 148;
      const sidePad = w < 640 ? 34 : 68;
      let xMin = Infinity;
      let xMax = -Infinity;
      const samples = 80;
      for (let i = 0; i <= samples; i++) {
        const t = stage.tMin + (stage.tMax - stage.tMin) * (i / samples);
        const val = stage.xFn(t);
        if (val < xMin) xMin = val;
        if (val > xMax) xMax = val;
      }
      const span = Math.max(1, xMax - xMin);
      xMin -= span * 0.14;
      xMax += span * 0.18;
      this.bounds = {
        left: sidePad,
        right: Math.max(sidePad + 200, w - sidePad),
        top: topPad,
        bottom: Math.max(topPad + 120, h - bottomPad),
        width: Math.max(200, w - sidePad * 2),
        height: Math.max(120, h - topPad - bottomPad),
        xMin,
        xMax
      };
    }
    tToScreenX(t) {
      const stage = this.getCurrentStage();
      const u = (t - stage.tMin) / (stage.tMax - stage.tMin);
      return this.bounds.left + u * this.bounds.width;
    }
    screenXToT(px) {
      const stage = this.getCurrentStage();
      const u = (px - this.bounds.left) / this.bounds.width;
      return stage.tMin + u * (stage.tMax - stage.tMin);
    }
    xToScreenY(xVal) {
      const u = (xVal - this.bounds.xMin) / (this.bounds.xMax - this.bounds.xMin);
      return this.bounds.bottom - u * this.bounds.height;
    }
    curvePoint(t, withDistortion = true) {
      const stage = this.getCurrentStage();
      let xVal = stage.xFn(t);
      if (withDistortion && this.spikes.length > 0) {
        const span = this.bounds.xMax - this.bounds.xMin;
        for (const sp of this.spikes) {
          if (sp.distortion > 5e-3) {
            const dist = t - sp.t;
            const env = Math.exp(-(dist * dist) / 0.12);
            if (env > 0.01) {
              xVal += Math.sin(dist * 24 + this.elapsedSec * 22) * env * sp.distortion * sp.severity * span * 0.06;
            }
          }
        }
      }
      return { x: this.tToScreenX(t), y: this.xToScreenY(xVal) };
    }
    screenSlopeAngle(t) {
      const eps = 2e-3;
      const p1 = this.curvePoint(t - eps, false);
      const p2 = this.curvePoint(t + eps, false);
      return Math.atan2(p2.y - p1.y, p2.x - p1.x);
    }
    // --- Public Game Actions (called by UI & window.game) ---
    startNewCampaign() {
      this.score = 0;
      this.loadStage(0);
    }
    loadStage(index) {
      this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, index));
      const stage = this.getCurrentStage();
      this.screen = "playing";
      this.phase = "secant";
      this.dt = stage.initialDt;
      this.lastTickDt = stage.initialDt;
      this.tangentLocked = false;
      this.tangentLockDelay = 0;
      this.launchDelay = 0;
      this.trainT = stage.tMin;
      this.stability = 100;
      this.shieldTimer = 0;
      this.shieldCooldown = 0;
      this.hitFlashTimer = 0;
      this.shakeTimer = 0;
      this.spikesAbsorbed = 0;
      this.draggingQ = false;
      this.ripples = [];
      this.sparks = [];
      this.clearSpikeSprites();
      this.spikes = stage.spikes.map((s) => ({
        t: s.t,
        severity: s.severity,
        state: "pending",
        distortion: 0
      }));
      this.computeBounds(this.scale.width, this.scale.height);
      this.maglevSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.bus.emit("stage:loaded", stage);
      this.emitTelemetry();
    }
    setDt(nextDt) {
      if (this.phase !== "secant" || this.tangentLocked) return;
      const stage = this.getCurrentStage();
      const minDt = -(stage.tAnchor - stage.tMin - 0.12);
      const maxDt = stage.tMax - stage.tAnchor - 0.12;
      this.dt = Math.max(minDt, Math.min(maxDt, nextDt));
      if (Math.abs(this.dt - this.lastTickDt) >= 0.08) {
        this.lastTickDt = this.dt;
        const closeness = 1 - Math.min(1, Math.abs(this.dt) / Math.max(0.5, Math.abs(stage.initialDt)));
        this.sfx.playSliderTick(closeness);
      }
      if (Math.abs(this.dt) <= TANGENT_LOCK_TOLERANCE) {
        this.lockTangent();
      }
      this.emitTelemetry();
    }
    lockTangent() {
      if (this.tangentLocked) return;
      const stage = this.getCurrentStage();
      this.dt = 0;
      this.tangentLocked = true;
      this.draggingQ = false;
      this.score += 250;
      this.tangentLockDelay = 0.85;
      this.sfx.playTangentLock();
      this.spawnPulseRipple(stage.tAnchor, 3462041, stage.tMax - stage.tMin);
      this.spawnPulseRipple(stage.tAnchor, 2282478, (stage.tMax - stage.tMin) * 0.75);
      this.bus.emit("banner", {
        text: `TANGENT LOCKED!  v(${stage.tAnchor.toFixed(1)}) = ${stage.vFn(stage.tAnchor).toFixed(2)} m/s  (+250)`,
        variant: "success"
      });
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        try {
          navigator.vibrate(18);
        } catch {
        }
      }
    }
    selectRule(rule) {
      if (this.phase !== "rule_select") return;
      const stage = this.getCurrentStage();
      this.sfx.playClick();
      if (rule === stage.ruleType) {
        this.score += 150;
        this.sfx.playCorrect();
        this.bus.emit("rule:feedback", { rule, ok: true });
        this.bus.emit("banner", {
          text: `${stage.ruleName.toUpperCase()} MODULE ENGAGED (+150)`,
          variant: "success"
        });
        this.phase = "formula_select";
        this.emitTelemetry();
      } else {
        this.sfx.playWrong();
        this.bus.emit("rule:feedback", { rule, ok: false });
        this.bus.emit("banner", {
          text: `Mismatch! Inspect the structure of ${stage.equationDisplay}`,
          variant: "danger"
        });
      }
    }
    selectFormula(id) {
      if (this.phase !== "formula_select") return;
      const stage = this.getCurrentStage();
      const opt = stage.formulaOptions.find((o) => o.id === id);
      if (!opt) return;
      this.sfx.playClick();
      if (opt.correct) {
        this.score += 250;
        this.sfx.playCorrect();
        this.bus.emit("formula:feedback", { id, ok: true });
        this.spawnPulseRipple(stage.tMin, 2282478, stage.tMax - stage.tMin);
        this.bus.emit("banner", {
          text: `VELOCITY CONTROLLER LOCKED (+250) \u2014 LAUNCHING MAGLEV!`,
          variant: "success"
        });
        this.beginLaunch();
      } else {
        this.sfx.playWrong();
        this.bus.emit("formula:feedback", { id, ok: false });
        this.bus.emit("banner", { text: opt.hint, variant: "danger" });
      }
    }
    beginLaunch() {
      const stage = this.getCurrentStage();
      this.phase = "launch";
      this.trainT = stage.tMin;
      this.launchDelay = 0.65;
      this.sfx.playLaunch();
      this.spawnSpikeSprites();
      this.emitTelemetry();
    }
    triggerShield() {
      if (this.phase !== "running" && this.phase !== "launch") return;
      if (this.shieldTimer > 0 || this.shieldCooldown > 0) return;
      this.shieldTimer = SHIELD_DURATION_SEC;
      this.shieldCooldown = SHIELD_DURATION_SEC + SHIELD_COOLDOWN_SEC;
      this.sfx.playShieldDeploy();
      this.spawnPulseRipple(this.trainT, 6809849, 1.3);
      this.emitTelemetry();
    }
    nextStage() {
      if (this.stageIndex + 1 < STAGES.length) {
        this.loadStage(this.stageIndex + 1);
      } else {
        this.startNewCampaign();
      }
    }
    restartStage() {
      this.loadStage(this.stageIndex);
    }
    clearSpikeSprites() {
      for (const sp of this.spikes) {
        if (sp.sprite) {
          sp.sprite.destroy();
          sp.sprite = void 0;
        }
      }
    }
    spawnSpikeSprites() {
      this.clearSpikeSprites();
      const compact = this.scale.height < 480;
      const scale = compact ? 0.22 : 0.28;
      for (const sp of this.spikes) {
        const pt = this.curvePoint(sp.t, false);
        const drone = this.add.image(pt.x, Math.max(this.bounds.top + 22, pt.y - 64), "storm_pylon").setScale(scale).setDepth(13).setAlpha(0.92);
        sp.sprite = drone;
      }
    }
    spawnPulseRipple(originT, color, maxRadiusT) {
      this.ripples.push({
        originT,
        radiusT: 0.02,
        maxRadiusT,
        color,
        alpha: 1
      });
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.3,
          color,
          size: 2 + Math.random() * 3
        });
      }
    }
    // --- Pointer Interaction ---
    handlePointerDown(pointer) {
      this.sfx.unlockAndStartBgm();
      if (this.phase === "secant" && !this.tangentLocked) {
        const stage = this.getCurrentStage();
        const qPt = this.curvePoint(stage.tAnchor + this.dt, false);
        const dist = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, qPt.x, qPt.y);
        const inTrack = pointer.x >= this.bounds.left - 24 && pointer.x <= this.bounds.right + 24 && pointer.y >= this.bounds.top - 24 && pointer.y <= this.bounds.bottom + 24;
        if (dist <= 64 || inTrack) {
          this.draggingQ = true;
          const targetT = this.screenXToT(pointer.x);
          this.setDt(targetT - stage.tAnchor);
        }
      } else if (this.phase === "running" || this.phase === "launch") {
        this.triggerShield();
      }
    }
    handlePointerMove(pointer) {
      if (!this.draggingQ || this.phase !== "secant" || this.tangentLocked) return;
      const stage = this.getCurrentStage();
      const targetT = this.screenXToT(pointer.x);
      this.setDt(targetT - stage.tAnchor);
    }
    handlePointerUp() {
      this.draggingQ = false;
    }
    // --- Simulation Step (called by Phaser update() and deterministic window.game.sim()) ---
    update(_time, deltaMs) {
      const dtSec = Math.min(0.05, Math.max(1e-3, deltaMs / 1e3));
      this.stepSimulation(dtSec);
    }
    stepSimulation(dtSec) {
      this.elapsedSec += dtSec;
      const stage = this.getCurrentStage();
      this.handleContinuousInput(dtSec);
      if (this.bgTile) {
        const scrollSpd = this.phase === "running" ? 75 : this.screen === "title" ? 28 : 10;
        this.bgTile.tilePositionX += scrollSpd * dtSec;
      }
      if (this.screen === "title") {
        this.demoT += dtSec * 0.65;
        if (this.demoT > stage.tMax) this.demoT = stage.tMin;
      }
      if (this.phase === "secant" && this.tangentLocked) {
        this.tangentLockDelay -= dtSec;
        if (this.tangentLockDelay <= 0) {
          this.phase = "rule_select";
          this.emitTelemetry();
        }
      } else if (this.phase === "launch") {
        this.launchDelay -= dtSec;
        if (this.launchDelay <= 0) {
          this.phase = "running";
          this.emitTelemetry();
        }
      } else if (this.phase === "running") {
        const rate = (stage.tMax - stage.tMin) / stage.runDurationSec;
        this.trainT += rate * dtSec;
        if (this.shieldTimer > 0) {
          this.shieldTimer = Math.max(0, this.shieldTimer - dtSec);
        }
        if (this.shieldCooldown > 0) {
          this.shieldCooldown = Math.max(0, this.shieldCooldown - dtSec);
        }
        if (this.hitFlashTimer > 0) {
          this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dtSec);
          if (this.hitFlashTimer <= 0) {
            this.maglevSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
        if (this.shakeTimer > 0) {
          this.shakeTimer = Math.max(0, this.shakeTimer - dtSec);
        }
        const trainPt = this.curvePoint(Math.min(this.trainT, stage.tMax), true);
        if (Math.random() < 0.75) {
          this.sparks.push({
            x: trainPt.x - 24 + (Math.random() - 0.5) * 8,
            y: trainPt.y + 4 + (Math.random() - 0.5) * 6,
            vx: -60 - Math.random() * 70,
            vy: (Math.random() - 0.5) * 28,
            life: 0,
            maxLife: 0.28 + Math.random() * 0.16,
            color: this.shieldTimer > 0 ? 3462041 : 2282478,
            size: 2.2 + Math.random() * 2
          });
        }
        for (const sp of this.spikes) {
          const distT = sp.t - this.trainT;
          if (sp.state === "pending" && distT <= 1.15) {
            sp.state = "warning";
          }
          if (sp.state === "warning") {
            sp.distortion = Math.min(1, sp.distortion + dtSec * 2.4);
            if (Math.abs(distT) <= 0.16) {
              if (this.shieldTimer > 0) {
                sp.state = "smoothed";
                this.spikesAbsorbed += 1;
                this.score += 200;
                this.sfx.playShieldAbsorb();
                this.spawnPulseRipple(sp.t, 3462041, 2.2);
                const spPt = this.curvePoint(sp.t, false);
                this.spawnSparks(spPt.x, spPt.y, 3462041, 16);
                this.bus.emit("banner", {
                  text: "DERIVATIVE SHIELD SMOOTHED SPIKE! (+200)",
                  variant: "success"
                });
              } else if (distT <= 0.04) {
                sp.state = "hit";
                this.stability = Math.max(0, this.stability - 25);
                this.hitFlashTimer = 0.22;
                this.shakeTimer = 0.25;
                this.maglevSprite.setTint(16724838).setTintMode(import_phaser.default.TintModes.FILL);
                this.sfx.playStormZap();
                const spPt = this.curvePoint(sp.t, false);
                this.spawnSparks(spPt.x, spPt.y, 16007006, 18);
                this.bus.emit("banner", {
                  text: "VOLTAGE SPIKE HIT! STABILITY \u221225%",
                  variant: "danger"
                });
                if (this.stability <= 0) {
                  this.finishRun(false);
                  break;
                }
              }
            }
          } else if (sp.state === "smoothed" || sp.state === "hit") {
            sp.distortion = Math.max(0, sp.distortion - dtSec * 3.5);
          }
        }
        if (this.phase === "running" && this.trainT >= stage.tMax) {
          this.trainT = stage.tMax;
          this.finishRun(true);
        }
        this.emitTelemetry();
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radiusT += dtSec * 4.2;
        r.alpha = Math.max(0, 1 - r.radiusT / r.maxRadiusT);
        if (r.radiusT >= r.maxRadiusT) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dtSec;
        s.x += s.vx * dtSec;
        s.y += s.vy * dtSec;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
      this.renderTrackVisuals();
    }
    handleContinuousInput(dtSec) {
      if (this.phase === "secant" && !this.tangentLocked) {
        let dir = 0;
        if (this.cursors?.left.isDown || this.keyA?.isDown) dir -= 1;
        if (this.cursors?.right.isDown || this.keyD?.isDown) dir += 1;
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads[0];
        if (pad && Math.abs(pad.axes[0] || 0) > 0.2) {
          dir += Math.sign(pad.axes[0]);
        }
        if (dir !== 0) {
          this.setDt(this.dt + dir * dtSec * 1.15);
        }
      } else if (this.phase === "running" || this.phase === "launch") {
        if (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace)) {
          this.triggerShield();
        }
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads[0];
        const aPressed = Boolean(pad?.buttons?.[0]?.pressed);
        if (aPressed && !this.prevGamepadA) {
          this.triggerShield();
        }
        this.prevGamepadA = aPressed;
      }
    }
    finishRun(passed) {
      const stage = this.getCurrentStage();
      if (passed) {
        this.score += Math.round(this.stability * 3);
        this.sfx.playStageClear();
        const isFinal = this.stageIndex >= STAGES.length - 1;
        this.phase = isFinal ? "victory" : "stage_clear";
        this.screen = isFinal ? "gameover" : "playing";
        const summary = {
          passed: true,
          isFinalStage: isFinal,
          stageIndex: this.stageIndex,
          stageName: stage.name,
          exactVelocity: stage.vFn(stage.tAnchor),
          spikesAbsorbed: this.spikesAbsorbed,
          spikesTotal: this.spikes.length,
          stability: this.stability,
          score: this.score,
          ruleName: stage.ruleName,
          derivativeDisplay: stage.derivativeDisplay
        };
        this.bus.emit("run:summary", summary);
      } else {
        this.phase = "stage_fail";
        this.screen = "gameover";
        const summary = {
          passed: false,
          isFinalStage: false,
          stageIndex: this.stageIndex,
          stageName: stage.name,
          exactVelocity: stage.vFn(stage.tAnchor),
          spikesAbsorbed: this.spikesAbsorbed,
          spikesTotal: this.spikes.length,
          stability: 0,
          score: this.score,
          ruleName: stage.ruleName,
          derivativeDisplay: stage.derivativeDisplay
        };
        this.bus.emit("run:summary", summary);
      }
      this.emitTelemetry();
    }
    // --- Rendering ---
    renderTrackVisuals() {
      const g = this.gfx;
      g.clear();
      const stage = this.getCurrentStage();
      const b = this.bounds;
      const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
      const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
      g.fillStyle(330520, 0.52);
      g.fillRoundedRect(b.left - 18, b.top - 14, b.width + 36, b.height + 28, 12);
      g.lineStyle(1, 2282478, 0.18);
      g.strokeRoundedRect(b.left - 18, b.top - 14, b.width + 36, b.height + 28, 12);
      g.lineStyle(1, 3718648, 0.1);
      const cols = 10;
      for (let i = 0; i <= cols; i++) {
        const gx = b.left + b.width * i / cols;
        g.lineBetween(gx, b.top, gx, b.bottom);
      }
      const rows = 5;
      for (let j = 0; j <= rows; j++) {
        const gy = b.top + b.height * j / rows;
        g.lineBetween(b.left, gy, b.right, gy);
      }
      g.lineStyle(1.5, 6809849, 0.35);
      g.lineBetween(b.left, b.bottom, b.right, b.bottom);
      g.lineBetween(b.left, b.top, b.left, b.bottom);
      this.labelAxisT.setPosition(b.right, b.bottom + 5).setVisible(this.screen !== "title");
      this.labelAxisX.setPosition(b.left + 6, b.top - 2).setVisible(this.screen !== "title");
      const steps = 110;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = stage.tMin + (stage.tMax - stage.tMin) * i / steps;
        const p = this.curvePoint(t, true);
        pts.push({ x: p.x + shakeX, y: p.y + shakeY });
      }
      g.lineStyle(12, 440020, 0.16);
      this.strokePolyline(g, pts);
      g.lineStyle(5, 2282478, 0.65);
      this.strokePolyline(g, pts);
      g.lineStyle(2, 14742270, 0.95);
      this.strokePolyline(g, pts);
      g.fillStyle(6809849, 0.45);
      for (let i = 0; i <= steps; i += 10) {
        g.fillCircle(pts[i].x, pts[i].y, 2.5);
      }
      for (const r of this.ripples) {
        for (const side of [-1, 1]) {
          const rt = r.originT + side * r.radiusT;
          if (rt >= stage.tMin && rt <= stage.tMax) {
            const rp = this.curvePoint(rt, false);
            g.lineStyle(3, r.color, r.alpha * 0.9);
            g.strokeCircle(rp.x + shakeX, rp.y + shakeY, 10 + (1 - r.alpha) * 18);
            g.fillStyle(r.color, r.alpha * 0.85);
            g.fillCircle(rp.x + shakeX, rp.y + shakeY, 5);
          }
        }
        const segA = Math.max(stage.tMin, r.originT - r.radiusT);
        const segB = Math.min(stage.tMax, r.originT + r.radiusT);
        const ripplePts = [];
        for (let k = 0; k <= 24; k++) {
          const tt = segA + (segB - segA) * k / 24;
          const pp = this.curvePoint(tt, false);
          ripplePts.push({ x: pp.x + shakeX, y: pp.y + shakeY });
        }
        g.lineStyle(6, r.color, r.alpha * 0.45);
        this.strokePolyline(g, ripplePts);
      }
      const showSecantUI = this.screen !== "title" && (this.phase === "secant" || this.phase === "rule_select" || this.phase === "formula_select");
      if (showSecantUI) {
        this.renderSecantAndTangent(g, stage, shakeX, shakeY);
      } else {
        this.labelP.setVisible(false);
        this.labelQ.setVisible(false);
        this.labelDt.setVisible(false);
        this.labelDx.setVisible(false);
        this.labelSlope.setVisible(false);
      }
      if (this.phase === "launch" || this.phase === "running") {
        this.renderStormSpikes(g, shakeX, shakeY);
      }
      const activeT = this.screen === "title" ? this.demoT : this.phase === "running" || this.phase === "launch" || this.phase === "stage_clear" || this.phase === "victory" ? Math.min(stage.tMax, this.trainT) : stage.tMin + 0.25;
      const trainPt = this.curvePoint(activeT, true);
      const angle = this.screenSlopeAngle(activeT);
      this.maglevSprite.setPosition(trainPt.x + shakeX, trainPt.y + shakeY);
      this.maglevSprite.setRotation(angle);
      this.maglevSprite.setVisible(true);
      if (this.screen === "title" || this.phase === "running" || this.phase === "launch") {
        const beamLen = this.scale.width < 700 ? 115 : 175;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const bx1 = trainPt.x + shakeX - cos * beamLen * 0.65;
        const by1 = trainPt.y + shakeY - sin * beamLen * 0.65;
        const bx2 = trainPt.x + shakeX + cos * beamLen;
        const by2 = trainPt.y + shakeY + sin * beamLen;
        const beamColor = this.shieldTimer > 0 ? 3462041 : 3718648;
        g.lineStyle(5, beamColor, 0.22);
        g.lineBetween(bx1, by1, bx2, by2);
        g.lineStyle(2, beamColor, 0.85);
        g.lineBetween(bx1, by1, bx2, by2);
      }
      if (this.shieldTimer > 0) {
        const pulse = 0.85 + 0.15 * Math.sin(this.elapsedSec * 24);
        const r = (this.scale.height < 480 ? 52 : 68) * pulse;
        const cx = trainPt.x + shakeX;
        const cy = trainPt.y + shakeY - 6;
        g.fillStyle(2282478, 0.16);
        g.fillCircle(cx, cy, r);
        g.lineStyle(3, 3462041, 0.9);
        g.strokeCircle(cx, cy, r);
        g.lineStyle(1.5, 11006928, 0.7);
        this.strokeHexagon(g, cx, cy, r * 0.84, this.elapsedSec * 1.4);
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        g.fillStyle(s.color, alpha);
        g.fillCircle(s.x, s.y, s.size * alpha);
      }
    }
    renderSecantAndTangent(g, stage, shakeX, shakeY) {
      const t0 = stage.tAnchor;
      const t1 = t0 + this.dt;
      const pPt = this.curvePoint(t0, false);
      const qPt = this.curvePoint(t1, false);
      const px = pPt.x + shakeX;
      const py = pPt.y + shakeY;
      const qx = qPt.x + shakeX;
      const qy = qPt.y + shakeY;
      const locked = this.tangentLocked;
      const lineColor = locked ? 3462041 : 16498468;
      let dirX = qx - px;
      let dirY = qy - py;
      if (locked || Math.hypot(dirX, dirY) < 2) {
        const ang = this.screenSlopeAngle(t0);
        dirX = Math.cos(ang);
        dirY = Math.sin(ang);
      } else {
        const len = Math.hypot(dirX, dirY);
        dirX /= len;
        dirY /= len;
      }
      const ext = Math.max(this.bounds.width * 0.42, 240);
      g.lineStyle(8, lineColor, 0.18);
      g.lineBetween(px - dirX * ext, py - dirY * ext, px + dirX * ext, py + dirY * ext);
      g.lineStyle(2.5, lineColor, 0.95);
      g.lineBetween(px - dirX * ext, py - dirY * ext, px + dirX * ext, py + dirY * ext);
      if (!locked && Math.abs(qx - px) > 16) {
        g.fillStyle(16498468, 0.1);
        g.fillTriangle(px, py, qx, py, qx, qy);
        g.lineStyle(1.5, 16498468, 0.75);
        g.lineBetween(px, py, qx, py);
        g.lineStyle(1.5, 3718648, 0.75);
        g.lineBetween(qx, py, qx, qy);
        this.labelDt.setText(`\u0394t = ${this.dt.toFixed(2)}`).setPosition((px + qx) * 0.5, py + 6).setVisible(true);
        const dxVal = stage.xFn(t1) - stage.xFn(t0);
        this.labelDx.setText(`\u0394x = ${dxVal.toFixed(2)}`).setPosition(qx + (qx >= px ? 8 : -78), (py + qy) * 0.5).setVisible(true);
      } else {
        this.labelDt.setVisible(false);
        this.labelDx.setVisible(false);
      }
      const pulseP = 1 + 0.14 * Math.sin(this.elapsedSec * 5);
      g.lineStyle(2.5, 2282478, 0.95);
      g.strokeCircle(px, py, 14 * pulseP);
      g.fillStyle(6809849, 1);
      g.fillCircle(px, py, 6);
      this.labelP.setText(`P(t\u2080=${t0.toFixed(1)})`).setPosition(px, py - 20).setVisible(true);
      if (!locked) {
        const pulseQ = 1 + 0.16 * Math.sin(this.elapsedSec * 7);
        g.fillStyle(16498468, 0.22);
        g.fillCircle(qx, qy, 24 * pulseQ);
        g.lineStyle(3, 16498468, 1);
        g.strokeCircle(qx, qy, 15);
        g.fillStyle(16708551, 1);
        g.fillCircle(qx, qy, 6.5);
        this.labelQ.setText(`Q (DRAG \u2192 P)`).setPosition(qx, qy - 24).setVisible(true);
        this.labelSlope.setVisible(false);
      } else {
        this.labelQ.setVisible(false);
        this.labelSlope.setText(`TANGENT LOCKED  v(${t0.toFixed(1)}) = ${stage.vFn(t0).toFixed(2)}`).setPosition(px, py - 46).setVisible(true);
      }
    }
    renderStormSpikes(g, shakeX, shakeY) {
      for (const sp of this.spikes) {
        const pt = this.curvePoint(sp.t, false);
        const droneY = Math.max(this.bounds.top + 22, pt.y - 62);
        const hover = Math.sin(this.elapsedSec * 5 + sp.t * 3) * 5;
        if (sp.sprite) {
          sp.sprite.setPosition(pt.x + shakeX, droneY + hover + shakeY);
          if (sp.state === "smoothed") {
            sp.sprite.setAlpha(0.28).setTint(3462041);
          } else if (sp.state === "hit") {
            sp.sprite.setAlpha(0.45).setTint(16007006);
          } else if (sp.state === "warning") {
            sp.sprite.setAlpha(1).clearTint();
          } else {
            sp.sprite.setAlpha(0.75).clearTint();
          }
        }
        if (sp.state === "warning") {
          const flash = 0.55 + 0.45 * Math.sin(this.elapsedSec * 30);
          g.lineStyle(12, 16007006, 0.18 * flash);
          g.lineBetween(pt.x + shakeX, droneY + hover + 16, pt.x + shakeX, pt.y + shakeY);
          g.lineStyle(2.5, 16478597, 0.95);
          let ly = droneY + hover + 16;
          let lx = pt.x + shakeX;
          const segments = 5;
          for (let k = 1; k <= segments; k++) {
            const ny = import_phaser.default.Math.Linear(droneY + hover + 16, pt.y + shakeY, k / segments);
            const nx = pt.x + shakeX + (k < segments ? (Math.random() - 0.5) * 18 : 0);
            g.lineBetween(lx, ly, nx, ny);
            lx = nx;
            ly = ny;
          }
          g.lineStyle(2.5, 16007006, 0.9 * flash);
          g.strokeCircle(pt.x + shakeX, pt.y + shakeY, 16 + flash * 8);
        }
      }
    }
    strokePolyline(g, pts) {
      if (pts.length < 2) return;
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    }
    strokeHexagon(g, cx, cy, radius, rot) {
      g.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = rot + i * Math.PI / 3;
        const hx = cx + Math.cos(a) * radius;
        const hy = cy + Math.sin(a) * radius;
        if (i === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      g.strokePath();
    }
    getTelemetry() {
      const stage = this.getCurrentStage();
      const t0 = stage.tAnchor;
      const avgSlope = Math.abs(this.dt) > 5e-4 ? (stage.xFn(t0 + this.dt) - stage.xFn(t0)) / this.dt : stage.vFn(t0);
      const evalT = this.phase === "running" || this.phase === "launch" ? this.trainT : t0;
      const instSlope = stage.vFn(evalT);
      const accel = stage.aFn(evalT);
      const shieldCharge = this.shieldTimer > 0 ? this.shieldTimer / SHIELD_DURATION_SEC : this.shieldCooldown > 0 ? 1 - this.shieldCooldown / SHIELD_COOLDOWN_SEC : 1;
      return {
        screen: this.screen,
        phase: this.phase,
        stageIndex: this.stageIndex,
        stageCount: STAGES.length,
        stageName: stage.name,
        equationDisplay: stage.equationDisplay,
        derivativeDisplay: stage.derivativeDisplay,
        dt: this.dt,
        avgSlope,
        instSlope,
        accel,
        trainT: this.trainT,
        trainProgress: (this.trainT - stage.tMin) / (stage.tMax - stage.tMin),
        stability: this.stability,
        shieldActive: this.shieldTimer > 0,
        shieldCharge: Math.max(0, Math.min(1, shieldCharge)),
        score: this.score,
        lives: Math.ceil(this.stability / 25),
        spikesAbsorbed: this.spikesAbsorbed,
        spikesTotal: this.spikes.length,
        tangentLocked: this.tangentLocked
      };
    }
    emitTelemetry() {
      if (!this.bus) return;
      this.bus.emit("telemetry", this.getTelemetry(), this.getCurrentStage());
    }
  };

  // src/ui.ts
  var HudController = class {
    bus;
    isCoarse;
    hudRoot = document.getElementById("hud-root");
    titleOverlay = document.getElementById("title-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    startBtn = document.getElementById("start-btn");
    muteBtn = document.getElementById("mute-btn");
    restartBtn = document.getElementById("restart-btn");
    shieldBtn = document.getElementById("shield-btn");
    dtSlider = document.getElementById("dt-slider");
    stageBadge = document.getElementById("stage-badge");
    phasePill = document.getElementById("phase-pill");
    stageTitle = document.getElementById("stage-title");
    stageEq = document.getElementById("stage-eq");
    m1Label = document.getElementById("m1-label");
    m1Val = document.getElementById("m1-val");
    m2Label = document.getElementById("m2-label");
    m2Val = document.getElementById("m2-val");
    m3Label = document.getElementById("m3-label");
    m3Val = document.getElementById("m3-val");
    m4Val = document.getElementById("m4-val");
    statusBanner = document.getElementById("status-banner");
    bannerTimer = null;
    dockSecant = document.getElementById("dock-secant");
    dockRule = document.getElementById("dock-rule");
    dockRun = document.getElementById("dock-run");
    secantHint = document.getElementById("secant-hint");
    rulePrompt = document.getElementById("rule-prompt");
    ruleStepTag = document.getElementById("rule-step-tag");
    ruleChoices = document.getElementById("rule-choices");
    formulaChoices = document.getElementById("formula-choices");
    stabilityFill = document.getElementById("stability-fill");
    shieldFill = document.getElementById("shield-fill");
    summaryKicker = document.getElementById("summary-kicker");
    summaryTitle = document.getElementById("summary-title");
    summaryDesc = document.getElementById("summary-desc");
    statVel = document.getElementById("stat-vel");
    statSpikes = document.getElementById("stat-spikes");
    statStab = document.getElementById("stat-stab");
    statScore = document.getElementById("stat-score");
    summaryPrimaryBtn = document.getElementById("summary-primary-btn");
    summaryReplayBtn = document.getElementById("summary-replay-btn");
    lastPhase = "title";
    activeStageId = -1;
    summaryAction = "next";
    constructor(bus) {
      this.bus = bus;
      this.isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindEvents();
      this.updateDeviceCopy();
    }
    updateDeviceCopy() {
      if (this.isCoarse) {
        this.secantHint.innerHTML = "Drag gold node <span>Q(t + \u0394t)</span> onto cyan anchor <span>P(t)</span> to collapse \u0394t \u2192 0";
        this.shieldBtn.textContent = "TAP DERIVATIVE SHIELD";
      } else {
        this.secantHint.innerHTML = "Drag gold node <span>Q(t + \u0394t)</span> onto <span>P(t)</span> (or use \u25C0 \u25B6 keys) until \u0394t \u2192 0";
        this.shieldBtn.textContent = "DERIVATIVE SHIELD [SPACE]";
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => {
        if (this.startBtn.disabled) return;
        this.bus.emit("ui:start");
      });
      this.muteBtn.addEventListener("click", () => {
        this.bus.emit("ui:toggle_mute");
      });
      this.restartBtn.addEventListener("click", () => {
        this.bus.emit("ui:restart_stage");
      });
      this.dtSlider.addEventListener("input", () => {
        const val = parseFloat(this.dtSlider.value);
        if (!Number.isNaN(val)) {
          this.bus.emit("ui:set_dt", val);
        }
      });
      this.shieldBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.bus.emit("ui:shield");
      });
      this.summaryPrimaryBtn.addEventListener("click", () => {
        if (this.summaryAction === "next") {
          this.bus.emit("ui:next_stage");
        } else if (this.summaryAction === "new_campaign") {
          this.bus.emit("ui:new_campaign");
        } else {
          this.bus.emit("ui:restart_stage");
        }
      });
      this.summaryReplayBtn.addEventListener("click", () => {
        this.bus.emit("ui:restart_stage");
      });
    }
    setSceneReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "START TEST RUN";
    }
    setMuted(muted) {
      this.muteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    showBanner(text, variant = "info", durationMs = 2e3) {
      this.statusBanner.textContent = text;
      this.statusBanner.className = "visible" + (variant !== "info" ? ` ${variant}` : "");
      if (this.bannerTimer !== null) {
        window.clearTimeout(this.bannerTimer);
      }
      this.bannerTimer = window.setTimeout(() => {
        this.statusBanner.classList.remove("visible");
        this.bannerTimer = null;
      }, durationMs);
    }
    configureStage(stage) {
      this.activeStageId = stage.id;
      const minDt = -(stage.tAnchor - stage.tMin - 0.15);
      const maxDt = stage.tMax - stage.tAnchor - 0.15;
      this.dtSlider.min = minDt.toFixed(2);
      this.dtSlider.max = maxDt.toFixed(2);
      this.dtSlider.value = stage.initialDt.toFixed(2);
      this.buildRuleButtons();
      this.buildFormulaButtons(stage);
    }
    buildRuleButtons() {
      this.ruleChoices.innerHTML = "";
      for (const card of RULE_CARDS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.dataset.rule = card.type;
        btn.innerHTML = `<span class="choice-title">${card.title}</span><span class="choice-sub">${card.formula}</span>`;
        btn.addEventListener("click", () => {
          this.bus.emit("ui:select_rule", card.type);
        });
        this.ruleChoices.appendChild(btn);
      }
    }
    buildFormulaButtons(stage) {
      this.formulaChoices.innerHTML = "";
      const opts = [...stage.formulaOptions];
      const shift = (stage.id - 1) % opts.length;
      const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
      for (const opt of rotated) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn formula-card";
        btn.dataset.formulaId = opt.id;
        btn.innerHTML = `<span class="choice-title">${opt.label}</span>`;
        btn.addEventListener("click", () => {
          this.bus.emit("ui:select_formula", opt.id);
        });
        this.formulaChoices.appendChild(btn);
      }
    }
    flashRuleFeedback(rule, ok) {
      const btn = this.ruleChoices.querySelector(`[data-rule="${rule}"]`);
      if (!btn) return;
      btn.classList.remove("correct", "wrong");
      btn.classList.add(ok ? "correct" : "wrong");
      if (!ok) {
        window.setTimeout(() => btn.classList.remove("wrong"), 550);
      }
    }
    flashFormulaFeedback(id, ok) {
      const btn = this.formulaChoices.querySelector(`[data-formula-id="${id}"]`);
      if (!btn) return;
      btn.classList.remove("correct", "wrong");
      btn.classList.add(ok ? "correct" : "wrong");
      if (!ok) {
        window.setTimeout(() => btn.classList.remove("wrong"), 550);
      }
    }
    showSummary(summary) {
      this.summaryOverlay.classList.remove("hud-hidden");
      this.statVel.textContent = `${summary.exactVelocity.toFixed(2)} m/s`;
      this.statSpikes.textContent = `${summary.spikesAbsorbed} / ${summary.spikesTotal}`;
      this.statStab.textContent = `${Math.round(summary.stability)}%`;
      this.statScore.textContent = `${summary.score}`;
      if (!summary.passed) {
        this.summaryAction = "retry";
        this.summaryKicker.textContent = "MAGNETIC STORM OVERLOAD";
        this.summaryTitle.textContent = "TRACK STABILITY LOST";
        this.summaryDesc.textContent = `Deploy the Derivative Shield just before voltage spikes hit to smooth out ${summary.ruleName} slopes.`;
        this.summaryPrimaryBtn.textContent = "RETRY STAGE";
        this.summaryReplayBtn.classList.add("hud-hidden");
      } else if (summary.isFinalStage) {
        this.summaryAction = "new_campaign";
        this.summaryKicker.textContent = "ALL 5 TRACKS CERTIFIED";
        this.summaryTitle.textContent = "CHIEF MAGLEV ENGINEER";
        this.summaryDesc.textContent = "Mastered Secant-to-Tangent limits plus Power, Product, Quotient, and Chain Rule propulsion curves!";
        this.summaryPrimaryBtn.textContent = "PLAY AGAIN";
        this.summaryReplayBtn.classList.add("hud-hidden");
      } else {
        this.summaryAction = "next";
        this.summaryKicker.textContent = `STAGE ${summary.stageIndex + 1} COMPLETE`;
        this.summaryTitle.textContent = `${summary.ruleName.toUpperCase()} VERIFIED`;
        this.summaryDesc.textContent = `Calibrated ${summary.derivativeDisplay} with smooth tangent propulsion.`;
        this.summaryPrimaryBtn.textContent = "NEXT STAGE";
        this.summaryReplayBtn.classList.remove("hud-hidden");
      }
    }
    hideSummary() {
      this.summaryOverlay.classList.add("hud-hidden");
    }
    updateTelemetry(t, stage) {
      if (this.activeStageId !== stage.id) {
        this.configureStage(stage);
      }
      if (t.screen === "title") {
        this.titleOverlay.classList.remove("hud-hidden");
        this.hudRoot.classList.add("hud-hidden");
        this.summaryOverlay.classList.add("hud-hidden");
        return;
      }
      this.titleOverlay.classList.add("hud-hidden");
      this.hudRoot.classList.remove("hud-hidden");
      this.stageBadge.textContent = `STAGE ${t.stageIndex + 1} / ${t.stageCount}`;
      this.stageTitle.textContent = t.stageName;
      this.stageEq.textContent = t.equationDisplay;
      this.m4Val.textContent = `${t.score}`;
      if (t.phase === "secant") {
        this.phasePill.textContent = "1. SECANT LOCK";
        this.m1Label.textContent = "\u0394t";
        this.m1Val.textContent = t.dt.toFixed(3);
        this.m1Val.className = "metric-val " + (Math.abs(t.dt) < 0.2 ? "emerald" : "amber");
        this.m2Label.textContent = "Avg \u0394x/\u0394t";
        this.m2Val.textContent = t.avgSlope.toFixed(2);
        this.m2Val.className = "metric-val";
        this.m3Label.textContent = "Tangent v(t\u2080)";
        this.m3Val.textContent = t.tangentLocked ? `${t.instSlope.toFixed(2)}` : "COLLAPSE \u0394t";
        this.m3Val.className = "metric-val " + (t.tangentLocked ? "emerald" : "amber");
        if (document.activeElement !== this.dtSlider) {
          this.dtSlider.value = t.dt.toFixed(2);
        }
      } else if (t.phase === "rule_select" || t.phase === "formula_select") {
        this.phasePill.textContent = "2. RULE MODULE";
        this.m1Label.textContent = "t\u2080 Anchor";
        this.m1Val.textContent = `${stage.tAnchor.toFixed(1)}s`;
        this.m1Val.className = "metric-val";
        this.m2Label.textContent = "Locked v(t\u2080)";
        this.m2Val.textContent = `${t.instSlope.toFixed(2)}`;
        this.m2Val.className = "metric-val emerald";
        this.m3Label.textContent = "Rule Module";
        this.m3Val.textContent = t.phase === "rule_select" ? "SELECT" : stage.ruleName.toUpperCase();
        this.m3Val.className = "metric-val amber";
      } else {
        this.phasePill.textContent = "3. TEST RUN";
        this.m1Label.textContent = "Time t";
        this.m1Val.textContent = `${t.trainT.toFixed(2)}s`;
        this.m1Val.className = "metric-val";
        this.m2Label.textContent = "Speed v(t)";
        this.m2Val.textContent = `${t.instSlope.toFixed(2)}`;
        this.m2Val.className = "metric-val emerald";
        this.m3Label.textContent = "Accel a(t)";
        this.m3Val.textContent = `${t.accel.toFixed(2)}`;
        this.m3Val.className = "metric-val amber";
      }
      if (t.phase !== this.lastPhase) {
        this.lastPhase = t.phase;
        this.dockSecant.classList.toggle("hud-hidden", t.phase !== "secant");
        this.dockRule.classList.toggle(
          "hud-hidden",
          t.phase !== "rule_select" && t.phase !== "formula_select"
        );
        this.dockRun.classList.toggle(
          "hud-hidden",
          t.phase !== "launch" && t.phase !== "running"
        );
        if (t.phase === "rule_select") {
          this.rulePrompt.innerHTML = `Select the differentiation rule for <em>${stage.equationDisplay}</em>:`;
          this.ruleStepTag.textContent = "STEP 1 / 2";
          this.ruleChoices.classList.remove("hud-hidden");
          this.formulaChoices.classList.add("hud-hidden");
        } else if (t.phase === "formula_select") {
          this.rulePrompt.innerHTML = `Lock velocity controller <em>v(t) = x'(t)</em> using ${stage.ruleName}:`;
          this.ruleStepTag.textContent = "STEP 2 / 2";
          this.ruleChoices.classList.add("hud-hidden");
          this.formulaChoices.classList.remove("hud-hidden");
        }
      }
      if (t.phase === "launch" || t.phase === "running") {
        const stabPct = Math.max(0, Math.min(100, t.stability));
        this.stabilityFill.style.width = `${stabPct}%`;
        this.stabilityFill.classList.toggle("low", stabPct <= 50);
        const chargePct = Math.max(0, Math.min(100, t.shieldCharge * 100));
        this.shieldFill.style.width = `${chargePct}%`;
        this.shieldBtn.classList.toggle("active", t.shieldActive);
        this.shieldBtn.classList.toggle("cooldown", !t.shieldActive && t.shieldCharge < 0.99);
        if (t.shieldActive) {
          this.shieldBtn.textContent = "SHIELD ACTIVE";
        } else if (t.shieldCharge < 0.99) {
          this.shieldBtn.textContent = "RECHARGING...";
        } else {
          this.shieldBtn.textContent = this.isCoarse ? "TAP DERIVATIVE SHIELD" : "DERIVATIVE SHIELD [SPACE]";
        }
      }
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
    bgm: "assets/audio/bgm_maglev.mp3",
    slider_tick: "assets/audio/sfx_slider_tick.wav",
    tangent_lock: "assets/audio/sfx_tangent_lock.wav",
    module_click: "assets/audio/sfx_module_click.wav",
    module_correct: "assets/audio/sfx_module_correct.wav",
    module_wrong: "assets/audio/sfx_module_wrong.wav",
    maglev_launch: "assets/audio/sfx_maglev_launch.wav",
    shield_deploy: "assets/audio/sfx_shield_deploy.wav",
    shield_absorb: "assets/audio/sfx_shield_absorb.wav",
    storm_zap: "assets/audio/sfx_storm_zap.wav",
    stage_clear: "assets/audio/sfx_stage_clear.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "secant_tangent_muted",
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
    playSliderTick(closeness01) {
      const rate = 0.8 + Math.max(0, Math.min(1, closeness01)) * 0.75;
      this.audio.playSfx("slider_tick", { volume: 0.35, rate, minGapMs: 65 });
    }
    playTangentLock() {
      this.audio.playSfx("tangent_lock", { volume: 0.85 });
    }
    playClick() {
      this.audio.playSfx("module_click", { volume: 0.55 });
    }
    playCorrect() {
      this.audio.playSfx("module_correct", { volume: 0.8 });
    }
    playWrong() {
      this.audio.playSfx("module_wrong", { volume: 0.7 });
    }
    playLaunch() {
      this.audio.playSfx("maglev_launch", { volume: 0.8 });
    }
    playShieldDeploy() {
      this.audio.playSfx("shield_deploy", { volume: 0.75 });
    }
    playShieldAbsorb() {
      this.audio.playSfx("shield_absorb", { volume: 0.85 });
    }
    playStormZap() {
      this.audio.playSfx("storm_zap", { volume: 0.8 });
    }
    playStageClear() {
      this.audio.playSfx("stage_clear", { volume: 0.85 });
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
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
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const bus = new eventemitter3_default();
    const sound = new SoundController();
    void sound.preload();
    const hud = new HudController(bus);
    hud.setMuted(sound.isMuted());
    const trackScene = new TrackScene();
    trackScene.bindServices(bus, sound);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#060b17",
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
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          g.canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [trackScene]
    });
    bus.on("scene:ready", () => {
      hud.setSceneReady();
    });
    bus.on("ui:start", () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      hud.hideSummary();
      trackScene.startNewCampaign();
    });
    bus.on("ui:new_campaign", () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      hud.hideSummary();
      trackScene.startNewCampaign();
    });
    bus.on("ui:next_stage", () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      hud.hideSummary();
      trackScene.nextStage();
    });
    bus.on("ui:restart_stage", () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      hud.hideSummary();
      trackScene.restartStage();
    });
    bus.on("ui:toggle_mute", () => {
      const muted = sound.toggleMute();
      hud.setMuted(muted);
    });
    bus.on("ui:set_dt", (val) => {
      sound.unlockAndStartBgm();
      trackScene.setDt(val);
    });
    bus.on("ui:select_rule", (rule) => {
      sound.unlockAndStartBgm();
      trackScene.selectRule(rule);
    });
    bus.on("ui:select_formula", (id) => {
      sound.unlockAndStartBgm();
      trackScene.selectFormula(id);
    });
    bus.on("ui:shield", () => {
      sound.unlockAndStartBgm();
      trackScene.triggerShield();
    });
    bus.on("telemetry", (snap, stage) => {
      hud.updateTelemetry(snap, stage);
    });
    bus.on("banner", (payload) => {
      hud.showBanner(payload.text, payload.variant ?? "info");
    });
    bus.on("rule:feedback", (payload) => {
      hud.flashRuleFeedback(payload.rule, payload.ok);
    });
    bus.on("formula:feedback", (payload) => {
      hud.flashFormulaFeedback(payload.id, payload.ok);
    });
    bus.on("run:summary", (summary) => {
      hud.showSummary(summary);
    });
    window.game = {
      get state() {
        const snap = trackScene.getTelemetry();
        const stage = trackScene.getCurrentStage();
        return {
          screen: snap.screen,
          phase: snap.phase,
          stageIndex: snap.stageIndex,
          score: snap.score,
          lives: snap.lives,
          stability: snap.stability,
          dt: snap.dt,
          avgSlope: snap.avgSlope,
          instSlope: snap.instSlope,
          tangentLocked: snap.tangentLocked,
          shieldActive: snap.shieldActive,
          player: {
            t: snap.trainT,
            x: stage.xFn(snap.trainT),
            v: snap.instSlope,
            a: snap.accel
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          trackScene.stepSimulation(dt);
        }
      },
      startGame() {
        hud.hideSummary();
        trackScene.startNewCampaign();
      },
      setDt(dt) {
        trackScene.setDt(dt);
      },
      selectRule(rule) {
        trackScene.selectRule(rule);
      },
      selectFormula(id) {
        trackScene.selectFormula(id);
      },
      triggerShield() {
        trackScene.triggerShield();
      },
      nextStage() {
        hud.hideSummary();
        trackScene.nextStage();
      },
      restartStage() {
        hud.hideSummary();
        trackScene.restartStage();
      },
      pause() {
        game.scene.pause("TrackScene");
      },
      resume() {
        game.scene.resume("TrackScene");
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXNNazh0ZS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zY2VuZXMvVHJhY2tTY2VuZS50cyIsICIuLi9zcmMvc3RhZ2VzLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgVHJhY2tTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RyYWNrU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBSdWxlVHlwZSwgUnVuU3VtbWFyeSwgU3RhZ2VDb25maWcsIFRlbGVtZXRyeVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IHVua25vd24gfSB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwgeyBfcmVuZGVyT3B0aW9ucz86IHsgd3JhcEZyYW1lOiBib29sZWFuIH0gfVxuICAgIHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7XG4gICAgICAgIF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuO1xuICAgICAgICBydW4/OiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgICBmcmFtZT86IHtcbiAgICAgICAgICB1MDogbnVtYmVyO1xuICAgICAgICAgIHYwOiBudW1iZXI7XG4gICAgICAgICAgdTE6IG51bWJlcjtcbiAgICAgICAgICB2MTogbnVtYmVyO1xuICAgICAgICAgIHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUzogbnVtYmVyOyB3cmFwVDogbnVtYmVyIH0gfTtcbiAgICAgICAgfTtcbiAgICAgICAgdXZNYXRyaXg/OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkIHx8ICF0ZXh0dXJlci5ydW4pIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4Py5xdWFkKSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gY29udGludWUgd2l0aCBmYWxsYmFjayBmb250c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGJ1cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4gIHZvaWQgc291bmQucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKGJ1cyk7XG4gIGh1ZC5zZXRNdXRlZChzb3VuZC5pc011dGVkKCkpO1xuXG4gIGNvbnN0IHRyYWNrU2NlbmUgPSBuZXcgVHJhY2tTY2VuZSgpO1xuICB0cmFja1NjZW5lLmJpbmRTZXJ2aWNlcyhidXMsIHNvdW5kKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MGIxNycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGc6IFBoYXNlci5HYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnKTtcbiAgICAgICAgZy5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFt0cmFja1NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gV2lyZSBIVUQgLT4gU2NlbmUgZXZlbnRzXG4gIGJ1cy5vbignc2NlbmU6cmVhZHknLCAoKSA9PiB7XG4gICAgaHVkLnNldFNjZW5lUmVhZHkoKTtcbiAgfSk7XG5cbiAgYnVzLm9uKCd1aTpzdGFydCcsICgpID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgIGh1ZC5oaWRlU3VtbWFyeSgpO1xuICAgIHRyYWNrU2NlbmUuc3RhcnROZXdDYW1wYWlnbigpO1xuICB9KTtcblxuICBidXMub24oJ3VpOm5ld19jYW1wYWlnbicsICgpID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgIGh1ZC5oaWRlU3VtbWFyeSgpO1xuICAgIHRyYWNrU2NlbmUuc3RhcnROZXdDYW1wYWlnbigpO1xuICB9KTtcblxuICBidXMub24oJ3VpOm5leHRfc3RhZ2UnLCAoKSA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZC5wbGF5Q2xpY2soKTtcbiAgICBodWQuaGlkZVN1bW1hcnkoKTtcbiAgICB0cmFja1NjZW5lLm5leHRTdGFnZSgpO1xuICB9KTtcblxuICBidXMub24oJ3VpOnJlc3RhcnRfc3RhZ2UnLCAoKSA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZC5wbGF5Q2xpY2soKTtcbiAgICBodWQuaGlkZVN1bW1hcnkoKTtcbiAgICB0cmFja1NjZW5lLnJlc3RhcnRTdGFnZSgpO1xuICB9KTtcblxuICBidXMub24oJ3VpOnRvZ2dsZV9tdXRlJywgKCkgPT4ge1xuICAgIGNvbnN0IG11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgIGh1ZC5zZXRNdXRlZChtdXRlZCk7XG4gIH0pO1xuXG4gIGJ1cy5vbigndWk6c2V0X2R0JywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0cmFja1NjZW5lLnNldER0KHZhbCk7XG4gIH0pO1xuXG4gIGJ1cy5vbigndWk6c2VsZWN0X3J1bGUnLCAocnVsZTogUnVsZVR5cGUpID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRyYWNrU2NlbmUuc2VsZWN0UnVsZShydWxlKTtcbiAgfSk7XG5cbiAgYnVzLm9uKCd1aTpzZWxlY3RfZm9ybXVsYScsIChpZDogc3RyaW5nKSA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0cmFja1NjZW5lLnNlbGVjdEZvcm11bGEoaWQpO1xuICB9KTtcblxuICBidXMub24oJ3VpOnNoaWVsZCcsICgpID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRyYWNrU2NlbmUudHJpZ2dlclNoaWVsZCgpO1xuICB9KTtcblxuICAvLyBXaXJlIFNjZW5lIC0+IEhVRCBldmVudHNcbiAgYnVzLm9uKCd0ZWxlbWV0cnknLCAoc25hcDogVGVsZW1ldHJ5U25hcHNob3QsIHN0YWdlOiBTdGFnZUNvbmZpZykgPT4ge1xuICAgIGh1ZC51cGRhdGVUZWxlbWV0cnkoc25hcCwgc3RhZ2UpO1xuICB9KTtcblxuICBidXMub24oJ2Jhbm5lcicsIChwYXlsb2FkOiB7IHRleHQ6IHN0cmluZzsgdmFyaWFudD86ICdpbmZvJyB8ICdzdWNjZXNzJyB8ICdkYW5nZXInIH0pID0+IHtcbiAgICBodWQuc2hvd0Jhbm5lcihwYXlsb2FkLnRleHQsIHBheWxvYWQudmFyaWFudCA/PyAnaW5mbycpO1xuICB9KTtcblxuICBidXMub24oJ3J1bGU6ZmVlZGJhY2snLCAocGF5bG9hZDogeyBydWxlOiBSdWxlVHlwZTsgb2s6IGJvb2xlYW4gfSkgPT4ge1xuICAgIGh1ZC5mbGFzaFJ1bGVGZWVkYmFjayhwYXlsb2FkLnJ1bGUsIHBheWxvYWQub2spO1xuICB9KTtcblxuICBidXMub24oJ2Zvcm11bGE6ZmVlZGJhY2snLCAocGF5bG9hZDogeyBpZDogc3RyaW5nOyBvazogYm9vbGVhbiB9KSA9PiB7XG4gICAgaHVkLmZsYXNoRm9ybXVsYUZlZWRiYWNrKHBheWxvYWQuaWQsIHBheWxvYWQub2spO1xuICB9KTtcblxuICBidXMub24oJ3J1bjpzdW1tYXJ5JywgKHN1bW1hcnk6IFJ1blN1bW1hcnkpID0+IHtcbiAgICBodWQuc2hvd1N1bW1hcnkoc3VtbWFyeSk7XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0cmFja1NjZW5lLmdldFRlbGVtZXRyeSgpO1xuICAgICAgY29uc3Qgc3RhZ2UgPSB0cmFja1NjZW5lLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgICAgcGhhc2U6IHNuYXAucGhhc2UsXG4gICAgICAgIHN0YWdlSW5kZXg6IHNuYXAuc3RhZ2VJbmRleCxcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzbmFwLmxpdmVzLFxuICAgICAgICBzdGFiaWxpdHk6IHNuYXAuc3RhYmlsaXR5LFxuICAgICAgICBkdDogc25hcC5kdCxcbiAgICAgICAgYXZnU2xvcGU6IHNuYXAuYXZnU2xvcGUsXG4gICAgICAgIGluc3RTbG9wZTogc25hcC5pbnN0U2xvcGUsXG4gICAgICAgIHRhbmdlbnRMb2NrZWQ6IHNuYXAudGFuZ2VudExvY2tlZCxcbiAgICAgICAgc2hpZWxkQWN0aXZlOiBzbmFwLnNoaWVsZEFjdGl2ZSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgdDogc25hcC50cmFpblQsXG4gICAgICAgICAgeDogc3RhZ2UueEZuKHNuYXAudHJhaW5UKSxcbiAgICAgICAgICB2OiBzbmFwLmluc3RTbG9wZSxcbiAgICAgICAgICBhOiBzbmFwLmFjY2VsLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHRyYWNrU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgaHVkLmhpZGVTdW1tYXJ5KCk7XG4gICAgICB0cmFja1NjZW5lLnN0YXJ0TmV3Q2FtcGFpZ24oKTtcbiAgICB9LFxuICAgIHNldER0KGR0OiBudW1iZXIpIHtcbiAgICAgIHRyYWNrU2NlbmUuc2V0RHQoZHQpO1xuICAgIH0sXG4gICAgc2VsZWN0UnVsZShydWxlOiBSdWxlVHlwZSkge1xuICAgICAgdHJhY2tTY2VuZS5zZWxlY3RSdWxlKHJ1bGUpO1xuICAgIH0sXG4gICAgc2VsZWN0Rm9ybXVsYShpZDogc3RyaW5nKSB7XG4gICAgICB0cmFja1NjZW5lLnNlbGVjdEZvcm11bGEoaWQpO1xuICAgIH0sXG4gICAgdHJpZ2dlclNoaWVsZCgpIHtcbiAgICAgIHRyYWNrU2NlbmUudHJpZ2dlclNoaWVsZCgpO1xuICAgIH0sXG4gICAgbmV4dFN0YWdlKCkge1xuICAgICAgaHVkLmhpZGVTdW1tYXJ5KCk7XG4gICAgICB0cmFja1NjZW5lLm5leHRTdGFnZSgpO1xuICAgIH0sXG4gICAgcmVzdGFydFN0YWdlKCkge1xuICAgICAgaHVkLmhpZGVTdW1tYXJ5KCk7XG4gICAgICB0cmFja1NjZW5lLnJlc3RhcnRTdGFnZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdUcmFja1NjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnVHJhY2tTY2VuZScpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBTVEFHRVMgfSBmcm9tICcuLi9zdGFnZXMnO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgR2FtZVBoYXNlLCBHYW1lU2NyZWVuLCBSdWxlVHlwZSwgUnVuU3VtbWFyeSwgU3RhZ2VDb25maWcsIFRlbGVtZXRyeVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUHVsc2VSaXBwbGUge1xuICBvcmlnaW5UOiBudW1iZXI7XG4gIHJhZGl1c1Q6IG51bWJlcjtcbiAgbWF4UmFkaXVzVDogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUnVudGltZVNwaWtlIHtcbiAgdDogbnVtYmVyO1xuICBzZXZlcml0eTogbnVtYmVyO1xuICBzdGF0ZTogJ3BlbmRpbmcnIHwgJ3dhcm5pbmcnIHwgJ3Ntb290aGVkJyB8ICdoaXQnO1xuICBkaXN0b3J0aW9uOiBudW1iZXI7XG4gIHNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbn1cblxuaW50ZXJmYWNlIFRyYWlsU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFRyYWNrQm91bmRzIHtcbiAgbGVmdDogbnVtYmVyO1xuICByaWdodDogbnVtYmVyO1xuICB0b3A6IG51bWJlcjtcbiAgYm90dG9tOiBudW1iZXI7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICB4TWluOiBudW1iZXI7XG4gIHhNYXg6IG51bWJlcjtcbn1cblxuY29uc3QgVEFOR0VOVF9MT0NLX1RPTEVSQU5DRSA9IDAuMDU1O1xuY29uc3QgU0hJRUxEX0RVUkFUSU9OX1NFQyA9IDEuMTU7XG5jb25zdCBTSElFTERfQ09PTERPV05fU0VDID0gMS4zNTtcblxuZXhwb3J0IGNsYXNzIFRyYWNrU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJ1cyE6IEV2ZW50RW1pdHRlcjtcbiAgcHJpdmF0ZSBzZnghOiBTb3VuZENvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBnZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbWFnbGV2U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxhYmVsUCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsUSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsRHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbER4ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxTbG9wZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsQXhpc1QhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbEF4aXNYITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIHN0YWdlSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdGFiaWxpdHkgPSAxMDA7XG5cbiAgcHJpdmF0ZSBkdCA9IDEuNjtcbiAgcHJpdmF0ZSB0YW5nZW50TG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGFuZ2VudExvY2tEZWxheSA9IDA7XG4gIHByaXZhdGUgbGF1bmNoRGVsYXkgPSAwO1xuXG4gIHByaXZhdGUgdHJhaW5UID0gMDtcbiAgcHJpdmF0ZSBkZW1vVCA9IDA7XG4gIHByaXZhdGUgc2hpZWxkVGltZXIgPSAwO1xuICBwcml2YXRlIHNoaWVsZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBoaXRGbGFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaGFrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcblxuICBwcml2YXRlIGRyYWdnaW5nUSA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUaWNrRHQgPSAxLjY7XG4gIHByaXZhdGUgc3Bpa2VzQWJzb3JiZWQgPSAwO1xuXG4gIHByaXZhdGUgc3Bpa2VzOiBSdW50aW1lU3Bpa2VbXSA9IFtdO1xuICBwcml2YXRlIHJpcHBsZXM6IFB1bHNlUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFRyYWlsU3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIGJvdW5kczogVHJhY2tCb3VuZHMgPSB7XG4gICAgbGVmdDogNzAsXG4gICAgcmlnaHQ6IDEyMTAsXG4gICAgdG9wOiAxMjAsXG4gICAgYm90dG9tOiA1ODAsXG4gICAgd2lkdGg6IDExNDAsXG4gICAgaGVpZ2h0OiA0NjAsXG4gICAgeE1pbjogMCxcbiAgICB4TWF4OiAzMCxcbiAgfTtcblxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlTcGFjZT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5QT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RD86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRBID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUcmFja1NjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2VydmljZXMoYnVzOiBFdmVudEVtaXR0ZXIsIHNmeDogU291bmRDb250cm9sbGVyKTogdm9pZCB7XG4gICAgdGhpcy5idXMgPSBidXM7XG4gICAgdGhpcy5zZnggPSBzZng7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hZ2xldl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbWFnbGV2X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFnbGV2X3RyYWluJywgJ2Fzc2V0cy9zcHJpdGVzL21hZ2xldl90cmFpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0b3JtX3B5bG9uJywgJ2Fzc2V0cy9zcHJpdGVzL3N0b3JtX3B5bG9uLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHkgb24gc2NlbmUgY3JlYXRlL3Jlc3RhcnRcbiAgICBjb25zdCBpbml0aWFsU3RhZ2UgPSB0aGlzLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgIHRoaXMuZHQgPSBpbml0aWFsU3RhZ2UuaW5pdGlhbER0O1xuICAgIHRoaXMubGFzdFRpY2tEdCA9IGluaXRpYWxTdGFnZS5pbml0aWFsRHQ7XG4gICAgdGhpcy50YW5nZW50TG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy50YW5nZW50TG9ja0RlbGF5ID0gMDtcbiAgICB0aGlzLmxhdW5jaERlbGF5ID0gMDtcbiAgICB0aGlzLnNoaWVsZFRpbWVyID0gMDtcbiAgICB0aGlzLnNoaWVsZENvb2xkb3duID0gMDtcbiAgICB0aGlzLmhpdEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDA7XG4gICAgdGhpcy5kcmFnZ2luZ1EgPSBmYWxzZTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuc3Bpa2VzID0gW107XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLmRlbW9UID0gMDtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFBhcmFsbGF4IHNlYW1sZXNzIGhvcml6b250YWwgYmFja2dyb3VuZFxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnbWFnbGV2X2JnJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuZml0QmFja2dyb3VuZCh3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIGF0bW9zcGhlcmUgdmVpbCBzbyBnbG93aW5nIGN1cnZlIHRyYWNrcyBwb3Agd2l0aCBjcmlzcCBjb250cmFzdFxuICAgIHRoaXMuZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIE1hZ2xldiB0cmFpbiBzcHJpdGUgKDUxMngxMjgsIGZhY2luZyByaWdodClcbiAgICB0aGlzLm1hZ2xldlNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ21hZ2xldl90cmFpbicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC43MilcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgY29uc3QgZm9udFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMTMsIDI4LCAwLjc4KScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICB9O1xuXG4gICAgdGhpcy5sYWJlbFAgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQKHRcdTIwODApJywgeyAuLi5mb250U3R5bGUsIGNvbG9yOiAnIzY3ZThmOScgfSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMubGFiZWxRID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUSh0XHUyMDgwK1x1MDM5NHQpJywgeyAuLi5mb250U3R5bGUsIGNvbG9yOiAnI2ZiYmYyNCcgfSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMubGFiZWxEdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MDM5NHQnLCB7IC4uLmZvbnRTdHlsZSwgY29sb3I6ICcjZmJiZjI0JyB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy5sYWJlbER4ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUwMzk0eCcsIHsgLi4uZm9udFN0eWxlLCBjb2xvcjogJyMzOGJkZjgnIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmxhYmVsU2xvcGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHsgLi4uZm9udFN0eWxlLCBmb250U2l6ZTogJzE0cHgnLCBjb2xvcjogJyMzNGQzOTknIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5sYWJlbEF4aXNUID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUSU1FICB0IChzKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmxhYmVsQXhpc1ggPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BPU0lUSU9OICB4KHQpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDEpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gSW5wdXQgc2V0dXBcbiAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkPy5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgdGhpcy5rZXlTcGFjZSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ/LmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgIHRoaXMua2V5QSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ/LmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgdGhpcy5rZXlEID0gdGhpcy5pbnB1dC5rZXlib2FyZD8uYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgdGhpcy5oYW5kbGVQb2ludGVyRG93biwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCB0aGlzLmhhbmRsZVBvaW50ZXJVcCwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwb3V0c2lkZScsIHRoaXMuaGFuZGxlUG9pbnRlclVwLCB0aGlzKTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMuY2xlYXJTcGlrZVNwcml0ZXMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29tcHV0ZUJvdW5kcyh3LCBoKTtcbiAgICB0aGlzLnVwZGF0ZU1hZ2xldlNjYWxlKHcsIGgpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3NjZW5lOnJlYWR5Jyk7XG4gIH1cblxuICBwcml2YXRlIGZpdEJhY2tncm91bmQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdUaWxlKSByZXR1cm47XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmdldCgnbWFnbGV2X2JnJyk7XG4gICAgY29uc3Qgc3JjSCA9IHRleD8uZ2V0U291cmNlSW1hZ2UoKT8uaGVpZ2h0IHx8IDEwMjQ7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHNyY0g7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKHNjYWxlWSwgc2NhbGVZKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTWFnbGV2U2NhbGUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubWFnbGV2U3ByaXRlKSByZXR1cm47XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcwMDtcbiAgICBjb25zdCB0YXJnZXRXID0gY29tcGFjdCA/IDEwNCA6IDE0NjtcbiAgICBjb25zdCBzY2FsZSA9IHRhcmdldFcgLyA1MTI7XG4gICAgdGhpcy5tYWdsZXZTcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBnYW1lU2l6ZS53aWR0aDtcbiAgICBjb25zdCBoID0gZ2FtZVNpemUuaGVpZ2h0O1xuICAgIHRoaXMuZml0QmFja2dyb3VuZCh3LCBoKTtcbiAgICB0aGlzLnVwZGF0ZU1hZ2xldlNjYWxlKHcsIGgpO1xuICAgIHRoaXMuY29tcHV0ZUJvdW5kcyh3LCBoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50U3RhZ2UoKTogU3RhZ2VDb25maWcge1xuICAgIHJldHVybiBTVEFHRVNbTWF0aC5tYXgoMCwgTWF0aC5taW4oU1RBR0VTLmxlbmd0aCAtIDEsIHRoaXMuc3RhZ2VJbmRleCkpXTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUJvdW5kcyh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MDtcbiAgICBjb25zdCB0b3BQYWQgPSBjb21wYWN0ID8gODYgOiAxMjY7XG4gICAgY29uc3QgYm90dG9tUGFkID0gY29tcGFjdCA/IDkyIDogMTQ4O1xuICAgIGNvbnN0IHNpZGVQYWQgPSB3IDwgNjQwID8gMzQgOiA2ODtcblxuICAgIGxldCB4TWluID0gSW5maW5pdHk7XG4gICAgbGV0IHhNYXggPSAtSW5maW5pdHk7XG4gICAgY29uc3Qgc2FtcGxlcyA9IDgwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IHN0YWdlLnRNaW4gKyAoc3RhZ2UudE1heCAtIHN0YWdlLnRNaW4pICogKGkgLyBzYW1wbGVzKTtcbiAgICAgIGNvbnN0IHZhbCA9IHN0YWdlLnhGbih0KTtcbiAgICAgIGlmICh2YWwgPCB4TWluKSB4TWluID0gdmFsO1xuICAgICAgaWYgKHZhbCA+IHhNYXgpIHhNYXggPSB2YWw7XG4gICAgfVxuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxLCB4TWF4IC0geE1pbik7XG4gICAgeE1pbiAtPSBzcGFuICogMC4xNDtcbiAgICB4TWF4ICs9IHNwYW4gKiAwLjE4O1xuXG4gICAgdGhpcy5ib3VuZHMgPSB7XG4gICAgICBsZWZ0OiBzaWRlUGFkLFxuICAgICAgcmlnaHQ6IE1hdGgubWF4KHNpZGVQYWQgKyAyMDAsIHcgLSBzaWRlUGFkKSxcbiAgICAgIHRvcDogdG9wUGFkLFxuICAgICAgYm90dG9tOiBNYXRoLm1heCh0b3BQYWQgKyAxMjAsIGggLSBib3R0b21QYWQpLFxuICAgICAgd2lkdGg6IE1hdGgubWF4KDIwMCwgdyAtIHNpZGVQYWQgKiAyKSxcbiAgICAgIGhlaWdodDogTWF0aC5tYXgoMTIwLCBoIC0gdG9wUGFkIC0gYm90dG9tUGFkKSxcbiAgICAgIHhNaW4sXG4gICAgICB4TWF4LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHRUb1NjcmVlblgodDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuZ2V0Q3VycmVudFN0YWdlKCk7XG4gICAgY29uc3QgdSA9ICh0IC0gc3RhZ2UudE1pbikgLyAoc3RhZ2UudE1heCAtIHN0YWdlLnRNaW4pO1xuICAgIHJldHVybiB0aGlzLmJvdW5kcy5sZWZ0ICsgdSAqIHRoaXMuYm91bmRzLndpZHRoO1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JlZW5YVG9UKHB4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcbiAgICBjb25zdCB1ID0gKHB4IC0gdGhpcy5ib3VuZHMubGVmdCkgLyB0aGlzLmJvdW5kcy53aWR0aDtcbiAgICByZXR1cm4gc3RhZ2UudE1pbiArIHUgKiAoc3RhZ2UudE1heCAtIHN0YWdlLnRNaW4pO1xuICB9XG5cbiAgcHJpdmF0ZSB4VG9TY3JlZW5ZKHhWYWw6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgdSA9ICh4VmFsIC0gdGhpcy5ib3VuZHMueE1pbikgLyAodGhpcy5ib3VuZHMueE1heCAtIHRoaXMuYm91bmRzLnhNaW4pO1xuICAgIHJldHVybiB0aGlzLmJvdW5kcy5ib3R0b20gLSB1ICogdGhpcy5ib3VuZHMuaGVpZ2h0O1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJ2ZVBvaW50KHQ6IG51bWJlciwgd2l0aERpc3RvcnRpb24gPSB0cnVlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuZ2V0Q3VycmVudFN0YWdlKCk7XG4gICAgbGV0IHhWYWwgPSBzdGFnZS54Rm4odCk7XG4gICAgaWYgKHdpdGhEaXN0b3J0aW9uICYmIHRoaXMuc3Bpa2VzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHNwYW4gPSB0aGlzLmJvdW5kcy54TWF4IC0gdGhpcy5ib3VuZHMueE1pbjtcbiAgICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcGlrZXMpIHtcbiAgICAgICAgaWYgKHNwLmRpc3RvcnRpb24gPiAwLjAwNSkge1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSB0IC0gc3AudDtcbiAgICAgICAgICBjb25zdCBlbnYgPSBNYXRoLmV4cCgtKGRpc3QgKiBkaXN0KSAvIDAuMTIpO1xuICAgICAgICAgIGlmIChlbnYgPiAwLjAxKSB7XG4gICAgICAgICAgICB4VmFsICs9IE1hdGguc2luKGRpc3QgKiAyNCArIHRoaXMuZWxhcHNlZFNlYyAqIDIyKSAqIGVudiAqIHNwLmRpc3RvcnRpb24gKiBzcC5zZXZlcml0eSAqIHNwYW4gKiAwLjA2O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyB4OiB0aGlzLnRUb1NjcmVlblgodCksIHk6IHRoaXMueFRvU2NyZWVuWSh4VmFsKSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JlZW5TbG9wZUFuZ2xlKHQ6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgZXBzID0gMC4wMDI7XG4gICAgY29uc3QgcDEgPSB0aGlzLmN1cnZlUG9pbnQodCAtIGVwcywgZmFsc2UpO1xuICAgIGNvbnN0IHAyID0gdGhpcy5jdXJ2ZVBvaW50KHQgKyBlcHMsIGZhbHNlKTtcbiAgICByZXR1cm4gTWF0aC5hdGFuMihwMi55IC0gcDEueSwgcDIueCAtIHAxLngpO1xuICB9XG5cbiAgLy8gLS0tIFB1YmxpYyBHYW1lIEFjdGlvbnMgKGNhbGxlZCBieSBVSSAmIHdpbmRvdy5nYW1lKSAtLS1cblxuICBwdWJsaWMgc3RhcnROZXdDYW1wYWlnbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxvYWRTdGFnZSgwKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkU3RhZ2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGhhc2UgPSAnc2VjYW50JztcbiAgICB0aGlzLmR0ID0gc3RhZ2UuaW5pdGlhbER0O1xuICAgIHRoaXMubGFzdFRpY2tEdCA9IHN0YWdlLmluaXRpYWxEdDtcbiAgICB0aGlzLnRhbmdlbnRMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnRhbmdlbnRMb2NrRGVsYXkgPSAwO1xuICAgIHRoaXMubGF1bmNoRGVsYXkgPSAwO1xuICAgIHRoaXMudHJhaW5UID0gc3RhZ2UudE1pbjtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IDEwMDtcbiAgICB0aGlzLnNoaWVsZFRpbWVyID0gMDtcbiAgICB0aGlzLnNoaWVsZENvb2xkb3duID0gMDtcbiAgICB0aGlzLmhpdEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDA7XG4gICAgdGhpcy5zcGlrZXNBYnNvcmJlZCA9IDA7XG4gICAgdGhpcy5kcmFnZ2luZ1EgPSBmYWxzZTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuXG4gICAgdGhpcy5jbGVhclNwaWtlU3ByaXRlcygpO1xuICAgIHRoaXMuc3Bpa2VzID0gc3RhZ2Uuc3Bpa2VzLm1hcCgocykgPT4gKHtcbiAgICAgIHQ6IHMudCxcbiAgICAgIHNldmVyaXR5OiBzLnNldmVyaXR5LFxuICAgICAgc3RhdGU6ICdwZW5kaW5nJyxcbiAgICAgIGRpc3RvcnRpb246IDAsXG4gICAgfSkpO1xuXG4gICAgdGhpcy5jb21wdXRlQm91bmRzKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm1hZ2xldlNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGFnZTpsb2FkZWQnLCBzdGFnZSk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0RHQobmV4dER0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NlY2FudCcgfHwgdGhpcy50YW5nZW50TG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgIGNvbnN0IG1pbkR0ID0gLShzdGFnZS50QW5jaG9yIC0gc3RhZ2UudE1pbiAtIDAuMTIpO1xuICAgIGNvbnN0IG1heER0ID0gc3RhZ2UudE1heCAtIHN0YWdlLnRBbmNob3IgLSAwLjEyO1xuICAgIHRoaXMuZHQgPSBNYXRoLm1heChtaW5EdCwgTWF0aC5taW4obWF4RHQsIG5leHREdCkpO1xuXG4gICAgaWYgKE1hdGguYWJzKHRoaXMuZHQgLSB0aGlzLmxhc3RUaWNrRHQpID49IDAuMDgpIHtcbiAgICAgIHRoaXMubGFzdFRpY2tEdCA9IHRoaXMuZHQ7XG4gICAgICBjb25zdCBjbG9zZW5lc3MgPSAxIC0gTWF0aC5taW4oMSwgTWF0aC5hYnModGhpcy5kdCkgLyBNYXRoLm1heCgwLjUsIE1hdGguYWJzKHN0YWdlLmluaXRpYWxEdCkpKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXlTbGlkZXJUaWNrKGNsb3NlbmVzcyk7XG4gICAgfVxuXG4gICAgaWYgKE1hdGguYWJzKHRoaXMuZHQpIDw9IFRBTkdFTlRfTE9DS19UT0xFUkFOQ0UpIHtcbiAgICAgIHRoaXMubG9ja1RhbmdlbnQoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIGxvY2tUYW5nZW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRhbmdlbnRMb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuZ2V0Q3VycmVudFN0YWdlKCk7XG4gICAgdGhpcy5kdCA9IDA7XG4gICAgdGhpcy50YW5nZW50TG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmRyYWdnaW5nUSA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgIHRoaXMudGFuZ2VudExvY2tEZWxheSA9IDAuODU7XG5cbiAgICB0aGlzLnNmeC5wbGF5VGFuZ2VudExvY2soKTtcbiAgICB0aGlzLnNwYXduUHVsc2VSaXBwbGUoc3RhZ2UudEFuY2hvciwgMHgzNGQzOTksIHN0YWdlLnRNYXggLSBzdGFnZS50TWluKTtcbiAgICB0aGlzLnNwYXduUHVsc2VSaXBwbGUoc3RhZ2UudEFuY2hvciwgMHgyMmQzZWUsIChzdGFnZS50TWF4IC0gc3RhZ2UudE1pbikgKiAwLjc1KTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdiYW5uZXInLCB7XG4gICAgICB0ZXh0OiBgVEFOR0VOVCBMT0NLRUQhICB2KCR7c3RhZ2UudEFuY2hvci50b0ZpeGVkKDEpfSkgPSAke3N0YWdlLnZGbihzdGFnZS50QW5jaG9yKS50b0ZpeGVkKDIpfSBtL3MgICgrMjUwKWAsXG4gICAgICB2YXJpYW50OiAnc3VjY2VzcycsXG4gICAgfSk7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICB0cnkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZSgxOCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdFJ1bGUocnVsZTogUnVsZVR5cGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3J1bGVfc2VsZWN0JykgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcbiAgICB0aGlzLnNmeC5wbGF5Q2xpY2soKTtcbiAgICBpZiAocnVsZSA9PT0gc3RhZ2UucnVsZVR5cGUpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgdGhpcy5zZngucGxheUNvcnJlY3QoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3J1bGU6ZmVlZGJhY2snLCB7IHJ1bGUsIG9rOiB0cnVlIH0pO1xuICAgICAgdGhpcy5idXMuZW1pdCgnYmFubmVyJywge1xuICAgICAgICB0ZXh0OiBgJHtzdGFnZS5ydWxlTmFtZS50b1VwcGVyQ2FzZSgpfSBNT0RVTEUgRU5HQUdFRCAoKzE1MClgLFxuICAgICAgICB2YXJpYW50OiAnc3VjY2VzcycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMucGhhc2UgPSAnZm9ybXVsYV9zZWxlY3QnO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlXcm9uZygpO1xuICAgICAgdGhpcy5idXMuZW1pdCgncnVsZTpmZWVkYmFjaycsIHsgcnVsZSwgb2s6IGZhbHNlIH0pO1xuICAgICAgdGhpcy5idXMuZW1pdCgnYmFubmVyJywge1xuICAgICAgICB0ZXh0OiBgTWlzbWF0Y2ghIEluc3BlY3QgdGhlIHN0cnVjdHVyZSBvZiAke3N0YWdlLmVxdWF0aW9uRGlzcGxheX1gLFxuICAgICAgICB2YXJpYW50OiAnZGFuZ2VyJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RGb3JtdWxhKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2Zvcm11bGFfc2VsZWN0JykgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcbiAgICBjb25zdCBvcHQgPSBzdGFnZS5mb3JtdWxhT3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBpZCk7XG4gICAgaWYgKCFvcHQpIHJldHVybjtcbiAgICB0aGlzLnNmeC5wbGF5Q2xpY2soKTtcblxuICAgIGlmIChvcHQuY29ycmVjdCkge1xuICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICB0aGlzLnNmeC5wbGF5Q29ycmVjdCgpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnZm9ybXVsYTpmZWVkYmFjaycsIHsgaWQsIG9rOiB0cnVlIH0pO1xuICAgICAgdGhpcy5zcGF3blB1bHNlUmlwcGxlKHN0YWdlLnRNaW4sIDB4MjJkM2VlLCBzdGFnZS50TWF4IC0gc3RhZ2UudE1pbik7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdiYW5uZXInLCB7XG4gICAgICAgIHRleHQ6IGBWRUxPQ0lUWSBDT05UUk9MTEVSIExPQ0tFRCAoKzI1MCkgXHUyMDE0IExBVU5DSElORyBNQUdMRVYhYCxcbiAgICAgICAgdmFyaWFudDogJ3N1Y2Nlc3MnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJlZ2luTGF1bmNoKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlXcm9uZygpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnZm9ybXVsYTpmZWVkYmFjaycsIHsgaWQsIG9rOiBmYWxzZSB9KTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2Jhbm5lcicsIHsgdGV4dDogb3B0LmhpbnQsIHZhcmlhbnQ6ICdkYW5nZXInIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5MYXVuY2goKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgIHRoaXMucGhhc2UgPSAnbGF1bmNoJztcbiAgICB0aGlzLnRyYWluVCA9IHN0YWdlLnRNaW47XG4gICAgdGhpcy5sYXVuY2hEZWxheSA9IDAuNjU7XG4gICAgdGhpcy5zZngucGxheUxhdW5jaCgpO1xuICAgIHRoaXMuc3Bhd25TcGlrZVNwcml0ZXMoKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2hpZWxkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncnVubmluZycgJiYgdGhpcy5waGFzZSAhPT0gJ2xhdW5jaCcpIHJldHVybjtcbiAgICBpZiAodGhpcy5zaGllbGRUaW1lciA+IDAgfHwgdGhpcy5zaGllbGRDb29sZG93biA+IDApIHJldHVybjtcblxuICAgIHRoaXMuc2hpZWxkVGltZXIgPSBTSElFTERfRFVSQVRJT05fU0VDO1xuICAgIHRoaXMuc2hpZWxkQ29vbGRvd24gPSBTSElFTERfRFVSQVRJT05fU0VDICsgU0hJRUxEX0NPT0xET1dOX1NFQztcbiAgICB0aGlzLnNmeC5wbGF5U2hpZWxkRGVwbG95KCk7XG4gICAgdGhpcy5zcGF3blB1bHNlUmlwcGxlKHRoaXMudHJhaW5ULCAweDY3ZThmOSwgMS4zKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0U3RhZ2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhZ2VJbmRleCArIDEgPCBTVEFHRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRTdGFnZSh0aGlzLnN0YWdlSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydE5ld0NhbXBhaWduKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc3RhcnRTdGFnZSgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWRTdGFnZSh0aGlzLnN0YWdlSW5kZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNwaWtlU3ByaXRlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc3Bpa2VzKSB7XG4gICAgICBpZiAoc3Auc3ByaXRlKSB7XG4gICAgICAgIHNwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHNwLnNwcml0ZSA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3Bpa2VTcHJpdGVzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJTcGlrZVNwcml0ZXMoKTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5zY2FsZS5oZWlnaHQgPCA0ODA7XG4gICAgY29uc3Qgc2NhbGUgPSBjb21wYWN0ID8gMC4yMiA6IDAuMjg7XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLnNwaWtlcykge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmN1cnZlUG9pbnQoc3AudCwgZmFsc2UpO1xuICAgICAgY29uc3QgZHJvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocHQueCwgTWF0aC5tYXgodGhpcy5ib3VuZHMudG9wICsgMjIsIHB0LnkgLSA2NCksICdzdG9ybV9weWxvbicpXG4gICAgICAgIC5zZXRTY2FsZShzY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDEzKVxuICAgICAgICAuc2V0QWxwaGEoMC45Mik7XG4gICAgICBzcC5zcHJpdGUgPSBkcm9uZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUHVsc2VSaXBwbGUob3JpZ2luVDogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBtYXhSYWRpdXNUOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICBvcmlnaW5ULFxuICAgICAgcmFkaXVzVDogMC4wMixcbiAgICAgIG1heFJhZGl1c1QsXG4gICAgICBjb2xvcixcbiAgICAgIGFscGhhOiAxLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogMTQwO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gUG9pbnRlciBJbnRlcmFjdGlvbiAtLS1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJEb3duKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2VjYW50JyAmJiAhdGhpcy50YW5nZW50TG9ja2VkKSB7XG4gICAgICBjb25zdCBzdGFnZSA9IHRoaXMuZ2V0Q3VycmVudFN0YWdlKCk7XG4gICAgICBjb25zdCBxUHQgPSB0aGlzLmN1cnZlUG9pbnQoc3RhZ2UudEFuY2hvciArIHRoaXMuZHQsIGZhbHNlKTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvaW50ZXIueCwgcG9pbnRlci55LCBxUHQueCwgcVB0LnkpO1xuICAgICAgLy8gR2VuZXJvdXMgaGl0IGFyZWEgb24gbm9kZSBRIG9yIGFueXdoZXJlIGluc2lkZSB0aGUgdHJhY2sgZ3JhcGggYXJlYVxuICAgICAgY29uc3QgaW5UcmFjayA9XG4gICAgICAgIHBvaW50ZXIueCA+PSB0aGlzLmJvdW5kcy5sZWZ0IC0gMjQgJiZcbiAgICAgICAgcG9pbnRlci54IDw9IHRoaXMuYm91bmRzLnJpZ2h0ICsgMjQgJiZcbiAgICAgICAgcG9pbnRlci55ID49IHRoaXMuYm91bmRzLnRvcCAtIDI0ICYmXG4gICAgICAgIHBvaW50ZXIueSA8PSB0aGlzLmJvdW5kcy5ib3R0b20gKyAyNDtcbiAgICAgIGlmIChkaXN0IDw9IDY0IHx8IGluVHJhY2spIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1EgPSB0cnVlO1xuICAgICAgICBjb25zdCB0YXJnZXRUID0gdGhpcy5zY3JlZW5YVG9UKHBvaW50ZXIueCk7XG4gICAgICAgIHRoaXMuc2V0RHQodGFyZ2V0VCAtIHN0YWdlLnRBbmNob3IpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnIHx8IHRoaXMucGhhc2UgPT09ICdsYXVuY2gnKSB7XG4gICAgICAvLyBUYXAgYW55d2hlcmUgb24gdGhlIGNhbnZhcyB0byBkZXBsb3kgRGVyaXZhdGl2ZSBTaGllbGRcbiAgICAgIHRoaXMudHJpZ2dlclNoaWVsZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdRIHx8IHRoaXMucGhhc2UgIT09ICdzZWNhbnQnIHx8IHRoaXMudGFuZ2VudExvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcbiAgICBjb25zdCB0YXJnZXRUID0gdGhpcy5zY3JlZW5YVG9UKHBvaW50ZXIueCk7XG4gICAgdGhpcy5zZXREdCh0YXJnZXRUIC0gc3RhZ2UudEFuY2hvcik7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdnaW5nUSA9IGZhbHNlO1xuICB9XG5cbiAgLy8gLS0tIFNpbXVsYXRpb24gU3RlcCAoY2FsbGVkIGJ5IFBoYXNlciB1cGRhdGUoKSBhbmQgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZS5zaW0oKSkgLS0tXG5cbiAgcHVibGljIG92ZXJyaWRlIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdFNlYyA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCBkZWx0YU1zIC8gMTAwMCkpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHRTZWMpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHRTZWM7XG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmdldEN1cnJlbnRTdGFnZSgpO1xuXG4gICAgLy8gS2V5Ym9hcmQgJiBoYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmdcbiAgICB0aGlzLmhhbmRsZUNvbnRpbnVvdXNJbnB1dChkdFNlYyk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHN1YnRsZSBwYXJhbGxheFxuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgY29uc3Qgc2Nyb2xsU3BkID0gdGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnID8gNzUgOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDI4IDogMTA7XG4gICAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IHNjcm9sbFNwZCAqIGR0U2VjO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kZW1vVCArPSBkdFNlYyAqIDAuNjU7XG4gICAgICBpZiAodGhpcy5kZW1vVCA+IHN0YWdlLnRNYXgpIHRoaXMuZGVtb1QgPSBzdGFnZS50TWluO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2VjYW50JyAmJiB0aGlzLnRhbmdlbnRMb2NrZWQpIHtcbiAgICAgIHRoaXMudGFuZ2VudExvY2tEZWxheSAtPSBkdFNlYztcbiAgICAgIGlmICh0aGlzLnRhbmdlbnRMb2NrRGVsYXkgPD0gMCkge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3J1bGVfc2VsZWN0JztcbiAgICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbGF1bmNoJykge1xuICAgICAgdGhpcy5sYXVuY2hEZWxheSAtPSBkdFNlYztcbiAgICAgIGlmICh0aGlzLmxhdW5jaERlbGF5IDw9IDApIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdydW5uaW5nJztcbiAgICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncnVubmluZycpIHtcbiAgICAgIGNvbnN0IHJhdGUgPSAoc3RhZ2UudE1heCAtIHN0YWdlLnRNaW4pIC8gc3RhZ2UucnVuRHVyYXRpb25TZWM7XG4gICAgICB0aGlzLnRyYWluVCArPSByYXRlICogZHRTZWM7XG5cbiAgICAgIGlmICh0aGlzLnNoaWVsZFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnNoaWVsZFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRUaW1lciAtIGR0U2VjKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNoaWVsZENvb2xkb3duID4gMCkge1xuICAgICAgICB0aGlzLnNoaWVsZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRDb29sZG93biAtIGR0U2VjKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmhpdEZsYXNoVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuaGl0Rmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGl0Rmxhc2hUaW1lciAtIGR0U2VjKTtcbiAgICAgICAgaWYgKHRoaXMuaGl0Rmxhc2hUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5tYWdsZXZTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuc2hha2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lciAtIGR0U2VjKTtcbiAgICAgIH1cblxuICAgICAgLy8gRW1pdCB0aHJ1c3RlciB0cmFpbCBzcGFya3NcbiAgICAgIGNvbnN0IHRyYWluUHQgPSB0aGlzLmN1cnZlUG9pbnQoTWF0aC5taW4odGhpcy50cmFpblQsIHN0YWdlLnRNYXgpLCB0cnVlKTtcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC43NSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICB4OiB0cmFpblB0LnggLSAyNCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgICAgeTogdHJhaW5QdC55ICsgNCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYsXG4gICAgICAgICAgdng6IC02MCAtIE1hdGgucmFuZG9tKCkgKiA3MCxcbiAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjgsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMTYsXG4gICAgICAgICAgY29sb3I6IHRoaXMuc2hpZWxkVGltZXIgPiAwID8gMHgzNGQzOTkgOiAweDIyZDNlZSxcbiAgICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMixcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEV2YWx1YXRlIG1hZ25ldGljIHN0b3JtIHNwaWtlc1xuICAgICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLnNwaWtlcykge1xuICAgICAgICBjb25zdCBkaXN0VCA9IHNwLnQgLSB0aGlzLnRyYWluVDtcbiAgICAgICAgaWYgKHNwLnN0YXRlID09PSAncGVuZGluZycgJiYgZGlzdFQgPD0gMS4xNSkge1xuICAgICAgICAgIHNwLnN0YXRlID0gJ3dhcm5pbmcnO1xuICAgICAgICB9XG4gICAgICAgIGlmIChzcC5zdGF0ZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICAgICAgc3AuZGlzdG9ydGlvbiA9IE1hdGgubWluKDEsIHNwLmRpc3RvcnRpb24gKyBkdFNlYyAqIDIuNCk7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGRpc3RUKSA8PSAwLjE2KSB7XG4gICAgICAgICAgICBpZiAodGhpcy5zaGllbGRUaW1lciA+IDApIHtcbiAgICAgICAgICAgICAgc3Auc3RhdGUgPSAnc21vb3RoZWQnO1xuICAgICAgICAgICAgICB0aGlzLnNwaWtlc0Fic29yYmVkICs9IDE7XG4gICAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMjAwO1xuICAgICAgICAgICAgICB0aGlzLnNmeC5wbGF5U2hpZWxkQWJzb3JiKCk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25QdWxzZVJpcHBsZShzcC50LCAweDM0ZDM5OSwgMi4yKTtcbiAgICAgICAgICAgICAgY29uc3Qgc3BQdCA9IHRoaXMuY3VydmVQb2ludChzcC50LCBmYWxzZSk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3Moc3BQdC54LCBzcFB0LnksIDB4MzRkMzk5LCAxNik7XG4gICAgICAgICAgICAgIHRoaXMuYnVzLmVtaXQoJ2Jhbm5lcicsIHtcbiAgICAgICAgICAgICAgICB0ZXh0OiAnREVSSVZBVElWRSBTSElFTEQgU01PT1RIRUQgU1BJS0UhICgrMjAwKScsXG4gICAgICAgICAgICAgICAgdmFyaWFudDogJ3N1Y2Nlc3MnLFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoZGlzdFQgPD0gMC4wNCkge1xuICAgICAgICAgICAgICBzcC5zdGF0ZSA9ICdoaXQnO1xuICAgICAgICAgICAgICB0aGlzLnN0YWJpbGl0eSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhYmlsaXR5IC0gMjUpO1xuICAgICAgICAgICAgICB0aGlzLmhpdEZsYXNoVGltZXIgPSAwLjIyO1xuICAgICAgICAgICAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjI1O1xuICAgICAgICAgICAgICB0aGlzLm1hZ2xldlNwcml0ZS5zZXRUaW50KDB4ZmYzMzY2KS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICAgICAgICB0aGlzLnNmeC5wbGF5U3Rvcm1aYXAoKTtcbiAgICAgICAgICAgICAgY29uc3Qgc3BQdCA9IHRoaXMuY3VydmVQb2ludChzcC50LCBmYWxzZSk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3Moc3BQdC54LCBzcFB0LnksIDB4ZjQzZjVlLCAxOCk7XG4gICAgICAgICAgICAgIHRoaXMuYnVzLmVtaXQoJ2Jhbm5lcicsIHtcbiAgICAgICAgICAgICAgICB0ZXh0OiAnVk9MVEFHRSBTUElLRSBISVQhIFNUQUJJTElUWSBcdTIyMTIyNSUnLFxuICAgICAgICAgICAgICAgIHZhcmlhbnQ6ICdkYW5nZXInLFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgaWYgKHRoaXMuc3RhYmlsaXR5IDw9IDApIHtcbiAgICAgICAgICAgICAgICB0aGlzLmZpbmlzaFJ1bihmYWxzZSk7XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoc3Auc3RhdGUgPT09ICdzbW9vdGhlZCcgfHwgc3Auc3RhdGUgPT09ICdoaXQnKSB7XG4gICAgICAgICAgc3AuZGlzdG9ydGlvbiA9IE1hdGgubWF4KDAsIHNwLmRpc3RvcnRpb24gLSBkdFNlYyAqIDMuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdydW5uaW5nJyAmJiB0aGlzLnRyYWluVCA+PSBzdGFnZS50TWF4KSB7XG4gICAgICAgIHRoaXMudHJhaW5UID0gc3RhZ2UudE1heDtcbiAgICAgICAgdGhpcy5maW5pc2hSdW4odHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwdWxzZSByaXBwbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmlwcGxlc1tpXTtcbiAgICAgIHIucmFkaXVzVCArPSBkdFNlYyAqIDQuMjtcbiAgICAgIHIuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gci5yYWRpdXNUIC8gci5tYXhSYWRpdXNUKTtcbiAgICAgIGlmIChyLnJhZGl1c1QgPj0gci5tYXhSYWRpdXNUKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwYXJrc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlICs9IGR0U2VjO1xuICAgICAgcy54ICs9IHMudnggKiBkdFNlYztcbiAgICAgIHMueSArPSBzLnZ5ICogZHRTZWM7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJUcmFja1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29udGludW91c0lucHV0KGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NlY2FudCcgJiYgIXRoaXMudGFuZ2VudExvY2tlZCkge1xuICAgICAgbGV0IGRpciA9IDA7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93bikgZGlyIC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIGRpciArPSAxO1xuXG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgICBpZiAocGFkICYmIE1hdGguYWJzKHBhZC5heGVzWzBdIHx8IDApID4gMC4yKSB7XG4gICAgICAgIGRpciArPSBNYXRoLnNpZ24ocGFkLmF4ZXNbMF0pO1xuICAgICAgfVxuXG4gICAgICBpZiAoZGlyICE9PSAwKSB7XG4gICAgICAgIHRoaXMuc2V0RHQodGhpcy5kdCArIGRpciAqIGR0U2VjICogMS4xNSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncnVubmluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2xhdW5jaCcpIHtcbiAgICAgIGlmICh0aGlzLmtleVNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVNwYWNlKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTaGllbGQoKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICAgIGNvbnN0IGFQcmVzc2VkID0gQm9vbGVhbihwYWQ/LmJ1dHRvbnM/LlswXT8ucHJlc3NlZCk7XG4gICAgICBpZiAoYVByZXNzZWQgJiYgIXRoaXMucHJldkdhbWVwYWRBKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclNoaWVsZCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5wcmV2R2FtZXBhZEEgPSBhUHJlc3NlZDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJ1bihwYXNzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuZ2V0Q3VycmVudFN0YWdlKCk7XG4gICAgaWYgKHBhc3NlZCkge1xuICAgICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKHRoaXMuc3RhYmlsaXR5ICogMyk7XG4gICAgICB0aGlzLnNmeC5wbGF5U3RhZ2VDbGVhcigpO1xuICAgICAgY29uc3QgaXNGaW5hbCA9IHRoaXMuc3RhZ2VJbmRleCA+PSBTVEFHRVMubGVuZ3RoIC0gMTtcbiAgICAgIHRoaXMucGhhc2UgPSBpc0ZpbmFsID8gJ3ZpY3RvcnknIDogJ3N0YWdlX2NsZWFyJztcbiAgICAgIHRoaXMuc2NyZWVuID0gaXNGaW5hbCA/ICdnYW1lb3ZlcicgOiAncGxheWluZyc7XG4gICAgICBjb25zdCBzdW1tYXJ5OiBSdW5TdW1tYXJ5ID0ge1xuICAgICAgICBwYXNzZWQ6IHRydWUsXG4gICAgICAgIGlzRmluYWxTdGFnZTogaXNGaW5hbCxcbiAgICAgICAgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgICBzdGFnZU5hbWU6IHN0YWdlLm5hbWUsXG4gICAgICAgIGV4YWN0VmVsb2NpdHk6IHN0YWdlLnZGbihzdGFnZS50QW5jaG9yKSxcbiAgICAgICAgc3Bpa2VzQWJzb3JiZWQ6IHRoaXMuc3Bpa2VzQWJzb3JiZWQsXG4gICAgICAgIHNwaWtlc1RvdGFsOiB0aGlzLnNwaWtlcy5sZW5ndGgsXG4gICAgICAgIHN0YWJpbGl0eTogdGhpcy5zdGFiaWxpdHksXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBydWxlTmFtZTogc3RhZ2UucnVsZU5hbWUsXG4gICAgICAgIGRlcml2YXRpdmVEaXNwbGF5OiBzdGFnZS5kZXJpdmF0aXZlRGlzcGxheSxcbiAgICAgIH07XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdydW46c3VtbWFyeScsIHN1bW1hcnkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3N0YWdlX2ZhaWwnO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgY29uc3Qgc3VtbWFyeTogUnVuU3VtbWFyeSA9IHtcbiAgICAgICAgcGFzc2VkOiBmYWxzZSxcbiAgICAgICAgaXNGaW5hbFN0YWdlOiBmYWxzZSxcbiAgICAgICAgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgICBzdGFnZU5hbWU6IHN0YWdlLm5hbWUsXG4gICAgICAgIGV4YWN0VmVsb2NpdHk6IHN0YWdlLnZGbihzdGFnZS50QW5jaG9yKSxcbiAgICAgICAgc3Bpa2VzQWJzb3JiZWQ6IHRoaXMuc3Bpa2VzQWJzb3JiZWQsXG4gICAgICAgIHNwaWtlc1RvdGFsOiB0aGlzLnNwaWtlcy5sZW5ndGgsXG4gICAgICAgIHN0YWJpbGl0eTogMCxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIHJ1bGVOYW1lOiBzdGFnZS5ydWxlTmFtZSxcbiAgICAgICAgZGVyaXZhdGl2ZURpc3BsYXk6IHN0YWdlLmRlcml2YXRpdmVEaXNwbGF5LFxuICAgICAgfTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3J1bjpzdW1tYXJ5Jywgc3VtbWFyeSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgLy8gLS0tIFJlbmRlcmluZyAtLS1cblxuICBwcml2YXRlIHJlbmRlclRyYWNrVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgIGNvbnN0IGIgPSB0aGlzLmJvdW5kcztcbiAgICBjb25zdCBzaGFrZVggPSB0aGlzLnNoYWtlVGltZXIgPiAwID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOSA6IDA7XG4gICAgY29uc3Qgc2hha2VZID0gdGhpcy5zaGFrZVRpbWVyID4gMCA/IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkgOiAwO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgZ3JhZGllbnQgYmFja2Ryb3AgcGxhdGUgb3ZlciB0aGUgdHJhY2sgYXJlYSBmb3IgaGlnaCByZWFkYWJpbGl0eVxuICAgIGcuZmlsbFN0eWxlKDB4MDUwYjE4LCAwLjUyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChiLmxlZnQgLSAxOCwgYi50b3AgLSAxNCwgYi53aWR0aCArIDM2LCBiLmhlaWdodCArIDI4LCAxMik7XG4gICAgZy5saW5lU3R5bGUoMSwgMHgyMmQzZWUsIDAuMTgpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYi5sZWZ0IC0gMTgsIGIudG9wIC0gMTQsIGIud2lkdGggKyAzNiwgYi5oZWlnaHQgKyAyOCwgMTIpO1xuXG4gICAgLy8gQ29vcmRpbmF0ZSBncmlkXG4gICAgZy5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuMSk7XG4gICAgY29uc3QgY29scyA9IDEwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IGNvbHM7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSBiLmxlZnQgKyAoYi53aWR0aCAqIGkpIC8gY29scztcbiAgICAgIGcubGluZUJldHdlZW4oZ3gsIGIudG9wLCBneCwgYi5ib3R0b20pO1xuICAgIH1cbiAgICBjb25zdCByb3dzID0gNTtcbiAgICBmb3IgKGxldCBqID0gMDsgaiA8PSByb3dzOyBqKyspIHtcbiAgICAgIGNvbnN0IGd5ID0gYi50b3AgKyAoYi5oZWlnaHQgKiBqKSAvIHJvd3M7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGIubGVmdCwgZ3ksIGIucmlnaHQsIGd5KTtcbiAgICB9XG5cbiAgICAvLyBNYWluIGF4ZXNcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NjdlOGY5LCAwLjM1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGIubGVmdCwgYi5ib3R0b20sIGIucmlnaHQsIGIuYm90dG9tKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGIubGVmdCwgYi50b3AsIGIubGVmdCwgYi5ib3R0b20pO1xuXG4gICAgdGhpcy5sYWJlbEF4aXNULnNldFBvc2l0aW9uKGIucmlnaHQsIGIuYm90dG9tICsgNSkuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5sYWJlbEF4aXNYLnNldFBvc2l0aW9uKGIubGVmdCArIDYsIGIudG9wIC0gMikuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG5cbiAgICAvLyBEcmF3IGdsb3dpbmcgY3VydmUgdHJhY2sgeCh0KVxuICAgIGNvbnN0IHN0ZXBzID0gMTEwO1xuICAgIGNvbnN0IHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gc3RhZ2UudE1pbiArICgoc3RhZ2UudE1heCAtIHN0YWdlLnRNaW4pICogaSkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmN1cnZlUG9pbnQodCwgdHJ1ZSk7XG4gICAgICBwdHMucHVzaCh7IHg6IHAueCArIHNoYWtlWCwgeTogcC55ICsgc2hha2VZIH0pO1xuICAgIH1cblxuICAgIC8vIE91dGVyIG5lb24gYmxvb21cbiAgICBnLmxpbmVTdHlsZSgxMiwgMHgwNmI2ZDQsIDAuMTYpO1xuICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUoZywgcHRzKTtcbiAgICAvLyBNaWQgbHVtaW5vdXMgcmFpbFxuICAgIGcubGluZVN0eWxlKDUsIDB4MjJkM2VlLCAwLjY1KTtcbiAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHB0cyk7XG4gICAgLy8gQ3Jpc3AgYnJpZ2h0IGNvcmVcbiAgICBnLmxpbmVTdHlsZSgyLCAweGUwZjJmZSwgMC45NSk7XG4gICAgdGhpcy5zdHJva2VQb2x5bGluZShnLCBwdHMpO1xuXG4gICAgLy8gU3VidGxlIHRyYWNrIHNsZWVwZXJzL25vZGVzIGFsb25nIGN1cnZlXG4gICAgZy5maWxsU3R5bGUoMHg2N2U4ZjksIDAuNDUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpICs9IDEwKSB7XG4gICAgICBnLmZpbGxDaXJjbGUocHRzW2ldLngsIHB0c1tpXS55LCAyLjUpO1xuICAgIH1cblxuICAgIC8vIERyYXcgY2xlYW4gcHVsc2UgcmlwcGxlcyBwcm9wYWdhdGluZyBhbG9uZyB0aGUgY3VydmVcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgICBjb25zdCBydCA9IHIub3JpZ2luVCArIHNpZGUgKiByLnJhZGl1c1Q7XG4gICAgICAgIGlmIChydCA+PSBzdGFnZS50TWluICYmIHJ0IDw9IHN0YWdlLnRNYXgpIHtcbiAgICAgICAgICBjb25zdCBycCA9IHRoaXMuY3VydmVQb2ludChydCwgZmFsc2UpO1xuICAgICAgICAgIGcubGluZVN0eWxlKDMsIHIuY29sb3IsIHIuYWxwaGEgKiAwLjkpO1xuICAgICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHJwLnggKyBzaGFrZVgsIHJwLnkgKyBzaGFrZVksIDEwICsgKDEgLSByLmFscGhhKSAqIDE4KTtcbiAgICAgICAgICBnLmZpbGxTdHlsZShyLmNvbG9yLCByLmFscGhhICogMC44NSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHJwLnggKyBzaGFrZVgsIHJwLnkgKyBzaGFrZVksIDUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBBbHNvIGhpZ2hsaWdodCB0aGUgc3dlcHQgYXJjIHNlZ21lbnQgc3VidGx5XG4gICAgICBjb25zdCBzZWdBID0gTWF0aC5tYXgoc3RhZ2UudE1pbiwgci5vcmlnaW5UIC0gci5yYWRpdXNUKTtcbiAgICAgIGNvbnN0IHNlZ0IgPSBNYXRoLm1pbihzdGFnZS50TWF4LCByLm9yaWdpblQgKyByLnJhZGl1c1QpO1xuICAgICAgY29uc3QgcmlwcGxlUHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPD0gMjQ7IGsrKykge1xuICAgICAgICBjb25zdCB0dCA9IHNlZ0EgKyAoKHNlZ0IgLSBzZWdBKSAqIGspIC8gMjQ7XG4gICAgICAgIGNvbnN0IHBwID0gdGhpcy5jdXJ2ZVBvaW50KHR0LCBmYWxzZSk7XG4gICAgICAgIHJpcHBsZVB0cy5wdXNoKHsgeDogcHAueCArIHNoYWtlWCwgeTogcHAueSArIHNoYWtlWSB9KTtcbiAgICAgIH1cbiAgICAgIGcubGluZVN0eWxlKDYsIHIuY29sb3IsIHIuYWxwaGEgKiAwLjQ1KTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUoZywgcmlwcGxlUHRzKTtcbiAgICB9XG5cbiAgICAvLyBQaGFzZS1zcGVjaWZpYyBvdmVybGF5c1xuICAgIGNvbnN0IHNob3dTZWNhbnRVSSA9XG4gICAgICB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJyAmJlxuICAgICAgKHRoaXMucGhhc2UgPT09ICdzZWNhbnQnIHx8IHRoaXMucGhhc2UgPT09ICdydWxlX3NlbGVjdCcgfHwgdGhpcy5waGFzZSA9PT0gJ2Zvcm11bGFfc2VsZWN0Jyk7XG5cbiAgICBpZiAoc2hvd1NlY2FudFVJKSB7XG4gICAgICB0aGlzLnJlbmRlclNlY2FudEFuZFRhbmdlbnQoZywgc3RhZ2UsIHNoYWtlWCwgc2hha2VZKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYWJlbFAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmxhYmVsUS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubGFiZWxEdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubGFiZWxEeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubGFiZWxTbG9wZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBTdG9ybSBweWxvbiBkcm9uZXMgJiB2b2x0YWdlIGFyY3NcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xhdW5jaCcgfHwgdGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICB0aGlzLnJlbmRlclN0b3JtU3Bpa2VzKGcsIHNoYWtlWCwgc2hha2VZKTtcbiAgICB9XG5cbiAgICAvLyBNYWdsZXYgdHJhaW4gcGxhY2VtZW50ICYgbGl2ZSB0YW5nZW50IGxhc2VyIGJlYW1cbiAgICBjb25zdCBhY3RpdmVUID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgID8gdGhpcy5kZW1vVFxuICAgICAgICA6IHRoaXMucGhhc2UgPT09ICdydW5uaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnbGF1bmNoJyB8fCB0aGlzLnBoYXNlID09PSAnc3RhZ2VfY2xlYXInIHx8IHRoaXMucGhhc2UgPT09ICd2aWN0b3J5J1xuICAgICAgICAgID8gTWF0aC5taW4oc3RhZ2UudE1heCwgdGhpcy50cmFpblQpXG4gICAgICAgICAgOiBzdGFnZS50TWluICsgMC4yNTtcblxuICAgIGNvbnN0IHRyYWluUHQgPSB0aGlzLmN1cnZlUG9pbnQoYWN0aXZlVCwgdHJ1ZSk7XG4gICAgY29uc3QgYW5nbGUgPSB0aGlzLnNjcmVlblNsb3BlQW5nbGUoYWN0aXZlVCk7XG4gICAgdGhpcy5tYWdsZXZTcHJpdGUuc2V0UG9zaXRpb24odHJhaW5QdC54ICsgc2hha2VYLCB0cmFpblB0LnkgKyBzaGFrZVkpO1xuICAgIHRoaXMubWFnbGV2U3ByaXRlLnNldFJvdGF0aW9uKGFuZ2xlKTtcbiAgICB0aGlzLm1hZ2xldlNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgLy8gTGl2ZSBkeW5hbWljIHRhbmdlbnQgYmVhbSBleHRlbmRpbmcgZnJvbSB0aGUgbWFnbGV2IHRyYWluIGR1cmluZyB0ZXN0IHJ1biBvciB0aXRsZSBkZW1vXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMucGhhc2UgPT09ICdydW5uaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnbGF1bmNoJykge1xuICAgICAgY29uc3QgYmVhbUxlbiA9IHRoaXMuc2NhbGUud2lkdGggPCA3MDAgPyAxMTUgOiAxNzU7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhhbmdsZSk7XG4gICAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihhbmdsZSk7XG4gICAgICBjb25zdCBieDEgPSB0cmFpblB0LnggKyBzaGFrZVggLSBjb3MgKiBiZWFtTGVuICogMC42NTtcbiAgICAgIGNvbnN0IGJ5MSA9IHRyYWluUHQueSArIHNoYWtlWSAtIHNpbiAqIGJlYW1MZW4gKiAwLjY1O1xuICAgICAgY29uc3QgYngyID0gdHJhaW5QdC54ICsgc2hha2VYICsgY29zICogYmVhbUxlbjtcbiAgICAgIGNvbnN0IGJ5MiA9IHRyYWluUHQueSArIHNoYWtlWSArIHNpbiAqIGJlYW1MZW47XG5cbiAgICAgIGNvbnN0IGJlYW1Db2xvciA9IHRoaXMuc2hpZWxkVGltZXIgPiAwID8gMHgzNGQzOTkgOiAweDM4YmRmODtcbiAgICAgIGcubGluZVN0eWxlKDUsIGJlYW1Db2xvciwgMC4yMik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGJ4MSwgYnkxLCBieDIsIGJ5Mik7XG4gICAgICBnLmxpbmVTdHlsZSgyLCBiZWFtQ29sb3IsIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2VlbihieDEsIGJ5MSwgYngyLCBieTIpO1xuICAgIH1cblxuICAgIC8vIERlcml2YXRpdmUgU2hpZWxkIGRvbWUgYXJvdW5kIG1hZ2xldiB0cmFpblxuICAgIGlmICh0aGlzLnNoaWVsZFRpbWVyID4gMCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjg1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDI0KTtcbiAgICAgIGNvbnN0IHIgPSAodGhpcy5zY2FsZS5oZWlnaHQgPCA0ODAgPyA1MiA6IDY4KSAqIHB1bHNlO1xuICAgICAgY29uc3QgY3ggPSB0cmFpblB0LnggKyBzaGFrZVg7XG4gICAgICBjb25zdCBjeSA9IHRyYWluUHQueSArIHNoYWtlWSAtIDY7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4MjJkM2VlLCAwLjE2KTtcbiAgICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHIpO1xuICAgICAgZy5saW5lU3R5bGUoMywgMHgzNGQzOTksIDAuOSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIpO1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweGE3ZjNkMCwgMC43KTtcbiAgICAgIHRoaXMuc3Ryb2tlSGV4YWdvbihnLCBjeCwgY3ksIHIgKiAwLjg0LCB0aGlzLmVsYXBzZWRTZWMgKiAxLjQpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciB0aHJ1c3RlciAmIGltcGFjdCBzcGFya3NcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgICBnLmZpbGxTdHlsZShzLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNlY2FudEFuZFRhbmdlbnQoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHN0YWdlOiBTdGFnZUNvbmZpZyxcbiAgICBzaGFrZVg6IG51bWJlcixcbiAgICBzaGFrZVk6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdDAgPSBzdGFnZS50QW5jaG9yO1xuICAgIGNvbnN0IHQxID0gdDAgKyB0aGlzLmR0O1xuICAgIGNvbnN0IHBQdCA9IHRoaXMuY3VydmVQb2ludCh0MCwgZmFsc2UpO1xuICAgIGNvbnN0IHFQdCA9IHRoaXMuY3VydmVQb2ludCh0MSwgZmFsc2UpO1xuICAgIGNvbnN0IHB4ID0gcFB0LnggKyBzaGFrZVg7XG4gICAgY29uc3QgcHkgPSBwUHQueSArIHNoYWtlWTtcbiAgICBjb25zdCBxeCA9IHFQdC54ICsgc2hha2VYO1xuICAgIGNvbnN0IHF5ID0gcVB0LnkgKyBzaGFrZVk7XG5cbiAgICBjb25zdCBsb2NrZWQgPSB0aGlzLnRhbmdlbnRMb2NrZWQ7XG4gICAgY29uc3QgbGluZUNvbG9yID0gbG9ja2VkID8gMHgzNGQzOTkgOiAweGZiYmYyNDtcblxuICAgIC8vIEV4dGVuZGVkIHNlY2FudCBvciB0YW5nZW50IGJlYW1cbiAgICBsZXQgZGlyWCA9IHF4IC0gcHg7XG4gICAgbGV0IGRpclkgPSBxeSAtIHB5O1xuICAgIGlmIChsb2NrZWQgfHwgTWF0aC5oeXBvdChkaXJYLCBkaXJZKSA8IDIpIHtcbiAgICAgIGNvbnN0IGFuZyA9IHRoaXMuc2NyZWVuU2xvcGVBbmdsZSh0MCk7XG4gICAgICBkaXJYID0gTWF0aC5jb3MoYW5nKTtcbiAgICAgIGRpclkgPSBNYXRoLnNpbihhbmcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGRpclgsIGRpclkpO1xuICAgICAgZGlyWCAvPSBsZW47XG4gICAgICBkaXJZIC89IGxlbjtcbiAgICB9XG5cbiAgICBjb25zdCBleHQgPSBNYXRoLm1heCh0aGlzLmJvdW5kcy53aWR0aCAqIDAuNDIsIDI0MCk7XG4gICAgZy5saW5lU3R5bGUoOCwgbGluZUNvbG9yLCAwLjE4KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHB4IC0gZGlyWCAqIGV4dCwgcHkgLSBkaXJZICogZXh0LCBweCArIGRpclggKiBleHQsIHB5ICsgZGlyWSAqIGV4dCk7XG4gICAgZy5saW5lU3R5bGUoMi41LCBsaW5lQ29sb3IsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4ocHggLSBkaXJYICogZXh0LCBweSAtIGRpclkgKiBleHQsIHB4ICsgZGlyWCAqIGV4dCwgcHkgKyBkaXJZICogZXh0KTtcblxuICAgIC8vIFx1MDM5NHQgLyBcdTAzOTR4IHJpZ2h0IHRyaWFuZ2xlIHdoZW4gXHUwMzk0dCBpcyB2aXNpYmxlXG4gICAgaWYgKCFsb2NrZWQgJiYgTWF0aC5hYnMocXggLSBweCkgPiAxNikge1xuICAgICAgZy5maWxsU3R5bGUoMHhmYmJmMjQsIDAuMSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShweCwgcHksIHF4LCBweSwgcXgsIHF5KTtcblxuICAgICAgZy5saW5lU3R5bGUoMS41LCAweGZiYmYyNCwgMC43NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHB4LCBweSwgcXgsIHB5KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuNzUpO1xuICAgICAgZy5saW5lQmV0d2VlbihxeCwgcHksIHF4LCBxeSk7XG5cbiAgICAgIHRoaXMubGFiZWxEdFxuICAgICAgICAuc2V0VGV4dChgXHUwMzk0dCA9ICR7dGhpcy5kdC50b0ZpeGVkKDIpfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbigocHggKyBxeCkgKiAwLjUsIHB5ICsgNilcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAgIGNvbnN0IGR4VmFsID0gc3RhZ2UueEZuKHQxKSAtIHN0YWdlLnhGbih0MCk7XG4gICAgICB0aGlzLmxhYmVsRHhcbiAgICAgICAgLnNldFRleHQoYFx1MDM5NHggPSAke2R4VmFsLnRvRml4ZWQoMil9YClcbiAgICAgICAgLnNldFBvc2l0aW9uKHF4ICsgKHF4ID49IHB4ID8gOCA6IC03OCksIChweSArIHF5KSAqIDAuNSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFiZWxEdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubGFiZWxEeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBBbmNob3Igbm9kZSBQKHQwKVxuICAgIGNvbnN0IHB1bHNlUCA9IDEgKyAwLjE0ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNSk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDIyZDNlZSwgMC45NSk7XG4gICAgZy5zdHJva2VDaXJjbGUocHgsIHB5LCAxNCAqIHB1bHNlUCk7XG4gICAgZy5maWxsU3R5bGUoMHg2N2U4ZjksIDEpO1xuICAgIGcuZmlsbENpcmNsZShweCwgcHksIDYpO1xuXG4gICAgdGhpcy5sYWJlbFBcbiAgICAgIC5zZXRUZXh0KGBQKHRcdTIwODA9JHt0MC50b0ZpeGVkKDEpfSlgKVxuICAgICAgLnNldFBvc2l0aW9uKHB4LCBweSAtIDIwKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAvLyBNb3ZhYmxlIG5vZGUgUSh0MCArIFx1MDM5NHQpXG4gICAgaWYgKCFsb2NrZWQpIHtcbiAgICAgIGNvbnN0IHB1bHNlUSA9IDEgKyAwLjE2ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNyk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZiYmYyNCwgMC4yMik7XG4gICAgICBnLmZpbGxDaXJjbGUocXgsIHF5LCAyNCAqIHB1bHNlUSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGZiYmYyNCwgMSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShxeCwgcXksIDE1KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmVmM2M3LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShxeCwgcXksIDYuNSk7XG5cbiAgICAgIHRoaXMubGFiZWxRXG4gICAgICAgIC5zZXRUZXh0KGBRIChEUkFHIFx1MjE5MiBQKWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihxeCwgcXkgLSAyNClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmxhYmVsU2xvcGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFiZWxRLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5sYWJlbFNsb3BlXG4gICAgICAgIC5zZXRUZXh0KGBUQU5HRU5UIExPQ0tFRCAgdigke3QwLnRvRml4ZWQoMSl9KSA9ICR7c3RhZ2UudkZuKHQwKS50b0ZpeGVkKDIpfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihweCwgcHkgLSA0NilcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdG9ybVNwaWtlcyhnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHNoYWtlWDogbnVtYmVyLCBzaGFrZVk6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcGlrZXMpIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5jdXJ2ZVBvaW50KHNwLnQsIGZhbHNlKTtcbiAgICAgIGNvbnN0IGRyb25lWSA9IE1hdGgubWF4KHRoaXMuYm91bmRzLnRvcCArIDIyLCBwdC55IC0gNjIpO1xuICAgICAgY29uc3QgaG92ZXIgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiA1ICsgc3AudCAqIDMpICogNTtcblxuICAgICAgaWYgKHNwLnNwcml0ZSkge1xuICAgICAgICBzcC5zcHJpdGUuc2V0UG9zaXRpb24ocHQueCArIHNoYWtlWCwgZHJvbmVZICsgaG92ZXIgKyBzaGFrZVkpO1xuICAgICAgICBpZiAoc3Auc3RhdGUgPT09ICdzbW9vdGhlZCcpIHtcbiAgICAgICAgICBzcC5zcHJpdGUuc2V0QWxwaGEoMC4yOCkuc2V0VGludCgweDM0ZDM5OSk7XG4gICAgICAgIH0gZWxzZSBpZiAoc3Auc3RhdGUgPT09ICdoaXQnKSB7XG4gICAgICAgICAgc3Auc3ByaXRlLnNldEFscGhhKDAuNDUpLnNldFRpbnQoMHhmNDNmNWUpO1xuICAgICAgICB9IGVsc2UgaWYgKHNwLnN0YXRlID09PSAnd2FybmluZycpIHtcbiAgICAgICAgICBzcC5zcHJpdGUuc2V0QWxwaGEoMSkuY2xlYXJUaW50KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3Auc3ByaXRlLnNldEFscGhhKDAuNzUpLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzcC5zdGF0ZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICAgIC8vIEVsZWN0cmljIG1hZ2VudGEvYW1iZXIgd2FybmluZyB0ZWxlZ3JhcGggYmVhbSArIGxpZ2h0bmluZyBib2x0XG4gICAgICAgIGNvbnN0IGZsYXNoID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAzMCk7XG4gICAgICAgIGcubGluZVN0eWxlKDEyLCAweGY0M2Y1ZSwgMC4xOCAqIGZsYXNoKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihwdC54ICsgc2hha2VYLCBkcm9uZVkgKyBob3ZlciArIDE2LCBwdC54ICsgc2hha2VYLCBwdC55ICsgc2hha2VZKTtcblxuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmI3MTg1LCAwLjk1KTtcbiAgICAgICAgbGV0IGx5ID0gZHJvbmVZICsgaG92ZXIgKyAxNjtcbiAgICAgICAgbGV0IGx4ID0gcHQueCArIHNoYWtlWDtcbiAgICAgICAgY29uc3Qgc2VnbWVudHMgPSA1O1xuICAgICAgICBmb3IgKGxldCBrID0gMTsgayA8PSBzZWdtZW50czsgaysrKSB7XG4gICAgICAgICAgY29uc3QgbnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoZHJvbmVZICsgaG92ZXIgKyAxNiwgcHQueSArIHNoYWtlWSwgayAvIHNlZ21lbnRzKTtcbiAgICAgICAgICBjb25zdCBueCA9IHB0LnggKyBzaGFrZVggKyAoayA8IHNlZ21lbnRzID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTggOiAwKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGx4LCBseSwgbngsIG55KTtcbiAgICAgICAgICBseCA9IG54O1xuICAgICAgICAgIGx5ID0gbnk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBEYW5nZXIgdGFyZ2V0IHJpbmcgb24gcmFpbFxuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZjQzZjVlLCAwLjkgKiBmbGFzaCk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHB0LnggKyBzaGFrZVgsIHB0LnkgKyBzaGFrZVksIDE2ICsgZmxhc2ggKiA4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZVBvbHlsaW5lKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgcHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSk6IHZvaWQge1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZUhleGFnb24oXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICByb3Q6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSByb3QgKyAoaSAqIE1hdGguUEkpIC8gMztcbiAgICAgIGNvbnN0IGh4ID0gY3ggKyBNYXRoLmNvcyhhKSAqIHJhZGl1cztcbiAgICAgIGNvbnN0IGh5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHJhZGl1cztcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhoeCwgaHkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhoeCwgaHkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUZWxlbWV0cnkoKTogVGVsZW1ldHJ5U25hcHNob3Qge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcbiAgICBjb25zdCB0MCA9IHN0YWdlLnRBbmNob3I7XG4gICAgY29uc3QgYXZnU2xvcGUgPVxuICAgICAgTWF0aC5hYnModGhpcy5kdCkgPiAwLjAwMDVcbiAgICAgICAgPyAoc3RhZ2UueEZuKHQwICsgdGhpcy5kdCkgLSBzdGFnZS54Rm4odDApKSAvIHRoaXMuZHRcbiAgICAgICAgOiBzdGFnZS52Rm4odDApO1xuICAgIGNvbnN0IGV2YWxUID0gdGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnIHx8IHRoaXMucGhhc2UgPT09ICdsYXVuY2gnID8gdGhpcy50cmFpblQgOiB0MDtcbiAgICBjb25zdCBpbnN0U2xvcGUgPSBzdGFnZS52Rm4oZXZhbFQpO1xuICAgIGNvbnN0IGFjY2VsID0gc3RhZ2UuYUZuKGV2YWxUKTtcbiAgICBjb25zdCBzaGllbGRDaGFyZ2UgPVxuICAgICAgdGhpcy5zaGllbGRUaW1lciA+IDBcbiAgICAgICAgPyB0aGlzLnNoaWVsZFRpbWVyIC8gU0hJRUxEX0RVUkFUSU9OX1NFQ1xuICAgICAgICA6IHRoaXMuc2hpZWxkQ29vbGRvd24gPiAwXG4gICAgICAgICAgPyAxIC0gdGhpcy5zaGllbGRDb29sZG93biAvIFNISUVMRF9DT09MRE9XTl9TRUNcbiAgICAgICAgICA6IDE7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgc3RhZ2VDb3VudDogU1RBR0VTLmxlbmd0aCxcbiAgICAgIHN0YWdlTmFtZTogc3RhZ2UubmFtZSxcbiAgICAgIGVxdWF0aW9uRGlzcGxheTogc3RhZ2UuZXF1YXRpb25EaXNwbGF5LFxuICAgICAgZGVyaXZhdGl2ZURpc3BsYXk6IHN0YWdlLmRlcml2YXRpdmVEaXNwbGF5LFxuICAgICAgZHQ6IHRoaXMuZHQsXG4gICAgICBhdmdTbG9wZSxcbiAgICAgIGluc3RTbG9wZSxcbiAgICAgIGFjY2VsLFxuICAgICAgdHJhaW5UOiB0aGlzLnRyYWluVCxcbiAgICAgIHRyYWluUHJvZ3Jlc3M6ICh0aGlzLnRyYWluVCAtIHN0YWdlLnRNaW4pIC8gKHN0YWdlLnRNYXggLSBzdGFnZS50TWluKSxcbiAgICAgIHN0YWJpbGl0eTogdGhpcy5zdGFiaWxpdHksXG4gICAgICBzaGllbGRBY3RpdmU6IHRoaXMuc2hpZWxkVGltZXIgPiAwLFxuICAgICAgc2hpZWxkQ2hhcmdlOiBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBzaGllbGRDaGFyZ2UpKSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLnN0YWJpbGl0eSAvIDI1KSxcbiAgICAgIHNwaWtlc0Fic29yYmVkOiB0aGlzLnNwaWtlc0Fic29yYmVkLFxuICAgICAgc3Bpa2VzVG90YWw6IHRoaXMuc3Bpa2VzLmxlbmd0aCxcbiAgICAgIHRhbmdlbnRMb2NrZWQ6IHRoaXMudGFuZ2VudExvY2tlZCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5idXMpIHJldHVybjtcbiAgICB0aGlzLmJ1cy5lbWl0KCd0ZWxlbWV0cnknLCB0aGlzLmdldFRlbGVtZXRyeSgpLCB0aGlzLmdldEN1cnJlbnRTdGFnZSgpKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFJ1bGVUeXBlLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJ1bGVDYXJkTWV0YSB7XG4gIHR5cGU6IFJ1bGVUeXBlO1xuICB0aXRsZTogc3RyaW5nO1xuICBmb3JtdWxhOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBSVUxFX0NBUkRTOiBSdWxlQ2FyZE1ldGFbXSA9IFtcbiAgeyB0eXBlOiAncG93ZXInLCB0aXRsZTogJ1BPV0VSIFJVTEUnLCBmb3JtdWxhOiAnZC9kdCBbdFx1MjA3Rl0gPSBuXHUwMEI3dFx1MjA3Rlx1MjA3Qlx1MDBCOScgfSxcbiAgeyB0eXBlOiAncHJvZHVjdCcsIHRpdGxlOiAnUFJPRFVDVCBSVUxFJywgZm9ybXVsYTogXCIoZlx1MDBCN2cpJyA9IGYnZyArIGZnJ1wiIH0sXG4gIHsgdHlwZTogJ3F1b3RpZW50JywgdGl0bGU6ICdRVU9USUVOVCBSVUxFJywgZm9ybXVsYTogXCIoZi9nKScgPSAoZidnIFx1MjIxMiBmZycpL2dcdTAwQjJcIiB9LFxuICB7IHR5cGU6ICdjaGFpbicsIHRpdGxlOiAnQ0hBSU4gUlVMRScsIGZvcm11bGE6IFwiZC9kdCBmKGcpID0gZicoZylcdTAwQjdnJ1wiIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1Bvd2VyIFJhaWwgQ2FsaWJyYXRpb24nLFxuICAgIHJ1bGVUeXBlOiAncG93ZXInLFxuICAgIHJ1bGVOYW1lOiAnUG93ZXIgUnVsZScsXG4gICAgZXF1YXRpb25EaXNwbGF5OiAneCh0KSA9IDAuNXRcdTAwQjMgXHUyMjEyIDEuNXRcdTAwQjIgKyAzdCcsXG4gICAgZGVyaXZhdGl2ZURpc3BsYXk6ICd2KHQpID0gMS41dFx1MDBCMiBcdTIyMTIgM3QgKyAzJyxcbiAgICBhY2NlbERpc3BsYXk6ICdhKHQpID0gM3QgXHUyMjEyIDMnLFxuICAgIHRNaW46IDAsXG4gICAgdE1heDogNSxcbiAgICB0QW5jaG9yOiAyLjAsXG4gICAgaW5pdGlhbER0OiAxLjgsXG4gICAgeEZuOiAodCkgPT4gMC41ICogdCAqIHQgKiB0IC0gMS41ICogdCAqIHQgKyAzICogdCxcbiAgICB2Rm46ICh0KSA9PiAxLjUgKiB0ICogdCAtIDMgKiB0ICsgMyxcbiAgICBhRm46ICh0KSA9PiAzICogdCAtIDMsXG4gICAgZm9ybXVsYU9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMV9hJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gMS41dFx1MDBCMiBcdTIyMTIgM3QgKyAzJyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGludDogJ011bHRpcGx5IGVhY2ggZXhwb25lbnQgYnkgaXRzIGNvZWZmaWNpZW50IGFuZCBzdWJ0cmFjdCAxIGZyb20gZWFjaCBwb3dlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMV9iJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gMS41dFx1MDBCMyBcdTIyMTIgM3RcdTAwQjIgKyAzJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdSZW1lbWJlciB0byByZWR1Y2UgZWFjaCBleHBvbmVudCBieSAxIHdoZW4gYXBwbHlpbmcgdGhlIFBvd2VyIFJ1bGUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczFfYycsXG4gICAgICAgIGxhYmVsOiAndih0KSA9IDAuNXRcdTAwQjIgXHUyMjEyIDEuNXQgKyAzJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdCcmluZyB0aGUgb3JpZ2luYWwgZXhwb25lbnQgZG93biBhcyBhIG11bHRpcGxpZXI6IDAuNSBcdTAwRDcgMyA9IDEuNS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHNwaWtlczogW1xuICAgICAgeyB0OiAxLjksIHNldmVyaXR5OiAxLjAgfSxcbiAgICAgIHsgdDogMy42LCBzZXZlcml0eTogMS4xNSB9LFxuICAgIF0sXG4gICAgcnVuRHVyYXRpb25TZWM6IDcuNSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdEdWFsLUZsdXggUHJvZHVjdCBUcmFjaycsXG4gICAgcnVsZVR5cGU6ICdwcm9kdWN0JyxcbiAgICBydWxlTmFtZTogJ1Byb2R1Y3QgUnVsZScsXG4gICAgZXF1YXRpb25EaXNwbGF5OiAneCh0KSA9ICh0XHUwMEIyICsgMSkodCArIDEpJyxcbiAgICBkZXJpdmF0aXZlRGlzcGxheTogJ3YodCkgPSAydCh0ICsgMSkgKyAodFx1MDBCMiArIDEpKDEpJyxcbiAgICBhY2NlbERpc3BsYXk6ICdhKHQpID0gNnQgKyAyJyxcbiAgICB0TWluOiAwLFxuICAgIHRNYXg6IDQsXG4gICAgdEFuY2hvcjogMS41LFxuICAgIGluaXRpYWxEdDogMS41LFxuICAgIHhGbjogKHQpID0+ICh0ICogdCArIDEpICogKHQgKyAxKSxcbiAgICB2Rm46ICh0KSA9PiAyICogdCAqICh0ICsgMSkgKyAodCAqIHQgKyAxKSxcbiAgICBhRm46ICh0KSA9PiA2ICogdCArIDIsXG4gICAgZm9ybXVsYU9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMl9hJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gMnQodCArIDEpICsgKHRcdTAwQjIgKyAxKSgxKScsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdQcm9kdWN0IFJ1bGU6IGRpZmZlcmVudGlhdGUgdGhlIGZpcnN0IGZhY3Rvciwga2VlcCB0aGUgc2Vjb25kLCBwbHVzIGtlZXAgdGhlIGZpcnN0IHRpbWVzIGRlcml2YXRpdmUgb2YgdGhlIHNlY29uZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMl9iJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gKDJ0KSgxKScsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiBcIlRoZSBkZXJpdmF0aXZlIG9mIGEgcHJvZHVjdCBpcyBOT1QgZidcdTAwQjdnJyBcdTIwMTQgYWRkIGJvdGggY3Jvc3MtdGVybXMgZidnICsgZmcnLlwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMl9jJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gMnQodCArIDEpIFx1MjIxMiAodFx1MDBCMiArIDEpKDEpJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdQcm9kdWN0IFJ1bGUgc3VtcyB0aGUgdHdvIHRlcm1zICgrKSwgd2hlcmVhcyBRdW90aWVudCBSdWxlIHN1YnRyYWN0cy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHNwaWtlczogW1xuICAgICAgeyB0OiAxLjM1LCBzZXZlcml0eTogMS4wNSB9LFxuICAgICAgeyB0OiAyLjU1LCBzZXZlcml0eTogMS4xNSB9LFxuICAgICAgeyB0OiAzLjQ1LCBzZXZlcml0eTogMS4yIH0sXG4gICAgXSxcbiAgICBydW5EdXJhdGlvblNlYzogOC41LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ1JhdGlvbmFsIFF1b3RpZW50IEJyaWRnZScsXG4gICAgcnVsZVR5cGU6ICdxdW90aWVudCcsXG4gICAgcnVsZU5hbWU6ICdRdW90aWVudCBSdWxlJyxcbiAgICBlcXVhdGlvbkRpc3BsYXk6ICd4KHQpID0gNnRcdTAwQjIgLyAodCArIDEpJyxcbiAgICBkZXJpdmF0aXZlRGlzcGxheTogJ3YodCkgPSBbMTJ0KHQgKyAxKSBcdTIyMTIgNnRcdTAwQjJdIC8gKHQgKyAxKVx1MDBCMicsXG4gICAgYWNjZWxEaXNwbGF5OiAnYSh0KSA9IDEyIC8gKHQgKyAxKVx1MDBCMycsXG4gICAgdE1pbjogMCxcbiAgICB0TWF4OiA1LFxuICAgIHRBbmNob3I6IDEuMCxcbiAgICBpbml0aWFsRHQ6IDEuOSxcbiAgICB4Rm46ICh0KSA9PiAoNiAqIHQgKiB0KSAvICh0ICsgMSksXG4gICAgdkZuOiAodCkgPT4gKDEyICogdCAqICh0ICsgMSkgLSA2ICogdCAqIHQpIC8gKCh0ICsgMSkgKiAodCArIDEpKSxcbiAgICBhRm46ICh0KSA9PiAxMiAvIE1hdGgucG93KHQgKyAxLCAzKSxcbiAgICBmb3JtdWxhT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3MzX2EnLFxuICAgICAgICBsYWJlbDogJ3YodCkgPSBbMTJ0KHQgKyAxKSBcdTIyMTIgNnRcdTAwQjJdIC8gKHQgKyAxKVx1MDBCMicsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6IFwiUXVvdGllbnQgUnVsZTogKGxvd1x1MDBCN2QtaGlnaCBcdTIyMTIgaGlnaFx1MDBCN2QtbG93KSBkaXZpZGVkIGJ5IGxvdyBzcXVhcmVkLlwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzM19iJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gWzEydCh0ICsgMSkgKyA2dFx1MDBCMl0gLyAodCArIDEpXHUwMEIyJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdDaGVjayB0aGUgbnVtZXJhdG9yIHNpZ246IFF1b3RpZW50IFJ1bGUgc3VidHJhY3RzIGhpZ2hcdTAwQjdkLWxvdy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzM19jJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gMTJ0IC8gMScsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiBcIllvdSBjYW4ndCBqdXN0IGRpdmlkZSBmJyBieSBnJyBcdTIwMTQgYXBwbHkgKGYnZyBcdTIyMTIgZmcnKSAvIGdcdTAwQjIuXCIsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc3Bpa2VzOiBbXG4gICAgICB7IHQ6IDEuNSwgc2V2ZXJpdHk6IDEuMSB9LFxuICAgICAgeyB0OiAyLjksIHNldmVyaXR5OiAxLjIgfSxcbiAgICAgIHsgdDogNC4xLCBzZXZlcml0eTogMS4yNSB9LFxuICAgIF0sXG4gICAgcnVuRHVyYXRpb25TZWM6IDguOCxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdDb21wb3NpdGUgQ2hhaW4gQWNjZWxlcmF0b3InLFxuICAgIHJ1bGVUeXBlOiAnY2hhaW4nLFxuICAgIHJ1bGVOYW1lOiAnQ2hhaW4gUnVsZScsXG4gICAgZXF1YXRpb25EaXNwbGF5OiAneCh0KSA9ICgwLjV0ICsgMSlcdTAwQjMnLFxuICAgIGRlcml2YXRpdmVEaXNwbGF5OiAndih0KSA9IDEuNSgwLjV0ICsgMSlcdTAwQjInLFxuICAgIGFjY2VsRGlzcGxheTogJ2EodCkgPSAxLjUoMC41dCArIDEpJyxcbiAgICB0TWluOiAwLFxuICAgIHRNYXg6IDUsXG4gICAgdEFuY2hvcjogMi4wLFxuICAgIGluaXRpYWxEdDogMS43LFxuICAgIHhGbjogKHQpID0+IE1hdGgucG93KDAuNSAqIHQgKyAxLCAzKSxcbiAgICB2Rm46ICh0KSA9PiAxLjUgKiBNYXRoLnBvdygwLjUgKiB0ICsgMSwgMiksXG4gICAgYUZuOiAodCkgPT4gMS41ICogKDAuNSAqIHQgKyAxKSxcbiAgICBmb3JtdWxhT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3M0X2EnLFxuICAgICAgICBsYWJlbDogJ3YodCkgPSAxLjUoMC41dCArIDEpXHUwMEIyJyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGludDogJ091dGVyIGRlcml2YXRpdmUgMygwLjV0ICsgMSlcdTAwQjIgdGltZXMgaW5uZXIgZGVyaXZhdGl2ZSAwLjUgZXF1YWxzIDEuNSgwLjV0ICsgMSlcdTAwQjIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczRfYicsXG4gICAgICAgIGxhYmVsOiAndih0KSA9IDMoMC41dCArIDEpXHUwMEIyJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6IFwiRG9uJ3QgZm9yZ2V0IHRvIG11bHRpcGx5IGJ5IHRoZSBpbm5lciBkZXJpdmF0aXZlIGcnKHQpID0gMC41IVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNF9jJyxcbiAgICAgICAgbGFiZWw6ICd2KHQpID0gMygwLjUpXHUwMEIyJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdLZWVwIHRoZSBpbm5lciBleHByZXNzaW9uICgwLjV0ICsgMSkgaW5zaWRlIHRoZSBvdXRlciBkZXJpdmF0aXZlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc3Bpa2VzOiBbXG4gICAgICB7IHQ6IDEuNCwgc2V2ZXJpdHk6IDEuMTUgfSxcbiAgICAgIHsgdDogMi44LCBzZXZlcml0eTogMS4yNSB9LFxuICAgICAgeyB0OiA0LjE1LCBzZXZlcml0eTogMS4zIH0sXG4gICAgXSxcbiAgICBydW5EdXJhdGlvblNlYzogOS4wLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ0h5cGVyLVNsb3BlIEhhcm1vbmljIFJ1bicsXG4gICAgcnVsZVR5cGU6ICdjaGFpbicsXG4gICAgcnVsZU5hbWU6ICdDaGFpbiBSdWxlIChIYXJtb25pYyknLFxuICAgIGVxdWF0aW9uRGlzcGxheTogJ3godCkgPSAydCArIDEuNVx1MDBCN3NpbigxLjV0KScsXG4gICAgZGVyaXZhdGl2ZURpc3BsYXk6ICd2KHQpID0gMiArIDIuMjVcdTAwQjdjb3MoMS41dCknLFxuICAgIGFjY2VsRGlzcGxheTogJ2EodCkgPSBcdTIyMTIzLjM3NVx1MDBCN3NpbigxLjV0KScsXG4gICAgdE1pbjogMCxcbiAgICB0TWF4OiA1LjUsXG4gICAgdEFuY2hvcjogMi4wLFxuICAgIGluaXRpYWxEdDogMS44LFxuICAgIHhGbjogKHQpID0+IDIgKiB0ICsgMS41ICogTWF0aC5zaW4oMS41ICogdCksXG4gICAgdkZuOiAodCkgPT4gMiArIDIuMjUgKiBNYXRoLmNvcygxLjUgKiB0KSxcbiAgICBhRm46ICh0KSA9PiAtMy4zNzUgKiBNYXRoLnNpbigxLjUgKiB0KSxcbiAgICBmb3JtdWxhT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3M1X2EnLFxuICAgICAgICBsYWJlbDogJ3YodCkgPSAyICsgMi4yNVx1MDBCN2NvcygxLjV0KScsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdkL2R0WzEuNVx1MDBCN3NpbigxLjV0KV0gPSAxLjVcdTAwQjdjb3MoMS41dClcdTAwQjcxLjUgPSAyLjI1XHUwMEI3Y29zKDEuNXQpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3M1X2InLFxuICAgICAgICBsYWJlbDogJ3YodCkgPSAyICsgMS41XHUwMEI3Y29zKDEuNXQpJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdBcHBseSBDaGFpbiBSdWxlIHRvIHNpbigxLjV0KTogbXVsdGlwbHkgYnkgdGhlIGlubmVyIGZhY3RvciAxLjUhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczVfYycsXG4gICAgICAgIGxhYmVsOiAndih0KSA9IDIgXHUyMjEyIDIuMjVcdTAwQjdjb3MoMS41dCknLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGludDogJ1RoZSBkZXJpdmF0aXZlIG9mICtzaW4odSkgaXMgK2Nvcyh1KVx1MDBCN3VcdTIwMzIsIG5vdCBuZWdhdGl2ZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHNwaWtlczogW1xuICAgICAgeyB0OiAxLjM1LCBzZXZlcml0eTogMS4yIH0sXG4gICAgICB7IHQ6IDIuNzUsIHNldmVyaXR5OiAxLjI1IH0sXG4gICAgICB7IHQ6IDQuMDUsIHNldmVyaXR5OiAxLjMgfSxcbiAgICAgIHsgdDogNC45NSwgc2V2ZXJpdHk6IDEuMzUgfSxcbiAgICBdLFxuICAgIHJ1bkR1cmF0aW9uU2VjOiA5LjUsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBSVUxFX0NBUkRTIH0gZnJvbSAnLi9zdGFnZXMnO1xuaW1wb3J0IHsgRm9ybXVsYU9wdGlvbiwgR2FtZVBoYXNlLCBSdWxlVHlwZSwgUnVuU3VtbWFyeSwgU3RhZ2VDb25maWcsIFRlbGVtZXRyeVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBidXM6IEV2ZW50RW1pdHRlcjtcbiAgcHJpdmF0ZSBpc0NvYXJzZTogYm9vbGVhbjtcblxuICBwcml2YXRlIGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuXG4gIHByaXZhdGUgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaGllbGRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZWxkLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGR0U2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2R0LXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGFnZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLWJhZGdlJykhO1xuICBwcml2YXRlIHBoYXNlUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZS1waWxsJykhO1xuICBwcml2YXRlIHN0YWdlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtdGl0bGUnKSE7XG4gIHByaXZhdGUgc3RhZ2VFcSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS1lcScpITtcblxuICBwcml2YXRlIG0xTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbTEtbGFiZWwnKSE7XG4gIHByaXZhdGUgbTFWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbTEtdmFsJykhO1xuICBwcml2YXRlIG0yTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbTItbGFiZWwnKSE7XG4gIHByaXZhdGUgbTJWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbTItdmFsJykhO1xuICBwcml2YXRlIG0zTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbTMtbGFiZWwnKSE7XG4gIHByaXZhdGUgbTNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbTMtdmFsJykhO1xuICBwcml2YXRlIG00VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ200LXZhbCcpITtcblxuICBwcml2YXRlIHN0YXR1c0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFubmVyJykhO1xuICBwcml2YXRlIGJhbm5lclRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGRvY2tTZWNhbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1zZWNhbnQnKSE7XG4gIHByaXZhdGUgZG9ja1J1bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1ydWxlJykhO1xuICBwcml2YXRlIGRvY2tSdW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1ydW4nKSE7XG4gIHByaXZhdGUgc2VjYW50SGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWNhbnQtaGludCcpITtcblxuICBwcml2YXRlIHJ1bGVQcm9tcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncnVsZS1wcm9tcHQnKSE7XG4gIHByaXZhdGUgcnVsZVN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncnVsZS1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSBydWxlQ2hvaWNlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydWxlLWNob2ljZXMnKSE7XG4gIHByaXZhdGUgZm9ybXVsYUNob2ljZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9ybXVsYS1jaG9pY2VzJykhO1xuXG4gIHByaXZhdGUgc3RhYmlsaXR5RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFiaWxpdHktZmlsbCcpITtcbiAgcHJpdmF0ZSBzaGllbGRGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWVsZC1maWxsJykhO1xuXG4gIHByaXZhdGUgc3VtbWFyeUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWtpY2tlcicpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5RGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWRlc2MnKSE7XG4gIHByaXZhdGUgc3RhdFZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXZlbCcpITtcbiAgcHJpdmF0ZSBzdGF0U3Bpa2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3Bpa2VzJykhO1xuICBwcml2YXRlIHN0YXRTdGFiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3RhYicpITtcbiAgcHJpdmF0ZSBzdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5UHJpbWFyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXByaW1hcnktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVJlcGxheUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXJlcGxheS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGxhc3RQaGFzZTogR2FtZVBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBhY3RpdmVTdGFnZUlkID0gLTE7XG4gIHByaXZhdGUgc3VtbWFyeUFjdGlvbjogJ25leHQnIHwgJ3JldHJ5JyB8ICduZXdfY2FtcGFpZ24nID0gJ25leHQnO1xuXG4gIGNvbnN0cnVjdG9yKGJ1czogRXZlbnRFbWl0dGVyKSB7XG4gICAgdGhpcy5idXMgPSBidXM7XG4gICAgdGhpcy5pc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZURldmljZUNvcHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0NvYXJzZSkge1xuICAgICAgdGhpcy5zZWNhbnRIaW50LmlubmVySFRNTCA9XG4gICAgICAgICdEcmFnIGdvbGQgbm9kZSA8c3Bhbj5RKHQgKyBcdTAzOTR0KTwvc3Bhbj4gb250byBjeWFuIGFuY2hvciA8c3Bhbj5QKHQpPC9zcGFuPiB0byBjb2xsYXBzZSBcdTAzOTR0IFx1MjE5MiAwJztcbiAgICAgIHRoaXMuc2hpZWxkQnRuLnRleHRDb250ZW50ID0gJ1RBUCBERVJJVkFUSVZFIFNISUVMRCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VjYW50SGludC5pbm5lckhUTUwgPVxuICAgICAgICAnRHJhZyBnb2xkIG5vZGUgPHNwYW4+USh0ICsgXHUwMzk0dCk8L3NwYW4+IG9udG8gPHNwYW4+UCh0KTwvc3Bhbj4gKG9yIHVzZSBcdTI1QzAgXHUyNUI2IGtleXMpIHVudGlsIFx1MDM5NHQgXHUyMTkyIDAnO1xuICAgICAgdGhpcy5zaGllbGRCdG4udGV4dENvbnRlbnQgPSAnREVSSVZBVElWRSBTSElFTEQgW1NQQUNFXSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdGFydEJ0bi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5idXMuZW1pdCgndWk6c3RhcnQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOnRvZ2dsZV9tdXRlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpyZXN0YXJ0X3N0YWdlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmR0U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdCh0aGlzLmR0U2xpZGVyLnZhbHVlKTtcbiAgICAgIGlmICghTnVtYmVyLmlzTmFOKHZhbCkpIHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgndWk6c2V0X2R0JywgdmFsKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2hpZWxkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpzaGllbGQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3VtbWFyeVByaW1hcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdW1tYXJ5QWN0aW9uID09PSAnbmV4dCcpIHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgndWk6bmV4dF9zdGFnZScpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN1bW1hcnlBY3Rpb24gPT09ICduZXdfY2FtcGFpZ24nKSB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOm5ld19jYW1wYWlnbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgndWk6cmVzdGFydF9zdGFnZScpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zdW1tYXJ5UmVwbGF5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWk6cmVzdGFydF9zdGFnZScpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFNjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnU1RBUlQgVEVTVCBSVU4nO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93QmFubmVyKHRleHQ6IHN0cmluZywgdmFyaWFudDogJ2luZm8nIHwgJ3N1Y2Nlc3MnIHwgJ2RhbmdlcicgPSAnaW5mbycsIGR1cmF0aW9uTXMgPSAyMDAwKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9ICd2aXNpYmxlJyArICh2YXJpYW50ICE9PSAnaW5mbycgPyBgICR7dmFyaWFudH1gIDogJycpO1xuICAgIGlmICh0aGlzLmJhbm5lclRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYmFubmVyVGltZXIpO1xuICAgIH1cbiAgICB0aGlzLmJhbm5lclRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5iYW5uZXJUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlU3RhZ2Uoc3RhZ2U6IFN0YWdlQ29uZmlnKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVTdGFnZUlkID0gc3RhZ2UuaWQ7XG4gICAgY29uc3QgbWluRHQgPSAtKHN0YWdlLnRBbmNob3IgLSBzdGFnZS50TWluIC0gMC4xNSk7XG4gICAgY29uc3QgbWF4RHQgPSBzdGFnZS50TWF4IC0gc3RhZ2UudEFuY2hvciAtIDAuMTU7XG4gICAgdGhpcy5kdFNsaWRlci5taW4gPSBtaW5EdC50b0ZpeGVkKDIpO1xuICAgIHRoaXMuZHRTbGlkZXIubWF4ID0gbWF4RHQudG9GaXhlZCgyKTtcbiAgICB0aGlzLmR0U2xpZGVyLnZhbHVlID0gc3RhZ2UuaW5pdGlhbER0LnRvRml4ZWQoMik7XG5cbiAgICB0aGlzLmJ1aWxkUnVsZUJ1dHRvbnMoKTtcbiAgICB0aGlzLmJ1aWxkRm9ybXVsYUJ1dHRvbnMoc3RhZ2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJ1bGVCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMucnVsZUNob2ljZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjYXJkIG9mIFJVTEVfQ0FSRFMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5ydWxlID0gY2FyZC50eXBlO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNob2ljZS10aXRsZVwiPiR7Y2FyZC50aXRsZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJjaG9pY2Utc3ViXCI+JHtjYXJkLmZvcm11bGF9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOnNlbGVjdF9ydWxlJywgY2FyZC50eXBlIGFzIFJ1bGVUeXBlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ydWxlQ2hvaWNlcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRGb3JtdWxhQnV0dG9ucyhzdGFnZTogU3RhZ2VDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLmZvcm11bGFDaG9pY2VzLmlubmVySFRNTCA9ICcnO1xuICAgIC8vIERldGVybWluaXN0aWMgcm90YXRpb24gc28gdGhlIGNvcnJlY3QgZm9ybXVsYSB2YXJpZXMgYWNyb3NzIHNsb3RzIGJ5IHN0YWdlXG4gICAgY29uc3Qgb3B0czogRm9ybXVsYU9wdGlvbltdID0gWy4uLnN0YWdlLmZvcm11bGFPcHRpb25zXTtcbiAgICBjb25zdCBzaGlmdCA9IChzdGFnZS5pZCAtIDEpICUgb3B0cy5sZW5ndGg7XG4gICAgY29uc3Qgcm90YXRlZCA9IFsuLi5vcHRzLnNsaWNlKHNoaWZ0KSwgLi4ub3B0cy5zbGljZSgwLCBzaGlmdCldO1xuXG4gICAgZm9yIChjb25zdCBvcHQgb2Ygcm90YXRlZCkge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtYnRuIGZvcm11bGEtY2FyZCc7XG4gICAgICBidG4uZGF0YXNldC5mb3JtdWxhSWQgPSBvcHQuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtvcHQubGFiZWx9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOnNlbGVjdF9mb3JtdWxhJywgb3B0LmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5mb3JtdWxhQ2hvaWNlcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBmbGFzaFJ1bGVGZWVkYmFjayhydWxlOiBSdWxlVHlwZSwgb2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBidG4gPSB0aGlzLnJ1bGVDaG9pY2VzLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXJ1bGU9XCIke3J1bGV9XCJdYCk7XG4gICAgaWYgKCFidG4pIHJldHVybjtcbiAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnY29ycmVjdCcsICd3cm9uZycpO1xuICAgIGJ0bi5jbGFzc0xpc3QuYWRkKG9rID8gJ2NvcnJlY3QnIDogJ3dyb25nJyk7XG4gICAgaWYgKCFvaykge1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nJyksIDU1MCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGZsYXNoRm9ybXVsYUZlZWRiYWNrKGlkOiBzdHJpbmcsIG9rOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYnRuID0gdGhpcy5mb3JtdWxhQ2hvaWNlcy5xdWVyeVNlbGVjdG9yKGBbZGF0YS1mb3JtdWxhLWlkPVwiJHtpZH1cIl1gKTtcbiAgICBpZiAoIWJ0bikgcmV0dXJuO1xuICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdjb3JyZWN0JywgJ3dyb25nJyk7XG4gICAgYnRuLmNsYXNzTGlzdC5hZGQob2sgPyAnY29ycmVjdCcgOiAnd3JvbmcnKTtcbiAgICBpZiAoIW9rKSB7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBidG4uY2xhc3NMaXN0LnJlbW92ZSgnd3JvbmcnKSwgNTUwKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1N1bW1hcnkoc3VtbWFyeTogUnVuU3VtbWFyeSk6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMuc3RhdFZlbC50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkuZXhhY3RWZWxvY2l0eS50b0ZpeGVkKDIpfSBtL3NgO1xuICAgIHRoaXMuc3RhdFNwaWtlcy50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkuc3Bpa2VzQWJzb3JiZWR9IC8gJHtzdW1tYXJ5LnNwaWtlc1RvdGFsfWA7XG4gICAgdGhpcy5zdGF0U3RhYi50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3VtbWFyeS5zdGFiaWxpdHkpfSVgO1xuICAgIHRoaXMuc3RhdFNjb3JlLnRleHRDb250ZW50ID0gYCR7c3VtbWFyeS5zY29yZX1gO1xuXG4gICAgaWYgKCFzdW1tYXJ5LnBhc3NlZCkge1xuICAgICAgdGhpcy5zdW1tYXJ5QWN0aW9uID0gJ3JldHJ5JztcbiAgICAgIHRoaXMuc3VtbWFyeUtpY2tlci50ZXh0Q29udGVudCA9ICdNQUdORVRJQyBTVE9STSBPVkVSTE9BRCc7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9ICdUUkFDSyBTVEFCSUxJVFkgTE9TVCc7XG4gICAgICB0aGlzLnN1bW1hcnlEZXNjLnRleHRDb250ZW50ID0gYERlcGxveSB0aGUgRGVyaXZhdGl2ZSBTaGllbGQganVzdCBiZWZvcmUgdm9sdGFnZSBzcGlrZXMgaGl0IHRvIHNtb290aCBvdXQgJHtzdW1tYXJ5LnJ1bGVOYW1lfSBzbG9wZXMuYDtcbiAgICAgIHRoaXMuc3VtbWFyeVByaW1hcnlCdG4udGV4dENvbnRlbnQgPSAnUkVUUlkgU1RBR0UnO1xuICAgICAgdGhpcy5zdW1tYXJ5UmVwbGF5QnRuLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKHN1bW1hcnkuaXNGaW5hbFN0YWdlKSB7XG4gICAgICB0aGlzLnN1bW1hcnlBY3Rpb24gPSAnbmV3X2NhbXBhaWduJztcbiAgICAgIHRoaXMuc3VtbWFyeUtpY2tlci50ZXh0Q29udGVudCA9ICdBTEwgNSBUUkFDS1MgQ0VSVElGSUVEJztcbiAgICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gJ0NISUVGIE1BR0xFViBFTkdJTkVFUic7XG4gICAgICB0aGlzLnN1bW1hcnlEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ01hc3RlcmVkIFNlY2FudC10by1UYW5nZW50IGxpbWl0cyBwbHVzIFBvd2VyLCBQcm9kdWN0LCBRdW90aWVudCwgYW5kIENoYWluIFJ1bGUgcHJvcHVsc2lvbiBjdXJ2ZXMhJztcbiAgICAgIHRoaXMuc3VtbWFyeVByaW1hcnlCdG4udGV4dENvbnRlbnQgPSAnUExBWSBBR0FJTic7XG4gICAgICB0aGlzLnN1bW1hcnlSZXBsYXlCdG4uY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bW1hcnlBY3Rpb24gPSAnbmV4dCc7XG4gICAgICB0aGlzLnN1bW1hcnlLaWNrZXIudGV4dENvbnRlbnQgPSBgU1RBR0UgJHtzdW1tYXJ5LnN0YWdlSW5kZXggKyAxfSBDT01QTEVURWA7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkucnVsZU5hbWUudG9VcHBlckNhc2UoKX0gVkVSSUZJRURgO1xuICAgICAgdGhpcy5zdW1tYXJ5RGVzYy50ZXh0Q29udGVudCA9IGBDYWxpYnJhdGVkICR7c3VtbWFyeS5kZXJpdmF0aXZlRGlzcGxheX0gd2l0aCBzbW9vdGggdGFuZ2VudCBwcm9wdWxzaW9uLmA7XG4gICAgICB0aGlzLnN1bW1hcnlQcmltYXJ5QnRuLnRleHRDb250ZW50ID0gJ05FWFQgU1RBR0UnO1xuICAgICAgdGhpcy5zdW1tYXJ5UmVwbGF5QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGlkZVN1bW1hcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVGVsZW1ldHJ5KHQ6IFRlbGVtZXRyeVNuYXBzaG90LCBzdGFnZTogU3RhZ2VDb25maWcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVTdGFnZUlkICE9PSBzdGFnZS5pZCkge1xuICAgICAgdGhpcy5jb25maWd1cmVTdGFnZShzdGFnZSk7XG4gICAgfVxuXG4gICAgaWYgKHQuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG5cbiAgICB0aGlzLnN0YWdlQmFkZ2UudGV4dENvbnRlbnQgPSBgU1RBR0UgJHt0LnN0YWdlSW5kZXggKyAxfSAvICR7dC5zdGFnZUNvdW50fWA7XG4gICAgdGhpcy5zdGFnZVRpdGxlLnRleHRDb250ZW50ID0gdC5zdGFnZU5hbWU7XG4gICAgdGhpcy5zdGFnZUVxLnRleHRDb250ZW50ID0gdC5lcXVhdGlvbkRpc3BsYXk7XG4gICAgdGhpcy5tNFZhbC50ZXh0Q29udGVudCA9IGAke3Quc2NvcmV9YDtcblxuICAgIGlmICh0LnBoYXNlID09PSAnc2VjYW50Jykge1xuICAgICAgdGhpcy5waGFzZVBpbGwudGV4dENvbnRlbnQgPSAnMS4gU0VDQU5UIExPQ0snO1xuICAgICAgdGhpcy5tMUxhYmVsLnRleHRDb250ZW50ID0gJ1x1MDM5NHQnO1xuICAgICAgdGhpcy5tMVZhbC50ZXh0Q29udGVudCA9IHQuZHQudG9GaXhlZCgzKTtcbiAgICAgIHRoaXMubTFWYWwuY2xhc3NOYW1lID0gJ21ldHJpYy12YWwgJyArIChNYXRoLmFicyh0LmR0KSA8IDAuMiA/ICdlbWVyYWxkJyA6ICdhbWJlcicpO1xuXG4gICAgICB0aGlzLm0yTGFiZWwudGV4dENvbnRlbnQgPSAnQXZnIFx1MDM5NHgvXHUwMzk0dCc7XG4gICAgICB0aGlzLm0yVmFsLnRleHRDb250ZW50ID0gdC5hdmdTbG9wZS50b0ZpeGVkKDIpO1xuICAgICAgdGhpcy5tMlZhbC5jbGFzc05hbWUgPSAnbWV0cmljLXZhbCc7XG5cbiAgICAgIHRoaXMubTNMYWJlbC50ZXh0Q29udGVudCA9ICdUYW5nZW50IHYodFx1MjA4MCknO1xuICAgICAgdGhpcy5tM1ZhbC50ZXh0Q29udGVudCA9IHQudGFuZ2VudExvY2tlZCA/IGAke3QuaW5zdFNsb3BlLnRvRml4ZWQoMil9YCA6ICdDT0xMQVBTRSBcdTAzOTR0JztcbiAgICAgIHRoaXMubTNWYWwuY2xhc3NOYW1lID0gJ21ldHJpYy12YWwgJyArICh0LnRhbmdlbnRMb2NrZWQgPyAnZW1lcmFsZCcgOiAnYW1iZXInKTtcblxuICAgICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuZHRTbGlkZXIpIHtcbiAgICAgICAgdGhpcy5kdFNsaWRlci52YWx1ZSA9IHQuZHQudG9GaXhlZCgyKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHQucGhhc2UgPT09ICdydWxlX3NlbGVjdCcgfHwgdC5waGFzZSA9PT0gJ2Zvcm11bGFfc2VsZWN0Jykge1xuICAgICAgdGhpcy5waGFzZVBpbGwudGV4dENvbnRlbnQgPSAnMi4gUlVMRSBNT0RVTEUnO1xuICAgICAgdGhpcy5tMUxhYmVsLnRleHRDb250ZW50ID0gJ3RcdTIwODAgQW5jaG9yJztcbiAgICAgIHRoaXMubTFWYWwudGV4dENvbnRlbnQgPSBgJHtzdGFnZS50QW5jaG9yLnRvRml4ZWQoMSl9c2A7XG4gICAgICB0aGlzLm0xVmFsLmNsYXNzTmFtZSA9ICdtZXRyaWMtdmFsJztcblxuICAgICAgdGhpcy5tMkxhYmVsLnRleHRDb250ZW50ID0gJ0xvY2tlZCB2KHRcdTIwODApJztcbiAgICAgIHRoaXMubTJWYWwudGV4dENvbnRlbnQgPSBgJHt0Lmluc3RTbG9wZS50b0ZpeGVkKDIpfWA7XG4gICAgICB0aGlzLm0yVmFsLmNsYXNzTmFtZSA9ICdtZXRyaWMtdmFsIGVtZXJhbGQnO1xuXG4gICAgICB0aGlzLm0zTGFiZWwudGV4dENvbnRlbnQgPSAnUnVsZSBNb2R1bGUnO1xuICAgICAgdGhpcy5tM1ZhbC50ZXh0Q29udGVudCA9IHQucGhhc2UgPT09ICdydWxlX3NlbGVjdCcgPyAnU0VMRUNUJyA6IHN0YWdlLnJ1bGVOYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgICB0aGlzLm0zVmFsLmNsYXNzTmFtZSA9ICdtZXRyaWMtdmFsIGFtYmVyJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waGFzZVBpbGwudGV4dENvbnRlbnQgPSAnMy4gVEVTVCBSVU4nO1xuICAgICAgdGhpcy5tMUxhYmVsLnRleHRDb250ZW50ID0gJ1RpbWUgdCc7XG4gICAgICB0aGlzLm0xVmFsLnRleHRDb250ZW50ID0gYCR7dC50cmFpblQudG9GaXhlZCgyKX1zYDtcbiAgICAgIHRoaXMubTFWYWwuY2xhc3NOYW1lID0gJ21ldHJpYy12YWwnO1xuXG4gICAgICB0aGlzLm0yTGFiZWwudGV4dENvbnRlbnQgPSAnU3BlZWQgdih0KSc7XG4gICAgICB0aGlzLm0yVmFsLnRleHRDb250ZW50ID0gYCR7dC5pbnN0U2xvcGUudG9GaXhlZCgyKX1gO1xuICAgICAgdGhpcy5tMlZhbC5jbGFzc05hbWUgPSAnbWV0cmljLXZhbCBlbWVyYWxkJztcblxuICAgICAgdGhpcy5tM0xhYmVsLnRleHRDb250ZW50ID0gJ0FjY2VsIGEodCknO1xuICAgICAgdGhpcy5tM1ZhbC50ZXh0Q29udGVudCA9IGAke3QuYWNjZWwudG9GaXhlZCgyKX1gO1xuICAgICAgdGhpcy5tM1ZhbC5jbGFzc05hbWUgPSAnbWV0cmljLXZhbCBhbWJlcic7XG4gICAgfVxuXG4gICAgLy8gU3dpdGNoIGJvdHRvbSBkb2NrIHBhbmVscyB3aGVuIHBoYXNlIGNoYW5nZXNcbiAgICBpZiAodC5waGFzZSAhPT0gdGhpcy5sYXN0UGhhc2UpIHtcbiAgICAgIHRoaXMubGFzdFBoYXNlID0gdC5waGFzZTtcbiAgICAgIHRoaXMuZG9ja1NlY2FudC5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgdC5waGFzZSAhPT0gJ3NlY2FudCcpO1xuICAgICAgdGhpcy5kb2NrUnVsZS5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgICAnaHVkLWhpZGRlbicsXG4gICAgICAgIHQucGhhc2UgIT09ICdydWxlX3NlbGVjdCcgJiYgdC5waGFzZSAhPT0gJ2Zvcm11bGFfc2VsZWN0JyxcbiAgICAgICk7XG4gICAgICB0aGlzLmRvY2tSdW4uY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICAgJ2h1ZC1oaWRkZW4nLFxuICAgICAgICB0LnBoYXNlICE9PSAnbGF1bmNoJyAmJiB0LnBoYXNlICE9PSAncnVubmluZycsXG4gICAgICApO1xuXG4gICAgICBpZiAodC5waGFzZSA9PT0gJ3J1bGVfc2VsZWN0Jykge1xuICAgICAgICB0aGlzLnJ1bGVQcm9tcHQuaW5uZXJIVE1MID0gYFNlbGVjdCB0aGUgZGlmZmVyZW50aWF0aW9uIHJ1bGUgZm9yIDxlbT4ke3N0YWdlLmVxdWF0aW9uRGlzcGxheX08L2VtPjpgO1xuICAgICAgICB0aGlzLnJ1bGVTdGVwVGFnLnRleHRDb250ZW50ID0gJ1NURVAgMSAvIDInO1xuICAgICAgICB0aGlzLnJ1bGVDaG9pY2VzLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICAgICAgdGhpcy5mb3JtdWxhQ2hvaWNlcy5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgICB9IGVsc2UgaWYgKHQucGhhc2UgPT09ICdmb3JtdWxhX3NlbGVjdCcpIHtcbiAgICAgICAgdGhpcy5ydWxlUHJvbXB0LmlubmVySFRNTCA9IGBMb2NrIHZlbG9jaXR5IGNvbnRyb2xsZXIgPGVtPnYodCkgPSB4Jyh0KTwvZW0+IHVzaW5nICR7c3RhZ2UucnVsZU5hbWV9OmA7XG4gICAgICAgIHRoaXMucnVsZVN0ZXBUYWcudGV4dENvbnRlbnQgPSAnU1RFUCAyIC8gMic7XG4gICAgICAgIHRoaXMucnVsZUNob2ljZXMuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgICB0aGlzLmZvcm11bGFDaG9pY2VzLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUZXN0IHJ1biBtZXRlcnNcbiAgICBpZiAodC5waGFzZSA9PT0gJ2xhdW5jaCcgfHwgdC5waGFzZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBjb25zdCBzdGFiUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0LnN0YWJpbGl0eSkpO1xuICAgICAgdGhpcy5zdGFiaWxpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7c3RhYlBjdH0lYDtcbiAgICAgIHRoaXMuc3RhYmlsaXR5RmlsbC5jbGFzc0xpc3QudG9nZ2xlKCdsb3cnLCBzdGFiUGN0IDw9IDUwKTtcblxuICAgICAgY29uc3QgY2hhcmdlUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0LnNoaWVsZENoYXJnZSAqIDEwMCkpO1xuICAgICAgdGhpcy5zaGllbGRGaWxsLnN0eWxlLndpZHRoID0gYCR7Y2hhcmdlUGN0fSVgO1xuXG4gICAgICB0aGlzLnNoaWVsZEJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0LnNoaWVsZEFjdGl2ZSk7XG4gICAgICB0aGlzLnNoaWVsZEJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjb29sZG93bicsICF0LnNoaWVsZEFjdGl2ZSAmJiB0LnNoaWVsZENoYXJnZSA8IDAuOTkpO1xuICAgICAgaWYgKHQuc2hpZWxkQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc2hpZWxkQnRuLnRleHRDb250ZW50ID0gJ1NISUVMRCBBQ1RJVkUnO1xuICAgICAgfSBlbHNlIGlmICh0LnNoaWVsZENoYXJnZSA8IDAuOTkpIHtcbiAgICAgICAgdGhpcy5zaGllbGRCdG4udGV4dENvbnRlbnQgPSAnUkVDSEFSR0lORy4uLic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNoaWVsZEJ0bi50ZXh0Q29udGVudCA9IHRoaXMuaXNDb2Fyc2UgPyAnVEFQIERFUklWQVRJVkUgU0hJRUxEJyA6ICdERVJJVkFUSVZFIFNISUVMRCBbU1BBQ0VdJztcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9tYWdsZXYubXAzJyxcbiAgc2xpZGVyX3RpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaWRlcl90aWNrLndhdicsXG4gIHRhbmdlbnRfbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfdGFuZ2VudF9sb2NrLndhdicsXG4gIG1vZHVsZV9jbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfbW9kdWxlX2NsaWNrLndhdicsXG4gIG1vZHVsZV9jb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9tb2R1bGVfY29ycmVjdC53YXYnLFxuICBtb2R1bGVfd3Jvbmc6ICdhc3NldHMvYXVkaW8vc2Z4X21vZHVsZV93cm9uZy53YXYnLFxuICBtYWdsZXZfbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9tYWdsZXZfbGF1bmNoLndhdicsXG4gIHNoaWVsZF9kZXBsb3k6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZF9kZXBsb3kud2F2JyxcbiAgc2hpZWxkX2Fic29yYjogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkX2Fic29yYi53YXYnLFxuICBzdG9ybV96YXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0b3JtX3phcC53YXYnLFxuICBzdGFnZV9jbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhZ2VfY2xlYXIud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NlY2FudF90YW5nZW50X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIGVudmlyb25tZW50cyB3aXRob3V0IGF1ZGlvIGNvZGVjc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTbGlkZXJUaWNrKGNsb3NlbmVzczAxOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYXRlID0gMC44ICsgTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgY2xvc2VuZXNzMDEpKSAqIDAuNzU7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbGlkZXJfdGljaycsIHsgdm9sdW1lOiAwLjM1LCByYXRlLCBtaW5HYXBNczogNjUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRhbmdlbnRMb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGFuZ2VudF9sb2NrJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbW9kdWxlX2NsaWNrJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvcnJlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtb2R1bGVfY29ycmVjdCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdyb25nKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbW9kdWxlX3dyb25nJywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TGF1bmNoKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWFnbGV2X2xhdW5jaCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNoaWVsZERlcGxveSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NoaWVsZF9kZXBsb3knLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hpZWxkQWJzb3JiKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hpZWxkX2Fic29yYicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdG9ybVphcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0b3JtX3phcCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN0YWdlQ2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdGFnZV9jbGVhcicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxRQUFRLEdBQUcsSUFBSSxVQUFVLFFBQVE7QUFBQSxpQkFDM0QsQ0FBQyxRQUFRLFFBQVEsR0FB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QUNGO0FBQUEsTUFDQSxZQUFZO0FBQ1YsWUFBSSxZQUFZO0FBQ2hCLG1CQUFXLGlCQUFpQjtBQUFBLE1BQzlCO0FBQUEsTUFDQSxNQUFNLElBQVk7QUFDaEIsbUJBQVcsTUFBTSxFQUFFO0FBQUEsTUFDckI7QUFBQSxNQUNBLFdBQVcsTUFBZ0I7QUFDekIsbUJBQVcsV0FBVyxJQUFJO0FBQUEsTUFDNUI7QUFBQSxNQUNBLGNBQWMsSUFBWTtBQUN4QixtQkFBVyxjQUFjLEVBQUU7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQ2QsbUJBQVcsY0FBYztBQUFBLE1BQzNCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsWUFBSSxZQUFZO0FBQ2hCLG1CQUFXLFVBQVU7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsZUFBZTtBQUNiLFlBQUksWUFBWTtBQUNoQixtQkFBVyxhQUFhO0FBQUEsTUFDMUI7QUFBQSxNQUNBLFFBQVE7QUFDTixhQUFLLE1BQU0sTUFBTSxZQUFZO0FBQUEsTUFDL0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxhQUFLLE1BQU0sT0FBTyxZQUFZO0FBQUEsTUFDaEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
