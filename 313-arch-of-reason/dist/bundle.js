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

  // ../tmp/pf-build-phaser-shim-YVsmvr/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-YVsmvr/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/BridgeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BridgeScene = class extends import_phaser.default.Scene {
    bus;
    bgImage;
    leftColumn;
    rightColumn;
    architect;
    caravanSprite;
    mistGraphics;
    bridgeGraphics;
    linkGraphics;
    fxGraphics;
    slotCount = 3;
    slotsState = [];
    links = [];
    crumbledSlotIndex = -1;
    goldenGlowAll = false;
    layout = {
      width: 1280,
      height: 720,
      leftCliffX: 220,
      rightCliffX: 1060,
      deckY: 360,
      slots: []
    };
    simTime = 0;
    wobbleTimer = 0;
    wobbleIntensity = 0;
    architectReactTimer = 0;
    architectReactType = "none";
    debris = [];
    particles = [];
    mistPuffs = [];
    caravan = {
      active: false,
      mode: "idle",
      t: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      vAngle: 0,
      faultySlotIndex: -1,
      crumbled: false,
      fallTimer: 0
    };
    onResizeBound;
    readyEmitted = false;
    constructor(bus) {
      super({ key: "BridgeScene" });
      this.bus = bus;
    }
    preload() {
      this.load.image("chasm_bg", "assets/backgrounds/chasm_bg.png");
      this.load.image("architect", "assets/sprites/architect.png");
      this.load.image("caravan", "assets/sprites/caravan.png");
      this.load.image("column", "assets/sprites/column.png");
    }
    create() {
      this.simTime = 0;
      this.wobbleTimer = 0;
      this.wobbleIntensity = 0;
      this.crumbledSlotIndex = -1;
      this.goldenGlowAll = false;
      this.debris = [];
      this.particles = [];
      this.bgImage = this.add.image(0, 0, "chasm_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.mistPuffs = [];
      for (let i = 0; i < 14; i++) {
        this.mistPuffs.push({
          x: Math.random(),
          y: 0.55 + Math.random() * 0.35,
          r: 45 + Math.random() * 95,
          speed: 8e-3 + Math.random() * 0.014,
          alpha: 0.07 + Math.random() * 0.08
        });
      }
      this.mistGraphics = this.add.graphics().setDepth(1);
      this.leftColumn = this.add.image(0, 0, "column").setOrigin(0.5, 1).setDepth(2);
      this.rightColumn = this.add.image(0, 0, "column").setOrigin(0.5, 1).setDepth(2);
      this.bridgeGraphics = this.add.graphics().setDepth(3);
      this.linkGraphics = this.add.graphics().setDepth(4);
      this.architect = this.add.image(0, 0, "architect").setOrigin(0.5, 1).setDepth(5);
      this.caravanSprite = this.add.image(0, 0, "caravan").setOrigin(0.5, 0.92).setDepth(6);
      this.fxGraphics = this.add.graphics().setDepth(7);
      this.recomputeLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.recomputeLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      if (!this.readyEmitted) {
        this.readyEmitted = true;
        this.bus.emit("scene:ready");
      }
    }
    setProofState(slotCount, slots, links, goldenGlowAll = false) {
      const countChanged = this.slotCount !== slotCount;
      this.slotCount = slotCount;
      this.slotsState = slots.map((s) => ({ ...s }));
      this.links = links.map((l) => ({ ...l }));
      this.goldenGlowAll = goldenGlowAll;
      this.crumbledSlotIndex = -1;
      this.debris = [];
      if (countChanged || this.layout.slots.length !== slotCount) {
        this.recomputeLayout(this.scale.width, this.scale.height);
      }
      this.resetCaravanToStart();
    }
    triggerSnapFx(slotIndex, hasLinks) {
      const slot = this.layout.slots[slotIndex];
      if (!slot) return;
      this.architectReactType = "cheer";
      this.architectReactTimer = 0.55;
      const count = hasLinks ? 16 : 10;
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 95;
        this.particles.push({
          x: slot.x + (Math.random() - 0.5) * slot.width * 0.5,
          y: slot.archY + (Math.random() - 0.5) * 16,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          radius: 2.5 + Math.random() * 3.5,
          color: hasLinks ? 16241251 : 15919311,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35
        });
      }
    }
    triggerWobble(slotIndex) {
      this.wobbleTimer = 0.55;
      this.wobbleIntensity = 9;
      this.architectReactType = "shock";
      this.architectReactTimer = 0.65;
      const slot = this.layout.slots[slotIndex];
      if (slot) {
        for (let i = 0; i < 14; i++) {
          this.particles.push({
            x: slot.x + (Math.random() - 0.5) * slot.width * 0.7,
            y: slot.archY + 12,
            vx: (Math.random() - 0.5) * 90,
            vy: 20 + Math.random() * 80,
            radius: 3 + Math.random() * 4,
            color: 14076594,
            alpha: 0.9,
            life: 0,
            maxLife: 0.6 + Math.random() * 0.3
          });
        }
      }
    }
    runCaravanTest(faultySlotIndex, callbacks) {
      this.crumbledSlotIndex = -1;
      this.debris = [];
      this.goldenGlowAll = false;
      const startX = Math.max(58, this.layout.leftCliffX - 118);
      this.caravan = {
        active: true,
        mode: "crossing",
        t: 0,
        x: startX,
        y: this.getArchDeckYAtX(startX),
        vx: 0,
        vy: 0,
        angle: 0,
        vAngle: 0,
        faultySlotIndex,
        crumbled: false,
        fallTimer: 0,
        onSuccess: callbacks.onSuccess,
        onCrumble: callbacks.onCrumble,
        onResetComplete: callbacks.onResetComplete
      };
    }
    resetCaravanToStart() {
      this.caravan.active = false;
      this.caravan.mode = "idle";
      this.caravan.t = 0;
      this.caravan.angle = 0;
      this.caravan.crumbled = false;
      this.crumbledSlotIndex = -1;
      const startX = Math.max(58, this.layout.leftCliffX - 118);
      this.caravan.x = startX;
      this.caravan.y = this.layout.deckY + 6;
      if (this.caravanSprite) {
        this.caravanSprite.setPosition(this.caravan.x, this.caravan.y);
        this.caravanSprite.setRotation(0);
        this.caravanSprite.setAlpha(1);
      }
    }
    getLayout() {
      return this.layout;
    }
    getCaravanWorldPosition() {
      return {
        x: Math.round(this.caravan.x),
        y: Math.round(this.caravan.y),
        mode: this.caravan.mode
      };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSim(dt);
    }
    stepSim(dt) {
      this.simTime += dt;
      if (this.wobbleTimer > 0) {
        this.wobbleTimer = Math.max(0, this.wobbleTimer - dt);
      }
      if (this.architectReactTimer > 0) {
        this.architectReactTimer = Math.max(0, this.architectReactTimer - dt);
        if (this.architectReactTimer <= 0) {
          this.architectReactType = "none";
        }
      }
      for (const p of this.mistPuffs) {
        p.x += p.speed * dt;
        if (p.x > 1.15) p.x = -0.15;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
        p.alpha = 1 - p.life / p.maxLife;
      }
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const d = this.debris[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 680 * dt;
        d.angle += d.vAngle * dt;
        if (d.y > this.layout.height + 120) {
          this.debris.splice(i, 1);
        }
      }
      this.updateCaravan(dt);
      this.updateArchitectPose();
      this.renderMist();
      this.renderBridge();
      this.renderDeductionLinks();
      this.renderFx();
    }
    updateCaravan(dt) {
      if (!this.caravanSprite) return;
      if (this.caravan.mode === "idle") {
        const bob = Math.sin(this.simTime * 2.2) * 1.2;
        this.caravanSprite.setPosition(this.caravan.x, this.caravan.y + bob);
        this.caravanSprite.setRotation(0);
        return;
      }
      if (this.caravan.mode === "crossing") {
        const span = this.layout.rightCliffX + 75 - (this.layout.leftCliffX - 68);
        const speedT = 0.42;
        this.caravan.t = Math.min(1, this.caravan.t + speedT * dt);
        const x = this.layout.leftCliffX - 68 + span * this.caravan.t;
        const y = this.getArchDeckYAtX(x) + Math.sin(this.simTime * 22) * 1.6;
        const yNext = this.getArchDeckYAtX(x + 8);
        const slopeAngle = Math.atan2(yNext - y, 8) * 0.7;
        this.caravan.x = x;
        this.caravan.y = y;
        this.caravan.angle = slopeAngle;
        this.caravanSprite.setPosition(x, y);
        this.caravanSprite.setRotation(slopeAngle);
        if (this.caravan.faultySlotIndex >= 0 && !this.caravan.crumbled) {
          const targetSlot = this.layout.slots[this.caravan.faultySlotIndex];
          if (targetSlot && x >= targetSlot.x - targetSlot.width * 0.15) {
            this.triggerCrumbleAt(this.caravan.faultySlotIndex);
            return;
          }
        }
        if (this.caravan.faultySlotIndex < 0 && Math.random() < dt * 20) {
          this.particles.push({
            x: x - 18,
            y: y - 4,
            vx: -25 - Math.random() * 25,
            vy: -25 - Math.random() * 35,
            radius: 2 + Math.random() * 2.5,
            color: 16242036,
            alpha: 0.95,
            life: 0,
            maxLife: 0.45
          });
        }
        if (this.caravan.t >= 1) {
          this.caravan.mode = "arrived";
          this.goldenGlowAll = true;
          this.architectReactType = "cheer";
          this.architectReactTimer = 1.6;
          this.spawnVictorySparks();
          const cb = this.caravan.onSuccess;
          this.caravan.onSuccess = void 0;
          cb?.();
        }
      } else if (this.caravan.mode === "falling") {
        this.caravan.fallTimer += dt;
        this.caravan.x += this.caravan.vx * dt;
        this.caravan.y += this.caravan.vy * dt;
        this.caravan.vy += 640 * dt;
        this.caravan.angle += this.caravan.vAngle * dt;
        this.caravanSprite.setPosition(this.caravan.x, this.caravan.y);
        this.caravanSprite.setRotation(this.caravan.angle);
        if (this.caravan.fallTimer >= 1.35) {
          const cb = this.caravan.onResetComplete;
          this.caravan.onResetComplete = void 0;
          this.resetCaravanToStart();
          cb?.();
        }
      }
    }
    triggerCrumbleAt(slotIndex) {
      this.caravan.crumbled = true;
      this.caravan.mode = "falling";
      this.caravan.vx = 55;
      this.caravan.vy = -40;
      this.caravan.vAngle = 2.6;
      this.caravan.fallTimer = 0;
      this.crumbledSlotIndex = slotIndex;
      this.wobbleTimer = 0.7;
      this.wobbleIntensity = 12;
      this.architectReactType = "shock";
      this.architectReactTimer = 1.2;
      const slot = this.layout.slots[slotIndex];
      if (slot) {
        const colors = [15919311, 14865331, 13934904, 13087887];
        for (let i = 0; i < 16; i++) {
          this.debris.push({
            x: slot.x + (Math.random() - 0.5) * slot.width * 0.85,
            y: slot.archY + (Math.random() - 0.5) * 32,
            vx: (Math.random() - 0.5) * 180,
            vy: -70 - Math.random() * 140,
            w: 10 + Math.random() * 18,
            h: 8 + Math.random() * 14,
            angle: Math.random() * Math.PI,
            vAngle: (Math.random() - 0.5) * 7,
            color: colors[i % colors.length],
            alpha: 1
          });
        }
        for (let i = 0; i < 20; i++) {
          this.particles.push({
            x: slot.x + (Math.random() - 0.5) * slot.width,
            y: slot.archY,
            vx: (Math.random() - 0.5) * 140,
            vy: -40 - Math.random() * 90,
            radius: 4 + Math.random() * 7,
            color: 14273974,
            alpha: 0.9,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.35
          });
        }
      }
      const cb = this.caravan.onCrumble;
      this.caravan.onCrumble = void 0;
      cb?.(slotIndex);
    }
    spawnVictorySparks() {
      for (const slot of this.layout.slots) {
        for (let i = 0; i < 12; i++) {
          const ang = -Math.PI * Math.random();
          const spd = 65 + Math.random() * 120;
          this.particles.push({
            x: slot.x + (Math.random() - 0.5) * slot.width * 0.6,
            y: slot.archY - 12,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            radius: 3 + Math.random() * 3.5,
            color: i % 2 === 0 ? 16770180 : 13934904,
            alpha: 1,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.5
          });
        }
      }
    }
    updateArchitectPose() {
      if (!this.architect) return;
      const baseX = Math.max(48, this.layout.leftCliffX - 34);
      const baseY = this.layout.deckY + 12;
      if (this.architectReactType === "cheer") {
        const hop = Math.abs(Math.sin(this.simTime * 11)) * 12;
        this.architect.setPosition(baseX, baseY - hop);
        this.architect.setRotation(Math.sin(this.simTime * 14) * 0.05);
      } else if (this.architectReactType === "shock") {
        const shake = Math.sin(this.simTime * 36) * 4;
        this.architect.setPosition(baseX + shake, baseY);
        this.architect.setRotation(-0.07);
      } else {
        const breathe = Math.sin(this.simTime * 2.4) * 1.5;
        this.architect.setPosition(baseX, baseY + breathe);
        this.architect.setRotation(0);
      }
    }
    recomputeLayout(w, h) {
      if (!this.bgImage || w <= 0 || h <= 0) return;
      const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isShort = h <= 460;
      const topMargin = isShort ? 44 : 62;
      const bottomTray = isShort ? 104 : 152;
      const playH = Math.max(160, h - topMargin - bottomTray);
      const deckY = topMargin + playH * 0.63;
      const leftCliffX = Math.max(125, w * 0.18);
      const rightCliffX = Math.min(w - 95, w * 0.85);
      const span = rightCliffX - leftCliffX;
      const propScale = import_phaser.default.Math.Clamp(h / 720, 0.45, 1.05);
      this.leftColumn.setPosition(leftCliffX - 18 * propScale, deckY + 10).setScale(0.36 * propScale);
      this.rightColumn.setPosition(rightCliffX + 42 * propScale, deckY + 10).setScale(0.38 * propScale);
      this.architect.setPosition(Math.max(48, leftCliffX - 34), deckY + 12).setScale(0.31 * propScale);
      this.caravanSprite.setScale(0.3 * propScale);
      const slots = [];
      const slotW = import_phaser.default.Math.Clamp(span / this.slotCount * 0.84, 118, 196);
      const slotH = isShort ? 68 : 88;
      const archRise = isShort ? 26 : 44;
      for (let i = 0; i < this.slotCount; i++) {
        const frac = (i + 0.5) / this.slotCount;
        const sx = leftCliffX + span * frac;
        const archOffset = 4 * frac * (1 - frac) * archRise;
        const archY = deckY - archOffset;
        slots.push({
          slotIndex: i,
          x: sx,
          y: archY + (isShort ? 24 : 34),
          width: slotW,
          height: slotH,
          archY
        });
      }
      this.layout = {
        width: w,
        height: h,
        leftCliffX,
        rightCliffX,
        deckY,
        slots
      };
      if (this.caravan.mode === "idle") {
        this.resetCaravanToStart();
      }
      this.bus.emit("bridge:layout", this.layout);
    }
    getArchDeckYAtX(x) {
      const { leftCliffX, rightCliffX, deckY, height } = this.layout;
      if (x <= leftCliffX || x >= rightCliffX) {
        return deckY + 4;
      }
      const frac = (x - leftCliffX) / (rightCliffX - leftCliffX);
      const archRise = height <= 460 ? 26 : 44;
      return deckY - 4 * frac * (1 - frac) * archRise;
    }
    renderMist() {
      const g = this.mistGraphics;
      g.clear();
      const { width, height } = this.layout;
      for (const p of this.mistPuffs) {
        g.fillStyle(14214382, p.alpha);
        g.fillEllipse(p.x * width, p.y * height, p.r * 2.8, p.r * 0.72);
      }
    }
    renderBridge() {
      const g = this.bridgeGraphics;
      g.clear();
      const { leftCliffX, rightCliffX, deckY, height, slots } = this.layout;
      const wobbleX = this.wobbleTimer > 0 ? Math.sin(this.simTime * 52) * this.wobbleIntensity * (this.wobbleTimer / 0.55) : 0;
      const wobbleY = this.wobbleTimer > 0 ? Math.cos(this.simTime * 44) * (this.wobbleIntensity * 0.35) * (this.wobbleTimer / 0.55) : 0;
      g.fillStyle(14208180, 1);
      g.lineStyle(2.5, 9139798, 1);
      g.fillRect(0, deckY + 6, leftCliffX + 12, 26);
      g.strokeRect(0, deckY + 6, leftCliffX + 12, 26);
      g.fillStyle(12891544, 1);
      g.fillRect(leftCliffX - 28, deckY + 32, 38, height - deckY);
      g.strokeRect(leftCliffX - 28, deckY + 32, 38, height - deckY);
      g.fillStyle(14208180, 1);
      g.fillRect(rightCliffX - 12, deckY + 6, this.layout.width - rightCliffX + 12, 26);
      g.strokeRect(rightCliffX - 12, deckY + 6, this.layout.width - rightCliffX + 12, 26);
      g.fillStyle(12891544, 1);
      g.fillRect(rightCliffX - 10, deckY + 32, 38, height - deckY);
      g.strokeRect(rightCliffX - 10, deckY + 32, 38, height - deckY);
      const steps = 28;
      const span = rightCliffX - leftCliffX;
      const filledCount = this.slotsState.filter((s) => Boolean(s.statementId)).length;
      const archAlpha = filledCount > 0 ? 0.94 : 0.35;
      for (let i = 0; i < steps; i++) {
        const f0 = i / steps;
        const f1 = (i + 1) / steps;
        const midF = (f0 + f1) * 0.5;
        const slotIdx = Math.min(this.slotCount - 1, Math.floor(midF * this.slotCount));
        if (slotIdx === this.crumbledSlotIndex) continue;
        const x0 = leftCliffX + span * f0 + wobbleX;
        const x1 = leftCliffX + span * f1 + wobbleX;
        const y0Top = this.getArchDeckYAtX(leftCliffX + span * f0) + 4 + wobbleY;
        const y1Top = this.getArchDeckYAtX(leftCliffX + span * f1) + 4 + wobbleY;
        const thick0 = 26 + Math.pow(Math.abs(f0 - 0.5) * 2, 1.8) * 38;
        const thick1 = 26 + Math.pow(Math.abs(f1 - 0.5) * 2, 1.8) * 38;
        const segFilled = Boolean(this.slotsState[slotIdx]?.statementId);
        const stoneFill = this.goldenGlowAll ? 15980676 : segFilled ? i % 2 === 0 ? 15326919 : 14602421 : 14668990;
        const quad = [
          new import_phaser.default.Math.Vector2(x0, y0Top),
          new import_phaser.default.Math.Vector2(x1, y1Top),
          new import_phaser.default.Math.Vector2(x1, y1Top + thick1),
          new import_phaser.default.Math.Vector2(x0, y0Top + thick0)
        ];
        g.fillStyle(stoneFill, segFilled ? archAlpha : 0.25);
        g.fillPoints(quad, true);
        g.lineStyle(1.5, this.goldenGlowAll ? 16771740 : 9271383, segFilled ? 0.85 : 0.35);
        g.strokePoints(quad, true);
      }
      g.lineStyle(3, this.goldenGlowAll ? 16768890 : 13934904, this.goldenGlowAll ? 0.98 : 0.6);
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const px = leftCliffX + span * frac + wobbleX;
        const py = this.getArchDeckYAtX(leftCliffX + span * frac) + 4 + wobbleY;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
      for (let i = 0; i < slots.length; i++) {
        if (i === this.crumbledSlotIndex) continue;
        const slot = slots[i];
        const st = this.slotsState[i];
        const hasStmt = Boolean(st?.statementId);
        const hasReason = Boolean(st?.reasonId);
        const cx = slot.x + wobbleX;
        const topY = slot.archY + wobbleY;
        const halfW = slot.width * 0.52;
        const stoneH = 24;
        if (hasStmt) {
          const fillCol = this.goldenGlowAll ? 16244628 : hasReason ? 15985364 : 15129280;
          const borderCol = this.goldenGlowAll ? 16771740 : hasReason ? 13934904 : 10192485;
          g.fillStyle(fillCol, 1);
          g.lineStyle(2.5, borderCol, 1);
          g.fillRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);
          g.strokeRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);
          g.fillStyle(13812644, 0.92);
          g.fillRect(cx - halfW + 6, topY + stoneH - 4, halfW * 2 - 12, 8);
          if (hasReason) {
            g.fillStyle(14922050, 1);
            g.fillTriangle(cx - 10, topY - 4, cx + 10, topY - 4, cx, topY + 6);
          }
        } else {
          g.fillStyle(16446952, 0.14);
          g.lineStyle(2, 15256445, 0.55);
          g.fillRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);
          g.strokeRoundedRect(cx - halfW, topY - 4, halfW * 2, stoneH, 4);
        }
      }
    }
    renderDeductionLinks() {
      const g = this.linkGraphics;
      g.clear();
      if (this.links.length === 0) return;
      const wobbleX = this.wobbleTimer > 0 ? Math.sin(this.simTime * 52) * this.wobbleIntensity * (this.wobbleTimer / 0.55) : 0;
      for (let idx = 0; idx < this.links.length; idx++) {
        const link = this.links[idx];
        if (link.fromSlot === this.crumbledSlotIndex || link.toSlot === this.crumbledSlotIndex) {
          continue;
        }
        const a = this.layout.slots[link.fromSlot];
        const b = this.layout.slots[link.toSlot];
        if (!a || !b) continue;
        const x0 = a.x + wobbleX;
        const y0 = a.archY - 10;
        const x2 = b.x + wobbleX;
        const y2 = b.archY - 10;
        const dist = Math.abs(x2 - x0);
        const ctrlX = (x0 + x2) * 0.5;
        const ctrlY = Math.min(y0, y2) - Math.min(68, 28 + dist * 0.14);
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(x0, y0),
          new import_phaser.default.Math.Vector2(ctrlX, ctrlY),
          new import_phaser.default.Math.Vector2(x2, y2)
        );
        g.lineStyle(6, 16108386, this.goldenGlowAll ? 0.45 : 0.22);
        curve.draw(g, 20);
        g.lineStyle(2.5, 16770186, 0.95);
        curve.draw(g, 20);
        const beadT = (this.simTime * 0.55 + idx * 0.27) % 1;
        const pt = curve.getPoint(beadT);
        g.fillStyle(16774863, 1);
        g.fillCircle(pt.x, pt.y, 4.2);
        g.fillStyle(16108386, 0.45);
        g.fillCircle(pt.x, pt.y, 8);
      }
    }
    renderFx() {
      const g = this.fxGraphics;
      g.clear();
      for (const d of this.debris) {
        g.fillStyle(d.color, d.alpha);
        g.lineStyle(1.5, 7035458, d.alpha);
        const cos = Math.cos(d.angle);
        const sin = Math.sin(d.angle);
        const hw = d.w * 0.5;
        const hh = d.h * 0.5;
        const pts = [
          new import_phaser.default.Math.Vector2(d.x + (-hw * cos - -hh * sin), d.y + (-hw * sin + -hh * cos)),
          new import_phaser.default.Math.Vector2(d.x + (hw * cos - -hh * sin), d.y + (hw * sin + -hh * cos)),
          new import_phaser.default.Math.Vector2(d.x + (hw * cos - hh * sin), d.y + (hw * sin + hh * cos)),
          new import_phaser.default.Math.Vector2(d.x + (-hw * cos - hh * sin), d.y + (-hw * sin + hh * cos))
        ];
        g.fillPoints(pts, true);
        g.strokePoints(pts, true);
      }
      for (const p of this.particles) {
        g.fillStyle(p.color, p.alpha);
        g.fillCircle(p.x, p.y, p.radius);
      }
    }
  };

  // src/levels.ts
  var LEVELS = [
    {
      index: 0,
      roman: "I",
      title: "I. Segment Basics",
      topic: "Midpoint & Segment Addition",
      givenText: "M is the midpoint of AB; AM = 6",
      proveText: "AB = 12",
      steps: [
        {
          id: "s1_given",
          statement: "M is midpoint of AB; AM = 6",
          correctReasonId: "r_given",
          prereqs: [],
          hintText: "Always anchor the bridge first with the Given facts."
        },
        {
          id: "s1_mid",
          statement: "AM = MB = 6",
          correctReasonId: "r_def_mid",
          prereqs: ["s1_given"],
          hintText: "Since M is the midpoint of AB, Definition of Midpoint gives AM = MB = 6."
        },
        {
          id: "s1_add",
          statement: "AB = AM + MB = 12",
          correctReasonId: "r_seg_add",
          prereqs: ["s1_mid"],
          hintText: "Combine the two sub-segments using the Segment Addition Postulate."
        }
      ],
      reasons: [
        { id: "r_given", label: "Given" },
        { id: "r_def_mid", label: "Definition of Midpoint" },
        { id: "r_seg_add", label: "Segment Addition Postulate" },
        { id: "r_reflexive", label: "Reflexive Property" },
        { id: "r_vertical", label: "Vertical Angles Theorem" }
      ],
      diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6">
            <circle cx="5" cy="5" r="4" fill="#27221b"/>
          </marker>
        </defs>
        <line x1="28" y1="60" x2="212" y2="60" stroke="#324a5e" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Tick marks showing AM = MB -->
        <line x1="74" y1="52" x2="74" y2="68" stroke="#c98e22" stroke-width="2.5"/>
        <line x1="166" y1="52" x2="166" y2="68" stroke="#c98e22" stroke-width="2.5"/>
        <!-- Points -->
        <circle cx="28" cy="60" r="5" fill="#27221b"/>
        <circle cx="120" cy="60" r="5.5" fill="#c98e22" stroke="#27221b" stroke-width="1.5"/>
        <circle cx="212" cy="60" r="5" fill="#27221b"/>
        <!-- Labels -->
        <text x="28" y="84" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="15" fill="#27221b">A</text>
        <text x="120" y="84" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="15" fill="#8c6318">M</text>
        <text x="212" y="84" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="15" fill="#27221b">B</text>
        <!-- Measurement brace -->
        <path d="M 32 45 Q 74 28 116 45" fill="none" stroke="#8c6318" stroke-width="1.5" stroke-dasharray="3,2"/>
        <text x="74" y="31" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#8c6318">6</text>
        <text x="166" y="31" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#5a4f3f">?</text>
      </svg>
    `
    },
    {
      index: 1,
      roman: "II",
      title: "II. Intersecting Lines",
      topic: "Linear Pair, Vertical & Angle Addition",
      givenText: "m\u2220AOD = 110\xB0, m\u2220BOE = 40\xB0",
      proveText: "m\u2220EOD = 30\xB0",
      steps: [
        {
          id: "s2_given",
          statement: "m\u2220AOD = 110\xB0, m\u2220BOE = 40\xB0",
          correctReasonId: "r_given",
          prereqs: [],
          hintText: "Begin with the Given angle measures."
        },
        {
          id: "s2_lin",
          statement: "m\u2220AOC = 70\xB0",
          correctReasonId: "r_linear_pair",
          prereqs: ["s2_given"],
          hintText: "\u2220AOD and \u2220AOC form a straight line (180\xB0 \u2212 110\xB0 = 70\xB0) by the Linear Pair Postulate."
        },
        {
          id: "s2_vert",
          statement: "m\u2220BOD = 70\xB0",
          correctReasonId: "r_vertical",
          prereqs: ["s2_lin"],
          hintText: "\u2220AOC and \u2220BOD are opposite angles at intersection O \u2014 use Vertical Angles Theorem."
        },
        {
          id: "s2_add",
          statement: "m\u2220EOD = 30\xB0",
          correctReasonId: "r_angle_add",
          prereqs: ["s2_given", "s2_vert"],
          hintText: "Since m\u2220BOE + m\u2220EOD = m\u2220BOD (40\xB0 + 30\xB0 = 70\xB0), apply Angle Addition Postulate."
        }
      ],
      reasons: [
        { id: "r_given", label: "Given" },
        { id: "r_linear_pair", label: "Linear Pair Postulate" },
        { id: "r_vertical", label: "Vertical Angles Theorem" },
        { id: "r_angle_add", label: "Angle Addition Postulate" },
        { id: "r_def_mid", label: "Definition of Midpoint" },
        { id: "r_seg_add", label: "Segment Addition Postulate" }
      ],
      diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <!-- Line AB -->
        <line x1="22" y1="55" x2="218" y2="55" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Line CD -->
        <line x1="72" y1="14" x2="168" y2="96" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Ray OE inside BOD -->
        <line x1="120" y1="55" x2="205" y2="86" stroke="#c98e22" stroke-width="2.5" stroke-dasharray="4,2"/>
        <!-- Angle arcs -->
        <path d="M 96 55 A 24 24 0 0 0 138 71" fill="none" stroke="#8c6318" stroke-width="1.8"/>
        <path d="M 148 55 A 28 28 0 0 1 144 65" fill="none" stroke="#c98e22" stroke-width="1.8"/>
        <!-- Center O -->
        <circle cx="120" cy="55" r="3.8" fill="#27221b"/>
        <!-- Labels -->
        <text x="16" y="59" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">A</text>
        <text x="223" y="59" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">B</text>
        <text x="64" y="18" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">C</text>
        <text x="171" y="102" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">D</text>
        <text x="208" y="92" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#8c6318">E</text>
        <text x="122" y="47" font-family="Spectral, serif" font-weight="700" font-size="12" fill="#27221b">O</text>
        <text x="86" y="80" font-family="Spectral, serif" font-weight="700" font-size="12" fill="#8c6318">110\xB0</text>
        <text x="164" y="68" font-family="Spectral, serif" font-weight="700" font-size="11" fill="#8c6318">40\xB0</text>
      </svg>
    `
    },
    {
      index: 2,
      roman: "III",
      title: "III. Parallel Lines",
      topic: "Transversals & Transitive Property",
      givenText: "\u2113 \u2225 m; m\u22201 = 65\xB0",
      proveText: "m\u22204 = 65\xB0",
      steps: [
        {
          id: "s3_given",
          statement: "\u2113 \u2225 m; m\u22201 = 65\xB0",
          correctReasonId: "r_given",
          prereqs: [],
          hintText: "Start by placing the Given parallel lines and angle measure."
        },
        {
          id: "s3_corr",
          statement: "\u22201 \u2245 \u22205",
          correctReasonId: "r_corr_angles",
          prereqs: ["s3_given"],
          hintText: "\u22201 and \u22205 sit in matching positions on parallel lines \u2113 and m (Corresponding Angles)."
        },
        {
          id: "s3_alt",
          statement: "\u22205 \u2245 \u22204",
          correctReasonId: "r_alt_int",
          prereqs: ["s3_given"],
          hintText: "\u22205 and \u22204 lie on opposite sides of transversal t between \u2113 and m (Alternate Interior Angles)."
        },
        {
          id: "s3_trans",
          statement: "m\u22204 = 65\xB0",
          correctReasonId: "r_transitive",
          prereqs: ["s3_corr", "s3_alt"],
          hintText: "Link \u22201 \u2245 \u22205 and \u22205 \u2245 \u22204 with m\u22201 = 65\xB0 using Transitive / Substitution."
        }
      ],
      reasons: [
        { id: "r_given", label: "Given" },
        { id: "r_corr_angles", label: "Corresponding Angles" },
        { id: "r_alt_int", label: "Alternate Interior Angles" },
        { id: "r_transitive", label: "Transitive / Substitution" },
        { id: "r_linear_pair", label: "Linear Pair Postulate" },
        { id: "r_reflexive", label: "Reflexive Property" }
      ],
      diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <!-- Parallel line l -->
        <line x1="22" y1="34" x2="218" y2="34" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Parallel line m -->
        <line x1="22" y1="78" x2="218" y2="78" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Parallel arrows -->
        <path d="M 188 30 L 196 34 L 188 38" fill="none" stroke="#c98e22" stroke-width="2"/>
        <path d="M 188 74 L 196 78 L 188 82" fill="none" stroke="#c98e22" stroke-width="2"/>
        <!-- Transversal t -->
        <line x1="88" y1="8" x2="152" y2="104" stroke="#8c6318" stroke-width="2.6"/>
        <!-- Line names -->
        <text x="208" y="28" font-family="Spectral, serif" font-weight="700" font-style="italic" font-size="14" fill="#324a5e">\u2113</text>
        <text x="206" y="72" font-family="Spectral, serif" font-weight="700" font-style="italic" font-size="14" fill="#324a5e">m</text>
        <text x="76" y="18" font-family="Spectral, serif" font-weight="700" font-style="italic" font-size="13" fill="#8c6318">t</text>
        <!-- Angle labels -->
        <text x="86" y="28" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#b83a2d">\u22201</text>
        <text x="125" y="49" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#2e6e4e">\u22204</text>
        <text x="112" y="72" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#8c6318">\u22205</text>
      </svg>
    `
    },
    {
      index: 3,
      roman: "IV",
      title: "IV. Triangle Congruence",
      topic: "Reflexive Property & SAS Congruence",
      givenText: "AB \u2225 CD; AB \u2245 CD",
      proveText: "\u25B3ABD \u2245 \u25B3CDB",
      steps: [
        {
          id: "s4_given",
          statement: "AB \u2225 CD; AB \u2245 CD",
          correctReasonId: "r_given",
          prereqs: [],
          hintText: "Begin with the Given parallel and congruent sides."
        },
        {
          id: "s4_alt",
          statement: "\u2220ABD \u2245 \u2220CDB",
          correctReasonId: "r_alt_int",
          prereqs: ["s4_given"],
          hintText: "Diagonal BD cuts parallel sides AB \u2225 CD, giving Alternate Interior Angles."
        },
        {
          id: "s4_refl",
          statement: "BD \u2245 BD",
          correctReasonId: "r_reflexive",
          prereqs: ["s4_given"],
          hintText: "Both triangles share diagonal BD \u2014 justify with the Reflexive Property."
        },
        {
          id: "s4_sas",
          statement: "\u25B3ABD \u2245 \u25B3CDB",
          correctReasonId: "r_sas",
          prereqs: ["s4_given", "s4_alt", "s4_refl"],
          hintText: "Two sides and the included angle match: SAS Congruence Postulate!"
        }
      ],
      reasons: [
        { id: "r_given", label: "Given" },
        { id: "r_alt_int", label: "Alternate Interior Angles" },
        { id: "r_reflexive", label: "Reflexive Property" },
        { id: "r_sas", label: "SAS Congruence Postulate" },
        { id: "r_vertical", label: "Vertical Angles Theorem" },
        { id: "r_asa", label: "ASA Congruence Postulate" }
      ],
      diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <!-- Parallelogram ABCD with diagonal BD -->
        <polygon points="56,22 184,22 154,88 26,88" fill="rgba(212,161,56,0.12)" stroke="#324a5e" stroke-width="2.6"/>
        <!-- Shared diagonal BD -->
        <line x1="184" y1="22" x2="26" y2="88" stroke="#c98e22" stroke-width="2.8"/>
        <!-- Tick marks on AB and CD -->
        <line x1="120" y1="16" x2="120" y2="28" stroke="#b83a2d" stroke-width="2.4"/>
        <line x1="90" y1="82" x2="90" y2="94" stroke="#b83a2d" stroke-width="2.4"/>
        <!-- Vertices -->
        <text x="46" y="20" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">A</text>
        <text x="190" y="20" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">B</text>
        <text x="160" y="98" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">C</text>
        <text x="15" y="98" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">D</text>
      </svg>
    `
    }
  ];

  // src/ui/OverlayController.ts
  var OverlayController = class {
    bus;
    audio;
    cb;
    phase = "title";
    levelIndex = 0;
    score = 0;
    completedLevels = /* @__PURE__ */ new Set();
    slots = [];
    layout = null;
    selected = null;
    drag = null;
    bannerTimeout = null;
    sceneReady = false;
    faultySlotHighlight = -1;
    // DOM elements
    topHud = document.getElementById("top-hud");
    playfieldOverlay = document.getElementById("playfield-overlay");
    workspaceTray = document.getElementById("workspace-tray");
    archSlotsLayer = document.getElementById("arch-slots-layer");
    levelPillsEl = document.getElementById("level-pills");
    hudScoreVal = document.getElementById("hud-score-val");
    btnHint = document.getElementById("btn-hint");
    btnReset = document.getElementById("btn-reset");
    btnMute = document.getElementById("btn-mute");
    diagramTablet = document.getElementById("diagram-tablet");
    btnToggleDiagram = document.getElementById("btn-toggle-diagram");
    levelNameLabel = document.getElementById("level-name-label");
    diagramSvgWrap = document.getElementById("diagram-svg-wrap");
    givenTextEl = document.getElementById("given-text");
    proveTextEl = document.getElementById("prove-text");
    statusBanner = document.getElementById("status-banner");
    statementPool = document.getElementById("statement-pool");
    reasonPool = document.getElementById("reason-pool");
    btnTestBridge = document.getElementById("btn-test-bridge");
    trayActionHint = document.getElementById("tray-action-hint");
    dragGhost = document.getElementById("drag-ghost");
    titleModal = document.getElementById("title-modal");
    btnStartGame = document.getElementById("btn-start-game");
    resultModal = document.getElementById("result-modal");
    resultTitle = document.getElementById("result-title");
    resultSubtitle = document.getElementById("result-subtitle");
    resultCompleted = document.getElementById("result-completed");
    resultScore = document.getElementById("result-score");
    btnNextLevel = document.getElementById("btn-next-level");
    btnReplayLevel = document.getElementById("btn-replay-level");
    constructor(bus, audio, callbacks) {
      this.bus = bus;
      this.audio = audio;
      this.cb = callbacks;
      this.bindEvents();
      this.updateMuteLabel();
      this.bus.on("scene:ready", () => {
        this.sceneReady = true;
        this.btnStartGame.disabled = false;
        this.btnStartGame.textContent = "Begin Building";
      });
      this.bus.on("bridge:layout", (layout) => {
        this.layout = layout;
        this.renderArchSlots();
      });
    }
    hydrateProgress(completed, score, currentLevel) {
      this.completedLevels = new Set(completed.filter((i) => i >= 0 && i < LEVELS.length));
      this.score = Math.max(0, score);
      this.levelIndex = Math.min(LEVELS.length - 1, Math.max(0, currentLevel));
      this.hudScoreVal.textContent = String(this.score);
    }
    startGame() {
      if (!this.sceneReady && this.phase === "title") {
        this.sceneReady = true;
      }
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.titleModal.classList.add("hidden");
      this.topHud.style.display = "flex";
      this.playfieldOverlay.style.display = "block";
      this.workspaceTray.style.display = "grid";
      this.loadLevel(this.levelIndex);
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex];
    }
    loadLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const level = this.getCurrentLevel();
      this.phase = "building";
      this.selected = null;
      this.faultySlotHighlight = -1;
      this.resultModal.classList.add("hidden");
      this.slots = level.steps.map((_, idx) => ({
        slotIndex: idx,
        statementId: null,
        reasonId: null
      }));
      this.levelNameLabel.textContent = level.title;
      this.diagramSvgWrap.innerHTML = level.diagramSvg;
      this.givenTextEl.textContent = level.givenText;
      this.proveTextEl.textContent = level.proveText;
      this.hudScoreVal.textContent = String(this.score);
      this.renderLevelPills();
      this.renderWorkspaceTiles();
      this.syncBridgeToScene(false);
      this.renderArchSlots();
      this.updateTestButtonState();
      this.hideBanner();
      this.cb.onProgressChanged(Array.from(this.completedLevels), this.score, this.levelIndex);
    }
    resetCurrentLevel() {
      if (this.phase === "testing" || this.phase === "crumbling") return;
      this.audio.play("clatter");
      this.loadLevel(this.levelIndex);
      this.showBanner("Marble blocks returned to your workspace.", "info", 2200);
    }
    autoSolve() {
      if (this.phase !== "building") return;
      const level = this.getCurrentLevel();
      this.slots = level.steps.map((step, i) => ({
        slotIndex: i,
        statementId: step.id,
        reasonId: step.correctReasonId
      }));
      this.selected = null;
      this.faultySlotHighlight = -1;
      this.renderWorkspaceTiles();
      this.syncBridgeToScene(false);
      this.renderArchSlots();
      this.updateTestButtonState();
    }
    showHint() {
      if (this.phase !== "building") return;
      this.audio.play("click");
      const level = this.getCurrentLevel();
      this.clearTileHighlights();
      for (let i = 0; i < this.slots.length; i++) {
        if (!this.slots[i].statementId) {
          const placedBefore = new Set(
            this.slots.slice(0, i).map((s) => s.statementId).filter(Boolean)
          );
          const alreadyPlaced = new Set(
            this.slots.map((s) => s.statementId).filter(Boolean)
          );
          const candidate = level.steps.find(
            (st) => !alreadyPlaced.has(st.id) && st.prereqs.every((p) => placedBefore.has(p))
          );
          if (candidate) {
            const el = this.statementPool.querySelector(`[data-tile-id="${candidate.id}"]`);
            el?.classList.add("hint-glow");
            this.showBanner(`Hint (Slot ${i + 1}): ${candidate.hintText}`, "hint", 4200);
            return;
          }
        }
      }
      for (let i = 0; i < this.slots.length; i++) {
        const slot = this.slots[i];
        if (!slot.statementId) continue;
        const step = level.steps.find((s) => s.id === slot.statementId);
        if (!step) continue;
        if (slot.reasonId !== step.correctReasonId) {
          const el = this.reasonPool.querySelector(`[data-tile-id="${step.correctReasonId}"]`);
          el?.classList.add("hint-glow");
          this.showBanner(`Hint (Slot ${i + 1} Reason): ${step.hintText}`, "hint", 4400);
          return;
        }
      }
      this.showBanner("Your proof looks solid \u2014 press Test Bridge to send the caravan!", "success", 3e3);
    }
    triggerTestBridge() {
      if (this.phase !== "building") return;
      if (!this.areAllSlotsFilled()) return;
      this.phase = "testing";
      this.selected = null;
      this.faultySlotHighlight = -1;
      this.btnTestBridge.disabled = true;
      this.btnTestBridge.classList.remove("ready-pulse");
      this.renderArchSlots();
      const level = this.getCurrentLevel();
      let faultySlotIndex = -1;
      for (let i = 0; i < this.slots.length; i++) {
        const slot = this.slots[i];
        const step = level.steps.find((s) => s.id === slot.statementId);
        if (!step || slot.reasonId !== step.correctReasonId) {
          faultySlotIndex = i;
          break;
        }
      }
      this.audio.play("roll");
      this.showBanner("Caravan crossing \u2014 testing the strength of your proof...", "info", 2500);
      this.cb.onStartCaravanTest(faultySlotIndex, {
        onSuccess: () => {
          this.handleCaravanSuccess();
        },
        onCrumble: (badSlot) => {
          this.phase = "crumbling";
          this.faultySlotHighlight = badSlot;
          this.audio.play("crumble");
          const step = level.steps.find((s) => s.id === this.slots[badSlot]?.statementId);
          this.showBanner(
            `Arch crumbled at Step ${badSlot + 1}! "${step?.statement ?? "This step"}" needs a different Reason keystone.`,
            "warn",
            3800
          );
          this.renderArchSlots();
        },
        onResetComplete: () => {
          this.audio.play("clatter");
          if (this.faultySlotHighlight >= 0 && this.slots[this.faultySlotHighlight]) {
            this.slots[this.faultySlotHighlight].reasonId = null;
          }
          this.faultySlotHighlight = -1;
          this.phase = "building";
          this.renderWorkspaceTiles();
          this.syncBridgeToScene(false);
          this.renderArchSlots();
          this.updateTestButtonState();
        }
      });
    }
    handleCaravanSuccess() {
      this.audio.play("fanfare");
      const newlyCompleted = !this.completedLevels.has(this.levelIndex);
      this.completedLevels.add(this.levelIndex);
      if (newlyCompleted) {
        this.score += 250 + this.levelIndex * 50;
      } else {
        this.score += 50;
      }
      this.hudScoreVal.textContent = String(this.score);
      this.renderLevelPills();
      this.syncBridgeToScene(true);
      const allDone = this.completedLevels.size >= LEVELS.length;
      this.phase = allDone && this.levelIndex === LEVELS.length - 1 ? "victory" : "level_complete";
      this.cb.onProgressChanged(Array.from(this.completedLevels), this.score, this.levelIndex);
      this.showBanner("Proof Verified! The caravan crossed safely!", "success", 2800);
      this.resultCompleted.textContent = `${this.completedLevels.size} / ${LEVELS.length}`;
      this.resultScore.textContent = String(this.score);
      if (this.phase === "victory") {
        this.resultTitle.textContent = "Master of Reason!";
        this.resultSubtitle.textContent = "Every stone arch stands firm across the chasm. You have mastered all four geometric proofs!";
        this.btnNextLevel.textContent = "Play Again from Bridge I";
      } else {
        const nextIdx = (this.levelIndex + 1) % LEVELS.length;
        this.resultTitle.textContent = `Bridge ${this.getCurrentLevel().roman} Proven!`;
        this.resultSubtitle.textContent = `Your deductive proof held the caravan's weight. Ready for ${LEVELS[nextIdx].title}?`;
        this.btnNextLevel.textContent = "Next Proof Bridge";
      }
      this.resultModal.classList.remove("hidden");
    }
    bindEvents() {
      this.btnStartGame.addEventListener("click", () => {
        if (this.btnStartGame.disabled) return;
        this.startGame();
      });
      this.btnHint.addEventListener("click", () => this.showHint());
      this.btnReset.addEventListener("click", () => this.resetCurrentLevel());
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnToggleDiagram.addEventListener("click", () => {
        this.diagramTablet.classList.toggle("collapsed");
        this.btnToggleDiagram.textContent = this.diagramTablet.classList.contains("collapsed") ? "Show" : "Hide";
      });
      this.btnTestBridge.addEventListener("click", () => this.triggerTestBridge());
      this.btnNextLevel.addEventListener("click", () => {
        this.audio.play("click");
        const nextIndex = this.phase === "victory" ? 0 : (this.levelIndex + 1) % LEVELS.length;
        this.loadLevel(nextIndex);
      });
      this.btnReplayLevel.addEventListener("click", () => {
        this.audio.play("click");
        this.loadLevel(this.levelIndex);
      });
      window.addEventListener("pointermove", (e) => this.handlePointerMove(e));
      window.addEventListener("pointerup", (e) => this.handlePointerUp(e));
      window.addEventListener("pointercancel", (e) => this.handlePointerUp(e));
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
    }
    renderLevelPills() {
      this.levelPillsEl.innerHTML = "";
      for (const lvl of LEVELS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "level-pill";
        if (lvl.index === this.levelIndex) btn.classList.add("active");
        if (this.completedLevels.has(lvl.index)) btn.classList.add("completed");
        btn.textContent = lvl.roman;
        btn.title = lvl.title;
        btn.addEventListener("click", () => {
          if (this.phase === "testing" || this.phase === "crumbling") return;
          this.audio.play("click");
          this.loadLevel(lvl.index);
        });
        this.levelPillsEl.appendChild(btn);
      }
    }
    renderWorkspaceTiles() {
      const level = this.getCurrentLevel();
      const placedStatements = new Set(this.slots.map((s) => s.statementId).filter(Boolean));
      const placedReasons = new Set(this.slots.map((s) => s.reasonId).filter(Boolean));
      const shuffledSteps = [...level.steps].sort((a, b) => {
        const ha = this.simpleHash(a.id + level.index);
        const hb = this.simpleHash(b.id + level.index);
        return ha - hb;
      });
      this.statementPool.innerHTML = "";
      for (const step of shuffledSteps) {
        const btn = document.createElement("div");
        btn.className = "proof-tile statement-tile";
        if (placedStatements.has(step.id)) btn.classList.add("used");
        if (this.selected?.kind === "statement" && this.selected.id === step.id) {
          btn.classList.add("selected");
        }
        btn.dataset.tileKind = "statement";
        btn.dataset.tileId = step.id;
        btn.textContent = step.statement;
        btn.addEventListener(
          "pointerdown",
          (e) => this.startTilePointer(e, "statement", step.id, step.statement)
        );
        this.statementPool.appendChild(btn);
      }
      const shuffledReasons = [...level.reasons].sort((a, b) => {
        const ha = this.simpleHash(a.id + "r" + level.index);
        const hb = this.simpleHash(b.id + "r" + level.index);
        return ha - hb;
      });
      this.reasonPool.innerHTML = "";
      for (const r of shuffledReasons) {
        const btn = document.createElement("div");
        btn.className = "proof-tile reason-tile";
        if (placedReasons.has(r.id)) btn.classList.add("used");
        if (this.selected?.kind === "reason" && this.selected.id === r.id) {
          btn.classList.add("selected");
        }
        btn.dataset.tileKind = "reason";
        btn.dataset.tileId = r.id;
        btn.textContent = r.label;
        btn.addEventListener(
          "pointerdown",
          (e) => this.startTilePointer(e, "reason", r.id, r.label)
        );
        this.reasonPool.appendChild(btn);
      }
    }
    renderArchSlots() {
      this.archSlotsLayer.innerHTML = "";
      if (!this.layout || this.phase === "title") return;
      const level = this.getCurrentLevel();
      for (let i = 0; i < this.layout.slots.length; i++) {
        const pt = this.layout.slots[i];
        const st = this.slots[i];
        if (!st) continue;
        const card = document.createElement("div");
        card.className = "arch-slot-card";
        card.style.left = `${pt.x}px`;
        card.style.top = `${pt.y}px`;
        card.style.width = `${pt.width}px`;
        card.dataset.slotIndex = String(i);
        const badge = document.createElement("div");
        badge.className = "slot-badge";
        badge.textContent = String(i + 1);
        card.appendChild(badge);
        const stmtBox = document.createElement("div");
        stmtBox.className = "slot-box statement-slot";
        stmtBox.dataset.dropKind = "statement";
        stmtBox.dataset.slotIndex = String(i);
        const placedStep = st.statementId ? level.steps.find((s) => s.id === st.statementId) : null;
        if (placedStep) {
          stmtBox.classList.add("filled");
          stmtBox.textContent = placedStep.statement;
          if (this.phase === "level_complete" || this.phase === "victory") {
            stmtBox.classList.add("locked-valid");
          }
        } else {
          stmtBox.textContent = "Statement";
          if (this.selected?.kind === "statement") {
            stmtBox.classList.add("drop-ready");
          }
        }
        if (this.faultySlotHighlight === i) {
          stmtBox.classList.add("faulty");
        }
        stmtBox.addEventListener("click", () => this.handleSlotClick(i, "statement"));
        card.appendChild(stmtBox);
        const reasonBox = document.createElement("div");
        reasonBox.className = "slot-box reason-slot";
        reasonBox.dataset.dropKind = "reason";
        reasonBox.dataset.slotIndex = String(i);
        const placedReason = st.reasonId ? level.reasons.find((r) => r.id === st.reasonId) : null;
        if (placedReason) {
          reasonBox.classList.add("filled");
          reasonBox.textContent = placedReason.label;
          if (this.phase === "level_complete" || this.phase === "victory") {
            reasonBox.classList.add("locked-valid");
          }
        } else {
          reasonBox.textContent = "Reason Keystone";
          if (this.selected?.kind === "reason") {
            reasonBox.classList.add("drop-ready");
          }
        }
        if (this.faultySlotHighlight === i) {
          reasonBox.classList.add("faulty");
        }
        reasonBox.addEventListener("click", () => this.handleSlotClick(i, "reason"));
        card.appendChild(reasonBox);
        this.archSlotsLayer.appendChild(card);
      }
    }
    startTilePointer(e, kind, id, label) {
      if (this.phase !== "building") return;
      e.preventDefault();
      this.audio.unlockAndStartBgm();
      this.drag = {
        kind,
        id,
        label,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false
      };
    }
    handlePointerMove(e) {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;
      const dx = e.clientX - this.drag.startX;
      const dy = e.clientY - this.drag.startY;
      if (!this.drag.moved && Math.hypot(dx, dy) > 8) {
        this.drag.moved = true;
        this.dragGhost.textContent = this.drag.label;
        this.dragGhost.className = `proof-tile ${this.drag.kind === "statement" ? "statement-tile" : "reason-tile"}`;
        this.dragGhost.style.display = "inline-flex";
        this.selected = { kind: this.drag.kind, id: this.drag.id };
        this.renderArchSlots();
      }
      if (this.drag.moved) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
      }
    }
    handlePointerUp(e) {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;
      const drag = this.drag;
      this.drag = null;
      this.dragGhost.style.display = "none";
      if (!drag.moved) {
        this.audio.play("click");
        if (this.selected && this.selected.kind === drag.kind && this.selected.id === drag.id) {
          this.selected = null;
        } else {
          this.selected = { kind: drag.kind, id: drag.id };
        }
        this.renderWorkspaceTiles();
        this.renderArchSlots();
        return;
      }
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const slotBox = el?.closest(".slot-box");
      const slotCard = el?.closest(".arch-slot-card");
      if (slotBox) {
        const targetIndex = Number(slotBox.dataset.slotIndex);
        const dropKind = slotBox.dataset.dropKind;
        if (dropKind === drag.kind) {
          this.tryPlaceTile(targetIndex, drag.kind, drag.id);
          return;
        }
      }
      if (slotCard) {
        const targetIndex = Number(slotCard.dataset.slotIndex);
        this.tryPlaceTile(targetIndex, drag.kind, drag.id);
        return;
      }
      this.selected = null;
      this.renderWorkspaceTiles();
      this.renderArchSlots();
    }
    handleSlotClick(slotIndex, kind) {
      if (this.phase !== "building") return;
      const slot = this.slots[slotIndex];
      if (!slot) return;
      if (this.selected && this.selected.kind === kind) {
        this.tryPlaceTile(slotIndex, kind, this.selected.id);
        return;
      }
      if (kind === "statement" && slot.statementId) {
        this.removeStatementFromSlot(slotIndex);
      } else if (kind === "reason" && slot.reasonId) {
        slot.reasonId = null;
        this.audio.play("click");
        this.renderWorkspaceTiles();
        this.syncBridgeToScene(false);
        this.renderArchSlots();
        this.updateTestButtonState();
      }
    }
    tryPlaceTile(slotIndex, kind, tileId) {
      const level = this.getCurrentLevel();
      const slot = this.slots[slotIndex];
      if (!slot) return;
      if (kind === "statement") {
        const step = level.steps.find((s) => s.id === tileId);
        if (!step) return;
        const earlierStatements = new Set(
          this.slots.slice(0, slotIndex).map((s) => s.statementId).filter(Boolean)
        );
        const missingPrereqs = step.prereqs.filter((pid) => !earlierStatements.has(pid));
        if (missingPrereqs.length > 0) {
          this.audio.play("wobble");
          this.cb.onWobble(slotIndex);
          const missingStep = level.steps.find((s) => s.id === missingPrereqs[0]);
          this.showBanner(
            `Arch wobbled! Step ${slotIndex + 1} requires "${missingStep?.statement ?? "an earlier fact"}" first.`,
            "warn",
            3600
          );
          const card = this.archSlotsLayer.querySelector(
            `.arch-slot-card[data-slot-index="${slotIndex}"]`
          );
          card?.classList.remove("wobble");
          void card?.offsetWidth;
          card?.classList.add("wobble");
          this.highlightPrerequisite(missingPrereqs[0]);
          this.selected = null;
          this.renderWorkspaceTiles();
          this.renderArchSlots();
          return;
        }
        slot.statementId = tileId;
        this.selected = null;
        this.audio.play("snap");
        const hasPrereqs = step.prereqs.length > 0;
        if (hasPrereqs) {
          this.audio.play("chime", { volume: 0.65 });
        }
        this.cb.onSnapFx(slotIndex, hasPrereqs);
        this.renderWorkspaceTiles();
        this.syncBridgeToScene(false);
        this.renderArchSlots();
        this.updateTestButtonState();
      } else {
        slot.reasonId = tileId;
        this.selected = null;
        this.audio.play("snap");
        this.cb.onSnapFx(slotIndex, false);
        this.renderWorkspaceTiles();
        this.syncBridgeToScene(false);
        this.renderArchSlots();
        this.updateTestButtonState();
      }
    }
    removeStatementFromSlot(slotIndex) {
      const removedId = this.slots[slotIndex].statementId;
      if (!removedId) return;
      const level = this.getCurrentLevel();
      this.slots[slotIndex].statementId = null;
      let changed = true;
      let cascaded = false;
      while (changed) {
        changed = false;
        for (let i = 0; i < this.slots.length; i++) {
          const sid = this.slots[i].statementId;
          if (!sid) continue;
          const step = level.steps.find((s) => s.id === sid);
          if (!step) continue;
          const earlier = new Set(
            this.slots.slice(0, i).map((s) => s.statementId).filter(Boolean)
          );
          if (!step.prereqs.every((p) => earlier.has(p))) {
            this.slots[i].statementId = null;
            changed = true;
            cascaded = true;
          }
        }
      }
      this.audio.play(cascaded ? "clatter" : "click");
      if (cascaded) {
        this.showBanner("Dependent blocks were returned to workspace.", "info", 2200);
      }
      this.renderWorkspaceTiles();
      this.syncBridgeToScene(false);
      this.renderArchSlots();
      this.updateTestButtonState();
    }
    highlightPrerequisite(prereqId) {
      const tile = this.statementPool.querySelector(`[data-tile-id="${prereqId}"]`);
      if (tile && !tile.classList.contains("used")) {
        tile.classList.remove("prereq-highlight");
        void tile.offsetWidth;
        tile.classList.add("prereq-highlight");
      }
    }
    clearTileHighlights() {
      document.querySelectorAll(".proof-tile.hint-glow, .proof-tile.prereq-highlight").forEach((el) => el.classList.remove("hint-glow", "prereq-highlight"));
    }
    computeDeductionLinks() {
      const level = this.getCurrentLevel();
      const slotByStatement = /* @__PURE__ */ new Map();
      for (let i = 0; i < this.slots.length; i++) {
        const sid = this.slots[i].statementId;
        if (sid) slotByStatement.set(sid, i);
      }
      const links = [];
      for (let i = 0; i < this.slots.length; i++) {
        const sid = this.slots[i].statementId;
        if (!sid) continue;
        const step = level.steps.find((s) => s.id === sid);
        if (!step) continue;
        for (const pid of step.prereqs) {
          const fromIdx = slotByStatement.get(pid);
          if (fromIdx !== void 0 && fromIdx < i) {
            links.push({ fromSlot: fromIdx, toSlot: i });
          }
        }
      }
      return links;
    }
    syncBridgeToScene(goldenAll) {
      const links = this.computeDeductionLinks();
      this.cb.onSyncBridge(this.slots.length, this.slots, links, goldenAll);
    }
    areAllSlotsFilled() {
      return this.slots.length > 0 && this.slots.every((s) => s.statementId && s.reasonId);
    }
    updateTestButtonState() {
      const ready = this.phase === "building" && this.areAllSlotsFilled();
      this.btnTestBridge.disabled = !ready;
      if (ready) {
        this.btnTestBridge.classList.add("ready-pulse");
        this.trayActionHint.textContent = "Bridge assembled! Send the caravan.";
      } else {
        this.btnTestBridge.classList.remove("ready-pulse");
        const filledStmts = this.slots.filter((s) => s.statementId).length;
        const filledReasons = this.slots.filter((s) => s.reasonId).length;
        this.trayActionHint.textContent = `${filledStmts}/${this.slots.length} Statements \xB7 ${filledReasons}/${this.slots.length} Reasons`;
      }
    }
    showBanner(text, type, durationMs) {
      if (this.bannerTimeout !== null) {
        window.clearTimeout(this.bannerTimeout);
      }
      this.statusBanner.textContent = text;
      this.statusBanner.className = "visible";
      if (type !== "info") {
        this.statusBanner.classList.add(type);
      }
      this.bannerTimeout = window.setTimeout(() => {
        this.hideBanner();
      }, durationMs);
    }
    hideBanner() {
      this.statusBanner.classList.remove("visible");
    }
    simpleHash(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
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

  // src/audio.ts
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "arch_of_reason_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/bgm_classical.mp3",
          snap: "assets/audio/snap.wav",
          chime: "assets/audio/chime.wav",
          wobble: "assets/audio/wobble.wav",
          roll: "assets/audio/roll.wav",
          crumble: "assets/audio/crumble.wav",
          clatter: "assets/audio/clatter.wav",
          fanfare: "assets/audio/fanfare.wav",
          click: "assets/audio/click.wav"
        });
      } catch {
      }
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
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/main.ts
  var SAVE_KEY = "arch_of_reason_progress_v1";
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const bus = new eventemitter3_default();
    const audio = new GameAudio();
    void audio.preload();
    const bridgeScene = new BridgeScene(bus);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#233342",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [bridgeScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
    });
    const overlay = new OverlayController(bus, audio, {
      onSyncBridge: (slotCount, slots, links, goldenAll) => {
        bridgeScene.setProofState(slotCount, slots, links, goldenAll);
      },
      onSnapFx: (slotIndex, hasLinks) => {
        bridgeScene.triggerSnapFx(slotIndex, hasLinks);
      },
      onWobble: (slotIndex) => {
        bridgeScene.triggerWobble(slotIndex);
      },
      onStartCaravanTest: (faultySlotIndex, handlers) => {
        bridgeScene.runCaravanTest(faultySlotIndex, handlers);
      },
      onProgressChanged: (completedLevels, score, currentLevel) => {
        void saveState(SAVE_KEY, {
          completedLevels,
          score,
          currentLevel
        });
      }
    });
    const saved = await loadState(SAVE_KEY, {
      completedLevels: [],
      score: 0,
      currentLevel: 0
    });
    if (saved && Array.isArray(saved.completedLevels)) {
      overlay.hydrateProgress(saved.completedLevels, saved.score ?? 0, saved.currentLevel ?? 0);
    }
    window.addEventListener("keydown", (e) => {
      if (overlay.phase === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          overlay.startGame();
        }
        return;
      }
      if (e.key === "h" || e.key === "H") {
        overlay.showHint();
      } else if (e.key === "r" || e.key === "R") {
        overlay.resetCurrentLevel();
      } else if (e.key === "m" || e.key === "M") {
        audio.toggleMute();
        const muteBtn = document.getElementById("btn-mute");
        if (muteBtn) muteBtn.textContent = audio.isMuted() ? "Sound: Off" : "Sound: On";
      } else if (e.key === "Enter") {
        if (overlay.phase === "building") {
          overlay.triggerTestBridge();
        }
      }
    });
    const getPublicState = () => {
      const screen = overlay.phase === "title" ? "title" : overlay.phase === "victory" ? "gameover" : "playing";
      const caravanPos = bridgeScene.getCaravanWorldPosition();
      return {
        screen,
        phase: overlay.phase,
        score: overlay.score,
        lives: 3,
        levelIndex: overlay.levelIndex,
        levelTitle: overlay.getCurrentLevel().title,
        completedLevels: Array.from(overlay.completedLevels),
        placedStatements: overlay.slots.filter((s) => Boolean(s.statementId)).length,
        placedReasons: overlay.slots.filter((s) => Boolean(s.reasonId)).length,
        totalSlots: overlay.slots.length,
        player: {
          x: caravanPos.x,
          y: caravanPos.y,
          status: caravanPos.mode
        }
      };
    };
    window.game = {
      get state() {
        return getPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          bridgeScene.stepSim(dt);
        }
      },
      pause() {
        phaserGame.scene.pause("BridgeScene");
      },
      resume() {
        phaserGame.scene.resume("BridgeScene");
      },
      startGame() {
        overlay.startGame();
      },
      loadLevel(index) {
        overlay.loadLevel(index);
      },
      autoSolve() {
        overlay.autoSolve();
      },
      testBridge() {
        overlay.triggerTestBridge();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVlWc212ci9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9CcmlkZ2VTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy91aS9PdmVybGF5Q29udHJvbGxlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBCcmlkZ2VTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0JyaWRnZVNjZW5lJztcbmltcG9ydCB7IE92ZXJsYXlDb250cm9sbGVyIH0gZnJvbSAnLi91aS9PdmVybGF5Q29udHJvbGxlcic7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgR2FtZVB1YmxpY1N0YXRlLCBTYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYXJjaF9vZl9yZWFzb25fcHJvZ3Jlc3NfdjEnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIFNwZWN0cmFsIGZvbnRzIGFyZSByZWFkeSBiZWZvcmUgbGF5b3V0L3JlbmRlcmluZ1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGNsZWFubHkgaWYgZm9udHMgQVBJIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBicmlkZ2VTY2VuZSA9IG5ldyBCcmlkZ2VTY2VuZShidXMpO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzIzMzM0MicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJ1xuICAgIH0sXG4gICAgc2NlbmU6IFticmlkZ2VTY2VuZV1cbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2ZW50KSA9PiB7XG4gICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgY29uc3Qgb3ZlcmxheSA9IG5ldyBPdmVybGF5Q29udHJvbGxlcihidXMsIGF1ZGlvLCB7XG4gICAgb25TeW5jQnJpZGdlOiAoc2xvdENvdW50LCBzbG90cywgbGlua3MsIGdvbGRlbkFsbCkgPT4ge1xuICAgICAgYnJpZGdlU2NlbmUuc2V0UHJvb2ZTdGF0ZShzbG90Q291bnQsIHNsb3RzLCBsaW5rcywgZ29sZGVuQWxsKTtcbiAgICB9LFxuICAgIG9uU25hcEZ4OiAoc2xvdEluZGV4LCBoYXNMaW5rcykgPT4ge1xuICAgICAgYnJpZGdlU2NlbmUudHJpZ2dlclNuYXBGeChzbG90SW5kZXgsIGhhc0xpbmtzKTtcbiAgICB9LFxuICAgIG9uV29iYmxlOiAoc2xvdEluZGV4KSA9PiB7XG4gICAgICBicmlkZ2VTY2VuZS50cmlnZ2VyV29iYmxlKHNsb3RJbmRleCk7XG4gICAgfSxcbiAgICBvblN0YXJ0Q2FyYXZhblRlc3Q6IChmYXVsdHlTbG90SW5kZXgsIGhhbmRsZXJzKSA9PiB7XG4gICAgICBicmlkZ2VTY2VuZS5ydW5DYXJhdmFuVGVzdChmYXVsdHlTbG90SW5kZXgsIGhhbmRsZXJzKTtcbiAgICB9LFxuICAgIG9uUHJvZ3Jlc3NDaGFuZ2VkOiAoY29tcGxldGVkTGV2ZWxzLCBzY29yZSwgY3VycmVudExldmVsKSA9PiB7XG4gICAgICB2b2lkIHNhdmVTdGF0ZTxTYXZlUHJvZ3Jlc3M+KFNBVkVfS0VZLCB7XG4gICAgICAgIGNvbXBsZXRlZExldmVscyxcbiAgICAgICAgc2NvcmUsXG4gICAgICAgIGN1cnJlbnRMZXZlbFxuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzXG4gIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVQcm9ncmVzcz4oU0FWRV9LRVksIHtcbiAgICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICAgIHNjb3JlOiAwLFxuICAgIGN1cnJlbnRMZXZlbDogMFxuICB9KTtcbiAgaWYgKHNhdmVkICYmIEFycmF5LmlzQXJyYXkoc2F2ZWQuY29tcGxldGVkTGV2ZWxzKSkge1xuICAgIG92ZXJsYXkuaHlkcmF0ZVByb2dyZXNzKHNhdmVkLmNvbXBsZXRlZExldmVscywgc2F2ZWQuc2NvcmUgPz8gMCwgc2F2ZWQuY3VycmVudExldmVsID8/IDApO1xuICB9XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAob3ZlcmxheS5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBvdmVybGF5LnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChlLmtleSA9PT0gJ2gnIHx8IGUua2V5ID09PSAnSCcpIHtcbiAgICAgIG92ZXJsYXkuc2hvd0hpbnQoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgb3ZlcmxheS5yZXNldEN1cnJlbnRMZXZlbCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBjb25zdCBtdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk7XG4gICAgICBpZiAobXV0ZUJ0bikgbXV0ZUJ0bi50ZXh0Q29udGVudCA9IGF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGlmIChvdmVybGF5LnBoYXNlID09PSAnYnVpbGRpbmcnKSB7XG4gICAgICAgIG92ZXJsYXkudHJpZ2dlclRlc3RCcmlkZ2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgZ2V0UHVibGljU3RhdGUgPSAoKTogR2FtZVB1YmxpY1N0YXRlID0+IHtcbiAgICBjb25zdCBzY3JlZW4gPVxuICAgICAgb3ZlcmxheS5waGFzZSA9PT0gJ3RpdGxlJ1xuICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgOiBvdmVybGF5LnBoYXNlID09PSAndmljdG9yeSdcbiAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICA6ICdwbGF5aW5nJztcbiAgICBjb25zdCBjYXJhdmFuUG9zID0gYnJpZGdlU2NlbmUuZ2V0Q2FyYXZhbldvcmxkUG9zaXRpb24oKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuLFxuICAgICAgcGhhc2U6IG92ZXJsYXkucGhhc2UsXG4gICAgICBzY29yZTogb3ZlcmxheS5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGV2ZWxJbmRleDogb3ZlcmxheS5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxUaXRsZTogb3ZlcmxheS5nZXRDdXJyZW50TGV2ZWwoKS50aXRsZSxcbiAgICAgIGNvbXBsZXRlZExldmVsczogQXJyYXkuZnJvbShvdmVybGF5LmNvbXBsZXRlZExldmVscyksXG4gICAgICBwbGFjZWRTdGF0ZW1lbnRzOiBvdmVybGF5LnNsb3RzLmZpbHRlcigocykgPT4gQm9vbGVhbihzLnN0YXRlbWVudElkKSkubGVuZ3RoLFxuICAgICAgcGxhY2VkUmVhc29uczogb3ZlcmxheS5zbG90cy5maWx0ZXIoKHMpID0+IEJvb2xlYW4ocy5yZWFzb25JZCkpLmxlbmd0aCxcbiAgICAgIHRvdGFsU2xvdHM6IG92ZXJsYXkuc2xvdHMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IGNhcmF2YW5Qb3MueCxcbiAgICAgICAgeTogY2FyYXZhblBvcy55LFxuICAgICAgICBzdGF0dXM6IGNhcmF2YW5Qb3MubW9kZVxuICAgICAgfVxuICAgIH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCk6IEdhbWVQdWJsaWNTdGF0ZSB7XG4gICAgICByZXR1cm4gZ2V0UHVibGljU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGJyaWRnZVNjZW5lLnN0ZXBTaW0oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnBhdXNlKCdCcmlkZ2VTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUoJ0JyaWRnZVNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICBvdmVybGF5LnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgbG9hZExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIG92ZXJsYXkubG9hZExldmVsKGluZGV4KTtcbiAgICB9LFxuICAgIGF1dG9Tb2x2ZSgpOiB2b2lkIHtcbiAgICAgIG92ZXJsYXkuYXV0b1NvbHZlKCk7XG4gICAgfSxcbiAgICB0ZXN0QnJpZGdlKCk6IHZvaWQge1xuICAgICAgb3ZlcmxheS50cmlnZ2VyVGVzdEJyaWRnZSgpO1xuICAgIH1cbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUgeyBBcmNoU2xvdFBvaW50LCBCcmlkZ2VMYXlvdXQsIFNsb3RTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBEZWR1Y3Rpb25MaW5rIHtcbiAgZnJvbVNsb3Q6IG51bWJlcjtcbiAgdG9TbG90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEZWJyaXNDaHVuayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgdkFuZ2xlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEdXN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ2FyYXZhblN0YXRlIHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBtb2RlOiAnaWRsZScgfCAnY3Jvc3NpbmcnIHwgJ2ZhbGxpbmcnIHwgJ2Fycml2ZWQnO1xuICB0OiBudW1iZXI7IC8vIDAuLjEgYWNyb3NzIGJyaWRnZVxuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgdkFuZ2xlOiBudW1iZXI7XG4gIGZhdWx0eVNsb3RJbmRleDogbnVtYmVyO1xuICBjcnVtYmxlZDogYm9vbGVhbjtcbiAgZmFsbFRpbWVyOiBudW1iZXI7XG4gIG9uU3VjY2Vzcz86ICgpID0+IHZvaWQ7XG4gIG9uQ3J1bWJsZT86IChmYXVsdHlTbG90OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUmVzZXRDb21wbGV0ZT86ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBCcmlkZ2VTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSBidXM6IEV2ZW50RW1pdHRlcjtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVmdENvbHVtbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByaWdodENvbHVtbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhcmNoaXRlY3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FyYXZhblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIG1pc3RHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBicmlkZ2VHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsaW5rR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHNsb3RDb3VudCA9IDM7XG4gIHByaXZhdGUgc2xvdHNTdGF0ZTogU2xvdFN0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBsaW5rczogRGVkdWN0aW9uTGlua1tdID0gW107XG4gIHByaXZhdGUgY3J1bWJsZWRTbG90SW5kZXggPSAtMTtcbiAgcHJpdmF0ZSBnb2xkZW5HbG93QWxsID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBsYXlvdXQ6IEJyaWRnZUxheW91dCA9IHtcbiAgICB3aWR0aDogMTI4MCxcbiAgICBoZWlnaHQ6IDcyMCxcbiAgICBsZWZ0Q2xpZmZYOiAyMjAsXG4gICAgcmlnaHRDbGlmZlg6IDEwNjAsXG4gICAgZGVja1k6IDM2MCxcbiAgICBzbG90czogW11cbiAgfTtcblxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHdvYmJsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSB3b2JibGVJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIGFyY2hpdGVjdFJlYWN0VGltZXIgPSAwO1xuICBwcml2YXRlIGFyY2hpdGVjdFJlYWN0VHlwZTogJ25vbmUnIHwgJ2NoZWVyJyB8ICdzaG9jaycgPSAnbm9uZSc7XG5cbiAgcHJpdmF0ZSBkZWJyaXM6IERlYnJpc0NodW5rW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IER1c3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgbWlzdFB1ZmZzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IGFscGhhOiBudW1iZXIgfT4gPSBbXTtcblxuICBwcml2YXRlIGNhcmF2YW46IENhcmF2YW5TdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIG1vZGU6ICdpZGxlJyxcbiAgICB0OiAwLFxuICAgIHg6IDAsXG4gICAgeTogMCxcbiAgICB2eDogMCxcbiAgICB2eTogMCxcbiAgICBhbmdsZTogMCxcbiAgICB2QW5nbGU6IDAsXG4gICAgZmF1bHR5U2xvdEluZGV4OiAtMSxcbiAgICBjcnVtYmxlZDogZmFsc2UsXG4gICAgZmFsbFRpbWVyOiAwXG4gIH07XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIHJlYWR5RW1pdHRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGJ1czogRXZlbnRFbWl0dGVyKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCcmlkZ2VTY2VuZScgfSk7XG4gICAgdGhpcy5idXMgPSBidXM7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NoYXNtX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jaGFzbV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FyY2hpdGVjdCcsICdhc3NldHMvc3ByaXRlcy9hcmNoaXRlY3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJhdmFuJywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmF2YW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb2x1bW4nLCAnYXNzZXRzL3Nwcml0ZXMvY29sdW1uLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMud29iYmxlVGltZXIgPSAwO1xuICAgIHRoaXMud29iYmxlSW50ZW5zaXR5ID0gMDtcbiAgICB0aGlzLmNydW1ibGVkU2xvdEluZGV4ID0gLTE7XG4gICAgdGhpcy5nb2xkZW5HbG93QWxsID0gZmFsc2U7XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NoYXNtX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSBjYW55b24gbWlzdFxuICAgIHRoaXMubWlzdFB1ZmZzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICB0aGlzLm1pc3RQdWZmcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICByOiA0NSArIE1hdGgucmFuZG9tKCkgKiA5NSxcbiAgICAgICAgc3BlZWQ6IDAuMDA4ICsgTWF0aC5yYW5kb20oKSAqIDAuMDE0LFxuICAgICAgICBhbHBoYTogMC4wNyArIE1hdGgucmFuZG9tKCkgKiAwLjA4XG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5taXN0R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuXG4gICAgLy8gQ2xhc3NpY2FsIGNvbHVtbnMgZnJhbWluZyB0aGUgYnJpZGdlIGFwcHJvYWNoZXNcbiAgICB0aGlzLmxlZnRDb2x1bW4gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY29sdW1uJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5yaWdodENvbHVtbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb2x1bW4nKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIFN0b25lIGFyY2ggYnJpZGdlIG1hc29ucnlcbiAgICB0aGlzLmJyaWRnZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIEdvbGRlbiBkZWR1Y3Rpb24gbGlua3NcbiAgICB0aGlzLmxpbmtHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBNYXN0ZXItYnVpbGRlciBhcmNoaXRlY3Qgb24gbGVmdCBhYnV0bWVudFxuICAgIHRoaXMuYXJjaGl0ZWN0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FyY2hpdGVjdCcpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gQ2xhc3NpY2FsIGNhcmF2YW4gY2FydFxuICAgIHRoaXMuY2FyYXZhblNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYXJhdmFuJykuc2V0T3JpZ2luKDAuNSwgMC45Mikuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBQYXJ0aWNsZXMgJiBjcnVtYmxpbmcgbWFyYmxlIGNodW5rc1xuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG5cbiAgICB0aGlzLnJlY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMucmVjb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAoIXRoaXMucmVhZHlFbWl0dGVkKSB7XG4gICAgICB0aGlzLnJlYWR5RW1pdHRlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzY2VuZTpyZWFkeScpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQcm9vZlN0YXRlKFxuICAgIHNsb3RDb3VudDogbnVtYmVyLFxuICAgIHNsb3RzOiBTbG90U3RhdGVbXSxcbiAgICBsaW5rczogRGVkdWN0aW9uTGlua1tdLFxuICAgIGdvbGRlbkdsb3dBbGwgPSBmYWxzZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudENoYW5nZWQgPSB0aGlzLnNsb3RDb3VudCAhPT0gc2xvdENvdW50O1xuICAgIHRoaXMuc2xvdENvdW50ID0gc2xvdENvdW50O1xuICAgIHRoaXMuc2xvdHNTdGF0ZSA9IHNsb3RzLm1hcCgocykgPT4gKHsgLi4ucyB9KSk7XG4gICAgdGhpcy5saW5rcyA9IGxpbmtzLm1hcCgobCkgPT4gKHsgLi4ubCB9KSk7XG4gICAgdGhpcy5nb2xkZW5HbG93QWxsID0gZ29sZGVuR2xvd0FsbDtcbiAgICB0aGlzLmNydW1ibGVkU2xvdEluZGV4ID0gLTE7XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcblxuICAgIGlmIChjb3VudENoYW5nZWQgfHwgdGhpcy5sYXlvdXQuc2xvdHMubGVuZ3RoICE9PSBzbG90Q291bnQpIHtcbiAgICAgIHRoaXMucmVjb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB9XG4gICAgdGhpcy5yZXNldENhcmF2YW5Ub1N0YXJ0KCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNuYXBGeChzbG90SW5kZXg6IG51bWJlciwgaGFzTGlua3M6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5sYXlvdXQuc2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoIXNsb3QpIHJldHVybjtcblxuICAgIHRoaXMuYXJjaGl0ZWN0UmVhY3RUeXBlID0gJ2NoZWVyJztcbiAgICB0aGlzLmFyY2hpdGVjdFJlYWN0VGltZXIgPSAwLjU1O1xuXG4gICAgY29uc3QgY291bnQgPSBoYXNMaW5rcyA/IDE2IDogMTA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDk1O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHNsb3QueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNsb3Qud2lkdGggKiAwLjUsXG4gICAgICAgIHk6IHNsb3QuYXJjaFkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNixcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMzUsXG4gICAgICAgIHJhZGl1czogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgY29sb3I6IGhhc0xpbmtzID8gMHhmN2QyNjMgOiAweGYyZThjZixcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJXb2JibGUoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndvYmJsZVRpbWVyID0gMC41NTtcbiAgICB0aGlzLndvYmJsZUludGVuc2l0eSA9IDk7XG4gICAgdGhpcy5hcmNoaXRlY3RSZWFjdFR5cGUgPSAnc2hvY2snO1xuICAgIHRoaXMuYXJjaGl0ZWN0UmVhY3RUaW1lciA9IDAuNjU7XG5cbiAgICBjb25zdCBzbG90ID0gdGhpcy5sYXlvdXQuc2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoc2xvdCkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHNsb3QueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNsb3Qud2lkdGggKiAwLjcsXG4gICAgICAgICAgeTogc2xvdC5hcmNoWSArIDEyLFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MCxcbiAgICAgICAgICB2eTogMjAgKyBNYXRoLnJhbmRvbSgpICogODAsXG4gICAgICAgICAgcmFkaXVzOiAzICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgICAgY29sb3I6IDB4ZDZjYWIyLFxuICAgICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjYgKyBNYXRoLnJhbmRvbSgpICogMC4zXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBydW5DYXJhdmFuVGVzdChcbiAgICBmYXVsdHlTbG90SW5kZXg6IG51bWJlcixcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIG9uU3VjY2VzczogKCkgPT4gdm9pZDtcbiAgICAgIG9uQ3J1bWJsZTogKGZhdWx0eVNsb3Q6IG51bWJlcikgPT4gdm9pZDtcbiAgICAgIG9uUmVzZXRDb21wbGV0ZTogKCkgPT4gdm9pZDtcbiAgICB9XG4gICk6IHZvaWQge1xuICAgIHRoaXMuY3J1bWJsZWRTbG90SW5kZXggPSAtMTtcbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIHRoaXMuZ29sZGVuR2xvd0FsbCA9IGZhbHNlO1xuICAgIGNvbnN0IHN0YXJ0WCA9IE1hdGgubWF4KDU4LCB0aGlzLmxheW91dC5sZWZ0Q2xpZmZYIC0gMTE4KTtcbiAgICB0aGlzLmNhcmF2YW4gPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBtb2RlOiAnY3Jvc3NpbmcnLFxuICAgICAgdDogMCxcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IHRoaXMuZ2V0QXJjaERlY2tZQXRYKHN0YXJ0WCksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYW5nbGU6IDAsXG4gICAgICB2QW5nbGU6IDAsXG4gICAgICBmYXVsdHlTbG90SW5kZXgsXG4gICAgICBjcnVtYmxlZDogZmFsc2UsXG4gICAgICBmYWxsVGltZXI6IDAsXG4gICAgICBvblN1Y2Nlc3M6IGNhbGxiYWNrcy5vblN1Y2Nlc3MsXG4gICAgICBvbkNydW1ibGU6IGNhbGxiYWNrcy5vbkNydW1ibGUsXG4gICAgICBvblJlc2V0Q29tcGxldGU6IGNhbGxiYWNrcy5vblJlc2V0Q29tcGxldGVcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlc2V0Q2FyYXZhblRvU3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5jYXJhdmFuLmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuY2FyYXZhbi5tb2RlID0gJ2lkbGUnO1xuICAgIHRoaXMuY2FyYXZhbi50ID0gMDtcbiAgICB0aGlzLmNhcmF2YW4uYW5nbGUgPSAwO1xuICAgIHRoaXMuY2FyYXZhbi5jcnVtYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuY3J1bWJsZWRTbG90SW5kZXggPSAtMTtcbiAgICBjb25zdCBzdGFydFggPSBNYXRoLm1heCg1OCwgdGhpcy5sYXlvdXQubGVmdENsaWZmWCAtIDExOCk7XG4gICAgdGhpcy5jYXJhdmFuLnggPSBzdGFydFg7XG4gICAgdGhpcy5jYXJhdmFuLnkgPSB0aGlzLmxheW91dC5kZWNrWSArIDY7XG4gICAgaWYgKHRoaXMuY2FyYXZhblNwcml0ZSkge1xuICAgICAgdGhpcy5jYXJhdmFuU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY2FyYXZhbi54LCB0aGlzLmNhcmF2YW4ueSk7XG4gICAgICB0aGlzLmNhcmF2YW5TcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgICB0aGlzLmNhcmF2YW5TcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldExheW91dCgpOiBCcmlkZ2VMYXlvdXQge1xuICAgIHJldHVybiB0aGlzLmxheW91dDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDYXJhdmFuV29ybGRQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBtb2RlOiBzdHJpbmcgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jYXJhdmFuLngpLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmNhcmF2YW4ueSksXG4gICAgICBtb2RlOiB0aGlzLmNhcmF2YW4ubW9kZVxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy53b2JibGVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMud29iYmxlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLndvYmJsZVRpbWVyIC0gZHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5hcmNoaXRlY3RSZWFjdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5hcmNoaXRlY3RSZWFjdFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5hcmNoaXRlY3RSZWFjdFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuYXJjaGl0ZWN0UmVhY3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXJjaGl0ZWN0UmVhY3RUeXBlID0gJ25vbmUnO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhbWJpZW50IGNhbnlvbiBtaXN0XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMubWlzdFB1ZmZzKSB7XG4gICAgICBwLnggKz0gcC5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHAueCA+IDEuMTUpIHAueCA9IC0wLjE1O1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMTIwICogZHQ7XG4gICAgICBwLmFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY3J1bWJsaW5nIHN0b25lIGRlYnJpc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmRlYnJpcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZGVicmlzW2ldO1xuICAgICAgZC54ICs9IGQudnggKiBkdDtcbiAgICAgIGQueSArPSBkLnZ5ICogZHQ7XG4gICAgICBkLnZ5ICs9IDY4MCAqIGR0O1xuICAgICAgZC5hbmdsZSArPSBkLnZBbmdsZSAqIGR0O1xuICAgICAgaWYgKGQueSA+IHRoaXMubGF5b3V0LmhlaWdodCArIDEyMCkge1xuICAgICAgICB0aGlzLmRlYnJpcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNhcmF2YW4gY3Jvc3Npbmcgb3IgZmFsbGluZ1xuICAgIHRoaXMudXBkYXRlQ2FyYXZhbihkdCk7XG5cbiAgICAvLyBVcGRhdGUgYXJjaGl0ZWN0IGlkbGUvcmVhY3Rpb24gcG9zZVxuICAgIHRoaXMudXBkYXRlQXJjaGl0ZWN0UG9zZSgpO1xuXG4gICAgLy8gUmVuZGVyIGR5bmFtaWMgbGF5ZXJzXG4gICAgdGhpcy5yZW5kZXJNaXN0KCk7XG4gICAgdGhpcy5yZW5kZXJCcmlkZ2UoKTtcbiAgICB0aGlzLnJlbmRlckRlZHVjdGlvbkxpbmtzKCk7XG4gICAgdGhpcy5yZW5kZXJGeCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYXJhdmFuKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FyYXZhblNwcml0ZSkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuY2FyYXZhbi5tb2RlID09PSAnaWRsZScpIHtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuMikgKiAxLjI7XG4gICAgICB0aGlzLmNhcmF2YW5TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jYXJhdmFuLngsIHRoaXMuY2FyYXZhbi55ICsgYm9iKTtcbiAgICAgIHRoaXMuY2FyYXZhblNwcml0ZS5zZXRSb3RhdGlvbigwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jYXJhdmFuLm1vZGUgPT09ICdjcm9zc2luZycpIHtcbiAgICAgIGNvbnN0IHNwYW4gPSB0aGlzLmxheW91dC5yaWdodENsaWZmWCArIDc1IC0gKHRoaXMubGF5b3V0LmxlZnRDbGlmZlggLSA2OCk7XG4gICAgICBjb25zdCBzcGVlZFQgPSAwLjQyOyAvLyBjcm9zc2VzIGZ1bGwgYnJpZGdlIGluIH4yLjQgc2Vjb25kc1xuICAgICAgdGhpcy5jYXJhdmFuLnQgPSBNYXRoLm1pbigxLCB0aGlzLmNhcmF2YW4udCArIHNwZWVkVCAqIGR0KTtcblxuICAgICAgY29uc3QgeCA9IHRoaXMubGF5b3V0LmxlZnRDbGlmZlggLSA2OCArIHNwYW4gKiB0aGlzLmNhcmF2YW4udDtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmdldEFyY2hEZWNrWUF0WCh4KSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIyKSAqIDEuNjtcbiAgICAgIGNvbnN0IHlOZXh0ID0gdGhpcy5nZXRBcmNoRGVja1lBdFgoeCArIDgpO1xuICAgICAgY29uc3Qgc2xvcGVBbmdsZSA9IE1hdGguYXRhbjIoeU5leHQgLSB5LCA4KSAqIDAuNztcblxuICAgICAgdGhpcy5jYXJhdmFuLnggPSB4O1xuICAgICAgdGhpcy5jYXJhdmFuLnkgPSB5O1xuICAgICAgdGhpcy5jYXJhdmFuLmFuZ2xlID0gc2xvcGVBbmdsZTtcblxuICAgICAgdGhpcy5jYXJhdmFuU3ByaXRlLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgICAgdGhpcy5jYXJhdmFuU3ByaXRlLnNldFJvdGF0aW9uKHNsb3BlQW5nbGUpO1xuXG4gICAgICAvLyBDaGVjayBpZiBjYXJhdmFuIHJlYWNoZWQgZmF1bHR5IHNsb3RcbiAgICAgIGlmICh0aGlzLmNhcmF2YW4uZmF1bHR5U2xvdEluZGV4ID49IDAgJiYgIXRoaXMuY2FyYXZhbi5jcnVtYmxlZCkge1xuICAgICAgICBjb25zdCB0YXJnZXRTbG90ID0gdGhpcy5sYXlvdXQuc2xvdHNbdGhpcy5jYXJhdmFuLmZhdWx0eVNsb3RJbmRleF07XG4gICAgICAgIGlmICh0YXJnZXRTbG90ICYmIHggPj0gdGFyZ2V0U2xvdC54IC0gdGFyZ2V0U2xvdC53aWR0aCAqIDAuMTUpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDcnVtYmxlQXQodGhpcy5jYXJhdmFuLmZhdWx0eVNsb3RJbmRleCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEVtaXQgb2NjYXNpb25hbCBnb2xkZW4gdHJhaWwgc3BhcmtzIHdoZW4gcHJvb2YgaXMgdmFsaWRcbiAgICAgIGlmICh0aGlzLmNhcmF2YW4uZmF1bHR5U2xvdEluZGV4IDwgMCAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAyMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB4IC0gMTgsXG4gICAgICAgICAgeTogeSAtIDQsXG4gICAgICAgICAgdng6IC0yNSAtIE1hdGgucmFuZG9tKCkgKiAyNSxcbiAgICAgICAgICB2eTogLTI1IC0gTWF0aC5yYW5kb20oKSAqIDM1LFxuICAgICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgY29sb3I6IDB4ZjdkNTc0LFxuICAgICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC40NVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gQXJyaXZlZCBzYWZlbHkgYXQgcmlnaHQgY2xpZmZcbiAgICAgIGlmICh0aGlzLmNhcmF2YW4udCA+PSAxKSB7XG4gICAgICAgIHRoaXMuY2FyYXZhbi5tb2RlID0gJ2Fycml2ZWQnO1xuICAgICAgICB0aGlzLmdvbGRlbkdsb3dBbGwgPSB0cnVlO1xuICAgICAgICB0aGlzLmFyY2hpdGVjdFJlYWN0VHlwZSA9ICdjaGVlcic7XG4gICAgICAgIHRoaXMuYXJjaGl0ZWN0UmVhY3RUaW1lciA9IDEuNjtcbiAgICAgICAgdGhpcy5zcGF3blZpY3RvcnlTcGFya3MoKTtcbiAgICAgICAgY29uc3QgY2IgPSB0aGlzLmNhcmF2YW4ub25TdWNjZXNzO1xuICAgICAgICB0aGlzLmNhcmF2YW4ub25TdWNjZXNzID0gdW5kZWZpbmVkO1xuICAgICAgICBjYj8uKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmNhcmF2YW4ubW9kZSA9PT0gJ2ZhbGxpbmcnKSB7XG4gICAgICB0aGlzLmNhcmF2YW4uZmFsbFRpbWVyICs9IGR0O1xuICAgICAgdGhpcy5jYXJhdmFuLnggKz0gdGhpcy5jYXJhdmFuLnZ4ICogZHQ7XG4gICAgICB0aGlzLmNhcmF2YW4ueSArPSB0aGlzLmNhcmF2YW4udnkgKiBkdDtcbiAgICAgIHRoaXMuY2FyYXZhbi52eSArPSA2NDAgKiBkdDtcbiAgICAgIHRoaXMuY2FyYXZhbi5hbmdsZSArPSB0aGlzLmNhcmF2YW4udkFuZ2xlICogZHQ7XG5cbiAgICAgIHRoaXMuY2FyYXZhblNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNhcmF2YW4ueCwgdGhpcy5jYXJhdmFuLnkpO1xuICAgICAgdGhpcy5jYXJhdmFuU3ByaXRlLnNldFJvdGF0aW9uKHRoaXMuY2FyYXZhbi5hbmdsZSk7XG5cbiAgICAgIGlmICh0aGlzLmNhcmF2YW4uZmFsbFRpbWVyID49IDEuMzUpIHtcbiAgICAgICAgY29uc3QgY2IgPSB0aGlzLmNhcmF2YW4ub25SZXNldENvbXBsZXRlO1xuICAgICAgICB0aGlzLmNhcmF2YW4ub25SZXNldENvbXBsZXRlID0gdW5kZWZpbmVkO1xuICAgICAgICB0aGlzLnJlc2V0Q2FyYXZhblRvU3RhcnQoKTtcbiAgICAgICAgY2I/LigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNydW1ibGVBdChzbG90SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2FyYXZhbi5jcnVtYmxlZCA9IHRydWU7XG4gICAgdGhpcy5jYXJhdmFuLm1vZGUgPSAnZmFsbGluZyc7XG4gICAgdGhpcy5jYXJhdmFuLnZ4ID0gNTU7XG4gICAgdGhpcy5jYXJhdmFuLnZ5ID0gLTQwO1xuICAgIHRoaXMuY2FyYXZhbi52QW5nbGUgPSAyLjY7XG4gICAgdGhpcy5jYXJhdmFuLmZhbGxUaW1lciA9IDA7XG5cbiAgICB0aGlzLmNydW1ibGVkU2xvdEluZGV4ID0gc2xvdEluZGV4O1xuICAgIHRoaXMud29iYmxlVGltZXIgPSAwLjc7XG4gICAgdGhpcy53b2JibGVJbnRlbnNpdHkgPSAxMjtcbiAgICB0aGlzLmFyY2hpdGVjdFJlYWN0VHlwZSA9ICdzaG9jayc7XG4gICAgdGhpcy5hcmNoaXRlY3RSZWFjdFRpbWVyID0gMS4yO1xuXG4gICAgY29uc3Qgc2xvdCA9IHRoaXMubGF5b3V0LnNsb3RzW3Nsb3RJbmRleF07XG4gICAgaWYgKHNsb3QpIHtcbiAgICAgIGNvbnN0IGNvbG9ycyA9IFsweGYyZThjZiwgMHhlMmQzYjMsIDB4ZDRhMTM4LCAweGM3YjQ4Zl07XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgICAgdGhpcy5kZWJyaXMucHVzaCh7XG4gICAgICAgICAgeDogc2xvdC54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogc2xvdC53aWR0aCAqIDAuODUsXG4gICAgICAgICAgeTogc2xvdC5hcmNoWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMyLFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxODAsXG4gICAgICAgICAgdnk6IC03MCAtIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgICAgdzogMTAgKyBNYXRoLnJhbmRvbSgpICogMTgsXG4gICAgICAgICAgaDogOCArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgICBhbmdsZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3LFxuICAgICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICAgIGFscGhhOiAxXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHNsb3QueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNsb3Qud2lkdGgsXG4gICAgICAgICAgeTogc2xvdC5hcmNoWSxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQwLFxuICAgICAgICAgIHZ5OiAtNDAgLSBNYXRoLnJhbmRvbSgpICogOTAsXG4gICAgICAgICAgcmFkaXVzOiA0ICsgTWF0aC5yYW5kb20oKSAqIDcsXG4gICAgICAgICAgY29sb3I6IDB4ZDljZGI2LFxuICAgICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzVcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgY2IgPSB0aGlzLmNhcmF2YW4ub25DcnVtYmxlO1xuICAgIHRoaXMuY2FyYXZhbi5vbkNydW1ibGUgPSB1bmRlZmluZWQ7XG4gICAgY2I/LihzbG90SW5kZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blZpY3RvcnlTcGFya3MoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMubGF5b3V0LnNsb3RzKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gLU1hdGguUEkgKiBNYXRoLnJhbmRvbSgpO1xuICAgICAgICBjb25zdCBzcGQgPSA2NSArIE1hdGgucmFuZG9tKCkgKiAxMjA7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHNsb3QueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNsb3Qud2lkdGggKiAwLjYsXG4gICAgICAgICAgeTogc2xvdC5hcmNoWSAtIDEyLFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNDAsXG4gICAgICAgICAgcmFkaXVzOiAzICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGZmZTQ4NCA6IDB4ZDRhMTM4LFxuICAgICAgICAgIGFscGhhOiAxLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNVxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFyY2hpdGVjdFBvc2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFyY2hpdGVjdCkgcmV0dXJuO1xuICAgIGNvbnN0IGJhc2VYID0gTWF0aC5tYXgoNDgsIHRoaXMubGF5b3V0LmxlZnRDbGlmZlggLSAzNCk7XG4gICAgY29uc3QgYmFzZVkgPSB0aGlzLmxheW91dC5kZWNrWSArIDEyO1xuXG4gICAgaWYgKHRoaXMuYXJjaGl0ZWN0UmVhY3RUeXBlID09PSAnY2hlZXInKSB7XG4gICAgICBjb25zdCBob3AgPSBNYXRoLmFicyhNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMSkpICogMTI7XG4gICAgICB0aGlzLmFyY2hpdGVjdC5zZXRQb3NpdGlvbihiYXNlWCwgYmFzZVkgLSBob3ApO1xuICAgICAgdGhpcy5hcmNoaXRlY3Quc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTQpICogMC4wNSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFyY2hpdGVjdFJlYWN0VHlwZSA9PT0gJ3Nob2NrJykge1xuICAgICAgY29uc3Qgc2hha2UgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzNikgKiA0O1xuICAgICAgdGhpcy5hcmNoaXRlY3Quc2V0UG9zaXRpb24oYmFzZVggKyBzaGFrZSwgYmFzZVkpO1xuICAgICAgdGhpcy5hcmNoaXRlY3Quc2V0Um90YXRpb24oLTAuMDcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBicmVhdGhlID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi40KSAqIDEuNTtcbiAgICAgIHRoaXMuYXJjaGl0ZWN0LnNldFBvc2l0aW9uKGJhc2VYLCBiYXNlWSArIGJyZWF0aGUpO1xuICAgICAgdGhpcy5hcmNoaXRlY3Quc2V0Um90YXRpb24oMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSB8fCB3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnSW1hZ2Uud2lkdGgsIGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIHRvcCBIVUQgKH41NnB4KSBhbmQgYm90dG9tIHdvcmtzcGFjZSB0cmF5ICh+MTQ4cHggb24gZGVza3RvcCwgfjEwOHB4IG9uIHNob3J0IHBob25lIGxhbmRzY2FwZSlcbiAgICBjb25zdCBpc1Nob3J0ID0gaCA8PSA0NjA7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gaXNTaG9ydCA/IDQ0IDogNjI7XG4gICAgY29uc3QgYm90dG9tVHJheSA9IGlzU2hvcnQgPyAxMDQgOiAxNTI7XG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heCgxNjAsIGggLSB0b3BNYXJnaW4gLSBib3R0b21UcmF5KTtcblxuICAgIGNvbnN0IGRlY2tZID0gdG9wTWFyZ2luICsgcGxheUggKiAwLjYzO1xuICAgIGNvbnN0IGxlZnRDbGlmZlggPSBNYXRoLm1heCgxMjUsIHcgKiAwLjE4KTtcbiAgICBjb25zdCByaWdodENsaWZmWCA9IE1hdGgubWluKHcgLSA5NSwgdyAqIDAuODUpO1xuICAgIGNvbnN0IHNwYW4gPSByaWdodENsaWZmWCAtIGxlZnRDbGlmZlg7XG5cbiAgICAvLyBTY2FsZSBjb2x1bW5zLCBhcmNoaXRlY3QsIGNhcmF2YW4gY2xlYW5seSByZWxhdGl2ZSB0byB2aWV3cG9ydFxuICAgIGNvbnN0IHByb3BTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKGggLyA3MjAsIDAuNDUsIDEuMDUpO1xuICAgIHRoaXMubGVmdENvbHVtblxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRDbGlmZlggLSAxOCAqIHByb3BTY2FsZSwgZGVja1kgKyAxMClcbiAgICAgIC5zZXRTY2FsZSgwLjM2ICogcHJvcFNjYWxlKTtcbiAgICB0aGlzLnJpZ2h0Q29sdW1uXG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRDbGlmZlggKyA0MiAqIHByb3BTY2FsZSwgZGVja1kgKyAxMClcbiAgICAgIC5zZXRTY2FsZSgwLjM4ICogcHJvcFNjYWxlKTtcblxuICAgIHRoaXMuYXJjaGl0ZWN0XG4gICAgICAuc2V0UG9zaXRpb24oTWF0aC5tYXgoNDgsIGxlZnRDbGlmZlggLSAzNCksIGRlY2tZICsgMTIpXG4gICAgICAuc2V0U2NhbGUoMC4zMSAqIHByb3BTY2FsZSk7XG5cbiAgICB0aGlzLmNhcmF2YW5TcHJpdGUuc2V0U2NhbGUoMC4zMCAqIHByb3BTY2FsZSk7XG5cbiAgICAvLyBDb21wdXRlIGFyY2ggc2xvdCBjb29yZGluYXRlcyBhbG9uZyBhIGdlbnRsZSBwYXJhYm9saWMgYXJjaFxuICAgIGNvbnN0IHNsb3RzOiBBcmNoU2xvdFBvaW50W10gPSBbXTtcbiAgICBjb25zdCBzbG90VyA9IFBoYXNlci5NYXRoLkNsYW1wKChzcGFuIC8gdGhpcy5zbG90Q291bnQpICogMC44NCwgMTE4LCAxOTYpO1xuICAgIGNvbnN0IHNsb3RIID0gaXNTaG9ydCA/IDY4IDogODg7XG4gICAgY29uc3QgYXJjaFJpc2UgPSBpc1Nob3J0ID8gMjYgOiA0NDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90Q291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IChpICsgMC41KSAvIHRoaXMuc2xvdENvdW50O1xuICAgICAgY29uc3Qgc3ggPSBsZWZ0Q2xpZmZYICsgc3BhbiAqIGZyYWM7XG4gICAgICAvLyBQYXJhYm9saWMgYXJjaCBwZWFraW5nIGF0IGZyYWMgPSAwLjVcbiAgICAgIGNvbnN0IGFyY2hPZmZzZXQgPSA0ICogZnJhYyAqICgxIC0gZnJhYykgKiBhcmNoUmlzZTtcbiAgICAgIGNvbnN0IGFyY2hZID0gZGVja1kgLSBhcmNoT2Zmc2V0O1xuICAgICAgc2xvdHMucHVzaCh7XG4gICAgICAgIHNsb3RJbmRleDogaSxcbiAgICAgICAgeDogc3gsXG4gICAgICAgIHk6IGFyY2hZICsgKGlzU2hvcnQgPyAyNCA6IDM0KSxcbiAgICAgICAgd2lkdGg6IHNsb3RXLFxuICAgICAgICBoZWlnaHQ6IHNsb3RILFxuICAgICAgICBhcmNoWVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXQgPSB7XG4gICAgICB3aWR0aDogdyxcbiAgICAgIGhlaWdodDogaCxcbiAgICAgIGxlZnRDbGlmZlgsXG4gICAgICByaWdodENsaWZmWCxcbiAgICAgIGRlY2tZLFxuICAgICAgc2xvdHNcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuY2FyYXZhbi5tb2RlID09PSAnaWRsZScpIHtcbiAgICAgIHRoaXMucmVzZXRDYXJhdmFuVG9TdGFydCgpO1xuICAgIH1cblxuICAgIHRoaXMuYnVzLmVtaXQoJ2JyaWRnZTpsYXlvdXQnLCB0aGlzLmxheW91dCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFyY2hEZWNrWUF0WCh4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHsgbGVmdENsaWZmWCwgcmlnaHRDbGlmZlgsIGRlY2tZLCBoZWlnaHQgfSA9IHRoaXMubGF5b3V0O1xuICAgIGlmICh4IDw9IGxlZnRDbGlmZlggfHwgeCA+PSByaWdodENsaWZmWCkge1xuICAgICAgcmV0dXJuIGRlY2tZICsgNDtcbiAgICB9XG4gICAgY29uc3QgZnJhYyA9ICh4IC0gbGVmdENsaWZmWCkgLyAocmlnaHRDbGlmZlggLSBsZWZ0Q2xpZmZYKTtcbiAgICBjb25zdCBhcmNoUmlzZSA9IGhlaWdodCA8PSA0NjAgPyAyNiA6IDQ0O1xuICAgIHJldHVybiBkZWNrWSAtIDQgKiBmcmFjICogKDEgLSBmcmFjKSAqIGFyY2hSaXNlO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNaXN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm1pc3RHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLmxheW91dDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5taXN0UHVmZnMpIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZDhlNGVlLCBwLmFscGhhKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UocC54ICogd2lkdGgsIHAueSAqIGhlaWdodCwgcC5yICogMi44LCBwLnIgKiAwLjcyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJyaWRnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5icmlkZ2VHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCB7IGxlZnRDbGlmZlgsIHJpZ2h0Q2xpZmZYLCBkZWNrWSwgaGVpZ2h0LCBzbG90cyB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgd29iYmxlWCA9XG4gICAgICB0aGlzLndvYmJsZVRpbWVyID4gMFxuICAgICAgICA/IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUyKSAqIHRoaXMud29iYmxlSW50ZW5zaXR5ICogKHRoaXMud29iYmxlVGltZXIgLyAwLjU1KVxuICAgICAgICA6IDA7XG4gICAgY29uc3Qgd29iYmxlWSA9XG4gICAgICB0aGlzLndvYmJsZVRpbWVyID4gMFxuICAgICAgICA/IE1hdGguY29zKHRoaXMuc2ltVGltZSAqIDQ0KSAqICh0aGlzLndvYmJsZUludGVuc2l0eSAqIDAuMzUpICogKHRoaXMud29iYmxlVGltZXIgLyAwLjU1KVxuICAgICAgICA6IDA7XG5cbiAgICAvLyBTdG9uZSBhYnV0bWVudCBwaWVycyBvbiBsZWZ0ICYgcmlnaHQgY2xpZmZzXG4gICAgZy5maWxsU3R5bGUoMHhkOGNjYjQsIDEpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHg4Yjc2NTYsIDEpO1xuICAgIC8vIExlZnQgYWJ1dG1lbnQgbGVkZ2VcbiAgICBnLmZpbGxSZWN0KDAsIGRlY2tZICsgNiwgbGVmdENsaWZmWCArIDEyLCAyNik7XG4gICAgZy5zdHJva2VSZWN0KDAsIGRlY2tZICsgNiwgbGVmdENsaWZmWCArIDEyLCAyNik7XG4gICAgZy5maWxsU3R5bGUoMHhjNGI1OTgsIDEpO1xuICAgIGcuZmlsbFJlY3QobGVmdENsaWZmWCAtIDI4LCBkZWNrWSArIDMyLCAzOCwgaGVpZ2h0IC0gZGVja1kpO1xuICAgIGcuc3Ryb2tlUmVjdChsZWZ0Q2xpZmZYIC0gMjgsIGRlY2tZICsgMzIsIDM4LCBoZWlnaHQgLSBkZWNrWSk7XG5cbiAgICAvLyBSaWdodCBhYnV0bWVudCBsZWRnZVxuICAgIGcuZmlsbFN0eWxlKDB4ZDhjY2I0LCAxKTtcbiAgICBnLmZpbGxSZWN0KHJpZ2h0Q2xpZmZYIC0gMTIsIGRlY2tZICsgNiwgdGhpcy5sYXlvdXQud2lkdGggLSByaWdodENsaWZmWCArIDEyLCAyNik7XG4gICAgZy5zdHJva2VSZWN0KHJpZ2h0Q2xpZmZYIC0gMTIsIGRlY2tZICsgNiwgdGhpcy5sYXlvdXQud2lkdGggLSByaWdodENsaWZmWCArIDEyLCAyNik7XG4gICAgZy5maWxsU3R5bGUoMHhjNGI1OTgsIDEpO1xuICAgIGcuZmlsbFJlY3QocmlnaHRDbGlmZlggLSAxMCwgZGVja1kgKyAzMiwgMzgsIGhlaWdodCAtIGRlY2tZKTtcbiAgICBnLnN0cm9rZVJlY3QocmlnaHRDbGlmZlggLSAxMCwgZGVja1kgKyAzMiwgMzgsIGhlaWdodCAtIGRlY2tZKTtcblxuICAgIC8vIE1vbnVtZW50YWwgY2xhc3NpY2FsIHN0b25lIGFyY2ggcmliIHNwYW5uaW5nIHRoZSBjaGFzbVxuICAgIGNvbnN0IHN0ZXBzID0gMjg7XG4gICAgY29uc3Qgc3BhbiA9IHJpZ2h0Q2xpZmZYIC0gbGVmdENsaWZmWDtcbiAgICBjb25zdCBmaWxsZWRDb3VudCA9IHRoaXMuc2xvdHNTdGF0ZS5maWx0ZXIoKHMpID0+IEJvb2xlYW4ocy5zdGF0ZW1lbnRJZCkpLmxlbmd0aDtcbiAgICBjb25zdCBhcmNoQWxwaGEgPSBmaWxsZWRDb3VudCA+IDAgPyAwLjk0IDogMC4zNTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgZjAgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBmMSA9IChpICsgMSkgLyBzdGVwcztcbiAgICAgIGNvbnN0IG1pZEYgPSAoZjAgKyBmMSkgKiAwLjU7XG4gICAgICBjb25zdCBzbG90SWR4ID0gTWF0aC5taW4odGhpcy5zbG90Q291bnQgLSAxLCBNYXRoLmZsb29yKG1pZEYgKiB0aGlzLnNsb3RDb3VudCkpO1xuICAgICAgaWYgKHNsb3RJZHggPT09IHRoaXMuY3J1bWJsZWRTbG90SW5kZXgpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB4MCA9IGxlZnRDbGlmZlggKyBzcGFuICogZjAgKyB3b2JibGVYO1xuICAgICAgY29uc3QgeDEgPSBsZWZ0Q2xpZmZYICsgc3BhbiAqIGYxICsgd29iYmxlWDtcbiAgICAgIGNvbnN0IHkwVG9wID0gdGhpcy5nZXRBcmNoRGVja1lBdFgobGVmdENsaWZmWCArIHNwYW4gKiBmMCkgKyA0ICsgd29iYmxlWTtcbiAgICAgIGNvbnN0IHkxVG9wID0gdGhpcy5nZXRBcmNoRGVja1lBdFgobGVmdENsaWZmWCArIHNwYW4gKiBmMSkgKyA0ICsgd29iYmxlWTtcbiAgICAgIC8vIERlZXBlciBhcmNoIHJpbmcgYXQgYWJ1dG1lbnRzLCBzbGVla2VyIGF0IGNyb3duXG4gICAgICBjb25zdCB0aGljazAgPSAyNiArIE1hdGgucG93KE1hdGguYWJzKGYwIC0gMC41KSAqIDIsIDEuOCkgKiAzODtcbiAgICAgIGNvbnN0IHRoaWNrMSA9IDI2ICsgTWF0aC5wb3coTWF0aC5hYnMoZjEgLSAwLjUpICogMiwgMS44KSAqIDM4O1xuXG4gICAgICBjb25zdCBzZWdGaWxsZWQgPSBCb29sZWFuKHRoaXMuc2xvdHNTdGF0ZVtzbG90SWR4XT8uc3RhdGVtZW50SWQpO1xuICAgICAgY29uc3Qgc3RvbmVGaWxsID0gdGhpcy5nb2xkZW5HbG93QWxsXG4gICAgICAgID8gMHhmM2Q4ODRcbiAgICAgICAgOiBzZWdGaWxsZWRcbiAgICAgICAgICA/IGkgJSAyID09PSAwXG4gICAgICAgICAgICA/IDB4ZTlkZWM3XG4gICAgICAgICAgICA6IDB4ZGVkMGI1XG4gICAgICAgICAgOiAweGRmZDRiZTtcblxuICAgICAgY29uc3QgcXVhZCA9IFtcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoeDAsIHkwVG9wKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoeDEsIHkxVG9wKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoeDEsIHkxVG9wICsgdGhpY2sxKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoeDAsIHkwVG9wICsgdGhpY2swKVxuICAgICAgXTtcbiAgICAgIGcuZmlsbFN0eWxlKHN0b25lRmlsbCwgc2VnRmlsbGVkID8gYXJjaEFscGhhIDogMC4yNSk7XG4gICAgICBnLmZpbGxQb2ludHMocXVhZCwgdHJ1ZSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIHRoaXMuZ29sZGVuR2xvd0FsbCA/IDB4ZmZlYTljIDogMHg4ZDc4NTcsIHNlZ0ZpbGxlZCA/IDAuODUgOiAwLjM1KTtcbiAgICAgIGcuc3Ryb2tlUG9pbnRzKHF1YWQsIHRydWUpO1xuICAgIH1cblxuICAgIC8vIEdvbGRlbiBhcmNoIGNyb3duIHRyaW0gbGluZVxuICAgIGcubGluZVN0eWxlKDMsIHRoaXMuZ29sZGVuR2xvd0FsbCA/IDB4ZmZkZjdhIDogMHhkNGExMzgsIHRoaXMuZ29sZGVuR2xvd0FsbCA/IDAuOTggOiAwLjYpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHB4ID0gbGVmdENsaWZmWCArIHNwYW4gKiBmcmFjICsgd29iYmxlWDtcbiAgICAgIGNvbnN0IHB5ID0gdGhpcy5nZXRBcmNoRGVja1lBdFgobGVmdENsaWZmWCArIHNwYW4gKiBmcmFjKSArIDQgKyB3b2JibGVZO1xuICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRHJhdyBlYWNoIHN0b25lIGFyY2ggc2VnbWVudCAvIHZvdXNzb2lyXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGkgPT09IHRoaXMuY3J1bWJsZWRTbG90SW5kZXgpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBzbG90ID0gc2xvdHNbaV07XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc2xvdHNTdGF0ZVtpXTtcbiAgICAgIGNvbnN0IGhhc1N0bXQgPSBCb29sZWFuKHN0Py5zdGF0ZW1lbnRJZCk7XG4gICAgICBjb25zdCBoYXNSZWFzb24gPSBCb29sZWFuKHN0Py5yZWFzb25JZCk7XG5cbiAgICAgIGNvbnN0IGN4ID0gc2xvdC54ICsgd29iYmxlWDtcbiAgICAgIGNvbnN0IHRvcFkgPSBzbG90LmFyY2hZICsgd29iYmxlWTtcbiAgICAgIGNvbnN0IGhhbGZXID0gc2xvdC53aWR0aCAqIDAuNTI7XG4gICAgICBjb25zdCBzdG9uZUggPSAyNDtcblxuICAgICAgaWYgKGhhc1N0bXQpIHtcbiAgICAgICAgLy8gU29saWQgY2FydmVkIHRyYXZlcnRpbmUgbWFyYmxlIGFyY2ggc3RvbmVcbiAgICAgICAgY29uc3QgZmlsbENvbCA9IHRoaXMuZ29sZGVuR2xvd0FsbFxuICAgICAgICAgID8gMHhmN2RmOTRcbiAgICAgICAgICA6IGhhc1JlYXNvblxuICAgICAgICAgICAgPyAweGYzZWFkNFxuICAgICAgICAgICAgOiAweGU2ZGFjMDtcbiAgICAgICAgY29uc3QgYm9yZGVyQ29sID0gdGhpcy5nb2xkZW5HbG93QWxsXG4gICAgICAgICAgPyAweGZmZWE5Y1xuICAgICAgICAgIDogaGFzUmVhc29uXG4gICAgICAgICAgICA/IDB4ZDRhMTM4XG4gICAgICAgICAgICA6IDB4OWI4NjY1O1xuXG4gICAgICAgIGcuZmlsbFN0eWxlKGZpbGxDb2wsIDEpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIGJvcmRlckNvbCwgMSk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gaGFsZlcsIHRvcFkgLSA0LCBoYWxmVyAqIDIsIHN0b25lSCwgNCk7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBoYWxmVywgdG9wWSAtIDQsIGhhbGZXICogMiwgc3RvbmVILCA0KTtcblxuICAgICAgICAvLyBEZWNvcmF0aXZlIGNhcnZlZCBzdG9uZSByaWIgdW5kZXJuZWF0aFxuICAgICAgICBnLmZpbGxTdHlsZSgweGQyYzNhNCwgMC45Mik7XG4gICAgICAgIGcuZmlsbFJlY3QoY3ggLSBoYWxmVyArIDYsIHRvcFkgKyBzdG9uZUggLSA0LCBoYWxmVyAqIDIgLSAxMiwgOCk7XG5cbiAgICAgICAgLy8gR29sZGVuIGtleXN0b25lIGNyb3duIG1hcmtlciBhdCBjZW50ZXIgdG9wXG4gICAgICAgIGlmIChoYXNSZWFzb24pIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGUzYjE0MiwgMSk7XG4gICAgICAgICAgZy5maWxsVHJpYW5nbGUoY3ggLSAxMCwgdG9wWSAtIDQsIGN4ICsgMTAsIHRvcFkgLSA0LCBjeCwgdG9wWSArIDYpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBUcmFuc2x1Y2VudCBhcmNoaXRlY3R1cmFsIGJsdWVwcmludCBwbGFjZWhvbGRlclxuICAgICAgICBnLmZpbGxTdHlsZSgweGZhZjVlOCwgMC4xNCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZThjYjdkLCAwLjU1KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBoYWxmVywgdG9wWSAtIDQsIGhhbGZXICogMiwgc3RvbmVILCA0KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGhhbGZXLCB0b3BZIC0gNCwgaGFsZlcgKiAyLCBzdG9uZUgsIDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGVkdWN0aW9uTGlua3MoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMubGlua0dyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5saW5rcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHdvYmJsZVggPVxuICAgICAgdGhpcy53b2JibGVUaW1lciA+IDBcbiAgICAgICAgPyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA1MikgKiB0aGlzLndvYmJsZUludGVuc2l0eSAqICh0aGlzLndvYmJsZVRpbWVyIC8gMC41NSlcbiAgICAgICAgOiAwO1xuXG4gICAgZm9yIChsZXQgaWR4ID0gMDsgaWR4IDwgdGhpcy5saW5rcy5sZW5ndGg7IGlkeCsrKSB7XG4gICAgICBjb25zdCBsaW5rID0gdGhpcy5saW5rc1tpZHhdO1xuICAgICAgaWYgKGxpbmsuZnJvbVNsb3QgPT09IHRoaXMuY3J1bWJsZWRTbG90SW5kZXggfHwgbGluay50b1Nsb3QgPT09IHRoaXMuY3J1bWJsZWRTbG90SW5kZXgpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBhID0gdGhpcy5sYXlvdXQuc2xvdHNbbGluay5mcm9tU2xvdF07XG4gICAgICBjb25zdCBiID0gdGhpcy5sYXlvdXQuc2xvdHNbbGluay50b1Nsb3RdO1xuICAgICAgaWYgKCFhIHx8ICFiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgeDAgPSBhLnggKyB3b2JibGVYO1xuICAgICAgY29uc3QgeTAgPSBhLmFyY2hZIC0gMTA7XG4gICAgICBjb25zdCB4MiA9IGIueCArIHdvYmJsZVg7XG4gICAgICBjb25zdCB5MiA9IGIuYXJjaFkgLSAxMDtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyh4MiAtIHgwKTtcbiAgICAgIGNvbnN0IGN0cmxYID0gKHgwICsgeDIpICogMC41O1xuICAgICAgY29uc3QgY3RybFkgPSBNYXRoLm1pbih5MCwgeTIpIC0gTWF0aC5taW4oNjgsIDI4ICsgZGlzdCAqIDAuMTQpO1xuXG4gICAgICBjb25zdCBjdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoeDAsIHkwKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3RybFgsIGN0cmxZKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoeDIsIHkyKVxuICAgICAgKTtcblxuICAgICAgLy8gU29mdCBvdXRlciBnb2xkZW4gZ2xvd1xuICAgICAgZy5saW5lU3R5bGUoNiwgMHhmNWNiNjIsIHRoaXMuZ29sZGVuR2xvd0FsbCA/IDAuNDUgOiAwLjIyKTtcbiAgICAgIGN1cnZlLmRyYXcoZywgMjApO1xuXG4gICAgICAvLyBDcmlzcCBpbm5lciBnb2xkZW4gZGVkdWN0aW9uIGxpbmtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmU0OGEsIDAuOTUpO1xuICAgICAgY3VydmUuZHJhdyhnLCAyMCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIHRyYXZlbGluZyBnb2xkZW4gbGlnaHQgYmVhZCBzaG93aW5nIGxvZ2ljYWwgZGlyZWN0aW9uIGZyb20gcHJlcmVxIC0+IGRlZHVjdGlvblxuICAgICAgY29uc3QgYmVhZFQgPSAodGhpcy5zaW1UaW1lICogMC41NSArIGlkeCAqIDAuMjcpICUgMTtcbiAgICAgIGNvbnN0IHB0ID0gY3VydmUuZ2V0UG9pbnQoYmVhZFQpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmY2Y2YsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIDQuMik7XG4gICAgICBnLmZpbGxTdHlsZSgweGY1Y2I2MiwgMC40NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocHQueCwgcHQueSwgOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGeCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFJlbmRlciBmYWxsaW5nIG1hcmJsZSBkZWJyaXMgY2h1bmtzXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBnLmZpbGxTdHlsZShkLmNvbG9yLCBkLmFscGhhKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg2YjVhNDIsIGQuYWxwaGEpO1xuICAgICAgY29uc3QgY29zID0gTWF0aC5jb3MoZC5hbmdsZSk7XG4gICAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihkLmFuZ2xlKTtcbiAgICAgIGNvbnN0IGh3ID0gZC53ICogMC41O1xuICAgICAgY29uc3QgaGggPSBkLmggKiAwLjU7XG4gICAgICBjb25zdCBwdHMgPSBbXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGQueCArICgtaHcgKiBjb3MgLSAtaGggKiBzaW4pLCBkLnkgKyAoLWh3ICogc2luICsgLWhoICogY29zKSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGQueCArIChodyAqIGNvcyAtIC1oaCAqIHNpbiksIGQueSArIChodyAqIHNpbiArIC1oaCAqIGNvcykpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihkLnggKyAoaHcgKiBjb3MgLSBoaCAqIHNpbiksIGQueSArIChodyAqIHNpbiArIGhoICogY29zKSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGQueCArICgtaHcgKiBjb3MgLSBoaCAqIHNpbiksIGQueSArICgtaHcgKiBzaW4gKyBoaCAqIGNvcykpXG4gICAgICBdO1xuICAgICAgZy5maWxsUG9pbnRzKHB0cywgdHJ1ZSk7XG4gICAgICBnLnN0cm9rZVBvaW50cyhwdHMsIHRydWUpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBkdXN0ICYgZ29sZCBzcGFya2xlIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgcC5hbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IExldmVsRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERhdGFbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIHJvbWFuOiAnSScsXG4gICAgdGl0bGU6ICdJLiBTZWdtZW50IEJhc2ljcycsXG4gICAgdG9waWM6ICdNaWRwb2ludCAmIFNlZ21lbnQgQWRkaXRpb24nLFxuICAgIGdpdmVuVGV4dDogJ00gaXMgdGhlIG1pZHBvaW50IG9mIEFCOyBBTSA9IDYnLFxuICAgIHByb3ZlVGV4dDogJ0FCID0gMTInLFxuICAgIHN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczFfZ2l2ZW4nLFxuICAgICAgICBzdGF0ZW1lbnQ6ICdNIGlzIG1pZHBvaW50IG9mIEFCOyBBTSA9IDYnLFxuICAgICAgICBjb3JyZWN0UmVhc29uSWQ6ICdyX2dpdmVuJyxcbiAgICAgICAgcHJlcmVxczogW10sXG4gICAgICAgIGhpbnRUZXh0OiAnQWx3YXlzIGFuY2hvciB0aGUgYnJpZGdlIGZpcnN0IHdpdGggdGhlIEdpdmVuIGZhY3RzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczFfbWlkJyxcbiAgICAgICAgc3RhdGVtZW50OiAnQU0gPSBNQiA9IDYnLFxuICAgICAgICBjb3JyZWN0UmVhc29uSWQ6ICdyX2RlZl9taWQnLFxuICAgICAgICBwcmVyZXFzOiBbJ3MxX2dpdmVuJ10sXG4gICAgICAgIGhpbnRUZXh0OiAnU2luY2UgTSBpcyB0aGUgbWlkcG9pbnQgb2YgQUIsIERlZmluaXRpb24gb2YgTWlkcG9pbnQgZ2l2ZXMgQU0gPSBNQiA9IDYuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMV9hZGQnLFxuICAgICAgICBzdGF0ZW1lbnQ6ICdBQiA9IEFNICsgTUIgPSAxMicsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3Jfc2VnX2FkZCcsXG4gICAgICAgIHByZXJlcXM6IFsnczFfbWlkJ10sXG4gICAgICAgIGhpbnRUZXh0OiAnQ29tYmluZSB0aGUgdHdvIHN1Yi1zZWdtZW50cyB1c2luZyB0aGUgU2VnbWVudCBBZGRpdGlvbiBQb3N0dWxhdGUuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgcmVhc29uczogW1xuICAgICAgeyBpZDogJ3JfZ2l2ZW4nLCBsYWJlbDogJ0dpdmVuJyB9LFxuICAgICAgeyBpZDogJ3JfZGVmX21pZCcsIGxhYmVsOiAnRGVmaW5pdGlvbiBvZiBNaWRwb2ludCcgfSxcbiAgICAgIHsgaWQ6ICdyX3NlZ19hZGQnLCBsYWJlbDogJ1NlZ21lbnQgQWRkaXRpb24gUG9zdHVsYXRlJyB9LFxuICAgICAgeyBpZDogJ3JfcmVmbGV4aXZlJywgbGFiZWw6ICdSZWZsZXhpdmUgUHJvcGVydHknIH0sXG4gICAgICB7IGlkOiAncl92ZXJ0aWNhbCcsIGxhYmVsOiAnVmVydGljYWwgQW5nbGVzIFRoZW9yZW0nIH1cbiAgICBdLFxuICAgIGRpYWdyYW1Tdmc6IGBcbiAgICAgIDxzdmcgdmlld0JveD1cIjAgMCAyNDAgMTEwXCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiPlxuICAgICAgICA8ZGVmcz5cbiAgICAgICAgICA8bWFya2VyIGlkPVwiZG90XCIgdmlld0JveD1cIjAgMCAxMCAxMFwiIHJlZlg9XCI1XCIgcmVmWT1cIjVcIiBtYXJrZXJXaWR0aD1cIjZcIiBtYXJrZXJIZWlnaHQ9XCI2XCI+XG4gICAgICAgICAgICA8Y2lyY2xlIGN4PVwiNVwiIGN5PVwiNVwiIHI9XCI0XCIgZmlsbD1cIiMyNzIyMWJcIi8+XG4gICAgICAgICAgPC9tYXJrZXI+XG4gICAgICAgIDwvZGVmcz5cbiAgICAgICAgPGxpbmUgeDE9XCIyOFwiIHkxPVwiNjBcIiB4Mj1cIjIxMlwiIHkyPVwiNjBcIiBzdHJva2U9XCIjMzI0YTVlXCIgc3Ryb2tlLXdpZHRoPVwiMy41XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPCEtLSBUaWNrIG1hcmtzIHNob3dpbmcgQU0gPSBNQiAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCI3NFwiIHkxPVwiNTJcIiB4Mj1cIjc0XCIgeTI9XCI2OFwiIHN0cm9rZT1cIiNjOThlMjJcIiBzdHJva2Utd2lkdGg9XCIyLjVcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiMTY2XCIgeTE9XCI1MlwiIHgyPVwiMTY2XCIgeTI9XCI2OFwiIHN0cm9rZT1cIiNjOThlMjJcIiBzdHJva2Utd2lkdGg9XCIyLjVcIi8+XG4gICAgICAgIDwhLS0gUG9pbnRzIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMjhcIiBjeT1cIjYwXCIgcj1cIjVcIiBmaWxsPVwiIzI3MjIxYlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjEyMFwiIGN5PVwiNjBcIiByPVwiNS41XCIgZmlsbD1cIiNjOThlMjJcIiBzdHJva2U9XCIjMjcyMjFiXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMjEyXCIgY3k9XCI2MFwiIHI9XCI1XCIgZmlsbD1cIiMyNzIyMWJcIi8+XG4gICAgICAgIDwhLS0gTGFiZWxzIC0tPlxuICAgICAgICA8dGV4dCB4PVwiMjhcIiB5PVwiODRcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXNpemU9XCIxNVwiIGZpbGw9XCIjMjcyMjFiXCI+QTwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjEyMFwiIHk9XCI4NFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1mYW1pbHk9XCJTcGVjdHJhbCwgc2VyaWZcIiBmb250LXdlaWdodD1cIjcwMFwiIGZvbnQtc2l6ZT1cIjE1XCIgZmlsbD1cIiM4YzYzMThcIj5NPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMjEyXCIgeT1cIjg0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LWZhbWlseT1cIlNwZWN0cmFsLCBzZXJpZlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZm9udC1zaXplPVwiMTVcIiBmaWxsPVwiIzI3MjIxYlwiPkI8L3RleHQ+XG4gICAgICAgIDwhLS0gTWVhc3VyZW1lbnQgYnJhY2UgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNIDMyIDQ1IFEgNzQgMjggMTE2IDQ1XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjOGM2MzE4XCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjMsMlwiLz5cbiAgICAgICAgPHRleHQgeD1cIjc0XCIgeT1cIjMxXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LWZhbWlseT1cIlNwZWN0cmFsLCBzZXJpZlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZm9udC1zaXplPVwiMTNcIiBmaWxsPVwiIzhjNjMxOFwiPjY8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxNjZcIiB5PVwiMzFcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXNpemU9XCIxM1wiIGZpbGw9XCIjNWE0ZjNmXCI+PzwvdGV4dD5cbiAgICAgIDwvc3ZnPlxuICAgIGBcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHJvbWFuOiAnSUknLFxuICAgIHRpdGxlOiAnSUkuIEludGVyc2VjdGluZyBMaW5lcycsXG4gICAgdG9waWM6ICdMaW5lYXIgUGFpciwgVmVydGljYWwgJiBBbmdsZSBBZGRpdGlvbicsXG4gICAgZ2l2ZW5UZXh0OiAnbVx1MjIyMEFPRCA9IDExMFx1MDBCMCwgbVx1MjIyMEJPRSA9IDQwXHUwMEIwJyxcbiAgICBwcm92ZVRleHQ6ICdtXHUyMjIwRU9EID0gMzBcdTAwQjAnLFxuICAgIHN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczJfZ2l2ZW4nLFxuICAgICAgICBzdGF0ZW1lbnQ6ICdtXHUyMjIwQU9EID0gMTEwXHUwMEIwLCBtXHUyMjIwQk9FID0gNDBcdTAwQjAnLFxuICAgICAgICBjb3JyZWN0UmVhc29uSWQ6ICdyX2dpdmVuJyxcbiAgICAgICAgcHJlcmVxczogW10sXG4gICAgICAgIGhpbnRUZXh0OiAnQmVnaW4gd2l0aCB0aGUgR2l2ZW4gYW5nbGUgbWVhc3VyZXMuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMl9saW4nLFxuICAgICAgICBzdGF0ZW1lbnQ6ICdtXHUyMjIwQU9DID0gNzBcdTAwQjAnLFxuICAgICAgICBjb3JyZWN0UmVhc29uSWQ6ICdyX2xpbmVhcl9wYWlyJyxcbiAgICAgICAgcHJlcmVxczogWydzMl9naXZlbiddLFxuICAgICAgICBoaW50VGV4dDogJ1x1MjIyMEFPRCBhbmQgXHUyMjIwQU9DIGZvcm0gYSBzdHJhaWdodCBsaW5lICgxODBcdTAwQjAgXHUyMjEyIDExMFx1MDBCMCA9IDcwXHUwMEIwKSBieSB0aGUgTGluZWFyIFBhaXIgUG9zdHVsYXRlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczJfdmVydCcsXG4gICAgICAgIHN0YXRlbWVudDogJ21cdTIyMjBCT0QgPSA3MFx1MDBCMCcsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3JfdmVydGljYWwnLFxuICAgICAgICBwcmVyZXFzOiBbJ3MyX2xpbiddLFxuICAgICAgICBoaW50VGV4dDogJ1x1MjIyMEFPQyBhbmQgXHUyMjIwQk9EIGFyZSBvcHBvc2l0ZSBhbmdsZXMgYXQgaW50ZXJzZWN0aW9uIE8gXHUyMDE0IHVzZSBWZXJ0aWNhbCBBbmdsZXMgVGhlb3JlbS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MyX2FkZCcsXG4gICAgICAgIHN0YXRlbWVudDogJ21cdTIyMjBFT0QgPSAzMFx1MDBCMCcsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3JfYW5nbGVfYWRkJyxcbiAgICAgICAgcHJlcmVxczogWydzMl9naXZlbicsICdzMl92ZXJ0J10sXG4gICAgICAgIGhpbnRUZXh0OiAnU2luY2UgbVx1MjIyMEJPRSArIG1cdTIyMjBFT0QgPSBtXHUyMjIwQk9EICg0MFx1MDBCMCArIDMwXHUwMEIwID0gNzBcdTAwQjApLCBhcHBseSBBbmdsZSBBZGRpdGlvbiBQb3N0dWxhdGUuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgcmVhc29uczogW1xuICAgICAgeyBpZDogJ3JfZ2l2ZW4nLCBsYWJlbDogJ0dpdmVuJyB9LFxuICAgICAgeyBpZDogJ3JfbGluZWFyX3BhaXInLCBsYWJlbDogJ0xpbmVhciBQYWlyIFBvc3R1bGF0ZScgfSxcbiAgICAgIHsgaWQ6ICdyX3ZlcnRpY2FsJywgbGFiZWw6ICdWZXJ0aWNhbCBBbmdsZXMgVGhlb3JlbScgfSxcbiAgICAgIHsgaWQ6ICdyX2FuZ2xlX2FkZCcsIGxhYmVsOiAnQW5nbGUgQWRkaXRpb24gUG9zdHVsYXRlJyB9LFxuICAgICAgeyBpZDogJ3JfZGVmX21pZCcsIGxhYmVsOiAnRGVmaW5pdGlvbiBvZiBNaWRwb2ludCcgfSxcbiAgICAgIHsgaWQ6ICdyX3NlZ19hZGQnLCBsYWJlbDogJ1NlZ21lbnQgQWRkaXRpb24gUG9zdHVsYXRlJyB9XG4gICAgXSxcbiAgICBkaWFncmFtU3ZnOiBgXG4gICAgICA8c3ZnIHZpZXdCb3g9XCIwIDAgMjQwIDExMFwiIHhtbG5zPVwiaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmdcIj5cbiAgICAgICAgPCEtLSBMaW5lIEFCIC0tPlxuICAgICAgICA8bGluZSB4MT1cIjIyXCIgeTE9XCI1NVwiIHgyPVwiMjE4XCIgeTI9XCI1NVwiIHN0cm9rZT1cIiMzMjRhNWVcIiBzdHJva2Utd2lkdGg9XCIyLjhcIi8+XG4gICAgICAgIDwhLS0gTGluZSBDRCAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCI3MlwiIHkxPVwiMTRcIiB4Mj1cIjE2OFwiIHkyPVwiOTZcIiBzdHJva2U9XCIjMzI0YTVlXCIgc3Ryb2tlLXdpZHRoPVwiMi44XCIvPlxuICAgICAgICA8IS0tIFJheSBPRSBpbnNpZGUgQk9EIC0tPlxuICAgICAgICA8bGluZSB4MT1cIjEyMFwiIHkxPVwiNTVcIiB4Mj1cIjIwNVwiIHkyPVwiODZcIiBzdHJva2U9XCIjYzk4ZTIyXCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjQsMlwiLz5cbiAgICAgICAgPCEtLSBBbmdsZSBhcmNzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTSA5NiA1NSBBIDI0IDI0IDAgMCAwIDEzOCA3MVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzhjNjMxOFwiIHN0cm9rZS13aWR0aD1cIjEuOFwiLz5cbiAgICAgICAgPHBhdGggZD1cIk0gMTQ4IDU1IEEgMjggMjggMCAwIDEgMTQ0IDY1XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjYzk4ZTIyXCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIvPlxuICAgICAgICA8IS0tIENlbnRlciBPIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMTIwXCIgY3k9XCI1NVwiIHI9XCIzLjhcIiBmaWxsPVwiIzI3MjIxYlwiLz5cbiAgICAgICAgPCEtLSBMYWJlbHMgLS0+XG4gICAgICAgIDx0ZXh0IHg9XCIxNlwiIHk9XCI1OVwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXNpemU9XCIxM1wiIGZpbGw9XCIjMjcyMjFiXCI+QTwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjIyM1wiIHk9XCI1OVwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXNpemU9XCIxM1wiIGZpbGw9XCIjMjcyMjFiXCI+QjwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjY0XCIgeT1cIjE4XCIgZm9udC1mYW1pbHk9XCJTcGVjdHJhbCwgc2VyaWZcIiBmb250LXdlaWdodD1cIjcwMFwiIGZvbnQtc2l6ZT1cIjEzXCIgZmlsbD1cIiMyNzIyMWJcIj5DPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMTcxXCIgeT1cIjEwMlwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXNpemU9XCIxM1wiIGZpbGw9XCIjMjcyMjFiXCI+RDwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjIwOFwiIHk9XCI5MlwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXNpemU9XCIxM1wiIGZpbGw9XCIjOGM2MzE4XCI+RTwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjEyMlwiIHk9XCI0N1wiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXNpemU9XCIxMlwiIGZpbGw9XCIjMjcyMjFiXCI+TzwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjg2XCIgeT1cIjgwXCIgZm9udC1mYW1pbHk9XCJTcGVjdHJhbCwgc2VyaWZcIiBmb250LXdlaWdodD1cIjcwMFwiIGZvbnQtc2l6ZT1cIjEyXCIgZmlsbD1cIiM4YzYzMThcIj4xMTBcdTAwQjA8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxNjRcIiB5PVwiNjhcIiBmb250LWZhbWlseT1cIlNwZWN0cmFsLCBzZXJpZlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZm9udC1zaXplPVwiMTFcIiBmaWxsPVwiIzhjNjMxOFwiPjQwXHUwMEIwPC90ZXh0PlxuICAgICAgPC9zdmc+XG4gICAgYFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgcm9tYW46ICdJSUknLFxuICAgIHRpdGxlOiAnSUlJLiBQYXJhbGxlbCBMaW5lcycsXG4gICAgdG9waWM6ICdUcmFuc3ZlcnNhbHMgJiBUcmFuc2l0aXZlIFByb3BlcnR5JyxcbiAgICBnaXZlblRleHQ6ICdcdTIxMTMgXHUyMjI1IG07IG1cdTIyMjAxID0gNjVcdTAwQjAnLFxuICAgIHByb3ZlVGV4dDogJ21cdTIyMjA0ID0gNjVcdTAwQjAnLFxuICAgIHN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczNfZ2l2ZW4nLFxuICAgICAgICBzdGF0ZW1lbnQ6ICdcdTIxMTMgXHUyMjI1IG07IG1cdTIyMjAxID0gNjVcdTAwQjAnLFxuICAgICAgICBjb3JyZWN0UmVhc29uSWQ6ICdyX2dpdmVuJyxcbiAgICAgICAgcHJlcmVxczogW10sXG4gICAgICAgIGhpbnRUZXh0OiAnU3RhcnQgYnkgcGxhY2luZyB0aGUgR2l2ZW4gcGFyYWxsZWwgbGluZXMgYW5kIGFuZ2xlIG1lYXN1cmUuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzM19jb3JyJyxcbiAgICAgICAgc3RhdGVtZW50OiAnXHUyMjIwMSBcdTIyNDUgXHUyMjIwNScsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3JfY29ycl9hbmdsZXMnLFxuICAgICAgICBwcmVyZXFzOiBbJ3MzX2dpdmVuJ10sXG4gICAgICAgIGhpbnRUZXh0OiAnXHUyMjIwMSBhbmQgXHUyMjIwNSBzaXQgaW4gbWF0Y2hpbmcgcG9zaXRpb25zIG9uIHBhcmFsbGVsIGxpbmVzIFx1MjExMyBhbmQgbSAoQ29ycmVzcG9uZGluZyBBbmdsZXMpLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczNfYWx0JyxcbiAgICAgICAgc3RhdGVtZW50OiAnXHUyMjIwNSBcdTIyNDUgXHUyMjIwNCcsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3JfYWx0X2ludCcsXG4gICAgICAgIHByZXJlcXM6IFsnczNfZ2l2ZW4nXSxcbiAgICAgICAgaGludFRleHQ6ICdcdTIyMjA1IGFuZCBcdTIyMjA0IGxpZSBvbiBvcHBvc2l0ZSBzaWRlcyBvZiB0cmFuc3ZlcnNhbCB0IGJldHdlZW4gXHUyMTEzIGFuZCBtIChBbHRlcm5hdGUgSW50ZXJpb3IgQW5nbGVzKS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MzX3RyYW5zJyxcbiAgICAgICAgc3RhdGVtZW50OiAnbVx1MjIyMDQgPSA2NVx1MDBCMCcsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3JfdHJhbnNpdGl2ZScsXG4gICAgICAgIHByZXJlcXM6IFsnczNfY29ycicsICdzM19hbHQnXSxcbiAgICAgICAgaGludFRleHQ6ICdMaW5rIFx1MjIyMDEgXHUyMjQ1IFx1MjIyMDUgYW5kIFx1MjIyMDUgXHUyMjQ1IFx1MjIyMDQgd2l0aCBtXHUyMjIwMSA9IDY1XHUwMEIwIHVzaW5nIFRyYW5zaXRpdmUgLyBTdWJzdGl0dXRpb24uJ1xuICAgICAgfVxuICAgIF0sXG4gICAgcmVhc29uczogW1xuICAgICAgeyBpZDogJ3JfZ2l2ZW4nLCBsYWJlbDogJ0dpdmVuJyB9LFxuICAgICAgeyBpZDogJ3JfY29ycl9hbmdsZXMnLCBsYWJlbDogJ0NvcnJlc3BvbmRpbmcgQW5nbGVzJyB9LFxuICAgICAgeyBpZDogJ3JfYWx0X2ludCcsIGxhYmVsOiAnQWx0ZXJuYXRlIEludGVyaW9yIEFuZ2xlcycgfSxcbiAgICAgIHsgaWQ6ICdyX3RyYW5zaXRpdmUnLCBsYWJlbDogJ1RyYW5zaXRpdmUgLyBTdWJzdGl0dXRpb24nIH0sXG4gICAgICB7IGlkOiAncl9saW5lYXJfcGFpcicsIGxhYmVsOiAnTGluZWFyIFBhaXIgUG9zdHVsYXRlJyB9LFxuICAgICAgeyBpZDogJ3JfcmVmbGV4aXZlJywgbGFiZWw6ICdSZWZsZXhpdmUgUHJvcGVydHknIH1cbiAgICBdLFxuICAgIGRpYWdyYW1Tdmc6IGBcbiAgICAgIDxzdmcgdmlld0JveD1cIjAgMCAyNDAgMTEwXCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiPlxuICAgICAgICA8IS0tIFBhcmFsbGVsIGxpbmUgbCAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCIyMlwiIHkxPVwiMzRcIiB4Mj1cIjIxOFwiIHkyPVwiMzRcIiBzdHJva2U9XCIjMzI0YTVlXCIgc3Ryb2tlLXdpZHRoPVwiMi44XCIvPlxuICAgICAgICA8IS0tIFBhcmFsbGVsIGxpbmUgbSAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCIyMlwiIHkxPVwiNzhcIiB4Mj1cIjIxOFwiIHkyPVwiNzhcIiBzdHJva2U9XCIjMzI0YTVlXCIgc3Ryb2tlLXdpZHRoPVwiMi44XCIvPlxuICAgICAgICA8IS0tIFBhcmFsbGVsIGFycm93cyAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0gMTg4IDMwIEwgMTk2IDM0IEwgMTg4IDM4XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjYzk4ZTIyXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz5cbiAgICAgICAgPHBhdGggZD1cIk0gMTg4IDc0IEwgMTk2IDc4IEwgMTg4IDgyXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjYzk4ZTIyXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz5cbiAgICAgICAgPCEtLSBUcmFuc3ZlcnNhbCB0IC0tPlxuICAgICAgICA8bGluZSB4MT1cIjg4XCIgeTE9XCI4XCIgeDI9XCIxNTJcIiB5Mj1cIjEwNFwiIHN0cm9rZT1cIiM4YzYzMThcIiBzdHJva2Utd2lkdGg9XCIyLjZcIi8+XG4gICAgICAgIDwhLS0gTGluZSBuYW1lcyAtLT5cbiAgICAgICAgPHRleHQgeD1cIjIwOFwiIHk9XCIyOFwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXN0eWxlPVwiaXRhbGljXCIgZm9udC1zaXplPVwiMTRcIiBmaWxsPVwiIzMyNGE1ZVwiPlx1MjExMzwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjIwNlwiIHk9XCI3MlwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXN0eWxlPVwiaXRhbGljXCIgZm9udC1zaXplPVwiMTRcIiBmaWxsPVwiIzMyNGE1ZVwiPm08L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCI3NlwiIHk9XCIxOFwiIGZvbnQtZmFtaWx5PVwiU3BlY3RyYWwsIHNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LXN0eWxlPVwiaXRhbGljXCIgZm9udC1zaXplPVwiMTNcIiBmaWxsPVwiIzhjNjMxOFwiPnQ8L3RleHQ+XG4gICAgICAgIDwhLS0gQW5nbGUgbGFiZWxzIC0tPlxuICAgICAgICA8dGV4dCB4PVwiODZcIiB5PVwiMjhcIiBmb250LWZhbWlseT1cIlNwZWN0cmFsLCBzZXJpZlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZm9udC1zaXplPVwiMTNcIiBmaWxsPVwiI2I4M2EyZFwiPlx1MjIyMDE8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxMjVcIiB5PVwiNDlcIiBmb250LWZhbWlseT1cIlNwZWN0cmFsLCBzZXJpZlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZm9udC1zaXplPVwiMTNcIiBmaWxsPVwiIzJlNmU0ZVwiPlx1MjIyMDQ8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxMTJcIiB5PVwiNzJcIiBmb250LWZhbWlseT1cIlNwZWN0cmFsLCBzZXJpZlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZm9udC1zaXplPVwiMTNcIiBmaWxsPVwiIzhjNjMxOFwiPlx1MjIyMDU8L3RleHQ+XG4gICAgICA8L3N2Zz5cbiAgICBgXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICByb21hbjogJ0lWJyxcbiAgICB0aXRsZTogJ0lWLiBUcmlhbmdsZSBDb25ncnVlbmNlJyxcbiAgICB0b3BpYzogJ1JlZmxleGl2ZSBQcm9wZXJ0eSAmIFNBUyBDb25ncnVlbmNlJyxcbiAgICBnaXZlblRleHQ6ICdBQiBcdTIyMjUgQ0Q7IEFCIFx1MjI0NSBDRCcsXG4gICAgcHJvdmVUZXh0OiAnXHUyNUIzQUJEIFx1MjI0NSBcdTI1QjNDREInLFxuICAgIHN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczRfZ2l2ZW4nLFxuICAgICAgICBzdGF0ZW1lbnQ6ICdBQiBcdTIyMjUgQ0Q7IEFCIFx1MjI0NSBDRCcsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3JfZ2l2ZW4nLFxuICAgICAgICBwcmVyZXFzOiBbXSxcbiAgICAgICAgaGludFRleHQ6ICdCZWdpbiB3aXRoIHRoZSBHaXZlbiBwYXJhbGxlbCBhbmQgY29uZ3J1ZW50IHNpZGVzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczRfYWx0JyxcbiAgICAgICAgc3RhdGVtZW50OiAnXHUyMjIwQUJEIFx1MjI0NSBcdTIyMjBDREInLFxuICAgICAgICBjb3JyZWN0UmVhc29uSWQ6ICdyX2FsdF9pbnQnLFxuICAgICAgICBwcmVyZXFzOiBbJ3M0X2dpdmVuJ10sXG4gICAgICAgIGhpbnRUZXh0OiAnRGlhZ29uYWwgQkQgY3V0cyBwYXJhbGxlbCBzaWRlcyBBQiBcdTIyMjUgQ0QsIGdpdmluZyBBbHRlcm5hdGUgSW50ZXJpb3IgQW5nbGVzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczRfcmVmbCcsXG4gICAgICAgIHN0YXRlbWVudDogJ0JEIFx1MjI0NSBCRCcsXG4gICAgICAgIGNvcnJlY3RSZWFzb25JZDogJ3JfcmVmbGV4aXZlJyxcbiAgICAgICAgcHJlcmVxczogWydzNF9naXZlbiddLFxuICAgICAgICBoaW50VGV4dDogJ0JvdGggdHJpYW5nbGVzIHNoYXJlIGRpYWdvbmFsIEJEIFx1MjAxNCBqdXN0aWZ5IHdpdGggdGhlIFJlZmxleGl2ZSBQcm9wZXJ0eS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3M0X3NhcycsXG4gICAgICAgIHN0YXRlbWVudDogJ1x1MjVCM0FCRCBcdTIyNDUgXHUyNUIzQ0RCJyxcbiAgICAgICAgY29ycmVjdFJlYXNvbklkOiAncl9zYXMnLFxuICAgICAgICBwcmVyZXFzOiBbJ3M0X2dpdmVuJywgJ3M0X2FsdCcsICdzNF9yZWZsJ10sXG4gICAgICAgIGhpbnRUZXh0OiAnVHdvIHNpZGVzIGFuZCB0aGUgaW5jbHVkZWQgYW5nbGUgbWF0Y2g6IFNBUyBDb25ncnVlbmNlIFBvc3R1bGF0ZSEnXG4gICAgICB9XG4gICAgXSxcbiAgICByZWFzb25zOiBbXG4gICAgICB7IGlkOiAncl9naXZlbicsIGxhYmVsOiAnR2l2ZW4nIH0sXG4gICAgICB7IGlkOiAncl9hbHRfaW50JywgbGFiZWw6ICdBbHRlcm5hdGUgSW50ZXJpb3IgQW5nbGVzJyB9LFxuICAgICAgeyBpZDogJ3JfcmVmbGV4aXZlJywgbGFiZWw6ICdSZWZsZXhpdmUgUHJvcGVydHknIH0sXG4gICAgICB7IGlkOiAncl9zYXMnLCBsYWJlbDogJ1NBUyBDb25ncnVlbmNlIFBvc3R1bGF0ZScgfSxcbiAgICAgIHsgaWQ6ICdyX3ZlcnRpY2FsJywgbGFiZWw6ICdWZXJ0aWNhbCBBbmdsZXMgVGhlb3JlbScgfSxcbiAgICAgIHsgaWQ6ICdyX2FzYScsIGxhYmVsOiAnQVNBIENvbmdydWVuY2UgUG9zdHVsYXRlJyB9XG4gICAgXSxcbiAgICBkaWFncmFtU3ZnOiBgXG4gICAgICA8c3ZnIHZpZXdCb3g9XCIwIDAgMjQwIDExMFwiIHhtbG5zPVwiaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmdcIj5cbiAgICAgICAgPCEtLSBQYXJhbGxlbG9ncmFtIEFCQ0Qgd2l0aCBkaWFnb25hbCBCRCAtLT5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNTYsMjIgMTg0LDIyIDE1NCw4OCAyNiw4OFwiIGZpbGw9XCJyZ2JhKDIxMiwxNjEsNTYsMC4xMilcIiBzdHJva2U9XCIjMzI0YTVlXCIgc3Ryb2tlLXdpZHRoPVwiMi42XCIvPlxuICAgICAgICA8IS0tIFNoYXJlZCBkaWFnb25hbCBCRCAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCIxODRcIiB5MT1cIjIyXCIgeDI9XCIyNlwiIHkyPVwiODhcIiBzdHJva2U9XCIjYzk4ZTIyXCIgc3Ryb2tlLXdpZHRoPVwiMi44XCIvPlxuICAgICAgICA8IS0tIFRpY2sgbWFya3Mgb24gQUIgYW5kIENEIC0tPlxuICAgICAgICA8bGluZSB4MT1cIjEyMFwiIHkxPVwiMTZcIiB4Mj1cIjEyMFwiIHkyPVwiMjhcIiBzdHJva2U9XCIjYjgzYTJkXCIgc3Ryb2tlLXdpZHRoPVwiMi40XCIvPlxuICAgICAgICA8bGluZSB4MT1cIjkwXCIgeTE9XCI4MlwiIHgyPVwiOTBcIiB5Mj1cIjk0XCIgc3Ryb2tlPVwiI2I4M2EyZFwiIHN0cm9rZS13aWR0aD1cIjIuNFwiLz5cbiAgICAgICAgPCEtLSBWZXJ0aWNlcyAtLT5cbiAgICAgICAgPHRleHQgeD1cIjQ2XCIgeT1cIjIwXCIgZm9udC1mYW1pbHk9XCJTcGVjdHJhbCwgc2VyaWZcIiBmb250LXdlaWdodD1cIjcwMFwiIGZvbnQtc2l6ZT1cIjE0XCIgZmlsbD1cIiMyNzIyMWJcIj5BPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMTkwXCIgeT1cIjIwXCIgZm9udC1mYW1pbHk9XCJTcGVjdHJhbCwgc2VyaWZcIiBmb250LXdlaWdodD1cIjcwMFwiIGZvbnQtc2l6ZT1cIjE0XCIgZmlsbD1cIiMyNzIyMWJcIj5CPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMTYwXCIgeT1cIjk4XCIgZm9udC1mYW1pbHk9XCJTcGVjdHJhbCwgc2VyaWZcIiBmb250LXdlaWdodD1cIjcwMFwiIGZvbnQtc2l6ZT1cIjE0XCIgZmlsbD1cIiMyNzIyMWJcIj5DPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMTVcIiB5PVwiOThcIiBmb250LWZhbWlseT1cIlNwZWN0cmFsLCBzZXJpZlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZm9udC1zaXplPVwiMTRcIiBmaWxsPVwiIzI3MjIxYlwiPkQ8L3RleHQ+XG4gICAgICA8L3N2Zz5cbiAgICBgXG4gIH1cbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7IEJyaWRnZUxheW91dCwgR2FtZVBoYXNlLCBMZXZlbERhdGEsIFNsb3RTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgRGVkdWN0aW9uTGluayB9IGZyb20gJy4uL3NjZW5lcy9CcmlkZ2VTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxudHlwZSBUaWxlS2luZCA9ICdzdGF0ZW1lbnQnIHwgJ3JlYXNvbic7XG5cbmludGVyZmFjZSBTZWxlY3RlZFRpbGUge1xuICBraW5kOiBUaWxlS2luZDtcbiAgaWQ6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIERyYWdTdGF0ZSB7XG4gIGtpbmQ6IFRpbGVLaW5kO1xuICBpZDogc3RyaW5nO1xuICBsYWJlbDogc3RyaW5nO1xuICBwb2ludGVySWQ6IG51bWJlcjtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICBtb3ZlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBPdmVybGF5Q2FsbGJhY2tzIHtcbiAgb25TeW5jQnJpZGdlOiAoXG4gICAgc2xvdENvdW50OiBudW1iZXIsXG4gICAgc2xvdHM6IFNsb3RTdGF0ZVtdLFxuICAgIGxpbmtzOiBEZWR1Y3Rpb25MaW5rW10sXG4gICAgZ29sZGVuQWxsPzogYm9vbGVhblxuICApID0+IHZvaWQ7XG4gIG9uU25hcEZ4OiAoc2xvdEluZGV4OiBudW1iZXIsIGhhc0xpbmtzOiBib29sZWFuKSA9PiB2b2lkO1xuICBvbldvYmJsZTogKHNsb3RJbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblN0YXJ0Q2FyYXZhblRlc3Q6IChcbiAgICBmYXVsdHlTbG90SW5kZXg6IG51bWJlcixcbiAgICBoYW5kbGVyczoge1xuICAgICAgb25TdWNjZXNzOiAoKSA9PiB2b2lkO1xuICAgICAgb25DcnVtYmxlOiAoZmF1bHR5U2xvdDogbnVtYmVyKSA9PiB2b2lkO1xuICAgICAgb25SZXNldENvbXBsZXRlOiAoKSA9PiB2b2lkO1xuICAgIH1cbiAgKSA9PiB2b2lkO1xuICBvblByb2dyZXNzQ2hhbmdlZDogKGNvbXBsZXRlZExldmVsczogbnVtYmVyW10sIHNjb3JlOiBudW1iZXIsIGN1cnJlbnRMZXZlbDogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3ZlcmxheUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IGJ1czogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIHJlYWRvbmx5IGF1ZGlvOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgcmVhZG9ubHkgY2I6IE92ZXJsYXlDYWxsYmFja3M7XG5cbiAgcHVibGljIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwdWJsaWMgbGV2ZWxJbmRleCA9IDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBjb21wbGV0ZWRMZXZlbHM6IFNldDxudW1iZXI+ID0gbmV3IFNldCgpO1xuICBwdWJsaWMgc2xvdHM6IFNsb3RTdGF0ZVtdID0gW107XG5cbiAgcHJpdmF0ZSBsYXlvdXQ6IEJyaWRnZUxheW91dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkOiBTZWxlY3RlZFRpbGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnOiBEcmFnU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiYW5uZXJUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgZmF1bHR5U2xvdEhpZ2hsaWdodCA9IC0xO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGxheWZpZWxkT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5ZmllbGQtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdvcmtzcGFjZVRyYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3NwYWNlLXRyYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhcmNoU2xvdHNMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmNoLXNsb3RzLWxheWVyJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsZXZlbFBpbGxzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWwtcGlsbHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUtdmFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGludCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRpYWdyYW1UYWJsZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhZ3JhbS10YWJsZXQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVEaWFncmFtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtZGlhZ3JhbScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGxldmVsTmFtZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLW5hbWUtbGFiZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkaWFncmFtU3ZnV3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFncmFtLXN2Zy13cmFwJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2l2ZW5UZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2l2ZW4tdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb3ZlVGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3ZlLXRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc3RhdGVtZW50UG9vbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0ZW1lbnQtcG9vbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYXNvblBvb2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhc29uLXBvb2wnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UZXN0QnJpZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10ZXN0LWJyaWRnZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRyYXlBY3Rpb25IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktYWN0aW9uLWhpbnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZy1naG9zdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0R2FtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVzdWx0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0U3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN1YnRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0Q29tcGxldGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1jb21wbGV0ZWQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0TGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXlMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoYnVzOiBFdmVudEVtaXR0ZXIsIGF1ZGlvOiBHYW1lQXVkaW8sIGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcykge1xuICAgIHRoaXMuYnVzID0gYnVzO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmNiID0gY2FsbGJhY2tzO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcblxuICAgIHRoaXMuYnVzLm9uKCdzY2VuZTpyZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICB0aGlzLmJ0blN0YXJ0R2FtZS5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5TdGFydEdhbWUudGV4dENvbnRlbnQgPSAnQmVnaW4gQnVpbGRpbmcnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ2JyaWRnZTpsYXlvdXQnLCAobGF5b3V0OiBCcmlkZ2VMYXlvdXQpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0ID0gbGF5b3V0O1xuICAgICAgdGhpcy5yZW5kZXJBcmNoU2xvdHMoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBoeWRyYXRlUHJvZ3Jlc3MoY29tcGxldGVkOiBudW1iZXJbXSwgc2NvcmU6IG51bWJlciwgY3VycmVudExldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNvbXBsZXRlZExldmVscyA9IG5ldyBTZXQoY29tcGxldGVkLmZpbHRlcigoaSkgPT4gaSA+PSAwICYmIGkgPCBMRVZFTFMubGVuZ3RoKSk7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHNjb3JlKTtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgTWF0aC5tYXgoMCwgY3VycmVudExldmVsKSk7XG4gICAgdGhpcy5odWRTY29yZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkgJiYgdGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gQWxsb3cgc3RhcnRpbmcgZXZlbiBpZiBjYWxsZWQgcHJvZ3JhbW1hdGljYWxseSByaWdodCBhdCBib290XG4gICAgICB0aGlzLnNjZW5lUmVhZHkgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMudGl0bGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEh1ZC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIHRoaXMucGxheWZpZWxkT3ZlcmxheS5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICB0aGlzLndvcmtzcGFjZVRyYXkuc3R5bGUuZGlzcGxheSA9ICdncmlkJztcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbERhdGEge1xuICAgIHJldHVybiBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIHRoaXMucGhhc2UgPSAnYnVpbGRpbmcnO1xuICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgIHRoaXMuZmF1bHR5U2xvdEhpZ2hsaWdodCA9IC0xO1xuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnNsb3RzID0gbGV2ZWwuc3RlcHMubWFwKChfLCBpZHgpID0+ICh7XG4gICAgICBzbG90SW5kZXg6IGlkeCxcbiAgICAgIHN0YXRlbWVudElkOiBudWxsLFxuICAgICAgcmVhc29uSWQ6IG51bGxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmxldmVsTmFtZUxhYmVsLnRleHRDb250ZW50ID0gbGV2ZWwudGl0bGU7XG4gICAgdGhpcy5kaWFncmFtU3ZnV3JhcC5pbm5lckhUTUwgPSBsZXZlbC5kaWFncmFtU3ZnO1xuICAgIHRoaXMuZ2l2ZW5UZXh0RWwudGV4dENvbnRlbnQgPSBsZXZlbC5naXZlblRleHQ7XG4gICAgdGhpcy5wcm92ZVRleHRFbC50ZXh0Q29udGVudCA9IGxldmVsLnByb3ZlVGV4dDtcbiAgICB0aGlzLmh1ZFNjb3JlVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuXG4gICAgdGhpcy5yZW5kZXJMZXZlbFBpbGxzKCk7XG4gICAgdGhpcy5yZW5kZXJXb3Jrc3BhY2VUaWxlcygpO1xuICAgIHRoaXMuc3luY0JyaWRnZVRvU2NlbmUoZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyQXJjaFNsb3RzKCk7XG4gICAgdGhpcy51cGRhdGVUZXN0QnV0dG9uU3RhdGUoKTtcbiAgICB0aGlzLmhpZGVCYW5uZXIoKTtcblxuICAgIHRoaXMuY2Iub25Qcm9ncmVzc0NoYW5nZWQoQXJyYXkuZnJvbSh0aGlzLmNvbXBsZXRlZExldmVscyksIHRoaXMuc2NvcmUsIHRoaXMubGV2ZWxJbmRleCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRDdXJyZW50TGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnY3J1bWJsaW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xhdHRlcicpO1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgdGhpcy5zaG93QmFubmVyKCdNYXJibGUgYmxvY2tzIHJldHVybmVkIHRvIHlvdXIgd29ya3NwYWNlLicsICdpbmZvJywgMjIwMCk7XG4gIH1cblxuICBwdWJsaWMgYXV0b1NvbHZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGRpbmcnKSByZXR1cm47XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuc2xvdHMgPSBsZXZlbC5zdGVwcy5tYXAoKHN0ZXAsIGkpID0+ICh7XG4gICAgICBzbG90SW5kZXg6IGksXG4gICAgICBzdGF0ZW1lbnRJZDogc3RlcC5pZCxcbiAgICAgIHJlYXNvbklkOiBzdGVwLmNvcnJlY3RSZWFzb25JZFxuICAgIH0pKTtcbiAgICB0aGlzLnNlbGVjdGVkID0gbnVsbDtcbiAgICB0aGlzLmZhdWx0eVNsb3RIaWdobGlnaHQgPSAtMTtcbiAgICB0aGlzLnJlbmRlcldvcmtzcGFjZVRpbGVzKCk7XG4gICAgdGhpcy5zeW5jQnJpZGdlVG9TY2VuZShmYWxzZSk7XG4gICAgdGhpcy5yZW5kZXJBcmNoU2xvdHMoKTtcbiAgICB0aGlzLnVwZGF0ZVRlc3RCdXR0b25TdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNob3dIaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGRpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIC8vIENsZWFyIHByZXZpb3VzIGhpbnQgZ2xvd3NcbiAgICB0aGlzLmNsZWFyVGlsZUhpZ2hsaWdodHMoKTtcblxuICAgIC8vIDEuIEZpbmQgZmlyc3QgZW1wdHkgc3RhdGVtZW50IHNsb3QgYW5kIHN1Z2dlc3QgYSB2YWxpZCBuZXh0IHN0YXRlbWVudFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKCF0aGlzLnNsb3RzW2ldLnN0YXRlbWVudElkKSB7XG4gICAgICAgIGNvbnN0IHBsYWNlZEJlZm9yZSA9IG5ldyBTZXQoXG4gICAgICAgICAgdGhpcy5zbG90cy5zbGljZSgwLCBpKS5tYXAoKHMpID0+IHMuc3RhdGVtZW50SWQpLmZpbHRlcihCb29sZWFuKSBhcyBzdHJpbmdbXVxuICAgICAgICApO1xuICAgICAgICBjb25zdCBhbHJlYWR5UGxhY2VkID0gbmV3IFNldChcbiAgICAgICAgICB0aGlzLnNsb3RzLm1hcCgocykgPT4gcy5zdGF0ZW1lbnRJZCkuZmlsdGVyKEJvb2xlYW4pIGFzIHN0cmluZ1tdXG4gICAgICAgICk7XG4gICAgICAgIGNvbnN0IGNhbmRpZGF0ZSA9IGxldmVsLnN0ZXBzLmZpbmQoXG4gICAgICAgICAgKHN0KSA9PiAhYWxyZWFkeVBsYWNlZC5oYXMoc3QuaWQpICYmIHN0LnByZXJlcXMuZXZlcnkoKHApID0+IHBsYWNlZEJlZm9yZS5oYXMocCkpXG4gICAgICAgICk7XG4gICAgICAgIGlmIChjYW5kaWRhdGUpIHtcbiAgICAgICAgICBjb25zdCBlbCA9IHRoaXMuc3RhdGVtZW50UG9vbC5xdWVyeVNlbGVjdG9yKGBbZGF0YS10aWxlLWlkPVwiJHtjYW5kaWRhdGUuaWR9XCJdYCk7XG4gICAgICAgICAgZWw/LmNsYXNzTGlzdC5hZGQoJ2hpbnQtZ2xvdycpO1xuICAgICAgICAgIHRoaXMuc2hvd0Jhbm5lcihgSGludCAoU2xvdCAke2kgKyAxfSk6ICR7Y2FuZGlkYXRlLmhpbnRUZXh0fWAsICdoaW50JywgNDIwMCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gT3RoZXJ3aXNlIGZpbmQgZmlyc3Qgc2xvdCB3aXRoIG1pc3Npbmcgb3IgaW5jb3JyZWN0IHJlYXNvbiBrZXlzdG9uZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbaV07XG4gICAgICBpZiAoIXNsb3Quc3RhdGVtZW50SWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3RlcCA9IGxldmVsLnN0ZXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3Quc3RhdGVtZW50SWQpO1xuICAgICAgaWYgKCFzdGVwKSBjb250aW51ZTtcbiAgICAgIGlmIChzbG90LnJlYXNvbklkICE9PSBzdGVwLmNvcnJlY3RSZWFzb25JZCkge1xuICAgICAgICBjb25zdCBlbCA9IHRoaXMucmVhc29uUG9vbC5xdWVyeVNlbGVjdG9yKGBbZGF0YS10aWxlLWlkPVwiJHtzdGVwLmNvcnJlY3RSZWFzb25JZH1cIl1gKTtcbiAgICAgICAgZWw/LmNsYXNzTGlzdC5hZGQoJ2hpbnQtZ2xvdycpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoYEhpbnQgKFNsb3QgJHtpICsgMX0gUmVhc29uKTogJHtzdGVwLmhpbnRUZXh0fWAsICdoaW50JywgNDQwMCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNob3dCYW5uZXIoJ1lvdXIgcHJvb2YgbG9va3Mgc29saWQgXHUyMDE0IHByZXNzIFRlc3QgQnJpZGdlIHRvIHNlbmQgdGhlIGNhcmF2YW4hJywgJ3N1Y2Nlc3MnLCAzMDAwKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVGVzdEJyaWRnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkaW5nJykgcmV0dXJuO1xuICAgIGlmICghdGhpcy5hcmVBbGxTbG90c0ZpbGxlZCgpKSByZXR1cm47XG5cbiAgICB0aGlzLnBoYXNlID0gJ3Rlc3RpbmcnO1xuICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgIHRoaXMuZmF1bHR5U2xvdEhpZ2hsaWdodCA9IC0xO1xuICAgIHRoaXMuYnRuVGVzdEJyaWRnZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgdGhpcy5idG5UZXN0QnJpZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ3JlYWR5LXB1bHNlJyk7XG4gICAgdGhpcy5yZW5kZXJBcmNoU2xvdHMoKTtcblxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICAvLyBWYWxpZGF0ZSBldmVyeSBzbG90J3MgUmVhc29uIGtleXN0b25lIGFnYWluc3QgaXRzIHBsYWNlZCBTdGF0ZW1lbnRcbiAgICBsZXQgZmF1bHR5U2xvdEluZGV4ID0gLTE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tpXTtcbiAgICAgIGNvbnN0IHN0ZXAgPSBsZXZlbC5zdGVwcy5maW5kKChzKSA9PiBzLmlkID09PSBzbG90LnN0YXRlbWVudElkKTtcbiAgICAgIGlmICghc3RlcCB8fCBzbG90LnJlYXNvbklkICE9PSBzdGVwLmNvcnJlY3RSZWFzb25JZCkge1xuICAgICAgICBmYXVsdHlTbG90SW5kZXggPSBpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3JvbGwnKTtcbiAgICB0aGlzLnNob3dCYW5uZXIoJ0NhcmF2YW4gY3Jvc3NpbmcgXHUyMDE0IHRlc3RpbmcgdGhlIHN0cmVuZ3RoIG9mIHlvdXIgcHJvb2YuLi4nLCAnaW5mbycsIDI1MDApO1xuXG4gICAgdGhpcy5jYi5vblN0YXJ0Q2FyYXZhblRlc3QoZmF1bHR5U2xvdEluZGV4LCB7XG4gICAgICBvblN1Y2Nlc3M6ICgpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVDYXJhdmFuU3VjY2VzcygpO1xuICAgICAgfSxcbiAgICAgIG9uQ3J1bWJsZTogKGJhZFNsb3QpID0+IHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdjcnVtYmxpbmcnO1xuICAgICAgICB0aGlzLmZhdWx0eVNsb3RIaWdobGlnaHQgPSBiYWRTbG90O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NydW1ibGUnKTtcbiAgICAgICAgY29uc3Qgc3RlcCA9IGxldmVsLnN0ZXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuc2xvdHNbYmFkU2xvdF0/LnN0YXRlbWVudElkKTtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAgIGBBcmNoIGNydW1ibGVkIGF0IFN0ZXAgJHtiYWRTbG90ICsgMX0hIFwiJHtzdGVwPy5zdGF0ZW1lbnQgPz8gJ1RoaXMgc3RlcCd9XCIgbmVlZHMgYSBkaWZmZXJlbnQgUmVhc29uIGtleXN0b25lLmAsXG4gICAgICAgICAgJ3dhcm4nLFxuICAgICAgICAgIDM4MDBcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBcmNoU2xvdHMoKTtcbiAgICAgIH0sXG4gICAgICBvblJlc2V0Q29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBmYXVsdHkga2V5c3RvbmUgKGFuZCBhbnkgYmxvY2tzIGZyb20gdGhhdCBmYWlsZWQgc2VnbWVudCkgYmFjayB0byB3b3Jrc3BhY2Ugd2l0aCBhIGNsYXR0ZXJcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGF0dGVyJyk7XG4gICAgICAgIGlmICh0aGlzLmZhdWx0eVNsb3RIaWdobGlnaHQgPj0gMCAmJiB0aGlzLnNsb3RzW3RoaXMuZmF1bHR5U2xvdEhpZ2hsaWdodF0pIHtcbiAgICAgICAgICB0aGlzLnNsb3RzW3RoaXMuZmF1bHR5U2xvdEhpZ2hsaWdodF0ucmVhc29uSWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZmF1bHR5U2xvdEhpZ2hsaWdodCA9IC0xO1xuICAgICAgICB0aGlzLnBoYXNlID0gJ2J1aWxkaW5nJztcbiAgICAgICAgdGhpcy5yZW5kZXJXb3Jrc3BhY2VUaWxlcygpO1xuICAgICAgICB0aGlzLnN5bmNCcmlkZ2VUb1NjZW5lKGZhbHNlKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBcmNoU2xvdHMoKTtcbiAgICAgICAgdGhpcy51cGRhdGVUZXN0QnV0dG9uU3RhdGUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2FyYXZhblN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdmYW5mYXJlJyk7XG4gICAgY29uc3QgbmV3bHlDb21wbGV0ZWQgPSAhdGhpcy5jb21wbGV0ZWRMZXZlbHMuaGFzKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgdGhpcy5jb21wbGV0ZWRMZXZlbHMuYWRkKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgaWYgKG5ld2x5Q29tcGxldGVkKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDI1MCArIHRoaXMubGV2ZWxJbmRleCAqIDUwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgIH1cbiAgICB0aGlzLmh1ZFNjb3JlVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMucmVuZGVyTGV2ZWxQaWxscygpO1xuICAgIHRoaXMuc3luY0JyaWRnZVRvU2NlbmUodHJ1ZSk7XG5cbiAgICBjb25zdCBhbGxEb25lID0gdGhpcy5jb21wbGV0ZWRMZXZlbHMuc2l6ZSA+PSBMRVZFTFMubGVuZ3RoO1xuICAgIHRoaXMucGhhc2UgPSBhbGxEb25lICYmIHRoaXMubGV2ZWxJbmRleCA9PT0gTEVWRUxTLmxlbmd0aCAtIDEgPyAndmljdG9yeScgOiAnbGV2ZWxfY29tcGxldGUnO1xuICAgIHRoaXMuY2Iub25Qcm9ncmVzc0NoYW5nZWQoQXJyYXkuZnJvbSh0aGlzLmNvbXBsZXRlZExldmVscyksIHRoaXMuc2NvcmUsIHRoaXMubGV2ZWxJbmRleCk7XG5cbiAgICB0aGlzLnNob3dCYW5uZXIoJ1Byb29mIFZlcmlmaWVkISBUaGUgY2FyYXZhbiBjcm9zc2VkIHNhZmVseSEnLCAnc3VjY2VzcycsIDI4MDApO1xuXG4gICAgLy8gU2hvdyBjbGFzc2ljYWwgdmljdG9yeSBtb2RhbFxuICAgIHRoaXMucmVzdWx0Q29tcGxldGVkLnRleHRDb250ZW50ID0gYCR7dGhpcy5jb21wbGV0ZWRMZXZlbHMuc2l6ZX0gLyAke0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLnJlc3VsdFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdNYXN0ZXIgb2YgUmVhc29uISc7XG4gICAgICB0aGlzLnJlc3VsdFN1YnRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0V2ZXJ5IHN0b25lIGFyY2ggc3RhbmRzIGZpcm0gYWNyb3NzIHRoZSBjaGFzbS4gWW91IGhhdmUgbWFzdGVyZWQgYWxsIGZvdXIgZ2VvbWV0cmljIHByb29mcyEnO1xuICAgICAgdGhpcy5idG5OZXh0TGV2ZWwudGV4dENvbnRlbnQgPSAnUGxheSBBZ2FpbiBmcm9tIEJyaWRnZSBJJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLmxldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gYEJyaWRnZSAke3RoaXMuZ2V0Q3VycmVudExldmVsKCkucm9tYW59IFByb3ZlbiFgO1xuICAgICAgdGhpcy5yZXN1bHRTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGBZb3VyIGRlZHVjdGl2ZSBwcm9vZiBoZWxkIHRoZSBjYXJhdmFuJ3Mgd2VpZ2h0LiBSZWFkeSBmb3IgJHtMRVZFTFNbbmV4dElkeF0udGl0bGV9P2A7XG4gICAgICB0aGlzLmJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9ICdOZXh0IFByb29mIEJyaWRnZSc7XG4gICAgfVxuXG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0R2FtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blN0YXJ0R2FtZS5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2hvd0hpbnQoKSk7XG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMucmVzZXRDdXJyZW50TGV2ZWwoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ub2dnbGVEaWFncmFtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5kaWFncmFtVGFibGV0LmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcpO1xuICAgICAgdGhpcy5idG5Ub2dnbGVEaWFncmFtLnRleHRDb250ZW50ID0gdGhpcy5kaWFncmFtVGFibGV0LmNsYXNzTGlzdC5jb250YWlucygnY29sbGFwc2VkJylcbiAgICAgICAgPyAnU2hvdydcbiAgICAgICAgOiAnSGlkZSc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRlc3RCcmlkZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRyaWdnZXJUZXN0QnJpZGdlKCkpO1xuXG4gICAgdGhpcy5idG5OZXh0TGV2ZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBjb25zdCBuZXh0SW5kZXggPSB0aGlzLnBoYXNlID09PSAndmljdG9yeScgPyAwIDogKHRoaXMubGV2ZWxJbmRleCArIDEpICUgTEVWRUxTLmxlbmd0aDtcbiAgICAgIHRoaXMubG9hZExldmVsKG5leHRJbmRleCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheUxldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIGRyYWcgbGlzdGVuZXJzIGZvciBzbW9vdGggbW91c2UgKyB0b3VjaCBkcmFnLWFuZC1kcm9wXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlck1vdmUoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4gdGhpcy5oYW5kbGVQb2ludGVyVXAoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlclVwKGUpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxldmVsUGlsbHMoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbFBpbGxzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBsdmwgb2YgTEVWRUxTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2xldmVsLXBpbGwnO1xuICAgICAgaWYgKGx2bC5pbmRleCA9PT0gdGhpcy5sZXZlbEluZGV4KSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAodGhpcy5jb21wbGV0ZWRMZXZlbHMuaGFzKGx2bC5pbmRleCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb21wbGV0ZWQnKTtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGx2bC5yb21hbjtcbiAgICAgIGJ0bi50aXRsZSA9IGx2bC50aXRsZTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnY3J1bWJsaW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMubG9hZExldmVsKGx2bC5pbmRleCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubGV2ZWxQaWxsc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3Jrc3BhY2VUaWxlcygpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgcGxhY2VkU3RhdGVtZW50cyA9IG5ldyBTZXQodGhpcy5zbG90cy5tYXAoKHMpID0+IHMuc3RhdGVtZW50SWQpLmZpbHRlcihCb29sZWFuKSk7XG4gICAgY29uc3QgcGxhY2VkUmVhc29ucyA9IG5ldyBTZXQodGhpcy5zbG90cy5tYXAoKHMpID0+IHMucmVhc29uSWQpLmZpbHRlcihCb29sZWFuKSk7XG5cbiAgICAvLyBEZXRlcm1pbmlzdGljIHNodWZmbGVkIGRpc3BsYXkgb3JkZXIgcGVyIGxldmVsIHNvIHBsYXllciBhY3R1YWxseSByZWFzb25zIGFib3V0IG9yZGVyXG4gICAgY29uc3Qgc2h1ZmZsZWRTdGVwcyA9IFsuLi5sZXZlbC5zdGVwc10uc29ydCgoYSwgYikgPT4ge1xuICAgICAgY29uc3QgaGEgPSB0aGlzLnNpbXBsZUhhc2goYS5pZCArIGxldmVsLmluZGV4KTtcbiAgICAgIGNvbnN0IGhiID0gdGhpcy5zaW1wbGVIYXNoKGIuaWQgKyBsZXZlbC5pbmRleCk7XG4gICAgICByZXR1cm4gaGEgLSBoYjtcbiAgICB9KTtcblxuICAgIHRoaXMuc3RhdGVtZW50UG9vbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHN0ZXAgb2Ygc2h1ZmZsZWRTdGVwcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3Byb29mLXRpbGUgc3RhdGVtZW50LXRpbGUnO1xuICAgICAgaWYgKHBsYWNlZFN0YXRlbWVudHMuaGFzKHN0ZXAuaWQpKSBidG4uY2xhc3NMaXN0LmFkZCgndXNlZCcpO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWQ/LmtpbmQgPT09ICdzdGF0ZW1lbnQnICYmIHRoaXMuc2VsZWN0ZWQuaWQgPT09IHN0ZXAuaWQpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICB9XG4gICAgICBidG4uZGF0YXNldC50aWxlS2luZCA9ICdzdGF0ZW1lbnQnO1xuICAgICAgYnRuLmRhdGFzZXQudGlsZUlkID0gc3RlcC5pZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHN0ZXAuc3RhdGVtZW50O1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+XG4gICAgICAgIHRoaXMuc3RhcnRUaWxlUG9pbnRlcihlLCAnc3RhdGVtZW50Jywgc3RlcC5pZCwgc3RlcC5zdGF0ZW1lbnQpXG4gICAgICApO1xuICAgICAgdGhpcy5zdGF0ZW1lbnRQb29sLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgY29uc3Qgc2h1ZmZsZWRSZWFzb25zID0gWy4uLmxldmVsLnJlYXNvbnNdLnNvcnQoKGEsIGIpID0+IHtcbiAgICAgIGNvbnN0IGhhID0gdGhpcy5zaW1wbGVIYXNoKGEuaWQgKyAncicgKyBsZXZlbC5pbmRleCk7XG4gICAgICBjb25zdCBoYiA9IHRoaXMuc2ltcGxlSGFzaChiLmlkICsgJ3InICsgbGV2ZWwuaW5kZXgpO1xuICAgICAgcmV0dXJuIGhhIC0gaGI7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlYXNvblBvb2wuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCByIG9mIHNodWZmbGVkUmVhc29ucykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3Byb29mLXRpbGUgcmVhc29uLXRpbGUnO1xuICAgICAgaWYgKHBsYWNlZFJlYXNvbnMuaGFzKHIuaWQpKSBidG4uY2xhc3NMaXN0LmFkZCgndXNlZCcpO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWQ/LmtpbmQgPT09ICdyZWFzb24nICYmIHRoaXMuc2VsZWN0ZWQuaWQgPT09IHIuaWQpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICB9XG4gICAgICBidG4uZGF0YXNldC50aWxlS2luZCA9ICdyZWFzb24nO1xuICAgICAgYnRuLmRhdGFzZXQudGlsZUlkID0gci5pZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHIubGFiZWw7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT5cbiAgICAgICAgdGhpcy5zdGFydFRpbGVQb2ludGVyKGUsICdyZWFzb24nLCByLmlkLCByLmxhYmVsKVxuICAgICAgKTtcbiAgICAgIHRoaXMucmVhc29uUG9vbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXJjaFNsb3RzKCk6IHZvaWQge1xuICAgIHRoaXMuYXJjaFNsb3RzTGF5ZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKCF0aGlzLmxheW91dCB8fCB0aGlzLnBoYXNlID09PSAndGl0bGUnKSByZXR1cm47XG5cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGF5b3V0LnNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwdCA9IHRoaXMubGF5b3V0LnNsb3RzW2ldO1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnNsb3RzW2ldO1xuICAgICAgaWYgKCFzdCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2FyY2gtc2xvdC1jYXJkJztcbiAgICAgIGNhcmQuc3R5bGUubGVmdCA9IGAke3B0Lnh9cHhgO1xuICAgICAgY2FyZC5zdHlsZS50b3AgPSBgJHtwdC55fXB4YDtcbiAgICAgIGNhcmQuc3R5bGUud2lkdGggPSBgJHtwdC53aWR0aH1weGA7XG4gICAgICBjYXJkLmRhdGFzZXQuc2xvdEluZGV4ID0gU3RyaW5nKGkpO1xuXG4gICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3Nsb3QtYmFkZ2UnO1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBTdHJpbmcoaSArIDEpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChiYWRnZSk7XG5cbiAgICAgIC8vIFN0YXRlbWVudCBEcm9wIEJveFxuICAgICAgY29uc3Qgc3RtdEJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc3RtdEJveC5jbGFzc05hbWUgPSAnc2xvdC1ib3ggc3RhdGVtZW50LXNsb3QnO1xuICAgICAgc3RtdEJveC5kYXRhc2V0LmRyb3BLaW5kID0gJ3N0YXRlbWVudCc7XG4gICAgICBzdG10Qm94LmRhdGFzZXQuc2xvdEluZGV4ID0gU3RyaW5nKGkpO1xuXG4gICAgICBjb25zdCBwbGFjZWRTdGVwID0gc3Quc3RhdGVtZW50SWRcbiAgICAgICAgPyBsZXZlbC5zdGVwcy5maW5kKChzKSA9PiBzLmlkID09PSBzdC5zdGF0ZW1lbnRJZClcbiAgICAgICAgOiBudWxsO1xuICAgICAgaWYgKHBsYWNlZFN0ZXApIHtcbiAgICAgICAgc3RtdEJveC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgICAgc3RtdEJveC50ZXh0Q29udGVudCA9IHBsYWNlZFN0ZXAuc3RhdGVtZW50O1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xldmVsX2NvbXBsZXRlJyB8fCB0aGlzLnBoYXNlID09PSAndmljdG9yeScpIHtcbiAgICAgICAgICBzdG10Qm94LmNsYXNzTGlzdC5hZGQoJ2xvY2tlZC12YWxpZCcpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdG10Qm94LnRleHRDb250ZW50ID0gJ1N0YXRlbWVudCc7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkPy5raW5kID09PSAnc3RhdGVtZW50Jykge1xuICAgICAgICAgIHN0bXRCb3guY2xhc3NMaXN0LmFkZCgnZHJvcC1yZWFkeScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5mYXVsdHlTbG90SGlnaGxpZ2h0ID09PSBpKSB7XG4gICAgICAgIHN0bXRCb3guY2xhc3NMaXN0LmFkZCgnZmF1bHR5Jyk7XG4gICAgICB9XG5cbiAgICAgIHN0bXRCb3guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZVNsb3RDbGljayhpLCAnc3RhdGVtZW50JykpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChzdG10Qm94KTtcblxuICAgICAgLy8gUmVhc29uIEtleXN0b25lIERyb3AgQm94XG4gICAgICBjb25zdCByZWFzb25Cb3ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJlYXNvbkJveC5jbGFzc05hbWUgPSAnc2xvdC1ib3ggcmVhc29uLXNsb3QnO1xuICAgICAgcmVhc29uQm94LmRhdGFzZXQuZHJvcEtpbmQgPSAncmVhc29uJztcbiAgICAgIHJlYXNvbkJveC5kYXRhc2V0LnNsb3RJbmRleCA9IFN0cmluZyhpKTtcblxuICAgICAgY29uc3QgcGxhY2VkUmVhc29uID0gc3QucmVhc29uSWRcbiAgICAgICAgPyBsZXZlbC5yZWFzb25zLmZpbmQoKHIpID0+IHIuaWQgPT09IHN0LnJlYXNvbklkKVxuICAgICAgICA6IG51bGw7XG4gICAgICBpZiAocGxhY2VkUmVhc29uKSB7XG4gICAgICAgIHJlYXNvbkJveC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgICAgcmVhc29uQm94LnRleHRDb250ZW50ID0gcGxhY2VkUmVhc29uLmxhYmVsO1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xldmVsX2NvbXBsZXRlJyB8fCB0aGlzLnBoYXNlID09PSAndmljdG9yeScpIHtcbiAgICAgICAgICByZWFzb25Cb3guY2xhc3NMaXN0LmFkZCgnbG9ja2VkLXZhbGlkJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJlYXNvbkJveC50ZXh0Q29udGVudCA9ICdSZWFzb24gS2V5c3RvbmUnO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZD8ua2luZCA9PT0gJ3JlYXNvbicpIHtcbiAgICAgICAgICByZWFzb25Cb3guY2xhc3NMaXN0LmFkZCgnZHJvcC1yZWFkeScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5mYXVsdHlTbG90SGlnaGxpZ2h0ID09PSBpKSB7XG4gICAgICAgIHJlYXNvbkJveC5jbGFzc0xpc3QuYWRkKCdmYXVsdHknKTtcbiAgICAgIH1cblxuICAgICAgcmVhc29uQm94LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVTbG90Q2xpY2soaSwgJ3JlYXNvbicpKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQocmVhc29uQm94KTtcblxuICAgICAgdGhpcy5hcmNoU2xvdHNMYXllci5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VGlsZVBvaW50ZXIoXG4gICAgZTogUG9pbnRlckV2ZW50LFxuICAgIGtpbmQ6IFRpbGVLaW5kLFxuICAgIGlkOiBzdHJpbmcsXG4gICAgbGFiZWw6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkaW5nJykgcmV0dXJuO1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICB0aGlzLmRyYWcgPSB7XG4gICAgICBraW5kLFxuICAgICAgaWQsXG4gICAgICBsYWJlbCxcbiAgICAgIHBvaW50ZXJJZDogZS5wb2ludGVySWQsXG4gICAgICBzdGFydFg6IGUuY2xpZW50WCxcbiAgICAgIHN0YXJ0WTogZS5jbGllbnRZLFxuICAgICAgbW92ZWQ6IGZhbHNlXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWcgfHwgZS5wb2ludGVySWQgIT09IHRoaXMuZHJhZy5wb2ludGVySWQpIHJldHVybjtcblxuICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5kcmFnLnN0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZy5zdGFydFk7XG4gICAgaWYgKCF0aGlzLmRyYWcubW92ZWQgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgdGhpcy5kcmFnLm1vdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnRleHRDb250ZW50ID0gdGhpcy5kcmFnLmxhYmVsO1xuICAgICAgdGhpcy5kcmFnR2hvc3QuY2xhc3NOYW1lID0gYHByb29mLXRpbGUgJHtcbiAgICAgICAgdGhpcy5kcmFnLmtpbmQgPT09ICdzdGF0ZW1lbnQnID8gJ3N0YXRlbWVudC10aWxlJyA6ICdyZWFzb24tdGlsZSdcbiAgICAgIH1gO1xuICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUuZGlzcGxheSA9ICdpbmxpbmUtZmxleCc7XG4gICAgICB0aGlzLnNlbGVjdGVkID0geyBraW5kOiB0aGlzLmRyYWcua2luZCwgaWQ6IHRoaXMuZHJhZy5pZCB9O1xuICAgICAgdGhpcy5yZW5kZXJBcmNoU2xvdHMoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnLm1vdmVkKSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWcgfHwgZS5wb2ludGVySWQgIT09IHRoaXMuZHJhZy5wb2ludGVySWQpIHJldHVybjtcbiAgICBjb25zdCBkcmFnID0gdGhpcy5kcmFnO1xuICAgIHRoaXMuZHJhZyA9IG51bGw7XG4gICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUuZGlzcGxheSA9ICdub25lJztcblxuICAgIGlmICghZHJhZy5tb3ZlZCkge1xuICAgICAgLy8gVHJlYXQgYXMgdGFwL2NsaWNrLXRvLXNlbGVjdCAob3IgdG9nZ2xlIG9mZiBpZiBhbHJlYWR5IHNlbGVjdGVkKVxuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWQgJiYgdGhpcy5zZWxlY3RlZC5raW5kID09PSBkcmFnLmtpbmQgJiYgdGhpcy5zZWxlY3RlZC5pZCA9PT0gZHJhZy5pZCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkID0gbnVsbDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWQgPSB7IGtpbmQ6IGRyYWcua2luZCwgaWQ6IGRyYWcuaWQgfTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyV29ya3NwYWNlVGlsZXMoKTtcbiAgICAgIHRoaXMucmVuZGVyQXJjaFNsb3RzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRmluZCBkcm9wIHRhcmdldCB1bmRlciBwb2ludGVyXG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5lbGVtZW50RnJvbVBvaW50KGUuY2xpZW50WCwgZS5jbGllbnRZKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3Qgc2xvdEJveCA9IGVsPy5jbG9zZXN0KCcuc2xvdC1ib3gnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3Qgc2xvdENhcmQgPSBlbD8uY2xvc2VzdCgnLmFyY2gtc2xvdC1jYXJkJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuXG4gICAgaWYgKHNsb3RCb3gpIHtcbiAgICAgIGNvbnN0IHRhcmdldEluZGV4ID0gTnVtYmVyKHNsb3RCb3guZGF0YXNldC5zbG90SW5kZXgpO1xuICAgICAgY29uc3QgZHJvcEtpbmQgPSBzbG90Qm94LmRhdGFzZXQuZHJvcEtpbmQgYXMgVGlsZUtpbmQ7XG4gICAgICBpZiAoZHJvcEtpbmQgPT09IGRyYWcua2luZCkge1xuICAgICAgICB0aGlzLnRyeVBsYWNlVGlsZSh0YXJnZXRJbmRleCwgZHJhZy5raW5kLCBkcmFnLmlkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoc2xvdENhcmQpIHtcbiAgICAgIC8vIEZvcmdpdmluZyBkcm9wOiBpZiBkcm9wcGVkIGFueXdoZXJlIG9uIHRoZSBhcmNoIHNsb3QgY2FyZCwgcGxhY2UgaW50byBtYXRjaGluZyBraW5kIVxuICAgICAgY29uc3QgdGFyZ2V0SW5kZXggPSBOdW1iZXIoc2xvdENhcmQuZGF0YXNldC5zbG90SW5kZXgpO1xuICAgICAgdGhpcy50cnlQbGFjZVRpbGUodGFyZ2V0SW5kZXgsIGRyYWcua2luZCwgZHJhZy5pZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgdGhpcy5yZW5kZXJXb3Jrc3BhY2VUaWxlcygpO1xuICAgIHRoaXMucmVuZGVyQXJjaFNsb3RzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNsb3RDbGljayhzbG90SW5kZXg6IG51bWJlciwga2luZDogVGlsZUtpbmQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkaW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoIXNsb3QpIHJldHVybjtcblxuICAgIC8vIElmIHVzZXIgaGFzIGEgbWF0Y2hpbmcgdGlsZSBzZWxlY3RlZCwgcGxhY2UgaXQhXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWQgJiYgdGhpcy5zZWxlY3RlZC5raW5kID09PSBraW5kKSB7XG4gICAgICB0aGlzLnRyeVBsYWNlVGlsZShzbG90SW5kZXgsIGtpbmQsIHRoaXMuc2VsZWN0ZWQuaWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE90aGVyd2lzZSwgY2xpY2tpbmcgYSBmaWxsZWQgc2xvdCByZXR1cm5zIHRoYXQgdGlsZSBiYWNrIHRvIHRoZSB3b3Jrc3BhY2VcbiAgICBpZiAoa2luZCA9PT0gJ3N0YXRlbWVudCcgJiYgc2xvdC5zdGF0ZW1lbnRJZCkge1xuICAgICAgdGhpcy5yZW1vdmVTdGF0ZW1lbnRGcm9tU2xvdChzbG90SW5kZXgpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3JlYXNvbicgJiYgc2xvdC5yZWFzb25JZCkge1xuICAgICAgc2xvdC5yZWFzb25JZCA9IG51bGw7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJlbmRlcldvcmtzcGFjZVRpbGVzKCk7XG4gICAgICB0aGlzLnN5bmNCcmlkZ2VUb1NjZW5lKGZhbHNlKTtcbiAgICAgIHRoaXMucmVuZGVyQXJjaFNsb3RzKCk7XG4gICAgICB0aGlzLnVwZGF0ZVRlc3RCdXR0b25TdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJ5UGxhY2VUaWxlKHNsb3RJbmRleDogbnVtYmVyLCBraW5kOiBUaWxlS2luZCwgdGlsZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoIXNsb3QpIHJldHVybjtcblxuICAgIGlmIChraW5kID09PSAnc3RhdGVtZW50Jykge1xuICAgICAgY29uc3Qgc3RlcCA9IGxldmVsLnN0ZXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRpbGVJZCk7XG4gICAgICBpZiAoIXN0ZXApIHJldHVybjtcblxuICAgICAgLy8gRGVwZW5kZW5jeSBWYWxpZGF0aW9uOiBjaGVjayBldmVyeSBwcmVyZXF1aXNpdGUgaXMgcGxhY2VkIGluIGFuIEVBUkxJRVIgc2xvdCAoMCAuLiBzbG90SW5kZXgtMSlcbiAgICAgIGNvbnN0IGVhcmxpZXJTdGF0ZW1lbnRzID0gbmV3IFNldChcbiAgICAgICAgdGhpcy5zbG90c1xuICAgICAgICAgIC5zbGljZSgwLCBzbG90SW5kZXgpXG4gICAgICAgICAgLm1hcCgocykgPT4gcy5zdGF0ZW1lbnRJZClcbiAgICAgICAgICAuZmlsdGVyKEJvb2xlYW4pIGFzIHN0cmluZ1tdXG4gICAgICApO1xuXG4gICAgICBjb25zdCBtaXNzaW5nUHJlcmVxcyA9IHN0ZXAucHJlcmVxcy5maWx0ZXIoKHBpZCkgPT4gIWVhcmxpZXJTdGF0ZW1lbnRzLmhhcyhwaWQpKTtcbiAgICAgIGlmIChtaXNzaW5nUHJlcmVxcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIC8vIEFyY2ggd29iYmxlcyAmIGhpZ2hsaWdodHMgbWlzc2luZyBwcmVyZXF1aXNpdGUhXG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnd29iYmxlJyk7XG4gICAgICAgIHRoaXMuY2Iub25Xb2JibGUoc2xvdEluZGV4KTtcblxuICAgICAgICBjb25zdCBtaXNzaW5nU3RlcCA9IGxldmVsLnN0ZXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IG1pc3NpbmdQcmVyZXFzWzBdKTtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAgIGBBcmNoIHdvYmJsZWQhIFN0ZXAgJHtzbG90SW5kZXggKyAxfSByZXF1aXJlcyBcIiR7bWlzc2luZ1N0ZXA/LnN0YXRlbWVudCA/PyAnYW4gZWFybGllciBmYWN0J31cIiBmaXJzdC5gLFxuICAgICAgICAgICd3YXJuJyxcbiAgICAgICAgICAzNjAwXG4gICAgICAgICk7XG5cbiAgICAgICAgLy8gVmlzdWFsIHdvYmJsZSBvbiB0aGUgYXJjaCBzbG90IGNhcmQgKyBoaWdobGlnaHQgbWlzc2luZyBwcmVyZXEgdGlsZSBpbiB0cmF5XG4gICAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFyY2hTbG90c0xheWVyLnF1ZXJ5U2VsZWN0b3IoXG4gICAgICAgICAgYC5hcmNoLXNsb3QtY2FyZFtkYXRhLXNsb3QtaW5kZXg9XCIke3Nsb3RJbmRleH1cIl1gXG4gICAgICAgICk7XG4gICAgICAgIGNhcmQ/LmNsYXNzTGlzdC5yZW1vdmUoJ3dvYmJsZScpO1xuICAgICAgICB2b2lkIChjYXJkIGFzIEhUTUxFbGVtZW50IHwgbnVsbCk/Lm9mZnNldFdpZHRoO1xuICAgICAgICBjYXJkPy5jbGFzc0xpc3QuYWRkKCd3b2JibGUnKTtcblxuICAgICAgICB0aGlzLmhpZ2hsaWdodFByZXJlcXVpc2l0ZShtaXNzaW5nUHJlcmVxc1swXSk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgICB0aGlzLnJlbmRlcldvcmtzcGFjZVRpbGVzKCk7XG4gICAgICAgIHRoaXMucmVuZGVyQXJjaFNsb3RzKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gVmFsaWQgZGVwZW5kZW5jeSBvcmRlciEgU25hcCBpbnRvIHBsYWNlXG4gICAgICBzbG90LnN0YXRlbWVudElkID0gdGlsZUlkO1xuICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NuYXAnKTtcblxuICAgICAgY29uc3QgaGFzUHJlcmVxcyA9IHN0ZXAucHJlcmVxcy5sZW5ndGggPiAwO1xuICAgICAgaWYgKGhhc1ByZXJlcXMpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjaGltZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5jYi5vblNuYXBGeChzbG90SW5kZXgsIGhhc1ByZXJlcXMpO1xuXG4gICAgICB0aGlzLnJlbmRlcldvcmtzcGFjZVRpbGVzKCk7XG4gICAgICB0aGlzLnN5bmNCcmlkZ2VUb1NjZW5lKGZhbHNlKTtcbiAgICAgIHRoaXMucmVuZGVyQXJjaFNsb3RzKCk7XG4gICAgICB0aGlzLnVwZGF0ZVRlc3RCdXR0b25TdGF0ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQbGFjaW5nIGEgUmVhc29uIGtleXN0b25lXG4gICAgICBzbG90LnJlYXNvbklkID0gdGlsZUlkO1xuICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NuYXAnKTtcbiAgICAgIHRoaXMuY2Iub25TbmFwRngoc2xvdEluZGV4LCBmYWxzZSk7XG5cbiAgICAgIHRoaXMucmVuZGVyV29ya3NwYWNlVGlsZXMoKTtcbiAgICAgIHRoaXMuc3luY0JyaWRnZVRvU2NlbmUoZmFsc2UpO1xuICAgICAgdGhpcy5yZW5kZXJBcmNoU2xvdHMoKTtcbiAgICAgIHRoaXMudXBkYXRlVGVzdEJ1dHRvblN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVTdGF0ZW1lbnRGcm9tU2xvdChzbG90SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJlbW92ZWRJZCA9IHRoaXMuc2xvdHNbc2xvdEluZGV4XS5zdGF0ZW1lbnRJZDtcbiAgICBpZiAoIXJlbW92ZWRJZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuc2xvdHNbc2xvdEluZGV4XS5zdGF0ZW1lbnRJZCA9IG51bGw7XG5cbiAgICAvLyBDYXNjYWRlLXJlbW92ZSBhbnkgbGF0ZXIgc3RhdGVtZW50cyB0aGF0IGRlcGVuZGVkIG9uIHRoZSByZW1vdmVkIHN0YXRlbWVudFxuICAgIGxldCBjaGFuZ2VkID0gdHJ1ZTtcbiAgICBsZXQgY2FzY2FkZWQgPSBmYWxzZTtcbiAgICB3aGlsZSAoY2hhbmdlZCkge1xuICAgICAgY2hhbmdlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHNpZCA9IHRoaXMuc2xvdHNbaV0uc3RhdGVtZW50SWQ7XG4gICAgICAgIGlmICghc2lkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3Qgc3RlcCA9IGxldmVsLnN0ZXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNpZCk7XG4gICAgICAgIGlmICghc3RlcCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGVhcmxpZXIgPSBuZXcgU2V0KFxuICAgICAgICAgIHRoaXMuc2xvdHMuc2xpY2UoMCwgaSkubWFwKChzKSA9PiBzLnN0YXRlbWVudElkKS5maWx0ZXIoQm9vbGVhbikgYXMgc3RyaW5nW11cbiAgICAgICAgKTtcbiAgICAgICAgaWYgKCFzdGVwLnByZXJlcXMuZXZlcnkoKHApID0+IGVhcmxpZXIuaGFzKHApKSkge1xuICAgICAgICAgIHRoaXMuc2xvdHNbaV0uc3RhdGVtZW50SWQgPSBudWxsO1xuICAgICAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgICAgICAgIGNhc2NhZGVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheShjYXNjYWRlZCA/ICdjbGF0dGVyJyA6ICdjbGljaycpO1xuICAgIGlmIChjYXNjYWRlZCkge1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdEZXBlbmRlbnQgYmxvY2tzIHdlcmUgcmV0dXJuZWQgdG8gd29ya3NwYWNlLicsICdpbmZvJywgMjIwMCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJXb3Jrc3BhY2VUaWxlcygpO1xuICAgIHRoaXMuc3luY0JyaWRnZVRvU2NlbmUoZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyQXJjaFNsb3RzKCk7XG4gICAgdGhpcy51cGRhdGVUZXN0QnV0dG9uU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0UHJlcmVxdWlzaXRlKHByZXJlcUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICAvLyBIaWdobGlnaHQgaW4gd29ya3NwYWNlIHRyYXkgaWYgdW5wbGFjZWQsIG9yIGhpZ2hsaWdodCBpdHMgc2xvdCBpZiBwbGFjZWQgbGF0ZXJcbiAgICBjb25zdCB0aWxlID0gdGhpcy5zdGF0ZW1lbnRQb29sLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXRpbGUtaWQ9XCIke3ByZXJlcUlkfVwiXWApO1xuICAgIGlmICh0aWxlICYmICF0aWxlLmNsYXNzTGlzdC5jb250YWlucygndXNlZCcpKSB7XG4gICAgICB0aWxlLmNsYXNzTGlzdC5yZW1vdmUoJ3ByZXJlcS1oaWdobGlnaHQnKTtcbiAgICAgIHZvaWQgKHRpbGUgYXMgSFRNTEVsZW1lbnQpLm9mZnNldFdpZHRoO1xuICAgICAgdGlsZS5jbGFzc0xpc3QuYWRkKCdwcmVyZXEtaGlnaGxpZ2h0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclRpbGVIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50XG4gICAgICAucXVlcnlTZWxlY3RvckFsbCgnLnByb29mLXRpbGUuaGludC1nbG93LCAucHJvb2YtdGlsZS5wcmVyZXEtaGlnaGxpZ2h0JylcbiAgICAgIC5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGludC1nbG93JywgJ3ByZXJlcS1oaWdobGlnaHQnKSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVEZWR1Y3Rpb25MaW5rcygpOiBEZWR1Y3Rpb25MaW5rW10ge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBzbG90QnlTdGF0ZW1lbnQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2lkID0gdGhpcy5zbG90c1tpXS5zdGF0ZW1lbnRJZDtcbiAgICAgIGlmIChzaWQpIHNsb3RCeVN0YXRlbWVudC5zZXQoc2lkLCBpKTtcbiAgICB9XG5cbiAgICBjb25zdCBsaW5rczogRGVkdWN0aW9uTGlua1tdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzaWQgPSB0aGlzLnNsb3RzW2ldLnN0YXRlbWVudElkO1xuICAgICAgaWYgKCFzaWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3RlcCA9IGxldmVsLnN0ZXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNpZCk7XG4gICAgICBpZiAoIXN0ZXApIGNvbnRpbnVlO1xuICAgICAgZm9yIChjb25zdCBwaWQgb2Ygc3RlcC5wcmVyZXFzKSB7XG4gICAgICAgIGNvbnN0IGZyb21JZHggPSBzbG90QnlTdGF0ZW1lbnQuZ2V0KHBpZCk7XG4gICAgICAgIGlmIChmcm9tSWR4ICE9PSB1bmRlZmluZWQgJiYgZnJvbUlkeCA8IGkpIHtcbiAgICAgICAgICBsaW5rcy5wdXNoKHsgZnJvbVNsb3Q6IGZyb21JZHgsIHRvU2xvdDogaSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbGlua3M7XG4gIH1cblxuICBwcml2YXRlIHN5bmNCcmlkZ2VUb1NjZW5lKGdvbGRlbkFsbDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGxpbmtzID0gdGhpcy5jb21wdXRlRGVkdWN0aW9uTGlua3MoKTtcbiAgICB0aGlzLmNiLm9uU3luY0JyaWRnZSh0aGlzLnNsb3RzLmxlbmd0aCwgdGhpcy5zbG90cywgbGlua3MsIGdvbGRlbkFsbCk7XG4gIH1cblxuICBwcml2YXRlIGFyZUFsbFNsb3RzRmlsbGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnNsb3RzLmxlbmd0aCA+IDAgJiYgdGhpcy5zbG90cy5ldmVyeSgocykgPT4gcy5zdGF0ZW1lbnRJZCAmJiBzLnJlYXNvbklkKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGVzdEJ1dHRvblN0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlYWR5ID0gdGhpcy5waGFzZSA9PT0gJ2J1aWxkaW5nJyAmJiB0aGlzLmFyZUFsbFNsb3RzRmlsbGVkKCk7XG4gICAgdGhpcy5idG5UZXN0QnJpZGdlLmRpc2FibGVkID0gIXJlYWR5O1xuICAgIGlmIChyZWFkeSkge1xuICAgICAgdGhpcy5idG5UZXN0QnJpZGdlLmNsYXNzTGlzdC5hZGQoJ3JlYWR5LXB1bHNlJyk7XG4gICAgICB0aGlzLnRyYXlBY3Rpb25IaW50LnRleHRDb250ZW50ID0gJ0JyaWRnZSBhc3NlbWJsZWQhIFNlbmQgdGhlIGNhcmF2YW4uJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5UZXN0QnJpZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ3JlYWR5LXB1bHNlJyk7XG4gICAgICBjb25zdCBmaWxsZWRTdG10cyA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnN0YXRlbWVudElkKS5sZW5ndGg7XG4gICAgICBjb25zdCBmaWxsZWRSZWFzb25zID0gdGhpcy5zbG90cy5maWx0ZXIoKHMpID0+IHMucmVhc29uSWQpLmxlbmd0aDtcbiAgICAgIHRoaXMudHJheUFjdGlvbkhpbnQudGV4dENvbnRlbnQgPSBgJHtmaWxsZWRTdG10c30vJHt0aGlzLnNsb3RzLmxlbmd0aH0gU3RhdGVtZW50cyBcdTAwQjcgJHtmaWxsZWRSZWFzb25zfS8ke3RoaXMuc2xvdHMubGVuZ3RofSBSZWFzb25zYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIodGV4dDogc3RyaW5nLCB0eXBlOiAnaW5mbycgfCAnd2FybicgfCAnc3VjY2VzcycgfCAnaGludCcsIGR1cmF0aW9uTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmJhbm5lclRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9ICd2aXNpYmxlJztcbiAgICBpZiAodHlwZSAhPT0gJ2luZm8nKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QuYWRkKHR5cGUpO1xuICAgIH1cbiAgICB0aGlzLmJhbm5lclRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVCYW5uZXIoKTtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZUJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gIH1cblxuICBwcml2YXRlIHNpbXBsZUhhc2goc3RyOiBzdHJpbmcpOiBudW1iZXIge1xuICAgIGxldCBoID0gMjE2NjEzNjI2MTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ci5sZW5ndGg7IGkrKykge1xuICAgICAgaCBePSBzdHIuY2hhckNvZGVBdChpKTtcbiAgICAgIGggPSBNYXRoLmltdWwoaCwgMTY3Nzc2MTkpO1xuICAgIH1cbiAgICByZXR1cm4gaCA+Pj4gMDtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc25hcCdcbiAgfCAnY2hpbWUnXG4gIHwgJ3dvYmJsZSdcbiAgfCAncm9sbCdcbiAgfCAnY3J1bWJsZSdcbiAgfCAnY2xhdHRlcidcbiAgfCAnZmFuZmFyZSdcbiAgfCAnY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYXJjaF9vZl9yZWFzb25fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2xhc3NpY2FsLm1wMycsXG4gICAgICAgIHNuYXA6ICdhc3NldHMvYXVkaW8vc25hcC53YXYnLFxuICAgICAgICBjaGltZTogJ2Fzc2V0cy9hdWRpby9jaGltZS53YXYnLFxuICAgICAgICB3b2JibGU6ICdhc3NldHMvYXVkaW8vd29iYmxlLndhdicsXG4gICAgICAgIHJvbGw6ICdhc3NldHMvYXVkaW8vcm9sbC53YXYnLFxuICAgICAgICBjcnVtYmxlOiAnYXNzZXRzL2F1ZGlvL2NydW1ibGUud2F2JyxcbiAgICAgICAgY2xhdHRlcjogJ2Fzc2V0cy9hdWRpby9jbGF0dGVyLndhdicsXG4gICAgICAgIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vZmFuZmFyZS53YXYnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9jbGljay53YXYnXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBsb2FkIGlzc3VlcyBpbiByZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVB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
