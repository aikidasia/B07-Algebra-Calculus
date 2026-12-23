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
  var OrbitalAudio = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "orbital_curve_align_muted"
      });
    }
    async init() {
      const res = await this.audio.load({
        bgm: "assets/audio/orbital_bgm.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getBus() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playCardApply(isInsideX) {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isInsideX ? "triangle" : "sine";
      const baseFreq = isInsideX ? 520 : 410;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.085);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.13);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    playCardRemove() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(250, now + 0.09);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.11);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    playMorphHum(closer) {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(closer ? 190 : 165, now);
      osc.frequency.exponentialRampToValueAtTime(closer ? 280 : 128, now + 0.18);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(closer ? 900 : 520, now);
      filter.Q.value = 3.5;
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.2);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.22);
    }
    playLockReady() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [587.33, 880, 1174.66];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t0 = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(8e-4, t0 + 0.36);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    }
    playTransmit() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.type = "sine";
      sweep.frequency.setValueAtTime(320, now);
      sweep.frequency.exponentialRampToValueAtTime(1280, now + 0.42);
      sweepGain.gain.setValueAtTime(1e-3, now);
      sweepGain.gain.linearRampToValueAtTime(0.14, now + 0.06);
      sweepGain.gain.exponentialRampToValueAtTime(8e-4, now + 0.46);
      sweep.connect(sweepGain);
      sweepGain.connect(out);
      sweep.start(now);
      sweep.stop(now + 0.48);
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t0 = now + 0.14 + idx * 0.06;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(0.11, t0 + 0.025);
        gain.gain.exponentialRampToValueAtTime(8e-4, t0 + 0.55);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.58);
      });
    }
    playError() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      [0, 0.11].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const t0 = now + offset;
        osc.frequency.setValueAtTime(155, t0);
        osc.frequency.linearRampToValueAtTime(125, t0 + 0.08);
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(0.11, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(8e-4, t0 + 0.09);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.1);
      });
    }
    playFinaleFanfare() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const arpeggio = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
      arpeggio.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? "triangle" : "sine";
        const t0 = now + i * 0.09;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(0.14, t0 + 0.03);
        gain.gain.exponentialRampToValueAtTime(8e-4, t0 + 0.9);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.95);
      });
    }
  };

  // src/levels.ts
  var IDENTITY_TRANSFORM = {
    hShift: 0,
    hFlip: 1,
    hScale: 1,
    vShift: 0,
    vFlip: 1,
    vScale: 1
  };
  function cloneTransform(t) {
    return { ...t };
  }
  function evalTransformed(baseFn, x, t) {
    const inside = t.hFlip * t.hScale * (x - t.hShift);
    const raw = baseFn.eval(inside);
    return t.vFlip * t.vScale * raw + t.vShift;
  }
  function formatNum(n) {
    if (Math.abs(n) < 1e-9) return "0";
    const rounded = Math.round(n * 100) / 100;
    if (Number.isInteger(rounded)) return String(rounded);
    return rounded.toFixed(2).replace(/\.?0+$/, "");
  }
  function formatFormula(t) {
    const b = t.hFlip * t.hScale;
    let innerX = "x";
    if (t.hShift > 0) {
      innerX = `x - ${formatNum(t.hShift)}`;
    } else if (t.hShift < 0) {
      innerX = `x + ${formatNum(Math.abs(t.hShift))}`;
    }
    let insideArg = innerX;
    if (b === -1) {
      insideArg = t.hShift !== 0 ? `-(${innerX})` : "-x";
    } else if (b !== 1) {
      const bStr = formatNum(b);
      insideArg = t.hShift !== 0 ? `${bStr}(${innerX})` : `${bStr}x`;
    }
    const a = t.vFlip * t.vScale;
    let prefix = "";
    if (a === -1) {
      prefix = "-";
    } else if (a !== 1) {
      prefix = `${formatNum(a)}\xB7`;
    }
    let suffix = "";
    if (t.vShift > 0) {
      suffix = ` + ${formatNum(t.vShift)}`;
    } else if (t.vShift < 0) {
      suffix = ` - ${formatNum(Math.abs(t.vShift))}`;
    }
    return `y = ${prefix}f(${insideArg})${suffix}`;
  }
  function applyCardToTransform(current, card) {
    const next = cloneTransform(current);
    let activated = true;
    switch (card.channel) {
      case "hShift":
        if (next.hShift === card.value) {
          next.hShift = 0;
          activated = false;
        } else {
          next.hShift = card.value;
        }
        break;
      case "hFlip":
        if (next.hFlip === card.value) {
          next.hFlip = 1;
          activated = false;
        } else {
          next.hFlip = card.value;
        }
        break;
      case "hScale":
        if (next.hScale === card.value) {
          next.hScale = 1;
          activated = false;
        } else {
          next.hScale = card.value;
        }
        break;
      case "vShift":
        if (next.vShift === card.value) {
          next.vShift = 0;
          activated = false;
        } else {
          next.vShift = card.value;
        }
        break;
      case "vFlip":
        if (next.vFlip === card.value) {
          next.vFlip = 1;
          activated = false;
        } else {
          next.vFlip = card.value;
        }
        break;
      case "vScale":
        if (next.vScale === card.value) {
          next.vScale = 1;
          activated = false;
        } else {
          next.vScale = card.value;
        }
        break;
    }
    return { next, activated };
  }
  function isCardActive(current, card) {
    switch (card.channel) {
      case "hShift":
        return current.hShift === card.value;
      case "hFlip":
        return current.hFlip === card.value;
      case "hScale":
        return current.hScale === card.value;
      case "vShift":
        return current.vShift === card.value;
      case "vFlip":
        return current.vFlip === card.value;
      case "vScale":
        return current.vScale === card.value;
    }
  }
  function evaluateAlignment(tier, current) {
    const rows = [];
    let matchedCount = 0;
    for (const x of tier.sampleX) {
      const baseY = tier.baseFn.eval(x);
      const ghostY = evalTransformed(tier.baseFn, x, current);
      const targetY = evalTransformed(tier.baseFn, x, tier.target);
      const diff = Math.abs(ghostY - targetY);
      const matched = diff < 0.05;
      if (matched) matchedCount++;
      rows.push({ x, baseY, ghostY, targetY, diff, matched });
    }
    const [xMin, xMax] = tier.xRange;
    const denseCount = 41;
    let denseSum = 0;
    for (let i = 0; i < denseCount; i++) {
      const x = xMin + (xMax - xMin) * i / (denseCount - 1);
      const ghostY = evalTransformed(tier.baseFn, x, current);
      const targetY = evalTransformed(tier.baseFn, x, tier.target);
      denseSum += Math.abs(ghostY - targetY);
    }
    const meanDeviation = denseSum / denseCount;
    const tableDeviation = rows.reduce((acc, r) => acc + r.diff, 0);
    const totalDeviation = Math.round((tableDeviation + meanDeviation * 2) / 1.5 * 100) / 100;
    const isAligned = totalDeviation <= tier.errorBudget && matchedCount === rows.length;
    let diagnostic = "Select Inside-X and Outside-Y cards to align the magenta curve onto cyan.";
    let diagnosticKind = "neutral";
    if (isAligned) {
      diagnostic = "SIGNAL LOCKED \u2014 0.00 deviation across all telemetry rows. Ready to transmit.";
      diagnosticKind = "locked";
    } else if (tier.target.hShift !== 0 && current.hShift !== 0 && Math.sign(current.hShift) === -Math.sign(tier.target.hShift)) {
      const dir = current.hShift > 0 ? "RIGHT" : "LEFT";
      const wantDir = tier.target.hShift > 0 ? "RIGHT" : "LEFT";
      const signHint = tier.target.hShift > 0 ? "f(x - h)" : "f(x + h)";
      diagnostic = `SIGN REVERSAL: Your inside-x shift moved the curve ${dir}. Use ${signHint} to shift ${wantDir}!`;
      diagnosticKind = "warn";
    } else if (tier.target.vShift !== 0 && current.vShift !== 0 && Math.sign(current.vShift) === -Math.sign(tier.target.vShift)) {
      const dir = current.vShift > 0 ? "UP" : "DOWN";
      const wantDir = tier.target.vShift > 0 ? "UP" : "DOWN";
      diagnostic = `VERTICAL SIGN: Outside-y shift moved the curve ${dir} instead of ${wantDir}.`;
      diagnosticKind = "warn";
    } else if (tier.target.hFlip === -1 && current.vFlip === -1 && tier.target.vFlip === 1) {
      diagnostic = "AXIS MISMATCH: -f(x) flips vertically (across x-axis). Try f(-x) to reflect horizontally!";
      diagnosticKind = "warn";
    } else if (tier.target.vFlip === -1 && current.hFlip === -1 && tier.target.hFlip === 1) {
      diagnostic = "AXIS MISMATCH: f(-x) flips horizontally (across y-axis). Try -f(x) to reflect vertically!";
      diagnosticKind = "warn";
    } else if (tier.target.hScale !== 1 && current.hScale !== 1 && current.hScale !== tier.target.hScale) {
      diagnostic = current.hScale > 1 ? "INSIDE-X SCALE: f(2x) compresses horizontally. Try f(0.5x) to stretch horizontally!" : "INSIDE-X SCALE: f(0.5x) stretches horizontally. Try f(2x) to compress horizontally!";
      diagnosticKind = "warn";
    } else if (matchedCount >= Math.ceil(rows.length * 0.6)) {
      diagnostic = `CONVERGING: ${matchedCount}/${rows.length} table rows locked. Fine-tune remaining axis.`;
      diagnosticKind = "good";
    } else if (current.hShift !== 0 || current.vShift !== 0 || current.hFlip !== 1 || current.vFlip !== 1 || current.hScale !== 1 || current.vScale !== 1) {
      diagnostic = `DEVIATION ${totalDeviation.toFixed(2)} \u2014 Compare Ghost y against Target g(x) in the table.`;
      diagnosticKind = "neutral";
    }
    return {
      rows,
      matchedCount,
      totalRows: rows.length,
      meanDeviation,
      totalDeviation,
      isAligned,
      diagnostic,
      diagnosticKind
    };
  }
  var FN_ABS_V = {
    id: "abs_v",
    name: "V-Signal",
    formulaText: "f(x) = |x| - 1",
    eval: (x) => Math.abs(x) - 1
  };
  var FN_ASYM_QUAD = {
    id: "asym_quad",
    name: "Asymmetric Arc",
    formulaText: "f(x) = 0.5x\xB2 + x",
    eval: (x) => 0.5 * x * x + x
  };
  var FN_ORBITAL_SINE = {
    id: "orbital_sine",
    name: "Orbital Wave",
    formulaText: "f(x) = 2\xB7sin(\u03C0x / 4)",
    eval: (x) => 2 * Math.sin(Math.PI * x / 4)
  };
  var FN_PARABOLA = {
    id: "parabola",
    name: "Dish Curve",
    formulaText: "f(x) = 0.5x\xB2",
    eval: (x) => 0.5 * x * x
  };
  var FN_ABS_PURE = {
    id: "abs_pure",
    name: "Beacon Ridge",
    formulaText: "f(x) = |x|",
    eval: (x) => Math.abs(x)
  };
  var TIERS = [
    {
      id: 1,
      sectorCode: "SEC-01 \xB7 DRIFT OFFSET",
      title: "Horizontal vs. Vertical Shifts",
      briefing: "Align the beacon vertex onto the cyan target. Watch why f(x - 3) shifts RIGHT while f(x) - 3 shifts DOWN.",
      baseFn: FN_ABS_V,
      target: {
        ...IDENTITY_TRANSFORM,
        hShift: 3,
        vShift: -2
      },
      sampleX: [-1, 0, 1, 3, 5],
      errorBudget: 0.15,
      xRange: [-6, 8],
      yRange: [-5, 6],
      cards: [
        { id: "t1_hx_m3", label: "f(x - 3)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: 3 },
        { id: "t1_hx_p3", label: "f(x + 3)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: -3 },
        { id: "t1_hx_m2", label: "f(x - 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: 2 },
        { id: "t1_hx_p2", label: "f(x + 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: -2 },
        { id: "t1_vy_m2", label: "f(x) - 2", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: -2 },
        { id: "t1_vy_p2", label: "f(x) + 2", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: 2 },
        { id: "t1_vy_m3", label: "f(x) - 3", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: -3 },
        { id: "t1_vy_p3", label: "f(x) + 3", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: 3 }
      ]
    },
    {
      id: 2,
      sectorCode: "SEC-02 \xB7 MIRROR POLARITY",
      title: "Horizontal vs. Vertical Reflections",
      briefing: "The asymmetric orbit flipped across the y-axis and rose. Distinguish inside f(-x) from outside -f(x).",
      baseFn: FN_ASYM_QUAD,
      target: {
        ...IDENTITY_TRANSFORM,
        hFlip: -1,
        vShift: 2
      },
      sampleX: [-2, -1, 0, 1, 2],
      errorBudget: 0.15,
      xRange: [-5, 5],
      yRange: [-4, 7],
      cards: [
        { id: "t2_hflip", label: "f(-x)", sublabel: "INSIDE-X", domain: "inside", channel: "hFlip", value: -1 },
        { id: "t2_hx_m2", label: "f(x - 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: 2 },
        { id: "t2_hx_p2", label: "f(x + 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: -2 },
        { id: "t2_vflip", label: "-f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vFlip", value: -1 },
        { id: "t2_vy_p2", label: "f(x) + 2", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: 2 },
        { id: "t2_vy_m2", label: "f(x) - 2", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: -2 }
      ]
    },
    {
      id: 3,
      sectorCode: "SEC-03 \xB7 HARMONIC GAIN",
      title: "Stretches & Compressions",
      briefing: "Match the carrier wave frequency and amplitude. Notice how f(2x) compresses horizontally while 2f(x) stretches vertically.",
      baseFn: FN_ORBITAL_SINE,
      target: {
        ...IDENTITY_TRANSFORM,
        hScale: 2,
        vScale: 2
      },
      sampleX: [-2, -1, 0, 1, 2],
      errorBudget: 0.15,
      xRange: [-5, 5],
      yRange: [-5, 5],
      cards: [
        { id: "t3_hs_2", label: "f(2x)", sublabel: "INSIDE-X", domain: "inside", channel: "hScale", value: 2 },
        { id: "t3_hs_half", label: "f(0.5x)", sublabel: "INSIDE-X", domain: "inside", channel: "hScale", value: 0.5 },
        { id: "t3_hflip", label: "f(-x)", sublabel: "INSIDE-X", domain: "inside", channel: "hFlip", value: -1 },
        { id: "t3_vs_2", label: "2f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vScale", value: 2 },
        { id: "t3_vs_half", label: "0.5f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vScale", value: 0.5 },
        { id: "t3_vflip", label: "-f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vFlip", value: -1 }
      ]
    },
    {
      id: 4,
      sectorCode: "SEC-04 \xB7 INVERTED DISH",
      title: "Combined Shift & Reflection",
      briefing: "Invert the parabolic dish and relocate its apex to (-2, 3). Verify every table row locks to green.",
      baseFn: FN_PARABOLA,
      target: {
        ...IDENTITY_TRANSFORM,
        hShift: -2,
        vFlip: -1,
        vShift: 3
      },
      sampleX: [-4, -3, -2, -1, 0],
      errorBudget: 0.15,
      xRange: [-6, 5],
      yRange: [-5, 6],
      cards: [
        { id: "t4_hx_p2", label: "f(x + 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: -2 },
        { id: "t4_hx_m2", label: "f(x - 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: 2 },
        { id: "t4_hflip", label: "f(-x)", sublabel: "INSIDE-X", domain: "inside", channel: "hFlip", value: -1 },
        { id: "t4_hx_p3", label: "f(x + 3)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: -3 },
        { id: "t4_vflip", label: "-f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vFlip", value: -1 },
        { id: "t4_vy_p3", label: "f(x) + 3", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: 3 },
        { id: "t4_vy_m3", label: "f(x) - 3", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: -3 },
        { id: "t4_vs_2", label: "2f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vScale", value: 2 }
      ]
    },
    {
      id: 5,
      sectorCode: "SEC-05 \xB7 WIDE APERTURE",
      title: "Damped Shift Calibration",
      briefing: "Flatten the beacon ridge vertically, shift it left by 3, and lower the baseline by 2 units.",
      baseFn: FN_ABS_PURE,
      target: {
        ...IDENTITY_TRANSFORM,
        hShift: -3,
        vScale: 0.5,
        vShift: -2
      },
      sampleX: [-5, -3, -1, 1, 3],
      errorBudget: 0.15,
      xRange: [-7, 5],
      yRange: [-4, 5],
      cards: [
        { id: "t5_hx_p3", label: "f(x + 3)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: -3 },
        { id: "t5_hx_m3", label: "f(x - 3)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: 3 },
        { id: "t5_hs_2", label: "f(2x)", sublabel: "INSIDE-X", domain: "inside", channel: "hScale", value: 2 },
        { id: "t5_hs_half", label: "f(0.5x)", sublabel: "INSIDE-X", domain: "inside", channel: "hScale", value: 0.5 },
        { id: "t5_vs_half", label: "0.5f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vScale", value: 0.5 },
        { id: "t5_vs_2", label: "2f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vScale", value: 2 },
        { id: "t5_vy_m2", label: "f(x) - 2", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: -2 },
        { id: "t5_vy_p2", label: "f(x) + 2", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: 2 }
      ]
    },
    {
      id: 6,
      sectorCode: "SEC-06 \xB7 FINAL LOCK-ON",
      title: "Full Orbital Calibration",
      briefing: "Final optical lock before Mission Control downlink! Combine reflection, stretch, and dual-axis shift.",
      baseFn: FN_ASYM_QUAD,
      target: {
        ...IDENTITY_TRANSFORM,
        hShift: 2,
        vFlip: -1,
        vScale: 2,
        vShift: 3
      },
      sampleX: [0, 1, 2, 3, 4],
      errorBudget: 0.15,
      xRange: [-4, 6],
      yRange: [-6, 6],
      cards: [
        { id: "t6_hx_m2", label: "f(x - 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: 2 },
        { id: "t6_hx_p2", label: "f(x + 2)", sublabel: "INSIDE-X", domain: "inside", channel: "hShift", value: -2 },
        { id: "t6_hflip", label: "f(-x)", sublabel: "INSIDE-X", domain: "inside", channel: "hFlip", value: -1 },
        { id: "t6_vflip", label: "-f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vFlip", value: -1 },
        { id: "t6_vs_2", label: "2f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vScale", value: 2 },
        { id: "t6_vs_half", label: "0.5f(x)", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vScale", value: 0.5 },
        { id: "t6_vy_p3", label: "f(x) + 3", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: 3 },
        { id: "t6_vy_m3", label: "f(x) - 3", sublabel: "OUTSIDE-Y", domain: "outside", channel: "vShift", value: -3 }
      ]
    }
  ];

  // src/graphRenderer.ts
  var BlueprintRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 420;
    dpr = 1;
    satelliteImg;
    satelliteImgReady = false;
    // Cached plot bounds for pointer hit-testing
    plotLeft = 48;
    plotTop = 28;
    plotWidth = 544;
    plotHeight = 356;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D context for blueprint canvas");
      }
      this.ctx = ctx;
      this.satelliteImg = new Image();
      this.satelliteImg.onload = () => {
        this.satelliteImgReady = true;
      };
      this.satelliteImg.src = "assets/images/satellite_capture.jpg";
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.round(rect.width);
      this.height = Math.round(rect.height);
      const targetW = Math.round(this.width * this.dpr);
      const targetH = Math.round(this.height * this.dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
    }
    screenToMathX(clientX, tier) {
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      if (px < this.plotLeft || px > this.plotLeft + this.plotWidth) return null;
      const [xMin, xMax] = tier.xRange;
      const t = (px - this.plotLeft) / this.plotWidth;
      return xMin + t * (xMax - xMin);
    }
    render(rc) {
      this.resize();
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (rc.screen === "title") {
        this.renderTitleBackdrop(ctx, rc.time);
      } else if (rc.screen === "finale") {
        this.renderFinaleScene(ctx, rc.time, rc.finaleProgress);
      } else {
        this.renderCoordinateGraph(ctx, rc);
      }
      ctx.restore();
    }
    renderTitleBackdrop(ctx, time) {
      const w = this.width;
      const h = this.height;
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      bg.addColorStop(0, "#0F1C36");
      bg.addColorStop(0.65, "#091020");
      bg.addColorStop(1, "#050912");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const step = 36;
      ctx.strokeStyle = "rgba(44, 110, 185, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = w / 2 % step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = h / 2 % step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      const cx = w * 0.5;
      const cy = h * 0.52;
      const maxR = Math.min(w, h) * 0.44;
      ctx.strokeStyle = "rgba(34, 230, 255, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * i / 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      const drawWave = (color, glow, phase, amp, freq, yOff, lineW) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.shadowColor = glow;
        ctx.shadowBlur = 16;
        ctx.lineWidth = lineW;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 4) {
          const nx = px / w * Math.PI * 4 * freq;
          const py = cy + yOff + Math.sin(nx + phase) * amp;
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      };
      const drift = Math.sin(time * 0.75) * 0.9;
      drawWave("#22E6FF", "rgba(34, 230, 255, 0.85)", time * 0.5, h * 0.14, 1, 0, 2.5);
      drawWave(
        "#FF2EDB",
        "rgba(255, 46, 219, 0.85)",
        time * 0.5 + drift,
        h * 0.14 * (0.9 + 0.12 * Math.cos(time * 0.6)),
        1,
        Math.sin(time * 0.45) * 18,
        2.5
      );
      const satAngle = time * 0.35;
      const sx = cx + Math.cos(satAngle) * maxR;
      const sy = cy + Math.sin(satAngle) * maxR * 0.45;
      ctx.save();
      ctx.fillStyle = "#22E6FF";
      ctx.shadowColor = "#22E6FF";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    renderCoordinateGraph(ctx, rc) {
      const { tier, displayTransform, alignment, showBaseFn, hoveredX, time, transmitProgress } = rc;
      const w = this.width;
      const h = this.height;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#081020");
      bg.addColorStop(1, "#060B16");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const padL = Math.max(36, Math.min(46, w * 0.08));
      const padR = 20;
      const padT = 22;
      const padB = Math.max(30, Math.min(38, h * 0.09));
      this.plotLeft = padL;
      this.plotTop = padT;
      this.plotWidth = Math.max(40, w - padL - padR);
      this.plotHeight = Math.max(40, h - padT - padB);
      const [xMin, xMax] = tier.xRange;
      const [yMin, yMax] = tier.yRange;
      const toPxX = (x) => this.plotLeft + (x - xMin) / (xMax - xMin) * this.plotWidth;
      const toPxY = (y) => this.plotTop + (yMax - y) / (yMax - yMin) * this.plotHeight;
      ctx.fillStyle = "rgba(10, 19, 36, 0.72)";
      ctx.fillRect(this.plotLeft, this.plotTop, this.plotWidth, this.plotHeight);
      ctx.save();
      ctx.beginPath();
      ctx.rect(this.plotLeft, this.plotTop, this.plotWidth, this.plotHeight);
      ctx.clip();
      ctx.strokeStyle = "rgba(42, 92, 160, 0.13)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = Math.ceil(xMin * 2) / 2; x <= xMax; x += 0.5) {
        if (Math.abs(x - Math.round(x)) < 0.01) continue;
        const px = Math.round(toPxX(x)) + 0.5;
        ctx.moveTo(px, this.plotTop);
        ctx.lineTo(px, this.plotTop + this.plotHeight);
      }
      for (let y = Math.ceil(yMin * 2) / 2; y <= yMax; y += 0.5) {
        if (Math.abs(y - Math.round(y)) < 0.01) continue;
        const py = Math.round(toPxY(y)) + 0.5;
        ctx.moveTo(this.plotLeft, py);
        ctx.lineTo(this.plotLeft + this.plotWidth, py);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 130, 212, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
        const px = Math.round(toPxX(x)) + 0.5;
        ctx.moveTo(px, this.plotTop);
        ctx.lineTo(px, this.plotTop + this.plotHeight);
      }
      for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
        const py = Math.round(toPxY(y)) + 0.5;
        ctx.moveTo(this.plotLeft, py);
        ctx.lineTo(this.plotLeft + this.plotWidth, py);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(130, 195, 255, 0.62)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (xMin <= 0 && xMax >= 0) {
        const ax = Math.round(toPxX(0)) + 0.5;
        ctx.moveTo(ax, this.plotTop);
        ctx.lineTo(ax, this.plotTop + this.plotHeight);
      }
      if (yMin <= 0 && yMax >= 0) {
        const ay = Math.round(toPxY(0)) + 0.5;
        ctx.moveTo(this.plotLeft, ay);
        ctx.lineTo(this.plotLeft + this.plotWidth, ay);
      }
      ctx.stroke();
      if (hoveredX !== null) {
        const hx = toPxX(hoveredX);
        ctx.save();
        ctx.strokeStyle = "rgba(34, 230, 255, 0.45)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(hx, this.plotTop);
        ctx.lineTo(hx, this.plotTop + this.plotHeight);
        ctx.stroke();
        ctx.restore();
      }
      const drawCurve = (fn, strokeStyle, lineWidth, glowColor, glowBlur, dash = []) => {
        ctx.save();
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        if (dash.length) ctx.setLineDash(dash);
        if (glowColor) {
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = glowBlur;
        }
        ctx.beginPath();
        const samples = Math.max(200, Math.round(this.plotWidth / 2));
        let started = false;
        for (let i = 0; i <= samples; i++) {
          const x = xMin + (xMax - xMin) * i / samples;
          const y = fn(x);
          if (!Number.isFinite(y) || y < yMin - 20 || y > yMax + 20) {
            started = false;
            continue;
          }
          const px = toPxX(x);
          const py = toPxY(y);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
        ctx.restore();
      };
      if (showBaseFn) {
        drawCurve(
          (x) => tier.baseFn.eval(x),
          "rgba(155, 186, 224, 0.42)",
          1.75,
          null,
          0,
          [6, 5]
        );
      }
      for (const row of alignment.rows) {
        const px = toPxX(row.x);
        const gy = evalTransformed(tier.baseFn, row.x, displayTransform);
        const pyGhost = toPxY(gy);
        const pyTarget = toPxY(row.targetY);
        if (Math.abs(pyGhost - pyTarget) > 2) {
          ctx.save();
          ctx.strokeStyle = "rgba(255, 130, 92, 0.55)";
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(px, pyGhost);
          ctx.lineTo(px, pyTarget);
          ctx.stroke();
          ctx.restore();
        }
      }
      drawCurve(
        (x) => evalTransformed(tier.baseFn, x, tier.target),
        "#22E6FF",
        3,
        "rgba(34, 230, 255, 0.85)",
        14
      );
      const ghostColor = alignment.isAligned ? "#2EFF9B" : "#FF2EDB";
      const ghostGlow = alignment.isAligned ? "rgba(46, 255, 155, 0.92)" : "rgba(255, 46, 219, 0.92)";
      drawCurve(
        (x) => evalTransformed(tier.baseFn, x, displayTransform),
        ghostColor,
        alignment.isAligned ? 3.6 : 3.1,
        ghostGlow,
        alignment.isAligned ? 18 : 15
      );
      const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);
      for (const row of alignment.rows) {
        const px = toPxX(row.x);
        const pyTarget = toPxY(row.targetY);
        const gy = evalTransformed(tier.baseFn, row.x, displayTransform);
        const pyGhost = toPxY(gy);
        const isHovered = hoveredX !== null && Math.abs(hoveredX - row.x) < 0.01;
        ctx.save();
        ctx.translate(px, pyTarget);
        ctx.rotate(Math.PI / 4);
        const dSize = isHovered ? 6.5 : 5;
        ctx.strokeStyle = row.matched ? "#2EFF9B" : "#22E6FF";
        ctx.lineWidth = isHovered ? 2.4 : 1.8;
        ctx.fillStyle = row.matched ? "rgba(46, 255, 155, 0.3)" : "rgba(7, 11, 20, 0.85)";
        ctx.fillRect(-dSize, -dSize, dSize * 2, dSize * 2);
        ctx.strokeRect(-dSize, -dSize, dSize * 2, dSize * 2);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = row.matched ? "#2EFF9B" : "#FF2EDB";
        ctx.shadowColor = row.matched ? "#2EFF9B" : "#FF2EDB";
        ctx.shadowBlur = isHovered ? 14 : 9;
        ctx.beginPath();
        ctx.arc(px, pyGhost, isHovered ? 5.2 : 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (row.matched) {
          ctx.save();
          ctx.strokeStyle = `rgba(46, 255, 155, ${0.35 + pulse * 0.45})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(px, pyTarget, 7.5 + pulse * 3.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (transmitProgress > 0) {
        const sweepX = this.plotLeft + transmitProgress * this.plotWidth;
        const grad = ctx.createLinearGradient(sweepX - 70, 0, sweepX + 12, 0);
        grad.addColorStop(0, "rgba(46, 255, 155, 0)");
        grad.addColorStop(0.85, "rgba(46, 255, 155, 0.35)");
        grad.addColorStop(1, "rgba(34, 230, 255, 0.85)");
        ctx.fillStyle = grad;
        ctx.fillRect(sweepX - 70, this.plotTop, 82, this.plotHeight);
        ctx.strokeStyle = "#E8FFFF";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sweepX, this.plotTop);
        ctx.lineTo(sweepX, this.plotTop + this.plotHeight);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = alignment.isAligned ? "rgba(46, 255, 155, 0.7)" : "rgba(56, 130, 212, 0.48)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(this.plotLeft, this.plotTop, this.plotWidth, this.plotHeight);
      ctx.fillStyle = "rgba(164, 202, 240, 0.82)";
      ctx.font = '11px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
        const px = toPxX(x);
        if (px < this.plotLeft + 8 || px > this.plotLeft + this.plotWidth - 8) continue;
        ctx.fillText(String(x), px, this.plotTop + this.plotHeight + 6);
      }
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
        const py = toPxY(y);
        if (py < this.plotTop + 8 || py > this.plotTop + this.plotHeight - 8) continue;
        ctx.fillText(String(y), this.plotLeft - 7, py);
      }
      ctx.fillStyle = "rgba(34, 230, 255, 0.85)";
      ctx.font = 'bold 12px "Space Mono", monospace';
      if (yMin <= 0 && yMax >= 0) {
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText("x", this.plotLeft + this.plotWidth - 6, toPxY(0) - 4);
      }
      if (xMin <= 0 && xMax >= 0) {
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText("y", toPxX(0) + 7, this.plotTop + 5);
      }
      const legendItems = [
        { color: "#22E6FF", label: "TARGET g(x)" },
        { color: alignment.isAligned ? "#2EFF9B" : "#FF2EDB", label: alignment.isAligned ? "LOCKED" : "GHOST y" }
      ];
      if (showBaseFn) {
        legendItems.push({ color: "rgba(155, 186, 224, 0.75)", label: `BASE ${tier.baseFn.formulaText}` });
      }
      ctx.font = '11px "Space Mono", monospace';
      let lx = this.plotLeft + this.plotWidth - 10;
      const ly = this.plotTop + 10;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let i = legendItems.length - 1; i >= 0; i--) {
        const item = legendItems[i];
        const tw = ctx.measureText(item.label).width;
        const pillW = tw + 22;
        const pillH = 20;
        const pillX = lx - pillW;
        ctx.fillStyle = "rgba(7, 13, 26, 0.84)";
        ctx.strokeStyle = "rgba(56, 130, 212, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(pillX, ly, pillW, pillH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(pillX + 9, ly + pillH / 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#DCEBFF";
        ctx.fillText(item.label, lx - 6, ly + pillH / 2 + 0.5);
        lx = pillX - 6;
      }
      if (hoveredX !== null) {
        const row = alignment.rows.find((r) => Math.abs(r.x - hoveredX) < 0.01);
        if (row) {
          const text = `x=${formatNum(row.x)}  Ghost:${formatNum(row.ghostY)}  Target:${formatNum(row.targetY)}`;
          ctx.font = 'bold 11px "Space Mono", monospace';
          const tw = ctx.measureText(text).width + 16;
          const bx = Math.min(
            Math.max(this.plotLeft + 8, toPxX(row.x) - tw / 2),
            this.plotLeft + this.plotWidth - tw - 8
          );
          const by = this.plotTop + this.plotHeight - 28;
          ctx.fillStyle = "rgba(7, 14, 28, 0.92)";
          ctx.strokeStyle = row.matched ? "#2EFF9B" : "#22E6FF";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(bx, by, tw, 22, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#F0FAFF";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(text, bx + tw / 2, by + 11.5);
        }
      }
    }
    renderFinaleScene(ctx, time, progress) {
      const w = this.width;
      const h = this.height;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#040812");
      bg.addColorStop(0.5, "#091428");
      bg.addColorStop(1, "#060D1C");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(42, 110, 185, 0.12)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const satX = w * 0.5;
      const satY = Math.max(32, h * 0.11);
      const frameW = Math.min(w * 0.78, h * 0.62 * (16 / 9));
      const frameH = frameW * (9 / 16);
      const frameX = (w - frameW) / 2;
      const frameY = Math.min(h - frameH - 18, satY + 46);
      const beamGrad = ctx.createLinearGradient(satX, satY + 12, satX, frameY + frameH * 0.5);
      beamGrad.addColorStop(0, "rgba(34, 230, 255, 0.42)");
      beamGrad.addColorStop(0.55, "rgba(46, 255, 155, 0.16)");
      beamGrad.addColorStop(1, "rgba(34, 230, 255, 0.03)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(satX - 10, satY + 12);
      ctx.lineTo(satX + 10, satY + 12);
      ctx.lineTo(frameX + frameW, frameY);
      ctx.lineTo(frameX, frameY);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 12; i++) {
        const t = (time * 0.8 + i / 12) % 1;
        const py = satY + 14 + t * (frameY - satY - 14);
        const spread = (i % 2 === 0 ? 1 : -1) * (i * 37 % 100) / 100;
        const halfW = 10 + t * (frameW * 0.45 - 10);
        const px = satX + spread * halfW;
        ctx.fillStyle = i % 3 === 0 ? "#FF2EDB" : "#22E6FF";
        ctx.fillRect(px - 2, py - 2, 4, 4);
      }
      ctx.save();
      ctx.translate(satX, satY);
      ctx.rotate(Math.sin(time * 1.1) * 0.04);
      ctx.fillStyle = "#0E3159";
      ctx.strokeStyle = "#22E6FF";
      ctx.lineWidth = 1.6;
      ctx.fillRect(-62, -9, 44, 18);
      ctx.strokeRect(-62, -9, 44, 18);
      ctx.fillRect(18, -9, 44, 18);
      ctx.strokeRect(18, -9, 44, 18);
      ctx.strokeStyle = "rgba(34, 230, 255, 0.4)";
      ctx.beginPath();
      for (let gx = -50; gx <= -28; gx += 11) {
        ctx.moveTo(gx, -9);
        ctx.lineTo(gx, 9);
      }
      for (let gx = 29; gx <= 51; gx += 11) {
        ctx.moveTo(gx, -9);
        ctx.lineTo(gx, 9);
      }
      ctx.stroke();
      ctx.fillStyle = "#182844";
      ctx.strokeStyle = "#E8FFFF";
      ctx.lineWidth = 1.8;
      ctx.fillRect(-14, -12, 28, 24);
      ctx.strokeRect(-14, -12, 28, 24);
      ctx.fillStyle = "#2EFF9B";
      ctx.shadowColor = "#2EFF9B";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 12, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = "#07101E";
      ctx.fillRect(frameX, frameY, frameW, frameH);
      const revealH = Math.min(1, progress) * frameH;
      if (this.satelliteImgReady) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.drawImage(this.satelliteImg, frameX, frameY, frameW, frameH);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(frameX, frameY, frameW, revealH);
        ctx.clip();
        ctx.drawImage(this.satelliteImg, frameX, frameY, frameW, frameH);
        ctx.restore();
      }
      if (progress < 0.995) {
        const scanY = frameY + revealH;
        ctx.strokeStyle = "#2EFF9B";
        ctx.shadowColor = "#2EFF9B";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(frameX, scanY);
        ctx.lineTo(frameX + frameW, scanY);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.strokeStyle = progress >= 0.995 ? "#2EFF9B" : "#22E6FF";
      ctx.lineWidth = 2;
      ctx.strokeRect(frameX, frameY, frameW, frameH);
      const pct = Math.round(Math.min(1, progress) * 100);
      const label = pct >= 100 ? "DOWNLINK COMPLETE \xB7 100% CLARITY \xB7 SECTOR ARCHIPELAGO-44N" : `DECODING ORBITAL STREAM \xB7 ${pct}%`;
      ctx.font = 'bold 11px "Space Mono", monospace';
      const lw = ctx.measureText(label).width + 18;
      ctx.fillStyle = "rgba(6, 12, 24, 0.85)";
      ctx.fillRect(frameX + 10, frameY + 10, lw, 22);
      ctx.strokeStyle = pct >= 100 ? "#2EFF9B" : "#22E6FF";
      ctx.lineWidth = 1;
      ctx.strokeRect(frameX + 10, frameY + 10, lw, 22);
      ctx.fillStyle = pct >= 100 ? "#2EFF9B" : "#22E6FF";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, frameX + 19, frameY + 21.5);
      ctx.restore();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestTierUnlocked: 0,
    bestScore: 0,
    completedTiers: []
  };
  var OrbitalCurveAlignGame = class {
    screen = "title";
    tierIndex = 0;
    score = 0;
    movesInTier = 0;
    currentTransform = cloneTransform(IDENTITY_TRANSFORM);
    displayTransform = cloneTransform(IDENTITY_TRANSFORM);
    alignment;
    showBaseFn = true;
    hoveredX = null;
    paused = false;
    time = 0;
    transmitProgress = 0;
    finaleProgress = 0;
    focusedCardIdx = 0;
    gamepadActive = false;
    prevGamepadButtons = [];
    prevGamepadAxisX = 0;
    saveData = structuredClone(DEFAULT_SAVE);
    audio = new OrbitalAudio();
    renderer;
    rafId = 0;
    lastTs = 0;
    // DOM elements
    titleOverlay;
    gameplayShell;
    finaleOverlay;
    graphCanvas;
    bgCanvas;
    finaleCanvas;
    bgRenderer;
    finaleRenderer;
    tierBadgeEl;
    tierTitleEl;
    tierBriefingEl;
    tierPipsEl;
    scoreEl;
    formulaDisplayEl;
    baseFnLabelEl;
    deviationValueEl;
    deviationBarEl;
    diagnosticEl;
    tableBodyEl;
    insideDeckEl;
    outsideDeckEl;
    transmitBtn;
    toggleBaseBtn;
    resetBtn;
    muteBtn;
    finaleScoreEl;
    finaleBestEl;
    constructor() {
      this.alignment = evaluateAlignment(this.getTier(), this.currentTransform);
    }
    getTier() {
      return TIERS[Math.max(0, Math.min(TIERS.length - 1, this.tierIndex))];
    }
    async init() {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      this.bindDom();
      this.renderer = new BlueprintRenderer(this.graphCanvas);
      this.bgRenderer = new BlueprintRenderer(this.bgCanvas);
      this.finaleRenderer = new BlueprintRenderer(this.finaleCanvas);
      await this.audio.init();
      this.updateMuteButton();
      try {
        const raw = await loadState("orbital_save_v1", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            schemaVersion: 1,
            highestTierUnlocked: Number.isFinite(raw.highestTierUnlocked) ? Math.max(0, Math.min(TIERS.length - 1, Number(raw.highestTierUnlocked))) : 0,
            bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Number(raw.bestScore)) : 0,
            completedTiers: Array.isArray(raw.completedTiers) ? raw.completedTiers : []
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      registerAutoSave(() => this.saveData, { intervalMs: 15e3, key: "orbital_save_v1" });
      this.attachEvents();
      this.exposeWindowHandle();
      this.renderAllUi();
      this.updateScreens();
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    bindDom() {
      this.titleOverlay = document.getElementById("title-overlay");
      this.gameplayShell = document.getElementById("gameplay-shell");
      this.finaleOverlay = document.getElementById("finale-overlay");
      this.bgCanvas = document.getElementById("title-bg-canvas");
      this.graphCanvas = document.getElementById("graph-canvas");
      this.finaleCanvas = document.getElementById("finale-canvas");
      this.tierBadgeEl = document.getElementById("tier-badge");
      this.tierTitleEl = document.getElementById("tier-title");
      this.tierBriefingEl = document.getElementById("tier-briefing");
      this.tierPipsEl = document.getElementById("tier-pips");
      this.scoreEl = document.getElementById("hud-score");
      this.formulaDisplayEl = document.getElementById("formula-display");
      this.baseFnLabelEl = document.getElementById("base-fn-label");
      this.deviationValueEl = document.getElementById("deviation-value");
      this.deviationBarEl = document.getElementById("deviation-bar-fill");
      this.diagnosticEl = document.getElementById("diagnostic-banner");
      this.tableBodyEl = document.getElementById("telemetry-table-body");
      this.insideDeckEl = document.getElementById("inside-deck");
      this.outsideDeckEl = document.getElementById("outside-deck");
      this.transmitBtn = document.getElementById("transmit-btn");
      this.toggleBaseBtn = document.getElementById("toggle-base-btn");
      this.resetBtn = document.getElementById("reset-btn");
      this.muteBtn = document.getElementById("mute-btn");
      this.finaleScoreEl = document.getElementById("finale-score");
      this.finaleBestEl = document.getElementById("finale-best");
    }
    attachEvents() {
      const startBtn = document.getElementById("start-btn");
      startBtn?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.startGame();
      });
      const replayBtn = document.getElementById("replay-btn");
      replayBtn?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.startGame();
      });
      const firstGesture = () => {
        this.audio.unlockAndStartBgm();
        window.removeEventListener("pointerdown", firstGesture);
      };
      window.addEventListener("pointerdown", firstGesture);
      this.transmitBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.tryTransmit();
      });
      this.toggleBaseBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.showBaseFn = !this.showBaseFn;
        this.toggleBaseBtn.classList.toggle("active", this.showBaseFn);
        this.toggleBaseBtn.textContent = this.showBaseFn ? "f(x): ON" : "f(x): OFF";
        this.audio.playCardApply(true);
      });
      this.resetBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.resetCurrentTransform();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.graphCanvas.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing") return;
        const tier = this.getTier();
        const mathX = this.renderer.screenToMathX(e.clientX, tier);
        if (mathX === null) {
          this.setHoveredX(null);
          return;
        }
        let bestX = null;
        let bestDist = 0.55;
        for (const sx of tier.sampleX) {
          const d = Math.abs(sx - mathX);
          if (d < bestDist) {
            bestDist = d;
            bestX = sx;
          }
        }
        this.setHoveredX(bestX);
      });
      this.graphCanvas.addEventListener("pointerleave", () => this.setHoveredX(null));
      const dropZones = [this.graphCanvas, this.formulaDisplayEl];
      for (const zone of dropZones) {
        zone.addEventListener("dragover", (e) => {
          e.preventDefault();
          zone.classList.add("drop-active");
        });
        zone.addEventListener("dragleave", () => {
          zone.classList.remove("drop-active");
        });
        zone.addEventListener("drop", (e) => {
          e.preventDefault();
          zone.classList.remove("drop-active");
          const cardId = e.dataTransfer?.getData("text/plain");
          if (cardId) {
            this.audio.unlockAndStartBgm();
            this.applyCardById(cardId);
          }
        });
      }
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key >= "1" && e.key <= "9") {
          const idx = Number(e.key) - 1;
          const card = this.getTier().cards[idx];
          if (card) {
            this.audio.unlockAndStartBgm();
            this.applyCardById(card.id);
          }
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          const tier = this.getTier();
          const card = tier.cards.find((c) => c.domain === "inside" && c.value > 0) ?? tier.cards[0];
          if (card) {
            this.audio.unlockAndStartBgm();
            this.applyCardById(card.id);
          }
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          const tier = this.getTier();
          const card = tier.cards.find((c) => c.domain === "inside" && c.value < 0) ?? tier.cards[0];
          if (card) {
            this.audio.unlockAndStartBgm();
            this.applyCardById(card.id);
          }
        } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          const tier = this.getTier();
          const card = tier.cards.find((c) => c.domain === "outside" && c.value > 0) ?? tier.cards[tier.cards.length - 1];
          if (card) {
            this.audio.unlockAndStartBgm();
            this.applyCardById(card.id);
          }
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          const tier = this.getTier();
          const card = tier.cards.find((c) => c.domain === "outside" && c.value < 0) ?? tier.cards[tier.cards.length - 1];
          if (card) {
            this.audio.unlockAndStartBgm();
            this.applyCardById(card.id);
          }
        } else if (e.key === "r" || e.key === "R") {
          this.resetCurrentTransform();
        } else if (e.key === "f" || e.key === "F") {
          this.toggleBaseBtn.click();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.tryTransmit();
        }
      });
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.bgRenderer.resize();
        this.finaleRenderer.resize();
      });
    }
    setHoveredX(x) {
      if (this.hoveredX === x) return;
      this.hoveredX = x;
      const rows = this.tableBodyEl.querySelectorAll("tr[data-x]");
      rows.forEach((tr) => {
        const rx = Number(tr.dataset.x);
        tr.classList.toggle("row-hover", x !== null && Math.abs(rx - x) < 0.01);
      });
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "SFX: MUTED" : "SFX: ON";
      this.muteBtn.classList.toggle("muted", muted);
    }
    startGame() {
      this.tierIndex = 0;
      this.score = 0;
      this.screen = "playing";
      this.finaleProgress = 0;
      this.loadTier(0);
      this.updateScreens();
      this.audio.playCardApply(true);
    }
    loadTier(index) {
      this.tierIndex = Math.max(0, Math.min(TIERS.length - 1, index));
      this.movesInTier = 0;
      this.transmitProgress = 0;
      this.focusedCardIdx = 0;
      this.currentTransform = cloneTransform(IDENTITY_TRANSFORM);
      this.displayTransform = cloneTransform(IDENTITY_TRANSFORM);
      this.alignment = evaluateAlignment(this.getTier(), this.currentTransform);
      this.renderAllUi();
    }
    resetCurrentTransform() {
      if (this.screen !== "playing") return;
      this.currentTransform = cloneTransform(IDENTITY_TRANSFORM);
      this.alignment = evaluateAlignment(this.getTier(), this.currentTransform);
      this.audio.playCardRemove();
      this.renderDynamicUi();
    }
    applyCardById(cardId) {
      if (this.screen !== "playing") return;
      const tier = this.getTier();
      const card = tier.cards.find((c) => c.id === cardId);
      if (!card) return;
      const prevDeviation = this.alignment.totalDeviation;
      const wasAligned = this.alignment.isAligned;
      const { next, activated } = applyCardToTransform(this.currentTransform, card);
      this.currentTransform = next;
      this.movesInTier++;
      this.alignment = evaluateAlignment(tier, this.currentTransform);
      if (activated) {
        this.audio.playCardApply(card.domain === "inside");
        if (this.alignment.isAligned && !wasAligned) {
          this.audio.playLockReady();
          navigator.vibrate?.(20);
        } else {
          this.audio.playMorphHum(this.alignment.totalDeviation < prevDeviation);
        }
      } else {
        this.audio.playCardRemove();
      }
      this.renderDynamicUi();
    }
    solveCurrentTier() {
      if (this.screen !== "playing") return;
      const tier = this.getTier();
      this.currentTransform = cloneTransform(tier.target);
      this.alignment = evaluateAlignment(tier, this.currentTransform);
      this.audio.playLockReady();
      this.renderDynamicUi();
    }
    tryTransmit() {
      if (this.screen !== "playing") return;
      if (!this.alignment.isAligned) {
        this.audio.playError();
        this.transmitBtn.classList.remove("shake");
        void this.transmitBtn.offsetWidth;
        this.transmitBtn.classList.add("shake");
        return;
      }
      this.screen = "transmitting";
      this.transmitProgress = 1e-3;
      this.audio.playTransmit();
      navigator.vibrate?.([15, 30, 25]);
      const tierBonus = Math.max(50, 250 - Math.max(0, this.movesInTier - 3) * 20);
      this.score += tierBonus;
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      if (!this.saveData.completedTiers.includes(this.getTier().id)) {
        this.saveData.completedTiers.push(this.getTier().id);
      }
      this.saveData.highestTierUnlocked = Math.max(
        this.saveData.highestTierUnlocked,
        Math.min(TIERS.length - 1, this.tierIndex + 1)
      );
      void saveState("orbital_save_v1", this.saveData);
      this.transmitBtn.textContent = "BEAMING TELEMETRY...";
      this.transmitBtn.disabled = true;
      this.scoreEl.textContent = String(this.score);
    }
    finishTransmit() {
      if (this.tierIndex + 1 < TIERS.length) {
        this.screen = "playing";
        this.loadTier(this.tierIndex + 1);
        this.updateScreens();
      } else {
        this.screen = "finale";
        this.finaleProgress = 0;
        this.finaleScoreEl.textContent = String(this.score);
        this.finaleBestEl.textContent = String(this.saveData.bestScore);
        this.updateScreens();
        this.audio.playFinaleFanfare();
      }
    }
    updateScreens() {
      this.titleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.gameplayShell.classList.toggle(
        "hidden",
        this.screen !== "playing" && this.screen !== "transmitting"
      );
      this.finaleOverlay.classList.toggle("hidden", this.screen !== "finale");
      this.renderer.resize();
      this.bgRenderer.resize();
      this.finaleRenderer.resize();
    }
    renderAllUi() {
      const tier = this.getTier();
      this.tierBadgeEl.textContent = `TIER ${tier.id}/${TIERS.length} \xB7 ${tier.sectorCode}`;
      this.tierTitleEl.textContent = tier.title;
      this.tierBriefingEl.textContent = tier.briefing;
      this.baseFnLabelEl.textContent = `Base ${tier.baseFn.formulaText}`;
      this.tierPipsEl.innerHTML = "";
      TIERS.forEach((t, idx) => {
        const pip = document.createElement("button");
        pip.type = "button";
        pip.className = "tier-pip";
        pip.title = `Tier ${t.id}: ${t.title}`;
        pip.textContent = String(t.id);
        if (idx === this.tierIndex) pip.classList.add("current");
        else if (idx < this.tierIndex || this.saveData.completedTiers.includes(t.id)) {
          pip.classList.add("done");
        }
        pip.addEventListener("click", () => {
          if (this.screen === "playing") {
            this.audio.unlockAndStartBgm();
            this.loadTier(idx);
          }
        });
        this.tierPipsEl.appendChild(pip);
      });
      this.buildCardDecks(tier);
      this.renderDynamicUi();
    }
    buildCardDecks(tier) {
      this.insideDeckEl.innerHTML = "";
      this.outsideDeckEl.innerHTML = "";
      tier.cards.forEach((card, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `transform-card ${card.domain === "inside" ? "card-inside" : "card-outside"}`;
        btn.dataset.cardId = card.id;
        btn.draggable = true;
        btn.innerHTML = `
        <span class="card-key">${idx + 1}</span>
        <span class="card-formula">${card.label}</span>
        <span class="card-tag">${card.sublabel}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.applyCardById(card.id);
        });
        btn.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("text/plain", card.id);
        });
        if (card.domain === "inside") {
          this.insideDeckEl.appendChild(btn);
        } else {
          this.outsideDeckEl.appendChild(btn);
        }
      });
    }
    renderDynamicUi() {
      const tier = this.getTier();
      const m = this.alignment;
      this.scoreEl.textContent = String(this.score);
      this.formulaDisplayEl.textContent = formatFormula(this.currentTransform);
      this.formulaDisplayEl.classList.toggle("locked", m.isAligned);
      this.deviationValueEl.textContent = m.isAligned ? "0.00 \xB7 LOCKED" : `${m.totalDeviation.toFixed(2)} / \u2264 ${tier.errorBudget.toFixed(2)}`;
      const accuracyPct = m.isAligned ? 100 : Math.max(4, Math.min(96, Math.round(100 / (1 + m.totalDeviation * 0.28))));
      this.deviationBarEl.style.width = `${accuracyPct}%`;
      this.deviationBarEl.classList.toggle("locked", m.isAligned);
      this.deviationBarEl.classList.toggle("warn", m.diagnosticKind === "warn");
      this.diagnosticEl.textContent = m.diagnostic;
      this.diagnosticEl.dataset.kind = m.diagnosticKind;
      this.tableBodyEl.innerHTML = "";
      for (const row of m.rows) {
        const tr = document.createElement("tr");
        tr.dataset.x = String(row.x);
        tr.className = row.matched ? "row-match" : "row-mismatch";
        if (this.hoveredX !== null && Math.abs(this.hoveredX - row.x) < 0.01) {
          tr.classList.add("row-hover");
        }
        tr.innerHTML = `
        <td class="col-x">${formatNum(row.x)}</td>
        <td class="col-base">${formatNum(row.baseY)}</td>
        <td class="col-ghost">${formatNum(row.ghostY)}</td>
        <td class="col-target">${formatNum(row.targetY)}</td>
        <td class="col-status">${row.matched ? "LOCK" : `\u0394${formatNum(row.diff)}`}</td>
      `;
        tr.addEventListener("pointerenter", () => this.setHoveredX(row.x));
        tr.addEventListener("pointerleave", () => this.setHoveredX(null));
        this.tableBodyEl.appendChild(tr);
      }
      const cards = document.querySelectorAll(".transform-card");
      cards.forEach((el, idx) => {
        const card = tier.cards.find((c) => c.id === el.dataset.cardId);
        if (!card) return;
        el.classList.toggle("active", isCardActive(this.currentTransform, card));
        el.classList.toggle("gamepad-focus", this.gamepadActive && idx === this.focusedCardIdx);
      });
      this.transmitBtn.disabled = false;
      this.transmitBtn.classList.toggle("ready", m.isAligned);
      this.transmitBtn.textContent = m.isAligned ? "LOCK-ON \xB7 TRANSMIT DATA" : `ALIGN CURVE (${m.matchedCount}/${m.totalRows} ROWS)`;
      this.syncWindowState();
    }
    pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => Boolean(pressed[idx] && !this.prevGamepadButtons[idx]);
      if (pressed.some(Boolean) || Math.abs(pad.axes[0] ?? 0) > 0.65) {
        this.gamepadActive = true;
      }
      if (this.screen === "title" && (justPressed(0) || justPressed(9))) {
        this.audio.unlockAndStartBgm();
        this.startGame();
      } else if (this.screen === "playing") {
        const tier = this.getTier();
        const axisX = pad.axes[0] ?? 0;
        const moveRight = justPressed(15) || axisX > 0.65 && this.prevGamepadAxisX <= 0.65;
        const moveLeft = justPressed(14) || axisX < -0.65 && this.prevGamepadAxisX >= -0.65;
        if (moveRight) {
          this.focusedCardIdx = (this.focusedCardIdx + 1) % tier.cards.length;
          this.renderDynamicUi();
        } else if (moveLeft) {
          this.focusedCardIdx = (this.focusedCardIdx - 1 + tier.cards.length) % tier.cards.length;
          this.renderDynamicUi();
        }
        if (justPressed(0)) {
          const card = tier.cards[this.focusedCardIdx];
          if (card) this.applyCardById(card.id);
        }
        if (justPressed(1)) {
          this.resetCurrentTransform();
        }
        if (justPressed(2) || justPressed(9)) {
          this.tryTransmit();
        }
        this.prevGamepadAxisX = axisX;
      }
      this.prevGamepadButtons = pressed;
    }
    step(dt) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      this.time += clampedDt;
      const alpha = 1 - Math.exp(-12 * clampedDt);
      this.displayTransform.hShift += (this.currentTransform.hShift - this.displayTransform.hShift) * alpha;
      this.displayTransform.hFlip = this.displayTransform.hFlip + (this.currentTransform.hFlip - this.displayTransform.hFlip) * alpha;
      this.displayTransform.hScale += (this.currentTransform.hScale - this.displayTransform.hScale) * alpha;
      this.displayTransform.vShift += (this.currentTransform.vShift - this.displayTransform.vShift) * alpha;
      this.displayTransform.vFlip = this.displayTransform.vFlip + (this.currentTransform.vFlip - this.displayTransform.vFlip) * alpha;
      this.displayTransform.vScale += (this.currentTransform.vScale - this.displayTransform.vScale) * alpha;
      if (this.screen === "transmitting") {
        this.transmitProgress += clampedDt * 1.15;
        if (this.transmitProgress >= 1) {
          this.transmitProgress = 1;
          this.finishTransmit();
        }
      } else if (this.screen === "finale") {
        this.finaleProgress = Math.min(1, this.finaleProgress + clampedDt * 0.38);
      }
      this.pollGamepad();
      this.draw();
      this.syncWindowState();
    }
    draw() {
      const rc = {
        screen: this.screen,
        tier: this.getTier(),
        displayTransform: this.displayTransform,
        alignment: this.alignment,
        showBaseFn: this.showBaseFn,
        hoveredX: this.hoveredX,
        time: this.time,
        transmitProgress: this.transmitProgress,
        finaleProgress: this.finaleProgress
      };
      if (this.screen === "title") {
        this.bgRenderer.render(rc);
      } else if (this.screen === "finale") {
        this.finaleRenderer.render(rc);
      } else {
        this.renderer.render(rc);
      }
    }
    loop = (ts) => {
      const dt = (ts - this.lastTs) / 1e3;
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    syncWindowState() {
      if (!window.game) return;
      const tier = this.getTier();
      window.game.state = {
        screen: this.screen,
        tierIndex: this.tierIndex,
        tierCount: TIERS.length,
        score: this.score,
        lives: 3,
        deviation: this.alignment.totalDeviation,
        errorBudget: tier.errorBudget,
        isAligned: this.alignment.isAligned,
        activeFormula: formatFormula(this.currentTransform),
        targetFormula: formatFormula(tier.target),
        player: {
          transform: cloneTransform(this.currentTransform),
          activeCardIds: tier.cards.filter((c) => isCardActive(this.currentTransform, c)).map((c) => c.id)
        }
      };
    }
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          tierIndex: this.tierIndex,
          tierCount: TIERS.length,
          score: this.score,
          lives: 3,
          deviation: this.alignment.totalDeviation,
          errorBudget: this.getTier().errorBudget,
          isAligned: this.alignment.isAligned,
          activeFormula: formatFormula(this.currentTransform),
          targetFormula: formatFormula(this.getTier().target),
          player: {
            transform: cloneTransform(this.currentTransform),
            activeCardIds: []
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTs = performance.now();
        },
        startGame: () => this.startGame(),
        applyCardById: (id) => this.applyCardById(id),
        solveCurrentTier: () => this.solveCurrentTier(),
        transmitTier: () => this.tryTransmit()
      };
    }
  };
  var app = new OrbitalCurveAlignGame();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9ncmFwaFJlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ29yYml0YWxfY3VydmVfYWxpZ25fbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL29yYml0YWxfYmdtLm1wMycsXG4gICAgfSk7XG4gICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICBwbGF5Q2FyZEFwcGx5KGlzSW5zaWRlWDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gQ3Jpc3AgbWVjaGFuaWNhbCByZWxheSBjbGljayArIGhhcm1vbmljIGNoaXJwXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IGlzSW5zaWRlWCA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgY29uc3QgYmFzZUZyZXEgPSBpc0luc2lkZVggPyA1MjAgOiA0MTA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAxLjQ1LCBub3cgKyAwLjA4NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIG5vdyArIDAuMDEyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIDAuMTMpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNCk7XG4gIH1cblxuICBwbGF5Q2FyZFJlbW92ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNTAsIG5vdyArIDAuMDkpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEzLCBub3cgKyAwLjAxKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIDAuMTEpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMik7XG4gIH1cblxuICBwbGF5TW9ycGhIdW0oY2xvc2VyOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGNsb3NlciA/IDE5MCA6IDE2NSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoY2xvc2VyID8gMjgwIDogMTI4LCBub3cgKyAwLjE4KTtcblxuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoY2xvc2VyID8gOTAwIDogNTIwLCBub3cpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMy41O1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA3NSwgbm93ICsgMC4wMyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBub3cgKyAwLjIpO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjIyKTtcbiAgfVxuXG4gIHBsYXlMb2NrUmVhZHkoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFs1ODcuMzMsIDg4MCwgMTE3NC42Nl07IC8vIEQ1LCBBNSwgRDYgY3J5c3RhbGxpbmUgbG9jayBjaG9yZFxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpICogMC4wNTU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQwKTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0MCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgdDAgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdDAgKyAwLjM2KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuMzgpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVRyYW5zbWl0KCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gQXNjZW5kaW5nIHRlbGVtZXRyeSBiZWFtICsgd2FybSBmaWZ0aCBjaG9yZFxuICAgIGNvbnN0IHN3ZWVwID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBzd2VlcEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHN3ZWVwLnR5cGUgPSAnc2luZSc7XG4gICAgc3dlZXAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMyMCwgbm93KTtcbiAgICBzd2VlcC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMjgwLCBub3cgKyAwLjQyKTtcbiAgICBzd2VlcEdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBzd2VlcEdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjA2KTtcbiAgICBzd2VlcEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgMC40Nik7XG4gICAgc3dlZXAuY29ubmVjdChzd2VlcEdhaW4pO1xuICAgIHN3ZWVwR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgc3dlZXAuc3RhcnQobm93KTtcbiAgICBzd2VlcC5zdG9wKG5vdyArIDAuNDgpO1xuXG4gICAgY29uc3QgY2hvcmQgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBjaG9yZC5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQwID0gbm93ICsgMC4xNCArIGlkeCAqIDAuMDY7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIHQwICsgMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCB0MCArIDAuNTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuNTgpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUVycm9yKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgWzAsIDAuMTFdLmZvckVhY2goKG9mZnNldCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBvZmZzZXQ7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE1NSwgdDApO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxMjUsIHQwICsgMC4wOCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCB0MCArIDAuMDEpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCB0MCArIDAuMDkpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuMSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5RmluYWxlRmFuZmFyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGFycGVnZ2lvID0gWzM5Mi4wLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5LCA5ODcuNzcsIDExNzQuNjZdO1xuICAgIGFycGVnZ2lvLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaSAlIDIgPT09IDAgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpICogMC4wOTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0MCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgdDAgKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdDAgKyAwLjkpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuOTUpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBBbGlnbm1lbnRNZXRyaWNzLFxuICBCYXNlRnVuY3Rpb25EZWYsXG4gIFRhYmxlUm93UmVzdWx0LFxuICBUaWVyQ29uZmlnLFxuICBUcmFuc2Zvcm1DYXJkLFxuICBUcmFuc2Zvcm1TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBJREVOVElUWV9UUkFOU0ZPUk06IFRyYW5zZm9ybVN0YXRlID0ge1xuICBoU2hpZnQ6IDAsXG4gIGhGbGlwOiAxLFxuICBoU2NhbGU6IDEsXG4gIHZTaGlmdDogMCxcbiAgdkZsaXA6IDEsXG4gIHZTY2FsZTogMSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBjbG9uZVRyYW5zZm9ybSh0OiBUcmFuc2Zvcm1TdGF0ZSk6IFRyYW5zZm9ybVN0YXRlIHtcbiAgcmV0dXJuIHsgLi4udCB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbFRyYW5zZm9ybWVkKFxuICBiYXNlRm46IEJhc2VGdW5jdGlvbkRlZixcbiAgeDogbnVtYmVyLFxuICB0OiBUcmFuc2Zvcm1TdGF0ZSxcbik6IG51bWJlciB7XG4gIGNvbnN0IGluc2lkZSA9IHQuaEZsaXAgKiB0LmhTY2FsZSAqICh4IC0gdC5oU2hpZnQpO1xuICBjb25zdCByYXcgPSBiYXNlRm4uZXZhbChpbnNpZGUpO1xuICByZXR1cm4gdC52RmxpcCAqIHQudlNjYWxlICogcmF3ICsgdC52U2hpZnQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXROdW0objogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKE1hdGguYWJzKG4pIDwgMWUtOSkgcmV0dXJuICcwJztcbiAgY29uc3Qgcm91bmRlZCA9IE1hdGgucm91bmQobiAqIDEwMCkgLyAxMDA7XG4gIGlmIChOdW1iZXIuaXNJbnRlZ2VyKHJvdW5kZWQpKSByZXR1cm4gU3RyaW5nKHJvdW5kZWQpO1xuICByZXR1cm4gcm91bmRlZC50b0ZpeGVkKDIpLnJlcGxhY2UoL1xcLj8wKyQvLCAnJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRGb3JtdWxhKHQ6IFRyYW5zZm9ybVN0YXRlKTogc3RyaW5nIHtcbiAgLy8gQnVpbGQgaW5zaWRlIGFyZ3VtZW50OiBiICogKHggLSBoKVxuICBjb25zdCBiID0gdC5oRmxpcCAqIHQuaFNjYWxlO1xuICBsZXQgaW5uZXJYID0gJ3gnO1xuICBpZiAodC5oU2hpZnQgPiAwKSB7XG4gICAgaW5uZXJYID0gYHggLSAke2Zvcm1hdE51bSh0LmhTaGlmdCl9YDtcbiAgfSBlbHNlIGlmICh0LmhTaGlmdCA8IDApIHtcbiAgICBpbm5lclggPSBgeCArICR7Zm9ybWF0TnVtKE1hdGguYWJzKHQuaFNoaWZ0KSl9YDtcbiAgfVxuXG4gIGxldCBpbnNpZGVBcmcgPSBpbm5lclg7XG4gIGlmIChiID09PSAtMSkge1xuICAgIGluc2lkZUFyZyA9IHQuaFNoaWZ0ICE9PSAwID8gYC0oJHtpbm5lclh9KWAgOiAnLXgnO1xuICB9IGVsc2UgaWYgKGIgIT09IDEpIHtcbiAgICBjb25zdCBiU3RyID0gZm9ybWF0TnVtKGIpO1xuICAgIGluc2lkZUFyZyA9IHQuaFNoaWZ0ICE9PSAwID8gYCR7YlN0cn0oJHtpbm5lclh9KWAgOiBgJHtiU3RyfXhgO1xuICB9XG5cbiAgLy8gQnVpbGQgb3V0c2lkZSBtdWx0aXBsaWVyOiBhXG4gIGNvbnN0IGEgPSB0LnZGbGlwICogdC52U2NhbGU7XG4gIGxldCBwcmVmaXggPSAnJztcbiAgaWYgKGEgPT09IC0xKSB7XG4gICAgcHJlZml4ID0gJy0nO1xuICB9IGVsc2UgaWYgKGEgIT09IDEpIHtcbiAgICBwcmVmaXggPSBgJHtmb3JtYXROdW0oYSl9XHUwMEI3YDtcbiAgfVxuXG4gIC8vIEJ1aWxkIG91dHNpZGUgc2hpZnQ6ICsga1xuICBsZXQgc3VmZml4ID0gJyc7XG4gIGlmICh0LnZTaGlmdCA+IDApIHtcbiAgICBzdWZmaXggPSBgICsgJHtmb3JtYXROdW0odC52U2hpZnQpfWA7XG4gIH0gZWxzZSBpZiAodC52U2hpZnQgPCAwKSB7XG4gICAgc3VmZml4ID0gYCAtICR7Zm9ybWF0TnVtKE1hdGguYWJzKHQudlNoaWZ0KSl9YDtcbiAgfVxuXG4gIHJldHVybiBgeSA9ICR7cHJlZml4fWYoJHtpbnNpZGVBcmd9KSR7c3VmZml4fWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseUNhcmRUb1RyYW5zZm9ybShcbiAgY3VycmVudDogVHJhbnNmb3JtU3RhdGUsXG4gIGNhcmQ6IFRyYW5zZm9ybUNhcmQsXG4pOiB7IG5leHQ6IFRyYW5zZm9ybVN0YXRlOyBhY3RpdmF0ZWQ6IGJvb2xlYW4gfSB7XG4gIGNvbnN0IG5leHQgPSBjbG9uZVRyYW5zZm9ybShjdXJyZW50KTtcbiAgbGV0IGFjdGl2YXRlZCA9IHRydWU7XG5cbiAgc3dpdGNoIChjYXJkLmNoYW5uZWwpIHtcbiAgICBjYXNlICdoU2hpZnQnOlxuICAgICAgaWYgKG5leHQuaFNoaWZ0ID09PSBjYXJkLnZhbHVlKSB7XG4gICAgICAgIG5leHQuaFNoaWZ0ID0gMDtcbiAgICAgICAgYWN0aXZhdGVkID0gZmFsc2U7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0LmhTaGlmdCA9IGNhcmQudmFsdWU7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICBjYXNlICdoRmxpcCc6XG4gICAgICBpZiAobmV4dC5oRmxpcCA9PT0gY2FyZC52YWx1ZSkge1xuICAgICAgICBuZXh0LmhGbGlwID0gMTtcbiAgICAgICAgYWN0aXZhdGVkID0gZmFsc2U7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0LmhGbGlwID0gY2FyZC52YWx1ZSBhcyAxIHwgLTE7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICBjYXNlICdoU2NhbGUnOlxuICAgICAgaWYgKG5leHQuaFNjYWxlID09PSBjYXJkLnZhbHVlKSB7XG4gICAgICAgIG5leHQuaFNjYWxlID0gMTtcbiAgICAgICAgYWN0aXZhdGVkID0gZmFsc2U7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0LmhTY2FsZSA9IGNhcmQudmFsdWU7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICBjYXNlICd2U2hpZnQnOlxuICAgICAgaWYgKG5leHQudlNoaWZ0ID09PSBjYXJkLnZhbHVlKSB7XG4gICAgICAgIG5leHQudlNoaWZ0ID0gMDtcbiAgICAgICAgYWN0aXZhdGVkID0gZmFsc2U7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0LnZTaGlmdCA9IGNhcmQudmFsdWU7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICBjYXNlICd2RmxpcCc6XG4gICAgICBpZiAobmV4dC52RmxpcCA9PT0gY2FyZC52YWx1ZSkge1xuICAgICAgICBuZXh0LnZGbGlwID0gMTtcbiAgICAgICAgYWN0aXZhdGVkID0gZmFsc2U7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0LnZGbGlwID0gY2FyZC52YWx1ZSBhcyAxIHwgLTE7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICBjYXNlICd2U2NhbGUnOlxuICAgICAgaWYgKG5leHQudlNjYWxlID09PSBjYXJkLnZhbHVlKSB7XG4gICAgICAgIG5leHQudlNjYWxlID0gMTtcbiAgICAgICAgYWN0aXZhdGVkID0gZmFsc2U7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0LnZTY2FsZSA9IGNhcmQudmFsdWU7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgfVxuXG4gIHJldHVybiB7IG5leHQsIGFjdGl2YXRlZCB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDYXJkQWN0aXZlKGN1cnJlbnQ6IFRyYW5zZm9ybVN0YXRlLCBjYXJkOiBUcmFuc2Zvcm1DYXJkKTogYm9vbGVhbiB7XG4gIHN3aXRjaCAoY2FyZC5jaGFubmVsKSB7XG4gICAgY2FzZSAnaFNoaWZ0JzpcbiAgICAgIHJldHVybiBjdXJyZW50LmhTaGlmdCA9PT0gY2FyZC52YWx1ZTtcbiAgICBjYXNlICdoRmxpcCc6XG4gICAgICByZXR1cm4gY3VycmVudC5oRmxpcCA9PT0gY2FyZC52YWx1ZTtcbiAgICBjYXNlICdoU2NhbGUnOlxuICAgICAgcmV0dXJuIGN1cnJlbnQuaFNjYWxlID09PSBjYXJkLnZhbHVlO1xuICAgIGNhc2UgJ3ZTaGlmdCc6XG4gICAgICByZXR1cm4gY3VycmVudC52U2hpZnQgPT09IGNhcmQudmFsdWU7XG4gICAgY2FzZSAndkZsaXAnOlxuICAgICAgcmV0dXJuIGN1cnJlbnQudkZsaXAgPT09IGNhcmQudmFsdWU7XG4gICAgY2FzZSAndlNjYWxlJzpcbiAgICAgIHJldHVybiBjdXJyZW50LnZTY2FsZSA9PT0gY2FyZC52YWx1ZTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVBbGlnbm1lbnQoXG4gIHRpZXI6IFRpZXJDb25maWcsXG4gIGN1cnJlbnQ6IFRyYW5zZm9ybVN0YXRlLFxuKTogQWxpZ25tZW50TWV0cmljcyB7XG4gIGNvbnN0IHJvd3M6IFRhYmxlUm93UmVzdWx0W10gPSBbXTtcbiAgbGV0IG1hdGNoZWRDb3VudCA9IDA7XG5cbiAgZm9yIChjb25zdCB4IG9mIHRpZXIuc2FtcGxlWCkge1xuICAgIGNvbnN0IGJhc2VZID0gdGllci5iYXNlRm4uZXZhbCh4KTtcbiAgICBjb25zdCBnaG9zdFkgPSBldmFsVHJhbnNmb3JtZWQodGllci5iYXNlRm4sIHgsIGN1cnJlbnQpO1xuICAgIGNvbnN0IHRhcmdldFkgPSBldmFsVHJhbnNmb3JtZWQodGllci5iYXNlRm4sIHgsIHRpZXIudGFyZ2V0KTtcbiAgICBjb25zdCBkaWZmID0gTWF0aC5hYnMoZ2hvc3RZIC0gdGFyZ2V0WSk7XG4gICAgY29uc3QgbWF0Y2hlZCA9IGRpZmYgPCAwLjA1O1xuICAgIGlmIChtYXRjaGVkKSBtYXRjaGVkQ291bnQrKztcbiAgICByb3dzLnB1c2goeyB4LCBiYXNlWSwgZ2hvc3RZLCB0YXJnZXRZLCBkaWZmLCBtYXRjaGVkIH0pO1xuICB9XG5cbiAgLy8gQWxzbyBzYW1wbGUgNDEgZGVuc2UgcG9pbnRzIGFjcm9zcyB0aGUgdmlzaWJsZSB4UmFuZ2Ugc28gY3VydmVzIG11c3QgdHJ1bHkgbWF0Y2hcbiAgY29uc3QgW3hNaW4sIHhNYXhdID0gdGllci54UmFuZ2U7XG4gIGNvbnN0IGRlbnNlQ291bnQgPSA0MTtcbiAgbGV0IGRlbnNlU3VtID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBkZW5zZUNvdW50OyBpKyspIHtcbiAgICBjb25zdCB4ID0geE1pbiArICgoeE1heCAtIHhNaW4pICogaSkgLyAoZGVuc2VDb3VudCAtIDEpO1xuICAgIGNvbnN0IGdob3N0WSA9IGV2YWxUcmFuc2Zvcm1lZCh0aWVyLmJhc2VGbiwgeCwgY3VycmVudCk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IGV2YWxUcmFuc2Zvcm1lZCh0aWVyLmJhc2VGbiwgeCwgdGllci50YXJnZXQpO1xuICAgIGRlbnNlU3VtICs9IE1hdGguYWJzKGdob3N0WSAtIHRhcmdldFkpO1xuICB9XG4gIGNvbnN0IG1lYW5EZXZpYXRpb24gPSBkZW5zZVN1bSAvIGRlbnNlQ291bnQ7XG4gIGNvbnN0IHRhYmxlRGV2aWF0aW9uID0gcm93cy5yZWR1Y2UoKGFjYywgcikgPT4gYWNjICsgci5kaWZmLCAwKTtcbiAgY29uc3QgdG90YWxEZXZpYXRpb24gPSBNYXRoLnJvdW5kKCgodGFibGVEZXZpYXRpb24gKyBtZWFuRGV2aWF0aW9uICogMikgLyAxLjUpICogMTAwKSAvIDEwMDtcbiAgY29uc3QgaXNBbGlnbmVkID0gdG90YWxEZXZpYXRpb24gPD0gdGllci5lcnJvckJ1ZGdldCAmJiBtYXRjaGVkQ291bnQgPT09IHJvd3MubGVuZ3RoO1xuXG4gIC8vIEdlbmVyYXRlIGhlbHBmdWwgZWR1Y2F0aW9uYWwgdGVsZW1ldHJ5IGRpYWdub3N0aWNcbiAgbGV0IGRpYWdub3N0aWMgPSAnU2VsZWN0IEluc2lkZS1YIGFuZCBPdXRzaWRlLVkgY2FyZHMgdG8gYWxpZ24gdGhlIG1hZ2VudGEgY3VydmUgb250byBjeWFuLic7XG4gIGxldCBkaWFnbm9zdGljS2luZDogQWxpZ25tZW50TWV0cmljc1snZGlhZ25vc3RpY0tpbmQnXSA9ICduZXV0cmFsJztcblxuICBpZiAoaXNBbGlnbmVkKSB7XG4gICAgZGlhZ25vc3RpYyA9ICdTSUdOQUwgTE9DS0VEIFx1MjAxNCAwLjAwIGRldmlhdGlvbiBhY3Jvc3MgYWxsIHRlbGVtZXRyeSByb3dzLiBSZWFkeSB0byB0cmFuc21pdC4nO1xuICAgIGRpYWdub3N0aWNLaW5kID0gJ2xvY2tlZCc7XG4gIH0gZWxzZSBpZiAoXG4gICAgdGllci50YXJnZXQuaFNoaWZ0ICE9PSAwICYmXG4gICAgY3VycmVudC5oU2hpZnQgIT09IDAgJiZcbiAgICBNYXRoLnNpZ24oY3VycmVudC5oU2hpZnQpID09PSAtTWF0aC5zaWduKHRpZXIudGFyZ2V0LmhTaGlmdClcbiAgKSB7XG4gICAgY29uc3QgZGlyID0gY3VycmVudC5oU2hpZnQgPiAwID8gJ1JJR0hUJyA6ICdMRUZUJztcbiAgICBjb25zdCB3YW50RGlyID0gdGllci50YXJnZXQuaFNoaWZ0ID4gMCA/ICdSSUdIVCcgOiAnTEVGVCc7XG4gICAgY29uc3Qgc2lnbkhpbnQgPSB0aWVyLnRhcmdldC5oU2hpZnQgPiAwID8gJ2YoeCAtIGgpJyA6ICdmKHggKyBoKSc7XG4gICAgZGlhZ25vc3RpYyA9IGBTSUdOIFJFVkVSU0FMOiBZb3VyIGluc2lkZS14IHNoaWZ0IG1vdmVkIHRoZSBjdXJ2ZSAke2Rpcn0uIFVzZSAke3NpZ25IaW50fSB0byBzaGlmdCAke3dhbnREaXJ9IWA7XG4gICAgZGlhZ25vc3RpY0tpbmQgPSAnd2Fybic7XG4gIH0gZWxzZSBpZiAoXG4gICAgdGllci50YXJnZXQudlNoaWZ0ICE9PSAwICYmXG4gICAgY3VycmVudC52U2hpZnQgIT09IDAgJiZcbiAgICBNYXRoLnNpZ24oY3VycmVudC52U2hpZnQpID09PSAtTWF0aC5zaWduKHRpZXIudGFyZ2V0LnZTaGlmdClcbiAgKSB7XG4gICAgY29uc3QgZGlyID0gY3VycmVudC52U2hpZnQgPiAwID8gJ1VQJyA6ICdET1dOJztcbiAgICBjb25zdCB3YW50RGlyID0gdGllci50YXJnZXQudlNoaWZ0ID4gMCA/ICdVUCcgOiAnRE9XTic7XG4gICAgZGlhZ25vc3RpYyA9IGBWRVJUSUNBTCBTSUdOOiBPdXRzaWRlLXkgc2hpZnQgbW92ZWQgdGhlIGN1cnZlICR7ZGlyfSBpbnN0ZWFkIG9mICR7d2FudERpcn0uYDtcbiAgICBkaWFnbm9zdGljS2luZCA9ICd3YXJuJztcbiAgfSBlbHNlIGlmIChcbiAgICB0aWVyLnRhcmdldC5oRmxpcCA9PT0gLTEgJiZcbiAgICBjdXJyZW50LnZGbGlwID09PSAtMSAmJlxuICAgIHRpZXIudGFyZ2V0LnZGbGlwID09PSAxXG4gICkge1xuICAgIGRpYWdub3N0aWMgPSAnQVhJUyBNSVNNQVRDSDogLWYoeCkgZmxpcHMgdmVydGljYWxseSAoYWNyb3NzIHgtYXhpcykuIFRyeSBmKC14KSB0byByZWZsZWN0IGhvcml6b250YWxseSEnO1xuICAgIGRpYWdub3N0aWNLaW5kID0gJ3dhcm4nO1xuICB9IGVsc2UgaWYgKFxuICAgIHRpZXIudGFyZ2V0LnZGbGlwID09PSAtMSAmJlxuICAgIGN1cnJlbnQuaEZsaXAgPT09IC0xICYmXG4gICAgdGllci50YXJnZXQuaEZsaXAgPT09IDFcbiAgKSB7XG4gICAgZGlhZ25vc3RpYyA9ICdBWElTIE1JU01BVENIOiBmKC14KSBmbGlwcyBob3Jpem9udGFsbHkgKGFjcm9zcyB5LWF4aXMpLiBUcnkgLWYoeCkgdG8gcmVmbGVjdCB2ZXJ0aWNhbGx5ISc7XG4gICAgZGlhZ25vc3RpY0tpbmQgPSAnd2Fybic7XG4gIH0gZWxzZSBpZiAoXG4gICAgdGllci50YXJnZXQuaFNjYWxlICE9PSAxICYmXG4gICAgY3VycmVudC5oU2NhbGUgIT09IDEgJiZcbiAgICBjdXJyZW50LmhTY2FsZSAhPT0gdGllci50YXJnZXQuaFNjYWxlXG4gICkge1xuICAgIGRpYWdub3N0aWMgPVxuICAgICAgY3VycmVudC5oU2NhbGUgPiAxXG4gICAgICAgID8gJ0lOU0lERS1YIFNDQUxFOiBmKDJ4KSBjb21wcmVzc2VzIGhvcml6b250YWxseS4gVHJ5IGYoMC41eCkgdG8gc3RyZXRjaCBob3Jpem9udGFsbHkhJ1xuICAgICAgICA6ICdJTlNJREUtWCBTQ0FMRTogZigwLjV4KSBzdHJldGNoZXMgaG9yaXpvbnRhbGx5LiBUcnkgZigyeCkgdG8gY29tcHJlc3MgaG9yaXpvbnRhbGx5ISc7XG4gICAgZGlhZ25vc3RpY0tpbmQgPSAnd2Fybic7XG4gIH0gZWxzZSBpZiAobWF0Y2hlZENvdW50ID49IE1hdGguY2VpbChyb3dzLmxlbmd0aCAqIDAuNikpIHtcbiAgICBkaWFnbm9zdGljID0gYENPTlZFUkdJTkc6ICR7bWF0Y2hlZENvdW50fS8ke3Jvd3MubGVuZ3RofSB0YWJsZSByb3dzIGxvY2tlZC4gRmluZS10dW5lIHJlbWFpbmluZyBheGlzLmA7XG4gICAgZGlhZ25vc3RpY0tpbmQgPSAnZ29vZCc7XG4gIH0gZWxzZSBpZiAoXG4gICAgY3VycmVudC5oU2hpZnQgIT09IDAgfHxcbiAgICBjdXJyZW50LnZTaGlmdCAhPT0gMCB8fFxuICAgIGN1cnJlbnQuaEZsaXAgIT09IDEgfHxcbiAgICBjdXJyZW50LnZGbGlwICE9PSAxIHx8XG4gICAgY3VycmVudC5oU2NhbGUgIT09IDEgfHxcbiAgICBjdXJyZW50LnZTY2FsZSAhPT0gMVxuICApIHtcbiAgICBkaWFnbm9zdGljID0gYERFVklBVElPTiAke3RvdGFsRGV2aWF0aW9uLnRvRml4ZWQoMil9IFx1MjAxNCBDb21wYXJlIEdob3N0IHkgYWdhaW5zdCBUYXJnZXQgZyh4KSBpbiB0aGUgdGFibGUuYDtcbiAgICBkaWFnbm9zdGljS2luZCA9ICduZXV0cmFsJztcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcm93cyxcbiAgICBtYXRjaGVkQ291bnQsXG4gICAgdG90YWxSb3dzOiByb3dzLmxlbmd0aCxcbiAgICBtZWFuRGV2aWF0aW9uLFxuICAgIHRvdGFsRGV2aWF0aW9uLFxuICAgIGlzQWxpZ25lZCxcbiAgICBkaWFnbm9zdGljLFxuICAgIGRpYWdub3N0aWNLaW5kLFxuICB9O1xufVxuXG4vLyBCYXNlIGZ1bmN0aW9ucyBjaG9zZW4gZm9yIGNyaXNwIHJlYWRhYmlsaXR5IGFuZCB1bm1pc3Rha2FibGUgYXN5bW1ldHJ5IHdoZXJlIG5lZWRlZFxuY29uc3QgRk5fQUJTX1Y6IEJhc2VGdW5jdGlvbkRlZiA9IHtcbiAgaWQ6ICdhYnNfdicsXG4gIG5hbWU6ICdWLVNpZ25hbCcsXG4gIGZvcm11bGFUZXh0OiAnZih4KSA9IHx4fCAtIDEnLFxuICBldmFsOiAoeCkgPT4gTWF0aC5hYnMoeCkgLSAxLFxufTtcblxuY29uc3QgRk5fQVNZTV9RVUFEOiBCYXNlRnVuY3Rpb25EZWYgPSB7XG4gIGlkOiAnYXN5bV9xdWFkJyxcbiAgbmFtZTogJ0FzeW1tZXRyaWMgQXJjJyxcbiAgZm9ybXVsYVRleHQ6ICdmKHgpID0gMC41eFx1MDBCMiArIHgnLFxuICBldmFsOiAoeCkgPT4gMC41ICogeCAqIHggKyB4LFxufTtcblxuY29uc3QgRk5fT1JCSVRBTF9TSU5FOiBCYXNlRnVuY3Rpb25EZWYgPSB7XG4gIGlkOiAnb3JiaXRhbF9zaW5lJyxcbiAgbmFtZTogJ09yYml0YWwgV2F2ZScsXG4gIGZvcm11bGFUZXh0OiAnZih4KSA9IDJcdTAwQjdzaW4oXHUwM0MweCAvIDQpJyxcbiAgZXZhbDogKHgpID0+IDIgKiBNYXRoLnNpbigoTWF0aC5QSSAqIHgpIC8gNCksXG59O1xuXG5jb25zdCBGTl9QQVJBQk9MQTogQmFzZUZ1bmN0aW9uRGVmID0ge1xuICBpZDogJ3BhcmFib2xhJyxcbiAgbmFtZTogJ0Rpc2ggQ3VydmUnLFxuICBmb3JtdWxhVGV4dDogJ2YoeCkgPSAwLjV4XHUwMEIyJyxcbiAgZXZhbDogKHgpID0+IDAuNSAqIHggKiB4LFxufTtcblxuY29uc3QgRk5fQUJTX1BVUkU6IEJhc2VGdW5jdGlvbkRlZiA9IHtcbiAgaWQ6ICdhYnNfcHVyZScsXG4gIG5hbWU6ICdCZWFjb24gUmlkZ2UnLFxuICBmb3JtdWxhVGV4dDogJ2YoeCkgPSB8eHwnLFxuICBldmFsOiAoeCkgPT4gTWF0aC5hYnMoeCksXG59O1xuXG5leHBvcnQgY29uc3QgVElFUlM6IFRpZXJDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHNlY3RvckNvZGU6ICdTRUMtMDEgXHUwMEI3IERSSUZUIE9GRlNFVCcsXG4gICAgdGl0bGU6ICdIb3Jpem9udGFsIHZzLiBWZXJ0aWNhbCBTaGlmdHMnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0FsaWduIHRoZSBiZWFjb24gdmVydGV4IG9udG8gdGhlIGN5YW4gdGFyZ2V0LiBXYXRjaCB3aHkgZih4IC0gMykgc2hpZnRzIFJJR0hUIHdoaWxlIGYoeCkgLSAzIHNoaWZ0cyBET1dOLicsXG4gICAgYmFzZUZuOiBGTl9BQlNfVixcbiAgICB0YXJnZXQ6IHtcbiAgICAgIC4uLklERU5USVRZX1RSQU5TRk9STSxcbiAgICAgIGhTaGlmdDogMyxcbiAgICAgIHZTaGlmdDogLTIsXG4gICAgfSxcbiAgICBzYW1wbGVYOiBbLTEsIDAsIDEsIDMsIDVdLFxuICAgIGVycm9yQnVkZ2V0OiAwLjE1LFxuICAgIHhSYW5nZTogWy02LCA4XSxcbiAgICB5UmFuZ2U6IFstNSwgNl0sXG4gICAgY2FyZHM6IFtcbiAgICAgIHsgaWQ6ICd0MV9oeF9tMycsIGxhYmVsOiAnZih4IC0gMyknLCBzdWJsYWJlbDogJ0lOU0lERS1YJywgZG9tYWluOiAnaW5zaWRlJywgY2hhbm5lbDogJ2hTaGlmdCcsIHZhbHVlOiAzIH0sXG4gICAgICB7IGlkOiAndDFfaHhfcDMnLCBsYWJlbDogJ2YoeCArIDMpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2hpZnQnLCB2YWx1ZTogLTMgfSxcbiAgICAgIHsgaWQ6ICd0MV9oeF9tMicsIGxhYmVsOiAnZih4IC0gMiknLCBzdWJsYWJlbDogJ0lOU0lERS1YJywgZG9tYWluOiAnaW5zaWRlJywgY2hhbm5lbDogJ2hTaGlmdCcsIHZhbHVlOiAyIH0sXG4gICAgICB7IGlkOiAndDFfaHhfcDInLCBsYWJlbDogJ2YoeCArIDIpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2hpZnQnLCB2YWx1ZTogLTIgfSxcbiAgICAgIHsgaWQ6ICd0MV92eV9tMicsIGxhYmVsOiAnZih4KSAtIDInLCBzdWJsYWJlbDogJ09VVFNJREUtWScsIGRvbWFpbjogJ291dHNpZGUnLCBjaGFubmVsOiAndlNoaWZ0JywgdmFsdWU6IC0yIH0sXG4gICAgICB7IGlkOiAndDFfdnlfcDInLCBsYWJlbDogJ2YoeCkgKyAyJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTaGlmdCcsIHZhbHVlOiAyIH0sXG4gICAgICB7IGlkOiAndDFfdnlfbTMnLCBsYWJlbDogJ2YoeCkgLSAzJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTaGlmdCcsIHZhbHVlOiAtMyB9LFxuICAgICAgeyBpZDogJ3QxX3Z5X3AzJywgbGFiZWw6ICdmKHgpICsgMycsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2U2hpZnQnLCB2YWx1ZTogMyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBzZWN0b3JDb2RlOiAnU0VDLTAyIFx1MDBCNyBNSVJST1IgUE9MQVJJVFknLFxuICAgIHRpdGxlOiAnSG9yaXpvbnRhbCB2cy4gVmVydGljYWwgUmVmbGVjdGlvbnMnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ1RoZSBhc3ltbWV0cmljIG9yYml0IGZsaXBwZWQgYWNyb3NzIHRoZSB5LWF4aXMgYW5kIHJvc2UuIERpc3Rpbmd1aXNoIGluc2lkZSBmKC14KSBmcm9tIG91dHNpZGUgLWYoeCkuJyxcbiAgICBiYXNlRm46IEZOX0FTWU1fUVVBRCxcbiAgICB0YXJnZXQ6IHtcbiAgICAgIC4uLklERU5USVRZX1RSQU5TRk9STSxcbiAgICAgIGhGbGlwOiAtMSxcbiAgICAgIHZTaGlmdDogMixcbiAgICB9LFxuICAgIHNhbXBsZVg6IFstMiwgLTEsIDAsIDEsIDJdLFxuICAgIGVycm9yQnVkZ2V0OiAwLjE1LFxuICAgIHhSYW5nZTogWy01LCA1XSxcbiAgICB5UmFuZ2U6IFstNCwgN10sXG4gICAgY2FyZHM6IFtcbiAgICAgIHsgaWQ6ICd0Ml9oZmxpcCcsIGxhYmVsOiAnZigteCknLCBzdWJsYWJlbDogJ0lOU0lERS1YJywgZG9tYWluOiAnaW5zaWRlJywgY2hhbm5lbDogJ2hGbGlwJywgdmFsdWU6IC0xIH0sXG4gICAgICB7IGlkOiAndDJfaHhfbTInLCBsYWJlbDogJ2YoeCAtIDIpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2hpZnQnLCB2YWx1ZTogMiB9LFxuICAgICAgeyBpZDogJ3QyX2h4X3AyJywgbGFiZWw6ICdmKHggKyAyKScsIHN1YmxhYmVsOiAnSU5TSURFLVgnLCBkb21haW46ICdpbnNpZGUnLCBjaGFubmVsOiAnaFNoaWZ0JywgdmFsdWU6IC0yIH0sXG4gICAgICB7IGlkOiAndDJfdmZsaXAnLCBsYWJlbDogJy1mKHgpJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZGbGlwJywgdmFsdWU6IC0xIH0sXG4gICAgICB7IGlkOiAndDJfdnlfcDInLCBsYWJlbDogJ2YoeCkgKyAyJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTaGlmdCcsIHZhbHVlOiAyIH0sXG4gICAgICB7IGlkOiAndDJfdnlfbTInLCBsYWJlbDogJ2YoeCkgLSAyJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTaGlmdCcsIHZhbHVlOiAtMiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBzZWN0b3JDb2RlOiAnU0VDLTAzIFx1MDBCNyBIQVJNT05JQyBHQUlOJyxcbiAgICB0aXRsZTogJ1N0cmV0Y2hlcyAmIENvbXByZXNzaW9ucycsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnTWF0Y2ggdGhlIGNhcnJpZXIgd2F2ZSBmcmVxdWVuY3kgYW5kIGFtcGxpdHVkZS4gTm90aWNlIGhvdyBmKDJ4KSBjb21wcmVzc2VzIGhvcml6b250YWxseSB3aGlsZSAyZih4KSBzdHJldGNoZXMgdmVydGljYWxseS4nLFxuICAgIGJhc2VGbjogRk5fT1JCSVRBTF9TSU5FLFxuICAgIHRhcmdldDoge1xuICAgICAgLi4uSURFTlRJVFlfVFJBTlNGT1JNLFxuICAgICAgaFNjYWxlOiAyLFxuICAgICAgdlNjYWxlOiAyLFxuICAgIH0sXG4gICAgc2FtcGxlWDogWy0yLCAtMSwgMCwgMSwgMl0sXG4gICAgZXJyb3JCdWRnZXQ6IDAuMTUsXG4gICAgeFJhbmdlOiBbLTUsIDVdLFxuICAgIHlSYW5nZTogWy01LCA1XSxcbiAgICBjYXJkczogW1xuICAgICAgeyBpZDogJ3QzX2hzXzInLCBsYWJlbDogJ2YoMngpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2NhbGUnLCB2YWx1ZTogMiB9LFxuICAgICAgeyBpZDogJ3QzX2hzX2hhbGYnLCBsYWJlbDogJ2YoMC41eCknLCBzdWJsYWJlbDogJ0lOU0lERS1YJywgZG9tYWluOiAnaW5zaWRlJywgY2hhbm5lbDogJ2hTY2FsZScsIHZhbHVlOiAwLjUgfSxcbiAgICAgIHsgaWQ6ICd0M19oZmxpcCcsIGxhYmVsOiAnZigteCknLCBzdWJsYWJlbDogJ0lOU0lERS1YJywgZG9tYWluOiAnaW5zaWRlJywgY2hhbm5lbDogJ2hGbGlwJywgdmFsdWU6IC0xIH0sXG4gICAgICB7IGlkOiAndDNfdnNfMicsIGxhYmVsOiAnMmYoeCknLCBzdWJsYWJlbDogJ09VVFNJREUtWScsIGRvbWFpbjogJ291dHNpZGUnLCBjaGFubmVsOiAndlNjYWxlJywgdmFsdWU6IDIgfSxcbiAgICAgIHsgaWQ6ICd0M192c19oYWxmJywgbGFiZWw6ICcwLjVmKHgpJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTY2FsZScsIHZhbHVlOiAwLjUgfSxcbiAgICAgIHsgaWQ6ICd0M192ZmxpcCcsIGxhYmVsOiAnLWYoeCknLCBzdWJsYWJlbDogJ09VVFNJREUtWScsIGRvbWFpbjogJ291dHNpZGUnLCBjaGFubmVsOiAndkZsaXAnLCB2YWx1ZTogLTEgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgc2VjdG9yQ29kZTogJ1NFQy0wNCBcdTAwQjcgSU5WRVJURUQgRElTSCcsXG4gICAgdGl0bGU6ICdDb21iaW5lZCBTaGlmdCAmIFJlZmxlY3Rpb24nLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0ludmVydCB0aGUgcGFyYWJvbGljIGRpc2ggYW5kIHJlbG9jYXRlIGl0cyBhcGV4IHRvICgtMiwgMykuIFZlcmlmeSBldmVyeSB0YWJsZSByb3cgbG9ja3MgdG8gZ3JlZW4uJyxcbiAgICBiYXNlRm46IEZOX1BBUkFCT0xBLFxuICAgIHRhcmdldDoge1xuICAgICAgLi4uSURFTlRJVFlfVFJBTlNGT1JNLFxuICAgICAgaFNoaWZ0OiAtMixcbiAgICAgIHZGbGlwOiAtMSxcbiAgICAgIHZTaGlmdDogMyxcbiAgICB9LFxuICAgIHNhbXBsZVg6IFstNCwgLTMsIC0yLCAtMSwgMF0sXG4gICAgZXJyb3JCdWRnZXQ6IDAuMTUsXG4gICAgeFJhbmdlOiBbLTYsIDVdLFxuICAgIHlSYW5nZTogWy01LCA2XSxcbiAgICBjYXJkczogW1xuICAgICAgeyBpZDogJ3Q0X2h4X3AyJywgbGFiZWw6ICdmKHggKyAyKScsIHN1YmxhYmVsOiAnSU5TSURFLVgnLCBkb21haW46ICdpbnNpZGUnLCBjaGFubmVsOiAnaFNoaWZ0JywgdmFsdWU6IC0yIH0sXG4gICAgICB7IGlkOiAndDRfaHhfbTInLCBsYWJlbDogJ2YoeCAtIDIpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2hpZnQnLCB2YWx1ZTogMiB9LFxuICAgICAgeyBpZDogJ3Q0X2hmbGlwJywgbGFiZWw6ICdmKC14KScsIHN1YmxhYmVsOiAnSU5TSURFLVgnLCBkb21haW46ICdpbnNpZGUnLCBjaGFubmVsOiAnaEZsaXAnLCB2YWx1ZTogLTEgfSxcbiAgICAgIHsgaWQ6ICd0NF9oeF9wMycsIGxhYmVsOiAnZih4ICsgMyknLCBzdWJsYWJlbDogJ0lOU0lERS1YJywgZG9tYWluOiAnaW5zaWRlJywgY2hhbm5lbDogJ2hTaGlmdCcsIHZhbHVlOiAtMyB9LFxuICAgICAgeyBpZDogJ3Q0X3ZmbGlwJywgbGFiZWw6ICctZih4KScsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2RmxpcCcsIHZhbHVlOiAtMSB9LFxuICAgICAgeyBpZDogJ3Q0X3Z5X3AzJywgbGFiZWw6ICdmKHgpICsgMycsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2U2hpZnQnLCB2YWx1ZTogMyB9LFxuICAgICAgeyBpZDogJ3Q0X3Z5X20zJywgbGFiZWw6ICdmKHgpIC0gMycsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2U2hpZnQnLCB2YWx1ZTogLTMgfSxcbiAgICAgIHsgaWQ6ICd0NF92c18yJywgbGFiZWw6ICcyZih4KScsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2U2NhbGUnLCB2YWx1ZTogMiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBzZWN0b3JDb2RlOiAnU0VDLTA1IFx1MDBCNyBXSURFIEFQRVJUVVJFJyxcbiAgICB0aXRsZTogJ0RhbXBlZCBTaGlmdCBDYWxpYnJhdGlvbicsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnRmxhdHRlbiB0aGUgYmVhY29uIHJpZGdlIHZlcnRpY2FsbHksIHNoaWZ0IGl0IGxlZnQgYnkgMywgYW5kIGxvd2VyIHRoZSBiYXNlbGluZSBieSAyIHVuaXRzLicsXG4gICAgYmFzZUZuOiBGTl9BQlNfUFVSRSxcbiAgICB0YXJnZXQ6IHtcbiAgICAgIC4uLklERU5USVRZX1RSQU5TRk9STSxcbiAgICAgIGhTaGlmdDogLTMsXG4gICAgICB2U2NhbGU6IDAuNSxcbiAgICAgIHZTaGlmdDogLTIsXG4gICAgfSxcbiAgICBzYW1wbGVYOiBbLTUsIC0zLCAtMSwgMSwgM10sXG4gICAgZXJyb3JCdWRnZXQ6IDAuMTUsXG4gICAgeFJhbmdlOiBbLTcsIDVdLFxuICAgIHlSYW5nZTogWy00LCA1XSxcbiAgICBjYXJkczogW1xuICAgICAgeyBpZDogJ3Q1X2h4X3AzJywgbGFiZWw6ICdmKHggKyAzKScsIHN1YmxhYmVsOiAnSU5TSURFLVgnLCBkb21haW46ICdpbnNpZGUnLCBjaGFubmVsOiAnaFNoaWZ0JywgdmFsdWU6IC0zIH0sXG4gICAgICB7IGlkOiAndDVfaHhfbTMnLCBsYWJlbDogJ2YoeCAtIDMpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2hpZnQnLCB2YWx1ZTogMyB9LFxuICAgICAgeyBpZDogJ3Q1X2hzXzInLCBsYWJlbDogJ2YoMngpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2NhbGUnLCB2YWx1ZTogMiB9LFxuICAgICAgeyBpZDogJ3Q1X2hzX2hhbGYnLCBsYWJlbDogJ2YoMC41eCknLCBzdWJsYWJlbDogJ0lOU0lERS1YJywgZG9tYWluOiAnaW5zaWRlJywgY2hhbm5lbDogJ2hTY2FsZScsIHZhbHVlOiAwLjUgfSxcbiAgICAgIHsgaWQ6ICd0NV92c19oYWxmJywgbGFiZWw6ICcwLjVmKHgpJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTY2FsZScsIHZhbHVlOiAwLjUgfSxcbiAgICAgIHsgaWQ6ICd0NV92c18yJywgbGFiZWw6ICcyZih4KScsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2U2NhbGUnLCB2YWx1ZTogMiB9LFxuICAgICAgeyBpZDogJ3Q1X3Z5X20yJywgbGFiZWw6ICdmKHgpIC0gMicsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2U2hpZnQnLCB2YWx1ZTogLTIgfSxcbiAgICAgIHsgaWQ6ICd0NV92eV9wMicsIGxhYmVsOiAnZih4KSArIDInLCBzdWJsYWJlbDogJ09VVFNJREUtWScsIGRvbWFpbjogJ291dHNpZGUnLCBjaGFubmVsOiAndlNoaWZ0JywgdmFsdWU6IDIgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgc2VjdG9yQ29kZTogJ1NFQy0wNiBcdTAwQjcgRklOQUwgTE9DSy1PTicsXG4gICAgdGl0bGU6ICdGdWxsIE9yYml0YWwgQ2FsaWJyYXRpb24nLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0ZpbmFsIG9wdGljYWwgbG9jayBiZWZvcmUgTWlzc2lvbiBDb250cm9sIGRvd25saW5rISBDb21iaW5lIHJlZmxlY3Rpb24sIHN0cmV0Y2gsIGFuZCBkdWFsLWF4aXMgc2hpZnQuJyxcbiAgICBiYXNlRm46IEZOX0FTWU1fUVVBRCxcbiAgICB0YXJnZXQ6IHtcbiAgICAgIC4uLklERU5USVRZX1RSQU5TRk9STSxcbiAgICAgIGhTaGlmdDogMixcbiAgICAgIHZGbGlwOiAtMSxcbiAgICAgIHZTY2FsZTogMixcbiAgICAgIHZTaGlmdDogMyxcbiAgICB9LFxuICAgIHNhbXBsZVg6IFswLCAxLCAyLCAzLCA0XSxcbiAgICBlcnJvckJ1ZGdldDogMC4xNSxcbiAgICB4UmFuZ2U6IFstNCwgNl0sXG4gICAgeVJhbmdlOiBbLTYsIDZdLFxuICAgIGNhcmRzOiBbXG4gICAgICB7IGlkOiAndDZfaHhfbTInLCBsYWJlbDogJ2YoeCAtIDIpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoU2hpZnQnLCB2YWx1ZTogMiB9LFxuICAgICAgeyBpZDogJ3Q2X2h4X3AyJywgbGFiZWw6ICdmKHggKyAyKScsIHN1YmxhYmVsOiAnSU5TSURFLVgnLCBkb21haW46ICdpbnNpZGUnLCBjaGFubmVsOiAnaFNoaWZ0JywgdmFsdWU6IC0yIH0sXG4gICAgICB7IGlkOiAndDZfaGZsaXAnLCBsYWJlbDogJ2YoLXgpJywgc3VibGFiZWw6ICdJTlNJREUtWCcsIGRvbWFpbjogJ2luc2lkZScsIGNoYW5uZWw6ICdoRmxpcCcsIHZhbHVlOiAtMSB9LFxuICAgICAgeyBpZDogJ3Q2X3ZmbGlwJywgbGFiZWw6ICctZih4KScsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2RmxpcCcsIHZhbHVlOiAtMSB9LFxuICAgICAgeyBpZDogJ3Q2X3ZzXzInLCBsYWJlbDogJzJmKHgpJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTY2FsZScsIHZhbHVlOiAyIH0sXG4gICAgICB7IGlkOiAndDZfdnNfaGFsZicsIGxhYmVsOiAnMC41Zih4KScsIHN1YmxhYmVsOiAnT1VUU0lERS1ZJywgZG9tYWluOiAnb3V0c2lkZScsIGNoYW5uZWw6ICd2U2NhbGUnLCB2YWx1ZTogMC41IH0sXG4gICAgICB7IGlkOiAndDZfdnlfcDMnLCBsYWJlbDogJ2YoeCkgKyAzJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTaGlmdCcsIHZhbHVlOiAzIH0sXG4gICAgICB7IGlkOiAndDZfdnlfbTMnLCBsYWJlbDogJ2YoeCkgLSAzJywgc3VibGFiZWw6ICdPVVRTSURFLVknLCBkb21haW46ICdvdXRzaWRlJywgY2hhbm5lbDogJ3ZTaGlmdCcsIHZhbHVlOiAtMyB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGV2YWxUcmFuc2Zvcm1lZCwgZm9ybWF0TnVtIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHR5cGUgeyBBbGlnbm1lbnRNZXRyaWNzLCBTY3JlZW5TdGF0ZSwgVGllckNvbmZpZywgVHJhbnNmb3JtU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBHcmFwaFJlbmRlckNvbnRleHQge1xuICBzY3JlZW46IFNjcmVlblN0YXRlO1xuICB0aWVyOiBUaWVyQ29uZmlnO1xuICBkaXNwbGF5VHJhbnNmb3JtOiBUcmFuc2Zvcm1TdGF0ZTtcbiAgYWxpZ25tZW50OiBBbGlnbm1lbnRNZXRyaWNzO1xuICBzaG93QmFzZUZuOiBib29sZWFuO1xuICBob3ZlcmVkWDogbnVtYmVyIHwgbnVsbDtcbiAgdGltZTogbnVtYmVyO1xuICB0cmFuc21pdFByb2dyZXNzOiBudW1iZXI7IC8vIDAgd2hlbiBpZGxlLCAwLi4xIGR1cmluZyBsb2NrLW9uIGJlYW0gc3dlZXBcbiAgZmluYWxlUHJvZ3Jlc3M6IG51bWJlcjsgICAvLyAwLi4xIGR1cmluZyBNaXNzaW9uIENvbnRyb2wgaW1hZ2UgZG93bmxpbmtcbn1cblxuZXhwb3J0IGNsYXNzIEJsdWVwcmludFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gNjQwO1xuICBwcml2YXRlIGhlaWdodCA9IDQyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHNhdGVsbGl0ZUltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBzYXRlbGxpdGVJbWdSZWFkeSA9IGZhbHNlO1xuXG4gIC8vIENhY2hlZCBwbG90IGJvdW5kcyBmb3IgcG9pbnRlciBoaXQtdGVzdGluZ1xuICBwcml2YXRlIHBsb3RMZWZ0ID0gNDg7XG4gIHByaXZhdGUgcGxvdFRvcCA9IDI4O1xuICBwcml2YXRlIHBsb3RXaWR0aCA9IDU0NDtcbiAgcHJpdmF0ZSBwbG90SGVpZ2h0ID0gMzU2O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjb250ZXh0IGZvciBibHVlcHJpbnQgY2FudmFzJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5zYXRlbGxpdGVJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLnNhdGVsbGl0ZUltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNhdGVsbGl0ZUltZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuc2F0ZWxsaXRlSW1nLnNyYyA9ICdhc3NldHMvaW1hZ2VzL3NhdGVsbGl0ZV9jYXB0dXJlLmpwZyc7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgNCB8fCByZWN0LmhlaWdodCA8IDQpIHJldHVybjtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCk7XG4gICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICBjb25zdCB0YXJnZXRIID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICBpZiAodGhpcy5jYW52YXMud2lkdGggIT09IHRhcmdldFcgfHwgdGhpcy5jYW52YXMuaGVpZ2h0ICE9PSB0YXJnZXRIKSB7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IHRhcmdldFc7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSB0YXJnZXRIO1xuICAgIH1cbiAgfVxuXG4gIHNjcmVlblRvTWF0aFgoY2xpZW50WDogbnVtYmVyLCB0aWVyOiBUaWVyQ29uZmlnKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBpZiAocHggPCB0aGlzLnBsb3RMZWZ0IHx8IHB4ID4gdGhpcy5wbG90TGVmdCArIHRoaXMucGxvdFdpZHRoKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBbeE1pbiwgeE1heF0gPSB0aWVyLnhSYW5nZTtcbiAgICBjb25zdCB0ID0gKHB4IC0gdGhpcy5wbG90TGVmdCkgLyB0aGlzLnBsb3RXaWR0aDtcbiAgICByZXR1cm4geE1pbiArIHQgKiAoeE1heCAtIHhNaW4pO1xuICB9XG5cbiAgcmVuZGVyKHJjOiBHcmFwaFJlbmRlckNvbnRleHQpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICBpZiAocmMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlQmFja2Ryb3AoY3R4LCByYy50aW1lKTtcbiAgICB9IGVsc2UgaWYgKHJjLnNjcmVlbiA9PT0gJ2ZpbmFsZScpIHtcbiAgICAgIHRoaXMucmVuZGVyRmluYWxlU2NlbmUoY3R4LCByYy50aW1lLCByYy5maW5hbGVQcm9ncmVzcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyQ29vcmRpbmF0ZUdyYXBoKGN0eCwgcmMpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlQmFja2Ryb3AoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIERlZXAgYmx1ZXByaW50IHJhZGlhbCBncmFkaWVudFxuICAgIGNvbnN0IGJnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjQ1LCAyMCwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjcyKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMCwgJyMwRjFDMzYnKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMC42NSwgJyMwOTEwMjAnKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMSwgJyMwNTA5MTInKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGJsdWVwcmludCBncmlkXG4gICAgY29uc3Qgc3RlcCA9IDM2O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ0LCAxMTAsIDE4NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gKHcgLyAyKSAlIHN0ZXA7IHggPCB3OyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gKGggLyAyKSAlIHN0ZXA7IHkgPCBoOyB5ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBPcmJpdGFsIHJhZGFyIHJpbmdzXG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTI7XG4gICAgY29uc3QgbWF4UiA9IE1hdGgubWluKHcsIGgpICogMC40NDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzNCwgMjMwLCAyNTUsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSAzOyBpKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCAobWF4UiAqIGkpIC8gMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIGN5YW4gdGFyZ2V0IHNpbmUgd2F2ZSAmIG1hZ2VudGEgbW9ycGhpbmcgZ2hvc3Qgd2F2ZVxuICAgIGNvbnN0IGRyYXdXYXZlID0gKFxuICAgICAgY29sb3I6IHN0cmluZyxcbiAgICAgIGdsb3c6IHN0cmluZyxcbiAgICAgIHBoYXNlOiBudW1iZXIsXG4gICAgICBhbXA6IG51bWJlcixcbiAgICAgIGZyZXE6IG51bWJlcixcbiAgICAgIHlPZmY6IG51bWJlcixcbiAgICAgIGxpbmVXOiBudW1iZXIsXG4gICAgKSA9PiB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBnbG93O1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBsaW5lVztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHB4ID0gMDsgcHggPD0gdzsgcHggKz0gNCkge1xuICAgICAgICBjb25zdCBueCA9IChweCAvIHcpICogTWF0aC5QSSAqIDQgKiBmcmVxO1xuICAgICAgICBjb25zdCBweSA9IGN5ICsgeU9mZiArIE1hdGguc2luKG54ICsgcGhhc2UpICogYW1wO1xuICAgICAgICBpZiAocHggPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH07XG5cbiAgICBjb25zdCBkcmlmdCA9IE1hdGguc2luKHRpbWUgKiAwLjc1KSAqIDAuOTtcbiAgICBkcmF3V2F2ZSgnIzIyRTZGRicsICdyZ2JhKDM0LCAyMzAsIDI1NSwgMC44NSknLCB0aW1lICogMC41LCBoICogMC4xNCwgMS4wLCAwLCAyLjUpO1xuICAgIGRyYXdXYXZlKFxuICAgICAgJyNGRjJFREInLFxuICAgICAgJ3JnYmEoMjU1LCA0NiwgMjE5LCAwLjg1KScsXG4gICAgICB0aW1lICogMC41ICsgZHJpZnQsXG4gICAgICBoICogMC4xNCAqICgwLjkgKyAwLjEyICogTWF0aC5jb3ModGltZSAqIDAuNikpLFxuICAgICAgMS4wLFxuICAgICAgTWF0aC5zaW4odGltZSAqIDAuNDUpICogMTgsXG4gICAgICAyLjUsXG4gICAgKTtcblxuICAgIC8vIFN1YnRsZSBvcmJpdGluZyBzYXRlbGxpdGUgbm9kZVxuICAgIGNvbnN0IHNhdEFuZ2xlID0gdGltZSAqIDAuMzU7XG4gICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKHNhdEFuZ2xlKSAqIG1heFI7XG4gICAgY29uc3Qgc3kgPSBjeSArIE1hdGguc2luKHNhdEFuZ2xlKSAqIG1heFIgKiAwLjQ1O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMjJFNkZGJztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzIyRTZGRic7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzeCwgc3ksIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvb3JkaW5hdGVHcmFwaChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICByYzogR3JhcGhSZW5kZXJDb250ZXh0LFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IHRpZXIsIGRpc3BsYXlUcmFuc2Zvcm0sIGFsaWdubWVudCwgc2hvd0Jhc2VGbiwgaG92ZXJlZFgsIHRpbWUsIHRyYW5zbWl0UHJvZ3Jlc3MgfSA9IHJjO1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIEJhY2tncm91bmQgZmlsbFxuICAgIGNvbnN0IGJnID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGgpO1xuICAgIGJnLmFkZENvbG9yU3RvcCgwLCAnIzA4MTAyMCcpO1xuICAgIGJnLmFkZENvbG9yU3RvcCgxLCAnIzA2MEIxNicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBDb21wdXRlIG1hcmdpbnNcbiAgICBjb25zdCBwYWRMID0gTWF0aC5tYXgoMzYsIE1hdGgubWluKDQ2LCB3ICogMC4wOCkpO1xuICAgIGNvbnN0IHBhZFIgPSAyMDtcbiAgICBjb25zdCBwYWRUID0gMjI7XG4gICAgY29uc3QgcGFkQiA9IE1hdGgubWF4KDMwLCBNYXRoLm1pbigzOCwgaCAqIDAuMDkpKTtcbiAgICB0aGlzLnBsb3RMZWZ0ID0gcGFkTDtcbiAgICB0aGlzLnBsb3RUb3AgPSBwYWRUO1xuICAgIHRoaXMucGxvdFdpZHRoID0gTWF0aC5tYXgoNDAsIHcgLSBwYWRMIC0gcGFkUik7XG4gICAgdGhpcy5wbG90SGVpZ2h0ID0gTWF0aC5tYXgoNDAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgICBjb25zdCBbeE1pbiwgeE1heF0gPSB0aWVyLnhSYW5nZTtcbiAgICBjb25zdCBbeU1pbiwgeU1heF0gPSB0aWVyLnlSYW5nZTtcblxuICAgIGNvbnN0IHRvUHhYID0gKHg6IG51bWJlcikgPT5cbiAgICAgIHRoaXMucGxvdExlZnQgKyAoKHggLSB4TWluKSAvICh4TWF4IC0geE1pbikpICogdGhpcy5wbG90V2lkdGg7XG4gICAgY29uc3QgdG9QeFkgPSAoeTogbnVtYmVyKSA9PlxuICAgICAgdGhpcy5wbG90VG9wICsgKCh5TWF4IC0geSkgLyAoeU1heCAtIHlNaW4pKSAqIHRoaXMucGxvdEhlaWdodDtcblxuICAgIC8vIFBsb3QgaW50ZXJpb3IgYmFja2Ryb3BcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE5LCAzNiwgMC43MiknO1xuICAgIGN0eC5maWxsUmVjdCh0aGlzLnBsb3RMZWZ0LCB0aGlzLnBsb3RUb3AsIHRoaXMucGxvdFdpZHRoLCB0aGlzLnBsb3RIZWlnaHQpO1xuXG4gICAgLy8gQ2xpcCBncmlkICYgY3VydmVzIHRvIHBsb3QgYXJlYVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yZWN0KHRoaXMucGxvdExlZnQsIHRoaXMucGxvdFRvcCwgdGhpcy5wbG90V2lkdGgsIHRoaXMucGxvdEhlaWdodCk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIE1pbm9yIDAuNSBncmlkIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDIsIDkyLCAxNjAsIDAuMTMpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IE1hdGguY2VpbCh4TWluICogMikgLyAyOyB4IDw9IHhNYXg7IHggKz0gMC41KSB7XG4gICAgICBpZiAoTWF0aC5hYnMoeCAtIE1hdGgucm91bmQoeCkpIDwgMC4wMSkgY29udGludWU7XG4gICAgICBjb25zdCBweCA9IE1hdGgucm91bmQodG9QeFgoeCkpICsgMC41O1xuICAgICAgY3R4Lm1vdmVUbyhweCwgdGhpcy5wbG90VG9wKTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHRoaXMucGxvdFRvcCArIHRoaXMucGxvdEhlaWdodCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSBNYXRoLmNlaWwoeU1pbiAqIDIpIC8gMjsgeSA8PSB5TWF4OyB5ICs9IDAuNSkge1xuICAgICAgaWYgKE1hdGguYWJzKHkgLSBNYXRoLnJvdW5kKHkpKSA8IDAuMDEpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcHkgPSBNYXRoLnJvdW5kKHRvUHhZKHkpKSArIDAuNTtcbiAgICAgIGN0eC5tb3ZlVG8odGhpcy5wbG90TGVmdCwgcHkpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLnBsb3RMZWZ0ICsgdGhpcy5wbG90V2lkdGgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWFqb3IgMS4wIGdyaWQgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTMwLCAyMTIsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IE1hdGguY2VpbCh4TWluKTsgeCA8PSBNYXRoLmZsb29yKHhNYXgpOyB4KyspIHtcbiAgICAgIGNvbnN0IHB4ID0gTWF0aC5yb3VuZCh0b1B4WCh4KSkgKyAwLjU7XG4gICAgICBjdHgubW92ZVRvKHB4LCB0aGlzLnBsb3RUb3ApO1xuICAgICAgY3R4LmxpbmVUbyhweCwgdGhpcy5wbG90VG9wICsgdGhpcy5wbG90SGVpZ2h0KTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IE1hdGguY2VpbCh5TWluKTsgeSA8PSBNYXRoLmZsb29yKHlNYXgpOyB5KyspIHtcbiAgICAgIGNvbnN0IHB5ID0gTWF0aC5yb3VuZCh0b1B4WSh5KSkgKyAwLjU7XG4gICAgICBjdHgubW92ZVRvKHRoaXMucGxvdExlZnQsIHB5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy5wbG90TGVmdCArIHRoaXMucGxvdFdpZHRoLCBweSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENvb3JkaW5hdGUgQXhlcyAoeCA9IDAsIHkgPSAwKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMTk1LCAyNTUsIDAuNjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBpZiAoeE1pbiA8PSAwICYmIHhNYXggPj0gMCkge1xuICAgICAgY29uc3QgYXggPSBNYXRoLnJvdW5kKHRvUHhYKDApKSArIDAuNTtcbiAgICAgIGN0eC5tb3ZlVG8oYXgsIHRoaXMucGxvdFRvcCk7XG4gICAgICBjdHgubGluZVRvKGF4LCB0aGlzLnBsb3RUb3AgKyB0aGlzLnBsb3RIZWlnaHQpO1xuICAgIH1cbiAgICBpZiAoeU1pbiA8PSAwICYmIHlNYXggPj0gMCkge1xuICAgICAgY29uc3QgYXkgPSBNYXRoLnJvdW5kKHRvUHhZKDApKSArIDAuNTtcbiAgICAgIGN0eC5tb3ZlVG8odGhpcy5wbG90TGVmdCwgYXkpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLnBsb3RMZWZ0ICsgdGhpcy5wbG90V2lkdGgsIGF5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSG92ZXJlZCBYIHZlcnRpY2FsIHRlbGVtZXRyeSBndWlkZVxuICAgIGlmIChob3ZlcmVkWCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgaHggPSB0b1B4WChob3ZlcmVkWCk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMzQsIDIzMCwgMjU1LCAwLjQ1KSc7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhoeCwgdGhpcy5wbG90VG9wKTtcbiAgICAgIGN0eC5saW5lVG8oaHgsIHRoaXMucGxvdFRvcCArIHRoaXMucGxvdEhlaWdodCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEhlbHBlciB0byBkcmF3IGEgZnVuY3Rpb24gY3VydmUgY2xlYW5seVxuICAgIGNvbnN0IGRyYXdDdXJ2ZSA9IChcbiAgICAgIGZuOiAoeDogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgICBzdHJva2VTdHlsZTogc3RyaW5nLFxuICAgICAgbGluZVdpZHRoOiBudW1iZXIsXG4gICAgICBnbG93Q29sb3I6IHN0cmluZyB8IG51bGwsXG4gICAgICBnbG93Qmx1cjogbnVtYmVyLFxuICAgICAgZGFzaDogbnVtYmVyW10gPSBbXSxcbiAgICApID0+IHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2VTdHlsZTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBsaW5lV2lkdGg7XG4gICAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgaWYgKGRhc2gubGVuZ3RoKSBjdHguc2V0TGluZURhc2goZGFzaCk7XG4gICAgICBpZiAoZ2xvd0NvbG9yKSB7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGdsb3dDb2xvcjtcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSBnbG93Qmx1cjtcbiAgICAgIH1cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHNhbXBsZXMgPSBNYXRoLm1heCgyMDAsIE1hdGgucm91bmQodGhpcy5wbG90V2lkdGggLyAyKSk7XG4gICAgICBsZXQgc3RhcnRlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHggPSB4TWluICsgKCh4TWF4IC0geE1pbikgKiBpKSAvIHNhbXBsZXM7XG4gICAgICAgIGNvbnN0IHkgPSBmbih4KTtcbiAgICAgICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUoeSkgfHwgeSA8IHlNaW4gLSAyMCB8fCB5ID4geU1heCArIDIwKSB7XG4gICAgICAgICAgc3RhcnRlZCA9IGZhbHNlO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHB4ID0gdG9QeFgoeCk7XG4gICAgICAgIGNvbnN0IHB5ID0gdG9QeFkoeSk7XG4gICAgICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfTtcblxuICAgIC8vIDEuIE9wdGlvbmFsIHN1YnRsZSBiYXNlIGZ1bmN0aW9uIGYoeClcbiAgICBpZiAoc2hvd0Jhc2VGbikge1xuICAgICAgZHJhd0N1cnZlKFxuICAgICAgICAoeCkgPT4gdGllci5iYXNlRm4uZXZhbCh4KSxcbiAgICAgICAgJ3JnYmEoMTU1LCAxODYsIDIyNCwgMC40MiknLFxuICAgICAgICAxLjc1LFxuICAgICAgICBudWxsLFxuICAgICAgICAwLFxuICAgICAgICBbNiwgNV0sXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDIuIFZlcnRpY2FsIHJlc2lkdWFsIGVycm9yIGJhcnMgYmV0d2VlbiBnaG9zdCBjdXJ2ZSBhbmQgdGFyZ2V0IGN1cnZlIGF0IHRhYmxlIHNhbXBsZSB4IHZhbHVlc1xuICAgIGZvciAoY29uc3Qgcm93IG9mIGFsaWdubWVudC5yb3dzKSB7XG4gICAgICBjb25zdCBweCA9IHRvUHhYKHJvdy54KTtcbiAgICAgIGNvbnN0IGd5ID0gZXZhbFRyYW5zZm9ybWVkKHRpZXIuYmFzZUZuLCByb3cueCwgZGlzcGxheVRyYW5zZm9ybSk7XG4gICAgICBjb25zdCBweUdob3N0ID0gdG9QeFkoZ3kpO1xuICAgICAgY29uc3QgcHlUYXJnZXQgPSB0b1B4WShyb3cudGFyZ2V0WSk7XG4gICAgICBpZiAoTWF0aC5hYnMocHlHaG9zdCAtIHB5VGFyZ2V0KSA+IDIpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAxMzAsIDkyLCAwLjU1KSc7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5R2hvc3QpO1xuICAgICAgICBjdHgubGluZVRvKHB4LCBweVRhcmdldCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBCcmlnaHQgQ3lhbiBUYXJnZXQgQ3VydmUgZyh4KVxuICAgIGRyYXdDdXJ2ZShcbiAgICAgICh4KSA9PiBldmFsVHJhbnNmb3JtZWQodGllci5iYXNlRm4sIHgsIHRpZXIudGFyZ2V0KSxcbiAgICAgICcjMjJFNkZGJyxcbiAgICAgIDMuMCxcbiAgICAgICdyZ2JhKDM0LCAyMzAsIDI1NSwgMC44NSknLFxuICAgICAgMTQsXG4gICAgKTtcblxuICAgIC8vIDQuIEdsb3dpbmcgTWFnZW50YSBHaG9zdCBDdXJ2ZSAobW9ycGhzIHNtb290aGx5OyBsb2NrcyB0byBlbWVyYWxkLWN5YW4gd2hlbiBhbGlnbmVkISlcbiAgICBjb25zdCBnaG9zdENvbG9yID0gYWxpZ25tZW50LmlzQWxpZ25lZCA/ICcjMkVGRjlCJyA6ICcjRkYyRURCJztcbiAgICBjb25zdCBnaG9zdEdsb3cgPSBhbGlnbm1lbnQuaXNBbGlnbmVkXG4gICAgICA/ICdyZ2JhKDQ2LCAyNTUsIDE1NSwgMC45MiknXG4gICAgICA6ICdyZ2JhKDI1NSwgNDYsIDIxOSwgMC45MiknO1xuICAgIGRyYXdDdXJ2ZShcbiAgICAgICh4KSA9PiBldmFsVHJhbnNmb3JtZWQodGllci5iYXNlRm4sIHgsIGRpc3BsYXlUcmFuc2Zvcm0pLFxuICAgICAgZ2hvc3RDb2xvcixcbiAgICAgIGFsaWdubWVudC5pc0FsaWduZWQgPyAzLjYgOiAzLjEsXG4gICAgICBnaG9zdEdsb3csXG4gICAgICBhbGlnbm1lbnQuaXNBbGlnbmVkID8gMTggOiAxNSxcbiAgICApO1xuXG4gICAgLy8gNS4gU2FtcGxlIFBvaW50cyAoVGFyZ2V0IGRpYW1vbmRzICsgR2hvc3QgZG90cylcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiA0LjIpO1xuICAgIGZvciAoY29uc3Qgcm93IG9mIGFsaWdubWVudC5yb3dzKSB7XG4gICAgICBjb25zdCBweCA9IHRvUHhYKHJvdy54KTtcbiAgICAgIGNvbnN0IHB5VGFyZ2V0ID0gdG9QeFkocm93LnRhcmdldFkpO1xuICAgICAgY29uc3QgZ3kgPSBldmFsVHJhbnNmb3JtZWQodGllci5iYXNlRm4sIHJvdy54LCBkaXNwbGF5VHJhbnNmb3JtKTtcbiAgICAgIGNvbnN0IHB5R2hvc3QgPSB0b1B4WShneSk7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBob3ZlcmVkWCAhPT0gbnVsbCAmJiBNYXRoLmFicyhob3ZlcmVkWCAtIHJvdy54KSA8IDAuMDE7XG5cbiAgICAgIC8vIFRhcmdldCBob2xsb3cgY3lhbiBkaWFtb25kXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShweCwgcHlUYXJnZXQpO1xuICAgICAgY3R4LnJvdGF0ZShNYXRoLlBJIC8gNCk7XG4gICAgICBjb25zdCBkU2l6ZSA9IGlzSG92ZXJlZCA/IDYuNSA6IDU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByb3cubWF0Y2hlZCA/ICcjMkVGRjlCJyA6ICcjMjJFNkZGJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyAyLjQgOiAxLjg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcm93Lm1hdGNoZWQgPyAncmdiYSg0NiwgMjU1LCAxNTUsIDAuMyknIDogJ3JnYmEoNywgMTEsIDIwLCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFJlY3QoLWRTaXplLCAtZFNpemUsIGRTaXplICogMiwgZFNpemUgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KC1kU2l6ZSwgLWRTaXplLCBkU2l6ZSAqIDIsIGRTaXplICogMik7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBHaG9zdCBwb2ludFxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSByb3cubWF0Y2hlZCA/ICcjMkVGRjlCJyA6ICcjRkYyRURCJztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHJvdy5tYXRjaGVkID8gJyMyRUZGOUInIDogJyNGRjJFREInO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSBpc0hvdmVyZWQgPyAxNCA6IDk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweUdob3N0LCBpc0hvdmVyZWQgPyA1LjIgOiAzLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBQdWxzaW5nIGxvY2sgcmluZyBvbiBtYXRjaGVkIHBvaW50c1xuICAgICAgaWYgKHJvdy5tYXRjaGVkKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDQ2LCAyNTUsIDE1NSwgJHswLjM1ICsgcHVsc2UgKiAwLjQ1fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5VGFyZ2V0LCA3LjUgKyBwdWxzZSAqIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gTG9jay1vbiBsYXNlciBzd2VlcCBkdXJpbmcgdHJhbnNtaXNzaW9uXG4gICAgaWYgKHRyYW5zbWl0UHJvZ3Jlc3MgPiAwKSB7XG4gICAgICBjb25zdCBzd2VlcFggPSB0aGlzLnBsb3RMZWZ0ICsgdHJhbnNtaXRQcm9ncmVzcyAqIHRoaXMucGxvdFdpZHRoO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChzd2VlcFggLSA3MCwgMCwgc3dlZXBYICsgMTIsIDApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNDYsIDI1NSwgMTU1LCAwKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC44NSwgJ3JnYmEoNDYsIDI1NSwgMTU1LCAwLjM1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMzQsIDIzMCwgMjU1LCAwLjg1KScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3Qoc3dlZXBYIC0gNzAsIHRoaXMucGxvdFRvcCwgODIsIHRoaXMucGxvdEhlaWdodCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRThGRkZGJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHN3ZWVwWCwgdGhpcy5wbG90VG9wKTtcbiAgICAgIGN0eC5saW5lVG8oc3dlZXBYLCB0aGlzLnBsb3RUb3AgKyB0aGlzLnBsb3RIZWlnaHQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIEVuZCBwbG90IGNsaXBcblxuICAgIC8vIFBsb3QgYm9yZGVyIGZyYW1lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYWxpZ25tZW50LmlzQWxpZ25lZFxuICAgICAgPyAncmdiYSg0NiwgMjU1LCAxNTUsIDAuNyknXG4gICAgICA6ICdyZ2JhKDU2LCAxMzAsIDIxMiwgMC40OCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LnN0cm9rZVJlY3QodGhpcy5wbG90TGVmdCwgdGhpcy5wbG90VG9wLCB0aGlzLnBsb3RXaWR0aCwgdGhpcy5wbG90SGVpZ2h0KTtcblxuICAgIC8vIEF4aXMgVGljayBMYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTY0LCAyMDIsIDI0MCwgMC44MiknO1xuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBmb3IgKGxldCB4ID0gTWF0aC5jZWlsKHhNaW4pOyB4IDw9IE1hdGguZmxvb3IoeE1heCk7IHgrKykge1xuICAgICAgY29uc3QgcHggPSB0b1B4WCh4KTtcbiAgICAgIGlmIChweCA8IHRoaXMucGxvdExlZnQgKyA4IHx8IHB4ID4gdGhpcy5wbG90TGVmdCArIHRoaXMucGxvdFdpZHRoIC0gOCkgY29udGludWU7XG4gICAgICBjdHguZmlsbFRleHQoU3RyaW5nKHgpLCBweCwgdGhpcy5wbG90VG9wICsgdGhpcy5wbG90SGVpZ2h0ICsgNik7XG4gICAgfVxuXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAobGV0IHkgPSBNYXRoLmNlaWwoeU1pbik7IHkgPD0gTWF0aC5mbG9vcih5TWF4KTsgeSsrKSB7XG4gICAgICBjb25zdCBweSA9IHRvUHhZKHkpO1xuICAgICAgaWYgKHB5IDwgdGhpcy5wbG90VG9wICsgOCB8fCBweSA+IHRoaXMucGxvdFRvcCArIHRoaXMucGxvdEhlaWdodCAtIDgpIGNvbnRpbnVlO1xuICAgICAgY3R4LmZpbGxUZXh0KFN0cmluZyh5KSwgdGhpcy5wbG90TGVmdCAtIDcsIHB5KTtcbiAgICB9XG5cbiAgICAvLyBBeGlzIG5hbWVzIGFuY2hvcmVkIHRvIHRoZSBhY3R1YWwgeD0wIGFuZCB5PTAgYXhlc1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzNCwgMjMwLCAyNTUsIDAuODUpJztcbiAgICBjdHguZm9udCA9ICdib2xkIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgaWYgKHlNaW4gPD0gMCAmJiB5TWF4ID49IDApIHtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgICAgY3R4LmZpbGxUZXh0KCd4JywgdGhpcy5wbG90TGVmdCArIHRoaXMucGxvdFdpZHRoIC0gNiwgdG9QeFkoMCkgLSA0KTtcbiAgICB9XG4gICAgaWYgKHhNaW4gPD0gMCAmJiB4TWF4ID49IDApIHtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgICBjdHguZmlsbFRleHQoJ3knLCB0b1B4WCgwKSArIDcsIHRoaXMucGxvdFRvcCArIDUpO1xuICAgIH1cblxuICAgIC8vIENvbXBhY3QgbGVnZW5kIGJhZGdlIGluIHRvcC1yaWdodCBvZiBwbG90XG4gICAgY29uc3QgbGVnZW5kSXRlbXMgPSBbXG4gICAgICB7IGNvbG9yOiAnIzIyRTZGRicsIGxhYmVsOiAnVEFSR0VUIGcoeCknIH0sXG4gICAgICB7IGNvbG9yOiBhbGlnbm1lbnQuaXNBbGlnbmVkID8gJyMyRUZGOUInIDogJyNGRjJFREInLCBsYWJlbDogYWxpZ25tZW50LmlzQWxpZ25lZCA/ICdMT0NLRUQnIDogJ0dIT1NUIHknIH0sXG4gICAgXTtcbiAgICBpZiAoc2hvd0Jhc2VGbikge1xuICAgICAgbGVnZW5kSXRlbXMucHVzaCh7IGNvbG9yOiAncmdiYSgxNTUsIDE4NiwgMjI0LCAwLjc1KScsIGxhYmVsOiBgQkFTRSAke3RpZXIuYmFzZUZuLmZvcm11bGFUZXh0fWAgfSk7XG4gICAgfVxuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgbGV0IGx4ID0gdGhpcy5wbG90TGVmdCArIHRoaXMucGxvdFdpZHRoIC0gMTA7XG4gICAgY29uc3QgbHkgPSB0aGlzLnBsb3RUb3AgKyAxMDtcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgZm9yIChsZXQgaSA9IGxlZ2VuZEl0ZW1zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBpdGVtID0gbGVnZW5kSXRlbXNbaV07XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChpdGVtLmxhYmVsKS53aWR0aDtcbiAgICAgIGNvbnN0IHBpbGxXID0gdHcgKyAyMjtcbiAgICAgIGNvbnN0IHBpbGxIID0gMjA7XG4gICAgICBjb25zdCBwaWxsWCA9IGx4IC0gcGlsbFc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTMsIDI2LCAwLjg0KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTMwLCAyMTIsIDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdChwaWxsWCwgbHksIHBpbGxXLCBwaWxsSCwgNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gaXRlbS5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGlsbFggKyA5LCBseSArIHBpbGxIIC8gMiwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNEQ0VCRkYnO1xuICAgICAgY3R4LmZpbGxUZXh0KGl0ZW0ubGFiZWwsIGx4IC0gNiwgbHkgKyBwaWxsSCAvIDIgKyAwLjUpO1xuICAgICAgbHggPSBwaWxsWCAtIDY7XG4gICAgfVxuXG4gICAgLy8gSG92ZXIgY2FsbG91dCBwaWxsXG4gICAgaWYgKGhvdmVyZWRYICE9PSBudWxsKSB7XG4gICAgICBjb25zdCByb3cgPSBhbGlnbm1lbnQucm93cy5maW5kKChyKSA9PiBNYXRoLmFicyhyLnggLSBob3ZlcmVkWCkgPCAwLjAxKTtcbiAgICAgIGlmIChyb3cpIHtcbiAgICAgICAgY29uc3QgdGV4dCA9IGB4PSR7Zm9ybWF0TnVtKHJvdy54KX0gIEdob3N0OiR7Zm9ybWF0TnVtKHJvdy5naG9zdFkpfSAgVGFyZ2V0OiR7Zm9ybWF0TnVtKHJvdy50YXJnZXRZKX1gO1xuICAgICAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoICsgMTY7XG4gICAgICAgIGNvbnN0IGJ4ID0gTWF0aC5taW4oXG4gICAgICAgICAgTWF0aC5tYXgodGhpcy5wbG90TGVmdCArIDgsIHRvUHhYKHJvdy54KSAtIHR3IC8gMiksXG4gICAgICAgICAgdGhpcy5wbG90TGVmdCArIHRoaXMucGxvdFdpZHRoIC0gdHcgLSA4LFxuICAgICAgICApO1xuICAgICAgICBjb25zdCBieSA9IHRoaXMucGxvdFRvcCArIHRoaXMucGxvdEhlaWdodCAtIDI4O1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTQsIDI4LCAwLjkyKSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHJvdy5tYXRjaGVkID8gJyMyRUZGOUInIDogJyMyMkU2RkYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QoYngsIGJ5LCB0dywgMjIsIDQpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRjBGQUZGJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dCh0ZXh0LCBieCArIHR3IC8gMiwgYnkgKyAxMS41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZpbmFsZVNjZW5lKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBwcm9ncmVzczogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICAvLyBEZWVwIG9yYml0YWwgc3BhY2UgYmFja2Ryb3BcbiAgICBjb25zdCBiZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBoKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMCwgJyMwNDA4MTInKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMC41LCAnIzA5MTQyOCcpO1xuICAgIGJnLmFkZENvbG9yU3RvcCgxLCAnIzA2MEQxQycpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgYmx1ZXByaW50IGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0MiwgMTEwLCAxODUsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHc7IHggKz0gNDApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIGgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGg7IHkgKz0gNDApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFNhdGVsbGl0ZSBpY29uIGF0IHRvcC1jZW50ZXJcbiAgICBjb25zdCBzYXRYID0gdyAqIDAuNTtcbiAgICBjb25zdCBzYXRZID0gTWF0aC5tYXgoMzIsIGggKiAwLjExKTtcbiAgICBjb25zdCBmcmFtZVcgPSBNYXRoLm1pbih3ICogMC43OCwgKGggKiAwLjYyKSAqICgxNiAvIDkpKTtcbiAgICBjb25zdCBmcmFtZUggPSBmcmFtZVcgKiAoOSAvIDE2KTtcbiAgICBjb25zdCBmcmFtZVggPSAodyAtIGZyYW1lVykgLyAyO1xuICAgIGNvbnN0IGZyYW1lWSA9IE1hdGgubWluKGggLSBmcmFtZUggLSAxOCwgc2F0WSArIDQ2KTtcblxuICAgIC8vIERvd25saW5rIHRlbGVtZXRyeSBiZWFtIGNvbmUgZnJvbSBzYXRlbGxpdGUgdG8gTWlzc2lvbiBDb250cm9sIGZyYW1lXG4gICAgY29uc3QgYmVhbUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoc2F0WCwgc2F0WSArIDEyLCBzYXRYLCBmcmFtZVkgKyBmcmFtZUggKiAwLjUpO1xuICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgzNCwgMjMwLCAyNTUsIDAuNDIpJyk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDQ2LCAyNTUsIDE1NSwgMC4xNiknKTtcbiAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMzQsIDIzMCwgMjU1LCAwLjAzKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZWFtR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzYXRYIC0gMTAsIHNhdFkgKyAxMik7XG4gICAgY3R4LmxpbmVUbyhzYXRYICsgMTAsIHNhdFkgKyAxMik7XG4gICAgY3R4LmxpbmVUbyhmcmFtZVggKyBmcmFtZVcsIGZyYW1lWSk7XG4gICAgY3R4LmxpbmVUbyhmcmFtZVgsIGZyYW1lWSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBBbmltYXRlZCBkYXRhIHBhY2tldHMgZGVzY2VuZGluZyB0aGUgYmVhbVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgdCA9ICh0aW1lICogMC44ICsgaSAvIDEyKSAlIDE7XG4gICAgICBjb25zdCBweSA9IHNhdFkgKyAxNCArIHQgKiAoZnJhbWVZIC0gc2F0WSAtIDE0KTtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IChpICUgMiA9PT0gMCA/IDEgOiAtMSkgKiAoKGkgKiAzNykgJSAxMDApIC8gMTAwO1xuICAgICAgY29uc3QgaGFsZlcgPSAxMCArIHQgKiAoZnJhbWVXICogMC40NSAtIDEwKTtcbiAgICAgIGNvbnN0IHB4ID0gc2F0WCArIHNwcmVhZCAqIGhhbGZXO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAzID09PSAwID8gJyNGRjJFREInIDogJyMyMkU2RkYnO1xuICAgICAgY3R4LmZpbGxSZWN0KHB4IC0gMiwgcHkgLSAyLCA0LCA0KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHN0eWxpemVkIE9yYml0YWwgU2F0ZWxsaXRlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHNhdFgsIHNhdFkpO1xuICAgIGN0eC5yb3RhdGUoTWF0aC5zaW4odGltZSAqIDEuMSkgKiAwLjA0KTtcbiAgICAvLyBTb2xhciBwYW5lbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwRTMxNTknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMjJFNkZGJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5maWxsUmVjdCgtNjIsIC05LCA0NCwgMTgpO1xuICAgIGN0eC5zdHJva2VSZWN0KC02MiwgLTksIDQ0LCAxOCk7XG4gICAgY3R4LmZpbGxSZWN0KDE4LCAtOSwgNDQsIDE4KTtcbiAgICBjdHguc3Ryb2tlUmVjdCgxOCwgLTksIDQ0LCAxOCk7XG4gICAgLy8gUGFuZWwgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDM0LCAyMzAsIDI1NSwgMC40KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGd4ID0gLTUwOyBneCA8PSAtMjg7IGd4ICs9IDExKSB7XG4gICAgICBjdHgubW92ZVRvKGd4LCAtOSk7XG4gICAgICBjdHgubGluZVRvKGd4LCA5KTtcbiAgICB9XG4gICAgZm9yIChsZXQgZ3ggPSAyOTsgZ3ggPD0gNTE7IGd4ICs9IDExKSB7XG4gICAgICBjdHgubW92ZVRvKGd4LCAtOSk7XG4gICAgICBjdHgubGluZVRvKGd4LCA5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIFNhdGVsbGl0ZSBjb3JlIGJ1c1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzE4Mjg0NCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNFOEZGRkYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LmZpbGxSZWN0KC0xNCwgLTEyLCAyOCwgMjQpO1xuICAgIGN0eC5zdHJva2VSZWN0KC0xNCwgLTEyLCAyOCwgMjQpO1xuICAgIC8vIE9wdGljYWwgbGVucyBkaXNoXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMkVGRjlCJztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzJFRkY5Qic7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAxMiwgNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIE1pc3Npb24gQ29udHJvbCBJbWFnZSBSZWNlaXZlciBGcmFtZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcxMDFFJztcbiAgICBjdHguZmlsbFJlY3QoZnJhbWVYLCBmcmFtZVksIGZyYW1lVywgZnJhbWVIKTtcblxuICAgIC8vIFByb2dyZXNzaXZlIHNjYW4tcmV2ZWFsIG9mIHRoZSBoaWdoLXJlcyBzYXRlbGxpdGUgY2FwdHVyZVxuICAgIGNvbnN0IHJldmVhbEggPSBNYXRoLm1pbigxLCBwcm9ncmVzcykgKiBmcmFtZUg7XG4gICAgaWYgKHRoaXMuc2F0ZWxsaXRlSW1nUmVhZHkpIHtcbiAgICAgIC8vIFVucmV2ZWFsZWQgcmVnaW9uOiBkYXJrIGZhaW50IHByZXZpZXdcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjE2O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnNhdGVsbGl0ZUltZywgZnJhbWVYLCBmcmFtZVksIGZyYW1lVywgZnJhbWVIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIERlY29kZWQgc2hhcnAgcmVnaW9uXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJlY3QoZnJhbWVYLCBmcmFtZVksIGZyYW1lVywgcmV2ZWFsSCk7XG4gICAgICBjdHguY2xpcCgpO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnNhdGVsbGl0ZUltZywgZnJhbWVYLCBmcmFtZVksIGZyYW1lVywgZnJhbWVIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIHNjYW5saW5lIGxhc2VyIGJhciB3aGlsZSBkZWNvZGluZ1xuICAgIGlmIChwcm9ncmVzcyA8IDAuOTk1KSB7XG4gICAgICBjb25zdCBzY2FuWSA9IGZyYW1lWSArIHJldmVhbEg7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJFRkY5Qic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnIzJFRkY5Qic7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZnJhbWVYLCBzY2FuWSk7XG4gICAgICBjdHgubGluZVRvKGZyYW1lWCArIGZyYW1lVywgc2NhblkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSB0ZWxlbWV0cnkgY29ybmVyIGJyYWNrZXRzIG9uIHJlY2VpdmVyIGZyYW1lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcHJvZ3Jlc3MgPj0gMC45OTUgPyAnIzJFRkY5QicgOiAnIzIyRTZGRic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVJlY3QoZnJhbWVYLCBmcmFtZVksIGZyYW1lVywgZnJhbWVIKTtcblxuICAgIC8vIFN0YXR1cyBwaWxsIG92ZXJsYXkgaW5zaWRlIHRvcC1sZWZ0IG9mIHJlY2VpdmVyIGZyYW1lXG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChNYXRoLm1pbigxLCBwcm9ncmVzcykgKiAxMDApO1xuICAgIGNvbnN0IGxhYmVsID1cbiAgICAgIHBjdCA+PSAxMDBcbiAgICAgICAgPyAnRE9XTkxJTksgQ09NUExFVEUgXHUwMEI3IDEwMCUgQ0xBUklUWSBcdTAwQjcgU0VDVE9SIEFSQ0hJUEVMQUdPLTQ0TidcbiAgICAgICAgOiBgREVDT0RJTkcgT1JCSVRBTCBTVFJFQU0gXHUwMEI3ICR7cGN0fSVgO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjb25zdCBsdyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGggKyAxODtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgMTIsIDI0LCAwLjg1KSc7XG4gICAgY3R4LmZpbGxSZWN0KGZyYW1lWCArIDEwLCBmcmFtZVkgKyAxMCwgbHcsIDIyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwY3QgPj0gMTAwID8gJyMyRUZGOUInIDogJyMyMkU2RkYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VSZWN0KGZyYW1lWCArIDEwLCBmcmFtZVkgKyAxMCwgbHcsIDIyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcGN0ID49IDEwMCA/ICcjMkVGRjlCJyA6ICcjMjJFNkZGJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQobGFiZWwsIGZyYW1lWCArIDE5LCBmcmFtZVkgKyAyMS41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgT3JiaXRhbEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBCbHVlcHJpbnRSZW5kZXJlciB9IGZyb20gJy4vZ3JhcGhSZW5kZXJlcic7XG5pbXBvcnQge1xuICBhcHBseUNhcmRUb1RyYW5zZm9ybSxcbiAgY2xvbmVUcmFuc2Zvcm0sXG4gIGV2YWx1YXRlQWxpZ25tZW50LFxuICBmb3JtYXRGb3JtdWxhLFxuICBmb3JtYXROdW0sXG4gIElERU5USVRZX1RSQU5TRk9STSxcbiAgaXNDYXJkQWN0aXZlLFxuICBUSUVSUyxcbn0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHR5cGUge1xuICBBbGlnbm1lbnRNZXRyaWNzLFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG4gIFRpZXJDb25maWcsXG4gIFRyYW5zZm9ybUNhcmQsXG4gIFRyYW5zZm9ybVN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaGVzdFRpZXJVbmxvY2tlZDogMCxcbiAgYmVzdFNjb3JlOiAwLFxuICBjb21wbGV0ZWRUaWVyczogW10sXG59O1xuXG5jbGFzcyBPcmJpdGFsQ3VydmVBbGlnbkdhbWUge1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHRpZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIG1vdmVzSW5UaWVyID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50VHJhbnNmb3JtOiBUcmFuc2Zvcm1TdGF0ZSA9IGNsb25lVHJhbnNmb3JtKElERU5USVRZX1RSQU5TRk9STSk7XG4gIHByaXZhdGUgZGlzcGxheVRyYW5zZm9ybTogVHJhbnNmb3JtU3RhdGUgPSBjbG9uZVRyYW5zZm9ybShJREVOVElUWV9UUkFOU0ZPUk0pO1xuICBwcml2YXRlIGFsaWdubWVudDogQWxpZ25tZW50TWV0cmljcztcbiAgcHJpdmF0ZSBzaG93QmFzZUZuID0gdHJ1ZTtcbiAgcHJpdmF0ZSBob3ZlcmVkWDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgdHJhbnNtaXRQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgZmluYWxlUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIGZvY3VzZWRDYXJkSWR4ID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEF4aXNYID0gMDtcblxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IE9yYml0YWxBdWRpbygpO1xuICBwcml2YXRlIHJlbmRlcmVyITogQmx1ZXByaW50UmVuZGVyZXI7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZXBsYXlTaGVsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBncmFwaENhbnZhcyE6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGJnQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZmluYWxlQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgYmdSZW5kZXJlciE6IEJsdWVwcmludFJlbmRlcmVyO1xuICBwcml2YXRlIGZpbmFsZVJlbmRlcmVyITogQmx1ZXByaW50UmVuZGVyZXI7XG5cbiAgcHJpdmF0ZSB0aWVyQmFkZ2VFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpZXJUaXRsZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGllckJyaWVmaW5nRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aWVyUGlwc0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZvcm11bGFEaXNwbGF5RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXNlRm5MYWJlbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGV2aWF0aW9uVmFsdWVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRldmlhdGlvbkJhckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGlhZ25vc3RpY0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFibGVCb2R5RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNpZGVEZWNrRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvdXRzaWRlRGVja0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHJhbnNtaXRCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2dnbGVCYXNlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzZXRCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmluYWxlU2NvcmVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsZUJlc3RFbCE6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYWxpZ25tZW50ID0gZXZhbHVhdGVBbGlnbm1lbnQodGhpcy5nZXRUaWVyKCksIHRoaXMuY3VycmVudFRyYW5zZm9ybSk7XG4gIH1cblxuICBwcml2YXRlIGdldFRpZXIoKTogVGllckNvbmZpZyB7XG4gICAgcmV0dXJuIFRJRVJTW01hdGgubWF4KDAsIE1hdGgubWluKFRJRVJTLmxlbmd0aCAtIDEsIHRoaXMudGllckluZGV4KSldO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9XG5cbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IEJsdWVwcmludFJlbmRlcmVyKHRoaXMuZ3JhcGhDYW52YXMpO1xuICAgIHRoaXMuYmdSZW5kZXJlciA9IG5ldyBCbHVlcHJpbnRSZW5kZXJlcih0aGlzLmJnQ2FudmFzKTtcbiAgICB0aGlzLmZpbmFsZVJlbmRlcmVyID0gbmV3IEJsdWVwcmludFJlbmRlcmVyKHRoaXMuZmluYWxlQ2FudmFzKTtcblxuICAgIGF3YWl0IHRoaXMuYXVkaW8uaW5pdCgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzc2lvbiBkZWZlbnNpdmVseVxuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCdvcmJpdGFsX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgICAgaGlnaGVzdFRpZXJVbmxvY2tlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0VGllclVubG9ja2VkKVxuICAgICAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbihUSUVSUy5sZW5ndGggLSAxLCBOdW1iZXIocmF3LmhpZ2hlc3RUaWVyVW5sb2NrZWQpKSlcbiAgICAgICAgICAgIDogMCxcbiAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuYmVzdFNjb3JlKSkgOiAwLFxuICAgICAgICAgIGNvbXBsZXRlZFRpZXJzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRUaWVycykgPyByYXcuY29tcGxldGVkVGllcnMgOiBbXSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZURhdGEsIHsgaW50ZXJ2YWxNczogMTUwMDAsIGtleTogJ29yYml0YWxfc2F2ZV92MScgfSk7XG5cbiAgICB0aGlzLmF0dGFjaEV2ZW50cygpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5yZW5kZXJBbGxVaSgpO1xuICAgIHRoaXMudXBkYXRlU2NyZWVucygpO1xuXG4gICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb20oKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmdhbWVwbGF5U2hlbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZXBsYXktc2hlbGwnKSE7XG4gICAgdGhpcy5maW5hbGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsZS1vdmVybGF5JykhO1xuXG4gICAgdGhpcy5iZ0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmdyYXBoQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyYXBoLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuZmluYWxlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcblxuICAgIHRoaXMudGllckJhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGllci1iYWRnZScpITtcbiAgICB0aGlzLnRpZXJUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpZXItdGl0bGUnKSE7XG4gICAgdGhpcy50aWVyQnJpZWZpbmdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWVyLWJyaWVmaW5nJykhO1xuICAgIHRoaXMudGllclBpcHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWVyLXBpcHMnKSE7XG4gICAgdGhpcy5zY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmZvcm11bGFEaXNwbGF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9ybXVsYS1kaXNwbGF5JykhO1xuICAgIHRoaXMuYmFzZUZuTGFiZWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXNlLWZuLWxhYmVsJykhO1xuICAgIHRoaXMuZGV2aWF0aW9uVmFsdWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXZpYXRpb24tdmFsdWUnKSE7XG4gICAgdGhpcy5kZXZpYXRpb25CYXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXZpYXRpb24tYmFyLWZpbGwnKSE7XG4gICAgdGhpcy5kaWFnbm9zdGljRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhZ25vc3RpYy1iYW5uZXInKSE7XG4gICAgdGhpcy50YWJsZUJvZHlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlbWV0cnktdGFibGUtYm9keScpITtcbiAgICB0aGlzLmluc2lkZURlY2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNpZGUtZGVjaycpITtcbiAgICB0aGlzLm91dHNpZGVEZWNrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0c2lkZS1kZWNrJykhO1xuXG4gICAgdGhpcy50cmFuc21pdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmFuc21pdC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRvZ2dsZUJhc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9nZ2xlLWJhc2UtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5yZXNldEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNldC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZmluYWxlU2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbGUtc2NvcmUnKSE7XG4gICAgdGhpcy5maW5hbGVCZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmluYWxlLWJlc3QnKSE7XG4gIH1cblxuICBwcml2YXRlIGF0dGFjaEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKTtcbiAgICBzdGFydEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgcmVwbGF5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcGxheS1idG4nKTtcbiAgICByZXBsYXlCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIGludGVyYWN0aW9uIGFueXdoZXJlXG4gICAgY29uc3QgZmlyc3RHZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgZmlyc3RHZXN0dXJlKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIGZpcnN0R2VzdHVyZSk7XG5cbiAgICB0aGlzLnRyYW5zbWl0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy50cnlUcmFuc21pdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50b2dnbGVCYXNlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaG93QmFzZUZuID0gIXRoaXMuc2hvd0Jhc2VGbjtcbiAgICAgIHRoaXMudG9nZ2xlQmFzZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNob3dCYXNlRm4pO1xuICAgICAgdGhpcy50b2dnbGVCYXNlQnRuLnRleHRDb250ZW50ID0gdGhpcy5zaG93QmFzZUZuID8gJ2YoeCk6IE9OJyA6ICdmKHgpOiBPRkYnO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2FyZEFwcGx5KHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXNldEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucmVzZXRDdXJyZW50VHJhbnNmb3JtKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gR3JhcGggY2FudmFzIHBvaW50ZXIgaG92ZXIgLT4gaGlnaGxpZ2h0IG5lYXJlc3Qgc2FtcGxlIFhcbiAgICB0aGlzLmdyYXBoQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCB0aWVyID0gdGhpcy5nZXRUaWVyKCk7XG4gICAgICBjb25zdCBtYXRoWCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9NYXRoWChlLmNsaWVudFgsIHRpZXIpO1xuICAgICAgaWYgKG1hdGhYID09PSBudWxsKSB7XG4gICAgICAgIHRoaXMuc2V0SG92ZXJlZFgobnVsbCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGxldCBiZXN0WDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICBsZXQgYmVzdERpc3QgPSAwLjU1O1xuICAgICAgZm9yIChjb25zdCBzeCBvZiB0aWVyLnNhbXBsZVgpIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKHN4IC0gbWF0aFgpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3RYID0gc3g7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuc2V0SG92ZXJlZFgoYmVzdFgpO1xuICAgIH0pO1xuICAgIHRoaXMuZ3JhcGhDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4gdGhpcy5zZXRIb3ZlcmVkWChudWxsKSk7XG5cbiAgICAvLyBEcmFnLWFuZC1kcm9wIGNhcmQgc3VwcG9ydCBvbnRvIHRoZSBncmFwaCBjb250YWluZXIgb3IgZm9ybXVsYSBiYXJcbiAgICBjb25zdCBkcm9wWm9uZXMgPSBbdGhpcy5ncmFwaENhbnZhcywgdGhpcy5mb3JtdWxhRGlzcGxheUVsXTtcbiAgICBmb3IgKGNvbnN0IHpvbmUgb2YgZHJvcFpvbmVzKSB7XG4gICAgICB6b25lLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdvdmVyJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB6b25lLmNsYXNzTGlzdC5hZGQoJ2Ryb3AtYWN0aXZlJyk7XG4gICAgICB9KTtcbiAgICAgIHpvbmUuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2xlYXZlJywgKCkgPT4ge1xuICAgICAgICB6b25lLmNsYXNzTGlzdC5yZW1vdmUoJ2Ryb3AtYWN0aXZlJyk7XG4gICAgICB9KTtcbiAgICAgIHpvbmUuYWRkRXZlbnRMaXN0ZW5lcignZHJvcCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgem9uZS5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWFjdGl2ZScpO1xuICAgICAgICBjb25zdCBjYXJkSWQgPSBlLmRhdGFUcmFuc2Zlcj8uZ2V0RGF0YSgndGV4dC9wbGFpbicpO1xuICAgICAgICBpZiAoY2FyZElkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXBwbHlDYXJkQnlJZChjYXJkSWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc5Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgY29uc3QgY2FyZCA9IHRoaXMuZ2V0VGllcigpLmNhcmRzW2lkeF07XG4gICAgICAgIGlmIChjYXJkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXBwbHlDYXJkQnlJZChjYXJkLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICBjb25zdCB0aWVyID0gdGhpcy5nZXRUaWVyKCk7XG4gICAgICAgIGNvbnN0IGNhcmQgPSB0aWVyLmNhcmRzLmZpbmQoKGMpID0+IGMuZG9tYWluID09PSAnaW5zaWRlJyAmJiBjLnZhbHVlID4gMCkgPz8gdGllci5jYXJkc1swXTtcbiAgICAgICAgaWYgKGNhcmQpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5hcHBseUNhcmRCeUlkKGNhcmQuaWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgY29uc3QgdGllciA9IHRoaXMuZ2V0VGllcigpO1xuICAgICAgICBjb25zdCBjYXJkID0gdGllci5jYXJkcy5maW5kKChjKSA9PiBjLmRvbWFpbiA9PT0gJ2luc2lkZScgJiYgYy52YWx1ZSA8IDApID8/IHRpZXIuY2FyZHNbMF07XG4gICAgICAgIGlmIChjYXJkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXBwbHlDYXJkQnlJZChjYXJkLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgICBjb25zdCB0aWVyID0gdGhpcy5nZXRUaWVyKCk7XG4gICAgICAgIGNvbnN0IGNhcmQgPSB0aWVyLmNhcmRzLmZpbmQoKGMpID0+IGMuZG9tYWluID09PSAnb3V0c2lkZScgJiYgYy52YWx1ZSA+IDApID8/IHRpZXIuY2FyZHNbdGllci5jYXJkcy5sZW5ndGggLSAxXTtcbiAgICAgICAgaWYgKGNhcmQpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5hcHBseUNhcmRCeUlkKGNhcmQuaWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dEb3duJyB8fCBlLmtleSA9PT0gJ3MnIHx8IGUua2V5ID09PSAnUycpIHtcbiAgICAgICAgY29uc3QgdGllciA9IHRoaXMuZ2V0VGllcigpO1xuICAgICAgICBjb25zdCBjYXJkID0gdGllci5jYXJkcy5maW5kKChjKSA9PiBjLmRvbWFpbiA9PT0gJ291dHNpZGUnICYmIGMudmFsdWUgPCAwKSA/PyB0aWVyLmNhcmRzW3RpZXIuY2FyZHMubGVuZ3RoIC0gMV07XG4gICAgICAgIGlmIChjYXJkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXBwbHlDYXJkQnlJZChjYXJkLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgICAgdGhpcy5yZXNldEN1cnJlbnRUcmFuc2Zvcm0oKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdmJyB8fCBlLmtleSA9PT0gJ0YnKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlQmFzZUJ0bi5jbGljaygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cnlUcmFuc21pdCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgICB0aGlzLmJnUmVuZGVyZXIucmVzaXplKCk7XG4gICAgICB0aGlzLmZpbmFsZVJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRIb3ZlcmVkWCh4OiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaG92ZXJlZFggPT09IHgpIHJldHVybjtcbiAgICB0aGlzLmhvdmVyZWRYID0geDtcbiAgICBjb25zdCByb3dzID0gdGhpcy50YWJsZUJvZHlFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxUYWJsZVJvd0VsZW1lbnQ+KCd0cltkYXRhLXhdJyk7XG4gICAgcm93cy5mb3JFYWNoKCh0cikgPT4ge1xuICAgICAgY29uc3QgcnggPSBOdW1iZXIodHIuZGF0YXNldC54KTtcbiAgICAgIHRyLmNsYXNzTGlzdC50b2dnbGUoJ3Jvdy1ob3ZlcicsIHggIT09IG51bGwgJiYgTWF0aC5hYnMocnggLSB4KSA8IDAuMDEpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYOiBNVVRFRCcgOiAnU0ZYOiBPTic7XG4gICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ211dGVkJywgbXV0ZWQpO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudGllckluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmZpbmFsZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmxvYWRUaWVyKDApO1xuICAgIHRoaXMudXBkYXRlU2NyZWVucygpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNhcmRBcHBseSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFRpZXIoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGllckluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oVElFUlMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLm1vdmVzSW5UaWVyID0gMDtcbiAgICB0aGlzLnRyYW5zbWl0UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuZm9jdXNlZENhcmRJZHggPSAwO1xuICAgIHRoaXMuY3VycmVudFRyYW5zZm9ybSA9IGNsb25lVHJhbnNmb3JtKElERU5USVRZX1RSQU5TRk9STSk7XG4gICAgdGhpcy5kaXNwbGF5VHJhbnNmb3JtID0gY2xvbmVUcmFuc2Zvcm0oSURFTlRJVFlfVFJBTlNGT1JNKTtcbiAgICB0aGlzLmFsaWdubWVudCA9IGV2YWx1YXRlQWxpZ25tZW50KHRoaXMuZ2V0VGllcigpLCB0aGlzLmN1cnJlbnRUcmFuc2Zvcm0pO1xuICAgIHRoaXMucmVuZGVyQWxsVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDdXJyZW50VHJhbnNmb3JtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5jdXJyZW50VHJhbnNmb3JtID0gY2xvbmVUcmFuc2Zvcm0oSURFTlRJVFlfVFJBTlNGT1JNKTtcbiAgICB0aGlzLmFsaWdubWVudCA9IGV2YWx1YXRlQWxpZ25tZW50KHRoaXMuZ2V0VGllcigpLCB0aGlzLmN1cnJlbnRUcmFuc2Zvcm0pO1xuICAgIHRoaXMuYXVkaW8ucGxheUNhcmRSZW1vdmUoKTtcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNVaSgpO1xuICB9XG5cbiAgYXBwbHlDYXJkQnlJZChjYXJkSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgdGllciA9IHRoaXMuZ2V0VGllcigpO1xuICAgIGNvbnN0IGNhcmQgPSB0aWVyLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNhcmRJZCk7XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmV2RGV2aWF0aW9uID0gdGhpcy5hbGlnbm1lbnQudG90YWxEZXZpYXRpb247XG4gICAgY29uc3Qgd2FzQWxpZ25lZCA9IHRoaXMuYWxpZ25tZW50LmlzQWxpZ25lZDtcblxuICAgIGNvbnN0IHsgbmV4dCwgYWN0aXZhdGVkIH0gPSBhcHBseUNhcmRUb1RyYW5zZm9ybSh0aGlzLmN1cnJlbnRUcmFuc2Zvcm0sIGNhcmQpO1xuICAgIHRoaXMuY3VycmVudFRyYW5zZm9ybSA9IG5leHQ7XG4gICAgdGhpcy5tb3Zlc0luVGllcisrO1xuICAgIHRoaXMuYWxpZ25tZW50ID0gZXZhbHVhdGVBbGlnbm1lbnQodGllciwgdGhpcy5jdXJyZW50VHJhbnNmb3JtKTtcblxuICAgIGlmIChhY3RpdmF0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNhcmRBcHBseShjYXJkLmRvbWFpbiA9PT0gJ2luc2lkZScpO1xuICAgICAgaWYgKHRoaXMuYWxpZ25tZW50LmlzQWxpZ25lZCAmJiAhd2FzQWxpZ25lZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMb2NrUmVhZHkoKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlNb3JwaEh1bSh0aGlzLmFsaWdubWVudC50b3RhbERldmlhdGlvbiA8IHByZXZEZXZpYXRpb24pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDYXJkUmVtb3ZlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJEeW5hbWljVWkoKTtcbiAgfVxuXG4gIHNvbHZlQ3VycmVudFRpZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCB0aWVyID0gdGhpcy5nZXRUaWVyKCk7XG4gICAgdGhpcy5jdXJyZW50VHJhbnNmb3JtID0gY2xvbmVUcmFuc2Zvcm0odGllci50YXJnZXQpO1xuICAgIHRoaXMuYWxpZ25tZW50ID0gZXZhbHVhdGVBbGlnbm1lbnQodGllciwgdGhpcy5jdXJyZW50VHJhbnNmb3JtKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlMb2NrUmVhZHkoKTtcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNVaSgpO1xuICB9XG5cbiAgdHJ5VHJhbnNtaXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuYWxpZ25tZW50LmlzQWxpZ25lZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMudHJhbnNtaXRCdG4uY2xhc3NMaXN0LnJlbW92ZSgnc2hha2UnKTtcbiAgICAgIHZvaWQgdGhpcy50cmFuc21pdEJ0bi5vZmZzZXRXaWR0aDtcbiAgICAgIHRoaXMudHJhbnNtaXRCdG4uY2xhc3NMaXN0LmFkZCgnc2hha2UnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNjcmVlbiA9ICd0cmFuc21pdHRpbmcnO1xuICAgIHRoaXMudHJhbnNtaXRQcm9ncmVzcyA9IDAuMDAxO1xuICAgIHRoaXMuYXVkaW8ucGxheVRyYW5zbWl0KCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTUsIDMwLCAyNV0pO1xuXG4gICAgLy8gQ2FsY3VsYXRlIHRpZXIgc2NvcmUgKGJhc2UgMjUwICsgZWZmaWNpZW5jeSBib251cylcbiAgICBjb25zdCB0aWVyQm9udXMgPSBNYXRoLm1heCg1MCwgMjUwIC0gTWF0aC5tYXgoMCwgdGhpcy5tb3Zlc0luVGllciAtIDMpICogMjApO1xuICAgIHRoaXMuc2NvcmUgKz0gdGllckJvbnVzO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRUaWVycy5pbmNsdWRlcyh0aGlzLmdldFRpZXIoKS5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkVGllcnMucHVzaCh0aGlzLmdldFRpZXIoKS5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdFRpZXJVbmxvY2tlZCA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0VGllclVubG9ja2VkLFxuICAgICAgTWF0aC5taW4oVElFUlMubGVuZ3RoIC0gMSwgdGhpcy50aWVySW5kZXggKyAxKSxcbiAgICApO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdvcmJpdGFsX3NhdmVfdjEnLCB0aGlzLnNhdmVEYXRhKTtcblxuICAgIHRoaXMudHJhbnNtaXRCdG4udGV4dENvbnRlbnQgPSAnQkVBTUlORyBURUxFTUVUUlkuLi4nO1xuICAgIHRoaXMudHJhbnNtaXRCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVHJhbnNtaXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGllckluZGV4ICsgMSA8IFRJRVJTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRUaWVyKHRoaXMudGllckluZGV4ICsgMSk7XG4gICAgICB0aGlzLnVwZGF0ZVNjcmVlbnMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZmluYWxlJztcbiAgICAgIHRoaXMuZmluYWxlUHJvZ3Jlc3MgPSAwO1xuICAgICAgdGhpcy5maW5hbGVTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5maW5hbGVCZXN0RWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUpO1xuICAgICAgdGhpcy51cGRhdGVTY3JlZW5zKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlGaW5hbGVGYW5mYXJlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTY3JlZW5zKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmdhbWVwbGF5U2hlbGwuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyAmJiB0aGlzLnNjcmVlbiAhPT0gJ3RyYW5zbWl0dGluZycsXG4gICAgKTtcbiAgICB0aGlzLmZpbmFsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICdmaW5hbGUnKTtcblxuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgdGhpcy5iZ1JlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIHRoaXMuZmluYWxlUmVuZGVyZXIucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFsbFVpKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpZXIgPSB0aGlzLmdldFRpZXIoKTtcbiAgICB0aGlzLnRpZXJCYWRnZUVsLnRleHRDb250ZW50ID0gYFRJRVIgJHt0aWVyLmlkfS8ke1RJRVJTLmxlbmd0aH0gXHUwMEI3ICR7dGllci5zZWN0b3JDb2RlfWA7XG4gICAgdGhpcy50aWVyVGl0bGVFbC50ZXh0Q29udGVudCA9IHRpZXIudGl0bGU7XG4gICAgdGhpcy50aWVyQnJpZWZpbmdFbC50ZXh0Q29udGVudCA9IHRpZXIuYnJpZWZpbmc7XG4gICAgdGhpcy5iYXNlRm5MYWJlbEVsLnRleHRDb250ZW50ID0gYEJhc2UgJHt0aWVyLmJhc2VGbi5mb3JtdWxhVGV4dH1gO1xuXG4gICAgLy8gUmVuZGVyIHRpZXIgcGlwc1xuICAgIHRoaXMudGllclBpcHNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBUSUVSUy5mb3JFYWNoKCh0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHBpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgcGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHBpcC5jbGFzc05hbWUgPSAndGllci1waXAnO1xuICAgICAgcGlwLnRpdGxlID0gYFRpZXIgJHt0LmlkfTogJHt0LnRpdGxlfWA7XG4gICAgICBwaXAudGV4dENvbnRlbnQgPSBTdHJpbmcodC5pZCk7XG4gICAgICBpZiAoaWR4ID09PSB0aGlzLnRpZXJJbmRleCkgcGlwLmNsYXNzTGlzdC5hZGQoJ2N1cnJlbnQnKTtcbiAgICAgIGVsc2UgaWYgKGlkeCA8IHRoaXMudGllckluZGV4IHx8IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkVGllcnMuaW5jbHVkZXModC5pZCkpIHtcbiAgICAgICAgcGlwLmNsYXNzTGlzdC5hZGQoJ2RvbmUnKTtcbiAgICAgIH1cbiAgICAgIHBpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5sb2FkVGllcihpZHgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMudGllclBpcHNFbC5hcHBlbmRDaGlsZChwaXApO1xuICAgIH0pO1xuXG4gICAgLy8gQnVpbGQgY2FyZCBidXR0b25zXG4gICAgdGhpcy5idWlsZENhcmREZWNrcyh0aWVyKTtcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNVaSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENhcmREZWNrcyh0aWVyOiBUaWVyQ29uZmlnKTogdm9pZCB7XG4gICAgdGhpcy5pbnNpZGVEZWNrRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5vdXRzaWRlRGVja0VsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgdGllci5jYXJkcy5mb3JFYWNoKChjYXJkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgdHJhbnNmb3JtLWNhcmQgJHtjYXJkLmRvbWFpbiA9PT0gJ2luc2lkZScgPyAnY2FyZC1pbnNpZGUnIDogJ2NhcmQtb3V0c2lkZSd9YDtcbiAgICAgIGJ0bi5kYXRhc2V0LmNhcmRJZCA9IGNhcmQuaWQ7XG4gICAgICBidG4uZHJhZ2dhYmxlID0gdHJ1ZTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1rZXlcIj4ke2lkeCArIDF9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtZm9ybXVsYVwiPiR7Y2FyZC5sYWJlbH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC10YWdcIj4ke2NhcmQuc3VibGFiZWx9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmFwcGx5Q2FyZEJ5SWQoY2FyZC5pZCk7XG4gICAgICB9KTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdkcmFnc3RhcnQnLCAoZSkgPT4ge1xuICAgICAgICBlLmRhdGFUcmFuc2Zlcj8uc2V0RGF0YSgndGV4dC9wbGFpbicsIGNhcmQuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIGlmIChjYXJkLmRvbWFpbiA9PT0gJ2luc2lkZScpIHtcbiAgICAgICAgdGhpcy5pbnNpZGVEZWNrRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMub3V0c2lkZURlY2tFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEeW5hbWljVWkoKTogdm9pZCB7XG4gICAgY29uc3QgdGllciA9IHRoaXMuZ2V0VGllcigpO1xuICAgIGNvbnN0IG0gPSB0aGlzLmFsaWdubWVudDtcblxuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmZvcm11bGFEaXNwbGF5RWwudGV4dENvbnRlbnQgPSBmb3JtYXRGb3JtdWxhKHRoaXMuY3VycmVudFRyYW5zZm9ybSk7XG4gICAgdGhpcy5mb3JtdWxhRGlzcGxheUVsLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIG0uaXNBbGlnbmVkKTtcblxuICAgIC8vIERldmlhdGlvbiBtZXRlclxuICAgIHRoaXMuZGV2aWF0aW9uVmFsdWVFbC50ZXh0Q29udGVudCA9IG0uaXNBbGlnbmVkXG4gICAgICA/ICcwLjAwIFx1MDBCNyBMT0NLRUQnXG4gICAgICA6IGAke20udG90YWxEZXZpYXRpb24udG9GaXhlZCgyKX0gLyBcdTIyNjQgJHt0aWVyLmVycm9yQnVkZ2V0LnRvRml4ZWQoMil9YDtcbiAgICBjb25zdCBhY2N1cmFjeVBjdCA9IG0uaXNBbGlnbmVkXG4gICAgICA/IDEwMFxuICAgICAgOiBNYXRoLm1heCg0LCBNYXRoLm1pbig5NiwgTWF0aC5yb3VuZCgxMDAgLyAoMSArIG0udG90YWxEZXZpYXRpb24gKiAwLjI4KSkpKTtcbiAgICB0aGlzLmRldmlhdGlvbkJhckVsLnN0eWxlLndpZHRoID0gYCR7YWNjdXJhY3lQY3R9JWA7XG4gICAgdGhpcy5kZXZpYXRpb25CYXJFbC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCBtLmlzQWxpZ25lZCk7XG4gICAgdGhpcy5kZXZpYXRpb25CYXJFbC5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgbS5kaWFnbm9zdGljS2luZCA9PT0gJ3dhcm4nKTtcblxuICAgIC8vIERpYWdub3N0aWMgdGVsZW1ldHJ5IGJhbm5lclxuICAgIHRoaXMuZGlhZ25vc3RpY0VsLnRleHRDb250ZW50ID0gbS5kaWFnbm9zdGljO1xuICAgIHRoaXMuZGlhZ25vc3RpY0VsLmRhdGFzZXQua2luZCA9IG0uZGlhZ25vc3RpY0tpbmQ7XG5cbiAgICAvLyBVcGRhdGUgbnVtZXJpYyB0YWJsZSByb3dzXG4gICAgdGhpcy50YWJsZUJvZHlFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHJvdyBvZiBtLnJvd3MpIHtcbiAgICAgIGNvbnN0IHRyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndHInKTtcbiAgICAgIHRyLmRhdGFzZXQueCA9IFN0cmluZyhyb3cueCk7XG4gICAgICB0ci5jbGFzc05hbWUgPSByb3cubWF0Y2hlZCA/ICdyb3ctbWF0Y2gnIDogJ3Jvdy1taXNtYXRjaCc7XG4gICAgICBpZiAodGhpcy5ob3ZlcmVkWCAhPT0gbnVsbCAmJiBNYXRoLmFicyh0aGlzLmhvdmVyZWRYIC0gcm93LngpIDwgMC4wMSkge1xuICAgICAgICB0ci5jbGFzc0xpc3QuYWRkKCdyb3ctaG92ZXInKTtcbiAgICAgIH1cbiAgICAgIHRyLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHRkIGNsYXNzPVwiY29sLXhcIj4ke2Zvcm1hdE51bShyb3cueCl9PC90ZD5cbiAgICAgICAgPHRkIGNsYXNzPVwiY29sLWJhc2VcIj4ke2Zvcm1hdE51bShyb3cuYmFzZVkpfTwvdGQ+XG4gICAgICAgIDx0ZCBjbGFzcz1cImNvbC1naG9zdFwiPiR7Zm9ybWF0TnVtKHJvdy5naG9zdFkpfTwvdGQ+XG4gICAgICAgIDx0ZCBjbGFzcz1cImNvbC10YXJnZXRcIj4ke2Zvcm1hdE51bShyb3cudGFyZ2V0WSl9PC90ZD5cbiAgICAgICAgPHRkIGNsYXNzPVwiY29sLXN0YXR1c1wiPiR7cm93Lm1hdGNoZWQgPyAnTE9DSycgOiBgXHUwMzk0JHtmb3JtYXROdW0ocm93LmRpZmYpfWB9PC90ZD5cbiAgICAgIGA7XG4gICAgICB0ci5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZW50ZXInLCAoKSA9PiB0aGlzLnNldEhvdmVyZWRYKHJvdy54KSk7XG4gICAgICB0ci5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB0aGlzLnNldEhvdmVyZWRYKG51bGwpKTtcbiAgICAgIHRoaXMudGFibGVCb2R5RWwuYXBwZW5kQ2hpbGQodHIpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjYXJkIGFjdGl2ZSBzdGF0ZXNcbiAgICBjb25zdCBjYXJkcyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudHJhbnNmb3JtLWNhcmQnKTtcbiAgICBjYXJkcy5mb3JFYWNoKChlbCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjYXJkID0gdGllci5jYXJkcy5maW5kKChjKSA9PiBjLmlkID09PSBlbC5kYXRhc2V0LmNhcmRJZCk7XG4gICAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlzQ2FyZEFjdGl2ZSh0aGlzLmN1cnJlbnRUcmFuc2Zvcm0sIGNhcmQpKTtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2dhbWVwYWQtZm9jdXMnLCB0aGlzLmdhbWVwYWRBY3RpdmUgJiYgaWR4ID09PSB0aGlzLmZvY3VzZWRDYXJkSWR4KTtcbiAgICB9KTtcblxuICAgIC8vIFRyYW5zbWl0IENUQSBidXR0b25cbiAgICB0aGlzLnRyYW5zbWl0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy50cmFuc21pdEJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeScsIG0uaXNBbGlnbmVkKTtcbiAgICB0aGlzLnRyYW5zbWl0QnRuLnRleHRDb250ZW50ID0gbS5pc0FsaWduZWRcbiAgICAgID8gJ0xPQ0stT04gXHUwMEI3IFRSQU5TTUlUIERBVEEnXG4gICAgICA6IGBBTElHTiBDVVJWRSAoJHttLm1hdGNoZWRDb3VudH0vJHttLnRvdGFsUm93c30gUk9XUylgO1xuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT5cbiAgICAgIEJvb2xlYW4ocHJlc3NlZFtpZHhdICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdKTtcblxuICAgIGlmIChwcmVzc2VkLnNvbWUoQm9vbGVhbikgfHwgTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjY1KSB7XG4gICAgICB0aGlzLmdhbWVwYWRBY3RpdmUgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgdGllciA9IHRoaXMuZ2V0VGllcigpO1xuICAgICAgY29uc3QgYXhpc1ggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgbW92ZVJpZ2h0ID0ganVzdFByZXNzZWQoMTUpIHx8IChheGlzWCA+IDAuNjUgJiYgdGhpcy5wcmV2R2FtZXBhZEF4aXNYIDw9IDAuNjUpO1xuICAgICAgY29uc3QgbW92ZUxlZnQgPSBqdXN0UHJlc3NlZCgxNCkgfHwgKGF4aXNYIDwgLTAuNjUgJiYgdGhpcy5wcmV2R2FtZXBhZEF4aXNYID49IC0wLjY1KTtcbiAgICAgIGlmIChtb3ZlUmlnaHQpIHtcbiAgICAgICAgdGhpcy5mb2N1c2VkQ2FyZElkeCA9ICh0aGlzLmZvY3VzZWRDYXJkSWR4ICsgMSkgJSB0aWVyLmNhcmRzLmxlbmd0aDtcbiAgICAgICAgdGhpcy5yZW5kZXJEeW5hbWljVWkoKTtcbiAgICAgIH0gZWxzZSBpZiAobW92ZUxlZnQpIHtcbiAgICAgICAgdGhpcy5mb2N1c2VkQ2FyZElkeCA9XG4gICAgICAgICAgKHRoaXMuZm9jdXNlZENhcmRJZHggLSAxICsgdGllci5jYXJkcy5sZW5ndGgpICUgdGllci5jYXJkcy5sZW5ndGg7XG4gICAgICAgIHRoaXMucmVuZGVyRHluYW1pY1VpKCk7XG4gICAgICB9XG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkpIHtcbiAgICAgICAgY29uc3QgY2FyZCA9IHRpZXIuY2FyZHNbdGhpcy5mb2N1c2VkQ2FyZElkeF07XG4gICAgICAgIGlmIChjYXJkKSB0aGlzLmFwcGx5Q2FyZEJ5SWQoY2FyZC5pZCk7XG4gICAgICB9XG4gICAgICBpZiAoanVzdFByZXNzZWQoMSkpIHtcbiAgICAgICAgdGhpcy5yZXNldEN1cnJlbnRUcmFuc2Zvcm0oKTtcbiAgICAgIH1cbiAgICAgIGlmIChqdXN0UHJlc3NlZCgyKSB8fCBqdXN0UHJlc3NlZCg5KSkge1xuICAgICAgICB0aGlzLnRyeVRyYW5zbWl0KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnByZXZHYW1lcGFkQXhpc1ggPSBheGlzWDtcbiAgICB9XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IHByZXNzZWQ7XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIC8vIFNtb290aGx5IGludGVycG9sYXRlIGdob3N0IGN1cnZlIGRpc3BsYXkgcGFyYW1ldGVyc1xuICAgIGNvbnN0IGFscGhhID0gMSAtIE1hdGguZXhwKC0xMiAqIGNsYW1wZWREdCk7XG4gICAgdGhpcy5kaXNwbGF5VHJhbnNmb3JtLmhTaGlmdCArPVxuICAgICAgKHRoaXMuY3VycmVudFRyYW5zZm9ybS5oU2hpZnQgLSB0aGlzLmRpc3BsYXlUcmFuc2Zvcm0uaFNoaWZ0KSAqIGFscGhhO1xuICAgIHRoaXMuZGlzcGxheVRyYW5zZm9ybS5oRmxpcCA9ICh0aGlzLmRpc3BsYXlUcmFuc2Zvcm0uaEZsaXAgK1xuICAgICAgKHRoaXMuY3VycmVudFRyYW5zZm9ybS5oRmxpcCAtIHRoaXMuZGlzcGxheVRyYW5zZm9ybS5oRmxpcCkgKiBhbHBoYSkgYXMgMSB8IC0xO1xuICAgIHRoaXMuZGlzcGxheVRyYW5zZm9ybS5oU2NhbGUgKz1cbiAgICAgICh0aGlzLmN1cnJlbnRUcmFuc2Zvcm0uaFNjYWxlIC0gdGhpcy5kaXNwbGF5VHJhbnNmb3JtLmhTY2FsZSkgKiBhbHBoYTtcbiAgICB0aGlzLmRpc3BsYXlUcmFuc2Zvcm0udlNoaWZ0ICs9XG4gICAgICAodGhpcy5jdXJyZW50VHJhbnNmb3JtLnZTaGlmdCAtIHRoaXMuZGlzcGxheVRyYW5zZm9ybS52U2hpZnQpICogYWxwaGE7XG4gICAgdGhpcy5kaXNwbGF5VHJhbnNmb3JtLnZGbGlwID0gKHRoaXMuZGlzcGxheVRyYW5zZm9ybS52RmxpcCArXG4gICAgICAodGhpcy5jdXJyZW50VHJhbnNmb3JtLnZGbGlwIC0gdGhpcy5kaXNwbGF5VHJhbnNmb3JtLnZGbGlwKSAqIGFscGhhKSBhcyAxIHwgLTE7XG4gICAgdGhpcy5kaXNwbGF5VHJhbnNmb3JtLnZTY2FsZSArPVxuICAgICAgKHRoaXMuY3VycmVudFRyYW5zZm9ybS52U2NhbGUgLSB0aGlzLmRpc3BsYXlUcmFuc2Zvcm0udlNjYWxlKSAqIGFscGhhO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndHJhbnNtaXR0aW5nJykge1xuICAgICAgdGhpcy50cmFuc21pdFByb2dyZXNzICs9IGNsYW1wZWREdCAqIDEuMTU7XG4gICAgICBpZiAodGhpcy50cmFuc21pdFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy50cmFuc21pdFByb2dyZXNzID0gMTtcbiAgICAgICAgdGhpcy5maW5pc2hUcmFuc21pdCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdmaW5hbGUnKSB7XG4gICAgICB0aGlzLmZpbmFsZVByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5maW5hbGVQcm9ncmVzcyArIGNsYW1wZWREdCAqIDAuMzgpO1xuICAgIH1cblxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICB0aGlzLmRyYXcoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3KCk6IHZvaWQge1xuICAgIGNvbnN0IHJjID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHRpZXI6IHRoaXMuZ2V0VGllcigpLFxuICAgICAgZGlzcGxheVRyYW5zZm9ybTogdGhpcy5kaXNwbGF5VHJhbnNmb3JtLFxuICAgICAgYWxpZ25tZW50OiB0aGlzLmFsaWdubWVudCxcbiAgICAgIHNob3dCYXNlRm46IHRoaXMuc2hvd0Jhc2VGbixcbiAgICAgIGhvdmVyZWRYOiB0aGlzLmhvdmVyZWRYLFxuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgdHJhbnNtaXRQcm9ncmVzczogdGhpcy50cmFuc21pdFByb2dyZXNzLFxuICAgICAgZmluYWxlUHJvZ3Jlc3M6IHRoaXMuZmluYWxlUHJvZ3Jlc3MsXG4gICAgfTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5iZ1JlbmRlcmVyLnJlbmRlcihyYyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2ZpbmFsZScpIHtcbiAgICAgIHRoaXMuZmluYWxlUmVuZGVyZXIucmVuZGVyKHJjKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIocmMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwO1xuICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCB0aWVyID0gdGhpcy5nZXRUaWVyKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgdGllckluZGV4OiB0aGlzLnRpZXJJbmRleCxcbiAgICAgIHRpZXJDb3VudDogVElFUlMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGRldmlhdGlvbjogdGhpcy5hbGlnbm1lbnQudG90YWxEZXZpYXRpb24sXG4gICAgICBlcnJvckJ1ZGdldDogdGllci5lcnJvckJ1ZGdldCxcbiAgICAgIGlzQWxpZ25lZDogdGhpcy5hbGlnbm1lbnQuaXNBbGlnbmVkLFxuICAgICAgYWN0aXZlRm9ybXVsYTogZm9ybWF0Rm9ybXVsYSh0aGlzLmN1cnJlbnRUcmFuc2Zvcm0pLFxuICAgICAgdGFyZ2V0Rm9ybXVsYTogZm9ybWF0Rm9ybXVsYSh0aWVyLnRhcmdldCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgdHJhbnNmb3JtOiBjbG9uZVRyYW5zZm9ybSh0aGlzLmN1cnJlbnRUcmFuc2Zvcm0pLFxuICAgICAgICBhY3RpdmVDYXJkSWRzOiB0aWVyLmNhcmRzXG4gICAgICAgICAgLmZpbHRlcigoYykgPT4gaXNDYXJkQWN0aXZlKHRoaXMuY3VycmVudFRyYW5zZm9ybSwgYykpXG4gICAgICAgICAgLm1hcCgoYykgPT4gYy5pZCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHRpZXJJbmRleDogdGhpcy50aWVySW5kZXgsXG4gICAgICAgIHRpZXJDb3VudDogVElFUlMubGVuZ3RoLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIGRldmlhdGlvbjogdGhpcy5hbGlnbm1lbnQudG90YWxEZXZpYXRpb24sXG4gICAgICAgIGVycm9yQnVkZ2V0OiB0aGlzLmdldFRpZXIoKS5lcnJvckJ1ZGdldCxcbiAgICAgICAgaXNBbGlnbmVkOiB0aGlzLmFsaWdubWVudC5pc0FsaWduZWQsXG4gICAgICAgIGFjdGl2ZUZvcm11bGE6IGZvcm1hdEZvcm11bGEodGhpcy5jdXJyZW50VHJhbnNmb3JtKSxcbiAgICAgICAgdGFyZ2V0Rm9ybXVsYTogZm9ybWF0Rm9ybXVsYSh0aGlzLmdldFRpZXIoKS50YXJnZXQpLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB0cmFuc2Zvcm06IGNsb25lVHJhbnNmb3JtKHRoaXMuY3VycmVudFRyYW5zZm9ybSksXG4gICAgICAgICAgYWN0aXZlQ2FyZElkczogW10sXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgYXBwbHlDYXJkQnlJZDogKGlkOiBzdHJpbmcpID0+IHRoaXMuYXBwbHlDYXJkQnlJZChpZCksXG4gICAgICBzb2x2ZUN1cnJlbnRUaWVyOiAoKSA9PiB0aGlzLnNvbHZlQ3VycmVudFRpZXIoKSxcbiAgICAgIHRyYW5zbWl0VGllcjogKCkgPT4gdGhpcy50cnlUcmFuc21pdCgpLFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IE9yYml0YWxDdXJ2ZUFsaWduR2FtZSgpO1xudm9pZCBhcHAuaW5pdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FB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
