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
  var CompassAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "cpc_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      try {
        const res = await this.mgr.load({
          bgm: "assets/audio/bgm_oscilloscope.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.mgr.unlock();
      const next = this.mgr.toggleMute();
      if (!next && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    getCtx() {
      if (this.mgr.isMuted()) return null;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out) return null;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      return { ctx, out };
    }
    playClick() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playShift(isRotation) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = isRotation ? "sine" : "triangle";
      const f0 = isRotation ? 320 : 240;
      const f1 = isRotation ? 640 : 420;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + 0.22);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.28);
    }
    playGatePass() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const notes = [523.25, 659.25, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.06;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    playPhaseInvert() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const osc2 = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);
      osc2.type = "square";
      osc2.frequency.setValueAtTime(260, now);
      osc2.frequency.exponentialRampToValueAtTime(195, now + 0.28);
      const filter = a.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.28);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain).connect(a.out);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.34);
      osc2.stop(now + 0.34);
    }
    playOverload() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const buzz = a.ctx.createOscillator();
      const buzz2 = a.ctx.createOscillator();
      const buzzGain = a.ctx.createGain();
      buzz.type = "sawtooth";
      buzz.frequency.setValueAtTime(60, now);
      buzz2.type = "square";
      buzz2.frequency.setValueAtTime(123, now);
      const filter = a.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(420, now);
      filter.Q.setValueAtTime(2.5, now);
      buzzGain.gain.setValueAtTime(0.32, now);
      buzzGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
      buzz.connect(filter);
      buzz2.connect(filter);
      filter.connect(buzzGain).connect(a.out);
      buzz.start(now);
      buzz2.start(now);
      buzz.stop(now + 0.5);
      buzz2.stop(now + 0.5);
      const bufLen = Math.floor(a.ctx.sampleRate * 0.16);
      const buf = a.ctx.createBuffer(1, bufLen, a.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.35));
      }
      const noise = a.ctx.createBufferSource();
      noise.buffer = buf;
      const hp = a.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(1800, now);
      const nGain = a.ctx.createGain();
      nGain.gain.setValueAtTime(0.28, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      noise.connect(hp).connect(nGain).connect(a.out);
      noise.start(now);
    }
    playSnapLock() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const bufLen = Math.floor(a.ctx.sampleRate * 0.08);
      const buf = a.ctx.createBuffer(1, bufLen, a.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.18));
      }
      const snap = a.ctx.createBufferSource();
      snap.buffer = buf;
      const snapFilter = a.ctx.createBiquadFilter();
      snapFilter.type = "bandpass";
      snapFilter.frequency.setValueAtTime(3200, now);
      const snapGain = a.ctx.createGain();
      snapGain.gain.setValueAtTime(0.35, now);
      snapGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      snap.connect(snapFilter).connect(snapGain).connect(a.out);
      snap.start(now);
      const hum = a.ctx.createOscillator();
      const humGain = a.ctx.createGain();
      hum.type = "sine";
      hum.frequency.setValueAtTime(120, now);
      humGain.gain.setValueAtTime(1e-3, now);
      humGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
      humGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.65);
      hum.connect(humGain).connect(a.out);
      hum.start(now);
      hum.stop(now + 0.68);
      const chord = [440, 554.37, 659.25, 880];
      chord.forEach((freq, idx) => {
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "triangle";
        const t = now + 0.05 + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
  };

  // src/complex.ts
  var EPS = 1e-4;
  function c(re, im = 0) {
    return { re: cleanNum(re), im: cleanNum(im) };
  }
  function cleanNum(n) {
    const rounded = Math.round(n * 1e3) / 1e3;
    return Math.abs(rounded) < EPS ? 0 : rounded;
  }
  function add(a, b) {
    return c(a.re + b.re, a.im + b.im);
  }
  function sub(a, b) {
    return c(a.re - b.re, a.im - b.im);
  }
  function mul(a, b) {
    return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  }
  function scale(a, factor) {
    return c(a.re * factor, a.im * factor);
  }
  function conj(a) {
    return c(a.re, -a.im);
  }
  function abs(a) {
    return Math.hypot(a.re, a.im);
  }
  function arg(a) {
    return Math.atan2(a.im, a.re);
  }
  function dist(a, b) {
    return Math.hypot(a.re - b.re, a.im - b.im);
  }
  function eq(a, b, tol = 0.05) {
    return dist(a, b) <= tol;
  }
  function fmtScalar(v) {
    const n = cleanNum(v);
    if (Number.isInteger(n)) return String(n);
    return String(Number(n.toFixed(2)));
  }
  function formatComplex(z) {
    const re = cleanNum(z.re);
    const im = cleanNum(z.im);
    if (re === 0 && im === 0) return "0";
    if (im === 0) return fmtScalar(re);
    const absIm = Math.abs(im);
    const imStr = absIm === 1 ? "i" : `${fmtScalar(absIm)}i`;
    if (re === 0) {
      return im < 0 ? `-${imStr}` : imStr;
    }
    const sign = im < 0 ? " - " : " + ";
    return `${fmtScalar(re)}${sign}${imStr}`;
  }

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "Grid Calibration",
      topic: "Complex Addition (a + bi)",
      goalText: "Translate the phasor along the Gold Real and Violet Imaginary axes to hit 4 + 3i.",
      hint: "Start at 1 + i. Adding +3 shifts right along Real (Re), and +2i shifts up along Imaginary (Im): (1+3) + (1+2)i = 4 + 3i.",
      gridRange: 5,
      start: c(1, 1),
      target: c(4, 3),
      par: 2,
      gates: [],
      operations: [
        { id: "add_3", label: "+ 3", sublabel: "Real Shift", kind: "add", operand: c(3, 0), theme: "gold" },
        { id: "add_2i", label: "+ 2i", sublabel: "Imag Shift", kind: "add", operand: c(0, 2), theme: "violet" },
        { id: "add_1_i", label: "+ (1 + i)", sublabel: "Diagonal", kind: "add", operand: c(1, 1), theme: "cyan" },
        { id: "sub_1", label: "- 1", sublabel: "Real Back", kind: "sub", operand: c(1, 0), theme: "gold" },
        { id: "sub_i", label: "- i", sublabel: "Imag Down", kind: "sub", operand: c(0, 1), theme: "violet" }
      ]
    },
    {
      id: 2,
      title: "Impedance Offset",
      topic: "Complex Subtraction",
      goalText: "Subtract complex offsets from 3 + 2i to align with the negative-quadrant target -1 - 2i.",
      hint: "To go from 3 + 2i to -1 - 2i, you need a total change of -4 - 4i. Try -(2 + 3i) followed by -(2 + i)!",
      gridRange: 5,
      start: c(3, 2),
      target: c(-1, -2),
      par: 2,
      gates: [],
      operations: [
        { id: "sub_2_3i", label: "- (2 + 3i)", sublabel: "Subtract", kind: "sub", operand: c(2, 3), theme: "cyan" },
        { id: "sub_2_i", label: "- (2 + i)", sublabel: "Subtract", kind: "sub", operand: c(2, 1), theme: "cyan" },
        { id: "add_1_mi", label: "+ (1 - i)", sublabel: "Add Offset", kind: "add", operand: c(1, -1), theme: "gold" },
        { id: "sub_1_m2i", label: "- (1 - 2i)", sublabel: "Subtract", kind: "sub", operand: c(1, -2), theme: "violet" }
      ]
    },
    {
      id: 3,
      title: "Quarter-Wave Rotor",
      topic: "Powers of i (4-Cycle)",
      goalText: "Rotate 2 around the 4-cycle (i, -1, -i, 1) to lock onto -2i. Beware the i\xB2 sign trap!",
      hint: "Each factor of i rotates 90\xB0 counterclockwise: 2 \u2192 2i \u2192 -2 \u2192 -2i. Use \xD7 i\xB2 (= -1) then \xD7 i, or \xD7 i three times!",
      gridRange: 4,
      start: c(2, 0),
      target: c(0, -2),
      par: 2,
      showICycle: true,
      gates: [],
      operations: [
        { id: "mul_i", label: "\xD7 i", sublabel: "+90\xB0 CCW", kind: "mul", operand: c(0, 1), theme: "violet" },
        { id: "mul_i2", label: "\xD7 i\xB2  (= -1)", sublabel: "+180\xB0 Flip", kind: "mul", operand: c(-1, 0), theme: "cyan" },
        {
          id: "trap_i2_pos",
          label: "\xD7 i\xB2  (= +1?)",
          sublabel: "Ignore Sign",
          kind: "trap_i2_plus1",
          theme: "amber",
          overloadMessage: "CIRCUIT OVERLOAD! i\xB2 = -1, never +1! Two 90\xB0 turns flip the phase 180\xB0."
        }
      ]
    },
    {
      id: 4,
      title: "Harmonic Powers of i",
      topic: "Higher Powers (i\u2075, i\u2076, i\u2077, i\u2078)",
      goalText: "Reduce high powers of i modulo 4 to rotate 1 + 2i to -1 - 2i without hitting the hazard gate.",
      hint: "Divide the exponent by 4 and check the remainder: i\u2076 = i\u2074 \xB7 i\xB2 = 1 \xB7 (-1) = -1, which rotates 180\xB0 directly to -1 - 2i!",
      gridRange: 4,
      start: c(1, 2),
      target: c(-1, -2),
      par: 1,
      showICycle: true,
      gates: [
        { id: "g_haz_4", pos: c(2, -1), kind: "hazard", label: "DETUNED", radius: 0.45 }
      ],
      operations: [
        { id: "mul_i5", label: "\xD7 i\u2075", sublabel: "mod 4 = 1", kind: "mul", operand: c(0, 1), theme: "violet" },
        { id: "mul_i6", label: "\xD7 i\u2076", sublabel: "mod 4 = 2", kind: "mul", operand: c(-1, 0), theme: "cyan" },
        { id: "mul_i7", label: "\xD7 i\u2077", sublabel: "mod 4 = 3", kind: "mul", operand: c(0, -1), theme: "violet" },
        {
          id: "trap_i6_pos",
          label: "\xD7 i\u2076 (as +1)",
          sublabel: "Forget i\xB2=-1",
          kind: "trap_i2_plus1",
          theme: "amber",
          overloadMessage: "PHASE OVERLOAD! i\u2076 = (i\xB2)\xB3 = (-1)\xB3 = -1. Forgetting i\xB2 = -1 breaks phase symmetry!"
        }
      ]
    },
    {
      id: 5,
      title: "Bandpass Filter Gate",
      topic: "Complex Multiplication",
      goalText: "Multiply 1 + i by the right complex factor to reach -1 + 3i while avoiding the detuned filter gate.",
      hint: "Expand (1 + i)(1 + 2i) = 1 + 2i + i + 2i\xB2. Since i\xB2 = -1, this equals (1 - 2) + 3i = -1 + 3i!",
      gridRange: 5,
      start: c(1, 1),
      target: c(-1, 3),
      par: 1,
      gates: [
        { id: "g_haz_5", pos: c(3, 1), kind: "hazard", label: "WRONG GATE", radius: 0.45 }
      ],
      operations: [
        { id: "mul_1_2i", label: "\xD7 (1 + 2i)", sublabel: "Scale & Rotate", kind: "mul", operand: c(1, 2), theme: "cyan" },
        { id: "mul_2_mi", label: "\xD7 (2 - i)", sublabel: "Scale & Rotate", kind: "mul", operand: c(2, -1), theme: "gold" },
        { id: "mul_1_mi", label: "\xD7 (1 - i)", sublabel: "Scale & Rotate", kind: "mul", operand: c(1, -1), theme: "violet" },
        {
          id: "trap_foil",
          label: "\xD7 (1 + 2i) [i\xB2=+1]",
          sublabel: "Sign Error",
          kind: "trap_i2_plus1",
          theme: "amber",
          overloadMessage: "OVERLOAD at 3 + 3i! In (1+i)(1+2i), the last term 2i\xB2 equals -2, not +2!"
        }
      ]
    },
    {
      id: 6,
      title: "Dual-Stage Cascade",
      topic: "Filter Gate Routing",
      goalText: "Route signal 1 through the PASS GATE at 1 + 2i first, then rotate to lock onto -2 + i.",
      hint: "Step 1: Multiply 1 by (1 + 2i) to open the emerald PASS GATE at 1 + 2i. Step 2: Multiply by i to rotate 90\xB0 CCW to -2 + i!",
      gridRange: 4,
      start: c(1, 0),
      target: c(-2, 1),
      par: 2,
      gates: [
        { id: "g_pass_6", pos: c(1, 2), kind: "pass", label: "PASS GATE", radius: 0.48 },
        { id: "g_haz_6", pos: c(1, -2), kind: "hazard", label: "WRONG GATE", radius: 0.48 }
      ],
      operations: [
        { id: "mul_1_2i", label: "\xD7 (1 + 2i)", sublabel: "Gain + Phase", kind: "mul", operand: c(1, 2), theme: "cyan" },
        { id: "mul_1_m2i", label: "\xD7 (1 - 2i)", sublabel: "Gain - Phase", kind: "mul", operand: c(1, -2), theme: "amber" },
        { id: "mul_i", label: "\xD7 i", sublabel: "+90\xB0 CCW", kind: "mul", operand: c(0, 1), theme: "violet" },
        { id: "mul_mi", label: "\xD7 (-i)", sublabel: "-90\xB0 CW", kind: "mul", operand: c(0, -1), theme: "violet" }
      ]
    },
    {
      id: 7,
      title: "Conjugate Mirror",
      topic: "Complex Conjugates (a - bi)",
      goalText: "Cancel the imaginary reactance of 2 + i by multiplying by its complex conjugate to hit Real 5.",
      hint: "The complex conjugate of 2 + i is 2 - i. Multiplying (2 + i)(2 - i) = 4 - i\xB2 = 4 + 1 = 5 (purely Real!).",
      gridRange: 6,
      start: c(2, 1),
      target: c(5, 0),
      par: 1,
      gates: [
        { id: "g_haz_7", pos: c(3, 4), kind: "hazard", label: "REACTANCE", radius: 0.5 }
      ],
      operations: [
        { id: "conj_flip", label: "z\u0304  (Conjugate)", sublabel: "Mirror Re Axis", kind: "conjugate", theme: "gold" },
        { id: "mul_2_mi", label: "\xD7 (2 - i)", sublabel: "Conjugate Factor", kind: "mul", operand: c(2, -1), theme: "cyan" },
        { id: "mul_2_pi", label: "\xD7 (2 + i)", sublabel: "Square Signal", kind: "mul", operand: c(2, 1), theme: "violet" },
        {
          id: "trap_conj_i2",
          label: "\xD7 (2 - i) [i\xB2=+1]",
          sublabel: "Sign Error",
          kind: "trap_i2_plus1",
          theme: "amber",
          overloadMessage: "OVERLOAD! (2 + i)(2 - i) = 4 - i\xB2 = 4 - (-1) = 5, NOT 4 - 1 = 3!"
        }
      ]
    },
    {
      id: 8,
      title: "Impedance Rationalizer",
      topic: "Complex Division via Conjugate",
      goalText: "Rationalize (2 + 4i) / (1 + i): multiply by the denominator conjugate (1 - i), then divide by the Real denominator.",
      hint: "Step 1: Multiply top & bottom by (1 - i): (2+4i)(1-i) = 6 + 2i, and (1+i)(1-i) = 2. Step 2: Divide by Real 2 \u2192 3 + i!",
      gridRange: 7,
      start: c(2, 4),
      target: c(3, 1),
      par: 2,
      initialDenominator: c(1, 1),
      gates: [],
      operations: [
        {
          id: "rat_conj",
          label: "\xD7 (1 - i)/(1 - i)",
          sublabel: "Conjugate Ratio",
          kind: "rationalize",
          operand: c(1, -1),
          isConjugateStep: true,
          theme: "cyan"
        },
        {
          id: "rat_wrong",
          label: "\xD7 (1 + i)/(1 + i)",
          sublabel: "Same Factor",
          kind: "rationalize",
          operand: c(1, 1),
          isConjugateStep: false,
          theme: "amber",
          overloadMessage: "REACTANCE FAULT! (1 + i)(1 + i) = 2i is still imaginary. Use the conjugate (1 - i) to make the denominator Real!"
        },
        { id: "div_2", label: "\xF7 2", sublabel: "Divide Real Denom", kind: "div_real", realDivisor: 2, theme: "gold" },
        { id: "div_4", label: "\xF7 4", sublabel: "Divide by 4", kind: "div_real", realDivisor: 4, theme: "violet" }
      ]
    }
  ];

  // src/renderer.ts
  var OscilloscopeRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    cx = 640;
    cy = 360;
    unitPx = 60;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D context");
      this.ctx = ctx;
      this.resize(5);
    }
    resize(gridRange) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.width = w;
      this.height = h;
      this.canvas.width = Math.max(1, Math.floor(w * dpr));
      this.canvas.height = Math.max(1, Math.floor(h * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const topSafe = h < 450 ? 64 : 96;
      const bottomSafe = h < 450 ? 86 : 138;
      const availH = Math.max(160, h - topSafe - bottomSafe);
      const availW = Math.max(240, w - 48);
      this.cx = w * 0.5;
      this.cy = topSafe + availH * 0.5;
      const span = gridRange * 2 + 1.2;
      this.unitPx = Math.max(22, Math.min(availW / span, availH / span));
    }
    toScreen(z) {
      return {
        x: this.cx + z.re * this.unitPx,
        y: this.cy - z.im * this.unitPx
      };
    }
    render(state) {
      const ctx = this.ctx;
      const { width: w, height: h, cx, cy, unitPx } = this;
      const range = state.level.gridRange;
      ctx.save();
      if (state.shakeTimer > 0) {
        const mag = state.shakeTimer * 16;
        const sx = (Math.random() - 0.5) * mag;
        const sy = (Math.random() - 0.5) * mag;
        ctx.translate(sx, sy);
      }
      const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.72);
      bgGrad.addColorStop(0, "#0c1829");
      bgGrad.addColorStop(0.55, "#070e1a");
      bgGrad.addColorStop(1, "#03060c");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
      for (let y = 0; y < h; y += 4) {
        ctx.fillRect(0, y, w, 1);
      }
      this.drawPolarCompass(ctx, cx, cy, unitPx, range, state.time, state.level.showICycle ?? false);
      this.drawGrid(ctx, cx, cy, unitPx, range);
      this.drawAxes(ctx, cx, cy, unitPx, range);
      if (!state.isTitle) {
        for (const gate of state.level.gates) {
          const opened = state.passedGates.has(gate.id);
          this.drawFilterGate(ctx, gate.pos, gate.kind, gate.label, opened, state.time);
        }
        this.drawTargetNode(ctx, state.target, state.time, state.successFlash > 0);
      }
      if (state.hoverPreview && !state.isTitle) {
        this.drawGhostVector(ctx, state.hoverPreview);
      }
      if (state.anim) {
        this.drawAnimOverlay(ctx, state.anim, state.time);
      }
      const vec = state.isTitle ? {
        re: Math.cos(state.time * 0.9) * 2.8,
        im: Math.sin(state.time * 0.9) * 2.8
      } : state.displayVector;
      this.drawPhasorVector(ctx, vec, state.time, state.overloadFlash > 0, state.invertFlash > 0, !state.isTitle);
      this.drawArcsAndSparks(ctx, state.arcs, state.sparks);
      if (!state.isTitle && w >= 720 && h >= 460) {
        this.drawMiniSineScope(ctx, w - 196, cy - 150, 176, 86, vec, state.target, state.time);
      }
      if (state.overloadFlash > 0) {
        this.drawEdgeFlash(ctx, w, h, `rgba(255, 52, 72, ${state.overloadFlash * 0.42})`);
      } else if (state.invertFlash > 0) {
        this.drawEdgeFlash(ctx, w, h, `rgba(255, 160, 42, ${state.invertFlash * 0.36})`);
      } else if (state.successFlash > 0) {
        this.drawEdgeFlash(ctx, w, h, `rgba(52, 245, 161, ${state.successFlash * 0.28})`);
      }
      ctx.restore();
    }
    drawPolarCompass(ctx, cx, cy, unitPx, range, time, showICycle) {
      ctx.save();
      for (let r = 1; r <= range; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * unitPx, 0, Math.PI * 2);
        ctx.strokeStyle = r === 1 ? "rgba(56, 232, 255, 0.16)" : "rgba(84, 130, 185, 0.1)";
        ctx.lineWidth = r === 1 ? 1.4 : 1;
        ctx.setLineDash(r === 1 ? [4, 4] : [2, 6]);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      const outerR = (range + 0.35) * unitPx;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 232, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = -deg * Math.PI / 180;
        const major = deg % 90 === 0;
        const mid = deg % 45 === 0;
        const r0 = outerR - (major ? 10 : mid ? 7 : 4);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * r0, cy + Math.sin(rad) * r0);
        ctx.lineTo(cx + Math.cos(rad) * outerR, cy + Math.sin(rad) * outerR);
        ctx.strokeStyle = major ? "rgba(245, 197, 66, 0.55)" : "rgba(120, 168, 224, 0.28)";
        ctx.lineWidth = major ? 2 : 1;
        ctx.stroke();
      }
      const sweepAngle = -(time * 1.15) % (Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAngle) * outerR, cy + Math.sin(sweepAngle) * outerR);
      ctx.strokeStyle = "rgba(56, 232, 255, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      const nx = cx + Math.cos(sweepAngle) * outerR;
      const ny = cy + Math.sin(sweepAngle) * outerR;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 232, 255, 0.7)";
      ctx.fill();
      if (showICycle) {
        const cycleR = 2 * unitPx;
        ctx.beginPath();
        ctx.arc(cx, cy, cycleR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(182, 109, 255, 0.32)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        const markers = [
          { deg: 0, text: "i\u2074 = 1 (0\xB0)", col: "#f5c542" },
          { deg: 90, text: "i\xB9 = i (90\xB0)", col: "#b66dff" },
          { deg: 180, text: "i\xB2 = -1 (180\xB0)", col: "#ff707d" },
          { deg: 270, text: "i\xB3 = -i (270\xB0)", col: "#b66dff" }
        ];
        ctx.font = "700 12px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const m of markers) {
          const rad = -m.deg * Math.PI / 180;
          const px = cx + Math.cos(rad) * (cycleR + 26);
          const py = cy + Math.sin(rad) * (cycleR + 20);
          ctx.fillStyle = m.col;
          ctx.fillText(m.text, px, py);
        }
      }
      ctx.restore();
    }
    drawGrid(ctx, cx, cy, unitPx, range) {
      ctx.save();
      const extent = (range + 0.5) * unitPx;
      for (let i = -range; i <= range; i++) {
        if (i === 0) continue;
        const x = cx + i * unitPx;
        const y = cy - i * unitPx;
        ctx.beginPath();
        ctx.moveTo(x, cy - extent);
        ctx.lineTo(x, cy + extent);
        ctx.strokeStyle = "rgba(84, 134, 194, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - extent, y);
        ctx.lineTo(cx + extent, y);
        ctx.strokeStyle = "rgba(84, 134, 194, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawAxes(ctx, cx, cy, unitPx, range) {
      ctx.save();
      const extent = (range + 0.45) * unitPx;
      ctx.shadowColor = "rgba(245, 197, 66, 0.7)";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - extent, cy);
      ctx.lineTo(cx + extent, cy);
      ctx.stroke();
      ctx.shadowColor = "rgba(182, 109, 255, 0.75)";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "#b66dff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + extent);
      ctx.lineTo(cx, cy - extent);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = "700 13px ChakraPetch, sans-serif";
      ctx.fillStyle = "#f5c542";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Re", cx + extent + 8, cy);
      ctx.fillStyle = "#b66dff";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("Im (i)", cx, cy - extent - 6);
      ctx.font = "700 11px SpaceMono, monospace";
      for (let i = -range; i <= range; i++) {
        if (i === 0) continue;
        const x = cx + i * unitPx;
        ctx.strokeStyle = "rgba(245, 197, 66, 0.8)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, cy - 4);
        ctx.lineTo(x, cy + 4);
        ctx.stroke();
        ctx.fillStyle = "rgba(245, 197, 66, 0.85)";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(String(i), x, cy + 7);
        const y = cy - i * unitPx;
        ctx.strokeStyle = "rgba(182, 109, 255, 0.8)";
        ctx.beginPath();
        ctx.moveTo(cx - 4, y);
        ctx.lineTo(cx + 4, y);
        ctx.stroke();
        ctx.fillStyle = "rgba(182, 109, 255, 0.88)";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        const label = i === 1 ? "i" : i === -1 ? "-i" : `${i}i`;
        ctx.fillText(label, cx - 8, y);
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#e8f2ff";
      ctx.fill();
      ctx.restore();
    }
    drawFilterGate(ctx, pos, kind, label, opened, time) {
      const p = this.toScreen(pos);
      const r = Math.max(16, this.unitPx * 0.36);
      const pulse = 1 + Math.sin(time * 4.2) * 0.08;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (kind === "pass") {
        const col = opened ? "#34f5a1" : "#38e8ff";
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = opened ? "rgba(52, 245, 161, 0.22)" : "rgba(56, 232, 255, 0.12)";
        ctx.fill();
        ctx.rotate(time * 1.4);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 0.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, Math.PI, Math.PI * 1.65);
        ctx.stroke();
        ctx.rotate(-time * 1.4);
        ctx.shadowBlur = 0;
        ctx.font = "700 10px SpaceMono, monospace";
        ctx.fillStyle = col;
        ctx.textAlign = "center";
        ctx.fillText(opened ? "OPEN" : label, 0, -r - 7);
      } else {
        const col = "#ff5765";
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.strokeStyle = col;
        ctx.fillStyle = "rgba(255, 77, 90, 0.16)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + time * 0.4;
          const gx = Math.cos(a) * r * pulse;
          const gy = Math.sin(a) * r * pulse;
          if (i === 0) ctx.moveTo(gx, gy);
          else ctx.lineTo(gx, gy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, -6);
        ctx.lineTo(6, 6);
        ctx.moveTo(6, -6);
        ctx.lineTo(-6, 6);
        ctx.strokeStyle = "#ff9f2e";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.font = "700 10px SpaceMono, monospace";
        ctx.fillStyle = "#ff8a93";
        ctx.textAlign = "center";
        ctx.fillText(label, 0, -r - 7);
      }
      ctx.restore();
    }
    drawTargetNode(ctx, target, time, locked) {
      const p = this.toScreen(target);
      const pulse = 1 + Math.sin(time * 5) * 0.12;
      const baseR = 14;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.shadowColor = "#34f5a1";
      ctx.shadowBlur = locked ? 24 : 14;
      ctx.strokeStyle = "#34f5a1";
      ctx.lineWidth = locked ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.rotate(time * 1.1);
      const d = 9;
      ctx.beginPath();
      ctx.moveTo(0, -d);
      ctx.lineTo(d, 0);
      ctx.lineTo(0, d);
      ctx.lineTo(-d, 0);
      ctx.closePath();
      ctx.fillStyle = locked ? "rgba(52, 245, 161, 0.7)" : "rgba(52, 245, 161, 0.25)";
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.shadowBlur = 0;
      const tag = `z* = ${formatComplex(target)}`;
      ctx.font = "700 12px SpaceMono, monospace";
      const tw = ctx.measureText(tag).width + 12;
      const ty = p.y < this.cy ? -28 : 22;
      ctx.fillStyle = "rgba(6, 22, 18, 0.88)";
      ctx.strokeStyle = "rgba(52, 245, 161, 0.65)";
      ctx.lineWidth = 1;
      this.roundRect(ctx, -tw / 2, ty - 9, tw, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7dffca";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, 0, ty);
      ctx.restore();
    }
    drawGhostVector(ctx, target) {
      const p = this.toScreen(target);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.stroke();
      ctx.restore();
    }
    drawAnimOverlay(ctx, anim, _time) {
      ctx.save();
      const pFrom = this.toScreen(anim.from);
      const pTo = this.toScreen(anim.to);
      if (anim.kind === "translate") {
        ctx.strokeStyle = "rgba(245, 197, 66, 0.55)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pFrom.x, pFrom.y);
        ctx.lineTo(pTo.x, pTo.y);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (anim.kind === "rotate") {
        const rFrom = abs(anim.from) * this.unitPx;
        const rTo = abs(anim.to) * this.unitPx;
        const rAvg = (rFrom + rTo) * 0.5;
        const a0 = -arg(anim.from);
        let a1 = -arg(anim.to);
        ctx.strokeStyle = "rgba(182, 109, 255, 0.55)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const steps = 24;
        let da = a1 - a0;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps * anim.progress;
          const a = a0 + da * t;
          const r = rFrom + (rTo - rFrom) * t;
          const x = this.cx + Math.cos(a) * r;
          const y = this.cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        void rAvg;
      } else if (anim.kind === "conjugate") {
        ctx.strokeStyle = "rgba(245, 197, 66, 0.85)";
        ctx.lineWidth = 4;
        ctx.shadowColor = "#f5c542";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(pFrom.x, pFrom.y);
        ctx.lineTo(pTo.x, pTo.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawPhasorVector(ctx, z, _time, isOverload, isInvert, showReadoutTag) {
      const p = this.toScreen(z);
      const dx = p.x - this.cx;
      const dy = p.y - this.cy;
      const len = Math.hypot(dx, dy);
      ctx.save();
      if (len > 4) {
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "rgba(182, 109, 255, 0.55)";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, this.cy);
        ctx.stroke();
        ctx.strokeStyle = "rgba(245, 197, 66, 0.55)";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(this.cx, p.y);
        ctx.stroke();
        ctx.setLineDash([]);
        const angle = arg(z);
        const arcR = Math.min(34, len * 0.45);
        if (arcR > 10) {
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, arcR, 0, -angle, angle > 0);
          ctx.strokeStyle = "rgba(56, 232, 255, 0.5)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      const mainColor = isOverload ? "#ff4d5a" : isInvert ? "#ff9f2e" : "#38e8ff";
      const grad = ctx.createLinearGradient(this.cx, this.cy, p.x, p.y);
      grad.addColorStop(0, isOverload ? "#ff9f2e" : "#f5c542");
      grad.addColorStop(0.55, mainColor);
      grad.addColorStop(1, "#ffffff");
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      if (len > 8) {
        const ang = Math.atan2(dy, dx);
        const headLen = 13;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - headLen * Math.cos(ang - 0.36), p.y - headLen * Math.sin(ang - 0.36));
        ctx.lineTo(p.x - headLen * Math.cos(ang + 0.36), p.y - headLen * Math.sin(ang + 0.36));
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = mainColor;
      ctx.fill();
      if (showReadoutTag) {
        ctx.shadowBlur = 0;
        const label = formatComplex(z);
        ctx.font = "700 12px SpaceMono, monospace";
        const tw = ctx.measureText(label).width + 12;
        const offsetX = dx >= 0 ? 16 : -16 - tw;
        const offsetY = dy <= 0 ? -18 : 10;
        ctx.fillStyle = "rgba(7, 15, 28, 0.9)";
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, p.x + offsetX, p.y + offsetY - 9, tw, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e8f7ff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, p.x + offsetX + tw / 2, p.y + offsetY);
      }
      ctx.restore();
    }
    drawMiniSineScope(ctx, x, y, w, h, current, target, time) {
      ctx.save();
      ctx.fillStyle = "rgba(7, 14, 26, 0.84)";
      ctx.strokeStyle = "rgba(56, 232, 255, 0.3)";
      ctx.lineWidth = 1;
      this.roundRect(ctx, x, y, w, h, 8);
      ctx.fill();
      ctx.stroke();
      const midY = y + h * 0.54;
      ctx.strokeStyle = "rgba(142, 164, 196, 0.2)";
      ctx.beginPath();
      ctx.moveTo(x + 8, midY);
      ctx.lineTo(x + w - 8, midY);
      ctx.stroke();
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.fillStyle = "#8ea4c4";
      ctx.textAlign = "left";
      ctx.fillText("AC PHASE WAVEFORM", x + 9, y + 13);
      const maxR = Math.max(abs(current), abs(target), 2);
      const ampScale = h * 0.32 / maxR;
      const tr = abs(target) * ampScale;
      const tPhi = arg(target);
      ctx.strokeStyle = "rgba(52, 245, 161, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let px = 0; px <= w - 16; px += 2) {
        const phase = px / (w - 16) * Math.PI * 2 * 1.5 - time * 3.5 + tPhi;
        const wy = midY - Math.cos(phase) * tr;
        if (px === 0) ctx.moveTo(x + 8 + px, wy);
        else ctx.lineTo(x + 8 + px, wy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const cr = abs(current) * ampScale;
      const cPhi = arg(current);
      ctx.strokeStyle = "#38e8ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let px = 0; px <= w - 16; px += 2) {
        const phase = px / (w - 16) * Math.PI * 2 * 1.5 - time * 3.5 + cPhi;
        const wy = midY - Math.cos(phase) * cr;
        if (px === 0) ctx.moveTo(x + 8 + px, wy);
        else ctx.lineTo(x + 8 + px, wy);
      }
      ctx.stroke();
      ctx.restore();
    }
    drawArcsAndSparks(ctx, arcs, sparks) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const arc of arcs) {
        const alpha = Math.max(0, arc.life / arc.maxLife);
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = alpha;
        ctx.shadowColor = arc.color;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        const segs = 9;
        ctx.moveTo(arc.x1, arc.y1);
        for (let i = 1; i < segs; i++) {
          const t = i / segs;
          const bx = arc.x1 + (arc.x2 - arc.x1) * t + (Math.random() - 0.5) * 16;
          const by = arc.y1 + (arc.y2 - arc.y1) * t + (Math.random() - 0.5) * 16;
          ctx.lineTo(bx, by);
        }
        ctx.lineTo(arc.x2, arc.y2);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      for (const s of sparks) {
        const alpha = Math.max(0, s.life / s.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawEdgeFlash(ctx, w, h, color) {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, color);
      ctx.fillStyle = g;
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

  // src/game.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    clearedLevels: [],
    bestScore: 0
  };
  var ComplexCompassGame = class {
    renderer;
    audio;
    screen = "title";
    paused = false;
    time = 0;
    levelIdx = 0;
    current = c(1, 1);
    displayVector = c(1, 1);
    denominator = null;
    passedGates = /* @__PURE__ */ new Set();
    history = [];
    steps = 0;
    score = 0;
    overloads = 0;
    levelCleared = false;
    anim = null;
    hoverPreview = null;
    sparks = [];
    arcs = [];
    shakeTimer = 0;
    overloadFlash = 0;
    invertFlash = 0;
    successFlash = 0;
    save = { ...DEFAULT_SAVE, clearedLevels: [] };
    unsubAutoSave = null;
    // Cached DOM references
    elHudTop = document.getElementById("hud-top");
    elHudBottom = document.getElementById("hud-bottom");
    elLevelPill = document.getElementById("hud-level-pill");
    elLevelTitle = document.getElementById("hud-level-title");
    elLevelGoal = document.getElementById("hud-level-goal");
    elCurrent = document.getElementById("hud-current");
    elTarget = document.getElementById("hud-target");
    elRatioWrap = document.getElementById("hud-ratio-wrap");
    elRatioDiv = document.getElementById("hud-ratio-divider");
    elRatio = document.getElementById("hud-ratio");
    elSteps = document.getElementById("hud-steps");
    elScore = document.getElementById("hud-score");
    elFeedback = document.getElementById("feedback-banner");
    elOpButtons = document.getElementById("op-buttons");
    elBtnMute = document.getElementById("btn-mute");
    elBtnUndo = document.getElementById("btn-undo");
    elModalTitle = document.getElementById("modal-title");
    elModalClear = document.getElementById("modal-clear");
    elModalVictory = document.getElementById("modal-victory");
    elModalLevels = document.getElementById("modal-levels");
    elLevelGrid = document.getElementById("level-grid");
    constructor(canvas) {
      this.renderer = new OscilloscopeRenderer(canvas);
      this.audio = new CompassAudio();
      this.bindUI();
      this.bindKeyboard();
      window.addEventListener("resize", () => this.renderer.resize(this.level.gridRange));
    }
    get level() {
      return LEVELS[this.levelIdx];
    }
    async init() {
      await this.audio.init();
      this.updateMuteLabel();
      const loaded = await loadState("cpc_save_v1", DEFAULT_SAVE);
      if (loaded && typeof loaded === "object") {
        this.save = {
          schemaVersion: 1,
          unlockedLevel: Number.isFinite(loaded.unlockedLevel) ? Math.max(1, Math.min(LEVELS.length, loaded.unlockedLevel)) : 1,
          clearedLevels: Array.isArray(loaded.clearedLevels) ? [...loaded.clearedLevels] : [],
          bestScore: Number.isFinite(loaded.bestScore) ? Math.max(0, loaded.bestScore) : 0
        };
      }
      this.unsubAutoSave = registerAutoSave(() => ({ cpc_save_v1: this.save }), {
        intervalMs: 12e3
      });
      this.loadLevel(0, false);
      this.renderer.resize(this.level.gridRange);
    }
    getHandle() {
      const self = this;
      return {
        get state() {
          return self.buildSnapshot();
        },
        sim: (seconds) => {
          const dt = 1 / 60;
          const count = Math.max(1, Math.round(seconds / dt));
          for (let i = 0; i < count; i++) {
            this.update(dt);
          }
          this.render();
        },
        start: () => this.startGame(),
        selectLevel: (index) => this.loadLevel(index, true),
        applyOp: (index) => this.triggerOperation(index),
        resetLevel: () => this.resetCurrentLevel(),
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        }
      };
    }
    buildSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, 3 - this.overloads),
        level: this.levelIdx + 1,
        totalLevels: LEVELS.length,
        current: { ...this.current },
        target: { ...this.level.target },
        steps: this.steps,
        par: this.level.par,
        overloads: this.overloads,
        player: { x: this.current.re, y: this.current.im }
      };
    }
    bindUI() {
      document.getElementById("btn-start").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startGame();
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.resetCurrentLevel();
      });
      this.elBtnUndo.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.undoStep();
      });
      document.getElementById("btn-hint").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.setFeedback(this.level.hint, "hint");
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      document.getElementById("btn-levels").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openLevelSelect();
      });
      document.getElementById("btn-close-levels").addEventListener("click", () => {
        this.audio.playClick();
        this.elModalLevels.classList.add("hidden");
      });
      document.getElementById("btn-next-level").addEventListener("click", () => {
        this.audio.playClick();
        this.elModalClear.classList.add("hidden");
        if (this.levelIdx + 1 < LEVELS.length) {
          this.loadLevel(this.levelIdx + 1, true);
        } else {
          this.showVictory();
        }
      });
      document.getElementById("btn-replay-level").addEventListener("click", () => {
        this.audio.playClick();
        this.elModalClear.classList.add("hidden");
        this.resetCurrentLevel();
      });
      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.audio.playClick();
        this.elModalVictory.classList.add("hidden");
        this.score = 0;
        this.overloads = 0;
        this.screen = "playing";
        this.loadLevel(0, true);
      });
      document.getElementById("btn-victory-levels").addEventListener("click", () => {
        this.audio.playClick();
        this.elModalVictory.classList.add("hidden");
        this.openLevelSelect();
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        if (this.screen === "title") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.audio.unlockAndStartBgm();
            this.startGame();
          }
          return;
        }
        if (!this.elModalClear.classList.contains("hidden")) {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            document.getElementById("btn-next-level").click();
          }
          return;
        }
        if (!this.elModalLevels.classList.contains("hidden")) {
          if (key === "escape") {
            this.elModalLevels.classList.add("hidden");
          }
          return;
        }
        if (key >= "1" && key <= "9") {
          const idx = parseInt(key, 10) - 1;
          if (idx < this.level.operations.length) {
            this.audio.unlockAndStartBgm();
            this.triggerOperation(idx);
          }
        } else if (key === "r") {
          this.audio.playClick();
          this.resetCurrentLevel();
        } else if (key === "z") {
          this.audio.playClick();
          this.undoStep();
        } else if (key === "h") {
          this.audio.playClick();
          this.setFeedback(this.level.hint, "hint");
        } else if (key === "m") {
          this.audio.toggleMute();
          this.updateMuteLabel();
        }
      });
    }
    startGame() {
      this.screen = "playing";
      this.elModalTitle.classList.add("hidden");
      this.elModalVictory.classList.add("hidden");
      this.elHudTop.classList.remove("hidden");
      this.elHudBottom.classList.remove("hidden");
      this.loadLevel(this.levelIdx, true);
    }
    loadLevel(index, showPlayingUi = true) {
      this.levelIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lv = this.level;
      this.current = { ...lv.start };
      this.displayVector = { ...lv.start };
      this.denominator = lv.initialDenominator ? { ...lv.initialDenominator } : null;
      this.passedGates.clear();
      this.history = [];
      this.steps = 0;
      this.levelCleared = false;
      this.anim = null;
      this.hoverPreview = null;
      if (showPlayingUi) {
        this.screen = "playing";
        this.elModalTitle.classList.add("hidden");
        this.elModalClear.classList.add("hidden");
        this.elModalVictory.classList.add("hidden");
        this.elModalLevels.classList.add("hidden");
        this.elHudTop.classList.remove("hidden");
        this.elHudBottom.classList.remove("hidden");
      }
      this.renderer.resize(lv.gridRange);
      this.rebuildOperationButtons();
      this.syncHud();
      this.setFeedback(`Stage ${lv.id}: ${lv.topic} \u2014 Select an operation below.`, "info");
    }
    resetCurrentLevel() {
      this.loadLevel(this.levelIdx, true);
    }
    undoStep() {
      if (this.levelCleared || this.history.length === 0) return;
      const prev = this.history.pop();
      this.current = { ...prev.current };
      this.displayVector = { ...prev.current };
      this.denominator = prev.denominator ? { ...prev.denominator } : null;
      this.passedGates = new Set(prev.passedGates);
      this.steps = Math.max(0, this.steps - 1);
      this.anim = null;
      this.syncHud();
      this.setFeedback("Reverted last phase step.", "info");
    }
    rebuildOperationButtons() {
      this.elOpButtons.innerHTML = "";
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.level.operations.forEach((op, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `op-btn theme-${op.theme}`;
        btn.innerHTML = `
        <span class="op-key">${idx + 1}</span>
        <span class="op-main">${op.label}</span>
        <span class="op-sub">${op.sublabel}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.triggerOperation(idx);
        });
        if (!isCoarse) {
          btn.addEventListener("mouseenter", () => {
            this.hoverPreview = this.computePreview(op);
          });
          btn.addEventListener("mouseleave", () => {
            this.hoverPreview = null;
          });
        }
        this.elOpButtons.appendChild(btn);
      });
    }
    computePreview(op) {
      if (op.kind === "trap_i2_plus1" || op.kind === "rationalize") return null;
      if (op.kind === "add" && op.operand) return add(this.current, op.operand);
      if (op.kind === "sub" && op.operand) return sub(this.current, op.operand);
      if (op.kind === "mul" && op.operand) return mul(this.current, op.operand);
      if (op.kind === "conjugate") return conj(this.current);
      if (op.kind === "div_real" && op.realDivisor) return scale(this.current, 1 / op.realDivisor);
      return null;
    }
    triggerOperation(idx) {
      if (this.screen !== "playing" || this.levelCleared) return;
      const op = this.level.operations[idx];
      if (!op) return;
      if (this.anim) {
        this.displayVector = { ...this.current };
        this.anim = null;
      }
      const from = { ...this.current };
      if (op.kind === "trap_i2_plus1") {
        this.triggerOverload(
          op.overloadMessage || "CIRCUIT OVERLOAD! Remember: i\xB2 = -1 (180\xB0 phase flip), not +1!"
        );
        return;
      }
      if (op.kind === "rationalize" && op.operand) {
        if (!this.denominator || this.denominator.im === 0) {
          this.setFeedback("Denominator is already purely Real! Now divide by the Real denominator.", "hint");
          this.audio.playClick();
          return;
        }
        if (!op.isConjugateStep) {
          this.triggerOverload(
            op.overloadMessage || "REACTANCE FAULT! Multiply by the complex conjugate (a - bi) to eliminate i from the denominator!"
          );
          return;
        }
        this.pushHistory();
        const nextNum = mul(this.current, op.operand);
        const nextDen = mul(this.denominator, op.operand);
        this.current = nextNum;
        this.denominator = nextDen;
        this.steps++;
        this.anim = { kind: "rotate", from, to: { ...nextNum }, progress: 0, duration: 0.45 };
        this.audio.playGatePass();
        this.spawnSparks(this.renderer.toScreen(nextNum), "#f5c542", 16);
        this.setFeedback(
          `Rationalized! Numerator \u2192 ${formatComplex(nextNum)}, Denominator \u2192 ${formatComplex(nextDen)} (purely Real!). Now divide by ${formatComplex(nextDen)}.`,
          "success"
        );
        this.syncHud();
        return;
      }
      if (op.kind === "div_real" && op.realDivisor) {
        if (this.denominator && this.denominator.im !== 0) {
          this.triggerOverload(
            "Cannot divide directly by a complex denominator! First multiply by the conjugate (1 - i)/(1 - i)."
          );
          return;
        }
        this.pushHistory();
        const next2 = scale(this.current, 1 / op.realDivisor);
        if (this.denominator) {
          this.denominator = scale(this.denominator, 1 / op.realDivisor);
        }
        this.current = next2;
        this.steps++;
        this.anim = { kind: "translate", from, to: { ...next2 }, progress: 0, duration: 0.38 };
        this.audio.playShift(false);
        this.resolvePostMove(from, next2);
        return;
      }
      let next = from;
      let animKind = "translate";
      let isRotation = false;
      if (op.kind === "add" && op.operand) {
        next = add(from, op.operand);
        animKind = "translate";
      } else if (op.kind === "sub" && op.operand) {
        next = sub(from, op.operand);
        animKind = "translate";
      } else if (op.kind === "mul" && op.operand) {
        next = mul(from, op.operand);
        animKind = "rotate";
        isRotation = true;
      } else if (op.kind === "conjugate") {
        next = conj(from);
        animKind = "conjugate";
      }
      const maxBound = this.level.gridRange + 1.5;
      if (Math.abs(next.re) > maxBound || Math.abs(next.im) > maxBound) {
        this.triggerOverload(
          `SIGNAL CLIPPED! ${formatComplex(next)} exceeds oscilloscope grid range (\xB1${this.level.gridRange}).`
        );
        return;
      }
      this.pushHistory();
      this.steps++;
      const hitHazard = this.level.gates.find((g) => g.kind === "hazard" && eq(next, g.pos, g.radius ?? 0.45));
      if (hitHazard) {
        const inverted = conj(next);
        this.current = inverted;
        this.anim = {
          kind: "bounce",
          from,
          hitPoint: { ...next },
          to: { ...inverted },
          progress: 0,
          duration: 0.55
        };
        this.invertFlash = 1;
        this.shakeTimer = 0.28;
        this.audio.playPhaseInvert();
        const hp = this.renderer.toScreen(next);
        const ip = this.renderer.toScreen(inverted);
        this.spawnSparks(hp, "#ff9f2e", 22);
        this.arcs.push({ x1: hp.x, y1: hp.y, x2: ip.x, y2: ip.y, color: "#ff9f2e", life: 0.35, maxLife: 0.35 });
        this.setFeedback(
          `PHASE INVERSION! Hit wrong filter gate at ${formatComplex(next)} \u2014 bounced with flipped imaginary sign to ${formatComplex(inverted)}!`,
          "invert"
        );
        this.syncHud();
        return;
      }
      this.current = next;
      this.anim = { kind: animKind, from, to: { ...next }, progress: 0, duration: isRotation ? 0.44 : 0.36 };
      this.audio.playShift(isRotation);
      this.resolvePostMove(from, next);
    }
    resolvePostMove(_from, next) {
      for (const gate of this.level.gates) {
        if (gate.kind === "pass" && eq(next, gate.pos, gate.radius ?? 0.45)) {
          if (!this.passedGates.has(gate.id)) {
            this.passedGates.add(gate.id);
            this.audio.playGatePass();
            this.spawnSparks(this.renderer.toScreen(gate.pos), "#34f5a1", 20);
            this.setFeedback(
              `PASS GATE OPENED at ${formatComplex(gate.pos)}! Now align with target ${formatComplex(this.level.target)}.`,
              "success"
            );
          }
        }
      }
      const allPassGatesOpen = this.level.gates.filter((g) => g.kind === "pass").every((g) => this.passedGates.has(g.id));
      const denomCleared = !this.denominator || eq(this.denominator, c(1, 0)) && this.denominator.im === 0;
      if (eq(next, this.level.target) && allPassGatesOpen && denomCleared) {
        this.onLevelClear();
      } else if (eq(next, this.level.target) && !allPassGatesOpen) {
        this.setFeedback(
          "Reached target coordinates, but the PASS GATE is still closed! Route through the Pass Gate first.",
          "hint"
        );
      } else if (!this.elFeedback.classList.contains("success")) {
        this.setFeedback(`Phasor tuned to ${formatComplex(next)}. Target: ${formatComplex(this.level.target)}.`, "info");
      }
      this.syncHud();
    }
    triggerOverload(message) {
      this.overloads++;
      this.overloadFlash = 1;
      this.shakeTimer = 0.38;
      this.audio.playOverload();
      const p = this.renderer.toScreen(this.current);
      this.spawnSparks(p, "#ff4d5a", 28);
      this.arcs.push({
        x1: this.renderer.cx,
        y1: this.renderer.cy,
        x2: p.x,
        y2: p.y,
        color: "#ff4d5a",
        life: 0.4,
        maxLife: 0.4
      });
      this.setFeedback(message, "overload");
      this.syncHud();
    }
    onLevelClear() {
      this.levelCleared = true;
      this.successFlash = 1;
      this.shakeTimer = 0.16;
      this.audio.playSnapLock();
      const tp = this.renderer.toScreen(this.level.target);
      this.spawnSparks(tp, "#34f5a1", 36);
      this.spawnSparks(tp, "#f5c542", 18);
      this.arcs.push({
        x1: this.renderer.cx,
        y1: this.renderer.cy,
        x2: tp.x,
        y2: tp.y,
        color: "#34f5a1",
        life: 0.55,
        maxLife: 0.55
      });
      const parBonus = this.steps <= this.level.par ? 250 : Math.max(100, 250 - (this.steps - this.level.par) * 40);
      this.score += parBonus;
      if (!this.save.clearedLevels.includes(this.level.id)) {
        this.save.clearedLevels.push(this.level.id);
      }
      this.save.unlockedLevel = Math.max(this.save.unlockedLevel, Math.min(LEVELS.length, this.levelIdx + 2));
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      saveState("cpc_save_v1", this.save).catch(() => {
      });
      this.setFeedback(
        `ELECTRICAL SNAP LOCK! Aligned with ${formatComplex(this.level.target)} in ${this.steps} step${this.steps === 1 ? "" : "s"}!`,
        "success"
      );
      this.syncHud();
      document.getElementById("clear-title").textContent = `STAGE ${this.level.id} ALIGNED`;
      document.getElementById("clear-summary").textContent = `${this.level.topic} mastered \u2014 signal locked at ${formatComplex(this.level.target)}.`;
      document.getElementById("clear-steps").textContent = String(this.steps);
      document.getElementById("clear-par").textContent = String(this.level.par);
      document.getElementById("clear-bonus").textContent = `+${parBonus}`;
      const nextBtn = document.getElementById("btn-next-level");
      nextBtn.textContent = this.levelIdx + 1 < LEVELS.length ? "NEXT CIRCUIT" : "FINISH GRID";
      window.setTimeout(() => {
        if (this.levelCleared && this.screen === "playing") {
          this.elModalClear.classList.remove("hidden");
        }
      }, 680);
    }
    showVictory() {
      this.screen = "gameover";
      document.getElementById("victory-score").textContent = String(this.score);
      document.getElementById("victory-best").textContent = String(this.save.bestScore);
      document.getElementById("victory-overloads").textContent = String(this.overloads);
      this.elModalVictory.classList.remove("hidden");
    }
    openLevelSelect() {
      this.elLevelGrid.innerHTML = "";
      LEVELS.forEach((lv, idx) => {
        const unlocked = idx + 1 <= this.save.unlockedLevel || this.save.clearedLevels.includes(lv.id);
        const cleared = this.save.clearedLevels.includes(lv.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `level-card-btn${cleared ? " cleared" : ""}${idx === this.levelIdx ? " current" : ""}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
        <span class="level-card-num">STAGE ${lv.id}${cleared ? " \u2713" : ""}</span>
        <span class="level-card-name">${lv.title}</span>
        <span class="level-card-topic">${lv.topic}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.playClick();
          this.loadLevel(idx, true);
        });
        this.elLevelGrid.appendChild(btn);
      });
      this.elModalLevels.classList.remove("hidden");
    }
    pushHistory() {
      this.history.push({
        current: { ...this.current },
        denominator: this.denominator ? { ...this.denominator } : null,
        passedGates: Array.from(this.passedGates)
      });
    }
    spawnSparks(origin, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 210;
        const life = 0.28 + Math.random() * 0.34;
        this.sparks.push({
          x: origin.x,
          y: origin.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life,
          maxLife: life,
          color,
          size: 1.6 + Math.random() * 2.2
        });
      }
    }
    setFeedback(text, tone) {
      this.elFeedback.textContent = text;
      this.elFeedback.className = tone;
    }
    updateMuteLabel() {
      const muted = this.audio.isMuted();
      this.elBtnMute.textContent = muted ? "MUTED" : "SFX ON";
      this.elBtnMute.classList.toggle("active", muted);
    }
    syncHud() {
      const lv = this.level;
      this.elLevelPill.textContent = `LVL ${lv.id} / ${LEVELS.length}`;
      this.elLevelTitle.textContent = lv.title;
      this.elLevelGoal.textContent = lv.goalText;
      this.elCurrent.textContent = formatComplex(this.current);
      this.elTarget.textContent = formatComplex(lv.target);
      this.elSteps.textContent = `${this.steps}/${lv.par}`;
      this.elScore.textContent = String(this.score);
      this.elBtnUndo.disabled = this.history.length === 0 || this.levelCleared;
      if (this.denominator && !eq(this.denominator, c(1, 0))) {
        this.elRatioWrap.classList.remove("hidden");
        this.elRatioDiv.classList.remove("hidden");
        this.elRatio.textContent = `(${formatComplex(this.current)}) / (${formatComplex(this.denominator)})`;
      } else {
        this.elRatioWrap.classList.add("hidden");
        this.elRatioDiv.classList.add("hidden");
      }
    }
    update(dt) {
      if (this.paused) return;
      const clamped = Math.min(dt, 0.05);
      this.time += clamped;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - clamped);
      if (this.overloadFlash > 0) this.overloadFlash = Math.max(0, this.overloadFlash - clamped * 2.1);
      if (this.invertFlash > 0) this.invertFlash = Math.max(0, this.invertFlash - clamped * 2);
      if (this.successFlash > 0) this.successFlash = Math.max(0, this.successFlash - clamped * 1.4);
      if (this.anim) {
        this.anim.progress = Math.min(1, this.anim.progress + clamped / this.anim.duration);
        const t = this.easeOutCubic(this.anim.progress);
        if (this.anim.kind === "rotate") {
          const r0 = abs(this.anim.from);
          const r1 = abs(this.anim.to);
          const a0 = arg(this.anim.from);
          const a1 = arg(this.anim.to);
          let da = a1 - a0;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          const r = r0 + (r1 - r0) * t;
          const a = a0 + da * t;
          this.displayVector = { re: Math.cos(a) * r, im: Math.sin(a) * r };
        } else if (this.anim.kind === "bounce" && this.anim.hitPoint) {
          if (this.anim.progress < 0.45) {
            const u = this.easeOutCubic(this.anim.progress / 0.45);
            this.displayVector = {
              re: this.anim.from.re + (this.anim.hitPoint.re - this.anim.from.re) * u,
              im: this.anim.from.im + (this.anim.hitPoint.im - this.anim.from.im) * u
            };
          } else {
            const u = this.easeOutCubic((this.anim.progress - 0.45) / 0.55);
            this.displayVector = {
              re: this.anim.hitPoint.re + (this.anim.to.re - this.anim.hitPoint.re) * u,
              im: this.anim.hitPoint.im + (this.anim.to.im - this.anim.hitPoint.im) * u
            };
          }
        } else {
          this.displayVector = {
            re: this.anim.from.re + (this.anim.to.re - this.anim.from.re) * t,
            im: this.anim.from.im + (this.anim.to.im - this.anim.from.im) * t
          };
        }
        if (this.anim.progress >= 1) {
          this.displayVector = { ...this.current };
          this.anim = null;
        }
      } else {
        this.displayVector = { ...this.current };
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * clamped;
        s.y += s.vy * clamped;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= clamped;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        this.arcs[i].life -= clamped;
        if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
      }
    }
    render() {
      this.renderer.render({
        time: this.time,
        level: this.level,
        displayVector: this.displayVector,
        target: this.level.target,
        anim: this.anim,
        hoverPreview: this.hoverPreview,
        passedGates: this.passedGates,
        sparks: this.sparks,
        arcs: this.arcs,
        shakeTimer: this.shakeTimer,
        overloadFlash: this.overloadFlash,
        invertFlash: this.invertFlash,
        successFlash: this.successFlash,
        isTitle: this.screen === "title"
      });
    }
    easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }
    dispose() {
      this.unsubAutoSave?.();
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvas = document.getElementById("game-canvas");
    if (!canvas) throw new Error("Missing #game-canvas");
    const game = new ComplexCompassGame(canvas);
    await game.init();
    window.game = game.getHandle();
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = (now - lastTime) / 1e3;
      lastTime = now;
      game.update(dt);
      game.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  bootstrap().catch((err) => {
    console.error("Failed to bootstrap Complex Plane Compass:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29tcGxleC50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvZ2FtZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQ29tcGFzc0F1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NwY19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX29zY2lsbG9zY29wZS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgdGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdHgoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBjdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWEpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBhLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDM0MCwgbm93ICsgMC4wNDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNoaWZ0KGlzUm90YXRpb246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWEpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBhLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IGlzUm90YXRpb24gPyAnc2luZScgOiAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGYwID0gaXNSb3RhdGlvbiA/IDMyMCA6IDI0MDtcbiAgICBjb25zdCBmMSA9IGlzUm90YXRpb24gPyA2NDAgOiA0MjA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZjEsIG5vdyArIDAuMjIpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgMC4wMyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjYpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlHYXRlUGFzcygpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWEpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBhLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGEuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA2O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yLCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGhhc2VJbnZlcnQoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQwLCBub3cgKyAwLjI4KTtcblxuICAgIG9zYzIudHlwZSA9ICdzcXVhcmUnO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI2MCwgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE5NSwgbm93ICsgMC4yOCk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBhLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MDAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDMyMCwgbm93ICsgMC4yOCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zMik7XG5cbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgIG9zYzIuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuXG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjMi5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzQpO1xuICAgIG9zYzIuc3RvcChub3cgKyAwLjM0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5T3ZlcmxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyA2MEh6IGhhcnNoIGVsZWN0cmljYWwgb3ZlcmxvYWQgYnV6elxuICAgIGNvbnN0IGJ1enogPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgYnV6ejIgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgYnV6ekdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgYnV6ei50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBidXp6LmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MCwgbm93KTtcbiAgICBidXp6Mi50eXBlID0gJ3NxdWFyZSc7XG4gICAgYnV6ejIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEyMywgbm93KTtcblxuICAgIGNvbnN0IGZpbHRlciA9IGEuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICBmaWx0ZXIuUS5zZXRWYWx1ZUF0VGltZSgyLjUsIG5vdyk7XG5cbiAgICBidXp6R2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgYnV6ekdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQ4KTtcblxuICAgIGJ1enouY29ubmVjdChmaWx0ZXIpO1xuICAgIGJ1enoyLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChidXp6R2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgYnV6ei5zdGFydChub3cpO1xuICAgIGJ1enoyLnN0YXJ0KG5vdyk7XG4gICAgYnV6ei5zdG9wKG5vdyArIDAuNSk7XG4gICAgYnV6ejIuc3RvcChub3cgKyAwLjUpO1xuXG4gICAgLy8gSGlnaC12b2x0YWdlIGNyYWNrbGUgYnVyc3RcbiAgICBjb25zdCBidWZMZW4gPSBNYXRoLmZsb29yKGEuY3R4LnNhbXBsZVJhdGUgKiAwLjE2KTtcbiAgICBjb25zdCBidWYgPSBhLmN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmTGVuLCBhLmN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmTGVuOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKC1pIC8gKGJ1ZkxlbiAqIDAuMzUpKTtcbiAgICB9XG4gICAgY29uc3Qgbm9pc2UgPSBhLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWY7XG4gICAgY29uc3QgaHAgPSBhLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBocC50eXBlID0gJ2hpZ2hwYXNzJztcbiAgICBocC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTgwMCwgbm93KTtcbiAgICBjb25zdCBuR2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBuR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjgsIG5vdyk7XG4gICAgbkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcbiAgICBub2lzZS5jb25uZWN0KGhwKS5jb25uZWN0KG5HYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbmFwTG9jaygpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWEpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBhLmN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIDEuIENyaXNwIGVsZWN0cmljYWwgc3Bhcmsgc25hcFxuICAgIGNvbnN0IGJ1ZkxlbiA9IE1hdGguZmxvb3IoYS5jdHguc2FtcGxlUmF0ZSAqIDAuMDgpO1xuICAgIGNvbnN0IGJ1ZiA9IGEuY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZMZW4sIGEuY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZMZW47IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmTGVuICogMC4xOCkpO1xuICAgIH1cbiAgICBjb25zdCBzbmFwID0gYS5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc25hcC5idWZmZXIgPSBidWY7XG4gICAgY29uc3Qgc25hcEZpbHRlciA9IGEuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIHNuYXBGaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgc25hcEZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzIwMCwgbm93KTtcbiAgICBjb25zdCBzbmFwR2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBzbmFwR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzUsIG5vdyk7XG4gICAgc25hcEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcbiAgICBzbmFwLmNvbm5lY3Qoc25hcEZpbHRlcikuY29ubmVjdChzbmFwR2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgc25hcC5zdGFydChub3cpO1xuXG4gICAgLy8gMi4gU2F0aXNmeWluZyByZXNvbmFudCAxMjBIeiB2b2x0YWdlIGh1bVxuICAgIGNvbnN0IGh1bSA9IGEuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBodW1HYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgIGh1bS50eXBlID0gJ3NpbmUnO1xuICAgIGh1bS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTIwLCBub3cpO1xuICAgIGh1bUdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBodW1HYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yNCwgbm93ICsgMC4wMyk7XG4gICAgaHVtR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNjUpO1xuICAgIGh1bS5jb25uZWN0KGh1bUdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIGh1bS5zdGFydChub3cpO1xuICAgIGh1bS5zdG9wKG5vdyArIDAuNjgpO1xuXG4gICAgLy8gMy4gTGV2ZWwgY2xlYXIgaGFybW9uaWMgY2hvcmQgY2hpbWVcbiAgICBjb25zdCBjaG9yZCA9IFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjA1ICsgaWR4ICogMC4wNTU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41OCk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb21wbGV4IH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IEVQUyA9IDFlLTQ7XG5cbmV4cG9ydCBmdW5jdGlvbiBjKHJlOiBudW1iZXIsIGltID0gMCk6IENvbXBsZXgge1xuICByZXR1cm4geyByZTogY2xlYW5OdW0ocmUpLCBpbTogY2xlYW5OdW0oaW0pIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGVhbk51bShuOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCByb3VuZGVkID0gTWF0aC5yb3VuZChuICogMTAwMCkgLyAxMDAwO1xuICByZXR1cm4gTWF0aC5hYnMocm91bmRlZCkgPCBFUFMgPyAwIDogcm91bmRlZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFkZChhOiBDb21wbGV4LCBiOiBDb21wbGV4KTogQ29tcGxleCB7XG4gIHJldHVybiBjKGEucmUgKyBiLnJlLCBhLmltICsgYi5pbSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdWIoYTogQ29tcGxleCwgYjogQ29tcGxleCk6IENvbXBsZXgge1xuICByZXR1cm4gYyhhLnJlIC0gYi5yZSwgYS5pbSAtIGIuaW0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbXVsKGE6IENvbXBsZXgsIGI6IENvbXBsZXgpOiBDb21wbGV4IHtcbiAgLy8gKGEgKyBiaSkoYyArIGRpKSA9IChhYyAtIGJkKSArIChhZCArIGJjKWlcbiAgcmV0dXJuIGMoYS5yZSAqIGIucmUgLSBhLmltICogYi5pbSwgYS5yZSAqIGIuaW0gKyBhLmltICogYi5yZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzY2FsZShhOiBDb21wbGV4LCBmYWN0b3I6IG51bWJlcik6IENvbXBsZXgge1xuICByZXR1cm4gYyhhLnJlICogZmFjdG9yLCBhLmltICogZmFjdG9yKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbmooYTogQ29tcGxleCk6IENvbXBsZXgge1xuICByZXR1cm4gYyhhLnJlLCAtYS5pbSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhYnMoYTogQ29tcGxleCk6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLmh5cG90KGEucmUsIGEuaW0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXJnKGE6IENvbXBsZXgpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5hdGFuMihhLmltLCBhLnJlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRpc3QoYTogQ29tcGxleCwgYjogQ29tcGxleCk6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLmh5cG90KGEucmUgLSBiLnJlLCBhLmltIC0gYi5pbSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlcShhOiBDb21wbGV4LCBiOiBDb21wbGV4LCB0b2wgPSAwLjA1KTogYm9vbGVhbiB7XG4gIHJldHVybiBkaXN0KGEsIGIpIDw9IHRvbDtcbn1cblxuZnVuY3Rpb24gZm10U2NhbGFyKHY6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IG4gPSBjbGVhbk51bSh2KTtcbiAgaWYgKE51bWJlci5pc0ludGVnZXIobikpIHJldHVybiBTdHJpbmcobik7XG4gIHJldHVybiBTdHJpbmcoTnVtYmVyKG4udG9GaXhlZCgyKSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0Q29tcGxleCh6OiBDb21wbGV4KTogc3RyaW5nIHtcbiAgY29uc3QgcmUgPSBjbGVhbk51bSh6LnJlKTtcbiAgY29uc3QgaW0gPSBjbGVhbk51bSh6LmltKTtcblxuICBpZiAocmUgPT09IDAgJiYgaW0gPT09IDApIHJldHVybiAnMCc7XG4gIGlmIChpbSA9PT0gMCkgcmV0dXJuIGZtdFNjYWxhcihyZSk7XG5cbiAgY29uc3QgYWJzSW0gPSBNYXRoLmFicyhpbSk7XG4gIGNvbnN0IGltU3RyID0gYWJzSW0gPT09IDEgPyAnaScgOiBgJHtmbXRTY2FsYXIoYWJzSW0pfWlgO1xuXG4gIGlmIChyZSA9PT0gMCkge1xuICAgIHJldHVybiBpbSA8IDAgPyBgLSR7aW1TdHJ9YCA6IGltU3RyO1xuICB9XG5cbiAgY29uc3Qgc2lnbiA9IGltIDwgMCA/ICcgLSAnIDogJyArICc7XG4gIHJldHVybiBgJHtmbXRTY2FsYXIocmUpfSR7c2lnbn0ke2ltU3RyfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRQb2xhcih6OiBDb21wbGV4KTogc3RyaW5nIHtcbiAgY29uc3QgciA9IGFicyh6KTtcbiAgbGV0IGRlZyA9IE1hdGgucm91bmQoKGFyZyh6KSAqIDE4MCkgLyBNYXRoLlBJKTtcbiAgaWYgKGRlZyA8IDApIGRlZyArPSAzNjA7XG4gIHJldHVybiBgfHp8PSR7ci50b0ZpeGVkKDIpfSAgXHUyMjIwJHtkZWd9XHUwMEIwYDtcbn1cbiIsICJpbXBvcnQgeyBjIH0gZnJvbSAnLi9jb21wbGV4JztcbmltcG9ydCB7IExldmVsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0dyaWQgQ2FsaWJyYXRpb24nLFxuICAgIHRvcGljOiAnQ29tcGxleCBBZGRpdGlvbiAoYSArIGJpKScsXG4gICAgZ29hbFRleHQ6ICdUcmFuc2xhdGUgdGhlIHBoYXNvciBhbG9uZyB0aGUgR29sZCBSZWFsIGFuZCBWaW9sZXQgSW1hZ2luYXJ5IGF4ZXMgdG8gaGl0IDQgKyAzaS4nLFxuICAgIGhpbnQ6ICdTdGFydCBhdCAxICsgaS4gQWRkaW5nICszIHNoaWZ0cyByaWdodCBhbG9uZyBSZWFsIChSZSksIGFuZCArMmkgc2hpZnRzIHVwIGFsb25nIEltYWdpbmFyeSAoSW0pOiAoMSszKSArICgxKzIpaSA9IDQgKyAzaS4nLFxuICAgIGdyaWRSYW5nZTogNSxcbiAgICBzdGFydDogYygxLCAxKSxcbiAgICB0YXJnZXQ6IGMoNCwgMyksXG4gICAgcGFyOiAyLFxuICAgIGdhdGVzOiBbXSxcbiAgICBvcGVyYXRpb25zOiBbXG4gICAgICB7IGlkOiAnYWRkXzMnLCBsYWJlbDogJysgMycsIHN1YmxhYmVsOiAnUmVhbCBTaGlmdCcsIGtpbmQ6ICdhZGQnLCBvcGVyYW5kOiBjKDMsIDApLCB0aGVtZTogJ2dvbGQnIH0sXG4gICAgICB7IGlkOiAnYWRkXzJpJywgbGFiZWw6ICcrIDJpJywgc3VibGFiZWw6ICdJbWFnIFNoaWZ0Jywga2luZDogJ2FkZCcsIG9wZXJhbmQ6IGMoMCwgMiksIHRoZW1lOiAndmlvbGV0JyB9LFxuICAgICAgeyBpZDogJ2FkZF8xX2knLCBsYWJlbDogJysgKDEgKyBpKScsIHN1YmxhYmVsOiAnRGlhZ29uYWwnLCBraW5kOiAnYWRkJywgb3BlcmFuZDogYygxLCAxKSwgdGhlbWU6ICdjeWFuJyB9LFxuICAgICAgeyBpZDogJ3N1Yl8xJywgbGFiZWw6ICctIDEnLCBzdWJsYWJlbDogJ1JlYWwgQmFjaycsIGtpbmQ6ICdzdWInLCBvcGVyYW5kOiBjKDEsIDApLCB0aGVtZTogJ2dvbGQnIH0sXG4gICAgICB7IGlkOiAnc3ViX2knLCBsYWJlbDogJy0gaScsIHN1YmxhYmVsOiAnSW1hZyBEb3duJywga2luZDogJ3N1YicsIG9wZXJhbmQ6IGMoMCwgMSksIHRoZW1lOiAndmlvbGV0JyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0ltcGVkYW5jZSBPZmZzZXQnLFxuICAgIHRvcGljOiAnQ29tcGxleCBTdWJ0cmFjdGlvbicsXG4gICAgZ29hbFRleHQ6ICdTdWJ0cmFjdCBjb21wbGV4IG9mZnNldHMgZnJvbSAzICsgMmkgdG8gYWxpZ24gd2l0aCB0aGUgbmVnYXRpdmUtcXVhZHJhbnQgdGFyZ2V0IC0xIC0gMmkuJyxcbiAgICBoaW50OiAnVG8gZ28gZnJvbSAzICsgMmkgdG8gLTEgLSAyaSwgeW91IG5lZWQgYSB0b3RhbCBjaGFuZ2Ugb2YgLTQgLSA0aS4gVHJ5IC0oMiArIDNpKSBmb2xsb3dlZCBieSAtKDIgKyBpKSEnLFxuICAgIGdyaWRSYW5nZTogNSxcbiAgICBzdGFydDogYygzLCAyKSxcbiAgICB0YXJnZXQ6IGMoLTEsIC0yKSxcbiAgICBwYXI6IDIsXG4gICAgZ2F0ZXM6IFtdLFxuICAgIG9wZXJhdGlvbnM6IFtcbiAgICAgIHsgaWQ6ICdzdWJfMl8zaScsIGxhYmVsOiAnLSAoMiArIDNpKScsIHN1YmxhYmVsOiAnU3VidHJhY3QnLCBraW5kOiAnc3ViJywgb3BlcmFuZDogYygyLCAzKSwgdGhlbWU6ICdjeWFuJyB9LFxuICAgICAgeyBpZDogJ3N1Yl8yX2knLCBsYWJlbDogJy0gKDIgKyBpKScsIHN1YmxhYmVsOiAnU3VidHJhY3QnLCBraW5kOiAnc3ViJywgb3BlcmFuZDogYygyLCAxKSwgdGhlbWU6ICdjeWFuJyB9LFxuICAgICAgeyBpZDogJ2FkZF8xX21pJywgbGFiZWw6ICcrICgxIC0gaSknLCBzdWJsYWJlbDogJ0FkZCBPZmZzZXQnLCBraW5kOiAnYWRkJywgb3BlcmFuZDogYygxLCAtMSksIHRoZW1lOiAnZ29sZCcgfSxcbiAgICAgIHsgaWQ6ICdzdWJfMV9tMmknLCBsYWJlbDogJy0gKDEgLSAyaSknLCBzdWJsYWJlbDogJ1N1YnRyYWN0Jywga2luZDogJ3N1YicsIG9wZXJhbmQ6IGMoMSwgLTIpLCB0aGVtZTogJ3Zpb2xldCcgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdRdWFydGVyLVdhdmUgUm90b3InLFxuICAgIHRvcGljOiAnUG93ZXJzIG9mIGkgKDQtQ3ljbGUpJyxcbiAgICBnb2FsVGV4dDogJ1JvdGF0ZSAyIGFyb3VuZCB0aGUgNC1jeWNsZSAoaSwgLTEsIC1pLCAxKSB0byBsb2NrIG9udG8gLTJpLiBCZXdhcmUgdGhlIGlcdTAwQjIgc2lnbiB0cmFwIScsXG4gICAgaGludDogJ0VhY2ggZmFjdG9yIG9mIGkgcm90YXRlcyA5MFx1MDBCMCBjb3VudGVyY2xvY2t3aXNlOiAyIFx1MjE5MiAyaSBcdTIxOTIgLTIgXHUyMTkyIC0yaS4gVXNlIFx1MDBENyBpXHUwMEIyICg9IC0xKSB0aGVuIFx1MDBENyBpLCBvciBcdTAwRDcgaSB0aHJlZSB0aW1lcyEnLFxuICAgIGdyaWRSYW5nZTogNCxcbiAgICBzdGFydDogYygyLCAwKSxcbiAgICB0YXJnZXQ6IGMoMCwgLTIpLFxuICAgIHBhcjogMixcbiAgICBzaG93SUN5Y2xlOiB0cnVlLFxuICAgIGdhdGVzOiBbXSxcbiAgICBvcGVyYXRpb25zOiBbXG4gICAgICB7IGlkOiAnbXVsX2knLCBsYWJlbDogJ1x1MDBENyBpJywgc3VibGFiZWw6ICcrOTBcdTAwQjAgQ0NXJywga2luZDogJ211bCcsIG9wZXJhbmQ6IGMoMCwgMSksIHRoZW1lOiAndmlvbGV0JyB9LFxuICAgICAgeyBpZDogJ211bF9pMicsIGxhYmVsOiAnXHUwMEQ3IGlcdTAwQjIgICg9IC0xKScsIHN1YmxhYmVsOiAnKzE4MFx1MDBCMCBGbGlwJywga2luZDogJ211bCcsIG9wZXJhbmQ6IGMoLTEsIDApLCB0aGVtZTogJ2N5YW4nIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHJhcF9pMl9wb3MnLFxuICAgICAgICBsYWJlbDogJ1x1MDBENyBpXHUwMEIyICAoPSArMT8pJyxcbiAgICAgICAgc3VibGFiZWw6ICdJZ25vcmUgU2lnbicsXG4gICAgICAgIGtpbmQ6ICd0cmFwX2kyX3BsdXMxJyxcbiAgICAgICAgdGhlbWU6ICdhbWJlcicsXG4gICAgICAgIG92ZXJsb2FkTWVzc2FnZTogJ0NJUkNVSVQgT1ZFUkxPQUQhIGlcdTAwQjIgPSAtMSwgbmV2ZXIgKzEhIFR3byA5MFx1MDBCMCB0dXJucyBmbGlwIHRoZSBwaGFzZSAxODBcdTAwQjAuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnSGFybW9uaWMgUG93ZXJzIG9mIGknLFxuICAgIHRvcGljOiAnSGlnaGVyIFBvd2VycyAoaVx1MjA3NSwgaVx1MjA3NiwgaVx1MjA3NywgaVx1MjA3OCknLFxuICAgIGdvYWxUZXh0OiAnUmVkdWNlIGhpZ2ggcG93ZXJzIG9mIGkgbW9kdWxvIDQgdG8gcm90YXRlIDEgKyAyaSB0byAtMSAtIDJpIHdpdGhvdXQgaGl0dGluZyB0aGUgaGF6YXJkIGdhdGUuJyxcbiAgICBoaW50OiAnRGl2aWRlIHRoZSBleHBvbmVudCBieSA0IGFuZCBjaGVjayB0aGUgcmVtYWluZGVyOiBpXHUyMDc2ID0gaVx1MjA3NCBcdTAwQjcgaVx1MDBCMiA9IDEgXHUwMEI3ICgtMSkgPSAtMSwgd2hpY2ggcm90YXRlcyAxODBcdTAwQjAgZGlyZWN0bHkgdG8gLTEgLSAyaSEnLFxuICAgIGdyaWRSYW5nZTogNCxcbiAgICBzdGFydDogYygxLCAyKSxcbiAgICB0YXJnZXQ6IGMoLTEsIC0yKSxcbiAgICBwYXI6IDEsXG4gICAgc2hvd0lDeWNsZTogdHJ1ZSxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogJ2dfaGF6XzQnLCBwb3M6IGMoMiwgLTEpLCBraW5kOiAnaGF6YXJkJywgbGFiZWw6ICdERVRVTkVEJywgcmFkaXVzOiAwLjQ1IH0sXG4gICAgXSxcbiAgICBvcGVyYXRpb25zOiBbXG4gICAgICB7IGlkOiAnbXVsX2k1JywgbGFiZWw6ICdcdTAwRDcgaVx1MjA3NScsIHN1YmxhYmVsOiAnbW9kIDQgPSAxJywga2luZDogJ211bCcsIG9wZXJhbmQ6IGMoMCwgMSksIHRoZW1lOiAndmlvbGV0JyB9LFxuICAgICAgeyBpZDogJ211bF9pNicsIGxhYmVsOiAnXHUwMEQ3IGlcdTIwNzYnLCBzdWJsYWJlbDogJ21vZCA0ID0gMicsIGtpbmQ6ICdtdWwnLCBvcGVyYW5kOiBjKC0xLCAwKSwgdGhlbWU6ICdjeWFuJyB9LFxuICAgICAgeyBpZDogJ211bF9pNycsIGxhYmVsOiAnXHUwMEQ3IGlcdTIwNzcnLCBzdWJsYWJlbDogJ21vZCA0ID0gMycsIGtpbmQ6ICdtdWwnLCBvcGVyYW5kOiBjKDAsIC0xKSwgdGhlbWU6ICd2aW9sZXQnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHJhcF9pNl9wb3MnLFxuICAgICAgICBsYWJlbDogJ1x1MDBENyBpXHUyMDc2IChhcyArMSknLFxuICAgICAgICBzdWJsYWJlbDogJ0ZvcmdldCBpXHUwMEIyPS0xJyxcbiAgICAgICAga2luZDogJ3RyYXBfaTJfcGx1czEnLFxuICAgICAgICB0aGVtZTogJ2FtYmVyJyxcbiAgICAgICAgb3ZlcmxvYWRNZXNzYWdlOiAnUEhBU0UgT1ZFUkxPQUQhIGlcdTIwNzYgPSAoaVx1MDBCMilcdTAwQjMgPSAoLTEpXHUwMEIzID0gLTEuIEZvcmdldHRpbmcgaVx1MDBCMiA9IC0xIGJyZWFrcyBwaGFzZSBzeW1tZXRyeSEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdCYW5kcGFzcyBGaWx0ZXIgR2F0ZScsXG4gICAgdG9waWM6ICdDb21wbGV4IE11bHRpcGxpY2F0aW9uJyxcbiAgICBnb2FsVGV4dDogJ011bHRpcGx5IDEgKyBpIGJ5IHRoZSByaWdodCBjb21wbGV4IGZhY3RvciB0byByZWFjaCAtMSArIDNpIHdoaWxlIGF2b2lkaW5nIHRoZSBkZXR1bmVkIGZpbHRlciBnYXRlLicsXG4gICAgaGludDogJ0V4cGFuZCAoMSArIGkpKDEgKyAyaSkgPSAxICsgMmkgKyBpICsgMmlcdTAwQjIuIFNpbmNlIGlcdTAwQjIgPSAtMSwgdGhpcyBlcXVhbHMgKDEgLSAyKSArIDNpID0gLTEgKyAzaSEnLFxuICAgIGdyaWRSYW5nZTogNSxcbiAgICBzdGFydDogYygxLCAxKSxcbiAgICB0YXJnZXQ6IGMoLTEsIDMpLFxuICAgIHBhcjogMSxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogJ2dfaGF6XzUnLCBwb3M6IGMoMywgMSksIGtpbmQ6ICdoYXphcmQnLCBsYWJlbDogJ1dST05HIEdBVEUnLCByYWRpdXM6IDAuNDUgfSxcbiAgICBdLFxuICAgIG9wZXJhdGlvbnM6IFtcbiAgICAgIHsgaWQ6ICdtdWxfMV8yaScsIGxhYmVsOiAnXHUwMEQ3ICgxICsgMmkpJywgc3VibGFiZWw6ICdTY2FsZSAmIFJvdGF0ZScsIGtpbmQ6ICdtdWwnLCBvcGVyYW5kOiBjKDEsIDIpLCB0aGVtZTogJ2N5YW4nIH0sXG4gICAgICB7IGlkOiAnbXVsXzJfbWknLCBsYWJlbDogJ1x1MDBENyAoMiAtIGkpJywgc3VibGFiZWw6ICdTY2FsZSAmIFJvdGF0ZScsIGtpbmQ6ICdtdWwnLCBvcGVyYW5kOiBjKDIsIC0xKSwgdGhlbWU6ICdnb2xkJyB9LFxuICAgICAgeyBpZDogJ211bF8xX21pJywgbGFiZWw6ICdcdTAwRDcgKDEgLSBpKScsIHN1YmxhYmVsOiAnU2NhbGUgJiBSb3RhdGUnLCBraW5kOiAnbXVsJywgb3BlcmFuZDogYygxLCAtMSksIHRoZW1lOiAndmlvbGV0JyB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RyYXBfZm9pbCcsXG4gICAgICAgIGxhYmVsOiAnXHUwMEQ3ICgxICsgMmkpIFtpXHUwMEIyPSsxXScsXG4gICAgICAgIHN1YmxhYmVsOiAnU2lnbiBFcnJvcicsXG4gICAgICAgIGtpbmQ6ICd0cmFwX2kyX3BsdXMxJyxcbiAgICAgICAgdGhlbWU6ICdhbWJlcicsXG4gICAgICAgIG92ZXJsb2FkTWVzc2FnZTogJ09WRVJMT0FEIGF0IDMgKyAzaSEgSW4gKDEraSkoMSsyaSksIHRoZSBsYXN0IHRlcm0gMmlcdTAwQjIgZXF1YWxzIC0yLCBub3QgKzIhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHRpdGxlOiAnRHVhbC1TdGFnZSBDYXNjYWRlJyxcbiAgICB0b3BpYzogJ0ZpbHRlciBHYXRlIFJvdXRpbmcnLFxuICAgIGdvYWxUZXh0OiAnUm91dGUgc2lnbmFsIDEgdGhyb3VnaCB0aGUgUEFTUyBHQVRFIGF0IDEgKyAyaSBmaXJzdCwgdGhlbiByb3RhdGUgdG8gbG9jayBvbnRvIC0yICsgaS4nLFxuICAgIGhpbnQ6ICdTdGVwIDE6IE11bHRpcGx5IDEgYnkgKDEgKyAyaSkgdG8gb3BlbiB0aGUgZW1lcmFsZCBQQVNTIEdBVEUgYXQgMSArIDJpLiBTdGVwIDI6IE11bHRpcGx5IGJ5IGkgdG8gcm90YXRlIDkwXHUwMEIwIENDVyB0byAtMiArIGkhJyxcbiAgICBncmlkUmFuZ2U6IDQsXG4gICAgc3RhcnQ6IGMoMSwgMCksXG4gICAgdGFyZ2V0OiBjKC0yLCAxKSxcbiAgICBwYXI6IDIsXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6ICdnX3Bhc3NfNicsIHBvczogYygxLCAyKSwga2luZDogJ3Bhc3MnLCBsYWJlbDogJ1BBU1MgR0FURScsIHJhZGl1czogMC40OCB9LFxuICAgICAgeyBpZDogJ2dfaGF6XzYnLCBwb3M6IGMoMSwgLTIpLCBraW5kOiAnaGF6YXJkJywgbGFiZWw6ICdXUk9ORyBHQVRFJywgcmFkaXVzOiAwLjQ4IH0sXG4gICAgXSxcbiAgICBvcGVyYXRpb25zOiBbXG4gICAgICB7IGlkOiAnbXVsXzFfMmknLCBsYWJlbDogJ1x1MDBENyAoMSArIDJpKScsIHN1YmxhYmVsOiAnR2FpbiArIFBoYXNlJywga2luZDogJ211bCcsIG9wZXJhbmQ6IGMoMSwgMiksIHRoZW1lOiAnY3lhbicgfSxcbiAgICAgIHsgaWQ6ICdtdWxfMV9tMmknLCBsYWJlbDogJ1x1MDBENyAoMSAtIDJpKScsIHN1YmxhYmVsOiAnR2FpbiAtIFBoYXNlJywga2luZDogJ211bCcsIG9wZXJhbmQ6IGMoMSwgLTIpLCB0aGVtZTogJ2FtYmVyJyB9LFxuICAgICAgeyBpZDogJ211bF9pJywgbGFiZWw6ICdcdTAwRDcgaScsIHN1YmxhYmVsOiAnKzkwXHUwMEIwIENDVycsIGtpbmQ6ICdtdWwnLCBvcGVyYW5kOiBjKDAsIDEpLCB0aGVtZTogJ3Zpb2xldCcgfSxcbiAgICAgIHsgaWQ6ICdtdWxfbWknLCBsYWJlbDogJ1x1MDBENyAoLWkpJywgc3VibGFiZWw6ICctOTBcdTAwQjAgQ1cnLCBraW5kOiAnbXVsJywgb3BlcmFuZDogYygwLCAtMSksIHRoZW1lOiAndmlvbGV0JyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICB0aXRsZTogJ0Nvbmp1Z2F0ZSBNaXJyb3InLFxuICAgIHRvcGljOiAnQ29tcGxleCBDb25qdWdhdGVzIChhIC0gYmkpJyxcbiAgICBnb2FsVGV4dDogJ0NhbmNlbCB0aGUgaW1hZ2luYXJ5IHJlYWN0YW5jZSBvZiAyICsgaSBieSBtdWx0aXBseWluZyBieSBpdHMgY29tcGxleCBjb25qdWdhdGUgdG8gaGl0IFJlYWwgNS4nLFxuICAgIGhpbnQ6ICdUaGUgY29tcGxleCBjb25qdWdhdGUgb2YgMiArIGkgaXMgMiAtIGkuIE11bHRpcGx5aW5nICgyICsgaSkoMiAtIGkpID0gNCAtIGlcdTAwQjIgPSA0ICsgMSA9IDUgKHB1cmVseSBSZWFsISkuJyxcbiAgICBncmlkUmFuZ2U6IDYsXG4gICAgc3RhcnQ6IGMoMiwgMSksXG4gICAgdGFyZ2V0OiBjKDUsIDApLFxuICAgIHBhcjogMSxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogJ2dfaGF6XzcnLCBwb3M6IGMoMywgNCksIGtpbmQ6ICdoYXphcmQnLCBsYWJlbDogJ1JFQUNUQU5DRScsIHJhZGl1czogMC41IH0sXG4gICAgXSxcbiAgICBvcGVyYXRpb25zOiBbXG4gICAgICB7IGlkOiAnY29ual9mbGlwJywgbGFiZWw6ICd6XHUwMzA0ICAoQ29uanVnYXRlKScsIHN1YmxhYmVsOiAnTWlycm9yIFJlIEF4aXMnLCBraW5kOiAnY29uanVnYXRlJywgdGhlbWU6ICdnb2xkJyB9LFxuICAgICAgeyBpZDogJ211bF8yX21pJywgbGFiZWw6ICdcdTAwRDcgKDIgLSBpKScsIHN1YmxhYmVsOiAnQ29uanVnYXRlIEZhY3RvcicsIGtpbmQ6ICdtdWwnLCBvcGVyYW5kOiBjKDIsIC0xKSwgdGhlbWU6ICdjeWFuJyB9LFxuICAgICAgeyBpZDogJ211bF8yX3BpJywgbGFiZWw6ICdcdTAwRDcgKDIgKyBpKScsIHN1YmxhYmVsOiAnU3F1YXJlIFNpZ25hbCcsIGtpbmQ6ICdtdWwnLCBvcGVyYW5kOiBjKDIsIDEpLCB0aGVtZTogJ3Zpb2xldCcgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cmFwX2NvbmpfaTInLFxuICAgICAgICBsYWJlbDogJ1x1MDBENyAoMiAtIGkpIFtpXHUwMEIyPSsxXScsXG4gICAgICAgIHN1YmxhYmVsOiAnU2lnbiBFcnJvcicsXG4gICAgICAgIGtpbmQ6ICd0cmFwX2kyX3BsdXMxJyxcbiAgICAgICAgdGhlbWU6ICdhbWJlcicsXG4gICAgICAgIG92ZXJsb2FkTWVzc2FnZTogJ09WRVJMT0FEISAoMiArIGkpKDIgLSBpKSA9IDQgLSBpXHUwMEIyID0gNCAtICgtMSkgPSA1LCBOT1QgNCAtIDEgPSAzIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICB0aXRsZTogJ0ltcGVkYW5jZSBSYXRpb25hbGl6ZXInLFxuICAgIHRvcGljOiAnQ29tcGxleCBEaXZpc2lvbiB2aWEgQ29uanVnYXRlJyxcbiAgICBnb2FsVGV4dDogJ1JhdGlvbmFsaXplICgyICsgNGkpIC8gKDEgKyBpKTogbXVsdGlwbHkgYnkgdGhlIGRlbm9taW5hdG9yIGNvbmp1Z2F0ZSAoMSAtIGkpLCB0aGVuIGRpdmlkZSBieSB0aGUgUmVhbCBkZW5vbWluYXRvci4nLFxuICAgIGhpbnQ6ICdTdGVwIDE6IE11bHRpcGx5IHRvcCAmIGJvdHRvbSBieSAoMSAtIGkpOiAoMis0aSkoMS1pKSA9IDYgKyAyaSwgYW5kICgxK2kpKDEtaSkgPSAyLiBTdGVwIDI6IERpdmlkZSBieSBSZWFsIDIgXHUyMTkyIDMgKyBpIScsXG4gICAgZ3JpZFJhbmdlOiA3LFxuICAgIHN0YXJ0OiBjKDIsIDQpLFxuICAgIHRhcmdldDogYygzLCAxKSxcbiAgICBwYXI6IDIsXG4gICAgaW5pdGlhbERlbm9taW5hdG9yOiBjKDEsIDEpLFxuICAgIGdhdGVzOiBbXSxcbiAgICBvcGVyYXRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncmF0X2NvbmonLFxuICAgICAgICBsYWJlbDogJ1x1MDBENyAoMSAtIGkpLygxIC0gaSknLFxuICAgICAgICBzdWJsYWJlbDogJ0Nvbmp1Z2F0ZSBSYXRpbycsXG4gICAgICAgIGtpbmQ6ICdyYXRpb25hbGl6ZScsXG4gICAgICAgIG9wZXJhbmQ6IGMoMSwgLTEpLFxuICAgICAgICBpc0Nvbmp1Z2F0ZVN0ZXA6IHRydWUsXG4gICAgICAgIHRoZW1lOiAnY3lhbicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JhdF93cm9uZycsXG4gICAgICAgIGxhYmVsOiAnXHUwMEQ3ICgxICsgaSkvKDEgKyBpKScsXG4gICAgICAgIHN1YmxhYmVsOiAnU2FtZSBGYWN0b3InLFxuICAgICAgICBraW5kOiAncmF0aW9uYWxpemUnLFxuICAgICAgICBvcGVyYW5kOiBjKDEsIDEpLFxuICAgICAgICBpc0Nvbmp1Z2F0ZVN0ZXA6IGZhbHNlLFxuICAgICAgICB0aGVtZTogJ2FtYmVyJyxcbiAgICAgICAgb3ZlcmxvYWRNZXNzYWdlOiAnUkVBQ1RBTkNFIEZBVUxUISAoMSArIGkpKDEgKyBpKSA9IDJpIGlzIHN0aWxsIGltYWdpbmFyeS4gVXNlIHRoZSBjb25qdWdhdGUgKDEgLSBpKSB0byBtYWtlIHRoZSBkZW5vbWluYXRvciBSZWFsIScsXG4gICAgICB9LFxuICAgICAgeyBpZDogJ2Rpdl8yJywgbGFiZWw6ICdcdTAwRjcgMicsIHN1YmxhYmVsOiAnRGl2aWRlIFJlYWwgRGVub20nLCBraW5kOiAnZGl2X3JlYWwnLCByZWFsRGl2aXNvcjogMiwgdGhlbWU6ICdnb2xkJyB9LFxuICAgICAgeyBpZDogJ2Rpdl80JywgbGFiZWw6ICdcdTAwRjcgNCcsIHN1YmxhYmVsOiAnRGl2aWRlIGJ5IDQnLCBraW5kOiAnZGl2X3JlYWwnLCByZWFsRGl2aXNvcjogNCwgdGhlbWU6ICd2aW9sZXQnIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgYWJzLCBhcmcsIGZvcm1hdENvbXBsZXggfSBmcm9tICcuL2NvbXBsZXgnO1xuaW1wb3J0IHsgQ29tcGxleCwgRWxlY3RyaWNBcmMsIExldmVsRGVmLCBTcGFya1BhcnRpY2xlLCBWZWN0b3JBbmltIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyQ29udGV4dFN0YXRlIHtcbiAgdGltZTogbnVtYmVyO1xuICBsZXZlbDogTGV2ZWxEZWY7XG4gIGRpc3BsYXlWZWN0b3I6IENvbXBsZXg7XG4gIHRhcmdldDogQ29tcGxleDtcbiAgYW5pbTogVmVjdG9yQW5pbSB8IG51bGw7XG4gIGhvdmVyUHJldmlldzogQ29tcGxleCB8IG51bGw7XG4gIHBhc3NlZEdhdGVzOiBTZXQ8c3RyaW5nPjtcbiAgc3BhcmtzOiBTcGFya1BhcnRpY2xlW107XG4gIGFyY3M6IEVsZWN0cmljQXJjW107XG4gIHNoYWtlVGltZXI6IG51bWJlcjtcbiAgb3ZlcmxvYWRGbGFzaDogbnVtYmVyO1xuICBpbnZlcnRGbGFzaDogbnVtYmVyO1xuICBzdWNjZXNzRmxhc2g6IG51bWJlcjtcbiAgaXNUaXRsZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIE9zY2lsbG9zY29wZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwdWJsaWMgd2lkdGggPSAxMjgwO1xuICBwdWJsaWMgaGVpZ2h0ID0gNzIwO1xuICBwdWJsaWMgY3ggPSA2NDA7XG4gIHB1YmxpYyBjeSA9IDM2MDtcbiAgcHVibGljIHVuaXRQeCA9IDYwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5yZXNpemUoNSk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKGdyaWRSYW5nZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy53aWR0aCA9IHc7XG4gICAgdGhpcy5oZWlnaHQgPSBoO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih3ICogZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihoICogZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIC8vIFJlc2VydmUgc2FmZSB2ZXJ0aWNhbCBhcmVhIGZvciB0b3AgSFVEIGFuZCBib3R0b20gY29uc29sZVxuICAgIGNvbnN0IHRvcFNhZmUgPSBoIDwgNDUwID8gNjQgOiA5NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaCA8IDQ1MCA/IDg2IDogMTM4O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNDAsIHcgLSA0OCk7XG5cbiAgICB0aGlzLmN4ID0gdyAqIDAuNTtcbiAgICB0aGlzLmN5ID0gdG9wU2FmZSArIGF2YWlsSCAqIDAuNTtcbiAgICBjb25zdCBzcGFuID0gZ3JpZFJhbmdlICogMiArIDEuMjtcbiAgICB0aGlzLnVuaXRQeCA9IE1hdGgubWF4KDIyLCBNYXRoLm1pbihhdmFpbFcgLyBzcGFuLCBhdmFpbEggLyBzcGFuKSk7XG4gIH1cblxuICBwdWJsaWMgdG9TY3JlZW4oejogQ29tcGxleCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuY3ggKyB6LnJlICogdGhpcy51bml0UHgsXG4gICAgICB5OiB0aGlzLmN5IC0gei5pbSAqIHRoaXMudW5pdFB4LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB7IHdpZHRoOiB3LCBoZWlnaHQ6IGgsIGN4LCBjeSwgdW5pdFB4IH0gPSB0aGlzO1xuICAgIGNvbnN0IHJhbmdlID0gc3RhdGUubGV2ZWwuZ3JpZFJhbmdlO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIFNjcmVlbiBzaGFrZSBkdXJpbmcgb3ZlcmxvYWQgb3Igc25hcFxuICAgIGlmIChzdGF0ZS5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgY29uc3QgbWFnID0gc3RhdGUuc2hha2VUaW1lciAqIDE2O1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWc7XG4gICAgICBjb25zdCBzeSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZztcbiAgICAgIGN0eC50cmFuc2xhdGUoc3gsIHN5KTtcbiAgICB9XG5cbiAgICAvLyAxLiBEZWVwIENSVCBQaG9zcGhvciBCYWNrZHJvcFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDIwLCBjeCwgY3ksIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBjMTgyOScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwNzBlMWEnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDMwNjBjJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAyLiBTdWJ0bGUgQ1JUIFNjYW5saW5lc1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgwLCAwLCAwLCAwLjE2KSc7XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCBoOyB5ICs9IDQpIHtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCB5LCB3LCAxKTtcbiAgICB9XG5cbiAgICAvLyAzLiBQb2xhciBQaGFzZSBSaW5ncyAmIFJvdGF0aW5nIEFDIENvbXBhc3MgTmVlZGxlXG4gICAgdGhpcy5kcmF3UG9sYXJDb21wYXNzKGN0eCwgY3gsIGN5LCB1bml0UHgsIHJhbmdlLCBzdGF0ZS50aW1lLCBzdGF0ZS5sZXZlbC5zaG93SUN5Y2xlID8/IGZhbHNlKTtcblxuICAgIC8vIDQuIENhcnRlc2lhbiBHcmlkXG4gICAgdGhpcy5kcmF3R3JpZChjdHgsIGN4LCBjeSwgdW5pdFB4LCByYW5nZSk7XG5cbiAgICAvLyA1LiBHbG93aW5nIEdvbGQgUmVhbCBBeGlzICYgVmlvbGV0IEltYWdpbmFyeSBBeGlzXG4gICAgdGhpcy5kcmF3QXhlcyhjdHgsIGN4LCBjeSwgdW5pdFB4LCByYW5nZSk7XG5cbiAgICAvLyA2LiBGaWx0ZXIgR2F0ZXMgKGlmIG5vdCB0aXRsZSlcbiAgICBpZiAoIXN0YXRlLmlzVGl0bGUpIHtcbiAgICAgIGZvciAoY29uc3QgZ2F0ZSBvZiBzdGF0ZS5sZXZlbC5nYXRlcykge1xuICAgICAgICBjb25zdCBvcGVuZWQgPSBzdGF0ZS5wYXNzZWRHYXRlcy5oYXMoZ2F0ZS5pZCk7XG4gICAgICAgIHRoaXMuZHJhd0ZpbHRlckdhdGUoY3R4LCBnYXRlLnBvcywgZ2F0ZS5raW5kLCBnYXRlLmxhYmVsLCBvcGVuZWQsIHN0YXRlLnRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyA3LiBUYXJnZXQgQmVhY29uXG4gICAgICB0aGlzLmRyYXdUYXJnZXROb2RlKGN0eCwgc3RhdGUudGFyZ2V0LCBzdGF0ZS50aW1lLCBzdGF0ZS5zdWNjZXNzRmxhc2ggPiAwKTtcbiAgICB9XG5cbiAgICAvLyA4LiBIb3ZlciBHaG9zdCBQcmV2aWV3XG4gICAgaWYgKHN0YXRlLmhvdmVyUHJldmlldyAmJiAhc3RhdGUuaXNUaXRsZSkge1xuICAgICAgdGhpcy5kcmF3R2hvc3RWZWN0b3IoY3R4LCBzdGF0ZS5ob3ZlclByZXZpZXcpO1xuICAgIH1cblxuICAgIC8vIDkuIEFuaW1hdGlvbiBUcmFpbHMgKFRyYW5zbGF0aW9uIGRlbHRhLCBSb3RhdGlvbiBhcmMsIENvbmp1Z2F0ZSBtaXJyb3IpXG4gICAgaWYgKHN0YXRlLmFuaW0pIHtcbiAgICAgIHRoaXMuZHJhd0FuaW1PdmVybGF5KGN0eCwgc3RhdGUuYW5pbSwgc3RhdGUudGltZSk7XG4gICAgfVxuXG4gICAgLy8gMTAuIEFjdGl2ZSBQaGFzb3IgVmVjdG9yXG4gICAgY29uc3QgdmVjID0gc3RhdGUuaXNUaXRsZVxuICAgICAgPyB7XG4gICAgICAgICAgcmU6IE1hdGguY29zKHN0YXRlLnRpbWUgKiAwLjkpICogMi44LFxuICAgICAgICAgIGltOiBNYXRoLnNpbihzdGF0ZS50aW1lICogMC45KSAqIDIuOCxcbiAgICAgICAgfVxuICAgICAgOiBzdGF0ZS5kaXNwbGF5VmVjdG9yO1xuICAgIHRoaXMuZHJhd1BoYXNvclZlY3RvcihjdHgsIHZlYywgc3RhdGUudGltZSwgc3RhdGUub3ZlcmxvYWRGbGFzaCA+IDAsIHN0YXRlLmludmVydEZsYXNoID4gMCwgIXN0YXRlLmlzVGl0bGUpO1xuXG4gICAgLy8gMTEuIEVsZWN0cmljIEFyY3MgJiBTcGFyayBQYXJ0aWNsZXNcbiAgICB0aGlzLmRyYXdBcmNzQW5kU3BhcmtzKGN0eCwgc3RhdGUuYXJjcywgc3RhdGUuc3BhcmtzKTtcblxuICAgIC8vIDEyLiBMaXZlIE1pbmkgQUMgT3NjaWxsb3Njb3BlIFNpbmUtV2F2ZSAod2hlbiByb29tIHBlcm1pdHMpXG4gICAgaWYgKCFzdGF0ZS5pc1RpdGxlICYmIHcgPj0gNzIwICYmIGggPj0gNDYwKSB7XG4gICAgICB0aGlzLmRyYXdNaW5pU2luZVNjb3BlKGN0eCwgdyAtIDE5NiwgY3kgLSAxNTAsIDE3NiwgODYsIHZlYywgc3RhdGUudGFyZ2V0LCBzdGF0ZS50aW1lKTtcbiAgICB9XG5cbiAgICAvLyAxMy4gT3ZlcmxvYWQgLyBJbnZlcnNpb24gLyBTdWNjZXNzIGVkZ2UgdmlnbmV0dGUgZmxhc2hlc1xuICAgIGlmIChzdGF0ZS5vdmVybG9hZEZsYXNoID4gMCkge1xuICAgICAgdGhpcy5kcmF3RWRnZUZsYXNoKGN0eCwgdywgaCwgYHJnYmEoMjU1LCA1MiwgNzIsICR7c3RhdGUub3ZlcmxvYWRGbGFzaCAqIDAuNDJ9KWApO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuaW52ZXJ0Rmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLmRyYXdFZGdlRmxhc2goY3R4LCB3LCBoLCBgcmdiYSgyNTUsIDE2MCwgNDIsICR7c3RhdGUuaW52ZXJ0Rmxhc2ggKiAwLjM2fSlgKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnN1Y2Nlc3NGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuZHJhd0VkZ2VGbGFzaChjdHgsIHcsIGgsIGByZ2JhKDUyLCAyNDUsIDE2MSwgJHtzdGF0ZS5zdWNjZXNzRmxhc2ggKiAwLjI4fSlgKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UG9sYXJDb21wYXNzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB1bml0UHg6IG51bWJlcixcbiAgICByYW5nZTogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBzaG93SUN5Y2xlOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gQ29uY2VudHJpYyBwb2xhciByaW5nc1xuICAgIGZvciAobGV0IHIgPSAxOyByIDw9IHJhbmdlOyByKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByICogdW5pdFB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByID09PSAxID8gJ3JnYmEoNTYsIDIzMiwgMjU1LCAwLjE2KScgOiAncmdiYSg4NCwgMTMwLCAxODUsIDAuMSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHIgPT09IDEgPyAxLjQgOiAxO1xuICAgICAgY3R4LnNldExpbmVEYXNoKHIgPT09IDEgPyBbNCwgNF0gOiBbMiwgNl0pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gT3V0ZXIgY29tcGFzcyBkaWFsIHJpbmdcbiAgICBjb25zdCBvdXRlclIgPSAocmFuZ2UgKyAwLjM1KSAqIHVuaXRQeDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG91dGVyUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRGVncmVlIHRpY2sgbWFya3MgZXZlcnkgMTUgZGVnXG4gICAgZm9yIChsZXQgZGVnID0gMDsgZGVnIDwgMzYwOyBkZWcgKz0gMTUpIHtcbiAgICAgIGNvbnN0IHJhZCA9ICgtZGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBtYWpvciA9IGRlZyAlIDkwID09PSAwO1xuICAgICAgY29uc3QgbWlkID0gZGVnICUgNDUgPT09IDA7XG4gICAgICBjb25zdCByMCA9IG91dGVyUiAtIChtYWpvciA/IDEwIDogbWlkID8gNyA6IDQpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCArIE1hdGguY29zKHJhZCkgKiByMCwgY3kgKyBNYXRoLnNpbihyYWQpICogcjApO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKHJhZCkgKiBvdXRlclIsIGN5ICsgTWF0aC5zaW4ocmFkKSAqIG91dGVyUik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYWpvciA/ICdyZ2JhKDI0NSwgMTk3LCA2NiwgMC41NSknIDogJ3JnYmEoMTIwLCAxNjgsIDIyNCwgMC4yOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IG1ham9yID8gMiA6IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUm90YXRpbmcgc3VidGxlIEFDIHBoYXNlIHN3ZWVwIG5lZWRsZVxuICAgIGNvbnN0IHN3ZWVwQW5nbGUgPSAtKHRpbWUgKiAxLjE1KSAlIChNYXRoLlBJICogMik7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3Moc3dlZXBBbmdsZSkgKiBvdXRlclIsIGN5ICsgTWF0aC5zaW4oc3dlZXBBbmdsZSkgKiBvdXRlclIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU21hbGwgcm90YXRpbmcgY29tcGFzcyBuZWVkbGUgdGlwIG9uIG91dGVyIHJpbmdcbiAgICBjb25zdCBueCA9IGN4ICsgTWF0aC5jb3Moc3dlZXBBbmdsZSkgKiBvdXRlclI7XG4gICAgY29uc3QgbnkgPSBjeSArIE1hdGguc2luKHN3ZWVwQW5nbGUpICogb3V0ZXJSO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKG54LCBueSwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC43KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIDQtY3ljbGUgaW5kaWNhdG9yIGZvciBQb3dlcnMgb2YgaSBsZXZlbHNcbiAgICBpZiAoc2hvd0lDeWNsZSkge1xuICAgICAgY29uc3QgY3ljbGVSID0gMiAqIHVuaXRQeDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBjeWNsZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE4MiwgMTA5LCAyNTUsIDAuMzIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs4LCA2XSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjb25zdCBtYXJrZXJzID0gW1xuICAgICAgICB7IGRlZzogMCwgdGV4dDogJ2lcdTIwNzQgPSAxICgwXHUwMEIwKScsIGNvbDogJyNmNWM1NDInIH0sXG4gICAgICAgIHsgZGVnOiA5MCwgdGV4dDogJ2lcdTAwQjkgPSBpICg5MFx1MDBCMCknLCBjb2w6ICcjYjY2ZGZmJyB9LFxuICAgICAgICB7IGRlZzogMTgwLCB0ZXh0OiAnaVx1MDBCMiA9IC0xICgxODBcdTAwQjApJywgY29sOiAnI2ZmNzA3ZCcgfSxcbiAgICAgICAgeyBkZWc6IDI3MCwgdGV4dDogJ2lcdTAwQjMgPSAtaSAoMjcwXHUwMEIwKScsIGNvbDogJyNiNjZkZmYnIH0sXG4gICAgICBdO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgZm9yIChjb25zdCBtIG9mIG1hcmtlcnMpIHtcbiAgICAgICAgY29uc3QgcmFkID0gKC1tLmRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3MocmFkKSAqIChjeWNsZVIgKyAyNik7XG4gICAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihyYWQpICogKGN5Y2xlUiArIDIwKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IG0uY29sO1xuICAgICAgICBjdHguZmlsbFRleHQobS50ZXh0LCBweCwgcHkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmlkKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB1bml0UHg6IG51bWJlcixcbiAgICByYW5nZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGV4dGVudCA9IChyYW5nZSArIDAuNSkgKiB1bml0UHg7XG5cbiAgICBmb3IgKGxldCBpID0gLXJhbmdlOyBpIDw9IHJhbmdlOyBpKyspIHtcbiAgICAgIGlmIChpID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHggPSBjeCArIGkgKiB1bml0UHg7XG4gICAgICBjb25zdCB5ID0gY3kgLSBpICogdW5pdFB4O1xuXG4gICAgICAvLyBWZXJ0aWNhbCBncmlkIGxpbmVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgY3kgLSBleHRlbnQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBjeSArIGV4dGVudCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg4NCwgMTM0LCAxOTQsIDAuMTQpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBIb3Jpem9udGFsIGdyaWQgbGluZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCAtIGV4dGVudCwgeSk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgZXh0ZW50LCB5KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDg0LCAxMzQsIDE5NCwgMC4xNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0F4ZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHVuaXRQeDogbnVtYmVyLFxuICAgIHJhbmdlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgZXh0ZW50ID0gKHJhbmdlICsgMC40NSkgKiB1bml0UHg7XG5cbiAgICAvLyBHb2xkIFJlYWwgKFJlKSBBeGlzXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjQ1LCAxOTcsIDY2LCAwLjcpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjVjNTQyJztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gZXh0ZW50LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIGV4dGVudCwgY3kpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFZpb2xldCBJbWFnaW5hcnkgKEltKSBBeGlzXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMTgyLCAxMDksIDI1NSwgMC43NSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNiNjZkZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5ICsgZXh0ZW50KTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSAtIGV4dGVudCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIEF4aXMgZW5kIGxhYmVsc1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNWM1NDInO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCgnUmUnLCBjeCArIGV4dGVudCArIDgsIGN5KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2I2NmRmZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnYm90dG9tJztcbiAgICBjdHguZmlsbFRleHQoJ0ltIChpKScsIGN4LCBjeSAtIGV4dGVudCAtIDYpO1xuXG4gICAgLy8gVGljayBtYXJrcyAmIGludGVnZXIgbGFiZWxzXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGZvciAobGV0IGkgPSAtcmFuZ2U7IGkgPD0gcmFuZ2U7IGkrKykge1xuICAgICAgaWYgKGkgPT09IDApIGNvbnRpbnVlO1xuICAgICAgLy8gUmVhbCB0aWNrc1xuICAgICAgY29uc3QgeCA9IGN4ICsgaSAqIHVuaXRQeDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMTk3LCA2NiwgMC44KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCBjeSAtIDQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBjeSArIDQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ1LCAxOTcsIDY2LCAwLjg1KSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgICBjdHguZmlsbFRleHQoU3RyaW5nKGkpLCB4LCBjeSArIDcpO1xuXG4gICAgICAvLyBJbWFnaW5hcnkgdGlja3NcbiAgICAgIGNvbnN0IHkgPSBjeSAtIGkgKiB1bml0UHg7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODIsIDEwOSwgMjU1LCAwLjgpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSA0LCB5KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyA0LCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4MiwgMTA5LCAyNTUsIDAuODgpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY29uc3QgbGFiZWwgPSBpID09PSAxID8gJ2knIDogaSA9PT0gLTEgPyAnLWknIDogYCR7aX1pYDtcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgY3ggLSA4LCB5KTtcbiAgICB9XG5cbiAgICAvLyBPcmlnaW4gZG90XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZThmMmZmJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZpbHRlckdhdGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcG9zOiBDb21wbGV4LFxuICAgIGtpbmQ6ICdwYXNzJyB8ICdoYXphcmQnLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgb3BlbmVkOiBib29sZWFuLFxuICAgIHRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMudG9TY3JlZW4ocG9zKTtcbiAgICBjb25zdCByID0gTWF0aC5tYXgoMTYsIHRoaXMudW5pdFB4ICogMC4zNik7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGltZSAqIDQuMikgKiAwLjA4O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHAueCwgcC55KTtcblxuICAgIGlmIChraW5kID09PSAncGFzcycpIHtcbiAgICAgIGNvbnN0IGNvbCA9IG9wZW5lZCA/ICcjMzRmNWExJyA6ICcjMzhlOGZmJztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGNvbDtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2w7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IG9wZW5lZCA/ICdyZ2JhKDUyLCAyNDUsIDE2MSwgMC4yMiknIDogJ3JnYmEoNTYsIDIzMiwgMjU1LCAwLjEyKSc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBSb3RhdGluZyBpbm5lciBicmFja2V0c1xuICAgICAgY3R4LnJvdGF0ZSh0aW1lICogMS40KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciAqIDAuNjUsIDAsIE1hdGguUEkgKiAwLjY1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciAqIDAuNjUsIE1hdGguUEksIE1hdGguUEkgKiAxLjY1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yb3RhdGUoLXRpbWUgKiAxLjQpO1xuXG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KG9wZW5lZCA/ICdPUEVOJyA6IGxhYmVsLCAwLCAtciAtIDcpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBIYXphcmQgLyBEZXR1bmVkIGZpbHRlciBnYXRlIChyZWQvYW1iZXIgd2FybmluZyBkaWFtb25kKVxuICAgICAgY29uc3QgY29sID0gJyNmZjU3NjUnO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gY29sO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDc3LCA5MCwgMC4xNiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyAzICsgdGltZSAqIDAuNDtcbiAgICAgICAgY29uc3QgZ3ggPSBNYXRoLmNvcyhhKSAqIHIgKiBwdWxzZTtcbiAgICAgICAgY29uc3QgZ3kgPSBNYXRoLnNpbihhKSAqIHIgKiBwdWxzZTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oZ3gsIGd5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKGd4LCBneSk7XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBYIHN5bWJvbCBpbnNpZGVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLTYsIC02KTtcbiAgICAgIGN0eC5saW5lVG8oNiwgNik7XG4gICAgICBjdHgubW92ZVRvKDYsIC02KTtcbiAgICAgIGN0eC5saW5lVG8oLTYsIDYpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjlmMmUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOGE5Myc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIDAsIC1yIC0gNyk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RhcmdldE5vZGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdGFyZ2V0OiBDb21wbGV4LFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBsb2NrZWQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLnRvU2NyZWVuKHRhcmdldCk7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGltZSAqIDUpICogMC4xMjtcbiAgICBjb25zdCBiYXNlUiA9IDE0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHAueCwgcC55KTtcblxuICAgIC8vIE91dGVyIHB1bHNpbmcgdGFyZ2V0IHJpbmdcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzM0ZjVhMSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSBsb2NrZWQgPyAyNCA6IDE0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzRmNWExJztcbiAgICBjdHgubGluZVdpZHRoID0gbG9ja2VkID8gMyA6IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgYmFzZVIgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFJvdGF0aW5nIGRpYW1vbmQgcmV0aWNsZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnJvdGF0ZSh0aW1lICogMS4xKTtcbiAgICBjb25zdCBkID0gOTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAtZCk7XG4gICAgY3R4LmxpbmVUbyhkLCAwKTtcbiAgICBjdHgubGluZVRvKDAsIGQpO1xuICAgIGN0eC5saW5lVG8oLWQsIDApO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbG9ja2VkID8gJ3JnYmEoNTIsIDI0NSwgMTYxLCAwLjcpJyA6ICdyZ2JhKDUyLCAyNDUsIDE2MSwgMC4yNSknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDb29yZGluYXRlIGxhYmVsIHBpbGxcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY29uc3QgdGFnID0gYHoqID0gJHtmb3JtYXRDb21wbGV4KHRhcmdldCl9YDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQodGFnKS53aWR0aCArIDEyO1xuICAgIGNvbnN0IHR5ID0gcC55IDwgdGhpcy5jeSA/IC0yOCA6IDIyO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDIyLCAxOCwgMC44OCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDUyLCAyNDUsIDE2MSwgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgLXR3IC8gMiwgdHkgLSA5LCB0dywgMTgsIDUpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2RmZmNhJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0YWcsIDAsIHR5KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHaG9zdFZlY3RvcihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGFyZ2V0OiBDb21wbGV4KTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMudG9TY3JlZW4odGFyZ2V0KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDVdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICBjdHgubGluZVRvKHAueCwgcC55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHAueCwgcC55LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC40NSknO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QW5pbU92ZXJsYXkoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGFuaW06IFZlY3RvckFuaW0sIF90aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHBGcm9tID0gdGhpcy50b1NjcmVlbihhbmltLmZyb20pO1xuICAgIGNvbnN0IHBUbyA9IHRoaXMudG9TY3JlZW4oYW5pbS50byk7XG5cbiAgICBpZiAoYW5pbS5raW5kID09PSAndHJhbnNsYXRlJykge1xuICAgICAgLy8gVGlwLXRvLXRhaWwgdHJhbnNsYXRpb24gZ3VpZGVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMTk3LCA2NiwgMC41NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocEZyb20ueCwgcEZyb20ueSk7XG4gICAgICBjdHgubGluZVRvKHBUby54LCBwVG8ueSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH0gZWxzZSBpZiAoYW5pbS5raW5kID09PSAncm90YXRlJykge1xuICAgICAgLy8gU3dlZXBpbmcgcG9sYXIgYXJjIGZyb20gc3RhcnQgYW5nbGUgdG8gZW5kIGFuZ2xlXG4gICAgICBjb25zdCByRnJvbSA9IGFicyhhbmltLmZyb20pICogdGhpcy51bml0UHg7XG4gICAgICBjb25zdCByVG8gPSBhYnMoYW5pbS50bykgKiB0aGlzLnVuaXRQeDtcbiAgICAgIGNvbnN0IHJBdmcgPSAockZyb20gKyByVG8pICogMC41O1xuICAgICAgY29uc3QgYTAgPSAtYXJnKGFuaW0uZnJvbSk7XG4gICAgICBsZXQgYTEgPSAtYXJnKGFuaW0udG8pO1xuICAgICAgLy8gRHJhdyBzaG9ydCBnbG93aW5nIHNwaXJhbCBwYXRoXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODIsIDEwOSwgMjU1LCAwLjU1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc3RlcHMgPSAyNDtcbiAgICAgIGxldCBkYSA9IGExIC0gYTA7XG4gICAgICB3aGlsZSAoZGEgPiBNYXRoLlBJKSBkYSAtPSBNYXRoLlBJICogMjtcbiAgICAgIHdoaWxlIChkYSA8IC1NYXRoLlBJKSBkYSArPSBNYXRoLlBJICogMjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IChpIC8gc3RlcHMpICogYW5pbS5wcm9ncmVzcztcbiAgICAgICAgY29uc3QgYSA9IGEwICsgZGEgKiB0O1xuICAgICAgICBjb25zdCByID0gckZyb20gKyAoclRvIC0gckZyb20pICogdDtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmN5ICsgTWF0aC5zaW4oYSkgKiByO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgdm9pZCByQXZnO1xuICAgIH0gZWxzZSBpZiAoYW5pbS5raW5kID09PSAnY29uanVnYXRlJykge1xuICAgICAgLy8gR2xvd2luZyBnb2xkIG1pcnJvciBoaWdobGlnaHQgYWxvbmcgdGhlIFJlYWwgYXhpc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxOTcsIDY2LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZjVjNTQyJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBGcm9tLngsIHBGcm9tLnkpO1xuICAgICAgY3R4LmxpbmVUbyhwVG8ueCwgcFRvLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQaGFzb3JWZWN0b3IoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgejogQ29tcGxleCxcbiAgICBfdGltZTogbnVtYmVyLFxuICAgIGlzT3ZlcmxvYWQ6IGJvb2xlYW4sXG4gICAgaXNJbnZlcnQ6IGJvb2xlYW4sXG4gICAgc2hvd1JlYWRvdXRUYWc6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLnRvU2NyZWVuKHopO1xuICAgIGNvbnN0IGR4ID0gcC54IC0gdGhpcy5jeDtcbiAgICBjb25zdCBkeSA9IHAueSAtIHRoaXMuY3k7XG4gICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIDEuIENvbXBvbmVudCBwcm9qZWN0aW9uIGRhc2hlZCBsaW5lcyAoR29sZCBSZSwgVmlvbGV0IEltKVxuICAgIGlmIChsZW4gPiA0KSB7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG5cbiAgICAgIC8vIFZlcnRpY2FsIGRyb3AgdG8gUmVhbCBheGlzIChzaG93cyBJbSBoZWlnaHQpXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODIsIDEwOSwgMjU1LCAwLjU1KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHAueCwgcC55KTtcbiAgICAgIGN0eC5saW5lVG8ocC54LCB0aGlzLmN5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSG9yaXpvbnRhbCBkcm9wIHRvIEltYWdpbmFyeSBheGlzIChzaG93cyBSZSB3aWR0aClcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMTk3LCA2NiwgMC41NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBjdHgubGluZVRvKHRoaXMuY3gsIHAueSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBQaGFzZSBhbmdsZSBhcmMgdGhldGEgZnJvbSArUmUgYXhpc1xuICAgICAgY29uc3QgYW5nbGUgPSBhcmcoeik7XG4gICAgICBjb25zdCBhcmNSID0gTWF0aC5taW4oMzQsIGxlbiAqIDAuNDUpO1xuICAgICAgaWYgKGFyY1IgPiAxMCkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgYXJjUiwgMCwgLWFuZ2xlLCBhbmdsZSA+IDApO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjMyLCAyNTUsIDAuNSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gVmVjdG9yIHNoYWZ0IHdpdGggcGhvc3Bob3IgZ2xvd1xuICAgIGNvbnN0IG1haW5Db2xvciA9IGlzT3ZlcmxvYWQgPyAnI2ZmNGQ1YScgOiBpc0ludmVydCA/ICcjZmY5ZjJlJyA6ICcjMzhlOGZmJztcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHRoaXMuY3gsIHRoaXMuY3ksIHAueCwgcC55KTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBpc092ZXJsb2FkID8gJyNmZjlmMmUnIDogJyNmNWM1NDInKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCBtYWluQ29sb3IpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjZmZmZmZmJyk7XG5cbiAgICBjdHguc2hhZG93Q29sb3IgPSBtYWluQ29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBncmFkO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjY7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRoaXMuY3gsIHRoaXMuY3kpO1xuICAgIGN0eC5saW5lVG8ocC54LCBwLnkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDMuIENyaXNwIEFycm93aGVhZFxuICAgIGlmIChsZW4gPiA4KSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgICBjb25zdCBoZWFkTGVuID0gMTM7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBjdHgubGluZVRvKHAueCAtIGhlYWRMZW4gKiBNYXRoLmNvcyhhbmcgLSAwLjM2KSwgcC55IC0gaGVhZExlbiAqIE1hdGguc2luKGFuZyAtIDAuMzYpKTtcbiAgICAgIGN0eC5saW5lVG8ocC54IC0gaGVhZExlbiAqIE1hdGguY29zKGFuZyArIDAuMzYpLCBwLnkgLSBoZWFkTGVuICogTWF0aC5zaW4oYW5nICsgMC4zNikpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBUaXAgZ2xvdyBub2RlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocC54LCBwLnksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBtYWluQ29sb3I7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIDQuIEZsb2F0aW5nIGNvb3JkaW5hdGUgbGFiZWwgbmVhciB0aXBcbiAgICBpZiAoc2hvd1JlYWRvdXRUYWcpIHtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGNvbnN0IGxhYmVsID0gZm9ybWF0Q29tcGxleCh6KTtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDEyO1xuICAgICAgY29uc3Qgb2Zmc2V0WCA9IGR4ID49IDAgPyAxNiA6IC0xNiAtIHR3O1xuICAgICAgY29uc3Qgb2Zmc2V0WSA9IGR5IDw9IDAgPyAtMTggOiAxMDtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDE1LCAyOCwgMC45KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYWluQ29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBwLnggKyBvZmZzZXRYLCBwLnkgKyBvZmZzZXRZIC0gOSwgdHcsIDE4LCA1KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U4ZjdmZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIHAueCArIG9mZnNldFggKyB0dyAvIDIsIHAueSArIG9mZnNldFkpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaW5pU2luZVNjb3BlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBjdXJyZW50OiBDb21wbGV4LFxuICAgIHRhcmdldDogQ29tcGxleCxcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDE0LCAyNiwgMC44NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4zKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4LCB5LCB3LCBoLCA4KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENlbnRlciB6ZXJvIGxpbmVcbiAgICBjb25zdCBtaWRZID0geSArIGggKiAwLjU0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0MiwgMTY0LCAxOTYsIDAuMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyA4LCBtaWRZKTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gOCwgbWlkWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzhlYTRjNCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ0FDIFBIQVNFIFdBVkVGT1JNJywgeCArIDksIHkgKyAxMyk7XG5cbiAgICBjb25zdCBtYXhSID0gTWF0aC5tYXgoYWJzKGN1cnJlbnQpLCBhYnModGFyZ2V0KSwgMik7XG4gICAgY29uc3QgYW1wU2NhbGUgPSAoaCAqIDAuMzIpIC8gbWF4UjtcblxuICAgIC8vIFRhcmdldCBkYXNoZWQgZW1lcmFsZCB3YXZlXG4gICAgY29uc3QgdHIgPSBhYnModGFyZ2V0KSAqIGFtcFNjYWxlO1xuICAgIGNvbnN0IHRQaGkgPSBhcmcodGFyZ2V0KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjQ1LCAxNjEsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBweCA9IDA7IHB4IDw9IHcgLSAxNjsgcHggKz0gMikge1xuICAgICAgY29uc3QgcGhhc2UgPSAocHggLyAodyAtIDE2KSkgKiBNYXRoLlBJICogMiAqIDEuNSAtIHRpbWUgKiAzLjUgKyB0UGhpO1xuICAgICAgY29uc3Qgd3kgPSBtaWRZIC0gTWF0aC5jb3MocGhhc2UpICogdHI7XG4gICAgICBpZiAocHggPT09IDApIGN0eC5tb3ZlVG8oeCArIDggKyBweCwgd3kpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHggKyA4ICsgcHgsIHd5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBDdXJyZW50IGN5YW4gd2F2ZVxuICAgIGNvbnN0IGNyID0gYWJzKGN1cnJlbnQpICogYW1wU2NhbGU7XG4gICAgY29uc3QgY1BoaSA9IGFyZyhjdXJyZW50KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4ZThmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHB4ID0gMDsgcHggPD0gdyAtIDE2OyBweCArPSAyKSB7XG4gICAgICBjb25zdCBwaGFzZSA9IChweCAvICh3IC0gMTYpKSAqIE1hdGguUEkgKiAyICogMS41IC0gdGltZSAqIDMuNSArIGNQaGk7XG4gICAgICBjb25zdCB3eSA9IG1pZFkgLSBNYXRoLmNvcyhwaGFzZSkgKiBjcjtcbiAgICAgIGlmIChweCA9PT0gMCkgY3R4Lm1vdmVUbyh4ICsgOCArIHB4LCB3eSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCArIDggKyBweCwgd3kpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXJjc0FuZFNwYXJrcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBhcmNzOiBFbGVjdHJpY0FyY1tdLFxuICAgIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICBmb3IgKGNvbnN0IGFyYyBvZiBhcmNzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIGFyYy5saWZlIC8gYXJjLm1heExpZmUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYXJjLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBhcmMuY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc2VncyA9IDk7XG4gICAgICBjdHgubW92ZVRvKGFyYy54MSwgYXJjLnkxKTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2VnczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gc2VncztcbiAgICAgICAgY29uc3QgYnggPSBhcmMueDEgKyAoYXJjLngyIC0gYXJjLngxKSAqIHQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNjtcbiAgICAgICAgY29uc3QgYnkgPSBhcmMueTEgKyAoYXJjLnkyIC0gYXJjLnkxKSAqIHQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNjtcbiAgICAgICAgY3R4LmxpbmVUbyhieCwgYnkpO1xuICAgICAgfVxuICAgICAgY3R4LmxpbmVUbyhhcmMueDIsIGFyYy55Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGZvciAoY29uc3QgcyBvZiBzcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VkZ2VGbGFzaChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAvIDIsIGggLyAyLCBNYXRoLm1pbih3LCBoKSAqIDAuMjUsIHcgLyAyLCBoIC8gMiwgTWF0aC5tYXgodywgaCkgKiAwLjcyKTtcbiAgICBnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgwLDAsMCwwKScpO1xuICAgIGcuYWRkQ29sb3JTdG9wKDEsIGNvbG9yKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDb21wYXNzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGFicywgYWRkLCBhcmcsIGMsIGNvbmosIGVxLCBmb3JtYXRDb21wbGV4LCBtdWwsIHNjYWxlLCBzdWIgfSBmcm9tICcuL2NvbXBsZXgnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgT3NjaWxsb3Njb3BlUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7XG4gIENvbXBsZXgsXG4gIEVsZWN0cmljQXJjLFxuICBGZWVkYmFja1RvbmUsXG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZXZlbERlZixcbiAgT3BlcmF0aW9uRGVmLFxuICBTYXZlRGF0YSxcbiAgU3BhcmtQYXJ0aWNsZSxcbiAgVmVjdG9yQW5pbSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTGV2ZWw6IDEsXG4gIGNsZWFyZWRMZXZlbHM6IFtdLFxuICBiZXN0U2NvcmU6IDAsXG59O1xuXG5pbnRlcmZhY2UgSGlzdG9yeUVudHJ5IHtcbiAgY3VycmVudDogQ29tcGxleDtcbiAgZGVub21pbmF0b3I6IENvbXBsZXggfCBudWxsO1xuICBwYXNzZWRHYXRlczogc3RyaW5nW107XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wbGV4Q29tcGFzc0dhbWUge1xuICBwcml2YXRlIHJlbmRlcmVyOiBPc2NpbGxvc2NvcGVSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbzogQ29tcGFzc0F1ZGlvO1xuXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBsZXZlbElkeCA9IDA7XG4gIHByaXZhdGUgY3VycmVudDogQ29tcGxleCA9IGMoMSwgMSk7XG4gIHByaXZhdGUgZGlzcGxheVZlY3RvcjogQ29tcGxleCA9IGMoMSwgMSk7XG4gIHByaXZhdGUgZGVub21pbmF0b3I6IENvbXBsZXggfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXNzZWRHYXRlcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGhpc3Rvcnk6IEhpc3RvcnlFbnRyeVtdID0gW107XG5cbiAgcHJpdmF0ZSBzdGVwcyA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIG92ZXJsb2FkcyA9IDA7XG4gIHByaXZhdGUgbGV2ZWxDbGVhcmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBhbmltOiBWZWN0b3JBbmltIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJQcmV2aWV3OiBDb21wbGV4IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBhcmNzOiBFbGVjdHJpY0FyY1tdID0gW107XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgb3ZlcmxvYWRGbGFzaCA9IDA7XG4gIHByaXZhdGUgaW52ZXJ0Rmxhc2ggPSAwO1xuICBwcml2YXRlIHN1Y2Nlc3NGbGFzaCA9IDA7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFLCBjbGVhcmVkTGV2ZWxzOiBbXSB9O1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGVsSHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgZWxIdWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBlbExldmVsUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtcGlsbCcpITtcbiAgcHJpdmF0ZSBlbExldmVsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLXRpdGxlJykhO1xuICBwcml2YXRlIGVsTGV2ZWxHb2FsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1nb2FsJykhO1xuICBwcml2YXRlIGVsQ3VycmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY3VycmVudCcpITtcbiAgcHJpdmF0ZSBlbFRhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGFyZ2V0JykhO1xuICBwcml2YXRlIGVsUmF0aW9XcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yYXRpby13cmFwJykhO1xuICBwcml2YXRlIGVsUmF0aW9EaXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJhdGlvLWRpdmlkZXInKSE7XG4gIHByaXZhdGUgZWxSYXRpbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmF0aW8nKSE7XG4gIHByaXZhdGUgZWxTdGVwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RlcHMnKSE7XG4gIHByaXZhdGUgZWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgZWxGZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSE7XG4gIHByaXZhdGUgZWxPcEJ1dHRvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3AtYnV0dG9ucycpITtcbiAgcHJpdmF0ZSBlbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgZWxCdG5VbmRvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11bmRvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbE1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgZWxNb2RhbENsZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsZWFyJykhO1xuICBwcml2YXRlIGVsTW9kYWxWaWN0b3J5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXZpY3RvcnknKSE7XG4gIHByaXZhdGUgZWxNb2RhbExldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1sZXZlbHMnKSE7XG4gIHByaXZhdGUgZWxMZXZlbEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWwtZ3JpZCcpITtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBPc2NpbGxvc2NvcGVSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQ29tcGFzc0F1ZGlvKCk7XG5cbiAgICB0aGlzLmJpbmRVSSgpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKHRoaXMubGV2ZWwuZ3JpZFJhbmdlKSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0IGxldmVsKCk6IExldmVsRGVmIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMubGV2ZWxJZHhdO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcblxuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ2NwY19zYXZlX3YxJywgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAobG9hZGVkICYmIHR5cGVvZiBsb2FkZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIHVubG9ja2VkTGV2ZWw6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQudW5sb2NrZWRMZXZlbClcbiAgICAgICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIGxvYWRlZC51bmxvY2tlZExldmVsKSlcbiAgICAgICAgICA6IDEsXG4gICAgICAgIGNsZWFyZWRMZXZlbHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNsZWFyZWRMZXZlbHMpID8gWy4uLmxvYWRlZC5jbGVhcmVkTGV2ZWxzXSA6IFtdLFxuICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIGxvYWRlZC5iZXN0U2NvcmUpIDogMCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBjcGNfc2F2ZV92MTogdGhpcy5zYXZlIH0pLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSh0aGlzLmxldmVsLmdyaWRSYW5nZSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0SGFuZGxlKCk6IEdhbWVIYW5kbGUge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHJldHVybiB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5idWlsZFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IGR0ID0gMSAvIDYwO1xuICAgICAgICBjb25zdCBjb3VudCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIGR0KSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICAgIHRoaXMudXBkYXRlKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgc2VsZWN0TGV2ZWw6IChpbmRleDogbnVtYmVyKSA9PiB0aGlzLmxvYWRMZXZlbChpbmRleCwgdHJ1ZSksXG4gICAgICBhcHBseU9wOiAoaW5kZXg6IG51bWJlcikgPT4gdGhpcy50cmlnZ2VyT3BlcmF0aW9uKGluZGV4KSxcbiAgICAgIHJlc2V0TGV2ZWw6ICgpID0+IHRoaXMucmVzZXRDdXJyZW50TGV2ZWwoKSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCAzIC0gdGhpcy5vdmVybG9hZHMpLFxuICAgICAgbGV2ZWw6IHRoaXMubGV2ZWxJZHggKyAxLFxuICAgICAgdG90YWxMZXZlbHM6IExFVkVMUy5sZW5ndGgsXG4gICAgICBjdXJyZW50OiB7IC4uLnRoaXMuY3VycmVudCB9LFxuICAgICAgdGFyZ2V0OiB7IC4uLnRoaXMubGV2ZWwudGFyZ2V0IH0sXG4gICAgICBzdGVwczogdGhpcy5zdGVwcyxcbiAgICAgIHBhcjogdGhpcy5sZXZlbC5wYXIsXG4gICAgICBvdmVybG9hZHM6IHRoaXMub3ZlcmxvYWRzLFxuICAgICAgcGxheWVyOiB7IHg6IHRoaXMuY3VycmVudC5yZSwgeTogdGhpcy5jdXJyZW50LmltIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFVJKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5yZXNldEN1cnJlbnRMZXZlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blVuZG8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy51bmRvU3RlcCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2sodGhpcy5sZXZlbC5oaW50LCAnaGludCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxldmVscycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5MZXZlbFNlbGVjdCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1sZXZlbHMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5lbE1vZGFsTGV2ZWxzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZWxNb2RhbENsZWFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKHRoaXMubGV2ZWxJZHggKyAxIDwgTEVWRUxTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSWR4ICsgMSwgdHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNob3dWaWN0b3J5KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1sZXZlbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVsTW9kYWxDbGVhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVzZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVsTW9kYWxWaWN0b3J5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLm92ZXJsb2FkcyA9IDA7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWxldmVscycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVsTW9kYWxWaWN0b3J5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vcGVuTGV2ZWxTZWxlY3QoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuZWxNb2RhbENsZWFyLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSEuY2xpY2soKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICghdGhpcy5lbE1vZGFsTGV2ZWxzLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJ2VzY2FwZScpIHtcbiAgICAgICAgICB0aGlzLmVsTW9kYWxMZXZlbHMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoa2V5ID49ICcxJyAmJiBrZXkgPD0gJzknKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHBhcnNlSW50KGtleSwgMTApIC0gMTtcbiAgICAgICAgaWYgKGlkeCA8IHRoaXMubGV2ZWwub3BlcmF0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyT3BlcmF0aW9uKGlkeCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAncicpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5yZXNldEN1cnJlbnRMZXZlbCgpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICd6Jykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnVuZG9TdGVwKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2gnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2sodGhpcy5sZXZlbC5oaW50LCAnaGludCcpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbE1vZGFsVGl0bGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbE1vZGFsVmljdG9yeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsSHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxIdWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbElkeCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIHNob3dQbGF5aW5nVWkgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbElkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGx2ID0gdGhpcy5sZXZlbDtcbiAgICB0aGlzLmN1cnJlbnQgPSB7IC4uLmx2LnN0YXJ0IH07XG4gICAgdGhpcy5kaXNwbGF5VmVjdG9yID0geyAuLi5sdi5zdGFydCB9O1xuICAgIHRoaXMuZGVub21pbmF0b3IgPSBsdi5pbml0aWFsRGVub21pbmF0b3IgPyB7IC4uLmx2LmluaXRpYWxEZW5vbWluYXRvciB9IDogbnVsbDtcbiAgICB0aGlzLnBhc3NlZEdhdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5oaXN0b3J5ID0gW107XG4gICAgdGhpcy5zdGVwcyA9IDA7XG4gICAgdGhpcy5sZXZlbENsZWFyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFuaW0gPSBudWxsO1xuICAgIHRoaXMuaG92ZXJQcmV2aWV3ID0gbnVsbDtcblxuICAgIGlmIChzaG93UGxheWluZ1VpKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuZWxNb2RhbFRpdGxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbE1vZGFsQ2xlYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsTW9kYWxWaWN0b3J5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbE1vZGFsTGV2ZWxzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbEh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxIdWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUobHYuZ3JpZFJhbmdlKTtcbiAgICB0aGlzLnJlYnVpbGRPcGVyYXRpb25CdXR0b25zKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhgU3RhZ2UgJHtsdi5pZH06ICR7bHYudG9waWN9IFx1MjAxNCBTZWxlY3QgYW4gb3BlcmF0aW9uIGJlbG93LmAsICdpbmZvJyk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRDdXJyZW50TGV2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbElkeCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHVuZG9TdGVwKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxldmVsQ2xlYXJlZCB8fCB0aGlzLmhpc3RvcnkubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgcHJldiA9IHRoaXMuaGlzdG9yeS5wb3AoKSE7XG4gICAgdGhpcy5jdXJyZW50ID0geyAuLi5wcmV2LmN1cnJlbnQgfTtcbiAgICB0aGlzLmRpc3BsYXlWZWN0b3IgPSB7IC4uLnByZXYuY3VycmVudCB9O1xuICAgIHRoaXMuZGVub21pbmF0b3IgPSBwcmV2LmRlbm9taW5hdG9yID8geyAuLi5wcmV2LmRlbm9taW5hdG9yIH0gOiBudWxsO1xuICAgIHRoaXMucGFzc2VkR2F0ZXMgPSBuZXcgU2V0KHByZXYucGFzc2VkR2F0ZXMpO1xuICAgIHRoaXMuc3RlcHMgPSBNYXRoLm1heCgwLCB0aGlzLnN0ZXBzIC0gMSk7XG4gICAgdGhpcy5hbmltID0gbnVsbDtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKCdSZXZlcnRlZCBsYXN0IHBoYXNlIHN0ZXAuJywgJ2luZm8nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZE9wZXJhdGlvbkJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5lbE9wQnV0dG9ucy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIHRoaXMubGV2ZWwub3BlcmF0aW9ucy5mb3JFYWNoKChvcCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYG9wLWJ0biB0aGVtZS0ke29wLnRoZW1lfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cIm9wLWtleVwiPiR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwib3AtbWFpblwiPiR7b3AubGFiZWx9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cIm9wLXN1YlwiPiR7b3Auc3VibGFiZWx9PC9zcGFuPlxuICAgICAgYDtcblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlck9wZXJhdGlvbihpZHgpO1xuICAgICAgfSk7XG5cbiAgICAgIGlmICghaXNDb2Fyc2UpIHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlZW50ZXInLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5ob3ZlclByZXZpZXcgPSB0aGlzLmNvbXB1dGVQcmV2aWV3KG9wKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWxlYXZlJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuaG92ZXJQcmV2aWV3ID0gbnVsbDtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZWxPcEJ1dHRvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVByZXZpZXcob3A6IE9wZXJhdGlvbkRlZik6IENvbXBsZXggfCBudWxsIHtcbiAgICBpZiAob3Aua2luZCA9PT0gJ3RyYXBfaTJfcGx1czEnIHx8IG9wLmtpbmQgPT09ICdyYXRpb25hbGl6ZScpIHJldHVybiBudWxsO1xuICAgIGlmIChvcC5raW5kID09PSAnYWRkJyAmJiBvcC5vcGVyYW5kKSByZXR1cm4gYWRkKHRoaXMuY3VycmVudCwgb3Aub3BlcmFuZCk7XG4gICAgaWYgKG9wLmtpbmQgPT09ICdzdWInICYmIG9wLm9wZXJhbmQpIHJldHVybiBzdWIodGhpcy5jdXJyZW50LCBvcC5vcGVyYW5kKTtcbiAgICBpZiAob3Aua2luZCA9PT0gJ211bCcgJiYgb3Aub3BlcmFuZCkgcmV0dXJuIG11bCh0aGlzLmN1cnJlbnQsIG9wLm9wZXJhbmQpO1xuICAgIGlmIChvcC5raW5kID09PSAnY29uanVnYXRlJykgcmV0dXJuIGNvbmoodGhpcy5jdXJyZW50KTtcbiAgICBpZiAob3Aua2luZCA9PT0gJ2Rpdl9yZWFsJyAmJiBvcC5yZWFsRGl2aXNvcikgcmV0dXJuIHNjYWxlKHRoaXMuY3VycmVudCwgMSAvIG9wLnJlYWxEaXZpc29yKTtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyT3BlcmF0aW9uKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5sZXZlbENsZWFyZWQpIHJldHVybjtcbiAgICBjb25zdCBvcCA9IHRoaXMubGV2ZWwub3BlcmF0aW9uc1tpZHhdO1xuICAgIGlmICghb3ApIHJldHVybjtcblxuICAgIC8vIFNuYXAgYW55IG9uZ29pbmcgYW5pbWF0aW9uIHRvIGl0cyBlbmQgYmVmb3JlIGFwcGx5aW5nIG5leHRcbiAgICBpZiAodGhpcy5hbmltKSB7XG4gICAgICB0aGlzLmRpc3BsYXlWZWN0b3IgPSB7IC4uLnRoaXMuY3VycmVudCB9O1xuICAgICAgdGhpcy5hbmltID0gbnVsbDtcbiAgICB9XG5cbiAgICBjb25zdCBmcm9tID0geyAuLi50aGlzLmN1cnJlbnQgfTtcblxuICAgIC8vIDEuIEV4cGxpY2l0IGlcdTAwQjIgPSArMSB0cmFwIC0+IENpcmN1aXQgT3ZlcmxvYWQhXG4gICAgaWYgKG9wLmtpbmQgPT09ICd0cmFwX2kyX3BsdXMxJykge1xuICAgICAgdGhpcy50cmlnZ2VyT3ZlcmxvYWQoXG4gICAgICAgIG9wLm92ZXJsb2FkTWVzc2FnZSB8fCAnQ0lSQ1VJVCBPVkVSTE9BRCEgUmVtZW1iZXI6IGlcdTAwQjIgPSAtMSAoMTgwXHUwMEIwIHBoYXNlIGZsaXApLCBub3QgKzEhJyxcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gSW1wZWRhbmNlIFJhdGlvbmFsaXphdGlvbiBzdGVwIChMZXZlbCA4KVxuICAgIGlmIChvcC5raW5kID09PSAncmF0aW9uYWxpemUnICYmIG9wLm9wZXJhbmQpIHtcbiAgICAgIGlmICghdGhpcy5kZW5vbWluYXRvciB8fCB0aGlzLmRlbm9taW5hdG9yLmltID09PSAwKSB7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ0Rlbm9taW5hdG9yIGlzIGFscmVhZHkgcHVyZWx5IFJlYWwhIE5vdyBkaXZpZGUgYnkgdGhlIFJlYWwgZGVub21pbmF0b3IuJywgJ2hpbnQnKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoIW9wLmlzQ29uanVnYXRlU3RlcCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJPdmVybG9hZChcbiAgICAgICAgICBvcC5vdmVybG9hZE1lc3NhZ2UgfHxcbiAgICAgICAgICAgICdSRUFDVEFOQ0UgRkFVTFQhIE11bHRpcGx5IGJ5IHRoZSBjb21wbGV4IGNvbmp1Z2F0ZSAoYSAtIGJpKSB0byBlbGltaW5hdGUgaSBmcm9tIHRoZSBkZW5vbWluYXRvciEnLFxuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMucHVzaEhpc3RvcnkoKTtcbiAgICAgIGNvbnN0IG5leHROdW0gPSBtdWwodGhpcy5jdXJyZW50LCBvcC5vcGVyYW5kKTtcbiAgICAgIGNvbnN0IG5leHREZW4gPSBtdWwodGhpcy5kZW5vbWluYXRvciwgb3Aub3BlcmFuZCk7XG4gICAgICB0aGlzLmN1cnJlbnQgPSBuZXh0TnVtO1xuICAgICAgdGhpcy5kZW5vbWluYXRvciA9IG5leHREZW47XG4gICAgICB0aGlzLnN0ZXBzKys7XG4gICAgICB0aGlzLmFuaW0gPSB7IGtpbmQ6ICdyb3RhdGUnLCBmcm9tLCB0bzogeyAuLi5uZXh0TnVtIH0sIHByb2dyZXNzOiAwLCBkdXJhdGlvbjogMC40NSB9O1xuICAgICAgdGhpcy5hdWRpby5wbGF5R2F0ZVBhc3MoKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5yZW5kZXJlci50b1NjcmVlbihuZXh0TnVtKSwgJyNmNWM1NDInLCAxNik7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgUmF0aW9uYWxpemVkISBOdW1lcmF0b3IgXHUyMTkyICR7Zm9ybWF0Q29tcGxleChuZXh0TnVtKX0sIERlbm9taW5hdG9yIFx1MjE5MiAke2Zvcm1hdENvbXBsZXgobmV4dERlbil9IChwdXJlbHkgUmVhbCEpLiBOb3cgZGl2aWRlIGJ5ICR7Zm9ybWF0Q29tcGxleChuZXh0RGVuKX0uYCxcbiAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIFJlYWwgZGl2aXNpb24gb24gUmF0aW9uYWxpemF0aW9uIGxldmVsXG4gICAgaWYgKG9wLmtpbmQgPT09ICdkaXZfcmVhbCcgJiYgb3AucmVhbERpdmlzb3IpIHtcbiAgICAgIGlmICh0aGlzLmRlbm9taW5hdG9yICYmIHRoaXMuZGVub21pbmF0b3IuaW0gIT09IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyT3ZlcmxvYWQoXG4gICAgICAgICAgJ0Nhbm5vdCBkaXZpZGUgZGlyZWN0bHkgYnkgYSBjb21wbGV4IGRlbm9taW5hdG9yISBGaXJzdCBtdWx0aXBseSBieSB0aGUgY29uanVnYXRlICgxIC0gaSkvKDEgLSBpKS4nLFxuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnB1c2hIaXN0b3J5KCk7XG4gICAgICBjb25zdCBuZXh0ID0gc2NhbGUodGhpcy5jdXJyZW50LCAxIC8gb3AucmVhbERpdmlzb3IpO1xuICAgICAgaWYgKHRoaXMuZGVub21pbmF0b3IpIHtcbiAgICAgICAgdGhpcy5kZW5vbWluYXRvciA9IHNjYWxlKHRoaXMuZGVub21pbmF0b3IsIDEgLyBvcC5yZWFsRGl2aXNvcik7XG4gICAgICB9XG4gICAgICB0aGlzLmN1cnJlbnQgPSBuZXh0O1xuICAgICAgdGhpcy5zdGVwcysrO1xuICAgICAgdGhpcy5hbmltID0geyBraW5kOiAndHJhbnNsYXRlJywgZnJvbSwgdG86IHsgLi4ubmV4dCB9LCBwcm9ncmVzczogMCwgZHVyYXRpb246IDAuMzggfTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNoaWZ0KGZhbHNlKTtcbiAgICAgIHRoaXMucmVzb2x2ZVBvc3RNb3ZlKGZyb20sIG5leHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDQuIFN0YW5kYXJkIEFkZCAvIFN1YiAvIE11bCAvIENvbmp1Z2F0ZVxuICAgIGxldCBuZXh0OiBDb21wbGV4ID0gZnJvbTtcbiAgICBsZXQgYW5pbUtpbmQ6IFZlY3RvckFuaW1bJ2tpbmQnXSA9ICd0cmFuc2xhdGUnO1xuICAgIGxldCBpc1JvdGF0aW9uID0gZmFsc2U7XG5cbiAgICBpZiAob3Aua2luZCA9PT0gJ2FkZCcgJiYgb3Aub3BlcmFuZCkge1xuICAgICAgbmV4dCA9IGFkZChmcm9tLCBvcC5vcGVyYW5kKTtcbiAgICAgIGFuaW1LaW5kID0gJ3RyYW5zbGF0ZSc7XG4gICAgfSBlbHNlIGlmIChvcC5raW5kID09PSAnc3ViJyAmJiBvcC5vcGVyYW5kKSB7XG4gICAgICBuZXh0ID0gc3ViKGZyb20sIG9wLm9wZXJhbmQpO1xuICAgICAgYW5pbUtpbmQgPSAndHJhbnNsYXRlJztcbiAgICB9IGVsc2UgaWYgKG9wLmtpbmQgPT09ICdtdWwnICYmIG9wLm9wZXJhbmQpIHtcbiAgICAgIG5leHQgPSBtdWwoZnJvbSwgb3Aub3BlcmFuZCk7XG4gICAgICBhbmltS2luZCA9ICdyb3RhdGUnO1xuICAgICAgaXNSb3RhdGlvbiA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChvcC5raW5kID09PSAnY29uanVnYXRlJykge1xuICAgICAgbmV4dCA9IGNvbmooZnJvbSk7XG4gICAgICBhbmltS2luZCA9ICdjb25qdWdhdGUnO1xuICAgIH1cblxuICAgIC8vIFByZXZlbnQgcnVuYXdheSBvdXQtb2YtYm91bmRzIHZlY3RvcnNcbiAgICBjb25zdCBtYXhCb3VuZCA9IHRoaXMubGV2ZWwuZ3JpZFJhbmdlICsgMS41O1xuICAgIGlmIChNYXRoLmFicyhuZXh0LnJlKSA+IG1heEJvdW5kIHx8IE1hdGguYWJzKG5leHQuaW0pID4gbWF4Qm91bmQpIHtcbiAgICAgIHRoaXMudHJpZ2dlck92ZXJsb2FkKFxuICAgICAgICBgU0lHTkFMIENMSVBQRUQhICR7Zm9ybWF0Q29tcGxleChuZXh0KX0gZXhjZWVkcyBvc2NpbGxvc2NvcGUgZ3JpZCByYW5nZSAoXHUwMEIxJHt0aGlzLmxldmVsLmdyaWRSYW5nZX0pLmAsXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucHVzaEhpc3RvcnkoKTtcbiAgICB0aGlzLnN0ZXBzKys7XG5cbiAgICAvLyBDaGVjayBIYXphcmQgRmlsdGVyIEdhdGUgY29sbGlzaW9uIC0+IFBoYXNlIEludmVyc2lvbiBib3VuY2UgKGZsaXBzIGltYWdpbmFyeSBzaWduISlcbiAgICBjb25zdCBoaXRIYXphcmQgPSB0aGlzLmxldmVsLmdhdGVzLmZpbmQoKGcpID0+IGcua2luZCA9PT0gJ2hhemFyZCcgJiYgZXEobmV4dCwgZy5wb3MsIGcucmFkaXVzID8/IDAuNDUpKTtcbiAgICBpZiAoaGl0SGF6YXJkKSB7XG4gICAgICBjb25zdCBpbnZlcnRlZCA9IGNvbmoobmV4dCk7XG4gICAgICB0aGlzLmN1cnJlbnQgPSBpbnZlcnRlZDtcbiAgICAgIHRoaXMuYW5pbSA9IHtcbiAgICAgICAga2luZDogJ2JvdW5jZScsXG4gICAgICAgIGZyb20sXG4gICAgICAgIGhpdFBvaW50OiB7IC4uLm5leHQgfSxcbiAgICAgICAgdG86IHsgLi4uaW52ZXJ0ZWQgfSxcbiAgICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAwLjU1LFxuICAgICAgfTtcbiAgICAgIHRoaXMuaW52ZXJ0Rmxhc2ggPSAxO1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gMC4yODtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBoYXNlSW52ZXJ0KCk7XG4gICAgICBjb25zdCBocCA9IHRoaXMucmVuZGVyZXIudG9TY3JlZW4obmV4dCk7XG4gICAgICBjb25zdCBpcCA9IHRoaXMucmVuZGVyZXIudG9TY3JlZW4oaW52ZXJ0ZWQpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhocCwgJyNmZjlmMmUnLCAyMik7XG4gICAgICB0aGlzLmFyY3MucHVzaCh7IHgxOiBocC54LCB5MTogaHAueSwgeDI6IGlwLngsIHkyOiBpcC55LCBjb2xvcjogJyNmZjlmMmUnLCBsaWZlOiAwLjM1LCBtYXhMaWZlOiAwLjM1IH0pO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYFBIQVNFIElOVkVSU0lPTiEgSGl0IHdyb25nIGZpbHRlciBnYXRlIGF0ICR7Zm9ybWF0Q29tcGxleChuZXh0KX0gXHUyMDE0IGJvdW5jZWQgd2l0aCBmbGlwcGVkIGltYWdpbmFyeSBzaWduIHRvICR7Zm9ybWF0Q29tcGxleChpbnZlcnRlZCl9IWAsXG4gICAgICAgICdpbnZlcnQnLFxuICAgICAgKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuY3VycmVudCA9IG5leHQ7XG4gICAgdGhpcy5hbmltID0geyBraW5kOiBhbmltS2luZCwgZnJvbSwgdG86IHsgLi4ubmV4dCB9LCBwcm9ncmVzczogMCwgZHVyYXRpb246IGlzUm90YXRpb24gPyAwLjQ0IDogMC4zNiB9O1xuICAgIHRoaXMuYXVkaW8ucGxheVNoaWZ0KGlzUm90YXRpb24pO1xuICAgIHRoaXMucmVzb2x2ZVBvc3RNb3ZlKGZyb20sIG5leHQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlUG9zdE1vdmUoX2Zyb206IENvbXBsZXgsIG5leHQ6IENvbXBsZXgpOiB2b2lkIHtcbiAgICAvLyBDaGVjayBQYXNzIEZpbHRlciBHYXRlc1xuICAgIGZvciAoY29uc3QgZ2F0ZSBvZiB0aGlzLmxldmVsLmdhdGVzKSB7XG4gICAgICBpZiAoZ2F0ZS5raW5kID09PSAncGFzcycgJiYgZXEobmV4dCwgZ2F0ZS5wb3MsIGdhdGUucmFkaXVzID8/IDAuNDUpKSB7XG4gICAgICAgIGlmICghdGhpcy5wYXNzZWRHYXRlcy5oYXMoZ2F0ZS5pZCkpIHtcbiAgICAgICAgICB0aGlzLnBhc3NlZEdhdGVzLmFkZChnYXRlLmlkKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHYXRlUGFzcygpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5yZW5kZXJlci50b1NjcmVlbihnYXRlLnBvcyksICcjMzRmNWExJywgMjApO1xuICAgICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgICBgUEFTUyBHQVRFIE9QRU5FRCBhdCAke2Zvcm1hdENvbXBsZXgoZ2F0ZS5wb3MpfSEgTm93IGFsaWduIHdpdGggdGFyZ2V0ICR7Zm9ybWF0Q29tcGxleCh0aGlzLmxldmVsLnRhcmdldCl9LmAsXG4gICAgICAgICAgICAnc3VjY2VzcycsXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIFRhcmdldCBBbGlnbm1lbnRcbiAgICBjb25zdCBhbGxQYXNzR2F0ZXNPcGVuID0gdGhpcy5sZXZlbC5nYXRlc1xuICAgICAgLmZpbHRlcigoZykgPT4gZy5raW5kID09PSAncGFzcycpXG4gICAgICAuZXZlcnkoKGcpID0+IHRoaXMucGFzc2VkR2F0ZXMuaGFzKGcuaWQpKTtcbiAgICBjb25zdCBkZW5vbUNsZWFyZWQgPSAhdGhpcy5kZW5vbWluYXRvciB8fCAoZXEodGhpcy5kZW5vbWluYXRvciwgYygxLCAwKSkgJiYgdGhpcy5kZW5vbWluYXRvci5pbSA9PT0gMCk7XG5cbiAgICBpZiAoZXEobmV4dCwgdGhpcy5sZXZlbC50YXJnZXQpICYmIGFsbFBhc3NHYXRlc09wZW4gJiYgZGVub21DbGVhcmVkKSB7XG4gICAgICB0aGlzLm9uTGV2ZWxDbGVhcigpO1xuICAgIH0gZWxzZSBpZiAoZXEobmV4dCwgdGhpcy5sZXZlbC50YXJnZXQpICYmICFhbGxQYXNzR2F0ZXNPcGVuKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAnUmVhY2hlZCB0YXJnZXQgY29vcmRpbmF0ZXMsIGJ1dCB0aGUgUEFTUyBHQVRFIGlzIHN0aWxsIGNsb3NlZCEgUm91dGUgdGhyb3VnaCB0aGUgUGFzcyBHYXRlIGZpcnN0LicsXG4gICAgICAgICdoaW50JyxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICghdGhpcy5lbEZlZWRiYWNrLmNsYXNzTGlzdC5jb250YWlucygnc3VjY2VzcycpKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKGBQaGFzb3IgdHVuZWQgdG8gJHtmb3JtYXRDb21wbGV4KG5leHQpfS4gVGFyZ2V0OiAke2Zvcm1hdENvbXBsZXgodGhpcy5sZXZlbC50YXJnZXQpfS5gLCAnaW5mbycpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyT3ZlcmxvYWQobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybG9hZHMrKztcbiAgICB0aGlzLm92ZXJsb2FkRmxhc2ggPSAxO1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDAuMzg7XG4gICAgdGhpcy5hdWRpby5wbGF5T3ZlcmxvYWQoKTtcbiAgICBjb25zdCBwID0gdGhpcy5yZW5kZXJlci50b1NjcmVlbih0aGlzLmN1cnJlbnQpO1xuICAgIHRoaXMuc3Bhd25TcGFya3MocCwgJyNmZjRkNWEnLCAyOCk7XG4gICAgdGhpcy5hcmNzLnB1c2goe1xuICAgICAgeDE6IHRoaXMucmVuZGVyZXIuY3gsXG4gICAgICB5MTogdGhpcy5yZW5kZXJlci5jeSxcbiAgICAgIHgyOiBwLngsXG4gICAgICB5MjogcC55LFxuICAgICAgY29sb3I6ICcjZmY0ZDVhJyxcbiAgICAgIGxpZmU6IDAuNCxcbiAgICAgIG1heExpZmU6IDAuNCxcbiAgICB9KTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKG1lc3NhZ2UsICdvdmVybG9hZCcpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvbkxldmVsQ2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbENsZWFyZWQgPSB0cnVlO1xuICAgIHRoaXMuc3VjY2Vzc0ZsYXNoID0gMTtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjE2O1xuICAgIHRoaXMuYXVkaW8ucGxheVNuYXBMb2NrKCk7XG5cbiAgICBjb25zdCB0cCA9IHRoaXMucmVuZGVyZXIudG9TY3JlZW4odGhpcy5sZXZlbC50YXJnZXQpO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModHAsICcjMzRmNWExJywgMzYpO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModHAsICcjZjVjNTQyJywgMTgpO1xuICAgIHRoaXMuYXJjcy5wdXNoKHtcbiAgICAgIHgxOiB0aGlzLnJlbmRlcmVyLmN4LFxuICAgICAgeTE6IHRoaXMucmVuZGVyZXIuY3ksXG4gICAgICB4MjogdHAueCxcbiAgICAgIHkyOiB0cC55LFxuICAgICAgY29sb3I6ICcjMzRmNWExJyxcbiAgICAgIGxpZmU6IDAuNTUsXG4gICAgICBtYXhMaWZlOiAwLjU1LFxuICAgIH0pO1xuXG4gICAgY29uc3QgcGFyQm9udXMgPSB0aGlzLnN0ZXBzIDw9IHRoaXMubGV2ZWwucGFyID8gMjUwIDogTWF0aC5tYXgoMTAwLCAyNTAgLSAodGhpcy5zdGVwcyAtIHRoaXMubGV2ZWwucGFyKSAqIDQwKTtcbiAgICB0aGlzLnNjb3JlICs9IHBhckJvbnVzO1xuXG4gICAgLy8gVXBkYXRlIHBlcnNpc3RlbnQgc2F2ZVxuICAgIGlmICghdGhpcy5zYXZlLmNsZWFyZWRMZXZlbHMuaW5jbHVkZXModGhpcy5sZXZlbC5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5jbGVhcmVkTGV2ZWxzLnB1c2godGhpcy5sZXZlbC5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZS51bmxvY2tlZExldmVsID0gTWF0aC5tYXgodGhpcy5zYXZlLnVubG9ja2VkTGV2ZWwsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHRoaXMubGV2ZWxJZHggKyAyKSk7XG4gICAgdGhpcy5zYXZlLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHNhdmVTdGF0ZSgnY3BjX3NhdmVfdjEnLCB0aGlzLnNhdmUpLmNhdGNoKCgpID0+IHt9KTtcblxuICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICBgRUxFQ1RSSUNBTCBTTkFQIExPQ0shIEFsaWduZWQgd2l0aCAke2Zvcm1hdENvbXBsZXgodGhpcy5sZXZlbC50YXJnZXQpfSBpbiAke3RoaXMuc3RlcHN9IHN0ZXAke3RoaXMuc3RlcHMgPT09IDEgPyAnJyA6ICdzJ30hYCxcbiAgICAgICdzdWNjZXNzJyxcbiAgICApO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuXG4gICAgLy8gUG9wdWxhdGUgQ2xlYXIgTW9kYWwgYWZ0ZXIgYnJpZWYgdmlzdWFsIHNuYXAgYmVhdFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci10aXRsZScpIS50ZXh0Q29udGVudCA9IGBTVEFHRSAke3RoaXMubGV2ZWwuaWR9IEFMSUdORURgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1zdW1tYXJ5JykhLnRleHRDb250ZW50ID0gYCR7dGhpcy5sZXZlbC50b3BpY30gbWFzdGVyZWQgXHUyMDE0IHNpZ25hbCBsb2NrZWQgYXQgJHtmb3JtYXRDb21wbGV4KHRoaXMubGV2ZWwudGFyZ2V0KX0uYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItc3RlcHMnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGVwcyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXBhcicpIS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmxldmVsLnBhcik7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWJvbnVzJykhLnRleHRDb250ZW50ID0gYCske3BhckJvbnVzfWA7XG4gICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpITtcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gdGhpcy5sZXZlbElkeCArIDEgPCBMRVZFTFMubGVuZ3RoID8gJ05FWFQgQ0lSQ1VJVCcgOiAnRklOSVNIIEdSSUQnO1xuXG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubGV2ZWxDbGVhcmVkICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5lbE1vZGFsQ2xlYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfSwgNjgwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1ZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXNjb3JlJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LWJlc3QnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLmJlc3RTY29yZSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktb3ZlcmxvYWRzJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMub3ZlcmxvYWRzKTtcbiAgICB0aGlzLmVsTW9kYWxWaWN0b3J5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTGV2ZWxTZWxlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5lbExldmVsR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBMRVZFTFMuZm9yRWFjaCgobHYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBpZHggKyAxIDw9IHRoaXMuc2F2ZS51bmxvY2tlZExldmVsIHx8IHRoaXMuc2F2ZS5jbGVhcmVkTGV2ZWxzLmluY2x1ZGVzKGx2LmlkKTtcbiAgICAgIGNvbnN0IGNsZWFyZWQgPSB0aGlzLnNhdmUuY2xlYXJlZExldmVscy5pbmNsdWRlcyhsdi5pZCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGxldmVsLWNhcmQtYnRuJHtjbGVhcmVkID8gJyBjbGVhcmVkJyA6ICcnfSR7aWR4ID09PSB0aGlzLmxldmVsSWR4ID8gJyBjdXJyZW50JyA6ICcnfWA7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhdW5sb2NrZWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImxldmVsLWNhcmQtbnVtXCI+U1RBR0UgJHtsdi5pZH0ke2NsZWFyZWQgPyAnIFx1MjcxMycgOiAnJ308L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibGV2ZWwtY2FyZC1uYW1lXCI+JHtsdi50aXRsZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibGV2ZWwtY2FyZC10b3BpY1wiPiR7bHYudG9waWN9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwoaWR4LCB0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbExldmVsR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICAgIHRoaXMuZWxNb2RhbExldmVscy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaEhpc3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5oaXN0b3J5LnB1c2goe1xuICAgICAgY3VycmVudDogeyAuLi50aGlzLmN1cnJlbnQgfSxcbiAgICAgIGRlbm9taW5hdG9yOiB0aGlzLmRlbm9taW5hdG9yID8geyAuLi50aGlzLmRlbm9taW5hdG9yIH0gOiBudWxsLFxuICAgICAgcGFzc2VkR2F0ZXM6IEFycmF5LmZyb20odGhpcy5wYXNzZWRHYXRlcyksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKG9yaWdpbjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LCBjb2xvcjogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNjAgKyBNYXRoLnJhbmRvbSgpICogMjEwO1xuICAgICAgY29uc3QgbGlmZSA9IDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4zNDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBvcmlnaW4ueCxcbiAgICAgICAgeTogb3JpZ2luLnksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkLFxuICAgICAgICBsaWZlLFxuICAgICAgICBtYXhMaWZlOiBsaWZlLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMS42ICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sodGV4dDogc3RyaW5nLCB0b25lOiBGZWVkYmFja1RvbmUpOiB2b2lkIHtcbiAgICB0aGlzLmVsRmVlZGJhY2sudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZWxGZWVkYmFjay5jbGFzc05hbWUgPSB0b25lO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmVsQnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICAgIHRoaXMuZWxCdG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdiA9IHRoaXMubGV2ZWw7XG4gICAgdGhpcy5lbExldmVsUGlsbC50ZXh0Q29udGVudCA9IGBMVkwgJHtsdi5pZH0gLyAke0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsTGV2ZWxUaXRsZS50ZXh0Q29udGVudCA9IGx2LnRpdGxlO1xuICAgIHRoaXMuZWxMZXZlbEdvYWwudGV4dENvbnRlbnQgPSBsdi5nb2FsVGV4dDtcbiAgICB0aGlzLmVsQ3VycmVudC50ZXh0Q29udGVudCA9IGZvcm1hdENvbXBsZXgodGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLmVsVGFyZ2V0LnRleHRDb250ZW50ID0gZm9ybWF0Q29tcGxleChsdi50YXJnZXQpO1xuICAgIHRoaXMuZWxTdGVwcy50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RlcHN9LyR7bHYucGFyfWA7XG4gICAgdGhpcy5lbFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZWxCdG5VbmRvLmRpc2FibGVkID0gdGhpcy5oaXN0b3J5Lmxlbmd0aCA9PT0gMCB8fCB0aGlzLmxldmVsQ2xlYXJlZDtcblxuICAgIGlmICh0aGlzLmRlbm9taW5hdG9yICYmICFlcSh0aGlzLmRlbm9taW5hdG9yLCBjKDEsIDApKSkge1xuICAgICAgdGhpcy5lbFJhdGlvV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxSYXRpb0Rpdi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxSYXRpby50ZXh0Q29udGVudCA9IGAoJHtmb3JtYXRDb21wbGV4KHRoaXMuY3VycmVudCl9KSAvICgke2Zvcm1hdENvbXBsZXgodGhpcy5kZW5vbWluYXRvcil9KWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxSYXRpb1dyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsUmF0aW9EaXYuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZDtcblxuICAgIC8vIERlY2F5IHNjcmVlbiBlZmZlY3RzXG4gICAgaWYgKHRoaXMuc2hha2VUaW1lciA+IDApIHRoaXMuc2hha2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lciAtIGNsYW1wZWQpO1xuICAgIGlmICh0aGlzLm92ZXJsb2FkRmxhc2ggPiAwKSB0aGlzLm92ZXJsb2FkRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLm92ZXJsb2FkRmxhc2ggLSBjbGFtcGVkICogMi4xKTtcbiAgICBpZiAodGhpcy5pbnZlcnRGbGFzaCA+IDApIHRoaXMuaW52ZXJ0Rmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmludmVydEZsYXNoIC0gY2xhbXBlZCAqIDIuMCk7XG4gICAgaWYgKHRoaXMuc3VjY2Vzc0ZsYXNoID4gMCkgdGhpcy5zdWNjZXNzRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnN1Y2Nlc3NGbGFzaCAtIGNsYW1wZWQgKiAxLjQpO1xuXG4gICAgLy8gVXBkYXRlIHBoYXNvciB2ZWN0b3IgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuYW5pbSkge1xuICAgICAgdGhpcy5hbmltLnByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5hbmltLnByb2dyZXNzICsgY2xhbXBlZCAvIHRoaXMuYW5pbS5kdXJhdGlvbik7XG4gICAgICBjb25zdCB0ID0gdGhpcy5lYXNlT3V0Q3ViaWModGhpcy5hbmltLnByb2dyZXNzKTtcblxuICAgICAgaWYgKHRoaXMuYW5pbS5raW5kID09PSAncm90YXRlJykge1xuICAgICAgICAvLyBTbW9vdGggcG9sYXIgaW50ZXJwb2xhdGlvbiAoYW5nbGUgKyBtYWduaXR1ZGUpXG4gICAgICAgIGNvbnN0IHIwID0gYWJzKHRoaXMuYW5pbS5mcm9tKTtcbiAgICAgICAgY29uc3QgcjEgPSBhYnModGhpcy5hbmltLnRvKTtcbiAgICAgICAgY29uc3QgYTAgPSBhcmcodGhpcy5hbmltLmZyb20pO1xuICAgICAgICBjb25zdCBhMSA9IGFyZyh0aGlzLmFuaW0udG8pO1xuICAgICAgICBsZXQgZGEgPSBhMSAtIGEwO1xuICAgICAgICB3aGlsZSAoZGEgPiBNYXRoLlBJKSBkYSAtPSBNYXRoLlBJICogMjtcbiAgICAgICAgd2hpbGUgKGRhIDwgLU1hdGguUEkpIGRhICs9IE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCByID0gcjAgKyAocjEgLSByMCkgKiB0O1xuICAgICAgICBjb25zdCBhID0gYTAgKyBkYSAqIHQ7XG4gICAgICAgIHRoaXMuZGlzcGxheVZlY3RvciA9IHsgcmU6IE1hdGguY29zKGEpICogciwgaW06IE1hdGguc2luKGEpICogciB9O1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmFuaW0ua2luZCA9PT0gJ2JvdW5jZScgJiYgdGhpcy5hbmltLmhpdFBvaW50KSB7XG4gICAgICAgIGlmICh0aGlzLmFuaW0ucHJvZ3Jlc3MgPCAwLjQ1KSB7XG4gICAgICAgICAgY29uc3QgdSA9IHRoaXMuZWFzZU91dEN1YmljKHRoaXMuYW5pbS5wcm9ncmVzcyAvIDAuNDUpO1xuICAgICAgICAgIHRoaXMuZGlzcGxheVZlY3RvciA9IHtcbiAgICAgICAgICAgIHJlOiB0aGlzLmFuaW0uZnJvbS5yZSArICh0aGlzLmFuaW0uaGl0UG9pbnQucmUgLSB0aGlzLmFuaW0uZnJvbS5yZSkgKiB1LFxuICAgICAgICAgICAgaW06IHRoaXMuYW5pbS5mcm9tLmltICsgKHRoaXMuYW5pbS5oaXRQb2ludC5pbSAtIHRoaXMuYW5pbS5mcm9tLmltKSAqIHUsXG4gICAgICAgICAgfTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCB1ID0gdGhpcy5lYXNlT3V0Q3ViaWMoKHRoaXMuYW5pbS5wcm9ncmVzcyAtIDAuNDUpIC8gMC41NSk7XG4gICAgICAgICAgdGhpcy5kaXNwbGF5VmVjdG9yID0ge1xuICAgICAgICAgICAgcmU6IHRoaXMuYW5pbS5oaXRQb2ludC5yZSArICh0aGlzLmFuaW0udG8ucmUgLSB0aGlzLmFuaW0uaGl0UG9pbnQucmUpICogdSxcbiAgICAgICAgICAgIGltOiB0aGlzLmFuaW0uaGl0UG9pbnQuaW0gKyAodGhpcy5hbmltLnRvLmltIC0gdGhpcy5hbmltLmhpdFBvaW50LmltKSAqIHUsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gTGluZWFyIC8gY29uanVnYXRlIGludGVycG9sYXRpb25cbiAgICAgICAgdGhpcy5kaXNwbGF5VmVjdG9yID0ge1xuICAgICAgICAgIHJlOiB0aGlzLmFuaW0uZnJvbS5yZSArICh0aGlzLmFuaW0udG8ucmUgLSB0aGlzLmFuaW0uZnJvbS5yZSkgKiB0LFxuICAgICAgICAgIGltOiB0aGlzLmFuaW0uZnJvbS5pbSArICh0aGlzLmFuaW0udG8uaW0gLSB0aGlzLmFuaW0uZnJvbS5pbSkgKiB0LFxuICAgICAgICB9O1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5hbmltLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5kaXNwbGF5VmVjdG9yID0geyAuLi50aGlzLmN1cnJlbnQgfTtcbiAgICAgICAgdGhpcy5hbmltID0gbnVsbDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kaXNwbGF5VmVjdG9yID0geyAuLi50aGlzLmN1cnJlbnQgfTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLnggKz0gcy52eCAqIGNsYW1wZWQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGNsYW1wZWQ7XG4gICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICBzLnZ5ICo9IDAuOTQ7XG4gICAgICBzLmxpZmUgLT0gY2xhbXBlZDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhcmNzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYXJjcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5hcmNzW2ldLmxpZmUgLT0gY2xhbXBlZDtcbiAgICAgIGlmICh0aGlzLmFyY3NbaV0ubGlmZSA8PSAwKSB0aGlzLmFyY3Muc3BsaWNlKGksIDEpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoe1xuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgbGV2ZWw6IHRoaXMubGV2ZWwsXG4gICAgICBkaXNwbGF5VmVjdG9yOiB0aGlzLmRpc3BsYXlWZWN0b3IsXG4gICAgICB0YXJnZXQ6IHRoaXMubGV2ZWwudGFyZ2V0LFxuICAgICAgYW5pbTogdGhpcy5hbmltLFxuICAgICAgaG92ZXJQcmV2aWV3OiB0aGlzLmhvdmVyUHJldmlldyxcbiAgICAgIHBhc3NlZEdhdGVzOiB0aGlzLnBhc3NlZEdhdGVzLFxuICAgICAgc3BhcmtzOiB0aGlzLnNwYXJrcyxcbiAgICAgIGFyY3M6IHRoaXMuYXJjcyxcbiAgICAgIHNoYWtlVGltZXI6IHRoaXMuc2hha2VUaW1lcixcbiAgICAgIG92ZXJsb2FkRmxhc2g6IHRoaXMub3ZlcmxvYWRGbGFzaCxcbiAgICAgIGludmVydEZsYXNoOiB0aGlzLmludmVydEZsYXNoLFxuICAgICAgc3VjY2Vzc0ZsYXNoOiB0aGlzLnN1Y2Nlc3NGbGFzaCxcbiAgICAgIGlzVGl0bGU6IHRoaXMuc2NyZWVuID09PSAndGl0bGUnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlYXNlT3V0Q3ViaWModDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gMSAtIE1hdGgucG93KDEgLSB0LCAzKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMudW5zdWJBdXRvU2F2ZT8uKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb21wbGV4Q29tcGFzc0dhbWUgfSBmcm9tICcuL2dhbWUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250cyBpZiBmb250IGxvYWRpbmcgdGhyb3dzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcycpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgQ29tcGxleENvbXBhc3NHYW1lKGNhbnZhcyk7XG4gIGF3YWl0IGdhbWUuaW5pdCgpO1xuXG4gIHdpbmRvdy5nYW1lID0gZ2FtZS5nZXRIYW5kbGUoKTtcblxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDA7XG4gICAgbGFzdFRpbWUgPSBub3c7XG4gICAgZ2FtZS51cGRhdGUoZHQpO1xuICAgIGdhbWUucmVuZGVyKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG59XG5cbmJvb3RzdHJhcCgpLmNhdGNoKChlcnIpID0+IHtcbiAgY29uc29sZS5lcnJvcignRmFpbGVkIHRvIGJvb3RzdHJhcCBDb21wbGV4IFBsYW5lIENvbXBhc3M6JywgZXJyKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQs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
