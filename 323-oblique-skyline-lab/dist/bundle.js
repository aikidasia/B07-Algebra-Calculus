// src/main.ts
import * as THREE5 from "three";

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
var LabAudio = class {
  mgr;
  bgmLoaded = false;
  bgmStarted = false;
  lastSlideMs = 0;
  lastWindPulseMs = 0;
  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: "oblique_skyline_lab_muted"
    });
  }
  async preload() {
    const res = await this.mgr.load({
      bgm: "assets/audio/bgm_studio.mp3"
    });
    this.bgmLoaded = res.loaded.includes("bgm");
  }
  unlockAndStartBgm() {
    this.mgr.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }
  toggleMute() {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }
  isMuted() {
    return this.mgr.isMuted();
  }
  /** Crisp acrylic slab slide micro-click */
  playSlabSlide(shearRatio) {
    const now = performance.now();
    if (now - this.lastSlideMs < 55) return;
    this.lastSlideMs = now;
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const baseFreq = 340 + Math.abs(shearRatio) * 280;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t + 0.045);
    gain.gain.setValueAtTime(1e-3, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 8e-3);
    gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.055);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.06);
  }
  /** Wind lock-in harmonic chord */
  playWindAligned() {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t + i * 0.055);
      gain.gain.setValueAtTime(1e-3, t + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.12, t + i * 0.055 + 0.02);
      gain.gain.exponentialRampToValueAtTime(8e-4, t + i * 0.055 + 0.45);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.48);
    });
  }
  /** Liquid pour rising glass shimmer */
  playLiquidPour() {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 1.4);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(380, t);
    filter.frequency.exponentialRampToValueAtTime(1450, t + 1.35);
    filter.Q.value = 3.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(1e-3, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.18);
    gain.gain.linearRampToValueAtTime(0.12, t + 1.15);
    gain.gain.exponentialRampToValueAtTime(1e-3, t + 1.4);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(t);
    noise.stop(t + 1.42);
    const osc = ctx.createOscillator();
    const ogain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 1.35);
    ogain.gain.setValueAtTime(1e-3, t);
    ogain.gain.linearRampToValueAtTime(0.08, t + 0.15);
    ogain.gain.exponentialRampToValueAtTime(1e-3, t + 1.4);
    osc.connect(ogain);
    ogain.connect(dest);
    osc.start(t);
    osc.stop(t + 1.42);
  }
  /** Subtle structural stress hum when wind stress is high */
  playStressPulse(stress) {
    const now = performance.now();
    if (now - this.lastWindPulseMs < 420 || stress < 0.55) return;
    this.lastWindPulseMs = now;
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(92 + stress * 36, t);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 260;
    gain.gain.setValueAtTime(1e-3, t);
    gain.gain.linearRampToValueAtTime(0.055 * stress, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.28);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.3);
  }
  /** Structural overload warning buzzer when Slant Height l is mistakenly chosen */
  playOverloadAlarm() {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const start = t + i * 0.19;
      osc.frequency.setValueAtTime(210, start);
      osc.frequency.linearRampToValueAtTime(145, start + 0.15);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 620;
      gain.gain.setValueAtTime(1e-3, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.16);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.17);
    }
  }
  /** Success chime when audit passes or UI button clicks */
  playSuccessChime() {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    const t = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const s = t + idx * 0.07;
      osc.frequency.setValueAtTime(f, s);
      gain.gain.setValueAtTime(1e-3, s);
      gain.gain.linearRampToValueAtTime(0.15, s + 0.02);
      gain.gain.exponentialRampToValueAtTime(8e-4, s + 0.52);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(s);
      osc.stop(s + 0.55);
    });
  }
  playClick() {
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || this.mgr.isMuted()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(680, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.035);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.045);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.05);
  }
};

// src/specs.ts
var SOLID_ORDER = ["prism", "cylinder", "cone"];
var SOLID_SPECS = {
  prism: {
    id: "prism",
    name: "OBLIQUE SQUARE PRISM",
    baseArea: 16,
    perpHeight: 10,
    volumeFactor: 1,
    formulaLabel: "V = B \xB7 h",
    concreteDensity: 2.5,
    windTargetDeg: 28,
    windToleranceDeg: 6
  },
  cylinder: {
    id: "cylinder",
    name: "OBLIQUE CYLINDER",
    baseArea: 20,
    perpHeight: 12,
    volumeFactor: 1,
    formulaLabel: "V = B \xB7 h = \u03C0r\xB2h",
    concreteDensity: 2.5,
    windTargetDeg: -26,
    windToleranceDeg: 6
  },
  cone: {
    id: "cone",
    name: "OBLIQUE CONE",
    baseArea: 24,
    perpHeight: 12,
    volumeFactor: 1 / 3,
    formulaLabel: "V = \u2153 \xB7 B \xB7 h",
    concreteDensity: 2.5,
    windTargetDeg: 30,
    windToleranceDeg: 6
  }
};
function computeSlantHeight(perpHeight, shearDeg) {
  const rad = Math.abs(shearDeg) * Math.PI / 180;
  const horizontalShift = perpHeight * Math.tan(rad);
  return Math.hypot(perpHeight, horizontalShift);
}
function computeVolume(spec) {
  return spec.baseArea * spec.perpHeight * spec.volumeFactor;
}
function buildAuditChoices(spec, currentShearDeg) {
  const effectiveDeg = Math.abs(currentShearDeg) >= 14 ? currentShearDeg : spec.windTargetDeg;
  const slantUsed = Number(computeSlantHeight(spec.perpHeight, effectiveDeg).toFixed(1));
  const trueVolume = computeVolume(spec);
  const trueWeight = Math.round(trueVolume * spec.concreteDensity);
  const slantVolume = spec.baseArea * slantUsed * spec.volumeFactor;
  const slantWeight = Math.round(slantVolume * spec.concreteDensity);
  let thirdChoice;
  if (spec.id === "cone") {
    const noThirdWeight = Math.round(spec.baseArea * spec.perpHeight * spec.concreteDensity);
    thirdChoice = {
      id: "factor",
      label: `${noThirdWeight} t  (B \xB7 h \xD7 ${spec.concreteDensity} t/m\xB3 \u2014 forgot \u2153)`,
      kind: "factor_trap",
      weightTons: noThirdWeight,
      explanation: `Too heavy! A cone holds \u2153 of a cylinder with the same base and height (V = \u2153\xB7B\xB7h = ${trueVolume} m\xB3).`
    };
  } else {
    const halfWeight = Math.round(trueWeight * 0.5);
    thirdChoice = {
      id: "factor",
      label: `${halfWeight} t  (\xBD \xB7 B \xB7 h \xD7 ${spec.concreteDensity} t/m\xB3)`,
      kind: "factor_trap",
      weightTons: halfWeight,
      explanation: `Underestimated! Prisms and cylinders use V = B \xB7 h (no \xBD factor), giving ${trueVolume} m\xB3 and ${trueWeight} t.`
    };
  }
  const correctChoice = {
    id: "correct",
    label: `${trueWeight} t  (${spec.formulaLabel} using h = ${spec.perpHeight} m)`,
    kind: "correct",
    weightTons: trueWeight,
    explanation: `Exact! By Cavalieri's Principle, true volume uses perpendicular height h = ${spec.perpHeight} m \u2192 ${trueVolume} m\xB3 \xD7 ${spec.concreteDensity} t/m\xB3 = ${trueWeight} t.`
  };
  const slantChoice = {
    id: "slant",
    label: `${slantWeight} t  (using Slant Height l = ${slantUsed} m)`,
    kind: "slant_trap",
    weightTons: slantWeight,
    explanation: `OVERLOAD! Using Slant Height l = ${slantUsed} m overestimated concrete by +${slantWeight - trueWeight} t. Always use Perpendicular Height h = ${spec.perpHeight} m!`
  };
  const choices = spec.id === "prism" ? [slantChoice, correctChoice, thirdChoice] : spec.id === "cylinder" ? [thirdChoice, slantChoice, correctChoice] : [correctChoice, slantChoice, thirdChoice];
  return { slantUsed, trueVolume, trueWeight, choices };
}

