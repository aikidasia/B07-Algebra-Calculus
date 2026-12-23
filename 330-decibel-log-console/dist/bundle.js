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
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    sirenTimer = null;
    sirenActive = false;
    constructor(initialMuted = false) {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muted: initialMuted,
        muteStorageKey: "decibel_log_console_muted",
        defaultSfxMinGapMs: 25
      });
    }
    async unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        try {
          await this.mgr.load({ studio_bgm: "assets/audio/studio_bgm.mp3" });
        } catch {
        }
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("studio_bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.unlock();
      const muted = this.mgr.toggleMute();
      if (muted) {
        this.stopSpikeSiren();
      }
      return muted;
    }
    setMuted(muted) {
      this.mgr.setMuted(muted);
      if (muted) {
        this.stopSpikeSiren();
      }
    }
    playFaderClick(normalizedPos = 0.5) {
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const baseFreq = 260 + normalizedPos * 340;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.028);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.032);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.035);
    }
    playSwitchToggle(active) {
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(active ? 520 : 340, now);
      osc.frequency.exponentialRampToValueAtTime(active ? 760 : 210, now + 0.045);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playKeyPress() {
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.04);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    playDiscardSnap() {
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.15);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.16);
    }
    playCalibrateSuccess(streak = 1) {
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const semitoneBoost = Math.min(streak - 1, 7) * 0.5;
      const mult = Math.pow(2, semitoneBoost / 12);
      const notes = [440 * mult, 554.37 * mult, 659.25 * mult, 880 * mult];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        const start = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.34);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    }
    startSpikeSiren() {
      if (this.sirenActive) return;
      this.sirenActive = true;
      const pulse = () => {
        if (!this.sirenActive) return;
        const ctx = this.mgr.context;
        const out = this.mgr.sfxGain;
        if (ctx && out && !this.mgr.isMuted()) {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.linearRampToValueAtTime(780, now + 0.22);
          osc.frequency.linearRampToValueAtTime(480, now + 0.45);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(1400, now);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(out);
          osc.start(now);
          osc.stop(now + 0.5);
        }
      };
      pulse();
      this.sirenTimer = window.setInterval(pulse, 720);
    }
    stopSpikeSiren() {
      this.sirenActive = false;
      if (this.sirenTimer !== null) {
        window.clearInterval(this.sirenTimer);
        this.sirenTimer = null;
      }
    }
    playSpikeCleared() {
      this.stopSpikeSiren();
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const freqs = [587.33, 440, 659.25];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.06;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
    dispose() {
      this.stopSpikeSiren();
      this.mgr.dispose();
    }
  };

  // src/canvasRenderer.ts
  var ConsoleRenderer = class {
    bgCanvas;
    bgCtx;
    scopeCanvas;
    scopeCtx;
    chassisImg;
    chassisLoaded = false;
    vuCurrent = [0.42, 0.38, 0.45, 0.4];
    vuPeak = [0.55, 0.5, 0.58, 0.52];
    particles = [];
    width = 1280;
    height = 720;
    scopeWidth = 320;
    scopeHeight = 76;
    constructor(bgCanvas, scopeCanvas) {
      this.bgCanvas = bgCanvas;
      const ctx = bgCanvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D context for bgCanvas");
      this.bgCtx = ctx;
      this.scopeCanvas = scopeCanvas;
      this.scopeCtx = scopeCanvas ? scopeCanvas.getContext("2d") : null;
      this.chassisImg = new Image();
      this.chassisImg.onload = () => {
        this.chassisLoaded = true;
      };
      this.chassisImg.src = "assets/backgrounds/console_chassis.png";
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.bgCanvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.bgCanvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (this.scopeCanvas && this.scopeCtx) {
        const rect = this.scopeCanvas.getBoundingClientRect();
        this.scopeWidth = Math.max(160, Math.floor(rect.width || 320));
        this.scopeHeight = Math.max(48, Math.floor(rect.height || 72));
        this.scopeCanvas.width = Math.floor(this.scopeWidth * dpr);
        this.scopeCanvas.height = Math.floor(this.scopeHeight * dpr);
        this.scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    spawnCalibrationBurst(success) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.45;
      const count = success ? 28 : 22;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.3;
        const speed = 90 + Math.random() * 240;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 160,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          color: success ? i % 2 === 0 ? "#39ff9c" : "#ffbe45" : i % 2 === 0 ? "#ff3b3b" : "#ff8a2a",
          size: 2.5 + Math.random() * 3
        });
      }
    }
    step(dt, tel) {
      const t = tel.time;
      const spike = tel.spikeActive;
      const energy = tel.faderEnergy;
      for (let i = 0; i < 4; i++) {
        const phase = t * (3.1 + i * 0.65) + i * 1.4;
        const groove = 0.5 + 0.5 * Math.sin(phase) * Math.cos(phase * 0.47);
        const chBoost = i < 3 ? tel.channelLevels[i] * 0.25 : energy * 0.25;
        let target = 0.28 + groove * 0.34 + energy * 0.18 + chBoost;
        if (tel.successFlash > 0) {
          target = Math.min(0.92, target + tel.successFlash * 0.35);
        }
        if (spike) {
          target = 0.86 + 0.14 * Math.abs(Math.sin(t * 14 + i));
        }
        target = Math.max(0.08, Math.min(1, target));
        const rate = target > this.vuCurrent[i] ? 16 : 6;
        this.vuCurrent[i] += (target - this.vuCurrent[i]) * Math.min(1, dt * rate);
        if (this.vuCurrent[i] > this.vuPeak[i]) {
          this.vuPeak[i] = this.vuCurrent[i];
        } else {
          this.vuPeak[i] = Math.max(this.vuCurrent[i], this.vuPeak[i] - dt * 0.26);
        }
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
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
    }
    render(tel) {
      this.renderBackground(tel);
      this.renderScope(tel);
    }
    renderBackground(tel) {
      const ctx = this.bgCtx;
      const w = this.width;
      const h = this.height;
      if (this.chassisLoaded && this.chassisImg.naturalWidth > 0) {
        const imgAspect = this.chassisImg.naturalWidth / this.chassisImg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let dx = 0;
        let dy = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          dy = (h - drawH) * 0.5;
        } else {
          drawW = h * imgAspect;
          dx = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.chassisImg, dx, dy, drawW, drawH);
        ctx.fillStyle = "rgba(10, 14, 18, 0.34)";
        ctx.fillRect(0, 0, w, h);
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#14191f");
        grad.addColorStop(0.5, "#1b222a");
        grad.addColorStop(1, "#12161b");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      if (w >= 900) {
        const railW = w >= 1180 ? 44 : 32;
        const topY = Math.max(72, h * 0.13);
        const botY = h - Math.max(24, h * 0.06);
        const railH = Math.max(160, botY - topY);
        this.drawVuBank(ctx, 18, topY, railW, railH, this.vuCurrent[0], this.vuPeak[0], this.vuCurrent[1], this.vuPeak[1], "L / IN", tel.spikeActive);
        this.drawVuBank(ctx, w - 18 - railW, topY, railW, railH, this.vuCurrent[2], this.vuPeak[2], this.vuCurrent[3], this.vuPeak[3], "R / dB", tel.spikeActive);
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (tel.successFlash > 0.01) {
        ctx.save();
        ctx.strokeStyle = `rgba(57, 255, 156, ${tel.successFlash * 0.7})`;
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, w - 10, h - 10);
        ctx.restore();
      }
      if (tel.spikeActive) {
        const pulse = 0.55 + 0.45 * Math.sin(tel.time * 12);
        ctx.save();
        const rad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        rad.addColorStop(0, "rgba(255, 25, 25, 0)");
        rad.addColorStop(1, `rgba(255, 25, 25, ${0.24 * pulse})`);
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(255, 42, 42, ${0.55 + 0.45 * pulse})`;
        ctx.lineWidth = 12;
        ctx.shadowColor = "#ff2020";
        ctx.shadowBlur = 24;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.restore();
      }
    }
    drawVuBank(ctx, x, y, w, h, lvlA, peakA, lvlB, peakB, label, spike) {
      ctx.save();
      ctx.fillStyle = "rgba(8, 12, 16, 0.84)";
      ctx.strokeStyle = spike ? "rgba(255, 65, 65, 0.75)" : "rgba(130, 150, 168, 0.32)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, x, y, w, h, 6);
      ctx.fill();
      ctx.stroke();
      const segments = 20;
      const padX = 5;
      const topPad = 20;
      const botPad = 10;
      const innerH = h - topPad - botPad;
      const gap = 3;
      const segH = Math.max(3, (innerH - gap * (segments - 1)) / segments);
      const colGap = 4;
      const colW = (w - padX * 2 - colGap) / 2;
      const drawCol = (cx, level, peak) => {
        const litCount = Math.round(level * segments);
        const peakIdx = Math.min(segments - 1, Math.floor(peak * segments));
        for (let i = 0; i < segments; i++) {
          const sy = y + topPad + innerH - (i + 1) * segH - i * gap;
          const frac = i / (segments - 1);
          const isLit = i < litCount;
          const isPeak = i === peakIdx && peak > 0.1;
          let activeColor = "#2df598";
          let dimColor = "rgba(30, 78, 56, 0.28)";
          if (frac >= 0.82) {
            activeColor = "#ff3d47";
            dimColor = "rgba(92, 26, 30, 0.28)";
          } else if (frac >= 0.62) {
            activeColor = "#ffbe3d";
            dimColor = "rgba(94, 68, 22, 0.28)";
          }
          ctx.fillStyle = isLit || isPeak ? activeColor : dimColor;
          if (isLit || isPeak) {
            ctx.shadowColor = activeColor;
            ctx.shadowBlur = 7;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fillRect(cx, sy, colW, segH);
        }
        ctx.shadowBlur = 0;
      };
      drawCol(x + padX, lvlA, peakA);
      drawCol(x + padX + colW + colGap, lvlB, peakB);
      ctx.fillStyle = spike ? "#ff6b6b" : "#9cb2c4";
      ctx.font = '700 9px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(label, x + w * 0.5, y + 13);
      ctx.restore();
    }
    renderScope(tel) {
      const ctx = this.scopeCtx;
      if (!ctx || !this.scopeCanvas) return;
      const w = this.scopeWidth;
      const h = this.scopeHeight;
      const t = tel.time;
      const spike = tel.spikeActive;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = spike ? "#1c080a" : "#081214";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = spike ? "rgba(255, 65, 65, 0.16)" : "rgba(65, 215, 165, 0.13)";
      ctx.lineWidth = 1;
      const cols = 8;
      for (let i = 1; i < cols; i++) {
        const gx = w / cols * i;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = spike ? "rgba(255, 130, 50, 0.55)" : "rgba(255, 190, 69, 0.38)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const nx = x / w;
        const env = Math.sin(nx * Math.PI);
        const rawAmp = spike ? h * 0.42 : h * (0.14 + tel.faderEnergy * 0.18);
        const y = h * 0.5 + Math.sin(nx * 24 - t * (spike ? 16 : 5.5)) * Math.cos(nx * 9 + t * 2.3) * rawAmp * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const mainColor = spike ? "#ff3d47" : tel.successFlash > 0.05 ? "#7dffbe" : "#35f59c";
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const nx = x / w;
        const env = 0.2 + 0.8 * Math.sin(nx * Math.PI);
        let y;
        if (spike) {
          const burst = Math.sin(nx * 58 - t * 26) * Math.sin(nx * 19 + t * 14);
          const jagged = Math.sin(nx * 110 + t * 32) * 0.35;
          y = h * 0.5 + (burst + jagged) * (h * 0.36) * env;
        } else {
          const freq = 10 + tel.faderEnergy * 12;
          const amp = h * (0.18 + tel.faderEnergy * 0.16);
          y = h * 0.5 + (Math.sin(nx * freq - t * 4.2) * 0.72 + Math.sin(nx * freq * 2.1 + t * 2.8) * 0.28) * amp * env;
        }
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = spike ? "#ff6b6b" : "rgba(130, 235, 195, 0.75)";
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.textAlign = "left";
      ctx.fillText(spike ? "ALERT: SEISMIC CLIP" : "LOG-COMPRESSED BUS", 8, 14);
      ctx.textAlign = "right";
      ctx.fillText(spike ? "+18 dB OVER" : `${Math.round(20 + tel.faderEnergy * 70)} dB`, w - 8, 14);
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

  // src/challenges.ts
  var CONVERTER_CHALLENGES = [
    {
      id: "conv-10-6",
      kind: "converter",
      tier: 1,
      title: "RICHTER ENERGY COMPRESSION",
      telemetryLabel: "Seismic amplitude 1,000,000x baseline compressed via base-10 log",
      scaleReadout: "BASE-10 RICHTER / DECIBEL COMPRESSION",
      baseLabel: "10",
      expLabel: "6",
      argLabel: "1,000,000",
      missingField: "y",
      answer: 6,
      answerDisplay: "6",
      faderStops: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      promptMode: "exp-to-log",
      hint: "b^y = x converts to log_b(x) = y. Count the zeros in 1,000,000."
    },
    {
      id: "conv-2-5",
      kind: "converter",
      tier: 1,
      title: "OCTAVE HARMONIC GAIN",
      telemetryLabel: "Acoustic frequency multiplier 32x baseline compressed via base-2 log",
      scaleReadout: "BASE-2 OCTAVE HARMONIC SCALE",
      baseLabel: "2",
      expLabel: "5",
      argLabel: "32",
      missingField: "y",
      answer: 5,
      answerDisplay: "5",
      faderStops: [1, 2, 3, 4, 5, 6, 7, 8],
      promptMode: "exp-to-log",
      hint: "Ask: 2 raised to what power equals 32? (2x2x2x2x2 = 32)."
    },
    {
      id: "conv-10-9",
      kind: "converter",
      tier: 1,
      title: "BILLION-FOLD ACOUSTIC RANGE",
      telemetryLabel: "Jet turbine energy 10^9x threshold compressed to decibel dial",
      scaleReadout: "BILLION-FOLD ACOUSTIC INTENSITY RATIO",
      baseLabel: "10",
      expLabel: "9",
      argLabel: "10^9",
      missingField: "y",
      answer: 9,
      answerDisplay: "9",
      faderStops: [3, 4, 5, 6, 7, 8, 9, 10, 12],
      promptMode: "exp-to-log",
      hint: "log_10(10^9) extracts the exponent directly: 9."
    },
    {
      id: "conv-ln-4",
      kind: "converter",
      tier: 2,
      title: "NATURAL DAMPING CONSTANT",
      telemetryLabel: "Seismometer coil decay factor e^4 converted to natural log (ln)",
      scaleReadout: "NATURAL LOGARITHM (BASE e) DAMPING",
      baseLabel: "e",
      expLabel: "4",
      argLabel: "e^4",
      missingField: "y",
      answer: 4,
      answerDisplay: "4",
      faderStops: [0, 1, 2, 3, 4, 5, 6, 7],
      promptMode: "exp-to-log",
      hint: "Natural log ln(x) is log base e, so ln(e^y) = y."
    },
    {
      id: "conv-log-to-exp-2",
      kind: "converter",
      tier: 2,
      title: "BIT-DEPTH DYNAMIC RANGE",
      telemetryLabel: "Convert log_2(x) = 8 back to raw linear signal levels",
      scaleReadout: "8-BIT DIGITAL AUDIO DYNAMIC RANGE",
      baseLabel: "2",
      expLabel: "8",
      argLabel: "256",
      missingField: "x",
      answer: 256,
      answerDisplay: "256",
      faderStops: [16, 32, 64, 128, 256, 512, 1024],
      promptMode: "log-to-exp",
      hint: "log_2(x) = 8 means x = 2^8 = 256."
    },
    {
      id: "conv-10-neg2",
      kind: "converter",
      tier: 2,
      title: "SUB-THRESHOLD ATTENUATION",
      telemetryLabel: "Micro-tremor at 0.01x reference intensity (-20 dB pad)",
      scaleReadout: "NEGATIVE EXPONENT ATTENUATION BUS",
      baseLabel: "10",
      expLabel: "-2",
      argLabel: "0.01",
      missingField: "y",
      answer: -2,
      answerDisplay: "-2",
      faderStops: [-4, -3, -2, -1, 0, 1, 2, 3],
      promptMode: "exp-to-log",
      hint: "0.01 = 1/100 = 10^(-2), so log_10(0.01) = -2."
    },
    {
      id: "conv-base-find",
      kind: "converter",
      tier: 3,
      title: "UNKNOWN SENSOR BASE",
      telemetryLabel: "Identify the logarithmic base b where log_b(81) = 4",
      scaleReadout: "CALIBRATE UNKNOWN LOGARITHMIC BASE",
      baseLabel: "3",
      expLabel: "4",
      argLabel: "81",
      missingField: "b",
      answer: 3,
      answerDisplay: "3",
      faderStops: [2, 3, 4, 5, 6, 8, 9, 10],
      promptMode: "log-to-exp",
      hint: "Rewrite log_b(81) = 4 as b^4 = 81. Since 3^4 = 81, b = 3."
    },
    {
      id: "conv-ln-base",
      kind: "converter",
      tier: 3,
      title: "EULER DECAY CALIBRATION",
      telemetryLabel: "Match the base of natural logarithm ln(x) = 3",
      scaleReadout: "NATURAL LOG BASE IDENTIFICATION",
      baseLabel: "e",
      expLabel: "3",
      argLabel: "x",
      missingField: "b",
      answer: "e",
      answerDisplay: "e",
      faderStops: [2, "e", 3, 5, 10],
      promptMode: "log-to-exp",
      hint: "The natural logarithm ln(x) always uses Euler's number e as its base."
    },
    {
      id: "conv-2-neg3",
      kind: "converter",
      tier: 3,
      title: "FRACTIONAL GAIN REDUCTION",
      telemetryLabel: "Signal attenuated to 1/8 of full power on a base-2 bus",
      scaleReadout: "FRACTIONAL POWER ATTENUATION",
      baseLabel: "2",
      expLabel: "-3",
      argLabel: "1/8",
      missingField: "y",
      answer: -3,
      answerDisplay: "-3",
      faderStops: [-5, -4, -3, -2, -1, 0, 1, 2],
      promptMode: "exp-to-log",
      hint: "1/8 = 1/(2^3) = 2^(-3), so log_2(1/8) = -3."
    }
  ];
  var MIXER_CHALLENGES = [
    {
      id: "mix-expand-prod",
      kind: "mixer",
      tier: 1,
      title: "CHANNEL SPLIT: PRODUCT & POWER",
      mode: "expand",
      lawTag: "PRODUCT LAW",
      baseDisplay: "10",
      targetHtml: "log<sub>10</sub>(x<sup>3</sup> &middot; y<sup>2</sup>)",
      instruction: "EXPAND: Slide channel faders to match the signed coefficients.",
      channels: [
        { id: "x", symbol: "x", label: "CH 1 (x)", targetCoeff: 3, targetRouting: "num", initialCoeff: 0, initialRouting: "num" },
        { id: "y", symbol: "y", label: "CH 2 (y)", targetCoeff: 2, targetRouting: "num", initialCoeff: 0, initialRouting: "num" },
        { id: "z", symbol: "z", label: "CH 3 (z)", targetCoeff: 0, targetRouting: "num", initialCoeff: 0, initialRouting: "num" }
      ],
      hint: "Product law splits multiplication into addition; power law brings exponents out front: 3 log(x) + 2 log(y)."
    },
    {
      id: "mix-expand-quot",
      kind: "mixer",
      tier: 1,
      title: "CHANNEL SPLIT: QUOTIENT BUS",
      mode: "expand",
      lawTag: "QUOTIENT LAW",
      baseDisplay: "2",
      targetHtml: 'log<sub>2</sub>(<span class="frac"><span class="frac-num">x<sup>2</sup></span><span class="frac-den">y<sup>3</sup></span></span>)',
      instruction: "EXPAND: Positive faders add logs; negative faders subtract denominator logs.",
      channels: [
        { id: "x", symbol: "x", label: "CH 1 (x)", targetCoeff: 2, targetRouting: "num", initialCoeff: 0, initialRouting: "num" },
        { id: "y", symbol: "y", label: "CH 2 (y)", targetCoeff: -3, targetRouting: "den", initialCoeff: 0, initialRouting: "num" },
        { id: "z", symbol: "z", label: "CH 3 (z)", targetCoeff: 0, targetRouting: "num", initialCoeff: 0, initialRouting: "num" }
      ],
      hint: "Quotient law subtracts the denominator: 2 log_2(x) - 3 log_2(y). Leave z at 0."
    },
    {
      id: "mix-condense-1",
      kind: "mixer",
      tier: 1,
      title: "MASTER BUS CONDENSE: 3-CHANNEL",
      mode: "condense",
      lawTag: "COMBINED LAWS",
      baseDisplay: "10",
      targetHtml: "2&middot;log(x) + log(y) &minus; 3&middot;log(z)",
      instruction: "CONDENSE: Set each channel exponent fader and route NUM (x) or DEN (/).",
      channels: [
        { id: "x", symbol: "x", label: "CH 1 (x)", targetCoeff: 2, targetRouting: "num", initialCoeff: 1, initialRouting: "num" },
        { id: "y", symbol: "y", label: "CH 2 (y)", targetCoeff: 1, targetRouting: "num", initialCoeff: 0, initialRouting: "num" },
        { id: "z", symbol: "z", label: "CH 3 (z)", targetCoeff: 3, targetRouting: "den", initialCoeff: 1, initialRouting: "num" }
      ],
      hint: "Added logs multiply in the numerator (x^2 y); subtracted logs divide in the denominator (z^3)."
    },
    {
      id: "mix-expand-ln",
      kind: "mixer",
      tier: 2,
      title: "NATURAL LOG FULL EXPANSION",
      mode: "expand",
      lawTag: "COMBINED LAWS",
      baseDisplay: "e",
      targetHtml: 'ln(<span class="frac"><span class="frac-num">x<sup>4</sup> &middot; y</span><span class="frac-den">z<sup>2</sup></span></span>)',
      instruction: "EXPAND: Set each channel fader to its signed ln coefficient.",
      channels: [
        { id: "x", symbol: "x", label: "CH 1 (x)", targetCoeff: 4, targetRouting: "num", initialCoeff: 0, initialRouting: "num" },
        { id: "y", symbol: "y", label: "CH 2 (y)", targetCoeff: 1, targetRouting: "num", initialCoeff: 0, initialRouting: "num" },
        { id: "z", symbol: "z", label: "CH 3 (z)", targetCoeff: -2, targetRouting: "den", initialCoeff: 0, initialRouting: "num" }
      ],
      hint: "ln(x^4 y / z^2) = 4 ln(x) + 1 ln(y) - 2 ln(z)."
    },
    {
      id: "mix-condense-2",
      kind: "mixer",
      tier: 2,
      title: "DUAL DENOMINATOR CONDENSE",
      mode: "condense",
      lawTag: "QUOTIENT LAW",
      baseDisplay: "2",
      targetHtml: "3&middot;log<sub>2</sub>(x) &minus; 2&middot;log<sub>2</sub>(y) &minus; log<sub>2</sub>(z)",
      instruction: "CONDENSE: Route subtracted channels to DEN (/) and dial exponents.",
      channels: [
        { id: "x", symbol: "x", label: "CH 1 (x)", targetCoeff: 3, targetRouting: "num", initialCoeff: 1, initialRouting: "num" },
        { id: "y", symbol: "y", label: "CH 2 (y)", targetCoeff: 2, targetRouting: "den", initialCoeff: 1, initialRouting: "num" },
        { id: "z", symbol: "z", label: "CH 3 (z)", targetCoeff: 1, targetRouting: "den", initialCoeff: 0, initialRouting: "num" }
      ],
      hint: "Both y and z are subtracted, so both go to the denominator: log_2(x^3 / (y^2 z))."
    },
    {
      id: "mix-expand-power",
      kind: "mixer",
      tier: 3,
      title: "NESTED POWER & QUOTIENT MIX",
      mode: "expand",
      lawTag: "POWER LAW",
      baseDisplay: "10",
      targetHtml: 'log<sub>10</sub>(<span class="frac"><span class="frac-num">y<sup>3</sup></span><span class="frac-den">x<sup>2</sup> &middot; z<sup>3</sup></span></span>)',
      instruction: "EXPAND: Watch which channels are in the denominator!",
      channels: [
        { id: "x", symbol: "x", label: "CH 1 (x)", targetCoeff: -2, targetRouting: "den", initialCoeff: 0, initialRouting: "num" },
        { id: "y", symbol: "y", label: "CH 2 (y)", targetCoeff: 3, targetRouting: "num", initialCoeff: 0, initialRouting: "num" },
        { id: "z", symbol: "z", label: "CH 3 (z)", targetCoeff: -3, targetRouting: "den", initialCoeff: 0, initialRouting: "num" }
      ],
      hint: "y^3 is in the numerator (+3), while x^2 (-2) and z^3 (-3) are in the denominator."
    },
    {
      id: "mix-condense-ln",
      kind: "mixer",
      tier: 3,
      title: "SEISMIC DECAY BUS CONDENSE",
      mode: "condense",
      lawTag: "COMBINED LAWS",
      baseDisplay: "e",
      targetHtml: "4&middot;ln(y) + 2&middot;ln(z) &minus; 2&middot;ln(x)",
      instruction: "CONDENSE: Match exponent magnitudes and NUM / DEN switches.",
      channels: [
        { id: "x", symbol: "x", label: "CH 1 (x)", targetCoeff: 2, targetRouting: "den", initialCoeff: 1, initialRouting: "num" },
        { id: "y", symbol: "y", label: "CH 2 (y)", targetCoeff: 4, targetRouting: "num", initialCoeff: 1, initialRouting: "num" },
        { id: "z", symbol: "z", label: "CH 3 (z)", targetCoeff: 2, targetRouting: "num", initialCoeff: 1, initialRouting: "num" }
      ],
      hint: "y^4 and z^2 multiply in NUM; x^2 divides in DEN -> ln(y^4 z^2 / x^2)."
    }
  ];
  var SOLVER_CHALLENGES = [
    {
      id: "sol-ext-1",
      kind: "solver",
      tier: 1,
      title: "DOMAIN FILTER: EXTRANEOUS TRAP",
      subType: "extraneous",
      telemetryLabel: "Condensed log_2(x) + log_2(x - 2) = 3  ->  x^2 - 2x - 8 = 0",
      equationHtml: "log<sub>2</sub>(x) + log<sub>2</sub>(x &minus; 2) = 3",
      instruction: "LOCK valid roots (all log arguments > 0) and DISCARD extraneous roots.",
      candidates: [
        { id: "c1", value: 4, display: "x = 4", isExtraneous: false, domainCheck: "args: 4 > 0 and 2 > 0" },
        { id: "c2", value: -2, display: "x = -2", isExtraneous: true, domainCheck: "args: -2 <= 0 (INVALID)" }
      ],
      hint: "Log arguments must be strictly positive (> 0). Plugging x = -2 into log_2(x) is undefined!"
    },
    {
      id: "sol-dir-1",
      kind: "solver",
      tier: 1,
      title: "EXPONENTIAL GROWTH CALIBRATION",
      subType: "direct",
      telemetryLabel: "Aftershock count doubles hourly: 2^(x + 1) = 32",
      equationHtml: "2<sup>x + 1</sup> = 32",
      instruction: "Solve for x using logarithms or matching bases.",
      answer: 4,
      faderStops: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      hint: "Since 32 = 2^5, set x + 1 = 5, which gives x = 4."
    },
    {
      id: "sol-ext-2",
      kind: "solver",
      tier: 2,
      title: "NATURAL LOG QUADRATIC FILTER",
      subType: "extraneous",
      telemetryLabel: "ln(x + 3) + ln(x - 1) = ln(5)  ->  x^2 + 2x - 8 = 0",
      equationHtml: "ln(x + 3) + ln(x &minus; 1) = ln(5)",
      instruction: "Test each candidate in BOTH ln(...) terms. Discard any arg <= 0.",
      candidates: [
        { id: "c1", value: 2, display: "x = 2", isExtraneous: false, domainCheck: "args: 5 > 0 and 1 > 0" },
        { id: "c2", value: -4, display: "x = -4", isExtraneous: true, domainCheck: "args: -1 <= 0, -5 <= 0" }
      ],
      hint: "At x = 2, (2+3)=5 and (2-1)=1 are positive. At x = -4, both arguments are negative!"
    },
    {
      id: "sol-dir-2",
      kind: "solver",
      tier: 2,
      title: "DECIBEL AMP EQUATION",
      subType: "direct",
      telemetryLabel: "Master amp stage: 3 &middot; 10^x = 3,000",
      equationHtml: "3 &middot; 10<sup>x</sup> = 3,000",
      instruction: "Isolate 10^x first, then apply log_10 to solve for x.",
      answer: 3,
      faderStops: [0, 1, 2, 3, 4, 5, 6],
      hint: "Divide both sides by 3 to get 10^x = 1,000, then x = log_10(1,000) = 3."
    },
    {
      id: "sol-ext-3",
      kind: "solver",
      tier: 2,
      title: "ZERO-ARGUMENT TRAP CHECK",
      subType: "extraneous",
      telemetryLabel: "log(x^2 - 9) = log(3x - 9)  ->  x^2 - 3x = 0",
      equationHtml: "log(x<sup>2</sup> &minus; 9) = log(3x &minus; 9)",
      instruction: "Check whether x = 0 or x = 3 makes an argument <= 0! (Both can be extraneous!)",
      candidates: [
        { id: "c1", value: 0, display: "x = 0", isExtraneous: true, domainCheck: "arg: 0 - 9 = -9 <= 0" },
        { id: "c2", value: 3, display: "x = 3", isExtraneous: true, domainCheck: "arg: 9 - 9 = 0 <= 0" }
      ],
      hint: "Watch out! log(0) is ALSO undefined. Both x = 0 (-9) and x = 3 (0) must be discarded!"
    },
    {
      id: "sol-dir-3",
      kind: "solver",
      tier: 3,
      title: "SEISMIC EQUATION SOLVER",
      subType: "direct",
      telemetryLabel: "Invert log_3(2x - 1) = 2 to find resonant frequency x",
      equationHtml: "log<sub>3</sub>(2x &minus; 1) = 2",
      instruction: "Convert to exponential form 3^2 = 2x - 1 and solve for x.",
      answer: 5,
      faderStops: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      hint: "3^2 = 9, so 2x - 1 = 9 -> 2x = 10 -> x = 5."
    },
    {
      id: "sol-ext-4",
      kind: "solver",
      tier: 3,
      title: "MULTI-CANDIDATE SEISMIC FILTER",
      subType: "extraneous",
      telemetryLabel: "log_10(x) + log_10(x - 3) = 1  ->  x^2 - 3x - 10 = 0",
      equationHtml: "log<sub>10</sub>(x) + log<sub>10</sub>(x &minus; 3) = 1",
      instruction: "Lock valid root(s) and discard extraneous negative-argument root(s).",
      candidates: [
        { id: "c1", value: -2, display: "x = -2", isExtraneous: true, domainCheck: "args: -2 <= 0, -5 <= 0" },
        { id: "c2", value: 5, display: "x = 5", isExtraneous: false, domainCheck: "args: 5 > 0, 2 > 0" },
        { id: "c3", value: 2, display: "x = 2", isExtraneous: true, domainCheck: "arg: 2 - 3 = -1 <= 0" }
      ],
      hint: "Only x = 5 satisfies both x > 0 and x - 3 > 0 (and 5 x 2 = 10 = 10^1)."
    },
    {
      id: "sol-dir-4",
      kind: "solver",
      tier: 3,
      title: "EULER ZERO-CROSSING SOLVER",
      subType: "direct",
      telemetryLabel: "ln(x - 4) = 0  ->  find calibrated offset x",
      equationHtml: "ln(x &minus; 4) = 0",
      instruction: "Use e^0 = 1 to solve for x.",
      answer: 5,
      faderStops: [1, 2, 3, 4, 5, 6, 7, 8],
      hint: "ln(x - 4) = 0 means x - 4 = e^0 = 1, so x = 5."
    }
  ];
  var SPIKE_OVERRIDES = [
    { base: "10", resultDisplay: "1,000", answer: 3, promptHtml: "10<sup>?</sup> = 1,000" },
    { base: "10", resultDisplay: "100", answer: 2, promptHtml: "10<sup>?</sup> = 100" },
    { base: "2", resultDisplay: "16", answer: 4, promptHtml: "2<sup>?</sup> = 16" },
    { base: "2", resultDisplay: "8", answer: 3, promptHtml: "2<sup>?</sup> = 8" },
    { base: "2", resultDisplay: "32", answer: 5, promptHtml: "2<sup>?</sup> = 32" },
    { base: "10", resultDisplay: "10,000", answer: 4, promptHtml: "10<sup>?</sup> = 10,000" },
    { base: "e", resultDisplay: "e<sup>5</sup>", answer: 5, promptHtml: "ln(e<sup>5</sup>) = ?" },
    { base: "3", resultDisplay: "27", answer: 3, promptHtml: "3<sup>?</sup> = 27" },
    { base: "10", resultDisplay: "1", answer: 0, promptHtml: "10<sup>?</sup> = 1" }
  ];
  function buildShiftDeck(shiftNumber) {
    const pick3 = (arr, offset) => {
      const out = [];
      for (let i = 0; i < 3; i++) {
        out.push(arr[(offset + i) % arr.length]);
      }
      return out;
    };
    const off = (shiftNumber - 1) * 3;
    return [
      ...pick3(CONVERTER_CHALLENGES, off),
      ...pick3(MIXER_CHALLENGES, off),
      ...pick3(SOLVER_CHALLENGES, off)
    ];
  }
  function getStationDeck(kind) {
    if (kind === "converter") return [...CONVERTER_CHALLENGES];
    if (kind === "mixer") return [...MIXER_CHALLENGES];
    return [...SOLVER_CHALLENGES];
  }
  function pickSpikeOverride(index) {
    return SPIKE_OVERRIDES[Math.abs(index) % SPIKE_OVERRIDES.length];
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    shiftsCompleted: 0,
    muted: false
  };
  var MAX_LIVES = 4;
  var DecibelLogConsoleApp = class {
    audio;
    renderer;
    screen = "title";
    mode = "shift";
    shift = 1;
    deck = buildShiftDeck(1);
    stageIndex = 0;
    score = 0;
    highScore = 0;
    bestStreak = 0;
    shiftsCompleted = 0;
    streak = 0;
    lives = MAX_LIVES;
    calibratedCount = 0;
    mistakes = 0;
    paused = false;
    spikeActive = false;
    spikeOverride = pickSpikeOverride(0);
    spikeCounter = 0;
    showHint = false;
    feedbackMsg = "";
    feedbackKind = "neutral";
    // Interactive station input states
    convInputStr = "";
    convFaderIndex = 0;
    mixerCoeffs = [0, 0, 0];
    mixerRoutings = ["num", "num", "num"];
    solverInputStr = "";
    solverFaderIndex = 0;
    // Map candidate id -> 'valid' | 'discard' | 'unset'
    solverCandidateChoices = {};
    solverRevealedChecks = {};
    telemetry = {
      time: 0,
      spikeActive: false,
      spikeFlash: 0,
      successFlash: 0,
      faderEnergy: 0.45,
      targetEnergy: 0.5,
      channelLevels: [0.35, 0.45, 0.3],
      paused: false
    };
    lastRafTime = 0;
    rafId = 0;
    unsubscribeAutoSave = null;
    // Cached DOM references
    hudShiftEl;
    hudScoreEl;
    hudStreakEl;
    hudLivesEl;
    muteBtn;
    modeButtons;
    studioShell;
    titleOverlay;
    gameOverOverlay;
    spikeBanner;
    spikePromptEl;
    spikeOptionsEl;
    stationBadgeEl;
    challengeTitleEl;
    telemetryTextEl;
    stageBodyEl;
    feedbackEl;
    hintBoxEl;
    constructor() {
      this.audio = new StudioAudio(false);
      const bgCanvas = document.getElementById("bgCanvas");
      const scopeCanvas = document.getElementById("scopeCanvas");
      this.renderer = new ConsoleRenderer(bgCanvas, scopeCanvas);
      this.bindDom();
      this.loadChallenge(this.deck[0]);
      this.hydrateSave();
      this.bindEvents();
      this.registerWindowHandle();
      this.syncHud();
      this.startLoop();
    }
    bindDom() {
      this.studioShell = document.getElementById("studioShell");
      this.hudShiftEl = document.getElementById("hudShift");
      this.hudScoreEl = document.getElementById("hudScore");
      this.hudStreakEl = document.getElementById("hudStreak");
      this.hudLivesEl = document.getElementById("hudLives");
      this.muteBtn = document.getElementById("muteBtn");
      this.modeButtons = document.querySelectorAll(".mode-tab");
      this.titleOverlay = document.getElementById("titleOverlay");
      this.gameOverOverlay = document.getElementById("gameOverOverlay");
      this.spikeBanner = document.getElementById("spikeBanner");
      this.spikePromptEl = document.getElementById("spikePrompt");
      this.spikeOptionsEl = document.getElementById("spikeOptions");
      this.stationBadgeEl = document.getElementById("stationBadge");
      this.challengeTitleEl = document.getElementById("challengeTitle");
      this.telemetryTextEl = document.getElementById("telemetryText");
      this.stageBodyEl = document.getElementById("stageBody");
      this.feedbackEl = document.getElementById("feedbackBar");
      this.hintBoxEl = document.getElementById("hintBox");
    }
    async hydrateSave() {
      try {
        const saved = await loadState("decibel_console_save", DEFAULT_SAVE);
        if (saved && typeof saved === "object") {
          this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
          this.bestStreak = Number.isFinite(saved.bestStreak) ? saved.bestStreak : 0;
          this.shiftsCompleted = Number.isFinite(saved.shiftsCompleted) ? saved.shiftsCompleted : 0;
          if (typeof saved.muted === "boolean") {
            this.audio.setMuted(saved.muted);
            this.updateMuteLabel();
          }
        }
      } catch {
      }
      const titleBest = document.getElementById("titleBestScore");
      if (titleBest) {
        titleBest.textContent = this.highScore > 0 ? `BEST: ${this.highScore}` : "STUDIO READY";
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          decibel_console_save: this.buildSaveData()
        }),
        { intervalMs: 12e3 }
      );
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.score),
        bestStreak: Math.max(this.bestStreak, this.streak),
        shiftsCompleted: this.shiftsCompleted,
        muted: this.audio.isMuted()
      };
    }
    persistSave() {
      this.highScore = Math.max(this.highScore, this.score);
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      void saveState("decibel_console_save", this.buildSaveData());
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      const startBtn = document.getElementById("startShiftBtn");
      startBtn?.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playSwitchToggle(true);
        this.startShift("shift");
      });
      document.querySelectorAll(".title-station-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          this.audio.playSwitchToggle(true);
          const m = btn.dataset.mode || "shift";
          this.startShift(m);
        });
      });
      const restartBtn = document.getElementById("restartShiftBtn");
      restartBtn?.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playSwitchToggle(true);
        this.startShift(this.mode);
      });
      const nextShiftBtn = document.getElementById("nextShiftBtn");
      nextShiftBtn?.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playSwitchToggle(true);
        this.shift += 1;
        this.startShift(this.mode, true);
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.updateMuteLabel();
        if (!muted) {
          void this.audio.unlockAndStartBgm();
        }
        this.persistSave();
      });
      this.modeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          this.audio.playSwitchToggle(true);
          const m = btn.dataset.mode || "shift";
          this.selectMode(m);
        });
      });
      const hintBtn = document.getElementById("hintBtn");
      hintBtn?.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playKeyPress();
        this.showHint = !this.showHint;
        this.renderHintBox();
      });
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    }
    updateMuteLabel() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.muteBtn.classList.toggle("is-muted", muted);
    }
    handleKeyDown(e) {
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void this.audio.unlockAndStartBgm();
          this.startShift("shift");
        }
        return;
      }
      if (this.screen === "gameover") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.startShift(this.mode);
        }
        return;
      }
      if (this.spikeActive) {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          this.attemptSpikeOverride(Number(e.key));
        }
        return;
      }
      const ch = this.currentChallenge();
      if (ch.kind === "converter" || ch.kind === "solver" && ch.subType === "direct") {
        if (e.key === "Enter") {
          e.preventDefault();
          this.submitCurrentChallenge();
        } else if (e.key === "Backspace") {
          e.preventDefault();
          this.backspaceInput();
        } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          this.nudgePrimaryFader(1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          this.nudgePrimaryFader(-1);
        } else if (/^[0-9\-eE]$/.test(e.key)) {
          e.preventDefault();
          this.appendInputChar(e.key.toLowerCase());
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        this.submitCurrentChallenge();
      }
    }
    startShift(mode = "shift", keepProgress = false) {
      this.mode = mode;
      this.screen = "playing";
      this.spikeActive = false;
      this.audio.stopSpikeSiren();
      this.spikeBanner.classList.add("hidden");
      this.stageBodyEl.classList.remove("hidden");
      this.titleOverlay.classList.add("hidden");
      this.gameOverOverlay.classList.add("hidden");
      this.studioShell.classList.remove("hidden");
      if (!keepProgress) {
        this.shift = 1;
        this.score = 0;
        this.streak = 0;
        this.lives = MAX_LIVES;
        this.calibratedCount = 0;
        this.mistakes = 0;
      } else {
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
      }
      this.deck = mode === "shift" ? buildShiftDeck(this.shift) : getStationDeck(mode);
      this.stageIndex = 0;
      this.loadChallenge(this.deck[0]);
      this.syncHud();
      this.renderer.resize();
    }
    selectMode(mode) {
      this.mode = mode;
      this.spikeActive = false;
      this.audio.stopSpikeSiren();
      this.spikeBanner.classList.add("hidden");
      this.stageBodyEl.classList.remove("hidden");
      if (this.screen !== "playing") {
        this.startShift(mode);
        return;
      }
      this.deck = mode === "shift" ? buildShiftDeck(this.shift) : getStationDeck(mode);
      this.stageIndex = 0;
      this.loadChallenge(this.deck[0]);
      this.syncHud();
    }
    currentChallenge() {
      return this.deck[this.stageIndex % this.deck.length];
    }
    loadChallenge(ch) {
      this.showHint = false;
      this.feedbackMsg = "";
      this.feedbackKind = "neutral";
      if (ch.kind === "converter") {
        this.convFaderIndex = 0;
        this.convInputStr = String(ch.faderStops[0]);
        this.telemetry.faderEnergy = 0.25;
      } else if (ch.kind === "mixer") {
        this.mixerCoeffs = ch.channels.map((c) => c.initialCoeff);
        this.mixerRoutings = ch.channels.map((c) => c.initialRouting);
        this.updateMixerTelemetry();
      } else if (ch.kind === "solver") {
        if (ch.subType === "direct" && ch.faderStops) {
          this.solverFaderIndex = 0;
          this.solverInputStr = String(ch.faderStops[0]);
          this.telemetry.faderEnergy = 0.3;
        } else if (ch.candidates) {
          this.solverCandidateChoices = {};
          this.solverRevealedChecks = {};
          for (const c of ch.candidates) {
            this.solverCandidateChoices[c.id] = "unset";
            this.solverRevealedChecks[c.id] = false;
          }
          this.telemetry.faderEnergy = 0.45;
        }
      }
      this.renderChallenge();
      this.renderHintBox();
      this.renderFeedback();
      this.syncHud();
    }
    syncHud() {
      const ch = this.currentChallenge();
      const shiftLabel = this.mode === "shift" ? `SHIFT ${this.shift} \u2022 ${this.stageIndex + 1}/${this.deck.length}` : `${ch.kind.toUpperCase()} \u2022 ${this.stageIndex + 1}/${this.deck.length}`;
      this.hudShiftEl.textContent = shiftLabel;
      this.hudScoreEl.textContent = String(this.score);
      this.hudStreakEl.textContent = `${this.streak}x`;
      this.hudLivesEl.innerHTML = Array.from(
        { length: MAX_LIVES },
        (_, i) => `<span class="life-led ${i < this.lives ? "on" : "off"}"></span>`
      ).join("");
      this.modeButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === this.mode);
      });
    }
    renderHintBox() {
      const ch = this.currentChallenge();
      if (this.showHint) {
        this.hintBoxEl.textContent = `STUDIO TIP: ${ch.hint}`;
        this.hintBoxEl.classList.remove("hidden");
      } else {
        this.hintBoxEl.classList.add("hidden");
      }
    }
    renderFeedback() {
      this.feedbackEl.textContent = this.feedbackMsg || "ADJUST CONSOLE FADERS & PRESS CALIBRATE";
      this.feedbackEl.className = `feedback-bar ${this.feedbackKind}`;
    }
    renderChallenge() {
      const ch = this.currentChallenge();
      const badgeMap = {
        converter: "STATION 01 // SCALE-COMPRESSION CONVERTER",
        mixer: "STATION 02 // CHANNEL LAW MIXER",
        solver: "STATION 03 // SEISMIC & GROWTH SOLVER"
      };
      this.stationBadgeEl.textContent = badgeMap[ch.kind];
      this.challengeTitleEl.textContent = ch.title;
      if (ch.kind === "converter") {
        this.telemetryTextEl.textContent = ch.telemetryLabel;
        this.renderConverterUi(ch);
      } else if (ch.kind === "mixer") {
        this.telemetryTextEl.textContent = `${ch.lawTag} \u2014 ${ch.instruction}`;
        this.renderMixerUi(ch);
      } else {
        this.telemetryTextEl.textContent = ch.telemetryLabel;
        this.renderSolverUi(ch);
      }
    }
    renderConverterUi(ch) {
      const val = this.convInputStr || "?";
      const bExp = ch.missingField === "b" ? `<span class="slot-missing">${val}</span>` : ch.baseLabel;
      const yExp = ch.missingField === "y" ? `<span class="slot-missing">${val}</span>` : ch.expLabel;
      const xExp = ch.missingField === "x" ? `<span class="slot-missing">${val}</span>` : ch.argLabel;
      const expForm = `${bExp}<sup>${yExp}</sup> = ${xExp}`;
      const logForm = ch.baseLabel === "e" && ch.missingField !== "b" ? `ln(${xExp}) = ${yExp}` : `log<sub>${bExp}</sub>(${xExp}) = ${yExp}`;
      const leftExpr = ch.promptMode === "exp-to-log" ? expForm : logForm;
      const rightExpr = ch.promptMode === "exp-to-log" ? logForm : expForm;
      const dirLabel = ch.promptMode === "exp-to-log" ? "EXP -> LOG COMPRESSION" : "LOG -> EXP EXPANSION";
      const stopsHtml = ch.faderStops.map(
        (s, idx) => `<button type="button" class="fader-stop-btn ${idx === this.convFaderIndex ? "active" : ""}" data-stop-idx="${idx}">${s}</button>`
      ).join("");
      const pct = ch.faderStops.length > 1 ? this.convFaderIndex / (ch.faderStops.length - 1) * 100 : 50;
      this.stageBodyEl.innerHTML = `
      <div class="converter-layout">
        <div class="oled-bridge">
          <div class="bridge-tag">${dirLabel} &nbsp;|&nbsp; ${ch.scaleReadout}</div>
          <div class="bridge-equations">
            <div class="eq-pill">${leftExpr}</div>
            <div class="eq-arrow">&hArr;</div>
            <div class="eq-pill active-target">${rightExpr}</div>
          </div>
        </div>

        <div class="converter-controls">
          <div class="h-fader-panel">
            <div class="fader-header">
              <span>LOG SCALE FADER (${ch.missingField.toUpperCase()})</span>
              <span class="fader-readout" id="convReadout">${val}</span>
            </div>
            <div class="h-fader-track" id="convFaderTrack" role="slider" aria-label="Logarithm scale fader">
              <div class="h-fader-groove"></div>
              <div class="h-fader-fill" style="width:${pct}%"></div>
              <div class="h-fader-thumb" id="convFaderThumb" style="left:${pct}%">
                <div class="thumb-line"></div>
              </div>
            </div>
            <div class="fader-stops">${stopsHtml}</div>
          </div>

          <div class="keypad-panel">
            <div class="keypad-grid">
              ${["1", "2", "3", "4", "5", "6", "7", "8", "9", "-", "0", "e"].map((k) => `<button type="button" class="key-btn" data-key="${k}">${k}</button>`).join("")}
            </div>
            <div class="keypad-actions">
              <button type="button" class="action-btn secondary" id="clearKeyBtn">CLR</button>
              <button type="button" class="action-btn primary" id="calibrateBtn">CALIBRATE</button>
            </div>
          </div>
        </div>
      </div>
    `;
      const track = document.getElementById("convFaderTrack");
      const setFromClientX = (clientX) => {
        const rect = track.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
        const idx = Math.round(ratio * (ch.faderStops.length - 1));
        if (idx !== this.convFaderIndex) {
          this.convFaderIndex = idx;
          this.convInputStr = String(ch.faderStops[idx]);
          this.telemetry.faderEnergy = 0.2 + ratio * 0.72;
          this.audio.playFaderClick(ratio);
          this.renderConverterUi(ch);
        }
      };
      track.addEventListener("pointerdown", (e) => {
        void this.audio.unlockAndStartBgm();
        track.setPointerCapture(e.pointerId);
        setFromClientX(e.clientX);
      });
      track.addEventListener("pointermove", (e) => {
        if (e.buttons > 0 || e.pressure > 0) {
          setFromClientX(e.clientX);
        }
      });
      this.stageBodyEl.querySelectorAll(".fader-stop-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          const idx = Number(btn.dataset.stopIdx);
          this.convFaderIndex = idx;
          this.convInputStr = String(ch.faderStops[idx]);
          const ratio = ch.faderStops.length > 1 ? idx / (ch.faderStops.length - 1) : 0.5;
          this.telemetry.faderEnergy = 0.2 + ratio * 0.72;
          this.audio.playFaderClick(ratio);
          this.renderConverterUi(ch);
        });
      });
      this.stageBodyEl.querySelectorAll(".key-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          const k = btn.dataset.key || "";
          this.appendInputChar(k);
        });
      });
      document.getElementById("clearKeyBtn")?.addEventListener("click", () => {
        this.audio.playKeyPress();
        this.convInputStr = "";
        this.renderConverterUi(ch);
      });
      document.getElementById("calibrateBtn")?.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.submitCurrentChallenge();
      });
    }
    renderMixerUi(ch) {
      const minC = ch.mode === "expand" ? -4 : 0;
      const maxC = 4;
      const previewHtml = this.buildMixerPreviewHtml(ch);
      const stripsHtml = ch.channels.map((chan, i) => {
        const coeff = this.mixerCoeffs[i];
        const routing = this.mixerRoutings[i];
        const norm = (coeff - minC) / (maxC - minC);
        const bottomPct = norm * 100;
        const ledLevel = Math.min(100, Math.abs(coeff) / 4 * 100);
        const signedDisplay = ch.mode === "expand" ? coeff > 0 ? `+${coeff}` : `${coeff}` : `^${coeff}`;
        const routingHtml = ch.mode === "condense" ? `
              <div class="routing-switch">
                <button type="button" class="route-btn ${routing === "num" ? "active-num" : ""}" data-ch="${i}" data-route="num">NUM &times;</button>
                <button type="button" class="route-btn ${routing === "den" ? "active-den" : ""}" data-ch="${i}" data-route="den">DEN &divide;</button>
              </div>
            ` : `<div class="strip-sign-badge ${coeff > 0 ? "pos" : coeff < 0 ? "neg" : "zero"}">${coeff > 0 ? "+ ADD" : coeff < 0 ? "- SUB" : "MUTED"}</div>`;
        return `
          <div class="channel-strip">
            <div class="strip-header">
              <span class="strip-name">${chan.label}</span>
              <span class="strip-val">${signedDisplay}</span>
            </div>
            <div class="strip-body">
              <div class="strip-led-bar">
                <div class="strip-led-fill ${coeff < 0 || routing === "den" ? "amber" : "green"}" style="height:${ledLevel}%"></div>
              </div>
              <div class="v-fader-track" data-vtrack="${i}">
                <div class="v-fader-groove"></div>
                <div class="v-fader-thumb" style="bottom: calc(${bottomPct}% - 12px)">
                  <div class="v-thumb-line"></div>
                </div>
              </div>
              <div class="strip-nudges">
                <button type="button" class="nudge-btn" data-nudge-ch="${i}" data-delta="1">+</button>
                <button type="button" class="nudge-btn" data-nudge-ch="${i}" data-delta="-1">&minus;</button>
              </div>
            </div>
            ${routingHtml}
          </div>
        `;
      }).join("");
      this.stageBodyEl.innerHTML = `
      <div class="mixer-layout">
        <div class="mixer-bus-row">
          <div class="bus-oled">
            <div class="bus-label">TARGET MASTER BUS (${ch.mode.toUpperCase()})</div>
            <div class="bus-expr">${ch.targetHtml}</div>
          </div>
          <div class="bus-oled live">
            <div class="bus-label">YOUR CONSOLE OUTPUT</div>
            <div class="bus-expr">${previewHtml}</div>
          </div>
        </div>

        <div class="mixer-desk-row">
          <div class="channel-strips">${stripsHtml}</div>
          <div class="mixer-master-col">
            <div class="law-card">
              <div class="law-title">${ch.lawTag}</div>
              <div class="law-formula">log(AB) = log A + log B</div>
              <div class="law-formula">log(A/B) = log A &minus; log B</div>
              <div class="law-formula">log(A<sup>k</sup>) = k&middot;log A</div>
            </div>
            <button type="button" class="action-btn primary master-cal-btn" id="calibrateBtn">CALIBRATE MIX</button>
          </div>
        </div>
      </div>
    `;
      this.stageBodyEl.querySelectorAll(".v-fader-track").forEach((track) => {
        const idx = Number(track.dataset.vtrack);
        const updateFromY = (clientY) => {
          const rect = track.getBoundingClientRect();
          const ratio = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
          const val = Math.round(minC + ratio * (maxC - minC));
          if (val !== this.mixerCoeffs[idx]) {
            this.mixerCoeffs[idx] = val;
            this.updateMixerTelemetry();
            this.audio.playFaderClick(ratio);
            this.renderMixerUi(ch);
          }
        };
        track.addEventListener("pointerdown", (e) => {
          void this.audio.unlockAndStartBgm();
          track.setPointerCapture(e.pointerId);
          updateFromY(e.clientY);
        });
        track.addEventListener("pointermove", (e) => {
          if (e.buttons > 0 || e.pressure > 0) {
            updateFromY(e.clientY);
          }
        });
      });
      this.stageBodyEl.querySelectorAll(".nudge-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          const idx = Number(btn.dataset.nudgeCh);
          const delta = Number(btn.dataset.delta);
          const next = Math.max(minC, Math.min(maxC, this.mixerCoeffs[idx] + delta));
          if (next !== this.mixerCoeffs[idx]) {
            this.mixerCoeffs[idx] = next;
            this.updateMixerTelemetry();
            this.audio.playFaderClick((next - minC) / (maxC - minC));
            this.renderMixerUi(ch);
          }
        });
      });
      this.stageBodyEl.querySelectorAll(".route-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          const idx = Number(btn.dataset.ch);
          const route = btn.dataset.route;
          if (this.mixerRoutings[idx] !== route) {
            this.mixerRoutings[idx] = route;
            this.audio.playSwitchToggle(route === "num");
            this.renderMixerUi(ch);
          }
        });
      });
      document.getElementById("calibrateBtn")?.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.submitCurrentChallenge();
      });
    }
    buildMixerPreviewHtml(ch) {
      const logFn = ch.baseDisplay === "e" ? "ln" : `log<sub>${ch.baseDisplay}</sub>`;
      if (ch.mode === "expand") {
        const terms = [];
        ch.channels.forEach((c, i) => {
          const k = this.mixerCoeffs[i];
          if (k === 0) return;
          const absK = Math.abs(k);
          const coeffStr = absK === 1 ? "" : `${absK}&middot;`;
          const body = `${coeffStr}${logFn}(${c.symbol})`;
          if (terms.length === 0) {
            terms.push(k < 0 ? `&minus;${body}` : body);
          } else {
            terms.push(k < 0 ? ` &minus; ${body}` : ` + ${body}`);
          }
        });
        return terms.length > 0 ? terms.join("") : "0 (SLIDE CHANNELS)";
      }
      const numParts = [];
      const denParts = [];
      ch.channels.forEach((c, i) => {
        const k = this.mixerCoeffs[i];
        if (k <= 0) return;
        const factor = k === 1 ? c.symbol : `${c.symbol}<sup>${k}</sup>`;
        if (this.mixerRoutings[i] === "num") numParts.push(factor);
        else denParts.push(factor);
      });
      if (numParts.length === 0 && denParts.length === 0) {
        return `${logFn}(1)`;
      }
      const numStr = numParts.length > 0 ? numParts.join("&middot;") : "1";
      if (denParts.length === 0) {
        return `${logFn}(${numStr})`;
      }
      const denStr = denParts.join("&middot;");
      return `${logFn}(<span class="frac"><span class="frac-num">${numStr}</span><span class="frac-den">${denStr}</span></span>)`;
    }
    renderSolverUi(ch) {
      if (ch.subType === "extraneous" && ch.candidates) {
        const cardsHtml = ch.candidates.map((c) => {
          const choice = this.solverCandidateChoices[c.id] || "unset";
          const checked = this.solverRevealedChecks[c.id];
          return `
            <div class="candidate-card ${choice === "valid" ? "is-valid" : choice === "discard" ? "is-discard" : ""}">
              <div class="cand-top">
                <span class="cand-val">${c.display}</span>
                <button type="button" class="domain-probe-btn" data-probe="${c.id}">
                  ${checked ? "PROBED" : "TEST DOMAIN"}
                </button>
              </div>
              <div class="cand-domain ${checked ? "revealed" : ""}">
                ${checked ? c.domainCheck : "Check if all log args > 0"}
              </div>
              <div class="cand-switches">
                <button type="button" class="cand-btn valid-btn ${choice === "valid" ? "active" : ""}" data-cand="${c.id}" data-choice="valid">
                  LOCK VALID
                </button>
                <button type="button" class="cand-btn discard-btn ${choice === "discard" ? "active" : ""}" data-cand="${c.id}" data-choice="discard">
                  DISCARD EXTRANEOUS
                </button>
              </div>
            </div>
          `;
        }).join("");
        this.stageBodyEl.innerHTML = `
        <div class="solver-layout">
          <div class="oled-bridge">
            <div class="bridge-tag">DOMAIN SAFETY CHECK // DISCARD ANY ARGUMENT &le; 0</div>
            <div class="solver-eq-main">${ch.equationHtml}</div>
          </div>
          <div class="candidates-row">${cardsHtml}</div>
          <div class="solver-footer-row">
            <span class="solver-note">${ch.instruction}</span>
            <button type="button" class="action-btn primary" id="calibrateBtn">CALIBRATE FILTER</button>
          </div>
        </div>
      `;
        this.stageBodyEl.querySelectorAll(".domain-probe-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            void this.audio.unlockAndStartBgm();
            const cid = btn.dataset.probe;
            this.solverRevealedChecks[cid] = true;
            this.audio.playKeyPress();
            this.renderSolverUi(ch);
          });
        });
        this.stageBodyEl.querySelectorAll(".cand-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            void this.audio.unlockAndStartBgm();
            const cid = btn.dataset.cand;
            const choice = btn.dataset.choice;
            this.solverCandidateChoices[cid] = choice;
            if (choice === "discard") {
              this.audio.playDiscardSnap();
            } else {
              this.audio.playSwitchToggle(true);
            }
            this.renderSolverUi(ch);
          });
        });
        document.getElementById("calibrateBtn")?.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          this.submitCurrentChallenge();
        });
        return;
      }
      const stops = ch.faderStops || [0, 1, 2, 3, 4, 5, 6, 7, 8];
      const val = this.solverInputStr || "?";
      const pct = stops.length > 1 ? this.solverFaderIndex / (stops.length - 1) * 100 : 50;
      const stopsHtml = stops.map(
        (s, idx) => `<button type="button" class="fader-stop-btn ${idx === this.solverFaderIndex ? "active" : ""}" data-stop-idx="${idx}">${s}</button>`
      ).join("");
      this.stageBodyEl.innerHTML = `
      <div class="converter-layout">
        <div class="oled-bridge">
          <div class="bridge-tag">SOLVE FOR x // ${ch.instruction}</div>
          <div class="solver-eq-main">${ch.equationHtml} &nbsp;&nbsp;&rArr;&nbsp;&nbsp; x = <span class="slot-missing">${val}</span></div>
        </div>

        <div class="converter-controls">
          <div class="h-fader-panel">
            <div class="fader-header">
              <span>SOLUTION FADER (x)</span>
              <span class="fader-readout">${val}</span>
            </div>
            <div class="h-fader-track" id="solverFaderTrack">
              <div class="h-fader-groove"></div>
              <div class="h-fader-fill" style="width:${pct}%"></div>
              <div class="h-fader-thumb" style="left:${pct}%">
                <div class="thumb-line"></div>
              </div>
            </div>
            <div class="fader-stops">${stopsHtml}</div>
          </div>

          <div class="keypad-panel">
            <div class="keypad-grid">
              ${["1", "2", "3", "4", "5", "6", "7", "8", "9", "-", "0", "."].map((k) => `<button type="button" class="key-btn" data-key="${k}">${k}</button>`).join("")}
            </div>
            <div class="keypad-actions">
              <button type="button" class="action-btn secondary" id="clearKeyBtn">CLR</button>
              <button type="button" class="action-btn primary" id="calibrateBtn">CALIBRATE</button>
            </div>
          </div>
        </div>
      </div>
    `;
      const track = document.getElementById("solverFaderTrack");
      const setFromClientX = (clientX) => {
        const rect = track.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
        const idx = Math.round(ratio * (stops.length - 1));
        if (idx !== this.solverFaderIndex) {
          this.solverFaderIndex = idx;
          this.solverInputStr = String(stops[idx]);
          this.telemetry.faderEnergy = 0.25 + ratio * 0.7;
          this.audio.playFaderClick(ratio);
          this.renderSolverUi(ch);
        }
      };
      track.addEventListener("pointerdown", (e) => {
        void this.audio.unlockAndStartBgm();
        track.setPointerCapture(e.pointerId);
        setFromClientX(e.clientX);
      });
      track.addEventListener("pointermove", (e) => {
        if (e.buttons > 0 || e.pressure > 0) setFromClientX(e.clientX);
      });
      this.stageBodyEl.querySelectorAll(".fader-stop-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          const idx = Number(btn.dataset.stopIdx);
          this.solverFaderIndex = idx;
          this.solverInputStr = String(stops[idx]);
          const ratio = stops.length > 1 ? idx / (stops.length - 1) : 0.5;
          this.telemetry.faderEnergy = 0.25 + ratio * 0.7;
          this.audio.playFaderClick(ratio);
          this.renderSolverUi(ch);
        });
      });
      this.stageBodyEl.querySelectorAll(".key-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          void this.audio.unlockAndStartBgm();
          this.appendInputChar(btn.dataset.key || "");
        });
      });
      document.getElementById("clearKeyBtn")?.addEventListener("click", () => {
        this.audio.playKeyPress();
        this.solverInputStr = "";
        this.renderSolverUi(ch);
      });
      document.getElementById("calibrateBtn")?.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.submitCurrentChallenge();
      });
    }
    appendInputChar(char) {
      const ch = this.currentChallenge();
      this.audio.playKeyPress();
      if (ch.kind === "converter") {
        if (char === "e") {
          this.convInputStr = "e";
        } else if (char === "-") {
          this.convInputStr = this.convInputStr.startsWith("-") ? this.convInputStr.slice(1) : `-${this.convInputStr.replace(/^e$/, "")}`;
        } else {
          const cleaned = this.convInputStr === "e" ? "" : this.convInputStr;
          if (cleaned.length < 7) {
            this.convInputStr = cleaned + char;
          }
        }
        this.renderConverterUi(ch);
      } else if (ch.kind === "solver" && ch.subType === "direct") {
        if (char === "-") {
          this.solverInputStr = this.solverInputStr.startsWith("-") ? this.solverInputStr.slice(1) : `-${this.solverInputStr}`;
        } else if (this.solverInputStr.length < 6) {
          this.solverInputStr += char;
        }
        this.renderSolverUi(ch);
      }
    }
    backspaceInput() {
      const ch = this.currentChallenge();
      this.audio.playKeyPress();
      if (ch.kind === "converter") {
        this.convInputStr = this.convInputStr.slice(0, -1);
        this.renderConverterUi(ch);
      } else if (ch.kind === "solver" && ch.subType === "direct") {
        this.solverInputStr = this.solverInputStr.slice(0, -1);
        this.renderSolverUi(ch);
      }
    }
    nudgePrimaryFader(delta) {
      const ch = this.currentChallenge();
      if (ch.kind === "converter") {
        const next = Math.max(0, Math.min(ch.faderStops.length - 1, this.convFaderIndex + delta));
        if (next !== this.convFaderIndex) {
          this.convFaderIndex = next;
          this.convInputStr = String(ch.faderStops[next]);
          this.audio.playFaderClick(next / Math.max(1, ch.faderStops.length - 1));
          this.renderConverterUi(ch);
        }
      } else if (ch.kind === "solver" && ch.subType === "direct" && ch.faderStops) {
        const next = Math.max(0, Math.min(ch.faderStops.length - 1, this.solverFaderIndex + delta));
        if (next !== this.solverFaderIndex) {
          this.solverFaderIndex = next;
          this.solverInputStr = String(ch.faderStops[next]);
          this.audio.playFaderClick(next / Math.max(1, ch.faderStops.length - 1));
          this.renderSolverUi(ch);
        }
      }
    }
    updateMixerTelemetry() {
      const levels = [
        Math.min(1, Math.abs(this.mixerCoeffs[0] || 0) / 4 + 0.15),
        Math.min(1, Math.abs(this.mixerCoeffs[1] || 0) / 4 + 0.15),
        Math.min(1, Math.abs(this.mixerCoeffs[2] || 0) / 4 + 0.15)
      ];
      this.telemetry.channelLevels = levels;
      this.telemetry.faderEnergy = (levels[0] + levels[1] + levels[2]) / 3;
    }
    submitCurrentChallenge() {
      if (this.screen !== "playing" || this.spikeActive) return;
      const ch = this.currentChallenge();
      let isCorrect = false;
      if (ch.kind === "converter") {
        const raw = this.convInputStr.trim().toLowerCase();
        if (ch.answer === "e") {
          isCorrect = raw === "e";
        } else {
          const parsed = Number(raw);
          isCorrect = raw.length > 0 && Number.isFinite(parsed) && Math.abs(parsed - ch.answer) < 1e-6;
        }
      } else if (ch.kind === "mixer") {
        isCorrect = ch.channels.every((spec, idx) => {
          const coeffOk = this.mixerCoeffs[idx] === spec.targetCoeff;
          if (ch.mode === "expand") return coeffOk;
          return coeffOk && (spec.targetCoeff === 0 || this.mixerRoutings[idx] === spec.targetRouting);
        });
      } else if (ch.kind === "solver") {
        if (ch.subType === "extraneous" && ch.candidates) {
          isCorrect = ch.candidates.every((c) => {
            const choice = this.solverCandidateChoices[c.id];
            return c.isExtraneous ? choice === "discard" : choice === "valid";
          });
        } else if (ch.subType === "direct" && ch.answer !== void 0) {
          const raw = this.solverInputStr.trim();
          const parsed = Number(raw);
          isCorrect = raw.length > 0 && Number.isFinite(parsed) && Math.abs(parsed - ch.answer) < 1e-6;
        }
      }
      if (isCorrect) {
        this.handleSuccess();
      } else {
        this.triggerFalseSeismicSpike();
      }
    }
    handleSuccess() {
      this.streak += 1;
      this.calibratedCount += 1;
      const points = 100 + Math.min(this.streak - 1, 8) * 25;
      this.score += points;
      this.telemetry.successFlash = 1;
      this.audio.playCalibrateSuccess(this.streak);
      this.renderer.spawnCalibrationBurst(true);
      this.feedbackMsg = `CALIBRATED! +${points} PTS (STREAK ${this.streak}x)`;
      this.feedbackKind = "ok";
      this.renderFeedback();
      this.persistSave();
      if (this.stageIndex + 1 >= this.deck.length) {
        if (this.mode === "shift") {
          this.shiftsCompleted += 1;
          this.persistSave();
          this.openSummaryModal(true);
        } else {
          this.stageIndex = 0;
          this.loadChallenge(this.deck[0]);
          this.feedbackMsg = `STATION CYCLE COMPLETE! +${points} PTS \u2014 CONTINUING`;
          this.feedbackKind = "ok";
          this.renderFeedback();
        }
      } else {
        this.stageIndex += 1;
        this.loadChallenge(this.deck[this.stageIndex]);
        this.feedbackMsg = `SIGNAL LOCKED! +${points} PTS \u2014 NEXT CALIBRATION READY`;
        this.feedbackKind = "ok";
        this.renderFeedback();
      }
      this.syncHud();
    }
    triggerFalseSeismicSpike() {
      this.mistakes += 1;
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.showHint = true;
      this.renderHintBox();
      this.syncHud();
      if (this.lives <= 0) {
        this.audio.stopSpikeSiren();
        this.audio.playDiscardSnap();
        this.renderer.spawnCalibrationBurst(false);
        this.openSummaryModal(false);
        return;
      }
      this.spikeActive = true;
      this.telemetry.spikeActive = true;
      this.spikeOverride = pickSpikeOverride(this.spikeCounter++);
      this.audio.startSpikeSiren();
      this.renderer.spawnCalibrationBurst(false);
      this.feedbackMsg = "FALSE SEISMIC SPIKE! INPUT MISSING EXPONENT TO RESET CONSOLE";
      this.feedbackKind = "err";
      this.renderFeedback();
      this.spikePromptEl.innerHTML = this.spikeOverride.promptHtml;
      const opts = [0, 1, 2, 3, 4, 5];
      this.spikeOptionsEl.innerHTML = opts.map(
        (n) => `<button type="button" class="spike-opt-btn" data-exp="${n}">${n}</button>`
      ).join("");
      this.spikeOptionsEl.querySelectorAll(".spike-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.attemptSpikeOverride(Number(btn.dataset.exp));
        });
      });
      this.stageBodyEl.classList.add("hidden");
      this.spikeBanner.classList.remove("hidden");
    }
    attemptSpikeOverride(val) {
      if (!this.spikeActive) return;
      if (val === this.spikeOverride.answer) {
        this.spikeActive = false;
        this.telemetry.spikeActive = false;
        this.telemetry.successFlash = 0.65;
        this.spikeBanner.classList.add("hidden");
        this.stageBodyEl.classList.remove("hidden");
        this.audio.playSpikeCleared();
        this.feedbackMsg = "INTERLOCK RESET! CHECK STUDIO TIP & RE-CALIBRATE";
        this.feedbackKind = "ok";
        this.renderFeedback();
      } else {
        this.audio.playDiscardSnap();
        this.spikeBanner.classList.remove("shake");
        void this.spikeBanner.offsetWidth;
        this.spikeBanner.classList.add("shake");
      }
    }
    openSummaryModal(victory) {
      this.screen = "gameover";
      this.spikeActive = false;
      this.telemetry.spikeActive = false;
      this.audio.stopSpikeSiren();
      this.spikeBanner.classList.add("hidden");
      this.stageBodyEl.classList.remove("hidden");
      this.studioShell.classList.add("hidden");
      const titleEl = document.getElementById("summaryTitle");
      const subEl = document.getElementById("summarySubtitle");
      const statsEl = document.getElementById("summaryStats");
      const nextBtn = document.getElementById("nextShiftBtn");
      titleEl.textContent = victory ? `SHIFT ${this.shift} CALIBRATED` : "CONSOLE OVERLOAD";
      subEl.textContent = victory ? "All acoustic & seismic logarithmic buses are phase-locked." : "Repeated seismic spikes tripped the studio breaker.";
      statsEl.innerHTML = `
      <div class="stat-pill"><span>SCORE</span><strong>${this.score}</strong></div>
      <div class="stat-pill"><span>BEST</span><strong>${Math.max(this.highScore, this.score)}</strong></div>
      <div class="stat-pill"><span>CALIBRATED</span><strong>${this.calibratedCount}</strong></div>
    `;
      nextBtn.classList.toggle("hidden", !victory);
      this.gameOverOverlay.classList.remove("hidden");
      this.persistSave();
    }
    startLoop() {
      this.lastRafTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastRafTime) / 1e3));
        this.lastRafTime = now;
        if (!this.paused) {
          this.stepSimulation(dt);
        }
        this.renderer.render(this.telemetry);
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }
    stepSimulation(dt) {
      this.telemetry.time += dt;
      this.telemetry.spikeActive = this.spikeActive;
      this.telemetry.successFlash = Math.max(0, this.telemetry.successFlash - dt * 1.8);
      this.renderer.step(dt, this.telemetry);
    }
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.stepSimulation(dt);
      }
      this.renderer.render(this.telemetry);
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        mode: this.mode,
        activeStation: this.currentChallenge().kind,
        shift: this.shift,
        stageIndex: this.stageIndex,
        stageTotal: this.deck.length,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        streak: this.streak,
        lives: this.lives,
        maxLives: MAX_LIVES,
        spikeActive: this.spikeActive,
        challengeId: this.currentChallenge().id,
        player: {
          calibratedCount: this.calibratedCount,
          mistakes: this.mistakes
        }
      };
    }
    registerWindowHandle() {
      const app = this;
      window.game = {
        get state() {
          return app.getStateSnapshot();
        },
        sim(seconds) {
          app.sim(seconds);
        },
        pause() {
          app.paused = true;
        },
        resume() {
          app.paused = false;
        },
        startShift(mode) {
          app.startShift(mode || "shift");
        },
        selectMode(mode) {
          app.selectMode(mode);
        },
        triggerTestSpike() {
          app.triggerFalseSeismicSpike();
        }
      };
    }
    dispose() {
      window.cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.audio.dispose();
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new DecibelLogConsoleApp();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FudmFzUmVuZGVyZXIudHMiLCAiLi4vc3JjL2NoYWxsZW5nZXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2lyZW5UaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2lyZW5BY3RpdmUgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZWQ6IGluaXRpYWxNdXRlZCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZGVjaWJlbF9sb2dfY29uc29sZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDI1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gdHJ1ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoeyBzdHVkaW9fYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWRpb19iZ20ubXAzJyB9KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBGYWxsYmFjayBzaWxlbnRseSBpZiBhdWRpbyBkZWNvZGUgZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnc3R1ZGlvX2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKG11dGVkKSB7XG4gICAgICB0aGlzLnN0b3BTcGlrZVNpcmVuKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWdyLnNldE11dGVkKG11dGVkKTtcbiAgICBpZiAobXV0ZWQpIHtcbiAgICAgIHRoaXMuc3RvcFNwaWtlU2lyZW4oKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUZhZGVyQ2xpY2sobm9ybWFsaXplZFBvcyA9IDAuNSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gMjYwICsgbm9ybWFsaXplZFBvcyAqIDM0MDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuNTUsIG5vdyArIDAuMDI4KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjAzMik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjAzNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN3aXRjaFRvZ2dsZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShhY3RpdmUgPyA1MjAgOiAzNDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGFjdGl2ZSA/IDc2MCA6IDIxMCwgbm93ICsgMC4wNDUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNTUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlLZXlQcmVzcygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0ODAsIG5vdyArIDAuMDQpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDQ1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEaXNjYXJkU25hcCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTUsIG5vdyArIDAuMTQpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNhbGlicmF0ZVN1Y2Nlc3Moc3RyZWFrID0gMSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHNlbWl0b25lQm9vc3QgPSBNYXRoLm1pbihzdHJlYWsgLSAxLCA3KSAqIDAuNTtcbiAgICBjb25zdCBtdWx0ID0gTWF0aC5wb3coMiwgc2VtaXRvbmVCb29zdCAvIDEyKTtcbiAgICBjb25zdCBub3RlcyA9IFs0NDAgKiBtdWx0LCA1NTQuMzcgKiBtdWx0LCA2NTkuMjUgKiBtdWx0LCA4ODAgKiBtdWx0XTtcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpZHggPT09IDAgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpZHggKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBzdGFydCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMzQpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMC4zNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTcGlrZVNpcmVuKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpcmVuQWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5zaXJlbkFjdGl2ZSA9IHRydWU7XG4gICAgY29uc3QgcHVsc2UgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2lyZW5BY3RpdmUpIHJldHVybjtcbiAgICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgICBjb25zdCBvdXQgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgICAgaWYgKGN0eCAmJiBvdXQgJiYgIXRoaXMubWdyLmlzTXV0ZWQoKSkge1xuICAgICAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDc4MCwgbm93ICsgMC4yMik7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoNDgwLCBub3cgKyAwLjQ1KTtcblxuICAgICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MDAsIG5vdyk7XG5cbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNSwgbm93ICsgMC4wNSk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQ4KTtcblxuICAgICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgICBvc2Muc3RvcChub3cgKyAwLjUpO1xuICAgICAgfVxuICAgIH07XG4gICAgcHVsc2UoKTtcbiAgICB0aGlzLnNpcmVuVGltZXIgPSB3aW5kb3cuc2V0SW50ZXJ2YWwocHVsc2UsIDcyMCk7XG4gIH1cblxuICBwdWJsaWMgc3RvcFNwaWtlU2lyZW4oKTogdm9pZCB7XG4gICAgdGhpcy5zaXJlbkFjdGl2ZSA9IGZhbHNlO1xuICAgIGlmICh0aGlzLnNpcmVuVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhckludGVydmFsKHRoaXMuc2lyZW5UaW1lcik7XG4gICAgICB0aGlzLnNpcmVuVGltZXIgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3Bpa2VDbGVhcmVkKCk6IHZvaWQge1xuICAgIHRoaXMuc3RvcFNwaWtlU2lyZW4oKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs1ODcuMzMsIDQ0MCwgNjU5LjI1XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDY7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTUsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0b3BTcGlrZVNpcmVuKCk7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiZXhwb3J0IGludGVyZmFjZSBWaXN1YWxUZWxlbWV0cnkge1xuICB0aW1lOiBudW1iZXI7XG4gIHNwaWtlQWN0aXZlOiBib29sZWFuO1xuICBzcGlrZUZsYXNoOiBudW1iZXI7XG4gIHN1Y2Nlc3NGbGFzaDogbnVtYmVyO1xuICBmYWRlckVuZXJneTogbnVtYmVyOyAvLyAwLi4xIGRyaXZlbiBieSB1c2VyIGZhZGVyIG1vdmVtZW50c1xuICB0YXJnZXRFbmVyZ3k6IG51bWJlcjsgLy8gMC4uMSBiYXNlbGluZSBzaWduYWwgbGV2ZWxcbiAgY2hhbm5lbExldmVsczogW251bWJlciwgbnVtYmVyLCBudW1iZXJdOyAvLyAwLi4xIGZvciAzIGNvbnNvbGUgY2hhbm5lbHNcbiAgcGF1c2VkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ29uc29sZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBiZ0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgYmdDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBzY29wZUNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBwcml2YXRlIHNjb3BlQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuICBwcml2YXRlIGNoYXNzaXNJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgY2hhc3Npc0xvYWRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgdnVDdXJyZW50ID0gWzAuNDIsIDAuMzgsIDAuNDUsIDAuNF07XG4gIHByaXZhdGUgdnVQZWFrID0gWzAuNTUsIDAuNSwgMC41OCwgMC41Ml07XG4gIHByaXZhdGUgcGFydGljbGVzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgc2NvcGVXaWR0aCA9IDMyMDtcbiAgcHJpdmF0ZSBzY29wZUhlaWdodCA9IDc2O1xuXG4gIGNvbnN0cnVjdG9yKGJnQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgc2NvcGVDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCkge1xuICAgIHRoaXMuYmdDYW52YXMgPSBiZ0NhbnZhcztcbiAgICBjb25zdCBjdHggPSBiZ0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNvbnRleHQgZm9yIGJnQ2FudmFzJyk7XG4gICAgdGhpcy5iZ0N0eCA9IGN0eDtcblxuICAgIHRoaXMuc2NvcGVDYW52YXMgPSBzY29wZUNhbnZhcztcbiAgICB0aGlzLnNjb3BlQ3R4ID0gc2NvcGVDYW52YXMgPyBzY29wZUNhbnZhcy5nZXRDb250ZXh0KCcyZCcpIDogbnVsbDtcblxuICAgIHRoaXMuY2hhc3Npc0ltZyA9IG5ldyBJbWFnZSgpO1xuICAgIHRoaXMuY2hhc3Npc0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmNoYXNzaXNMb2FkZWQgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5jaGFzc2lzSW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvY29uc29sZV9jaGFzc2lzLnBuZyc7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5iZ0NhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIGRwcikpO1xuICAgIHRoaXMuYmdDYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIGRwcikpO1xuICAgIHRoaXMuYmdDdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIGlmICh0aGlzLnNjb3BlQ2FudmFzICYmIHRoaXMuc2NvcGVDdHgpIHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLnNjb3BlQ2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5zY29wZVdpZHRoID0gTWF0aC5tYXgoMTYwLCBNYXRoLmZsb29yKHJlY3Qud2lkdGggfHwgMzIwKSk7XG4gICAgICB0aGlzLnNjb3BlSGVpZ2h0ID0gTWF0aC5tYXgoNDgsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQgfHwgNzIpKTtcbiAgICAgIHRoaXMuc2NvcGVDYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMuc2NvcGVXaWR0aCAqIGRwcik7XG4gICAgICB0aGlzLnNjb3BlQ2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5zY29wZUhlaWdodCAqIGRwcik7XG4gICAgICB0aGlzLnNjb3BlQ3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduQ2FsaWJyYXRpb25CdXJzdChzdWNjZXNzOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjQ1O1xuICAgIGNvbnN0IGNvdW50ID0gc3VjY2VzcyA/IDI4IDogMjI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM7XG4gICAgICBjb25zdCBzcGVlZCA9IDkwICsgTWF0aC5yYW5kb20oKSAqIDI0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2MCxcbiAgICAgICAgeTogY3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2MCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgY29sb3I6IHN1Y2Nlc3NcbiAgICAgICAgICA/IGkgJSAyID09PSAwXG4gICAgICAgICAgICA/ICcjMzlmZjljJ1xuICAgICAgICAgICAgOiAnI2ZmYmU0NSdcbiAgICAgICAgICA6IGkgJSAyID09PSAwXG4gICAgICAgICAgICA/ICcjZmYzYjNiJ1xuICAgICAgICAgICAgOiAnI2ZmOGEyYScsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlciwgdGVsOiBWaXN1YWxUZWxlbWV0cnkpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGVsLnRpbWU7XG4gICAgY29uc3Qgc3Bpa2UgPSB0ZWwuc3Bpa2VBY3RpdmU7XG4gICAgY29uc3QgZW5lcmd5ID0gdGVsLmZhZGVyRW5lcmd5O1xuXG4gICAgLy8gVXBkYXRlIFZVIG1ldGVyIGJhbGxpc3RpY3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgcGhhc2UgPSB0ICogKDMuMSArIGkgKiAwLjY1KSArIGkgKiAxLjQ7XG4gICAgICBjb25zdCBncm9vdmUgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihwaGFzZSkgKiBNYXRoLmNvcyhwaGFzZSAqIDAuNDcpO1xuICAgICAgY29uc3QgY2hCb29zdCA9IGkgPCAzID8gdGVsLmNoYW5uZWxMZXZlbHNbaV0gKiAwLjI1IDogZW5lcmd5ICogMC4yNTtcbiAgICAgIGxldCB0YXJnZXQgPSAwLjI4ICsgZ3Jvb3ZlICogMC4zNCArIGVuZXJneSAqIDAuMTggKyBjaEJvb3N0O1xuICAgICAgaWYgKHRlbC5zdWNjZXNzRmxhc2ggPiAwKSB7XG4gICAgICAgIHRhcmdldCA9IE1hdGgubWluKDAuOTIsIHRhcmdldCArIHRlbC5zdWNjZXNzRmxhc2ggKiAwLjM1KTtcbiAgICAgIH1cbiAgICAgIGlmIChzcGlrZSkge1xuICAgICAgICB0YXJnZXQgPSAwLjg2ICsgMC4xNCAqIE1hdGguYWJzKE1hdGguc2luKHQgKiAxNCArIGkpKTtcbiAgICAgIH1cbiAgICAgIHRhcmdldCA9IE1hdGgubWF4KDAuMDgsIE1hdGgubWluKDEsIHRhcmdldCkpO1xuXG4gICAgICBjb25zdCByYXRlID0gdGFyZ2V0ID4gdGhpcy52dUN1cnJlbnRbaV0gPyAxNiA6IDY7XG4gICAgICB0aGlzLnZ1Q3VycmVudFtpXSArPSAodGFyZ2V0IC0gdGhpcy52dUN1cnJlbnRbaV0pICogTWF0aC5taW4oMSwgZHQgKiByYXRlKTtcblxuICAgICAgaWYgKHRoaXMudnVDdXJyZW50W2ldID4gdGhpcy52dVBlYWtbaV0pIHtcbiAgICAgICAgdGhpcy52dVBlYWtbaV0gPSB0aGlzLnZ1Q3VycmVudFtpXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudnVQZWFrW2ldID0gTWF0aC5tYXgodGhpcy52dUN1cnJlbnRbaV0sIHRoaXMudnVQZWFrW2ldIC0gZHQgKiAwLjI2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcih0ZWw6IFZpc3VhbFRlbGVtZXRyeSk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyQmFja2dyb3VuZCh0ZWwpO1xuICAgIHRoaXMucmVuZGVyU2NvcGUodGVsKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmFja2dyb3VuZCh0ZWw6IFZpc3VhbFRlbGVtZXRyeSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYmdDdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgLy8gMS4gRHJhdyBicnVzaGVkIGFub2RpemVkIGNvbnNvbGUgY2hhc3NpcyB0ZXh0dXJlXG4gICAgaWYgKHRoaXMuY2hhc3Npc0xvYWRlZCAmJiB0aGlzLmNoYXNzaXNJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nQXNwZWN0ID0gdGhpcy5jaGFzc2lzSW1nLm5hdHVyYWxXaWR0aCAvIHRoaXMuY2hhc3Npc0ltZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld0FzcGVjdCA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgZHggPSAwO1xuICAgICAgbGV0IGR5ID0gMDtcbiAgICAgIGlmICh2aWV3QXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ0FzcGVjdDtcbiAgICAgICAgZHkgPSAoaCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gaCAqIGltZ0FzcGVjdDtcbiAgICAgICAgZHggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5jaGFzc2lzSW1nLCBkeCwgZHksIGRyYXdXLCBkcmF3SCk7XG4gICAgICAvLyBTdWJ0bGUgZGFyayBzY3JpbSBzbyBjb25zb2xlIGRpc3BsYXlzIHBvcCBjcmlzcGx5XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE0LCAxOCwgMC4zNCknO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHcsIGgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxNDE5MWYnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyMxYjIyMmEnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTIxNjFiJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBEcmF3IGZsYW5raW5nIExlZnQgJiBSaWdodCBHbG93aW5nIExvZ2FyaXRobWljIFZVIE1ldGVyIFJhaWxzICh3aGVuIHZpZXdwb3J0IHdpZGUgZW5vdWdoKVxuICAgIGlmICh3ID49IDkwMCkge1xuICAgICAgY29uc3QgcmFpbFcgPSB3ID49IDExODAgPyA0NCA6IDMyO1xuICAgICAgY29uc3QgdG9wWSA9IE1hdGgubWF4KDcyLCBoICogMC4xMyk7XG4gICAgICBjb25zdCBib3RZID0gaCAtIE1hdGgubWF4KDI0LCBoICogMC4wNik7XG4gICAgICBjb25zdCByYWlsSCA9IE1hdGgubWF4KDE2MCwgYm90WSAtIHRvcFkpO1xuICAgICAgdGhpcy5kcmF3VnVCYW5rKGN0eCwgMTgsIHRvcFksIHJhaWxXLCByYWlsSCwgdGhpcy52dUN1cnJlbnRbMF0sIHRoaXMudnVQZWFrWzBdLCB0aGlzLnZ1Q3VycmVudFsxXSwgdGhpcy52dVBlYWtbMV0sICdMIC8gSU4nLCB0ZWwuc3Bpa2VBY3RpdmUpO1xuICAgICAgdGhpcy5kcmF3VnVCYW5rKGN0eCwgdyAtIDE4IC0gcmFpbFcsIHRvcFksIHJhaWxXLCByYWlsSCwgdGhpcy52dUN1cnJlbnRbMl0sIHRoaXMudnVQZWFrWzJdLCB0aGlzLnZ1Q3VycmVudFszXSwgdGhpcy52dVBlYWtbM10sICdSIC8gZEInLCB0ZWwuc3Bpa2VBY3RpdmUpO1xuICAgIH1cblxuICAgIC8vIDMuIERyYXcgY2FsaWJyYXRpb24gLyBzcGlrZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHAuY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBDYWxpYnJhdGlvbiBzdWNjZXNzIHN1YnRsZSBncmVlbi9nb2xkIGJlemVsIGdsb3dcbiAgICBpZiAodGVsLnN1Y2Nlc3NGbGFzaCA+IDAuMDEpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg1NywgMjU1LCAxNTYsICR7dGVsLnN1Y2Nlc3NGbGFzaCAqIDAuN30pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDUsIDUsIHcgLSAxMCwgaCAtIDEwKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNS4gRkFMU0UgU0VJU01JQyBTUElLRSBmbGFzaGluZyByZWQgc3R1ZGlvIGJlemVsXG4gICAgaWYgKHRlbC5zcGlrZUFjdGl2ZSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRlbC50aW1lICogMTIpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIC8vIFJlZCB2aWduZXR0ZSBlZGdlc1xuICAgICAgY29uc3QgcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWluKHcsIGgpICogMC4zNSwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjcyKTtcbiAgICAgIHJhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNSwgMjUsIDApJyk7XG4gICAgICByYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI1NSwgMjUsIDI1LCAkezAuMjQgKiBwdWxzZX0pYCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgICAvLyBUaGljayBmbGFzaGluZyByZWQgYmV6ZWwgYm9yZGVyXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDQyLCA0MiwgJHswLjU1ICsgMC40NSAqIHB1bHNlfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEyO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZjIwMjAnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAyNDtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDYsIDYsIHcgLSAxMiwgaCAtIDEyKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VnVCYW5rKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsdmxBOiBudW1iZXIsXG4gICAgcGVha0E6IG51bWJlcixcbiAgICBsdmxCOiBudW1iZXIsXG4gICAgcGVha0I6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIHNwaWtlOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICAvLyBSZWNlc3NlZCBhbHVtaW51bSBWVSBob3VzaW5nXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMTIsIDE2LCAwLjg0KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Bpa2UgPyAncmdiYSgyNTUsIDY1LCA2NSwgMC43NSknIDogJ3JnYmEoMTMwLCAxNTAsIDE2OCwgMC4zMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4LCB5LCB3LCBoLCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IHNlZ21lbnRzID0gMjA7XG4gICAgY29uc3QgcGFkWCA9IDU7XG4gICAgY29uc3QgdG9wUGFkID0gMjA7XG4gICAgY29uc3QgYm90UGFkID0gMTA7XG4gICAgY29uc3QgaW5uZXJIID0gaCAtIHRvcFBhZCAtIGJvdFBhZDtcbiAgICBjb25zdCBnYXAgPSAzO1xuICAgIGNvbnN0IHNlZ0ggPSBNYXRoLm1heCgzLCAoaW5uZXJIIC0gZ2FwICogKHNlZ21lbnRzIC0gMSkpIC8gc2VnbWVudHMpO1xuICAgIGNvbnN0IGNvbEdhcCA9IDQ7XG4gICAgY29uc3QgY29sVyA9ICh3IC0gcGFkWCAqIDIgLSBjb2xHYXApIC8gMjtcblxuICAgIGNvbnN0IGRyYXdDb2wgPSAoY3g6IG51bWJlciwgbGV2ZWw6IG51bWJlciwgcGVhazogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBsaXRDb3VudCA9IE1hdGgucm91bmQobGV2ZWwgKiBzZWdtZW50cyk7XG4gICAgICBjb25zdCBwZWFrSWR4ID0gTWF0aC5taW4oc2VnbWVudHMgLSAxLCBNYXRoLmZsb29yKHBlYWsgKiBzZWdtZW50cykpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdtZW50czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHN5ID0geSArIHRvcFBhZCArIGlubmVySCAtIChpICsgMSkgKiBzZWdIIC0gaSAqIGdhcDtcbiAgICAgICAgY29uc3QgZnJhYyA9IGkgLyAoc2VnbWVudHMgLSAxKTtcbiAgICAgICAgY29uc3QgaXNMaXQgPSBpIDwgbGl0Q291bnQ7XG4gICAgICAgIGNvbnN0IGlzUGVhayA9IGkgPT09IHBlYWtJZHggJiYgcGVhayA+IDAuMTtcblxuICAgICAgICBsZXQgYWN0aXZlQ29sb3IgPSAnIzJkZjU5OCc7IC8vIHBob3NwaG9yIGdyZWVuXG4gICAgICAgIGxldCBkaW1Db2xvciA9ICdyZ2JhKDMwLCA3OCwgNTYsIDAuMjgpJztcbiAgICAgICAgaWYgKGZyYWMgPj0gMC44Mikge1xuICAgICAgICAgIGFjdGl2ZUNvbG9yID0gJyNmZjNkNDcnOyAvLyByZWQgY2xpcFxuICAgICAgICAgIGRpbUNvbG9yID0gJ3JnYmEoOTIsIDI2LCAzMCwgMC4yOCknO1xuICAgICAgICB9IGVsc2UgaWYgKGZyYWMgPj0gMC42Mikge1xuICAgICAgICAgIGFjdGl2ZUNvbG9yID0gJyNmZmJlM2QnOyAvLyB3YXJtIGFtYmVyXG4gICAgICAgICAgZGltQ29sb3IgPSAncmdiYSg5NCwgNjgsIDIyLCAwLjI4KSc7XG4gICAgICAgIH1cblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNMaXQgfHwgaXNQZWFrID8gYWN0aXZlQ29sb3IgOiBkaW1Db2xvcjtcbiAgICAgICAgaWYgKGlzTGl0IHx8IGlzUGVhaykge1xuICAgICAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGFjdGl2ZUNvbG9yO1xuICAgICAgICAgIGN0eC5zaGFkb3dCbHVyID0gNztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmZpbGxSZWN0KGN4LCBzeSwgY29sVywgc2VnSCk7XG4gICAgICB9XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgfTtcblxuICAgIGRyYXdDb2woeCArIHBhZFgsIGx2bEEsIHBlYWtBKTtcbiAgICBkcmF3Q29sKHggKyBwYWRYICsgY29sVyArIGNvbEdhcCwgbHZsQiwgcGVha0IpO1xuXG4gICAgLy8gTGFiZWwgYXQgdG9wIG9mIFZVIHJhaWxcbiAgICBjdHguZmlsbFN0eWxlID0gc3Bpa2UgPyAnI2ZmNmI2YicgOiAnIzljYjJjNCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQobGFiZWwsIHggKyB3ICogMC41LCB5ICsgMTMpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjb3BlKHRlbDogVmlzdWFsVGVsZW1ldHJ5KTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5zY29wZUN0eDtcbiAgICBpZiAoIWN0eCB8fCAhdGhpcy5zY29wZUNhbnZhcykgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NvcGVXaWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY29wZUhlaWdodDtcbiAgICBjb25zdCB0ID0gdGVsLnRpbWU7XG4gICAgY29uc3Qgc3Bpa2UgPSB0ZWwuc3Bpa2VBY3RpdmU7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRGFyayBwaG9zcGhvciBDUlQgYmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSBzcGlrZSA/ICcjMWMwODBhJyA6ICcjMDgxMjE0JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgbG9nYXJpdGhtaWMgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHNwaWtlID8gJ3JnYmEoMjU1LCA2NSwgNjUsIDAuMTYpJyA6ICdyZ2JhKDY1LCAyMTUsIDE2NSwgMC4xMyknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IGNvbHMgPSA4O1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgY29sczsgaSsrKSB7XG4gICAgICBjb25zdCBneCA9ICh3IC8gY29scykgKiBpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgMCk7XG4gICAgICBjdHgubGluZVRvKGd4LCBoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgaCAqIDAuNSk7XG4gICAgY3R4LmxpbmVUbyh3LCBoICogMC41KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBUcmFjZSAxIChhbWJlciBmYWludCk6IFJhdyB1bmNvbXByZXNzZWQgc2Vpc21pYy9hY291c3RpYyBjYXJyaWVyXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzcGlrZSA/ICdyZ2JhKDI1NSwgMTMwLCA1MCwgMC41NSknIDogJ3JnYmEoMjU1LCAxOTAsIDY5LCAwLjM4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAzKSB7XG4gICAgICBjb25zdCBueCA9IHggLyB3O1xuICAgICAgY29uc3QgZW52ID0gTWF0aC5zaW4obnggKiBNYXRoLlBJKTtcbiAgICAgIGNvbnN0IHJhd0FtcCA9IHNwaWtlID8gaCAqIDAuNDIgOiBoICogKDAuMTQgKyB0ZWwuZmFkZXJFbmVyZ3kgKiAwLjE4KTtcbiAgICAgIGNvbnN0IHkgPVxuICAgICAgICBoICogMC41ICtcbiAgICAgICAgTWF0aC5zaW4obnggKiAyNCAtIHQgKiAoc3Bpa2UgPyAxNiA6IDUuNSkpICpcbiAgICAgICAgICBNYXRoLmNvcyhueCAqIDkgKyB0ICogMi4zKSAqXG4gICAgICAgICAgcmF3QW1wICpcbiAgICAgICAgICBlbnY7XG4gICAgICBpZiAoeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVHJhY2UgMiAoYnJpZ2h0IHBob3NwaG9yIGdyZWVuLCBvciBqYWdnZWQgcmVkIGR1cmluZyBzcGlrZSk6IExvZy1jb21wcmVzc2VkIHNpZ25hbFxuICAgIGNvbnN0IG1haW5Db2xvciA9IHNwaWtlID8gJyNmZjNkNDcnIDogdGVsLnN1Y2Nlc3NGbGFzaCA+IDAuMDUgPyAnIzdkZmZiZScgOiAnIzM1ZjU5Yyc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbWFpbkNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gbWFpbkNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAyKSB7XG4gICAgICBjb25zdCBueCA9IHggLyB3O1xuICAgICAgY29uc3QgZW52ID0gMC4yICsgMC44ICogTWF0aC5zaW4obnggKiBNYXRoLlBJKTtcbiAgICAgIGxldCB5OiBudW1iZXI7XG4gICAgICBpZiAoc3Bpa2UpIHtcbiAgICAgICAgLy8gVmlvbGVudCBzZWlzbWljIFAtd2F2ZSAvIFMtd2F2ZSBzcGlrZVxuICAgICAgICBjb25zdCBidXJzdCA9IE1hdGguc2luKG54ICogNTggLSB0ICogMjYpICogTWF0aC5zaW4obnggKiAxOSArIHQgKiAxNCk7XG4gICAgICAgIGNvbnN0IGphZ2dlZCA9IE1hdGguc2luKG54ICogMTEwICsgdCAqIDMyKSAqIDAuMzU7XG4gICAgICAgIHkgPSBoICogMC41ICsgKGJ1cnN0ICsgamFnZ2VkKSAqIChoICogMC4zNikgKiBlbnY7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBmcmVxID0gMTAgKyB0ZWwuZmFkZXJFbmVyZ3kgKiAxMjtcbiAgICAgICAgY29uc3QgYW1wID0gaCAqICgwLjE4ICsgdGVsLmZhZGVyRW5lcmd5ICogMC4xNik7XG4gICAgICAgIHkgPVxuICAgICAgICAgIGggKiAwLjUgK1xuICAgICAgICAgIChNYXRoLnNpbihueCAqIGZyZXEgLSB0ICogNC4yKSAqIDAuNzIgKyBNYXRoLnNpbihueCAqIGZyZXEgKiAyLjEgKyB0ICogMi44KSAqIDAuMjgpICpcbiAgICAgICAgICAgIGFtcCAqXG4gICAgICAgICAgICBlbnY7XG4gICAgICB9XG4gICAgICBpZiAoeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDb3JuZXIgdGVsZW1ldHJ5IGNhcHRpb25cbiAgICBjdHguZmlsbFN0eWxlID0gc3Bpa2UgPyAnI2ZmNmI2YicgOiAncmdiYSgxMzAsIDIzNSwgMTk1LCAwLjc1KSc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dChzcGlrZSA/ICdBTEVSVDogU0VJU01JQyBDTElQJyA6ICdMT0ctQ09NUFJFU1NFRCBCVVMnLCA4LCAxNCk7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KHNwaWtlID8gJysxOCBkQiBPVkVSJyA6IGAke01hdGgucm91bmQoMjAgKyB0ZWwuZmFkZXJFbmVyZ3kgKiA3MCl9IGRCYCwgdyAtIDgsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDb252ZXJ0ZXJDaGFsbGVuZ2UsXG4gIE1peGVyQ2hhbGxlbmdlLFxuICBTb2x2ZXJDaGFsbGVuZ2UsXG4gIFNwaWtlT3ZlcnJpZGUsXG4gIFN0dWRpb0NoYWxsZW5nZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT05WRVJURVJfQ0hBTExFTkdFUzogQ29udmVydGVyQ2hhbGxlbmdlW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvbnYtMTAtNicsXG4gICAga2luZDogJ2NvbnZlcnRlcicsXG4gICAgdGllcjogMSxcbiAgICB0aXRsZTogJ1JJQ0hURVIgRU5FUkdZIENPTVBSRVNTSU9OJyxcbiAgICB0ZWxlbWV0cnlMYWJlbDogJ1NlaXNtaWMgYW1wbGl0dWRlIDEsMDAwLDAwMHggYmFzZWxpbmUgY29tcHJlc3NlZCB2aWEgYmFzZS0xMCBsb2cnLFxuICAgIHNjYWxlUmVhZG91dDogJ0JBU0UtMTAgUklDSFRFUiAvIERFQ0lCRUwgQ09NUFJFU1NJT04nLFxuICAgIGJhc2VMYWJlbDogJzEwJyxcbiAgICBleHBMYWJlbDogJzYnLFxuICAgIGFyZ0xhYmVsOiAnMSwwMDAsMDAwJyxcbiAgICBtaXNzaW5nRmllbGQ6ICd5JyxcbiAgICBhbnN3ZXI6IDYsXG4gICAgYW5zd2VyRGlzcGxheTogJzYnLFxuICAgIGZhZGVyU3RvcHM6IFsxLCAyLCAzLCA0LCA1LCA2LCA3LCA4LCA5XSxcbiAgICBwcm9tcHRNb2RlOiAnZXhwLXRvLWxvZycsXG4gICAgaGludDogJ2JeeSA9IHggY29udmVydHMgdG8gbG9nX2IoeCkgPSB5LiBDb3VudCB0aGUgemVyb3MgaW4gMSwwMDAsMDAwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbnYtMi01JyxcbiAgICBraW5kOiAnY29udmVydGVyJyxcbiAgICB0aWVyOiAxLFxuICAgIHRpdGxlOiAnT0NUQVZFIEhBUk1PTklDIEdBSU4nLFxuICAgIHRlbGVtZXRyeUxhYmVsOiAnQWNvdXN0aWMgZnJlcXVlbmN5IG11bHRpcGxpZXIgMzJ4IGJhc2VsaW5lIGNvbXByZXNzZWQgdmlhIGJhc2UtMiBsb2cnLFxuICAgIHNjYWxlUmVhZG91dDogJ0JBU0UtMiBPQ1RBVkUgSEFSTU9OSUMgU0NBTEUnLFxuICAgIGJhc2VMYWJlbDogJzInLFxuICAgIGV4cExhYmVsOiAnNScsXG4gICAgYXJnTGFiZWw6ICczMicsXG4gICAgbWlzc2luZ0ZpZWxkOiAneScsXG4gICAgYW5zd2VyOiA1LFxuICAgIGFuc3dlckRpc3BsYXk6ICc1JyxcbiAgICBmYWRlclN0b3BzOiBbMSwgMiwgMywgNCwgNSwgNiwgNywgOF0sXG4gICAgcHJvbXB0TW9kZTogJ2V4cC10by1sb2cnLFxuICAgIGhpbnQ6ICdBc2s6IDIgcmFpc2VkIHRvIHdoYXQgcG93ZXIgZXF1YWxzIDMyPyAoMngyeDJ4MngyID0gMzIpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbnYtMTAtOScsXG4gICAga2luZDogJ2NvbnZlcnRlcicsXG4gICAgdGllcjogMSxcbiAgICB0aXRsZTogJ0JJTExJT04tRk9MRCBBQ09VU1RJQyBSQU5HRScsXG4gICAgdGVsZW1ldHJ5TGFiZWw6ICdKZXQgdHVyYmluZSBlbmVyZ3kgMTBeOXggdGhyZXNob2xkIGNvbXByZXNzZWQgdG8gZGVjaWJlbCBkaWFsJyxcbiAgICBzY2FsZVJlYWRvdXQ6ICdCSUxMSU9OLUZPTEQgQUNPVVNUSUMgSU5URU5TSVRZIFJBVElPJyxcbiAgICBiYXNlTGFiZWw6ICcxMCcsXG4gICAgZXhwTGFiZWw6ICc5JyxcbiAgICBhcmdMYWJlbDogJzEwXjknLFxuICAgIG1pc3NpbmdGaWVsZDogJ3knLFxuICAgIGFuc3dlcjogOSxcbiAgICBhbnN3ZXJEaXNwbGF5OiAnOScsXG4gICAgZmFkZXJTdG9wczogWzMsIDQsIDUsIDYsIDcsIDgsIDksIDEwLCAxMl0sXG4gICAgcHJvbXB0TW9kZTogJ2V4cC10by1sb2cnLFxuICAgIGhpbnQ6ICdsb2dfMTAoMTBeOSkgZXh0cmFjdHMgdGhlIGV4cG9uZW50IGRpcmVjdGx5OiA5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbnYtbG4tNCcsXG4gICAga2luZDogJ2NvbnZlcnRlcicsXG4gICAgdGllcjogMixcbiAgICB0aXRsZTogJ05BVFVSQUwgREFNUElORyBDT05TVEFOVCcsXG4gICAgdGVsZW1ldHJ5TGFiZWw6ICdTZWlzbW9tZXRlciBjb2lsIGRlY2F5IGZhY3RvciBlXjQgY29udmVydGVkIHRvIG5hdHVyYWwgbG9nIChsbiknLFxuICAgIHNjYWxlUmVhZG91dDogJ05BVFVSQUwgTE9HQVJJVEhNIChCQVNFIGUpIERBTVBJTkcnLFxuICAgIGJhc2VMYWJlbDogJ2UnLFxuICAgIGV4cExhYmVsOiAnNCcsXG4gICAgYXJnTGFiZWw6ICdlXjQnLFxuICAgIG1pc3NpbmdGaWVsZDogJ3knLFxuICAgIGFuc3dlcjogNCxcbiAgICBhbnN3ZXJEaXNwbGF5OiAnNCcsXG4gICAgZmFkZXJTdG9wczogWzAsIDEsIDIsIDMsIDQsIDUsIDYsIDddLFxuICAgIHByb21wdE1vZGU6ICdleHAtdG8tbG9nJyxcbiAgICBoaW50OiAnTmF0dXJhbCBsb2cgbG4oeCkgaXMgbG9nIGJhc2UgZSwgc28gbG4oZV55KSA9IHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29udi1sb2ctdG8tZXhwLTInLFxuICAgIGtpbmQ6ICdjb252ZXJ0ZXInLFxuICAgIHRpZXI6IDIsXG4gICAgdGl0bGU6ICdCSVQtREVQVEggRFlOQU1JQyBSQU5HRScsXG4gICAgdGVsZW1ldHJ5TGFiZWw6ICdDb252ZXJ0IGxvZ18yKHgpID0gOCBiYWNrIHRvIHJhdyBsaW5lYXIgc2lnbmFsIGxldmVscycsXG4gICAgc2NhbGVSZWFkb3V0OiAnOC1CSVQgRElHSVRBTCBBVURJTyBEWU5BTUlDIFJBTkdFJyxcbiAgICBiYXNlTGFiZWw6ICcyJyxcbiAgICBleHBMYWJlbDogJzgnLFxuICAgIGFyZ0xhYmVsOiAnMjU2JyxcbiAgICBtaXNzaW5nRmllbGQ6ICd4JyxcbiAgICBhbnN3ZXI6IDI1NixcbiAgICBhbnN3ZXJEaXNwbGF5OiAnMjU2JyxcbiAgICBmYWRlclN0b3BzOiBbMTYsIDMyLCA2NCwgMTI4LCAyNTYsIDUxMiwgMTAyNF0sXG4gICAgcHJvbXB0TW9kZTogJ2xvZy10by1leHAnLFxuICAgIGhpbnQ6ICdsb2dfMih4KSA9IDggbWVhbnMgeCA9IDJeOCA9IDI1Ni4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb252LTEwLW5lZzInLFxuICAgIGtpbmQ6ICdjb252ZXJ0ZXInLFxuICAgIHRpZXI6IDIsXG4gICAgdGl0bGU6ICdTVUItVEhSRVNIT0xEIEFUVEVOVUFUSU9OJyxcbiAgICB0ZWxlbWV0cnlMYWJlbDogJ01pY3JvLXRyZW1vciBhdCAwLjAxeCByZWZlcmVuY2UgaW50ZW5zaXR5ICgtMjAgZEIgcGFkKScsXG4gICAgc2NhbGVSZWFkb3V0OiAnTkVHQVRJVkUgRVhQT05FTlQgQVRURU5VQVRJT04gQlVTJyxcbiAgICBiYXNlTGFiZWw6ICcxMCcsXG4gICAgZXhwTGFiZWw6ICctMicsXG4gICAgYXJnTGFiZWw6ICcwLjAxJyxcbiAgICBtaXNzaW5nRmllbGQ6ICd5JyxcbiAgICBhbnN3ZXI6IC0yLFxuICAgIGFuc3dlckRpc3BsYXk6ICctMicsXG4gICAgZmFkZXJTdG9wczogWy00LCAtMywgLTIsIC0xLCAwLCAxLCAyLCAzXSxcbiAgICBwcm9tcHRNb2RlOiAnZXhwLXRvLWxvZycsXG4gICAgaGludDogJzAuMDEgPSAxLzEwMCA9IDEwXigtMiksIHNvIGxvZ18xMCgwLjAxKSA9IC0yLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbnYtYmFzZS1maW5kJyxcbiAgICBraW5kOiAnY29udmVydGVyJyxcbiAgICB0aWVyOiAzLFxuICAgIHRpdGxlOiAnVU5LTk9XTiBTRU5TT1IgQkFTRScsXG4gICAgdGVsZW1ldHJ5TGFiZWw6ICdJZGVudGlmeSB0aGUgbG9nYXJpdGhtaWMgYmFzZSBiIHdoZXJlIGxvZ19iKDgxKSA9IDQnLFxuICAgIHNjYWxlUmVhZG91dDogJ0NBTElCUkFURSBVTktOT1dOIExPR0FSSVRITUlDIEJBU0UnLFxuICAgIGJhc2VMYWJlbDogJzMnLFxuICAgIGV4cExhYmVsOiAnNCcsXG4gICAgYXJnTGFiZWw6ICc4MScsXG4gICAgbWlzc2luZ0ZpZWxkOiAnYicsXG4gICAgYW5zd2VyOiAzLFxuICAgIGFuc3dlckRpc3BsYXk6ICczJyxcbiAgICBmYWRlclN0b3BzOiBbMiwgMywgNCwgNSwgNiwgOCwgOSwgMTBdLFxuICAgIHByb21wdE1vZGU6ICdsb2ctdG8tZXhwJyxcbiAgICBoaW50OiAnUmV3cml0ZSBsb2dfYig4MSkgPSA0IGFzIGJeNCA9IDgxLiBTaW5jZSAzXjQgPSA4MSwgYiA9IDMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29udi1sbi1iYXNlJyxcbiAgICBraW5kOiAnY29udmVydGVyJyxcbiAgICB0aWVyOiAzLFxuICAgIHRpdGxlOiAnRVVMRVIgREVDQVkgQ0FMSUJSQVRJT04nLFxuICAgIHRlbGVtZXRyeUxhYmVsOiAnTWF0Y2ggdGhlIGJhc2Ugb2YgbmF0dXJhbCBsb2dhcml0aG0gbG4oeCkgPSAzJyxcbiAgICBzY2FsZVJlYWRvdXQ6ICdOQVRVUkFMIExPRyBCQVNFIElERU5USUZJQ0FUSU9OJyxcbiAgICBiYXNlTGFiZWw6ICdlJyxcbiAgICBleHBMYWJlbDogJzMnLFxuICAgIGFyZ0xhYmVsOiAneCcsXG4gICAgbWlzc2luZ0ZpZWxkOiAnYicsXG4gICAgYW5zd2VyOiAnZScsXG4gICAgYW5zd2VyRGlzcGxheTogJ2UnLFxuICAgIGZhZGVyU3RvcHM6IFsyLCAnZScsIDMsIDUsIDEwXSxcbiAgICBwcm9tcHRNb2RlOiAnbG9nLXRvLWV4cCcsXG4gICAgaGludDogJ1RoZSBuYXR1cmFsIGxvZ2FyaXRobSBsbih4KSBhbHdheXMgdXNlcyBFdWxlclxcJ3MgbnVtYmVyIGUgYXMgaXRzIGJhc2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29udi0yLW5lZzMnLFxuICAgIGtpbmQ6ICdjb252ZXJ0ZXInLFxuICAgIHRpZXI6IDMsXG4gICAgdGl0bGU6ICdGUkFDVElPTkFMIEdBSU4gUkVEVUNUSU9OJyxcbiAgICB0ZWxlbWV0cnlMYWJlbDogJ1NpZ25hbCBhdHRlbnVhdGVkIHRvIDEvOCBvZiBmdWxsIHBvd2VyIG9uIGEgYmFzZS0yIGJ1cycsXG4gICAgc2NhbGVSZWFkb3V0OiAnRlJBQ1RJT05BTCBQT1dFUiBBVFRFTlVBVElPTicsXG4gICAgYmFzZUxhYmVsOiAnMicsXG4gICAgZXhwTGFiZWw6ICctMycsXG4gICAgYXJnTGFiZWw6ICcxLzgnLFxuICAgIG1pc3NpbmdGaWVsZDogJ3knLFxuICAgIGFuc3dlcjogLTMsXG4gICAgYW5zd2VyRGlzcGxheTogJy0zJyxcbiAgICBmYWRlclN0b3BzOiBbLTUsIC00LCAtMywgLTIsIC0xLCAwLCAxLCAyXSxcbiAgICBwcm9tcHRNb2RlOiAnZXhwLXRvLWxvZycsXG4gICAgaGludDogJzEvOCA9IDEvKDJeMykgPSAyXigtMyksIHNvIGxvZ18yKDEvOCkgPSAtMy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE1JWEVSX0NIQUxMRU5HRVM6IE1peGVyQ2hhbGxlbmdlW10gPSBbXG4gIHtcbiAgICBpZDogJ21peC1leHBhbmQtcHJvZCcsXG4gICAga2luZDogJ21peGVyJyxcbiAgICB0aWVyOiAxLFxuICAgIHRpdGxlOiAnQ0hBTk5FTCBTUExJVDogUFJPRFVDVCAmIFBPV0VSJyxcbiAgICBtb2RlOiAnZXhwYW5kJyxcbiAgICBsYXdUYWc6ICdQUk9EVUNUIExBVycsXG4gICAgYmFzZURpc3BsYXk6ICcxMCcsXG4gICAgdGFyZ2V0SHRtbDogJ2xvZzxzdWI+MTA8L3N1Yj4oeDxzdXA+Mzwvc3VwPiAmbWlkZG90OyB5PHN1cD4yPC9zdXA+KScsXG4gICAgaW5zdHJ1Y3Rpb246ICdFWFBBTkQ6IFNsaWRlIGNoYW5uZWwgZmFkZXJzIHRvIG1hdGNoIHRoZSBzaWduZWQgY29lZmZpY2llbnRzLicsXG4gICAgY2hhbm5lbHM6IFtcbiAgICAgIHsgaWQ6ICd4Jywgc3ltYm9sOiAneCcsIGxhYmVsOiAnQ0ggMSAoeCknLCB0YXJnZXRDb2VmZjogMywgdGFyZ2V0Um91dGluZzogJ251bScsIGluaXRpYWxDb2VmZjogMCwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgICB7IGlkOiAneScsIHN5bWJvbDogJ3knLCBsYWJlbDogJ0NIIDIgKHkpJywgdGFyZ2V0Q29lZmY6IDIsIHRhcmdldFJvdXRpbmc6ICdudW0nLCBpbml0aWFsQ29lZmY6IDAsIGluaXRpYWxSb3V0aW5nOiAnbnVtJyB9LFxuICAgICAgeyBpZDogJ3onLCBzeW1ib2w6ICd6JywgbGFiZWw6ICdDSCAzICh6KScsIHRhcmdldENvZWZmOiAwLCB0YXJnZXRSb3V0aW5nOiAnbnVtJywgaW5pdGlhbENvZWZmOiAwLCBpbml0aWFsUm91dGluZzogJ251bScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdQcm9kdWN0IGxhdyBzcGxpdHMgbXVsdGlwbGljYXRpb24gaW50byBhZGRpdGlvbjsgcG93ZXIgbGF3IGJyaW5ncyBleHBvbmVudHMgb3V0IGZyb250OiAzIGxvZyh4KSArIDIgbG9nKHkpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21peC1leHBhbmQtcXVvdCcsXG4gICAga2luZDogJ21peGVyJyxcbiAgICB0aWVyOiAxLFxuICAgIHRpdGxlOiAnQ0hBTk5FTCBTUExJVDogUVVPVElFTlQgQlVTJyxcbiAgICBtb2RlOiAnZXhwYW5kJyxcbiAgICBsYXdUYWc6ICdRVU9USUVOVCBMQVcnLFxuICAgIGJhc2VEaXNwbGF5OiAnMicsXG4gICAgdGFyZ2V0SHRtbDogJ2xvZzxzdWI+Mjwvc3ViPig8c3BhbiBjbGFzcz1cImZyYWNcIj48c3BhbiBjbGFzcz1cImZyYWMtbnVtXCI+eDxzdXA+Mjwvc3VwPjwvc3Bhbj48c3BhbiBjbGFzcz1cImZyYWMtZGVuXCI+eTxzdXA+Mzwvc3VwPjwvc3Bhbj48L3NwYW4+KScsXG4gICAgaW5zdHJ1Y3Rpb246ICdFWFBBTkQ6IFBvc2l0aXZlIGZhZGVycyBhZGQgbG9nczsgbmVnYXRpdmUgZmFkZXJzIHN1YnRyYWN0IGRlbm9taW5hdG9yIGxvZ3MuJyxcbiAgICBjaGFubmVsczogW1xuICAgICAgeyBpZDogJ3gnLCBzeW1ib2w6ICd4JywgbGFiZWw6ICdDSCAxICh4KScsIHRhcmdldENvZWZmOiAyLCB0YXJnZXRSb3V0aW5nOiAnbnVtJywgaW5pdGlhbENvZWZmOiAwLCBpbml0aWFsUm91dGluZzogJ251bScgfSxcbiAgICAgIHsgaWQ6ICd5Jywgc3ltYm9sOiAneScsIGxhYmVsOiAnQ0ggMiAoeSknLCB0YXJnZXRDb2VmZjogLTMsIHRhcmdldFJvdXRpbmc6ICdkZW4nLCBpbml0aWFsQ29lZmY6IDAsIGluaXRpYWxSb3V0aW5nOiAnbnVtJyB9LFxuICAgICAgeyBpZDogJ3onLCBzeW1ib2w6ICd6JywgbGFiZWw6ICdDSCAzICh6KScsIHRhcmdldENvZWZmOiAwLCB0YXJnZXRSb3V0aW5nOiAnbnVtJywgaW5pdGlhbENvZWZmOiAwLCBpbml0aWFsUm91dGluZzogJ251bScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdRdW90aWVudCBsYXcgc3VidHJhY3RzIHRoZSBkZW5vbWluYXRvcjogMiBsb2dfMih4KSAtIDMgbG9nXzIoeSkuIExlYXZlIHogYXQgMC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtaXgtY29uZGVuc2UtMScsXG4gICAga2luZDogJ21peGVyJyxcbiAgICB0aWVyOiAxLFxuICAgIHRpdGxlOiAnTUFTVEVSIEJVUyBDT05ERU5TRTogMy1DSEFOTkVMJyxcbiAgICBtb2RlOiAnY29uZGVuc2UnLFxuICAgIGxhd1RhZzogJ0NPTUJJTkVEIExBV1MnLFxuICAgIGJhc2VEaXNwbGF5OiAnMTAnLFxuICAgIHRhcmdldEh0bWw6ICcyJm1pZGRvdDtsb2coeCkgKyBsb2coeSkgJm1pbnVzOyAzJm1pZGRvdDtsb2coeiknLFxuICAgIGluc3RydWN0aW9uOiAnQ09OREVOU0U6IFNldCBlYWNoIGNoYW5uZWwgZXhwb25lbnQgZmFkZXIgYW5kIHJvdXRlIE5VTSAoeCkgb3IgREVOICgvKS4nLFxuICAgIGNoYW5uZWxzOiBbXG4gICAgICB7IGlkOiAneCcsIHN5bWJvbDogJ3gnLCBsYWJlbDogJ0NIIDEgKHgpJywgdGFyZ2V0Q29lZmY6IDIsIHRhcmdldFJvdXRpbmc6ICdudW0nLCBpbml0aWFsQ29lZmY6IDEsIGluaXRpYWxSb3V0aW5nOiAnbnVtJyB9LFxuICAgICAgeyBpZDogJ3knLCBzeW1ib2w6ICd5JywgbGFiZWw6ICdDSCAyICh5KScsIHRhcmdldENvZWZmOiAxLCB0YXJnZXRSb3V0aW5nOiAnbnVtJywgaW5pdGlhbENvZWZmOiAwLCBpbml0aWFsUm91dGluZzogJ251bScgfSxcbiAgICAgIHsgaWQ6ICd6Jywgc3ltYm9sOiAneicsIGxhYmVsOiAnQ0ggMyAoeiknLCB0YXJnZXRDb2VmZjogMywgdGFyZ2V0Um91dGluZzogJ2RlbicsIGluaXRpYWxDb2VmZjogMSwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgXSxcbiAgICBoaW50OiAnQWRkZWQgbG9ncyBtdWx0aXBseSBpbiB0aGUgbnVtZXJhdG9yICh4XjIgeSk7IHN1YnRyYWN0ZWQgbG9ncyBkaXZpZGUgaW4gdGhlIGRlbm9taW5hdG9yICh6XjMpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21peC1leHBhbmQtbG4nLFxuICAgIGtpbmQ6ICdtaXhlcicsXG4gICAgdGllcjogMixcbiAgICB0aXRsZTogJ05BVFVSQUwgTE9HIEZVTEwgRVhQQU5TSU9OJyxcbiAgICBtb2RlOiAnZXhwYW5kJyxcbiAgICBsYXdUYWc6ICdDT01CSU5FRCBMQVdTJyxcbiAgICBiYXNlRGlzcGxheTogJ2UnLFxuICAgIHRhcmdldEh0bWw6ICdsbig8c3BhbiBjbGFzcz1cImZyYWNcIj48c3BhbiBjbGFzcz1cImZyYWMtbnVtXCI+eDxzdXA+NDwvc3VwPiAmbWlkZG90OyB5PC9zcGFuPjxzcGFuIGNsYXNzPVwiZnJhYy1kZW5cIj56PHN1cD4yPC9zdXA+PC9zcGFuPjwvc3Bhbj4pJyxcbiAgICBpbnN0cnVjdGlvbjogJ0VYUEFORDogU2V0IGVhY2ggY2hhbm5lbCBmYWRlciB0byBpdHMgc2lnbmVkIGxuIGNvZWZmaWNpZW50LicsXG4gICAgY2hhbm5lbHM6IFtcbiAgICAgIHsgaWQ6ICd4Jywgc3ltYm9sOiAneCcsIGxhYmVsOiAnQ0ggMSAoeCknLCB0YXJnZXRDb2VmZjogNCwgdGFyZ2V0Um91dGluZzogJ251bScsIGluaXRpYWxDb2VmZjogMCwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgICB7IGlkOiAneScsIHN5bWJvbDogJ3knLCBsYWJlbDogJ0NIIDIgKHkpJywgdGFyZ2V0Q29lZmY6IDEsIHRhcmdldFJvdXRpbmc6ICdudW0nLCBpbml0aWFsQ29lZmY6IDAsIGluaXRpYWxSb3V0aW5nOiAnbnVtJyB9LFxuICAgICAgeyBpZDogJ3onLCBzeW1ib2w6ICd6JywgbGFiZWw6ICdDSCAzICh6KScsIHRhcmdldENvZWZmOiAtMiwgdGFyZ2V0Um91dGluZzogJ2RlbicsIGluaXRpYWxDb2VmZjogMCwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgXSxcbiAgICBoaW50OiAnbG4oeF40IHkgLyB6XjIpID0gNCBsbih4KSArIDEgbG4oeSkgLSAyIGxuKHopLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21peC1jb25kZW5zZS0yJyxcbiAgICBraW5kOiAnbWl4ZXInLFxuICAgIHRpZXI6IDIsXG4gICAgdGl0bGU6ICdEVUFMIERFTk9NSU5BVE9SIENPTkRFTlNFJyxcbiAgICBtb2RlOiAnY29uZGVuc2UnLFxuICAgIGxhd1RhZzogJ1FVT1RJRU5UIExBVycsXG4gICAgYmFzZURpc3BsYXk6ICcyJyxcbiAgICB0YXJnZXRIdG1sOiAnMyZtaWRkb3Q7bG9nPHN1Yj4yPC9zdWI+KHgpICZtaW51czsgMiZtaWRkb3Q7bG9nPHN1Yj4yPC9zdWI+KHkpICZtaW51czsgbG9nPHN1Yj4yPC9zdWI+KHopJyxcbiAgICBpbnN0cnVjdGlvbjogJ0NPTkRFTlNFOiBSb3V0ZSBzdWJ0cmFjdGVkIGNoYW5uZWxzIHRvIERFTiAoLykgYW5kIGRpYWwgZXhwb25lbnRzLicsXG4gICAgY2hhbm5lbHM6IFtcbiAgICAgIHsgaWQ6ICd4Jywgc3ltYm9sOiAneCcsIGxhYmVsOiAnQ0ggMSAoeCknLCB0YXJnZXRDb2VmZjogMywgdGFyZ2V0Um91dGluZzogJ251bScsIGluaXRpYWxDb2VmZjogMSwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgICB7IGlkOiAneScsIHN5bWJvbDogJ3knLCBsYWJlbDogJ0NIIDIgKHkpJywgdGFyZ2V0Q29lZmY6IDIsIHRhcmdldFJvdXRpbmc6ICdkZW4nLCBpbml0aWFsQ29lZmY6IDEsIGluaXRpYWxSb3V0aW5nOiAnbnVtJyB9LFxuICAgICAgeyBpZDogJ3onLCBzeW1ib2w6ICd6JywgbGFiZWw6ICdDSCAzICh6KScsIHRhcmdldENvZWZmOiAxLCB0YXJnZXRSb3V0aW5nOiAnZGVuJywgaW5pdGlhbENvZWZmOiAwLCBpbml0aWFsUm91dGluZzogJ251bScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdCb3RoIHkgYW5kIHogYXJlIHN1YnRyYWN0ZWQsIHNvIGJvdGggZ28gdG8gdGhlIGRlbm9taW5hdG9yOiBsb2dfMih4XjMgLyAoeV4yIHopKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtaXgtZXhwYW5kLXBvd2VyJyxcbiAgICBraW5kOiAnbWl4ZXInLFxuICAgIHRpZXI6IDMsXG4gICAgdGl0bGU6ICdORVNURUQgUE9XRVIgJiBRVU9USUVOVCBNSVgnLFxuICAgIG1vZGU6ICdleHBhbmQnLFxuICAgIGxhd1RhZzogJ1BPV0VSIExBVycsXG4gICAgYmFzZURpc3BsYXk6ICcxMCcsXG4gICAgdGFyZ2V0SHRtbDogJ2xvZzxzdWI+MTA8L3N1Yj4oPHNwYW4gY2xhc3M9XCJmcmFjXCI+PHNwYW4gY2xhc3M9XCJmcmFjLW51bVwiPnk8c3VwPjM8L3N1cD48L3NwYW4+PHNwYW4gY2xhc3M9XCJmcmFjLWRlblwiPng8c3VwPjI8L3N1cD4gJm1pZGRvdDsgejxzdXA+Mzwvc3VwPjwvc3Bhbj48L3NwYW4+KScsXG4gICAgaW5zdHJ1Y3Rpb246ICdFWFBBTkQ6IFdhdGNoIHdoaWNoIGNoYW5uZWxzIGFyZSBpbiB0aGUgZGVub21pbmF0b3IhJyxcbiAgICBjaGFubmVsczogW1xuICAgICAgeyBpZDogJ3gnLCBzeW1ib2w6ICd4JywgbGFiZWw6ICdDSCAxICh4KScsIHRhcmdldENvZWZmOiAtMiwgdGFyZ2V0Um91dGluZzogJ2RlbicsIGluaXRpYWxDb2VmZjogMCwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgICB7IGlkOiAneScsIHN5bWJvbDogJ3knLCBsYWJlbDogJ0NIIDIgKHkpJywgdGFyZ2V0Q29lZmY6IDMsIHRhcmdldFJvdXRpbmc6ICdudW0nLCBpbml0aWFsQ29lZmY6IDAsIGluaXRpYWxSb3V0aW5nOiAnbnVtJyB9LFxuICAgICAgeyBpZDogJ3onLCBzeW1ib2w6ICd6JywgbGFiZWw6ICdDSCAzICh6KScsIHRhcmdldENvZWZmOiAtMywgdGFyZ2V0Um91dGluZzogJ2RlbicsIGluaXRpYWxDb2VmZjogMCwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgXSxcbiAgICBoaW50OiAneV4zIGlzIGluIHRoZSBudW1lcmF0b3IgKCszKSwgd2hpbGUgeF4yICgtMikgYW5kIHpeMyAoLTMpIGFyZSBpbiB0aGUgZGVub21pbmF0b3IuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWl4LWNvbmRlbnNlLWxuJyxcbiAgICBraW5kOiAnbWl4ZXInLFxuICAgIHRpZXI6IDMsXG4gICAgdGl0bGU6ICdTRUlTTUlDIERFQ0FZIEJVUyBDT05ERU5TRScsXG4gICAgbW9kZTogJ2NvbmRlbnNlJyxcbiAgICBsYXdUYWc6ICdDT01CSU5FRCBMQVdTJyxcbiAgICBiYXNlRGlzcGxheTogJ2UnLFxuICAgIHRhcmdldEh0bWw6ICc0Jm1pZGRvdDtsbih5KSArIDImbWlkZG90O2xuKHopICZtaW51czsgMiZtaWRkb3Q7bG4oeCknLFxuICAgIGluc3RydWN0aW9uOiAnQ09OREVOU0U6IE1hdGNoIGV4cG9uZW50IG1hZ25pdHVkZXMgYW5kIE5VTSAvIERFTiBzd2l0Y2hlcy4nLFxuICAgIGNoYW5uZWxzOiBbXG4gICAgICB7IGlkOiAneCcsIHN5bWJvbDogJ3gnLCBsYWJlbDogJ0NIIDEgKHgpJywgdGFyZ2V0Q29lZmY6IDIsIHRhcmdldFJvdXRpbmc6ICdkZW4nLCBpbml0aWFsQ29lZmY6IDEsIGluaXRpYWxSb3V0aW5nOiAnbnVtJyB9LFxuICAgICAgeyBpZDogJ3knLCBzeW1ib2w6ICd5JywgbGFiZWw6ICdDSCAyICh5KScsIHRhcmdldENvZWZmOiA0LCB0YXJnZXRSb3V0aW5nOiAnbnVtJywgaW5pdGlhbENvZWZmOiAxLCBpbml0aWFsUm91dGluZzogJ251bScgfSxcbiAgICAgIHsgaWQ6ICd6Jywgc3ltYm9sOiAneicsIGxhYmVsOiAnQ0ggMyAoeiknLCB0YXJnZXRDb2VmZjogMiwgdGFyZ2V0Um91dGluZzogJ251bScsIGluaXRpYWxDb2VmZjogMSwgaW5pdGlhbFJvdXRpbmc6ICdudW0nIH0sXG4gICAgXSxcbiAgICBoaW50OiAneV40IGFuZCB6XjIgbXVsdGlwbHkgaW4gTlVNOyB4XjIgZGl2aWRlcyBpbiBERU4gLT4gbG4oeV40IHpeMiAvIHheMikuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTT0xWRVJfQ0hBTExFTkdFUzogU29sdmVyQ2hhbGxlbmdlW10gPSBbXG4gIHtcbiAgICBpZDogJ3NvbC1leHQtMScsXG4gICAga2luZDogJ3NvbHZlcicsXG4gICAgdGllcjogMSxcbiAgICB0aXRsZTogJ0RPTUFJTiBGSUxURVI6IEVYVFJBTkVPVVMgVFJBUCcsXG4gICAgc3ViVHlwZTogJ2V4dHJhbmVvdXMnLFxuICAgIHRlbGVtZXRyeUxhYmVsOiAnQ29uZGVuc2VkIGxvZ18yKHgpICsgbG9nXzIoeCAtIDIpID0gMyAgLT4gIHheMiAtIDJ4IC0gOCA9IDAnLFxuICAgIGVxdWF0aW9uSHRtbDogJ2xvZzxzdWI+Mjwvc3ViPih4KSArIGxvZzxzdWI+Mjwvc3ViPih4ICZtaW51czsgMikgPSAzJyxcbiAgICBpbnN0cnVjdGlvbjogJ0xPQ0sgdmFsaWQgcm9vdHMgKGFsbCBsb2cgYXJndW1lbnRzID4gMCkgYW5kIERJU0NBUkQgZXh0cmFuZW91cyByb290cy4nLFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIHZhbHVlOiA0LCBkaXNwbGF5OiAneCA9IDQnLCBpc0V4dHJhbmVvdXM6IGZhbHNlLCBkb21haW5DaGVjazogJ2FyZ3M6IDQgPiAwIGFuZCAyID4gMCcgfSxcbiAgICAgIHsgaWQ6ICdjMicsIHZhbHVlOiAtMiwgZGlzcGxheTogJ3ggPSAtMicsIGlzRXh0cmFuZW91czogdHJ1ZSwgZG9tYWluQ2hlY2s6ICdhcmdzOiAtMiA8PSAwIChJTlZBTElEKScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdMb2cgYXJndW1lbnRzIG11c3QgYmUgc3RyaWN0bHkgcG9zaXRpdmUgKD4gMCkuIFBsdWdnaW5nIHggPSAtMiBpbnRvIGxvZ18yKHgpIGlzIHVuZGVmaW5lZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2wtZGlyLTEnLFxuICAgIGtpbmQ6ICdzb2x2ZXInLFxuICAgIHRpZXI6IDEsXG4gICAgdGl0bGU6ICdFWFBPTkVOVElBTCBHUk9XVEggQ0FMSUJSQVRJT04nLFxuICAgIHN1YlR5cGU6ICdkaXJlY3QnLFxuICAgIHRlbGVtZXRyeUxhYmVsOiAnQWZ0ZXJzaG9jayBjb3VudCBkb3VibGVzIGhvdXJseTogMl4oeCArIDEpID0gMzInLFxuICAgIGVxdWF0aW9uSHRtbDogJzI8c3VwPnggKyAxPC9zdXA+ID0gMzInLFxuICAgIGluc3RydWN0aW9uOiAnU29sdmUgZm9yIHggdXNpbmcgbG9nYXJpdGhtcyBvciBtYXRjaGluZyBiYXNlcy4nLFxuICAgIGFuc3dlcjogNCxcbiAgICBmYWRlclN0b3BzOiBbMCwgMSwgMiwgMywgNCwgNSwgNiwgNywgOF0sXG4gICAgaGludDogJ1NpbmNlIDMyID0gMl41LCBzZXQgeCArIDEgPSA1LCB3aGljaCBnaXZlcyB4ID0gNC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2wtZXh0LTInLFxuICAgIGtpbmQ6ICdzb2x2ZXInLFxuICAgIHRpZXI6IDIsXG4gICAgdGl0bGU6ICdOQVRVUkFMIExPRyBRVUFEUkFUSUMgRklMVEVSJyxcbiAgICBzdWJUeXBlOiAnZXh0cmFuZW91cycsXG4gICAgdGVsZW1ldHJ5TGFiZWw6ICdsbih4ICsgMykgKyBsbih4IC0gMSkgPSBsbig1KSAgLT4gIHheMiArIDJ4IC0gOCA9IDAnLFxuICAgIGVxdWF0aW9uSHRtbDogJ2xuKHggKyAzKSArIGxuKHggJm1pbnVzOyAxKSA9IGxuKDUpJyxcbiAgICBpbnN0cnVjdGlvbjogJ1Rlc3QgZWFjaCBjYW5kaWRhdGUgaW4gQk9USCBsbiguLi4pIHRlcm1zLiBEaXNjYXJkIGFueSBhcmcgPD0gMC4nLFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIHZhbHVlOiAyLCBkaXNwbGF5OiAneCA9IDInLCBpc0V4dHJhbmVvdXM6IGZhbHNlLCBkb21haW5DaGVjazogJ2FyZ3M6IDUgPiAwIGFuZCAxID4gMCcgfSxcbiAgICAgIHsgaWQ6ICdjMicsIHZhbHVlOiAtNCwgZGlzcGxheTogJ3ggPSAtNCcsIGlzRXh0cmFuZW91czogdHJ1ZSwgZG9tYWluQ2hlY2s6ICdhcmdzOiAtMSA8PSAwLCAtNSA8PSAwJyB9LFxuICAgIF0sXG4gICAgaGludDogJ0F0IHggPSAyLCAoMiszKT01IGFuZCAoMi0xKT0xIGFyZSBwb3NpdGl2ZS4gQXQgeCA9IC00LCBib3RoIGFyZ3VtZW50cyBhcmUgbmVnYXRpdmUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29sLWRpci0yJyxcbiAgICBraW5kOiAnc29sdmVyJyxcbiAgICB0aWVyOiAyLFxuICAgIHRpdGxlOiAnREVDSUJFTCBBTVAgRVFVQVRJT04nLFxuICAgIHN1YlR5cGU6ICdkaXJlY3QnLFxuICAgIHRlbGVtZXRyeUxhYmVsOiAnTWFzdGVyIGFtcCBzdGFnZTogMyAmbWlkZG90OyAxMF54ID0gMywwMDAnLFxuICAgIGVxdWF0aW9uSHRtbDogJzMgJm1pZGRvdDsgMTA8c3VwPng8L3N1cD4gPSAzLDAwMCcsXG4gICAgaW5zdHJ1Y3Rpb246ICdJc29sYXRlIDEwXnggZmlyc3QsIHRoZW4gYXBwbHkgbG9nXzEwIHRvIHNvbHZlIGZvciB4LicsXG4gICAgYW5zd2VyOiAzLFxuICAgIGZhZGVyU3RvcHM6IFswLCAxLCAyLCAzLCA0LCA1LCA2XSxcbiAgICBoaW50OiAnRGl2aWRlIGJvdGggc2lkZXMgYnkgMyB0byBnZXQgMTBeeCA9IDEsMDAwLCB0aGVuIHggPSBsb2dfMTAoMSwwMDApID0gMy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2wtZXh0LTMnLFxuICAgIGtpbmQ6ICdzb2x2ZXInLFxuICAgIHRpZXI6IDIsXG4gICAgdGl0bGU6ICdaRVJPLUFSR1VNRU5UIFRSQVAgQ0hFQ0snLFxuICAgIHN1YlR5cGU6ICdleHRyYW5lb3VzJyxcbiAgICB0ZWxlbWV0cnlMYWJlbDogJ2xvZyh4XjIgLSA5KSA9IGxvZygzeCAtIDkpICAtPiAgeF4yIC0gM3ggPSAwJyxcbiAgICBlcXVhdGlvbkh0bWw6ICdsb2coeDxzdXA+Mjwvc3VwPiAmbWludXM7IDkpID0gbG9nKDN4ICZtaW51czsgOSknLFxuICAgIGluc3RydWN0aW9uOiAnQ2hlY2sgd2hldGhlciB4ID0gMCBvciB4ID0gMyBtYWtlcyBhbiBhcmd1bWVudCA8PSAwISAoQm90aCBjYW4gYmUgZXh0cmFuZW91cyEpJyxcbiAgICBjYW5kaWRhdGVzOiBbXG4gICAgICB7IGlkOiAnYzEnLCB2YWx1ZTogMCwgZGlzcGxheTogJ3ggPSAwJywgaXNFeHRyYW5lb3VzOiB0cnVlLCBkb21haW5DaGVjazogJ2FyZzogMCAtIDkgPSAtOSA8PSAwJyB9LFxuICAgICAgeyBpZDogJ2MyJywgdmFsdWU6IDMsIGRpc3BsYXk6ICd4ID0gMycsIGlzRXh0cmFuZW91czogdHJ1ZSwgZG9tYWluQ2hlY2s6ICdhcmc6IDkgLSA5ID0gMCA8PSAwJyB9LFxuICAgIF0sXG4gICAgaGludDogJ1dhdGNoIG91dCEgbG9nKDApIGlzIEFMU08gdW5kZWZpbmVkLiBCb3RoIHggPSAwICgtOSkgYW5kIHggPSAzICgwKSBtdXN0IGJlIGRpc2NhcmRlZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2wtZGlyLTMnLFxuICAgIGtpbmQ6ICdzb2x2ZXInLFxuICAgIHRpZXI6IDMsXG4gICAgdGl0bGU6ICdTRUlTTUlDIEVRVUFUSU9OIFNPTFZFUicsXG4gICAgc3ViVHlwZTogJ2RpcmVjdCcsXG4gICAgdGVsZW1ldHJ5TGFiZWw6ICdJbnZlcnQgbG9nXzMoMnggLSAxKSA9IDIgdG8gZmluZCByZXNvbmFudCBmcmVxdWVuY3kgeCcsXG4gICAgZXF1YXRpb25IdG1sOiAnbG9nPHN1Yj4zPC9zdWI+KDJ4ICZtaW51czsgMSkgPSAyJyxcbiAgICBpbnN0cnVjdGlvbjogJ0NvbnZlcnQgdG8gZXhwb25lbnRpYWwgZm9ybSAzXjIgPSAyeCAtIDEgYW5kIHNvbHZlIGZvciB4LicsXG4gICAgYW5zd2VyOiA1LFxuICAgIGZhZGVyU3RvcHM6IFsxLCAyLCAzLCA0LCA1LCA2LCA3LCA4LCA5XSxcbiAgICBoaW50OiAnM14yID0gOSwgc28gMnggLSAxID0gOSAtPiAyeCA9IDEwIC0+IHggPSA1LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvbC1leHQtNCcsXG4gICAga2luZDogJ3NvbHZlcicsXG4gICAgdGllcjogMyxcbiAgICB0aXRsZTogJ01VTFRJLUNBTkRJREFURSBTRUlTTUlDIEZJTFRFUicsXG4gICAgc3ViVHlwZTogJ2V4dHJhbmVvdXMnLFxuICAgIHRlbGVtZXRyeUxhYmVsOiAnbG9nXzEwKHgpICsgbG9nXzEwKHggLSAzKSA9IDEgIC0+ICB4XjIgLSAzeCAtIDEwID0gMCcsXG4gICAgZXF1YXRpb25IdG1sOiAnbG9nPHN1Yj4xMDwvc3ViPih4KSArIGxvZzxzdWI+MTA8L3N1Yj4oeCAmbWludXM7IDMpID0gMScsXG4gICAgaW5zdHJ1Y3Rpb246ICdMb2NrIHZhbGlkIHJvb3QocykgYW5kIGRpc2NhcmQgZXh0cmFuZW91cyBuZWdhdGl2ZS1hcmd1bWVudCByb290KHMpLicsXG4gICAgY2FuZGlkYXRlczogW1xuICAgICAgeyBpZDogJ2MxJywgdmFsdWU6IC0yLCBkaXNwbGF5OiAneCA9IC0yJywgaXNFeHRyYW5lb3VzOiB0cnVlLCBkb21haW5DaGVjazogJ2FyZ3M6IC0yIDw9IDAsIC01IDw9IDAnIH0sXG4gICAgICB7IGlkOiAnYzInLCB2YWx1ZTogNSwgZGlzcGxheTogJ3ggPSA1JywgaXNFeHRyYW5lb3VzOiBmYWxzZSwgZG9tYWluQ2hlY2s6ICdhcmdzOiA1ID4gMCwgMiA+IDAnIH0sXG4gICAgICB7IGlkOiAnYzMnLCB2YWx1ZTogMiwgZGlzcGxheTogJ3ggPSAyJywgaXNFeHRyYW5lb3VzOiB0cnVlLCBkb21haW5DaGVjazogJ2FyZzogMiAtIDMgPSAtMSA8PSAwJyB9LFxuICAgIF0sXG4gICAgaGludDogJ09ubHkgeCA9IDUgc2F0aXNmaWVzIGJvdGggeCA+IDAgYW5kIHggLSAzID4gMCAoYW5kIDUgeCAyID0gMTAgPSAxMF4xKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2wtZGlyLTQnLFxuICAgIGtpbmQ6ICdzb2x2ZXInLFxuICAgIHRpZXI6IDMsXG4gICAgdGl0bGU6ICdFVUxFUiBaRVJPLUNST1NTSU5HIFNPTFZFUicsXG4gICAgc3ViVHlwZTogJ2RpcmVjdCcsXG4gICAgdGVsZW1ldHJ5TGFiZWw6ICdsbih4IC0gNCkgPSAwICAtPiAgZmluZCBjYWxpYnJhdGVkIG9mZnNldCB4JyxcbiAgICBlcXVhdGlvbkh0bWw6ICdsbih4ICZtaW51czsgNCkgPSAwJyxcbiAgICBpbnN0cnVjdGlvbjogJ1VzZSBlXjAgPSAxIHRvIHNvbHZlIGZvciB4LicsXG4gICAgYW5zd2VyOiA1LFxuICAgIGZhZGVyU3RvcHM6IFsxLCAyLCAzLCA0LCA1LCA2LCA3LCA4XSxcbiAgICBoaW50OiAnbG4oeCAtIDQpID0gMCBtZWFucyB4IC0gNCA9IGVeMCA9IDEsIHNvIHggPSA1LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1BJS0VfT1ZFUlJJREVTOiBTcGlrZU92ZXJyaWRlW10gPSBbXG4gIHsgYmFzZTogJzEwJywgcmVzdWx0RGlzcGxheTogJzEsMDAwJywgYW5zd2VyOiAzLCBwcm9tcHRIdG1sOiAnMTA8c3VwPj88L3N1cD4gPSAxLDAwMCcgfSxcbiAgeyBiYXNlOiAnMTAnLCByZXN1bHREaXNwbGF5OiAnMTAwJywgYW5zd2VyOiAyLCBwcm9tcHRIdG1sOiAnMTA8c3VwPj88L3N1cD4gPSAxMDAnIH0sXG4gIHsgYmFzZTogJzInLCByZXN1bHREaXNwbGF5OiAnMTYnLCBhbnN3ZXI6IDQsIHByb21wdEh0bWw6ICcyPHN1cD4/PC9zdXA+ID0gMTYnIH0sXG4gIHsgYmFzZTogJzInLCByZXN1bHREaXNwbGF5OiAnOCcsIGFuc3dlcjogMywgcHJvbXB0SHRtbDogJzI8c3VwPj88L3N1cD4gPSA4JyB9LFxuICB7IGJhc2U6ICcyJywgcmVzdWx0RGlzcGxheTogJzMyJywgYW5zd2VyOiA1LCBwcm9tcHRIdG1sOiAnMjxzdXA+Pzwvc3VwPiA9IDMyJyB9LFxuICB7IGJhc2U6ICcxMCcsIHJlc3VsdERpc3BsYXk6ICcxMCwwMDAnLCBhbnN3ZXI6IDQsIHByb21wdEh0bWw6ICcxMDxzdXA+Pzwvc3VwPiA9IDEwLDAwMCcgfSxcbiAgeyBiYXNlOiAnZScsIHJlc3VsdERpc3BsYXk6ICdlPHN1cD41PC9zdXA+JywgYW5zd2VyOiA1LCBwcm9tcHRIdG1sOiAnbG4oZTxzdXA+NTwvc3VwPikgPSA/JyB9LFxuICB7IGJhc2U6ICczJywgcmVzdWx0RGlzcGxheTogJzI3JywgYW5zd2VyOiAzLCBwcm9tcHRIdG1sOiAnMzxzdXA+Pzwvc3VwPiA9IDI3JyB9LFxuICB7IGJhc2U6ICcxMCcsIHJlc3VsdERpc3BsYXk6ICcxJywgYW5zd2VyOiAwLCBwcm9tcHRIdG1sOiAnMTA8c3VwPj88L3N1cD4gPSAxJyB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkU2hpZnREZWNrKHNoaWZ0TnVtYmVyOiBudW1iZXIpOiBTdHVkaW9DaGFsbGVuZ2VbXSB7XG4gIC8vIFJvdGF0ZSBzdGFydGluZyBvZmZzZXRzIGJ5IHNoaWZ0TnVtYmVyIHNvIGVhY2ggc2hpZnQgZmVlbHMgZnJlc2ggd2hpbGUgZ3VhcmFudGVlaW5nXG4gIC8vIDMgQ29udmVydGVyIC0+IDMgTWl4ZXIgLT4gMyBTb2x2ZXIgY2hhbGxlbmdlcyBwZXIgOS1zdGFnZSBzaGlmdC5cbiAgY29uc3QgcGljazMgPSA8VCw+KGFycjogVFtdLCBvZmZzZXQ6IG51bWJlcik6IFRbXSA9PiB7XG4gICAgY29uc3Qgb3V0OiBUW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgb3V0LnB1c2goYXJyWyhvZmZzZXQgKyBpKSAlIGFyci5sZW5ndGhdKTtcbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfTtcbiAgY29uc3Qgb2ZmID0gKHNoaWZ0TnVtYmVyIC0gMSkgKiAzO1xuICByZXR1cm4gW1xuICAgIC4uLnBpY2szKENPTlZFUlRFUl9DSEFMTEVOR0VTLCBvZmYpLFxuICAgIC4uLnBpY2szKE1JWEVSX0NIQUxMRU5HRVMsIG9mZiksXG4gICAgLi4ucGljazMoU09MVkVSX0NIQUxMRU5HRVMsIG9mZiksXG4gIF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGF0aW9uRGVjayhraW5kOiAnY29udmVydGVyJyB8ICdtaXhlcicgfCAnc29sdmVyJyk6IFN0dWRpb0NoYWxsZW5nZVtdIHtcbiAgaWYgKGtpbmQgPT09ICdjb252ZXJ0ZXInKSByZXR1cm4gWy4uLkNPTlZFUlRFUl9DSEFMTEVOR0VTXTtcbiAgaWYgKGtpbmQgPT09ICdtaXhlcicpIHJldHVybiBbLi4uTUlYRVJfQ0hBTExFTkdFU107XG4gIHJldHVybiBbLi4uU09MVkVSX0NIQUxMRU5HRVNdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGlja1NwaWtlT3ZlcnJpZGUoaW5kZXg6IG51bWJlcik6IFNwaWtlT3ZlcnJpZGUge1xuICByZXR1cm4gU1BJS0VfT1ZFUlJJREVTW01hdGguYWJzKGluZGV4KSAlIFNQSUtFX09WRVJSSURFUy5sZW5ndGhdO1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTdHVkaW9BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ29uc29sZVJlbmRlcmVyLCB0eXBlIFZpc3VhbFRlbGVtZXRyeSB9IGZyb20gJy4vY2FudmFzUmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgYnVpbGRTaGlmdERlY2ssXG4gIGdldFN0YXRpb25EZWNrLFxuICBwaWNrU3Bpa2VPdmVycmlkZSxcbn0gZnJvbSAnLi9jaGFsbGVuZ2VzJztcbmltcG9ydCB0eXBlIHtcbiAgQnVzUm91dGluZyxcbiAgQ2hhbGxlbmdlS2luZCxcbiAgQ29udmVydGVyQ2hhbGxlbmdlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTWl4ZXJDaGFsbGVuZ2UsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU29sdmVyQ2hhbGxlbmdlLFxuICBTcGlrZU92ZXJyaWRlLFxuICBTdGF0aW9uTW9kZSxcbiAgU3R1ZGlvQ2hhbGxlbmdlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBzaGlmdHNDb21wbGV0ZWQ6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IE1BWF9MSVZFUyA9IDQ7XG5cbmNsYXNzIERlY2liZWxMb2dDb25zb2xlQXBwIHtcbiAgcHJpdmF0ZSBhdWRpbzogU3R1ZGlvQXVkaW87XG4gIHByaXZhdGUgcmVuZGVyZXI6IENvbnNvbGVSZW5kZXJlcjtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIG1vZGU6IFN0YXRpb25Nb2RlID0gJ3NoaWZ0JztcbiAgcHJpdmF0ZSBzaGlmdCA9IDE7XG4gIHByaXZhdGUgZGVjazogU3R1ZGlvQ2hhbGxlbmdlW10gPSBidWlsZFNoaWZ0RGVjaygxKTtcbiAgcHJpdmF0ZSBzdGFnZUluZGV4ID0gMDtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHNoaWZ0c0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IE1BWF9MSVZFUztcbiAgcHJpdmF0ZSBjYWxpYnJhdGVkQ291bnQgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcblxuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNwaWtlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc3Bpa2VPdmVycmlkZTogU3Bpa2VPdmVycmlkZSA9IHBpY2tTcGlrZU92ZXJyaWRlKDApO1xuICBwcml2YXRlIHNwaWtlQ291bnRlciA9IDA7XG4gIHByaXZhdGUgc2hvd0hpbnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmZWVkYmFja01zZyA9ICcnO1xuICBwcml2YXRlIGZlZWRiYWNrS2luZDogJ25ldXRyYWwnIHwgJ29rJyB8ICdlcnInID0gJ25ldXRyYWwnO1xuXG4gIC8vIEludGVyYWN0aXZlIHN0YXRpb24gaW5wdXQgc3RhdGVzXG4gIHByaXZhdGUgY29udklucHV0U3RyID0gJyc7XG4gIHByaXZhdGUgY29udkZhZGVySW5kZXggPSAwO1xuXG4gIHByaXZhdGUgbWl4ZXJDb2VmZnM6IG51bWJlcltdID0gWzAsIDAsIDBdO1xuICBwcml2YXRlIG1peGVyUm91dGluZ3M6IEJ1c1JvdXRpbmdbXSA9IFsnbnVtJywgJ251bScsICdudW0nXTtcblxuICBwcml2YXRlIHNvbHZlcklucHV0U3RyID0gJyc7XG4gIHByaXZhdGUgc29sdmVyRmFkZXJJbmRleCA9IDA7XG4gIC8vIE1hcCBjYW5kaWRhdGUgaWQgLT4gJ3ZhbGlkJyB8ICdkaXNjYXJkJyB8ICd1bnNldCdcbiAgcHJpdmF0ZSBzb2x2ZXJDYW5kaWRhdGVDaG9pY2VzOiBSZWNvcmQ8c3RyaW5nLCAndmFsaWQnIHwgJ2Rpc2NhcmQnIHwgJ3Vuc2V0Jz4gPSB7fTtcbiAgcHJpdmF0ZSBzb2x2ZXJSZXZlYWxlZENoZWNrczogUmVjb3JkPHN0cmluZywgYm9vbGVhbj4gPSB7fTtcblxuICBwcml2YXRlIHRlbGVtZXRyeTogVmlzdWFsVGVsZW1ldHJ5ID0ge1xuICAgIHRpbWU6IDAsXG4gICAgc3Bpa2VBY3RpdmU6IGZhbHNlLFxuICAgIHNwaWtlRmxhc2g6IDAsXG4gICAgc3VjY2Vzc0ZsYXNoOiAwLFxuICAgIGZhZGVyRW5lcmd5OiAwLjQ1LFxuICAgIHRhcmdldEVuZXJneTogMC41LFxuICAgIGNoYW5uZWxMZXZlbHM6IFswLjM1LCAwLjQ1LCAwLjNdLFxuICAgIHBhdXNlZDogZmFsc2UsXG4gIH07XG5cbiAgcHJpdmF0ZSBsYXN0UmFmVGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZFNoaWZ0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMaXZlc0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG1vZGVCdXR0b25zITogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG5cbiAgcHJpdmF0ZSBzdHVkaW9TaGVsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVPdmVyT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwaWtlQmFubmVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3Bpa2VQcm9tcHRFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwaWtlT3B0aW9uc0VsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGF0aW9uQmFkZ2VFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYWxsZW5nZVRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlUZXh0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFnZUJvZHlFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50Qm94RWwhOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IFN0dWRpb0F1ZGlvKGZhbHNlKTtcbiAgICBjb25zdCBiZ0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZ0NhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IHNjb3BlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3BlQ2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgQ29uc29sZVJlbmRlcmVyKGJnQ2FudmFzLCBzY29wZUNhbnZhcyk7XG5cbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLmxvYWRDaGFsbGVuZ2UodGhpcy5kZWNrWzBdKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb20oKTogdm9pZCB7XG4gICAgdGhpcy5zdHVkaW9TaGVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHVkaW9TaGVsbCcpITtcbiAgICB0aGlzLmh1ZFNoaWZ0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkU2hpZnQnKSE7XG4gICAgdGhpcy5odWRTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZFNjb3JlJykhO1xuICAgIHRoaXMuaHVkU3RyZWFrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkU3RyZWFrJykhO1xuICAgIHRoaXMuaHVkTGl2ZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWRMaXZlcycpITtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZUJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubW9kZUJ1dHRvbnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1vZGUtdGFiJyk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZU92ZXJsYXknKSE7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZU92ZXJPdmVybGF5JykhO1xuICAgIHRoaXMuc3Bpa2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Bpa2VCYW5uZXInKSE7XG4gICAgdGhpcy5zcGlrZVByb21wdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwaWtlUHJvbXB0JykhO1xuICAgIHRoaXMuc3Bpa2VPcHRpb25zRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Bpa2VPcHRpb25zJykhO1xuXG4gICAgdGhpcy5zdGF0aW9uQmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0aW9uQmFkZ2UnKSE7XG4gICAgdGhpcy5jaGFsbGVuZ2VUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYWxsZW5nZVRpdGxlJykhO1xuICAgIHRoaXMudGVsZW1ldHJ5VGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVtZXRyeVRleHQnKSE7XG4gICAgdGhpcy5zdGFnZUJvZHlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZUJvZHknKSE7XG4gICAgdGhpcy5mZWVkYmFja0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrQmFyJykhO1xuICAgIHRoaXMuaGludEJveEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnRCb3gnKSE7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ2RlY2liZWxfY29uc29sZV9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBzYXZlZC5oaWdoU2NvcmUgOiAwO1xuICAgICAgICB0aGlzLmJlc3RTdHJlYWsgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFN0cmVhaykgPyBzYXZlZC5iZXN0U3RyZWFrIDogMDtcbiAgICAgICAgdGhpcy5zaGlmdHNDb21wbGV0ZWQgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuc2hpZnRzQ29tcGxldGVkKSA/IHNhdmVkLnNoaWZ0c0NvbXBsZXRlZCA6IDA7XG4gICAgICAgIGlmICh0eXBlb2Ygc2F2ZWQubXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQoc2F2ZWQubXV0ZWQpO1xuICAgICAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBzdG9yYWdlIGVycm9yc1xuICAgIH1cblxuICAgIGNvbnN0IHRpdGxlQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZUJlc3RTY29yZScpO1xuICAgIGlmICh0aXRsZUJlc3QpIHtcbiAgICAgIHRpdGxlQmVzdC50ZXh0Q29udGVudCA9IHRoaXMuaGlnaFNjb3JlID4gMCA/IGBCRVNUOiAke3RoaXMuaGlnaFNjb3JlfWAgOiAnU1RVRElPIFJFQURZJztcbiAgICB9XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgZGVjaWJlbF9jb25zb2xlX3NhdmU6IHRoaXMuYnVpbGRTYXZlRGF0YSgpLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlRGF0YSgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTdHJlYWs6IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspLFxuICAgICAgc2hpZnRzQ29tcGxldGVkOiB0aGlzLnNoaWZ0c0NvbXBsZXRlZCxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0U2F2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnZGVjaWJlbF9jb25zb2xlX3NhdmUnLCB0aGlzLmJ1aWxkU2F2ZURhdGEoKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnRTaGlmdEJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHN0YXJ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoVG9nZ2xlKHRydWUpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KCdzaGlmdCcpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50aXRsZS1zdGF0aW9uLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoVG9nZ2xlKHRydWUpO1xuICAgICAgICBjb25zdCBtID0gKGJ0bi5kYXRhc2V0Lm1vZGUgYXMgU3RhdGlvbk1vZGUpIHx8ICdzaGlmdCc7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdChtKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgcmVzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN0YXJ0U2hpZnRCdG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICByZXN0YXJ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoVG9nZ2xlKHRydWUpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMubW9kZSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBuZXh0U2hpZnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dFNoaWZ0QnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgbmV4dFNoaWZ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoVG9nZ2xlKHRydWUpO1xuICAgICAgdGhpcy5zaGlmdCArPSAxO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMubW9kZSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIGlmICghbXV0ZWQpIHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGVCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoVG9nZ2xlKHRydWUpO1xuICAgICAgICBjb25zdCBtID0gKGJ0bi5kYXRhc2V0Lm1vZGUgYXMgU3RhdGlvbk1vZGUpIHx8ICdzaGlmdCc7XG4gICAgICAgIHRoaXMuc2VsZWN0TW9kZShtKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgaGludEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50QnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgaGludEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUtleVByZXNzKCk7XG4gICAgICB0aGlzLnNob3dIaW50ID0gIXRoaXMuc2hvd0hpbnQ7XG4gICAgICB0aGlzLnJlbmRlckhpbnRCb3goKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHRoaXMuaGFuZGxlS2V5RG93bihlKSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nO1xuICAgIHRoaXMubXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tdXRlZCcsIG11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoJ3NoaWZ0Jyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBnYW1lcGxheSBrZXlib2FyZCBjb250cm9sc1xuICAgIGlmICh0aGlzLnNwaWtlQWN0aXZlKSB7XG4gICAgICBpZiAoL15bMC05XSQvLnRlc3QoZS5rZXkpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdHRlbXB0U3Bpa2VPdmVycmlkZShOdW1iZXIoZS5rZXkpKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjaCA9IHRoaXMuY3VycmVudENoYWxsZW5nZSgpO1xuICAgIGlmIChjaC5raW5kID09PSAnY29udmVydGVyJyB8fCAoY2gua2luZCA9PT0gJ3NvbHZlcicgJiYgY2guc3ViVHlwZSA9PT0gJ2RpcmVjdCcpKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN1Ym1pdEN1cnJlbnRDaGFsbGVuZ2UoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5iYWNrc3BhY2VJbnB1dCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnQXJyb3dVcCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLm51ZGdlUHJpbWFyeUZhZGVyKDEpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdBcnJvd0Rvd24nKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5udWRnZVByaW1hcnlGYWRlcigtMSk7XG4gICAgICB9IGVsc2UgaWYgKC9eWzAtOVxcLWVFXSQvLnRlc3QoZS5rZXkpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hcHBlbmRJbnB1dENoYXIoZS5rZXkudG9Mb3dlckNhc2UoKSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zdWJtaXRDdXJyZW50Q2hhbGxlbmdlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0U2hpZnQobW9kZTogU3RhdGlvbk1vZGUgPSAnc2hpZnQnLCBrZWVwUHJvZ3Jlc3MgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8uc3RvcFNwaWtlU2lyZW4oKTtcbiAgICB0aGlzLnNwaWtlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3RhZ2VCb2R5RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdHVkaW9TaGVsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmICgha2VlcFByb2dyZXNzKSB7XG4gICAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5saXZlcyA9IE1BWF9MSVZFUztcbiAgICAgIHRoaXMuY2FsaWJyYXRlZENvdW50ID0gMDtcbiAgICAgIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5taW4oTUFYX0xJVkVTLCB0aGlzLmxpdmVzICsgMSk7XG4gICAgfVxuXG4gICAgdGhpcy5kZWNrID0gbW9kZSA9PT0gJ3NoaWZ0JyA/IGJ1aWxkU2hpZnREZWNrKHRoaXMuc2hpZnQpIDogZ2V0U3RhdGlvbkRlY2sobW9kZSk7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gMDtcbiAgICB0aGlzLmxvYWRDaGFsbGVuZ2UodGhpcy5kZWNrWzBdKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdE1vZGUobW9kZTogU3RhdGlvbk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgIHRoaXMuc3Bpa2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnN0b3BTcGlrZVNpcmVuKCk7XG4gICAgdGhpcy5zcGlrZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0YWdlQm9keUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQobW9kZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZGVjayA9IG1vZGUgPT09ICdzaGlmdCcgPyBidWlsZFNoaWZ0RGVjayh0aGlzLnNoaWZ0KSA6IGdldFN0YXRpb25EZWNrKG1vZGUpO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IDA7XG4gICAgdGhpcy5sb2FkQ2hhbGxlbmdlKHRoaXMuZGVja1swXSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRDaGFsbGVuZ2UoKTogU3R1ZGlvQ2hhbGxlbmdlIHtcbiAgICByZXR1cm4gdGhpcy5kZWNrW3RoaXMuc3RhZ2VJbmRleCAlIHRoaXMuZGVjay5sZW5ndGhdO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ2hhbGxlbmdlKGNoOiBTdHVkaW9DaGFsbGVuZ2UpOiB2b2lkIHtcbiAgICB0aGlzLnNob3dIaW50ID0gZmFsc2U7XG4gICAgdGhpcy5mZWVkYmFja01zZyA9ICcnO1xuICAgIHRoaXMuZmVlZGJhY2tLaW5kID0gJ25ldXRyYWwnO1xuXG4gICAgaWYgKGNoLmtpbmQgPT09ICdjb252ZXJ0ZXInKSB7XG4gICAgICB0aGlzLmNvbnZGYWRlckluZGV4ID0gMDtcbiAgICAgIHRoaXMuY29udklucHV0U3RyID0gU3RyaW5nKGNoLmZhZGVyU3RvcHNbMF0pO1xuICAgICAgdGhpcy50ZWxlbWV0cnkuZmFkZXJFbmVyZ3kgPSAwLjI1O1xuICAgIH0gZWxzZSBpZiAoY2gua2luZCA9PT0gJ21peGVyJykge1xuICAgICAgdGhpcy5taXhlckNvZWZmcyA9IGNoLmNoYW5uZWxzLm1hcCgoYykgPT4gYy5pbml0aWFsQ29lZmYpO1xuICAgICAgdGhpcy5taXhlclJvdXRpbmdzID0gY2guY2hhbm5lbHMubWFwKChjKSA9PiBjLmluaXRpYWxSb3V0aW5nKTtcbiAgICAgIHRoaXMudXBkYXRlTWl4ZXJUZWxlbWV0cnkoKTtcbiAgICB9IGVsc2UgaWYgKGNoLmtpbmQgPT09ICdzb2x2ZXInKSB7XG4gICAgICBpZiAoY2guc3ViVHlwZSA9PT0gJ2RpcmVjdCcgJiYgY2guZmFkZXJTdG9wcykge1xuICAgICAgICB0aGlzLnNvbHZlckZhZGVySW5kZXggPSAwO1xuICAgICAgICB0aGlzLnNvbHZlcklucHV0U3RyID0gU3RyaW5nKGNoLmZhZGVyU3RvcHNbMF0pO1xuICAgICAgICB0aGlzLnRlbGVtZXRyeS5mYWRlckVuZXJneSA9IDAuMztcbiAgICAgIH0gZWxzZSBpZiAoY2guY2FuZGlkYXRlcykge1xuICAgICAgICB0aGlzLnNvbHZlckNhbmRpZGF0ZUNob2ljZXMgPSB7fTtcbiAgICAgICAgdGhpcy5zb2x2ZXJSZXZlYWxlZENoZWNrcyA9IHt9O1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2YgY2guY2FuZGlkYXRlcykge1xuICAgICAgICAgIHRoaXMuc29sdmVyQ2FuZGlkYXRlQ2hvaWNlc1tjLmlkXSA9ICd1bnNldCc7XG4gICAgICAgICAgdGhpcy5zb2x2ZXJSZXZlYWxlZENoZWNrc1tjLmlkXSA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudGVsZW1ldHJ5LmZhZGVyRW5lcmd5ID0gMC40NTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckNoYWxsZW5nZSgpO1xuICAgIHRoaXMucmVuZGVySGludEJveCgpO1xuICAgIHRoaXMucmVuZGVyRmVlZGJhY2soKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IHRoaXMuY3VycmVudENoYWxsZW5nZSgpO1xuICAgIGNvbnN0IHNoaWZ0TGFiZWwgPVxuICAgICAgdGhpcy5tb2RlID09PSAnc2hpZnQnXG4gICAgICAgID8gYFNISUZUICR7dGhpcy5zaGlmdH0gXHUyMDIyICR7dGhpcy5zdGFnZUluZGV4ICsgMX0vJHt0aGlzLmRlY2subGVuZ3RofWBcbiAgICAgICAgOiBgJHtjaC5raW5kLnRvVXBwZXJDYXNlKCl9IFx1MjAyMiAke3RoaXMuc3RhZ2VJbmRleCArIDF9LyR7dGhpcy5kZWNrLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkU2hpZnRFbC50ZXh0Q29udGVudCA9IHNoaWZ0TGFiZWw7XG4gICAgdGhpcy5odWRTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3RyZWFrRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0cmVha314YDtcbiAgICB0aGlzLmh1ZExpdmVzRWwuaW5uZXJIVE1MID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogTUFYX0xJVkVTIH0sIChfLCBpKSA9PlxuICAgICAgYDxzcGFuIGNsYXNzPVwibGlmZS1sZWQgJHtpIDwgdGhpcy5saXZlcyA/ICdvbicgOiAnb2ZmJ31cIj48L3NwYW4+YCxcbiAgICApLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RlQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC5tb2RlID09PSB0aGlzLm1vZGUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIaW50Qm94KCk6IHZvaWQge1xuICAgIGNvbnN0IGNoID0gdGhpcy5jdXJyZW50Q2hhbGxlbmdlKCk7XG4gICAgaWYgKHRoaXMuc2hvd0hpbnQpIHtcbiAgICAgIHRoaXMuaGludEJveEVsLnRleHRDb250ZW50ID0gYFNUVURJTyBUSVA6ICR7Y2guaGludH1gO1xuICAgICAgdGhpcy5oaW50Qm94RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGludEJveEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRmVlZGJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0VsLnRleHRDb250ZW50ID0gdGhpcy5mZWVkYmFja01zZyB8fCAnQURKVVNUIENPTlNPTEUgRkFERVJTICYgUFJFU1MgQ0FMSUJSQVRFJztcbiAgICB0aGlzLmZlZWRiYWNrRWwuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhciAke3RoaXMuZmVlZGJhY2tLaW5kfWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNoYWxsZW5nZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IHRoaXMuY3VycmVudENoYWxsZW5nZSgpO1xuICAgIGNvbnN0IGJhZGdlTWFwOiBSZWNvcmQ8Q2hhbGxlbmdlS2luZCwgc3RyaW5nPiA9IHtcbiAgICAgIGNvbnZlcnRlcjogJ1NUQVRJT04gMDEgLy8gU0NBTEUtQ09NUFJFU1NJT04gQ09OVkVSVEVSJyxcbiAgICAgIG1peGVyOiAnU1RBVElPTiAwMiAvLyBDSEFOTkVMIExBVyBNSVhFUicsXG4gICAgICBzb2x2ZXI6ICdTVEFUSU9OIDAzIC8vIFNFSVNNSUMgJiBHUk9XVEggU09MVkVSJyxcbiAgICB9O1xuICAgIHRoaXMuc3RhdGlvbkJhZGdlRWwudGV4dENvbnRlbnQgPSBiYWRnZU1hcFtjaC5raW5kXTtcbiAgICB0aGlzLmNoYWxsZW5nZVRpdGxlRWwudGV4dENvbnRlbnQgPSBjaC50aXRsZTtcblxuICAgIGlmIChjaC5raW5kID09PSAnY29udmVydGVyJykge1xuICAgICAgdGhpcy50ZWxlbWV0cnlUZXh0RWwudGV4dENvbnRlbnQgPSBjaC50ZWxlbWV0cnlMYWJlbDtcbiAgICAgIHRoaXMucmVuZGVyQ29udmVydGVyVWkoY2gpO1xuICAgIH0gZWxzZSBpZiAoY2gua2luZCA9PT0gJ21peGVyJykge1xuICAgICAgdGhpcy50ZWxlbWV0cnlUZXh0RWwudGV4dENvbnRlbnQgPSBgJHtjaC5sYXdUYWd9IFx1MjAxNCAke2NoLmluc3RydWN0aW9ufWA7XG4gICAgICB0aGlzLnJlbmRlck1peGVyVWkoY2gpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRleHRFbC50ZXh0Q29udGVudCA9IGNoLnRlbGVtZXRyeUxhYmVsO1xuICAgICAgdGhpcy5yZW5kZXJTb2x2ZXJVaShjaCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb252ZXJ0ZXJVaShjaDogQ29udmVydGVyQ2hhbGxlbmdlKTogdm9pZCB7XG4gICAgY29uc3QgdmFsID0gdGhpcy5jb252SW5wdXRTdHIgfHwgJz8nO1xuICAgIGNvbnN0IGJFeHAgPSBjaC5taXNzaW5nRmllbGQgPT09ICdiJyA/IGA8c3BhbiBjbGFzcz1cInNsb3QtbWlzc2luZ1wiPiR7dmFsfTwvc3Bhbj5gIDogY2guYmFzZUxhYmVsO1xuICAgIGNvbnN0IHlFeHAgPSBjaC5taXNzaW5nRmllbGQgPT09ICd5JyA/IGA8c3BhbiBjbGFzcz1cInNsb3QtbWlzc2luZ1wiPiR7dmFsfTwvc3Bhbj5gIDogY2guZXhwTGFiZWw7XG4gICAgY29uc3QgeEV4cCA9IGNoLm1pc3NpbmdGaWVsZCA9PT0gJ3gnID8gYDxzcGFuIGNsYXNzPVwic2xvdC1taXNzaW5nXCI+JHt2YWx9PC9zcGFuPmAgOiBjaC5hcmdMYWJlbDtcblxuICAgIGNvbnN0IGV4cEZvcm0gPSBgJHtiRXhwfTxzdXA+JHt5RXhwfTwvc3VwPiA9ICR7eEV4cH1gO1xuICAgIGNvbnN0IGxvZ0Zvcm0gPVxuICAgICAgY2guYmFzZUxhYmVsID09PSAnZScgJiYgY2gubWlzc2luZ0ZpZWxkICE9PSAnYidcbiAgICAgICAgPyBgbG4oJHt4RXhwfSkgPSAke3lFeHB9YFxuICAgICAgICA6IGBsb2c8c3ViPiR7YkV4cH08L3N1Yj4oJHt4RXhwfSkgPSAke3lFeHB9YDtcblxuICAgIGNvbnN0IGxlZnRFeHByID0gY2gucHJvbXB0TW9kZSA9PT0gJ2V4cC10by1sb2cnID8gZXhwRm9ybSA6IGxvZ0Zvcm07XG4gICAgY29uc3QgcmlnaHRFeHByID0gY2gucHJvbXB0TW9kZSA9PT0gJ2V4cC10by1sb2cnID8gbG9nRm9ybSA6IGV4cEZvcm07XG4gICAgY29uc3QgZGlyTGFiZWwgPSBjaC5wcm9tcHRNb2RlID09PSAnZXhwLXRvLWxvZycgPyAnRVhQIC0+IExPRyBDT01QUkVTU0lPTicgOiAnTE9HIC0+IEVYUCBFWFBBTlNJT04nO1xuXG4gICAgY29uc3Qgc3RvcHNIdG1sID0gY2guZmFkZXJTdG9wc1xuICAgICAgLm1hcChcbiAgICAgICAgKHMsIGlkeCkgPT5cbiAgICAgICAgICBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJmYWRlci1zdG9wLWJ0biAke2lkeCA9PT0gdGhpcy5jb252RmFkZXJJbmRleCA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1zdG9wLWlkeD1cIiR7aWR4fVwiPiR7c308L2J1dHRvbj5gLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgY29uc3QgcGN0ID0gY2guZmFkZXJTdG9wcy5sZW5ndGggPiAxID8gKHRoaXMuY29udkZhZGVySW5kZXggLyAoY2guZmFkZXJTdG9wcy5sZW5ndGggLSAxKSkgKiAxMDAgOiA1MDtcblxuICAgIHRoaXMuc3RhZ2VCb2R5RWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImNvbnZlcnRlci1sYXlvdXRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm9sZWQtYnJpZGdlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJyaWRnZS10YWdcIj4ke2RpckxhYmVsfSAmbmJzcDt8Jm5ic3A7ICR7Y2guc2NhbGVSZWFkb3V0fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJicmlkZ2UtZXF1YXRpb25zXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXEtcGlsbFwiPiR7bGVmdEV4cHJ9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXEtYXJyb3dcIj4maEFycjs8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJlcS1waWxsIGFjdGl2ZS10YXJnZXRcIj4ke3JpZ2h0RXhwcn08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbnZlcnRlci1jb250cm9sc1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJoLWZhZGVyLXBhbmVsXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmFkZXItaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuPkxPRyBTQ0FMRSBGQURFUiAoJHtjaC5taXNzaW5nRmllbGQudG9VcHBlckNhc2UoKX0pPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImZhZGVyLXJlYWRvdXRcIiBpZD1cImNvbnZSZWFkb3V0XCI+JHt2YWx9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaC1mYWRlci10cmFja1wiIGlkPVwiY29udkZhZGVyVHJhY2tcIiByb2xlPVwic2xpZGVyXCIgYXJpYS1sYWJlbD1cIkxvZ2FyaXRobSBzY2FsZSBmYWRlclwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaC1mYWRlci1ncm9vdmVcIj48L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImgtZmFkZXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3R9JVwiPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaC1mYWRlci10aHVtYlwiIGlkPVwiY29udkZhZGVyVGh1bWJcIiBzdHlsZT1cImxlZnQ6JHtwY3R9JVwiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aHVtYi1saW5lXCI+PC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmFkZXItc3RvcHNcIj4ke3N0b3BzSHRtbH08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJrZXlwYWQtcGFuZWxcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJrZXlwYWQtZ3JpZFwiPlxuICAgICAgICAgICAgICAke1snMScsICcyJywgJzMnLCAnNCcsICc1JywgJzYnLCAnNycsICc4JywgJzknLCAnLScsICcwJywgJ2UnXVxuICAgICAgICAgICAgICAgIC5tYXAoKGspID0+IGA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImtleS1idG5cIiBkYXRhLWtleT1cIiR7a31cIj4ke2t9PC9idXR0b24+YClcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJrZXlwYWQtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImFjdGlvbi1idG4gc2Vjb25kYXJ5XCIgaWQ9XCJjbGVhcktleUJ0blwiPkNMUjwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImFjdGlvbi1idG4gcHJpbWFyeVwiIGlkPVwiY2FsaWJyYXRlQnRuXCI+Q0FMSUJSQVRFPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgLy8gV2lyZSBob3Jpem9udGFsIGJydXNoZWQtYWx1bWludW0gZmFkZXIgZHJhZyArIHN0b3AgYnV0dG9uc1xuICAgIGNvbnN0IHRyYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnZGYWRlclRyYWNrJykhO1xuICAgIGNvbnN0IHNldEZyb21DbGllbnRYID0gKGNsaWVudFg6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRyYWNrLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoY2xpZW50WCAtIHJlY3QubGVmdCkgLyBNYXRoLm1heCgxLCByZWN0LndpZHRoKSkpO1xuICAgICAgY29uc3QgaWR4ID0gTWF0aC5yb3VuZChyYXRpbyAqIChjaC5mYWRlclN0b3BzLmxlbmd0aCAtIDEpKTtcbiAgICAgIGlmIChpZHggIT09IHRoaXMuY29udkZhZGVySW5kZXgpIHtcbiAgICAgICAgdGhpcy5jb252RmFkZXJJbmRleCA9IGlkeDtcbiAgICAgICAgdGhpcy5jb252SW5wdXRTdHIgPSBTdHJpbmcoY2guZmFkZXJTdG9wc1tpZHhdKTtcbiAgICAgICAgdGhpcy50ZWxlbWV0cnkuZmFkZXJFbmVyZ3kgPSAwLjIgKyByYXRpbyAqIDAuNzI7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUZhZGVyQ2xpY2socmF0aW8pO1xuICAgICAgICB0aGlzLnJlbmRlckNvbnZlcnRlclVpKGNoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdHJhY2suYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0cmFjay5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICBzZXRGcm9tQ2xpZW50WChlLmNsaWVudFgpO1xuICAgIH0pO1xuICAgIHRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmJ1dHRvbnMgPiAwIHx8IGUucHJlc3N1cmUgPiAwKSB7XG4gICAgICAgIHNldEZyb21DbGllbnRYKGUuY2xpZW50WCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YWdlQm9keUVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZmFkZXItc3RvcC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihidG4uZGF0YXNldC5zdG9wSWR4KTtcbiAgICAgICAgdGhpcy5jb252RmFkZXJJbmRleCA9IGlkeDtcbiAgICAgICAgdGhpcy5jb252SW5wdXRTdHIgPSBTdHJpbmcoY2guZmFkZXJTdG9wc1tpZHhdKTtcbiAgICAgICAgY29uc3QgcmF0aW8gPSBjaC5mYWRlclN0b3BzLmxlbmd0aCA+IDEgPyBpZHggLyAoY2guZmFkZXJTdG9wcy5sZW5ndGggLSAxKSA6IDAuNTtcbiAgICAgICAgdGhpcy50ZWxlbWV0cnkuZmFkZXJFbmVyZ3kgPSAwLjIgKyByYXRpbyAqIDAuNzI7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUZhZGVyQ2xpY2socmF0aW8pO1xuICAgICAgICB0aGlzLnJlbmRlckNvbnZlcnRlclVpKGNoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdGFnZUJvZHlFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmtleS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IGsgPSBidG4uZGF0YXNldC5rZXkgfHwgJyc7XG4gICAgICAgIHRoaXMuYXBwZW5kSW5wdXRDaGFyKGspO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXJLZXlCdG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlLZXlQcmVzcygpO1xuICAgICAgdGhpcy5jb252SW5wdXRTdHIgPSAnJztcbiAgICAgIHRoaXMucmVuZGVyQ29udmVydGVyVWkoY2gpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbGlicmF0ZUJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdWJtaXRDdXJyZW50Q2hhbGxlbmdlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1peGVyVWkoY2g6IE1peGVyQ2hhbGxlbmdlKTogdm9pZCB7XG4gICAgY29uc3QgbWluQyA9IGNoLm1vZGUgPT09ICdleHBhbmQnID8gLTQgOiAwO1xuICAgIGNvbnN0IG1heEMgPSA0O1xuICAgIGNvbnN0IHByZXZpZXdIdG1sID0gdGhpcy5idWlsZE1peGVyUHJldmlld0h0bWwoY2gpO1xuXG4gICAgY29uc3Qgc3RyaXBzSHRtbCA9IGNoLmNoYW5uZWxzXG4gICAgICAubWFwKChjaGFuLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IGNvZWZmID0gdGhpcy5taXhlckNvZWZmc1tpXTtcbiAgICAgICAgY29uc3Qgcm91dGluZyA9IHRoaXMubWl4ZXJSb3V0aW5nc1tpXTtcbiAgICAgICAgY29uc3Qgbm9ybSA9IChjb2VmZiAtIG1pbkMpIC8gKG1heEMgLSBtaW5DKTtcbiAgICAgICAgY29uc3QgYm90dG9tUGN0ID0gbm9ybSAqIDEwMDtcbiAgICAgICAgY29uc3QgbGVkTGV2ZWwgPSBNYXRoLm1pbigxMDAsIChNYXRoLmFicyhjb2VmZikgLyA0KSAqIDEwMCk7XG4gICAgICAgIGNvbnN0IHNpZ25lZERpc3BsYXkgPVxuICAgICAgICAgIGNoLm1vZGUgPT09ICdleHBhbmQnID8gKGNvZWZmID4gMCA/IGArJHtjb2VmZn1gIDogYCR7Y29lZmZ9YCkgOiBgXiR7Y29lZmZ9YDtcblxuICAgICAgICBjb25zdCByb3V0aW5nSHRtbCA9XG4gICAgICAgICAgY2gubW9kZSA9PT0gJ2NvbmRlbnNlJ1xuICAgICAgICAgICAgPyBgXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyb3V0aW5nLXN3aXRjaFwiPlxuICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicm91dGUtYnRuICR7cm91dGluZyA9PT0gJ251bScgPyAnYWN0aXZlLW51bScgOiAnJ31cIiBkYXRhLWNoPVwiJHtpfVwiIGRhdGEtcm91dGU9XCJudW1cIj5OVU0gJnRpbWVzOzwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicm91dGUtYnRuICR7cm91dGluZyA9PT0gJ2RlbicgPyAnYWN0aXZlLWRlbicgOiAnJ31cIiBkYXRhLWNoPVwiJHtpfVwiIGRhdGEtcm91dGU9XCJkZW5cIj5ERU4gJmRpdmlkZTs8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICBgXG4gICAgICAgICAgICA6IGA8ZGl2IGNsYXNzPVwic3RyaXAtc2lnbi1iYWRnZSAke2NvZWZmID4gMCA/ICdwb3MnIDogY29lZmYgPCAwID8gJ25lZycgOiAnemVybyd9XCI+JHtcbiAgICAgICAgICAgICAgICBjb2VmZiA+IDAgPyAnKyBBREQnIDogY29lZmYgPCAwID8gJy0gU1VCJyA6ICdNVVRFRCdcbiAgICAgICAgICAgICAgfTwvZGl2PmA7XG5cbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hhbm5lbC1zdHJpcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0cmlwLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0cmlwLW5hbWVcIj4ke2NoYW4ubGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0cmlwLXZhbFwiPiR7c2lnbmVkRGlzcGxheX08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdHJpcC1ib2R5XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdHJpcC1sZWQtYmFyXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0cmlwLWxlZC1maWxsICR7Y29lZmYgPCAwIHx8IHJvdXRpbmcgPT09ICdkZW4nID8gJ2FtYmVyJyA6ICdncmVlbid9XCIgc3R5bGU9XCJoZWlnaHQ6JHtsZWRMZXZlbH0lXCI+PC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidi1mYWRlci10cmFja1wiIGRhdGEtdnRyYWNrPVwiJHtpfVwiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2LWZhZGVyLWdyb292ZVwiPjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2LWZhZGVyLXRodW1iXCIgc3R5bGU9XCJib3R0b206IGNhbGMoJHtib3R0b21QY3R9JSAtIDEycHgpXCI+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidi10aHVtYi1saW5lXCI+PC9kaXY+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RyaXAtbnVkZ2VzXCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJudWRnZS1idG5cIiBkYXRhLW51ZGdlLWNoPVwiJHtpfVwiIGRhdGEtZGVsdGE9XCIxXCI+KzwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwibnVkZ2UtYnRuXCIgZGF0YS1udWRnZS1jaD1cIiR7aX1cIiBkYXRhLWRlbHRhPVwiLTFcIj4mbWludXM7PC9idXR0b24+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAke3JvdXRpbmdIdG1sfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMuc3RhZ2VCb2R5RWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1peGVyLWxheW91dFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWl4ZXItYnVzLXJvd1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJidXMtb2xlZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJ1cy1sYWJlbFwiPlRBUkdFVCBNQVNURVIgQlVTICgke2NoLm1vZGUudG9VcHBlckNhc2UoKX0pPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnVzLWV4cHJcIj4ke2NoLnRhcmdldEh0bWx9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJ1cy1vbGVkIGxpdmVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJidXMtbGFiZWxcIj5ZT1VSIENPTlNPTEUgT1VUUFVUPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnVzLWV4cHJcIj4ke3ByZXZpZXdIdG1sfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwibWl4ZXItZGVzay1yb3dcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hhbm5lbC1zdHJpcHNcIj4ke3N0cmlwc0h0bWx9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1peGVyLW1hc3Rlci1jb2xcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYXctY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGF3LXRpdGxlXCI+JHtjaC5sYXdUYWd9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYXctZm9ybXVsYVwiPmxvZyhBQikgPSBsb2cgQSArIGxvZyBCPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYXctZm9ybXVsYVwiPmxvZyhBL0IpID0gbG9nIEEgJm1pbnVzOyBsb2cgQjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGF3LWZvcm11bGFcIj5sb2coQTxzdXA+azwvc3VwPikgPSBrJm1pZGRvdDtsb2cgQTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImFjdGlvbi1idG4gcHJpbWFyeSBtYXN0ZXItY2FsLWJ0blwiIGlkPVwiY2FsaWJyYXRlQnRuXCI+Q0FMSUJSQVRFIE1JWDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyBXaXJlIHZlcnRpY2FsIGZhZGVyc1xuICAgIHRoaXMuc3RhZ2VCb2R5RWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy52LWZhZGVyLXRyYWNrJykuZm9yRWFjaCgodHJhY2spID0+IHtcbiAgICAgIGNvbnN0IGlkeCA9IE51bWJlcih0cmFjay5kYXRhc2V0LnZ0cmFjayk7XG4gICAgICBjb25zdCB1cGRhdGVGcm9tWSA9IChjbGllbnRZOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3QgcmVjdCA9IHRyYWNrLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBjb25zdCByYXRpbyA9IDEgLSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoY2xpZW50WSAtIHJlY3QudG9wKSAvIE1hdGgubWF4KDEsIHJlY3QuaGVpZ2h0KSkpO1xuICAgICAgICBjb25zdCB2YWwgPSBNYXRoLnJvdW5kKG1pbkMgKyByYXRpbyAqIChtYXhDIC0gbWluQykpO1xuICAgICAgICBpZiAodmFsICE9PSB0aGlzLm1peGVyQ29lZmZzW2lkeF0pIHtcbiAgICAgICAgICB0aGlzLm1peGVyQ29lZmZzW2lkeF0gPSB2YWw7XG4gICAgICAgICAgdGhpcy51cGRhdGVNaXhlclRlbGVtZXRyeSgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUZhZGVyQ2xpY2socmF0aW8pO1xuICAgICAgICAgIHRoaXMucmVuZGVyTWl4ZXJVaShjaCk7XG4gICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIHRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRyYWNrLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgICAgdXBkYXRlRnJvbVkoZS5jbGllbnRZKTtcbiAgICAgIH0pO1xuICAgICAgdHJhY2suYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgICBpZiAoZS5idXR0b25zID4gMCB8fCBlLnByZXNzdXJlID4gMCkge1xuICAgICAgICAgIHVwZGF0ZUZyb21ZKGUuY2xpZW50WSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gV2lyZSBudWRnZSBidXR0b25zXG4gICAgdGhpcy5zdGFnZUJvZHlFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm51ZGdlLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0Lm51ZGdlQ2gpO1xuICAgICAgICBjb25zdCBkZWx0YSA9IE51bWJlcihidG4uZGF0YXNldC5kZWx0YSk7XG4gICAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heChtaW5DLCBNYXRoLm1pbihtYXhDLCB0aGlzLm1peGVyQ29lZmZzW2lkeF0gKyBkZWx0YSkpO1xuICAgICAgICBpZiAobmV4dCAhPT0gdGhpcy5taXhlckNvZWZmc1tpZHhdKSB7XG4gICAgICAgICAgdGhpcy5taXhlckNvZWZmc1tpZHhdID0gbmV4dDtcbiAgICAgICAgICB0aGlzLnVwZGF0ZU1peGVyVGVsZW1ldHJ5KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5RmFkZXJDbGljaygobmV4dCAtIG1pbkMpIC8gKG1heEMgLSBtaW5DKSk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJNaXhlclVpKGNoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBXaXJlIE5VTSAvIERFTiBzd2l0Y2hlc1xuICAgIHRoaXMuc3RhZ2VCb2R5RWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5yb3V0ZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihidG4uZGF0YXNldC5jaCk7XG4gICAgICAgIGNvbnN0IHJvdXRlID0gYnRuLmRhdGFzZXQucm91dGUgYXMgQnVzUm91dGluZztcbiAgICAgICAgaWYgKHRoaXMubWl4ZXJSb3V0aW5nc1tpZHhdICE9PSByb3V0ZSkge1xuICAgICAgICAgIHRoaXMubWl4ZXJSb3V0aW5nc1tpZHhdID0gcm91dGU7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoVG9nZ2xlKHJvdXRlID09PSAnbnVtJyk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJNaXhlclVpKGNoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsaWJyYXRlQnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN1Ym1pdEN1cnJlbnRDaGFsbGVuZ2UoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRNaXhlclByZXZpZXdIdG1sKGNoOiBNaXhlckNoYWxsZW5nZSk6IHN0cmluZyB7XG4gICAgY29uc3QgbG9nRm4gPSBjaC5iYXNlRGlzcGxheSA9PT0gJ2UnID8gJ2xuJyA6IGBsb2c8c3ViPiR7Y2guYmFzZURpc3BsYXl9PC9zdWI+YDtcbiAgICBpZiAoY2gubW9kZSA9PT0gJ2V4cGFuZCcpIHtcbiAgICAgIGNvbnN0IHRlcm1zOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY2guY2hhbm5lbHMuZm9yRWFjaCgoYywgaSkgPT4ge1xuICAgICAgICBjb25zdCBrID0gdGhpcy5taXhlckNvZWZmc1tpXTtcbiAgICAgICAgaWYgKGsgPT09IDApIHJldHVybjtcbiAgICAgICAgY29uc3QgYWJzSyA9IE1hdGguYWJzKGspO1xuICAgICAgICBjb25zdCBjb2VmZlN0ciA9IGFic0sgPT09IDEgPyAnJyA6IGAke2Fic0t9Jm1pZGRvdDtgO1xuICAgICAgICBjb25zdCBib2R5ID0gYCR7Y29lZmZTdHJ9JHtsb2dGbn0oJHtjLnN5bWJvbH0pYDtcbiAgICAgICAgaWYgKHRlcm1zLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAgIHRlcm1zLnB1c2goayA8IDAgPyBgJm1pbnVzOyR7Ym9keX1gIDogYm9keSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGVybXMucHVzaChrIDwgMCA/IGAgJm1pbnVzOyAke2JvZHl9YCA6IGAgKyAke2JvZHl9YCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIHRlcm1zLmxlbmd0aCA+IDAgPyB0ZXJtcy5qb2luKCcnKSA6ICcwIChTTElERSBDSEFOTkVMUyknO1xuICAgIH1cblxuICAgIC8vIENvbmRlbnNlIG1vZGVcbiAgICBjb25zdCBudW1QYXJ0czogc3RyaW5nW10gPSBbXTtcbiAgICBjb25zdCBkZW5QYXJ0czogc3RyaW5nW10gPSBbXTtcbiAgICBjaC5jaGFubmVscy5mb3JFYWNoKChjLCBpKSA9PiB7XG4gICAgICBjb25zdCBrID0gdGhpcy5taXhlckNvZWZmc1tpXTtcbiAgICAgIGlmIChrIDw9IDApIHJldHVybjtcbiAgICAgIGNvbnN0IGZhY3RvciA9IGsgPT09IDEgPyBjLnN5bWJvbCA6IGAke2Muc3ltYm9sfTxzdXA+JHtrfTwvc3VwPmA7XG4gICAgICBpZiAodGhpcy5taXhlclJvdXRpbmdzW2ldID09PSAnbnVtJykgbnVtUGFydHMucHVzaChmYWN0b3IpO1xuICAgICAgZWxzZSBkZW5QYXJ0cy5wdXNoKGZhY3Rvcik7XG4gICAgfSk7XG5cbiAgICBpZiAobnVtUGFydHMubGVuZ3RoID09PSAwICYmIGRlblBhcnRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgcmV0dXJuIGAke2xvZ0ZufSgxKWA7XG4gICAgfVxuICAgIGNvbnN0IG51bVN0ciA9IG51bVBhcnRzLmxlbmd0aCA+IDAgPyBudW1QYXJ0cy5qb2luKCcmbWlkZG90OycpIDogJzEnO1xuICAgIGlmIChkZW5QYXJ0cy5sZW5ndGggPT09IDApIHtcbiAgICAgIHJldHVybiBgJHtsb2dGbn0oJHtudW1TdHJ9KWA7XG4gICAgfVxuICAgIGNvbnN0IGRlblN0ciA9IGRlblBhcnRzLmpvaW4oJyZtaWRkb3Q7Jyk7XG4gICAgcmV0dXJuIGAke2xvZ0ZufSg8c3BhbiBjbGFzcz1cImZyYWNcIj48c3BhbiBjbGFzcz1cImZyYWMtbnVtXCI+JHtudW1TdHJ9PC9zcGFuPjxzcGFuIGNsYXNzPVwiZnJhYy1kZW5cIj4ke2RlblN0cn08L3NwYW4+PC9zcGFuPilgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTb2x2ZXJVaShjaDogU29sdmVyQ2hhbGxlbmdlKTogdm9pZCB7XG4gICAgaWYgKGNoLnN1YlR5cGUgPT09ICdleHRyYW5lb3VzJyAmJiBjaC5jYW5kaWRhdGVzKSB7XG4gICAgICBjb25zdCBjYXJkc0h0bWwgPSBjaC5jYW5kaWRhdGVzXG4gICAgICAgIC5tYXAoKGMpID0+IHtcbiAgICAgICAgICBjb25zdCBjaG9pY2UgPSB0aGlzLnNvbHZlckNhbmRpZGF0ZUNob2ljZXNbYy5pZF0gfHwgJ3Vuc2V0JztcbiAgICAgICAgICBjb25zdCBjaGVja2VkID0gdGhpcy5zb2x2ZXJSZXZlYWxlZENoZWNrc1tjLmlkXTtcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhbmRpZGF0ZS1jYXJkICR7Y2hvaWNlID09PSAndmFsaWQnID8gJ2lzLXZhbGlkJyA6IGNob2ljZSA9PT0gJ2Rpc2NhcmQnID8gJ2lzLWRpc2NhcmQnIDogJyd9XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYW5kLXRvcFwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FuZC12YWxcIj4ke2MuZGlzcGxheX08L3NwYW4+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJkb21haW4tcHJvYmUtYnRuXCIgZGF0YS1wcm9iZT1cIiR7Yy5pZH1cIj5cbiAgICAgICAgICAgICAgICAgICR7Y2hlY2tlZCA/ICdQUk9CRUQnIDogJ1RFU1QgRE9NQUlOJ31cbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYW5kLWRvbWFpbiAke2NoZWNrZWQgPyAncmV2ZWFsZWQnIDogJyd9XCI+XG4gICAgICAgICAgICAgICAgJHtjaGVja2VkID8gYy5kb21haW5DaGVjayA6ICdDaGVjayBpZiBhbGwgbG9nIGFyZ3MgPiAwJ31cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYW5kLXN3aXRjaGVzXCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjYW5kLWJ0biB2YWxpZC1idG4gJHtjaG9pY2UgPT09ICd2YWxpZCcgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtY2FuZD1cIiR7Yy5pZH1cIiBkYXRhLWNob2ljZT1cInZhbGlkXCI+XG4gICAgICAgICAgICAgICAgICBMT0NLIFZBTElEXG4gICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjYW5kLWJ0biBkaXNjYXJkLWJ0biAke2Nob2ljZSA9PT0gJ2Rpc2NhcmQnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLWNhbmQ9XCIke2MuaWR9XCIgZGF0YS1jaG9pY2U9XCJkaXNjYXJkXCI+XG4gICAgICAgICAgICAgICAgICBESVNDQVJEIEVYVFJBTkVPVVNcbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICBgO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHRoaXMuc3RhZ2VCb2R5RWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic29sdmVyLWxheW91dFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJvbGVkLWJyaWRnZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJyaWRnZS10YWdcIj5ET01BSU4gU0FGRVRZIENIRUNLIC8vIERJU0NBUkQgQU5ZIEFSR1VNRU5UICZsZTsgMDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNvbHZlci1lcS1tYWluXCI+JHtjaC5lcXVhdGlvbkh0bWx9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhbmRpZGF0ZXMtcm93XCI+JHtjYXJkc0h0bWx9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNvbHZlci1mb290ZXItcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNvbHZlci1ub3RlXCI+JHtjaC5pbnN0cnVjdGlvbn08L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImFjdGlvbi1idG4gcHJpbWFyeVwiIGlkPVwiY2FsaWJyYXRlQnRuXCI+Q0FMSUJSQVRFIEZJTFRFUjwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIHRoaXMuc3RhZ2VCb2R5RWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5kb21haW4tcHJvYmUtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICBjb25zdCBjaWQgPSBidG4uZGF0YXNldC5wcm9iZSE7XG4gICAgICAgICAgdGhpcy5zb2x2ZXJSZXZlYWxlZENoZWNrc1tjaWRdID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlLZXlQcmVzcygpO1xuICAgICAgICAgIHRoaXMucmVuZGVyU29sdmVyVWkoY2gpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnN0YWdlQm9keUVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2FuZC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIGNvbnN0IGNpZCA9IGJ0bi5kYXRhc2V0LmNhbmQhO1xuICAgICAgICAgIGNvbnN0IGNob2ljZSA9IGJ0bi5kYXRhc2V0LmNob2ljZSBhcyAndmFsaWQnIHwgJ2Rpc2NhcmQnO1xuICAgICAgICAgIHRoaXMuc29sdmVyQ2FuZGlkYXRlQ2hvaWNlc1tjaWRdID0gY2hvaWNlO1xuICAgICAgICAgIGlmIChjaG9pY2UgPT09ICdkaXNjYXJkJykge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5RGlzY2FyZFNuYXAoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoVG9nZ2xlKHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnJlbmRlclNvbHZlclVpKGNoKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbGlicmF0ZUJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3VibWl0Q3VycmVudENoYWxsZW5nZSgpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRGlyZWN0IGVxdWF0aW9uIHNvbHZlclxuICAgIGNvbnN0IHN0b3BzID0gY2guZmFkZXJTdG9wcyB8fCBbMCwgMSwgMiwgMywgNCwgNSwgNiwgNywgOF07XG4gICAgY29uc3QgdmFsID0gdGhpcy5zb2x2ZXJJbnB1dFN0ciB8fCAnPyc7XG4gICAgY29uc3QgcGN0ID0gc3RvcHMubGVuZ3RoID4gMSA/ICh0aGlzLnNvbHZlckZhZGVySW5kZXggLyAoc3RvcHMubGVuZ3RoIC0gMSkpICogMTAwIDogNTA7XG4gICAgY29uc3Qgc3RvcHNIdG1sID0gc3RvcHNcbiAgICAgIC5tYXAoXG4gICAgICAgIChzLCBpZHgpID0+XG4gICAgICAgICAgYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiZmFkZXItc3RvcC1idG4gJHtpZHggPT09IHRoaXMuc29sdmVyRmFkZXJJbmRleCA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1zdG9wLWlkeD1cIiR7aWR4fVwiPiR7c308L2J1dHRvbj5gLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5zdGFnZUJvZHlFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiY29udmVydGVyLWxheW91dFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwib2xlZC1icmlkZ2VcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJpZGdlLXRhZ1wiPlNPTFZFIEZPUiB4IC8vICR7Y2guaW5zdHJ1Y3Rpb259PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNvbHZlci1lcS1tYWluXCI+JHtjaC5lcXVhdGlvbkh0bWx9ICZuYnNwOyZuYnNwOyZyQXJyOyZuYnNwOyZuYnNwOyB4ID0gPHNwYW4gY2xhc3M9XCJzbG90LW1pc3NpbmdcIj4ke3ZhbH08L3NwYW4+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb252ZXJ0ZXItY29udHJvbHNcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaC1mYWRlci1wYW5lbFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZhZGVyLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8c3Bhbj5TT0xVVElPTiBGQURFUiAoeCk8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZmFkZXItcmVhZG91dFwiPiR7dmFsfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImgtZmFkZXItdHJhY2tcIiBpZD1cInNvbHZlckZhZGVyVHJhY2tcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImgtZmFkZXItZ3Jvb3ZlXCI+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJoLWZhZGVyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7cGN0fSVcIj48L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImgtZmFkZXItdGh1bWJcIiBzdHlsZT1cImxlZnQ6JHtwY3R9JVwiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aHVtYi1saW5lXCI+PC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmFkZXItc3RvcHNcIj4ke3N0b3BzSHRtbH08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJrZXlwYWQtcGFuZWxcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJrZXlwYWQtZ3JpZFwiPlxuICAgICAgICAgICAgICAke1snMScsICcyJywgJzMnLCAnNCcsICc1JywgJzYnLCAnNycsICc4JywgJzknLCAnLScsICcwJywgJy4nXVxuICAgICAgICAgICAgICAgIC5tYXAoKGspID0+IGA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImtleS1idG5cIiBkYXRhLWtleT1cIiR7a31cIj4ke2t9PC9idXR0b24+YClcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJrZXlwYWQtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImFjdGlvbi1idG4gc2Vjb25kYXJ5XCIgaWQ9XCJjbGVhcktleUJ0blwiPkNMUjwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImFjdGlvbi1idG4gcHJpbWFyeVwiIGlkPVwiY2FsaWJyYXRlQnRuXCI+Q0FMSUJSQVRFPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgY29uc3QgdHJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc29sdmVyRmFkZXJUcmFjaycpITtcbiAgICBjb25zdCBzZXRGcm9tQ2xpZW50WCA9IChjbGllbnRYOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0cmFjay5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKGNsaWVudFggLSByZWN0LmxlZnQpIC8gTWF0aC5tYXgoMSwgcmVjdC53aWR0aCkpKTtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGgucm91bmQocmF0aW8gKiAoc3RvcHMubGVuZ3RoIC0gMSkpO1xuICAgICAgaWYgKGlkeCAhPT0gdGhpcy5zb2x2ZXJGYWRlckluZGV4KSB7XG4gICAgICAgIHRoaXMuc29sdmVyRmFkZXJJbmRleCA9IGlkeDtcbiAgICAgICAgdGhpcy5zb2x2ZXJJbnB1dFN0ciA9IFN0cmluZyhzdG9wc1tpZHhdKTtcbiAgICAgICAgdGhpcy50ZWxlbWV0cnkuZmFkZXJFbmVyZ3kgPSAwLjI1ICsgcmF0aW8gKiAwLjc7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUZhZGVyQ2xpY2socmF0aW8pO1xuICAgICAgICB0aGlzLnJlbmRlclNvbHZlclVpKGNoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdHJhY2suYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0cmFjay5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICBzZXRGcm9tQ2xpZW50WChlLmNsaWVudFgpO1xuICAgIH0pO1xuICAgIHRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmJ1dHRvbnMgPiAwIHx8IGUucHJlc3N1cmUgPiAwKSBzZXRGcm9tQ2xpZW50WChlLmNsaWVudFgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdGFnZUJvZHlFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmZhZGVyLXN0b3AtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoYnRuLmRhdGFzZXQuc3RvcElkeCk7XG4gICAgICAgIHRoaXMuc29sdmVyRmFkZXJJbmRleCA9IGlkeDtcbiAgICAgICAgdGhpcy5zb2x2ZXJJbnB1dFN0ciA9IFN0cmluZyhzdG9wc1tpZHhdKTtcbiAgICAgICAgY29uc3QgcmF0aW8gPSBzdG9wcy5sZW5ndGggPiAxID8gaWR4IC8gKHN0b3BzLmxlbmd0aCAtIDEpIDogMC41O1xuICAgICAgICB0aGlzLnRlbGVtZXRyeS5mYWRlckVuZXJneSA9IDAuMjUgKyByYXRpbyAqIDAuNztcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RmFkZXJDbGljayhyYXRpbyk7XG4gICAgICAgIHRoaXMucmVuZGVyU29sdmVyVWkoY2gpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YWdlQm9keUVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcua2V5LWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hcHBlbmRJbnB1dENoYXIoYnRuLmRhdGFzZXQua2V5IHx8ICcnKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyS2V5QnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5S2V5UHJlc3MoKTtcbiAgICAgIHRoaXMuc29sdmVySW5wdXRTdHIgPSAnJztcbiAgICAgIHRoaXMucmVuZGVyU29sdmVyVWkoY2gpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbGlicmF0ZUJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdWJtaXRDdXJyZW50Q2hhbGxlbmdlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGVuZElucHV0Q2hhcihjaGFyOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IHRoaXMuY3VycmVudENoYWxsZW5nZSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUtleVByZXNzKCk7XG4gICAgaWYgKGNoLmtpbmQgPT09ICdjb252ZXJ0ZXInKSB7XG4gICAgICBpZiAoY2hhciA9PT0gJ2UnKSB7XG4gICAgICAgIHRoaXMuY29udklucHV0U3RyID0gJ2UnO1xuICAgICAgfSBlbHNlIGlmIChjaGFyID09PSAnLScpIHtcbiAgICAgICAgdGhpcy5jb252SW5wdXRTdHIgPSB0aGlzLmNvbnZJbnB1dFN0ci5zdGFydHNXaXRoKCctJylcbiAgICAgICAgICA/IHRoaXMuY29udklucHV0U3RyLnNsaWNlKDEpXG4gICAgICAgICAgOiBgLSR7dGhpcy5jb252SW5wdXRTdHIucmVwbGFjZSgvXmUkLywgJycpfWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjbGVhbmVkID0gdGhpcy5jb252SW5wdXRTdHIgPT09ICdlJyA/ICcnIDogdGhpcy5jb252SW5wdXRTdHI7XG4gICAgICAgIGlmIChjbGVhbmVkLmxlbmd0aCA8IDcpIHtcbiAgICAgICAgICB0aGlzLmNvbnZJbnB1dFN0ciA9IGNsZWFuZWQgKyBjaGFyO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckNvbnZlcnRlclVpKGNoKTtcbiAgICB9IGVsc2UgaWYgKGNoLmtpbmQgPT09ICdzb2x2ZXInICYmIGNoLnN1YlR5cGUgPT09ICdkaXJlY3QnKSB7XG4gICAgICBpZiAoY2hhciA9PT0gJy0nKSB7XG4gICAgICAgIHRoaXMuc29sdmVySW5wdXRTdHIgPSB0aGlzLnNvbHZlcklucHV0U3RyLnN0YXJ0c1dpdGgoJy0nKVxuICAgICAgICAgID8gdGhpcy5zb2x2ZXJJbnB1dFN0ci5zbGljZSgxKVxuICAgICAgICAgIDogYC0ke3RoaXMuc29sdmVySW5wdXRTdHJ9YDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zb2x2ZXJJbnB1dFN0ci5sZW5ndGggPCA2KSB7XG4gICAgICAgIHRoaXMuc29sdmVySW5wdXRTdHIgKz0gY2hhcjtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyU29sdmVyVWkoY2gpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmFja3NwYWNlSW5wdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2ggPSB0aGlzLmN1cnJlbnRDaGFsbGVuZ2UoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlLZXlQcmVzcygpO1xuICAgIGlmIChjaC5raW5kID09PSAnY29udmVydGVyJykge1xuICAgICAgdGhpcy5jb252SW5wdXRTdHIgPSB0aGlzLmNvbnZJbnB1dFN0ci5zbGljZSgwLCAtMSk7XG4gICAgICB0aGlzLnJlbmRlckNvbnZlcnRlclVpKGNoKTtcbiAgICB9IGVsc2UgaWYgKGNoLmtpbmQgPT09ICdzb2x2ZXInICYmIGNoLnN1YlR5cGUgPT09ICdkaXJlY3QnKSB7XG4gICAgICB0aGlzLnNvbHZlcklucHV0U3RyID0gdGhpcy5zb2x2ZXJJbnB1dFN0ci5zbGljZSgwLCAtMSk7XG4gICAgICB0aGlzLnJlbmRlclNvbHZlclVpKGNoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG51ZGdlUHJpbWFyeUZhZGVyKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IHRoaXMuY3VycmVudENoYWxsZW5nZSgpO1xuICAgIGlmIChjaC5raW5kID09PSAnY29udmVydGVyJykge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGNoLmZhZGVyU3RvcHMubGVuZ3RoIC0gMSwgdGhpcy5jb252RmFkZXJJbmRleCArIGRlbHRhKSk7XG4gICAgICBpZiAobmV4dCAhPT0gdGhpcy5jb252RmFkZXJJbmRleCkge1xuICAgICAgICB0aGlzLmNvbnZGYWRlckluZGV4ID0gbmV4dDtcbiAgICAgICAgdGhpcy5jb252SW5wdXRTdHIgPSBTdHJpbmcoY2guZmFkZXJTdG9wc1tuZXh0XSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUZhZGVyQ2xpY2sobmV4dCAvIE1hdGgubWF4KDEsIGNoLmZhZGVyU3RvcHMubGVuZ3RoIC0gMSkpO1xuICAgICAgICB0aGlzLnJlbmRlckNvbnZlcnRlclVpKGNoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNoLmtpbmQgPT09ICdzb2x2ZXInICYmIGNoLnN1YlR5cGUgPT09ICdkaXJlY3QnICYmIGNoLmZhZGVyU3RvcHMpIHtcbiAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihjaC5mYWRlclN0b3BzLmxlbmd0aCAtIDEsIHRoaXMuc29sdmVyRmFkZXJJbmRleCArIGRlbHRhKSk7XG4gICAgICBpZiAobmV4dCAhPT0gdGhpcy5zb2x2ZXJGYWRlckluZGV4KSB7XG4gICAgICAgIHRoaXMuc29sdmVyRmFkZXJJbmRleCA9IG5leHQ7XG4gICAgICAgIHRoaXMuc29sdmVySW5wdXRTdHIgPSBTdHJpbmcoY2guZmFkZXJTdG9wc1tuZXh0XSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUZhZGVyQ2xpY2sobmV4dCAvIE1hdGgubWF4KDEsIGNoLmZhZGVyU3RvcHMubGVuZ3RoIC0gMSkpO1xuICAgICAgICB0aGlzLnJlbmRlclNvbHZlclVpKGNoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1peGVyVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsczogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gW1xuICAgICAgTWF0aC5taW4oMSwgTWF0aC5hYnModGhpcy5taXhlckNvZWZmc1swXSB8fCAwKSAvIDQgKyAwLjE1KSxcbiAgICAgIE1hdGgubWluKDEsIE1hdGguYWJzKHRoaXMubWl4ZXJDb2VmZnNbMV0gfHwgMCkgLyA0ICsgMC4xNSksXG4gICAgICBNYXRoLm1pbigxLCBNYXRoLmFicyh0aGlzLm1peGVyQ29lZmZzWzJdIHx8IDApIC8gNCArIDAuMTUpLFxuICAgIF07XG4gICAgdGhpcy50ZWxlbWV0cnkuY2hhbm5lbExldmVscyA9IGxldmVscztcbiAgICB0aGlzLnRlbGVtZXRyeS5mYWRlckVuZXJneSA9IChsZXZlbHNbMF0gKyBsZXZlbHNbMV0gKyBsZXZlbHNbMl0pIC8gMztcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRDdXJyZW50Q2hhbGxlbmdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3Bpa2VBY3RpdmUpIHJldHVybjtcblxuICAgIGNvbnN0IGNoID0gdGhpcy5jdXJyZW50Q2hhbGxlbmdlKCk7XG4gICAgbGV0IGlzQ29ycmVjdCA9IGZhbHNlO1xuXG4gICAgaWYgKGNoLmtpbmQgPT09ICdjb252ZXJ0ZXInKSB7XG4gICAgICBjb25zdCByYXcgPSB0aGlzLmNvbnZJbnB1dFN0ci50cmltKCkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChjaC5hbnN3ZXIgPT09ICdlJykge1xuICAgICAgICBpc0NvcnJlY3QgPSByYXcgPT09ICdlJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHBhcnNlZCA9IE51bWJlcihyYXcpO1xuICAgICAgICBpc0NvcnJlY3QgPSByYXcubGVuZ3RoID4gMCAmJiBOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBNYXRoLmFicyhwYXJzZWQgLSBjaC5hbnN3ZXIpIDwgMWUtNjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNoLmtpbmQgPT09ICdtaXhlcicpIHtcbiAgICAgIGlzQ29ycmVjdCA9IGNoLmNoYW5uZWxzLmV2ZXJ5KChzcGVjLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgY29lZmZPayA9IHRoaXMubWl4ZXJDb2VmZnNbaWR4XSA9PT0gc3BlYy50YXJnZXRDb2VmZjtcbiAgICAgICAgaWYgKGNoLm1vZGUgPT09ICdleHBhbmQnKSByZXR1cm4gY29lZmZPaztcbiAgICAgICAgLy8gSW4gY29uZGVuc2UgbW9kZSwgaWYgdGFyZ2V0Q29lZmYgaXMgMCwgcm91dGluZyBkb2Vzbid0IG1hdHRlclxuICAgICAgICByZXR1cm4gY29lZmZPayAmJiAoc3BlYy50YXJnZXRDb2VmZiA9PT0gMCB8fCB0aGlzLm1peGVyUm91dGluZ3NbaWR4XSA9PT0gc3BlYy50YXJnZXRSb3V0aW5nKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoY2gua2luZCA9PT0gJ3NvbHZlcicpIHtcbiAgICAgIGlmIChjaC5zdWJUeXBlID09PSAnZXh0cmFuZW91cycgJiYgY2guY2FuZGlkYXRlcykge1xuICAgICAgICBpc0NvcnJlY3QgPSBjaC5jYW5kaWRhdGVzLmV2ZXJ5KChjKSA9PiB7XG4gICAgICAgICAgY29uc3QgY2hvaWNlID0gdGhpcy5zb2x2ZXJDYW5kaWRhdGVDaG9pY2VzW2MuaWRdO1xuICAgICAgICAgIHJldHVybiBjLmlzRXh0cmFuZW91cyA/IGNob2ljZSA9PT0gJ2Rpc2NhcmQnIDogY2hvaWNlID09PSAndmFsaWQnO1xuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAoY2guc3ViVHlwZSA9PT0gJ2RpcmVjdCcgJiYgY2guYW5zd2VyICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgY29uc3QgcmF3ID0gdGhpcy5zb2x2ZXJJbnB1dFN0ci50cmltKCk7XG4gICAgICAgIGNvbnN0IHBhcnNlZCA9IE51bWJlcihyYXcpO1xuICAgICAgICBpc0NvcnJlY3QgPSByYXcubGVuZ3RoID4gMCAmJiBOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBNYXRoLmFicyhwYXJzZWQgLSBjaC5hbnN3ZXIpIDwgMWUtNjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmhhbmRsZVN1Y2Nlc3MoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50cmlnZ2VyRmFsc2VTZWlzbWljU3Bpa2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICB0aGlzLmNhbGlicmF0ZWRDb3VudCArPSAxO1xuICAgIGNvbnN0IHBvaW50cyA9IDEwMCArIE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgOCkgKiAyNTtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICB0aGlzLnRlbGVtZXRyeS5zdWNjZXNzRmxhc2ggPSAxLjA7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlDYWxpYnJhdGVTdWNjZXNzKHRoaXMuc3RyZWFrKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNwYXduQ2FsaWJyYXRpb25CdXJzdCh0cnVlKTtcbiAgICB0aGlzLmZlZWRiYWNrTXNnID0gYENBTElCUkFURUQhICske3BvaW50c30gUFRTIChTVFJFQUsgJHt0aGlzLnN0cmVha314KWA7XG4gICAgdGhpcy5mZWVkYmFja0tpbmQgPSAnb2snO1xuICAgIHRoaXMucmVuZGVyRmVlZGJhY2soKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICAvLyBBZHZhbmNlIHN0YWdlIGNsZWFubHlcbiAgICBpZiAodGhpcy5zdGFnZUluZGV4ICsgMSA+PSB0aGlzLmRlY2subGVuZ3RoKSB7XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAnc2hpZnQnKSB7XG4gICAgICAgIHRoaXMuc2hpZnRzQ29tcGxldGVkICs9IDE7XG4gICAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgICAgdGhpcy5vcGVuU3VtbWFyeU1vZGFsKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gTG9vcCBzdGF0aW9uIGRlY2sgd2l0aCBmcmVzaCBjeWNsZVxuICAgICAgICB0aGlzLnN0YWdlSW5kZXggPSAwO1xuICAgICAgICB0aGlzLmxvYWRDaGFsbGVuZ2UodGhpcy5kZWNrWzBdKTtcbiAgICAgICAgdGhpcy5mZWVkYmFja01zZyA9IGBTVEFUSU9OIENZQ0xFIENPTVBMRVRFISArJHtwb2ludHN9IFBUUyBcdTIwMTQgQ09OVElOVUlOR2A7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tLaW5kID0gJ29rJztcbiAgICAgICAgdGhpcy5yZW5kZXJGZWVkYmFjaygpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YWdlSW5kZXggKz0gMTtcbiAgICAgIHRoaXMubG9hZENoYWxsZW5nZSh0aGlzLmRlY2tbdGhpcy5zdGFnZUluZGV4XSk7XG4gICAgICB0aGlzLmZlZWRiYWNrTXNnID0gYFNJR05BTCBMT0NLRUQhICske3BvaW50c30gUFRTIFx1MjAxNCBORVhUIENBTElCUkFUSU9OIFJFQURZYDtcbiAgICAgIHRoaXMuZmVlZGJhY2tLaW5kID0gJ29rJztcbiAgICAgIHRoaXMucmVuZGVyRmVlZGJhY2soKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckZhbHNlU2Vpc21pY1NwaWtlKCk6IHZvaWQge1xuICAgIHRoaXMubWlzdGFrZXMgKz0gMTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLnNob3dIaW50ID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlckhpbnRCb3goKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMuYXVkaW8uc3RvcFNwaWtlU2lyZW4oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpc2NhcmRTbmFwKCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduQ2FsaWJyYXRpb25CdXJzdChmYWxzZSk7XG4gICAgICB0aGlzLm9wZW5TdW1tYXJ5TW9kYWwoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc3Bpa2VBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMudGVsZW1ldHJ5LnNwaWtlQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnNwaWtlT3ZlcnJpZGUgPSBwaWNrU3Bpa2VPdmVycmlkZSh0aGlzLnNwaWtlQ291bnRlcisrKTtcbiAgICB0aGlzLmF1ZGlvLnN0YXJ0U3Bpa2VTaXJlbigpO1xuICAgIHRoaXMucmVuZGVyZXIuc3Bhd25DYWxpYnJhdGlvbkJ1cnN0KGZhbHNlKTtcblxuICAgIHRoaXMuZmVlZGJhY2tNc2cgPSAnRkFMU0UgU0VJU01JQyBTUElLRSEgSU5QVVQgTUlTU0lORyBFWFBPTkVOVCBUTyBSRVNFVCBDT05TT0xFJztcbiAgICB0aGlzLmZlZWRiYWNrS2luZCA9ICdlcnInO1xuICAgIHRoaXMucmVuZGVyRmVlZGJhY2soKTtcblxuICAgIHRoaXMuc3Bpa2VQcm9tcHRFbC5pbm5lckhUTUwgPSB0aGlzLnNwaWtlT3ZlcnJpZGUucHJvbXB0SHRtbDtcbiAgICBjb25zdCBvcHRzID0gWzAsIDEsIDIsIDMsIDQsIDVdO1xuICAgIHRoaXMuc3Bpa2VPcHRpb25zRWwuaW5uZXJIVE1MID0gb3B0c1xuICAgICAgLm1hcChcbiAgICAgICAgKG4pID0+XG4gICAgICAgICAgYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwic3Bpa2Utb3B0LWJ0blwiIGRhdGEtZXhwPVwiJHtufVwiPiR7bn08L2J1dHRvbj5gLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuICAgIHRoaXMuc3Bpa2VPcHRpb25zRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zcGlrZS1vcHQtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFNwaWtlT3ZlcnJpZGUoTnVtYmVyKGJ0bi5kYXRhc2V0LmV4cCkpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YWdlQm9keUVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3Bpa2VCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRTcGlrZU92ZXJyaWRlKHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNwaWtlQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHZhbCA9PT0gdGhpcy5zcGlrZU92ZXJyaWRlLmFuc3dlcikge1xuICAgICAgdGhpcy5zcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy50ZWxlbWV0cnkuc3Bpa2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMudGVsZW1ldHJ5LnN1Y2Nlc3NGbGFzaCA9IDAuNjU7XG4gICAgICB0aGlzLnNwaWtlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGFnZUJvZHlFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNwaWtlQ2xlYXJlZCgpO1xuICAgICAgdGhpcy5mZWVkYmFja01zZyA9ICdJTlRFUkxPQ0sgUkVTRVQhIENIRUNLIFNUVURJTyBUSVAgJiBSRS1DQUxJQlJBVEUnO1xuICAgICAgdGhpcy5mZWVkYmFja0tpbmQgPSAnb2snO1xuICAgICAgdGhpcy5yZW5kZXJGZWVkYmFjaygpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaXNjYXJkU25hcCgpO1xuICAgICAgdGhpcy5zcGlrZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZScpO1xuICAgICAgdm9pZCB0aGlzLnNwaWtlQmFubmVyLm9mZnNldFdpZHRoO1xuICAgICAgdGhpcy5zcGlrZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3BlblN1bW1hcnlNb2RhbCh2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc3Bpa2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnRlbGVtZXRyeS5zcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8uc3RvcFNwaWtlU2lyZW4oKTtcbiAgICB0aGlzLnNwaWtlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3RhZ2VCb2R5RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdHVkaW9TaGVsbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeVRpdGxlJykhO1xuICAgIGNvbnN0IHN1YkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnlTdWJ0aXRsZScpITtcbiAgICBjb25zdCBzdGF0c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnlTdGF0cycpITtcbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25leHRTaGlmdEJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGl0bGVFbC50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyBgU0hJRlQgJHt0aGlzLnNoaWZ0fSBDQUxJQlJBVEVEYCA6ICdDT05TT0xFIE9WRVJMT0FEJztcbiAgICBzdWJFbC50ZXh0Q29udGVudCA9IHZpY3RvcnlcbiAgICAgID8gJ0FsbCBhY291c3RpYyAmIHNlaXNtaWMgbG9nYXJpdGhtaWMgYnVzZXMgYXJlIHBoYXNlLWxvY2tlZC4nXG4gICAgICA6ICdSZXBlYXRlZCBzZWlzbWljIHNwaWtlcyB0cmlwcGVkIHRoZSBzdHVkaW8gYnJlYWtlci4nO1xuICAgIHN0YXRzRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPlNDT1JFPC9zcGFuPjxzdHJvbmc+JHt0aGlzLnNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPkJFU1Q8L3NwYW4+PHN0cm9uZz4ke01hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKX08L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5DQUxJQlJBVEVEPC9zcGFuPjxzdHJvbmc+JHt0aGlzLmNhbGlicmF0ZWRDb3VudH08L3N0cm9uZz48L2Rpdj5cbiAgICBgO1xuICAgIG5leHRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpY3RvcnkpO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIHRoaXMubGFzdFJhZlRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAobm93IC0gdGhpcy5sYXN0UmFmVGltZSkgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMudGVsZW1ldHJ5KTtcbiAgICAgIHRoaXMucmFmSWQgPSB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRlbGVtZXRyeS50aW1lICs9IGR0O1xuICAgIHRoaXMudGVsZW1ldHJ5LnNwaWtlQWN0aXZlID0gdGhpcy5zcGlrZUFjdGl2ZTtcbiAgICB0aGlzLnRlbGVtZXRyeS5zdWNjZXNzRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnRlbGVtZXRyeS5zdWNjZXNzRmxhc2ggLSBkdCAqIDEuOCk7XG4gICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0LCB0aGlzLnRlbGVtZXRyeSk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMudGVsZW1ldHJ5KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIGFjdGl2ZVN0YXRpb246IHRoaXMuY3VycmVudENoYWxsZW5nZSgpLmtpbmQsXG4gICAgICBzaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgIHN0YWdlVG90YWw6IHRoaXMuZGVjay5sZW5ndGgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IE1BWF9MSVZFUyxcbiAgICAgIHNwaWtlQWN0aXZlOiB0aGlzLnNwaWtlQWN0aXZlLFxuICAgICAgY2hhbGxlbmdlSWQ6IHRoaXMuY3VycmVudENoYWxsZW5nZSgpLmlkLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGNhbGlicmF0ZWRDb3VudDogdGhpcy5jYWxpYnJhdGVkQ291bnQsXG4gICAgICAgIG1pc3Rha2VzOiB0aGlzLm1pc3Rha2VzLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhcHAgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gYXBwLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGFwcC5zaW0oc2Vjb25kcyk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIGFwcC5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgYXBwLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U2hpZnQobW9kZT86IFN0YXRpb25Nb2RlKSB7XG4gICAgICAgIGFwcC5zdGFydFNoaWZ0KG1vZGUgfHwgJ3NoaWZ0Jyk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TW9kZShtb2RlOiBTdGF0aW9uTW9kZSkge1xuICAgICAgICBhcHAuc2VsZWN0TW9kZShtb2RlKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyVGVzdFNwaWtlKCkge1xuICAgICAgICBhcHAudHJpZ2dlckZhbHNlU2Vpc21pY1NwaWtlKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBwcm9jZWVkIGltbWVkaWF0ZWx5IGlmIGZvbnQgcHJvbWlzZSByZWplY3RzXG4gICAgfVxuICB9XG4gIG5ldyBEZWNpYmVsTG9nQ29uc29sZUFwcCgpO1xufVxuXG52b2lkIGJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFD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O0FBQUEsTUFDZCxRQUFRO0FBQUEsTUFDUixlQUFlO0FBQUEsTUFDZixZQUFZLENBQUMsSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDdkMsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxRQUFRO0FBQUEsTUFDUixlQUFlO0FBQUEsTUFDZixZQUFZLENBQUMsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDcEMsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxRQUFRO0FBQUEsTUFDUixlQUFlO0FBQUEsTUFDZixZQUFZLENBQUMsR0FBRyxLQUFLLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDN0IsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxRQUFRO0FBQUEsTUFDUixlQUFlO0FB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
