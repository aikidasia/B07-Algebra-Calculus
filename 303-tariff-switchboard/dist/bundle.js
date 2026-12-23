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
  var SwitchboardAudio = class {
    mgr;
    humOsc1 = null;
    humOsc2 = null;
    humGain = null;
    humFilter = null;
    bgmLoaded = false;
    started = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.65,
        muteStorageKey: "tariff_switchboard_muted",
        defaultSfxMinGapMs: 35
      });
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    async unlockAndStart() {
      await this.mgr.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        await this.mgr.load({
          bgm: "assets/audio/bgm_control_room.mp3"
        });
      }
      if (!this.started) {
        this.started = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.75, fadeMs: 600 });
        this.startElectricalHum();
      }
    }
    startElectricalHum() {
      const ctx = this.mgr.context;
      const bus = this.mgr.bgmGain;
      if (!ctx || !bus || this.humOsc1) return;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 260;
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.value = 0.055;
      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.value = 60;
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 120;
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.35;
      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc1.start();
      osc2.start();
      this.humOsc1 = osc1;
      this.humOsc2 = osc2;
      this.humGain = gain;
      this.humFilter = filter;
    }
    /**
     * Smoothly modulates the steady mid-century electrical hum based on
     * power flow smoothness (0..1) and whether there is a short-circuit.
     */
    updateHum(powerRatio, isTesting, hasShortCircuit) {
      const ctx = this.mgr.context;
      if (!ctx || !this.humOsc1 || !this.humOsc2 || !this.humGain || !this.humFilter) return;
      const now = ctx.currentTime;
      const clamped = Math.max(0, Math.min(1, powerRatio));
      const baseFreq = hasShortCircuit ? 55 : 60 + clamped * 28 + (isTesting ? 18 : 0);
      this.humOsc1.frequency.setTargetAtTime(baseFreq, now, 0.14);
      this.humOsc2.frequency.setTargetAtTime(baseFreq * 2, now, 0.14);
      this.humFilter.frequency.setTargetAtTime(
        hasShortCircuit ? 520 : 220 + clamped * 240 + (isTesting ? 140 : 0),
        now,
        0.14
      );
      this.humGain.gain.setTargetAtTime(
        hasShortCircuit ? 0.09 : 0.045 + clamped * 0.045 + (isTesting ? 0.035 : 0),
        now,
        0.14
      );
    }
    /** Crisp mechanical bakelite switch click */
    playSwitchClick(high = false) {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(high ? 920 : 620, now);
      osc.frequency.exponentialRampToValueAtTime(high ? 240 : 170, now + 0.038);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    /** Heavy plug-in relay clunk when wiring a rule module */
    playWirePlug() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.07);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.095);
    }
    /** Subtle tick when sliding a boundary handle across integer kWh marks */
    playSlideTick() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.02);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.025);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.03);
    }
    /** Harsh electric arc buzz for Billing Short-Circuit */
    playShortCircuit() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.linearRampToValueAtTime(92, now + 0.28);
      osc2.type = "square";
      osc2.frequency.setValueAtTime(243, now);
      osc2.frequency.linearRampToValueAtTime(175, now + 0.28);
      filter.type = "bandpass";
      filter.frequency.value = 680;
      filter.Q.value = 1.6;
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.3);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.31);
      osc2.stop(now + 0.31);
    }
    /** Hollow descending double-beep for Unbilled Gap or Rate Mismatch */
    playFaultTone() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.isMuted()) return;
      const now = ctx.currentTime;
      [0, 0.13].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(idx === 0 ? 340 : 255, now + offset);
        gain.gain.setValueAtTime(0.22, now + offset);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + offset + 0.11);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
      });
    }
    /** Warm chime pitched to the verified dollar output f(x) */
    playMeterPass(dollarValue, yMax) {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.isMuted()) return;
      const now = ctx.currentTime;
      const ratio = Math.max(0, Math.min(1, dollarValue / Math.max(1, yMax)));
      const freq = 392 + ratio * 392;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.26);
    }
    /** Triumphant mid-century warm chord when a Shift is cleared */
    playShiftClear() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [392, 493.88, 587.33, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.085;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.48);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    }
  };

  // src/levels.ts
  function evalRule(rule, x) {
    return rule.m * x + rule.b;
  }
  function pointInInterval(iv, x) {
    const afterStart = iv.leftClosed ? x >= iv.start : x > iv.start;
    const beforeEnd = iv.rightClosed ? x <= iv.end : x < iv.end;
    return afterStart && beforeEnd;
  }
  function formatDomain(iv) {
    const lOp = iv.leftClosed ? "\u2264" : "<";
    const rOp = iv.rightClosed ? "\u2264" : "<";
    return `${iv.start} ${lOp} x ${rOp} ${iv.end}`;
  }
  function getRuleById(level, ruleId) {
    if (!ruleId) return null;
    return level.rules.find((r) => r.id === ruleId) ?? null;
  }
  function evaluateTargetAt(level, x) {
    for (const spec of level.targetSpecs) {
      const afterStart = spec.leftClosed ? x >= spec.start : x > spec.start;
      const beforeEnd = spec.rightClosed ? x <= spec.end : x < spec.end;
      if (afterStart && beforeEnd) {
        const rule = getRuleById(level, spec.ruleId);
        if (rule) return evalRule(rule, x);
      }
    }
    return 0;
  }
  function validateBoard(level, intervals) {
    const conflicts = [];
    const gaps = [];
    for (let i = 0; i < intervals.length; i++) {
      for (let j = i + 1; j < intervals.length; j++) {
        const a = intervals[i];
        const b = intervals[j];
        const overlapStart = Math.max(a.start, b.start);
        const overlapEnd = Math.min(a.end, b.end);
        if (overlapStart < overlapEnd) {
          conflicts.push({
            x: (overlapStart + overlapEnd) / 2,
            intervalIds: [a.id, b.id],
            reason: `Overlapping panels between x = ${overlapStart} and x = ${overlapEnd}`
          });
        } else if (a.end === b.start && a.rightClosed && b.leftClosed) {
          conflicts.push({
            x: a.end,
            intervalIds: [a.id, b.id],
            reason: `Billing Short-Circuit at x = ${a.end}: both endpoints are closed (\u25CF)!`
          });
        } else if (b.end === a.start && b.rightClosed && a.leftClosed) {
          conflicts.push({
            x: b.end,
            intervalIds: [a.id, b.id],
            reason: `Billing Short-Circuit at x = ${b.end}: both endpoints are closed (\u25CF)!`
          });
        }
      }
    }
    const sorted = [...intervals].sort((a, b) => a.start - b.start);
    for (let i = 0; i < sorted.length - 1; i++) {
      const left = sorted[i];
      const right = sorted[i + 1];
      if (left.end === right.start && !left.rightClosed && !right.leftClosed) {
        gaps.push({
          x: left.end,
          reason: `Unbilled Gap at x = ${left.end}: both endpoints are open (\u25CB).`
        });
      } else if (left.end < right.start) {
        gaps.push({
          x: (left.end + right.start) / 2,
          reason: `Unbilled Gap between x = ${left.end} and x = ${right.start}.`
        });
      }
    }
    let unwiredCount = 0;
    let validIntervalCount = 0;
    for (const iv of intervals) {
      if (!iv.ruleId) {
        unwiredCount++;
      } else {
        const inConflict = conflicts.some((c) => c.intervalIds.includes(iv.id));
        if (!inConflict) validIntervalCount++;
      }
    }
    return {
      conflicts,
      gaps,
      unwiredCount,
      validIntervalCount,
      isClean: conflicts.length === 0 && gaps.length === 0 && unwiredCount === 0
    };
  }
  var LEVELS = [
    {
      id: 1,
      code: "SHIFT 01",
      title: "Battery Surcharge Step",
      subtitle: "Split the grid at 5 kWh and set open vs. closed rings cleanly.",
      xMax: 10,
      yMax: 25,
      xTickStep: 1,
      yTickStep: 5,
      rules: [
        { id: "c10", type: "constant", m: 0, b: 10, label: "f(x) = 10", tag: "STEP" },
        { id: "c20", type: "constant", m: 0, b: 20, label: "f(x) = 20", tag: "STEP" },
        { id: "c15", type: "constant", m: 0, b: 15, label: "f(x) = 15", tag: "STEP" }
      ],
      targetSpecs: [
        { start: 0, end: 5, leftClosed: true, rightClosed: false, ruleId: "c10", description: "Flat $10" },
        { start: 5, end: 10, leftClosed: true, rightClosed: true, ruleId: "c20", description: "Flat $20" }
      ],
      testMeters: [0, 3, 5, 8, 10],
      initialIntervals: [
        { start: 0, end: 5, leftClosed: true, rightClosed: true, ruleId: "c10" },
        { start: 5, end: 10, leftClosed: true, rightClosed: true, ruleId: null }
      ]
    },
    {
      id: 2,
      code: "SHIFT 02",
      title: "Peak-Hour Step Ladder",
      subtitle: "Wire a 3-tier step function with right-closed (a, b] brackets.",
      xMax: 12,
      yMax: 32,
      xTickStep: 2,
      yTickStep: 8,
      rules: [
        { id: "c8", type: "constant", m: 0, b: 8, label: "f(x) = 8", tag: "STEP" },
        { id: "c16", type: "constant", m: 0, b: 16, label: "f(x) = 16", tag: "STEP" },
        { id: "c28", type: "constant", m: 0, b: 28, label: "f(x) = 28", tag: "STEP" },
        { id: "c20", type: "constant", m: 0, b: 20, label: "f(x) = 20", tag: "STEP" }
      ],
      targetSpecs: [
        { start: 0, end: 4, leftClosed: true, rightClosed: true, ruleId: "c8", description: "Flat $8" },
        { start: 4, end: 8, leftClosed: false, rightClosed: true, ruleId: "c16", description: "Flat $16" },
        { start: 8, end: 12, leftClosed: false, rightClosed: true, ruleId: "c28", description: "Flat $28" }
      ],
      testMeters: [0, 4, 5, 8, 9, 12],
      initialIntervals: [
        { start: 0, end: 6, leftClosed: true, rightClosed: false, ruleId: null },
        { start: 6, end: 12, leftClosed: true, rightClosed: true, ruleId: null }
      ]
    },
    {
      id: 3,
      code: "SHIFT 03",
      title: "Base Tier + Linear Meter",
      subtitle: "Pair a flat minimum surcharge with a linear per-kWh tariff.",
      xMax: 10,
      yMax: 25,
      xTickStep: 1,
      yTickStep: 5,
      rules: [
        { id: "c10", type: "constant", m: 0, b: 10, label: "f(x) = 10", tag: "STEP" },
        { id: "l2x2", type: "linear", m: 2, b: 2, label: "f(x) = 2x + 2", tag: "LINEAR" },
        { id: "l2x", type: "linear", m: 2, b: 0, label: "f(x) = 2x", tag: "LINEAR" },
        { id: "c18", type: "constant", m: 0, b: 18, label: "f(x) = 18", tag: "STEP" }
      ],
      targetSpecs: [
        { start: 0, end: 4, leftClosed: true, rightClosed: false, ruleId: "c10", description: "Flat $10" },
        { start: 4, end: 10, leftClosed: true, rightClosed: true, ruleId: "l2x2", description: "$2/kWh + $2" }
      ],
      testMeters: [0, 3, 4, 7, 10],
      initialIntervals: [
        { start: 0, end: 10, leftClosed: true, rightClosed: true, ruleId: null }
      ]
    },
    {
      id: 4,
      code: "SHIFT 04",
      title: "Commercial Dual-Slope",
      subtitle: "Two linear usage tiers capped by a flat industrial surcharge.",
      xMax: 15,
      yMax: 35,
      xTickStep: 1,
      yTickStep: 5,
      rules: [
        { id: "l3x", type: "linear", m: 3, b: 0, label: "f(x) = 3x", tag: "LINEAR" },
        { id: "l2x5", type: "linear", m: 2, b: 5, label: "f(x) = 2x + 5", tag: "LINEAR" },
        { id: "c30", type: "constant", m: 0, b: 30, label: "f(x) = 30", tag: "STEP" },
        { id: "c25", type: "constant", m: 0, b: 25, label: "f(x) = 25", tag: "STEP" }
      ],
      targetSpecs: [
        { start: 0, end: 5, leftClosed: true, rightClosed: false, ruleId: "l3x", description: "$3/kWh" },
        { start: 5, end: 10, leftClosed: true, rightClosed: false, ruleId: "l2x5", description: "$2/kWh + $5" },
        { start: 10, end: 15, leftClosed: true, rightClosed: true, ruleId: "c30", description: "Flat $30" }
      ],
      testMeters: [0, 4, 5, 8, 10, 14],
      initialIntervals: [
        { start: 0, end: 8, leftClosed: true, rightClosed: false, ruleId: null },
        { start: 8, end: 15, leftClosed: true, rightClosed: true, ruleId: null }
      ]
    },
    {
      id: 5,
      code: "SHIFT 05",
      title: "Open-Bridge Rebate Band",
      subtitle: "Watch both ends of the middle (6, 12) interval carefully!",
      xMax: 16,
      yMax: 40,
      xTickStep: 2,
      yTickStep: 8,
      rules: [
        { id: "l2x4", type: "linear", m: 2, b: 4, label: "f(x) = 2x + 4", tag: "LINEAR" },
        { id: "c20", type: "constant", m: 0, b: 20, label: "f(x) = 20", tag: "STEP" },
        { id: "l3xm10", type: "linear", m: 3, b: -10, label: "f(x) = 3x - 10", tag: "LINEAR" },
        { id: "l2x8", type: "linear", m: 2, b: 8, label: "f(x) = 2x + 8", tag: "LINEAR" }
      ],
      targetSpecs: [
        { start: 0, end: 6, leftClosed: true, rightClosed: true, ruleId: "l2x4", description: "$2/kWh + $4" },
        { start: 6, end: 12, leftClosed: false, rightClosed: false, ruleId: "c20", description: "Flat $20" },
        { start: 12, end: 16, leftClosed: true, rightClosed: true, ruleId: "l3xm10", description: "$3/kWh - $10" }
      ],
      testMeters: [2, 6, 7, 11, 12, 16],
      initialIntervals: [
        { start: 0, end: 6, leftClosed: true, rightClosed: true, ruleId: null },
        { start: 6, end: 12, leftClosed: true, rightClosed: true, ruleId: null },
        { start: 12, end: 16, leftClosed: true, rightClosed: true, ruleId: null }
      ]
    },
    {
      id: 6,
      code: "SHIFT 06",
      title: "Master Smart-Grid Tariff",
      subtitle: "Four alternating domain brackets across the full 20 kWh bus.",
      xMax: 20,
      yMax: 40,
      xTickStep: 2,
      yTickStep: 8,
      rules: [
        { id: "c8", type: "constant", m: 0, b: 8, label: "f(x) = 8", tag: "STEP" },
        { id: "l2x", type: "linear", m: 2, b: 0, label: "f(x) = 2x", tag: "LINEAR" },
        { id: "lx14", type: "linear", m: 1, b: 14, label: "f(x) = x + 14", tag: "LINEAR" },
        { id: "c36", type: "constant", m: 0, b: 36, label: "f(x) = 36", tag: "STEP" },
        { id: "c24", type: "constant", m: 0, b: 24, label: "f(x) = 24", tag: "STEP" }
      ],
      targetSpecs: [
        { start: 0, end: 5, leftClosed: true, rightClosed: false, ruleId: "c8", description: "Flat $8" },
        { start: 5, end: 10, leftClosed: true, rightClosed: true, ruleId: "l2x", description: "$2/kWh" },
        { start: 10, end: 15, leftClosed: false, rightClosed: false, ruleId: "lx14", description: "$1/kWh + $14" },
        { start: 15, end: 20, leftClosed: true, rightClosed: true, ruleId: "c36", description: "Flat $36" }
      ],
      testMeters: [0, 5, 10, 12, 15, 20],
      initialIntervals: [
        { start: 0, end: 10, leftClosed: true, rightClosed: false, ruleId: null },
        { start: 10, end: 20, leftClosed: true, rightClosed: true, ruleId: null }
      ]
    }
  ];

  // src/renderer.ts
  function computeLayout(w, h, level, intervals, shiftCount) {
    const compact = h < 500 || w < 860;
    const pad = compact ? 8 : 14;
    const headerH = compact ? 38 : 48;
    const headerRect = { x: pad, y: pad * 0.7, w: w - pad * 2, h: headerH };
    const btnH = compact ? 28 : 34;
    const btnY = headerRect.y + (headerRect.h - btnH) / 2;
    const muteW = compact ? 58 : 74;
    const helpW = compact ? 32 : 38;
    const resetW = compact ? 58 : 74;
    const btnGap = 6;
    const muteBtn = { x: headerRect.x + headerRect.w - muteW, y: btnY, w: muteW, h: btnH };
    const helpBtn = { x: muteBtn.x - btnGap - helpW, y: btnY, w: helpW, h: btnH };
    const resetBtn = { x: helpBtn.x - btnGap - resetW, y: btnY, w: resetW, h: btnH };
    const pillW = compact ? 26 : 32;
    const pillH = compact ? 24 : 28;
    const pillGap = 4;
    const pillsTotalW = shiftCount * pillW + (shiftCount - 1) * pillGap;
    const pillsStartX = Math.max(
      headerRect.x + (compact ? 175 : 250),
      Math.min(resetBtn.x - pillsTotalW - (compact ? 90 : 140), headerRect.x + headerRect.w * 0.44 - pillsTotalW / 2)
    );
    const shiftPills = [];
    for (let i = 0; i < shiftCount; i++) {
      shiftPills.push({
        shiftIndex: i,
        rect: {
          x: pillsStartX + i * (pillW + pillGap),
          y: headerRect.y + (headerRect.h - pillH) / 2,
          w: pillW,
          h: pillH
        }
      });
    }
    const bodyY = headerRect.y + headerRect.h + (compact ? 6 : 10);
    const bodyH = Math.max(200, h - bodyY - pad);
    const colGap = compact ? 8 : 14;
    const rightW = Math.max(compact ? 225 : 285, Math.min(370, Math.round((w - pad * 2) * 0.3)));
    const leftW = Math.max(300, w - pad * 2 - rightW - colGap);
    const leftCol = { x: pad, y: bodyY, w: leftW, h: bodyH };
    const rightCol = { x: leftCol.x + leftCol.w + colGap, y: bodyY, w: rightW, h: bodyH };
    const rowGap = compact ? 6 : 10;
    const bankH = Math.max(compact ? 62 : 84, Math.min(112, Math.round(bodyH * 0.2)));
    const switchH = Math.max(compact ? 92 : 126, Math.min(168, Math.round(bodyH * 0.3)));
    const scopeH = Math.max(110, bodyH - bankH - switchH - rowGap * 2);
    const scopeRect = { x: leftCol.x, y: leftCol.y, w: leftCol.w, h: scopeH };
    const switchboardRect = { x: leftCol.x, y: scopeRect.y + scopeRect.h + rowGap, w: leftCol.w, h: switchH };
    const bankRect = { x: leftCol.x, y: switchboardRect.y + switchboardRect.h + rowGap, w: leftCol.w, h: bankH };
    const plotPadL = compact ? 38 : 48;
    const plotPadR = compact ? 16 : 24;
    const plotPadT = compact ? 22 : 28;
    const plotPadB = compact ? 22 : 28;
    const plotRect = {
      x: scopeRect.x + plotPadL,
      y: scopeRect.y + plotPadT,
      w: Math.max(120, scopeRect.w - plotPadL - plotPadR),
      h: Math.max(60, scopeRect.h - plotPadT - plotPadB)
    };
    const xToPx = (xVal) => plotRect.x + xVal / level.xMax * plotRect.w;
    const yToPx = (yVal) => plotRect.y + plotRect.h - yVal / level.yMax * plotRect.h;
    const pxToX = (px) => (px - plotRect.x) / plotRect.w * level.xMax;
    const sbBtnH = compact ? 22 : 26;
    const sbBtnW = compact ? 68 : 82;
    const sbTopY = switchboardRect.y + (compact ? 4 : 6);
    const mergeBtn = {
      x: switchboardRect.x + switchboardRect.w - sbBtnW - 8,
      y: sbTopY,
      w: sbBtnW,
      h: sbBtnH
    };
    const splitBtn = {
      x: mergeBtn.x - 6 - sbBtnW,
      y: sbTopY,
      w: sbBtnW,
      h: sbBtnH
    };
    const panelTopY = sbTopY + sbBtnH + (compact ? 6 : 8);
    const panelH = Math.max(48, switchboardRect.y + switchboardRect.h - panelTopY - (compact ? 14 : 18));
    const sorted = [...intervals].sort((a, b) => a.start - b.start);
    const intervalPanels = [];
    const endpointRings = [];
    const boundaryHandles = [];
    const ringR = compact ? 11 : 14;
    for (const iv of sorted) {
      const x1 = xToPx(iv.start);
      const x2 = xToPx(iv.end);
      const inset = 3;
      const rect = {
        x: x1 + inset,
        y: panelTopY,
        w: Math.max(24, x2 - x1 - inset * 2),
        h: panelH
      };
      intervalPanels.push({ intervalId: iv.id, rect });
      const ringY = rect.y + rect.h * 0.52;
      const ringInset = Math.min(ringR + 5, rect.w * 0.22);
      endpointRings.push({
        intervalId: iv.id,
        side: "left",
        cx: rect.x + ringInset,
        cy: ringY,
        r: ringR
      });
      endpointRings.push({
        intervalId: iv.id,
        side: "right",
        cx: rect.x + rect.w - ringInset,
        cy: ringY,
        r: ringR
      });
    }
    for (let i = 0; i < sorted.length - 1; i++) {
      const left = sorted[i];
      const right = sorted[i + 1];
      if (left.end === right.start) {
        const hx = xToPx(left.end);
        boundaryHandles.push({
          leftIntervalId: left.id,
          rightIntervalId: right.id,
          xVal: left.end,
          rect: {
            x: hx - 12,
            y: panelTopY - 6,
            w: 24,
            h: panelH + 16
          }
        });
      }
    }
    const ruleCards = [];
    const ruleCount = level.rules.length;
    const cardGap = compact ? 6 : 10;
    const bankInnerY = bankRect.y + (compact ? 18 : 24);
    const bankInnerH = Math.max(36, bankRect.y + bankRect.h - bankInnerY - (compact ? 6 : 8));
    const bankInnerW = bankRect.w - 16;
    const cardW = (bankInnerW - cardGap * (ruleCount - 1)) / Math.max(1, ruleCount);
    for (let i = 0; i < ruleCount; i++) {
      ruleCards.push({
        rule: level.rules[i],
        rect: {
          x: bankRect.x + 8 + i * (cardW + cardGap),
          y: bankInnerY,
          w: cardW,
          h: bankInnerH
        }
      });
    }
    const clipH = Math.max(compact ? 120 : 175, Math.round(bodyH * 0.44));
    const clipboardRect = { x: rightCol.x, y: rightCol.y, w: rightCol.w, h: clipH };
    const meterPanelRect = {
      x: rightCol.x,
      y: clipboardRect.y + clipboardRect.h + rowGap,
      w: rightCol.w,
      h: Math.max(120, bodyH - clipH - rowGap)
    };
    const runBtnH = compact ? 38 : 48;
    const runBtn = {
      x: meterPanelRect.x + 12,
      y: meterPanelRect.y + meterPanelRect.h - runBtnH - 10,
      w: meterPanelRect.w - 24,
      h: runBtnH
    };
    const dialR = Math.max(28, Math.min(compact ? 42 : 58, (meterPanelRect.h - runBtnH - 76) * 0.56));
    const dialCenter = {
      x: meterPanelRect.x + meterPanelRect.w * 0.5,
      y: meterPanelRect.y + (compact ? 26 : 34) + dialR * 0.88,
      r: dialR
    };
    return {
      w,
      h,
      compact,
      headerRect,
      shiftPills,
      resetBtn,
      helpBtn,
      muteBtn,
      leftCol,
      rightCol,
      scopeRect,
      plotRect,
      switchboardRect,
      splitBtn,
      mergeBtn,
      intervalPanels,
      endpointRings,
      boundaryHandles,
      bankRect,
      ruleCards,
      clipboardRect,
      meterPanelRect,
      dialCenter,
      runBtn,
      xToPx,
      yToPx,
      pxToX
    };
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
  function drawScrew(ctx, cx, cy, r = 4) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0.5, cx, cy, r);
    g.addColorStop(0, "#e8b974");
    g.addColorStop(1, "#7c5220");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "#2d1d0c";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.65, cy - r * 0.2);
    ctx.lineTo(cx + r * 0.65, cy + r * 0.2);
    ctx.strokeStyle = "rgba(30,18,6,0.75)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  function drawPanelFrame(ctx, rect, fill, stroke = "#47545c", radius = 8) {
    ctx.save();
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rect.x + radius, rect.y + 1);
    ctx.lineTo(rect.x + rect.w - radius, rect.y + 1);
    ctx.strokeStyle = "rgba(255, 236, 198, 0.1)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  function renderGame(ctx, layout, state) {
    const { w, h, compact } = layout;
    ctx.fillStyle = "#15191c";
    ctx.fillRect(0, 0, w, h);
    if (state.bgImage && state.bgImage.complete && state.bgImage.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      const imgRatio = state.bgImage.naturalWidth / state.bgImage.naturalHeight;
      const viewRatio = w / h;
      let dw = w;
      let dh = h;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = w / imgRatio;
        dy = (h - dh) / 2;
      } else {
        dw = h * imgRatio;
        dx = (w - dw) / 2;
      }
      ctx.drawImage(state.bgImage, dx, dy, dw, dh);
      ctx.restore();
    }
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, "rgba(20, 25, 28, 0.15)");
    vig.addColorStop(1, "rgba(6, 9, 11, 0.68)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    drawHeader(ctx, layout, state);
    drawOscilloscope(ctx, layout, state);
    drawSwitchboard(ctx, layout, state);
    drawRuleBank(ctx, layout, state);
    drawClipboard(ctx, layout, state);
    drawMeterPanel(ctx, layout, state);
    drawSparks(ctx, state.sparks);
    if (state.draggingRule) {
      const { rule, x, y } = state.draggingRule;
      const cw = compact ? 110 : 136;
      const ch = compact ? 42 : 52;
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.shadowColor = "rgba(255, 180, 59, 0.55)";
      ctx.shadowBlur = 16;
      drawPanelFrame(ctx, { x: x - cw / 2, y: y - ch / 2, w: cw, h: ch }, "#282114", "#ffb43b", 6);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffe5ad";
      ctx.font = `700 ${compact ? 12 : 14}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(rule.label, x, y);
      ctx.restore();
    }
  }
  function drawHeader(ctx, layout, state) {
    const { headerRect, compact, shiftPills, resetBtn, helpBtn, muteBtn } = layout;
    drawPanelFrame(ctx, headerRect, "rgba(26, 32, 36, 0.94)", "#544634", 7);
    ctx.save();
    ctx.fillStyle = "#ffb43b";
    ctx.font = `700 ${compact ? 15 : 20}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("TARIFF SWITCHBOARD", headerRect.x + 14, headerRect.y + headerRect.h * 0.5);
    for (const pill of shiftPills) {
      const isCurrent = pill.shiftIndex === state.shiftIndex;
      const isCleared = state.clearedShifts.includes(pill.shiftIndex);
      const isUnlocked = pill.shiftIndex <= state.unlockedShift;
      const bg = isCurrent ? "#ffb43b" : isCleared ? "#1d3b2b" : isUnlocked ? "#242d33" : "#171c20";
      const border = isCurrent ? "#ffe5ad" : isCleared ? "#4ade80" : isUnlocked ? "#5d6c75" : "#303940";
      drawPanelFrame(ctx, pill.rect, bg, border, 5);
      ctx.fillStyle = isCurrent ? "#15120d" : isCleared ? "#9bf0b8" : isUnlocked ? "#dfd7c2" : "#5e686e";
      ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${pill.shiftIndex + 1}`, pill.rect.x + pill.rect.w / 2, pill.rect.y + pill.rect.h / 2 + 0.5);
    }
    const scoreX = resetBtn.x - 14;
    ctx.textAlign = "right";
    ctx.fillStyle = "#9db4a8";
    ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
    ctx.fillText("SCORE", scoreX, headerRect.y + headerRect.h * 0.3);
    ctx.fillStyle = "#ffb43b";
    ctx.font = `700 ${compact ? 13 : 16}px "Chakra Petch", sans-serif`;
    ctx.fillText(`${state.score}`, scoreX, headerRect.y + headerRect.h * 0.68);
    drawSmallBtn(ctx, resetBtn, "RESET", "#252e34", "#6d7b85", "#f2ead3", compact);
    drawSmallBtn(ctx, helpBtn, "?", "#252e34", "#c98a3e", "#ffb43b", compact);
    drawSmallBtn(
      ctx,
      muteBtn,
      state.isMuted ? "MUTED" : "AUDIO",
      state.isMuted ? "#331e20" : "#1d3028",
      state.isMuted ? "#c25454" : "#4ade80",
      state.isMuted ? "#ffb3b3" : "#b7f5cd",
      compact
    );
    ctx.restore();
  }
  function drawSmallBtn(ctx, rect, label, bg, border, fg, compact) {
    drawPanelFrame(ctx, rect, bg, border, 5);
    ctx.fillStyle = fg;
    ctx.font = `700 ${compact ? 10 : 12}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
  }
  function drawOscilloscope(ctx, layout, state) {
    const { scopeRect, plotRect, compact, xToPx, yToPx } = layout;
    const { level, intervals, validation, time } = state;
    drawPanelFrame(ctx, scopeRect, "#1a2024", "#5a666e", 9);
    drawScrew(ctx, scopeRect.x + 9, scopeRect.y + 9, 3.5);
    drawScrew(ctx, scopeRect.x + scopeRect.w - 9, scopeRect.y + 9, 3.5);
    drawScrew(ctx, scopeRect.x + 9, scopeRect.y + scopeRect.h - 9, 3.5);
    drawScrew(ctx, scopeRect.x + scopeRect.w - 9, scopeRect.y + scopeRect.h - 9, 3.5);
    ctx.save();
    ctx.fillStyle = "#9ec4b0";
    ctx.font = `700 ${compact ? 10 : 11.5}px "Space Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`TARIFF OSCILLOSCOPE \u2022 ${level.code}: ${level.title.toUpperCase()}`, scopeRect.x + 20, scopeRect.y + (compact ? 4 : 6));
    ctx.restore();
    const screenRect = {
      x: scopeRect.x + 14,
      y: scopeRect.y + (compact ? 19 : 24),
      w: scopeRect.w - 28,
      h: scopeRect.h - (compact ? 25 : 32)
    };
    ctx.save();
    roundRectPath(ctx, screenRect.x, screenRect.y, screenRect.w, screenRect.h, 6);
    const crtGrad = ctx.createRadialGradient(
      screenRect.x + screenRect.w * 0.5,
      screenRect.y + screenRect.h * 0.45,
      20,
      screenRect.x + screenRect.w * 0.5,
      screenRect.y + screenRect.h * 0.5,
      Math.max(screenRect.w, screenRect.h) * 0.72
    );
    crtGrad.addColorStop(0, "#0f1c17");
    crtGrad.addColorStop(1, "#070e0c");
    ctx.fillStyle = crtGrad;
    ctx.fill();
    ctx.strokeStyle = "#2d453b";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    for (let sy = screenRect.y; sy < screenRect.y + screenRect.h; sy += 4) {
      ctx.fillRect(screenRect.x, sy, screenRect.w, 1.5);
    }
    ctx.strokeStyle = "rgba(48, 94, 74, 0.42)";
    ctx.lineWidth = 1;
    for (let xv = 0; xv <= level.xMax; xv += level.xTickStep) {
      const px = xToPx(xv);
      ctx.beginPath();
      ctx.moveTo(px, plotRect.y);
      ctx.lineTo(px, plotRect.y + plotRect.h);
      ctx.stroke();
    }
    for (let yv = 0; yv <= level.yMax; yv += level.yTickStep) {
      const py = yToPx(yv);
      ctx.beginPath();
      ctx.moveTo(plotRect.x, py);
      ctx.lineTo(plotRect.x + plotRect.w, py);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(130, 186, 156, 0.75)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(plotRect.x, plotRect.y);
    ctx.lineTo(plotRect.x, plotRect.y + plotRect.h);
    ctx.lineTo(plotRect.x + plotRect.w, plotRect.y + plotRect.h);
    ctx.stroke();
    ctx.fillStyle = "#9ec4b0";
    ctx.font = `400 ${compact ? 9 : 11}px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let xv = 0; xv <= level.xMax; xv += level.xTickStep) {
      const px = xToPx(xv);
      ctx.fillText(`${xv}`, px, plotRect.y + plotRect.h + 4);
    }
    ctx.fillStyle = "#c8decf";
    ctx.textAlign = "right";
    ctx.fillText("kWh", plotRect.x + plotRect.w, plotRect.y + plotRect.h + (compact ? 12 : 14));
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#9ec4b0";
    for (let yv = 0; yv <= level.yMax; yv += level.yTickStep) {
      const py = yToPx(yv);
      ctx.fillText(`$${yv}`, plotRect.x - 6, py);
    }
    if (state.draggingBoundary) {
      const gx = xToPx(state.draggingBoundary.currentX);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#ffcf6e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, plotRect.y);
      ctx.lineTo(gx, plotRect.y + plotRect.h);
      ctx.stroke();
      ctx.restore();
    }
    for (const gap of validation.gaps) {
      const gx = xToPx(gap.x);
      const pulse = 0.45 + 0.35 * Math.sin(time * 6);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = `rgba(84, 198, 235, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, plotRect.y);
      ctx.lineTo(gx, plotRect.y + plotRect.h);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#54c6eb";
      ctx.font = `700 ${compact ? 9 : 10}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.fillText(`GAP x=${gap.x}`, gx, plotRect.y + 8);
      ctx.restore();
    }
    for (const iv of intervals) {
      const rule = getRuleById(level, iv.ruleId);
      if (!rule) continue;
      const isSelected = iv.id === state.selectedIntervalId;
      const inConflict = validation.conflicts.some((c) => c.intervalIds.includes(iv.id));
      const color = inConflict ? "#ff5757" : isSelected ? "#ffd573" : "#ffb43b";
      const x1 = xToPx(iv.start);
      const y1 = yToPx(evalRule(rule, iv.start));
      const x2 = xToPx(iv.end);
      const y2 = yToPx(evalRule(rule, iv.end));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, plotRect.y + plotRect.h);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x2, plotRect.y + plotRect.h);
      ctx.closePath();
      ctx.fillStyle = inConflict ? "rgba(255, 77, 77, 0.14)" : isSelected ? "rgba(255, 200, 87, 0.16)" : "rgba(255, 180, 59, 0.09)";
      ctx.fill();
      ctx.shadowColor = color;
      ctx.shadowBlur = isSelected ? 14 : 9;
      ctx.strokeStyle = color;
      ctx.lineWidth = isSelected ? 3.5 : 2.8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      drawGraphEndpoint(ctx, x1, y1, iv.leftClosed, color, compact ? 4.5 : 5.5);
      drawGraphEndpoint(ctx, x2, y2, iv.rightClosed, color, compact ? 4.5 : 5.5);
      ctx.restore();
    }
    for (const conflict of validation.conflicts) {
      const cx = xToPx(conflict.x);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 77, 77, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const segments = 7;
      for (let s = 0; s <= segments; s++) {
        const sy = plotRect.y + plotRect.h * s / segments;
        const jitter = s === 0 || s === segments ? 0 : Math.sin(time * 42 + s * 2.7) * 5;
        if (s === 0) ctx.moveTo(cx + jitter, sy);
        else ctx.lineTo(cx + jitter, sy);
      }
      ctx.stroke();
      ctx.fillStyle = "#ff4d4d";
      ctx.font = `700 ${compact ? 9 : 11}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(`\u26A1 SHORT x=${conflict.x}`, cx, plotRect.y + 10);
      ctx.restore();
    }
    if (state.isTesting && state.activeMeterIdx >= 0 && state.activeMeterIdx < state.meterResults.length) {
      const mr = state.meterResults[state.activeMeterIdx];
      const px = xToPx(state.probeX);
      ctx.save();
      const beamColor = mr.status === "pass" ? "#4ade80" : mr.status === "short_circuit" || mr.status === "wrong_rate" || mr.status === "gap" || mr.status === "unwired" ? "#ff5757" : "#ffcf6e";
      const targetY = mr.actual !== null ? yToPx(mr.actual) : plotRect.y + plotRect.h * 0.4;
      const beamTopY = plotRect.y + plotRect.h - (plotRect.y + plotRect.h - targetY) * Math.min(1, state.probeProgress * 1.6);
      ctx.strokeStyle = beamColor;
      ctx.shadowColor = beamColor;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, plotRect.y + plotRect.h);
      ctx.lineTo(px, beamTopY);
      ctx.stroke();
      if (mr.actual !== null && state.probeProgress > 0.55) {
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px, targetY);
        ctx.lineTo(plotRect.x, targetY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(px, targetY, 6, 0, Math.PI * 2);
        ctx.fillStyle = beamColor;
        ctx.fill();
        const label = `f(${mr.x}) = $${mr.actual}`;
        ctx.shadowBlur = 0;
        ctx.font = `700 ${compact ? 10 : 12}px "Space Mono", monospace`;
        const tw = ctx.measureText(label).width + 12;
        const lx = Math.max(plotRect.x + 6, Math.min(plotRect.x + plotRect.w - tw - 6, px - tw / 2));
        const ly = Math.max(plotRect.y + 14, targetY - 26);
        roundRectPath(ctx, lx, ly, tw, 20, 4);
        ctx.fillStyle = "rgba(11, 18, 16, 0.92)";
        ctx.fill();
        ctx.strokeStyle = beamColor;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = beamColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, lx + tw / 2, ly + 10);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawGraphEndpoint(ctx, cx, cy, closed, color, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (closed) {
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "#fff5d6";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      ctx.fillStyle = "#09120f";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }
  function drawSwitchboard(ctx, layout, state) {
    const { switchboardRect, splitBtn, mergeBtn, intervalPanels, endpointRings, boundaryHandles, compact } = layout;
    const { level, intervals, selectedIntervalId, validation, draggingRule } = state;
    drawPanelFrame(ctx, switchboardRect, "rgba(26, 32, 36, 0.94)", "#54616a", 9);
    ctx.save();
    ctx.fillStyle = "#dfd7c2";
    ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      compact ? "DOMAIN SWITCHBOARD \u2022 TAP RINGS (\u25CF/\u25CB) \u2022 DRAG HANDLES" : "DOMAIN SWITCHBOARD  \u2022  TAP RINGS (\u25CF CLOSED / \u25CB OPEN) \u2022 DRAG BRASS HANDLES",
      switchboardRect.x + 12,
      splitBtn.y + splitBtn.h / 2
    );
    const canSplit = intervals.length < 5;
    const canMerge = intervals.length > 1;
    drawSmallBtn(
      ctx,
      splitBtn,
      "+ SPLIT",
      canSplit ? "#2c2516" : "#1b2024",
      canSplit ? "#ffb43b" : "#3d464d",
      canSplit ? "#ffd985" : "#636e75",
      compact
    );
    drawSmallBtn(
      ctx,
      mergeBtn,
      "\u2212 MERGE",
      canMerge ? "#2c2020" : "#1b2024",
      canMerge ? "#c97b54" : "#3d464d",
      canMerge ? "#f5cbb5" : "#636e75",
      compact
    );
    for (const hit of intervalPanels) {
      const iv = intervals.find((item) => item.id === hit.intervalId);
      if (!iv) continue;
      const rule = getRuleById(level, iv.ruleId);
      const isSelected = iv.id === selectedIntervalId;
      const isDragHover = draggingRule?.hoverIntervalId === iv.id;
      const inConflict = validation.conflicts.some((c) => c.intervalIds.includes(iv.id));
      const bg = inConflict ? "#30171a" : isDragHover ? "#332914" : isSelected ? "#28251a" : "#1c2327";
      const border = inConflict ? "#ff4d4d" : isDragHover ? "#ffe09e" : isSelected ? "#ffb43b" : rule ? "#7d6844" : "#424e56";
      drawPanelFrame(ctx, hit.rect, bg, border, 7);
      if (isSelected) {
        ctx.fillStyle = "#ffb43b";
        ctx.fillRect(hit.rect.x + 8, hit.rect.y + 2, hit.rect.w - 16, 3);
      }
      const cx = hit.rect.x + hit.rect.w / 2;
      const domainText = formatDomain(iv);
      ctx.fillStyle = isSelected ? "#ffe7b3" : "#d5cdb8";
      ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(domainText, cx, hit.rect.y + hit.rect.h * 0.28);
      const ruleText = rule ? rule.label : "TAP A RULE BELOW";
      const badgeW = Math.min(hit.rect.w - (compact ? 42 : 58), Math.max(66, ctx.measureText(ruleText).width + 16));
      const badgeH = compact ? 20 : 26;
      const badgeX = cx - badgeW / 2;
      const badgeY = hit.rect.y + hit.rect.h * 0.68 - badgeH / 2;
      roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 4);
      ctx.fillStyle = rule ? "#111c17" : "rgba(15, 20, 23, 0.65)";
      ctx.fill();
      ctx.strokeStyle = rule ? "#ffb43b" : "#4a5760";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = rule ? "#ffcf6e" : "#809099";
      ctx.font = `700 ${compact ? 10 : 12}px "Space Mono", monospace`;
      ctx.fillText(rule ? rule.label : hit.rect.w < 110 ? "UNWIRED" : "SELECT RULE", cx, badgeY + badgeH / 2 + 0.5);
    }
    for (const ring of endpointRings) {
      const iv = intervals.find((item) => item.id === ring.intervalId);
      if (!iv) continue;
      const closed = ring.side === "left" ? iv.leftClosed : iv.rightClosed;
      const xVal = ring.side === "left" ? iv.start : iv.end;
      const isConflictAtEndpoint = validation.conflicts.some(
        (c) => c.x === xVal && c.intervalIds.includes(iv.id)
      );
      ctx.save();
      ctx.beginPath();
      ctx.arc(ring.cx, ring.cy, ring.r + 3, 0, Math.PI * 2);
      ctx.fillStyle = "#12171a";
      ctx.fill();
      ctx.strokeStyle = isConflictAtEndpoint ? "#ff4d4d" : "#6b7780";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ring.cx, ring.cy, ring.r - 1.5, 0, Math.PI * 2);
      if (closed) {
        ctx.fillStyle = isConflictAtEndpoint ? "#ff4d4d" : "#ffb43b";
        ctx.shadowColor = isConflictAtEndpoint ? "#ff4d4d" : "#ffb43b";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#fff2cf";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = "#12181a";
        ctx.fill();
        ctx.strokeStyle = "#ffb43b";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      ctx.fillStyle = closed ? "#ffd985" : "#9eb2bc";
      ctx.font = `700 ${compact ? 9 : 10}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(closed ? "\u2264" : "<", ring.cx, ring.cy + ring.r + 4);
      ctx.restore();
    }
    for (const handle of boundaryHandles) {
      const isDragging = state.draggingBoundary && state.draggingBoundary.leftId === handle.leftIntervalId && state.draggingBoundary.rightId === handle.rightIntervalId;
      const hx = handle.rect.x + handle.rect.w / 2;
      const hyTop = handle.rect.y + 4;
      const hyBot = handle.rect.y + handle.rect.h - 4;
      ctx.save();
      ctx.strokeStyle = isDragging ? "#ffe5ad" : "#c98a3e";
      ctx.lineWidth = isDragging ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(hx, hyTop);
      ctx.lineTo(hx, hyBot);
      ctx.stroke();
      const knobW = compact ? 22 : 26;
      const knobH = compact ? 15 : 18;
      roundRectPath(ctx, hx - knobW / 2, hyBot - knobH + 2, knobW, knobH, 4);
      ctx.fillStyle = isDragging ? "#ffcf6e" : "#c98a3e";
      ctx.fill();
      ctx.strokeStyle = "#2e1d0b";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "#17120c";
      ctx.font = `700 ${compact ? 9 : 10}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${handle.xVal}`, hx, hyBot - knobH / 2 + 2.5);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawRuleBank(ctx, layout, state) {
    const { bankRect, ruleCards, compact } = layout;
    const selectedIv = state.intervals.find((i) => i.id === state.selectedIntervalId);
    drawPanelFrame(ctx, bankRect, "rgba(24, 30, 34, 0.94)", "#54616a", 9);
    ctx.save();
    ctx.fillStyle = "#c8c0ac";
    ctx.font = `700 ${compact ? 10 : 12}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(
      "TARIFF RULE MODULES  \u2022  TAP OR DRAG ONTO AN INTERVAL PANEL",
      bankRect.x + 12,
      bankRect.y + (compact ? 4 : 6)
    );
    for (const card of ruleCards) {
      const isWiredToSelected = selectedIv?.ruleId === card.rule.id;
      const isStep = card.rule.type === "constant";
      const bg = isWiredToSelected ? "#332813" : "#1b2226";
      const border = isWiredToSelected ? "#ffb43b" : isStep ? "#6c7a82" : "#85704a";
      drawPanelFrame(ctx, card.rect, bg, border, 6);
      const tagBg = isStep ? "#1f363d" : "#3a2b14";
      const tagFg = isStep ? "#7dd3fc" : "#ffcf6e";
      const tagW = compact ? 36 : 46;
      const tagH = compact ? 13 : 16;
      roundRectPath(ctx, card.rect.x + 6, card.rect.y + 5, tagW, tagH, 3);
      ctx.fillStyle = tagBg;
      ctx.fill();
      ctx.fillStyle = tagFg;
      ctx.font = `700 ${compact ? 8 : 9.5}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(card.rule.tag, card.rect.x + 6 + tagW / 2, card.rect.y + 5 + tagH / 2 + 0.5);
      ctx.fillStyle = isWiredToSelected ? "#fff0c7" : "#f2ead3";
      ctx.font = `700 ${compact ? 11.5 : 14}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        card.rule.label,
        card.rect.x + card.rect.w / 2,
        card.rect.y + card.rect.h * 0.66
      );
    }
    ctx.restore();
  }
  function wrapLines(ctx, text, maxWidth, maxLines = 2) {
    const words = text.split(" ");
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth || !current) {
        current = test;
      } else if (lines.length < maxLines - 1) {
        lines.push(current);
        current = word;
      } else {
        let trimmed = current;
        while (trimmed.length > 3 && ctx.measureText(trimmed + "\u2026").width > maxWidth) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        current = trimmed + "\u2026";
        break;
      }
    }
    if (current) lines.push(current);
    return lines;
  }
  function drawClipboard(ctx, layout, state) {
    const { clipboardRect, compact } = layout;
    const { level, validation } = state;
    drawPanelFrame(ctx, clipboardRect, "#2d241c", "#7c5d38", 9);
    const clipW = compact ? 56 : 74;
    const clipH = compact ? 12 : 16;
    roundRectPath(ctx, clipboardRect.x + (clipboardRect.w - clipW) / 2, clipboardRect.y - 3, clipW, clipH, 4);
    ctx.fillStyle = "#c98a3e";
    ctx.fill();
    ctx.strokeStyle = "#3b260e";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const paper = {
      x: clipboardRect.x + 8,
      y: clipboardRect.y + 10,
      w: clipboardRect.w - 16,
      h: clipboardRect.h - 18
    };
    drawPanelFrame(ctx, paper, "#f3ebd6", "#b8a98a", 5);
    ctx.save();
    ctx.fillStyle = "#2b241d";
    ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(compact ? "TARIFF ORDER" : "DISPATCH TARIFF ORDER", paper.x + 10, paper.y + (compact ? 6 : 9));
    const lampLabel = validation.conflicts.length > 0 ? "SHORT-CIRCUIT" : validation.gaps.length > 0 ? "GAP FAULT" : validation.unwiredCount > 0 ? "UNWIRED" : "GRID READY";
    const lampColor = validation.conflicts.length > 0 ? "#d92626" : validation.gaps.length > 0 ? "#0284c7" : validation.unwiredCount > 0 ? "#b45309" : "#15803d";
    ctx.fillStyle = lampColor;
    ctx.font = `700 ${compact ? 9 : 10.5}px "Space Mono", monospace`;
    ctx.textAlign = "right";
    ctx.fillText(`\u25CF ${lampLabel}`, paper.x + paper.w - 10, paper.y + (compact ? 7 : 10));
    const divY = paper.y + (compact ? 22 : 28);
    ctx.strokeStyle = "#c7b899";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(paper.x + 10, divY);
    ctx.lineTo(paper.x + paper.w - 10, divY);
    ctx.stroke();
    const specs = level.targetSpecs;
    const footerReserve = compact ? 26 : 36;
    const availH = paper.y + paper.h - divY - footerReserve;
    const rowH = Math.min(compact ? 22 : 30, availH / Math.max(1, specs.length));
    specs.forEach((spec, idx) => {
      const ry = divY + 5 + idx * rowH;
      const rule = getRuleById(level, spec.ruleId);
      const domainStr = formatDomain(spec);
      if (idx % 2 === 1) {
        ctx.fillStyle = "rgba(130, 112, 82, 0.1)";
        ctx.fillRect(paper.x + 8, ry - 2, paper.w - 16, rowH - 2);
      }
      ctx.fillStyle = "#1f2529";
      ctx.font = `700 ${compact ? 10.5 : 12.5}px "Space Mono", monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(domainStr, paper.x + 12, ry + rowH * 0.46);
      ctx.fillStyle = "#8c4a08";
      ctx.font = `700 ${compact ? 10.5 : 12.5}px "Space Mono", monospace`;
      ctx.textAlign = "right";
      ctx.fillText(rule ? rule.label : spec.description, paper.x + paper.w - 12, ry + rowH * 0.46);
    });
    ctx.fillStyle = "#5c5346";
    ctx.font = `400 ${compact ? 9 : 10.5}px "Space Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    const subLines = wrapLines(ctx, level.subtitle, paper.w - 20, 2);
    const lineStep = compact ? 11 : 13;
    subLines.forEach((line, i) => {
      const ly = paper.y + paper.h - 6 - (subLines.length - 1 - i) * lineStep;
      ctx.fillText(line, paper.x + 10, ly);
    });
    ctx.restore();
  }
  function drawMeterPanel(ctx, layout, state) {
    const { meterPanelRect, dialCenter, runBtn, compact } = layout;
    const { level, needleValue, meterResults, statusBanner, isTesting } = state;
    drawPanelFrame(ctx, meterPanelRect, "rgba(24, 30, 34, 0.96)", "#54616a", 9);
    ctx.save();
    ctx.fillStyle = "#dfd7c2";
    ctx.font = `700 ${compact ? 10.5 : 12.5}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("ANALOG BILLING METER", meterPanelRect.x + 12, meterPanelRect.y + 8);
    const { x: cx, y: cy, r } = dialCenter;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0, false);
    ctx.closePath();
    const dialGrad = ctx.createRadialGradient(cx, cy - r * 0.3, 4, cx, cy, r);
    dialGrad.addColorStop(0, "#fff7df");
    dialGrad.addColorStop(1, "#dfd0ab");
    ctx.fillStyle = dialGrad;
    ctx.fill();
    ctx.strokeStyle = "#8b6a3b";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const steps = 5;
    const arcMargin = 0.09 * Math.PI;
    const arcSpan = Math.PI - arcMargin * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = Math.PI + arcMargin + t * arcSpan;
      const ix1 = cx + Math.cos(angle) * (r * 0.78);
      const iy1 = cy + Math.sin(angle) * (r * 0.78);
      const ix2 = cx + Math.cos(angle) * (r * 0.94);
      const iy2 = cy + Math.sin(angle) * (r * 0.94);
      ctx.strokeStyle = "#332b22";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ix1, iy1);
      ctx.lineTo(ix2, iy2);
      ctx.stroke();
      const lx = cx + Math.cos(angle) * (r * 0.61);
      const ly = cy + Math.sin(angle) * (r * 0.61);
      ctx.fillStyle = "#3c3328";
      ctx.font = `700 ${compact ? 8 : 9.5}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`$${Math.round(t * level.yMax)}`, lx, ly);
    }
    const norm = Math.max(0, Math.min(1, needleValue / Math.max(1, level.yMax)));
    const nAngle = Math.PI + arcMargin + norm * arcSpan;
    ctx.strokeStyle = "#c92a2a";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(nAngle) * (r * 0.85), cy + Math.sin(nAngle) * (r * 0.85));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#2a221a";
    ctx.fill();
    ctx.fillStyle = "#ffb43b";
    ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(`OUTPUT: $${needleValue.toFixed(0)}`, cx, cy + 5);
    const queueY = cy + (compact ? 22 : 28);
    const chipCount = meterResults.length;
    const chipGap = 4;
    const availW = meterPanelRect.w - 24;
    const chipW = (availW - chipGap * (chipCount - 1)) / Math.max(1, chipCount);
    const chipH = compact ? 22 : 28;
    meterResults.forEach((mr, i) => {
      const rx = meterPanelRect.x + 12 + i * (chipW + chipGap);
      const bg = mr.status === "pass" ? "#143322" : mr.status === "testing" ? "#3d2c0e" : mr.status === "pending" ? "#161c20" : "#3d1518";
      const border = mr.status === "pass" ? "#4ade80" : mr.status === "testing" ? "#ffb43b" : mr.status === "pending" ? "#47545c" : "#ff4d4d";
      drawPanelFrame(ctx, { x: rx, y: queueY, w: chipW, h: chipH }, bg, border, 4);
      ctx.fillStyle = mr.status === "pass" ? "#9cf5bc" : mr.status === "testing" ? "#ffe5ad" : mr.status === "pending" ? "#b8c4cc" : "#ffa8a8";
      ctx.font = `700 ${compact ? 9.5 : 11}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const mark = mr.status === "pass" ? "\u2713" : mr.status === "pending" || mr.status === "testing" ? "" : "\u2717";
      ctx.fillText(`x=${mr.x}${mark}`, rx + chipW / 2, queueY + chipH / 2 + 0.5);
    });
    const bannerY = queueY + chipH + (compact ? 5 : 8);
    const bannerH = Math.max(18, runBtn.y - bannerY - 6);
    const toneColors = {
      info: { bg: "#151c20", border: "#3d4c54", fg: "#cfd9df" },
      ok: { bg: "#12291c", border: "#3ca364", fg: "#9ef2bd" },
      warn: { bg: "#2e2310", border: "#c98a3e", fg: "#ffdf9e" },
      error: { bg: "#331417", border: "#e04848", fg: "#ffb3b3" }
    }[statusBanner.tone];
    if (bannerH >= 18) {
      drawPanelFrame(
        ctx,
        { x: meterPanelRect.x + 12, y: bannerY, w: meterPanelRect.w - 24, h: bannerH },
        toneColors.bg,
        toneColors.border,
        4
      );
      ctx.fillStyle = toneColors.fg;
      ctx.font = `700 ${compact ? 9.5 : 11}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lines = wrapLines(ctx, statusBanner.text, meterPanelRect.w - 40, bannerH >= 34 ? 2 : 1);
      const lineH = compact ? 12 : 15;
      const totalH = (lines.length - 1) * lineH;
      lines.forEach((line, idx) => {
        ctx.fillText(line, meterPanelRect.x + meterPanelRect.w / 2, bannerY + bannerH / 2 - totalH / 2 + idx * lineH);
      });
    }
    const btnGrad = ctx.createLinearGradient(runBtn.x, runBtn.y, runBtn.x, runBtn.y + runBtn.h);
    if (isTesting) {
      btnGrad.addColorStop(0, "#c44536");
      btnGrad.addColorStop(1, "#8c281f");
    } else {
      btnGrad.addColorStop(0, "#ffbe4f");
      btnGrad.addColorStop(1, "#d67e16");
    }
    ctx.save();
    roundRectPath(ctx, runBtn.x, runBtn.y, runBtn.w, runBtn.h, 7);
    ctx.fillStyle = btnGrad;
    ctx.shadowColor = isTesting ? "rgba(224, 72, 72, 0.35)" : "rgba(255, 180, 59, 0.35)";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = isTesting ? "#ffb3b3" : "#ffe6ad";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = isTesting ? "#fff5f5" : "#17120c";
    ctx.font = `700 ${compact ? 14 : 18}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isTesting ? "STOP TEST" : "\u25B6 RUN METERS", runBtn.x + runBtn.w / 2, runBtn.y + runBtn.h / 2 + 1);
    ctx.restore();
    ctx.restore();
  }
  function drawSparks(ctx, sparks) {
    if (sparks.length === 0) return;
    ctx.save();
    for (const s of sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
      ctx.stroke();
    }
    ctx.restore();
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedShift: 0,
    clearedShifts: [],
    highScore: 0
  };
  function pointInRect(px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }
  var TariffSwitchboardGame = class {
    canvas;
    ctx;
    audio = new SwitchboardAudio();
    bgImage;
    screen = "title";
    shiftIndex = 0;
    score = 0;
    attemptsOnShift = 0;
    saveData = { ...DEFAULT_SAVE };
    intervals = [];
    nextIvUid = 1;
    selectedIntervalId = null;
    validation = {
      conflicts: [],
      gaps: [],
      unwiredCount: 0,
      validIntervalCount: 0,
      isClean: false
    };
    meterResults = [];
    isTesting = false;
    activeMeterIdx = -1;
    probeX = 0;
    probeProgress = 0;
    meterStepTimer = 0;
    needleValue = 0;
    targetNeedleValue = 0;
    statusBanner = {
      text: "Wire each interval & tap RUN METERS.",
      tone: "info"
    };
    draggingBoundary = null;
    draggingRule = null;
    sparks = [];
    sparkAccum = 0;
    layout;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    paused = false;
    rafId = 0;
    lastTs = 0;
    // DOM overlays
    titleOverlay;
    modalOverlay;
    helpOverlay;
    modalEyebrow;
    modalTitle;
    modalBody;
    modalStats;
    modalPrimaryBtn;
    modalSecondaryBtn;
    constructor() {
      const canvas = document.getElementById("game-canvas");
      if (!canvas) throw new Error("Missing #game-canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Missing 2D canvas context");
      this.canvas = canvas;
      this.ctx = ctx;
      this.titleOverlay = document.getElementById("title-overlay");
      this.modalOverlay = document.getElementById("modal-overlay");
      this.helpOverlay = document.getElementById("help-overlay");
      this.modalEyebrow = document.getElementById("modal-eyebrow");
      this.modalTitle = document.getElementById("modal-title");
      this.modalBody = document.getElementById("modal-body");
      this.modalStats = document.getElementById("modal-stats");
      this.modalPrimaryBtn = document.getElementById("modal-primary-btn");
      this.modalSecondaryBtn = document.getElementById("modal-secondary-btn");
      this.bgImage = new Image();
      this.bgImage.src = "assets/backgrounds/panel_bg.png";
      this.loadShift(0);
      this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
      this.bindEvents();
      this.handleResize();
      this.exposeWindowHandle();
      this.hydrateSave();
      void document.fonts.ready.then(() => {
        this.render();
      });
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    currentLevel() {
      return LEVELS[this.shiftIndex] ?? LEVELS[0];
    }
    async hydrateSave() {
      const loaded = await loadState("tariff_switchboard_save", DEFAULT_SAVE);
      if (loaded && typeof loaded === "object") {
        this.saveData = {
          schemaVersion: 1,
          unlockedShift: Number.isFinite(loaded.unlockedShift) ? Math.max(0, Math.min(LEVELS.length - 1, loaded.unlockedShift)) : 0,
          clearedShifts: Array.isArray(loaded.clearedShifts) ? loaded.clearedShifts : [],
          highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0
        };
      }
      registerAutoSave(() => ({ tariff_switchboard_save: this.saveData }), { intervalMs: 15e3 });
    }
    persistSave() {
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      void saveState("tariff_switchboard_save", this.saveData);
    }
    bindEvents() {
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("keydown", this.handleKeyDown);
      this.canvas.addEventListener("pointerdown", this.handlePointerDown);
      window.addEventListener("pointermove", this.handlePointerMove);
      window.addEventListener("pointerup", this.handlePointerUp);
      window.addEventListener("pointercancel", this.handlePointerUp);
      const startBtn = document.getElementById("start-btn");
      startBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.beginPlay();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.beginPlay();
      });
      this.modalPrimaryBtn.addEventListener("click", () => {
        this.audio.playSwitchClick(true);
        this.modalOverlay.classList.add("hidden");
        if (this.screen === "victory") {
          this.score = 0;
          this.screen = "playing";
          this.loadShift(0);
        } else {
          this.screen = "playing";
          this.loadShift(Math.min(LEVELS.length - 1, this.shiftIndex + 1));
        }
        this.syncHandleState();
      });
      this.modalSecondaryBtn.addEventListener("click", () => {
        this.audio.playSwitchClick(false);
        this.modalOverlay.classList.add("hidden");
        this.screen = "playing";
        this.loadShift(this.shiftIndex);
        this.syncHandleState();
      });
      document.getElementById("help-close-btn")?.addEventListener("click", () => {
        this.audio.playSwitchClick(false);
        this.helpOverlay.classList.add("hidden");
      });
    }
    beginPlay() {
      void this.audio.unlockAndStart();
      this.audio.playSwitchClick(true);
      this.titleOverlay.classList.add("hidden");
      this.screen = "playing";
      this.syncHandleState();
    }
    handleResize = () => {
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
      this.render();
    };
    handleKeyDown = (e) => {
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.beginPlay();
        }
        return;
      }
      if (this.screen !== "playing") return;
      if (!this.helpOverlay.classList.contains("hidden")) {
        if (e.key === "Escape") this.helpOverlay.classList.add("hidden");
        return;
      }
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (this.isTesting) this.stopMeters();
        else this.runMeters();
      } else if (e.key === "r" || e.key === "R") {
        this.loadShift(this.shiftIndex);
        this.audio.playSwitchClick(false);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const sorted = [...this.intervals].sort((a, b) => a.start - b.start);
        const idx = sorted.findIndex((iv) => iv.id === this.selectedIntervalId);
        if (idx >= 0) {
          const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + sorted.length) % sorted.length;
          this.selectedIntervalId = sorted[nextIdx].id;
          this.audio.playSwitchClick(false);
        }
      }
    };
    loadShift(index) {
      this.shiftIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const level = this.currentLevel();
      this.attemptsOnShift = 0;
      this.intervals = level.initialIntervals.map((iv) => ({
        id: `iv_${this.nextIvUid++}`,
        start: iv.start,
        end: iv.end,
        leftClosed: iv.leftClosed,
        rightClosed: iv.rightClosed,
        ruleId: iv.ruleId
      }));
      this.selectedIntervalId = this.intervals[0]?.id ?? null;
      this.stopMeters();
      this.resetMeterResults();
      this.revalidate(false);
      this.layout = computeLayout(this.width, this.height, level, this.intervals, LEVELS.length);
      this.syncHandleState();
    }
    resetMeterResults() {
      const level = this.currentLevel();
      this.meterResults = level.testMeters.map((x) => ({
        x,
        expected: evaluateTargetAt(level, x),
        actual: null,
        status: "pending",
        message: "",
        matchedIntervalId: null
      }));
      this.activeMeterIdx = -1;
      this.probeX = 0;
      this.probeProgress = 0;
      this.targetNeedleValue = 0;
    }
    revalidate(playAlertSfx) {
      const prevConflicts = this.validation.conflicts.length;
      this.validation = validateBoard(this.currentLevel(), this.intervals);
      if (this.validation.conflicts.length > 0) {
        this.statusBanner = { text: this.validation.conflicts[0].reason, tone: "error" };
        if (playAlertSfx && this.validation.conflicts.length >= prevConflicts) {
          this.audio.playShortCircuit();
          this.spawnSparksAtX(this.validation.conflicts[0].x, 14);
        }
      } else if (this.validation.gaps.length > 0) {
        this.statusBanner = { text: this.validation.gaps[0].reason, tone: "warn" };
      } else if (this.validation.unwiredCount > 0) {
        this.statusBanner = {
          text: `${this.validation.unwiredCount} panel${this.validation.unwiredCount > 1 ? "s" : ""} unwired. Select & tap a rule.`,
          tone: "info"
        };
      } else {
        this.statusBanner = { text: "Grid wired cleanly. Press RUN METERS!", tone: "ok" };
      }
      this.syncHandleState();
    }
    spawnSparksAtX(xVal, count) {
      const px = this.layout.xToPx(xVal);
      const pyScope = this.layout.plotRect.y + this.layout.plotRect.h * 0.5;
      const pyRail = this.layout.switchboardRect.y + this.layout.switchboardRect.h * 0.6;
      const colors = ["#fff5cc", "#ffcf6e", "#ff5757"];
      for (let i = 0; i < count; i++) {
        const originY = i % 2 === 0 ? pyScope : pyRail;
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 190;
        this.sparks.push({
          x: px + (Math.random() - 0.5) * 8,
          y: originY + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0.22 + Math.random() * 0.25,
          maxLife: 0.45,
          color: colors[i % colors.length]
        });
      }
    }
    splitSelectedInterval() {
      if (this.intervals.length >= 5) return;
      const sorted = [...this.intervals].sort((a, b) => a.start - b.start);
      let target = sorted.find((iv) => iv.id === this.selectedIntervalId);
      if (!target || target.end - target.start < 2) {
        target = sorted.reduce((best, iv) => iv.end - iv.start > best.end - best.start ? iv : best, sorted[0]);
      }
      if (!target || target.end - target.start < 2) return;
      const mid = Math.floor((target.start + target.end) / 2);
      const oldEnd = target.end;
      const oldRightClosed = target.rightClosed;
      target.end = mid;
      target.rightClosed = false;
      const newIv = {
        id: `iv_${this.nextIvUid++}`,
        start: mid,
        end: oldEnd,
        leftClosed: true,
        rightClosed: oldRightClosed,
        ruleId: null
      };
      this.intervals.push(newIv);
      this.intervals.sort((a, b) => a.start - b.start);
      this.selectedIntervalId = newIv.id;
      this.stopMeters();
      this.resetMeterResults();
      this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
      this.revalidate(true);
      this.audio.playSwitchClick(true);
    }
    mergeSelectedInterval() {
      if (this.intervals.length <= 1) return;
      this.intervals.sort((a, b) => a.start - b.start);
      let idx = this.intervals.findIndex((iv) => iv.id === this.selectedIntervalId);
      if (idx < 0) idx = this.intervals.length - 1;
      if (idx === this.intervals.length - 1) idx--;
      const left = this.intervals[idx];
      const right = this.intervals[idx + 1];
      left.end = right.end;
      left.rightClosed = right.rightClosed;
      this.intervals.splice(idx + 1, 1);
      this.selectedIntervalId = left.id;
      this.stopMeters();
      this.resetMeterResults();
      this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
      this.revalidate(true);
      this.audio.playSwitchClick(false);
    }
    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
    handlePointerDown = (e) => {
      void this.audio.unlockAndStart();
      if (this.screen !== "playing") return;
      if (!this.helpOverlay.classList.contains("hidden")) return;
      const { x, y } = this.getCanvasPoint(e);
      const L = this.layout;
      if (pointInRect(x, y, L.muteBtn)) {
        this.audio.toggleMute();
        this.render();
        return;
      }
      if (pointInRect(x, y, L.helpBtn)) {
        this.audio.playSwitchClick(true);
        this.helpOverlay.classList.remove("hidden");
        return;
      }
      if (pointInRect(x, y, L.resetBtn)) {
        this.audio.playSwitchClick(false);
        this.loadShift(this.shiftIndex);
        return;
      }
      for (const pill of L.shiftPills) {
        if (pointInRect(x, y, pill.rect)) {
          if (pill.shiftIndex <= this.saveData.unlockedShift) {
            this.audio.playSwitchClick(true);
            this.loadShift(pill.shiftIndex);
          }
          return;
        }
      }
      if (pointInRect(x, y, L.runBtn)) {
        if (this.isTesting) this.stopMeters();
        else this.runMeters();
        return;
      }
      if (pointInRect(x, y, L.splitBtn)) {
        this.splitSelectedInterval();
        return;
      }
      if (pointInRect(x, y, L.mergeBtn)) {
        this.mergeSelectedInterval();
        return;
      }
      for (const handle of L.boundaryHandles) {
        if (pointInRect(x, y, handle.rect)) {
          this.stopMeters();
          this.draggingBoundary = {
            leftId: handle.leftIntervalId,
            rightId: handle.rightIntervalId,
            currentX: handle.xVal
          };
          this.audio.playSwitchClick(false);
          return;
        }
      }
      for (const ring of L.endpointRings) {
        const dist = Math.hypot(x - ring.cx, y - ring.cy);
        if (dist <= Math.max(ring.r + 8, 22)) {
          const iv = this.intervals.find((i) => i.id === ring.intervalId);
          if (iv) {
            this.stopMeters();
            this.resetMeterResults();
            if (ring.side === "left") iv.leftClosed = !iv.leftClosed;
            else iv.rightClosed = !iv.rightClosed;
            this.selectedIntervalId = iv.id;
            this.audio.playSwitchClick(ring.side === "left" ? iv.leftClosed : iv.rightClosed);
            this.revalidate(true);
          }
          return;
        }
      }
      for (const panel of L.intervalPanels) {
        if (pointInRect(x, y, panel.rect)) {
          this.selectedIntervalId = panel.intervalId;
          this.audio.playSwitchClick(false);
          return;
        }
      }
      for (const card of L.ruleCards) {
        if (pointInRect(x, y, card.rect)) {
          this.draggingRule = {
            rule: card.rule,
            x,
            y,
            hoverIntervalId: null,
            startX: x,
            startY: y,
            moved: false
          };
          return;
        }
      }
    };
    handlePointerMove = (e) => {
      const { x, y } = this.getCanvasPoint(e);
      if (this.draggingBoundary) {
        const left = this.intervals.find((i) => i.id === this.draggingBoundary.leftId);
        const right = this.intervals.find((i) => i.id === this.draggingBoundary.rightId);
        if (left && right) {
          const rawX = Math.round(this.layout.pxToX(x));
          const clampedX = Math.max(left.start + 1, Math.min(right.end - 1, rawX));
          if (clampedX !== left.end) {
            left.end = clampedX;
            right.start = clampedX;
            this.draggingBoundary.currentX = clampedX;
            this.resetMeterResults();
            this.layout = computeLayout(this.width, this.height, this.currentLevel(), this.intervals, LEVELS.length);
            this.revalidate(true);
            this.audio.playSlideTick();
          }
        }
        return;
      }
      if (this.draggingRule) {
        this.draggingRule.x = x;
        this.draggingRule.y = y;
        if (Math.hypot(x - this.draggingRule.startX, y - this.draggingRule.startY) > 10) {
          this.draggingRule.moved = true;
        }
        let hovered = null;
        for (const panel of this.layout.intervalPanels) {
          if (pointInRect(x, y, panel.rect)) {
            hovered = panel.intervalId;
            break;
          }
        }
        this.draggingRule.hoverIntervalId = hovered;
      }
    };
    handlePointerUp = () => {
      if (this.draggingBoundary) {
        this.draggingBoundary = null;
        return;
      }
      if (this.draggingRule) {
        const dr = this.draggingRule;
        this.draggingRule = null;
        const targetId = dr.moved ? dr.hoverIntervalId : this.selectedIntervalId;
        if (targetId) {
          const iv = this.intervals.find((i) => i.id === targetId);
          if (iv) {
            this.stopMeters();
            this.resetMeterResults();
            iv.ruleId = dr.rule.id;
            this.selectedIntervalId = iv.id;
            this.audio.playWirePlug();
            this.revalidate(false);
          }
        }
      }
    };
    runMeters() {
      if (this.screen !== "playing") return;
      this.revalidate(false);
      this.attemptsOnShift++;
      if (this.validation.conflicts.length > 0) {
        const c = this.validation.conflicts[0];
        this.statusBanner = { text: c.reason, tone: "error" };
        this.audio.playShortCircuit();
        this.spawnSparksAtX(c.x, 22);
        return;
      }
      this.resetMeterResults();
      this.isTesting = true;
      this.activeMeterIdx = 0;
      this.probeX = 0;
      this.probeProgress = 0;
      this.meterStepTimer = 0;
      this.meterResults[0].status = "testing";
      this.statusBanner = { text: `Routing customer usage x = ${this.meterResults[0].x} kWh\u2026`, tone: "info" };
      this.audio.playSwitchClick(true);
      this.syncHandleState();
    }
    stopMeters() {
      this.isTesting = false;
      this.activeMeterIdx = -1;
      this.syncHandleState();
    }
    evaluateActiveMeter(mr) {
      const level = this.currentLevel();
      const matching = this.intervals.filter((iv2) => pointInInterval(iv2, mr.x));
      if (matching.length > 1) {
        mr.status = "short_circuit";
        mr.actual = null;
        mr.message = `SHORT-CIRCUIT at x = ${mr.x}! Multiple closed panels claim x = ${mr.x}.`;
        this.statusBanner = { text: mr.message, tone: "error" };
        this.audio.playShortCircuit();
        this.spawnSparksAtX(mr.x, 22);
        this.targetNeedleValue = level.yMax;
        return;
      }
      if (matching.length === 0) {
        mr.status = "gap";
        mr.actual = null;
        mr.message = `UNBILLED GAP at x = ${mr.x}! Close an endpoint ring (\u25CF) at x = ${mr.x}.`;
        this.statusBanner = { text: mr.message, tone: "warn" };
        this.audio.playFaultTone();
        this.targetNeedleValue = 0;
        return;
      }
      const iv = matching[0];
      mr.matchedIntervalId = iv.id;
      const rule = getRuleById(level, iv.ruleId);
      if (!rule) {
        mr.status = "unwired";
        mr.actual = null;
        mr.message = `UNWIRED PANEL at x = ${mr.x}! Attach a rule module first.`;
        this.statusBanner = { text: mr.message, tone: "warn" };
        this.audio.playFaultTone();
        this.targetNeedleValue = 0;
        return;
      }
      const actual = evalRule(rule, mr.x);
      mr.actual = actual;
      this.targetNeedleValue = actual;
      if (Math.abs(actual - mr.expected) < 1e-6) {
        mr.status = "pass";
        mr.message = `x = ${mr.x} kWh \u2192 $${actual} verified!`;
        this.statusBanner = { text: mr.message, tone: "ok" };
        this.audio.playMeterPass(actual, level.yMax);
      } else {
        mr.status = "wrong_rate";
        mr.message = `RATE MISMATCH at x = ${mr.x}: Got $${actual}, Expected $${mr.expected}.`;
        this.statusBanner = { text: mr.message, tone: "error" };
        this.audio.playFaultTone();
      }
    }
    handleShiftCleared() {
      this.isTesting = false;
      const level = this.currentLevel();
      const bonus = this.attemptsOnShift <= 1 ? 150 : 75;
      const shiftPoints = 200 + bonus;
      this.score += shiftPoints;
      if (!this.saveData.clearedShifts.includes(this.shiftIndex)) {
        this.saveData.clearedShifts.push(this.shiftIndex);
      }
      this.saveData.unlockedShift = Math.max(
        this.saveData.unlockedShift,
        Math.min(LEVELS.length - 1, this.shiftIndex + 1)
      );
      this.persistSave();
      this.audio.playShiftClear();
      const isFinal = this.shiftIndex >= LEVELS.length - 1;
      this.screen = isFinal ? "victory" : "shift_clear";
      this.modalEyebrow.textContent = isFinal ? "ALL SHIFTS CERTIFIED" : `${level.code} COMPLETE`;
      this.modalTitle.textContent = isFinal ? "Master Tariff Architect" : "Grid Balanced!";
      this.modalBody.textContent = isFinal ? "Every piecewise and step-function tariff across the smart-grid routed with zero short-circuits or unbilled gaps!" : `All ${level.testMeters.length} customer usage meters verified cleanly across ${level.title}.`;
      this.modalStats.innerHTML = `
      <div class="stat-box"><div class="stat-label">SHIFT POINTS</div><div class="stat-value">+${shiftPoints}</div></div>
      <div class="stat-box"><div class="stat-label">TOTAL SCORE</div><div class="stat-value">${this.score}</div></div>
      <div class="stat-box"><div class="stat-label">METERS PASSED</div><div class="stat-value">${level.testMeters.length}/${level.testMeters.length}</div></div>
    `;
      this.modalPrimaryBtn.textContent = isFinal ? "Play Again" : "Next Shift";
      this.modalSecondaryBtn.textContent = "Replay Shift";
      this.modalOverlay.classList.remove("hidden");
      this.syncHandleState();
    }
    sim(dt) {
      const step = Math.min(dt, 0.1);
      this.time += step;
      this.needleValue += (this.targetNeedleValue - this.needleValue) * Math.min(1, step * 10);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.vy += 320 * step;
        s.life -= step;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      if (this.validation.conflicts.length > 0) {
        this.sparkAccum += step;
        if (this.sparkAccum >= 0.32) {
          this.sparkAccum = 0;
          const c = this.validation.conflicts[0];
          this.spawnSparksAtX(c.x, 4);
        }
      }
      const powerRatio = this.intervals.length > 0 ? this.validation.validIntervalCount / this.intervals.length : 0;
      this.audio.updateHum(powerRatio, this.isTesting, this.validation.conflicts.length > 0);
      if (this.isTesting && this.activeMeterIdx >= 0 && this.activeMeterIdx < this.meterResults.length) {
        const mr = this.meterResults[this.activeMeterIdx];
        this.meterStepTimer += step;
        const travelDur = 0.28;
        const totalDur = 0.62;
        const prevX = this.activeMeterIdx > 0 ? this.meterResults[this.activeMeterIdx - 1].x : 0;
        const t = Math.min(1, this.meterStepTimer / travelDur);
        this.probeX = prevX + (mr.x - prevX) * t;
        this.probeProgress = Math.min(1, this.meterStepTimer / totalDur);
        if (this.meterStepTimer >= travelDur && mr.status === "testing") {
          this.evaluateActiveMeter(mr);
        }
        if (this.meterStepTimer >= totalDur) {
          if (mr.status !== "pass") {
            this.isTesting = false;
            this.syncHandleState();
          } else if (this.activeMeterIdx + 1 < this.meterResults.length) {
            this.activeMeterIdx++;
            this.meterStepTimer = 0;
            this.probeProgress = 0;
            this.meterResults[this.activeMeterIdx].status = "testing";
            this.statusBanner = {
              text: `Routing customer usage x = ${this.meterResults[this.activeMeterIdx].x} kWh\u2026`,
              tone: "info"
            };
          } else {
            this.handleShiftCleared();
          }
        }
      }
    }
    render() {
      this.ctx.save();
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      renderGame(this.ctx, this.layout, {
        level: this.currentLevel(),
        shiftIndex: this.shiftIndex,
        unlockedShift: this.saveData.unlockedShift,
        clearedShifts: this.saveData.clearedShifts,
        score: this.score,
        intervals: this.intervals,
        selectedIntervalId: this.selectedIntervalId,
        validation: this.validation,
        meterResults: this.meterResults,
        activeMeterIdx: this.activeMeterIdx,
        probeX: this.probeX,
        probeProgress: this.probeProgress,
        isTesting: this.isTesting,
        needleValue: this.needleValue,
        statusBanner: this.statusBanner,
        draggingBoundary: this.draggingBoundary,
        draggingRule: this.draggingRule ? {
          rule: this.draggingRule.rule,
          x: this.draggingRule.x,
          y: this.draggingRule.y,
          hoverIntervalId: this.draggingRule.hoverIntervalId
        } : null,
        sparks: this.sparks,
        time: this.time,
        isMuted: this.audio.isMuted(),
        bgImage: this.bgImage
      });
      this.ctx.restore();
    }
    loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      if (!this.paused) {
        this.sim(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    solveCurrentShift() {
      const level = this.currentLevel();
      this.intervals = level.targetSpecs.map((spec) => ({
        id: `iv_${this.nextIvUid++}`,
        start: spec.start,
        end: spec.end,
        leftClosed: spec.leftClosed,
        rightClosed: spec.rightClosed,
        ruleId: spec.ruleId
      }));
      this.selectedIntervalId = this.intervals[0]?.id ?? null;
      this.layout = computeLayout(this.width, this.height, level, this.intervals, LEVELS.length);
      this.revalidate(false);
      this.render();
    }
    syncHandleState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.score;
      window.game.state.shiftIndex = this.shiftIndex;
      window.game.state.isTesting = this.isTesting;
      window.game.state.hasShortCircuit = this.validation.conflicts.length > 0;
      window.game.state.intervals = this.intervals;
    }
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.score,
          lives: 3,
          shiftIndex: this.shiftIndex,
          shiftCount: LEVELS.length,
          isTesting: this.isTesting,
          hasShortCircuit: this.validation.conflicts.length > 0,
          intervals: this.intervals,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) this.sim(dt);
          this.render();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTs = performance.now();
        },
        startShift: (index = 0) => {
          this.titleOverlay.classList.add("hidden");
          this.modalOverlay.classList.add("hidden");
          this.screen = "playing";
          this.loadShift(index);
        },
        runMeters: () => {
          this.runMeters();
        },
        solveCurrentShift: () => {
          this.solveCurrentShift();
        }
      };
    }
  };
  new TariffSwitchboardGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU3dpdGNoYm9hcmRBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgaHVtT3NjMTogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1Pc2MyOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtRmlsdGVyOiBCaXF1YWRGaWx0ZXJOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0YXJpZmZfc3dpdGNoYm9hcmRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NvbnRyb2xfcm9vbS5tcDMnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5zdGFydGVkKSB7XG4gICAgICB0aGlzLnN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNzUsIGZhZGVNczogNjAwIH0pO1xuICAgICAgdGhpcy5zdGFydEVsZWN0cmljYWxIdW0oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0RWxlY3RyaWNhbEh1bSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWdyLmJnbUdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLmh1bU9zYzEpIHJldHVybjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMjYwO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMS40O1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnZhbHVlID0gMC4wNTU7XG5cbiAgICBjb25zdCBvc2MxID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MxLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjMS5mcmVxdWVuY3kudmFsdWUgPSA2MDtcblxuICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIG9zYzIudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjMi5mcmVxdWVuY3kudmFsdWUgPSAxMjA7XG5cbiAgICBjb25zdCBvc2MyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjMkdhaW4uZ2Fpbi52YWx1ZSA9IDAuMzU7XG5cbiAgICBvc2MxLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBvc2MyLmNvbm5lY3Qob3NjMkdhaW4pO1xuICAgIG9zYzJHYWluLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcblxuICAgIG9zYzEuc3RhcnQoKTtcbiAgICBvc2MyLnN0YXJ0KCk7XG5cbiAgICB0aGlzLmh1bU9zYzEgPSBvc2MxO1xuICAgIHRoaXMuaHVtT3NjMiA9IG9zYzI7XG4gICAgdGhpcy5odW1HYWluID0gZ2FpbjtcbiAgICB0aGlzLmh1bUZpbHRlciA9IGZpbHRlcjtcbiAgfVxuXG4gIC8qKlxuICAgKiBTbW9vdGhseSBtb2R1bGF0ZXMgdGhlIHN0ZWFkeSBtaWQtY2VudHVyeSBlbGVjdHJpY2FsIGh1bSBiYXNlZCBvblxuICAgKiBwb3dlciBmbG93IHNtb290aG5lc3MgKDAuLjEpIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgc2hvcnQtY2lyY3VpdC5cbiAgICovXG4gIHB1YmxpYyB1cGRhdGVIdW0ocG93ZXJSYXRpbzogbnVtYmVyLCBpc1Rlc3Rpbmc6IGJvb2xlYW4sIGhhc1Nob3J0Q2lyY3VpdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgaWYgKCFjdHggfHwgIXRoaXMuaHVtT3NjMSB8fCAhdGhpcy5odW1Pc2MyIHx8ICF0aGlzLmh1bUdhaW4gfHwgIXRoaXMuaHVtRmlsdGVyKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHBvd2VyUmF0aW8pKTtcbiAgICBjb25zdCBiYXNlRnJlcSA9IGhhc1Nob3J0Q2lyY3VpdFxuICAgICAgPyA1NVxuICAgICAgOiA2MCArIGNsYW1wZWQgKiAyOCArIChpc1Rlc3RpbmcgPyAxOCA6IDApO1xuXG4gICAgdGhpcy5odW1Pc2MxLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoYmFzZUZyZXEsIG5vdywgMC4xNCk7XG4gICAgdGhpcy5odW1Pc2MyLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoYmFzZUZyZXEgKiAyLCBub3csIDAuMTQpO1xuICAgIHRoaXMuaHVtRmlsdGVyLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoXG4gICAgICBoYXNTaG9ydENpcmN1aXQgPyA1MjAgOiAyMjAgKyBjbGFtcGVkICogMjQwICsgKGlzVGVzdGluZyA/IDE0MCA6IDApLFxuICAgICAgbm93LFxuICAgICAgMC4xNFxuICAgICk7XG4gICAgdGhpcy5odW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKFxuICAgICAgaGFzU2hvcnRDaXJjdWl0ID8gMC4wOSA6IDAuMDQ1ICsgY2xhbXBlZCAqIDAuMDQ1ICsgKGlzVGVzdGluZyA/IDAuMDM1IDogMCksXG4gICAgICBub3csXG4gICAgICAwLjE0XG4gICAgKTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBtZWNoYW5pY2FsIGJha2VsaXRlIHN3aXRjaCBjbGljayAqL1xuICBwdWJsaWMgcGxheVN3aXRjaENsaWNrKGhpZ2ggPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShoaWdoID8gOTIwIDogNjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShoaWdoID8gMjQwIDogMTcwLCBub3cgKyAwLjAzOCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yOCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNDUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNSk7XG4gIH1cblxuICAvKiogSGVhdnkgcGx1Zy1pbiByZWxheSBjbHVuayB3aGVuIHdpcmluZyBhIHJ1bGUgbW9kdWxlICovXG4gIHB1YmxpYyBwbGF5V2lyZVBsdWcoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0NDAsIG5vdyArIDAuMDcpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDkpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOTUpO1xuICB9XG5cbiAgLyoqIFN1YnRsZSB0aWNrIHdoZW4gc2xpZGluZyBhIGJvdW5kYXJ5IGhhbmRsZSBhY3Jvc3MgaW50ZWdlciBrV2ggbWFya3MgKi9cbiAgcHVibGljIHBsYXlTbGlkZVRpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzYwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNDAsIG5vdyArIDAuMDIpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDI1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDMpO1xuICB9XG5cbiAgLyoqIEhhcnNoIGVsZWN0cmljIGFyYyBidXp6IGZvciBCaWxsaW5nIFNob3J0LUNpcmN1aXQgKi9cbiAgcHVibGljIHBsYXlTaG9ydENpcmN1aXQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExOCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDkyLCBub3cgKyAwLjI4KTtcblxuICAgIG9zYzIudHlwZSA9ICdzcXVhcmUnO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI0Mywgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNzUsIG5vdyArIDAuMjgpO1xuXG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA2ODA7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAxLjY7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yOCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zKTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgb3NjMi5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG5cbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2MyLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4zMSk7XG4gICAgb3NjMi5zdG9wKG5vdyArIDAuMzEpO1xuICB9XG5cbiAgLyoqIEhvbGxvdyBkZXNjZW5kaW5nIGRvdWJsZS1iZWVwIGZvciBVbmJpbGxlZCBHYXAgb3IgUmF0ZSBNaXNtYXRjaCAqL1xuICBwdWJsaWMgcGxheUZhdWx0VG9uZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFswLCAwLjEzXS5mb3JFYWNoKChvZmZzZXQsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShpZHggPT09IDAgPyAzNDAgOiAyNTUsIG5vdyArIG9mZnNldCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgb2Zmc2V0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBvZmZzZXQgKyAwLjExKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQobm93ICsgb2Zmc2V0KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIG9mZnNldCArIDAuMTIpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIFdhcm0gY2hpbWUgcGl0Y2hlZCB0byB0aGUgdmVyaWZpZWQgZG9sbGFyIG91dHB1dCBmKHgpICovXG4gIHB1YmxpYyBwbGF5TWV0ZXJQYXNzKGRvbGxhclZhbHVlOiBudW1iZXIsIHlNYXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBkb2xsYXJWYWx1ZSAvIE1hdGgubWF4KDEsIHlNYXgpKSk7XG4gICAgY29uc3QgZnJlcSA9IDM5MiArIHJhdGlvICogMzkyOyAvLyBHNCB0byBHNVxuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI2KTtcbiAgfVxuXG4gIC8qKiBUcml1bXBoYW50IG1pZC1jZW50dXJ5IHdhcm0gY2hvcmQgd2hlbiBhIFNoaWZ0IGlzIGNsZWFyZWQgKi9cbiAgcHVibGljIHBsYXlTaGlmdENsZWFyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbMzkyLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5XTsgLy8gRyBtYWpvciBhcnBlZ2dpb1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wODU7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQm9hcmRWYWxpZGF0aW9uLFxuICBEb21haW5JbnRlcnZhbCxcbiAgR2FwV2FybmluZyxcbiAgTGV2ZWxDb25maWcsXG4gIFNob3J0Q2lyY3VpdENvbmZsaWN0LFxuICBUYXJpZmZSdWxlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWxSdWxlKHJ1bGU6IFRhcmlmZlJ1bGUsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBydWxlLm0gKiB4ICsgcnVsZS5iO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcG9pbnRJbkludGVydmFsKGl2OiBEb21haW5JbnRlcnZhbCwgeDogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGNvbnN0IGFmdGVyU3RhcnQgPSBpdi5sZWZ0Q2xvc2VkID8geCA+PSBpdi5zdGFydCA6IHggPiBpdi5zdGFydDtcbiAgY29uc3QgYmVmb3JlRW5kID0gaXYucmlnaHRDbG9zZWQgPyB4IDw9IGl2LmVuZCA6IHggPCBpdi5lbmQ7XG4gIHJldHVybiBhZnRlclN0YXJ0ICYmIGJlZm9yZUVuZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdERvbWFpbihpdjoge1xuICBzdGFydDogbnVtYmVyO1xuICBlbmQ6IG51bWJlcjtcbiAgbGVmdENsb3NlZDogYm9vbGVhbjtcbiAgcmlnaHRDbG9zZWQ6IGJvb2xlYW47XG59KTogc3RyaW5nIHtcbiAgY29uc3QgbE9wID0gaXYubGVmdENsb3NlZCA/ICdcdTIyNjQnIDogJzwnO1xuICBjb25zdCByT3AgPSBpdi5yaWdodENsb3NlZCA/ICdcdTIyNjQnIDogJzwnO1xuICByZXR1cm4gYCR7aXYuc3RhcnR9ICR7bE9wfSB4ICR7ck9wfSAke2l2LmVuZH1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UnVsZUJ5SWQobGV2ZWw6IExldmVsQ29uZmlnLCBydWxlSWQ6IHN0cmluZyB8IG51bGwpOiBUYXJpZmZSdWxlIHwgbnVsbCB7XG4gIGlmICghcnVsZUlkKSByZXR1cm4gbnVsbDtcbiAgcmV0dXJuIGxldmVsLnJ1bGVzLmZpbmQoKHIpID0+IHIuaWQgPT09IHJ1bGVJZCkgPz8gbnVsbDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlVGFyZ2V0QXQobGV2ZWw6IExldmVsQ29uZmlnLCB4OiBudW1iZXIpOiBudW1iZXIge1xuICBmb3IgKGNvbnN0IHNwZWMgb2YgbGV2ZWwudGFyZ2V0U3BlY3MpIHtcbiAgICBjb25zdCBhZnRlclN0YXJ0ID0gc3BlYy5sZWZ0Q2xvc2VkID8geCA+PSBzcGVjLnN0YXJ0IDogeCA+IHNwZWMuc3RhcnQ7XG4gICAgY29uc3QgYmVmb3JlRW5kID0gc3BlYy5yaWdodENsb3NlZCA/IHggPD0gc3BlYy5lbmQgOiB4IDwgc3BlYy5lbmQ7XG4gICAgaWYgKGFmdGVyU3RhcnQgJiYgYmVmb3JlRW5kKSB7XG4gICAgICBjb25zdCBydWxlID0gZ2V0UnVsZUJ5SWQobGV2ZWwsIHNwZWMucnVsZUlkKTtcbiAgICAgIGlmIChydWxlKSByZXR1cm4gZXZhbFJ1bGUocnVsZSwgeCk7XG4gICAgfVxuICB9XG4gIHJldHVybiAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmFsaWRhdGVCb2FyZChsZXZlbDogTGV2ZWxDb25maWcsIGludGVydmFsczogRG9tYWluSW50ZXJ2YWxbXSk6IEJvYXJkVmFsaWRhdGlvbiB7XG4gIGNvbnN0IGNvbmZsaWN0czogU2hvcnRDaXJjdWl0Q29uZmxpY3RbXSA9IFtdO1xuICBjb25zdCBnYXBzOiBHYXBXYXJuaW5nW10gPSBbXTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGludGVydmFscy5sZW5ndGg7IGkrKykge1xuICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IGludGVydmFscy5sZW5ndGg7IGorKykge1xuICAgICAgY29uc3QgYSA9IGludGVydmFsc1tpXTtcbiAgICAgIGNvbnN0IGIgPSBpbnRlcnZhbHNbal07XG5cbiAgICAgIC8vIEludGVyaW9yIG92ZXJsYXBcbiAgICAgIGNvbnN0IG92ZXJsYXBTdGFydCA9IE1hdGgubWF4KGEuc3RhcnQsIGIuc3RhcnQpO1xuICAgICAgY29uc3Qgb3ZlcmxhcEVuZCA9IE1hdGgubWluKGEuZW5kLCBiLmVuZCk7XG4gICAgICBpZiAob3ZlcmxhcFN0YXJ0IDwgb3ZlcmxhcEVuZCkge1xuICAgICAgICBjb25mbGljdHMucHVzaCh7XG4gICAgICAgICAgeDogKG92ZXJsYXBTdGFydCArIG92ZXJsYXBFbmQpIC8gMixcbiAgICAgICAgICBpbnRlcnZhbElkczogW2EuaWQsIGIuaWRdLFxuICAgICAgICAgIHJlYXNvbjogYE92ZXJsYXBwaW5nIHBhbmVscyBiZXR3ZWVuIHggPSAke292ZXJsYXBTdGFydH0gYW5kIHggPSAke292ZXJsYXBFbmR9YCxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKGEuZW5kID09PSBiLnN0YXJ0ICYmIGEucmlnaHRDbG9zZWQgJiYgYi5sZWZ0Q2xvc2VkKSB7XG4gICAgICAgIGNvbmZsaWN0cy5wdXNoKHtcbiAgICAgICAgICB4OiBhLmVuZCxcbiAgICAgICAgICBpbnRlcnZhbElkczogW2EuaWQsIGIuaWRdLFxuICAgICAgICAgIHJlYXNvbjogYEJpbGxpbmcgU2hvcnQtQ2lyY3VpdCBhdCB4ID0gJHthLmVuZH06IGJvdGggZW5kcG9pbnRzIGFyZSBjbG9zZWQgKFx1MjVDRikhYCxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKGIuZW5kID09PSBhLnN0YXJ0ICYmIGIucmlnaHRDbG9zZWQgJiYgYS5sZWZ0Q2xvc2VkKSB7XG4gICAgICAgIGNvbmZsaWN0cy5wdXNoKHtcbiAgICAgICAgICB4OiBiLmVuZCxcbiAgICAgICAgICBpbnRlcnZhbElkczogW2EuaWQsIGIuaWRdLFxuICAgICAgICAgIHJlYXNvbjogYEJpbGxpbmcgU2hvcnQtQ2lyY3VpdCBhdCB4ID0gJHtiLmVuZH06IGJvdGggZW5kcG9pbnRzIGFyZSBjbG9zZWQgKFx1MjVDRikhYCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gQ2hlY2sgZm9yIHVuYmlsbGVkIGdhcHMgYXQgc2hhcmVkIGludGVyaW9yIGJvdW5kYXJpZXMgd2hlcmUgYm90aCBhZGphY2VudCBlbmRwb2ludHMgYXJlIG9wZW5cbiAgY29uc3Qgc29ydGVkID0gWy4uLmludGVydmFsc10uc29ydCgoYSwgYikgPT4gYS5zdGFydCAtIGIuc3RhcnQpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHNvcnRlZC5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBjb25zdCBsZWZ0ID0gc29ydGVkW2ldO1xuICAgIGNvbnN0IHJpZ2h0ID0gc29ydGVkW2kgKyAxXTtcbiAgICBpZiAobGVmdC5lbmQgPT09IHJpZ2h0LnN0YXJ0ICYmICFsZWZ0LnJpZ2h0Q2xvc2VkICYmICFyaWdodC5sZWZ0Q2xvc2VkKSB7XG4gICAgICBnYXBzLnB1c2goe1xuICAgICAgICB4OiBsZWZ0LmVuZCxcbiAgICAgICAgcmVhc29uOiBgVW5iaWxsZWQgR2FwIGF0IHggPSAke2xlZnQuZW5kfTogYm90aCBlbmRwb2ludHMgYXJlIG9wZW4gKFx1MjVDQikuYCxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAobGVmdC5lbmQgPCByaWdodC5zdGFydCkge1xuICAgICAgZ2Fwcy5wdXNoKHtcbiAgICAgICAgeDogKGxlZnQuZW5kICsgcmlnaHQuc3RhcnQpIC8gMixcbiAgICAgICAgcmVhc29uOiBgVW5iaWxsZWQgR2FwIGJldHdlZW4geCA9ICR7bGVmdC5lbmR9IGFuZCB4ID0gJHtyaWdodC5zdGFydH0uYCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIGxldCB1bndpcmVkQ291bnQgPSAwO1xuICBsZXQgdmFsaWRJbnRlcnZhbENvdW50ID0gMDtcbiAgZm9yIChjb25zdCBpdiBvZiBpbnRlcnZhbHMpIHtcbiAgICBpZiAoIWl2LnJ1bGVJZCkge1xuICAgICAgdW53aXJlZENvdW50Kys7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGluQ29uZmxpY3QgPSBjb25mbGljdHMuc29tZSgoYykgPT4gYy5pbnRlcnZhbElkcy5pbmNsdWRlcyhpdi5pZCkpO1xuICAgICAgaWYgKCFpbkNvbmZsaWN0KSB2YWxpZEludGVydmFsQ291bnQrKztcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGNvbmZsaWN0cyxcbiAgICBnYXBzLFxuICAgIHVud2lyZWRDb3VudCxcbiAgICB2YWxpZEludGVydmFsQ291bnQsXG4gICAgaXNDbGVhbjogY29uZmxpY3RzLmxlbmd0aCA9PT0gMCAmJiBnYXBzLmxlbmd0aCA9PT0gMCAmJiB1bndpcmVkQ291bnQgPT09IDAsXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnU0hJRlQgMDEnLFxuICAgIHRpdGxlOiAnQmF0dGVyeSBTdXJjaGFyZ2UgU3RlcCcsXG4gICAgc3VidGl0bGU6ICdTcGxpdCB0aGUgZ3JpZCBhdCA1IGtXaCBhbmQgc2V0IG9wZW4gdnMuIGNsb3NlZCByaW5ncyBjbGVhbmx5LicsXG4gICAgeE1heDogMTAsXG4gICAgeU1heDogMjUsXG4gICAgeFRpY2tTdGVwOiAxLFxuICAgIHlUaWNrU3RlcDogNSxcbiAgICBydWxlczogW1xuICAgICAgeyBpZDogJ2MxMCcsIHR5cGU6ICdjb25zdGFudCcsIG06IDAsIGI6IDEwLCBsYWJlbDogJ2YoeCkgPSAxMCcsIHRhZzogJ1NURVAnIH0sXG4gICAgICB7IGlkOiAnYzIwJywgdHlwZTogJ2NvbnN0YW50JywgbTogMCwgYjogMjAsIGxhYmVsOiAnZih4KSA9IDIwJywgdGFnOiAnU1RFUCcgfSxcbiAgICAgIHsgaWQ6ICdjMTUnLCB0eXBlOiAnY29uc3RhbnQnLCBtOiAwLCBiOiAxNSwgbGFiZWw6ICdmKHgpID0gMTUnLCB0YWc6ICdTVEVQJyB9LFxuICAgIF0sXG4gICAgdGFyZ2V0U3BlY3M6IFtcbiAgICAgIHsgc3RhcnQ6IDAsIGVuZDogNSwgbGVmdENsb3NlZDogdHJ1ZSwgcmlnaHRDbG9zZWQ6IGZhbHNlLCBydWxlSWQ6ICdjMTAnLCBkZXNjcmlwdGlvbjogJ0ZsYXQgJDEwJyB9LFxuICAgICAgeyBzdGFydDogNSwgZW5kOiAxMCwgbGVmdENsb3NlZDogdHJ1ZSwgcmlnaHRDbG9zZWQ6IHRydWUsIHJ1bGVJZDogJ2MyMCcsIGRlc2NyaXB0aW9uOiAnRmxhdCAkMjAnIH0sXG4gICAgXSxcbiAgICB0ZXN0TWV0ZXJzOiBbMCwgMywgNSwgOCwgMTBdLFxuICAgIGluaXRpYWxJbnRlcnZhbHM6IFtcbiAgICAgIHsgc3RhcnQ6IDAsIGVuZDogNSwgbGVmdENsb3NlZDogdHJ1ZSwgcmlnaHRDbG9zZWQ6IHRydWUsIHJ1bGVJZDogJ2MxMCcgfSxcbiAgICAgIHsgc3RhcnQ6IDUsIGVuZDogMTAsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiB0cnVlLCBydWxlSWQ6IG51bGwgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ1NISUZUIDAyJyxcbiAgICB0aXRsZTogJ1BlYWstSG91ciBTdGVwIExhZGRlcicsXG4gICAgc3VidGl0bGU6ICdXaXJlIGEgMy10aWVyIHN0ZXAgZnVuY3Rpb24gd2l0aCByaWdodC1jbG9zZWQgKGEsIGJdIGJyYWNrZXRzLicsXG4gICAgeE1heDogMTIsXG4gICAgeU1heDogMzIsXG4gICAgeFRpY2tTdGVwOiAyLFxuICAgIHlUaWNrU3RlcDogOCxcbiAgICBydWxlczogW1xuICAgICAgeyBpZDogJ2M4JywgdHlwZTogJ2NvbnN0YW50JywgbTogMCwgYjogOCwgbGFiZWw6ICdmKHgpID0gOCcsIHRhZzogJ1NURVAnIH0sXG4gICAgICB7IGlkOiAnYzE2JywgdHlwZTogJ2NvbnN0YW50JywgbTogMCwgYjogMTYsIGxhYmVsOiAnZih4KSA9IDE2JywgdGFnOiAnU1RFUCcgfSxcbiAgICAgIHsgaWQ6ICdjMjgnLCB0eXBlOiAnY29uc3RhbnQnLCBtOiAwLCBiOiAyOCwgbGFiZWw6ICdmKHgpID0gMjgnLCB0YWc6ICdTVEVQJyB9LFxuICAgICAgeyBpZDogJ2MyMCcsIHR5cGU6ICdjb25zdGFudCcsIG06IDAsIGI6IDIwLCBsYWJlbDogJ2YoeCkgPSAyMCcsIHRhZzogJ1NURVAnIH0sXG4gICAgXSxcbiAgICB0YXJnZXRTcGVjczogW1xuICAgICAgeyBzdGFydDogMCwgZW5kOiA0LCBsZWZ0Q2xvc2VkOiB0cnVlLCByaWdodENsb3NlZDogdHJ1ZSwgcnVsZUlkOiAnYzgnLCBkZXNjcmlwdGlvbjogJ0ZsYXQgJDgnIH0sXG4gICAgICB7IHN0YXJ0OiA0LCBlbmQ6IDgsIGxlZnRDbG9zZWQ6IGZhbHNlLCByaWdodENsb3NlZDogdHJ1ZSwgcnVsZUlkOiAnYzE2JywgZGVzY3JpcHRpb246ICdGbGF0ICQxNicgfSxcbiAgICAgIHsgc3RhcnQ6IDgsIGVuZDogMTIsIGxlZnRDbG9zZWQ6IGZhbHNlLCByaWdodENsb3NlZDogdHJ1ZSwgcnVsZUlkOiAnYzI4JywgZGVzY3JpcHRpb246ICdGbGF0ICQyOCcgfSxcbiAgICBdLFxuICAgIHRlc3RNZXRlcnM6IFswLCA0LCA1LCA4LCA5LCAxMl0sXG4gICAgaW5pdGlhbEludGVydmFsczogW1xuICAgICAgeyBzdGFydDogMCwgZW5kOiA2LCBsZWZ0Q2xvc2VkOiB0cnVlLCByaWdodENsb3NlZDogZmFsc2UsIHJ1bGVJZDogbnVsbCB9LFxuICAgICAgeyBzdGFydDogNiwgZW5kOiAxMiwgbGVmdENsb3NlZDogdHJ1ZSwgcmlnaHRDbG9zZWQ6IHRydWUsIHJ1bGVJZDogbnVsbCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnU0hJRlQgMDMnLFxuICAgIHRpdGxlOiAnQmFzZSBUaWVyICsgTGluZWFyIE1ldGVyJyxcbiAgICBzdWJ0aXRsZTogJ1BhaXIgYSBmbGF0IG1pbmltdW0gc3VyY2hhcmdlIHdpdGggYSBsaW5lYXIgcGVyLWtXaCB0YXJpZmYuJyxcbiAgICB4TWF4OiAxMCxcbiAgICB5TWF4OiAyNSxcbiAgICB4VGlja1N0ZXA6IDEsXG4gICAgeVRpY2tTdGVwOiA1LFxuICAgIHJ1bGVzOiBbXG4gICAgICB7IGlkOiAnYzEwJywgdHlwZTogJ2NvbnN0YW50JywgbTogMCwgYjogMTAsIGxhYmVsOiAnZih4KSA9IDEwJywgdGFnOiAnU1RFUCcgfSxcbiAgICAgIHsgaWQ6ICdsMngyJywgdHlwZTogJ2xpbmVhcicsIG06IDIsIGI6IDIsIGxhYmVsOiAnZih4KSA9IDJ4ICsgMicsIHRhZzogJ0xJTkVBUicgfSxcbiAgICAgIHsgaWQ6ICdsMngnLCB0eXBlOiAnbGluZWFyJywgbTogMiwgYjogMCwgbGFiZWw6ICdmKHgpID0gMngnLCB0YWc6ICdMSU5FQVInIH0sXG4gICAgICB7IGlkOiAnYzE4JywgdHlwZTogJ2NvbnN0YW50JywgbTogMCwgYjogMTgsIGxhYmVsOiAnZih4KSA9IDE4JywgdGFnOiAnU1RFUCcgfSxcbiAgICBdLFxuICAgIHRhcmdldFNwZWNzOiBbXG4gICAgICB7IHN0YXJ0OiAwLCBlbmQ6IDQsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiBmYWxzZSwgcnVsZUlkOiAnYzEwJywgZGVzY3JpcHRpb246ICdGbGF0ICQxMCcgfSxcbiAgICAgIHsgc3RhcnQ6IDQsIGVuZDogMTAsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiB0cnVlLCBydWxlSWQ6ICdsMngyJywgZGVzY3JpcHRpb246ICckMi9rV2ggKyAkMicgfSxcbiAgICBdLFxuICAgIHRlc3RNZXRlcnM6IFswLCAzLCA0LCA3LCAxMF0sXG4gICAgaW5pdGlhbEludGVydmFsczogW1xuICAgICAgeyBzdGFydDogMCwgZW5kOiAxMCwgbGVmdENsb3NlZDogdHJ1ZSwgcmlnaHRDbG9zZWQ6IHRydWUsIHJ1bGVJZDogbnVsbCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBjb2RlOiAnU0hJRlQgMDQnLFxuICAgIHRpdGxlOiAnQ29tbWVyY2lhbCBEdWFsLVNsb3BlJyxcbiAgICBzdWJ0aXRsZTogJ1R3byBsaW5lYXIgdXNhZ2UgdGllcnMgY2FwcGVkIGJ5IGEgZmxhdCBpbmR1c3RyaWFsIHN1cmNoYXJnZS4nLFxuICAgIHhNYXg6IDE1LFxuICAgIHlNYXg6IDM1LFxuICAgIHhUaWNrU3RlcDogMSxcbiAgICB5VGlja1N0ZXA6IDUsXG4gICAgcnVsZXM6IFtcbiAgICAgIHsgaWQ6ICdsM3gnLCB0eXBlOiAnbGluZWFyJywgbTogMywgYjogMCwgbGFiZWw6ICdmKHgpID0gM3gnLCB0YWc6ICdMSU5FQVInIH0sXG4gICAgICB7IGlkOiAnbDJ4NScsIHR5cGU6ICdsaW5lYXInLCBtOiAyLCBiOiA1LCBsYWJlbDogJ2YoeCkgPSAyeCArIDUnLCB0YWc6ICdMSU5FQVInIH0sXG4gICAgICB7IGlkOiAnYzMwJywgdHlwZTogJ2NvbnN0YW50JywgbTogMCwgYjogMzAsIGxhYmVsOiAnZih4KSA9IDMwJywgdGFnOiAnU1RFUCcgfSxcbiAgICAgIHsgaWQ6ICdjMjUnLCB0eXBlOiAnY29uc3RhbnQnLCBtOiAwLCBiOiAyNSwgbGFiZWw6ICdmKHgpID0gMjUnLCB0YWc6ICdTVEVQJyB9LFxuICAgIF0sXG4gICAgdGFyZ2V0U3BlY3M6IFtcbiAgICAgIHsgc3RhcnQ6IDAsIGVuZDogNSwgbGVmdENsb3NlZDogdHJ1ZSwgcmlnaHRDbG9zZWQ6IGZhbHNlLCBydWxlSWQ6ICdsM3gnLCBkZXNjcmlwdGlvbjogJyQzL2tXaCcgfSxcbiAgICAgIHsgc3RhcnQ6IDUsIGVuZDogMTAsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiBmYWxzZSwgcnVsZUlkOiAnbDJ4NScsIGRlc2NyaXB0aW9uOiAnJDIva1doICsgJDUnIH0sXG4gICAgICB7IHN0YXJ0OiAxMCwgZW5kOiAxNSwgbGVmdENsb3NlZDogdHJ1ZSwgcmlnaHRDbG9zZWQ6IHRydWUsIHJ1bGVJZDogJ2MzMCcsIGRlc2NyaXB0aW9uOiAnRmxhdCAkMzAnIH0sXG4gICAgXSxcbiAgICB0ZXN0TWV0ZXJzOiBbMCwgNCwgNSwgOCwgMTAsIDE0XSxcbiAgICBpbml0aWFsSW50ZXJ2YWxzOiBbXG4gICAgICB7IHN0YXJ0OiAwLCBlbmQ6IDgsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiBmYWxzZSwgcnVsZUlkOiBudWxsIH0sXG4gICAgICB7IHN0YXJ0OiA4LCBlbmQ6IDE1LCBsZWZ0Q2xvc2VkOiB0cnVlLCByaWdodENsb3NlZDogdHJ1ZSwgcnVsZUlkOiBudWxsIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdTSElGVCAwNScsXG4gICAgdGl0bGU6ICdPcGVuLUJyaWRnZSBSZWJhdGUgQmFuZCcsXG4gICAgc3VidGl0bGU6ICdXYXRjaCBib3RoIGVuZHMgb2YgdGhlIG1pZGRsZSAoNiwgMTIpIGludGVydmFsIGNhcmVmdWxseSEnLFxuICAgIHhNYXg6IDE2LFxuICAgIHlNYXg6IDQwLFxuICAgIHhUaWNrU3RlcDogMixcbiAgICB5VGlja1N0ZXA6IDgsXG4gICAgcnVsZXM6IFtcbiAgICAgIHsgaWQ6ICdsMng0JywgdHlwZTogJ2xpbmVhcicsIG06IDIsIGI6IDQsIGxhYmVsOiAnZih4KSA9IDJ4ICsgNCcsIHRhZzogJ0xJTkVBUicgfSxcbiAgICAgIHsgaWQ6ICdjMjAnLCB0eXBlOiAnY29uc3RhbnQnLCBtOiAwLCBiOiAyMCwgbGFiZWw6ICdmKHgpID0gMjAnLCB0YWc6ICdTVEVQJyB9LFxuICAgICAgeyBpZDogJ2wzeG0xMCcsIHR5cGU6ICdsaW5lYXInLCBtOiAzLCBiOiAtMTAsIGxhYmVsOiAnZih4KSA9IDN4IC0gMTAnLCB0YWc6ICdMSU5FQVInIH0sXG4gICAgICB7IGlkOiAnbDJ4OCcsIHR5cGU6ICdsaW5lYXInLCBtOiAyLCBiOiA4LCBsYWJlbDogJ2YoeCkgPSAyeCArIDgnLCB0YWc6ICdMSU5FQVInIH0sXG4gICAgXSxcbiAgICB0YXJnZXRTcGVjczogW1xuICAgICAgeyBzdGFydDogMCwgZW5kOiA2LCBsZWZ0Q2xvc2VkOiB0cnVlLCByaWdodENsb3NlZDogdHJ1ZSwgcnVsZUlkOiAnbDJ4NCcsIGRlc2NyaXB0aW9uOiAnJDIva1doICsgJDQnIH0sXG4gICAgICB7IHN0YXJ0OiA2LCBlbmQ6IDEyLCBsZWZ0Q2xvc2VkOiBmYWxzZSwgcmlnaHRDbG9zZWQ6IGZhbHNlLCBydWxlSWQ6ICdjMjAnLCBkZXNjcmlwdGlvbjogJ0ZsYXQgJDIwJyB9LFxuICAgICAgeyBzdGFydDogMTIsIGVuZDogMTYsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiB0cnVlLCBydWxlSWQ6ICdsM3htMTAnLCBkZXNjcmlwdGlvbjogJyQzL2tXaCAtICQxMCcgfSxcbiAgICBdLFxuICAgIHRlc3RNZXRlcnM6IFsyLCA2LCA3LCAxMSwgMTIsIDE2XSxcbiAgICBpbml0aWFsSW50ZXJ2YWxzOiBbXG4gICAgICB7IHN0YXJ0OiAwLCBlbmQ6IDYsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiB0cnVlLCBydWxlSWQ6IG51bGwgfSxcbiAgICAgIHsgc3RhcnQ6IDYsIGVuZDogMTIsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiB0cnVlLCBydWxlSWQ6IG51bGwgfSxcbiAgICAgIHsgc3RhcnQ6IDEyLCBlbmQ6IDE2LCBsZWZ0Q2xvc2VkOiB0cnVlLCByaWdodENsb3NlZDogdHJ1ZSwgcnVsZUlkOiBudWxsIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIGNvZGU6ICdTSElGVCAwNicsXG4gICAgdGl0bGU6ICdNYXN0ZXIgU21hcnQtR3JpZCBUYXJpZmYnLFxuICAgIHN1YnRpdGxlOiAnRm91ciBhbHRlcm5hdGluZyBkb21haW4gYnJhY2tldHMgYWNyb3NzIHRoZSBmdWxsIDIwIGtXaCBidXMuJyxcbiAgICB4TWF4OiAyMCxcbiAgICB5TWF4OiA0MCxcbiAgICB4VGlja1N0ZXA6IDIsXG4gICAgeVRpY2tTdGVwOiA4LFxuICAgIHJ1bGVzOiBbXG4gICAgICB7IGlkOiAnYzgnLCB0eXBlOiAnY29uc3RhbnQnLCBtOiAwLCBiOiA4LCBsYWJlbDogJ2YoeCkgPSA4JywgdGFnOiAnU1RFUCcgfSxcbiAgICAgIHsgaWQ6ICdsMngnLCB0eXBlOiAnbGluZWFyJywgbTogMiwgYjogMCwgbGFiZWw6ICdmKHgpID0gMngnLCB0YWc6ICdMSU5FQVInIH0sXG4gICAgICB7IGlkOiAnbHgxNCcsIHR5cGU6ICdsaW5lYXInLCBtOiAxLCBiOiAxNCwgbGFiZWw6ICdmKHgpID0geCArIDE0JywgdGFnOiAnTElORUFSJyB9LFxuICAgICAgeyBpZDogJ2MzNicsIHR5cGU6ICdjb25zdGFudCcsIG06IDAsIGI6IDM2LCBsYWJlbDogJ2YoeCkgPSAzNicsIHRhZzogJ1NURVAnIH0sXG4gICAgICB7IGlkOiAnYzI0JywgdHlwZTogJ2NvbnN0YW50JywgbTogMCwgYjogMjQsIGxhYmVsOiAnZih4KSA9IDI0JywgdGFnOiAnU1RFUCcgfSxcbiAgICBdLFxuICAgIHRhcmdldFNwZWNzOiBbXG4gICAgICB7IHN0YXJ0OiAwLCBlbmQ6IDUsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiBmYWxzZSwgcnVsZUlkOiAnYzgnLCBkZXNjcmlwdGlvbjogJ0ZsYXQgJDgnIH0sXG4gICAgICB7IHN0YXJ0OiA1LCBlbmQ6IDEwLCBsZWZ0Q2xvc2VkOiB0cnVlLCByaWdodENsb3NlZDogdHJ1ZSwgcnVsZUlkOiAnbDJ4JywgZGVzY3JpcHRpb246ICckMi9rV2gnIH0sXG4gICAgICB7IHN0YXJ0OiAxMCwgZW5kOiAxNSwgbGVmdENsb3NlZDogZmFsc2UsIHJpZ2h0Q2xvc2VkOiBmYWxzZSwgcnVsZUlkOiAnbHgxNCcsIGRlc2NyaXB0aW9uOiAnJDEva1doICsgJDE0JyB9LFxuICAgICAgeyBzdGFydDogMTUsIGVuZDogMjAsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiB0cnVlLCBydWxlSWQ6ICdjMzYnLCBkZXNjcmlwdGlvbjogJ0ZsYXQgJDM2JyB9LFxuICAgIF0sXG4gICAgdGVzdE1ldGVyczogWzAsIDUsIDEwLCAxMiwgMTUsIDIwXSxcbiAgICBpbml0aWFsSW50ZXJ2YWxzOiBbXG4gICAgICB7IHN0YXJ0OiAwLCBlbmQ6IDEwLCBsZWZ0Q2xvc2VkOiB0cnVlLCByaWdodENsb3NlZDogZmFsc2UsIHJ1bGVJZDogbnVsbCB9LFxuICAgICAgeyBzdGFydDogMTAsIGVuZDogMjAsIGxlZnRDbG9zZWQ6IHRydWUsIHJpZ2h0Q2xvc2VkOiB0cnVlLCBydWxlSWQ6IG51bGwgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQge1xuICBldmFsUnVsZSxcbiAgZm9ybWF0RG9tYWluLFxuICBnZXRSdWxlQnlJZCxcbn0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHR5cGUge1xuICBCb2FyZFZhbGlkYXRpb24sXG4gIERvbWFpbkludGVydmFsLFxuICBMZXZlbENvbmZpZyxcbiAgTWV0ZXJUZXN0UmVzdWx0LFxuICBSZWN0LFxuICBTcGFya1BhcnRpY2xlLFxuICBUYXJpZmZSdWxlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBFbmRwb2ludEhpdCB7XG4gIGludGVydmFsSWQ6IHN0cmluZztcbiAgc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JztcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEJvdW5kYXJ5SGFuZGxlSGl0IHtcbiAgbGVmdEludGVydmFsSWQ6IHN0cmluZztcbiAgcmlnaHRJbnRlcnZhbElkOiBzdHJpbmc7XG4gIHhWYWw6IG51bWJlcjtcbiAgcmVjdDogUmVjdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBJbnRlcnZhbFBhbmVsSGl0IHtcbiAgaW50ZXJ2YWxJZDogc3RyaW5nO1xuICByZWN0OiBSZWN0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJ1bGVDYXJkSGl0IHtcbiAgcnVsZTogVGFyaWZmUnVsZTtcbiAgcmVjdDogUmVjdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaGlmdFBpbGxIaXQge1xuICBzaGlmdEluZGV4OiBudW1iZXI7XG4gIHJlY3Q6IFJlY3Q7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQm9hcmRMYXlvdXQge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgaGVhZGVyUmVjdDogUmVjdDtcbiAgc2hpZnRQaWxsczogU2hpZnRQaWxsSGl0W107XG4gIHJlc2V0QnRuOiBSZWN0O1xuICBoZWxwQnRuOiBSZWN0O1xuICBtdXRlQnRuOiBSZWN0O1xuICBsZWZ0Q29sOiBSZWN0O1xuICByaWdodENvbDogUmVjdDtcbiAgc2NvcGVSZWN0OiBSZWN0O1xuICBwbG90UmVjdDogUmVjdDtcbiAgc3dpdGNoYm9hcmRSZWN0OiBSZWN0O1xuICBzcGxpdEJ0bjogUmVjdDtcbiAgbWVyZ2VCdG46IFJlY3Q7XG4gIGludGVydmFsUGFuZWxzOiBJbnRlcnZhbFBhbmVsSGl0W107XG4gIGVuZHBvaW50UmluZ3M6IEVuZHBvaW50SGl0W107XG4gIGJvdW5kYXJ5SGFuZGxlczogQm91bmRhcnlIYW5kbGVIaXRbXTtcbiAgYmFua1JlY3Q6IFJlY3Q7XG4gIHJ1bGVDYXJkczogUnVsZUNhcmRIaXRbXTtcbiAgY2xpcGJvYXJkUmVjdDogUmVjdDtcbiAgbWV0ZXJQYW5lbFJlY3Q6IFJlY3Q7XG4gIGRpYWxDZW50ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlciB9O1xuICBydW5CdG46IFJlY3Q7XG4gIHhUb1B4OiAoeFZhbDogbnVtYmVyKSA9PiBudW1iZXI7XG4gIHlUb1B4OiAoeVZhbDogbnVtYmVyKSA9PiBudW1iZXI7XG4gIHB4VG9YOiAocHg6IG51bWJlcikgPT4gbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlclN0YXRlIHtcbiAgbGV2ZWw6IExldmVsQ29uZmlnO1xuICBzaGlmdEluZGV4OiBudW1iZXI7XG4gIHVubG9ja2VkU2hpZnQ6IG51bWJlcjtcbiAgY2xlYXJlZFNoaWZ0czogbnVtYmVyW107XG4gIHNjb3JlOiBudW1iZXI7XG4gIGludGVydmFsczogRG9tYWluSW50ZXJ2YWxbXTtcbiAgc2VsZWN0ZWRJbnRlcnZhbElkOiBzdHJpbmcgfCBudWxsO1xuICB2YWxpZGF0aW9uOiBCb2FyZFZhbGlkYXRpb247XG4gIG1ldGVyUmVzdWx0czogTWV0ZXJUZXN0UmVzdWx0W107XG4gIGFjdGl2ZU1ldGVySWR4OiBudW1iZXI7XG4gIHByb2JlWDogbnVtYmVyO1xuICBwcm9iZVByb2dyZXNzOiBudW1iZXI7XG4gIGlzVGVzdGluZzogYm9vbGVhbjtcbiAgbmVlZGxlVmFsdWU6IG51bWJlcjtcbiAgc3RhdHVzQmFubmVyOiB7IHRleHQ6IHN0cmluZzsgdG9uZTogJ2luZm8nIHwgJ29rJyB8ICd3YXJuJyB8ICdlcnJvcicgfTtcbiAgZHJhZ2dpbmdCb3VuZGFyeTogeyBsZWZ0SWQ6IHN0cmluZzsgcmlnaHRJZDogc3RyaW5nOyBjdXJyZW50WDogbnVtYmVyIH0gfCBudWxsO1xuICBkcmFnZ2luZ1J1bGU6IHsgcnVsZTogVGFyaWZmUnVsZTsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGhvdmVySW50ZXJ2YWxJZDogc3RyaW5nIHwgbnVsbCB9IHwgbnVsbDtcbiAgc3BhcmtzOiBTcGFya1BhcnRpY2xlW107XG4gIHRpbWU6IG51bWJlcjtcbiAgaXNNdXRlZDogYm9vbGVhbjtcbiAgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTGF5b3V0KFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgbGV2ZWw6IExldmVsQ29uZmlnLFxuICBpbnRlcnZhbHM6IERvbWFpbkludGVydmFsW10sXG4gIHNoaWZ0Q291bnQ6IG51bWJlclxuKTogQm9hcmRMYXlvdXQge1xuICBjb25zdCBjb21wYWN0ID0gaCA8IDUwMCB8fCB3IDwgODYwO1xuICBjb25zdCBwYWQgPSBjb21wYWN0ID8gOCA6IDE0O1xuICBjb25zdCBoZWFkZXJIID0gY29tcGFjdCA/IDM4IDogNDg7XG5cbiAgY29uc3QgaGVhZGVyUmVjdDogUmVjdCA9IHsgeDogcGFkLCB5OiBwYWQgKiAwLjcsIHc6IHcgLSBwYWQgKiAyLCBoOiBoZWFkZXJIIH07XG5cbiAgLy8gSGVhZGVyIHJpZ2h0LXNpZGUgYnV0dG9ucyAoTXV0ZSwgSGVscCwgUmVzZXQpXG4gIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gMjggOiAzNDtcbiAgY29uc3QgYnRuWSA9IGhlYWRlclJlY3QueSArIChoZWFkZXJSZWN0LmggLSBidG5IKSAvIDI7XG4gIGNvbnN0IG11dGVXID0gY29tcGFjdCA/IDU4IDogNzQ7XG4gIGNvbnN0IGhlbHBXID0gY29tcGFjdCA/IDMyIDogMzg7XG4gIGNvbnN0IHJlc2V0VyA9IGNvbXBhY3QgPyA1OCA6IDc0O1xuICBjb25zdCBidG5HYXAgPSA2O1xuXG4gIGNvbnN0IG11dGVCdG46IFJlY3QgPSB7IHg6IGhlYWRlclJlY3QueCArIGhlYWRlclJlY3QudyAtIG11dGVXLCB5OiBidG5ZLCB3OiBtdXRlVywgaDogYnRuSCB9O1xuICBjb25zdCBoZWxwQnRuOiBSZWN0ID0geyB4OiBtdXRlQnRuLnggLSBidG5HYXAgLSBoZWxwVywgeTogYnRuWSwgdzogaGVscFcsIGg6IGJ0bkggfTtcbiAgY29uc3QgcmVzZXRCdG46IFJlY3QgPSB7IHg6IGhlbHBCdG4ueCAtIGJ0bkdhcCAtIHJlc2V0VywgeTogYnRuWSwgdzogcmVzZXRXLCBoOiBidG5IIH07XG5cbiAgLy8gU2hpZnQgc2VsZWN0b3IgcGlsbHMgY2VudGVyZWQtaXNoIGluIGhlYWRlclxuICBjb25zdCBwaWxsVyA9IGNvbXBhY3QgPyAyNiA6IDMyO1xuICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyAyNCA6IDI4O1xuICBjb25zdCBwaWxsR2FwID0gNDtcbiAgY29uc3QgcGlsbHNUb3RhbFcgPSBzaGlmdENvdW50ICogcGlsbFcgKyAoc2hpZnRDb3VudCAtIDEpICogcGlsbEdhcDtcbiAgY29uc3QgcGlsbHNTdGFydFggPSBNYXRoLm1heChcbiAgICBoZWFkZXJSZWN0LnggKyAoY29tcGFjdCA/IDE3NSA6IDI1MCksXG4gICAgTWF0aC5taW4ocmVzZXRCdG4ueCAtIHBpbGxzVG90YWxXIC0gKGNvbXBhY3QgPyA5MCA6IDE0MCksIGhlYWRlclJlY3QueCArIGhlYWRlclJlY3QudyAqIDAuNDQgLSBwaWxsc1RvdGFsVyAvIDIpXG4gICk7XG4gIGNvbnN0IHNoaWZ0UGlsbHM6IFNoaWZ0UGlsbEhpdFtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc2hpZnRDb3VudDsgaSsrKSB7XG4gICAgc2hpZnRQaWxscy5wdXNoKHtcbiAgICAgIHNoaWZ0SW5kZXg6IGksXG4gICAgICByZWN0OiB7XG4gICAgICAgIHg6IHBpbGxzU3RhcnRYICsgaSAqIChwaWxsVyArIHBpbGxHYXApLFxuICAgICAgICB5OiBoZWFkZXJSZWN0LnkgKyAoaGVhZGVyUmVjdC5oIC0gcGlsbEgpIC8gMixcbiAgICAgICAgdzogcGlsbFcsXG4gICAgICAgIGg6IHBpbGxILFxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIE1haW4gdHdvLWNvbHVtbiBib2R5XG4gIGNvbnN0IGJvZHlZID0gaGVhZGVyUmVjdC55ICsgaGVhZGVyUmVjdC5oICsgKGNvbXBhY3QgPyA2IDogMTApO1xuICBjb25zdCBib2R5SCA9IE1hdGgubWF4KDIwMCwgaCAtIGJvZHlZIC0gcGFkKTtcbiAgY29uc3QgY29sR2FwID0gY29tcGFjdCA/IDggOiAxNDtcbiAgY29uc3QgcmlnaHRXID0gTWF0aC5tYXgoY29tcGFjdCA/IDIyNSA6IDI4NSwgTWF0aC5taW4oMzcwLCBNYXRoLnJvdW5kKCh3IC0gcGFkICogMikgKiAwLjMwKSkpO1xuICBjb25zdCBsZWZ0VyA9IE1hdGgubWF4KDMwMCwgdyAtIHBhZCAqIDIgLSByaWdodFcgLSBjb2xHYXApO1xuXG4gIGNvbnN0IGxlZnRDb2w6IFJlY3QgPSB7IHg6IHBhZCwgeTogYm9keVksIHc6IGxlZnRXLCBoOiBib2R5SCB9O1xuICBjb25zdCByaWdodENvbDogUmVjdCA9IHsgeDogbGVmdENvbC54ICsgbGVmdENvbC53ICsgY29sR2FwLCB5OiBib2R5WSwgdzogcmlnaHRXLCBoOiBib2R5SCB9O1xuXG4gIC8vIExlZnQgY29sdW1uIHZlcnRpY2FsIHNwbGl0OiBPc2NpbGxvc2NvcGUgKDQ4JSksIFN3aXRjaGJvYXJkICgyOSUpLCBSdWxlIEJhbmsgKDIzJSlcbiAgY29uc3Qgcm93R2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgY29uc3QgYmFua0ggPSBNYXRoLm1heChjb21wYWN0ID8gNjIgOiA4NCwgTWF0aC5taW4oMTEyLCBNYXRoLnJvdW5kKGJvZHlIICogMC4yMCkpKTtcbiAgY29uc3Qgc3dpdGNoSCA9IE1hdGgubWF4KGNvbXBhY3QgPyA5MiA6IDEyNiwgTWF0aC5taW4oMTY4LCBNYXRoLnJvdW5kKGJvZHlIICogMC4zMCkpKTtcbiAgY29uc3Qgc2NvcGVIID0gTWF0aC5tYXgoMTEwLCBib2R5SCAtIGJhbmtIIC0gc3dpdGNoSCAtIHJvd0dhcCAqIDIpO1xuXG4gIGNvbnN0IHNjb3BlUmVjdDogUmVjdCA9IHsgeDogbGVmdENvbC54LCB5OiBsZWZ0Q29sLnksIHc6IGxlZnRDb2wudywgaDogc2NvcGVIIH07XG4gIGNvbnN0IHN3aXRjaGJvYXJkUmVjdDogUmVjdCA9IHsgeDogbGVmdENvbC54LCB5OiBzY29wZVJlY3QueSArIHNjb3BlUmVjdC5oICsgcm93R2FwLCB3OiBsZWZ0Q29sLncsIGg6IHN3aXRjaEggfTtcbiAgY29uc3QgYmFua1JlY3Q6IFJlY3QgPSB7IHg6IGxlZnRDb2wueCwgeTogc3dpdGNoYm9hcmRSZWN0LnkgKyBzd2l0Y2hib2FyZFJlY3QuaCArIHJvd0dhcCwgdzogbGVmdENvbC53LCBoOiBiYW5rSCB9O1xuXG4gIC8vIFBsb3QgYXJlYSBpbnNpZGUgb3NjaWxsb3Njb3BlIChzaGFyZWQgeC1heGlzIGFsaWdubWVudCB3aXRoIHN3aXRjaGJvYXJkISlcbiAgY29uc3QgcGxvdFBhZEwgPSBjb21wYWN0ID8gMzggOiA0ODtcbiAgY29uc3QgcGxvdFBhZFIgPSBjb21wYWN0ID8gMTYgOiAyNDtcbiAgY29uc3QgcGxvdFBhZFQgPSBjb21wYWN0ID8gMjIgOiAyODtcbiAgY29uc3QgcGxvdFBhZEIgPSBjb21wYWN0ID8gMjIgOiAyODtcbiAgY29uc3QgcGxvdFJlY3Q6IFJlY3QgPSB7XG4gICAgeDogc2NvcGVSZWN0LnggKyBwbG90UGFkTCxcbiAgICB5OiBzY29wZVJlY3QueSArIHBsb3RQYWRULFxuICAgIHc6IE1hdGgubWF4KDEyMCwgc2NvcGVSZWN0LncgLSBwbG90UGFkTCAtIHBsb3RQYWRSKSxcbiAgICBoOiBNYXRoLm1heCg2MCwgc2NvcGVSZWN0LmggLSBwbG90UGFkVCAtIHBsb3RQYWRCKSxcbiAgfTtcblxuICBjb25zdCB4VG9QeCA9ICh4VmFsOiBudW1iZXIpOiBudW1iZXIgPT4gcGxvdFJlY3QueCArICh4VmFsIC8gbGV2ZWwueE1heCkgKiBwbG90UmVjdC53O1xuICBjb25zdCB5VG9QeCA9ICh5VmFsOiBudW1iZXIpOiBudW1iZXIgPT4gcGxvdFJlY3QueSArIHBsb3RSZWN0LmggLSAoeVZhbCAvIGxldmVsLnlNYXgpICogcGxvdFJlY3QuaDtcbiAgY29uc3QgcHhUb1ggPSAocHg6IG51bWJlcik6IG51bWJlciA9PiAoKHB4IC0gcGxvdFJlY3QueCkgLyBwbG90UmVjdC53KSAqIGxldmVsLnhNYXg7XG5cbiAgLy8gU3dpdGNoYm9hcmQgdG9vbGJhciBidXR0b25zICgrIFNQTElUIC8gLSBNRVJHRSlcbiAgY29uc3Qgc2JCdG5IID0gY29tcGFjdCA/IDIyIDogMjY7XG4gIGNvbnN0IHNiQnRuVyA9IGNvbXBhY3QgPyA2OCA6IDgyO1xuICBjb25zdCBzYlRvcFkgPSBzd2l0Y2hib2FyZFJlY3QueSArIChjb21wYWN0ID8gNCA6IDYpO1xuICBjb25zdCBtZXJnZUJ0bjogUmVjdCA9IHtcbiAgICB4OiBzd2l0Y2hib2FyZFJlY3QueCArIHN3aXRjaGJvYXJkUmVjdC53IC0gc2JCdG5XIC0gOCxcbiAgICB5OiBzYlRvcFksXG4gICAgdzogc2JCdG5XLFxuICAgIGg6IHNiQnRuSCxcbiAgfTtcbiAgY29uc3Qgc3BsaXRCdG46IFJlY3QgPSB7XG4gICAgeDogbWVyZ2VCdG4ueCAtIDYgLSBzYkJ0blcsXG4gICAgeTogc2JUb3BZLFxuICAgIHc6IHNiQnRuVyxcbiAgICBoOiBzYkJ0bkgsXG4gIH07XG5cbiAgLy8gSW50ZXJ2YWwgcGFuZWxzIGFsaWduZWQgdG8gcGxvdFJlY3QueCAuLiBwbG90UmVjdC54ICsgcGxvdFJlY3Qud1xuICBjb25zdCBwYW5lbFRvcFkgPSBzYlRvcFkgKyBzYkJ0bkggKyAoY29tcGFjdCA/IDYgOiA4KTtcbiAgY29uc3QgcGFuZWxIID0gTWF0aC5tYXgoNDgsIHN3aXRjaGJvYXJkUmVjdC55ICsgc3dpdGNoYm9hcmRSZWN0LmggLSBwYW5lbFRvcFkgLSAoY29tcGFjdCA/IDE0IDogMTgpKTtcbiAgY29uc3Qgc29ydGVkID0gWy4uLmludGVydmFsc10uc29ydCgoYSwgYikgPT4gYS5zdGFydCAtIGIuc3RhcnQpO1xuXG4gIGNvbnN0IGludGVydmFsUGFuZWxzOiBJbnRlcnZhbFBhbmVsSGl0W10gPSBbXTtcbiAgY29uc3QgZW5kcG9pbnRSaW5nczogRW5kcG9pbnRIaXRbXSA9IFtdO1xuICBjb25zdCBib3VuZGFyeUhhbmRsZXM6IEJvdW5kYXJ5SGFuZGxlSGl0W10gPSBbXTtcbiAgY29uc3QgcmluZ1IgPSBjb21wYWN0ID8gMTEgOiAxNDtcblxuICBmb3IgKGNvbnN0IGl2IG9mIHNvcnRlZCkge1xuICAgIGNvbnN0IHgxID0geFRvUHgoaXYuc3RhcnQpO1xuICAgIGNvbnN0IHgyID0geFRvUHgoaXYuZW5kKTtcbiAgICBjb25zdCBpbnNldCA9IDM7XG4gICAgY29uc3QgcmVjdDogUmVjdCA9IHtcbiAgICAgIHg6IHgxICsgaW5zZXQsXG4gICAgICB5OiBwYW5lbFRvcFksXG4gICAgICB3OiBNYXRoLm1heCgyNCwgeDIgLSB4MSAtIGluc2V0ICogMiksXG4gICAgICBoOiBwYW5lbEgsXG4gICAgfTtcbiAgICBpbnRlcnZhbFBhbmVscy5wdXNoKHsgaW50ZXJ2YWxJZDogaXYuaWQsIHJlY3QgfSk7XG5cbiAgICBjb25zdCByaW5nWSA9IHJlY3QueSArIHJlY3QuaCAqIDAuNTI7XG4gICAgY29uc3QgcmluZ0luc2V0ID0gTWF0aC5taW4ocmluZ1IgKyA1LCByZWN0LncgKiAwLjIyKTtcbiAgICBlbmRwb2ludFJpbmdzLnB1c2goe1xuICAgICAgaW50ZXJ2YWxJZDogaXYuaWQsXG4gICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICBjeDogcmVjdC54ICsgcmluZ0luc2V0LFxuICAgICAgY3k6IHJpbmdZLFxuICAgICAgcjogcmluZ1IsXG4gICAgfSk7XG4gICAgZW5kcG9pbnRSaW5ncy5wdXNoKHtcbiAgICAgIGludGVydmFsSWQ6IGl2LmlkLFxuICAgICAgc2lkZTogJ3JpZ2h0JyxcbiAgICAgIGN4OiByZWN0LnggKyByZWN0LncgLSByaW5nSW5zZXQsXG4gICAgICBjeTogcmluZ1ksXG4gICAgICByOiByaW5nUixcbiAgICB9KTtcbiAgfVxuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc29ydGVkLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGNvbnN0IGxlZnQgPSBzb3J0ZWRbaV07XG4gICAgY29uc3QgcmlnaHQgPSBzb3J0ZWRbaSArIDFdO1xuICAgIGlmIChsZWZ0LmVuZCA9PT0gcmlnaHQuc3RhcnQpIHtcbiAgICAgIGNvbnN0IGh4ID0geFRvUHgobGVmdC5lbmQpO1xuICAgICAgYm91bmRhcnlIYW5kbGVzLnB1c2goe1xuICAgICAgICBsZWZ0SW50ZXJ2YWxJZDogbGVmdC5pZCxcbiAgICAgICAgcmlnaHRJbnRlcnZhbElkOiByaWdodC5pZCxcbiAgICAgICAgeFZhbDogbGVmdC5lbmQsXG4gICAgICAgIHJlY3Q6IHtcbiAgICAgICAgICB4OiBoeCAtIDEyLFxuICAgICAgICAgIHk6IHBhbmVsVG9wWSAtIDYsXG4gICAgICAgICAgdzogMjQsXG4gICAgICAgICAgaDogcGFuZWxIICsgMTYsXG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyBSdWxlIG1vZHVsZSBjYXJkcyBpbnNpZGUgYmFua1JlY3RcbiAgY29uc3QgcnVsZUNhcmRzOiBSdWxlQ2FyZEhpdFtdID0gW107XG4gIGNvbnN0IHJ1bGVDb3VudCA9IGxldmVsLnJ1bGVzLmxlbmd0aDtcbiAgY29uc3QgY2FyZEdhcCA9IGNvbXBhY3QgPyA2IDogMTA7XG4gIGNvbnN0IGJhbmtJbm5lclkgPSBiYW5rUmVjdC55ICsgKGNvbXBhY3QgPyAxOCA6IDI0KTtcbiAgY29uc3QgYmFua0lubmVySCA9IE1hdGgubWF4KDM2LCBiYW5rUmVjdC55ICsgYmFua1JlY3QuaCAtIGJhbmtJbm5lclkgLSAoY29tcGFjdCA/IDYgOiA4KSk7XG4gIGNvbnN0IGJhbmtJbm5lclcgPSBiYW5rUmVjdC53IC0gMTY7XG4gIGNvbnN0IGNhcmRXID0gKGJhbmtJbm5lclcgLSBjYXJkR2FwICogKHJ1bGVDb3VudCAtIDEpKSAvIE1hdGgubWF4KDEsIHJ1bGVDb3VudCk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcnVsZUNvdW50OyBpKyspIHtcbiAgICBydWxlQ2FyZHMucHVzaCh7XG4gICAgICBydWxlOiBsZXZlbC5ydWxlc1tpXSxcbiAgICAgIHJlY3Q6IHtcbiAgICAgICAgeDogYmFua1JlY3QueCArIDggKyBpICogKGNhcmRXICsgY2FyZEdhcCksXG4gICAgICAgIHk6IGJhbmtJbm5lclksXG4gICAgICAgIHc6IGNhcmRXLFxuICAgICAgICBoOiBiYW5rSW5uZXJILFxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIFJpZ2h0IGNvbHVtbjogRGlzcGF0Y2ggQ2xpcGJvYXJkICh0b3AgfjQ0JSksIEFuYWxvZyBNZXRlciArIFF1ZXVlICsgUnVuIEJ1dHRvbiAoYm90dG9tIH41NiUpXG4gIGNvbnN0IGNsaXBIID0gTWF0aC5tYXgoY29tcGFjdCA/IDEyMCA6IDE3NSwgTWF0aC5yb3VuZChib2R5SCAqIDAuNDQpKTtcbiAgY29uc3QgY2xpcGJvYXJkUmVjdDogUmVjdCA9IHsgeDogcmlnaHRDb2wueCwgeTogcmlnaHRDb2wueSwgdzogcmlnaHRDb2wudywgaDogY2xpcEggfTtcbiAgY29uc3QgbWV0ZXJQYW5lbFJlY3Q6IFJlY3QgPSB7XG4gICAgeDogcmlnaHRDb2wueCxcbiAgICB5OiBjbGlwYm9hcmRSZWN0LnkgKyBjbGlwYm9hcmRSZWN0LmggKyByb3dHYXAsXG4gICAgdzogcmlnaHRDb2wudyxcbiAgICBoOiBNYXRoLm1heCgxMjAsIGJvZHlIIC0gY2xpcEggLSByb3dHYXApLFxuICB9O1xuXG4gIGNvbnN0IHJ1bkJ0bkggPSBjb21wYWN0ID8gMzggOiA0ODtcbiAgY29uc3QgcnVuQnRuOiBSZWN0ID0ge1xuICAgIHg6IG1ldGVyUGFuZWxSZWN0LnggKyAxMixcbiAgICB5OiBtZXRlclBhbmVsUmVjdC55ICsgbWV0ZXJQYW5lbFJlY3QuaCAtIHJ1bkJ0bkggLSAxMCxcbiAgICB3OiBtZXRlclBhbmVsUmVjdC53IC0gMjQsXG4gICAgaDogcnVuQnRuSCxcbiAgfTtcblxuICBjb25zdCBkaWFsUiA9IE1hdGgubWF4KDI4LCBNYXRoLm1pbihjb21wYWN0ID8gNDIgOiA1OCwgKG1ldGVyUGFuZWxSZWN0LmggLSBydW5CdG5IIC0gNzYpICogMC41NikpO1xuICBjb25zdCBkaWFsQ2VudGVyID0ge1xuICAgIHg6IG1ldGVyUGFuZWxSZWN0LnggKyBtZXRlclBhbmVsUmVjdC53ICogMC41LFxuICAgIHk6IG1ldGVyUGFuZWxSZWN0LnkgKyAoY29tcGFjdCA/IDI2IDogMzQpICsgZGlhbFIgKiAwLjg4LFxuICAgIHI6IGRpYWxSLFxuICB9O1xuXG4gIHJldHVybiB7XG4gICAgdyxcbiAgICBoLFxuICAgIGNvbXBhY3QsXG4gICAgaGVhZGVyUmVjdCxcbiAgICBzaGlmdFBpbGxzLFxuICAgIHJlc2V0QnRuLFxuICAgIGhlbHBCdG4sXG4gICAgbXV0ZUJ0bixcbiAgICBsZWZ0Q29sLFxuICAgIHJpZ2h0Q29sLFxuICAgIHNjb3BlUmVjdCxcbiAgICBwbG90UmVjdCxcbiAgICBzd2l0Y2hib2FyZFJlY3QsXG4gICAgc3BsaXRCdG4sXG4gICAgbWVyZ2VCdG4sXG4gICAgaW50ZXJ2YWxQYW5lbHMsXG4gICAgZW5kcG9pbnRSaW5ncyxcbiAgICBib3VuZGFyeUhhbmRsZXMsXG4gICAgYmFua1JlY3QsXG4gICAgcnVsZUNhcmRzLFxuICAgIGNsaXBib2FyZFJlY3QsXG4gICAgbWV0ZXJQYW5lbFJlY3QsXG4gICAgZGlhbENlbnRlcixcbiAgICBydW5CdG4sXG4gICAgeFRvUHgsXG4gICAgeVRvUHgsXG4gICAgcHhUb1gsXG4gIH07XG59XG5cbmZ1bmN0aW9uIHJvdW5kUmVjdFBhdGgoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHI6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IHJhZCA9IE1hdGgubWluKHIsIHcgLyAyLCBoIC8gMik7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyh4ICsgcmFkLCB5KTtcbiAgY3R4LmxpbmVUbyh4ICsgdyAtIHJhZCwgeSk7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHJhZCk7XG4gIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcmFkKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHJhZCwgeSArIGgpO1xuICBjdHgubGluZVRvKHggKyByYWQsIHkgKyBoKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcmFkKTtcbiAgY3R4LmxpbmVUbyh4LCB5ICsgcmFkKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHJhZCwgeSk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbn1cblxuZnVuY3Rpb24gZHJhd1NjcmV3KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCByID0gNCk6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3ggLSByICogMC4zLCBjeSAtIHIgKiAwLjMsIDAuNSwgY3gsIGN5LCByKTtcbiAgZy5hZGRDb2xvclN0b3AoMCwgJyNlOGI5NzQnKTtcbiAgZy5hZGRDb2xvclN0b3AoMSwgJyM3YzUyMjAnKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjMmQxZDBjJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY3ggLSByICogMC42NSwgY3kgLSByICogMC4yKTtcbiAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjY1LCBjeSArIHIgKiAwLjIpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzMCwxOCw2LDAuNzUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3UGFuZWxGcmFtZShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHJlY3Q6IFJlY3QsXG4gIGZpbGw6IHN0cmluZyxcbiAgc3Ryb2tlID0gJyM0NzU0NWMnLFxuICByYWRpdXMgPSA4XG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgcm91bmRSZWN0UGF0aChjdHgsIHJlY3QueCwgcmVjdC55LCByZWN0LncsIHJlY3QuaCwgcmFkaXVzKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGZpbGw7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFN1YnRsZSB0b3AgYmV2ZWwgaGlnaGxpZ2h0XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhyZWN0LnggKyByYWRpdXMsIHJlY3QueSArIDEpO1xuICBjdHgubGluZVRvKHJlY3QueCArIHJlY3QudyAtIHJhZGl1cywgcmVjdC55ICsgMSk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjM2LCAxOTgsIDAuMSknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyR2FtZShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGxheW91dDogQm9hcmRMYXlvdXQsXG4gIHN0YXRlOiBSZW5kZXJTdGF0ZVxuKTogdm9pZCB7XG4gIGNvbnN0IHsgdywgaCwgY29tcGFjdCB9ID0gbGF5b3V0O1xuXG4gIC8vIDEuIEJydXNoZWQgc2xhdGUvYmFrZWxpdGUgYmFja2dyb3VuZFxuICBjdHguZmlsbFN0eWxlID0gJyMxNTE5MWMnO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgaWYgKHN0YXRlLmJnSW1hZ2UgJiYgc3RhdGUuYmdJbWFnZS5jb21wbGV0ZSAmJiBzdGF0ZS5iZ0ltYWdlLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNDI7XG4gICAgY29uc3QgaW1nUmF0aW8gPSBzdGF0ZS5iZ0ltYWdlLm5hdHVyYWxXaWR0aCAvIHN0YXRlLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICBjb25zdCB2aWV3UmF0aW8gPSB3IC8gaDtcbiAgICBsZXQgZHcgPSB3O1xuICAgIGxldCBkaCA9IGg7XG4gICAgbGV0IGR4ID0gMDtcbiAgICBsZXQgZHkgPSAwO1xuICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgZGggPSB3IC8gaW1nUmF0aW87XG4gICAgICBkeSA9IChoIC0gZGgpIC8gMjtcbiAgICB9IGVsc2Uge1xuICAgICAgZHcgPSBoICogaW1nUmF0aW87XG4gICAgICBkeCA9ICh3IC0gZHcpIC8gMjtcbiAgICB9XG4gICAgY3R4LmRyYXdJbWFnZShzdGF0ZS5iZ0ltYWdlLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIFN1YnRsZSB2aWduZXR0ZVxuICBjb25zdCB2aWcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNDUsIE1hdGgubWluKHcsIGgpICogMC4yNSwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjc4KTtcbiAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMCwgMjUsIDI4LCAwLjE1KScpO1xuICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDYsIDksIDExLCAwLjY4KScpO1xuICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgZHJhd0hlYWRlcihjdHgsIGxheW91dCwgc3RhdGUpO1xuICBkcmF3T3NjaWxsb3Njb3BlKGN0eCwgbGF5b3V0LCBzdGF0ZSk7XG4gIGRyYXdTd2l0Y2hib2FyZChjdHgsIGxheW91dCwgc3RhdGUpO1xuICBkcmF3UnVsZUJhbmsoY3R4LCBsYXlvdXQsIHN0YXRlKTtcbiAgZHJhd0NsaXBib2FyZChjdHgsIGxheW91dCwgc3RhdGUpO1xuICBkcmF3TWV0ZXJQYW5lbChjdHgsIGxheW91dCwgc3RhdGUpO1xuICBkcmF3U3BhcmtzKGN0eCwgc3RhdGUuc3BhcmtzKTtcblxuICAvLyBEcmFnZ2VkIHJ1bGUgY2FyZCBnaG9zdFxuICBpZiAoc3RhdGUuZHJhZ2dpbmdSdWxlKSB7XG4gICAgY29uc3QgeyBydWxlLCB4LCB5IH0gPSBzdGF0ZS5kcmFnZ2luZ1J1bGU7XG4gICAgY29uc3QgY3cgPSBjb21wYWN0ID8gMTEwIDogMTM2O1xuICAgIGNvbnN0IGNoID0gY29tcGFjdCA/IDQyIDogNTI7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjkyO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDI1NSwgMTgwLCA1OSwgMC41NSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgZHJhd1BhbmVsRnJhbWUoY3R4LCB7IHg6IHggLSBjdyAvIDIsIHk6IHkgLSBjaCAvIDIsIHc6IGN3LCBoOiBjaCB9LCAnIzI4MjExNCcsICcjZmZiNDNiJywgNik7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTVhZCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTR9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQocnVsZS5sYWJlbCwgeCwgeSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3SGVhZGVyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBsYXlvdXQ6IEJvYXJkTGF5b3V0LCBzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgY29uc3QgeyBoZWFkZXJSZWN0LCBjb21wYWN0LCBzaGlmdFBpbGxzLCByZXNldEJ0biwgaGVscEJ0biwgbXV0ZUJ0biB9ID0gbGF5b3V0O1xuICBkcmF3UGFuZWxGcmFtZShjdHgsIGhlYWRlclJlY3QsICdyZ2JhKDI2LCAzMiwgMzYsIDAuOTQpJywgJyM1NDQ2MzQnLCA3KTtcblxuICAvLyBUaXRsZSBlbWJsZW1cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjZmZiNDNiJztcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDE1IDogMjB9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgY3R4LmZpbGxUZXh0KCdUQVJJRkYgU1dJVENIQk9BUkQnLCBoZWFkZXJSZWN0LnggKyAxNCwgaGVhZGVyUmVjdC55ICsgaGVhZGVyUmVjdC5oICogMC41KTtcblxuICAvLyBTaGlmdCBwaWxsc1xuICBmb3IgKGNvbnN0IHBpbGwgb2Ygc2hpZnRQaWxscykge1xuICAgIGNvbnN0IGlzQ3VycmVudCA9IHBpbGwuc2hpZnRJbmRleCA9PT0gc3RhdGUuc2hpZnRJbmRleDtcbiAgICBjb25zdCBpc0NsZWFyZWQgPSBzdGF0ZS5jbGVhcmVkU2hpZnRzLmluY2x1ZGVzKHBpbGwuc2hpZnRJbmRleCk7XG4gICAgY29uc3QgaXNVbmxvY2tlZCA9IHBpbGwuc2hpZnRJbmRleCA8PSBzdGF0ZS51bmxvY2tlZFNoaWZ0O1xuICAgIGNvbnN0IGJnID0gaXNDdXJyZW50XG4gICAgICA/ICcjZmZiNDNiJ1xuICAgICAgOiBpc0NsZWFyZWRcbiAgICAgICAgPyAnIzFkM2IyYidcbiAgICAgICAgOiBpc1VubG9ja2VkXG4gICAgICAgICAgPyAnIzI0MmQzMydcbiAgICAgICAgICA6ICcjMTcxYzIwJztcbiAgICBjb25zdCBib3JkZXIgPSBpc0N1cnJlbnQgPyAnI2ZmZTVhZCcgOiBpc0NsZWFyZWQgPyAnIzRhZGU4MCcgOiBpc1VubG9ja2VkID8gJyM1ZDZjNzUnIDogJyMzMDM5NDAnO1xuXG4gICAgZHJhd1BhbmVsRnJhbWUoY3R4LCBwaWxsLnJlY3QsIGJnLCBib3JkZXIsIDUpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc0N1cnJlbnQgPyAnIzE1MTIwZCcgOiBpc0NsZWFyZWQgPyAnIzliZjBiOCcgOiBpc1VubG9ja2VkID8gJyNkZmQ3YzInIDogJyM1ZTY4NmUnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3BpbGwuc2hpZnRJbmRleCArIDF9YCwgcGlsbC5yZWN0LnggKyBwaWxsLnJlY3QudyAvIDIsIHBpbGwucmVjdC55ICsgcGlsbC5yZWN0LmggLyAyICsgMC41KTtcbiAgfVxuXG4gIC8vIFNjb3JlIHJlYWRvdXQgdG8gbGVmdCBvZiBSZXNldCBidXR0b25cbiAgY29uc3Qgc2NvcmVYID0gcmVzZXRCdG4ueCAtIDE0O1xuICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOWRiNGE4JztcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEwIDogMTF9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC5maWxsVGV4dCgnU0NPUkUnLCBzY29yZVgsIGhlYWRlclJlY3QueSArIGhlYWRlclJlY3QuaCAqIDAuMyk7XG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZmYjQzYic7XG4gIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMyA6IDE2fXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICBjdHguZmlsbFRleHQoYCR7c3RhdGUuc2NvcmV9YCwgc2NvcmVYLCBoZWFkZXJSZWN0LnkgKyBoZWFkZXJSZWN0LmggKiAwLjY4KTtcblxuICAvLyBVdGlsaXR5IGJ1dHRvbnNcbiAgZHJhd1NtYWxsQnRuKGN0eCwgcmVzZXRCdG4sICdSRVNFVCcsICcjMjUyZTM0JywgJyM2ZDdiODUnLCAnI2YyZWFkMycsIGNvbXBhY3QpO1xuICBkcmF3U21hbGxCdG4oY3R4LCBoZWxwQnRuLCAnPycsICcjMjUyZTM0JywgJyNjOThhM2UnLCAnI2ZmYjQzYicsIGNvbXBhY3QpO1xuICBkcmF3U21hbGxCdG4oXG4gICAgY3R4LFxuICAgIG11dGVCdG4sXG4gICAgc3RhdGUuaXNNdXRlZCA/ICdNVVRFRCcgOiAnQVVESU8nLFxuICAgIHN0YXRlLmlzTXV0ZWQgPyAnIzMzMWUyMCcgOiAnIzFkMzAyOCcsXG4gICAgc3RhdGUuaXNNdXRlZCA/ICcjYzI1NDU0JyA6ICcjNGFkZTgwJyxcbiAgICBzdGF0ZS5pc011dGVkID8gJyNmZmIzYjMnIDogJyNiN2Y1Y2QnLFxuICAgIGNvbXBhY3RcbiAgKTtcbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd1NtYWxsQnRuKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgcmVjdDogUmVjdCxcbiAgbGFiZWw6IHN0cmluZyxcbiAgYmc6IHN0cmluZyxcbiAgYm9yZGVyOiBzdHJpbmcsXG4gIGZnOiBzdHJpbmcsXG4gIGNvbXBhY3Q6IGJvb2xlYW5cbik6IHZvaWQge1xuICBkcmF3UGFuZWxGcmFtZShjdHgsIHJlY3QsIGJnLCBib3JkZXIsIDUpO1xuICBjdHguZmlsbFN0eWxlID0gZmc7XG4gIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDEyfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgY3R4LmZpbGxUZXh0KGxhYmVsLCByZWN0LnggKyByZWN0LncgLyAyLCByZWN0LnkgKyByZWN0LmggLyAyICsgMC41KTtcbn1cblxuZnVuY3Rpb24gZHJhd09zY2lsbG9zY29wZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgbGF5b3V0OiBCb2FyZExheW91dCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gIGNvbnN0IHsgc2NvcGVSZWN0LCBwbG90UmVjdCwgY29tcGFjdCwgeFRvUHgsIHlUb1B4IH0gPSBsYXlvdXQ7XG4gIGNvbnN0IHsgbGV2ZWwsIGludGVydmFscywgdmFsaWRhdGlvbiwgdGltZSB9ID0gc3RhdGU7XG5cbiAgLy8gT3V0ZXIgYmV6ZWxcbiAgZHJhd1BhbmVsRnJhbWUoY3R4LCBzY29wZVJlY3QsICcjMWEyMDI0JywgJyM1YTY2NmUnLCA5KTtcbiAgZHJhd1NjcmV3KGN0eCwgc2NvcGVSZWN0LnggKyA5LCBzY29wZVJlY3QueSArIDksIDMuNSk7XG4gIGRyYXdTY3JldyhjdHgsIHNjb3BlUmVjdC54ICsgc2NvcGVSZWN0LncgLSA5LCBzY29wZVJlY3QueSArIDksIDMuNSk7XG4gIGRyYXdTY3JldyhjdHgsIHNjb3BlUmVjdC54ICsgOSwgc2NvcGVSZWN0LnkgKyBzY29wZVJlY3QuaCAtIDksIDMuNSk7XG4gIGRyYXdTY3JldyhjdHgsIHNjb3BlUmVjdC54ICsgc2NvcGVSZWN0LncgLSA5LCBzY29wZVJlY3QueSArIHNjb3BlUmVjdC5oIC0gOSwgMy41KTtcblxuICAvLyBCZXplbCB0aXRsZSBzdGFtcCAoY2xlYW5seSBhYm92ZSBDUlQgZ2xhc3MpXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzllYzRiMCc7XG4gIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDExLjV9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KGBUQVJJRkYgT1NDSUxMT1NDT1BFIFx1MjAyMiAke2xldmVsLmNvZGV9OiAke2xldmVsLnRpdGxlLnRvVXBwZXJDYXNlKCl9YCwgc2NvcGVSZWN0LnggKyAyMCwgc2NvcGVSZWN0LnkgKyAoY29tcGFjdCA/IDQgOiA2KSk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gUmVjZXNzZWQgQ1JUIHNjcmVlblxuICBjb25zdCBzY3JlZW5SZWN0OiBSZWN0ID0ge1xuICAgIHg6IHNjb3BlUmVjdC54ICsgMTQsXG4gICAgeTogc2NvcGVSZWN0LnkgKyAoY29tcGFjdCA/IDE5IDogMjQpLFxuICAgIHc6IHNjb3BlUmVjdC53IC0gMjgsXG4gICAgaDogc2NvcGVSZWN0LmggLSAoY29tcGFjdCA/IDI1IDogMzIpLFxuICB9O1xuICBjdHguc2F2ZSgpO1xuICByb3VuZFJlY3RQYXRoKGN0eCwgc2NyZWVuUmVjdC54LCBzY3JlZW5SZWN0LnksIHNjcmVlblJlY3Qudywgc2NyZWVuUmVjdC5oLCA2KTtcbiAgY29uc3QgY3J0R3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICBzY3JlZW5SZWN0LnggKyBzY3JlZW5SZWN0LncgKiAwLjUsXG4gICAgc2NyZWVuUmVjdC55ICsgc2NyZWVuUmVjdC5oICogMC40NSxcbiAgICAyMCxcbiAgICBzY3JlZW5SZWN0LnggKyBzY3JlZW5SZWN0LncgKiAwLjUsXG4gICAgc2NyZWVuUmVjdC55ICsgc2NyZWVuUmVjdC5oICogMC41LFxuICAgIE1hdGgubWF4KHNjcmVlblJlY3Qudywgc2NyZWVuUmVjdC5oKSAqIDAuNzJcbiAgKTtcbiAgY3J0R3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwZjFjMTcnKTtcbiAgY3J0R3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNzBlMGMnKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGNydEdyYWQ7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjMmQ0NTNiJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIENsaXAgaW5zaWRlIENSVCBzY3JlZW5cbiAgY3R4LmNsaXAoKTtcblxuICAvLyBTdWJ0bGUgaG9yaXpvbnRhbCBzY2FubGluZXNcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDAsIDAsIDAsIDAuMTQpJztcbiAgZm9yIChsZXQgc3kgPSBzY3JlZW5SZWN0Lnk7IHN5IDwgc2NyZWVuUmVjdC55ICsgc2NyZWVuUmVjdC5oOyBzeSArPSA0KSB7XG4gICAgY3R4LmZpbGxSZWN0KHNjcmVlblJlY3QueCwgc3ksIHNjcmVlblJlY3QudywgMS41KTtcbiAgfVxuXG4gIC8vIEdyaWQgbGluZXNcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDgsIDk0LCA3NCwgMC40MiknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgZm9yIChsZXQgeHYgPSAwOyB4diA8PSBsZXZlbC54TWF4OyB4diArPSBsZXZlbC54VGlja1N0ZXApIHtcbiAgICBjb25zdCBweCA9IHhUb1B4KHh2KTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhweCwgcGxvdFJlY3QueSk7XG4gICAgY3R4LmxpbmVUbyhweCwgcGxvdFJlY3QueSArIHBsb3RSZWN0LmgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuICBmb3IgKGxldCB5diA9IDA7IHl2IDw9IGxldmVsLnlNYXg7IHl2ICs9IGxldmVsLnlUaWNrU3RlcCkge1xuICAgIGNvbnN0IHB5ID0geVRvUHgoeXYpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBsb3RSZWN0LngsIHB5KTtcbiAgICBjdHgubGluZVRvKHBsb3RSZWN0LnggKyBwbG90UmVjdC53LCBweSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gQXhlc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDE4NiwgMTU2LCAwLjc1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhwbG90UmVjdC54LCBwbG90UmVjdC55KTtcbiAgY3R4LmxpbmVUbyhwbG90UmVjdC54LCBwbG90UmVjdC55ICsgcGxvdFJlY3QuaCk7XG4gIGN0eC5saW5lVG8ocGxvdFJlY3QueCArIHBsb3RSZWN0LncsIHBsb3RSZWN0LnkgKyBwbG90UmVjdC5oKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEF4aXMgdGljayBsYWJlbHNcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOWVjNGIwJztcbiAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDkgOiAxMX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gIGZvciAobGV0IHh2ID0gMDsgeHYgPD0gbGV2ZWwueE1heDsgeHYgKz0gbGV2ZWwueFRpY2tTdGVwKSB7XG4gICAgY29uc3QgcHggPSB4VG9QeCh4dik7XG4gICAgY3R4LmZpbGxUZXh0KGAke3h2fWAsIHB4LCBwbG90UmVjdC55ICsgcGxvdFJlY3QuaCArIDQpO1xuICB9XG4gIGN0eC5maWxsU3R5bGUgPSAnI2M4ZGVjZic7XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHguZmlsbFRleHQoJ2tXaCcsIHBsb3RSZWN0LnggKyBwbG90UmVjdC53LCBwbG90UmVjdC55ICsgcGxvdFJlY3QuaCArIChjb21wYWN0ID8gMTIgOiAxNCkpO1xuXG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzllYzRiMCc7XG4gIGZvciAobGV0IHl2ID0gMDsgeXYgPD0gbGV2ZWwueU1heDsgeXYgKz0gbGV2ZWwueVRpY2tTdGVwKSB7XG4gICAgY29uc3QgcHkgPSB5VG9QeCh5dik7XG4gICAgY3R4LmZpbGxUZXh0KGAkJHt5dn1gLCBwbG90UmVjdC54IC0gNiwgcHkpO1xuICB9XG5cbiAgLy8gRHJhZ2dpbmcgYm91bmRhcnkgdmVydGljYWwgYWxpZ25tZW50IGd1aWRlXG4gIGlmIChzdGF0ZS5kcmFnZ2luZ0JvdW5kYXJ5KSB7XG4gICAgY29uc3QgZ3ggPSB4VG9QeChzdGF0ZS5kcmFnZ2luZ0JvdW5kYXJ5LmN1cnJlbnRYKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZjZjZlJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGd4LCBwbG90UmVjdC55KTtcbiAgICBjdHgubGluZVRvKGd4LCBwbG90UmVjdC55ICsgcGxvdFJlY3QuaCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvLyBVbmJpbGxlZCBHYXAgdmVydGljYWwgbWFya2Vyc1xuICBmb3IgKGNvbnN0IGdhcCBvZiB2YWxpZGF0aW9uLmdhcHMpIHtcbiAgICBjb25zdCBneCA9IHhUb1B4KGdhcC54KTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjM1ICogTWF0aC5zaW4odGltZSAqIDYpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoODQsIDE5OCwgMjM1LCAke3B1bHNlfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGd4LCBwbG90UmVjdC55KTtcbiAgICBjdHgubGluZVRvKGd4LCBwbG90UmVjdC55ICsgcGxvdFJlY3QuaCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNTRjNmViJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoYEdBUCB4PSR7Z2FwLnh9YCwgZ3gsIHBsb3RSZWN0LnkgKyA4KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gRHJhdyBnbG93aW5nIGFtYmVyIHBpZWNld2lzZSBzZWdtZW50cyFcbiAgZm9yIChjb25zdCBpdiBvZiBpbnRlcnZhbHMpIHtcbiAgICBjb25zdCBydWxlID0gZ2V0UnVsZUJ5SWQobGV2ZWwsIGl2LnJ1bGVJZCk7XG4gICAgaWYgKCFydWxlKSBjb250aW51ZTtcblxuICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBpdi5pZCA9PT0gc3RhdGUuc2VsZWN0ZWRJbnRlcnZhbElkO1xuICAgIGNvbnN0IGluQ29uZmxpY3QgPSB2YWxpZGF0aW9uLmNvbmZsaWN0cy5zb21lKChjKSA9PiBjLmludGVydmFsSWRzLmluY2x1ZGVzKGl2LmlkKSk7XG4gICAgY29uc3QgY29sb3IgPSBpbkNvbmZsaWN0ID8gJyNmZjU3NTcnIDogaXNTZWxlY3RlZCA/ICcjZmZkNTczJyA6ICcjZmZiNDNiJztcblxuICAgIGNvbnN0IHgxID0geFRvUHgoaXYuc3RhcnQpO1xuICAgIGNvbnN0IHkxID0geVRvUHgoZXZhbFJ1bGUocnVsZSwgaXYuc3RhcnQpKTtcbiAgICBjb25zdCB4MiA9IHhUb1B4KGl2LmVuZCk7XG4gICAgY29uc3QgeTIgPSB5VG9QeChldmFsUnVsZShydWxlLCBpdi5lbmQpKTtcblxuICAgIC8vIFNvZnQgc2hhZGVkIGFyZWEgYmVuZWF0aCBzZWdtZW50XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4MSwgcGxvdFJlY3QueSArIHBsb3RSZWN0LmgpO1xuICAgIGN0eC5saW5lVG8oeDEsIHkxKTtcbiAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgY3R4LmxpbmVUbyh4MiwgcGxvdFJlY3QueSArIHBsb3RSZWN0LmgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaW5Db25mbGljdFxuICAgICAgPyAncmdiYSgyNTUsIDc3LCA3NywgMC4xNCknXG4gICAgICA6IGlzU2VsZWN0ZWRcbiAgICAgICAgPyAncmdiYSgyNTUsIDIwMCwgODcsIDAuMTYpJ1xuICAgICAgICA6ICdyZ2JhKDI1NSwgMTgwLCA1OSwgMC4wOSknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBHbG93aW5nIHBob3NwaG9yIGxpbmVcbiAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IGlzU2VsZWN0ZWQgPyAxNCA6IDk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzU2VsZWN0ZWQgPyAzLjUgOiAyLjg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIEVuZHBvaW50IHJpbmdzIChjbG9zZWQgPSBmaWxsZWQgY2lyY2xlLCBvcGVuID0gaG9sbG93IHJpbmcpXG4gICAgZHJhd0dyYXBoRW5kcG9pbnQoY3R4LCB4MSwgeTEsIGl2LmxlZnRDbG9zZWQsIGNvbG9yLCBjb21wYWN0ID8gNC41IDogNS41KTtcbiAgICBkcmF3R3JhcGhFbmRwb2ludChjdHgsIHgyLCB5MiwgaXYucmlnaHRDbG9zZWQsIGNvbG9yLCBjb21wYWN0ID8gNC41IDogNS41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gU2hvcnQtY2lyY3VpdCB3YXJuaW5nIGFyY3Mgb24gb3NjaWxsb3Njb3BlXG4gIGZvciAoY29uc3QgY29uZmxpY3Qgb2YgdmFsaWRhdGlvbi5jb25mbGljdHMpIHtcbiAgICBjb25zdCBjeCA9IHhUb1B4KGNvbmZsaWN0LngpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCA3NywgNzcsIDAuODUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY29uc3Qgc2VnbWVudHMgPSA3O1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IHNlZ21lbnRzOyBzKyspIHtcbiAgICAgIGNvbnN0IHN5ID0gcGxvdFJlY3QueSArIChwbG90UmVjdC5oICogcykgLyBzZWdtZW50cztcbiAgICAgIGNvbnN0IGppdHRlciA9IHMgPT09IDAgfHwgcyA9PT0gc2VnbWVudHMgPyAwIDogTWF0aC5zaW4odGltZSAqIDQyICsgcyAqIDIuNykgKiA1O1xuICAgICAgaWYgKHMgPT09IDApIGN0eC5tb3ZlVG8oY3ggKyBqaXR0ZXIsIHN5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhjeCArIGppdHRlciwgc3kpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBXYXJuaW5nIHRhZ1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmNGQ0ZCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDkgOiAxMX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGBcdTI2QTEgU0hPUlQgeD0ke2NvbmZsaWN0Lnh9YCwgY3gsIHBsb3RSZWN0LnkgKyAxMCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIEFjdGl2ZSBjdXN0b21lciBtZXRlciB0ZXN0IGJlYW1cbiAgaWYgKHN0YXRlLmlzVGVzdGluZyAmJiBzdGF0ZS5hY3RpdmVNZXRlcklkeCA+PSAwICYmIHN0YXRlLmFjdGl2ZU1ldGVySWR4IDwgc3RhdGUubWV0ZXJSZXN1bHRzLmxlbmd0aCkge1xuICAgIGNvbnN0IG1yID0gc3RhdGUubWV0ZXJSZXN1bHRzW3N0YXRlLmFjdGl2ZU1ldGVySWR4XTtcbiAgICBjb25zdCBweCA9IHhUb1B4KHN0YXRlLnByb2JlWCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFZlcnRpY2FsIGJlYW1cbiAgICBjb25zdCBiZWFtQ29sb3IgPVxuICAgICAgbXIuc3RhdHVzID09PSAncGFzcydcbiAgICAgICAgPyAnIzRhZGU4MCdcbiAgICAgICAgOiBtci5zdGF0dXMgPT09ICdzaG9ydF9jaXJjdWl0JyB8fCBtci5zdGF0dXMgPT09ICd3cm9uZ19yYXRlJyB8fCBtci5zdGF0dXMgPT09ICdnYXAnIHx8IG1yLnN0YXR1cyA9PT0gJ3Vud2lyZWQnXG4gICAgICAgICAgPyAnI2ZmNTc1NydcbiAgICAgICAgICA6ICcjZmZjZjZlJztcblxuICAgIGNvbnN0IHRhcmdldFkgPSBtci5hY3R1YWwgIT09IG51bGwgPyB5VG9QeChtci5hY3R1YWwpIDogcGxvdFJlY3QueSArIHBsb3RSZWN0LmggKiAwLjQ7XG4gICAgY29uc3QgYmVhbVRvcFkgPSBwbG90UmVjdC55ICsgcGxvdFJlY3QuaCAtIChwbG90UmVjdC55ICsgcGxvdFJlY3QuaCAtIHRhcmdldFkpICogTWF0aC5taW4oMSwgc3RhdGUucHJvYmVQcm9ncmVzcyAqIDEuNik7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBiZWFtQ29sb3I7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gYmVhbUNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhweCwgcGxvdFJlY3QueSArIHBsb3RSZWN0LmgpO1xuICAgIGN0eC5saW5lVG8ocHgsIGJlYW1Ub3BZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBpZiAobXIuYWN0dWFsICE9PSBudWxsICYmIHN0YXRlLnByb2JlUHJvZ3Jlc3MgPiAwLjU1KSB7XG4gICAgICAvLyBIb3Jpem9udGFsIHByb2plY3Rpb24gdG8geS1heGlzXG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCB0YXJnZXRZKTtcbiAgICAgIGN0eC5saW5lVG8ocGxvdFJlY3QueCwgdGFyZ2V0WSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBHbG93aW5nIGRvdCBhdCAoeCwgZih4KSlcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHRhcmdldFksIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBiZWFtQ29sb3I7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBWYWx1ZSBwaWxsXG4gICAgICBjb25zdCBsYWJlbCA9IGBmKCR7bXIueH0pID0gJCR7bXIuYWN0dWFsfWA7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxMn1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDEyO1xuICAgICAgY29uc3QgbHggPSBNYXRoLm1heChwbG90UmVjdC54ICsgNiwgTWF0aC5taW4ocGxvdFJlY3QueCArIHBsb3RSZWN0LncgLSB0dyAtIDYsIHB4IC0gdHcgLyAyKSk7XG4gICAgICBjb25zdCBseSA9IE1hdGgubWF4KHBsb3RSZWN0LnkgKyAxNCwgdGFyZ2V0WSAtIDI2KTtcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCBseCwgbHksIHR3LCAyMCwgNCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEsIDE4LCAxNiwgMC45MiknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGJlYW1Db2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYmVhbUNvbG9yO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBseCArIHR3IC8gMiwgbHkgKyAxMCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3R3JhcGhFbmRwb2ludChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIGNsb3NlZDogYm9vbGVhbixcbiAgY29sb3I6IHN0cmluZyxcbiAgcjogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICBpZiAoY2xvc2VkKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmY1ZDYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9IGVsc2Uge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA5MTIwZic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3U3dpdGNoYm9hcmQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGxheW91dDogQm9hcmRMYXlvdXQsIHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICBjb25zdCB7IHN3aXRjaGJvYXJkUmVjdCwgc3BsaXRCdG4sIG1lcmdlQnRuLCBpbnRlcnZhbFBhbmVscywgZW5kcG9pbnRSaW5ncywgYm91bmRhcnlIYW5kbGVzLCBjb21wYWN0IH0gPSBsYXlvdXQ7XG4gIGNvbnN0IHsgbGV2ZWwsIGludGVydmFscywgc2VsZWN0ZWRJbnRlcnZhbElkLCB2YWxpZGF0aW9uLCBkcmFnZ2luZ1J1bGUgfSA9IHN0YXRlO1xuXG4gIGRyYXdQYW5lbEZyYW1lKGN0eCwgc3dpdGNoYm9hcmRSZWN0LCAncmdiYSgyNiwgMzIsIDM2LCAwLjk0KScsICcjNTQ2MTZhJywgOSk7XG5cbiAgLy8gSGVhZGVyIHN0cmlwIGluc2lkZSBzd2l0Y2hib2FyZFxuICBjdHguc2F2ZSgpO1xuICBjdHguZmlsbFN0eWxlID0gJyNkZmQ3YzInO1xuICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTEgOiAxM31weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICBjdHguZmlsbFRleHQoXG4gICAgY29tcGFjdFxuICAgICAgPyAnRE9NQUlOIFNXSVRDSEJPQVJEIFx1MjAyMiBUQVAgUklOR1MgKFx1MjVDRi9cdTI1Q0IpIFx1MjAyMiBEUkFHIEhBTkRMRVMnXG4gICAgICA6ICdET01BSU4gU1dJVENIQk9BUkQgIFx1MjAyMiAgVEFQIFJJTkdTIChcdTI1Q0YgQ0xPU0VEIC8gXHUyNUNCIE9QRU4pIFx1MjAyMiBEUkFHIEJSQVNTIEhBTkRMRVMnLFxuICAgIHN3aXRjaGJvYXJkUmVjdC54ICsgMTIsXG4gICAgc3BsaXRCdG4ueSArIHNwbGl0QnRuLmggLyAyXG4gICk7XG5cbiAgLy8gU3BsaXQgJiBNZXJnZSBidXR0b25zXG4gIGNvbnN0IGNhblNwbGl0ID0gaW50ZXJ2YWxzLmxlbmd0aCA8IDU7XG4gIGNvbnN0IGNhbk1lcmdlID0gaW50ZXJ2YWxzLmxlbmd0aCA+IDE7XG4gIGRyYXdTbWFsbEJ0bihcbiAgICBjdHgsXG4gICAgc3BsaXRCdG4sXG4gICAgJysgU1BMSVQnLFxuICAgIGNhblNwbGl0ID8gJyMyYzI1MTYnIDogJyMxYjIwMjQnLFxuICAgIGNhblNwbGl0ID8gJyNmZmI0M2InIDogJyMzZDQ2NGQnLFxuICAgIGNhblNwbGl0ID8gJyNmZmQ5ODUnIDogJyM2MzZlNzUnLFxuICAgIGNvbXBhY3RcbiAgKTtcbiAgZHJhd1NtYWxsQnRuKFxuICAgIGN0eCxcbiAgICBtZXJnZUJ0bixcbiAgICAnXHUyMjEyIE1FUkdFJyxcbiAgICBjYW5NZXJnZSA/ICcjMmMyMDIwJyA6ICcjMWIyMDI0JyxcbiAgICBjYW5NZXJnZSA/ICcjYzk3YjU0JyA6ICcjM2Q0NjRkJyxcbiAgICBjYW5NZXJnZSA/ICcjZjVjYmI1JyA6ICcjNjM2ZTc1JyxcbiAgICBjb21wYWN0XG4gICk7XG5cbiAgLy8gRHJhdyBlYWNoIGludGVydmFsIHBhbmVsXG4gIGZvciAoY29uc3QgaGl0IG9mIGludGVydmFsUGFuZWxzKSB7XG4gICAgY29uc3QgaXYgPSBpbnRlcnZhbHMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gaGl0LmludGVydmFsSWQpO1xuICAgIGlmICghaXYpIGNvbnRpbnVlO1xuICAgIGNvbnN0IHJ1bGUgPSBnZXRSdWxlQnlJZChsZXZlbCwgaXYucnVsZUlkKTtcbiAgICBjb25zdCBpc1NlbGVjdGVkID0gaXYuaWQgPT09IHNlbGVjdGVkSW50ZXJ2YWxJZDtcbiAgICBjb25zdCBpc0RyYWdIb3ZlciA9IGRyYWdnaW5nUnVsZT8uaG92ZXJJbnRlcnZhbElkID09PSBpdi5pZDtcbiAgICBjb25zdCBpbkNvbmZsaWN0ID0gdmFsaWRhdGlvbi5jb25mbGljdHMuc29tZSgoYykgPT4gYy5pbnRlcnZhbElkcy5pbmNsdWRlcyhpdi5pZCkpO1xuXG4gICAgY29uc3QgYmcgPSBpbkNvbmZsaWN0XG4gICAgICA/ICcjMzAxNzFhJ1xuICAgICAgOiBpc0RyYWdIb3ZlclxuICAgICAgICA/ICcjMzMyOTE0J1xuICAgICAgICA6IGlzU2VsZWN0ZWRcbiAgICAgICAgICA/ICcjMjgyNTFhJ1xuICAgICAgICAgIDogJyMxYzIzMjcnO1xuICAgIGNvbnN0IGJvcmRlciA9IGluQ29uZmxpY3RcbiAgICAgID8gJyNmZjRkNGQnXG4gICAgICA6IGlzRHJhZ0hvdmVyXG4gICAgICAgID8gJyNmZmUwOWUnXG4gICAgICAgIDogaXNTZWxlY3RlZFxuICAgICAgICAgID8gJyNmZmI0M2InXG4gICAgICAgICAgOiBydWxlXG4gICAgICAgICAgICA/ICcjN2Q2ODQ0J1xuICAgICAgICAgICAgOiAnIzQyNGU1Nic7XG5cbiAgICBkcmF3UGFuZWxGcmFtZShjdHgsIGhpdC5yZWN0LCBiZywgYm9yZGVyLCA3KTtcblxuICAgIC8vIFNlbGVjdGVkIGluZGljYXRvciBiYXIgb24gdG9wXG4gICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYjQzYic7XG4gICAgICBjdHguZmlsbFJlY3QoaGl0LnJlY3QueCArIDgsIGhpdC5yZWN0LnkgKyAyLCBoaXQucmVjdC53IC0gMTYsIDMpO1xuICAgIH1cblxuICAgIGNvbnN0IGN4ID0gaGl0LnJlY3QueCArIGhpdC5yZWN0LncgLyAyO1xuICAgIGNvbnN0IGRvbWFpblRleHQgPSBmb3JtYXREb21haW4oaXYpO1xuXG4gICAgLy8gRG9tYWluIGluZXF1YWxpdHkgbGFiZWxcbiAgICBjdHguZmlsbFN0eWxlID0gaXNTZWxlY3RlZCA/ICcjZmZlN2IzJyA6ICcjZDVjZGI4JztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTEgOiAxM31weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChkb21haW5UZXh0LCBjeCwgaGl0LnJlY3QueSArIGhpdC5yZWN0LmggKiAwLjI4KTtcblxuICAgIC8vIFdpcmVkIHJ1bGUgYmFkZ2VcbiAgICBjb25zdCBydWxlVGV4dCA9IHJ1bGUgPyBydWxlLmxhYmVsIDogJ1RBUCBBIFJVTEUgQkVMT1cnO1xuICAgIGNvbnN0IGJhZGdlVyA9IE1hdGgubWluKGhpdC5yZWN0LncgLSAoY29tcGFjdCA/IDQyIDogNTgpLCBNYXRoLm1heCg2NiwgY3R4Lm1lYXN1cmVUZXh0KHJ1bGVUZXh0KS53aWR0aCArIDE2KSk7XG4gICAgY29uc3QgYmFkZ2VIID0gY29tcGFjdCA/IDIwIDogMjY7XG4gICAgY29uc3QgYmFkZ2VYID0gY3ggLSBiYWRnZVcgLyAyO1xuICAgIGNvbnN0IGJhZGdlWSA9IGhpdC5yZWN0LnkgKyBoaXQucmVjdC5oICogMC42OCAtIGJhZGdlSCAvIDI7XG5cbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgYmFkZ2VYLCBiYWRnZVksIGJhZGdlVywgYmFkZ2VILCA0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gcnVsZSA/ICcjMTExYzE3JyA6ICdyZ2JhKDE1LCAyMCwgMjMsIDAuNjUpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJ1bGUgPyAnI2ZmYjQzYicgOiAnIzRhNTc2MCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gcnVsZSA/ICcjZmZjZjZlJyA6ICcjODA5MDk5JztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxMn1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFRleHQocnVsZSA/IHJ1bGUubGFiZWwgOiAoaGl0LnJlY3QudyA8IDExMCA/ICdVTldJUkVEJyA6ICdTRUxFQ1QgUlVMRScpLCBjeCwgYmFkZ2VZICsgYmFkZ2VIIC8gMiArIDAuNSk7XG4gIH1cblxuICAvLyBEcmF3IGVuZHBvaW50IHJpbmcgc3dpdGNoZXMgKFx1MjVDRiBDbG9zZWQgLyBcdTI1Q0IgT3BlbilcbiAgZm9yIChjb25zdCByaW5nIG9mIGVuZHBvaW50UmluZ3MpIHtcbiAgICBjb25zdCBpdiA9IGludGVydmFscy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSByaW5nLmludGVydmFsSWQpO1xuICAgIGlmICghaXYpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGNsb3NlZCA9IHJpbmcuc2lkZSA9PT0gJ2xlZnQnID8gaXYubGVmdENsb3NlZCA6IGl2LnJpZ2h0Q2xvc2VkO1xuICAgIGNvbnN0IHhWYWwgPSByaW5nLnNpZGUgPT09ICdsZWZ0JyA/IGl2LnN0YXJ0IDogaXYuZW5kO1xuICAgIGNvbnN0IGlzQ29uZmxpY3RBdEVuZHBvaW50ID0gdmFsaWRhdGlvbi5jb25mbGljdHMuc29tZShcbiAgICAgIChjKSA9PiBjLnggPT09IHhWYWwgJiYgYy5pbnRlcnZhbElkcy5pbmNsdWRlcyhpdi5pZClcbiAgICApO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBPdXRlciBiYWtlbGl0ZSBzb2NrZXQgYmV6ZWxcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhyaW5nLmN4LCByaW5nLmN5LCByaW5nLnIgKyAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTIxNzFhJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzQ29uZmxpY3RBdEVuZHBvaW50ID8gJyNmZjRkNGQnIDogJyM2Yjc3ODAnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgcmluZyBzd2l0Y2hcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhyaW5nLmN4LCByaW5nLmN5LCByaW5nLnIgLSAxLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBpZiAoY2xvc2VkKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNDb25mbGljdEF0RW5kcG9pbnQgPyAnI2ZmNGQ0ZCcgOiAnI2ZmYjQzYic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBpc0NvbmZsaWN0QXRFbmRwb2ludCA/ICcjZmY0ZDRkJyA6ICcjZmZiNDNiJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZjJjZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxMjE4MWEnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZiNDNiJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3Agc3ltYm9sIHVuZGVybmVhdGhcbiAgICBjdHguZmlsbFN0eWxlID0gY2xvc2VkID8gJyNmZmQ5ODUnIDogJyM5ZWIyYmMnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA5IDogMTB9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoY2xvc2VkID8gJ1x1MjI2NCcgOiAnPCcsIHJpbmcuY3gsIHJpbmcuY3kgKyByaW5nLnIgKyA0KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gRHJhdyBkcmFnZ2FibGUgYnJhc3MgYm91bmRhcnkgaGFuZGxlcyBiZXR3ZWVuIGFkamFjZW50IGludGVydmFsc1xuICBmb3IgKGNvbnN0IGhhbmRsZSBvZiBib3VuZGFyeUhhbmRsZXMpIHtcbiAgICBjb25zdCBpc0RyYWdnaW5nID1cbiAgICAgIHN0YXRlLmRyYWdnaW5nQm91bmRhcnkgJiZcbiAgICAgIHN0YXRlLmRyYWdnaW5nQm91bmRhcnkubGVmdElkID09PSBoYW5kbGUubGVmdEludGVydmFsSWQgJiZcbiAgICAgIHN0YXRlLmRyYWdnaW5nQm91bmRhcnkucmlnaHRJZCA9PT0gaGFuZGxlLnJpZ2h0SW50ZXJ2YWxJZDtcbiAgICBjb25zdCBoeCA9IGhhbmRsZS5yZWN0LnggKyBoYW5kbGUucmVjdC53IC8gMjtcbiAgICBjb25zdCBoeVRvcCA9IGhhbmRsZS5yZWN0LnkgKyA0O1xuICAgIGNvbnN0IGh5Qm90ID0gaGFuZGxlLnJlY3QueSArIGhhbmRsZS5yZWN0LmggLSA0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBWZXJ0aWNhbCBicmFzcyByYWlsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNEcmFnZ2luZyA/ICcjZmZlNWFkJyA6ICcjYzk4YTNlJztcbiAgICBjdHgubGluZVdpZHRoID0gaXNEcmFnZ2luZyA/IDMgOiAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGh4LCBoeVRvcCk7XG4gICAgY3R4LmxpbmVUbyhoeCwgaHlCb3QpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEtudXJsZWQgYnJhc3MgZ3JhYiBrbm9iIGF0IGJvdHRvbSBvZiByYWlsXG4gICAgY29uc3Qga25vYlcgPSBjb21wYWN0ID8gMjIgOiAyNjtcbiAgICBjb25zdCBrbm9iSCA9IGNvbXBhY3QgPyAxNSA6IDE4O1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCBoeCAtIGtub2JXIC8gMiwgaHlCb3QgLSBrbm9iSCArIDIsIGtub2JXLCBrbm9iSCwgNCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzRHJhZ2dpbmcgPyAnI2ZmY2Y2ZScgOiAnI2M5OGEzZSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJlMWQwYic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMxNzEyMGMnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA5IDogMTB9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoYCR7aGFuZGxlLnhWYWx9YCwgaHgsIGh5Qm90IC0ga25vYkggLyAyICsgMi41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd1J1bGVCYW5rKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBsYXlvdXQ6IEJvYXJkTGF5b3V0LCBzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgY29uc3QgeyBiYW5rUmVjdCwgcnVsZUNhcmRzLCBjb21wYWN0IH0gPSBsYXlvdXQ7XG4gIGNvbnN0IHNlbGVjdGVkSXYgPSBzdGF0ZS5pbnRlcnZhbHMuZmluZCgoaSkgPT4gaS5pZCA9PT0gc3RhdGUuc2VsZWN0ZWRJbnRlcnZhbElkKTtcblxuICBkcmF3UGFuZWxGcmFtZShjdHgsIGJhbmtSZWN0LCAncmdiYSgyNCwgMzAsIDM0LCAwLjk0KScsICcjNTQ2MTZhJywgOSk7XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjYzhjMGFjJztcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEwIDogMTJ9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KFxuICAgICdUQVJJRkYgUlVMRSBNT0RVTEVTICBcdTIwMjIgIFRBUCBPUiBEUkFHIE9OVE8gQU4gSU5URVJWQUwgUEFORUwnLFxuICAgIGJhbmtSZWN0LnggKyAxMixcbiAgICBiYW5rUmVjdC55ICsgKGNvbXBhY3QgPyA0IDogNilcbiAgKTtcblxuICBmb3IgKGNvbnN0IGNhcmQgb2YgcnVsZUNhcmRzKSB7XG4gICAgY29uc3QgaXNXaXJlZFRvU2VsZWN0ZWQgPSBzZWxlY3RlZEl2Py5ydWxlSWQgPT09IGNhcmQucnVsZS5pZDtcbiAgICBjb25zdCBpc1N0ZXAgPSBjYXJkLnJ1bGUudHlwZSA9PT0gJ2NvbnN0YW50JztcbiAgICBjb25zdCBiZyA9IGlzV2lyZWRUb1NlbGVjdGVkID8gJyMzMzI4MTMnIDogJyMxYjIyMjYnO1xuICAgIGNvbnN0IGJvcmRlciA9IGlzV2lyZWRUb1NlbGVjdGVkID8gJyNmZmI0M2InIDogaXNTdGVwID8gJyM2YzdhODInIDogJyM4NTcwNGEnO1xuXG4gICAgZHJhd1BhbmVsRnJhbWUoY3R4LCBjYXJkLnJlY3QsIGJnLCBib3JkZXIsIDYpO1xuXG4gICAgLy8gVG9wLWxlZnQgdGFnIHBpbGxcbiAgICBjb25zdCB0YWdCZyA9IGlzU3RlcCA/ICcjMWYzNjNkJyA6ICcjM2EyYjE0JztcbiAgICBjb25zdCB0YWdGZyA9IGlzU3RlcCA/ICcjN2RkM2ZjJyA6ICcjZmZjZjZlJztcbiAgICBjb25zdCB0YWdXID0gY29tcGFjdCA/IDM2IDogNDY7XG4gICAgY29uc3QgdGFnSCA9IGNvbXBhY3QgPyAxMyA6IDE2O1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCBjYXJkLnJlY3QueCArIDYsIGNhcmQucmVjdC55ICsgNSwgdGFnVywgdGFnSCwgMyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHRhZ0JnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHRhZ0ZnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA4IDogOS41fXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGNhcmQucnVsZS50YWcsIGNhcmQucmVjdC54ICsgNiArIHRhZ1cgLyAyLCBjYXJkLnJlY3QueSArIDUgKyB0YWdIIC8gMiArIDAuNSk7XG5cbiAgICAvLyBGb3JtdWxhIHRleHRcbiAgICBjdHguZmlsbFN0eWxlID0gaXNXaXJlZFRvU2VsZWN0ZWQgPyAnI2ZmZjBjNycgOiAnI2YyZWFkMyc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExLjUgOiAxNH1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGNhcmQucnVsZS5sYWJlbCxcbiAgICAgIGNhcmQucmVjdC54ICsgY2FyZC5yZWN0LncgLyAyLFxuICAgICAgY2FyZC5yZWN0LnkgKyBjYXJkLnJlY3QuaCAqIDAuNjZcbiAgICApO1xuICB9XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIHdyYXBMaW5lcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGV4dDogc3RyaW5nLCBtYXhXaWR0aDogbnVtYmVyLCBtYXhMaW5lcyA9IDIpOiBzdHJpbmdbXSB7XG4gIGNvbnN0IHdvcmRzID0gdGV4dC5zcGxpdCgnICcpO1xuICBjb25zdCBsaW5lczogc3RyaW5nW10gPSBbXTtcbiAgbGV0IGN1cnJlbnQgPSAnJztcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB3b3Jkcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHdvcmQgPSB3b3Jkc1tpXTtcbiAgICBjb25zdCB0ZXN0ID0gY3VycmVudCA/IGAke2N1cnJlbnR9ICR7d29yZH1gIDogd29yZDtcbiAgICBpZiAoY3R4Lm1lYXN1cmVUZXh0KHRlc3QpLndpZHRoIDw9IG1heFdpZHRoIHx8ICFjdXJyZW50KSB7XG4gICAgICBjdXJyZW50ID0gdGVzdDtcbiAgICB9IGVsc2UgaWYgKGxpbmVzLmxlbmd0aCA8IG1heExpbmVzIC0gMSkge1xuICAgICAgbGluZXMucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSB3b3JkO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBPbiBmaW5hbCBhbGxvd2VkIGxpbmU6IGFwcGVuZCB3aXRoIGVsbGlwc2lzIGlmIGl0IG92ZXJmbG93c1xuICAgICAgbGV0IHRyaW1tZWQgPSBjdXJyZW50O1xuICAgICAgd2hpbGUgKHRyaW1tZWQubGVuZ3RoID4gMyAmJiBjdHgubWVhc3VyZVRleHQodHJpbW1lZCArICdcdTIwMjYnKS53aWR0aCA+IG1heFdpZHRoKSB7XG4gICAgICAgIHRyaW1tZWQgPSB0cmltbWVkLnNsaWNlKDAsIC0xKS50cmltRW5kKCk7XG4gICAgICB9XG4gICAgICBjdXJyZW50ID0gdHJpbW1lZCArICdcdTIwMjYnO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG4gIGlmIChjdXJyZW50KSBsaW5lcy5wdXNoKGN1cnJlbnQpO1xuICByZXR1cm4gbGluZXM7XG59XG5cbmZ1bmN0aW9uIGRyYXdDbGlwYm9hcmQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGxheW91dDogQm9hcmRMYXlvdXQsIHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICBjb25zdCB7IGNsaXBib2FyZFJlY3QsIGNvbXBhY3QgfSA9IGxheW91dDtcbiAgY29uc3QgeyBsZXZlbCwgdmFsaWRhdGlvbiB9ID0gc3RhdGU7XG5cbiAgLy8gRGFyayBjbGlwYm9hcmQgYmFja2luZ1xuICBkcmF3UGFuZWxGcmFtZShjdHgsIGNsaXBib2FyZFJlY3QsICcjMmQyNDFjJywgJyM3YzVkMzgnLCA5KTtcblxuICAvLyBCcmFzcyBjbGlwIGF0IHRvcCBjZW50ZXJcbiAgY29uc3QgY2xpcFcgPSBjb21wYWN0ID8gNTYgOiA3NDtcbiAgY29uc3QgY2xpcEggPSBjb21wYWN0ID8gMTIgOiAxNjtcbiAgcm91bmRSZWN0UGF0aChjdHgsIGNsaXBib2FyZFJlY3QueCArIChjbGlwYm9hcmRSZWN0LncgLSBjbGlwVykgLyAyLCBjbGlwYm9hcmRSZWN0LnkgLSAzLCBjbGlwVywgY2xpcEgsIDQpO1xuICBjdHguZmlsbFN0eWxlID0gJyNjOThhM2UnO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzNiMjYwZSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBXYXJtIGNyZWFtL2l2b3J5IGRpc3BhdGNoIHBhcGVyXG4gIGNvbnN0IHBhcGVyOiBSZWN0ID0ge1xuICAgIHg6IGNsaXBib2FyZFJlY3QueCArIDgsXG4gICAgeTogY2xpcGJvYXJkUmVjdC55ICsgMTAsXG4gICAgdzogY2xpcGJvYXJkUmVjdC53IC0gMTYsXG4gICAgaDogY2xpcGJvYXJkUmVjdC5oIC0gMTgsXG4gIH07XG4gIGRyYXdQYW5lbEZyYW1lKGN0eCwgcGFwZXIsICcjZjNlYmQ2JywgJyNiOGE5OGEnLCA1KTtcblxuICBjdHguc2F2ZSgpO1xuICAvLyBIZWFkZXIgb24gcGFwZXJcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMmIyNDFkJztcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTN9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KGNvbXBhY3QgPyAnVEFSSUZGIE9SREVSJyA6ICdESVNQQVRDSCBUQVJJRkYgT1JERVInLCBwYXBlci54ICsgMTAsIHBhcGVyLnkgKyAoY29tcGFjdCA/IDYgOiA5KSk7XG5cbiAgLy8gU3RhdHVzIGluZGljYXRvciBsYW1wIG9uIHRvcCByaWdodCBvZiBwYXBlclxuICBjb25zdCBsYW1wTGFiZWwgPVxuICAgIHZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aCA+IDBcbiAgICAgID8gJ1NIT1JULUNJUkNVSVQnXG4gICAgICA6IHZhbGlkYXRpb24uZ2Fwcy5sZW5ndGggPiAwXG4gICAgICAgID8gJ0dBUCBGQVVMVCdcbiAgICAgICAgOiB2YWxpZGF0aW9uLnVud2lyZWRDb3VudCA+IDBcbiAgICAgICAgICA/ICdVTldJUkVEJ1xuICAgICAgICAgIDogJ0dSSUQgUkVBRFknO1xuICBjb25zdCBsYW1wQ29sb3IgPVxuICAgIHZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aCA+IDBcbiAgICAgID8gJyNkOTI2MjYnXG4gICAgICA6IHZhbGlkYXRpb24uZ2Fwcy5sZW5ndGggPiAwXG4gICAgICAgID8gJyMwMjg0YzcnXG4gICAgICAgIDogdmFsaWRhdGlvbi51bndpcmVkQ291bnQgPiAwXG4gICAgICAgICAgPyAnI2I0NTMwOSdcbiAgICAgICAgICA6ICcjMTU4MDNkJztcblxuICBjdHguZmlsbFN0eWxlID0gbGFtcENvbG9yO1xuICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOSA6IDEwLjV9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHguZmlsbFRleHQoYFx1MjVDRiAke2xhbXBMYWJlbH1gLCBwYXBlci54ICsgcGFwZXIudyAtIDEwLCBwYXBlci55ICsgKGNvbXBhY3QgPyA3IDogMTApKTtcblxuICAvLyBEaXZpZGVyIGxpbmVcbiAgY29uc3QgZGl2WSA9IHBhcGVyLnkgKyAoY29tcGFjdCA/IDIyIDogMjgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2M3Yjg5OSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8ocGFwZXIueCArIDEwLCBkaXZZKTtcbiAgY3R4LmxpbmVUbyhwYXBlci54ICsgcGFwZXIudyAtIDEwLCBkaXZZKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFRhcmdldCBzcGVjIHJvd3NcbiAgY29uc3Qgc3BlY3MgPSBsZXZlbC50YXJnZXRTcGVjcztcbiAgY29uc3QgZm9vdGVyUmVzZXJ2ZSA9IGNvbXBhY3QgPyAyNiA6IDM2O1xuICBjb25zdCBhdmFpbEggPSBwYXBlci55ICsgcGFwZXIuaCAtIGRpdlkgLSBmb290ZXJSZXNlcnZlO1xuICBjb25zdCByb3dIID0gTWF0aC5taW4oY29tcGFjdCA/IDIyIDogMzAsIGF2YWlsSCAvIE1hdGgubWF4KDEsIHNwZWNzLmxlbmd0aCkpO1xuXG4gIHNwZWNzLmZvckVhY2goKHNwZWMsIGlkeCkgPT4ge1xuICAgIGNvbnN0IHJ5ID0gZGl2WSArIDUgKyBpZHggKiByb3dIO1xuICAgIGNvbnN0IHJ1bGUgPSBnZXRSdWxlQnlJZChsZXZlbCwgc3BlYy5ydWxlSWQpO1xuICAgIGNvbnN0IGRvbWFpblN0ciA9IGZvcm1hdERvbWFpbihzcGVjKTtcblxuICAgIC8vIFN1YnRsZSBhbHRlcm5hdGluZyBzdHJpcGVcbiAgICBpZiAoaWR4ICUgMiA9PT0gMSkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzMCwgMTEyLCA4MiwgMC4xKSc7XG4gICAgICBjdHguZmlsbFJlY3QocGFwZXIueCArIDgsIHJ5IC0gMiwgcGFwZXIudyAtIDE2LCByb3dIIC0gMik7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMWYyNTI5JztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAuNSA6IDEyLjV9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGRvbWFpblN0ciwgcGFwZXIueCArIDEyLCByeSArIHJvd0ggKiAwLjQ2KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzhjNGEwOCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEwLjUgOiAxMi41fXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dChydWxlID8gcnVsZS5sYWJlbCA6IHNwZWMuZGVzY3JpcHRpb24sIHBhcGVyLnggKyBwYXBlci53IC0gMTIsIHJ5ICsgcm93SCAqIDAuNDYpO1xuICB9KTtcblxuICAvLyBXcmFwcGVkIHN1YnRpdGxlIGhpbnQgYXQgYm90dG9tIG9mIHBhcGVyXG4gIGN0eC5maWxsU3R5bGUgPSAnIzVjNTM0Nic7XG4gIGN0eC5mb250ID0gYDQwMCAke2NvbXBhY3QgPyA5IDogMTAuNX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICBjb25zdCBzdWJMaW5lcyA9IHdyYXBMaW5lcyhjdHgsIGxldmVsLnN1YnRpdGxlLCBwYXBlci53IC0gMjAsIDIpO1xuICBjb25zdCBsaW5lU3RlcCA9IGNvbXBhY3QgPyAxMSA6IDEzO1xuICBzdWJMaW5lcy5mb3JFYWNoKChsaW5lLCBpKSA9PiB7XG4gICAgY29uc3QgbHkgPSBwYXBlci55ICsgcGFwZXIuaCAtIDYgLSAoc3ViTGluZXMubGVuZ3RoIC0gMSAtIGkpICogbGluZVN0ZXA7XG4gICAgY3R4LmZpbGxUZXh0KGxpbmUsIHBhcGVyLnggKyAxMCwgbHkpO1xuICB9KTtcbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd01ldGVyUGFuZWwoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGxheW91dDogQm9hcmRMYXlvdXQsIHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICBjb25zdCB7IG1ldGVyUGFuZWxSZWN0LCBkaWFsQ2VudGVyLCBydW5CdG4sIGNvbXBhY3QgfSA9IGxheW91dDtcbiAgY29uc3QgeyBsZXZlbCwgbmVlZGxlVmFsdWUsIG1ldGVyUmVzdWx0cywgc3RhdHVzQmFubmVyLCBpc1Rlc3RpbmcgfSA9IHN0YXRlO1xuXG4gIGRyYXdQYW5lbEZyYW1lKGN0eCwgbWV0ZXJQYW5lbFJlY3QsICdyZ2JhKDI0LCAzMCwgMzQsIDAuOTYpJywgJyM1NDYxNmEnLCA5KTtcblxuICAvLyBQYW5lbCB0aXRsZVxuICBjdHguc2F2ZSgpO1xuICBjdHguZmlsbFN0eWxlID0gJyNkZmQ3YzInO1xuICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAuNSA6IDEyLjV9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KCdBTkFMT0cgQklMTElORyBNRVRFUicsIG1ldGVyUGFuZWxSZWN0LnggKyAxMiwgbWV0ZXJQYW5lbFJlY3QueSArIDgpO1xuXG4gIC8vIEFuYWxvZyBzZW1pY2lyY3VsYXIgZGlhbFxuICBjb25zdCB7IHg6IGN4LCB5OiBjeSwgciB9ID0gZGlhbENlbnRlcjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgciwgTWF0aC5QSSwgMCwgZmFsc2UpO1xuICBjdHguY2xvc2VQYXRoKCk7XG4gIGNvbnN0IGRpYWxHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSAtIHIgKiAwLjMsIDQsIGN4LCBjeSwgcik7XG4gIGRpYWxHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZjdkZicpO1xuICBkaWFsR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNkZmQwYWInKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGRpYWxHcmFkO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzhiNmEzYic7XG4gIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBEaWFsIHRpY2tzIChpbndhcmQgbWFyZ2luIG9mIDAuMDgqUEkgc28gJDAgYW5kICR5TWF4IHNpdCBjbGVhbmx5IGluc2lkZSBkaWFsIGZhY2UpXG4gIGNvbnN0IHN0ZXBzID0gNTtcbiAgY29uc3QgYXJjTWFyZ2luID0gMC4wOSAqIE1hdGguUEk7XG4gIGNvbnN0IGFyY1NwYW4gPSBNYXRoLlBJIC0gYXJjTWFyZ2luICogMjtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLlBJICsgYXJjTWFyZ2luICsgdCAqIGFyY1NwYW47XG4gICAgY29uc3QgaXgxID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiAociAqIDAuNzgpO1xuICAgIGNvbnN0IGl5MSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogKHIgKiAwLjc4KTtcbiAgICBjb25zdCBpeDIgPSBjeCArIE1hdGguY29zKGFuZ2xlKSAqIChyICogMC45NCk7XG4gICAgY29uc3QgaXkyID0gY3kgKyBNYXRoLnNpbihhbmdsZSkgKiAociAqIDAuOTQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzMyYjIyJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGl4MSwgaXkxKTtcbiAgICBjdHgubGluZVRvKGl4MiwgaXkyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBseCA9IGN4ICsgTWF0aC5jb3MoYW5nbGUpICogKHIgKiAwLjYxKTtcbiAgICBjb25zdCBseSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogKHIgKiAwLjYxKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzYzMzMjgnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA4IDogOS41fXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGAkJHtNYXRoLnJvdW5kKHQgKiBsZXZlbC55TWF4KX1gLCBseCwgbHkpO1xuICB9XG5cbiAgLy8gTmVlZGxlXG4gIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBuZWVkbGVWYWx1ZSAvIE1hdGgubWF4KDEsIGxldmVsLnlNYXgpKSk7XG4gIGNvbnN0IG5BbmdsZSA9IE1hdGguUEkgKyBhcmNNYXJnaW4gKyBub3JtICogYXJjU3BhbjtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyNjOTJhMmEnO1xuICBjdHgubGluZVdpZHRoID0gMi4yO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKG5BbmdsZSkgKiAociAqIDAuODUpLCBjeSArIE1hdGguc2luKG5BbmdsZSkgKiAociAqIDAuODUpKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFBpdm90IGNhcFxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMmEyMjFhJztcbiAgY3R4LmZpbGwoKTtcblxuICAvLyBEaWdpdGFsIHJlYWRvdXQganVzdCBiZWxvdyBkaWFsXG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZmYjQzYic7XG4gIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KGBPVVRQVVQ6ICQke25lZWRsZVZhbHVlLnRvRml4ZWQoMCl9YCwgY3gsIGN5ICsgNSk7XG5cbiAgLy8gQ3VzdG9tZXIgbWV0ZXIgcXVldWUgY2hpcHNcbiAgY29uc3QgcXVldWVZID0gY3kgKyAoY29tcGFjdCA/IDIyIDogMjgpO1xuICBjb25zdCBjaGlwQ291bnQgPSBtZXRlclJlc3VsdHMubGVuZ3RoO1xuICBjb25zdCBjaGlwR2FwID0gNDtcbiAgY29uc3QgYXZhaWxXID0gbWV0ZXJQYW5lbFJlY3QudyAtIDI0O1xuICBjb25zdCBjaGlwVyA9IChhdmFpbFcgLSBjaGlwR2FwICogKGNoaXBDb3VudCAtIDEpKSAvIE1hdGgubWF4KDEsIGNoaXBDb3VudCk7XG4gIGNvbnN0IGNoaXBIID0gY29tcGFjdCA/IDIyIDogMjg7XG5cbiAgbWV0ZXJSZXN1bHRzLmZvckVhY2goKG1yLCBpKSA9PiB7XG4gICAgY29uc3QgcnggPSBtZXRlclBhbmVsUmVjdC54ICsgMTIgKyBpICogKGNoaXBXICsgY2hpcEdhcCk7XG4gICAgY29uc3QgYmcgPVxuICAgICAgbXIuc3RhdHVzID09PSAncGFzcydcbiAgICAgICAgPyAnIzE0MzMyMidcbiAgICAgICAgOiBtci5zdGF0dXMgPT09ICd0ZXN0aW5nJ1xuICAgICAgICAgID8gJyMzZDJjMGUnXG4gICAgICAgICAgOiBtci5zdGF0dXMgPT09ICdwZW5kaW5nJ1xuICAgICAgICAgICAgPyAnIzE2MWMyMCdcbiAgICAgICAgICAgIDogJyMzZDE1MTgnO1xuICAgIGNvbnN0IGJvcmRlciA9XG4gICAgICBtci5zdGF0dXMgPT09ICdwYXNzJ1xuICAgICAgICA/ICcjNGFkZTgwJ1xuICAgICAgICA6IG1yLnN0YXR1cyA9PT0gJ3Rlc3RpbmcnXG4gICAgICAgICAgPyAnI2ZmYjQzYidcbiAgICAgICAgICA6IG1yLnN0YXR1cyA9PT0gJ3BlbmRpbmcnXG4gICAgICAgICAgICA/ICcjNDc1NDVjJ1xuICAgICAgICAgICAgOiAnI2ZmNGQ0ZCc7XG5cbiAgICBkcmF3UGFuZWxGcmFtZShjdHgsIHsgeDogcngsIHk6IHF1ZXVlWSwgdzogY2hpcFcsIGg6IGNoaXBIIH0sIGJnLCBib3JkZXIsIDQpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICBtci5zdGF0dXMgPT09ICdwYXNzJ1xuICAgICAgICA/ICcjOWNmNWJjJ1xuICAgICAgICA6IG1yLnN0YXR1cyA9PT0gJ3Rlc3RpbmcnXG4gICAgICAgICAgPyAnI2ZmZTVhZCdcbiAgICAgICAgICA6IG1yLnN0YXR1cyA9PT0gJ3BlbmRpbmcnXG4gICAgICAgICAgICA/ICcjYjhjNGNjJ1xuICAgICAgICAgICAgOiAnI2ZmYThhOCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDkuNSA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY29uc3QgbWFyayA9IG1yLnN0YXR1cyA9PT0gJ3Bhc3MnID8gJ1x1MjcxMycgOiBtci5zdGF0dXMgPT09ICdwZW5kaW5nJyB8fCBtci5zdGF0dXMgPT09ICd0ZXN0aW5nJyA/ICcnIDogJ1x1MjcxNyc7XG4gICAgY3R4LmZpbGxUZXh0KGB4PSR7bXIueH0ke21hcmt9YCwgcnggKyBjaGlwVyAvIDIsIHF1ZXVlWSArIGNoaXBIIC8gMiArIDAuNSk7XG4gIH0pO1xuXG4gIC8vIERpYWdub3N0aWMgc3RhdHVzIGJhbm5lciBiZXR3ZWVuIHF1ZXVlIGFuZCBSdW4gYnV0dG9uICh3cmFwcGVkIGNsZWFubHkgdXAgdG8gMiBsaW5lcylcbiAgY29uc3QgYmFubmVyWSA9IHF1ZXVlWSArIGNoaXBIICsgKGNvbXBhY3QgPyA1IDogOCk7XG4gIGNvbnN0IGJhbm5lckggPSBNYXRoLm1heCgxOCwgcnVuQnRuLnkgLSBiYW5uZXJZIC0gNik7XG4gIGNvbnN0IHRvbmVDb2xvcnMgPSB7XG4gICAgaW5mbzogeyBiZzogJyMxNTFjMjAnLCBib3JkZXI6ICcjM2Q0YzU0JywgZmc6ICcjY2ZkOWRmJyB9LFxuICAgIG9rOiB7IGJnOiAnIzEyMjkxYycsIGJvcmRlcjogJyMzY2EzNjQnLCBmZzogJyM5ZWYyYmQnIH0sXG4gICAgd2FybjogeyBiZzogJyMyZTIzMTAnLCBib3JkZXI6ICcjYzk4YTNlJywgZmc6ICcjZmZkZjllJyB9LFxuICAgIGVycm9yOiB7IGJnOiAnIzMzMTQxNycsIGJvcmRlcjogJyNlMDQ4NDgnLCBmZzogJyNmZmIzYjMnIH0sXG4gIH1bc3RhdHVzQmFubmVyLnRvbmVdO1xuXG4gIGlmIChiYW5uZXJIID49IDE4KSB7XG4gICAgZHJhd1BhbmVsRnJhbWUoXG4gICAgICBjdHgsXG4gICAgICB7IHg6IG1ldGVyUGFuZWxSZWN0LnggKyAxMiwgeTogYmFubmVyWSwgdzogbWV0ZXJQYW5lbFJlY3QudyAtIDI0LCBoOiBiYW5uZXJIIH0sXG4gICAgICB0b25lQ29sb3JzLmJnLFxuICAgICAgdG9uZUNvbG9ycy5ib3JkZXIsXG4gICAgICA0XG4gICAgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdG9uZUNvbG9ycy5mZztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOS41IDogMTF9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjb25zdCBsaW5lcyA9IHdyYXBMaW5lcyhjdHgsIHN0YXR1c0Jhbm5lci50ZXh0LCBtZXRlclBhbmVsUmVjdC53IC0gNDAsIGJhbm5lckggPj0gMzQgPyAyIDogMSk7XG4gICAgY29uc3QgbGluZUggPSBjb21wYWN0ID8gMTIgOiAxNTtcbiAgICBjb25zdCB0b3RhbEggPSAobGluZXMubGVuZ3RoIC0gMSkgKiBsaW5lSDtcbiAgICBsaW5lcy5mb3JFYWNoKChsaW5lLCBpZHgpID0+IHtcbiAgICAgIGN0eC5maWxsVGV4dChsaW5lLCBtZXRlclBhbmVsUmVjdC54ICsgbWV0ZXJQYW5lbFJlY3QudyAvIDIsIGJhbm5lclkgKyBiYW5uZXJIIC8gMiAtIHRvdGFsSCAvIDIgKyBpZHggKiBsaW5lSCk7XG4gICAgfSk7XG4gIH1cblxuICAvLyBCaWcgdGFjdGlsZSBSVU4gTUVURVJTIGJ1dHRvblxuICBjb25zdCBidG5HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHJ1bkJ0bi54LCBydW5CdG4ueSwgcnVuQnRuLngsIHJ1bkJ0bi55ICsgcnVuQnRuLmgpO1xuICBpZiAoaXNUZXN0aW5nKSB7XG4gICAgYnRuR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNjNDQ1MzYnKTtcbiAgICBidG5HcmFkLmFkZENvbG9yU3RvcCgxLCAnIzhjMjgxZicpO1xuICB9IGVsc2Uge1xuICAgIGJ0bkdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZiZTRmJyk7XG4gICAgYnRuR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNkNjdlMTYnKTtcbiAgfVxuICBjdHguc2F2ZSgpO1xuICByb3VuZFJlY3RQYXRoKGN0eCwgcnVuQnRuLngsIHJ1bkJ0bi55LCBydW5CdG4udywgcnVuQnRuLmgsIDcpO1xuICBjdHguZmlsbFN0eWxlID0gYnRuR3JhZDtcbiAgY3R4LnNoYWRvd0NvbG9yID0gaXNUZXN0aW5nID8gJ3JnYmEoMjI0LCA3MiwgNzIsIDAuMzUpJyA6ICdyZ2JhKDI1NSwgMTgwLCA1OSwgMC4zNSknO1xuICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICBjdHguZmlsbCgpO1xuICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGlzVGVzdGluZyA/ICcjZmZiM2IzJyA6ICcjZmZlNmFkJztcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguZmlsbFN0eWxlID0gaXNUZXN0aW5nID8gJyNmZmY1ZjUnIDogJyMxNzEyMGMnO1xuICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTQgOiAxOH1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gIGN0eC5maWxsVGV4dChpc1Rlc3RpbmcgPyAnU1RPUCBURVNUJyA6ICdcdTI1QjYgUlVOIE1FVEVSUycsIHJ1bkJ0bi54ICsgcnVuQnRuLncgLyAyLCBydW5CdG4ueSArIHJ1bkJ0bi5oIC8gMiArIDEpO1xuICBjdHgucmVzdG9yZSgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3U3BhcmtzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzcGFya3M6IFNwYXJrUGFydGljbGVbXSk6IHZvaWQge1xuICBpZiAoc3BhcmtzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICBjdHguc2F2ZSgpO1xuICBmb3IgKGNvbnN0IHMgb2Ygc3BhcmtzKSB7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHMuY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocy54LCBzLnkpO1xuICAgIGN0eC5saW5lVG8ocy54IC0gcy52eCAqIDAuMDMsIHMueSAtIHMudnkgKiAwLjAzKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbiAgY3R4LnJlc3RvcmUoKTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU3dpdGNoYm9hcmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgZXZhbFJ1bGUsXG4gIGV2YWx1YXRlVGFyZ2V0QXQsXG4gIGdldFJ1bGVCeUlkLFxuICBMRVZFTFMsXG4gIHBvaW50SW5JbnRlcnZhbCxcbiAgdmFsaWRhdGVCb2FyZCxcbn0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgY29tcHV0ZUxheW91dCwgcmVuZGVyR2FtZSwgdHlwZSBCb2FyZExheW91dCB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUge1xuICBCb2FyZFZhbGlkYXRpb24sXG4gIERvbWFpbkludGVydmFsLFxuICBMZXZlbENvbmZpZyxcbiAgTWV0ZXJUZXN0UmVzdWx0LFxuICBSZWN0LFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG4gIFNwYXJrUGFydGljbGUsXG4gIFRhcmlmZlJ1bGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFNoaWZ0OiAwLFxuICBjbGVhcmVkU2hpZnRzOiBbXSxcbiAgaGlnaFNjb3JlOiAwLFxufTtcblxuZnVuY3Rpb24gcG9pbnRJblJlY3QocHg6IG51bWJlciwgcHk6IG51bWJlciwgcjogUmVjdCk6IGJvb2xlYW4ge1xuICByZXR1cm4gcHggPj0gci54ICYmIHB4IDw9IHIueCArIHIudyAmJiBweSA+PSByLnkgJiYgcHkgPD0gci55ICsgci5oO1xufVxuXG5jbGFzcyBUYXJpZmZTd2l0Y2hib2FyZEdhbWUge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgU3dpdGNoYm9hcmRBdWRpbygpO1xuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzaGlmdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYXR0ZW1wdHNPblNoaWZ0ID0gMDtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIHByaXZhdGUgaW50ZXJ2YWxzOiBEb21haW5JbnRlcnZhbFtdID0gW107XG4gIHByaXZhdGUgbmV4dEl2VWlkID0gMTtcbiAgcHJpdmF0ZSBzZWxlY3RlZEludGVydmFsSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHZhbGlkYXRpb246IEJvYXJkVmFsaWRhdGlvbiA9IHtcbiAgICBjb25mbGljdHM6IFtdLFxuICAgIGdhcHM6IFtdLFxuICAgIHVud2lyZWRDb3VudDogMCxcbiAgICB2YWxpZEludGVydmFsQ291bnQ6IDAsXG4gICAgaXNDbGVhbjogZmFsc2UsXG4gIH07XG5cbiAgcHJpdmF0ZSBtZXRlclJlc3VsdHM6IE1ldGVyVGVzdFJlc3VsdFtdID0gW107XG4gIHByaXZhdGUgaXNUZXN0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgYWN0aXZlTWV0ZXJJZHggPSAtMTtcbiAgcHJpdmF0ZSBwcm9iZVggPSAwO1xuICBwcml2YXRlIHByb2JlUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIG1ldGVyU3RlcFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZWVkbGVWYWx1ZSA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0TmVlZGxlVmFsdWUgPSAwO1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lcjogeyB0ZXh0OiBzdHJpbmc7IHRvbmU6ICdpbmZvJyB8ICdvaycgfCAnd2FybicgfCAnZXJyb3InIH0gPSB7XG4gICAgdGV4dDogJ1dpcmUgZWFjaCBpbnRlcnZhbCAmIHRhcCBSVU4gTUVURVJTLicsXG4gICAgdG9uZTogJ2luZm8nLFxuICB9O1xuXG4gIHByaXZhdGUgZHJhZ2dpbmdCb3VuZGFyeTogeyBsZWZ0SWQ6IHN0cmluZzsgcmlnaHRJZDogc3RyaW5nOyBjdXJyZW50WDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ1J1bGU6IHsgcnVsZTogVGFyaWZmUnVsZTsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGhvdmVySW50ZXJ2YWxJZDogc3RyaW5nIHwgbnVsbDsgc3RhcnRYOiBudW1iZXI7IHN0YXJ0WTogbnVtYmVyOyBtb3ZlZDogYm9vbGVhbiB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya0FjY3VtID0gMDtcblxuICBwcml2YXRlIGxheW91dDogQm9hcmRMYXlvdXQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuXG4gIC8vIERPTSBvdmVybGF5c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWxwT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxFeWVicm93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsU3RhdHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsUHJpbWFyeUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTZWNvbmRhcnlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcycpO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtb3ZlcmxheScpITtcbiAgICB0aGlzLmhlbHBPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlbHAtb3ZlcmxheScpITtcbiAgICB0aGlzLm1vZGFsRXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1leWVicm93JykhO1xuICAgIHRoaXMubW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpITtcbiAgICB0aGlzLm1vZGFsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhO1xuICAgIHRoaXMubW9kYWxTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1zdGF0cycpITtcbiAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1wcmltYXJ5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubW9kYWxTZWNvbmRhcnlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtc2Vjb25kYXJ5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvcGFuZWxfYmcucG5nJztcblxuICAgIHRoaXMubG9hZFNoaWZ0KDApO1xuICAgIHRoaXMubGF5b3V0ID0gY29tcHV0ZUxheW91dCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCwgdGhpcy5jdXJyZW50TGV2ZWwoKSwgdGhpcy5pbnRlcnZhbHMsIExFVkVMUy5sZW5ndGgpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIC8vIFdhaXQgZm9yIGZvbnRzIHNvIGNhbnZhcyB0ZXh0IHVzZXMgQ2hha3JhIFBldGNoICYgU3BhY2UgTW9ubyBjbGVhbmx5XG4gICAgdm9pZCBkb2N1bWVudC5mb250cy5yZWFkeS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudExldmVsKCk6IExldmVsQ29uZmlnIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMuc2hpZnRJbmRleF0gPz8gTEVWRUxTWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGE+KCd0YXJpZmZfc3dpdGNoYm9hcmRfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgdW5sb2NrZWRTaGlmdDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC51bmxvY2tlZFNoaWZ0KVxuICAgICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGxvYWRlZC51bmxvY2tlZFNoaWZ0KSlcbiAgICAgICAgICA6IDAsXG4gICAgICAgIGNsZWFyZWRTaGlmdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNsZWFyZWRTaGlmdHMpID8gbG9hZGVkLmNsZWFyZWRTaGlmdHMgOiBbXSxcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmhpZ2hTY29yZSkgPyBsb2FkZWQuaGlnaFNjb3JlIDogMCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgdGFyaWZmX3N3aXRjaGJvYXJkX3NhdmU6IHRoaXMuc2F2ZURhdGEgfSksIHsgaW50ZXJ2YWxNczogMTUwMDAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCd0YXJpZmZfc3dpdGNoYm9hcmRfc2F2ZScsIHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZVBvaW50ZXJEb3duKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXApO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdGhpcy5oYW5kbGVQb2ludGVyVXApO1xuXG4gICAgLy8gU3RhcnQgQ1RBIChjbGljayBhbnl3aGVyZSBvbiBTdGFydCBidXR0b24gb3IgdGl0bGUgYmFja2Ryb3ApXG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJyk7XG4gICAgc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmJlZ2luUGxheSgpO1xuICAgIH0pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHRoaXMuYmVnaW5QbGF5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKHRydWUpO1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMubG9hZFNoaWZ0KDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMubG9hZFNoaWZ0KE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLnNoaWZ0SW5kZXggKyAxKSk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKGZhbHNlKTtcbiAgICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRTaGlmdCh0aGlzLnNoaWZ0SW5kZXgpO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWxwLWNsb3NlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKGZhbHNlKTtcbiAgICAgIHRoaXMuaGVscE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luUGxheSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTd2l0Y2hDbGljayh0cnVlKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmxheW91dCA9IGNvbXB1dGVMYXlvdXQodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQsIHRoaXMuY3VycmVudExldmVsKCksIHRoaXMuaW50ZXJ2YWxzLCBMRVZFTFMubGVuZ3RoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93biA9IChlOiBLZXlib2FyZEV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYmVnaW5QbGF5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmhlbHBPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHRoaXMuaGVscE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmICh0aGlzLmlzVGVzdGluZykgdGhpcy5zdG9wTWV0ZXJzKCk7XG4gICAgICBlbHNlIHRoaXMucnVuTWV0ZXJzKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgIHRoaXMubG9hZFNoaWZ0KHRoaXMuc2hpZnRJbmRleCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTd2l0Y2hDbGljayhmYWxzZSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgY29uc3Qgc29ydGVkID0gWy4uLnRoaXMuaW50ZXJ2YWxzXS5zb3J0KChhLCBiKSA9PiBhLnN0YXJ0IC0gYi5zdGFydCk7XG4gICAgICBjb25zdCBpZHggPSBzb3J0ZWQuZmluZEluZGV4KChpdikgPT4gaXYuaWQgPT09IHRoaXMuc2VsZWN0ZWRJbnRlcnZhbElkKTtcbiAgICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gKGlkeCArIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnID8gMSA6IC0xKSArIHNvcnRlZC5sZW5ndGgpICUgc29ydGVkLmxlbmd0aDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEludGVydmFsSWQgPSBzb3J0ZWRbbmV4dElkeF0uaWQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBsb2FkU2hpZnQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2hpZnRJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLmF0dGVtcHRzT25TaGlmdCA9IDA7XG4gICAgdGhpcy5pbnRlcnZhbHMgPSBsZXZlbC5pbml0aWFsSW50ZXJ2YWxzLm1hcCgoaXYpID0+ICh7XG4gICAgICBpZDogYGl2XyR7dGhpcy5uZXh0SXZVaWQrK31gLFxuICAgICAgc3RhcnQ6IGl2LnN0YXJ0LFxuICAgICAgZW5kOiBpdi5lbmQsXG4gICAgICBsZWZ0Q2xvc2VkOiBpdi5sZWZ0Q2xvc2VkLFxuICAgICAgcmlnaHRDbG9zZWQ6IGl2LnJpZ2h0Q2xvc2VkLFxuICAgICAgcnVsZUlkOiBpdi5ydWxlSWQsXG4gICAgfSkpO1xuICAgIHRoaXMuc2VsZWN0ZWRJbnRlcnZhbElkID0gdGhpcy5pbnRlcnZhbHNbMF0/LmlkID8/IG51bGw7XG4gICAgdGhpcy5zdG9wTWV0ZXJzKCk7XG4gICAgdGhpcy5yZXNldE1ldGVyUmVzdWx0cygpO1xuICAgIHRoaXMucmV2YWxpZGF0ZShmYWxzZSk7XG4gICAgdGhpcy5sYXlvdXQgPSBjb21wdXRlTGF5b3V0KHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCBsZXZlbCwgdGhpcy5pbnRlcnZhbHMsIExFVkVMUy5sZW5ndGgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0TWV0ZXJSZXN1bHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLm1ldGVyUmVzdWx0cyA9IGxldmVsLnRlc3RNZXRlcnMubWFwKCh4KSA9PiAoe1xuICAgICAgeCxcbiAgICAgIGV4cGVjdGVkOiBldmFsdWF0ZVRhcmdldEF0KGxldmVsLCB4KSxcbiAgICAgIGFjdHVhbDogbnVsbCxcbiAgICAgIHN0YXR1czogJ3BlbmRpbmcnLFxuICAgICAgbWVzc2FnZTogJycsXG4gICAgICBtYXRjaGVkSW50ZXJ2YWxJZDogbnVsbCxcbiAgICB9KSk7XG4gICAgdGhpcy5hY3RpdmVNZXRlcklkeCA9IC0xO1xuICAgIHRoaXMucHJvYmVYID0gMDtcbiAgICB0aGlzLnByb2JlUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMudGFyZ2V0TmVlZGxlVmFsdWUgPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSByZXZhbGlkYXRlKHBsYXlBbGVydFNmeDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHByZXZDb25mbGljdHMgPSB0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aDtcbiAgICB0aGlzLnZhbGlkYXRpb24gPSB2YWxpZGF0ZUJvYXJkKHRoaXMuY3VycmVudExldmVsKCksIHRoaXMuaW50ZXJ2YWxzKTtcblxuICAgIGlmICh0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyID0geyB0ZXh0OiB0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzWzBdLnJlYXNvbiwgdG9uZTogJ2Vycm9yJyB9O1xuICAgICAgaWYgKHBsYXlBbGVydFNmeCAmJiB0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aCA+PSBwcmV2Q29uZmxpY3RzKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNob3J0Q2lyY3VpdCgpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzQXRYKHRoaXMudmFsaWRhdGlvbi5jb25mbGljdHNbMF0ueCwgMTQpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy52YWxpZGF0aW9uLmdhcHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIgPSB7IHRleHQ6IHRoaXMudmFsaWRhdGlvbi5nYXBzWzBdLnJlYXNvbiwgdG9uZTogJ3dhcm4nIH07XG4gICAgfSBlbHNlIGlmICh0aGlzLnZhbGlkYXRpb24udW53aXJlZENvdW50ID4gMCkge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIgPSB7XG4gICAgICAgIHRleHQ6IGAke3RoaXMudmFsaWRhdGlvbi51bndpcmVkQ291bnR9IHBhbmVsJHt0aGlzLnZhbGlkYXRpb24udW53aXJlZENvdW50ID4gMSA/ICdzJyA6ICcnfSB1bndpcmVkLiBTZWxlY3QgJiB0YXAgYSBydWxlLmAsXG4gICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyID0geyB0ZXh0OiAnR3JpZCB3aXJlZCBjbGVhbmx5LiBQcmVzcyBSVU4gTUVURVJTIScsIHRvbmU6ICdvaycgfTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3NBdFgoeFZhbDogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHggPSB0aGlzLmxheW91dC54VG9QeCh4VmFsKTtcbiAgICBjb25zdCBweVNjb3BlID0gdGhpcy5sYXlvdXQucGxvdFJlY3QueSArIHRoaXMubGF5b3V0LnBsb3RSZWN0LmggKiAwLjU7XG4gICAgY29uc3QgcHlSYWlsID0gdGhpcy5sYXlvdXQuc3dpdGNoYm9hcmRSZWN0LnkgKyB0aGlzLmxheW91dC5zd2l0Y2hib2FyZFJlY3QuaCAqIDAuNjtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyNmZmY1Y2MnLCAnI2ZmY2Y2ZScsICcjZmY1NzU3J107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBvcmlnaW5ZID0gaSAlIDIgPT09IDAgPyBweVNjb3BlIDogcHlSYWlsO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBweCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHk6IG9yaWdpblkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNixcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0MCxcbiAgICAgICAgbGlmZTogMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3BsaXRTZWxlY3RlZEludGVydmFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmludGVydmFscy5sZW5ndGggPj0gNSkgcmV0dXJuO1xuICAgIGNvbnN0IHNvcnRlZCA9IFsuLi50aGlzLmludGVydmFsc10uc29ydCgoYSwgYikgPT4gYS5zdGFydCAtIGIuc3RhcnQpO1xuICAgIGxldCB0YXJnZXQgPSBzb3J0ZWQuZmluZCgoaXYpID0+IGl2LmlkID09PSB0aGlzLnNlbGVjdGVkSW50ZXJ2YWxJZCk7XG4gICAgaWYgKCF0YXJnZXQgfHwgdGFyZ2V0LmVuZCAtIHRhcmdldC5zdGFydCA8IDIpIHtcbiAgICAgIHRhcmdldCA9IHNvcnRlZC5yZWR1Y2UoKGJlc3QsIGl2KSA9PiAoaXYuZW5kIC0gaXYuc3RhcnQgPiBiZXN0LmVuZCAtIGJlc3Quc3RhcnQgPyBpdiA6IGJlc3QpLCBzb3J0ZWRbMF0pO1xuICAgIH1cbiAgICBpZiAoIXRhcmdldCB8fCB0YXJnZXQuZW5kIC0gdGFyZ2V0LnN0YXJ0IDwgMikgcmV0dXJuO1xuXG4gICAgY29uc3QgbWlkID0gTWF0aC5mbG9vcigodGFyZ2V0LnN0YXJ0ICsgdGFyZ2V0LmVuZCkgLyAyKTtcbiAgICBjb25zdCBvbGRFbmQgPSB0YXJnZXQuZW5kO1xuICAgIGNvbnN0IG9sZFJpZ2h0Q2xvc2VkID0gdGFyZ2V0LnJpZ2h0Q2xvc2VkO1xuICAgIHRhcmdldC5lbmQgPSBtaWQ7XG4gICAgdGFyZ2V0LnJpZ2h0Q2xvc2VkID0gZmFsc2U7IC8vIERlZmF1bHQgY2xlYW4gc3BsaXQgW3N0YXJ0LCBtaWQpIGFuZCBbbWlkLCBlbmRdXG5cbiAgICBjb25zdCBuZXdJdjogRG9tYWluSW50ZXJ2YWwgPSB7XG4gICAgICBpZDogYGl2XyR7dGhpcy5uZXh0SXZVaWQrK31gLFxuICAgICAgc3RhcnQ6IG1pZCxcbiAgICAgIGVuZDogb2xkRW5kLFxuICAgICAgbGVmdENsb3NlZDogdHJ1ZSxcbiAgICAgIHJpZ2h0Q2xvc2VkOiBvbGRSaWdodENsb3NlZCxcbiAgICAgIHJ1bGVJZDogbnVsbCxcbiAgICB9O1xuICAgIHRoaXMuaW50ZXJ2YWxzLnB1c2gobmV3SXYpO1xuICAgIHRoaXMuaW50ZXJ2YWxzLnNvcnQoKGEsIGIpID0+IGEuc3RhcnQgLSBiLnN0YXJ0KTtcbiAgICB0aGlzLnNlbGVjdGVkSW50ZXJ2YWxJZCA9IG5ld0l2LmlkO1xuICAgIHRoaXMuc3RvcE1ldGVycygpO1xuICAgIHRoaXMucmVzZXRNZXRlclJlc3VsdHMoKTtcbiAgICB0aGlzLmxheW91dCA9IGNvbXB1dGVMYXlvdXQodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQsIHRoaXMuY3VycmVudExldmVsKCksIHRoaXMuaW50ZXJ2YWxzLCBMRVZFTFMubGVuZ3RoKTtcbiAgICB0aGlzLnJldmFsaWRhdGUodHJ1ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoQ2xpY2sodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIG1lcmdlU2VsZWN0ZWRJbnRlcnZhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnRlcnZhbHMubGVuZ3RoIDw9IDEpIHJldHVybjtcbiAgICB0aGlzLmludGVydmFscy5zb3J0KChhLCBiKSA9PiBhLnN0YXJ0IC0gYi5zdGFydCk7XG4gICAgbGV0IGlkeCA9IHRoaXMuaW50ZXJ2YWxzLmZpbmRJbmRleCgoaXYpID0+IGl2LmlkID09PSB0aGlzLnNlbGVjdGVkSW50ZXJ2YWxJZCk7XG4gICAgaWYgKGlkeCA8IDApIGlkeCA9IHRoaXMuaW50ZXJ2YWxzLmxlbmd0aCAtIDE7XG4gICAgaWYgKGlkeCA9PT0gdGhpcy5pbnRlcnZhbHMubGVuZ3RoIC0gMSkgaWR4LS07XG5cbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5pbnRlcnZhbHNbaWR4XTtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuaW50ZXJ2YWxzW2lkeCArIDFdO1xuICAgIGxlZnQuZW5kID0gcmlnaHQuZW5kO1xuICAgIGxlZnQucmlnaHRDbG9zZWQgPSByaWdodC5yaWdodENsb3NlZDtcbiAgICB0aGlzLmludGVydmFscy5zcGxpY2UoaWR4ICsgMSwgMSk7XG4gICAgdGhpcy5zZWxlY3RlZEludGVydmFsSWQgPSBsZWZ0LmlkO1xuICAgIHRoaXMuc3RvcE1ldGVycygpO1xuICAgIHRoaXMucmVzZXRNZXRlclJlc3VsdHMoKTtcbiAgICB0aGlzLmxheW91dCA9IGNvbXB1dGVMYXlvdXQodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQsIHRoaXMuY3VycmVudExldmVsKCksIHRoaXMuaW50ZXJ2YWxzLCBMRVZFTFMubGVuZ3RoKTtcbiAgICB0aGlzLnJldmFsaWRhdGUodHJ1ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U3dpdGNoQ2xpY2soZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDYW52YXNQb2ludChlOiBQb2ludGVyRXZlbnQpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogZS5jbGllbnRYIC0gcmVjdC5sZWZ0LFxuICAgICAgeTogZS5jbGllbnRZIC0gcmVjdC50b3AsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlckRvd24gPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuaGVscE92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmdldENhbnZhc1BvaW50KGUpO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIC8vIDEuIEhlYWRlciBidXR0b25zXG4gICAgaWYgKHBvaW50SW5SZWN0KHgsIHksIEwubXV0ZUJ0bikpIHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHBvaW50SW5SZWN0KHgsIHksIEwuaGVscEJ0bikpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKHRydWUpO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHBvaW50SW5SZWN0KHgsIHksIEwucmVzZXRCdG4pKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTd2l0Y2hDbGljayhmYWxzZSk7XG4gICAgICB0aGlzLmxvYWRTaGlmdCh0aGlzLnNoaWZ0SW5kZXgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHBpbGwgb2YgTC5zaGlmdFBpbGxzKSB7XG4gICAgICBpZiAocG9pbnRJblJlY3QoeCwgeSwgcGlsbC5yZWN0KSkge1xuICAgICAgICBpZiAocGlsbC5zaGlmdEluZGV4IDw9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTaGlmdCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKHRydWUpO1xuICAgICAgICAgIHRoaXMubG9hZFNoaWZ0KHBpbGwuc2hpZnRJbmRleCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFJ1biAvIFN0b3AgTWV0ZXJzIGJ1dHRvblxuICAgIGlmIChwb2ludEluUmVjdCh4LCB5LCBMLnJ1bkJ0bikpIHtcbiAgICAgIGlmICh0aGlzLmlzVGVzdGluZykgdGhpcy5zdG9wTWV0ZXJzKCk7XG4gICAgICBlbHNlIHRoaXMucnVuTWV0ZXJzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMy4gU3BsaXQgLyBNZXJnZSBidXR0b25zXG4gICAgaWYgKHBvaW50SW5SZWN0KHgsIHksIEwuc3BsaXRCdG4pKSB7XG4gICAgICB0aGlzLnNwbGl0U2VsZWN0ZWRJbnRlcnZhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAocG9pbnRJblJlY3QoeCwgeSwgTC5tZXJnZUJ0bikpIHtcbiAgICAgIHRoaXMubWVyZ2VTZWxlY3RlZEludGVydmFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gNC4gRHJhZ2dhYmxlIGJyYXNzIGJvdW5kYXJ5IGhhbmRsZXMgKGNoZWNrIGJlZm9yZSBwYW5lbHMhKVxuICAgIGZvciAoY29uc3QgaGFuZGxlIG9mIEwuYm91bmRhcnlIYW5kbGVzKSB7XG4gICAgICBpZiAocG9pbnRJblJlY3QoeCwgeSwgaGFuZGxlLnJlY3QpKSB7XG4gICAgICAgIHRoaXMuc3RvcE1ldGVycygpO1xuICAgICAgICB0aGlzLmRyYWdnaW5nQm91bmRhcnkgPSB7XG4gICAgICAgICAgbGVmdElkOiBoYW5kbGUubGVmdEludGVydmFsSWQsXG4gICAgICAgICAgcmlnaHRJZDogaGFuZGxlLnJpZ2h0SW50ZXJ2YWxJZCxcbiAgICAgICAgICBjdXJyZW50WDogaGFuZGxlLnhWYWwsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIEVuZHBvaW50IHJpbmcgc3dpdGNoZXMgKGdlbmVyb3VzIDIycHgrIHRvdWNoIHJhZGl1cylcbiAgICBmb3IgKGNvbnN0IHJpbmcgb2YgTC5lbmRwb2ludFJpbmdzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4IC0gcmluZy5jeCwgeSAtIHJpbmcuY3kpO1xuICAgICAgaWYgKGRpc3QgPD0gTWF0aC5tYXgocmluZy5yICsgOCwgMjIpKSB7XG4gICAgICAgIGNvbnN0IGl2ID0gdGhpcy5pbnRlcnZhbHMuZmluZCgoaSkgPT4gaS5pZCA9PT0gcmluZy5pbnRlcnZhbElkKTtcbiAgICAgICAgaWYgKGl2KSB7XG4gICAgICAgICAgdGhpcy5zdG9wTWV0ZXJzKCk7XG4gICAgICAgICAgdGhpcy5yZXNldE1ldGVyUmVzdWx0cygpO1xuICAgICAgICAgIGlmIChyaW5nLnNpZGUgPT09ICdsZWZ0JykgaXYubGVmdENsb3NlZCA9ICFpdi5sZWZ0Q2xvc2VkO1xuICAgICAgICAgIGVsc2UgaXYucmlnaHRDbG9zZWQgPSAhaXYucmlnaHRDbG9zZWQ7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZEludGVydmFsSWQgPSBpdi5pZDtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTd2l0Y2hDbGljayhyaW5nLnNpZGUgPT09ICdsZWZ0JyA/IGl2LmxlZnRDbG9zZWQgOiBpdi5yaWdodENsb3NlZCk7XG4gICAgICAgICAgdGhpcy5yZXZhbGlkYXRlKHRydWUpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBJbnRlcnZhbCBwYW5lbCBzZWxlY3Rpb25cbiAgICBmb3IgKGNvbnN0IHBhbmVsIG9mIEwuaW50ZXJ2YWxQYW5lbHMpIHtcbiAgICAgIGlmIChwb2ludEluUmVjdCh4LCB5LCBwYW5lbC5yZWN0KSkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkSW50ZXJ2YWxJZCA9IHBhbmVsLmludGVydmFsSWQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDcuIFJ1bGUgbW9kdWxlIGNhcmRzIChzdXBwb3J0cyB0YXAtdG8tYXNzaWduIEFORCBkcmFnLWFuZC1kcm9wKVxuICAgIGZvciAoY29uc3QgY2FyZCBvZiBMLnJ1bGVDYXJkcykge1xuICAgICAgaWYgKHBvaW50SW5SZWN0KHgsIHksIGNhcmQucmVjdCkpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1J1bGUgPSB7XG4gICAgICAgICAgcnVsZTogY2FyZC5ydWxlLFxuICAgICAgICAgIHgsXG4gICAgICAgICAgeSxcbiAgICAgICAgICBob3ZlckludGVydmFsSWQ6IG51bGwsXG4gICAgICAgICAgc3RhcnRYOiB4LFxuICAgICAgICAgIHN0YXJ0WTogeSxcbiAgICAgICAgICBtb3ZlZDogZmFsc2UsXG4gICAgICAgIH07XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZSA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuZ2V0Q2FudmFzUG9pbnQoZSk7XG5cbiAgICBpZiAodGhpcy5kcmFnZ2luZ0JvdW5kYXJ5KSB7XG4gICAgICBjb25zdCBsZWZ0ID0gdGhpcy5pbnRlcnZhbHMuZmluZCgoaSkgPT4gaS5pZCA9PT0gdGhpcy5kcmFnZ2luZ0JvdW5kYXJ5IS5sZWZ0SWQpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmludGVydmFscy5maW5kKChpKSA9PiBpLmlkID09PSB0aGlzLmRyYWdnaW5nQm91bmRhcnkhLnJpZ2h0SWQpO1xuICAgICAgaWYgKGxlZnQgJiYgcmlnaHQpIHtcbiAgICAgICAgY29uc3QgcmF3WCA9IE1hdGgucm91bmQodGhpcy5sYXlvdXQucHhUb1goeCkpO1xuICAgICAgICBjb25zdCBjbGFtcGVkWCA9IE1hdGgubWF4KGxlZnQuc3RhcnQgKyAxLCBNYXRoLm1pbihyaWdodC5lbmQgLSAxLCByYXdYKSk7XG4gICAgICAgIGlmIChjbGFtcGVkWCAhPT0gbGVmdC5lbmQpIHtcbiAgICAgICAgICBsZWZ0LmVuZCA9IGNsYW1wZWRYO1xuICAgICAgICAgIHJpZ2h0LnN0YXJ0ID0gY2xhbXBlZFg7XG4gICAgICAgICAgdGhpcy5kcmFnZ2luZ0JvdW5kYXJ5LmN1cnJlbnRYID0gY2xhbXBlZFg7XG4gICAgICAgICAgdGhpcy5yZXNldE1ldGVyUmVzdWx0cygpO1xuICAgICAgICAgIHRoaXMubGF5b3V0ID0gY29tcHV0ZUxheW91dCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCwgdGhpcy5jdXJyZW50TGV2ZWwoKSwgdGhpcy5pbnRlcnZhbHMsIExFVkVMUy5sZW5ndGgpO1xuICAgICAgICAgIHRoaXMucmV2YWxpZGF0ZSh0cnVlKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTbGlkZVRpY2soKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmRyYWdnaW5nUnVsZSkge1xuICAgICAgdGhpcy5kcmFnZ2luZ1J1bGUueCA9IHg7XG4gICAgICB0aGlzLmRyYWdnaW5nUnVsZS55ID0geTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHggLSB0aGlzLmRyYWdnaW5nUnVsZS5zdGFydFgsIHkgLSB0aGlzLmRyYWdnaW5nUnVsZS5zdGFydFkpID4gMTApIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1J1bGUubW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgbGV0IGhvdmVyZWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChjb25zdCBwYW5lbCBvZiB0aGlzLmxheW91dC5pbnRlcnZhbFBhbmVscykge1xuICAgICAgICBpZiAocG9pbnRJblJlY3QoeCwgeSwgcGFuZWwucmVjdCkpIHtcbiAgICAgICAgICBob3ZlcmVkID0gcGFuZWwuaW50ZXJ2YWxJZDtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5kcmFnZ2luZ1J1bGUuaG92ZXJJbnRlcnZhbElkID0gaG92ZXJlZDtcbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAgPSAoKTogdm9pZCA9PiB7XG4gICAgaWYgKHRoaXMuZHJhZ2dpbmdCb3VuZGFyeSkge1xuICAgICAgdGhpcy5kcmFnZ2luZ0JvdW5kYXJ5ID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnZ2luZ1J1bGUpIHtcbiAgICAgIGNvbnN0IGRyID0gdGhpcy5kcmFnZ2luZ1J1bGU7XG4gICAgICB0aGlzLmRyYWdnaW5nUnVsZSA9IG51bGw7XG4gICAgICBjb25zdCB0YXJnZXRJZCA9IGRyLm1vdmVkID8gZHIuaG92ZXJJbnRlcnZhbElkIDogdGhpcy5zZWxlY3RlZEludGVydmFsSWQ7XG4gICAgICBpZiAodGFyZ2V0SWQpIHtcbiAgICAgICAgY29uc3QgaXYgPSB0aGlzLmludGVydmFscy5maW5kKChpKSA9PiBpLmlkID09PSB0YXJnZXRJZCk7XG4gICAgICAgIGlmIChpdikge1xuICAgICAgICAgIHRoaXMuc3RvcE1ldGVycygpO1xuICAgICAgICAgIHRoaXMucmVzZXRNZXRlclJlc3VsdHMoKTtcbiAgICAgICAgICBpdi5ydWxlSWQgPSBkci5ydWxlLmlkO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRJbnRlcnZhbElkID0gaXYuaWQ7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5V2lyZVBsdWcoKTtcbiAgICAgICAgICB0aGlzLnJldmFsaWRhdGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHB1YmxpYyBydW5NZXRlcnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnJldmFsaWRhdGUoZmFsc2UpO1xuICAgIHRoaXMuYXR0ZW1wdHNPblNoaWZ0Kys7XG5cbiAgICAvLyBJbW1lZGlhdGUgc2hvcnQtY2lyY3VpdCB0cmlwIVxuICAgIGlmICh0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzWzBdO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIgPSB7IHRleHQ6IGMucmVhc29uLCB0b25lOiAnZXJyb3InIH07XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTaG9ydENpcmN1aXQoKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3NBdFgoYy54LCAyMik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5yZXNldE1ldGVyUmVzdWx0cygpO1xuICAgIHRoaXMuaXNUZXN0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLmFjdGl2ZU1ldGVySWR4ID0gMDtcbiAgICB0aGlzLnByb2JlWCA9IDA7XG4gICAgdGhpcy5wcm9iZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLm1ldGVyU3RlcFRpbWVyID0gMDtcbiAgICB0aGlzLm1ldGVyUmVzdWx0c1swXS5zdGF0dXMgPSAndGVzdGluZyc7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIgPSB7IHRleHQ6IGBSb3V0aW5nIGN1c3RvbWVyIHVzYWdlIHggPSAke3RoaXMubWV0ZXJSZXN1bHRzWzBdLnh9IGtXaFx1MjAyNmAsIHRvbmU6ICdpbmZvJyB9O1xuICAgIHRoaXMuYXVkaW8ucGxheVN3aXRjaENsaWNrKHRydWUpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0b3BNZXRlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5pc1Rlc3RpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZU1ldGVySWR4ID0gLTE7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVBY3RpdmVNZXRlcihtcjogTWV0ZXJUZXN0UmVzdWx0KTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IG1hdGNoaW5nID0gdGhpcy5pbnRlcnZhbHMuZmlsdGVyKChpdikgPT4gcG9pbnRJbkludGVydmFsKGl2LCBtci54KSk7XG5cbiAgICBpZiAobWF0Y2hpbmcubGVuZ3RoID4gMSkge1xuICAgICAgbXIuc3RhdHVzID0gJ3Nob3J0X2NpcmN1aXQnO1xuICAgICAgbXIuYWN0dWFsID0gbnVsbDtcbiAgICAgIG1yLm1lc3NhZ2UgPSBgU0hPUlQtQ0lSQ1VJVCBhdCB4ID0gJHttci54fSEgTXVsdGlwbGUgY2xvc2VkIHBhbmVscyBjbGFpbSB4ID0gJHttci54fS5gO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIgPSB7IHRleHQ6IG1yLm1lc3NhZ2UsIHRvbmU6ICdlcnJvcicgfTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNob3J0Q2lyY3VpdCgpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrc0F0WChtci54LCAyMik7XG4gICAgICB0aGlzLnRhcmdldE5lZWRsZVZhbHVlID0gbGV2ZWwueU1heDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAobWF0Y2hpbmcubGVuZ3RoID09PSAwKSB7XG4gICAgICBtci5zdGF0dXMgPSAnZ2FwJztcbiAgICAgIG1yLmFjdHVhbCA9IG51bGw7XG4gICAgICBtci5tZXNzYWdlID0gYFVOQklMTEVEIEdBUCBhdCB4ID0gJHttci54fSEgQ2xvc2UgYW4gZW5kcG9pbnQgcmluZyAoXHUyNUNGKSBhdCB4ID0gJHttci54fS5gO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIgPSB7IHRleHQ6IG1yLm1lc3NhZ2UsIHRvbmU6ICd3YXJuJyB9O1xuICAgICAgdGhpcy5hdWRpby5wbGF5RmF1bHRUb25lKCk7XG4gICAgICB0aGlzLnRhcmdldE5lZWRsZVZhbHVlID0gMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpdiA9IG1hdGNoaW5nWzBdO1xuICAgIG1yLm1hdGNoZWRJbnRlcnZhbElkID0gaXYuaWQ7XG4gICAgY29uc3QgcnVsZSA9IGdldFJ1bGVCeUlkKGxldmVsLCBpdi5ydWxlSWQpO1xuICAgIGlmICghcnVsZSkge1xuICAgICAgbXIuc3RhdHVzID0gJ3Vud2lyZWQnO1xuICAgICAgbXIuYWN0dWFsID0gbnVsbDtcbiAgICAgIG1yLm1lc3NhZ2UgPSBgVU5XSVJFRCBQQU5FTCBhdCB4ID0gJHttci54fSEgQXR0YWNoIGEgcnVsZSBtb2R1bGUgZmlyc3QuYDtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyID0geyB0ZXh0OiBtci5tZXNzYWdlLCB0b25lOiAnd2FybicgfTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZhdWx0VG9uZSgpO1xuICAgICAgdGhpcy50YXJnZXROZWVkbGVWYWx1ZSA9IDA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgYWN0dWFsID0gZXZhbFJ1bGUocnVsZSwgbXIueCk7XG4gICAgbXIuYWN0dWFsID0gYWN0dWFsO1xuICAgIHRoaXMudGFyZ2V0TmVlZGxlVmFsdWUgPSBhY3R1YWw7XG5cbiAgICBpZiAoTWF0aC5hYnMoYWN0dWFsIC0gbXIuZXhwZWN0ZWQpIDwgMWUtNikge1xuICAgICAgbXIuc3RhdHVzID0gJ3Bhc3MnO1xuICAgICAgbXIubWVzc2FnZSA9IGB4ID0gJHttci54fSBrV2ggXHUyMTkyICQke2FjdHVhbH0gdmVyaWZpZWQhYDtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyID0geyB0ZXh0OiBtci5tZXNzYWdlLCB0b25lOiAnb2snIH07XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlNZXRlclBhc3MoYWN0dWFsLCBsZXZlbC55TWF4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgbXIuc3RhdHVzID0gJ3dyb25nX3JhdGUnO1xuICAgICAgbXIubWVzc2FnZSA9IGBSQVRFIE1JU01BVENIIGF0IHggPSAke21yLnh9OiBHb3QgJCR7YWN0dWFsfSwgRXhwZWN0ZWQgJCR7bXIuZXhwZWN0ZWR9LmA7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lciA9IHsgdGV4dDogbXIubWVzc2FnZSwgdG9uZTogJ2Vycm9yJyB9O1xuICAgICAgdGhpcy5hdWRpby5wbGF5RmF1bHRUb25lKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaGlmdENsZWFyZWQoKTogdm9pZCB7XG4gICAgdGhpcy5pc1Rlc3RpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgY29uc3QgYm9udXMgPSB0aGlzLmF0dGVtcHRzT25TaGlmdCA8PSAxID8gMTUwIDogNzU7XG4gICAgY29uc3Qgc2hpZnRQb2ludHMgPSAyMDAgKyBib251cztcbiAgICB0aGlzLnNjb3JlICs9IHNoaWZ0UG9pbnRzO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLmNsZWFyZWRTaGlmdHMuaW5jbHVkZXModGhpcy5zaGlmdEluZGV4KSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5jbGVhcmVkU2hpZnRzLnB1c2godGhpcy5zaGlmdEluZGV4KTtcbiAgICB9XG4gICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFNoaWZ0ID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkU2hpZnQsXG4gICAgICBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgdGhpcy5zaGlmdEluZGV4ICsgMSlcbiAgICApO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTaGlmdENsZWFyKCk7XG5cbiAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5zaGlmdEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxO1xuICAgIHRoaXMuc2NyZWVuID0gaXNGaW5hbCA/ICd2aWN0b3J5JyA6ICdzaGlmdF9jbGVhcic7XG5cbiAgICB0aGlzLm1vZGFsRXllYnJvdy50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnQUxMIFNISUZUUyBDRVJUSUZJRUQnIDogYCR7bGV2ZWwuY29kZX0gQ09NUExFVEVgO1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnTWFzdGVyIFRhcmlmZiBBcmNoaXRlY3QnIDogJ0dyaWQgQmFsYW5jZWQhJztcbiAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9IGlzRmluYWxcbiAgICAgID8gJ0V2ZXJ5IHBpZWNld2lzZSBhbmQgc3RlcC1mdW5jdGlvbiB0YXJpZmYgYWNyb3NzIHRoZSBzbWFydC1ncmlkIHJvdXRlZCB3aXRoIHplcm8gc2hvcnQtY2lyY3VpdHMgb3IgdW5iaWxsZWQgZ2FwcyEnXG4gICAgICA6IGBBbGwgJHtsZXZlbC50ZXN0TWV0ZXJzLmxlbmd0aH0gY3VzdG9tZXIgdXNhZ2UgbWV0ZXJzIHZlcmlmaWVkIGNsZWFubHkgYWNyb3NzICR7bGV2ZWwudGl0bGV9LmA7XG5cbiAgICB0aGlzLm1vZGFsU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5TSElGVCBQT0lOVFM8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC12YWx1ZVwiPiske3NoaWZ0UG9pbnRzfTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5UT1RBTCBTQ09SRTwvZGl2PjxkaXYgY2xhc3M9XCJzdGF0LXZhbHVlXCI+JHt0aGlzLnNjb3JlfTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5NRVRFUlMgUEFTU0VEPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdmFsdWVcIj4ke2xldmVsLnRlc3RNZXRlcnMubGVuZ3RofS8ke2xldmVsLnRlc3RNZXRlcnMubGVuZ3RofTwvZGl2PjwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnUGxheSBBZ2FpbicgOiAnTmV4dCBTaGlmdCc7XG4gICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi50ZXh0Q29udGVudCA9ICdSZXBsYXkgU2hpZnQnO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oZHQsIDAuMSk7XG4gICAgdGhpcy50aW1lICs9IHN0ZXA7XG5cbiAgICAvLyBTbW9vdGggYW5hbG9nIG5lZWRsZSBkYW1waW5nXG4gICAgdGhpcy5uZWVkbGVWYWx1ZSArPSAodGhpcy50YXJnZXROZWVkbGVWYWx1ZSAtIHRoaXMubmVlZGxlVmFsdWUpICogTWF0aC5taW4oMSwgc3RlcCAqIDEwKTtcblxuICAgIC8vIFVwZGF0ZSBzcGFyayBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogc3RlcDtcbiAgICAgIHMueSArPSBzLnZ5ICogc3RlcDtcbiAgICAgIHMudnkgKz0gMzIwICogc3RlcDtcbiAgICAgIHMubGlmZSAtPSBzdGVwO1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gUGVyaW9kaWMgYW1iaWVudCBzcGFya3Mgd2hpbGUgYSBzaG9ydC1jaXJjdWl0IGV4aXN0c1xuICAgIGlmICh0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc3BhcmtBY2N1bSArPSBzdGVwO1xuICAgICAgaWYgKHRoaXMuc3BhcmtBY2N1bSA+PSAwLjMyKSB7XG4gICAgICAgIHRoaXMuc3BhcmtBY2N1bSA9IDA7XG4gICAgICAgIGNvbnN0IGMgPSB0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzWzBdO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzQXRYKGMueCwgNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGxpdmUgZWxlY3RyaWNhbCBodW0gcGl0Y2hcbiAgICBjb25zdCBwb3dlclJhdGlvID0gdGhpcy5pbnRlcnZhbHMubGVuZ3RoID4gMCA/IHRoaXMudmFsaWRhdGlvbi52YWxpZEludGVydmFsQ291bnQgLyB0aGlzLmludGVydmFscy5sZW5ndGggOiAwO1xuICAgIHRoaXMuYXVkaW8udXBkYXRlSHVtKHBvd2VyUmF0aW8sIHRoaXMuaXNUZXN0aW5nLCB0aGlzLnZhbGlkYXRpb24uY29uZmxpY3RzLmxlbmd0aCA+IDApO1xuXG4gICAgLy8gQWR2YW5jZSBsaXZlIGN1c3RvbWVyIG1ldGVyIHRlc3Qgc2VxdWVuY2VcbiAgICBpZiAodGhpcy5pc1Rlc3RpbmcgJiYgdGhpcy5hY3RpdmVNZXRlcklkeCA+PSAwICYmIHRoaXMuYWN0aXZlTWV0ZXJJZHggPCB0aGlzLm1ldGVyUmVzdWx0cy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IG1yID0gdGhpcy5tZXRlclJlc3VsdHNbdGhpcy5hY3RpdmVNZXRlcklkeF07XG4gICAgICB0aGlzLm1ldGVyU3RlcFRpbWVyICs9IHN0ZXA7XG4gICAgICBjb25zdCB0cmF2ZWxEdXIgPSAwLjI4O1xuICAgICAgY29uc3QgdG90YWxEdXIgPSAwLjYyO1xuXG4gICAgICBjb25zdCBwcmV2WCA9IHRoaXMuYWN0aXZlTWV0ZXJJZHggPiAwID8gdGhpcy5tZXRlclJlc3VsdHNbdGhpcy5hY3RpdmVNZXRlcklkeCAtIDFdLnggOiAwO1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHRoaXMubWV0ZXJTdGVwVGltZXIgLyB0cmF2ZWxEdXIpO1xuICAgICAgdGhpcy5wcm9iZVggPSBwcmV2WCArIChtci54IC0gcHJldlgpICogdDtcbiAgICAgIHRoaXMucHJvYmVQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMubWV0ZXJTdGVwVGltZXIgLyB0b3RhbER1cik7XG5cbiAgICAgIGlmICh0aGlzLm1ldGVyU3RlcFRpbWVyID49IHRyYXZlbER1ciAmJiBtci5zdGF0dXMgPT09ICd0ZXN0aW5nJykge1xuICAgICAgICB0aGlzLmV2YWx1YXRlQWN0aXZlTWV0ZXIobXIpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5tZXRlclN0ZXBUaW1lciA+PSB0b3RhbER1cikge1xuICAgICAgICBpZiAobXIuc3RhdHVzICE9PSAncGFzcycpIHtcbiAgICAgICAgICAvLyBTdG9wIG9uIGZpcnN0IGZhdWx0IHNvIHBsYXllciBjYW4gc2VlIHRoZSBleGFjdCBpc3N1ZSBhbmQgZml4IGl0XG4gICAgICAgICAgdGhpcy5pc1Rlc3RpbmcgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlTWV0ZXJJZHggKyAxIDwgdGhpcy5tZXRlclJlc3VsdHMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVNZXRlcklkeCsrO1xuICAgICAgICAgIHRoaXMubWV0ZXJTdGVwVGltZXIgPSAwO1xuICAgICAgICAgIHRoaXMucHJvYmVQcm9ncmVzcyA9IDA7XG4gICAgICAgICAgdGhpcy5tZXRlclJlc3VsdHNbdGhpcy5hY3RpdmVNZXRlcklkeF0uc3RhdHVzID0gJ3Rlc3RpbmcnO1xuICAgICAgICAgIHRoaXMuc3RhdHVzQmFubmVyID0ge1xuICAgICAgICAgICAgdGV4dDogYFJvdXRpbmcgY3VzdG9tZXIgdXNhZ2UgeCA9ICR7dGhpcy5tZXRlclJlc3VsdHNbdGhpcy5hY3RpdmVNZXRlcklkeF0ueH0ga1doXHUyMDI2YCxcbiAgICAgICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgICAgICB9O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuaGFuZGxlU2hpZnRDbGVhcmVkKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLmN0eC5zYXZlKCk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gICAgcmVuZGVyR2FtZSh0aGlzLmN0eCwgdGhpcy5sYXlvdXQsIHtcbiAgICAgIGxldmVsOiB0aGlzLmN1cnJlbnRMZXZlbCgpLFxuICAgICAgc2hpZnRJbmRleDogdGhpcy5zaGlmdEluZGV4LFxuICAgICAgdW5sb2NrZWRTaGlmdDogdGhpcy5zYXZlRGF0YS51bmxvY2tlZFNoaWZ0LFxuICAgICAgY2xlYXJlZFNoaWZ0czogdGhpcy5zYXZlRGF0YS5jbGVhcmVkU2hpZnRzLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBpbnRlcnZhbHM6IHRoaXMuaW50ZXJ2YWxzLFxuICAgICAgc2VsZWN0ZWRJbnRlcnZhbElkOiB0aGlzLnNlbGVjdGVkSW50ZXJ2YWxJZCxcbiAgICAgIHZhbGlkYXRpb246IHRoaXMudmFsaWRhdGlvbixcbiAgICAgIG1ldGVyUmVzdWx0czogdGhpcy5tZXRlclJlc3VsdHMsXG4gICAgICBhY3RpdmVNZXRlcklkeDogdGhpcy5hY3RpdmVNZXRlcklkeCxcbiAgICAgIHByb2JlWDogdGhpcy5wcm9iZVgsXG4gICAgICBwcm9iZVByb2dyZXNzOiB0aGlzLnByb2JlUHJvZ3Jlc3MsXG4gICAgICBpc1Rlc3Rpbmc6IHRoaXMuaXNUZXN0aW5nLFxuICAgICAgbmVlZGxlVmFsdWU6IHRoaXMubmVlZGxlVmFsdWUsXG4gICAgICBzdGF0dXNCYW5uZXI6IHRoaXMuc3RhdHVzQmFubmVyLFxuICAgICAgZHJhZ2dpbmdCb3VuZGFyeTogdGhpcy5kcmFnZ2luZ0JvdW5kYXJ5LFxuICAgICAgZHJhZ2dpbmdSdWxlOiB0aGlzLmRyYWdnaW5nUnVsZVxuICAgICAgICA/IHtcbiAgICAgICAgICAgIHJ1bGU6IHRoaXMuZHJhZ2dpbmdSdWxlLnJ1bGUsXG4gICAgICAgICAgICB4OiB0aGlzLmRyYWdnaW5nUnVsZS54LFxuICAgICAgICAgICAgeTogdGhpcy5kcmFnZ2luZ1J1bGUueSxcbiAgICAgICAgICAgIGhvdmVySW50ZXJ2YWxJZDogdGhpcy5kcmFnZ2luZ1J1bGUuaG92ZXJJbnRlcnZhbElkLFxuICAgICAgICAgIH1cbiAgICAgICAgOiBudWxsLFxuICAgICAgc3BhcmtzOiB0aGlzLnNwYXJrcyxcbiAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgIGlzTXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgYmdJbWFnZTogdGhpcy5iZ0ltYWdlLFxuICAgIH0pO1xuICAgIHRoaXMuY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnNpbShkdCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyKCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgc29sdmVDdXJyZW50U2hpZnQoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuaW50ZXJ2YWxzID0gbGV2ZWwudGFyZ2V0U3BlY3MubWFwKChzcGVjKSA9PiAoe1xuICAgICAgaWQ6IGBpdl8ke3RoaXMubmV4dEl2VWlkKyt9YCxcbiAgICAgIHN0YXJ0OiBzcGVjLnN0YXJ0LFxuICAgICAgZW5kOiBzcGVjLmVuZCxcbiAgICAgIGxlZnRDbG9zZWQ6IHNwZWMubGVmdENsb3NlZCxcbiAgICAgIHJpZ2h0Q2xvc2VkOiBzcGVjLnJpZ2h0Q2xvc2VkLFxuICAgICAgcnVsZUlkOiBzcGVjLnJ1bGVJZCxcbiAgICB9KSk7XG4gICAgdGhpcy5zZWxlY3RlZEludGVydmFsSWQgPSB0aGlzLmludGVydmFsc1swXT8uaWQgPz8gbnVsbDtcbiAgICB0aGlzLmxheW91dCA9IGNvbXB1dGVMYXlvdXQodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQsIGxldmVsLCB0aGlzLmludGVydmFscywgTEVWRUxTLmxlbmd0aCk7XG4gICAgdGhpcy5yZXZhbGlkYXRlKGZhbHNlKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zaGlmdEluZGV4ID0gdGhpcy5zaGlmdEluZGV4O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmlzVGVzdGluZyA9IHRoaXMuaXNUZXN0aW5nO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmhhc1Nob3J0Q2lyY3VpdCA9IHRoaXMudmFsaWRhdGlvbi5jb25mbGljdHMubGVuZ3RoID4gMDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5pbnRlcnZhbHMgPSB0aGlzLmludGVydmFscztcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBzaGlmdEluZGV4OiB0aGlzLnNoaWZ0SW5kZXgsXG4gICAgICAgIHNoaWZ0Q291bnQ6IExFVkVMUy5sZW5ndGgsXG4gICAgICAgIGlzVGVzdGluZzogdGhpcy5pc1Rlc3RpbmcsXG4gICAgICAgIGhhc1Nob3J0Q2lyY3VpdDogdGhpcy52YWxpZGF0aW9uLmNvbmZsaWN0cy5sZW5ndGggPiAwLFxuICAgICAgICBpbnRlcnZhbHM6IHRoaXMuaW50ZXJ2YWxzLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykgdGhpcy5zaW0oZHQpO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzdGFydFNoaWZ0OiAoaW5kZXggPSAwKSA9PiB7XG4gICAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMubG9hZFNoaWZ0KGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBydW5NZXRlcnM6ICgpID0+IHtcbiAgICAgICAgdGhpcy5ydW5NZXRlcnMoKTtcbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnRTaGlmdDogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvbHZlQ3VycmVudFNoaWZ0KCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxubmV3IFRhcmlmZlN3aXRjaGJvYXJkR2FtZSgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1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
