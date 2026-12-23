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
  var StudioAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    lastTickAt = 0;
    lastMorphAt = 0;
    lastSingularAt = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "neon_matrix_rig_muted",
        defaultSfxMinGapMs: 30
      });
    }
    async init() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/studio_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    /** Crisp UI / slider tick. */
    playTick(pitchOffset = 0) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastTickAt < 0.045) return;
      this.lastTickAt = now;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const baseFreq = 520 + pitchOffset * 65;
      osc.frequency.setValueAtTime(Math.max(220, Math.min(1200, baseFreq)), now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.035);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 6e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    /** Subtle resonant hum pulse when warping the grid smoothly. */
    playMorphHum(intensity, detVal) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastMorphAt < 0.09) return;
      this.lastMorphAt = now;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sine";
      const freq = 140 + Math.min(260, Math.abs(detVal) * 55);
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, now + 0.09);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);
      const peak = Math.min(0.09, 0.03 + intensity * 0.05);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    /** Distinct warning tone when hitting a singular matrix (det = 0). */
    playSingularWarning() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastSingularAt < 0.45) return;
      this.lastSingularAt = now;
      [220, 233.08].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "sawtooth" : "square";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.86, now + 0.28);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(900, now);
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.3);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc.stop(now + 0.32);
      });
    }
    /** Satisfying neon chime arpeggio on puzzle completion. */
    playSuccessChime() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const start = now + i * 0.065;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.48);
        const overGain = ctx.createGain();
        overGain.gain.setValueAtTime(0.04, start);
        overGain.gain.exponentialRampToValueAtTime(1e-3, start + 0.25);
        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(bus);
        osc.start(start);
        overtone.start(start);
        osc.stop(start + 0.5);
        overtone.stop(start + 0.5);
      });
    }
    /** Matrix multiplication apply whoosh. */
    playMultiplyApply() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    /** Electric zap when a Grid Shock hits. */
    playGridShock() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.16);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    /** Error buzz for invalid matrix dimensions. */
    playErrorBuzz() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.setValueAtTime(135, now + 0.07);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.18);
    }
  };

  // src/math.ts
  var IDENTITY = { a: 1, b: 0, c: 0, d: 1 };
  var MATRIX_MIN = -2.5;
  var MATRIX_MAX = 2.5;
  var MATRIX_STEP = 0.25;
  var SINGULAR_EPS = 0.04;
  var MATCH_EPS = 0.09;
  function cloneMat(m) {
    return { a: m.a, b: m.b, c: m.c, d: m.d };
  }
  function det(m) {
    return m.a * m.d - m.b * m.c;
  }
  function isSingular(m) {
    return Math.abs(det(m)) < SINGULAR_EPS;
  }
  function mulMat2(left, right) {
    return {
      a: left.a * right.a + left.b * right.c,
      b: left.a * right.b + left.b * right.d,
      c: left.c * right.a + left.d * right.c,
      d: left.c * right.b + left.d * right.d
    };
  }
  function mulMat2Vec2(m, v) {
    return {
      x: m.a * v.x + m.b * v.y,
      y: m.c * v.x + m.d * v.y
    };
  }
  function lerpMat2(from, to, t) {
    const k = Math.max(0, Math.min(1, t));
    return {
      a: from.a + (to.a - from.a) * k,
      b: from.b + (to.b - from.b) * k,
      c: from.c + (to.c - from.c) * k,
      d: from.d + (to.d - from.d) * k
    };
  }
  function clampEntry(v) {
    if (!Number.isFinite(v)) return 0;
    return Math.max(MATRIX_MIN, Math.min(MATRIX_MAX, v));
  }
  function clampMat2(m) {
    return {
      a: clampEntry(m.a),
      b: clampEntry(m.b),
      c: clampEntry(m.c),
      d: clampEntry(m.d)
    };
  }
  function snapEntry(v, step = MATRIX_STEP) {
    return Math.round(clampEntry(v) / step) * step;
  }
  function roundClean(v) {
    const r = Math.round(v * 100) / 100;
    return Object.is(r, -0) ? 0 : r;
  }
  function fmtNum(v) {
    const r = roundClean(v);
    if (Math.abs(r - Math.round(r)) < 5e-3) return String(Math.round(r));
    if (Math.abs(r * 10 - Math.round(r * 10)) < 0.05) return r.toFixed(1);
    return r.toFixed(2);
  }
  function matMaxError(m1, m2) {
    return Math.max(
      Math.abs(m1.a - m2.a),
      Math.abs(m1.b - m2.b),
      Math.abs(m1.c - m2.c),
      Math.abs(m1.d - m2.d)
    );
  }
  function matSyncPercent(current, target) {
    const dist = Math.hypot(
      current.a - target.a,
      current.b - target.b,
      current.c - target.c,
      current.d - target.d
    );
    if (matMaxError(current, target) <= MATCH_EPS) return 100;
    const pct = Math.max(0, Math.min(99, Math.round((1 - dist / 3.2) * 100)));
    return pct;
  }
  function matDistance(m1, m2) {
    return Math.hypot(
      m1.a - m2.a,
      m1.b - m2.b,
      m1.c - m2.c,
      m1.d - m2.d
    );
  }
  var PRESETS = [
    { id: "identity", label: "Identity", short: "ID", matrix: { a: 1, b: 0, c: 0, d: 1 } },
    { id: "scale", label: "Scale 2\xD7", short: "2\xD7", matrix: { a: 2, b: 0, c: 0, d: 2 } },
    { id: "shear", label: "Shear X", short: "SHEAR", matrix: { a: 1, b: 1, c: 0, d: 1 } },
    { id: "rot90", label: "Rot 90\xB0", short: "90\xB0", matrix: { a: 0, b: -1, c: 1, d: 0 } },
    { id: "reflect", label: "Reflect Y", short: "FLIP", matrix: { a: -1, b: 0, c: 0, d: 1 } }
  ];
  function checkDimensions(leftRows, leftCols, rightRows, rightCols) {
    const compatible = leftCols === rightRows;
    return {
      leftRows,
      leftCols,
      rightRows,
      rightCols,
      compatible,
      resultLabel: compatible ? `${leftRows}\xD7${rightCols}` : "INVALID"
    };
  }

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "HORIZONTAL STRETCH",
      subtitle: "Scale \xEE to [2, 0] to match the ghost blueprint.",
      kind: "match",
      rig: "cyberbot",
      target: { a: 2, b: 0, c: 0, d: 1 },
      distortion: { ...IDENTITY },
      initialUser: { ...IDENTITY },
      hint: "Set a = 2, d = 1. Notice det = 2\xD71 \u2212 0 = 2 doubles the unit square area!"
    },
    {
      id: 2,
      title: "NEON SHEAR",
      subtitle: "Lean the rig right with a horizontal shear.",
      kind: "match",
      rig: "cyberbot",
      target: { a: 1, b: 1, c: 0, d: 1 },
      distortion: { ...IDENTITY },
      initialUser: { ...IDENTITY },
      hint: "Increase b to 1 while keeping a = 1, c = 0, d = 1. Area stays det = 1!"
    },
    {
      id: 3,
      title: "QUARTER ROTATION",
      subtitle: "Rotate the Prism-Fox 90\xB0 counter-clockwise.",
      kind: "match",
      rig: "prismfox",
      target: { a: 0, b: -1, c: 1, d: 0 },
      distortion: { ...IDENTITY },
      initialUser: { ...IDENTITY },
      hint: "Send \xEE \u2192 [0, 1] (a=0, c=1) and \u0135 \u2192 [-1, 0] (b=-1, d=0). Or use Rot 90\xB0!"
    },
    {
      id: 4,
      title: "MIRROR & EXPAND",
      subtitle: "Reflect across the Y-axis and stretch vertically.",
      kind: "match",
      rig: "hexdrone",
      target: { a: -1, b: 0, c: 0, d: 1.5 },
      distortion: { ...IDENTITY },
      initialUser: { ...IDENTITY },
      hint: "Set a = -1 to mirror horizontally and d = 1.5. Negative det flips orientation!"
    },
    {
      id: 5,
      title: "INVERSE: UNDO SCALE",
      subtitle: "Warped by M = [2, 0; 0, 0.5]. Dial M\u207B\xB9 to restore Identity.",
      kind: "inverse",
      rig: "cyberbot",
      target: { ...IDENTITY },
      distortion: { a: 2, b: 0, c: 0, d: 0.5 },
      initialUser: { ...IDENTITY },
      hint: "Diagonal inverse flips each factor: a = 1/2 = 0.5, d = 1/0.5 = 2."
    },
    {
      id: 6,
      title: "INVERSE: UNDO SHEAR",
      subtitle: "Warped by M = [1, 1.5; 0, 1]. Apply M\u207B\xB9 to straighten it.",
      kind: "inverse",
      rig: "prismfox",
      target: { ...IDENTITY },
      distortion: { a: 1, b: 1.5, c: 0, d: 1 },
      initialUser: { ...IDENTITY },
      hint: "Reverse the shear: keep a = 1, d = 1, c = 0 and set b = -1.5."
    },
    {
      id: 7,
      title: "INVERSE: COMPOSITE WARP",
      subtitle: "Warped by M = [1, 1; 0, 2]. Compute M\u207B\xB9 = (1/det)[d, -b; -c, a].",
      kind: "inverse",
      rig: "starwalker",
      target: { ...IDENTITY },
      distortion: { a: 1, b: 1, c: 0, d: 2 },
      initialUser: { ...IDENTITY },
      hint: "det(M) = 2. So M\u207B\xB9 = 0.5 \xB7 [2, -1; 0, 1] = [1, -0.5; 0, 0.5]."
    },
    {
      id: 8,
      title: "GRID SHOCK CALIBRATION",
      subtitle: "Match the angled scale while dodging periodic Grid Shocks.",
      kind: "match",
      rig: "hexdrone",
      target: { a: 1.5, b: -0.5, c: 0.5, d: 1.5 },
      distortion: { ...IDENTITY },
      initialUser: { ...IDENTITY },
      hint: "Set a = 1.5, b = -0.5, c = 0.5, d = 1.5. Watch the shock ring timer!",
      gridShocks: true,
      shockInterval: 7.5
    },
    {
      id: 9,
      title: "SHEAR STORM RESTORE",
      subtitle: "Warped by M = [0, -1; 1, 1]. Counter the Shear Storm drift!",
      kind: "inverse",
      rig: "prismfox",
      target: { ...IDENTITY },
      distortion: { a: 0, b: -1, c: 1, d: 1 },
      initialUser: { ...IDENTITY },
      hint: "det(M) = 1. M\u207B\xB9 = [1, 1; -1, 0]. Counter-steer b and c against the storm.",
      shearStorm: true,
      shearRate: 0.08
    },
    {
      id: 10,
      title: "MASTER RIG: SINGULARITY EDGE",
      subtitle: "Match the reflected shear under Grid Shocks + Shear Storm.",
      kind: "match",
      rig: "starwalker",
      target: { a: -1, b: 1, c: 1, d: 1 },
      distortion: { ...IDENTITY },
      initialUser: { ...IDENTITY },
      hint: "Target: a = -1, b = 1, c = 1, d = 1 (det = -2). Avoid collapsing to det = 0!",
      gridShocks: true,
      shockInterval: 8.5,
      shearStorm: true,
      shearRate: 0.06
    }
  ];

  // src/rigs.ts
  var RIG_PALETTES = {
    cyberbot: {
      primary: "#00f2ff",
      secondary: "#ff2bd6",
      accent: "#b6ff2e",
      fill: "rgba(0, 242, 255, 0.14)"
    },
    prismfox: {
      primary: "#ff52e5",
      secondary: "#00f2ff",
      accent: "#ffbe2e",
      fill: "rgba(255, 82, 229, 0.14)"
    },
    hexdrone: {
      primary: "#b6ff2e",
      secondary: "#00f2ff",
      accent: "#ffbe2e",
      fill: "rgba(182, 255, 46, 0.13)"
    },
    starwalker: {
      primary: "#ffbe2e",
      secondary: "#ff2bd6",
      accent: "#00f2ff",
      fill: "rgba(255, 190, 46, 0.14)"
    }
  };
  function buildRigGeometry(rig, time, ghost = false) {
    const pal = RIG_PALETTES[rig];
    const primary = ghost ? "rgba(182, 255, 46, 0.78)" : pal.primary;
    const secondary = ghost ? "rgba(182, 255, 46, 0.45)" : pal.secondary;
    const accent = ghost ? "rgba(182, 255, 46, 0.85)" : pal.accent;
    const fill = ghost ? "rgba(182, 255, 46, 0.06)" : pal.fill;
    const bob = ghost ? 0 : Math.sin(time * 3) * 0.045;
    const wave = ghost ? 0 : Math.sin(time * 4.5) * 0.11;
    const pulse = ghost ? 0 : Math.cos(time * 5) * 0.03;
    if (rig === "cyberbot") {
      const paths2 = [
        // Torso hexagon
        {
          points: [
            { x: -0.34, y: -0.25 + bob },
            { x: 0.34, y: -0.25 + bob },
            { x: 0.44, y: 0.1 + bob },
            { x: 0.3, y: 0.38 + bob },
            { x: -0.3, y: 0.38 + bob },
            { x: -0.44, y: 0.1 + bob }
          ],
          closed: true,
          stroke: primary,
          fill,
          lineWidth: 2.5
        },
        // Head
        {
          points: [
            { x: -0.28, y: 0.44 + bob },
            { x: 0.32, y: 0.44 + bob },
            { x: 0.36, y: 0.82 + bob },
            { x: -0.24, y: 0.82 + bob }
          ],
          closed: true,
          stroke: primary,
          fill,
          lineWidth: 2.3
        },
        // Asymmetric visor facing right
        {
          points: [
            { x: -0.04, y: 0.57 + bob },
            { x: 0.31, y: 0.57 + bob },
            { x: 0.33, y: 0.72 + bob },
            { x: -0.02, y: 0.72 + bob }
          ],
          closed: true,
          stroke: accent,
          fill: ghost ? "rgba(182,255,46,0.1)" : "rgba(182,255,46,0.28)",
          lineWidth: 1.8
        },
        // Antenna on left-top of head
        {
          points: [
            { x: -0.14, y: 0.82 + bob },
            { x: -0.22, y: 1.05 + bob + pulse }
          ],
          stroke: secondary,
          lineWidth: 2.2
        },
        // Right waving arm (asymmetric raised)
        {
          points: [
            { x: 0.44, y: 0.16 + bob },
            { x: 0.72, y: 0.34 + bob + wave * 0.5 },
            { x: 0.88, y: 0.62 + bob + wave }
          ],
          stroke: secondary,
          lineWidth: 2.6
        },
        // Left stabilizer arm (angled down)
        {
          points: [
            { x: -0.44, y: 0.12 + bob },
            { x: -0.68, y: -0.06 + bob - wave * 0.3 },
            { x: -0.6, y: -0.34 + bob }
          ],
          stroke: primary,
          lineWidth: 2.4
        },
        // Legs
        {
          points: [
            { x: -0.2, y: -0.25 + bob },
            { x: -0.26, y: -0.68 },
            { x: -0.08, y: -0.68 }
          ],
          stroke: primary,
          lineWidth: 2.5
        },
        {
          points: [
            { x: 0.2, y: -0.25 + bob },
            { x: 0.28, y: -0.68 },
            { x: 0.48, y: -0.68 }
          ],
          stroke: primary,
          lineWidth: 2.5
        },
        // Chest core diamond
        {
          points: [
            { x: 0, y: 0.22 + bob + pulse },
            { x: 0.15, y: 0.06 + bob },
            { x: 0, y: -0.1 + bob - pulse },
            { x: -0.15, y: 0.06 + bob }
          ],
          closed: true,
          stroke: secondary,
          lineWidth: 1.8
        }
      ];
      const dots2 = [
        { pos: { x: -0.22, y: 1.05 + bob + pulse }, radius: 4.5, color: accent },
        { pos: { x: 0.88, y: 0.62 + bob + wave }, radius: 4, color: secondary },
        { pos: { x: 0.16, y: 0.64 + bob }, radius: 3, color: accent }
      ];
      return { paths: paths2, dots: dots2 };
    }
    if (rig === "prismfox") {
      const tailWag = ghost ? 0 : Math.sin(time * 5.2) * 0.12;
      const earTwitch = ghost ? 0 : Math.sin(time * 6.5) * 0.04;
      const paths2 = [
        // Sleek body
        {
          points: [
            { x: -0.48, y: -0.22 + bob },
            { x: 0.32, y: -0.22 + bob },
            { x: 0.45, y: 0.22 + bob },
            { x: -0.32, y: 0.28 + bob }
          ],
          closed: true,
          stroke: primary,
          fill,
          lineWidth: 2.5
        },
        // Angular fox head pointing right
        {
          points: [
            { x: 0.18, y: 0.25 + bob },
            { x: 0.56, y: 0.25 + bob },
            { x: 0.92, y: 0.42 + bob },
            // snout tip
            { x: 0.52, y: 0.66 + bob },
            { x: 0.16, y: 0.56 + bob }
          ],
          closed: true,
          stroke: primary,
          fill,
          lineWidth: 2.5
        },
        // Left ear
        {
          points: [
            { x: 0.2, y: 0.57 + bob },
            { x: 0.14, y: 0.96 + bob + earTwitch },
            { x: 0.36, y: 0.64 + bob }
          ],
          closed: true,
          stroke: secondary,
          fill,
          lineWidth: 2.2
        },
        // Right ear
        {
          points: [
            { x: 0.38, y: 0.63 + bob },
            { x: 0.54, y: 0.94 + bob - earTwitch },
            { x: 0.56, y: 0.62 + bob }
          ],
          closed: true,
          stroke: secondary,
          fill,
          lineWidth: 2.2
        },
        // Big origami tail swept up-left
        {
          points: [
            { x: -0.44, y: 0.05 + bob },
            { x: -0.86, y: 0.36 + bob + tailWag },
            { x: -0.92, y: 0.76 + bob + tailWag * 1.4 },
            { x: -0.58, y: 0.54 + bob + tailWag * 0.7 },
            { x: -0.34, y: 0.24 + bob }
          ],
          closed: true,
          stroke: accent,
          fill: ghost ? "rgba(182,255,46,0.06)" : "rgba(255,190,46,0.16)",
          lineWidth: 2.3
        },
        // Front & back legs
        {
          points: [
            { x: 0.22, y: -0.22 + bob },
            { x: 0.34, y: -0.66 },
            { x: 0.48, y: -0.66 }
          ],
          stroke: primary,
          lineWidth: 2.4
        },
        {
          points: [
            { x: -0.34, y: -0.22 + bob },
            { x: -0.42, y: -0.66 },
            { x: -0.24, y: -0.66 }
          ],
          stroke: primary,
          lineWidth: 2.4
        }
      ];
      const dots2 = [
        { pos: { x: 0.58, y: 0.48 + bob }, radius: 3.8, color: accent },
        { pos: { x: 0.92, y: 0.42 + bob }, radius: 3.5, color: secondary }
      ];
      return { paths: paths2, dots: dots2 };
    }
    if (rig === "hexdrone") {
      const hover = ghost ? 0 : Math.sin(time * 4) * 0.06;
      const fin = ghost ? 0 : Math.sin(time * 7) * 0.05;
      const paths2 = [
        // Outer hexagonal chassis
        {
          points: [
            { x: 0.56, y: 0 + hover },
            { x: 0.28, y: 0.48 + hover },
            { x: -0.28, y: 0.48 + hover },
            { x: -0.56, y: 0 + hover },
            { x: -0.28, y: -0.48 + hover },
            { x: 0.28, y: -0.48 + hover }
          ],
          closed: true,
          stroke: primary,
          fill,
          lineWidth: 2.6
        },
        // Asymmetric forward scanner beak pointing right
        {
          points: [
            { x: 0.42, y: 0.24 + hover },
            { x: 0.92, y: 0.08 + hover },
            { x: 0.42, y: -0.24 + hover }
          ],
          closed: true,
          stroke: secondary,
          fill: ghost ? "rgba(182,255,46,0.08)" : "rgba(0,242,255,0.16)",
          lineWidth: 2.2
        },
        // Top dorsal fin
        {
          points: [
            { x: -0.18, y: 0.48 + hover },
            { x: 0.08, y: 0.9 + hover + fin },
            { x: 0.24, y: 0.48 + hover }
          ],
          closed: true,
          stroke: accent,
          fill,
          lineWidth: 2.2
        },
        // Rear thruster trails
        {
          points: [
            { x: -0.56, y: 0.16 + hover },
            { x: -0.92 - pulse * 2, y: 0.08 + hover },
            { x: -0.56, y: -0.16 + hover }
          ],
          stroke: accent,
          lineWidth: 2.2
        },
        // Inner optical diamond
        {
          points: [
            { x: 0.18, y: 0 + hover },
            { x: 0, y: 0.18 + hover },
            { x: -0.18, y: 0 + hover },
            { x: 0, y: -0.18 + hover }
          ],
          closed: true,
          stroke: secondary,
          lineWidth: 2
        }
      ];
      const dots2 = [
        { pos: { x: 0, y: 0 + hover }, radius: 4.5, color: accent },
        { pos: { x: 0.92, y: 0.08 + hover }, radius: 3.5, color: secondary }
      ];
      return { paths: paths2, dots: dots2 };
    }
    const capeSway = ghost ? 0 : Math.sin(time * 3.8) * 0.1;
    const paths = [
      // Flowing geometric cape to the left
      {
        points: [
          { x: -0.12, y: 0.42 + bob },
          { x: -0.84, y: 0.18 + bob + capeSway },
          { x: -0.72, y: -0.52 + bob + capeSway * 0.6 },
          { x: -0.16, y: -0.22 + bob }
        ],
        closed: true,
        stroke: secondary,
        fill: ghost ? "rgba(182,255,46,0.06)" : "rgba(255,43,214,0.16)",
        lineWidth: 2.2
      },
      // Star-shaped torso
      {
        points: [
          { x: 0.04, y: 0.48 + bob },
          { x: 0.38, y: 0.18 + bob },
          { x: 0.24, y: -0.28 + bob },
          { x: -0.18, y: -0.28 + bob },
          { x: -0.32, y: 0.18 + bob }
        ],
        closed: true,
        stroke: primary,
        fill,
        lineWidth: 2.5
      },
      // Crowned head
      {
        points: [
          { x: -0.16, y: 0.56 + bob },
          { x: 0.24, y: 0.56 + bob },
          { x: 0.34, y: 0.84 + bob },
          { x: 0.06, y: 0.98 + bob + pulse },
          { x: -0.2, y: 0.8 + bob }
        ],
        closed: true,
        stroke: primary,
        fill,
        lineWidth: 2.3
      },
      // Forward energy spear/arm pointing upper-right
      {
        points: [
          { x: 0.36, y: 0.18 + bob },
          { x: 0.78, y: 0.54 + bob + wave * 0.5 },
          { x: 0.96, y: 0.86 + bob + wave }
        ],
        stroke: accent,
        lineWidth: 2.6
      },
      // Striding legs
      {
        points: [
          { x: -0.12, y: -0.28 + bob },
          { x: -0.34, y: -0.74 }
        ],
        stroke: primary,
        lineWidth: 2.5
      },
      {
        points: [
          { x: 0.18, y: -0.28 + bob },
          { x: 0.46, y: -0.74 }
        ],
        stroke: primary,
        lineWidth: 2.5
      }
    ];
    const dots = [
      { pos: { x: 0.06, y: 0.14 + bob }, radius: 4.5, color: accent },
      { pos: { x: 0.96, y: 0.86 + bob + wave }, radius: 4.2, color: accent }
    ];
    return { paths, dots };
  }
  function drawTransformedRig(ctx, rig, mat, worldToScreen, time, ghost = false) {
    const geom = buildRigGeometry(rig, time, ghost);
    ctx.save();
    if (ghost) {
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 18;
    }
    for (const path of geom.paths) {
      if (path.points.length < 2) continue;
      ctx.beginPath();
      for (let i = 0; i < path.points.length; i++) {
        const tp = mulMat2Vec2(mat, path.points[i]);
        const sp = worldToScreen(tp);
        if (i === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }
      if (path.closed) ctx.closePath();
      if (path.fill) {
        ctx.fillStyle = path.fill;
        ctx.fill();
      }
      ctx.strokeStyle = path.stroke;
      ctx.lineWidth = path.lineWidth ?? 2.2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.shadowColor = path.stroke;
      ctx.shadowBlur = ghost ? 6 : 12;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const dot of geom.dots) {
      const tp = mulMat2Vec2(mat, dot.pos);
      const sp = worldToScreen(tp);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, dot.radius, 0, Math.PI * 2);
      ctx.fillStyle = dot.color;
      ctx.shadowColor = dot.color;
      ctx.shadowBlur = ghost ? 4 : 12;
      ctx.fill();
    }
    ctx.restore();
  }

  // src/renderer.ts
  var StudioRenderer = class {
    canvas;
    ctx;
    width = 800;
    height = 600;
    dpr = 1;
    unitPx = 90;
    originX = 400;
    originY = 300;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
    }
    resize(cssWidth, cssHeight) {
      this.width = Math.max(100, cssWidth);
      this.height = Math.max(100, cssHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.originX = this.width * 0.5;
      this.originY = this.height * 0.5;
      const minDim = Math.min(this.width, this.height);
      this.unitPx = Math.max(36, Math.min(115, minDim * 0.165));
    }
    worldToScreen = (v) => ({
      x: this.originX + v.x * this.unitPx,
      y: this.originY - v.y * this.unitPx
    });
    screenToWorld = (x, y) => ({
      x: (x - this.originX) / this.unitPx,
      y: (this.originY - y) / this.unitPx
    });
    hitTestHandle(screenX, screenY, mat) {
      const iTip = this.worldToScreen({ x: mat.a, y: mat.c });
      const jTip = this.worldToScreen({ x: mat.b, y: mat.d });
      const hitR = 26;
      const di = Math.hypot(screenX - iTip.x, screenY - iTip.y);
      const dj = Math.hypot(screenX - jTip.x, screenY - jTip.y);
      if (di <= hitR && di <= dj) return "i";
      if (dj <= hitR) return "j";
      return null;
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, state);
      this.drawReferenceGrid(ctx);
      this.drawWarpedGrid(ctx, state.effectiveMatrix, state.time, state.rippleAge);
      this.drawUnitSquare(ctx, state.effectiveMatrix, state.time);
      if (state.showTarget) {
        this.drawTargetGhostBasis(ctx, state.targetMatrix);
        drawTransformedRig(ctx, state.rig, state.targetMatrix, this.worldToScreen, state.time, true);
      }
      drawTransformedRig(ctx, state.rig, state.effectiveMatrix, this.worldToScreen, state.time, false);
      this.drawBasisVectors(ctx, state.effectiveMatrix, state.hoveredHandle, state.draggingHandle, state.isTitle);
      if (state.shearStorm) {
        this.drawShearStormParticles(ctx, state.time);
      }
      if (state.shockCountdown > 0 && state.shockInterval > 0) {
        this.drawShockTelegraph(ctx, state.shockCountdown, state.shockInterval, state.time);
      }
      if (state.rippleAge < 1.2) {
        this.drawSuccessRipple(ctx, state.rippleAge);
      }
      if (state.shockFlash > 0.01) {
        this.drawShockFlash(ctx, state.shockFlash);
      }
      if (isSingular(state.effectiveMatrix) && !state.isTitle) {
        this.drawSingularOverlay(ctx, state.effectiveMatrix, state.time);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, state) {
      const grad = ctx.createRadialGradient(
        this.originX,
        this.originY,
        20,
        this.originX,
        this.originY,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, "#0d1526");
      grad.addColorStop(0.55, "#070b14");
      grad.addColorStop(1, "#04060c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (state.shearStorm) {
        ctx.fillStyle = "rgba(255, 190, 46, 0.03)";
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }
    drawReferenceGrid(ctx) {
      const range = 7;
      ctx.save();
      ctx.strokeStyle = "rgba(120, 160, 220, 0.07)";
      ctx.lineWidth = 1;
      for (let k = -range; k <= range; k++) {
        const p1 = this.worldToScreen({ x: k, y: -range });
        const p2 = this.worldToScreen({ x: k, y: range });
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        const h1 = this.worldToScreen({ x: -range, y: k });
        const h2 = this.worldToScreen({ x: range, y: k });
        ctx.beginPath();
        ctx.moveTo(h1.x, h1.y);
        ctx.lineTo(h2.x, h2.y);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(150, 195, 255, 0.16)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, this.originY);
      ctx.lineTo(this.width, this.originY);
      ctx.moveTo(this.originX, 0);
      ctx.lineTo(this.originX, this.height);
      ctx.stroke();
      ctx.fillStyle = "rgba(148, 178, 220, 0.35)";
      ctx.font = '600 10px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let k = -3; k <= 3; k++) {
        if (k === 0) continue;
        const sx = this.worldToScreen({ x: k, y: 0 });
        ctx.fillText(String(k), sx.x, this.originY + 6);
        const sy = this.worldToScreen({ x: 0, y: k });
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(String(k), this.originX - 7, sy.y);
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
      }
      ctx.restore();
    }
    drawWarpedGrid(ctx, mat, time, rippleAge) {
      const range = 6;
      const singular = isSingular(mat);
      const vib = rippleAge < 0.9 ? Math.sin(rippleAge * 38) * (1 - rippleAge / 0.9) * 0.04 : 0;
      ctx.save();
      for (let k = -range; k <= range; k++) {
        const isAxis = k === 0;
        const vStart = this.worldToScreen(mulMat2Vec2(mat, { x: k + vib, y: -range }));
        const vEnd = this.worldToScreen(mulMat2Vec2(mat, { x: k + vib, y: range }));
        ctx.beginPath();
        ctx.moveTo(vStart.x, vStart.y);
        ctx.lineTo(vEnd.x, vEnd.y);
        ctx.strokeStyle = isAxis ? singular ? "rgba(255, 170, 40, 0.85)" : "rgba(255, 43, 214, 0.55)" : singular ? "rgba(255, 160, 40, 0.22)" : "rgba(0, 242, 255, 0.18)";
        ctx.lineWidth = isAxis ? 2 : 1;
        ctx.stroke();
        const hStart = this.worldToScreen(mulMat2Vec2(mat, { x: -range, y: k - vib }));
        const hEnd = this.worldToScreen(mulMat2Vec2(mat, { x: range, y: k - vib }));
        ctx.beginPath();
        ctx.moveTo(hStart.x, hStart.y);
        ctx.lineTo(hEnd.x, hEnd.y);
        ctx.strokeStyle = isAxis ? singular ? "rgba(255, 170, 40, 0.85)" : "rgba(0, 242, 255, 0.55)" : singular ? "rgba(255, 160, 40, 0.22)" : "rgba(255, 43, 214, 0.16)";
        ctx.lineWidth = isAxis ? 2 : 1;
        ctx.stroke();
      }
      const o = this.worldToScreen({ x: 0, y: 0 });
      ctx.beginPath();
      ctx.arc(o.x, o.y, 4.5 + Math.sin(time * 3) * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#00f2ff";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }
    drawUnitSquare(ctx, mat, time) {
      const d = det(mat);
      const singular = isSingular(mat);
      const p0 = this.worldToScreen({ x: 0, y: 0 });
      const p1 = this.worldToScreen(mulMat2Vec2(mat, { x: 1, y: 0 }));
      const p2 = this.worldToScreen(mulMat2Vec2(mat, { x: 1, y: 1 }));
      const p3 = this.worldToScreen(mulMat2Vec2(mat, { x: 0, y: 1 }));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      if (singular) {
        ctx.strokeStyle = `rgba(255, 180, 40, ${0.7 + Math.sin(time * 10) * 0.3})`;
        ctx.lineWidth = 3.5;
        ctx.shadowColor = "#ffaa22";
        ctx.shadowBlur = 14;
        ctx.stroke();
      } else if (d > 0) {
        ctx.fillStyle = "rgba(0, 242, 255, 0.13)";
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 242, 255, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(255, 43, 214, 0.16)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 43, 214, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (Math.abs(d) >= 0.2) {
        const cx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
        const cy = (p0.y + p1.y + p2.y + p3.y) * 0.25;
        ctx.font = '700 11px "SpaceMono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = d < 0 ? "rgba(255, 150, 235, 0.92)" : "rgba(140, 248, 255, 0.92)";
        ctx.fillText(`AREA ${fmtNum(Math.abs(d))}\xD7`, cx, cy);
      }
      ctx.restore();
    }
    drawTargetGhostBasis(ctx, target) {
      const o = this.worldToScreen({ x: 0, y: 0 });
      const ti = this.worldToScreen({ x: target.a, y: target.c });
      const tj = this.worldToScreen({ x: target.b, y: target.d });
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(182, 255, 46, 0.5)";
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(ti.x, ti.y);
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(tj.x, tj.y);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const pt of [ti, tj]) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(182, 255, 46, 0.72)";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawBasisVectors(ctx, mat, hovered, dragging, isTitle) {
      const o = this.worldToScreen({ x: 0, y: 0 });
      const iTip = this.worldToScreen({ x: mat.a, y: mat.c });
      const jTip = this.worldToScreen({ x: mat.b, y: mat.d });
      this.drawArrow(
        ctx,
        o,
        iTip,
        "#00f2ff",
        `\xEE [${fmtNum(mat.a)}, ${fmtNum(mat.c)}]`,
        hovered === "i" || dragging === "i",
        isTitle
      );
      this.drawArrow(
        ctx,
        o,
        jTip,
        "#ff2bd6",
        `\u0135 [${fmtNum(mat.b)}, ${fmtNum(mat.d)}]`,
        hovered === "j" || dragging === "j",
        isTitle
      );
    }
    drawArrow(ctx, from, to, color, label, active, isTitle) {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = active ? 4 : 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = active ? 18 : 10;
      if (len > 2) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        const angle = Math.atan2(dy, dx);
        const headLen = active ? 13 : 11;
        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(to.x - headLen * Math.cos(angle - 0.42), to.y - headLen * Math.sin(angle - 0.42));
        ctx.lineTo(to.x - headLen * Math.cos(angle + 0.42), to.y - headLen * Math.sin(angle + 0.42));
        ctx.closePath();
        ctx.fill();
      }
      if (!isTitle) {
        ctx.beginPath();
        ctx.arc(to.x, to.y, active ? 12 : 8.5, 0, Math.PI * 2);
        ctx.strokeStyle = active ? "#ffffff" : color;
        ctx.lineWidth = active ? 2.2 : 1.4;
        ctx.stroke();
      }
      if (!isTitle) {
        const lx = to.x + (dx >= 0 ? 14 : -14);
        const ly = to.y + (dy >= 0 ? 16 : -16);
        ctx.shadowBlur = 0;
        ctx.font = '700 12px "ChakraPetch", sans-serif';
        const w = ctx.measureText(label).width + 14;
        const bx = dx >= 0 ? lx : lx - w;
        const by = ly - 10;
        ctx.fillStyle = "rgba(7, 12, 24, 0.85)";
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, w, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(label, bx + 6, by + 10);
      }
      ctx.restore();
    }
    drawShearStormParticles(ctx, time) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 190, 46, 0.25)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 16; i++) {
        const y = (i * 53 + time * 18) % this.height;
        const x = (i * 137 + time * 140) % (this.width + 120) - 60;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 36, y - 6);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawShockTelegraph(ctx, countdown, interval, time) {
      const progress = 1 - Math.max(0, Math.min(1, countdown / interval));
      const urgent = countdown < 1.5;
      const r = Math.min(this.width, this.height) * 0.42;
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.originX, this.originY, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.strokeStyle = urgent ? `rgba(255, 90, 60, ${0.45 + Math.sin(time * 18) * 0.3})` : "rgba(255, 190, 46, 0.22)";
      ctx.lineWidth = urgent ? 3 : 1.5;
      ctx.stroke();
      ctx.restore();
    }
    drawSuccessRipple(ctx, age) {
      const t = age / 1.2;
      const maxR = Math.hypot(this.width, this.height) * 0.55;
      const r = t * maxR;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.originX, this.originY, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(182, 255, 46, ${alpha * 0.9})`;
      ctx.lineWidth = 4 * (1 - t * 0.5);
      ctx.shadowColor = "#b6ff2e";
      ctx.shadowBlur = 18;
      ctx.stroke();
      if (age > 0.12) {
        const r2 = Math.max(0, (age - 0.12) / 1.08) * maxR;
        ctx.beginPath();
        ctx.arc(this.originX, this.originY, r2, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 242, 255, ${alpha * 0.65})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawShockFlash(ctx, intensity) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 120, 40, ${intensity * 0.18})`;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
    drawSingularOverlay(ctx, mat, time) {
      const spanX = Math.abs(mat.a) + Math.abs(mat.c) > 0.05 ? mat.a : mat.b;
      const spanY = Math.abs(mat.a) + Math.abs(mat.c) > 0.05 ? mat.c : mat.d;
      const len = Math.hypot(spanX, spanY);
      if (len > 0.05) {
        const ux = spanX / len * 6;
        const uy = spanY / len * 6;
        const a = this.worldToScreen({ x: -ux, y: -uy });
        const b = this.worldToScreen({ x: ux, y: uy });
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(255, 90, 50, ${0.5 + Math.sin(time * 12) * 0.3})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  // src/ui.ts
  var MUL_B_OPTIONS = [
    { label: "Rot 90\xB0", mat: { a: 0, b: -1, c: 1, d: 0 } },
    { label: "Shear X", mat: { a: 1, b: 1, c: 0, d: 1 } },
    { label: "Scale 1.5", mat: { a: 1.5, b: 0, c: 0, d: 1.5 } },
    { label: "Flip Y", mat: { a: -1, b: 0, c: 0, d: 1 } }
  ];
  var StudioUI = class {
    cb;
    mulCols = 2;
    // 2 (valid 2x2) or 3 (invalid 2x3)
    selectedMulIdx = 0;
    // Cached DOM refs
    titleOverlay = document.getElementById("title-overlay");
    clearOverlay = document.getElementById("clear-overlay");
    topHud = document.getElementById("top-hud");
    studioPanel = document.getElementById("studio-panel");
    singularBanner = document.getElementById("singular-banner");
    canvasTip = document.getElementById("canvas-tip");
    hudLevelPill = document.getElementById("hud-level-pill");
    hudSyncPill = document.getElementById("hud-sync-pill");
    syncBarFill = document.getElementById("sync-bar-fill");
    hudSyncVal = document.getElementById("hud-sync-val");
    hudScoreVal = document.getElementById("hud-score-val");
    btnModeToggle = document.getElementById("btn-mode-toggle");
    btnMute = document.getElementById("btn-mute");
    objectiveCard = document.getElementById("objective-card");
    objHeaderLabel = document.getElementById("obj-header-label");
    objTitle = document.getElementById("obj-title");
    objSub = document.getElementById("obj-sub");
    objBadges = document.getElementById("obj-badges");
    objHint = document.getElementById("obj-hint");
    sandboxCard = document.getElementById("sandbox-card");
    btnToggleShock = document.getElementById("btn-toggle-shock");
    btnToggleStorm = document.getElementById("btn-toggle-storm");
    matrixPanelTitle = document.getElementById("matrix-panel-title");
    detReadout = document.getElementById("det-readout");
    detFormula = document.getElementById("det-formula");
    detStatus = document.getElementById("det-status");
    mulBody = document.getElementById("mul-body");
    btnToggleMul = document.getElementById("btn-toggle-mul");
    dim2x2Btn = document.getElementById("dim-2x2");
    dim2x3Btn = document.getElementById("dim-2x3");
    mulDimStatus = document.getElementById("mul-dim-status");
    btnApplyMul = document.getElementById("btn-apply-mul");
    clearKicker = document.getElementById("clear-kicker");
    clearTitle = document.getElementById("clear-title");
    clearDesc = document.getElementById("clear-desc");
    clearDet = document.getElementById("clear-det");
    clearScore = document.getElementById("clear-score");
    btnNextLevel = document.getElementById("btn-next-level");
    sliders;
    vals;
    constructor(cb) {
      this.cb = cb;
      this.sliders = {
        a: document.getElementById("slider-a"),
        b: document.getElementById("slider-b"),
        c: document.getElementById("slider-c"),
        d: document.getElementById("slider-d")
      };
      this.vals = {
        a: document.getElementById("val-a"),
        b: document.getElementById("val-b"),
        c: document.getElementById("val-c"),
        d: document.getElementById("val-d")
      };
      this.bindEvents();
      this.buildPresetButtons();
      this.buildMulButtons();
      this.updateMulStatus();
      if (window.matchMedia("(pointer: coarse)").matches) {
        this.canvasTip.textContent = "Drag \xEE / \u0135 tips on grid or use sliders";
      }
    }
    bindEvents() {
      document.getElementById("btn-start-campaign").addEventListener("click", () => this.cb.onStartCampaign());
      document.getElementById("btn-start-sandbox").addEventListener("click", () => this.cb.onStartSandbox());
      this.btnNextLevel.addEventListener("click", () => this.cb.onNextLevel());
      document.getElementById("btn-clear-sandbox").addEventListener("click", () => this.cb.onStartSandbox());
      document.getElementById("btn-menu").addEventListener("click", () => this.cb.onOpenMenu());
      this.btnModeToggle.addEventListener("click", () => this.cb.onToggleMode());
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMutedLabel(muted);
      });
      document.getElementById("btn-hint").addEventListener("click", () => {
        this.objHint.classList.toggle("visible");
      });
      document.getElementById("btn-reset-id").addEventListener("click", () => {
        this.cb.onApplyPreset({ a: 1, b: 0, c: 0, d: 1 });
      });
      ["a", "b", "c", "d"].forEach((key) => {
        this.sliders[key].addEventListener("input", () => {
          const val = parseFloat(this.sliders[key].value);
          this.cb.onEntryChange(key, val);
        });
      });
      document.querySelectorAll(".step-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const entry = btn.dataset.entry;
          const delta = parseFloat(btn.dataset.delta || "0");
          this.cb.onEntryStep(entry, delta);
        });
      });
      this.btnToggleMul.addEventListener("click", () => {
        const open = this.mulBody.style.display === "none";
        this.mulBody.style.display = open ? "flex" : "none";
        this.btnToggleMul.textContent = open ? "HIDE" : "OPEN";
      });
      this.dim2x2Btn.addEventListener("click", () => {
        this.mulCols = 2;
        this.dim2x2Btn.classList.add("active");
        this.dim2x3Btn.classList.remove("active");
        this.updateMulStatus();
      });
      this.dim2x3Btn.addEventListener("click", () => {
        this.mulCols = 3;
        this.dim2x3Btn.classList.add("active");
        this.dim2x2Btn.classList.remove("active");
        this.updateMulStatus();
      });
      this.btnApplyMul.addEventListener("click", () => {
        const check = checkDimensions(2, this.mulCols, 2, 2);
        const opt = MUL_B_OPTIONS[this.selectedMulIdx];
        this.cb.onApplyMultiply(opt.mat, check.compatible);
      });
      document.querySelectorAll("#rig-selector .rig-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rig = btn.dataset.rig;
          document.querySelectorAll("#rig-selector .rig-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          this.cb.onSelectRig(rig);
        });
      });
      this.btnToggleShock.addEventListener("click", () => {
        const active = this.cb.onToggleSandboxShock();
        this.btnToggleShock.textContent = `Grid Shocks: ${active ? "ON" : "OFF"}`;
        this.btnToggleShock.classList.toggle("active", active);
      });
      this.btnToggleStorm.addEventListener("click", () => {
        const active = this.cb.onToggleSandboxStorm();
        this.btnToggleStorm.textContent = `Shear Storm: ${active ? "ON" : "OFF"}`;
        this.btnToggleStorm.classList.toggle("active", active);
      });
    }
    buildPresetButtons() {
      const grid = document.getElementById("preset-grid");
      grid.innerHTML = "";
      for (const p of PRESETS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset-btn";
        btn.textContent = p.short;
        btn.title = p.label;
        btn.addEventListener("click", () => this.cb.onApplyPreset(p.matrix));
        grid.appendChild(btn);
      }
    }
    buildMulButtons() {
      const grid = document.getElementById("mul-b-presets");
      grid.innerHTML = "";
      MUL_B_OPTIONS.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset-btn";
        if (idx === 0) btn.style.borderColor = "#00f2ff";
        btn.textContent = opt.label;
        btn.addEventListener("click", () => {
          this.selectedMulIdx = idx;
          Array.from(grid.children).forEach((el, i) => {
            el.style.borderColor = i === idx ? "#00f2ff" : "rgba(0, 242, 255, 0.25)";
          });
        });
        grid.appendChild(btn);
      });
    }
    updateMulStatus() {
      const check = checkDimensions(2, this.mulCols, 2, 2);
      if (check.compatible) {
        this.mulDimStatus.className = "dim-status ok";
        this.mulDimStatus.textContent = `2\xD7[2] \xB7 [2]\xD72 \u2192 ${check.resultLabel} MATCH \u2713`;
        this.btnApplyMul.disabled = false;
      } else {
        this.mulDimStatus.className = "dim-status err";
        this.mulDimStatus.textContent = `2\xD7[3] \xB7 [2]\xD72 \u2192 INNER 3 \u2260 2 \u2717`;
        this.btnApplyMul.disabled = false;
      }
    }
    toggleMulDrawer() {
      this.btnToggleMul.click();
    }
    toggleHint() {
      this.objHint.classList.toggle("visible");
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.clearOverlay.classList.add("hidden");
      this.topHud.style.display = "none";
      this.studioPanel.classList.add("hidden-on-title");
      this.singularBanner.classList.remove("visible");
      this.canvasTip.style.display = "none";
    }
    showGameplay(mode, level, totalLevels) {
      this.titleOverlay.classList.add("hidden");
      this.clearOverlay.classList.add("hidden");
      this.topHud.style.display = "flex";
      this.studioPanel.classList.remove("hidden-on-title");
      this.canvasTip.style.display = "";
      if (mode === "campaign" && level) {
        this.objectiveCard.style.display = "flex";
        this.sandboxCard.classList.remove("visible");
        this.hudSyncPill.style.display = "flex";
        this.hudLevelPill.textContent = `LVL ${level.id}/${totalLevels}`;
        this.btnModeToggle.textContent = "SANDBOX";
        this.objHeaderLabel.textContent = level.kind === "inverse" ? "INVERSE RESTORE" : "BLUEPRINT MATCH";
        this.objTitle.textContent = level.title;
        this.objSub.textContent = level.subtitle;
        this.objHint.textContent = level.hint;
        this.objHint.classList.remove("visible");
        this.matrixPanelTitle.textContent = level.kind === "inverse" ? "YOUR INVERSE M\u207B\xB9" : "2\xD72 MATRIX M";
        this.objBadges.innerHTML = "";
        const modeBadge = document.createElement("span");
        modeBadge.className = `mini-badge ${level.kind === "inverse" ? "badge-inverse" : "badge-match"}`;
        modeBadge.textContent = level.kind === "inverse" ? "APPLY M\u207B\xB9 \u2192 IDENTITY" : "MATCH TARGET";
        this.objBadges.appendChild(modeBadge);
        if (level.gridShocks) {
          const b = document.createElement("span");
          b.className = "mini-badge badge-hazard";
          b.textContent = "\u26A1 GRID SHOCKS";
          this.objBadges.appendChild(b);
        }
        if (level.shearStorm) {
          const b = document.createElement("span");
          b.className = "mini-badge badge-hazard";
          b.textContent = "\u3030 SHEAR STORM";
          this.objBadges.appendChild(b);
        }
      } else {
        this.objectiveCard.style.display = "none";
        this.sandboxCard.classList.add("visible");
        this.hudSyncPill.style.display = "none";
        this.hudLevelPill.textContent = "SANDBOX";
        this.btnModeToggle.textContent = "CAMPAIGN";
        this.matrixPanelTitle.textContent = "2\xD72 MATRIX M";
      }
    }
    showLevelClear(level, isFinal, detVal, totalScore) {
      this.clearKicker.textContent = isFinal ? "ALL 10 RIGS CALIBRATED" : `LEVEL ${level.id} COMPLETE`;
      this.clearTitle.textContent = isFinal ? "STUDIO MASTERED!" : "BLUEPRINT LOCKED";
      this.clearDesc.textContent = isFinal ? "You mastered stretches, shears, rotations, reflections, and inverse matrices." : `${level.title} synchronized with exact vector precision.`;
      this.clearDet.textContent = fmtNum(detVal);
      this.clearScore.textContent = String(totalScore);
      this.btnNextLevel.textContent = isFinal ? "PLAY AGAIN" : "NEXT LEVEL";
      this.clearOverlay.classList.remove("hidden");
    }
    updateMatrixReadout(userMat, effectiveMat, syncPct, score, showSync) {
      ["a", "b", "c", "d"].forEach((k) => {
        const v = userMat[k];
        if (document.activeElement !== this.sliders[k]) {
          this.sliders[k].value = String(v);
        }
        this.vals[k].textContent = fmtNum(v);
      });
      const d = det(effectiveMat);
      const singular = isSingular(effectiveMat);
      this.detFormula.textContent = `det = ad\u2212bc = ${fmtNum(d)}`;
      if (singular) {
        this.detReadout.className = "det-row singular";
        this.detStatus.textContent = "SINGULAR!";
        this.singularBanner.classList.add("visible");
        this.canvasTip.style.visibility = "hidden";
      } else if (d < 0) {
        this.detReadout.className = "det-row negative";
        this.detStatus.textContent = `FLIP \xB7 ${fmtNum(Math.abs(d))}\xD7`;
        this.singularBanner.classList.remove("visible");
        this.canvasTip.style.visibility = "visible";
      } else {
        this.detReadout.className = "det-row positive";
        this.detStatus.textContent = `AREA ${fmtNum(d)}\xD7`;
        this.singularBanner.classList.remove("visible");
        this.canvasTip.style.visibility = "visible";
      }
      if (showSync) {
        this.syncBarFill.style.width = `${syncPct}%`;
        this.hudSyncVal.textContent = `${syncPct}%`;
      }
      this.hudScoreVal.textContent = String(score);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 0,
    highScore: 0,
    completedLevels: []
  };
  var NeonMatrixGame = class {
    canvas;
    viewportWrap;
    renderer;
    audio;
    ui;
    screen = "title";
    mode = "campaign";
    levelIndex = 0;
    score = 0;
    highScore = 0;
    saveData = { ...DEFAULT_SAVE };
    // Logical matrices
    userMatrix = cloneMat(IDENTITY);
    visualEffective = cloneMat(IDENTITY);
    distortionMatrix = cloneMat(IDENTITY);
    targetMatrix = cloneMat(IDENTITY);
    // Sandbox state
    sandboxRig = "cyberbot";
    sandboxShock = false;
    sandboxStorm = false;
    // Timing & animation
    time = 0;
    levelElapsed = 0;
    holdAlignedSec = 0;
    rippleAge = 99;
    shockCountdown = 0;
    shockInterval = 8;
    shockFlash = 0;
    wasSingular = false;
    paused = false;
    lastRafMs = 0;
    // Direct canvas dragging of basis vector tips
    hoveredHandle = null;
    draggingHandle = null;
    constructor() {
      this.canvas = document.getElementById("studio-canvas");
      this.viewportWrap = document.getElementById("viewport-wrap");
      this.renderer = new StudioRenderer(this.canvas);
      this.audio = new StudioAudio();
      this.ui = new StudioUI({
        onStartCampaign: () => this.startCampaign(this.levelIndex),
        onStartSandbox: () => this.startSandbox(),
        onNextLevel: () => this.nextLevel(),
        onOpenMenu: () => this.openTitle(),
        onToggleMode: () => {
          if (this.mode === "campaign") this.startSandbox();
          else this.startCampaign(this.levelIndex);
        },
        onToggleMute: () => this.audio.toggleMute(),
        onEntryChange: (k, v) => this.setUserEntry(k, v, true),
        onEntryStep: (k, delta) => this.setUserEntry(k, roundClean(this.userMatrix[k] + delta), true),
        onApplyPreset: (mat) => this.applyUserMatrix(mat, true),
        onApplyMultiply: (left, compatible) => this.applyMultiply(left, compatible),
        onSelectRig: (rig) => {
          this.sandboxRig = rig;
          this.audio.playTick(2);
        },
        onToggleSandboxShock: () => {
          this.sandboxShock = !this.sandboxShock;
          this.shockCountdown = this.sandboxShock ? 6.5 : 0;
          this.shockInterval = 6.5;
          return this.sandboxShock;
        },
        onToggleSandboxStorm: () => {
          this.sandboxStorm = !this.sandboxStorm;
          return this.sandboxStorm;
        }
      });
      this.bindCanvasPointer();
      this.bindKeyboard();
      this.bindResize();
      this.exposeWindowHandle();
      void this.boot();
    }
    async boot() {
      await Promise.all([
        document.fonts?.ready?.catch(() => void 0),
        this.audio.init(),
        this.hydrateSave()
      ]);
      this.ui.setMutedLabel(this.audio.isMuted());
      this.handleResize();
      this.openTitle();
      registerAutoSave(
        () => ({
          neon_matrix_save: this.saveData,
          high_score: this.highScore
        }),
        { intervalMs: 12e3 }
      );
      this.lastRafMs = performance.now();
      requestAnimationFrame(this.loop);
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("neon_matrix_save", DEFAULT_SAVE);
        const savedHigh = await loadState("high_score", 0);
        this.saveData = {
          ...DEFAULT_SAVE,
          ...loaded,
          unlockedLevel: Number.isFinite(loaded?.unlockedLevel) ? Math.max(0, Math.min(LEVELS.length - 1, loaded.unlockedLevel)) : 0,
          highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore : 0,
          completedLevels: Array.isArray(loaded?.completedLevels) ? loaded.completedLevels : []
        };
        this.highScore = Math.max(this.saveData.highScore, Number.isFinite(savedHigh) ? savedHigh : 0);
      } catch {
        this.saveData = { ...DEFAULT_SAVE };
      }
    }
    persistProgress() {
      this.highScore = Math.max(this.highScore, this.score);
      this.saveData.highScore = this.highScore;
      void saveState("neon_matrix_save", this.saveData);
      void saveState("high_score", this.highScore);
    }
    currentLevel() {
      return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, this.levelIndex))];
    }
    computeEffectiveMatrix() {
      if (this.mode === "campaign") {
        return mulMat2(this.userMatrix, this.distortionMatrix);
      }
      return cloneMat(this.userMatrix);
    }
    openTitle() {
      this.screen = "title";
      this.ui.showTitle();
      this.handleResize();
    }
    startCampaign(levelIdx = 0) {
      this.audio.unlockAndStartBgm();
      this.mode = "campaign";
      this.screen = "playing";
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
      const lvl = this.currentLevel();
      this.distortionMatrix = cloneMat(lvl.distortion);
      this.targetMatrix = cloneMat(lvl.target);
      this.userMatrix = cloneMat(lvl.initialUser);
      this.visualEffective = this.computeEffectiveMatrix();
      this.levelElapsed = 0;
      this.holdAlignedSec = 0;
      this.rippleAge = 99;
      this.shockFlash = 0;
      this.shockInterval = lvl.shockInterval ?? 7.5;
      this.shockCountdown = lvl.gridShocks ? this.shockInterval : 0;
      this.wasSingular = isSingular(this.computeEffectiveMatrix());
      this.ui.showGameplay("campaign", lvl, LEVELS.length);
      this.handleResize();
      this.syncHUD();
      this.audio.playTick(3);
    }
    startSandbox() {
      this.audio.unlockAndStartBgm();
      this.mode = "sandbox";
      this.screen = "playing";
      this.distortionMatrix = cloneMat(IDENTITY);
      this.targetMatrix = cloneMat(IDENTITY);
      this.userMatrix = cloneMat(IDENTITY);
      this.visualEffective = cloneMat(IDENTITY);
      this.holdAlignedSec = 0;
      this.rippleAge = 99;
      this.shockFlash = 0;
      this.shockInterval = 6.5;
      this.shockCountdown = this.sandboxShock ? this.shockInterval : 0;
      this.wasSingular = false;
      this.ui.showGameplay("sandbox", null, LEVELS.length);
      this.handleResize();
      this.syncHUD();
      this.audio.playTick(2);
    }
    nextLevel() {
      this.audio.unlockAndStartBgm();
      if (this.levelIndex + 1 < LEVELS.length) {
        this.startCampaign(this.levelIndex + 1);
      } else {
        this.score = 0;
        this.startCampaign(0);
      }
    }
    setUserEntry(key, value, fromInput) {
      this.audio.unlockAndStartBgm();
      const clamped = roundClean(clampEntry(value));
      if (Math.abs(this.userMatrix[key] - clamped) < 1e-3) return;
      this.userMatrix[key] = clamped;
      if (fromInput) {
        this.audio.playTick(clamped);
      }
      this.checkSingularFeedback();
      this.syncHUD();
    }
    applyUserMatrix(mat, playSfx) {
      this.audio.unlockAndStartBgm();
      this.userMatrix = clampMat2(mat);
      if (playSfx) this.audio.playTick(1.5);
      this.checkSingularFeedback();
      this.syncHUD();
    }
    applyMultiply(left, compatible) {
      this.audio.unlockAndStartBgm();
      if (!compatible) {
        this.audio.playErrorBuzz();
        return;
      }
      const product = clampMat2(mulMat2(left, this.userMatrix));
      this.userMatrix = {
        a: roundClean(product.a),
        b: roundClean(product.b),
        c: roundClean(product.c),
        d: roundClean(product.d)
      };
      this.audio.playMultiplyApply();
      this.checkSingularFeedback();
      this.syncHUD();
    }
    checkSingularFeedback() {
      const eff = this.computeEffectiveMatrix();
      const singular = isSingular(eff);
      if (singular && !this.wasSingular) {
        this.audio.playSingularWarning();
        navigator.vibrate?.(25);
      }
      this.wasSingular = singular;
    }
    syncHUD() {
      const eff = this.computeEffectiveMatrix();
      const syncPct = this.mode === "campaign" ? matSyncPercent(eff, this.targetMatrix) : 100;
      this.ui.updateMatrixReadout(this.userMatrix, eff, syncPct, this.score, this.mode === "campaign");
    }
    triggerGridShock() {
      const keys = ["a", "b", "c", "d"];
      const pick = keys[Math.floor(this.time * 7.3 % keys.length)];
      const dir = Math.sin(this.time * 13.7) >= 0 ? 0.5 : -0.5;
      this.userMatrix[pick] = roundClean(clampEntry(this.userMatrix[pick] + dir));
      this.shockFlash = 1;
      this.audio.playGridShock();
      navigator.vibrate?.(20);
      this.checkSingularFeedback();
      this.syncHUD();
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      if (this.rippleAge < 2) this.rippleAge += clampedDt;
      if (this.shockFlash > 0) this.shockFlash = Math.max(0, this.shockFlash - clampedDt * 2.6);
      if (this.screen === "title") {
        const t = this.time * 0.65;
        const angle = Math.sin(t) * 0.25;
        const shear = Math.sin(t * 1.4) * 0.35;
        const sx = 1.05 + Math.cos(t * 0.9) * 0.2;
        const sy = 1 + Math.sin(t * 1.1) * 0.16;
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        this.visualEffective = {
          a: c * sx + shear * s,
          b: -s * sy + shear * c,
          c: s * sx,
          d: c * sy
        };
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      this.pollGamepad(clampedDt);
      this.levelElapsed += clampedDt;
      const lvl = this.currentLevel();
      const shocksOn = this.mode === "campaign" ? Boolean(lvl.gridShocks) : this.sandboxShock;
      const stormOn = this.mode === "campaign" ? Boolean(lvl.shearStorm) : this.sandboxStorm;
      if (shocksOn) {
        this.shockCountdown -= clampedDt;
        if (this.shockCountdown <= 0) {
          this.shockCountdown = this.shockInterval;
          this.triggerGridShock();
        }
      } else {
        this.shockCountdown = 0;
      }
      if (stormOn && !this.draggingHandle) {
        const rate = this.mode === "campaign" ? lvl.shearRate ?? 0.07 : 0.08;
        const driftB = Math.sin(this.time * 0.7) * rate * clampedDt;
        const driftC = Math.cos(this.time * 0.55) * rate * 0.75 * clampedDt;
        this.userMatrix.b = clampEntry(this.userMatrix.b + driftB);
        this.userMatrix.c = clampEntry(this.userMatrix.c + driftC);
        this.syncHUD();
      }
      const targetEff = this.computeEffectiveMatrix();
      const dist = matDistance(this.visualEffective, targetEff);
      const lerpAlpha = 1 - Math.exp(-14 * clampedDt);
      this.visualEffective = lerpMat2(this.visualEffective, targetEff, lerpAlpha);
      if (dist > 0.03) {
        this.audio.playMorphHum(Math.min(1, dist), det(this.visualEffective));
      }
      if (this.mode === "campaign") {
        const err = matMaxError(targetEff, this.targetMatrix);
        if (err <= MATCH_EPS) {
          this.holdAlignedSec += clampedDt;
          if (this.holdAlignedSec >= 0.22) {
            this.completeLevel();
          }
        } else {
          this.holdAlignedSec = 0;
        }
      }
    }
    completeLevel() {
      const lvl = this.currentLevel();
      this.screen = "levelclear";
      this.rippleAge = 0;
      const timeBonus = Math.max(100, Math.round(600 - this.levelElapsed * 15));
      const hazardBonus = (lvl.gridShocks ? 250 : 0) + (lvl.shearStorm ? 250 : 0);
      this.score += 500 + timeBonus + hazardBonus;
      if (!this.saveData.completedLevels.includes(lvl.id)) {
        this.saveData.completedLevels.push(lvl.id);
      }
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length - 1, this.levelIndex + 1));
      this.persistProgress();
      this.audio.playSuccessChime();
      navigator.vibrate?.([15, 35, 25]);
      this.syncHUD();
      const isFinal = this.levelIndex === LEVELS.length - 1;
      this.ui.showLevelClear(lvl, isFinal, det(this.computeEffectiveMatrix()), this.score);
    }
    render() {
      const lvl = this.currentLevel();
      const rig = this.screen === "title" ? "cyberbot" : this.mode === "campaign" ? lvl.rig : this.sandboxRig;
      const stormOn = this.screen === "playing" && (this.mode === "campaign" ? Boolean(lvl.shearStorm) : this.sandboxStorm);
      this.renderer.render({
        effectiveMatrix: this.visualEffective,
        targetMatrix: this.targetMatrix,
        showTarget: this.screen === "playing" && this.mode === "campaign",
        rig,
        time: this.time,
        rippleAge: this.rippleAge,
        shockFlash: this.shockFlash,
        shockCountdown: this.screen === "playing" ? this.shockCountdown : 0,
        shockInterval: this.shockInterval,
        shearStorm: stormOn,
        hoveredHandle: this.hoveredHandle,
        draggingHandle: this.draggingHandle,
        isTitle: this.screen === "title"
      });
    }
    loop = (nowMs) => {
      const dt = (nowMs - this.lastRafMs) / 1e3;
      this.lastRafMs = nowMs;
      if (!this.paused) {
        this.step(Math.max(0, dt));
      }
      this.render();
      requestAnimationFrame(this.loop);
    };
    bindCanvasPointer() {
      const getLocal = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        const pt = getLocal(e);
        const hit = this.renderer.hitTestHandle(pt.x, pt.y, this.visualEffective);
        if (hit) {
          this.draggingHandle = hit;
          this.canvas.setPointerCapture(e.pointerId);
          this.canvas.style.cursor = "grabbing";
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing") return;
        const pt = getLocal(e);
        if (this.draggingHandle) {
          const w = this.renderer.screenToWorld(pt.x, pt.y);
          const sx = snapEntry(w.x, 0.25);
          const sy = snapEntry(w.y, 0.25);
          if (this.draggingHandle === "i") {
            this.setUserEntry("a", sx, true);
            this.setUserEntry("c", sy, false);
          } else {
            this.setUserEntry("b", sx, true);
            this.setUserEntry("d", sy, false);
          }
        } else {
          const hit = this.renderer.hitTestHandle(pt.x, pt.y, this.visualEffective);
          this.hoveredHandle = hit;
          this.canvas.style.cursor = hit ? "grab" : "crosshair";
        }
      });
      const endDrag = () => {
        if (this.draggingHandle) {
          this.draggingHandle = null;
          this.canvas.style.cursor = "crosshair";
        }
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.target instanceof HTMLInputElement && e.target.type !== "range") return;
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startCampaign(this.levelIndex);
          return;
        }
        if (this.screen === "levelclear" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.nextLevel();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key >= "1" && e.key <= "5") {
          const preset = PRESETS[Number(e.key) - 1];
          if (preset) this.applyUserMatrix(preset.matrix, true);
        } else if (e.key === "r" || e.key === "R") {
          this.applyUserMatrix(IDENTITY, true);
        } else if (e.key === "m" || e.key === "M") {
          this.ui.toggleMulDrawer();
        } else if (e.key === "h" || e.key === "H") {
          this.ui.toggleHint();
        }
      });
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const dead = 0.25;
      const lx = Math.abs(pad.axes[0] ?? 0) > dead ? pad.axes[0] : 0;
      const ly = Math.abs(pad.axes[1] ?? 0) > dead ? -pad.axes[1] : 0;
      const rx = Math.abs(pad.axes[2] ?? 0) > dead ? pad.axes[2] : 0;
      const ry = Math.abs(pad.axes[3] ?? 0) > dead ? -pad.axes[3] : 0;
      const speed = 1.6 * dt;
      if (lx || ly || rx || ry) {
        this.userMatrix.a = clampEntry(this.userMatrix.a + lx * speed);
        this.userMatrix.c = clampEntry(this.userMatrix.c + ly * speed);
        this.userMatrix.b = clampEntry(this.userMatrix.b + rx * speed);
        this.userMatrix.d = clampEntry(this.userMatrix.d + ry * speed);
        this.syncHUD();
      }
    }
    bindResize() {
      window.addEventListener("resize", () => this.handleResize());
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => this.handleResize());
        ro.observe(this.viewportWrap);
      }
    }
    handleResize() {
      const rect = this.viewportWrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.renderer.resize(rect.width, rect.height);
      }
    }
    getSnapshot() {
      const eff = this.computeEffectiveMatrix();
      const lvl = this.currentLevel();
      return {
        screen: this.screen,
        mode: this.mode,
        levelIndex: this.levelIndex,
        levelTitle: this.mode === "campaign" ? lvl.title : "SANDBOX",
        puzzleKind: this.mode === "campaign" ? lvl.kind : "match",
        rig: this.mode === "campaign" ? lvl.rig : this.sandboxRig,
        score: this.score,
        highScore: this.highScore,
        lives: 3,
        syncPercent: this.mode === "campaign" ? matSyncPercent(eff, this.targetMatrix) : 100,
        det: roundClean(det(eff)),
        isSingular: isSingular(eff),
        userMatrix: cloneMat(this.userMatrix),
        effectiveMatrix: eff,
        targetMatrix: cloneMat(this.targetMatrix),
        distortionMatrix: cloneMat(this.distortionMatrix),
        player: { x: eff.a, y: eff.c },
        hazards: {
          gridShocks: this.mode === "campaign" ? Boolean(lvl.gridShocks) : this.sandboxShock,
          shearStorm: this.mode === "campaign" ? Boolean(lvl.shearStorm) : this.sandboxStorm,
          shockCountdown: roundClean(this.shockCountdown),
          shockFlash: roundClean(this.shockFlash)
        }
      };
    }
    exposeWindowHandle() {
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
          self.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastRafMs = performance.now();
        },
        setMatrix(m) {
          self.userMatrix = clampMat2({
            a: m.a ?? self.userMatrix.a,
            b: m.b ?? self.userMatrix.b,
            c: m.c ?? self.userMatrix.c,
            d: m.d ?? self.userMatrix.d
          });
          self.checkSingularFeedback();
          self.syncHUD();
        },
        startCampaign(levelIndex = 0) {
          self.startCampaign(levelIndex);
        },
        startSandbox() {
          self.startSandbox();
        },
        nextLevel() {
          self.nextLevel();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new NeonMatrixGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWF0aC50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9yaWdzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcmVhZG9ubHkgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGlja0F0ID0gMDtcbiAgcHJpdmF0ZSBsYXN0TW9ycGhBdCA9IDA7XG4gIHByaXZhdGUgbGFzdFNpbmd1bGFyQXQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbmVvbl9tYXRyaXhfcmlnX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9zdHVkaW9fYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgLyoqIENyaXNwIFVJIC8gc2xpZGVyIHRpY2suICovXG4gIHBsYXlUaWNrKHBpdGNoT2Zmc2V0ID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0VGlja0F0IDwgMC4wNDUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RUaWNrQXQgPSBub3c7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBjb25zdCBiYXNlRnJlcSA9IDUyMCArIHBpdGNoT2Zmc2V0ICogNjU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShNYXRoLm1heCgyMjAsIE1hdGgubWluKDEyMDAsIGJhc2VGcmVxKSksIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4xNSwgbm93ICsgMC4wMzUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjAwNik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDQ1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDUpO1xuICB9XG5cbiAgLyoqIFN1YnRsZSByZXNvbmFudCBodW0gcHVsc2Ugd2hlbiB3YXJwaW5nIHRoZSBncmlkIHNtb290aGx5LiAqL1xuICBwbGF5TW9ycGhIdW0oaW50ZW5zaXR5OiBudW1iZXIsIGRldFZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RNb3JwaEF0IDwgMC4wOSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdE1vcnBoQXQgPSBub3c7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIGNvbnN0IGZyZXEgPSAxNDAgKyBNYXRoLm1pbigyNjAsIE1hdGguYWJzKGRldFZhbCkgKiA1NSk7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4wOCwgbm93ICsgMC4wOSk7XG5cbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcblxuICAgIGNvbnN0IHBlYWsgPSBNYXRoLm1pbigwLjA5LCAwLjAzICsgaW50ZW5zaXR5ICogMC4wNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwZWFrLCBub3cgKyAwLjAyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMSk7XG5cbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTIpO1xuICB9XG5cbiAgLyoqIERpc3RpbmN0IHdhcm5pbmcgdG9uZSB3aGVuIGhpdHRpbmcgYSBzaW5ndWxhciBtYXRyaXggKGRldCA9IDApLiAqL1xuICBwbGF5U2luZ3VsYXJXYXJuaW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0U2luZ3VsYXJBdCA8IDAuNDUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RTaW5ndWxhckF0ID0gbm93O1xuXG4gICAgWzIyMCwgMjMzLjA4XS5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ID09PSAwID8gJ3Nhd3Rvb3RoJyA6ICdzcXVhcmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMC44Niwgbm93ICsgMC4yOCk7XG5cbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MDAsIG5vdyk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEyLCBub3cgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjMpO1xuXG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4zMik7XG4gICAgfSk7XG4gIH1cblxuICAvKiogU2F0aXNmeWluZyBuZW9uIGNoaW1lIGFycGVnZ2lvIG9uIHB1enpsZSBjb21wbGV0aW9uLiAqL1xuICBwbGF5U3VjY2Vzc0NoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07IC8vIEM1IEU1IEc1IEM2XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpICogMC4wNjU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3Qgb3ZlcnRvbmUgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG4gICAgICBvdmVydG9uZS50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG92ZXJ0b25lLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogMiwgc3RhcnQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBzdGFydCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuNDgpO1xuXG4gICAgICBjb25zdCBvdmVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvdmVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDQsIHN0YXJ0KTtcbiAgICAgIG92ZXJHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjI1KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBvdmVydG9uZS5jb25uZWN0KG92ZXJHYWluKTtcbiAgICAgIG92ZXJHYWluLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcblxuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG92ZXJ0b25lLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMC41KTtcbiAgICAgIG92ZXJ0b25lLnN0b3Aoc3RhcnQgKyAwLjUpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIE1hdHJpeCBtdWx0aXBsaWNhdGlvbiBhcHBseSB3aG9vc2guICovXG4gIHBsYXlNdWx0aXBseUFwcGx5KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc2MCwgbm93ICsgMC4xNCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIDAuMDIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMik7XG4gIH1cblxuICAvKiogRWxlY3RyaWMgemFwIHdoZW4gYSBHcmlkIFNob2NrIGhpdHMuICovXG4gIHBsYXlHcmlkU2hvY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExMCwgbm93ICsgMC4xNik7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTUsIG5vdyArIDAuMDEpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMik7XG4gIH1cblxuICAvKiogRXJyb3IgYnV6eiBmb3IgaW52YWxpZCBtYXRyaXggZGltZW5zaW9ucy4gKi9cbiAgcGxheUVycm9yQnV6eigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMzUsIG5vdyArIDAuMDcpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjAxKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE4KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWF0MiwgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSURFTlRJVFk6IE1hdDIgPSB7IGE6IDEsIGI6IDAsIGM6IDAsIGQ6IDEgfTtcblxuZXhwb3J0IGNvbnN0IE1BVFJJWF9NSU4gPSAtMi41O1xuZXhwb3J0IGNvbnN0IE1BVFJJWF9NQVggPSAyLjU7XG5leHBvcnQgY29uc3QgTUFUUklYX1NURVAgPSAwLjI1O1xuZXhwb3J0IGNvbnN0IFNJTkdVTEFSX0VQUyA9IDAuMDQ7XG5leHBvcnQgY29uc3QgTUFUQ0hfRVBTID0gMC4wOTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNsb25lTWF0KG06IE1hdDIpOiBNYXQyIHtcbiAgcmV0dXJuIHsgYTogbS5hLCBiOiBtLmIsIGM6IG0uYywgZDogbS5kIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXQobTogTWF0Mik6IG51bWJlciB7XG4gIHJldHVybiBtLmEgKiBtLmQgLSBtLmIgKiBtLmM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1Npbmd1bGFyKG06IE1hdDIpOiBib29sZWFuIHtcbiAgcmV0dXJuIE1hdGguYWJzKGRldChtKSkgPCBTSU5HVUxBUl9FUFM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtdWxNYXQyKGxlZnQ6IE1hdDIsIHJpZ2h0OiBNYXQyKTogTWF0MiB7XG4gIHJldHVybiB7XG4gICAgYTogbGVmdC5hICogcmlnaHQuYSArIGxlZnQuYiAqIHJpZ2h0LmMsXG4gICAgYjogbGVmdC5hICogcmlnaHQuYiArIGxlZnQuYiAqIHJpZ2h0LmQsXG4gICAgYzogbGVmdC5jICogcmlnaHQuYSArIGxlZnQuZCAqIHJpZ2h0LmMsXG4gICAgZDogbGVmdC5jICogcmlnaHQuYiArIGxlZnQuZCAqIHJpZ2h0LmQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtdWxNYXQyVmVjMihtOiBNYXQyLCB2OiBWZWMyKTogVmVjMiB7XG4gIHJldHVybiB7XG4gICAgeDogbS5hICogdi54ICsgbS5iICogdi55LFxuICAgIHk6IG0uYyAqIHYueCArIG0uZCAqIHYueSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGludmVydE1hdDIobTogTWF0Mik6IE1hdDIgfCBudWxsIHtcbiAgY29uc3QgZCA9IGRldChtKTtcbiAgaWYgKE1hdGguYWJzKGQpIDwgU0lOR1VMQVJfRVBTKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgaW52ID0gMSAvIGQ7XG4gIHJldHVybiB7XG4gICAgYTogbS5kICogaW52LFxuICAgIGI6IC1tLmIgKiBpbnYsXG4gICAgYzogLW0uYyAqIGludixcbiAgICBkOiBtLmEgKiBpbnYsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsZXJwTWF0Mihmcm9tOiBNYXQyLCB0bzogTWF0MiwgdDogbnVtYmVyKTogTWF0MiB7XG4gIGNvbnN0IGsgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gIHJldHVybiB7XG4gICAgYTogZnJvbS5hICsgKHRvLmEgLSBmcm9tLmEpICogayxcbiAgICBiOiBmcm9tLmIgKyAodG8uYiAtIGZyb20uYikgKiBrLFxuICAgIGM6IGZyb20uYyArICh0by5jIC0gZnJvbS5jKSAqIGssXG4gICAgZDogZnJvbS5kICsgKHRvLmQgLSBmcm9tLmQpICogayxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYW1wRW50cnkodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKCFOdW1iZXIuaXNGaW5pdGUodikpIHJldHVybiAwO1xuICByZXR1cm4gTWF0aC5tYXgoTUFUUklYX01JTiwgTWF0aC5taW4oTUFUUklYX01BWCwgdikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXBNYXQyKG06IE1hdDIpOiBNYXQyIHtcbiAgcmV0dXJuIHtcbiAgICBhOiBjbGFtcEVudHJ5KG0uYSksXG4gICAgYjogY2xhbXBFbnRyeShtLmIpLFxuICAgIGM6IGNsYW1wRW50cnkobS5jKSxcbiAgICBkOiBjbGFtcEVudHJ5KG0uZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzbmFwRW50cnkodjogbnVtYmVyLCBzdGVwID0gTUFUUklYX1NURVApOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZChjbGFtcEVudHJ5KHYpIC8gc3RlcCkgKiBzdGVwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcm91bmRDbGVhbih2OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCByID0gTWF0aC5yb3VuZCh2ICogMTAwKSAvIDEwMDtcbiAgcmV0dXJuIE9iamVjdC5pcyhyLCAtMCkgPyAwIDogcjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZtdE51bSh2OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCByID0gcm91bmRDbGVhbih2KTtcbiAgaWYgKE1hdGguYWJzKHIgLSBNYXRoLnJvdW5kKHIpKSA8IDAuMDA1KSByZXR1cm4gU3RyaW5nKE1hdGgucm91bmQocikpO1xuICBpZiAoTWF0aC5hYnMociAqIDEwIC0gTWF0aC5yb3VuZChyICogMTApKSA8IDAuMDUpIHJldHVybiByLnRvRml4ZWQoMSk7XG4gIHJldHVybiByLnRvRml4ZWQoMik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRNYXhFcnJvcihtMTogTWF0MiwgbTI6IE1hdDIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgoXG4gICAgTWF0aC5hYnMobTEuYSAtIG0yLmEpLFxuICAgIE1hdGguYWJzKG0xLmIgLSBtMi5iKSxcbiAgICBNYXRoLmFicyhtMS5jIC0gbTIuYyksXG4gICAgTWF0aC5hYnMobTEuZCAtIG0yLmQpLFxuICApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWF0U3luY1BlcmNlbnQoY3VycmVudDogTWF0MiwgdGFyZ2V0OiBNYXQyKTogbnVtYmVyIHtcbiAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoXG4gICAgY3VycmVudC5hIC0gdGFyZ2V0LmEsXG4gICAgY3VycmVudC5iIC0gdGFyZ2V0LmIsXG4gICAgY3VycmVudC5jIC0gdGFyZ2V0LmMsXG4gICAgY3VycmVudC5kIC0gdGFyZ2V0LmQsXG4gICk7XG4gIGlmIChtYXRNYXhFcnJvcihjdXJyZW50LCB0YXJnZXQpIDw9IE1BVENIX0VQUykgcmV0dXJuIDEwMDtcbiAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oOTksIE1hdGgucm91bmQoKDEgLSBkaXN0IC8gMy4yKSAqIDEwMCkpKTtcbiAgcmV0dXJuIHBjdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1hdERpc3RhbmNlKG0xOiBNYXQyLCBtMjogTWF0Mik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLmh5cG90KFxuICAgIG0xLmEgLSBtMi5hLFxuICAgIG0xLmIgLSBtMi5iLFxuICAgIG0xLmMgLSBtMi5jLFxuICAgIG0xLmQgLSBtMi5kLFxuICApO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFByZXNldERlZiB7XG4gIGlkOiBzdHJpbmc7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHNob3J0OiBzdHJpbmc7XG4gIG1hdHJpeDogTWF0Mjtcbn1cblxuZXhwb3J0IGNvbnN0IFBSRVNFVFM6IFByZXNldERlZltdID0gW1xuICB7IGlkOiAnaWRlbnRpdHknLCBsYWJlbDogJ0lkZW50aXR5Jywgc2hvcnQ6ICdJRCcsIG1hdHJpeDogeyBhOiAxLCBiOiAwLCBjOiAwLCBkOiAxIH0gfSxcbiAgeyBpZDogJ3NjYWxlJywgbGFiZWw6ICdTY2FsZSAyXHUwMEQ3Jywgc2hvcnQ6ICcyXHUwMEQ3JywgbWF0cml4OiB7IGE6IDIsIGI6IDAsIGM6IDAsIGQ6IDIgfSB9LFxuICB7IGlkOiAnc2hlYXInLCBsYWJlbDogJ1NoZWFyIFgnLCBzaG9ydDogJ1NIRUFSJywgbWF0cml4OiB7IGE6IDEsIGI6IDEsIGM6IDAsIGQ6IDEgfSB9LFxuICB7IGlkOiAncm90OTAnLCBsYWJlbDogJ1JvdCA5MFx1MDBCMCcsIHNob3J0OiAnOTBcdTAwQjAnLCBtYXRyaXg6IHsgYTogMCwgYjogLTEsIGM6IDEsIGQ6IDAgfSB9LFxuICB7IGlkOiAncmVmbGVjdCcsIGxhYmVsOiAnUmVmbGVjdCBZJywgc2hvcnQ6ICdGTElQJywgbWF0cml4OiB7IGE6IC0xLCBiOiAwLCBjOiAwLCBkOiAxIH0gfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGltQ2hlY2sge1xuICBsZWZ0Um93czogbnVtYmVyO1xuICBsZWZ0Q29sczogbnVtYmVyO1xuICByaWdodFJvd3M6IG51bWJlcjtcbiAgcmlnaHRDb2xzOiBudW1iZXI7XG4gIGNvbXBhdGlibGU6IGJvb2xlYW47XG4gIHJlc3VsdExhYmVsOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjaGVja0RpbWVuc2lvbnMoXG4gIGxlZnRSb3dzOiBudW1iZXIsXG4gIGxlZnRDb2xzOiBudW1iZXIsXG4gIHJpZ2h0Um93czogbnVtYmVyLFxuICByaWdodENvbHM6IG51bWJlcixcbik6IERpbUNoZWNrIHtcbiAgY29uc3QgY29tcGF0aWJsZSA9IGxlZnRDb2xzID09PSByaWdodFJvd3M7XG4gIHJldHVybiB7XG4gICAgbGVmdFJvd3MsXG4gICAgbGVmdENvbHMsXG4gICAgcmlnaHRSb3dzLFxuICAgIHJpZ2h0Q29scyxcbiAgICBjb21wYXRpYmxlLFxuICAgIHJlc3VsdExhYmVsOiBjb21wYXRpYmxlID8gYCR7bGVmdFJvd3N9XHUwMEQ3JHtyaWdodENvbHN9YCA6ICdJTlZBTElEJyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBJREVOVElUWSB9IGZyb20gJy4vbWF0aCc7XG5pbXBvcnQgdHlwZSB7IExldmVsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0hPUklaT05UQUwgU1RSRVRDSCcsXG4gICAgc3VidGl0bGU6ICdTY2FsZSBcdTAwRUUgdG8gWzIsIDBdIHRvIG1hdGNoIHRoZSBnaG9zdCBibHVlcHJpbnQuJyxcbiAgICBraW5kOiAnbWF0Y2gnLFxuICAgIHJpZzogJ2N5YmVyYm90JyxcbiAgICB0YXJnZXQ6IHsgYTogMiwgYjogMCwgYzogMCwgZDogMSB9LFxuICAgIGRpc3RvcnRpb246IHsgLi4uSURFTlRJVFkgfSxcbiAgICBpbml0aWFsVXNlcjogeyAuLi5JREVOVElUWSB9LFxuICAgIGhpbnQ6ICdTZXQgYSA9IDIsIGQgPSAxLiBOb3RpY2UgZGV0ID0gMlx1MDBENzEgXHUyMjEyIDAgPSAyIGRvdWJsZXMgdGhlIHVuaXQgc3F1YXJlIGFyZWEhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnTkVPTiBTSEVBUicsXG4gICAgc3VidGl0bGU6ICdMZWFuIHRoZSByaWcgcmlnaHQgd2l0aCBhIGhvcml6b250YWwgc2hlYXIuJyxcbiAgICBraW5kOiAnbWF0Y2gnLFxuICAgIHJpZzogJ2N5YmVyYm90JyxcbiAgICB0YXJnZXQ6IHsgYTogMSwgYjogMSwgYzogMCwgZDogMSB9LFxuICAgIGRpc3RvcnRpb246IHsgLi4uSURFTlRJVFkgfSxcbiAgICBpbml0aWFsVXNlcjogeyAuLi5JREVOVElUWSB9LFxuICAgIGhpbnQ6ICdJbmNyZWFzZSBiIHRvIDEgd2hpbGUga2VlcGluZyBhID0gMSwgYyA9IDAsIGQgPSAxLiBBcmVhIHN0YXlzIGRldCA9IDEhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnUVVBUlRFUiBST1RBVElPTicsXG4gICAgc3VidGl0bGU6ICdSb3RhdGUgdGhlIFByaXNtLUZveCA5MFx1MDBCMCBjb3VudGVyLWNsb2Nrd2lzZS4nLFxuICAgIGtpbmQ6ICdtYXRjaCcsXG4gICAgcmlnOiAncHJpc21mb3gnLFxuICAgIHRhcmdldDogeyBhOiAwLCBiOiAtMSwgYzogMSwgZDogMCB9LFxuICAgIGRpc3RvcnRpb246IHsgLi4uSURFTlRJVFkgfSxcbiAgICBpbml0aWFsVXNlcjogeyAuLi5JREVOVElUWSB9LFxuICAgIGhpbnQ6ICdTZW5kIFx1MDBFRSBcdTIxOTIgWzAsIDFdIChhPTAsIGM9MSkgYW5kIFx1MDEzNSBcdTIxOTIgWy0xLCAwXSAoYj0tMSwgZD0wKS4gT3IgdXNlIFJvdCA5MFx1MDBCMCEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdNSVJST1IgJiBFWFBBTkQnLFxuICAgIHN1YnRpdGxlOiAnUmVmbGVjdCBhY3Jvc3MgdGhlIFktYXhpcyBhbmQgc3RyZXRjaCB2ZXJ0aWNhbGx5LicsXG4gICAga2luZDogJ21hdGNoJyxcbiAgICByaWc6ICdoZXhkcm9uZScsXG4gICAgdGFyZ2V0OiB7IGE6IC0xLCBiOiAwLCBjOiAwLCBkOiAxLjUgfSxcbiAgICBkaXN0b3J0aW9uOiB7IC4uLklERU5USVRZIH0sXG4gICAgaW5pdGlhbFVzZXI6IHsgLi4uSURFTlRJVFkgfSxcbiAgICBoaW50OiAnU2V0IGEgPSAtMSB0byBtaXJyb3IgaG9yaXpvbnRhbGx5IGFuZCBkID0gMS41LiBOZWdhdGl2ZSBkZXQgZmxpcHMgb3JpZW50YXRpb24hJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnSU5WRVJTRTogVU5ETyBTQ0FMRScsXG4gICAgc3VidGl0bGU6ICdXYXJwZWQgYnkgTSA9IFsyLCAwOyAwLCAwLjVdLiBEaWFsIE1cdTIwN0JcdTAwQjkgdG8gcmVzdG9yZSBJZGVudGl0eS4nLFxuICAgIGtpbmQ6ICdpbnZlcnNlJyxcbiAgICByaWc6ICdjeWJlcmJvdCcsXG4gICAgdGFyZ2V0OiB7IC4uLklERU5USVRZIH0sXG4gICAgZGlzdG9ydGlvbjogeyBhOiAyLCBiOiAwLCBjOiAwLCBkOiAwLjUgfSxcbiAgICBpbml0aWFsVXNlcjogeyAuLi5JREVOVElUWSB9LFxuICAgIGhpbnQ6ICdEaWFnb25hbCBpbnZlcnNlIGZsaXBzIGVhY2ggZmFjdG9yOiBhID0gMS8yID0gMC41LCBkID0gMS8wLjUgPSAyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICB0aXRsZTogJ0lOVkVSU0U6IFVORE8gU0hFQVInLFxuICAgIHN1YnRpdGxlOiAnV2FycGVkIGJ5IE0gPSBbMSwgMS41OyAwLCAxXS4gQXBwbHkgTVx1MjA3Qlx1MDBCOSB0byBzdHJhaWdodGVuIGl0LicsXG4gICAga2luZDogJ2ludmVyc2UnLFxuICAgIHJpZzogJ3ByaXNtZm94JyxcbiAgICB0YXJnZXQ6IHsgLi4uSURFTlRJVFkgfSxcbiAgICBkaXN0b3J0aW9uOiB7IGE6IDEsIGI6IDEuNSwgYzogMCwgZDogMSB9LFxuICAgIGluaXRpYWxVc2VyOiB7IC4uLklERU5USVRZIH0sXG4gICAgaGludDogJ1JldmVyc2UgdGhlIHNoZWFyOiBrZWVwIGEgPSAxLCBkID0gMSwgYyA9IDAgYW5kIHNldCBiID0gLTEuNS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgdGl0bGU6ICdJTlZFUlNFOiBDT01QT1NJVEUgV0FSUCcsXG4gICAgc3VidGl0bGU6ICdXYXJwZWQgYnkgTSA9IFsxLCAxOyAwLCAyXS4gQ29tcHV0ZSBNXHUyMDdCXHUwMEI5ID0gKDEvZGV0KVtkLCAtYjsgLWMsIGFdLicsXG4gICAga2luZDogJ2ludmVyc2UnLFxuICAgIHJpZzogJ3N0YXJ3YWxrZXInLFxuICAgIHRhcmdldDogeyAuLi5JREVOVElUWSB9LFxuICAgIGRpc3RvcnRpb246IHsgYTogMSwgYjogMSwgYzogMCwgZDogMiB9LFxuICAgIGluaXRpYWxVc2VyOiB7IC4uLklERU5USVRZIH0sXG4gICAgaGludDogJ2RldChNKSA9IDIuIFNvIE1cdTIwN0JcdTAwQjkgPSAwLjUgXHUwMEI3IFsyLCAtMTsgMCwgMV0gPSBbMSwgLTAuNTsgMCwgMC41XS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgdGl0bGU6ICdHUklEIFNIT0NLIENBTElCUkFUSU9OJyxcbiAgICBzdWJ0aXRsZTogJ01hdGNoIHRoZSBhbmdsZWQgc2NhbGUgd2hpbGUgZG9kZ2luZyBwZXJpb2RpYyBHcmlkIFNob2Nrcy4nLFxuICAgIGtpbmQ6ICdtYXRjaCcsXG4gICAgcmlnOiAnaGV4ZHJvbmUnLFxuICAgIHRhcmdldDogeyBhOiAxLjUsIGI6IC0wLjUsIGM6IDAuNSwgZDogMS41IH0sXG4gICAgZGlzdG9ydGlvbjogeyAuLi5JREVOVElUWSB9LFxuICAgIGluaXRpYWxVc2VyOiB7IC4uLklERU5USVRZIH0sXG4gICAgaGludDogJ1NldCBhID0gMS41LCBiID0gLTAuNSwgYyA9IDAuNSwgZCA9IDEuNS4gV2F0Y2ggdGhlIHNob2NrIHJpbmcgdGltZXIhJyxcbiAgICBncmlkU2hvY2tzOiB0cnVlLFxuICAgIHNob2NrSW50ZXJ2YWw6IDcuNSxcbiAgfSxcbiAge1xuICAgIGlkOiA5LFxuICAgIHRpdGxlOiAnU0hFQVIgU1RPUk0gUkVTVE9SRScsXG4gICAgc3VidGl0bGU6ICdXYXJwZWQgYnkgTSA9IFswLCAtMTsgMSwgMV0uIENvdW50ZXIgdGhlIFNoZWFyIFN0b3JtIGRyaWZ0IScsXG4gICAga2luZDogJ2ludmVyc2UnLFxuICAgIHJpZzogJ3ByaXNtZm94JyxcbiAgICB0YXJnZXQ6IHsgLi4uSURFTlRJVFkgfSxcbiAgICBkaXN0b3J0aW9uOiB7IGE6IDAsIGI6IC0xLCBjOiAxLCBkOiAxIH0sXG4gICAgaW5pdGlhbFVzZXI6IHsgLi4uSURFTlRJVFkgfSxcbiAgICBoaW50OiAnZGV0KE0pID0gMS4gTVx1MjA3Qlx1MDBCOSA9IFsxLCAxOyAtMSwgMF0uIENvdW50ZXItc3RlZXIgYiBhbmQgYyBhZ2FpbnN0IHRoZSBzdG9ybS4nLFxuICAgIHNoZWFyU3Rvcm06IHRydWUsXG4gICAgc2hlYXJSYXRlOiAwLjA4LFxuICB9LFxuICB7XG4gICAgaWQ6IDEwLFxuICAgIHRpdGxlOiAnTUFTVEVSIFJJRzogU0lOR1VMQVJJVFkgRURHRScsXG4gICAgc3VidGl0bGU6ICdNYXRjaCB0aGUgcmVmbGVjdGVkIHNoZWFyIHVuZGVyIEdyaWQgU2hvY2tzICsgU2hlYXIgU3Rvcm0uJyxcbiAgICBraW5kOiAnbWF0Y2gnLFxuICAgIHJpZzogJ3N0YXJ3YWxrZXInLFxuICAgIHRhcmdldDogeyBhOiAtMSwgYjogMSwgYzogMSwgZDogMSB9LFxuICAgIGRpc3RvcnRpb246IHsgLi4uSURFTlRJVFkgfSxcbiAgICBpbml0aWFsVXNlcjogeyAuLi5JREVOVElUWSB9LFxuICAgIGhpbnQ6ICdUYXJnZXQ6IGEgPSAtMSwgYiA9IDEsIGMgPSAxLCBkID0gMSAoZGV0ID0gLTIpLiBBdm9pZCBjb2xsYXBzaW5nIHRvIGRldCA9IDAhJyxcbiAgICBncmlkU2hvY2tzOiB0cnVlLFxuICAgIHNob2NrSW50ZXJ2YWw6IDguNSxcbiAgICBzaGVhclN0b3JtOiB0cnVlLFxuICAgIHNoZWFyUmF0ZTogMC4wNixcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgbXVsTWF0MlZlYzIgfSBmcm9tICcuL21hdGgnO1xuaW1wb3J0IHR5cGUgeyBNYXQyLCBSaWdUeXBlLCBWZWMyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmlnQ29sb3JzIHtcbiAgcHJpbWFyeTogc3RyaW5nO1xuICBzZWNvbmRhcnk6IHN0cmluZztcbiAgYWNjZW50OiBzdHJpbmc7XG4gIGZpbGw6IHN0cmluZztcbn1cblxuY29uc3QgUklHX1BBTEVUVEVTOiBSZWNvcmQ8UmlnVHlwZSwgUmlnQ29sb3JzPiA9IHtcbiAgY3liZXJib3Q6IHtcbiAgICBwcmltYXJ5OiAnIzAwZjJmZicsXG4gICAgc2Vjb25kYXJ5OiAnI2ZmMmJkNicsXG4gICAgYWNjZW50OiAnI2I2ZmYyZScsXG4gICAgZmlsbDogJ3JnYmEoMCwgMjQyLCAyNTUsIDAuMTQpJyxcbiAgfSxcbiAgcHJpc21mb3g6IHtcbiAgICBwcmltYXJ5OiAnI2ZmNTJlNScsXG4gICAgc2Vjb25kYXJ5OiAnIzAwZjJmZicsXG4gICAgYWNjZW50OiAnI2ZmYmUyZScsXG4gICAgZmlsbDogJ3JnYmEoMjU1LCA4MiwgMjI5LCAwLjE0KScsXG4gIH0sXG4gIGhleGRyb25lOiB7XG4gICAgcHJpbWFyeTogJyNiNmZmMmUnLFxuICAgIHNlY29uZGFyeTogJyMwMGYyZmYnLFxuICAgIGFjY2VudDogJyNmZmJlMmUnLFxuICAgIGZpbGw6ICdyZ2JhKDE4MiwgMjU1LCA0NiwgMC4xMyknLFxuICB9LFxuICBzdGFyd2Fsa2VyOiB7XG4gICAgcHJpbWFyeTogJyNmZmJlMmUnLFxuICAgIHNlY29uZGFyeTogJyNmZjJiZDYnLFxuICAgIGFjY2VudDogJyMwMGYyZmYnLFxuICAgIGZpbGw6ICdyZ2JhKDI1NSwgMTkwLCA0NiwgMC4xNCknLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBSaWdQYXRoIHtcbiAgcG9pbnRzOiBWZWMyW107XG4gIGNsb3NlZD86IGJvb2xlYW47XG4gIHN0cm9rZTogc3RyaW5nO1xuICBmaWxsPzogc3RyaW5nO1xuICBsaW5lV2lkdGg/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmlnRG90IHtcbiAgcG9zOiBWZWMyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSaWdHZW9tZXRyeSB7XG4gIHBhdGhzOiBSaWdQYXRoW107XG4gIGRvdHM6IFJpZ0RvdFtdO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhbmltYXRlZCBsb2NhbC1zcGFjZSBnZW9tZXRyeSAocm91Z2hseSBmaXR0aW5nIGluIFstMC45LCAxLjFdIHggWy0wLjksIDEuMV0pXG4gKiB3aXRoIGNsZWFyIGRpcmVjdGlvbmFsIGFzeW1tZXRyeSBzbyByZWZsZWN0aW9ucywgcm90YXRpb25zLCBhbmQgc2hlYXJzIGFyZSBpbW1lZGlhdGVseSBvYnZpb3VzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRSaWdHZW9tZXRyeShyaWc6IFJpZ1R5cGUsIHRpbWU6IG51bWJlciwgZ2hvc3QgPSBmYWxzZSk6IFJpZ0dlb21ldHJ5IHtcbiAgY29uc3QgcGFsID0gUklHX1BBTEVUVEVTW3JpZ107XG4gIGNvbnN0IHByaW1hcnkgPSBnaG9zdCA/ICdyZ2JhKDE4MiwgMjU1LCA0NiwgMC43OCknIDogcGFsLnByaW1hcnk7XG4gIGNvbnN0IHNlY29uZGFyeSA9IGdob3N0ID8gJ3JnYmEoMTgyLCAyNTUsIDQ2LCAwLjQ1KScgOiBwYWwuc2Vjb25kYXJ5O1xuICBjb25zdCBhY2NlbnQgPSBnaG9zdCA/ICdyZ2JhKDE4MiwgMjU1LCA0NiwgMC44NSknIDogcGFsLmFjY2VudDtcbiAgY29uc3QgZmlsbCA9IGdob3N0ID8gJ3JnYmEoMTgyLCAyNTUsIDQ2LCAwLjA2KScgOiBwYWwuZmlsbDtcblxuICBjb25zdCBib2IgPSBnaG9zdCA/IDAgOiBNYXRoLnNpbih0aW1lICogMy4wKSAqIDAuMDQ1O1xuICBjb25zdCB3YXZlID0gZ2hvc3QgPyAwIDogTWF0aC5zaW4odGltZSAqIDQuNSkgKiAwLjExO1xuICBjb25zdCBwdWxzZSA9IGdob3N0ID8gMCA6IE1hdGguY29zKHRpbWUgKiA1LjApICogMC4wMztcblxuICBpZiAocmlnID09PSAnY3liZXJib3QnKSB7XG4gICAgY29uc3QgcGF0aHM6IFJpZ1BhdGhbXSA9IFtcbiAgICAgIC8vIFRvcnNvIGhleGFnb25cbiAgICAgIHtcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAtMC4zNCwgeTogLTAuMjUgKyBib2IgfSxcbiAgICAgICAgICB7IHg6IDAuMzQsIHk6IC0wLjI1ICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAwLjQ0LCB5OiAwLjEgKyBib2IgfSxcbiAgICAgICAgICB7IHg6IDAuMywgeTogMC4zOCArIGJvYiB9LFxuICAgICAgICAgIHsgeDogLTAuMywgeTogMC4zOCArIGJvYiB9LFxuICAgICAgICAgIHsgeDogLTAuNDQsIHk6IDAuMSArIGJvYiB9LFxuICAgICAgICBdLFxuICAgICAgICBjbG9zZWQ6IHRydWUsXG4gICAgICAgIHN0cm9rZTogcHJpbWFyeSxcbiAgICAgICAgZmlsbCxcbiAgICAgICAgbGluZVdpZHRoOiAyLjUsXG4gICAgICB9LFxuICAgICAgLy8gSGVhZFxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0wLjI4LCB5OiAwLjQ0ICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAwLjMyLCB5OiAwLjQ0ICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAwLjM2LCB5OiAwLjgyICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAtMC4yNCwgeTogMC44MiArIGJvYiB9LFxuICAgICAgICBdLFxuICAgICAgICBjbG9zZWQ6IHRydWUsXG4gICAgICAgIHN0cm9rZTogcHJpbWFyeSxcbiAgICAgICAgZmlsbCxcbiAgICAgICAgbGluZVdpZHRoOiAyLjMsXG4gICAgICB9LFxuICAgICAgLy8gQXN5bW1ldHJpYyB2aXNvciBmYWNpbmcgcmlnaHRcbiAgICAgIHtcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAtMC4wNCwgeTogMC41NyArIGJvYiB9LFxuICAgICAgICAgIHsgeDogMC4zMSwgeTogMC41NyArIGJvYiB9LFxuICAgICAgICAgIHsgeDogMC4zMywgeTogMC43MiArIGJvYiB9LFxuICAgICAgICAgIHsgeDogLTAuMDIsIHk6IDAuNzIgKyBib2IgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY2xvc2VkOiB0cnVlLFxuICAgICAgICBzdHJva2U6IGFjY2VudCxcbiAgICAgICAgZmlsbDogZ2hvc3QgPyAncmdiYSgxODIsMjU1LDQ2LDAuMSknIDogJ3JnYmEoMTgyLDI1NSw0NiwwLjI4KScsXG4gICAgICAgIGxpbmVXaWR0aDogMS44LFxuICAgICAgfSxcbiAgICAgIC8vIEFudGVubmEgb24gbGVmdC10b3Agb2YgaGVhZFxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0wLjE0LCB5OiAwLjgyICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAtMC4yMiwgeTogMS4wNSArIGJvYiArIHB1bHNlIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN0cm9rZTogc2Vjb25kYXJ5LFxuICAgICAgICBsaW5lV2lkdGg6IDIuMixcbiAgICAgIH0sXG4gICAgICAvLyBSaWdodCB3YXZpbmcgYXJtIChhc3ltbWV0cmljIHJhaXNlZClcbiAgICAgIHtcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAwLjQ0LCB5OiAwLjE2ICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAwLjcyLCB5OiAwLjM0ICsgYm9iICsgd2F2ZSAqIDAuNSB9LFxuICAgICAgICAgIHsgeDogMC44OCwgeTogMC42MiArIGJvYiArIHdhdmUgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Ryb2tlOiBzZWNvbmRhcnksXG4gICAgICAgIGxpbmVXaWR0aDogMi42LFxuICAgICAgfSxcbiAgICAgIC8vIExlZnQgc3RhYmlsaXplciBhcm0gKGFuZ2xlZCBkb3duKVxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0wLjQ0LCB5OiAwLjEyICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAtMC42OCwgeTogLTAuMDYgKyBib2IgLSB3YXZlICogMC4zIH0sXG4gICAgICAgICAgeyB4OiAtMC42LCB5OiAtMC4zNCArIGJvYiB9LFxuICAgICAgICBdLFxuICAgICAgICBzdHJva2U6IHByaW1hcnksXG4gICAgICAgIGxpbmVXaWR0aDogMi40LFxuICAgICAgfSxcbiAgICAgIC8vIExlZ3NcbiAgICAgIHtcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAtMC4yLCB5OiAtMC4yNSArIGJvYiB9LFxuICAgICAgICAgIHsgeDogLTAuMjYsIHk6IC0wLjY4IH0sXG4gICAgICAgICAgeyB4OiAtMC4wOCwgeTogLTAuNjggfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Ryb2tlOiBwcmltYXJ5LFxuICAgICAgICBsaW5lV2lkdGg6IDIuNSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMC4yLCB5OiAtMC4yNSArIGJvYiB9LFxuICAgICAgICAgIHsgeDogMC4yOCwgeTogLTAuNjggfSxcbiAgICAgICAgICB7IHg6IDAuNDgsIHk6IC0wLjY4IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN0cm9rZTogcHJpbWFyeSxcbiAgICAgICAgbGluZVdpZHRoOiAyLjUsXG4gICAgICB9LFxuICAgICAgLy8gQ2hlc3QgY29yZSBkaWFtb25kXG4gICAgICB7XG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMCwgeTogMC4yMiArIGJvYiArIHB1bHNlIH0sXG4gICAgICAgICAgeyB4OiAwLjE1LCB5OiAwLjA2ICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAwLCB5OiAtMC4xICsgYm9iIC0gcHVsc2UgfSxcbiAgICAgICAgICB7IHg6IC0wLjE1LCB5OiAwLjA2ICsgYm9iIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNsb3NlZDogdHJ1ZSxcbiAgICAgICAgc3Ryb2tlOiBzZWNvbmRhcnksXG4gICAgICAgIGxpbmVXaWR0aDogMS44LFxuICAgICAgfSxcbiAgICBdO1xuICAgIGNvbnN0IGRvdHM6IFJpZ0RvdFtdID0gW1xuICAgICAgeyBwb3M6IHsgeDogLTAuMjIsIHk6IDEuMDUgKyBib2IgKyBwdWxzZSB9LCByYWRpdXM6IDQuNSwgY29sb3I6IGFjY2VudCB9LFxuICAgICAgeyBwb3M6IHsgeDogMC44OCwgeTogMC42MiArIGJvYiArIHdhdmUgfSwgcmFkaXVzOiA0LCBjb2xvcjogc2Vjb25kYXJ5IH0sXG4gICAgICB7IHBvczogeyB4OiAwLjE2LCB5OiAwLjY0ICsgYm9iIH0sIHJhZGl1czogMywgY29sb3I6IGFjY2VudCB9LFxuICAgIF07XG4gICAgcmV0dXJuIHsgcGF0aHMsIGRvdHMgfTtcbiAgfVxuXG4gIGlmIChyaWcgPT09ICdwcmlzbWZveCcpIHtcbiAgICBjb25zdCB0YWlsV2FnID0gZ2hvc3QgPyAwIDogTWF0aC5zaW4odGltZSAqIDUuMikgKiAwLjEyO1xuICAgIGNvbnN0IGVhclR3aXRjaCA9IGdob3N0ID8gMCA6IE1hdGguc2luKHRpbWUgKiA2LjUpICogMC4wNDtcbiAgICBjb25zdCBwYXRoczogUmlnUGF0aFtdID0gW1xuICAgICAgLy8gU2xlZWsgYm9keVxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0wLjQ4LCB5OiAtMC4yMiArIGJvYiB9LFxuICAgICAgICAgIHsgeDogMC4zMiwgeTogLTAuMjIgKyBib2IgfSxcbiAgICAgICAgICB7IHg6IDAuNDUsIHk6IDAuMjIgKyBib2IgfSxcbiAgICAgICAgICB7IHg6IC0wLjMyLCB5OiAwLjI4ICsgYm9iIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNsb3NlZDogdHJ1ZSxcbiAgICAgICAgc3Ryb2tlOiBwcmltYXJ5LFxuICAgICAgICBmaWxsLFxuICAgICAgICBsaW5lV2lkdGg6IDIuNSxcbiAgICAgIH0sXG4gICAgICAvLyBBbmd1bGFyIGZveCBoZWFkIHBvaW50aW5nIHJpZ2h0XG4gICAgICB7XG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMC4xOCwgeTogMC4yNSArIGJvYiB9LFxuICAgICAgICAgIHsgeDogMC41NiwgeTogMC4yNSArIGJvYiB9LFxuICAgICAgICAgIHsgeDogMC45MiwgeTogMC40MiArIGJvYiB9LCAvLyBzbm91dCB0aXBcbiAgICAgICAgICB7IHg6IDAuNTIsIHk6IDAuNjYgKyBib2IgfSxcbiAgICAgICAgICB7IHg6IDAuMTYsIHk6IDAuNTYgKyBib2IgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY2xvc2VkOiB0cnVlLFxuICAgICAgICBzdHJva2U6IHByaW1hcnksXG4gICAgICAgIGZpbGwsXG4gICAgICAgIGxpbmVXaWR0aDogMi41LFxuICAgICAgfSxcbiAgICAgIC8vIExlZnQgZWFyXG4gICAgICB7XG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMC4yLCB5OiAwLjU3ICsgYm9iIH0sXG4gICAgICAgICAgeyB4OiAwLjE0LCB5OiAwLjk2ICsgYm9iICsgZWFyVHdpdGNoIH0sXG4gICAgICAgICAgeyB4OiAwLjM2LCB5OiAwLjY0ICsgYm9iIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNsb3NlZDogdHJ1ZSxcbiAgICAgICAgc3Ryb2tlOiBzZWNvbmRhcnksXG4gICAgICAgIGZpbGwsXG4gICAgICAgIGxpbmVXaWR0aDogMi4yLFxuICAgICAgfSxcbiAgICAgIC8vIFJpZ2h0IGVhclxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDAuMzgsIHk6IDAuNjMgKyBib2IgfSxcbiAgICAgICAgICB7IHg6IDAuNTQsIHk6IDAuOTQgKyBib2IgLSBlYXJUd2l0Y2ggfSxcbiAgICAgICAgICB7IHg6IDAuNTYsIHk6IDAuNjIgKyBib2IgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY2xvc2VkOiB0cnVlLFxuICAgICAgICBzdHJva2U6IHNlY29uZGFyeSxcbiAgICAgICAgZmlsbCxcbiAgICAgICAgbGluZVdpZHRoOiAyLjIsXG4gICAgICB9LFxuICAgICAgLy8gQmlnIG9yaWdhbWkgdGFpbCBzd2VwdCB1cC1sZWZ0XG4gICAgICB7XG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogLTAuNDQsIHk6IDAuMDUgKyBib2IgfSxcbiAgICAgICAgICB7IHg6IC0wLjg2LCB5OiAwLjM2ICsgYm9iICsgdGFpbFdhZyB9LFxuICAgICAgICAgIHsgeDogLTAuOTIsIHk6IDAuNzYgKyBib2IgKyB0YWlsV2FnICogMS40IH0sXG4gICAgICAgICAgeyB4OiAtMC41OCwgeTogMC41NCArIGJvYiArIHRhaWxXYWcgKiAwLjcgfSxcbiAgICAgICAgICB7IHg6IC0wLjM0LCB5OiAwLjI0ICsgYm9iIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNsb3NlZDogdHJ1ZSxcbiAgICAgICAgc3Ryb2tlOiBhY2NlbnQsXG4gICAgICAgIGZpbGw6IGdob3N0ID8gJ3JnYmEoMTgyLDI1NSw0NiwwLjA2KScgOiAncmdiYSgyNTUsMTkwLDQ2LDAuMTYpJyxcbiAgICAgICAgbGluZVdpZHRoOiAyLjMsXG4gICAgICB9LFxuICAgICAgLy8gRnJvbnQgJiBiYWNrIGxlZ3NcbiAgICAgIHtcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAwLjIyLCB5OiAtMC4yMiArIGJvYiB9LFxuICAgICAgICAgIHsgeDogMC4zNCwgeTogLTAuNjYgfSxcbiAgICAgICAgICB7IHg6IDAuNDgsIHk6IC0wLjY2IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN0cm9rZTogcHJpbWFyeSxcbiAgICAgICAgbGluZVdpZHRoOiAyLjQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0wLjM0LCB5OiAtMC4yMiArIGJvYiB9LFxuICAgICAgICAgIHsgeDogLTAuNDIsIHk6IC0wLjY2IH0sXG4gICAgICAgICAgeyB4OiAtMC4yNCwgeTogLTAuNjYgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Ryb2tlOiBwcmltYXJ5LFxuICAgICAgICBsaW5lV2lkdGg6IDIuNCxcbiAgICAgIH0sXG4gICAgXTtcbiAgICBjb25zdCBkb3RzOiBSaWdEb3RbXSA9IFtcbiAgICAgIHsgcG9zOiB7IHg6IDAuNTgsIHk6IDAuNDggKyBib2IgfSwgcmFkaXVzOiAzLjgsIGNvbG9yOiBhY2NlbnQgfSxcbiAgICAgIHsgcG9zOiB7IHg6IDAuOTIsIHk6IDAuNDIgKyBib2IgfSwgcmFkaXVzOiAzLjUsIGNvbG9yOiBzZWNvbmRhcnkgfSxcbiAgICBdO1xuICAgIHJldHVybiB7IHBhdGhzLCBkb3RzIH07XG4gIH1cblxuICBpZiAocmlnID09PSAnaGV4ZHJvbmUnKSB7XG4gICAgY29uc3QgaG92ZXIgPSBnaG9zdCA/IDAgOiBNYXRoLnNpbih0aW1lICogNC4wKSAqIDAuMDY7XG4gICAgY29uc3QgZmluID0gZ2hvc3QgPyAwIDogTWF0aC5zaW4odGltZSAqIDcuMCkgKiAwLjA1O1xuICAgIGNvbnN0IHBhdGhzOiBSaWdQYXRoW10gPSBbXG4gICAgICAvLyBPdXRlciBoZXhhZ29uYWwgY2hhc3Npc1xuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDAuNTYsIHk6IDAgKyBob3ZlciB9LFxuICAgICAgICAgIHsgeDogMC4yOCwgeTogMC40OCArIGhvdmVyIH0sXG4gICAgICAgICAgeyB4OiAtMC4yOCwgeTogMC40OCArIGhvdmVyIH0sXG4gICAgICAgICAgeyB4OiAtMC41NiwgeTogMCArIGhvdmVyIH0sXG4gICAgICAgICAgeyB4OiAtMC4yOCwgeTogLTAuNDggKyBob3ZlciB9LFxuICAgICAgICAgIHsgeDogMC4yOCwgeTogLTAuNDggKyBob3ZlciB9LFxuICAgICAgICBdLFxuICAgICAgICBjbG9zZWQ6IHRydWUsXG4gICAgICAgIHN0cm9rZTogcHJpbWFyeSxcbiAgICAgICAgZmlsbCxcbiAgICAgICAgbGluZVdpZHRoOiAyLjYsXG4gICAgICB9LFxuICAgICAgLy8gQXN5bW1ldHJpYyBmb3J3YXJkIHNjYW5uZXIgYmVhayBwb2ludGluZyByaWdodFxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDAuNDIsIHk6IDAuMjQgKyBob3ZlciB9LFxuICAgICAgICAgIHsgeDogMC45MiwgeTogMC4wOCArIGhvdmVyIH0sXG4gICAgICAgICAgeyB4OiAwLjQyLCB5OiAtMC4yNCArIGhvdmVyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNsb3NlZDogdHJ1ZSxcbiAgICAgICAgc3Ryb2tlOiBzZWNvbmRhcnksXG4gICAgICAgIGZpbGw6IGdob3N0ID8gJ3JnYmEoMTgyLDI1NSw0NiwwLjA4KScgOiAncmdiYSgwLDI0MiwyNTUsMC4xNiknLFxuICAgICAgICBsaW5lV2lkdGg6IDIuMixcbiAgICAgIH0sXG4gICAgICAvLyBUb3AgZG9yc2FsIGZpblxuICAgICAge1xuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0wLjE4LCB5OiAwLjQ4ICsgaG92ZXIgfSxcbiAgICAgICAgICB7IHg6IDAuMDgsIHk6IDAuOSArIGhvdmVyICsgZmluIH0sXG4gICAgICAgICAgeyB4OiAwLjI0LCB5OiAwLjQ4ICsgaG92ZXIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY2xvc2VkOiB0cnVlLFxuICAgICAgICBzdHJva2U6IGFjY2VudCxcbiAgICAgICAgZmlsbCxcbiAgICAgICAgbGluZVdpZHRoOiAyLjIsXG4gICAgICB9LFxuICAgICAgLy8gUmVhciB0aHJ1c3RlciB0cmFpbHNcbiAgICAgIHtcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAtMC41NiwgeTogMC4xNiArIGhvdmVyIH0sXG4gICAgICAgICAgeyB4OiAtMC45MiAtIHB1bHNlICogMiwgeTogMC4wOCArIGhvdmVyIH0sXG4gICAgICAgICAgeyB4OiAtMC41NiwgeTogLTAuMTYgKyBob3ZlciB9LFxuICAgICAgICBdLFxuICAgICAgICBzdHJva2U6IGFjY2VudCxcbiAgICAgICAgbGluZVdpZHRoOiAyLjIsXG4gICAgICB9LFxuICAgICAgLy8gSW5uZXIgb3B0aWNhbCBkaWFtb25kXG4gICAgICB7XG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMC4xOCwgeTogMCArIGhvdmVyIH0sXG4gICAgICAgICAgeyB4OiAwLCB5OiAwLjE4ICsgaG92ZXIgfSxcbiAgICAgICAgICB7IHg6IC0wLjE4LCB5OiAwICsgaG92ZXIgfSxcbiAgICAgICAgICB7IHg6IDAsIHk6IC0wLjE4ICsgaG92ZXIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY2xvc2VkOiB0cnVlLFxuICAgICAgICBzdHJva2U6IHNlY29uZGFyeSxcbiAgICAgICAgbGluZVdpZHRoOiAyLjAsXG4gICAgICB9LFxuICAgIF07XG4gICAgY29uc3QgZG90czogUmlnRG90W10gPSBbXG4gICAgICB7IHBvczogeyB4OiAwLCB5OiAwICsgaG92ZXIgfSwgcmFkaXVzOiA0LjUsIGNvbG9yOiBhY2NlbnQgfSxcbiAgICAgIHsgcG9zOiB7IHg6IDAuOTIsIHk6IDAuMDggKyBob3ZlciB9LCByYWRpdXM6IDMuNSwgY29sb3I6IHNlY29uZGFyeSB9LFxuICAgIF07XG4gICAgcmV0dXJuIHsgcGF0aHMsIGRvdHMgfTtcbiAgfVxuXG4gIC8vIHN0YXJ3YWxrZXJcbiAgY29uc3QgY2FwZVN3YXkgPSBnaG9zdCA/IDAgOiBNYXRoLnNpbih0aW1lICogMy44KSAqIDAuMTtcbiAgY29uc3QgcGF0aHM6IFJpZ1BhdGhbXSA9IFtcbiAgICAvLyBGbG93aW5nIGdlb21ldHJpYyBjYXBlIHRvIHRoZSBsZWZ0XG4gICAge1xuICAgICAgcG9pbnRzOiBbXG4gICAgICAgIHsgeDogLTAuMTIsIHk6IDAuNDIgKyBib2IgfSxcbiAgICAgICAgeyB4OiAtMC44NCwgeTogMC4xOCArIGJvYiArIGNhcGVTd2F5IH0sXG4gICAgICAgIHsgeDogLTAuNzIsIHk6IC0wLjUyICsgYm9iICsgY2FwZVN3YXkgKiAwLjYgfSxcbiAgICAgICAgeyB4OiAtMC4xNiwgeTogLTAuMjIgKyBib2IgfSxcbiAgICAgIF0sXG4gICAgICBjbG9zZWQ6IHRydWUsXG4gICAgICBzdHJva2U6IHNlY29uZGFyeSxcbiAgICAgIGZpbGw6IGdob3N0ID8gJ3JnYmEoMTgyLDI1NSw0NiwwLjA2KScgOiAncmdiYSgyNTUsNDMsMjE0LDAuMTYpJyxcbiAgICAgIGxpbmVXaWR0aDogMi4yLFxuICAgIH0sXG4gICAgLy8gU3Rhci1zaGFwZWQgdG9yc29cbiAgICB7XG4gICAgICBwb2ludHM6IFtcbiAgICAgICAgeyB4OiAwLjA0LCB5OiAwLjQ4ICsgYm9iIH0sXG4gICAgICAgIHsgeDogMC4zOCwgeTogMC4xOCArIGJvYiB9LFxuICAgICAgICB7IHg6IDAuMjQsIHk6IC0wLjI4ICsgYm9iIH0sXG4gICAgICAgIHsgeDogLTAuMTgsIHk6IC0wLjI4ICsgYm9iIH0sXG4gICAgICAgIHsgeDogLTAuMzIsIHk6IDAuMTggKyBib2IgfSxcbiAgICAgIF0sXG4gICAgICBjbG9zZWQ6IHRydWUsXG4gICAgICBzdHJva2U6IHByaW1hcnksXG4gICAgICBmaWxsLFxuICAgICAgbGluZVdpZHRoOiAyLjUsXG4gICAgfSxcbiAgICAvLyBDcm93bmVkIGhlYWRcbiAgICB7XG4gICAgICBwb2ludHM6IFtcbiAgICAgICAgeyB4OiAtMC4xNiwgeTogMC41NiArIGJvYiB9LFxuICAgICAgICB7IHg6IDAuMjQsIHk6IDAuNTYgKyBib2IgfSxcbiAgICAgICAgeyB4OiAwLjM0LCB5OiAwLjg0ICsgYm9iIH0sXG4gICAgICAgIHsgeDogMC4wNiwgeTogMC45OCArIGJvYiArIHB1bHNlIH0sXG4gICAgICAgIHsgeDogLTAuMiwgeTogMC44ICsgYm9iIH0sXG4gICAgICBdLFxuICAgICAgY2xvc2VkOiB0cnVlLFxuICAgICAgc3Ryb2tlOiBwcmltYXJ5LFxuICAgICAgZmlsbCxcbiAgICAgIGxpbmVXaWR0aDogMi4zLFxuICAgIH0sXG4gICAgLy8gRm9yd2FyZCBlbmVyZ3kgc3BlYXIvYXJtIHBvaW50aW5nIHVwcGVyLXJpZ2h0XG4gICAge1xuICAgICAgcG9pbnRzOiBbXG4gICAgICAgIHsgeDogMC4zNiwgeTogMC4xOCArIGJvYiB9LFxuICAgICAgICB7IHg6IDAuNzgsIHk6IDAuNTQgKyBib2IgKyB3YXZlICogMC41IH0sXG4gICAgICAgIHsgeDogMC45NiwgeTogMC44NiArIGJvYiArIHdhdmUgfSxcbiAgICAgIF0sXG4gICAgICBzdHJva2U6IGFjY2VudCxcbiAgICAgIGxpbmVXaWR0aDogMi42LFxuICAgIH0sXG4gICAgLy8gU3RyaWRpbmcgbGVnc1xuICAgIHtcbiAgICAgIHBvaW50czogW1xuICAgICAgICB7IHg6IC0wLjEyLCB5OiAtMC4yOCArIGJvYiB9LFxuICAgICAgICB7IHg6IC0wLjM0LCB5OiAtMC43NCB9LFxuICAgICAgXSxcbiAgICAgIHN0cm9rZTogcHJpbWFyeSxcbiAgICAgIGxpbmVXaWR0aDogMi41LFxuICAgIH0sXG4gICAge1xuICAgICAgcG9pbnRzOiBbXG4gICAgICAgIHsgeDogMC4xOCwgeTogLTAuMjggKyBib2IgfSxcbiAgICAgICAgeyB4OiAwLjQ2LCB5OiAtMC43NCB9LFxuICAgICAgXSxcbiAgICAgIHN0cm9rZTogcHJpbWFyeSxcbiAgICAgIGxpbmVXaWR0aDogMi41LFxuICAgIH0sXG4gIF07XG4gIGNvbnN0IGRvdHM6IFJpZ0RvdFtdID0gW1xuICAgIHsgcG9zOiB7IHg6IDAuMDYsIHk6IDAuMTQgKyBib2IgfSwgcmFkaXVzOiA0LjUsIGNvbG9yOiBhY2NlbnQgfSxcbiAgICB7IHBvczogeyB4OiAwLjk2LCB5OiAwLjg2ICsgYm9iICsgd2F2ZSB9LCByYWRpdXM6IDQuMiwgY29sb3I6IGFjY2VudCB9LFxuICBdO1xuICByZXR1cm4geyBwYXRocywgZG90cyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZHJhd1RyYW5zZm9ybWVkUmlnKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgcmlnOiBSaWdUeXBlLFxuICBtYXQ6IE1hdDIsXG4gIHdvcmxkVG9TY3JlZW46ICh2OiBWZWMyKSA9PiBWZWMyLFxuICB0aW1lOiBudW1iZXIsXG4gIGdob3N0ID0gZmFsc2UsXG4pOiB2b2lkIHtcbiAgY29uc3QgZ2VvbSA9IGJ1aWxkUmlnR2VvbWV0cnkocmlnLCB0aW1lLCBnaG9zdCk7XG5cbiAgY3R4LnNhdmUoKTtcbiAgaWYgKGdob3N0KSB7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRpbWUgKiAxODtcbiAgfVxuXG4gIGZvciAoY29uc3QgcGF0aCBvZiBnZW9tLnBhdGhzKSB7XG4gICAgaWYgKHBhdGgucG9pbnRzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdGgucG9pbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0cCA9IG11bE1hdDJWZWMyKG1hdCwgcGF0aC5wb2ludHNbaV0pO1xuICAgICAgY29uc3Qgc3AgPSB3b3JsZFRvU2NyZWVuKHRwKTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHNwLngsIHNwLnkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHNwLngsIHNwLnkpO1xuICAgIH1cbiAgICBpZiAocGF0aC5jbG9zZWQpIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgIGlmIChwYXRoLmZpbGwpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYXRoLmZpbGw7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhdGguc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSBwYXRoLmxpbmVXaWR0aCA/PyAyLjI7XG4gICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gcGF0aC5zdHJva2U7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSBnaG9zdCA/IDYgOiAxMjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBjdHguc2V0TGluZURhc2goW10pO1xuICBmb3IgKGNvbnN0IGRvdCBvZiBnZW9tLmRvdHMpIHtcbiAgICBjb25zdCB0cCA9IG11bE1hdDJWZWMyKG1hdCwgZG90LnBvcyk7XG4gICAgY29uc3Qgc3AgPSB3b3JsZFRvU2NyZWVuKHRwKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzcC54LCBzcC55LCBkb3QucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRvdC5jb2xvcjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBkb3QuY29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSBnaG9zdCA/IDQgOiAxMjtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cbiIsICJpbXBvcnQgeyBkZXQsIGZtdE51bSwgaXNTaW5ndWxhciwgbXVsTWF0MlZlYzIgfSBmcm9tICcuL21hdGgnO1xuaW1wb3J0IHsgZHJhd1RyYW5zZm9ybWVkUmlnIH0gZnJvbSAnLi9yaWdzJztcbmltcG9ydCB0eXBlIHsgTWF0MiwgUmlnVHlwZSwgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlclN0YXRlIHtcbiAgZWZmZWN0aXZlTWF0cml4OiBNYXQyO1xuICB0YXJnZXRNYXRyaXg6IE1hdDI7XG4gIHNob3dUYXJnZXQ6IGJvb2xlYW47XG4gIHJpZzogUmlnVHlwZTtcbiAgdGltZTogbnVtYmVyO1xuICByaXBwbGVBZ2U6IG51bWJlcjsgLy8gPCAxLjIgbWVhbnMgYWN0aXZlIHN1Y2Nlc3MgcmlwcGxlXG4gIHNob2NrRmxhc2g6IG51bWJlcjsgLy8gMC4uMVxuICBzaG9ja0NvdW50ZG93bjogbnVtYmVyOyAvLyA+IDAgaWYgZ3JpZFNob2NrcyBhY3RpdmVcbiAgc2hvY2tJbnRlcnZhbDogbnVtYmVyO1xuICBzaGVhclN0b3JtOiBib29sZWFuO1xuICBob3ZlcmVkSGFuZGxlOiAnaScgfCAnaicgfCBudWxsO1xuICBkcmFnZ2luZ0hhbmRsZTogJ2knIHwgJ2onIHwgbnVsbDtcbiAgaXNUaXRsZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gODAwO1xuICBwcml2YXRlIGhlaWdodCA9IDYwMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHVuaXRQeCA9IDkwO1xuICBwcml2YXRlIG9yaWdpblggPSA0MDA7XG4gIHByaXZhdGUgb3JpZ2luWSA9IDMwMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcmVzaXplKGNzc1dpZHRoOiBudW1iZXIsIGNzc0hlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEwMCwgY3NzV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMTAwLCBjc3NIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLm9yaWdpblggPSB0aGlzLndpZHRoICogMC41O1xuICAgIHRoaXMub3JpZ2luWSA9IHRoaXMuaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB0aGlzLnVuaXRQeCA9IE1hdGgubWF4KDM2LCBNYXRoLm1pbigxMTUsIG1pbkRpbSAqIDAuMTY1KSk7XG4gIH1cblxuICB3b3JsZFRvU2NyZWVuID0gKHY6IFZlYzIpOiBWZWMyID0+ICh7XG4gICAgeDogdGhpcy5vcmlnaW5YICsgdi54ICogdGhpcy51bml0UHgsXG4gICAgeTogdGhpcy5vcmlnaW5ZIC0gdi55ICogdGhpcy51bml0UHgsXG4gIH0pO1xuXG4gIHNjcmVlblRvV29ybGQgPSAoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBWZWMyID0+ICh7XG4gICAgeDogKHggLSB0aGlzLm9yaWdpblgpIC8gdGhpcy51bml0UHgsXG4gICAgeTogKHRoaXMub3JpZ2luWSAtIHkpIC8gdGhpcy51bml0UHgsXG4gIH0pO1xuXG4gIGhpdFRlc3RIYW5kbGUoc2NyZWVuWDogbnVtYmVyLCBzY3JlZW5ZOiBudW1iZXIsIG1hdDogTWF0Mik6ICdpJyB8ICdqJyB8IG51bGwge1xuICAgIGNvbnN0IGlUaXAgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiBtYXQuYSwgeTogbWF0LmMgfSk7XG4gICAgY29uc3QgalRpcCA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IG1hdC5iLCB5OiBtYXQuZCB9KTtcbiAgICBjb25zdCBoaXRSID0gMjY7XG4gICAgY29uc3QgZGkgPSBNYXRoLmh5cG90KHNjcmVlblggLSBpVGlwLngsIHNjcmVlblkgLSBpVGlwLnkpO1xuICAgIGNvbnN0IGRqID0gTWF0aC5oeXBvdChzY3JlZW5YIC0galRpcC54LCBzY3JlZW5ZIC0galRpcC55KTtcbiAgICBpZiAoZGkgPD0gaGl0UiAmJiBkaSA8PSBkaikgcmV0dXJuICdpJztcbiAgICBpZiAoZGogPD0gaGl0UikgcmV0dXJuICdqJztcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3UmVmZXJlbmNlR3JpZChjdHgpO1xuICAgIHRoaXMuZHJhd1dhcnBlZEdyaWQoY3R4LCBzdGF0ZS5lZmZlY3RpdmVNYXRyaXgsIHN0YXRlLnRpbWUsIHN0YXRlLnJpcHBsZUFnZSk7XG4gICAgdGhpcy5kcmF3VW5pdFNxdWFyZShjdHgsIHN0YXRlLmVmZmVjdGl2ZU1hdHJpeCwgc3RhdGUudGltZSk7XG5cbiAgICBpZiAoc3RhdGUuc2hvd1RhcmdldCkge1xuICAgICAgdGhpcy5kcmF3VGFyZ2V0R2hvc3RCYXNpcyhjdHgsIHN0YXRlLnRhcmdldE1hdHJpeCk7XG4gICAgICBkcmF3VHJhbnNmb3JtZWRSaWcoY3R4LCBzdGF0ZS5yaWcsIHN0YXRlLnRhcmdldE1hdHJpeCwgdGhpcy53b3JsZFRvU2NyZWVuLCBzdGF0ZS50aW1lLCB0cnVlKTtcbiAgICB9XG5cbiAgICBkcmF3VHJhbnNmb3JtZWRSaWcoY3R4LCBzdGF0ZS5yaWcsIHN0YXRlLmVmZmVjdGl2ZU1hdHJpeCwgdGhpcy53b3JsZFRvU2NyZWVuLCBzdGF0ZS50aW1lLCBmYWxzZSk7XG4gICAgdGhpcy5kcmF3QmFzaXNWZWN0b3JzKGN0eCwgc3RhdGUuZWZmZWN0aXZlTWF0cml4LCBzdGF0ZS5ob3ZlcmVkSGFuZGxlLCBzdGF0ZS5kcmFnZ2luZ0hhbmRsZSwgc3RhdGUuaXNUaXRsZSk7XG5cbiAgICBpZiAoc3RhdGUuc2hlYXJTdG9ybSkge1xuICAgICAgdGhpcy5kcmF3U2hlYXJTdG9ybVBhcnRpY2xlcyhjdHgsIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zaG9ja0NvdW50ZG93biA+IDAgJiYgc3RhdGUuc2hvY2tJbnRlcnZhbCA+IDApIHtcbiAgICAgIHRoaXMuZHJhd1Nob2NrVGVsZWdyYXBoKGN0eCwgc3RhdGUuc2hvY2tDb3VudGRvd24sIHN0YXRlLnNob2NrSW50ZXJ2YWwsIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5yaXBwbGVBZ2UgPCAxLjIpIHtcbiAgICAgIHRoaXMuZHJhd1N1Y2Nlc3NSaXBwbGUoY3R4LCBzdGF0ZS5yaXBwbGVBZ2UpO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zaG9ja0ZsYXNoID4gMC4wMSkge1xuICAgICAgdGhpcy5kcmF3U2hvY2tGbGFzaChjdHgsIHN0YXRlLnNob2NrRmxhc2gpO1xuICAgIH1cblxuICAgIGlmIChpc1Npbmd1bGFyKHN0YXRlLmVmZmVjdGl2ZU1hdHJpeCkgJiYgIXN0YXRlLmlzVGl0bGUpIHtcbiAgICAgIHRoaXMuZHJhd1Npbmd1bGFyT3ZlcmxheShjdHgsIHN0YXRlLmVmZmVjdGl2ZU1hdHJpeCwgc3RhdGUudGltZSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy5vcmlnaW5YLFxuICAgICAgdGhpcy5vcmlnaW5ZLFxuICAgICAgMjAsXG4gICAgICB0aGlzLm9yaWdpblgsXG4gICAgICB0aGlzLm9yaWdpblksXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjcyLFxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwZDE1MjYnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzA3MGIxNCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQwNjBjJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBhbmltYXRlZCBzY2FubGluZSBnbG93IG9uIHRpdGxlIG9yIHN0b3JtXG4gICAgaWYgKHN0YXRlLnNoZWFyU3Rvcm0pIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDE5MCwgNDYsIDAuMDMpJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmVmZXJlbmNlR3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IHJhbmdlID0gNztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyMCwgMTYwLCAyMjAsIDAuMDcpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcblxuICAgIGZvciAobGV0IGsgPSAtcmFuZ2U7IGsgPD0gcmFuZ2U7IGsrKykge1xuICAgICAgY29uc3QgcDEgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiBrLCB5OiAtcmFuZ2UgfSk7XG4gICAgICBjb25zdCBwMiA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IGssIHk6IHJhbmdlIH0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgIGN0eC5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGNvbnN0IGgxID0gdGhpcy53b3JsZFRvU2NyZWVuKHsgeDogLXJhbmdlLCB5OiBrIH0pO1xuICAgICAgY29uc3QgaDIgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiByYW5nZSwgeTogayB9KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oaDEueCwgaDEueSk7XG4gICAgICBjdHgubGluZVRvKGgyLngsIGgyLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFN0YXRpYyBmYWludCBYIGFuZCBZIHJlZmVyZW5jZSBheGVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTUwLCAxOTUsIDI1NSwgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIHRoaXMub3JpZ2luWSk7XG4gICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCB0aGlzLm9yaWdpblkpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5vcmlnaW5YLCAwKTtcbiAgICBjdHgubGluZVRvKHRoaXMub3JpZ2luWCwgdGhpcy5oZWlnaHQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBpbnRlZ2VyIHRpY2sgbGFiZWxzIG9uIHN0YXRpYyBheGVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTc4LCAyMjAsIDAuMzUpJztcbiAgICBjdHguZm9udCA9ICc2MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgZm9yIChsZXQgayA9IC0zOyBrIDw9IDM7IGsrKykge1xuICAgICAgaWYgKGsgPT09IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiBrLCB5OiAwIH0pO1xuICAgICAgY3R4LmZpbGxUZXh0KFN0cmluZyhrKSwgc3gueCwgdGhpcy5vcmlnaW5ZICsgNik7XG4gICAgICBjb25zdCBzeSA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IDAsIHk6IGsgfSk7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChTdHJpbmcoayksIHRoaXMub3JpZ2luWCAtIDcsIHN5LnkpO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2FycGVkR3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgbWF0OiBNYXQyLCB0aW1lOiBudW1iZXIsIHJpcHBsZUFnZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFuZ2UgPSA2O1xuICAgIGNvbnN0IHNpbmd1bGFyID0gaXNTaW5ndWxhcihtYXQpO1xuICAgIGNvbnN0IHZpYiA9IHJpcHBsZUFnZSA8IDAuOSA/IE1hdGguc2luKHJpcHBsZUFnZSAqIDM4KSAqICgxIC0gcmlwcGxlQWdlIC8gMC45KSAqIDAuMDQgOiAwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGxldCBrID0gLXJhbmdlOyBrIDw9IHJhbmdlOyBrKyspIHtcbiAgICAgIGNvbnN0IGlzQXhpcyA9IGsgPT09IDA7XG4gICAgICAvLyBWZXJ0aWNhbCBmYW1pbHkgKHggPSBrKVxuICAgICAgY29uc3QgdlN0YXJ0ID0gdGhpcy53b3JsZFRvU2NyZWVuKG11bE1hdDJWZWMyKG1hdCwgeyB4OiBrICsgdmliLCB5OiAtcmFuZ2UgfSkpO1xuICAgICAgY29uc3QgdkVuZCA9IHRoaXMud29ybGRUb1NjcmVlbihtdWxNYXQyVmVjMihtYXQsIHsgeDogayArIHZpYiwgeTogcmFuZ2UgfSkpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh2U3RhcnQueCwgdlN0YXJ0LnkpO1xuICAgICAgY3R4LmxpbmVUbyh2RW5kLngsIHZFbmQueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0F4aXNcbiAgICAgICAgPyBzaW5ndWxhclxuICAgICAgICAgID8gJ3JnYmEoMjU1LCAxNzAsIDQwLCAwLjg1KSdcbiAgICAgICAgICA6ICdyZ2JhKDI1NSwgNDMsIDIxNCwgMC41NSknXG4gICAgICAgIDogc2luZ3VsYXJcbiAgICAgICAgICA/ICdyZ2JhKDI1NSwgMTYwLCA0MCwgMC4yMiknXG4gICAgICAgICAgOiAncmdiYSgwLCAyNDIsIDI1NSwgMC4xOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzQXhpcyA/IDIgOiAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBIb3Jpem9udGFsIGZhbWlseSAoeSA9IGspXG4gICAgICBjb25zdCBoU3RhcnQgPSB0aGlzLndvcmxkVG9TY3JlZW4obXVsTWF0MlZlYzIobWF0LCB7IHg6IC1yYW5nZSwgeTogayAtIHZpYiB9KSk7XG4gICAgICBjb25zdCBoRW5kID0gdGhpcy53b3JsZFRvU2NyZWVuKG11bE1hdDJWZWMyKG1hdCwgeyB4OiByYW5nZSwgeTogayAtIHZpYiB9KSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGhTdGFydC54LCBoU3RhcnQueSk7XG4gICAgICBjdHgubGluZVRvKGhFbmQueCwgaEVuZC55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzQXhpc1xuICAgICAgICA/IHNpbmd1bGFyXG4gICAgICAgICAgPyAncmdiYSgyNTUsIDE3MCwgNDAsIDAuODUpJ1xuICAgICAgICAgIDogJ3JnYmEoMCwgMjQyLCAyNTUsIDAuNTUpJ1xuICAgICAgICA6IHNpbmd1bGFyXG4gICAgICAgICAgPyAncmdiYSgyNTUsIDE2MCwgNDAsIDAuMjIpJ1xuICAgICAgICAgIDogJ3JnYmEoMjU1LCA0MywgMjE0LCAwLjE2KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNBeGlzID8gMiA6IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIG9yaWdpbiBwdWxzZSByaW5nXG4gICAgY29uc3QgbyA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IDAsIHk6IDAgfSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoby54LCBvLnksIDQuNSArIE1hdGguc2luKHRpbWUgKiAzKSAqIDAuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyMwMGYyZmYnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VW5pdFNxdWFyZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgbWF0OiBNYXQyLCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkID0gZGV0KG1hdCk7XG4gICAgY29uc3Qgc2luZ3VsYXIgPSBpc1Npbmd1bGFyKG1hdCk7XG4gICAgY29uc3QgcDAgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiAwLCB5OiAwIH0pO1xuICAgIGNvbnN0IHAxID0gdGhpcy53b3JsZFRvU2NyZWVuKG11bE1hdDJWZWMyKG1hdCwgeyB4OiAxLCB5OiAwIH0pKTtcbiAgICBjb25zdCBwMiA9IHRoaXMud29ybGRUb1NjcmVlbihtdWxNYXQyVmVjMihtYXQsIHsgeDogMSwgeTogMSB9KSk7XG4gICAgY29uc3QgcDMgPSB0aGlzLndvcmxkVG9TY3JlZW4obXVsTWF0MlZlYzIobWF0LCB7IHg6IDAsIHk6IDEgfSkpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICBjdHgubGluZVRvKHAxLngsIHAxLnkpO1xuICAgIGN0eC5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgY3R4LmxpbmVUbyhwMy54LCBwMy55KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBpZiAoc2luZ3VsYXIpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMTgwLCA0MCwgJHswLjcgKyBNYXRoLnNpbih0aW1lICogMTApICogMC4zfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZmZhYTIyJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSBlbHNlIGlmIChkID4gMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDAsIDI0MiwgMjU1LCAwLjEzKSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjQyLCAyNTUsIDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE5lZ2F0aXZlIGRldGVybWluYW50OiBvcmllbnRhdGlvbiBmbGlwcGVkIC0+IG1hZ2VudGEgdGludCArIGRpYWdvbmFsIGhhdGNoIGhpbnRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDQzLCAyMTQsIDAuMTYpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDQzLCAyMTQsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIGFyZWEgbGFiZWwgaW5zaWRlIHVuaXQgc3F1YXJlIGlmIGFyZWEgaXNuJ3QgdGlueVxuICAgIGlmIChNYXRoLmFicyhkKSA+PSAwLjIpIHtcbiAgICAgIGNvbnN0IGN4ID0gKHAwLnggKyBwMS54ICsgcDIueCArIHAzLngpICogMC4yNTtcbiAgICAgIGNvbnN0IGN5ID0gKHAwLnkgKyBwMS55ICsgcDIueSArIHAzLnkpICogMC4yNTtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZCA8IDAgPyAncmdiYSgyNTUsIDE1MCwgMjM1LCAwLjkyKScgOiAncmdiYSgxNDAsIDI0OCwgMjU1LCAwLjkyKSc7XG4gICAgICBjdHguZmlsbFRleHQoYEFSRUEgJHtmbXROdW0oTWF0aC5hYnMoZCkpfVx1MDBEN2AsIGN4LCBjeSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUYXJnZXRHaG9zdEJhc2lzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB0YXJnZXQ6IE1hdDIpOiB2b2lkIHtcbiAgICBjb25zdCBvID0gdGhpcy53b3JsZFRvU2NyZWVuKHsgeDogMCwgeTogMCB9KTtcbiAgICBjb25zdCB0aSA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IHRhcmdldC5hLCB5OiB0YXJnZXQuYyB9KTtcbiAgICBjb25zdCB0aiA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IHRhcmdldC5iLCB5OiB0YXJnZXQuZCB9KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA1XSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTgyLCAyNTUsIDQ2LCAwLjUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhvLngsIG8ueSk7XG4gICAgY3R4LmxpbmVUbyh0aS54LCB0aS55KTtcbiAgICBjdHgubW92ZVRvKG8ueCwgby55KTtcbiAgICBjdHgubGluZVRvKHRqLngsIHRqLnkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gU21hbGwgdGFyZ2V0IHJpbmdzIGF0IHRhcmdldCBiYXNpcyB0aXBzXG4gICAgZm9yIChjb25zdCBwdCBvZiBbdGksIHRqXSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwdC54LCBwdC55LCA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODIsIDI1NSwgNDYsIDAuNzIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYXNpc1ZlY3RvcnMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgbWF0OiBNYXQyLFxuICAgIGhvdmVyZWQ6ICdpJyB8ICdqJyB8IG51bGwsXG4gICAgZHJhZ2dpbmc6ICdpJyB8ICdqJyB8IG51bGwsXG4gICAgaXNUaXRsZTogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbyA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IDAsIHk6IDAgfSk7XG4gICAgY29uc3QgaVRpcCA9IHRoaXMud29ybGRUb1NjcmVlbih7IHg6IG1hdC5hLCB5OiBtYXQuYyB9KTtcbiAgICBjb25zdCBqVGlwID0gdGhpcy53b3JsZFRvU2NyZWVuKHsgeDogbWF0LmIsIHk6IG1hdC5kIH0pO1xuXG4gICAgdGhpcy5kcmF3QXJyb3coXG4gICAgICBjdHgsXG4gICAgICBvLFxuICAgICAgaVRpcCxcbiAgICAgICcjMDBmMmZmJyxcbiAgICAgIGBcdTAwRUUgWyR7Zm10TnVtKG1hdC5hKX0sICR7Zm10TnVtKG1hdC5jKX1dYCxcbiAgICAgIGhvdmVyZWQgPT09ICdpJyB8fCBkcmFnZ2luZyA9PT0gJ2knLFxuICAgICAgaXNUaXRsZSxcbiAgICApO1xuICAgIHRoaXMuZHJhd0Fycm93KFxuICAgICAgY3R4LFxuICAgICAgbyxcbiAgICAgIGpUaXAsXG4gICAgICAnI2ZmMmJkNicsXG4gICAgICBgXHUwMTM1IFske2ZtdE51bShtYXQuYil9LCAke2ZtdE51bShtYXQuZCl9XWAsXG4gICAgICBob3ZlcmVkID09PSAnaicgfHwgZHJhZ2dpbmcgPT09ICdqJyxcbiAgICAgIGlzVGl0bGUsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Fycm93KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGZyb206IFZlYzIsXG4gICAgdG86IFZlYzIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGFjdGl2ZTogYm9vbGVhbixcbiAgICBpc1RpdGxlOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkeCA9IHRvLnggLSBmcm9tLng7XG4gICAgY29uc3QgZHkgPSB0by55IC0gZnJvbS55O1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBhY3RpdmUgPyA0IDogMztcbiAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IGFjdGl2ZSA/IDE4IDogMTA7XG5cbiAgICBpZiAobGVuID4gMikge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhmcm9tLngsIGZyb20ueSk7XG4gICAgICBjdHgubGluZVRvKHRvLngsIHRvLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgIGNvbnN0IGhlYWRMZW4gPSBhY3RpdmUgPyAxMyA6IDExO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0by54LCB0by55KTtcbiAgICAgIGN0eC5saW5lVG8odG8ueCAtIGhlYWRMZW4gKiBNYXRoLmNvcyhhbmdsZSAtIDAuNDIpLCB0by55IC0gaGVhZExlbiAqIE1hdGguc2luKGFuZ2xlIC0gMC40MikpO1xuICAgICAgY3R4LmxpbmVUbyh0by54IC0gaGVhZExlbiAqIE1hdGguY29zKGFuZ2xlICsgMC40MiksIHRvLnkgLSBoZWFkTGVuICogTWF0aC5zaW4oYW5nbGUgKyAwLjQyKSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEludGVyYWN0aXZlIGdyYWIgcmluZyBvbiB0aXBcbiAgICBpZiAoIWlzVGl0bGUpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModG8ueCwgdG8ueSwgYWN0aXZlID8gMTIgOiA4LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjdGl2ZSA/ICcjZmZmZmZmJyA6IGNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGFjdGl2ZSA/IDIuMiA6IDEuNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBQaWxsIGxhYmVsIG5lYXIgdmVjdG9yIHRpcFxuICAgIGlmICghaXNUaXRsZSkge1xuICAgICAgY29uc3QgbHggPSB0by54ICsgKGR4ID49IDAgPyAxNCA6IC0xNCk7XG4gICAgICBjb25zdCBseSA9IHRvLnkgKyAoZHkgPj0gMCA/IDE2IDogLTE2KTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDE0O1xuICAgICAgY29uc3QgYnggPSBkeCA+PSAwID8gbHggOiBseCAtIHc7XG4gICAgICBjb25zdCBieSA9IGx5IC0gMTA7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxMiwgMjQsIDAuODUpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGJ4LCBieSwgdywgMjAsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgYnggKyA2LCBieSArIDEwKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hlYXJTdG9ybVBhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE5MCwgNDYsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgeSA9ICgoaSAqIDUzICsgdGltZSAqIDE4KSAlIHRoaXMuaGVpZ2h0KTtcbiAgICAgIGNvbnN0IHggPSAoKGkgKiAxMzcgKyB0aW1lICogMTQwKSAlICh0aGlzLndpZHRoICsgMTIwKSkgLSA2MDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBjdHgubGluZVRvKHggKyAzNiwgeSAtIDYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hvY2tUZWxlZ3JhcGgoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY291bnRkb3duOiBudW1iZXIsXG4gICAgaW50ZXJ2YWw6IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGNvdW50ZG93biAvIGludGVydmFsKSk7XG4gICAgY29uc3QgdXJnZW50ID0gY291bnRkb3duIDwgMS41O1xuICAgIGNvbnN0IHIgPSBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjQyO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLm9yaWdpblgsIHRoaXMub3JpZ2luWSwgciwgLU1hdGguUEkgLyAyLCAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHByb2dyZXNzKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB1cmdlbnRcbiAgICAgID8gYHJnYmEoMjU1LCA5MCwgNjAsICR7MC40NSArIE1hdGguc2luKHRpbWUgKiAxOCkgKiAwLjN9KWBcbiAgICAgIDogJ3JnYmEoMjU1LCAxOTAsIDQ2LCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHVyZ2VudCA/IDMgOiAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdWNjZXNzUmlwcGxlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBhZ2U6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHQgPSBhZ2UgLyAxLjI7XG4gICAgY29uc3QgbWF4UiA9IE1hdGguaHlwb3QodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC41NTtcbiAgICBjb25zdCByID0gdCAqIG1heFI7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRoaXMub3JpZ2luWCwgdGhpcy5vcmlnaW5ZLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMTgyLCAyNTUsIDQ2LCAke2FscGhhICogMC45fSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSA0ICogKDEgLSB0ICogMC41KTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnI2I2ZmYyZSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxODtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBpZiAoYWdlID4gMC4xMikge1xuICAgICAgY29uc3QgcjIgPSBNYXRoLm1heCgwLCAoYWdlIC0gMC4xMikgLyAxLjA4KSAqIG1heFI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHRoaXMub3JpZ2luWCwgdGhpcy5vcmlnaW5ZLCByMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMCwgMjQyLCAyNTUsICR7YWxwaGEgKiAwLjY1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaG9ja0ZsYXNoKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMTIwLCA0MCwgJHtpbnRlbnNpdHkgKiAwLjE4fSlgO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Npbmd1bGFyT3ZlcmxheShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgbWF0OiBNYXQyLCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBIaWdobGlnaHQgdGhlIGNvbGxhcHNlZCAxRCBzcGFuIGxpbmUgaWYgbm9uLXplcm9cbiAgICBjb25zdCBzcGFuWCA9IE1hdGguYWJzKG1hdC5hKSArIE1hdGguYWJzKG1hdC5jKSA+IDAuMDUgPyBtYXQuYSA6IG1hdC5iO1xuICAgIGNvbnN0IHNwYW5ZID0gTWF0aC5hYnMobWF0LmEpICsgTWF0aC5hYnMobWF0LmMpID4gMC4wNSA/IG1hdC5jIDogbWF0LmQ7XG4gICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChzcGFuWCwgc3BhblkpO1xuICAgIGlmIChsZW4gPiAwLjA1KSB7XG4gICAgICBjb25zdCB1eCA9IChzcGFuWCAvIGxlbikgKiA2O1xuICAgICAgY29uc3QgdXkgPSAoc3BhblkgLyBsZW4pICogNjtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiAtdXgsIHk6IC11eSB9KTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLndvcmxkVG9TY3JlZW4oeyB4OiB1eCwgeTogdXkgfSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgICBjdHgubGluZVRvKGIueCwgYi55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgOTAsIDUwLCAkezAuNSArIE1hdGguc2luKHRpbWUgKiAxMikgKiAwLjN9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMTAsIDZdKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgY2hlY2tEaW1lbnNpb25zLCBkZXQsIGZtdE51bSwgaXNTaW5ndWxhciwgUFJFU0VUUyB9IGZyb20gJy4vbWF0aCc7XG5pbXBvcnQgdHlwZSB7IEdhbWVNb2RlLCBMZXZlbERlZiwgTWF0MiwgUmlnVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydENhbXBhaWduOiAoKSA9PiB2b2lkO1xuICBvblN0YXJ0U2FuZGJveDogKCkgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uT3Blbk1lbnU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTW9kZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvbkVudHJ5Q2hhbmdlOiAoa2V5OiBrZXlvZiBNYXQyLCB2YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgb25FbnRyeVN0ZXA6IChrZXk6IGtleW9mIE1hdDIsIGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQXBwbHlQcmVzZXQ6IChtYXQ6IE1hdDIpID0+IHZvaWQ7XG4gIG9uQXBwbHlNdWx0aXBseTogKGxlZnQ6IE1hdDIsIGNvbXBhdGlibGU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uU2VsZWN0UmlnOiAocmlnOiBSaWdUeXBlKSA9PiB2b2lkO1xuICBvblRvZ2dsZVNhbmRib3hTaG9jazogKCkgPT4gYm9vbGVhbjtcbiAgb25Ub2dnbGVTYW5kYm94U3Rvcm06ICgpID0+IGJvb2xlYW47XG59XG5cbmNvbnN0IE1VTF9CX09QVElPTlM6IHsgbGFiZWw6IHN0cmluZzsgbWF0OiBNYXQyIH1bXSA9IFtcbiAgeyBsYWJlbDogJ1JvdCA5MFx1MDBCMCcsIG1hdDogeyBhOiAwLCBiOiAtMSwgYzogMSwgZDogMCB9IH0sXG4gIHsgbGFiZWw6ICdTaGVhciBYJywgbWF0OiB7IGE6IDEsIGI6IDEsIGM6IDAsIGQ6IDEgfSB9LFxuICB7IGxhYmVsOiAnU2NhbGUgMS41JywgbWF0OiB7IGE6IDEuNSwgYjogMCwgYzogMCwgZDogMS41IH0gfSxcbiAgeyBsYWJlbDogJ0ZsaXAgWScsIG1hdDogeyBhOiAtMSwgYjogMCwgYzogMCwgZDogMSB9IH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgU3R1ZGlvVUkge1xuICBwcml2YXRlIGNiOiBVSUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBtdWxDb2xzID0gMjsgLy8gMiAodmFsaWQgMngyKSBvciAzIChpbnZhbGlkIDJ4MylcbiAgcHJpdmF0ZSBzZWxlY3RlZE11bElkeCA9IDA7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgY2xlYXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgc3R1ZGlvUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3R1ZGlvLXBhbmVsJykhO1xuICBwcml2YXRlIHNpbmd1bGFyQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Npbmd1bGFyLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBjYW52YXNUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FudmFzLXRpcCcpITtcblxuICBwcml2YXRlIGh1ZExldmVsUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtcGlsbCcpITtcbiAgcHJpdmF0ZSBodWRTeW5jUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3luYy1waWxsJykhO1xuICBwcml2YXRlIHN5bmNCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N5bmMtYmFyLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkU3luY1ZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3luYy12YWwnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmVWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlLXZhbCcpITtcbiAgcHJpdmF0ZSBidG5Nb2RlVG9nZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG9iamVjdGl2ZUNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqZWN0aXZlLWNhcmQnKSE7XG4gIHByaXZhdGUgb2JqSGVhZGVyTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqLWhlYWRlci1sYWJlbCcpITtcbiAgcHJpdmF0ZSBvYmpUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmotdGl0bGUnKSE7XG4gIHByaXZhdGUgb2JqU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iai1zdWInKSE7XG4gIHByaXZhdGUgb2JqQmFkZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iai1iYWRnZXMnKSE7XG4gIHByaXZhdGUgb2JqSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmotaGludCcpITtcblxuICBwcml2YXRlIHNhbmRib3hDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NhbmRib3gtY2FyZCcpITtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVTaG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9nZ2xlLXNob2NrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVG9nZ2xlU3Rvcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvZ2dsZS1zdG9ybScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbWF0cml4UGFuZWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXRyaXgtcGFuZWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgZGV0UmVhZG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXQtcmVhZG91dCcpITtcbiAgcHJpdmF0ZSBkZXRGb3JtdWxhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RldC1mb3JtdWxhJykhO1xuICBwcml2YXRlIGRldFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXQtc3RhdHVzJykhO1xuXG4gIHByaXZhdGUgbXVsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdWwtYm9keScpITtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVNdWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvZ2dsZS1tdWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBkaW0yeDJCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGltLTJ4MicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGRpbTJ4M0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaW0tMngzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXVsRGltU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211bC1kaW0tc3RhdHVzJykhO1xuICBwcml2YXRlIGJ0bkFwcGx5TXVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hcHBseS1tdWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNsZWFyS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBjbGVhclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXRpdGxlJykhO1xuICBwcml2YXRlIGNsZWFyRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1kZXNjJykhO1xuICBwcml2YXRlIGNsZWFyRGV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWRldCcpITtcbiAgcHJpdmF0ZSBjbGVhclNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXNjb3JlJykhO1xuICBwcml2YXRlIGJ0bk5leHRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2xpZGVyczogUmVjb3JkPGtleW9mIE1hdDIsIEhUTUxJbnB1dEVsZW1lbnQ+O1xuICBwcml2YXRlIHZhbHM6IFJlY29yZDxrZXlvZiBNYXQyLCBIVE1MRWxlbWVudD47XG5cbiAgY29uc3RydWN0b3IoY2I6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNiO1xuICAgIHRoaXMuc2xpZGVycyA9IHtcbiAgICAgIGE6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYScpIGFzIEhUTUxJbnB1dEVsZW1lbnQsXG4gICAgICBiOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWInKSBhcyBIVE1MSW5wdXRFbGVtZW50LFxuICAgICAgYzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1jJykgYXMgSFRNTElucHV0RWxlbWVudCxcbiAgICAgIGQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQsXG4gICAgfTtcbiAgICB0aGlzLnZhbHMgPSB7XG4gICAgICBhOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWEnKSEsXG4gICAgICBiOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWInKSEsXG4gICAgICBjOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWMnKSEsXG4gICAgICBkOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWQnKSEsXG4gICAgfTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuYnVpbGRQcmVzZXRCdXR0b25zKCk7XG4gICAgdGhpcy5idWlsZE11bEJ1dHRvbnMoKTtcbiAgICB0aGlzLnVwZGF0ZU11bFN0YXR1cygpO1xuXG4gICAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIHRoaXMuY2FudmFzVGlwLnRleHRDb250ZW50ID0gJ0RyYWcgXHUwMEVFIC8gXHUwMTM1IHRpcHMgb24gZ3JpZCBvciB1c2Ugc2xpZGVycyc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtY2FtcGFpZ24nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRDYW1wYWlnbigpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXNhbmRib3gnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRTYW5kYm94KCkpO1xuICAgIHRoaXMuYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk5leHRMZXZlbCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsZWFyLXNhbmRib3gnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRTYW5kYm94KCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25PcGVuTWVudSgpKTtcbiAgICB0aGlzLmJ0bk1vZGVUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTW9kZSgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9iakhpbnQuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldC1pZCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25BcHBseVByZXNldCh7IGE6IDEsIGI6IDAsIGM6IDAsIGQ6IDEgfSk7XG4gICAgfSk7XG5cbiAgICAoWydhJywgJ2InLCAnYycsICdkJ10gYXMgKGtleW9mIE1hdDIpW10pLmZvckVhY2goKGtleSkgPT4ge1xuICAgICAgdGhpcy5zbGlkZXJzW2tleV0uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHZhbCA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJzW2tleV0udmFsdWUpO1xuICAgICAgICB0aGlzLmNiLm9uRW50cnlDaGFuZ2Uoa2V5LCB2YWwpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnN0ZXAtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGVudHJ5ID0gYnRuLmRhdGFzZXQuZW50cnkgYXMga2V5b2YgTWF0MjtcbiAgICAgICAgY29uc3QgZGVsdGEgPSBwYXJzZUZsb2F0KGJ0bi5kYXRhc2V0LmRlbHRhIHx8ICcwJyk7XG4gICAgICAgIHRoaXMuY2Iub25FbnRyeVN0ZXAoZW50cnksIGRlbHRhKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ub2dnbGVNdWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBvcGVuID0gdGhpcy5tdWxCb2R5LnN0eWxlLmRpc3BsYXkgPT09ICdub25lJztcbiAgICAgIHRoaXMubXVsQm9keS5zdHlsZS5kaXNwbGF5ID0gb3BlbiA/ICdmbGV4JyA6ICdub25lJztcbiAgICAgIHRoaXMuYnRuVG9nZ2xlTXVsLnRleHRDb250ZW50ID0gb3BlbiA/ICdISURFJyA6ICdPUEVOJztcbiAgICB9KTtcblxuICAgIHRoaXMuZGltMngyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5tdWxDb2xzID0gMjtcbiAgICAgIHRoaXMuZGltMngyQnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5kaW0yeDNCdG4uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICB0aGlzLnVwZGF0ZU11bFN0YXR1cygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kaW0yeDNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm11bENvbHMgPSAzO1xuICAgICAgdGhpcy5kaW0yeDNCdG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmRpbTJ4MkJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMudXBkYXRlTXVsU3RhdHVzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFwcGx5TXVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgY2hlY2sgPSBjaGVja0RpbWVuc2lvbnMoMiwgdGhpcy5tdWxDb2xzLCAyLCAyKTtcbiAgICAgIGNvbnN0IG9wdCA9IE1VTF9CX09QVElPTlNbdGhpcy5zZWxlY3RlZE11bElkeF07XG4gICAgICB0aGlzLmNiLm9uQXBwbHlNdWx0aXBseShvcHQubWF0LCBjaGVjay5jb21wYXRpYmxlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjcmlnLXNlbGVjdG9yIC5yaWctYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHJpZyA9IGJ0bi5kYXRhc2V0LnJpZyBhcyBSaWdUeXBlO1xuICAgICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjcmlnLXNlbGVjdG9yIC5yaWctYnRuJykuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKSk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgICAgdGhpcy5jYi5vblNlbGVjdFJpZyhyaWcpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRvZ2dsZVNob2NrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy5jYi5vblRvZ2dsZVNhbmRib3hTaG9jaygpO1xuICAgICAgdGhpcy5idG5Ub2dnbGVTaG9jay50ZXh0Q29udGVudCA9IGBHcmlkIFNob2NrczogJHthY3RpdmUgPyAnT04nIDogJ09GRid9YDtcbiAgICAgIHRoaXMuYnRuVG9nZ2xlU2hvY2suY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYWN0aXZlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVG9nZ2xlU3Rvcm0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmNiLm9uVG9nZ2xlU2FuZGJveFN0b3JtKCk7XG4gICAgICB0aGlzLmJ0blRvZ2dsZVN0b3JtLnRleHRDb250ZW50ID0gYFNoZWFyIFN0b3JtOiAke2FjdGl2ZSA/ICdPTicgOiAnT0ZGJ31gO1xuICAgICAgdGhpcy5idG5Ub2dnbGVTdG9ybS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBhY3RpdmUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFByZXNldEJ1dHRvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVzZXQtZ3JpZCcpITtcbiAgICBncmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcCBvZiBQUkVTRVRTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3ByZXNldC1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gcC5zaG9ydDtcbiAgICAgIGJ0bi50aXRsZSA9IHAubGFiZWw7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uQXBwbHlQcmVzZXQocC5tYXRyaXgpKTtcbiAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTXVsQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211bC1iLXByZXNldHMnKSE7XG4gICAgZ3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBNVUxfQl9PUFRJT05TLmZvckVhY2goKG9wdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3ByZXNldC1idG4nO1xuICAgICAgaWYgKGlkeCA9PT0gMCkgYnRuLnN0eWxlLmJvcmRlckNvbG9yID0gJyMwMGYyZmYnO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gb3B0LmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdGVkTXVsSWR4ID0gaWR4O1xuICAgICAgICBBcnJheS5mcm9tKGdyaWQuY2hpbGRyZW4pLmZvckVhY2goKGVsLCBpKSA9PiB7XG4gICAgICAgICAgKGVsIGFzIEhUTUxFbGVtZW50KS5zdHlsZS5ib3JkZXJDb2xvciA9IGkgPT09IGlkeCA/ICcjMDBmMmZmJyA6ICdyZ2JhKDAsIDI0MiwgMjU1LCAwLjI1KSc7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11bFN0YXR1cygpOiB2b2lkIHtcbiAgICBjb25zdCBjaGVjayA9IGNoZWNrRGltZW5zaW9ucygyLCB0aGlzLm11bENvbHMsIDIsIDIpO1xuICAgIGlmIChjaGVjay5jb21wYXRpYmxlKSB7XG4gICAgICB0aGlzLm11bERpbVN0YXR1cy5jbGFzc05hbWUgPSAnZGltLXN0YXR1cyBvayc7XG4gICAgICB0aGlzLm11bERpbVN0YXR1cy50ZXh0Q29udGVudCA9IGAyXHUwMEQ3WzJdIFx1MDBCNyBbMl1cdTAwRDcyIFx1MjE5MiAke2NoZWNrLnJlc3VsdExhYmVsfSBNQVRDSCBcdTI3MTNgO1xuICAgICAgdGhpcy5idG5BcHBseU11bC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm11bERpbVN0YXR1cy5jbGFzc05hbWUgPSAnZGltLXN0YXR1cyBlcnInO1xuICAgICAgdGhpcy5tdWxEaW1TdGF0dXMudGV4dENvbnRlbnQgPSBgMlx1MDBEN1szXSBcdTAwQjcgWzJdXHUwMEQ3MiBcdTIxOTIgSU5ORVIgMyBcdTIyNjAgMiBcdTI3MTdgO1xuICAgICAgdGhpcy5idG5BcHBseU11bC5kaXNhYmxlZCA9IGZhbHNlOyAvLyBBbGxvdyBjbGljayBzbyBwbGF5ZXIgaGVhcnMgZXJyb3IgYnV6elxuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11bERyYXdlcigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blRvZ2dsZU11bC5jbGljaygpO1xuICB9XG5cbiAgdG9nZ2xlSGludCgpOiB2b2lkIHtcbiAgICB0aGlzLm9iakhpbnQuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScpO1xuICB9XG5cbiAgc2V0TXV0ZWRMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPOiBPRkYnIDogJ0FVRElPOiBPTic7XG4gIH1cblxuICBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5jbGVhck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BIdWQuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLnN0dWRpb1BhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1vbi10aXRsZScpO1xuICAgIHRoaXMuc2luZ3VsYXJCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuY2FudmFzVGlwLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gIH1cblxuICBzaG93R2FtZXBsYXkobW9kZTogR2FtZU1vZGUsIGxldmVsOiBMZXZlbERlZiB8IG51bGwsIHRvdGFsTGV2ZWxzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNsZWFyT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEh1ZC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIHRoaXMuc3R1ZGlvUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuLW9uLXRpdGxlJyk7XG4gICAgdGhpcy5jYW52YXNUaXAuc3R5bGUuZGlzcGxheSA9ICcnO1xuXG4gICAgaWYgKG1vZGUgPT09ICdjYW1wYWlnbicgJiYgbGV2ZWwpIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlQ2FyZC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgdGhpcy5zYW5kYm94Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmh1ZFN5bmNQaWxsLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICB0aGlzLmh1ZExldmVsUGlsbC50ZXh0Q29udGVudCA9IGBMVkwgJHtsZXZlbC5pZH0vJHt0b3RhbExldmVsc31gO1xuICAgICAgdGhpcy5idG5Nb2RlVG9nZ2xlLnRleHRDb250ZW50ID0gJ1NBTkRCT1gnO1xuICAgICAgdGhpcy5vYmpIZWFkZXJMYWJlbC50ZXh0Q29udGVudCA9IGxldmVsLmtpbmQgPT09ICdpbnZlcnNlJyA/ICdJTlZFUlNFIFJFU1RPUkUnIDogJ0JMVUVQUklOVCBNQVRDSCc7XG4gICAgICB0aGlzLm9ialRpdGxlLnRleHRDb250ZW50ID0gbGV2ZWwudGl0bGU7XG4gICAgICB0aGlzLm9ialN1Yi50ZXh0Q29udGVudCA9IGxldmVsLnN1YnRpdGxlO1xuICAgICAgdGhpcy5vYmpIaW50LnRleHRDb250ZW50ID0gbGV2ZWwuaGludDtcbiAgICAgIHRoaXMub2JqSGludC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLm1hdHJpeFBhbmVsVGl0bGUudGV4dENvbnRlbnQgPSBsZXZlbC5raW5kID09PSAnaW52ZXJzZScgPyAnWU9VUiBJTlZFUlNFIE1cdTIwN0JcdTAwQjknIDogJzJcdTAwRDcyIE1BVFJJWCBNJztcblxuICAgICAgdGhpcy5vYmpCYWRnZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgICBjb25zdCBtb2RlQmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBtb2RlQmFkZ2UuY2xhc3NOYW1lID0gYG1pbmktYmFkZ2UgJHtsZXZlbC5raW5kID09PSAnaW52ZXJzZScgPyAnYmFkZ2UtaW52ZXJzZScgOiAnYmFkZ2UtbWF0Y2gnfWA7XG4gICAgICBtb2RlQmFkZ2UudGV4dENvbnRlbnQgPSBsZXZlbC5raW5kID09PSAnaW52ZXJzZScgPyAnQVBQTFkgTVx1MjA3Qlx1MDBCOSBcdTIxOTIgSURFTlRJVFknIDogJ01BVENIIFRBUkdFVCc7XG4gICAgICB0aGlzLm9iakJhZGdlcy5hcHBlbmRDaGlsZChtb2RlQmFkZ2UpO1xuXG4gICAgICBpZiAobGV2ZWwuZ3JpZFNob2Nrcykge1xuICAgICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBiLmNsYXNzTmFtZSA9ICdtaW5pLWJhZGdlIGJhZGdlLWhhemFyZCc7XG4gICAgICAgIGIudGV4dENvbnRlbnQgPSAnXHUyNkExIEdSSUQgU0hPQ0tTJztcbiAgICAgICAgdGhpcy5vYmpCYWRnZXMuYXBwZW5kQ2hpbGQoYik7XG4gICAgICB9XG4gICAgICBpZiAobGV2ZWwuc2hlYXJTdG9ybSkge1xuICAgICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBiLmNsYXNzTmFtZSA9ICdtaW5pLWJhZGdlIGJhZGdlLWhhemFyZCc7XG4gICAgICAgIGIudGV4dENvbnRlbnQgPSAnXHUzMDMwIFNIRUFSIFNUT1JNJztcbiAgICAgICAgdGhpcy5vYmpCYWRnZXMuYXBwZW5kQ2hpbGQoYik7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlQ2FyZC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgdGhpcy5zYW5kYm94Q2FyZC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmh1ZFN5bmNQaWxsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLmh1ZExldmVsUGlsbC50ZXh0Q29udGVudCA9ICdTQU5EQk9YJztcbiAgICAgIHRoaXMuYnRuTW9kZVRvZ2dsZS50ZXh0Q29udGVudCA9ICdDQU1QQUlHTic7XG4gICAgICB0aGlzLm1hdHJpeFBhbmVsVGl0bGUudGV4dENvbnRlbnQgPSAnMlx1MDBENzIgTUFUUklYIE0nO1xuICAgIH1cbiAgfVxuXG4gIHNob3dMZXZlbENsZWFyKGxldmVsOiBMZXZlbERlZiwgaXNGaW5hbDogYm9vbGVhbiwgZGV0VmFsOiBudW1iZXIsIHRvdGFsU2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJLaWNrZXIudGV4dENvbnRlbnQgPSBpc0ZpbmFsID8gJ0FMTCAxMCBSSUdTIENBTElCUkFURUQnIDogYExFVkVMICR7bGV2ZWwuaWR9IENPTVBMRVRFYDtcbiAgICB0aGlzLmNsZWFyVGl0bGUudGV4dENvbnRlbnQgPSBpc0ZpbmFsID8gJ1NUVURJTyBNQVNURVJFRCEnIDogJ0JMVUVQUklOVCBMT0NLRUQnO1xuICAgIHRoaXMuY2xlYXJEZXNjLnRleHRDb250ZW50ID0gaXNGaW5hbFxuICAgICAgPyAnWW91IG1hc3RlcmVkIHN0cmV0Y2hlcywgc2hlYXJzLCByb3RhdGlvbnMsIHJlZmxlY3Rpb25zLCBhbmQgaW52ZXJzZSBtYXRyaWNlcy4nXG4gICAgICA6IGAke2xldmVsLnRpdGxlfSBzeW5jaHJvbml6ZWQgd2l0aCBleGFjdCB2ZWN0b3IgcHJlY2lzaW9uLmA7XG4gICAgdGhpcy5jbGVhckRldC50ZXh0Q29udGVudCA9IGZtdE51bShkZXRWYWwpO1xuICAgIHRoaXMuY2xlYXJTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0b3RhbFNjb3JlKTtcbiAgICB0aGlzLmJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnUExBWSBBR0FJTicgOiAnTkVYVCBMRVZFTCc7XG4gICAgdGhpcy5jbGVhck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICB1cGRhdGVNYXRyaXhSZWFkb3V0KHVzZXJNYXQ6IE1hdDIsIGVmZmVjdGl2ZU1hdDogTWF0Miwgc3luY1BjdDogbnVtYmVyLCBzY29yZTogbnVtYmVyLCBzaG93U3luYzogYm9vbGVhbik6IHZvaWQge1xuICAgIChbJ2EnLCAnYicsICdjJywgJ2QnXSBhcyAoa2V5b2YgTWF0MilbXSkuZm9yRWFjaCgoaykgPT4ge1xuICAgICAgY29uc3QgdiA9IHVzZXJNYXRba107XG4gICAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJzW2tdKSB7XG4gICAgICAgIHRoaXMuc2xpZGVyc1trXS52YWx1ZSA9IFN0cmluZyh2KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudmFsc1trXS50ZXh0Q29udGVudCA9IGZtdE51bSh2KTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGQgPSBkZXQoZWZmZWN0aXZlTWF0KTtcbiAgICBjb25zdCBzaW5ndWxhciA9IGlzU2luZ3VsYXIoZWZmZWN0aXZlTWF0KTtcbiAgICB0aGlzLmRldEZvcm11bGEudGV4dENvbnRlbnQgPSBgZGV0ID0gYWRcdTIyMTJiYyA9ICR7Zm10TnVtKGQpfWA7XG5cbiAgICBpZiAoc2luZ3VsYXIpIHtcbiAgICAgIHRoaXMuZGV0UmVhZG91dC5jbGFzc05hbWUgPSAnZGV0LXJvdyBzaW5ndWxhcic7XG4gICAgICB0aGlzLmRldFN0YXR1cy50ZXh0Q29udGVudCA9ICdTSU5HVUxBUiEnO1xuICAgICAgdGhpcy5zaW5ndWxhckJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmNhbnZhc1RpcC5zdHlsZS52aXNpYmlsaXR5ID0gJ2hpZGRlbic7XG4gICAgfSBlbHNlIGlmIChkIDwgMCkge1xuICAgICAgdGhpcy5kZXRSZWFkb3V0LmNsYXNzTmFtZSA9ICdkZXQtcm93IG5lZ2F0aXZlJztcbiAgICAgIHRoaXMuZGV0U3RhdHVzLnRleHRDb250ZW50ID0gYEZMSVAgXHUwMEI3ICR7Zm10TnVtKE1hdGguYWJzKGQpKX1cdTAwRDdgO1xuICAgICAgdGhpcy5zaW5ndWxhckJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmNhbnZhc1RpcC5zdHlsZS52aXNpYmlsaXR5ID0gJ3Zpc2libGUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRldFJlYWRvdXQuY2xhc3NOYW1lID0gJ2RldC1yb3cgcG9zaXRpdmUnO1xuICAgICAgdGhpcy5kZXRTdGF0dXMudGV4dENvbnRlbnQgPSBgQVJFQSAke2ZtdE51bShkKX1cdTAwRDdgO1xuICAgICAgdGhpcy5zaW5ndWxhckJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmNhbnZhc1RpcC5zdHlsZS52aXNpYmlsaXR5ID0gJ3Zpc2libGUnO1xuICAgIH1cblxuICAgIGlmIChzaG93U3luYykge1xuICAgICAgdGhpcy5zeW5jQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3N5bmNQY3R9JWA7XG4gICAgICB0aGlzLmh1ZFN5bmNWYWwudGV4dENvbnRlbnQgPSBgJHtzeW5jUGN0fSVgO1xuICAgIH1cbiAgICB0aGlzLmh1ZFNjb3JlVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTdHVkaW9BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgY2xhbXBFbnRyeSxcbiAgY2xhbXBNYXQyLFxuICBjbG9uZU1hdCxcbiAgZGV0LFxuICBJREVOVElUWSxcbiAgaXNTaW5ndWxhcixcbiAgbGVycE1hdDIsXG4gIE1BVENIX0VQUyxcbiAgbWF0RGlzdGFuY2UsXG4gIG1hdE1heEVycm9yLFxuICBtYXRTeW5jUGVyY2VudCxcbiAgbXVsTWF0MixcbiAgUFJFU0VUUyxcbiAgcm91bmRDbGVhbixcbiAgc25hcEVudHJ5LFxufSBmcm9tICcuL21hdGgnO1xuaW1wb3J0IHsgU3R1ZGlvUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHsgR2FtZU1vZGUsIEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBNYXQyLCBSaWdUeXBlLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgU3R1ZGlvVUkgfSBmcm9tICcuL3VpJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRMZXZlbDogMCxcbiAgaGlnaFNjb3JlOiAwLFxuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxufTtcblxuY2xhc3MgTmVvbk1hdHJpeEdhbWUge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgdmlld3BvcnRXcmFwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZW5kZXJlcjogU3R1ZGlvUmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW86IFN0dWRpb0F1ZGlvO1xuICBwcml2YXRlIHVpOiBTdHVkaW9VSTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAnY2FtcGFpZ24nO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbiAgLy8gTG9naWNhbCBtYXRyaWNlc1xuICBwcml2YXRlIHVzZXJNYXRyaXg6IE1hdDIgPSBjbG9uZU1hdChJREVOVElUWSk7XG4gIHByaXZhdGUgdmlzdWFsRWZmZWN0aXZlOiBNYXQyID0gY2xvbmVNYXQoSURFTlRJVFkpO1xuICBwcml2YXRlIGRpc3RvcnRpb25NYXRyaXg6IE1hdDIgPSBjbG9uZU1hdChJREVOVElUWSk7XG4gIHByaXZhdGUgdGFyZ2V0TWF0cml4OiBNYXQyID0gY2xvbmVNYXQoSURFTlRJVFkpO1xuXG4gIC8vIFNhbmRib3ggc3RhdGVcbiAgcHJpdmF0ZSBzYW5kYm94UmlnOiBSaWdUeXBlID0gJ2N5YmVyYm90JztcbiAgcHJpdmF0ZSBzYW5kYm94U2hvY2sgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzYW5kYm94U3Rvcm0gPSBmYWxzZTtcblxuICAvLyBUaW1pbmcgJiBhbmltYXRpb25cbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBsZXZlbEVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGhvbGRBbGlnbmVkU2VjID0gMDtcbiAgcHJpdmF0ZSByaXBwbGVBZ2UgPSA5OTtcbiAgcHJpdmF0ZSBzaG9ja0NvdW50ZG93biA9IDA7XG4gIHByaXZhdGUgc2hvY2tJbnRlcnZhbCA9IDg7XG4gIHByaXZhdGUgc2hvY2tGbGFzaCA9IDA7XG4gIHByaXZhdGUgd2FzU2luZ3VsYXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UmFmTXMgPSAwO1xuXG4gIC8vIERpcmVjdCBjYW52YXMgZHJhZ2dpbmcgb2YgYmFzaXMgdmVjdG9yIHRpcHNcbiAgcHJpdmF0ZSBob3ZlcmVkSGFuZGxlOiAnaScgfCAnaicgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0hhbmRsZTogJ2knIHwgJ2onIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3R1ZGlvLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMudmlld3BvcnRXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpZXdwb3J0LXdyYXAnKSE7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBTdHVkaW9SZW5kZXJlcih0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBTdHVkaW9BdWRpbygpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBTdHVkaW9VSSh7XG4gICAgICBvblN0YXJ0Q2FtcGFpZ246ICgpID0+IHRoaXMuc3RhcnRDYW1wYWlnbih0aGlzLmxldmVsSW5kZXgpLFxuICAgICAgb25TdGFydFNhbmRib3g6ICgpID0+IHRoaXMuc3RhcnRTYW5kYm94KCksXG4gICAgICBvbk5leHRMZXZlbDogKCkgPT4gdGhpcy5uZXh0TGV2ZWwoKSxcbiAgICAgIG9uT3Blbk1lbnU6ICgpID0+IHRoaXMub3BlblRpdGxlKCksXG4gICAgICBvblRvZ2dsZU1vZGU6ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJykgdGhpcy5zdGFydFNhbmRib3goKTtcbiAgICAgICAgZWxzZSB0aGlzLnN0YXJ0Q2FtcGFpZ24odGhpcy5sZXZlbEluZGV4KTtcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgICAgb25FbnRyeUNoYW5nZTogKGssIHYpID0+IHRoaXMuc2V0VXNlckVudHJ5KGssIHYsIHRydWUpLFxuICAgICAgb25FbnRyeVN0ZXA6IChrLCBkZWx0YSkgPT4gdGhpcy5zZXRVc2VyRW50cnkoaywgcm91bmRDbGVhbih0aGlzLnVzZXJNYXRyaXhba10gKyBkZWx0YSksIHRydWUpLFxuICAgICAgb25BcHBseVByZXNldDogKG1hdCkgPT4gdGhpcy5hcHBseVVzZXJNYXRyaXgobWF0LCB0cnVlKSxcbiAgICAgIG9uQXBwbHlNdWx0aXBseTogKGxlZnQsIGNvbXBhdGlibGUpID0+IHRoaXMuYXBwbHlNdWx0aXBseShsZWZ0LCBjb21wYXRpYmxlKSxcbiAgICAgIG9uU2VsZWN0UmlnOiAocmlnKSA9PiB7XG4gICAgICAgIHRoaXMuc2FuZGJveFJpZyA9IHJpZztcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VGljaygyKTtcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZVNhbmRib3hTaG9jazogKCkgPT4ge1xuICAgICAgICB0aGlzLnNhbmRib3hTaG9jayA9ICF0aGlzLnNhbmRib3hTaG9jaztcbiAgICAgICAgdGhpcy5zaG9ja0NvdW50ZG93biA9IHRoaXMuc2FuZGJveFNob2NrID8gNi41IDogMDtcbiAgICAgICAgdGhpcy5zaG9ja0ludGVydmFsID0gNi41O1xuICAgICAgICByZXR1cm4gdGhpcy5zYW5kYm94U2hvY2s7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVTYW5kYm94U3Rvcm06ICgpID0+IHtcbiAgICAgICAgdGhpcy5zYW5kYm94U3Rvcm0gPSAhdGhpcy5zYW5kYm94U3Rvcm07XG4gICAgICAgIHJldHVybiB0aGlzLnNhbmRib3hTdG9ybTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRDYW52YXNQb2ludGVyKCk7XG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgICB0aGlzLmJpbmRSZXNpemUoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuXG4gICAgdm9pZCB0aGlzLmJvb3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHk/LmNhdGNoKCgpID0+IHVuZGVmaW5lZCksXG4gICAgICB0aGlzLmF1ZGlvLmluaXQoKSxcbiAgICAgIHRoaXMuaHlkcmF0ZVNhdmUoKSxcbiAgICBdKTtcblxuICAgIHRoaXMudWkuc2V0TXV0ZWRMYWJlbCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLm9wZW5UaXRsZSgpO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIG5lb25fbWF0cml4X3NhdmU6IHRoaXMuc2F2ZURhdGEsXG4gICAgICAgIGhpZ2hfc2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcblxuICAgIHRoaXMubGFzdFJhZk1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCduZW9uX21hdHJpeF9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGNvbnN0IHNhdmVkSGlnaCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KCdoaWdoX3Njb3JlJywgMCk7XG4gICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAgIC4uLmxvYWRlZCxcbiAgICAgICAgdW5sb2NrZWRMZXZlbDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8udW5sb2NrZWRMZXZlbClcbiAgICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBsb2FkZWQudW5sb2NrZWRMZXZlbCEpKVxuICAgICAgICAgIDogMCxcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSEgOiAwLFxuICAgICAgICBjb21wbGV0ZWRMZXZlbHM6IEFycmF5LmlzQXJyYXkobG9hZGVkPy5jb21wbGV0ZWRMZXZlbHMpID8gbG9hZGVkLmNvbXBsZXRlZExldmVscyA6IFtdLFxuICAgICAgfTtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIE51bWJlci5pc0Zpbml0ZShzYXZlZEhpZ2gpID8gc2F2ZWRIaWdoIDogMCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IHRoaXMuaGlnaFNjb3JlO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCduZW9uX21hdHJpeF9zYXZlJywgdGhpcy5zYXZlRGF0YSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2hpZ2hfc2NvcmUnLCB0aGlzLmhpZ2hTY29yZSk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRMZXZlbCgpIHtcbiAgICByZXR1cm4gTEVWRUxTW01hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLmxldmVsSW5kZXgpKV07XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVFZmZlY3RpdmVNYXRyaXgoKTogTWF0MiB7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJykge1xuICAgICAgcmV0dXJuIG11bE1hdDIodGhpcy51c2VyTWF0cml4LCB0aGlzLmRpc3RvcnRpb25NYXRyaXgpO1xuICAgIH1cbiAgICByZXR1cm4gY2xvbmVNYXQodGhpcy51c2VyTWF0cml4KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblRpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnVpLnNob3dUaXRsZSgpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gIH1cblxuICBzdGFydENhbXBhaWduKGxldmVsSWR4ID0gMCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLm1vZGUgPSAnY2FtcGFpZ24nO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBsZXZlbElkeCkpO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG5cbiAgICB0aGlzLmRpc3RvcnRpb25NYXRyaXggPSBjbG9uZU1hdChsdmwuZGlzdG9ydGlvbik7XG4gICAgdGhpcy50YXJnZXRNYXRyaXggPSBjbG9uZU1hdChsdmwudGFyZ2V0KTtcbiAgICB0aGlzLnVzZXJNYXRyaXggPSBjbG9uZU1hdChsdmwuaW5pdGlhbFVzZXIpO1xuICAgIHRoaXMudmlzdWFsRWZmZWN0aXZlID0gdGhpcy5jb21wdXRlRWZmZWN0aXZlTWF0cml4KCk7XG4gICAgdGhpcy5sZXZlbEVsYXBzZWQgPSAwO1xuICAgIHRoaXMuaG9sZEFsaWduZWRTZWMgPSAwO1xuICAgIHRoaXMucmlwcGxlQWdlID0gOTk7XG4gICAgdGhpcy5zaG9ja0ZsYXNoID0gMDtcbiAgICB0aGlzLnNob2NrSW50ZXJ2YWwgPSBsdmwuc2hvY2tJbnRlcnZhbCA/PyA3LjU7XG4gICAgdGhpcy5zaG9ja0NvdW50ZG93biA9IGx2bC5ncmlkU2hvY2tzID8gdGhpcy5zaG9ja0ludGVydmFsIDogMDtcbiAgICB0aGlzLndhc1Npbmd1bGFyID0gaXNTaW5ndWxhcih0aGlzLmNvbXB1dGVFZmZlY3RpdmVNYXRyaXgoKSk7XG5cbiAgICB0aGlzLnVpLnNob3dHYW1lcGxheSgnY2FtcGFpZ24nLCBsdmwsIExFVkVMUy5sZW5ndGgpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VGljaygzKTtcbiAgfVxuXG4gIHN0YXJ0U2FuZGJveCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5tb2RlID0gJ3NhbmRib3gnO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZGlzdG9ydGlvbk1hdHJpeCA9IGNsb25lTWF0KElERU5USVRZKTtcbiAgICB0aGlzLnRhcmdldE1hdHJpeCA9IGNsb25lTWF0KElERU5USVRZKTtcbiAgICB0aGlzLnVzZXJNYXRyaXggPSBjbG9uZU1hdChJREVOVElUWSk7XG4gICAgdGhpcy52aXN1YWxFZmZlY3RpdmUgPSBjbG9uZU1hdChJREVOVElUWSk7XG4gICAgdGhpcy5ob2xkQWxpZ25lZFNlYyA9IDA7XG4gICAgdGhpcy5yaXBwbGVBZ2UgPSA5OTtcbiAgICB0aGlzLnNob2NrRmxhc2ggPSAwO1xuICAgIHRoaXMuc2hvY2tJbnRlcnZhbCA9IDYuNTtcbiAgICB0aGlzLnNob2NrQ291bnRkb3duID0gdGhpcy5zYW5kYm94U2hvY2sgPyB0aGlzLnNob2NrSW50ZXJ2YWwgOiAwO1xuICAgIHRoaXMud2FzU2luZ3VsYXIgPSBmYWxzZTtcblxuICAgIHRoaXMudWkuc2hvd0dhbWVwbGF5KCdzYW5kYm94JywgbnVsbCwgTEVWRUxTLmxlbmd0aCk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlUaWNrKDIpO1xuICB9XG5cbiAgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc3RhcnRDYW1wYWlnbih0aGlzLmxldmVsSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLnN0YXJ0Q2FtcGFpZ24oMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRVc2VyRW50cnkoa2V5OiBrZXlvZiBNYXQyLCB2YWx1ZTogbnVtYmVyLCBmcm9tSW5wdXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgY2xhbXBlZCA9IHJvdW5kQ2xlYW4oY2xhbXBFbnRyeSh2YWx1ZSkpO1xuICAgIGlmIChNYXRoLmFicyh0aGlzLnVzZXJNYXRyaXhba2V5XSAtIGNsYW1wZWQpIDwgMC4wMDEpIHJldHVybjtcbiAgICB0aGlzLnVzZXJNYXRyaXhba2V5XSA9IGNsYW1wZWQ7XG4gICAgaWYgKGZyb21JbnB1dCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljayhjbGFtcGVkKTtcbiAgICB9XG4gICAgdGhpcy5jaGVja1Npbmd1bGFyRmVlZGJhY2soKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlVc2VyTWF0cml4KG1hdDogTWF0MiwgcGxheVNmeDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnVzZXJNYXRyaXggPSBjbGFtcE1hdDIobWF0KTtcbiAgICBpZiAocGxheVNmeCkgdGhpcy5hdWRpby5wbGF5VGljaygxLjUpO1xuICAgIHRoaXMuY2hlY2tTaW5ndWxhckZlZWRiYWNrKCk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TXVsdGlwbHkobGVmdDogTWF0MiwgY29tcGF0aWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAoIWNvbXBhdGlibGUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yQnV6eigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcm9kdWN0ID0gY2xhbXBNYXQyKG11bE1hdDIobGVmdCwgdGhpcy51c2VyTWF0cml4KSk7XG4gICAgdGhpcy51c2VyTWF0cml4ID0ge1xuICAgICAgYTogcm91bmRDbGVhbihwcm9kdWN0LmEpLFxuICAgICAgYjogcm91bmRDbGVhbihwcm9kdWN0LmIpLFxuICAgICAgYzogcm91bmRDbGVhbihwcm9kdWN0LmMpLFxuICAgICAgZDogcm91bmRDbGVhbihwcm9kdWN0LmQpLFxuICAgIH07XG4gICAgdGhpcy5hdWRpby5wbGF5TXVsdGlwbHlBcHBseSgpO1xuICAgIHRoaXMuY2hlY2tTaW5ndWxhckZlZWRiYWNrKCk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrU2luZ3VsYXJGZWVkYmFjaygpOiB2b2lkIHtcbiAgICBjb25zdCBlZmYgPSB0aGlzLmNvbXB1dGVFZmZlY3RpdmVNYXRyaXgoKTtcbiAgICBjb25zdCBzaW5ndWxhciA9IGlzU2luZ3VsYXIoZWZmKTtcbiAgICBpZiAoc2luZ3VsYXIgJiYgIXRoaXMud2FzU2luZ3VsYXIpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNpbmd1bGFyV2FybmluZygpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG4gICAgfVxuICAgIHRoaXMud2FzU2luZ3VsYXIgPSBzaW5ndWxhcjtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hVRCgpOiB2b2lkIHtcbiAgICBjb25zdCBlZmYgPSB0aGlzLmNvbXB1dGVFZmZlY3RpdmVNYXRyaXgoKTtcbiAgICBjb25zdCBzeW5jUGN0ID0gdGhpcy5tb2RlID09PSAnY2FtcGFpZ24nID8gbWF0U3luY1BlcmNlbnQoZWZmLCB0aGlzLnRhcmdldE1hdHJpeCkgOiAxMDA7XG4gICAgdGhpcy51aS51cGRhdGVNYXRyaXhSZWFkb3V0KHRoaXMudXNlck1hdHJpeCwgZWZmLCBzeW5jUGN0LCB0aGlzLnNjb3JlLCB0aGlzLm1vZGUgPT09ICdjYW1wYWlnbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR3JpZFNob2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IGtleXM6IChrZXlvZiBNYXQyKVtdID0gWydhJywgJ2InLCAnYycsICdkJ107XG4gICAgY29uc3QgcGljayA9IGtleXNbTWF0aC5mbG9vcigodGhpcy50aW1lICogNy4zKSAlIGtleXMubGVuZ3RoKV07XG4gICAgY29uc3QgZGlyID0gTWF0aC5zaW4odGhpcy50aW1lICogMTMuNykgPj0gMCA/IDAuNSA6IC0wLjU7XG4gICAgdGhpcy51c2VyTWF0cml4W3BpY2tdID0gcm91bmRDbGVhbihjbGFtcEVudHJ5KHRoaXMudXNlck1hdHJpeFtwaWNrXSArIGRpcikpO1xuICAgIHRoaXMuc2hvY2tGbGFzaCA9IDEuMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlHcmlkU2hvY2soKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDIwKTtcbiAgICB0aGlzLmNoZWNrU2luZ3VsYXJGZWVkYmFjaygpO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIGlmICh0aGlzLnJpcHBsZUFnZSA8IDIpIHRoaXMucmlwcGxlQWdlICs9IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy5zaG9ja0ZsYXNoID4gMCkgdGhpcy5zaG9ja0ZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5zaG9ja0ZsYXNoIC0gY2xhbXBlZER0ICogMi42KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIGxpdmluZyBtb3JwaCBhbmltYXRpb24gYmVoaW5kIHRoZSB0aXRsZSBzY3JlZW5cbiAgICAgIGNvbnN0IHQgPSB0aGlzLnRpbWUgKiAwLjY1O1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnNpbih0KSAqIDAuMjU7XG4gICAgICBjb25zdCBzaGVhciA9IE1hdGguc2luKHQgKiAxLjQpICogMC4zNTtcbiAgICAgIGNvbnN0IHN4ID0gMS4wNSArIE1hdGguY29zKHQgKiAwLjkpICogMC4yO1xuICAgICAgY29uc3Qgc3kgPSAxLjAgKyBNYXRoLnNpbih0ICogMS4xKSAqIDAuMTY7XG4gICAgICBjb25zdCBjID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgICAgY29uc3QgcyA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICAgIHRoaXMudmlzdWFsRWZmZWN0aXZlID0ge1xuICAgICAgICBhOiBjICogc3ggKyBzaGVhciAqIHMsXG4gICAgICAgIGI6IC1zICogc3kgKyBzaGVhciAqIGMsXG4gICAgICAgIGM6IHMgKiBzeCxcbiAgICAgICAgZDogYyAqIHN5LFxuICAgICAgfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucG9sbEdhbWVwYWQoY2xhbXBlZER0KTtcbiAgICB0aGlzLmxldmVsRWxhcHNlZCArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBIYXphcmRzXG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBzaG9ja3NPbiA9IHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJyA/IEJvb2xlYW4obHZsLmdyaWRTaG9ja3MpIDogdGhpcy5zYW5kYm94U2hvY2s7XG4gICAgY29uc3Qgc3Rvcm1PbiA9IHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJyA/IEJvb2xlYW4obHZsLnNoZWFyU3Rvcm0pIDogdGhpcy5zYW5kYm94U3Rvcm07XG5cbiAgICBpZiAoc2hvY2tzT24pIHtcbiAgICAgIHRoaXMuc2hvY2tDb3VudGRvd24gLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMuc2hvY2tDb3VudGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnNob2NrQ291bnRkb3duID0gdGhpcy5zaG9ja0ludGVydmFsO1xuICAgICAgICB0aGlzLnRyaWdnZXJHcmlkU2hvY2soKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG9ja0NvdW50ZG93biA9IDA7XG4gICAgfVxuXG4gICAgaWYgKHN0b3JtT24gJiYgIXRoaXMuZHJhZ2dpbmdIYW5kbGUpIHtcbiAgICAgIGNvbnN0IHJhdGUgPSB0aGlzLm1vZGUgPT09ICdjYW1wYWlnbicgPyAobHZsLnNoZWFyUmF0ZSA/PyAwLjA3KSA6IDAuMDg7XG4gICAgICBjb25zdCBkcmlmdEIgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjcpICogcmF0ZSAqIGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IGRyaWZ0QyA9IE1hdGguY29zKHRoaXMudGltZSAqIDAuNTUpICogcmF0ZSAqIDAuNzUgKiBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLnVzZXJNYXRyaXguYiA9IGNsYW1wRW50cnkodGhpcy51c2VyTWF0cml4LmIgKyBkcmlmdEIpO1xuICAgICAgdGhpcy51c2VyTWF0cml4LmMgPSBjbGFtcEVudHJ5KHRoaXMudXNlck1hdHJpeC5jICsgZHJpZnRDKTtcbiAgICAgIHRoaXMuc3luY0hVRCgpO1xuICAgIH1cblxuICAgIC8vIFNtb290aGx5IGludGVycG9sYXRlIHZpc3VhbCBtYXRyaXggdG93YXJkIGxvZ2ljYWwgZWZmZWN0aXZlIG1hdHJpeFxuICAgIGNvbnN0IHRhcmdldEVmZiA9IHRoaXMuY29tcHV0ZUVmZmVjdGl2ZU1hdHJpeCgpO1xuICAgIGNvbnN0IGRpc3QgPSBtYXREaXN0YW5jZSh0aGlzLnZpc3VhbEVmZmVjdGl2ZSwgdGFyZ2V0RWZmKTtcbiAgICBjb25zdCBsZXJwQWxwaGEgPSAxIC0gTWF0aC5leHAoLTE0ICogY2xhbXBlZER0KTtcbiAgICB0aGlzLnZpc3VhbEVmZmVjdGl2ZSA9IGxlcnBNYXQyKHRoaXMudmlzdWFsRWZmZWN0aXZlLCB0YXJnZXRFZmYsIGxlcnBBbHBoYSk7XG5cbiAgICBpZiAoZGlzdCA+IDAuMDMpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU1vcnBoSHVtKE1hdGgubWluKDEsIGRpc3QpLCBkZXQodGhpcy52aXN1YWxFZmZlY3RpdmUpKTtcbiAgICB9XG5cbiAgICAvLyBDYW1wYWlnbiB3aW4gY2hlY2tcbiAgICBpZiAodGhpcy5tb2RlID09PSAnY2FtcGFpZ24nKSB7XG4gICAgICBjb25zdCBlcnIgPSBtYXRNYXhFcnJvcih0YXJnZXRFZmYsIHRoaXMudGFyZ2V0TWF0cml4KTtcbiAgICAgIGlmIChlcnIgPD0gTUFUQ0hfRVBTKSB7XG4gICAgICAgIHRoaXMuaG9sZEFsaWduZWRTZWMgKz0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5ob2xkQWxpZ25lZFNlYyA+PSAwLjIyKSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZUxldmVsKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaG9sZEFsaWduZWRTZWMgPSAwO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVMZXZlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ2xldmVsY2xlYXInO1xuICAgIHRoaXMucmlwcGxlQWdlID0gMDtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLm1heCgxMDAsIE1hdGgucm91bmQoNjAwIC0gdGhpcy5sZXZlbEVsYXBzZWQgKiAxNSkpO1xuICAgIGNvbnN0IGhhemFyZEJvbnVzID0gKGx2bC5ncmlkU2hvY2tzID8gMjUwIDogMCkgKyAobHZsLnNoZWFyU3Rvcm0gPyAyNTAgOiAwKTtcbiAgICB0aGlzLnNjb3JlICs9IDUwMCArIHRpbWVCb251cyArIGhhemFyZEJvbnVzO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5wdXNoKGx2bC5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHRoaXMubGV2ZWxJbmRleCArIDEpKTtcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U3VjY2Vzc0NoaW1lKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTUsIDM1LCAyNV0pO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuXG4gICAgY29uc3QgaXNGaW5hbCA9IHRoaXMubGV2ZWxJbmRleCA9PT0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgdGhpcy51aS5zaG93TGV2ZWxDbGVhcihsdmwsIGlzRmluYWwsIGRldCh0aGlzLmNvbXB1dGVFZmZlY3RpdmVNYXRyaXgoKSksIHRoaXMuc2NvcmUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCByaWc6IFJpZ1R5cGUgPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/ICdjeWJlcmJvdCcgOiB0aGlzLm1vZGUgPT09ICdjYW1wYWlnbicgPyBsdmwucmlnIDogdGhpcy5zYW5kYm94UmlnO1xuICAgIGNvbnN0IHN0b3JtT24gPVxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAodGhpcy5tb2RlID09PSAnY2FtcGFpZ24nID8gQm9vbGVhbihsdmwuc2hlYXJTdG9ybSkgOiB0aGlzLnNhbmRib3hTdG9ybSk7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih7XG4gICAgICBlZmZlY3RpdmVNYXRyaXg6IHRoaXMudmlzdWFsRWZmZWN0aXZlLFxuICAgICAgdGFyZ2V0TWF0cml4OiB0aGlzLnRhcmdldE1hdHJpeCxcbiAgICAgIHNob3dUYXJnZXQ6IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5tb2RlID09PSAnY2FtcGFpZ24nLFxuICAgICAgcmlnLFxuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgcmlwcGxlQWdlOiB0aGlzLnJpcHBsZUFnZSxcbiAgICAgIHNob2NrRmxhc2g6IHRoaXMuc2hvY2tGbGFzaCxcbiAgICAgIHNob2NrQ291bnRkb3duOiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gdGhpcy5zaG9ja0NvdW50ZG93biA6IDAsXG4gICAgICBzaG9ja0ludGVydmFsOiB0aGlzLnNob2NrSW50ZXJ2YWwsXG4gICAgICBzaGVhclN0b3JtOiBzdG9ybU9uLFxuICAgICAgaG92ZXJlZEhhbmRsZTogdGhpcy5ob3ZlcmVkSGFuZGxlLFxuICAgICAgZHJhZ2dpbmdIYW5kbGU6IHRoaXMuZHJhZ2dpbmdIYW5kbGUsXG4gICAgICBpc1RpdGxlOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3dNczogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwO1xuICAgIHRoaXMubGFzdFJhZk1zID0gbm93TXM7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwKE1hdGgubWF4KDAsIGR0KSk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBiaW5kQ2FudmFzUG9pbnRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBnZXRMb2NhbCA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHJldHVybiB7IHg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCwgeTogZS5jbGllbnRZIC0gcmVjdC50b3AgfTtcbiAgICB9O1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IHB0ID0gZ2V0TG9jYWwoZSk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RIYW5kbGUocHQueCwgcHQueSwgdGhpcy52aXN1YWxFZmZlY3RpdmUpO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLmRyYWdnaW5nSGFuZGxlID0gaGl0O1xuICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdncmFiYmluZyc7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgcHQgPSBnZXRMb2NhbChlKTtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nSGFuZGxlKSB7XG4gICAgICAgIGNvbnN0IHcgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvV29ybGQocHQueCwgcHQueSk7XG4gICAgICAgIGNvbnN0IHN4ID0gc25hcEVudHJ5KHcueCwgMC4yNSk7XG4gICAgICAgIGNvbnN0IHN5ID0gc25hcEVudHJ5KHcueSwgMC4yNSk7XG5cbiAgICAgICAgLy8gSWYgaW4gbWF0Y2gvc2FuZGJveCBtb2RlIChkaXN0b3J0aW9uID0gSWRlbnRpdHkpLCBkaXJlY3RseSBzZXQgY29sdW1uIG9mIHVzZXJNYXRyaXguXG4gICAgICAgIC8vIEluIGludmVyc2UgbW9kZSwgZHJhZ2dpbmcgdXBkYXRlcyB1c2VyTWF0cml4IGNvbHVtbiBkaXJlY3RseSBmb3IgaW50dWl0aXZlIHRhY3RpbGUgY29udHJvbC5cbiAgICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdIYW5kbGUgPT09ICdpJykge1xuICAgICAgICAgIHRoaXMuc2V0VXNlckVudHJ5KCdhJywgc3gsIHRydWUpO1xuICAgICAgICAgIHRoaXMuc2V0VXNlckVudHJ5KCdjJywgc3ksIGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNldFVzZXJFbnRyeSgnYicsIHN4LCB0cnVlKTtcbiAgICAgICAgICB0aGlzLnNldFVzZXJFbnRyeSgnZCcsIHN5LCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdEhhbmRsZShwdC54LCBwdC55LCB0aGlzLnZpc3VhbEVmZmVjdGl2ZSk7XG4gICAgICAgIHRoaXMuaG92ZXJlZEhhbmRsZSA9IGhpdDtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0ID8gJ2dyYWInIDogJ2Nyb3NzaGFpcic7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmREcmFnID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdIYW5kbGUpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0hhbmRsZSA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdjcm9zc2hhaXInO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlLnRhcmdldC50eXBlICE9PSAncmFuZ2UnKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0Q2FtcGFpZ24odGhpcy5sZXZlbEluZGV4KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdsZXZlbGNsZWFyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLm5leHRMZXZlbCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzUnKSB7XG4gICAgICAgIGNvbnN0IHByZXNldCA9IFBSRVNFVFNbTnVtYmVyKGUua2V5KSAtIDFdO1xuICAgICAgICBpZiAocHJlc2V0KSB0aGlzLmFwcGx5VXNlck1hdHJpeChwcmVzZXQubWF0cml4LCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICAgIHRoaXMuYXBwbHlVc2VyTWF0cml4KElERU5USVRZLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMudWkudG9nZ2xlTXVsRHJhd2VyKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnaCcgfHwgZS5rZXkgPT09ICdIJykge1xuICAgICAgICB0aGlzLnVpLnRvZ2dsZUhpbnQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcbiAgICBjb25zdCBkZWFkID0gMC4yNTtcbiAgICBjb25zdCBseCA9IE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gZGVhZCA/IHBhZC5heGVzWzBdIDogMDtcbiAgICBjb25zdCBseSA9IE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gZGVhZCA/IC0ocGFkLmF4ZXNbMV0pIDogMDtcbiAgICBjb25zdCByeCA9IE1hdGguYWJzKHBhZC5heGVzWzJdID8/IDApID4gZGVhZCA/IHBhZC5heGVzWzJdIDogMDtcbiAgICBjb25zdCByeSA9IE1hdGguYWJzKHBhZC5heGVzWzNdID8/IDApID4gZGVhZCA/IC0ocGFkLmF4ZXNbM10pIDogMDtcbiAgICBjb25zdCBzcGVlZCA9IDEuNiAqIGR0O1xuICAgIGlmIChseCB8fCBseSB8fCByeCB8fCByeSkge1xuICAgICAgdGhpcy51c2VyTWF0cml4LmEgPSBjbGFtcEVudHJ5KHRoaXMudXNlck1hdHJpeC5hICsgbHggKiBzcGVlZCk7XG4gICAgICB0aGlzLnVzZXJNYXRyaXguYyA9IGNsYW1wRW50cnkodGhpcy51c2VyTWF0cml4LmMgKyBseSAqIHNwZWVkKTtcbiAgICAgIHRoaXMudXNlck1hdHJpeC5iID0gY2xhbXBFbnRyeSh0aGlzLnVzZXJNYXRyaXguYiArIHJ4ICogc3BlZWQpO1xuICAgICAgdGhpcy51c2VyTWF0cml4LmQgPSBjbGFtcEVudHJ5KHRoaXMudXNlck1hdHJpeC5kICsgcnkgKiBzcGVlZCk7XG4gICAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRSZXNpemUoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuICAgIGlmICh0eXBlb2YgUmVzaXplT2JzZXJ2ZXIgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICBjb25zdCBybyA9IG5ldyBSZXNpemVPYnNlcnZlcigoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcbiAgICAgIHJvLm9ic2VydmUodGhpcy52aWV3cG9ydFdyYXApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLnZpZXdwb3J0V3JhcC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA+IDAgJiYgcmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZShyZWN0LndpZHRoLCByZWN0LmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgZWZmID0gdGhpcy5jb21wdXRlRWZmZWN0aXZlTWF0cml4KCk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGxldmVsVGl0bGU6IHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJyA/IGx2bC50aXRsZSA6ICdTQU5EQk9YJyxcbiAgICAgIHB1enpsZUtpbmQ6IHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJyA/IGx2bC5raW5kIDogJ21hdGNoJyxcbiAgICAgIHJpZzogdGhpcy5tb2RlID09PSAnY2FtcGFpZ24nID8gbHZsLnJpZyA6IHRoaXMuc2FuZGJveFJpZyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3luY1BlcmNlbnQ6IHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJyA/IG1hdFN5bmNQZXJjZW50KGVmZiwgdGhpcy50YXJnZXRNYXRyaXgpIDogMTAwLFxuICAgICAgZGV0OiByb3VuZENsZWFuKGRldChlZmYpKSxcbiAgICAgIGlzU2luZ3VsYXI6IGlzU2luZ3VsYXIoZWZmKSxcbiAgICAgIHVzZXJNYXRyaXg6IGNsb25lTWF0KHRoaXMudXNlck1hdHJpeCksXG4gICAgICBlZmZlY3RpdmVNYXRyaXg6IGVmZixcbiAgICAgIHRhcmdldE1hdHJpeDogY2xvbmVNYXQodGhpcy50YXJnZXRNYXRyaXgpLFxuICAgICAgZGlzdG9ydGlvbk1hdHJpeDogY2xvbmVNYXQodGhpcy5kaXN0b3J0aW9uTWF0cml4KSxcbiAgICAgIHBsYXllcjogeyB4OiBlZmYuYSwgeTogZWZmLmMgfSxcbiAgICAgIGhhemFyZHM6IHtcbiAgICAgICAgZ3JpZFNob2NrczogdGhpcy5tb2RlID09PSAnY2FtcGFpZ24nID8gQm9vbGVhbihsdmwuZ3JpZFNob2NrcykgOiB0aGlzLnNhbmRib3hTaG9jayxcbiAgICAgICAgc2hlYXJTdG9ybTogdGhpcy5tb2RlID09PSAnY2FtcGFpZ24nID8gQm9vbGVhbihsdmwuc2hlYXJTdG9ybSkgOiB0aGlzLnNhbmRib3hTdG9ybSxcbiAgICAgICAgc2hvY2tDb3VudGRvd246IHJvdW5kQ2xlYW4odGhpcy5zaG9ja0NvdW50ZG93biksXG4gICAgICAgIHNob2NrRmxhc2g6IHJvdW5kQ2xlYW4odGhpcy5zaG9ja0ZsYXNoKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLmxhc3RSYWZNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgfSxcbiAgICAgIHNldE1hdHJpeChtOiBQYXJ0aWFsPE1hdDI+KTogdm9pZCB7XG4gICAgICAgIHNlbGYudXNlck1hdHJpeCA9IGNsYW1wTWF0Mih7XG4gICAgICAgICAgYTogbS5hID8/IHNlbGYudXNlck1hdHJpeC5hLFxuICAgICAgICAgIGI6IG0uYiA/PyBzZWxmLnVzZXJNYXRyaXguYixcbiAgICAgICAgICBjOiBtLmMgPz8gc2VsZi51c2VyTWF0cml4LmMsXG4gICAgICAgICAgZDogbS5kID8/IHNlbGYudXNlck1hdHJpeC5kLFxuICAgICAgICB9KTtcbiAgICAgICAgc2VsZi5jaGVja1Npbmd1bGFyRmVlZGJhY2soKTtcbiAgICAgICAgc2VsZi5zeW5jSFVEKCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRDYW1wYWlnbihsZXZlbEluZGV4ID0gMCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0Q2FtcGFpZ24obGV2ZWxJbmRleCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRTYW5kYm94KCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0U2FuZGJveCgpO1xuICAgICAgfSxcbiAgICAgIG5leHRMZXZlbCgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5uZXh0TGV2ZWwoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IE5lb25NYXRyaXhHYW1lKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJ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QUFLO0FBQUEsVUFDdEUsWUFBWSxLQUFLLFNBQVMsYUFBYSxRQUFRLElBQUksVUFBVSxJQUFJLEtBQUs7QUFBQSxVQUN0RSxnQkFBZ0IsV0FBVyxLQUFLLGNBQWM7QUFBQSxVQUM5QyxZQUFZLFdBQVcsS0FBSyxVQUFVO0FBQUEsUUFDeEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sT0FBTztBQUNiLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUEyQjtBQUM3QixpQkFBTyxLQUFLLFlBQVk7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsSUFBSSxTQUF1QjtBQUN6QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxXQUFXLElBQUksR0FBRyxDQUFDO0FBQ3ZELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssS0FBSyxFQUFFO0FBQUEsVUFDZDtBQUNBLGVBQUssT0FBTztBQUFBLFFBQ2Q7QUFBQSxRQUNBLFFBQWM7QUFDWixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsU0FBZTtBQUNiLGVBQUssU0FBUztBQUNkLGVBQUssWUFBWSxZQUFZLElBQUk7QUFBQSxRQUNuQztBQUFBLFFBQ0EsVUFBVSxHQUF3QjtBQUNoQyxlQUFLLGFBQWEsVUFBVTtBQUFBLFlBQzFCLEdBQUcsRUFBRSxLQUFLLEtBQUssV0FBVztBQUFBLFlBQzFCLEdBQUcsRUFBRSxLQUFLLEtBQUssV0FBVztBQUFBLFlBQzFCLEdBQUcsRUFBRSxLQUFLLEtBQUssV0FBVztBQUFBLFlBQzFCLEdBQUcsRUFBRSxLQUFLLEtBQUssV0FBVztBQUFBLFVBQzVCLENBQUM7QUFDRCxlQUFLLHNCQUFzQjtBQUMzQixlQUFLLFFBQVE7QUFBQSxRQUNmO0FBQUEsUUFDQSxjQUFjLGFBQWEsR0FBUztBQUNsQyxlQUFLLGNBQWMsVUFBVTtBQUFBLFFBQy9CO0FBQUEsUUFDQSxlQUFxQjtBQUNuQixlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLFFBQ0EsWUFBa0I7QUFDaEIsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxTQUFPLGlCQUFpQixvQkFBb0IsTUFBTTtBQUNoRCxRQUFJLGVBQWU7QUFBQSxFQUNyQixDQUFDOyIsCiAgIm5hbWVzIjogWyJwYXRocyIsICJkb3RzIl0KfQo=
