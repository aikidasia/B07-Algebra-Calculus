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
  var SonarAudio = class {
    manager;
    loadingStarted = false;
    tracksReady = false;
    bgmStarted = false;
    // Resonant tuning-fork hum nodes (attached to manager.context -> manager.sfxGain)
    humOsc1 = null;
    humOsc2 = null;
    humGain = null;
    humSilenceTimer = null;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "canyon_echo_array_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async initAndUnlock() {
      await this.manager.unlock();
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        await this.manager.load({
          bgm: "assets/audio/canyon_radar_bgm.mp3",
          pulse_fire: "assets/audio/pulse_fire.wav",
          ping_match: "assets/audio/ping_match.wav",
          no_solution_lock: "assets/audio/no_solution_lock.wav",
          miss_reposition: "assets/audio/miss_reposition.wav",
          level_up: "assets/audio/level_up.wav",
          ui_tick: "assets/audio/ui_tick.wav"
        });
        this.tracksReady = true;
      }
      if (this.tracksReady && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
      this.ensureTuningForkNodes();
    }
    ensureTuningForkNodes() {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.humOsc1) return;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-4, ctx.currentTime);
      gain.connect(sfxGain);
      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(220, ctx.currentTime);
      osc1.connect(gain);
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.24, ctx.currentTime);
      osc2Gain.connect(gain);
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(440, ctx.currentTime);
      osc2.connect(osc2Gain);
      osc1.start();
      osc2.start();
      this.humOsc1 = osc1;
      this.humOsc2 = osc2;
      this.humGain = gain;
    }
    /**
     * Resonant tuning-fork hum that rises in pitch as player values get closer to target.
     * proximity: 0 (far) -> 1 (exact lock).
     */
    triggerTuningFork(proximity, isImpossible = false) {
      if (this.manager.isMuted()) return;
      const ctx = this.manager.context;
      if (!ctx) return;
      if (!this.humOsc1) this.ensureTuningForkNodes();
      if (!this.humOsc1 || !this.humOsc2 || !this.humGain) return;
      const now = ctx.currentTime;
      const clamped = Math.max(0, Math.min(1, proximity));
      const baseFreq = isImpossible ? 165 : 220 + Math.pow(clamped, 1.35) * 439.25;
      const harmonic = isImpossible ? baseFreq * 1.414 : baseFreq * (clamped > 0.96 ? 1.5 : 2);
      const targetVol = isImpossible ? 0.06 : 0.055 + clamped * 0.095;
      this.humOsc1.frequency.setTargetAtTime(baseFreq, now, 0.035);
      this.humOsc2.frequency.setTargetAtTime(harmonic, now, 0.035);
      this.humGain.gain.cancelScheduledValues(now);
      this.humGain.gain.setTargetAtTime(targetVol, now, 0.025);
      if (this.humSilenceTimer !== null) {
        window.clearTimeout(this.humSilenceTimer);
      }
      this.humSilenceTimer = window.setTimeout(() => {
        const c = this.manager.context;
        if (c && this.humGain) {
          this.humGain.gain.setTargetAtTime(1e-4, c.currentTime, 0.14);
        }
        this.humSilenceTimer = null;
      }, 420);
    }
    playTick() {
      if (!this.tracksReady) return;
      this.manager.playSfx("ui_tick", { volume: 0.45, jitter: 0.04, minGapMs: 45 });
    }
    playFire() {
      if (!this.tracksReady) return;
      this.manager.playSfx("pulse_fire", { volume: 0.8 });
    }
    playMatch(streak) {
      if (!this.tracksReady) return;
      const rate = Math.min(1.28, 1 + Math.max(0, streak - 1) * 0.045);
      this.manager.playSfx("ping_match", { volume: 0.85, rate });
    }
    playNoSolution() {
      if (!this.tracksReady) return;
      this.manager.playSfx("no_solution_lock", { volume: 0.82 });
    }
    playMiss() {
      if (!this.tracksReady) return;
      this.manager.playSfx("miss_reposition", { volume: 0.72 });
    }
    playLevelUp() {
      if (!this.tracksReady) return;
      this.manager.playSfx("level_up", { volume: 0.85 });
    }
    toggleMute() {
      const next = this.manager.toggleMute();
      if (next && this.humGain && this.manager.context) {
        this.humGain.gain.setTargetAtTime(1e-4, this.manager.context.currentTime, 0.02);
      }
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      if (this.humSilenceTimer !== null) {
        window.clearTimeout(this.humSilenceTimer);
        this.humSilenceTimer = null;
      }
      try {
        this.humOsc1?.stop();
        this.humOsc2?.stop();
      } catch {
      }
      this.manager.dispose();
    }
  };

  // src/puzzles.ts
  var nextPuzzleId = 1;
  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }
  function createSeededRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  var SLOPE_STEPS = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2];
  function snapHalf(v) {
    return Math.round(v * 2) / 2;
  }
  function snapInt(v) {
    return Math.round(v);
  }
  function formatNum(n) {
    if (Math.abs(n) < 1e-6) return "0";
    if (Number.isInteger(n)) return String(n);
    return Number(n.toFixed(1)).toString();
  }
  function formatGraphEquation(a, h, k) {
    let aStr = "";
    if (a === 1) aStr = "";
    else if (a === -1) aStr = "-";
    else aStr = formatNum(a);
    let inner = "x";
    if (h > 0) inner = `x - ${formatNum(h)}`;
    else if (h < 0) inner = `x + ${formatNum(Math.abs(h))}`;
    let kStr = "";
    if (k > 0) kStr = ` + ${formatNum(k)}`;
    else if (k < 0) kStr = ` - ${formatNum(Math.abs(k))}`;
    return `y = ${aStr}|${inner}|${kStr}`;
  }
  function formatSplitEquation(a, b, c) {
    const aStr = a === 1 ? "x" : `${formatNum(a)}x`;
    let inner = aStr;
    if (b > 0) inner = `${aStr} + ${formatNum(b)}`;
    else if (b < 0) inner = `${aStr} - ${formatNum(Math.abs(b))}`;
    return `|${inner}| = ${formatNum(c)}`;
  }
  function formatBranchSplitHint(a, b, c) {
    const aStr = a === 1 ? "x" : `${formatNum(a)}x`;
    let inner = aStr;
    if (b > 0) inner = `${aStr} + ${formatNum(b)}`;
    else if (b < 0) inner = `${aStr} - ${formatNum(Math.abs(b))}`;
    if (c < 0) {
      return {
        pos: `|${inner}| \u2265 0 always`,
        neg: `Cannot equal ${formatNum(c)}`
      };
    }
    return {
      pos: `${inner} = ${formatNum(c)}`,
      neg: `${inner} = ${formatNum(-c)}`
    };
  }
  function generateGraphPuzzle(wave, rng, prev) {
    let allowedA;
    if (wave <= 1) {
      allowedA = [1];
    } else if (wave <= 3) {
      allowedA = [0.5, 1, 2];
    } else if (wave <= 5) {
      allowedA = [-1, -2, 0.5, 1, 2];
    } else {
      allowedA = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2];
    }
    for (let attempt = 0; attempt < 60; attempt++) {
      const targetA = pick(allowedA, rng);
      const targetH = Math.floor(rng() * 9) - 4;
      const targetK = Math.floor(rng() * 7) - 3;
      const dxOptions = Math.abs(targetA) === 0.5 || Math.abs(targetA) === 1.5 ? [2, 4] : [2, 3, 4];
      const sensorDx = pick(dxOptions, rng);
      const xL = targetH - sensorDx;
      const xR = targetH + sensorDx;
      const yT = targetK + targetA * sensorDx;
      if (xL < -7 || xR > 7 || yT < -5 || yT > 5) continue;
      if (prev && prev.targetA === targetA && prev.targetH === targetH && prev.targetK === targetK && prev.sensorDx === sensorDx) {
        continue;
      }
      return {
        mode: "graph",
        id: nextPuzzleId++,
        wave,
        targetA,
        targetH,
        targetK,
        sensorDx,
        sensorLeft: { x: xL, y: yT },
        sensorRight: { x: xR, y: yT },
        prevSensorLeft: prev ? { ...prev.sensorLeft } : void 0,
        prevSensorRight: prev ? { ...prev.sensorRight } : void 0,
        repositionT: prev ? 0 : 1,
        label: "TWIN SENSOR LOCK"
      };
    }
    return {
      mode: "graph",
      id: nextPuzzleId++,
      wave,
      targetA: 1,
      targetH: 1,
      targetK: -2,
      sensorDx: 3,
      sensorLeft: { x: -2, y: 1 },
      sensorRight: { x: 4, y: 1 },
      prevSensorLeft: prev ? { ...prev.sensorLeft } : void 0,
      prevSensorRight: prev ? { ...prev.sensorRight } : void 0,
      repositionT: prev ? 0 : 1,
      label: "TWIN SENSOR LOCK"
    };
  }
  function generateSplitPuzzle(wave, rng, prev, forceNoSolution) {
    const allowNoSolution = wave >= 4 || forceNoSolution === true;
    const shouldBeNoSolution = forceNoSolution === true || allowNoSolution && rng() < 0.3 && (!prev || prev.hasSolution);
    const allowedA = wave <= 2 ? [1] : [1, 2];
    if (shouldBeNoSolution) {
      for (let attempt = 0; attempt < 40; attempt++) {
        const a = pick(allowedA, rng);
        const vertexX = Math.floor(rng() * 7) - 3;
        const b = -a * vertexX;
        const c = -(Math.floor(rng() * 4) + 1);
        if (prev && !prev.hasSolution && prev.a === a && prev.b === b && prev.c === c) continue;
        return {
          mode: "split",
          id: nextPuzzleId++,
          wave,
          a,
          b,
          c,
          hasSolution: false,
          root1: null,
          root2: null,
          vertexX,
          repositionT: prev ? 0 : 1,
          label: "BRANCH SPLIT"
        };
      }
    }
    for (let attempt = 0; attempt < 60; attempt++) {
      const a = pick(allowedA, rng);
      const vertexX = Math.floor(rng() * 7) - 3;
      const b = -a * vertexX;
      const allowZero = wave >= 6 && rng() < 0.14;
      const d = allowZero ? 0 : Math.floor(rng() * 3) + 1;
      const c = a * d;
      if (c > 5) continue;
      const r1 = vertexX - d;
      const r2 = vertexX + d;
      if (r1 < -7 || r2 > 7) continue;
      if (prev && prev.hasSolution && prev.a === a && prev.b === b && prev.c === c) continue;
      return {
        mode: "split",
        id: nextPuzzleId++,
        wave,
        a,
        b,
        c,
        hasSolution: true,
        root1: r1,
        root2: r2,
        vertexX,
        prevRoot1: prev?.root1 ?? null,
        prevRoot2: prev?.root2 ?? null,
        repositionT: prev ? 0 : 1,
        label: "BRANCH SPLIT"
      };
    }
    return {
      mode: "split",
      id: nextPuzzleId++,
      wave,
      a: 1,
      b: -1,
      c: 3,
      hasSolution: true,
      root1: -2,
      root2: 4,
      vertexX: 1,
      repositionT: prev ? 0 : 1,
      label: "BRANCH SPLIT"
    };
  }
  function generateWavePuzzle(wave, indexInWave, filter, rng) {
    if (filter === "graph") {
      return generateGraphPuzzle(wave, rng);
    }
    if (filter === "split") {
      const forceNoSol = wave >= 2 && indexInWave === 2;
      return generateSplitPuzzle(wave, rng, void 0, forceNoSol ? true : void 0);
    }
    if (wave === 1) return generateGraphPuzzle(wave, rng);
    if (wave === 2) return generateSplitPuzzle(wave, rng);
    if (wave === 3) return generateGraphPuzzle(wave, rng);
    if (wave === 4) {
      return generateSplitPuzzle(wave, rng, void 0, indexInWave === 1 ? true : void 0);
    }
    if (wave === 5) return generateGraphPuzzle(wave, rng);
    if (wave === 6) return generateSplitPuzzle(wave, rng);
    return indexInWave % 2 === 0 ? generateGraphPuzzle(wave, rng) : generateSplitPuzzle(wave, rng);
  }
  function repositionPuzzleOnMiss(puzzle, rng) {
    if (puzzle.mode === "graph") {
      return generateGraphPuzzle(puzzle.wave, rng, puzzle);
    }
    return generateSplitPuzzle(puzzle.wave, rng, puzzle, puzzle.hasSolution ? void 0 : true);
  }
  function defaultAimForPuzzle(puzzle) {
    if (puzzle.mode === "graph") {
      const h = puzzle.targetH === 0 ? -2 : 0;
      const k = puzzle.targetK === 0 ? -1 : 0;
      const a = puzzle.targetA === 1 && puzzle.wave > 1 ? 0.5 : 1;
      return { a, h, k, x1: -2, x2: 2 };
    }
    const vx = puzzle.vertexX;
    const x1 = Math.max(-7, Math.min(7, Math.round(vx - 1)));
    const x2 = Math.max(-7, Math.min(7, Math.round(vx + 1)));
    return { a: 1, h: 0, k: 0, x1, x2 };
  }
  function evaluateGraphMatch(puzzle, aim) {
    const yAtLeft = aim.a * Math.abs(puzzle.sensorLeft.x - aim.h) + aim.k;
    const yAtRight = aim.a * Math.abs(puzzle.sensorRight.x - aim.h) + aim.k;
    const leftHit = Math.abs(yAtLeft - puzzle.sensorLeft.y) < 0.08;
    const rightHit = Math.abs(yAtRight - puzzle.sensorRight.y) < 0.08;
    const vertexHit = Math.abs(aim.h - puzzle.targetH) < 0.08 && Math.abs(aim.k - puzzle.targetK) < 0.08;
    return {
      exact: leftHit && rightHit && vertexHit,
      leftHit,
      rightHit,
      vertexHit
    };
  }
  function evaluateSplitMatch(puzzle, aim) {
    if (!puzzle.hasSolution || puzzle.root1 === null || puzzle.root2 === null) {
      return { exact: false, hit1: false, hit2: false };
    }
    const direct = Math.abs(aim.x1 - puzzle.root1) < 0.08 && Math.abs(aim.x2 - puzzle.root2) < 0.08;
    const swapped = Math.abs(aim.x1 - puzzle.root2) < 0.08 && Math.abs(aim.x2 - puzzle.root1) < 0.08;
    const hit1 = Math.abs(aim.x1 - puzzle.root1) < 0.08 || Math.abs(aim.x2 - puzzle.root1) < 0.08;
    const hit2 = Math.abs(aim.x1 - puzzle.root2) < 0.08 || Math.abs(aim.x2 - puzzle.root2) < 0.08;
    return {
      exact: direct || swapped,
      hit1,
      hit2
    };
  }
  function computeProximity(puzzle, aim) {
    if (puzzle.mode === "graph") {
      const dh = Math.abs(aim.h - puzzle.targetH);
      const dk = Math.abs(aim.k - puzzle.targetK);
      const da = Math.abs(aim.a - puzzle.targetA) * 2.2;
      const err2 = Math.sqrt(dh * dh + dk * dk + da * da);
      return Math.max(0, Math.min(1, 1 - err2 / 8));
    }
    if (!puzzle.hasSolution || puzzle.root1 === null || puzzle.root2 === null) {
      return 0.12;
    }
    const errDirect = Math.abs(aim.x1 - puzzle.root1) + Math.abs(aim.x2 - puzzle.root2);
    const errSwap = Math.abs(aim.x1 - puzzle.root2) + Math.abs(aim.x2 - puzzle.root1);
    const err = Math.min(errDirect, errSwap);
    return Math.max(0, Math.min(1, 1 - err / 9));
  }

  // src/renderer.ts
  var RadarRenderer = class {
    canvas;
    ctx;
    metrics = {
      width: 800,
      height: 600,
      originX: 400,
      originY: 300,
      cellPx: 40,
      minX: -8,
      maxX: 8,
      minY: -6,
      maxY: 6
    };
    sweepAngle = 0;
    pulseClock = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const padX = Math.max(26, w * 0.055);
      const padY = Math.max(24, h * 0.065);
      const cellX = (w - padX * 2) / 16;
      const cellY = (h - padY * 2) / 12;
      const cellPx = Math.max(16, Math.min(cellX, cellY));
      const originX = w * 0.5;
      const originY = h * 0.5;
      const minX = -Math.ceil(originX / cellPx);
      const maxX = Math.ceil((w - originX) / cellPx);
      const minY = -Math.ceil((h - originY) / cellPx);
      const maxY = Math.ceil(originY / cellPx);
      this.metrics = { width: w, height: h, originX, originY, cellPx, minX, maxX, minY, maxY };
    }
    worldToScreen(wx, wy) {
      return {
        x: this.metrics.originX + wx * this.metrics.cellPx,
        y: this.metrics.originY - wy * this.metrics.cellPx
      };
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.metrics.originX) / this.metrics.cellPx,
        y: (this.metrics.originY - sy) / this.metrics.cellPx
      };
    }
    hitTestControl(sx, sy, puzzle, aim) {
      const hitR = 26;
      if (puzzle.mode === "graph") {
        const v = this.worldToScreen(aim.h, aim.k);
        if (Math.hypot(sx - v.x, sy - v.y) <= hitR) {
          return { kind: "vertex" };
        }
        const bxR = aim.h + 2;
        const byR = aim.a * 2 + aim.k;
        const sr = this.worldToScreen(bxR, byR);
        if (Math.hypot(sx - sr.x, sy - sr.y) <= hitR) {
          return { kind: "branch", side: "right" };
        }
        const bxL = aim.h - 2;
        const byL = aim.a * 2 + aim.k;
        const sl = this.worldToScreen(bxL, byL);
        if (Math.hypot(sx - sl.x, sy - sl.y) <= hitR) {
          return { kind: "branch", side: "left" };
        }
        return null;
      }
      if (puzzle.hasSolution) {
        const p1 = this.worldToScreen(aim.x1, puzzle.c);
        const p2 = this.worldToScreen(aim.x2, puzzle.c);
        const d1 = Math.hypot(sx - p1.x, sy - p1.y);
        const d2 = Math.hypot(sx - p2.x, sy - p2.y);
        if (d1 <= hitR && d1 <= d2) return { kind: "split", which: "x1" };
        if (d2 <= hitR) return { kind: "split", which: "x2" };
      }
      return null;
    }
    step(dt) {
      this.sweepAngle = (this.sweepAngle + dt * 0.42) % (Math.PI * 2);
      this.pulseClock += dt;
    }
    render(puzzle, aim, ripples, pulses, callouts, proximity, activeDrag, isTitleDemo) {
      const { ctx, metrics } = this;
      const { width, height, originX, originY, cellPx } = metrics;
      const bgGrad = ctx.createRadialGradient(
        originX,
        originY,
        cellPx * 0.5,
        originX,
        originY,
        Math.max(width, height) * 0.72
      );
      bgGrad.addColorStop(0, "#131d33");
      bgGrad.addColorStop(0.55, "#0f172a");
      bgGrad.addColorStop(1, "#070b14");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      this.drawCanyonSilhouettes();
      this.drawRadarBackdrop();
      if (puzzle.mode === "split" && !puzzle.hasSolution) {
        this.drawImpossibleZone();
      }
      this.drawCoordinateGrid();
      if (puzzle.mode === "graph") {
        this.drawGraphMode(puzzle, aim, proximity, activeDrag, isTitleDemo);
      } else {
        this.drawSplitMode(puzzle, aim, proximity, activeDrag);
      }
      this.drawPulses(pulses);
      this.drawRipples(ripples);
      this.drawCallouts(callouts);
    }
    drawCanyonSilhouettes() {
      const { ctx, metrics } = this;
      const { width, height } = metrics;
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.strokeStyle = "rgba(71, 85, 105, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width * 0.085, 0);
      ctx.lineTo(width * 0.06, height * 0.18);
      ctx.lineTo(width * 0.095, height * 0.36);
      ctx.lineTo(width * 0.055, height * 0.56);
      ctx.lineTo(width * 0.08, height * 0.78);
      ctx.lineTo(width * 0.045, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(width * 0.915, 0);
      ctx.lineTo(width * 0.94, height * 0.2);
      ctx.lineTo(width * 0.905, height * 0.42);
      ctx.lineTo(width * 0.945, height * 0.62);
      ctx.lineTo(width * 0.915, height * 0.82);
      ctx.lineTo(width * 0.955, height);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawRadarBackdrop() {
      const { ctx, metrics } = this;
      const { originX, originY, cellPx } = metrics;
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
      ctx.lineWidth = 1;
      for (const r of [2, 4, 6, 8]) {
        ctx.beginPath();
        ctx.arc(originX, originY, r * cellPx, 0, Math.PI * 2);
        ctx.stroke();
      }
      const sweepR = cellPx * 8.5;
      const grad = ctx.createRadialGradient(originX, originY, 0, originX, originY, sweepR);
      grad.addColorStop(0, "rgba(168, 85, 247, 0.08)");
      grad.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.arc(originX, originY, sweepR, this.sweepAngle - 0.32, this.sweepAngle);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawImpossibleZone() {
      const { ctx, metrics } = this;
      const { width, height, originY } = metrics;
      ctx.save();
      const pulse = 0.09 + Math.sin(this.pulseClock * 3.5) * 0.03;
      ctx.fillStyle = `rgba(244, 63, 94, ${pulse.toFixed(3)})`;
      ctx.fillRect(0, originY, width, height - originY);
      ctx.strokeStyle = "rgba(244, 63, 94, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -height; x < width + height; x += 26) {
        ctx.moveTo(x, originY);
        ctx.lineTo(x - (height - originY), height);
      }
      ctx.stroke();
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(251, 113, 133, 0.85)";
      ctx.textAlign = "right";
      ctx.fillText("NEGATIVE-DISTANCE ZONE (y < 0)", width - 16, height - 14);
      ctx.restore();
    }
    drawCoordinateGrid() {
      const { ctx, metrics } = this;
      const { width, height, originX, originY, cellPx, minX, maxX, minY, maxY } = metrics;
      ctx.save();
      ctx.lineWidth = 1;
      for (let gx = minX; gx <= maxX; gx++) {
        if (gx === 0) continue;
        const sx = originX + gx * cellPx;
        ctx.strokeStyle = gx % 2 === 0 ? "rgba(51, 65, 85, 0.62)" : "rgba(30, 41, 59, 0.58)";
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
        ctx.stroke();
      }
      for (let gy = minY; gy <= maxY; gy++) {
        if (gy === 0) continue;
        const sy = originY - gy * cellPx;
        ctx.strokeStyle = gy % 2 === 0 ? "rgba(51, 65, 85, 0.62)" : "rgba(30, 41, 59, 0.58)";
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(148, 163, 184, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, originY);
      ctx.lineTo(width, originY);
      ctx.moveTo(originX, 0);
      ctx.lineTo(originX, height);
      ctx.stroke();
      const showEvery = cellPx < 24 ? 2 : 1;
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(148, 163, 184, 0.8)";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let gx = -8; gx <= 8; gx++) {
        if (gx === 0 || gx % showEvery !== 0) continue;
        const sx = originX + gx * cellPx;
        if (sx < 14 || sx > width - 14) continue;
        ctx.strokeStyle = "rgba(148, 163, 184, 0.7)";
        ctx.beginPath();
        ctx.moveTo(sx, originY - 3);
        ctx.lineTo(sx, originY + 3);
        ctx.stroke();
        ctx.fillText(String(gx), sx, originY + 6);
      }
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let gy = -6; gy <= 6; gy++) {
        if (gy === 0 || gy % showEvery !== 0) continue;
        const sy = originY - gy * cellPx;
        if (sy < 14 || sy > height - 14) continue;
        ctx.strokeStyle = "rgba(148, 163, 184, 0.7)";
        ctx.beginPath();
        ctx.moveTo(originX - 3, sy);
        ctx.lineTo(originX + 3, sy);
        ctx.stroke();
        ctx.fillText(String(gy), originX - 7, sy);
      }
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = "rgba(203, 213, 225, 0.85)";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("X", width - 10, originY - 6);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("Y", originX + 8, 8);
      ctx.restore();
    }
    drawGraphMode(puzzle, aim, proximity, activeDrag, isTitleDemo) {
      const { ctx, metrics } = this;
      const t = Math.min(1, puzzle.repositionT);
      const ease = 1 - Math.pow(1 - t, 3);
      const sL = puzzle.prevSensorLeft ? {
        x: puzzle.prevSensorLeft.x + (puzzle.sensorLeft.x - puzzle.prevSensorLeft.x) * ease,
        y: puzzle.prevSensorLeft.y + (puzzle.sensorLeft.y - puzzle.prevSensorLeft.y) * ease
      } : puzzle.sensorLeft;
      const sR = puzzle.prevSensorRight ? {
        x: puzzle.prevSensorRight.x + (puzzle.sensorRight.x - puzzle.prevSensorRight.x) * ease,
        y: puzzle.prevSensorRight.y + (puzzle.sensorRight.y - puzzle.prevSensorRight.y) * ease
      } : puzzle.sensorRight;
      const ridgeScreen = this.worldToScreen(puzzle.targetH, puzzle.targetK);
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ridgeScreen.x, 0);
      ctx.lineTo(ridgeScreen.x, metrics.height);
      ctx.stroke();
      ctx.restore();
      const vertexAligned = Math.abs(aim.h - puzzle.targetH) < 0.08 && Math.abs(aim.k - puzzle.targetK) < 0.08;
      this.drawRidgeAnchor(ridgeScreen.x, ridgeScreen.y, vertexAligned, puzzle.targetH, puzzle.targetK);
      const yAtL = aim.a * Math.abs(puzzle.sensorLeft.x - aim.h) + aim.k;
      const yAtR = aim.a * Math.abs(puzzle.sensorRight.x - aim.h) + aim.k;
      const hitL = Math.abs(yAtL - puzzle.sensorLeft.y) < 0.08;
      const hitR = Math.abs(yAtR - puzzle.sensorRight.y) < 0.08;
      const pL = this.worldToScreen(sL.x, sL.y);
      const pR = this.worldToScreen(sR.x, sR.y);
      this.drawSensor(pL.x, pL.y, hitL, `(${formatNum(puzzle.sensorLeft.x)}, ${formatNum(puzzle.sensorLeft.y)})`);
      this.drawSensor(pR.x, pR.y, hitR, `(${formatNum(puzzle.sensorRight.x)}, ${formatNum(puzzle.sensorRight.y)})`);
      this.drawVioletVBeam(aim.a, aim.h, aim.k, proximity, true);
      if (!isTitleDemo) {
        const vScreen = this.worldToScreen(aim.h, aim.k);
        this.drawDragHandle(
          vScreen.x,
          vScreen.y,
          activeDrag?.kind === "vertex",
          vertexAligned ? "#38bdf8" : "#c084fc",
          "V"
        );
        const brR = this.worldToScreen(aim.h + 2, aim.a * 2 + aim.k);
        const brL = this.worldToScreen(aim.h - 2, aim.a * 2 + aim.k);
        this.drawSlopeHandle(brR.x, brR.y, activeDrag?.kind === "branch" && activeDrag.side === "right");
        this.drawSlopeHandle(brL.x, brL.y, activeDrag?.kind === "branch" && activeDrag.side === "left");
      }
    }
    drawSplitMode(puzzle, aim, proximity, activeDrag) {
      const { ctx, metrics } = this;
      this.drawVioletVBeam(puzzle.a, puzzle.vertexX, 0, puzzle.hasSolution ? proximity : 0.25, false);
      const lineY = this.worldToScreen(0, puzzle.c).y;
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = puzzle.hasSolution ? "rgba(34, 211, 238, 0.85)" : "rgba(251, 113, 133, 0.92)";
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(metrics.width, lineY);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.font = '700 12px "Space Mono", monospace';
      const tag = `y = ${formatNum(puzzle.c)}`;
      const tw = ctx.measureText(tag).width + 14;
      ctx.fillStyle = puzzle.hasSolution ? "rgba(8, 51, 68, 0.88)" : "rgba(76, 5, 25, 0.9)";
      ctx.strokeStyle = puzzle.hasSolution ? "#22d3ee" : "#fb7185";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(12, lineY - 12, tw, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = puzzle.hasSolution ? "#67e8f9" : "#fda4af";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, 19, lineY);
      ctx.restore();
      const vScreen = this.worldToScreen(puzzle.vertexX, 0);
      this.drawRidgeAnchor(vScreen.x, vScreen.y, true, puzzle.vertexX, 0);
      if (puzzle.hasSolution && puzzle.root1 !== null && puzzle.root2 !== null) {
        const t = Math.min(1, puzzle.repositionT);
        const ease = 1 - Math.pow(1 - t, 3);
        const r1 = puzzle.prevRoot1 != null ? puzzle.prevRoot1 + (puzzle.root1 - puzzle.prevRoot1) * ease : puzzle.root1;
        const r2 = puzzle.prevRoot2 != null ? puzzle.prevRoot2 + (puzzle.root2 - puzzle.prevRoot2) * ease : puzzle.root2;
        const s1 = this.worldToScreen(r1, puzzle.c);
        const s2 = this.worldToScreen(r2, puzzle.c);
        const hit1 = Math.abs(aim.x1 - puzzle.root1) < 0.08 || Math.abs(aim.x2 - puzzle.root1) < 0.08;
        const hit2 = Math.abs(aim.x1 - puzzle.root2) < 0.08 || Math.abs(aim.x2 - puzzle.root2) < 0.08;
        this.drawSensor(s1.x, s1.y, hit1, "SENSOR A");
        if (Math.abs(puzzle.root1 - puzzle.root2) > 0.01) {
          this.drawSensor(s2.x, s2.y, hit2, "SENSOR B");
        }
        const a1 = this.worldToScreen(aim.x1, puzzle.c);
        const a2 = this.worldToScreen(aim.x2, puzzle.c);
        this.drawAimRay(vScreen, a1, hit1);
        this.drawAimRay(vScreen, a2, hit2);
        this.drawDragHandle(
          a1.x,
          a1.y,
          activeDrag?.kind === "split" && activeDrag.which === "x1",
          "#c084fc",
          `x\u2081=${formatNum(aim.x1)}`
        );
        this.drawDragHandle(
          a2.x,
          a2.y,
          activeDrag?.kind === "split" && activeDrag.which === "x2",
          "#e879f9",
          `x\u2082=${formatNum(aim.x2)}`
        );
      }
    }
    drawVioletVBeam(a, h, k, proximity, showStream) {
      const { ctx, metrics } = this;
      const xMin = metrics.minX - 1;
      const xMax = metrics.maxX + 1;
      const pLeft = this.worldToScreen(xMin, a * Math.abs(xMin - h) + k);
      const pVert = this.worldToScreen(h, k);
      const pRight = this.worldToScreen(xMax, a * Math.abs(xMax - h) + k);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const glowBoost = 0.65 + proximity * 0.35;
      ctx.strokeStyle = `rgba(168, 85, 247, ${(0.22 * glowBoost).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y);
      ctx.lineTo(pVert.x, pVert.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(192, 132, 252, ${(0.72 * glowBoost).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y);
      ctx.lineTo(pVert.x, pVert.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.stroke();
      ctx.strokeStyle = "#f5f3ff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y);
      ctx.lineTo(pVert.x, pVert.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.stroke();
      if (showStream) {
        const numBeads = 4;
        for (let i = 0; i < numBeads; i++) {
          const frac = (this.pulseClock * 0.65 + i / numBeads) % 1;
          const dist = frac * 9;
          for (const dir of [-1, 1]) {
            const wx = h + dir * dist;
            const wy = a * dist + k;
            const sp = this.worldToScreen(wx, wy);
            const alpha = (1 - frac) * 0.85;
            ctx.fillStyle = `rgba(233, 213, 255, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }
    drawAimRay(from, to, locked) {
      const { ctx } = this;
      ctx.save();
      ctx.strokeStyle = locked ? "rgba(34, 211, 238, 0.85)" : "rgba(216, 180, 254, 0.72)";
      ctx.lineWidth = locked ? 3.5 : 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.restore();
    }
    drawRidgeAnchor(x, y, aligned, wx, wy) {
      const { ctx } = this;
      ctx.save();
      const pulse = 1 + Math.sin(this.pulseClock * 4) * 0.12;
      const size = 9 * pulse;
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = aligned ? "rgba(56, 189, 248, 0.35)" : "rgba(168, 85, 247, 0.22)";
      ctx.strokeStyle = aligned ? "#38bdf8" : "#a855f7";
      ctx.lineWidth = 2;
      ctx.fillRect(-size, -size, size * 2, size * 2);
      ctx.strokeRect(-size, -size, size * 2, size * 2);
      ctx.restore();
      ctx.save();
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = aligned ? "#7dd3fc" : "#cbd5e1";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(`RIDGE (${formatNum(wx)},${formatNum(wy)})`, x, y + 15);
      ctx.restore();
    }
    drawSensor(x, y, locked, label) {
      const { ctx } = this;
      ctx.save();
      const r = 11;
      const pulse = Math.sin(this.pulseClock * 5) * 2;
      ctx.strokeStyle = locked ? "rgba(52, 211, 153, 0.85)" : "rgba(34, 211, 238, 0.65)";
      ctx.lineWidth = locked ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.arc(x, y, r + 4 + pulse * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = locked ? "#10b981" : "#0891b2";
      ctx.beginPath();
      ctx.arc(x, y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ecfeff";
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
      ctx.strokeStyle = locked ? "rgba(52, 211, 153, 0.8)" : "rgba(34, 211, 238, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - tw / 2, y - 34, tw, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = locked ? "#6ee7b7" : "#a5f3fc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, y - 25);
      ctx.restore();
    }
    drawDragHandle(x, y, active, color, tag) {
      const { ctx } = this;
      ctx.save();
      const r = active ? 13 : 10;
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.strokeStyle = color;
      ctx.lineWidth = active ? 3 : 2.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (tag.length > 1) {
        ctx.font = '700 11px "Space Mono", monospace';
        const tw = ctx.measureText(tag).width + 10;
        ctx.fillStyle = "rgba(30, 27, 75, 0.9)";
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x - tw / 2, y + 14, tw, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f3e8ff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tag, x, y + 23);
      }
      ctx.restore();
    }
    drawSlopeHandle(x, y, active) {
      const { ctx } = this;
      ctx.save();
      const r = active ? 9 : 7;
      ctx.fillStyle = active ? "#e9d5ff" : "#a855f7";
      ctx.strokeStyle = "#faf5ff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawPulses(pulses) {
      const { ctx } = this;
      ctx.save();
      for (const p of pulses) {
        const pairs = [
          [p.startLeft, p.endLeft],
          [p.startRight, p.endRight]
        ];
        for (const [start, end] of pairs) {
          const s = this.worldToScreen(start.x, start.y);
          const e = this.worldToScreen(end.x, end.y);
          const px = s.x + (e.x - s.x) * p.t;
          const py = s.y + (e.y - s.y) * p.t;
          const color = p.hit ? "#67e8f9" : "#fbbf24";
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawRipples(ripples) {
      const { ctx } = this;
      ctx.save();
      for (const r of ripples) {
        const center = this.worldToScreen(r.x, r.y);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = Math.max(0, r.alpha);
        ctx.lineWidth = r.lineWidth;
        ctx.beginPath();
        ctx.arc(center.x, center.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawCallouts(callouts) {
      const { ctx } = this;
      ctx.save();
      ctx.font = '700 15px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const c of callouts) {
        const sp = this.worldToScreen(c.x, c.y);
        const frac = 1 - c.life / c.maxLife;
        ctx.globalAlpha = Math.max(0, Math.min(1, c.life / (c.maxLife * 0.35)));
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillText(c.text, sp.x + 1, sp.y - frac * 34 + 1);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, sp.x, sp.y - frac * 34);
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var PUZZLES_PER_WAVE = 3;
  var MAX_LIVES = 3;
  var RECORDS_KEY = "canyon_echo_records";
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestWave: 1,
    bestStreak: 0
  };
  var CanyonEchoGame = class {
    renderer;
    audio;
    rng;
    screen = "title";
    modeFilter = "campaign";
    score = 0;
    lives = MAX_LIVES;
    streak = 0;
    bestRunStreak = 0;
    wave = 1;
    puzzlesSolvedInWave = 0;
    records = { ...DEFAULT_RECORDS };
    puzzle;
    aim;
    ripples = [];
    pulses = [];
    callouts = [];
    banner = null;
    activeDrag = null;
    paused = false;
    lastTime = 0;
    rafId = 0;
    titleDemoTime = 0;
    pendingAdvanceTimer = 0;
    gpCooldown = 0;
    gpFirePrev = false;
    gpNoSolPrev = false;
    unsubscribeAutoSave = null;
    // DOM elements
    canvas;
    titleOverlay;
    gameoverOverlay;
    toastEl;
    toastTitleEl;
    toastSubEl;
    hudWaveEl;
    hudScoreEl;
    hudBestEl;
    hudStreakEl;
    hudLivesEl;
    hudModeBadgeEl;
    muteBtn;
    eqTitleEl;
    eqMainEl;
    eqHintEl;
    freqFillEl;
    freqLabelEl;
    graphControlsEl;
    splitControlsEl;
    sliderH;
    sliderK;
    sliderA;
    valHEl;
    valKEl;
    valAEl;
    sliderX1;
    sliderX2;
    valX1El;
    valX2El;
    fireBtn;
    noSolBtn;
    controlHintEl;
    goScoreEl;
    goBestEl;
    goWaveEl;
    goStreakEl;
    constructor() {
      this.canvas = document.getElementById("radar-canvas");
      this.renderer = new RadarRenderer(this.canvas);
      this.audio = new SonarAudio();
      this.rng = createSeededRng((Date.now() ^ 1597463007) >>> 0);
      this.titleOverlay = document.getElementById("title-overlay");
      this.gameoverOverlay = document.getElementById("gameover-overlay");
      this.toastEl = document.getElementById("radar-toast");
      this.toastTitleEl = document.getElementById("toast-title");
      this.toastSubEl = document.getElementById("toast-sub");
      this.hudWaveEl = document.getElementById("hud-wave");
      this.hudScoreEl = document.getElementById("hud-score");
      this.hudBestEl = document.getElementById("hud-best");
      this.hudStreakEl = document.getElementById("hud-streak");
      this.hudLivesEl = document.getElementById("hud-lives");
      this.hudModeBadgeEl = document.getElementById("hud-mode-badge");
      this.muteBtn = document.getElementById("btn-mute");
      this.eqTitleEl = document.getElementById("eq-title");
      this.eqMainEl = document.getElementById("eq-main");
      this.eqHintEl = document.getElementById("eq-hint");
      this.freqFillEl = document.getElementById("freq-fill");
      this.freqLabelEl = document.getElementById("freq-label");
      this.graphControlsEl = document.getElementById("graph-controls");
      this.splitControlsEl = document.getElementById("split-controls");
      this.sliderH = document.getElementById("slider-h");
      this.sliderK = document.getElementById("slider-k");
      this.sliderA = document.getElementById("slider-a");
      this.valHEl = document.getElementById("val-h");
      this.valKEl = document.getElementById("val-k");
      this.valAEl = document.getElementById("val-a");
      this.sliderX1 = document.getElementById("slider-x1");
      this.sliderX2 = document.getElementById("slider-x2");
      this.valX1El = document.getElementById("val-x1");
      this.valX2El = document.getElementById("val-x2");
      this.fireBtn = document.getElementById("btn-fire");
      this.noSolBtn = document.getElementById("btn-nosol");
      this.controlHintEl = document.getElementById("control-hint");
      this.goScoreEl = document.getElementById("go-score");
      this.goBestEl = document.getElementById("go-best");
      this.goWaveEl = document.getElementById("go-wave");
      this.goStreakEl = document.getElementById("go-streak");
      this.puzzle = generateWavePuzzle(1, 0, "campaign", this.rng);
      this.aim = defaultAimForPuzzle(this.puzzle);
      this.bindEvents();
      this.updateDeviceHint();
      this.syncUI();
      this.hydrateRecords();
      this.registerWindowHandle();
      const startRender = () => {
        this.renderer.resize();
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame(this.loop);
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(startRender).catch(startRender);
      } else {
        startRender();
      }
    }
    async hydrateRecords() {
      try {
        const saved = await loadState(RECORDS_KEY, DEFAULT_RECORDS);
        if (saved && typeof saved === "object") {
          this.records = {
            highScore: Number.isFinite(saved.highScore) ? Math.max(0, saved.highScore) : 0,
            bestWave: Number.isFinite(saved.bestWave) ? Math.max(1, saved.bestWave) : 1,
            bestStreak: Number.isFinite(saved.bestStreak) ? Math.max(0, saved.bestStreak) : 0
          };
          this.syncUI();
        }
      } catch {
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ [RECORDS_KEY]: this.buildRecordsSnapshot() }),
        { intervalMs: 12e3 }
      );
    }
    buildRecordsSnapshot() {
      return {
        highScore: Math.max(this.records.highScore, this.score),
        bestWave: Math.max(this.records.bestWave, this.wave),
        bestStreak: Math.max(this.records.bestStreak, this.bestRunStreak)
      };
    }
    persistRecords() {
      this.records = this.buildRecordsSnapshot();
      saveState(RECORDS_KEY, this.records).catch(() => {
      });
    }
    updateDeviceHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHintEl.textContent = isCoarse ? "Drag vertex/handles on radar or use steppers" : "Drag radar handles, use sliders, or Arrows/Q/E + Space";
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      const modeBtns = document.querySelectorAll("[data-mode-filter]");
      modeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.modeFilter;
          this.modeFilter = mode;
          modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.modeFilter === mode));
          this.audio.initAndUnlock().then(() => this.audio.playTick());
        });
      });
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => this.startGame(this.modeFilter));
      const retryBtn = document.getElementById("btn-retry");
      retryBtn.addEventListener("click", () => this.startGame(this.modeFilter));
      const menuBtn = document.getElementById("btn-menu");
      menuBtn.addEventListener("click", () => {
        this.screen = "title";
        this.syncUI();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.initAndUnlock().then(() => {
          this.audio.toggleMute();
          this.syncMuteButton();
        });
      });
      this.fireBtn.addEventListener("click", () => {
        this.audio.initAndUnlock();
        this.firePulse();
      });
      this.noSolBtn.addEventListener("click", () => {
        this.audio.initAndUnlock();
        this.flagNoSolution();
      });
      this.sliderH.addEventListener("input", () => {
        this.audio.initAndUnlock();
        this.setAim({ h: Number(this.sliderH.value) }, true);
      });
      this.sliderK.addEventListener("input", () => {
        this.audio.initAndUnlock();
        this.setAim({ k: Number(this.sliderK.value) }, true);
      });
      this.sliderA.addEventListener("input", () => {
        this.audio.initAndUnlock();
        const idx = Number(this.sliderA.value);
        const slope = SLOPE_STEPS[Math.max(0, Math.min(SLOPE_STEPS.length - 1, idx))];
        this.setAim({ a: slope }, true);
      });
      this.sliderX1.addEventListener("input", () => {
        this.audio.initAndUnlock();
        this.setAim({ x1: Number(this.sliderX1.value) }, true);
      });
      this.sliderX2.addEventListener("input", () => {
        this.audio.initAndUnlock();
        this.setAim({ x2: Number(this.sliderX2.value) }, true);
      });
      document.querySelectorAll("[data-step-param]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.initAndUnlock();
          const param = btn.dataset.stepParam;
          const delta = Number(btn.dataset.stepDelta);
          this.stepParam(param, delta);
        });
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing" || this.pendingAdvanceTimer > 0) return;
        this.audio.initAndUnlock();
        const pos = this.getCanvasLocalPos(e);
        const hit = this.renderer.hitTestControl(pos.x, pos.y, this.puzzle, this.aim);
        if (hit) {
          this.activeDrag = hit;
          this.canvas.setPointerCapture(e.pointerId);
          this.audio.playTick();
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.activeDrag || this.screen !== "playing") return;
        const pos = this.getCanvasLocalPos(e);
        const world = this.renderer.screenToWorld(pos.x, pos.y);
        if (this.activeDrag.kind === "vertex") {
          const nh = Math.max(-6, Math.min(6, snapInt(world.x)));
          const nk = Math.max(-5, Math.min(5, snapInt(world.y)));
          if (nh !== this.aim.h || nk !== this.aim.k) {
            this.setAim({ h: nh, k: nk }, true);
          }
        } else if (this.activeDrag.kind === "branch") {
          const dx = Math.max(0.5, Math.abs(world.x - this.aim.h));
          const rawA = (world.y - this.aim.k) / dx;
          let best = SLOPE_STEPS[0];
          let bestDist = Infinity;
          for (const s of SLOPE_STEPS) {
            const d = Math.abs(s - rawA);
            if (d < bestDist) {
              bestDist = d;
              best = s;
            }
          }
          if (best !== this.aim.a) {
            this.setAim({ a: best }, true);
          }
        } else if (this.activeDrag.kind === "split") {
          const nx = Math.max(-7, Math.min(7, snapHalf(world.x)));
          const snapped = Math.abs(nx - Math.round(nx)) < 0.01 ? Math.round(nx) : nx;
          if (this.activeDrag.which === "x1" && snapped !== this.aim.x1) {
            this.setAim({ x1: snapped }, true);
          } else if (this.activeDrag.which === "x2" && snapped !== this.aim.x2) {
            this.setAim({ x2: snapped }, true);
          }
        }
      });
      const endDrag = () => {
        this.activeDrag = null;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        if (e.repeat && (e.code === "Space" || e.code === "Enter")) return;
        if (this.screen === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.startGame(this.modeFilter);
          }
          return;
        }
        if (this.screen === "gameover") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.startGame(this.modeFilter);
          }
          return;
        }
        if (this.screen !== "playing") return;
        if (e.code === "KeyM") {
          this.audio.initAndUnlock().then(() => {
            this.audio.toggleMute();
            this.syncMuteButton();
          });
          return;
        }
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.audio.initAndUnlock();
          this.firePulse();
          return;
        }
        if (e.code === "KeyN") {
          e.preventDefault();
          this.audio.initAndUnlock();
          this.flagNoSolution();
          return;
        }
        if (this.puzzle.mode === "graph") {
          if (e.code === "ArrowLeft" || e.code === "KeyA") {
            e.preventDefault();
            this.stepParam("h", -1);
          } else if (e.code === "ArrowRight" || e.code === "KeyD") {
            e.preventDefault();
            this.stepParam("h", 1);
          } else if (e.code === "ArrowUp" || e.code === "KeyW") {
            e.preventDefault();
            this.stepParam("k", 1);
          } else if (e.code === "ArrowDown" || e.code === "KeyS") {
            e.preventDefault();
            this.stepParam("k", -1);
          } else if (e.code === "KeyQ" || e.code === "BracketLeft") {
            e.preventDefault();
            this.stepParam("a", -1);
          } else if (e.code === "KeyE" || e.code === "BracketRight") {
            e.preventDefault();
            this.stepParam("a", 1);
          }
        } else {
          if (e.code === "ArrowLeft" || e.code === "KeyA") {
            e.preventDefault();
            this.stepParam("x1", -1);
          } else if (e.code === "ArrowRight" || e.code === "KeyD") {
            e.preventDefault();
            this.stepParam("x1", 1);
          } else if (e.code === "ArrowDown" || e.code === "KeyS") {
            e.preventDefault();
            this.stepParam("x2", -1);
          } else if (e.code === "ArrowUp" || e.code === "KeyW") {
            e.preventDefault();
            this.stepParam("x2", 1);
          }
        }
      });
      window.addEventListener("beforeunload", () => {
        this.unsubscribeAutoSave?.();
      });
    }
    getCanvasLocalPos(e) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    stepParam(param, delta) {
      if (this.screen !== "playing" || this.pendingAdvanceTimer > 0) return;
      if (param === "h") {
        this.setAim({ h: Math.max(-6, Math.min(6, this.aim.h + delta)) }, true);
      } else if (param === "k") {
        this.setAim({ k: Math.max(-5, Math.min(5, this.aim.k + delta)) }, true);
      } else if (param === "a") {
        const idx = SLOPE_STEPS.indexOf(this.aim.a);
        const cur = idx === -1 ? 5 : idx;
        const nextIdx = Math.max(0, Math.min(SLOPE_STEPS.length - 1, cur + delta));
        this.setAim({ a: SLOPE_STEPS[nextIdx] }, true);
      } else if (param === "x1") {
        this.setAim({ x1: Math.max(-7, Math.min(7, snapHalf(this.aim.x1 + delta))) }, true);
      } else if (param === "x2") {
        this.setAim({ x2: Math.max(-7, Math.min(7, snapHalf(this.aim.x2 + delta))) }, true);
      }
    }
    startGame(mode) {
      if (mode) this.modeFilter = mode;
      this.audio.initAndUnlock();
      this.screen = "playing";
      this.score = 0;
      this.lives = MAX_LIVES;
      this.streak = 0;
      this.bestRunStreak = 0;
      this.wave = 1;
      this.puzzlesSolvedInWave = 0;
      this.ripples = [];
      this.pulses = [];
      this.callouts = [];
      this.banner = null;
      this.pendingAdvanceTimer = 0;
      this.loadNextPuzzle();
      this.renderer.resize();
      this.syncUI();
    }
    loadNextPuzzle() {
      this.puzzle = generateWavePuzzle(this.wave, this.puzzlesSolvedInWave, this.modeFilter, this.rng);
      this.aim = defaultAimForPuzzle(this.puzzle);
      this.syncUI();
    }
    setAim(partial, playAudio = false) {
      this.aim = { ...this.aim, ...partial };
      const prox = computeProximity(this.puzzle, this.aim);
      if (playAudio) {
        this.audio.playTick();
        const isImpossible = this.puzzle.mode === "split" && !this.puzzle.hasSolution;
        this.audio.triggerTuningFork(prox, isImpossible);
      }
      this.syncUI();
    }
    firePulse() {
      if (this.screen !== "playing" || this.pendingAdvanceTimer > 0) return;
      this.audio.playFire();
      if (this.puzzle.mode === "graph") {
        const result = evaluateGraphMatch(this.puzzle, this.aim);
        const start = { x: this.aim.h, y: this.aim.k };
        const endL = {
          x: this.puzzle.sensorLeft.x,
          y: this.aim.a * Math.abs(this.puzzle.sensorLeft.x - this.aim.h) + this.aim.k
        };
        const endR = {
          x: this.puzzle.sensorRight.x,
          y: this.aim.a * Math.abs(this.puzzle.sensorRight.x - this.aim.h) + this.aim.k
        };
        this.pulses.push({
          t: 0,
          speed: 3.4,
          hit: result.exact,
          startLeft: start,
          endLeft: endL,
          startRight: start,
          endRight: endR
        });
        if (result.exact) {
          this.handleSuccess(
            this.puzzle.sensorLeft.x,
            this.puzzle.sensorLeft.y,
            this.puzzle.sensorRight.x,
            this.puzzle.sensorRight.y,
            "DUAL SENSOR LOCK!",
            formatGraphEquation(this.aim.a, this.aim.h, this.aim.k)
          );
        } else {
          const hint = !result.vertexHit ? `Align vertex (h, k) to Ridge (${this.puzzle.targetH}, ${this.puzzle.targetK})` : "Adjust slope a to hit both canyon wall sensors";
          this.handleMiss("PULSE MISSED \u2014 SENSORS REPOSITIONED", hint);
        }
        return;
      }
      if (!this.puzzle.hasSolution) {
        const v2 = { x: this.puzzle.vertexX, y: 0 };
        this.pulses.push({
          t: 0,
          speed: 3.2,
          hit: false,
          startLeft: v2,
          endLeft: { x: this.puzzle.vertexX - 3, y: this.puzzle.a * 3 },
          startRight: v2,
          endRight: { x: this.puzzle.vertexX + 3, y: this.puzzle.a * 3 }
        });
        this.handleMiss(
          "IMPOSSIBLE NEGATIVE DISTANCE!",
          `|expression| \u2265 0 can never equal ${this.puzzle.c}. Use NO SOLUTION!`
        );
        return;
      }
      const res = evaluateSplitMatch(this.puzzle, this.aim);
      const v = { x: this.puzzle.vertexX, y: 0 };
      this.pulses.push({
        t: 0,
        speed: 3.4,
        hit: res.exact,
        startLeft: v,
        endLeft: { x: this.aim.x1, y: this.puzzle.c },
        startRight: v,
        endRight: { x: this.aim.x2, y: this.puzzle.c }
      });
      if (res.exact) {
        this.handleSuccess(
          this.puzzle.root1,
          this.puzzle.c,
          this.puzzle.root2,
          this.puzzle.c,
          "BRANCH ROOTS LOCKED!",
          `x = ${formatNum(this.puzzle.root1)} & x = ${formatNum(this.puzzle.root2)}`
        );
      } else {
        const hint = `Split into two equations: ${formatBranchSplitHint(this.puzzle.a, this.puzzle.b, this.puzzle.c).pos}  and  ${formatBranchSplitHint(this.puzzle.a, this.puzzle.b, this.puzzle.c).neg}`;
        this.handleMiss("BRANCH MISS \u2014 SENSORS REPOSITIONED", hint);
      }
    }
    flagNoSolution() {
      if (this.screen !== "playing" || this.pendingAdvanceTimer > 0) return;
      if (this.puzzle.mode === "split" && !this.puzzle.hasSolution) {
        this.audio.playNoSolution();
        this.handleSuccess(
          this.puzzle.vertexX,
          0,
          this.puzzle.vertexX,
          this.puzzle.c,
          "NO SOLUTION VERIFIED!",
          `|expression| \u2265 0 cannot reach y = ${this.puzzle.c}`,
          true
        );
        return;
      }
      const reason = this.puzzle.mode === "graph" ? "Graph transformations always have a valid V-beam reflection!" : `Since c = ${this.puzzle.c} \u2265 0, this equation has real branch solutions!`;
      this.handleMiss("FALSE NO-SOLUTION FLAG", reason);
    }
    handleSuccess(x1, y1, x2, y2, title, sub, isNoSol = false) {
      this.streak += 1;
      this.bestRunStreak = Math.max(this.bestRunStreak, this.streak);
      const pts = 100 + Math.min(200, (this.streak - 1) * 25) + (this.wave - 1) * 20;
      this.score += pts;
      this.puzzlesSolvedInWave += 1;
      if (!isNoSol) {
        this.audio.playMatch(this.streak);
      }
      navigator.vibrate?.(18);
      for (let i = 0; i < 3; i++) {
        this.ripples.push({
          x: x1,
          y: y1,
          radius: 8 + i * 16,
          maxRadius: 280 + i * 70,
          alpha: 0.9 - i * 0.2,
          color: i % 2 === 0 ? "#22d3ee" : "#c084fc",
          lineWidth: 3 - i * 0.6
        });
        if (Math.hypot(x2 - x1, y2 - y1) > 0.1) {
          this.ripples.push({
            x: x2,
            y: y2,
            radius: 8 + i * 16,
            maxRadius: 280 + i * 70,
            alpha: 0.9 - i * 0.2,
            color: i % 2 === 0 ? "#c084fc" : "#22d3ee",
            lineWidth: 3 - i * 0.6
          });
        }
      }
      this.callouts.push({
        x: (x1 + x2) * 0.5,
        y: Math.max(y1, y2) + 0.6,
        text: `+${pts} LOCK`,
        color: "#67e8f9",
        life: 1.25,
        maxLife: 1.25
      });
      let bannerKind = "success";
      let bannerTitle = title;
      let bannerSub = sub;
      if (this.puzzlesSolvedInWave >= PUZZLES_PER_WAVE) {
        this.wave += 1;
        this.puzzlesSolvedInWave = 0;
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        this.audio.playLevelUp();
        bannerKind = "levelup";
        bannerTitle = `SECTOR WAVE ${this.wave} UNLOCKED!`;
        bannerSub = `+${pts} pts \xB7 Integrity Restored`;
      }
      this.showBanner(bannerTitle, bannerSub, bannerKind, 1.8);
      this.persistRecords();
      this.pendingAdvanceTimer = 0.85;
      this.syncUI();
    }
    handleMiss(title, sub) {
      this.audio.playMiss();
      navigator.vibrate?.([20, 40, 20]);
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      const vx = this.puzzle.mode === "graph" ? this.aim.h : this.puzzle.vertexX;
      const vy = this.puzzle.mode === "graph" ? this.aim.k : 0;
      this.ripples.push({
        x: vx,
        y: vy,
        radius: 10,
        maxRadius: 180,
        alpha: 0.85,
        color: "#fbbf24",
        lineWidth: 2.5
      });
      if (this.lives <= 0) {
        this.showBanner("ARRAY INTEGRITY DEPLETED", "Debriefing acoustic telemetry...", "miss", 1.6);
        this.persistRecords();
        this.screen = "gameover";
        this.syncUI();
        return;
      }
      this.puzzle = repositionPuzzleOnMiss(this.puzzle, this.rng);
      const updatedSub = this.puzzle.mode === "graph" ? `New target Ridge (${this.puzzle.targetH}, ${this.puzzle.targetK}) \u2014 re-aim & fire` : sub;
      this.showBanner(title, updatedSub, "miss", 2.4);
      this.syncUI();
    }
    showBanner(text, subtext, kind, duration) {
      this.banner = { text, subtext, kind, timer: duration };
      this.toastTitleEl.textContent = text;
      this.toastSubEl.textContent = subtext;
      this.toastEl.className = `radar-toast visible ${kind}`;
    }
    syncMuteButton() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
      this.muteBtn.classList.toggle("muted", muted);
    }
    syncUI() {
      const appShell = document.querySelector(".app-shell");
      const wasTitleMode = appShell?.classList.contains("title-mode");
      const isTitleMode = this.screen === "title";
      appShell?.classList.toggle("title-mode", isTitleMode);
      if (wasTitleMode !== isTitleMode) {
        this.renderer.resize();
      }
      this.titleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", this.screen !== "gameover");
      this.hudWaveEl.textContent = `W${this.wave} \xB7 ${this.puzzlesSolvedInWave}/${PUZZLES_PER_WAVE}`;
      this.hudScoreEl.textContent = String(this.score);
      this.hudBestEl.textContent = String(Math.max(this.records.highScore, this.score));
      this.hudStreakEl.textContent = `\xD7${this.streak}`;
      this.hudLivesEl.textContent = "\u25C6".repeat(this.lives) + "\u25C7".repeat(MAX_LIVES - this.lives);
      this.hudLivesEl.setAttribute("aria-label", `${this.lives} of ${MAX_LIVES} array integrity`);
      this.hudModeBadgeEl.textContent = this.puzzle.mode === "graph" ? "GRAPH TRANSFORM" : "EQUATION SPLIT";
      this.hudModeBadgeEl.classList.toggle("split", this.puzzle.mode === "split");
      this.syncMuteButton();
      if (this.screen === "gameover") {
        this.goScoreEl.textContent = String(this.score);
        this.goBestEl.textContent = String(Math.max(this.records.highScore, this.score));
        this.goWaveEl.textContent = `Wave ${this.wave}`;
        this.goStreakEl.textContent = `\xD7${this.bestRunStreak}`;
      }
      const prox = computeProximity(this.puzzle, this.aim);
      const freqHz = this.puzzle.mode === "split" && !this.puzzle.hasSolution ? 165 : Math.round(220 + Math.pow(prox, 1.35) * 440);
      this.freqFillEl.style.width = `${Math.round(prox * 100)}%`;
      this.freqFillEl.classList.toggle("locked", prox >= 0.96);
      this.freqLabelEl.textContent = this.puzzle.mode === "split" && !this.puzzle.hasSolution ? "165 Hz \xB7 NEGATIVE ZONE" : `${freqHz} Hz \xB7 ${Math.round(prox * 100)}% LOCK`;
      if (this.puzzle.mode === "graph") {
        this.graphControlsEl.classList.remove("hidden");
        this.splitControlsEl.classList.add("hidden");
        this.eqTitleEl.textContent = "SONAR BEAM FUNCTION";
        this.eqMainEl.textContent = formatGraphEquation(this.aim.a, this.aim.h, this.aim.k);
        this.eqHintEl.textContent = `Aim Ridge (${this.puzzle.targetH}, ${this.puzzle.targetK}) & Twin Wall Sensors`;
        this.sliderH.value = String(this.aim.h);
        this.sliderK.value = String(this.aim.k);
        const aIdx = SLOPE_STEPS.indexOf(this.aim.a);
        this.sliderA.value = String(aIdx === -1 ? 5 : aIdx);
        this.valHEl.textContent = formatNum(this.aim.h);
        this.valKEl.textContent = formatNum(this.aim.k);
        this.valAEl.textContent = formatNum(this.aim.a);
      } else {
        this.graphControlsEl.classList.add("hidden");
        this.splitControlsEl.classList.remove("hidden");
        this.eqTitleEl.textContent = "SOLVE DUAL-BRANCH EQUATION";
        this.eqMainEl.textContent = formatSplitEquation(this.puzzle.a, this.puzzle.b, this.puzzle.c);
        const splitHint = formatBranchSplitHint(this.puzzle.a, this.puzzle.b, this.puzzle.c);
        this.eqHintEl.textContent = this.puzzle.hasSolution ? `Split: ${splitHint.neg}  |  ${splitHint.pos}` : `${splitHint.pos} \u2014 ${splitHint.neg}`;
        this.sliderX1.value = String(this.aim.x1);
        this.sliderX2.value = String(this.aim.x2);
        this.valX1El.textContent = formatNum(this.aim.x1);
        this.valX2El.textContent = formatNum(this.aim.x2);
      }
      this.noSolBtn.classList.toggle("highlight", this.puzzle.mode === "split");
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      this.gpCooldown = Math.max(0, this.gpCooldown - dt);
      const axX = gp.axes[0] ?? 0;
      const axY = gp.axes[1] ?? 0;
      if (this.gpCooldown <= 0) {
        if (axX < -0.5 || gp.buttons[14]?.pressed) {
          this.stepParam(this.puzzle.mode === "graph" ? "h" : "x1", -1);
          this.gpCooldown = 0.16;
        } else if (axX > 0.5 || gp.buttons[15]?.pressed) {
          this.stepParam(this.puzzle.mode === "graph" ? "h" : "x1", 1);
          this.gpCooldown = 0.16;
        } else if (axY < -0.5 || gp.buttons[12]?.pressed) {
          this.stepParam(this.puzzle.mode === "graph" ? "k" : "x2", 1);
          this.gpCooldown = 0.16;
        } else if (axY > 0.5 || gp.buttons[13]?.pressed) {
          this.stepParam(this.puzzle.mode === "graph" ? "k" : "x2", -1);
          this.gpCooldown = 0.16;
        } else if (gp.buttons[4]?.pressed) {
          this.stepParam("a", -1);
          this.gpCooldown = 0.18;
        } else if (gp.buttons[5]?.pressed) {
          this.stepParam("a", 1);
          this.gpCooldown = 0.18;
        }
      }
      const fireDown = Boolean(gp.buttons[0]?.pressed);
      if (fireDown && !this.gpFirePrev) this.firePulse();
      this.gpFirePrev = fireDown;
      const noSolDown = Boolean(gp.buttons[1]?.pressed);
      if (noSolDown && !this.gpNoSolPrev) this.flagNoSolution();
      this.gpNoSolPrev = noSolDown;
    }
    stepSim(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.renderer.step(clampedDt);
      if (this.screen === "title") {
        this.titleDemoTime += clampedDt;
        if (this.puzzle.mode === "graph") {
          this.aim.h = Math.sin(this.titleDemoTime * 0.7) * 2.5;
          this.aim.k = Math.cos(this.titleDemoTime * 0.5) * 1.4 - 0.5;
          this.aim.a = 1 + Math.sin(this.titleDemoTime * 0.9) * 0.45;
        }
      } else if (this.screen === "playing") {
        this.pollGamepad(clampedDt);
      }
      if (this.puzzle.repositionT < 1) {
        this.puzzle.repositionT = Math.min(1, this.puzzle.repositionT + clampedDt * 2.8);
      }
      if (this.pendingAdvanceTimer > 0) {
        this.pendingAdvanceTimer -= clampedDt;
        if (this.pendingAdvanceTimer <= 0 && this.screen === "playing") {
          this.pendingAdvanceTimer = 0;
          this.loadNextPuzzle();
        }
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        this.pulses[i].t += clampedDt * this.pulses[i].speed;
        if (this.pulses[i].t >= 1) {
          this.pulses.splice(i, 1);
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += clampedDt * 240;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        this.callouts[i].life -= clampedDt;
        if (this.callouts[i].life <= 0) {
          this.callouts.splice(i, 1);
        }
      }
      if (this.banner) {
        this.banner.timer -= clampedDt;
        if (this.banner.timer <= 0) {
          this.banner = null;
          this.toastEl.classList.remove("visible");
        }
      }
      const prox = computeProximity(this.puzzle, this.aim);
      this.renderer.render(
        this.puzzle,
        this.aim,
        this.ripples,
        this.pulses,
        this.callouts,
        prox,
        this.activeDrag,
        this.screen === "title"
      );
    }
    loop = (now) => {
      const dt = (now - this.lastTime) / 1e3;
      this.lastTime = now;
      if (!this.paused) {
        this.stepSim(dt);
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: Math.max(this.records.highScore, this.score),
        lives: this.lives,
        maxLives: MAX_LIVES,
        streak: this.streak,
        wave: this.wave,
        puzzlesSolvedInWave: this.puzzlesSolvedInWave,
        puzzlesPerWave: PUZZLES_PER_WAVE,
        modeFilter: this.modeFilter,
        puzzleMode: this.puzzle.mode,
        proximity: computeProximity(this.puzzle, this.aim),
        player: { ...this.aim }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSim(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastTime = performance.now();
        },
        start(mode) {
          self.startGame(mode);
        },
        firePulse() {
          self.firePulse();
        },
        flagNoSolution() {
          self.flagNoSolution();
        },
        setAim(partial) {
          self.setAim(partial, false);
        },
        getCurrentPuzzle() {
          return self.puzzle;
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new CanyonEchoGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcHV6emxlcy50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvbmFyQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRyYWNrc1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIC8vIFJlc29uYW50IHR1bmluZy1mb3JrIGh1bSBub2RlcyAoYXR0YWNoZWQgdG8gbWFuYWdlci5jb250ZXh0IC0+IG1hbmFnZXIuc2Z4R2FpbilcbiAgcHJpdmF0ZSBodW1Pc2MxOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bU9zYzI6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1TaWxlbmNlVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2FueW9uX2VjaG9fYXJyYXlfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXRBbmRVbmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9jYW55b25fcmFkYXJfYmdtLm1wMycsXG4gICAgICAgIHB1bHNlX2ZpcmU6ICdhc3NldHMvYXVkaW8vcHVsc2VfZmlyZS53YXYnLFxuICAgICAgICBwaW5nX21hdGNoOiAnYXNzZXRzL2F1ZGlvL3BpbmdfbWF0Y2gud2F2JyxcbiAgICAgICAgbm9fc29sdXRpb25fbG9jazogJ2Fzc2V0cy9hdWRpby9ub19zb2x1dGlvbl9sb2NrLndhdicsXG4gICAgICAgIG1pc3NfcmVwb3NpdGlvbjogJ2Fzc2V0cy9hdWRpby9taXNzX3JlcG9zaXRpb24ud2F2JyxcbiAgICAgICAgbGV2ZWxfdXA6ICdhc3NldHMvYXVkaW8vbGV2ZWxfdXAud2F2JyxcbiAgICAgICAgdWlfdGljazogJ2Fzc2V0cy9hdWRpby91aV90aWNrLndhdicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMudHJhY2tzUmVhZHkgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy50cmFja3NSZWFkeSAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gICAgdGhpcy5lbnN1cmVUdW5pbmdGb3JrTm9kZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlVHVuaW5nRm9ya05vZGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLmh1bU9zYzEpIHJldHVybjtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIGN0eC5jdXJyZW50VGltZSk7XG4gICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuXG4gICAgY29uc3Qgb3NjMSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgb3NjMS50eXBlID0gJ3NpbmUnO1xuICAgIG9zYzEuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgY3R4LmN1cnJlbnRUaW1lKTtcbiAgICBvc2MxLmNvbm5lY3QoZ2Fpbik7XG5cbiAgICAvLyBTdWJ0bGUgaGFybW9uaWMgb3ZlcnRvbmUgKHBlcmZlY3QgZmlmdGggLyBvY3RhdmUgc2hpbW1lcilcbiAgICBjb25zdCBvc2MyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjMkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCBjdHguY3VycmVudFRpbWUpO1xuICAgIG9zYzJHYWluLmNvbm5lY3QoZ2Fpbik7XG5cbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQ0MCwgY3R4LmN1cnJlbnRUaW1lKTtcbiAgICBvc2MyLmNvbm5lY3Qob3NjMkdhaW4pO1xuXG4gICAgb3NjMS5zdGFydCgpO1xuICAgIG9zYzIuc3RhcnQoKTtcblxuICAgIHRoaXMuaHVtT3NjMSA9IG9zYzE7XG4gICAgdGhpcy5odW1Pc2MyID0gb3NjMjtcbiAgICB0aGlzLmh1bUdhaW4gPSBnYWluO1xuICB9XG5cbiAgLyoqXG4gICAqIFJlc29uYW50IHR1bmluZy1mb3JrIGh1bSB0aGF0IHJpc2VzIGluIHBpdGNoIGFzIHBsYXllciB2YWx1ZXMgZ2V0IGNsb3NlciB0byB0YXJnZXQuXG4gICAqIHByb3hpbWl0eTogMCAoZmFyKSAtPiAxIChleGFjdCBsb2NrKS5cbiAgICovXG4gIHRyaWdnZXJUdW5pbmdGb3JrKHByb3hpbWl0eTogbnVtYmVyLCBpc0ltcG9zc2libGUgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuaHVtT3NjMSkgdGhpcy5lbnN1cmVUdW5pbmdGb3JrTm9kZXMoKTtcbiAgICBpZiAoIXRoaXMuaHVtT3NjMSB8fCAhdGhpcy5odW1Pc2MyIHx8ICF0aGlzLmh1bUdhaW4pIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcHJveGltaXR5KSk7XG4gICAgLy8gU21vb3RoIG11c2ljYWwgY3VydmUgZnJvbSBBMyAoMjIwSHopIHVwIHRvIEU1ICg2NTkuMjVIeikgb24gZXhhY3QgbG9ja1xuICAgIGNvbnN0IGJhc2VGcmVxID0gaXNJbXBvc3NpYmxlXG4gICAgICA/IDE2NSAvLyBsb3cgZGlzc29uYW50IHN1Yi1odW0gZm9yIG5lZ2F0aXZlLWRpc3RhbmNlIHRlcnJpdG9yeVxuICAgICAgOiAyMjAgKyBNYXRoLnBvdyhjbGFtcGVkLCAxLjM1KSAqIDQzOS4yNTtcbiAgICBjb25zdCBoYXJtb25pYyA9IGlzSW1wb3NzaWJsZSA/IGJhc2VGcmVxICogMS40MTQgOiBiYXNlRnJlcSAqIChjbGFtcGVkID4gMC45NiA/IDEuNSA6IDIuMCk7XG4gICAgY29uc3QgdGFyZ2V0Vm9sID0gaXNJbXBvc3NpYmxlID8gMC4wNiA6IDAuMDU1ICsgY2xhbXBlZCAqIDAuMDk1O1xuXG4gICAgdGhpcy5odW1Pc2MxLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoYmFzZUZyZXEsIG5vdywgMC4wMzUpO1xuICAgIHRoaXMuaHVtT3NjMi5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGhhcm1vbmljLCBub3csIDAuMDM1KTtcbiAgICB0aGlzLmh1bUdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMobm93KTtcbiAgICB0aGlzLmh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0Vm9sLCBub3csIDAuMDI1KTtcblxuICAgIGlmICh0aGlzLmh1bVNpbGVuY2VUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmh1bVNpbGVuY2VUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuaHVtU2lsZW5jZVRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgY29uc3QgYyA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgICAgaWYgKGMgJiYgdGhpcy5odW1HYWluKSB7XG4gICAgICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLjAwMDEsIGMuY3VycmVudFRpbWUsIDAuMTQpO1xuICAgICAgfVxuICAgICAgdGhpcy5odW1TaWxlbmNlVGltZXIgPSBudWxsO1xuICAgIH0sIDQyMCk7XG4gIH1cblxuICBwbGF5VGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHJhY2tzUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgndWlfdGljaycsIHsgdm9sdW1lOiAwLjQ1LCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiA0NSB9KTtcbiAgfVxuXG4gIHBsYXlGaXJlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50cmFja3NSZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdwdWxzZV9maXJlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHBsYXlNYXRjaChzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy50cmFja3NSZWFkeSkgcmV0dXJuO1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjI4LCAxICsgTWF0aC5tYXgoMCwgc3RyZWFrIC0gMSkgKiAwLjA0NSk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3BpbmdfbWF0Y2gnLCB7IHZvbHVtZTogMC44NSwgcmF0ZSB9KTtcbiAgfVxuXG4gIHBsYXlOb1NvbHV0aW9uKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50cmFja3NSZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdub19zb2x1dGlvbl9sb2NrJywgeyB2b2x1bWU6IDAuODIgfSk7XG4gIH1cblxuICBwbGF5TWlzcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHJhY2tzUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnbWlzc19yZXBvc2l0aW9uJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwbGF5TGV2ZWxVcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHJhY2tzUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnbGV2ZWxfdXAnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKG5leHQgJiYgdGhpcy5odW1HYWluICYmIHRoaXMubWFuYWdlci5jb250ZXh0KSB7XG4gICAgICB0aGlzLmh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4wMDAxLCB0aGlzLm1hbmFnZXIuY29udGV4dC5jdXJyZW50VGltZSwgMC4wMik7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaHVtU2lsZW5jZVRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuaHVtU2lsZW5jZVRpbWVyKTtcbiAgICAgIHRoaXMuaHVtU2lsZW5jZVRpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuaHVtT3NjMT8uc3RvcCgpO1xuICAgICAgdGhpcy5odW1Pc2MyPy5zdG9wKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgaWYgYWxyZWFkeSBzdG9wcGVkXG4gICAgfVxuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEdyYXBoUHV6emxlLCBQbGF5ZXJBaW0sIFBsYXlNb2RlRmlsdGVyLCBQdXp6bGUsIFNwbGl0UHV6emxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmxldCBuZXh0UHV6emxlSWQgPSAxO1xuXG5mdW5jdGlvbiBwaWNrPFQ+KGFycjogcmVhZG9ubHkgVFtdLCBybmc6ICgpID0+IG51bWJlcik6IFQge1xuICByZXR1cm4gYXJyW01hdGguZmxvb3Iocm5nKCkgKiBhcnIubGVuZ3RoKV07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVTZWVkZWRSbmcoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IHMgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gcyAvIDB4MTAwMDAwMDAwO1xuICB9O1xufVxuXG5leHBvcnQgY29uc3QgU0xPUEVfU1RFUFMgPSBbLTIsIC0xLjUsIC0xLCAtMC41LCAwLjUsIDEsIDEuNSwgMl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBmdW5jdGlvbiBzbmFwSGFsZih2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZCh2ICogMikgLyAyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc25hcEludCh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZCh2KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE51bShuOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoTWF0aC5hYnMobikgPCAxZS02KSByZXR1cm4gJzAnO1xuICBpZiAoTnVtYmVyLmlzSW50ZWdlcihuKSkgcmV0dXJuIFN0cmluZyhuKTtcbiAgcmV0dXJuIE51bWJlcihuLnRvRml4ZWQoMSkpLnRvU3RyaW5nKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRHcmFwaEVxdWF0aW9uKGE6IG51bWJlciwgaDogbnVtYmVyLCBrOiBudW1iZXIpOiBzdHJpbmcge1xuICBsZXQgYVN0ciA9ICcnO1xuICBpZiAoYSA9PT0gMSkgYVN0ciA9ICcnO1xuICBlbHNlIGlmIChhID09PSAtMSkgYVN0ciA9ICctJztcbiAgZWxzZSBhU3RyID0gZm9ybWF0TnVtKGEpO1xuXG4gIGxldCBpbm5lciA9ICd4JztcbiAgaWYgKGggPiAwKSBpbm5lciA9IGB4IC0gJHtmb3JtYXROdW0oaCl9YDtcbiAgZWxzZSBpZiAoaCA8IDApIGlubmVyID0gYHggKyAke2Zvcm1hdE51bShNYXRoLmFicyhoKSl9YDtcblxuICBsZXQga1N0ciA9ICcnO1xuICBpZiAoayA+IDApIGtTdHIgPSBgICsgJHtmb3JtYXROdW0oayl9YDtcbiAgZWxzZSBpZiAoayA8IDApIGtTdHIgPSBgIC0gJHtmb3JtYXROdW0oTWF0aC5hYnMoaykpfWA7XG5cbiAgcmV0dXJuIGB5ID0gJHthU3RyfXwke2lubmVyfXwke2tTdHJ9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFNwbGl0RXF1YXRpb24oYTogbnVtYmVyLCBiOiBudW1iZXIsIGM6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGFTdHIgPSBhID09PSAxID8gJ3gnIDogYCR7Zm9ybWF0TnVtKGEpfXhgO1xuICBsZXQgaW5uZXIgPSBhU3RyO1xuICBpZiAoYiA+IDApIGlubmVyID0gYCR7YVN0cn0gKyAke2Zvcm1hdE51bShiKX1gO1xuICBlbHNlIGlmIChiIDwgMCkgaW5uZXIgPSBgJHthU3RyfSAtICR7Zm9ybWF0TnVtKE1hdGguYWJzKGIpKX1gO1xuICByZXR1cm4gYHwke2lubmVyfXwgPSAke2Zvcm1hdE51bShjKX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0QnJhbmNoU3BsaXRIaW50KGE6IG51bWJlciwgYjogbnVtYmVyLCBjOiBudW1iZXIpOiB7IHBvczogc3RyaW5nOyBuZWc6IHN0cmluZyB9IHtcbiAgY29uc3QgYVN0ciA9IGEgPT09IDEgPyAneCcgOiBgJHtmb3JtYXROdW0oYSl9eGA7XG4gIGxldCBpbm5lciA9IGFTdHI7XG4gIGlmIChiID4gMCkgaW5uZXIgPSBgJHthU3RyfSArICR7Zm9ybWF0TnVtKGIpfWA7XG4gIGVsc2UgaWYgKGIgPCAwKSBpbm5lciA9IGAke2FTdHJ9IC0gJHtmb3JtYXROdW0oTWF0aC5hYnMoYikpfWA7XG4gIGlmIChjIDwgMCkge1xuICAgIHJldHVybiB7XG4gICAgICBwb3M6IGB8JHtpbm5lcn18IFx1MjI2NSAwIGFsd2F5c2AsXG4gICAgICBuZWc6IGBDYW5ub3QgZXF1YWwgJHtmb3JtYXROdW0oYyl9YCxcbiAgICB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgcG9zOiBgJHtpbm5lcn0gPSAke2Zvcm1hdE51bShjKX1gLFxuICAgIG5lZzogYCR7aW5uZXJ9ID0gJHtmb3JtYXROdW0oLWMpfWAsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUdyYXBoUHV6emxlKFxuICB3YXZlOiBudW1iZXIsXG4gIHJuZzogKCkgPT4gbnVtYmVyLFxuICBwcmV2PzogR3JhcGhQdXp6bGVcbik6IEdyYXBoUHV6emxlIHtcbiAgbGV0IGFsbG93ZWRBOiBudW1iZXJbXTtcbiAgaWYgKHdhdmUgPD0gMSkge1xuICAgIGFsbG93ZWRBID0gWzFdO1xuICB9IGVsc2UgaWYgKHdhdmUgPD0gMykge1xuICAgIGFsbG93ZWRBID0gWzAuNSwgMSwgMl07XG4gIH0gZWxzZSBpZiAod2F2ZSA8PSA1KSB7XG4gICAgYWxsb3dlZEEgPSBbLTEsIC0yLCAwLjUsIDEsIDJdO1xuICB9IGVsc2Uge1xuICAgIGFsbG93ZWRBID0gWy0yLCAtMS41LCAtMSwgLTAuNSwgMC41LCAxLCAxLjUsIDJdO1xuICB9XG5cbiAgZm9yIChsZXQgYXR0ZW1wdCA9IDA7IGF0dGVtcHQgPCA2MDsgYXR0ZW1wdCsrKSB7XG4gICAgY29uc3QgdGFyZ2V0QSA9IHBpY2soYWxsb3dlZEEsIHJuZyk7XG4gICAgY29uc3QgdGFyZ2V0SCA9IE1hdGguZmxvb3Iocm5nKCkgKiA5KSAtIDQ7IC8vIC00Li40XG4gICAgY29uc3QgdGFyZ2V0SyA9IE1hdGguZmxvb3Iocm5nKCkgKiA3KSAtIDM7IC8vIC0zLi4zXG4gICAgY29uc3QgZHhPcHRpb25zID0gTWF0aC5hYnModGFyZ2V0QSkgPT09IDAuNSB8fCBNYXRoLmFicyh0YXJnZXRBKSA9PT0gMS41ID8gWzIsIDRdIDogWzIsIDMsIDRdO1xuICAgIGNvbnN0IHNlbnNvckR4ID0gcGljayhkeE9wdGlvbnMsIHJuZyk7XG5cbiAgICBjb25zdCB4TCA9IHRhcmdldEggLSBzZW5zb3JEeDtcbiAgICBjb25zdCB4UiA9IHRhcmdldEggKyBzZW5zb3JEeDtcbiAgICBjb25zdCB5VCA9IHRhcmdldEsgKyB0YXJnZXRBICogc2Vuc29yRHg7XG5cbiAgICBpZiAoeEwgPCAtNyB8fCB4UiA+IDcgfHwgeVQgPCAtNSB8fCB5VCA+IDUpIGNvbnRpbnVlO1xuICAgIGlmIChcbiAgICAgIHByZXYgJiZcbiAgICAgIHByZXYudGFyZ2V0QSA9PT0gdGFyZ2V0QSAmJlxuICAgICAgcHJldi50YXJnZXRIID09PSB0YXJnZXRIICYmXG4gICAgICBwcmV2LnRhcmdldEsgPT09IHRhcmdldEsgJiZcbiAgICAgIHByZXYuc2Vuc29yRHggPT09IHNlbnNvckR4XG4gICAgKSB7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgbW9kZTogJ2dyYXBoJyxcbiAgICAgIGlkOiBuZXh0UHV6emxlSWQrKyxcbiAgICAgIHdhdmUsXG4gICAgICB0YXJnZXRBLFxuICAgICAgdGFyZ2V0SCxcbiAgICAgIHRhcmdldEssXG4gICAgICBzZW5zb3JEeCxcbiAgICAgIHNlbnNvckxlZnQ6IHsgeDogeEwsIHk6IHlUIH0sXG4gICAgICBzZW5zb3JSaWdodDogeyB4OiB4UiwgeTogeVQgfSxcbiAgICAgIHByZXZTZW5zb3JMZWZ0OiBwcmV2ID8geyAuLi5wcmV2LnNlbnNvckxlZnQgfSA6IHVuZGVmaW5lZCxcbiAgICAgIHByZXZTZW5zb3JSaWdodDogcHJldiA/IHsgLi4ucHJldi5zZW5zb3JSaWdodCB9IDogdW5kZWZpbmVkLFxuICAgICAgcmVwb3NpdGlvblQ6IHByZXYgPyAwIDogMSxcbiAgICAgIGxhYmVsOiAnVFdJTiBTRU5TT1IgTE9DSycsXG4gICAgfTtcbiAgfVxuXG4gIC8vIERldGVybWluaXN0aWMgc2FmZSBmYWxsYmFja1xuICByZXR1cm4ge1xuICAgIG1vZGU6ICdncmFwaCcsXG4gICAgaWQ6IG5leHRQdXp6bGVJZCsrLFxuICAgIHdhdmUsXG4gICAgdGFyZ2V0QTogMSxcbiAgICB0YXJnZXRIOiAxLFxuICAgIHRhcmdldEs6IC0yLFxuICAgIHNlbnNvckR4OiAzLFxuICAgIHNlbnNvckxlZnQ6IHsgeDogLTIsIHk6IDEgfSxcbiAgICBzZW5zb3JSaWdodDogeyB4OiA0LCB5OiAxIH0sXG4gICAgcHJldlNlbnNvckxlZnQ6IHByZXYgPyB7IC4uLnByZXYuc2Vuc29yTGVmdCB9IDogdW5kZWZpbmVkLFxuICAgIHByZXZTZW5zb3JSaWdodDogcHJldiA/IHsgLi4ucHJldi5zZW5zb3JSaWdodCB9IDogdW5kZWZpbmVkLFxuICAgIHJlcG9zaXRpb25UOiBwcmV2ID8gMCA6IDEsXG4gICAgbGFiZWw6ICdUV0lOIFNFTlNPUiBMT0NLJyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlU3BsaXRQdXp6bGUoXG4gIHdhdmU6IG51bWJlcixcbiAgcm5nOiAoKSA9PiBudW1iZXIsXG4gIHByZXY/OiBTcGxpdFB1enpsZSxcbiAgZm9yY2VOb1NvbHV0aW9uPzogYm9vbGVhblxuKTogU3BsaXRQdXp6bGUge1xuICAvLyBXYXZlIDIgaW50cm9kdWNlcyBwb3NpdGl2ZSBzcGxpdHM7IHdhdmUgNCsgaW5jbHVkZXMgfjI4JSBObyBTb2x1dGlvbiB0cmFwc1xuICBjb25zdCBhbGxvd05vU29sdXRpb24gPSB3YXZlID49IDQgfHwgZm9yY2VOb1NvbHV0aW9uID09PSB0cnVlO1xuICBjb25zdCBzaG91bGRCZU5vU29sdXRpb24gPVxuICAgIGZvcmNlTm9Tb2x1dGlvbiA9PT0gdHJ1ZSB8fCAoYWxsb3dOb1NvbHV0aW9uICYmIHJuZygpIDwgMC4zICYmICghcHJldiB8fCBwcmV2Lmhhc1NvbHV0aW9uKSk7XG5cbiAgY29uc3QgYWxsb3dlZEEgPSB3YXZlIDw9IDIgPyBbMV0gOiBbMSwgMl07XG5cbiAgaWYgKHNob3VsZEJlTm9Tb2x1dGlvbikge1xuICAgIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgNDA7IGF0dGVtcHQrKykge1xuICAgICAgY29uc3QgYSA9IHBpY2soYWxsb3dlZEEsIHJuZyk7XG4gICAgICBjb25zdCB2ZXJ0ZXhYID0gTWF0aC5mbG9vcihybmcoKSAqIDcpIC0gMzsgLy8gLTMuLjNcbiAgICAgIGNvbnN0IGIgPSAtYSAqIHZlcnRleFg7XG4gICAgICBjb25zdCBjID0gLShNYXRoLmZsb29yKHJuZygpICogNCkgKyAxKTsgLy8gLTEuLi00XG4gICAgICBpZiAocHJldiAmJiAhcHJldi5oYXNTb2x1dGlvbiAmJiBwcmV2LmEgPT09IGEgJiYgcHJldi5iID09PSBiICYmIHByZXYuYyA9PT0gYykgY29udGludWU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBtb2RlOiAnc3BsaXQnLFxuICAgICAgICBpZDogbmV4dFB1enpsZUlkKyssXG4gICAgICAgIHdhdmUsXG4gICAgICAgIGEsXG4gICAgICAgIGIsXG4gICAgICAgIGMsXG4gICAgICAgIGhhc1NvbHV0aW9uOiBmYWxzZSxcbiAgICAgICAgcm9vdDE6IG51bGwsXG4gICAgICAgIHJvb3QyOiBudWxsLFxuICAgICAgICB2ZXJ0ZXhYLFxuICAgICAgICByZXBvc2l0aW9uVDogcHJldiA/IDAgOiAxLFxuICAgICAgICBsYWJlbDogJ0JSQU5DSCBTUExJVCcsXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgNjA7IGF0dGVtcHQrKykge1xuICAgIGNvbnN0IGEgPSBwaWNrKGFsbG93ZWRBLCBybmcpO1xuICAgIGNvbnN0IHZlcnRleFggPSBNYXRoLmZsb29yKHJuZygpICogNykgLSAzOyAvLyAtMy4uM1xuICAgIGNvbnN0IGIgPSAtYSAqIHZlcnRleFg7XG4gICAgLy8gQ2hvb3NlIGludGVnZXIgb2Zmc2V0IGQgc28gcm9vdHMgYXJlIHZlcnRleFggXHUwMEIxIGRcbiAgICBjb25zdCBhbGxvd1plcm8gPSB3YXZlID49IDYgJiYgcm5nKCkgPCAwLjE0O1xuICAgIGNvbnN0IGQgPSBhbGxvd1plcm8gPyAwIDogTWF0aC5mbG9vcihybmcoKSAqIDMpICsgMTsgLy8gMS4uMyAob3IgMClcbiAgICBjb25zdCBjID0gYSAqIGQ7IC8vIEVuc3VyZXMgYyBpcyBjbGVhbiBpbnRlZ2VyIGFuZCByb290cyBhcmUgZXhhY3QgaW50ZWdlcnMhXG4gICAgaWYgKGMgPiA1KSBjb250aW51ZTtcbiAgICBjb25zdCByMSA9IHZlcnRleFggLSBkO1xuICAgIGNvbnN0IHIyID0gdmVydGV4WCArIGQ7XG4gICAgaWYgKHIxIDwgLTcgfHwgcjIgPiA3KSBjb250aW51ZTtcbiAgICBpZiAocHJldiAmJiBwcmV2Lmhhc1NvbHV0aW9uICYmIHByZXYuYSA9PT0gYSAmJiBwcmV2LmIgPT09IGIgJiYgcHJldi5jID09PSBjKSBjb250aW51ZTtcblxuICAgIHJldHVybiB7XG4gICAgICBtb2RlOiAnc3BsaXQnLFxuICAgICAgaWQ6IG5leHRQdXp6bGVJZCsrLFxuICAgICAgd2F2ZSxcbiAgICAgIGEsXG4gICAgICBiLFxuICAgICAgYyxcbiAgICAgIGhhc1NvbHV0aW9uOiB0cnVlLFxuICAgICAgcm9vdDE6IHIxLFxuICAgICAgcm9vdDI6IHIyLFxuICAgICAgdmVydGV4WCxcbiAgICAgIHByZXZSb290MTogcHJldj8ucm9vdDEgPz8gbnVsbCxcbiAgICAgIHByZXZSb290MjogcHJldj8ucm9vdDIgPz8gbnVsbCxcbiAgICAgIHJlcG9zaXRpb25UOiBwcmV2ID8gMCA6IDEsXG4gICAgICBsYWJlbDogJ0JSQU5DSCBTUExJVCcsXG4gICAgfTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgbW9kZTogJ3NwbGl0JyxcbiAgICBpZDogbmV4dFB1enpsZUlkKyssXG4gICAgd2F2ZSxcbiAgICBhOiAxLFxuICAgIGI6IC0xLFxuICAgIGM6IDMsXG4gICAgaGFzU29sdXRpb246IHRydWUsXG4gICAgcm9vdDE6IC0yLFxuICAgIHJvb3QyOiA0LFxuICAgIHZlcnRleFg6IDEsXG4gICAgcmVwb3NpdGlvblQ6IHByZXYgPyAwIDogMSxcbiAgICBsYWJlbDogJ0JSQU5DSCBTUExJVCcsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVdhdmVQdXp6bGUoXG4gIHdhdmU6IG51bWJlcixcbiAgaW5kZXhJbldhdmU6IG51bWJlcixcbiAgZmlsdGVyOiBQbGF5TW9kZUZpbHRlcixcbiAgcm5nOiAoKSA9PiBudW1iZXJcbik6IFB1enpsZSB7XG4gIGlmIChmaWx0ZXIgPT09ICdncmFwaCcpIHtcbiAgICByZXR1cm4gZ2VuZXJhdGVHcmFwaFB1enpsZSh3YXZlLCBybmcpO1xuICB9XG4gIGlmIChmaWx0ZXIgPT09ICdzcGxpdCcpIHtcbiAgICBjb25zdCBmb3JjZU5vU29sID0gd2F2ZSA+PSAyICYmIGluZGV4SW5XYXZlID09PSAyO1xuICAgIHJldHVybiBnZW5lcmF0ZVNwbGl0UHV6emxlKHdhdmUsIHJuZywgdW5kZWZpbmVkLCBmb3JjZU5vU29sID8gdHJ1ZSA6IHVuZGVmaW5lZCk7XG4gIH1cblxuICAvLyBDYW1wYWlnbiBwcm9ncmVzc2lvbiBpbnRlcmxlYXZlcyBHcmFwaCAmIFNwbGl0IG1vZGVzIHRob3VnaHRmdWxseVxuICBpZiAod2F2ZSA9PT0gMSkgcmV0dXJuIGdlbmVyYXRlR3JhcGhQdXp6bGUod2F2ZSwgcm5nKTtcbiAgaWYgKHdhdmUgPT09IDIpIHJldHVybiBnZW5lcmF0ZVNwbGl0UHV6emxlKHdhdmUsIHJuZyk7XG4gIGlmICh3YXZlID09PSAzKSByZXR1cm4gZ2VuZXJhdGVHcmFwaFB1enpsZSh3YXZlLCBybmcpO1xuICBpZiAod2F2ZSA9PT0gNCkge1xuICAgIC8vIEd1YXJhbnRlZSBhdCBsZWFzdCBvbmUgTm8gU29sdXRpb24gcHV6emxlIGluIFdhdmUgNCFcbiAgICByZXR1cm4gZ2VuZXJhdGVTcGxpdFB1enpsZSh3YXZlLCBybmcsIHVuZGVmaW5lZCwgaW5kZXhJbldhdmUgPT09IDEgPyB0cnVlIDogdW5kZWZpbmVkKTtcbiAgfVxuICBpZiAod2F2ZSA9PT0gNSkgcmV0dXJuIGdlbmVyYXRlR3JhcGhQdXp6bGUod2F2ZSwgcm5nKTtcbiAgaWYgKHdhdmUgPT09IDYpIHJldHVybiBnZW5lcmF0ZVNwbGl0UHV6emxlKHdhdmUsIHJuZyk7XG5cbiAgLy8gV2F2ZSA3KzogYWx0ZXJuYXRlIEdyYXBoIGFuZCBTcGxpdFxuICByZXR1cm4gaW5kZXhJbldhdmUgJSAyID09PSAwXG4gICAgPyBnZW5lcmF0ZUdyYXBoUHV6emxlKHdhdmUsIHJuZylcbiAgICA6IGdlbmVyYXRlU3BsaXRQdXp6bGUod2F2ZSwgcm5nKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlcG9zaXRpb25QdXp6bGVPbk1pc3MocHV6emxlOiBQdXp6bGUsIHJuZzogKCkgPT4gbnVtYmVyKTogUHV6emxlIHtcbiAgaWYgKHB1enpsZS5tb2RlID09PSAnZ3JhcGgnKSB7XG4gICAgcmV0dXJuIGdlbmVyYXRlR3JhcGhQdXp6bGUocHV6emxlLndhdmUsIHJuZywgcHV6emxlKTtcbiAgfVxuICByZXR1cm4gZ2VuZXJhdGVTcGxpdFB1enpsZShwdXp6bGUud2F2ZSwgcm5nLCBwdXp6bGUsIHB1enpsZS5oYXNTb2x1dGlvbiA/IHVuZGVmaW5lZCA6IHRydWUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVmYXVsdEFpbUZvclB1enpsZShwdXp6bGU6IFB1enpsZSk6IFBsYXllckFpbSB7XG4gIGlmIChwdXp6bGUubW9kZSA9PT0gJ2dyYXBoJykge1xuICAgIC8vIFN0YXJ0IGNsZWFubHkgb2Zmc2V0IGZyb20gdGFyZ2V0IHNvIHBsYXllciBtdXN0IHRyYW5zZm9ybSBpdFxuICAgIGNvbnN0IGggPSBwdXp6bGUudGFyZ2V0SCA9PT0gMCA/IC0yIDogMDtcbiAgICBjb25zdCBrID0gcHV6emxlLnRhcmdldEsgPT09IDAgPyAtMSA6IDA7XG4gICAgY29uc3QgYSA9IHB1enpsZS50YXJnZXRBID09PSAxICYmIHB1enpsZS53YXZlID4gMSA/IDAuNSA6IDE7XG4gICAgcmV0dXJuIHsgYSwgaCwgaywgeDE6IC0yLCB4MjogMiB9O1xuICB9XG4gIGNvbnN0IHZ4ID0gcHV6emxlLnZlcnRleFg7XG4gIGNvbnN0IHgxID0gTWF0aC5tYXgoLTcsIE1hdGgubWluKDcsIE1hdGgucm91bmQodnggLSAxKSkpO1xuICBjb25zdCB4MiA9IE1hdGgubWF4KC03LCBNYXRoLm1pbig3LCBNYXRoLnJvdW5kKHZ4ICsgMSkpKTtcbiAgcmV0dXJuIHsgYTogMSwgaDogMCwgazogMCwgeDEsIHgyIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUdyYXBoTWF0Y2gocHV6emxlOiBHcmFwaFB1enpsZSwgYWltOiBQbGF5ZXJBaW0pOiB7XG4gIGV4YWN0OiBib29sZWFuO1xuICBsZWZ0SGl0OiBib29sZWFuO1xuICByaWdodEhpdDogYm9vbGVhbjtcbiAgdmVydGV4SGl0OiBib29sZWFuO1xufSB7XG4gIGNvbnN0IHlBdExlZnQgPSBhaW0uYSAqIE1hdGguYWJzKHB1enpsZS5zZW5zb3JMZWZ0LnggLSBhaW0uaCkgKyBhaW0uaztcbiAgY29uc3QgeUF0UmlnaHQgPSBhaW0uYSAqIE1hdGguYWJzKHB1enpsZS5zZW5zb3JSaWdodC54IC0gYWltLmgpICsgYWltLms7XG4gIGNvbnN0IGxlZnRIaXQgPSBNYXRoLmFicyh5QXRMZWZ0IC0gcHV6emxlLnNlbnNvckxlZnQueSkgPCAwLjA4O1xuICBjb25zdCByaWdodEhpdCA9IE1hdGguYWJzKHlBdFJpZ2h0IC0gcHV6emxlLnNlbnNvclJpZ2h0LnkpIDwgMC4wODtcbiAgY29uc3QgdmVydGV4SGl0ID1cbiAgICBNYXRoLmFicyhhaW0uaCAtIHB1enpsZS50YXJnZXRIKSA8IDAuMDggJiYgTWF0aC5hYnMoYWltLmsgLSBwdXp6bGUudGFyZ2V0SykgPCAwLjA4O1xuICAvLyBSZXF1aXJlIGJvdGggYnJhbmNoZXMgdG8gaGl0IHRoZSB0d2luIHNlbnNvcnMgQU5EIHJlZmxlY3Qgb2ZmIHRoZSB2ZXJ0ZXggcmlkZ2VcbiAgcmV0dXJuIHtcbiAgICBleGFjdDogbGVmdEhpdCAmJiByaWdodEhpdCAmJiB2ZXJ0ZXhIaXQsXG4gICAgbGVmdEhpdCxcbiAgICByaWdodEhpdCxcbiAgICB2ZXJ0ZXhIaXQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVNwbGl0TWF0Y2gocHV6emxlOiBTcGxpdFB1enpsZSwgYWltOiBQbGF5ZXJBaW0pOiB7XG4gIGV4YWN0OiBib29sZWFuO1xuICBoaXQxOiBib29sZWFuO1xuICBoaXQyOiBib29sZWFuO1xufSB7XG4gIGlmICghcHV6emxlLmhhc1NvbHV0aW9uIHx8IHB1enpsZS5yb290MSA9PT0gbnVsbCB8fCBwdXp6bGUucm9vdDIgPT09IG51bGwpIHtcbiAgICByZXR1cm4geyBleGFjdDogZmFsc2UsIGhpdDE6IGZhbHNlLCBoaXQyOiBmYWxzZSB9O1xuICB9XG4gIC8vIE9yZGVyLWluZGVwZW5kZW50IG1hdGNoaW5nIG9mIHRoZSB0d28gcGxheWVyIGJyYW5jaCBhaW1zIGFnYWluc3QgKHJvb3QxLCByb290MilcbiAgY29uc3QgZGlyZWN0ID1cbiAgICBNYXRoLmFicyhhaW0ueDEgLSBwdXp6bGUucm9vdDEpIDwgMC4wOCAmJiBNYXRoLmFicyhhaW0ueDIgLSBwdXp6bGUucm9vdDIpIDwgMC4wODtcbiAgY29uc3Qgc3dhcHBlZCA9XG4gICAgTWF0aC5hYnMoYWltLngxIC0gcHV6emxlLnJvb3QyKSA8IDAuMDggJiYgTWF0aC5hYnMoYWltLngyIC0gcHV6emxlLnJvb3QxKSA8IDAuMDg7XG5cbiAgY29uc3QgaGl0MSA9XG4gICAgTWF0aC5hYnMoYWltLngxIC0gcHV6emxlLnJvb3QxKSA8IDAuMDggfHwgTWF0aC5hYnMoYWltLngyIC0gcHV6emxlLnJvb3QxKSA8IDAuMDg7XG4gIGNvbnN0IGhpdDIgPVxuICAgIE1hdGguYWJzKGFpbS54MSAtIHB1enpsZS5yb290MikgPCAwLjA4IHx8IE1hdGguYWJzKGFpbS54MiAtIHB1enpsZS5yb290MikgPCAwLjA4O1xuXG4gIHJldHVybiB7XG4gICAgZXhhY3Q6IGRpcmVjdCB8fCBzd2FwcGVkLFxuICAgIGhpdDEsXG4gICAgaGl0MixcbiAgfTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIDAuLjEgcHJveGltaXR5IHNjb3JlIGZvciB0dW5pbmctZm9yayBmcmVxdWVuY3kgaHVtIGFuZCBsb2NrLWluIHRlbGVtZXRyeS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQcm94aW1pdHkocHV6emxlOiBQdXp6bGUsIGFpbTogUGxheWVyQWltKTogbnVtYmVyIHtcbiAgaWYgKHB1enpsZS5tb2RlID09PSAnZ3JhcGgnKSB7XG4gICAgY29uc3QgZGggPSBNYXRoLmFicyhhaW0uaCAtIHB1enpsZS50YXJnZXRIKTtcbiAgICBjb25zdCBkayA9IE1hdGguYWJzKGFpbS5rIC0gcHV6emxlLnRhcmdldEspO1xuICAgIGNvbnN0IGRhID0gTWF0aC5hYnMoYWltLmEgLSBwdXp6bGUudGFyZ2V0QSkgKiAyLjI7XG4gICAgY29uc3QgZXJyID0gTWF0aC5zcXJ0KGRoICogZGggKyBkayAqIGRrICsgZGEgKiBkYSk7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIDEgLSBlcnIgLyA4KSk7XG4gIH1cbiAgaWYgKCFwdXp6bGUuaGFzU29sdXRpb24gfHwgcHV6emxlLnJvb3QxID09PSBudWxsIHx8IHB1enpsZS5yb290MiA9PT0gbnVsbCkge1xuICAgIC8vIEltcG9zc2libGUgem9uZTogcmV0dXJuIGxvdyBlZXJpZSByZXNvbmFuY2VcbiAgICByZXR1cm4gMC4xMjtcbiAgfVxuICBjb25zdCBlcnJEaXJlY3QgPSBNYXRoLmFicyhhaW0ueDEgLSBwdXp6bGUucm9vdDEpICsgTWF0aC5hYnMoYWltLngyIC0gcHV6emxlLnJvb3QyKTtcbiAgY29uc3QgZXJyU3dhcCA9IE1hdGguYWJzKGFpbS54MSAtIHB1enpsZS5yb290MikgKyBNYXRoLmFicyhhaW0ueDIgLSBwdXp6bGUucm9vdDEpO1xuICBjb25zdCBlcnIgPSBNYXRoLm1pbihlcnJEaXJlY3QsIGVyclN3YXApO1xuICByZXR1cm4gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIGVyciAvIDkpKTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEZsb2F0aW5nQ2FsbG91dCxcbiAgR3JhcGhQdXp6bGUsXG4gIFBsYXllckFpbSxcbiAgUHVsc2VQYWNrZXQsXG4gIFB1enpsZSxcbiAgUmFkYXJSaXBwbGUsXG4gIFNwbGl0UHV6emxlLFxuICBWZWMyLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGZvcm1hdE51bSB9IGZyb20gJy4vcHV6emxlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR3JpZE1ldHJpY3Mge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgb3JpZ2luWDogbnVtYmVyO1xuICBvcmlnaW5ZOiBudW1iZXI7XG4gIGNlbGxQeDogbnVtYmVyO1xuICBtaW5YOiBudW1iZXI7XG4gIG1heFg6IG51bWJlcjtcbiAgbWluWTogbnVtYmVyO1xuICBtYXhZOiBudW1iZXI7XG59XG5cbmV4cG9ydCB0eXBlIERyYWdUYXJnZXQgPVxuICB8IHsga2luZDogJ3ZlcnRleCcgfVxuICB8IHsga2luZDogJ2JyYW5jaCc7IHNpZGU6ICdsZWZ0JyB8ICdyaWdodCcgfVxuICB8IHsga2luZDogJ3NwbGl0Jzsgd2hpY2g6ICd4MScgfCAneDInIH1cbiAgfCBudWxsO1xuXG5leHBvcnQgY2xhc3MgUmFkYXJSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHVibGljIG1ldHJpY3M6IEdyaWRNZXRyaWNzID0ge1xuICAgIHdpZHRoOiA4MDAsXG4gICAgaGVpZ2h0OiA2MDAsXG4gICAgb3JpZ2luWDogNDAwLFxuICAgIG9yaWdpblk6IDMwMCxcbiAgICBjZWxsUHg6IDQwLFxuICAgIG1pblg6IC04LFxuICAgIG1heFg6IDgsXG4gICAgbWluWTogLTYsXG4gICAgbWF4WTogNixcbiAgfTtcblxuICBwcml2YXRlIHN3ZWVwQW5nbGUgPSAwO1xuICBwcml2YXRlIHB1bHNlQ2xvY2sgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjYW52YXMgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMjQwLCBNYXRoLmZsb29yKHJlY3Qud2lkdGgpKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMjIwLCBNYXRoLmZsb29yKHJlY3QuaGVpZ2h0KSk7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG5cbiAgICBpZiAodGhpcy5jYW52YXMud2lkdGggIT09IE1hdGguZmxvb3IodyAqIGRwcikgfHwgdGhpcy5jYW52YXMuaGVpZ2h0ICE9PSBNYXRoLmZsb29yKGggKiBkcHIpKSB7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodyAqIGRwcik7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGggKiBkcHIpO1xuICAgIH1cbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gRW5zdXJlIGF0IGxlYXN0IHggaW4gWy04LCA4XSAoMTYgdW5pdHMpIGFuZCB5IGluIFstNiwgNl0gKDEyIHVuaXRzKSBmaXQgY29tZm9ydGFibHlcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMjYsIHcgKiAwLjA1NSk7XG4gICAgY29uc3QgcGFkWSA9IE1hdGgubWF4KDI0LCBoICogMC4wNjUpO1xuICAgIGNvbnN0IGNlbGxYID0gKHcgLSBwYWRYICogMikgLyAxNjtcbiAgICBjb25zdCBjZWxsWSA9IChoIC0gcGFkWSAqIDIpIC8gMTI7XG4gICAgY29uc3QgY2VsbFB4ID0gTWF0aC5tYXgoMTYsIE1hdGgubWluKGNlbGxYLCBjZWxsWSkpO1xuXG4gICAgY29uc3Qgb3JpZ2luWCA9IHcgKiAwLjU7XG4gICAgY29uc3Qgb3JpZ2luWSA9IGggKiAwLjU7XG5cbiAgICBjb25zdCBtaW5YID0gLU1hdGguY2VpbChvcmlnaW5YIC8gY2VsbFB4KTtcbiAgICBjb25zdCBtYXhYID0gTWF0aC5jZWlsKCh3IC0gb3JpZ2luWCkgLyBjZWxsUHgpO1xuICAgIGNvbnN0IG1pblkgPSAtTWF0aC5jZWlsKChoIC0gb3JpZ2luWSkgLyBjZWxsUHgpO1xuICAgIGNvbnN0IG1heFkgPSBNYXRoLmNlaWwob3JpZ2luWSAvIGNlbGxQeCk7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSB7IHdpZHRoOiB3LCBoZWlnaHQ6IGgsIG9yaWdpblgsIG9yaWdpblksIGNlbGxQeCwgbWluWCwgbWF4WCwgbWluWSwgbWF4WSB9O1xuICB9XG5cbiAgd29ybGRUb1NjcmVlbih3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMubWV0cmljcy5vcmlnaW5YICsgd3ggKiB0aGlzLm1ldHJpY3MuY2VsbFB4LFxuICAgICAgeTogdGhpcy5tZXRyaWNzLm9yaWdpblkgLSB3eSAqIHRoaXMubWV0cmljcy5jZWxsUHgsXG4gICAgfTtcbiAgfVxuXG4gIHNjcmVlblRvV29ybGQoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IFZlYzIge1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSB0aGlzLm1ldHJpY3Mub3JpZ2luWCkgLyB0aGlzLm1ldHJpY3MuY2VsbFB4LFxuICAgICAgeTogKHRoaXMubWV0cmljcy5vcmlnaW5ZIC0gc3kpIC8gdGhpcy5tZXRyaWNzLmNlbGxQeCxcbiAgICB9O1xuICB9XG5cbiAgaGl0VGVzdENvbnRyb2woc3g6IG51bWJlciwgc3k6IG51bWJlciwgcHV6emxlOiBQdXp6bGUsIGFpbTogUGxheWVyQWltKTogRHJhZ1RhcmdldCB7XG4gICAgY29uc3QgaGl0UiA9IDI2O1xuICAgIGlmIChwdXp6bGUubW9kZSA9PT0gJ2dyYXBoJykge1xuICAgICAgY29uc3QgdiA9IHRoaXMud29ybGRUb1NjcmVlbihhaW0uaCwgYWltLmspO1xuICAgICAgaWYgKE1hdGguaHlwb3Qoc3ggLSB2LngsIHN5IC0gdi55KSA8PSBoaXRSKSB7XG4gICAgICAgIHJldHVybiB7IGtpbmQ6ICd2ZXJ0ZXgnIH07XG4gICAgICB9XG4gICAgICAvLyBCcmFuY2ggaGFuZGxlcyBhdCBoIFx1MDBCMSAyXG4gICAgICBjb25zdCBieFIgPSBhaW0uaCArIDI7XG4gICAgICBjb25zdCBieVIgPSBhaW0uYSAqIDIgKyBhaW0uaztcbiAgICAgIGNvbnN0IHNyID0gdGhpcy53b3JsZFRvU2NyZWVuKGJ4UiwgYnlSKTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHN4IC0gc3IueCwgc3kgLSBzci55KSA8PSBoaXRSKSB7XG4gICAgICAgIHJldHVybiB7IGtpbmQ6ICdicmFuY2gnLCBzaWRlOiAncmlnaHQnIH07XG4gICAgICB9XG4gICAgICBjb25zdCBieEwgPSBhaW0uaCAtIDI7XG4gICAgICBjb25zdCBieUwgPSBhaW0uYSAqIDIgKyBhaW0uaztcbiAgICAgIGNvbnN0IHNsID0gdGhpcy53b3JsZFRvU2NyZWVuKGJ4TCwgYnlMKTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHN4IC0gc2wueCwgc3kgLSBzbC55KSA8PSBoaXRSKSB7XG4gICAgICAgIHJldHVybiB7IGtpbmQ6ICdicmFuY2gnLCBzaWRlOiAnbGVmdCcgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIC8vIFNwbGl0IG1vZGU6IHR3byBkcmFnZ2FibGUgcmV0aWNsZXMgYWxvbmcgeSA9IGNcbiAgICBpZiAocHV6emxlLmhhc1NvbHV0aW9uKSB7XG4gICAgICBjb25zdCBwMSA9IHRoaXMud29ybGRUb1NjcmVlbihhaW0ueDEsIHB1enpsZS5jKTtcbiAgICAgIGNvbnN0IHAyID0gdGhpcy53b3JsZFRvU2NyZWVuKGFpbS54MiwgcHV6emxlLmMpO1xuICAgICAgY29uc3QgZDEgPSBNYXRoLmh5cG90KHN4IC0gcDEueCwgc3kgLSBwMS55KTtcbiAgICAgIGNvbnN0IGQyID0gTWF0aC5oeXBvdChzeCAtIHAyLngsIHN5IC0gcDIueSk7XG4gICAgICBpZiAoZDEgPD0gaGl0UiAmJiBkMSA8PSBkMikgcmV0dXJuIHsga2luZDogJ3NwbGl0Jywgd2hpY2g6ICd4MScgfTtcbiAgICAgIGlmIChkMiA8PSBoaXRSKSByZXR1cm4geyBraW5kOiAnc3BsaXQnLCB3aGljaDogJ3gyJyB9O1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3dlZXBBbmdsZSA9ICh0aGlzLnN3ZWVwQW5nbGUgKyBkdCAqIDAuNDIpICUgKE1hdGguUEkgKiAyKTtcbiAgICB0aGlzLnB1bHNlQ2xvY2sgKz0gZHQ7XG4gIH1cblxuICByZW5kZXIoXG4gICAgcHV6emxlOiBQdXp6bGUsXG4gICAgYWltOiBQbGF5ZXJBaW0sXG4gICAgcmlwcGxlczogUmFkYXJSaXBwbGVbXSxcbiAgICBwdWxzZXM6IFB1bHNlUGFja2V0W10sXG4gICAgY2FsbG91dHM6IEZsb2F0aW5nQ2FsbG91dFtdLFxuICAgIHByb3hpbWl0eTogbnVtYmVyLFxuICAgIGFjdGl2ZURyYWc6IERyYWdUYXJnZXQsXG4gICAgaXNUaXRsZURlbW86IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHgsIG1ldHJpY3MgfSA9IHRoaXM7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBvcmlnaW5YLCBvcmlnaW5ZLCBjZWxsUHggfSA9IG1ldHJpY3M7XG5cbiAgICAvLyAxLiBEYXJrLXNsYXRlIHJhZGFyIGJhY2tncm91bmQgZ3JhZGllbnRcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBvcmlnaW5YLFxuICAgICAgb3JpZ2luWSxcbiAgICAgIGNlbGxQeCAqIDAuNSxcbiAgICAgIG9yaWdpblgsXG4gICAgICBvcmlnaW5ZLFxuICAgICAgTWF0aC5tYXgod2lkdGgsIGhlaWdodCkgKiAwLjcyXG4gICAgKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTMxZDMzJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzBmMTcyYScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNzBiMTQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIDIuIFN1YnRsZSBjYW55b24gd2FsbCBzaWxob3VldHRlcyBvbiBsZWZ0ICYgcmlnaHQgZWRnZXNcbiAgICB0aGlzLmRyYXdDYW55b25TaWxob3VldHRlcygpO1xuXG4gICAgLy8gMy4gQ29uY2VudHJpYyByYWRhciByYW5nZSByaW5ncyAmIHN1YnRsZSByb3RhdGluZyBzd2VlcFxuICAgIHRoaXMuZHJhd1JhZGFyQmFja2Ryb3AoKTtcblxuICAgIC8vIDQuIEltcG9zc2libGUgTmVnYXRpdmUtRGlzdGFuY2UgWm9uZSAoU3BsaXQgbW9kZSB3aGVuIGMgPCAwKVxuICAgIGlmIChwdXp6bGUubW9kZSA9PT0gJ3NwbGl0JyAmJiAhcHV6emxlLmhhc1NvbHV0aW9uKSB7XG4gICAgICB0aGlzLmRyYXdJbXBvc3NpYmxlWm9uZSgpO1xuICAgIH1cblxuICAgIC8vIDUuIENyaXNwIGNvb3JkaW5hdGUgZ3JpZCAmIGF4ZXNcbiAgICB0aGlzLmRyYXdDb29yZGluYXRlR3JpZCgpO1xuXG4gICAgLy8gNi4gTW9kZS1zcGVjaWZpYyBwdXp6bGUgdGFyZ2V0cyAmIHZpb2xldCBWLWJlYW1cbiAgICBpZiAocHV6emxlLm1vZGUgPT09ICdncmFwaCcpIHtcbiAgICAgIHRoaXMuZHJhd0dyYXBoTW9kZShwdXp6bGUsIGFpbSwgcHJveGltaXR5LCBhY3RpdmVEcmFnLCBpc1RpdGxlRGVtbyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd1NwbGl0TW9kZShwdXp6bGUsIGFpbSwgcHJveGltaXR5LCBhY3RpdmVEcmFnKTtcbiAgICB9XG5cbiAgICAvLyA3LiBBY3RpdmUgZmlyZWQgc29uYXIgcHVsc2UgcGFja2V0c1xuICAgIHRoaXMuZHJhd1B1bHNlcyhwdWxzZXMpO1xuXG4gICAgLy8gOC4gRXhwYW5kaW5nIHJhZGFyIHBpbmcgcmlwcGxlc1xuICAgIHRoaXMuZHJhd1JpcHBsZXMocmlwcGxlcyk7XG5cbiAgICAvLyA5LiBGbG9hdGluZyB0ZWxlbWV0cnkgY2FsbG91dHNcbiAgICB0aGlzLmRyYXdDYWxsb3V0cyhjYWxsb3V0cyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYW55b25TaWxob3VldHRlcygpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCwgbWV0cmljcyB9ID0gdGhpcztcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IG1ldHJpY3M7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIExlZnQgY2FueW9uIGNsaWZmIHdhbGxcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC43MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcxLCA4NSwgMTA1LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgIGN0eC5saW5lVG8od2lkdGggKiAwLjA4NSwgMCk7XG4gICAgY3R4LmxpbmVUbyh3aWR0aCAqIDAuMDYsIGhlaWdodCAqIDAuMTgpO1xuICAgIGN0eC5saW5lVG8od2lkdGggKiAwLjA5NSwgaGVpZ2h0ICogMC4zNik7XG4gICAgY3R4LmxpbmVUbyh3aWR0aCAqIDAuMDU1LCBoZWlnaHQgKiAwLjU2KTtcbiAgICBjdHgubGluZVRvKHdpZHRoICogMC4wOCwgaGVpZ2h0ICogMC43OCk7XG4gICAgY3R4LmxpbmVUbyh3aWR0aCAqIDAuMDQ1LCBoZWlnaHQpO1xuICAgIGN0eC5saW5lVG8oMCwgaGVpZ2h0KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBSaWdodCBjYW55b24gY2xpZmYgd2FsbFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHdpZHRoLCAwKTtcbiAgICBjdHgubGluZVRvKHdpZHRoICogMC45MTUsIDApO1xuICAgIGN0eC5saW5lVG8od2lkdGggKiAwLjk0LCBoZWlnaHQgKiAwLjIpO1xuICAgIGN0eC5saW5lVG8od2lkdGggKiAwLjkwNSwgaGVpZ2h0ICogMC40Mik7XG4gICAgY3R4LmxpbmVUbyh3aWR0aCAqIDAuOTQ1LCBoZWlnaHQgKiAwLjYyKTtcbiAgICBjdHgubGluZVRvKHdpZHRoICogMC45MTUsIGhlaWdodCAqIDAuODIpO1xuICAgIGN0eC5saW5lVG8od2lkdGggKiAwLjk1NSwgaGVpZ2h0KTtcbiAgICBjdHgubGluZVRvKHdpZHRoLCBoZWlnaHQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFkYXJCYWNrZHJvcCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCwgbWV0cmljcyB9ID0gdGhpcztcbiAgICBjb25zdCB7IG9yaWdpblgsIG9yaWdpblksIGNlbGxQeCB9ID0gbWV0cmljcztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gU3VidGxlIGNvbmNlbnRyaWMgcmFkYXIgcmluZ3NcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjA3KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChjb25zdCByIG9mIFsyLCA0LCA2LCA4XSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhvcmlnaW5YLCBvcmlnaW5ZLCByICogY2VsbFB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU29mdCByb3RhdGluZyByYWRhciBzd2VlcCB3ZWRnZVxuICAgIGNvbnN0IHN3ZWVwUiA9IGNlbGxQeCAqIDguNTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KG9yaWdpblgsIG9yaWdpblksIDAsIG9yaWdpblgsIG9yaWdpblksIHN3ZWVwUik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTY4LCA4NSwgMjQ3LCAwLjA4KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE2OCwgODUsIDI0NywgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhvcmlnaW5YLCBvcmlnaW5ZKTtcbiAgICBjdHguYXJjKG9yaWdpblgsIG9yaWdpblksIHN3ZWVwUiwgdGhpcy5zd2VlcEFuZ2xlIC0gMC4zMiwgdGhpcy5zd2VlcEFuZ2xlKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SW1wb3NzaWJsZVpvbmUoKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHgsIG1ldHJpY3MgfSA9IHRoaXM7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBvcmlnaW5ZIH0gPSBtZXRyaWNzO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuMDkgKyBNYXRoLnNpbih0aGlzLnB1bHNlQ2xvY2sgKiAzLjUpICogMC4wMztcbiAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQ0LCA2MywgOTQsICR7cHVsc2UudG9GaXhlZCgzKX0pYDtcbiAgICBjdHguZmlsbFJlY3QoMCwgb3JpZ2luWSwgd2lkdGgsIGhlaWdodCAtIG9yaWdpblkpO1xuXG4gICAgLy8gU3VidGxlIGRpYWdvbmFsIHdhcm5pbmcgaGF0Y2hcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDYzLCA5NCwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gLWhlaWdodDsgeCA8IHdpZHRoICsgaGVpZ2h0OyB4ICs9IDI2KSB7XG4gICAgICBjdHgubW92ZVRvKHgsIG9yaWdpblkpO1xuICAgICAgY3R4LmxpbmVUbyh4IC0gKGhlaWdodCAtIG9yaWdpblkpLCBoZWlnaHQpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBMYWJlbCBpbiBib3R0b20tcmlnaHQgb2YgbmVnYXRpdmUgem9uZVxuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDExMywgMTMzLCAwLjg1KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KCdORUdBVElWRS1ESVNUQU5DRSBaT05FICh5IDwgMCknLCB3aWR0aCAtIDE2LCBoZWlnaHQgLSAxNCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Nvb3JkaW5hdGVHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4LCBtZXRyaWNzIH0gPSB0aGlzO1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgb3JpZ2luWCwgb3JpZ2luWSwgY2VsbFB4LCBtaW5YLCBtYXhYLCBtaW5ZLCBtYXhZIH0gPSBtZXRyaWNzO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBNaW5vciBncmlkIGxpbmVzIChpbnRlZ2VyIHVuaXRzKVxuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGd4ID0gbWluWDsgZ3ggPD0gbWF4WDsgZ3grKykge1xuICAgICAgaWYgKGd4ID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN4ID0gb3JpZ2luWCArIGd4ICogY2VsbFB4O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3ggJSAyID09PSAwID8gJ3JnYmEoNTEsIDY1LCA4NSwgMC42MiknIDogJ3JnYmEoMzAsIDQxLCA1OSwgMC41OCknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHN4LCBoZWlnaHQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCBneSA9IG1pblk7IGd5IDw9IG1heFk7IGd5KyspIHtcbiAgICAgIGlmIChneSA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBzeSA9IG9yaWdpblkgLSBneSAqIGNlbGxQeDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGd5ICUgMiA9PT0gMCA/ICdyZ2JhKDUxLCA2NSwgODUsIDAuNjIpJyA6ICdyZ2JhKDMwLCA0MSwgNTksIDAuNTgpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgc3kpO1xuICAgICAgY3R4LmxpbmVUbyh3aWR0aCwgc3kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIE1haW4gWCAmIFkgQXhlc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIG9yaWdpblkpO1xuICAgIGN0eC5saW5lVG8od2lkdGgsIG9yaWdpblkpO1xuICAgIGN0eC5tb3ZlVG8ob3JpZ2luWCwgMCk7XG4gICAgY3R4LmxpbmVUbyhvcmlnaW5YLCBoZWlnaHQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRpY2sgbWFya3MgJiBudW1iZXJzXG4gICAgY29uc3Qgc2hvd0V2ZXJ5ID0gY2VsbFB4IDwgMjQgPyAyIDogMTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC44KSc7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IGd4ID0gLTg7IGd4IDw9IDg7IGd4KyspIHtcbiAgICAgIGlmIChneCA9PT0gMCB8fCBneCAlIHNob3dFdmVyeSAhPT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBzeCA9IG9yaWdpblggKyBneCAqIGNlbGxQeDtcbiAgICAgIGlmIChzeCA8IDE0IHx8IHN4ID4gd2lkdGggLSAxNCkgY29udGludWU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjcpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3gsIG9yaWdpblkgLSAzKTtcbiAgICAgIGN0eC5saW5lVG8oc3gsIG9yaWdpblkgKyAzKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsVGV4dChTdHJpbmcoZ3gpLCBzeCwgb3JpZ2luWSArIDYpO1xuICAgIH1cblxuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGxldCBneSA9IC02OyBneSA8PSA2OyBneSsrKSB7XG4gICAgICBpZiAoZ3kgPT09IDAgfHwgZ3kgJSBzaG93RXZlcnkgIT09IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3kgPSBvcmlnaW5ZIC0gZ3kgKiBjZWxsUHg7XG4gICAgICBpZiAoc3kgPCAxNCB8fCBzeSA+IGhlaWdodCAtIDE0KSBjb250aW51ZTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNyknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhvcmlnaW5YIC0gMywgc3kpO1xuICAgICAgY3R4LmxpbmVUbyhvcmlnaW5YICsgMywgc3kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxUZXh0KFN0cmluZyhneSksIG9yaWdpblggLSA3LCBzeSk7XG4gICAgfVxuXG4gICAgLy8gQXhpcyBiYWRnZXNcbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjAzLCAyMTMsIDIyNSwgMC44NSknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnYm90dG9tJztcbiAgICBjdHguZmlsbFRleHQoJ1gnLCB3aWR0aCAtIDEwLCBvcmlnaW5ZIC0gNik7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KCdZJywgb3JpZ2luWCArIDgsIDgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmFwaE1vZGUoXG4gICAgcHV6emxlOiBHcmFwaFB1enpsZSxcbiAgICBhaW06IFBsYXllckFpbSxcbiAgICBwcm94aW1pdHk6IG51bWJlcixcbiAgICBhY3RpdmVEcmFnOiBEcmFnVGFyZ2V0LFxuICAgIGlzVGl0bGVEZW1vOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4LCBtZXRyaWNzIH0gPSB0aGlzO1xuICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCBwdXp6bGUucmVwb3NpdGlvblQpO1xuICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHQsIDMpO1xuXG4gICAgY29uc3Qgc0wgPSBwdXp6bGUucHJldlNlbnNvckxlZnRcbiAgICAgID8ge1xuICAgICAgICAgIHg6IHB1enpsZS5wcmV2U2Vuc29yTGVmdC54ICsgKHB1enpsZS5zZW5zb3JMZWZ0LnggLSBwdXp6bGUucHJldlNlbnNvckxlZnQueCkgKiBlYXNlLFxuICAgICAgICAgIHk6IHB1enpsZS5wcmV2U2Vuc29yTGVmdC55ICsgKHB1enpsZS5zZW5zb3JMZWZ0LnkgLSBwdXp6bGUucHJldlNlbnNvckxlZnQueSkgKiBlYXNlLFxuICAgICAgICB9XG4gICAgICA6IHB1enpsZS5zZW5zb3JMZWZ0O1xuICAgIGNvbnN0IHNSID0gcHV6emxlLnByZXZTZW5zb3JSaWdodFxuICAgICAgPyB7XG4gICAgICAgICAgeDogcHV6emxlLnByZXZTZW5zb3JSaWdodC54ICsgKHB1enpsZS5zZW5zb3JSaWdodC54IC0gcHV6emxlLnByZXZTZW5zb3JSaWdodC54KSAqIGVhc2UsXG4gICAgICAgICAgeTogcHV6emxlLnByZXZTZW5zb3JSaWdodC55ICsgKHB1enpsZS5zZW5zb3JSaWdodC55IC0gcHV6emxlLnByZXZTZW5zb3JSaWdodC55KSAqIGVhc2UsXG4gICAgICAgIH1cbiAgICAgIDogcHV6emxlLnNlbnNvclJpZ2h0O1xuXG4gICAgLy8gMS4gVGFyZ2V0IHN5bW1ldHJ5IGxpbmUgeCA9IHRhcmdldEhcbiAgICBjb25zdCByaWRnZVNjcmVlbiA9IHRoaXMud29ybGRUb1NjcmVlbihwdXp6bGUudGFyZ2V0SCwgcHV6emxlLnRhcmdldEspO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA2XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhyaWRnZVNjcmVlbi54LCAwKTtcbiAgICBjdHgubGluZVRvKHJpZGdlU2NyZWVuLngsIG1ldHJpY3MuaGVpZ2h0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDIuIFRhcmdldCBWZXJ0ZXggUmlkZ2UgUmVmbGVjdG9yIGRpYW1vbmQgYXQgKHRhcmdldEgsIHRhcmdldEspXG4gICAgY29uc3QgdmVydGV4QWxpZ25lZCA9XG4gICAgICBNYXRoLmFicyhhaW0uaCAtIHB1enpsZS50YXJnZXRIKSA8IDAuMDggJiYgTWF0aC5hYnMoYWltLmsgLSBwdXp6bGUudGFyZ2V0SykgPCAwLjA4O1xuICAgIHRoaXMuZHJhd1JpZGdlQW5jaG9yKHJpZGdlU2NyZWVuLngsIHJpZGdlU2NyZWVuLnksIHZlcnRleEFsaWduZWQsIHB1enpsZS50YXJnZXRILCBwdXp6bGUudGFyZ2V0Syk7XG5cbiAgICAvLyAzLiBUd2luIFRhcmdldCBTZW5zb3JzXG4gICAgY29uc3QgeUF0TCA9IGFpbS5hICogTWF0aC5hYnMocHV6emxlLnNlbnNvckxlZnQueCAtIGFpbS5oKSArIGFpbS5rO1xuICAgIGNvbnN0IHlBdFIgPSBhaW0uYSAqIE1hdGguYWJzKHB1enpsZS5zZW5zb3JSaWdodC54IC0gYWltLmgpICsgYWltLms7XG4gICAgY29uc3QgaGl0TCA9IE1hdGguYWJzKHlBdEwgLSBwdXp6bGUuc2Vuc29yTGVmdC55KSA8IDAuMDg7XG4gICAgY29uc3QgaGl0UiA9IE1hdGguYWJzKHlBdFIgLSBwdXp6bGUuc2Vuc29yUmlnaHQueSkgPCAwLjA4O1xuXG4gICAgY29uc3QgcEwgPSB0aGlzLndvcmxkVG9TY3JlZW4oc0wueCwgc0wueSk7XG4gICAgY29uc3QgcFIgPSB0aGlzLndvcmxkVG9TY3JlZW4oc1IueCwgc1IueSk7XG4gICAgdGhpcy5kcmF3U2Vuc29yKHBMLngsIHBMLnksIGhpdEwsIGAoJHtmb3JtYXROdW0ocHV6emxlLnNlbnNvckxlZnQueCl9LCAke2Zvcm1hdE51bShwdXp6bGUuc2Vuc29yTGVmdC55KX0pYCk7XG4gICAgdGhpcy5kcmF3U2Vuc29yKHBSLngsIHBSLnksIGhpdFIsIGAoJHtmb3JtYXROdW0ocHV6emxlLnNlbnNvclJpZ2h0LngpfSwgJHtmb3JtYXROdW0ocHV6emxlLnNlbnNvclJpZ2h0LnkpfSlgKTtcblxuICAgIC8vIDQuIFBsYXllcidzIGdsb3dpbmcgdmlvbGV0IFYtYmVhbTogeSA9IGF8eCAtIGh8ICsga1xuICAgIHRoaXMuZHJhd1Zpb2xldFZCZWFtKGFpbS5hLCBhaW0uaCwgYWltLmssIHByb3hpbWl0eSwgdHJ1ZSk7XG5cbiAgICAvLyA1LiBJbnRlcmFjdGl2ZSBkcmFnIGhhbmRsZXMgKHNraXAgZHVyaW5nIHRpdGxlIGRlbW8pXG4gICAgaWYgKCFpc1RpdGxlRGVtbykge1xuICAgICAgY29uc3QgdlNjcmVlbiA9IHRoaXMud29ybGRUb1NjcmVlbihhaW0uaCwgYWltLmspO1xuICAgICAgdGhpcy5kcmF3RHJhZ0hhbmRsZShcbiAgICAgICAgdlNjcmVlbi54LFxuICAgICAgICB2U2NyZWVuLnksXG4gICAgICAgIGFjdGl2ZURyYWc/LmtpbmQgPT09ICd2ZXJ0ZXgnLFxuICAgICAgICB2ZXJ0ZXhBbGlnbmVkID8gJyMzOGJkZjgnIDogJyNjMDg0ZmMnLFxuICAgICAgICAnVidcbiAgICAgICk7XG5cbiAgICAgIGNvbnN0IGJyUiA9IHRoaXMud29ybGRUb1NjcmVlbihhaW0uaCArIDIsIGFpbS5hICogMiArIGFpbS5rKTtcbiAgICAgIGNvbnN0IGJyTCA9IHRoaXMud29ybGRUb1NjcmVlbihhaW0uaCAtIDIsIGFpbS5hICogMiArIGFpbS5rKTtcbiAgICAgIHRoaXMuZHJhd1Nsb3BlSGFuZGxlKGJyUi54LCBiclIueSwgYWN0aXZlRHJhZz8ua2luZCA9PT0gJ2JyYW5jaCcgJiYgYWN0aXZlRHJhZy5zaWRlID09PSAncmlnaHQnKTtcbiAgICAgIHRoaXMuZHJhd1Nsb3BlSGFuZGxlKGJyTC54LCBickwueSwgYWN0aXZlRHJhZz8ua2luZCA9PT0gJ2JyYW5jaCcgJiYgYWN0aXZlRHJhZy5zaWRlID09PSAnbGVmdCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwbGl0TW9kZShcbiAgICBwdXp6bGU6IFNwbGl0UHV6emxlLFxuICAgIGFpbTogUGxheWVyQWltLFxuICAgIHByb3hpbWl0eTogbnVtYmVyLFxuICAgIGFjdGl2ZURyYWc6IERyYWdUYXJnZXRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHgsIG1ldHJpY3MgfSA9IHRoaXM7XG5cbiAgICAvLyAxLiBSZWZlcmVuY2UgVi1jdXJ2ZTogeSA9IHxheCArIGJ8ID0gYXx4IC0gdmVydGV4WHxcbiAgICB0aGlzLmRyYXdWaW9sZXRWQmVhbShwdXp6bGUuYSwgcHV6emxlLnZlcnRleFgsIDAsIHB1enpsZS5oYXNTb2x1dGlvbiA/IHByb3hpbWl0eSA6IDAuMjUsIGZhbHNlKTtcblxuICAgIC8vIDIuIEhvcml6b250YWwgdGhyZXNob2xkIGxpbmUgeSA9IGNcbiAgICBjb25zdCBsaW5lWSA9IHRoaXMud29ybGRUb1NjcmVlbigwLCBwdXp6bGUuYykueTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgNl0pO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHB1enpsZS5oYXNTb2x1dGlvbiA/ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC44NSknIDogJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC45MiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGxpbmVZKTtcbiAgICBjdHgubGluZVRvKG1ldHJpY3Mud2lkdGgsIGxpbmVZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFRocmVzaG9sZCBsYWJlbCBwaWxsIG9uIGxlZnRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHRhZyA9IGB5ID0gJHtmb3JtYXROdW0ocHV6emxlLmMpfWA7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQodGFnKS53aWR0aCArIDE0O1xuICAgIGN0eC5maWxsU3R5bGUgPSBwdXp6bGUuaGFzU29sdXRpb24gPyAncmdiYSg4LCA1MSwgNjgsIDAuODgpJyA6ICdyZ2JhKDc2LCA1LCAyNSwgMC45KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcHV6emxlLmhhc1NvbHV0aW9uID8gJyMyMmQzZWUnIDogJyNmYjcxODUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoMTIsIGxpbmVZIC0gMTIsIHR3LCAyNCwgNSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHB1enpsZS5oYXNTb2x1dGlvbiA/ICcjNjdlOGY5JyA6ICcjZmRhNGFmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGFnLCAxOSwgbGluZVkpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBWZXJ0ZXggZW1pdHRlciBtYXJrZXIgYXQgKHZlcnRleFgsIDApXG4gICAgY29uc3QgdlNjcmVlbiA9IHRoaXMud29ybGRUb1NjcmVlbihwdXp6bGUudmVydGV4WCwgMCk7XG4gICAgdGhpcy5kcmF3UmlkZ2VBbmNob3IodlNjcmVlbi54LCB2U2NyZWVuLnksIHRydWUsIHB1enpsZS52ZXJ0ZXhYLCAwKTtcblxuICAgIC8vIDQuIElmIHNvbHZhYmxlLCBkcmF3IHRhcmdldCBjYW55b24gd2FsbCBzZW5zb3JzICYgcGxheWVyJ3MgdHdvIGRyYWdnYWJsZSBicmFuY2ggcmV0aWNsZXNcbiAgICBpZiAocHV6emxlLmhhc1NvbHV0aW9uICYmIHB1enpsZS5yb290MSAhPT0gbnVsbCAmJiBwdXp6bGUucm9vdDIgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCBwdXp6bGUucmVwb3NpdGlvblQpO1xuICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMyk7XG4gICAgICBjb25zdCByMSA9XG4gICAgICAgIHB1enpsZS5wcmV2Um9vdDEgIT0gbnVsbCA/IHB1enpsZS5wcmV2Um9vdDEgKyAocHV6emxlLnJvb3QxIC0gcHV6emxlLnByZXZSb290MSkgKiBlYXNlIDogcHV6emxlLnJvb3QxO1xuICAgICAgY29uc3QgcjIgPVxuICAgICAgICBwdXp6bGUucHJldlJvb3QyICE9IG51bGwgPyBwdXp6bGUucHJldlJvb3QyICsgKHB1enpsZS5yb290MiAtIHB1enpsZS5wcmV2Um9vdDIpICogZWFzZSA6IHB1enpsZS5yb290MjtcblxuICAgICAgY29uc3QgczEgPSB0aGlzLndvcmxkVG9TY3JlZW4ocjEsIHB1enpsZS5jKTtcbiAgICAgIGNvbnN0IHMyID0gdGhpcy53b3JsZFRvU2NyZWVuKHIyLCBwdXp6bGUuYyk7XG5cbiAgICAgIGNvbnN0IGhpdDEgPSBNYXRoLmFicyhhaW0ueDEgLSBwdXp6bGUucm9vdDEpIDwgMC4wOCB8fCBNYXRoLmFicyhhaW0ueDIgLSBwdXp6bGUucm9vdDEpIDwgMC4wODtcbiAgICAgIGNvbnN0IGhpdDIgPSBNYXRoLmFicyhhaW0ueDEgLSBwdXp6bGUucm9vdDIpIDwgMC4wOCB8fCBNYXRoLmFicyhhaW0ueDIgLSBwdXp6bGUucm9vdDIpIDwgMC4wODtcblxuICAgICAgLy8gU2hvdyB0d2luIHNlbnNvcnMgYXQgdGhlIGludGVyc2VjdGlvbiBwb2ludHMgKHdpdGhvdXQgZ2l2aW5nIGF3YXkgdGhlIHgtY29vcmRpbmF0ZSB0ZXh0ISlcbiAgICAgIHRoaXMuZHJhd1NlbnNvcihzMS54LCBzMS55LCBoaXQxLCAnU0VOU09SIEEnKTtcbiAgICAgIGlmIChNYXRoLmFicyhwdXp6bGUucm9vdDEgLSBwdXp6bGUucm9vdDIpID4gMC4wMSkge1xuICAgICAgICB0aGlzLmRyYXdTZW5zb3IoczIueCwgczIueSwgaGl0MiwgJ1NFTlNPUiBCJyk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgcGxheWVyJ3MgYWltZWQgc29uYXIgcmVmbGVjdGlvbiByYXlzIGZyb20gdmVydGV4IHRvIChhaW0ueDEsIGMpIGFuZCAoYWltLngyLCBjKVxuICAgICAgY29uc3QgYTEgPSB0aGlzLndvcmxkVG9TY3JlZW4oYWltLngxLCBwdXp6bGUuYyk7XG4gICAgICBjb25zdCBhMiA9IHRoaXMud29ybGRUb1NjcmVlbihhaW0ueDIsIHB1enpsZS5jKTtcbiAgICAgIHRoaXMuZHJhd0FpbVJheSh2U2NyZWVuLCBhMSwgaGl0MSk7XG4gICAgICB0aGlzLmRyYXdBaW1SYXkodlNjcmVlbiwgYTIsIGhpdDIpO1xuXG4gICAgICAvLyBEcmFnZ2FibGUgcmV0aWNsZXNcbiAgICAgIHRoaXMuZHJhd0RyYWdIYW5kbGUoXG4gICAgICAgIGExLngsXG4gICAgICAgIGExLnksXG4gICAgICAgIGFjdGl2ZURyYWc/LmtpbmQgPT09ICdzcGxpdCcgJiYgYWN0aXZlRHJhZy53aGljaCA9PT0gJ3gxJyxcbiAgICAgICAgJyNjMDg0ZmMnLFxuICAgICAgICBgeFx1MjA4MT0ke2Zvcm1hdE51bShhaW0ueDEpfWBcbiAgICAgICk7XG4gICAgICB0aGlzLmRyYXdEcmFnSGFuZGxlKFxuICAgICAgICBhMi54LFxuICAgICAgICBhMi55LFxuICAgICAgICBhY3RpdmVEcmFnPy5raW5kID09PSAnc3BsaXQnICYmIGFjdGl2ZURyYWcud2hpY2ggPT09ICd4MicsXG4gICAgICAgICcjZTg3OWY5JyxcbiAgICAgICAgYHhcdTIwODI9JHtmb3JtYXROdW0oYWltLngyKX1gXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Zpb2xldFZCZWFtKGE6IG51bWJlciwgaDogbnVtYmVyLCBrOiBudW1iZXIsIHByb3hpbWl0eTogbnVtYmVyLCBzaG93U3RyZWFtOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHgsIG1ldHJpY3MgfSA9IHRoaXM7XG4gICAgY29uc3QgeE1pbiA9IG1ldHJpY3MubWluWCAtIDE7XG4gICAgY29uc3QgeE1heCA9IG1ldHJpY3MubWF4WCArIDE7XG5cbiAgICBjb25zdCBwTGVmdCA9IHRoaXMud29ybGRUb1NjcmVlbih4TWluLCBhICogTWF0aC5hYnMoeE1pbiAtIGgpICsgayk7XG4gICAgY29uc3QgcFZlcnQgPSB0aGlzLndvcmxkVG9TY3JlZW4oaCwgayk7XG4gICAgY29uc3QgcFJpZ2h0ID0gdGhpcy53b3JsZFRvU2NyZWVuKHhNYXgsIGEgKiBNYXRoLmFicyh4TWF4IC0gaCkgKyBrKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgICBjb25zdCBnbG93Qm9vc3QgPSAwLjY1ICsgcHJveGltaXR5ICogMC4zNTtcblxuICAgIC8vIFdpZGUgb3V0ZXIgdmlvbGV0IGF1cmFcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxNjgsIDg1LCAyNDcsICR7KDAuMjIgKiBnbG93Qm9vc3QpLnRvRml4ZWQoMyl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBMZWZ0LngsIHBMZWZ0LnkpO1xuICAgIGN0eC5saW5lVG8ocFZlcnQueCwgcFZlcnQueSk7XG4gICAgY3R4LmxpbmVUbyhwUmlnaHQueCwgcFJpZ2h0LnkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE1pZCBuZW9uIHZpb2xldCBiZWFtXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMTkyLCAxMzIsIDI1MiwgJHsoMC43MiAqIGdsb3dCb29zdCkudG9GaXhlZCgzKX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwTGVmdC54LCBwTGVmdC55KTtcbiAgICBjdHgubGluZVRvKHBWZXJ0LngsIHBWZXJ0LnkpO1xuICAgIGN0eC5saW5lVG8ocFJpZ2h0LngsIHBSaWdodC55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBCcmlnaHQgd2hpdGUtdmlvbGV0IGNvcmUgZmlsYW1lbnRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y1ZjNmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwTGVmdC54LCBwTGVmdC55KTtcbiAgICBjdHgubGluZVRvKHBWZXJ0LngsIHBWZXJ0LnkpO1xuICAgIGN0eC5saW5lVG8ocFJpZ2h0LngsIHBSaWdodC55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdHJlYW1pbmcgc29uYXIgcHVsc2UgYmVhZHMgdHJhdmVsaW5nIG91dHdhcmQgZnJvbSB2ZXJ0ZXggYWxvbmcgYm90aCBicmFuY2hlc1xuICAgIGlmIChzaG93U3RyZWFtKSB7XG4gICAgICBjb25zdCBudW1CZWFkcyA9IDQ7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG51bUJlYWRzOyBpKyspIHtcbiAgICAgICAgY29uc3QgZnJhYyA9ICgodGhpcy5wdWxzZUNsb2NrICogMC42NSArIGkgLyBudW1CZWFkcykgJSAxKTtcbiAgICAgICAgY29uc3QgZGlzdCA9IGZyYWMgKiA5O1xuICAgICAgICBmb3IgKGNvbnN0IGRpciBvZiBbLTEsIDFdKSB7XG4gICAgICAgICAgY29uc3Qgd3ggPSBoICsgZGlyICogZGlzdDtcbiAgICAgICAgICBjb25zdCB3eSA9IGEgKiBkaXN0ICsgaztcbiAgICAgICAgICBjb25zdCBzcCA9IHRoaXMud29ybGRUb1NjcmVlbih3eCwgd3kpO1xuICAgICAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBmcmFjKSAqIDAuODU7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIzMywgMjEzLCAyNTUsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhzcC54LCBzcC55LCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FpbVJheShmcm9tOiBWZWMyLCB0bzogVmVjMiwgbG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHggfSA9IHRoaXM7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBsb2NrZWQgPyAncmdiYSgzNCwgMjExLCAyMzgsIDAuODUpJyA6ICdyZ2JhKDIxNiwgMTgwLCAyNTQsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gbG9ja2VkID8gMy41IDogMi41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGZyb20ueCwgZnJvbS55KTtcbiAgICBjdHgubGluZVRvKHRvLngsIHRvLnkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmlkZ2VBbmNob3IoeDogbnVtYmVyLCB5OiBudW1iZXIsIGFsaWduZWQ6IGJvb2xlYW4sIHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCB9ID0gdGhpcztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMucHVsc2VDbG9jayAqIDQpICogMC4xMjtcbiAgICBjb25zdCBzaXplID0gOSAqIHB1bHNlO1xuXG4gICAgY3R4LnRyYW5zbGF0ZSh4LCB5KTtcbiAgICBjdHgucm90YXRlKE1hdGguUEkgLyA0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gYWxpZ25lZCA/ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNSknIDogJ3JnYmEoMTY4LCA4NSwgMjQ3LCAwLjIyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYWxpZ25lZCA/ICcjMzhiZGY4JyA6ICcjYTg1NWY3JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguZmlsbFJlY3QoLXNpemUsIC1zaXplLCBzaXplICogMiwgc2l6ZSAqIDIpO1xuICAgIGN0eC5zdHJva2VSZWN0KC1zaXplLCAtc2l6ZSwgc2l6ZSAqIDIsIHNpemUgKiAyKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gUmlkZ2UgbGFiZWxcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhbGlnbmVkID8gJyM3ZGQzZmMnIDogJyNjYmQ1ZTEnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KGBSSURHRSAoJHtmb3JtYXROdW0od3gpfSwke2Zvcm1hdE51bSh3eSl9KWAsIHgsIHkgKyAxNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NlbnNvcih4OiBudW1iZXIsIHk6IG51bWJlciwgbG9ja2VkOiBib29sZWFuLCBsYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHggfSA9IHRoaXM7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCByID0gMTE7XG4gICAgY29uc3QgcHVsc2UgPSBNYXRoLnNpbih0aGlzLnB1bHNlQ2xvY2sgKiA1KSAqIDI7XG5cbiAgICAvLyBPdXRlciBzb25hciByaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbG9ja2VkID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjg1KScgOiAncmdiYSgzNCwgMjExLCAyMzgsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gbG9ja2VkID8gMi40IDogMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIHIgKyA0ICsgcHVsc2UgKiAwLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb3JlIHNlbnNvciBub2RlXG4gICAgY3R4LmZpbGxTdHlsZSA9IGxvY2tlZCA/ICcjMTBiOTgxJyA6ICcjMDg5MWIyJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCA2LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZWNmZWZmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCAyLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ29vcmRpbmF0ZSBsYWJlbCBiYWRnZVxuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDEwO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjg2KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbG9ja2VkID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjgpJyA6ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC41KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoeCAtIHR3IC8gMiwgeSAtIDM0LCB0dywgMTgsIDQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGxvY2tlZCA/ICcjNmVlN2I3JyA6ICcjYTVmM2ZjJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCwgeSAtIDI1KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZ0hhbmRsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgYWN0aXZlOiBib29sZWFuLCBjb2xvcjogc3RyaW5nLCB0YWc6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4IH0gPSB0aGlzO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgciA9IGFjdGl2ZSA/IDEzIDogMTA7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC45MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBhY3RpdmUgPyAzIDogMi4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGlmICh0YWcubGVuZ3RoID4gMSkge1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0YWcpLndpZHRoICsgMTA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMzAsIDI3LCA3NSwgMC45KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdCh4IC0gdHcgLyAyLCB5ICsgMTQsIHR3LCAxOCwgNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjNlOGZmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCh0YWcsIHgsIHkgKyAyMyk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbG9wZUhhbmRsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHggfSA9IHRoaXM7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCByID0gYWN0aXZlID8gOSA6IDc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGFjdGl2ZSA/ICcjZTlkNWZmJyA6ICcjYTg1NWY3JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZhZjVmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1B1bHNlcyhwdWxzZXM6IFB1bHNlUGFja2V0W10pOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCB9ID0gdGhpcztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcCBvZiBwdWxzZXMpIHtcbiAgICAgIGNvbnN0IHBhaXJzID0gW1xuICAgICAgICBbcC5zdGFydExlZnQsIHAuZW5kTGVmdF0sXG4gICAgICAgIFtwLnN0YXJ0UmlnaHQsIHAuZW5kUmlnaHRdLFxuICAgICAgXSBhcyBjb25zdDtcblxuICAgICAgZm9yIChjb25zdCBbc3RhcnQsIGVuZF0gb2YgcGFpcnMpIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMud29ybGRUb1NjcmVlbihzdGFydC54LCBzdGFydC55KTtcbiAgICAgICAgY29uc3QgZSA9IHRoaXMud29ybGRUb1NjcmVlbihlbmQueCwgZW5kLnkpO1xuICAgICAgICBjb25zdCBweCA9IHMueCArIChlLnggLSBzLngpICogcC50O1xuICAgICAgICBjb25zdCBweSA9IHMueSArIChlLnkgLSBzLnkpICogcC50O1xuXG4gICAgICAgIGNvbnN0IGNvbG9yID0gcC5oaXQgPyAnIzY3ZThmOScgOiAnI2ZiYmYyNCc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gY29sb3I7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpcHBsZXMocmlwcGxlczogUmFkYXJSaXBwbGVbXSk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4IH0gPSB0aGlzO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCByIG9mIHJpcHBsZXMpIHtcbiAgICAgIGNvbnN0IGNlbnRlciA9IHRoaXMud29ybGRUb1NjcmVlbihyLngsIHIueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgci5hbHBoYSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gci5saW5lV2lkdGg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGNlbnRlci54LCBjZW50ZXIueSwgci5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhbGxvdXRzKGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4IH0gPSB0aGlzO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDE1cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FsbG91dHMpIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy53b3JsZFRvU2NyZWVuKGMueCwgYy55KTtcbiAgICAgIGNvbnN0IGZyYWMgPSAxIC0gYy5saWZlIC8gYy5tYXhMaWZlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgYy5saWZlIC8gKGMubWF4TGlmZSAqIDAuMzUpKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC44NSknO1xuICAgICAgY3R4LmZpbGxUZXh0KGMudGV4dCwgc3AueCArIDEsIHNwLnkgLSBmcmFjICogMzQgKyAxKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjLmNvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGMudGV4dCwgc3AueCwgc3AueSAtIGZyYWMgKiAzNCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU29uYXJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgY29tcHV0ZVByb3hpbWl0eSxcbiAgY3JlYXRlU2VlZGVkUm5nLFxuICBkZWZhdWx0QWltRm9yUHV6emxlLFxuICBldmFsdWF0ZUdyYXBoTWF0Y2gsXG4gIGV2YWx1YXRlU3BsaXRNYXRjaCxcbiAgZm9ybWF0QnJhbmNoU3BsaXRIaW50LFxuICBmb3JtYXRHcmFwaEVxdWF0aW9uLFxuICBmb3JtYXROdW0sXG4gIGZvcm1hdFNwbGl0RXF1YXRpb24sXG4gIGdlbmVyYXRlV2F2ZVB1enpsZSxcbiAgcmVwb3NpdGlvblB1enpsZU9uTWlzcyxcbiAgU0xPUEVfU1RFUFMsXG4gIHNuYXBIYWxmLFxuICBzbmFwSW50LFxufSBmcm9tICcuL3B1enpsZXMnO1xuaW1wb3J0IHsgdHlwZSBEcmFnVGFyZ2V0LCBSYWRhclJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7XG4gIEZlZWRiYWNrQmFubmVyLFxuICBGbG9hdGluZ0NhbGxvdXQsXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBQZXJzaXN0ZWRSZWNvcmRzLFxuICBQbGF5ZXJBaW0sXG4gIFBsYXlNb2RlRmlsdGVyLFxuICBQdWxzZVBhY2tldCxcbiAgUHV6emxlLFxuICBSYWRhclJpcHBsZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFBVWlpMRVNfUEVSX1dBVkUgPSAzO1xuY29uc3QgTUFYX0xJVkVTID0gMztcbmNvbnN0IFJFQ09SRFNfS0VZID0gJ2Nhbnlvbl9lY2hvX3JlY29yZHMnO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFBlcnNpc3RlZFJlY29yZHMgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFdhdmU6IDEsXG4gIGJlc3RTdHJlYWs6IDAsXG59O1xuXG5jbGFzcyBDYW55b25FY2hvR2FtZSB7XG4gIHByaXZhdGUgcmVuZGVyZXI6IFJhZGFyUmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW86IFNvbmFyQXVkaW87XG4gIHByaXZhdGUgcm5nOiAoKSA9PiBudW1iZXI7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIG1vZGVGaWx0ZXI6IFBsYXlNb2RlRmlsdGVyID0gJ2NhbXBhaWduJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSBNQVhfTElWRVM7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0UnVuU3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB3YXZlID0gMTtcbiAgcHJpdmF0ZSBwdXp6bGVzU29sdmVkSW5XYXZlID0gMDtcbiAgcHJpdmF0ZSByZWNvcmRzOiBQZXJzaXN0ZWRSZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcblxuICBwcml2YXRlIHB1enpsZTogUHV6emxlO1xuICBwcml2YXRlIGFpbTogUGxheWVyQWltO1xuICBwcml2YXRlIHJpcHBsZXM6IFJhZGFyUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZXM6IFB1bHNlUGFja2V0W10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcbiAgcHJpdmF0ZSBiYW5uZXI6IEZlZWRiYWNrQmFubmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBhY3RpdmVEcmFnOiBEcmFnVGFyZ2V0ID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHRpdGxlRGVtb1RpbWUgPSAwO1xuICBwcml2YXRlIHBlbmRpbmdBZHZhbmNlVGltZXIgPSAwO1xuICBwcml2YXRlIGdwQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGdwRmlyZVByZXYgPSBmYWxzZTtcbiAgcHJpdmF0ZSBncE5vU29sUHJldiA9IGZhbHNlO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0VGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RTdWJFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRXYXZlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJlc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExpdmVzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE1vZGVCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVxVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXFNYWluRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxSGludEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmcmVxRmlsbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmcmVxTGFiZWxFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBncmFwaENvbnRyb2xzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwbGl0Q29udHJvbHNFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJIOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlcks6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyQTogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxIRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEtFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQUVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNsaWRlclgxOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclgyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbFgxRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFgyRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZmlyZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbm9Tb2xCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xIaW50RWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZ29TY29yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0Jlc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29XYXZlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdvU3RyZWFrRWw6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgUmFkYXJSZW5kZXJlcih0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBTb25hckF1ZGlvKCk7XG4gICAgdGhpcy5ybmcgPSBjcmVhdGVTZWVkZWRSbmcoKERhdGUubm93KCkgXiAweDVmMzc1OWRmKSA+Pj4gMCk7XG5cbiAgICAvLyBRdWVyeSBET01cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG4gICAgdGhpcy50b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLXRvYXN0JykhO1xuICAgIHRoaXMudG9hc3RUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LXRpdGxlJykhO1xuICAgIHRoaXMudG9hc3RTdWJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1zdWInKSE7XG5cbiAgICB0aGlzLmh1ZFdhdmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2F2ZScpITtcbiAgICB0aGlzLmh1ZFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkQmVzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iZXN0JykhO1xuICAgIHRoaXMuaHVkU3RyZWFrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpITtcbiAgICB0aGlzLmh1ZExpdmVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpdmVzJykhO1xuICAgIHRoaXMuaHVkTW9kZUJhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1vZGUtYmFkZ2UnKSE7XG4gICAgdGhpcy5tdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmVxVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcS10aXRsZScpITtcbiAgICB0aGlzLmVxTWFpbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLW1haW4nKSE7XG4gICAgdGhpcy5lcUhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcS1oaW50JykhO1xuICAgIHRoaXMuZnJlcUZpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcmVxLWZpbGwnKSE7XG4gICAgdGhpcy5mcmVxTGFiZWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcmVxLWxhYmVsJykhO1xuXG4gICAgdGhpcy5ncmFwaENvbnRyb2xzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhcGgtY29udHJvbHMnKSE7XG4gICAgdGhpcy5zcGxpdENvbnRyb2xzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BsaXQtY29udHJvbHMnKSE7XG5cbiAgICB0aGlzLnNsaWRlckggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWgnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuc2xpZGVySyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItaycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5zbGlkZXJBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnZhbEhFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaCcpITtcbiAgICB0aGlzLnZhbEtFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaycpITtcbiAgICB0aGlzLnZhbEFFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYScpITtcblxuICAgIHRoaXMuc2xpZGVyWDEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXgxJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnNsaWRlclgyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci14MicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy52YWxYMUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC14MScpITtcbiAgICB0aGlzLnZhbFgyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXgyJykhO1xuXG4gICAgdGhpcy5maXJlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5ub1NvbEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbm9zb2wnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmNvbnRyb2xIaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1oaW50JykhO1xuXG4gICAgdGhpcy5nb1Njb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2NvcmUnKSE7XG4gICAgdGhpcy5nb0Jlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iZXN0JykhO1xuICAgIHRoaXMuZ29XYXZlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28td2F2ZScpITtcbiAgICB0aGlzLmdvU3RyZWFrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc3RyZWFrJykhO1xuXG4gICAgdGhpcy5wdXp6bGUgPSBnZW5lcmF0ZVdhdmVQdXp6bGUoMSwgMCwgJ2NhbXBhaWduJywgdGhpcy5ybmcpO1xuICAgIHRoaXMuYWltID0gZGVmYXVsdEFpbUZvclB1enpsZSh0aGlzLnB1enpsZSk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZURldmljZUhpbnQoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICAgIHRoaXMuaHlkcmF0ZVJlY29yZHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBXYWl0IGZvciBmb250cyB0aGVuIHJlc2l6ZSAmIHN0YXJ0IGxvb3BcbiAgICBjb25zdCBzdGFydFJlbmRlciA9ICgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgICB0aGlzLmxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gICAgfTtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oc3RhcnRSZW5kZXIpLmNhdGNoKHN0YXJ0UmVuZGVyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhcnRSZW5kZXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVSZWNvcmRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFBlcnNpc3RlZFJlY29yZHM+PihSRUNPUkRTX0tFWSwgREVGQVVMVF9SRUNPUkRTKTtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMucmVjb3JkcyA9IHtcbiAgICAgICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgc2F2ZWQuaGlnaFNjb3JlISkgOiAwLFxuICAgICAgICAgIGJlc3RXYXZlOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFdhdmUpID8gTWF0aC5tYXgoMSwgc2F2ZWQuYmVzdFdhdmUhKSA6IDEsXG4gICAgICAgICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgc2F2ZWQuYmVzdFN0cmVhayEpIDogMCxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIHNhZmVseVxuICAgIH1cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHsgW1JFQ09SRFNfS0VZXTogdGhpcy5idWlsZFJlY29yZHNTbmFwc2hvdCgpIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSZWNvcmRzU25hcHNob3QoKTogUGVyc2lzdGVkUmVjb3JkcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0V2F2ZTogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RXYXZlLCB0aGlzLndhdmUpLFxuICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTdHJlYWssIHRoaXMuYmVzdFJ1blN0cmVhayksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFJlY29yZHMoKTogdm9pZCB7XG4gICAgdGhpcy5yZWNvcmRzID0gdGhpcy5idWlsZFJlY29yZHNTbmFwc2hvdCgpO1xuICAgIHNhdmVTdGF0ZShSRUNPUkRTX0tFWSwgdGhpcy5yZWNvcmRzKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5jb250cm9sSGludEVsLnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgID8gJ0RyYWcgdmVydGV4L2hhbmRsZXMgb24gcmFkYXIgb3IgdXNlIHN0ZXBwZXJzJ1xuICAgICAgOiAnRHJhZyByYWRhciBoYW5kbGVzLCB1c2Ugc2xpZGVycywgb3IgQXJyb3dzL1EvRSArIFNwYWNlJztcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5yZW5kZXJlci5yZXNpemUoKSk7XG5cbiAgICAvLyBNb2RlIHNlbGVjdG9yIHBpbGxzIG9uIHRpdGxlIHNjcmVlblxuICAgIGNvbnN0IG1vZGVCdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLW1vZGUtZmlsdGVyXScpO1xuICAgIG1vZGVCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBtb2RlID0gYnRuLmRhdGFzZXQubW9kZUZpbHRlciBhcyBQbGF5TW9kZUZpbHRlcjtcbiAgICAgICAgdGhpcy5tb2RlRmlsdGVyID0gbW9kZTtcbiAgICAgICAgbW9kZUJ0bnMuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiLmRhdGFzZXQubW9kZUZpbHRlciA9PT0gbW9kZSkpO1xuICAgICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKS50aGVuKCgpID0+IHRoaXMuYXVkaW8ucGxheVRpY2soKSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFN0YXJ0IENUQVxuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUodGhpcy5tb2RlRmlsdGVyKSk7XG5cbiAgICAvLyBSZWxhdW5jaCBDVEEgb24gZ2FtZSBvdmVyXG4gICAgY29uc3QgcmV0cnlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgcmV0cnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSh0aGlzLm1vZGVGaWx0ZXIpKTtcblxuICAgIGNvbnN0IG1lbnVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBtZW51QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCkudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEFjdGlvbiBidXR0b25zXG4gICAgdGhpcy5maXJlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLmZpcmVQdWxzZSgpO1xuICAgIH0pO1xuICAgIHRoaXMubm9Tb2xCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHRoaXMuZmxhZ05vU29sdXRpb24oKTtcbiAgICB9KTtcblxuICAgIC8vIEdyYXBoIHNsaWRlcnNcbiAgICB0aGlzLnNsaWRlckguYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHRoaXMuc2V0QWltKHsgaDogTnVtYmVyKHRoaXMuc2xpZGVySC52YWx1ZSkgfSwgdHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJLLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLnNldEFpbSh7IGs6IE51bWJlcih0aGlzLnNsaWRlcksudmFsdWUpIH0sIHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyQS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKHRoaXMuc2xpZGVyQS52YWx1ZSk7XG4gICAgICBjb25zdCBzbG9wZSA9IFNMT1BFX1NURVBTW01hdGgubWF4KDAsIE1hdGgubWluKFNMT1BFX1NURVBTLmxlbmd0aCAtIDEsIGlkeCkpXTtcbiAgICAgIHRoaXMuc2V0QWltKHsgYTogc2xvcGUgfSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBTcGxpdCBzbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJYMS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgdGhpcy5zZXRBaW0oeyB4MTogTnVtYmVyKHRoaXMuc2xpZGVyWDEudmFsdWUpIH0sIHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyWDIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHRoaXMuc2V0QWltKHsgeDI6IE51bWJlcih0aGlzLnNsaWRlclgyLnZhbHVlKSB9LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIFN0ZXBwZXIgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1zdGVwLXBhcmFtXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgY29uc3QgcGFyYW0gPSBidG4uZGF0YXNldC5zdGVwUGFyYW0hO1xuICAgICAgICBjb25zdCBkZWx0YSA9IE51bWJlcihidG4uZGF0YXNldC5zdGVwRGVsdGEpO1xuICAgICAgICB0aGlzLnN0ZXBQYXJhbShwYXJhbSwgZGVsdGEpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBEaXJlY3QgQ2FudmFzIFBvaW50ZXIgRHJhZyAoTW91c2UgJiBUb3VjaClcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPiAwKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Q2FudmFzTG9jYWxQb3MoZSk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RDb250cm9sKHBvcy54LCBwb3MueSwgdGhpcy5wdXp6bGUsIHRoaXMuYWltKTtcbiAgICAgIGlmIChoaXQpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVEcmFnID0gaGl0O1xuICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVRpY2soKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVEcmFnIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Q2FudmFzTG9jYWxQb3MoZSk7XG4gICAgICBjb25zdCB3b3JsZCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9Xb3JsZChwb3MueCwgcG9zLnkpO1xuXG4gICAgICBpZiAodGhpcy5hY3RpdmVEcmFnLmtpbmQgPT09ICd2ZXJ0ZXgnKSB7XG4gICAgICAgIGNvbnN0IG5oID0gTWF0aC5tYXgoLTYsIE1hdGgubWluKDYsIHNuYXBJbnQod29ybGQueCkpKTtcbiAgICAgICAgY29uc3QgbmsgPSBNYXRoLm1heCgtNSwgTWF0aC5taW4oNSwgc25hcEludCh3b3JsZC55KSkpO1xuICAgICAgICBpZiAobmggIT09IHRoaXMuYWltLmggfHwgbmsgIT09IHRoaXMuYWltLmspIHtcbiAgICAgICAgICB0aGlzLnNldEFpbSh7IGg6IG5oLCBrOiBuayB9LCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZURyYWcua2luZCA9PT0gJ2JyYW5jaCcpIHtcbiAgICAgICAgY29uc3QgZHggPSBNYXRoLm1heCgwLjUsIE1hdGguYWJzKHdvcmxkLnggLSB0aGlzLmFpbS5oKSk7XG4gICAgICAgIGNvbnN0IHJhd0EgPSAod29ybGQueSAtIHRoaXMuYWltLmspIC8gZHg7XG4gICAgICAgIC8vIFNuYXAgdG8gbmVhcmVzdCBhbGxvd2VkIFNMT1BFX1NURVBTXG4gICAgICAgIGxldCBiZXN0ID0gU0xPUEVfU1RFUFNbMF0gYXMgbnVtYmVyO1xuICAgICAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICAgICAgZm9yIChjb25zdCBzIG9mIFNMT1BFX1NURVBTKSB7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKHMgLSByYXdBKTtcbiAgICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgICBiZXN0ID0gcztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGJlc3QgIT09IHRoaXMuYWltLmEpIHtcbiAgICAgICAgICB0aGlzLnNldEFpbSh7IGE6IGJlc3QgfSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVEcmFnLmtpbmQgPT09ICdzcGxpdCcpIHtcbiAgICAgICAgY29uc3QgbnggPSBNYXRoLm1heCgtNywgTWF0aC5taW4oNywgc25hcEhhbGYod29ybGQueCkpKTtcbiAgICAgICAgY29uc3Qgc25hcHBlZCA9IE1hdGguYWJzKG54IC0gTWF0aC5yb3VuZChueCkpIDwgMC4wMSA/IE1hdGgucm91bmQobngpIDogbng7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZURyYWcud2hpY2ggPT09ICd4MScgJiYgc25hcHBlZCAhPT0gdGhpcy5haW0ueDEpIHtcbiAgICAgICAgICB0aGlzLnNldEFpbSh7IHgxOiBzbmFwcGVkIH0sIHRydWUpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlRHJhZy53aGljaCA9PT0gJ3gyJyAmJiBzbmFwcGVkICE9PSB0aGlzLmFpbS54Mikge1xuICAgICAgICAgIHRoaXMuc2V0QWltKHsgeDI6IHNuYXBwZWQgfSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGl2ZURyYWcgPSBudWxsO1xuICAgIH07XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUucmVwZWF0ICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMubW9kZUZpbHRlcik7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMubW9kZUZpbHRlcik7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgdGhpcy5maXJlUHVsc2UoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5jb2RlID09PSAnS2V5TicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgdGhpcy5mbGFnTm9Tb2x1dGlvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnB1enpsZS5tb2RlID09PSAnZ3JhcGgnKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGUuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RlcFBhcmFtKCdoJywgLTEpO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RlcFBhcmFtKCdoJywgMSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dVcCcgfHwgZS5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGVwUGFyYW0oJ2snLCAxKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGUuY29kZSA9PT0gJ0tleVMnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RlcFBhcmFtKCdrJywgLTEpO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVEnIHx8IGUuY29kZSA9PT0gJ0JyYWNrZXRMZWZ0Jykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0ZXBQYXJhbSgnYScsIC0xKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlFJyB8fCBlLmNvZGUgPT09ICdCcmFja2V0UmlnaHQnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RlcFBhcmFtKCdhJywgMSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGUuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RlcFBhcmFtKCd4MScsIC0xKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0ZXBQYXJhbSgneDEnLCAxKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGUuY29kZSA9PT0gJ0tleVMnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RlcFBhcmFtKCd4MicsIC0xKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1VwJyB8fCBlLmNvZGUgPT09ICdLZXlXJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0ZXBQYXJhbSgneDInLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldENhbnZhc0xvY2FsUG9zKGU6IFBvaW50ZXJFdmVudCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7IHg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCwgeTogZS5jbGllbnRZIC0gcmVjdC50b3AgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFBhcmFtKHBhcmFtOiBzdHJpbmcsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPiAwKSByZXR1cm47XG4gICAgaWYgKHBhcmFtID09PSAnaCcpIHtcbiAgICAgIHRoaXMuc2V0QWltKHsgaDogTWF0aC5tYXgoLTYsIE1hdGgubWluKDYsIHRoaXMuYWltLmggKyBkZWx0YSkpIH0sIHRydWUpO1xuICAgIH0gZWxzZSBpZiAocGFyYW0gPT09ICdrJykge1xuICAgICAgdGhpcy5zZXRBaW0oeyBrOiBNYXRoLm1heCgtNSwgTWF0aC5taW4oNSwgdGhpcy5haW0uayArIGRlbHRhKSkgfSwgdHJ1ZSk7XG4gICAgfSBlbHNlIGlmIChwYXJhbSA9PT0gJ2EnKSB7XG4gICAgICBjb25zdCBpZHggPSBTTE9QRV9TVEVQUy5pbmRleE9mKHRoaXMuYWltLmEgYXMgKHR5cGVvZiBTTE9QRV9TVEVQUylbbnVtYmVyXSk7XG4gICAgICBjb25zdCBjdXIgPSBpZHggPT09IC0xID8gNSA6IGlkeDtcbiAgICAgIGNvbnN0IG5leHRJZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTTE9QRV9TVEVQUy5sZW5ndGggLSAxLCBjdXIgKyBkZWx0YSkpO1xuICAgICAgdGhpcy5zZXRBaW0oeyBhOiBTTE9QRV9TVEVQU1tuZXh0SWR4XSB9LCB0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHBhcmFtID09PSAneDEnKSB7XG4gICAgICB0aGlzLnNldEFpbSh7IHgxOiBNYXRoLm1heCgtNywgTWF0aC5taW4oNywgc25hcEhhbGYodGhpcy5haW0ueDEgKyBkZWx0YSkpKSB9LCB0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHBhcmFtID09PSAneDInKSB7XG4gICAgICB0aGlzLnNldEFpbSh7IHgyOiBNYXRoLm1heCgtNywgTWF0aC5taW4oNywgc25hcEhhbGYodGhpcy5haW0ueDIgKyBkZWx0YSkpKSB9LCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKG1vZGU/OiBQbGF5TW9kZUZpbHRlcik6IHZvaWQge1xuICAgIGlmIChtb2RlKSB0aGlzLm1vZGVGaWx0ZXIgPSBtb2RlO1xuICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFJ1blN0cmVhayA9IDA7XG4gICAgdGhpcy53YXZlID0gMTtcbiAgICB0aGlzLnB1enpsZXNTb2x2ZWRJbldhdmUgPSAwO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMucHVsc2VzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuYmFubmVyID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPSAwO1xuXG4gICAgdGhpcy5sb2FkTmV4dFB1enpsZSgpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE5leHRQdXp6bGUoKTogdm9pZCB7XG4gICAgdGhpcy5wdXp6bGUgPSBnZW5lcmF0ZVdhdmVQdXp6bGUodGhpcy53YXZlLCB0aGlzLnB1enpsZXNTb2x2ZWRJbldhdmUsIHRoaXMubW9kZUZpbHRlciwgdGhpcy5ybmcpO1xuICAgIHRoaXMuYWltID0gZGVmYXVsdEFpbUZvclB1enpsZSh0aGlzLnB1enpsZSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBaW0ocGFydGlhbDogUGFydGlhbDxQbGF5ZXJBaW0+LCBwbGF5QXVkaW8gPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYWltID0geyAuLi50aGlzLmFpbSwgLi4ucGFydGlhbCB9O1xuICAgIGNvbnN0IHByb3ggPSBjb21wdXRlUHJveGltaXR5KHRoaXMucHV6emxlLCB0aGlzLmFpbSk7XG4gICAgaWYgKHBsYXlBdWRpbykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljaygpO1xuICAgICAgY29uc3QgaXNJbXBvc3NpYmxlID0gdGhpcy5wdXp6bGUubW9kZSA9PT0gJ3NwbGl0JyAmJiAhdGhpcy5wdXp6bGUuaGFzU29sdXRpb247XG4gICAgICB0aGlzLmF1ZGlvLnRyaWdnZXJUdW5pbmdGb3JrKHByb3gsIGlzSW1wb3NzaWJsZSk7XG4gICAgfVxuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgZmlyZVB1bHNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGVuZGluZ0FkdmFuY2VUaW1lciA+IDApIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlGaXJlKCk7XG5cbiAgICBpZiAodGhpcy5wdXp6bGUubW9kZSA9PT0gJ2dyYXBoJykge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZXZhbHVhdGVHcmFwaE1hdGNoKHRoaXMucHV6emxlLCB0aGlzLmFpbSk7XG4gICAgICBjb25zdCBzdGFydCA9IHsgeDogdGhpcy5haW0uaCwgeTogdGhpcy5haW0uayB9O1xuICAgICAgY29uc3QgZW5kTCA9IHtcbiAgICAgICAgeDogdGhpcy5wdXp6bGUuc2Vuc29yTGVmdC54LFxuICAgICAgICB5OiB0aGlzLmFpbS5hICogTWF0aC5hYnModGhpcy5wdXp6bGUuc2Vuc29yTGVmdC54IC0gdGhpcy5haW0uaCkgKyB0aGlzLmFpbS5rLFxuICAgICAgfTtcbiAgICAgIGNvbnN0IGVuZFIgPSB7XG4gICAgICAgIHg6IHRoaXMucHV6emxlLnNlbnNvclJpZ2h0LngsXG4gICAgICAgIHk6IHRoaXMuYWltLmEgKiBNYXRoLmFicyh0aGlzLnB1enpsZS5zZW5zb3JSaWdodC54IC0gdGhpcy5haW0uaCkgKyB0aGlzLmFpbS5rLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5wdWxzZXMucHVzaCh7XG4gICAgICAgIHQ6IDAsXG4gICAgICAgIHNwZWVkOiAzLjQsXG4gICAgICAgIGhpdDogcmVzdWx0LmV4YWN0LFxuICAgICAgICBzdGFydExlZnQ6IHN0YXJ0LFxuICAgICAgICBlbmRMZWZ0OiBlbmRMLFxuICAgICAgICBzdGFydFJpZ2h0OiBzdGFydCxcbiAgICAgICAgZW5kUmlnaHQ6IGVuZFIsXG4gICAgICB9KTtcblxuICAgICAgaWYgKHJlc3VsdC5leGFjdCkge1xuICAgICAgICB0aGlzLmhhbmRsZVN1Y2Nlc3MoXG4gICAgICAgICAgdGhpcy5wdXp6bGUuc2Vuc29yTGVmdC54LFxuICAgICAgICAgIHRoaXMucHV6emxlLnNlbnNvckxlZnQueSxcbiAgICAgICAgICB0aGlzLnB1enpsZS5zZW5zb3JSaWdodC54LFxuICAgICAgICAgIHRoaXMucHV6emxlLnNlbnNvclJpZ2h0LnksXG4gICAgICAgICAgJ0RVQUwgU0VOU09SIExPQ0shJyxcbiAgICAgICAgICBmb3JtYXRHcmFwaEVxdWF0aW9uKHRoaXMuYWltLmEsIHRoaXMuYWltLmgsIHRoaXMuYWltLmspXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBoaW50ID0gIXJlc3VsdC52ZXJ0ZXhIaXRcbiAgICAgICAgICA/IGBBbGlnbiB2ZXJ0ZXggKGgsIGspIHRvIFJpZGdlICgke3RoaXMucHV6emxlLnRhcmdldEh9LCAke3RoaXMucHV6emxlLnRhcmdldEt9KWBcbiAgICAgICAgICA6ICdBZGp1c3Qgc2xvcGUgYSB0byBoaXQgYm90aCBjYW55b24gd2FsbCBzZW5zb3JzJztcbiAgICAgICAgdGhpcy5oYW5kbGVNaXNzKCdQVUxTRSBNSVNTRUQgXHUyMDE0IFNFTlNPUlMgUkVQT1NJVElPTkVEJywgaGludCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU3BsaXQgTW9kZVxuICAgIGlmICghdGhpcy5wdXp6bGUuaGFzU29sdXRpb24pIHtcbiAgICAgIC8vIEZpcmVkIG9uIGFuIGltcG9zc2libGUgbmVnYXRpdmUtZGlzdGFuY2UgZXF1YXRpb24hXG4gICAgICBjb25zdCB2ID0geyB4OiB0aGlzLnB1enpsZS52ZXJ0ZXhYLCB5OiAwIH07XG4gICAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgICAgdDogMCxcbiAgICAgICAgc3BlZWQ6IDMuMixcbiAgICAgICAgaGl0OiBmYWxzZSxcbiAgICAgICAgc3RhcnRMZWZ0OiB2LFxuICAgICAgICBlbmRMZWZ0OiB7IHg6IHRoaXMucHV6emxlLnZlcnRleFggLSAzLCB5OiB0aGlzLnB1enpsZS5hICogMyB9LFxuICAgICAgICBzdGFydFJpZ2h0OiB2LFxuICAgICAgICBlbmRSaWdodDogeyB4OiB0aGlzLnB1enpsZS52ZXJ0ZXhYICsgMywgeTogdGhpcy5wdXp6bGUuYSAqIDMgfSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5oYW5kbGVNaXNzKFxuICAgICAgICAnSU1QT1NTSUJMRSBORUdBVElWRSBESVNUQU5DRSEnLFxuICAgICAgICBgfGV4cHJlc3Npb258IFx1MjI2NSAwIGNhbiBuZXZlciBlcXVhbCAke3RoaXMucHV6emxlLmN9LiBVc2UgTk8gU09MVVRJT04hYFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCByZXMgPSBldmFsdWF0ZVNwbGl0TWF0Y2godGhpcy5wdXp6bGUsIHRoaXMuYWltKTtcbiAgICBjb25zdCB2ID0geyB4OiB0aGlzLnB1enpsZS52ZXJ0ZXhYLCB5OiAwIH07XG4gICAgdGhpcy5wdWxzZXMucHVzaCh7XG4gICAgICB0OiAwLFxuICAgICAgc3BlZWQ6IDMuNCxcbiAgICAgIGhpdDogcmVzLmV4YWN0LFxuICAgICAgc3RhcnRMZWZ0OiB2LFxuICAgICAgZW5kTGVmdDogeyB4OiB0aGlzLmFpbS54MSwgeTogdGhpcy5wdXp6bGUuYyB9LFxuICAgICAgc3RhcnRSaWdodDogdixcbiAgICAgIGVuZFJpZ2h0OiB7IHg6IHRoaXMuYWltLngyLCB5OiB0aGlzLnB1enpsZS5jIH0sXG4gICAgfSk7XG5cbiAgICBpZiAocmVzLmV4YWN0KSB7XG4gICAgICB0aGlzLmhhbmRsZVN1Y2Nlc3MoXG4gICAgICAgIHRoaXMucHV6emxlLnJvb3QxISxcbiAgICAgICAgdGhpcy5wdXp6bGUuYyxcbiAgICAgICAgdGhpcy5wdXp6bGUucm9vdDIhLFxuICAgICAgICB0aGlzLnB1enpsZS5jLFxuICAgICAgICAnQlJBTkNIIFJPT1RTIExPQ0tFRCEnLFxuICAgICAgICBgeCA9ICR7Zm9ybWF0TnVtKHRoaXMucHV6emxlLnJvb3QxISl9ICYgeCA9ICR7Zm9ybWF0TnVtKHRoaXMucHV6emxlLnJvb3QyISl9YFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaGludCA9IGBTcGxpdCBpbnRvIHR3byBlcXVhdGlvbnM6ICR7Zm9ybWF0QnJhbmNoU3BsaXRIaW50KHRoaXMucHV6emxlLmEsIHRoaXMucHV6emxlLmIsIHRoaXMucHV6emxlLmMpLnBvc30gIGFuZCAgJHtmb3JtYXRCcmFuY2hTcGxpdEhpbnQodGhpcy5wdXp6bGUuYSwgdGhpcy5wdXp6bGUuYiwgdGhpcy5wdXp6bGUuYykubmVnfWA7XG4gICAgICB0aGlzLmhhbmRsZU1pc3MoJ0JSQU5DSCBNSVNTIFx1MjAxNCBTRU5TT1JTIFJFUE9TSVRJT05FRCcsIGhpbnQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBmbGFnTm9Tb2x1dGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPiAwKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5wdXp6bGUubW9kZSA9PT0gJ3NwbGl0JyAmJiAhdGhpcy5wdXp6bGUuaGFzU29sdXRpb24pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU5vU29sdXRpb24oKTtcbiAgICAgIHRoaXMuaGFuZGxlU3VjY2VzcyhcbiAgICAgICAgdGhpcy5wdXp6bGUudmVydGV4WCxcbiAgICAgICAgMCxcbiAgICAgICAgdGhpcy5wdXp6bGUudmVydGV4WCxcbiAgICAgICAgdGhpcy5wdXp6bGUuYyxcbiAgICAgICAgJ05PIFNPTFVUSU9OIFZFUklGSUVEIScsXG4gICAgICAgIGB8ZXhwcmVzc2lvbnwgXHUyMjY1IDAgY2Fubm90IHJlYWNoIHkgPSAke3RoaXMucHV6emxlLmN9YCxcbiAgICAgICAgdHJ1ZVxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBXcm9uZ2x5IGZsYWdnZWQgTm8gU29sdXRpb24gb24gYSBzb2x2YWJsZSBwdXp6bGVcbiAgICBjb25zdCByZWFzb24gPVxuICAgICAgdGhpcy5wdXp6bGUubW9kZSA9PT0gJ2dyYXBoJ1xuICAgICAgICA/ICdHcmFwaCB0cmFuc2Zvcm1hdGlvbnMgYWx3YXlzIGhhdmUgYSB2YWxpZCBWLWJlYW0gcmVmbGVjdGlvbiEnXG4gICAgICAgIDogYFNpbmNlIGMgPSAke3RoaXMucHV6emxlLmN9IFx1MjI2NSAwLCB0aGlzIGVxdWF0aW9uIGhhcyByZWFsIGJyYW5jaCBzb2x1dGlvbnMhYDtcbiAgICB0aGlzLmhhbmRsZU1pc3MoJ0ZBTFNFIE5PLVNPTFVUSU9OIEZMQUcnLCByZWFzb24pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTdWNjZXNzKFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBzdWI6IHN0cmluZyxcbiAgICBpc05vU29sID0gZmFsc2VcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICB0aGlzLmJlc3RSdW5TdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RSdW5TdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICBjb25zdCBwdHMgPSAxMDAgKyBNYXRoLm1pbigyMDAsICh0aGlzLnN0cmVhayAtIDEpICogMjUpICsgKHRoaXMud2F2ZSAtIDEpICogMjA7XG4gICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgdGhpcy5wdXp6bGVzU29sdmVkSW5XYXZlICs9IDE7XG5cbiAgICBpZiAoIWlzTm9Tb2wpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU1hdGNoKHRoaXMuc3RyZWFrKTtcbiAgICB9XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICAvLyBTcGF3biBzYXRpc2Z5aW5nIGNvbmNlbnRyaWMgcmFkYXIgcGluZyByaXBwbGVzIGZsYXNoaW5nIG91dHdhcmQgYWNyb3NzIHRoZSBncmlkXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgICAgeDogeDEsXG4gICAgICAgIHk6IHkxLFxuICAgICAgICByYWRpdXM6IDggKyBpICogMTYsXG4gICAgICAgIG1heFJhZGl1czogMjgwICsgaSAqIDcwLFxuICAgICAgICBhbHBoYTogMC45IC0gaSAqIDAuMixcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gJyMyMmQzZWUnIDogJyNjMDg0ZmMnLFxuICAgICAgICBsaW5lV2lkdGg6IDMgLSBpICogMC42LFxuICAgICAgfSk7XG4gICAgICBpZiAoTWF0aC5oeXBvdCh4MiAtIHgxLCB5MiAtIHkxKSA+IDAuMSkge1xuICAgICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgICAgeDogeDIsXG4gICAgICAgICAgeTogeTIsXG4gICAgICAgICAgcmFkaXVzOiA4ICsgaSAqIDE2LFxuICAgICAgICAgIG1heFJhZGl1czogMjgwICsgaSAqIDcwLFxuICAgICAgICAgIGFscGhhOiAwLjkgLSBpICogMC4yLFxuICAgICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/ICcjYzA4NGZjJyA6ICcjMjJkM2VlJyxcbiAgICAgICAgICBsaW5lV2lkdGg6IDMgLSBpICogMC42LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goe1xuICAgICAgeDogKHgxICsgeDIpICogMC41LFxuICAgICAgeTogTWF0aC5tYXgoeTEsIHkyKSArIDAuNixcbiAgICAgIHRleHQ6IGArJHtwdHN9IExPQ0tgLFxuICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgIGxpZmU6IDEuMjUsXG4gICAgICBtYXhMaWZlOiAxLjI1LFxuICAgIH0pO1xuXG4gICAgbGV0IGJhbm5lcktpbmQ6IEZlZWRiYWNrQmFubmVyWydraW5kJ10gPSAnc3VjY2Vzcyc7XG4gICAgbGV0IGJhbm5lclRpdGxlID0gdGl0bGU7XG4gICAgbGV0IGJhbm5lclN1YiA9IHN1YjtcblxuICAgIGlmICh0aGlzLnB1enpsZXNTb2x2ZWRJbldhdmUgPj0gUFVaWkxFU19QRVJfV0FWRSkge1xuICAgICAgdGhpcy53YXZlICs9IDE7XG4gICAgICB0aGlzLnB1enpsZXNTb2x2ZWRJbldhdmUgPSAwO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKE1BWF9MSVZFUywgdGhpcy5saXZlcyArIDEpOyAvLyBSZXN0b3JlIDEgaW50ZWdyaXR5IG9uIHdhdmUgY2xlYXIhXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlMZXZlbFVwKCk7XG4gICAgICBiYW5uZXJLaW5kID0gJ2xldmVsdXAnO1xuICAgICAgYmFubmVyVGl0bGUgPSBgU0VDVE9SIFdBVkUgJHt0aGlzLndhdmV9IFVOTE9DS0VEIWA7XG4gICAgICBiYW5uZXJTdWIgPSBgKyR7cHRzfSBwdHMgXHUwMEI3IEludGVncml0eSBSZXN0b3JlZGA7XG4gICAgfVxuXG4gICAgdGhpcy5zaG93QmFubmVyKGJhbm5lclRpdGxlLCBiYW5uZXJTdWIsIGJhbm5lcktpbmQsIDEuOCk7XG4gICAgdGhpcy5wZXJzaXN0UmVjb3JkcygpO1xuICAgIHRoaXMucGVuZGluZ0FkdmFuY2VUaW1lciA9IDAuODU7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWlzcyh0aXRsZTogc3RyaW5nLCBzdWI6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheU1pc3MoKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyMCwgNDAsIDIwXSk7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG5cbiAgICAvLyBBbWJlciB3YXJuaW5nIHJpcHBsZSBhdCB2ZXJ0ZXhcbiAgICBjb25zdCB2eCA9IHRoaXMucHV6emxlLm1vZGUgPT09ICdncmFwaCcgPyB0aGlzLmFpbS5oIDogdGhpcy5wdXp6bGUudmVydGV4WDtcbiAgICBjb25zdCB2eSA9IHRoaXMucHV6emxlLm1vZGUgPT09ICdncmFwaCcgPyB0aGlzLmFpbS5rIDogMDtcbiAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICB4OiB2eCxcbiAgICAgIHk6IHZ5LFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICAgIG1heFJhZGl1czogMTgwLFxuICAgICAgYWxwaGE6IDAuODUsXG4gICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgbGluZVdpZHRoOiAyLjUsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoJ0FSUkFZIElOVEVHUklUWSBERVBMRVRFRCcsICdEZWJyaWVmaW5nIGFjb3VzdGljIHRlbGVtZXRyeS4uLicsICdtaXNzJywgMS42KTtcbiAgICAgIHRoaXMucGVyc2lzdFJlY29yZHMoKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVwb3NpdGlvbiB1bmhpdCBzZW5zb3JzIHJhbmRvbWx5IGFjcm9zcyB0aGUgY2FueW9uIVxuICAgIHRoaXMucHV6emxlID0gcmVwb3NpdGlvblB1enpsZU9uTWlzcyh0aGlzLnB1enpsZSwgdGhpcy5ybmcpO1xuICAgIGNvbnN0IHVwZGF0ZWRTdWIgPVxuICAgICAgdGhpcy5wdXp6bGUubW9kZSA9PT0gJ2dyYXBoJ1xuICAgICAgICA/IGBOZXcgdGFyZ2V0IFJpZGdlICgke3RoaXMucHV6emxlLnRhcmdldEh9LCAke3RoaXMucHV6emxlLnRhcmdldEt9KSBcdTIwMTQgcmUtYWltICYgZmlyZWBcbiAgICAgICAgOiBzdWI7XG4gICAgdGhpcy5zaG93QmFubmVyKHRpdGxlLCB1cGRhdGVkU3ViLCAnbWlzcycsIDIuNCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcihcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgc3VidGV4dDogc3RyaW5nLFxuICAgIGtpbmQ6IEZlZWRiYWNrQmFubmVyWydraW5kJ10sXG4gICAgZHVyYXRpb246IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lciA9IHsgdGV4dCwgc3VidGV4dCwga2luZCwgdGltZXI6IGR1cmF0aW9uIH07XG4gICAgdGhpcy50b2FzdFRpdGxlRWwudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMudG9hc3RTdWJFbC50ZXh0Q29udGVudCA9IHN1YnRleHQ7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTmFtZSA9IGByYWRhci10b2FzdCB2aXNpYmxlICR7a2luZH1gO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICAgIHRoaXMubXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdtdXRlZCcsIG11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIC8vIE92ZXJsYXlzXG4gICAgY29uc3QgYXBwU2hlbGwgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCcuYXBwLXNoZWxsJyk7XG4gICAgY29uc3Qgd2FzVGl0bGVNb2RlID0gYXBwU2hlbGw/LmNsYXNzTGlzdC5jb250YWlucygndGl0bGUtbW9kZScpO1xuICAgIGNvbnN0IGlzVGl0bGVNb2RlID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgYXBwU2hlbGw/LmNsYXNzTGlzdC50b2dnbGUoJ3RpdGxlLW1vZGUnLCBpc1RpdGxlTW9kZSk7XG4gICAgaWYgKHdhc1RpdGxlTW9kZSAhPT0gaXNUaXRsZU1vZGUpIHtcbiAgICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgfVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG5cbiAgICAvLyBUb3AgSFVEXG4gICAgdGhpcy5odWRXYXZlRWwudGV4dENvbnRlbnQgPSBgVyR7dGhpcy53YXZlfSBcdTAwQjcgJHt0aGlzLnB1enpsZXNTb2x2ZWRJbldhdmV9LyR7UFVaWkxFU19QRVJfV0FWRX1gO1xuICAgIHRoaXMuaHVkU2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZEJlc3RFbC50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLm1heCh0aGlzLnJlY29yZHMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSk7XG4gICAgdGhpcy5odWRTdHJlYWtFbC50ZXh0Q29udGVudCA9IGBcdTAwRDcke3RoaXMuc3RyZWFrfWA7XG4gICAgdGhpcy5odWRMaXZlc0VsLnRleHRDb250ZW50ID0gJ1x1MjVDNicucmVwZWF0KHRoaXMubGl2ZXMpICsgJ1x1MjVDNycucmVwZWF0KE1BWF9MSVZFUyAtIHRoaXMubGl2ZXMpO1xuICAgIHRoaXMuaHVkTGl2ZXNFbC5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgJHt0aGlzLmxpdmVzfSBvZiAke01BWF9MSVZFU30gYXJyYXkgaW50ZWdyaXR5YCk7XG4gICAgdGhpcy5odWRNb2RlQmFkZ2VFbC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnB1enpsZS5tb2RlID09PSAnZ3JhcGgnID8gJ0dSQVBIIFRSQU5TRk9STScgOiAnRVFVQVRJT04gU1BMSVQnO1xuICAgIHRoaXMuaHVkTW9kZUJhZGdlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnc3BsaXQnLCB0aGlzLnB1enpsZS5tb2RlID09PSAnc3BsaXQnKTtcbiAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG5cbiAgICAvLyBHYW1lIE92ZXIgc3VtbWFyeVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5nb1Njb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmdvQmVzdEVsLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpKTtcbiAgICAgIHRoaXMuZ29XYXZlRWwudGV4dENvbnRlbnQgPSBgV2F2ZSAke3RoaXMud2F2ZX1gO1xuICAgICAgdGhpcy5nb1N0cmVha0VsLnRleHRDb250ZW50ID0gYFx1MDBENyR7dGhpcy5iZXN0UnVuU3RyZWFrfWA7XG4gICAgfVxuXG4gICAgLy8gRXF1YXRpb24gUGxhdGUgJiBDb250cm9sc1xuICAgIGNvbnN0IHByb3ggPSBjb21wdXRlUHJveGltaXR5KHRoaXMucHV6emxlLCB0aGlzLmFpbSk7XG4gICAgY29uc3QgZnJlcUh6ID1cbiAgICAgIHRoaXMucHV6emxlLm1vZGUgPT09ICdzcGxpdCcgJiYgIXRoaXMucHV6emxlLmhhc1NvbHV0aW9uXG4gICAgICAgID8gMTY1XG4gICAgICAgIDogTWF0aC5yb3VuZCgyMjAgKyBNYXRoLnBvdyhwcm94LCAxLjM1KSAqIDQ0MCk7XG4gICAgdGhpcy5mcmVxRmlsbEVsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChwcm94ICogMTAwKX0lYDtcbiAgICB0aGlzLmZyZXFGaWxsRWwuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgcHJveCA+PSAwLjk2KTtcbiAgICB0aGlzLmZyZXFMYWJlbEVsLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMucHV6emxlLm1vZGUgPT09ICdzcGxpdCcgJiYgIXRoaXMucHV6emxlLmhhc1NvbHV0aW9uXG4gICAgICAgID8gJzE2NSBIeiBcdTAwQjcgTkVHQVRJVkUgWk9ORSdcbiAgICAgICAgOiBgJHtmcmVxSHp9IEh6IFx1MDBCNyAke01hdGgucm91bmQocHJveCAqIDEwMCl9JSBMT0NLYDtcblxuICAgIGlmICh0aGlzLnB1enpsZS5tb2RlID09PSAnZ3JhcGgnKSB7XG4gICAgICB0aGlzLmdyYXBoQ29udHJvbHNFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3BsaXRDb250cm9sc0VsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lcVRpdGxlRWwudGV4dENvbnRlbnQgPSAnU09OQVIgQkVBTSBGVU5DVElPTic7XG4gICAgICB0aGlzLmVxTWFpbkVsLnRleHRDb250ZW50ID0gZm9ybWF0R3JhcGhFcXVhdGlvbih0aGlzLmFpbS5hLCB0aGlzLmFpbS5oLCB0aGlzLmFpbS5rKTtcbiAgICAgIHRoaXMuZXFIaW50RWwudGV4dENvbnRlbnQgPSBgQWltIFJpZGdlICgke3RoaXMucHV6emxlLnRhcmdldEh9LCAke3RoaXMucHV6emxlLnRhcmdldEt9KSAmIFR3aW4gV2FsbCBTZW5zb3JzYDtcblxuICAgICAgdGhpcy5zbGlkZXJILnZhbHVlID0gU3RyaW5nKHRoaXMuYWltLmgpO1xuICAgICAgdGhpcy5zbGlkZXJLLnZhbHVlID0gU3RyaW5nKHRoaXMuYWltLmspO1xuICAgICAgY29uc3QgYUlkeCA9IFNMT1BFX1NURVBTLmluZGV4T2YodGhpcy5haW0uYSBhcyAodHlwZW9mIFNMT1BFX1NURVBTKVtudW1iZXJdKTtcbiAgICAgIHRoaXMuc2xpZGVyQS52YWx1ZSA9IFN0cmluZyhhSWR4ID09PSAtMSA/IDUgOiBhSWR4KTtcbiAgICAgIHRoaXMudmFsSEVsLnRleHRDb250ZW50ID0gZm9ybWF0TnVtKHRoaXMuYWltLmgpO1xuICAgICAgdGhpcy52YWxLRWwudGV4dENvbnRlbnQgPSBmb3JtYXROdW0odGhpcy5haW0uayk7XG4gICAgICB0aGlzLnZhbEFFbC50ZXh0Q29udGVudCA9IGZvcm1hdE51bSh0aGlzLmFpbS5hKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ncmFwaENvbnRyb2xzRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNwbGl0Q29udHJvbHNFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZXFUaXRsZUVsLnRleHRDb250ZW50ID0gJ1NPTFZFIERVQUwtQlJBTkNIIEVRVUFUSU9OJztcbiAgICAgIHRoaXMuZXFNYWluRWwudGV4dENvbnRlbnQgPSBmb3JtYXRTcGxpdEVxdWF0aW9uKHRoaXMucHV6emxlLmEsIHRoaXMucHV6emxlLmIsIHRoaXMucHV6emxlLmMpO1xuICAgICAgY29uc3Qgc3BsaXRIaW50ID0gZm9ybWF0QnJhbmNoU3BsaXRIaW50KHRoaXMucHV6emxlLmEsIHRoaXMucHV6emxlLmIsIHRoaXMucHV6emxlLmMpO1xuICAgICAgdGhpcy5lcUhpbnRFbC50ZXh0Q29udGVudCA9IHRoaXMucHV6emxlLmhhc1NvbHV0aW9uXG4gICAgICAgID8gYFNwbGl0OiAke3NwbGl0SGludC5uZWd9ICB8ICAke3NwbGl0SGludC5wb3N9YFxuICAgICAgICA6IGAke3NwbGl0SGludC5wb3N9IFx1MjAxNCAke3NwbGl0SGludC5uZWd9YDtcblxuICAgICAgdGhpcy5zbGlkZXJYMS52YWx1ZSA9IFN0cmluZyh0aGlzLmFpbS54MSk7XG4gICAgICB0aGlzLnNsaWRlclgyLnZhbHVlID0gU3RyaW5nKHRoaXMuYWltLngyKTtcbiAgICAgIHRoaXMudmFsWDFFbC50ZXh0Q29udGVudCA9IGZvcm1hdE51bSh0aGlzLmFpbS54MSk7XG4gICAgICB0aGlzLnZhbFgyRWwudGV4dENvbnRlbnQgPSBmb3JtYXROdW0odGhpcy5haW0ueDIpO1xuICAgIH1cblxuICAgIHRoaXMubm9Tb2xCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaGxpZ2h0JywgdGhpcy5wdXp6bGUubW9kZSA9PT0gJ3NwbGl0Jyk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IGdwID0gcGFkcz8uWzBdO1xuICAgIGlmICghZ3ApIHJldHVybjtcblxuICAgIHRoaXMuZ3BDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZ3BDb29sZG93biAtIGR0KTtcbiAgICBjb25zdCBheFggPSBncC5heGVzWzBdID8/IDA7XG4gICAgY29uc3QgYXhZID0gZ3AuYXhlc1sxXSA/PyAwO1xuXG4gICAgaWYgKHRoaXMuZ3BDb29sZG93biA8PSAwKSB7XG4gICAgICBpZiAoYXhYIDwgLTAuNSB8fCBncC5idXR0b25zWzE0XT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLnN0ZXBQYXJhbSh0aGlzLnB1enpsZS5tb2RlID09PSAnZ3JhcGgnID8gJ2gnIDogJ3gxJywgLTEpO1xuICAgICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjE2O1xuICAgICAgfSBlbHNlIGlmIChheFggPiAwLjUgfHwgZ3AuYnV0dG9uc1sxNV0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwUGFyYW0odGhpcy5wdXp6bGUubW9kZSA9PT0gJ2dyYXBoJyA/ICdoJyA6ICd4MScsIDEpO1xuICAgICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjE2O1xuICAgICAgfSBlbHNlIGlmIChheFkgPCAtMC41IHx8IGdwLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcFBhcmFtKHRoaXMucHV6emxlLm1vZGUgPT09ICdncmFwaCcgPyAnaycgOiAneDInLCAxKTtcbiAgICAgICAgdGhpcy5ncENvb2xkb3duID0gMC4xNjtcbiAgICAgIH0gZWxzZSBpZiAoYXhZID4gMC41IHx8IGdwLmJ1dHRvbnNbMTNdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcFBhcmFtKHRoaXMucHV6emxlLm1vZGUgPT09ICdncmFwaCcgPyAnaycgOiAneDInLCAtMSk7XG4gICAgICAgIHRoaXMuZ3BDb29sZG93biA9IDAuMTY7XG4gICAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbNF0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwUGFyYW0oJ2EnLCAtMSk7XG4gICAgICAgIHRoaXMuZ3BDb29sZG93biA9IDAuMTg7XG4gICAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbNV0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwUGFyYW0oJ2EnLCAxKTtcbiAgICAgICAgdGhpcy5ncENvb2xkb3duID0gMC4xODtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBmaXJlRG93biA9IEJvb2xlYW4oZ3AuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgaWYgKGZpcmVEb3duICYmICF0aGlzLmdwRmlyZVByZXYpIHRoaXMuZmlyZVB1bHNlKCk7XG4gICAgdGhpcy5ncEZpcmVQcmV2ID0gZmlyZURvd247XG5cbiAgICBjb25zdCBub1NvbERvd24gPSBCb29sZWFuKGdwLmJ1dHRvbnNbMV0/LnByZXNzZWQpO1xuICAgIGlmIChub1NvbERvd24gJiYgIXRoaXMuZ3BOb1NvbFByZXYpIHRoaXMuZmxhZ05vU29sdXRpb24oKTtcbiAgICB0aGlzLmdwTm9Tb2xQcmV2ID0gbm9Tb2xEb3duO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW0oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgICB0aGlzLnJlbmRlcmVyLnN0ZXAoY2xhbXBlZER0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZURlbW9UaW1lICs9IGNsYW1wZWREdDtcbiAgICAgIC8vIEdlbnRseSBhbmltYXRlIGRlbW8gVi1iZWFtIG9uIHRpdGxlIGJhY2tkcm9wXG4gICAgICBpZiAodGhpcy5wdXp6bGUubW9kZSA9PT0gJ2dyYXBoJykge1xuICAgICAgICB0aGlzLmFpbS5oID0gTWF0aC5zaW4odGhpcy50aXRsZURlbW9UaW1lICogMC43KSAqIDIuNTtcbiAgICAgICAgdGhpcy5haW0uayA9IE1hdGguY29zKHRoaXMudGl0bGVEZW1vVGltZSAqIDAuNSkgKiAxLjQgLSAwLjU7XG4gICAgICAgIHRoaXMuYWltLmEgPSAxICsgTWF0aC5zaW4odGhpcy50aXRsZURlbW9UaW1lICogMC45KSAqIDAuNDU7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnBvbGxHYW1lcGFkKGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gUmVwb3NpdGlvbiBhbmltYXRpb25cbiAgICBpZiAodGhpcy5wdXp6bGUucmVwb3NpdGlvblQgPCAxKSB7XG4gICAgICB0aGlzLnB1enpsZS5yZXBvc2l0aW9uVCA9IE1hdGgubWluKDEsIHRoaXMucHV6emxlLnJlcG9zaXRpb25UICsgY2xhbXBlZER0ICogMi44KTtcbiAgICB9XG5cbiAgICAvLyBQZW5kaW5nIGFkdmFuY2UgdG8gbmV4dCBwdXp6bGUgYWZ0ZXIgd2luIHJpcHBsZVxuICAgIGlmICh0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMucGVuZGluZ0FkdmFuY2VUaW1lciA8PSAwICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5wZW5kaW5nQWR2YW5jZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5sb2FkTmV4dFB1enpsZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwdWxzZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wdWxzZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMucHVsc2VzW2ldLnQgKz0gY2xhbXBlZER0ICogdGhpcy5wdWxzZXNbaV0uc3BlZWQ7XG4gICAgICBpZiAodGhpcy5wdWxzZXNbaV0udCA+PSAxKSB7XG4gICAgICAgIHRoaXMucHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcmlwcGxlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICByLnJhZGl1cyArPSBjbGFtcGVkRHQgKiAyNDA7XG4gICAgICByLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHIucmFkaXVzIC8gci5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNhbGxvdXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuY2FsbG91dHNbaV0ubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5jYWxsb3V0c1tpXS5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVG9hc3QgYmFubmVyIHRpbWVyXG4gICAgaWYgKHRoaXMuYmFubmVyKSB7XG4gICAgICB0aGlzLmJhbm5lci50aW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5iYW5uZXIudGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmJhbm5lciA9IG51bGw7XG4gICAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcHJveCA9IGNvbXB1dGVQcm94aW1pdHkodGhpcy5wdXp6bGUsIHRoaXMuYWltKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcihcbiAgICAgIHRoaXMucHV6emxlLFxuICAgICAgdGhpcy5haW0sXG4gICAgICB0aGlzLnJpcHBsZXMsXG4gICAgICB0aGlzLnB1bHNlcyxcbiAgICAgIHRoaXMuY2FsbG91dHMsXG4gICAgICBwcm94LFxuICAgICAgdGhpcy5hY3RpdmVEcmFnLFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSAobm93IC0gdGhpcy5sYXN0VGltZSkgLyAxMDAwO1xuICAgIHRoaXMubGFzdFRpbWUgPSBub3c7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiBNQVhfTElWRVMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgd2F2ZTogdGhpcy53YXZlLFxuICAgICAgcHV6emxlc1NvbHZlZEluV2F2ZTogdGhpcy5wdXp6bGVzU29sdmVkSW5XYXZlLFxuICAgICAgcHV6emxlc1BlcldhdmU6IFBVWlpMRVNfUEVSX1dBVkUsXG4gICAgICBtb2RlRmlsdGVyOiB0aGlzLm1vZGVGaWx0ZXIsXG4gICAgICBwdXp6bGVNb2RlOiB0aGlzLnB1enpsZS5tb2RlLFxuICAgICAgcHJveGltaXR5OiBjb21wdXRlUHJveGltaXR5KHRoaXMucHV6emxlLCB0aGlzLmFpbSksXG4gICAgICBwbGF5ZXI6IHsgLi4udGhpcy5haW0gfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW0oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNlbGYubGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzdGFydChtb2RlPzogUGxheU1vZGVGaWx0ZXIpIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUobW9kZSk7XG4gICAgICB9LFxuICAgICAgZmlyZVB1bHNlKCkge1xuICAgICAgICBzZWxmLmZpcmVQdWxzZSgpO1xuICAgICAgfSxcbiAgICAgIGZsYWdOb1NvbHV0aW9uKCkge1xuICAgICAgICBzZWxmLmZsYWdOb1NvbHV0aW9uKCk7XG4gICAgICB9LFxuICAgICAgc2V0QWltKHBhcnRpYWw6IFBhcnRpYWw8UGxheWVyQWltPikge1xuICAgICAgICBzZWxmLnNldEFpbShwYXJ0aWFsLCBmYWxzZSk7XG4gICAgICB9LFxuICAgICAgZ2V0Q3VycmVudFB1enpsZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYucHV6emxlO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgQ2FueW9uRWNob0dhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FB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QzlDO0FBQUEsSUFFUSxtQkFBc0M7QUFDNUMsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLFdBQVcsS0FBSyxJQUFJLEtBQUssUUFBUSxXQUFXLEtBQUssS0FBSztBQUFBLFFBQ3RELE9BQU8sS0FBSztBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsUUFBUSxLQUFLO0FBQUEsUUFDYixNQUFNLEtBQUs7QUFBQSxRQUNYLHFCQUFxQixLQUFLO0FBQUEsUUFDMUIsZ0JBQWdCO0FBQUEsUUFDaEIsWUFBWSxLQUFLO0FBQUEsUUFDakIsWUFBWSxLQUFLLE9BQU87QUFBQSxRQUN4QixXQUFXLGlCQUFpQixLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUEsUUFDakQsUUFBUSxFQUFFLEdBQUcsS0FBSyxJQUFJO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxPQUFPO0FBQ2IsYUFBTyxPQUFPO0FBQUEsUUFDWixJQUFJLFFBQVE7QUFDVixpQkFBTyxLQUFLLGlCQUFpQjtBQUFBLFFBQy9CO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFdBQVcsSUFBSSxHQUFHLENBQUM7QUFDdkQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxRQUFRLEVBQUU7QUFBQSxVQUNqQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsU0FBUztBQUNQLGVBQUssU0FBUztBQUNkLGVBQUssV0FBVyxZQUFZLElBQUk7QUFBQSxRQUNsQztBQUFBLFFBQ0EsTUFBTSxNQUF1QjtBQUMzQixlQUFLLFVBQVUsSUFBSTtBQUFBLFFBQ3JCO0FBQUEsUUFDQSxZQUFZO0FBQ1YsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxRQUNBLGlCQUFpQjtBQUNmLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsUUFDQSxPQUFPLFNBQTZCO0FBQ2xDLGVBQUssT0FBTyxTQUFTLEtBQUs7QUFBQSxRQUM1QjtBQUFBLFFBQ0EsbUJBQW1CO0FBQ2pCLGlCQUFPLEtBQUs7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsU0FBTyxpQkFBaUIsb0JBQW9CLE1BQU07QUFDaEQsUUFBSSxlQUFlO0FBQUEsRUFDckIsQ0FBQzsiLAogICJuYW1lcyI6IFsiZXJyIiwgInYiXQp9Cg==
