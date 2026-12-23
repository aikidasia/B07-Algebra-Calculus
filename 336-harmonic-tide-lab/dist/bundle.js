(() => {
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

  // src/stages.ts
  var TWO_PI = Math.PI * 2;
  var X_MIN = 0;
  var X_MAX = Math.PI * 4;
  var Y_MIN = -4.5;
  var Y_MAX = 4.5;
  var PARAM_SPECS = {
    A: {
      key: "A",
      label: "AMPLITUDE",
      shortLabel: "AMP A",
      min: 0.5,
      max: 3.5,
      step: 0.1,
      fineStep: 0.05,
      unit: "m",
      keysUp: ["KeyQ"],
      keysDown: ["KeyA"],
      keyHint: "Q/A"
    },
    B: {
      key: "B",
      label: "FREQUENCY",
      shortLabel: "FREQ B",
      min: 0.5,
      max: 3,
      step: 0.05,
      fineStep: 0.05,
      unit: "rad",
      keysUp: ["KeyW"],
      keysDown: ["KeyS"],
      keyHint: "W/S"
    },
    C: {
      key: "C",
      label: "PHASE SHIFT",
      shortLabel: "PHASE C",
      min: -3.14,
      max: 3.14,
      step: 0.1,
      fineStep: 0.05,
      unit: "rad",
      keysUp: ["KeyE"],
      keysDown: ["KeyD"],
      keyHint: "E/D"
    },
    D: {
      key: "D",
      label: "MIDLINE",
      shortLabel: "MID D",
      min: -2,
      max: 2,
      step: 0.1,
      fineStep: 0.05,
      unit: "m",
      keysUp: ["KeyR"],
      keysDown: ["KeyF"],
      keyHint: "R/F"
    }
  };
  var PARAM_ORDER = ["A", "B", "C", "D"];
  var STAGES = [
    {
      id: 1,
      name: "Calm Bay Tide",
      subtitle: "Match amplitude & period to stabilize the bay turbine",
      category: "TIDE",
      target: { A: 2, B: 1, C: 0, D: 0 },
      initial: { A: 1, B: 0.75, C: 0, D: 0 },
      energyRewardMW: 12,
      hasStormSurge: false
    },
    {
      id: 2,
      name: "Harbor Swell",
      subtitle: "Dial in rising tide midline and incoming phase shift",
      category: "TIDE",
      target: { A: 1.8, B: 1.5, C: 0.6, D: 0.8 },
      initial: { A: 1.2, B: 1, C: 0, D: 0 },
      energyRewardMW: 16,
      hasStormSurge: false
    },
    {
      id: 3,
      name: "Harmonic Chord",
      subtitle: "Lock onto a high-frequency acoustic ocean harmonic",
      category: "HARMONIC",
      target: { A: 1.4, B: 2.25, C: -0.8, D: -0.6 },
      initial: { A: 2.2, B: 1.5, C: 0.2, D: 0.4 },
      energyRewardMW: 18,
      hasStormSurge: false
    },
    {
      id: 4,
      name: "Rogue Storm Surge",
      subtitle: "Warning: sudden high-amplitude swells distort the target wave",
      category: "STORM",
      target: { A: 2.1, B: 1.25, C: 1, D: 0.3 },
      initial: { A: 1.3, B: 1.75, C: -0.4, D: -0.5 },
      energyRewardMW: 20,
      hasStormSurge: true,
      surgeIntervalSec: 12,
      surgeTimeLimitSec: 26,
      surgeDelta: { A: 0.9, D: 0.6 }
    },
    {
      id: 5,
      name: "Deep Trench Resonance",
      subtitle: "Low-tide abyssal frequency under active storm pressure",
      category: "STORM",
      target: { A: 2.5, B: 2, C: -1.4, D: -0.9 },
      initial: { A: 1.5, B: 1.2, C: 0.5, D: 0.3 },
      energyRewardMW: 22,
      hasStormSurge: true,
      surgeIntervalSec: 11,
      surgeTimeLimitSec: 24,
      surgeDelta: { A: 0.8, D: 0.7, C: 0.4 }
    },
    {
      id: 6,
      name: "Supermoon Surge Lock",
      subtitle: "Peak coastal harmonic resonance \u2014 full grid capacity",
      category: "STORM",
      target: { A: 2.8, B: 2.5, C: 0.8, D: 0.5 },
      initial: { A: 1.4, B: 1.5, C: -1, D: -0.8 },
      energyRewardMW: 24,
      hasStormSurge: true,
      surgeIntervalSec: 10,
      surgeTimeLimitSec: 24,
      surgeDelta: { A: 0.6, D: -0.7, B: -0.25 }
    }
  ];
  var TOTAL_TARGET_MW = STAGES.reduce((acc, s) => acc + s.energyRewardMW, 0);
  function clampParam(key, val) {
    const spec = PARAM_SPECS[key];
    const clamped = Math.max(spec.min, Math.min(spec.max, val));
    return Math.round(clamped * 100) / 100;
  }
  function evalWave(x, p) {
    return p.A * Math.sin(p.B * (x - p.C)) + p.D;
  }
  function evaluateWaveMatch(player, target) {
    const samples = 128;
    let sumSq = 0;
    for (let i = 0; i <= samples; i++) {
      const x = X_MIN + i / samples * (X_MAX - X_MIN);
      const diff = evalWave(x, player) - evalWave(x, target);
      sumSq += diff * diff;
    }
    const rmsError = Math.sqrt(sumSq / (samples + 1));
    const scale = Math.max(1.35, target.A * 0.95);
    const normalizedErr = rmsError / scale;
    const match = Math.max(0, Math.min(1, Math.exp(-normalizedErr * 1.85)));
    const matchPercent = Math.round(match * 100);
    const dA = Math.abs(player.A - target.A);
    const dB = Math.abs(player.B - target.B);
    const dD = Math.abs(player.D - target.D);
    const periodT = TWO_PI / Math.max(0.1, target.B);
    let phaseDiff = Math.abs((player.C - target.C) % periodT);
    if (phaseDiff > periodT * 0.5) {
      phaseDiff = periodT - phaseDiff;
    }
    const phaseAngleErr = phaseDiff * target.B;
    const statusFor = (err, lockThresh, closeThresh) => {
      if (err <= lockThresh) return "locked";
      if (err <= closeThresh) return "close";
      return "off";
    };
    return {
      rmsError,
      match,
      matchPercent,
      paramStatus: {
        A: statusFor(dA, 0.14, 0.45),
        B: statusFor(dB, 0.08, 0.25),
        C: statusFor(phaseAngleErr, 0.22, 0.75),
        D: statusFor(dD, 0.14, 0.45)
      }
    };
  }
  function formatSigned(val, decimals = 2) {
    const fixed = Math.abs(val).toFixed(decimals);
    return val < -4e-3 ? `- ${fixed}` : `+ ${fixed}`;
  }
  function formatEquation(p) {
    const aStr = p.A.toFixed(2);
    const bStr = p.B.toFixed(2);
    const cPart = Math.abs(p.C) < 5e-3 ? "x" : p.C > 0 ? `(x - ${p.C.toFixed(2)})` : `(x + ${Math.abs(p.C).toFixed(2)})`;
    const dPart = Math.abs(p.D) < 5e-3 ? "" : ` ${formatSigned(p.D, 2)}`;
    return `y = ${aStr} sin(${bStr}${cPart})${dPart}`;
  }
  function computePeriod(B) {
    return TWO_PI / Math.max(0.1, B);
  }

  // src/knob.ts
  var MIN_ANGLE = -135;
  var MAX_ANGLE = 135;
  var ARC_RADIUS = 38;
  var ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;
  var ARC_SPAN = ARC_CIRCUMFERENCE * (270 / 360);
  var RotaryKnob = class {
    key;
    root;
    dialEl;
    pointerGroup;
    arcFill;
    ledEl;
    valueEl;
    subEl;
    value;
    callbacks;
    dragging = false;
    dragStartY = 0;
    dragStartX = 0;
    dragStartVal = 0;
    constructor(container, key, initialValue, callbacks) {
      this.key = key;
      this.value = clampParam(key, initialValue);
      this.callbacks = callbacks;
      const spec = PARAM_SPECS[key];
      this.root = document.createElement("div");
      this.root.className = "knob-module";
      this.root.dataset.param = key;
      const header = document.createElement("div");
      header.className = "knob-header";
      this.ledEl = document.createElement("span");
      this.ledEl.className = "knob-led led-off";
      this.ledEl.title = "Parameter lock status";
      const title = document.createElement("span");
      title.className = "knob-label";
      title.textContent = spec.shortLabel;
      const hint = document.createElement("span");
      hint.className = "knob-keyhint";
      hint.textContent = spec.keyHint;
      header.append(this.ledEl, title, hint);
      this.dialEl = document.createElement("div");
      this.dialEl.className = "knob-dial";
      this.dialEl.setAttribute("role", "slider");
      this.dialEl.setAttribute("tabindex", "0");
      this.dialEl.setAttribute("aria-label", `${spec.label} (${key})`);
      this.dialEl.setAttribute("aria-valuemin", String(spec.min));
      this.dialEl.setAttribute("aria-valuemax", String(spec.max));
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.classList.add("knob-svg");
      const ticksGroup = document.createElementNS(svgNS, "g");
      for (let i = 0; i <= 10; i++) {
        const deg = MIN_ANGLE + i / 10 * (MAX_ANGLE - MIN_ANGLE) - 90;
        const rad = deg * Math.PI / 180;
        const r1 = 44;
        const r2 = i % 5 === 0 ? 49 : 47;
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", (50 + Math.cos(rad) * r1).toFixed(2));
        line.setAttribute("y1", (50 + Math.sin(rad) * r1).toFixed(2));
        line.setAttribute("x2", (50 + Math.cos(rad) * r2).toFixed(2));
        line.setAttribute("y2", (50 + Math.sin(rad) * r2).toFixed(2));
        line.setAttribute("stroke", i % 5 === 0 ? "rgba(130, 240, 180, 0.55)" : "rgba(130, 200, 165, 0.25)");
        line.setAttribute("stroke-width", i % 5 === 0 ? "1.8" : "1.2");
        ticksGroup.appendChild(line);
      }
      const arcBg = document.createElementNS(svgNS, "circle");
      arcBg.setAttribute("cx", "50");
      arcBg.setAttribute("cy", "50");
      arcBg.setAttribute("r", String(ARC_RADIUS));
      arcBg.setAttribute("fill", "none");
      arcBg.setAttribute("stroke", "rgba(40, 82, 62, 0.55)");
      arcBg.setAttribute("stroke-width", "4.5");
      arcBg.setAttribute("stroke-linecap", "round");
      arcBg.setAttribute("stroke-dasharray", `${ARC_SPAN.toFixed(2)} ${ARC_CIRCUMFERENCE.toFixed(2)}`);
      arcBg.setAttribute("transform", "rotate(135 50 50)");
      this.arcFill = document.createElementNS(svgNS, "circle");
      this.arcFill.setAttribute("cx", "50");
      this.arcFill.setAttribute("cy", "50");
      this.arcFill.setAttribute("r", String(ARC_RADIUS));
      this.arcFill.setAttribute("fill", "none");
      this.arcFill.setAttribute("stroke", "#3dff85");
      this.arcFill.setAttribute("stroke-width", "4.5");
      this.arcFill.setAttribute("stroke-linecap", "round");
      this.arcFill.setAttribute("transform", "rotate(135 50 50)");
      const capOuter = document.createElementNS(svgNS, "circle");
      capOuter.setAttribute("cx", "50");
      capOuter.setAttribute("cy", "50");
      capOuter.setAttribute("r", "29");
      capOuter.setAttribute("fill", "url(#knobMetalGrad)");
      capOuter.setAttribute("stroke", "#111917");
      capOuter.setAttribute("stroke-width", "2");
      const capInner = document.createElementNS(svgNS, "circle");
      capInner.setAttribute("cx", "50");
      capInner.setAttribute("cy", "50");
      capInner.setAttribute("r", "23");
      capInner.setAttribute("fill", "#16201d");
      capInner.setAttribute("stroke", "rgba(120, 220, 165, 0.22)");
      capInner.setAttribute("stroke-width", "1.2");
      this.pointerGroup = document.createElementNS(svgNS, "g");
      const notch = document.createElementNS(svgNS, "line");
      notch.setAttribute("x1", "50");
      notch.setAttribute("y1", "45");
      notch.setAttribute("x2", "50");
      notch.setAttribute("y2", "26");
      notch.setAttribute("stroke", "#82ffae");
      notch.setAttribute("stroke-width", "3.5");
      notch.setAttribute("stroke-linecap", "round");
      this.pointerGroup.appendChild(notch);
      const defs = document.createElementNS(svgNS, "defs");
      const grad = document.createElementNS(svgNS, "radialGradient");
      grad.setAttribute("id", "knobMetalGrad");
      grad.setAttribute("cx", "35%");
      grad.setAttribute("cy", "30%");
      const stop1 = document.createElementNS(svgNS, "stop");
      stop1.setAttribute("offset", "0%");
      stop1.setAttribute("stop-color", "#3e4d48");
      const stop2 = document.createElementNS(svgNS, "stop");
      stop2.setAttribute("offset", "100%");
      stop2.setAttribute("stop-color", "#18211e");
      grad.append(stop1, stop2);
      defs.appendChild(grad);
      svg.append(defs, ticksGroup, arcBg, this.arcFill, capOuter, capInner, this.pointerGroup);
      this.dialEl.appendChild(svg);
      const footer = document.createElement("div");
      footer.className = "knob-footer";
      const btnDec = document.createElement("button");
      btnDec.type = "button";
      btnDec.className = "knob-step-btn";
      btnDec.textContent = "\u2212";
      btnDec.setAttribute("aria-label", `Decrease ${spec.label}`);
      btnDec.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onFocus(this.key);
        this.nudge(-spec.step);
      });
      const readoutBox = document.createElement("div");
      readoutBox.className = "knob-readout";
      this.valueEl = document.createElement("div");
      this.valueEl.className = "knob-val";
      this.subEl = document.createElement("div");
      this.subEl.className = "knob-sub";
      readoutBox.append(this.valueEl, this.subEl);
      const btnInc = document.createElement("button");
      btnInc.type = "button";
      btnInc.className = "knob-step-btn";
      btnInc.textContent = "+";
      btnInc.setAttribute("aria-label", `Increase ${spec.label}`);
      btnInc.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onFocus(this.key);
        this.nudge(spec.step);
      });
      footer.append(btnDec, readoutBox, btnInc);
      this.root.append(header, this.dialEl, footer);
      container.appendChild(this.root);
      this.bindEvents();
      this.renderVisual();
    }
    bindEvents() {
      const spec = PARAM_SPECS[this.key];
      this.dialEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.dragging = true;
        this.dragStartY = e.clientY;
        this.dragStartX = e.clientX;
        this.dragStartVal = this.value;
        this.dialEl.setPointerCapture(e.pointerId);
        this.root.classList.add("is-active");
        this.callbacks.onFocus(this.key);
      });
      this.dialEl.addEventListener("pointermove", (e) => {
        if (!this.dragging) return;
        const dy = this.dragStartY - e.clientY;
        const dx = (e.clientX - this.dragStartX) * 0.35;
        const deltaPx = dy + dx;
        const range = spec.max - spec.min;
        const sensitivity = e.shiftKey ? 340 : 150;
        const raw = this.dragStartVal + deltaPx / sensitivity * range;
        const snap = e.shiftKey ? spec.fineStep : spec.step;
        const snapped = Math.round(raw / snap) * snap;
        const next = clampParam(this.key, snapped);
        if (Math.abs(next - this.value) >= 1e-3) {
          this.value = next;
          this.renderVisual();
          this.callbacks.onChange(this.key, this.value, true);
        }
      });
      const endDrag = () => {
        if (!this.dragging) return;
        this.dragging = false;
        this.root.classList.remove("is-active");
      };
      this.dialEl.addEventListener("pointerup", endDrag);
      this.dialEl.addEventListener("pointercancel", endDrag);
      this.root.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          this.callbacks.onFocus(this.key);
          const dir = e.deltaY < 0 ? 1 : -1;
          const step = e.shiftKey ? spec.fineStep : spec.step;
          this.nudge(dir * step);
        },
        { passive: false }
      );
    }
    nudge(delta) {
      const next = clampParam(this.key, this.value + delta);
      if (Math.abs(next - this.value) >= 1e-3) {
        this.value = next;
        this.renderVisual();
        this.callbacks.onChange(this.key, this.value, true);
      }
    }
    setValue(val) {
      const next = clampParam(this.key, val);
      this.value = next;
      this.renderVisual();
    }
    setSelected(selected) {
      this.root.classList.toggle("is-selected", selected);
    }
    setLockStatus(status) {
      this.ledEl.className = `knob-led led-${status}`;
      if (status === "locked") {
        this.arcFill.setAttribute("stroke", "#64ffda");
      } else if (status === "close") {
        this.arcFill.setAttribute("stroke", "#ffca57");
      } else {
        this.arcFill.setAttribute("stroke", "#3dff85");
      }
    }
    renderVisual() {
      const spec = PARAM_SPECS[this.key];
      const norm = (this.value - spec.min) / (spec.max - spec.min);
      const angle = MIN_ANGLE + norm * (MAX_ANGLE - MIN_ANGLE);
      this.pointerGroup.setAttribute("transform", `rotate(${angle.toFixed(1)} 50 50)`);
      const filledLen = Math.max(0.5, norm * ARC_SPAN);
      this.arcFill.setAttribute("stroke-dasharray", `${filledLen.toFixed(2)} ${ARC_CIRCUMFERENCE.toFixed(2)}`);
      this.dialEl.setAttribute("aria-valuenow", this.value.toFixed(2));
      this.valueEl.textContent = this.value >= 0 && (this.key === "C" || this.key === "D") ? `+${this.value.toFixed(2)}` : this.value.toFixed(2);
      if (this.key === "B") {
        const period = computePeriod(this.value);
        const piMultiple = period / Math.PI;
        this.subEl.textContent = `T=${period.toFixed(2)} (${piMultiple.toFixed(2)}\u03C0)`;
      } else if (this.key === "C") {
        const piFrac = this.value / Math.PI;
        this.subEl.textContent = `${piFrac >= 0 ? "+" : ""}${piFrac.toFixed(2)}\u03C0 rad`;
      } else if (this.key === "A") {
        this.subEl.textContent = `Peak \xB1${this.value.toFixed(2)}m`;
      } else {
        this.subEl.textContent = `Offset ${this.value >= 0 ? "+" : ""}${this.value.toFixed(2)}m`;
      }
    }
  };

  // src/oscilloscope.ts
  var X_LABELS = ["0", "\u03C0/2", "\u03C0", "3\u03C0/2", "2\u03C0", "5\u03C0/2", "3\u03C0", "7\u03C0/2", "4\u03C0"];
  var OscilloscopeRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 360;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context for oscilloscope");
      }
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(140, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w !== this.width || h !== this.height || dpr !== this.dpr) {
        this.width = w;
        this.height = h;
        this.dpr = dpr;
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
    }
    render(s) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (s.storm.intensity > 0.02) {
        const shake = s.storm.intensity * 2.5;
        const sx = Math.sin(s.time * 41) * shake;
        const sy = Math.cos(s.time * 37) * shake * 0.7;
        ctx.translate(sx, sy);
      }
      const compact = h < 220 || w < 460;
      const padL = compact ? 30 : 40;
      const padR = compact ? 14 : 20;
      const padT = compact ? 14 : 20;
      const padB = compact ? 22 : 28;
      const plotW = Math.max(80, w - padL - padR);
      const plotH = Math.max(60, h - padT - padB);
      const toX = (x) => padL + (x - X_MIN) / (X_MAX - X_MIN) * plotW;
      const toY = (y) => padT + (Y_MAX - y) / (Y_MAX - Y_MIN) * plotH;
      const bgGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.08,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.75
      );
      if (s.storm.phase === "active") {
        bgGrad.addColorStop(0, "#0a1914");
        bgGrad.addColorStop(0.7, "#060f0c");
        bgGrad.addColorStop(1, "#020605");
      } else if (s.isLocked) {
        bgGrad.addColorStop(0, "#092418");
        bgGrad.addColorStop(0.65, "#04140d");
        bgGrad.addColorStop(1, "#020806");
      } else {
        bgGrad.addColorStop(0, "#061a12");
        bgGrad.addColorStop(0.7, "#03100b");
        bgGrad.addColorStop(1, "#010705");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      this.drawGraticule(ctx, padL, padT, plotW, plotH, toX, toY, compact);
      if (!s.isTitleDemo && s.activeParam && s.activeParamTimer > 0) {
        this.drawMathGuide(ctx, s.activeParam, s.player, Math.min(1, s.activeParamTimer), padL, padT, plotW, plotH, toX, toY);
      }
      const mismatch = Math.max(0, 1 - s.match);
      if (!s.isTitleDemo && mismatch > 0.025) {
        this.drawInterferenceShimmer(ctx, s.player, s.target, mismatch, s.time, s.storm.intensity, toX, toY);
      }
      this.drawTargetWave(ctx, s.target, s.time, s.storm, s.isLocked, toX, toY);
      this.drawPlayerWave(ctx, s.player, s.match, s.lockProgress, s.isLocked, s.time, toX, toY);
      if (!s.isTitleDemo && (s.lockProgress > 0.04 || s.isLocked)) {
        this.drawLockIndicator(ctx, w, h, s.lockProgress, s.isLocked, s.time, compact);
      }
      if (!s.isTitleDemo && (s.storm.phase === "warning" || s.storm.phase === "active")) {
        this.drawStormBanner(ctx, w, padT, s.storm, s.time, compact);
      }
      this.drawCrtFinish(ctx, w, h);
      ctx.restore();
    }
    drawGraticule(ctx, padL, padT, plotW, plotH, toX, toY, compact) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(54, 198, 120, 0.10)";
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const x = toX(i / 16 * X_MAX);
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
      }
      for (let yVal = -4; yVal <= 4; yVal += 0.5) {
        const y = toY(yVal);
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(72, 232, 146, 0.20)";
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = toX(i / 8 * X_MAX);
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
      }
      for (let yVal = -4; yVal <= 4; yVal += 1) {
        const y = toY(yVal);
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
      }
      ctx.stroke();
      const yZero = toY(0);
      ctx.strokeStyle = "rgba(95, 255, 165, 0.42)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(padL, yZero);
      ctx.lineTo(padL + plotW, yZero);
      for (let i = 0; i <= 32; i++) {
        const tx = toX(i / 32 * X_MAX);
        const tickH = i % 4 === 0 ? 5 : 2.5;
        ctx.moveTo(tx, yZero - tickH);
        ctx.lineTo(tx, yZero + tickH);
      }
      ctx.stroke();
      ctx.font = compact ? '10px "Space Mono", monospace' : '11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(130, 235, 175, 0.62)";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i <= 8; i++) {
        if (compact && i % 2 === 1) continue;
        const x = toX(i / 8 * X_MAX);
        ctx.fillText(X_LABELS[i], x, padT + plotH + 5);
      }
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let yVal = -4; yVal <= 4; yVal += compact ? 2 : 1) {
        const y = toY(yVal);
        ctx.fillText(yVal > 0 ? `+${yVal}` : `${yVal}`, padL - 7, y);
      }
    }
    drawMathGuide(ctx, param, p, alpha, padL, _padT, plotW, _plotH, toX, toY) {
      ctx.save();
      ctx.globalAlpha = 0.72 * alpha;
      ctx.font = '11px "Space Mono", monospace';
      if (param === "D") {
        const yD = toY(p.D);
        ctx.strokeStyle = "#6bffb8";
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padL, yD);
        ctx.lineTo(padL + plotW, yD);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#a8ffd2";
        ctx.textAlign = "right";
        ctx.fillText(`MIDLINE D = ${p.D.toFixed(2)}`, padL + plotW - 8, yD - 8);
      } else if (param === "A") {
        const period = computePeriod(p.B);
        let peakX = p.C + period * 0.25;
        while (peakX < X_MIN + 0.4) peakX += period;
        while (peakX > X_MAX - 0.4) peakX -= period;
        const px = toX(peakX);
        const yMid = toY(p.D);
        const yPeak = toY(p.D + p.A);
        ctx.strokeStyle = "#7dffb3";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, yMid);
        ctx.lineTo(px, yPeak);
        ctx.moveTo(px - 6, yPeak);
        ctx.lineTo(px + 6, yPeak);
        ctx.moveTo(px - 6, yMid);
        ctx.lineTo(px + 6, yMid);
        ctx.stroke();
        ctx.fillStyle = "#c2ffdc";
        ctx.textAlign = "left";
        ctx.fillText(`A = ${p.A.toFixed(2)}`, px + 9, (yMid + yPeak) * 0.5);
      } else if (param === "B") {
        const period = computePeriod(p.B);
        let startX = p.C;
        while (startX < X_MIN) startX += period;
        while (startX - period >= X_MIN) startX -= period;
        const endX = Math.min(X_MAX, startX + period);
        const x1 = toX(startX);
        const x2 = toX(endX);
        const yBar = toY(Math.min(3.8, p.D + p.A + 0.45));
        ctx.strokeStyle = "#6cf0ff";
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(x1, yBar);
        ctx.lineTo(x2, yBar);
        ctx.moveTo(x1, yBar - 5);
        ctx.lineTo(x1, yBar + 5);
        ctx.moveTo(x2, yBar - 5);
        ctx.lineTo(x2, yBar + 5);
        ctx.stroke();
        ctx.fillStyle = "#a8f6ff";
        ctx.textAlign = "center";
        ctx.fillText(`T = 2\u03C0/B = ${period.toFixed(2)}`, (x1 + x2) * 0.5, yBar - 9);
      } else if (param === "C") {
        const period = computePeriod(p.B);
        let originX = p.C;
        while (originX < X_MIN) originX += period;
        while (originX > X_MAX) originX -= period;
        const px = toX(originX);
        const py = toY(p.D);
        ctx.strokeStyle = "#ffdf7d";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, TWO_PI);
        ctx.stroke();
        ctx.fillStyle = "#ffdf7d";
        ctx.textAlign = "left";
        ctx.fillText(`PHASE C = ${p.C.toFixed(2)}`, px + 11, py - 8);
      }
      ctx.restore();
    }
    drawInterferenceShimmer(ctx, player, target, mismatch, time, stormIntensity, toX, toY) {
      const steps = 160;
      const intensity = Math.min(1, mismatch * 1.2 + stormIntensity * 0.35);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = X_MIN + i / steps * (X_MAX - X_MIN);
        const px = toX(x);
        const py = toY(evalWave(x, player));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = steps; i >= 0; i--) {
        const x = X_MIN + i / steps * (X_MAX - X_MIN);
        const px = toX(x);
        const py = toY(evalWave(x, target));
        ctx.lineTo(px, py);
      }
      ctx.closePath();
      const fillAlpha = 0.04 + intensity * 0.14;
      ctx.fillStyle = stormIntensity > 0.25 ? `rgba(255, 110, 82, ${fillAlpha.toFixed(3)})` : `rgba(255, 185, 70, ${fillAlpha.toFixed(3)})`;
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = X_MIN + i / steps * (X_MAX - X_MIN);
        const yp = evalWave(x, player);
        const yt = evalWave(x, target);
        const diff = yp - yt;
        const mid = (yp + yt) * 0.5;
        const shimmer = Math.sin(x * 16 + time * 19) * diff * 0.22 + Math.cos(x * 29 - time * 27) * diff * 0.12;
        const px = toX(x);
        const py = toY(mid + shimmer);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = stormIntensity > 0.25 ? `rgba(255, 108, 78, ${(0.18 + intensity * 0.32).toFixed(3)})` : `rgba(255, 200, 96, ${(0.14 + intensity * 0.28).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }
    drawTargetWave(ctx, target, time, storm, isLocked, toX, toY) {
      const steps = 200;
      const isStormActive = storm.phase === "active";
      const isStormWarn = storm.phase === "warning";
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = X_MIN + i / steps * (X_MAX - X_MIN);
        let y = evalWave(x, target);
        if (storm.intensity > 0.05) {
          y += Math.sin(x * 12 + time * 16) * 0.08 * storm.intensity;
        }
        const px = toX(x);
        const py = toY(y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      const baseColor = isStormActive ? "#ff6b52" : isStormWarn ? "#ffb347" : isLocked ? "#64ffda" : "#57d8ff";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.setLineDash([9, 6]);
      ctx.lineDashOffset = -time * 22;
      ctx.strokeStyle = baseColor;
      ctx.globalAlpha = isLocked ? 0.35 : 0.28;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.globalAlpha = isLocked ? 0.7 : 0.88;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawPlayerWave(ctx, player, match, lockProgress, isLocked, time, toX, toY) {
      const steps = 240;
      const resonance = isLocked ? 1 : Math.max(0, (match - 0.88) / 0.12);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = X_MIN + i / steps * (X_MAX - X_MIN);
        const y = evalWave(x, player);
        const px = toX(x);
        const py = toY(y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const pulse = 1 + Math.sin(time * 9) * 0.14 * (resonance + lockProgress * 0.5);
      ctx.strokeStyle = isLocked ? "rgba(92, 255, 200, 0.30)" : "rgba(46, 255, 130, 0.22)";
      ctx.lineWidth = (11 + resonance * 6) * pulse;
      ctx.stroke();
      ctx.strokeStyle = isLocked ? "rgba(110, 255, 205, 0.65)" : "rgba(66, 255, 145, 0.55)";
      ctx.lineWidth = (4.6 + resonance * 1.8) * pulse;
      ctx.stroke();
      ctx.strokeStyle = isLocked ? "#eafff7" : "#c6ffd9";
      ctx.lineWidth = 2.1 + resonance * 0.7;
      ctx.stroke();
      ctx.restore();
    }
    drawLockIndicator(ctx, w, h, lockProgress, isLocked, time, compact) {
      ctx.save();
      const cx = w * 0.5;
      const cy = compact ? 30 : 38;
      const barW = Math.min(240, w * 0.48);
      const barH = compact ? 22 : 26;
      ctx.fillStyle = isLocked ? "rgba(8, 48, 30, 0.88)" : "rgba(5, 24, 16, 0.82)";
      ctx.strokeStyle = isLocked ? "#6dffb8" : "rgba(80, 255, 160, 0.55)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, cx - barW / 2, cy - barH / 2, barW, barH, 6);
      ctx.fill();
      ctx.stroke();
      const fillW = Math.max(0, Math.min(1, isLocked ? 1 : lockProgress)) * (barW - 4);
      ctx.fillStyle = isLocked ? `rgba(82, 255, 178, ${(0.32 + Math.sin(time * 8) * 0.08).toFixed(3)})` : "rgba(62, 245, 140, 0.26)";
      this.roundRect(ctx, cx - barW / 2 + 2, cy - barH / 2 + 2, fillW, barH - 4, 4);
      ctx.fill();
      ctx.font = compact ? '700 11px "Space Mono", monospace' : '700 12px "Space Mono", monospace';
      ctx.fillStyle = isLocked ? "#d4ffea" : "#8effbe";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = isLocked ? "\u25CF PHASE LOCKED // TURBINE SYNC" : `LOCKING PHASE... ${Math.round(lockProgress * 100)}%`;
      ctx.fillText(label, cx, cy + 0.5);
      ctx.restore();
    }
    drawStormBanner(ctx, w, padT, storm, time, compact) {
      ctx.save();
      const blink = 0.72 + Math.sin(time * 12) * 0.28;
      const isWarn = storm.phase === "warning";
      const text = isWarn ? `\u25B2 ROGUE STORM SURGE IN ${storm.warningTimer.toFixed(1)}s` : `\u25B2 STORM SURGE ACTIVE \u2014 STABILIZE (${Math.ceil(storm.timeRemaining)}s)`;
      ctx.font = compact ? '700 11px "Space Mono", monospace' : '700 12px "Space Mono", monospace';
      const tw = ctx.measureText(text).width;
      const bw = Math.min(w - 24, tw + 24);
      const bh = compact ? 22 : 24;
      const x = w - bw - 12;
      const y = padT + 4;
      ctx.globalAlpha = blink;
      ctx.fillStyle = isWarn ? "rgba(64, 34, 6, 0.88)" : "rgba(72, 14, 14, 0.90)";
      ctx.strokeStyle = isWarn ? "#ffb74d" : "#ff6b52";
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, x, y, bw, bh, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isWarn ? "#ffe0a3" : "#ffc2b8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + bw / 2, y + bh / 2 + 0.5);
      ctx.restore();
    }
    drawCrtFinish(ctx, w, h) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }
      const glare = ctx.createLinearGradient(0, 0, 0, h * 0.26);
      glare.addColorStop(0, "rgba(180, 255, 220, 0.055)");
      glare.addColorStop(1, "rgba(180, 255, 220, 0)");
      ctx.fillStyle = glare;
      ctx.fillRect(0, 0, w, h * 0.26);
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.35,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.74
      );
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(1, "rgba(0, 0, 0, 0.52)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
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

  // src/synthAudio.ts
  var BGM_KEY = "coastal_bgm";
  var BGM_URL = "assets/audio/coastal_synth_bgm.mp3";
  var LabAudioEngine = class {
    audio;
    initialized = false;
    bgmLoaded = false;
    toneEnabled = true;
    // Continuous analog synth voice nodes (live wave + interference beat voice)
    toneBus = null;
    playerOsc = null;
    playerGain = null;
    beatOsc = null;
    beatGain = null;
    filterNode = null;
    lastClickTime = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "harmonic_tide_lab_mute_v1",
        defaultSfxMinGapMs: 25
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({ [BGM_KEY]: BGM_URL });
        this.bgmLoaded = res.loaded.includes(BGM_KEY);
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStart() {
      this.audio.unlock();
      if (!this.initialized && this.audio.context && this.audio.sfxGain) {
        this.setupSynthVoice();
        this.initialized = true;
      }
      if (this.bgmLoaded) {
        this.audio.playBgm(BGM_KEY, { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    setupSynthVoice() {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain) return;
      this.toneBus = ctx.createGain();
      this.toneBus.gain.value = 0;
      this.filterNode = ctx.createBiquadFilter();
      this.filterNode.type = "lowpass";
      this.filterNode.frequency.value = 720;
      this.filterNode.Q.value = 1.6;
      this.playerOsc = ctx.createOscillator();
      this.playerOsc.type = "sine";
      this.playerOsc.frequency.value = 220;
      this.playerGain = ctx.createGain();
      this.playerGain.gain.value = 0.08;
      this.beatOsc = ctx.createOscillator();
      this.beatOsc.type = "triangle";
      this.beatOsc.frequency.value = 228;
      this.beatGain = ctx.createGain();
      this.beatGain.gain.value = 0.03;
      this.playerOsc.connect(this.playerGain);
      this.beatOsc.connect(this.beatGain);
      this.playerGain.connect(this.filterNode);
      this.beatGain.connect(this.filterNode);
      this.filterNode.connect(this.toneBus);
      this.toneBus.connect(sfxGain);
      this.playerOsc.start();
      this.beatOsc.start();
    }
    updateLiveTone(playing, player, target, match, stormIntensity) {
      const ctx = this.audio.context;
      if (!ctx || !this.toneBus || !this.playerOsc || !this.beatOsc || !this.playerGain || !this.beatGain || !this.filterNode) {
        return;
      }
      const now = ctx.currentTime;
      const active = playing && this.toneEnabled && !this.audio.isMuted();
      if (!active) {
        this.toneBus.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const playerFreq = 110 + player.B * 88 + player.D * 8;
      const targetFreq = 110 + target.B * 88 + target.D * 8;
      const mismatch = Math.max(0, 1 - match);
      const beatFreq = match > 0.94 ? targetFreq * 1.5 : playerFreq + (targetFreq - playerFreq) * 0.45 + mismatch * 19;
      const ampGain = 0.035 + player.A / 3.5 * 0.055;
      const beatLevel = match > 0.94 ? 0.032 : 0.012 + mismatch * 0.035;
      const cutoff = 420 + match * 900 + stormIntensity * 450;
      this.playerOsc.frequency.setTargetAtTime(playerFreq, now, 0.05);
      this.beatOsc.frequency.setTargetAtTime(beatFreq, now, 0.05);
      this.playerGain.gain.setTargetAtTime(ampGain, now, 0.06);
      this.beatGain.gain.setTargetAtTime(beatLevel, now, 0.06);
      this.filterNode.frequency.setTargetAtTime(cutoff, now, 0.08);
      this.toneBus.gain.setTargetAtTime(0.65, now, 0.1);
    }
    playDialClick(pitchBias = 0) {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastClickTime < 0.028) return;
      this.lastClickTime = now;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const baseFreq = 920 + pitchBias * 260;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.022);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.026);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.03);
    }
    playPhaseLockChime() {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [329.63, 440, 554.37, 659.25];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.72);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(start);
        osc.stop(start + 0.75);
      });
    }
    playStormAlert() {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.28;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(195, t);
        osc.frequency.exponentialRampToValueAtTime(125, t + 0.22);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 520;
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.25);
      }
    }
    playBreakerTrip() {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.45);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.5);
    }
    playButtonClick() {
      this.playDialClick(0.6);
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isToneEnabled() {
      return this.toneEnabled;
    }
    toggleTone() {
      this.toneEnabled = !this.toneEnabled;
      return this.toneEnabled;
    }
    dispose() {
      try {
        this.playerOsc?.stop();
        this.beatOsc?.stop();
      } catch {
      }
      this.audio.dispose();
    }
  };

  // src/main.ts
  var SAVE_KEY = "harmonic_tide_lab_progress_v1";
  var LOCK_THRESHOLD = 0.955;
  var LOCK_HOLD_SECONDS = 1;
  var HarmonicTideLab = class {
    scope;
    audio;
    knobs;
    // DOM references
    titleOverlay;
    modalOverlay;
    modalTitle;
    modalSubtitle;
    modalStats;
    modalPrimaryBtn;
    stageBadgeEl;
    stageSubtitleEl;
    energyTextEl;
    energyFillEl;
    scoreTextEl;
    livesEl;
    equationEl;
    periodBadgeEl;
    matchBadgeEl;
    matchFillEl;
    muteBtn;
    toneBtn;
    bestRecordEl;
    // Game state
    screen = "title";
    paused = false;
    time = 0;
    stageIndex = 0;
    stageElapsed = 0;
    score = 0;
    lives = 3;
    energyMW = 0;
    bestScore = 0;
    peakMW = 0;
    player = { A: 1, B: 0.75, C: 0, D: 0 };
    baseTarget = { A: 2, B: 1, C: 0, D: 0 };
    target = { A: 2, B: 1, C: 0, D: 0 };
    match = 0;
    matchPercent = 0;
    lockProgress = 0;
    isLocked = false;
    selectedParam = "A";
    activeParam = null;
    activeParamTimer = 0;
    storm = {
      enabled: false,
      cooldown: 12,
      phase: "calm",
      warningTimer: 0,
      timeRemaining: 25,
      timeLimit: 25,
      intensity: 0,
      surgesStabilized: 0
    };
    rafId = 0;
    lastTimestamp = 0;
    gamepadCooldown = 0;
    constructor() {
      const canvas = document.getElementById("scope-canvas");
      if (!canvas) throw new Error("Missing #scope-canvas");
      this.scope = new OscilloscopeRenderer(canvas);
      this.audio = new LabAudioEngine();
      this.titleOverlay = this.mustEl("title-overlay");
      this.modalOverlay = this.mustEl("modal-overlay");
      this.modalTitle = this.mustEl("modal-title");
      this.modalSubtitle = this.mustEl("modal-subtitle");
      this.modalStats = this.mustEl("modal-stats");
      this.modalPrimaryBtn = this.mustEl("modal-primary-btn");
      this.stageBadgeEl = this.mustEl("stage-badge");
      this.stageSubtitleEl = this.mustEl("stage-subtitle");
      this.energyTextEl = this.mustEl("energy-text");
      this.energyFillEl = this.mustEl("energy-fill");
      this.scoreTextEl = this.mustEl("score-text");
      this.livesEl = this.mustEl("lives-indicator");
      this.equationEl = this.mustEl("equation-display");
      this.periodBadgeEl = this.mustEl("period-badge");
      this.matchBadgeEl = this.mustEl("match-badge");
      this.matchFillEl = this.mustEl("match-fill");
      this.muteBtn = this.mustEl("btn-mute");
      this.toneBtn = this.mustEl("btn-tone");
      this.bestRecordEl = this.mustEl("best-record");
      const knobDeck = this.mustEl("knob-deck");
      knobDeck.innerHTML = "";
      const knobMap = {};
      for (const key of PARAM_ORDER) {
        knobMap[key] = new RotaryKnob(knobDeck, key, this.player[key], {
          onChange: (k, val, fromUser) => this.handleKnobChange(k, val, fromUser),
          onFocus: (k) => this.selectKnob(k)
        });
      }
      this.knobs = knobMap;
      this.selectKnob("A");
      this.bindUI();
      this.bindKeyboard();
      this.bindResize();
      this.registerWindowHandle();
      void this.audio.preload();
      void this.hydrateSavedProgress();
      this.loadStage(0, true);
      this.updateHUD();
      this.syncAudioButtons();
      this.startLoop();
    }
    mustEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required DOM element #${id}`);
      return el;
    }
    async hydrateSavedProgress() {
      const saved = await loadState(SAVE_KEY, { bestScore: 0, peakMW: 0 });
      this.bestScore = Math.max(0, saved.bestScore || 0);
      this.peakMW = Math.max(0, saved.peakMW || 0);
      if (this.bestScore > 0) {
        this.bestRecordEl.textContent = `BEST SHIFT: ${this.bestScore.toLocaleString()} PTS \xB7 PEAK ${this.peakMW} MW`;
        this.bestRecordEl.classList.remove("is-hidden");
      }
    }
    persistProgress() {
      const nextBest = Math.max(this.bestScore, this.score);
      const nextPeak = Math.max(this.peakMW, this.energyMW);
      if (nextBest > this.bestScore || nextPeak > this.peakMW) {
        this.bestScore = nextBest;
        this.peakMW = nextPeak;
        void saveState(SAVE_KEY, {
          bestScore: this.bestScore,
          peakMW: this.peakMW
        });
      }
    }
    bindUI() {
      const startBtn = this.mustEl("btn-start");
      startBtn.addEventListener("click", () => {
        this.startGame();
      });
      this.modalPrimaryBtn.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playButtonClick();
        if (this.screen === "stage_clear") {
          this.advanceStage();
        } else if (this.screen === "victory" || this.screen === "gameover") {
          this.startGame();
        }
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.toggleMute();
        this.syncAudioButtons();
      });
      this.toneBtn.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.toggleTone();
        this.audio.playButtonClick();
        this.syncAudioButtons();
      });
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        const hintEl = document.getElementById("controls-hint");
        if (hintEl) {
          hintEl.textContent = "Drag dials up/down or tap \u2212 / + to tune A, B, C, D";
        }
      }
    }
    syncAudioButtons() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
      this.muteBtn.classList.toggle("is-muted", muted);
      const tone = this.audio.isToneEnabled();
      this.toneBtn.textContent = tone ? "SYNTH: ON" : "SYNTH: OFF";
      this.toneBtn.classList.toggle("is-muted", !tone);
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.code === "KeyM") {
          this.audio.unlockAndStart();
          this.audio.toggleMute();
          this.syncAudioButtons();
          return;
        }
        if (e.code === "KeyT") {
          this.audio.unlockAndStart();
          this.audio.toggleTone();
          this.syncAudioButtons();
          return;
        }
        if (this.screen === "title" && (e.code === "Enter" || e.code === "Space")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if ((this.screen === "stage_clear" || this.screen === "victory" || this.screen === "gameover") && (e.code === "Enter" || e.code === "Space")) {
          e.preventDefault();
          this.modalPrimaryBtn.click();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.code === "Digit1") return this.selectKnob("A");
        if (e.code === "Digit2") return this.selectKnob("B");
        if (e.code === "Digit3") return this.selectKnob("C");
        if (e.code === "Digit4") return this.selectKnob("D");
        for (const key of PARAM_ORDER) {
          const spec = PARAM_SPECS[key];
          const step = e.shiftKey ? spec.fineStep : spec.step;
          if (spec.keysUp.includes(e.code)) {
            e.preventDefault();
            this.selectKnob(key);
            this.knobs[key].nudge(step);
            return;
          }
          if (spec.keysDown.includes(e.code)) {
            e.preventDefault();
            this.selectKnob(key);
            this.knobs[key].nudge(-step);
            return;
          }
        }
        if (e.code === "ArrowUp" || e.code === "ArrowRight") {
          e.preventDefault();
          const spec = PARAM_SPECS[this.selectedParam];
          this.knobs[this.selectedParam].nudge(e.shiftKey ? spec.fineStep : spec.step);
        } else if (e.code === "ArrowDown" || e.code === "ArrowLeft") {
          e.preventDefault();
          const spec = PARAM_SPECS[this.selectedParam];
          this.knobs[this.selectedParam].nudge(-(e.shiftKey ? spec.fineStep : spec.step));
        }
      });
    }
    bindResize() {
      const onResize = () => this.scope.resize();
      window.addEventListener("resize", onResize);
    }
    selectKnob(key) {
      this.selectedParam = key;
      this.activeParam = key;
      this.activeParamTimer = 2.6;
      for (const k of PARAM_ORDER) {
        this.knobs[k].setSelected(k === key);
      }
    }
    handleKnobChange(key, value, fromUser) {
      if (fromUser) {
        this.audio.unlockAndStart();
      }
      this.player[key] = clampParam(key, value);
      this.activeParam = key;
      this.activeParamTimer = 2.8;
      if (fromUser) {
        const spec = PARAM_SPECS[key];
        const norm = (this.player[key] - spec.min) / (spec.max - spec.min);
        this.audio.playDialClick(norm - 0.5);
        if (navigator.vibrate) {
          navigator.vibrate(6);
        }
      }
      this.recomputeMatch();
      this.updateHUD();
    }
    startGame() {
      this.audio.unlockAndStart();
      this.audio.playButtonClick();
      this.score = 0;
      this.lives = 3;
      this.energyMW = 0;
      this.screen = "playing";
      this.titleOverlay.classList.add("is-hidden");
      this.modalOverlay.classList.add("is-hidden");
      this.loadStage(0, false);
      this.updateHUD();
    }
    loadStage(index, silent = false) {
      const clampedIndex = Math.max(0, Math.min(STAGES.length - 1, index));
      this.stageIndex = clampedIndex;
      const stage = STAGES[clampedIndex];
      this.stageElapsed = 0;
      this.lockProgress = 0;
      this.isLocked = false;
      this.player = { ...stage.initial };
      this.baseTarget = { ...stage.target };
      this.target = { ...stage.target };
      this.storm = {
        enabled: stage.hasStormSurge,
        cooldown: stage.surgeIntervalSec ?? 12,
        phase: "calm",
        warningTimer: 0,
        timeRemaining: stage.surgeTimeLimitSec ?? 25,
        timeLimit: stage.surgeTimeLimitSec ?? 25,
        intensity: 0,
        surgesStabilized: 0
      };
      for (const k of PARAM_ORDER) {
        this.knobs[k].setValue(this.player[k]);
      }
      this.recomputeMatch();
      if (!silent) {
        this.updateHUD();
      }
    }
    advanceStage() {
      this.modalOverlay.classList.add("is-hidden");
      if (this.stageIndex + 1 < STAGES.length) {
        this.screen = "playing";
        this.loadStage(this.stageIndex + 1);
      } else {
        this.showVictory();
      }
    }
    recomputeMatch() {
      const res = evaluateWaveMatch(this.player, this.target);
      this.match = res.match;
      this.matchPercent = res.matchPercent;
      for (const k of PARAM_ORDER) {
        this.knobs[k].setLockStatus(res.paramStatus[k]);
      }
    }
    triggerStormNow() {
      if (this.screen !== "playing") return;
      const stage = STAGES[this.stageIndex];
      this.storm.enabled = true;
      this.storm.phase = "warning";
      this.storm.warningTimer = 2.2;
      this.storm.timeLimit = stage.surgeTimeLimitSec ?? 25;
      this.storm.timeRemaining = this.storm.timeLimit;
      this.audio.playStormAlert();
    }
    applyStormDistortion() {
      const stage = STAGES[this.stageIndex];
      const delta = stage.surgeDelta ?? { A: 0.7, D: 0.5 };
      const sign = this.storm.surgesStabilized % 2 === 0 ? 1 : -1;
      this.target = {
        A: clampParam("A", this.baseTarget.A + (delta.A ?? 0.6) * (sign > 0 ? 1 : -0.6)),
        B: clampParam("B", this.baseTarget.B + (delta.B ?? 0) * sign),
        C: clampParam("C", this.baseTarget.C + (delta.C ?? 0.35) * sign),
        D: clampParam("D", this.baseTarget.D + (delta.D ?? 0.5) * sign)
      };
      this.lockProgress = Math.max(0, this.lockProgress - 0.5);
      this.recomputeMatch();
    }
    completeStage() {
      const stage = STAGES[this.stageIndex];
      this.isLocked = true;
      this.energyMW = Math.min(TOTAL_TARGET_MW, this.energyMW + stage.energyRewardMW);
      const speedBonus = Math.max(0, Math.round((45 - this.stageElapsed) * 15));
      const stormBonus = stage.hasStormSurge ? 350 : 0;
      const stageScore = 500 + speedBonus + stormBonus;
      this.score += stageScore;
      this.persistProgress();
      this.audio.playPhaseLockChime();
      if (navigator.vibrate) {
        navigator.vibrate([20, 40, 35]);
      }
      const isLastStage = this.stageIndex + 1 >= STAGES.length;
      if (isLastStage) {
        this.showVictory();
      } else {
        this.screen = "stage_clear";
        this.modalTitle.textContent = "PHASE LOCKED";
        this.modalSubtitle.textContent = `${stage.name} stabilized \u2014 coastal turbines synced!`;
        this.modalStats.innerHTML = `
        <div class="stat-pill"><span>ENERGY GENERATED</span><strong>+${stage.energyRewardMW} MW</strong></div>
        <div class="stat-pill"><span>STAGE SCORE</span><strong>+${stageScore} PTS</strong></div>
        <div class="stat-pill"><span>GRID OUTPUT</span><strong>${this.energyMW} / ${TOTAL_TARGET_MW} MW</strong></div>
      `;
        this.modalPrimaryBtn.textContent = "NEXT FREQUENCY \u2192";
        this.modalOverlay.classList.remove("is-hidden");
      }
      this.updateHUD();
    }
    showVictory() {
      this.screen = "victory";
      this.modalTitle.textContent = "COASTAL GRID ONLINE";
      this.modalSubtitle.textContent = "All 6 tide & harmonic frequencies locked at full output.";
      this.modalStats.innerHTML = `
      <div class="stat-pill"><span>TOTAL ENERGY</span><strong>${this.energyMW} MW</strong></div>
      <div class="stat-pill"><span>FINAL SCORE</span><strong>${this.score.toLocaleString()} PTS</strong></div>
      <div class="stat-pill"><span>BEST SHIFT</span><strong>${this.bestScore.toLocaleString()} PTS</strong></div>
    `;
      this.modalPrimaryBtn.textContent = "PLAY NEW SHIFT";
      this.modalOverlay.classList.remove("is-hidden");
      this.updateHUD();
    }
    showGameOver() {
      this.screen = "gameover";
      this.persistProgress();
      this.modalTitle.textContent = "GRID BREAKERS TRIPPED";
      this.modalSubtitle.textContent = "Rogue storm surges overloaded the coastal synthesizer.";
      this.modalStats.innerHTML = `
      <div class="stat-pill"><span>ENERGY PRODUCED</span><strong>${this.energyMW} MW</strong></div>
      <div class="stat-pill"><span>FINAL SCORE</span><strong>${this.score.toLocaleString()} PTS</strong></div>
      <div class="stat-pill"><span>REACHED</span><strong>STAGE ${this.stageIndex + 1}/${STAGES.length}</strong></div>
    `;
      this.modalPrimaryBtn.textContent = "REBOOT STUDIO";
      this.modalOverlay.classList.remove("is-hidden");
      this.updateHUD();
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      if (this.gamepadCooldown > 0) return;
      const lb = pad.buttons[4]?.pressed;
      const rb = pad.buttons[5]?.pressed;
      if (lb || rb) {
        const idx = PARAM_ORDER.indexOf(this.selectedParam);
        const nextIdx = (idx + (rb ? 1 : -1) + PARAM_ORDER.length) % PARAM_ORDER.length;
        this.selectKnob(PARAM_ORDER[nextIdx]);
        this.gamepadCooldown = 0.22;
        return;
      }
      const axisY = -(pad.axes[1] || 0);
      const axisX = pad.axes[0] || 0;
      const up = pad.buttons[12]?.pressed || axisY > 0.45 || axisX > 0.55;
      const down = pad.buttons[13]?.pressed || axisY < -0.45 || axisX < -0.55;
      if (up || down) {
        const spec = PARAM_SPECS[this.selectedParam];
        this.knobs[this.selectedParam].nudge(up ? spec.step : -spec.step);
        this.gamepadCooldown = 0.11;
      }
    }
    step(dt) {
      const safeDt = Math.max(0, Math.min(0.1, dt));
      this.time += safeDt;
      if (this.activeParamTimer > 0) {
        this.activeParamTimer = Math.max(0, this.activeParamTimer - safeDt);
      }
      if (this.screen === "title") {
        this.player = {
          A: 1.9 + Math.sin(this.time * 0.7) * 0.45,
          B: 1.35 + Math.cos(this.time * 0.45) * 0.25,
          C: Math.sin(this.time * 0.5) * 1.1,
          D: Math.sin(this.time * 0.6) * 0.35
        };
        this.target = {
          A: 2,
          B: 1.35,
          C: Math.sin(this.time * 0.5 - 0.35) * 1.1,
          D: 0
        };
        this.audio.updateLiveTone(false, this.player, this.target, 0.5, 0);
        return;
      }
      if (this.screen !== "playing") {
        this.audio.updateLiveTone(false, this.player, this.target, this.match, 0);
        return;
      }
      this.stageElapsed += safeDt;
      this.pollGamepad(safeDt);
      if (this.storm.enabled && !this.isLocked) {
        if (this.storm.phase === "calm") {
          this.storm.intensity = Math.max(0, this.storm.intensity - safeDt * 1.5);
          this.storm.cooldown -= safeDt;
          if (this.storm.cooldown <= 0) {
            this.storm.phase = "warning";
            this.storm.warningTimer = 2.4;
            this.audio.playStormAlert();
          }
        } else if (this.storm.phase === "warning") {
          this.storm.intensity = Math.min(0.45, this.storm.intensity + safeDt * 0.35);
          this.storm.warningTimer -= safeDt;
          if (this.storm.warningTimer <= 0) {
            this.storm.phase = "active";
            this.storm.timeRemaining = this.storm.timeLimit;
            this.storm.intensity = 1;
            this.applyStormDistortion();
            this.audio.playStormAlert();
          }
        } else if (this.storm.phase === "active") {
          this.storm.intensity = 0.55 + Math.sin(this.time * 7) * 0.2;
          this.storm.timeRemaining -= safeDt;
          if (this.storm.timeRemaining <= 0) {
            this.lives = Math.max(0, this.lives - 1);
            this.audio.playBreakerTrip();
            if (this.lives <= 0) {
              this.showGameOver();
              return;
            }
            this.storm.phase = "calm";
            this.storm.cooldown = STAGES[this.stageIndex].surgeIntervalSec ?? 12;
            this.storm.intensity = 0;
            this.target = { ...this.baseTarget };
            this.recomputeMatch();
            this.updateHUD();
          }
        }
      } else {
        this.storm.intensity = Math.max(0, this.storm.intensity - safeDt * 2);
      }
      if (!this.isLocked) {
        if (this.match >= LOCK_THRESHOLD) {
          this.lockProgress = Math.min(1, this.lockProgress + safeDt / LOCK_HOLD_SECONDS);
          if (this.lockProgress >= 1) {
            if (this.storm.phase === "active") {
              this.storm.surgesStabilized += 1;
            }
            this.completeStage();
            return;
          }
        } else {
          this.lockProgress = Math.max(0, this.lockProgress - safeDt * 1.4);
        }
      }
      this.audio.updateLiveTone(true, this.player, this.target, this.match, this.storm.intensity);
    }
    renderFrame() {
      const stage = STAGES[this.stageIndex];
      this.scope.render({
        time: this.time,
        player: this.player,
        target: this.target,
        match: this.match,
        lockProgress: this.lockProgress,
        isLocked: this.isLocked,
        activeParam: this.activeParam,
        activeParamTimer: this.activeParamTimer,
        storm: this.storm,
        stageLabel: stage.name,
        stageCategory: stage.category,
        isTitleDemo: this.screen === "title"
      });
    }
    updateHUD() {
      document.getElementById("lab-shell")?.classList.toggle("is-title-screen", this.screen === "title");
      const stage = STAGES[this.stageIndex];
      this.stageBadgeEl.textContent = `STAGE ${stage.id}/${STAGES.length} \xB7 ${stage.name.toUpperCase()}`;
      this.stageSubtitleEl.textContent = stage.subtitle;
      this.energyTextEl.textContent = `${this.energyMW} / ${TOTAL_TARGET_MW} MW`;
      const mwPct = Math.min(100, this.energyMW / TOTAL_TARGET_MW * 100);
      this.energyFillEl.style.width = `${mwPct.toFixed(1)}%`;
      this.scoreTextEl.textContent = `${this.score.toLocaleString()}`;
      let ledsHtml = "";
      for (let i = 0; i < 3; i++) {
        const alive = i < this.lives;
        ledsHtml += `<span class="breaker-led ${alive ? "is-on" : "is-tripped"}" title="Grid Breaker ${i + 1}"></span>`;
      }
      this.livesEl.innerHTML = ledsHtml;
      const eqStr = formatEquation(this.player);
      this.equationEl.textContent = eqStr;
      const period = computePeriod(this.player.B);
      this.periodBadgeEl.textContent = `T = 2\u03C0/B = ${period.toFixed(2)}`;
      const mobileEq = document.getElementById("mobile-eq-pill");
      if (mobileEq) {
        mobileEq.textContent = `${eqStr} \xB7 ${this.matchPercent}%`;
      }
      this.matchBadgeEl.textContent = `${this.matchPercent}% MATCH`;
      this.matchBadgeEl.classList.toggle("is-locked", this.match >= LOCK_THRESHOLD);
      this.matchBadgeEl.classList.toggle("is-close", this.match >= 0.78 && this.match < LOCK_THRESHOLD);
      this.matchFillEl.style.width = `${this.matchPercent}%`;
    }
    startLoop() {
      const tick = (ts) => {
        if (this.lastTimestamp === 0) this.lastTimestamp = ts;
        const dt = (ts - this.lastTimestamp) / 1e3;
        this.lastTimestamp = ts;
        if (!this.paused) {
          this.step(dt);
        }
        this.renderFrame();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getSnapshot() {
      const stage = STAGES[this.stageIndex];
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        stageIndex: this.stageIndex,
        stageName: stage.name,
        energyMW: this.energyMW,
        targetEnergyMW: TOTAL_TARGET_MW,
        matchPercent: this.matchPercent,
        lockProgress: Math.round(this.lockProgress * 100) / 100,
        isLocked: this.isLocked,
        stormPhase: this.storm.phase,
        player: { ...this.player },
        target: { ...this.target },
        muted: this.audio.isMuted(),
        toneEnabled: this.audio.isToneEnabled()
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
          self.renderFrame();
          self.updateHUD();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastTimestamp = 0;
        },
        setParam(key, value) {
          self.knobs[key].setValue(value);
          self.handleKnobChange(key, value, false);
        },
        startGame() {
          self.startGame();
        },
        loadStage(index) {
          self.screen = "playing";
          document.getElementById("lab-shell")?.classList.remove("is-title-screen");
          self.titleOverlay.classList.add("is-hidden");
          self.modalOverlay.classList.add("is-hidden");
          self.loadStage(index);
        },
        triggerStormNow() {
          self.triggerStormNow();
        }
      };
    }
  };
  function boot() {
    const startApp = () => {
      new HarmonicTideLab();
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startApp, startApp);
    } else {
      startApp();
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc3RhZ2VzLnRzIiwgIi4uL3NyYy9rbm9iLnRzIiwgIi4uL3NyYy9vc2NpbGxvc2NvcGUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3ludGhBdWRpby50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQYXJhbUtleSwgUGFyYW1Mb2NrU3RhdHVzLCBQYXJhbVNwZWMsIFN0YWdlQ29uZmlnLCBXYXZlUGFyYW1zIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUV09fUEkgPSBNYXRoLlBJICogMjtcbmV4cG9ydCBjb25zdCBYX01JTiA9IDA7XG5leHBvcnQgY29uc3QgWF9NQVggPSBNYXRoLlBJICogNDtcbmV4cG9ydCBjb25zdCBZX01JTiA9IC00LjU7XG5leHBvcnQgY29uc3QgWV9NQVggPSA0LjU7XG5cbmV4cG9ydCBjb25zdCBQQVJBTV9TUEVDUzogUmVjb3JkPFBhcmFtS2V5LCBQYXJhbVNwZWM+ID0ge1xuICBBOiB7XG4gICAga2V5OiAnQScsXG4gICAgbGFiZWw6ICdBTVBMSVRVREUnLFxuICAgIHNob3J0TGFiZWw6ICdBTVAgQScsXG4gICAgbWluOiAwLjUsXG4gICAgbWF4OiAzLjUsXG4gICAgc3RlcDogMC4xLFxuICAgIGZpbmVTdGVwOiAwLjA1LFxuICAgIHVuaXQ6ICdtJyxcbiAgICBrZXlzVXA6IFsnS2V5USddLFxuICAgIGtleXNEb3duOiBbJ0tleUEnXSxcbiAgICBrZXlIaW50OiAnUS9BJyxcbiAgfSxcbiAgQjoge1xuICAgIGtleTogJ0InLFxuICAgIGxhYmVsOiAnRlJFUVVFTkNZJyxcbiAgICBzaG9ydExhYmVsOiAnRlJFUSBCJyxcbiAgICBtaW46IDAuNSxcbiAgICBtYXg6IDMuMCxcbiAgICBzdGVwOiAwLjA1LFxuICAgIGZpbmVTdGVwOiAwLjA1LFxuICAgIHVuaXQ6ICdyYWQnLFxuICAgIGtleXNVcDogWydLZXlXJ10sXG4gICAga2V5c0Rvd246IFsnS2V5UyddLFxuICAgIGtleUhpbnQ6ICdXL1MnLFxuICB9LFxuICBDOiB7XG4gICAga2V5OiAnQycsXG4gICAgbGFiZWw6ICdQSEFTRSBTSElGVCcsXG4gICAgc2hvcnRMYWJlbDogJ1BIQVNFIEMnLFxuICAgIG1pbjogLTMuMTQsXG4gICAgbWF4OiAzLjE0LFxuICAgIHN0ZXA6IDAuMSxcbiAgICBmaW5lU3RlcDogMC4wNSxcbiAgICB1bml0OiAncmFkJyxcbiAgICBrZXlzVXA6IFsnS2V5RSddLFxuICAgIGtleXNEb3duOiBbJ0tleUQnXSxcbiAgICBrZXlIaW50OiAnRS9EJyxcbiAgfSxcbiAgRDoge1xuICAgIGtleTogJ0QnLFxuICAgIGxhYmVsOiAnTUlETElORScsXG4gICAgc2hvcnRMYWJlbDogJ01JRCBEJyxcbiAgICBtaW46IC0yLjAsXG4gICAgbWF4OiAyLjAsXG4gICAgc3RlcDogMC4xLFxuICAgIGZpbmVTdGVwOiAwLjA1LFxuICAgIHVuaXQ6ICdtJyxcbiAgICBrZXlzVXA6IFsnS2V5UiddLFxuICAgIGtleXNEb3duOiBbJ0tleUYnXSxcbiAgICBrZXlIaW50OiAnUi9GJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBQQVJBTV9PUkRFUjogUGFyYW1LZXlbXSA9IFsnQScsICdCJywgJ0MnLCAnRCddO1xuXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0NhbG0gQmF5IFRpZGUnLFxuICAgIHN1YnRpdGxlOiAnTWF0Y2ggYW1wbGl0dWRlICYgcGVyaW9kIHRvIHN0YWJpbGl6ZSB0aGUgYmF5IHR1cmJpbmUnLFxuICAgIGNhdGVnb3J5OiAnVElERScsXG4gICAgdGFyZ2V0OiB7IEE6IDIuMCwgQjogMS4wLCBDOiAwLjAsIEQ6IDAuMCB9LFxuICAgIGluaXRpYWw6IHsgQTogMS4wLCBCOiAwLjc1LCBDOiAwLjAsIEQ6IDAuMCB9LFxuICAgIGVuZXJneVJld2FyZE1XOiAxMixcbiAgICBoYXNTdG9ybVN1cmdlOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdIYXJib3IgU3dlbGwnLFxuICAgIHN1YnRpdGxlOiAnRGlhbCBpbiByaXNpbmcgdGlkZSBtaWRsaW5lIGFuZCBpbmNvbWluZyBwaGFzZSBzaGlmdCcsXG4gICAgY2F0ZWdvcnk6ICdUSURFJyxcbiAgICB0YXJnZXQ6IHsgQTogMS44LCBCOiAxLjUsIEM6IDAuNiwgRDogMC44IH0sXG4gICAgaW5pdGlhbDogeyBBOiAxLjIsIEI6IDEuMCwgQzogMC4wLCBEOiAwLjAgfSxcbiAgICBlbmVyZ3lSZXdhcmRNVzogMTYsXG4gICAgaGFzU3Rvcm1TdXJnZTogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnSGFybW9uaWMgQ2hvcmQnLFxuICAgIHN1YnRpdGxlOiAnTG9jayBvbnRvIGEgaGlnaC1mcmVxdWVuY3kgYWNvdXN0aWMgb2NlYW4gaGFybW9uaWMnLFxuICAgIGNhdGVnb3J5OiAnSEFSTU9OSUMnLFxuICAgIHRhcmdldDogeyBBOiAxLjQsIEI6IDIuMjUsIEM6IC0wLjgsIEQ6IC0wLjYgfSxcbiAgICBpbml0aWFsOiB7IEE6IDIuMiwgQjogMS41LCBDOiAwLjIsIEQ6IDAuNCB9LFxuICAgIGVuZXJneVJld2FyZE1XOiAxOCxcbiAgICBoYXNTdG9ybVN1cmdlOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdSb2d1ZSBTdG9ybSBTdXJnZScsXG4gICAgc3VidGl0bGU6ICdXYXJuaW5nOiBzdWRkZW4gaGlnaC1hbXBsaXR1ZGUgc3dlbGxzIGRpc3RvcnQgdGhlIHRhcmdldCB3YXZlJyxcbiAgICBjYXRlZ29yeTogJ1NUT1JNJyxcbiAgICB0YXJnZXQ6IHsgQTogMi4xLCBCOiAxLjI1LCBDOiAxLjAsIEQ6IDAuMyB9LFxuICAgIGluaXRpYWw6IHsgQTogMS4zLCBCOiAxLjc1LCBDOiAtMC40LCBEOiAtMC41IH0sXG4gICAgZW5lcmd5UmV3YXJkTVc6IDIwLFxuICAgIGhhc1N0b3JtU3VyZ2U6IHRydWUsXG4gICAgc3VyZ2VJbnRlcnZhbFNlYzogMTIsXG4gICAgc3VyZ2VUaW1lTGltaXRTZWM6IDI2LFxuICAgIHN1cmdlRGVsdGE6IHsgQTogMC45LCBEOiAwLjYgfSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdEZWVwIFRyZW5jaCBSZXNvbmFuY2UnLFxuICAgIHN1YnRpdGxlOiAnTG93LXRpZGUgYWJ5c3NhbCBmcmVxdWVuY3kgdW5kZXIgYWN0aXZlIHN0b3JtIHByZXNzdXJlJyxcbiAgICBjYXRlZ29yeTogJ1NUT1JNJyxcbiAgICB0YXJnZXQ6IHsgQTogMi41LCBCOiAyLjAsIEM6IC0xLjQsIEQ6IC0wLjkgfSxcbiAgICBpbml0aWFsOiB7IEE6IDEuNSwgQjogMS4yLCBDOiAwLjUsIEQ6IDAuMyB9LFxuICAgIGVuZXJneVJld2FyZE1XOiAyMixcbiAgICBoYXNTdG9ybVN1cmdlOiB0cnVlLFxuICAgIHN1cmdlSW50ZXJ2YWxTZWM6IDExLFxuICAgIHN1cmdlVGltZUxpbWl0U2VjOiAyNCxcbiAgICBzdXJnZURlbHRhOiB7IEE6IDAuOCwgRDogMC43LCBDOiAwLjQgfSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIG5hbWU6ICdTdXBlcm1vb24gU3VyZ2UgTG9jaycsXG4gICAgc3VidGl0bGU6ICdQZWFrIGNvYXN0YWwgaGFybW9uaWMgcmVzb25hbmNlIFx1MjAxNCBmdWxsIGdyaWQgY2FwYWNpdHknLFxuICAgIGNhdGVnb3J5OiAnU1RPUk0nLFxuICAgIHRhcmdldDogeyBBOiAyLjgsIEI6IDIuNSwgQzogMC44LCBEOiAwLjUgfSxcbiAgICBpbml0aWFsOiB7IEE6IDEuNCwgQjogMS41LCBDOiAtMS4wLCBEOiAtMC44IH0sXG4gICAgZW5lcmd5UmV3YXJkTVc6IDI0LFxuICAgIGhhc1N0b3JtU3VyZ2U6IHRydWUsXG4gICAgc3VyZ2VJbnRlcnZhbFNlYzogMTAsXG4gICAgc3VyZ2VUaW1lTGltaXRTZWM6IDI0LFxuICAgIHN1cmdlRGVsdGE6IHsgQTogMC42LCBEOiAtMC43LCBCOiAtMC4yNSB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRPVEFMX1RBUkdFVF9NVyA9IFNUQUdFUy5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgcy5lbmVyZ3lSZXdhcmRNVywgMCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcFBhcmFtKGtleTogUGFyYW1LZXksIHZhbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3Qgc3BlYyA9IFBBUkFNX1NQRUNTW2tleV07XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChzcGVjLm1pbiwgTWF0aC5taW4oc3BlYy5tYXgsIHZhbCkpO1xuICByZXR1cm4gTWF0aC5yb3VuZChjbGFtcGVkICogMTAwKSAvIDEwMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWxXYXZlKHg6IG51bWJlciwgcDogV2F2ZVBhcmFtcyk6IG51bWJlciB7XG4gIHJldHVybiBwLkEgKiBNYXRoLnNpbihwLkIgKiAoeCAtIHAuQykpICsgcC5EO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIFJNUyBlcnJvciBhbmQgbm9ybWFsaXplZCBtYXRjaCBxdWFsaXR5ICgwLi4xKSBiZXR3ZWVuIHBsYXllciBhbmQgdGFyZ2V0IHdhdmVzLlxuICogU2FtcGxpbmcgdGhlIHdhdmVmb3JtIGRpcmVjdGx5IG5hdHVyYWxseSByZXNwZWN0cyBwZXJpb2RpYyBwaGFzZSBlcXVpdmFsZW5jZSAoQyArLy0gaypUKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlV2F2ZU1hdGNoKHBsYXllcjogV2F2ZVBhcmFtcywgdGFyZ2V0OiBXYXZlUGFyYW1zKToge1xuICBybXNFcnJvcjogbnVtYmVyO1xuICBtYXRjaDogbnVtYmVyO1xuICBtYXRjaFBlcmNlbnQ6IG51bWJlcjtcbiAgcGFyYW1TdGF0dXM6IFBhcmFtTG9ja1N0YXR1cztcbn0ge1xuICBjb25zdCBzYW1wbGVzID0gMTI4O1xuICBsZXQgc3VtU3EgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICBjb25zdCB4ID0gWF9NSU4gKyAoaSAvIHNhbXBsZXMpICogKFhfTUFYIC0gWF9NSU4pO1xuICAgIGNvbnN0IGRpZmYgPSBldmFsV2F2ZSh4LCBwbGF5ZXIpIC0gZXZhbFdhdmUoeCwgdGFyZ2V0KTtcbiAgICBzdW1TcSArPSBkaWZmICogZGlmZjtcbiAgfVxuICBjb25zdCBybXNFcnJvciA9IE1hdGguc3FydChzdW1TcSAvIChzYW1wbGVzICsgMSkpO1xuXG4gIC8vIFNjYWxlIFJNUyBlcnJvciByZWxhdGl2ZSB0byB0YXJnZXQgYW1wbGl0dWRlIHNvIGdlbnRsZSBhbmQgdGFsbCB3YXZlcyBmZWVsIGVxdWFsbHkgZmFpclxuICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KDEuMzUsIHRhcmdldC5BICogMC45NSk7XG4gIGNvbnN0IG5vcm1hbGl6ZWRFcnIgPSBybXNFcnJvciAvIHNjYWxlO1xuICAvLyBTbW9vdGggY3VydmU6IDAgZXJyb3IgLT4gMS4wLCBzbWFsbCBlcnJvciAtPiB+MC45NSssIGxhcmdlIGVycm9yIC0+IGFwcHJvYWNoZXMgMFxuICBjb25zdCBtYXRjaCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIE1hdGguZXhwKC1ub3JtYWxpemVkRXJyICogMS44NSkpKTtcbiAgY29uc3QgbWF0Y2hQZXJjZW50ID0gTWF0aC5yb3VuZChtYXRjaCAqIDEwMCk7XG5cbiAgLy8gUGVyLXBhcmFtZXRlciBzdGF0dXMgaW5kaWNhdG9ycyBmb3IgdGFjdGlsZSBMRURzXG4gIGNvbnN0IGRBID0gTWF0aC5hYnMocGxheWVyLkEgLSB0YXJnZXQuQSk7XG4gIGNvbnN0IGRCID0gTWF0aC5hYnMocGxheWVyLkIgLSB0YXJnZXQuQik7XG4gIGNvbnN0IGREID0gTWF0aC5hYnMocGxheWVyLkQgLSB0YXJnZXQuRCk7XG5cbiAgLy8gUGVyaW9kaWMgcGhhc2UgZGlzdGFuY2UgbW9kdWxvIHRhcmdldCBwZXJpb2QgVCA9IDIqcGkgLyB0YXJnZXQuQlxuICBjb25zdCBwZXJpb2RUID0gVFdPX1BJIC8gTWF0aC5tYXgoMC4xLCB0YXJnZXQuQik7XG4gIGxldCBwaGFzZURpZmYgPSBNYXRoLmFicygocGxheWVyLkMgLSB0YXJnZXQuQykgJSBwZXJpb2RUKTtcbiAgaWYgKHBoYXNlRGlmZiA+IHBlcmlvZFQgKiAwLjUpIHtcbiAgICBwaGFzZURpZmYgPSBwZXJpb2RUIC0gcGhhc2VEaWZmO1xuICB9XG4gIC8vIENvbnZlcnQgcGhhc2UgZGlzdGFuY2UgdG8gcmFkaWFucyBvZiBwaGFzZSBhbmdsZSAoQiAqIGRlbHRhQylcbiAgY29uc3QgcGhhc2VBbmdsZUVyciA9IHBoYXNlRGlmZiAqIHRhcmdldC5CO1xuXG4gIGNvbnN0IHN0YXR1c0ZvciA9IChlcnI6IG51bWJlciwgbG9ja1RocmVzaDogbnVtYmVyLCBjbG9zZVRocmVzaDogbnVtYmVyKTogJ2xvY2tlZCcgfCAnY2xvc2UnIHwgJ29mZicgPT4ge1xuICAgIGlmIChlcnIgPD0gbG9ja1RocmVzaCkgcmV0dXJuICdsb2NrZWQnO1xuICAgIGlmIChlcnIgPD0gY2xvc2VUaHJlc2gpIHJldHVybiAnY2xvc2UnO1xuICAgIHJldHVybiAnb2ZmJztcbiAgfTtcblxuICByZXR1cm4ge1xuICAgIHJtc0Vycm9yLFxuICAgIG1hdGNoLFxuICAgIG1hdGNoUGVyY2VudCxcbiAgICBwYXJhbVN0YXR1czoge1xuICAgICAgQTogc3RhdHVzRm9yKGRBLCAwLjE0LCAwLjQ1KSxcbiAgICAgIEI6IHN0YXR1c0ZvcihkQiwgMC4wOCwgMC4yNSksXG4gICAgICBDOiBzdGF0dXNGb3IocGhhc2VBbmdsZUVyciwgMC4yMiwgMC43NSksXG4gICAgICBEOiBzdGF0dXNGb3IoZEQsIDAuMTQsIDAuNDUpLFxuICAgIH0sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRTaWduZWQodmFsOiBudW1iZXIsIGRlY2ltYWxzID0gMik6IHN0cmluZyB7XG4gIGNvbnN0IGZpeGVkID0gTWF0aC5hYnModmFsKS50b0ZpeGVkKGRlY2ltYWxzKTtcbiAgcmV0dXJuIHZhbCA8IC0wLjAwNCA/IGAtICR7Zml4ZWR9YCA6IGArICR7Zml4ZWR9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEVxdWF0aW9uKHA6IFdhdmVQYXJhbXMpOiBzdHJpbmcge1xuICBjb25zdCBhU3RyID0gcC5BLnRvRml4ZWQoMik7XG4gIGNvbnN0IGJTdHIgPSBwLkIudG9GaXhlZCgyKTtcbiAgY29uc3QgY1BhcnQgPVxuICAgIE1hdGguYWJzKHAuQykgPCAwLjAwNVxuICAgICAgPyAneCdcbiAgICAgIDogcC5DID4gMFxuICAgICAgICA/IGAoeCAtICR7cC5DLnRvRml4ZWQoMil9KWBcbiAgICAgICAgOiBgKHggKyAke01hdGguYWJzKHAuQykudG9GaXhlZCgyKX0pYDtcbiAgY29uc3QgZFBhcnQgPVxuICAgIE1hdGguYWJzKHAuRCkgPCAwLjAwNSA/ICcnIDogYCAke2Zvcm1hdFNpZ25lZChwLkQsIDIpfWA7XG4gIHJldHVybiBgeSA9ICR7YVN0cn0gc2luKCR7YlN0cn0ke2NQYXJ0fSkke2RQYXJ0fWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUGVyaW9kKEI6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBUV09fUEkgLyBNYXRoLm1heCgwLjEsIEIpO1xufVxuIiwgImltcG9ydCB7IGNsYW1wUGFyYW0sIGNvbXB1dGVQZXJpb2QsIFBBUkFNX1NQRUNTIH0gZnJvbSAnLi9zdGFnZXMnO1xuaW1wb3J0IHR5cGUgeyBQYXJhbUtleSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEtub2JDYWxsYmFja3Mge1xuICBvbkNoYW5nZTogKGtleTogUGFyYW1LZXksIHZhbHVlOiBudW1iZXIsIGZyb21Vc2VyOiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkZvY3VzOiAoa2V5OiBQYXJhbUtleSkgPT4gdm9pZDtcbn1cblxuY29uc3QgTUlOX0FOR0xFID0gLTEzNTtcbmNvbnN0IE1BWF9BTkdMRSA9IDEzNTtcbmNvbnN0IEFSQ19SQURJVVMgPSAzODtcbmNvbnN0IEFSQ19DSVJDVU1GRVJFTkNFID0gMiAqIE1hdGguUEkgKiBBUkNfUkFESVVTO1xuY29uc3QgQVJDX1NQQU4gPSBBUkNfQ0lSQ1VNRkVSRU5DRSAqICgyNzAgLyAzNjApO1xuXG5leHBvcnQgY2xhc3MgUm90YXJ5S25vYiB7XG4gIHJlYWRvbmx5IGtleTogUGFyYW1LZXk7XG4gIHByaXZhdGUgcm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGlhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb2ludGVyR3JvdXA6IFNWR0dFbGVtZW50O1xuICBwcml2YXRlIGFyY0ZpbGw6IFNWR0NpcmNsZUVsZW1lbnQ7XG4gIHByaXZhdGUgbGVkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbHVlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1YkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWx1ZTogbnVtYmVyO1xuICBwcml2YXRlIGNhbGxiYWNrczogS25vYkNhbGxiYWNrcztcblxuICBwcml2YXRlIGRyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0VmFsID0gMDtcblxuICBjb25zdHJ1Y3Rvcihjb250YWluZXI6IEhUTUxFbGVtZW50LCBrZXk6IFBhcmFtS2V5LCBpbml0aWFsVmFsdWU6IG51bWJlciwgY2FsbGJhY2tzOiBLbm9iQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgdGhpcy52YWx1ZSA9IGNsYW1wUGFyYW0oa2V5LCBpbml0aWFsVmFsdWUpO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIGNvbnN0IHNwZWMgPSBQQVJBTV9TUEVDU1trZXldO1xuXG4gICAgdGhpcy5yb290ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy5yb290LmNsYXNzTmFtZSA9ICdrbm9iLW1vZHVsZSc7XG4gICAgdGhpcy5yb290LmRhdGFzZXQucGFyYW0gPSBrZXk7XG5cbiAgICAvLyBIZWFkZXIgcm93OiBMRUQgKyBMYWJlbCArIEtleSBoaW50XG4gICAgY29uc3QgaGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaGVhZGVyLmNsYXNzTmFtZSA9ICdrbm9iLWhlYWRlcic7XG5cbiAgICB0aGlzLmxlZEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHRoaXMubGVkRWwuY2xhc3NOYW1lID0gJ2tub2ItbGVkIGxlZC1vZmYnO1xuICAgIHRoaXMubGVkRWwudGl0bGUgPSAnUGFyYW1ldGVyIGxvY2sgc3RhdHVzJztcblxuICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHRpdGxlLmNsYXNzTmFtZSA9ICdrbm9iLWxhYmVsJztcbiAgICB0aXRsZS50ZXh0Q29udGVudCA9IHNwZWMuc2hvcnRMYWJlbDtcblxuICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgaGludC5jbGFzc05hbWUgPSAna25vYi1rZXloaW50JztcbiAgICBoaW50LnRleHRDb250ZW50ID0gc3BlYy5rZXlIaW50O1xuXG4gICAgaGVhZGVyLmFwcGVuZCh0aGlzLmxlZEVsLCB0aXRsZSwgaGludCk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBTVkcgUm90YXJ5IERpYWxcbiAgICB0aGlzLmRpYWxFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuZGlhbEVsLmNsYXNzTmFtZSA9ICdrbm9iLWRpYWwnO1xuICAgIHRoaXMuZGlhbEVsLnNldEF0dHJpYnV0ZSgncm9sZScsICdzbGlkZXInKTtcbiAgICB0aGlzLmRpYWxFbC5zZXRBdHRyaWJ1dGUoJ3RhYmluZGV4JywgJzAnKTtcbiAgICB0aGlzLmRpYWxFbC5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgJHtzcGVjLmxhYmVsfSAoJHtrZXl9KWApO1xuICAgIHRoaXMuZGlhbEVsLnNldEF0dHJpYnV0ZSgnYXJpYS12YWx1ZW1pbicsIFN0cmluZyhzcGVjLm1pbikpO1xuICAgIHRoaXMuZGlhbEVsLnNldEF0dHJpYnV0ZSgnYXJpYS12YWx1ZW1heCcsIFN0cmluZyhzcGVjLm1heCkpO1xuXG4gICAgY29uc3Qgc3ZnTlMgPSAnaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnO1xuICAgIGNvbnN0IHN2ZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnROUyhzdmdOUywgJ3N2ZycpO1xuICAgIHN2Zy5zZXRBdHRyaWJ1dGUoJ3ZpZXdCb3gnLCAnMCAwIDEwMCAxMDAnKTtcbiAgICBzdmcuY2xhc3NMaXN0LmFkZCgna25vYi1zdmcnKTtcblxuICAgIC8vIE91dGVyIHNjYWxlIHRpY2sgbWFya3MgKDExIHRpY2tzIGFjcm9zcyAyNzAgZGVnKVxuICAgIGNvbnN0IHRpY2tzR3JvdXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMoc3ZnTlMsICdnJyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTA7IGkrKykge1xuICAgICAgY29uc3QgZGVnID0gTUlOX0FOR0xFICsgKGkgLyAxMCkgKiAoTUFYX0FOR0xFIC0gTUlOX0FOR0xFKSAtIDkwO1xuICAgICAgY29uc3QgcmFkID0gKGRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgcjEgPSA0NDtcbiAgICAgIGNvbnN0IHIyID0gaSAlIDUgPT09IDAgPyA0OSA6IDQ3O1xuICAgICAgY29uc3QgbGluZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnROUyhzdmdOUywgJ2xpbmUnKTtcbiAgICAgIGxpbmUuc2V0QXR0cmlidXRlKCd4MScsICg1MCArIE1hdGguY29zKHJhZCkgKiByMSkudG9GaXhlZCgyKSk7XG4gICAgICBsaW5lLnNldEF0dHJpYnV0ZSgneTEnLCAoNTAgKyBNYXRoLnNpbihyYWQpICogcjEpLnRvRml4ZWQoMikpO1xuICAgICAgbGluZS5zZXRBdHRyaWJ1dGUoJ3gyJywgKDUwICsgTWF0aC5jb3MocmFkKSAqIHIyKS50b0ZpeGVkKDIpKTtcbiAgICAgIGxpbmUuc2V0QXR0cmlidXRlKCd5MicsICg1MCArIE1hdGguc2luKHJhZCkgKiByMikudG9GaXhlZCgyKSk7XG4gICAgICBsaW5lLnNldEF0dHJpYnV0ZSgnc3Ryb2tlJywgaSAlIDUgPT09IDAgPyAncmdiYSgxMzAsIDI0MCwgMTgwLCAwLjU1KScgOiAncmdiYSgxMzAsIDIwMCwgMTY1LCAwLjI1KScpO1xuICAgICAgbGluZS5zZXRBdHRyaWJ1dGUoJ3N0cm9rZS13aWR0aCcsIGkgJSA1ID09PSAwID8gJzEuOCcgOiAnMS4yJyk7XG4gICAgICB0aWNrc0dyb3VwLmFwcGVuZENoaWxkKGxpbmUpO1xuICAgIH1cblxuICAgIC8vIFRyYWNrIGFyY1xuICAgIGNvbnN0IGFyY0JnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudE5TKHN2Z05TLCAnY2lyY2xlJyk7XG4gICAgYXJjQmcuc2V0QXR0cmlidXRlKCdjeCcsICc1MCcpO1xuICAgIGFyY0JnLnNldEF0dHJpYnV0ZSgnY3knLCAnNTAnKTtcbiAgICBhcmNCZy5zZXRBdHRyaWJ1dGUoJ3InLCBTdHJpbmcoQVJDX1JBRElVUykpO1xuICAgIGFyY0JnLnNldEF0dHJpYnV0ZSgnZmlsbCcsICdub25lJyk7XG4gICAgYXJjQmcuc2V0QXR0cmlidXRlKCdzdHJva2UnLCAncmdiYSg0MCwgODIsIDYyLCAwLjU1KScpO1xuICAgIGFyY0JnLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLXdpZHRoJywgJzQuNScpO1xuICAgIGFyY0JnLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLWxpbmVjYXAnLCAncm91bmQnKTtcbiAgICBhcmNCZy5zZXRBdHRyaWJ1dGUoJ3N0cm9rZS1kYXNoYXJyYXknLCBgJHtBUkNfU1BBTi50b0ZpeGVkKDIpfSAke0FSQ19DSVJDVU1GRVJFTkNFLnRvRml4ZWQoMil9YCk7XG4gICAgYXJjQmcuc2V0QXR0cmlidXRlKCd0cmFuc2Zvcm0nLCAncm90YXRlKDEzNSA1MCA1MCknKTtcblxuICAgIC8vIEFjdGl2ZSBwaG9zcGhvciBhcmNcbiAgICB0aGlzLmFyY0ZpbGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMoc3ZnTlMsICdjaXJjbGUnKTtcbiAgICB0aGlzLmFyY0ZpbGwuc2V0QXR0cmlidXRlKCdjeCcsICc1MCcpO1xuICAgIHRoaXMuYXJjRmlsbC5zZXRBdHRyaWJ1dGUoJ2N5JywgJzUwJyk7XG4gICAgdGhpcy5hcmNGaWxsLnNldEF0dHJpYnV0ZSgncicsIFN0cmluZyhBUkNfUkFESVVTKSk7XG4gICAgdGhpcy5hcmNGaWxsLnNldEF0dHJpYnV0ZSgnZmlsbCcsICdub25lJyk7XG4gICAgdGhpcy5hcmNGaWxsLnNldEF0dHJpYnV0ZSgnc3Ryb2tlJywgJyMzZGZmODUnKTtcbiAgICB0aGlzLmFyY0ZpbGwuc2V0QXR0cmlidXRlKCdzdHJva2Utd2lkdGgnLCAnNC41Jyk7XG4gICAgdGhpcy5hcmNGaWxsLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLWxpbmVjYXAnLCAncm91bmQnKTtcbiAgICB0aGlzLmFyY0ZpbGwuc2V0QXR0cmlidXRlKCd0cmFuc2Zvcm0nLCAncm90YXRlKDEzNSA1MCA1MCknKTtcblxuICAgIC8vIEtudXJsZWQgbWV0YWxsaWMgY2FwXG4gICAgY29uc3QgY2FwT3V0ZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMoc3ZnTlMsICdjaXJjbGUnKTtcbiAgICBjYXBPdXRlci5zZXRBdHRyaWJ1dGUoJ2N4JywgJzUwJyk7XG4gICAgY2FwT3V0ZXIuc2V0QXR0cmlidXRlKCdjeScsICc1MCcpO1xuICAgIGNhcE91dGVyLnNldEF0dHJpYnV0ZSgncicsICcyOScpO1xuICAgIGNhcE91dGVyLnNldEF0dHJpYnV0ZSgnZmlsbCcsICd1cmwoI2tub2JNZXRhbEdyYWQpJyk7XG4gICAgY2FwT3V0ZXIuc2V0QXR0cmlidXRlKCdzdHJva2UnLCAnIzExMTkxNycpO1xuICAgIGNhcE91dGVyLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLXdpZHRoJywgJzInKTtcblxuICAgIGNvbnN0IGNhcElubmVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudE5TKHN2Z05TLCAnY2lyY2xlJyk7XG4gICAgY2FwSW5uZXIuc2V0QXR0cmlidXRlKCdjeCcsICc1MCcpO1xuICAgIGNhcElubmVyLnNldEF0dHJpYnV0ZSgnY3knLCAnNTAnKTtcbiAgICBjYXBJbm5lci5zZXRBdHRyaWJ1dGUoJ3InLCAnMjMnKTtcbiAgICBjYXBJbm5lci5zZXRBdHRyaWJ1dGUoJ2ZpbGwnLCAnIzE2MjAxZCcpO1xuICAgIGNhcElubmVyLnNldEF0dHJpYnV0ZSgnc3Ryb2tlJywgJ3JnYmEoMTIwLCAyMjAsIDE2NSwgMC4yMiknKTtcbiAgICBjYXBJbm5lci5zZXRBdHRyaWJ1dGUoJ3N0cm9rZS13aWR0aCcsICcxLjInKTtcblxuICAgIC8vIFJvdGF0aW5nIHBvaW50ZXIgbm90Y2hcbiAgICB0aGlzLnBvaW50ZXJHcm91cCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnROUyhzdmdOUywgJ2cnKTtcbiAgICBjb25zdCBub3RjaCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnROUyhzdmdOUywgJ2xpbmUnKTtcbiAgICBub3RjaC5zZXRBdHRyaWJ1dGUoJ3gxJywgJzUwJyk7XG4gICAgbm90Y2guc2V0QXR0cmlidXRlKCd5MScsICc0NScpO1xuICAgIG5vdGNoLnNldEF0dHJpYnV0ZSgneDInLCAnNTAnKTtcbiAgICBub3RjaC5zZXRBdHRyaWJ1dGUoJ3kyJywgJzI2Jyk7XG4gICAgbm90Y2guc2V0QXR0cmlidXRlKCdzdHJva2UnLCAnIzgyZmZhZScpO1xuICAgIG5vdGNoLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLXdpZHRoJywgJzMuNScpO1xuICAgIG5vdGNoLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLWxpbmVjYXAnLCAncm91bmQnKTtcbiAgICB0aGlzLnBvaW50ZXJHcm91cC5hcHBlbmRDaGlsZChub3RjaCk7XG5cbiAgICBjb25zdCBkZWZzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudE5TKHN2Z05TLCAnZGVmcycpO1xuICAgIGNvbnN0IGdyYWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMoc3ZnTlMsICdyYWRpYWxHcmFkaWVudCcpO1xuICAgIGdyYWQuc2V0QXR0cmlidXRlKCdpZCcsICdrbm9iTWV0YWxHcmFkJyk7XG4gICAgZ3JhZC5zZXRBdHRyaWJ1dGUoJ2N4JywgJzM1JScpO1xuICAgIGdyYWQuc2V0QXR0cmlidXRlKCdjeScsICczMCUnKTtcbiAgICBjb25zdCBzdG9wMSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnROUyhzdmdOUywgJ3N0b3AnKTtcbiAgICBzdG9wMS5zZXRBdHRyaWJ1dGUoJ29mZnNldCcsICcwJScpO1xuICAgIHN0b3AxLnNldEF0dHJpYnV0ZSgnc3RvcC1jb2xvcicsICcjM2U0ZDQ4Jyk7XG4gICAgY29uc3Qgc3RvcDIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMoc3ZnTlMsICdzdG9wJyk7XG4gICAgc3RvcDIuc2V0QXR0cmlidXRlKCdvZmZzZXQnLCAnMTAwJScpO1xuICAgIHN0b3AyLnNldEF0dHJpYnV0ZSgnc3RvcC1jb2xvcicsICcjMTgyMTFlJyk7XG4gICAgZ3JhZC5hcHBlbmQoc3RvcDEsIHN0b3AyKTtcbiAgICBkZWZzLmFwcGVuZENoaWxkKGdyYWQpO1xuXG4gICAgc3ZnLmFwcGVuZChkZWZzLCB0aWNrc0dyb3VwLCBhcmNCZywgdGhpcy5hcmNGaWxsLCBjYXBPdXRlciwgY2FwSW5uZXIsIHRoaXMucG9pbnRlckdyb3VwKTtcbiAgICB0aGlzLmRpYWxFbC5hcHBlbmRDaGlsZChzdmcpO1xuXG4gICAgLy8gVmFsdWUgKyBGaW5lIFN0ZXBwZXIgUm93XG4gICAgY29uc3QgZm9vdGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZm9vdGVyLmNsYXNzTmFtZSA9ICdrbm9iLWZvb3Rlcic7XG5cbiAgICBjb25zdCBidG5EZWMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5EZWMudHlwZSA9ICdidXR0b24nO1xuICAgIGJ0bkRlYy5jbGFzc05hbWUgPSAna25vYi1zdGVwLWJ0bic7XG4gICAgYnRuRGVjLnRleHRDb250ZW50ID0gJ1x1MjIxMic7XG4gICAgYnRuRGVjLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGBEZWNyZWFzZSAke3NwZWMubGFiZWx9YCk7XG4gICAgYnRuRGVjLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkZvY3VzKHRoaXMua2V5KTtcbiAgICAgIHRoaXMubnVkZ2UoLXNwZWMuc3RlcCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCByZWFkb3V0Qm94ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcmVhZG91dEJveC5jbGFzc05hbWUgPSAna25vYi1yZWFkb3V0JztcblxuICAgIHRoaXMudmFsdWVFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudmFsdWVFbC5jbGFzc05hbWUgPSAna25vYi12YWwnO1xuXG4gICAgdGhpcy5zdWJFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuc3ViRWwuY2xhc3NOYW1lID0gJ2tub2Itc3ViJztcblxuICAgIHJlYWRvdXRCb3guYXBwZW5kKHRoaXMudmFsdWVFbCwgdGhpcy5zdWJFbCk7XG5cbiAgICBjb25zdCBidG5JbmMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5JbmMudHlwZSA9ICdidXR0b24nO1xuICAgIGJ0bkluYy5jbGFzc05hbWUgPSAna25vYi1zdGVwLWJ0bic7XG4gICAgYnRuSW5jLnRleHRDb250ZW50ID0gJysnO1xuICAgIGJ0bkluYy5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgSW5jcmVhc2UgJHtzcGVjLmxhYmVsfWApO1xuICAgIGJ0bkluYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Gb2N1cyh0aGlzLmtleSk7XG4gICAgICB0aGlzLm51ZGdlKHNwZWMuc3RlcCk7XG4gICAgfSk7XG5cbiAgICBmb290ZXIuYXBwZW5kKGJ0bkRlYywgcmVhZG91dEJveCwgYnRuSW5jKTtcbiAgICB0aGlzLnJvb3QuYXBwZW5kKGhlYWRlciwgdGhpcy5kaWFsRWwsIGZvb3Rlcik7XG4gICAgY29udGFpbmVyLmFwcGVuZENoaWxkKHRoaXMucm9vdCk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlclZpc3VhbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNwZWMgPSBQQVJBTV9TUEVDU1t0aGlzLmtleV07XG5cbiAgICB0aGlzLmRpYWxFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRZID0gZS5jbGllbnRZO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgdGhpcy5kcmFnU3RhcnRWYWwgPSB0aGlzLnZhbHVlO1xuICAgICAgdGhpcy5kaWFsRWwuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgdGhpcy5yb290LmNsYXNzTGlzdC5hZGQoJ2lzLWFjdGl2ZScpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Gb2N1cyh0aGlzLmtleSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRpYWxFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgY29uc3QgZHkgPSB0aGlzLmRyYWdTdGFydFkgLSBlLmNsaWVudFk7XG4gICAgICBjb25zdCBkeCA9IChlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFgpICogMC4zNTtcbiAgICAgIGNvbnN0IGRlbHRhUHggPSBkeSArIGR4O1xuICAgICAgY29uc3QgcmFuZ2UgPSBzcGVjLm1heCAtIHNwZWMubWluO1xuICAgICAgY29uc3Qgc2Vuc2l0aXZpdHkgPSBlLnNoaWZ0S2V5ID8gMzQwIDogMTUwO1xuICAgICAgY29uc3QgcmF3ID0gdGhpcy5kcmFnU3RhcnRWYWwgKyAoZGVsdGFQeCAvIHNlbnNpdGl2aXR5KSAqIHJhbmdlO1xuICAgICAgY29uc3Qgc25hcCA9IGUuc2hpZnRLZXkgPyBzcGVjLmZpbmVTdGVwIDogc3BlYy5zdGVwO1xuICAgICAgY29uc3Qgc25hcHBlZCA9IE1hdGgucm91bmQocmF3IC8gc25hcCkgKiBzbmFwO1xuICAgICAgY29uc3QgbmV4dCA9IGNsYW1wUGFyYW0odGhpcy5rZXksIHNuYXBwZWQpO1xuICAgICAgaWYgKE1hdGguYWJzKG5leHQgLSB0aGlzLnZhbHVlKSA+PSAwLjAwMSkge1xuICAgICAgICB0aGlzLnZhbHVlID0gbmV4dDtcbiAgICAgICAgdGhpcy5yZW5kZXJWaXN1YWwoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DaGFuZ2UodGhpcy5rZXksIHRoaXMudmFsdWUsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5yb290LmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWFjdGl2ZScpO1xuICAgIH07XG4gICAgdGhpcy5kaWFsRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5kaWFsRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuXG4gICAgLy8gTW91c2Ugd2hlZWwgZmluZS10dW5pbmdcbiAgICB0aGlzLnJvb3QuYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAgICd3aGVlbCcsXG4gICAgICAoZTogV2hlZWxFdmVudCkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRm9jdXModGhpcy5rZXkpO1xuICAgICAgICBjb25zdCBkaXIgPSBlLmRlbHRhWSA8IDAgPyAxIDogLTE7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBlLnNoaWZ0S2V5ID8gc3BlYy5maW5lU3RlcCA6IHNwZWMuc3RlcDtcbiAgICAgICAgdGhpcy5udWRnZShkaXIgKiBzdGVwKTtcbiAgICAgIH0sXG4gICAgICB7IHBhc3NpdmU6IGZhbHNlIH1cbiAgICApO1xuICB9XG5cbiAgbnVkZ2UoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSBjbGFtcFBhcmFtKHRoaXMua2V5LCB0aGlzLnZhbHVlICsgZGVsdGEpO1xuICAgIGlmIChNYXRoLmFicyhuZXh0IC0gdGhpcy52YWx1ZSkgPj0gMC4wMDEpIHtcbiAgICAgIHRoaXMudmFsdWUgPSBuZXh0O1xuICAgICAgdGhpcy5yZW5kZXJWaXN1YWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2hhbmdlKHRoaXMua2V5LCB0aGlzLnZhbHVlLCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBzZXRWYWx1ZSh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSBjbGFtcFBhcmFtKHRoaXMua2V5LCB2YWwpO1xuICAgIHRoaXMudmFsdWUgPSBuZXh0O1xuICAgIHRoaXMucmVuZGVyVmlzdWFsKCk7XG4gIH1cblxuICBzZXRTZWxlY3RlZChzZWxlY3RlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1zZWxlY3RlZCcsIHNlbGVjdGVkKTtcbiAgfVxuXG4gIHNldExvY2tTdGF0dXMoc3RhdHVzOiAnbG9ja2VkJyB8ICdjbG9zZScgfCAnb2ZmJyk6IHZvaWQge1xuICAgIHRoaXMubGVkRWwuY2xhc3NOYW1lID0gYGtub2ItbGVkIGxlZC0ke3N0YXR1c31gO1xuICAgIGlmIChzdGF0dXMgPT09ICdsb2NrZWQnKSB7XG4gICAgICB0aGlzLmFyY0ZpbGwuc2V0QXR0cmlidXRlKCdzdHJva2UnLCAnIzY0ZmZkYScpO1xuICAgIH0gZWxzZSBpZiAoc3RhdHVzID09PSAnY2xvc2UnKSB7XG4gICAgICB0aGlzLmFyY0ZpbGwuc2V0QXR0cmlidXRlKCdzdHJva2UnLCAnI2ZmY2E1NycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFyY0ZpbGwuc2V0QXR0cmlidXRlKCdzdHJva2UnLCAnIzNkZmY4NScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVmlzdWFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNwZWMgPSBQQVJBTV9TUEVDU1t0aGlzLmtleV07XG4gICAgY29uc3Qgbm9ybSA9ICh0aGlzLnZhbHVlIC0gc3BlYy5taW4pIC8gKHNwZWMubWF4IC0gc3BlYy5taW4pO1xuICAgIGNvbnN0IGFuZ2xlID0gTUlOX0FOR0xFICsgbm9ybSAqIChNQVhfQU5HTEUgLSBNSU5fQU5HTEUpO1xuICAgIHRoaXMucG9pbnRlckdyb3VwLnNldEF0dHJpYnV0ZSgndHJhbnNmb3JtJywgYHJvdGF0ZSgke2FuZ2xlLnRvRml4ZWQoMSl9IDUwIDUwKWApO1xuXG4gICAgY29uc3QgZmlsbGVkTGVuID0gTWF0aC5tYXgoMC41LCBub3JtICogQVJDX1NQQU4pO1xuICAgIHRoaXMuYXJjRmlsbC5zZXRBdHRyaWJ1dGUoJ3N0cm9rZS1kYXNoYXJyYXknLCBgJHtmaWxsZWRMZW4udG9GaXhlZCgyKX0gJHtBUkNfQ0lSQ1VNRkVSRU5DRS50b0ZpeGVkKDIpfWApO1xuXG4gICAgdGhpcy5kaWFsRWwuc2V0QXR0cmlidXRlKCdhcmlhLXZhbHVlbm93JywgdGhpcy52YWx1ZS50b0ZpeGVkKDIpKTtcbiAgICB0aGlzLnZhbHVlRWwudGV4dENvbnRlbnQgPSB0aGlzLnZhbHVlID49IDAgJiYgKHRoaXMua2V5ID09PSAnQycgfHwgdGhpcy5rZXkgPT09ICdEJylcbiAgICAgID8gYCske3RoaXMudmFsdWUudG9GaXhlZCgyKX1gXG4gICAgICA6IHRoaXMudmFsdWUudG9GaXhlZCgyKTtcblxuICAgIGlmICh0aGlzLmtleSA9PT0gJ0InKSB7XG4gICAgICBjb25zdCBwZXJpb2QgPSBjb21wdXRlUGVyaW9kKHRoaXMudmFsdWUpO1xuICAgICAgY29uc3QgcGlNdWx0aXBsZSA9IHBlcmlvZCAvIE1hdGguUEk7XG4gICAgICB0aGlzLnN1YkVsLnRleHRDb250ZW50ID0gYFQ9JHtwZXJpb2QudG9GaXhlZCgyKX0gKCR7cGlNdWx0aXBsZS50b0ZpeGVkKDIpfVx1MDNDMClgO1xuICAgIH0gZWxzZSBpZiAodGhpcy5rZXkgPT09ICdDJykge1xuICAgICAgY29uc3QgcGlGcmFjID0gdGhpcy52YWx1ZSAvIE1hdGguUEk7XG4gICAgICB0aGlzLnN1YkVsLnRleHRDb250ZW50ID0gYCR7cGlGcmFjID49IDAgPyAnKycgOiAnJ30ke3BpRnJhYy50b0ZpeGVkKDIpfVx1MDNDMCByYWRgO1xuICAgIH0gZWxzZSBpZiAodGhpcy5rZXkgPT09ICdBJykge1xuICAgICAgdGhpcy5zdWJFbC50ZXh0Q29udGVudCA9IGBQZWFrIFx1MDBCMSR7dGhpcy52YWx1ZS50b0ZpeGVkKDIpfW1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1YkVsLnRleHRDb250ZW50ID0gYE9mZnNldCAke3RoaXMudmFsdWUgPj0gMCA/ICcrJyA6ICcnfSR7dGhpcy52YWx1ZS50b0ZpeGVkKDIpfW1gO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGNvbXB1dGVQZXJpb2QsIGV2YWxXYXZlLCBUV09fUEksIFhfTUFYLCBYX01JTiwgWV9NQVgsIFlfTUlOIH0gZnJvbSAnLi9zdGFnZXMnO1xuaW1wb3J0IHR5cGUgeyBQYXJhbUtleSwgU3Rvcm1TdGF0ZSwgV2F2ZVBhcmFtcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNjb3BlUmVuZGVyU3RhdGUge1xuICB0aW1lOiBudW1iZXI7XG4gIHBsYXllcjogV2F2ZVBhcmFtcztcbiAgdGFyZ2V0OiBXYXZlUGFyYW1zO1xuICBtYXRjaDogbnVtYmVyO1xuICBsb2NrUHJvZ3Jlc3M6IG51bWJlcjtcbiAgaXNMb2NrZWQ6IGJvb2xlYW47XG4gIGFjdGl2ZVBhcmFtOiBQYXJhbUtleSB8IG51bGw7XG4gIGFjdGl2ZVBhcmFtVGltZXI6IG51bWJlcjtcbiAgc3Rvcm06IFN0b3JtU3RhdGU7XG4gIHN0YWdlTGFiZWw6IHN0cmluZztcbiAgc3RhZ2VDYXRlZ29yeTogJ1RJREUnIHwgJ0hBUk1PTklDJyB8ICdTVE9STSc7XG4gIGlzVGl0bGVEZW1vOiBib29sZWFuO1xufVxuXG5jb25zdCBYX0xBQkVMUyA9IFsnMCcsICdcdTAzQzAvMicsICdcdTAzQzAnLCAnM1x1MDNDMC8yJywgJzJcdTAzQzAnLCAnNVx1MDNDMC8yJywgJzNcdTAzQzAnLCAnN1x1MDNDMC8yJywgJzRcdTAzQzAnXTtcblxuZXhwb3J0IGNsYXNzIE9zY2lsbG9zY29wZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gNjQwO1xuICBwcml2YXRlIGhlaWdodCA9IDM2MDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCBmb3Igb3NjaWxsb3Njb3BlJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyNDAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxNDAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQpKTtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcblxuICAgIGlmICh3ICE9PSB0aGlzLndpZHRoIHx8IGggIT09IHRoaXMuaGVpZ2h0IHx8IGRwciAhPT0gdGhpcy5kcHIpIHtcbiAgICAgIHRoaXMud2lkdGggPSB3O1xuICAgICAgdGhpcy5oZWlnaHQgPSBoO1xuICAgICAgdGhpcy5kcHIgPSBkcHI7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodyAqIGRwcik7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGggKiBkcHIpO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcihzOiBTY29wZVJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIFN1YnRsZSBDUlQgbWljcm8tc2hha2UgZHVyaW5nIGFjdGl2ZSBzdG9ybSBzdXJnZVxuICAgIGlmIChzLnN0b3JtLmludGVuc2l0eSA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IHNoYWtlID0gcy5zdG9ybS5pbnRlbnNpdHkgKiAyLjU7XG4gICAgICBjb25zdCBzeCA9IE1hdGguc2luKHMudGltZSAqIDQxKSAqIHNoYWtlO1xuICAgICAgY29uc3Qgc3kgPSBNYXRoLmNvcyhzLnRpbWUgKiAzNykgKiBzaGFrZSAqIDAuNztcbiAgICAgIGN0eC50cmFuc2xhdGUoc3gsIHN5KTtcbiAgICB9XG5cbiAgICAvLyBQYWRkaW5nIGZvciBheGlzIGxhYmVscyBpbnNpZGUgdGhlIENSVFxuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgMjIwIHx8IHcgPCA0NjA7XG4gICAgY29uc3QgcGFkTCA9IGNvbXBhY3QgPyAzMCA6IDQwO1xuICAgIGNvbnN0IHBhZFIgPSBjb21wYWN0ID8gMTQgOiAyMDtcbiAgICBjb25zdCBwYWRUID0gY29tcGFjdCA/IDE0IDogMjA7XG4gICAgY29uc3QgcGFkQiA9IGNvbXBhY3QgPyAyMiA6IDI4O1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoODAsIHcgLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg2MCwgaCAtIHBhZFQgLSBwYWRCKTtcblxuICAgIGNvbnN0IHRvWCA9ICh4OiBudW1iZXIpID0+IHBhZEwgKyAoKHggLSBYX01JTikgLyAoWF9NQVggLSBYX01JTikpICogcGxvdFc7XG4gICAgY29uc3QgdG9ZID0gKHk6IG51bWJlcikgPT4gcGFkVCArICgoWV9NQVggLSB5KSAvIChZX01BWCAtIFlfTUlOKSkgKiBwbG90SDtcblxuICAgIC8vIDEuIERlZXAgQ1JUIHBob3NwaG9yIGJhY2tkcm9wXG4gICAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdyAqIDAuNSxcbiAgICAgIGggKiAwLjQ4LFxuICAgICAgTWF0aC5taW4odywgaCkgKiAwLjA4LFxuICAgICAgdyAqIDAuNSxcbiAgICAgIGggKiAwLjUsXG4gICAgICBNYXRoLm1heCh3LCBoKSAqIDAuNzVcbiAgICApO1xuICAgIGlmIChzLnN0b3JtLnBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBhMTkxNCcpO1xuICAgICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLjcsICcjMDYwZjBjJyk7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDIwNjA1Jyk7XG4gICAgfSBlbHNlIGlmIChzLmlzTG9ja2VkKSB7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMDkyNDE4Jyk7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICcjMDQxNDBkJyk7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDIwODA2Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwNjFhMTInKTtcbiAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC43LCAnIzAzMTAwYicpO1xuICAgICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzAxMDcwNScpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIDIuIE9zY2lsbG9zY29wZSBHcmF0aWN1bGUgR3JpZCAmIFRpY2tzXG4gICAgdGhpcy5kcmF3R3JhdGljdWxlKGN0eCwgcGFkTCwgcGFkVCwgcGxvdFcsIHBsb3RILCB0b1gsIHRvWSwgY29tcGFjdCk7XG5cbiAgICAvLyAzLiBBY3RpdmUgUGFyYW1ldGVyIFZpc3VhbCBNYXRoIEd1aWRlcyAoTWlkbGluZSBELCBBbXBsaXR1ZGUgQSwgUGVyaW9kIFQsIFBoYXNlIEMpXG4gICAgaWYgKCFzLmlzVGl0bGVEZW1vICYmIHMuYWN0aXZlUGFyYW0gJiYgcy5hY3RpdmVQYXJhbVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5kcmF3TWF0aEd1aWRlKGN0eCwgcy5hY3RpdmVQYXJhbSwgcy5wbGF5ZXIsIE1hdGgubWluKDEsIHMuYWN0aXZlUGFyYW1UaW1lciksIHBhZEwsIHBhZFQsIHBsb3RXLCBwbG90SCwgdG9YLCB0b1kpO1xuICAgIH1cblxuICAgIC8vIDQuIFdhdmUgSW50ZXJmZXJlbmNlICYgRGVzdHJ1Y3RpdmUgTWlzbWF0Y2ggU2hpbW1lclxuICAgIGNvbnN0IG1pc21hdGNoID0gTWF0aC5tYXgoMCwgMSAtIHMubWF0Y2gpO1xuICAgIGlmICghcy5pc1RpdGxlRGVtbyAmJiBtaXNtYXRjaCA+IDAuMDI1KSB7XG4gICAgICB0aGlzLmRyYXdJbnRlcmZlcmVuY2VTaGltbWVyKGN0eCwgcy5wbGF5ZXIsIHMudGFyZ2V0LCBtaXNtYXRjaCwgcy50aW1lLCBzLnN0b3JtLmludGVuc2l0eSwgdG9YLCB0b1kpO1xuICAgIH1cblxuICAgIC8vIDUuIFRhcmdldCBSZWZlcmVuY2UgV2F2ZSAoRGFzaGVkIEFtYmVyL0N5YW4gR2hvc3QgVHJhY2UpXG4gICAgdGhpcy5kcmF3VGFyZ2V0V2F2ZShjdHgsIHMudGFyZ2V0LCBzLnRpbWUsIHMuc3Rvcm0sIHMuaXNMb2NrZWQsIHRvWCwgdG9ZKTtcblxuICAgIC8vIDYuIFBsYXllciBMaXZlIFdhdmUgKEdsb3dpbmcgUGhvc3Bob3ItR3JlZW4gQmVhbSlcbiAgICB0aGlzLmRyYXdQbGF5ZXJXYXZlKGN0eCwgcy5wbGF5ZXIsIHMubWF0Y2gsIHMubG9ja1Byb2dyZXNzLCBzLmlzTG9ja2VkLCBzLnRpbWUsIHRvWCwgdG9ZKTtcblxuICAgIC8vIDcuIFBoYXNlIExvY2sgUHJvZ3Jlc3MgUmluZyAvIFJlc29uYW5jZSBQdWxzZSBvbiBDUlRcbiAgICBpZiAoIXMuaXNUaXRsZURlbW8gJiYgKHMubG9ja1Byb2dyZXNzID4gMC4wNCB8fCBzLmlzTG9ja2VkKSkge1xuICAgICAgdGhpcy5kcmF3TG9ja0luZGljYXRvcihjdHgsIHcsIGgsIHMubG9ja1Byb2dyZXNzLCBzLmlzTG9ja2VkLCBzLnRpbWUsIGNvbXBhY3QpO1xuICAgIH1cblxuICAgIC8vIDguIFN0b3JtIFN1cmdlIENSVCBPdmVybGF5IEJhbm5lciAoZGllZ2V0aWMgd2FybmluZylcbiAgICBpZiAoIXMuaXNUaXRsZURlbW8gJiYgKHMuc3Rvcm0ucGhhc2UgPT09ICd3YXJuaW5nJyB8fCBzLnN0b3JtLnBoYXNlID09PSAnYWN0aXZlJykpIHtcbiAgICAgIHRoaXMuZHJhd1N0b3JtQmFubmVyKGN0eCwgdywgcGFkVCwgcy5zdG9ybSwgcy50aW1lLCBjb21wYWN0KTtcbiAgICB9XG5cbiAgICAvLyA5LiBSZXRybyBDUlQgU2NhbmxpbmVzICsgR2xhc3MgUmVmbGVjdGlvbiArIFZpZ25ldHRlXG4gICAgdGhpcy5kcmF3Q3J0RmluaXNoKGN0eCwgdywgaCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JhdGljdWxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHBhZEw6IG51bWJlcixcbiAgICBwYWRUOiBudW1iZXIsXG4gICAgcGxvdFc6IG51bWJlcixcbiAgICBwbG90SDogbnVtYmVyLFxuICAgIHRvWDogKHg6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHRvWTogKHk6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgLy8gTWlub3IgZ3JpZCBsaW5lc1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU0LCAxOTgsIDEyMCwgMC4xMCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAvLyBWZXJ0aWNhbCBldmVyeSBwaS80XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTY7IGkrKykge1xuICAgICAgY29uc3QgeCA9IHRvWCgoaSAvIDE2KSAqIFhfTUFYKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcGFkVCk7XG4gICAgICBjdHgubGluZVRvKHgsIHBhZFQgKyBwbG90SCk7XG4gICAgfVxuICAgIC8vIEhvcml6b250YWwgZXZlcnkgMC41XG4gICAgZm9yIChsZXQgeVZhbCA9IC00OyB5VmFsIDw9IDQ7IHlWYWwgKz0gMC41KSB7XG4gICAgICBjb25zdCB5ID0gdG9ZKHlWYWwpO1xuICAgICAgY3R4Lm1vdmVUbyhwYWRMLCB5KTtcbiAgICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWFqb3IgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcyLCAyMzIsIDE0NiwgMC4yMCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSA4OyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSB0b1goKGkgLyA4KSAqIFhfTUFYKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcGFkVCk7XG4gICAgICBjdHgubGluZVRvKHgsIHBhZFQgKyBwbG90SCk7XG4gICAgfVxuICAgIGZvciAobGV0IHlWYWwgPSAtNDsgeVZhbCA8PSA0OyB5VmFsICs9IDEpIHtcbiAgICAgIGNvbnN0IHkgPSB0b1koeVZhbCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgWC1heGlzICh5ID0gMCkgd2l0aCBvc2NpbGxvc2NvcGUgY2FsaWJyYXRpb24gdGlja3NcbiAgICBjb25zdCB5WmVybyA9IHRvWSgwKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5NSwgMjU1LCAxNjUsIDAuNDIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCB5WmVybyk7XG4gICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIHlaZXJvKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAzMjsgaSsrKSB7XG4gICAgICBjb25zdCB0eCA9IHRvWCgoaSAvIDMyKSAqIFhfTUFYKTtcbiAgICAgIGNvbnN0IHRpY2tIID0gaSAlIDQgPT09IDAgPyA1IDogMi41O1xuICAgICAgY3R4Lm1vdmVUbyh0eCwgeVplcm8gLSB0aWNrSCk7XG4gICAgICBjdHgubGluZVRvKHR4LCB5WmVybyArIHRpY2tIKTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQXhpcyBsYWJlbHNcbiAgICBjdHguZm9udCA9IGNvbXBhY3QgPyAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyA6ICcxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMzAsIDIzNSwgMTc1LCAwLjYyKSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSA4OyBpKyspIHtcbiAgICAgIGlmIChjb21wYWN0ICYmIGkgJSAyID09PSAxKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHggPSB0b1goKGkgLyA4KSAqIFhfTUFYKTtcbiAgICAgIGN0eC5maWxsVGV4dChYX0xBQkVMU1tpXSwgeCwgcGFkVCArIHBsb3RIICsgNSk7XG4gICAgfVxuXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAobGV0IHlWYWwgPSAtNDsgeVZhbCA8PSA0OyB5VmFsICs9IGNvbXBhY3QgPyAyIDogMSkge1xuICAgICAgY29uc3QgeSA9IHRvWSh5VmFsKTtcbiAgICAgIGN0eC5maWxsVGV4dCh5VmFsID4gMCA/IGArJHt5VmFsfWAgOiBgJHt5VmFsfWAsIHBhZEwgLSA3LCB5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdNYXRoR3VpZGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcGFyYW06IFBhcmFtS2V5LFxuICAgIHA6IFdhdmVQYXJhbXMsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBwYWRMOiBudW1iZXIsXG4gICAgX3BhZFQ6IG51bWJlcixcbiAgICBwbG90VzogbnVtYmVyLFxuICAgIF9wbG90SDogbnVtYmVyLFxuICAgIHRvWDogKHg6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHRvWTogKHk6IG51bWJlcikgPT4gbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC43MiAqIGFscGhhO1xuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG5cbiAgICBpZiAocGFyYW0gPT09ICdEJykge1xuICAgICAgY29uc3QgeUQgPSB0b1kocC5EKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmJmZmI4JztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkTCwgeUQpO1xuICAgICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIHlEKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNhOGZmZDInO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFRleHQoYE1JRExJTkUgRCA9ICR7cC5ELnRvRml4ZWQoMil9YCwgcGFkTCArIHBsb3RXIC0gOCwgeUQgLSA4KTtcbiAgICB9IGVsc2UgaWYgKHBhcmFtID09PSAnQScpIHtcbiAgICAgIGNvbnN0IHBlcmlvZCA9IGNvbXB1dGVQZXJpb2QocC5CKTtcbiAgICAgIGxldCBwZWFrWCA9IHAuQyArIHBlcmlvZCAqIDAuMjU7XG4gICAgICB3aGlsZSAocGVha1ggPCBYX01JTiArIDAuNCkgcGVha1ggKz0gcGVyaW9kO1xuICAgICAgd2hpbGUgKHBlYWtYID4gWF9NQVggLSAwLjQpIHBlYWtYIC09IHBlcmlvZDtcbiAgICAgIGNvbnN0IHB4ID0gdG9YKHBlYWtYKTtcbiAgICAgIGNvbnN0IHlNaWQgPSB0b1kocC5EKTtcbiAgICAgIGNvbnN0IHlQZWFrID0gdG9ZKHAuRCArIHAuQSk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjN2RmZmIzJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhweCwgeU1pZCk7XG4gICAgICBjdHgubGluZVRvKHB4LCB5UGVhayk7XG4gICAgICBjdHgubW92ZVRvKHB4IC0gNiwgeVBlYWspO1xuICAgICAgY3R4LmxpbmVUbyhweCArIDYsIHlQZWFrKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHggLSA2LCB5TWlkKTtcbiAgICAgIGN0eC5saW5lVG8ocHggKyA2LCB5TWlkKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzJmZmRjJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFRleHQoYEEgPSAke3AuQS50b0ZpeGVkKDIpfWAsIHB4ICsgOSwgKHlNaWQgKyB5UGVhaykgKiAwLjUpO1xuICAgIH0gZWxzZSBpZiAocGFyYW0gPT09ICdCJykge1xuICAgICAgY29uc3QgcGVyaW9kID0gY29tcHV0ZVBlcmlvZChwLkIpO1xuICAgICAgbGV0IHN0YXJ0WCA9IHAuQztcbiAgICAgIHdoaWxlIChzdGFydFggPCBYX01JTikgc3RhcnRYICs9IHBlcmlvZDtcbiAgICAgIHdoaWxlIChzdGFydFggLSBwZXJpb2QgPj0gWF9NSU4pIHN0YXJ0WCAtPSBwZXJpb2Q7XG4gICAgICBjb25zdCBlbmRYID0gTWF0aC5taW4oWF9NQVgsIHN0YXJ0WCArIHBlcmlvZCk7XG4gICAgICBjb25zdCB4MSA9IHRvWChzdGFydFgpO1xuICAgICAgY29uc3QgeDIgPSB0b1goZW5kWCk7XG4gICAgICBjb25zdCB5QmFyID0gdG9ZKE1hdGgubWluKDMuOCwgcC5EICsgcC5BICsgMC40NSkpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZjZjBmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS43NTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeDEsIHlCYXIpO1xuICAgICAgY3R4LmxpbmVUbyh4MiwgeUJhcik7XG4gICAgICBjdHgubW92ZVRvKHgxLCB5QmFyIC0gNSk7XG4gICAgICBjdHgubGluZVRvKHgxLCB5QmFyICsgNSk7XG4gICAgICBjdHgubW92ZVRvKHgyLCB5QmFyIC0gNSk7XG4gICAgICBjdHgubGluZVRvKHgyLCB5QmFyICsgNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2E4ZjZmZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYFQgPSAyXHUwM0MwL0IgPSAke3BlcmlvZC50b0ZpeGVkKDIpfWAsICh4MSArIHgyKSAqIDAuNSwgeUJhciAtIDkpO1xuICAgIH0gZWxzZSBpZiAocGFyYW0gPT09ICdDJykge1xuICAgICAgY29uc3QgcGVyaW9kID0gY29tcHV0ZVBlcmlvZChwLkIpO1xuICAgICAgbGV0IG9yaWdpblggPSBwLkM7XG4gICAgICB3aGlsZSAob3JpZ2luWCA8IFhfTUlOKSBvcmlnaW5YICs9IHBlcmlvZDtcbiAgICAgIHdoaWxlIChvcmlnaW5YID4gWF9NQVgpIG9yaWdpblggLT0gcGVyaW9kO1xuICAgICAgY29uc3QgcHggPSB0b1gob3JpZ2luWCk7XG4gICAgICBjb25zdCBweSA9IHRvWShwLkQpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmRmN2QnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCA3LCAwLCBUV09fUEkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkZjdkJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFRleHQoYFBIQVNFIEMgPSAke3AuQy50b0ZpeGVkKDIpfWAsIHB4ICsgMTEsIHB5IC0gOCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ludGVyZmVyZW5jZVNoaW1tZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcGxheWVyOiBXYXZlUGFyYW1zLFxuICAgIHRhcmdldDogV2F2ZVBhcmFtcyxcbiAgICBtaXNtYXRjaDogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBzdG9ybUludGVuc2l0eTogbnVtYmVyLFxuICAgIHRvWDogKHg6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHRvWTogKHk6IG51bWJlcikgPT4gbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gMTYwO1xuICAgIGNvbnN0IGludGVuc2l0eSA9IE1hdGgubWluKDEsIG1pc21hdGNoICogMS4yICsgc3Rvcm1JbnRlbnNpdHkgKiAwLjM1KTtcblxuICAgIC8vIFRyYW5zbHVjZW50IGRlc3RydWN0aXZlLWludGVyZmVyZW5jZSBlbnZlbG9wZSBiZXR3ZWVuIHRhcmdldCBhbmQgcGxheWVyXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgeCA9IFhfTUlOICsgKGkgLyBzdGVwcykgKiAoWF9NQVggLSBYX01JTik7XG4gICAgICBjb25zdCBweCA9IHRvWCh4KTtcbiAgICAgIGNvbnN0IHB5ID0gdG9ZKGV2YWxXYXZlKHgsIHBsYXllcikpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gc3RlcHM7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB4ID0gWF9NSU4gKyAoaSAvIHN0ZXBzKSAqIChYX01BWCAtIFhfTUlOKTtcbiAgICAgIGNvbnN0IHB4ID0gdG9YKHgpO1xuICAgICAgY29uc3QgcHkgPSB0b1koZXZhbFdhdmUoeCwgdGFyZ2V0KSk7XG4gICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjb25zdCBmaWxsQWxwaGEgPSAwLjA0ICsgaW50ZW5zaXR5ICogMC4xNDtcbiAgICBjdHguZmlsbFN0eWxlID1cbiAgICAgIHN0b3JtSW50ZW5zaXR5ID4gMC4yNVxuICAgICAgICA/IGByZ2JhKDI1NSwgMTEwLCA4MiwgJHtmaWxsQWxwaGEudG9GaXhlZCgzKX0pYFxuICAgICAgICA6IGByZ2JhKDI1NSwgMTg1LCA3MCwgJHtmaWxsQWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gSGlnaC1mcmVxdWVuY3kgc2hpbW1lcmluZyBpbnRlcmZlcmVuY2UgLyBiZWF0IHRyYWNlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSBYX01JTiArIChpIC8gc3RlcHMpICogKFhfTUFYIC0gWF9NSU4pO1xuICAgICAgY29uc3QgeXAgPSBldmFsV2F2ZSh4LCBwbGF5ZXIpO1xuICAgICAgY29uc3QgeXQgPSBldmFsV2F2ZSh4LCB0YXJnZXQpO1xuICAgICAgY29uc3QgZGlmZiA9IHlwIC0geXQ7XG4gICAgICBjb25zdCBtaWQgPSAoeXAgKyB5dCkgKiAwLjU7XG4gICAgICBjb25zdCBzaGltbWVyID1cbiAgICAgICAgTWF0aC5zaW4oeCAqIDE2ICsgdGltZSAqIDE5KSAqIGRpZmYgKiAwLjIyICtcbiAgICAgICAgTWF0aC5jb3MoeCAqIDI5IC0gdGltZSAqIDI3KSAqIGRpZmYgKiAwLjEyO1xuICAgICAgY29uc3QgcHggPSB0b1goeCk7XG4gICAgICBjb25zdCBweSA9IHRvWShtaWQgKyBzaGltbWVyKTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIHN0b3JtSW50ZW5zaXR5ID4gMC4yNVxuICAgICAgICA/IGByZ2JhKDI1NSwgMTA4LCA3OCwgJHsoMC4xOCArIGludGVuc2l0eSAqIDAuMzIpLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgOiBgcmdiYSgyNTUsIDIwMCwgOTYsICR7KDAuMTQgKyBpbnRlbnNpdHkgKiAwLjI4KS50b0ZpeGVkKDMpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGFyZ2V0V2F2ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0YXJnZXQ6IFdhdmVQYXJhbXMsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIHN0b3JtOiBTdG9ybVN0YXRlLFxuICAgIGlzTG9ja2VkOiBib29sZWFuLFxuICAgIHRvWDogKHg6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHRvWTogKHk6IG51bWJlcikgPT4gbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gMjAwO1xuICAgIGNvbnN0IGlzU3Rvcm1BY3RpdmUgPSBzdG9ybS5waGFzZSA9PT0gJ2FjdGl2ZSc7XG4gICAgY29uc3QgaXNTdG9ybVdhcm4gPSBzdG9ybS5waGFzZSA9PT0gJ3dhcm5pbmcnO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgeCA9IFhfTUlOICsgKGkgLyBzdGVwcykgKiAoWF9NQVggLSBYX01JTik7XG4gICAgICBsZXQgeSA9IGV2YWxXYXZlKHgsIHRhcmdldCk7XG4gICAgICBpZiAoc3Rvcm0uaW50ZW5zaXR5ID4gMC4wNSkge1xuICAgICAgICB5ICs9IE1hdGguc2luKHggKiAxMiArIHRpbWUgKiAxNikgKiAwLjA4ICogc3Rvcm0uaW50ZW5zaXR5O1xuICAgICAgfVxuICAgICAgY29uc3QgcHggPSB0b1goeCk7XG4gICAgICBjb25zdCBweSA9IHRvWSh5KTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG5cbiAgICBjb25zdCBiYXNlQ29sb3IgPSBpc1N0b3JtQWN0aXZlXG4gICAgICA/ICcjZmY2YjUyJ1xuICAgICAgOiBpc1N0b3JtV2FyblxuICAgICAgICA/ICcjZmZiMzQ3J1xuICAgICAgICA6IGlzTG9ja2VkXG4gICAgICAgICAgPyAnIzY0ZmZkYSdcbiAgICAgICAgICA6ICcjNTdkOGZmJztcblxuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOSwgNl0pO1xuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aW1lICogMjI7XG5cbiAgICAvLyBPdXRlciB0YXJnZXQgZ2xvd1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGJhc2VDb2xvcjtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBpc0xvY2tlZCA/IDAuMzUgOiAwLjI4O1xuICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyaXNwIHRhcmdldCBjb3JlXG4gICAgY3R4Lmdsb2JhbEFscGhhID0gaXNMb2NrZWQgPyAwLjcgOiAwLjg4O1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxheWVyV2F2ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwbGF5ZXI6IFdhdmVQYXJhbXMsXG4gICAgbWF0Y2g6IG51bWJlcixcbiAgICBsb2NrUHJvZ3Jlc3M6IG51bWJlcixcbiAgICBpc0xvY2tlZDogYm9vbGVhbixcbiAgICB0aW1lOiBudW1iZXIsXG4gICAgdG9YOiAoeDogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgdG9ZOiAoeTogbnVtYmVyKSA9PiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSAyNDA7XG4gICAgY29uc3QgcmVzb25hbmNlID0gaXNMb2NrZWQgPyAxIDogTWF0aC5tYXgoMCwgKG1hdGNoIC0gMC44OCkgLyAwLjEyKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSBYX01JTiArIChpIC8gc3RlcHMpICogKFhfTUFYIC0gWF9NSU4pO1xuICAgICAgY29uc3QgeSA9IGV2YWxXYXZlKHgsIHBsYXllcik7XG4gICAgICBjb25zdCBweCA9IHRvWCh4KTtcbiAgICAgIGNvbnN0IHB5ID0gdG9ZKHkpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cblxuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGltZSAqIDkpICogMC4xNCAqIChyZXNvbmFuY2UgKyBsb2NrUHJvZ3Jlc3MgKiAwLjUpO1xuXG4gICAgLy8gUGFzcyAxOiBXaWRlIHBob3NwaG9yIGJsb29tXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNMb2NrZWQgPyAncmdiYSg5MiwgMjU1LCAyMDAsIDAuMzApJyA6ICdyZ2JhKDQ2LCAyNTUsIDEzMCwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAoMTEgKyByZXNvbmFuY2UgKiA2KSAqIHB1bHNlO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBhc3MgMjogTWlkIHBob3NwaG9yIGdsb3dcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0xvY2tlZCA/ICdyZ2JhKDExMCwgMjU1LCAyMDUsIDAuNjUpJyA6ICdyZ2JhKDY2LCAyNTUsIDE0NSwgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAoNC42ICsgcmVzb25hbmNlICogMS44KSAqIHB1bHNlO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBhc3MgMzogSG90IHBob3NwaG9yIGNvcmUgYmVhbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzTG9ja2VkID8gJyNlYWZmZjcnIDogJyNjNmZmZDknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjEgKyByZXNvbmFuY2UgKiAwLjc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xvY2tJbmRpY2F0b3IoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsb2NrUHJvZ3Jlc3M6IG51bWJlcixcbiAgICBpc0xvY2tlZDogYm9vbGVhbixcbiAgICB0aW1lOiBudW1iZXIsXG4gICAgY29tcGFjdDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGNvbXBhY3QgPyAzMCA6IDM4O1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigyNDAsIHcgKiAwLjQ4KTtcbiAgICBjb25zdCBiYXJIID0gY29tcGFjdCA/IDIyIDogMjY7XG5cbiAgICAvLyBCYWNraW5nIHBsYXRlXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzTG9ja2VkID8gJ3JnYmEoOCwgNDgsIDMwLCAwLjg4KScgOiAncmdiYSg1LCAyNCwgMTYsIDAuODIpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0xvY2tlZCA/ICcjNmRmZmI4JyA6ICdyZ2JhKDgwLCAyNTUsIDE2MCwgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBjeCAtIGJhclcgLyAyLCBjeSAtIGJhckggLyAyLCBiYXJXLCBiYXJILCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEZpbGwgcHJvZ3Jlc3NcbiAgICBjb25zdCBmaWxsVyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGlzTG9ja2VkID8gMSA6IGxvY2tQcm9ncmVzcykpICogKGJhclcgLSA0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gaXNMb2NrZWRcbiAgICAgID8gYHJnYmEoODIsIDI1NSwgMTc4LCAkeygwLjMyICsgTWF0aC5zaW4odGltZSAqIDgpICogMC4wOCkudG9GaXhlZCgzKX0pYFxuICAgICAgOiAncmdiYSg2MiwgMjQ1LCAxNDAsIDAuMjYpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGN4IC0gYmFyVyAvIDIgKyAyLCBjeSAtIGJhckggLyAyICsgMiwgZmlsbFcsIGJhckggLSA0LCA0KTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZvbnQgPSBjb21wYWN0ID8gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnIDogJzcwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc0xvY2tlZCA/ICcjZDRmZmVhJyA6ICcjOGVmZmJlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGNvbnN0IGxhYmVsID0gaXNMb2NrZWRcbiAgICAgID8gJ1x1MjVDRiBQSEFTRSBMT0NLRUQgLy8gVFVSQklORSBTWU5DJ1xuICAgICAgOiBgTE9DS0lORyBQSEFTRS4uLiAke01hdGgucm91bmQobG9ja1Byb2dyZXNzICogMTAwKX0lYDtcbiAgICBjdHguZmlsbFRleHQobGFiZWwsIGN4LCBjeSArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0b3JtQmFubmVyKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBwYWRUOiBudW1iZXIsXG4gICAgc3Rvcm06IFN0b3JtU3RhdGUsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBibGluayA9IDAuNzIgKyBNYXRoLnNpbih0aW1lICogMTIpICogMC4yODtcbiAgICBjb25zdCBpc1dhcm4gPSBzdG9ybS5waGFzZSA9PT0gJ3dhcm5pbmcnO1xuICAgIGNvbnN0IHRleHQgPSBpc1dhcm5cbiAgICAgID8gYFx1MjVCMiBST0dVRSBTVE9STSBTVVJHRSBJTiAke3N0b3JtLndhcm5pbmdUaW1lci50b0ZpeGVkKDEpfXNgXG4gICAgICA6IGBcdTI1QjIgU1RPUk0gU1VSR0UgQUNUSVZFIFx1MjAxNCBTVEFCSUxJWkUgKCR7TWF0aC5jZWlsKHN0b3JtLnRpbWVSZW1haW5pbmcpfXMpYDtcblxuICAgIGN0eC5mb250ID0gY29tcGFjdCA/ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyA6ICc3MDAgMTJweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aDtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHcgLSAyNCwgdHcgKyAyNCk7XG4gICAgY29uc3QgYmggPSBjb21wYWN0ID8gMjIgOiAyNDtcbiAgICBjb25zdCB4ID0gdyAtIGJ3IC0gMTI7XG4gICAgY29uc3QgeSA9IHBhZFQgKyA0O1xuXG4gICAgY3R4Lmdsb2JhbEFscGhhID0gYmxpbms7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzV2FybiA/ICdyZ2JhKDY0LCAzNCwgNiwgMC44OCknIDogJ3JnYmEoNzIsIDE0LCAxNCwgMC45MCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzV2FybiA/ICcjZmZiNzRkJyA6ICcjZmY2YjUyJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgeCwgeSwgYncsIGJoLCA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc1dhcm4gPyAnI2ZmZTBhMycgOiAnI2ZmYzJiOCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgeCArIGJ3IC8gMiwgeSArIGJoIC8gMiArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NydEZpbmlzaChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBTdWJ0bGUgc2NhbmxpbmVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDAsIDAsIDAsIDAuMTQpJztcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGg7IHkgKz0gMykge1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIHksIHcsIDEpO1xuICAgIH1cblxuICAgIC8vIFRvcCBjdXJ2ZWQgZ2xhc3MgaGlnaGxpZ2h0XG4gICAgY29uc3QgZ2xhcmUgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCAqIDAuMjYpO1xuICAgIGdsYXJlLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxODAsIDI1NSwgMjIwLCAwLjA1NSknKTtcbiAgICBnbGFyZS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTgwLCAyNTUsIDIyMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xhcmU7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGggKiAwLjI2KTtcblxuICAgIC8vIFZpZ25ldHRlXG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdyAqIDAuNSxcbiAgICAgIGggKiAwLjUsXG4gICAgICBNYXRoLm1pbih3LCBoKSAqIDAuMzUsXG4gICAgICB3ICogMC41LFxuICAgICAgaCAqIDAuNSxcbiAgICAgIE1hdGgubWF4KHcsIGgpICogMC43NFxuICAgICk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMC41MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHIsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIHcgLSByLCB5KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSwgeCArIHcsIHkgKyByKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5ICsgaCwgeCArIHcgLSByLCB5ICsgaCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgciwgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5saW5lVG8oeCwgeSArIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHksIHggKyByLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFdhdmVQYXJhbXMgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgQkdNX0tFWSA9ICdjb2FzdGFsX2JnbSc7XG5jb25zdCBCR01fVVJMID0gJ2Fzc2V0cy9hdWRpby9jb2FzdGFsX3N5bnRoX2JnbS5tcDMnO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW9FbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgaW5pdGlhbGl6ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b25lRW5hYmxlZCA9IHRydWU7XG5cbiAgLy8gQ29udGludW91cyBhbmFsb2cgc3ludGggdm9pY2Ugbm9kZXMgKGxpdmUgd2F2ZSArIGludGVyZmVyZW5jZSBiZWF0IHZvaWNlKVxuICBwcml2YXRlIHRvbmVCdXM6IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGxheWVyT3NjOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBsYXllckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmVhdE9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZWF0R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmaWx0ZXJOb2RlOiBCaXF1YWRGaWx0ZXJOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdENsaWNrVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaGFybW9uaWNfdGlkZV9sYWJfbXV0ZV92MScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDI1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHsgW0JHTV9LRVldOiBCR01fVVJMIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKEJHTV9LRVkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5pbml0aWFsaXplZCAmJiB0aGlzLmF1ZGlvLmNvbnRleHQgJiYgdGhpcy5hdWRpby5zZnhHYWluKSB7XG4gICAgICB0aGlzLnNldHVwU3ludGhWb2ljZSgpO1xuICAgICAgdGhpcy5pbml0aWFsaXplZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKEJHTV9LRVksIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwU3ludGhWb2ljZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4R2FpbiA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuXG4gICAgdGhpcy50b25lQnVzID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICB0aGlzLnRvbmVCdXMuZ2Fpbi52YWx1ZSA9IDA7XG5cbiAgICB0aGlzLmZpbHRlck5vZGUgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgdGhpcy5maWx0ZXJOb2RlLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgdGhpcy5maWx0ZXJOb2RlLmZyZXF1ZW5jeS52YWx1ZSA9IDcyMDtcbiAgICB0aGlzLmZpbHRlck5vZGUuUS52YWx1ZSA9IDEuNjtcblxuICAgIHRoaXMucGxheWVyT3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICB0aGlzLnBsYXllck9zYy50eXBlID0gJ3NpbmUnO1xuICAgIHRoaXMucGxheWVyT3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDIyMDtcblxuICAgIHRoaXMucGxheWVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGhpcy5wbGF5ZXJHYWluLmdhaW4udmFsdWUgPSAwLjA4O1xuXG4gICAgdGhpcy5iZWF0T3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICB0aGlzLmJlYXRPc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgdGhpcy5iZWF0T3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDIyODtcblxuICAgIHRoaXMuYmVhdEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRoaXMuYmVhdEdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDM7XG5cbiAgICB0aGlzLnBsYXllck9zYy5jb25uZWN0KHRoaXMucGxheWVyR2Fpbik7XG4gICAgdGhpcy5iZWF0T3NjLmNvbm5lY3QodGhpcy5iZWF0R2Fpbik7XG4gICAgdGhpcy5wbGF5ZXJHYWluLmNvbm5lY3QodGhpcy5maWx0ZXJOb2RlKTtcbiAgICB0aGlzLmJlYXRHYWluLmNvbm5lY3QodGhpcy5maWx0ZXJOb2RlKTtcbiAgICB0aGlzLmZpbHRlck5vZGUuY29ubmVjdCh0aGlzLnRvbmVCdXMpO1xuICAgIHRoaXMudG9uZUJ1cy5jb25uZWN0KHNmeEdhaW4pO1xuXG4gICAgdGhpcy5wbGF5ZXJPc2Muc3RhcnQoKTtcbiAgICB0aGlzLmJlYXRPc2Muc3RhcnQoKTtcbiAgfVxuXG4gIHVwZGF0ZUxpdmVUb25lKFxuICAgIHBsYXlpbmc6IGJvb2xlYW4sXG4gICAgcGxheWVyOiBXYXZlUGFyYW1zLFxuICAgIHRhcmdldDogV2F2ZVBhcmFtcyxcbiAgICBtYXRjaDogbnVtYmVyLFxuICAgIHN0b3JtSW50ZW5zaXR5OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGlmICghY3R4IHx8ICF0aGlzLnRvbmVCdXMgfHwgIXRoaXMucGxheWVyT3NjIHx8ICF0aGlzLmJlYXRPc2MgfHwgIXRoaXMucGxheWVyR2FpbiB8fCAhdGhpcy5iZWF0R2FpbiB8fCAhdGhpcy5maWx0ZXJOb2RlKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBhY3RpdmUgPSBwbGF5aW5nICYmIHRoaXMudG9uZUVuYWJsZWQgJiYgIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuXG4gICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgIHRoaXMudG9uZUJ1cy5nYWluLnNldFRhcmdldEF0VGltZSgwLCBub3csIDAuMDgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE1hcCBCICgwLjUuLjMuMCkgdG8gYSBwbGVhc2FudCBtdXNpY2FsIHJhbmdlIH4xNDBIei4uMzYwSHpcbiAgICBjb25zdCBwbGF5ZXJGcmVxID0gMTEwICsgcGxheWVyLkIgKiA4OCArIHBsYXllci5EICogODtcbiAgICBjb25zdCB0YXJnZXRGcmVxID0gMTEwICsgdGFyZ2V0LkIgKiA4OCArIHRhcmdldC5EICogODtcbiAgICBjb25zdCBtaXNtYXRjaCA9IE1hdGgubWF4KDAsIDEgLSBtYXRjaCk7XG5cbiAgICAvLyBXaGVuIG1pc21hdGNoZWQsIGJlYXRPc2MgY3JlYXRlcyBhY291c3RpYyBpbnRlcmZlcmVuY2UgYmVhdGluZzsgd2hlbiBsb2NrZWQsIGl0IGxvY2tzIHRvIGFuIG9jdGF2ZS9maWZ0aCBoYXJtb25pY1xuICAgIGNvbnN0IGJlYXRGcmVxID1cbiAgICAgIG1hdGNoID4gMC45NFxuICAgICAgICA/IHRhcmdldEZyZXEgKiAxLjUgLy8gd2FybSBmaWZ0aCByZXNvbmFuY2Ugb24gcGhhc2UgbG9ja1xuICAgICAgICA6IHBsYXllckZyZXEgKyAodGFyZ2V0RnJlcSAtIHBsYXllckZyZXEpICogMC40NSArIG1pc21hdGNoICogMTk7XG5cbiAgICBjb25zdCBhbXBHYWluID0gMC4wMzUgKyAocGxheWVyLkEgLyAzLjUpICogMC4wNTU7XG4gICAgY29uc3QgYmVhdExldmVsID0gbWF0Y2ggPiAwLjk0ID8gMC4wMzIgOiAwLjAxMiArIG1pc21hdGNoICogMC4wMzU7XG4gICAgY29uc3QgY3V0b2ZmID0gNDIwICsgbWF0Y2ggKiA5MDAgKyBzdG9ybUludGVuc2l0eSAqIDQ1MDtcblxuICAgIHRoaXMucGxheWVyT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUocGxheWVyRnJlcSwgbm93LCAwLjA1KTtcbiAgICB0aGlzLmJlYXRPc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShiZWF0RnJlcSwgbm93LCAwLjA1KTtcbiAgICB0aGlzLnBsYXllckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoYW1wR2Fpbiwgbm93LCAwLjA2KTtcbiAgICB0aGlzLmJlYXRHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKGJlYXRMZXZlbCwgbm93LCAwLjA2KTtcbiAgICB0aGlzLmZpbHRlck5vZGUuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShjdXRvZmYsIG5vdywgMC4wOCk7XG4gICAgdGhpcy50b25lQnVzLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuNjUsIG5vdywgMC4xKTtcbiAgfVxuXG4gIHBsYXlEaWFsQ2xpY2socGl0Y2hCaWFzID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBzZnhHYWluID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhHYWluIHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdENsaWNrVGltZSA8IDAuMDI4KSByZXR1cm47XG4gICAgdGhpcy5sYXN0Q2xpY2tUaW1lID0gbm93O1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgY29uc3QgYmFzZUZyZXEgPSA5MjAgKyBwaXRjaEJpYXMgKiAyNjA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjgwLCBub3cgKyAwLjAyMik7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wMjYpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDMpO1xuICB9XG5cbiAgcGxheVBoYXNlTG9ja0NoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBzZnhHYWluID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhHYWluIHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbMzI5LjYzLCA0NDAsIDU1NC4zNywgNjU5LjI1XTsgLy8gRTQsIEE0LCBDIzUsIEU1XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzdGFydCA9IG5vdyArIGlkeCAqIDAuMDc1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgc3RhcnQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuNzIpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuNzUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVN0b3JtQWxlcnQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEdhaW4gfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAvLyBUd28gYW5hbG9nIHNvbmFyIHB1bHNlcyArIGxvdyBzd2VsbFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMjg7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE5NSwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTI1LCB0ICsgMC4yMik7XG5cbiAgICAgIGNvbnN0IGxwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgbHAudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGxwLmZyZXF1ZW5jeS52YWx1ZSA9IDUyMDtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcblxuICAgICAgb3NjLmNvbm5lY3QobHApO1xuICAgICAgbHAuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjI1KTtcbiAgICB9XG4gIH1cblxuICBwbGF5QnJlYWtlclRyaXAoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEdhaW4gfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDgsIG5vdyArIDAuNDUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC40OCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC41KTtcbiAgfVxuXG4gIHBsYXlCdXR0b25DbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlEaWFsQ2xpY2soMC42KTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzVG9uZUVuYWJsZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMudG9uZUVuYWJsZWQ7XG4gIH1cblxuICB0b2dnbGVUb25lKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMudG9uZUVuYWJsZWQgPSAhdGhpcy50b25lRW5hYmxlZDtcbiAgICByZXR1cm4gdGhpcy50b25lRW5hYmxlZDtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucGxheWVyT3NjPy5zdG9wKCk7XG4gICAgICB0aGlzLmJlYXRPc2M/LnN0b3AoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBpZiBub3Qgc3RhcnRlZFxuICAgIH1cbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBSb3RhcnlLbm9iIH0gZnJvbSAnLi9rbm9iJztcbmltcG9ydCB7IE9zY2lsbG9zY29wZVJlbmRlcmVyIH0gZnJvbSAnLi9vc2NpbGxvc2NvcGUnO1xuaW1wb3J0IHtcbiAgY2xhbXBQYXJhbSxcbiAgY29tcHV0ZVBlcmlvZCxcbiAgZXZhbHVhdGVXYXZlTWF0Y2gsXG4gIGZvcm1hdEVxdWF0aW9uLFxuICBQQVJBTV9PUkRFUixcbiAgUEFSQU1fU1BFQ1MsXG4gIFNUQUdFUyxcbiAgVE9UQUxfVEFSR0VUX01XLFxufSBmcm9tICcuL3N0YWdlcyc7XG5pbXBvcnQgeyBMYWJBdWRpb0VuZ2luZSB9IGZyb20gJy4vc3ludGhBdWRpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBQYXJhbUtleSxcbiAgU3RhZ2VDb25maWcsXG4gIFN0b3JtU3RhdGUsXG4gIFdhdmVQYXJhbXMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBwZWFrTVc6IG51bWJlcjtcbn1cblxuY29uc3QgU0FWRV9LRVkgPSAnaGFybW9uaWNfdGlkZV9sYWJfcHJvZ3Jlc3NfdjEnO1xuY29uc3QgTE9DS19USFJFU0hPTEQgPSAwLjk1NTsgLy8gfjk2JSB3YXZlZm9ybSBtYXRjaFxuY29uc3QgTE9DS19IT0xEX1NFQ09ORFMgPSAxLjA7XG5cbmNsYXNzIEhhcm1vbmljVGlkZUxhYiB7XG4gIHByaXZhdGUgc2NvcGU6IE9zY2lsbG9zY29wZVJlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBMYWJBdWRpb0VuZ2luZTtcbiAgcHJpdmF0ZSBrbm9iczogUmVjb3JkPFBhcmFtS2V5LCBSb3RhcnlLbm9iPjtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN1YnRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN0YXRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFByaW1hcnlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN0YWdlQmFkZ2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhZ2VTdWJ0aXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmVyZ3lUZXh0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneUZpbGxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxpdmVzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxdWF0aW9uRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBlcmlvZEJhZGdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1hdGNoQmFkZ2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWF0Y2hGaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvbmVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJlc3RSZWNvcmRFbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgc3RhZ2VJbmRleCA9IDA7XG4gIHByaXZhdGUgc3RhZ2VFbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIGVuZXJneU1XID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIHBlYWtNVyA9IDA7XG5cbiAgcHJpdmF0ZSBwbGF5ZXI6IFdhdmVQYXJhbXMgPSB7IEE6IDEuMCwgQjogMC43NSwgQzogMC4wLCBEOiAwLjAgfTtcbiAgcHJpdmF0ZSBiYXNlVGFyZ2V0OiBXYXZlUGFyYW1zID0geyBBOiAyLjAsIEI6IDEuMCwgQzogMC4wLCBEOiAwLjAgfTtcbiAgcHJpdmF0ZSB0YXJnZXQ6IFdhdmVQYXJhbXMgPSB7IEE6IDIuMCwgQjogMS4wLCBDOiAwLjAsIEQ6IDAuMCB9O1xuXG4gIHByaXZhdGUgbWF0Y2ggPSAwO1xuICBwcml2YXRlIG1hdGNoUGVyY2VudCA9IDA7XG4gIHByaXZhdGUgbG9ja1Byb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBpc0xvY2tlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRQYXJhbTogUGFyYW1LZXkgPSAnQSc7XG4gIHByaXZhdGUgYWN0aXZlUGFyYW06IFBhcmFtS2V5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlUGFyYW1UaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBzdG9ybTogU3Rvcm1TdGF0ZSA9IHtcbiAgICBlbmFibGVkOiBmYWxzZSxcbiAgICBjb29sZG93bjogMTIsXG4gICAgcGhhc2U6ICdjYWxtJyxcbiAgICB3YXJuaW5nVGltZXI6IDAsXG4gICAgdGltZVJlbWFpbmluZzogMjUsXG4gICAgdGltZUxpbWl0OiAyNSxcbiAgICBpbnRlbnNpdHk6IDAsXG4gICAgc3VyZ2VzU3RhYmlsaXplZDogMCxcbiAgfTtcblxuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29wZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCFjYW52YXMpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjc2NvcGUtY2FudmFzJyk7XG5cbiAgICB0aGlzLnNjb3BlID0gbmV3IE9zY2lsbG9zY29wZVJlbmRlcmVyKGNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBMYWJBdWRpb0VuZ2luZSgpO1xuXG4gICAgLy8gR3JhYiBIVUQgZWxlbWVudHNcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMubXVzdEVsKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkgPSB0aGlzLm11c3RFbCgnbW9kYWwtb3ZlcmxheScpO1xuICAgIHRoaXMubW9kYWxUaXRsZSA9IHRoaXMubXVzdEVsKCdtb2RhbC10aXRsZScpO1xuICAgIHRoaXMubW9kYWxTdWJ0aXRsZSA9IHRoaXMubXVzdEVsKCdtb2RhbC1zdWJ0aXRsZScpO1xuICAgIHRoaXMubW9kYWxTdGF0cyA9IHRoaXMubXVzdEVsKCdtb2RhbC1zdGF0cycpO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuID0gdGhpcy5tdXN0RWwoJ21vZGFsLXByaW1hcnktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zdGFnZUJhZGdlRWwgPSB0aGlzLm11c3RFbCgnc3RhZ2UtYmFkZ2UnKTtcbiAgICB0aGlzLnN0YWdlU3VidGl0bGVFbCA9IHRoaXMubXVzdEVsKCdzdGFnZS1zdWJ0aXRsZScpO1xuICAgIHRoaXMuZW5lcmd5VGV4dEVsID0gdGhpcy5tdXN0RWwoJ2VuZXJneS10ZXh0Jyk7XG4gICAgdGhpcy5lbmVyZ3lGaWxsRWwgPSB0aGlzLm11c3RFbCgnZW5lcmd5LWZpbGwnKTtcbiAgICB0aGlzLnNjb3JlVGV4dEVsID0gdGhpcy5tdXN0RWwoJ3Njb3JlLXRleHQnKTtcbiAgICB0aGlzLmxpdmVzRWwgPSB0aGlzLm11c3RFbCgnbGl2ZXMtaW5kaWNhdG9yJyk7XG4gICAgdGhpcy5lcXVhdGlvbkVsID0gdGhpcy5tdXN0RWwoJ2VxdWF0aW9uLWRpc3BsYXknKTtcbiAgICB0aGlzLnBlcmlvZEJhZGdlRWwgPSB0aGlzLm11c3RFbCgncGVyaW9kLWJhZGdlJyk7XG4gICAgdGhpcy5tYXRjaEJhZGdlRWwgPSB0aGlzLm11c3RFbCgnbWF0Y2gtYmFkZ2UnKTtcbiAgICB0aGlzLm1hdGNoRmlsbEVsID0gdGhpcy5tdXN0RWwoJ21hdGNoLWZpbGwnKTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLm11c3RFbCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRvbmVCdG4gPSB0aGlzLm11c3RFbCgnYnRuLXRvbmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJlc3RSZWNvcmRFbCA9IHRoaXMubXVzdEVsKCdiZXN0LXJlY29yZCcpO1xuXG4gICAgLy8gQ3JlYXRlIDQgdGFjdGlsZSByb3Rhcnkga25vYnNcbiAgICBjb25zdCBrbm9iRGVjayA9IHRoaXMubXVzdEVsKCdrbm9iLWRlY2snKTtcbiAgICBrbm9iRGVjay5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBrbm9iTWFwID0ge30gYXMgUmVjb3JkPFBhcmFtS2V5LCBSb3RhcnlLbm9iPjtcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBQQVJBTV9PUkRFUikge1xuICAgICAga25vYk1hcFtrZXldID0gbmV3IFJvdGFyeUtub2Ioa25vYkRlY2ssIGtleSwgdGhpcy5wbGF5ZXJba2V5XSwge1xuICAgICAgICBvbkNoYW5nZTogKGssIHZhbCwgZnJvbVVzZXIpID0+IHRoaXMuaGFuZGxlS25vYkNoYW5nZShrLCB2YWwsIGZyb21Vc2VyKSxcbiAgICAgICAgb25Gb2N1czogKGspID0+IHRoaXMuc2VsZWN0S25vYihrKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmtub2JzID0ga25vYk1hcDtcbiAgICB0aGlzLnNlbGVjdEtub2IoJ0EnKTtcblxuICAgIHRoaXMuYmluZFVJKCk7XG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgICB0aGlzLmJpbmRSZXNpemUoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBQcmVsb2FkIGF1ZGlvICYgc2F2ZWQgcmVjb3Jkc1xuICAgIHZvaWQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlZFByb2dyZXNzKCk7XG5cbiAgICB0aGlzLmxvYWRTdGFnZSgwLCB0cnVlKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIHRoaXMuc3luY0F1ZGlvQnV0dG9ucygpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIG11c3RFbChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlZFByb2dyZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KFNBVkVfS0VZLCB7IGJlc3RTY29yZTogMCwgcGVha01XOiAwIH0pO1xuICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgoMCwgc2F2ZWQuYmVzdFNjb3JlIHx8IDApO1xuICAgIHRoaXMucGVha01XID0gTWF0aC5tYXgoMCwgc2F2ZWQucGVha01XIHx8IDApO1xuICAgIGlmICh0aGlzLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIHRoaXMuYmVzdFJlY29yZEVsLnRleHRDb250ZW50ID0gYEJFU1QgU0hJRlQ6ICR7dGhpcy5iZXN0U2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gUFRTIFx1MDBCNyBQRUFLICR7dGhpcy5wZWFrTVd9IE1XYDtcbiAgICAgIHRoaXMuYmVzdFJlY29yZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWhpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFByb2dyZXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRCZXN0ID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIGNvbnN0IG5leHRQZWFrID0gTWF0aC5tYXgodGhpcy5wZWFrTVcsIHRoaXMuZW5lcmd5TVcpO1xuICAgIGlmIChuZXh0QmVzdCA+IHRoaXMuYmVzdFNjb3JlIHx8IG5leHRQZWFrID4gdGhpcy5wZWFrTVcpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gbmV4dEJlc3Q7XG4gICAgICB0aGlzLnBlYWtNVyA9IG5leHRQZWFrO1xuICAgICAgdm9pZCBzYXZlU3RhdGU8U2F2ZWRQcm9ncmVzcz4oU0FWRV9LRVksIHtcbiAgICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgICAgcGVha01XOiB0aGlzLnBlYWtNVyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5tdXN0RWwoJ2J0bi1zdGFydCcpO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgb3ZlcmxheSBjYXJkJ3MgQ1RBIG9yIHByZXNzaW5nIEVudGVyL1NwYWNlXG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCdXR0b25DbGljaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc3RhZ2VfY2xlYXInKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVN0YWdlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jQXVkaW9CdXR0b25zKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRvbmVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZVRvbmUoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJ1dHRvbkNsaWNrKCk7XG4gICAgICB0aGlzLnN5bmNBdWRpb0J1dHRvbnMoKTtcbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBjb250cm9sIGNvcHkgZm9yIGNvYXJzZSB0b3VjaCBwb2ludGVyc1xuICAgIGlmICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIGNvbnN0IGhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50Jyk7XG4gICAgICBpZiAoaGludEVsKSB7XG4gICAgICAgIGhpbnRFbC50ZXh0Q29udGVudCA9ICdEcmFnIGRpYWxzIHVwL2Rvd24gb3IgdGFwIFx1MjIxMiAvICsgdG8gdHVuZSBBLCBCLCBDLCBEJztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNBdWRpb0J1dHRvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBVURJTzogT0ZGJyA6ICdBVURJTzogT04nO1xuICAgIHRoaXMubXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tdXRlZCcsIG11dGVkKTtcblxuICAgIGNvbnN0IHRvbmUgPSB0aGlzLmF1ZGlvLmlzVG9uZUVuYWJsZWQoKTtcbiAgICB0aGlzLnRvbmVCdG4udGV4dENvbnRlbnQgPSB0b25lID8gJ1NZTlRIOiBPTicgOiAnU1lOVEg6IE9GRic7XG4gICAgdGhpcy50b25lQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW11dGVkJywgIXRvbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZTogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc3luY0F1ZGlvQnV0dG9ucygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5jb2RlID09PSAnS2V5VCcpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZVRvbmUoKTtcbiAgICAgICAgdGhpcy5zeW5jQXVkaW9CdXR0b25zKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKFxuICAgICAgICAodGhpcy5zY3JlZW4gPT09ICdzdGFnZV9jbGVhcicgfHwgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgJiZcbiAgICAgICAgKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpXG4gICAgICApIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi5jbGljaygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIC8vIFNlbGVjdCBhY3RpdmUga25vYiB3aXRoIDEtNFxuICAgICAgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MScpIHJldHVybiB0aGlzLnNlbGVjdEtub2IoJ0EnKTtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdEaWdpdDInKSByZXR1cm4gdGhpcy5zZWxlY3RLbm9iKCdCJyk7XG4gICAgICBpZiAoZS5jb2RlID09PSAnRGlnaXQzJykgcmV0dXJuIHRoaXMuc2VsZWN0S25vYignQycpO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0NCcpIHJldHVybiB0aGlzLnNlbGVjdEtub2IoJ0QnKTtcblxuICAgICAgLy8gRGlyZWN0IFEvQSwgVy9TLCBFL0QsIFIvRiBiaW5kaW5nc1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgUEFSQU1fT1JERVIpIHtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFBBUkFNX1NQRUNTW2tleV07XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBlLnNoaWZ0S2V5ID8gc3BlYy5maW5lU3RlcCA6IHNwZWMuc3RlcDtcbiAgICAgICAgaWYgKHNwZWMua2V5c1VwLmluY2x1ZGVzKGUuY29kZSkpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RLbm9iKGtleSk7XG4gICAgICAgICAgdGhpcy5rbm9ic1trZXldLm51ZGdlKHN0ZXApO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoc3BlYy5rZXlzRG93bi5pbmNsdWRlcyhlLmNvZGUpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0S25vYihrZXkpO1xuICAgICAgICAgIHRoaXMua25vYnNba2V5XS5udWRnZSgtc3RlcCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEFycm93IGtleXMgY29udHJvbCBjdXJyZW50bHkgc2VsZWN0ZWQga25vYlxuICAgICAgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFBBUkFNX1NQRUNTW3RoaXMuc2VsZWN0ZWRQYXJhbV07XG4gICAgICAgIHRoaXMua25vYnNbdGhpcy5zZWxlY3RlZFBhcmFtXS5udWRnZShlLnNoaWZ0S2V5ID8gc3BlYy5maW5lU3RlcCA6IHNwZWMuc3RlcCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNvbnN0IHNwZWMgPSBQQVJBTV9TUEVDU1t0aGlzLnNlbGVjdGVkUGFyYW1dO1xuICAgICAgICB0aGlzLmtub2JzW3RoaXMuc2VsZWN0ZWRQYXJhbV0ubnVkZ2UoLShlLnNoaWZ0S2V5ID8gc3BlYy5maW5lU3RlcCA6IHNwZWMuc3RlcCkpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uUmVzaXplID0gKCkgPT4gdGhpcy5zY29wZS5yZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RLbm9iKGtleTogUGFyYW1LZXkpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkUGFyYW0gPSBrZXk7XG4gICAgdGhpcy5hY3RpdmVQYXJhbSA9IGtleTtcbiAgICB0aGlzLmFjdGl2ZVBhcmFtVGltZXIgPSAyLjY7XG4gICAgZm9yIChjb25zdCBrIG9mIFBBUkFNX09SREVSKSB7XG4gICAgICB0aGlzLmtub2JzW2tdLnNldFNlbGVjdGVkKGsgPT09IGtleSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLbm9iQ2hhbmdlKGtleTogUGFyYW1LZXksIHZhbHVlOiBudW1iZXIsIGZyb21Vc2VyOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKGZyb21Vc2VyKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgfVxuICAgIHRoaXMucGxheWVyW2tleV0gPSBjbGFtcFBhcmFtKGtleSwgdmFsdWUpO1xuICAgIHRoaXMuYWN0aXZlUGFyYW0gPSBrZXk7XG4gICAgdGhpcy5hY3RpdmVQYXJhbVRpbWVyID0gMi44O1xuXG4gICAgaWYgKGZyb21Vc2VyKSB7XG4gICAgICBjb25zdCBzcGVjID0gUEFSQU1fU1BFQ1Nba2V5XTtcbiAgICAgIGNvbnN0IG5vcm0gPSAodGhpcy5wbGF5ZXJba2V5XSAtIHNwZWMubWluKSAvIChzcGVjLm1heCAtIHNwZWMubWluKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpYWxDbGljayhub3JtIC0gMC41KTtcbiAgICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZSg2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1hdGNoKCk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgfVxuXG4gIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5QnV0dG9uQ2xpY2soKTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmVuZXJneU1XID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICB0aGlzLmxvYWRTdGFnZSgwLCBmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgfVxuXG4gIGxvYWRTdGFnZShpbmRleDogbnVtYmVyLCBzaWxlbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWRJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IGNsYW1wZWRJbmRleDtcbiAgICBjb25zdCBzdGFnZTogU3RhZ2VDb25maWcgPSBTVEFHRVNbY2xhbXBlZEluZGV4XTtcblxuICAgIHRoaXMuc3RhZ2VFbGFwc2VkID0gMDtcbiAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5pc0xvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucGxheWVyID0geyAuLi5zdGFnZS5pbml0aWFsIH07XG4gICAgdGhpcy5iYXNlVGFyZ2V0ID0geyAuLi5zdGFnZS50YXJnZXQgfTtcbiAgICB0aGlzLnRhcmdldCA9IHsgLi4uc3RhZ2UudGFyZ2V0IH07XG5cbiAgICB0aGlzLnN0b3JtID0ge1xuICAgICAgZW5hYmxlZDogc3RhZ2UuaGFzU3Rvcm1TdXJnZSxcbiAgICAgIGNvb2xkb3duOiBzdGFnZS5zdXJnZUludGVydmFsU2VjID8/IDEyLFxuICAgICAgcGhhc2U6ICdjYWxtJyxcbiAgICAgIHdhcm5pbmdUaW1lcjogMCxcbiAgICAgIHRpbWVSZW1haW5pbmc6IHN0YWdlLnN1cmdlVGltZUxpbWl0U2VjID8/IDI1LFxuICAgICAgdGltZUxpbWl0OiBzdGFnZS5zdXJnZVRpbWVMaW1pdFNlYyA/PyAyNSxcbiAgICAgIGludGVuc2l0eTogMCxcbiAgICAgIHN1cmdlc1N0YWJpbGl6ZWQ6IDAsXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgayBvZiBQQVJBTV9PUkRFUikge1xuICAgICAgdGhpcy5rbm9ic1trXS5zZXRWYWx1ZSh0aGlzLnBsYXllcltrXSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVNYXRjaCgpO1xuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVN0YWdlKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2lzLWhpZGRlbicpO1xuICAgIGlmICh0aGlzLnN0YWdlSW5kZXggKyAxIDwgU1RBR0VTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRTdGFnZSh0aGlzLnN0YWdlSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG93VmljdG9yeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWF0Y2goKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gZXZhbHVhdGVXYXZlTWF0Y2godGhpcy5wbGF5ZXIsIHRoaXMudGFyZ2V0KTtcbiAgICB0aGlzLm1hdGNoID0gcmVzLm1hdGNoO1xuICAgIHRoaXMubWF0Y2hQZXJjZW50ID0gcmVzLm1hdGNoUGVyY2VudDtcblxuICAgIGZvciAoY29uc3QgayBvZiBQQVJBTV9PUkRFUikge1xuICAgICAgdGhpcy5rbm9ic1trXS5zZXRMb2NrU3RhdHVzKHJlcy5wYXJhbVN0YXR1c1trXSk7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlclN0b3JtTm93KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICB0aGlzLnN0b3JtLmVuYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMuc3Rvcm0ucGhhc2UgPSAnd2FybmluZyc7XG4gICAgdGhpcy5zdG9ybS53YXJuaW5nVGltZXIgPSAyLjI7XG4gICAgdGhpcy5zdG9ybS50aW1lTGltaXQgPSBzdGFnZS5zdXJnZVRpbWVMaW1pdFNlYyA/PyAyNTtcbiAgICB0aGlzLnN0b3JtLnRpbWVSZW1haW5pbmcgPSB0aGlzLnN0b3JtLnRpbWVMaW1pdDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTdG9ybUFsZXJ0KCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5U3Rvcm1EaXN0b3J0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG4gICAgY29uc3QgZGVsdGEgPSBzdGFnZS5zdXJnZURlbHRhID8/IHsgQTogMC43LCBEOiAwLjUgfTtcbiAgICBjb25zdCBzaWduID0gdGhpcy5zdG9ybS5zdXJnZXNTdGFiaWxpemVkICUgMiA9PT0gMCA/IDEgOiAtMTtcblxuICAgIHRoaXMudGFyZ2V0ID0ge1xuICAgICAgQTogY2xhbXBQYXJhbSgnQScsIHRoaXMuYmFzZVRhcmdldC5BICsgKGRlbHRhLkEgPz8gMC42KSAqIChzaWduID4gMCA/IDEgOiAtMC42KSksXG4gICAgICBCOiBjbGFtcFBhcmFtKCdCJywgdGhpcy5iYXNlVGFyZ2V0LkIgKyAoZGVsdGEuQiA/PyAwKSAqIHNpZ24pLFxuICAgICAgQzogY2xhbXBQYXJhbSgnQycsIHRoaXMuYmFzZVRhcmdldC5DICsgKGRlbHRhLkMgPz8gMC4zNSkgKiBzaWduKSxcbiAgICAgIEQ6IGNsYW1wUGFyYW0oJ0QnLCB0aGlzLmJhc2VUYXJnZXQuRCArIChkZWx0YS5EID8/IDAuNSkgKiBzaWduKSxcbiAgICB9O1xuICAgIHRoaXMubG9ja1Byb2dyZXNzID0gTWF0aC5tYXgoMCwgdGhpcy5sb2NrUHJvZ3Jlc3MgLSAwLjUpO1xuICAgIHRoaXMucmVjb21wdXRlTWF0Y2goKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVTdGFnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHRoaXMuaXNMb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuZW5lcmd5TVcgPSBNYXRoLm1pbihUT1RBTF9UQVJHRVRfTVcsIHRoaXMuZW5lcmd5TVcgKyBzdGFnZS5lbmVyZ3lSZXdhcmRNVyk7XG5cbiAgICAvLyBDYWxjdWxhdGUgc2NvcmU6IGJhc2UgKyBzcGVlZCBib251cyArIHN0b3JtIGJvbnVzXG4gICAgY29uc3Qgc3BlZWRCb251cyA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQoKDQ1IC0gdGhpcy5zdGFnZUVsYXBzZWQpICogMTUpKTtcbiAgICBjb25zdCBzdG9ybUJvbnVzID0gc3RhZ2UuaGFzU3Rvcm1TdXJnZSA/IDM1MCA6IDA7XG4gICAgY29uc3Qgc3RhZ2VTY29yZSA9IDUwMCArIHNwZWVkQm9udXMgKyBzdG9ybUJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gc3RhZ2VTY29yZTtcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5UGhhc2VMb2NrQ2hpbWUoKTtcbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKFsyMCwgNDAsIDM1XSk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNMYXN0U3RhZ2UgPSB0aGlzLnN0YWdlSW5kZXggKyAxID49IFNUQUdFUy5sZW5ndGg7XG4gICAgaWYgKGlzTGFzdFN0YWdlKSB7XG4gICAgICB0aGlzLnNob3dWaWN0b3J5KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3N0YWdlX2NsZWFyJztcbiAgICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdQSEFTRSBMT0NLRUQnO1xuICAgICAgdGhpcy5tb2RhbFN1YnRpdGxlLnRleHRDb250ZW50ID0gYCR7c3RhZ2UubmFtZX0gc3RhYmlsaXplZCBcdTIwMTQgY29hc3RhbCB0dXJiaW5lcyBzeW5jZWQhYDtcbiAgICAgIHRoaXMubW9kYWxTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5FTkVSR1kgR0VORVJBVEVEPC9zcGFuPjxzdHJvbmc+KyR7c3RhZ2UuZW5lcmd5UmV3YXJkTVd9IE1XPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5TVEFHRSBTQ09SRTwvc3Bhbj48c3Ryb25nPiske3N0YWdlU2NvcmV9IFBUUzwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+R1JJRCBPVVRQVVQ8L3NwYW4+PHN0cm9uZz4ke3RoaXMuZW5lcmd5TVd9IC8gJHtUT1RBTF9UQVJHRVRfTVd9IE1XPC9zdHJvbmc+PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tb2RhbFByaW1hcnlCdG4udGV4dENvbnRlbnQgPSAnTkVYVCBGUkVRVUVOQ1kgXHUyMTkyJztcbiAgICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWhpZGRlbicpO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSAnQ09BU1RBTCBHUklEIE9OTElORSc7XG4gICAgdGhpcy5tb2RhbFN1YnRpdGxlLnRleHRDb250ZW50ID0gJ0FsbCA2IHRpZGUgJiBoYXJtb25pYyBmcmVxdWVuY2llcyBsb2NrZWQgYXQgZnVsbCBvdXRwdXQuJztcbiAgICB0aGlzLm1vZGFsU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPlRPVEFMIEVORVJHWTwvc3Bhbj48c3Ryb25nPiR7dGhpcy5lbmVyZ3lNV30gTVc8L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5GSU5BTCBTQ09SRTwvc3Bhbj48c3Ryb25nPiR7dGhpcy5zY29yZS50b0xvY2FsZVN0cmluZygpfSBQVFM8L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5CRVNUIFNISUZUPC9zcGFuPjxzdHJvbmc+JHt0aGlzLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpfSBQVFM8L3N0cm9uZz48L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLnRleHRDb250ZW50ID0gJ1BMQVkgTkVXIFNISUZUJztcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdpcy1oaWRkZW4nKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93R2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ0dSSUQgQlJFQUtFUlMgVFJJUFBFRCc7XG4gICAgdGhpcy5tb2RhbFN1YnRpdGxlLnRleHRDb250ZW50ID0gJ1JvZ3VlIHN0b3JtIHN1cmdlcyBvdmVybG9hZGVkIHRoZSBjb2FzdGFsIHN5bnRoZXNpemVyLic7XG4gICAgdGhpcy5tb2RhbFN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5FTkVSR1kgUFJPRFVDRUQ8L3NwYW4+PHN0cm9uZz4ke3RoaXMuZW5lcmd5TVd9IE1XPC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+RklOQUwgU0NPUkU8L3NwYW4+PHN0cm9uZz4ke3RoaXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gUFRTPC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+UkVBQ0hFRDwvc3Bhbj48c3Ryb25nPlNUQUdFICR7dGhpcy5zdGFnZUluZGV4ICsgMX0vJHtTVEFHRVMubGVuZ3RofTwvc3Ryb25nPjwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4udGV4dENvbnRlbnQgPSAnUkVCT09UIFNUVURJTyc7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaXMtaGlkZGVuJyk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZ2FtZXBhZENvb2xkb3duIC0gZHQpO1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IGxiID0gcGFkLmJ1dHRvbnNbNF0/LnByZXNzZWQ7XG4gICAgY29uc3QgcmIgPSBwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZDtcbiAgICBpZiAobGIgfHwgcmIpIHtcbiAgICAgIGNvbnN0IGlkeCA9IFBBUkFNX09SREVSLmluZGV4T2YodGhpcy5zZWxlY3RlZFBhcmFtKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAoaWR4ICsgKHJiID8gMSA6IC0xKSArIFBBUkFNX09SREVSLmxlbmd0aCkgJSBQQVJBTV9PUkRFUi5sZW5ndGg7XG4gICAgICB0aGlzLnNlbGVjdEtub2IoUEFSQU1fT1JERVJbbmV4dElkeF0pO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGF4aXNZID0gLShwYWQuYXhlc1sxXSB8fCAwKTtcbiAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzWzBdIHx8IDA7XG4gICAgY29uc3QgdXAgPSBwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQgfHwgYXhpc1kgPiAwLjQ1IHx8IGF4aXNYID4gMC41NTtcbiAgICBjb25zdCBkb3duID0gcGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkIHx8IGF4aXNZIDwgLTAuNDUgfHwgYXhpc1ggPCAtMC41NTtcbiAgICBpZiAodXAgfHwgZG93bikge1xuICAgICAgY29uc3Qgc3BlYyA9IFBBUkFNX1NQRUNTW3RoaXMuc2VsZWN0ZWRQYXJhbV07XG4gICAgICB0aGlzLmtub2JzW3RoaXMuc2VsZWN0ZWRQYXJhbV0ubnVkZ2UodXAgPyBzcGVjLnN0ZXAgOiAtc3BlYy5zdGVwKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xMTtcbiAgICB9XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigwLjEsIGR0KSk7XG4gICAgdGhpcy50aW1lICs9IHNhZmVEdDtcblxuICAgIGlmICh0aGlzLmFjdGl2ZVBhcmFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmFjdGl2ZVBhcmFtVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmFjdGl2ZVBhcmFtVGltZXIgLSBzYWZlRHQpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIGxpdmluZyB3YXZlIGRlbW8gb24gQ1JUIGJlaGluZCB0aGUgdGl0bGUgY2FyZFxuICAgICAgdGhpcy5wbGF5ZXIgPSB7XG4gICAgICAgIEE6IDEuOSArIE1hdGguc2luKHRoaXMudGltZSAqIDAuNykgKiAwLjQ1LFxuICAgICAgICBCOiAxLjM1ICsgTWF0aC5jb3ModGhpcy50aW1lICogMC40NSkgKiAwLjI1LFxuICAgICAgICBDOiBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjUpICogMS4xLFxuICAgICAgICBEOiBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjYpICogMC4zNSxcbiAgICAgIH07XG4gICAgICB0aGlzLnRhcmdldCA9IHtcbiAgICAgICAgQTogMi4wLFxuICAgICAgICBCOiAxLjM1LFxuICAgICAgICBDOiBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjUgLSAwLjM1KSAqIDEuMSxcbiAgICAgICAgRDogMC4wLFxuICAgICAgfTtcbiAgICAgIHRoaXMuYXVkaW8udXBkYXRlTGl2ZVRvbmUoZmFsc2UsIHRoaXMucGxheWVyLCB0aGlzLnRhcmdldCwgMC41LCAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hdWRpby51cGRhdGVMaXZlVG9uZShmYWxzZSwgdGhpcy5wbGF5ZXIsIHRoaXMudGFyZ2V0LCB0aGlzLm1hdGNoLCAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnN0YWdlRWxhcHNlZCArPSBzYWZlRHQ7XG4gICAgdGhpcy5wb2xsR2FtZXBhZChzYWZlRHQpO1xuXG4gICAgLy8gU3Rvcm0gc3VyZ2UgaGF6YXJkIHN0YXRlIG1hY2hpbmVcbiAgICBpZiAodGhpcy5zdG9ybS5lbmFibGVkICYmICF0aGlzLmlzTG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5zdG9ybS5waGFzZSA9PT0gJ2NhbG0nKSB7XG4gICAgICAgIHRoaXMuc3Rvcm0uaW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdG9ybS5pbnRlbnNpdHkgLSBzYWZlRHQgKiAxLjUpO1xuICAgICAgICB0aGlzLnN0b3JtLmNvb2xkb3duIC09IHNhZmVEdDtcbiAgICAgICAgaWYgKHRoaXMuc3Rvcm0uY29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3Rvcm0ucGhhc2UgPSAnd2FybmluZyc7XG4gICAgICAgICAgdGhpcy5zdG9ybS53YXJuaW5nVGltZXIgPSAyLjQ7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U3Rvcm1BbGVydCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3Rvcm0ucGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgICB0aGlzLnN0b3JtLmludGVuc2l0eSA9IE1hdGgubWluKDAuNDUsIHRoaXMuc3Rvcm0uaW50ZW5zaXR5ICsgc2FmZUR0ICogMC4zNSk7XG4gICAgICAgIHRoaXMuc3Rvcm0ud2FybmluZ1RpbWVyIC09IHNhZmVEdDtcbiAgICAgICAgaWYgKHRoaXMuc3Rvcm0ud2FybmluZ1RpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnN0b3JtLnBoYXNlID0gJ2FjdGl2ZSc7XG4gICAgICAgICAgdGhpcy5zdG9ybS50aW1lUmVtYWluaW5nID0gdGhpcy5zdG9ybS50aW1lTGltaXQ7XG4gICAgICAgICAgdGhpcy5zdG9ybS5pbnRlbnNpdHkgPSAxLjA7XG4gICAgICAgICAgdGhpcy5hcHBseVN0b3JtRGlzdG9ydGlvbigpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVN0b3JtQWxlcnQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0b3JtLnBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgICB0aGlzLnN0b3JtLmludGVuc2l0eSA9IDAuNTUgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiA3KSAqIDAuMjtcbiAgICAgICAgdGhpcy5zdG9ybS50aW1lUmVtYWluaW5nIC09IHNhZmVEdDtcbiAgICAgICAgaWYgKHRoaXMuc3Rvcm0udGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgLy8gQnJlYWtlciB0cmlwcyFcbiAgICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJyZWFrZXJUcmlwKCk7XG4gICAgICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5zaG93R2FtZU92ZXIoKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gQ2FsbSBkb3duIGJyaWVmbHkgYmVmb3JlIG5leHQgc3VyZ2VcbiAgICAgICAgICB0aGlzLnN0b3JtLnBoYXNlID0gJ2NhbG0nO1xuICAgICAgICAgIHRoaXMuc3Rvcm0uY29vbGRvd24gPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XS5zdXJnZUludGVydmFsU2VjID8/IDEyO1xuICAgICAgICAgIHRoaXMuc3Rvcm0uaW50ZW5zaXR5ID0gMDtcbiAgICAgICAgICB0aGlzLnRhcmdldCA9IHsgLi4udGhpcy5iYXNlVGFyZ2V0IH07XG4gICAgICAgICAgdGhpcy5yZWNvbXB1dGVNYXRjaCgpO1xuICAgICAgICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdG9ybS5pbnRlbnNpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0b3JtLmludGVuc2l0eSAtIHNhZmVEdCAqIDIuMCk7XG4gICAgfVxuXG4gICAgLy8gUGhhc2UtbG9jayBzdGFiaWxpdHkgYWNjdW11bGF0aW9uXG4gICAgaWYgKCF0aGlzLmlzTG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5tYXRjaCA+PSBMT0NLX1RIUkVTSE9MRCkge1xuICAgICAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMubG9ja1Byb2dyZXNzICsgc2FmZUR0IC8gTE9DS19IT0xEX1NFQ09ORFMpO1xuICAgICAgICBpZiAodGhpcy5sb2NrUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgIGlmICh0aGlzLnN0b3JtLnBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgICAgICAgdGhpcy5zdG9ybS5zdXJnZXNTdGFiaWxpemVkICs9IDE7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuY29tcGxldGVTdGFnZSgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5sb2NrUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0aGlzLmxvY2tQcm9ncmVzcyAtIHNhZmVEdCAqIDEuNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby51cGRhdGVMaXZlVG9uZSh0cnVlLCB0aGlzLnBsYXllciwgdGhpcy50YXJnZXQsIHRoaXMubWF0Y2gsIHRoaXMuc3Rvcm0uaW50ZW5zaXR5KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICB0aGlzLnNjb3BlLnJlbmRlcih7XG4gICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICBwbGF5ZXI6IHRoaXMucGxheWVyLFxuICAgICAgdGFyZ2V0OiB0aGlzLnRhcmdldCxcbiAgICAgIG1hdGNoOiB0aGlzLm1hdGNoLFxuICAgICAgbG9ja1Byb2dyZXNzOiB0aGlzLmxvY2tQcm9ncmVzcyxcbiAgICAgIGlzTG9ja2VkOiB0aGlzLmlzTG9ja2VkLFxuICAgICAgYWN0aXZlUGFyYW06IHRoaXMuYWN0aXZlUGFyYW0sXG4gICAgICBhY3RpdmVQYXJhbVRpbWVyOiB0aGlzLmFjdGl2ZVBhcmFtVGltZXIsXG4gICAgICBzdG9ybTogdGhpcy5zdG9ybSxcbiAgICAgIHN0YWdlTGFiZWw6IHN0YWdlLm5hbWUsXG4gICAgICBzdGFnZUNhdGVnb3J5OiBzdGFnZS5jYXRlZ29yeSxcbiAgICAgIGlzVGl0bGVEZW1vOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSFVEKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItc2hlbGwnKT8uY2xhc3NMaXN0LnRvZ2dsZSgnaXMtdGl0bGUtc2NyZWVuJywgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG4gICAgdGhpcy5zdGFnZUJhZGdlRWwudGV4dENvbnRlbnQgPSBgU1RBR0UgJHtzdGFnZS5pZH0vJHtTVEFHRVMubGVuZ3RofSBcdTAwQjcgJHtzdGFnZS5uYW1lLnRvVXBwZXJDYXNlKCl9YDtcbiAgICB0aGlzLnN0YWdlU3VidGl0bGVFbC50ZXh0Q29udGVudCA9IHN0YWdlLnN1YnRpdGxlO1xuXG4gICAgdGhpcy5lbmVyZ3lUZXh0RWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLmVuZXJneU1XfSAvICR7VE9UQUxfVEFSR0VUX01XfSBNV2A7XG4gICAgY29uc3QgbXdQY3QgPSBNYXRoLm1pbigxMDAsICh0aGlzLmVuZXJneU1XIC8gVE9UQUxfVEFSR0VUX01XKSAqIDEwMCk7XG4gICAgdGhpcy5lbmVyZ3lGaWxsRWwuc3R5bGUud2lkdGggPSBgJHttd1BjdC50b0ZpeGVkKDEpfSVgO1xuXG4gICAgdGhpcy5zY29yZVRleHRFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gO1xuXG4gICAgLy8gQnJlYWtlciBMRURzIChsaXZlcylcbiAgICBsZXQgbGVkc0h0bWwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgYWxpdmUgPSBpIDwgdGhpcy5saXZlcztcbiAgICAgIGxlZHNIdG1sICs9IGA8c3BhbiBjbGFzcz1cImJyZWFrZXItbGVkICR7YWxpdmUgPyAnaXMtb24nIDogJ2lzLXRyaXBwZWQnfVwiIHRpdGxlPVwiR3JpZCBCcmVha2VyICR7aSArIDF9XCI+PC9zcGFuPmA7XG4gICAgfVxuICAgIHRoaXMubGl2ZXNFbC5pbm5lckhUTUwgPSBsZWRzSHRtbDtcblxuICAgIC8vIExpdmUgZXF1YXRpb24gJiBwZXJpb2QgcmVhZG91dFxuICAgIGNvbnN0IGVxU3RyID0gZm9ybWF0RXF1YXRpb24odGhpcy5wbGF5ZXIpO1xuICAgIHRoaXMuZXF1YXRpb25FbC50ZXh0Q29udGVudCA9IGVxU3RyO1xuICAgIGNvbnN0IHBlcmlvZCA9IGNvbXB1dGVQZXJpb2QodGhpcy5wbGF5ZXIuQik7XG4gICAgdGhpcy5wZXJpb2RCYWRnZUVsLnRleHRDb250ZW50ID0gYFQgPSAyXHUwM0MwL0IgPSAke3BlcmlvZC50b0ZpeGVkKDIpfWA7XG4gICAgY29uc3QgbW9iaWxlRXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9iaWxlLWVxLXBpbGwnKTtcbiAgICBpZiAobW9iaWxlRXEpIHtcbiAgICAgIG1vYmlsZUVxLnRleHRDb250ZW50ID0gYCR7ZXFTdHJ9IFx1MDBCNyAke3RoaXMubWF0Y2hQZXJjZW50fSVgO1xuICAgIH1cblxuICAgIC8vIE1hdGNoIHBlcmNlbnRhZ2VcbiAgICB0aGlzLm1hdGNoQmFkZ2VFbC50ZXh0Q29udGVudCA9IGAke3RoaXMubWF0Y2hQZXJjZW50fSUgTUFUQ0hgO1xuICAgIHRoaXMubWF0Y2hCYWRnZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWxvY2tlZCcsIHRoaXMubWF0Y2ggPj0gTE9DS19USFJFU0hPTEQpO1xuICAgIHRoaXMubWF0Y2hCYWRnZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWNsb3NlJywgdGhpcy5tYXRjaCA+PSAwLjc4ICYmIHRoaXMubWF0Y2ggPCBMT0NLX1RIUkVTSE9MRCk7XG4gICAgdGhpcy5tYXRjaEZpbGxFbC5zdHlsZS53aWR0aCA9IGAke3RoaXMubWF0Y2hQZXJjZW50fSVgO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgdGljayA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5sYXN0VGltZXN0YW1wID09PSAwKSB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0cztcbiAgICAgIGNvbnN0IGR0ID0gKHRzIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDA7XG4gICAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0cztcblxuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgIHN0YWdlTmFtZTogc3RhZ2UubmFtZSxcbiAgICAgIGVuZXJneU1XOiB0aGlzLmVuZXJneU1XLFxuICAgICAgdGFyZ2V0RW5lcmd5TVc6IFRPVEFMX1RBUkdFVF9NVyxcbiAgICAgIG1hdGNoUGVyY2VudDogdGhpcy5tYXRjaFBlcmNlbnQsXG4gICAgICBsb2NrUHJvZ3Jlc3M6IE1hdGgucm91bmQodGhpcy5sb2NrUHJvZ3Jlc3MgKiAxMDApIC8gMTAwLFxuICAgICAgaXNMb2NrZWQ6IHRoaXMuaXNMb2NrZWQsXG4gICAgICBzdG9ybVBoYXNlOiB0aGlzLnN0b3JtLnBoYXNlLFxuICAgICAgcGxheWVyOiB7IC4uLnRoaXMucGxheWVyIH0sXG4gICAgICB0YXJnZXQ6IHsgLi4udGhpcy50YXJnZXQgfSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHRvbmVFbmFibGVkOiB0aGlzLmF1ZGlvLmlzVG9uZUVuYWJsZWQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXJGcmFtZSgpO1xuICAgICAgICBzZWxmLnVwZGF0ZUhVRCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLmxhc3RUaW1lc3RhbXAgPSAwO1xuICAgICAgfSxcbiAgICAgIHNldFBhcmFtKGtleTogUGFyYW1LZXksIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5rbm9ic1trZXldLnNldFZhbHVlKHZhbHVlKTtcbiAgICAgICAgc2VsZi5oYW5kbGVLbm9iQ2hhbmdlKGtleSwgdmFsdWUsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgbG9hZFN0YWdlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItc2hlbGwnKT8uY2xhc3NMaXN0LnJlbW92ZSgnaXMtdGl0bGUtc2NyZWVuJyk7XG4gICAgICAgIHNlbGYudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2lzLWhpZGRlbicpO1xuICAgICAgICBzZWxmLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICAgICAgc2VsZi5sb2FkU3RhZ2UoaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJTdG9ybU5vdygpOiB2b2lkIHtcbiAgICAgICAgc2VsZi50cmlnZ2VyU3Rvcm1Ob3coKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5mdW5jdGlvbiBib290KCk6IHZvaWQge1xuICBjb25zdCBzdGFydEFwcCA9ICgpID0+IHtcbiAgICBuZXcgSGFybW9uaWNUaWRlTGFiKCk7XG4gIH07XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oc3RhcnRBcHAsIHN0YXJ0QXBwKTtcbiAgfSBlbHNlIHtcbiAgICBzdGFydEFwcCgpO1xuICB9XG59XG5cbmlmIChkb2N1bWVudC5yZWFkeVN0YXRlID09PSAnbG9hZGluZycpIHtcbiAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsIGJvb3QpO1xufSBlbHNlIHtcbiAgYm9vdCgpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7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