// src/hud.ts
var LabHud = class {
  titleOverlay;
  btnStart;
  hudRoot;
  summaryOverlay;
  summaryText;
  tabButtons;
  objPhase;
  windReadout;
  objText;
  scoreVal;
  btnMute;
  solidTitle;
  valBase;
  valHeight;
  valSlant;
  valVolRight;
  valVolOblique;
  formulaText;
  stressPct;
  stressFill;
  shearSlider;
  shearDegVal;
  targetDegVal;
  targetBand;
  btnPour;
  btnAudit;
  challengePanel;
  challengePrompt;
  challengeChoices;
  challengeFeedback;
  auditOpen = false;
  activeChoices = [];
  cb;
  constructor(cb) {
    this.cb = cb;
    this.titleOverlay = document.getElementById("title-overlay");
    this.btnStart = document.getElementById("btn-start");
    this.hudRoot = document.getElementById("hud");
    this.summaryOverlay = document.getElementById("summary-overlay");
    this.summaryText = document.getElementById("summary-text");
    this.tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
    this.objPhase = document.getElementById("obj-phase");
    this.windReadout = document.getElementById("wind-readout");
    this.objText = document.getElementById("obj-text");
    this.scoreVal = document.getElementById("score-val");
    this.btnMute = document.getElementById("btn-mute");
    this.solidTitle = document.getElementById("solid-title");
    this.valBase = document.getElementById("val-base");
    this.valHeight = document.getElementById("val-height");
    this.valSlant = document.getElementById("val-slant");
    this.valVolRight = document.getElementById("val-vol-right");
    this.valVolOblique = document.getElementById("val-vol-oblique");
    this.formulaText = document.getElementById("formula-text");
    this.stressPct = document.getElementById("stress-pct");
    this.stressFill = document.getElementById("stress-fill");
    this.shearSlider = document.getElementById("shear-slider");
    this.shearDegVal = document.getElementById("shear-deg-val");
    this.targetDegVal = document.getElementById("target-deg-val");
    this.targetBand = document.getElementById("target-band");
    this.btnPour = document.getElementById("btn-pour");
    this.btnAudit = document.getElementById("btn-audit");
    this.challengePanel = document.getElementById("challenge-panel");
    this.challengePrompt = document.getElementById("challenge-prompt");
    this.challengeChoices = document.getElementById("challenge-choices");
    this.challengeFeedback = document.getElementById("challenge-feedback");
    this.bindEvents();
  }
  bindEvents() {
    this.btnStart.addEventListener("click", () => this.cb.onStart());
    this.tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const solid = btn.dataset.solid;
        if (solid) this.cb.onSelectSolid(solid);
      });
    });
    this.shearSlider.addEventListener("input", () => {
      this.cb.onShearInput(parseFloat(this.shearSlider.value));
    });
    this.btnPour.addEventListener("click", () => this.cb.onPour());
    this.btnAudit.addEventListener("click", () => this.cb.onToggleAudit());
    document.getElementById("btn-reset-cam").addEventListener("click", () => this.cb.onResetCam());
    this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
    document.getElementById("btn-freebuild").addEventListener("click", () => this.cb.onFreeBuild());
    document.getElementById("btn-replay").addEventListener("click", () => this.cb.onReplay());
  }
  setReady() {
    this.btnStart.disabled = false;
    this.btnStart.dataset.gate = "ready";
    this.btnStart.textContent = "ENTER STUDIO LAB";
  }
  setMuted(muted) {
    this.btnMute.textContent = muted ? "MUTE" : "SFX";
  }
  openAuditCard(solid, currentShearDeg) {
    const spec = SOLID_SPECS[solid];
    const { slantUsed, choices } = buildAuditChoices(spec, currentShearDeg);
    this.activeChoices = choices;
    this.auditOpen = true;
    this.challengePanel.classList.add("visible");
    this.challengeFeedback.className = "challenge-feedback";
    this.challengeFeedback.textContent = "";
    this.challengePrompt.innerHTML = `Concrete density: <strong>${spec.concreteDensity} t/m\xB3</strong>.<br/>Base Area <strong>B = ${spec.baseArea} m\xB2</strong>, Perp. Height <strong>h = ${spec.perpHeight} m</strong>, Slant Height <strong>l = ${slantUsed} m</strong>.<br/>Select the true structural concrete weight:`;
    this.challengeChoices.innerHTML = "";
    choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = choice.label;
      btn.addEventListener("click", () => {
        this.cb.onSubmitChoice(choice);
      });
      this.challengeChoices.appendChild(btn);
    });
  }
  showAuditFeedback(choice) {
    const buttons = Array.from(this.challengeChoices.querySelectorAll(".choice-btn"));
    buttons.forEach((btn, idx) => {
      const item = this.activeChoices[idx];
      if (!item) return;
      if (item.id === choice.id) {
        btn.classList.add(choice.kind === "correct" ? "correct" : "wrong");
      }
    });
    this.challengeFeedback.className = `challenge-feedback ${choice.kind === "correct" ? "ok" : "warn"}`;
    this.challengeFeedback.textContent = choice.explanation;
  }
  closeAuditCard() {
    this.auditOpen = false;
    this.challengePanel.classList.remove("visible");
  }
  isAuditOpen() {
    return this.auditOpen;
  }
  sync(state) {
    const isTitle = state.screen === "title";
    const isSummary = state.screen === "gameover";
    this.titleOverlay.classList.toggle("hidden", !isTitle);
    this.hudRoot.classList.toggle("hidden", isTitle);
    this.summaryOverlay.classList.toggle("visible", isSummary);
    if (isSummary) {
      this.summaryText.textContent = `Final Architect Score: ${state.score}. You proved Cavalieri's Principle across Prisms, Cylinders, and Cones\u2014horizontal shearing changes slant height l, never perpendicular height h or volume V!`;
    }
    const spec = SOLID_SPECS[state.solid];
    const slant = computeSlantHeight(spec.perpHeight, state.shearDeg);
    const vol = computeVolume(spec);
    this.tabButtons.forEach((btn) => {
      const id = btn.dataset.solid;
      btn.classList.toggle("active", id === state.solid);
      btn.classList.toggle("done", state.completedSolids.includes(id));
    });
    this.scoreVal.textContent = String(state.score);
    const windDirLabel = spec.windTargetDeg >= 0 ? "RIGHT" : "LEFT";
    this.windReadout.textContent = `GALE: ${Math.abs(spec.windTargetDeg)}\xB0 ${windDirLabel}`;
    const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
    const dragHint = isCoarse ? "Drag tower or slider" : "Drag oblique tower or slider";
    if (state.phase === "wind") {
      this.objPhase.textContent = "PHASE 1 / 3 \u2022 WIND DEFLECTION";
      this.objText.textContent = `${dragHint} to lean ${Math.abs(spec.windTargetDeg)}\xB0 ${windDirLabel} so acrylic slabs glow cool cyan.`;
    } else if (state.phase === "pour") {
      this.objPhase.textContent = "PHASE 2 / 3 \u2022 CAVALIERI LIQUID PROOF";
      this.objText.textContent = "Wind stabilized! Tap POUR LIQUID to fill both solids and prove equal volume.";
    } else if (state.phase === "audit") {
      this.objPhase.textContent = "PHASE 3 / 3 \u2022 CONCRETE WEIGHT AUDIT";
      this.objText.textContent = "Volumes match! Open WEIGHT AUDIT and calculate weight using perpendicular height h.";
    } else {
      this.objPhase.textContent = "BLUEPRINT CERTIFIED \u2022 FREE EXPERIMENT";
      this.objText.textContent = "Solid certified! Shear freely, re-pour fluid, or switch to the next solid tab.";
    }
    this.solidTitle.textContent = spec.name;
    this.valBase.textContent = `${spec.baseArea.toFixed(1)} m\xB2`;
    this.valHeight.textContent = `${spec.perpHeight.toFixed(1)} m`;
    this.valSlant.textContent = `${slant.toFixed(1)} m`;
    const filledVol = vol * (state.liquidLevel > 0.02 ? state.liquidLevel : 1);
    this.valVolRight.textContent = `${filledVol.toFixed(1)} m\xB3`;
    this.valVolOblique.textContent = `${filledVol.toFixed(1)} m\xB3`;
    if (spec.id === "cone") {
      this.formulaText.textContent = `V = \u2153\xB7B\xB7h = \u2153\xD7${spec.baseArea}\xD7${spec.perpHeight} = ${vol.toFixed(0)} m\xB3`;
    } else {
      this.formulaText.textContent = `V = B\xB7h = ${spec.baseArea}\xD7${spec.perpHeight} = ${vol.toFixed(0)} m\xB3`;
    }
    const stressVal = Math.max(state.windStress, state.overloadFlash);
    const pct = Math.round(stressVal * 100);
    this.stressFill.style.width = `${Math.max(8, pct)}%`;
    if (state.overloadFlash > 0.15) {
      this.stressPct.textContent = "OVERLOAD!";
      this.stressPct.className = "metric-val amber";
      this.stressFill.style.background = "linear-gradient(90deg, #ff5522, #ff2200)";
    } else if (stressVal > 0.45) {
      this.stressPct.textContent = `HIGH (${pct}%)`;
      this.stressPct.className = "metric-val amber";
      this.stressFill.style.background = "linear-gradient(90deg, #ffaa33, #ff5522)";
    } else {
      this.stressPct.textContent = "STABLE";
      this.stressPct.className = "metric-val cyan";
      this.stressFill.style.background = "linear-gradient(90deg, #3be4ff, #4ef2a1)";
    }
    const roundedShear = Math.round(state.shearDeg * 10) / 10;
    if (document.activeElement !== this.shearSlider) {
      this.shearSlider.value = String(roundedShear);
    }
    const sign = roundedShear > 0 ? "+" : "";
    this.shearDegVal.textContent = `${sign}${roundedShear.toFixed(0)}\xB0`;
    const lo = spec.windTargetDeg - spec.windToleranceDeg;
    const hi = spec.windTargetDeg + spec.windToleranceDeg;
    this.targetDegVal.textContent = `TARGET: ${lo > 0 ? "+" : ""}${lo}\xB0 to ${hi > 0 ? "+" : ""}${hi}\xB0`;
    const leftPct = (lo + 40) / 80 * 100;
    const widthPct = (hi - lo) / 80 * 100;
    this.targetBand.style.left = `${leftPct}%`;
    this.targetBand.style.width = `${widthPct}%`;
    this.btnPour.classList.toggle("highlight", state.phase === "pour");
    this.btnPour.textContent = state.liquidLevel > 0.98 ? "RE-POUR LIQUID" : "POUR LIQUID";
    this.btnAudit.classList.toggle("highlight", state.phase === "audit");
  }
};

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/studioScene.ts
import * as THREE3 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// src/towers.ts
import * as THREE2 from "three";
var SLAB_COUNT = 18;
var TOWER_VISUAL_HEIGHT = 4.2;
var TOWER_BASE_Y = 0.45;
var RIGHT_TOWER_X = -2.85;
var OBLIQUE_TOWER_X = 2.55;
var CavalieriTowers = class {
  root = new THREE2.Group();
  obliqueHitTargets = [];
  dragHandle;
  rightAssembly;
  obliqueAssembly;
  currentSolid = "prism";
  // Shared materials (mutated via uniforms/colors, never toggling transparent/needsUpdate)
  rightAcrylicMat;
  obliqueAcrylicMat;
  rightEdgeMat;
  obliqueEdgeMat;
  liquidMat;
  handleMat;
  // 3D Measurement Laser Guides (Perpendicular Height h vs Slant Height l)
  perpLine;
  perpFootMarker;
  slantLine;
  rightHeightLine;
  topLevelBeam;
  // Cached geometries per solid type so switching is instant and leak-free
  slabGeos;
  edgeGeos;
  liquidGeos;
  cyanColor = new THREE2.Color(2876415);
  coolGlassColor = new THREE2.Color(8972031);
  stressOrange = new THREE2.Color(16737314);
  overloadRed = new THREE2.Color(16724756);
  tmpColor = new THREE2.Color();
  constructor() {
    this.rightAcrylicMat = new THREE2.MeshPhysicalMaterial({
      color: 10284287,
      emissive: 740454,
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });
    this.obliqueAcrylicMat = new THREE2.MeshPhysicalMaterial({
      color: 7789813,
      emissive: 676718,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    this.rightEdgeMat = new THREE2.LineBasicMaterial({
      color: 6020351,
      transparent: true,
      opacity: 0.68
    });
    this.obliqueEdgeMat = new THREE2.LineBasicMaterial({
      color: 3926271,
      transparent: true,
      opacity: 0.92
    });
    this.liquidMat = new THREE2.MeshStandardMaterial({
      color: 571616,
      emissive: 556968,
      emissiveIntensity: 0.36,
      roughness: 0.18,
      metalness: 0.08,
      transparent: true,
      opacity: 0.72
    });
    this.handleMat = new THREE2.MeshStandardMaterial({
      color: 5174015,
      emissive: 2283007,
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.35
    });
    this.slabGeos = {
      prism: this.buildSlabGeometries("prism", 1),
      cylinder: this.buildSlabGeometries("cylinder", 1),
      cone: this.buildSlabGeometries("cone", 1)
    };
    this.edgeGeos = {
      prism: this.slabGeos.prism.map((g) => new THREE2.EdgesGeometry(g, 24)),
      cylinder: this.slabGeos.cylinder.map((g) => new THREE2.EdgesGeometry(g, 28)),
      cone: this.slabGeos.cone.map((g) => new THREE2.EdgesGeometry(g, 28))
    };
    this.liquidGeos = {
      prism: this.buildSlabGeometries("prism", 0.84),
      cylinder: this.buildSlabGeometries("cylinder", 0.84),
      cone: this.buildSlabGeometries("cone", 0.84)
    };
    this.rightAssembly = this.createAssembly(RIGHT_TOWER_X, false);
    this.obliqueAssembly = this.createAssembly(OBLIQUE_TOWER_X, true);
    this.root.add(this.rightAssembly.group, this.obliqueAssembly.group);
    const handleGeo = new THREE2.TorusGeometry(0.42, 0.055, 14, 32);
    this.dragHandle = new THREE2.Mesh(handleGeo, this.handleMat);
    this.dragHandle.rotation.x = Math.PI / 2;
    this.dragHandle.position.set(OBLIQUE_TOWER_X, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT + 0.28, 0);
    this.dragHandle.userData.isObliqueHandle = true;
    this.root.add(this.dragHandle);
    this.obliqueHitTargets.push(this.dragHandle);
    const perpMat = new THREE2.LineBasicMaterial({ color: 3992831 });
    const slantMat = new THREE2.LineBasicMaterial({ color: 16757575 });
    const levelMat = new THREE2.LineDashedMaterial({
      color: 7133439,
      dashSize: 0.18,
      gapSize: 0.12,
      transparent: true,
      opacity: 0.65
    });
    this.perpLine = new THREE2.Line(new THREE2.BufferGeometry().setFromPoints([new THREE2.Vector3(), new THREE2.Vector3()]), perpMat);
    this.perpFootMarker = new THREE2.Line(new THREE2.BufferGeometry().setFromPoints([new THREE2.Vector3(), new THREE2.Vector3(), new THREE2.Vector3()]), perpMat);
    this.slantLine = new THREE2.Line(new THREE2.BufferGeometry().setFromPoints([new THREE2.Vector3(), new THREE2.Vector3()]), slantMat);
    this.rightHeightLine = new THREE2.Line(
      new THREE2.BufferGeometry().setFromPoints([
        new THREE2.Vector3(RIGHT_TOWER_X - 1.32, TOWER_BASE_Y, 0),
        new THREE2.Vector3(RIGHT_TOWER_X - 1.32, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT, 0)
      ]),
      perpMat
    );
    this.topLevelBeam = new THREE2.Line(
      new THREE2.BufferGeometry().setFromPoints([
        new THREE2.Vector3(RIGHT_TOWER_X, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT + 0.04, 0),
        new THREE2.Vector3(OBLIQUE_TOWER_X, TOWER_BASE_Y + TOWER_VISUAL_HEIGHT + 0.04, 0)
      ]),
      levelMat
    );
    this.topLevelBeam.computeLineDistances();
    this.root.add(
      this.perpLine,
      this.perpFootMarker,
      this.slantLine,
      this.rightHeightLine,
      this.topLevelBeam
    );
    this.setSolid("prism");
    this.updateVisuals(0, 0, 0, 0, 0);
  }
  buildSlabGeometries(solid, scaleXZ) {
    const slabH = TOWER_VISUAL_HEIGHT / SLAB_COUNT * 0.84;
    const geos = [];
    for (let i = 0; i < SLAB_COUNT; i++) {
      const t = i / (SLAB_COUNT - 1);
      if (solid === "prism") {
        const w = 1.62 * scaleXZ;
        geos.push(new THREE2.BoxGeometry(w, slabH, w));
      } else if (solid === "cylinder") {
        const r = 0.92 * scaleXZ;
        geos.push(new THREE2.CylinderGeometry(r, r, slabH, 32));
      } else {
        const rBottom = Math.max(0.09, 1.05 * (1 - t * 0.9)) * scaleXZ;
        const rTop = Math.max(0.06, 1.05 * (1 - Math.min(1, (i + 1) / SLAB_COUNT) * 0.9)) * scaleXZ;
        geos.push(new THREE2.CylinderGeometry(rTop, rBottom, slabH, 32));
      }
    }
    return geos;
  }
  createAssembly(xPos, isOblique) {
    const group = new THREE2.Group();
    group.position.set(xPos, TOWER_BASE_Y, 0);
    const slabs = [];
    const edges = [];
    const liquidSlabs = [];
    const slabStep = TOWER_VISUAL_HEIGHT / SLAB_COUNT;
    for (let i = 0; i < SLAB_COUNT; i++) {
      const y = (i + 0.5) * slabStep;
      const mesh = new THREE2.Mesh(
        this.slabGeos.prism[i],
        isOblique ? this.obliqueAcrylicMat : this.rightAcrylicMat
      );
      mesh.position.set(0, y, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.isObliqueSlab = isOblique;
      group.add(mesh);
      slabs.push(mesh);
      if (isOblique) {
        this.obliqueHitTargets.push(mesh);
      }
      const line = new THREE2.LineSegments(
        this.edgeGeos.prism[i],
        isOblique ? this.obliqueEdgeMat : this.rightEdgeMat
      );
      line.position.set(0, y, 0);
      group.add(line);
      edges.push(line);
      const liq = new THREE2.Mesh(this.liquidGeos.prism[i], this.liquidMat);
      liq.position.set(0, y, 0);
      liq.scale.set(1, 1e-3, 1);
      liq.visible = false;
      group.add(liq);
      liquidSlabs.push(liq);
    }
    return { group, slabs, edges, liquidSlabs };
  }
  setSolid(solid) {
    this.currentSolid = solid;
    const applyTo = (asm) => {
      for (let i = 0; i < SLAB_COUNT; i++) {
        asm.slabs[i].geometry = this.slabGeos[solid][i];
        asm.edges[i].geometry = this.edgeGeos[solid][i];
        asm.liquidSlabs[i].geometry = this.liquidGeos[solid][i];
      }
    };
    applyTo(this.rightAssembly);
    applyTo(this.obliqueAssembly);
  }
  getSolid() {
    return this.currentSolid;
  }
  updateVisuals(shearDeg, windStress, liquidLevel, overloadFlash, timeSec) {
    const shearRad = shearDeg * Math.PI / 180;
    const maxShift = Math.tan(shearRad) * TOWER_VISUAL_HEIGHT;
    const slabStep = TOWER_VISUAL_HEIGHT / SLAB_COUNT;
    const visualStress = Math.min(1, Math.max(windStress, overloadFlash));
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * (overloadFlash > 0.1 ? 18 : 9));
    const jitterAmp = visualStress > 0.35 ? (visualStress - 0.35) * 0.065 : 0;
    const glowColor = overloadFlash > 0.2 ? this.overloadRed : this.stressOrange;
    this.tmpColor.copy(this.coolGlassColor).lerp(glowColor, visualStress * (0.65 + 0.35 * pulse));
    this.obliqueAcrylicMat.color.copy(this.tmpColor);
    this.tmpColor.copy(this.cyanColor).lerp(glowColor, visualStress);
    this.obliqueAcrylicMat.emissive.copy(this.tmpColor);
    this.obliqueAcrylicMat.emissiveIntensity = 0.24 + visualStress * (0.48 + 0.28 * pulse);
    this.obliqueEdgeMat.color.copy(this.tmpColor);
    this.handleMat.color.copy(this.tmpColor);
    this.handleMat.emissive.copy(this.tmpColor);
    for (let i = 0; i < SLAB_COUNT; i++) {
      const frac = i / (SLAB_COUNT - 1);
      const y = (i + 0.5) * slabStep;
      const vibX = jitterAmp * Math.sin(timeSec * 42 + i * 1.3);
      const vibZ = jitterAmp * 0.5 * Math.cos(timeSec * 37 + i * 1.7);
      const xShift = frac * maxShift;
      const twistY = this.currentSolid === "prism" ? frac * shearRad * 0.25 : 0;
      const obSlab = this.obliqueAssembly.slabs[i];
      const obEdge = this.obliqueAssembly.edges[i];
      const obLiq = this.obliqueAssembly.liquidSlabs[i];
      obSlab.position.set(xShift + vibX, y, vibZ);
      obSlab.rotation.y = twistY;
      obEdge.position.set(xShift + vibX, y, vibZ);
      obEdge.rotation.y = twistY;
      obLiq.position.set(xShift + vibX, y, vibZ);
      obLiq.rotation.y = twistY;
      const slabFill = Math.max(0, Math.min(1, liquidLevel * SLAB_COUNT - i));
      const showLiq = slabFill > 0.01;
      const rLiq = this.rightAssembly.liquidSlabs[i];
      rLiq.visible = showLiq;
      obLiq.visible = showLiq;
      if (showLiq) {
        rLiq.scale.set(1, slabFill, 1);
        obLiq.scale.set(1, slabFill, 1);
      }
    }
    const topX = OBLIQUE_TOWER_X + maxShift;
    const topY = TOWER_BASE_Y + TOWER_VISUAL_HEIGHT;
    this.dragHandle.position.set(topX, topY + 0.3 + Math.sin(timeSec * 3.2) * 0.04, 0);
    const perpPos = this.perpLine.geometry.attributes.position;
    perpPos.setXYZ(0, topX, topY, 0.02);
    perpPos.setXYZ(1, topX, TOWER_BASE_Y, 0.02);
    perpPos.needsUpdate = true;
    const footSign = maxShift >= 0 ? -1 : 1;
    const footPos = this.perpFootMarker.geometry.attributes.position;
    footPos.setXYZ(0, topX + footSign * 0.28, TOWER_BASE_Y, 0.02);
    footPos.setXYZ(1, topX + footSign * 0.28, TOWER_BASE_Y + 0.28, 0.02);
    footPos.setXYZ(2, topX, TOWER_BASE_Y + 0.28, 0.02);
    footPos.needsUpdate = true;
    const slantPos = this.slantLine.geometry.attributes.position;
    slantPos.setXYZ(0, OBLIQUE_TOWER_X, TOWER_BASE_Y, 0.96);
    slantPos.setXYZ(1, topX, topY, 0.96);
    slantPos.needsUpdate = true;
    const beamPos = this.topLevelBeam.geometry.attributes.position;
    beamPos.setXYZ(0, RIGHT_TOWER_X, topY + 0.04, 0);
    beamPos.setXYZ(1, topX, topY + 0.04, 0);
    beamPos.needsUpdate = true;
    this.topLevelBeam.computeLineDistances();
  }
};

// src/studioScene.ts
var StudioScene = class {
  renderer;
  scene;
  camera;
  controls;
  composer;
  windTurbineGroup = new THREE3.Group();
  loadedTextures = [];
  bloomPass;
  pmremGenerator;
  envRT;
  constructor(canvas) {
    this.renderer = new THREE3.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE3.SRGBColorSpace;
    this.renderer.toneMapping = THREE3.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE3.PCFShadowMap;
    this.scene = new THREE3.Scene();
    this.scene.background = new THREE3.Color(857636);
    this.scene.fog = new THREE3.FogExp2(857636, 0.028);
    this.pmremGenerator = new THREE3.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.55;
    this.camera = new THREE3.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
    this.camera.position.set(0.1, 4.9, 11.4);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 2.35, 0);
    this.controls.minDistance = 6.2;
    this.controls.maxDistance = 19;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.enablePan = false;
    this.controls.update();
    this.setupLighting();
    this.setupStudioFloor();
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE3.Vector2(Math.max(1, window.innerWidth * 0.5), Math.max(1, window.innerHeight * 0.5)),
      0.32,
      0.45,
      0.78
    );
    const outputPass = new OutputPass();
    this.composer.addPass(renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(outputPass);
    this.resize(window.innerWidth, window.innerHeight);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  setupLighting() {
    const hemi = new THREE3.HemisphereLight(13363455, 1714236, 1.55);
    this.scene.add(hemi);
    const key = new THREE3.DirectionalLight(15923455, 2.6);
    key.position.set(6.5, 12.5, 8.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 32;
    const d = 10;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -5e-4;
    this.scene.add(key);
    const rim = new THREE3.DirectionalLight(4380415, 1.15);
    rim.position.set(-8, 6, -7.5);
    this.scene.add(rim);
  }
  setupStudioFloor() {
    const texLoader = new THREE3.TextureLoader();
    const slateTex = texLoader.load("assets/textures/studio_slate.jpg");
    slateTex.colorSpace = THREE3.SRGBColorSpace;
    slateTex.wrapS = THREE3.RepeatWrapping;
    slateTex.wrapT = THREE3.RepeatWrapping;
    slateTex.repeat.set(8, 8);
    this.loadedTextures.push(slateTex);
    const floorGeo = new THREE3.PlaneGeometry(46, 46);
    const floorMat = new THREE3.MeshStandardMaterial({
      map: slateTex,
      color: 6454425,
      roughness: 0.72,
      metalness: 0.14
    });
    const floor = new THREE3.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const grid = new THREE3.GridHelper(32, 32, 2976146, 1782604);
    grid.position.y = 0.012;
    this.scene.add(grid);
  }
  async loadStudioProps() {
    const loader = new GLTFLoader();
    const loadOne = (url) => new Promise((resolve, reject) => {
      loader.load(url, (gltf) => resolve(gltf.scene), void 0, reject);
    });
    const [pedestalTemplate, turbineScene, tankScene] = await Promise.all([
      loadOne("assets/models/pedestal.glb"),
      loadOne("assets/models/wind_turbine.glb"),
      loadOne("assets/models/fluid_tank.glb")
    ]);
    const prepShadows = (root) => {
      root.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
    };
    const leftPedestal = pedestalTemplate.clone(true);
    leftPedestal.position.set(RIGHT_TOWER_X, 0, 0);
    prepShadows(leftPedestal);
    this.scene.add(leftPedestal);
    const rightPedestal = pedestalTemplate.clone(true);
    rightPedestal.position.set(OBLIQUE_TOWER_X, 0, 0);
    prepShadows(rightPedestal);
    this.scene.add(rightPedestal);
    prepShadows(turbineScene);
    this.windTurbineGroup.add(turbineScene);
    this.windTurbineGroup.position.set(OBLIQUE_TOWER_X + 4.3, 0, 0);
    this.windTurbineGroup.rotation.y = Math.PI;
    this.scene.add(this.windTurbineGroup);
    prepShadows(tankScene);
    tankScene.position.set(RIGHT_TOWER_X - 2.95, 0, -1.65);
    this.scene.add(tankScene);
  }
  setWindDirection(targetDeg) {
    if (targetDeg >= 0) {
      this.windTurbineGroup.position.set(OBLIQUE_TOWER_X + 4.35, 0, -1.65);
      this.windTurbineGroup.rotation.y = Math.PI - 0.35;
    } else {
      this.windTurbineGroup.position.set(OBLIQUE_TOWER_X + 4.35, 0, 0.35);
      this.windTurbineGroup.rotation.y = Math.PI + 0.18;
    }
  }
  resetCamera() {
    this.camera.position.set(0.1, 4.9, 11.4);
    this.controls.target.set(0, 2.35, 0);
    this.controls.update();
  }
  resize(width, height) {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1.35 ? 49 : 42;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.max(1, w * 0.5), Math.max(1, h * 0.5));
  }
  render() {
    this.controls.update();
    this.composer.render();
  }
};

// src/wind.ts
import * as THREE4 from "three";
var WindField = class {
  root = new THREE4.Group();
  streams = [];
  streamMat;
  cyan = new THREE4.Color(4386047);
  orange = new THREE4.Color(16742195);
  tmpColor = new THREE4.Color();
  constructor() {
    this.streamMat = new THREE4.MeshBasicMaterial({
      color: 4386047,
      transparent: true,
      opacity: 0.58,
      depthWrite: false
    });
    const count = 26;
    for (let i = 0; i < count; i++) {
      const length = 1.1 + i % 4 * 0.35;
      const geo = new THREE4.BoxGeometry(length, 0.032, 0.032);
      const mesh = new THREE4.Mesh(geo, this.streamMat);
      const baseY = TOWER_BASE_Y + 0.35 + i * 0.41 % (TOWER_VISUAL_HEIGHT - 0.4);
      const baseZ = (i % 7 - 3) * 0.48;
      this.root.add(mesh);
      this.streams.push({
        mesh,
        baseY,
        baseZ,
        speed: 4.8 + i % 5 * 0.75,
        phase: i / count * 10,
        length
      });
    }
  }
  update(dt, targetDeg, shearDeg, stress) {
    const dir = targetDeg >= 0 ? 1 : -1;
    const shearRad = shearDeg * Math.PI / 180;
    this.tmpColor.copy(this.cyan).lerp(this.orange, Math.min(1, stress * 1.15));
    this.streamMat.color.copy(this.tmpColor);
    this.streamMat.opacity = 0.38 + 0.36 * Math.min(1, stress + 0.35);
    const span = 9.5;
    for (const s of this.streams) {
      s.phase = (s.phase + dt * s.speed) % span;
      const localX = -span * 0.5 + s.phase;
      const worldX = OBLIQUE_TOWER_X + localX * dir;
      const dx = worldX - OBLIQUE_TOWER_X;
      const nearTower = Math.exp(-(dx * dx) / 3.2);
      const deflectZ = nearTower * (s.baseZ >= 0 ? 0.55 : -0.55) * (1 - stress * 0.4);
      const turbulenceY = nearTower * stress * Math.sin(s.phase * 7.5 + s.baseY * 4) * 0.24;
      s.mesh.position.set(worldX, s.baseY + turbulenceY, s.baseZ + deflectZ);
      s.mesh.rotation.z = nearTower * (stress < 0.35 ? shearRad * 0.28 : 0);
      s.mesh.scale.x = 0.7 + 0.5 * Math.sin(s.phase / span * Math.PI);
    }
  }
};

// src/main.ts
var SAVE_KEY = "oblique_skyline_lab_v1";
var ObliqueSkylineLab = class {
  canvas;
  studio;
  towers;
  wind;
  audio;
  hud;
  timer = new THREE5.Timer();
  elapsedSec = 0;
  paused = false;
  // Core simulation state
  state = {
    screen: "title",
    score: 0,
    lives: 3,
    solid: "prism",
    phase: "wind",
    shearDeg: 0,
    targetDeg: SOLID_SPECS.prism.windTargetDeg,
    windStress: 0.72,
    windLocked: false,
    liquidLevel: 0,
    pourCompleted: false,
    completedSolids: [],
    overloadFlash: 0,
    player: { x: OBLIQUE_TOWER_X, y: 2.35, z: 0 }
  };
  windHoldTimer = 0;
  pouring = false;
  freeBuildMode = false;
  bestScore = 0;
  // Pointer drag state for direct 3D slab shearing
  raycaster = new THREE5.Raycaster();
  pointerNdc = new THREE5.Vector2();
  draggingTower = false;
  dragStartX = 0;
  dragStartShear = 0;
  // Keyboard state
  keys = /* @__PURE__ */ new Set();
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.studio = new StudioScene(this.canvas);
    this.towers = new CavalieriTowers();
    this.wind = new WindField();
    this.audio = new LabAudio();
    this.studio.scene.add(this.towers.root, this.wind.root);
    this.studio.setWindDirection(this.state.targetDeg);
    this.hud = new LabHud({
      onStart: () => this.startLab(),
      onSelectSolid: (solid) => this.selectSolid(solid),
      onShearInput: (deg) => this.setShear(deg, true),
      onPour: () => this.triggerPour(),
      onToggleAudit: () => this.toggleAudit(),
      onSubmitChoice: (choice) => this.handleAuditChoice(choice),
      onResetCam: () => {
        this.audio.playClick();
        this.studio.resetCamera();
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.hud.setMuted(muted);
      },
      onFreeBuild: () => {
        this.audio.playClick();
        this.freeBuildMode = true;
        this.state.screen = "playing";
        this.hud.sync(this.state);
      },
      onReplay: () => {
        this.audio.playClick();
        this.resetFullLab();
      }
    });
    this.bindInputs();
    this.registerGameHandle();
    void this.boot();
  }
  async boot() {
    const [, , saved] = await Promise.all([
      this.studio.loadStudioProps(),
      this.audio.preload(),
      loadState(SAVE_KEY, { bestScore: 0, completedSolids: [] })
    ]);
    this.bestScore = saved.bestScore || 0;
    this.hud.setMuted(this.audio.isMuted());
    await warmupShaders({
      renderer: this.studio.renderer,
      scene: this.studio.scene,
      camera: this.studio.camera,
      composer: this.studio.composer,
      textures: this.studio.loadedTextures
    });
    this.hud.setReady();
    this.hud.sync(this.state);
    this.loop(performance.now());
  }
  bindInputs() {
    window.addEventListener("resize", () => {
      this.studio.resize(window.innerWidth, window.innerHeight);
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      if (this.state.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNdc.x = (e.clientX - rect.left) / rect.width * 2 - 1;
      this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNdc, this.studio.camera);
      const hits = this.raycaster.intersectObjects(this.towers.obliqueHitTargets, false);
      if (hits.length > 0) {
        this.draggingTower = true;
        this.dragStartX = e.clientX;
        this.dragStartShear = this.state.shearDeg;
        this.studio.controls.enabled = false;
        this.canvas.setPointerCapture(e.pointerId);
      }
    });
    this.canvas.addEventListener("pointermove", (e) => {
      if (!this.draggingTower) return;
      const dx = e.clientX - this.dragStartX;
      const nextShear = this.dragStartShear + dx * 0.22;
      this.setShear(nextShear, true);
    });
    const endDrag = (e) => {
      if (!this.draggingTower) return;
      this.draggingTower = false;
      this.studio.controls.enabled = true;
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
      if (this.state.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        this.triggerPour();
      } else if (e.code === "Digit1") {
        this.selectSolid("prism");
      } else if (e.code === "Digit2") {
        this.selectSolid("cylinder");
      } else if (e.code === "Digit3") {
        this.selectSolid("cone");
      } else if (e.code === "KeyR") {
        this.studio.resetCamera();
      } else if (e.code === "KeyM") {
        const muted = this.audio.toggleMute();
        this.hud.setMuted(muted);
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
  }
  startLab() {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.state.screen = "playing";
    this.hud.sync(this.state);
  }
  resetFullLab() {
    this.freeBuildMode = false;
    this.state.score = 0;
    this.state.lives = 3;
    this.state.completedSolids = [];
    this.state.screen = "playing";
    this.selectSolid("prism", false);
  }
  selectSolid(solid, playSfx = true) {
    if (playSfx) this.audio.playClick();
    const spec = SOLID_SPECS[solid];
    this.state.solid = solid;
    this.state.targetDeg = spec.windTargetDeg;
    this.state.shearDeg = 0;
    this.state.liquidLevel = 0;
    this.state.pourCompleted = false;
    this.state.windLocked = this.state.completedSolids.includes(solid);
    this.state.phase = this.state.completedSolids.includes(solid) ? "certified" : "wind";
    this.state.overloadFlash = 0;
    this.pouring = false;
    this.windHoldTimer = 0;
    this.hud.closeAuditCard();
    this.towers.setSolid(solid);
    this.studio.setWindDirection(spec.windTargetDeg);
    this.hud.sync(this.state);
  }
  setShear(deg, fromUser = false) {
    const clamped = Math.max(-40, Math.min(40, deg));
    if (fromUser && Math.abs(clamped - this.state.shearDeg) >= 1.2) {
      this.audio.playSlabSlide(clamped / 40);
    }
    this.state.shearDeg = clamped;
    this.state.player.x = OBLIQUE_TOWER_X + Math.tan(clamped * Math.PI / 180) * 2.1;
  }
  triggerPour() {
    if (this.state.screen !== "playing") return;
    this.audio.unlockAndStartBgm();
    this.audio.playLiquidPour();
    this.state.liquidLevel = 0.01;
    this.pouring = true;
  }
  toggleAudit() {
    if (this.state.screen !== "playing") return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    if (this.hud.isAuditOpen()) {
      this.hud.closeAuditCard();
    } else {
      this.hud.openAuditCard(this.state.solid, this.state.shearDeg);
    }
  }
  handleAuditChoice(choice) {
    this.hud.showAuditFeedback(choice);
    if (choice.kind === "correct") {
      this.audio.playSuccessChime();
      if (!this.state.completedSolids.includes(this.state.solid)) {
        this.state.completedSolids.push(this.state.solid);
        this.state.score += 300;
        if (this.state.score > this.bestScore) {
          this.bestScore = this.state.score;
        }
        void saveState(SAVE_KEY, {
          bestScore: this.bestScore,
          completedSolids: this.state.completedSolids
        });
      }
      this.state.phase = "certified";
      this.hud.sync(this.state);
      window.setTimeout(() => {
        if (this.state.screen !== "playing") return;
        this.hud.closeAuditCard();
        const nextSolid = SOLID_ORDER.find((s) => !this.state.completedSolids.includes(s));
        if (nextSolid) {
          this.selectSolid(nextSolid, false);
        } else if (!this.freeBuildMode) {
          this.state.screen = "gameover";
          this.hud.sync(this.state);
        }
      }, 1500);
    } else {
      this.audio.playOverloadAlarm();
      this.state.overloadFlash = 1;
      this.state.lives = Math.max(1, this.state.lives - 1);
      if (navigator.vibrate) navigator.vibrate(45);
      this.hud.sync(this.state);
    }
  }
  pollGamepad(dt) {
    if (this.state.screen !== "playing" || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad) continue;
      const lx = pad.axes[0] ?? 0;
      if (Math.abs(lx) > 0.16) {
        this.setShear(this.state.shearDeg + lx * 42 * dt, true);
      }
      const rx = pad.axes[2] ?? 0;
      if (Math.abs(rx) > 0.2) {
        this.studio.camera.position.applyAxisAngle(new THREE5.Vector3(0, 1, 0), -rx * 1.4 * dt);
      }
      if (pad.buttons[0]?.pressed && !this.pouring && this.state.liquidLevel < 0.05) {
        this.triggerPour();
      }
      break;
    }
  }
  stepSim(dt) {
    this.elapsedSec += dt;
    if (this.state.screen === "title") {
      const demoShear = Math.sin(this.elapsedSec * 0.7) * 26;
      const demoLiq = 0.5 + 0.45 * Math.sin(this.elapsedSec * 0.55 - 0.8);
      this.towers.updateVisuals(demoShear, 0.12, demoLiq, 0, this.elapsedSec);
      this.wind.update(dt, 28, demoShear, 0.12);
      return;
    }
    let keyDir = 0;
    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) keyDir -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) keyDir += 1;
    if (keyDir !== 0) {
      this.setShear(this.state.shearDeg + keyDir * 38 * dt, true);
    }
    this.pollGamepad(dt);
    const spec = SOLID_SPECS[this.state.solid];
    const errDeg = Math.abs(this.state.shearDeg - spec.windTargetDeg);
    const inSweetSpot = errDeg <= spec.windToleranceDeg;
    const targetStress = inSweetSpot ? Math.max(0.05, errDeg / spec.windToleranceDeg * 0.22) : Math.min(1, 0.36 + (errDeg - spec.windToleranceDeg) / 36 * 0.64);
    this.state.windStress += (targetStress - this.state.windStress) * Math.min(1, dt * 6);
    if (this.state.windStress > 0.58) {
      this.audio.playStressPulse(this.state.windStress);
    }
    if (this.state.phase === "wind") {
      if (inSweetSpot) {
        this.windHoldTimer += dt;
        if (this.windHoldTimer >= 0.55) {
          this.state.windLocked = true;
          this.state.phase = "pour";
          this.state.score += 100;
          this.audio.playWindAligned();
          if (navigator.vibrate) navigator.vibrate(20);
        }
      } else {
        this.windHoldTimer = Math.max(0, this.windHoldTimer - dt * 1.5);
      }
    }
    if (this.pouring) {
      this.state.liquidLevel = Math.min(1, this.state.liquidLevel + dt * 0.68);
      if (this.state.liquidLevel >= 1) {
        this.pouring = false;
        if (!this.state.pourCompleted) {
          this.state.pourCompleted = true;
          this.state.score += 100;
          if (this.state.phase === "pour" || this.state.phase === "wind") {
            this.state.phase = "audit";
            this.hud.openAuditCard(this.state.solid, this.state.shearDeg);
          }
        }
      }
    }
    if (this.state.overloadFlash > 0) {
      this.state.overloadFlash = Math.max(0, this.state.overloadFlash - dt * 0.65);
    }
    this.towers.updateVisuals(
      this.state.shearDeg,
      this.state.windStress,
      this.state.liquidLevel,
      this.state.overloadFlash,
      this.elapsedSec
    );
    this.wind.update(dt, spec.windTargetDeg, this.state.shearDeg, this.state.windStress);
    this.hud.sync(this.state);
  }
  loop = (now) => {
    requestAnimationFrame(this.loop);
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSim(dt);
    }
    this.studio.render();
  };
  registerGameHandle() {
    const handle = {
      get state() {
        return app.state;
      },
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSim(1 / 60);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setSolid: (solid) => this.selectSolid(solid, false),
      setShear: (deg) => this.setShear(deg, false),
      triggerPour: () => this.triggerPour(),
      openAudit: () => {
        this.hud.openAuditCard(this.state.solid, this.state.shearDeg);
      },
      submitAudit: (choiceKind) => {
        const { choices } = buildAuditChoices(SOLID_SPECS[this.state.solid], this.state.shearDeg);
        const found = choices.find((c) => c.kind === choiceKind);
        if (found) this.handleAuditChoice(found);
      },
      startLab: () => this.startLab()
    };
    const app = this;
    window.game = handle;
  }
};
new ObliqueSkylineLab();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc3BlY3MudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2hhZGVyV2FybXVwLnRzIiwgIi4uL3NyYy9zdHVkaW9TY2VuZS50cyIsICIuLi9zcmMvdG93ZXJzLnRzIiwgIi4uL3NyYy93aW5kLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IExhYkh1ZCB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IHdhcm11cFNoYWRlcnMgfSBmcm9tICcuL3NoYWRlcldhcm11cCc7XG5pbXBvcnQgeyBidWlsZEF1ZGl0Q2hvaWNlcywgU09MSURfT1JERVIsIFNPTElEX1NQRUNTIH0gZnJvbSAnLi9zcGVjcyc7XG5pbXBvcnQgeyBTdHVkaW9TY2VuZSB9IGZyb20gJy4vc3R1ZGlvU2NlbmUnO1xuaW1wb3J0IHsgQ2F2YWxpZXJpVG93ZXJzLCBPQkxJUVVFX1RPV0VSX1ggfSBmcm9tICcuL3Rvd2Vycyc7XG5pbXBvcnQgdHlwZSB7IEF1ZGl0Q2hvaWNlLCBHYW1lSGFuZGxlLCBHYW1lU3RhdGVTbmFwc2hvdCwgU29saWRUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBXaW5kRmllbGQgfSBmcm9tICcuL3dpbmQnO1xuXG5pbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBjb21wbGV0ZWRTb2xpZHM6IFNvbGlkVHlwZVtdO1xufVxuXG5jb25zdCBTQVZFX0tFWSA9ICdvYmxpcXVlX3NreWxpbmVfbGFiX3YxJztcblxuY2xhc3MgT2JsaXF1ZVNreWxpbmVMYWIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgc3R1ZGlvOiBTdHVkaW9TY2VuZTtcbiAgcHJpdmF0ZSB0b3dlcnM6IENhdmFsaWVyaVRvd2VycztcbiAgcHJpdmF0ZSB3aW5kOiBXaW5kRmllbGQ7XG4gIHByaXZhdGUgYXVkaW86IExhYkF1ZGlvO1xuICBwcml2YXRlIGh1ZDogTGFiSHVkO1xuXG4gIHByaXZhdGUgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBDb3JlIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIHNvbGlkOiAncHJpc20nLFxuICAgIHBoYXNlOiAnd2luZCcsXG4gICAgc2hlYXJEZWc6IDAsXG4gICAgdGFyZ2V0RGVnOiBTT0xJRF9TUEVDUy5wcmlzbS53aW5kVGFyZ2V0RGVnLFxuICAgIHdpbmRTdHJlc3M6IDAuNzIsXG4gICAgd2luZExvY2tlZDogZmFsc2UsXG4gICAgbGlxdWlkTGV2ZWw6IDAsXG4gICAgcG91ckNvbXBsZXRlZDogZmFsc2UsXG4gICAgY29tcGxldGVkU29saWRzOiBbXSxcbiAgICBvdmVybG9hZEZsYXNoOiAwLFxuICAgIHBsYXllcjogeyB4OiBPQkxJUVVFX1RPV0VSX1gsIHk6IDIuMzUsIHo6IDAgfSxcbiAgfTtcblxuICBwcml2YXRlIHdpbmRIb2xkVGltZXIgPSAwO1xuICBwcml2YXRlIHBvdXJpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmcmVlQnVpbGRNb2RlID0gZmFsc2U7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcblxuICAvLyBQb2ludGVyIGRyYWcgc3RhdGUgZm9yIGRpcmVjdCAzRCBzbGFiIHNoZWFyaW5nXG4gIHByaXZhdGUgcmF5Y2FzdGVyID0gbmV3IFRIUkVFLlJheWNhc3RlcigpO1xuICBwcml2YXRlIHBvaW50ZXJOZGMgPSBuZXcgVEhSRUUuVmVjdG9yMigpO1xuICBwcml2YXRlIGRyYWdnaW5nVG93ZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRTaGVhciA9IDA7XG5cbiAgLy8gS2V5Ym9hcmQgc3RhdGVcbiAgcHJpdmF0ZSBrZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnN0dWRpbyA9IG5ldyBTdHVkaW9TY2VuZSh0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy50b3dlcnMgPSBuZXcgQ2F2YWxpZXJpVG93ZXJzKCk7XG4gICAgdGhpcy53aW5kID0gbmV3IFdpbmRGaWVsZCgpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcblxuICAgIHRoaXMuc3R1ZGlvLnNjZW5lLmFkZCh0aGlzLnRvd2Vycy5yb290LCB0aGlzLndpbmQucm9vdCk7XG4gICAgdGhpcy5zdHVkaW8uc2V0V2luZERpcmVjdGlvbih0aGlzLnN0YXRlLnRhcmdldERlZyk7XG5cbiAgICB0aGlzLmh1ZCA9IG5ldyBMYWJIdWQoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydExhYigpLFxuICAgICAgb25TZWxlY3RTb2xpZDogKHNvbGlkKSA9PiB0aGlzLnNlbGVjdFNvbGlkKHNvbGlkKSxcbiAgICAgIG9uU2hlYXJJbnB1dDogKGRlZykgPT4gdGhpcy5zZXRTaGVhcihkZWcsIHRydWUpLFxuICAgICAgb25Qb3VyOiAoKSA9PiB0aGlzLnRyaWdnZXJQb3VyKCksXG4gICAgICBvblRvZ2dsZUF1ZGl0OiAoKSA9PiB0aGlzLnRvZ2dsZUF1ZGl0KCksXG4gICAgICBvblN1Ym1pdENob2ljZTogKGNob2ljZSkgPT4gdGhpcy5oYW5kbGVBdWRpdENob2ljZShjaG9pY2UpLFxuICAgICAgb25SZXNldENhbTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN0dWRpby5yZXNldENhbWVyYSgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmh1ZC5zZXRNdXRlZChtdXRlZCk7XG4gICAgICB9LFxuICAgICAgb25GcmVlQnVpbGQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5mcmVlQnVpbGRNb2RlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMuaHVkLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgICB9LFxuICAgICAgb25SZXBsYXk6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5yZXNldEZ1bGxMYWIoKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5ib290KCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgWywgLCBzYXZlZF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICB0aGlzLnN0dWRpby5sb2FkU3R1ZGlvUHJvcHMoKSxcbiAgICAgIHRoaXMuYXVkaW8ucHJlbG9hZCgpLFxuICAgICAgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KFNBVkVfS0VZLCB7IGJlc3RTY29yZTogMCwgY29tcGxldGVkU29saWRzOiBbXSB9KSxcbiAgICBdKTtcblxuICAgIHRoaXMuYmVzdFNjb3JlID0gc2F2ZWQuYmVzdFNjb3JlIHx8IDA7XG4gICAgdGhpcy5odWQuc2V0TXV0ZWQodGhpcy5hdWRpby5pc011dGVkKCkpO1xuXG4gICAgYXdhaXQgd2FybXVwU2hhZGVycyh7XG4gICAgICByZW5kZXJlcjogdGhpcy5zdHVkaW8ucmVuZGVyZXIsXG4gICAgICBzY2VuZTogdGhpcy5zdHVkaW8uc2NlbmUsXG4gICAgICBjYW1lcmE6IHRoaXMuc3R1ZGlvLmNhbWVyYSxcbiAgICAgIGNvbXBvc2VyOiB0aGlzLnN0dWRpby5jb21wb3NlcixcbiAgICAgIHRleHR1cmVzOiB0aGlzLnN0dWRpby5sb2FkZWRUZXh0dXJlcyxcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLnNldFJlYWR5KCk7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLnN0YXRlKTtcbiAgICB0aGlzLmxvb3AocGVyZm9ybWFuY2Uubm93KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0dWRpby5yZXNpemUod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgfSk7XG5cbiAgICAvLyBEaXJlY3QgM0QgcG9pbnRlciBkcmFnIG9uIHRoZSBvYmxpcXVlIHRvd2VyIHNsYWJzIG9yIGRyYWcgcmluZ1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMucG9pbnRlck5kYy54ID0gKChlLmNsaWVudFggLSByZWN0LmxlZnQpIC8gcmVjdC53aWR0aCkgKiAyIC0gMTtcbiAgICAgIHRoaXMucG9pbnRlck5kYy55ID0gLSgoZS5jbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogMiArIDE7XG4gICAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKHRoaXMucG9pbnRlck5kYywgdGhpcy5zdHVkaW8uY2FtZXJhKTtcblxuICAgICAgY29uc3QgaGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHModGhpcy50b3dlcnMub2JsaXF1ZUhpdFRhcmdldHMsIGZhbHNlKTtcbiAgICAgIGlmIChoaXRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1Rvd2VyID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgICB0aGlzLmRyYWdTdGFydFNoZWFyID0gdGhpcy5zdGF0ZS5zaGVhckRlZztcbiAgICAgICAgdGhpcy5zdHVkaW8uY29udHJvbHMuZW5hYmxlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdUb3dlcikgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBjb25zdCBuZXh0U2hlYXIgPSB0aGlzLmRyYWdTdGFydFNoZWFyICsgZHggKiAwLjIyO1xuICAgICAgdGhpcy5zZXRTaGVhcihuZXh0U2hlYXIsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ1Rvd2VyKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnaW5nVG93ZXIgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3R1ZGlvLmNvbnRyb2xzLmVuYWJsZWQgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuY2FudmFzLmhhc1BvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKSkge1xuICAgICAgICB0aGlzLmNhbnZhcy5yZWxlYXNlUG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzLmFkZChlLmNvZGUpO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudHJpZ2dlclBvdXIoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQxJykge1xuICAgICAgICB0aGlzLnNlbGVjdFNvbGlkKCdwcmlzbScpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdEaWdpdDInKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0U29saWQoJ2N5bGluZGVyJyk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MycpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RTb2xpZCgnY29uZScpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLnN0dWRpby5yZXNldENhbWVyYSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmh1ZC5zZXRNdXRlZChtdXRlZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzLmRlbGV0ZShlLmNvZGUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TGFiKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkLnN5bmModGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0RnVsbExhYigpOiB2b2lkIHtcbiAgICB0aGlzLmZyZWVCdWlsZE1vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0YXRlLmxpdmVzID0gMztcbiAgICB0aGlzLnN0YXRlLmNvbXBsZXRlZFNvbGlkcyA9IFtdO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2VsZWN0U29saWQoJ3ByaXNtJywgZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFNvbGlkKHNvbGlkOiBTb2xpZFR5cGUsIHBsYXlTZnggPSB0cnVlKTogdm9pZCB7XG4gICAgaWYgKHBsYXlTZngpIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgY29uc3Qgc3BlYyA9IFNPTElEX1NQRUNTW3NvbGlkXTtcbiAgICB0aGlzLnN0YXRlLnNvbGlkID0gc29saWQ7XG4gICAgdGhpcy5zdGF0ZS50YXJnZXREZWcgPSBzcGVjLndpbmRUYXJnZXREZWc7XG4gICAgdGhpcy5zdGF0ZS5zaGVhckRlZyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5saXF1aWRMZXZlbCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5wb3VyQ29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS53aW5kTG9ja2VkID0gdGhpcy5zdGF0ZS5jb21wbGV0ZWRTb2xpZHMuaW5jbHVkZXMoc29saWQpO1xuICAgIHRoaXMuc3RhdGUucGhhc2UgPSB0aGlzLnN0YXRlLmNvbXBsZXRlZFNvbGlkcy5pbmNsdWRlcyhzb2xpZCkgPyAnY2VydGlmaWVkJyA6ICd3aW5kJztcbiAgICB0aGlzLnN0YXRlLm92ZXJsb2FkRmxhc2ggPSAwO1xuICAgIHRoaXMucG91cmluZyA9IGZhbHNlO1xuICAgIHRoaXMud2luZEhvbGRUaW1lciA9IDA7XG5cbiAgICB0aGlzLmh1ZC5jbG9zZUF1ZGl0Q2FyZCgpO1xuICAgIHRoaXMudG93ZXJzLnNldFNvbGlkKHNvbGlkKTtcbiAgICB0aGlzLnN0dWRpby5zZXRXaW5kRGlyZWN0aW9uKHNwZWMud2luZFRhcmdldERlZyk7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTaGVhcihkZWc6IG51bWJlciwgZnJvbVVzZXIgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgtNDAsIE1hdGgubWluKDQwLCBkZWcpKTtcbiAgICBpZiAoZnJvbVVzZXIgJiYgTWF0aC5hYnMoY2xhbXBlZCAtIHRoaXMuc3RhdGUuc2hlYXJEZWcpID49IDEuMikge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2xhYlNsaWRlKGNsYW1wZWQgLyA0MCk7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuc2hlYXJEZWcgPSBjbGFtcGVkO1xuICAgIHRoaXMuc3RhdGUucGxheWVyLnggPSBPQkxJUVVFX1RPV0VSX1ggKyBNYXRoLnRhbigoY2xhbXBlZCAqIE1hdGguUEkpIC8gMTgwKSAqIDIuMTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUG91cigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlMaXF1aWRQb3VyKCk7XG4gICAgdGhpcy5zdGF0ZS5saXF1aWRMZXZlbCA9IDAuMDE7XG4gICAgdGhpcy5wb3VyaW5nID0gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVBdWRpdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIGlmICh0aGlzLmh1ZC5pc0F1ZGl0T3BlbigpKSB7XG4gICAgICB0aGlzLmh1ZC5jbG9zZUF1ZGl0Q2FyZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZC5vcGVuQXVkaXRDYXJkKHRoaXMuc3RhdGUuc29saWQsIHRoaXMuc3RhdGUuc2hlYXJEZWcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQXVkaXRDaG9pY2UoY2hvaWNlOiBBdWRpdENob2ljZSk6IHZvaWQge1xuICAgIHRoaXMuaHVkLnNob3dBdWRpdEZlZWRiYWNrKGNob2ljZSk7XG4gICAgaWYgKGNob2ljZS5raW5kID09PSAnY29ycmVjdCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1Y2Nlc3NDaGltZSgpO1xuICAgICAgaWYgKCF0aGlzLnN0YXRlLmNvbXBsZXRlZFNvbGlkcy5pbmNsdWRlcyh0aGlzLnN0YXRlLnNvbGlkKSkge1xuICAgICAgICB0aGlzLnN0YXRlLmNvbXBsZXRlZFNvbGlkcy5wdXNoKHRoaXMuc3RhdGUuc29saWQpO1xuICAgICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDMwMDtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zdGF0ZS5zY29yZTtcbiAgICAgICAgfVxuICAgICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwge1xuICAgICAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICAgICAgY29tcGxldGVkU29saWRzOiB0aGlzLnN0YXRlLmNvbXBsZXRlZFNvbGlkcyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ2NlcnRpZmllZCc7XG4gICAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc3RhdGUpO1xuXG4gICAgICAvLyBBZHZhbmNlIHNtb290aGx5IHRvIG5leHQgdW5jb21wbGV0ZWQgc29saWQgb3Igc2hvdyBNYXN0ZXIgQXJjaGl0ZWN0IHN1bW1hcnlcbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgdGhpcy5odWQuY2xvc2VBdWRpdENhcmQoKTtcbiAgICAgICAgY29uc3QgbmV4dFNvbGlkID0gU09MSURfT1JERVIuZmluZCgocykgPT4gIXRoaXMuc3RhdGUuY29tcGxldGVkU29saWRzLmluY2x1ZGVzKHMpKTtcbiAgICAgICAgaWYgKG5leHRTb2xpZCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0U29saWQobmV4dFNvbGlkLCBmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuZnJlZUJ1aWxkTW9kZSkge1xuICAgICAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc3RhdGUpO1xuICAgICAgICB9XG4gICAgICB9LCAxNTAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVmlzdWFsIHN0cnVjdHVyYWwgb3ZlcmxvYWQgZGVtb25zdHJhdGlvbiB3aGVuIFNsYW50IEhlaWdodCBsIGlzIG1pc3Rha2VubHkgY2hvc2VuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlPdmVybG9hZEFsYXJtKCk7XG4gICAgICB0aGlzLnN0YXRlLm92ZXJsb2FkRmxhc2ggPSAxLjA7XG4gICAgICB0aGlzLnN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMSwgdGhpcy5zdGF0ZS5saXZlcyAtIDEpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSg0NSk7XG4gICAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc3RhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbHggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgaWYgKE1hdGguYWJzKGx4KSA+IDAuMTYpIHtcbiAgICAgICAgdGhpcy5zZXRTaGVhcih0aGlzLnN0YXRlLnNoZWFyRGVnICsgbHggKiA0MiAqIGR0LCB0cnVlKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJ4ID0gcGFkLmF4ZXNbMl0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhyeCkgPiAwLjIpIHtcbiAgICAgICAgdGhpcy5zdHVkaW8uY2FtZXJhLnBvc2l0aW9uLmFwcGx5QXhpc0FuZ2xlKG5ldyBUSFJFRS5WZWN0b3IzKDAsIDEsIDApLCAtcnggKiAxLjQgKiBkdCk7XG4gICAgICB9XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgJiYgIXRoaXMucG91cmluZyAmJiB0aGlzLnN0YXRlLmxpcXVpZExldmVsIDwgMC4wNSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJQb3VyKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIGlkbGUgc2hvd2Nhc2UgYW5pbWF0aW9uIG9uIHRoZSB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGRlbW9TaGVhciA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDAuNykgKiAyNjtcbiAgICAgIGNvbnN0IGRlbW9MaXEgPSAwLjUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMC41NSAtIDAuOCk7XG4gICAgICB0aGlzLnRvd2Vycy51cGRhdGVWaXN1YWxzKGRlbW9TaGVhciwgMC4xMiwgZGVtb0xpcSwgMCwgdGhpcy5lbGFwc2VkU2VjKTtcbiAgICAgIHRoaXMud2luZC51cGRhdGUoZHQsIDI4LCBkZW1vU2hlYXIsIDAuMTIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEtleWJvYXJkIHNoZWFyIGNvbnRyb2xzXG4gICAgbGV0IGtleURpciA9IDA7XG4gICAgaWYgKHRoaXMua2V5cy5oYXMoJ0Fycm93TGVmdCcpIHx8IHRoaXMua2V5cy5oYXMoJ0tleUEnKSkga2V5RGlyIC09IDE7XG4gICAgaWYgKHRoaXMua2V5cy5oYXMoJ0Fycm93UmlnaHQnKSB8fCB0aGlzLmtleXMuaGFzKCdLZXlEJykpIGtleURpciArPSAxO1xuICAgIGlmIChrZXlEaXIgIT09IDApIHtcbiAgICAgIHRoaXMuc2V0U2hlYXIodGhpcy5zdGF0ZS5zaGVhckRlZyArIGtleURpciAqIDM4ICogZHQsIHRydWUpO1xuICAgIH1cblxuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuXG4gICAgLy8gV2luZCBzdHJlc3MgY2FsY3VsYXRpb24gYmFzZWQgb24gZGV2aWF0aW9uIGZyb20gdGFyZ2V0IHdpbmQtZGVmbGVjdGlvbiBhbmdsZVxuICAgIGNvbnN0IHNwZWMgPSBTT0xJRF9TUEVDU1t0aGlzLnN0YXRlLnNvbGlkXTtcbiAgICBjb25zdCBlcnJEZWcgPSBNYXRoLmFicyh0aGlzLnN0YXRlLnNoZWFyRGVnIC0gc3BlYy53aW5kVGFyZ2V0RGVnKTtcbiAgICBjb25zdCBpblN3ZWV0U3BvdCA9IGVyckRlZyA8PSBzcGVjLndpbmRUb2xlcmFuY2VEZWc7XG4gICAgY29uc3QgdGFyZ2V0U3RyZXNzID0gaW5Td2VldFNwb3RcbiAgICAgID8gTWF0aC5tYXgoMC4wNSwgKGVyckRlZyAvIHNwZWMud2luZFRvbGVyYW5jZURlZykgKiAwLjIyKVxuICAgICAgOiBNYXRoLm1pbigxLCAwLjM2ICsgKChlcnJEZWcgLSBzcGVjLndpbmRUb2xlcmFuY2VEZWcpIC8gMzYpICogMC42NCk7XG5cbiAgICB0aGlzLnN0YXRlLndpbmRTdHJlc3MgKz0gKHRhcmdldFN0cmVzcyAtIHRoaXMuc3RhdGUud2luZFN0cmVzcykgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUud2luZFN0cmVzcyA+IDAuNTgpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN0cmVzc1B1bHNlKHRoaXMuc3RhdGUud2luZFN0cmVzcyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICd3aW5kJykge1xuICAgICAgaWYgKGluU3dlZXRTcG90KSB7XG4gICAgICAgIHRoaXMud2luZEhvbGRUaW1lciArPSBkdDtcbiAgICAgICAgaWYgKHRoaXMud2luZEhvbGRUaW1lciA+PSAwLjU1KSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS53aW5kTG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ3BvdXInO1xuICAgICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTAwO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVdpbmRBbGlnbmVkKCk7XG4gICAgICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgyMCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMud2luZEhvbGRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMud2luZEhvbGRUaW1lciAtIGR0ICogMS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaW11bHRhbmVvdXMgbGlxdWlkLWZpbGwgcHJvZ3Jlc3Npb25cbiAgICBpZiAodGhpcy5wb3VyaW5nKSB7XG4gICAgICB0aGlzLnN0YXRlLmxpcXVpZExldmVsID0gTWF0aC5taW4oMSwgdGhpcy5zdGF0ZS5saXF1aWRMZXZlbCArIGR0ICogMC42OCk7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5saXF1aWRMZXZlbCA+PSAxKSB7XG4gICAgICAgIHRoaXMucG91cmluZyA9IGZhbHNlO1xuICAgICAgICBpZiAoIXRoaXMuc3RhdGUucG91ckNvbXBsZXRlZCkge1xuICAgICAgICAgIHRoaXMuc3RhdGUucG91ckNvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSAxMDA7XG4gICAgICAgICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdwb3VyJyB8fCB0aGlzLnN0YXRlLnBoYXNlID09PSAnd2luZCcpIHtcbiAgICAgICAgICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnYXVkaXQnO1xuICAgICAgICAgICAgdGhpcy5odWQub3BlbkF1ZGl0Q2FyZCh0aGlzLnN0YXRlLnNvbGlkLCB0aGlzLnN0YXRlLnNoZWFyRGVnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEZWNheSBvdmVybG9hZCB2aXN1YWwgZmxhc2hcbiAgICBpZiAodGhpcy5zdGF0ZS5vdmVybG9hZEZsYXNoID4gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5vdmVybG9hZEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5vdmVybG9hZEZsYXNoIC0gZHQgKiAwLjY1KTtcbiAgICB9XG5cbiAgICB0aGlzLnRvd2Vycy51cGRhdGVWaXN1YWxzKFxuICAgICAgdGhpcy5zdGF0ZS5zaGVhckRlZyxcbiAgICAgIHRoaXMuc3RhdGUud2luZFN0cmVzcyxcbiAgICAgIHRoaXMuc3RhdGUubGlxdWlkTGV2ZWwsXG4gICAgICB0aGlzLnN0YXRlLm92ZXJsb2FkRmxhc2gsXG4gICAgICB0aGlzLmVsYXBzZWRTZWNcbiAgICApO1xuICAgIHRoaXMud2luZC51cGRhdGUoZHQsIHNwZWMud2luZFRhcmdldERlZywgdGhpcy5zdGF0ZS5zaGVhckRlZywgdGhpcy5zdGF0ZS53aW5kU3RyZXNzKTtcbiAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gICAgdGhpcy50aW1lci51cGRhdGUobm93KTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHRoaXMudGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgICB9XG4gICAgdGhpcy5zdHVkaW8ucmVuZGVyKCk7XG4gIH07XG5cbiAgcHJpdmF0ZSByZWdpc3RlckdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gYXBwLnN0YXRlO1xuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbSgxIC8gNjApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNldFNvbGlkOiAoc29saWQ6IFNvbGlkVHlwZSkgPT4gdGhpcy5zZWxlY3RTb2xpZChzb2xpZCwgZmFsc2UpLFxuICAgICAgc2V0U2hlYXI6IChkZWc6IG51bWJlcikgPT4gdGhpcy5zZXRTaGVhcihkZWcsIGZhbHNlKSxcbiAgICAgIHRyaWdnZXJQb3VyOiAoKSA9PiB0aGlzLnRyaWdnZXJQb3VyKCksXG4gICAgICBvcGVuQXVkaXQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5odWQub3BlbkF1ZGl0Q2FyZCh0aGlzLnN0YXRlLnNvbGlkLCB0aGlzLnN0YXRlLnNoZWFyRGVnKTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRBdWRpdDogKGNob2ljZUtpbmQ6IEF1ZGl0Q2hvaWNlWydraW5kJ10pID0+IHtcbiAgICAgICAgY29uc3QgeyBjaG9pY2VzIH0gPSBidWlsZEF1ZGl0Q2hvaWNlcyhTT0xJRF9TUEVDU1t0aGlzLnN0YXRlLnNvbGlkXSwgdGhpcy5zdGF0ZS5zaGVhckRlZyk7XG4gICAgICAgIGNvbnN0IGZvdW5kID0gY2hvaWNlcy5maW5kKChjKSA9PiBjLmtpbmQgPT09IGNob2ljZUtpbmQpO1xuICAgICAgICBpZiAoZm91bmQpIHRoaXMuaGFuZGxlQXVkaXRDaG9pY2UoZm91bmQpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TGFiOiAoKSA9PiB0aGlzLnN0YXJ0TGFiKCksXG4gICAgfTtcblxuICAgIGNvbnN0IGFwcCA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cblxubmV3IE9ibGlxdWVTa3lsaW5lTGFiKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U2xpZGVNcyA9IDA7XG4gIHByaXZhdGUgbGFzdFdpbmRQdWxzZU1zID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnb2JsaXF1ZV9za3lsaW5lX2xhYl9tdXRlZCcsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zdHVkaW8ubXAzJyxcbiAgICB9KTtcbiAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBhY3J5bGljIHNsYWIgc2xpZGUgbWljcm8tY2xpY2sgKi9cbiAgcGxheVNsYWJTbGlkZShzaGVhclJhdGlvOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0U2xpZGVNcyA8IDU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0U2xpZGVNcyA9IG5vdztcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gMzQwICsgTWF0aC5hYnMoc2hlYXJSYXRpbykgKiAyODA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4zNSwgdCArIDAuMDQ1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIHQgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCB0ICsgMC4wNTUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydCh0KTtcbiAgICBvc2Muc3RvcCh0ICsgMC4wNik7XG4gIH1cblxuICAvKiogV2luZCBsb2NrLWluIGhhcm1vbmljIGNob3JkICovXG4gIHBsYXlXaW5kQWxpZ25lZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0ICsgaSAqIDAuMDU1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCArIGkgKiAwLjA1NSk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgdCArIGkgKiAwLjA1NSArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCB0ICsgaSAqIDAuMDU1ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydCh0ICsgaSAqIDAuMDU1KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBpICogMC4wNTUgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBMaXF1aWQgcG91ciByaXNpbmcgZ2xhc3Mgc2hpbW1lciAqL1xuICBwbGF5TGlxdWlkUG91cigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAvLyBTb2Z0IGZpbHRlcmVkIG5vaXNlIHJ1c2hcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDEuNCk7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogMC4zNTtcbiAgICB9XG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM4MCwgdCk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE0NTAsIHQgKyAxLjM1KTtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDMuMjtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHQgKyAwLjE4KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgdCArIDEuMTUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMS40KTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgbm9pc2Uuc3RhcnQodCk7XG4gICAgbm9pc2Uuc3RvcCh0ICsgMS40Mik7XG5cbiAgICAvLyBSaXNpbmcgZ2xhc3MgdG9uZVxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgb2dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjYwLCB0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzgwLCB0ICsgMS4zNSk7XG4gICAgb2dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgb2dhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA4LCB0ICsgMC4xNSk7XG4gICAgb2dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMS40KTtcbiAgICBvc2MuY29ubmVjdChvZ2Fpbik7XG4gICAgb2dhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDEuNDIpO1xuICB9XG5cbiAgLyoqIFN1YnRsZSBzdHJ1Y3R1cmFsIHN0cmVzcyBodW0gd2hlbiB3aW5kIHN0cmVzcyBpcyBoaWdoICovXG4gIHBsYXlTdHJlc3NQdWxzZShzdHJlc3M6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RXaW5kUHVsc2VNcyA8IDQyMCB8fCBzdHJlc3MgPCAwLjU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0V2luZFB1bHNlTXMgPSBub3c7XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkyICsgc3RyZXNzICogMzYsIHQpO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAyNjA7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA1NSAqIHN0cmVzcywgdCArIDAuMDQpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdCArIDAuMjgpO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjMpO1xuICB9XG5cbiAgLyoqIFN0cnVjdHVyYWwgb3ZlcmxvYWQgd2FybmluZyBidXp6ZXIgd2hlbiBTbGFudCBIZWlnaHQgbCBpcyBtaXN0YWtlbmx5IGNob3NlbiAqL1xuICBwbGF5T3ZlcmxvYWRBbGFybSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaSAqIDAuMTk7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIxMCwgc3RhcnQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNDUsIHN0YXJ0ICsgMC4xNSk7XG5cbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDYyMDtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgc3RhcnQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMTYpO1xuXG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjE3KTtcbiAgICB9XG4gIH1cblxuICAvKiogU3VjY2VzcyBjaGltZSB3aGVuIGF1ZGl0IHBhc3NlcyBvciBVSSBidXR0b24gY2xpY2tzICovXG4gIHBsYXlTdWNjZXNzQ2hpbWUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNDQwLCA1NTQuMzcsIDY1OS4yNSwgODgwXTtcbiAgICBub3Rlcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHMgPSB0ICsgaWR4ICogMC4wNztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgcyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHMpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTUsIHMgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgcyArIDAuNTIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQocyk7XG4gICAgICBvc2Muc3RvcChzICsgMC41NSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY4MCwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkyMCwgdCArIDAuMDM1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOSwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjA0NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydCh0KTtcbiAgICBvc2Muc3RvcCh0ICsgMC4wNSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEF1ZGl0Q2hvaWNlLCBTb2xpZFNwZWMsIFNvbGlkVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU09MSURfT1JERVI6IFNvbGlkVHlwZVtdID0gWydwcmlzbScsICdjeWxpbmRlcicsICdjb25lJ107XG5cbmV4cG9ydCBjb25zdCBTT0xJRF9TUEVDUzogUmVjb3JkPFNvbGlkVHlwZSwgU29saWRTcGVjPiA9IHtcbiAgcHJpc206IHtcbiAgICBpZDogJ3ByaXNtJyxcbiAgICBuYW1lOiAnT0JMSVFVRSBTUVVBUkUgUFJJU00nLFxuICAgIGJhc2VBcmVhOiAxNixcbiAgICBwZXJwSGVpZ2h0OiAxMCxcbiAgICB2b2x1bWVGYWN0b3I6IDEsXG4gICAgZm9ybXVsYUxhYmVsOiAnViA9IEIgXHUwMEI3IGgnLFxuICAgIGNvbmNyZXRlRGVuc2l0eTogMi41LFxuICAgIHdpbmRUYXJnZXREZWc6IDI4LFxuICAgIHdpbmRUb2xlcmFuY2VEZWc6IDYsXG4gIH0sXG4gIGN5bGluZGVyOiB7XG4gICAgaWQ6ICdjeWxpbmRlcicsXG4gICAgbmFtZTogJ09CTElRVUUgQ1lMSU5ERVInLFxuICAgIGJhc2VBcmVhOiAyMCxcbiAgICBwZXJwSGVpZ2h0OiAxMixcbiAgICB2b2x1bWVGYWN0b3I6IDEsXG4gICAgZm9ybXVsYUxhYmVsOiAnViA9IEIgXHUwMEI3IGggPSBcdTAzQzByXHUwMEIyaCcsXG4gICAgY29uY3JldGVEZW5zaXR5OiAyLjUsXG4gICAgd2luZFRhcmdldERlZzogLTI2LFxuICAgIHdpbmRUb2xlcmFuY2VEZWc6IDYsXG4gIH0sXG4gIGNvbmU6IHtcbiAgICBpZDogJ2NvbmUnLFxuICAgIG5hbWU6ICdPQkxJUVVFIENPTkUnLFxuICAgIGJhc2VBcmVhOiAyNCxcbiAgICBwZXJwSGVpZ2h0OiAxMixcbiAgICB2b2x1bWVGYWN0b3I6IDEgLyAzLFxuICAgIGZvcm11bGFMYWJlbDogJ1YgPSBcdTIxNTMgXHUwMEI3IEIgXHUwMEI3IGgnLFxuICAgIGNvbmNyZXRlRGVuc2l0eTogMi41LFxuICAgIHdpbmRUYXJnZXREZWc6IDMwLFxuICAgIHdpbmRUb2xlcmFuY2VEZWc6IDYsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVNsYW50SGVpZ2h0KHBlcnBIZWlnaHQ6IG51bWJlciwgc2hlYXJEZWc6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHJhZCA9IChNYXRoLmFicyhzaGVhckRlZykgKiBNYXRoLlBJKSAvIDE4MDtcbiAgY29uc3QgaG9yaXpvbnRhbFNoaWZ0ID0gcGVycEhlaWdodCAqIE1hdGgudGFuKHJhZCk7XG4gIHJldHVybiBNYXRoLmh5cG90KHBlcnBIZWlnaHQsIGhvcml6b250YWxTaGlmdCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlVm9sdW1lKHNwZWM6IFNvbGlkU3BlYyk6IG51bWJlciB7XG4gIHJldHVybiBzcGVjLmJhc2VBcmVhICogc3BlYy5wZXJwSGVpZ2h0ICogc3BlYy52b2x1bWVGYWN0b3I7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZEF1ZGl0Q2hvaWNlcyhzcGVjOiBTb2xpZFNwZWMsIGN1cnJlbnRTaGVhckRlZzogbnVtYmVyKToge1xuICBzbGFudFVzZWQ6IG51bWJlcjtcbiAgdHJ1ZVZvbHVtZTogbnVtYmVyO1xuICB0cnVlV2VpZ2h0OiBudW1iZXI7XG4gIGNob2ljZXM6IEF1ZGl0Q2hvaWNlW107XG59IHtcbiAgLy8gRW5zdXJlIGEgbm90aWNlYWJsZSBzbGFudCBhbmdsZSBmb3IgdGhlIGVkdWNhdGlvbmFsIGNvbXBhcmlzb24gZXZlbiBpZiB1c2VyIHNoZWFyZWQgYmFjayB0byAwXG4gIGNvbnN0IGVmZmVjdGl2ZURlZyA9IE1hdGguYWJzKGN1cnJlbnRTaGVhckRlZykgPj0gMTQgPyBjdXJyZW50U2hlYXJEZWcgOiBzcGVjLndpbmRUYXJnZXREZWc7XG4gIGNvbnN0IHNsYW50VXNlZCA9IE51bWJlcihjb21wdXRlU2xhbnRIZWlnaHQoc3BlYy5wZXJwSGVpZ2h0LCBlZmZlY3RpdmVEZWcpLnRvRml4ZWQoMSkpO1xuICBjb25zdCB0cnVlVm9sdW1lID0gY29tcHV0ZVZvbHVtZShzcGVjKTtcbiAgY29uc3QgdHJ1ZVdlaWdodCA9IE1hdGgucm91bmQodHJ1ZVZvbHVtZSAqIHNwZWMuY29uY3JldGVEZW5zaXR5KTtcblxuICBjb25zdCBzbGFudFZvbHVtZSA9IHNwZWMuYmFzZUFyZWEgKiBzbGFudFVzZWQgKiBzcGVjLnZvbHVtZUZhY3RvcjtcbiAgY29uc3Qgc2xhbnRXZWlnaHQgPSBNYXRoLnJvdW5kKHNsYW50Vm9sdW1lICogc3BlYy5jb25jcmV0ZURlbnNpdHkpO1xuXG4gIGxldCB0aGlyZENob2ljZTogQXVkaXRDaG9pY2U7XG4gIGlmIChzcGVjLmlkID09PSAnY29uZScpIHtcbiAgICBjb25zdCBub1RoaXJkV2VpZ2h0ID0gTWF0aC5yb3VuZChzcGVjLmJhc2VBcmVhICogc3BlYy5wZXJwSGVpZ2h0ICogc3BlYy5jb25jcmV0ZURlbnNpdHkpO1xuICAgIHRoaXJkQ2hvaWNlID0ge1xuICAgICAgaWQ6ICdmYWN0b3InLFxuICAgICAgbGFiZWw6IGAke25vVGhpcmRXZWlnaHR9IHQgIChCIFx1MDBCNyBoIFx1MDBENyAke3NwZWMuY29uY3JldGVEZW5zaXR5fSB0L21cdTAwQjMgXHUyMDE0IGZvcmdvdCBcdTIxNTMpYCxcbiAgICAgIGtpbmQ6ICdmYWN0b3JfdHJhcCcsXG4gICAgICB3ZWlnaHRUb25zOiBub1RoaXJkV2VpZ2h0LFxuICAgICAgZXhwbGFuYXRpb246IGBUb28gaGVhdnkhIEEgY29uZSBob2xkcyBcdTIxNTMgb2YgYSBjeWxpbmRlciB3aXRoIHRoZSBzYW1lIGJhc2UgYW5kIGhlaWdodCAoViA9IFx1MjE1M1x1MDBCN0JcdTAwQjdoID0gJHt0cnVlVm9sdW1lfSBtXHUwMEIzKS5gLFxuICAgIH07XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgaGFsZldlaWdodCA9IE1hdGgucm91bmQodHJ1ZVdlaWdodCAqIDAuNSk7XG4gICAgdGhpcmRDaG9pY2UgPSB7XG4gICAgICBpZDogJ2ZhY3RvcicsXG4gICAgICBsYWJlbDogYCR7aGFsZldlaWdodH0gdCAgKFx1MDBCRCBcdTAwQjcgQiBcdTAwQjcgaCBcdTAwRDcgJHtzcGVjLmNvbmNyZXRlRGVuc2l0eX0gdC9tXHUwMEIzKWAsXG4gICAgICBraW5kOiAnZmFjdG9yX3RyYXAnLFxuICAgICAgd2VpZ2h0VG9uczogaGFsZldlaWdodCxcbiAgICAgIGV4cGxhbmF0aW9uOiBgVW5kZXJlc3RpbWF0ZWQhIFByaXNtcyBhbmQgY3lsaW5kZXJzIHVzZSBWID0gQiBcdTAwQjcgaCAobm8gXHUwMEJEIGZhY3RvciksIGdpdmluZyAke3RydWVWb2x1bWV9IG1cdTAwQjMgYW5kICR7dHJ1ZVdlaWdodH0gdC5gLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBjb3JyZWN0Q2hvaWNlOiBBdWRpdENob2ljZSA9IHtcbiAgICBpZDogJ2NvcnJlY3QnLFxuICAgIGxhYmVsOiBgJHt0cnVlV2VpZ2h0fSB0ICAoJHtzcGVjLmZvcm11bGFMYWJlbH0gdXNpbmcgaCA9ICR7c3BlYy5wZXJwSGVpZ2h0fSBtKWAsXG4gICAga2luZDogJ2NvcnJlY3QnLFxuICAgIHdlaWdodFRvbnM6IHRydWVXZWlnaHQsXG4gICAgZXhwbGFuYXRpb246IGBFeGFjdCEgQnkgQ2F2YWxpZXJpJ3MgUHJpbmNpcGxlLCB0cnVlIHZvbHVtZSB1c2VzIHBlcnBlbmRpY3VsYXIgaGVpZ2h0IGggPSAke3NwZWMucGVycEhlaWdodH0gbSBcdTIxOTIgJHt0cnVlVm9sdW1lfSBtXHUwMEIzIFx1MDBENyAke3NwZWMuY29uY3JldGVEZW5zaXR5fSB0L21cdTAwQjMgPSAke3RydWVXZWlnaHR9IHQuYCxcbiAgfTtcblxuICBjb25zdCBzbGFudENob2ljZTogQXVkaXRDaG9pY2UgPSB7XG4gICAgaWQ6ICdzbGFudCcsXG4gICAgbGFiZWw6IGAke3NsYW50V2VpZ2h0fSB0ICAodXNpbmcgU2xhbnQgSGVpZ2h0IGwgPSAke3NsYW50VXNlZH0gbSlgLFxuICAgIGtpbmQ6ICdzbGFudF90cmFwJyxcbiAgICB3ZWlnaHRUb25zOiBzbGFudFdlaWdodCxcbiAgICBleHBsYW5hdGlvbjogYE9WRVJMT0FEISBVc2luZyBTbGFudCBIZWlnaHQgbCA9ICR7c2xhbnRVc2VkfSBtIG92ZXJlc3RpbWF0ZWQgY29uY3JldGUgYnkgKyR7c2xhbnRXZWlnaHQgLSB0cnVlV2VpZ2h0fSB0LiBBbHdheXMgdXNlIFBlcnBlbmRpY3VsYXIgSGVpZ2h0IGggPSAke3NwZWMucGVycEhlaWdodH0gbSFgLFxuICB9O1xuXG4gIC8vIERldGVybWluaXN0aWMgdmFyaWVkIG9yZGVyIHBlciBzb2xpZCBzbyBjb3JyZWN0IGFuc3dlciBpc24ndCBhbHdheXMgZmlyc3RcbiAgY29uc3QgY2hvaWNlcyA9XG4gICAgc3BlYy5pZCA9PT0gJ3ByaXNtJ1xuICAgICAgPyBbc2xhbnRDaG9pY2UsIGNvcnJlY3RDaG9pY2UsIHRoaXJkQ2hvaWNlXVxuICAgICAgOiBzcGVjLmlkID09PSAnY3lsaW5kZXInXG4gICAgICAgID8gW3RoaXJkQ2hvaWNlLCBzbGFudENob2ljZSwgY29ycmVjdENob2ljZV1cbiAgICAgICAgOiBbY29ycmVjdENob2ljZSwgc2xhbnRDaG9pY2UsIHRoaXJkQ2hvaWNlXTtcblxuICByZXR1cm4geyBzbGFudFVzZWQsIHRydWVWb2x1bWUsIHRydWVXZWlnaHQsIGNob2ljZXMgfTtcbn1cbiIsICJpbXBvcnQgeyBidWlsZEF1ZGl0Q2hvaWNlcywgY29tcHV0ZVNsYW50SGVpZ2h0LCBjb21wdXRlVm9sdW1lLCBTT0xJRF9TUEVDUyB9IGZyb20gJy4vc3BlY3MnO1xuaW1wb3J0IHR5cGUgeyBBdWRpdENob2ljZSwgR2FtZVN0YXRlU25hcHNob3QsIFNvbGlkVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0U29saWQ6IChzb2xpZDogU29saWRUeXBlKSA9PiB2b2lkO1xuICBvblNoZWFySW5wdXQ6IChkZWc6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Qb3VyOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUF1ZGl0OiAoKSA9PiB2b2lkO1xuICBvblN1Ym1pdENob2ljZTogKGNob2ljZTogQXVkaXRDaG9pY2UpID0+IHZvaWQ7XG4gIG9uUmVzZXRDYW06ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25GcmVlQnVpbGQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiSHVkIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVRleHQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdGFiQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXTtcbiAgcHJpdmF0ZSBvYmpQaGFzZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2luZFJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9ialRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNvbGlkVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEJhc2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEhlaWdodDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsU2xhbnQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFZvbFJpZ2h0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxWb2xPYmxpcXVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmb3JtdWxhVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RyZXNzUGN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdHJlc3NGaWxsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNoZWFyU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNoZWFyRGVnVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0YXJnZXREZWdWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhcmdldEJhbmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blBvdXI6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkF1ZGl0OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNoYWxsZW5nZVBhbmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaGFsbGVuZ2VQcm9tcHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYWxsZW5nZUNob2ljZXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYWxsZW5nZUZlZWRiYWNrOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGF1ZGl0T3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZUNob2ljZXM6IEF1ZGl0Q2hvaWNlW10gPSBbXTtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNiID0gY2I7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5odWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZCcpITtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktb3ZlcmxheScpITtcbiAgICB0aGlzLnN1bW1hcnlUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGV4dCcpITtcblxuICAgIHRoaXMudGFiQnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50YWItYnRuJykpO1xuICAgIHRoaXMub2JqUGhhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqLXBoYXNlJykhO1xuICAgIHRoaXMud2luZFJlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luZC1yZWFkb3V0JykhO1xuICAgIHRoaXMub2JqVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmotdGV4dCcpITtcbiAgICB0aGlzLnNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLXZhbCcpITtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuc29saWRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzb2xpZC10aXRsZScpITtcbiAgICB0aGlzLnZhbEJhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJhc2UnKSE7XG4gICAgdGhpcy52YWxIZWlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWhlaWdodCcpITtcbiAgICB0aGlzLnZhbFNsYW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zbGFudCcpITtcbiAgICB0aGlzLnZhbFZvbFJpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC12b2wtcmlnaHQnKSE7XG4gICAgdGhpcy52YWxWb2xPYmxpcXVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC12b2wtb2JsaXF1ZScpITtcbiAgICB0aGlzLmZvcm11bGFUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zvcm11bGEtdGV4dCcpITtcbiAgICB0aGlzLnN0cmVzc1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHJlc3MtcGN0JykhO1xuICAgIHRoaXMuc3RyZXNzRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHJlc3MtZmlsbCcpITtcblxuICAgIHRoaXMuc2hlYXJTbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hlYXItc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnNoZWFyRGVnVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoZWFyLWRlZy12YWwnKSE7XG4gICAgdGhpcy50YXJnZXREZWdWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWRlZy12YWwnKSE7XG4gICAgdGhpcy50YXJnZXRCYW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1iYW5kJykhO1xuICAgIHRoaXMuYnRuUG91ciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcG91cicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQXVkaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWF1ZGl0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNoYWxsZW5nZVBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYWxsZW5nZS1wYW5lbCcpITtcbiAgICB0aGlzLmNoYWxsZW5nZVByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFsbGVuZ2UtcHJvbXB0JykhO1xuICAgIHRoaXMuY2hhbGxlbmdlQ2hvaWNlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFsbGVuZ2UtY2hvaWNlcycpITtcbiAgICB0aGlzLmNoYWxsZW5nZUZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYWxsZW5nZS1mZWVkYmFjaycpITtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnQoKSk7XG5cbiAgICB0aGlzLnRhYkJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHNvbGlkID0gYnRuLmRhdGFzZXQuc29saWQgYXMgU29saWRUeXBlO1xuICAgICAgICBpZiAoc29saWQpIHRoaXMuY2Iub25TZWxlY3RTb2xpZChzb2xpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2hlYXJTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU2hlYXJJbnB1dChwYXJzZUZsb2F0KHRoaXMuc2hlYXJTbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUG91ci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Qb3VyKCkpO1xuICAgIHRoaXMuYnRuQXVkaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlQXVkaXQoKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0LWNhbScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXNldENhbSgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZyZWVidWlsZCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25GcmVlQnVpbGQoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUmVwbGF5KCkpO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LmRhdGFzZXQuZ2F0ZSA9ICdyZWFkeSc7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdFTlRFUiBTVFVESU8gTEFCJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gIH1cblxuICBwdWJsaWMgb3BlbkF1ZGl0Q2FyZChzb2xpZDogU29saWRUeXBlLCBjdXJyZW50U2hlYXJEZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwZWMgPSBTT0xJRF9TUEVDU1tzb2xpZF07XG4gICAgY29uc3QgeyBzbGFudFVzZWQsIGNob2ljZXMgfSA9IGJ1aWxkQXVkaXRDaG9pY2VzKHNwZWMsIGN1cnJlbnRTaGVhckRlZyk7XG4gICAgdGhpcy5hY3RpdmVDaG9pY2VzID0gY2hvaWNlcztcbiAgICB0aGlzLmF1ZGl0T3BlbiA9IHRydWU7XG4gICAgdGhpcy5jaGFsbGVuZ2VQYW5lbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5jaGFsbGVuZ2VGZWVkYmFjay5jbGFzc05hbWUgPSAnY2hhbGxlbmdlLWZlZWRiYWNrJztcbiAgICB0aGlzLmNoYWxsZW5nZUZlZWRiYWNrLnRleHRDb250ZW50ID0gJyc7XG5cbiAgICB0aGlzLmNoYWxsZW5nZVByb21wdC5pbm5lckhUTUwgPVxuICAgICAgYENvbmNyZXRlIGRlbnNpdHk6IDxzdHJvbmc+JHtzcGVjLmNvbmNyZXRlRGVuc2l0eX0gdC9tXHUwMEIzPC9zdHJvbmc+Ljxici8+YCArXG4gICAgICBgQmFzZSBBcmVhIDxzdHJvbmc+QiA9ICR7c3BlYy5iYXNlQXJlYX0gbVx1MDBCMjwvc3Ryb25nPiwgUGVycC4gSGVpZ2h0IDxzdHJvbmc+aCA9ICR7c3BlYy5wZXJwSGVpZ2h0fSBtPC9zdHJvbmc+LCBTbGFudCBIZWlnaHQgPHN0cm9uZz5sID0gJHtzbGFudFVzZWR9IG08L3N0cm9uZz4uPGJyLz5gICtcbiAgICAgIGBTZWxlY3QgdGhlIHRydWUgc3RydWN0dXJhbCBjb25jcmV0ZSB3ZWlnaHQ6YDtcblxuICAgIHRoaXMuY2hhbGxlbmdlQ2hvaWNlcy5pbm5lckhUTUwgPSAnJztcbiAgICBjaG9pY2VzLmZvckVhY2goKGNob2ljZSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2Nob2ljZS1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gY2hvaWNlLmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uU3VibWl0Q2hvaWNlKGNob2ljZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2hhbGxlbmdlQ2hvaWNlcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dBdWRpdEZlZWRiYWNrKGNob2ljZTogQXVkaXRDaG9pY2UpOiB2b2lkIHtcbiAgICBjb25zdCBidXR0b25zID0gQXJyYXkuZnJvbSh0aGlzLmNoYWxsZW5nZUNob2ljZXMucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jaG9pY2UtYnRuJykpO1xuICAgIGJ1dHRvbnMuZm9yRWFjaCgoYnRuLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmFjdGl2ZUNob2ljZXNbaWR4XTtcbiAgICAgIGlmICghaXRlbSkgcmV0dXJuO1xuICAgICAgaWYgKGl0ZW0uaWQgPT09IGNob2ljZS5pZCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZChjaG9pY2Uua2luZCA9PT0gJ2NvcnJlY3QnID8gJ2NvcnJlY3QnIDogJ3dyb25nJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNoYWxsZW5nZUZlZWRiYWNrLmNsYXNzTmFtZSA9IGBjaGFsbGVuZ2UtZmVlZGJhY2sgJHtjaG9pY2Uua2luZCA9PT0gJ2NvcnJlY3QnID8gJ29rJyA6ICd3YXJuJ31gO1xuICAgIHRoaXMuY2hhbGxlbmdlRmVlZGJhY2sudGV4dENvbnRlbnQgPSBjaG9pY2UuZXhwbGFuYXRpb247XG4gIH1cblxuICBwdWJsaWMgY2xvc2VBdWRpdENhcmQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpdE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNoYWxsZW5nZVBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpc0F1ZGl0T3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpdE9wZW47XG4gIH1cblxuICBwdWJsaWMgc3luYyhzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzU3VtbWFyeSA9IHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgaXNTdW1tYXJ5KTtcblxuICAgIGlmIChpc1N1bW1hcnkpIHtcbiAgICAgIHRoaXMuc3VtbWFyeVRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICBgRmluYWwgQXJjaGl0ZWN0IFNjb3JlOiAke3N0YXRlLnNjb3JlfS4gWW91IHByb3ZlZCBDYXZhbGllcmkncyBQcmluY2lwbGUgYWNyb3NzIFByaXNtcywgQ3lsaW5kZXJzLCBhbmQgQ29uZXNcdTIwMTRob3Jpem9udGFsIHNoZWFyaW5nIGNoYW5nZXMgc2xhbnQgaGVpZ2h0IGwsIG5ldmVyIHBlcnBlbmRpY3VsYXIgaGVpZ2h0IGggb3Igdm9sdW1lIFYhYDtcbiAgICB9XG5cbiAgICBjb25zdCBzcGVjID0gU09MSURfU1BFQ1Nbc3RhdGUuc29saWRdO1xuICAgIGNvbnN0IHNsYW50ID0gY29tcHV0ZVNsYW50SGVpZ2h0KHNwZWMucGVycEhlaWdodCwgc3RhdGUuc2hlYXJEZWcpO1xuICAgIGNvbnN0IHZvbCA9IGNvbXB1dGVWb2x1bWUoc3BlYyk7XG5cbiAgICAvLyBUYWJzXG4gICAgdGhpcy50YWJCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5zb2xpZCBhcyBTb2xpZFR5cGU7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaWQgPT09IHN0YXRlLnNvbGlkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc3RhdGUuY29tcGxldGVkU29saWRzLmluY2x1ZGVzKGlkKSk7XG4gICAgfSk7XG5cbiAgICAvLyBTY29yZVxuICAgIHRoaXMuc2NvcmVWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpO1xuXG4gICAgLy8gT2JqZWN0aXZlIGJhbm5lclxuICAgIGNvbnN0IHdpbmREaXJMYWJlbCA9IHNwZWMud2luZFRhcmdldERlZyA+PSAwID8gJ1JJR0hUJyA6ICdMRUZUJztcbiAgICB0aGlzLndpbmRSZWFkb3V0LnRleHRDb250ZW50ID0gYEdBTEU6ICR7TWF0aC5hYnMoc3BlYy53aW5kVGFyZ2V0RGVnKX1cdTAwQjAgJHt3aW5kRGlyTGFiZWx9YDtcblxuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IGRyYWdIaW50ID0gaXNDb2Fyc2UgPyAnRHJhZyB0b3dlciBvciBzbGlkZXInIDogJ0RyYWcgb2JsaXF1ZSB0b3dlciBvciBzbGlkZXInO1xuXG4gICAgaWYgKHN0YXRlLnBoYXNlID09PSAnd2luZCcpIHtcbiAgICAgIHRoaXMub2JqUGhhc2UudGV4dENvbnRlbnQgPSAnUEhBU0UgMSAvIDMgXHUyMDIyIFdJTkQgREVGTEVDVElPTic7XG4gICAgICB0aGlzLm9ialRleHQudGV4dENvbnRlbnQgPSBgJHtkcmFnSGludH0gdG8gbGVhbiAke01hdGguYWJzKHNwZWMud2luZFRhcmdldERlZyl9XHUwMEIwICR7d2luZERpckxhYmVsfSBzbyBhY3J5bGljIHNsYWJzIGdsb3cgY29vbCBjeWFuLmA7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3BvdXInKSB7XG4gICAgICB0aGlzLm9ialBoYXNlLnRleHRDb250ZW50ID0gJ1BIQVNFIDIgLyAzIFx1MjAyMiBDQVZBTElFUkkgTElRVUlEIFBST09GJztcbiAgICAgIHRoaXMub2JqVGV4dC50ZXh0Q29udGVudCA9ICdXaW5kIHN0YWJpbGl6ZWQhIFRhcCBQT1VSIExJUVVJRCB0byBmaWxsIGJvdGggc29saWRzIGFuZCBwcm92ZSBlcXVhbCB2b2x1bWUuJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnBoYXNlID09PSAnYXVkaXQnKSB7XG4gICAgICB0aGlzLm9ialBoYXNlLnRleHRDb250ZW50ID0gJ1BIQVNFIDMgLyAzIFx1MjAyMiBDT05DUkVURSBXRUlHSFQgQVVESVQnO1xuICAgICAgdGhpcy5vYmpUZXh0LnRleHRDb250ZW50ID0gJ1ZvbHVtZXMgbWF0Y2ghIE9wZW4gV0VJR0hUIEFVRElUIGFuZCBjYWxjdWxhdGUgd2VpZ2h0IHVzaW5nIHBlcnBlbmRpY3VsYXIgaGVpZ2h0IGguJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vYmpQaGFzZS50ZXh0Q29udGVudCA9ICdCTFVFUFJJTlQgQ0VSVElGSUVEIFx1MjAyMiBGUkVFIEVYUEVSSU1FTlQnO1xuICAgICAgdGhpcy5vYmpUZXh0LnRleHRDb250ZW50ID0gJ1NvbGlkIGNlcnRpZmllZCEgU2hlYXIgZnJlZWx5LCByZS1wb3VyIGZsdWlkLCBvciBzd2l0Y2ggdG8gdGhlIG5leHQgc29saWQgdGFiLic7XG4gICAgfVxuXG4gICAgLy8gVGVsZW1ldHJ5IG1ldHJpY3NcbiAgICB0aGlzLnNvbGlkVGl0bGUudGV4dENvbnRlbnQgPSBzcGVjLm5hbWU7XG4gICAgdGhpcy52YWxCYXNlLnRleHRDb250ZW50ID0gYCR7c3BlYy5iYXNlQXJlYS50b0ZpeGVkKDEpfSBtXHUwMEIyYDtcbiAgICB0aGlzLnZhbEhlaWdodC50ZXh0Q29udGVudCA9IGAke3NwZWMucGVycEhlaWdodC50b0ZpeGVkKDEpfSBtYDtcbiAgICB0aGlzLnZhbFNsYW50LnRleHRDb250ZW50ID0gYCR7c2xhbnQudG9GaXhlZCgxKX0gbWA7XG4gICAgY29uc3QgZmlsbGVkVm9sID0gdm9sICogKHN0YXRlLmxpcXVpZExldmVsID4gMC4wMiA/IHN0YXRlLmxpcXVpZExldmVsIDogMSk7XG4gICAgdGhpcy52YWxWb2xSaWdodC50ZXh0Q29udGVudCA9IGAke2ZpbGxlZFZvbC50b0ZpeGVkKDEpfSBtXHUwMEIzYDtcbiAgICB0aGlzLnZhbFZvbE9ibGlxdWUudGV4dENvbnRlbnQgPSBgJHtmaWxsZWRWb2wudG9GaXhlZCgxKX0gbVx1MDBCM2A7XG5cbiAgICBpZiAoc3BlYy5pZCA9PT0gJ2NvbmUnKSB7XG4gICAgICB0aGlzLmZvcm11bGFUZXh0LnRleHRDb250ZW50ID0gYFYgPSBcdTIxNTNcdTAwQjdCXHUwMEI3aCA9IFx1MjE1M1x1MDBENyR7c3BlYy5iYXNlQXJlYX1cdTAwRDcke3NwZWMucGVycEhlaWdodH0gPSAke3ZvbC50b0ZpeGVkKDApfSBtXHUwMEIzYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb3JtdWxhVGV4dC50ZXh0Q29udGVudCA9IGBWID0gQlx1MDBCN2ggPSAke3NwZWMuYmFzZUFyZWF9XHUwMEQ3JHtzcGVjLnBlcnBIZWlnaHR9ID0gJHt2b2wudG9GaXhlZCgwKX0gbVx1MDBCM2A7XG4gICAgfVxuXG4gICAgLy8gV2luZCBzdHJlc3MgbWV0ZXJcbiAgICBjb25zdCBzdHJlc3NWYWwgPSBNYXRoLm1heChzdGF0ZS53aW5kU3RyZXNzLCBzdGF0ZS5vdmVybG9hZEZsYXNoKTtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHN0cmVzc1ZhbCAqIDEwMCk7XG4gICAgdGhpcy5zdHJlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoOCwgcGN0KX0lYDtcbiAgICBpZiAoc3RhdGUub3ZlcmxvYWRGbGFzaCA+IDAuMTUpIHtcbiAgICAgIHRoaXMuc3RyZXNzUGN0LnRleHRDb250ZW50ID0gJ09WRVJMT0FEISc7XG4gICAgICB0aGlzLnN0cmVzc1BjdC5jbGFzc05hbWUgPSAnbWV0cmljLXZhbCBhbWJlcic7XG4gICAgICB0aGlzLnN0cmVzc0ZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjU1MjIsICNmZjIyMDApJztcbiAgICB9IGVsc2UgaWYgKHN0cmVzc1ZhbCA+IDAuNDUpIHtcbiAgICAgIHRoaXMuc3RyZXNzUGN0LnRleHRDb250ZW50ID0gYEhJR0ggKCR7cGN0fSUpYDtcbiAgICAgIHRoaXMuc3RyZXNzUGN0LmNsYXNzTmFtZSA9ICdtZXRyaWMtdmFsIGFtYmVyJztcbiAgICAgIHRoaXMuc3RyZXNzRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmYWEzMywgI2ZmNTUyMiknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0cmVzc1BjdC50ZXh0Q29udGVudCA9ICdTVEFCTEUnO1xuICAgICAgdGhpcy5zdHJlc3NQY3QuY2xhc3NOYW1lID0gJ21ldHJpYy12YWwgY3lhbic7XG4gICAgICB0aGlzLnN0cmVzc0ZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMzYmU0ZmYsICM0ZWYyYTEpJztcbiAgICB9XG5cbiAgICAvLyBTaGVhciBzbGlkZXIgJiB0YXJnZXQgYmFuZFxuICAgIGNvbnN0IHJvdW5kZWRTaGVhciA9IE1hdGgucm91bmQoc3RhdGUuc2hlYXJEZWcgKiAxMCkgLyAxMDtcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zaGVhclNsaWRlcikge1xuICAgICAgdGhpcy5zaGVhclNsaWRlci52YWx1ZSA9IFN0cmluZyhyb3VuZGVkU2hlYXIpO1xuICAgIH1cbiAgICBjb25zdCBzaWduID0gcm91bmRlZFNoZWFyID4gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMuc2hlYXJEZWdWYWwudGV4dENvbnRlbnQgPSBgJHtzaWdufSR7cm91bmRlZFNoZWFyLnRvRml4ZWQoMCl9XHUwMEIwYDtcblxuICAgIGNvbnN0IGxvID0gc3BlYy53aW5kVGFyZ2V0RGVnIC0gc3BlYy53aW5kVG9sZXJhbmNlRGVnO1xuICAgIGNvbnN0IGhpID0gc3BlYy53aW5kVGFyZ2V0RGVnICsgc3BlYy53aW5kVG9sZXJhbmNlRGVnO1xuICAgIHRoaXMudGFyZ2V0RGVnVmFsLnRleHRDb250ZW50ID0gYFRBUkdFVDogJHtsbyA+IDAgPyAnKycgOiAnJ30ke2xvfVx1MDBCMCB0byAke2hpID4gMCA/ICcrJyA6ICcnfSR7aGl9XHUwMEIwYDtcbiAgICBjb25zdCBsZWZ0UGN0ID0gKChsbyArIDQwKSAvIDgwKSAqIDEwMDtcbiAgICBjb25zdCB3aWR0aFBjdCA9ICgoaGkgLSBsbykgLyA4MCkgKiAxMDA7XG4gICAgdGhpcy50YXJnZXRCYW5kLnN0eWxlLmxlZnQgPSBgJHtsZWZ0UGN0fSVgO1xuICAgIHRoaXMudGFyZ2V0QmFuZC5zdHlsZS53aWR0aCA9IGAke3dpZHRoUGN0fSVgO1xuXG4gICAgLy8gQnV0dG9uIGhpZ2hsaWdodHMgZ3VpZGluZyB0aGUgcGxheWVyIHNtb290aGx5IHRocm91Z2ggcGhhc2VzXG4gICAgdGhpcy5idG5Qb3VyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZ2hsaWdodCcsIHN0YXRlLnBoYXNlID09PSAncG91cicpO1xuICAgIHRoaXMuYnRuUG91ci50ZXh0Q29udGVudCA9IHN0YXRlLmxpcXVpZExldmVsID4gMC45OCA/ICdSRS1QT1VSIExJUVVJRCcgOiAnUE9VUiBMSVFVSUQnO1xuICAgIHRoaXMuYnRuQXVkaXQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaGxpZ2h0Jywgc3RhdGUucGhhc2UgPT09ICdhdWRpdCcpO1xuICB9XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHR5cGUgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2FybXVwT3B0aW9ucyB7XG4gIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIGNhbWVyYTogVEhSRUUuQ2FtZXJhO1xuICBjb21wb3Nlcj86IEVmZmVjdENvbXBvc2VyO1xuICBkZWZlcnJlZE9iamVjdHM/OiBUSFJFRS5PYmplY3QzRFtdO1xuICB0ZXh0dXJlcz86IFRIUkVFLlRleHR1cmVbXTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHdhcm11cFNoYWRlcnMoe1xuICByZW5kZXJlcixcbiAgc2NlbmUsXG4gIGNhbWVyYSxcbiAgY29tcG9zZXIsXG4gIGRlZmVycmVkT2JqZWN0cyA9IFtdLFxuICB0ZXh0dXJlcyA9IFtdLFxufTogV2FybXVwT3B0aW9ucyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzYXZlZFN0YXRlOiBBcnJheTx7XG4gICAgb2JqOiBUSFJFRS5PYmplY3QzRDtcbiAgICB2aXNpYmxlOiBib29sZWFuO1xuICAgIGZydXN0dW1DdWxsZWQ6IGJvb2xlYW47XG4gIH0+ID0gW107XG5cbiAgY29uc3QgbGl2ZVZpc2libGVMaWdodHMgPSBuZXcgU2V0PFRIUkVFLkxpZ2h0PigpO1xuICBzY2VuZS50cmF2ZXJzZVZpc2libGUoKG9iaikgPT4ge1xuICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkgbGl2ZVZpc2libGVMaWdodHMuYWRkKG9iaik7XG4gIH0pO1xuXG4gIGNvbnN0IHN0YWdpbmdHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBzdGFnaW5nR3JvdXAubmFtZSA9ICdfU2hhZGVyV2FybXVwU3RhZ2luZyc7XG4gIGZvciAoY29uc3Qgb2JqIG9mIGRlZmVycmVkT2JqZWN0cykge1xuICAgIGlmICghb2JqLnBhcmVudCkgc3RhZ2luZ0dyb3VwLmFkZChvYmopO1xuICB9XG4gIGlmIChzdGFnaW5nR3JvdXAuY2hpbGRyZW4ubGVuZ3RoID4gMCkgc2NlbmUuYWRkKHN0YWdpbmdHcm91cCk7XG5cbiAgY29uc3QgcHJldlRhcmdldCA9IHJlbmRlcmVyLmdldFJlbmRlclRhcmdldCgpO1xuICBjb25zdCB1c2VzT2Zmc2NyZWVuUGFzcyA9XG4gICAgY29tcG9zZXIgIT09IHVuZGVmaW5lZCAmJlxuICAgIGNvbXBvc2VyLnBhc3Nlcy5maWx0ZXIoKHBhc3MpID0+IHBhc3MuZW5hYmxlZCkubGVuZ3RoID4gMTtcblxuICB0cnkge1xuICAgIHNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkge1xuICAgICAgICBpZiAob2JqLnZpc2libGUgJiYgIWxpdmVWaXNpYmxlTGlnaHRzLmhhcyhvYmopKSB7XG4gICAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICAgIG9iaixcbiAgICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgb2JqLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuQ2FtZXJhKSByZXR1cm47XG4gICAgICBpZiAoIW9iai52aXNpYmxlIHx8IG9iai5mcnVzdHVtQ3VsbGVkKSB7XG4gICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgb2JqLFxuICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICB9KTtcbiAgICAgICAgb2JqLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBvYmouZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0ZXggb2YgdGV4dHVyZXMpIHJlbmRlcmVyLmluaXRUZXh0dXJlKHRleCk7XG5cbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MgJiYgY29tcG9zZXIpIHtcbiAgICAgIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChjb21wb3Nlci5yZWFkQnVmZmVyKTtcbiAgICB9XG4gICAgYXdhaXQgcmVuZGVyZXIuY29tcGlsZUFzeW5jKHNjZW5lLCBjYW1lcmEpO1xuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcykgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KHByZXZUYXJnZXQpO1xuXG4gICAgaWYgKGNvbXBvc2VyKSBjb21wb3Nlci5yZW5kZXIoKTtcbiAgICBlbHNlIHJlbmRlcmVyLnJlbmRlcihzY2VuZSwgY2FtZXJhKTtcblxuICAgIGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gcmVzb2x2ZSgpKSk7XG4gIH0gZmluYWxseSB7XG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzKSByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQocHJldlRhcmdldCk7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBzYXZlZFN0YXRlKSB7XG4gICAgICBlbnRyeS5vYmoudmlzaWJsZSA9IGVudHJ5LnZpc2libGU7XG4gICAgICBlbnRyeS5vYmouZnJ1c3R1bUN1bGxlZCA9IGVudHJ5LmZydXN0dW1DdWxsZWQ7XG4gICAgfVxuICAgIGlmIChzdGFnaW5nR3JvdXAucGFyZW50KSB7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIFsuLi5zdGFnaW5nR3JvdXAuY2hpbGRyZW5dKSBzdGFnaW5nR3JvdXAucmVtb3ZlKGNoaWxkKTtcbiAgICAgIHNjZW5lLnJlbW92ZShzdGFnaW5nR3JvdXApO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5pbXBvcnQgeyBSZW5kZXJQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1JlbmRlclBhc3MuanMnO1xuaW1wb3J0IHsgVW5yZWFsQmxvb21QYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1VucmVhbEJsb29tUGFzcy5qcyc7XG5pbXBvcnQgeyBPdXRwdXRQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL091dHB1dFBhc3MuanMnO1xuaW1wb3J0IHsgUm9vbUVudmlyb25tZW50IH0gZnJvbSAndGhyZWUvYWRkb25zL2Vudmlyb25tZW50cy9Sb29tRW52aXJvbm1lbnQuanMnO1xuaW1wb3J0IHsgT0JMSVFVRV9UT1dFUl9YLCBSSUdIVF9UT1dFUl9YIH0gZnJvbSAnLi90b3dlcnMnO1xuXG5leHBvcnQgY2xhc3MgU3R1ZGlvU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHB1YmxpYyByZWFkb25seSBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIHB1YmxpYyByZWFkb25seSBjYW1lcmE6IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhO1xuICBwdWJsaWMgcmVhZG9ubHkgY29udHJvbHM6IE9yYml0Q29udHJvbHM7XG4gIHB1YmxpYyByZWFkb25seSBjb21wb3NlcjogRWZmZWN0Q29tcG9zZXI7XG4gIHB1YmxpYyByZWFkb25seSB3aW5kVHVyYmluZUdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHB1YmxpYyByZWFkb25seSBsb2FkZWRUZXh0dXJlczogVEhSRUUuVGV4dHVyZVtdID0gW107XG5cbiAgcHJpdmF0ZSBibG9vbVBhc3M6IFVucmVhbEJsb29tUGFzcztcbiAgcHJpdmF0ZSBwbXJlbUdlbmVyYXRvcjogVEhSRUUuUE1SRU1HZW5lcmF0b3I7XG4gIHByaXZhdGUgZW52UlQ6IFRIUkVFLldlYkdMUmVuZGVyVGFyZ2V0O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoe1xuICAgICAgY2FudmFzLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDEuNSkpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4xNTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC50eXBlID0gVEhSRUUuUENGU2hhZG93TWFwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBUSFJFRS5TY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IG5ldyBUSFJFRS5Db2xvcigweDBkMTYyNCk7XG4gICAgdGhpcy5zY2VuZS5mb2cgPSBuZXcgVEhSRUUuRm9nRXhwMigweDBkMTYyNCwgMC4wMjgpO1xuXG4gICAgLy8gU3VidGxlIHN0dWRpbyByZWZsZWN0aW9uIGVudmlyb25tZW50IGZvciBjcmlzcCBhY3J5bGljIGhpZ2hsaWdodHNcbiAgICB0aGlzLnBtcmVtR2VuZXJhdG9yID0gbmV3IFRIUkVFLlBNUkVNR2VuZXJhdG9yKHRoaXMucmVuZGVyZXIpO1xuICAgIHRoaXMuZW52UlQgPSB0aGlzLnBtcmVtR2VuZXJhdG9yLmZyb21TY2VuZShuZXcgUm9vbUVudmlyb25tZW50KCksIDAuMDQpO1xuICAgIHRoaXMuc2NlbmUuZW52aXJvbm1lbnQgPSB0aGlzLmVudlJULnRleHR1cmU7XG4gICAgdGhpcy5zY2VuZS5lbnZpcm9ubWVudEludGVuc2l0eSA9IDAuNTU7XG5cbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg0Miwgd2luZG93LmlubmVyV2lkdGggLyB3aW5kb3cuaW5uZXJIZWlnaHQsIDAuMSwgMTIwKTtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoMC4xLCA0LjksIDExLjQpO1xuXG4gICAgdGhpcy5jb250cm9scyA9IG5ldyBPcmJpdENvbnRyb2xzKHRoaXMuY2FtZXJhLCBjYW52YXMpO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlRGFtcGluZyA9IHRydWU7XG4gICAgdGhpcy5jb250cm9scy5kYW1waW5nRmFjdG9yID0gMC4wODtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMCwgMi4zNSwgMCk7XG4gICAgdGhpcy5jb250cm9scy5taW5EaXN0YW5jZSA9IDYuMjtcbiAgICB0aGlzLmNvbnRyb2xzLm1heERpc3RhbmNlID0gMTkuMDtcbiAgICB0aGlzLmNvbnRyb2xzLm1pblBvbGFyQW5nbGUgPSAwLjI4O1xuICAgIHRoaXMuY29udHJvbHMubWF4UG9sYXJBbmdsZSA9IE1hdGguUEkgKiAwLjQ3O1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlUGFuID0gZmFsc2U7XG4gICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcblxuICAgIHRoaXMuc2V0dXBMaWdodGluZygpO1xuICAgIHRoaXMuc2V0dXBTdHVkaW9GbG9vcigpO1xuXG4gICAgdGhpcy5jb21wb3NlciA9IG5ldyBFZmZlY3RDb21wb3Nlcih0aGlzLnJlbmRlcmVyKTtcbiAgICBjb25zdCByZW5kZXJQYXNzID0gbmV3IFJlbmRlclBhc3ModGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpO1xuICAgIHRoaXMuYmxvb21QYXNzID0gbmV3IFVucmVhbEJsb29tUGFzcyhcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IyKE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lcldpZHRoICogMC41KSwgTWF0aC5tYXgoMSwgd2luZG93LmlubmVySGVpZ2h0ICogMC41KSksXG4gICAgICAwLjMyLFxuICAgICAgMC40NSxcbiAgICAgIDAuNzhcbiAgICApO1xuICAgIGNvbnN0IG91dHB1dFBhc3MgPSBuZXcgT3V0cHV0UGFzcygpO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyhyZW5kZXJQYXNzKTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3ModGhpcy5ibG9vbVBhc3MpO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyhvdXRwdXRQYXNzKTtcblxuICAgIHRoaXMucmVzaXplKHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExpZ2h0aW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IGhlbWkgPSBuZXcgVEhSRUUuSGVtaXNwaGVyZUxpZ2h0KDB4Y2JlOGZmLCAweDFhMjgzYywgMS41NSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoaGVtaSk7XG5cbiAgICBjb25zdCBrZXkgPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgweGYyZjhmZiwgMi42KTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDYuNSwgMTIuNSwgOC41KTtcbiAgICBrZXkuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAga2V5LnNoYWRvdy5tYXBTaXplLnNldCgxMDI0LCAxMDI0KTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5uZWFyID0gMjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5mYXIgPSAzMjtcbiAgICBjb25zdCBkID0gMTA7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEubGVmdCA9IC1kO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLnJpZ2h0ID0gZDtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS50b3AgPSBkO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLmJvdHRvbSA9IC1kO1xuICAgIGtleS5zaGFkb3cuYmlhcyA9IC0wLjAwMDU7XG4gICAgdGhpcy5zY2VuZS5hZGQoa2V5KTtcblxuICAgIGNvbnN0IHJpbSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4NDJkNmZmLCAxLjE1KTtcbiAgICByaW0ucG9zaXRpb24uc2V0KC04LjAsIDYuMCwgLTcuNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQocmltKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBTdHVkaW9GbG9vcigpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXhMb2FkZXIgPSBuZXcgVEhSRUUuVGV4dHVyZUxvYWRlcigpO1xuICAgIGNvbnN0IHNsYXRlVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy9zdHVkaW9fc2xhdGUuanBnJyk7XG4gICAgc2xhdGVUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHNsYXRlVGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgc2xhdGVUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICBzbGF0ZVRleC5yZXBlYXQuc2V0KDgsIDgpO1xuICAgIHRoaXMubG9hZGVkVGV4dHVyZXMucHVzaChzbGF0ZVRleCk7XG5cbiAgICBjb25zdCBmbG9vckdlbyA9IG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDQ2LCA0Nik7XG4gICAgY29uc3QgZmxvb3JNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBzbGF0ZVRleCxcbiAgICAgIGNvbG9yOiAweDYyN2M5OSxcbiAgICAgIHJvdWdobmVzczogMC43MixcbiAgICAgIG1ldGFsbmVzczogMC4xNCxcbiAgICB9KTtcbiAgICBjb25zdCBmbG9vciA9IG5ldyBUSFJFRS5NZXNoKGZsb29yR2VvLCBmbG9vck1hdCk7XG4gICAgZmxvb3Iucm90YXRpb24ueCA9IC1NYXRoLlBJIC8gMjtcbiAgICBmbG9vci5wb3NpdGlvbi55ID0gMDtcbiAgICBmbG9vci5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLmFkZChmbG9vcik7XG5cbiAgICAvLyBDcmlzcCBhcmNoaXRlY3R1cmFsIGNvb3JkaW5hdGUgZ3JpZCBzbGlnaHRseSBhYm92ZSB0aGUgZHJhZnRpbmcgZmxvb3JcbiAgICBjb25zdCBncmlkID0gbmV3IFRIUkVFLkdyaWRIZWxwZXIoMzIsIDMyLCAweDJkNjk5MiwgMHgxYjMzNGMpO1xuICAgIGdyaWQucG9zaXRpb24ueSA9IDAuMDEyO1xuICAgIHRoaXMuc2NlbmUuYWRkKGdyaWQpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGxvYWRTdHVkaW9Qcm9wcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuICAgIGNvbnN0IGxvYWRPbmUgPSAodXJsOiBzdHJpbmcpID0+XG4gICAgICBuZXcgUHJvbWlzZTxUSFJFRS5Hcm91cD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgICAgICBsb2FkZXIubG9hZCh1cmwsIChnbHRmKSA9PiByZXNvbHZlKGdsdGYuc2NlbmUpLCB1bmRlZmluZWQsIHJlamVjdCk7XG4gICAgICB9KTtcblxuICAgIGNvbnN0IFtwZWRlc3RhbFRlbXBsYXRlLCB0dXJiaW5lU2NlbmUsIHRhbmtTY2VuZV0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkT25lKCdhc3NldHMvbW9kZWxzL3BlZGVzdGFsLmdsYicpLFxuICAgICAgbG9hZE9uZSgnYXNzZXRzL21vZGVscy93aW5kX3R1cmJpbmUuZ2xiJyksXG4gICAgICBsb2FkT25lKCdhc3NldHMvbW9kZWxzL2ZsdWlkX3RhbmsuZ2xiJyksXG4gICAgXSk7XG5cbiAgICBjb25zdCBwcmVwU2hhZG93cyA9IChyb290OiBUSFJFRS5PYmplY3QzRCkgPT4ge1xuICAgICAgcm9vdC50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICAgIGlmICgob2JqIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkge1xuICAgICAgICAgIG9iai5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICBvYmoucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICBjb25zdCBsZWZ0UGVkZXN0YWwgPSBwZWRlc3RhbFRlbXBsYXRlLmNsb25lKHRydWUpO1xuICAgIGxlZnRQZWRlc3RhbC5wb3NpdGlvbi5zZXQoUklHSFRfVE9XRVJfWCwgMCwgMCk7XG4gICAgcHJlcFNoYWRvd3MobGVmdFBlZGVzdGFsKTtcbiAgICB0aGlzLnNjZW5lLmFkZChsZWZ0UGVkZXN0YWwpO1xuXG4gICAgY29uc3QgcmlnaHRQZWRlc3RhbCA9IHBlZGVzdGFsVGVtcGxhdGUuY2xvbmUodHJ1ZSk7XG4gICAgcmlnaHRQZWRlc3RhbC5wb3NpdGlvbi5zZXQoT0JMSVFVRV9UT1dFUl9YLCAwLCAwKTtcbiAgICBwcmVwU2hhZG93cyhyaWdodFBlZGVzdGFsKTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaWdodFBlZGVzdGFsKTtcblxuICAgIHByZXBTaGFkb3dzKHR1cmJpbmVTY2VuZSk7XG4gICAgdGhpcy53aW5kVHVyYmluZUdyb3VwLmFkZCh0dXJiaW5lU2NlbmUpO1xuICAgIHRoaXMud2luZFR1cmJpbmVHcm91cC5wb3NpdGlvbi5zZXQoT0JMSVFVRV9UT1dFUl9YICsgNC4zLCAwLCAwKTtcbiAgICB0aGlzLndpbmRUdXJiaW5lR3JvdXAucm90YXRpb24ueSA9IE1hdGguUEk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy53aW5kVHVyYmluZUdyb3VwKTtcblxuICAgIHByZXBTaGFkb3dzKHRhbmtTY2VuZSk7XG4gICAgdGFua1NjZW5lLnBvc2l0aW9uLnNldChSSUdIVF9UT1dFUl9YIC0gMi45NSwgMCwgLTEuNjUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRhbmtTY2VuZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0V2luZERpcmVjdGlvbih0YXJnZXREZWc6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEtlZXAgdGhlIHdpbmQgdHVyYmluZSBjbGVhbmx5IG9uIHRoZSBvdXRlciByaWdodCBwZXJpbWV0ZXIgc28gdGhlIGNlbnRlciBzaWdodGxpbmUgc3RheXMgdW5vYnN0cnVjdGVkXG4gICAgaWYgKHRhcmdldERlZyA+PSAwKSB7XG4gICAgICB0aGlzLndpbmRUdXJiaW5lR3JvdXAucG9zaXRpb24uc2V0KE9CTElRVUVfVE9XRVJfWCArIDQuMzUsIDAsIC0xLjY1KTtcbiAgICAgIHRoaXMud2luZFR1cmJpbmVHcm91cC5yb3RhdGlvbi55ID0gTWF0aC5QSSAtIDAuMzU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2luZFR1cmJpbmVHcm91cC5wb3NpdGlvbi5zZXQoT0JMSVFVRV9UT1dFUl9YICsgNC4zNSwgMCwgMC4zNSk7XG4gICAgICB0aGlzLndpbmRUdXJiaW5lR3JvdXAucm90YXRpb24ueSA9IE1hdGguUEkgKyAwLjE4O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldENhbWVyYSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoMC4xLCA0LjksIDExLjQpO1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCgwLCAyLjM1LCAwKTtcbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEsIGhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgLy8gU2xpZ2h0IEZPViB3aWRlbmluZyBvbiBuYXJyb3cgdmlld3BvcnRzIHNvIGJvdGggcGVkZXN0YWxzIHN0YXkgY29tZm9ydGFibHkgZnJhbWVkXG4gICAgdGhpcy5jYW1lcmEuZm92ID0gdyAvIGggPCAxLjM1ID8gNDkgOiA0MjtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgICB0aGlzLmNvbXBvc2VyLnNldFNpemUodywgaCk7XG4gICAgdGhpcy5ibG9vbVBhc3Muc2V0U2l6ZShNYXRoLm1heCgxLCB3ICogMC41KSwgTWF0aC5tYXgoMSwgaCAqIDAuNSkpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgIHRoaXMuY29tcG9zZXIucmVuZGVyKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgdHlwZSB7IFNvbGlkVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0xBQl9DT1VOVCA9IDE4O1xuZXhwb3J0IGNvbnN0IFRPV0VSX1ZJU1VBTF9IRUlHSFQgPSA0LjI7XG5leHBvcnQgY29uc3QgVE9XRVJfQkFTRV9ZID0gMC40NTsgLy8gc2l0cyBmbHVzaCBvbiB0b3Agb2YgcGVkZXN0YWwuZ2xiXG5leHBvcnQgY29uc3QgUklHSFRfVE9XRVJfWCA9IC0yLjg1O1xuZXhwb3J0IGNvbnN0IE9CTElRVUVfVE9XRVJfWCA9IDIuNTU7XG5cbmludGVyZmFjZSBTbGFiQXNzZW1ibHkge1xuICBncm91cDogVEhSRUUuR3JvdXA7XG4gIHNsYWJzOiBUSFJFRS5NZXNoW107XG4gIGVkZ2VzOiBUSFJFRS5MaW5lU2VnbWVudHNbXTtcbiAgbGlxdWlkU2xhYnM6IFRIUkVFLk1lc2hbXTtcbn1cblxuZXhwb3J0IGNsYXNzIENhdmFsaWVyaVRvd2VycyB7XG4gIHB1YmxpYyByZWFkb25seSByb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHB1YmxpYyByZWFkb25seSBvYmxpcXVlSGl0VGFyZ2V0czogVEhSRUUuT2JqZWN0M0RbXSA9IFtdO1xuICBwdWJsaWMgcmVhZG9ubHkgZHJhZ0hhbmRsZTogVEhSRUUuTWVzaDtcblxuICBwcml2YXRlIHJpZ2h0QXNzZW1ibHk6IFNsYWJBc3NlbWJseTtcbiAgcHJpdmF0ZSBvYmxpcXVlQXNzZW1ibHk6IFNsYWJBc3NlbWJseTtcbiAgcHJpdmF0ZSBjdXJyZW50U29saWQ6IFNvbGlkVHlwZSA9ICdwcmlzbSc7XG5cbiAgLy8gU2hhcmVkIG1hdGVyaWFscyAobXV0YXRlZCB2aWEgdW5pZm9ybXMvY29sb3JzLCBuZXZlciB0b2dnbGluZyB0cmFuc3BhcmVudC9uZWVkc1VwZGF0ZSlcbiAgcHJpdmF0ZSByaWdodEFjcnlsaWNNYXQ6IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsO1xuICBwcml2YXRlIG9ibGlxdWVBY3J5bGljTWF0OiBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbDtcbiAgcHJpdmF0ZSByaWdodEVkZ2VNYXQ6IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsO1xuICBwcml2YXRlIG9ibGlxdWVFZGdlTWF0OiBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbDtcbiAgcHJpdmF0ZSBsaXF1aWRNYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsO1xuICBwcml2YXRlIGhhbmRsZU1hdDogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG5cbiAgLy8gM0QgTWVhc3VyZW1lbnQgTGFzZXIgR3VpZGVzIChQZXJwZW5kaWN1bGFyIEhlaWdodCBoIHZzIFNsYW50IEhlaWdodCBsKVxuICBwcml2YXRlIHBlcnBMaW5lOiBUSFJFRS5MaW5lO1xuICBwcml2YXRlIHBlcnBGb290TWFya2VyOiBUSFJFRS5MaW5lO1xuICBwcml2YXRlIHNsYW50TGluZTogVEhSRUUuTGluZTtcbiAgcHJpdmF0ZSByaWdodEhlaWdodExpbmU6IFRIUkVFLkxpbmU7XG4gIHByaXZhdGUgdG9wTGV2ZWxCZWFtOiBUSFJFRS5MaW5lO1xuXG4gIC8vIENhY2hlZCBnZW9tZXRyaWVzIHBlciBzb2xpZCB0eXBlIHNvIHN3aXRjaGluZyBpcyBpbnN0YW50IGFuZCBsZWFrLWZyZWVcbiAgcHJpdmF0ZSBzbGFiR2VvczogUmVjb3JkPFNvbGlkVHlwZSwgVEhSRUUuQnVmZmVyR2VvbWV0cnlbXT47XG4gIHByaXZhdGUgZWRnZUdlb3M6IFJlY29yZDxTb2xpZFR5cGUsIFRIUkVFLkVkZ2VzR2VvbWV0cnlbXT47XG4gIHByaXZhdGUgbGlxdWlkR2VvczogUmVjb3JkPFNvbGlkVHlwZSwgVEhSRUUuQnVmZmVyR2VvbWV0cnlbXT47XG5cbiAgcHJpdmF0ZSByZWFkb25seSBjeWFuQ29sb3IgPSBuZXcgVEhSRUUuQ29sb3IoMHgyYmUzZmYpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvb2xHbGFzc0NvbG9yID0gbmV3IFRIUkVFLkNvbG9yKDB4ODhlNmZmKTtcbiAgcHJpdmF0ZSByZWFkb25seSBzdHJlc3NPcmFuZ2UgPSBuZXcgVEhSRUUuQ29sb3IoMHhmZjY0MjIpO1xuICBwcml2YXRlIHJlYWRvbmx5IG92ZXJsb2FkUmVkID0gbmV3IFRIUkVFLkNvbG9yKDB4ZmYzMzE0KTtcbiAgcHJpdmF0ZSByZWFkb25seSB0bXBDb2xvciA9IG5ldyBUSFJFRS5Db2xvcigpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMucmlnaHRBY3J5bGljTWF0ID0gbmV3IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDljZWNmZixcbiAgICAgIGVtaXNzaXZlOiAweDBiNGM2NixcbiAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjM1LFxuICAgICAgcm91Z2huZXNzOiAwLjE2LFxuICAgICAgbWV0YWxuZXNzOiAwLjA1LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjM4LFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG5cbiAgICB0aGlzLm9ibGlxdWVBY3J5bGljTWF0ID0gbmV3IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDc2ZGNmNSxcbiAgICAgIGVtaXNzaXZlOiAweDBhNTM2ZSxcbiAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjI4LFxuICAgICAgcm91Z2huZXNzOiAwLjE0LFxuICAgICAgbWV0YWxuZXNzOiAwLjA4LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjQyLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG5cbiAgICB0aGlzLnJpZ2h0RWRnZU1hdCA9IG5ldyBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHg1YmRjZmYsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuNjgsXG4gICAgfSk7XG5cbiAgICB0aGlzLm9ibGlxdWVFZGdlTWF0ID0gbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDNiZThmZixcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC45MixcbiAgICB9KTtcblxuICAgIHRoaXMubGlxdWlkTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDA4YjhlMCxcbiAgICAgIGVtaXNzaXZlOiAweDA4N2ZhOCxcbiAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjM2LFxuICAgICAgcm91Z2huZXNzOiAwLjE4LFxuICAgICAgbWV0YWxuZXNzOiAwLjA4LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjcyLFxuICAgIH0pO1xuXG4gICAgdGhpcy5oYW5kbGVNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4NGVmMmZmLFxuICAgICAgZW1pc3NpdmU6IDB4MjJkNWZmLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDEuMSxcbiAgICAgIHJvdWdobmVzczogMC4yNSxcbiAgICAgIG1ldGFsbmVzczogMC4zNSxcbiAgICB9KTtcblxuICAgIHRoaXMuc2xhYkdlb3MgPSB7XG4gICAgICBwcmlzbTogdGhpcy5idWlsZFNsYWJHZW9tZXRyaWVzKCdwcmlzbScsIDEuMCksXG4gICAgICBjeWxpbmRlcjogdGhpcy5idWlsZFNsYWJHZW9tZXRyaWVzKCdjeWxpbmRlcicsIDEuMCksXG4gICAgICBjb25lOiB0aGlzLmJ1aWxkU2xhYkdlb21ldHJpZXMoJ2NvbmUnLCAxLjApLFxuICAgIH07XG4gICAgdGhpcy5lZGdlR2VvcyA9IHtcbiAgICAgIHByaXNtOiB0aGlzLnNsYWJHZW9zLnByaXNtLm1hcCgoZykgPT4gbmV3IFRIUkVFLkVkZ2VzR2VvbWV0cnkoZywgMjQpKSxcbiAgICAgIGN5bGluZGVyOiB0aGlzLnNsYWJHZW9zLmN5bGluZGVyLm1hcCgoZykgPT4gbmV3IFRIUkVFLkVkZ2VzR2VvbWV0cnkoZywgMjgpKSxcbiAgICAgIGNvbmU6IHRoaXMuc2xhYkdlb3MuY29uZS5tYXAoKGcpID0+IG5ldyBUSFJFRS5FZGdlc0dlb21ldHJ5KGcsIDI4KSksXG4gICAgfTtcbiAgICB0aGlzLmxpcXVpZEdlb3MgPSB7XG4gICAgICBwcmlzbTogdGhpcy5idWlsZFNsYWJHZW9tZXRyaWVzKCdwcmlzbScsIDAuODQpLFxuICAgICAgY3lsaW5kZXI6IHRoaXMuYnVpbGRTbGFiR2VvbWV0cmllcygnY3lsaW5kZXInLCAwLjg0KSxcbiAgICAgIGNvbmU6IHRoaXMuYnVpbGRTbGFiR2VvbWV0cmllcygnY29uZScsIDAuODQpLFxuICAgIH07XG5cbiAgICB0aGlzLnJpZ2h0QXNzZW1ibHkgPSB0aGlzLmNyZWF0ZUFzc2VtYmx5KFJJR0hUX1RPV0VSX1gsIGZhbHNlKTtcbiAgICB0aGlzLm9ibGlxdWVBc3NlbWJseSA9IHRoaXMuY3JlYXRlQXNzZW1ibHkoT0JMSVFVRV9UT1dFUl9YLCB0cnVlKTtcbiAgICB0aGlzLnJvb3QuYWRkKHRoaXMucmlnaHRBc3NlbWJseS5ncm91cCwgdGhpcy5vYmxpcXVlQXNzZW1ibHkuZ3JvdXApO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgZ2xvd2luZyBkcmFnIHRvcnVzIGhhbmRsZSBhdCB0b3Agb2Ygb2JsaXF1ZSB0b3dlclxuICAgIGNvbnN0IGhhbmRsZUdlbyA9IG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDAuNDIsIDAuMDU1LCAxNCwgMzIpO1xuICAgIHRoaXMuZHJhZ0hhbmRsZSA9IG5ldyBUSFJFRS5NZXNoKGhhbmRsZUdlbywgdGhpcy5oYW5kbGVNYXQpO1xuICAgIHRoaXMuZHJhZ0hhbmRsZS5yb3RhdGlvbi54ID0gTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5kcmFnSGFuZGxlLnBvc2l0aW9uLnNldChPQkxJUVVFX1RPV0VSX1gsIFRPV0VSX0JBU0VfWSArIFRPV0VSX1ZJU1VBTF9IRUlHSFQgKyAwLjI4LCAwKTtcbiAgICB0aGlzLmRyYWdIYW5kbGUudXNlckRhdGEuaXNPYmxpcXVlSGFuZGxlID0gdHJ1ZTtcbiAgICB0aGlzLnJvb3QuYWRkKHRoaXMuZHJhZ0hhbmRsZSk7XG4gICAgdGhpcy5vYmxpcXVlSGl0VGFyZ2V0cy5wdXNoKHRoaXMuZHJhZ0hhbmRsZSk7XG5cbiAgICAvLyBNZWFzdXJlbWVudCBsYXNlciBsaW5lc1xuICAgIGNvbnN0IHBlcnBNYXQgPSBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogMHgzY2VjZmYgfSk7XG4gICAgY29uc3Qgc2xhbnRNYXQgPSBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogMHhmZmIzNDcgfSk7XG4gICAgY29uc3QgbGV2ZWxNYXQgPSBuZXcgVEhSRUUuTGluZURhc2hlZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDZjZDhmZixcbiAgICAgIGRhc2hTaXplOiAwLjE4LFxuICAgICAgZ2FwU2l6ZTogMC4xMixcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC42NSxcbiAgICB9KTtcblxuICAgIHRoaXMucGVycExpbmUgPSBuZXcgVEhSRUUuTGluZShuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKS5zZXRGcm9tUG9pbnRzKFtuZXcgVEhSRUUuVmVjdG9yMygpLCBuZXcgVEhSRUUuVmVjdG9yMygpXSksIHBlcnBNYXQpO1xuICAgIHRoaXMucGVycEZvb3RNYXJrZXIgPSBuZXcgVEhSRUUuTGluZShuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKS5zZXRGcm9tUG9pbnRzKFtuZXcgVEhSRUUuVmVjdG9yMygpLCBuZXcgVEhSRUUuVmVjdG9yMygpLCBuZXcgVEhSRUUuVmVjdG9yMygpXSksIHBlcnBNYXQpO1xuICAgIHRoaXMuc2xhbnRMaW5lID0gbmV3IFRIUkVFLkxpbmUobmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCkuc2V0RnJvbVBvaW50cyhbbmV3IFRIUkVFLlZlY3RvcjMoKSwgbmV3IFRIUkVFLlZlY3RvcjMoKV0pLCBzbGFudE1hdCk7XG4gICAgdGhpcy5yaWdodEhlaWdodExpbmUgPSBuZXcgVEhSRUUuTGluZShcbiAgICAgIG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpLnNldEZyb21Qb2ludHMoW1xuICAgICAgICBuZXcgVEhSRUUuVmVjdG9yMyhSSUdIVF9UT1dFUl9YIC0gMS4zMiwgVE9XRVJfQkFTRV9ZLCAwKSxcbiAgICAgICAgbmV3IFRIUkVFLlZlY3RvcjMoUklHSFRfVE9XRVJfWCAtIDEuMzIsIFRPV0VSX0JBU0VfWSArIFRPV0VSX1ZJU1VBTF9IRUlHSFQsIDApLFxuICAgICAgXSksXG4gICAgICBwZXJwTWF0XG4gICAgKTtcbiAgICB0aGlzLnRvcExldmVsQmVhbSA9IG5ldyBUSFJFRS5MaW5lKFxuICAgICAgbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCkuc2V0RnJvbVBvaW50cyhbXG4gICAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKFJJR0hUX1RPV0VSX1gsIFRPV0VSX0JBU0VfWSArIFRPV0VSX1ZJU1VBTF9IRUlHSFQgKyAwLjA0LCAwKSxcbiAgICAgICAgbmV3IFRIUkVFLlZlY3RvcjMoT0JMSVFVRV9UT1dFUl9YLCBUT1dFUl9CQVNFX1kgKyBUT1dFUl9WSVNVQUxfSEVJR0hUICsgMC4wNCwgMCksXG4gICAgICBdKSxcbiAgICAgIGxldmVsTWF0XG4gICAgKTtcbiAgICB0aGlzLnRvcExldmVsQmVhbS5jb21wdXRlTGluZURpc3RhbmNlcygpO1xuXG4gICAgdGhpcy5yb290LmFkZChcbiAgICAgIHRoaXMucGVycExpbmUsXG4gICAgICB0aGlzLnBlcnBGb290TWFya2VyLFxuICAgICAgdGhpcy5zbGFudExpbmUsXG4gICAgICB0aGlzLnJpZ2h0SGVpZ2h0TGluZSxcbiAgICAgIHRoaXMudG9wTGV2ZWxCZWFtXG4gICAgKTtcblxuICAgIHRoaXMuc2V0U29saWQoJ3ByaXNtJyk7XG4gICAgdGhpcy51cGRhdGVWaXN1YWxzKDAsIDAsIDAsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNsYWJHZW9tZXRyaWVzKHNvbGlkOiBTb2xpZFR5cGUsIHNjYWxlWFo6IG51bWJlcik6IFRIUkVFLkJ1ZmZlckdlb21ldHJ5W10ge1xuICAgIGNvbnN0IHNsYWJIID0gKFRPV0VSX1ZJU1VBTF9IRUlHSFQgLyBTTEFCX0NPVU5UKSAqIDAuODQ7XG4gICAgY29uc3QgZ2VvczogVEhSRUUuQnVmZmVyR2VvbWV0cnlbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU0xBQl9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIChTTEFCX0NPVU5UIC0gMSk7XG4gICAgICBpZiAoc29saWQgPT09ICdwcmlzbScpIHtcbiAgICAgICAgY29uc3QgdyA9IDEuNjIgKiBzY2FsZVhaO1xuICAgICAgICBnZW9zLnB1c2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KHcsIHNsYWJILCB3KSk7XG4gICAgICB9IGVsc2UgaWYgKHNvbGlkID09PSAnY3lsaW5kZXInKSB7XG4gICAgICAgIGNvbnN0IHIgPSAwLjkyICogc2NhbGVYWjtcbiAgICAgICAgZ2Vvcy5wdXNoKG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KHIsIHIsIHNsYWJILCAzMikpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ29uZTogc3RhY2tlZCB0YXBlcmluZyBob3Jpem9udGFsIGRpc2NzIHByb3ZpbmcgQ2F2YWxpZXJpJ3MgUHJpbmNpcGxlIGZvciBjb25lcyFcbiAgICAgICAgY29uc3QgckJvdHRvbSA9IE1hdGgubWF4KDAuMDksIDEuMDUgKiAoMSAtIHQgKiAwLjkwKSkgKiBzY2FsZVhaO1xuICAgICAgICBjb25zdCByVG9wID0gTWF0aC5tYXgoMC4wNiwgMS4wNSAqICgxIC0gTWF0aC5taW4oMSwgKGkgKyAxKSAvIFNMQUJfQ09VTlQpICogMC45MCkpICogc2NhbGVYWjtcbiAgICAgICAgZ2Vvcy5wdXNoKG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KHJUb3AsIHJCb3R0b20sIHNsYWJILCAzMikpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZ2VvcztcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQXNzZW1ibHkoeFBvczogbnVtYmVyLCBpc09ibGlxdWU6IGJvb2xlYW4pOiBTbGFiQXNzZW1ibHkge1xuICAgIGNvbnN0IGdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgZ3JvdXAucG9zaXRpb24uc2V0KHhQb3MsIFRPV0VSX0JBU0VfWSwgMCk7XG5cbiAgICBjb25zdCBzbGFiczogVEhSRUUuTWVzaFtdID0gW107XG4gICAgY29uc3QgZWRnZXM6IFRIUkVFLkxpbmVTZWdtZW50c1tdID0gW107XG4gICAgY29uc3QgbGlxdWlkU2xhYnM6IFRIUkVFLk1lc2hbXSA9IFtdO1xuICAgIGNvbnN0IHNsYWJTdGVwID0gVE9XRVJfVklTVUFMX0hFSUdIVCAvIFNMQUJfQ09VTlQ7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFNMQUJfQ09VTlQ7IGkrKykge1xuICAgICAgY29uc3QgeSA9IChpICsgMC41KSAqIHNsYWJTdGVwO1xuXG4gICAgICBjb25zdCBtZXNoID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICAgIHRoaXMuc2xhYkdlb3MucHJpc21baV0sXG4gICAgICAgIGlzT2JsaXF1ZSA/IHRoaXMub2JsaXF1ZUFjcnlsaWNNYXQgOiB0aGlzLnJpZ2h0QWNyeWxpY01hdFxuICAgICAgKTtcbiAgICAgIG1lc2gucG9zaXRpb24uc2V0KDAsIHksIDApO1xuICAgICAgbWVzaC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIG1lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICBtZXNoLnVzZXJEYXRhLmlzT2JsaXF1ZVNsYWIgPSBpc09ibGlxdWU7XG4gICAgICBncm91cC5hZGQobWVzaCk7XG4gICAgICBzbGFicy5wdXNoKG1lc2gpO1xuXG4gICAgICBpZiAoaXNPYmxpcXVlKSB7XG4gICAgICAgIHRoaXMub2JsaXF1ZUhpdFRhcmdldHMucHVzaChtZXNoKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbGluZSA9IG5ldyBUSFJFRS5MaW5lU2VnbWVudHMoXG4gICAgICAgIHRoaXMuZWRnZUdlb3MucHJpc21baV0sXG4gICAgICAgIGlzT2JsaXF1ZSA/IHRoaXMub2JsaXF1ZUVkZ2VNYXQgOiB0aGlzLnJpZ2h0RWRnZU1hdFxuICAgICAgKTtcbiAgICAgIGxpbmUucG9zaXRpb24uc2V0KDAsIHksIDApO1xuICAgICAgZ3JvdXAuYWRkKGxpbmUpO1xuICAgICAgZWRnZXMucHVzaChsaW5lKTtcblxuICAgICAgY29uc3QgbGlxID0gbmV3IFRIUkVFLk1lc2godGhpcy5saXF1aWRHZW9zLnByaXNtW2ldLCB0aGlzLmxpcXVpZE1hdCk7XG4gICAgICBsaXEucG9zaXRpb24uc2V0KDAsIHksIDApO1xuICAgICAgbGlxLnNjYWxlLnNldCgxLCAwLjAwMSwgMSk7XG4gICAgICBsaXEudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgZ3JvdXAuYWRkKGxpcSk7XG4gICAgICBsaXF1aWRTbGFicy5wdXNoKGxpcSk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgZ3JvdXAsIHNsYWJzLCBlZGdlcywgbGlxdWlkU2xhYnMgfTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTb2xpZChzb2xpZDogU29saWRUeXBlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50U29saWQgPSBzb2xpZDtcbiAgICBjb25zdCBhcHBseVRvID0gKGFzbTogU2xhYkFzc2VtYmx5KSA9PiB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IFNMQUJfQ09VTlQ7IGkrKykge1xuICAgICAgICBhc20uc2xhYnNbaV0uZ2VvbWV0cnkgPSB0aGlzLnNsYWJHZW9zW3NvbGlkXVtpXTtcbiAgICAgICAgYXNtLmVkZ2VzW2ldLmdlb21ldHJ5ID0gdGhpcy5lZGdlR2Vvc1tzb2xpZF1baV07XG4gICAgICAgIGFzbS5saXF1aWRTbGFic1tpXS5nZW9tZXRyeSA9IHRoaXMubGlxdWlkR2Vvc1tzb2xpZF1baV07XG4gICAgICB9XG4gICAgfTtcbiAgICBhcHBseVRvKHRoaXMucmlnaHRBc3NlbWJseSk7XG4gICAgYXBwbHlUbyh0aGlzLm9ibGlxdWVBc3NlbWJseSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U29saWQoKTogU29saWRUeXBlIHtcbiAgICByZXR1cm4gdGhpcy5jdXJyZW50U29saWQ7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVmlzdWFscyhcbiAgICBzaGVhckRlZzogbnVtYmVyLFxuICAgIHdpbmRTdHJlc3M6IG51bWJlcixcbiAgICBsaXF1aWRMZXZlbDogbnVtYmVyLFxuICAgIG92ZXJsb2FkRmxhc2g6IG51bWJlcixcbiAgICB0aW1lU2VjOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2hlYXJSYWQgPSAoc2hlYXJEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBtYXhTaGlmdCA9IE1hdGgudGFuKHNoZWFyUmFkKSAqIFRPV0VSX1ZJU1VBTF9IRUlHSFQ7XG4gICAgY29uc3Qgc2xhYlN0ZXAgPSBUT1dFUl9WSVNVQUxfSEVJR0hUIC8gU0xBQl9DT1VOVDtcblxuICAgIC8vIENvbWJpbmVkIHN0cmVzcyBmYWN0b3IgZm9yIG9yYW5nZSBhY3J5bGljIGdsb3cgc2hpZnQgJiB2aWJyYXRpb25cbiAgICBjb25zdCB2aXN1YWxTdHJlc3MgPSBNYXRoLm1pbigxLCBNYXRoLm1heCh3aW5kU3RyZXNzLCBvdmVybG9hZEZsYXNoKSk7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aW1lU2VjICogKG92ZXJsb2FkRmxhc2ggPiAwLjEgPyAxOCA6IDkpKTtcbiAgICBjb25zdCBqaXR0ZXJBbXAgPSB2aXN1YWxTdHJlc3MgPiAwLjM1ID8gKHZpc3VhbFN0cmVzcyAtIDAuMzUpICogMC4wNjUgOiAwO1xuXG4gICAgLy8gVXBkYXRlIGFjcnlsaWMgY29sb3IgJiBlbWlzc2l2ZSBnbG93IChjb29sIGN5YW4gLT4gd2FybmluZyBvcmFuZ2UvcmVkIHVuZGVyIHN0cmVzcylcbiAgICBjb25zdCBnbG93Q29sb3IgPSBvdmVybG9hZEZsYXNoID4gMC4yID8gdGhpcy5vdmVybG9hZFJlZCA6IHRoaXMuc3RyZXNzT3JhbmdlO1xuICAgIHRoaXMudG1wQ29sb3IuY29weSh0aGlzLmNvb2xHbGFzc0NvbG9yKS5sZXJwKGdsb3dDb2xvciwgdmlzdWFsU3RyZXNzICogKDAuNjUgKyAwLjM1ICogcHVsc2UpKTtcbiAgICB0aGlzLm9ibGlxdWVBY3J5bGljTWF0LmNvbG9yLmNvcHkodGhpcy50bXBDb2xvcik7XG5cbiAgICB0aGlzLnRtcENvbG9yLmNvcHkodGhpcy5jeWFuQ29sb3IpLmxlcnAoZ2xvd0NvbG9yLCB2aXN1YWxTdHJlc3MpO1xuICAgIHRoaXMub2JsaXF1ZUFjcnlsaWNNYXQuZW1pc3NpdmUuY29weSh0aGlzLnRtcENvbG9yKTtcbiAgICB0aGlzLm9ibGlxdWVBY3J5bGljTWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gMC4yNCArIHZpc3VhbFN0cmVzcyAqICgwLjQ4ICsgMC4yOCAqIHB1bHNlKTtcblxuICAgIHRoaXMub2JsaXF1ZUVkZ2VNYXQuY29sb3IuY29weSh0aGlzLnRtcENvbG9yKTtcbiAgICB0aGlzLmhhbmRsZU1hdC5jb2xvci5jb3B5KHRoaXMudG1wQ29sb3IpO1xuICAgIHRoaXMuaGFuZGxlTWF0LmVtaXNzaXZlLmNvcHkodGhpcy50bXBDb2xvcik7XG5cbiAgICAvLyBQb3NpdGlvbiBldmVyeSBob3Jpem9udGFsIHNsYWIgYWxvbmcgdGhlIHNoZWFyIGxpbmUgKGVhY2ggc2xhYiBzdGF5cyBzdHJpY3RseSBob3Jpem9udGFsISlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFNMQUJfQ09VTlQ7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IGkgLyAoU0xBQl9DT1VOVCAtIDEpO1xuICAgICAgY29uc3QgeSA9IChpICsgMC41KSAqIHNsYWJTdGVwO1xuICAgICAgY29uc3QgdmliWCA9IGppdHRlckFtcCAqIE1hdGguc2luKHRpbWVTZWMgKiA0MiArIGkgKiAxLjMpO1xuICAgICAgY29uc3QgdmliWiA9IGppdHRlckFtcCAqIDAuNSAqIE1hdGguY29zKHRpbWVTZWMgKiAzNyArIGkgKiAxLjcpO1xuXG4gICAgICBjb25zdCB4U2hpZnQgPSBmcmFjICogbWF4U2hpZnQ7XG4gICAgICAvLyBTdWJ0bGUgYXJjaGl0ZWN0dXJhbCB0d2lzdCBvbiBwcmlzbXMgd2hlbiBzaGVhcmVkIGZvciBkcmFtYXRpYyBza3lsaW5lIHNpbGhvdWV0dGVcbiAgICAgIGNvbnN0IHR3aXN0WSA9IHRoaXMuY3VycmVudFNvbGlkID09PSAncHJpc20nID8gZnJhYyAqIHNoZWFyUmFkICogMC4yNSA6IDA7XG5cbiAgICAgIGNvbnN0IG9iU2xhYiA9IHRoaXMub2JsaXF1ZUFzc2VtYmx5LnNsYWJzW2ldO1xuICAgICAgY29uc3Qgb2JFZGdlID0gdGhpcy5vYmxpcXVlQXNzZW1ibHkuZWRnZXNbaV07XG4gICAgICBjb25zdCBvYkxpcSA9IHRoaXMub2JsaXF1ZUFzc2VtYmx5LmxpcXVpZFNsYWJzW2ldO1xuXG4gICAgICBvYlNsYWIucG9zaXRpb24uc2V0KHhTaGlmdCArIHZpYlgsIHksIHZpYlopO1xuICAgICAgb2JTbGFiLnJvdGF0aW9uLnkgPSB0d2lzdFk7XG4gICAgICBvYkVkZ2UucG9zaXRpb24uc2V0KHhTaGlmdCArIHZpYlgsIHksIHZpYlopO1xuICAgICAgb2JFZGdlLnJvdGF0aW9uLnkgPSB0d2lzdFk7XG4gICAgICBvYkxpcS5wb3NpdGlvbi5zZXQoeFNoaWZ0ICsgdmliWCwgeSwgdmliWik7XG4gICAgICBvYkxpcS5yb3RhdGlvbi55ID0gdHdpc3RZO1xuXG4gICAgICAvLyBTaW11bHRhbmVvdXMgbGlxdWlkLWZpbGwgYWNyb3NzIEJPVEggUmlnaHQgYW5kIE9ibGlxdWUgc29saWRzXG4gICAgICBjb25zdCBzbGFiRmlsbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGxpcXVpZExldmVsICogU0xBQl9DT1VOVCAtIGkpKTtcbiAgICAgIGNvbnN0IHNob3dMaXEgPSBzbGFiRmlsbCA+IDAuMDE7XG5cbiAgICAgIGNvbnN0IHJMaXEgPSB0aGlzLnJpZ2h0QXNzZW1ibHkubGlxdWlkU2xhYnNbaV07XG4gICAgICByTGlxLnZpc2libGUgPSBzaG93TGlxO1xuICAgICAgb2JMaXEudmlzaWJsZSA9IHNob3dMaXE7XG4gICAgICBpZiAoc2hvd0xpcSkge1xuICAgICAgICByTGlxLnNjYWxlLnNldCgxLCBzbGFiRmlsbCwgMSk7XG4gICAgICAgIG9iTGlxLnNjYWxlLnNldCgxLCBzbGFiRmlsbCwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTW92ZSBnbG93aW5nIGRyYWcgaGFuZGxlIHRvIHRvcCBvZiBvYmxpcXVlIHRvd2VyXG4gICAgY29uc3QgdG9wWCA9IE9CTElRVUVfVE9XRVJfWCArIG1heFNoaWZ0O1xuICAgIGNvbnN0IHRvcFkgPSBUT1dFUl9CQVNFX1kgKyBUT1dFUl9WSVNVQUxfSEVJR0hUO1xuICAgIHRoaXMuZHJhZ0hhbmRsZS5wb3NpdGlvbi5zZXQodG9wWCwgdG9wWSArIDAuMyArIE1hdGguc2luKHRpbWVTZWMgKiAzLjIpICogMC4wNCwgMCk7XG5cbiAgICAvLyBVcGRhdGUgM0QgUGVycGVuZGljdWxhciBIZWlnaHQgKGgpIGxhc2VyIGRyb3AgbGluZSBmcm9tIHRvcCBjZW50ZXIgc3RyYWlnaHQgZG93biB0byBmbG9vciBwbGFuZVxuICAgIGNvbnN0IHBlcnBQb3MgPSB0aGlzLnBlcnBMaW5lLmdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb24gYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgIHBlcnBQb3Muc2V0WFlaKDAsIHRvcFgsIHRvcFksIDAuMDIpO1xuICAgIHBlcnBQb3Muc2V0WFlaKDEsIHRvcFgsIFRPV0VSX0JBU0VfWSwgMC4wMik7XG4gICAgcGVycFBvcy5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cbiAgICAvLyA5MC1kZWdyZWUgcmlnaHQtYW5nbGUgYnJhY2tldCBhdCBmb290IG9mIHBlcnBlbmRpY3VsYXIgbGluZVxuICAgIGNvbnN0IGZvb3RTaWduID0gbWF4U2hpZnQgPj0gMCA/IC0xIDogMTtcbiAgICBjb25zdCBmb290UG9zID0gdGhpcy5wZXJwRm9vdE1hcmtlci5nZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uIGFzIFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZTtcbiAgICBmb290UG9zLnNldFhZWigwLCB0b3BYICsgZm9vdFNpZ24gKiAwLjI4LCBUT1dFUl9CQVNFX1ksIDAuMDIpO1xuICAgIGZvb3RQb3Muc2V0WFlaKDEsIHRvcFggKyBmb290U2lnbiAqIDAuMjgsIFRPV0VSX0JBU0VfWSArIDAuMjgsIDAuMDIpO1xuICAgIGZvb3RQb3Muc2V0WFlaKDIsIHRvcFgsIFRPV0VSX0JBU0VfWSArIDAuMjgsIDAuMDIpO1xuICAgIGZvb3RQb3MubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG4gICAgLy8gVXBkYXRlIDNEIFNsYW50IEhlaWdodCAobCkgYW1iZXIgZGlhZ29uYWwgbGluZSBmcm9tIGJhc2UgY2VudGVyIHRvIHRvcCBjZW50ZXJcbiAgICBjb25zdCBzbGFudFBvcyA9IHRoaXMuc2xhbnRMaW5lLmdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb24gYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgIHNsYW50UG9zLnNldFhZWigwLCBPQkxJUVVFX1RPV0VSX1gsIFRPV0VSX0JBU0VfWSwgMC45Nik7XG4gICAgc2xhbnRQb3Muc2V0WFlaKDEsIHRvcFgsIHRvcFksIDAuOTYpO1xuICAgIHNsYW50UG9zLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuICAgIC8vIFVwZGF0ZSBkYXNoZWQgaG9yaXpvbnRhbCB0b3AtbGV2ZWwgZXF1aXZhbGVuY2UgYmVhbSBjb25uZWN0aW5nIFJpZ2h0IHRvcCB0byBPYmxpcXVlIHRvcFxuICAgIGNvbnN0IGJlYW1Qb3MgPSB0aGlzLnRvcExldmVsQmVhbS5nZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uIGFzIFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZTtcbiAgICBiZWFtUG9zLnNldFhZWigwLCBSSUdIVF9UT1dFUl9YLCB0b3BZICsgMC4wNCwgMCk7XG4gICAgYmVhbVBvcy5zZXRYWVooMSwgdG9wWCwgdG9wWSArIDAuMDQsIDApO1xuICAgIGJlYW1Qb3MubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgIHRoaXMudG9wTGV2ZWxCZWFtLmNvbXB1dGVMaW5lRGlzdGFuY2VzKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBPQkxJUVVFX1RPV0VSX1gsIFRPV0VSX0JBU0VfWSwgVE9XRVJfVklTVUFMX0hFSUdIVCB9IGZyb20gJy4vdG93ZXJzJztcblxuaW50ZXJmYWNlIFdpbmRTdHJlYW0ge1xuICBtZXNoOiBUSFJFRS5NZXNoO1xuICBiYXNlWTogbnVtYmVyO1xuICBiYXNlWjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBsZW5ndGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFdpbmRGaWVsZCB7XG4gIHB1YmxpYyByZWFkb25seSByb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgc3RyZWFtczogV2luZFN0cmVhbVtdID0gW107XG4gIHByaXZhdGUgc3RyZWFtTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgcHJpdmF0ZSByZWFkb25seSBjeWFuID0gbmV3IFRIUkVFLkNvbG9yKDB4NDJlY2ZmKTtcbiAgcHJpdmF0ZSByZWFkb25seSBvcmFuZ2UgPSBuZXcgVEhSRUUuQ29sb3IoMHhmZjc3MzMpO1xuICBwcml2YXRlIHJlYWRvbmx5IHRtcENvbG9yID0gbmV3IFRIUkVFLkNvbG9yKCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zdHJlYW1NYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4NDJlY2ZmLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjU4LFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG5cbiAgICBjb25zdCBjb3VudCA9IDI2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbGVuZ3RoID0gMS4xICsgKGkgJSA0KSAqIDAuMzU7XG4gICAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkobGVuZ3RoLCAwLjAzMiwgMC4wMzIpO1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgdGhpcy5zdHJlYW1NYXQpO1xuICAgICAgY29uc3QgYmFzZVkgPSBUT1dFUl9CQVNFX1kgKyAwLjM1ICsgKChpICogMC40MSkgJSAoVE9XRVJfVklTVUFMX0hFSUdIVCAtIDAuNCkpO1xuICAgICAgY29uc3QgYmFzZVogPSAoKGkgJSA3KSAtIDMpICogMC40ODtcbiAgICAgIHRoaXMucm9vdC5hZGQobWVzaCk7XG4gICAgICB0aGlzLnN0cmVhbXMucHVzaCh7XG4gICAgICAgIG1lc2gsXG4gICAgICAgIGJhc2VZLFxuICAgICAgICBiYXNlWixcbiAgICAgICAgc3BlZWQ6IDQuOCArIChpICUgNSkgKiAwLjc1LFxuICAgICAgICBwaGFzZTogKGkgLyBjb3VudCkgKiAxMCxcbiAgICAgICAgbGVuZ3RoLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyLCB0YXJnZXREZWc6IG51bWJlciwgc2hlYXJEZWc6IG51bWJlciwgc3RyZXNzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBXaW5kIGJsb3dzIGluIHRoZSBkaXJlY3Rpb24gb2YgdGFyZ2V0RGVnICgrWCBpZiB0YXJnZXQgPiAwLCAtWCBpZiB0YXJnZXQgPCAwKVxuICAgIGNvbnN0IGRpciA9IHRhcmdldERlZyA+PSAwID8gMSA6IC0xO1xuICAgIGNvbnN0IHNoZWFyUmFkID0gKHNoZWFyRGVnICogTWF0aC5QSSkgLyAxODA7XG5cbiAgICAvLyBDb2xvciBzaGlmdHMgZnJvbSBjbGVhbiBhZXJvZHluYW1pYyBjeWFuIHRvIHR1cmJ1bGVudCBvcmFuZ2UgdW5kZXIgc3RyZXNzXG4gICAgdGhpcy50bXBDb2xvci5jb3B5KHRoaXMuY3lhbikubGVycCh0aGlzLm9yYW5nZSwgTWF0aC5taW4oMSwgc3RyZXNzICogMS4xNSkpO1xuICAgIHRoaXMuc3RyZWFtTWF0LmNvbG9yLmNvcHkodGhpcy50bXBDb2xvcik7XG4gICAgdGhpcy5zdHJlYW1NYXQub3BhY2l0eSA9IDAuMzggKyAwLjM2ICogTWF0aC5taW4oMSwgc3RyZXNzICsgMC4zNSk7XG5cbiAgICBjb25zdCBzcGFuID0gOS41O1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0cmVhbXMpIHtcbiAgICAgIHMucGhhc2UgPSAocy5waGFzZSArIGR0ICogcy5zcGVlZCkgJSBzcGFuO1xuICAgICAgY29uc3QgbG9jYWxYID0gLXNwYW4gKiAwLjUgKyBzLnBoYXNlO1xuICAgICAgY29uc3Qgd29ybGRYID0gT0JMSVFVRV9UT1dFUl9YICsgbG9jYWxYICogZGlyO1xuXG4gICAgICAvLyBEZWZsZWN0IHN0cmVhbSBzbW9vdGhseSB1cC9hcm91bmQgdGhlIG9ibGlxdWUgdG93ZXJcbiAgICAgIGNvbnN0IGR4ID0gd29ybGRYIC0gT0JMSVFVRV9UT1dFUl9YO1xuICAgICAgY29uc3QgbmVhclRvd2VyID0gTWF0aC5leHAoLShkeCAqIGR4KSAvIDMuMik7XG4gICAgICBjb25zdCBkZWZsZWN0WiA9IG5lYXJUb3dlciAqIChzLmJhc2VaID49IDAgPyAwLjU1IDogLTAuNTUpICogKDEgLSBzdHJlc3MgKiAwLjQpO1xuICAgICAgY29uc3QgdHVyYnVsZW5jZVkgPSBuZWFyVG93ZXIgKiBzdHJlc3MgKiBNYXRoLnNpbihzLnBoYXNlICogNy41ICsgcy5iYXNlWSAqIDQpICogMC4yNDtcblxuICAgICAgcy5tZXNoLnBvc2l0aW9uLnNldCh3b3JsZFgsIHMuYmFzZVkgKyB0dXJidWxlbmNlWSwgcy5iYXNlWiArIGRlZmxlY3RaKTtcbiAgICAgIC8vIFRpbHQgc3RyZWFtIHNsaWdodGx5IHRvIGVjaG8gYWVyb2R5bmFtaWMgZmxvdyBhbG9uZyB0aGUgc2hlYXJlZCBwcm9maWxlXG4gICAgICBzLm1lc2gucm90YXRpb24ueiA9IG5lYXJUb3dlciAqIChzdHJlc3MgPCAwLjM1ID8gc2hlYXJSYWQgKiAwLjI4IDogMCk7XG4gICAgICBzLm1lc2guc2NhbGUueCA9IDAuNyArIDAuNSAqIE1hdGguc2luKChzLnBoYXNlIC8gc3BhbikgKiBNYXRoLlBJKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBQSxZQUFZQSxZQUFXOzs7QUM0RHZCLElBQU0sMEJBQTBCO0FBR2hDLElBQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFNBQVMsZ0JBQThDO0FBQ3JELFNBQVEsV0FBK0M7QUFDekQ7QUFFQSxTQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLE1BQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLFdBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLEVBQzNEO0FBQ0EsU0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsUUFBSSxVQUFVO0FBQ2QsVUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixVQUFJLFFBQVM7QUFDYixnQkFBVTtBQUNWLHVCQUFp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SyxNQUFNO0FBQUEsTUFDWCxLQUFLLE1BQU07QUFBQSxNQUNYLEtBQUssTUFBTTtBQUFBLE1BQ1gsS0FBSyxNQUFNO0FBQUEsTUFDWCxLQUFLO0FBQUEsSUFDUDtBQUNBLFNBQUssS0FBSyxPQUFPLElBQUksS0FBSyxlQUFlLEtBQUssTUFBTSxVQUFVLEtBQUssTUFBTSxVQUFVO0FBQ25GLFNBQUssSUFBSSxLQUFLLEtBQUssS0FBSztBQUFBLEVBQzFCO0FBQUEsRUFFUSxPQUFPLENBQUMsUUFBc0I7QUFDcEMsMEJBQXNCLEtBQUssSUFBSTtBQUMvQixTQUFLLE1BQU0sT0FBTyxHQUFHO0FBQ3JCLFVBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxNQUFNLFNBQVMsR0FBRyxJQUFJO0FBQy9DLFFBQUksQ0FBQyxLQUFLLFFBQVE7QUFDaEIsV0FBSyxRQUFRLEVBQUU7QUFBQSxJQUNqQjtBQUNBLFNBQUssT0FBTyxPQUFPO0FBQUEsRUFDckI7QUFBQSxFQUVRLHFCQUEyQjtBQUNqQyxVQUFNLFNBQXFCO0FBQUEsTUFDekIsSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJO0FBQUEsTUFDYjtBQUFBLE1BQ0EsS0FBSyxDQUFDLFlBQW9CO0FBQ3hCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGVBQUssUUFBUSxJQUFJLEVBQUU7QUFBQSxRQUNyQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sTUFBTTtBQUNYLGFBQUssU0FBUztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxRQUFRLE1BQU07QUFDWixhQUFLLFNBQVM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsVUFBVSxDQUFDLFVBQXFCLEtBQUssWUFBWSxPQUFPLEtBQUs7QUFBQSxNQUM3RCxVQUFVLENBQUMsUUFBZ0IsS0FBSyxTQUFTLEtBQUssS0FBSztBQUFBLE1BQ25ELGFBQWEsTUFBTSxLQUFLLFlBQVk7QUFBQSxNQUNwQyxXQUFXLE1BQU07QUFDZixhQUFLLElBQUksY0FBYyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sUUFBUTtBQUFBLE1BQzlEO0FBQUEsTUFDQSxhQUFhLENBQUMsZUFBb0M7QUFDaEQsY0FBTSxFQUFFLFFBQVEsSUFBSSxrQkFBa0IsWUFBWSxLQUFLLE1BQU0sS0FBSyxHQUFHLEtBQUssTUFBTSxRQUFRO0FBQ3hGLGNBQU0sUUFBUSxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsU0FBUyxVQUFVO0FBQ3ZELFlBQUksTUFBTyxNQUFLLGtCQUFrQixLQUFLO0FBQUEsTUFDekM7QUFBQSxNQUNBLFVBQVUsTUFBTSxLQUFLLFNBQVM7QUFBQSxJQUNoQztBQUVBLFVBQU0sTUFBTTtBQUNaLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBQ0Y7QUFFQSxJQUFJLGtCQUFrQjsiLAogICJuYW1lcyI6IFsiVEhSRUUiLCAiVEhSRUUiLCAiVEhSRUUiLCAiVEhSRUUiXQp9Cg==
