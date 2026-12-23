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

  // ../tmp/pf-build-phaser-shim-KBvFA9/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-KBvFA9/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/scenarios.ts
  var SCENARIOS = [
    {
      id: "steady-runoff",
      index: 1,
      title: "Steady Spring Runoff",
      subtitle: "Positive inflow accumulation \u2014 tighten your Riemann bounds.",
      a: 0,
      b: 8,
      yMin: -8,
      yMax: 28,
      baseLevel: 380,
      capacity: 1e3,
      safeMin: 220,
      safeMax: 840,
      tolerance: 3.5,
      hasFlowSpikes: false,
      formulaLabel: "r(t) = 12 + 4t \u2212 0.35t^2",
      antiderivativeLabel: "F(t) = 12t + 2t^2 \u2212 (0.35/3)t^3",
      rate: (t) => 12 + 4 * t - 0.35 * t * t,
      antiderivative: (t) => 12 * t + 2 * t * t - 0.35 / 3 * t * t * t,
      secondDerivative: () => -0.7
    },
    {
      id: "tidal-spillway",
      index: 2,
      title: "Tidal Spillway Cycle",
      subtitle: "Signed area: blue fills the basin, amber drains through turbines.",
      a: 0,
      b: 6,
      yMin: -24,
      yMax: 24,
      baseLevel: 540,
      capacity: 1e3,
      safeMin: 220,
      safeMax: 840,
      tolerance: 2.4,
      hasFlowSpikes: false,
      formulaLabel: "r(t) = 18 cos(\u03C0t / 4)",
      antiderivativeLabel: "F(t) = (72/\u03C0) sin(\u03C0t / 4)",
      rate: (t) => 18 * Math.cos(Math.PI / 4 * t),
      antiderivative: (t) => 72 / Math.PI * Math.sin(Math.PI / 4 * t),
      secondDerivative: (t) => -18 * (Math.PI / 4) * (Math.PI / 4) * Math.cos(Math.PI / 4 * t)
    },
    {
      id: "monsoon-gate",
      index: 3,
      title: "Monsoon Gate Release",
      subtitle: "Cubic inflection curve \u2014 deploy the Adaptive Probe to lock r\u2033(t) = 0.",
      a: 0,
      b: 8,
      yMin: -26,
      yMax: 32,
      baseLevel: 490,
      capacity: 1e3,
      safeMin: 220,
      safeMax: 840,
      tolerance: 2,
      hasFlowSpikes: false,
      formulaLabel: "r(t) = 0.5(t \u2212 4)^3 \u2212 5(t \u2212 4) + 5",
      antiderivativeLabel: "F(t) = 0.125(t \u2212 4)^4 \u2212 2.5(t \u2212 4)^2 + 5t",
      rate: (t) => {
        const u = t - 4;
        return 0.5 * u * u * u - 5 * u + 5;
      },
      antiderivative: (t) => {
        const u = t - 4;
        return 0.125 * u * u * u * u - 2.5 * u * u + 5 * t;
      },
      secondDerivative: (t) => 3 * (t - 4)
    },
    {
      id: "harmonic-surge",
      index: 4,
      title: "Harmonic Surge",
      subtitle: "Oscillating sine surges! Lock inflection points to tame approximation error.",
      a: 0,
      b: 9,
      yMin: -30,
      yMax: 44,
      baseLevel: 460,
      capacity: 1e3,
      safeMin: 220,
      safeMax: 840,
      tolerance: 1.8,
      hasFlowSpikes: true,
      formulaLabel: "r(t) = 10 + 20 sin(1.4t) + 10 cos(2.8t)",
      antiderivativeLabel: "F(t) = 10t \u2212 (20/1.4)cos(1.4t) + (10/2.8)sin(2.8t)",
      rate: (t) => 10 + 20 * Math.sin(1.4 * t) + 10 * Math.cos(2.8 * t),
      antiderivative: (t) => 10 * t - 20 / 1.4 * Math.cos(1.4 * t) + 10 / 2.8 * Math.sin(2.8 * t),
      secondDerivative: (t) => -20 * 1.96 * Math.sin(1.4 * t) - 10 * 7.84 * Math.cos(2.8 * t)
    },
    {
      id: "emergency-drawdown",
      index: 5,
      title: "Emergency Sluice Drawdown",
      subtitle: "Deep negative drainage with surge pulses \u2014 monitor the basin low-level gauge!",
      a: 0,
      b: 10,
      yMin: -42,
      yMax: 30,
      baseLevel: 640,
      capacity: 1e3,
      safeMin: 240,
      safeMax: 840,
      tolerance: 1.5,
      hasFlowSpikes: true,
      formulaLabel: "r(t) = \u221222 sin(0.85t) + 12 cos(1.7t) \u2212 5",
      antiderivativeLabel: "F(t) = (22/0.85)cos(0.85t) + (12/1.7)sin(1.7t) \u2212 5t",
      rate: (t) => -22 * Math.sin(0.85 * t) + 12 * Math.cos(1.7 * t) - 5,
      antiderivative: (t) => 22 / 0.85 * Math.cos(0.85 * t) + 12 / 1.7 * Math.sin(1.7 * t) - 5 * t,
      secondDerivative: (t) => 22 * 0.7225 * Math.sin(0.85 * t) - 12 * 2.89 * Math.cos(1.7 * t)
    },
    {
      id: "cascade-resonance",
      index: 6,
      title: "Cascade Resonance Surge",
      subtitle: "Master calibration: multi-harmonic Flow Spikes at tight tolerance.",
      a: 0,
      b: 8,
      yMin: -38,
      yMax: 44,
      baseLevel: 500,
      capacity: 1e3,
      safeMin: 240,
      safeMax: 840,
      tolerance: 1.2,
      hasFlowSpikes: true,
      formulaLabel: "r(t) = 6 + 22 sin(1.8t) \u2212 12 sin(3.6t)",
      antiderivativeLabel: "F(t) = 6t \u2212 (22/1.8)cos(1.8t) + (12/3.6)cos(3.6t)",
      rate: (t) => 6 + 22 * Math.sin(1.8 * t) - 12 * Math.sin(3.6 * t),
      antiderivative: (t) => 6 * t - 22 / 1.8 * Math.cos(1.8 * t) + 12 / 3.6 * Math.cos(3.6 * t),
      secondDerivative: (t) => -22 * 3.24 * Math.sin(1.8 * t) + 12 * 12.96 * Math.sin(3.6 * t)
    }
  ];

  // src/scenes/DamScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/systems/calculus.ts
  function findInflectionPoints(scenario) {
    const { a, b, secondDerivative } = scenario;
    const steps = 400;
    const dt = (b - a) / steps;
    const roots = [];
    let prevT = a + 1e-4;
    let prevVal = secondDerivative(prevT);
    for (let i = 1; i < steps; i++) {
      const currT = a + i * dt;
      const currVal = secondDerivative(currT);
      if (prevVal === 0) {
        roots.push(prevT);
      } else if (prevVal < 0 && currVal > 0 || prevVal > 0 && currVal < 0) {
        let lo = prevT;
        let hi = currT;
        let loVal = prevVal;
        for (let iter = 0; iter < 14; iter++) {
          const mid = 0.5 * (lo + hi);
          const midVal = secondDerivative(mid);
          if (loVal < 0 && midVal < 0 || loVal > 0 && midVal > 0) {
            lo = mid;
            loVal = midVal;
          } else {
            hi = mid;
          }
        }
        const root = 0.5 * (lo + hi);
        if (root > a + 0.08 && root < b - 0.08) {
          if (roots.length === 0 || root - roots[roots.length - 1] > 0.12) {
            roots.push(root);
          }
        }
      }
      prevT = currT;
      prevVal = currVal;
    }
    return roots;
  }
  function buildPartitionKnots(scenario, n, probeActive, inflections) {
    const { a, b } = scenario;
    const count = Math.max(2, Math.min(64, Math.round(n)));
    if (!probeActive || inflections.length === 0) {
      const knots2 = [];
      const dt = (b - a) / count;
      for (let i = 0; i <= count; i++) {
        knots2.push(a + i * dt);
      }
      return knots2;
    }
    const anchors = [a, ...inflections, b];
    const segCount = anchors.length - 1;
    if (count <= segCount) {
      const knots2 = [a];
      for (let i = 1; i < count; i++) {
        const idx = Math.round(i / count * (anchors.length - 1));
        knots2.push(anchors[idx]);
      }
      knots2.push(b);
      return knots2;
    }
    const weights = [];
    let totalWeight = 0;
    for (let s = 0; s < segCount; s++) {
      const x0 = anchors[s];
      const x1 = anchors[s + 1];
      const len = x1 - x0;
      const mid = 0.5 * (x0 + x1);
      const curv = Math.abs(scenario.secondDerivative(mid));
      const w = len * (1 + 0.04 * curv);
      weights.push(w);
      totalWeight += w;
    }
    const alloc = new Array(segCount).fill(1);
    let remaining = count - segCount;
    const fracs = weights.map((w, idx) => {
      const exact = w / totalWeight * remaining;
      const whole = Math.floor(exact);
      alloc[idx] += whole;
      return { idx, frac: exact - whole };
    });
    let used = alloc.reduce((acc, v) => acc + v, 0);
    fracs.sort((p, q) => q.frac - p.frac);
    let k = 0;
    while (used < count && k < fracs.length) {
      alloc[fracs[k].idx] += 1;
      used += 1;
      k += 1;
    }
    const knots = [a];
    for (let s = 0; s < segCount; s++) {
      const x0 = anchors[s];
      const x1 = anchors[s + 1];
      const sub = alloc[s];
      for (let j = 1; j <= sub; j++) {
        knots.push(x0 + (x1 - x0) * j / sub);
      }
    }
    return knots;
  }
  function evaluateRiemann(scenario, method, n, probeActive) {
    const inflections = findInflectionPoints(scenario);
    const knots = buildPartitionKnots(scenario, n, probeActive, inflections);
    const slices = [];
    let sum = 0;
    let lowerBound = 0;
    let upperBound = 0;
    let maxAbsRate = 0;
    for (let i = 0; i < knots.length - 1; i++) {
      const x0 = knots[i];
      const x1 = knots[i + 1];
      const dt = x1 - x0;
      const yLeft = scenario.rate(x0);
      const yRight = scenario.rate(x1);
      const midT = 0.5 * (x0 + x1);
      const yMid = scenario.rate(midT);
      let segMin = Math.min(yLeft, yRight, yMid);
      let segMax = Math.max(yLeft, yRight, yMid);
      const samples = 8;
      for (let s = 1; s < samples; s++) {
        const st = x0 + dt * s / samples;
        const sy = scenario.rate(st);
        if (sy < segMin) segMin = sy;
        if (sy > segMax) segMax = sy;
      }
      lowerBound += segMin * dt;
      upperBound += segMax * dt;
      maxAbsRate = Math.max(maxAbsRate, Math.abs(segMin), Math.abs(segMax));
      let sampleT = x0;
      let sampleY = yLeft;
      let area = 0;
      if (method === "left") {
        sampleT = x0;
        sampleY = yLeft;
        area = yLeft * dt;
      } else if (method === "right") {
        sampleT = x1;
        sampleY = yRight;
        area = yRight * dt;
      } else if (method === "midpoint") {
        sampleT = midT;
        sampleY = yMid;
        area = yMid * dt;
      } else {
        sampleT = midT;
        sampleY = 0.5 * (yLeft + yRight);
        area = 0.5 * (yLeft + yRight) * dt;
      }
      sum += area;
      slices.push({
        x0,
        x1,
        dt,
        yLeft,
        yRight,
        sampleT,
        sampleY,
        area,
        isPositive: area >= 0
      });
    }
    const exactIntegral = scenario.antiderivative(scenario.b) - scenario.antiderivative(scenario.a);
    const absError = Math.abs(sum - exactIntegral);
    const withinTolerance = absError <= scenario.tolerance;
    const avgDt = (scenario.b - scenario.a) / Math.max(1, slices.length);
    return {
      slices,
      sum,
      lowerBound,
      upperBound,
      exactIntegral,
      absError,
      withinTolerance,
      avgDt,
      inflectionPoints: inflections,
      maxAbsRate
    };
  }
  function cumulativeIntegralAt(scenario, t) {
    const clamped = Math.max(scenario.a, Math.min(scenario.b, t));
    return scenario.antiderivative(clamped) - scenario.antiderivative(scenario.a);
  }
  function formatSigned(val, decimals = 1) {
    const sign = val >= 0 ? "+" : "\u2212";
    return `${sign}${Math.abs(val).toFixed(decimals)}`;
  }

  // src/scenes/DamScene.ts
  var DamScene = class extends import_phaser.default.Scene {
    callbacks;
    // Scenario & calculus state
    scenarioIndex = 0;
    method = "left";
    n = 6;
    probeActive = false;
    ftcUnlocked = false;
    evaluation;
    // Animation & simulation timers
    simTime = 0;
    ftcSweep = 0;
    // 0 -> 1 animation when FTC unlocked
    probeScanPhase = 0;
    displayedWaterLevel = 380;
    targetWaterLevel = 380;
    turbineAngle = 0;
    scrubT = null;
    isPointerDownInGraph = false;
    // Display objects
    bgImage;
    bgDim;
    graphGfx;
    basinGfx;
    fxGfx;
    turbineSprite;
    probeSprite;
    // Canvas text labels (crisp engineering readouts anchored inside graph/basin)
    formulaText;
    tolHintText;
    axisYTopText;
    axisYZeroText;
    axisYBotText;
    axisXStartText;
    axisXMidText;
    axisXEndText;
    basinTitleText;
    basinLevelText;
    basinWarnText;
    scrubReadoutText;
    // Layout rects (computed responsively)
    graphRect = new import_phaser.default.Geom.Rectangle(80, 74, 800, 290);
    basinRect = new import_phaser.default.Geom.Rectangle(80, 390, 800, 180);
    // Particles
    bubbles = [];
    droplets = [];
    // Resize handler ref for clean shutdown
    onResizeBound;
    constructor() {
      super({ key: "DamScene" });
      this.evaluation = evaluateRiemann(SCENARIOS[0], this.method, this.n, this.probeActive);
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    getScenario() {
      return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
    }
    getDisplayedWaterLevel() {
      return this.displayedWaterLevel;
    }
    isWarningActive() {
      const s = this.getScenario();
      const outOfSafe = this.targetWaterLevel < s.safeMin || this.targetWaterLevel > s.safeMax;
      const highErr = !this.ftcUnlocked && !this.evaluation.withinTolerance;
      return outOfSafe || highErr || s.hasFlowSpikes && !this.ftcUnlocked;
    }
    preload() {
      if (!this.textures.exists("dam_backdrop")) {
        this.load.image("dam_backdrop", "assets/backgrounds/dam_backdrop.png");
      }
      if (!this.textures.exists("turbine_wheel")) {
        this.load.image("turbine_wheel", "assets/sprites/turbine_wheel.png");
      }
      if (!this.textures.exists("adaptive_probe")) {
        this.load.image("adaptive_probe", "assets/sprites/adaptive_probe.png");
      }
    }
    create() {
      this.scenarioIndex = 0;
      this.method = "left";
      this.n = 6;
      this.probeActive = false;
      this.ftcUnlocked = false;
      this.simTime = 0;
      this.ftcSweep = 0;
      this.probeScanPhase = 0;
      this.scrubT = null;
      this.isPointerDownInGraph = false;
      this.bubbles = [];
      for (let i = 0; i < 22; i++) {
        this.bubbles.push({
          rx: 0.05 + Math.random() * 0.9,
          ry: Math.random(),
          speed: 0.14 + Math.random() * 0.24,
          radius: 1.8 + Math.random() * 2.8
        });
      }
      this.droplets = [];
      this.bgImage = this.add.image(0, 0, "dam_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.bgDim = this.add.graphics().setDepth(1);
      this.graphGfx = this.add.graphics().setDepth(5);
      this.basinGfx = this.add.graphics().setDepth(6);
      this.fxGfx = this.add.graphics().setDepth(8);
      this.turbineSprite = this.add.image(0, 0, "turbine_wheel").setOrigin(0.5, 0.5).setDepth(7);
      this.probeSprite = this.add.image(0, 0, "adaptive_probe").setOrigin(0.5, 0.5).setDepth(10).setVisible(false);
      const monoStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#bae6fd",
        stroke: "#040c18",
        strokeThickness: 3
      };
      const displayStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e0f2fe",
        stroke: "#040c18",
        strokeThickness: 3
      };
      this.formulaText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "13px", fontStyle: "bold", color: "#7dd3fc" }).setDepth(11);
      this.tolHintText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "11px", color: "#cbd5e1" }).setOrigin(1, 0).setDepth(11);
      this.axisYTopText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "11px" }).setOrigin(1, 0.5).setDepth(11);
      this.axisYZeroText = this.add.text(0, 0, "0 L/h", { ...monoStyle, fontSize: "11px", color: "#ffffff" }).setOrigin(1, 0.5).setDepth(11);
      this.axisYBotText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "11px", color: "#fda4af" }).setOrigin(1, 0.5).setDepth(11);
      this.axisXStartText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "11px" }).setOrigin(0, 0).setDepth(11);
      this.axisXMidText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "11px" }).setOrigin(0.5, 0).setDepth(11);
      this.axisXEndText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "11px" }).setOrigin(1, 0).setDepth(11);
      this.basinTitleText = this.add.text(0, 0, "RESERVOIR BASIN", displayStyle).setDepth(11);
      this.basinLevelText = this.add.text(0, 0, "", { ...monoStyle, fontSize: "13px", fontStyle: "bold", color: "#38bdf8" }).setOrigin(1, 0).setDepth(11);
      this.basinWarnText = this.add.text(0, 0, "", { ...displayStyle, fontSize: "12px", color: "#fca5a5" }).setOrigin(0.5, 0).setDepth(11);
      this.scrubReadoutText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#ffffff",
        backgroundColor: "rgba(6, 18, 34, 0.90)",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 1).setDepth(12).setVisible(false);
      this.input.on("pointerdown", (pointer) => {
        if (this.graphRect.contains(pointer.x, pointer.y)) {
          this.isPointerDownInGraph = true;
          this.updateScrubFromPointer(pointer.x);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.graphRect.contains(pointer.x, pointer.y)) {
          this.updateScrubFromPointer(pointer.x);
        } else if (!this.isPointerDownInGraph) {
          this.scrubT = null;
        }
      });
      this.input.on("pointerup", () => {
        this.isPointerDownInGraph = false;
      });
      this.recomputeScenario(true);
      this.updateLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.callbacks?.onReady();
    }
    loadScenario(index) {
      this.scenarioIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
      this.ftcUnlocked = false;
      this.ftcSweep = 0;
      this.probeActive = false;
      this.n = 6;
      this.scrubT = null;
      this.recomputeScenario(true);
      this.callbacks?.onStateChange();
    }
    setMethod(method) {
      if (this.method === method) return;
      this.method = method;
      this.recomputeScenario(false);
      this.callbacks?.onStateChange();
    }
    setPartitionCount(n) {
      const clamped = Math.max(2, Math.min(64, Math.round(n)));
      if (this.n === clamped) return;
      this.n = clamped;
      this.recomputeScenario(false);
      this.callbacks?.onStateChange();
    }
    setProbeActive(active) {
      if (this.probeActive === active) return;
      this.probeActive = active;
      if (active) {
        this.probeScanPhase = 0;
      }
      this.recomputeScenario(false);
      this.callbacks?.onStateChange();
    }
    triggerFtcUnlock() {
      if (this.ftcUnlocked) return;
      this.ftcUnlocked = true;
      this.ftcSweep = 0;
      this.recomputeScenario(false);
      this.callbacks?.onStateChange();
    }
    recomputeScenario(snapWater) {
      const scenario = this.getScenario();
      this.evaluation = evaluateRiemann(scenario, this.method, this.n, this.probeActive);
      const activeNet = this.ftcUnlocked ? this.evaluation.exactIntegral : this.evaluation.sum;
      this.targetWaterLevel = import_phaser.default.Math.Clamp(scenario.baseLevel + activeNet, 20, scenario.capacity);
      if (snapWater) {
        this.displayedWaterLevel = this.targetWaterLevel;
      }
    }
    updateScrubFromPointer(px) {
      const scenario = this.getScenario();
      const padL = 56;
      const padR = 20;
      const plotLeft = this.graphRect.x + padL;
      const plotW = Math.max(10, this.graphRect.width - padL - padR);
      const ratio = import_phaser.default.Math.Clamp((px - plotLeft) / plotW, 0, 1);
      this.scrubT = scenario.a + ratio * (scenario.b - scenario.a);
    }
    updateLayout(width, height) {
      if (!this.bgImage) return;
      const texW = 2048;
      const texH = 1024;
      const scale = Math.max(width / texW, height / texH);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(scale);
      const isShort = height < 460;
      const isCompact = width < 960;
      const topSafe = isShort ? 50 : isCompact ? 62 : 70;
      const bottomSafe = isShort ? 54 : isCompact ? 64 : 74;
      const sidePad = isCompact ? 16 : Math.max(24, Math.min(72, width * 0.055));
      const availW = Math.max(280, width - sidePad * 2);
      const availH = Math.max(200, height - topSafe - bottomSafe);
      const gap = isShort ? 8 : 12;
      const graphH = Math.round(availH * 0.6);
      const basinH = Math.max(82, availH - graphH - gap);
      this.graphRect.setTo(sidePad, topSafe, availW, graphH);
      this.basinRect.setTo(sidePad, topSafe + graphH + gap, availW, basinH);
      const turbineSize = import_phaser.default.Math.Clamp(basinH * 0.54, 42, 92);
      this.turbineSprite.setPosition(this.basinRect.right - turbineSize * 0.66 - 10, this.basinRect.centerY + 6).setDisplaySize(turbineSize, turbineSize);
      const probeSize = import_phaser.default.Math.Clamp(graphH * 0.19, 32, 54);
      this.probeSprite.setDisplaySize(probeSize, probeSize);
      this.bgDim.clear();
      this.bgDim.fillStyle(331034, 0.54);
      this.bgDim.fillRect(0, 0, width, height);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSim(dt);
    }
    stepSim(dt) {
      this.simTime += dt;
      if (this.ftcUnlocked && this.ftcSweep < 1) {
        this.ftcSweep = Math.min(1, this.ftcSweep + dt * 1.35);
      }
      if (this.probeActive) {
        this.probeScanPhase += dt * 0.42;
      }
      const scenario = this.getScenario();
      let desiredLevel = this.targetWaterLevel;
      let instantRate = this.evaluation.sum / Math.max(1, scenario.b - scenario.a);
      if (this.scrubT !== null) {
        const cum = cumulativeIntegralAt(scenario, this.scrubT);
        desiredLevel = import_phaser.default.Math.Clamp(scenario.baseLevel + cum, 20, scenario.capacity);
        instantRate = scenario.rate(this.scrubT);
      }
      this.displayedWaterLevel += (desiredLevel - this.displayedWaterLevel) * Math.min(1, dt * 6.5);
      const spinSpeed = (0.7 + Math.min(5.5, Math.abs(instantRate) * 0.16)) * (instantRate < 0 ? -1.4 : 1);
      this.turbineAngle += spinSpeed * dt;
      if (this.turbineSprite) {
        this.turbineSprite.setRotation(this.turbineAngle);
      }
      for (const b of this.bubbles) {
        b.ry -= b.speed * dt;
        if (b.ry < 0.04) {
          b.ry = 0.96;
          b.rx = 0.04 + Math.random() * 0.92;
        }
      }
      const tankLeft = this.basinRect.x + 48;
      const tankRight = this.basinRect.right - this.turbineSprite.displayWidth - 26;
      const tankTop = this.basinRect.y + 26;
      const tankH = Math.max(40, this.basinRect.height - 34);
      const fillRatio = import_phaser.default.Math.Clamp(this.displayedWaterLevel / scenario.capacity, 0.04, 0.98);
      const waterSurfaceY = tankTop + tankH * (1 - fillRatio);
      if (Math.random() < Math.min(0.85, dt * 28)) {
        if (instantRate >= 0) {
          this.droplets.push({
            x: tankLeft + 4 + Math.random() * 14,
            y: tankTop + 10 + Math.random() * 6,
            vx: 35 + Math.random() * 55,
            vy: 25 + Math.random() * 45,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.35,
            color: 8246268
          });
        } else {
          this.droplets.push({
            x: tankRight - 4,
            y: Math.max(waterSurfaceY + 4, tankTop + tankH * 0.65) + (Math.random() - 0.5) * 14,
            vx: 45 + Math.random() * 65,
            vy: (Math.random() - 0.5) * 35,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.3,
            color: 16498468
          });
        }
      }
      for (let i = this.droplets.length - 1; i >= 0; i--) {
        const d = this.droplets[i];
        d.life += dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 170 * dt;
        if (d.life >= d.maxLife || d.y > tankTop + tankH) {
          this.droplets.splice(i, 1);
        }
      }
      this.renderGraph();
      this.renderBasin(instantRate);
    }
    renderGraph() {
      const g = this.graphGfx;
      const fx = this.fxGfx;
      g.clear();
      fx.clear();
      const scenario = this.getScenario();
      const r = this.graphRect;
      const warning = this.isWarningActive();
      g.fillStyle(398116, 0.88);
      g.fillRoundedRect(r.x, r.y, r.width, r.height, 10);
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 6);
      const borderColor = this.ftcUnlocked ? 3462041 : warning ? 15680580 : 3718648;
      const borderAlpha = this.ftcUnlocked ? 0.85 : warning ? 0.45 + 0.45 * pulse : 0.55;
      g.lineStyle(2, borderColor, borderAlpha);
      g.strokeRoundedRect(r.x, r.y, r.width, r.height, 10);
      const ledColor = this.ftcUnlocked ? 3462041 : warning ? 16722474 : 3718648;
      const ledAlpha = warning && !this.ftcUnlocked ? 0.35 + 0.65 * pulse : 0.85;
      const corners = [
        [r.x + 10, r.y + 10],
        [r.right - 10, r.y + 10],
        [r.x + 10, r.bottom - 10],
        [r.right - 10, r.bottom - 10]
      ];
      for (const [cx, cy] of corners) {
        g.fillStyle(ledColor, ledAlpha * 0.32);
        g.fillCircle(cx, cy, 7);
        g.fillStyle(ledColor, ledAlpha);
        g.fillCircle(cx, cy, 3.2);
      }
      const padL = 56;
      const padR = 20;
      const padT = 30;
      const padB = 26;
      const plotX = r.x + padL;
      const plotY = r.y + padT;
      const plotW = Math.max(40, r.width - padL - padR);
      const plotH = Math.max(40, r.height - padT - padB);
      const mapX = (t) => plotX + (t - scenario.a) / (scenario.b - scenario.a) * plotW;
      const mapY = (y) => plotY + (scenario.yMax - y) / (scenario.yMax - scenario.yMin) * plotH;
      const zeroY = mapY(0);
      g.lineStyle(1, 1981023, 0.45);
      const xTicks = 8;
      for (let i = 0; i <= xTicks; i++) {
        const gx = plotX + plotW * i / xTicks;
        g.lineBetween(gx, plotY, gx, plotY + plotH);
      }
      const yTicks = 4;
      for (let j = 0; j <= yTicks; j++) {
        const gy = plotY + plotH * j / yTicks;
        g.lineBetween(plotX, gy, plotX + plotW, gy);
      }
      const sliceAlphaScale = this.ftcUnlocked ? Math.max(0.18, 1 - this.ftcSweep * 0.82) : 1;
      for (const slice of this.evaluation.slices) {
        const sx0 = mapX(slice.x0);
        const sx1 = mapX(slice.x1);
        const sw = Math.max(1, sx1 - sx0);
        const posColor = 959977;
        const negColor = 16347926;
        const fillCol = slice.isPositive ? posColor : negColor;
        const strokeCol = slice.isPositive ? 8246268 : 16628340;
        if (this.method === "trapezoid") {
          const py0 = mapY(slice.yLeft);
          const py1 = mapY(slice.yRight);
          g.fillStyle(fillCol, 0.36 * sliceAlphaScale);
          g.beginPath();
          g.moveTo(sx0, zeroY);
          g.lineTo(sx0, py0);
          g.lineTo(sx1, py1);
          g.lineTo(sx1, zeroY);
          g.closePath();
          g.fillPath();
          g.lineStyle(1.3, strokeCol, 0.78 * sliceAlphaScale);
          g.beginPath();
          g.moveTo(sx0, zeroY);
          g.lineTo(sx0, py0);
          g.lineTo(sx1, py1);
          g.lineTo(sx1, zeroY);
          g.closePath();
          g.strokePath();
        } else {
          const sy = mapY(slice.sampleY);
          const rectTop = Math.min(zeroY, sy);
          const rectH = Math.abs(zeroY - sy);
          g.fillStyle(fillCol, 0.36 * sliceAlphaScale);
          g.fillRect(sx0, rectTop, sw, rectH);
          g.lineStyle(1.3, strokeCol, 0.78 * sliceAlphaScale);
          g.strokeRect(sx0, rectTop, sw, rectH);
          if (this.n <= 36 && !this.ftcUnlocked) {
            g.fillStyle(16777215, 0.92);
            g.fillCircle(mapX(slice.sampleT), sy, 2.6);
          }
        }
      }
      if (this.ftcUnlocked && this.ftcSweep > 0.01) {
        const sweepEndT = scenario.a + (scenario.b - scenario.a) * this.ftcSweep;
        const segs = 140;
        const stepT = (sweepEndT - scenario.a) / segs;
        for (let i = 0; i < segs; i++) {
          const t0 = scenario.a + i * stepT;
          const t1 = t0 + stepT;
          const y0 = scenario.rate(t0);
          const y1 = scenario.rate(t1);
          const isPos = y0 + y1 >= 0;
          g.fillStyle(isPos ? 3462041 : 16478597, 0.34);
          g.beginPath();
          g.moveTo(mapX(t0), zeroY);
          g.lineTo(mapX(t0), mapY(y0));
          g.lineTo(mapX(t1), mapY(y1));
          g.lineTo(mapX(t1), zeroY);
          g.closePath();
          g.fillPath();
        }
        if (this.ftcSweep < 0.99) {
          const lx = mapX(sweepEndT);
          fx.lineStyle(2.5, 3462041, 0.95);
          fx.lineBetween(lx, plotY, lx, plotY + plotH);
        }
      }
      g.lineStyle(1.8, 14870768, 0.85);
      g.lineBetween(plotX, zeroY, plotX + plotW, zeroY);
      const curveSamples = 180;
      g.lineStyle(5, this.ftcUnlocked ? 3462041 : 3718648, 0.25);
      g.beginPath();
      for (let i = 0; i <= curveSamples; i++) {
        const t = scenario.a + (scenario.b - scenario.a) * i / curveSamples;
        const cx = mapX(t);
        const cy = mapY(scenario.rate(t));
        if (i === 0) g.moveTo(cx, cy);
        else g.lineTo(cx, cy);
      }
      g.strokePath();
      g.lineStyle(2.4, this.ftcUnlocked ? 7268279 : 14742270, 1);
      g.beginPath();
      for (let i = 0; i <= curveSamples; i++) {
        const t = scenario.a + (scenario.b - scenario.a) * i / curveSamples;
        const cx = mapX(t);
        const cy = mapY(scenario.rate(t));
        if (i === 0) g.moveTo(cx, cy);
        else g.lineTo(cx, cy);
      }
      g.strokePath();
      if (this.probeActive) {
        const inflections = this.evaluation.inflectionPoints;
        for (const ip of inflections) {
          const ix = mapX(ip);
          const iy = mapY(scenario.rate(ip));
          fx.lineStyle(1.4, 16498468, 0.65);
          for (let dy = plotY; dy < plotY + plotH; dy += 8) {
            fx.lineBetween(ix, dy, ix, Math.min(plotY + plotH, dy + 4));
          }
          const ringR = 7 + 3 * Math.sin(this.simTime * 5.5 + ip);
          fx.lineStyle(2, 16498468, 0.95);
          fx.strokeCircle(ix, iy, ringR);
          fx.fillStyle(16707722, 1);
          fx.fillCircle(ix, iy, 3);
        }
        const scanRatio = 0.5 - 0.5 * Math.cos(this.probeScanPhase * Math.PI);
        const probeT = scenario.a + scanRatio * (scenario.b - scenario.a);
        const px = mapX(probeT);
        const py = import_phaser.default.Math.Clamp(mapY(scenario.rate(probeT)) - 22, plotY + 12, plotY + plotH - 12);
        this.probeSprite.setVisible(true).setPosition(px, py);
        fx.lineStyle(2, 3718648, 0.55);
        fx.lineBetween(px, py + 10, px, mapY(scenario.rate(probeT)));
      } else {
        this.probeSprite.setVisible(false);
      }
      if (this.scrubT !== null) {
        const sx = mapX(this.scrubT);
        const sy = mapY(scenario.rate(this.scrubT));
        const cum = cumulativeIntegralAt(scenario, this.scrubT);
        fx.lineStyle(1.5, 8246268, 0.85);
        fx.lineBetween(sx, plotY, sx, plotY + plotH);
        fx.fillStyle(3718648, 1);
        fx.fillCircle(sx, sy, 4.5);
        this.scrubReadoutText.setVisible(true).setText(`t=${this.scrubT.toFixed(2)}h | r=${formatSigned(scenario.rate(this.scrubT), 1)} L/h | \u222B=${formatSigned(cum, 1)} L`).setPosition(import_phaser.default.Math.Clamp(sx, plotX + 120, plotX + plotW - 120), plotY + 22);
      } else {
        this.scrubReadoutText.setVisible(false);
      }
      this.formulaText.setText(`${scenario.formulaLabel}   [a=${scenario.a}, b=${scenario.b}]`).setPosition(r.x + 22, r.y + 8);
      const statusCopy = this.ftcUnlocked ? `FTC EXACT: ${formatSigned(this.evaluation.exactIntegral, 2)} L` : this.evaluation.withinTolerance ? `READY \u2014 PRESS LOCK FTC (E)` : `TARGET TOL: \xB1${scenario.tolerance.toFixed(1)} L`;
      this.tolHintText.setText(statusCopy).setColor(this.ftcUnlocked || this.evaluation.withinTolerance ? "#34d399" : "#fbbf24").setPosition(r.right - 22, r.y + 9);
      this.axisYTopText.setText(`+${scenario.yMax}`).setPosition(plotX - 8, plotY + 4);
      this.axisYZeroText.setPosition(plotX - 8, zeroY);
      this.axisYBotText.setText(`${scenario.yMin}`).setPosition(plotX - 8, plotY + plotH - 4);
      this.axisXStartText.setText(`t=${scenario.a}h`).setPosition(plotX, plotY + plotH + 5);
      this.axisXMidText.setText(`t=${((scenario.a + scenario.b) * 0.5).toFixed(1)}h`).setPosition(plotX + plotW * 0.5, plotY + plotH + 5);
      this.axisXEndText.setText(`t=${scenario.b}h`).setPosition(plotX + plotW, plotY + plotH + 5);
    }
    renderBasin(instantRate) {
      const b = this.basinGfx;
      b.clear();
      const scenario = this.getScenario();
      const r = this.basinRect;
      const outOfSafe = this.displayedWaterLevel < scenario.safeMin || this.displayedWaterLevel > scenario.safeMax;
      b.fillStyle(464166, 0.88);
      b.fillRoundedRect(r.x, r.y, r.width, r.height, 10);
      b.lineStyle(2, outOfSafe ? 15680580 : 3718648, outOfSafe ? 0.85 : 0.45);
      b.strokeRoundedRect(r.x, r.y, r.width, r.height, 10);
      const pipeZoneW = 46;
      const turbineZoneW = Math.max(66, this.turbineSprite.displayWidth + 24);
      const tankX = r.x + pipeZoneW;
      const tankY = r.y + 26;
      const tankW = Math.max(100, r.width - pipeZoneW - turbineZoneW);
      const tankH = Math.max(40, r.height - 34);
      b.fillStyle(199703, 0.92);
      b.fillRect(tankX, tankY, tankW, tankH);
      const pipeY = tankY + 8;
      b.fillStyle(3359061, 1);
      b.fillRect(r.x + 8, pipeY, pipeZoneW - 4, 14);
      b.lineStyle(1.5, 6583435, 0.9);
      b.strokeRect(r.x + 8, pipeY, pipeZoneW - 4, 14);
      const fillRatio = import_phaser.default.Math.Clamp(this.displayedWaterLevel / scenario.capacity, 0.04, 0.98);
      const surfaceY = tankY + tankH * (1 - fillRatio);
      if (instantRate >= -0.5) {
        const streamAlpha = import_phaser.default.Math.Clamp(0.35 + Math.abs(instantRate) * 0.03, 0.35, 0.92);
        b.fillStyle(3718648, streamAlpha);
        b.beginPath();
        b.moveTo(tankX, pipeY + 3);
        b.lineTo(tankX + 16, pipeY + 3);
        b.lineTo(tankX + 30, surfaceY + 4);
        b.lineTo(tankX + 6, surfaceY + 4);
        b.closePath();
        b.fillPath();
      }
      const waveSegs = 44;
      const waveAmp = 2.6 + Math.min(4.5, Math.abs(instantRate) * 0.12);
      b.fillStyle(165063, 0.55);
      b.beginPath();
      b.moveTo(tankX, tankY + tankH);
      for (let i = 0; i <= waveSegs; i++) {
        const ratio = i / waveSegs;
        const wx = tankX + ratio * tankW;
        const wy = surfaceY + Math.sin(ratio * Math.PI * 5 + this.simTime * 3.4) * waveAmp * 0.75 + Math.cos(ratio * Math.PI * 9 - this.simTime * 2.2) * (waveAmp * 0.35);
        b.lineTo(wx, import_phaser.default.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
      }
      b.lineTo(tankX + tankW, tankY + tankH);
      b.closePath();
      b.fillPath();
      const waterColor = outOfSafe ? 959977 : 223649;
      b.fillStyle(waterColor, 0.72);
      b.beginPath();
      b.moveTo(tankX, tankY + tankH);
      for (let i = 0; i <= waveSegs; i++) {
        const ratio = i / waveSegs;
        const wx = tankX + ratio * tankW;
        const wy = surfaceY + Math.sin(ratio * Math.PI * 4 - this.simTime * 4.1) * waveAmp + Math.sin(ratio * Math.PI * 11 + this.simTime * 2.8) * (waveAmp * 0.3);
        b.lineTo(wx, import_phaser.default.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
      }
      b.lineTo(tankX + tankW, tankY + tankH);
      b.closePath();
      b.fillPath();
      b.lineStyle(2, 12248829, 0.85);
      b.beginPath();
      for (let i = 0; i <= waveSegs; i++) {
        const ratio = i / waveSegs;
        const wx = tankX + ratio * tankW;
        const wy = surfaceY + Math.sin(ratio * Math.PI * 4 - this.simTime * 4.1) * waveAmp + Math.sin(ratio * Math.PI * 11 + this.simTime * 2.8) * (waveAmp * 0.3);
        if (i === 0) b.moveTo(wx, import_phaser.default.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
        else b.lineTo(wx, import_phaser.default.Math.Clamp(wy, tankY + 2, tankY + tankH - 2));
      }
      b.strokePath();
      for (const bub of this.bubbles) {
        const bx = tankX + bub.rx * tankW;
        const by = surfaceY + 6 + bub.ry * Math.max(0, tankY + tankH - surfaceY - 10);
        if (by > surfaceY + 4 && by < tankY + tankH - 3) {
          b.lineStyle(1, 12248829, 0.5);
          b.strokeCircle(bx, by, bub.radius);
        }
      }
      for (const d of this.droplets) {
        const alpha = Math.max(0, 1 - d.life / d.maxLife);
        b.fillStyle(d.color, alpha);
        b.fillCircle(d.x, d.y, 2.3);
      }
      const safeTopY = tankY + tankH * (1 - scenario.safeMax / scenario.capacity);
      const safeBotY = tankY + tankH * (1 - scenario.safeMin / scenario.capacity);
      const gaugeX = tankX + tankW - 14;
      b.fillStyle(3462041, 0.25);
      b.fillRect(gaugeX, safeTopY, 8, Math.max(4, safeBotY - safeTopY));
      b.lineStyle(1.5, 3462041, 0.85);
      b.lineBetween(gaugeX - 4, safeTopY, gaugeX + 10, safeTopY);
      b.lineBetween(gaugeX - 4, safeBotY, gaugeX + 10, safeBotY);
      b.fillStyle(outOfSafe ? 15680580 : 8246268, 1);
      b.fillTriangle(gaugeX - 8, surfaceY, gaugeX - 1, surfaceY - 4, gaugeX - 1, surfaceY + 4);
      const conduitY = tankY + tankH * 0.56;
      b.fillStyle(instantRate < 0 ? 16347926 : 1976635, instantRate < 0 ? 0.55 : 0.9);
      b.fillRect(tankX + tankW, conduitY, 16, 16);
      b.lineStyle(1.5, 6583435, 0.9);
      b.strokeRect(tankX + tankW, conduitY, 16, 16);
      b.lineStyle(2, 4674921, 0.95);
      b.strokeRect(tankX, tankY, tankW, tankH);
      const flowDir = instantRate >= 0 ? "\u25B2 INFLOW" : "\u25BC DRAINING";
      this.basinTitleText.setText(`RESERVOIR BASIN  \xB7  ${flowDir}`).setColor(instantRate >= 0 ? "#7dd3fc" : "#fdba74").setPosition(r.x + 14, r.y + 6);
      this.basinLevelText.setText(`${this.displayedWaterLevel.toFixed(0)} / ${scenario.capacity} L`).setColor(outOfSafe ? "#fca5a5" : "#34d399").setPosition(r.right - 14, r.y + 6);
      if (this.displayedWaterLevel > scenario.safeMax) {
        this.basinWarnText.setText("\u26A0 OVERFLOW RISK").setVisible(true).setPosition(r.centerX, r.y + 6);
      } else if (this.displayedWaterLevel < scenario.safeMin) {
        this.basinWarnText.setText("\u26A0 LOW-LEVEL WARNING").setVisible(true).setPosition(r.centerX, r.y + 6);
      } else {
        this.basinWarnText.setVisible(false);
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

  // src/systems/audio.ts
  var SoundController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "integral_reservoir_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_hydro.mp3",
        tick: "assets/audio/sfx_tick.wav",
        switch: "assets/audio/sfx_switch.wav",
        water_fill: "assets/audio/sfx_water_fill.wav",
        water_drain: "assets/audio/sfx_water_drain.wav",
        probe_lock: "assets/audio/sfx_probe_lock.wav",
        ftc_unlock: "assets/audio/sfx_ftc_unlock.wav",
        alarm: "assets/audio/sfx_alarm.wav",
        complete: "assets/audio/sfx_complete.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, rate = 1, volume = 0.6) {
      this.manager.playSfx(key, { rate, volume, jitter: 0.03 });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/main.ts
  var IntegralReservoirApp = class {
    phaserGame;
    scene;
    audio;
    screen = "title";
    score = 0;
    lives = 3;
    paused = false;
    completedScenarios = /* @__PURE__ */ new Set();
    lastGamepadPoll = 0;
    prevGamepadButtons = [];
    // DOM references
    titleOverlay = document.getElementById("title-overlay");
    hudOverlay = document.getElementById("hud-overlay");
    btnStart = document.getElementById("btn-start");
    helpModal = document.getElementById("help-modal");
    victoryModal = document.getElementById("victory-modal");
    elScenarioIdx = document.getElementById("scenario-index");
    elSpikePill = document.getElementById("spike-pill");
    elScenarioTitle = document.getElementById("scenario-title");
    elStatSum = document.getElementById("stat-sum");
    elStatBounds = document.getElementById("stat-bounds");
    elStatError = document.getElementById("stat-error");
    elStatDt = document.getElementById("stat-dt");
    elStatScore = document.getElementById("stat-score");
    elGaugeError = document.getElementById("gauge-error");
    elGaugeErrorText = document.getElementById("gauge-error-text");
    elGaugeBasin = document.getElementById("gauge-basin");
    elGaugeBasinText = document.getElementById("gauge-basin-text");
    elGaugeSurge = document.getElementById("gauge-surge");
    elGaugeSurgeText = document.getElementById("gauge-surge-text");
    elFtcToast = document.getElementById("ftc-toast");
    elFtcEq = document.getElementById("ftc-eq");
    elFtcDetail = document.getElementById("ftc-detail");
    nSlider = document.getElementById("n-slider");
    nValue = document.getElementById("n-value");
    btnNDown = document.getElementById("btn-n-down");
    btnNUp = document.getElementById("btn-n-up");
    btnProbe = document.getElementById("btn-probe");
    btnFtc = document.getElementById("btn-ftc");
    btnFtcLabel = document.getElementById("btn-ftc-label");
    btnHelp = document.getElementById("btn-help");
    btnCloseHelp = document.getElementById("btn-close-help");
    btnMute = document.getElementById("btn-mute");
    btnReplay = document.getElementById("btn-replay");
    victoryScore = document.getElementById("victory-score");
    methodButtons = Array.from(document.querySelectorAll(".method-btn"));
    constructor() {
      this.audio = new SoundController();
    }
    async boot() {
      try {
        await document.fonts.ready;
      } catch {
      }
      void this.audio.preload();
      this.scene = new DamScene();
      this.scene.setCallbacks({
        onReady: () => {
          this.btnStart.disabled = false;
          this.syncHud();
          this.syncWindowHandle();
        },
        onStateChange: () => {
          this.syncHud();
          this.syncWindowHandle();
        }
      });
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#07111e",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.events.once("ready", () => {
        const canvas = this.phaserGame.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      });
      this.bindControls();
      this.registerWindowHandle();
      this.startGamepadLoop();
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => this.startGame());
      for (const btn of this.methodButtons) {
        btn.addEventListener("click", () => {
          const m = btn.dataset.method;
          this.selectMethod(m);
        });
      }
      this.nSlider.addEventListener("input", () => {
        this.setN(Number(this.nSlider.value));
      });
      this.btnNDown.addEventListener("click", () => this.setN(this.scene.n - 2));
      this.btnNUp.addEventListener("click", () => this.setN(this.scene.n + 2));
      this.btnProbe.addEventListener("click", () => this.toggleProbe());
      this.btnFtc.addEventListener("click", () => {
        if (this.scene.ftcUnlocked) {
          this.nextScenario();
        } else {
          this.tryUnlockFtc();
        }
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("switch");
        this.helpModal.classList.add("visible");
      });
      this.btnCloseHelp.addEventListener("click", () => {
        this.audio.play("switch");
        this.helpModal.classList.remove("visible");
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
      });
      this.btnReplay.addEventListener("click", () => this.restartShift());
      window.addEventListener("keydown", (e) => {
        if (e.repeat && (e.key === "Enter" || e.key === " " || e.key.toLowerCase() === "p" || e.key.toLowerCase() === "e")) {
          return;
        }
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!this.btnStart.disabled) this.startGame();
          }
          return;
        }
        if (this.helpModal.classList.contains("visible")) {
          if (e.key === "Escape" || e.key === "Enter" || e.key === "?") {
            this.helpModal.classList.remove("visible");
          }
          return;
        }
        if (this.screen === "gameover") {
          if (e.key === "Enter" || e.key === " ") {
            this.restartShift();
          }
          return;
        }
        const key = e.key.toLowerCase();
        if (key === "1") this.selectMethod("left");
        else if (key === "2") this.selectMethod("right");
        else if (key === "3") this.selectMethod("midpoint");
        else if (key === "4") this.selectMethod("trapezoid");
        else if (e.key === "ArrowLeft" || key === "a") this.setN(this.scene.n - 2);
        else if (e.key === "ArrowRight" || key === "d") this.setN(this.scene.n + 2);
        else if (key === "p") this.toggleProbe();
        else if (key === "e" || e.key === "Enter") {
          if (this.scene.ftcUnlocked) this.nextScenario();
          else this.tryUnlockFtc();
        } else if (key === "m") {
          this.audio.unlockAndStartBgm();
          const muted = this.audio.toggleMute();
          this.btnMute.textContent = muted ? "MUTE" : "SFX";
        } else if (e.key === "?") {
          this.helpModal.classList.toggle("visible");
        }
      });
    }
    startGamepadLoop() {
      const poll = (now) => {
        requestAnimationFrame(poll);
        if (now - this.lastGamepadPoll < 120) return;
        this.lastGamepadPoll = now;
        const pads = navigator.getGamepads?.();
        if (!pads) return;
        const gp = pads[0];
        if (!gp) return;
        const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed);
        const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
        if (this.screen === "title") {
          if (justPressed(0) || justPressed(9)) {
            if (!this.btnStart.disabled) this.startGame();
          }
        } else if (this.screen === "playing") {
          if (pressed(14) || (gp.axes[0] ?? 0) < -0.5) this.setN(this.scene.n - 1);
          if (pressed(15) || (gp.axes[0] ?? 0) > 0.5) this.setN(this.scene.n + 1);
          if (justPressed(4)) {
            const order = ["left", "right", "midpoint", "trapezoid"];
            const idx = (order.indexOf(this.scene.method) + 3) % 4;
            this.selectMethod(order[idx]);
          }
          if (justPressed(5)) {
            const order = ["left", "right", "midpoint", "trapezoid"];
            const idx = (order.indexOf(this.scene.method) + 1) % 4;
            this.selectMethod(order[idx]);
          }
          if (justPressed(2)) this.toggleProbe();
          if (justPressed(0)) {
            if (this.scene.ftcUnlocked) this.nextScenario();
            else this.tryUnlockFtc();
          }
        }
        this.prevGamepadButtons = gp.buttons.map((b) => b.pressed);
      };
      requestAnimationFrame(poll);
    }
    startGame() {
      if (this.screen === "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.play("switch", 1.05);
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.hudOverlay.classList.remove("hidden");
      this.victoryModal.classList.remove("visible");
      this.btnMute.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
      this.syncHud();
      this.syncWindowHandle();
    }
    restartShift() {
      this.audio.unlockAndStartBgm();
      this.audio.play("switch");
      this.score = 0;
      this.lives = 3;
      this.completedScenarios.clear();
      this.victoryModal.classList.remove("visible");
      this.screen = "playing";
      this.scene.loadScenario(0);
      this.syncHud();
      this.syncWindowHandle();
    }
    selectMethod(method) {
      this.audio.unlockAndStartBgm();
      this.audio.play("switch", 1);
      this.scene.setMethod(method);
    }
    setN(n) {
      this.audio.unlockAndStartBgm();
      const prev = this.scene.n;
      const clamped = Math.max(2, Math.min(64, Math.round(n)));
      if (clamped === prev) return;
      const rate = 0.85 + clamped / 64 * 0.45;
      this.audio.play("tick", rate, 0.45);
      this.scene.setPartitionCount(clamped);
      if (this.scene.evaluation.sum >= 0) {
        this.audio.play("water_fill", 1, 0.22);
      } else {
        this.audio.play("water_drain", 1, 0.22);
      }
    }
    toggleProbe() {
      this.audio.unlockAndStartBgm();
      const next = !this.scene.probeActive;
      this.scene.setProbeActive(next);
      this.audio.play(next ? "probe_lock" : "switch", 1, 0.65);
    }
    tryUnlockFtc() {
      this.audio.unlockAndStartBgm();
      const ev = this.scene.evaluation;
      if (!ev.withinTolerance) {
        this.audio.play("alarm", 1, 0.6);
        this.elGaugeError.style.transform = "scale(1.08)";
        setTimeout(() => {
          this.elGaugeError.style.transform = "";
        }, 180);
        return;
      }
      const scenario = this.scene.getScenario();
      this.scene.triggerFtcUnlock();
      this.audio.play("ftc_unlock", 1, 0.7);
      if (!this.completedScenarios.has(scenario.id)) {
        this.completedScenarios.add(scenario.id);
        const precisionBonus = Math.round(Math.max(0, (1 - ev.absError / scenario.tolerance) * 250));
        const efficiencyBonus = Math.round(Math.max(0, (64 - this.scene.n) * 4));
        const probeBonus = this.scene.probeActive && scenario.hasFlowSpikes ? 150 : 0;
        this.score += 300 + precisionBonus + efficiencyBonus + probeBonus;
      }
      this.syncHud();
      this.syncWindowHandle();
    }
    nextScenario() {
      this.audio.unlockAndStartBgm();
      if (this.scene.scenarioIndex < SCENARIOS.length - 1) {
        this.audio.play("complete", 1, 0.65);
        this.scene.loadScenario(this.scene.scenarioIndex + 1);
      } else {
        this.audio.play("complete", 1.1, 0.75);
        this.screen = "gameover";
        this.victoryScore.textContent = `FINAL SCORE: ${this.score}`;
        this.victoryModal.classList.add("visible");
        this.syncWindowHandle();
      }
    }
    syncHud() {
      const scenario = this.scene.getScenario();
      const ev = this.scene.evaluation;
      this.elScenarioIdx.textContent = `0${scenario.index} / 0${SCENARIOS.length}`;
      this.elScenarioTitle.textContent = scenario.title;
      this.elSpikePill.classList.toggle("active", scenario.hasFlowSpikes);
      this.elStatSum.textContent = `${formatSigned(ev.sum, 1)} L`;
      this.elStatBounds.textContent = `[${ev.lowerBound.toFixed(0)}, ${ev.upperBound.toFixed(0)}]`;
      this.elStatError.textContent = `\xB1${ev.absError.toFixed(2)} / ${scenario.tolerance.toFixed(1)}`;
      this.elStatError.className = `stat-value ${ev.withinTolerance || this.scene.ftcUnlocked ? "ok" : ev.absError > scenario.tolerance * 2 ? "danger" : "warn"}`;
      this.elStatDt.textContent = `${ev.avgDt.toFixed(2)} h`;
      this.elStatScore.textContent = `${this.score}`;
      const errHigh = !this.scene.ftcUnlocked && !ev.withinTolerance;
      this.elGaugeError.classList.toggle("alert", errHigh);
      this.elGaugeError.classList.toggle("nominal", !errHigh);
      this.elGaugeErrorText.textContent = this.scene.ftcUnlocked ? "FTC LOCK" : errHigh ? "ERR HIGH" : "IN SPEC";
      const waterLvl = this.scene.getDisplayedWaterLevel();
      const basinWarn = waterLvl < scenario.safeMin || waterLvl > scenario.safeMax;
      this.elGaugeBasin.classList.toggle("alert", basinWarn);
      this.elGaugeBasin.classList.toggle("nominal", !basinWarn);
      this.elGaugeBasinText.textContent = basinWarn ? waterLvl > scenario.safeMax ? "OVERFLOW" : "LOW LVL" : "BASIN OK";
      const surgeWarn = scenario.hasFlowSpikes && !this.scene.ftcUnlocked && !this.scene.probeActive;
      this.elGaugeSurge.classList.toggle("alert", surgeWarn);
      this.elGaugeSurge.classList.toggle("nominal", !surgeWarn);
      this.elGaugeSurgeText.textContent = surgeWarn ? "SURGE!" : this.scene.probeActive ? "LOCKED" : "CALM";
      for (const btn of this.methodButtons) {
        btn.classList.toggle("active", btn.dataset.method === this.scene.method);
      }
      this.nSlider.value = String(this.scene.n);
      this.nValue.textContent = `n = ${this.scene.n}`;
      this.btnProbe.classList.toggle("probe-active", this.scene.probeActive);
      this.btnProbe.innerHTML = this.scene.probeActive ? `<span>\u25CE PROBE ON (${ev.inflectionPoints.length})</span>` : `<span>\u25CE PROBE</span>`;
      this.btnFtc.classList.remove("ready", "next-mode");
      if (this.scene.ftcUnlocked) {
        this.btnFtc.classList.add("next-mode");
        this.btnFtcLabel.textContent = this.scene.scenarioIndex < SCENARIOS.length - 1 ? "NEXT SCENARIO \u2192" : "FINISH SHIFT \u2713";
        const fb = scenario.antiderivative(scenario.b);
        const fa = scenario.antiderivative(scenario.a);
        this.elFtcEq.textContent = `\u222B[${scenario.a},${scenario.b}] r(t) dt = F(${scenario.b}) \u2212 F(${scenario.a}) = ${fb.toFixed(2)} \u2212 (${fa.toFixed(2)}) = ${formatSigned(ev.exactIntegral, 2)} L`;
        this.elFtcDetail.textContent = `Antiderivative: ${scenario.antiderivativeLabel}`;
        this.elFtcToast.classList.add("visible");
      } else {
        this.elFtcToast.classList.remove("visible");
        if (ev.withinTolerance) {
          this.btnFtc.classList.add("ready");
          this.btnFtcLabel.textContent = "UNLOCK FTC \u2713";
        } else {
          this.btnFtcLabel.textContent = "LOCK FTC";
        }
      }
    }
    buildStateSnapshot() {
      const scenario = this.scene.getScenario();
      const ev = this.scene.evaluation;
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        level: scenario.index,
        scenarioId: scenario.id,
        method: this.scene.method,
        n: this.scene.n,
        probeActive: this.scene.probeActive,
        ftcUnlocked: this.scene.ftcUnlocked,
        riemannSum: Number(ev.sum.toFixed(3)),
        exactIntegral: Number(ev.exactIntegral.toFixed(3)),
        absError: Number(ev.absError.toFixed(3)),
        tolerance: scenario.tolerance,
        waterLevel: Number(this.scene.getDisplayedWaterLevel().toFixed(1)),
        warningActive: this.scene.isWarningActive(),
        player: { x: this.scene.n, y: Math.round(this.scene.getDisplayedWaterLevel()) }
      };
    }
    registerWindowHandle() {
      const handle = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepSim(dt);
          }
          this.syncHud();
          this.syncWindowHandle();
        },
        pause: () => {
          this.paused = true;
          this.phaserGame.scene.pause("DamScene");
        },
        resume: () => {
          this.paused = false;
          this.phaserGame.scene.resume("DamScene");
        },
        setMethod: (m) => this.selectMethod(m),
        setN: (n) => this.setN(n),
        toggleProbe: () => this.toggleProbe(),
        unlockFtc: () => this.tryUnlockFtc(),
        nextScenario: () => this.nextScenario(),
        startGame: () => this.startGame()
      };
      window.game = handle;
    }
    syncWindowHandle() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
  };
  var app = new IntegralReservoirApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUtCdkZBOS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9kYXRhL3NjZW5hcmlvcy50cyIsICIuLi9zcmMvc2NlbmVzL0RhbVNjZW5lLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2NhbGN1bHVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTQ0VOQVJJT1MgfSBmcm9tICcuL2RhdGEvc2NlbmFyaW9zJztcbmltcG9ydCB7IERhbVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRGFtU2NlbmUnO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IGZvcm1hdFNpZ25lZCB9IGZyb20gJy4vc3lzdGVtcy9jYWxjdWx1cyc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlLCBHYW1lU3RhdGVTbmFwc2hvdCwgUmllbWFubk1ldGhvZCwgU2NyZWVuTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jbGFzcyBJbnRlZ3JhbFJlc2Vydm9pckFwcCB7XG4gIHByaXZhdGUgcGhhc2VyR2FtZSE6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHNjZW5lITogRGFtU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IFNvdW5kQ29udHJvbGxlcjtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRTY2VuYXJpb3MgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZFBvbGwgPSAwO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGh1ZE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWxwTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVscC1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFNjZW5hcmlvSWR4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjZW5hcmlvLWluZGV4JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGVsU3Bpa2VQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwaWtlLXBpbGwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTY2VuYXJpb1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjZW5hcmlvLXRpdGxlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGF0U3VtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3VtJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGVsU3RhdEJvdW5kcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWJvdW5kcycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YXRFcnJvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWVycm9yJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGVsU3RhdER0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtZHQnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcblxuICBwcml2YXRlIGVsR2F1Z2VFcnJvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1lcnJvcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsR2F1Z2VFcnJvclRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtZXJyb3ItdGV4dCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdhdWdlQmFzaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtYmFzaW4nKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdhdWdlQmFzaW5UZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLWJhc2luLXRleHQnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHYXVnZVN1cmdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLXN1cmdlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHYXVnZVN1cmdlVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1zdXJnZS10ZXh0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxGdGNUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmdGMtdG9hc3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZ0Y0VxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z0Yy1lcScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsRnRjRGV0YWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z0Yy1kZXRhaWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcblxuICBwcml2YXRlIG5TbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbi1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIG5WYWx1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCduLXZhbHVlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5Eb3duID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uLWRvd24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OVXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW4tdXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Qcm9iZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcHJvYmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5GdGMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZ0YycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkZ0Y0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mdGMtbGFiZWwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtaGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXNjb3JlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbWV0aG9kQnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tZXRob2QtYnRuJykpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBXYWl0IGZvciBvZmZsaW5lIE9GTCBmb250cyBiZWZvcmUgY3JlYXRpbmcgY2FudmFzIHRleHRcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgZm9udCBBUEkgZmFsbGJhY2tcbiAgICB9XG5cbiAgICAvLyBQcmVsb2FkIGF1ZGlvIGFzc2V0cyBpbiBiYWNrZ3JvdW5kICh3aWxsIHVubG9jayBvbiBmaXJzdCBnZXN0dXJlKVxuICAgIHZvaWQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IERhbVNjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5zZXRDYWxsYmFja3Moe1xuICAgICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICBvblN0YXRlQ2hhbmdlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTExZScsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH07XG5cbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMucGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgICBjb25zdCBjYW52YXMgPSB0aGlzLnBoYXNlckdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3RhcnRHYW1lcGFkTG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgLy8gU3RhcnQgYnV0dG9uICYgdGFwLWFueXdoZXJlIG9uIHRpdGxlIG92ZXJsYXkgY2FyZFxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIC8vIE1ldGhvZCBzZWxlY3Rpb25cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLm1ldGhvZEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbSA9IGJ0bi5kYXRhc2V0Lm1ldGhvZCBhcyBSaWVtYW5uTWV0aG9kO1xuICAgICAgICB0aGlzLnNlbGVjdE1ldGhvZChtKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFBhcnRpdGlvbiBzbGlkZXIgJiBzdGVwIGJ1dHRvbnNcbiAgICB0aGlzLm5TbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldE4oTnVtYmVyKHRoaXMublNsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTkRvd24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNldE4odGhpcy5zY2VuZS5uIC0gMikpO1xuICAgIHRoaXMuYnRuTlVwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZXROKHRoaXMuc2NlbmUubiArIDIpKTtcblxuICAgIC8vIEFkYXB0aXZlIFByb2JlIHRvZ2dsZVxuICAgIHRoaXMuYnRuUHJvYmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZVByb2JlKCkpO1xuXG4gICAgLy8gTG9jayBGVEMgLyBOZXh0IFNjZW5hcmlvIGJ1dHRvblxuICAgIHRoaXMuYnRuRnRjLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuZnRjVW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5uZXh0U2NlbmFyaW8oKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHJ5VW5sb2NrRnRjKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBIZWxwICYgTXV0ZSAmIFJlcGxheVxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3dpdGNoJyk7XG4gICAgICB0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5DbG9zZUhlbHAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N3aXRjaCcpO1xuICAgICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5yZXN0YXJ0U2hpZnQoKSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5yZXBlYXQgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcgfHwgZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3AnIHx8IGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdlJykpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgaWYgKCF0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygndmlzaWJsZScpKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgfHwgZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICc/Jykge1xuICAgICAgICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIHRoaXMucmVzdGFydFNoaWZ0KCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgICAgaWYgKGtleSA9PT0gJzEnKSB0aGlzLnNlbGVjdE1ldGhvZCgnbGVmdCcpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnMicpIHRoaXMuc2VsZWN0TWV0aG9kKCdyaWdodCcpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnMycpIHRoaXMuc2VsZWN0TWV0aG9kKCdtaWRwb2ludCcpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnNCcpIHRoaXMuc2VsZWN0TWV0aG9kKCd0cmFwZXpvaWQnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBrZXkgPT09ICdhJykgdGhpcy5zZXROKHRoaXMuc2NlbmUubiAtIDIpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBrZXkgPT09ICdkJykgdGhpcy5zZXROKHRoaXMuc2NlbmUubiArIDIpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAncCcpIHRoaXMudG9nZ2xlUHJvYmUoKTtcbiAgICAgIGVsc2UgaWYgKGtleSA9PT0gJ2UnIHx8IGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGlmICh0aGlzLnNjZW5lLmZ0Y1VubG9ja2VkKSB0aGlzLm5leHRTY2VuYXJpbygpO1xuICAgICAgICBlbHNlIHRoaXMudHJ5VW5sb2NrRnRjKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICc/Jykge1xuICAgICAgICB0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZXBhZExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgcG9sbCA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGwpO1xuICAgICAgaWYgKG5vdyAtIHRoaXMubGFzdEdhbWVwYWRQb2xsIDwgMTIwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkUG9sbCA9IG5vdztcblxuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICAgIGNvbnN0IGdwID0gcGFkc1swXTtcbiAgICAgIGlmICghZ3ApIHJldHVybjtcblxuICAgICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihncC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWQoaWR4KSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkge1xuICAgICAgICAgIGlmICghdGhpcy5idG5TdGFydC5kaXNhYmxlZCkgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChwcmVzc2VkKDE0KSB8fCAoZ3AuYXhlc1swXSA/PyAwKSA8IC0wLjUpIHRoaXMuc2V0Tih0aGlzLnNjZW5lLm4gLSAxKTtcbiAgICAgICAgaWYgKHByZXNzZWQoMTUpIHx8IChncC5heGVzWzBdID8/IDApID4gMC41KSB0aGlzLnNldE4odGhpcy5zY2VuZS5uICsgMSk7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCg0KSkge1xuICAgICAgICAgIGNvbnN0IG9yZGVyOiBSaWVtYW5uTWV0aG9kW10gPSBbJ2xlZnQnLCAncmlnaHQnLCAnbWlkcG9pbnQnLCAndHJhcGV6b2lkJ107XG4gICAgICAgICAgY29uc3QgaWR4ID0gKG9yZGVyLmluZGV4T2YodGhpcy5zY2VuZS5tZXRob2QpICsgMykgJSA0O1xuICAgICAgICAgIHRoaXMuc2VsZWN0TWV0aG9kKG9yZGVyW2lkeF0pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCg1KSkge1xuICAgICAgICAgIGNvbnN0IG9yZGVyOiBSaWVtYW5uTWV0aG9kW10gPSBbJ2xlZnQnLCAncmlnaHQnLCAnbWlkcG9pbnQnLCAndHJhcGV6b2lkJ107XG4gICAgICAgICAgY29uc3QgaWR4ID0gKG9yZGVyLmluZGV4T2YodGhpcy5zY2VuZS5tZXRob2QpICsgMSkgJSA0O1xuICAgICAgICAgIHRoaXMuc2VsZWN0TWV0aG9kKG9yZGVyW2lkeF0pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgyKSkgdGhpcy50b2dnbGVQcm9iZSgpO1xuICAgICAgICBpZiAoanVzdFByZXNzZWQoMCkpIHtcbiAgICAgICAgICBpZiAodGhpcy5zY2VuZS5mdGNVbmxvY2tlZCkgdGhpcy5uZXh0U2NlbmFyaW8oKTtcbiAgICAgICAgICBlbHNlIHRoaXMudHJ5VW5sb2NrRnRjKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBncC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgICB9O1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShwb2xsKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzd2l0Y2gnLCAxLjA1KTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N3aXRjaCcpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuY29tcGxldGVkU2NlbmFyaW9zLmNsZWFyKCk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NlbmUubG9hZFNjZW5hcmlvKDApO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdE1ldGhvZChtZXRob2Q6IFJpZW1hbm5NZXRob2QpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzd2l0Y2gnLCAxLjApO1xuICAgIHRoaXMuc2NlbmUuc2V0TWV0aG9kKG1ldGhvZCk7XG4gIH1cblxuICBwdWJsaWMgc2V0TihuOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgcHJldiA9IHRoaXMuc2NlbmUubjtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oNjQsIE1hdGgucm91bmQobikpKTtcbiAgICBpZiAoY2xhbXBlZCA9PT0gcHJldikgcmV0dXJuO1xuICAgIGNvbnN0IHJhdGUgPSAwLjg1ICsgKGNsYW1wZWQgLyA2NCkgKiAwLjQ1O1xuICAgIHRoaXMuYXVkaW8ucGxheSgndGljaycsIHJhdGUsIDAuNDUpO1xuICAgIHRoaXMuc2NlbmUuc2V0UGFydGl0aW9uQ291bnQoY2xhbXBlZCk7XG4gICAgaWYgKHRoaXMuc2NlbmUuZXZhbHVhdGlvbi5zdW0gPj0gMCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd3YXRlcl9maWxsJywgMS4wLCAwLjIyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd3YXRlcl9kcmFpbicsIDEuMCwgMC4yMik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZVByb2JlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBuZXh0ID0gIXRoaXMuc2NlbmUucHJvYmVBY3RpdmU7XG4gICAgdGhpcy5zY2VuZS5zZXRQcm9iZUFjdGl2ZShuZXh0KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkobmV4dCA/ICdwcm9iZV9sb2NrJyA6ICdzd2l0Y2gnLCAxLjAsIDAuNjUpO1xuICB9XG5cbiAgcHVibGljIHRyeVVubG9ja0Z0YygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgZXYgPSB0aGlzLnNjZW5lLmV2YWx1YXRpb247XG4gICAgaWYgKCFldi53aXRoaW5Ub2xlcmFuY2UpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYWxhcm0nLCAxLjAsIDAuNik7XG4gICAgICAvLyBCcmllZmx5IHNoYWtlIHRoZSBlcnJvciBnYXVnZSB0byBzaWduYWwgdG9sZXJhbmNlIG5vdCB5ZXQgbWV0XG4gICAgICB0aGlzLmVsR2F1Z2VFcnJvci5zdHlsZS50cmFuc2Zvcm0gPSAnc2NhbGUoMS4wOCknO1xuICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIHRoaXMuZWxHYXVnZUVycm9yLnN0eWxlLnRyYW5zZm9ybSA9ICcnO1xuICAgICAgfSwgMTgwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuc2NlbmUuZ2V0U2NlbmFyaW8oKTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJGdGNVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Z0Y191bmxvY2snLCAxLjAsIDAuNyk7XG5cbiAgICBpZiAoIXRoaXMuY29tcGxldGVkU2NlbmFyaW9zLmhhcyhzY2VuYXJpby5pZCkpIHtcbiAgICAgIHRoaXMuY29tcGxldGVkU2NlbmFyaW9zLmFkZChzY2VuYXJpby5pZCk7XG4gICAgICBjb25zdCBwcmVjaXNpb25Cb251cyA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgKDEgLSBldi5hYnNFcnJvciAvIHNjZW5hcmlvLnRvbGVyYW5jZSkgKiAyNTApKTtcbiAgICAgIGNvbnN0IGVmZmljaWVuY3lCb251cyA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgKDY0IC0gdGhpcy5zY2VuZS5uKSAqIDQpKTtcbiAgICAgIGNvbnN0IHByb2JlQm9udXMgPSB0aGlzLnNjZW5lLnByb2JlQWN0aXZlICYmIHNjZW5hcmlvLmhhc0Zsb3dTcGlrZXMgPyAxNTAgOiAwO1xuICAgICAgdGhpcy5zY29yZSArPSAzMDAgKyBwcmVjaXNpb25Cb251cyArIGVmZmljaWVuY3lCb251cyArIHByb2JlQm9udXM7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgbmV4dFNjZW5hcmlvKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zY2VuZS5zY2VuYXJpb0luZGV4IDwgU0NFTkFSSU9TLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY29tcGxldGUnLCAxLjAsIDAuNjUpO1xuICAgICAgdGhpcy5zY2VuZS5sb2FkU2NlbmFyaW8odGhpcy5zY2VuZS5zY2VuYXJpb0luZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY29tcGxldGUnLCAxLjEsIDAuNzUpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy52aWN0b3J5U2NvcmUudGV4dENvbnRlbnQgPSBgRklOQUwgU0NPUkU6ICR7dGhpcy5zY29yZX1gO1xuICAgICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5hcmlvID0gdGhpcy5zY2VuZS5nZXRTY2VuYXJpbygpO1xuICAgIGNvbnN0IGV2ID0gdGhpcy5zY2VuZS5ldmFsdWF0aW9uO1xuXG4gICAgLy8gSGVhZGVyIHNjZW5hcmlvIGluZm9cbiAgICB0aGlzLmVsU2NlbmFyaW9JZHgudGV4dENvbnRlbnQgPSBgMCR7c2NlbmFyaW8uaW5kZXh9IC8gMCR7U0NFTkFSSU9TLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxTY2VuYXJpb1RpdGxlLnRleHRDb250ZW50ID0gc2NlbmFyaW8udGl0bGU7XG4gICAgdGhpcy5lbFNwaWtlUGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzY2VuYXJpby5oYXNGbG93U3Bpa2VzKTtcblxuICAgIC8vIFRlbGVtZXRyeSBzdGF0c1xuICAgIHRoaXMuZWxTdGF0U3VtLnRleHRDb250ZW50ID0gYCR7Zm9ybWF0U2lnbmVkKGV2LnN1bSwgMSl9IExgO1xuICAgIHRoaXMuZWxTdGF0Qm91bmRzLnRleHRDb250ZW50ID0gYFske2V2Lmxvd2VyQm91bmQudG9GaXhlZCgwKX0sICR7ZXYudXBwZXJCb3VuZC50b0ZpeGVkKDApfV1gO1xuICAgIHRoaXMuZWxTdGF0RXJyb3IudGV4dENvbnRlbnQgPSBgXHUwMEIxJHtldi5hYnNFcnJvci50b0ZpeGVkKDIpfSAvICR7c2NlbmFyaW8udG9sZXJhbmNlLnRvRml4ZWQoMSl9YDtcbiAgICB0aGlzLmVsU3RhdEVycm9yLmNsYXNzTmFtZSA9IGBzdGF0LXZhbHVlICR7ZXYud2l0aGluVG9sZXJhbmNlIHx8IHRoaXMuc2NlbmUuZnRjVW5sb2NrZWQgPyAnb2snIDogZXYuYWJzRXJyb3IgPiBzY2VuYXJpby50b2xlcmFuY2UgKiAyID8gJ2RhbmdlcicgOiAnd2Fybid9YDtcbiAgICB0aGlzLmVsU3RhdER0LnRleHRDb250ZW50ID0gYCR7ZXYuYXZnRHQudG9GaXhlZCgyKX0gaGA7XG4gICAgdGhpcy5lbFN0YXRTY29yZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc2NvcmV9YDtcblxuICAgIC8vIEZsYXNoaW5nIEdhdWdlcyBzdGF0ZVxuICAgIGNvbnN0IGVyckhpZ2ggPSAhdGhpcy5zY2VuZS5mdGNVbmxvY2tlZCAmJiAhZXYud2l0aGluVG9sZXJhbmNlO1xuICAgIHRoaXMuZWxHYXVnZUVycm9yLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0JywgZXJySGlnaCk7XG4gICAgdGhpcy5lbEdhdWdlRXJyb3IuY2xhc3NMaXN0LnRvZ2dsZSgnbm9taW5hbCcsICFlcnJIaWdoKTtcbiAgICB0aGlzLmVsR2F1Z2VFcnJvclRleHQudGV4dENvbnRlbnQgPSB0aGlzLnNjZW5lLmZ0Y1VubG9ja2VkID8gJ0ZUQyBMT0NLJyA6IGVyckhpZ2ggPyAnRVJSIEhJR0gnIDogJ0lOIFNQRUMnO1xuXG4gICAgY29uc3Qgd2F0ZXJMdmwgPSB0aGlzLnNjZW5lLmdldERpc3BsYXllZFdhdGVyTGV2ZWwoKTtcbiAgICBjb25zdCBiYXNpbldhcm4gPSB3YXRlckx2bCA8IHNjZW5hcmlvLnNhZmVNaW4gfHwgd2F0ZXJMdmwgPiBzY2VuYXJpby5zYWZlTWF4O1xuICAgIHRoaXMuZWxHYXVnZUJhc2luLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0JywgYmFzaW5XYXJuKTtcbiAgICB0aGlzLmVsR2F1Z2VCYXNpbi5jbGFzc0xpc3QudG9nZ2xlKCdub21pbmFsJywgIWJhc2luV2Fybik7XG4gICAgdGhpcy5lbEdhdWdlQmFzaW5UZXh0LnRleHRDb250ZW50ID0gYmFzaW5XYXJuID8gKHdhdGVyTHZsID4gc2NlbmFyaW8uc2FmZU1heCA/ICdPVkVSRkxPVycgOiAnTE9XIExWTCcpIDogJ0JBU0lOIE9LJztcblxuICAgIGNvbnN0IHN1cmdlV2FybiA9IHNjZW5hcmlvLmhhc0Zsb3dTcGlrZXMgJiYgIXRoaXMuc2NlbmUuZnRjVW5sb2NrZWQgJiYgIXRoaXMuc2NlbmUucHJvYmVBY3RpdmU7XG4gICAgdGhpcy5lbEdhdWdlU3VyZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQnLCBzdXJnZVdhcm4pO1xuICAgIHRoaXMuZWxHYXVnZVN1cmdlLmNsYXNzTGlzdC50b2dnbGUoJ25vbWluYWwnLCAhc3VyZ2VXYXJuKTtcbiAgICB0aGlzLmVsR2F1Z2VTdXJnZVRleHQudGV4dENvbnRlbnQgPSBzdXJnZVdhcm4gPyAnU1VSR0UhJyA6IHRoaXMuc2NlbmUucHJvYmVBY3RpdmUgPyAnTE9DS0VEJyA6ICdDQUxNJztcblxuICAgIC8vIE1ldGhvZCBidXR0b25zIGFjdGl2ZSBoaWdobGlnaHRcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLm1ldGhvZEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC5tZXRob2QgPT09IHRoaXMuc2NlbmUubWV0aG9kKTtcbiAgICB9XG5cbiAgICAvLyBQYXJ0aXRpb24gc2xpZGVyICYgcmVhZG91dFxuICAgIHRoaXMublNsaWRlci52YWx1ZSA9IFN0cmluZyh0aGlzLnNjZW5lLm4pO1xuICAgIHRoaXMublZhbHVlLnRleHRDb250ZW50ID0gYG4gPSAke3RoaXMuc2NlbmUubn1gO1xuXG4gICAgLy8gQWRhcHRpdmUgUHJvYmUgYnV0dG9uXG4gICAgdGhpcy5idG5Qcm9iZS5jbGFzc0xpc3QudG9nZ2xlKCdwcm9iZS1hY3RpdmUnLCB0aGlzLnNjZW5lLnByb2JlQWN0aXZlKTtcbiAgICB0aGlzLmJ0blByb2JlLmlubmVySFRNTCA9IHRoaXMuc2NlbmUucHJvYmVBY3RpdmVcbiAgICAgID8gYDxzcGFuPlx1MjVDRSBQUk9CRSBPTiAoJHtldi5pbmZsZWN0aW9uUG9pbnRzLmxlbmd0aH0pPC9zcGFuPmBcbiAgICAgIDogYDxzcGFuPlx1MjVDRSBQUk9CRTwvc3Bhbj5gO1xuXG4gICAgLy8gRlRDIFVubG9jayAvIE5leHQgU2NlbmFyaW8gYnV0dG9uXG4gICAgdGhpcy5idG5GdGMuY2xhc3NMaXN0LnJlbW92ZSgncmVhZHknLCAnbmV4dC1tb2RlJyk7XG4gICAgaWYgKHRoaXMuc2NlbmUuZnRjVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYnRuRnRjLmNsYXNzTGlzdC5hZGQoJ25leHQtbW9kZScpO1xuICAgICAgdGhpcy5idG5GdGNMYWJlbC50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMuc2NlbmUuc2NlbmFyaW9JbmRleCA8IFNDRU5BUklPUy5sZW5ndGggLSAxID8gJ05FWFQgU0NFTkFSSU8gXHUyMTkyJyA6ICdGSU5JU0ggU0hJRlQgXHUyNzEzJztcbiAgICAgIC8vIFNob3cgRlRDIGV4YWN0IGVxdWF0aW9uIGJhbm5lclxuICAgICAgY29uc3QgZmIgPSBzY2VuYXJpby5hbnRpZGVyaXZhdGl2ZShzY2VuYXJpby5iKTtcbiAgICAgIGNvbnN0IGZhID0gc2NlbmFyaW8uYW50aWRlcml2YXRpdmUoc2NlbmFyaW8uYSk7XG4gICAgICB0aGlzLmVsRnRjRXEudGV4dENvbnRlbnQgPSBgXHUyMjJCWyR7c2NlbmFyaW8uYX0sJHtzY2VuYXJpby5ifV0gcih0KSBkdCA9IEYoJHtzY2VuYXJpby5ifSkgXHUyMjEyIEYoJHtzY2VuYXJpby5hfSkgPSAke2ZiLnRvRml4ZWQoMil9IFx1MjIxMiAoJHtmYS50b0ZpeGVkKDIpfSkgPSAke2Zvcm1hdFNpZ25lZChldi5leGFjdEludGVncmFsLCAyKX0gTGA7XG4gICAgICB0aGlzLmVsRnRjRGV0YWlsLnRleHRDb250ZW50ID0gYEFudGlkZXJpdmF0aXZlOiAke3NjZW5hcmlvLmFudGlkZXJpdmF0aXZlTGFiZWx9YDtcbiAgICAgIHRoaXMuZWxGdGNUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxGdGNUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICBpZiAoZXYud2l0aGluVG9sZXJhbmNlKSB7XG4gICAgICAgIHRoaXMuYnRuRnRjLmNsYXNzTGlzdC5hZGQoJ3JlYWR5Jyk7XG4gICAgICAgIHRoaXMuYnRuRnRjTGFiZWwudGV4dENvbnRlbnQgPSAnVU5MT0NLIEZUQyBcdTI3MTMnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idG5GdGNMYWJlbC50ZXh0Q29udGVudCA9ICdMT0NLIEZUQyc7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHNjZW5hcmlvID0gdGhpcy5zY2VuZS5nZXRTY2VuYXJpbygpO1xuICAgIGNvbnN0IGV2ID0gdGhpcy5zY2VuZS5ldmFsdWF0aW9uO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGxldmVsOiBzY2VuYXJpby5pbmRleCxcbiAgICAgIHNjZW5hcmlvSWQ6IHNjZW5hcmlvLmlkLFxuICAgICAgbWV0aG9kOiB0aGlzLnNjZW5lLm1ldGhvZCxcbiAgICAgIG46IHRoaXMuc2NlbmUubixcbiAgICAgIHByb2JlQWN0aXZlOiB0aGlzLnNjZW5lLnByb2JlQWN0aXZlLFxuICAgICAgZnRjVW5sb2NrZWQ6IHRoaXMuc2NlbmUuZnRjVW5sb2NrZWQsXG4gICAgICByaWVtYW5uU3VtOiBOdW1iZXIoZXYuc3VtLnRvRml4ZWQoMykpLFxuICAgICAgZXhhY3RJbnRlZ3JhbDogTnVtYmVyKGV2LmV4YWN0SW50ZWdyYWwudG9GaXhlZCgzKSksXG4gICAgICBhYnNFcnJvcjogTnVtYmVyKGV2LmFic0Vycm9yLnRvRml4ZWQoMykpLFxuICAgICAgdG9sZXJhbmNlOiBzY2VuYXJpby50b2xlcmFuY2UsXG4gICAgICB3YXRlckxldmVsOiBOdW1iZXIodGhpcy5zY2VuZS5nZXREaXNwbGF5ZWRXYXRlckxldmVsKCkudG9GaXhlZCgxKSksXG4gICAgICB3YXJuaW5nQWN0aXZlOiB0aGlzLnNjZW5lLmlzV2FybmluZ0FjdGl2ZSgpLFxuICAgICAgcGxheWVyOiB7IHg6IHRoaXMuc2NlbmUubiwgeTogTWF0aC5yb3VuZCh0aGlzLnNjZW5lLmdldERpc3BsYXllZFdhdGVyTGV2ZWwoKSkgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RlcFNpbShkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnBhdXNlKCdEYW1TY2VuZScpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnBoYXNlckdhbWUuc2NlbmUucmVzdW1lKCdEYW1TY2VuZScpO1xuICAgICAgfSxcbiAgICAgIHNldE1ldGhvZDogKG06IFJpZW1hbm5NZXRob2QpID0+IHRoaXMuc2VsZWN0TWV0aG9kKG0pLFxuICAgICAgc2V0TjogKG46IG51bWJlcikgPT4gdGhpcy5zZXROKG4pLFxuICAgICAgdG9nZ2xlUHJvYmU6ICgpID0+IHRoaXMudG9nZ2xlUHJvYmUoKSxcbiAgICAgIHVubG9ja0Z0YzogKCkgPT4gdGhpcy50cnlVbmxvY2tGdGMoKSxcbiAgICAgIG5leHRTY2VuYXJpbzogKCkgPT4gdGhpcy5uZXh0U2NlbmFyaW8oKSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgSW50ZWdyYWxSZXNlcnZvaXJBcHAoKTtcbnZvaWQgYXBwLmJvb3QoKTtcbiIsICJpbXBvcnQgeyBTY2VuYXJpbyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNDRU5BUklPUzogU2NlbmFyaW9bXSA9IFtcbiAge1xuICAgIGlkOiAnc3RlYWR5LXJ1bm9mZicsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICdTdGVhZHkgU3ByaW5nIFJ1bm9mZicsXG4gICAgc3VidGl0bGU6ICdQb3NpdGl2ZSBpbmZsb3cgYWNjdW11bGF0aW9uIFx1MjAxNCB0aWdodGVuIHlvdXIgUmllbWFubiBib3VuZHMuJyxcbiAgICBhOiAwLFxuICAgIGI6IDgsXG4gICAgeU1pbjogLTgsXG4gICAgeU1heDogMjgsXG4gICAgYmFzZUxldmVsOiAzODAsXG4gICAgY2FwYWNpdHk6IDEwMDAsXG4gICAgc2FmZU1pbjogMjIwLFxuICAgIHNhZmVNYXg6IDg0MCxcbiAgICB0b2xlcmFuY2U6IDMuNSxcbiAgICBoYXNGbG93U3Bpa2VzOiBmYWxzZSxcbiAgICBmb3JtdWxhTGFiZWw6ICdyKHQpID0gMTIgKyA0dCBcdTIyMTIgMC4zNXReMicsXG4gICAgYW50aWRlcml2YXRpdmVMYWJlbDogJ0YodCkgPSAxMnQgKyAydF4yIFx1MjIxMiAoMC4zNS8zKXReMycsXG4gICAgcmF0ZTogKHQpID0+IDEyICsgNCAqIHQgLSAwLjM1ICogdCAqIHQsXG4gICAgYW50aWRlcml2YXRpdmU6ICh0KSA9PiAxMiAqIHQgKyAyICogdCAqIHQgLSAoMC4zNSAvIDMpICogdCAqIHQgKiB0LFxuICAgIHNlY29uZERlcml2YXRpdmU6ICgpID0+IC0wLjcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RpZGFsLXNwaWxsd2F5JyxcbiAgICBpbmRleDogMixcbiAgICB0aXRsZTogJ1RpZGFsIFNwaWxsd2F5IEN5Y2xlJyxcbiAgICBzdWJ0aXRsZTogJ1NpZ25lZCBhcmVhOiBibHVlIGZpbGxzIHRoZSBiYXNpbiwgYW1iZXIgZHJhaW5zIHRocm91Z2ggdHVyYmluZXMuJyxcbiAgICBhOiAwLFxuICAgIGI6IDYsXG4gICAgeU1pbjogLTI0LFxuICAgIHlNYXg6IDI0LFxuICAgIGJhc2VMZXZlbDogNTQwLFxuICAgIGNhcGFjaXR5OiAxMDAwLFxuICAgIHNhZmVNaW46IDIyMCxcbiAgICBzYWZlTWF4OiA4NDAsXG4gICAgdG9sZXJhbmNlOiAyLjQsXG4gICAgaGFzRmxvd1NwaWtlczogZmFsc2UsXG4gICAgZm9ybXVsYUxhYmVsOiAncih0KSA9IDE4IGNvcyhcdTAzQzB0IC8gNCknLFxuICAgIGFudGlkZXJpdmF0aXZlTGFiZWw6ICdGKHQpID0gKDcyL1x1MDNDMCkgc2luKFx1MDNDMHQgLyA0KScsXG4gICAgcmF0ZTogKHQpID0+IDE4ICogTWF0aC5jb3MoKE1hdGguUEkgLyA0KSAqIHQpLFxuICAgIGFudGlkZXJpdmF0aXZlOiAodCkgPT4gKDcyIC8gTWF0aC5QSSkgKiBNYXRoLnNpbigoTWF0aC5QSSAvIDQpICogdCksXG4gICAgc2Vjb25kRGVyaXZhdGl2ZTogKHQpID0+IC0xOCAqIChNYXRoLlBJIC8gNCkgKiAoTWF0aC5QSSAvIDQpICogTWF0aC5jb3MoKE1hdGguUEkgLyA0KSAqIHQpLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb25zb29uLWdhdGUnLFxuICAgIGluZGV4OiAzLFxuICAgIHRpdGxlOiAnTW9uc29vbiBHYXRlIFJlbGVhc2UnLFxuICAgIHN1YnRpdGxlOiAnQ3ViaWMgaW5mbGVjdGlvbiBjdXJ2ZSBcdTIwMTQgZGVwbG95IHRoZSBBZGFwdGl2ZSBQcm9iZSB0byBsb2NrIHJcdTIwMzModCkgPSAwLicsXG4gICAgYTogMCxcbiAgICBiOiA4LFxuICAgIHlNaW46IC0yNixcbiAgICB5TWF4OiAzMixcbiAgICBiYXNlTGV2ZWw6IDQ5MCxcbiAgICBjYXBhY2l0eTogMTAwMCxcbiAgICBzYWZlTWluOiAyMjAsXG4gICAgc2FmZU1heDogODQwLFxuICAgIHRvbGVyYW5jZTogMi4wLFxuICAgIGhhc0Zsb3dTcGlrZXM6IGZhbHNlLFxuICAgIGZvcm11bGFMYWJlbDogJ3IodCkgPSAwLjUodCBcdTIyMTIgNCleMyBcdTIyMTIgNSh0IFx1MjIxMiA0KSArIDUnLFxuICAgIGFudGlkZXJpdmF0aXZlTGFiZWw6ICdGKHQpID0gMC4xMjUodCBcdTIyMTIgNCleNCBcdTIyMTIgMi41KHQgXHUyMjEyIDQpXjIgKyA1dCcsXG4gICAgcmF0ZTogKHQpID0+IHtcbiAgICAgIGNvbnN0IHUgPSB0IC0gNDtcbiAgICAgIHJldHVybiAwLjUgKiB1ICogdSAqIHUgLSA1ICogdSArIDU7XG4gICAgfSxcbiAgICBhbnRpZGVyaXZhdGl2ZTogKHQpID0+IHtcbiAgICAgIGNvbnN0IHUgPSB0IC0gNDtcbiAgICAgIHJldHVybiAwLjEyNSAqIHUgKiB1ICogdSAqIHUgLSAyLjUgKiB1ICogdSArIDUgKiB0O1xuICAgIH0sXG4gICAgc2Vjb25kRGVyaXZhdGl2ZTogKHQpID0+IDMgKiAodCAtIDQpLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoYXJtb25pYy1zdXJnZScsXG4gICAgaW5kZXg6IDQsXG4gICAgdGl0bGU6ICdIYXJtb25pYyBTdXJnZScsXG4gICAgc3VidGl0bGU6ICdPc2NpbGxhdGluZyBzaW5lIHN1cmdlcyEgTG9jayBpbmZsZWN0aW9uIHBvaW50cyB0byB0YW1lIGFwcHJveGltYXRpb24gZXJyb3IuJyxcbiAgICBhOiAwLFxuICAgIGI6IDksXG4gICAgeU1pbjogLTMwLFxuICAgIHlNYXg6IDQ0LFxuICAgIGJhc2VMZXZlbDogNDYwLFxuICAgIGNhcGFjaXR5OiAxMDAwLFxuICAgIHNhZmVNaW46IDIyMCxcbiAgICBzYWZlTWF4OiA4NDAsXG4gICAgdG9sZXJhbmNlOiAxLjgsXG4gICAgaGFzRmxvd1NwaWtlczogdHJ1ZSxcbiAgICBmb3JtdWxhTGFiZWw6ICdyKHQpID0gMTAgKyAyMCBzaW4oMS40dCkgKyAxMCBjb3MoMi44dCknLFxuICAgIGFudGlkZXJpdmF0aXZlTGFiZWw6ICdGKHQpID0gMTB0IFx1MjIxMiAoMjAvMS40KWNvcygxLjR0KSArICgxMC8yLjgpc2luKDIuOHQpJyxcbiAgICByYXRlOiAodCkgPT4gMTAgKyAyMCAqIE1hdGguc2luKDEuNCAqIHQpICsgMTAgKiBNYXRoLmNvcygyLjggKiB0KSxcbiAgICBhbnRpZGVyaXZhdGl2ZTogKHQpID0+IDEwICogdCAtICgyMCAvIDEuNCkgKiBNYXRoLmNvcygxLjQgKiB0KSArICgxMCAvIDIuOCkgKiBNYXRoLnNpbigyLjggKiB0KSxcbiAgICBzZWNvbmREZXJpdmF0aXZlOiAodCkgPT4gLTIwICogMS45NiAqIE1hdGguc2luKDEuNCAqIHQpIC0gMTAgKiA3Ljg0ICogTWF0aC5jb3MoMi44ICogdCksXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VtZXJnZW5jeS1kcmF3ZG93bicsXG4gICAgaW5kZXg6IDUsXG4gICAgdGl0bGU6ICdFbWVyZ2VuY3kgU2x1aWNlIERyYXdkb3duJyxcbiAgICBzdWJ0aXRsZTogJ0RlZXAgbmVnYXRpdmUgZHJhaW5hZ2Ugd2l0aCBzdXJnZSBwdWxzZXMgXHUyMDE0IG1vbml0b3IgdGhlIGJhc2luIGxvdy1sZXZlbCBnYXVnZSEnLFxuICAgIGE6IDAsXG4gICAgYjogMTAsXG4gICAgeU1pbjogLTQyLFxuICAgIHlNYXg6IDMwLFxuICAgIGJhc2VMZXZlbDogNjQwLFxuICAgIGNhcGFjaXR5OiAxMDAwLFxuICAgIHNhZmVNaW46IDI0MCxcbiAgICBzYWZlTWF4OiA4NDAsXG4gICAgdG9sZXJhbmNlOiAxLjUsXG4gICAgaGFzRmxvd1NwaWtlczogdHJ1ZSxcbiAgICBmb3JtdWxhTGFiZWw6ICdyKHQpID0gXHUyMjEyMjIgc2luKDAuODV0KSArIDEyIGNvcygxLjd0KSBcdTIyMTIgNScsXG4gICAgYW50aWRlcml2YXRpdmVMYWJlbDogJ0YodCkgPSAoMjIvMC44NSljb3MoMC44NXQpICsgKDEyLzEuNylzaW4oMS43dCkgXHUyMjEyIDV0JyxcbiAgICByYXRlOiAodCkgPT4gLTIyICogTWF0aC5zaW4oMC44NSAqIHQpICsgMTIgKiBNYXRoLmNvcygxLjcgKiB0KSAtIDUsXG4gICAgYW50aWRlcml2YXRpdmU6ICh0KSA9PiAoMjIgLyAwLjg1KSAqIE1hdGguY29zKDAuODUgKiB0KSArICgxMiAvIDEuNykgKiBNYXRoLnNpbigxLjcgKiB0KSAtIDUgKiB0LFxuICAgIHNlY29uZERlcml2YXRpdmU6ICh0KSA9PiAyMiAqIDAuNzIyNSAqIE1hdGguc2luKDAuODUgKiB0KSAtIDEyICogMi44OSAqIE1hdGguY29zKDEuNyAqIHQpLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNjYWRlLXJlc29uYW5jZScsXG4gICAgaW5kZXg6IDYsXG4gICAgdGl0bGU6ICdDYXNjYWRlIFJlc29uYW5jZSBTdXJnZScsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXIgY2FsaWJyYXRpb246IG11bHRpLWhhcm1vbmljIEZsb3cgU3Bpa2VzIGF0IHRpZ2h0IHRvbGVyYW5jZS4nLFxuICAgIGE6IDAsXG4gICAgYjogOCxcbiAgICB5TWluOiAtMzgsXG4gICAgeU1heDogNDQsXG4gICAgYmFzZUxldmVsOiA1MDAsXG4gICAgY2FwYWNpdHk6IDEwMDAsXG4gICAgc2FmZU1pbjogMjQwLFxuICAgIHNhZmVNYXg6IDg0MCxcbiAgICB0b2xlcmFuY2U6IDEuMixcbiAgICBoYXNGbG93U3Bpa2VzOiB0cnVlLFxuICAgIGZvcm11bGFMYWJlbDogJ3IodCkgPSA2ICsgMjIgc2luKDEuOHQpIFx1MjIxMiAxMiBzaW4oMy42dCknLFxuICAgIGFudGlkZXJpdmF0aXZlTGFiZWw6ICdGKHQpID0gNnQgXHUyMjEyICgyMi8xLjgpY29zKDEuOHQpICsgKDEyLzMuNiljb3MoMy42dCknLFxuICAgIHJhdGU6ICh0KSA9PiA2ICsgMjIgKiBNYXRoLnNpbigxLjggKiB0KSAtIDEyICogTWF0aC5zaW4oMy42ICogdCksXG4gICAgYW50aWRlcml2YXRpdmU6ICh0KSA9PiA2ICogdCAtICgyMiAvIDEuOCkgKiBNYXRoLmNvcygxLjggKiB0KSArICgxMiAvIDMuNikgKiBNYXRoLmNvcygzLjYgKiB0KSxcbiAgICBzZWNvbmREZXJpdmF0aXZlOiAodCkgPT4gLTIyICogMy4yNCAqIE1hdGguc2luKDEuOCAqIHQpICsgMTIgKiAxMi45NiAqIE1hdGguc2luKDMuNiAqIHQpLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTQ0VOQVJJT1MgfSBmcm9tICcuLi9kYXRhL3NjZW5hcmlvcyc7XG5pbXBvcnQgeyBjdW11bGF0aXZlSW50ZWdyYWxBdCwgZXZhbHVhdGVSaWVtYW5uLCBmb3JtYXRTaWduZWQgfSBmcm9tICcuLi9zeXN0ZW1zL2NhbGN1bHVzJztcbmltcG9ydCB7IFJpZW1hbm5FdmFsdWF0aW9uLCBSaWVtYW5uTWV0aG9kLCBTY2VuYXJpbyB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEJ1YmJsZSB7XG4gIHJ4OiBudW1iZXI7IC8vIDAuLjEgcmVsYXRpdmUgWCBpbiB0YW5rXG4gIHJ5OiBudW1iZXI7IC8vIDAuLjEgcmVsYXRpdmUgWSBpbiB3YXRlclxuICBzcGVlZDogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIERyb3BsZXQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGFtU2NlbmVDYWxsYmFja3Mge1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xuICBvblN0YXRlQ2hhbmdlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRGFtU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNhbGxiYWNrcz86IERhbVNjZW5lQ2FsbGJhY2tzO1xuXG4gIC8vIFNjZW5hcmlvICYgY2FsY3VsdXMgc3RhdGVcbiAgcHVibGljIHNjZW5hcmlvSW5kZXggPSAwO1xuICBwdWJsaWMgbWV0aG9kOiBSaWVtYW5uTWV0aG9kID0gJ2xlZnQnO1xuICBwdWJsaWMgbiA9IDY7XG4gIHB1YmxpYyBwcm9iZUFjdGl2ZSA9IGZhbHNlO1xuICBwdWJsaWMgZnRjVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHVibGljIGV2YWx1YXRpb246IFJpZW1hbm5FdmFsdWF0aW9uO1xuXG4gIC8vIEFuaW1hdGlvbiAmIHNpbXVsYXRpb24gdGltZXJzXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgZnRjU3dlZXAgPSAwOyAvLyAwIC0+IDEgYW5pbWF0aW9uIHdoZW4gRlRDIHVubG9ja2VkXG4gIHByaXZhdGUgcHJvYmVTY2FuUGhhc2UgPSAwO1xuICBwcml2YXRlIGRpc3BsYXllZFdhdGVyTGV2ZWwgPSAzODA7XG4gIHByaXZhdGUgdGFyZ2V0V2F0ZXJMZXZlbCA9IDM4MDtcbiAgcHJpdmF0ZSB0dXJiaW5lQW5nbGUgPSAwO1xuICBwcml2YXRlIHNjcnViVDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNQb2ludGVyRG93bkluR3JhcGggPSBmYWxzZTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnRGltITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdyYXBoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhc2luR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHR1cmJpbmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gQ2FudmFzIHRleHQgbGFiZWxzIChjcmlzcCBlbmdpbmVlcmluZyByZWFkb3V0cyBhbmNob3JlZCBpbnNpZGUgZ3JhcGgvYmFzaW4pXG4gIHByaXZhdGUgZm9ybXVsYVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2xIaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF4aXNZVG9wVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF4aXNZWmVyb1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBheGlzWUJvdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBheGlzWFN0YXJ0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF4aXNYTWlkVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF4aXNYRW5kVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhc2luVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFzaW5MZXZlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYXNpbldhcm5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NydWJSZWFkb3V0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIExheW91dCByZWN0cyAoY29tcHV0ZWQgcmVzcG9uc2l2ZWx5KVxuICBwcml2YXRlIGdyYXBoUmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoODAsIDc0LCA4MDAsIDI5MCk7XG4gIHByaXZhdGUgYmFzaW5SZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSg4MCwgMzkwLCA4MDAsIDE4MCk7XG5cbiAgLy8gUGFydGljbGVzXG4gIHByaXZhdGUgYnViYmxlczogQnViYmxlW10gPSBbXTtcbiAgcHJpdmF0ZSBkcm9wbGV0czogRHJvcGxldFtdID0gW107XG5cbiAgLy8gUmVzaXplIGhhbmRsZXIgcmVmIGZvciBjbGVhbiBzaHV0ZG93blxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEYW1TY2VuZScgfSk7XG4gICAgdGhpcy5ldmFsdWF0aW9uID0gZXZhbHVhdGVSaWVtYW5uKFNDRU5BUklPU1swXSwgdGhpcy5tZXRob2QsIHRoaXMubiwgdGhpcy5wcm9iZUFjdGl2ZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q2FsbGJhY2tzKGNiOiBEYW1TY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2I7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2NlbmFyaW8oKTogU2NlbmFyaW8ge1xuICAgIHJldHVybiBTQ0VOQVJJT1NbdGhpcy5zY2VuYXJpb0luZGV4XSA/PyBTQ0VOQVJJT1NbMF07XG4gIH1cblxuICBwdWJsaWMgZ2V0RGlzcGxheWVkV2F0ZXJMZXZlbCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmRpc3BsYXllZFdhdGVyTGV2ZWw7XG4gIH1cblxuICBwdWJsaWMgaXNXYXJuaW5nQWN0aXZlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldFNjZW5hcmlvKCk7XG4gICAgY29uc3Qgb3V0T2ZTYWZlID0gdGhpcy50YXJnZXRXYXRlckxldmVsIDwgcy5zYWZlTWluIHx8IHRoaXMudGFyZ2V0V2F0ZXJMZXZlbCA+IHMuc2FmZU1heDtcbiAgICBjb25zdCBoaWdoRXJyID0gIXRoaXMuZnRjVW5sb2NrZWQgJiYgIXRoaXMuZXZhbHVhdGlvbi53aXRoaW5Ub2xlcmFuY2U7XG4gICAgcmV0dXJuIG91dE9mU2FmZSB8fCBoaWdoRXJyIHx8IChzLmhhc0Zsb3dTcGlrZXMgJiYgIXRoaXMuZnRjVW5sb2NrZWQpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZGFtX2JhY2tkcm9wJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnZGFtX2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kYW1fYmFja2Ryb3AucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3R1cmJpbmVfd2hlZWwnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd0dXJiaW5lX3doZWVsJywgJ2Fzc2V0cy9zcHJpdGVzL3R1cmJpbmVfd2hlZWwucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2FkYXB0aXZlX3Byb2JlJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnYWRhcHRpdmVfcHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvYWRhcHRpdmVfcHJvYmUucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5hcmlvSW5kZXggPSAwO1xuICAgIHRoaXMubWV0aG9kID0gJ2xlZnQnO1xuICAgIHRoaXMubiA9IDY7XG4gICAgdGhpcy5wcm9iZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZnRjVW5sb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuZnRjU3dlZXAgPSAwO1xuICAgIHRoaXMucHJvYmVTY2FuUGhhc2UgPSAwO1xuICAgIHRoaXMuc2NydWJUID0gbnVsbDtcbiAgICB0aGlzLmlzUG9pbnRlckRvd25JbkdyYXBoID0gZmFsc2U7XG5cbiAgICAvLyBTZWVkIGFtYmllbnQgd2F0ZXIgYnViYmxlc1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjI7IGkrKykge1xuICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICByeDogMC4wNSArIE1hdGgucmFuZG9tKCkgKiAwLjksXG4gICAgICAgIHJ5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICBzcGVlZDogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjI0LFxuICAgICAgICByYWRpdXM6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjgsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5kcm9wbGV0cyA9IFtdO1xuXG4gICAgLy8gQmFja2Ryb3AgaW1hZ2VcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGFtX2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJnRGltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcblxuICAgIC8vIENvcmUgcHJvY2VkdXJhbCBlbmdpbmVlcmluZyBsYXllcnNcbiAgICB0aGlzLmdyYXBoR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmJhc2luR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIEh5ZHJvZWxlY3RyaWMgdHVyYmluZSB3aGVlbCBzcHJpdGUgaW5zaWRlIG91dGZsb3cgY2hhbWJlclxuICAgIHRoaXMudHVyYmluZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0dXJiaW5lX3doZWVsJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg3KTtcblxuICAgIC8vIEFkYXB0aXZlIHByb2JlIHNwcml0ZSBnbGlkaW5nIG92ZXIgY3VydmUgd2hlbiBhY3RpdmVcbiAgICB0aGlzLnByb2JlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnYWRhcHRpdmVfcHJvYmUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIENyaXNwIGNhbnZhcyB0ZXh0IG9iamVjdHNcbiAgICBjb25zdCBtb25vU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgIHN0cm9rZTogJyMwNDBjMTgnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH07XG4gICAgY29uc3QgZGlzcGxheVN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgIHN0cm9rZTogJyMwNDBjMTgnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH07XG5cbiAgICB0aGlzLmZvcm11bGFUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyAuLi5tb25vU3R5bGUsIGZvbnRTaXplOiAnMTNweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyM3ZGQzZmMnIH0pLnNldERlcHRoKDExKTtcbiAgICB0aGlzLnRvbEhpbnRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyAuLi5tb25vU3R5bGUsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnI2NiZDVlMScgfSkuc2V0T3JpZ2luKDEsIDApLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMuYXhpc1lUb3BUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyAuLi5tb25vU3R5bGUsIGZvbnRTaXplOiAnMTFweCcgfSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYXhpc1laZXJvVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzAgTC9oJywgeyAuLi5tb25vU3R5bGUsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnI2ZmZmZmZicgfSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYXhpc1lCb3RUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyAuLi5tb25vU3R5bGUsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnI2ZkYTRhZicgfSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy5heGlzWFN0YXJ0VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHsgLi4ubW9ub1N0eWxlLCBmb250U2l6ZTogJzExcHgnIH0pLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgxMSk7XG4gICAgdGhpcy5heGlzWE1pZFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IC4uLm1vbm9TdHlsZSwgZm9udFNpemU6ICcxMXB4JyB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgxMSk7XG4gICAgdGhpcy5heGlzWEVuZFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IC4uLm1vbm9TdHlsZSwgZm9udFNpemU6ICcxMXB4JyB9KS5zZXRPcmlnaW4oMSwgMCkuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy5iYXNpblRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1JFU0VSVk9JUiBCQVNJTicsIGRpc3BsYXlTdHlsZSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYmFzaW5MZXZlbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IC4uLm1vbm9TdHlsZSwgZm9udFNpemU6ICcxM3B4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzM4YmRmOCcgfSkuc2V0T3JpZ2luKDEsIDApLnNldERlcHRoKDExKTtcbiAgICB0aGlzLmJhc2luV2FyblRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IC4uLmRpc3BsYXlTdHlsZSwgZm9udFNpemU6ICcxMnB4JywgY29sb3I6ICcjZmNhNWE1JyB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLnNjcnViUmVhZG91dFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg2LCAxOCwgMzQsIDAuOTApJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBwb2ludGVyIHNjcnViYmluZyBvbiB0aGUgaW5mbG93LXJhdGUgZ3JhcGhcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZ3JhcGhSZWN0LmNvbnRhaW5zKHBvaW50ZXIueCwgcG9pbnRlci55KSkge1xuICAgICAgICB0aGlzLmlzUG9pbnRlckRvd25JbkdyYXBoID0gdHJ1ZTtcbiAgICAgICAgdGhpcy51cGRhdGVTY3J1YkZyb21Qb2ludGVyKHBvaW50ZXIueCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmdyYXBoUmVjdC5jb250YWlucyhwb2ludGVyLngsIHBvaW50ZXIueSkpIHtcbiAgICAgICAgdGhpcy51cGRhdGVTY3J1YkZyb21Qb2ludGVyKHBvaW50ZXIueCk7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLmlzUG9pbnRlckRvd25JbkdyYXBoKSB7XG4gICAgICAgIHRoaXMuc2NydWJUID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd25JbkdyYXBoID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlY29tcHV0ZVNjZW5hcmlvKHRydWUpO1xuICAgIHRoaXMudXBkYXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uUmVhZHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkU2NlbmFyaW8oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW9JbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNDRU5BUklPUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuZnRjVW5sb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZ0Y1N3ZWVwID0gMDtcbiAgICB0aGlzLnByb2JlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5uID0gNjtcbiAgICB0aGlzLnNjcnViVCA9IG51bGw7XG4gICAgdGhpcy5yZWNvbXB1dGVTY2VuYXJpbyh0cnVlKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHNldE1ldGhvZChtZXRob2Q6IFJpZW1hbm5NZXRob2QpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tZXRob2QgPT09IG1ldGhvZCkgcmV0dXJuO1xuICAgIHRoaXMubWV0aG9kID0gbWV0aG9kO1xuICAgIHRoaXMucmVjb21wdXRlU2NlbmFyaW8oZmFsc2UpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGFydGl0aW9uQ291bnQobjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDIsIE1hdGgubWluKDY0LCBNYXRoLnJvdW5kKG4pKSk7XG4gICAgaWYgKHRoaXMubiA9PT0gY2xhbXBlZCkgcmV0dXJuO1xuICAgIHRoaXMubiA9IGNsYW1wZWQ7XG4gICAgdGhpcy5yZWNvbXB1dGVTY2VuYXJpbyhmYWxzZSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQcm9iZUFjdGl2ZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wcm9iZUFjdGl2ZSA9PT0gYWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5wcm9iZUFjdGl2ZSA9IGFjdGl2ZTtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICB0aGlzLnByb2JlU2NhblBoYXNlID0gMDtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVTY2VuYXJpbyhmYWxzZSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRnRjVW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZ0Y1VubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5mdGNVbmxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5mdGNTd2VlcCA9IDA7XG4gICAgdGhpcy5yZWNvbXB1dGVTY2VuYXJpbyhmYWxzZSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlU2NlbmFyaW8oc25hcFdhdGVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmFyaW8gPSB0aGlzLmdldFNjZW5hcmlvKCk7XG4gICAgdGhpcy5ldmFsdWF0aW9uID0gZXZhbHVhdGVSaWVtYW5uKHNjZW5hcmlvLCB0aGlzLm1ldGhvZCwgdGhpcy5uLCB0aGlzLnByb2JlQWN0aXZlKTtcbiAgICBjb25zdCBhY3RpdmVOZXQgPSB0aGlzLmZ0Y1VubG9ja2VkID8gdGhpcy5ldmFsdWF0aW9uLmV4YWN0SW50ZWdyYWwgOiB0aGlzLmV2YWx1YXRpb24uc3VtO1xuICAgIHRoaXMudGFyZ2V0V2F0ZXJMZXZlbCA9IFBoYXNlci5NYXRoLkNsYW1wKHNjZW5hcmlvLmJhc2VMZXZlbCArIGFjdGl2ZU5ldCwgMjAsIHNjZW5hcmlvLmNhcGFjaXR5KTtcbiAgICBpZiAoc25hcFdhdGVyKSB7XG4gICAgICB0aGlzLmRpc3BsYXllZFdhdGVyTGV2ZWwgPSB0aGlzLnRhcmdldFdhdGVyTGV2ZWw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTY3J1YkZyb21Qb2ludGVyKHB4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBjb25zdCBwYWRMID0gNTY7XG4gICAgY29uc3QgcGFkUiA9IDIwO1xuICAgIGNvbnN0IHBsb3RMZWZ0ID0gdGhpcy5ncmFwaFJlY3QueCArIHBhZEw7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgxMCwgdGhpcy5ncmFwaFJlY3Qud2lkdGggLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCgocHggLSBwbG90TGVmdCkgLyBwbG90VywgMCwgMSk7XG4gICAgdGhpcy5zY3J1YlQgPSBzY2VuYXJpby5hICsgcmF0aW8gKiAoc2NlbmFyaW8uYiAtIHNjZW5hcmlvLmEpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHByb3BvcnRpb25hbGx5XG4gICAgY29uc3QgdGV4VyA9IDIwNDg7XG4gICAgY29uc3QgdGV4SCA9IDEwMjQ7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIHRleFcsIGhlaWdodCAvIHRleEgpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICAvLyBDb21wdXRlIHNhZmUgY2VudHJhbCBwbGF5ZmllbGQgYmV0d2VlbiB0b3AtYmFyIGFuZCBib3R0b20tY29uc29sZVxuICAgIGNvbnN0IGlzU2hvcnQgPSBoZWlnaHQgPCA0NjA7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gd2lkdGggPCA5NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzU2hvcnQgPyA1MCA6IGlzQ29tcGFjdCA/IDYyIDogNzA7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzU2hvcnQgPyA1NCA6IGlzQ29tcGFjdCA/IDY0IDogNzQ7XG4gICAgY29uc3Qgc2lkZVBhZCA9IGlzQ29tcGFjdCA/IDE2IDogTWF0aC5tYXgoMjQsIE1hdGgubWluKDcyLCB3aWR0aCAqIDAuMDU1KSk7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyODAsIHdpZHRoIC0gc2lkZVBhZCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIwMCwgaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGdhcCA9IGlzU2hvcnQgPyA4IDogMTI7XG5cbiAgICBjb25zdCBncmFwaEggPSBNYXRoLnJvdW5kKGF2YWlsSCAqIDAuNjApO1xuICAgIGNvbnN0IGJhc2luSCA9IE1hdGgubWF4KDgyLCBhdmFpbEggLSBncmFwaEggLSBnYXApO1xuXG4gICAgdGhpcy5ncmFwaFJlY3Quc2V0VG8oc2lkZVBhZCwgdG9wU2FmZSwgYXZhaWxXLCBncmFwaEgpO1xuICAgIHRoaXMuYmFzaW5SZWN0LnNldFRvKHNpZGVQYWQsIHRvcFNhZmUgKyBncmFwaEggKyBnYXAsIGF2YWlsVywgYmFzaW5IKTtcblxuICAgIC8vIFBvc2l0aW9uIHR1cmJpbmUgaW5zaWRlIHJpZ2h0IGNoYW1iZXIgb2YgYmFzaW5cbiAgICBjb25zdCB0dXJiaW5lU2l6ZSA9IFBoYXNlci5NYXRoLkNsYW1wKGJhc2luSCAqIDAuNTQsIDQyLCA5Mik7XG4gICAgdGhpcy50dXJiaW5lU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5iYXNpblJlY3QucmlnaHQgLSB0dXJiaW5lU2l6ZSAqIDAuNjYgLSAxMCwgdGhpcy5iYXNpblJlY3QuY2VudGVyWSArIDYpXG4gICAgICAuc2V0RGlzcGxheVNpemUodHVyYmluZVNpemUsIHR1cmJpbmVTaXplKTtcblxuICAgIC8vIFBvc2l0aW9uIGFkYXB0aXZlIHByb2JlIHNjYWxlXG4gICAgY29uc3QgcHJvYmVTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoZ3JhcGhIICogMC4xOSwgMzIsIDU0KTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldERpc3BsYXlTaXplKHByb2JlU2l6ZSwgcHJvYmVTaXplKTtcblxuICAgIC8vIFJlZHJhdyBzdWJ0bGUgZGFyayBzY3JpbSBiZWhpbmQgdmlld3BvcnQgZm9yIGhpZ2ggY29udHJhc3RcbiAgICB0aGlzLmJnRGltLmNsZWFyKCk7XG4gICAgdGhpcy5iZ0RpbS5maWxsU3R5bGUoMHgwNTBkMWEsIDAuNTQpO1xuICAgIHRoaXMuYmdEaW0uZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG4gIH1cblxuICBwdWJsaWMgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5mdGNVbmxvY2tlZCAmJiB0aGlzLmZ0Y1N3ZWVwIDwgMSkge1xuICAgICAgdGhpcy5mdGNTd2VlcCA9IE1hdGgubWluKDEsIHRoaXMuZnRjU3dlZXAgKyBkdCAqIDEuMzUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnByb2JlQWN0aXZlKSB7XG4gICAgICB0aGlzLnByb2JlU2NhblBoYXNlICs9IGR0ICogMC40MjtcbiAgICB9XG5cbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBsZXQgZGVzaXJlZExldmVsID0gdGhpcy50YXJnZXRXYXRlckxldmVsO1xuICAgIGxldCBpbnN0YW50UmF0ZSA9IHRoaXMuZXZhbHVhdGlvbi5zdW0gLyBNYXRoLm1heCgxLCBzY2VuYXJpby5iIC0gc2NlbmFyaW8uYSk7XG5cbiAgICBpZiAodGhpcy5zY3J1YlQgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGN1bSA9IGN1bXVsYXRpdmVJbnRlZ3JhbEF0KHNjZW5hcmlvLCB0aGlzLnNjcnViVCk7XG4gICAgICBkZXNpcmVkTGV2ZWwgPSBQaGFzZXIuTWF0aC5DbGFtcChzY2VuYXJpby5iYXNlTGV2ZWwgKyBjdW0sIDIwLCBzY2VuYXJpby5jYXBhY2l0eSk7XG4gICAgICBpbnN0YW50UmF0ZSA9IHNjZW5hcmlvLnJhdGUodGhpcy5zY3J1YlQpO1xuICAgIH1cblxuICAgIC8vIFNtb290aCBoeWRyYXVsaWMgd2F0ZXIgbGV2ZWwgcmVzcG9uc2VcbiAgICB0aGlzLmRpc3BsYXllZFdhdGVyTGV2ZWwgKz0gKGRlc2lyZWRMZXZlbCAtIHRoaXMuZGlzcGxheWVkV2F0ZXJMZXZlbCkgKiBNYXRoLm1pbigxLCBkdCAqIDYuNSk7XG5cbiAgICAvLyBTcGluIHR1cmJpbmUgd2hlZWwgcHJvcG9ydGlvbmFsIHRvIGZsb3cgbWFnbml0dWRlIChkaXJlY3Rpb24gcmV2ZXJzZXMgb24gbmVnYXRpdmUgZHJhaW4hKVxuICAgIGNvbnN0IHNwaW5TcGVlZCA9ICgwLjcgKyBNYXRoLm1pbig1LjUsIE1hdGguYWJzKGluc3RhbnRSYXRlKSAqIDAuMTYpKSAqIChpbnN0YW50UmF0ZSA8IDAgPyAtMS40IDogMS4wKTtcbiAgICB0aGlzLnR1cmJpbmVBbmdsZSArPSBzcGluU3BlZWQgKiBkdDtcbiAgICBpZiAodGhpcy50dXJiaW5lU3ByaXRlKSB7XG4gICAgICB0aGlzLnR1cmJpbmVTcHJpdGUuc2V0Um90YXRpb24odGhpcy50dXJiaW5lQW5nbGUpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBidWJibGVzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnViYmxlcykge1xuICAgICAgYi5yeSAtPSBiLnNwZWVkICogZHQ7XG4gICAgICBpZiAoYi5yeSA8IDAuMDQpIHtcbiAgICAgICAgYi5yeSA9IDAuOTY7XG4gICAgICAgIGIucnggPSAwLjA0ICsgTWF0aC5yYW5kb20oKSAqIDAuOTI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gaW5mbG93IC8gb3V0ZmxvdyB3YXRlciBkcm9wbGV0c1xuICAgIGNvbnN0IHRhbmtMZWZ0ID0gdGhpcy5iYXNpblJlY3QueCArIDQ4O1xuICAgIGNvbnN0IHRhbmtSaWdodCA9IHRoaXMuYmFzaW5SZWN0LnJpZ2h0IC0gdGhpcy50dXJiaW5lU3ByaXRlLmRpc3BsYXlXaWR0aCAtIDI2O1xuICAgIGNvbnN0IHRhbmtUb3AgPSB0aGlzLmJhc2luUmVjdC55ICsgMjY7XG4gICAgY29uc3QgdGFua0ggPSBNYXRoLm1heCg0MCwgdGhpcy5iYXNpblJlY3QuaGVpZ2h0IC0gMzQpO1xuICAgIGNvbnN0IGZpbGxSYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZGlzcGxheWVkV2F0ZXJMZXZlbCAvIHNjZW5hcmlvLmNhcGFjaXR5LCAwLjA0LCAwLjk4KTtcbiAgICBjb25zdCB3YXRlclN1cmZhY2VZID0gdGFua1RvcCArIHRhbmtIICogKDEgLSBmaWxsUmF0aW8pO1xuXG4gICAgaWYgKE1hdGgucmFuZG9tKCkgPCBNYXRoLm1pbigwLjg1LCBkdCAqIDI4KSkge1xuICAgICAgaWYgKGluc3RhbnRSYXRlID49IDApIHtcbiAgICAgICAgLy8gUG91cmluZyBpbmZsb3cgZHJvcGxldHMgZnJvbSBsZWZ0IHBpcGVcbiAgICAgICAgdGhpcy5kcm9wbGV0cy5wdXNoKHtcbiAgICAgICAgICB4OiB0YW5rTGVmdCArIDQgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgICAgeTogdGFua1RvcCArIDEwICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgICAgdng6IDM1ICsgTWF0aC5yYW5kb20oKSAqIDU1LFxuICAgICAgICAgIHZ5OiAyNSArIE1hdGgucmFuZG9tKCkgKiA0NSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgICBjb2xvcjogMHg3ZGQzZmMsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRHJhaW5pbmcgYW1iZXIvY3lhbiBkaXNjaGFyZ2UgZHJvcGxldHMgbmVhciByaWdodCB0dXJiaW5lXG4gICAgICAgIHRoaXMuZHJvcGxldHMucHVzaCh7XG4gICAgICAgICAgeDogdGFua1JpZ2h0IC0gNCxcbiAgICAgICAgICB5OiBNYXRoLm1heCh3YXRlclN1cmZhY2VZICsgNCwgdGFua1RvcCArIHRhbmtIICogMC42NSkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgICB2eDogNDUgKyBNYXRoLnJhbmRvbSgpICogNjUsXG4gICAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgICAgY29sb3I6IDB4ZmJiZjI0LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5kcm9wbGV0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZHJvcGxldHNbaV07XG4gICAgICBkLmxpZmUgKz0gZHQ7XG4gICAgICBkLnggKz0gZC52eCAqIGR0O1xuICAgICAgZC55ICs9IGQudnkgKiBkdDtcbiAgICAgIGQudnkgKz0gMTcwICogZHQ7XG4gICAgICBpZiAoZC5saWZlID49IGQubWF4TGlmZSB8fCBkLnkgPiB0YW5rVG9wICsgdGFua0gpIHtcbiAgICAgICAgdGhpcy5kcm9wbGV0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJHcmFwaCgpO1xuICAgIHRoaXMucmVuZGVyQmFzaW4oaW5zdGFudFJhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHcmFwaCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ncmFwaEdmeDtcbiAgICBjb25zdCBmeCA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBjb25zdCByID0gdGhpcy5ncmFwaFJlY3Q7XG4gICAgY29uc3Qgd2FybmluZyA9IHRoaXMuaXNXYXJuaW5nQWN0aXZlKCk7XG5cbiAgICAvLyBDb25zb2xlIHBhbmVsIGZyYW1lXG4gICAgZy5maWxsU3R5bGUoMHgwNjEzMjQsIDAuODgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHIueCwgci55LCByLndpZHRoLCByLmhlaWdodCwgMTApO1xuXG4gICAgLy8gT3V0ZXIgZ2xvdyBib3JkZXIgKHB1bHNlcyByZWQgdGludCBpZiBoaWdoIGVycm9yIC8gZmxvdyBzcGlrZSB3YXJuaW5nKVxuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNi4wKTtcbiAgICBjb25zdCBib3JkZXJDb2xvciA9IHRoaXMuZnRjVW5sb2NrZWQgPyAweDM0ZDM5OSA6IHdhcm5pbmcgPyAweGVmNDQ0NCA6IDB4MzhiZGY4O1xuICAgIGNvbnN0IGJvcmRlckFscGhhID0gdGhpcy5mdGNVbmxvY2tlZCA/IDAuODUgOiB3YXJuaW5nID8gMC40NSArIDAuNDUgKiBwdWxzZSA6IDAuNTU7XG4gICAgZy5saW5lU3R5bGUoMiwgYm9yZGVyQ29sb3IsIGJvcmRlckFscGhhKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHIueCwgci55LCByLndpZHRoLCByLmhlaWdodCwgMTApO1xuXG4gICAgLy8gRmxhc2hpbmcgY29ybmVyIExFRCBpbmRpY2F0b3JzIG9uIHRoZSBncmFwaCBjb25zb2xlIGZyYW1lXG4gICAgY29uc3QgbGVkQ29sb3IgPSB0aGlzLmZ0Y1VubG9ja2VkID8gMHgzNGQzOTkgOiB3YXJuaW5nID8gMHhmZjJhMmEgOiAweDM4YmRmODtcbiAgICBjb25zdCBsZWRBbHBoYSA9IHdhcm5pbmcgJiYgIXRoaXMuZnRjVW5sb2NrZWQgPyAwLjM1ICsgMC42NSAqIHB1bHNlIDogMC44NTtcbiAgICBjb25zdCBjb3JuZXJzID0gW1xuICAgICAgW3IueCArIDEwLCByLnkgKyAxMF0sXG4gICAgICBbci5yaWdodCAtIDEwLCByLnkgKyAxMF0sXG4gICAgICBbci54ICsgMTAsIHIuYm90dG9tIC0gMTBdLFxuICAgICAgW3IucmlnaHQgLSAxMCwgci5ib3R0b20gLSAxMF0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtjeCwgY3ldIG9mIGNvcm5lcnMpIHtcbiAgICAgIGcuZmlsbFN0eWxlKGxlZENvbG9yLCBsZWRBbHBoYSAqIDAuMzIpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgNyk7XG4gICAgICBnLmZpbGxTdHlsZShsZWRDb2xvciwgbGVkQWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgMy4yKTtcbiAgICB9XG5cbiAgICAvLyBQbG90IGFyZWEgaW5zaWRlIHBhbmVsXG4gICAgY29uc3QgcGFkTCA9IDU2O1xuICAgIGNvbnN0IHBhZFIgPSAyMDtcbiAgICBjb25zdCBwYWRUID0gMzA7XG4gICAgY29uc3QgcGFkQiA9IDI2O1xuICAgIGNvbnN0IHBsb3RYID0gci54ICsgcGFkTDtcbiAgICBjb25zdCBwbG90WSA9IHIueSArIHBhZFQ7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCg0MCwgci53aWR0aCAtIHBhZEwgLSBwYWRSKTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDQwLCByLmhlaWdodCAtIHBhZFQgLSBwYWRCKTtcblxuICAgIGNvbnN0IG1hcFggPSAodDogbnVtYmVyKSA9PiBwbG90WCArICgodCAtIHNjZW5hcmlvLmEpIC8gKHNjZW5hcmlvLmIgLSBzY2VuYXJpby5hKSkgKiBwbG90VztcbiAgICBjb25zdCBtYXBZID0gKHk6IG51bWJlcikgPT4gcGxvdFkgKyAoKHNjZW5hcmlvLnlNYXggLSB5KSAvIChzY2VuYXJpby55TWF4IC0gc2NlbmFyaW8ueU1pbikpICogcGxvdEg7XG4gICAgY29uc3QgemVyb1kgPSBtYXBZKDApO1xuXG4gICAgLy8gU3VidGxlIGVuZ2luZWVyaW5nIGdyaWRcbiAgICBnLmxpbmVTdHlsZSgxLCAweDFlM2E1ZiwgMC40NSk7XG4gICAgY29uc3QgeFRpY2tzID0gODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB4VGlja3M7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSBwbG90WCArIChwbG90VyAqIGkpIC8geFRpY2tzO1xuICAgICAgZy5saW5lQmV0d2VlbihneCwgcGxvdFksIGd4LCBwbG90WSArIHBsb3RIKTtcbiAgICB9XG4gICAgY29uc3QgeVRpY2tzID0gNDtcbiAgICBmb3IgKGxldCBqID0gMDsgaiA8PSB5VGlja3M7IGorKykge1xuICAgICAgY29uc3QgZ3kgPSBwbG90WSArIChwbG90SCAqIGopIC8geVRpY2tzO1xuICAgICAgZy5saW5lQmV0d2VlbihwbG90WCwgZ3ksIHBsb3RYICsgcGxvdFcsIGd5KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IFJpZW1hbm4gU2xpY2VzIChmYWRlIHNsaWdodGx5IGFzIEZUQyBleGFjdCBpbnRlZ3JhbCBzd2VlcHMgYWNyb3NzKVxuICAgIGNvbnN0IHNsaWNlQWxwaGFTY2FsZSA9IHRoaXMuZnRjVW5sb2NrZWQgPyBNYXRoLm1heCgwLjE4LCAxIC0gdGhpcy5mdGNTd2VlcCAqIDAuODIpIDogMS4wO1xuXG4gICAgZm9yIChjb25zdCBzbGljZSBvZiB0aGlzLmV2YWx1YXRpb24uc2xpY2VzKSB7XG4gICAgICBjb25zdCBzeDAgPSBtYXBYKHNsaWNlLngwKTtcbiAgICAgIGNvbnN0IHN4MSA9IG1hcFgoc2xpY2UueDEpO1xuICAgICAgY29uc3Qgc3cgPSBNYXRoLm1heCgxLCBzeDEgLSBzeDApO1xuXG4gICAgICBjb25zdCBwb3NDb2xvciA9IDB4MGVhNWU5OyAvLyBUcmFuc2x1Y2VudCBjb2JhbHQvY3lhbiBibHVlIGZvciBwb3NpdGl2ZSBpbmZsb3dcbiAgICAgIGNvbnN0IG5lZ0NvbG9yID0gMHhmOTczMTY7IC8vIFRyYW5zbHVjZW50IGFtYmVyL2NvcmFsIGZvciBuZWdhdGl2ZSBvdXRmbG93XG4gICAgICBjb25zdCBmaWxsQ29sID0gc2xpY2UuaXNQb3NpdGl2ZSA/IHBvc0NvbG9yIDogbmVnQ29sb3I7XG4gICAgICBjb25zdCBzdHJva2VDb2wgPSBzbGljZS5pc1Bvc2l0aXZlID8gMHg3ZGQzZmMgOiAweGZkYmE3NDtcblxuICAgICAgaWYgKHRoaXMubWV0aG9kID09PSAndHJhcGV6b2lkJykge1xuICAgICAgICBjb25zdCBweTAgPSBtYXBZKHNsaWNlLnlMZWZ0KTtcbiAgICAgICAgY29uc3QgcHkxID0gbWFwWShzbGljZS55UmlnaHQpO1xuICAgICAgICBnLmZpbGxTdHlsZShmaWxsQ29sLCAwLjM2ICogc2xpY2VBbHBoYVNjYWxlKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oc3gwLCB6ZXJvWSk7XG4gICAgICAgIGcubGluZVRvKHN4MCwgcHkwKTtcbiAgICAgICAgZy5saW5lVG8oc3gxLCBweTEpO1xuICAgICAgICBnLmxpbmVUbyhzeDEsIHplcm9ZKTtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgZy5maWxsUGF0aCgpO1xuXG4gICAgICAgIGcubGluZVN0eWxlKDEuMywgc3Ryb2tlQ29sLCAwLjc4ICogc2xpY2VBbHBoYVNjYWxlKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oc3gwLCB6ZXJvWSk7XG4gICAgICAgIGcubGluZVRvKHN4MCwgcHkwKTtcbiAgICAgICAgZy5saW5lVG8oc3gxLCBweTEpO1xuICAgICAgICBnLmxpbmVUbyhzeDEsIHplcm9ZKTtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzeSA9IG1hcFkoc2xpY2Uuc2FtcGxlWSk7XG4gICAgICAgIGNvbnN0IHJlY3RUb3AgPSBNYXRoLm1pbih6ZXJvWSwgc3kpO1xuICAgICAgICBjb25zdCByZWN0SCA9IE1hdGguYWJzKHplcm9ZIC0gc3kpO1xuXG4gICAgICAgIGcuZmlsbFN0eWxlKGZpbGxDb2wsIDAuMzYgKiBzbGljZUFscGhhU2NhbGUpO1xuICAgICAgICBnLmZpbGxSZWN0KHN4MCwgcmVjdFRvcCwgc3csIHJlY3RIKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS4zLCBzdHJva2VDb2wsIDAuNzggKiBzbGljZUFscGhhU2NhbGUpO1xuICAgICAgICBnLnN0cm9rZVJlY3Qoc3gwLCByZWN0VG9wLCBzdywgcmVjdEgpO1xuXG4gICAgICAgIC8vIFNhbXBsZSBwb2ludCBkb3QgKG9ubHkgd2hlbiBuIDw9IDM2IHNvIGl0IGRvZXNuJ3QgY2x1dHRlciBoaWdoIG4pXG4gICAgICAgIGlmICh0aGlzLm4gPD0gMzYgJiYgIXRoaXMuZnRjVW5sb2NrZWQpIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45Mik7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKG1hcFgoc2xpY2Uuc2FtcGxlVCksIHN5LCAyLjYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBTbW9vdGggRXhhY3QgSW50ZWdyYWwgU2hhZGluZyB3aGVuIEZUQyBpcyB1bmxvY2tlZCAoXHUwMzk0dCBcdTIxOTIgMCBzd2VlcCEpXG4gICAgaWYgKHRoaXMuZnRjVW5sb2NrZWQgJiYgdGhpcy5mdGNTd2VlcCA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IHN3ZWVwRW5kVCA9IHNjZW5hcmlvLmEgKyAoc2NlbmFyaW8uYiAtIHNjZW5hcmlvLmEpICogdGhpcy5mdGNTd2VlcDtcbiAgICAgIGNvbnN0IHNlZ3MgPSAxNDA7XG4gICAgICBjb25zdCBzdGVwVCA9IChzd2VlcEVuZFQgLSBzY2VuYXJpby5hKSAvIHNlZ3M7XG5cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2VnczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQwID0gc2NlbmFyaW8uYSArIGkgKiBzdGVwVDtcbiAgICAgICAgY29uc3QgdDEgPSB0MCArIHN0ZXBUO1xuICAgICAgICBjb25zdCB5MCA9IHNjZW5hcmlvLnJhdGUodDApO1xuICAgICAgICBjb25zdCB5MSA9IHNjZW5hcmlvLnJhdGUodDEpO1xuICAgICAgICBjb25zdCBpc1BvcyA9ICh5MCArIHkxKSA+PSAwO1xuICAgICAgICBnLmZpbGxTdHlsZShpc1BvcyA/IDB4MzRkMzk5IDogMHhmYjcxODUsIDAuMzQpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhtYXBYKHQwKSwgemVyb1kpO1xuICAgICAgICBnLmxpbmVUbyhtYXBYKHQwKSwgbWFwWSh5MCkpO1xuICAgICAgICBnLmxpbmVUbyhtYXBYKHQxKSwgbWFwWSh5MSkpO1xuICAgICAgICBnLmxpbmVUbyhtYXBYKHQxKSwgemVyb1kpO1xuICAgICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgICBnLmZpbGxQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdsb3dpbmcgc3dlZXAgbGFzZXIgbGluZSBkdXJpbmcgdW5sb2NrIGFuaW1hdGlvblxuICAgICAgaWYgKHRoaXMuZnRjU3dlZXAgPCAwLjk5KSB7XG4gICAgICAgIGNvbnN0IGx4ID0gbWFwWChzd2VlcEVuZFQpO1xuICAgICAgICBmeC5saW5lU3R5bGUoMi41LCAweDM0ZDM5OSwgMC45NSk7XG4gICAgICAgIGZ4LmxpbmVCZXR3ZWVuKGx4LCBwbG90WSwgbHgsIHBsb3RZICsgcGxvdEgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhvcml6b250YWwgcih0KSA9IDAgYXhpcyAoY3Jpc3AgYnJpZ2h0IGF4aXMpXG4gICAgZy5saW5lU3R5bGUoMS44LCAweGUyZThmMCwgMC44NSk7XG4gICAgZy5saW5lQmV0d2VlbihwbG90WCwgemVyb1ksIHBsb3RYICsgcGxvdFcsIHplcm9ZKTtcblxuICAgIC8vIFNtb290aCBJbmZsb3ctUmF0ZSBDdXJ2ZSByKHQpXG4gICAgY29uc3QgY3VydmVTYW1wbGVzID0gMTgwO1xuICAgIC8vIE91dGVyIGdsb3cgc3Ryb2tlXG4gICAgZy5saW5lU3R5bGUoNSwgdGhpcy5mdGNVbmxvY2tlZCA/IDB4MzRkMzk5IDogMHgzOGJkZjgsIDAuMjUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gY3VydmVTYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBzY2VuYXJpby5hICsgKChzY2VuYXJpby5iIC0gc2NlbmFyaW8uYSkgKiBpKSAvIGN1cnZlU2FtcGxlcztcbiAgICAgIGNvbnN0IGN4ID0gbWFwWCh0KTtcbiAgICAgIGNvbnN0IGN5ID0gbWFwWShzY2VuYXJpby5yYXRlKHQpKTtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhjeCwgY3kpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhjeCwgY3kpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENyaXNwIGNvcmUgY3VydmVcbiAgICBnLmxpbmVTdHlsZSgyLjQsIHRoaXMuZnRjVW5sb2NrZWQgPyAweDZlZTdiNyA6IDB4ZTBmMmZlLCAxLjApO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gY3VydmVTYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBzY2VuYXJpby5hICsgKChzY2VuYXJpby5iIC0gc2NlbmFyaW8uYSkgKiBpKSAvIGN1cnZlU2FtcGxlcztcbiAgICAgIGNvbnN0IGN4ID0gbWFwWCh0KTtcbiAgICAgIGNvbnN0IGN5ID0gbWFwWShzY2VuYXJpby5yYXRlKHQpKTtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhjeCwgY3kpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhjeCwgY3kpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEFkYXB0aXZlIFByb2JlIHZpc3VhbDogaW5mbGVjdGlvbi1wb2ludCBsb2NrcyAmIGdsaWRpbmcgcHJvYmUgZHJvbmVcbiAgICBpZiAodGhpcy5wcm9iZUFjdGl2ZSkge1xuICAgICAgY29uc3QgaW5mbGVjdGlvbnMgPSB0aGlzLmV2YWx1YXRpb24uaW5mbGVjdGlvblBvaW50cztcbiAgICAgIGZvciAoY29uc3QgaXAgb2YgaW5mbGVjdGlvbnMpIHtcbiAgICAgICAgY29uc3QgaXggPSBtYXBYKGlwKTtcbiAgICAgICAgY29uc3QgaXkgPSBtYXBZKHNjZW5hcmlvLnJhdGUoaXApKTtcbiAgICAgICAgLy8gVmVydGljYWwgZGFzaGVkIGluZmxlY3Rpb24gbG9jayBsaW5lXG4gICAgICAgIGZ4LmxpbmVTdHlsZSgxLjQsIDB4ZmJiZjI0LCAwLjY1KTtcbiAgICAgICAgZm9yIChsZXQgZHkgPSBwbG90WTsgZHkgPCBwbG90WSArIHBsb3RIOyBkeSArPSA4KSB7XG4gICAgICAgICAgZngubGluZUJldHdlZW4oaXgsIGR5LCBpeCwgTWF0aC5taW4ocGxvdFkgKyBwbG90SCwgZHkgKyA0KSk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gUHVsc2luZyBsb2NrIHJldGljbGUgb24gY3VydmVcbiAgICAgICAgY29uc3QgcmluZ1IgPSA3ICsgMyAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUuNSArIGlwKTtcbiAgICAgICAgZngubGluZVN0eWxlKDIsIDB4ZmJiZjI0LCAwLjk1KTtcbiAgICAgICAgZnguc3Ryb2tlQ2lyY2xlKGl4LCBpeSwgcmluZ1IpO1xuICAgICAgICBmeC5maWxsU3R5bGUoMHhmZWYwOGEsIDEpO1xuICAgICAgICBmeC5maWxsQ2lyY2xlKGl4LCBpeSwgMyk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdsaWRlIGFkYXB0aXZlIHByb2JlIHNwcml0ZSBzbW9vdGhseSBhbG9uZyB0aGUgY3VydmVcbiAgICAgIGNvbnN0IHNjYW5SYXRpbyA9IDAuNSAtIDAuNSAqIE1hdGguY29zKHRoaXMucHJvYmVTY2FuUGhhc2UgKiBNYXRoLlBJKTtcbiAgICAgIGNvbnN0IHByb2JlVCA9IHNjZW5hcmlvLmEgKyBzY2FuUmF0aW8gKiAoc2NlbmFyaW8uYiAtIHNjZW5hcmlvLmEpO1xuICAgICAgY29uc3QgcHggPSBtYXBYKHByb2JlVCk7XG4gICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkNsYW1wKG1hcFkoc2NlbmFyaW8ucmF0ZShwcm9iZVQpKSAtIDIyLCBwbG90WSArIDEyLCBwbG90WSArIHBsb3RIIC0gMTIpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHB4LCBweSk7XG5cbiAgICAgIC8vIFNvbmFyIGJlYW0gZnJvbSBwcm9iZSBkb3duIHRvIGN1cnZlXG4gICAgICBmeC5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuNTUpO1xuICAgICAgZngubGluZUJldHdlZW4ocHgsIHB5ICsgMTAsIHB4LCBtYXBZKHNjZW5hcmlvLnJhdGUocHJvYmVUKSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIEludGVyYWN0aXZlIFNjcnViIEN1cnNvclxuICAgIGlmICh0aGlzLnNjcnViVCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgc3ggPSBtYXBYKHRoaXMuc2NydWJUKTtcbiAgICAgIGNvbnN0IHN5ID0gbWFwWShzY2VuYXJpby5yYXRlKHRoaXMuc2NydWJUKSk7XG4gICAgICBjb25zdCBjdW0gPSBjdW11bGF0aXZlSW50ZWdyYWxBdChzY2VuYXJpbywgdGhpcy5zY3J1YlQpO1xuXG4gICAgICBmeC5saW5lU3R5bGUoMS41LCAweDdkZDNmYywgMC44NSk7XG4gICAgICBmeC5saW5lQmV0d2VlbihzeCwgcGxvdFksIHN4LCBwbG90WSArIHBsb3RIKTtcbiAgICAgIGZ4LmZpbGxTdHlsZSgweDM4YmRmOCwgMSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHN4LCBzeSwgNC41KTtcblxuICAgICAgdGhpcy5zY3J1YlJlYWRvdXRUZXh0XG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRUZXh0KGB0PSR7dGhpcy5zY3J1YlQudG9GaXhlZCgyKX1oIHwgcj0ke2Zvcm1hdFNpZ25lZChzY2VuYXJpby5yYXRlKHRoaXMuc2NydWJUKSwgMSl9IEwvaCB8IFx1MjIyQj0ke2Zvcm1hdFNpZ25lZChjdW0sIDEpfSBMYClcbiAgICAgICAgLnNldFBvc2l0aW9uKFBoYXNlci5NYXRoLkNsYW1wKHN4LCBwbG90WCArIDEyMCwgcGxvdFggKyBwbG90VyAtIDEyMCksIHBsb3RZICsgMjIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcnViUmVhZG91dFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNyaXNwIGNhbnZhcyBsYWJlbHNcbiAgICB0aGlzLmZvcm11bGFUZXh0XG4gICAgICAuc2V0VGV4dChgJHtzY2VuYXJpby5mb3JtdWxhTGFiZWx9ICAgW2E9JHtzY2VuYXJpby5hfSwgYj0ke3NjZW5hcmlvLmJ9XWApXG4gICAgICAuc2V0UG9zaXRpb24oci54ICsgMjIsIHIueSArIDgpO1xuXG4gICAgY29uc3Qgc3RhdHVzQ29weSA9IHRoaXMuZnRjVW5sb2NrZWRcbiAgICAgID8gYEZUQyBFWEFDVDogJHtmb3JtYXRTaWduZWQodGhpcy5ldmFsdWF0aW9uLmV4YWN0SW50ZWdyYWwsIDIpfSBMYFxuICAgICAgOiB0aGlzLmV2YWx1YXRpb24ud2l0aGluVG9sZXJhbmNlXG4gICAgICAgID8gYFJFQURZIFx1MjAxNCBQUkVTUyBMT0NLIEZUQyAoRSlgXG4gICAgICAgIDogYFRBUkdFVCBUT0w6IFx1MDBCMSR7c2NlbmFyaW8udG9sZXJhbmNlLnRvRml4ZWQoMSl9IExgO1xuXG4gICAgdGhpcy50b2xIaW50VGV4dFxuICAgICAgLnNldFRleHQoc3RhdHVzQ29weSlcbiAgICAgIC5zZXRDb2xvcih0aGlzLmZ0Y1VubG9ja2VkIHx8IHRoaXMuZXZhbHVhdGlvbi53aXRoaW5Ub2xlcmFuY2UgPyAnIzM0ZDM5OScgOiAnI2ZiYmYyNCcpXG4gICAgICAuc2V0UG9zaXRpb24oci5yaWdodCAtIDIyLCByLnkgKyA5KTtcblxuICAgIHRoaXMuYXhpc1lUb3BUZXh0LnNldFRleHQoYCske3NjZW5hcmlvLnlNYXh9YCkuc2V0UG9zaXRpb24ocGxvdFggLSA4LCBwbG90WSArIDQpO1xuICAgIHRoaXMuYXhpc1laZXJvVGV4dC5zZXRQb3NpdGlvbihwbG90WCAtIDgsIHplcm9ZKTtcbiAgICB0aGlzLmF4aXNZQm90VGV4dC5zZXRUZXh0KGAke3NjZW5hcmlvLnlNaW59YCkuc2V0UG9zaXRpb24ocGxvdFggLSA4LCBwbG90WSArIHBsb3RIIC0gNCk7XG5cbiAgICB0aGlzLmF4aXNYU3RhcnRUZXh0LnNldFRleHQoYHQ9JHtzY2VuYXJpby5hfWhgKS5zZXRQb3NpdGlvbihwbG90WCwgcGxvdFkgKyBwbG90SCArIDUpO1xuICAgIHRoaXMuYXhpc1hNaWRUZXh0LnNldFRleHQoYHQ9JHsoKHNjZW5hcmlvLmEgKyBzY2VuYXJpby5iKSAqIDAuNSkudG9GaXhlZCgxKX1oYCkuc2V0UG9zaXRpb24ocGxvdFggKyBwbG90VyAqIDAuNSwgcGxvdFkgKyBwbG90SCArIDUpO1xuICAgIHRoaXMuYXhpc1hFbmRUZXh0LnNldFRleHQoYHQ9JHtzY2VuYXJpby5ifWhgKS5zZXRQb3NpdGlvbihwbG90WCArIHBsb3RXLCBwbG90WSArIHBsb3RIICsgNSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJhc2luKGluc3RhbnRSYXRlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiID0gdGhpcy5iYXNpbkdmeDtcbiAgICBiLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBjb25zdCByID0gdGhpcy5iYXNpblJlY3Q7XG4gICAgY29uc3Qgb3V0T2ZTYWZlID0gdGhpcy5kaXNwbGF5ZWRXYXRlckxldmVsIDwgc2NlbmFyaW8uc2FmZU1pbiB8fCB0aGlzLmRpc3BsYXllZFdhdGVyTGV2ZWwgPiBzY2VuYXJpby5zYWZlTWF4O1xuXG4gICAgLy8gT3V0ZXIgZGFtIGNyb3NzLXNlY3Rpb24gY2FzaW5nXG4gICAgYi5maWxsU3R5bGUoMHgwNzE1MjYsIDAuODgpO1xuICAgIGIuZmlsbFJvdW5kZWRSZWN0KHIueCwgci55LCByLndpZHRoLCByLmhlaWdodCwgMTApO1xuICAgIGIubGluZVN0eWxlKDIsIG91dE9mU2FmZSA/IDB4ZWY0NDQ0IDogMHgzOGJkZjgsIG91dE9mU2FmZSA/IDAuODUgOiAwLjQ1KTtcbiAgICBiLnN0cm9rZVJvdW5kZWRSZWN0KHIueCwgci55LCByLndpZHRoLCByLmhlaWdodCwgMTApO1xuXG4gICAgLy8gSW50ZXJpb3IgY29uY3JldGUgcmVzZXJ2b2lyIHRhbmsgZ2VvbWV0cnlcbiAgICBjb25zdCBwaXBlWm9uZVcgPSA0NjtcbiAgICBjb25zdCB0dXJiaW5lWm9uZVcgPSBNYXRoLm1heCg2NiwgdGhpcy50dXJiaW5lU3ByaXRlLmRpc3BsYXlXaWR0aCArIDI0KTtcbiAgICBjb25zdCB0YW5rWCA9IHIueCArIHBpcGVab25lVztcbiAgICBjb25zdCB0YW5rWSA9IHIueSArIDI2O1xuICAgIGNvbnN0IHRhbmtXID0gTWF0aC5tYXgoMTAwLCByLndpZHRoIC0gcGlwZVpvbmVXIC0gdHVyYmluZVpvbmVXKTtcbiAgICBjb25zdCB0YW5rSCA9IE1hdGgubWF4KDQwLCByLmhlaWdodCAtIDM0KTtcblxuICAgIC8vIENvbmNyZXRlIHRhbmsgaW50ZXJpb3Igd2FsbFxuICAgIGIuZmlsbFN0eWxlKDB4MDMwYzE3LCAwLjkyKTtcbiAgICBiLmZpbGxSZWN0KHRhbmtYLCB0YW5rWSwgdGFua1csIHRhbmtIKTtcblxuICAgIC8vIExlZnQgSW5mbG93IFBpcGVcbiAgICBjb25zdCBwaXBlWSA9IHRhbmtZICsgODtcbiAgICBiLmZpbGxTdHlsZSgweDMzNDE1NSwgMSk7XG4gICAgYi5maWxsUmVjdChyLnggKyA4LCBwaXBlWSwgcGlwZVpvbmVXIC0gNCwgMTQpO1xuICAgIGIubGluZVN0eWxlKDEuNSwgMHg2NDc0OGIsIDAuOSk7XG4gICAgYi5zdHJva2VSZWN0KHIueCArIDgsIHBpcGVZLCBwaXBlWm9uZVcgLSA0LCAxNCk7XG5cbiAgICAvLyBBbmltYXRlZCB3YXRlciBzdHJlYW0gcG91cmluZyBmcm9tIGxlZnQgaW5mbG93IHBpcGUgd2hlbiByYXRlID49IDBcbiAgICBjb25zdCBmaWxsUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmRpc3BsYXllZFdhdGVyTGV2ZWwgLyBzY2VuYXJpby5jYXBhY2l0eSwgMC4wNCwgMC45OCk7XG4gICAgY29uc3Qgc3VyZmFjZVkgPSB0YW5rWSArIHRhbmtIICogKDEgLSBmaWxsUmF0aW8pO1xuXG4gICAgaWYgKGluc3RhbnRSYXRlID49IC0wLjUpIHtcbiAgICAgIGNvbnN0IHN0cmVhbUFscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAoMC4zNSArIE1hdGguYWJzKGluc3RhbnRSYXRlKSAqIDAuMDMsIDAuMzUsIDAuOTIpO1xuICAgICAgYi5maWxsU3R5bGUoMHgzOGJkZjgsIHN0cmVhbUFscGhhKTtcbiAgICAgIGIuYmVnaW5QYXRoKCk7XG4gICAgICBiLm1vdmVUbyh0YW5rWCwgcGlwZVkgKyAzKTtcbiAgICAgIGIubGluZVRvKHRhbmtYICsgMTYsIHBpcGVZICsgMyk7XG4gICAgICBiLmxpbmVUbyh0YW5rWCArIDMwLCBzdXJmYWNlWSArIDQpO1xuICAgICAgYi5saW5lVG8odGFua1ggKyA2LCBzdXJmYWNlWSArIDQpO1xuICAgICAgYi5jbG9zZVBhdGgoKTtcbiAgICAgIGIuZmlsbFBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBSZXNlcnZvaXIgV2F0ZXIgQm9keSB3aXRoIGR1YWwtd2F2ZSBzdXJmYWNlXG4gICAgY29uc3Qgd2F2ZVNlZ3MgPSA0NDtcbiAgICBjb25zdCB3YXZlQW1wID0gMi42ICsgTWF0aC5taW4oNC41LCBNYXRoLmFicyhpbnN0YW50UmF0ZSkgKiAwLjEyKTtcblxuICAgIC8vIEJhY2sgdHJhbnNsdWNlbnQgd2F2ZVxuICAgIGIuZmlsbFN0eWxlKDB4MDI4NGM3LCAwLjU1KTtcbiAgICBiLmJlZ2luUGF0aCgpO1xuICAgIGIubW92ZVRvKHRhbmtYLCB0YW5rWSArIHRhbmtIKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB3YXZlU2VnczsgaSsrKSB7XG4gICAgICBjb25zdCByYXRpbyA9IGkgLyB3YXZlU2VncztcbiAgICAgIGNvbnN0IHd4ID0gdGFua1ggKyByYXRpbyAqIHRhbmtXO1xuICAgICAgY29uc3Qgd3kgPVxuICAgICAgICBzdXJmYWNlWSArXG4gICAgICAgIE1hdGguc2luKHJhdGlvICogTWF0aC5QSSAqIDUgKyB0aGlzLnNpbVRpbWUgKiAzLjQpICogd2F2ZUFtcCAqIDAuNzUgK1xuICAgICAgICBNYXRoLmNvcyhyYXRpbyAqIE1hdGguUEkgKiA5IC0gdGhpcy5zaW1UaW1lICogMi4yKSAqICh3YXZlQW1wICogMC4zNSk7XG4gICAgICBiLmxpbmVUbyh3eCwgUGhhc2VyLk1hdGguQ2xhbXAod3ksIHRhbmtZICsgMiwgdGFua1kgKyB0YW5rSCAtIDIpKTtcbiAgICB9XG4gICAgYi5saW5lVG8odGFua1ggKyB0YW5rVywgdGFua1kgKyB0YW5rSCk7XG4gICAgYi5jbG9zZVBhdGgoKTtcbiAgICBiLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBGcm9udCBicmlnaHQgdHJhbnNsdWNlbnQgd2F0ZXIgbGF5ZXJcbiAgICBjb25zdCB3YXRlckNvbG9yID0gb3V0T2ZTYWZlID8gMHgwZWE1ZTkgOiAweDAzNjlhMTtcbiAgICBiLmZpbGxTdHlsZSh3YXRlckNvbG9yLCAwLjcyKTtcbiAgICBiLmJlZ2luUGF0aCgpO1xuICAgIGIubW92ZVRvKHRhbmtYLCB0YW5rWSArIHRhbmtIKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB3YXZlU2VnczsgaSsrKSB7XG4gICAgICBjb25zdCByYXRpbyA9IGkgLyB3YXZlU2VncztcbiAgICAgIGNvbnN0IHd4ID0gdGFua1ggKyByYXRpbyAqIHRhbmtXO1xuICAgICAgY29uc3Qgd3kgPVxuICAgICAgICBzdXJmYWNlWSArXG4gICAgICAgIE1hdGguc2luKHJhdGlvICogTWF0aC5QSSAqIDQgLSB0aGlzLnNpbVRpbWUgKiA0LjEpICogd2F2ZUFtcCArXG4gICAgICAgIE1hdGguc2luKHJhdGlvICogTWF0aC5QSSAqIDExICsgdGhpcy5zaW1UaW1lICogMi44KSAqICh3YXZlQW1wICogMC4zKTtcbiAgICAgIGIubGluZVRvKHd4LCBQaGFzZXIuTWF0aC5DbGFtcCh3eSwgdGFua1kgKyAyLCB0YW5rWSArIHRhbmtIIC0gMikpO1xuICAgIH1cbiAgICBiLmxpbmVUbyh0YW5rWCArIHRhbmtXLCB0YW5rWSArIHRhbmtIKTtcbiAgICBiLmNsb3NlUGF0aCgpO1xuICAgIGIuZmlsbFBhdGgoKTtcblxuICAgIC8vIEdsb3dpbmcgd2F0ZXIgY3Jlc3QgbGluZVxuICAgIGIubGluZVN0eWxlKDIsIDB4YmFlNmZkLCAwLjg1KTtcbiAgICBiLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHdhdmVTZWdzOyBpKyspIHtcbiAgICAgIGNvbnN0IHJhdGlvID0gaSAvIHdhdmVTZWdzO1xuICAgICAgY29uc3Qgd3ggPSB0YW5rWCArIHJhdGlvICogdGFua1c7XG4gICAgICBjb25zdCB3eSA9XG4gICAgICAgIHN1cmZhY2VZICtcbiAgICAgICAgTWF0aC5zaW4ocmF0aW8gKiBNYXRoLlBJICogNCAtIHRoaXMuc2ltVGltZSAqIDQuMSkgKiB3YXZlQW1wICtcbiAgICAgICAgTWF0aC5zaW4ocmF0aW8gKiBNYXRoLlBJICogMTEgKyB0aGlzLnNpbVRpbWUgKiAyLjgpICogKHdhdmVBbXAgKiAwLjMpO1xuICAgICAgaWYgKGkgPT09IDApIGIubW92ZVRvKHd4LCBQaGFzZXIuTWF0aC5DbGFtcCh3eSwgdGFua1kgKyAyLCB0YW5rWSArIHRhbmtIIC0gMikpO1xuICAgICAgZWxzZSBiLmxpbmVUbyh3eCwgUGhhc2VyLk1hdGguQ2xhbXAod3ksIHRhbmtZICsgMiwgdGFua1kgKyB0YW5rSCAtIDIpKTtcbiAgICB9XG4gICAgYi5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBSaXNpbmcgYnViYmxlcyBpbnNpZGUgd2F0ZXJcbiAgICBmb3IgKGNvbnN0IGJ1YiBvZiB0aGlzLmJ1YmJsZXMpIHtcbiAgICAgIGNvbnN0IGJ4ID0gdGFua1ggKyBidWIucnggKiB0YW5rVztcbiAgICAgIGNvbnN0IGJ5ID0gc3VyZmFjZVkgKyA2ICsgYnViLnJ5ICogTWF0aC5tYXgoMCwgdGFua1kgKyB0YW5rSCAtIHN1cmZhY2VZIC0gMTApO1xuICAgICAgaWYgKGJ5ID4gc3VyZmFjZVkgKyA0ICYmIGJ5IDwgdGFua1kgKyB0YW5rSCAtIDMpIHtcbiAgICAgICAgYi5saW5lU3R5bGUoMSwgMHhiYWU2ZmQsIDAuNSk7XG4gICAgICAgIGIuc3Ryb2tlQ2lyY2xlKGJ4LCBieSwgYnViLnJhZGl1cyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3BsYXNoICYgZHJhaW5hZ2UgZHJvcGxldHNcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kcm9wbGV0cykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gZC5saWZlIC8gZC5tYXhMaWZlKTtcbiAgICAgIGIuZmlsbFN0eWxlKGQuY29sb3IsIGFscGhhKTtcbiAgICAgIGIuZmlsbENpcmNsZShkLngsIGQueSwgMi4zKTtcbiAgICB9XG5cbiAgICAvLyBTYWZlIENhcGFjaXR5IFpvbmUgR2F1Z2UgYWxvbmcgcmlnaHQgaW5uZXIgdGFuayB3YWxsXG4gICAgY29uc3Qgc2FmZVRvcFkgPSB0YW5rWSArIHRhbmtIICogKDEgLSBzY2VuYXJpby5zYWZlTWF4IC8gc2NlbmFyaW8uY2FwYWNpdHkpO1xuICAgIGNvbnN0IHNhZmVCb3RZID0gdGFua1kgKyB0YW5rSCAqICgxIC0gc2NlbmFyaW8uc2FmZU1pbiAvIHNjZW5hcmlvLmNhcGFjaXR5KTtcbiAgICBjb25zdCBnYXVnZVggPSB0YW5rWCArIHRhbmtXIC0gMTQ7XG5cbiAgICAvLyBTYWZlIHpvbmUgZ3JlZW4gYnJhY2tldFxuICAgIGIuZmlsbFN0eWxlKDB4MzRkMzk5LCAwLjI1KTtcbiAgICBiLmZpbGxSZWN0KGdhdWdlWCwgc2FmZVRvcFksIDgsIE1hdGgubWF4KDQsIHNhZmVCb3RZIC0gc2FmZVRvcFkpKTtcbiAgICBiLmxpbmVTdHlsZSgxLjUsIDB4MzRkMzk5LCAwLjg1KTtcbiAgICBiLmxpbmVCZXR3ZWVuKGdhdWdlWCAtIDQsIHNhZmVUb3BZLCBnYXVnZVggKyAxMCwgc2FmZVRvcFkpO1xuICAgIGIubGluZUJldHdlZW4oZ2F1Z2VYIC0gNCwgc2FmZUJvdFksIGdhdWdlWCArIDEwLCBzYWZlQm90WSk7XG5cbiAgICAvLyBDdXJyZW50IGxldmVsIHBvaW50ZXIgb24gZ2F1Z2VcbiAgICBiLmZpbGxTdHlsZShvdXRPZlNhZmUgPyAweGVmNDQ0NCA6IDB4N2RkM2ZjLCAxKTtcbiAgICBiLmZpbGxUcmlhbmdsZShnYXVnZVggLSA4LCBzdXJmYWNlWSwgZ2F1Z2VYIC0gMSwgc3VyZmFjZVkgLSA0LCBnYXVnZVggLSAxLCBzdXJmYWNlWSArIDQpO1xuXG4gICAgLy8gUmlnaHQgT3V0ZmxvdyBUdXJiaW5lIENvbmR1aXRcbiAgICBjb25zdCBjb25kdWl0WSA9IHRhbmtZICsgdGFua0ggKiAwLjU2O1xuICAgIGIuZmlsbFN0eWxlKGluc3RhbnRSYXRlIDwgMCA/IDB4Zjk3MzE2IDogMHgxZTI5M2IsIGluc3RhbnRSYXRlIDwgMCA/IDAuNTUgOiAwLjkpO1xuICAgIGIuZmlsbFJlY3QodGFua1ggKyB0YW5rVywgY29uZHVpdFksIDE2LCAxNik7XG4gICAgYi5saW5lU3R5bGUoMS41LCAweDY0NzQ4YiwgMC45KTtcbiAgICBiLnN0cm9rZVJlY3QodGFua1ggKyB0YW5rVywgY29uZHVpdFksIDE2LCAxNik7XG5cbiAgICAvLyBDb25jcmV0ZSB0YW5rIHJpbSBib3JkZXJcbiAgICBiLmxpbmVTdHlsZSgyLCAweDQ3NTU2OSwgMC45NSk7XG4gICAgYi5zdHJva2VSZWN0KHRhbmtYLCB0YW5rWSwgdGFua1csIHRhbmtIKTtcblxuICAgIC8vIEJhc2luIGxhYmVsc1xuICAgIGNvbnN0IGZsb3dEaXIgPSBpbnN0YW50UmF0ZSA+PSAwID8gJ1x1MjVCMiBJTkZMT1cnIDogJ1x1MjVCQyBEUkFJTklORyc7XG4gICAgdGhpcy5iYXNpblRpdGxlVGV4dFxuICAgICAgLnNldFRleHQoYFJFU0VSVk9JUiBCQVNJTiAgXHUwMEI3ICAke2Zsb3dEaXJ9YClcbiAgICAgIC5zZXRDb2xvcihpbnN0YW50UmF0ZSA+PSAwID8gJyM3ZGQzZmMnIDogJyNmZGJhNzQnKVxuICAgICAgLnNldFBvc2l0aW9uKHIueCArIDE0LCByLnkgKyA2KTtcblxuICAgIHRoaXMuYmFzaW5MZXZlbFRleHRcbiAgICAgIC5zZXRUZXh0KGAke3RoaXMuZGlzcGxheWVkV2F0ZXJMZXZlbC50b0ZpeGVkKDApfSAvICR7c2NlbmFyaW8uY2FwYWNpdHl9IExgKVxuICAgICAgLnNldENvbG9yKG91dE9mU2FmZSA/ICcjZmNhNWE1JyA6ICcjMzRkMzk5JylcbiAgICAgIC5zZXRQb3NpdGlvbihyLnJpZ2h0IC0gMTQsIHIueSArIDYpO1xuXG4gICAgaWYgKHRoaXMuZGlzcGxheWVkV2F0ZXJMZXZlbCA+IHNjZW5hcmlvLnNhZmVNYXgpIHtcbiAgICAgIHRoaXMuYmFzaW5XYXJuVGV4dC5zZXRUZXh0KCdcdTI2QTAgT1ZFUkZMT1cgUklTSycpLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24oci5jZW50ZXJYLCByLnkgKyA2KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZGlzcGxheWVkV2F0ZXJMZXZlbCA8IHNjZW5hcmlvLnNhZmVNaW4pIHtcbiAgICAgIHRoaXMuYmFzaW5XYXJuVGV4dC5zZXRUZXh0KCdcdTI2QTAgTE9XLUxFVkVMIFdBUk5JTkcnKS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHIuY2VudGVyWCwgci55ICsgNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmFzaW5XYXJuVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBSaWVtYW5uRXZhbHVhdGlvbiwgUmllbWFubk1ldGhvZCwgUmllbWFublNsaWNlLCBTY2VuYXJpbyB9IGZyb20gJy4uL3R5cGVzJztcblxuLyoqXG4gKiBGaW5kcyBpbnRlcmlvciBpbmZsZWN0aW9uIHBvaW50cyB3aGVyZSByJycodCkgY2hhbmdlcyBzaWduIG9uIChhLCBiKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGZpbmRJbmZsZWN0aW9uUG9pbnRzKHNjZW5hcmlvOiBTY2VuYXJpbyk6IG51bWJlcltdIHtcbiAgY29uc3QgeyBhLCBiLCBzZWNvbmREZXJpdmF0aXZlIH0gPSBzY2VuYXJpbztcbiAgY29uc3Qgc3RlcHMgPSA0MDA7XG4gIGNvbnN0IGR0ID0gKGIgLSBhKSAvIHN0ZXBzO1xuICBjb25zdCByb290czogbnVtYmVyW10gPSBbXTtcblxuICBsZXQgcHJldlQgPSBhICsgMWUtNDtcbiAgbGV0IHByZXZWYWwgPSBzZWNvbmREZXJpdmF0aXZlKHByZXZUKTtcblxuICBmb3IgKGxldCBpID0gMTsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCBjdXJyVCA9IGEgKyBpICogZHQ7XG4gICAgY29uc3QgY3VyclZhbCA9IHNlY29uZERlcml2YXRpdmUoY3VyclQpO1xuICAgIGlmIChwcmV2VmFsID09PSAwKSB7XG4gICAgICByb290cy5wdXNoKHByZXZUKTtcbiAgICB9IGVsc2UgaWYgKChwcmV2VmFsIDwgMCAmJiBjdXJyVmFsID4gMCkgfHwgKHByZXZWYWwgPiAwICYmIGN1cnJWYWwgPCAwKSkge1xuICAgICAgLy8gQmlzZWN0aW9uIHJlZmluZW1lbnQgZm9yIGNyaXNwIGluZmxlY3Rpb24gbG9ja1xuICAgICAgbGV0IGxvID0gcHJldlQ7XG4gICAgICBsZXQgaGkgPSBjdXJyVDtcbiAgICAgIGxldCBsb1ZhbCA9IHByZXZWYWw7XG4gICAgICBmb3IgKGxldCBpdGVyID0gMDsgaXRlciA8IDE0OyBpdGVyKyspIHtcbiAgICAgICAgY29uc3QgbWlkID0gMC41ICogKGxvICsgaGkpO1xuICAgICAgICBjb25zdCBtaWRWYWwgPSBzZWNvbmREZXJpdmF0aXZlKG1pZCk7XG4gICAgICAgIGlmICgobG9WYWwgPCAwICYmIG1pZFZhbCA8IDApIHx8IChsb1ZhbCA+IDAgJiYgbWlkVmFsID4gMCkpIHtcbiAgICAgICAgICBsbyA9IG1pZDtcbiAgICAgICAgICBsb1ZhbCA9IG1pZFZhbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBoaSA9IG1pZDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY29uc3Qgcm9vdCA9IDAuNSAqIChsbyArIGhpKTtcbiAgICAgIGlmIChyb290ID4gYSArIDAuMDggJiYgcm9vdCA8IGIgLSAwLjA4KSB7XG4gICAgICAgIGlmIChyb290cy5sZW5ndGggPT09IDAgfHwgcm9vdCAtIHJvb3RzW3Jvb3RzLmxlbmd0aCAtIDFdID4gMC4xMikge1xuICAgICAgICAgIHJvb3RzLnB1c2gocm9vdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcHJldlQgPSBjdXJyVDtcbiAgICBwcmV2VmFsID0gY3VyclZhbDtcbiAgfVxuXG4gIHJldHVybiByb290cztcbn1cblxuLyoqXG4gKiBCdWlsZHMgcGFydGl0aW9uIGtub3RzIG9uIFthLCBiXS5cbiAqIFdoZW4gYWRhcHRpdmUgcHJvYmUgaXMgYWN0aXZlLCBhbGlnbnMgcGFydGl0aW9uIGtub3RzIHRvIGluZmxlY3Rpb24gcG9pbnRzXG4gKiBhbmQgYWxsb2NhdGVzIGV4dHJhIGRlbnNpdHkgaW4gaGlnaC1jdXJ2YXR1cmUgc2VnbWVudHMuXG4gKi9cbmZ1bmN0aW9uIGJ1aWxkUGFydGl0aW9uS25vdHMoc2NlbmFyaW86IFNjZW5hcmlvLCBuOiBudW1iZXIsIHByb2JlQWN0aXZlOiBib29sZWFuLCBpbmZsZWN0aW9uczogbnVtYmVyW10pOiBudW1iZXJbXSB7XG4gIGNvbnN0IHsgYSwgYiB9ID0gc2NlbmFyaW87XG4gIGNvbnN0IGNvdW50ID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oNjQsIE1hdGgucm91bmQobikpKTtcblxuICBpZiAoIXByb2JlQWN0aXZlIHx8IGluZmxlY3Rpb25zLmxlbmd0aCA9PT0gMCkge1xuICAgIGNvbnN0IGtub3RzOiBudW1iZXJbXSA9IFtdO1xuICAgIGNvbnN0IGR0ID0gKGIgLSBhKSAvIGNvdW50O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IGNvdW50OyBpKyspIHtcbiAgICAgIGtub3RzLnB1c2goYSArIGkgKiBkdCk7XG4gICAgfVxuICAgIHJldHVybiBrbm90cztcbiAgfVxuXG4gIC8vIEFkYXB0aXZlIFByb2JlOiBndWFyYW50ZWUgZXZlcnkgaW5mbGVjdGlvbiBwb2ludCBpcyBhIHBhcnRpdGlvbiBrbm90LFxuICAvLyBhbmQgZGlzdHJpYnV0ZSByZW1haW5pbmcgc2xpY2VzIHByb3BvcnRpb25hbGx5IHRvIHNlZ21lbnQgYXJjL2N1cnZhdHVyZSB3ZWlnaHQuXG4gIGNvbnN0IGFuY2hvcnMgPSBbYSwgLi4uaW5mbGVjdGlvbnMsIGJdO1xuICBjb25zdCBzZWdDb3VudCA9IGFuY2hvcnMubGVuZ3RoIC0gMTtcblxuICAvLyBJZiBjb3VudCBpcyBzbWFsbGVyIHRoYW4gc2VnQ291bnQsIHBpY2sgZXZlbmx5IHNwYWNlZCBrbm90cyBwbHVzIGNsb3Nlc3QgaW5mbGVjdGlvbnNcbiAgaWYgKGNvdW50IDw9IHNlZ0NvdW50KSB7XG4gICAgY29uc3Qga25vdHM6IG51bWJlcltdID0gW2FdO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgaWR4ID0gTWF0aC5yb3VuZCgoaSAvIGNvdW50KSAqIChhbmNob3JzLmxlbmd0aCAtIDEpKTtcbiAgICAgIGtub3RzLnB1c2goYW5jaG9yc1tpZHhdKTtcbiAgICB9XG4gICAga25vdHMucHVzaChiKTtcbiAgICByZXR1cm4ga25vdHM7XG4gIH1cblxuICAvLyBDb21wdXRlIGN1cnZhdHVyZSB3ZWlnaHQgcGVyIHNlZ21lbnRcbiAgY29uc3Qgd2VpZ2h0czogbnVtYmVyW10gPSBbXTtcbiAgbGV0IHRvdGFsV2VpZ2h0ID0gMDtcbiAgZm9yIChsZXQgcyA9IDA7IHMgPCBzZWdDb3VudDsgcysrKSB7XG4gICAgY29uc3QgeDAgPSBhbmNob3JzW3NdO1xuICAgIGNvbnN0IHgxID0gYW5jaG9yc1tzICsgMV07XG4gICAgY29uc3QgbGVuID0geDEgLSB4MDtcbiAgICBjb25zdCBtaWQgPSAwLjUgKiAoeDAgKyB4MSk7XG4gICAgY29uc3QgY3VydiA9IE1hdGguYWJzKHNjZW5hcmlvLnNlY29uZERlcml2YXRpdmUobWlkKSk7XG4gICAgY29uc3QgdyA9IGxlbiAqICgxICsgMC4wNCAqIGN1cnYpO1xuICAgIHdlaWdodHMucHVzaCh3KTtcbiAgICB0b3RhbFdlaWdodCArPSB3O1xuICB9XG5cbiAgLy8gQWxsb2NhdGUgYXQgbGVhc3QgMSBzdWItc2xpY2UgcGVyIHNlZ21lbnQsIGRpc3RyaWJ1dGUgcmVtYWluZGVyIGJ5IHdlaWdodFxuICBjb25zdCBhbGxvYyA9IG5ldyBBcnJheTxudW1iZXI+KHNlZ0NvdW50KS5maWxsKDEpO1xuICBsZXQgcmVtYWluaW5nID0gY291bnQgLSBzZWdDb3VudDtcbiAgY29uc3QgZnJhY3MgPSB3ZWlnaHRzLm1hcCgodywgaWR4KSA9PiB7XG4gICAgY29uc3QgZXhhY3QgPSAodyAvIHRvdGFsV2VpZ2h0KSAqIHJlbWFpbmluZztcbiAgICBjb25zdCB3aG9sZSA9IE1hdGguZmxvb3IoZXhhY3QpO1xuICAgIGFsbG9jW2lkeF0gKz0gd2hvbGU7XG4gICAgcmV0dXJuIHsgaWR4LCBmcmFjOiBleGFjdCAtIHdob2xlIH07XG4gIH0pO1xuICBsZXQgdXNlZCA9IGFsbG9jLnJlZHVjZSgoYWNjLCB2KSA9PiBhY2MgKyB2LCAwKTtcbiAgZnJhY3Muc29ydCgocCwgcSkgPT4gcS5mcmFjIC0gcC5mcmFjKTtcbiAgbGV0IGsgPSAwO1xuICB3aGlsZSAodXNlZCA8IGNvdW50ICYmIGsgPCBmcmFjcy5sZW5ndGgpIHtcbiAgICBhbGxvY1tmcmFjc1trXS5pZHhdICs9IDE7XG4gICAgdXNlZCArPSAxO1xuICAgIGsgKz0gMTtcbiAgfVxuXG4gIGNvbnN0IGtub3RzOiBudW1iZXJbXSA9IFthXTtcbiAgZm9yIChsZXQgcyA9IDA7IHMgPCBzZWdDb3VudDsgcysrKSB7XG4gICAgY29uc3QgeDAgPSBhbmNob3JzW3NdO1xuICAgIGNvbnN0IHgxID0gYW5jaG9yc1tzICsgMV07XG4gICAgY29uc3Qgc3ViID0gYWxsb2Nbc107XG4gICAgZm9yIChsZXQgaiA9IDE7IGogPD0gc3ViOyBqKyspIHtcbiAgICAgIGtub3RzLnB1c2goeDAgKyAoKHgxIC0geDApICogaikgLyBzdWIpO1xuICAgIH1cbiAgfVxuICByZXR1cm4ga25vdHM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVJpZW1hbm4oXG4gIHNjZW5hcmlvOiBTY2VuYXJpbyxcbiAgbWV0aG9kOiBSaWVtYW5uTWV0aG9kLFxuICBuOiBudW1iZXIsXG4gIHByb2JlQWN0aXZlOiBib29sZWFuXG4pOiBSaWVtYW5uRXZhbHVhdGlvbiB7XG4gIGNvbnN0IGluZmxlY3Rpb25zID0gZmluZEluZmxlY3Rpb25Qb2ludHMoc2NlbmFyaW8pO1xuICBjb25zdCBrbm90cyA9IGJ1aWxkUGFydGl0aW9uS25vdHMoc2NlbmFyaW8sIG4sIHByb2JlQWN0aXZlLCBpbmZsZWN0aW9ucyk7XG5cbiAgY29uc3Qgc2xpY2VzOiBSaWVtYW5uU2xpY2VbXSA9IFtdO1xuICBsZXQgc3VtID0gMDtcbiAgbGV0IGxvd2VyQm91bmQgPSAwO1xuICBsZXQgdXBwZXJCb3VuZCA9IDA7XG4gIGxldCBtYXhBYnNSYXRlID0gMDtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGtub3RzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGNvbnN0IHgwID0ga25vdHNbaV07XG4gICAgY29uc3QgeDEgPSBrbm90c1tpICsgMV07XG4gICAgY29uc3QgZHQgPSB4MSAtIHgwO1xuICAgIGNvbnN0IHlMZWZ0ID0gc2NlbmFyaW8ucmF0ZSh4MCk7XG4gICAgY29uc3QgeVJpZ2h0ID0gc2NlbmFyaW8ucmF0ZSh4MSk7XG4gICAgY29uc3QgbWlkVCA9IDAuNSAqICh4MCArIHgxKTtcbiAgICBjb25zdCB5TWlkID0gc2NlbmFyaW8ucmF0ZShtaWRUKTtcblxuICAgIC8vIFNhbXBsZSBzdWJpbnRlcnZhbCBmaW5lbHkgZm9yIERhcmJvdXggdXBwZXIvbG93ZXIgYm91bmRzXG4gICAgbGV0IHNlZ01pbiA9IE1hdGgubWluKHlMZWZ0LCB5UmlnaHQsIHlNaWQpO1xuICAgIGxldCBzZWdNYXggPSBNYXRoLm1heCh5TGVmdCwgeVJpZ2h0LCB5TWlkKTtcbiAgICBjb25zdCBzYW1wbGVzID0gODtcbiAgICBmb3IgKGxldCBzID0gMTsgcyA8IHNhbXBsZXM7IHMrKykge1xuICAgICAgY29uc3Qgc3QgPSB4MCArIChkdCAqIHMpIC8gc2FtcGxlcztcbiAgICAgIGNvbnN0IHN5ID0gc2NlbmFyaW8ucmF0ZShzdCk7XG4gICAgICBpZiAoc3kgPCBzZWdNaW4pIHNlZ01pbiA9IHN5O1xuICAgICAgaWYgKHN5ID4gc2VnTWF4KSBzZWdNYXggPSBzeTtcbiAgICB9XG4gICAgbG93ZXJCb3VuZCArPSBzZWdNaW4gKiBkdDtcbiAgICB1cHBlckJvdW5kICs9IHNlZ01heCAqIGR0O1xuICAgIG1heEFic1JhdGUgPSBNYXRoLm1heChtYXhBYnNSYXRlLCBNYXRoLmFicyhzZWdNaW4pLCBNYXRoLmFicyhzZWdNYXgpKTtcblxuICAgIGxldCBzYW1wbGVUID0geDA7XG4gICAgbGV0IHNhbXBsZVkgPSB5TGVmdDtcbiAgICBsZXQgYXJlYSA9IDA7XG5cbiAgICBpZiAobWV0aG9kID09PSAnbGVmdCcpIHtcbiAgICAgIHNhbXBsZVQgPSB4MDtcbiAgICAgIHNhbXBsZVkgPSB5TGVmdDtcbiAgICAgIGFyZWEgPSB5TGVmdCAqIGR0O1xuICAgIH0gZWxzZSBpZiAobWV0aG9kID09PSAncmlnaHQnKSB7XG4gICAgICBzYW1wbGVUID0geDE7XG4gICAgICBzYW1wbGVZID0geVJpZ2h0O1xuICAgICAgYXJlYSA9IHlSaWdodCAqIGR0O1xuICAgIH0gZWxzZSBpZiAobWV0aG9kID09PSAnbWlkcG9pbnQnKSB7XG4gICAgICBzYW1wbGVUID0gbWlkVDtcbiAgICAgIHNhbXBsZVkgPSB5TWlkO1xuICAgICAgYXJlYSA9IHlNaWQgKiBkdDtcbiAgICB9IGVsc2Uge1xuICAgICAgc2FtcGxlVCA9IG1pZFQ7XG4gICAgICBzYW1wbGVZID0gMC41ICogKHlMZWZ0ICsgeVJpZ2h0KTtcbiAgICAgIGFyZWEgPSAwLjUgKiAoeUxlZnQgKyB5UmlnaHQpICogZHQ7XG4gICAgfVxuXG4gICAgc3VtICs9IGFyZWE7XG4gICAgc2xpY2VzLnB1c2goe1xuICAgICAgeDAsXG4gICAgICB4MSxcbiAgICAgIGR0LFxuICAgICAgeUxlZnQsXG4gICAgICB5UmlnaHQsXG4gICAgICBzYW1wbGVULFxuICAgICAgc2FtcGxlWSxcbiAgICAgIGFyZWEsXG4gICAgICBpc1Bvc2l0aXZlOiBhcmVhID49IDAsXG4gICAgfSk7XG4gIH1cblxuICBjb25zdCBleGFjdEludGVncmFsID0gc2NlbmFyaW8uYW50aWRlcml2YXRpdmUoc2NlbmFyaW8uYikgLSBzY2VuYXJpby5hbnRpZGVyaXZhdGl2ZShzY2VuYXJpby5hKTtcbiAgY29uc3QgYWJzRXJyb3IgPSBNYXRoLmFicyhzdW0gLSBleGFjdEludGVncmFsKTtcbiAgY29uc3Qgd2l0aGluVG9sZXJhbmNlID0gYWJzRXJyb3IgPD0gc2NlbmFyaW8udG9sZXJhbmNlO1xuICBjb25zdCBhdmdEdCA9IChzY2VuYXJpby5iIC0gc2NlbmFyaW8uYSkgLyBNYXRoLm1heCgxLCBzbGljZXMubGVuZ3RoKTtcblxuICByZXR1cm4ge1xuICAgIHNsaWNlcyxcbiAgICBzdW0sXG4gICAgbG93ZXJCb3VuZCxcbiAgICB1cHBlckJvdW5kLFxuICAgIGV4YWN0SW50ZWdyYWwsXG4gICAgYWJzRXJyb3IsXG4gICAgd2l0aGluVG9sZXJhbmNlLFxuICAgIGF2Z0R0LFxuICAgIGluZmxlY3Rpb25Qb2ludHM6IGluZmxlY3Rpb25zLFxuICAgIG1heEFic1JhdGUsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjdW11bGF0aXZlSW50ZWdyYWxBdChzY2VuYXJpbzogU2NlbmFyaW8sIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChzY2VuYXJpby5hLCBNYXRoLm1pbihzY2VuYXJpby5iLCB0KSk7XG4gIHJldHVybiBzY2VuYXJpby5hbnRpZGVyaXZhdGl2ZShjbGFtcGVkKSAtIHNjZW5hcmlvLmFudGlkZXJpdmF0aXZlKHNjZW5hcmlvLmEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0U2lnbmVkKHZhbDogbnVtYmVyLCBkZWNpbWFscyA9IDEpOiBzdHJpbmcge1xuICBjb25zdCBzaWduID0gdmFsID49IDAgPyAnKycgOiAnXHUyMjEyJztcbiAgcmV0dXJuIGAke3NpZ259JHtNYXRoLmFicyh2YWwpLnRvRml4ZWQoZGVjaW1hbHMpfWA7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICd0aWNrJ1xuICB8ICdzd2l0Y2gnXG4gIHwgJ3dhdGVyX2ZpbGwnXG4gIHwgJ3dhdGVyX2RyYWluJ1xuICB8ICdwcm9iZV9sb2NrJ1xuICB8ICdmdGNfdW5sb2NrJ1xuICB8ICdhbGFybSdcbiAgfCAnY29tcGxldGUnO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByZWFkb25seSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaW50ZWdyYWxfcmVzZXJ2b2lyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9oeWRyby5tcDMnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgc3dpdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zd2l0Y2gud2F2JyxcbiAgICAgIHdhdGVyX2ZpbGw6ICdhc3NldHMvYXVkaW8vc2Z4X3dhdGVyX2ZpbGwud2F2JyxcbiAgICAgIHdhdGVyX2RyYWluOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXRlcl9kcmFpbi53YXYnLFxuICAgICAgcHJvYmVfbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfcHJvYmVfbG9jay53YXYnLFxuICAgICAgZnRjX3VubG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfZnRjX3VubG9jay53YXYnLFxuICAgICAgYWxhcm06ICdhc3NldHMvYXVkaW8vc2Z4X2FsYXJtLndhdicsXG4gICAgICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29tcGxldGUud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCByYXRlID0gMS4wLCB2b2x1bWUgPSAwLjYpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgcmF0ZSwgdm9sdW1lLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxZQUF3QjtBQUFBLElBQ25DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxxQkFBcUI7QUFBQSxNQUNyQixNQUFNLENBQUMsTUFBTSxLQUFLLElBQUksSUFBSSxPQUFPLElBQUk7QUFBQSxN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QUFBQSxVQUN2QjtBQUNBLGVBQUssUUFBUTtBQUNiLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUNYLGVBQUssU0FBUztBQUNkLGVBQUssV0FBVyxNQUFNLE1BQU0sVUFBVTtBQUFBLFFBQ3hDO0FBQUEsUUFDQSxRQUFRLE1BQU07QUFDWixlQUFLLFNBQVM7QUFDZCxlQUFLLFdBQVcsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN6QztBQUFBLFFBQ0EsV0FBVyxDQUFDLE1BQXFCLEtBQUssYUFBYSxDQUFDO0FBQUEsUUFDcEQsTUFBTSxDQUFDLE1BQWMsS0FBSyxLQUFLLENBQUM7QUFBQSxRQUNoQyxhQUFhLE1BQU0sS0FBSyxZQUFZO0FBQUEsUUFDcEMsV0FBVyxNQUFNLEtBQUssYUFBYTtBQUFBLFFBQ25DLGNBQWMsTUFBTSxLQUFLLGFBQWE7QUFBQSxRQUN0QyxXQUFXLE1BQU0sS0FBSyxVQUFVO0FBQUEsTUFDbEM7QUFDQSxhQUFPLE9BQU87QUFBQSxJQUNoQjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLFFBQVEsS0FBSyxtQkFBbUI7QUFBQSxNQUM5QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxNQUFNLElBQUkscUJBQXFCO0FBQ3JDLE9BQUssSUFBSSxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgImtub3RzIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
